// Checks on source files: HTML, CSS, SVG, JSON specs, Markdown and plain text.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkWording } from './wording.mjs';
import { hashIndex, sha256, manifest } from './lockups.mjs';
import { ROOT } from './fonts.mjs';

const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'colours', 'tokens.json'), 'utf8'));
export const PALETTE = Object.values({ ...tokens.palette, ...tokens.tints }).map(c => c.hex.toUpperCase());
const PALETTE_RGB = Object.values({ ...tokens.palette, ...tokens.tints }).map(c => c.rgb.join(','));

// Families allowed in CSS: the brand faces, by their real names or the template aliases (BRAND-RULES T1).
export const FAMILIES = ['bg midnight 12', 'bg midnight 60', 'bg violet', 'bg commons', 'bg serif', 'midnight sans st pro', 'midnight sans st pro 12 black',
  'midnight sans st pro 60 black', 'violet sans', 'tt commons pro', 'instrument serif'];

const NAMED = ['black', 'red', 'yellow', 'lime', 'green', 'blue', 'navy', 'gray', 'grey', 'silver', 'orange', 'pink', 'hotpink', 'purple', 'fuchsia', 'magenta',
  'maroon', 'olive', 'teal', 'aqua', 'cyan', 'gold', 'coral', 'tomato', 'salmon', 'crimson', 'orangered', 'darkorange', 'lightpink', 'greenyellow', 'chartreuse',
  'yellowgreen', 'lawngreen', 'darkgray', 'darkgrey', 'lightgray', 'lightgrey', 'dimgray', 'whitesmoke', 'beige', 'ivory'];

const finding = (level, rule, message, text) => ({ level, rule, message, ...(text ? { text } : {}) });

function expandHex(h) {
  h = h.slice(1);
  if (h.length === 3 || h.length === 4) h = h.split('').map(c => c + c).join('');
  return '#' + h.slice(0, 6).toUpperCase();
}

// Colours and effects in CSS text (a stylesheet, a style attribute or SVG presentation attributes)
export function checkCss(css, where = '') {
  const out = [];
  const add = (level, rule, msg, t) => out.push(finding(level, rule, msg, (where ? where + ': ' : '') + t));
  for (const m of css.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    if (![3, 4, 6, 8].includes(m[0].length - 1)) continue;
    const h = expandHex(m[0]);
    if (h === '#EBFF7B') add('error', 'C2', 'Neon yellow-green #EBFF7B is retired. Never use it.', m[0]);
    else if (h === '#000000') add('error', 'C1', 'Pure black. Use off black #191919.', m[0]);
    else if (!PALETTE.includes(h)) add('error', 'C1', `Colour ${m[0]} is not in the palette (#FF4400, #FCACC7, #191919, #FFFFFF, #2B2B2B, #E2E2E2).`, m[0]);
  }
  for (const m of css.matchAll(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/gi)) {
    if (!PALETTE_RGB.includes(`${m[1]},${m[2]},${m[3]}`)) add('error', 'C1', 'Colour is not in the palette (tints of palette colours are fine, other colours are not).', m[0]);
  }
  for (const m of css.matchAll(/rgba?\(\s*\d+[\s,]+\d+[\s,]+\d+\s*[,/]\s*(0?\.\d+|\d+%)\s*\)/gi)) add('error', 'C1', 'Transparent colour. Colours are solid: no tints made by transparency.', m[0]);
  for (const m of css.matchAll(/#[0-9a-fA-F]{8}\b/g)) if (!/ff$/i.test(m[0])) add('error', 'C1', 'Transparent colour. Colours are solid.', m[0]);
  for (const m of css.matchAll(/(?:^|[;{\s])font\s*:\s*([^;}]+)/gi)) {
    const fams = m[1].replace(/^.*?\d+(?:\.\d+)?(?:px|pt|em|rem|%)(?:\s*\/\s*[\d.]+\w*)?\s+/, '').split(',').map(f => f.trim().replace(/["']/g, '').toLowerCase()).filter(Boolean);
    for (const f of fams) if (!FAMILIES.includes(f)) add('error', 'T1', `Font "${f}" is not a brand font. No fallbacks: if a font is missing, stop.`, m[0].trim());
  }
  for (const m of css.matchAll(/hsla?\([^)]*\)|\b(?:lab|lch|oklab|oklch|color)\([^)]*\)/gi)) add('error', 'C1', 'Use palette hex values, not hsl() or other colour functions.', m[0]);
  for (const m of css.matchAll(/(?:^|[;{\s"'])(?:color|background(?:-color)?|fill|stroke|border(?:-\w+)?(?:-color)?|outline(?:-color)?|stop-color)\s*[:=]\s*["']?([a-z]+)\b/gi)) {
    if (NAMED.includes(m[1].toLowerCase())) add('error', 'C1', `Named colour "${m[1]}". Use a palette hex value.`, m[0].trim());
  }
  if (/gradient\s*\(/i.test(css)) add('error', 'C4', 'No gradients.', 'gradient(');
  for (const m of css.matchAll(/\b(box-shadow|text-shadow)\s*:\s*([^;}"']+)/gi)) if (!/^\s*none\s*$/i.test(m[2])) add('error', 'C4', 'No drop shadows, glows or text shadows.', m[0]);
  for (const m of css.matchAll(/drop-shadow\s*\(/gi)) add('error', 'C4', 'No drop shadows.', m[0]);
  for (const m of css.matchAll(/backdrop-filter\s*:\s*([^;}"']+)/gi)) if (!/^\s*none\s*$/i.test(m[1])) add('error', 'C4', 'No blur or frosted-glass effects.', m[0].trim());
  for (const m of css.matchAll(/-webkit-text-stroke(?:-width)?\s*:\s*([^;}"']+)/gi)) if (!/^\s*(0|0px|none)\s*$/i.test(m[1])) add('error', 'C4', 'No outlined type.', m[0]);
  // Photos are always in full colour, exactly as shot (BRAND-RULES P1): no filter and no blend mode on anything.
  for (const m of css.matchAll(/(?:^|[;{\s"'])filter\s*:\s*([^;}"']+)/gi)) {
    const f = m[1].trim().toLowerCase().replace(/\s*!important$/, '');
    if (f === 'none' || f === 'inherit' || f === 'initial' || f === 'unset') continue;
    if (/drop-shadow\s*\(/.test(f)) continue;                                                      // reported as a shadow (C4) below
    add('error', 'P1', 'Filter. Photos are always in full colour, exactly as shot: no black and white, duotone, tint, contrast, brightness or saturation changes, and no filters on graphics either.', m[0].trim());
  }
  for (const m of css.matchAll(/\b(?:mix|background)-blend-mode\s*:\s*([^;}"']+)/gi)) {
    for (const b of m[1].split(',').map(x => x.trim().toLowerCase().replace(/\s*!important$/, ''))) {
      if (['normal', 'inherit', 'initial', 'unset'].includes(b)) continue;
      add('error', 'P1', `Blend mode "${b}". Photos are always in full colour: no multiply, no duotone, no blend effects.`, m[0].trim());
    }
  }
  for (const m of css.matchAll(/font-family\s*:\s*([^;}]+)/gi)) {
    for (const fam of m[1].split(',').map(s => s.trim().replace(/^["']|["']$/g, '').toLowerCase()).filter(Boolean)) {
      if (fam.startsWith('var(') || fam === 'inherit') continue;
      if (!FAMILIES.includes(fam)) add('error', 'T1', `Font "${fam}" is not a brand font. Only Midnight Sans ST Pro, Violet Sans, TT Commons Pro and Instrument Serif. No fallbacks: if a font is missing, stop.`, m[0].trim());
    }
  }
  return out;
}

const decodeEntities = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

const BLOCK = /^(div|p|h[1-6]|li|ul|ol|section|article|header|footer|main|figure|figcaption|blockquote|br|tr|td|th|table|span\s[^>]*class="[^"]*\bline\b)/i;

// Visible text of an HTML document, as pieces: one per block (inline tags are joined without a break).
export function htmlText(html) {
  const body = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template|noscript)[\s\S]*?<\/\1>/gi, '').replace(/<head[\s\S]*?<\/head>/i, '');
  const pieces = [];
  let cur = '';
  for (const part of body.split(/(<[^>]+>)/)) {
    if (part.startsWith('<')) {
      const tag = part.replace(/^<\/?/, '');
      const alt = part.match(/\balt\s*=\s*["']([^"']*)["']/i);
      if (alt && alt[1].trim()) { pieces.push(cur); cur = ''; pieces.push(alt[1]); }
      if (BLOCK.test(tag)) { pieces.push(cur); cur = ''; }
    } else cur += part;
  }
  pieces.push(cur);
  return pieces.map(p => decodeEntities(p).replace(/\s+/g, ' ').trim()).filter(Boolean);
}

function resolveSrc(src, file) {
  if (/^https?:/i.test(src) || src.startsWith('data:')) return null;
  if (src.startsWith('file://')) return fileURLToPath(src);
  const base = path.dirname(file);
  return path.resolve(base, decodeURIComponent(src.split('?')[0]));
}

// Lockup images in HTML: must be agency master files, unchanged, and placed without effects (BRAND-RULES L1).
function checkLockupImgs(html, file) {
  const out = [];
  const idx = hashIndex();
  const baseHref = (html.match(/<base\s+href\s*=\s*["']([^"']+)["']/i) || [])[1];
  const baseFile = baseHref ? (baseHref.startsWith('file://') ? path.join(fileURLToPath(baseHref), 'x') : path.join(path.resolve(path.dirname(file), baseHref), 'x')) : file;
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    const src = (tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1] || '';
    const looksLockup = /BATTLE-GLOBAL_|assets\/logos\/|lockup|logo/i.test(src) || /\bclass\s*=\s*["'][^"']*(lockup|logo)/i.test(tag) || /\balt\s*=\s*["'][^"']*battle\s+global/i.test(tag);
    if (!looksLockup) continue;
    const abs = resolveSrc(src, baseFile);
    if (!abs || !fs.existsSync(abs)) { out.push(finding('error', 'L1', 'Lockup image not found. Use the agency master files in assets/logos.', src)); continue; }
    const hit = idx.get(sha256(abs));
    if (!hit) { out.push(finding('error', 'L1', 'This lockup file is not an agency master (its fingerprint is not in assets/logos/MANIFEST.json). It has been changed or redrawn. Use the files in assets/logos unchanged.', src)); continue; }
    const style = (tag.match(/\bstyle\s*=\s*["']([^"']*)["']/i) || [])[1] || '';
    for (const prop of ['filter', 'opacity', 'mix-blend-mode', 'outline', 'border', 'box-shadow', 'clip-path', 'mask', '-webkit-mask', 'transform', 'object-fit']) {
      if (new RegExp('(^|;)\\s*' + prop.replace('-', '\\-') + '\\s*:', 'i').test(style)) out.push(finding('error', 'L1', `Lockup has "${prop}" applied. Place it as supplied: no effects, outlines, recolouring, rotating, cropping or stretching.`, style));
    }
    const wv = style.match(/(?:^|;)\s*width\s*:\s*([\d.]+)px/i), hv = style.match(/(?:^|;)\s*height\s*:\s*([\d.]+)px/i);
    if (wv && hv && hit.viewBox) {
      const ratio = (Number(wv[1]) / Number(hv[1])) / (hit.viewBox[0] / hit.viewBox[1]);
      if (Math.abs(ratio - 1) > 0.02) out.push(finding('error', 'L1', 'Lockup is stretched or squashed. Set only its width (or only its height).', style));
    }
  }
  // A lockup typed as text: an element whose whole text is BATTLE or GLOBAL, or an inline SVG that spells it
  for (const m of html.matchAll(/<(\w+)[^>]*>\s*(BATTLE|GLOBAL)\s*<\/\1>/gi)) out.push(finding('error', 'L1', 'Looks like a typed lockup (BATTLE / GLOBAL set as separate boxes or lines). Never type or rebuild the lockup: place the agency file.', m[0].slice(0, 80)));
  for (const m of html.matchAll(/<svg[\s\S]*?<\/svg>/gi)) if (/<text[\s\S]*?(battle|global)/i.test(m[0])) out.push(finding('error', 'L1', 'Inline SVG spells out BATTLE / GLOBAL: a redrawn lockup. Place the agency file instead.', m[0].slice(0, 80)));
  return out;
}

// Inline SVG in a page: the only effect allowed is the templates' optional grain (grey noise over a photo, no colour change).
function checkInlineSvg(html) {
  const out = [];
  for (const m of html.matchAll(/<svg\b[\s\S]*?<\/svg>/gi)) {
    const svg = m[0];
    if (/<image\b[^>]*\bfilter\s*=/i.test(svg) || /<image\b[^>]*\bstyle\s*=\s*["'][^"']*filter/i.test(svg)) out.push(finding('error', 'P1', 'A filter on a photo inside an SVG. Photos are always in full colour, exactly as shot.', svg.slice(0, 80)));
    if (/<(?:linear|radial)Gradient\b/i.test(svg)) out.push(finding('error', 'C4', 'Gradient in an inline SVG. Flat colour only.', svg.slice(0, 80)));
    const prims = [...svg.matchAll(/<(fe[A-Z]\w*)\b([^>]*)>/g)];
    const grain = p => p[1] === 'feTurbulence' || (p[1] === 'feColorMatrix' && /type\s*=\s*["']saturate["']/.test(p[2]) && /values\s*=\s*["']0["']/.test(p[2]));
    if (prims.some(p => !grain(p))) out.push(finding('error', 'C4', 'Filter effect in an inline SVG (shadow, blur, glow, colour change or duotone). The only effect is the templates\' grain.', svg.slice(0, 80)));
  }
  return out;
}

// Arrows (BRAND-RULES F5): the small swipe arrow only on a carousel slide (a grid post with a counter such as 02 / 04), never on the last slide.
function checkArrows(html) {
  const out = [];
  const arrows = [...html.matchAll(/<[a-z][^>]*\bclass\s*=\s*["'][^"']*\barrow\b[^"']*["'][^>]*>/gi)];
  if (!arrows.length) return out;
  const counter = htmlText(html).map(t => t.match(/^0?(\d{1,2})\s*\/\s*0?(\d{1,2})$/)).find(Boolean);
  const canvas = (html.match(/<[a-z][^>]*\bdata-canvas\b[^>]*>/i) || [''])[0];
  if (/\b(?:story|landscape)\b/.test(canvas)) out.push(finding('error', 'F5', 'An arrow on a story or a landscape design. The swipe arrow is only for carousel slides (grid posts).', arrows[0][0].slice(0, 80)));
  else if (!counter) out.push(finding('error', 'F5', 'An arrow on a design that is not a carousel slide. The swipe arrow goes only on carousel slides, with a counter such as 02 / 04: never on single posts, documents, slides, emails, buttons or links.', arrows[0][0].slice(0, 80)));
  else if (Number(counter[1]) >= Number(counter[2])) out.push(finding('error', 'F5', 'An arrow on the last slide of a carousel. The last slide has no arrow.', `${counter[0]}`));
  return out;
}

export function checkSource(file, opts = {}) {
  const ext = path.extname(file).toLowerCase();
  const text = fs.readFileSync(file, 'utf8');
  const out = [];
  if (ext === '.html' || ext === '.htm') {
    for (const m of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) out.push(...checkCss(m[1], 'style'));
    for (const m of text.matchAll(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/gi)) out.push(...checkCss(m[2], 'style attribute'));
    if (/@import\b/i.test(text)) out.push(finding('error', 'A1', 'No @import. Link style sheets from this repository with <link>.'));
    for (const m of text.matchAll(/<link[^>]+href\s*=\s*["']([^"']+\.css(?:[?#][^"']*)?)["']/gi)) {
      const abs = resolveSrc(m[1].replace(/[?#].*$/, ''), file);
      if (abs && fs.existsSync(abs) && !fs.realpathSync(abs).startsWith(fs.realpathSync(ROOT) + path.sep)) out.push(finding('error', 'A1', `The page links to a style sheet outside this repository (${m[1]}). Keep the design and its files inside the repository.`));
      else if (abs && fs.existsSync(abs)) out.push(...checkCss(fs.readFileSync(abs, 'utf8'), path.basename(abs)));
    }
    out.push(...checkLockupImgs(text, file));
    out.push(...checkInlineSvg(text), ...checkArrows(text));
    out.push(...checkWording(htmlText(text).filter((t, i, a) => !/^PHOTO SLOT\b/i.test(t) && !(i > 0 && /^PHOTO SLOT\b/i.test(a[i - 1]))), { audience: opts.audience }));   // the empty slot and its brief are not words on the design (P7 holds the slot)
    if (/data-placeholder/i.test(text)) out.push(finding(opts.draft ? 'warning' : 'hold', 'P7', 'An empty photo slot is still in the design. It is not ready to publish: add a photo the brand owner has cleared, or use a template without a photo.'));
  } else if (ext === '.css') {
    out.push(...checkCss(text));
  } else if (ext === '.svg') {
    const idx = hashIndex();
    if (idx.has(sha256(file))) return out;                                    // an agency master: fine as it is
    const attrs = [...text.matchAll(/\b(?:fill|stroke|stop-color|color|style)\s*=\s*(["'])([^"']*)\1/gi)].map(m => m[0].replace(/\s*=\s*["']/, ':').replace(/["']$/, '')).join(';');
    out.push(...checkCss(attrs + '\n' + [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n')));
    const words = [...text.matchAll(/<(?:text|tspan)[^>]*>([^<]*)</gi)].map(m => decodeEntities(m[1]).trim()).filter(Boolean);
    if (/BATTLE-GLOBAL_|lockup|logo/i.test(path.basename(file)) || words.some(t => /\b(battle|global)\b/i.test(t)))
      out.push(finding('error', 'L1', 'This SVG is not an agency master file but it is named or spelled like the lockup. Never redraw the lockup: use assets/logos unchanged.', path.basename(file)));
    if (/<(?:linear|radial)Gradient\b/i.test(text)) out.push(finding('error', 'C4', 'Gradient in the SVG. Flat colour only.'));
    if (/<filter\b|<fe[A-Z]\w*/.test(text)) out.push(finding('error', 'C4', 'Filter effect in the SVG (shadow, blur or glow). No effects.'));
    out.push(...checkWording(words, { audience: opts.audience }));
  } else if (ext === '.json') {
    let data;
    try { data = JSON.parse(text); } catch (e) { return [finding('error', 'F0', `Not valid JSON: ${e.message}`)]; }
    const skip = new Set(['template', 'size', 'photo', 'out', 'field', 'colourway', 'layout', 'lockup', 'id', 'file', 'src', 'path', 'city', 'code', 'cityCode', 'audience', 'headlineFace']);
    const strings = [];
    const walk = (v, k) => {
      if (typeof v === 'string') { if (!skip.has(k) && !/^(#[0-9a-f]{3,8}|https?:|\.{0,2}\/)/i.test(v)) strings.push(v); }
      else if (Array.isArray(v)) v.forEach(x => walk(x, k));
      else if (v && typeof v === 'object') for (const [kk, vv] of Object.entries(v)) walk(vv, kk);
    };
    walk(data, '');
    out.push(...checkWording(strings, { city: typeof data.city === 'string' ? data.city : undefined, audience: data.audience === 'US' ? 'US' : opts.audience }));
    const colours = JSON.stringify(data).match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    out.push(...checkCss(colours.map(c => `color:${c}`).join(';')));
  } else {
    // .md, .txt and other copy: every line is a piece of text
    out.push(...checkWording(text.split('\n').map(l => l.trim()).filter(Boolean), { audience: opts.audience }));
  }
  return out;
}

export { manifest };

#!/usr/bin/env node
// Renders social assets from JSON specs, then runs the brand check on each result.
//   npm run render -- my-post.json                 one spec (output goes to out/)
//   npm run render -- my-specs/ --out out/dublin    every spec in a folder
//   npm run render:examples                        the examples in templates/examples (output: templates/examples/output)
// It stops before rendering if a brand font is missing, a city has no agency lockup, or a city code is not an agency code.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { findFonts, missingFontsMessage, fontFaceCss, ROOT, fileGuard } from '../tools/lib/fonts.mjs';
import { lockupFile, CITY_CODES, cities, manifest } from '../tools/lib/lockups.mjs';
import { TEMPLATES, SIZES } from './formats.mjs';
import { checkSource, htmlText } from '../tools/lib/source.mjs';
import { checkImage } from '../tools/lib/image.mjs';
import { measureHtml, closeBrowser } from '../tools/lib/render-check.mjs';

const args = process.argv.slice(2);
const draft = args.includes('--draft');          // examples only: an empty photo slot is a warning, not a hold
const outIdx = args.indexOf('--out');
let outDir = outIdx >= 0 ? path.resolve(args[outIdx + 1]) : null;
const inputs = args.filter((a, i) => !a.startsWith("--") && (outIdx < 0 || i !== outIdx + 1));
if (!inputs.length) { console.error('Usage: npm run render -- <spec.json or folder> [--out <folder>]'); process.exit(2); }

const specs = [];
for (const inp of inputs) {
  const abs = path.resolve(inp);
  if (!fs.existsSync(abs)) { console.error(`Not found: ${inp}`); process.exit(2); }
  if (fs.statSync(abs).isDirectory()) {
    for (const f of fs.readdirSync(abs).sort()) if (f.endsWith('.json')) specs.push(path.join(abs, f));
    if (!outDir && path.resolve(abs) === path.join(ROOT, 'templates', 'examples')) outDir = path.join(abs, 'output');
  } else specs.push(abs);
}
outDir ||= path.join(ROOT, 'out');
if (draft && specs.some(f => path.dirname(f) !== path.join(ROOT, 'templates', 'examples'))) { console.error('--draft is only for the examples in templates/examples.'); process.exit(2); }

// 1. fonts: never substitute
const { found, missing } = findFonts();
if (missing.length) { console.error(missingFontsMessage(missing)); process.exit(2); }

// 2. validate every spec before rendering anything
const problems = [];
const jobs = [];
for (const file of specs) {
  let s;
  try { s = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { problems.push(`${path.basename(file)}: not valid JSON (${e.message})`); continue; }
  const t = TEMPLATES[s.template];
  if (!t) { problems.push(`${path.basename(file)}: unknown template "${s.template}". Templates: ${Object.keys(TEMPLATES).join(', ')}`); continue; }
  const sizes = s.sizes || (s.size ? [s.size] : t.sizes);
  for (const z of sizes) if (!t.sizes.includes(z)) problems.push(`${path.basename(file)}: template "${s.template}" has no "${z}" size (it has: ${t.sizes.join(', ')})`);
  for (const n of t.needs) if (s[n] === undefined || s[n] === '') problems.push(`${path.basename(file)}: "${n}" is required for template "${s.template}"`);
  // Every value goes into the page: numbers must be numbers in range, flags must be true or false, text must be text.
  const NUMS = { headlineSize: [40, 400], bodyWidth: [300, 1700] };
  for (const [k, v] of Object.entries(s)) {
    if (NUMS[k]) { if (typeof v !== 'number' || v < NUMS[k][0] || v > NUMS[k][1]) problems.push(`${path.basename(file)}: "${k}" must be a number from ${NUMS[k][0]} to ${NUMS[k][1]}`); }
    else if (['last', 'arrow'].includes(k)) { if (typeof v !== 'boolean') problems.push(`${path.basename(file)}: "${k}" must be true or false`); }
    else if (k === 'headlineFace') { if (!['12', '60'].includes(v)) problems.push(`${path.basename(file)}: "headlineFace" must be "12" or "60"`); }
    else if (k === 'sizes') { if (!Array.isArray(v) || v.some(x => typeof x !== 'string')) problems.push(`${path.basename(file)}: "sizes" must be a list of size names`); }
    else if (!(typeof v === 'string' || (Array.isArray(v) && v.every(x => typeof x === 'string')))) problems.push(`${path.basename(file)}: "${k}" must be text or a list of text`);
  }
  if (s.arrow === true && !s.counter) problems.push(`${path.basename(file)}: "arrow" needs a "counter" (02 / 04). The swipe arrow goes only on carousel slides (BRAND-RULES F5).`);
  if (s.audience !== undefined && !['US', 'global'].includes(s.audience)) problems.push(`${path.basename(file)}: "audience" must be "US" or "global"`);
  const field = s.field || t.fields[0];
  if (!t.fields.includes(field)) problems.push(`${path.basename(file)}: field "${field}" is not allowed for "${s.template}" (allowed: ${t.fields.join(', ')})`);
  if (s.city && !cities().includes(s.city)) problems.push(`${path.basename(file)}: there is no agency lockup for "${s.city}". Never type or build one: ask the brand owner. Cities with a lockup: ${cities().join(', ')}`);
  if (t.usesCode && s.city && !CITY_CODES[s.city]) problems.push(`${path.basename(file)}: "${s.city}" has no city code the agency has confirmed (confirmed: ${Object.entries(CITY_CODES).map(([c, k]) => `${k} ${c}`).join(', ')}). Use a template without a city code, or ask the brand owner; never invent a code.`);
  if (s.photo) {
    const ph = path.resolve(path.dirname(file), s.photo);
    if (!ph.startsWith(path.join(ROOT, 'photos') + path.sep)) problems.push(`${path.basename(file)}: photos must be in the photos/ folder of this repository (ignored by git), and cleared by the brand owner: ${s.photo}`);
    else if (!fs.existsSync(ph)) problems.push(`${path.basename(file)}: photo not found: ${s.photo}`);
  }
  if (field === 'orange' && s.body && ((Array.isArray(s.body) && s.body.length > 1) || String(s.body).length > 60)) problems.push(`${path.basename(file)}: sentences on orange (pink on orange is 1.95:1). One short line at most; put sentences on a pink, white or off black slide (BRAND-RULES C5).`);
  for (const z of sizes) jobs.push({ file, s: { ...s, field }, size: z, t });
}
if (problems.length) { console.error('STOPPED: fix these specs first.\n' + problems.map(p => '  - ' + p).join('\n')); process.exit(1); }

// 3. render
const { chromium } = await import('playwright');
// Pages are opened with JavaScript off and no network: only local files load.
const browser = await chromium.launch();
const context = await browser.newContext({ deviceScaleFactor: 1, javaScriptEnabled: false });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-render-'));
await context.route('**/*', fileGuard([tmp]));
const page = await context.newPage();
fs.mkdirSync(outDir, { recursive: true });
const css = fs.readFileSync(path.join(ROOT, 'templates', 'brand.css'), 'utf8');
const faces = fontFaceCss(found);
let failed = 0;

for (const { file, s, size, t } of jobs) {
  const [W, H] = SIZES[size];
  const name = `${path.basename(file, '.json')}-${size}`;
  const ctx = {
    W, H, m: size === 'landscape' ? 96 : 72,
    lockup: ({ city, colourway }) => {
      const p = lockupFile({ city, layout: 'stacked', colourway, format: 'svg' });
      const rel = path.relative(ROOT, p).split(path.sep).join('/');
      return { url: pathToFileURL(p).href, viewBox: manifest().files[rel].viewBox };
    },
    // photos: full colour, exactly as shot, with the optional 5% grain (grey noise, no colour change) (BRAND-RULES P1)
    photo: (spec, slot) => spec.photo
      ? `<div class="photo"><img src="${pathToFileURL(path.resolve(path.dirname(file), spec.photo)).href}" alt=""><svg class="grain" aria-hidden="true"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg></div>`
      : `<div class="slot${slot === 'dark' ? ' tag-top' : ''}" data-placeholder${slot === 'light' ? ' style="background:var(--grey)"' : ''}><div class="slot-tag"${slot === 'light' ? ' style="color:var(--charcoal)"' : ''}>PHOTO SLOT<br>${esc(spec.photoBrief || 'full colour. women first. equipment obvious. 2026 event or professionally shot')}</div></div>`,
  };
  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>${name}</title><style>${faces}\n${css}</style></head>
<body><div id="c" data-canvas class="canvas ${size} f-${s.field}" style="width:${W}px;height:${H}px">${t.html(s, size, ctx)}</div></body></html>`;
  const htmlFile = path.join(tmp, name + '.html');
  fs.writeFileSync(htmlFile, html);
  await page.setViewportSize({ width: W, height: H });
  await page.goto(pathToFileURL(htmlFile).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every(i => i.complete));
const broken = await page.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => decodeURIComponent(i.src.split('/').pop())));
if (broken.length) { console.error(`${name}: could not load ${broken.join(', ')}. Photos must be real image files inside the photos/ folder.`); failed++; continue; }
  const outFile = path.join(outDir, name + '.png');
  await page.locator('#c').screenshot({ path: outFile, omitBackground: true });
  // the words on the image, next to it, so the check can read them later (the check cannot read pixels)
  // (an empty photo slot is written as the line PHOTO SLOT, so the image stays held until a photo is in)
  const onImage = htmlText(html).map(t => (/^PHOTO SLOT\b/i.test(t) ? 'PHOTO SLOT' : t)).filter((t, i, a) => !(i > 0 && a[i - 1] === 'PHOTO SLOT'));   // the slot's brief is not a word on the design
  const caption = s.caption ? [].concat(s.caption).join('\n') : '';
  fs.writeFileSync(outFile.replace(/\.png$/, '.txt'), onImage.join('\n') + '\n' + (caption ? '\n' + caption + '\n' : ''));

  // 4. check: the spec, the page and the image
  const audience = s.audience === 'US' ? 'US' : undefined;
  const findings = [...checkSource(file), ...checkSource(htmlFile, { draft, audience }), ...await measureHtml(htmlFile, [tmp]), ...checkImage(outFile)];
  const seen = new Set();
  const uniq = findings.filter(f => { const k = f.level + f.rule + f.message + (f.text || ''); if (seen.has(k)) return false; seen.add(k); return true; });
  const bad = uniq.filter(f => f.level !== 'warning');
  if (bad.length) failed++;
  console.log(`${bad.length ? 'FAIL' : 'PASS'}  ${path.relative(process.cwd(), outFile)}`);
  for (const f of uniq) console.log(`  ${f.level.toUpperCase().padEnd(7)} [${f.rule}] ${f.message}${f.text ? `\n          > ${f.text}` : ''}`);
}
await browser.close();
await closeBrowser();
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n${jobs.length - failed} of ${jobs.length} passed the brand check.${failed ? ' Do not use the failing files: fix them, or send the held wording to the brand owner.' : ''}`);
process.exit(failed ? 1 : 0);

function esc(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

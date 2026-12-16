// Measures an HTML design in a real browser: fonts actually loaded, computed colours and colour pairs, and the lockup's
// size and clear space (BRAND-RULES T1, C1, C3, C4, L3, L4, L5). Needs Playwright's Chromium (npx playwright install chromium).
import path from 'node:path';
import { manifest } from './lockups.mjs';
import { PALETTE } from './source.mjs';
import { fileGuard } from './fonts.mjs';

let browserPromise = null;
async function browser() {
  if (!browserPromise) {
    const { chromium } = await import('playwright');
    browserPromise = chromium.launch();
  }
  return browserPromise;
}
export async function closeBrowser() { if (browserPromise) (await browserPromise).close(); browserPromise = null; }

export async function measureHtml(file, allow = []) {   // allow: folders the tools themselves wrote the page into
  const lockups = {};
  for (const [p, e] of Object.entries(manifest().files)) {
    const svg = p.replace(/\.png$/, '.svg');
    const vb = manifest().files[svg]?.viewBox;
    lockups[path.basename(p)] = { colourway: e.colourway, viewBox: vb };
  }
  const b = await browser();
  // JavaScript off and no network: a checked page cannot run code or send anything anywhere.
  const context = await b.newContext({ viewport: { width: 1920, height: 1920 }, javaScriptEnabled: false });
  await context.route("**/*", fileGuard(allow));
  const page = await context.newPage();
  try {
    await page.goto('file://' + path.resolve(file));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 15000 }).catch(() => {});
    return await page.evaluate(({ lockups, PALETTE }) => {
      const out = [];
      const add = (level, rule, message, text) => out.push({ level, rule, message, ...(text ? { text } : {}) });
      const canvas = document.querySelector('[data-canvas]') || document.getElementById('c') || document.body;
      const C = canvas.getBoundingClientRect();
      for (const i of document.images) if (!i.naturalWidth) add('error', 'A1', 'An image did not load (missing, outside this repository, or not an image file). Photos go in the photos/ folder; lockups come from assets/logos.', decodeURIComponent(i.src.split('/').pop()));
      const rgb = s => { const m = s.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null; };
      const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
      const onPalette = c => PALETTE.includes(hex(c));
      const hexOf = v => { const c = rgb(v); return c ? hex(c) : null; };
      const bgOf = el => { while (el) { const c = rgb(getComputedStyle(el).backgroundColor); if (c && c.a > 0.5) return hex(c); el = el.parentElement; } return null; };
      const NAMES = { '#FF4400': 'orange', '#FCACC7': 'pink', '#191919': 'off black', '#FFFFFF': 'white', '#2B2B2B': 'charcoal', '#E2E2E2': 'grey' };
      const FORBID = { 'white on orange': 1, 'off black on orange': 1, 'charcoal on orange': 1, 'white on pink': 1, 'pink on white': 1, 'orange on white': 1, 'grey on orange': 1, 'grey on pink': 1, 'orange on charcoal': 1,
        'grey on white': 1, 'charcoal on white': 1, 'charcoal on pink': 1 };

      // fonts: every face used by visible text must be a loaded @font-face
      const loadedFaces = [...document.fonts].filter(f => f.status === 'loaded').map(f => ({ fam: f.family.replace(/["']/g, '').toLowerCase(), weight: parseInt(f.weight, 10) || 400 }));
      const loaded = new Set(loadedFaces.map(f => f.fam));
      const texts = [];
      const walker = document.createTreeWalker(canvas, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode;
        if (!n.textContent.trim()) continue;
        const el = n.parentElement;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
        const r = document.createRange(); r.selectNodeContents(n);
        const rects = [...r.getClientRects()].filter(x => x.width > 0 && x.height > 0);
        if (!rects.length) continue;
        const u = rects.reduce((a, x) => ({ left: Math.min(a.left, x.left), top: Math.min(a.top, x.top), right: Math.max(a.right, x.right), bottom: Math.max(a.bottom, x.bottom) }), { left: 1e9, top: 1e9, right: -1e9, bottom: -1e9 });
        texts.push({ el, rect: u, text: n.textContent.trim().slice(0, 40), full: n.textContent.trim(), size: parseFloat(cs.fontSize), backdrop: !!el.closest('[data-backdrop]') && /^[A-Z]{3}$/.test(n.textContent.trim()), placeholder: !!el.closest('[data-placeholder]') });
        const fam = cs.fontFamily.split(',')[0].trim().replace(/["']/g, '').toLowerCase();
        if (!loaded.has(fam)) add('error', 'T1', `Text is not set in a loaded brand font ("${cs.fontFamily}"). Install the brand fonts; never use a stand-in.`, n.textContent.trim().slice(0, 40));
        if (cs.textShadow !== 'none') add('error', 'C4', 'Text shadow. No shadows or glows.', n.textContent.trim().slice(0, 40));
        if (parseFloat(cs.webkitTextStrokeWidth) > 0) add('error', 'C4', 'Outlined type.', n.textContent.trim().slice(0, 40));
        if (/italic|oblique/.test(cs.fontStyle) && !/serif/.test(fam)) add('error', 'T6', 'Fake italic on a brand face.', n.textContent.trim().slice(0, 40));
        if (loaded.has(fam) && !loadedFaces.some(f => f.fam === fam && Math.abs(f.weight - parseInt(cs.fontWeight, 10)) <= 100)) add('error', 'T6', `Fake bold or light: "${fam}" has no ${cs.fontWeight} weight, so the browser fakes it.`, n.textContent.trim().slice(0, 40));
        if (hexOf(cs.color) === '#FF4400' && bgOf(el) === '#FCACC7' && parseFloat(cs.fontSize) < 60) add('error', 'C3', 'Orange on pink is for big display type only (60 px and up).', n.textContent.trim().slice(0, 40));
        // orange on off black: the agency's small details only, in Violet Sans labels and counters of 28 px and under (BRAND-RULES C3)
        if (hexOf(cs.color) === '#FF4400' && bgOf(el) === '#191919') {
          if (parseFloat(cs.fontSize) > 28) add('error', 'C3', 'Orange on off black is for small details only (28 px and under): small labels, counters and the swipe arrow. No large orange type on off black.', n.textContent.trim().slice(0, 40));
          else if (!/violet/.test(fam)) add('error', 'C3', 'Orange on off black is only for small Violet Sans labels and counters, never body text or headlines. Text on off black is white or pink.', n.textContent.trim().slice(0, 40));
        }
      }

      // computed colours of everything on the canvas
      const els = [canvas, ...canvas.querySelectorAll('*')];
      for (const el of els) {
        const cs = getComputedStyle(el);
        const checks = [['background-color', cs.backgroundColor]];
        if ([...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) checks.push(['color', cs.color]);
        for (const side of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(cs['border' + side + 'Width']) > 0 && cs['border' + side + 'Style'] !== 'none') {
          checks.push(['border colour', cs['border' + side + 'Color']]);
          // a rule or border is ink on the field behind it: the same pairs as text (grey rules on white are not allowed)
          const bc = hexOf(cs['border' + side + 'Color']), field = bgOf(el.parentElement);
          const pair = `${NAMES[bc] || bc} on ${NAMES[field] || field}`;
          if (bc && field && FORBID[pair]) add('error', 'C3', `Colour pair not allowed for a rule or border: ${pair}. On white and pink, rules and borders are off black.`, (el.className || el.tagName).toString().slice(0, 40));
        }
        for (const [what, v] of checks) {
          const c = rgb(v);
          if (!c || c.a === 0) continue;
          if (!onPalette(c)) add('error', 'C1', `${what} ${hex(c)} is not in the palette.`, (el.className || el.tagName).toString().slice(0, 40));
        }
        const tag = (el.className && el.className.baseVal === undefined ? el.className : el.tagName).toString().slice(0, 40);
        for (const [what, v] of checks) { const c = rgb(v); if (c && c.a > 0.01 && c.a < 0.99) add('error', 'C1', `Transparent ${what}. Colours are solid: no tints made by transparency.`, tag); }
        if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) add('error', 'C4', 'Outline on an element. No outlines or keylines.', tag);
        if (el.tagName === 'CANVAS') add('error', 'F4', 'Drawing on a canvas cannot be checked. Use the templates.', tag);
        for (const pseudo of ['::before', '::after']) { const c = getComputedStyle(el, pseudo).content; if (c && c !== 'none' && c !== 'normal' && c !== '""') add('error', 'F4', `Text or shapes added with ${pseudo} cannot be checked. Put words in the page itself.`, tag); }
        if (el.tagName === 'svg' && !el.closest('.photo') && !el.classList.contains('arrow')) add('error', 'F4', 'A drawn SVG graphic. Use the agency files and the templates; no drawn graphics, icons or arrows, and never a redrawn lockup.', tag);
        if (cs.mixBlendMode !== 'normal' || (cs.backgroundBlendMode && cs.backgroundBlendMode.split(',').some(b => b.trim() !== 'normal'))) add('error', 'P1', 'Blend mode. Photos are always in full colour: no multiply, no duotone, no blend effects.', tag);
        // photos: full colour, exactly as shot. Nothing may change their colour: no filter or transparency on the photo or on a box around it.
        if (el.tagName === 'IMG' && !/BATTLE-GLOBAL_/.test(el.src)) {
          for (let a = el; a && a !== canvas.parentElement; a = a.parentElement) {
            const ac = getComputedStyle(a);
            if (ac.filter !== 'none' || +ac.opacity < 1) { add('error', 'P1', 'The photo is filtered or see-through (filter or opacity on it or on a box around it). Photos are always in full colour, exactly as shot.', decodeURIComponent(el.src.split('/').pop()).slice(0, 40)); break; }
          }
        }
        if (el.tagName === 'IMG' && /BATTLE-GLOBAL_/.test(el.src)) {
          if (cs.filter !== 'none' || +cs.opacity < 1 || cs.mixBlendMode !== 'normal' || cs.transform !== 'none' || cs.clipPath !== 'none' || (cs.maskImage && cs.maskImage !== 'none') || (cs.webkitMaskImage && cs.webkitMaskImage !== 'none') || cs.boxShadow !== 'none' || (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || parseFloat(cs.borderTopWidth) > 0)
            add('error', 'L1', 'The lockup has an effect applied (filter, opacity, blend, transform, clip, shadow, outline or border). Place it as supplied.', decodeURIComponent(el.src.split('/').pop()));
          let a = el.parentElement; while (a && a !== canvas.parentElement) { const ac = getComputedStyle(a); if (ac.filter !== 'none' || +ac.opacity < 1 || ac.mixBlendMode !== 'normal') { add('error', 'L1', 'An effect on a box around the lockup changes it. Place it as supplied.', decodeURIComponent(el.src.split('/').pop())); break; } a = a.parentElement; }
        }
        if (cs.boxShadow !== 'none') add('error', 'C4', 'Drop shadow on an element. No shadows.', tag);
        if (cs.backgroundImage !== 'none' && /gradient/.test(cs.backgroundImage)) add('error', 'C4', 'Gradient. No gradients.', (el.className || el.tagName).toString().slice(0, 40));
      }

      // colour pairs: text colour against the field behind it
      const photos = [...canvas.querySelectorAll('img')].filter(i => !/BATTLE-GLOBAL_/.test(i.src)).map(i => i.getBoundingClientRect());
      const inside = (a, b) => a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
      for (const t of texts) {
        if (t.placeholder) continue;
        if (photos.some(p => inside(t.rect, p))) continue;                   // text on a photo: judged by eye
        let el = t.el, bg = null;
        while (el) { const c = rgb(getComputedStyle(el).backgroundColor); if (c && c.a > 0.5) { bg = c; break; } el = el.parentElement; }
        if (!bg) continue;
        const fg = rgb(getComputedStyle(t.el).color);
        const pair = `${NAMES[hex(fg)] || hex(fg)} on ${NAMES[hex(bg)] || hex(bg)}`;
        if (hex(bg) === '#FF4400' && t.el.textContent.trim().length > 60) add('error', 'C5', 'Long text on orange. Pink on orange (1.95:1) is for headlines, labels and the address only. Put sentences on a pink, white or off black slide.', t.text);
        if (FORBID[pair]) add('error', 'C3', `Colour pair not allowed: ${pair}. On orange everything is pink; on pink use off black (orange for big display type only); on white use off black; on off black use white or pink (orange for small details only).`, t.text);
      }

      // C5: body text on orange, added up per orange area (a short line split into pieces is still one block)
      const onOrange = new Map();
      for (const t of texts) {
        if (t.placeholder || t.size >= 40 || /violet/i.test(getComputedStyle(t.el).fontFamily) || /serif/i.test(getComputedStyle(t.el).fontFamily)) continue;
        let e = t.el; while (e && hexOf(getComputedStyle(e).backgroundColor) !== '#FF4400') e = e.parentElement;
        if (e) onOrange.set(e, (onOrange.get(e) || 0) + t.full.length);
      }
      for (const n of onOrange.values()) if (n > 60) add('error', 'C5', `${n} characters of body text on orange. At most one short line (60 characters); put sentences on a pink, white or off black slide.`);

      // text on a photo: a person must check it is readable
      for (const t of texts) if (!t.placeholder && photos.some(p => !(t.rect.right < p.left || t.rect.left > p.right || t.rect.bottom < p.top || t.rect.top > p.bottom))) { add('warning', 'C3', 'Text over a photo. Check it is easy to read on the real photo; choose a calm area of the photo.', t.text); break; }

      // stories: words and the lockup stay out of the top 250 px and the bottom 280 px (Instagram's own bars)
      if (Math.round(C.width) === 1080 && Math.round(C.height) === 1920) {
        const bad = r => r.top < C.top + 250 || r.bottom > C.bottom - 280;
        for (const t of texts) if (!t.backdrop && !t.placeholder && bad(t.rect)) add('error', 'F1', 'Text in the story bars. Keep words out of the top 250 px and the bottom 280 px of a story.', t.text);
        for (const img of canvas.querySelectorAll('img')) if (/BATTLE-GLOBAL_/.test(img.src) && bad(img.getBoundingClientRect())) add('error', 'F1', 'Lockup in the story bars. Keep it out of the top 250 px and the bottom 280 px of a story.', decodeURIComponent(img.src.split('/').pop()));
      }

      // lockups: size, clear space, colourway
      for (const img of canvas.querySelectorAll('img')) {
        const name = decodeURIComponent(img.src.split('/').pop());
        const info = lockups[name];
        if (!info) continue;
        const r = img.getBoundingClientRect();
        if (!info.viewBox) continue;
        if (Math.abs((r.width / r.height) / (info.viewBox[0] / info.viewBox[1]) - 1) > 0.02) add('error', 'L1', 'The lockup is stretched or squashed. Keep its own proportions.', name);
        for (let a = img.parentElement; a && a !== document.documentElement; a = a.parentElement) {
          const ac = getComputedStyle(a);
          if (ac.clipPath !== 'none' || (ac.maskImage && ac.maskImage !== 'none') || (ac.webkitMaskImage && ac.webkitMaskImage !== 'none')) { add('error', 'L1', 'The lockup sits inside a clip or mask. Show it whole, with nothing cutting it.', name); break; }
          if (ac.overflow === 'visible') continue;
          const q = a.getBoundingClientRect();
          if (r.left < q.left - 0.5 || r.top < q.top - 0.5 || r.right > q.right + 0.5 || r.bottom > q.bottom + 0.5) { add('error', 'L1', 'Part of the lockup is cut off. Show it whole.', name); break; }
        }
        const boxPx = r.height * 100 / info.viewBox[1];
        // in a document the lockup is measured against its own page (BRAND-RULES L4: 1/45 of the width)
        const pageEl = img.closest('.page');
        const P = pageEl ? pageEl.getBoundingClientRect() : C;
        const min = pageEl ? P.width / 45 : Math.max(24, C.width * 24 / 1080);
        if (boxPx < min - 0.5) add('error', 'L4', `Lockup too small: each box is ${boxPx.toFixed(0)} px tall; the minimum is ${min.toFixed(0)} px on this ${pageEl ? 'page' : 'canvas'} (1/45 of its width).`, name);
        const clear = boxPx / 2;
        const edge = Math.min(r.left - P.left, r.top - P.top, P.right - r.right, P.bottom - r.bottom);
        if (edge < clear - 0.5) add('error', 'L5', `Lockup is ${edge.toFixed(0)} px from the edge; keep at least half a box (${clear.toFixed(0)} px) clear.`, name);
        for (const t of texts) {
          if (t.backdrop || t.placeholder) continue;
          const dx = Math.max(0, t.rect.left - r.right, r.left - t.rect.right), dy = Math.max(0, t.rect.top - r.bottom, r.top - t.rect.bottom);
          const dist = Math.hypot(dx, dy);
          if (dist < clear - 0.5) add('error', 'L5', `Text "${t.text}" is ${dist.toFixed(0)} px from the lockup; keep at least half a box (${clear.toFixed(0)} px) clear.`, name);
        }
        if (info.colourway === 'light') {
          const over = [...canvas.querySelectorAll('[data-backdrop]')].some(b => { const q = b.getBoundingClientRect(); return !(q.right < r.left || q.left > r.right || q.bottom < r.top || q.top > r.bottom); });
          if (!over) add('error', 'L3', 'The Light lockup (dark letters in white boxes) is only for sitting on black display type such as the city code. Use the Dark lockup here.', name);
        }
      }
      return out;
    }, { lockups, PALETTE });
  } finally {
    await context.close();
  }
}

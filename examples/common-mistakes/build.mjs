#!/usr/bin/env node
// Builds the common-mistakes gallery: for each mistake, a wrong and a right version, both run through the brand check.
// The build fails if a wrong version passes the check or a right version fails it.
//   npm run mistakes
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { findFonts, missingFontsMessage, fontFaceCss, ROOT, fileGuard } from '../../tools/lib/fonts.mjs';
import { lockupFile, manifest } from '../../tools/lib/lockups.mjs';
import { checkSource } from '../../tools/lib/source.mjs';
import { checkImage } from '../../tools/lib/image.mjs';
import { measureHtml, closeBrowser } from '../../tools/lib/render-check.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { found, missing } = findFonts();
if (missing.length) { console.error(missingFontsMessage(missing)); process.exit(2); }

const W = 1080, H = 1350, M = 72;
function lockup({ city = 'Dublin', colourway = 'dark', box = 50, left = M, top = null, bottom = M }) {
  const p = lockupFile({ city, layout: 'stacked', colourway, format: 'svg' });
  const vb = manifest().files[path.relative(ROOT, p).split(path.sep).join('/')].viewBox;
  const w = Math.round(box * vb[0] / 100), h = Math.round(box * vb[1] / 100);
  const y = top !== null ? top : H - bottom - h;
  return `<div class="abs" style="left:${left}px;top:${y}px"><img class="lockup" src="${pathToFileURL(p).href}" style="width:${w}px" alt="BATTLE GLOBAL ${city.toUpperCase()}"></div>`;
}
const head = (text, style = '') => `<div class="abs h60" style="left:${M}px;right:${M}px;top:${M}px;font-size:110px;${style}">${text}</div>`;
const label = (text, top, style = '') => `<div class="abs label" style="left:${M}px;top:${top}px;${style}">${text}</div>`;

// A redrawn lockup: typed words in loose boxes with a white keyline (the mistake the check must catch).
const fakeBox = (t, x, y) => `<div class="abs" style="left:${x}px;top:${y}px;background:#191919;color:#FFFFFF;border:6px solid #FFFFFF;padding:16px 22px 10px;font-family:'BG Midnight 12';font-weight:900;font-size:60px;line-height:1">${t}</div>`;

const MISTAKES = [
  {
    id: '01-redrawn-lockup', title: 'Redrawn lockup', rules: ['L1'],
    why: 'The lockup was typed out and boxed by hand, with loose padding and a white keyline. Only the agency file is the lockup.',
    wrong: { field: 'pink', body: head('ENTRIES<br>ARE OPEN') + fakeBox('BATTLE', M, 1000) + fakeBox('GLOBAL', M + 150, 1094) + fakeBox('DUBLIN', M + 40, 1188) },
    right: { field: 'pink', body: head('ENTRIES<br>ARE OPEN') + lockup({}) },
  },
  {
    id: '02-wrong-colourway', title: 'Light lockup on a plain field', rules: ['L3'],
    why: 'The Light lockup (dark letters in white boxes) belongs only on a big off black city code. On pink, use the Dark lockup.',
    wrong: { field: 'pink', body: head('ENTRIES<br>ARE OPEN') + lockup({ colourway: 'light' }) },
    right: { field: 'pink', body: head('ENTRIES<br>ARE OPEN') + lockup({}) },
  },
  {
    id: '03-white-on-orange', title: 'White type on orange', rules: ['C3'],
    why: 'On orange, type is pink. White and off black type on orange are not allowed pairs.',
    wrong: { field: 'orange', body: head('ONE<br>WEEK<br>TO GO', 'color:#FFFFFF') + lockup({}) },
    right: { field: 'orange', body: head('ONE<br>WEEK<br>TO GO') + lockup({}) },
  },
  {
    id: '04-neon', title: 'Neon yellow-green', rules: ['C2'],
    why: 'Neon yellow-green came from the old toolkit. It is retired. On off black, type is white or pink.',
    wrong: { field: 'off-black', body: head('NINE<br>STATIONS', 'color:#EBFF7B') + lockup({}) },
    right: { field: 'off-black', body: head('NINE<br>STATIONS', 'color:var(--pink)') + lockup({}) },
  },
  {
    id: '05-shadows-and-gradients', title: 'Gradient and text shadow', rules: ['C4'],
    why: 'Flat colour only. No gradients, shadows, glows or outlines.',
    wrong: { field: 'orange', style: 'background:linear-gradient(160deg,#FF4400,#FCACC7)', body: head('ONE<br>WEEK<br>TO GO', 'text-shadow:0 8px 24px rgba(0,0,0,.45)') + lockup({}) },
    right: { field: 'orange', body: head('ONE<br>WEEK<br>TO GO') + lockup({}) },
  },
  {
    id: '06-near-miss-colours', title: 'Colours that are nearly right', rules: ['C1'],
    why: 'Use the exact values: orange #FF4400, pink #FCACC7, off black #191919, white #FFFFFF.',
    wrong: { field: 'orange', style: 'background:#FF6A2B', body: head('ONE<br>WEEK<br>TO GO', 'color:#F9B6CF') + lockup({}) },
    right: { field: 'orange', body: head('ONE<br>WEEK<br>TO GO') + lockup({}) },
  },
  {
    id: '07-substitute-font', title: 'A substitute font', rules: ['T1'],
    why: 'Only the four brand typefaces. If a font is missing, stop and install it. Never render in another font.',
    wrong: { field: 'pink', body: head('TEAMS<br>OF FOUR', "font-family:'Arial Black',Arial,sans-serif") + lockup({}) },
    right: { field: 'pink', body: head('TEAMS<br>OF FOUR') + lockup({}) },
  },
  {
    id: '08-crowded-small-lockup', title: 'Lockup too small and crowded', rules: ['L4', 'L5'],
    why: 'Each lockup box is at least 24 px tall on a 1080 px design, with half a box of clear space to the edge and to other text.',
    wrong: { field: 'pink', body: head('ENTRIES<br>ARE OPEN') + label('REGISTER TODAY', 1290) + lockup({ box: 18, left: 8, bottom: 8 }) },
    right: { field: 'pink', body: head('ENTRIES<br>ARE OPEN') + label('REGISTER TODAY', 1000) + lockup({}) },
  },
  {
    id: '09-name-and-wording', title: 'Name and wording', rules: ['N3', 'N2', 'N4', 'W6', 'W7', 'W8', 'W12'],
    why: 'BATTLE GLOBAL DUBLIN has no colon. Never "Battle" alone. The old name is heritage only. Never state a total duration. "Max effort", not "max reps". "Individuals", not "singles". No offer end dates.',
    wrong: { field: 'pink', body: head('BATTLE GLOBAL:<br>DUBLIN', 'font-size:96px') +
      `<div class="abs body" style="left:${M}px;right:${M}px;top:420px">
        <p>Battle Cancer Dublin is back. 81 minutes of max reps.</p><p>Join the battle. Singles welcome. Early bird offer ends Friday.</p></div>` + lockup({}) },
    right: { field: 'pink', body: head('BATTLE GLOBAL<br>DUBLIN', 'font-size:96px') +
      `<div class="abs body" style="left:${M}px;right:${M}px;top:420px">
        <p>Battle Cancer Dublin now runs as BATTLE GLOBAL DUBLIN.</p><p>5 minutes work, 4 minutes rest. Max effort at every station.</p></div>` + lockup({}) },
  },
  {
    id: '10-invented-facts', title: 'Invented facts', rules: ['X2', 'W16'],
    why: 'Only public facts, exactly as written in copy/public-facts.json. Dubai has no public date yet, so say nothing about its date. Numbers need the brand owner.',
    wrong: { field: 'off-black', body: head('DUBAI<br>IS COMING', 'color:var(--white)') + label('14.03.27', 400, 'color:var(--pink)') +
      `<div class="abs body" style="left:${M}px;right:${M}px;top:470px;color:var(--white)"><p>Join 10,000 athletes this spring.</p></div>` + lockup({ city: 'Dubai' }) },
    right: { field: 'off-black', body: head('DUBAI<br>IS COMING', 'color:var(--white)') + lockup({ city: 'Dubai' }) },
  },
  {
    id: '11-orange-on-white', title: 'Orange headings on a white page', rules: ['C3'],
    why: 'On white, every word and every rule is off black. Orange headings, orange number bars and grey rules on a white page are not allowed pairs. Keep the colour for pink, orange or off black fields with their own pairs.',
    wrong: { field: 'white', body: head('HOW IT<br>WORKS', 'color:var(--orange)') + `<div class="abs" style="left:${M}px;top:420px;width:120px;height:56px;background:var(--orange)"></div>` + `<div class="abs" style="left:${M}px;right:${M}px;top:520px;border-top:3px solid var(--grey)"></div>` + lockup({}) },
    right: { field: 'white', body: head('HOW IT<br>WORKS') + `<div class="abs" style="left:${M}px;right:${M}px;top:520px;border-top:3px solid var(--off-black)"></div>` + lockup({}) },
  },
  {
    id: '12-arrow-on-a-single-post', title: 'An arrow on a single post', rules: ['F5'],
    why: 'The small swipe arrow belongs only on carousel slides, next to the counter, and never on the last slide. No arrows on single posts, documents, slides, emails, buttons or links.',
    wrong: { field: 'pink', body: head('ENTRIES<br>ARE OPEN') + label('REGISTER TODAY', 1000) + `<div class="abs" style="right:${M}px;top:1004px;color:var(--off-black)"><svg class="arrow" viewBox="0 0 46 18" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M0 9H44M35 1.5L44 9L35 16.5"/></svg></div>` + lockup({}) },
    right: { field: 'pink', body: head('ENTRIES<br>ARE OPEN') + label('REGISTER TODAY', 1000) + lockup({}) },
  },
];

const { chromium } = await import('playwright');
// Pages are opened with JavaScript off and no network: only local files load.
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: W, height: H }, javaScriptEnabled: false });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-mistakes-'));
await context.route('**/*', fileGuard([tmp]));
const page = await context.newPage();
const css = fontFaceCss(found) + '\n' + fs.readFileSync(path.join(ROOT, 'templates', 'brand.css'), 'utf8');
const rows = [];
let broken = 0;

for (const m of MISTAKES) {
  const out = {};
  for (const kind of ['wrong', 'right']) {
    const v = m[kind];
    // every wrong version carries a band so it can never be mistaken for a real post
    const band = kind === 'wrong' ? `<div class="abs label" style="left:0;right:0;top:0;height:44px;padding-top:12px;text-align:center;background:${v.field === 'off-black' ? '#FFFFFF' : '#191919'};color:${v.field === 'off-black' ? '#191919' : '#FFFFFF'}">WRONG. EXAMPLE OF A MISTAKE. DO NOT USE.</div>` : '';
    const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>${css}</style></head><body>
<div id="c" data-canvas class="canvas grid f-${v.field}" style="width:${W}px;height:${H}px;${v.style || ''}">${v.body}${band}</div></body></html>`;
    const hf = path.join(tmp, `${m.id}-${kind}.html`);
    fs.writeFileSync(hf, html);
    await page.goto(pathToFileURL(hf).href);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].every(i => i.complete));
    const png = path.join(HERE, `${m.id}-${kind}.png`);
    await page.locator('#c').screenshot({ path: png });
    const findings = [...checkSource(hf), ...await measureHtml(hf, [tmp]), ...checkImage(png)].filter(f => f.level !== 'warning');
    out[kind] = findings;
  }
  const caught = [...new Set(out.wrong.map(f => f.rule))];
  const missed = m.rules.filter(r => !caught.includes(r));
  if (missed.length) { broken++; console.error(`FAIL  ${m.id}: the check did not catch ${missed.join(', ')} on the wrong version`); }
  if (out.right.length) { broken++; console.error(`FAIL  ${m.id}: the right version does not pass:\n` + out.right.map(f => `    [${f.rule}] ${f.message}`).join('\n')); }
  if (!missed.length && !out.right.length) console.log(`OK    ${m.id}: wrong caught (${caught.join(', ')}), right passes`);
  const msgs = [...new Map(out.wrong.map(f => [f.rule + f.message, f])).values()].slice(0, 6)
    .map(f => `- ${f.level === 'hold' ? 'HOLD' : 'ERROR'} [${f.rule}] ${f.message.replace(/\|/g, '/')}${f.text ? ` ("${f.text.replace(/\|/g, '/')}")` : ''}`);
  rows.push(`## ${m.title}\n\n${m.why} (Rules: ${m.rules.join(', ')}.)\n\n| Wrong | Right |\n|---|---|\n| ![wrong](${m.id}-wrong.png) | ![right](${m.id}-right.png) |\n\nWhat the brand check says about the wrong version:\n\n${msgs.join('\n')}\n`);
}
await browser.close();
await closeBrowser();
fs.rmSync(tmp, { recursive: true, force: true });

fs.writeFileSync(path.join(HERE, 'README.md'), `# Common mistakes

Each pair shows a mistake and the right version. Both were made with the templates' stylesheet and run through the brand check: every wrong version fails it, every right version passes. Rebuild with \`npm run mistakes\`.

Photo mistakes cannot be shown here because this repository holds no photos of people. They are: any change to a photo's colour (black and white, duotone, a tint, a colour filter, a blend mode, a contrast or brightness change, a photo laid see-through over a colour), older or amateur photos, shots where the equipment is hidden, and the same photo twice in one set (BRAND-RULES P1 to P8). Photos are always in full colour, exactly as shot.

${rows.join('\n')}`);
console.log(broken ? `\n${broken} problem(s). The gallery is not right yet.` : `\nGallery written: ${path.relative(process.cwd(), path.join(HERE, 'README.md'))}`);
process.exit(broken ? 1 : 0);

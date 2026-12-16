// Tests for the brand check. Run: npm test
// Every file in test/fixtures/wrong is named after the rule it breaks (for example "N3-colon.txt" breaks N3).
// Every file in test/fixtures/right must pass.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import PNGJS from 'pngjs';
import { pathToFileURL } from 'node:url';

// The facts file is trusted until its recheckAfter day; the tests run as if it were the day it was checked.
process.env.BG_TODAY = JSON.parse(fs.readFileSync(new URL('../copy/public-facts.json', import.meta.url), 'utf8')).checked;
import { fileURLToPath } from 'node:url';
import { checkSource } from '../tools/lib/source.mjs';
import { checkImage } from '../tools/lib/image.mjs';
import { checkWording } from '../tools/lib/wording.mjs';
import { verifyAssets, lockupFile, CITY_CODES } from '../tools/lib/lockups.mjs';
import { findFonts, fontFaceCss } from '../tools/lib/fonts.mjs';
import { fontsFromPdf, isBrandFont, hasTool } from '../tools/lib/pdf.mjs';
import { publicFacts } from '../tools/lib/wording.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIX = path.join(ROOT, 'test', 'fixtures');
const blocking = fs => fs.filter(f => f.level !== 'warning');
const NO_FONTS = findFonts().missing.length ? 'brand fonts not installed' : false;
const NO_POPPLER = hasTool('pdftoppm') && hasTool('pdftotext') ? false : 'Poppler (pdftoppm, pdftotext) not installed';
const CHECK = path.join(ROOT, 'tools', 'brand-check.mjs');

// Print an HTML page to PDF with Chromium, as a colleague's editor would export it. `fonts` adds the brand fonts.
async function htmlToPdf(htmlFile, pdfFile, { fonts = false } = {}) {
  const { chromium } = await import('playwright');
  const { pathToFileURL } = await import('node:url');
  let html = fs.readFileSync(htmlFile, 'utf8').replace(/\.\.\/\.\.\/\.\.\/assets\//g, pathToFileURL(path.join(ROOT, 'assets') + '/').href);
  if (fonts) html = html.replace('<style>', '<style>' + fontFaceCss(findFonts().found) + '\n');
  const tmpHtml = pdfFile.replace(/\.pdf$/, '.html');
  fs.writeFileSync(tmpHtml, html);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(tmpHtml).href);
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: pdfFile, preferCSSPageSize: true, printBackground: true });
  } finally { await browser.close(); }
  fs.rmSync(tmpHtml);
}
const show = fs => fs.map(f => `[${f.rule}] ${f.message}${f.text ? ` > ${f.text}` : ''}`).join('\n');

test('right fixtures pass', () => {
  for (const f of fs.readdirSync(path.join(FIX, 'right'))) {
    const found = blocking(checkSource(path.join(FIX, 'right', f)));
    assert.equal(found.length, 0, `${f} should pass but got:\n${show(found)}`);
  }
});

test('wrong fixtures fail on the rule in their name', () => {
  for (const f of fs.readdirSync(path.join(FIX, 'wrong'))) {
    const rule = f.split('-')[0];
    const found = blocking(checkSource(path.join(FIX, 'wrong', f)));
    assert.ok(found.some(x => x.rule === rule), `${f} should break ${rule} but got:\n${show(found) || '(nothing)'}`);
  }
});

test('the earlier event mistakes are caught in words', () => {
  const cases = [
    ['BATTLE GLOBAL: DUBLIN', 'N3'],
    ['BATTLE SCORE', 'N2'],
    ['81 MINUTES', 'W6'],
    ['A 90-minute challenge', 'W6'],
    ['MAX REPS', 'W7'],
    ['Battle Cancer Dublin 2027', 'N4'],
    ['Code 25DG', 'W13'],
    ['Choose Signature or Compete.', 'N5'],
    ['Two divisions: Challenge and Compete.', 'N5'],
    ['Go at your own pace and modify movements where needed.', 'N5'],
    ['Power loads are your choice.', 'X1'],
    ['BATTLE GLOBAL LONDON returns in 2027 for an 8th year.', 'W16'],
  ];
  for (const [text, rule] of cases) {
    const found = checkWording([text]);
    assert.ok(found.some(f => f.rule === rule && f.level !== 'warning'), `"${text}" should break ${rule}:\n${show(found)}`);
  }
});

test('heritage and published lines pass', () => {
  for (const t of ['Battle Cancer is now BATTLE GLOBAL.', 'Born as Battle Cancer.', 'Battle Cancer Dublin now runs as BATTLE GLOBAL DUBLIN.',
    'Battle Cancer Glasgow 2026', 'Fundraising is optional.', 'A charity of your choice.', 'BATTLE GLOBAL DUBLIN', 'BATTLE GLOBAL DUBLIN SAT 20TH MAR 2027', 'DUB 20.03.27',
    'The world’s most impactful hybrid fitness challenge.', '5 minutes work, 4 minutes rest. Max effort at every station.', 'CODE: 25DG',
    'BATTLE GLOBAL was born as Battle Cancer.', 'Battle Cancer events now run as BATTLE GLOBAL.', 'Your team can fundraise for a charity of your choice.',
    'CHALLENGE / 3 ZONES / 9 STATIONS', 'First-timers are welcome.', 'BATTLE GLOBAL PARIS REGISTER YOUR INTEREST',
    'BATTLE GLOBAL AUSTIN SUNDAY, APRIL 11, 2027 Q2 STADIUM', 'BATTLE GLOBAL MADRID OCTOBER 2027', 'BATTLE GLOBAL SINGAPORE 03.07.27',
    'BATTLE GLOBAL MIAMI NOVEMBER 2027', 'Free to watch.', 'BATTLE GLOBAL NEW YORK REGISTER YOUR INTEREST']) {
    const found = blocking(checkWording([t]));
    assert.equal(found.length, 0, `"${t}" should pass:\n${show(found)}`);
  }
});

test('agency lockup files are unchanged', () => {
  assert.deepEqual(verifyAssets(), []);
});

test('a changed copy of an agency lockup is rejected', () => {
  const src = lockupFile({ city: 'Dublin' });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-test-'));
  const copy = path.join(dir, path.basename(src));
  fs.writeFileSync(copy, fs.readFileSync(src, 'utf8').replace(/#191919/gi, '#000000').replace(/fill:\s*#fff\b/gi, 'fill:#EBFF7B'));
  const found = blocking(checkSource(copy));
  assert.ok(found.some(f => f.rule === 'L1'), show(found));
  fs.rmSync(dir, { recursive: true, force: true });
});

test('there is no lockup for a city the agency has not drawn', () => {
  assert.throws(() => lockupFile({ city: 'Edinburgh' }), /no agency lockup/i);
});

test('rendered examples pass the image check', () => {
  const dir = path.join(ROOT, 'templates', 'examples', 'output');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.png'));
  assert.ok(files.length >= 10, 'render the examples first: npm run render:examples');
  for (const f of files) {
    const found = blocking(checkImage(path.join(dir, f)));
    assert.equal(found.length, 0, `${f}:\n${show(found)}`);
  }
});

test('image check catches the mistakes in exported pictures', () => {
  const dir = path.join(ROOT, 'examples', 'common-mistakes');
  const cases = { '01-redrawn-lockup': 'L1', '02-wrong-colourway': 'L3', '03-white-on-orange': 'C3', '04-neon': 'C2', '05-shadows-and-gradients': 'C4', '06-near-miss-colours': 'C1' };
  for (const [id, rule] of Object.entries(cases)) {
    const wrong = blocking(checkImage(path.join(dir, `${id}-wrong.png`)));
    assert.ok(wrong.some(f => f.rule === rule), `${id}-wrong.png should break ${rule}:\n${show(wrong)}`);
    const right = blocking(checkImage(path.join(dir, `${id}-right.png`)));
    assert.equal(right.length, 0, `${id}-right.png should pass:\n${show(right)}`);
  }
});

test('missing fonts stop the tools with a plain message', () => {
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-nofonts-'));
  const env = { ...process.env, BG_FONTS_ONLY: empty };
  const fonts = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'fonts.mjs')], { env, encoding: 'utf8' });
  assert.equal(fonts.status, 2);
  const out = path.join(empty, 'out');
  const render = spawnSync(process.execPath, [path.join(ROOT, 'templates', 'render.mjs'), path.join(FIX, 'right', 'spec.json'), '--out', out], { env, encoding: 'utf8' });
  assert.equal(render.status, 2);
  assert.match(render.stderr, /STOPPED: brand fonts are not installed/);
  assert.ok(!fs.existsSync(out) || fs.readdirSync(out).length === 0, 'nothing may be rendered without the fonts');
  fs.rmSync(empty, { recursive: true, force: true });
});

test('render refuses a city without an agency lockup or a confirmed code', { skip: NO_FONTS }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-spec-'));
  const spec = path.join(dir, 'x.json');
  fs.writeFileSync(spec, JSON.stringify({ template: 'location-teaser', size: 'grid', city: 'Edinburgh', dateLabel: '23.10.27' }));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'templates', 'render.mjs'), spec, '--out', path.join(dir, 'out')], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no agency lockup for "Edinburgh"/);
  for (const city of ['Paris', 'London', 'Berlin', 'Barcelona']) {
    fs.writeFileSync(spec, JSON.stringify({ template: 'location-teaser', size: 'grid', city, line1: 'REGISTER YOUR INTEREST' }));
    const r2 = spawnSync(process.execPath, [path.join(ROOT, 'templates', 'render.mjs'), spec, '--out', path.join(dir, 'out')], { encoding: 'utf8' });
    assert.equal(r2.status, 1, city);
    assert.match(r2.stderr, /no city code the agency has confirmed/, city);
  }
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a sales call on an event that is not on sale is held at render time', { skip: NO_FONTS }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-sale-'));
  const spec = path.join(dir, 'new-york.json');
  fs.writeFileSync(spec, JSON.stringify({ template: 'location-teaser', size: 'grid', city: 'New York' }));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'templates', 'render.mjs'), spec, '--out', path.join(dir, 'out')], { encoding: 'utf8' });
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /HOLD\s+\[X2\]/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('location teasers and tickets posts pass for every city with a confirmed code', { skip: NO_FONTS }, () => {
  // the pink showing between the Light lockup's boxes and the city code is background, not pink type on white
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-teaser-'));
  const specs = [
    { template: 'location-teaser', size: 'grid', city: 'Dublin', dateLabel: '20.03.27' },
    { template: 'location-teaser', size: 'story', city: 'New York', line1: 'REGISTER YOUR INTEREST' },
    { template: 'location-teaser', size: 'grid', city: 'New York', line1: 'REGISTER YOUR INTEREST' },
    { template: 'tickets-on-sale', sizes: ['grid', 'story'], city: 'New York', line2: 'REGISTER YOUR INTEREST', photoBrief: 'full colour' },
  ];
  specs.forEach((s, i) => fs.writeFileSync(path.join(dir, `t${i}.json`), JSON.stringify(s)));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'templates', 'render.mjs'), dir, '--out', path.join(dir, 'out')], { encoding: 'utf8' });
  // the tickets post has an empty photo slot, which is held (P7); nothing else may fail
  const bad = r.stdout.split('\n').filter(l => /^\s+(ERROR|HOLD)\b/.test(l) && !/\[P7\]/.test(l));
  assert.deepEqual(bad, [], r.stdout + r.stderr);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('spec values cannot inject markup', { skip: NO_FONTS }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-inject-'));
  const spec = path.join(dir, 'x.json');
  fs.writeFileSync(spec, JSON.stringify({ template: 'text', size: 'grid', headline: 'TEAMS OF FOUR', headlineSize: '84px"><script>alert(1)</script>' }));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'templates', 'render.mjs'), spec, '--out', path.join(dir, 'out')], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /"headlineSize" must be a number/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('an image without its words is held', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-side-'));
  const img = path.join(dir, 'post.png');
  fs.copyFileSync(path.join(ROOT, 'templates', 'examples', 'output', 'dublin-countdown-grid.png'), img);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'brand-check.mjs'), img], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /HOLD\s+\[A2\]/);
  fs.writeFileSync(path.join(dir, 'post.txt'), 'BATTLE GLOBAL DUBLIN\nONE WEEK TO GO\nbattlewithus.com\n');
  const r2 = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'brand-check.mjs'), img], { encoding: 'utf8' });
  assert.equal(r2.status, 0, r2.stdout);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a right spec renders and passes', { skip: NO_FONTS }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-render-'));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'templates', 'render.mjs'), path.join(FIX, 'right', 'spec.json'), '--out', dir], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(fs.existsSync(path.join(dir, 'spec-grid.png')));
  fs.rmSync(dir, { recursive: true, force: true });
});

test('dates, venues and sales calls must belong to the right event', () => {
  const held = [
    ['BATTLE GLOBAL DUBLIN', 'OLYMPIA LONDON'],
    ['BATTLE GLOBAL DUBLIN', 'Q2 STADIUM'],
    ['AUGUST 2027'],
    ['BATTLE GLOBAL DUBAI', 'AUGUST 2027'],
    ['BATTLE GLOBAL PARIS', 'GET TICKETS'],
    ['BATTLE GLOBAL BERLIN', 'RESERVE YOUR PLACE'],
    ['Born as Battle Cancer in a garage in 2009.'],
    ['BATTLE GLOBAL AUSTIN', 'REGISTER TODAY'],
    ['BATTLE GLOBAL MIAMI', '11 APRIL 2027'],
    ['BATTLE GLOBAL MADRID', '14 NOVEMBER 2027'],
  ];
  for (const t of held) assert.ok(blocking(checkWording(t)).length, `"${t.join(' | ')}" should be stopped`);
});

test('a photo outside the photos folder is refused', { skip: NO_FONTS }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-photo-'));
  const spec = path.join(dir, 'x.json');
  fs.writeFileSync(path.join(dir, 'p.jpg'), 'x');
  fs.writeFileSync(spec, JSON.stringify({ template: 'photo-cover', size: 'grid', headline: 'TEAMS OF FOUR', photo: 'p.jpg' }));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'templates', 'render.mjs'), spec, '--out', path.join(dir, 'out')], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /photos\/ folder/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('the agency city codes: only confirmed codes are used, held codes are stopped', () => {
  assert.deepEqual(Object.values(CITY_CODES).sort(), ['DUB', 'NYC']);
  const facts = publicFacts();
  for (const e of facts.events) if (e.code) assert.ok(Object.values(CITY_CODES).includes(e.code), `${e.city}: ${e.code} is not a confirmed code`);
  for (const code of ['LDN', 'BLN', 'BCN']) {
    const found = checkWording([code]);
    assert.ok(found.some(f => f.rule === 'N7' && f.level === 'hold'), `${code} should be held:\n${show(found)}`);
  }
});

test('the facts file never states a date the site does not show', () => {
  for (const e of publicFacts().events) {
    assert.ok(!/\b(?:tbc|tba)\b/i.test(e.dateText || ''), `${e.name}: dateText must not say TBC or TBA`);
    if (e.date) assert.ok(e.dateText, `${e.name}: a date needs its dateText`);
  }
  // an event with no public date gets no date at all, not even the year
  for (const t of [['BATTLE GLOBAL DUBAI', '2027'], ['BATTLE GLOBAL NEW YORK', 'NOVEMBER 2027'], ['BATTLE GLOBAL DUBAI', 'DATE TBC']]) assert.ok(blocking(checkWording(t)).length, t.join(' | '));
});

test('dates: British everywhere, US style in US assets', () => {
  const pass = [
    ['BATTLE GLOBAL DUBLIN. Saturday 20 March 2027.'],
    ['BATTLE GLOBAL DUBLIN', '20.03.27'],
    ['BATTLE GLOBAL AUSTIN. Sunday, April 11, 2027.'],
    ['BATTLE GLOBAL AUSTIN', 'SUNDAY, APRIL 11, 2027'],
    ['BATTLE GLOBAL AUSTIN', 'APRIL 11'],
    // a design for everyone that lists US and other events is British
    ['BATTLE GLOBAL DUBLIN 20 MARCH 2027', 'BATTLE GLOBAL AUSTIN 11 APRIL 2027'],
    ['BATTLE GLOBAL AUSTIN', 'SUN / APR / 11TH / 2027'],
    ['BATTLE GLOBAL DUBLIN', 'SAT / 20TH / MAR / 2027'],
  ];
  for (const t of pass) assert.equal(blocking(checkWording(t)).length, 0, `${t.join(' | ')}:\n${show(checkWording(t))}`);
  const fail = [
    [['BATTLE GLOBAL DUBLIN, March 20, 2027.'], 'X1'],
    [['BATTLE GLOBAL DUBLIN', 'MARCH 20'], 'X1'],
    [['BATTLE GLOBAL AUSTIN. Sunday 11 April 2027.'], 'X1'],
    [['BATTLE GLOBAL AUSTIN', '11 APRIL'], 'X1'],
    [['BATTLE GLOBAL AUSTIN', '04.11.27'], 'X1'],
    [['BATTLE GLOBAL AUSTIN', 'Saturday, April 11, 2027'], 'X1'],
    // big dates and all-number dates in US assets
    [['BATTLE GLOBAL AUSTIN', 'SUN / 11TH / APR / 2027'], 'X1'],
    [['BATTLE GLOBAL AUSTIN', 'MON / APR / 11TH / 2027'], 'X1'],
    [['BATTLE GLOBAL AUSTIN', '04/11/2027'], 'X1'],
    [['BATTLE GLOBAL AUSTIN', '11/04/27'], 'X1'],
    [['BATTLE GLOBAL AUSTIN', '2027-04-11'], 'X1'],
    [['BATTLE GLOBAL AUSTIN', '4-11-2027'], 'X1'],
    // and in British assets
    [['BATTLE GLOBAL DUBLIN', 'SAT / MAR / 20TH / 2027'], 'X1'],
    [['BATTLE GLOBAL DUBLIN', '2027-03-20'], 'X1'],
    [['BATTLE GLOBAL DUBLIN', '20/03/2027'], 'X1'],
    // a weekday anywhere but first in a big date
    [['BATTLE GLOBAL AUSTIN', 'APR / SUN / 11TH / 2027'], 'X1'],
    [['BATTLE GLOBAL DUBLIN', '20TH / SAT / MAR / 2027'], 'X1'],
  ];
  for (const [t, rule] of fail) assert.ok(checkWording(t).some(f => f.rule === rule && f.level === 'error'), `${t.join(' | ')} should break ${rule}:\n${show(checkWording(t))}`);
  // a US audience with no US event named
  assert.ok(checkWording(['BATTLE GLOBAL DUBLIN. Saturday 20 March 2027.'], { audience: 'US' }).some(f => f.rule === 'X1'));
  assert.equal(blocking(checkWording(['BATTLE GLOBAL DUBLIN. Saturday, March 20, 2027.'], { audience: 'US' })).length, 0);
});

test('spelling: British everywhere, US spelling in US assets (a warning)', () => {
  assert.ok(checkWording(['BATTLE GLOBAL DUBLIN. Pick your favorite color.']).some(f => f.rule === 'W1' && f.level === 'warning'));
  assert.ok(checkWording(['BATTLE GLOBAL AUSTIN. Pick your favourite colour.']).some(f => f.rule === 'W1' && f.level === 'warning'));
  assert.ok(!checkWording(['BATTLE GLOBAL AUSTIN. Pick your favorite color.']).some(f => f.rule === 'W1'));
});

test('claims that are not in the approved lists are held', () => {
  for (const t of ['Every athlete gets a finisher medal.', 'Free event photos for every team.', 'Prizes for the top three teams.', 'Check-in opens at the venue.',
    'Each heat takes about an hour.', 'Merchandise is included in your entry.', 'Fundraising closes 30 days after the event.', 'Our posts reach 100,000 followers.']) {
    const found = checkWording(['BATTLE GLOBAL DUBLIN', t]);
    assert.ok(found.some(f => (f.rule === 'X3' || f.rule === 'W16') && f.level === 'hold'), `"${t}" should be held:\n${show(found)}`);
  }
  for (const t of ['5 minutes work, 4 minutes rest.', 'Max effort at every station.', 'Free to watch.', 'Your team picks the charity.']) assert.equal(blocking(checkWording(['BATTLE GLOBAL DUBLIN', t])).length, 0, t);
});

test('arrows: only the swipe arrow on carousel slides', () => {
  for (const t of ['REGISTER TODAY →', 'Buy tickets ->', 'Swipe ➜', 'Next >>']) assert.ok(checkWording(['BATTLE GLOBAL DUBLIN', t]).some(f => f.rule === 'F5' && f.level === 'error'), t);
  assert.ok(!checkWording(['CHALLENGE / 3 ZONES / 9 STATIONS', '02 / 04']).some(f => f.rule === 'F5'));
});

test('the carousel templates put the arrow on carousel slides only', { skip: NO_FONTS }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-arrow-'));
  const spec = path.join(dir, 'single.json');
  fs.writeFileSync(spec, JSON.stringify({ template: 'text', size: 'grid', headline: 'TEAMS OF FOUR', arrow: true }));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'templates', 'render.mjs'), spec, '--out', path.join(dir, 'out')], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /"arrow" needs a "counter"/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a full-colour photo passes; the photo is never filtered', { skip: NO_FONTS }, () => {
  const photos = path.join(ROOT, 'photos');
  const made = !fs.existsSync(photos);
  fs.mkdirSync(photos, { recursive: true });
  const ph = path.join(photos, `test-${process.pid}.png`);
  const { PNG } = PNGJS;
  const w = 400, h = 500, png = new PNG({ width: w, height: h });
  for (let i = 0; i < w * h; i++) { png.data[4 * i] = 60 + (i % 97); png.data[4 * i + 1] = 90 + (i % 53); png.data[4 * i + 2] = 150 + (i % 61); png.data[4 * i + 3] = 255; }
  fs.writeFileSync(ph, PNG.sync.write(png));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-photo-ok-'));
  const spec = path.join(dir, 'x.json');
  fs.writeFileSync(spec, JSON.stringify({ template: 'tickets-on-sale', sizes: ['grid', 'story'], city: 'Dublin', dateLabel: '20.03.27', photo: path.relative(dir, ph) }));
  try {
    const r = spawnSync(process.execPath, [path.join(ROOT, 'templates', 'render.mjs'), spec, '--out', path.join(dir, 'out')], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stdout + r.stderr);
  } finally {
    fs.rmSync(ph, { force: true });
    if (made) fs.rmSync(photos, { recursive: true, force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the PDF font reader works without Poppler', () => {
  // a minimal PDF that names a stand-in font and does not embed it, and a brand font that is not embedded
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /BebasNeue-Regular >>',
    '<< /Type /Font /Subtype /TrueType /BaseFont /TTCommonsPro-Regular /FontDescriptor 6 0 R >>',
    '<< /Type /FontDescriptor /FontName /TTCommonsPro-Regular /Flags 32 >>',
    '<< /Title (A test) >>'];
  let pdf = '%PDF-1.4\n';
  objs.forEach((o, i) => { pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  pdf += 'trailer\n<< /Root 1 0 R /Info 7 0 R >>\n%%EOF\n';
  const fonts = fontsFromPdf(Buffer.from(pdf, 'latin1'));
  assert.deepEqual(fonts.map(f => [f.name, f.embedded]).sort(), [['BebasNeue-Regular', false], ['TTCommonsPro-Regular', false]]);
  assert.ok(!isBrandFont('BebasNeue-Regular') && !isBrandFont('ABCDEF+Anton-Regular') && !isBrandFont('ArialNarrow-Bold') && !isBrandFont('TTCommonsPro-Bd'));
  for (const n of ['AAAAAA+MidnightSansSTPro-12Black', 'MidnightSansSTPro-60Black', 'VioletSans-Regular', 'TTCommonsPro-Lt', 'TTCommonsPro-Rg', 'TTCommonsPro-Db',
    'TT Commons Pro DemiBold', 'InstrumentSerif-Regular']) assert.ok(isBrandFont(n), n);
});

test('a document with orange headings on white and a substitute condensed font fails (HTML)', () => {
  const r = spawnSync(process.execPath, [CHECK, path.join(FIX, 'documents', 'wrong-a4.html')], { encoding: 'utf8' });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /ERROR \[C3\] Colour pair not allowed: orange on white/);
  assert.match(r.stdout, /ERROR \[C3\] Colour pair not allowed for a rule or border: grey on white/);
  assert.match(r.stdout, /ERROR \[T1\] Font "bebas neue" is not a brand font/);
  assert.match(r.stdout, /ERROR \[T1\] Text is not set in a loaded brand font/);
});

test('the same document exported as a PDF fails on colour pairs and fonts', { skip: NO_POPPLER }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-pdf-wrong-'));
  const pdf = path.join(dir, 'wrong.pdf');
  await htmlToPdf(path.join(FIX, 'documents', 'wrong-a4.html'), pdf);
  const r = spawnSync(process.execPath, [CHECK, pdf], { encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /ERROR \[C3\] Page 1: orange on white/);
  assert.match(r.stdout, /ERROR \[C3\] Page 1: grey on white/);
  assert.match(r.stdout, /ERROR \[T1\] Font "[^"]+" is not a brand font/);
});

test('a document made to the Documents rules passes as a PDF', { skip: NO_FONTS || NO_POPPLER }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-pdf-right-'));
  const pdf = path.join(dir, 'right.pdf');
  await htmlToPdf(path.join(FIX, 'documents', 'right-a4.html'), pdf, { fonts: true });
  const r = spawnSync(process.execPath, [CHECK, pdf], { encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('on off black, orange is only for small labels and counters', () => {
  const r = spawnSync(process.execPath, [CHECK, path.join(FIX, 'render', 'C3-orange-type-on-off-black.html')], { encoding: 'utf8' });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  const c3 = r.stdout.split('\n').map((l, i, a) => (/\[C3\]/.test(l) ? l + ' ' + (a[i + 1] || '') : '')).filter(Boolean);
  assert.ok(c3.some(l => /No large orange type/.test(l) && /TEAMS OF FOUR/.test(l)), r.stdout);
  assert.ok(c3.some(l => /never body text or headlines/.test(l) && /Nine stations/.test(l)), r.stdout);
  // the agency's small orange label and counter are allowed
  assert.ok(!c3.some(l => /HOW IT WORKS|02 \/ 04/.test(l)), r.stdout);
});

test('the facts file goes stale: dates and venues are held after its re-check day', () => {
  const facts = publicFacts();
  const after = new Date(Date.parse(facts.checked) + 14 * 864e5).toISOString().slice(0, 10);
  assert.equal(facts.recheckAfter, after, 'recheckAfter is 14 days after checked');
  assert.ok(!facts.format.zones.some(z => 'scoredIn' in z), 'scoring is not a public fact here');
  const line = ['BATTLE GLOBAL DUBLIN', 'SATURDAY 20 MARCH 2027', 'RDS SIMMONSCOURT'];
  assert.equal(blocking(checkWording(line)).length, 0);
  const was = process.env.BG_TODAY;
  process.env.BG_TODAY = new Date(Date.parse(facts.recheckAfter) + 864e5).toISOString().slice(0, 10);
  try {
    const found = checkWording(line);
    assert.equal(found.filter(f => f.rule === 'X1' && f.level === 'hold').length, 2, show(found));
  } finally { process.env.BG_TODAY = was; }
});

test('scoring, advice for the day, benefits, the roundel line and old handles are caught', () => {
  for (const t of ['The fastest team wins each station.', 'A dedicated coach supports every team.', 'Entry includes a tee.', 'Complimentary massage after your heat.',
    'Your team scores points at every station.', 'Results go live after the event.', 'Get there early and bring water.', 'Wear trainers you can jump in.',
    'Perfect for beginners.', 'VIP access for every team.', 'OUR CHALLENGE. YOUR CAUSE.']) {
    const found = checkWording(['BATTLE GLOBAL DUBLIN', t]);
    assert.ok(found.some(f => f.level === 'hold'), `"${t}" should be held:\n${show(found)}`);
  }
  assert.ok(checkWording(['Follow @battlecancer']).some(f => f.rule === 'N6' && f.level === 'error'));
  assert.equal(blocking(checkWording(['Follow @battleglobal.'])).length, 0);
});

test('a PDF with no live text fails, and only A4 is supported', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-pdf-img-'));
  try {
    // a page that is only a picture
    fs.writeFileSync(path.join(dir, 'img.html'), `<!DOCTYPE html><html><head><title>BATTLE GLOBAL DUBLIN</title><style>@page { size: A4; margin: 0; } body { margin: 0; }</style></head><body><img src="${pathToFileURL(path.join(ROOT, 'assets', 'logos', 'master', 'BATTLE-GLOBAL_Stacked_Dark_RGB.png')).href}" style="width:120mm"></body></html>`);
    await htmlToPdf(path.join(dir, 'img.html'), path.join(dir, 'img.pdf'));
    let r = spawnSync(process.execPath, [CHECK, path.join(dir, 'img.pdf')], { encoding: 'utf8' });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /ERROR \[D8\] No fonts in this PDF/);
    // a Letter page is held: not supported yet
    fs.writeFileSync(path.join(dir, 'letter.html'), `<!DOCTYPE html><html><head><title>BATTLE GLOBAL AUSTIN</title><style>@page { size: letter; margin: 0; } body { margin: 0; }</style></head><body><p>Teams of four.</p></body></html>`);
    await htmlToPdf(path.join(dir, 'letter.html'), path.join(dir, 'letter.pdf'));
    r = spawnSync(process.execPath, [CHECK, path.join(dir, 'letter.pdf')], { encoding: 'utf8' });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /HOLD +\[D1\] Page 1 is US Letter/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('the A4 templates pass, and a one-pager made from a copy outside the repository passes first time', { skip: NO_FONTS || NO_POPPLER }, () => {
  const r0 = spawnSync(process.execPath, [CHECK, path.join(ROOT, 'templates', 'documents', 'a4.html'), path.join(ROOT, 'templates', 'documents', 'a4-one-pager.html')], { encoding: 'utf8' });
  assert.equal(r0.status, 0, r0.stdout + r0.stderr);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-onepager-'));
  try {
    // both templates make PDFs that pass (made outside the repository: PDFs are never committed)
    for (const t of ['a4.html', 'a4-one-pager.html']) {
      const r1 = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'make-pdf.mjs'), path.join(ROOT, 'templates', 'documents', t), '--out', path.join(dir, t.replace('.html', '.pdf'))], { encoding: 'utf8' });
      assert.equal(r1.status, 0, r1.stdout + r1.stderr);
    }
    const page = path.join(dir, 'new-york-one-pager.html');
    // a colleague's copy: another city; the event is named only by the title and the lockup
    const html = fs.readFileSync(path.join(ROOT, 'templates', 'documents', 'a4-one-pager.html'), 'utf8')
      .replace('<title>BATTLE GLOBAL DUBLIN what to expect</title>', '<title>BATTLE GLOBAL NEW YORK the format</title>')
      .replace('location/Dublin/BATTLE-GLOBAL_Dublin_', 'location/New York/BATTLE-GLOBAL_New-York_')
      .replace('alt="BATTLE GLOBAL DUBLIN"', 'alt="BATTLE GLOBAL NEW YORK"')
      .replace('SATURDAY 20 MARCH 2027 / RDS SIMMONSCOURT', 'REGISTER YOUR INTEREST');
    fs.writeFileSync(page, html);
    const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'make-pdf.mjs'), page], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.ok(fs.existsSync(page.replace(/\.html$/, '.pdf')));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('no PDF is committed: they carry pieces of the licensed fonts', () => {
  const r = spawnSync('git', ['ls-files', '*.pdf'], { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) return;   // not a git checkout
  assert.equal(r.stdout.trim(), '', 'PDFs in the repository');
  assert.match(fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8'), /^\*\.pdf$/m);
});

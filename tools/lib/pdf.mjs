// Checks on PDF documents (A4 and US Letter guides, packs, one-pagers, 16:9 slide decks). Rule ids refer to BRAND-RULES.md.
//  - fonts: every font must be a brand face, embedded (T1, D8). Uses Poppler's pdffonts when installed, otherwise reads the PDF itself.
//  - pages: each page is drawn to an image with Poppler's pdftoppm and gets the same colour, pair and lockup checks as a PNG.
//  - words: the text (Poppler's pdftotext, or a .txt file with the same name) gets the wording and facts checks.
//  - page size and title (D1, D8).
// Without Poppler the page and word checks cannot run: the result is marked partial and the check exits with 2.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { checkImage } from './image.mjs';
import { checkWording, publicFacts } from './wording.mjs';

const finding = (level, rule, message, text) => ({ level, rule, message, ...(text ? { text } : {}) });

export function hasTool(name) {
  const r = spawnSync(name, ['-v'], { encoding: 'utf8' });
  return !r.error;
}

// Brand faces as they appear in PDF font names (subset prefix and punctuation removed, lower case).
// Only the weights the rules name: Midnight Sans ST Pro 12 Black and 60 Black, Violet Sans Regular,
// TT Commons Pro Light, Regular and DemiBold, Instrument Serif Regular (BRAND-RULES T1 to T7).
const BRAND_FONTS = [
  /^midnightsansst(?:pro)?12black$/, /^midnightsansst(?:pro)?60black$/,
  /^violetsans(?:regular)?$/,
  /^ttcommonspro(?:lt|light|rg|regular|db|demibold)?$/,
  /^instrumentserif(?:regular)?$/,
];
export const fontKey = name => String(name).replace(/^[A-Z]{6}\+/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
export const isBrandFont = name => BRAND_FONTS.some(re => re.test(fontKey(name)));

// ---- reading the PDF itself (used when Poppler is not installed) ----

function pdfObjects(buf) {
  const src = buf.toString('latin1');
  const objs = new Map();
  for (const m of src.matchAll(/(\d+)\s+(\d+)\s+obj\b([\s\S]*?)endobj/g)) objs.set(Number(m[1]), m[3]);
  // objects packed in compressed object streams
  for (const [, body] of [...objs]) {
    if (!/\/Type\s*\/ObjStm\b/.test(body)) continue;
    const first = Number((body.match(/\/First\s+(\d+)/) || [])[1]);
    const n = Number((body.match(/\/N\s+(\d+)/) || [])[1]);
    const sm = body.match(/stream\r?\n([\s\S]*)endstream/);
    if (!sm || !first || !n) continue;
    let data;
    try { data = zlib.inflateSync(Buffer.from(sm[1], 'latin1')).toString('latin1'); } catch { continue; }
    const head = data.slice(0, first).trim().split(/\s+/).map(Number);
    for (let i = 0; i < n; i++) {
      const num = head[2 * i], off = head[2 * i + 1], next = i + 1 < n ? head[2 * i + 3] : data.length - first;
      objs.set(num, data.slice(first + off, first + next));
    }
  }
  return { src, objs };
}

const ref = (dict, key) => { const m = dict.match(new RegExp('/' + key + '\\s+(\\d+)\\s+\\d+\\s+R')); return m ? Number(m[1]) : null; };

export function fontsFromPdf(buf) {
  const { objs } = pdfObjects(buf);
  const fonts = [];
  for (const [, o] of objs) {
    if (!/\/Type\s*\/Font\b/.test(o)) continue;
    const subtype = (o.match(/\/Subtype\s*\/(\w+)/) || [])[1] || '';
    if (subtype === 'Type0') continue;                                           // its descendant font is listed instead
    const desc = objs.get(ref(o, 'FontDescriptor')) || '';
    const name = (o.match(/\/BaseFont\s*\/([^\s/<>[\]()]+)/) || desc.match(/\/FontName\s*\/([^\s/<>[\]()]+)/) || [])[1] || '[none]';
    const embedded = subtype === 'Type3' || /\/FontFile[23]?\b/.test(desc);
    fonts.push({ name, type: subtype, embedded });
  }
  return fonts;
}

function pdfString(s) {
  if (!s) return '';
  if (s.startsWith('<')) {
    const hex = s.replace(/[<>\s]/g, '');
    const b = Buffer.from(hex, 'hex');
    return b[0] === 0xfe && b[1] === 0xff ? b.subarray(2).swap16().toString('utf16le') : b.toString('latin1');
  }
  const raw = s.slice(1, -1).replace(/\\([nrtbf()\\]|[0-7]{1,3})/g, (_, e) => ({ n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', '(': '(', ')': ')', '\\': '\\' })[e] ?? String.fromCharCode(parseInt(e, 8)));
  const b = Buffer.from(raw, 'latin1');
  return b[0] === 0xfe && b[1] === 0xff ? b.subarray(2).swap16().toString('utf16le') : raw;
}

export function infoFromPdf(buf) {
  const { src, objs } = pdfObjects(buf);
  const infoRef = (src.match(/\/Info\s+(\d+)\s+\d+\s+R/) || [])[1];
  const info = infoRef ? objs.get(Number(infoRef)) || '' : '';
  const t = info.match(/\/Title\s*(\((?:\\.|[^\\)])*\)|<[0-9A-Fa-f\s]*>)/);
  const sizes = [];
  for (const [, o] of objs) {
    if (!/\/Type\s*\/Page\b/.test(o)) continue;
    const mb = o.match(/\/MediaBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/);
    if (mb) sizes.push([Number(mb[3]) - Number(mb[1]), Number(mb[4]) - Number(mb[2])]);
  }
  return { title: t ? pdfString(t[1]).trim() : '', sizes };
}

// ---- Poppler ----

function popplerFonts(file) {
  const r = spawnSync('pdffonts', [file], { encoding: 'utf8' });
  if (r.error || r.status !== 0) return null;
  const lines = r.stdout.split('\n');
  const dash = lines.findIndex(l => /^-+\s/.test(l));
  if (dash < 0) return [];
  const widths = lines[dash].split(' ').map(x => x.length);
  const cols = []; let at = 0;
  for (const wd of widths) { cols.push([at, at + wd]); at += wd + 1; }
  return lines.slice(dash + 1).filter(l => l.trim()).map(l => ({
    name: l.slice(...cols[0]).trim(), type: l.slice(...cols[1]).trim(), embedded: l.slice(...cols[3]).trim() === 'yes',
  }));
}

function popplerInfo(file) {
  const r = spawnSync('pdfinfo', ['-f', '1', '-l', '9999', file], { encoding: 'utf8' });
  if (r.error || r.status !== 0) return null;
  const title = (r.stdout.match(/^Title:\s*(.*)$/m) || [])[1] || '';
  const sizes = [...r.stdout.matchAll(/^Page\s+\d+\s+size:\s*([\d.]+)\s*x\s*([\d.]+)/gm)].map(m => [Number(m[1]), Number(m[2])]);
  const rot = [...r.stdout.matchAll(/^Page\s+\d+\s+rot:\s*(\d+)/gm)].map(m => Number(m[1]));
  return { title: title.trim(), sizes: sizes.map((s, i) => (rot[i] === 90 || rot[i] === 270 ? [s[1], s[0]] : s)) };
}

// Page sizes the rules allow (BRAND-RULES D1): A4, US Letter, 16:9 slides. Sizes in points.
function sizeName([w, h]) {
  const near = (a, b) => Math.abs(a - b) <= 3;
  if ((near(w, 595.3) && near(h, 841.9)) || (near(h, 595.3) && near(w, 841.9))) return 'A4';
  if ((near(w, 612) && near(h, 792)) || (near(h, 612) && near(w, 792))) return 'US Letter';
  if (w > h && Math.abs(w / h - 16 / 9) < 0.01) return '16:9';
  return null;
}

export function checkPdf(file, opts = {}) {
  const findings = [];
  let partial = null;
  const buf = fs.readFileSync(file);
  if (buf.toString('latin1', 0, 5) !== '%PDF-') return { findings: [finding('error', 'D8', 'Not a PDF file.')], partial };

  // fonts (T1, D8)
  const fonts = (hasTool('pdffonts') && popplerFonts(file)) || fontsFromPdf(buf);
  const seen = new Set();
  for (const f of fonts) {
    const key = fontKey(f.name) + (f.embedded ? '' : ' (not embedded)');
    if (seen.has(key)) continue; seen.add(key);
    if (!isBrandFont(f.name)) findings.push(finding('error', 'T1', `Font "${f.name.replace(/^[A-Z]{6}\+/, '')}" is not a brand font. Only Midnight Sans ST Pro 12 Black and 60 Black, Violet Sans Regular, TT Commons Pro Light, Regular and DemiBold, and Instrument Serif Regular. Never a look-alike or a fallback.`, f.name));
    else if (!f.embedded) findings.push(finding('error', 'D8', `Font "${f.name}" is not embedded. Export the PDF with every font embedded, so it looks the same everywhere.`, f.name));
  }
  if (!fonts.length) findings.push(finding('error', 'D8', 'No fonts in this PDF: the words are pictures, which cannot be read, searched or checked. Export with live text.'));

  // page size and title (D1, D8)
  const info = (hasTool('pdfinfo') && popplerInfo(file)) || infoFromPdf(buf);
  // only A4 is supported; US Letter and 16:9 slides are not supported yet (BRAND-RULES D1)
  const odd = info.sizes.map((s, i) => [i + 1, s]).filter(([, s]) => sizeName(s) !== 'A4');
  if (odd.length) {
    const n = sizeName(odd[0][1]);
    findings.push(finding('hold', 'D1', `Page ${odd[0][0]} is ${n || odd[0][1].map(v => Math.round(v)).join(' x ') + ' pt'}. Only A4 documents are supported so far; ${n ? n + ' is' : 'other sizes are'} not supported yet. Ask the brand owner before using it.`));
  }
  if (!info.title) findings.push(finding('warning', 'D8', 'The PDF has no title in its document properties. Set the title (for example "BATTLE GLOBAL DUBLIN athlete guide") before you export.'));

  // words (all of section 1, 7 and 8)
  const side = file.replace(/\.pdf$/i, '.txt');
  let words = null;
  if (hasTool('pdftotext')) {
    const r = spawnSync('pdftotext', ['-enc', 'UTF-8', file, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (!r.error && r.status === 0) words = r.stdout.replace(/\f/g, '\n');
  }
  if (words === null && fs.existsSync(side)) words = fs.readFileSync(side, 'utf8');
  if (words === null) findings.push(finding('hold', 'A2', `The words in this PDF have not been checked. Install Poppler (it reads them), or put every word in ${path.basename(side)} next to it.`));
  else if (!words.trim()) findings.push(finding('error', 'D8', 'No words could be read from this PDF: the text is pictures, which cannot be read, searched or checked. Export with live text.'));
  else {
    // the document's title (D8) names its event, as the lockup does on the page (a lockup is a picture, so its words cannot be read)
    const titled = publicFacts().events.filter(e => new RegExp(`\\b${e.city.replace(/ /g, '\\s+')}\\b`, 'i').test(info.title || ''));
    const city = titled.length === 1 ? titled[0].city : undefined;
    findings.push(...checkWording(words.split('\n').map(l => l.trim()).filter(Boolean), { audience: opts.audience, city }));
  }

  // pages (colour, pairs, lockup)
  if (!hasTool('pdftoppm')) {
    partial = 'The pages of this PDF were not checked: install Poppler (macOS: brew install poppler; Debian or Ubuntu: apt-get install poppler-utils), then run the check again.';
    return { findings, partial };
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-pdf-'));
  try {
    // anti-aliasing off, so text and thin rules keep their exact colours
    const r = spawnSync('pdftoppm', ['-png', '-scale-to', '1754', '-aa', 'no', '-aaVector', 'no', file, path.join(tmp, 'p')], { encoding: 'utf8' });
    if (r.error || r.status !== 0) { findings.push(finding('error', 'D8', `The pages could not be drawn: ${(r.stderr || '').trim().split('\n')[0] || 'pdftoppm failed'}`)); return { findings, partial }; }
    const pages = fs.readdirSync(tmp).filter(f => f.endsWith('.png')).sort((a, b) => Number(a.match(/(\d+)\.png$/)[1]) - Number(b.match(/(\d+)\.png$/)[1]));
    const merged = new Map();
    for (const p of pages) {
      const n = Number(p.match(/(\d+)\.png$/)[1]);
      for (const f of checkImage(path.join(tmp, p), { document: true })) {
        // one line per problem, listing the pages it is on
        const k = f.level + f.rule + f.message.replace(/\d+ shape\(s\), \d+ pixels; largest at x [\d.]+, y [\d.]+\.?|\(x [\d.]+, y [\d.]+\)|at x [\d.]+, y [\d.]+|\d+ pixels/g, '');
        if (!merged.has(k)) merged.set(k, { ...f, pages: [] });
        merged.get(k).pages.push(n);
      }
    }
    for (const f of merged.values()) findings.push({ ...f, message: `${f.pages.length > 1 ? 'Pages' : 'Page'} ${f.pages.join(', ')}: ${f.message}` });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  return { findings, partial };
}

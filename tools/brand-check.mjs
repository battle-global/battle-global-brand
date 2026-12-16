#!/usr/bin/env node
// The brand check. Run it on anything before you show it to anyone:
//   npm run check -- <file or folder> [more files or folders]
//   npm run check:assets            (are the agency master files in assets/logos unchanged?)
// Reads PNG, JPG, PDF, HTML, CSS, SVG, JSON, Markdown and text files.
// Options: --no-render  skip the in-browser measurement of HTML files (fonts, computed colours, lockup clear space)
//          --us         the work is for a US audience (US date style and spelling) even if it names no US event
//          --json       machine-readable output
//          --update-manifest  record the hashes of the files in assets/logos (brand owner only, after new agency artwork)
// Exit code: 0 = pass (warnings may remain), 1 = errors or holds, 2 = the check itself could not run.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib/fonts.mjs';
import { verifyAssets, buildManifest, MANIFEST_FILE, hashIndex, sha256 } from './lib/lockups.mjs';
import { checkSource } from './lib/source.mjs';
import { checkImage } from './lib/image.mjs';
import { checkPdf } from './lib/pdf.mjs';

const args = process.argv.slice(2);
const opts = { render: !args.includes('--no-render'), json: args.includes('--json'), assets: args.includes('--assets'), audience: args.includes('--us') ? 'US' : undefined };
const targets = args.filter(a => !a.startsWith('--'));
if (args.includes('--update-manifest')) {
  const m = buildManifest();
  fs.writeFileSync(MANIFEST_FILE, JSON.stringify(m, null, 2) + '\n');
  console.log(`Recorded ${Object.keys(m.files).length} agency files in ${path.relative(process.cwd(), MANIFEST_FILE)}. Commit it with a CHANGELOG.md line.`);
  process.exit(0);
}

const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand-check.config.json'), 'utf8'));
const glob = g => g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\//g, '\u0001').replace(/\*\*/g, '\u0002').replace(/\*/g, '[^/]*')
  .replace(/\u0001/g, '(?:.*/)?').replace(/\u0002/g, '.*');
const ignore = config.ignore.map(g => new RegExp('^' + glob(g) + '$'));
const SKIP_DIRS = new Set(['node_modules', '.git', 'fonts']);
const TEXT = new Set(['.html', '.htm', '.css', '.svg', '.json', '.md', '.txt']);
const IMAGES = new Set(['.png', '.jpg', '.jpeg']);
const DOCS = new Set(['.pdf']);

let skipped = 0;
const otherTypes = [];
function collect(target, out, explicit) {
  const abs = path.resolve(target);
  if (!fs.existsSync(abs)) { console.error(`Not found: ${target}`); process.exit(2); }
  const rel = path.relative(ROOT, abs).split(path.sep).join('/');
  if (!explicit && !rel.startsWith('..') && ignore.some(r => r.test(rel))) { skipped++; return; }
  const st = fs.statSync(abs);
  if (st.isDirectory()) {
    if (!explicit && SKIP_DIRS.has(path.basename(abs))) return;
    for (const e of fs.readdirSync(abs).sort()) collect(path.join(abs, e), out, false);
  } else {
    const ext = path.extname(abs).toLowerCase();
    if (TEXT.has(ext) || IMAGES.has(ext) || DOCS.has(ext)) out.push(abs);
    else if (!explicit && /\.(psd|ai|indd|eps|fig|sketch|xd|webp|gif|tiff?|heic|avif|bmp|mp4|mov|key|pptx?|docx?|pages|odt|odp)$/i.test(abs)) { console.error(`${rel}: a design file the check cannot read. Export documents as PDF, and social designs as PNG or JPG (with their words in a .txt file), and check that.`); process.exit(2); }
    else if (!explicit) otherTypes.push(rel);
    else if (explicit) { console.error(`STOPPED: the check cannot read this file type: ${target}. Export documents as PDF, and social designs as PNG or JPG with the words in a .txt file.`); process.exit(2); }
  }
}

const results = [];
const partial = [];
if (opts.assets) {
  const problems = verifyAssets();
  results.push({ file: 'assets/logos', findings: problems.map(p => ({ level: 'error', rule: 'L1', message: p })) });
}
const files = [];
for (const t of targets) collect(t, files, true);
if (!opts.assets && !files.length) {
  console.error('Nothing to check. Usage: npm run check -- <file or folder>');
  process.exit(2);
}

let renderCheck = null;
if (opts.render && files.some(f => /\.html?$/i.test(f))) {
  try { renderCheck = await import('./lib/render-check.mjs'); }
  catch { console.error('STOPPED: the browser checks cannot run (Playwright or its Chromium is missing). Run: npm install && npx playwright install chromium'); process.exit(2); }
}

for (const f of files) {
  const ext = path.extname(f).toLowerCase();
  let findings = [];
  try {
    // An unchanged agency master is right by definition (its fingerprint is in MANIFEST.json).
    if ((IMAGES.has(ext) || ext === '.svg') && hashIndex().has(sha256(f))) { results.push({ file: path.relative(process.cwd(), f) || f, findings: [], master: true }); continue; }
    if (DOCS.has(ext)) {
      const r = checkPdf(f, { audience: opts.audience });
      findings = r.findings;
      if (r.partial) partial.push(`${path.relative(process.cwd(), f) || f}: ${r.partial}`);
      results.push({ file: path.relative(process.cwd(), f) || f, findings });
      continue;
    }
    findings = IMAGES.has(ext) ? checkImage(f) : checkSource(f, { audience: opts.audience });
    if (IMAGES.has(ext)) {
      // the check cannot read words in pixels: they must be in a .txt file next to the image
      const side = f.replace(/\.(png|jpe?g)$/i, '.txt');
      if (fs.existsSync(side) && !fs.readFileSync(side, 'utf8').trim()) findings.push({ level: 'hold', rule: 'A2', message: `${path.basename(side)} is empty. Put every word on the image, and the caption, in it.` });
      else if (fs.existsSync(side) && fs.statSync(side).mtimeMs < fs.statSync(f).mtimeMs - 2000) findings.push({ level: 'hold', rule: 'A2', message: `${path.basename(side)} is older than the image. Update it with the words on the image now.` });
      else if (fs.existsSync(side)) findings.push(...checkSource(side, { audience: opts.audience }).map(x => ({ ...x, message: x.message + ' (words in ' + path.basename(side) + ')' })));
      else findings.push({ level: 'hold', rule: 'A2', message: `The words on this image have not been checked. Put every word on it, and the caption, in ${path.basename(side)} next to it. (The render command does this for you.)` });
    }
    const inside = fs.realpathSync(f).startsWith(fs.realpathSync(ROOT) + path.sep);
    if (/\.html?$/i.test(f) && !inside) findings.push({ level: 'error', rule: 'A1', message: 'Pages are only checked inside this repository (for example in out/, which git ignores), so they can load only brand files. Move the design here and check again.' });
    else if (renderCheck && /\.html?$/i.test(f)) findings.push(...await renderCheck.measureHtml(f));
  } catch (e) {
    findings.push({ level: 'error', rule: '-', message: `The check could not read this file: ${e.message}` });
  }
  results.push({ file: path.relative(process.cwd(), f) || f, findings });
}
if (renderCheck) await renderCheck.closeBrowser();

const count = l => results.reduce((n, r) => n + r.findings.filter(x => x.level === l).length, 0);
const errors = count('error'), holds = count('hold'), warnings = count('warning');

if (opts.json) console.log(JSON.stringify({ errors, holds, warnings, partial, results }, null, 2));
else {
  const label = { error: 'ERROR', hold: 'HOLD ', warning: 'warn ' };
  for (const r of results) {
    if (!r.findings.length) { console.log(`PASS  ${r.file}${r.master ? '  (unchanged agency master)' : ''}`); continue; }
    const bad = r.findings.some(x => x.level !== 'warning');
    console.log(`${bad ? 'FAIL' : 'PASS'}  ${r.file}`);
    const order = { error: 0, hold: 1, warning: 2 };
    for (const x of [...r.findings].sort((a, b) => order[a.level] - order[b.level])) {
      console.log(`  ${label[x.level]} [${x.rule}] ${x.message}${x.text ? `\n         > ${x.text}` : ''}`);
    }
  }
  console.log(`\n${errors} error(s), ${holds} hold(s), ${warnings} warning(s) in ${results.length} file(s).`);
  if (errors) console.log('Errors break a brand rule: fix them. The rule ids point to BRAND-RULES.md.');
  if (holds) console.log('Holds need the brand owner: send the exact wording or ask for the fact. Do not publish until it is approved.');
  if (otherTypes.length) console.log(`Not checked (file types the check cannot read): ${otherTypes.length} file(s), for example ${otherTypes.slice(0, 3).join(', ')}. Scripts and settings are fine; a design or document in any other format must be exported: PNG or JPG for social, PDF for documents.`);
  if (skipped) console.log(`Skipped ${skipped} rules, notes and test files that quote mistakes on purpose (brand-check.config.json). Name a file to check it anyway.`);
  if (!opts.render) console.log('PARTIAL CHECK: --no-render skipped the browser checks (fonts, computed colours, lockup size and clear space, story bars). Run without it before you show anything.');
  for (const p of partial) console.log('PARTIAL CHECK: ' + p);
  if (!errors && !holds && !partial.length) console.log('Brand check passed. Still look at the result yourself against BRAND-RULES.md: pixels cannot show everything.');
}
if (!opts.render && files.some(f => /\.html?$/i.test(f))) process.exit(2);   // a partial check is never a pass
if (partial.length && !errors && !holds) process.exit(2);
process.exit(errors || holds ? 1 : 0);

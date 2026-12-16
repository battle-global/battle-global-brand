#!/usr/bin/env node
// Make a PDF from an A4 document page and check it (BRAND-RULES section 9).
//   npm run pdf -- <page.html> [more pages] [--out file.pdf] [--us]
// The page may live anywhere (for example a copy of templates/documents/a4-one-pager.html in your own folder).
// Paths in it are read from the top of this repository (assets/logos/..., photos/...), whatever its <base> says.
// The brand fonts are added from this machine; nothing else is loaded. JavaScript is off and there is no network.
// It writes the PDF next to the page (or to --out), then runs the brand check on the page and the PDF.
// Exit code: 0 = pass, 1 = errors or holds, 2 = could not run (fonts or browser missing).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, findFonts, fontFaceCss, missingFontsMessage, fileGuard } from './lib/fonts.mjs';
import { checkSource } from './lib/source.mjs';
import { measureHtml, closeBrowser } from './lib/render-check.mjs';
import { checkPdf } from './lib/pdf.mjs';

const args = process.argv.slice(2);
const audience = args.includes('--us') ? 'US' : undefined;
let outArg = null;
const pages = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') { outArg = args[++i]; continue; }
  if (!args[i].startsWith('--')) pages.push(args[i]);
}
if (!pages.length) { console.error('Usage: npm run pdf -- <page.html> [--out file.pdf] [--us]'); process.exit(2); }
if (outArg && pages.length > 1) { console.error('--out works with one page at a time.'); process.exit(2); }

const { found, missing } = findFonts();
if (missing.length) { console.error(missingFontsMessage(missing)); process.exit(2); }
const faces = fontFaceCss(found);
const base = pathToFileURL(ROOT).href.replace(/\/?$/, '/');

const { chromium } = await import('playwright');
const browser = await chromium.launch();
let failed = 0;
for (const page of pages) {
  const src = path.resolve(page);
  if (!fs.existsSync(src) || !/\.html?$/i.test(src)) { console.error(`Not an HTML page: ${page}`); failed++; continue; }
  const pdf = outArg ? path.resolve(outArg) : src.replace(/\.html?$/i, '.pdf');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-doc-'));
  const tmpHtml = path.join(tmp, path.basename(src));
  // paths are read from the top of the repository; the brand fonts come from this machine
  let html = fs.readFileSync(src, 'utf8').replace(/<base\b[^>]*>/gi, '');
  html = html.replace(/<head([^>]*)>/i, `<head$1><base href="${base}">`).replace(/<\/head>/i, `<style>${faces}</style></head>`);
  fs.writeFileSync(tmpHtml, html);

  const context = await browser.newContext({ javaScriptEnabled: false });
  await context.route('**/*', fileGuard([tmp]));
  const p = await context.newPage();
  await p.goto(pathToFileURL(tmpHtml).href);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 15000 }).catch(() => {});
  const broken = await p.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute('src')));
  if (broken.length) {
    console.error(`FAIL  ${page}: could not load ${broken.join(', ')}. Lockups come from assets/logos/ and photos from photos/, written from the top of the repository (for example "assets/logos/master/BATTLE-GLOBAL_Stacked_Dark_RGB.svg").`);
    failed++; await context.close(); fs.rmSync(tmp, { recursive: true, force: true }); continue;
  }
  await p.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
  await context.close();

  // check the page as built, then the PDF
  const findings = [...checkSource(tmpHtml, { audience }), ...await measureHtml(tmpHtml, [tmp])];
  const { findings: pf, partial } = checkPdf(pdf, { audience });
  findings.push(...pf);
  fs.rmSync(tmp, { recursive: true, force: true });
  const seen = new Set();
  const uniq = findings.filter(f => { const k = f.level + f.rule + f.message + (f.text || ''); if (seen.has(k)) return false; seen.add(k); return true; });
  const bad = uniq.filter(f => f.level !== 'warning');
  if (bad.length || partial) failed++;
  console.log(`${bad.length ? 'FAIL' : partial ? 'PARTIAL' : 'PASS'}  ${path.relative(process.cwd(), pdf)}`);
  for (const f of uniq) console.log(`  ${f.level.toUpperCase().padEnd(7)} [${f.rule}] ${f.message}${f.text ? `\n          > ${f.text}` : ''}`);
  if (partial) console.log(`  PARTIAL CHECK: ${partial}`);
}
await browser.close();
await closeBrowser();
console.log(failed ? '\nNot ready: fix every ERROR, send every HOLD to the brand owner, and make the PDF again.' : '\nBrand check passed. Look at every page yourself against BRAND-RULES.md section 9 before you send it.');
process.exit(failed ? 1 : 0);

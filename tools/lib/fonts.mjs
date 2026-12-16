// Finds the licensed brand fonts on this machine. Font files are never stored in this repository.
// Looks in: ./fonts (ignored by git), the folders in BG_FONTS_DIR (separated by ":"), and the usual system font folders.
// It never substitutes another font: if a face is missing, callers stop with a plain message.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// Every face the templates use. `family` is the name the templates' CSS uses for it.
export const FACES = [
  { id: 'midnight12', display: 'Midnight Sans ST Pro 12 Black', family: 'BG Midnight 12', weight: 900, names: ['midnight sans st pro 12 black', 'midnightsansstpro-12black', 'midnight-sans-st-pro-12-black'],
    role: 'Headlines, city codes', licence: 'Licensed (Colophon Foundry). Ask the brand owner for a licensed copy.' },
  { id: 'midnight60', display: 'Midnight Sans ST Pro 60 Black', family: 'BG Midnight 60', weight: 900, names: ['midnight sans st pro 60 black', 'midnightsansstpro-60black', 'midnight-sans-st-pro-60-black'],
    role: 'Short statement headlines (the wide cut)', licence: 'Licensed (Colophon Foundry). Ask the brand owner for a licensed copy.' },
  { id: 'violet', display: 'Violet Sans Regular', family: 'BG Violet', weight: 400, names: ['violet sans regular', 'violetsans-regular', 'violet-sans-regular'],
    role: 'Labels and small detail (capitals, wide tracking)', licence: 'Free (SIL Open Font License): github.com/violetoffice/violet_sans' },
  { id: 'commons300', display: 'TT Commons Pro Light', family: 'BG Commons', weight: 300, names: ['tt commons pro light', 'ttcommonspro-lt', 'ttcommonspro-light', 'tt-commons-pro-light'],
    role: 'Body text (light weight)', licence: 'Licensed (TypeType). Ask the brand owner for a licensed copy.' },
  { id: 'commons400', display: 'TT Commons Pro Regular', family: 'BG Commons', weight: 400, names: ['tt commons pro regular', 'ttcommonspro-rg', 'ttcommonspro-regular', 'tt-commons-pro-regular'],
    role: 'Body text', licence: 'Licensed (TypeType). Ask the brand owner for a licensed copy.' },
  { id: 'commons600', display: 'TT Commons Pro DemiBold', family: 'BG Commons', weight: 600, names: ['tt commons pro demibold', 'ttcommonspro-db', 'ttcommonspro-demibold', 'tt-commons-pro-demibold'],
    role: 'Body text, bold and item titles', licence: 'Licensed (TypeType). Ask the brand owner for a licensed copy.' },
  { id: 'serif', display: 'Instrument Serif Regular', family: 'BG Serif', weight: 400, names: ['instrument serif regular', 'instrumentserif-regular', 'instrument-serif-regular'],
    role: 'Quotes, the strapline and the web address line', licence: 'Free (SIL Open Font License): fonts.google.com/specimen/Instrument+Serif' },
];

const EXT = new Set(['.otf', '.ttf', '.woff', '.woff2']);

function searchDirs() {
  if (process.env.BG_FONTS_ONLY) return [process.env.BG_FONTS_ONLY];   // used by the tests
  const dirs = [path.join(ROOT, 'fonts')];
  if (process.env.BG_FONTS_DIR) dirs.push(...process.env.BG_FONTS_DIR.split(path.delimiter).filter(Boolean));
  const home = os.homedir();
  dirs.push(path.join(home, 'Library', 'Fonts'), '/Library/Fonts', path.join(home, '.fonts'), path.join(home, '.local', 'share', 'fonts'),
    '/usr/share/fonts', '/usr/local/share/fonts');
  if (process.env.LOCALAPPDATA) dirs.push(path.join(process.env.LOCALAPPDATA, 'Microsoft', 'Windows', 'Fonts'));
  if (process.env.WINDIR) dirs.push(path.join(process.env.WINDIR, 'Fonts'));
  return dirs;
}

function walk(dir, out, depth = 0) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && depth < 3) walk(p, out, depth + 1);
    else if (e.isFile() && EXT.has(path.extname(e.name).toLowerCase())) out.push(p);
  }
}

// Full font name from the OpenType "name" table (OTF/TTF only). WOFF/WOFF2 files are matched by file name.
function fullName(file) {
  try {
    const b = fs.readFileSync(file);
    const tag = b.toString('latin1', 0, 4);
    if (tag === 'wOFF' || tag === 'wOF2') return null;
    const num = b.readUInt16BE(4);
    for (let i = 0; i < num; i++) {
      const r = 12 + 16 * i;
      if (b.toString('latin1', r, r + 4) !== 'name') continue;
      const off = b.readUInt32BE(r + 8);
      const count = b.readUInt16BE(off + 2), strOff = off + b.readUInt16BE(off + 4);
      for (let j = 0; j < count; j++) {
        const rec = off + 6 + 12 * j;
        const pid = b.readUInt16BE(rec), nid = b.readUInt16BE(rec + 6), len = b.readUInt16BE(rec + 8), o = b.readUInt16BE(rec + 10);
        if (nid === 4 && pid === 3) return b.subarray(strOff + o, strOff + o + len).swap16().toString('utf16le');
      }
    }
  } catch { /* unreadable: ignore */ }
  return null;
}

const norm = s => s.toLowerCase().replace(/\.(otf|ttf|woff2?)$/, '').replace(/[_\s]+/g, ' ').trim();

export function findFonts() {
  const files = [];
  for (const d of searchDirs()) walk(d, files);
  const found = {}, missing = [];
  for (const face of FACES) {
    let hit = null;
    for (const f of files) {
      const fn = fullName(f);
      const base = norm(path.basename(f));
      if ((fn && face.names.includes(norm(fn))) || face.names.includes(base) || face.names.includes(base.replace(/ /g, '-'))) { hit = f; break; }
    }
    if (hit) found[face.id] = hit; else missing.push(face);
  }
  return { found, missing };
}

export function missingFontsMessage(missing) {
  return [
    'STOPPED: brand fonts are not installed, so nothing was rendered.',
    'The build never swaps in another font. Install these, then run it again:',
    ...missing.map(f => `  - ${f.display} (${f.role}). ${f.licence}`),
    'Put the files in the fonts/ folder of this repository (git ignores it), install them on your computer,',
    'or point BG_FONTS_DIR at the folder that holds them. See assets/FONTS.md.',
  ].join('\n');
}

const fmt = f => ({ '.otf': 'opentype', '.ttf': 'truetype', '.woff': 'woff', '.woff2': 'woff2' })[path.extname(f).toLowerCase()];

// @font-face rules pointing at the local files. Only for pages rendered on this machine; never commit the result.
export function fontFaceCss(found) {
  return FACES.filter(f => found[f.id]).map(f =>
    `@font-face { font-family: '${f.family}'; src: url('${pathToFileURL(found[f.id]).href}') format('${fmt(found[f.id])}'); font-weight: ${f.weight}; font-style: normal; }`).join('\n');
}

// Which local files a rendered or checked page may load: this repository, the brand font files, and the folders given.
export function fileGuard(extraDirs = []) {
  const { found } = findFonts();
  const real = p => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
  const roots = [ROOT, ...extraDirs].map(real);
  const fonts = new Set(Object.values(found).map(real));
  return route => {
    const url = route.request().url();
    if (!url.startsWith('file:')) return route.abort();
    let p; try { p = real(fileURLToPath(url)); } catch { return route.abort(); }
    if (fonts.has(p) || roots.some(r => p === r || p.startsWith(r + path.sep))) return route.continue();
    return route.abort();
  };
}

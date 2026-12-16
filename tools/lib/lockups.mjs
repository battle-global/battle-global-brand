// The agency's master lockup files: where they are, what they are, and their fingerprints (SHA-256).
// A lockup in any work must be one of these files, unchanged. assets/logos/MANIFEST.json holds the fingerprints.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ROOT } from './fonts.mjs';

export const LOGOS = path.join(ROOT, 'assets', 'logos');
export const MANIFEST_FILE = path.join(LOGOS, 'MANIFEST.json');

// Three-letter city codes the agency has confirmed in its own designs (BRAND-RULES N7). Any other code: ask the brand owner.
// The agency lockup files spell the city name in full; they hold no codes.
export const CITY_CODES = { Dublin: 'DUB', 'New York': 'NYC' };

export const sha256 = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(svg|png)$/i.test(e.name)) out.push(p);
  }
  return out;
}

// Reads layout, colourway and city from the agency's own file names, e.g. BATTLE-GLOBAL_Dublin_Stacked_Dark_RGB.svg.
export function describe(file) {
  const base = path.basename(file);
  const m = base.match(/^BATTLE-GLOBAL_(?:(.+?)_)?(Stacked|Linear)_(Dark|Light)_RGB\.(svg|png)$/);
  if (!m) return null;
  const rel = path.relative(LOGOS, file).split(path.sep);
  const city = rel[0] === 'location' ? rel[1] : null;
  let viewBox = null;
  if (m[4] === 'svg') {
    const v = fs.readFileSync(file, 'utf8').match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    if (v) viewBox = [Number(v[1]), Number(v[2])];
  }
  return { kind: city ? 'location' : 'master', city, layout: m[2].toLowerCase(), colourway: m[3].toLowerCase(), format: m[4], viewBox };
}

export function buildManifest() {
  const files = walk(LOGOS).sort();
  const entries = {};
  for (const f of files) {
    const d = describe(f);
    if (!d) continue;
    entries[path.relative(ROOT, f).split(path.sep).join('/')] = { sha256: sha256(f), ...d };
  }
  return {
    note: 'Fingerprints of the agency master lockup files, as supplied. A lockup in any work must match one of these exactly. Only the brand owner updates this file, when the agency supplies new artwork.',
    boxHeightUnits: 100,
    files: entries,
  };
}

let cache = null;
export function manifest() {
  if (!cache) cache = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  return cache;
}

export function hashIndex() {
  const idx = new Map();
  for (const [p, e] of Object.entries(manifest().files)) idx.set(e.sha256, { path: p, ...e });
  return idx;
}

// Every file in assets/logos must match the manifest, and every manifest entry must exist.
export function verifyAssets() {
  const problems = [];
  const m = manifest().files;
  const onDisk = new Set(walk(LOGOS).map(f => path.relative(ROOT, f).split(path.sep).join('/')));
  for (const [p, e] of Object.entries(m)) {
    const abs = path.join(ROOT, p);
    if (!fs.existsSync(abs)) { problems.push(`${p}: listed in MANIFEST.json but missing`); continue; }
    if (sha256(abs) !== e.sha256) problems.push(`${p}: this file has been changed. It no longer matches the agency master. Restore it from git.`);
  }
  for (const p of onDisk) if (!m[p]) problems.push(`${p}: not an agency master file (not in MANIFEST.json). Remove it.`);
  return problems;
}

export function cities() {
  return [...new Set(Object.values(manifest().files).filter(e => e.city).map(e => e.city))].sort();
}

// Path (absolute) of the agency file for a lockup. Throws a plain message if there is none.
export function lockupFile({ city = null, layout = 'stacked', colourway = 'dark', format = 'svg' } = {}) {
  for (const [p, e] of Object.entries(manifest().files)) {
    if ((e.city || null) === (city || null) && e.layout === layout && e.colourway === colourway && e.format === format) return path.join(ROOT, p);
  }
  if (city && !cities().includes(city)) {
    throw new Error(`There is no agency lockup for "${city}". Never type or build one. Ask the brand owner to get it from the agency. Cities with a lockup: ${cities().join(', ')}.`);
  }
  throw new Error(`No agency lockup file for ${JSON.stringify({ city, layout, colourway, format })}.`);
}

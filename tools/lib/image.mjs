// Checks on finished images (PNG or JPEG). They work on pixels only, so they cannot read words or fonts:
// always check the source (spec, HTML or text) as well. Rule ids refer to BRAND-RULES.md.
import fs from 'node:fs';
import { PNG } from 'pngjs';
import jpeg from 'jpeg-js';

export const SIZES = [
  { name: 'grid post', w: 1080, h: 1350 }, { name: 'story', w: 1080, h: 1920 }, { name: 'landscape', w: 1920, h: 1080 },
];

// Class ids. 0 = something else (photo, anti-aliasing), 7 = transparent.
const PAL = [null, ['orange', 255, 68, 0], ['pink', 252, 172, 199], ['offBlack', 25, 25, 25], ['white', 255, 255, 255], ['charcoal', 43, 43, 43], ['grey', 226, 226, 226]];
const NAME = ['other', 'orange', 'pink', 'off black', 'white', 'charcoal', 'grey', 'transparent'];
const ORANGE = 1, PINK = 2, BLACK = 3, WHITE = 4;
const TOL2 = 22 * 22;

// Ink on field pairs that are never allowed (BRAND-RULES C3).
const FORBIDDEN = [
  [WHITE, ORANGE, 'white on orange: everything on orange is pink'],
  [BLACK, ORANGE, 'off black on orange: everything on orange is pink (the lockup keeps its own boxes)'],
  [WHITE, PINK, 'white on pink: on pink use off black'],
  [PINK, WHITE, 'pink on white: on white use off black'],
  [ORANGE, WHITE, 'orange on white: on white use off black'],
  [5, ORANGE, 'charcoal on orange: everything on orange is pink'],
  [6, ORANGE, 'grey on orange: everything on orange is pink'],
  [6, PINK, 'grey on pink: on pink use off black'],
  [6, WHITE, 'grey on white: on white use off black (also for table rules and dividers)'],
  [5, WHITE, 'charcoal on white: on white use off black'],
  [5, PINK, 'charcoal on pink: on pink use off black'],
];

export function decode(file) {
  const buf = fs.readFileSync(file);
  if (buf[0] === 0x89 && buf[1] === 0x50) { const p = PNG.sync.read(buf); return { width: p.width, height: p.height, data: p.data }; }
  if (buf[0] === 0xff && buf[1] === 0xd8) { const j = jpeg.decode(buf, { useTArray: true, formatAsRGBA: true, maxMemoryUsageInMB: 1024 }); return { width: j.width, height: j.height, data: j.data }; }
  throw new Error('not a PNG or JPEG file');
}

function classify(img) {
  const { width: w, height: h, data: d } = img;
  const cls = new Uint8Array(w * h);
  for (let i = 0, p = 0; p < w * h; p++, i += 4) {
    if (d[i + 3] < 128) { cls[p] = 7; continue; }
    const r = d[i], g = d[i + 1], b = d[i + 2];
    let best = 0, bd = TOL2;
    for (let k = 1; k < PAL.length; k++) {
      const dr = r - PAL[k][1], dg = g - PAL[k][2], db = b - PAL[k][3];
      const dd = dr * dr + dg * dg + db * db;
      if (dd <= bd) { bd = dd; best = k; }
    }
    cls[p] = best;
  }
  return cls;
}

// Connected components (4-neighbour) of pixels for which key(p) gives the same non-negative value.
function components(w, h, key, minArea = 1) {
  const lab = new Int32Array(w * h).fill(-1);
  const out = [];
  const stack = new Int32Array(w * h);
  for (let p = 0; p < w * h; p++) {
    if (lab[p] !== -1) continue;
    const k = key(p);
    if (k < 0) { lab[p] = -2; continue; }
    const id = out.length;
    let sp = 0, area = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
    stack[sp++] = p; lab[p] = id;
    const pixels = [];
    while (sp) {
      const q = stack[--sp];
      pixels.push(q); area++;
      const x = q % w, y = (q / w) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && lab[q - 1] === -1 && key(q - 1) === k) { lab[q - 1] = id; stack[sp++] = q - 1; }
      if (x < w - 1 && lab[q + 1] === -1 && key(q + 1) === k) { lab[q + 1] = id; stack[sp++] = q + 1; }
      if (y > 0 && lab[q - w] === -1 && key(q - w) === k) { lab[q - w] = id; stack[sp++] = q - w; }
      if (y < h - 1 && lab[q + w] === -1 && key(q + w) === k) { lab[q + w] = id; stack[sp++] = q + w; }
    }
    out.push({ id, key: k, area, x0, y0, x1, y1, pixels: area >= minArea ? pixels : null });
  }
  return { lab, comps: out };
}

// mask of pixels within r px (square) of a pixel of class c
function near(cls, w, h, c, r) {
  const a = new Uint8Array(w * h), b = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    let last = -1e9;
    for (let x = 0; x < w; x++) { if (cls[y * w + x] === c) last = x; if (x - last <= r) a[y * w + x] = 1; }
    last = 1e9;
    for (let x = w - 1; x >= 0; x--) { if (cls[y * w + x] === c) last = x; if (last - x <= r) a[y * w + x] = 1; }
  }
  for (let x = 0; x < w; x++) {
    let last = -1e9;
    for (let y = 0; y < h; y++) { if (a[y * w + x]) last = y; if (y - last <= r) b[y * w + x] = 1; }
    last = 1e9;
    for (let y = h - 1; y >= 0; y--) { if (a[y * w + x]) last = y; if (last - y <= r) b[y * w + x] = 1; }
  }
  return b;
}

const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const box = c => `x ${c.x0}..${c.x1}, y ${c.y0}..${c.y1}`;

// Share of a component's bounding box taken by pixels of class `c` that are not part of the component.
function shareInBox(cls, w, comp, c) {
  let n = 0;
  for (let y = comp.y0; y <= comp.y1; y++) for (let x = comp.x0; x <= comp.x1; x++) if (cls[y * w + x] === c) n++;
  return n / ((comp.x1 - comp.x0 + 1) * (comp.y1 - comp.y0 + 1));
}

// Holes of a component: pixels inside its bounding box, not part of it, that cannot reach the box edge without crossing it.
function holes(comp, w) {
  const bw = comp.x1 - comp.x0 + 1, bh = comp.y1 - comp.y0 + 1;
  const inC = new Uint8Array(bw * bh);
  for (const p of comp.pixels) inC[((p / w | 0) - comp.y0) * bw + (p % w) - comp.x0] = 1;
  const seen = new Uint8Array(bw * bh);
  const stack = [];
  const push = i => { if (!inC[i] && !seen[i]) { seen[i] = 1; stack.push(i); } };
  for (let x = 0; x < bw; x++) { push(x); push((bh - 1) * bw + x); }
  for (let y = 0; y < bh; y++) { push(y * bw); push(y * bw + bw - 1); }
  while (stack.length) {
    const i = stack.pop(), x = i % bw, y = (i / bw) | 0;
    if (x > 0) push(i - 1); if (x < bw - 1) push(i + 1); if (y > 0) push(i - bw); if (y < bh - 1) push(i + bw);
  }
  // label the holes to find the largest
  let total = 0, largest = 0, regions = 0;
  const lab = new Uint8Array(bw * bh);
  const holePixels = [];
  for (let i = 0; i < bw * bh; i++) {
    if (inC[i] || seen[i] || lab[i]) continue;
    regions++;
    let n = 0; const st = [i]; lab[i] = 1;
    while (st.length) {
      const j = st.pop(); n++; holePixels.push((comp.y0 + ((j / bw) | 0)) * w + comp.x0 + (j % bw));
      const x = j % bw, y = (j / bw) | 0;
      for (const k of [x > 0 ? j - 1 : -1, x < bw - 1 ? j + 1 : -1, y > 0 ? j - bw : -1, y < bh - 1 ? j + bw : -1]) if (k >= 0 && !inC[k] && !seen[k] && !lab[k]) { lab[k] = 1; st.push(k); }
    }
    total += n; if (n > largest) largest = n;
  }
  return { total, largest, regions, area: bw * bh, pixels: holePixels };
}

// opts.document: a page of a PDF document (sizes are checked on the PDF itself, and pure black text is an error)
export function checkImage(file, opts = {}) {
  const findings = [];
  let img;
  try { img = decode(file); } catch (e) { return [{ level: 'error', rule: 'F1', message: `Cannot read the image: ${e.message}` }]; }
  const { width: w, height: h, data: d } = img;
  const N = w * h;

  // F1 size
  const size = SIZES.find(s => s.w === w && s.h === h);
  if (!size && !opts.document) findings.push({ level: 'warning', rule: 'F1', message: `Size ${w} x ${h} is not a standard format (grid 1080 x 1350, story 1080 x 1920, landscape 1920 x 1080).` });

  const cls = classify(img);

  // C2 neon (retired yellow-green): an error in flat areas (graphics and type); inside a photo it is a warning (P5: old signage)
  const isNeon = p => { const i = p * 4, r = d[i], g = d[i + 1], b = d[i + 2]; return d[i + 3] >= 128 && g > 200 && r > 170 && b < 170 && g > b + 70 && g >= r - 10; };
  const nc = components(w, h, p => (isNeon(p) ? 1 : -1), 20);
  let flatNeon = 0, photoNeon = 0;
  for (const c of nc.comps) {
    if (!c.pixels) { photoNeon += c.area; continue; }
    let sr = 0, sg = 0, sb = 0, s2 = 0;
    for (const p of c.pixels) { sr += d[p * 4]; sg += d[p * 4 + 1]; sb += d[p * 4 + 2]; }
    const mr = sr / c.area, mg = sg / c.area, mb = sb / c.area;
    for (const p of c.pixels) s2 += (d[p * 4] - mr) ** 2 + (d[p * 4 + 1] - mg) ** 2 + (d[p * 4 + 2] - mb) ** 2;
    if (Math.sqrt(s2 / c.area / 3) <= 6) flatNeon += c.area; else photoNeon += c.area;
  }
  if (flatNeon > 40) findings.push({ level: 'error', rule: 'C2', message: `Neon yellow-green found (${flatNeon} pixels). It is retired: never use it.` });
  else if (photoNeon > N * 0.01) findings.push({ level: 'warning', rule: 'P5', message: 'Yellow-green in a photo. If it is old neon signage, choose another photo; yellow-green clothing or kit is fine.' });

  // C1 flat areas of a colour that is not in the palette (photos are noisy, so they are not flagged)
  const q = p => (cls[p] !== 0 ? -1 : ((d[p * 4] >> 3) << 10) | ((d[p * 4 + 1] >> 3) << 5) | (d[p * 4 + 2] >> 3));
  const flat = components(w, h, q, Math.max(400, N * 0.004));
  const offPalette = [];
  for (const c of flat.comps) {
    if (!c.pixels) continue;
    let sr = 0, sg = 0, sb = 0, s2 = 0;
    for (const p of c.pixels) { sr += d[p * 4]; sg += d[p * 4 + 1]; sb += d[p * 4 + 2]; }
    const mr = sr / c.area, mg = sg / c.area, mb = sb / c.area;
    for (const p of c.pixels) s2 += (d[p * 4] - mr) ** 2 + (d[p * 4 + 1] - mg) ** 2 + (d[p * 4 + 2] - mb) ** 2;
    const sd = Math.sqrt(s2 / c.area / 3);
    if (sd > 2.5) continue;
    const pct = (100 * c.area / N).toFixed(1);
    if (mr < 14 && mg < 14 && mb < 14) findings.push({ level: 'warning', rule: 'C1', message: `Flat pure black area ${hex(mr, mg, mb)} (${pct}% of the image, ${box(c)}). Graphics use off black #191919; ignore this if it is a photo shadow.` });
    else offPalette.push({ hex: hex(mr, mg, mb), pct, where: box(c) });
  }
  if (offPalette.length > 4) {
    const ex = [...new Set(offPalette.map(o => o.hex))].slice(0, 4).join(', ');
    findings.push({ level: 'error', rule: 'C1', message: `${offPalette.length} flat areas in colours outside the palette (for example ${ex}). Use only #FF4400, #FCACC7, #191919, #FFFFFF, #2B2B2B, #E2E2E2.` });
    if (new Set(offPalette.map(o => o.hex)).size >= 8) findings.push({ level: 'error', rule: 'C4', message: 'Many bands of near colours side by side: this looks like a gradient. Flat colour only.' });
  } else for (const o of offPalette) findings.push({ level: 'error', rule: 'C1', message: `Flat colour ${o.hex} is not in the palette (${o.pct}% of the image, ${o.where}). Use only #FF4400, #FCACC7, #191919, #FFFFFF, #2B2B2B, #E2E2E2.` });

  // Components of palette colours (used by the next three checks)
  const pc = components(w, h, p => (cls[p] >= 1 && cls[p] <= 6 ? cls[p] : -1), 12);
  const big = N * 0.25;

  // C1 near misses: a large flat area close to a palette colour but not exactly it (such as #FF5500 for orange)
  for (const c of pc.comps) {
    if (!c.pixels || c.area < Math.max(400, N * 0.004)) continue;
    let sr = 0, sg = 0, sb = 0, n = 0;
    for (const p of c.pixels) { const x = p % w, y = (p / w) | 0; if (x % 3 || y % 3) continue; sr += d[p * 4]; sg += d[p * 4 + 1]; sb += d[p * 4 + 2]; n++; }
    if (!n) continue;
    const [, , pr, pg, pb] = [0, ...PAL[c.key]];
    const mr = sr / n, mg = sg / n, mb = sb / n;
    const dist = Math.max(Math.abs(mr - pr), Math.abs(mg - pg), Math.abs(mb - pb));
    if (dist > 6) findings.push({ level: 'error', rule: 'C1', message: `Flat colour ${hex(mr, mg, mb)} is close to ${NAME[c.key]} but not exact (${box(c)}). Use the exact palette value.` });
  }

  // C3 colour pairs: text or graphics of one colour sitting on a field where it is not allowed
  const nearCache = {};
  const nearOf = c => (nearCache[c] ||= near(cls, w, h, c, 3));
  const contrast = { [BLACK]: WHITE, [WHITE]: BLACK };
  for (const [ink, field, why] of FORBIDDEN) {
    let total = 0, worst = null, count = 0;
    const nf = nearOf(field);
    for (const c of pc.comps) {
      if (c.key !== ink || !c.pixels || c.area < 20 || c.area > big) continue;
      let touch = 0;
      for (const p of c.pixels) if (nf[p]) touch++;
      if (touch < 8) continue;
      // grey and charcoal shapes that hug off black are the soft edge between off black and white or pink (round the lockup), not a tint
      if ((ink === 5 || ink === 6) && (field === WHITE || field === PINK)) {
        const nb = nearOf(BLACK); let byBlack = 0;
        for (const p of c.pixels) if (nb[p]) byBlack++;
        if (byBlack > 0.2 * c.area) continue;
      }
      // the "field" must really be a field: a large shape, not the letter this shape sits inside (a counter of an orange 0)
      let fieldArea = 0, fieldBox = 0, fieldComp = null;
      for (const p of c.pixels) {
        const x = p % w, y = (p / w) | 0;
        for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) {
          const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const q = yy * w + xx; if (cls[q] !== field) continue;
          const id = pc.lab[q]; if (id >= 0 && pc.comps[id].area > fieldArea) { const f = pc.comps[id]; fieldArea = f.area; fieldBox = (f.x1 - f.x0 + 1) * (f.y1 - f.y0 + 1); fieldComp = f; }
        }
      }
      if (fieldBox < 8 * (c.x1 - c.x0 + 1) * (c.y1 - c.y0 + 1)) continue;   // the shape fills most of what surrounds it: a hole in a letter, not text on a field
      // grey and charcoal: the white or pink must be a real field (a page, a band), not white letters with a counter showing through
      if ((ink === 5 || ink === 6) && fieldArea < N * 0.05) continue;
      // the white field is a Light lockup's boxes (dark letters inside) over a city code: the pink beside them is the background
      // showing between the boxes and the code letters, not pink type on white (location teaser, BRAND-RULES L3)
      if (ink === PINK && field === WHITE && fieldComp && shareInBox(cls, w, fieldComp, BLACK) > 0.15) continue;
      // a lockup box holds letters of the contrasting colour: not text on the field
      if (contrast[ink] && shareInBox(cls, w, c, contrast[ink]) > 0.06) continue;
      // inside a photo (mostly unclassified pixels around it): not a graphic
      if (shareInBox(cls, w, c, 0) > 0.45) continue;
      // a field larger than the shape around it is the field, not the ink
      total += c.area; count++;
      if (!worst || c.area > worst.area) worst = c;
    }
    if (total > 150) findings.push({ level: 'error', rule: 'C3', message: `${why}. ${count} shape(s), ${total} pixels; largest at ${box(worst)}.` });
  }

  // C1 in documents: pure black text (#000000, the default in most editors) on a white or pink page. Text is off black #191919.
  if (opts.document) {
    const blackKey = p => (d[p * 4 + 3] >= 128 && d[p * 4] <= 8 && d[p * 4 + 1] <= 8 && d[p * 4 + 2] <= 8 ? 1 : -1);
    const bc = components(w, h, blackKey, 1);
    const nearW = nearOf(WHITE), nearP = nearOf(PINK);
    let total = 0, count = 0;
    for (const c of bc.comps) {
      if (!c.pixels || c.area < 6 || c.area > 6000) continue;
      let touch = 0;
      for (const p of c.pixels) if (nearW[p] || nearP[p]) touch++;
      if (touch < 0.5 * c.area) continue;                                   // a dark area inside a photo, not text on the page
      total += c.area; count++;
    }
    if (total > 150) findings.push({ level: 'error', rule: 'C1', message: `Pure black text or lines (#000000) on a white or pink page: ${count} shape(s), ${total} pixels. Text is off black #191919.` });
  }

  // L1 outlined boxes (a keyline round a box): the mark of a redrawn lockup
  for (const c of pc.comps) {
    if (!c.pixels || c.area > big) continue;
    const bw = c.x1 - c.x0 + 1, bh = c.y1 - c.y0 + 1;
    if (bw < 60 || bh < 30) continue;
    // thin everywhere: nothing survives shrinking it by 4 px
    const set = new Set(c.pixels);
    let core = 0;
    for (const p of c.pixels) {
      const x = p % w, y = (p / w) | 0;
      if (x - 4 >= 0 && x + 4 < w && y - 4 >= 0 && y + 4 < h && set.has(p - 4) && set.has(p + 4) && set.has(p - 4 * w) && set.has(p + 4 * w) &&
          set.has(p - 4 * w - 4) && set.has(p + 4 * w + 4) && set.has(p - 4 * w + 4) && set.has(p + 4 * w - 4)) core++;
    }
    if (core > c.area * 0.05) continue;
    // and it is a ring: one big hole (the box it outlines) takes most of its bounding box
    const hl = holes(c, w);
    if (hl.largest >= 0.45 * hl.area && c.area / (2 * (bw + bh)) < 9) {
      findings.push({ level: 'error', rule: 'L1', message: `Outlined box (a ${NAME[c.key]} keyline round a box) at ${box(c)}. The lockup is never outlined: place the agency master file from assets/logos. Boxed type is for the lockup only.` });
    }
  }

  // Lockup-style boxes: a box of off black or white with letters of the other colour inside it
  const boxes = [];
  for (const c of pc.comps) {
    if (!c.pixels || c.area > big || (c.key !== BLACK && c.key !== WHITE)) continue;
    const letter = contrast[c.key];
    if (shareInBox(cls, w, c, letter) < 0.12) continue;
    if (shareInBox(cls, w, c, 0) > 0.45) continue;                       // inside a photo
    // a box has its letters inside it (holes of the letter colour); a letter's counter does not
    const hl = holes(c, w);
    if (hl.total < 0.12 * hl.area) continue;
    if (hl.regions < 3) continue;                                         // a box holds several letters; a single letter (D, B) holds one or two counters
    let letterInHoles = 0; for (const p of hl.pixels) if (cls[p] === letter) letterInHoles++;
    if (letterInHoles < 0.5 * hl.total) continue;
    const bw = c.x1 - c.x0 + 1;
    if (bw < 40) continue;
    // a box has a square top-left corner and a straight top edge (round letters such as O have neither)
    let corner = 0, edge = 0;
    for (let y = c.y0; y < c.y0 + 3; y++) for (let x = c.x0; x < c.x0 + 3; x++) if (cls[y * w + x] === c.key) corner++;
    for (let x = c.x0; x <= c.x1; x++) if (cls[(c.y0 + 1) * w + x] === c.key) edge++;
    if (corner < 4 || edge < 0.5 * bw) continue;
    boxes.push(c);
  }

  const ring = c => {
    const counts = new Uint32Array(8); let n = 0;
    for (let dpx = 3; dpx <= 6; dpx++) {
      for (let x = c.x0; x <= c.x1; x++) for (const y of [c.y0 - dpx, c.y1 + dpx]) if (y >= 0 && y < h) { counts[cls[y * w + x]]++; n++; }
      for (let y = c.y0; y <= c.y1; y++) for (const x of [c.x0 - dpx, c.x1 + dpx]) if (x >= 0 && x < w) { counts[cls[y * w + x]]++; n++; }
    }
    return { counts, n: n || 1 };
  };

  // L3 the Light lockup (dark letters in white boxes) sits only on a big off black shape such as a city code
  const lightOnField = [];
  for (const c of boxes) {
    if (c.key !== WHITE) continue;
    const { counts, n } = ring(c);
    if (counts[BLACK] / n < 0.25 && counts[0] / n < 0.45) lightOnField.push(c);
  }
  if (lightOnField.length) findings.push({ level: 'error', rule: 'L3', message: `White boxes with dark letters (the Light lockup, or boxed type) on a plain field at ${box(lightOnField[0])}. The Light lockup sits only on a big off black city code. Use the Dark lockup.` });

  // L1 loose boxes: lockup-style boxes where the box is much taller than the letters
  const minBox = 24 * w / 1080;
  let small = null, edgeHit = null;
  for (const c of boxes) {
    const letter = contrast[c.key];
    const bw = c.x1 - c.x0 + 1;
    const runs = [];
    for (let x = c.x0; x <= c.x1; x++) {
      let top = -1;
      for (let y = c.y0; y <= c.y1; y++) { const k = cls[y * w + x]; if (k === c.key) { top = y; break; } if (k !== 0) break; }
      if (top < 0) continue;
      // down the column through the box and its letters; the box ends at its own last pixel (on a white field the
      // white below a box is not part of it)
      let y = top, first = -1, last = top;
      while (y < h) { const q = y * w + x, k = cls[q]; if (k === c.key || k === letter || k === 0) { if (first < 0 && k === letter) first = y; if (pc.lab[q] === c.id) last = y; y++; } else break; }
      runs.push({ len: last - top + 1, inset: first < 0 || first > last ? null : first - top });
    }
    if (runs.length < 20) continue;
    const hist = new Map();
    for (const r of runs) { const k = Math.round(r.len / 2) * 2; hist.set(k, (hist.get(k) || 0) + 1); }
    const H = [...hist.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const insets = runs.filter(r => r.inset !== null && Math.abs(r.len - H) <= Math.max(2, H * 0.04)).map(r => r.inset / H);
    if (insets.length < 5) continue;
    const minInset = Math.min(...insets);
    const fieldKnown = ring(c).counts[0] / ring(c).n < 0.45;           // on an off-palette field the box edges cannot be measured
    if (fieldKnown && minInset * H <= Math.max(0.095 * H, 2.5)) {
      // a tight box: treat it as part of a lockup for size and clear space (L4, L5)
      if (H >= 8 && H < minBox - 1 && !small) small = { c, H };
      const gap = Math.min(c.x0, c.y0, w - 1 - c.x1, h - 1 - c.y1);
      if (gap < 0.5 * H && !edgeHit) edgeHit = { c, gap, H };
    }
    if (H < 16 || bw < 60) continue;
    if (minInset > 0.095) findings.push({ level: 'error', rule: 'L1', message: `Box at ${box(c)} is loose round its letters (gap above the letters ${(minInset * 100).toFixed(0)}% of the box; the agency lockup is under 7%). This looks like a redrawn lockup or boxed type: place the agency master file from assets/logos.` });
  }
  if (small) findings.push({ level: 'error', rule: 'L4', message: `Lockup too small: its boxes are about ${small.H} px tall at ${box(small.c)}. The minimum is ${Math.round(minBox)} px on a design this wide.` });
  if (edgeHit) findings.push({ level: 'error', rule: 'L5', message: `Lockup only ${edgeHit.gap} px from the edge at ${box(edgeHit.c)}. Keep at least half a box (${Math.ceil(edgeHit.H / 2)} px) clear.` });
  return findings;
}

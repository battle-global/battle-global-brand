// The social templates. Each one follows an agency Instagram template (posts 1080 x 1350, stories 1080 x 1920)
// or the landscape format (1920 x 1080). Parameters come from a JSON spec; see templates/README.md.
import { CITY_CODES } from '../tools/lib/lockups.mjs';

export const SIZES = { grid: [1080, 1350], story: [1080, 1920], landscape: [1920, 1080] };
const SAFE_TOP = 250, SAFE_BOTTOM = 280;            // stories: keep words and the lockup clear of Instagram's own bars

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const lines = v => (Array.isArray(v) ? v : String(v).split('\n')).map(esc).join('<br>');
// The agency's small swipe arrow: only on carousel slides (grid posts with a counter), never on the last slide (BRAND-RULES F5).
const arrow = () => `<svg class="arrow" viewBox="0 0 46 18" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M0 9H44M35 1.5L44 9L35 16.5"/></svg>`;
const lastOf = c => { const m = String(c || '').match(/^\s*0?(\d{1,2})\s*\/\s*0?(\d{1,2})\s*$/); return !!m && Number(m[1]) >= Number(m[2]); };
const foot = (s, size) => s.counter
  ? `<div class="foot"><span class="label">${esc(s.counter)}</span>${size !== 'grid' || s.arrow === false || s.last || lastOf(s.counter) ? '' : arrow()}</div>` : '';

// Lockup: the agency file, sized by the height of one box (all agency lockups have 100-unit boxes).
function lockup(ctx, s, { box, colourway = 'dark', top, left = null, right = null }) {
  const f = ctx.lockup({ city: s.city || null, colourway });
  const width = Math.round(box * f.viewBox[0] / 100);
  const pos = left === 'centre' ? `left:${(ctx.W - width) / 2}px` : right !== null ? `right:${right}px` : `left:${left}px`;
  const alt = s.city ? `BATTLE GLOBAL ${s.city.toUpperCase()}` : 'BATTLE GLOBAL';
  return { html: `<div class="abs" style="${pos};top:${top}px"><img class="lockup" src="${f.url}" style="width:${width}px" alt="${alt}"></div>`, width, height: Math.round(box * f.viewBox[1] / 100) };
}

export const TEMPLATES = {
  // Agency "location teaser": the city code three times on pink, the Light lockup on the middle code.
  'location-teaser': {
    sizes: ['grid', 'story'], fields: ['pink'], needs: ['city'], usesCode: true,
    html(s, size, ctx) {
      const st = size === 'story';
      const code = CITY_CODES[s.city];
      const big = st ? 712 : 650, mid = st ? 480 : 440, midTop = st ? 760 : 470, H = ctx.H;
      const lk = lockup(ctx, s, { box: st ? 65 : 60, colourway: 'light', left: 'centre', top: midTop + (st ? 66 : 62) });
      return `
        <div class="abs cx h12" data-backdrop style="top:${st ? -150 : -275}px;font-size:${big}px">${code}</div>
        ${s.dateLabel ? `<div class="abs cx label" style="top:${midTop - (st ? 64 : 58)}px">${esc(s.dateLabel)}</div>` : ''}
        <div class="abs cx h12" data-backdrop style="top:${midTop}px;font-size:${mid}px">${code}</div>
        ${lk.html}
        <div class="abs cx label" style="top:${midTop + (st ? 380 : 340)}px">${esc(s.line1 || 'REGISTER TODAY')}</div>
        <div class="abs cx label" style="top:${midTop + (st ? 418 : 378)}px">${esc(s.line2 || 'BATTLEWITHUS.COM')}</div>
        <div class="abs cx h12" data-backdrop style="top:${H - (st ? 400 : 240)}px;font-size:${big}px">${code}</div>`;
    },
  },

  // Agency "event announcement": the date as giant charcoal type (the wide face) on off black, lockup and web address below.
  'event-announcement': {
    sizes: ['grid', 'story'], fields: ['off-black'], needs: ['city', 'dateLines'],
    html(s, size, ctx) {
      const st = size === 'story';
      const d = (Array.isArray(s.dateLines) ? s.dateLines : String(s.dateLines).split('\n')).map(l => esc(l).replace(/^(\d{1,2})(ST|ND|RD|TH)$/i, '$1<span style="font-size:.42em;vertical-align:.95em;letter-spacing:0">$2</span>')).join('<br>');
      const lk = lockup(ctx, s, { box: st ? 56 : 50, left: 'centre', top: st ? 1330 : 1028 });
      return `
        <div class="abs h60" style="left:4px;top:${st ? SAFE_TOP + 40 : -30}px;font-size:${st ? 250 : 248}px;line-height:${st ? .98 : .9};color:var(--charcoal)">${d}</div>
        ${lk.html}
        <div class="abs cx serif" style="top:${(st ? 1330 : 1028) + lk.height + 50}px;font-size:34px;color:var(--white)">${esc(s.url || 'battlewithus.com')}</div>`;
    },
  },

  // Agency "countdown": a short pink statement on orange, lockup and web address below.
  countdown: {
    sizes: ['grid', 'story'], fields: ['orange'], needs: ['headline'],
    html(s, size, ctx) {
      const st = size === 'story';
      const top = st ? 1410 : 1052;
      const lk = lockup(ctx, s, { box: st ? 48 : 44, left: 'centre', top });
      return `
        <div class="abs cx h60" style="top:${st ? 700 : 675}px;transform:translateY(-50%);font-size:${s.headlineSize || (st ? 80 : 74)}px">${lines(s.headline)}</div>
        ${lk.html}
        <div class="abs cx serif" style="top:${top + lk.height + 40}px;font-size:34px">${esc(s.url || 'battlewithus.com')}</div>`;
    },
  },

  // Agency "tickets on sale": lockup, a framed full-colour photo, the city code, two labels.
  // The photo sits in its own frame above the code, never under it, so the off black code stays readable on pink (BRAND-RULES P1).
  'tickets-on-sale': {
    sizes: ['grid', 'story'], fields: ['pink'], needs: ['city'], usesCode: true,
    html(s, size, ctx) {
      const st = size === 'story';
      const code = CITY_CODES[s.city];
      const lk = lockup(ctx, s, { box: st ? 50 : 44, left: 'centre', top: st ? SAFE_TOP : ctx.m });
      const fr = st ? { w: 544, h: 680, t: SAFE_TOP + lk.height + 56 } : { w: 464, h: 580, t: ctx.m + lk.height + 44 };
      const codeTop = fr.t + fr.h + (st ? 90 : 76), codeSize = st ? 330 : 300;
      const labelTop = codeTop + Math.round(codeSize * 0.82) + (st ? 44 : 36);
      return `
        ${lk.html}
        <div class="abs" style="left:${(ctx.W - fr.w) / 2}px;top:${fr.t}px;width:${fr.w}px;height:${fr.h}px">${ctx.photo(s, 'light')}</div>
        <div class="abs cx h12" style="top:${codeTop}px;font-size:${codeSize}px">${code}</div>
        ${s.dateLabel ? `<div class="abs cx label" style="top:${labelTop}px">${esc(s.dateLabel)}</div>` : ''}
        <div class="abs cx label" style="top:${labelTop + (s.dateLabel ? 38 : 0)}px">${esc(s.line2 || 'TICKETS AVAILABLE NOW')}</div>`;
    },
  },

  // Agency "how it works: content": label, headline, short body, counter. No lockup on content slides.
  text: {
    sizes: ['grid', 'story'], fields: ['pink', 'off-black', 'orange', 'white'], needs: ['headline'],
    html(s, size, ctx) {
      const st = size === 'story';
      const top = st ? SAFE_TOP : ctx.m;
      const face = s.headlineFace === '12' ? 'h12' : 'h60';
      return `
        <div class="abs" style="left:var(--m);right:var(--m);top:${top}px">
          ${s.label ? `<div class="label" style="color:var(--accent);margin-bottom:34px">${esc(s.label)}</div>` : ''}
          <div class="${face}" style="font-size:${s.headlineSize || 84}px">${lines(s.headline)}</div>
        </div>
        ${s.body ? `<div class="abs body" style="left:var(--m);right:var(--m);bottom:${st ? SAFE_BOTTOM + 80 : 150}px;max-width:${s.bodyWidth || 880}px">${(Array.isArray(s.body) ? s.body : [s.body]).map(p => `<p>${esc(p)}</p>`).join('')}</div>` : ''}
        ${st ? foot(s, size).replace('class="foot"', `class="foot" style="bottom:${SAFE_BOTTOM}px"`) : foot(s, size)}`;
    },
  },

  // Agency "how it works: cover": a full-bleed photo in full colour, exactly as shot, with one centred headline.
  'photo-cover': {
    sizes: ['grid', 'story'], fields: ['photo'], needs: ['headline'],
    html(s, size, ctx) {
      return `
        ${ctx.photo(s, 'dark')}
        <div class="abs cx h60" style="top:50%;transform:translateY(-50%);font-size:${s.headlineSize || 78}px;color:var(--white)">${lines(s.headline)}</div>
        ${size === 'story' ? foot(s, size).replace('class="foot"', `class="foot" style="bottom:${SAFE_BOTTOM}px"`) : foot(s, size)}`;
    },
  },

  // Landscape (1920 x 1080): headline left, lockup top right, optional label and body.
  banner: {
    sizes: ['landscape'], fields: ['pink', 'off-black', 'orange', 'white'], needs: ['headline'],
    html(s, size, ctx) {
      const lk = lockup(ctx, s, { box: 56, right: ctx.m, top: ctx.m });
      const maxW = ctx.W - 2 * ctx.m - lk.width - 80;
      return `
        <div class="abs" style="left:var(--m);top:var(--m);max-width:${maxW}px">
          <div class="h60" style="font-size:${s.headlineSize || 104}px">${lines(s.headline)}</div>
          ${s.label ? `<div class="label" style="margin-top:40px;color:var(--accent);font-size:22px">${esc(s.label)}</div>` : ''}
        </div>
        ${lk.html}
        ${s.body ? `<div class="abs body" style="left:var(--m);bottom:var(--m);max-width:1000px">${(Array.isArray(s.body) ? s.body : [s.body]).map(p => `<p>${esc(p)}</p>`).join('')}</div>` : ''}
        ${s.url ? `<div class="abs serif" style="right:var(--m);bottom:var(--m);font-size:40px">${esc(s.url)}</div>` : ''}`;
    },
  },
};

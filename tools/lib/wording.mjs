// Wording checks (BRAND-RULES sections 1, 7 and 8). Each finding names the rule it comes from.
// Levels: error = never allowed; hold = needs the brand owner's word-for-word approval or a public fact; warning = a person decides.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './fonts.mjs';

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };

// Banned and warned words: the brand's tone-of-voice lists. `*` means any ending.
const BANNED = ['journey*', 'inspir*', 'empower*', 'synerg*', 'participant*', 'race against cancer', 'elevat*', 'unlock*', 'redefin*',
  'passion*', 'at its core', 'at the heart of', 'built for everyone', 'game-changer', 'game changer', 'next level', 'seamless*', 'unleash*',
  'embark*', 'delve*', 'testament', 'tapestry', 'look no further', 'only game in town', 'rich with', "here is the rundown", "here's the rundown",
  'the bottom line', 'before the list', 'worth a hard look', 'learn more', 'click here', 'find out more', 'read more'];
const WARNED = ['experience', 'experiences', 'communit*', 'vibe*', 'designed to', 'designed for', 'users', 'customers', 'truly', 'ultimate'];
const wordRe = w => new RegExp('\\b' + w.replace(/[.?+^$(){}|[\]\\]/g, '\\$&').replace(/'/g, "['’]").replace(/\*$/, '\\w*').replace(/ /g, '\\s+') + (w.endsWith('*') ? '' : '\\b'), 'gi');

const R = (rule, level, re, message) => ({ rule, level, re, message });

const RULES = [
  // ---- name (section 1) ----
  R('N3', 'error', /\bbattle\s+global\s*[:|–—-]\s*\p{L}/giu, 'Event names have no colon or dash: write "BATTLE GLOBAL DUBLIN".'),
  R('N2', 'error', /\bbattle\s+events?\b/gi, '"Battle Events" is a retired name. The brand is BATTLE GLOBAL.'),
  R('N2', 'error', /\bbattle\b(?!\s*[-\s]?\s*global)(?!\s+cancer\b)(?!\s+events?\b)/giu,
    'Bare "Battle". Never use "Battle" on its own: not as a short name, not in names of things ("Battle Score"), not as a slogan word. Write BATTLE GLOBAL, or ask the brand owner.'),
  R('N6', 'error', /\bbattle\.fit\b|\bbattlecancer\.com\b|\blive\.battlecancer\b/gi, 'Old address. Use battlewithus.com.'),
  R('N6', 'error', /@battle(?:cancer\w*|events?\w*|_?global_\w+|\.global)\b/gi, 'Old or wrong Instagram handle. The handle is @battleglobal.'),
  R('L6', 'hold', /\bour\s+challenge\W+your\s+cause\b/gi, '"OUR CHALLENGE. YOUR CAUSE." is the wording of the agency roundel, which is not supplied yet. Do not use it as a line of its own: ask the brand owner.'),
  R('N5', 'error', /\b(?:signature|challenge)\s*(?:or|and|\/|&|vs\.?)\s*compete\b|\bcompete\s*(?:or|and|\/|&|vs\.?)\s*(?:signature|challenge)\b|\bsignature\s*(?:division|\(\s*all\s+levels\s*\)|all\s+levels)\b|\bcompete\s*(?:division|\(\s*advanced\s*\))\b|\b(?:two|2|both)\s+divisions\b|\b(?:choose|pick)\s+(?:your|a|the)\s+division\b/gi,
    'From 2027 there is one division. Signature and Compete are retired: never offer a choice of division. Where a label is needed, use CHALLENGE / 3 ZONES / 9 STATIONS.'),
  R('N5', 'error', /\b(?:modify|modified|modifying|scale|scaled|scaling|adapt|adapted)\s+(?:the\s+|your\s+|any\s+)?(?:movements?|exercises?|stations?)\b|\bmodifications?\b/gi,
    'From 2027 movements are not modified. Do not mention modifying or scaling movements.'),
  R('N5', 'warning', /\bdivisions?\b/gi, 'From 2027 there is one division. Usually say nothing about divisions.'),
  R('N5', 'error', /hybrid\s*3\s*[|\/]\s*20/gi, 'Hybrid 3|20 ran in 2026 only. Entries are teams of four.'),
  R('X1', 'hold', /\b\d+(?:\.\d+)?\s?(?:kg|kgs|kilos?|lbs?)\b|\b(?:two|three|four|2|3|4)\s+(?:dumbbells|kettlebells|sandbags|wall\s*balls|barbells|bars|plates)\b|\b(?:loads?|weights?)\s+(?:are\s+|is\s+)?(?:up\s+to\s+you|(?:your|the\s+team['’]?s)\s+(?:choice|call))\b/gi,
    'Equipment counts, weights and loads are not public facts. Name the stations only, as on battlewithus.com, or ask the brand owner.'),

  // ---- voice and banned wording (section 7) ----
  R('W3', 'error', /—/g, 'No em dashes. Rebuild the sentence.'),
  R('W3', 'error', /\s--\s|\w--\w/g, 'No double hyphen used as a pause.'),
  R('W3', 'error', /(?<!\d)\s*–\s*(?!\d)|(?<=\d)\s*–\s*(?!\d)|(?<!\d)\s*–\s*(?=\d)/g, 'En dash only between numbers (2–3). Not as a pause.'),
  R('W4', 'error', /\bnot\s+just\b[^.!?]{0,80}\b(it'?s|but|it\s+is)\b|\bit'?s\s+not\s+about\b|\bit\s+is\s+not\s+about\b/gi, 'No "not just X, it\'s Y" and no "it\'s not about X". Say the thing.'),
  R('W4', 'error', /\bwhether\s+you['’]?re\b|\bwhether\s+you\s+are\b/gi, 'No "whether you\'re A or B". Pick who you are talking to.'),
  R('W4', 'error', /\bmore\s+than\s+(just\s+)?an?\s+\p{L}+/giu, 'No "more than a ..." lines.'),
  R('W4', 'warning', /\?\s+[A-Z][^.?!\u2029]{0,90}[.!]/g, 'A question that the next sentence answers. Say the answer.'),
  R('W4', 'warning', /\b(\p{L}+),\s+(\p{L}+),?\s+and\s+(\p{L}+)[.!]/giu, 'A list of three. Fine if they are three real things (three zones); cut it if it is there for rhythm.'),
  R('W4', 'error', /\b(?:in\s+short|in\s+summary|to\s+sum\s+up|at\s+the\s+end\s+of\s+the\s+day|ultimately|two\s+things\.|here['’]?s\s+the\s+thing|let['’]?s\s+dive\s+in|it['’]?s\s+time\s+to)\b/gi, 'Filler that sums up or announces. Start with the first fact; stop when the facts stop.'),
  R('W6', 'error', /\b(?:[3-9]\d|1\d\d)\s?[-‑]?\s?(?:minutes?|mins?)\b/gi,
    'Never state the total duration (or any long time span). Work and rest timings are fine: "5 minutes work, 4 minutes rest".'),
  R('W6', 'error', /\b(?:an?|one|1(?:\.5)?)\s+(?:and\s+a\s+half\s+)?hours?\s+(?:challenge|event|workout|wave|race)\b|\b\d+[- ]hour\s+(?:challenge|event|workout|wave|race)\b/gi,
    'Never state the total duration.'),
  R('W7', 'error', /\bmax(?:imum)?\.?\s+reps\b/gi, 'Write "max effort at every station", never "max reps".'),
  R('W8', 'error', /\bsingles?\b/gi, 'Write "individuals", never "singles".'),
  R('W10', 'error', /\btax\b|\bgift\s*aid\b|\btax[-\s]?deductible\b|\bdeductib\w*|\bregulator\b/gi, 'No tax-relief, Gift Aid, deductibility or regulator lines. Ever.'),
  R('W11', 'error', /\bnothing\s+to\s+pay\b|\bfree\s+to\s+enter\b|\bfree\s+(?:entry|entries)\s+for\s+(?:teams|athletes|you|your)\b|\bat\s+no\s+cost\b|\bno\s+cost\b|\bcosts?\s+nothing\b|\bwon['’]?t\s+cost\b|\bwill\s+not\s+cost\b|\bfor\s+free\b(?=[^.]*\b(?:enter|entry|ticket|team)\b)/gi,
    'Never tell anyone there is nothing to pay. No "free entry" or "no cost" lines about entering.'),
  R('W12', 'error', /\b(?:offer|sale|discount|code|price|pricing|early\s*bird|deal)s?\b[^.!?\n]{0,40}?\b(?:ends?|expires?|closes?|until|till|runs\s+out|before)\b/gi,
    'No end dates or deadlines for offers (an offer may end early). Say nothing about when an offer ends.'),
  R('W12', 'error', /\b(?:ends?|expires?)\s+(?:on\s+)?(?:mon|tue|wed|thu|fri|sat|sun|today|tonight|tomorrow|midnight|soon|\d)\w*|\blast\s+chance\b|\bwhile\s+(?:it|they|stocks?)\s+lasts?\b|\bhurry\b/gi,
    'No end dates or urgency lines for offers. Say nothing about when an offer ends.'),
  R('W14', 'error', /\b(?:early[\s-]?bird|launch|final|sales?|marketing|price|pricing|ticket|pre-?sale)\s+waves?\b|\bwaves?\s+(?:\d|one|two|three)\s+(?:offer|sale|pricing|price|discount|code|ends?)\b/gi,
    'Marketing blocks are "phases" (Early Bird Phase, Final Phase). "Wave" means an event-day start group only.'),
  R('W15', 'error', /\bworld['’]?s\s+(?:biggest|largest|best|toughest|greatest|number\s+one|no\.?\s?1|#1)\b|\b(?:biggest|largest)\s+hybrid\b/gi,
    'No superlative claims. The only one allowed is the strapline: "The world\'s most impactful hybrid fitness challenge."'),
  R('W15', 'error', /\bhybrid-fitness\b/gi, 'The strapline has no hyphen: "hybrid fitness".'),
  R('W17', 'warning', /·/g, 'No middle dots as separators. Use "/" or a line break.'),
  R('P7', 'hold', /\bPHOTO SLOT\b/g, 'An empty photo slot. Not ready to publish: add a photo the brand owner has cleared, or use a template without a photo.'),
  R('X2', 'hold', /\bmatch(?:ed)?\s+you\b|\bteam[-\s]?matching\b|\benter\s+solo\b/gi, 'Team matching is not an approved promise. Ask the brand owner.'),
  // arrows typed as characters (BRAND-RULES F5): the only arrow is the small swipe arrow the carousel templates draw
  R('F5', 'error', /[\u2190-\u2199\u21D0-\u21D5\u21E8\u2794\u279C-\u27A0\u27A1\u27F5\u27F6\u25B6\u25B8\u25BA\u25C0\u25C4]|-{1,2}>|<-{1,2}|=>|>>/g,
    'No arrows in words, buttons, links or documents. The only arrow is the small swipe arrow on carousel slides, drawn by the templates.'),
];
for (const w of BANNED) RULES.push(R('W2', 'error', wordRe(w), `"${w.replace('*', '')}..." is on the banned word list.`));
for (const w of WARNED) RULES.push(R('W2', 'warning', wordRe(w), `"${w.replace('*', '')}..." is often padding. Keep it only if the sentence needs it.`));

// "Battle Cancer" is allowed only in these exact uses (BRAND-RULES N4).
// The heritage lines in copy/public-facts.json, and a past event by its old name with its year (2026 or earlier).
const heritage = () => [
  ...publicFacts().brand.heritageLines.map(l => new RegExp(l.replace(/[.]$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'i')),
  /battle\s+cancer\s+[\p{L} ]{2,20}?\s+20(?:1\d|2[0-6])\b/iu,
];

// Sentences that mention money, charity, fundraising, rules or policies need approval (BRAND-RULES W16), and so do
// claims about what an entry includes, prizes, timings and durations (BRAND-RULES X3). A sentence passes only when it is
// word for word in copy/published-lines.txt, copy/approved-wording.txt or the format lines of copy/public-facts.json.
const HOLD_TRIGGERS = [
  [/[£€$]\s?\d|\b\d[\d,.]*\s?(?:eur|gbp|usd|aed|sgd|aud|sek|euros?|pounds?|dollars?)\b|\b\d+\s?%\s?off\b|\bper\s+(?:team|athlete|person)\b/i, 'money', 'W16'],
  [/\b(?:price|prices|pricing|cost|costs|fee|fees|refund\w*|discount\w*|payment\w*|pay|paid|invoice\w*|cheap\w*|save|saving|savings|free)\b/i, 'money', 'W16'],
  [/\b(?:charit(?:y|ies)|donat\w*|fundrais\w*|sponsor\w*|justgiving|idonate|raise[sd]?|raising)\b/i, 'charity or fundraising', 'W16'],
  [/\b(?:rule|rules|rulebook|judg\w*|no-?reps?|penalt\w*|disqualif\w*|waiver|age\s+limit|under[- ]?1[68]s?|substitut\w*|deadline\w*|terms|policy|policies|insurance|refunds?)\b/i, 'rules or policy', 'W16'],
  [/\b(?:prizes?|trophy|trophies|awards?|rewards?|cash|win\s+(?:a|an|the)|winners?)\b/i, 'prizes', 'X3'],
  [/\b(?:wins?|won|winning|winners?|fastest|quickest|strongest|best\s+teams?|top\s+(?:teams?|three|ten|\d+)|first\s+place|beats?|beaten|scor(?:e|es|ed|ing)|points|leaderboards?|rank(?:s|ed|ing|ings)?|results?|placings?|podiums?|tiebreak\w*|(?:metres|meters|kilograms?|kg|reps)\s+(?:count|counted|scored|lifted|rowed|covered))\b/i, 'scoring', 'W16'],
  [/\b(?:partner\w*|in\s+association\s+with|powered\s+by|sponsored\s+by|presented\s+by|official\s+\w+)\b/i, 'partners', 'W16'],
  [/\b\d+(?:[,.]\d+)*\s*(?:k|m|million|thousand)?\s*\+?\s*(?:athletes|teams|cities|countries|people|events|charities|followers|impressions|views|visitors|spectators|attendees|subscribers|members)\b|\b\d+(?:st|nd|rd|th)\s+(?:year|edition|time)\b|\b(?:second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s+(?:year|edition)\b/i, 'statistic', 'W16'],
  [/\b(?:medals?|t-?shirts?|tees?|shirts?|hoodies?|merch\w*|good(?:ie|y)\s+bags?|swag|finishers?|kit\s+bags?|wristbands?|gifts?|vouchers?|giveaways?|freebies?|perks?|bonus\w*|exclusive\w*|included|includes|inclusive|comes\s+with|you(?:['’]ll|\s+will)?\s+(?:get|receive)|(?:gets|receives)\s+(?:a|an|your)|photographers?|photo\s+(?:package|pack)|free\s+photos?|parking|showers?|lockers?|bag\s+drop|massages?|physio\w*|food|drinks?|beers?|refreshments?|after[-\s]?party|afterparty)\b/i, 'what an entry includes', 'X3'],
  [/\b(?:arrive|arrival|get\s+there|turn\s+up|bring|wear|pack|dress|warm[-\s]?ups?|hydrat\w*|water|bottles?|snacks?|shoes|trainers|sneakers|chalk|gloves|spectators?\s+can|transport|trains?|buses|taxis?|directions)\b/i, 'what to do or bring on the day', 'X3'],
  [/\b(?:coach\w*|mentor\w*|personal\s+trainers?|physios?|support(?:s|ed|ing)?|dedicated|hosts?|hosted|marshals?|volunteers?|staff(?:ed)?|crew|briefings?|training\s+(?:plans?|sessions?|programmes?|programs?)|live\s+stream\w*|live\s+results|guarantee[ds]?|includ(?:e|es|ed|ing)|complimentary|free\s+(?:of\s+charge|entry|place|spot|kit|gift|photos?|massage|food|drinks?)|prizes?)\b/i, 'services or support', 'X3'],
  [/\b(?:benefits?|vip|priority|guaranteed?|lifetime|members?(?:hip)?|access\s+to|enjoy|perfect\s+for|suitable\s+for|no\s+experience|any\s+fitness\s+level|all\s+(?:abilities|levels)|beginners?|safe|safety|medical|first\s+aid|accessib\w*|wheelchair|childcare|kids?|children|dogs?)\b/i, 'benefits, suitability or safety', 'X3'],
  [/\b(?:\d+(?:\.\d+)?|a|an|one|two|three|four|five|six|seven|eight|nine|ten|half\s+an?)[\s-]*(?:seconds?|secs?|minutes?|mins?|hours?|hrs?)\b|\b(?:one|two|three|\d+)[\s-]days?\s+(?:event|challenge|festival|competition)\b|\ball[-\s]day\b|\bdoors?\s+open\w*|\bcheck[-\s]?in\b|\b(?:start|heat|wave|finish)\s+times?\b|\bheats?\b|\btimetable\b|\bschedule[ds]?\b|\brun\s+of\s+show\b/i, 'timings or durations', 'X3'],
];

const normLine = s => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();

function loadLines(file) {
  try {
    return fs.readFileSync(file, 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => normLine(l.replace(/\s+#.*$/, '')));
  } catch { return []; }
}
let cleared = null;
export function clearedSentences() {
  if (!cleared) {
    const f = publicFacts();
    const factLines = [...(f.format.lines || []), f.brand.strapline, ...f.brand.heritageLines].filter(Boolean).map(normLine);
    cleared = new Set([...loadLines(path.join(ROOT, 'copy', 'approved-wording.txt')), ...loadLines(path.join(ROOT, 'copy', 'published-lines.txt')), ...factLines]);
  }
  return cleared;
}
// The facts file is trusted only until its recheckAfter day. BG_TODAY (YYYY-MM-DD) sets "today" for the tests.
export function factsStale(today = process.env.BG_TODAY || new Date().toISOString().slice(0, 10)) {
  const f = publicFacts();
  if (!f.recheckAfter || today <= f.recheckAfter) return null;
  return `The facts in copy/public-facts.json were last checked on ${f.checked} and needed checking again by ${f.recheckAfter}. Dates and venues are held until someone checks them against battlewithus.com and updates the file, or the brand owner confirms them.`;
}
let facts = null;
export function publicFacts() {
  if (!facts) facts = JSON.parse(fs.readFileSync(path.join(ROOT, 'copy', 'public-facts.json'), 'utf8'));
  return facts;
}

// Dates in copy must be public facts (BRAND-RULES X1, X2).
function datesIn(text) {
  const out = [];
  // a slash between date words ("SUN / APR / 11TH / 2027") reads as a space, so big dates are checked like any other date
  const W = '(?:sun|mon|tue|wed|thu|fri|sat|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?|\\d{1,2}(?:st|nd|rd|th)';
  const t = text.replace(/\s+/g, ' ').replace(new RegExp(`(?<=\\b(?:${W}))\\s*\\/\\s*|\\s*\\/\\s*(?=(?:${W})\\b)`, 'gi'), m => ' '.repeat(m.length));
  const re1 = /\b(\d{1,2})\s?(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\.?,?\s+(\d{4}|'?\d{2})\b/gi;
  const re2 = /\b(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/gi;
  const re3 = /\b(\d{1,2})\s?[.\/-]\s?(\d{1,2})\s?[.\/-]\s?(\d{4}|\d{2})\b/g;
  let m;
  const y = s => { s = s.replace("'", ''); return s.length === 2 ? 2000 + Number(s) : Number(s); };
  while ((m = re1.exec(t))) out.push({ text: m[0], index: m.index, form: 'dmy', iso: iso(y(m[3]), MONTHS[m[2].toLowerCase().slice(0, 3)], Number(m[1])) });
  while ((m = re2.exec(t))) out.push({ text: m[0], index: m.index, form: 'mdy', iso: iso(y(m[3]), MONTHS[m[1].toLowerCase().slice(0, 3)], Number(m[2])) });
  const re4 = /(?<!\d\s?(?:st|nd|rd|th)?\s+)\b(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\.?,?\s+(20\d\d)\b/gi;
  while ((m = re4.exec(t))) out.push({ text: m[0], index: m.index, form: 'my', iso: `${m[2]}-${String(MONTHS[m[1].toLowerCase().slice(0, 3)]).padStart(2, '0')}` });
  const spans = out.map(d => [d.index, d.index + d.text.length]);
  const free = i => !spans.some(([a, b]) => i >= a && i < b);
  const re5 = /\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\b(?!\.?,?\s+(?:\d{4}|'\d{2})\b)/gi;
  while ((m = re5.exec(t))) if (free(m.index)) out.push({ text: m[0], index: m.index, form: 'dm', iso: `${String(MONTHS[m[2].toLowerCase().slice(0, 3)]).padStart(2, '0')}-${String(Number(m[1])).padStart(2, '0')}` });
  const re7 = /\b(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b(?!\s*,?\s*(?:\d{4}|'\d{2})\b)(?![.\/:]\d)/gi;
  const spans1 = out.map(d => [d.index, d.index + d.text.length]);
  while ((m = re7.exec(t))) if (!spans1.some(([a, b]) => m.index >= a && m.index < b) && Number(m[2]) >= 1 && Number(m[2]) <= 31) out.push({ text: m[0], index: m.index, form: 'md', iso: `${String(MONTHS[m[1].toLowerCase().slice(0, 3)]).padStart(2, '0')}-${String(Number(m[2])).padStart(2, '0')}` });
  // year first, all numbers ("2027-04-11", "2027/04/11"): never a brand date style
  const re8 = /\b(20\d\d)\s?[.\/-]\s?(\d{1,2})\s?[.\/-]\s?(\d{1,2})\b/g;
  while ((m = re8.exec(t))) if (Number(m[2]) <= 12 && Number(m[3]) <= 31) out.push({ text: m[0], index: m.index, form: 'numeric', iso: iso(Number(m[1]), Number(m[2]), Number(m[3])) });
  const re6 = /(?<![\d.\/-])\b(20\d\d)\b(?!\s?[.\/-]\s?\d)/g;
  const spans2 = out.map(d => [d.index, d.index + d.text.length]);
  while ((m = re6.exec(t))) if (!spans2.some(([a, b]) => m.index >= a && m.index < b) && !/\d\s?[.\/-]\s?$/.test(t.slice(Math.max(0, m.index - 3), m.index))) out.push({ text: m[0], index: m.index, form: 'y', iso: m[1] });
  const spans3 = out.filter(d => d.form === 'numeric').map(d => [d.index, d.index + d.text.length]);
  while ((m = re3.exec(t))) if (Number(m[2]) <= 12 && Number(m[1]) <= 31 && !spans3.some(([a, b]) => m.index >= a && m.index < b)) out.push({ text: m[0], index: m.index, form: m[0].includes('.') && m[3].length === 2 ? 'dots' : 'numeric', iso: iso(y(m[3]), Number(m[2]), Number(m[1])) });
  return out;
}
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
function weekdayOk(flat, d) {
  const before = flat.replace(/\s+/g, ' ').slice(Math.max(0, d.index - 14), d.index).toLowerCase().replace(/\//g, ' ');
  const w = before.match(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\.?,?\s*$/);
  if (!w) return true;
  const [Y, M, D] = d.iso.split('-').map(Number);
  return DAYS[new Date(Date.UTC(Y, M - 1, D)).getUTCDay()] === w[1];
}
const iso = (y, mo, d) => `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

const snippet = (text, i, len) => {
  const a = Math.max(0, i - 30), b = Math.min(text.length, i + len + 30);
  return (a > 0 ? '...' : '') + text.slice(a, b).replace(/\u2029/g, ' / ').replace(/\s+/g, ' ').trim() + (b < text.length ? '...' : '');
};

// W1 spelling pairs: [pattern, the other spelling]. British everywhere; US spelling only in US assets.
const sp = (w, other) => [new RegExp('\\b' + w + '\\b', 'gi'), other];
const UK_SPELLINGS = [sp('colours?', 'color'), sp('colou(?:red|rful)', 'colored, colorful'), sp('favourites?', 'favorite'), sp('centres?', 'center'),
  sp('(?:kilo)?metres?', 'meter'), sp('organis(?:e|es|ed|ing|ation|ations|er|ers)', 'organize'), sp('recognis(?:e|es|ed|ing)', 'recognize'), sp('programmes?', 'program'),
  sp('travell(?:ed|ing|ers?)', 'traveled, traveling'), sp('cancell(?:ed|ing)', 'canceled'), sp('honours?', 'honor'), sp('neighbours?', 'neighbor'),
  sp('behaviours?', 'behavior'), sp('theatres?', 'theater'), sp('analys(?:e|es|ed|ing)', 'analyze'), sp('jewellery', 'jewelry'), sp('enrolment', 'enrollment')];
const US_SPELLINGS = [sp('colors?', 'colour'), sp('colo(?:red|rful)', 'coloured, colourful'), sp('favorites?', 'favourite'), sp('centers?', 'centre'),
  sp('(?:kilo)?meters?', 'metre'), sp('organiz(?:e|es|ed|ing|ation|ations|er|ers)', 'organise'), sp('recogniz(?:e|es|ed|ing)', 'recognise'),
  sp('travel(?:ed|ing|ers?)', 'travelled, travelling'), sp('cancel(?:ed|ing)', 'cancelled'), sp('honors?', 'honour'), sp('neighbors?', 'neighbour'),
  sp('behaviors?', 'behaviour'), sp('theaters?', 'theatre'), sp('analyz(?:e|es|ed|ing)', 'analyse'), sp('jewelry', 'jewellery'), sp('enrollment', 'enrolment'), sp('gray', 'grey')];

// `segments`: the pieces of text a reader sees, in order (text nodes, lines, JSON strings).
export function checkWording(segments, context = {}) {
  const findings = [];
  segments = segments.map(t => t.replace(/[’‘]/g, "'").replace(/[“”]/g, '"'));
  const joined = segments.join(' \u2029 ');            // \u2029 marks a break between pieces
  const flat = joined.replace(/\u2029/g, ' ');          // names can run across line breaks ("BATTLE" / "GLOBAL")
  const seen = new Set();
  const add = (f) => { const k = f.rule + f.message + f.text; if (!seen.has(k)) { seen.add(k); findings.push(f); } };

  for (const r of RULES) {
    r.re.lastIndex = 0;
    let m;
    const target = r.rule === 'W3' ? joined : flat;
    while ((m = r.re.exec(target))) {
      if (m[0].length === 0) { r.re.lastIndex++; continue; }
      add({ level: r.level, rule: r.rule, message: r.message, text: snippet(target, m.index, m[0].length) });
    }
  }
  let m;
  // Battle Cancer outside its allowed uses
  const bc = /\bbattle\s+cancer\b/gi;
  while ((m = bc.exec(flat))) {
    const at = m.index;
    const lines = publicFacts().brand.heritageLines.map(l => normLine(l).replace(/[.]$/, ''));
    // the sentence it sits in (joined keeps the breaks between pieces; it has the same length as flat)
    const sentenceAt = (() => { const a = Math.max(joined.lastIndexOf('.', at - 1), joined.lastIndexOf('\u2029', at - 1), joined.lastIndexOf('!', at - 1), joined.lastIndexOf('?', at - 1)) + 1; const rest = joined.slice(at); const e = rest.search(/[.!?\u2029]/); return joined.slice(a, e < 0 ? joined.length : at + e); })();
    const isLine = lines.includes(normLine(sentenceAt).replace(/[.]$/, ''));
    const pastEvent = (() => { const g = /\b[Bb](?:attle|ATTLE)\s+[Cc](?:ancer|ANCER)\s+\p{Lu}[\p{L}]+(?:\s+\p{Lu}[\p{L}]+)?\s+20(?:1\d|2[0-6])\b/gu; let x; while ((x = g.exec(flat))) if (x.index <= at && at < x.index + x[0].length) return true; return false; })();
    const covered = isLine || pastEvent;
    if (!covered) add({ level: 'error', rule: 'N4', message: 'The old name "Battle Cancer" is only allowed in the heritage lines and for events held before the rename (see BRAND-RULES N4).', text: snippet(flat, m.index, m[0].length) });
  }
  // Promo codes: "CODE: 25DG"
  const codeRe = /\b(?:promo\s*code|discount\s*code|voucher|code)\b\s*[:\-–]?\s*([A-Za-z0-9]*\d[A-Za-z0-9]*)\b/gi;
  while ((m = codeRe.exec(flat))) {
    if (!/^CODE: [A-Z0-9]+$/.test(m[0])) add({ level: 'error', rule: 'W13', message: `Write promo codes as "CODE: ${m[1].toUpperCase()}" (the word CODE, a colon, a space, the code in capitals).`, text: snippet(flat, m.index, m[0].length) });
  }
  // N1: the name is always in capitals
  const nm = /\bbattle\s+global\b/gi;
  while ((m = nm.exec(flat))) if (m[0] !== m[0].toUpperCase()) add({ level: 'error', rule: 'N1', message: 'Write the brand in capitals: BATTLE GLOBAL.', text: snippet(flat, m.index, m[0].length) });

  // Which events does this text talk about? (event names, city names, codes, or the spec's city)
  const events = publicFacts().events;
  let noVenue = flat;
  const venueRe = v => new RegExp(v.split(/[\s,()]+/).filter(Boolean).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s,()]+'), 'gi');
  for (const e of events) if (e.venue) for (const v of [e.venue, e.venue.replace(/\s*\(.*\)\s*/, '')]) noVenue = noVenue.replace(venueRe(v), m => ' '.repeat(m.length));
  const codesOf = e => [e.code, e.codeOnHold].filter(Boolean);
  const mentioned = events.filter(e => (context.city && context.city === e.city) ||
    new RegExp(`\\b${e.city.replace(/ /g, '\\s+')}\\b`, 'i').test(noVenue) || codesOf(e).some(c => new RegExp(`\\b${c}\\b`).test(noVenue)));
  // US assets: every event named is a US event, or the asset is marked for a US audience (BRAND-RULES X1, W1)
  const usAsset = context.audience === 'US' || (mentioned.length > 0 && mentioned.every(e => e.dateStyle === 'US'));

  // N7 city codes the agency has not confirmed
  for (const e of events) if (e.codeOnHold) {
    const r = new RegExp(`\\b${e.codeOnHold}\\b`, 'g'); let x;
    while ((x = r.exec(noVenue))) add({ level: 'hold', rule: 'N7', message: `${e.codeOnHold} is not a city code the agency has confirmed. Do not use it: ask the brand owner. (Confirmed codes: ${events.filter(v => v.code).map(v => v.code).join(', ')}.)`, text: snippet(noVenue, x.index, x[0].length) });
  }

  // X2 "TBC" and "TBA": say nothing instead
  const tbc = /\b(?:tbc|tba|to\s+be\s+(?:confirmed|announced))\b/gi;
  while ((m = tbc.exec(flat))) add({ level: 'error', rule: 'X2', message: 'When the site says TBC or TBA, say nothing about it. Do not write TBC.', text: snippet(flat, m.index, m[0].length) });

  // X1 format facts: teams of four, nine stations, three zones
  const NUM = '(\\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)';
  // (within one line or piece of text: a section number such as "02" above "THE STATIONS" is not a count)
  const fact = (re, ok, what) => { const r = new RegExp(re, 'gi'); let x; while ((x = r.exec(joined))) if (!ok.includes(x[1].toLowerCase())) add({ level: 'error', rule: 'X1', message: `${what} Check copy/public-facts.json.`, text: snippet(joined, x.index, x[0].length) }); };
  fact(`\\bteams?[ \\t]+of[ \\t]+${NUM}\\b`, ['four', '4'], 'Teams are teams of four.');
  fact(`\\b${NUM}[ \\t]+(?:[a-z]+[ \\t]+)?stations\\b(?![ \\t]+(?:in[ \\t]+(?:each|every)|per|a)[ \\t]+zone)`, ['nine', '9'], 'There are nine stations (three in each zone).');
  fact(`\\b${NUM}[ \\t]+zones\\b`, ['three', '3'], 'There are three zones: Endurance, Power and Burn.');

  // X1 venues: only the venue on the event's page
  const venues = (mentioned.length ? mentioned : []).map(e => (e.venue || '').toLowerCase()).filter(Boolean);
  const vr = /\b([\p{L}\p{N}&'’.-]+)\s+(arena|stadium|centre|center|hall|showground|showgrounds|pavilion|olympia|simmonscourt|exhibition|velodrome|dome|park|o2|excel|nec|rds|sec|grounds|campus|warehouse|studios?|club)\b/giu;
  const STOP = new Set(['at', 'the', 'in', 'a', 'an', 'our', 'your', 'to', 'of']);
  // the venues of the events named here are fine; another event's venue is not
  let venueText = flat;
  for (const e of events) if (e.venue && mentioned.includes(e)) for (const v of [e.venue, e.venue.replace(/\s*\(.*\)\s*/, '')]) venueText = venueText.replace(venueRe(v), x => ' '.repeat(x.length));
  for (const e of events) if (e.venue && !mentioned.includes(e)) for (const v of [e.venue, e.venue.replace(/\s*\(.*\)\s*/, '')]) venueText = venueText.replace(venueRe(v), x => { add({ level: 'hold', rule: 'X2', message: `${e.venue} is the venue of ${e.name}, which is not the event here.`, text: x }); return ' '.repeat(x.length); });
  while ((m = vr.exec(venueText))) {
    const prev = m[1].toLowerCase(), kw = m[2].toLowerCase();
    const ok = !STOP.has(prev) && venues.some(v => v.includes(prev + ' ' + kw) || v.includes(prev + ' ') && v.includes(kw));
    if (!ok) add({ level: 'hold', rule: 'X2', message: mentioned.length ? `This is not the venue of ${mentioned.map(e => e.name).join(', ')} in copy/public-facts.json. Never invent a venue: ask the brand owner.` : 'A venue with no event named. Name the event, and use only its venue from copy/public-facts.json.', text: snippet(flat, m.index, m[0].length) });
  }

  for (const h of venueText.matchAll(/\bhall\s+\d+\b/gi)) add({ level: 'hold', rule: 'X2', message: `"${h[0]}" is not part of a public venue named here. Never invent a venue detail.`, text: h[0] });

  // X2 sales claims only for events the site says are on sale
  const saleRe = /\b(?:register\s+(?:today|now|here)|registration\s+(?:is\s+)?(?:now\s+)?(?:open|live)|tickets?\s+(?:are\s+)?(?:now\s+)?(?:available|on\s+sale|live|out)|on\s+sale|(?:entr(?:y|ies)|bookings?|registrations?|sign[-\s]?ups?|places?)\s+(?:are\s+|is\s+)?(?:now\s+)?(?:open|live|available)|(?:register|enter|book|sign\s+up)(?=[ \t]*(?:$|\u2029|[.!\/|]))|book\s+(?:now|today|here|your\s+(?:team|place|spot|tickets?))|buy\s+(?:now|today|here|(?:your\s+)?tickets?)|get\s+(?:your\s+)?tickets?|grab\s+(?:your\s+)?(?:tickets?|place|spot)|(?:reserve|secure|claim)\s+(?:your\s+)?(?:team['’]?s?\s+)?(?:place|spot|tickets?)|sign\s+up\s+(?:now|today|here)|enter\s+(?:now|today|here)|link\s+in\s+bio)\b/gi;
  while ((m = saleRe.exec(joined))) {
    const notOnSale = mentioned.filter(e => !e.onSale);
    if (!mentioned.length) add({ level: 'hold', rule: 'X2', message: 'A sales call with no event named. Name the event (it must be on sale in copy/public-facts.json).', text: snippet(flat, m.index, m[0].length) });
    else if (notOnSale.length) add({ level: 'hold', rule: 'X2', message: `A sales call for ${notOnSale.map(e => e.name).join(', ')}, which battlewithus.com does not show as on sale. Ask the brand owner.`, text: snippet(flat, m.index, m[0].length) });
  }

  // Dates and times must be public facts, and belong to the event named
  // where each event is named, to tie a date to the nearest event name
  const marks = [];
  for (const e of events) {
    const r = new RegExp(`\\b(?:${[e.city.replace(/ /g, '\\s+'), ...codesOf(e)].join('|')})\\b`, 'gi'); let x;
    while ((x = r.exec(noVenue))) marks.push({ e, at: x.index });
  }
  const nearest = at => marks.length ? marks.reduce((a, b) => (Math.abs(b.at - at) < Math.abs(a.at - at) ? b : a)).e : (context.city ? events.find(e => e.city === context.city) : null);
  const monthYear = e => {
    if (e.date) return e.date.slice(0, 7);
    const mt = (e.dateText || '').match(/^(\w+)\s+(20\d\d)$/); return mt ? `${mt[2]}-${String(MONTHS[mt[1].toLowerCase().slice(0, 3)]).padStart(2, '0')}` : null;
  };
  const known = new Set(events.flatMap(e => e.date ? [e.date] : []));
  const describeDate = e => e.dateText ? `${e.dateText}${e.dateTextUS ? ', in US style ' + e.dateTextUS : ''}` : 'no public date yet';
  // the order of day and month: British everywhere, US style in US assets; never an all-number date in a US asset
  const orderWrong = d => usAsset
    ? (['dmy', 'dm'].includes(d.form) ? 'US assets write the month first: "April 11, 2027", "APRIL 11, 2027", "SUN / APR / 11TH / 2027".' : null)
    : (['mdy', 'md', 'numeric'].includes(d.form) ? 'Write dates the British way: "20 March 2027", "20 MARCH 2027", or "20.03.27" in a label. US style ("March 20, 2027") is only for US assets.' : null);
  // big dates are written in one order only: [weekday] day month year (British) or [weekday] month day year (US assets).
  // A weekday anywhere but first, or day and month the wrong way round, is an error (BRAND-RULES X1).
  {
    const WD = '(?:sun|mon|tue|wed|thu|fri|sat)[a-z]*\\.?', MO = '(?:jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\\.?', DY = '\\d{1,2}(?:st|nd|rd|th)?', YR = '20\\d\\d';
    const TOK = `(?:${WD}|${MO}|${DY}|${YR})`;
    const seqRe = new RegExp(`\\b${TOK}(?:[\\s,\\/]+${TOK}){2,3}\\b`, 'gi');
    const kind = w => new RegExp(`^${WD}$`, 'i').test(w) ? 'w' : new RegExp(`^${MO}$`, 'i').test(w) ? 'm' : /^\d{1,2}(?:st|nd|rd|th)?$/i.test(w) ? 'd' : 'y';
    let q;
    while ((q = seqRe.exec(flat))) {
      const ks = q[0].split(/[\s,\/]+/).filter(Boolean).map(kind).join('');
      if (!/[wm]/.test(ks)) continue;
      const good = usAsset ? /^w?md?y?$|^w?m?dy?$/.test(ks) && !/d.*m/.test(ks) : /^w?d?my?$/.test(ks) && !/m.*d/.test(ks);
      if (!good || /.w/.test(ks)) add({ level: 'error', rule: 'X1', message: usAsset ? 'Big dates in US assets are written weekday, month, day, year: "SUN / APR / 11TH / 2027".' : 'Big dates are written weekday, day, month, year: "SAT / 20TH / MAR / 2027".', text: q[0] });
    }
  }
  // facts go stale: after recheckAfter, every date and venue waits until the facts are checked again (BRAND-RULES X1)
  const stale = factsStale();
  if (stale) {
    for (const d of datesIn(flat)) if (!(d.form === 'y' && Number(d.iso) <= 2026)) add({ level: 'hold', rule: 'X1', message: stale, text: d.text });
    for (const e of events) if (e.venue) for (const v of [e.venue, e.venue.replace(/\s*\(.*\)\s*/, '')]) { const r = venueRe(v); let x; while ((x = r.exec(flat))) add({ level: 'hold', rule: 'X1', message: stale, text: x[0] }); }
  }
  for (const d of datesIn(flat)) {
    if (d.form === 'y' && Number(d.iso) <= 2026) {
      const past = /\b[Bb](?:attle|ATTLE)\s+[Cc](?:ancer|ANCER)\s+\p{Lu}[\p{L}]+(?:\s+\p{Lu}[\p{L}]+)?\s+$/u.test(flat.replace(/\s+/g, ' ').slice(Math.max(0, d.index - 40), d.index));
      if (!past) add({ level: 'hold', rule: 'X2', message: `"${d.text}": years before 2027 go only with past events ("Battle Cancer Glasgow 2026").`, text: d.text });
      continue;
    }
    if (usAsset && (d.form === 'numeric' || d.form === 'dots')) { add({ level: 'error', rule: 'X1', message: 'No all-number dates in US assets (they read differently either side of the Atlantic). Write the month as a word: "APRIL 11, 2027".', text: d.text }); continue; }
    if (d.form === 'dm' || d.form === 'md' || d.form === 'y') {
      const owner = nearest(d.index);
      const ok = owner && (d.form === 'y' ? (owner.date || owner.dateText || '').includes(d.iso) : !!owner.date && owner.date.slice(5) === d.iso);
      if (!ok) add({ level: 'hold', rule: 'X2', message: owner ? `"${d.text}" is not the public date of ${owner.name} (${describeDate(owner)}).` : `"${d.text}" with no event named. A date only goes with its own event.`, text: d.text });
      else if (orderWrong(d)) add({ level: 'error', rule: 'X1', message: orderWrong(d), text: d.text });
      continue;
    }
    if (d.form === 'my') {
      const owner = nearest(d.index);
      const okMy = owner ? (!owner.date && monthYear(owner) === d.iso) : false;
      if (!owner) add({ level: 'hold', rule: 'X2', message: `"${d.text}" with no event named. A date only goes with its own event.`, text: d.text });
      else if (!okMy) add({ level: 'hold', rule: 'X2', message: owner.date ? `${owner.name} has a full public date (${describeDate(owner)}). Use it, or say nothing.` : `"${d.text}" is not the public date of ${owner.name} (${describeDate(owner)}).`, text: d.text });
      continue;
    }
    const owner = nearest(d.index);
    if (owner && known.has(d.iso) && owner.date !== d.iso) { add({ level: 'hold', rule: 'X2', message: `Date "${d.text}" is next to ${owner.name}, but it is not that event's date (${describeDate(owner)}).`, text: d.text }); continue; }
    if (!known.has(d.iso)) add({ level: 'hold', rule: 'X2', message: `Date "${d.text}" is not a public fact in copy/public-facts.json. Never invent or guess a date: ask the brand owner.`, text: d.text });
    else if (!mentioned.length) add({ level: 'hold', rule: 'X2', message: `Date "${d.text}" with no event named. A date only goes with its own event.`, text: d.text });
    else if (orderWrong(d)) add({ level: 'error', rule: 'X1', message: orderWrong(d), text: d.text });
    else if (!weekdayOk(flat, d)) add({ level: 'error', rule: 'X1', message: `Wrong day of the week for ${d.iso}.`, text: snippet(flat, d.index, d.text.length) });
    else if (mentioned.length && !mentioned.some(e => e.date === d.iso)) add({ level: 'hold', rule: 'X2', message: `Date "${d.text}" belongs to ${events.filter(e => e.date === d.iso).map(e => e.name).join(', ')}, not to ${mentioned.map(e => e.name).join(', ')}.`, text: d.text });
  }
  const timeRe = /\b(?:[01]?\d|2[0-3]):[0-5]\d\b|\b(?:1[0-2]|0?[1-9])\s?(?:am|pm)\b/gi;
  while ((m = timeRe.exec(flat))) add({ level: 'hold', rule: 'X2', message: 'Times (doors, check-in, waves) are not public facts yet. Ask the brand owner.', text: snippet(flat, m.index, m[0].length) });

  // Sentences about money, charity, rules, statistics and claims need approval (W16, X3)
  const ok = clearedSentences();
  const heldRules = new Set(['W16', 'X3']);
  const holdMessage = (what, rule) => rule === 'X3'
    ? `A claim about ${what} that is not in copy/public-facts.json, copy/published-lines.txt or copy/approved-wording.txt. Use an approved line word for word, or send the exact sentence to the brand owner.`
    : `Wording about ${what} needs the brand owner's word-for-word approval (or must be a published line in copy/published-lines.txt).`;
  for (const seg of segments) {
    for (const sentence of seg.split(/(?<=[.!?])\s+/)) {
      const s = sentence.trim();
      if (!s) continue;
      for (const [re, what, rule] of HOLD_TRIGGERS) {
        if (re.test(s) && !ok.has(normLine(s))) {
          add({ level: 'hold', rule, message: holdMessage(what, rule), text: s.length > 140 ? s.slice(0, 137) + '...' : s });
          break;
        }
      }
    }
  }
  // Also on the assembled text, so a claim split across lines is still seen (published and approved lines removed first)
  if (!findings.some(f => heldRules.has(f.rule))) {
    let rest = ' ' + normLine(flat.replace(/\u2029/g, ' ')) + ' ';
    for (const c of [...ok].sort((a, b) => b.length - a.length)) if (c) rest = rest.split(c).join(' ');
    for (const [re, what, rule] of HOLD_TRIGGERS) {
      const x = rest.match(re);
      if (x) { add({ level: 'hold', rule, message: holdMessage(what, rule), text: rest.slice(Math.max(0, x.index - 40), x.index + 60).trim() }); break; }
    }
  }

  // W1 spelling: British everywhere, US spelling in US assets (a person decides: names of places and products keep their own spelling)
  for (const [re, want] of usAsset ? UK_SPELLINGS : US_SPELLINGS) {
    re.lastIndex = 0;
    let x;
    while ((x = re.exec(noVenue))) add({ level: 'warning', rule: 'W1', message: usAsset ? `"${x[0]}" is British spelling. US assets use US spelling (${want}).` : `"${x[0]}" is US spelling. Use British spelling (${want}); US spelling is only for US assets.`, text: snippet(noVenue, x.index, x[0].length) });
  }
  return findings;
}

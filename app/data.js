/* The made-up plan. Today is Thursday 7 January 2027. Paid until Saturday 30 January. Day 32 is 1 February. */
const END = 30, FIRST = 8, WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const when = (n) => { const d = new Date(2027, 0, n), f = n > 31; return { wd: WD[d.getDay()], d: d.getDate(), m: f ? 'Feb' : 'Jan', month: f ? 'February' : 'January' }; };
const short = (n) => { const t = when(n); return `${t.wd.slice(0, 3)} ${t.d} ${t.m}`; }, long = (n) => { const t = when(n); return `${t.wd} ${t.d} ${t.month}`; };
const NAME = { L: 'Lunch', D: 'Dinner' }, low = { L: 'lunch', D: 'dinner' };
const part = (x) => `<g class="part">${x}</g>`;
let copies = 0; /* each copy of a drawing gets its own ids, or a hidden plate hides the food on a visible one */
const dish = (lines, inline, parts) => { const raw = `<svg viewBox="-101 -101 202 202" aria-hidden="true">${plate(0, 0, 100, parts.map(part).join(''))}</svg>`; const tie = (t) => t.replace(/\d .*$/, (m) => m.replace(/ /g, '&nbsp;')).replace(' rice', '&nbsp;rice'); return { lines: lines.map(tie), inline: tie(inline), get art() { const c = ++copies; return raw.replace(/(id="|#)(i\d+)\b/g, `$1$2c${c}`); } }; };
const MENU = [
  { L: dish(['Rajma,', 'jeera rice'], 'rajma, jeera rice', [rice(28, 18, 1.12), rajma(-34, -24, 42), onion(-30, 52, .95), lime(38, -52, 1)]), D: dish(['Paneer bhurji,', '3 roti'], 'paneer bhurji, 3 roti', [rotis(30, 24, .98), bhurji(-34, -24, 42), onion(-32, 52, .95), lime(38, -56, 1)]) },
  { L: dish(['Chole,', '2 roti'], 'chole, 2 roti', [roti(34, 28, 44), chole(-32, -24, 44), onion(-32, 52, .95)]), D: dish(['Dal,', '3 roti'], 'dal, 3 roti', [rotis(30, 24, .98), dal(-34, -24, 42), lime(38, -56, 1)]) },
  { L: dish(['Dal,', 'jeera rice'], 'dal, jeera rice', [rice(28, 18, 1.12), dal(-34, -24, 42), lime(38, -52, 1)]), D: dish(['Rajma,', '3 roti'], 'rajma, 3 roti', [rotis(30, 24, .98), rajma(-34, -24, 42), onion(-32, 52, .95)]) },
];
const menu = (n, k) => MENU[(((n - FIRST) % 3) + 3) % 3][k];

/* The plan itself. A skipped meal becomes one meal credit for next month. Every screen, WhatsApp, the notification and the widget read these. */
const ID = (n, k) => n + k, PRICE = '₹4,800', NEXT = 'February';
let skips = [], stop = null, given = new Set();   // skipped meals, the day a hold starts, meals given away
const has = (n, k) => skips.some((s) => s.n === n && s.k === k), gave = (n, k) => given.has(ID(n, k));
const change = (list, off) => { skips = off ? [...skips, ...list.filter((s) => !has(s.n, s.k))] : skips.filter((s) => !list.some((x) => x.n === s.n && x.k === s.k)); };
const held = (n) => stop !== null && n >= stop && n <= END;
const credits = (c = skips.length) => `${c} meal credit${c === 1 ? '' : 's'}`;   // one meal, one credit, lunch or dinner
/* given, skipped, held or coming: the one answer to "what about this meal?" */
const fate = (n, k) => gave(n, k) ? 'given' : has(n, k) ? 'skipped' : held(n) ? 'held' : 'coming';

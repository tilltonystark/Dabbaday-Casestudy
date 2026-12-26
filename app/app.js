/* DabbaDay. One made-up customer, one plan, a few moments of two days. */
const q = new URLSearchParams(location.search), root = document.documentElement;
const MOMENTS = [['evening', 'Thu 8:12 pm, can skip', 7, '8:12'], ['closed', 'Thu 9:40 pm, too late', 7, '9:40'], ['cook', 'Fri, cooking', 8, '11:20'], ['way', 'Fri, on its way', 8, '12:40'], ['late', 'Fri, running late', 8, '1:05'], ['here', 'Fri, it’s here', 8, '1:05'], ['renew', 'Fri 29 Jan, plan nearly over', 29, '8:12']];
const st = { at: q.get('t') || 'evening', tab: q.get('tab') || 'meals', fresh: false, mode: 'offer', range: null, batch: [], seen: new Set(), said: {} };
const now = () => MOMENTS.find((m) => m[0] === st.at), today = () => now()[2];
const HOLIDAY = [23, 26];
const svg = (box, x, cls = '') => `<svg viewBox="${box}" class="${cls}" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${x}</svg>`;
const RING = svg('-101 -101 202 202', '<circle r="97" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 9.6"/>', 'ring');
const TICK = svg('-9 -9 18 18', '<path d="M-6 .5 L-2 4.500 L6 -4.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>');
const spot = (n, k, mini) => `<div class="spot ${mini ? 'mini' : ''} ${fate(n, k) === 'coming' ? '' : 'gone'}" data-spot="${ID(n, k)}">${RING}<div class="art">${menu(n, k).art}</div></div>`;
const own = (n) => n >= FIRST && n <= END;
const ahead = (n, k) => n > today() || (n === today() && (['cook', 'way', 'late'].includes(st.at) || (st.at === 'here' && k === 'D')));   // not eaten yet
const left = () => { let c = 0; for (let n = FIRST; n <= END; n++) for (const k of 'LD') { const f = fate(n, k); if (f === 'held' || (f === 'coming' && ahead(n, k))) c++; } return c; };
const canSkip = (n) => n > today() + (st.at === 'closed' ? 1 : 0);
const nextDay = () => today() + (st.at === 'closed' ? 2 : 1), nearEnd = () => today() >= END - 2;   // the first day that can still change; two days from the end
const backWords = () => stop > nextDay() ? 'Cancel the hold' : `Start again from ${when(nextDay()).wd}`;
const canGive = (n, k) => own(n) && !canSkip(n) && ahead(n, k) && !(n === today() && k === 'L' && st.at !== 'cook');   // until the food leaves the kitchen
const came = (n, k) => CAME[k][(n - 1) % 7];

/* ---------- MEALS ---------- */
/* ---------- ONE MINUTE TO UNDO. The button drains and counts down; when it is empty the change is final and the credit is in. ---------- */
let UNDO = (+q.get('undo') || 60) * 1000; const pend = new Map();
const drop = (key) => { clearTimeout(pend.get(key)?.timer); pend.delete(key); };
const minute = (key, done) => { drop(key); pend.set(key, { from: performance.now(), all: UNDO, timer: setTimeout(() => { pend.delete(key); done(); count(); }, UNDO) }); count(); };
const settleAll = () => [...pend.keys()].forEach(drop);
function count() {
  $$('[data-undo]').forEach((b) => {
    const p = pend.get(b.dataset.undo); b.classList.toggle('count', !!p); if (!p) return $$('.drain, time', b).forEach((x) => x.remove());
    const ms1 = Math.max(0, p.all - performance.now() + p.from), s = Math.ceil(ms1 / p.all * 60);   /* always reads as one minute, even when sped up for a demo */
    if (!$('time', b)) b.insertAdjacentHTML('beforeend', '<time></time>'); if (!$('.drain', b)) b.insertAdjacentHTML('afterbegin', '<i class="drain"></i>');
    $('time', b).textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('.drain', b).style.transform = `scaleX(${(ms1 / p.all).toFixed(3)})`;
  });
}
setInterval(() => pend.size && count(), 200);
const on = (n) => `${when(n).d} ${when(n).m}`, undoKey = (n, k) => (gave(n, k) ? 'g' : '') + ID(n, k), open1 = (n, k) => pend.has(undoKey(n, k));
const dishWords = (n, k) => ({ held: () => 'On hold', skipped: () => 'Skipped,<br>1 credit', given: () => 'Given to<br>someone', coming: () => menu(n, k).lines.join('<br>') })[fate(n, k)]();
const rowWords = (n, k) => `${NAME[k]}: ${({ held: () => 'on hold', skipped: () => 'skipped, 1 credit', given: () => 'given to someone', coming: () => menu(n, k).inline })[fate(n, k)]()}`;
/* what can still be done about a meal, and nothing that can't */
const act = (n, k) => ({ held: () => '', given: () => open1(n, k) ? 'took' : '', skipped: () => canSkip(n) ? 'skip' : '', coming: () => canSkip(n) ? 'skip' : canGive(n, k) ? 'give' : '' })[fate(n, k)]();
const verb = (n, k) => ({ took: 'Undo', give: 'Can’t eat it?', '': '' })[act(n, k)] ?? (has(n, k) ? (open1(n, k) ? 'Undo' : 'Add back') : 'Skip');
const button = (n, k, cls, d = act(n, k)) => `<button class="${cls} ${has(n, k) || gave(n, k) ? 'undo' : ''} ${d ? '' : 'none'}" data-do="${d}" data-n="${n}" data-k="${k}" data-undo="${undoKey(n, k)}" aria-label="${verb(n, k)}, ${NAME[k]}, ${when(n).wd}"><span class="swap">${verb(n, k)}</span></button>`;
const meal = (n, k) => `<article class="meal" data-meal="${ID(n, k)}">${spot(n, k)}<div class="info"><p class="b">${NAME[k]}</p><h2 class="dish"><span class="swap">${dishWords(n, k)}</span></h2>${button(n, k, 'soft')}</div></article>`;
const row = (n, k) => `<div class="line" data-row="${ID(n, k)}">${spot(n, k, true)}<span class="swap">${rowWords(n, k)}</span>${button(n, k, 'link')}</div>`;
const dayRows = (n, title) => n <= END ? ownRows(n, title) : n === END + 1 ? `<section class="section"><h2>${title || when(n).wd}</h2><div class="line plain"><span>Your ${NEXT} plan starts</span>${st.renewed ? '' : link('renew', 'Renew')}</div></section>` : '';
const ownRows = (n, title) => `<section class="section"><h2>${title || when(n).wd}</h2>${row(n, 'L')}${row(n, 'D')}</section>`;
const head = (over, link, title, fact) => `<header class="head"><div class="over"><span>${over}</span>${link}</div><h1>${title}</h1><p class="b fact">${fact}</p></header>`;
const SUPPORT = `<button class="support" data-do="help" aria-label="Help and feedback">${svg('0 0 28 28', '<g fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17 V13.500 A9 9 0 0 1 23 13.500 V17"/><rect x="3.500" y="14.500" width="5" height="7.500" rx="2.200"/><rect x="19.500" y="14.500" width="5" height="7.500" rx="2.200"/><path d="M22 22 C22 24.500 19.500 25 16 25"/></g>')}</button>`;
const link = (d, t) => `<button class="link" data-do="${d}">${t}</button>`;
const SCENE = {
  cook: () => r(0, 444, 390, 44, 0, 'var(--counter)') + stove(195, 386) + cooker(205, 386, 1.12, '#EDF2F3', '#EDF2F3', '#B4C1C6', '#C9743C'),
  way: () => carried(214, 250, 1.1, 2),
  late: () => r(0, 444, 390, 44, 0, 'var(--counter)') + dabba(195, 262, 1.02, 2),
  here: () => g(195, 338, 1.34, menu(8, 'L').art.replace(/<\/?svg[^>]*>/g, '')),
  none: () => '<circle cx="195" cy="338" r="112" fill="none" stroke="var(--accent)" stroke-width="3.500" stroke-linecap="round" stroke-dasharray=".1 11"/>',
};
const DAY = { cook: ['Lunch is cooking', 'By 1 pm'], way: ['Lunch is on its way', 'By 1 pm'], late: ['Lunch is late', 'Now by 1:40 pm. Sorry.'], here: ['Lunch is here', 'Came at 12:52'] };

/* The next few days. Once the hold starts there is one thing to say and one button. */
const ahead3 = (from, title) => { let x = ''; for (let n = from; n < from + 3 && !held(n); n++) x += dayRows(n, n === from ? title : ''); return x + (stop !== null && stop < from + 3 ? `<section class="section">${held(from - 1) ? '' : `<h2>On hold from ${long(stop)}</h2>`}<div class="stack" style="margin-top:12px"><button class="${held(from - 1) ? 'main' : 'calm'}" data-do="resume">${backWords()}</button></div></section>` : ''); };
function meals() {
  const d = today(), t = d + 1, el = $('#meals');
  if (DAY[st.at]) {
    const f = fate(d, 'L'), gone = f !== 'coming', [title, fact] = gone ? ['No lunch today', { skipped: () => `Skipped. 1 meal credit for ${NEXT}`, held: () => 'Your meals are on hold', given: () => 'It’s going to someone in need' }[f]()] : DAY[st.at];
    const side = gone ? (act(d, 'L') ? button(d, 'L', 'link') : '') : st.at === 'cook' ? `<button class="link" data-do="give" data-n="${d}" data-k="L">Can’t eat it?</button>` : st.at === 'here' ? link('rate', 'Share feedback') : '';
    el.innerHTML = head('Friday', SUPPORT, title, fact) + `<div class="scene">${svg('0 188 390 300', SCENE[gone ? 'none' : st.at]())}</div>`
      + (gone && !side ? '' : `<div class="dishline"><h2>${menu(d, 'L').lines.join(' ')}</h2>${side}</div>`) + (st.at === 'late' && !gone ? `<div class="section" style="margin-top:8px"><button class="main" data-do="call">Call us</button></div>` : '')
      + `<section class="section"><h2>Tonight</h2>${row(d, 'D')}</section>` + (stop === null ? dayRows(t, 'Tomorrow') : ahead3(t, 'Tomorrow'));
    return count();
  }
  const f = fate(d, 'D'), over = st.fresh ? 'Your first lunch is tomorrow' : f === 'given' ? 'Your dinner went to someone' : own(d) && f !== 'coming' ? 'No dinner tonight' : `Dinner came at ${came(d, 'D')}`;
  el.innerHTML = head(over, SUPPORT, 'Tomorrow', held(t) ? 'Your meals are on hold' : canSkip(t) ? 'Skip by 9 pm' : 'Too late to skip') + `<div class="table">${meal(t, 'L')}${meal(t, 'D')}</div>` + ahead3(t + 1); count();
}
/* Change only the words that changed. The page never redraws under a finger. */
function refresh() {
  $$('[data-meal], [data-row]').forEach((el) => {
    const id = el.dataset.meal || el.dataset.row, n = parseInt(id), k = id.slice(-1), b = $('button', el), v = verb(n, k);
    swap($('.swap', el), el.dataset.meal ? dishWords(n, k) : rowWords(n, k)); if (b) { swap($('.swap', b), v); b.dataset.do = b.dataset.do === 'skipquiet' && act(n, k) === 'skip' ? 'skipquiet' : act(n, k); b.dataset.undo = undoKey(n, k); b.classList.toggle('none', !v); b.classList.toggle('undo', has(n, k) || gave(n, k)); b.setAttribute('aria-label', `${v}, ${NAME[k]}, ${when(n).wd}`); }
  }); count();
}

/* ---------- SKIP: the one big moment ---------- */
const flights = {}; let hush;
const planIcon = () => $('[data-tab="plan"] .icon');
const dot = () => { const fresh = skips.filter((s) => !st.seen.has(ID(s.n, s.k))).length, d = $('.dot'); if (fresh) d.textContent = `+${fresh}`; d.classList.toggle('on', st.tab !== 'plan' && !!fresh); };
function skip(n, k, quiet) {
  const id = ID(n, k), off = !has(n, k); change([{ n, k }], off); off ? minute(id, () => credited(1)) : drop(id); $('#strip').classList.remove('on');
  if (quiet) { $(`#sheet [data-spot="${id}"]`)?.classList.toggle('gone', off); refresh(); plan(); meals(); return; }
  refresh(); plan();
  const s = $(`#meals [data-spot="${id}"]`), landedAt = (where) => { delete flights[id]; if (where === 'home') { if (fate(n, k) === 'coming') s.classList.remove('gone'); } else bump(planIcon()); dot(); };
  if (off) s.classList.add('gone');
  if (flights[id]) { flights[id].reverse(); return; }
  flights[id] = fly(menu(n, k).art, s, planIcon(), { back: !off, done: landedAt });
}
/* the minute is over: the credit is in, and we say so once, wherever they are */
function credited(c) {
  refresh(); if (st.mode === 'done') { st.mode = 'offer'; st.batch = []; } plan(); if (out) return outsideDone();
  if (st.tab === 'meals' && !$('#sheet').classList.contains('on')) { strip(`${credits(c)} added`, `For your ${NEXT} plan`); quietly(4200); }
}
function strip(line, state) { clearTimeout(hush); const el = $('#strip'); el.innerHTML = `<div><p class="b">${line}</p><p class="state">${TICK}${state}</p></div>`; el.classList.add('on'); }
const quietly = (t) => { clearTimeout(hush); hush = setTimeout(() => $('#strip').classList.remove('on'), t); };

/* ---------- PLAN ---------- */
const arc = (k, cls) => { const s = k === 'D' ? 1 : 0; return `<svg class="arc" aria-hidden="true"><path class="${cls}" d="M0 -20 A20 20 0 0 ${s} 0 20"/></svg>`; };
const inRange = (n) => !stop && (st.mode === 'hold' || (!nearEnd() && ['offer', 'pick'].includes(st.mode))) && st.range && n >= Math.min(...st.range) && n <= Math.max(...st.range);
function cell(n) {
  const col = (n + 3) % 7, mine = own(n), t = when(n); let x = '';
  if (mine) ['L', 'D'].forEach((k) => { if (['skipped', 'held'].includes(fate(n, k))) x += arc(k, 'away'); else if (ahead(n, k) && fate(n, k) === 'coming') x += `<span class="half ${k}"></span>`; });
  const cls = [n < today() || !mine ? 'past' : '', n === today() ? 'now' : '', mine && (has(n, 'L') || has(n, 'D')) ? 'part' : ''].join(' ');
  return `<button class="day ${cls}" data-day="${n}" aria-label="${long(n)}"><span class="mark" data-col="${col}" hidden></span>${x}<b>${t.d}</b></button>`;
}
function marks() {
  const lo = st.range && Math.min(...st.range), hi = st.range && Math.max(...st.range);
  $$('#plan .day').forEach((d) => { const n = +d.dataset.day, m = $('.mark', d), c = +m.dataset.col, on = inRange(n); m.hidden = !on; m.className = `mark ${n === lo || c === 0 ? 'a' : ''} ${n === hi || c === 6 ? 'z' : ''}`; });
}
const mealsIn = (a, b) => { const o = []; for (let n = a; n <= b; n++) if (n <= END && canSkip(n)) ['L', 'D'].forEach((k) => has(n, k) || o.push({ n, k })); return o; };
const span = () => { const a = Math.min(...st.range), b = Math.max(...st.range); return { a, b, days: b - a + 1, list: mealsIn(a, b) }; };
const range = (a, b) => a === b ? long(a) : when(a).m === when(b).m ? `${when(a).wd.slice(0, 3)} ${when(a).d} to ${short(b)}` : `${short(a)} to ${short(b)}`, days = (n) => n === 1 ? 'this day' : `these ${n} days`;
/* a day is one circle: the left half is lunch, the right half is dinner. Skip one and only that half empties. */
const HALF = (d, c) => svg('-13 -13 26 26', `<path d="${d}" class="${c}"/>`);
const KEY = () => `<p class="key q s"><span>${HALF('M0 -10 A10 10 0 0 0 0 10 Z', 'fill')}Lunch</span><span>${HALF('M0 -10 A10 10 0 0 1 0 10 Z', 'fill')}Dinner</span><span>${HALF('M0 -10 A10 10 0 0 0 0 10', 'away')}${stop ? 'On hold' : 'Skipped'}</span></p>`;
const CREDIT = () => { const n = skips.length - (st.mode === 'done' ? st.batch.length : 0); return n ? `<div class="credit"><span class="n">+${n}</span><span><span class="b">${credits(n)}</span><br><span class="q">Added to your ${NEXT} plan</span></span></div>` : ''; };   // a trip joins the count once its minute is over
function plan() {
  if (st.mode === 'offer') st.range = mealsIn(...HOLIDAY).length ? [...HOLIDAY] : null;
  let c = ''; for (let i = 0; i < 4; i++) c += '<span></span>'; for (let n = 1; n <= 31; n++) c += cell(n);
  const el = $('#plan'), y = el.scrollTop, was = +($('.credit .n', el)?.textContent || 0);
  el.innerHTML = head('Lunch and dinner', link('manage', 'Manage plan'), `${left()} meals left`, stop ? `On hold from ${long(stop)}` : `Until ${long(END)}`) + `<div class="week q s" aria-hidden="true">${[...'MTWTFSS'].map((d) => `<span>${d}</span>`).join('')}</div><div class="days ${['pick', 'hold'].includes(st.mode) ? 'picking' : ''}">${c}</div>${KEY()}${CREDIT()}<section class="asks" id="asks">${asks()}</section>`;
  el.scrollTop = y; marks(); count(); if (skips.length > was && !el.hidden && $('.credit .n', el)) bump($('.credit .n', el), 1.3);
  /* if the page got shorter, glide to the new place instead of snapping */
  const d = y - el.scrollTop; if (d > 1 && !calm.matches) [...el.children].forEach((x) => x.animate([{ transform: `translateY(${-d}px)` }, { transform: 'none' }], { duration: ms('arrive'), easing: val('ease-arrive') }));
}
const ask = (h, p, ...b) => `<h2>${h}</h2><p class="q">${p}</p><div class="stack" style="margin-top:16px">${b.join('')}</div>`, big = (d, t, x = '') => `<button class="main" data-do="${d}" ${x}>${t}</button>`, soft = (d, t) => `<button class="calm" data-do="${d}">${t}</button>`, plain = (d, t) => `<button class="quietly" data-do="${d}"><span class="link">${t}</span></button>`;
const dates = (a, b) => a === b ? on(a) : when(a).m === when(b).m ? `${when(a).d} to ${on(b)}` : `${on(a)} to ${on(b)}`;
const toFeb = (n) => `${credits(n)} for ${NEXT}`;
function asks() {
  const stack = (...b) => `<div class="stack" style="margin-top:16px">${b.join('')}</div>`;
  if (stop) return `<h2>${stop > nextDay() ? `The hold starts on ${when(stop).wd}` : 'Your meals are waiting'}</h2><p class="q">Nothing is lost</p>${stack((stop > nextDay() ? soft : big)('resume', backWords()))}`;
  if (st.mode === 'back') return `<h2>${st.back}</h2><p class="q">${skips.length ? `You have ${toFeb(skips.length)}` : 'Food comes as usual'}</p>${stack(soft('pick', 'Pick days to skip'))}`;
  if (st.mode === 'hold') return ask(`Hold from ${range(st.range[0], st.range[0])}?`, st.at === 'closed' ? `It’s past 9 pm, so ${when(today() + 1).wd}’s food still comes. Tap another day to change it.` : 'No meals until you start again. Tap another day to change it.', big('stop', 'Put on hold'), soft('offer', 'Never mind'));
  if (nearEnd()) return st.renewed ? `<h2>Paid ${PRICE}</h2><p class="q">Your ${NEXT} plan starts on ${long(END + 1)}${skips.length ? `, with ${credits()}` : ''}</p>` : ask(`Renew for ${NEXT}?`, `${PRICE}, same food, same address${skips.length ? `. Your ${credits()} ${skips.length === 1 ? 'is' : 'are'} added on top.` : ''}`, big('renew', 'Renew'));
  if (st.mode === 'done') return `<h2>${st.batch.length} meals skipped</h2><p class="q">${toFeb(st.batch.length)}</p>${stack('<button class="calm" data-do="unbatch" data-undo="batch"><span class="swap">Undo</span></button>', plain('pick', 'Pick more days'))}`;
  if (st.mode === 'pick') { const s = st.range && span(), n = s?.list.length; if (!s) return ask('When are you away?', 'Tap a day, or drag across a few', soft('holdfrom', 'I don’t know when I’m back'), plain('offer', 'Never mind')); return ask(range(s.a, s.b), n ? toFeb(n) : 'No meals on these days', big('batch', `Skip ${days(s.days)}`, n ? '' : 'disabled'), soft('offer', 'Never mind')); }
  if (!st.range) return ask('Going somewhere?', 'Skip a few days in one go', soft('pick', 'Pick days'));
  const s = span(); return ask('Away for Republic Day?', `${range(s.a, s.b)}, ${s.list.length} meals`, soft('batch', `Skip ${dates(s.a, s.b)}`), plain('pick', 'Pick other days'));
}
/* On a short phone the question can open below the bar, so bring it into view. */
const showAsks = () => { const p = $('#plan'); if (p.scrollHeight > p.clientHeight + 4) p.scrollTo({ top: p.scrollHeight, behavior: calm.matches ? 'auto' : 'smooth' }); };
const setMode = (m, rg) => { st.mode = m; st.range = rg; plan(); if (m !== 'offer') showAsks(); };
function batch(list = span().list) { st.batch = list; change(list, true); minute('batch', () => credited(list.length)); st.mode = 'done'; plan(); meals(); }
function unbatch(list = st.batch) { drop('batch'); change(list, false); st.batch = []; st.mode = 'offer'; plan(); meals(); }
/* On hold: nothing comes until they start again. Days that passed while on hold become credits, like any skip. */
function hold(from) { stop = from; st.mode = 'offer'; plan(); meals(); }
function resume() { st.back = stop > nextDay() ? 'Your meals carry on' : `Meals start again on ${when(nextDay()).wd}`; st.mode = 'back'; if ($('#sheet').classList.contains('on')) shut(); const gone = []; for (let n = stop; n <= END && !canSkip(n); n++) ['L', 'D'].forEach((k) => gone.push({ n, k })); change(gone, true); stop = null; plan(); meals(); if (st.tab === 'meals' && !out) { strip(st.back, skips.length ? toFeb(skips.length) : 'Food comes as usual'); quietly(4200); } }

/* drag across days */
let anchor = null;
const dayAt = (e) => { const n = +document.elementFromPoint(e.clientX, e.clientY)?.closest('.day')?.dataset.day; return n && canSkip(n) && n <= END ? n : null; };
$('#plan').addEventListener('pointerdown', (e) => { if (!['pick', 'hold'].includes(st.mode)) return; const n = dayAt(e); if (!n || (st.mode === 'hold' && n > END)) return; e.preventDefault(); if (st.mode === 'hold') { st.range = [n, n]; return picked(); } if (st.range && st.range[0] === st.range[1] && n !== st.range[0]) { st.range = [st.range[0], n]; anchor = st.range[0]; } else { anchor = n; st.range = [n, n]; } picked(); });
$('#plan').addEventListener('pointermove', (e) => { if (anchor === null || !e.buttons) return; const n = dayAt(e); if (n && n !== st.range[1]) { st.range = [anchor, n]; picked(); } });
addEventListener('pointerup', () => { anchor = null; });
const picked = () => { marks(); $('#asks').innerHTML = asks(); };

/* ---------- SHEETS ---------- */
let back;
function sheet(html, name) { const s = $('#sheet'); back = document.activeElement; s.innerHTML = html + '<i class="home"></i>'; s.setAttribute('aria-label', name); s.style.transform = s.style.transitionTimingFunction = ''; s.classList.add('on'); $('#veil').classList.add('on'); $$('.tab, #tabs').forEach((x) => (x.inert = true)); s.focus({ preventScroll: true }); }
function shut() { const s = $('#sheet'); s.classList.remove('on', 'held'); s.style.transform = ''; $('#veil').classList.remove('on'); $$('.tab, #tabs').forEach((x) => (x.inert = false)); back?.isConnected && back.focus({ preventScroll: true }); }
{ let y0 = null, dy = 0, t0; const s = $('#sheet'), z = () => phone.getBoundingClientRect().width / phone.offsetWidth;
  s.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; y0 = e.clientY; t0 = e.timeStamp; dy = 0; s.classList.add('held'); s.setPointerCapture(e.pointerId); });
  s.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = (e.clientY - y0) / z(); s.style.transform = `translateY(${dy > 0 ? dy : dy / 6}px)`; });
  const up = (e) => { if (y0 === null) return; const v = dy / Math.max(1, e.timeStamp - t0); y0 = null; s.classList.remove('held'); s.offsetWidth; if (dy > 120 || (dy > 24 && v > .5)) { s.style.transitionTimingFunction = 'cubic-bezier(.3, .3, .6, 1)'; shut(); } else s.style.transform = ''; };
  s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up); }

/* After 9 pm. One sheet: the plain truth, then the thank-you, at once and in the same place. */
const HEART = (x, y, s, cls) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="heart ${cls}" d="M0 10 C-16 -1 -13 -14 -5 -13 C-2 -13 0 -10 0 -8 C0 -10 2 -13 5 -13 C13 -14 16 -1 0 10 Z" fill="#C7352B"/></g>`;
const GIVE = () => svg('0 0 390 220', street() + `<g class="food">${dabba(206, 84, .46, 2)}</g><g class="giver">${l('M-60 76 H98', '#A33A2A', 23)}${fist(188, 76, .46, { sleeve: '#A33A2A', cuff: '#E0A68A' })}</g>` + HEART(246, 48, 1.7, 'h1') + HEART(274, 24, .85, 'h2') + HEART(218, 26, .7, 'h3'));
const COST = (k) => `Your ${low[k]} is already being prepared, so there’s no credit. Can’t eat it? We’ll give it to someone in need.`;
function askGive(n, k) {
  sheet(`<h2 class="h"><span class="swap" id="gt">It’s too late<br>to skip</span></h2><p class="two"><span class="swap" id="gp">${COST(k)}</span></p><div class="pic give">${GIVE()}</div><div class="stack"><button class="main" data-do="gave" data-n="${n}" data-k="${k}"><span class="swap" id="g1">Give it away</span></button><button class="calm" data-do="shut" id="g2b" data-n="${n}" data-k="${k}" data-undo="g${ID(n, k)}"><span class="swap" id="g2">Keep my ${low[k]}</span></button></div>`, 'Too late to skip');
}
let carry = [];
const behind = (n, k) => { if (DAY[st.at] && k === 'L') meals(); else { $$(`#meals [data-spot="${ID(n, k)}"]`).forEach((s) => s.classList.toggle('gone', fate(n, k) !== 'coming')); refresh(); } };
/* The dabba is handed over, the arm goes home, they smile, and a heart comes up. */
function giveAway(n, k) {
  given.add(ID(n, k)); minute('g' + ID(n, k), () => { $('#sheet').classList.contains('on') && $('#g2b')?.dataset.do === 'took' && $('#g2b').classList.add('none'); refresh(); plan(); profile(); if (out) outsideDone(); });
  const soft1 = 'cubic-bezier(.45, 0, .2, 1)', go1 = (s, f, o) => $(s) && carry.push($(s).animate(f, { fill: 'both', ...(calm.matches ? { duration: 1 } : o) })); carry.forEach((a) => a.cancel()); carry = [];
  go1('.food', [{ transform: 'none' }, { transform: 'translate(20px, -9px)', offset: .45 }, { transform: 'translate(52px, 14px)' }], { duration: 640, easing: soft1 });
  go1('.giver', [{ transform: 'none' }, { transform: 'translate(20px, -9px)', offset: .3 }, { transform: 'translate(52px, 14px)', offset: .66 }, { transform: 'translate(-230px, -6px)' }], { duration: 970, easing: soft1 });
  go1('.arms', [{ transform: 'none' }, { transform: 'translate(-5px, -5px)' }], { duration: 420, delay: 180, easing: soft1 });
  go1('.glad', [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 640 }); go1('.plainface', [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 640 });
  [['.h1', 760], ['.h2', 900], ['.h3', 1010]].forEach(([s, delay]) => go1(s, [{ transform: 'translateY(26px) scale(0)', opacity: 0 }, { transform: 'translateY(-3px) scale(1.18)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 520, delay, easing: 'cubic-bezier(.23, 1, .32, 1)' }));
  swap($('#gt'), 'Thank you,<br>Sumit'); swap($('#gp'), `Your ${low[k]} won’t go to waste. It will go to someone who needs it.`); swap($('#g1'), 'Done'); swap($('#g2'), 'Undo');
  $('#sheet .main').dataset.do = 'shut'; $('#g2b').dataset.do = 'took'; behind(n, k); plan(); profile(); count();
}
function takeBack(n, k) {
  drop('g' + ID(n, k)); given.delete(ID(n, k)); count(); behind(n, k); plan(); profile(); if (!$('#sheet').classList.contains('on') || !$('#gt')) return;
  carry.forEach((a) => a.reverse()); swap($('#gt'), 'It’s too late<br>to skip'); swap($('#gp'), COST(k)); swap($('#g1'), 'Give it away'); swap($('#g2'), `Keep my ${low[k]}`); $('#sheet .main').dataset.do = 'gave'; $('#g2b').dataset.do = 'shut';
}
const CAME = { L: ['12:52', '12:51', '12:44', '12:55', '12:47', '12:50', '12:48'], D: ['7:49', '7:58', '7:46', '7:53', '7:51', '7:57', '7:52'] };
const record = { skipped: () => 'Skipped, 1 credit', held: () => 'On hold, not sent', given: () => 'Given to someone', coming: (n, k) => `Came at ${came(n, k)} pm` };
function daySheet(n) {
  const mini = (m, k, w) => `<div class="line"><div class="spot mini"><div class="art">${menu(m, k).art}</div></div><div class="words"><p class="b">${NAME[k]}</p><p class="q">${w}</p></div></div>`; let live = false;
  const rows = n < FIRST && st.fresh ? '' : ['L', 'D'].map((k) => {
    if (n < FIRST) return mini(n + 21, k, `Came at ${came(n, k)} pm`); if (!own(n)) return ''; if (!ahead(n, k)) return mini(n, k, record[fate(n, k)](n, k));
    live = live || canSkip(n); return `<div class="line" data-row="${ID(n, k)}">${spot(n, k, true)}<span class="swap">${rowWords(n, k)}</span>${button(n, k, 'soft', act(n, k) === 'skip' ? 'skipquiet' : act(n, k))}</div>`;
  }).join('');
  sheet(`<h2 class="d">${long(n)}</h2>${rows || `<p class="q">${n < FIRST ? 'Your plan starts on Friday 8 January.' : `Your ${NEXT} plan starts on this day.`}</p>`}${held(n) && rows ? `<div class="stack" style="margin-top:20px"><button class="calm" data-do="resume">${backWords()}</button></div>` : live ? `<p class="q told">Each meal you skip is 1 credit for ${NEXT}.</p>` : ''}`, long(n)); count();
}
const choice = (d, t) => `<button class="calm" data-do="${d}">${t}</button>`;
const rate = () => sheet(`<h2 class="h one">How was ${DAY[st.at] ? 'lunch' : 'dinner'}?</h2><div class="stack" style="margin-top:24px">${choice('good', 'Good')}${choice('meh', 'Not for me')}${choice('help', 'Something was wrong')}</div>`, 'Share feedback');
const said = (a, b, c = 'Done') => sheet(`<h2 class="h one">${a}</h2><p>${b}</p><div class="stack" style="margin-top:24px"><button class="main" data-do="shut">${c}</button></div>`, a);
const help = () => sheet(`<h2 class="h one">How can we help?</h2><p class="q">8 am to 10 pm, every day</p><div class="stack" style="margin-top:24px"><button class="main" data-do="chat">Message us on WhatsApp</button>${choice('call', 'Call us')}${choice('rate', 'Share food feedback')}</div>`, 'Help and feedback');

/* ---------- FRAME ---------- */
const PG = ['address', 'food', 'remind', 'given', 'helpPage'];
function tabs() { $('#tabs').innerHTML = [['meals', 'Meals'], ['plan', 'Plan'], ['profile', 'Profile']].map(([id, t]) => `<button data-tab="${id}" ${st.tab === id ? 'aria-current="page"' : ''}><span class="icon">${svg('-15 -15 30 30', ICON[t]('currentColor', 'var(--bar)'))}${id === 'plan' ? '<i class="dot"></i>' : ''}</span><span>${t}</span></button>`).join('') + '<i class="home"></i>'; }
function go(tab) { if (st.tab === 'plan' && tab !== 'plan' && st.mode === 'back') st.mode = 'offer'; st.tab = tab; $$('.tab').forEach((t) => (t.hidden = t.id !== tab)); $$('[data-tab]').forEach((b) => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); if (tab === 'plan') { st.seen = new Set(skips.map((s) => ID(s.n, s.k))); if (st.mode === 'done' && !st.batch.every((s) => has(s.n, s.k))) st.mode = 'offer'; plan(); } dot(); if (tab !== 'meals') $('#strip').classList.remove('on'); }
const PROFILE = () => [['Delivery address', `${SET.flat}, ${SET.area}`], ['Food choices', `${SET.food}, ${SET.spice.toLowerCase()}`], ['Evening menu', SET.wa ? `WhatsApp at ${SET.hour} pm` : SET.app ? `Notification at ${SET.hour} pm` : 'Off'], ['Meals given away', ''], ['Help', 'Call or chat, 8 am to 10 pm']];
const profile = () => { $('#profile').innerHTML = head(st.fresh ? 'Welcome to DabbaDay' : 'With DabbaDay since November', '', 'Sumit', '<span class="q" style="font:var(--body)">Two tiffins a day, vegetarian</span>') + `<div class="rows">${PROFILE().map(([a, b], i) => `<button data-do="page" data-k="${PG[i]}"><span><span class="b">${a}</span><br><span class="q">${b || `${(st.fresh ? 0 : 2) + given.size} so far`}</span></span><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M1.500 1.500 L8 8 L1.500 14.500" fill="none" stroke="var(--quiet)" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}</div>`; };
const status = () => { $('#status').innerHTML = bars(now()[3]); };
const bars = (t) => `<span>${t}</span><svg width="50" height="24" viewBox="0 0 50 24" fill="currentColor" aria-hidden="true"><rect x="0" y="13" width="3" height="4" rx="1"/><rect x="4.500" y="10.500" width="3" height="6.500" rx="1"/><rect x="9" y="7.500" width="3" height="9.500" rx="1"/><rect x="28" y="6.500" width="19" height="11" rx="3.500"/><rect x="48" y="10" width="2" height="4" rx="1"/></svg>`;
/* The control list can jump back in time. Things that hadn't happened yet are taken back. */
function rewind(id) { st.mode = 'offer'; st.batch = []; settleAll(); if (id === 'evening') given = new Set(); }
function moment(id) {
  shut(); closePages(); if (out && out !== 'home') leave(true); $('#strip').classList.remove('on'); rewind(id); st.at = id;
  status(); meals(); profile(); plan(); go('meals'); $('#meals').scrollTop = 0; if (out === 'home') outside('home', true); controls();
}
function controls() {
  const b = (d, v, t, on) => `<button data-set="${d}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
  $('#demo').innerHTML = `<h3>Moment</h3>${MOMENTS.map((m) => b('at', m[0], m[1], st.at === m[0])).join('')}<h3>Outside the app</h3>${b('out', 'hello', 'First time', out === 'hello')}${b('out', 'wa', 'WhatsApp, 8 pm', out === 'wa')}${b('out', 'lock', 'Notification, 8:40 pm', out === 'lock')}${b('out', 'home', 'Widget', out === 'home')}<h3>Look</h3>${b('theme', 'light', 'Light', root.dataset.theme !== 'dark')}${b('theme', 'dark', 'Dark', root.dataset.theme === 'dark')}<h3>Type</h3>${b('type', 'serif', 'Newsreader', root.dataset.type !== 'sf')}${b('type', 'sf', 'SF Pro', root.dataset.type === 'sf')}<h3>Time to undo</h3>${b('undo', '60', '1 minute', UNDO === 6e4)}${b('undo', '5', 'Sped up, for a quick look', UNDO === 5e3)}<h3></h3><button data-set="again">Start again</button>`;
}
const DO = {
  skip: (n, k) => skip(n, k), skipquiet: (n, k) => skip(n, k, true),
  give: (n, k) => askGive(n, k), gave: giveAway, took: takeBack, shut: () => { shut(); profile(); },
  batch: () => batch(), unbatch: () => unbatch(), pick: () => setMode('pick', null), offer: () => setMode('offer', null),
  page: (n, k) => PAGES[k](), manage: () => PAGES.manage(), renew: () => PAGES.renew(), stop: () => { if (canSkip(st.range[0])) return hold(st.range[0]); const n = nextDay(); st.range = [n, n]; picked(); }, holdfrom: () => { const n = nextDay(); $$('#pages > :not(:last-child)').forEach((p) => p.remove()); closePage(); go('plan'); setMode('hold', [n, n]); }, resume,
  rate, good: () => said('Glad to hear it', 'We’ll tell the kitchen.'), meh: () => said('Thanks for saying', 'Next time this dish is on the menu, we’ll ask you first.'), help, sorry: () => said('Sorry about that', 'We’re looking into it, and will message you in a few minutes.'),
};
/* A second tap on the same spot within 300 ms is a slip of the finger, not a new choice. */
let slip = { t: -1e4, x: 0, y: 0 };
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (e.target.id === 'veil') return shut(); if (!b) return; const d = b.dataset;
  if (e.detail) { const twice = e.timeStamp - slip.t < 300 && Math.hypot(e.clientX - slip.x, e.clientY - slip.y) < 24; if (twice) return; slip = { t: e.timeStamp, x: e.clientX, y: e.clientY }; }
  if (d.tab) { if (st.tab === d.tab) $('#' + d.tab).scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); else go(d.tab); }
  else if (d.day) { if (!['pick', 'hold'].includes(st.mode)) daySheet(+d.day); }
  else if (d.set) { if (d.set === 'at') return moment(d.v); if (d.set === 'out') return outside(d.v); if (d.set === 'again') { stop = null; st.renewed = st.fresh = false; leave(true); out = null; skips = []; given = new Set(); st.seen = new Set(); st.nudged = null; st.said = {}; return moment('evening'); } if (d.set === 'undo') UNDO = d.v * 1000; else if (d.v) root.dataset[d.set] = d.v; else delete root.dataset[d.set]; bar(); controls(); }
  else if (d.do) DO[d.do]?.(+d.n, d.k, b);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#sheet').classList.contains('on') ? shut() : closePage(); });
const bar = () => { $('meta[name="theme-color"]').content = val('page'); };
if (q.get('theme')) root.dataset.theme = q.get('theme'); else if (matchMedia('(prefers-color-scheme: dark)').matches) root.dataset.theme = 'dark'; if (q.get('type')) root.dataset.type = q.get('type');
st.range = [...HOLIDAY]; Object.assign(DO, MORE); bar(); tabs(); const first = st.tab; moment(st.at); go(first); if (q.get('o')) outside(q.get('o'), true);

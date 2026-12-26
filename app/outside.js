/* WhatsApp, the lock screen, the widget and the first time. All read the same plan as the app, so they can't disagree with it. */
let out = null, camefrom = null;
const APPICON = () => svg('0 0 100 100', r(0, 0, 100, 100, 0, '#CBD6B4') + dabba(50, 26, .3, 2));
const tomorrow = () => today() + 1, dayName = () => when(tomorrow()).wd;
const clip = (n) => { const pic = (m, x, c) => `<g transform="translate(${x} 84) scale(.66)"><g class="${c}">${m.art.replace(/<\/?svg[^>]*>/g, '')}</g></g>`; return `<div class="clip table" style="padding:0">${svg('0 0 296 168', pic(menu(n, 'L'), 78, 'one') + pic(menu(n, 'D'), 218, 'two'))}</div>`; };
const bubble = (t, b = '') => `<div class="bubble fresh"><p class="txt">${t}</p><time>${now()[3]} pm</time>${b}</div>`;
/* WhatsApp. The buttons are quick replies, so the whole skip happens in the chat. st.said remembers what was tapped here. */
const mine = (t) => `<div class="bubble me fresh"><p class="txt">${t}</p><time>${now()[3]} pm</time></div>`, qr = (d, n, k, t) => `<button data-do="${d}" data-n="${n}" data-k="${k}">${t}</button>`;
const log = () => { const n = tomorrow(), on1 = `on ${dayName()}`; return ['L', 'D'].map((k) => { const s = st.said[k];
  if (has(n, k)) return (s === 'skip' ? mine(`Skip ${low[k]}`) : '') + bubble(`Done, no ${low[k]} ${on1}.<br><b>1 meal credit</b> added to your ${NEXT} plan.`, canSkip(n) ? qr('waundo', n, k, 'Undo') : '');
  if (gave(n, k)) return (s ? mine('Give it away') : '') + bubble(`Thank you ❤️<br>Your ${low[k]} will go to someone who needs it.`);
  if (s === 'late') return mine(`Skip ${low[k]}`) + bubble(`Your ${low[k]} is already being prepared, so it’s too late for a credit. Can’t eat it? We’ll give it to someone in need.`, qr('wagive', n, k, 'Give it away') + qr('wakeep', n, k, `Keep my ${low[k]}`));
  if (s === 'back' || s === 'keep') return mine(s === 'back' ? 'Undo' : `Keep my ${low[k]}`) + bubble(`${NAME[k]} is coming ${on1}.`); return ''; }).join(''); };
/* new messages push the old ones up, without a jump */
function rechat() { const all = $$('#outside .chat > .bubble'), was = all.map((x) => x.getBoundingClientRect().top), z = phone.getBoundingClientRect().width / phone.offsetWidth; $('#outside .log').innerHTML = log(); $('#outside .chat').scrollTo(0, 9999); if (!calm.matches) all.forEach((x, i) => { const d = (was[i] - x.getBoundingClientRect().top) / z; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: ms('arrive'), easing: val('ease-arrive') }); }); }
const OUT = {
  wa: () => { const n = tomorrow(), L = menu(n, 'L'), D = menu(n, 'D'), late = st.at === 'closed';
    return `<div class="status">${bars(late ? '9:40' : '8:02')}</div><div class="top"><div class="icon2">${APPICON()}</div><div><b>DabbaDay</b><span>Tomorrow’s food, 8 pm</span></div></div><div class="chat">${held(n) ? `<div class="bubble"><p class="txt">Your meals are on hold from ${long(stop)}. No menu till you start again.</p><time>8:00 pm</time><button data-do="waplan">See my plan</button></div>` : `<div class="bubble">${clip(n)}<p class="txt"><b>Tomorrow, ${when(n).wd} ${when(n).d} ${when(n).month}</b><br>Lunch: ${L.inline}<br>Dinner: ${D.inline}<br><br>Not eating one? Skip it by 9 pm.</p><time>8:00 pm</time><button data-do="wago" data-n="${n}" data-k="L">Skip lunch</button><button data-do="wago" data-n="${n}" data-k="D">Skip dinner</button></div>`}<div class="log">${log()}</div></div>`; },
  lock: () => { const k = ['L', 'D'].filter((x) => fate(8, x) === 'coming'), dishes = { L: 'Rajma for lunch', D: 'paneer bhurji for dinner' }, t = k.length === 2 ? ['Eating both tomorrow?', `${dishes.L}, ${dishes.D}.`] : [`Eating ${low[k[0]]} tomorrow?`, `${cap(menu(8, k[0] || 'L').inline)}.`];
    return `<div class="clock">Thursday 7 January<b>8:40</b></div>${k.length ? `<div class="note2"><button class="card" id="note" data-do="enter" data-k="lock"><span class="appicon">${APPICON()}</span><span><span class="swap" id="notetext"><b>${t[0]}</b><br>${t[1]} Skip by 9 pm.</span></span></button><div class="acts ${k.length === 1 ? 'one' : ''}" id="acts" hidden>${LOCKACTS()}</div></div>` : ''}<p class="hint">${k.length ? 'Hold the notification to skip from here' : 'Nothing is coming tomorrow, so we stay quiet'}</p>`; },
  home: () => `<div class="status">${bars(now()[3])}</div>${widget()}<div class="grid">${'<i></i>'.repeat(5)}<button data-do="enter" data-k="home" aria-label="DabbaDay">${APPICON()}</button>${'<i></i>'.repeat(6)}</div><div class="dock">${'<i></i>'.repeat(4)}</div>`,
  hello: () => step(),
};
const LOCKACTS = () => ['L', 'D'].filter((x) => fate(8, x) === 'coming').map((x) => `<button data-do="nskip" data-n="8" data-k="${x}">Skip ${low[x]}</button>`).join('');
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const UNDOACT = (n, k) => `<button data-do="nundo" data-n="${n}" data-k="${k}" data-undo="${ID(n, k)}"><span class="swap">Undo</span></button>`;
function widget() {
  const n = tomorrow(), can = canSkip(n);
  /* food already on its way comes first, even when a hold starts tomorrow */
  if (DAY[st.at] && fate(8, 'L') === 'coming') { const [a, b] = DAY[st.at]; return `<div class="widget now" data-do="enter"><div>${st.at === 'here' ? `<span class="done">${TICK}</span>` : ''}<b>${a}</b><br><span class="q">${b.replace(' Sorry.', '')}</span></div><div class="scene">${svg('72 188 246 300', SCENE[st.at]())}</div></div>`; }
  if (held(n)) return `<div class="widget solo"><div><b>Your meals are on hold</b><br><span class="q"><span class="swap told">${stop > nextDay() ? 'Nothing is lost' : `You can start from ${when(nextDay()).wd}`}</span></span></div><button class="wskip" data-do="wresume"><span class="swap">Start again</span></button></div>`;
  if (n > END) return `<div class="widget solo"><b>${st.renewed ? `Your ${NEXT} plan starts tomorrow` : 'Your plan ends today'}</b></div>`;
  return `<div class="widget"><p><b>${when(n).wd}</b> <span class="q"><span class="swap told">${can ? 'Skip by 9 pm' : ''}</span></span></p>${['L', 'D'].map((k) => `<div class="wrow" data-row2="${ID(n, k)}">${spot(n, k, true)}<span class="swap">${wide(n, k)}</span>${can && !gave(n, k) ? `<button class="wskip ${has(n, k) ? 'undo' : ''}" data-do="wskip" data-n="${n}" data-k="${k}" data-undo="${ID(n, k)}" aria-label="${verb(n, k)}, ${NAME[k]}"><span class="swap">${verb(n, k)}</span></button>` : ''}</div>`).join('')}</div>`;
}
const wide = (n, k) => ({ skipped: () => `${NAME[k]} skipped, 1 credit`, given: () => `${NAME[k]} given to someone`, held: () => 'On hold', coming: () => cap(menu(n, k).inline) })[fate(n, k)]();
const redraw = () => ['L', 'D'].forEach((x) => { const n = tomorrow(), w = $(`[data-row2="${ID(n, x)}"]`), b = $('.wskip', w || document.createElement('i')); if (!w) return; $('.spot', w).classList.toggle('gone', fate(n, x) !== 'coming'); swap($('.swap', w), wide(n, x)); if (b) { swap($('.swap', b), verb(n, x)); b.classList.toggle('undo', has(n, x)); } });
/* the minute is over: whatever is on screen says so */
function outsideDone() { if (out === 'home') redraw(); if (out === 'lock' && st.nudged && $('#notetext')) { swap($('#notetext'), `<b>1 meal credit added</b><br>For your ${NEXT} plan`); $('#acts').innerHTML = LOCKACTS(); $('#acts').hidden = true; } count(); }
function outside(name, quick) {
  shut(); closePages(); if (name !== out) st.said = {}; const el = $('#outside'), was = out; out = name; if (name === 'hello') ob = { i: 0, done: false }; if (['wa', 'lock'].includes(name) && st.at !== 'evening' && !(name === 'wa' && st.at === 'closed') && !camefrom) { rewind('evening'); st.at = 'evening'; status(); meals(); profile(); }
  el.className = `outside ${name === 'home' ? 'homes' : name}`; el.innerHTML = OUT[name]() + '<i class="home"></i>'; el.hidden = false; el.getAnimations().forEach((a) => a.cancel()); $('.chat', el)?.scrollTo(0, 9999);
  if (!quick && !was && !calm.matches) el.animate([{ transform: 'translateX(-100%)' }, { transform: 'none' }], { duration: ms('arrive'), easing: val('ease-arrive') }); camefrom = null; controls(); count();
}
function leave(quick) { const el = $('#outside'); if (el.hidden) return; out = null; if (quick || calm.matches) { el.hidden = true; return; } el.animate([{ transform: 'none' }, { transform: 'translateX(-100%)' }], { duration: ms('arrive'), easing: val('ease-arrive'), fill: 'forwards' }).onfinish = (e) => { el.hidden = true; e.target.cancel(); }; }
function enter(from, tab = 'meals') { $('#fly').replaceChildren(); $('#fly').style.zIndex = ''; meals(); profile(); go(tab); leave(); camefrom = from; status(); if (from !== 'home') $('#status > span').outerHTML = `<button class="from" data-do="return">‹ ${from === 'wa' ? 'WhatsApp' : 'Lock screen'}</button>`; controls(); }

/* first time: three short steps, and the last one lets you try the thing that matters */
let ob = { i: 0, done: false };
const LOST = `Skip any meal by 9 pm the day before.<br>`;
const OB = [
  () => ['What should we cook?', `<h2 class="sub">I eat</h2>${pickList('food', ['Vegetarian', 'Eggs too', 'Everything'])}<h2 class="sub">Spice</h2>${pickList('spice', ['Mild', 'Medium', 'Hot'])}`, 'Next'],
  () => ['Where should it come?', `<div class="fields">${field('flat', 'Flat or PG')}${field('area', 'Area')}</div><p class="note">Lunch by 1 pm, dinner by 8 pm.</p>`, 'Next'],
  () => ['Can’t eat one?<br>Skip it', `<div class="table"><div class="meal"><div class="spot" data-spot="ob">${RING}<div class="art">${menu(8, 'D').art}</div></div><div class="info"><p class="b">Dinner</p><h2 class="dish"><span class="swap">Paneer bhurji,<br>3 roti</span></h2><button class="soft" data-do="try"><span class="swap">Skip</span></button></div></div></div><p class="q bigdate">Added to next month</p><p class="h"><span class="roll big" id="obroll"><span><i>0 meal credits</i><i>1 meal credit</i></span></span></p><p style="margin-top:8px"><span class="swap" id="obp">${LOST}Try it. Tap Skip.</span></p>`, 'Next'],
  () => ['Tomorrow’s food,<br>every evening at 8', `<div class="full">${clip(8)}</div><p class="lead">So you know what’s coming, while you can still skip it.</p>`, 'Send it on WhatsApp', 'Only in the app'],
];
const step = () => { const [t, b, go, or] = OB[ob.i](); return `<div class="status">${bars('6:30')}</div><section class="step"><button class="back" data-do="obback" aria-label="Back" ${ob.i ? '' : 'style="visibility:hidden"'}>${BACK}</button><span class="n q">${ob.i + 1} of 4</span><h1>${t}</h1>${b}<div class="foot"><button class="main" data-do="obnext" data-k="${or ? 'yes' : ''}">${go}</button>${or ? `<button class="calm" data-do="obnext" data-k="no">${or}</button>` : ''}</div></section>`; };
function turn(by) { $('#fly').replaceChildren(); obfly = null; const el = $('#outside'); ob.i += by; ob.done = false; const old = $('.step', el), hold = document.createElement('div'); hold.innerHTML = step(); const fresh = $('.step', hold); old.after(fresh); if (calm.matches) return old.remove(); const o = { duration: ms('arrive'), easing: val('ease-arrive'), fill: 'both' };
  old.animate([{ transform: 'none' }, { transform: `translateX(${-100 * by}%)` }], o).onfinish = () => old.remove(); fresh.animate([{ transform: `translateX(${100 * by}%)` }, { transform: 'none' }], o); }
let obfly;
function tryit() {
  ob.done = !ob.done; const s = $('[data-spot="ob"]'), b = $('[data-do="try"]'), m = $('.hello .meal'); if (ob.done) s.classList.add('gone'); b.classList.toggle('undo', ob.done); swap($('.swap', b), ob.done ? 'Undo' : 'Skip'); swap($('.dish .swap', m), ob.done ? 'Skipped,<br>1 credit' : 'Paneer bhurji,<br>3 roti');
  const land = (w) => { obfly = null; if (w === 'home') s.classList.remove('gone'); $('#obroll')?.classList.toggle('on', ob.done); swap($('#obp'), ob.done ? LOST + 'That was practice. Nothing changed.' : LOST + 'Try it. Tap Skip.'); };
  if (obfly) return obfly.reverse(); $('#fly').style.zIndex = 10; obfly = fly(menu(8, 'D').art, s, $('#obroll'), { back: !ob.done, done: land });
}
Object.assign(MORE, {
  enter: (n, k) => enter(k || 'home'), return: () => outside(camefrom === 'lock' ? 'lock' : 'wa'), waplan: () => enter('wa', 'plan'),
  wago: (n, k) => { if (fate(n, k) !== 'coming') return; if (canSkip(n)) { st.said[k] = 'skip'; change([{ n, k }], true); minute(ID(n, k), () => credited(1)); } else st.said[k] = 'late'; rechat(); },
  waundo: (n, k) => { st.said[k] = 'back'; drop(ID(n, k)); change([{ n, k }], false); rechat(); }, wagive: (n, k) => { given.add(ID(n, k)); rechat(); }, wakeep: (n, k) => { st.said[k] = 'keep'; rechat(); },
  obnext: (n, k) => { if (ob.i < 3) return turn(1); SET.wa = k === 'yes'; st.fresh = true; st.at = 'evening'; enter('home'); }, obback: () => turn(-1), try: tryit,
  wskip: (n, k) => { const off = !has(n, k); change([{ n, k }], off); off ? minute(ID(n, k), () => credited(1)) : drop(ID(n, k)); redraw(); count(); },
  wresume: () => { resume(); $('#outside .widget').outerHTML = widget(); },
  nskip: (n, k) => { st.nudged = { n, k }; change([st.nudged], true); minute(ID(n, k), () => credited(1)); swap($('#notetext'), `<b>${NAME[k]} skipped</b><br>1 meal credit for ${NEXT}`); $('#acts').innerHTML = UNDOACT(n, k); $('#acts').classList.add('one'); $('.hint').textContent = 'Tap to open the app'; count(); },
  nundo: (n, k) => { drop(ID(n, k)); change([{ n, k }], false); st.nudged = null; outside('lock', true); },
});
{ let t; document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#note')) return; t = setTimeout(() => { $('#acts').hidden = !$('#acts').children.length; $('#note').dataset.held = 1; }, 380); }); addEventListener('pointerup', () => clearTimeout(t)); document.addEventListener('click', (e) => { const n = e.target.closest('#note'); if (n?.dataset.held) { delete n.dataset.held; e.stopPropagation(); e.preventDefault(); } }, true); document.addEventListener('contextmenu', (e) => e.target.closest('#phone') && e.preventDefault()); }

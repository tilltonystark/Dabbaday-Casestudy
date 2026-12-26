/* Motion. Only position, size and see-through ever move. */
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const val = (n) => getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim(), ms = (n) => parseFloat(val(n));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const phone = $('#phone');
const place = (el) => { const b = phone.getBoundingClientRect(), z = b.width / phone.offsetWidth, q = el.getBoundingClientRect(); return { x: (q.left + q.width / 2 - b.left) / z, y: (q.top + q.height / 2 - b.top) / z, w: q.width / z }; };

/* A plate lifts, swings across in a curve and shrinks into the Plan tab. reverse() at any point brings it back the same way. */
function fly(art, from, to, { back = false, done } = {}) {
  const a = from.w ? from : place(from), b = to.w ? to : place(to), T = ms('moment'), dx = b.x - a.x, dy = b.y - a.y, end = Math.min(1, 24 / a.w);
  const x = document.createElement('div'); x.innerHTML = `<div><div>${art}</div></div>`; Object.assign(x.style, { left: a.x - a.w / 2 + 'px', top: a.y - a.w / 2 + 'px', width: a.w + 'px', height: a.w + 'px' }); $('#fly').append(x);
  const o = { duration: calm.matches ? 1 : T, fill: 'both' }, y = x.firstChild, s = y.firstChild;
  const moves = [
    x.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }], { ...o, easing: 'cubic-bezier(.5, 0, .3, 1)' }),
    y.animate([{ transform: 'translateY(0)', easing: 'cubic-bezier(.3, 0, .6, 1)' }, { transform: 'translateY(-12px)', offset: .2, easing: 'cubic-bezier(.5, 0, .5, 1)' }, { transform: `translateY(${dy}px)` }], o),
    s.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.05)', opacity: 1, offset: .18, easing: 'cubic-bezier(.45, 0, .55, 1)' }, { transform: `scale(${end * 1.15})`, opacity: 1, offset: .93 }, { transform: `scale(${end * .7})`, opacity: 0 }], o),
  ];
  if (back) moves.forEach((m) => m.reverse());
  const f = { reverse: () => moves.forEach((m) => m.reverse()) };
  moves[0].onfinish = () => { const home = moves[0].playbackRate < 0; done?.(home ? 'home' : 'plan'); x.remove(); };
  return f;
}
const bump = (el, by = 1.16) => calm.matches || el.animate([{ transform: 'scale(1)' }, { transform: `scale(${by})`, offset: .35 }, { transform: 'scale(1)' }], { duration: ms('arrive'), easing: val('ease-arrive') });

/* Words change by a short roll, not a fade through nothing. The last request always wins. */
function swap(el, html) {
  if (!el || (el._want ?? el.innerHTML) === html) return; el._want = html; el.getAnimations().forEach((a) => a.cancel());
  if (calm.matches) { el.innerHTML = html; return; }
  el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-6px)', opacity: 0 }], { duration: 90, easing: 'ease-in' }).onfinish = () => { el.innerHTML = html; el.animate([{ transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: ms('quick'), easing: val('ease-arrive') }); };
}
/* Things that kept their name but changed place travel from where they were.
   Places are measured from the top of the calendar, so a page that scrolls doesn't make still things move. */
function travel(root, paint, stagger = ms('row')) {
  const base = () => $('.days', root)?.getBoundingClientRect().top || 0, t0 = base(), was = new Map($$('[data-key]', root).map((e) => [e.dataset.key, e.getBoundingClientRect()])); paint(); if (calm.matches) return;
  const z = phone.getBoundingClientRect().width / phone.offsetWidth, t1 = base(); let i = 0;
  $$('[data-key]', root).forEach((e) => { const a = was.get(e.dataset.key), b = e.getBoundingClientRect(); if (!a) return; const x = (a.left - b.left) / z, y = (a.top - t0 - b.top + t1) / z; if (Math.abs(x) + Math.abs(y) < 1) return;
    e.style.zIndex = 4; e.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x * .5}px, ${y * .5 - 10}px) scale(1.15)`, offset: .5 }, { transform: 'none' }], { duration: 520, delay: i++ * stagger, easing: val('ease-move'), fill: 'backwards' }).onfinish = () => { e.style.zIndex = ''; }; });
}

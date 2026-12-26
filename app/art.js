/* All drawings. Flat shapes, no pictures loaded. */
// Small drawing kit. Everything is flat shapes. (x, y) is the centre unless said otherwise.
let uid = 0;
const id = () => 'i' + ++uid;
const g = (x, y, s, inner, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;
// The same "random" scatter every time, so a dish never changes between screens.
const scatter = (n, rad, seed) => { let a = seed; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647; return Array.from({ length: n }, () => { const t = rnd() * 6.283, d = Math.sqrt(rnd()) * rad; return [Math.cos(t) * d, Math.sin(t) * d, rnd(), rnd()]; }); };
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const e = (x, y, rx, ry, f, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${rot} ${x} ${y})"/>`;
const r = (x, y, w, h, rad, f, rot = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${f}" transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"/>`;
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const l = (d, s, w) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* FOOD, seen from above */
const spots = scatter(11, 31, 77);
const roti = (x, y, rr, rot = 0) => g(x, y, rr / 40, c(0, 0, 40, '#CFA062') + c(0, 0, 38, '#E9C48A') + spots.map(([a, b, t, u]) => e(a, b, 2.2 + t * 3.4, 1.6 + u * 2, '#BC8443', t * 180)).join(''), rot);
const folded = (x, y, rr, rot = 0) => g(x, y, rr / 40, p('M0 0 L40 0 A40 40 0 0 1 0 40 Z', '#CFA062') + p('M2 2 L37.500 2 A37 37 0 0 1 2 37.500 Z', '#EDCB95') + l('M3 31 A30 30 0 0 0 31 3', '#CFA062', 1.6) + [[14, 10, 3.6], [24, 12, 2.4], [10, 22, 2.8], [18, 20, 1.8]].map(([a, b, q]) => e(a, b, q, q * .7, '#BC8443', 30)).join(''), rot);
const rotis = (x, y, s) => g(x, y, s, roti(10, 10, 42, 120) + roti(-4, -4, 42) + folded(-14, -16, 44, 8));
const rice = (x, y, s) => g(x, y, s, p('M-42 6 C-48 -18 -28 -36 -8 -35 C14 -44 42 -27 42 -4 C50 18 32 37 12 33 C-8 42 -40 32 -42 6 Z', '#E6D6B0') + scatter(95, 41, 4242).map(([a, b, t]) => r(a - 5, b - 1.6, 10, 3.2, 1.6, t > .3 ? '#FFFDF6' : '#F6ECD4', t * 720)).join('') + scatter(8, 32, 99).map(([a, b, t]) => r(a - 4, b - .8, 8, 1.6, .8, '#7A4A21', t * 360)).join(''));
const KID = 'M-7.500 -1.500 C-8 -7.500 7.500 -7.500 7.500 -1 C7.500 4.500 3 5.200 1.400 2.400 C.6 1.200 -.8 1.200 -1.600 2.600 C-3.400 5.400 -7.200 3.600 -7.500 -1.500 Z';
const bowl = (x, y, rr, fill, inner, ring = ['#9FACB2', '#E9EEF0']) => { const k = id(); return g(x, y, rr / 40, c(0, 0, 40, ring[0]) + c(0, 0, 38, ring[1]) + c(0, 0, 34, fill) + `<clipPath id="${k}"><circle r="34"/></clipPath><g clip-path="url(#${k})">${inner}</g>`); };
const CREAM = ['#FFF8EC', '#FFF8EC'];
const green = (n, rad, seed) => scatter(n, rad, seed).map(([a, b, t]) => r(a - 2.6, b - 1.1, 5.2, 2.2, 1.1, '#4B8F3A', t * 360)).join('');
const rajma = (x, y, rr, ring) => bowl(x, y, rr, '#A63C22', [[-15, -14, 20], [4, -20, -30], [20, -9, 60], [-3, -3, 10], [-22, 4, -50], [13, 9, 25], [-9, 17, -15], [8, 25, 40], [26, 14, -20], [-26, -8, 80]].map(([a, b, t]) => `<path d="${KID}" fill="#6B1A12" transform="translate(${a} ${b}) rotate(${t}) scale(1.05)"/>`).join('') + green(7, 26, 31), ring);
const bhurji = (x, y, rr, ring) => bowl(x, y, rr, '#EDAE35', scatter(120, 33, 1234).map(([a, b, t, u]) => r(a - 2 - t * 2, b - 1.8 - u * 1.4, 4 + t * 4.5, 3.6 + u * 2.8, 1.6, u > .4 ? '#FBE6A8' : '#F9D66F', t * 180)).join('') + scatter(9, 28, 555).map(([a, b, t]) => r(a - 2.4, b - 1.8, 4.8, 3.6, 1.4, '#CF4A2A', t * 90)).join('') + green(11, 29, 808), ring);
const onion = (x, y, s) => g(x, y, s, [[-7, 4, 10], [7, 5, 9], [0, -7, 9.5]].map(([a, b, q]) => `<circle cx="${a}" cy="${b}" r="${q}" fill="none" stroke="#B4447C" stroke-width="2.6"/><circle cx="${a}" cy="${b}" r="${q - 2.8}" fill="none" stroke="#E3B2CB" stroke-width="2"/>`).join(''));
const lime = (x, y, s) => g(x, y, s, c(0, 0, 12, '#93A63A') + c(0, 0, 10, '#EDEFC0') + l([0, 60, 120].map(a => { const t = a * Math.PI / 180; return `M${Math.cos(t) * 8} ${Math.sin(t) * 8} L${-Math.cos(t) * 8} ${-Math.sin(t) * 8}`; }).join(' '), '#C3CC6C', 1.7));
const plate = (x, y, rr, inner) => g(x, y, rr / 100, c(0, 0, 100, '#9FACB2') + c(0, 0, 97, '#EEF2F3') + c(0, 0, 90, '#D9E0E3') + inner);
const lunchPlate = (x, y, rr) => plate(x, y, rr, rice(28, 18, 1.12) + rajma(-34, -24, 42) + onion(-30, 52, .95) + lime(38, -52, 1));
const dinnerPlate = (x, y, rr) => plate(x, y, rr, rotis(30, 24, .98) + bhurji(-34, -24, 42) + onion(-32, 52, .95) + lime(38, -56, 1));

/* STEEL, seen from the side. (x, y) is the top left. */
const leaf = (y, h) => { const v = []; for (let i = -6; i < 16; i++) v.push(`M${i * 38} ${y + h} C${i * 38 + 70} ${y + h * .8} ${i * 38 + 110} ${y + h * .62} ${i * 38 + 124} ${y + h * .52} M${i * 38} ${y} C${i * 38 + 70} ${y + h * .2} ${i * 38 + 110} ${y + h * .38} ${i * 38 + 124} ${y + h * .48}`); const k = id(); return `<clipPath id="${k}"><rect x="0" y="${y}" width="390" height="${h}"/></clipPath><g clip-path="url(#${k})">${r(0, y, 390, h, 0, '#A9C67C')}${l(v.join(' '), '#9ABA6B', 2.5)}${r(0, y + h / 2 - 5, 390, 10, 0, '#C9DC9F')}</g>`; };
const steel = { rim: '#F4F7F8', body: '#DCE4E7', light: '#F0F4F5', shade: '#BECACF', line: '#93A3AA', strap: '#A9B7BD' };
function tier(x, y, w, h, clips = false, S = steel) {
  const k = id();
  return `<clipPath id="${k}"><path d="M${x} ${y + 6} H${x + w} V${y + h - 18} Q${x + w} ${y + h} ${x + w - 18} ${y + h} H${x + 18} Q${x} ${y + h} ${x} ${y + h - 18} Z"/></clipPath>
  <g clip-path="url(#${k})">${r(x, y, w, h, 0, S.body)}${r(x + w * .92, y, w * .08, h, 0, S.shade)}</g>
  ${r(x - 6, y, w + 12, 13, 6.5, S.rim)}${r(x + 1, y + 13, w - 2, 2.5, 0, S.line)}` + (clips ? r(x - 18, y + 1, 14, 20, 5, S.line) + r(x + w + 4, y + 1, 14, 20, 5, S.line) : '');
}
const seam = (x, y, w, h = 26, S = steel) => `${r(x, y + 6, w, h, 0, S.body)}${r(x + w * .92, y + 6, w * .08, h, 0, S.shade)}${r(x - 6, y, w + 12, 11, 5.5, S.rim)}${r(x + 1, y + 11, w - 2, 2, 0, S.line)}`;
const lid = (x, y, w, S = steel) => p(`M${x + 6} ${y + 18} Q${x + 12} ${y} ${x + 44} ${y} H${x + w - 44} Q${x + w - 12} ${y} ${x + w - 6} ${y + 18} Z`, S.shade);
const carrier = (x, top, w, bottom, grip, S = steel) => `<path d="M${x - 11} ${bottom} V${top + 44} Q${x - 11} ${top + 6} ${x + 30} ${top + 6} H${x + w - 30} Q${x + w + 11} ${top + 6} ${x + w + 11} ${top + 44} V${bottom}" fill="none" stroke="${S.strap}" stroke-width="10" stroke-linecap="round"/>` + r(x + w / 2 - 48, top - 3, 96, 18, 9, grip);

/* GAMCHHA tied around the steel box, handed over. 260 wide, knot at (130, 62). */
function bundle(x, y, s, C, hand = true) {
  const k = id(), q = id(), wrap = 'M42 176 C44 168 50 166 58 168 C104 182 156 182 202 168 C210 166 216 168 218 176 C224 200 222 236 210 250 C204 258 56 258 50 250 C38 236 36 200 42 176 Z';
  const armL = 'M42 178 C44 128 74 84 122 56 L134 72 C98 96 74 130 70 172 C58 166 48 168 42 178 Z', armR = 'M218 178 C216 128 186 84 138 56 L126 72 C162 96 186 130 190 172 C202 166 212 168 218 178 Z';
  const endL = 'M126 56 C98 44 66 54 50 84 L70 96 C84 78 106 72 130 76 Z', endR = 'M134 56 C162 46 192 56 208 88 L187 99 C174 82 154 74 130 76 Z';
  const weave = `url(#${k})`, skin = '#A5633B', dark = '#8A4F2C';
  return `<pattern id="${k}" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="${C.b}"/><rect width="3" height="22" x="4" fill="${C.a}" opacity=".5"/><rect width="22" height="3" y="4" fill="${C.a}" opacity=".5"/></pattern><clipPath id="${q}"><path d="${wrap}"/></clipPath>` +
  g(x, y, s, lid(54, 84, 152) + tier(54, 102, 152, 146) + p(wrap, weave) + `<g clip-path="url(#${q})">${l('M30 226 Q130 240 230 226', C.a, 16)}${l('M30 226 Q130 240 230 226', C.b, 5)}${p('M42 168 C70 190 96 214 104 262 L30 262 Z', C.fold)}</g>` +
    p(armL, weave) + p(armR, weave) + p('M70 172 C74 130 98 96 134 72 L129 65 C92 88 64 124 60 166 Z', C.fold) + p(endL, weave) + p(endR, weave) + p('M50 84 L70 96 L75 90 L54 77 Z', C.a) + p('M208 88 L187 99 L183 93 L205 81 Z', C.a) +
    (hand ? l('M-150 -22 L84 34', skin, 34) + l('M-150 -22 L-14 11', C.sleeve, 54) + l('M-14 -12 L-24 32', C.cuff, 9) + r(82, 22, 78, 50, 22, skin, 8) + l('M106 34 L103 68 M124 36 L121 71 M142 40 L139 72', dark, 2.6) + e(98, 34, 22, 11, skin, 20) + l('M84 38 Q98 47 116 43', dark, 2.6)
      : p('M112 54 Q130 44 148 54 Q154 66 147 78 Q130 87 113 78 Q106 66 112 54 Z', C.b)));
}

/* STOVE. Centre bottom is (0, 0). */
const cooker = (x, y, s, B = '#D3DCDF', Lt = '#EFF4F5', Dk = '#A9B7BD', K = '#2B0D12') => { const k = id(); return g(x, y, s, r(-126, -100, 74, 13, 6, K) + r(-120, -83, 60, 11, 5, K) + r(54, -94, 26, 12, 6, K) +
  `<clipPath id="${k}"><path d="M-62 -92 H62 V-18 Q62 0 44 0 H-44 Q-62 0 -62 -18 Z"/></clipPath><g clip-path="url(#${k})">${r(-62, -92, 124, 92, 0, B)}${r(44, -92, 18, 92, 0, Dk)}${r(-62, -12, 124, 12, 0, '#C9743C')}</g>` +
  p('M-60 -96 Q-52 -122 -18 -124 H18 Q52 -122 60 -96 Z', B) + r(-68, -100, 136, 11, 5.5, Dk) + r(-5, -134, 10, 12, 2, Dk) + r(-10, -150, 20, 18, 5, K) + r(26, -128, 12, 8, 3, '#C7352B')); };
const kadhai = (x, y, s, food = true, B = '#D3DCDF', Lt = '#EFF4F5', Dk = '#A9B7BD') => { const k = id(); return g(x, y, s, l('M-78 -58 C-104 -62 -106 -88 -82 -84 C-74 -82 -72 -72 -70 -64 M78 -58 C104 -62 106 -88 82 -84 C74 -82 72 -72 70 -64', Dk, 8) +
  (food ? (() => { const h = id(), d = 'M-64 -58 C-56 -88 -24 -98 0 -96 C28 -99 56 -86 64 -58 Z'; return `<clipPath id="${h}"><path d="${d}"/></clipPath>` + p(d, '#EDAE35') + `<g clip-path="url(#${h})">` + scatter(170, 64, 1234).map(([a, b, t, u]) => r(a - 4, -76 + b * .42, 5 + t * 6, 4.5 + u * 4, 2, u > .4 ? '#FBE6A8' : '#F9D66F', t * 180)).join('') + scatter(12, 56, 555).map(([a, b, t]) => r(a, -76 + b * .36, 7, 5, 2, '#CF4A2A', t * 90)).join('') + scatter(14, 56, 808).map(([a, b, t]) => r(a, -76 + b * .36, 7, 3, 1.5, '#4B8F3A', t * 180)).join('') + '</g>'; })() : '') +
  `<clipPath id="${k}"><path d="M-76 -62 H76 C74 -20 42 0 0 0 C-42 0 -74 -20 -76 -62 Z"/></clipPath><g clip-path="url(#${k})">${r(-76, -62, 152, 62, 0, B)}${p('M76 -62 C74 -20 42 0 8 0 C38 -10 54 -32 56 -62 Z', Dk)}</g>` + r(-84, -67, 168, 11, 5.5, Lt)); };
const flame = (a, y, h) => p(`M${a} ${y - h} C${a + h * .42} ${y - h * .5} ${a + h * .36} ${y} ${a} ${y} C${a - h * .36} ${y} ${a - h * .42} ${y - h * .5} ${a} ${y - h} Z`, '#4E9BF5') + p(`M${a} ${y - h * .56} C${a + h * .2} ${y - h * .3} ${a + h * .18} ${y} ${a} ${y} C${a - h * .18} ${y} ${a - h * .2} ${y - h * .3} ${a} ${y - h * .56} Z`, '#FFD08A');
// (x, y) is the middle of the stand, where the pot sits
const stand = (x, y, lit, w = 104) => l(`M${x - w / 2} ${y + 3} H${x + w / 2} M${x - w / 2 + 6} ${y + 3} L${x - w / 2 + 16} ${y + 26} M${x + w / 2 - 6} ${y + 3} L${x + w / 2 - 16} ${y + 26}`, '#1F0509', 6) + r(x - 20, y + 18, 40, 9, 3, '#C9743C') + (lit ? [-14, -5, 5, 14].map((d, i) => flame(x + d, y + 19, i % 3 ? 15 : 12)).join('') : '');
const gas = (y, lit = []) => r(20, y + 26, 350, 34, 10, '#D3DCDF') + r(20, y + 48, 350, 12, 6, '#A9B7BD') + [104, 286].map((x, i) => stand(x, y, lit[i]) + c(x, y + 44, 9, '#30090F') + l(lit[i] ? `M${x} ${y + 44} h6` : `M${x} ${y + 44} v-6`, '#FFE9D0', 2.4)).join('');
const tick = (x, y, s, bg, fg) => g(x, y, s, c(0, 0, 12, bg) + l('M-5 .5 L-1.4 4.2 L5.4 -3.6', fg, 2.6));
const chole = (x, y, rr, ring) => bowl(x, y, rr, '#8A4B22', scatter(26, 29, 616).map(([a, b, t]) => c(a, b, 5 + t * 1.2, '#D9A55B') + c(a + 1.2, b - 1.2, 1.4, '#B97F38')).join('') + green(7, 26, 91), ring);
const dal = (x, y, rr, ring) => bowl(x, y, rr, '#D98E1C', p('M-14 6 C-6 -6 8 -8 16 -2 C8 -3 -4 0 -12 9 Z', '#B3261C') + green(12, 27, 45), ring);
const cholePlate = (x, y, rr) => plate(x, y, rr, roti(34, 28, 44) + chole(-32, -24, 44) + onion(-32, 52, .95));
const dalPlate = (x, y, rr) => plate(x, y, rr, rotis(30, 24, .98) + dal(-34, -24, 42) + lime(38, -56, 1));

/* One hand and one steel dabba. The same hand brings your food and, after 9, takes it to someone else. */
const fist = (x, y, s, C) => g(x, y, s, l('M-210 0 L4 6', '#A5633B', 34) + l('M-210 0 L-92 3', C.sleeve, 50) + l('M-88 -17 L-89 23', C.cuff, 9) + r(0, -14, 78, 46, 21, '#A5633B', 6) + l('M22 -4 L20 28 M41 -2 L39 30 M59 2 L57 31', '#8A4F2C', 2.6) + e(15, 0, 21, 10.5, '#A5633B', 10) + l('M1 6 Q15 13 32 9', '#8A4F2C', 2.6));
const CAN = { body: '#E9EFF0', shade: '#B9C6CB', line: '#7F9198', rim: '#FBFDFD', strap: '#7F9198' };
const dabba = (x, y, s, n = 2) => g(x, y, s, carrier(-75, -16, 150, 52 + n * 66 + 4, '#C7352B', CAN) + lid(-75, 36, 150, CAN) + Array.from({ length: n }, (_, i) => tier(-75, 54 + i * 66, 150, 66, true, CAN) + `<rect x="-81" y="${54 + i * 66}" width="162" height="13" rx="6.500" fill="none" stroke="#7F9198" stroke-width="1.500"/>`).join('') + r(-94, 52 + n * 66, 188, 11, 5.5, CAN.strap));
const carried = (x, y, s, n) => dabba(x, y, s, n) + fist(x - 40 * s, y - 18 * s, s * .96, { sleeve: '#A33A2A', cuff: '#E0A68A' });
const stove = (x, y) => r(x - 122, y + 40, 244, 36, 10, '#7F9198') + r(x - 122, y + 40, 244, 10, 5, '#C9D4D8') + c(x + 74, y + 62, 8, '#2B0D12') + l(`M${x + 74} ${y + 62} h5`, '#FFE9D0', 2.4) + r(x - 34, y + 30, 68, 11, 4, '#C9743C') + [-26, -13, 0, 13, 26].map((d, i) => flame(x + d, y + 31, [20, 24, 26, 24, 20][i])).join('') + l(`M${x - 74} ${y + 3} H${x + 74} M${x - 66} ${y + 3} L${x - 54} ${y + 38} M${x + 66} ${y + 3} L${x + 54} ${y + 38}`, '#7F9198', 6);
const ICON = {
  Meals: (f) => p('M-12 -1 H12 C12 7 7 11 0 11 C-7 11 -12 7 -12 -1 Z', f) + r(-13.5, -4.5, 27, 4, 2, f) + p('M-8 -6.500 C-7 -11 7 -11 8 -6.500 Z', f),
  Plan: (f, cut) => r(-11, -10, 22, 21, 4.5, f) + r(-7, -13, 3.4, 6, 1.7, f) + r(3.6, -13, 3.4, 6, 1.7, f) + r(-7.500, -4, 15, 2, 1, cut) + r(1.500, 2, 6, 5, 1.5, cut),
  Profile: (f) => c(0, -6, 5.5, f) + p('M-11 11 C-11 3 -6 1.500 0 1.500 C6 1.500 11 3 11 11 Z', f),
};


/* The street after 9 pm: a wall, a lamp, and an older man sitting on the step. (0, 0) to 390 by 220. */
const street = () => { const sk = '#8F5534', sk2 = '#75421F', kurta = '#F4EEDF', kd = '#DDD3BD', shawl = '#5F7F86', sd = '#4C686E';
  /* He sits in the middle, a tree on one side and the lamp on the other, so it stays balanced once the arm has gone. */
  return r(0, 0, 390, 220, 0, 'var(--table)') + r(0, 178, 390, 42, 0, 'var(--counter)')
  + r(38, 104, 8, 76, 3, '#8A6B4F') + e(42, 78, 31, 36, 'var(--leaf1, #93AD76)') + e(27, 96, 21, 20, 'var(--leaf2, #A3BB87)') + e(60, 98, 19, 18, 'var(--leaf2, #A3BB87)')
  + r(346, 34, 6, 146, 3, '#7F9198') + p('M349 38 C349 20 318 18 314 32 L320 34 C324 26 342 26 343 40 Z', '#7F9198') + e(316, 36, 13, 6, '#F3D489')
  + `<g transform="translate(-94 0)">` + r(226, 142, 150, 40, 0, '#B9AE97') + r(226, 142, 150, 7, 0, '#D3C9B4')
  + p('M288 142 C286 160 276 164 258 166 L256 180 L300 180 C312 176 318 160 318 142 Z', kd) + p('M306 142 C306 164 296 170 280 172 L280 182 L322 182 C334 176 338 160 338 142 Z', kurta) + r(248, 174, 26, 9, 4.5, '#5A3A28') + r(272, 177, 28, 9, 4.500, '#5A3A28')
  + p('M288 100 C290 84 302 78 314 78 C332 78 342 90 344 110 L346 146 L284 146 Z', kurta) + p('M314 77 C334 77 345 90 348 112 L352 146 L326 146 C328 120 324 98 306 80 Z', shawl) + l('M330 96 C335 110 337 126 337 142', sd, 2.4)
  + r(303, 62, 17, 22, 7, sk2) + p('M291 40 C291 26 300 19 311 19 C323 19 331 28 331 42 C331 58 323 69 311 69 C299 69 291 58 291 40 Z', sk) + e(331, 46, 5, 7, sk) + p('M290 38 C288 22 300 12 314 13 C328 14 336 26 334 42 L329 40 C327 32 322 29 314 29 C304 30 297 30 290 38 Z', '#ECE7DD') + p('M293 52 C295 66 304 72 312 72 C322 71 329 62 330 50 C324 56 318 56 312 55 C304 55 298 57 293 52 Z', '#ECE7DD')
  + `<g class="plainface">${c(300, 43, 2, '#2B1A12') + c(313, 43, 2, '#2B1A12') + l('M301 60 H309', sk2, 2.2)}</g><g class="glad">${l('M297 44 Q300 40 303 44 M310 44 Q313 40 316 44', '#2B1A12', 2) + p('M297 58 Q305 68 313 58 Z', '#FFF8EC')}</g>` + l('M305 45 L303 51', sk2, 2)
  + `<g class="arms">${l('M330 100 C326 118 306 126 282 124', kurta, 17) + l('M330 100 C326 118 306 126 286 124', kd, 1.6) + r(262, 117, 24, 13, 6.5, sk)}</g></g>`; };

/* A quiet chat wallpaper in the spirit of the one people know, drawn here: small line doodles on warm paper. */
{ const D = ['M0 8a8 8 0 1 0 16 0a8 8 0 1 0-16 0M8 3v5l4 2', 'M0 2h16v11h-9l-4 4v-4h-3z', 'M8 15C-3 7 1 0 5 1c2 0 3 2 3 3c0-1 1-3 3-3c4-1 8 6-3 14', 'M2 5h11v7a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4zM13 7h2a2 2 0 0 1 0 5h-2M5 2v-2M9 2v-2', 'M8 0l2.500 5 5.500.8-4 4 1 5.500-5-2.600-5 2.600 1-5.500-4-4 5.500-.8z', 'M1 4h4l1-2h5l1 2h4v11h-15zM8 6a3 3 0 1 0 .1 0', 'M4 14V2l10-2v11M4 14a2.500 2 0 1 1-3-2M14 11a2.500 2 0 1 1-3-2', 'M0 9L16 0L11 16L7 10z', 'M3 0h10v16h-10zM6 13h4', 'M0 15L8 2l8 13zM5 15v-5h6v5', 'M1 10c0-9 14-9 14 0zM8 10v5a2 2 0 0 0 4 0', 'M8 0v4M8 12v4M0 8h4M12 8h4M3 3l2 2M11 11l2 2M13 3l-2 2M5 11l-2 2'];
  let s = ''; const N = 7, G = 42; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (x * 5 + y * 7 + (x * y) % 3) % D.length; s += `<path transform="translate(${x * G + (y % 2 ? 24 : 6)} ${y * G + 8 + (x % 2) * 9}) rotate(${((x * 37 + y * 53) % 50) - 25} 8 8) scale(1.15)" d="${D[k]}"/>`; }
  const W = N * G; document.documentElement.style.setProperty('--doodle', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}"><g fill="none" stroke="#DDD5C8" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`)}")`); }

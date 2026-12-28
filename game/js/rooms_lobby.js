// The lobbies by the lifts and the corridors the cabins open on to: cream plaster, walnut, gold and soft light, and on every deck one thing you remember it by, so that you know where you are without reading the number.
import { col, clamp, UVW, TAU } from './core.js';
import { FLOOR, SHINY, WOOD } from './kit.js';
import { DESIGN } from './rooms.js';
import { base, walls, tor, longLight, done, strolling, model1, digits, side, local } from './shiprooms.js';
import { tray, spots, rug, tree, bouquet, couch, shell, trolley } from './rooms_pent.js';
import { hang } from './gallery.js';
import { fins, column, star } from './rooms_atrium.js';
import { CARE } from './lean.js';

const PI = Math.PI, HALF = PI / 2, { sin, cos, abs, min, max } = Math, GOLD = '#c9a86a', NUT = '#5a3f2b', NUT2 = '#3c2a1e', CREAM = '#efe6d8', IVORY = '#f1eadc', DARK = '#15171f', WINE = '#6a2230', TEAL = '#1f4a52', STONE = '#e6dccb';
/** a, b: the two colors of its light. floor, inlay: marble. nut: the wood on the walls. rug: [middle, edge]. seat: what the armchairs are covered with */
const LOOK = {
  2: { zh: '港', n: 'Harbor', a: '#ffc98a', b: '#ff9ac0', floor: '#e6dccb', inlay: '#2c3a44', nut: NUT, rug: ['#2c4a5a', '#c9a86a'], seat: [TEAL, WINE], piece: vase },
  3: { zh: '燈', n: 'Lantern', a: '#ffb45a', b: '#ff5a7a', floor: '#e8dccb', inlay: '#5a2a30', nut: '#5a3426', rug: ['#6a2a34', '#c9a86a'], seat: [WINE, '#8a5a3a'], piece: lanterns },
  4: { zh: '鐘', n: 'Bell', a: '#8ad0ff', b: '#ffd9a0', floor: '#dfe0dc', inlay: '#24384a', nut: '#4a3a2e', rug: ['#24405a', '#c9a86a'], seat: ['#24405a', '#6a5a4a'], piece: bell },
  5: { zh: '遊', n: 'Midway', a: '#ff9a5a', b: '#7ae0c0', floor: '#ece2d0', inlay: '#7a3a2a', nut: '#6a4630', rug: ['#8a4a34', '#e0c090'], seat: ['#2a6a62', '#a85a3a'], piece: lanterns },
  6: { zh: '瓷', n: 'Porcelain', a: '#7ab4ff', b: '#ffd9a0', floor: '#eceae4', inlay: '#234a8a', nut: '#5a4634', rug: ['#2a4a84', '#dfe4ec'], seat: ['#2a4a84', '#8a94a4'], piece: vase },
  7: { zh: '礁', n: 'Reef', a: '#4ad8d0', b: '#ffb08a', floor: '#e0e4dc', inlay: '#1f5a5a', nut: '#4e4032', rug: ['#1f5a5e', '#c9a86a'], seat: [TEAL, '#a8604a'], piece: tank },
  8: { zh: '園', n: 'Garden', a: '#8ae08a', b: '#ffe0a0', floor: '#e6e2d2', inlay: '#2f5038', nut: '#5a4630', rug: ['#3a5a40', '#c9b07a'], seat: ['#3a5a40', '#a89060'], piece: garden },
  9: { zh: '星', n: 'Compass', a: '#a89aff', b: '#ffd9a0', floor: '#dedce2', inlay: '#2c2a50', nut: '#42342c', rug: ['#2e2c54', '#c9a86a'], seat: ['#3a3868', '#8a7a5a'], piece: globe },
  10: { zh: '金', n: 'Gold leaf', a: '#ffcf7a', b: '#ffb0a0', floor: '#ebe0cc', inlay: '#3a2a22', nut: '#4a3224', rug: [WINE, '#c9a86a'], seat: [WINE, '#b08a4a'], piece: gold },
  11: { zh: '橋', n: 'Bridge', a: '#7ae0ff', b: '#ffd9a0', floor: '#dfe0de', inlay: '#203448', nut: '#3e342c', rug: ['#22384e', '#c9a86a'], seat: ['#22384e', '#7a6a54'], piece: ship },
  12: { zh: '陽', n: 'Sun', a: '#ffd24a', b: '#5ad8e8', floor: '#f0e6d2', inlay: '#b0703a', nut: '#8a6a4a', rug: ['#2a7a84', '#f0dcb0'], seat: ['#2a8a94', '#e09a4a'], piece: garden },
};

// ================= what stands at each end =================
const plinth = (k, x, z, r, h, c = NUT) => { k.c(x, 0, z, r, h, c, 0, 32, r * .96, WOOD); for (const y of [.02, h - .05]) k.c(x, y, z, r + .02, .03, GOLD, .14, 32, r + .02, SHINY); k.c(x, h, z, r + .04, .035, IVORY, 0, 32, r + .04, SHINY); k.sol(x, z, r, r, 2); return h + .035; };
function vase(k, x, z, t) {
  let y = plinth(k, x, z, .5, .5); const B = '#2a56a8', W = '#f2f4f6', P = [[.17, .05], [.3, .18], [.36, .16], [.35, .12], [.24, .14], [.13, .08], [.12, .1], [.17, 0]]; for (let i = 0; i < P.length - 1; i++) { k.c(x, y, z, P[i][0], P[i][1], i === 5 ? B : W, .05, 32, P[i + 1][0], SHINY); if (i > 0 && i < 5) k.c(x, y, z, P[i][0] + .003, .014, B, .06, 32, P[i][0] + .003, SHINY); if (i === 2) for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; k.s(x + cos(a) * .35, y + .07, z + sin(a) * .35, .05, B, .05, 1.2, 10); } y += P[i][1]; }
  const br = col('#4a342a'); for (let i = 0; i < 5; i++) { const a = i * 1.257 + .4, l = .26 + (i % 2) * .16, m = [x + cos(a) * l * .5, y + .42, z + sin(a) * l * .5], e = [x + cos(a) * l * 1.4, y + .8 + (i % 3) * .13, z + sin(a) * l * 1.4]; k.limb([x, y - .05, z], m, .02, .014, br, 0, undefined, 6); k.limb(m, e, .014, .005, br, 0, undefined, 5); } k.crown(x, y + .85, z, .62, .38, CARE ? 160 : 340, ['#ffc4da', '#f8a0c4', '#ffe2ec', '#ee86ae'], .1, .26); void t;
}
function lanterns(k, x, z, t) {
  const y0 = plinth(k, x, z, .66, .34, t.nut), H = k.H; k.c(x, y0, z, .5, .02, t.a, 1.6, 30); bouquet(k, x, y0 + .02, z, 1.5); k.c(x, H - .05, z, .62, .05, GOLD, .14, 30, .62, SHINY);
  for (let i = 0; i < (CARE ? 6 : 9); i++) { const a = i * 2.399, q = i ? .2 + .075 * i : 0, X = x + cos(a) * q, Z = z + sin(a) * q, s = .13 + (i * 5 % 4) * .022, y = H - .5 - (i * 7 % 9) * .075, c = [t.a, t.b, '#ffd9a0'][i % 3]; k.limb([X, H - .05, Z], [X, y + s * .8, Z], .004, .004, col(GOLD), .1, undefined, 4); k.s(X, y, Z, s, c, 1.25, .84, 16); for (const e of [-1, 1]) k.c(X, y + e * s * .78 - .012, Z, s * .42, .024, GOLD, .14, 14, s * .42, SHINY); k.limb([X, y - s * .8, Z], [X, y - s * .8 - .13, Z], .008, .012, col('#c8303a'), .2, undefined, 5); }
}
function bell(k, x, z) {
  plinth(k, x, z, .62, .2); const y0 = .235, y1 = 2.05; for (const s of [-1, 1]) { k.b(x, y0, z + s * .46, .1, y1 - y0, .1, NUT2, 0, WOOD); k.b(x, y0, z + s * .46, .26, .06, .16, GOLD, .14, SHINY); } k.b(x, y1, z, .14, .12, 1.16, NUT2, 0, WOOD); k.b(x, y1 + .12, z, .16, .02, 1.2, GOLD, .14, SHINY); k.c(x, y1 - .12, z, .025, .12, GOLD, .14, 10);
  const P = [[.32, .05], [.29, .1], [.235, .14], [.205, .14], [.17, .07], [.09, .01]]; let y = 1.42; for (let i = 0; i < P.length - 1; i++) { k.c(x, y, z, P[i][0], P[i][1], '#c89a4a', .16, 30, P[i + 1][0], SHINY); y += P[i][1]; } k.s(x, 1.4, z, .06, '#7a5a2a', .1, 1, 12); k.limb([x, 1.36, z], [x, .98, z], .014, .02, col('#e8dcc0'), .05, undefined, 7); k.b(x + .635, .1, z, .012, .08, .5, GOLD, .16, SHINY); k.act(x, z, 'abbell', 'Ring the old bell', { r: 1.7 });
}
function tank(k, x, z, t) {
  plinth(k, x, z, .6, .42); const y0 = .455, H = 1.95; k.c(x, y0, z, .5, H, '#0f5f8f', .62, 36); k.c(x, y0 + H, z, .56, .1, NUT2, 0, 36, .56, SHINY); k.c(x, y0 + H - .02, z, .54, .02, t.a, 3, 36); k.c(x, y0, z, .54, .02, t.a, 3, 36); k.c(x, y0 + .02, z, .507, .16, '#d8c49a', .5, 36, .503); const r = k.r;
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r() * .4, h = .2 + r() * .4, c = r.pick(['#ff7a6a', '#ffb04a', '#e86ab0', '#7ae08a', '#b48aff']), X = x + cos(a) * .5, Z = z + sin(a) * .5; k.limb([X, y0 + .14, Z], [X + cos(a) * .012, y0 + .14 + h, Z + sin(a) * .012], .03, .012, col(c), .7, undefined, 6); for (const q of [-.12, .12]) k.limb([X, y0 + .14 + h * .5, Z], [x + cos(a + q) * .515, y0 + .16 + h * .8, z + sin(a + q) * .515], .018, .008, col(c), .7, undefined, 5); }
  for (let i = 0; i < 13; i++) { const a = i * 2.4, y = y0 + .55 + (i * 5 % 13) * .095, c = ['#ff9a2a', '#fff2d8', '#ffe04a', '#6ad8ff'][i % 4], s = .045 + (i % 3) * .014, d = i % 2 ? 1 : -1, at = q => [x + cos(a + q * d) * .507, y, z + sin(a + q * d) * .507]; k.limb(at(0), at(s * 2.2), s * .55, s * .35, col(c), .9, undefined, 7); k.limb(at(s * 2.4), at(s * 3.6), s * .12, s * .5, col(c), .7, undefined, 5); } for (let i = 0; i < 16; i++) { const a = r() * TAU; k.s(x + cos(a) * .5, y0 + .3 + r() * 1.5, z + sin(a) * .5, .012, '#e8faff', 1.4, 1, 6); }
}
function garden(k, x, z, t) {
  const r = k.r; k.c(x, 0, z, .74, .42, STONE, 0, 34, .8, SHINY); k.c(x, .42, z, .81, .025, GOLD, .14, 34, .81, SHINY); k.c(x, .43, z, .74, .02, '#2f4a24', 0, 30); k.c(x, .02, z, .78, .02, t.a, 2.4, 34); k.sol(x, z, .74, .74, 2.6); for (const [a, q, s] of [[.5, .36, .15], [2.4, .42, .1], [4.4, .3, .2]]) k.s(x + cos(a) * q, .45, z + sin(a) * q, s, '#8a8f8a', 0, .7, 12);
  for (let i = 0; i < 11; i++) { const a = i * 2.399, q = .08 + .045 * i, X = x + cos(a) * q, Z = z + sin(a) * q, h = 1.5 + r() * 1.0, lx = (r() - .5) * .24, lz = (r() - .5) * .24, G = col(['#5a9a4a', '#6aaa52', '#4a8a4a'][i % 3]); for (let j = 0; j < 5; j++) { const p = u => [X + lx * u, .43 + h * u, Z + lz * u]; k.limb(p(j / 5), p((j + .94) / 5), .021, .019, G, .03, undefined, 7); } if (i % 2) k.leaves(X + lx * .8, .43 + h * .7, Z + lz * .8, .5, 7); } k.crown(x, 2.3, z, .72, .5, CARE ? 160 : 360, ['#4a8a42', '#5a9f4a', '#7ab85a', '#3a7a3a'], .17); for (let i = 0; i < 5; i++) k.leaves(x + cos(i * 1.3) * .52, .44, z + sin(i * 1.3) * .52, .38, 6);
}
function globe(k, x, z) {
  const y0 = plinth(k, x, z, .46, .3), y = 1.38; k.c(x, y0, z, .2, .04, GOLD, .14, 24, .16, SHINY); k.c(x, y0 + .04, z, .045, .52, GOLD, .14, 14, .03, SHINY); k.s(x, y, z, .44, '#1d5a86', .16, 1, 34); tor(k, x, y, z, .5, .018, GOLD, .16, 0, .5, 40); tor(k, x, y, z, .56, .024, GOLD, .16, HALF, 0, 40); tor(k, x, y, z, .53, .012, '#a89aff', 2.2, HALF, 0, 40); k.limb([x - .2, y - .5, z], [x + .2, y + .5, z], .012, .012, col(GOLD), .14, undefined, 6);
  const L = [[.4, .3], [.5, .8], [.2, 1.1], [-.2, .9], [-.4, 1.3], [.6, 2.4], [.3, 2.9], [.1, 3.3], [-.3, 3.6], [.7, 4.4], [.4, 4.8], [0, 5.3], [-.5, 5.6], [.55, 5.5], [.25, .6]]; for (const [la, lo] of L) for (let q = 0; q < 3; q++) { const A = la + (q - 1) * .13, B = lo + (q % 2) * .16; k.s(x + cos(A) * cos(B) * .425, y + sin(A) * .425, z + cos(A) * sin(B) * .425, .075, ['#c9a86a', '#b8945a', '#8aa86a'][q], .2, 1, 9); }
}
function gold(k, x, z, t) {
  k.c(x, 0, z, .52, .5, DARK, 0, 32, .6, SHINY); k.c(x, .5, z, .62, .03, GOLD, .2, 32, .62, SHINY); k.c(x, .02, z, .56, .02, t.a, 2.6, 32); k.c(x, .51, z, .54, .02, '#2a2018', 0, 28); k.sol(x, z, .56, .56, 2.4); const B = col('#6a4a2a'), m = [x + .05, 1.25, z + .02]; k.limb([x, .5, z], m, .075, .05, B, 0, undefined, 9);
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + .2, l = .42 + (i % 2) * .12, p = [x + cos(a) * l * .6, 1.75 + (i % 3) * .08, z + sin(a) * l * .6]; k.limb(m, p, .035, .022, B, 0, undefined, 6); k.limb(p, [x + cos(a) * l * 1.3, 2.15 + (i % 3) * .14, z + sin(a) * l * 1.3], .022, .008, B, 0, undefined, 5); } k.crown(x, 2.18, z, .82, .52, CARE ? 260 : 620, ['#f0c060', '#ffdf9a', '#c98f30', '#e8b048'], .13, .5); for (let i = 0; i < 14; i++) { const a = i * 2.4, q = .1 + (i * 7 % 14) / 14 * .4; k.s(x + cos(a) * q, .53, z + sin(a) * q, .035, i % 2 ? '#f0c060' : '#c98f30', .3, .3, 6); }
}
function ship(k, x, z, t) { k.b(x, 0, z, 1.0, .1, 2.7, NUT2, 0, SHINY); k.b(x, .1, z, .84, .74, 2.54, t.nut, 0, WOOD); k.b(x, .84, z, .94, .05, 2.64, DARK, 0, SHINY); k.b(x, .09, z, 1.02, .016, 2.72, t.a, 2.8); k.b(x, .892, z, .8, .008, 2.5, '#0f4a86', .5, SHINY); model1(k, x, .9, z, 2.3); k.sol(x, z, .5, 1.36, 1.8); }

// ================= small things on the walls =================
function sconce(k, x, y, c = '#ffe2b4') { k.b(x, y - .06, .02, .1, .44, .035, GOLD, .14, SHINY); k.b(x, y - .02, .06, .05, .05, .08, GOLD, .14, SHINY); k.c(x, y + .02, .12, .05, .25, c, 2.1, 16, .062); for (const h of [.012, .265]) k.c(x, y + h, .12, .064, .014, GOLD, .14, 16, .064, SHINY); }
function framed(k, n, x, y, h, W) { k.b(x, y - .07, .02, W + .16, h + .14, .04, GOLD, .12, SHINY); k.b(x, y - .03, .04, W + .06, h + .06, .012, DARK); hang(k, n, x, y, .06, W, h); k.b(x, y + h + .16, .1, W * .5, .025, .05, GOLD, .12, SHINY); k.b(x, y + h + .147, .1, W * .46, .012, .03, '#fff0d4', 3.2); }
/** the parts of a wall with no doors in them, as you see it from inside the room */
function free(k, s) { const L = s === 'F' || s === 'B' ? k.w : k.D, t = u => s === 'B' || s === 'L' ? u : L - u, h = k.R.gates.filter(g => g.side === s).map(g => [t(g.u) - g.hw - .3, t(g.u) + g.hw + .3]), o = []; for (const q of k.R.kids) if (q.leaf && side(k.R, q).side === s) { const u = local(k.R, ...(q.face === 'E' || q.face === 'W' ? [-400 + (q.face === 'E' ? q.X1 : q.X0), -306 - q.ds] : [-400 + q.doorX, -306 - q.ds])), v = t(s === 'L' || s === 'R' ? -u[1] : u[0]); h.push([v - .75, v + 1.15]); } h.sort((a, b) => a[0] - b[0]); let x = 0; for (const [a, b] of h) { if (a - x > .9) o.push([x, a]); x = max(x, b); } if (L - x > .9) o.push([x, L]); return o; }
/** a frame of marble inlay on the floor */
function band(k, x0, z0, x1, z1, wd, c) { const q = (a, b, d, e, y, C, em, ax) => k.flat(a, b, d, e, y, UVW, col(C), em, ax), ring = (i, w, y, C, em, ax) => { q(x0 + i, z0 + i, x1 - i, z0 + i + w, y, C, em, ax); q(x0 + i, z1 - i - w, x1 - i, z1 - i, y, C, em, ax); q(x0 + i, z0 + i + w, x0 + i + w, z1 - i - w, y, C, em, ax); q(x1 - i - w, z0 + i + w, x1 - i, z1 - i - w, y, C, em, ax); }; ring(0, wd, .005, c, 0, [FLOOR, 9]); ring(.045, .025, .01, GOLD, .12, [SHINY, 0]); ring(wd - .07, .025, .01, GOLD, .12, [SHINY, 0]); }
const ART = ['lanterns', 'koi', 'cranes', 'moon', 'peony', 'harbor', 'ring', 'rain'];

const lobby1 = DESIGN.s_lobby, hall1 = DESIGN.s_hall;
DESIGN.s_lobby = k => {
  const { R, w, D, r, H } = k, d = R.deck, t = LOOK[d]; if (!t) return lobby1(k);
  const cx = -R.X0, z0 = -3.4 + .06, z1 = -8.6 + .06, zm = (z0 + z1) / 2, big = w > 13, wide = w > 21; k.P = { ...k.P, a: t.a, b: t.b };
  base(k, { floor: t.floor, pat: 9, ceil: '#fff2de', cem: .3, wall: CREAM }); k.lowL = -1; walls(k, { c: CREAM, low: 1, c2: t.nut, ax: [0, 0], trim: NUT2 }); longLight(k, wide ? 3 : big ? 2 : 1, 2, wide ? 3.2 : 2.4, '#ffe0b0', '#9a8c74');
  // ---- the shaft: walnut, with the number of the deck in marble beside each door
  k.lift(cx, z0, 0, { w: 1.9, d: 2.5 }); k.lift(cx, z1, PI, { w: 1.9, d: 2.5 });
  for (const s of [-1, 1]) {
    k.b(cx + s * 1.83, 0, zm, 1.74, H, z0 - z1, t.nut, 0, WOOD); k.sol(cx + s * 1.83, zm, .87, 2.6, H);
    for (const [z, y] of [[z0, 0], [z1, PI]]) k.at(cx + s * 1.86, 0, z, y, () => { k.b(0, .14, .02, 1.36, H - .34, .04, IVORY, 0, SHINY); for (const e of [-1, 1]) k.b(e * .7, .14, .025, .035, H - .34, .06, GOLD, .14, SHINY); for (const q of [.13, H - .21]) k.b(0, q, .025, 1.44, .03, .06, GOLD, .14, SHINY); digits(k, d + '', 0, 1.62, .054, .66, '#c98a3a', .9); k.b(0, 1.02, .043, 1.06, .27, .02, NUT2, 0, SHINY); k.sign(`${t.zh} ${t.n.toUpperCase()}|#3c2a1e|#ffd9a0`, 0, 1.045, .056, 1.0, .22, 1.3); k.b(0, 1.46, .046, .7, .012, .016, t.a, 2.4); });
    k.at(cx + s * 2.7, 0, zm, s * HALF, () => {
      fins(k, 0, .012, 4.9, .14, H - .42, '#ffb86a', .85, .2); k.b(0, .98, .12, 2.34, 1.72, .05, NUT2, 0, WOOD); for (const q of [.97, 2.69]) k.b(0, q, .13, 2.4, .025, .07, GOLD, .14, SHINY); for (const q of [-1.7, 1.7]) sconceOn(k, q, 1.62);
      if (s > 0) { ['今晚|#1c140f|#ffd23a', 'TONIGHT|#1c140f|#fff4e0', '蓮花劇場  3|#1c140f|#ff9ac0', 'DIVING SHOW  5|#1c140f|#8ad8ff', 'LIVE BAND  12|#1c140f|#ffc04a', 'SKY SHOW  12|#1c140f|#c49aff'].forEach((q, i) => k.sign(q, 0, 2.34 - i * .255, .15, 2.06, .235, i < 2 ? 1.5 : 1.15)); } else { k.b(0, 1.06, .148, 2.16, 1.56, .012, DARK); hang(k, ART[d * 3 % ART.length], 0, 1.14, .17, 2.0, 1.4); }
    });
  }
  for (const [z, s] of [[z0, 1], [z1, -1]]) { k.b(cx, H - .16, z + s * .03, 5.44, .06, .08, GOLD, .14, SHINY); k.b(cx, H - .185, z + s * .05, 5.4, .02, .05, t.a, 2.6); } k.act(cx + 3.5, zm, 'cabmap', '', { r: 1.2 });
  // ---- floor and ceiling
  if (big) { band(k, .46, -D + .46, w - .46, -.46, .24, t.inlay); band(k, cx - 3.75, z1 - 1.0, cx + 3.75, z0 + 1.0, .3, t.inlay); }
  for (const z of big ? [-1.62, -D + 1.62] : [-1.62]) tray(k, cx, z, 5.6, 1.7, '#ffdcae'); if (big) for (const s of [-1, 1]) { const q = cx + s * 6.5; if (q > 2 && q < w - 2) tray(k, q, zm, 3.4, 6.6, '#ffdcae'); const e = cx + s * 10.6; if (wide && e > 1.8 && e < w - 1.8) tray(k, e, zm, 3.0, 3.0, t.a === '#8ae08a' ? '#e8ffd0' : t.b); }
  const sp = []; for (let x = 1.1; x < w - .8; x += 2.75) for (const z of [-.72, -D + .72]) sp.push([x, z]); spots(k, sp);
  // ---- the walls
  let n = d * 7; for (const s of 'FBLR') k.along(s, () => { for (const [a, b] of free(k, s)) { const L = b - a, m = (a + b) / 2; if (L > 5) { const W = min(7.2, L - 1.7), A = min(3, W * .5); fins(k, m, .012, W, 1.08, H - 1.5, '#ffbe7a', .8, .19); k.b(m, 1.2, .13, A + .5, H - 1.72, .05, NUT2, 0, WOOD); k.at(m, 0, .1, 0, () => framed(k, ART[n++ % ART.length], 0, 1.38, 1.2, A)); for (const e of [-1, 1]) { if (W / 2 + .42 < L / 2 - .2) sconce(k, m + e * (W / 2 + .42), 1.72); for (let q = W / 2 + 2.1; q < L / 2 - 1; q += 3.4) { framed(k, ART[n++ % ART.length], m + e * q, 1.34, 1.0, 1.4); if (q + 1.7 < L / 2 - .3) sconce(k, m + e * (q + 1.7), 1.72); } } } else if (L > 1.5) { framed(k, ART[n++ % ART.length], m, 1.34, 1.0, min(1.3, L - .7)); if (L > 2.9) for (const e of [-1, 1]) sconce(k, m + e * min(1.25, L / 2 - .35), 1.68); } } }, 1);
  const ok = (x, z, m) => x > m + .1 && x < w - m - .1 && !k.boxes.some(b => abs(b.x - x) < b.hx + m && abs(b.z - z) < b.hz + m) && !R.gates.some(g => { const [gx, gz] = { F: [g.u, 0], B: [g.u, -D], L: [0, -g.u], R: [w, -g.u] }[g.side]; return Math.hypot(gx - x, gz - z) < g.hw + m + .6; });
  // a long table against the wall across from the lifts, with flowers and a lamp
  for (const s of 'FB') k.along(s, () => { for (const [a, b] of free(k, s)) if (b - a > 6) { const m = (a + b) / 2; k.b(m, .84, .34, 2.3, .05, .58, IVORY, 0, SHINY); k.b(m, .74, .34, 2.2, .1, .5, t.nut, 0, WOOD); for (const e of [-1, 1]) for (const q of [.11, .57]) k.b(m + e * 1.05, 0, q, .05, .76, .05, GOLD, .14, SHINY); bouquet(k, m - .1, .89, .42, 1.0); k.c(m + .86, .89, .26, .075, .02, GOLD, .14, 18, .075, SHINY); k.c(m + .86, .91, .26, .016, .24, GOLD, .14, 8); k.c(m + .86, 1.13, .26, .15, .2, '#ffe6c0', 1.5, 22, .1); k.c(m - .88, .89, .26, .13, .025, GOLD, .14, 20, .15, SHINY); k.sol(m, .32, 1.15, .32, 1.2); } }, 1);
  // ---- somewhere to sit on both sides, and the thing you remember
  for (const s of big ? [-1, 1] : []) {
    const x = cx + s * 6.5; if (ok(x, zm, .9)) { rug(k, x, zm, 3.5, 4.7, t.rug[0], t.rug[1], .016); k.at(x, 0, zm, -s * HALF, () => { couch(k, 0, -1.2, 0, 2.3, IVORY, [t.seat[0], GOLD, t.seat[1]]); shell(k, -1.66, .55, HALF + .5, t.seat[0]); shell(k, 1.66, .55, -HALF - .5, t.seat[1]); k.c(0, .022, .2, .2, .03, GOLD, .12, 20, .2, SHINY); k.c(0, .05, .2, .035, .36, GOLD, .12, 10); k.c(0, .41, .2, .46, .035, IVORY, 0, 30, .46, SHINY); k.c(0, .44, .2, .36, .012, t.a, .9, 30); k.sol(0, .2, .42, .42, .5); if (r() < .75) k.folk(-.5, -1.12, .1, 'sit', { free: 1, seat: .47 }); if (r() < .5) k.folk(.5, -1.12, -.1, 'phone', { free: 1, seat: .47 }); }); }
    const e = cx + s * 10.25; if (wide && ok(e, zm, .8)) t.piece(k, e, zm, t);
  }
  if (!wide) { const q = big ? [cx - 6.9, cx + 6.9] : []; for (const x of q) if (ok(x, -1.1, .5)) tree(k, x, -1.1, 2.7, .85); }
  for (const x of wide ? [cx - 8.7, cx + 8.7] : []) for (const z of [-.95, -D + .95]) if (ok(x, z, .5) && !(d === 10 && R.s0 > 150 && z < -5 && x > cx)) tree(k, x, z, 2.75, .85);
  // ---- deck 10: the door to the penthouse
  const g = d === 10 && R.s0 > 150 && R.gates.find(q => q.side === 'B' && q.u > w / 2); if (g) { const x = g.u, z = -D, h = g.hw; for (const e of [-1, 1]) { const X = x + e * (h + .24); if (X < w - .14) { k.b(X, 0, z + .09, .24, 2.62, .16, NUT2, 0, WOOD); k.b(X, 0, z + .1, .3, .12, .2, GOLD, .14, SHINY); k.b(X, 2.5, z + .1, .3, .05, .2, GOLD, .14, SHINY); k.b(X, .2, z + .18, .02, 2.2, .012, t.a, 2.8); } } k.b(x - .02, 2.62, z + .1, min(h * 2 + .9, (w - x) * 2 - .04), .5, .2, NUT2, 0, WOOD); k.b(x - .02, 2.6, z + .13, min(h * 2 + .96, (w - x) * 2 - .02), .03, .24, GOLD, .16, SHINY); k.at(x, 0, z + .205, 0, () => { k.sign('頂層套房|#3c2a1e|#ffd9a0', 0, 2.83, 0, 1.2, .25, 2); k.sign('THE PENTHOUSE|#3c2a1e|#ffe6c0', 0, 2.67, 0, 1.2, .14, 1.6); });
    const X0 = cx - .85, zr = z + 1.62; rug(k, (X0 + x + .75) / 2, zr, x + .75 - X0, 1.3, WINE, GOLD, .02); rug(k, x, z + .55, 1.3, .8, WINE, GOLD, .034);
    for (const X of [x - 1.5, x - 2.5]) { k.c(X, 0, z + .62, .15, .03, GOLD, .14, 18, .15, SHINY); k.c(X, .03, z + .62, .022, .88, GOLD, .14, 10); k.s(X, .95, z + .62, .045, GOLD, .16, 1, 12); k.sol(X, z + .62, .08, .08, 1); } { const a = [x - 1.5, .86, z + .62], b = [x - 2.5, .86, z + .62]; let p = a; for (let i = 1; i <= 10; i++) { const u = i / 10, q = [a[0] + (b[0] - a[0]) * u, .86 - sin(u * PI) * .16, a[2]]; k.limb(p, q, .02, .02, col(WINE), .04, undefined, 6); p = q; } } }
  strolling(k, CARE ? 1 : 2, r, (x, z) => ok(x, z, .6) && z < -1 && z > -D + 1); done(k);
};
const sconceOn = (k, x, y) => k.at(x, 0, .1, 0, () => sconce(k, 0, y));

// ================= the way through between the shops, and out to the helicopter =================
const passage = (k, t) => {
  const { R, w, D, r, H } = k, cx = w / 2, G = [GOLD, .14, SHINY], play = R.s0 > 100 && R.deck === 2; k.P = { ...k.P, a: t.a, b: '#ffcf9a' };
  base(k, { floor: t.floor, pat: 9, ceil: '#fff2de', cem: .2, wall: CREAM }); k.lowL = -1; walls(k, { c: CREAM, low: 1, c2: t.nut, ax: [0, 0], trim: NUT2, lh: 2.45 }); const n = clamp(Math.round(D / 4.2), 1, 9), kids = R.kids.map(q => local(R, -400 + (q.X0 + q.X1) / 2, -306 - (q.s0 + q.s1) / 2)[1]); longLight(k, 1, n, 1.05 * Math.sqrt(n), '#ffdca8', '#a8987e');
  // marble with a dark edge, and a runner down the middle
  band(k, .1, -D + .1, w - .1, -.1, .16, t.inlay); { const a = play ? WINE : t.rug[0], F = (x0, x1, y, c) => k.flat(x0, -D + .5, x1, -.5, y, UVW, col(c), .02, [FLOOR, 5]); F(cx - .86, cx + .86, .01, a); for (const s of [-1, 1]) F(cx + s * .74 - .02, cx + s * .74 + .02, .015, GOLD); for (let z = -1.3, i = 0; z > -D + 1; z -= 1.25, i++) { const s = i % 2 ? .2 : .32; k.quad([cx, .015, z - s * 1.25], [cx - s, .015, z], [cx, .015, z + s * 1.25], [cx + s, .015, z], UVW, col(GOLD), .02, [FLOOR, 5]); if (!(i % 2)) k.quad([cx, .02, z - s * .8], [cx - s * .64, .02, z], [cx, .02, z + s * .8], [cx + s * .64, .02, z], UVW, col(a), .02, [FLOOR, 5]); } }
  // the ceiling: a sunk square with a ring of light in it, a walnut beam, the next square
  for (let i = 0; i < n; i++) { const z = -D * (i + .5) / n, h = D / n / 2 - .34; k.b(cx, H - .06, z, w - .5, .06, h * 2, '#e6dac4'); for (const [dx, dz, sx, sz] of [[0, h, w - .46, .05], [0, -h, w - .46, .05], [w / 2 - .25, 0, .05, h * 2], [.25 - w / 2, 0, .05, h * 2]]) k.b(cx + dx, H - .075, z + dz, sx, .06, sz, ...G); tor(k, cx, H - .11, z, .62, .035, LUXE, 2.1, HALF, 0, 40); tor(k, cx, H - .1, z, .7, .02, GOLD, .15, HALF, 0, 40); k.c(cx, H - .085, z, .12, .025, LUXE, 1.6, 20); if (i) { const q = -D * i / n; k.b(cx, H - .16, q, w, .16, .3, t.nut, 0, WOOD); k.b(cx, H - .172, q, w, .012, .06, ...G); } }
  for (const s of [-1, 1]) k.b(cx + s * (cx - .05), H - .1, -D / 2, .025, .025, D - .1, t.a, 2.2);
  // a post with a lamp on it wherever one shop ends and the next begins
  const Z = new Set([0, -D]); for (const q of R.kids) for (const s of [q.s0, q.s1]) Z.add(Math.max(-D, Math.min(0, -(s - R.s0)))); const zs = [...Z].sort((a, b) => b - a).filter((z, i, l) => !i || l[i - 1] - z > .4); for (const s of [-1, 1]) for (const z of kids.length ? zs : [-.3, -D / 2, -D + .3]) { const Q = Math.max(-D + .2, Math.min(-.2, z)), x = cx + s * (cx - .07); if (kids.length && !R.kids.some(q => (s > 0 ? q.X0 > 0 : q.X0 < 0) && Math.min(Math.abs(q.s0 - R.s0 + z), Math.abs(q.s1 - R.s0 + z)) < .4)) continue; k.b(x, 0, Q, .14, H - .02, .34, t.nut, 0, WOOD); k.b(x, 0, Q, .18, .14, .38, ...G); for (const y of [1.18, 2.42]) k.b(x, y, Q, .16, .025, .36, ...G); k.at(x - s * .07, 0, Q, s > 0 ? -HALF : HALF, () => sconce(k, 0, 1.7)); k.sol(x, Q, .09, .19, H); }
  if (!kids.length) for (const s of [-1, 1]) for (const z of [-D * .27, -D * .73]) k.at(s > 0 ? w : 0, 0, z, s > 0 ? -HALF : HALF, () => framed(k, ART[r() * ART.length | 0], 0, 1.36, .74, .92));
  // where it goes, over each end
  const sg = (z, y, zh, en, c) => k.at(cx, 0, z, y, () => { k.b(0, 2.5, .05, 2.3, .34, .06, NUT2, 0, WOOD); k.b(0, 2.485, .06, 2.34, .018, .09, ...G); k.b(0, 2.84, .06, 2.34, .018, .09, ...G); k.sign(`${zh}  ${en}|#3c2a1e|${c}`, 0, 2.67, .085, 2.1, .24, 1.8); }), at0 = R.gates.find(g => g.side === 'F'), at1 = R.gates.find(g => g.side === 'B');
  if (play) { sg(-.02, PI, '賭場', 'CASINO', '#ffb84a'); sg(-D + .02, 0, '電梯', 'LIFTS', '#ffe6c0'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.c(cx + s * (1.5 - i * .075), .02, -.42, .05, 2.45, i % 2 ? WINE : '#8a2e40', .03, 10); } else if (at1 && R.deck === 2) sg(-D + .02, 0, '中庭', 'ATRIUM', '#ffe6c0'); else if (at0) { sg(-.02, PI, '舞廳', 'BALLROOM', '#ffe6c0'); sg(-D + .02, 0, '停機坪', 'HELICOPTER', '#7ae0ff'); }
  strolling(k, CARE ? 1 : 2, r, (x, z) => z < -1.4 && z > -D + 1.4); done(k);
};
const LUXE = '#ffe6c2';
// ================= the corridors =================
DESIGN.s_hall = k => {
  const { R, w, D, r, H } = k, t = LOOK[R.deck]; if (!t || R.crew) return hall1(k); if (!R.cab) return passage(k, t); k.P = { ...k.P, a: t.a, b: '#ffcf9a' };
  base(k, { floor: t.rug[0], pat: 5, ceil: '#fff2de', cem: .2, wall: CREAM }); k.lowL = -1; walls(k, { c: CREAM, low: 1, c2: t.nut, ax: [0, 0], trim: NUT2, lh: 2.45 }); const n = clamp(Math.round(D / 5.6), 1, 13), cx = w / 2; longLight(k, 1, n, 1.05 * Math.sqrt(n), '#ffdca8', '#a8987e');
  // light in the ceiling, in gold frames, and a thin line of the deck's own color along both edges
  for (let i = 0; i < n; i++) { const z = -D * (i + .5) / n; k.b(cx, H - .05, z, 1.16, .05, 2.3, '#e6dac4'); k.b(cx, H - .058, z, 1.02, .008, 2.16, GOLD, .14, SHINY); k.b(cx, H - .066, z, .92, .008, 2.06, '#ffe6c2', 1.7); if (i) { const q = -D * i / n; k.b(cx, H - .09, q, w, .09, .16, '#f2e6d2', .08); k.b(cx, H - .097, q, w, .007, .04, GOLD, .16, SHINY); } }
  for (const s of [-1, 1]) { k.b(cx + s * (w / 2 - .05), H - .1, -D / 2, .025, .025, D - .1, t.a, 2.2); for (const [q, c] of [[.3, t.rug[1]], [.36, t.rug[1]]]) k.flat(cx + s * (cx - q) - .014, -D + .1, cx + s * (cx - q) + .014, -.1, .005, UVW, col(c), .03, [FLOOR, 5]); }
  // the pattern woven down the middle of the carpet
  for (let z = -1.1, i = 0; z > -D + .8; z -= 1.4, i++) { const s = i % 2 ? .2 : .34, q = [[cx, .005, z - s * 1.3], [cx - s, .005, z], [cx, .005, z + s * 1.3], [cx + s, .005, z]]; k.quad(...q, UVW, col(t.rug[1]), .02, [FLOOR, 5]); const u = s * .68; k.quad([cx, .01, z - u * 1.3], [cx - u, .01, z], [cx, .01, z + u * 1.3], [cx + u, .01, z], UVW, col(i % 2 ? t.seat[1] : t.rug[0]), 0, [FLOOR, 5]); }
  // between the doors: a lamp, a picture, a lamp
  const L = { L: [], R: [] }; for (const q of R.kids) { const z = local(R, -400 + (q.X0 + q.X1) / 2, -306 - q.ds)[1], s = side(R, q).side; L[s]?.push(z); } let pn = R.deck; for (const s of ['L', 'R']) { const l = [0, ...L[s].sort((a, b) => b - a), -D]; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], g = a - b, m = (a + b) / 2, f = s === 'L'; if (g < 1.7) continue; const x = f ? 0 : w; k.at(x, 0, m, f ? HALF : -HALF, () => { if (i % 2 || g < 2.3) sconce(k, 0, 1.66); else framed(k, ART[pn++ % ART.length], 0, 1.36, .74, .92); }); if (g > 5) for (const e of [-1, 1]) k.at(x, 0, m + e * g * .3, f ? HALF : -HALF, () => sconce(k, 0, 1.66)); } }
  // what people leave outside their doors
  const near = (z, m) => R.kids.some(q => abs(local(R, -400 + (q.X0 + q.X1) / 2, -306 - q.ds)[1] - z) < m); for (let i = 0; i < D / 4; i++) if (r() < .3) { const z = -1 - r() * (D - 2), x = r() < .5 ? .2 : w - .2; if (near(z, .8)) continue; const q = r(); if (q < .5) { k.b(x, .006, z, .3, .02, .42, '#c8ccd4', 0, SHINY); k.c(x, .026, z, .1, .025, '#f4f0e8', 0, 16); k.c(x, .026, z + .14, .03, .08, '#8fc7e8', .1, 10); k.b(x, .026, z - .14, .1, .02, .1, '#fbf6ec'); } else { k.b(x - .05, 0, z, .1, .11, .28, '#1a1b20', 0, SHINY); k.b(x + .06, 0, z, .1, .11, .28, '#1a1b20', 0, SHINY); } }
  // somebody from housekeeping
  { let z = 0; for (let i = 0; i < 12; i++) { z = -3 - r() * (D - 6); if (!near(z, 1.1)) break; } k.at(w - .42, 0, z, HALF, () => { trolley(k); for (let i = 0; i < 5; i++) k.b(-.18, .82 + i * .055, 0, .4, .05, .3, i % 2 ? '#f4f0e8' : '#dfe8ec'); for (let i = 0; i < 3; i++) k.b(0, .28 + i * .06, 0, .6, .055, .34, i % 2 ? '#f4f0e8' : '#e8dcc8'); k.c(.24, .82, -.05, .035, .16, '#7ab0d8', .1, 10); k.c(.24, .82, .08, .035, .13, '#f0c0a0', .1, 10); }); k.sol(w - .42, z, .27, .45, 1); k.folk(.5, z + .8, PI, 'stand', { free: 1, top: '#1a2440', leg: '#1a1b20' }); if (r() < .5) k.folk(cx + .3, -2 - r() * (D - 4), r() < .5 ? 0 : PI, 'phone', { free: 1 }); }
  done(k);
};
void star; void column;

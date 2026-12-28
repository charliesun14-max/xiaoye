// The penthouse bedroom's own bath and wardrobe: a rain shower behind one pane of glass, robes, towels, mirrors with the windows in them, and clothes on a lit rail.
//   ensuite(k), wardrobe(k, x) furnish; new Shower(pent): start(), stop(), step(dt) the water
import { THREE, GB, col, mul, clamp, M, UVW } from './core.js';
import { FLOOR, SHINY, WOOD, glassMat } from './kit.js';
import { lathe, soft } from './furnish.js';
import { candle } from './rooms_pent.js';

const { sin, cos, min, max, PI, random, hypot: hyp } = Math, HALF = PI / 2, TAU = PI * 2, GOLD = '#c9a86a', NUT = '#54402f', STONE = '#ece7de', DARK = '#2b2f38', S = [SHINY, 0], W1 = [1, 1, 1];
/** cloth hanging from its shoulders. rows of [y, half the width (z), half the thickness (x)], from the top down; wave: how much it falls in folds towards the hem */
function cloth(rows, wave = .1, folds = 5, seed = 0) {
  const n = 26, P = [], N = [], I = [], at = (j, a) => { const [y, w, t] = rows[clamp(j, 0, rows.length - 1)], q = j / (rows.length - 1), f = 1 + wave * q * cos(a * folds + seed + q * .8), c = cos(a), s = sin(a), e = .72; return [Math.sign(c) * Math.pow(Math.abs(c), e) * t * f, y, Math.sign(s) * Math.pow(Math.abs(s), e) * w * (1 + (f - 1) * .3)]; };
  for (let j = 0; j < rows.length; j++) for (let i = 0; i <= n; i++) { const a = i / n * TAU, p = at(j, a), u = at(j, a + .04), u0 = at(j, a - .04), v = at(j + 1, a), v0 = at(j - 1, a), A = [u[0] - u0[0], u[1] - u0[1], u[2] - u0[2]], B = [v[0] - v0[0], v[1] - v0[1], v[2] - v0[2]]; let x = A[1] * B[2] - A[2] * B[1], y = A[2] * B[0] - A[0] * B[2], z = A[0] * B[1] - A[1] * B[0]; if (x * p[0] + z * p[2] < 0) { x = -x; y = -y; z = -z; } const L = hyp(x, y, z) || 1; P.push(...p); N.push(x / L, y / L, z / L); }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setIndex(I); return g;
}
/** a sleeve: rings one under the other, each [x, y, z, r], in one piece */
function arm(R) {
  const n = 12, P = [], N = [], I = []; for (const [x, y, z, r] of [...R, [...R.at(-1).slice(0, 3), .001]]) for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = cos(a), s = sin(a); P.push(x + c * r, y, z + s * r); N.push(c, 0, s); } const m = R.length; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setIndex(I); return g;
}
/** a jacket, a shirt, a dress or a robe on a hanger. y: the rail */
export function hung(k, x, y, z, len, c, o = {}) {
  const w = o.w || .215, t = o.t || .04, C = col(c), g = cloth([[y - .1, .035, .02], [y - .115, .075, .028], [y - .135, w * .8, t * .8], [y - .165, w, t], [y - .3, w * .93, t * 1.05], [y - .1 - len * .5, w * (o.waist || .9), t], [y - .1 - len * .8, w * (o.hem || .97), t * 1.12], [y - .1 - len, w * (o.hem || .98) * 1.03, t * 1.2]], o.wave ?? .09, o.folds || 5, x * 9);
  k.geo(g, M(x, 0, z), C, 0); g.dispose(); if (!o.bare) for (const s of [-1, 1]) { const a = o.arm || .6, P = [[0, -.128, .7, .012], [.001, -.142, .82, .034], [.004, -.19, .97, .047], [.01, -.34, 1.07, .046], [.016, -.48, 1.09, .042], [.02, -.14 - a, 1.02, .038]]; const g = arm(P.map(([p, q, e, f]) => [x + p, y + q, z + s * w * e, f])); k.geo(g, M(0, 0, 0), C, 0); g.dispose(); }
  if (o.lapel) k.b(x + t + .002, y - .1 - len * .46, z, .004, len * .34, .05, o.lapel); if (o.tie) k.b(x + t + .006, y - .1 - len * .62, z, .006, .03, w * 1.9, mul(C, .9));
  k.geo(new THREE.TorusGeometry(.021, .003, 6, 14, 4.4), M(x, y - .004, z, 0, HALF, 0), col(GOLD), .1, S); k.limb([x, y - .024, z], [x, y - .1, z], .003, .003, col(GOLD), .1, S, 5);
}
/** a rolled towel, lying along x */
export const roll = (k, x, y, z, c = '#fbf8f2', r = .055, l = .3, yaw = 0) => k.at(x, y + r, z, yaw, () => { k.geo(new THREE.CylinderGeometry(r, r, l, 18, 1, true), M(0, 0, 0, 0, 0, HALF), col(c), 0); for (const s of [-1, 1]) { for (const [q, e] of [[1, 1], [.72, .8], [.42, .9]]) k.geo(new THREE.CircleGeometry(r * q, 18), M(s * (l / 2 + (1 - q) * .004), 0, 0, 0, s * HALF, 0), mul(col(c), e), 0); } });
/** towels, folded, one on the other */
export const pile = (k, x, y, z, n = 3, w = .34, d = .22) => { for (let i = 0; i < n; i++) soft(k, x + sin(i * 2.4) * .004, y + .024 + i * .047, z, w - i * .008, .045, d - i * .006, .02, i === 1 ? '#e9dfcb' : '#fbf8f2', 0); };
/** little bottles for the skin and the hair */
export const jars = (k, x, y, z, n = 3) => { for (let i = 0; i < n; i++) { const h = [.13, .11, .09][i % 3], q = x + i * .072; lathe(k, q, y, z, [[0, 0], [.022, 0], [.025, .004], [.025, h * .72], [.011, h * .82], [.011, h * .9]], ['#2b3a34', '#7a4a22', '#e8e0d0'][i % 3], 16, .05, S); k.c(q, y + h * .9, z, .013, .024, GOLD, .1, 12, .013, SHINY); k.b(q, y + h * .22, z + .0252, .026, h * .32, .001, '#f4ecd8', .06); } };

/** x: its middle along the front wall. Inside it's all light */
export function wardrobe(k, x) {
  const W = 1.86, H = 2.52, D = .62, z = D / 2 + .01; k.b(x, 0, .045, W, H, .07, NUT, 0, WOOD); k.b(x, .58, .084, W - .1, 1.88, .006, '#b08a5c', .34); for (const s of [-1, 0, 1]) k.b(x + s * (W / 2 - .02), 0, z, .04, H, D, NUT, 0, WOOD); k.b(x, H - .05, z, W - .01, .05, D - .004, NUT, 0, WOOD); k.b(x, .1, z, W - .08, .46, D - .03, NUT, 0, WOOD); k.b(x, .0, z - .04, W - .1, .1, D - .1, '#15171f'); k.b(x, .56, z, W - .08, .02, D - .02, DARK, 0, SHINY); k.b(x, 2.1, z - .03, W - .08, .022, D - .08, NUT, 0, WOOD);
  for (const s of [-1, 1]) { k.b(x + s * W / 4, .335, D + .0015, W / 2 - .07, .2, .012, '#6a5240', 0, WOOD); k.b(x + s * W / 4, .115, D + .0015, W / 2 - .07, .2, .012, '#6a5240', 0, WOOD); for (const y of [.43, .21]) k.b(x + s * W / 4, y, D + .014, .2, .012, .012, GOLD, .15, SHINY); k.b(x + s * W / 4, 2.086, D - .1, W / 2 - .1, .012, .02, '#fff0d8', 3.2); k.limb([x + s * .05, 2.0, z], [x + s * (W / 2 - .04), 2.0, z], .012, .012, col(GOLD), .12, S, 8); k.b(x + s * (W / 2 - .045), .6, D - .04, .008, 1.46, .012, '#fff0d8', 2.6); }
  // long things on one side, short ones on the other with the shoes under them
  const l = x - W / 4, r = x + W / 4; hung(k, l - .3, 2.0, z, 1.2, '#14161c', { lapel: '#0c0d11' }); hung(k, l - .16, 2.0, z, 1.24, '#5a1f2c', { bare: 1, w: .15, waist: .62, hem: 1.5, wave: .2, folds: 7 }); hung(k, l - .02, 2.0, z, 1.15, '#c8b08a', { lapel: '#b89c74', tie: 1 }); hung(k, l + .13, 2.0, z, 1.18, '#1f4a52', { bare: 1, w: .16, waist: .66, hem: 1.35, wave: .18, folds: 6 }); hung(k, l + .28, 2.0, z, 1.05, '#23262e', { lapel: '#14161c' });
  ['#f7f3ea', '#dfe6ee', '#1f2c4a', '#f0e6d2', '#2a2d34', '#7a1f2c'].forEach((c, i) => hung(k, r - .34 + i * .135, 2.0, z, i === 2 || i === 4 ? .78 : .74, c, { lapel: i === 2 || i === 4 ? '#12151c' : 0, t: .033 }));
  for (let i = 0; i < 4; i++) { const X = r - .32 + i * .21, c = ['#0e0f12', '#3a2014', '#f0ece4', '#5a1f2c'][i]; for (const s of [-1, 1]) { soft(k, X + s * .045, .603, z + .1, .078, .046, .27, .02, c, .02, S); soft(k, X + s * .045, .633, z + .03, .066, .062, .12, .024, c, .02, S); k.b(X + s * .045, .58, z + .1, .08, .008, .274, '#17130f'); } } { const X = l; soft(k, X - .18, .66, z + .04, .34, .16, .24, .05, '#6a3a1e', .02, S); k.geo(new THREE.TorusGeometry(.07, .008, 7, 18, PI), M(X - .18, .73, z + .04), col('#4a2614'), 0); k.b(X - .18, .655, z + .162, .05, .03, .004, GOLD, .15, SHINY); }
  // boxes on the top shelf
  for (const [X, w, h, c] of [[l - .2, .38, .16, '#1f4a52'], [l + .2, .32, .22, '#e8dcc4'], [r + .16, .4, .14, '#5a1f2c']]) { k.b(X, 2.122, z - .03, w, h, .36, c); k.b(X, 2.122 + h * .72, z - .03, w + .012, h * .3, .372, mul(col(c), 1.12)); k.b(X, 2.122, z - .03 + .1812, .03, h * .7, .002, GOLD, .1); } { const X = r - .24; lathe(k, X, 2.122, z - .02, [[0, .0], [.15, .0], [.152, .006], [.1, .012], [.098, .1], [.08, .118], [0, .112]], '#c8b08a', 28, .02); lathe(k, X, 2.122, z - .02, [[.1015, .014], [.102, .04], [.1, .041]], '#23262e', 28, .02); }
  k.sol(x, z, W / 2, D / 2, H);
}

/** what's in a mirror on this side of the room: the ceiling's light, the big windows, and the floor */
function mirror(k, x, y, r) {
  const z = .037, band = (y0, y1, c, e, ax) => { for (let i = 0; i < 16; i++) { const a = y0 + (y1 - y0) * i / 16, b = y0 + (y1 - y0) * (i + 1) / 16, w = h => Math.sqrt(max(0, r * r - (h - y) ** 2)); const p = w(a), q = w(b); k.quad([x - p, a, z], [x + p, a, z], [x + q, b, z], [x - q, b, z], UVW, col(c), e, ax); } }; 
  band(y - r, y - .2, '#a8977c', .1, S); band(y - .2, y - .17, GOLD, .3, S); band(y - .17, y + .2, '#223250', 0, [7, 0]); band(y + .2, y + .225, '#ffd9a0', 1.8, S); band(y + .225, y + r, '#cfc3b0', .16, S); for (let i = -2; i <= 2; i++) { const X = x + i * .15 + .04, h = Math.sqrt(max(0, r * r - (Math.abs(X - x) + .006) ** 2)), a = max(y - .17, y - h), b = min(y + .2, y + h); if (b > a) k.b(X, a, z + .0012, .011, b - a, .001, GOLD, .12); }
}

/** over the bath: a gold moon coming up behind five rows of cut-out waves, lit from behind */
function moonrise(k, x, y, r) {
  k.geo(new THREE.CylinderGeometry(r, r, .012, 56), M(x, y, .034, HALF), col('#d8b878'), .1, S); k.geo(new THREE.TorusGeometry(r + .012, .009, 8, 60), M(x, y, .024), col('#ffe2b0'), 3); const C = ['#7fb4b8', '#4f8a94', '#2f6874', '#214e5a', '#173a46'], w = r * 1.75;
  C.forEach((c, j) => { const z = .05 + j * .014, y0 = y - r * .98 - j * .012, top = u => y - r * (.16 + j * .15) + .05 * sin(u * (7 + j * .9) + j * 1.9) * (1 - .1 * j) + .016 * sin(u * 17 + j), n = 34, W = w - j * .05; for (let i = 0; i < n; i++) { const a = -W + 2 * W * i / n, b = -W + 2 * W * (i + 1) / n, p = top(a * 2), q = top(b * 2); k.quad([x + a, y0, z], [x + b, y0, z], [x + b, q, z], [x + a, p, z], UVW, col(c), .05, S); k.quad([x + a, p, z], [x + b, q, z], [x + b, q, z - .011], [x + a, p, z - .011], UVW, col('#e8d6ae'), .2, S); } for (const e of [-1, 1]) { const a = x + e * W, h = top(e * W * 2); k.quad(e > 0 ? [a, y0, z] : [a, y0, z - .011], e > 0 ? [a, y0, z - .011] : [a, y0, z], e > 0 ? [a, h, z - .011] : [a, h, z], e > 0 ? [a, h, z] : [a, h, z - .011], UVW, col(c), 0, S); } });
}

/** everything between the glass wall and the ship's side, in the bedroom's own space */
export function ensuite(k) {
  // ---- the wall with the basins
  k.along('F', L => {
    const c = L - 1.7; k.b(c, .5, .27, 2.5, .3, .5, NUT, 0, WOOD); k.b(c, .8, .28, 2.56, .05, .54, DARK, 0, SHINY); k.b(c, .52, .24, 2.4, .014, .4, '#ffcf98', 2.4); k.b(c, .645, .5225, 2.44, .006, .006, GOLD, .15);
    for (const s of [-1, 1]) { const x = c + s * .62; lathe(k, x, .85, .28, [[0, 0], [.11, 0], [.125, .01], [.185, .1], [.2, .125], [.196, .129], [.188, .126], [.17, .1], [.11, .024], [.02, .018], [.018, .014, '#c9a86a'], [0, .014, '#c9a86a']], '#fbf8f2', 34, 0, S); k.limb([x, .85, .075], [x, 1.13, .075], .014, .013, col(GOLD), .1, S, 12); k.limb([x, 1.13, .075], [x, 1.145, .13], .013, .012, col(GOLD), .1, S, 12); k.limb([x, 1.145, .13], [x, 1.1, .21], .012, .01, col(GOLD), .1, S, 12); k.limb([x + .1, .85, .09], [x + .1, .91, .09], .014, .012, col(GOLD), .1, S, 10); k.limb([x + .1, .908, .09], [x + .1, .914, .16], .008, .006, col(GOLD), .1, S, 8); mirror(k, x, 1.72, .35); k.geo(new THREE.TorusGeometry(.37, .018, 10, 44), M(x, 1.72, .05), col('#fff0d8'), 3); }
    pile(k, c + 1.12, .85, .3, 3, .22, .3); jars(k, c - 1.2, .85, .2); k.b(c - 1.13, .85, .3, .3, .006, .11, GOLD, .1, SHINY); lathe(k, c + .3, .85, .38, [[0, 0], [.035, 0], [.05, .012], [.047, .015], [.03, .006], [0, .006]], '#e8e0d0', 20, .04, S); soft(k, c + .3, .866, .38, .05, .018, .034, .008, '#f4e8d4', .05); k.sol(c, .27, 1.28, .28, .9);
  }, 1);
  // ---- the side of the ship: two robes, the shower, and a picture over the bath
  k.along('L', () => {
    const a0 = 1.32, a1 = 2.46, m = (a0 + a1) / 2; for (const a of [.76, 1.02]) { k.limb([a, 1.86, .02], [a, 1.86, .1], .011, .009, col(GOLD), .1, S, 8); k.s(a, 1.86, .1, .015, GOLD, .1, 1, 10); k.at(a, 0, .1, HALF, () => hung(k, 0, 1.87, 0, 1.12, '#f8f4ea', { w: .15, t: .055, tie: 1, arm: .56, lapel: '#ece4d2' })); }
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) k.b(a0 + .29 + i * .57, .03 + j * 1.35, .02, .564, 1.344, .03, i === j ? STONE : '#e4ded3', 0, SHINY); k.b(m, .02, .012, a1 - a0, 2.7, .02, GOLD, .08);
    k.b(m, 2.18, .3, .012, .012, .52, GOLD, .1); k.limb([m, 2.3, .035], [m, 2.3, .56], .012, .012, col(GOLD), .12, S, 10); lathe(k, m, 2.262, .56, [[0, .0], [.165, .0], [.17, .005], [.168, .012], [.05, .016], [.014, .04], [0, .04]], GOLD, 40, .1, S); lathe(k, m, 2.262, .56, [[0, -.0006], [.158, -.0006]], '#8a744a', 40, .04, S);
    k.at(m, 1.12, .034, 0, () => { k.geo(new THREE.CylinderGeometry(.062, .066, .018, 30), M(0, 0, .009, HALF), col(GOLD), .1, S); k.geo(new THREE.CylinderGeometry(.026, .03, .04, 20), M(0, 0, .035, HALF), col(GOLD), .12, S); k.limb([0, .0, .05], [0, .075, .062], .008, .006, col(GOLD), .12, S, 8); }); k.limb([m + .3, 1.0, .06], [m + .3, 1.8, .06], .009, .009, col(GOLD), .1, S, 8); k.limb([m + .3, 1.62, .06], [m + .3, 1.7, .13], .012, .01, col(GOLD), .1, S, 8); k.limb([m + .3, 1.7, .1], [m + .3, 1.74, .16], .034, .036, col(GOLD), .1, S, 14);
    k.b(a0 + .27, 1.2, .09, .34, .016, .13, GOLD, .1, SHINY); jars(k, a0 + .19, 1.216, .09); k.b(a0 + .27, 1.192, .1, .32, .005, .02, '#fff0d8', 2.6); moonrise(k, 3.35, 1.72, .5);
  }, 1);
  k.b(.53, .008, -1.89, 1.02, .016, 1.12, DARK, 0, SHINY); k.b(.53, .0245, -1.42, .9, .003, .05, GOLD, .1, SHINY); k.glass.wall({ x: .04, z: -1.3, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, 1.02, .03, 2.2, 0, UVW, W1); k.b(1.07, 0, -1.3, .026, 2.22, .026, GOLD, .1, SHINY); k.b(.55, 2.2, -1.3, 1.02, .022, .026, GOLD, .1, SHINY); k.sol(.55, -1.3, .54, .04, 2.2); soft(k, 1.62, .018, -1.89, .56, .022, .84, .01, '#f6f0e2', 0);
  // ---- beside the bath: towels, a light, something to read by
  k.at(.36, 0, -4.02, 0, () => { lathe(k, 0, 0, 0, [[0, 0], [.15, 0], [.16, .02], [.12, .16], [.12, .3], [.17, .42], [.17, .44], [0, .44]], NUT, 26, 0); roll(k, 0, .44, -.06); roll(k, 0, .44, .055); roll(k, 0, .53, 0, '#e9dfcb'); k.sol(0, 0, .17, .17, .6); });
  k.b(1.2, .585, -3.35, .2, .018, 1.0, NUT, 0, WOOD); candle(k, 1.2, .603, -3.66, .12); lathe(k, 1.2, .603, -3.5, [[0, 0], [.03, 0], [.032, .004], [.03, .07], [.028, .071], [.026, .008], [0, .008]], '#d8e2e6', 18, .08, S); soft(k, 1.2, .616, -3.1, .15, .026, .16, .01, '#fbf8f2', 0); soft(k, 1.75, .018, -2.68, .86, .022, .4, .01, '#fbf8f2', 0);
}

/** the water itself */
export class Shower {
  constructor(p) { this.p = p; this.on = 0; this.k = 0; this.t = 0; }
  get R() { return this.p.P.bed; }
  start() { this.on = 1; if (this.m || !this.R.built) return; const g = new GB(), n = this.n = 150; this.q = []; for (let i = 0; i < n; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / n) * .15, l = .07 + random() * .16; this.q.push([sin(a) * r, cos(a) * r, random() * 2.24, l, 3.3 + random() * .9]); for (const [x, z] of [[.0017, 0], [0, .0017]]) { g.quad([-x, 0, -z], [x, 0, z], [x, 1, z], [-x, 1, -z], UVW, W1); g.quad([x, 0, z], [-x, 0, -z], [-x, 1, -z], [x, 1, z], UVW, W1); } } const m = this.m = new THREE.Mesh(g.build(), glassMat()), [X, Z] = this.p.ship.spot(this.R, .56, -1.89); m.position.set(X, this.R.fy + .02, Z); m.renderOrder = 4; m.layers.set(1); m.frustumCulled = false; m.userData.sea = 1; this.p.scene.add(m); this.P0 = m.geometry.attributes.position.array.slice(); const S0 = this.R.built.steam; this.s = [0, 1].map(i => ({ x: X, y: this.R.fy + .5 + i * .9, z: Z, s: .3 })); S0.push(...this.s); this.sl = S0; }
  stop() { this.on = 0; }
  off() { if (!this.m) return; this.p.scene.remove(this.m); this.m.geometry.dispose(); this.m = null; for (const q of this.s) { const i = this.sl.indexOf(q); if (i >= 0) this.sl.splice(i, 1); } }
  step(dt) {
    if (!this.m) return; if (!this.R.built || !this.R.shown) { this.off(); this.on = 0; return; } this.k = clamp(this.k + (this.on ? dt * 1.6 : -dt * 1.3), 0, 1); if (!this.on && this.k === 0) { this.off(); return; } this.p.trickle(.25); const A = this.m.geometry.attributes.position, P = A.array, Q = this.P0; let v = 0;
    for (let i = 0; i < this.n; i++) { const q = this.q[i]; q[2] -= q[4] * dt; if (q[2] < 0) { q[2] += 2.24; } const show = i < this.n * this.k ? 1 : 0, y0 = max(0, q[2] - q[3]), y1 = q[2], f = 1 + (2.24 - q[2]) * .12; for (let j = 0; j < 16; j++, v++) { P[v * 3] = Q[v * 3] + q[0] * f; P[v * 3 + 2] = Q[v * 3 + 2] + q[1] * f; P[v * 3 + 1] = show ? Q[v * 3 + 1] ? y1 : y0 : 0; } } A.needsUpdate = true;
  }
}

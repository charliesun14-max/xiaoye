// Furniture and tableware for the rooms, in place of the plain blocks in kit.js. Imported once by interiors.js.
// Every block gets softened edges at no cost in corners: the same 24 points as a box, pulled in a little, with the gaps filled.
import { col, THREE } from './core.js'; import { Kit, SHINY, SCREEN, FLOOR, STEEL } from './kit.js'; import { CARE } from './lean.js';

const K = Kit.prototype, TAU = Math.PI * 2, PI = Math.PI, C = c => typeof c === 'string' ? col(c) : c, mul = (c, f) => [c[0] * f, c[1] * f, c[2] * f], plain = K.b, SEG = CARE > 1 ? .7 : 1, n_ = n => Math.max(6, Math.round(n * SEG));

/** a block with soft edges. r: how far in the edges start. puff: how much the top and bottom swell, for cushions */
export function soft(k, x, y, z, sx, sy, sz, r, c, em = 0, ax = k.ax) {
  c = C(c); r = Math.min(r, sx * .45, sy * .45, sz * .45); const h = [sx / 2, sy / 2, sz / 2], v = k.v, id = (i, a) => v + i * 3 + a, q = .7071;
  for (let i = 0; i < 8; i++) { const s = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]; for (let a = 0; a < 3; a++) { const p = s.map((t, j) => t * (h[j] - (j === a ? 0 : r))), N = s.map((t, j) => j === a ? t : t * .16); const l = Math.hypot(...N); k.vx(x + p[0], y + p[1], z + p[2], N[0] / l, N[1] / l, N[2] / l, c, em, ax); } }
  const face = (a, b, d, e, n) => { const P = k.p, A = a * 3, B = b * 3, D = d * 3, u = [P[B] - P[A], P[B + 1] - P[A + 1], P[B + 2] - P[A + 2]], w = [P[D] - P[A], P[D + 1] - P[A + 1], P[D + 2] - P[A + 2]], o = (u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2] > 0; o ? k.tri(a, b, d) : k.tri(a, d, b); if (e >= 0) o ? k.tri(a, d, e) : k.tri(a, e, d); };
  for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, d = (a + 2) % 3, B = 1 << b, D = 1 << d, A = 1 << a; for (const s of [0, A]) { const n = [0, 0, 0]; n[a] = s ? 1 : -1; face(id(s, a), id(s | B, a), id(s | B | D, a), id(s | D, a), n); }
    for (const s of [0, B, D, B | D]) { const n = [0, 0, 0]; n[b] = s & B ? q : -q; n[d] = s & D ? q : -q; face(id(s, b), id(s | A, b), id(s | A, d), id(s, d), n); } }
  for (let i = 0; i < 8; i++) face(id(i, 0), id(i, 1), id(i, 2), -1, [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]); return k;
}
/** turned on a lathe, bottom to top: [[radius, height, color?], ...]. A point given twice makes a sharp edge */
export function lathe(k, x, y, z, pts, c, seg = 14, em = 0, ax = k.ax) {
  seg = n_(seg); let cc = C(c); const run = l => { if (l.length < 2) return; const v = k.v, m = l.length; for (let j = 0; j < m; j++) { const a = l[Math.max(0, j - 1)], b = l[Math.min(m - 1, j + 1)], dr = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dr, dy) || 1, q = l[j][2] ? C(l[j][2]) : cc; for (let i = 0; i < seg; i++) { const t = i / seg * TAU, s = Math.sin(t), o = Math.cos(t); k.vx(x + o * l[j][0], y + l[j][1], z + s * l[j][0], o * dy / L, -dr / L, s * dy / L, q, em, ax); } }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < seg; i++) { const a = v + j * seg + i, b = v + j * seg + (i + 1) % seg, u = a + seg, w = b + seg; if (l[j][0] > 1e-4) k.tri(a, u, b); if (l[j + 1][0] > 1e-4) k.tri(b, u, w); } };
  let l = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (a[0] === b[0] && a[1] === b[1]) { run(l); l = [b]; } else l.push(b); } run(l); return k;
}
/** a rod through several points */
const rod = (k, P, r, c, seg = 6, ax = k.ax) => { c = C(c); for (let i = 1; i < P.length; i++) k.tube(...P[i - 1], ...P[i], r, r, seg, c, 0, ax, i === 1 || i === P.length - 1); };
const shiny = [SHINY, 0], cloth = [0, 0];

// every block that isn't tiny, huge, glowing or a floor
K.b = function (x, y, z, sx, sy, sz, c, em = 0, k) {
  const lo = Math.min(sx, sy, sz), hi = Math.max(sx, sy, sz), kd = k ?? this.ax[0]; if (em > .02 || CARE > 2 || lo < .035 && hi < .3 || lo < .02 || hi > 2.8 || kd === FLOOR || kd === SCREEN || this.ax[1] >= 3) return plain.call(this, x, y, z, sx, sy, sz, c, em, k);
  soft(this, x, y + sy / 2, z, sx, sy, sz, Math.min(.014, lo * .22), c, em, k === undefined ? this.ax : [k, 0]);
};

K.stool = function (x, z, c = '#c4281c', h = .45, back = false) {
  if (this.R.street) { // the plastic stool of every night market: a pinched square top, four splayed legs, a rail
    const q = C(c); lathe(this, x, h - .03, z, [[.15, -.03], [.155, 0], [.14, .03], [.05, .024], [.028, .024], [0, .012, mul(q, .4)]], q, 12, 0, shiny); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, o = Math.cos(a), s = Math.sin(a); this.tube(x + o * .185, 0, z + s * .185, x + o * .125, h - .04, z + s * .125, .02, .026, 5, mul(q, .86), 0, shiny, 0); } lathe(this, x, h * .42, z, [[.158, 0], [.166, .012], [.158, .024]], mul(q, .8), 12, 0, shiny);
  } else {
    const q = C(c), r = .165; lathe(this, x, h, z, [[.11, -.068], [r - .008, -.062], [r, -.05], [r, -.034], [r - .012, -.014], [r * .7, 0], [0, .006]], q, 14, 0, shiny); this.c(x, h - .076, z, r - .012, .012, this.P.b, 2.6, 12);
    lathe(this, x, 0, z, [[.165, 0], [.165, .01], [.15, .018], [.05, .034], [.026, .07], [.026, h * .52], [.036, h * .54], [.036, h - .07]], '#c8ccd8', 12, 0, shiny); if (h > .58) { for (let i = 0; i < 2; i++) rod(this, [[x - (i ? 0 : .13), h * .34, z - (i ? .13 : 0)], [x + (i ? 0 : .13), h * .34, z + (i ? .13 : 0)]], .008, '#aeb4c0', 5, shiny); lathe(this, x, h * .34, z, [[.13, -.011], [.141, 0], [.13, .011], [.119, 0], [.13, -.011]], '#c8ccd8', 14, 0, shiny); }
  }
  this.sol(x, z, .13, .13, h);
};

/** a bent sheet: the back of a chair. w wide, from y0 to y1, leaning back by lean, wrapping forward by wrap */
const sheet = (k, w, y0, y1, z0, lean, wrap, th, c, ax) => { const N = 6, v = k.v, q = C(c); for (const f of [1, -1]) for (let j = 0; j < 3; j++) { const t = j / 2, W = w * (j === 2 ? .84 : j ? 1 : .92); for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, X = u * W / 2, Z = z0 - lean * t + wrap * u * u + f * th / 2, nx = -u * wrap * 4 / W, l = Math.hypot(nx, 1); k.vx(X, y0 + (y1 - y0) * t - (j === 2 ? u * u * u * u * .035 : 0), Z, f * nx / l, f * lean * .5, f / l, q, 0, ax); } }
  const n = N + 1, o = 3 * n; for (let j = 0; j < 2; j++) for (let i = 0; i < N; i++) { const a = v + j * n + i, b = a + 1, d = a + n, e = d + 1; k.tri(a, b, e); k.tri(a, e, d); k.tri(a + o, e + o, b + o); k.tri(a + o, d + o, e + o); }
  const rim = [...Array(n).keys(), ...[1, 2].map(j => j * n + N), ...[...Array(N).keys()].map(i => 2 * n + N - 1 - i), n]; for (let i = 0; i < rim.length; i++) { const a = v + rim[i], b = v + rim[(i + 1) % rim.length]; k.tri(a, a + o, b + o); k.tri(a, b + o, b); } };
K.chair = function (x, z, yaw = 0, c = '#8a5a34', seat = null) {
  this.at(x, 0, z, yaw, () => { const q = C(c), leg = mul(q, .62); soft(this, 0, .44, .005, .43, .05, .42, .02, seat || c, 0, shiny); if (seat) soft(this, 0, .405, .005, .41, .025, .4, .008, leg, 0, shiny); this.b(0, .412, .216, .36, .008, .008, this.P.a, 2.4);
    for (const s of [-1, 1]) { this.tube(s * .19, 0, .19, s * .165, .42, .165, .012, .019, 6, leg, 0, shiny, 0); this.tube(s * .19, 0, -.23, s * .17, .44, -.18, .012, .019, 6, leg, 0, shiny, 0); this.tube(s * .17, .43, -.185, s * .165, .62, -.215, .017, .013, 6, leg, 0, shiny, 0); } for (const s of [-1, 1]) this.tube(s * .18, .2, .18, s * .18, .2, -.21, .008, .008, 5, leg, 0, shiny, 0);
    sheet(this, .43, .58, .96, -.215, .07, .05, .022, c, shiny); this.b(0, .566, -.21, .3, .008, .008, this.P.a, 2.2); this.sol(0, 0, .2, .2, .9); });
};
K.sofa = function (x, z, w, yaw, c = '#7a3a3a') {
  this.at(x, 0, z, yaw, () => { const q = C(c), d = mul(q, .72), n = Math.max(1, Math.round((w - .3) / .65)), cw = (w - .34) / n; for (const s of [-1, 1]) for (const f of [-.32, .32]) this.tube(s * (w / 2 - .12), 0, f, s * (w / 2 - .12), .1, f, .016, .024, 6, C('#1c1a1e'), 0, shiny, 0);
    soft(this, 0, .215, 0, w - .04, .23, .78, .03, d, 0, cloth); soft(this, 0, .53, -.36, w - .06, .58, .14, .06, d, 0, cloth);
    for (let i = 0; i < n; i++) { const X = -w / 2 + .17 + cw * (i + .5); soft(this, X, .4, .06, cw - .012, .17, .66, .05, q, 0, cloth); soft(this, X, .478, .06, cw - .14, .03, .5, .014, mul(q, 1.06), 0, cloth); const v = this.v; soft(this, X, .67, -.2, cw - .016, .4, .17, .065, q, 0, cloth); for (let j = v; j < this.v; j++) this.p[j * 3 + 2] -= (this.p[j * 3 + 1] - .5) * .24; }
    for (const s of [-1, 1]) { const X = s * (w / 2 - .085); soft(this, X, .35, 0, .16, .5, .82, .03, q, 0, cloth); this.limb([X, .6, -.36], [X, .6, .36], .095, .095, q, 0, cloth, n_(10)); } // rolled arms
    this.b(0, .095, .392, w - .1, .012, .012, this.P.a, 3); this.b(0, .815, -.436, w - .1, .012, .012, this.P.b, 2.6); this.sol(0, 0, w / 2, .4, .85); });
};
K.table = function (x, z, w = 1.1, d = .7, c = '#d8dcdd', leg = '#8f979a', y = .74) {
  const g = this.P.a, L = C(leg); soft(this, x, y - .016, z, w, .032, d, .011, c, 0, shiny); soft(this, x, y - .062, z, w - .1, .05, d - .1, .01, mul(C(c), .6), 0, shiny); for (const s of [-1, 1]) { this.b(x, y - .042, z + s * (d / 2 - .02), w - .05, .01, .01, g, 2.4); this.b(x + s * (w / 2 - .02), y - .042, z, .01, .01, d - .05, g, 2.4); for (const t of [-1, 1]) { const X = x + s * (w / 2 - .09), Z = z + t * (d / 2 - .09); this.tube(X + s * .015, 0, Z + t * .015, X, y - .05, Z, .014, .024, 7, L, 0, shiny, 0); this.c(X + s * .015, 0, Z + t * .015, .02, .012, '#1c1d20', 0, 7); } }
  this.sol(x, z, w / 2, d / 2, y);
};
K.round = function (x, z, r = .4, c = '#d9c3a0', y = .74) {
  lathe(this, x, y, z, [[r * .9, -.04], [r - .006, -.03], [r, -.018], [r - .004, -.006], [r - .018, 0], [r - .018, 0], [0, 0]], c, 24, 0, shiny); if (r > .1) this.c(x, y - .052, z, r * .84, .01, this.P.a, 2.4, 20);
  const b = r * .56; lathe(this, x, 0, z, [[b, 0], [b, .012], [b * .92, .024], [b * .4, .045], [.034, .1], [.028, .2], [.028, y - .16], [.05, y - .08], [r * .34, y - .045]], '#aeb4c0', 14, 0, shiny); if (r > .1) this.c(x, .004, z, b + .006, .008, this.P.b, 2.2, 14); this.sol(x, z, r * .85, r * .85, y);
};

// ---- on the table
/** what's in a bowl goes by its color: rice is a white mound, anything else is soup, noodles, an egg and greens */
K.bowl = function (x, y, z, c = '#c4281c', f = '#c9762a', k = 1) {
  const q = C(c), R = .105 * k, h = .075 * k, F = C(f), rice = Math.min(...F) > .55, seg = 14, in_ = mul(q, 1.25).map(v => Math.min(1, v)); lathe(this, x, y, z, [[.046 * k, 0], [.046 * k, .01 * k], [.05 * k, .012 * k], [.082 * k, .034 * k], [R - .004 * k, h - .006 * k], [R, h], [R, h], [R - .007 * k, h, in_], [.09 * k, h * .72, in_]], q, seg, 0, shiny);
  if (rice) { lathe(this, x, y, z, [[.092 * k, h * .78], [.078 * k, h * 1.12], [.045 * k, h * 1.42], [0, h * 1.5]], F, seg); } else {
    lathe(this, x, y, z, [[.093 * k, h * .78], [0, h * .79]], F, seg, 0, shiny); const a0 = (x * 37 + z * 91) % TAU, N = C('#d9b878'); for (let i = 0; i < 5; i++) { const a = a0 + i * 1.25, r = (.03 + i % 3 * .013) * k, P = []; for (let j = 0; j < 5; j++) { const t = a + j * .62; P.push([x + Math.cos(t) * r, y + h * (.8 + (j === 2 ? .12 : .04)), z + Math.sin(t) * r]); } for (let j = 1; j < 5; j++) this.tube(...P[j - 1], ...P[j], .0055 * k, .0055 * k, 4, N, 0, cloth, 0); }
    const e = a0 + 2.2, ex = x + Math.cos(e) * .045 * k, ez = z + Math.sin(e) * .045 * k; lathe(this, ex, y + h * .84, ez, [[.027 * k, 0], [.026 * k, .012 * k], [.015 * k, .016 * k], [.015 * k, .016 * k], [.013 * k, .018 * k, '#e08a1c'], [0, .021 * k, '#e08a1c']], '#f0ebe0', 9, 0, shiny);
    for (let i = 0; i < 6; i++) { const a = a0 + 3.6 + i * .42, r = (.03 + i % 3 * .02) * k; this.cube(x + Math.cos(a) * r, y + h * .95, z + Math.sin(a) * r, .014 * k, .006 * k, .008 * k, C(i % 2 ? '#4f8a3a' : '#7cae4a'), 0, cloth, 'FBLRT'); } }
  if (!rice || k > 1) for (const s of [0, 1]) this.tube(x - .13 * k, y + h + .004, z + (.03 + s * .014) * k, x + .125 * k, y + h + .004, z + (.012 + s * .02) * k, .0035 * k, .0022 * k, 4, C('#5a2c1a'), 0, shiny, 1); // chopsticks across the rim
};
K.cup = function (x, y, z, c = '#fff', r = .035, h = .1) {
  const q = C(c), pale = Math.min(...q) > .5, tea = pale ? '#a8702e' : mul(q, .8), low = h < .075; lathe(this, x, y, z, low ? [[r * .5, 0], [r * .56, .004], [r * .92, h * .5], [r, h], [r, h], [r * .9, h], [r * .82, h * .74, mul(q, .8)]] : [[r * .74, 0], [r * .8, .004], [r * .97, h * .96], [r, h], [r, h], [r * .9, h], [r * .88, h * .84, mul(q, .8)]], q, 11, 0, shiny); lathe(this, x, y, z, [[r * (low ? .84 : .89), h * .82], [0, h * .825]], tea, 11, 0, shiny);
};
K.bottle = function (x, y, z, c = '#2f8a4a', h = .24) {
  const r = .032; lathe(this, x, y, z, [[r * .9, 0], [r, .006], [r, h * .5], [r * .86, h * .62], [r * .42, h * .76], [r * .38, h * .92], [r * .38, h * .92], [r * .48, h * .925, '#c9a24a'], [r * .48, h, '#c9a24a'], [0, h, '#c9a24a']], c, 10, 0, shiny); lathe(this, x, y, z, [[r + .001, h * .16], [r + .001, h * .42]], '#d8cba8', 10, 0, cloth);
};
K.pot = function (x, y, z, r = .26, h = .36, soup = '#7a2f14', st = true) {
  lathe(this, x, y, z, [[r * .9, 0], [r * .97, .012], [r, .035], [r, h - .02], [r + .012, h - .012], [r + .012, h], [r - .002, h + .002], [r - .01, h - .01], [r - .01, h * .8, '#6a7074']], STEEL, 18, 0, shiny); lathe(this, x, y, z, [[r - .01, h - .035], [r * .6, h - .032], [0, h - .035]], soup, 18, .02, shiny);
  for (const s of [-1, 1]) { const X = x + s * r, Y = y + h * .76, e = s * .045; rod(this, [[X, Y, z - .06], [X + e, Y + .012, z - .05], [X + e, Y + .012, z + .05], [X, Y, z + .06]], .008, '#8f979a', 5, shiny); } for (let i = 0; i < 5; i++) { const a = i * 2.4 + x * 9, q = r * (.25 + i % 3 * .22); this.ball(x + Math.cos(a) * q, y + h - .034, z + Math.sin(a) * q, r * .09, C(i % 2 ? '#c98a4a' : '#5f7f3a'), 0, cloth, .55, 6); }
  if (st) this.steam.push({ x, y: y + h, z, s: r * 2 });
};
/** leaves that rise, arch over and come to a point, folded down the middle. Some plants have long blades, some broad leaves on stalks */
K.leaves = function (x, y, z, s, n, c = ['#3f7a3a', '#2f6334', '#5a9a48']) {
  const r = this.r, a0 = r() * 6, broad = r() < .45, ROW = broad ? [[.02, .0, .06], [.42, .62, .1], [.66, .84, 1], [.86, .8, .85], [1.05, .62, .04]] : [[.02, 0, .55], [.2, .5, 1], [.52, .84, .8], [1, .8, .04]]; n = Math.round(n * (broad ? 1.1 : 2));
  for (let i = 0; i < n; i++) { const a = a0 + i * 2.4 + r() * .5, l = (.22 + r() * .4) * s, up = (.4 + r() * .6) * s, w = broad ? Math.min(.085 * s, .11) : Math.min(.03 * s, .042), dx = Math.cos(a), dz = Math.sin(a), k = col(r.pick(c)), v = this.v, m = ROW.length;
    ROW.forEach(([d, h, q], j) => { const X = x + dx * l * d, Y = y + up * h, Z = z + dz * l * d, W = w * q, f = .55 + .75 * j / (m - 1), e = mul(k, f); this.vx(X - dz * W, Y + W * .35, Z + dx * W, dz * .3, .95, -dx * .3, e, 0, cloth); this.vx(X, Y, Z, dx * .3, .95, dz * .3, mul(k, f * 1.35), 0, cloth); this.vx(X + dz * W, Y + W * .35, Z - dx * W, -dz * .3, .95, dx * .3, e, 0, cloth); });
    for (let j = 0; j < m - 1; j++) for (const o of [0, 1]) { const A = v + j * 3 + o, B = A + 1, D = A + 3, E = A + 4; this.tri(A, B, E); this.tri(A, E, D); this.tri(A, E, B); this.tri(A, D, E); } }
};
K.plant = function (x, z, s = 1, pot = '#a5552f') {
  lathe(this, x, 0, z, [[.12 * s, 0], [.135 * s, .012 * s], [.178 * s, .225 * s], [.178 * s, .225 * s], [.198 * s, .23 * s], [.202 * s, .28 * s], [.202 * s, .28 * s], [.182 * s, .28 * s], [.176 * s, .25 * s]], pot, 16, 0, shiny); lathe(this, x, 0, z, [[.177 * s, .25 * s], [0, .262 * s]], '#2a1d14', 12); if (this.neo) this.c(x, .215 * s, z, .184 * s, .01, this.P.a, 3, 14); this.leaves(x, .26 * s, z, s, 9 + (this.r() * 5 | 0)); this.sol(x, z, .17 * s, .17 * s, .9);
};
K.register = function (x, y, z, yaw = 0) { // a till: cash drawer, tilted screen, card reader on its cord
  this.at(x, y, z, yaw, () => { soft(this, 0, .05, 0, .36, .1, .36, .012, '#24262a', 0, shiny); plain.call(this, 0, .02, .181, .3, .055, .004, '#3a3d44', 0, SHINY); plain.call(this, 0, .06, .184, .06, .008, .006, '#9aa0a8'); this.tube(0, .1, -.05, 0, .2, -.03, .028, .02, 8, C('#24262a'), 0, shiny, 0); soft(this, 0, .285, -.014, .33, .22, .026, .009, '#17181b', 0, shiny); this.pic('code', 0, .19, .001, .19, .9, .3, SCREEN);
    soft(this, .25, .018, .08, .08, .034, .14, .009, '#1b1c20', 0, shiny); plain.call(this, .25, .035, .045, .06, .002, .04, '#5fd0b0', .7); for (let i = 0; i < 6; i++) plain.call(this, .232 + i % 3 * .018, .035, .092 + (i / 3 | 0) * .022, .012, .004, .014, '#8a9098'); rod(this, [[.24, .02, .01], [.2, .012, -.06], [.12, .03, -.1]], .004, '#111', 4); });
};

/** somebody sitting down with their phone. kit.js would stand them up in the middle of the bench */
/** a flat board cut to an outline of [z, y] points, thick along x */
function board(k, x, th, out, c, edge = c, em = 0) {
  c = C(c); edge = C(edge); const n = out.length, P = out.map(p => new THREE.Vector2(p[0], p[1])), T = THREE.ShapeUtils.triangulateShape(P, []), up = THREE.ShapeUtils.area(P) > 0 ? 1 : -1;
  for (const s of [-1, 1]) { const v = k.v; for (const p of out) k.vx(x + s * th / 2, p[1], p[0], s, 0, 0, c, 0, k.ax); for (const t of T) { const [a, b, d] = t, w = (P[b].x - P[a].x) * (P[d].y - P[a].y) - (P[b].y - P[a].y) * (P[d].x - P[a].x) > 0; w === s < 0 ? k.tri(v + a, v + b, v + d) : k.tri(v + a, v + d, v + b); } }
  for (let i = 0; i < n; i++) { const a = out[i], b = out[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nz = (b[1] - a[1]) / L * up, ny = -(b[0] - a[0]) / L * up, lit = a[2] ? em : 0, v = k.v; for (const p of [a, b]) for (const s of [-1, 1]) k.vx(x + s * th / 2, p[1], p[0], 0, ny, nz, edge, lit, k.ax); up > 0 ? (k.tri(v, v + 1, v + 2), k.tri(v + 1, v + 3, v + 2)) : (k.tri(v, v + 2, v + 1), k.tri(v + 1, v + 2, v + 3)); }
}
/** an arcade machine facing +z: shaped sides with a lit edge, sloping controls, coin door. The screen itself is hung by whoever calls, at z .155 */
K.cabinet = function (c, glow) {
  const D = '#15161b', side = [[-.36, .02], [.3, .02], [.3, .1], [.36, .14, 1], [.36, .86, 1], [.42, .94, 1], [.41, 1.0, 1], [.2, 1.07, 1], [.17, 1.14, 1], [.19, 1.66, 1], [.3, 1.73, 1], [.3, 1.96, 1], [-.12, 1.96], [-.36, 1.72]];
  for (const s of [-1, 1]) board(this, s * .36, .035, side, c, glow, 1.1);
  this.b(0, .02, -.03, .69, .1, .6, D); this.b(0, .12, 0, .69, .74, .68, D); this.b(0, .86, -.1, .69, .8, .46, D); this.b(0, 1.66, -.06, .69, .28, .58, D); // the body between them
  const q = (z0, y0, z1, y1, w0, w1, co, em = 0) => { const v = this.v, L = Math.hypot(z1 - z0, y1 - y0), ny = -(z1 - z0) / L, nz = (y1 - y0) / L; co = C(co); for (const [w, y, z] of [[w0, y0, z0], [w1, y1, z1]]) for (const s of [-1, 1]) this.vx(s * w, y, z, 0, ny, nz, co, em, this.ax); this.tri(v, v + 1, v + 3); this.tri(v, v + 3, v + 2); };
  q(.34, .86, .4, .94, .342, .342, D); q(.4, .94, .395, .985, .342, .342, glow, .9); { const v = this.v, co = C('#23252d'); for (const [y, z] of [[.985, .395], [1.06, .19]]) for (const s of [-1, 1]) this.vx(s * .342, y, z, 0, .94, .34, co, 0, this.ax); this.tri(v, v + 1, v + 3); this.tri(v, v + 3, v + 2); }
  const top = z => .985 + (.395 - z) * .366, but = (x, z, co, r = .017) => this.c(x, top(z) - .004, z, r, .016, co, 1.1, 10);
  for (const [x, a, b] of [[-.2, '#ff3a4a', '#ffe14d'], [.13, '#46b8ff', '#3ee07a']]) { this.c(x - .05, top(.29) - .002, .29, .032, .006, '#0b0c10', 0, 12); this.limb([x - .05, top(.29), .29], [x - .05, top(.29) + .07, .285], .006, .006, C('#b8bcc4'), 0, [0, 0], 6); this.s(x - .05, top(.29) + .08, .285, .021, a, .35); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) but(x + .03 + i * .045, .31 - j * .05 + (i === 1 ? -.008 : 0), j ? a : b); }
  for (const x of [-.02, .02]) but(x, .215, '#ffffff', .009);
  this.b(-.315, 1.09, .13, .06, .6, .035, '#0a0a10'); this.b(.315, 1.09, .13, .06, .6, .035, '#0a0a10'); this.b(0, 1.655, .14, .69, .05, .06, '#0a0a10'); this.b(0, 1.08, .125, .6, .59, .02, '#0a0a10');
  q(.2, 1.67, .285, 1.735, .342, .342, '#23252d'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) this.c(s * .2 + (i - 1) * .05, 1.683 + .0, .235, .016, .012, '#07080a', 0, 8);
  this.b(0, 1.735, .22, .685, .2, .075, glow, 1.6); this.b(0, 1.725, .245, .69, .014, .065, D); this.b(0, 1.931, .245, .69, .014, .065, D);
  this.b(0, .3, .336, .4, .4, .014, '#3a3e46'); for (const s of [-1, 1]) { this.b(s * .095, .33, .345, .17, .33, .012, '#22252b'); this.b(s * .095, .56, .353, .05, .07, .01, '#ff3a2a', 1.3); this.b(s * .095, .58, .36, .006, .034, .006, '#0b0c10'); this.b(s * .095, .38, .353, .06, .05, .008, '#0b0c10'); }
};
const folk = K.folk; K.folk = function (x, z, yaw, pose = 'stand', o = {}) {
  if (pose !== 'phone' || !(o.seat > .2 && o.seat < .8) || this.R.empty) return folk.call(this, x, z, yaw, pose, o);
  const k = .97, y = o.seat + .06 + .5 * k - .19, v = this.v; folk.call(this, x, z, yaw, 'eat', { ...o, k }); this.at(x, 0, z, yaw, () => { plain.call(this, .06, y, .4, .075, .14, .01, '#111'); plain.call(this, .06, y + .008, .393, .065, .12, .004, '#8fd0ff', 1.4); }); this.skip.push([v, this.v]);
};

/** the rooms come in many sizes, so in the small ones a standing customer can end up inside a sofa or a counter. Step them out of it */
const finish = K.finish; K.finish = function () {
  if (!this.fin) for (const [v0, v1] of this.skip) this.step(v0, v1); return finish.call(this);
};
K.step = function (v0, v1) {
  const p = this.p; let lo = 9, x0 = 99, x1 = -99, z0 = 99, z1 = -99; for (let i = v0 * 3; i < v1 * 3; i += 3) if (p[i + 1] < lo) lo = p[i + 1]; if (lo > .1) return; for (let i = v0 * 3; i < v1 * 3; i += 3) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 2]); z1 = Math.max(z1, p[i + 2]); }
  const q = this.people.find(q => q.y > 1.35 && q.x > x0 && q.x < x1 && q.z > z0 && q.z < z1); if (!q || q.moved) return; const near = b => Math.abs(b.x - q.x) < .06 && Math.abs(b.z - q.z) < .06, own = b => Math.abs(b.h - 1.2) < .001 && Math.abs(b.x - q.x) < .25 && Math.abs(b.z - q.z) < .25;
  const solid = this.boxes.filter(b => b.y < .4 && b.h > .2 && b.h < 2.6), hit = (x, z, m) => solid.find(b => !own(b) && Math.abs(x - b.x) < b.hx + m && Math.abs(z - b.z) < b.hz + m), on = hit(q.x, q.z, -.05); if (!on || near(on) && on.h > 1.5) return; // a dummy in a shop window has a box of its own
  const m = .24, out = []; for (let d = .1; d < 2.2; d += .1) for (let a = 0; a < 16; a++) out.push([q.x + Math.cos(a * PI / 8) * d, q.z + Math.sin(a * PI / 8) * d]); const to = out.find(([x, z]) => x > .35 && x < this.w - .35 && z < -.35 && z > .35 - this.D && !hit(x, z, m) && !this.people.some(o => o !== q && Math.hypot(o.x - x, o.z - z) < .5)); if (!to) return;
  const dx = to[0] - q.x, dz = to[1] - q.z, mine = this.boxes.find(own); for (let i = v0 * 3; i < v1 * 3; i += 3) { p[i] += dx; p[i + 2] += dz; } if (mine) { mine.x += dx; mine.z += dz; } q.x += dx; q.z += dz; q.moved = 1;
};

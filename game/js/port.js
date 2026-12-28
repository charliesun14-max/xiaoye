// The container port north of the pier: what you look at from the bow when she leaves, and the first lights you see coming in.
// Nobody can walk there from the city; from a helicopter you can. Everything that stands still is one mesh, and the floodlights are painted into the colors.
import { THREE, GB, col, mul, rng, clamp, UVW, TAU } from './core.js';
import { solid, PROM } from './plan.js';
import { CITY } from './where.js';
import { CARE } from './lean.js';
import { K } from './hull.js';

const { max, min, abs, sin, cos, hypot: hyp } = Math, X0 = PROM.x0, L = 6.06, W = 2.44, H = 2.6;
/** the quay ends at `s` on the city side and at `n` out at sea; `e` is where the yards stop */
export const PORT = { s: -604, n: -880, e: 330 };
const SKIN = { taipei: ['#aeb7c2', '#ff3aa8', '#2fd0ff'], seoul: ['#3f72ae', '#2fd0ff', '#ffb02a'], shanghai: ['#b8483c', '#ffb02a', '#ff3aa8'] }[CITY] || ['#aeb7c2', '#ff3aa8', '#2fd0ff'];
const BOX = ['#96442f', '#2f5878', '#48705a', '#a8662f', '#84888c', '#c2beb2', '#5a3a5e', '#2f666e', '#84344a', '#a88f45', '#2f3c5c', '#6e4a3a'].map(c => col(c)), DARK = col('#1c2230'), STEEL = col(SKIN[0]), A = col(SKIN[1]), B = col(SKIN[2]);
const MAST = []; for (const x of [-341, -262, -183, -104, -25, 54, 133, 212]) for (const z of [-642, -716, -790, -866]) MAST.push([x, z]);
/** how much floodlight falls here */
const lit = (x, y, z) => { let v = 0; for (const [a, b] of MAST) { const d = hyp(x - a, z - b, (y - 26) * .7); v += Math.exp(-((d / 27) ** 2)); } return .05 + min(1, v) * .62; };

/** one container's worth of box, only the sides nobody stands against. o: which of its neighbors are missing: [-x, +x, -z, +z, top] */
function crate(g, x, y, z, l, c, o) {
  const x0 = x - W / 2 + .04, x1 = x + W / 2 - .04, z0 = z - l / 2 + .05, z1 = z + l / 2 - .05, y1 = y + H - .04, q = (a, b, d, e, s) => g.quad(a, b, d, e, UVW, mul(c, s), lit((a[0] + d[0]) / 2, y, (a[2] + d[2]) / 2), K.yard);
  if (o[0]) q([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], .86); if (o[1]) q([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], .92); if (o[2]) q([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], .74); if (o[3]) q([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], .8); if (o[4]) q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 1);
}
/** a whole stack in one color, for the ones that are a long way off. o: how high the neighbors are */
function tower(g, x, z, l, h, c, o) {
  const x0 = x - W / 2 + .04, x1 = x + W / 2 - .04, z0 = z - l / 2 + .05, z1 = z + l / 2 - .05, e = lit(x, h * .7, z), q = (a, b, d, f, s) => g.quad(a, b, d, f, UVW, mul(c, s), e, K.yard);
  if (o[0] < h) q([x0, o[0], z0], [x0, o[0], z1], [x0, h, z1], [x0, h, z0], .86); if (o[1] < h) q([x1, o[1], z1], [x1, o[1], z0], [x1, h, z0], [x1, h, z1], .92); if (o[2] < h) q([x1, o[2], z0], [x0, o[2], z0], [x0, h, z0], [x1, h, z0], .74); if (o[3] < h) q([x0, o[3], z1], [x1, o[3], z1], [x1, h, z1], [x0, h, z1], .8); q([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], 1);
}
/** a block of them: nx across, nz along, up to `hi` high */
function block(g, r, x, z, nx, nz, hi, far) {
  const l = L * 2, h = Array.from({ length: nx }, () => Array.from({ length: nz }, () => 0)); for (let j = 0; j < nz; j++) { const m = r.range(.35, 1.05); for (let i = 0; i < nx; i++) h[i][j] = clamp(Math.round(hi * m + r.range(-1.2, 1)), 0, hi); }
  const at = (i, j) => h[i]?.[j] || 0; let top = 0; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const n = h[i][j], px = x + i * (W + .3), pz = z + j * (l + .5); top = max(top, n); if (far) { if (n) tower(g, px, pz, l, n * H, mul(r.pick(BOX), 1), [at(i - 1, j) * H, at(i + 1, j) * H, at(i, j - 1) * H, at(i, j + 1) * H]); continue; } for (let k = 0; k < n; k++) crate(g, px, .02 + k * H, pz, l, r.pick(BOX), [at(i - 1, j) <= k, at(i + 1, j) <= k, at(i, j - 1) <= k, at(i, j + 1) <= k, k === n - 1]); }
  if (top) solid(x - W / 2, z - l / 2, x + (nx - 1) * (W + .3) + W / 2, z + (nz - 1) * (l + .5) + l / 2, top * H);
}
const tube = (g, a, b, w, c, em, k) => g.tube(a[0], a[1], a[2], b[0], b[1], b[2], w, w, 4, c, em, k, 1), beam = (g, a, b, w, c = STEEL, em = .4) => tube(g, a, b, w, c, em, K.yard), strip = (g, a, b, c = A, em = 2.6) => tube(g, a, b, .13, c, em, K.paint);
/** the big ones on the quay. Their arms are up: nothing is loading, and she needs the room to get past */
function crane(g, z, i) {
  const x0 = X0 + 5, x1 = x0 + 24, z0 = z - 10, z1 = z + 10, C = i % 2 ? A : B, D = i % 2 ? B : A, e = .5;
  for (const zz of [z0, z1]) { for (const x of [x0, x1]) { beam(g, [x, 1.2, zz], [x, 41, zz], .85, STEEL, e); beam(g, [x, .9, zz - 3], [x, .9, zz + 3], .8, DARK, .05); strip(g, [x - .95, 3, zz], [x - .95, 40, zz], C); } beam(g, [x0, 14, zz], [x1, 14, zz], .7, STEEL, e); beam(g, [x0, 41, zz], [x1, 41, zz], .7, STEEL, e); beam(g, [x0, 14, zz], [x1, 41, zz], .34, STEEL, e); solid(x0 - 1, zz - 3.4, x0 + 1, zz + 3.4, 42); solid(x1 - 1, zz - 3.4, x1 + 1, zz + 3.4, 42); }
  for (const x of [x0, x1]) for (const y of [14, 41]) beam(g, [x, y, z0], [x, y, z1], .6, STEEL, e);
  const y = 43.2, hx = x0 - 1.5, up = 1.36, R = 52, tip = [hx - cos(up) * R, y + sin(up) * R], ap = [x0 + 8, 66];
  for (const dz of [-3, 3]) { beam(g, [hx, y, z + dz], [x1 + 18, y, z + dz], .75, STEEL, e); strip(g, [hx, y + 1, z + dz * 1.32], [x1 + 18, y + 1, z + dz * 1.32], D); beam(g, [hx, y, z + dz], [tip[0], tip[1], z + dz], .62, STEEL, e); strip(g, [hx - 1, y, z + dz * 1.28], [tip[0] - .9, tip[1], z + dz * 1.28], D); beam(g, [x0, 41, z + dz], [ap[0], ap[1], z + dz * .4], .42, STEEL, e); beam(g, [x1, 41, z + dz], [ap[0], ap[1], z + dz * .4], .42, STEEL, e); beam(g, [ap[0], ap[1], z + dz * .4], [tip[0] + 2, tip[1] - 10, z + dz], .13, DARK, .05); beam(g, [ap[0], ap[1], z + dz * .4], [x1 + 17, y + .6, z + dz], .13, DARK, .05); }
  for (let k = 1; k < 7; k++) { const u = k / 7; beam(g, [hx + (tip[0] - hx) * u, y + (tip[1] - y) * u, z - 3], [hx + (tip[0] - hx) * u, y + (tip[1] - y) * u, z + 3], .26, STEEL, e); }
  g.cube(x1 + 9, y + 3.2, z, 12, 5, 7.4, STEEL, .45, K.yard); g.cube(x1 + 9, y + 3, z + 3.75, 9, 1.4, .1, col('#ffdca8'), 2.2, K.paint); g.cube(x1 + 9, y + 3, z - 3.75, 9, 1.4, .1, col('#ffdca8'), 2.2, K.paint); g.cube(x0 + 5, y - 3, z, 3, 2.8, 2.8, DARK, .05, K.paint); g.cube(x0 + 3.4, y - 3.2, z, .1, 1.7, 2.4, col('#ffdca8'), 2.6, K.paint);
  for (const p of [[ap[0], ap[1] + .8, z], [tip[0], tip[1] + .6, z], [x1 + 18, y + 1.4, z]]) g.ball(...p, .55, col('#ff3a2a'), 6, K.paint, 1, 8); for (const x of [x0 + 4, x1 - 4]) for (const zz of [z0, z1]) g.cube(x, 40, zz, 2.4, .5, 1, col('#fff4e0'), 5, K.paint);
}
/** the small ones that straddle a block */
function gantry(g, x, z, w, i) {
  const y = 20.5, C = i % 2 ? B : A; for (const s of [x - 2.4, x + w]) { for (const d of [-3.4, 3.4]) { beam(g, [s, 1, z + d], [s, y, z + d], .42, STEEL, .45); g.cyl(s, .1, 1.3, z + d, .65, .65, 10, DARK, 0, K.paint); } beam(g, [s, 1.5, z - 3.4], [s, 1.5, z + 3.4], .4, STEEL, .45); } for (const d of [-1.6, 1.6]) { beam(g, [x - 2.8, y, z + d], [x + w + .6, y, z + d], .6, STEEL, .45); strip(g, [x - 2.8, y + .8, z + d * 1.5], [x + w + .6, y + .8, z + d * 1.5], C); }
  g.cube(x + w * .4, y - 1.8, z, 2.6, 2.4, 2.4, DARK, .05, K.paint); g.cube(x + w * .4, y - 2, z + 1.23, 2, 1.2, .08, col('#ffdca8'), 2.4, K.paint); g.cube(x + w * .5, y - .6, z, 4, .35, 1.2, col('#fff4e0'), 4, K.paint);
}
/** tied up on the north side, waiting for the morning */
function freighter(g, r) {
  const z = PORT.n - 19, xa = -250, xb = -62, w = 14, y1 = 11, HC = col({ taipei: '#7a2430', seoul: '#1d4a78', shanghai: '#23604a' }[CITY] || '#7a2430'), P = [[xa, w * .75], [xa + 6, w], [xb - 34, w], [xb - 16, w * .72], [xb - 5, w * .3], [xb, .2]], q = (a, b, c, d, C, em = .1) => g.quad(a, b, c, d, UVW, C, em * 2.4, K.yard);
  for (let i = 0; i < P.length - 1; i++) { const [a, wa] = P[i], [b, wb] = P[i + 1], lean = i > 2 ? 3 : 0, r1 = col('#8a2a22'); for (const s of [-1, 1]) for (const [ya, yb, C, em] of [[-1, 1.6, r1, .06], [1.6, y1, HC, .1]]) { const A1 = [a, ya, z + s * wa * .94], B1 = [b - lean * (1 - ya / y1), ya, z + s * wb * .94], C1 = [b - lean * (1 - yb / y1), yb, z + s * wb], D1 = [a, yb, z + s * wa]; s > 0 ? q(A1, B1, C1, D1, C, em) : q(B1, A1, D1, C1, C, em); } q([a, y1 - .1, z + wa], [b, y1 - .1, z + wb], [b, y1 - .1, z - wb], [a, y1 - .1, z - wa], col('#5a4a42'), .1); }
  q([xa, -1, z - P[0][1]], [xa, -1, z + P[0][1]], [xa, y1, z + P[0][1]], [xa, y1, z - P[0][1]], HC);
  for (let x = xa + 32; x < xb - 34; x += L * 2 + 2) { const m = r.int(3, 6); for (let i = -4; i <= 4; i++) { const n = max(1, m - r.int(0, 2)); for (let k = 0; k < n; k++) { const c = r.pick(BOX), pz = z + i * 2.75, y = y1 + .4 + k * H, x0 = x, x9 = x + L * 2, e = .12 + k * .02, zz = 1.3; if (k === n - 1) q([x0, y + H, pz + zz], [x9, y + H, pz + zz], [x9, y + H, pz - zz], [x0, y + H, pz - zz], c, e); if (i === 4 || k > 2) q([x0, y, pz + zz], [x9, y, pz + zz], [x9, y + H - .06, pz + zz], [x0, y + H - .06, pz + zz], mul(c, .85), e); if (i === -4 || k > 2) q([x9, y, pz - zz], [x0, y, pz - zz], [x0, y + H - .06, pz - zz], [x9, y + H - .06, pz - zz], mul(c, .75), e); q([x0, y, pz - zz], [x0, y, pz + zz], [x0, y + H - .06, pz + zz], [x0, y + H - .06, pz - zz], mul(c, .8), e); q([x9, y, pz + zz], [x9, y, pz - zz], [x9, y + H - .06, pz - zz], [x9, y + H - .06, pz + zz], mul(c, .8), e); } } }
  const hx = xa + 17, WH = col('#eef1f4'); g.cube(hx, y1 + 11, z, 12, 22, 25, WH, .5, K.yard); g.cube(hx + .5, y1 + 23.6, z, 9, 3.2, 28, WH, .5, K.yard); for (let k = 0; k < 6; k++) { for (let j = -4; j <= 4; j++) if (r() < .75) for (const s of [-1, 1]) g.cube(hx + s * 6.03, y1 + 3.4 + k * 3.3, z + j * 2.6, .06, 1.1, 1.2, col('#ffdca8'), 2.4, K.paint); for (const s of [-1, 1]) for (let j = -1; j <= 1; j++) g.cube(hx + j * 3.6, y1 + 3.4 + k * 3.3, z + s * 12.53, 1.2, 1.1, .06, col('#ffdca8'), 2.4, K.paint); } g.cube(hx + 5.03, y1 + 23.8, z, .06, 1.5, 26, col('#9fd8ff'), 1.4, K.paint); g.cyl(hx - 9.5, y1, y1 + 22, z, 3, 2.6, 14, HC, .16, K.paint); g.cyl(hx - 9.5, y1 + 17, y1 + 19, z, 2.8, 2.76, 14, A, 1.2, K.paint);
  for (const [x, h, c] of [[hx, 9, '#ffffff'], [xb - 12, 16, '#ffffff'], [xa + 1, 5, '#ffffff']]) { const y = x === hx ? y1 + 25 : y1; g.limb([x, y, z], [x, y + h, z], .22, .14, WH, .1, K.paint, 6); g.ball(x, y + h, z, .5, col(c), 6, K.paint, 1, 8); } solid(xa, z - w, xb, z + w, 30); for (const x of [xa + 8, xa + 40, xb - 40, xb - 14]) g.limb([x, y1 - 1, z + w * (x > xb - 20 ? .5 : .98)], [x + 8, 1, PORT.n + 1.5], .09, .09, col('#d8c8a0'), .1, K.paint, 5);
}
/** a tower for the harbor mouth, with a lamp in it */
function light(g, x, z) {
  g.cyl(x, -1, 2.4, z, 5.4, 4.8, 18, col('#8a877f'), .05, K.paint); for (let i = 0; i < 6; i++) g.cyl(x, 2.4 + i * 3, 5.4 + i * 3, z, 2.7 - i * .2, 2.5 - i * .2, 16, i % 2 ? col('#e8443a') : col('#f0f0ea'), .22, K.paint); g.cyl(x, 20.4, 20.8, z, 2.6, 2.6, 16, DARK, .05, K.paint); g.cyl(x, 20.8, 23, z, 1.1, 1.1, 12, col('#fff2c8'), 7, K.paint); g.cyl(x, 23, 24.6, z, 1.7, .1, 14, col('#e8443a'), .2, K.paint); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.limb([x + cos(a) * 2.45, 20.8, z + sin(a) * 2.45], [x + cos(a) * 2.45, 21.9, z + sin(a) * 2.45], .05, .05, col('#c4ccd2'), .1, K.paint, 5); } solid(x - 4, z - 4, x + 4, z + 4, 24);
}
/** the ground it all stands on, for layPier: A(x0, z0, x1, z1, y, color, kind) */
export function layPort(D, quad) {
  D(X0, PORT.n, 620, PORT.s, .02, '#77787c', 5); quad([X0, -.5, PORT.n], [X0, -.5, PORT.s], [X0, .02, PORT.s], [X0, .02, PORT.n]); quad([620, -.5, PORT.n], [X0, -.5, PORT.n], [X0, .02, PORT.n], [620, .02, PORT.n]);
}
export function buildPort(scene, mat) {
  const g = new GB(), r = rng(CITY.length * 71 + 5);
  [-650, -728, -806].forEach((z, i) => crane(g, z, i));
  for (let i = 0; i < 4; i++) for (const x of [X0 + 5, X0 + 29]) g.cube(x, .05, (PORT.s + PORT.n) / 2, .3, .1, 262, DARK, 0, K.paint, 'LRT'); for (let z = PORT.s - 8; z > PORT.n + 4; z -= 9) g.cyl(X0 - .3, -.8, .9, z, .55, .55, 9, DARK, 0, K.paint);
  let n = 0; for (let x = -328; x < PORT.e - 24; x += 26.4) for (const z of [-624, -700, -776, -846]) { if (CITY === 'seoul' && abs(x + 6) < 30 && z > -650) continue; const far = x > -90, nz = z === -846 ? 2 : 5; if (r() < .1) continue; block(g, r, x, z - (nz - 1) * (L * 2 + .5), 6, nz, far ? 4 : 5, x > (CARE ? -240 : -110) || z < -770 && x > -230); if (n++ % 4 === 1) gantry(g, x, z - 12 * r.int(1, max(1, nz - 1)), 6 * (W + .3), n); }
  for (const [x, z] of MAST) { g.limb([x, 0, z], [x, 31, z], .42, .24, col('#8f979c'), .14, K.paint, 7); g.cube(x, 31.4, z, 3.4, .3, 3.4, DARK, .05, K.paint); for (const [a, b] of [[1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7]]) g.cube(x + a, 30.9, z + b, abs(a) ? .3 : 2.6, .9, abs(b) ? .3 : 2.6, col('#fff1d8'), 6, K.paint); solid(x - .6, z - .6, x + .6, z + .6, 31); }
  // sheds along the city side of the road out, and tanks at the far end
  for (let x = 352, i = 0; x < 600; x += 62, i++) { const z = -690 - (i % 2) * 90, C = i % 2 ? A : B; g.cube(x + 22, 6, z, 50, 12, 58, col('#4a5464'), .12, K.paint); g.cube(x + 22, 12.3, z, 51, .6, 59, STEEL, .1, K.paint); g.cube(x - 3.2, 11.2, z, .2, .4, 58, C, 2.6, K.paint); for (let k = -2; k <= 2; k++) g.cube(x - 3.1, 2.6, z + k * 11, .12, 5, 6.4, col('#ffdca8'), k % 2 ? .3 : 1.6, K.paint); solid(x - 3, z - 29, x + 47, z + 29, 12.6); }
  for (let i = 0; i < 8; i++) { const x = 356 + (i % 4) * 32, z = -826 - (i / 4 | 0) * 32; g.cyl(x, 0, 14, z, 12, 12, 26, col('#d8dce0'), .16, K.paint); g.cyl(x, 14, 16.4, z, 12, 2, 26, col('#c4c9ce'), .14, K.paint); g.cyl(x, 12.4, 12.9, z, 12.12, 12.12, 26, i % 2 ? A : B, 2.2, K.paint); solid(x - 11, z - 11, x + 11, z + 11, 15); }
  freighter(g, r); light(g, X0 - 2, PORT.n - 9);
  const m = new THREE.Mesh(g.build(), mat); m.name = 'container port'; scene.add(m);
  // four trucks that go up and down behind the cranes
  const t = new GB(), c = (x, y, z, a, b, d, C, em = .1) => t.cube(x, y, z, a, b, d, C, em, K.paint); c(0, 1.9, 5.2, 2.4, 2.6, 2.3, STEEL, .45); c(0, 2.4, 6.36, 2.1, .9, .06, DARK, .2); c(0, .95, -1.4, 2.3, .25, 13, DARK, .05); c(0, 2.5, -1.6, 2.4, 2.6, 12.1, BOX[3], .16); for (const s of [-1, 1]) { c(s * .85, 1.05, 6.4, .4, .26, .08, col('#fff4e0'), 7); c(s * .95, 1.1, -7.95, .3, .2, .06, col('#ff2a1a'), 5); c(s * 1.24, 3.7, -1.6, .05, .08, 12, s > 0 ? A : B, 2.4); for (const z of [5, -.6, -5, -6.3]) t.tube(s * .85, .5, z, s * 1.25, .5, z, .5, .5, 10, DARK, 0, K.paint, 1); }
  const G = t.build(), cars = [0, 1, 2, 3].map(i => { const q = new THREE.Mesh(G, mat); q.name = 'port truck'; q.u = i * .25 + .06; scene.add(q); return q; }), xa = X0 + 34, xb = X0 + 41, za = PORT.s - 14, zb = PORT.n + 14, D = za - zb, R = (xb - xa) / 2, P = 2 * D + TAU * R;
  const put = q => { let d = (q.u % 1) * P; if (d < D) { q.position.set(xa, .02, za - d); q.rotation.y = Math.PI; } else if ((d -= D) < Math.PI * R) { const a = d / R; q.position.set(xa + R - cos(a) * R, .02, zb - sin(a) * R); q.rotation.y = Math.PI - a; } else if ((d -= Math.PI * R) < D) { q.position.set(xb, .02, zb + d); q.rotation.y = 0; } else { const a = (d - D) / R; q.position.set(xb - R + cos(a) * R, .02, za + sin(a) * R); q.rotation.y = -a; } };
  return { mesh: m, step(dt, cam) { if (hyp(cam.x + 200, cam.z + 740) > 900) return; for (const q of cars) { q.u = (q.u + dt * 7.5 / P) % 1; put(q); } } };
}

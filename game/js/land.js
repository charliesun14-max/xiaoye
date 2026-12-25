// Pieces that the landmarks of Seoul and Shanghai share. Everything is built around 0, 0 with the front facing +z, in meters.
// A builder returns { g, box, h, solids, lamps, at }: the geometry (goes with mats.s), the ground it needs [x0, z0, x1, z1], its height,
// what you can't walk through [x0, z0, x1, z1, height], light on the ground [x, z, radius, color, strength], and named spots.
import { GB, col, rng, sidesOf, UVW, lerp, clamp, TAU } from './core.js';

export { GB, col, rng, sidesOf, UVW, lerp, clamp, TAU };
/** something thin on a wall: the vertex shader (render.js) brings it a hair nearer, so that it holds from across a river. flat(1) lies on the wall, flat(2) on that, and so on */
export const flat = (n, x = 0) => [x, -n], FLAT = -2;
export const ON = [2, 0], C = h => typeof h === 'string' ? col(h) : h;
const WARM = ['#ffc98a', '#ffdcae', '#ffe9cc', '#ffb870', '#e8f0ff'].map(col), DARK = col('#10171f'), BAR = col('#4a443a');
/** a face that always looks away from the point c, whichever way round it's given */
export const face = (g, p, q, r, s, c, co, em = 0, ax, uv) => { const nx = (r[1] - p[1]) * (s[2] - q[2]) - (r[2] - p[2]) * (s[1] - q[1]), ny = (r[2] - p[2]) * (s[0] - q[0]) - (r[0] - p[0]) * (s[2] - q[2]), nz = (r[0] - p[0]) * (s[1] - q[1]) - (r[1] - p[1]) * (s[0] - q[0]), m = i => (p[i] + q[i] + r[i] + s[i]) / 4 - c[i]; return nx * m(0) + ny * m(1) + nz * m(2) >= 0 ? g.quad(p, q, r, s, uv, C(co), em, ax) : g.quad(p, s, r, q, uv, C(co), em, ax); };
export const block = (g, x0, z0, x1, z1, y0, y1, co, em = 0, ax, faces = 'FBLRT') => g.box({ x: x0, z: z0, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, x1 - x0, y0, y1, 0, z1 - z0, UVW, C(co), em, faces, ax, UVW, em);
/** rows of windows on one side of a building. lit: how many are on. Each closes at its own hour */
export function panes(g, f, s0, s1, y0, y1, nx, ny, { lit = .35, w = .55, h = .62, seed = 1, sill = null, bars = 0, o = .04, arch = 0, always = 0, em = .85, dark = DARK } = {}) {
  const r = rng(seed), dw = (s1 - s0) / nx, dh = (y1 - y0) / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = s0 + (i + .5 - w / 2) * dw, b = a + dw * w, c = y0 + (j + .5 - h / 2) * dh, d = c + dh * h, on = r() < lit, t = r(); g.wall(f, a, b, c, d, o, UVW, on ? WARM[r() * 5 | 0] : dark, on ? em * (.6 + r() * .6) : .02, [always ? ON[0] : on ? .1 + t * .9 : 0, FLAT]);
    if (arch) { const P = (s, y) => [f.x + f.tx * s + f.nx * o, y, f.z + f.tz * s + f.nz * o], m = (a + b) / 2, R = (b - a) / 2; let q = P(b, d); for (let k = 1; k <= 5; k++) { const v = P(m + Math.cos(k / 5 * Math.PI) * R, d + Math.sin(k / 5 * Math.PI) * R); g.quad(P(m, d), q, v, v, UVW, on ? WARM[1] : dark, on ? em * .8 : .02, [always ? ON[0] : on ? .1 + t * .9 : 0, FLAT]); q = v; } }
    if (bars) { const M = (a + b) / 2, e = arch ? (b - a) / 2 : 0, y = c + (d - c) * .64; for (const [p, q, u, v] of [[M - .035, M + .035, c, d + e], [a, M - .035, y, y + .06], [M + .035, b, y, y + .06], [a, a + .05, c, d], [b - .05, b, c, d]]) g.wall(f, p, q, u, v, o + .03, UVW, BAR, on ? .06 : 0, [ON[0], FLAT * 2]); } // frames and glazing bars
    if (sill) g.box(f, a - .12, b + .12, c - .16, c, 0, .16, UVW, sill, 0, 'FTLR'); }
}
/** the same wall frame, moved out by o */
export const outBy = (f, o) => ({ ...f, x: f.x + f.nx * o, z: f.z + f.nz * o });
/** a strip that runs all the way round: cornices, ledges, lines of light */
export const band = (g, x0, z0, x1, z1, y0, y1, o, co, em = 0, ax) => block(g, x0 - o, z0 - o, x1 + o, z1 + o, y0, y1 + .06, co, em, ax, 'FBLRTU');
export const columns = (g, f, s0, s1, n, y0, y1, r, co, o = 0, seg = 10) => { for (let i = 0; i < n; i++) { const s = n > 1 ? lerp(s0, s1, i / (n - 1)) : (s0 + s1) / 2, x = f.x + f.tx * s + f.nx * o, z = f.z + f.tz * s + f.nz * o; g.cyl(x, y0 + r * .5, y1 - r * .7, z, r, r * .86, seg, C(co)); g.cube(x, y0 + r * .25, z, r * 2.5, r * .5, r * 2.5, C(co)); g.cube(x, y1 - r * .35, z, r * 2.6, r * .7, r * 2.6, C(co)); } };
/** a roof with four slopes. t: how big the flat top is, 0 for a point */
export const pyramid = (g, x0, z0, x1, z1, y0, y1, t, co, em = 0, ax) => { const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, c = [mx, y0, mz], a = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], b = a.map(([x, z]) => [lerp(mx, x, t), lerp(mz, z, t)]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; face(g, [a[i][0], y0, a[i][1]], [a[j][0], y0, a[j][1]], [b[j][0], y1, b[j][1]], [b[i][0], y1, b[i][1]], c, co, em, ax); } if (t > 0) face(g, [b[0][0], y1, b[0][1]], [b[1][0], y1, b[1][1]], [b[2][0], y1, b[2][1]], [b[3][0], y1, b[3][1]], c, co, em, ax); };
/** a body of any outline that changes as it goes up. ring(t): points [x, z] at height t, 0 to 1 */
export function loft(g, ring, y0, y1, n, co, { em = 0, ax, lit = 0, seed = 1, rows = 1, cols = 1, top = 1, glow = null } = {}) {
  const r = rng(seed); let A = ring(0); const K = A.length; for (let j = 1; j <= n; j++) { const B = ring(j / n), a = lerp(y0, y1, (j - 1) / n), b = lerp(y0, y1, j / n), c = [A.reduce((q, p) => q + p[0], 0) / K, (a + b) / 2, A.reduce((q, p) => q + p[1], 0) / K];
    for (let i = 0; i < K; i++) { const k = (i + 1) % K, P = (u, v) => { const p = [lerp(A[i][0], A[k][0], u), lerp(A[i][1], A[k][1], u)], q = [lerp(B[i][0], B[k][0], u), lerp(B[i][1], B[k][1], u)]; return [lerp(p[0], q[0], v), lerp(a, b, v), lerp(p[1], q[1], v)]; }; face(g, P(0, 0), P(1, 0), P(1, 1), P(0, 1), c, typeof co === 'function' ? co(i, j / n) : co, em, ax);
      if (lit) for (let u = 0; u < cols; u++) for (let v = 0; v < rows; v++) if (r() < lit) { const e = .02, w = [P((u + .1) / cols, (v + .25) / rows), P((u + .9) / cols, (v + .25) / rows), P((u + .9) / cols, (v + .8) / rows), P((u + .1) / cols, (v + .8) / rows)].map(p => [p[0] + (p[0] - c[0]) * e, p[1], p[2] + (p[2] - c[2]) * e]); face(g, ...w, c, glow || WARM[r() * 5 | 0], .5 + r() * .5, [.15 + r() * .85, FLAT]); } }
    A = B; } if (top) { const c = [A.reduce((q, p) => q + p[0], 0) / K, y0, A.reduce((q, p) => q + p[1], 0) / K]; for (let i = 0; i < K; i++) { const k = (i + 1) % K, m = [c[0], y1, c[2]]; face(g, m, [A[i][0], y1, A[i][1]], [A[k][0], y1, A[k][1]], [A[k][0], y1, A[k][1]], c, typeof co === 'function' ? co(i, 1) : co, em, ax); } }
}
export const square = (w, d = w, rot = 0, cx = 0, cz = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = a * w / 2, z = b * d / 2, c = Math.cos(rot), s = Math.sin(rot); return [cx + x * c - z * s, cz + x * s + z * c]; });
/** a half ball, for domes */
export const dome = (g, x, y, z, r, sy, co, em = 0, ax, seg = 18, rows = 7) => { for (let j = 0; j < rows; j++) { const a = j / rows * Math.PI / 2, b = (j + 1) / rows * Math.PI / 2; g.tube(x, y + Math.sin(a) * r * sy, z, x, y + Math.sin(b) * r * sy, z, Math.cos(a) * r, Math.max(.001, Math.cos(b) * r), seg, C(co), em, ax || g.ax, 0); } };
export const rail = (g, a, b, y, h, n, co, em = 0) => { for (let i = 0; i <= n; i++) { const t = i / n; g.cube(lerp(a[0], b[0], t), y + h / 2, lerp(a[1], b[1], t), .06, h, .06, C(co), em); } for (const k of [1, .55]) g.tube(a[0], y + h * k, a[1], b[0], y + h * k, b[1], .035, .035, 5, C(co), em, g.ax, 0); };
/** steps down along +z from z0, from height y1 to y0, w wide */
export const steps = (g, x, z0, w, y0, y1, run, n, co) => { for (let i = 0; i < n; i++) { const b = z0 + run * (n - i) / n; block(g, x - w / 2, z0, x + w / 2, b, y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n, co, 0, undefined, 'FLRT'); } };
/** a wall of brick courses, cheap: long flat bands of two reds */
export const bricks = (g, f, s0, s1, y0, y1, o, a, b, course = .38) => { const n = Math.max(1, Math.round((y1 - y0) / course)); for (let i = 0; i < n; i++) g.wall(f, s0, s1, lerp(y0, y1, i / n), lerp(y0, y1, (i + 1) / n), o, UVW, C(i % 2 ? a : b), 0); };
export const done = (g, box, h, solids = [], lamps = [], at = {}) => ({ g, box, h, solids, lamps, at });

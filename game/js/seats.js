// Upholstery with a real curve in it: a pad of any shape (slab), a dining chair, and a cinema recliner.
import { col, mul, M, UVW } from './core.js';
import { soft } from './furnish.js';
import { FLOOR, SHINY, WOOD } from './kit.js';

const { sin, cos, PI, abs, pow, max, min, hypot } = Math, GOLD = '#c9a86a', C = c => typeof c === 'string' ? col(c) : c;

/** a pad: f(u, v) is the middle of it, th(u, v) half its thickness, d the way it swells. u and v run from -1 to 1 */
export function slab(k, n, m, f, th, d, c, em = 0, ax = k.ax) {
  c = C(c); const S = (i, N) => sin((i / N * 2 - 1) * PI / 2);
  for (const q of [1, -1]) {
    const P = (u, v) => { const p = f(u, v), t = th(u, v) * q; return [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t]; }, N = (u, v) => { const e = .03, a = P(min(1, u + e), v), b = P(max(-1, u - e), v), g = P(u, min(1, v + e)), h = P(u, max(-1, v - e)), x = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], y = [g[0] - h[0], g[1] - h[1], g[2] - h[2]]; return [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; };
    const z = N(0, 0), o = (z[0] * d[0] + z[1] * d[1] + z[2] * d[2]) * q > 0 ? 1 : -1, v0 = k.v; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = S(i, n), v = S(j, m), p = P(u, v), w = N(u, v), l = hypot(...w) || 1; k.vx(p[0], p[1], p[2], w[0] / l * o, w[1] / l * o, w[2] / l * o, c, em, ax); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = v0 + j * (n + 1) + i, b = a + 1, e = a + n + 1, g = e + 1; if (o > 0) { k.tri(a, b, g); k.tri(a, g, e); } else { k.tri(a, g, b); k.tri(a, e, g); } }
  }
}
const edge = (u, p = 5) => pow(max(0, 1 - pow(abs(u), p)), .5);

/** a dining chair: a back that bends round you, sewn in channels, on four thin brass legs. (x, z) is the middle of the seat, and you face yaw */
export function diner(k, x, z, yaw, c = '#2c5058') {
  k.at(x, 0, z, yaw, () => {
    slab(k, 8, 6, (u, v) => [u * .245 * (1 - .06 * (v < 0 ? -v : 0)), .455 + .012 * abs(u) ** 3, .012 + v * .24], (u, v) => .052 * edge(u) * edge(v), [0, 1, 0], c); k.b(0, .4, .01, .43, .022, .42, GOLD, .08, SHINY);
    const top = v => 1 - .2 * max(0, v) ** 5; slab(k, 14, 7, (u, v) => { const h = (v + 1) / 2; return [u * .25 * top(v), .5 + h * .55 * (1 - .05 * u * u), -.2 - h * .1 + .085 * u * u]; }, (u, v) => .034 * edge(u, 8) * edge(v, 8) * (.82 + .18 * abs(cos(u * PI * 2.5))), [0, .15, 1], mul(C(c), .94));
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.limb([s * .185, .41, q * .175], [s * .215, 0, q * .215], .015, .008, col(GOLD), .06, [SHINY, 0], 7); for (const s of [-1, 1]) k.limb([s * .17, .42, -.17], [s * .175, .62, -.222], .011, .009, col(GOLD), .06, [SHINY, 0], 6);
  });
}

/** a cinema seat that leans back, with the footrest out: leather, brass, a place for a glass */
export function recliner(k, x, z, yaw, c = '#50311f') {
  const dk = mul(C(c), .62); k.at(x, 0, z, yaw, () => {
    k.b(0, .03, -.02, .78, .1, .78, '#14121a'); k.b(0, .05, .375, .74, .02, .012, '#ffb060', 2.6); soft(k, 0, .25, -.02, .9, .24, .84, .05, dk);
    slab(k, 9, 8, (u, v) => [u * .3, .415 + .02 * v, .08 + v * .35], (u, v) => .085 * edge(u) * edge(v) * (.93 + .07 * cos(v * PI)), [0, 1, 0], c);
    const L = (h, y = 0) => [.44 + h * .72 + y, -.27 - h * .3]; for (const [a, b, w, t] of [[0, .3, .3, .1], [.29, .62, .305, .095], [.63, .9, .27, .085]]) slab(k, 9, 6, (u, v) => { const h = a + (b - a) * (v + 1) / 2, [y, zz] = L(h); return [u * w, y, zz + .05 * u * u]; }, (u, v) => t * edge(u) * edge(v), [0, .39, .92], c); // the back, in three rolls
    slab(k, 8, 5, (u, v) => { const h = (v + 1) / 2, [y, zz] = L(h * .94); return [u * .34 * (1 - .22 * max(0, v) ** 5), y, zz - .06 + .03 * u * u]; }, (u, v) => .05 * edge(u, 8) * edge(v, 8), [0, .39, .92], dk);
    slab(k, 8, 7, (u, v) => [u * .27 * (1 - .1 * v ** 6), .39 - .035 * (v + 1) / 2, .72 + v * .2 * (1 - .06 * u ** 6)], (u, v) => .06 * edge(u) * edge(v), [0, 1, .1], c); for (const s of [-1, 1]) k.limb([s * .2, .3, .38], [s * .2, .35, .74], .012, .012, col('#8a929a'), .05, [SHINY, 0], 6);
    for (const s of [-1, 1]) { slab(k, 6, 9, (u, v) => [s * .39 + u * .078, .36 + .0 * v, .03 + v * .43], (u, v) => .235 * edge(u, 6) * edge(v, 10), [0, 1, 0], mul(C(c), .9)); k.c(s * .39, .585, .3, .046, .016, GOLD, .15, 18, .046, SHINY); k.c(s * .39, .6, .3, .037, .003, '#ffb060', 1.1, 16); }
    k.sol(0, .05, .47, .5, .9);
  });
}

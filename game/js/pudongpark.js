// What makes the plaza over the river a place to stay in: clipped hedges with flowers at their feet, beds and columns of light round the fountain, an avenue of them from the pink tower to the water, a ring you can walk through, and lit windows along the sides of the halls.
import { GB, col, mul, lerp, UVW, TAU, rng } from './core.js';
import { solid, solids } from './plan.js';
import { lm } from './city.js';
import { hedgerow, bush } from './leaves.js';
import { vitrines, circuit } from './land.js';
import { washer } from './land_shanghai.js';
import { SITE } from './jetplan.js';
import { HEDGE, HALL, OPEN, PEARL } from './pudongplan.js';

const ON = [2, 0], Y = .14, W = .4, PI = Math.PI, { sin, cos, abs, max, min, hypot: hyp } = Math, r = rng(4711);
const bx = (g, x0, y0, z0, x1, y1, z1, c, em = 0, f = 'FBLRTU') => g.box({ x: x0, z: z0, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, x1 - x0, y0, y1, 0, z1 - z0, UVW, col(c), em, f, em ? ON : [0, 0], UVW, em);
const free = (x, z, m) => !solids.some(s => s.h > .3 && !(s.lo > 2.5) && x + m > s.x0 && x - m < s.x1 && z + m > s.z0 && z - m < s.z1), inside = (x, z, m) => OPEN.some(([a, b, c, d]) => x > a + m && x < c - m && z > b + m && z < d - m);
const AZALEA = [['#b02e62', '#bc5480'], ['#a02a46', '#b8687e'], ['#6a3eac', '#8460b8'], ['#aea6b0', '#a87694']], LEAF = ['#2f6238', '#3a7040', '#2b5834', '#457c44'];

/** hedges all the way round, clipped square, in a stone trough with a light along it; and flowers in front of them here and there */
export function hedges(g) {
  HEDGE.forEach(([x0, z0, x1, z1], n) => {
    const h = x1 - x0 > z1 - z0, a = h ? [x0, z0 - .55, x1, z0 + .55] : [x0 - .55, z0, x0 + .55, z1]; bx(g, a[0] - .08, Y, a[1] - .08, a[2] + .08, Y + .5, a[3] + .08, '#5a616a'); bx(g, a[0] - .1, Y + .42, a[1] - .1, a[2] + .1, Y + .47, a[3] + .1, '#35f0d2', 2.2, 'FBLR'); solid(...a, 3); { const d = .13, e = h ? [a[0], a[1] + d, a[2], a[3] - d] : [a[0] + d, a[1], a[2] - d, a[3]]; bx(g, e[0], Y + .5, e[1], e[2], Y + 2.14, e[3], '#1f3d25', 0, 'FBLRT'); } /* what's left of it from far away, where nobody draws leaves */ hedgerow(x0, z0, x1, z1, Y + .46, Y + 2.35, .56, col(LEAF[n % 4]));
    const L = h ? x1 - x0 : z1 - z0, k = max(1, Math.floor(L / 26)), len = min(9, L * .4); for (const s of [-1, 1]) for (let i = 0; i < k; i++) { const m = (i + .5) * L / k, P = (t, o) => h ? [x0 + t, z0 + s * o] : [x0 + s * o, z0 + t], [cx, cz] = P(m, 1.15), [ex, ez] = P(m, 2.2); if (!inside(ex, ez, .2) || !free(...P(m - len / 2 + .6, 1.3), .5) || !free(...P(m + len / 2 - .6, 1.3), .5) || !free(cx, cz, .5)) continue; const [p, q] = [P(m - len / 2, .64), P(m + len / 2, 1.62)], b = [min(p[0], q[0]), min(p[1], q[1]), max(p[0], q[0]), max(p[1], q[1])]; trough(g, b, i + n, h); } });
}
/** a low stone box full of azaleas */
function trough(g, [x0, z0, x1, z1], n, h) {
  bx(g, x0, Y, z0, x1, Y + .3, z1, '#8a929c'); bx(g, x0 - .015, Y + .2, z0 - .015, x1 + .015, Y + .235, z1 + .015, ['#ff4a9a', '#ffc24a', '#7fd4ff'][n % 3], 2, 'FBLR'); solid(x0, z0, x1, z1, .6); const L = h ? x1 - x0 : z1 - z0, k = Math.round(L / .72), K = AZALEA[n % 4].map(col); g.box({ x: x0, z: z0, tx: 1, tz: 0, nx: 0, nz: 1 }, .14, x1 - x0 - .14, Y + .3, Y + .44, .14, z1 - z0 - .14, UVW, mul(K[0], .5), 0, 'FBLRT'); for (let i = 0; i < k; i++) { const t = (i + .5) * L / k, o = (r() - .5) * .16; bush(h ? x0 + t : (x0 + x1) / 2 + o, Y + .42 + r() * .06, h ? (z0 + z1) / 2 + o : z0 + t, .44 + r() * .08, mul(K[r() < .6 ? 0 : 1], .9 + r() * .25), .72, 8); }
}
/** a column of light: nine rings of glass, one color turning into another */
function column(g, x, z, a, b, H = 4.4) { if (!free(x, z, .45)) return 0; g.cyl(x, Y, Y + .26, z, .3, .26, 16, col('#3c434d')); g.cyl(x, Y + .26, Y + .3, z, .2, .2, 16, col('#cfd6de')); const n = 9, A = col(a), B = col(b), h = (H - .4) / n; for (let i = 0; i < n; i++) { const y = Y + .32 + i * h, c = A.map((v, j) => lerp(v, B[j], i / (n - 1))); g.tube(x, y, z, x, y + h - .05, z, .13, .13, 12, c, 1.5 + .5 * (i % 2), ON, 0); g.cyl(x, y + h - .05, y + h, z, .145, .145, 12, col('#20262e')); } g.cyl(x, Y + H - .08, Y + H, z, .16, .05, 12, col('#cfd6de')); solid(x - .2, z - .2, x + .2, z + .2, 4); lm.spot(x, z, 7, a, .5); return 1; }

/** four curved beds round the fountain, a column at each end of them */
export function garden(g, city) {
  // behind the hedges, where nobody goes, there's a wood
  for (const [x0, z0, x1, z1] of [[-734, -110, -694, -42], [-736, 52, -694, 214]]) for (let x = x0; x < x1; x += 7.6) for (let z = z0; z < z1; z += 7.6) { const a = x + (r() - .5) * 4, b = z + (r() - .5) * 4; if (r() < .82 && free(a, b, 1.4)) city.trees.add(a, .02, b, r() * 6, .95 + r() * .45, [.62 + r() * .14, .74, .7]); }
  const P = SITE.shanghai, y = Y, st = col('#a8b0ba'), at = (a, q, h = 0) => [P.x + cos(a) * q, y + h, P.z + sin(a) * q], R0 = 11.1, R1 = 12.7; for (let k = 0; k < 4; k++) {
    const m = PI / 4 + k * PI / 2, a0 = m - .46, a1 = m + .46, n = 14, [ca, cb] = AZALEA[k].map(col); for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n), Q = (A, B, C, D, c, e = 0) => g.quad(A, B, C, D, UVW, c, e, e ? ON : [0, 0]); Q(at(a, R0, 0), at(b, R0, 0), at(b, R0, .42), at(a, R0, .42), st); Q(at(b, R1, 0), at(a, R1, 0), at(a, R1, .42), at(b, R1, .42), st); const c = col(['#ff4a9a', '#ffc24a', '#35f0d2', '#7fd4ff'][k]); Q(at(a, R0 - .012, .3), at(b, R0 - .012, .3), at(b, R0 - .012, .34), at(a, R0 - .012, .34), c, 2.2); Q(at(b, R1 + .012, .3), at(a, R1 + .012, .3), at(a, R1 + .012, .34), at(b, R1 + .012, .34), c, 2.2); }
    washer(g, y + .42, R0, R0 + .4, st, 1, 0, n, [0, 0], a0, a1, P.x, P.z); washer(g, y + .42, R1 - .16, R1, st, 1, 0, n, [0, 0], a0, a1, P.x, P.z); washer(g, y + .46, R0 + .55, R1 - .3, mul(ca, .5), 1, 0, n, [0, 0], a0 + .02, a1 - .02, P.x, P.z); washer(g, y + .34, R0 + .4, R1 - .16, col('#2a2018'), 1, 0, n, [0, 0], a0, a1, P.x, P.z); for (const a of [a0, a1]) { const A = at(a, R0), B = at(a, R1), t = a === a0; g.quad(...(t ? [B, A, at(a, R0, .42), at(a, R1, .42)] : [A, B, at(a, R1, .42), at(a, R0, .42)]), UVW, st, 0, [0, 0]); }
    for (let i = 0; i < 13; i++) { const a = lerp(a0 + .06, a1 - .06, i / 12), q = R0 + .95 + (r() - .5) * .16, [x, , z] = at(a, q); bush(x, y + .52, z, .46 + r() * .1, mul(i % 4 === 3 ? col(LEAF[1]) : r() < .6 ? ca : cb, .9 + r() * .25), .75, 9); } for (let i = 0; i < 9; i++) { const a = lerp(a0, a1, (i + .5) / 9), [x, , z] = at(a, (R0 + R1) / 2); solid(x - .75, z - .75, x + .75, z + .75, .55); }
    for (const a of [a0 - .075, a1 + .075]) { const [x, , z] = at(a, (R0 + R1) / 2); column(g, x, z, k % 2 ? '#ff4a9a' : '#35f0d2', k % 2 ? '#7a5aff' : '#3a8aff'); }
  }
  // from the pink tower to the water, two by two
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) column(g, -664 + i * 11, 6 + s * (7.6 + (i % 2) * .4), '#ff4a9a', '#7fd4ff', 5.2);
  ring(g); void PEARL;
}
/** a ring of steel five meters across, standing on the ground, with light on the inside. People walk through it for luck */
export const RING = [-648, 98];
function ring(g) {
  const [x, z] = RING, R = 2.9, y = Y + R - .35, n = 48, P = (a, q, o) => [x + sin(a) * q, y - cos(a) * q, z + o]; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; if (y - cos((a + b) / 2) * R < Y - .1) continue; g.limb(P(a, R, 0), P(b, R, 0), .3, .3, col('#c4ccd6'), .02, undefined, 10); const t = (1 - cos(a)) / 2, c = [lerp(1, .2, t), lerp(.29, .94, t), lerp(.6, .82, t)]; for (const o of [-.16, .16]) g.limb(P(a, R - .27, o), P(b, R - .27, o), .035, .035, c, 3, ON, 5); g.limb(P(a, R + .29, 0), P(b, R + .29, 0), .03, .03, c, 2.4, ON, 5); }
  for (const s of [-1, 1]) { const w = sin(Math.acos((R - .35) / R)) * R; solid(x + s * 1.35 - .35, z - .4, x + s * 1.35 + .35, z + .4, 1); void w; } lm.spot(x, z, 9, '#ff9ad0', .8); for (const s of [-1, 1]) for (const o of [-1, 1]) column(g, x + s * 4.6, z + o * 3.6, '#ffc24a', '#ff4a9a', 3);
}

/** shop windows down both sides of every hall */
export function windows(g) {
  Object.entries(HALL).forEach(([key, S], n) => {
    const Z = S.z + W, N = S.z - S.w - W, k = [4, 4, 3, 4][n], L = k * 3.6, T = Y + S.top, C = S.c, top = [5.2, 5.6, 5.6, 5.3][n], F = [{ x: S.x, z: N, tx: -1, tz: 0, nx: 0, nz: -1 }, { x: S.x, z: Z, tx: -1, tz: 0, nx: 0, nz: 1 }]; F.forEach((f, i) => {
      const q = i ? { x: S.x - L - 1.6, z: Z, tx: 1, tz: 0, nx: 0, nz: 1 } : f, a = .8, b = a + L; vitrines(g, q, a, b, k, { y0: Y, y1: Y + top, seed: n * 5 + i * 2 + 1, back: ['#2a2630', '#2e271c', '#1c2630', '#16222a'][n] }); solid(S.x - b, i ? Z : N - .9, S.x - a, i ? Z + .9 : N, 5); const e = (s0, s1, y0, y1, o0, o1, c) => g.box(q, s0, s1, y0, y1, o0, o1, UVW, col(c), 2.4, 'FBLRTU', ON); e(a - .1, b + .1, Y + top + .02, Y + top + .08, .82, .94, C[0]); e(a - .1, b + .1, Y + .06, Y + .1, .9, .93, C[1]);
      // a flat roof over them, held by rods, with a light under its edge
      g.box(q, a - .3, b + .3, Y + top + .1, Y + top + .22, 0, 1.9, UVW, col('#aab4c0'), 0, 'FBLRTU'); e(a - .3, b + .3, Y + top + .08, Y + top + .1, 1.8, 1.88, C[1]); if (S.top > 9) circuit(g, q, a, b, Y + top + .7, T - .5, { n: 14, seed: n + i, cols: [C[0], C[1], '#e8f4ff'], o: .1, r: .04 }); for (let j = 0; j < k; j += 2) { const s = a + (j + .5) * 3.6 + 1; lm.spot(q.x + q.tx * s + q.nx * 2.6, q.z + q.nz * 2.6, 6, C[j % 4 ? 1 : 0], .75); } }); });
}

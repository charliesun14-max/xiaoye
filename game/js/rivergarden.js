// The gardens down the middle of the river walk: long beds with a seat along the edge, trees in flower, tall grass with wands of light in it, and pergolas to sit under.
// riverwalk.js calls this before it lays its lines of light, so that the lines go round the beds.
import { rng, col, UVW } from './core.js';
import { HR, PROM, solid } from './plan.js';
import { bush, limb, treeGeo, leafMat } from './leaves.js';
import { lm, Props } from './city.js';
import { WOOD } from './kit.js';
import { CITY } from './where.js';

const { sin, cos, abs, hypot, PI } = Math, CX = -350, Y = .14, H = .44, ON = [2, -2], W1 = [2, WOOD];
/** what's in flower: cherry in Taipei, red maple in Seoul, magnolia in Shanghai */
const BLOOM = { taipei: { leaf: 'camphor', bark: '#5c4a44', c: ['#d8839c', '#e59ab0', '#c96f8c', '#eab4c2'] }, seoul: { leaf: 'camphor', bark: '#5a4a42', c: ['#a8342a', '#c04a2c', '#8f2a28', '#cc6a30'] }, shanghai: { leaf: 'camphor', bark: '#7a746c', c: ['#d9c6d2', '#e6dbe2', '#c9a4bc', '#efe6ea'] } }[CITY];
const DRIFT = { taipei: [['#e8447a', '#f7a8c0'], ['#f0b52e', '#e8662a'], ['#8a5ad0', '#c8b0f0']], seoul: [['#d84a3a', '#f0a848'], ['#7a5ac0', '#d8c8f0'], ['#f0ece0', '#e8c23a']], shanghai: [['#c0304a', '#f0d0d8'], ['#f0a030', '#f4e2b0'], ['#5a6ad0', '#c8d0f4']] }[CITY];
const LEAF = ['#3b6230', '#476b33', '#365c2c', '#52763a'];
/** where people stand, or something gets parked, on this side of the walk: nothing's planted there */
const KEEP = [[-352, -40], [-352, -30], [-352, -24], [-352, 0], [-352, 6], [-352, 10], [-352, 14], [-352, 110], [-351.4, 126], [-352, -60], [-352, 24], [-346, 172], [-352, -236], [-350.4, -372]];

/** the outline of a bed: a long pebble that bends a little. [x, z, nx, nz] all the way round, river side first */
function outline(z, L, W, bend) {
  const n = 18, P = []; for (let i = 0; i < n * 2; i++) { const a = i / n * PI, u = -cos(a), s = i < n ? -1 : 1, w = W * (abs(sin(a)) ** .42); P.push([CX + s * w + sin(u * 2.4 + bend) * .3 * (1 - u * u), z + u * L / 2]); }
  return P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], x = b[1] - a[1], z1 = -(b[0] - a[0]), l = hypot(x, z1) || 1; return [p[0], p[1], -x / l, -z1 / l]; });
}
/** one strip round a bed: from one distance and height to another. from, to: only part of the way round */
function ring(g, P, o0, y0, o1, y1, c, em = 0, ax, from = 0, to = P.length) { const at = (i, o, y) => { const p = P[i % P.length]; return [p[0] + p[2] * o, y, p[1] + p[3] * o]; }; for (let i = from; i < to; i++) g.quad(at(i, o0, y0), at(i + 1, o0, y0), at(i + 1, o1, y1), at(i, o1, y1), UVW, c, em, ax); }

export function buildGardens({ g, scene, street, city, free, gate, C }) {
  const r = rng(6161), c = C.map(h => col(h)), z0 = PROM.z0 + 8, z1 = PROM.z1 - 8, out = { beds: 0, trees: 0, roofs: 0, seats: 0 }, stone = col('#858178'), cap = col('#a7a297'), soil = col('#241b15'), steel = col('#3a3d45'), board = [col('#986a40'), col('#86582f')], deck = [col('#6b5140'), col('#634a3a')];
  const own = { leaf: leafMat() }, bloom = new Props(treeGeo(1, 23, 0, BLOOM), own.leaf, 45, treeGeo(0, 23, 0, BLOOM)), green = new Props(city.trees.geo, city.trees.mat, 45, city.trees.low); bloom.crown = green.crown = 1; green.tint = city.trees.tint;
  const clear = (z, h) => { if (z - h < z0 || z + h > z1 || gate(z, h + 1.5) || KEEP.some(([x, k]) => abs(k - z) < h + 1.6) || HR.some(q => abs(q.c - z) < q.w / 2 + 2 + h)) return 0; for (let x = -352.2; x <= -347.8; x += .73) for (let k = -h - .5; k <= h + .5; k += .8) if (!free(x, z + k, .3)) return 0; return 1; };
  const tree = (P, x, z, s) => { P.add(x, Y + H - .06, z, r() * 6, s); out.trees++; g.cyl(x + .5, Y + H, Y + H + .05, z + .3, .09, .09, 10, steel); g.cyl(x + .5, Y + H + .05, Y + H + .062, z + .3, .065, .065, 10, c[2], 3, ON); };
  const flower = (x, y, z, k) => g.orb(x, y, z, .05 + r() * .03, .7, 5, 3, col(k), .1, [1, 0]);

  function bed(z, L, kind, i) {
    const P = outline(z, L, 1.42, i * 1.7), t = Y + H, d = DRIFT[i % 3], N = P.length / 2, side = (u, v) => { const a = Math.acos(-u), w = 1.42 * abs(sin(a)) ** .42 - .42; return [CX + v * w + sin(u * 2.4 + i * 1.7) * .3 * (1 - u * u), z + u * L / 2]; };
    ring(g, P, .03, Y, 0, t - .14, stone); ring(g, P, -.02, t - .14, -.02, t - .06, c[i % 3], 2.4, ON); ring(g, P, 0, t - .14, -.02, t - .14, stone); ring(g, P, -.02, t - .06, .07, t - .06, stone); ring(g, P, .07, t - .06, .07, t, cap); ring(g, P, .07, t, -.24, t, cap); ring(g, P, -.24, t, -.24, t - .07, stone);
    { const q = (j, o) => { const p = P[j % P.length]; return [p[0] + p[2] * o, t - .05, p[1] + p[3] * o]; }; for (let j = 0; j < N; j++) g.quad(q(j, -.2), q(j + 1, -.2), q(P.length - j - 1, -.2), q((P.length - j) % P.length, -.2), UVW, soil, 0, [1, 0]); }
    // boards along the side that faces the water, for as long as the edge runs nearly straight
    // (laid edge to edge: a gap between them is thinner than a pixel from a few steps away, and crawls)
    const a = 5, b = N - 5, o0 = -.2, o1 = .29; for (let j = 0; j < 4; j++) { const o = o0 + j * .1225; ring(g, P, o, t + .034, o + .1225, t + .034, board[j % 2], 0, W1, a, b); } g.ax = [0, 0]; ring(g, P, o1, t + .034, o1, t - .012, board[1], 0, W1, a, b); ring(g, P, o0, t - .012, o0, t + .034, board[1], 0, W1, a, b); ring(g, P, o1, t - .012, .072, t - .012, board[1], 0, W1, a, b);
    for (const e of [a, b]) { const p = P[e], h = (f, y) => [p[0] + p[2] * f, y, p[1] + p[3] * f], F = [h(o0, t - .012), h(o1, t - .012), h(o1, t + .034), h(o0, t + .034)]; e === a ? g.quad(F[0], F[1], F[2], F[3], UVW, board[1], 0, W1) : g.quad(F[1], F[0], F[3], F[2], UVW, board[1], 0, W1); }
    // what grows in it
    if (kind === 'grass') { for (let k = 0; k < 9; k++) { const [x, q] = side(-.86 + k * .215, (k % 2 ? 1 : -1) * (.2 + r() * .4)); bush(x, t + .42, q, .46, col(['#8f8a52', '#a39a60', '#7d8a48'][k % 3]), 1.35, 10); } for (let k = 0; k < 9; k++) { const [x, q] = side(r.range(-.85, .85), r.range(-.75, .75)), h = r.range(1.1, 2); g.cyl(x, t - .05, t + h, q, .011, .008, 5, steel); g.orb(x, t + h + .04, q, .045, 1.3, 7, 5, c[k % 3], 3.4, ON); } }
    else { const T = kind === 'bloom' ? bloom : green, S = kind === 'bloom' ? .78 : .74, two = L > 9.5; for (const u of two ? [-.52, .5] : [0]) { const [x, q] = side(u, 0); tree(T, x, q, S + r() * .12); } for (let k = 0; k < 10; k++) { const u = -.9 + k * .2; if (two ? abs(abs(u) - .5) < .06 : abs(u) < .08) continue; const [x, q] = side(u, k % 2 ? .62 : -.3 + r() * .5); bush(x, t + .2, q, .32 + r() * .16, col(LEAF[(k + i) % 4]), .8, 8); } }
    for (let k = 0, m = L * 1.5 | 0; k < m; k++) { const [x, q] = side(-.92 + 1.84 * (k + .5) / m, (k % 3 - 1) * .8 + r() * .15); bush(x, t + .06, q, .24 + r() * .1, col(kind === 'grass' ? '#6d7a3e' : LEAF[(k * 7 + i) % 4]), .62, 7); }
    for (let k = 0, m = kind === 'flowers' ? 90 : 46; k < m; k++) { const u = r.range(-.93, .93), v = r.range(-.95, .95), [x, q] = side(u, v), h = .14 + r() * .2; flower(x, t + h, q, d[(u * 3 + 9 | 0) % 2]); if (k % 2) g.cyl(x, t - .05, t + h, q, .006, .006, 3, col('#4a7038')); }
    lm.spot(CX, z - L * .25, 5, C[i % 3], .42); lm.spot(CX, z + L * .25, 5, C[i % 3], .42); solid(CX - 1.62, z - L / 2, CX + 1.62, z + L / 2, .62); out.beds++;
    // a place on the boards, with somebody beside it or not
    if (i % 2 === 0 && L > 8) { const p = P[N / 2 | 0]; street.add(i % 4 ? 'xseat' : 'xbench', p[0] - .12, z, -PI / 2, 2.6, 1.4, { gap: .5, ledge: 1 }); out.seats++; }
  }

  /** four posts, beams and slats, and something climbing over it all. Two benches, back to back */
  function pergola(z, i) {
    const L = 6.6, X = 1.7, T = 2.92, d = DRIFT[i % 3], F = [CX - X - .5, z - L / 2 - .4, CX + X + .5, z + L / 2 + .4];
    for (let j = 0, n = 12, w = (F[2] - F[0]) / n; j < n; j++) g.box({ x: F[0] + (j + .5) * w, z, tx: 1, tz: 0, nx: 0, nz: 1 }, -w / 2 + .012, w / 2 - .012, Y, Y + .014, -(F[3] - F[1]) / 2, (F[3] - F[1]) / 2, UVW, deck[j % 2], 0, 'FBLRT', W1); for (const s of [-1, 1]) g.cube(CX, Y + .006, z + s * ((F[3] - F[1]) / 2 + .03), F[2] - F[0], .03, .05, c[i % 3], 2.2, ON);
    for (const sx of [-1, 1]) { for (const sz of [-1, 0, 1]) { const x = CX + sx * X, q = z + sz * (L / 2 - .15); g.cube(x, Y + T / 2, q, .13, T, .13, steel); g.cube(x - sx * .072, Y + T / 2 + .2, q, .014, T - 1, .04, c[i % 3], 2.6, ON); solid(x - .1, q - .1, x + .1, q + .1, 2.6); } g.cube(CX + sx * X, Y + T + .08, z, .11, .16, L + .5, steel); }
    for (let k = 0, n = 17; k < n; k++) g.cube(CX, Y + T + .24, z - L / 2 - .1 + (L + .2) * k / (n - 1), X * 2 + 1, .16, .05, board[k % 2], 0, W1);
    for (const sx of [-1, 1]) for (let k = 0; k < 7; k++) { const q = z - L / 2 + .3 + k * (L - .6) / 6 + r.range(-.2, .2), x = CX + sx * (X - .1 + r() * .3); bush(x, Y + T + .42 + r() * .08, q, .42 + r() * .16, col(LEAF[(k + i) % 4]), .5, 9); if (k % 2) limb([x, Y + T + .3, q], [x + sx * r.range(.05, .3), Y + T - .5 - r() * .5, q + r.range(-.15, .15)], .012, .005, '#4a5a34', 4); }
    // flowers hanging down between the slats
    for (let k = 0; k < 16; k++) { const x = CX + r.range(-X, X), q = z + r.range(-L / 2, L / 2), h = 4 + r() * 4 | 0; for (let m = 0; m < h; m++) g.orb(x + r.range(-.025, .025), Y + T + .12 - m * .075, q + r.range(-.025, .025), .062 - m * .0055, 1, 5, 3, col(d[m < h / 2 ? 0 : 1]), .12, [1, 1]); }
    for (let k = 0; k < 10; k++) g.orb(CX + (k % 2 ? .7 : -.7), Y + T + .02 - (k % 3) * .05, z - L / 2 + .5 + k * (L - 1) / 9, .035, 1, 7, 5, col('#ffd9a0'), 5, ON);
    lm.spot(CX, z, 6.5, '#ffd9a0', .6); street.add('xbench', CX - .62, z, -PI / 2, 2.6, 1.4, { gap: .5 }); street.add('xseat', CX + .62, z, PI / 2, 2.6, 1.4, { gap: .5 }); out.roofs++; out.seats += 2;
  }

  const PLAN = ['bloom', 'grass', 'roof', 'green', 'flowers', 'bloom', 'grass', 'green']; let i = 0; for (let z = z0 + 6; z < z1 - 5;) { const kind = PLAN[i % PLAN.length], S = kind === 'roof' ? [7.4] : [12, 9, 6.6]; let L = S.find(l => clear(z + l / 2, l / 2)), k = kind; if (!L && kind === 'roof') { L = [9, 6.6].find(l => clear(z + l / 2, l / 2)); k = 'flowers'; } if (!L) { z += 1.5; continue; } (out.at ||= []).push([k, Math.round(z + L / 2), L]); k === 'roof' ? pergola(z + L / 2, i) : bed(z + L / 2, L, k, i); i++; z += L + (i % 3 ? 5.4 : 8.6); }
  bloom.build(scene); green.build(scene); return out;
}

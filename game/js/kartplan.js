// The kart track on the river: where the deck is, which way the road goes, and how a kart behaves on it. Numbers only, so a whole race runs in Node (tools/kart.mjs).
// On the deck everything is measured from its north-west corner: u to the east, toward the promenade, v to the south, h up from the deck.
const { min, max, abs, hypot: hyp, sin, cos, atan2, floor, PI, sqrt, exp, sign } = Math, TAU = PI * 2;
export const clamp = (v, a, b) => max(a, min(b, v)), turn = (a, b) => { const d = (a - b) % TAU; return d > PI ? d - TAU : d < -PI ? d + TAU : d; };
/** how big the deck is, how high it is over the river, and the way onto it (along v) */
export const SIZE = [76, 45], DY = .14, WAY = [6.5, 11], X0 = -460;
/** where it starts, going south, and the way round. Each point: u, v, h */
export const SITES = {
  taipei: { z: 183, laps: 6, pads: [[25.4, 28.2, 0], [46.4, 40.6, 0]], art: [44.5, 23.5], way: [[57, 9, 0], [57, 18, 0], [57, 27, 0], [56.2, 34.4, 0], [51.4, 39.6, 0], [44.4, 40.4, 0], [38.6, 37.2, .5], [34.4, 31.4, 2.1], [31, 25.4, 3.5], [27.6, 19.4, 3.5], [23.6, 13.2, 2.1], [18.6, 7.8, .5], [11.6, 5, 0], [5.8, 9, 0], [5, 16, 0], [8, 22.6, 0], [7.2, 29, 0], [5.6, 35, 0], [10, 40.2, 0], [16.4, 38.8, 0], [21.4, 33.6, 0], [26, 27.4, 0], [30.8, 21, 0], [35.4, 14.6, 0], [39.2, 8.2, 0], [44.8, 4.6, 0], [52, 4.4, 0]] },
  seoul: { z: 216, laps: 5, pads: [[33.2, 27, 0], [40, 4.6, 0]], art: [7.5, 37.6], way: [[57, 9, 0], [57, 18, 0], [57, 27, 0], [56.2, 34.4, 0], [51, 39.4, 0], [45.2, 36.4, 0], [43.8, 30, 0], [45.6, 23.6, 0], [44.2, 16.6, 0], [38.6, 13, 0], [33.4, 16.8, 0], [33.2, 24.4, 0], [33.4, 32.4, .1], [30.6, 38.6, .7], [24.8, 40.4, 1.8], [20.2, 36, 3], [19.6, 28.6, 3.6], [19.8, 20.8, 3.6], [17.6, 14, 3.6], [11.6, 11.4, 2.9], [6, 15, 1.7], [5, 22, .5], [8.6, 27.6, 0], [15, 26.8, 0], [21, 23, 0], [25.6, 17.4, 0], [26, 10.4, 0], [30.6, 5.4, 0], [38, 4.6, 0], [45, 4.6, 0], [52, 4.4, 0]] },
  shanghai: { z: 163, laps: 5, pads: [[40, 40.6, 0], [30, 7.8, 0]], art: [15.5, 31.6], way: [[57, 9, 0], [57, 18, 0], [57, 27, 0], [56.2, 34.4, 0], [50.4, 40, 0], [42, 40.6, .1], [32, 40.6, 1.3], [22, 40.6, 2.6], [12.4, 39.8, 3.5], [6, 35, 3.6], [5, 27.4, 3.6], [9.6, 21.8, 3.6], [16.4, 22.6, 3.6], [23, 25.6, 3.6], [30, 24.8, 3.2], [36, 20.4, 1.9], [41.4, 15.4, .5], [47.4, 17, 0], [49, 23.8, 0], [46, 30.4, 0], [39.4, 33, 0], [32.6, 31.4, 0], [27.6, 25.6, 0], [23.4, 18.4, 0], [16.4, 14.8, 0], [9, 15.4, 0], [5, 10.4, 0], [9.6, 4.8, 0], [18, 4.8, 0], [27, 7.6, 0], [36, 7.6, 0], [44.4, 4.8, 0], [52, 4.4, 0]] },
};
/** half the width of the road, and half the width of a kart */
export const HW = 3, KW = .68;
/** the straight is in front of the stand: where the line is, and where the six of them stand (v, and which side) */
export const LINE = 27, GRID = [[24.6, -1.3], [23.0, 1.3], [20.4, -1.3], [18.8, 1.3], [16.2, -1.3], [14.6, 1.3]];

/** the way round, cut into even steps: x and z on the deck, y up, which way it goes, how hard it turns */
export function circuit(way, step = .5) {
  const n = way.length, P = [], cat = (a, b, c, d, t) => { // through the points, with the knots spaced by how far apart they are, so that nothing loops
    const D = (p, q) => sqrt(hyp(q[0] - p[0], q[1] - p[1])), t0 = 0, t1 = D(a, b), t2 = t1 + D(b, c), t3 = t2 + D(c, d), T = t1 + (t2 - t1) * t, L = (p, q, u0, u1) => p.map((v, i) => v * (u1 - T) / (u1 - u0) + q[i] * (T - u0) / (u1 - u0)), A = L(a, b, t0, t1), B = L(b, c, t1, t2), C = L(c, d, t2, t3); return L(L(A, B, t0, t2), L(B, C, t1, t3), t1, t2);
  };
  for (let i = 0; i < n; i++) for (let k = 0; k < 40; k++) P.push(cat(way[(i + n - 1) % n], way[i], way[(i + 1) % n], way[(i + 2) % n], k / 40));
  let L = 0; const acc = P.map((p, i) => { const q = P[(i + 1) % P.length], v = L; L += hyp(q[0] - p[0], q[1] - p[1]); return v; }), N = Math.round(L / step), ds = L / N, S = []; let j = 0;
  for (let i = 0; i < N; i++) { const s = i * ds; while (j < P.length - 1 && acc[j + 1] <= s) j++; const p = P[j], q = P[(j + 1) % P.length], e = (j < P.length - 1 ? acc[j + 1] : L) - acc[j], t = (s - acc[j]) / e; S.push({ x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t, y: p[2] + (q[2] - p[2]) * t }); }
  for (let k = 0; k < 14; k++) { const y = S.map((_, i) => (S[(i + N - 2) % N].y + S[(i + N - 1) % N].y + S[i].y * 2 + S[(i + 1) % N].y + S[(i + 2) % N].y) / 6); S.forEach((q, i) => { q.y = max(0, y[i]); }); } // the ramps begin and end gently
  for (let k = 0; k < 10; k++) { const q = S.map((_, i) => ['x', 'z'].map(a => (S[(i + N - 3) % N][a] + S[(i + N - 1) % N][a] + S[i][a] * 2 + S[(i + 1) % N][a] + S[(i + 3) % N][a]) / 6)); S.forEach((p, i) => { [p.x, p.z] = q[i]; }); } // and so do the corners
  S.forEach((p, i) => { const a = S[(i + N - 1) % N], b = S[(i + 1) % N]; p.h = atan2(b.x - a.x, b.z - a.z); p.tx = sin(p.h); p.tz = cos(p.h); p.g = (b.y - a.y) / (2 * ds); p.s = i * ds; });
  S.forEach((p, i) => { p.k = turn(S[(i + 3) % N].h, S[(i + N - 3) % N].h) / (6 * ds); }); // plus is a turn to the left, going along: x east, z south
  return { S, N, L: N * ds, ds };
}
/** the quickest line, between the edges: every point is pulled toward the middle of its neighbors, and kept on the road. o: how far to the right of the middle */
export function line(C, m = HW - 1.15) {
  const { S, N } = C, o = new Float32Array(N), at = i => { const p = S[i % N]; return [p.x + -p.tz * o[i % N] * -1, p.z + p.tx * o[i % N] * -1]; }; // see side()
  for (let k = 0; k < 260; k++) for (let i = 0; i < N; i++) { const w = 8, a = at(i + N - w), b = at(i + w), p = S[i], dx = (a[0] + b[0]) / 2 - p.x, dz = (a[1] + b[1]) / 2 - p.z, d = dx * p.tz - dz * p.tx; o[i] += (clamp(d, -m, m) - o[i]) * .5; }
  C.o = o; // how fast you can go there, with the brakes in mind
  const v = new Float32Array(N), w = 5; for (let i = 0; i < N; i++) { const a = at(i + N - w), b = at(i), c = at(i + w), h1 = atan2(b[0] - a[0], b[1] - a[1]), h2 = atan2(c[0] - b[0], c[1] - b[1]), k = abs(turn(h2, h1)) / (w * C.ds); v[i] = min(30, 2.35 / max(k, .02)); } for (let k = 0; k < 2; k++) for (let i = N - 1; i >= 0; i--) v[i] = min(v[i], sqrt(v[(i + 1) % N] ** 2 + 2 * 11 * C.ds)); C.v = v;
  // how much of the bend is still to come, from each step of the way
  const T = C.turn = new Float32Array(N); for (let k = 0; k < 2; k++) for (let i = N - 1; i >= 0; i--) { const q = S[i].k, n = S[(i + 1) % N].k; T[i] = abs(q) < .035 ? 0 : q * C.ds + (sign(q) === sign(n) ? T[(i + 1) % N] : 0); } return C;
}
/** a place on the deck, given how far along and how far to the left. d is plus to the left of the way you're going: +x when you go +z */
export const side = (C, i, d) => { const p = C.S[((i % C.N) + C.N) % C.N]; return [p.x + p.tz * d, p.z - p.tx * d, p.y]; };
/** how far along something is, looking only near where it was. d: how far to the left of the middle */
export function find(C, x, z, i0, w = 14) { const { S, N } = C; let b = 0, bd = 1e9; for (let k = -w; k <= w; k++) { const i = ((i0 + k) % N + N) % N, p = S[i], d = (x - p.x) ** 2 + (z - p.z) ** 2; if (d < bd) { bd = d; b = i; } } const p = S[b], dx = x - p.x, dz = z - p.z, al = dx * p.tx + dz * p.tz, q = S[(b + (al > 0 ? 1 : N - 1)) % N], t = min(1, abs(al) / C.ds); return { i: b, s: (b * C.ds + al + C.L) % C.L, d: dx * p.tz - dz * p.tx, y: p.y + (q.y - p.y) * t, h: p.h + turn(q.h, p.h) * t, g: p.g, k: p.k }; }

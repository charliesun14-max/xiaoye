// Where the Cloud Rail goes: a closed curve through the pink tower's entrance hall, under its base, twice round its legs, and out over the plaza and the river.
// Everything is measured from the middle of the tower (PEARL in pudongplan.js), y up from the ground. No drawing here, so that a test can read it as well.
import { PEARL } from './pudongplan.js';

const { sin, cos, min, max, abs, PI, sqrt, hypot } = Math, G = 9.8, clamp = (x, a, b) => min(b, max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
export const ORIGIN = [PEARL[0], 0, PEARL[1]], LANE = 7.4, REST = .34, STEP = .5;
/** x, y, z, how much of a loop it is (0 or 1), how far it has rolled over */
export const POINTS = (() => {
  const P = [], p = (x, y, z, q = 0, f = 0) => P.push([x, y, z, q, f]); let f = 0;
  for (let x = 30; x > -1; x -= 3) p(x, REST, LANE); // the hall, and the start of the tunnel
  p(-3, .8, 7.35); p(-6, 2.1, 7); p(-9, 4, 6.3); p(-12, 6.2, 5.2); p(-14.9, 8.4, 3.6); p(-17.6, 10, 1.2);
  { const a = 3.2, b = PI * 4 - .05, n = 34; for (let i = 0; i <= n; i++) { const t = i / n, A = lerp(a, b, t), R = lerp(20.6, 22, min(1, t * 6)); p(cos(A) * R, lerp(11.9, 66, t), sin(A) * R); } }
  p(22.2, 67.6, 6); p(22.8, 68, 13); p(24, 66.6, 20); p(25.6, 62.4, 26); p(27.6, 55, 31); p(29.8, 46, 35.6); p(32, 36.6, 40.2); p(34.6, 27.4, 45.4); p(37.6, 18.8, 52); p(41, 12, 60); p(44.4, 7.4, 69); p(47.2, 5, 79);
  // the loop. It's tighter at the top than at the bottom, like all the good ones
  { let x = 48.6, y = 4.4, z = 88, a = 0, s = 0; const ds = .5, D = 7, W = 1 / 30, T = 1 / 10.6; let L = 0, b = 0; while (b < PI * 2) { b += (W + (T - W) * (1 - cos(b)) / 2) * ds; L += ds; } p(x, y, z); let nx = 0; while (a < PI * 2) { const k = W + (T - W) * (1 - cos(a)) / 2; a += k * ds; s += ds; y += sin(a) * ds; z += cos(a) * ds; if (s - nx >= 5) { nx = s; const u = s / L; p(x + D * u * u * (3 - 2 * u), y, z, 1); } } f = 0; p(x + D + .3, 4.5, z + 6); p(x + D + .5, 5.4, z + 14); }
  // up and over on its side, out above the water
  { const c = [89, 132], R = 32.5; for (let i = 0; i <= 12; i++) { const A = PI - i / 12 * PI; p(c[0] + cos(A) * R, 8.4 + 22 * sin(clamp(i / 12, 0, 1) * PI) ** 1.5, c[1] + sin(A) * R * 1.12); } }
  // twice round its own line, along the river
  { const xc = 121.5, yc = 12.2, r = 3.1, z0 = 122, z1 = 44, n = 24; for (let i = 0; i <= n; i++) { const t = i / n, u = t * t * (3 - 2 * t), F = lerp(t, u, .5) * PI * 4; p(xc - sin(F) * r, yc - cos(F) * r, lerp(z0, z1, t), 0, F); } f = PI * 4; }
  p(121, 10, 36, 0, f); p(119.4, 13.4, 25, 0, f); p(116.6, 17.4, 14, 0, f); p(113, 19.6, 3, 0, f); p(109.2, 19, -8, 0, f); p(105.6, 16.6, -19, 0, f); p(102.6, 14, -31, 0, f); p(100.4, 12.6, -43, 0, f); p(99.2, 12.6, -55, 0, f);
  { const c = [70, -72], R = 28.6; for (let i = 0; i <= 13; i++) { const A = -.18 - i / 13 * (PI * 1.5 - .3); p(c[0] + cos(A) * R, lerp(12.8, 4.6, clamp(i / 12, 0, 1) ** 1.3), c[1] + sin(A) * R, 0, f); } }
  { const c = [80, -18], R = 25.4; for (let i = 0; i <= 8; i++) { const A = -PI / 2 + i / 8 * PI; p(c[0] + cos(A) * R, lerp(4.2, 4.0, i / 8), c[1] + sin(A) * R, 0, f); } }
  for (const [x, y] of [[74, 3.9], [68, 3.6], [62, 3.1], [56, 2.5], [50, 1.85], [45, 1.25], [40, .75], [36, .42], [33, .34]]) p(x, y, LANE, 0, f);
  return P;
})();

const norm = v => { const l = hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** the curve cut into even pieces: P where it is, T where it points, U which way is up for whoever sits on it, V how fast the train goes there by itself */
export function rail() {
  const C = POINTS, n = C.length, raw = [], wrap = i => (i % n + n) % n, roll0 = PI * 4;
  for (let i = 0; i < n; i++) for (let j = 0; j < 12; j++) { const t = j / 12, a = C[wrap(i - 1)], b = C[i], c = C[wrap(i + 1)], d = C[wrap(i + 2)], w = [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], q = [0, 1, 2, 3].map(k => a[k] * w[0] + b[k] * w[1] + c[k] * w[2] + d[k] * w[3]), F = [a, b, c, d].map((v, k) => v[4] + (wrap(i - 1 + k) < 12 && i > n / 2 ? roll0 : 0) - (wrap(i - 1 + k) > n / 2 && i < 12 ? roll0 : 0)); raw.push([...q, F[0] * w[0] + F[1] * w[1] + F[2] * w[2] + F[3] * w[3]]); }
  const m = raw.length, len = [0]; for (let i = 1; i <= m; i++) { const a = raw[i - 1], b = raw[i % m]; len.push(len[i - 1] + hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
  const L = len[m], N = Math.round(L / STEP), h = L / N, P = [], Q = [], F = []; let k = 0; for (let i = 0; i < N; i++) { const s = i * h; while (len[k + 1] < s) k++; const t = (s - len[k]) / (len[k + 1] - len[k]), a = raw[k], b = raw[(k + 1) % m]; P.push([0, 1, 2].map(j => lerp(a[j], b[j], t))); Q.push(lerp(a[3], b[3], t)); F.push(lerp(a[4], b[4] + (b[4] < a[4] - PI ? roll0 : 0), t)); }
  const w = i => (i % N + N) % N, T = P.map((_, i) => norm([0, 1, 2].map(j => P[w(i + 1)][j] - P[w(i - 1)][j]))), K = P.map((_, i) => [0, 1, 2].map(j => (P[w(i + 1)][j] - 2 * P[i][j] + P[w(i - 1)][j]) / h / h));
  // where things happen, by how far along it is. The train's nose stands at `stop`
  const at = f => { let b = 0, d = 1e9; for (let i = 0; i < N; i++) { const e = f(P[i], i); if (e < d) { d = e; b = i; } } return b * h; }, stop = at(p => hypot(p[0] - 13.4, p[1] - REST, p[2] - LANE)), hatch = at(p => hypot(p[0] + 13, p[1] - 7, p[2] - 4.6)), top = at((p, i) => i * h < 420 ? -p[1] : 1e6), brake = at((p, i) => i * h > L / 2 ? hypot(p[0] - 79, p[2] - LANE) : 1e6), door = at((p, i) => i * h > L / 2 ? hypot(p[0] - 30, p[2] - LANE) : 1e6), cam = at((p, i) => i * h > top ? abs(p[1] - 34) + (i * h - top > 90 ? 1e6 : 0) : 1e6);
  // how fast: thrown out of the hall, pulled up, and after that nothing but weight, until the brakes
  const V = new Float32Array(N); let v = 0; for (let j = 0; j < N; j++) { const i = w(Math.round(stop / h) + j), s = i * h, o = j * h; V[i] = v; v = pace(v, s, T[i][1], h / max(1.2, v), { stop, hatch, top, brake, door, L, o }); }
  let U = P.map((_, i) => { const a = K[i].map(q => q * V[i] ** 2), t = T[i], q = clamp(Q[i], 0, 1), u0 = [a[0] * .85, G, a[2] * .85], u1 = a, l1 = hypot(...u1) || 1, l0 = hypot(...u0); const u = [0, 1, 2].map(j => lerp(u0[j] / l0, u1[j] / l1, q)), d = dot(u, t); return norm(u.map((x, j) => x - t[j] * d)); });
  for (let k = 0; k < 3; k++) { const r = 9, S = U.map((_, i) => { const a = [0, 0, 0]; for (let j = -r; j <= r; j++) { const u = U[w(i + j)]; a[0] += u[0]; a[1] += u[1]; a[2] += u[2]; } const t = T[i], d = dot(a, t); return norm(a.map((x, j) => x - t[j] * d)); }); U = S; }
  U = U.map((u, i) => { const f = F[i]; if (abs(sin(f / 2)) < 1e-6) return u; const t = T[i], r = cross(t, u); return norm([0, 1, 2].map(j => u[j] * cos(f) + r[j] * sin(f))); });
  return { P, T, U, K, V, Q, N, h, L, stop, hatch, top, brake, door, cam };
}
let memo; /** worked out once */
export const track = () => memo ||= rail();
/** the pipe it leaves through: how wide, how far over the rails its middle is, and where it comes out of the roof at y 7 */
export const PIPE = { r: 1.95, up: 1.05, end: 7.3 };
export function mouth() { const R = track(); let i = Math.round(R.stop / R.h); const c = j => [0, 1, 2].map(k => R.P[j][k] + R.U[j][k] * PIPE.up); while (c(i)[1] < 7) i++; const p = c(i), t = R.T[i], l = hypot(t[0], t[2]); return { x: p[0], z: p[2], a: PIPE.r / t[1], b: PIPE.r, dx: t[0] / l, dz: t[2] / l }; }
/** one moment of the ride: how fast it's going a little later */
export function pace(v, s, dy, dt, R) {
  const o = R.o ?? ((s - R.stop + R.L) % R.L), up = (R.top - R.stop + R.L) % R.L, br = (R.brake - R.stop + R.L) % R.L, dr = (R.door - R.stop + R.L) % R.L, hh = (R.hatch - R.stop + R.L) % R.L;
  if (o < hh * .8) return min(18.5, v + 10 * dt); if (o > dr - 5) { const left = max(0, R.L - o); return min(v, max(.5, sqrt(2 * .55 * left + .02))); }
  v += (-G * dy - .06 - .00042 * v * v) * dt; if (o < up) v = max(v, 10.5 + min(0, 0)); if (o > br) { const want = 4.6; if (v > want) v = max(want, v - 6.6 * dt); else v = want; } return max(v, 2);
}
/** the train's middle stands here on the ground: anything that must not be in the way of it */
export const LOW = 2.6;

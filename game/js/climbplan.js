// The climbing tower on the river: where it stands, its three walls, where every hold is, and how a body hangs between two of them. Numbers only, so it runs in Node too.
// A place on a wall is [u, v]: u meters to the right of its middle as you look at it, v meters up. w is how far out from it.
import { CITY } from './where.js';
const { sin, cos, hypot, min, max, atan } = Math;
/** the deck, and the walkway to it */
export const PLAT = { x0: -409, x1: -385, z0: 126.4, z1: 145.6 }, WALK = [133.5, 138.5], PY = .14;
/** the tower: its middle, half its width, how high the walls go, how far the north one leans out at the top */
export const TOWER = { x: -399.4, z: 136, r: 4.1, H: 15.6, lean: 2.7 };
const T = TOWER, a = atan(T.lean / T.H), S = sin(a), C = cos(a);
/** the walls: a point at the bottom, which way is right, up and out. e: toward the promenade. n: leans over you. s: two lanes for a race */
export const FACE = {
  e: { o: [T.x + T.r, PY, T.z], r: [0, 0, -1], u: [0, 1, 0], n: [1, 0, 0], L: T.H },
  n: { o: [T.x, PY, T.z - T.r], r: [-1, 0, 0], u: [0, C, -S], n: [0, -S, -C], L: T.H / C },
  s: { o: [T.x, PY, T.z + T.r], r: [1, 0, 0], u: [0, 1, 0], n: [0, 0, 1], L: T.H },
};
/** a place on a wall, in the world */
export const at = (f, u, v, w = 0) => [0, 1, 2].map(i => f.o[i] + f.r[i] * u + f.u[i] * v + f.n[i] * w);

/** how far you can throw yourself */
export const LEAP = 2.05;
/** where the middle of your shoulders goes when your hands are on a (right) and b (left), and how far you tip over */
export function hang(a, b) { const roll = max(-.42, min(.42, (a.v - b.v) * .42)), c = .178 * cos(roll), s = .178 * sin(roll); let x = (a.u + b.u) / 2, y = min(a.v, b.v) - .16; for (let n = 0; n < 14; n++) for (const [h, k] of [[a, 1], [b, -1]]) { const dx = h.u - x - k * c, dy = h.v - y - k * s, d = hypot(dx, dy); if (d > .42) { const q = (1 - .42 / d) * .62; x += dx * q; y += dy * q; } } return [x, y, roll]; }
/** how long your longer arm has to be for that. Up to .5 will do */
export function arms(a, b) { const [x, y, r] = hang(a, b), c = .178 * cos(r), s = .178 * sin(r); return max(hypot(a.u - x - c, a.v - y - s), hypot(b.u - x + c, b.v - y + s)); }
const ARM = .5;
// a hold: u v, k: 0 a good one, 1 an edge, 2 round and slippery. blink: only there half the time. far: you have to jump for it. bonus: a lantern
const route = (n, zh, face, c, par, o, L) => ({ n, zh, face, c, par, ...o, H: L.map(([u, v, k = 0, x = {}], i) => ({ u, v, k, i, ...x })) });
/** holds left and right in turn, from the last one up to v1. mid: where the way goes */
const zig = (L, v1, dv, mid, wide, kind, blink = []) => { let v = L.slice(-2).reduce((m, h) => max(m, h[1]), 0); const n = Math.round((v1 - v) / dv), d = (v1 - v) / n, [a, b] = L.slice(-2), r0 = L.length < 3 ? 1 : a[1] > b[1] ? (b[0] > a[0] ? 1 : 0) : (a[0] > b[0] ? 1 : 0); for (let i = 0; i < n; i++) { const r = (i + r0) % 2; v += d; L.push([mid(v) + (r ? wide : -wide) * (1 + .22 * sin(i * 2.3)), v + .05 * sin(i * 5.1), kind(i), blink.includes(i) ? { blink: i * .9 + .1 } : {}]); } };
/** a lantern out to one side (s: 1 right) of the holds near v */
const lamp = (L, v, s) => { const h = L.filter(q => !q[3]?.bonus).slice(0, -2).filter((q, i, l) => l.some(o => o !== q && Math.abs(o[1] - q[1]) < .7 && (o[0] - q[0]) * s > .25)).sort((a, b) => Math.abs(a[1] - v) - Math.abs(b[1] - v))[0]; L.push([h[0] + s * 1.06, h[1] + .3, 0, { bonus: 1 }]); };
const E1 = [[-1.75, 1.62, 0], [-2.25, 1.42, 0]]; zig(E1, 5.2, .5, v => -2 + .5 * sin(v * .8), .3, i => i % 3 === 1 ? 1 : 0); zig(E1, 10, .52, v => -2 + .55 * sin(v * .62), .31, i => i === 1 ? 0 : i % 2); zig(E1, 14.55, .48, v => -1.9 + .5 * sin(v * .5), .29, i => i === 2 ? 0 : i % 3 ? 1 : 0); E1.push([-1.5, 15.05, 0], [-2, 15.1, 0]); lamp(E1, 5.2, -1); lamp(E1, 8.6, 1); lamp(E1, 12, -1);
const E2 = [[1.95, 1.62, 0], [1.45, 1.42, 0]]; zig(E2, 4.4, .54, v => 1.7 + (v - 1.6) * .22, .32, i => i % 2 ? 1 : 0); { const [u, v] = E2[E2.length - 1]; E2.push([u + .6, v + .22, 0], [u + .05, v + .55, 0], [u + .2, v + 2.1, 0, { far: 1 }], [u - .35, v + 1.95, 1]); } zig(E2, 9.9, .52, v => 2.55 - (v - 6.5) * .3, .32, i => i % 3 === 1 ? 2 : 1); { const [u, v] = E2[E2.length - 1]; E2.push([u + .5, v + .2, 0], [u + 1.5, v + 1.05, 0, { far: 1 }], [u + .95, v + 1.18, 1]); } zig(E2, 14.55, .52, v => 2.1 - (v - 11) * .06, .3, i => i % 3 === 2 ? 2 : 1); E2.push([2.2, 15.05, 0], [1.7, 15.1, 0]); lamp(E2, 3.4, -1); lamp(E2, 8.2, 1); lamp(E2, 12.6, -1);
const N1 = [[.3, 1.62, 0], [-.28, 1.45, 0]]; zig(N1, 4.4, .55, v => (v - 1.6) * .3, .33, i => i % 2 ? 1 : 2); { const [u, v] = N1[N1.length - 1]; N1.push([u - .55, v + .15, 0], [u - 1.7, v + 1.15, 0, { far: 1 }], [u - 1.15, v + 1.3, 1]); } zig(N1, 8.4, .52, v => -.28 - (v - 5.6) * .08, .32, i => 1 + i % 2, [1, 3]); { const [u, v] = N1[N1.length - 1]; N1.push([u + .3, v + .4, 0], [u + 1.65, v + 1.25, 0, { far: 1 }], [u + 1.1, v + 1.4, 1]); } zig(N1, 12.2, .5, v => .95 - (v - 9.7) * .22, .32, i => 2 - i % 2, [0, 2, 4]); { const [u, v] = N1[N1.length - 1]; N1.push([u + .1, v + .42, 0], [u + .1, v + 2.02, 0, { far: 1 }], [u - .45, v + 1.86, 1]); } zig(N1, 14.7, .5, () => N1[N1.length - 1][0] * .5, .28, () => 0); { const u = N1[N1.length - 1][0]; N1.push([u + .3, 15.25, 0], [u - .28, 15.3, 0]); } lamp(N1, 3.8, 1); lamp(N1, 7.4, -1); lamp(N1, 11.2, 1);
/** the three climbs */
export const ROUTES = [route('Lantern Street', { taipei: '燈籠街', seoul: '등불 골목', shanghai: '灯笼街' }[CITY], 'e', '#3dff9a', 45, { pay: 60, win: 200, base: 100 }, E1), route('River Dragon', { taipei: '河龍', seoul: '강의 용', shanghai: '江龙' }[CITY], 'e', '#38b6ff', 50, { pay: 100, win: 500, base: 200 }, E2), route('Night Shift', { taipei: '夜班', seoul: '야간 근무', shanghai: '夜班' }[CITY], 'n', '#ff4fa8', 60, { pay: 150, win: 1200, base: 350, steep: 1 }, N1)];
/** the lanes for the race: 24 holds, right hand and left hand in turn, the same in both */
export const LANE = [-1.85, 1.85], RUNG = Array.from({ length: 24 }, (_, i) => ({ u: (i % 2 ? -1 : 1) * (.2 + .1 * sin(i * 1.9)) + .32 * sin(i * .72), v: 1.5 + i * .57, k: 0, i }));
/** is there a way on after that? h: the new hold, o: the other hand's, s: the hand that went */
const on = (H, h, o, s) => H.some(n => n !== h && n !== o && !n.bonus && n.v > o.v + .1 && hypot(n.u - h.u, n.v - h.v) < LEAP && (n.far || arms(s ? n : h, s ? h : n) <= ARM));
/** the best hold to go for: H the holds, R and L what your hands are on, (dx, dy) which way you want to go (0, 0: up), last: the hand that moved last. Gives [hold, hand, how far, do you have to jump] */
export function next(H, R, L, dx, dy, last, had = () => false) {
  const [x, y] = hang(R, L), l = hypot(dx, dy), free = l < .3; if (free) { dx = 0; dy = 1; } else { dx /= l; dy /= l; } let best = null, bs = -9; const top = max(R.v, L.v);
  for (const h of H) { if (h === R || h === L || had(h) || free && h.bonus) continue; for (const s of [0, 1]) { const o = s ? R : L, m = s ? L : R, d = hypot(h.u - o.u, h.v - o.v); if (d > LEAP) continue; const far = arms(s ? o : h, s ? h : o) > ARM; if (far && (!h.far || (h.u - o.u) * (s ? -1 : 1) < -.15)) continue; const ax = h.u - (m.u + x) / 2, ay = h.v - (m.v + y) / 2, r = hypot(ax, ay) || 1, dot = (ax * dx + ay * dy) / r; if (dot < (free ? .1 : .35) || free && h.v < m.v + .1) continue; const cross = s ? h.u - o.u : o.u - h.u; const q = dot * 1.5 - Math.abs(d - .85) * .35 - max(0, cross + .16) * 2 - (s === last ? .35 : 0) - (free && !far ? max(0, m.v - o.v) * .5 : 0) + (h.v > top ? .25 : 0) - (far ? .5 : 0) + (h.bonus && !free ? .3 : 0) - (free && h.v < 14.9 && !on(H, h, o, s) ? 1 : 0); if (q > bs) { bs = q; best = [h, s, d, far]; } } }
  return best;
}

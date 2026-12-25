// Where the ice rink in Seoul lies: inside the big silver hall with no corners in it. Only numbers here, nothing is drawn.
const PI = Math.PI, TAU = PI * 2;
/** the hall from outside: its middle, half as wide and half as long, how square, and its size at eight heights */
export const SHELL = { x: 77.5, z: 212.7, A: 19.3, B: 30.1, n: 2.6, N: 56, Y: [.14, 3.2, 6.5, 10, 13.5, 16.4, 18.2, 18.9], W: [.8, .97, 1.02, 1, .93, .78, .5, .16] };
/** a point of its skin. i goes round (0 looks at the avenue), j up. o: how far in from it */
export const skin = (i, j, o = 0) => { const S = SHELL, a = i / S.N * TAU, c = Math.cos(a), q = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), S.n) + Math.pow(Math.abs(q), S.n), -1 / S.n) * S.W[j], lift = j ? 1 + .22 * Math.sin(a * 2 + .7) * (j / 7) : 1, r = Math.hypot(c * k * S.A, q * k * S.B), f = (r - o) / r; return [S.x + c * k * S.A * f, S.Y[j] * lift - (j ? o * .8 : 0), S.z + q * k * S.B * f]; };
/** the doorway: which two strips of the lowest row are left out, and half its width */
export const DOOR = { i: [55, 0], hw: 2.6, h: 3.1, out: 97.9 };
/** the room. Its front looks at the avenue: x runs north, z runs from the door to the back */
export const ROOM = { x: 95.8, z: 239.7, yaw: PI / 2, w: 54, D: 36.6, H: 21.5 };
/** the ice in the room: middle, half its length and width, how round its corners are */
export const ICE = { x: 27, z: -19.4, L: 18, W: 9, r: 6, gate: 1.15 };
/** from the world to the ice and back (x along it, z towards the door) */
export const toIce = (x, z) => [ROOM.z - z - ICE.x, x - ROOM.x - ICE.z];
export const toWorld = (x, z) => [ROOM.x + z + ICE.z, ROOM.z - x - ICE.x];
/** how far inside the boards. Below 0 you're in the wood */
export const inside = (x, z, I = ICE) => { const a = Math.abs(x) - (I.L - I.r), b = Math.abs(z) - (I.W - I.r); return I.r - Math.hypot(Math.max(a, 0), Math.max(b, 0)) - Math.min(Math.max(a, b), 0); };
/** which way is out, where you are */
export const outward = (x, z, I = ICE) => { const a = Math.abs(x) - (I.L - I.r), b = Math.abs(z) - (I.W - I.r); let u, v; if (a > 0 && b > 0) { const l = Math.hypot(a, b) || 1; u = a / l; v = b / l; } else if (a > b) { u = 1; v = 0; } else { u = 0; v = 1; } return [Math.sign(x || 1) * u, Math.sign(z || 1) * v]; };
/** the edge of the ice as n points. m: how far in */
export function edge(n, m = 0) { const T = lap(0, m)[4], out = []; for (let i = 0; i < n; i++) out.push(lap(i / n * T, m)); return out; }
/** skating along the boards, m in from them: s metres on from the middle of the front, always turning left. [x, z, heading, 1 in a bend, how far round it is] */
export function lap(s, m) {
  const { L, W, r } = ICE, q = Math.max(.6, r - m), a = L - r, b = W - r, Q = PI / 2 * q, R = r - m, e = R < q ? q - R : 0, A = a - e, B = b - e; // e: far from the boards the bends would turn inside out, so the straights get shorter instead
  const T = 4 * A + 4 * B + 4 * Q, seg = [A, Q, 2 * B, Q, 2 * A, Q, 2 * B, Q, A], X = a - e, Z = b - e; s = ((s % T) + T) % T; let i = 0; while (i < 8 && s > seg[i]) s -= seg[i++]; const k = s / q;
  switch (i) { case 0: return [s, Z + q, PI / 2, 0, T]; case 1: return [X + Math.sin(k) * q, Z + Math.cos(k) * q, PI / 2 + k, 1, T]; case 2: return [X + q, Z - s, PI, 0, T]; case 3: return [X + Math.cos(k) * q, -Z - Math.sin(k) * q, PI + k, 1, T]; case 4: return [X - s, -Z - q, PI * 1.5, 0, T]; case 5: return [-X - Math.sin(k) * q, -Z - Math.cos(k) * q, PI * 1.5 + k, 1, T]; case 6: return [-X - q, -Z + s, 0, 0, T]; case 7: return [-X - Math.cos(k) * q, Z + Math.sin(k) * q, k, 1, T]; default: return [-X + s, Z + q, PI / 2, 0, T]; }
}
/** the race: two straights and two half circles round the black blocks. u: how far out from the inside line */
export const TRACK = { h: 9.2, r: 3.4, wide: 4.1, ref: 4.4 };
export const LAP = 4 * TRACK.h + TAU * TRACK.ref;
export function race(s, u) { const { h, r, ref } = TRACK, R = r + u, C = PI * ref; s = ((s % LAP) + LAP) % LAP; if (s < h) return [s, R, PI / 2, 0]; s -= h; if (s < C) { const k = s / ref; return [h + Math.sin(k) * R, Math.cos(k) * R, PI / 2 + k, 1]; } s -= C; if (s < 2 * h) return [h - s, -R, PI * 1.5, 0]; s -= 2 * h; if (s < C) { const k = s / ref; return [-h - Math.sin(k) * R, -Math.cos(k) * R, PI * 1.5 + k, 1]; } s -= C; return [-h + s, R, PI / 2, 0]; }
/** where the ice machine is parked: behind the boards at the far end, nose to the ice, with a gate of its own */
export const PARK = { x: -21, z: 0, h: PI / 2, gate: 1.4 };

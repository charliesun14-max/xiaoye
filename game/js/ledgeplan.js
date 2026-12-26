// The ledge round the gold tower in Shanghai, eighty-eight floors up: eight sides, a wall on one hand and nothing on the other. Shared by what's drawn and by the walk.
import { GOLD } from './pudongplan.js';
const { hypot, min, max, floor, SQRT1_2: D } = Math, W = 22 * .965 ** 7, I = W * .8 / 2, IB = W * .8 * .32, O = (W + .8) / 2, OB = (W + .8) * .32;
export const LEDGE = { x: GOLD[0], y: 129, z: GOLD[1], wall: I, wide: O - I, line: 1.62, off: 1.98 };
// the corners in the order you come to them. You start in the middle of the east side and go north, so that the drop is on your right
const ring = (a, b) => [[a, 0], [a, -b], [b, -a], [-b, -a], [-a, -b], [-a, b], [-b, a], [b, a], [a, b], [a, 0]], A = ring(I, IB), B = ring(O, OB), OUT = [[1, 0], [D, -D], [0, -1], [-D, -D], [-1, 0], [-D, D], [0, 1], [D, D], [1, 0]];
const len = f => A.slice(1).map((p, i) => hypot(p[0] - A[i][0] + (B[i + 1][0] - p[0] - B[i][0] + A[i][0]) * f, p[1] - A[i][1] + (B[i + 1][1] - p[1] - B[i][1] + A[i][1]) * f)), L = len(.45), S = [0]; for (const l of L) S.push(S[S.length - 1] + l);
/** how far it is to the start of each side, and all the way round */
export const SIDE = S, ROUND = S[S.length - 1];
/** a place on it: s meters along, q meters out from the wall. x and z are measured from the middle of the tower */
export function spot(s, q) { s = min(max(s, 0), ROUND - 1e-4); let i = 0; while (S[i + 1] <= s) i++; const t = (s - S[i]) / L[i], f = q / LEDGE.wide, P = j => [A[j][0] + (B[j][0] - A[j][0]) * f, A[j][1] + (B[j][1] - A[j][1]) * f], a = P(i), b = P(i + 1), o = OUT[i]; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, i, t, ox: o[0], oz: o[1], fx: o[1], fz: -o[0] }; }
/** what there is to do on the way, in meters from the door */
export const STOP = { photo: S[1] + L[1] * .5, box: [-1.1, 1.5], nest: S[3] + L[3] * .5, washer: S[4] + L[4] * .5, lean: S[5] + L[5] * .5, beam: S[7] + L[7] * .5 };
/** the beam: how far it sticks out from the edge, and how wide it is */
export const BEAM = { out: 4.4, wide: .34 };

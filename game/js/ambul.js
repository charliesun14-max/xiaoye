// The ambulance: a van with a high box behind the cab. Red stripes in Taipei, orange and yellow in Seoul, blue in Shanghai. wheels.js adds it to its own lists.
import { THREE, M, col } from './core.js';
import { Shell, skin, pane, mirror } from './bodywork.js';
import { CITY } from './where.js';

const PI = Math.PI, P = [1, 0], MET = [0, 1], DULL = [0, 2], W1 = [1, 1, 1], D = col('#14171c'), K = col('#0b0c0f'), CHR = col('#b9c0c4'), GL = col('#0d1218');
/** broad: the band along the side, thin: the line over it, no: what to ring, c1 c2: the letters and the lamps on the roof */
export const LIVERY = { taipei: { broad: '#d8232a', thin: '#d8232a', no: '119', word: '急診 Emergency' }, seoul: { broad: '#f07a1a', thin: '#c8d820', no: '119', word: '응급실 Emergency' }, shanghai: { broad: '#1f5fc0', thin: '#d8232a', no: '120', word: '急诊 Emergency' } }[CITY];
export const AMB = { n: 'an ambulance', zh: '救護車', med: 'road', w: 1.92, l: 5.2, max: 27, acc: 8.4, turn: .98, grip: 7.4, R: .34, ax: [-1.62, 1.62], door: [.4, 1.62, .66], s: [[.46, -.1, .86], [-.46, -.1, .86], [.2, .12, -.9], [-.5, .12, -1.5]], cam: [7.6, 3.4, 1.75], eng: .82, hp: 18, legs: 'up' };
export const YDOOR = [.42, 1.06];
export const low = () => new Shell({ w: 1.92, R: .34, ax: [-1.62, 1.62], z0: -2.6, z1: 2.6, sill: .3, nose: .1, bow: .13, flare: .014, tuck: .06, crown: .02, tops: [[-2.6, 1.12], [-2.4, 1.13], [1.5, 1.13], [1.8, 1.09], [2.25, .97], [2.6, .8]], cab: [-2.5, 1.72] });
const box = new Shell({ w: 1.9, R: .34, ax: [-9, 9], z0: -2.6, z1: .52, sq: 1, sill: 1.07, nose: .03, bow: .05, flare: 0, tuck: .02, crown: .05, tops: [[-2.6, 2.4], [-2.35, 2.48], [-.2, 2.48], [.2, 2.44], [.52, 2.28]] });
/** a number in the dots of the plates, written on a side. h: how tall */
const digits = (S, g, s, z, y, h, t, PX, c) => { const p = h / 5; [...t].forEach((ch, i) => (PX[ch] || []).forEach((row, r) => { for (let a = 0; a < 3; a++) if (row >> (2 - a) & 1) { const u = z - s * ((i * 4 + a) * p), Y = y + h - (r + 1) * p; S.side(g, s, u, u - s * p, Y, Y + p * 1.02, .012, c, .3, [0, 0], 1, 1); } })); };
export const ambulance = ({ SH, roofing, doors, lights, plates, rims, bust, PX }) => (g, live, who, G) => {
  const S = SH.ambul, { broad, thin, no } = LIVERY, q = AMB, x = .82, y0 = 1.12, a = q.door[1], b = q.door[2]; S.build(g, W1, P); box.build(g, W1, P); doors(g, 'ambul', S, live);
  // the cab: a roof under the front of the box, a wall behind the seats, posts, a dashboard with a radio on it
  roofing(g, .84, .4, 1.3, 2.0, W1, P, .05); g.cube(0, 1.62, .5, 1.72, 1.1, .05, col('#2a2d35'), 0, DULL); g.cube(0, 1.6, .53, .7, .42, .012, GL, 0, DULL); g.cube(0, y0 - .01, 1.1, 1.5, .02, 1.15, K, 0, DULL); skin(g, [[[-.84, 2.03, .72], [-.42, 2.05, .74], [0, 2.06, .75], [.42, 2.05, .74], [.84, 2.03, .72]], [[-.86, 2.3, .5], [-.42, 2.36, .5], [0, 2.38, .5], [.42, 2.36, .5], [.86, 2.3, .5]]], W1, 0, P, [0, 1.6, 0]);
  for (const s of [-1, 1]) { g.limb([s * x, y0 - .01, 1.78], [s * .77, 1.96, 1.24], .042, .034, D, 0, DULL, 6); g.limb([s * .87, y0, .56], [s * .82, 1.96, .56], .036, .036, W1, 0, P, 5); mirror(g, s, s * .95, 1.36, 1.6, D, DULL, 1.05); g.limb([s * .86, 1.2, 1.64], [s * 1.0, 1.3, 1.6], .016, .016, D, 0, DULL, 4); g.cube(s * .46, 1.34, .66, .46, .52, .1, col('#26292f'), 0, DULL); g.cube(s * .46, 1.68, .66, .24, .16, .08, col('#26292f'), 0, DULL); }
  g.cube(0, 1.17, 1.6, 1.42, .09, .3, col('#15171c'), 0, DULL); g.cube(.46, 1.24, 1.52, .26, .06, .02, col('#8fe8ff'), 1.3); g.cube(0, 1.26, 1.54, .24, .13, .03, col('#4a8aff'), 1.1); g.geo(new THREE.TorusGeometry(.185, .018, 5, 16), M(.46, 1.28, 1.36, -.7), K, 0, DULL);
  if (G) { pane(G, [-x, y0, 1.78], [x, y0, 1.78], [.76, 1.96, 1.26], [-.76, 1.96, 1.26], .06, 6); pane(G, [-.88, y0, 1.7], [-.88, y0, .6], [-.82, 1.95, .6], [-.79, 1.95, 1.22], .005, 1); }
  // the box: a line of milky windows with a lamp on behind them, the band, the number, a line of light under the roof
  for (const s of [-1, 1]) {
    box.side(g, s, -2.3, -.1, 1.5, 1.98, .006, GL, 0, DULL, 8); for (const z of [-2.2, -1.12]) box.side(g, s, z, z + .98, 1.55, 1.93, .012, col('#dfeaf0'), .5, DULL, 4); box.side(g, s, -2.5, .46, 2.3, 2.345, .008, col(thin), .5, [0, 0], 10, 1); g.cube(s * .93, 2.12, -1.1, .02, .07, .3, col('#fff6e0'), 2.6, DULL);
    for (const [u, v, n] of live && s > 0 ? [[-2.5, b - .01, 14], [a + .01, 2.2, 5]] : [[-2.5, 2.2, 20]]) { S.side(g, s, u, v, .74, .98, .006, col(broad), .25, [0, 0], n); S.side(g, s, u, v, 1.005, 1.03, .006, col(thin), .4, [0, 0], n); }
    digits(box, g, s, s > 0 ? -.02 : -.42, 1.18, .22, no, PX, col(broad)); S.side(g, s, q.ax[0] + .42, q.ax[1] - .42, .32, .4, .012, col('#15171b'), 0, DULL); g.cube(s * .5, 2.4, -2.55, .3, .1, .08, s > 0 ? col('#ff2a2a') : col('#2a5aff'), 1.2);
  }
  // the back: two doors with a window in each, tall lamps, a step
  const f = (x0, x1, u, v, o, c, e = 0, ax = DULL) => box.face(g, -1, x0, x1, u, v, o, c, e, ax); f(-.006, .006, 1.1, 2.36, .012, K); S.face(g, -1, -.006, .006, .5, 1.1, .012, K, 0, DULL); for (const s of [-1, 1]) { f(s * .12, s * .74, 1.5, 2.0, .01, GL); f(s * .16, s * .7, 1.54, 1.96, .016, col('#dfeaf0'), .5); S.face(g, -1, s * .8, s * .9, .62, 1.05, .014, col('#ff1e12'), 2.6); S.face(g, -1, s * .06, s * .1, .86, 1.02, .02, CHR, 0, MET); } S.face(g, -1, -.78, .78, .74, .84, .012, col(broad), .25, [0, 0]); g.cube(0, .36, -2.68, 1.5, .06, .2, col('#3a3e44'), 0, DULL);
  // the front
  S.face(g, 1, -.6, .6, .38, .56, .012, col('#0d0f13'), 0, DULL); S.face(g, 1, -.5, .5, .62, .68, .014, col(broad), .2, [0, 0]); plates(g, S, .4, .5, 0, 'ambul'); const w = S.hw(S.z1) - .05; for (const s of [-1, 1]) S.lamp(g, 1, s, .56, .32, .62, .74, .013, col('#fff6e0'), 6); g.cube(0, 2.1, 1.0, 1.5, .05, .22, D, 0, DULL);
  if (!live) { rims(g, 'ambul'); if (who) bust(g, q.s[0], who); }
};

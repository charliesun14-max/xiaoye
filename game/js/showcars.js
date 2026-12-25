// The cars you can only buy: a supercar, an open two-seater, a big saloon, an off-roader and a very small one. wheels.js adds them to its own lists.
import { THREE, M, col } from './core.js';
import { skin } from './bodywork.js';

const PI = Math.PI, O = [0, 0], P = [1, 0], MET = [0, 1], DULL = [0, 2], W1 = [1, 1, 1], K = col('#0b0c0f'), CHR = col('#b9c0c4'), D = col('#14171c'), RED = col('#ff1e12'), WHT = col('#fff6e0');
/** like SPEC in wheels.js. from: what it's worth new, in the money of Taipei divided by ten */
export const MORE = {
  ultra: { n: 'a supercar', zh: '超跑', med: 'road', w: 1.96, l: 4.5, max: 41, acc: 17, turn: 1.24, grip: 10.5, R: .33, ax: [-1.34, 1.36], door: [.5, .82, -.28], s: [[.4, -.64, -.12], [-.4, -.64, -.12]], cam: [6.1, 1.95, 1.0], eng: .42, hp: 9, legs: 'low' },
  roadster: { n: 'a convertible', zh: '敞篷車', med: 'road', w: 1.8, l: 4.2, max: 31, acc: 12, turn: 1.2, grip: 9, R: .32, ax: [-1.24, 1.3], door: [.4, .56, -.46], s: [[.4, -.56, -.42], [-.4, -.56, -.42]], cam: [6, 2.2, 1.15], eng: .52, hp: 9, legs: 'low' },
  limo: { n: 'a limousine', zh: '禮車', med: 'road', w: 1.88, l: 5.3, max: 30, acc: 10.4, turn: .92, grip: 8, R: .335, ax: [-1.62, 1.66], door: [.38, 1.02, -.18], s: [[.4, -.37, .1], [-.4, -.37, .1], [.4, -.36, -1.05], [-.4, -.36, -1.05]], cam: [7.1, 2.6, 1.35], eng: .5, hp: 14, legs: 'low' },
  jeep: { n: 'an off-roader', zh: '越野車', med: 'road', w: 1.9, l: 4.6, max: 27, acc: 9.6, turn: 1, grip: 8, R: .4, ax: [-1.36, 1.42], door: [.4, .72, -.42], s: [[.42, -.08, -.1], [-.42, -.08, -.1], [.42, -.06, -1.0], [-.42, -.06, -1.0]], cam: [6.9, 2.9, 1.55], eng: .84, hp: 17, legs: 'up' },
  mini: { n: 'a city car', zh: '小車', med: 'road', w: 1.52, l: 3.1, max: 21, acc: 9, turn: 1.4, grip: 8, R: .27, ax: [-1.0, 1.02], door: [.36, .62, -.44], s: [[.34, -.31, -.18], [-.34, -.31, -.18]], cam: [5.4, 2.3, 1.25], eng: .95, hp: 7, legs: 'low' },
};
/** the bodies, for Shell */
export const FORMS = {
  ultra: { w: 1.96, R: .33, ax: [-1.34, 1.36], z0: -2.25, z1: 2.25, sill: .16, nose: .2, bow: .34, flare: .07, tuck: .3, arch: 1.13, tops: [[-2.25, .82], [-2.05, .9], [-1.5, .92], [-.95, .84], [0, .74], [.8, .73], [1.36, .74], [1.8, .6], [2.25, .4]], cab: [-1.45, 1.12] },
  roadster: { w: 1.8, R: .32, ax: [-1.24, 1.3], z0: -2.05, z1: 2.15, sill: .2, nose: .22, bow: .3, flare: .05, tuck: .2, tops: [[-2.05, .74], [-1.85, .85], [-1.3, .88], [-.8, .85], [.5, .85], [.9, .845], [1.35, .8], [1.8, .7], [2.15, .56]], cab: [-1.02, .84] },
  limo: { w: 1.88, R: .335, ax: [-1.62, 1.66], z0: -2.65, z1: 2.65, sill: .23, nose: .13, bow: .15, flare: .016, tuck: .08, tops: [[-2.65, .89], [-2.45, 1.0], [-1.95, 1.03], [-.4, 1.0], [1.0, .985], [1.4, .97], [2.2, .9], [2.65, .74]], cab: [-2.05, 1.32] },
  jeep: { w: 1.9, R: .4, ax: [-1.36, 1.42], z0: -2.2, z1: 2.15, sill: .42, nose: .05, bow: .05, flare: .05, tuck: .05, crown: .02, arch: 1.2, tops: [[-2.2, 1.13], [-2.0, 1.16], [.8, 1.16], [1.0, 1.15], [1.9, 1.12], [2.15, 1.04]], cab: [-2.12, .96] },
  mini: { w: 1.52, R: .27, ax: [-1.0, 1.02], z0: -1.5, z1: 1.55, sill: .22, nose: .09, bow: .2, flare: .024, tuck: .1, tops: [[-1.5, .9], [-1.36, .95], [-.6, .95], [.5, .94], [.8, .92], [1.2, .85], [1.55, .68]], cab: [-1.32, .84] },
};
export const DOORS = { ultra: [.27, .7], roadster: [.3, .8], limo: [.33, .95], jeep: [.52, 1.1], mini: [.32, .9] };

export function showcars({ SH, FOUR, lights, plates, ends }) {
  const pipe = (g, x, y, z, r = .05) => { g.geo(new THREE.CylinderGeometry(r, r, .12, 14), M(x, y, z, PI / 2), CHR, 0, MET); g.geo(new THREE.CylinderGeometry(r * .78, r * .78, .125, 14), M(x, y, z, PI / 2), K, 0, DULL); };
  const wing = (g, w, y, z, d, bow = .05) => skin(g, [-1, -.95, -.5, 0, .5, .95, 1].map(u => [[-d, 0], [-d * .6, .022], [0, .012], [d * .06, 0], [-d * .5, -.01], [-d, 0]].map(([a, b]) => [u * w, y - bow * u ** 4 + b, z + a + bow * u * u])), W1, 0, P, [0, y - .01]);
  return {
    ultra: FOUR('ultra', { belt: .755, za: 1.12, zb: .16, zc: -.55, zd: -1.42, top: 1.13, cp: .5 }, (g, l, S) => {
      // the nose: three dark mouths, thin lamps, a blade under it
      for (const s of [-1, 1]) { S.face(g, 1, s * .34, s * .8, .2, .3, .012, K, 0, DULL); S.lamp(g, 1, s, .5, .52, .37, .392, .014, WHT, 6.5); S.lamp(g, 1, s, .62, .3, .345, .353, .014, WHT, 3); S.lamp(g, -1, s, .3, .3, .69, .712, .014, RED, 4); for (let i = 0; i < 3; i++) S.over(g, s * (.34 + i * .05), s * (.3 + i * .05), 1.86 - i * .06, 1.5 - i * .06, .009, K, .008); }
      S.face(g, 1, -.28, .28, .17, .24, .012, K, 0, DULL); S.face(g, -1, -.76, .76, .7, .706, .014, RED, 2.4); S.face(g, -1, -.78, .78, .2, .42, .012, K, 0, DULL); S.face(g, -1, -.7, .7, .56, .66, .012, K, 0, DULL); plates(g, S, .22, .45, -1, 'ultra'); g.cube(0, .125, 2.02, 1.5, .02, .34, K, 0, DULL);
      for (const s of [-1, 1]) { S.side(g, s, -.42, -.98, .36, .7, .012, K, 0, DULL, 4); for (let i = 0; i < 3; i++) S.side(g, s, -.46 - i * .1, -.5 - i * .1, .38, .68, .022, W1, 0, P, 1); g.cube(s * .91, .15, 0, .05, .03, 1.95, K, 0, DULL); g.cube(s * .925, .17, 0, .012, .012, 1.7, col('#14dcff'), 2.8, DULL); pipe(g, s * .2, .5, -2.3, .06); pipe(g, s * .34, .5, -2.29, .05); g.limb([s * .62, .9, -1.95], [s * .66, 1.1, -2.1], .022, .02, D, 0, DULL, 6); }
      for (let i = 0; i < 5; i++) g.cube(-.52 + i * .26, .24, -2.2, .02, .13, .3, K, 0, DULL); for (let i = 0; i < 5; i++) S.over(g, -.4, .4, -1.52 - i * .1, -1.52 - i * .1, .022, K, .01); wing(g, .92, 1.12, -1.95, .3, .06); for (const s of [-1, 1]) g.cube(s * .92, 1.06, -2.04, .018, .16, .34, W1, 0, P);
    }),
    roadster: FOUR('roadster', { belt: .86, za: .86, zb: .34, zc: -.6, zd: -1.0, top: 1.22, open: 1 }, (g, l, S) => {
      S.face(g, 1, -.5, .5, .27, .42, .012, K, 0, DULL); for (let i = 0; i < 4; i++) S.face(g, 1, -.47, .47, .295 + i * .033, .301 + i * .033, .018, CHR, 0, MET); plates(g, S, .28, .4, 0, 'roadster');
      for (const s of [-1, 1]) { S.lamp(g, 1, s, .5, .3, .47, .53, .013, WHT, 6); S.lamp(g, -1, s, .46, .26, .63, .69, .013, RED, 3.4); S.side(g, s, -2.0, 1.9, .52, .528, .008, CHR, 0, MET, 14, 1); pipe(g, s * .5, .28, -2.06, .042); S.over(g, s * .16, s * .13, 1.75, .95, .012, K); }
      // behind the seats: two humps, two hoops, and the roof folded away under its cover
      for (const s of [-1, 1]) { skin(g, Array.from({ length: 9 }, (_, i) => { const t = i / 8, z = -1.0 - t * .72, h = .13 * Math.cos(t * PI / 2) ** .8, w = .2 * (1 - t * .35); return [-1, -.6, 0, .6, 1].map(u => [s * .4 + u * w, .845 + h * Math.sqrt(1 - u * u * .96) + .02, z]); }), W1, 0, P, [s * .4, .6, -1.3]); g.geo(new THREE.TorusGeometry(.15, .018, 7, 18, PI), M(s * .4, .93, -.86), CHR, 0, MET); }
      S.face(g, -1, -.44, .44, .655, .662, .014, RED, 1.8);
    }),
    limo: FOUR('limo', { belt: 1.035, za: 1.34, zb: .56, zc: -1.36, zd: -2.06, mid: -.22, top: 1.5 }, (g, l, S) => {
      // a tall grille with bars from top to bottom, and a small bright figure over it
      S.face(g, 1, -.42, .42, .4, .72, .016, CHR, 0, MET); S.face(g, 1, -.39, .39, .425, .695, .02, K, 0, DULL); for (let i = 0; i < 13; i++) S.face(g, 1, -.375 + i * .06, -.36 + i * .06, .425, .695, .03, CHR, 0, MET, 1); g.limb([0, .955, 2.42], [0, 1.0, 2.42], .012, .006, CHR, 0, MET, 6); g.geo(new THREE.SphereGeometry(.022, 8, 6), M(0, 1.02, 2.42), CHR, .2, MET);
      S.face(g, 1, -.66, .66, .27, .34, .012, K, 0, DULL); plates(g, S, .28, .52, 0, 'limo'); for (const s of [-1, 1]) { S.lamp(g, 1, s, .5, .3, .56, .66, .013, WHT, 6); S.lamp(g, 1, s, .5, .34, .5, .512, .013, WHT, 3); S.lamp(g, -1, s, .6, .3, .735, .79, .013, RED, 3.4); S.face(g, -1, s * .58, s * .62, .56, .79, .015, RED, 2.6); S.side(g, s, -2.55, 2.5, .47, .482, .008, CHR, 0, MET, 18, 1); S.side(g, s, -2.5, 2.4, .955, .962, .008, CHR, 0, MET, 18, 1); pipe(g, s * .52, .29, -2.66, .05); } S.face(g, -1, -.52, .52, .78, .79, .014, CHR, .1, MET);
    }),
    jeep: FOUR('jeep', { belt: 1.17, za: .98, zb: .66, zc: -1.86, zd: -2.08, mid: -.5, top: 1.86, cp: .34 }, (g, l, S) => {
      S.face(g, 1, -.5, .5, .72, .98, .014, K, 0, DULL); for (let i = 0; i < 7; i++) S.face(g, 1, -.45 + i * .14, -.39 + i * .14, .74, .96, .03, W1, 0, P, 1); for (const s of [-1, 1]) { g.geo(new THREE.CylinderGeometry(.125, .125, .05, 22), M(s * .69, .86, 2.17, PI / 2), CHR, 0, MET); g.geo(new THREE.CylinderGeometry(.105, .105, .06, 22), M(s * .69, .86, 2.17, PI / 2), WHT, 6); S.face(g, -1, s * .72, s * .86, .74, 1.0, .014, RED, 3); }
      // bumpers of steel, a winch, steps, arches of black rubber
      g.cube(0, .56, 2.25, 1.76, .17, .16, D, 0, DULL); g.cube(0, .56, 2.34, .5, .09, .04, col('#5a6068'), 0, MET); for (const s of [-1, 1]) { g.geo(new THREE.TorusGeometry(.05, .014, 6, 12), M(s * .6, .55, 2.35), col('#c8352c'), 0, DULL); g.limb([s * .98, .44, -.86], [s * .98, .44, .86], .035, .035, D, 0, DULL, 8); for (const z of S.ax) for (let i = 0; i < 12; i++) { const a = (i / 11 * 1.24 - .12) * PI, b = ((i + 1) / 11 * 1.24 - .12) * PI, r = S.R * 1.24; if (i < 11) g.limb([s * .97, S.R + Math.sin(a) * r, z + Math.cos(a) * r], [s * .97, S.R + Math.sin(b) * r, z + Math.cos(b) * r], .04, .04, D, 0, DULL, 6); } } g.cube(0, .56, -2.28, 1.72, .16, .14, D, 0, DULL);
      plates(g, S, 9, .62, -1, 'jeep'); g.cube(0, .505, 2.336, .4, .1, .012, col('#f4f4f0'), .08, DULL);
      // the spare on the back, a rack on the roof with four lamps
      g.geo(new THREE.TorusGeometry(.29, .105, 10, 24), M(.12, 1.16, -2.36), col('#131416')); g.geo(new THREE.CylinderGeometry(.22, .22, .1, 20), M(.12, 1.16, -2.38, PI / 2), col('#7f868e'), 0, MET); g.geo(new THREE.CylinderGeometry(.06, .06, .12, 12), M(.12, 1.16, -2.4, PI / 2), D, 0, DULL);
      for (const s of [-1, 1]) { g.limb([s * .64, 1.98, .34], [s * .64, 1.98, -1.76], .018, .018, D, 0, DULL, 6); for (const z of [.3, -.7, -1.7]) g.limb([s * .64, 1.88, z], [s * .64, 1.98, z], .014, .014, D, 0, DULL, 5); } for (let i = 0; i < 8; i++) g.limb([-.64, 1.98, .34 - i * .3], [.64, 1.98, .34 - i * .3], .012, .012, D, 0, DULL, 5); for (let i = 0; i < 4; i++) { g.geo(new THREE.CylinderGeometry(.08, .07, .08, 16), M(-.45 + i * .3, 2.04, .4, PI / 2), D, 0, DULL); g.geo(new THREE.CylinderGeometry(.066, .066, .085, 16), M(-.45 + i * .3, 2.04, .4, PI / 2), WHT, 4.5); }
      g.limb([-.93, 1.0, 1.0], [-.95, 1.98, .98], .025, .025, D, 0, DULL, 6); // it breathes up here when it's in a river
    }),
    mini: FOUR('mini', { belt: .96, za: .86, zb: .38, zc: -1.08, zd: -1.33, top: 1.54, roof: W1, cp: .44 }, (g, l, S) => {
      // two round eyes and a smile
      for (const s of [-1, 1]) { const z = 1.4; g.geo(new THREE.SphereGeometry(.125, 18, 12), M(s * .47, .66, z, -.25, s * .3, 0, 1, 1, .5), CHR, 0, MET); g.geo(new THREE.SphereGeometry(.105, 18, 12), M(s * .474, .662, z + .022, -.25, s * .3, 0, 1, 1, .5), WHT, 5.5); g.geo(new THREE.SphereGeometry(.07, 14, 10), M(s * .58, .68, -1.43, 0, 0, 0, 1, 1, .5), RED, 3.4); }
      S.face(g, 1, -.3, .3, .34, .42, .012, K, 0, DULL); S.face(g, 1, -.26, .26, .44, .452, .014, CHR, 0, MET); plates(g, S, 9, .42, -1, 'mini'); for (const s of [-1, 1]) S.side(g, s, -1.42, 1.3, .5, .56, .007, col('#f4f4f0'), .1, O, 10); S.face(g, -1, -.3, .3, .72, .73, .014, CHR, 0, MET);
    }),
  };
}

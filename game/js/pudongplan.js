// The far bank of the river in Shanghai: where the plaza ends, where the four towers' doors are, the rooms up in them, and the two ends of the tunnel.
// Numbers only, so that the map, the outside (pudong.js), the rooms (rooms_pudong.js) and the rides can all read them.
const PI = Math.PI, H2 = PI / 2;
/** the middles of the towers. land_shanghai.js draws them */
export const PEARL = [-706, 6], GOLD = [-768, -78], GATE = [-800, -122], SPIRAL = [-786, -26];
/** where people can walk, and nothing else is built: [x0, z0, x1, z1] */
export const OPEN = [[-690, -116, -590, 220], [-742, -36, -690, 46], [-842, -168, -736, 4]];
/** the edge of all that, as walls: [x0, z0, x1, z1] */
export const HEDGE = [[-690, 46, -690, 220], [-742, 46, -690, 46], [-742, 4, -742, 46], [-842, 4, -742, 4], [-842, -168, -842, 4], [-842, -168, -736, -168], [-736, -168, -736, -36], [-736, -36, -690, -36], [-690, -116, -690, -36], [-690, -116, -590, -116]];
/** how far along the front of the pink tower's hall the train's lane is */
export const LANE_S = 2.1;
/** the halls at the bottom. x z: the corner of the front that's to the left when you look out of it. top: how high the block outside is */
export const HALL = {
  cnpearl: { x: -676.6, z: 15.5, yaw: H2, w: 19, D: 19, H: 5.6, top: 6.6, c: ['#ff4a9a', '#7fd4ff'], n: 'The Pearl', zh: '明珠塔' },
  cngold: { x: -744, z: -68, yaw: H2, w: 20, D: 24, H: 6.4, top: 7.4, c: ['#ffc24a', '#ff7a2a'], n: 'The Gold Steps', zh: '金塔' },
  cngate: { x: -772, z: -112, yaw: H2, w: 20, D: 15.4, H: 6.4, top: 7.4, c: ['#4ab8ff', '#d8f2ff'], n: 'The Sky Gate', zh: '天门' },
  cnspiral: { x: -748, z: -14, yaw: H2, w: 24, D: 18.6, H: 13, top: 14, c: ['#35f0d2', '#a86aff'], n: 'The Spiral', zh: '旋塔' },
};
/** the rooms up above. r: how far the round ones go. fy: the floor */
export const TOP = {
  cnorbit: { at: PEARL, r: 11, fy: 42.78, H: 4.6, no: '15F', what: 'Orbit, the restaurant that turns' },
  cnsphere: { at: PEARL, r: 9.6, fy: 111.75, H: 4.3, no: '78F', what: 'Glass floor' },
  cnledge: { at: GOLD, r: 6.3, fy: 129.12, H: 4.7, no: '88F', what: 'The way out to the ledge' },
  cnbridge: { at: GATE, w: 20.6, D: 4.6, fy: 193.5, H: 4.4, no: '100F', what: 'The bridge at the top' },
  cnheart: { at: SPIRAL, r: 7.2, fy: 238, H: 8.4, no: '126F', what: 'The weight that holds the tower still' },
};
/** the tunnel. Two kiosks on the street, a platform under each, and a straight line between them. y: the platforms, z: the rails */
export const TUBE = {
  y: -12.5, z: 35.6, r: 2.3,
  west: { kiosk: { x: -646, z: 29, yaw: -H2, w: 10, D: 8, H: 3.6 }, deck: { x: -652, z: 34, w: 16, D: 8.6, H: 4.2 }, stop: -644 },
  east: { kiosk: { x: -357, z: 40, yaw: H2, w: 10, D: 7.4, H: 3.6 }, deck: { x: -368, z: 34, w: 16, D: 8.6, H: 4.2 }, stop: -360 },
};

/** the lawns between the towers and the water: the middle, and how far they go to the sides (x) and along the river (z) */
export const LAWNS = [[-672, 150, 10.5, 14], [-672, 192, 10.5, 17], [-640, 195, 13, 14], [-609, 194, 9.5, 16], [-612, 151, 10, 11.5], [-673, 93, 9, 11.5], [-612, 101, 9.5, 11.5], [-617, 48, 10, 7.5], [-646, -99, 9.5, 9], [-677, -76, 7, 9]];
/** who's sitting on them, and which way they look */
export const PICNICS = [['xclass', -640, 196, 0], ['xvillage', -672, 150, PI / 2], ['xbride', -612, 101, PI / 2]];
/** where people walk about over there: straight lines with nothing in the way. free(x, z) says whether somebody could stand there */
let runs = null;
export function strolls(free) {
  if (runs) return runs; runs = []; const go = (hz, c, a, b) => { let s = null; for (let t = a; t <= b + .01; t += .7) { const ok = t <= b - .7 && free(hz ? t : c, hz ? c : t); if (ok) s ??= t; else if (s !== null) { if (t - s > 15) runs.push({ hz, c, a: s, b: t - .7, n: t - s }); s = null; } } };
  for (const [x0, z0, x1, z1] of OPEN) { for (let z = z0 + 3; z < z1 - 2; z += 4.3) go(1, z, x0 + 2.5, x1 - 3); for (let x = x0 + 3; x < x1 - 2; x += 4.3) go(0, x, z0 + 2.5, z1 - 2.5); } return runs;
}
/** and who has set up there: [what, x, z, which way, w, D, more] */
export const STANDS = [['xcart', -622, -8, Math.PI / 2, 2.8, 2.4, { v: 0 }], ['xcart', -652, 74, Math.PI, 2.8, 2.4, { v: 1 }], ['xbusker', -606, 24, -Math.PI / 2, 6, 5, { v: 1 }], ['xphoto', -599, -30, -Math.PI / 2, 5, 4], ['xphoto', -599, 62, -Math.PI / 2, 5, 4], ['xwish', -650, -98, 0, 2.6, 2.2], ['xdance', -632, 152, Math.PI, 9, 8.5], ['xfish', -592.2, 96, -Math.PI / 2, 3.6, 2.6], ['xfish', -592.2, 172, -Math.PI / 2, 2.2, 2.6], ['xchess', -664, 128, Math.PI / 2, 3, 3, { gap: .9 }], ['xblanket', -752, -56, Math.PI / 2, 2.8, 2.2], ['xcart', -806, -92, 0, 2.8, 2.4, { v: 4 }], ['xlotto', -746, -96, -Math.PI / 2, 2.2, 1.8], ['xbusker', -822, -52, Math.PI / 2, 5.5, 5, { v: 0 }], ['xphoto', -752, -132, 0, 5, 4],
  // somewhere to sit, with a line of light under it
  ['xseat', -657.4, -75.4, PI / 2, 2.6, 1.4, { gap: .5 }], ['xbench', -657.4, -56.6, PI / 2, 2.6, 1.4, { gap: .5 }], ['xbench', -638.6, -56.6, -PI / 2, 2.6, 1.4, { gap: .5 }], ['xseat', -638.6, -75.4, -PI / 2, 2.6, 1.4, { gap: .5 }], ['xbench', -659.6, -18, PI / 2, 2.6, 1.4, { gap: .5 }], ['xseat', -609.6, -20, PI / 2, 2.6, 1.4, { gap: .5 }], ['xbench', -624.4, 84, -PI / 2, 2.6, 1.4, { gap: .5 }], ['xseat', -637.6, 104, PI / 2, 2.6, 1.4, { gap: .5 }], ['xbench', -749.6, -54, PI / 2, 2.6, 1.4, { gap: .5 }], ['xseat', -819.6, -60, PI / 2, 2.6, 1.4, { gap: .5 }], ['xbench', -819.6, -96, PI / 2, 2.6, 1.4, { gap: .5 }], ['xseat', -778.4, -150, -PI / 2, 2.6, 1.4, { gap: .5 }]];

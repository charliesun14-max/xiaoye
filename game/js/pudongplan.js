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

// Rooms inside the landmarks of Seoul and Shanghai: the cold store at the back of the fish market, the room off the walkway and the last house in the lane.
// Duet furnished two of them (rooms_seoul.js, rooms_shanghai.js). This gives them a door. steps.js finds the rest of the rooms the story needs in ordinary buildings.
import { THREE, GB, col, UVW } from './core.js';
import { solids, heightAt, kerbAt } from './plan.js';
import { Interiors } from './interiors.js';
import { HOMES } from './safe.js';
import './homes.js';
import { AT } from './cities.js';
import { CITY } from './where.js';

const PI = Math.PI, SHINE = [0, 1], ON = [2, 0];
/** the closed door you see from further away. Drawn in the room's own space: x along the front, y up */
const COVER = {
  cold(g, w, H) { for (let i = 0; i < 7; i++) g.cube(w * (i + .5) / 7, H / 2, -.06, w / 7 - .03, H, .08, col('#dfe5e6'), .03); g.cube(w / 2, 1.25, .03, 1.7, 2.4, .1, col('#c2cace'), .02, SHINE); g.cube(w / 2 + .6, 1.2, .12, .1, .8, .1, col('#7a8286'), 0, SHINE); g.cube(w / 2, 2.75, .02, .9, .26, .08, col('#ff4a2a'), 2, ON); },
  sewoon(g, w, H) { g.cube(w / 2, H / 2, -.06, w, H, .08, col('#77746c'), 0); g.cube(w / 2, 1.1, 0, 1.1, 2.2, .06, col('#2f4a5a'), 0, SHINE); g.cube(w / 2 + .4, 1.05, .05, .05, .16, .05, col('#c9ced0'), 0, SHINE); for (const x of [w * .18, w * .82]) { g.cube(x, 1.55, 0, 1.6, 1.2, .04, col('#e8c890'), .35, ON); for (let i = 0; i < 7; i++) g.cube(x - .72 + i * .24, 1.55, .06, .03, 1.24, .03, col('#8f979a')); } g.cube(w / 2, H - .35, .02, w - .4, .5, .1, col('#2f5a7a'), .05); },
  lane(g, w, H) { g.cube(w / 2, H / 2, -.06, w, H, .08, col('#6e3a2c'), 0); g.cube(w / 2, 1.2, 0, 1.2, 2.4, .05, col('#1a1512')); g.cube(w / 2 + .32, 1.2, .03, .5, 2.3, .03, col('#ffc27a'), .7, ON); },
};
/** one room in the side of a landmark. at: the front left corner. The walls round it stay solid, and the door lets you in */
function inside(scene, mats, city, o, cover) {
  const R = Interiors.rec({ v: 0, late: 2, ...o }), mx = (R.rect[0] + R.rect[2]) / 2, mz = (R.rect[1] + R.rect[3]) / 2, q = solids.find(s => !s.low && mx > s.x0 && mx < s.x1 && mz > s.z0 && mz < s.z1 && s.h > R.fy + 1);
  const B = q?.b || { I: q ? [q.x0, q.z0, q.x1, q.z1] : R.rect, pil: [], land: 1, d: 'mid', rooms: [] }; if (q) q.b = B; R.b = B; B.rooms.push(R); city.rooms.push(R);
  const g = new GB(); cover(g, R.w, R.H); const m = new THREE.Mesh(g.build(), mats.s); m.position.set(R.x, R.fy, R.z); m.rotation.y = R.yaw; scene.add(m); R.shut = m; return R;
}
const ground = (x, z) => heightAt(x, z) + kerbAt(x, z);

export function sets(scene, mats, city) {
  if (CITY === 'seoul') {
    // the cold store
    { const [x, z] = AT.fish.P(-9.5, -17.2); inside(scene, mats, city, { key: 'coldstore', x, z, yaw: PI, w: 8, D: 9, H: 3.3, fy: ground(x, z - 1) + .05, seed: 18 }, COVER.cold); }
    // Noh's sister's room
    { const R = inside(scene, mats, city, { key: 'safe', safe: 'sewoon', x: 68.7, z: 137.5, yaw: 0, w: 7.2, D: 6.8, H: 3.2, fy: 7.22, seed: 77, home: HOMES.sewoon }, COVER.sewoon); Object.assign(HOMES.sewoon, { R, door: [R.cx, 139.6] }); }
  }
  // Mr. Gu's house, the last one in the lane that hasn't been bricked up
  if (CITY === 'shanghai') inside(scene, mats, city, { key: 'guhouse', x: 147, z: -246.8, yaw: -PI / 2, w: 4.6, D: 8.4, H: 3.1, fy: .18, seed: 67 }, COVER.lane);
}

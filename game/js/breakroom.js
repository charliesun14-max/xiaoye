// The apartment a break-in happens in (breakin.js). Any ordinary apartment in the city becomes this one for as long as the job lasts, and then it's what it was.
// PLAN says where everything is, so that whoever lives there can walk about in it: measured like every room, x along the front wall, z back from it (negative).
import { THREE, GB, col } from './core.js';
import { DESIGN } from './rooms.js';
import { closet } from './safe.js';
import { CITY } from './where.js';
import { SHINY, WOOD, bulb, damp, raw } from './grit.js';

const { min, max, PI } = Math;
/** things that aren't the same in any two of them: walls, wood, the bedspread, how much there is lying about */
const TINT = [['#cfcabb', '#8b7f6a', '#5a4636', '#5c6470'], ['#c4ccc6', '#7a7468', '#6a4a34', '#6a3a34'], ['#d6cbb8', '#94826a', '#3a3230', '#3f5a52'], ['#c8c4cc', '#6f6a62', '#7a5f42', '#8a7a4a'], ['#d8d2c4', '#8a7a66', '#4a3a34', '#33435c']];
/** the neon they've put up themselves: two colors, and a shape on the wall by the table. It goes off with the lamps */
const GLOW = [['#ff9a3a', '#38d8ff'], ['#ff3ea5', '#3ae8ff'], ['#a86aff', '#4affc0'], ['#2ee0ff', '#ff7a3a'], ['#ff6ab8', '#4a8aff']];
const SHAPE = [ // x, y in half meters round the middle
  [[[-.05, .62], [-.42, .38], [-.55, 0], [-.42, -.38], [-.05, -.62], [.3, -.6], [-.02, -.36], [-.14, 0], [-.02, .36], [.3, .6], [-.05, .62]]], // a moon
  [[[-.6, .1], [-.35, .38], [0, .1], [.35, .38], [.6, .1]], [[-.6, -.2], [-.35, .08], [0, -.2], [.35, .08], [.6, -.2]], [[-.6, -.5], [-.35, -.22], [0, -.5], [.35, -.22], [.6, -.5]]], // waves
  [[[0, .62], [.17, .2], [.6, .18], [.26, -.1], [.38, -.54], [0, -.28], [-.38, -.54], [-.26, -.1], [-.6, .18], [-.17, .2], [0, .62]]], // a star
  [[[-.6, 0], [-.45, -.34], [-.2, -.5], [.2, -.5], [.45, -.34], [.6, 0], [-.6, 0]], [[-.25, .14], [-.15, .3], [-.27, .46], [-.17, .62]], [[.13, .14], [.23, .3], [.11, .46], [.21, .62]]], // a bowl of something hot
  [[[-.55, -.5], [-.55, .28], [-.42, .6], [-.2, .34], [.2, .34], [.42, .6], [.55, .28], [.55, -.5], [-.55, -.5]], [[-.24, .06], [-.24, -.06]], [[.24, .06], [.24, -.06]], [[-.1, -.24], [0, -.32], [.1, -.24]]], // a cat
];
export const quilt = R => TINT[(R.brk?.i ?? R.seed) % TINT.length][3];
export function plan(R) {
  const { w, D } = R, tz = -(1.85 + D - 2.25) / 2, bx = w - .78, cx = min(3.2, (2.6 + w - 1.35) / 2);
  return { door: [R.w * .3 < .7 ? .7 : R.w * .3, -.75], mid: [w * .43, -D * .47], shoes: [1.0, -.95], kitchen: [1.12, -2.45], table: [w - 1.45, tz], window: [cx, -D + .8], desk: [1.85, -D + 1.12], shelf: [1.0, -D + .85], bed: [w - 1.72, -D + 1.25], closet: [w - 1.08, -1.12], near: [w * .5, -D * .5],
    lie: [bx, -D + 1.08], face: [bx, -D + .4], sit: [w - 1.72, -D + 1.6], hide: { closet: [w - .63, -1.12, -PI / 2], bed: [bx, -D + 1.3, -PI / 2], window: [cx, -D + .27, 0] }, tz, bx, cx };
}
/** where you look when you're at one of the six places */
export const AIM = { shoes: [.2, -.75], kitchen: [.2, -2.4], desk: [1.9, -99], shelf: [.1, -99], bed: [99, -99], closet: [99, -1.12] };

DESIGN.brk = k => {
  const { w, D, r, R, H } = k, P = plan(R), J = R.brk || {}, [wall, floor, wood, quilt] = TINT[(J.i ?? R.seed) % TINT.length], S = CITY === 'seoul' ? '#aeb6ba' : '#8a5a34';
  const [ga, gb] = GLOW[(J.i ?? R.seed) % GLOW.length]; raw(k, '#26282c', '#2c2a27'); k.trace = { a: ga, b: gb }; k.wash = .13; k.shell({ floor, pat: 3, wall, low: null, ceil: '#c4c0b4' }); { const B = k.panes.find(q => q[0] === 'B'); if (B) { k.panes.push(['B', P.cx + .55, B[2], ...B.slice(3)]); B[2] = P.cx - .55; } } /* the curtain in the middle keeps the street out */ k.lamps(1, 2, 1.75, '#ffe6c4', '#8c867e', 'none'); bulb(k, w * .46, -D * .46, 2.1, '#ffd9a0', '#5a6258'); k.front('flat', { door: .3, hw: .55, panel: '#4f5a56' });
  k.b(w * .3, .005, -.55, .9, .015, .5, '#4a4038'); // a mat
  k.along('L', L => { // shoes, kitchen, shelf
    k.b(.95, 0, .19, .9, .92, .36, wood, 0, WOOD); for (const x of [.73, 1.17]) { k.b(x, .06, .378, .4, .8, .012, wood, 0, WOOD); k.b(x + (x < 1 ? .15 : -.15), .46, .39, .02, .12, .014, S, 0, SHINY); } k.b(.8, .92, .2, .2, .05, .16, '#8a8574'); k.c(1.2, .92, .2, .04, .16, '#c8a86a', 0, 10); for (const s of [0, .16]) k.b(.62 + s, .01, .5, .1, .07, .27, '#26272b'); k.sol(.95, .19, .46, .2, .95);
    k.b(2.2, 0, .29, 1.3, .84, .56, '#b9b4a6', 0, WOOD); k.b(2.2, .84, .29, 1.34, .035, .6, '#5e6266', 0, SHINY); k.b(1.86, .85, .3, .44, .03, .36, '#8f979a', 0, SHINY); k.limb([1.86, .87, .07], [1.86, 1.12, .07], .012, .012, col(S)); k.limb([1.86, 1.12, .07], [1.86, 1.1, .24], .012, .01, col(S)); for (const x of [2.36, 2.64]) k.c(x, .875, .3, .1, .02, '#1a1b1e', 0, 14); k.c(2.36, .895, .3, .11, .13, '#7a7f84', 0, 16); k.b(2.2, 1.45, .17, 1.3, .62, .32, '#a9a496', 0, WOOD); k.c(1.62, .875, .3, .07, .2, '#e4dcc8', 0, 12); k.b(2.2, 1.436, .29, 1.2, .012, .03, ga, 2.8); k.sol(2.2, .29, .66, .3, .9);
    k.b(3.22, 0, .32, .62, 1.62, .6, '#d4d6d2', 0, SHINY); k.b(3.22, 1.06, .625, .58, .012, .012, '#8d9294'); k.b(2.99, 1.2, .64, .025, .26, .03, S, 0, SHINY); k.b(3.34, 1.24, .625, .12, .16, .006, '#e8d48a'); k.sol(3.22, .32, .32, .32, 1.62);
    const x = L - .78; for (const s of [-1, 1]) k.b(x + s * .58, 0, .16, .04, 1.9, .3, wood, 0, WOOD); for (const y of [.02, .48, .94, 1.4, 1.86]) k.b(x, y, .16, 1.16, .035, .3, wood, 0, WOOD); const C = ['#5a4a3a', '#6a7a80', '#8a3a34', '#3f5248', '#c4b8a0', '#2a3342']; for (const y of [.055, .515, .975]) for (let u = -.52; u < .46;) { const t = .03 + r() * .035, h = .22 + r() * .13; if (r() < .85) k.b(x + u + t / 2, y, .14, t, h, .2, C[r() * 6 | 0]); u += t + .004; } k.b(x - .2, 1.435, .16, .24, .3, .03, '#2a2622'); k.b(x - .2, 1.45, .178, .2, .25, .004, '#c9b98a'); k.c(x + .22, 1.435, .16, .07, .19, '#e8e4da', 0, 14, .09); k.sol(x, .16, .6, .18, 1.9);
  });
  k.along('B', L => { // a desk under the window, a curtain that reaches the floor, a bed with a gap under it
    k.b(1.9, .72, .33, 1.25, .04, .6, wood, 0, WOOD); for (const s of [-1, 1]) for (const z of [.07, .58]) k.b(1.9 + s * .58, 0, z, .05, .72, .05, wood, 0, WOOD); k.b(2.28, .3, .34, .42, .42, .52, wood, 0, WOOD); for (const y of [.36, .55]) k.b(2.28, y, .605, .36, .14, .012, wood, 0, WOOD); k.b(1.72, .76, .32, .32, .015, .24, '#efe9da'); k.b(1.76, .775, .3, .3, .012, .22, '#ddd4bc'); k.c(1.42, .76, .2, .06, .015, '#2a2c30', 0, 12); k.limb([1.42, .77, .2], [1.46, 1.08, .22], .01, .01, col('#2a2c30')); k.c(1.5, 1.03, .27, .09, .1, '#3a4a44', 0, 14, .04); k.b(1.72, .42, .5, .4, .04, .36, '#5a4636', 0, WOOD); for (const s of [-1, 1]) k.b(1.72 + s * .17, 0, .5, .03, .42, .3, '#5a4636', 0, WOOD); k.sol(1.9, .36, .64, .36, .78);
    for (let x = P.cx - .5; x < P.cx + .5; x += .082) k.c(x, .03, .1 + .035 * Math.sin(x * 23), .045, 2.42, quilt, 0, 6, .04);
    const x = P.bx, W = 1.12; for (const s of [-1, 1]) for (const z of [.1, 2.02]) k.b(x + s * (W / 2 - .05), 0, z, .07, .34, .07, wood, 0, WOOD); k.b(x, .33, 1.06, W, .06, 2.02, wood, 0, WOOD); k.b(x, .39, 1.07, W - .05, .15, 1.96, '#dcd7ca'); k.b(x, .54, 1.4, W + .01, .05, 1.32, quilt); for (const s of [-1, 1]) k.b(x + s * (W / 2 + .004), .26, 1.4, .02, .3, 1.32, quilt); k.b(x, .54, .33, .62, .1, .34, '#efece2'); k.b(x, .1, .03, W, .95, .05, wood, 0, WOOD); k.b(x, .012, 1.06, W - .1, .01, 1.9, '#141416'); k.sol(x, 1.06, W / 2, 1.04, .6);
    k.b(x - .82, 0, .2, .36, .46, .34, wood, 0, WOOD); k.c(x - .82, .46, .2, .05, .02, '#c8a86a', 0, 10); k.c(x - .82, .48, .2, .015, .16, '#c8a86a', 0, 6); k.c(x - .82, .62, .2, .1, .13, '#d8c8a0', .2, 14, .06); k.sol(x - .82, .2, .18, .18, .5);
  });
  k.along('R', L => { closet(k, L - 1.12, 1.25, wood); damp(k, L, '#a8a08c', 3); });
  k.along('R', L => { const n = (J.i ?? R.seed) % SHAPE.length, u = -P.tz, z = .035; SHAPE[n].forEach((q, i) => { for (let j = 1; j < q.length; j++) { const p = (e, d) => [u - e[0] * .5, 1.52 + e[1] * .5, d]; k.limb(p(q[j - 1], z), p(q[j], z), .011, .011, col(i ? gb : ga), 3.2, undefined, 6); } }); }, 1);
  k.at(w - .5, 0, P.tz, 0, () => { k.b(0, .7, 0, .74, .04, .9, wood, 0, WOOD); for (const a of [-1, 1]) for (const b of [-1, 1]) k.b(a * .31, 0, b * .39, .045, .7, .045, wood, 0, WOOD); k.c(-.1, .74, .18, .05, .09, '#c8c4b4', 0, 12); k.b(.12, .74, -.2, .2, .01, .28, '#efe9da'); k.sol(0, 0, .38, .46, .74); }); k.stool(w - 1.08, P.tz, '#6a4a34', .45);
  k.acts.length = 0;
};

/** the door itself: a leaf on a hinge, with a lock at the height of your hand. o: 0 shut, 1 open */
export class Door {
  constructor(scene, R, mat, d) {
    const g = new GB(), K = col(CITY === 'seoul' ? '#4a5258' : CITY === 'shanghai' ? '#6a4a34' : '#4f5a56'), S = col('#b9c0c4'), w = d.hw * 2; g.cube(w / 2, 1.1, 0, w, 2.18, .05, K); for (const y of [.55, 1.55]) for (const s of [-1, 1]) g.cube(w / 2, y, s * .027, w * .7, .72, .008, K.map(v => v * .8)); for (const s of [-1, 1]) { g.cube(w - .1, 1.02, s * .04, .05, .16, .02, S); g.limb([w - .1, 1.04, s * .06], [w - .22, 1.04, s * .06], .011, .011, S); g.cube(w - .1, .95, s * .052, .012, .03, .004, col('#101114')); } g.cube(w / 2, 1.52, .03, .03, .03, .02, S);
    this.m = new THREE.Mesh(this.g = g.build(), mat); this.d = d; this.o = this.want = 0; this.m.position.set(d.x - d.tx * d.hw, R.fy, d.z - d.tz * d.hw); this.h = Math.atan2(d.nx, d.nz); this.scene = scene; scene.add(this.m); this.put();
  }
  put() { this.m.rotation.y = this.h + this.o * 1.42; }
  step(dt) { if (this.o === this.want) return; const s = Math.sign(this.want - this.o); this.o += s * dt * 1.9; if ((this.want - this.o) * s < 0) this.o = this.want; this.put(); }
  off() { this.scene.remove(this.m); this.g.dispose(); }
}

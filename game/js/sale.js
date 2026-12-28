// The sale in the Long Gallery: look at the lots, sit in the green chair, bid against people who want things for their own reasons, and find what you bought on your wall upstairs.
//   new Sale({ ship, scene, S, ui, snd, walk, env, inp, pad, save })   step(dt), text(a), do(a), talk(a)
// The room is rooms_gallery.js, the words are saletext.js. What's yours is kept with the penthouse (pent1.pn.sale).
import { THREE, GB, M, col, clamp, damp } from './core.js';
import { person } from './models.js';
import { Actor } from './actors.js';
import { ACTS, motion as A, both, act, base, idle, CALM } from './acts.js';
import { THINGS } from './things.js';
import { SHINY, WOOD } from './kit.js';
import { lathe } from './furnish.js';
import { hang, artMat } from './gallery.js';
import { G } from './rooms_gallery.js';
import { FONT } from './paint.js';
import { money } from './ui.js';
import * as T from './saletext.js';

const { sin, cos, PI, abs, min, max, random, atan2, hypot: hyp } = Math, HALF = PI / 2, TAU = PI * 2, pick = l => l[random() * l.length | 0], rnd = (a, b) => a + random() * (b - a), $ = id => document.getElementById(id);
const REST0 = { de: -.15, oe: -.15 }, GOLD = '#c9a86a', NUT = '#4a3426', S = [SHINY, 0], SIT = { h1: -1.42, k1: 1.3, h2: -1.42, k2: 1.42 }, NEXT = 4, NAME = T.SORLEY[0];
/** how much more the next bid has to be */
const up = v => v < 40000 ? 2000 : v < 100000 ? 5000 : v < 250000 ? 10000 : v < 500000 ? 20000 : 50000;

THINGS.gavel = g => { g.limb([0, 0, -.1], [0, 0, .15], .009, .008, col('#6a3a20'), .05, undefined, 8); g.limb([0, -.045, .16], [0, .045, .16], .024, .024, col('#7a4426'), .05, undefined, 12); for (const y of [-.03, .03]) g.limb([0, y - .003, .16], [0, y + .003, .16], .026, .026, col(GOLD), .1, undefined, 12); };
THINGS.paddle = g => { g.limb([0, -.06, 0], [0, .13, 0], .011, .01, col('#5a3a24'), .05, undefined, 8); g.geo(new THREE.CylinderGeometry(.115, .115, .012, 26), M(0, .23, 0, HALF), col('#f7f2e6'), .14); g.geo(new THREE.CylinderGeometry(.1, .1, .016, 26), M(0, .23, 0, HALF), col('#1f6a50'), .1); for (const s of [-1, 1]) g.cube(0, .23, s * .009, .07, .1, .004, col('#f7f2e6'), .16); };
THINGS.gafan = g => { const C = col('#c8506e'), n = 9; for (let i = 0; i < n; i++) { const a = -.95 + i / (n - 1) * 1.9; g.limb([0, 0, 0], [sin(a) * .2, cos(a) * .2, .004 * (i % 2)], .005, .012, i % 2 ? C : col('#e88aa4'), .08, undefined, 5); } };
THINGS.gapack = g => { const P = col('#c9a06a'), W1 = col('#fbf4e6'); g.cube(0, 0, 0, .96, .66, .07, P, .2); g.cube(0, 0, 0, .963, .02, .073, W1, .08); g.cube(0, 0, 0, .02, .663, .073, W1, .08); for (const s of [-1, 1]) for (const q of [-1, 1]) g.cube(s * .45, q * .3, 0, .075, .075, .078, col('#8a6438'), .04); g.cube(.24, .18, .037, .2, .1, .004, W1, .1); };
Object.assign(ACTS, {
  gacarry: A(2, [[0, both(-.58, -.86, -.12, { n: -.03 })], [1, both(-.58, -.86, -.12, { n: -.03 })]], { loop: 1, prop: 'gapack', size: 1, off: [.18, -.04, .1], over: 'arms' }),
  gahang: A(1.8, [[0, both(-.58, -.86, -.12)], [.4, both(-1.5, -.5, -.1, { n: -.16 })], [.7, both(-1.54, -.46, -.1, { n: -.18 })], [1, REST0]], { prop: 'gapack', size: 1, off: [.18, .06, .1], to: .7 }),
  galap: A(6, [[0, both(-.3, -.84, -.16, { ...SIT, n: -.02 })], [.4, both(-.31, -.85, -.16, { ...SIT, t: .22, n: .02 })], [.7, both(-.3, -.84, -.16, { ...SIT, t: -.2 })], [1, both(-.3, -.84, -.16, { ...SIT, n: -.02 })]], { loop: 1 }),
  gafan1: A(.9, [[0, { o: -.3, oe: -.84, oo: -.16, d: -.62, de: -1.78, do: -.1, ...SIT, n: .02 }], [.5, { o: -.3, oe: -.84, oo: -.16, d: -.66, de: -1.6, do: .16, ...SIT, n: .02 }], [1, { o: -.3, oe: -.84, oo: -.16, d: -.62, de: -1.78, do: -.1, ...SIT, n: .02 }]], { loop: 1, prop: 'gafan', size: 1 }),
  gaphone: A(4, [[0, { o: -.42, oe: -1.1, oo: -.3, d: -.44, de: -1.12, do: -.3, ...SIT, b: .12, n: .4 }], [.6, { o: -.44, oe: -1.14, oo: -.3, d: -.46, de: -1.16, do: -.3, ...SIT, b: .12, n: .42 }], [.7, { o: -.42, oe: -1.1, oo: -.3, d: -.44, de: -1.12, do: -.3, ...SIT, b: .02, n: -.06 }], [.9, { o: -.42, oe: -1.1, oo: -.3, d: -.44, de: -1.12, do: -.3, ...SIT, b: .02, n: -.06 }], [1, { o: -.42, oe: -1.1, oo: -.3, d: -.44, de: -1.12, do: -.3, ...SIT, b: .12, n: .4 }]], { loop: 1, prop: 'phone', size: .5, off: [0, -.1, .04] }),
  gacall: A(5, [[0, { o: -.5, oe: -.8, oo: -.1, d: -.98, de: -2.36, do: .36, ...SIT, t: -.08 }], [.5, { o: -.52, oe: -.84, oo: -.1, d: -.99, de: -2.37, do: .38, ...SIT, t: .12, n: .06 }], [1, { o: -.5, oe: -.8, oo: -.1, d: -.98, de: -2.36, do: .36, ...SIT, t: -.08 }]], { loop: 1, prop: 'phone', size: .5, off: [-.02, -.12, .02] }),
  gabid: A(1.7, [[0, both(-.3, -.84, -.16, SIT)], [.2, { o: -.3, oe: -.84, oo: -.16, d: -2.1, de: -.7, do: .1, ...SIT, b: -.02 }], [.34, { o: -.3, oe: -.84, oo: -.16, d: -2.5, de: -.34, do: .08, ...SIT, b: -.03 }], [.66, { o: -.3, oe: -.84, oo: -.16, d: -2.48, de: -.36, do: .08, ...SIT, b: -.03 }], [1, both(-.3, -.84, -.16, SIT)]], { prop: 'paddle', size: 1 }),
  gahand: A(1.7, [[0, { o: -.5, oe: -.8, oo: -.1, d: -.98, de: -2.36, do: .36, ...SIT }], [.24, { o: -2.6, oe: -.3, oo: .1, d: -.98, de: -2.36, do: .36, ...SIT }], [.66, { o: -2.58, oe: -.32, oo: .1, d: -.98, de: -2.36, do: .36, ...SIT }], [1, { o: -.5, oe: -.8, oo: -.1, d: -.98, de: -2.36, do: .36, ...SIT }]], { prop: 'phone', size: .5, off: [-.02, -.12, .02] }),
  gaglass: A(3, [[0, both(-.3, -.84, -.16, SIT)], [.2, both(-.62, -1.9, -.2, { ...SIT, n: .1 })], [.36, both(-.5, -1.3, -.34, { ...SIT, n: .34 })], [.5, { o: -.5, oe: -1.3, oo: -.34, d: -.54, de: -1.26, do: -.2, ...SIT, n: .36 }], [.64, both(-.5, -1.3, -.34, { ...SIT, n: .34 })], [.82, both(-.62, -1.9, -.2, { ...SIT, n: .06 })], [1, both(-.3, -.84, -.16, SIT)]]),
  gahit: A(.8, [[0, { d: -.5, de: -.8, o: -.42, oe: -.5, oo: .1 }], [.34, { d: -1.1, de: -1.5, o: -.42, oe: -.5, oo: .1, n: -.04 }], [.5, { d: -.72, de: -.62, o: -.42, oe: -.5, oo: .1, b: .06, n: .1 }], [.7, { d: -.72, de: -.66, o: -.42, oe: -.5, oo: .1, b: .05, n: .08 }], [1, { d: -.5, de: -.8, o: -.42, oe: -.5, oo: .1 }]], { prop: 'gavel', size: 1 }),
  gastand: A(6, [[0, { d: -.5, de: -.8, o: -.42, oe: -.5, oo: .1 }], [.5, { d: -.52, de: -.84, o: -.42, oe: -.52, oo: .1, t: .2, n: .02 }], [1, { d: -.5, de: -.8, o: -.42, oe: -.5, oo: .1 }]], { loop: 1, prop: 'gavel', size: 1 }),
  gapoint: A(1.5, [[0, { d: -.5, de: -.8, o: -.42, oe: -.5, oo: .1 }], [.3, { d: -.5, de: -.8, o: -1.35, oe: -.35, oo: -.05, tw: -.08 }], [.62, { d: -.5, de: -.8, o: -1.33, oe: -.4, oo: -.05, tw: -.08 }], [1, { d: -.5, de: -.8, o: -.42, oe: -.5, oo: .1 }]], { prop: 'gavel', size: 1 }),
});

// ================= the four treasures, each standing on y = 0 =================
export const TREASURE = {
  jar: g => { lathe(g, .004, 0, 0, [[0, .002], [.085, 0], [.09, .012], [.15, .07], [.196, .15], [.206, .21], [.198, .272], [.158, .345], [.1, .394], [.09, .404], [.094, .425], [.088, .428], [.078, .405], [.09, .37], [0, .36]], '#f2efe6', 44, .1, S); lathe(g, .004, 0, 0, [[.2062, .2], [.208, .206], [.2062, .212]], '#e2ddd0', 44, .06, S); for (const [a, y, s] of [[.8, .16, .03], [3.6, .25, .04], [5.1, .12, .024]]) g.ball(.004 + cos(a) * .188, y, sin(a) * .188, s, col('#ece4d0'), .06, S, .8, 12); },
  vase: g => { lathe(g, 0, 0, 0, [[0, .002], [.07, 0], [.076, .012], [.07, .05], [.086, .14]], '#4a0e14', 40, .04, S); lathe(g, 0, 0, 0, [[.086, .14], [.122, .25], [.142, .335], [.138, .385], [.1, .43], [.05, .452]], '#9c1a1c', 40, .1, S); lathe(g, 0, 0, 0, [[.05, .452], [.04, .47], [.043, .492], [.06, .506], [.056, .51], [.036, .49], [.03, .46], [0, .455]], '#e8cfc0', 40, .1, S); },
  bell: g => { for (const s of [-1, 1]) { g.limb([s * .2, 0, 0], [s * .17, .52, 0], .014, .013, col('#3a2418'), .03, [WOOD, 0], 8); g.limb([s * .2, .01, -.12], [s * .2, .01, .12], .014, .014, col('#3a2418'), .03, [WOOD, 0], 8); } g.limb([-.22, .525, 0], [.22, .525, 0], .016, .016, col('#3a2418'), .03, [WOOD, 0], 8); lathe(g, 0, .06, 0, [[.112, .02], [.13, 0], [.134, .012], [.12, .05], [.112, .17], [.1, .27], [.07, .33], [.02, .352], [0, .354]], '#5f7a62', 36, .05, S); lathe(g, 0, .06, 0, [[0, .3], [.09, .26], [.104, .05], [.112, .02]], '#1a201c', 30, 0); for (const y of [.075, .19, .275]) lathe(g, 0, .06, 0, [[.1215 - y * .07, y - .006], [.126 - y * .07, y], [.1215 - y * .07, y + .006]], '#8a9a70', 36, .06, S); for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.ball(cos(a) * (.105 - j * .003), .27 + j * .022, sin(a) * (.105 - j * .003), .0085, col('#8a9a70'), .06, S, 1, 6); } g.limb([0, .41, 0], [0, .515, 0], .008, .008, col('#6a4a2a'), .05, undefined, 6); },
  chron: g => { const W = '#5a2f1c'; g.cube(0, .012, 0, .3, .024, .3, col(W), .03, [WOOD, 0]); for (const s of [-1, 1]) { g.cube(s * .144, .1, 0, .013, .17, .3, col(W), .03, [WOOD, 0]); g.cube(0, .1, s * .144, .276, .17, .013, col(W), .03, [WOOD, 0]); g.cube(s * .1515, .1, 0, .004, .05, .09, col(GOLD), .1, S); } g.geo(new THREE.BoxGeometry(.3, .012, .3), M(0, .32, -.19, 1.32), col(W), .03, [WOOD, 0]); g.geo(new THREE.CylinderGeometry(.128, .128, .02, 36), M(0, .165, 0), col('#17120e'), 0); lathe(g, 0, .16, 0, [[.106, 0], [.12, .01], [.122, .03], [.114, .04], [.106, .034]], GOLD, 40, .12, S); lathe(g, 0, .16, 0, [[.108, .03], [0, .0305]], '#f6f2e4', 36, .3); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.cube(sin(a) * .092, .1915, cos(a) * .092, i % 3 ? .004 : .008, .001, i % 3 ? .004 : .016, col('#17181e'), 0); } g.limb([0, .1935, 0], [.05, .1935, -.03], .0025, .0018, col('#16305a'), .05, undefined, 5); g.limb([0, .1945, 0], [-.03, .1945, -.075], .002, .0014, col('#16305a'), .05, undefined, 5); g.ball(0, .194, 0, .006, col(GOLD), .1, S, .6, 8); },
};
/** the walls you can choose from in the penthouse: [room, what the butler calls it, where he stands, the way he faces]. The painting: x, lower edge, z, yaw, w, h, and the card round it */
export const HOMES = {
  fire: { r: 'hall', n: 'Over the fire', at: 'fs', x: 5.9, z: -13.475, yaw: 0, y: 1.73, w: 2.7, h: 1.8, W: 3.42, H: 1.94, d: 2.1 }, moon: { r: 'hall', n: 'By the stairs', at: 'gm', x: 5.1, z: -.012, yaw: PI, y: 1.16, w: 2.1, h: 1.4, W: 2.16, H: 1.46, d: 1.3 },
  piano: { r: 'hall', n: 'Behind the piano', at: 'gp', x: 14.7, z: -13.92, yaw: 0, y: 1.65, w: 2.7, h: 1.8, W: 2.76, H: 1.86, d: 1.55 }, bed: { r: 'bed', n: 'In my bedroom', at: 'bi', x: 13.08, z: -2.16, yaw: -HALF, y: 1.285, w: 1.35, h: .9, W: 1.4, H: 1.4, d: 1.2 },
};
/** four stands in the hall, either side of its two doors */
const STANDS = [[7.2, -.42, PI], [12.55, -.42, PI], [8.7, -13.5, 0], [11.12, -13.5, 0]];
/** a deep gold frame with the painting in it, bottom edge at y, in g and in a = { art }. mat: cream card round it, out to W by H */
export function framed(g, a, n, x, y, z, w, h, { W, H, flat } = {}) {
  const w1 = W || w + .06, h1 = H || h + .06, cy = y + h / 2, b = (yy, zz, sx, sy, sz, c, em, ax) => g.cube(x, yy, zz, sx, sy, sz, col(c), em, ax); b(cy, z + .035, w1 + .12, h1 + .12, .07, GOLD, .1, S); b(cy, z + .073, w1 + .06, h1 + .06, .012, '#8a6a34', .05, S); b(cy, z + .08, w1, h1, .012, '#f1eadc', .04); hang(a, n, x, y, z + .094, w, h, flat);
}

export class Sale {
  constructor(c) { Object.assign(this, c); this.g = null; this.on = 0; this.dt = 0; this.pa = []; this.v = new THREE.Vector3(); }
  get R() { return this.room ||= this.ship.rooms.find(q => q.key === 's_gallery'); }
  get sv() { return this.ship.pent1.pn.sale ||= { own: {}, out: {}, n: 0, h: 0, next: 0, lots: null, fake: null, spot: {}, got: [], saw: 0 }; }
  get rich() { return !!this.ship.pent1.yours; }
  w(x, z) { return this.ship.spot(this.R, x, z); }
  keep() { this.ship.keep(); }
  // ================= what's for sale tonight =================
  free() { const s = this.sv; return T.ALL.filter(k => !s.own[k] && !(s.out[k] > 0)); }
  /** four lots, never more than two that aren't paintings. After your first sale, one of them may be a copy */
  prep() {
    const s = this.sv; if (s.lots || s.h < s.next) return; const L = this.free().sort(() => random() - .5); if (!L.length) return; const P = L.filter(k => T.LOT(k).pic), Q = L.filter(k => !T.LOT(k).pic).slice(0, 2), l = [...Q, ...P].slice(0, 4).sort((a, b) => T.LOT(a).p - T.LOT(b).p); s.lots = l; const p = l.filter(k => T.LOT(k).pic); s.fake = s.n && p.length && random() < .6 ? pick(p) : null; s.saw = 0; this.dress(); this.keep();
  }
  get ready() { return !!this.sv.lots?.length; }
  est(k) { const p = T.LOT(k).p, r = v => Math.round(v / 5000) * 5000; return `${money(r(p * .8))} to ${money(r(p * 1.2))}`; }
  // ================= what hangs where =================
  /** the frames on the walls and the things on the stands: whatever is still here, less what's up for sale while you sit with your back to it */
  dress(hide = []) {
    const B = this.B, s = this.sv; if (!B) return; if (this.wg) { B.g.remove(this.wg); this.wg.traverse(o => o.isMesh && o.geometry.dispose()); } const W = this.wg = new THREE.Group(), g = new GB(), a = {}; for (const [n, x, z, yaw, w, h, y] of G.pics) { if (s.own[n] || s.out[n] > 0 || hide.includes(n)) continue; const q = new GB(), b = {}; framed(q, b, n, 0, y, 0, w, h, { flat: s.fake === n }); const m = M(x + sin(yaw) * .012, 0, z + cos(yaw) * .012, 0, yaw); this.add(g, q, m); this.add(a.art ||= new GB(), b.art, m); }
    for (const [n, x, z] of G.things) { if (s.own[n] || s.out[n] > 0 || hide.includes(n)) continue; const q = new GB(); TREASURE[n](q); this.add(g, q, M(x, .9735, z)); }
    if (g.v) W.add(new THREE.Mesh(g.build(), B.mat)); if (a.art?.v) W.add(new THREE.Mesh(a.art.build(), artMat())); B.g.add(W);
  }
  /** copies one builder into another, moved by m */
  add(g, q, m) { const e = m.elements, v = g.v; for (let i = 0; i < q.v; i++) { const p = q.p, n = q.n, j = i * 3, x = p[j], y = p[j + 1], z = p[j + 2], a = n[j], b = n[j + 1], c = n[j + 2]; g.vx(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14], e[0] * a + e[4] * b + e[8] * c, e[1] * a + e[5] * b + e[9] * c, e[2] * a + e[6] * b + e[10] * c, [q.cl[i * 4], q.cl[i * 4 + 1], q.cl[i * 4 + 2]], q.cl[i * 4 + 3], [q.x[i * 2], q.x[i * 2 + 1]]); g.u[(v + i) * 2] = q.u[i * 2]; g.u[(v + i) * 2 + 1] = q.u[i * 2 + 1]; } for (let i = 0; i < q.ni; i += 3) g.tri(q.i[i] + v, q.i[i + 1] + v, q.i[i + 2] + v); }
  // ================= the room comes and goes =================
  come(R, B) {
    this.B = B; this.mt = this.ship.pent1.mat(R); this.prep(); this.dress(); const [ex, ez] = G.easel, g = this.g = new THREE.Group(), [X, Z] = this.w(ex, ez); g.position.set(X, R.fy + G.y, Z); g.userData.sea = 1; this.scene.add(g); this.th = 0; const b = new GB(), c = (x, y, z, sx, sy, sz, k, em = .04, ax = undefined) => b.cube(x, y, z, sx, sy, sz, col(k), em, ax);
    lathe(b, 0, 0, 0, [[1.52, .008], [1.52, .05], [1.5, .06], [1.5, .06], [0, .061]], NUT, 60, .03); lathe(b, 0, 0, 0, [[1.525, .02], [1.53, .03], [1.525, .04]], GOLD, 60, .1); c(0, 1.24, 0, 3.0, 2.36, .1, '#2c3a40'); for (const s of [-1, 1]) { c(s * 1.51, 1.24, 0, .04, 2.42, .13, GOLD, .1); c(0, 1.24 + s * 1.19, 0, 3.06, .04, .13, GOLD, .1); c(0, 2.4, s * .16, 2.2, .03, .03, '#fff0d4', 2.4); c(0, 2.415, s * .1, 2.2, .02, .12, GOLD, .1); }
    this.board = new THREE.Mesh(b.build(), this.mt); g.add(this.board); this.face = [null, null]; this.side = 0;
    const cv = this.cv = document.createElement('canvas'); cv.width = 640; cv.height = 320; const t = this.tx = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const [sx, sy, , sw, sh] = G.screen, m = this.scr = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: t, fog: false, color: new THREE.Color(.92, .92, .92) })), [mx, mz] = this.w(sx, G.screen[2] + .03); m.position.set(mx, R.fy + sy + sh / 2, mz); m.rotation.y = R.yaw; m.userData.sea = 1; this.scene.add(m); this.draw();
    // the people who bid
    this.pa = T.RIVALS.map((r, i) => { const tel = r.k === 'tel', [x, z] = tel ? G.tel : G.seats[i], yaw = tel ? G.tel[2] : PI, [wx, wz] = this.w(x, z), a = new Actor(this.scene, r.look || { f: 1, bun: 1, wear: 'suit', sleeve: 1, shirt: '#17181e', pants: '#17181e', hair: '#1a1412', shoe: '#0c0c0f', h: .97, seed: 'tel' }, wx, wz, R.yaw + yaw, R.fy + (tel ? 0 : .02)); a.face = R.yaw + yaw; a.m.userData.sea = 1; a.r = r; a.rest1 = { amory: 'gafan1', rhee: 'gaphone', tel: 'gacall' }[r.k] || 'galap'; base(a.m, a.rest1); a.m.material = person.indoor(B.mat.uniforms); return a; });
    if (B.keep?.m) base(B.keep.m, 'gastand');
  }
  go() { if (this.on) this.walk.stand(); if (this.wg) { this.wg.traverse(o => o.isMesh && o.geometry.dispose()); this.wg.parent?.remove(this.wg); this.wg = null; } if (this.g) { this.scene.remove(this.g); this.g.traverse(o => o.isMesh && o.geometry.dispose()); this.scene.remove(this.scr); this.scr.geometry.dispose(); this.scr.material.dispose(); this.tx.dispose(); this.g = this.scr = null; } for (const a of this.pa) a.off(); this.pa = []; this.B = null; }
  /** the price, big enough for the back row */
  draw() {
    const g = this.cv.getContext('2d'), F = (k, s) => FONT[k].replace('{}', s), L = this.lot && T.LOT(this.lot); g.fillStyle = '#0b1416'; g.fillRect(0, 0, 640, 320); g.fillStyle = '#16282a'; g.fillRect(0, 0, 640, 66); g.textBaseline = 'middle'; const put = (t, x, y, s, c, k = 'sans', al = 'left', mw = 600) => { g.font = F(k, s); g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y, mw); };
    if (!L) { put('THE LONG GALLERY', 320, 34, 26, '#e8c67a', 'serif', 'center'); put(this.ready ? 'Sale tonight' : 'Next sale later', 320, 160, 54, '#f4ead2', 'serif', 'center'); put(this.ready ? `${this.sv.lots.length} lots` : 'Please look around', 320, 226, 30, '#9fc0b4', 'sans', 'center'); }
    else { put(L.t, 24, 34, 28, '#e8c67a', 'serif', 'left', 470); put(`Lot ${this.i + 1} of ${this.n}`, 616, 34, 22, '#9fc0b4', 'sans', 'right', 130); put(this.p ? money(this.p) : 'No bid yet', 320, 168, this.p ? 92 : 56, this.lead === 'me' ? '#8dffb8' : '#ffffff', 'sans', 'center'); put(this.over ? this.over : this.lead === 'me' ? 'Deck 10, green chair' : this.lead ? this.lead.n : `Estimate ${this.est(this.lot)}`, 320, 262, 30, this.lead === 'me' ? '#8dffb8' : '#ffcf8a', 'sans', 'center'); }
    this.tx.needsUpdate = true;
  }
  /** what one side of the turntable shows */
  load(side, k) {
    const o = this.face[side]; if (o) { this.g.remove(o); o.traverse(q => q.isMesh && q.geometry.dispose()); } this.face[side] = null; if (!k) return; const L = T.LOT(k), G1 = new THREE.Group(), g = new GB(), a = {}; if (L.pic) { const big = k === 'lanterns', w = big ? 2.55 : 2.1, h = w / 1.5; framed(g, a, k, 0, 1.18 - h / 2, 0, w, h, { flat: this.sv.fake === k }); } else { g.cube(0, .5, .3, .5, .9, .44, col('#e9e2d4'), .05); g.cube(0, .96, .3, .54, .03, .48, col(GOLD), .1); const q = new GB(); TREASURE[k](q); const c = k === 'chron'; this.add(g, q, M(0, c ? 1.07 : .976, .3, c ? .62 : 0, 0, 0, 1.35, 1.35, 1.35)); if (c) g.cube(0, 1.03, .24, .3, .1, .16, col(NUT), .03); }
    G1.add(new THREE.Mesh(g.build(), this.mt)); if (a.art) G1.add(new THREE.Mesh(a.art.build(), artMat())); const p = new THREE.Group(); G1.position.set(0, .0, .052); p.add(G1); p.rotation.y = side ? PI : 0; p.userData.side = side; this.face[side] = p; this.g.add(p);
  }
  // ================= every frame =================
  step(dt) {
    this.dt = dt; const s = this.sv, h = this.env.hour, d = h - (this.lh ?? h); this.lh = h; s.h += min(.1, dt) / 150 + (d > .4 && d < 20 || d < -4 && d > -23.4 ? d < 0 ? d + 24 : d : 0); const R = this.R, B = R.built, on = B && R.shown; if (on && this.B !== B) { if (this.B) this.go(); this.come(R, B); } else if (!on && this.B) this.go(); this.home(dt); if (!this.B) return; if (this.mt !== this.ship.pent1.mat(R)) { this.mt = this.ship.pent1.mat(R); this.g.traverse(o => { if (o.isMesh && !o.material.uniforms?.px) o.material = this.mt; }); }
    if (!this.on && (this.cq = (this.cq || 0) - dt) < 0) { this.cq = 2; const w = this.ready; this.prep(); if (w !== this.ready) this.draw(); } for (const a of this.pa) a.step(dt); this.walkIn(dt); if (this.run && this.run.next().done) this.run = null; if (this.tn > 0) { this.tn = max(0, this.tn - dt / 2.6); const e = 1 - this.tn, k = e * e * (3 - 2 * e); this.g.rotation.y = R.yaw + this.t0 + PI * k; if (!this.tn) this.load(1 - this.side, null); }
  }
  *wait(t) { for (let q = 0; q < t; q += this.dt) yield; }
  say(t, w = '', ms) { const s = t.replace('{w}', w); this.ui.toast(NAME, s, ms || min(7000, 2200 + s.length * 42)); const K = this.B?.keep; if (K?.m) act(K.m, pick(['say1', 'say2']), { prop: 'gavel' }); }
  // ================= to the green chair =================
  lead1() { const f = this.walk.foot, R = this.R, lx = (f.x - R.x) * R.tx + (f.z - R.z) * R.tz, lz = (f.x - R.x) * R.nx + (f.z - R.z) * R.nz; this.way = []; if (lz > -8.3) this.way.push(...(lz > -6.6 && lx < 6.9 ? [[7.35, -6.0]] : []), [7.3, -7.6]); else if (lx < 6.6) this.way.push([6.7, lz < -12.9 ? -13.6 : clamp(lz, -13.4, -9)], [6.75, -9.7]); this.way.push([7.72, -9.55]); this.wt = 0; this.step1(); }
  step1() { const [x, z] = this.w(...this.way[0]); this.walk.foot.auto = { x, z }; this.wt = 0; }
  walkIn(dt) {
    const f = this.walk.foot, S = this.S, k = this.inp.k, T1 = this.inp; if (!this.way) return; if (S.mode !== 'ride' || f.room !== this.R) { this.way = null; f.auto = null; return; } const [x, z] = this.w(...this.way[0]), d = hyp(x - f.x, z - f.z); this.wt += dt; if (this.wt > .6 && (k.KeyW || k.KeyA || k.KeyS || k.KeyD || k.ArrowUp || k.ArrowDown || abs(T1.tx || 0) > .4 || abs(T1.ty || 0) > .4)) { this.way = null; f.auto = null; return; }
    if (d < .26 || this.wt > 4 + d && this.way.length > 1 || this.wt > 5 && d < 1.2) { this.way.shift(); if (this.way.length) this.step1(); else { this.way = null; f.auto = null; this.sit(); } } else if (!f.auto) f.auto = { x, z };
  }
  sit() {
    const R = this.R, [x, z] = this.w(...G.chair), h = this.h0 = R.yaw + atan2(G.easel[0] - G.chair[0], G.easel[1] - G.chair[1]) - .04, sale = this.ready, P = this.pad?.()?.on; this.on = 1; this.eye = [x, R.fy + 1.16, z]; this.my = 0; this.want = 0; this.lk = [0, 0]; this.fo = 58; this.fw = 50; this.st = ''; this.nod = 0; this.hud('');
    this.walk.sit({ glide: 1.3, yaw: h, pitch: .06, fov: 58, len: 1e9, stick: 1, tip: sale ? this.inp.touch ? 'Slide your left thumb up to bid more' : P ? '{2} to bid. Left stick up to bid more. {1} to get up'.replace(/\{(\d)\}/g, (q, i) => this.pad().word(q)) : 'E to bid. W and S change how much. F to get up' : 'Drag or use the arrows to look around. E to get up.', fire: sale ? () => this.press() : null, label: sale ? () => this.label() : null, view: (dt, c) => this.view(dt, c), pos: v => v.set(...this.eye), off: () => { if (this.st === 'bid' && this.lead === 'me') return false; return true; }, wait: () => { const q = this.walk.seat; if (q) q.out = 0; this.ui.pop('Your paddle\'s still up. Wait for the hammer'); }, end: () => this.rise() });
    this.walk.wait(() => { if (this.on) $('help').classList.add('off'); }, 7000); if (sale) this.run = this.sale();
  }
  rise() { this.on = 0; this.hud(''); const f = this.walk.foot, was = this.run; this.run = null; this.lot = null; this.over = ''; if (was || this.done1) { const s = this.sv; if (this.done1) { s.lots = null; s.fake = null; s.next = s.h + NEXT; s.n++; for (const k in s.out) if (--s.out[k] < 1) delete s.out[k]; for (const k of this.gone || []) s.out[k] = 2; this.gone = []; } this.done1 = 0; this.keep(); } this.dress(); if (this.B) { this.draw(); if (!this.tn) { this.load(0, null); this.load(1, null); } } const [x, z] = this.w(7.72, -9.55); f.place(x, z, this.h0, this.R, this.R.fy); f.yaw = f.h = this.h0; if (this.B?.keep) this.B.keep.turn = null; }
  hud(t) { this.ship.games.hud(t); }
  label() { if (this.st !== 'bid') return this.st === 'gap' ? 'Get up' : ''; if (this.lead === 'me') return ''; return `Bid ${money(this.ask())}`; }
  ask() { let a = this.p ? this.p + up(this.p) : this.open; for (let i = 0; i < this.my; i++) a += up(a); return a; }
  press() {
    if (this.S.mode !== 'sit') return; if (this.st === 'bid') { this.want = 1; return; } if (this.st === 'gap' && this.gt > 1.2) this.leave();
  }
  /** between two lots you can go */
  leave() { const S = this.S; S.mode = 'talk'; this.ship.pent1.held = 1; document.body.classList.add('talking'); this.ui.choose(NAME, T.SORLEY[1], 'There\'s more to come. Are you leaving us?', ['Stay in your chair', 'Get up'], i => { document.body.classList.remove('talking'); S.mode = 'sit'; this.ship.pent1.held = 0; if (i) { this.done1 = 1; this.walk.stand(); } }); }
  /** from the chair: the lot, the room, and whoever is bidding */
  view(dt, c) {
    const s = this.walk.seat, k = this.inp.k, [sx, sy] = this.walk.stick(), u = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) || (abs(sy) > .55 ? Math.sign(sy) : 0); if (s.fire) { this.ut = (this.ut || 0) - dt; if (!u) this.ut = 0; else if (this.ut <= 0 && this.st === 'bid') { this.ut = .24; const m = this.my; this.my = clamp(m + u, 0, 8); if (this.my !== m) { while (this.my && this.ask() > this.S.money) this.my--; this.snd.tick(); } } } else s.pitch += u * .8 * dt; const mv = (k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0) || (abs(sx) > .3 ? sx * .8 : 0); s.yaw = clamp(s.yaw + mv * 1.1 * dt, this.h0 - 1.35, this.h0 + 1.35); s.pitch = clamp(s.pitch, -.7, .6);
    const mvd = abs(s.yaw - (this.py ?? s.yaw)) + abs(s.pitch - (this.pp ?? s.pitch)) > .0006; this.still = mvd ? 0 : (this.still || 0) + dt; let ty = 0; if (this.nod > 0) { this.nod -= dt; ty = this.ny * .42; } this.lk[0] = damp(this.lk[0], ty, 2.6, dt); if (this.still > 4) { s.yaw = damp(s.yaw, this.h0, .9, dt); s.pitch = damp(s.pitch, .06, .9, dt); } this.py = s.yaw; this.pp = s.pitch;
    const A1 = c.aspect, F = A1 < 1 ? 1.35 : 1; this.fo = damp(this.fo, this.fw * F, 1.1, dt); c.position.set(...this.eye); c.up.set(0, 1, 0); c.rotation.set(s.pitch, s.yaw + this.lk[0] + PI, 0, 'YXZ'); if (abs(c.fov - this.fo) > .02) { c.fov = this.fo; c.updateProjectionMatrix(); this.walk.foot.fov = this.fo; } if (s.t > 2 && !this.hid && this.on && s.fire) { this.hid = 1; this.dress(this.sv.lots || []); } if (!this.on) this.hid = 0;
  }
  // ================= the sale =================
  *sale() {
    const s = this.sv, L = [...s.lots]; this.hid = 0; this.n = L.length; this.gone = []; let mine = 0; this.st = 'look'; yield* this.wait(1.7); this.say(pick(T.START).replace('{n}', ['No', 'One', 'Two', 'Three', 'Four'][this.n])); yield* this.wait(3.6);
    for (const [i, k] of L.entries()) {
      this.i = i; this.p = 0; this.lead = null; this.over = ''; this.st = 'look'; this.hud(''); this.side = 1 - this.side; this.load(this.side, k); this.t0 = this.g.rotation.y - this.R.yaw; this.tn = 1; this.snd.whoosh?.(); this.fw = 38; yield* this.wait(1.3); this.lot = k; this.draw(); yield* this.wait(.9); this.say(`Lot ${['one', 'two', 'three', 'four'][i]}. ${T.LOT(k).t}. ${T.INTRO[k]}`, '', 7600); yield* this.wait(5.2); this.done1 = 1;
      if (yield* this.bid(k)) mine++; else if (this.lead) this.gone.push(k); s.lots = L.slice(i + 1); this.keep(); if (i < L.length - 1) { this.st = 'gap'; this.gt = 0; for (let t = 0; t < 4.6; t += this.dt) { this.gt += this.dt; yield; } }
    }
    this.st = 'end'; this.say(mine ? T.END.some : T.END.none); yield* this.wait(4.4); this.hud(''); this.walk.stand(); this.walk.did?.('sale');
  }
  *bid(k) {
    const L = T.LOT(k), s = this.sv, fake = s.fake === k, est = L.p, r5 = v => Math.round(v / 2000) * 2000; this.open = r5(est * rnd(.36, .46)); this.p = 0; this.my = 0; this.lead = null; this.want = 0; this.st = 'bid'; this.fw = 48; this.say(`${pick(T.OPEN)} ${money(this.open)}.`); let t = 0, call = 0, nj = 0;
    const V = this.pa.map(a => ({ a, r: a.r, lim: fake && a.r.eye ? 0 : est * (a.r.like[k] ?? .72) * rnd(.86, 1.12), n: 0, told: 0, out: 0 })), think = (v, ask) => (v ? v.r.slow ? 1.45 : v.r.fast ? .62 : 1 : 1) * rnd(1.1, 2.6) * (v && ask > v.lim * .84 ? 1.8 : 1); let who = null, tk = 0; const next = () => { const ask = this.p ? this.p + up(this.p) : this.open, C = V.filter(v => v.lim >= ask && this.lead !== v.r); for (const v of V) if (v.n && v.lim < ask && !v.out && this.lead !== v.r) { v.out = 1; this.pend = v.r.out; } if (!C.length) { who = null; tk = 1e9; return; } let q = random() * C.reduce((a, v) => a + v.lim, 0); who = C.find(v => (q -= v.lim) <= 0) || C[0]; tk = think(who, ask); if (ask > who.lim * .84 && !who.told && who.n) { who.told = 1; if (who.r.k === 'bell') act(who.a.m, 'gaglass'); if (who.r.k === 'amory') base(who.a.m, 'galap'); this.pend = who.r.tell; } }; next(); if (fake && s.saw < 2) this.pend = null;
    const show = () => { this.hud(this.p ? `${money(this.p)}, ${this.lead === 'me' ? 'yours' : this.lead.n}` : `Opens at ${money(this.open)}`); this.draw(); }; show(); let pt = 0;
    while (true) {
      yield; t += this.dt; pt += this.dt; if (this.pend && pt > 1.5) { pt = -1.6; this.ui.toast('The room', this.pend, 3600); this.pend = null; }
      if (this.want) { this.want = 0; const a = this.ask(); if (this.lead === 'me') this.ui.pop('It\'s already with you'); else if (a > this.S.money) this.ui.pop(`You have ${money(this.S.money)}`); else { const J = this.my; this.p = a; this.lead = 'me'; t = 0; call = 0; this.my = 0; this.snd.tick(); this.point(null); if (J >= 3) { nj++; this.say(pick(T.JUMP)); const hot = random() < .35; for (const v of V) v.lim *= v.r.fast && hot ? 1.1 : hot ? 1 : .9; this.pend = pick(hot ? T.HURT.hot : T.HURT.cold); pt = 0; } else if (random() < .75) this.say(pick(T.ME), '', 2600); next(); show(); } }
      if (who && t > tk) { const v = who; this.p = this.p ? this.p + up(this.p) : this.open; this.lead = v.r; v.n++; t = 0; call = 0; this.my = 0; act(v.a.m, v.r.k === 'tel' ? 'gahand' : 'gabid'); this.look(v.a); this.point(v.a); this.snd.tick(); if (random() < .55) this.say(pick(T.TO), v.r.n, 2400); next(); show(); }
      if (t > 3.4 && call < 1) { call = 1; this.over = 'Going once'; this.draw(); this.say(pick(T.ONCE), '', 2200); } else if (t > 6 && call < 2) { call = 2; this.over = 'Going twice'; this.draw(); this.say(pick(T.TWICE), '', 2200); } else if (t > 8.4) break; else if (!call && this.over) { this.over = ''; this.draw(); }
    }
    this.st = 'done'; const K = this.B.keep?.m; if (this.lead) { if (K) act(K, 'gahit'); yield* this.wait(.38); this.knock(1); } this.pend = null; for (const v of V) base(v.a.m, v.a.rest1); const me = this.lead === 'me'; this.over = this.lead ? me ? 'Sold to you' : `Sold to ${this.lead.n}` : 'Passed'; this.draw(); this.hud(this.lead ? me ? `Yours, ${money(this.p)}` : `Sold, ${money(this.p)}, ${this.lead.n}` : ''); yield* this.wait(.4);
    if (!this.lead) { this.say(pick(T.PASS)); return 0; } this.clap(me ? 1 : .5); if (me) { this.S.money -= this.p; this.snd.cash(); this.ui.pop('-' + money(this.p)); s.own[k] = { p: this.p, f: fake ? 1 : 0 }; s.got.push(k); this.record?.()?.add?.('lots', 1); this.say(pick(T.MINE)); this.keep(); this.save?.(); this.fw = 40; } else { this.say(pick(T.SOLD), this.lead.n, 3000); if (fake) s.sold = [k, this.lead.k]; yield* this.wait(2.2); this.ui.toast('The room', this.lead.win, 3200); } return me ? 1 : 0;
  }
  /** a glance at whoever just bid */
  look(a) { const h = atan2(a.x - this.eye[0], a.z - this.eye[2]); let d = h - this.h0; d = atan2(sin(d), cos(d)); this.ny = clamp(d, -.9, .9); this.nod = 1.3; }
  point(a) { const K = this.B?.keep; if (!K?.m) return; K.turn = a ? atan2(a.x - K.x, a.z - K.z) : atan2(this.eye[0] - K.x, this.eye[2] - K.z); act(K.m, 'gapoint'); }
  knock(v) { const s = this.snd; if (!s.ok) return; const t = s.c.currentTime; for (const [d, k] of [[0, 1], [.24, .55]]) { s.noise(t + d, .045, .5 * v * k, 'bandpass', 1250, 2.2, s.sfx); s.noise(t + d, .12, .22 * v * k, 'bandpass', 420, 2.4, s.sfx); s.osc('triangle', 310, t + d, .02, .2 * v * k, s.sfx, { d: .06 }); } }
  clap(v) { const s = this.snd; if (!s.ok) return; const t = s.c.currentTime; for (let i = 0; i < 70 * v; i++) { const q = random() * 2.4; s.noise(t + q, .02, .055 * (1 - q / 2.8), 'bandpass', 1100 + random() * 1500, 1.3, s.sfx); } }
  // ================= what E does =================
  text(a) {
    const s = this.sv; if (a.id.startsWith('gaown')) { const k = a.id.slice(6); return `Look at "${T.LOT(s.spot[k] || k)?.t || ''}"`; } if (a.id === 'gasit') return this.way ? '' : this.ready ? 'Take the green chair. The sale starts' : 'Sit in the green chair'; const k = a.id.slice(6), L = T.LOT(k); return s.own[k] || s.out[k] > 0 ? 'Read the card' : `Look closely at "${L.t}"`;
  }
  /** something of your own, at home */
  owned(a) {
    const k0 = a.id.slice(6), h = HOMES[k0], k = h ? this.sv.spot[k0] : k0, L = T.LOT(k), R = a.R, o = this.sv.own[k]; if (!L || !o) return; let v; if (h) v = [h.x + sin(h.yaw) * h.d, h.y + h.h / 2, h.z + cos(h.yaw) * h.d, h.yaw + PI]; else { const [x, z] = [(a.x - R.x) * R.tx + (a.z - R.z) * R.tz, (a.x - R.x) * R.nx + (a.z - R.z) * R.nz], q = STANDS.reduce((m, w) => hyp(w[0] - x, w[1] - z) < hyp(m[0] - x, m[1] - z) ? w : m); v = [q[0] + sin(q[2]) * .85, 1.45, q[1] + cos(q[2]) * .85, q[2] + PI]; }
    this.ship.look(R, v, { pitch: h ? 0 : -.3, fov: 58, glide: 1.0, tip: 'Drag or use the arrows to look around. E to step back.' }); this.ui.toast(L.t, `${L.by}, ${L.y}. You paid ${money(o.p)} for it${o.f > 1 ? ', and it\'s a print' : ''}.`, 4800); this.walk.wait(() => { if (this.S.mode === 'sit') this.ui.toast('You', o.f > 1 ? T.FLAT : T.CLOSE[k], 7000); }, 2400);
  }
  do(a) {
    if (a.id.startsWith('gaown')) { this.owned(a); return true; } if (a.id === 'gasit') { if (this.ship.voyage?.at && !this.busy) this.lead1(); return true; } const k = a.id.slice(6), L = T.LOT(k), s = this.sv; if (s.own[k]) { this.ui.toast(L.t, `There's a small red dot on the card. You bought it, for ${money(s.own[k].p)}.`, 5200); return true; } if (s.out[k] > 0) { this.ui.toast(L.t, 'There\'s a small red dot on the card. Somebody took it home. Things come back here, though, when people run out of walls.', 5600); return true; }
    const R = this.R, P = G.pics.find(q => q[0] === k), Q = G.things.find(q => q[0] === k), v = P ? [P[1] + sin(P[3]) * 1.0, P[6] + P[5] / 2, P[2] + cos(P[3]) * 1.0, P[3] + PI] : [Q[1], 1.42, Q[2] + .74, PI], fake = s.fake === k; if (fake) s.saw++; const C = fake ? s.saw > 1 ? T.FLAT2 : T.FLAT : T.CLOSE[k], lot = s.lots?.includes(k);
    this.ship.look(R, v, { pitch: P ? 0 : -.34, fov: P ? P[4] > 2 ? 74 : 56 : 46, glide: 1.0, tip: 'Drag or use the arrows to look around. E to step back.' }); this.ui.toast(L.t, `${L.by}, ${L.y}. ${lot ? `In tonight's sale, estimate ${this.est(k)}.` : 'Not in this sale.'}`, 5200); this.walk.wait(() => { if (this.S.mode === 'sit') this.ui.toast('You', C, 7500); }, 2600); if (fake) this.keep(); return true;
  }
  // ================= the auctioneer =================
  talk(a) {
    const sh = this.ship, s = this.sv, R = this.R, [n, zh] = T.SORLEY, o = [], K = R.built?.keep, f = this.walk.foot; sh.open(); this.walk.shot(R, a); if (K) K.turn = atan2(f.x - K.x, f.z - K.z); const end = () => sh.shut1(), say = (l, g) => sh.lines(n, zh, l, g || end), J = sh.job; if (J && J.to === R.who) { sh.talk(R, a); return; }
    let t; if (!s.met) t = T.HELLO.first.join(' '); else if (s.sold && this.ready) { const r = T.RIVALS.find(q => q.k === s.sold[1]); t = `${r.k === 'tel' ? 'The one on the phone' : r.n} sent "${T.LOT(s.sold[0]).t}" back. It was a print, and I sold it. If anybody in that room saw it, I wish they'd told me.`; s.sold = null; } else t = !this.free().length ? T.HELLO.none[0] : this.ready ? this.rich ? pick(T.HELLO.again) : T.HELLO.plain[0] : pick(T.HELLO.wait); s.met = 1;
    if (this.ready) { o.push(['Start the sale', () => { end(); this.lead1(); }]); o.push(['What\'s in it?', () => say([s.lots.map(k => `${T.LOT(k).t}, ${this.est(k)}`).join('. ') + '.', 'They\'re all in this room. Go and stand in front of them before you spend anything.'])]); }
    if (s.fake && s.saw) { const L = T.LOT(s.fake); o.push([`Something's wrong with "${L.t}"`, () => say(T.TOLD, () => { end(); const m = Math.round(L.p * .15 / 1000) * 1000; this.S.money += m; this.snd.cash(); this.ui.pop('+' + money(m)); s.lots = s.lots.filter(k => k !== s.fake); s.out[s.fake] = 2; s.fake = null; s.saw = 0; s.eye = (s.eye || 0) + 1; this.dress(); this.draw(); this.keep(); this.save?.(); this.record?.()?.add?.('copies', 1); })]); }
    for (const k in s.own) if (s.own[k].f > 1) { o.push([`"${T.LOT(k).t}" is a print`, () => say(['Oh, no. Sit down. No, I\'ll sit down.', 'You get every dollar back, now, from me. And I\'ll find out who hung it here.'], () => { end(); const p = s.own[k].p; this.S.money += p; this.snd.cash(); this.ui.pop('+' + money(p)); delete s.own[k]; for (const q in s.spot) if (s.spot[q] === k) delete s.spot[q]; s.out[k] = 1; this.keep(); this.save?.(); })]); break; }
    if (!this.ready && this.free().length) o.push(['Can I buy something without the sale?', () => this.private(end)]); const job = sh.offer(R); if (job) o.push(['Do you need a hand with anything?', () => sh.propose(R, { n }, job, zh)]); o.push(['Goodbye', end]); this.keep(); sh.choose(n, zh, t, o.map(q => q[0]), i => o[i][1]());
  }
  /** no paddles, no people, and it costs you for that */
  private(end) {
    const s = this.sv, L = this.free().sort(() => random() - .5).slice(0, 4), P = k => Math.round(T.LOT(k).p * 1.6 / 5000) * 5000, [n, zh] = T.SORLEY; this.ship.choose(n, zh, 'You can. You\'ll pay more, because nobody\'s here to stop me. Which one do you want?', [...L.map(k => `${T.LOT(k).t}, ${money(P(k))}`), 'I\'ll wait for the sale'], i => { const k = L[i]; if (!k) return end(); end(); if (!this.walk.pay(P(k))) return; s.own[k] = { p: P(k), f: 0 }; s.got.push(k); this.dress(); this.keep(); this.save?.(); this.ui.toast(n, 'Sold, to the only person in the room. I\'ll have it wrapped and sent up.', 4600); });
  }
  // ================= upstairs =================
  /** hangs what's yours. The print behind the piano stays until you've something better */
  home(dt) {
    const P = this.ship.pent, s = this.sv; for (const r of ['hall', 'bed']) { const R = P[r], B = R.built, q = this.hm ||= {}, h = q[r]; if (B && R.shown ? h && h.B === B && h.v === this.hv : !h) continue; if (h) { h.g.parent?.remove(h.g); h.g.traverse(o => o.isMesh && o.geometry.dispose()); h.B.acts = h.B.acts.filter(a => !h.acts.includes(a)); h.B.boxes = h.B.boxes.filter(b => !h.boxes.includes(b)); q[r] = null; } if (B && R.shown) q[r] = this.hangs(r, R, B); }
    if ((this.dq = (this.dq || 0) - dt) < 0) { this.dq = 2; const p = this.ship.pent1; if (s.got.length && p.yours && p.on && !p.pn.dnd && !p.guests && !p.esc && !p.at && p.free1() && p.A.c?.job !== 'your parcel' && p.A.h?.job !== 'your parcel') { this.dw = (this.dw || 0) + 2; const a = [p.A.c, p.A.h].find(q => q?.R?.pent && !q.offer && !q.tk && !q.job); if (a && this.dw > 7) { this.dw = 0; p.job(a, this.bring(p, a, s.got[0]), 'your parcel'); } } }
  }
  hangs(r, R, B) {
    const s = this.sv, W = new THREE.Group(), g = new GB(), a = {}, acts = [], boxes = [], put = (x, z, id, rr) => { const [X, Z] = this.ship.spot(R, x, z), q = { id, x: X, z: Z, R, r: rr }; acts.push(q); B.acts.push(q); };
    for (const k in HOMES) { const h = HOMES[k]; if (h.r !== r) continue; const n = s.spot[k], q = new GB(), b = {}, m = M(h.x, 0, h.z, 0, h.yaw); if (n && s.own[n]) { framed(q, b, n, 0, h.y, 0, h.w, h.h, { W: h.W, H: h.H, flat: s.own[n].f }); q.cube(0, h.y - (h.H - h.h) / 2 - .16, .02, .34, .07, .02, col(GOLD), .12, S); put(h.x + sin(h.yaw) * h.d, h.z + cos(h.yaw) * h.d, 'gaown:' + k, 1.2); } else if (k === 'piano') { framed(q, b, 'cranes', 0, 1.06, 0, 1.3, 2.7); } else continue; this.add(g, q, m); this.add(a.art ||= new GB(), b.art, m); }
    if (r === 'hall') Object.keys(s.own).filter(k => !T.LOT(k).pic && !s.got.includes(k)).forEach((k, i) => { const [x, z, yaw] = STANDS[i], q = new GB(), c = (y, w, h, e, em, ax) => q.cube(0, y + h / 2, 0, w, h, w, col(e), em, ax); c(0, .38, .05, '#2b2f38', 0, S); c(.05, .34, .9, NUT, 0, [WOOD, 0]); c(.95, .38, .025, GOLD, .1, S); c(.975, .36, .006, '#fff0d4', .5); const t = new GB(); TREASURE[k](t); this.add(q, t, M(0, .982, 0)); this.add(g, q, M(x, 0, z, 0, yaw)); const [X, Z] = this.ship.spot(R, x, z), b = { x0: X - .2, x1: X + .2, z0: Z - .2, z1: Z + .2, y: 0, h: 1.5 }; boxes.push(b); B.boxes.push(b); put(x + sin(yaw) * .8, z + cos(yaw) * .8, 'gaown:' + k, .8); });
    if (g.v) W.add(new THREE.Mesh(g.build(), B.mat)); if (a.art?.v) W.add(new THREE.Mesh(a.art.build(), artMat())); B.g.add(W); return { g: W, B, v: this.hv, acts, boxes };
  }
  /** which wall. -1: none of them */
  *where(p, a, t) { const L = Object.keys(HOMES), i = yield* p.asked(a, t, [...L.map(k => HOMES[k].n + (this.sv.spot[k] ? `, instead of "${T.LOT(this.sv.spot[k]).t}"` : '')), 'Keep it in the vault']); return L[i] || null; }
  *bring(p, a, k) {
    const s = this.sv, L = T.LOT(k); if (!(yield* p.toYou(a, 1.4))) return; act(a.m, 'bow'); yield* p.wait(.8); let w = 'thing'; if (L.pic) w = yield* this.where(p, a, pick(T.BUTLER.got).replace('It\'s here.', `"${L.t}" is here.`)); if (!s.got.includes(k)) return; if (!w) { s.got = s.got.filter(q => q !== k); this.keep(); p.say(a, 'Down to the vault, then. It\'ll be dry, and dark, and very bored.'); return; }
    if (!L.pic) p.say(a, `Your "${L.t}" came up from Deck 2. Give me a moment, and please don't make me laugh while I'm carrying it.`); yield* this.fetch(p, a, L.pic ? 'gacarry' : 'carry'); yield* this.put(p, a, k, w); s.got = s.got.filter(q => q !== k); this.keep(); this.hv = (this.hv || 0) + 1; if (!L.pic) p.say(a, pick(T.BUTLER.thing)); else if (s.own[k]?.f) { yield* p.wait(1.6); if (yield* p.toYou(a, 1.4)) { yield* p.told(a, [T.BUTLER.fake]); s.own[k].f = 2; this.keep(); } } else p.say(a, pick(T.BUTLER.done)); yield* p.wait(1.2);
  }
  /** from the rack by the door */
  *fetch(p, a, n) { yield* p.to(a, 'rk', 1.5); act(a.m, 'take', { prop: null }); yield* p.wait(.6); base(a.m, n, n === 'carry' ? { prop: 'box' } : undefined); yield* p.wait(.4); }
  *put(p, a, k, w) {
    const L = T.LOT(k), s = this.sv, h = L.pic ? HOMES[w] : null, i = Object.keys(s.own).filter(q => !T.LOT(q).pic && !s.got.includes(q)).length, S1 = STANDS[min(3, i)]; yield* p.to(a, h ? h.at : S1[1] > -5 ? 'h0' : 'bd', 1.3); yield* p.turn(a, h ? h.yaw + PI : atan2(S1[0] - 9.9, S1[1] + (S1[1] > -5 ? 1.1 : 13.2))); base(a.m, null); act(a.m, h ? 'gahang' : 'give', h ? {} : { prop: null }); yield* p.wait(1.1); if (h) { for (const q in s.spot) if (s.spot[q] === k) delete s.spot[q]; s.spot[w] = k; } else s.got = s.got.filter(q => q !== k); this.hv = (this.hv || 0) + 1; this.snd.clack?.(); this.keep(); yield* p.wait(1);
  }
  /** you've changed your mind about where things hang */
  *shift(p, a) {
    const s = this.sv, L = Object.keys(s.own).filter(k => T.LOT(k).pic && !s.got.includes(k)), i = yield* p.asked(a, 'Which one?', [...L.map(k => T.LOT(k).t), 'Never mind']), k = L[i]; if (!k) return; const w = yield* this.where(p, a, 'And where should it go?'); const from = Object.keys(s.spot).find(q => s.spot[q] === k); if (!w) { if (from) delete s.spot[from]; this.hv = (this.hv || 0) + 1; this.keep(); p.say(a, 'I\'ll have it down before you\'ve finished your coffee.'); return; } if (from === w) { p.say(a, 'It\'s already there. That was quick of me.'); return; }
    if (from) { yield* p.to(a, HOMES[from].at, 1.4); yield* p.turn(a, HOMES[from].yaw + PI); act(a.m, 'take', { prop: null }); yield* p.wait(.6); delete s.spot[from]; this.hv = (this.hv || 0) + 1; base(a.m, 'gacarry'); } else yield* this.fetch(p, a, 'gacarry'); yield* this.put(p, a, k, w); p.say(a, pick(T.BUTLER.done));
  }
}

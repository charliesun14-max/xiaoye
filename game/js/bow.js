// The balcony over the bow, outside the penthouse bedroom (deck 10): a floor that follows the curve of the ship, two loungers, a compass at the rail, and a glass door that slides out of your way.
//   DESIGN.s_pentbow furnishes it. new Bow(pent): lie(R) and rail(R) are what E does there, step(dt) moves the door, the blanket and the tea.
import { THREE, GB, col, damp, clamp, angDiff, UVW, M } from './core.js';
import { FLOOR, SHINY, WOOD, glassMat } from './kit.js';
import { DESIGN } from './rooms.js';
import { openAir, done } from './shiprooms.js';
import { soft } from './furnish.js';
import { cushion } from './linen.js';
import { tree, shell, candle } from './rooms_pent.js';
import { teacup, saucer } from './dining.js';
import { prow } from './shipplan.js';
import { THINGS } from './things.js';
import { act } from './acts.js';
import * as T from './penttext.js';

const { PI, sin, cos, min, max, random, exp, hypot } = Math, pick = l => l[random() * l.length | 0], W1 = [1, 1, 1], GOLD = '#c9a86a', CREAM = '#d6ccba', DARK = '#15171f', IVORY = '#d3c9b6', TEAL = col('#2f6068'), ez = t => t * t * (3 - 2 * t);
const WINDS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
/** where the door is, which way the loungers lie, and the compass, in room space */
const DOOR = 8.51, HW = .6, BED = [[2.3, -1.28], [4.1, -1.28]], RAIL = [7.3, -2.2];
/** the line w meters inside her curved front, as [x, z] in room space, at the joints of the hull */
const curve = (R, w) => Array.from({ length: 6 }, (_, i) => { const [X, s] = prow(10, (10 - i) / 20, w); return [X - R.X0, R.s0 - s]; });
/** a lounger, its foot towards +z: teak, a thick mattress in two parts, a lamp of light under it */
function lounger(k, x, z) {
  k.at(x, 0, z, PI, () => {
    soft(k, 0, .2, .08, .8, .07, 1.96, .03, '#8a5a38', 0); for (const s of [-1, 1]) for (const q of [-.72, .9]) k.b(s * .33, 0, q, .06, .18, .06, '#7a4f31', 0, WOOD); k.b(0, .13, .1, .6, .014, 1.6, '#ffcf98', 2.2);
    soft(k, 0, .305, .42, .74, .13, 1.24, .055, IVORY); const c = cushion(.74, .98, .15, .02); k.geo(c, M(0, .3, -.2, -.98, 0, 0), col(IVORY)); c.dispose(); for (const s of [-1, 1]) k.limb([s * .3, .2, -.74], [s * .3, .66, -.86], .016, .016, col(GOLD), .1); k.limb([-.24, .84, -.83], [.24, .84, -.83], .062, .062, TEAL, 0, undefined, 10); k.sol(0, .05, .4, .98, .5);
  });
}
DESIGN.s_pentbow = k => {
  const { R, w, H } = k, C = .3, top = H - C, A = curve(R, .1), O = curve(R, -.05), I = curve(R, .19); k.P = { ...k.P, a: '#ffc98a', b: '#ffb48a' }; openAir(k); k.light.nx = 3; k.light.nz = 1; k.light.k = 1.0;
  const depth = x => { for (let i = 1; i < A.length; i++) if (x <= A[i][0]) { const [a, b] = [A[i - 1], A[i]]; return -(a[1] + (b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); } return -A.at(-1)[1]; };
  for (let i = 1; i < A.length; i++) {
    const [a, b] = [A[i - 1], A[i]], [o, p] = [O[i - 1], O[i]], [q, r] = [I[i - 1], I[i]], L = hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L; // the floor, the parapet, its teak top, the glass on it, and the roof
    k.quad([a[0], .012, 0], [b[0], .012, 0], [b[0], .012, b[1]], [a[0], .012, a[1]], UVW, col('#a47a50'), 0, [FLOOR, 3]); k.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], .62, b[1]], [a[0], .62, a[1]], UVW, col(CREAM)); k.quad([q[0], .66, q[1]], [r[0], .66, r[1]], [p[0], .66, p[1]], [o[0], .66, o[1]], UVW, col('#8a5a38'), 0, [WOOD, 0]); k.quad([q[0], .615, q[1]], [r[0], .615, r[1]], [r[0], .66, r[1]], [q[0], .66, q[1]], UVW, col('#8a5a38'), 0, [WOOD, 0]);
    k.quad([a[0], .608, a[1]], [q[0], .608, q[1]], [r[0], .608, r[1]], [b[0], .608, b[1]], UVW, col('#4a3222')); k.quad([p[0], .58, p[1]], [o[0], .58, o[1]], [o[0], .66, o[1]], [p[0], .66, p[1]], UVW, col('#8a5a38'), 0, [WOOD, 0]);
    k.limb([a[0] + tz * -.03, .597, a[1] + .03], [b[0] + tz * -.03, .597, b[1] + .03], .009, .009, col('#ffd9a0'), 2.6, undefined, 5); k.glass.wall({ x: a[0], z: a[1], tx, tz, nx: -tz, nz: tx }, .03, L - .03, .67, 1.13, 0, UVW, W1); k.limb([a[0], 1.16, a[1]], [b[0], 1.16, b[1]], .026, .026, col(GOLD), .1, [SHINY, 0], 9); for (let j = i > 1 ? 1 : 0; j <= 2; j++) { const x = a[0] + (b[0] - a[0]) * j / 2, z = a[1] + (b[1] - a[1]) * j / 2; k.limb([x, .65, z], [x, 1.16, z], .017, .017, col(GOLD), .1, [SHINY, 0], 7); }
    k.quad([a[0], top, a[1]], [b[0], top, b[1]], [b[0], top, 0], [a[0], top, 0], UVW, col('#7a5438')); k.quad([a[0], 2.68, a[1]], [b[0], 2.68, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], UVW, col(CREAM)); k.limb([a[0], 2.72, a[1] + .02], [b[0], 2.72, b[1] + .02], .012, .012, col('#8ad4ff'), 2.4, undefined, 5);
    for (let j = 0; j < 8; j++) { const x = a[0] + (b[0] - a[0]) * (j + .5) / 8, z = a[1] + (b[1] - a[1]) * (j + .5) / 8; k.sol(x, z - .02, L / 16 + .03, .12, 1.2); }
  }
  for (let x = .5; x < w - .3; x += .52) { const d = depth(x) - .06; k.b(x, top - .07, -d / 2, .08, .068, d, '#8a6040', 0, WOOD); } for (const x of [1.0, 3.2, 5.6, 8.0, 10.2, 12.2]) { const z = -depth(x) * .55; k.c(x + .02, top - .098, z, .1, .03, GOLD, .1, 14, .1, SHINY); k.c(x + .02, top - .106, z, .065, .01, '#ffe2b0', 4.2, 12); }
  // what's left of the front wall on both sides of the bedroom windows, and a slatted wall at each end
  k.b(.13, 0, -.05, .26, top, .1, CREAM); k.b((13.36 + w) / 2, 0, -.05, w - 13.36, top, .1, CREAM); k.b(6.9, 2.82, -.03, 13.0, top - 2.82, .06, CREAM); k.b(6.9, 2.8, -.075, 12.9, .02, .03, '#ffd9a0', 2.4); for (const [x, d, s] of [[.05, depth(.1), 1], [w - .05, depth(w), -1]]) { k.b(x, 0, -d / 2, .1, top, d, '#3a4a50'); for (let z = .14; z < d - .1; z += .13) k.b(x + s * .07, .1, -z, .04, top - .2, .055, '#8a6040', 0, WOOD); k.sol(x + s * .02, -d / 2, .09, d / 2, 3); }
  k.b(w / 2, -.08, .02, w, .096, .08, GOLD, .08, SHINY);
  // the door's track, then the furniture
  k.b(DOOR + .62, .012, -.1, 2.5, .006, .07, GOLD, .1, SHINY); k.b(DOOR + .62, 2.72, -.1, 2.5, .05, .08, GOLD, .1, SHINY); for (const [x, z] of BED) lounger(k, x, z);
  { const x = 3.2, z = -.92; k.c(x, 0, z, .17, .02, GOLD, .1, 22, .17, SHINY); k.c(x, .02, z, .022, .38, GOLD, .1, 10); k.c(x, .4, z, .24, .028, '#6a4630', 0, 30, .24, WOOD); candle(k, x - .1, .428, z + .1, .1); k.sol(x, z, .2, .2, .45); }
  { const [x, z] = RAIL; k.c(x, 0, z, .2, .04, GOLD, .1, 26, .2, SHINY); k.c(x, .04, z, .15, .82, '#5a3a26', 0, 22, .12, WOOD); k.c(x, .86, z, .17, .05, GOLD, .1, 26, .17, SHINY); k.c(x, .91, z, .15, .012, '#101820', 0, 26); k.c(x, .923, z, .128, .003, '#dff4ff', .6, 26); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, r = i % 4 ? .1 : .07; k.limb([x + sin(a) * r, .928, z + cos(a) * r], [x + sin(a) * .12, .928, z + cos(a) * .12], .002, .002, col(DARK), 0, undefined, 4); } k.quad([x - .014, .93, z], [x, .93, z + .1], [x + .014, .93, z], [x, .93, z - .11], UVW, col('#c8342c'), .3); for (const s of [-1, 1]) { k.s(x + s * .2, .8, z, .045, s > 0 ? '#1f7a4a' : '#a8322a', .15, 1, 12); k.limb([x + s * .13, .8, z], [x + s * .17, .8, z], .014, .014, col(GOLD), .1); } k.sol(x, z, .2, .2, 1); }
  shell(k, 10.35, -.72, PI + .25, '#2f6068', IVORY); shell(k, 11.75, -.66, PI - .1, '#2f6068', IVORY); k.c(11.05, 0, -.62, .15, .02, GOLD, .1, 20, .15, SHINY); k.c(11.05, .02, -.62, .02, .4, GOLD, .1, 10); k.c(11.05, .42, -.62, .2, .024, '#6a4630', 0, 26, .2, WOOD); candle(k, 11.05, .444, -.62, .12); k.sol(11.05, -.62, .18, .18, .45);
  tree(k, .62, -.62, 2.35, .72); tree(k, 13.45, -.5, 2.1, .6);
  k.act(4.95, -1.55, 'pnbow', '', { r: .9 }); k.act(RAIL[0] + .3, RAIL[1] + .62, 'pnrail', '', { r: .75 }); k.act(11.05, -1.15, 'pnbowsit', '', { r: .9 }); done(k);
};

// ================= the blanket and the tea =================
const wool = (g, x, y, z, w, h, d) => { for (let i = 0; i < 3; i++) soft(g, x, y + h * (i + .5) / 3, z, w - i * .006, h / 3, d - i * .008, h / 6.5, i === 1 ? '#3b737c' : '#2f6068'); soft(g, x, y + h / 2, z + d * .3, w + .003, h + .003, .02, .004, GOLD); };
/** what's on the tray: a folded blanket and a cup */
THINGS.wrap = g => { g.cyl(0, 0, .012, 0, .2, .2, 34, col('#dfe4e8'), .1); g.cyl(0, .012, .02, 0, .185, .2, 34, col(GOLD), .1); wool(g, -.03, .02, 0, .2, .085, .24); saucer(g, .125, .021, .04); teacup(g, .125, .025, .04); };
/** the blanket over your legs: x across, u from your waist to your feet */
const lay = () => {
  const g = new GB(), n = 26, m = 30, W = .47, L = 1.12, P = (a, u) => { const x = a * W, ax = Math.abs(x), toe = exp(-(((u - .93) / .055) ** 2)), leg = (exp(-(((x - .115) / .085) ** 2)) + exp(-(((x + .115) / .085) ** 2))) * (.125 - .055 * u + .1 * toe), hip = exp(-((x / .24) ** 2)) * .13 * exp(-((u / .3) ** 2)); const over = max(0, ax - .37), y = .385 + max(leg, hip) + .012 * sin(u * 17 + x * 9) * (1 - toe) * .5 - (over > 0 ? over * 1.9 : 0) - max(0, u - .97) * 2.2; return [x - Math.sign(x) * over * .55, y, u * L]; };
  const v0 = g.v; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * 2 - 1, u = j / m, p = P(a, u), q = P(a + .02, u), r = P(a, u + .02), A = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], B = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], N = [B[1] * A[2] - B[2] * A[1], B[2] * A[0] - B[0] * A[2], B[0] * A[1] - B[1] * A[0]], l = hypot(...N) || 1, s = N[1] < 0 ? -1 : 1, hem = u < .035 || u > .965 || Math.abs(a) > .965, band = Math.abs(u - .12) < .018 || Math.abs(u - .88) < .018; g.vx(...p, s * N[0] / l, s * N[1] / l + .2, s * N[2] / l, hem || band ? col(GOLD) : col('#2f6068'), 0, g.ax); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = v0 + j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; g.tri(a, c, d); g.tri(a, d, b); } return g.build();
};
export class Bow {
  constructor(p) { this.p = p; this.o = 0; this.want = 0; this.w = 0; this.on = 0; this.cov = 0; this.cup = 0; this.sip = 0; }
  get R() { return this.p.P.bow; }
  drop() { if (!this.m) return; for (const m of this.m) { this.p.scene.remove(m); m.geometry.dispose(); if (m.own) m.material.dispose(); } this.m = null; this.lock(0); }
  make(R) {
    const p = this.p, f = new GB(), g = new GB(), h = 2.66; for (const s of [-1, 1]) f.cube(s * (HW - .02), h / 2, 0, .05, h, .045, col(GOLD), .06, [SHINY, 0]); for (const y of [.03, h - .03]) f.cube(0, y, 0, HW * 2 - .08, .06, .045, col(GOLD), .06, [SHINY, 0]); for (const s of [-1, 1]) { f.limb([-HW + .1, .88, s * .055], [-HW + .1, 1.32, s * .055], .013, .013, col(GOLD), .1, [SHINY, 0], 8); for (const y of [.92, 1.28]) f.limb([-HW + .1, y, s * .02], [-HW + .1, y, s * .055], .009, .009, col(GOLD), .1, [SHINY, 0], 6); }
    g.quad([-HW + .05, .06, 0], [HW - .05, .06, 0], [HW - .05, h - .06, 0], [-HW + .05, h - .06, 0], UVW, W1); const a = p.mesh(f.build(), R, DOOR, .02, -.1), b = p.mesh(g.build(), R, DOOR, .02, -.1); b.material = glassMat(); b.own = 1; b.renderOrder = 4; b.layers.set(1);
    const c = p.mesh(lay(), R, BED[1][0], 0, BED[1][1] - .12, PI), q = new GB(); teacup(q, 0, 0, 0); q.cyl(0, .045, .046, 0, .036, .036, 20, col('#8a4a1c'), 0); const t = p.mesh(q.build(), R, 3.27, .436, -.98, PI), s0 = new GB(); saucer(s0, 0, 0, 0); const s = p.mesh(s0.build(), R, 3.27, .43, -.98, PI); c.visible = t.visible = s.visible = false; c.material = p.mat(R); this.home = t.position.clone(); this.m = [a, b, c, t, s];
  }
  /** with the curtains closed the door stays shut, so that nobody walks through cloth */
  lock(v) { const p = this.p, l = [p.P.bed, this.R]; if (!!v === !!this.box) return; if (!v) { for (const R of l) { const B = R.built?.boxes, i = B ? B.indexOf(this.box) : -1; if (i >= 0) B.splice(i, 1); } this.box = null; return; } const [x0, z0] = p.ship.spot(this.R, DOOR - HW, .05), [x1, z1] = p.ship.spot(this.R, DOOR + HW, -.12); this.box = { x0: min(x0, x1), x1: max(x0, x1), z0: min(z0, z1), z1: max(z0, z1), h: 2.7, y: 0 }; for (const R of l) R.built?.boxes.push(this.box); }
  step(dt) {
    const p = this.p, R = this.R, f = p.foot; if (!R?.built || !R.shown) { this.drop(); return; } if (!this.m || this.m[2].R !== R) this.make(R); if (this.B !== R.built) { this.B = R.built; this.box = null; for (const i of [0, 2, 3, 4]) this.m[i].material = p.mat(R); }
    if (f.room === R && p.cur.bed > .5 && this.w > 0) p.draw('bed', 0); const [dx, dz] = this.at ||= p.ship.spot(R, DOOR, -.05), near = (x, z, q) => (q === R || q === p.P.bed) && hypot(x - dx, z - dz) < 1.45, shut = p.cur.bed > .5 && p.ck.bed > .35; let v = near(f.x, f.z, f.room) && !(shut && f.room !== R) ? 1 : 0; for (const a of p.L) if (near(a.x, a.z, a.R) && !(shut && a.R !== R)) v = 1; this.w = v ? .7 : max(0, this.w - dt); const on = this.w > 0 ? 1 : 0; if (on !== this.want) { this.want = on; if (f.room === R || f.room === p.P.bed) p.snd.slide?.(); } this.o = damp(this.o, on, 5.5, dt); if (Math.abs(this.o - on) < .002) this.o = on;
    const px = p.ship.spot(R, DOOR + this.o * 1.17, -.1); for (const m of [this.m[0], this.m[1]]) { m.position.x = px[0]; m.position.z = px[1]; } this.lock(shut && f.room !== R && this.o < .1);
    this.cov = clamp(this.cov + (this.on ? dt / 1.6 : -dt / .8), 0, 1); const c = this.m[2]; c.visible = this.cov > .01; const e = ez(this.cov); c.scale.set(1, .6 + .4 * e, max(.02, e)); this.tea(dt); this.gaze(dt);
  }
  /** your eyes go to whoever is talking to you, and back to the sea after */
  gaze(dt) {
    const s = this.p.walk.seat, a = this.eye; if (!s || this.p.at !== 'bow') { this.eye = this.back = null; return; } if (!a && !this.back) return; if (a && !this.back) this.back = [s.yaw, s.pitch]; let y, q; if (a) { const c = this.p.cam.position, dx = a.x - c.x, dz = a.z - c.z; y = Math.atan2(dx, dz); q = Math.atan2(a.y + 1.5 - c.y, hypot(dx, dz)); } else [y, q] = this.back;
    const e = 1 - exp(-dt * 3.2), d = angDiff(s.yaw, y); s.yaw += d * e; s.pitch += (q - s.pitch) * e; if (!a && Math.abs(d) < .02) this.back = null;
  }
  /** the cup, on the table and at your lips */
  tea(dt) {
    const [, , , t, s] = this.m; t.visible = s.visible = this.cup > 0; if (!this.cup) return; const p = this.p, lying = p.at === 'bow' && !p.held; if (lying && this.sips < 5 && (this.q -= dt) < 0) { this.q = 15 + random() * 8; this.sip = .001; } if (this.sip) { this.sip += dt / 4.2; if (!lying || this.sip >= 1) this.sip = 0; if (this.sip === 0 && lying) { this.sips++; p.clink?.(.04); if (this.sips === 2) p.you(pick(T.BOW.tea), 5600); } }
    const k = this.sip, up = k ? ez(clamp(k / .34, 0, 1)) * (1 - ez(clamp((k - .66) / .34, 0, 1))) : 0; t.position.copy(this.home); t.rotation.set(0, p.P.bow.yaw + PI, 0); if (up > 0) { const c = p.cam, d = V.set(0, -.105, -.21).applyQuaternion(c.quaternion).add(c.position); t.position.lerp(d, up); t.position.y += sin(up * PI) * .05; const tip = k > .34 && k < .66 ? sin((k - .34) / .32 * PI) : 0; t.rotation.x = tip * .55; t.position.y += tip * .05; t.position.z += tip * .02; }
  }
  // ================= what E does there =================
  text(id) { const p = this.p; return id === 'pnrail' ? 'Look out over the bow' : p.at === 'bow' ? '' : id === 'pnbowsit' ? 'Sit outside' : 'Lie down over the bow'; }
  sail() { const V0 = this.p.ship.voyage; return V0.at === 'dock' ? 'dock' : 'sea'; }
  rail(R) { const p = this.p; if (p.at) return; p.at = 'sit'; const V0 = p.ship.voyage; p.ship.look(R, [RAIL[0] + .28, 1.6, RAIL[1] + .34, PI], { fov: 74, pitch: -.3, tip: 'Drag to look around. E to step back.', tick: s => { if (s.t > 2.6 && !s.said) { s.said = 1; const kn = Math.abs(V0.v) * 1.35, h = ((-V0.th * 180 / PI) % 360 + 360) % 360; p.you(kn > 1 ? pick(T.BOW.run).replace('{k}', String(Math.round(kn))).replace('{h}', WINDS[Math.round(h / 45) % 8]) : pick(T.BOW.rail), 6500); } }, end: () => { p.at = null; } }); }
  lie(R, chair) {
    const p = this.p; if (p.at) return; p.at = chair ? 'sit' : 'bow'; const S = this; if (!chair) p.walk.did('bow balcony'); p.ship.look(R, chair ? [10.42, 1.12, -.92, PI + .12] : [BED[1][0], .92, -1.0, PI], { fov: 73, pitch: chair ? -.02 : -.03, tip: 'Drag to look around. E to get up.', tick: s => {
      if (s.t > 4 && !s.said) { s.said = 1; p.you(pick(T.BOW[S.sail()]), 6500); p.walk.fx('calm'); } if (chair || s.t < 9 || s.ask || S.on || !p.yours || p.pn.dnd || p.held) return; const a = [p.A.h, p.A.c].find(q => q?.R?.pent && !q.offer && !q.tk && (!q.job || q.job === 'greet')); if (a) { s.ask = 1; p.job(a, S.bring(a), 'a blanket'); } }, end: () => { p.at = null; S.on = 0; S.sip = 0; } });
  }
  *bring(a) {
    const p = this.p; if (p.cur.bed) p.draw('bed', 0); p.hold(a, 'wrap'); yield* p.to(a, 'w2', 1.7); if (p.at !== 'bow') { p.hold(a, null); return; } a.face = -PI / 2 + a.R.yaw; a.eyes = 1; this.eye = a; yield* p.wait(.8); const i = yield* p.sitAsk(...T.WHO[a.k], pick(T.BOW.ask[a.k]), T.BOW.pick); if (i !== 0) { this.eye = null; a.eyes = 0; p.hold(a, null); if (i > 0) p.say(a, T.BOW.no[a.k]); return; }
    act(a.m, 'put'); p.taste.add('bl'); yield* p.wait(.5); this.on = 1; this.cup = 1; this.sips = 0; this.q = 7; p.hold(a, 'tray0'); yield* p.wait(1.6); p.say(a, pick(T.BOW.yes[a.k])); p.walk.fx('full'); yield* p.wait(2.6); this.eye = null; a.eyes = 0; yield* p.to(a, 'w1', 1.2); yield* p.to(a, 'bs', 1.3); p.hold(a, null);
  }
}
const V = new THREE.Vector3();

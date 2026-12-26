// What the badminton courts look like: two mats with lines that glow, the nets, the masts, a racket, a shuttle, and a body that hits it where it really is.
// birdplan.js has the numbers. A court's own +z is towards the river, so whoever stands there looks at the city.
import { THREE, GB, col, clamp, lerp, damp, smooth, UVW } from './core.js';
import { material } from './render.js';
import { canvasTex, FONT } from './paint.js';
import { CITY } from './where.js';
import { solid } from './plan.js';
import { lm } from './city.js';
import { LOOK } from './arena.js';
import { hand as pack, CARE } from './lean.js';
import { hand, dropOf } from './pose.js';
import { put, grab } from './outkit.js';
import { stride } from './acts.js';
import { SITE, OFF, HL, HW, SW, SHORT, NET, at } from './birdplan.js';

const { sin, cos, abs, min, max, hypot: hyp, PI, exp, atan2 } = Math, V3 = THREE.Vector3, ON = [2, 0], [A, B, E] = LOOK, Y = .14;
export const [CX, CZ] = SITE[CITY], FAR = -8.35;
export const NAMES = { taipei: ['河堤羽球社', 'RIVERSIDE BADMINTON'], seoul: ['달밤 배드민턴', 'MOONLIGHT BADMINTON'], shanghai: ['江风羽毛球', 'RIVER WIND BADMINTON'] }[CITY];
const MAT = { taipei: ['#0f5a52', '#1d2340'], seoul: ['#3a2f86', '#152a3c'], shanghai: ['#8a2a30', '#16302e'] }[CITY];
/** the two courts: the first is yours, beside the stand. The other one's never empty */
export const MID = [CZ + OFF, CZ - OFF];
/** a place on a court, in the world */
export const world = (c, x, z) => [CX - z, MID[c] + x];

/** before the street is made: what stops you, and the light on the ground */
export function layCourts(city) {
  void city; for (const c of [0, 1]) { for (const s of [-1, 1]) { const [x, z] = world(c, s * (HW + .06), 0); solid(x - .22, z - .1, x + .22, z + .1, 1.5); } const [x, z] = world(c, 0, 0); solid(x - .05, z - HW, x + .05, z + HW, 1.5); for (const v of [-3.9, 3.9]) lm.spot(...world(c, 0, v), 8.5, '#e8eeff', .72); }
  solid(CX - FAR - .1, CZ - 9.1, CX - FAR + .12, CZ + 9.1, .95); for (const s of [-1, 1]) for (const v of [-1, 1]) { const x = CX + v * 8.2, z = CZ + s * 9.05; solid(x - .12, z - .12, x + .12, z + .12, 4); } solid(CX - .9, CZ - .32, CX + .9, CZ + .32, .5);
}
const word = (g, t, x, y, px, k, w, c) => { const f = p => g.font = FONT[k].replace('{}', p) + ', "Helvetica Neue", Arial, sans-serif'; f(px); while (g.measureText(t).width > w) f(px -= 4); if (c) { g.shadowColor = c; g.shadowBlur = px * .14; } g.fillStyle = '#fff'; g.fillText(t, x, y); g.shadowBlur = 0; };
function sheet() { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#0a0d16'; g.fillRect(0, 0, 1024, 128); g.textAlign = 'center'; g.textBaseline = 'middle'; word(g, NAMES[0], 270, 66, 92, CITY === 'seoul' ? 'round' : 'sans', 470, A); word(g, NAMES[1], 770, 66, 58, 'sans', 480, B); return canvasTex(c); }
/** the net. Far away its holes run together by themselves, because the small copies of the picture are gray */
function netting() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.clearRect(0, 0, 64, 64); g.strokeStyle = 'rgba(12,14,22,.95)'; g.lineWidth = 5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, 64); g.moveTo(0, i * 16); g.lineTo(64, i * 16); g.stroke(); } const t = canvasTex(c, { repeat: true }); return new THREE.MeshBasicMaterial({ map: t, transparent: true, side: 2, depthWrite: false }); }

/** the score, on lights over the fence */
class Lights {
  constructor(scene, c) { const e = this.c = document.createElement('canvas'); e.width = 256; e.height = 80; this.tex = canvasTex(e, { mip: false }); const m = this.m = new THREE.Mesh(new THREE.PlaneGeometry(2.5, .78), new THREE.MeshBasicMaterial({ map: this.tex })), [x, z] = world(c, 0, FAR + .13); m.position.set(x, Y + 1.5, z); m.rotation.y = -PI / 2; m.material.color.setScalar(1.35); scene.add(m); this.show('–', '–'); }
  show(a, b, s = -1) { const k = `${a}|${b}|${s}`; if (k === this.k) return; this.k = k; const g = this.c.getContext('2d'); g.fillStyle = '#05070c'; g.fillRect(0, 0, 256, 80); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FONT.sans.replace('{}', 66) + ', Arial, sans-serif'; [[a, 62, A], [b, 194, B]].forEach(([t, x, c], i) => { g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 9; g.fillText(t, x, 43); g.shadowBlur = 0; if (s === i) { g.beginPath(); g.arc(i ? 246 : 10, 40, 5, 0, 7); g.fill(); } }); g.fillStyle = '#9fb0c4'; for (const y of [30, 54]) g.fillRect(125, y, 7, 7); this.tex.needsUpdate = true; }
}

export function buildCourts(scene, mats) {
  const g = new GB(), q = new GB(), n = new THREE.Group(), W = col('#f4f6fa'), IN = col(MAT[0]), OUT = col(MAT[1]), fl = (c, x0, z0, x1, z1, y, k, em, ax) => { const [a, b] = world(c, x0, z0), [d, e] = world(c, x1, z1); g.flat(min(a, d), min(b, e), max(a, d), max(b, e), y, UVW, k, em, ax); };
  const mesh = (G, m, name) => { const o = new THREE.Mesh(pack(G.build()), m); o.name = name; scene.add(o); return o; }, half = OFF, edge = 8.2;
  for (const c of [0, 1]) {
    const o = c ? -1 : 1, x0 = c ? -4.5 : -half, x1 = c ? half : 4.5; void o; fl(c, x0, -edge, x1, edge, Y + .008, OUT, 0, [0, 2]); fl(c, -HW - .02, -HL - .02, HW + .02, HL + .02, Y + .014, IN, 0, [0, 2]);
    const t = .025, a = Y + .02, b = Y + .026; for (const s of [-1, 1]) { for (const z of [HL - t, 5.94, SHORT]) fl(c, -HW, s * z - t, HW, s * z + t, a, W, .85, ON); for (const x of [HW - t, SW]) fl(c, s * x - t, -HL, s * x + t, HL, b, W, .85, ON); fl(c, -t, s > 0 ? SHORT : -HL, t, s > 0 ? HL : -SHORT, b, W, .85, ON); }
    for (const s of [-1, 1]) { const [x, z] = world(c, s * (HW + .06), 0); g.cyl(x, Y, Y + 1.55, z, .036, .036, 10, col('#dfe6ee')); g.cyl(x, Y + 1.55, Y + 1.58, z, .045, .045, 10, col(c ? B : A), 2.6, ON); g.cube(x, Y + .07, z, .44, .14, .2, col('#2a3140')); g.cube(x, Y + .146, z, .4, .012, .05, col(c ? B : A), 2.4, ON); }
    const [x, z] = world(c, 0, 0); g.cube(x, Y + NET - .035, z, .018, .07, HW * 2 + .1, col('#ffffff'), .75, ON);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2 + .08, .74), netting()), u = p.geometry.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * 40, u.getY(i) * 5); p.position.set(x, Y + NET - .07 - .37, z); p.rotation.y = PI / 2; p.renderOrder = 2; n.add(p);
  }
  // a line of light all the way round, and between the two
  const rim = (x0, z0, x1, z1, c) => g.cube((x0 + x1) / 2, Y + .014, (z0 + z1) / 2, abs(x1 - x0) + .05, .028, abs(z1 - z0) + .05, col(c), 2, ON), X = [CX - edge, CX + edge], Z = [CZ - half - 4.5, CZ + half + 4.5]; for (const x of X) rim(x, Z[0], x, Z[1], x < CX ? A : B); for (const z of Z) rim(X[0] + .05, z, X[1] - .05, z, E);
  // the fence at the city end, with the name on both sides of it
  const fx = CX - FAR, L = 18.2; g.cube(fx, Y + .47, CZ, .07, .94, L, col('#10141e')); g.cube(fx, Y + .955, CZ, .1, .03, L + .06, col(A), 2.4, ON); for (const u of [L / 2 - .05, OFF + 3.12, OFF - 3.12]) for (const s of [-1, 1]) g.cube(fx, Y + .5, CZ + s * u, .12, 1, .08, col('#2a3140')); for (const [c, s] of [[0, -1], [1, -1], [0, 1], [1, 1]]) q.wall({ x: fx + s * .042, z: MID[c] - s * -3, tx: 0, tz: s * -1, nx: s, nz: 0 }, 0, 6, Y + .1, Y + .85, 0, [0, 0, 1, 1], [1, 1, 1], 1.25, ON);
  for (const c of [0, 1]) for (const s of [-1, 1]) { const [x, z] = world(c, s * 1.15, FAR); g.cube(x, Y + 1.05, z, .05, .3, .05, col('#2a3140')); } for (const c of [0, 1]) { const [x, z] = world(c, 0, FAR); g.cube(x, Y + 1.5, z, .14, .9, 2.62, col('#161b26')); g.cube(x - .02, Y + 1.965, z, .16, .03, 2.66, col(c ? B : A), 2.4, ON); }
  // masts: a thin dark pole, a stripe of light up it, and three lamps leaning in
  for (const s of [-1, 1]) for (const v of [-1, 1]) { const x = CX + v * 8.2, z = CZ + s * 9.05, c = v * s > 0 ? A : B; g.cube(x, Y + 2.7, z, .13, 5.4, .13, col('#1a1f2b')); g.cube(x, Y + 2.7, z - s * .07, .04, 5, .012, col(c), 2.6, ON); g.limb([x, Y + 5.3, z], [x - v * .9, Y + 5.75, z - s * .9], .04, .03, col('#1a1f2b'), 0, [0, 0], 6); for (let i = 0; i < 3; i++) { const a = x - v * (.5 + i * .22), b = z - s * (.5 + i * .22); g.cube(a, Y + 5.52 + i * .1, b, .2, .05, .2, col('#232a38')); g.cube(a, Y + 5.488 + i * .1, b, .16, .012, .16, col('#f4f8ff'), 4, ON); } }
  // between the courts: a bench with towels, water, and a tube of shuttles
  g.cube(CX, Y + .23, CZ, 1.8, .06, .42, col('#c9a06a')); for (const s of [-1, 1]) g.cube(CX + s * .75, Y + .1, CZ, .07, .2, .36, col('#2a3140')); g.cube(CX, Y + .19, CZ + .215, 1.7, .012, .012, col(E), 2.4, ON); g.cube(CX, Y + .19, CZ - .215, 1.7, .012, .012, col(E), 2.4, ON); g.cube(CX - .55, Y + .28, CZ + .02, .42, .04, .3, col(A), .3); g.cube(CX + .2, Y + .285, CZ - .04, .36, .05, .26, col('#f0f2f6')); for (let i = 0; i < 3; i++) g.cyl(CX + .5 + i * .12, Y + .26, Y + .46, CZ + .06 * (i % 2 ? 1 : -1), .032, .03, 8, col(['#8ad8ff', '#ffffff', '#ffd23a'][i]), .15); g.limb([CX - .15, Y + .3, CZ + .1], [CX - .12, Y + .3, CZ - .14], .036, .036, col('#f4f4ee'), .1, [0, 0], 10);
  mesh(g, mats.v, 'courts'); mesh(q, material({ map: sheet() }), 'court signs'); scene.add(n); n.name = 'nets'; return { nets: n, boards: [new Lights(scene, 0), new Lights(scene, 1)] };
}

// ================= what's in your hand, and what's in the air =================
const RK = {}; /** a racket. y is up the handle, z the way the strings look. The hand's at 0 */
export const racket = c => RK[c] ||= (() => { const g = new GB(), K = col('#14171f'), C = col(c), y = .5, pt = i => { const a = i / 18 * PI * 2; return [sin(a) * .1, y + cos(a) * .125, 0]; }; g.limb([0, -.09, 0], [0, .1, 0], .017, .015, col('#f0f0ec'), .05, [0, 0], 7); g.limb([0, .1, 0], [0, .38, 0], .0075, .0065, K, 0, [0, 0], 6); g.limb([0, .13, 0], [0, .22, 0], .0095, .0095, C, 1.2, ON, 6); for (let i = 0; i < 18; i++) g.limb(pt(i), pt(i + 1), .0085, .0085, C, .9, ON, 5); for (let i = -3; i <= 3; i++) { const x = i * .026, h = .125 * Math.sqrt(1 - (x / .1) ** 2); g.limb([x, y - h, 0], [x, y + h, 0], .0016, .0016, col('#f4f8ff'), .5, ON, 3); } for (let i = -4; i <= 4; i++) { const h = i * .026, x = .1 * Math.sqrt(1 - (h / .125) ** 2); g.limb([-x, y + h, 0], [x, y + h, 0], .0016, .0016, col('#f4f8ff'), .5, ON, 3); } return g.build(); })();
export const REACH = .5;
let SH; /** a shuttle, the cork towards +z. It's twice as big as a real one, or you'd never see it coming */
export const shuttle = () => SH ||= (() => { const g = new GB(), W = col('#ffffff'); g.ball(0, 0, .05, .034, col('#f0e2c4'), .25, [0, 0], 1, 9); g.limb([0, 0, .03], [0, 0, .045], .036, .036, col(E), 1.6, ON, 10); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, b = a + .44, m = a + .22, P = (t, r, z) => [cos(t) * r, sin(t) * r, z]; g.quad(P(a, .026, .03), P(b, .026, .03), P(b, .07, -.11), P(a, .07, -.11), undefined, W, .75, ON); g.quad(P(b, .025, .03), P(a, .025, .03), P(a, .069, -.11), P(b, .069, -.11), undefined, W, .6, ON); void m; } return g.build(); })();

// ================= the body =================
const S0 = [-.178, 1.36, 0], X0 = new V3(), Y0 = new V3(), Z0 = new V3(), M0 = new THREE.Matrix4(), nrm = v => { const l = hyp(...v) || 1; return v.map(q => q / l); }, mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
/** hand and racket: where the hand is and which way the racket points, in the body's own space. x is minus on the racket side, z ahead */
const READY = [[-.2, 1.13, .4], [.2, .72, .62]], WIND = { over: [[-.32, 1.6, -.2], [.12, -.35, -.9]], fore: [[-.5, 1.12, -.16], [-.45, .55, -.72]], back: [[.24, 1.2, .16], [.86, .5, -.1]], serve: [[-.3, .98, -.1], [-.12, -.5, -.86]] }, OUT = { over: [[.2, .92, .4], [.62, -.66, .42]], fore: [[.14, 1.42, .4], [.55, .72, .4]], back: [[-.46, 1.36, .3], [-.8, .5, .32]], serve: [[-.02, 1.42, .44], [.2, .9, .34]] };
export class Player {
  constructor(m, par, c, mat) { this.m = m; this.p = null; this.h = [...READY[0]]; this.d = [...READY[1]]; this.r = new THREE.Mesh(racket(c), mat); m.add(this.r); par.add(m); m.jv = new Float32Array(16); m.jv[15] = 1; m.visible = true; m.A ||= { V: new Float32Array(16), n: null, t: 0, base: null, bt: 0, q: [], live: 0 }; m.A.own = 1; this.y = 0; this.ph = Math.random() * 9; this.kind = 'over'; }
  off() { this.m.remove(this.r); if (this.m.A) { this.m.A.own = 0; this.m.A.zero = 0; } }
  /** give the body back for a moment, so that it can do something of its own: cheer, or hang its head */
  free(v) { const a = this.m.A; if (v && a.own) { a.V.set(this.m.jv); a.own = 0; a.zero = 0; } else if (!v && !a.own) { this.m.jv.set(a.V); this.m.jv[15] = 1; a.own = 1; } this.r.visible = !!a.own || v !== 2; }
  /** while they cheer, the racket goes where the hand goes */
  carry() { const m = this.m, W = this.W ||= new Float32Array(16); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) W[j * 4 + i] = m.joints[j].array[i]; const h = hand(W, 0), s = clamp((h[1] - 1.1) * 1.6, -1, 1); this.r.position.set(h[0], h[1], h[2]); Y0.set(-.12, s || .01, .55).normalize(); Z0.set(0, 0, 1); X0.crossVectors(Y0, Z0).normalize(); Z0.crossVectors(X0, Y0).normalize(); M0.makeBasis(X0, Y0, Z0); this.r.quaternion.setFromRotationMatrix(M0); }
  /** p: somebody in birdplan's Match. now: its clock */
  step(p, M, dt) {
    const m = this.m, V = m.jv, D = (i, v, k = 11) => V[i] = damp(V[i], v, k, dt), sw = p.sw, b = M.bird, tau = sw && sw.t !== undefined ? M.t - sw.t : 9, arm = p.arm, sp = hyp(p.vx, p.vz); this.ph += dt; let to = READY, k = 14, tw = 0, lean = .2, hop = 0, over = 0;
    const loc = q => { const s = sin(p.yaw), c = cos(p.yaw), x = q[0] - p.x, z = q[2] - p.z, h = m.scale.y; return [(x * c - z * s) / h, (q[1] - this.y) / h, (x * s + z * c) / h]; };
    if (sw?.p && tau < .5) { const q = loc(sw.p); if (tau < -.02 || !this.was) this.kind = sw.k === 'serve' ? 'serve' : q[1] > 1.62 ? 'over' : q[0] < .06 ? 'fore' : 'back'; this.was = 1; if (sw.p[1] > 2.62) hop = min(.42, sw.p[1] - 2.52); const K = this.kind; over = K === 'over' ? 1 : 0;
      // at the moment it's hit, the arm and the racket are in one line from the shoulder to the shuttle
      const v = [q[0] - S0[0], q[1] - S0[1], q[2] - S0[2]], l = hyp(...v) || 1, r = clamp(l - REACH, .2, .5), hc = v.map((e, i) => S0[i] + e / l * r), hit = [hc, nrm([q[0] - hc[0], q[1] - hc[1], q[2] - hc[2]])];
      if (tau < -.13) { to = WIND[K]; k = 16; tw = K === 'back' ? .5 : K === 'serve' ? -.2 : -.62; lean = over ? -.1 : .24; } else if (tau < 0) { const u = smooth(-.13, 0, tau); this.h0 ||= [[...this.h], [...this.d]]; this.h = mix(this.h0[0], hc, u); this.d = nrm(mix(this.h0[1], hit[1], u).map((e, i) => e + (over && i === 1 ? .7 * sin(u * PI) : 0))); to = null; tw = lerp(-.4, .16, u); lean = over ? .08 : .3; } else if (tau < .22) { to = OUT[K]; k = lerp(26, 12, tau / .22); tw = K === 'back' ? -.4 : .45; lean = over ? .42 : .22; this.h0 = null; } else { to = READY; k = 9; } }
    else { this.was = 0; this.h0 = null; if (arm) { const hi = b && at(b.P, b.t)[1] > 1.8 || arm.k === 'smash'; to = hi ? WIND.over : WIND.fore; tw = -.5; lean = hi ? 0 : .26; over = hi ? 1 : 0; } else if (M.st === 'ready' || M.st === 'dead') { to = [[-.26, .95, .2], [-.05, -.6, .8]]; lean = .06; } }
    if (to) { const e = 1 - exp(-k * dt); this.h = mix(this.h, to[0], e); this.d = nrm(mix(this.d, to[1], e)); }
    this.y = hop && abs(tau) < .3 ? hop * (1 - (tau / .3) ** 2) : 0; m.position.set(p.x, this.y, p.z); m.rotation.set(0, p.yaw, 0);
    const run = sp > .35, low = M.st === 'fly' || M.st === 'serve' ? 1 : .2; m.walk(this.y > .05 ? .06 : run ? stride(m, p.yaw, p.vx, p.vz, 4.6, dt) : .06); if (!run && m.A.hip) m.A.hip = 0;
    const bob = run ? 0 : sin(this.ph * 5.2) * .035 * low, air = this.y > .05 ? 1 : 0; D(8, run ? 0 : (-.34 - bob) * low - air * .1, 9); D(9, run ? 0 : (.56 + bob * 2) * low + air * .7, 9); D(10, run ? 0 : (-.3 - bob) * low + air * .2, 9); D(11, run ? 0 : (.52 + bob * 2) * low + air * .8, 9); V[12] = run || air ? 0 : max(0, dropOf(V[8], V[9], V[10], V[11]));
    D(3, lean, 12); D(13, tw, tau > -.13 && tau < .2 ? 24 : 11); const up = b ? clamp((at(b.P, b.t)[1] - 1.7) * .16, 0, .5) : 0; D(7, -up - (lean - .1) * .5, 8); D(14, -tw * .55, 9);
    // the other arm points at it, then gets out of the way
    const pt = over && (tau < -.17 || tau === 9) ? 1 : 0, q = pt ? 10 : over ? 17 : 10; D(4, pt ? -2.35 : -.62, q); D(5, pt ? -.25 : -1.15, q); D(6, pt ? .16 : .42, q); V[15] = 1;
    // running turns the hips, and everything on the body turns with them: so the hand is looked for in that frame
    const hip = m.A.hip || 0, ch = cos(hip), sh = sin(hip), tn = v => [v[0] * ch - v[2] * sh, v[1], v[0] * sh + v[2] * ch]; V[13] -= hip; grab(V, 0, tn(this.h)); const h = hand(V, 0); Y0.set(...tn(this.d)); Z0.set(0, 0, 1); if (abs(Y0.z) > .92) Z0.set(0, 1, 0); X0.crossVectors(Y0, Z0).normalize(); Z0.crossVectors(X0, Y0).normalize(); M0.makeBasis(X0, Y0, Z0); this.r.position.set(h[0], h[1], h[2]); this.r.quaternion.setFromRotationMatrix(M0);
    put(m, V); V[13] += hip;
  }
}
/** the shuttle, and the line of light it leaves */
export class Shuttle {
  constructor(par, mat, c) { this.g = new THREE.Group(); this.m = new THREE.Mesh(shuttle(), mat); this.g.add(this.m); par.add(this.g); this.n = CARE ? 8 : 12; const n = this.n, geo = new THREE.BufferGeometry(), k = new Float32Array(n * 6), id = [], C = new THREE.Color(c); for (let i = 0; i < n; i++) for (const s of [0, 3]) { const f = (1 - i / (n - 1)) ** 1.6; k.set([C.r * f, C.g * f, C.b * f], i * 6 + s); } for (let i = 0; i < n - 1; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); geo.setAttribute('color', new THREE.BufferAttribute(k, 3)); geo.setIndex(id); this.t = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: 2 })); this.t.frustumCulled = false; par.add(this.t); this.sp = 0; this.show(0);
    this.s = new THREE.Mesh(new THREE.CircleGeometry(.11, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .42, depthWrite: false })); this.s.rotation.x = -PI / 2; this.s.renderOrder = 1; par.add(this.s); }
  show(v) { this.g.visible = this.t.visible = !!v; if (this.s) this.s.visible = !!v; }
  gone() { const p = this.g.parent; p?.remove(this.g, this.t, this.s); this.t.geometry.dispose(); this.t.material.dispose(); this.s.geometry.dispose(); this.s.material.dispose(); }
  /** b: a bird of birdplan's. eye: the camera, in the court's own space. k: how bright its trail is */
  step(b, eye, dt, k = 1) {
    const q = at(b.P, b.t), v = hyp(q[3], q[4], q[5]), g = this.g, fl = b.t >= b.P.T; g.position.set(q[0], q[1], q[2]); if (!fl) { this.sp += dt * (4 + v * .8); Z0.set(q[3], q[4], q[5]).normalize(); X0.set(0, 1, 0); if (abs(Z0.y) > .95) X0.set(1, 0, 0); Y0.crossVectors(Z0, X0).normalize(); X0.crossVectors(Y0, Z0); M0.makeBasis(X0, Y0, Z0); g.quaternion.setFromRotationMatrix(M0); this.m.rotation.z = this.sp; } this.s.position.set(q[0], .03, q[2]); this.s.scale.setScalar(1 + q[1] * .12); this.s.material.opacity = .5 / (1 + q[1] * .3);
    const n = this.n, a = this.t.geometry.attributes.position, L = fl ? 0 : .16 + min(.12, v * .003); for (let i = 0; i < n; i++) { const o = at(b.P, max(0, b.t - i / (n - 1) * L)); X0.set(o[3], o[4], o[5]); Y0.set(eye.x - o[0], eye.y - o[1], eye.z - o[2]); Z0.crossVectors(X0, Y0).normalize().multiplyScalar(.045 * (1 - i / n)); a.setXYZ(i * 2, o[0] + Z0.x, o[1] + Z0.y, o[2] + Z0.z); a.setXYZ(i * 2 + 1, o[0] - Z0.x, o[1] - Z0.y, o[2] - Z0.z); } a.needsUpdate = true; this.t.material.opacity = k * clamp(v / 14, .25, 1); this.t.material.color.setScalar(1.4);
  }
}
void atan2;

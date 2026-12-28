// Breakfast in bed: a tray over your knees with a real plate on it, coffee, juice and a flower. You sit up for it, and somebody comes back for the tray.
//   new BedTray(pent)   give(a) from a's hands onto your lap, collect(a) a generator: a takes it away again, step(dt)
import { THREE, GB, col, clamp, lerp, M } from './core.js';
import { glassMat } from './kit.js';
import { lathe } from './furnish.js';
import { act } from './acts.js';
import { THINGS } from './things.js';
import { dish, fork, bounce } from './plating.js';
import { teacup, saucer, CUP } from './dining.js';

const { sin, cos, min, max, PI, random } = Math, V3 = THREE.Vector3, ez = t => t * t * (3 - 2 * t), GOLD = '#cfae6c', SILVER = col('#dfe4ea'), NUT = col('#6a4630');
// where it stands, in the bedroom: over your knees, or on the other half of the bed
const LAP = [6.3, .802, -1.17], SIDE = [5.55, .775, -1.2], Z1 = new V3(0, 0, 1), A = new V3(), B = new V3();
/** on the tray: x to your left, z away from you */
const PLATE = [0, 0, .005], CUPAT = [-.225, .0075, .055], FORK = [.178, .0035, .07];
const wood = g => {
  g.cube(0, -.01, 0, .66, .016, .38, NUT, 0); g.cube(0, -.0014, 0, .625, .0022, .345, col('#f3ecdf'), 0); for (const s of [-1, 1]) { g.cube(0, .008, s * .184, .66, .036, .012, NUT, 0); g.cube(s * .324, .008, 0, .012, .036, .356, NUT, 0); g.cube(0, .0268, s * .184, .652, .0016, .004, col(GOLD), .1); g.tube(s * .33, .03, -.06, s * .33, .058, -.045, .006, .006, 7, col(GOLD), .1, g.ax, 1); g.tube(s * .33, .03, .06, s * .33, .058, .045, .006, .006, 7, col(GOLD), .1, g.ax, 1); g.tube(s * .33, .058, -.045, s * .33, .058, .045, .006, .006, 7, col(GOLD), .1, g.ax, 1); for (const q of [-1, 1]) g.tube(s * .3, -.018, q * .15, s * .312, -.205, q * .16, .011, .008, 8, NUT, 0, g.ax, 1); }
};
/** what stands on it besides the plate and the cup: a rose, a small rack of toast, and a napkin */
const bits = g => {
  const v0 = g.v; lathe(g, .245, 0, .115, [[0, 0], [.016, 0], [.021, .012], [.017, .05], [.0095, .075], [.012, .09]], '#f4efe4', 16, 0); bounce(g, v0, .72); g.limb([.245, .07, .115], [.238, .16, .108], .002, .0016, col('#3f7a3a'), .06, undefined, 6); for (let i = 0; i < 13; i++) { const t = i / 13, a = i * 2.4, r = .004 + t * .013; g.ball(.238 + cos(a) * r, .166 + (1 - t) * .012, .108 + sin(a) * r, .0085 + t * .003, col(i % 3 ? '#e07a92' : '#f0a2b2'), .08, undefined, .8, 7); } for (const s of [-1, 1]) g.ball(.242 + s * .014, .115 + s * .008, .112, .013, col('#4f8a44'), .05, undefined, .22, 7);
  { const v = col('#fbf7ee'); g.cube(.182, .007, -.075, .052, .012, .15, v, .04); g.cube(.182, .0135, -.075, .048, .002, .146, col('#fffdf8'), .05); g.cube(.182, .0146, -.115, .049, .0012, .008, col(GOLD), .1); }
  saucer(g, CUPAT[0], 0, CUPAT[2]); lathe(g, -.1, 0, .148, [[0, 0], [.016, 0], [.021, .006], [.022, .016], [.0205, .0165], [.019, .012], [0, .011, '#b3352c']], '#f7f4ec', 14, .08); lathe(g, -.052, 0, .152, [[0, 0], [.016, 0], [.021, .006], [.022, .016], [.0205, .0165], [.019, .012], [0, .011, '#f3dc8c']], '#f7f4ec', 14, .08);
};
const JUICE = [-.268, 0, .148];
const juice = (g, e) => { lathe(g, 0, 0, 0, [[0, .004], [.02, .001], [.0235, .004], [.0265, .04], [.0275, .092]], '#ffffff', 18); lathe(e, 0, 0, 0, [[.0268, .0915], [.028, .0923], [.0268, .0931]], '#f4fbff', 18, .3); };
const pulp = g => lathe(g, 0, 0, 0, [[0, 0], [.0215, 0], [.0225, .0015], [.025, .0355], [.0258, .0695], [0, .0697, '#ffc25a']], '#f79a1e', 18, .16);
THINGS.bempty = g => { const h = new GB(); wood(h); bits(h); lathe(h, 0, 0, 0, [[0, 0], [.09, 0], [.138, .012], [.14, .014], [.136, .0135], [.09, .005], [0, .004]], '#f7f4ec', 28, .05); for (const [x, z] of [[-.03, .02], [.02, -.04], [.045, .03]]) h.ball(x, .006, z, .006, col('#c89048'), .05, undefined, .5, 6); teacup(h, CUPAT[0], CUPAT[1], CUPAT[2]); const q = h.build(), c = q.attributes.aCol.array, v = g.v; g.geo(q, M(0, .02, 0), undefined, 0); g.cl.set(c, v * 4); q.dispose(); };

export class BedTray {
  constructor(p) { this.p = p; this.st = null; this.up = 0; this.all = []; }
  get R() { return this.p.P.bed; }
  place(v, o) { const [x, z] = this.p.ship.spot(this.R, v[0], v[2]); return o.set(x, this.R.fy + v[1], z); }
  give(a) {
    const p = this.p, R = this.R; this.off(); if (!R.built) return; const kind = this.kind = ['scram', 'croissant', 'egg'][random() * 3 | 0], g = dish(kind), m = p.mat(R), G = this.G = new THREE.Group(), add = (q, x = 0, y = 0, z = 0) => { const o = q.isMesh ? q : new THREE.Mesh(q, m); o.position.set(x, y, z); G.add(o); this.all.push(o.geometry); return o; }, mk = (f, ...v) => { const b = new GB(); f(b); return add(b.build(), ...v); };
    const t = new GB(), e = new GB(); wood(e); bits(e); add(e.build()); this.dish = add(g, ...PLATE); this.cuts = g.userData.cuts; this.wet = g.userData.wet; this.n = this.cuts.length - 1; this.b = 0; { const h = new THREE.BufferGeometry(); for (const n in g.attributes) h.setAttribute(n, g.attributes[n]); h.setIndex(g.index); h.boundingSphere = g.boundingSphere; this.bit = add(h); this.bit.visible = false; }
    this.cup = new THREE.Group(); this.cup.position.set(...CUPAT); G.add(this.cup); { const b = new GB(); teacup(b, 0, 0, 0); const o = new THREE.Mesh(b.build(), m); this.cup.add(o); const c = new GB(); lathe(c, 0, 0, 0, [...CUP.map(([r, y]) => [r * .98, y - CUP[0][1]]), [0, CUP.at(-1)[1] - CUP[0][1] + .0002, '#3a1d0e']], '#2a140a', 20, .04); this.cof = new THREE.Mesh(c.build(), m); this.cof.position.y = CUP[0][1]; this.cup.add(this.cof); this.all.push(o.geometry, this.cof.geometry); }
    this.jar = new THREE.Group(); this.jar.position.set(...JUICE); G.add(this.jar); { const j = new GB(), c = new GB(); juice(t, j); pulp(c); const gl = new THREE.Mesh(t.build(), glassMat()), o = new THREE.Mesh(j.build(), m), l = this.org = new THREE.Mesh(c.build(), m); gl.renderOrder = 4; gl.layers.set(1); l.position.y = .0045; this.jar.add(o, l, gl); this.all.push(gl.geometry, o.geometry, l.geometry); }
    this.D = [{ g: this.cup, at: CUPAT, l: this.cof, lv: .92, want: .92, f: .27, d: .17, q: .21 }, { g: this.jar, at: JUICE, l: this.org, lv: 1, want: 1, f: .26, d: .2, q: .27 }];
    this.hand = kind === 'croissant'; this.fk = this.hand ? null : mk(b => fork(b, 0, -.085, SILVER), ...FORK); G.userData.sea = 1; G.rotation.y = R.yaw + PI; p.scene.add(G); this.go = 0; this.st = 'set'; this.t = 0; this.rest = 2.6; this.do = null; this.eaten = 0; this.sips = 1; this.fp = new V3(...FORK); this.fg = this.fp.clone(); this.fd = Z1.clone(); this.gd = Z1.clone(); this.from = new V3(a.x + sin(a.yaw) * .46, a.y + 1.04, a.z + cos(a.yaw) * .46); G.position.copy(this.from); this.to = this.place(LAP, new V3());
  }
  off() { if (!this.G) return; this.p.scene.remove(this.G); for (const g of this.all) g.dispose(); this.all = []; this.G = this.st = this.do = null; this.steam(0); }
  steam(k) { const S = this.R.built?.steam; if (this.sm && this.sl) { const i = this.sl.indexOf(this.sm); if (i >= 0) this.sl.splice(i, 1); this.sm = null; } if (k && S) { const q = A.set(...CUPAT); this.G.updateMatrixWorld(); q.applyMatrix4(this.G.matrixWorld); this.sm = { x: q.x, y: q.y + .06, z: q.z, s: .06 }; S.push(this.sm); this.sl = S; } }
  /** somebody comes for it */
  *collect(a) {
    const p = this.p; yield* p.to(a, 'bz', 1.2); yield* p.to(a, 'br', 1.1); yield* p.turn(a, -PI / 2); if (!this.G) return; act(a.m, 'take', { prop: null }); yield* p.wait(.35); if (!this.G) return; this.from.copy(this.G.position); this.to.set(a.x + sin(a.yaw) * .46, a.y + 1.04, a.z + cos(a.yaw) * .46); this.go = 0; this.st = 'lift'; yield* p.wait(.6); this.off(); p.hold(a, 'bempty'); if (p.at === 'bed') p.say(a, this.eaten ? this.lines[1] : this.lines[2]); yield* p.wait(.6); yield* p.to(a, 'pa', 1.3); p.hold(a, null);
  }
  get lines() { return this.p.trayText; }
  /** where your mouth is, on the tray */
  mouth(o, fwd, dn, rt) { const c = this.p.cam, e = c.matrixWorld.elements; o.set(c.position.x - e[8] * fwd + e[0] * rt, c.position.y - dn, c.position.z - e[10] * fwd + e[2] * rt); return this.G.worldToLocal(o); }
  step(dt) {
    const p = this.p, R = this.R, bed = p.at === 'bed'; if (this.G && (!R.built || !R.shown)) this.off(); const want = bed && this.G && this.st !== 'side' && this.st !== 'lift' ? 1 : 0, u0 = ez(this.up); this.up = clamp(this.up + (want ? dt : -dt) / 1.15, 0, 1); const s = p.walk.seat; if (bed && s) s.pitch -= (ez(this.up) - u0) * .36; if (!this.G) return; this.t += dt; const G = this.G;
    if (this.go < 1) { this.go = min(1, this.go + dt / (this.st === 'side' ? .8 : .72)); const k = ez(this.go); G.position.lerpVectors(this.from, this.to, k); G.position.y += sin(k * PI) * .06; if (this.go === 1 && this.st === 'set') { this.st = 'eat'; p.clink(.04); this.steam(1); } }
    if (!bed && (this.st === 'eat' || this.st === 'set' || this.st === 'done')) { this.st = 'side'; this.t = 0; this.from = G.position.clone(); this.place(SIDE, this.to); this.go = 0; this.do = null; this.bit.visible = false; for (const v of this.D) { v.g.position.set(...v.at); v.g.rotation.x = 0; } this.fg.set(...FORK); this.gd.copy(Z1); this.steam(0); }
    if ((this.st === 'side' && this.t > 5 || this.st === 'done' && this.t > 4) && !p.pn.dnd) { const h = p.A.h; if (h && !h.job && !this.sent) { this.sent = 1; p.job(h, function* () { yield* this.collect(h); this.sent = 0; }.call(this), 'the tray'); } else if (this.sent && h && !h.job) this.sent = 0; }
    for (const v of this.D) { if (v.lv !== v.want) v.lv += clamp(v.want - v.lv, -dt * .3, dt * .3); const y = clamp(v.lv, .03, 1), r = v.l === this.org ? .87 + .13 * y : .5 + .5 * Math.sqrt(y); v.l.scale.set(r, y, r); v.l.visible = v.lv > .06; } if (this.sm) this.sm.s = .06 * this.D[0].lv;
    if (this.st === 'eat' && bed && !p.held) this.eat(dt); if (this.fk) { const f = 1 - Math.exp(-dt * (this.do ? 13 : 7)); this.fp.lerp(this.fg, f); this.fd.lerp(this.gd, f).normalize(); this.fk.position.copy(this.fp); this.fk.quaternion.setFromUnitVectors(Z1, this.fd); }
    if (this.do?.up) { const [x, , z] = this.c, q = this.fk ? this.fp : this.fg; this.bit.position.set(q.x - x, q.y - this.c[1], q.z - z); }
  }
  /** the middle of one bite */
  mid(i, o) { const g = this.dish.geometry, I = g.index.array, P = g.attributes.position.array, a = this.cuts[i], b = this.cuts[i + 1]; let x = 0, y = 0, z = 0, n = 0, top = 0; for (let q = a; q < b; q += 7) { const v = I[q] * 3; x += P[v]; y += P[v + 1]; z += P[v + 2]; top = max(top, P[v + 1]); n++; } this.c = [x / n, y / n, z / n]; return o.set(PLATE[0] + x / n, PLATE[1] + top - .004, PLATE[2] + z / n); }
  eat(dt) {
    const p = this.p, N = this.n, D = this.do; if (!D) { const [c, j] = this.D, still = this.D.every(v => Math.abs(v.want - v.lv) < .002); if ((this.rest -= dt) > 0) return; if (this.b >= N && still && c.lv < .3 && j.lv < .24) { this.st = 'done'; this.t = 0; this.eaten = 1; this.steam(0); this.fg.set(...FORK); this.gd.copy(Z1); p.walk.fx('full'); p.walk.did('breakfast in bed'); return; } if (still && (this.b >= N || ++this.sips % 3 === 0)) { const v = this.turn && j.lv > .24 || c.lv < .3 ? j : c; this.turn = v === c; if (v.lv > .12) { this.do = { k: 'sip', t: 0, T: 2.7, v }; return; } } if (this.b >= N) return; const i = N - 1 - this.b; this.do = { k: 'bite', t: 0, i, T: clamp(16 / N, 1.1, 1.8), at: this.mid(i, new V3()), wet: this.wet[i] }; return; }
    D.t += dt; const u = min(1, D.t / D.T);
    if (D.k === 'sip') { const k = u < .32 ? ez(u / .32) : u < .66 ? 1 : 1 - ez((u - .66) / .34), t = clamp((u - .26) / .14, 0, 1) * clamp((.74 - u) / .14, 0, 1); const v = D.v, g = v.g; B.set(...v.at); g.position.lerpVectors(B, this.mouth(A, v.f, v.d, .035), k); g.position.y += sin(k * PI) * .03; g.rotation.x = -t * .78; if (u > .5 && !D.sw) { D.sw = 1; v.want = max(0, v.lv - v.q); } if (u >= 1) { g.position.copy(B); g.rotation.x = 0; p.clink(.02); this.do = null; this.rest = this.b >= N ? 1.6 : .7; } return; }
    if (u < .34) { this.fg.copy(D.at); this.fg.y += .004 + (1 - u / .34) * .03; this.gd.set(.36, -.5, .74).normalize(); }
    else if (u < .8) { if (!D.up) { D.up = 1; this.b++; this.dish.geometry.setDrawRange(0, this.cuts[D.i]); if (!D.wet) { this.bit.geometry.setDrawRange(this.cuts[D.i], this.cuts[D.i + 1] - this.cuts[D.i]); this.bit.visible = true; } if (this.fk) p.clink(.012 + random() * .008); } this.mouth(A, .13, .15, 0); const k = ez((u - .34) / .46); this.fg.lerpVectors(D.at, A, k); this.fg.y += sin(k * PI) * .05; this.gd.set(.36, lerp(-.42, .06, k), .9).normalize(); }
    else { D.up = 0; this.bit.visible = false; this.fg.set(D.at.x + .05, D.at.y + .09, D.at.z - .06); this.gd.set(.4, -.42, .76).normalize(); }
    if (u >= 1) { this.do = null; this.rest = .15 + random() * .45; if (this.b >= N) { this.fg.set(...FORK); this.gd.copy(Z1); } }
  }
}

// Dinner at your own table in the penthouse: your napkin, fork, spoon and glass, the plate coming down from the butler's hands, each bite on its way up, and the wine.
//   new Dining(pent)   set(k, a) a plate from a's hands, pour(a) a generator: the wine, step(dt), clear()
import { THREE, GB, col, clamp, lerp, M } from './core.js';
import { glassMat } from './kit.js';
import { lathe, soft } from './furnish.js';
import { act } from './acts.js';
import { THINGS } from './things.js';
import { dish, HOT, bounce, fork, spoon } from './plating.js';

const { sin, cos, min, max, PI, random } = Math, HALF = PI / 2, V3 = THREE.Vector3, ez = t => t * t * (3 - 2 * t), GOLD = '#cfae6c', SILVER = col('#dfe4ea');
/** your place, in the room: the middle of the plate */
const X = 14.61, Y = .75, Z = -8.53, TOP = Y + .0105;
/** from the plate (a: to your left, b: away from you) to the room */
const on = (a, b) => [X + b, Z - a];
/** what you eat it with. Nothing: your hands */
const TOOL = {}; for (const [k, l] of [['fork', 'fish steak scram cake fruit'], ['spoon', 'soup clear congee ice choc almond'], ['stick', 'cold basket duck noodle lobster egg']]) for (const q of l.split(' ')) TOOL[q] = k;
const REST = { fork: [.216, .085, .0035], spoon: [-.243, .06, .004], stick: [-.268, .1, .006], hand: [-.2, -.12, -.1] }, TIP = { fork: .085, spoon: .06, stick: .1, hand: 0 };
export const CUP = [[.02, .006], [.031, .02], [.0375, .04], [.0385, .049]], BOWL = [[0, .093], [.008, .0945], [.0295, .1095], [.0395, .1355], [.038, .165], [.0312, .1955]];
/** a coffee cup and what it stands on, with a spoon */
export const teacup = (g, x, y, z) => { const v = g.v; lathe(g, x, y, z, [[0, .001], [.02, 0], [.022, .004], [.034, .02], [.0405, .042], [.0415, .056]], '#f7f4ec', 28, 0); lathe(g, x, y, z, [[.0415, .056, GOLD], [.0402, .0568, GOLD], [.0395, .056, GOLD], [.0395, .056], [.0385, .042], [.032, .02], [.02, .0055], [0, .005]], '#f7f4ec', 28, .06); g.geo(new THREE.TorusGeometry(.0145, .0032, 8, 18, 4.2), M(x + .0475, y + .031, z, 0, 0, -2.1), col('#f7f4ec'), 0); bounce(g, v, .72); };
export const saucer = (g, x, y, z) => { lathe(g, x, y, z, [[0, 0], [.04, 0], [.068, .009], [.07, .0105], [.07, .0105, GOLD], [.068, .0117, GOLD], [.066, .0108, GOLD], [.066, .0108], [.04, .004], [.028, .0055], [.026, .004], [0, .004]], '#f7f4ec', 32, .06); g.tube(x - .045, y + .0125, z - .045, x - .05, y + .0125, z + .03, .0022, .0016, 6, SILVER, .1, g.ax, 1); g.ball(x - .051, y + .013, z + .04, .0095, SILVER, .1, undefined, .3, 9); };
/** a wine glass standing on y 0. g: the glass itself (kit.glass or a GB), k: the thin bright edges */
export function stem(g, k, x, y, z, s = 1, ax) { lathe(g, x, y, z, [[0, .0035], [.004, .0035], [.0335, .0012], [.0338, .0024], [.006, .0055], [.0032, .014], [.003, .08], [.006, .091], ...BOWL.slice(1).map(([a, b]) => [a + .0007, b])].map(([a, b]) => [a * s, b * s]), '#ffffff', 22); lathe(k, x, y, z, [[.0315, .195], [.0322, .1958], [.0315, .1966]].map(([a, b]) => [a * s, b * s]), '#f4fbff', 22, .32, ax); lathe(k, x, y, z, [[.0328, .001], [.0338, .0018], [.0328, .0026]].map(([a, b]) => [a * s, b * s]), '#e4eef4', 22, .16, ax); }
/** a silver dome: the bright and the dark bands are what polished metal would show of the room */
export const dome = (g, r = .19, h = .19, y = 0) => { const n = 11, C = ['#c9cfd6', '#eef2f6', '#8b939d', '#565d68', '#6f7883', '#a9b2bb', '#d9dfe5', '#f2f5f8', '#dfe5ea', '#c4ccd4', '#e9eef2', '#ffffff'], L = []; for (let i = 0; i <= n; i++) { const t = i / n * HALF; L.push([cos(t) * r, y + .004 + sin(t) * h, C[i]]); } L[n][0] = 0; lathe(g, 0, 0, 0, L, C[0], 40, .1); lathe(g, 0, 0, 0, [[r - .003, y + .001], [r + .0045, y + .002], [r + .0045, y + .009], [r - .001, y + .01]], '#d9b872', 40, .12); lathe(g, 0, 0, 0, [[.007, y + h + .002], [.005, y + h + .016], [.013, y + h + .026], [.0135, y + h + .036], [.006, y + h + .043], [0, y + h + .044]], '#d9b872', 14, .14); };
/** a bottle of wine, standing on y 0 */
export const bottle = (g, red = 1) => { lathe(g, 0, 0, 0, [[0, .004], [.03, 0], [.0365, .004], [.037, .012], [.037, .185], [.034, .203], [.02, .228], [.0145, .246], [.0138, .29], [.0158, .291], [.0158, .3], [.012, .302], [0, .302]], red ? '#14231a' : '#7d8a4a', 22, .03); lathe(g, 0, 0, 0, [[.0374, .07], [.0376, .071], [.0376, .15], [.0374, .151]], '#f2ead8', 22, .06); lathe(g, 0, 0, 0, [[.0378, .128], [.0379, .129], [.0379, .135], [.0378, .136]], red ? '#7a1a26' : '#a8843a', 22, .06); lathe(g, 0, 0, 0, [[.0149, .247], [.0152, .248], [.0145, .289], [.0166, .2905], [.0166, .301], [0, .3032]], red ? '#6a1420' : '#c8a24a', 18, .06); };
for (const [i, n] of ['wine0', 'wine1'].entries()) THINGS[n] = g => { const h = new GB(); bottle(h, i); const q = h.build(); const c = q.attributes.aCol.array, v = g.v; g.geo(q, M(0, -.13, 0), undefined, 0); g.cl.set(c, v * 4); q.dispose(); for (let k = 0; k < 7; k++) g.limb([-.05 + k * .016, -.035 + sin(k) * .006, .042], [-.05 + k * .016, -.16 - (k % 3) * .012, .046], .0085, .0095, col('#fbf8f2'), .06, undefined, 6); };
/** a silver pot, standing on y 0, its spout to +z */
export const kettle = g => { lathe(g, 0, 0, 0, [[0, 0], [.044, 0, '#8b939d'], [.05, .006, '#e9eef2'], [.063, .034, '#dfe5ea'], [.0625, .062, '#565d68'], [.054, .094, '#a9b2bb'], [.041, .122, '#eef2f6'], [.036, .142, '#c4ccd4'], [.039, .149, '#f2f5f8'], [.034, .154, '#8b939d'], [.018, .168, '#dfe5ea'], [0, .172, '#f2f5f8']], '#dfe5ea', 26, .09); lathe(g, 0, .172, 0, [[.004, -.002], [.004, .006], [.009, .012], [.007, .02], [0, .022]], '#2c1c14', 12, .04); for (const [a, b, r, q] of [[[0, .05, .055], [0, .098, .086], .015, .0095], [[0, .098, .086], [0, .15, .1], .0095, .0066], [[0, .15, .1], [0, .168, .112], .0066, .0056]]) g.limb(a, b, r, q, SILVER, .1, undefined, 10); for (const [a, b] of [[[0, .13, -.036], [0, .146, -.075]], [[0, .146, -.075], [0, .115, -.1]], [[0, .115, -.1], [0, .065, -.088]], [[0, .065, -.088], [0, .05, -.056]]]) g.limb(a, b, .0062, .0062, col('#2c1c14'), .05, undefined, 8); };
THINGS.pot = g => { const h = new GB(); kettle(h); const q = h.build(), c = q.attributes.aCol.array, v = g.v; g.geo(q, M(0, -.09, .02), undefined, 0); g.cl.set(c, v * 4); q.dispose(); };
THINGS.dome = g => dome(g, .17, .17, -.03);
THINGS.cloche = g => { lathe(g, 0, 0, 0, [[0, 0], [.16, 0], [.195, .008], [.198, .011], [.194, .013], [.16, .008], [0, .008]], '#e2e7ec', 36, .1); dome(g, .165, .165, .009); };
THINGS.used = g => { lathe(g, 0, 0, 0, [[0, 0], [.1, 0], [.16, .02], [.163, .024], [.158, .0225], [.1, .007], [0, .006]], '#f7f4ec', 32, .06); for (const [x, c] of [[-.02, '#8a5a34'], [.03, '#5c8a34']]) g.ball(x, .008, x * 1.4, .02, col(c), .05, undefined, .1, 9); };

export class Dining {
  constructor(p) { this.p = p; this.nk = 0; this.T = null; this.m = null; this.sips = 0; }
  get R() { return this.p.P.lo; }
  mk(fn, x, y, z, yaw = HALF, vis = true) { const g = new GB(); fn(g); const m = this.p.mesh(g.build(), this.R, x, y, z, yaw); m.visible = vis; this.all.push(m); return m; }
  /** your own things on the table are there as long as the room is */
  lay(dt) {
    const p = this.p, R = this.R; if (!R.built || !R.shown) { if (this.T) { this.clear(); for (const m of this.all) { p.scene.remove(m); m.geometry.dispose(); } this.T = null; } return false; }
    if (!this.T) {
      this.all = []; const T = this.T = {}; for (const k of ['fork', 'spoon', 'stick', 'hand']) { const [a, b, y] = REST[k], [x, z] = on(a, b), q = T[k] = { k, m: null, d: new V3(1, 0, 0), r: new V3() }; if (k !== 'hand') q.m = this.mk(g => { k === 'fork' ? fork(g, 0, -.085, SILVER) : k === 'spoon' ? spoon(g, 0, -.06, SILVER) : [-1, 1].forEach(s => { g.tube(s * .0025, 0, 0, s * .0062, .001, -.155, .0017, .0032, 7, col('#2c2024'), .06, g.ax, 1); g.tube(s * .0062, .001, -.155, s * .0076, .0012, -.225, .0033, .0037, 7, col(GOLD), .1, g.ax, 1); }); }, x, Y + y, z, HALF, k !== 'stick'); { const [wx, wz] = p.ship.spot(R, x, z); q.r.set(wx, R.fy + Y + y, wz); } q.p = q.r.clone(); q.gp = q.r.clone(); q.gd = q.d.clone(); }
      this.rack = this.mk(g => { g.cube(0, .003, 0, .034, .006, .012, col('#f7f4ec'), .06); g.cube(0, .0062, 0, .036, .0012, .0125, col(GOLD), .1); }, ...(([x, z]) => [x, Y, z])(on(-.268, .062)), HALF, false);
      this.nap = this.mk(g => { soft(g, 0, .013, 0, .088, .024, .19, .01, '#fbf7ee', .06); soft(g, .002, .024, .004, .07, .012, .176, .005, '#fffdf8', .06); g.geo(new THREE.TorusGeometry(.03, .0034, 8, 22), M(0, .017, .01, 0, 0, 0, 1.55, .62, 1.6), col(GOLD), .12); }, X, TOP, Z); this.n0 = this.nap.position.clone(); this.drop = this.mk(g => g.geo(new THREE.SphereGeometry(1, 12, 8), M(0, 0, 0, 0, 0, 0, .0105, .004, .017), col('#d8842e'), .1), X, 0, Z, HALF, false); this.str = ['#f4e39a', '#6a1022', '#2e160a', '#b8682a'].map(c => this.mk(g => g.cyl(0, 0, 1, 0, .0016, .0021, 6, col(c), .15), X, 0, Z, 0, false));
      const V = (a, b, y, fl, parts) => { const [x, z] = on(a, b), G = new THREE.Group(), o = this.mk(g => g.quad([0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]), x, Y + y, z); G.position.copy(o.position); G.userData.sea = 1; p.scene.add(G); const L = parts.map(m => (G.add(m), m)); G.geometry = { dispose() { for (const m of L) m.geometry.dispose(); } }; this.all.push(G); return { g: G, home: G.position.clone(), fl, lv: 0, want: 0, w: L.slice(-2), up: 0 }; }, part = (fn, mat = p.mat(R)) => { const g = new GB(); fn(g); return new THREE.Mesh(g.build(), mat); }, inner = (L, f, c, t, h) => part(q => lathe(q, 0, 0, 0, [...L.map(([r, y]) => [r * f, y - L[0][1]]), [L.at(-1)[0] * f, L.at(-1)[1] - L[0][1], t], [0, L.at(-1)[1] - L[0][1] + .0002, t]], c, 22, h));
      { const g = new GB(), e = new GB(); stem(g, e, 0, 0, 0); const a = new THREE.Mesh(g.build(), glassMat()); a.renderOrder = 4; a.layers.set(1); const b = new THREE.Mesh(e.build(), p.mat(R)), L = BOWL.slice(0, 4); this.glass = V(-.2, .165, 0, .0928, [a, b, inner(L, .965, '#e8d488', '#fbf2c8', .1), inner(L, .965, '#4a0a18', '#8a2236', .1)]); }
      this.cup = V(-.345, -.01, .0075, .006, [part(g => teacup(g, 0, 0, 0)), inner(CUP, .98, '#2a140a', '#3a1d0e', .04), inner(CUP, .98, '#a8581c', '#c87a2c', .1)]);
      this.saucer = this.mk(g => saucer(g, 0, 0, 0), ...(([x, z]) => [x, Y + .0005, z])(on(-.345, -.01)), HALF, false); this.s0 = this.saucer.position.clone(); this.cup.g.visible = false; this.v = this.glass;
    }
    // your napkin goes to your lap when you sit down, and back when you go
    const sat = p.at === 'dine', nk = this.nk = clamp(this.nk + (sat || this.m ? dt : -dt) / .9, 0, 1), e = ez(nk); this.nap.visible = nk < 1 && !(this.m && !sat); this.nap.position.set(this.n0.x - e * .5, this.n0.y + sin(min(1, e * 1.3) * PI) * .1 - max(0, e - .6) * .8, this.n0.z); this.nap.rotation.z = e * .5;
    for (const v of [this.glass, this.cup]) { if (v.lv !== v.want) v.lv += clamp(v.want - v.lv, -dt * .3, dt * .28); const w = v.lv, y = clamp(w, .03, 1); v.w.forEach((m, i) => { m.visible = w > .01 && i === v.kind; m.position.y = v.fl; m.scale.set(.5 + .5 * Math.sqrt(y), y, .5 + .5 * Math.sqrt(y)); }); }
    if (!sat && !p.ml && this.cup.g.visible && (this.away = (this.away || 0) + dt) > 20) { this.cup.g.visible = this.saucer.visible = false; this.cup.lv = this.cup.want = 0; } else if (sat) this.away = 0; return true;
  }
  /** a plate leaves a's hands */
  set(k, a) {
    const p = this.p, ml = p.ml, R = this.R; if (!R.built || !this.T) return; this.clear(); const kind = this.kind = ml.l[k][0], g = dish(kind), m = this.m = p.mesh(g, R, X, TOP, Z, HALF); this.ml = ml; this.cuts = g.userData.cuts; this.wet = g.userData.wet; this.b = 0; this.n = this.cuts.length - 1; this.to = m.position.clone(); this.go = 0; this.rest = 2.4; this.do = null; this.y0 = a.y; this.from = new V3(a.x + sin(a.yaw) * .44, a.y + 1.03, a.z + cos(a.yaw) * .44); m.position.copy(this.from);
    const L = new GB(); dome(L, .19, /stand|ice/.test(kind) ? .38 : .19); this.lid = p.mesh(L.build(), R, X, TOP, Z); this.lid.position.copy(this.from); this.lu = 0;
    if (ml.cap && p.capt?.sat) { const h = this.share(g); this.m2 = p.mesh(h, R, 15.39, TOP, Z, -HALF); } this.pm = p.mesh(this.share(g), R, X, 0, Z, HALF); this.pm.visible = false; this.tool = this.T[TOOL[kind] || 'hand']; const st = this.tool.k === 'stick'; if (st) this.T.stick.m.visible = this.rack.visible = true; ml.k = k; ml.st = 'set'; ml.e = 0;
  }
  share(g) { const h = new THREE.BufferGeometry(); for (const n in g.attributes) h.setAttribute(n, g.attributes[n]); h.setIndex(g.index); h.boundingSphere = g.boundingSphere; return h; }
  clear() { const s = this.p.scene; if (!this.m) return; for (const k of ['m', 'm2', 'pm', 'lid']) { const m = this[k]; if (m) { s.remove(m); m.geometry.dispose(); } this[k] = null; } this.steam(0); this.do = null; if (this.T) { this.drop.visible = false; for (const k in this.T) this.home(this.T[k]); } }
  home(q) { q.gp.copy(q.r); q.gd.set(1, 0, 0); }
  steam(k) { const S = this.R.built?.steam; if (this.sm && this.smL) { const i = this.smL.indexOf(this.sm); if (i >= 0) this.smL.splice(i, 1); this.sm = null; } if (k && S) { const q = this.to; this.sm = { x: q.x, y: q.y + .05, z: q.z, s: .1 }; S.push(this.sm); this.smL = S; } }
  /** the middle of one bite, in the room */
  mid(i, out) { const g = this.m.geometry, I = g.index.array, P = g.attributes.position.array, a = this.cuts[i], b = this.cuts[i + 1]; let x = 0, y = 0, z = 0, n = 0, top = 0; for (let q = a; q < b; q += 7) { const v = I[q] * 3; x += P[v]; y += P[v + 1]; z += P[v + 2]; top = max(top, P[v + 1]); n++; } this.c = [x / n, y / n, z / n]; out.set(this.to.x + this.c[2], this.to.y + top - .004, this.to.z - this.c[0]); return out; }
  mouth(out, up = 0) { const c = this.p.cam, e = c.matrixWorld.elements; return out.set(c.position.x - e[8] * .13, c.position.y - .15 + up, c.position.z - e[10] * .13); }
  step(dt) {
    if (!this.lay(dt)) return; const p = this.p, ml = p.ml; if (this.m && ml !== this.ml) { this.clear(); }
    if (this.m) {
      if (this.go < 1) { this.go = min(1, this.go + dt / .62); const k = ez(this.go); for (const m of [this.m, this.lid]) if (m) { m.position.lerpVectors(this.from, this.to, k); m.position.y = lerp(this.from.y, this.to.y, k * k); } if (this.go === 1) p.clink(.04); }
      if (this.lid && ml.st !== 'set') { if (!this.lu) { this.l0 = this.lid.position.clone(); this.lf = p.server ? new V3(p.server.x + sin(p.server.yaw) * .4, p.server.y + 1.05, p.server.z + cos(p.server.yaw) * .4) : this.l0.clone().setY(this.l0.y + .4); if (HOT.has(this.kind)) this.steam(1); } this.lu += dt; const k = ez(min(1, this.lu / .95)); this.lid.position.lerpVectors(this.l0, this.lf, k * k); this.lid.position.y = lerp(this.l0.y, this.lf.y, k) + sin(k * PI) * .16; this.lid.rotation.z = sin(k * PI) * .3; if (this.lu > .95) { p.scene.remove(this.lid); this.lid.geometry.dispose(); this.lid = null; } }
      if (ml.st === 'eat') this.eat(dt, ml);
    }
    for (const k in this.T) { const q = this.T[k], f = 1 - Math.exp(-dt * (this.do ? 13 : 7)); q.p.lerp(q.gp, f); q.d.lerp(q.gd, f).normalize(); if (q.m) { q.m.quaternion.setFromUnitVectors(Z1, q.d); q.m.position.copy(q.p); } }
    if (this.do?.up) { const t = this.tool.p; if (this.do.wet) this.drop.position.set(t.x, t.y + .002, t.z); else { const [a, , c] = this.c, s = this.pm.scale.x; this.pm.position.set(t.x - c * s, t.y - this.c[1] * s, t.z + a * s); } }
  }
  eat(dt, ml) {
    const p = this.p, here = p.at === 'dine' && !p.held; if (here) ml.e += dt; const N = this.n, D = this.do, q = this.tool; if (this.sm) this.sm.s = .1 * (1 - this.b / N * .7);
    if (D && !here && D.t < D.T) D.t = D.T; if (!D) { if (!here || (this.rest -= dt) > 0) return; if (this.b >= N) { ml.st = 'done'; ml.t = 0; this.steam(0); this.home(q); return; } if (this.v.lv > .16 && Math.abs(this.v.want - this.v.lv) < .002 && ++this.sips % (this.v === this.cup ? 3 : 5) === 0) { this.do = { k: 'sip', t: 0, T: 2.5, v: this.v }; this.home(q); return; } const i = N - 1 - this.b; this.do = { k: 'bite', t: 0, i, T: clamp(15 / N, 1.05, 1.7), at: this.mid(i, new V3()), wet: this.wet[i] }; return; }
    D.t += dt; const u = min(1, D.t / D.T);
    if (D.k === 'sip') { const k = u < .32 ? ez(u / .32) : u < .66 ? 1 : 1 - ez((u - .66) / .34), v = D.v, g = v.g, t = clamp((u - .26) / .14, 0, 1) * clamp((.74 - u) / .14, 0, 1); { const c = p.cam, e = c.matrixWorld.elements, f = v === this.cup ? .27 : .34; A.set(c.position.x - e[8] * f + e[0] * .035, c.position.y - (v === this.cup ? .17 : .27), c.position.z - e[10] * f + e[2] * .035); } g.position.lerpVectors(v.home, A, k); g.position.y += sin(k * PI) * .03; g.rotation.z = t * .78; if (u > .5 && !D.sw) { D.sw = 1; v.want = max(0, v.lv - .15); } if (u >= 1) { g.position.copy(v.home); g.rotation.z = 0; p.clink(.02); this.do = null; this.rest = .7; } return; }
    const hand = q.k === 'hand'; if (u < .34) { q.gp.copy(D.at); q.gp.y += .004 + (1 - u / .34) * .03; q.gd.set(.74, -.5, -.36).normalize(); }
    else if (u < .8) { if (!D.up) { D.up = 1; this.b++; this.m.geometry.setDrawRange(0, this.cuts[D.i]); if (this.m2) this.m2.geometry.setDrawRange(0, this.cuts[min(this.n, D.i + 1)]); if (D.wet) { this.drop.visible = true; } else { this.pm.geometry.setDrawRange(this.cuts[D.i], this.cuts[D.i + 1] - this.cuts[D.i]); this.pm.visible = true; this.pm.scale.setScalar(1); } if (!hand) p.clink(.012 + random() * .008); } this.mouth(A); const k = ez((u - .34) / .46); q.gp.lerpVectors(D.at, A, k); q.gp.y += sin(k * PI) * .05; q.gd.set(.9, lerp(-.42, .06, k), -.36).normalize(); }
    else { D.up = 0; this.pm.visible = this.drop.visible = false; this.drop.visible = false; q.gp.set(D.at.x - .06, D.at.y + .09, D.at.z + .05); q.gd.set(.76, -.42, -.4).normalize(); }
    if (u >= 1) { this.do = null; this.rest = .12 + random() * .4 + (this.b >= N ? .8 : 0); if (this.b >= N) this.home(q); }
  }
  /** a pours: the wine (0 white, 1 red), or a cup from the pot (2 coffee, 3 tea), and then the cup comes down first */
  *pour(a, what) {
    const p = this.p; if (!this.T) return; const pot = what > 1, v = pot ? this.cup : this.glass, kind = what & 1, H = new V3(a.x + sin(a.yaw) * .4, a.y + 1.0, a.z + cos(a.yaw) * .4), G = v.home; if (kind !== v.kind && v.lv > .02) v.lv = v.want = 0;
    if (pot && !v.g.visible) { v.g.visible = this.saucer.visible = true; act(a.m, 'give', { prop: null }); for (let t = 0; t < .7; t += p.dt) { const k = ez(min(1, t / .7)); for (const [m, h] of [[v.g, G], [this.saucer, this.s0]]) { m.position.lerpVectors(H, h, k); m.position.y = lerp(H.y + h.y - this.s0.y, h.y, k * k); } yield; } v.g.position.copy(G); this.saucer.position.copy(this.s0); p.clink(.035); yield* p.wait(.5); }
    const spout = pot ? new V3(0, .168, .112) : new V3(0, .302, 0), P = pot ? .72 : 1.16, b = this.mk(g => pot ? kettle(g) : bottle(g, kind), X, 0, Z, 0), yaw = Math.atan2(G.x - a.x, G.z - a.z), top = G.y + (pot ? .115 : .222), s = this.str[what], m = new V3(), o = new V3(); v.kind = kind; p.hold(a, null); act(a.m, 'pour');
    for (let t = 0; t < 4.4; t += p.dt) { const k = t < 1 ? ez(t) : t < 3.2 ? 1 : 1 - ez(min(1, (t - 3.2) / 1)), tl = clamp((t - .7) / .5, 0, 1) * clamp((3.3 - t) / .45, 0, 1); b.rotation.set(ez(tl) * P, yaw, 0, 'YXZ'); m.set(lerp(H.x, G.x, k), lerp(H.y + spout.y - .1, top, k) + .1 * (1 - tl) * k, lerp(H.z, G.z, k)); b.position.copy(m).sub(o.copy(spout).applyEuler(b.rotation)); const on = tl > .97; if (on) v.want = pot ? .9 : .74; s.visible = on && v.lv < v.want - .02; if (s.visible) { const y0 = G.y + v.fl + v.lv * .042; s.position.set(G.x, y0, G.z); s.scale.y = max(.01, m.y - y0); p.trickle?.(v.lv); } yield; }
    s.visible = false; p.scene.remove(b); b.geometry.dispose(); this.all.splice(this.all.indexOf(b), 1); p.hold(a, pot ? 'pot' : 'wine' + kind); this.v = v; this.sips = 1;
  }
}
const Z1 = new V3(0, 0, 1), A = new V3();

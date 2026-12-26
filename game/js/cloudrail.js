// The Cloud Rail: the train, the people in it, and riding it. It leaves from the pink tower's hall and comes back to the same place, and the track in between is really there (railtrack.js).
// Lean left and right for the lights that hang beside the track, put your arms up for the ones over it. When nobody's riding with you it goes round by itself.
import { THREE, GB, col, clamp, lerp, smooth, damp, UVW } from './core.js';
import { material } from './render.js';
import { person } from './models.js';
import { posture } from './patrons.js';
import { Out, V, pick, put } from './outkit.js';
import { knock, bell } from './hallkit.js';
import { track, pace, ORIGIN, LANE } from './railplan.js';
import { money } from './ui.js';
import { act } from './acts.js';

const { sin, cos, abs, min, max, hypot: hyp, random, PI } = Math, ON = [2, 0], CARS = 5, GAP = 2.2, SEAT = .4, PRICE = 120, C = c => typeof c === 'string' ? col(c) : c;
const bx = (g, x0, y0, z0, x1, y1, z1, c, em = 0, f = 'FBLRTU') => g.box({ x: x0, z: z0, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, x1 - x0, y0, y1, 0, z1 - z0, UVW, C(c), em, f, em ? ON : [0, 0], UVW, em);
const FOLK = [{ f: 1, long: 1, shirt: '#ff7ab0', hair: '#2a1c14' }, { shirt: '#e8e4da', hair: '#17141a', glasses: 1 }, { f: 1, shirt: '#5ad0c0', hair: '#17141a', hs: 3 }, { shirt: '#3a4a8a', hair: '#3a2a1a' }, { f: 1, long: 1, shirt: '#f0c040', hair: '#17141a' }, { shirt: '#8a3a3a', hair: '#8d8784', bald: 1 }, { f: 1, shirt: '#b08af0', hair: '#4a2a1a', hs: 3 }, { shirt: '#4a8a5a', hair: '#17141a' }, { shirt: '#2a2d38', hair: '#17141a', beard: '#17141a' }];
const T0 = new THREE.Vector3(), T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), T3 = new THREE.Vector3(), M0 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);

export class CloudRail extends Out {
  constructor(A, tw) {
    super(A, 'rail'); Object.assign(this, { name: 'the Cloud Rail', title: 'Cloud Rail', again: 'Ride again', bye: 'Get out', price: PRICE, tw, R: tw.rooms.cnpearl, tr: track(), s: 0, v: 0, st: 'rest', wait: 9, lean: 0, arms: 0, bar: 0, cam2: 0 }); this.s = this.tr.stop; this.g.position.set(...ORIGIN); this.g.updateMatrixWorld(true); this.g.visible = false; this.q = new THREE.Quaternion(); this.rail = tw.live.pudong.rail;
  }
  // ================= what it's made of =================
  car(first, last) {
    const g = new GB(), W = '#f4eef8', dk = '#2a2434', A = '#ff3a98', B = '#35d0ff'; // z forward, y up from the rails
    bx(g, -.8, .1, -1.0, .8, .22, 1.0, dk); for (const s of [-1, 1]) { bx(g, s > 0 ? .8 : -.88, .12, -1.02, s > 0 ? .88 : -.8, .62, .96, W); bx(g, s > 0 ? .885 : -.9, .3, -.98, s > 0 ? .9 : -.885, .36, .92, s > 0 ? A : B, 2.8); bx(g, s > 0 ? .885 : -.9, .16, -.98, s > 0 ? .9 : -.885, .19, .92, s > 0 ? B : A, 2.2); for (const z of [-.7, .7]) { g.cube(s * .55, -.02, z, .16, .2, .42, C(dk)); g.cube(s * .72, -.04, z, .08, .12, .3, C('#8a8f9c')); } }
    for (const s of [-1, 1]) { const x = s * SEAT; bx(g, x - .27, .22, -.42, x + .27, .6, .12, '#3a2c44'); bx(g, x - .27, .6, -.42, x + .27, .66, .14, '#ff5ab0'); g.quad([x - .27, .6, -.36], [x + .27, .6, -.36], [x + .27, 1.42, -.6], [x - .27, 1.42, -.6], UVW, C('#ff5ab0')); g.quad([x + .27, .3, -.46], [x - .27, .3, -.46], [x - .27, 1.46, -.72], [x + .27, 1.46, -.72], UVW, C(W)); g.quad([x - .27, 1.42, -.6], [x + .27, 1.42, -.6], [x + .27, 1.46, -.72], [x - .27, 1.46, -.72], UVW, C(W)); for (const q of [-1, 1]) { const a = x + q * .27, P = [[a, .5, -.4], [a, 1.42, -.6], [a, 1.46, -.72], [a, .3, -.46]]; q > 0 ? g.quad(P[0], P[3], P[2], P[1], UVW, C(W)) : g.quad(P[0], P[1], P[2], P[3], UVW, C(W)); } g.tube(x - .24, 1.44, -.67, x + .24, 1.44, -.67, .018, .018, 5, C(s > 0 ? A : B), 2.6, ON, 0); }
    if (first) { const n = 8, sec = t => { const w = .88 * cos(t * 1.25), h = lerp(.78, .3, t * t), y0 = lerp(.1, .16, t); return [[-w, y0], [-w * .96, h * .75], [-w * .6, h], [w * .6, h], [w * .96, h * .75], [w, y0]]; }; for (let i = 0; i < n; i++) { const a = sec(i / n), b = sec((i + 1) / n), z0 = .96 + i / n * 1.1, z1 = .96 + (i + 1) / n * 1.1; for (let j = 0; j < 5; j++) g.quad([a[j + 1][0], a[j + 1][1], z0], [a[j][0], a[j][1], z0], [b[j][0], b[j][1], z1], [b[j + 1][0], b[j + 1][1], z1], UVW, C(j === 2 ? '#ffd0e8' : W)); } { const e = sec(1); g.quad([e[0][0], e[0][1], 2.06], [e[5][0], e[5][1], 2.06], [e[4][0], e[4][1], 2.06], [e[1][0], e[1][1], 2.06], UVW, C('#ffe8f6'), 2.4, ON); } for (const s of [-1, 1]) { let p = null; for (let i = 0; i <= n; i++) { const t = i / n, q = sec(t), v = [q[s < 0 ? 1 : 4][0] * 1.01, q[1][1] + .01, .96 + t * 1.1]; if (p) g.limb(p, v, .022, .022, C(s > 0 ? A : B), 3, ON, 5); p = v; } } bx(g, -.7, .62, .9, .7, .8, .97, dk); }
    if (last) { bx(g, -.8, .22, -1.06, .8, .7, -1.0, W); bx(g, -.7, .46, -1.08, .7, .52, -1.06, '#ff3a3a', 3); } else bx(g, -.06, .1, -1.24, .06, .18, -1.0, '#8a8f9c'); return g.build();
  }
  build() {
    if (this.cars) return; const mat = this.mat = material({ COLONLY: 1 }), geo = [this.car(1, 0), this.car(0, 0), this.car(0, 1)], b = new GB(); for (const s of [-1, 1]) { const x = s * SEAT; b.limb([x - .2, 0, 0], [x - .2, .06, .5], .025, .025, C('#c9d2dc'), 0, [2, 0], 6); b.limb([x + .2, 0, 0], [x + .2, .06, .5], .025, .025, C('#c9d2dc'), 0, [2, 0], 6); b.limb([x - .24, .06, .5], [x + .24, .06, .5], .045, .045, C('#ffd23a'), .5, [0, 0], 8); } const bar = b.build();
    this.cars = Array.from({ length: CARS }, (_, i) => { const c = new THREE.Group(), m = new THREE.Mesh(geo[i ? i === CARS - 1 ? 2 : 1 : 0], mat), k = new THREE.Mesh(bar, mat); k.position.set(0, .74, -.34); m.frustumCulled = k.frustumCulled = false; c.add(m, k); c.bar = k; c.matrixAutoUpdate = false; this.g.add(c); return c; });
    // the lights you're after
    const o = new GB(); o.geo(new THREE.TorusGeometry(.34, .045, 6, 22), new THREE.Matrix4(), C('#ffffff'), 1); o.geo(new THREE.OctahedronGeometry(.13), new THREE.Matrix4(), C('#ffffff'), 1); this.orb = new THREE.InstancedMesh(o.build(), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 72); this.orb.frustumCulled = false; this.g.add(this.orb); this.orb.count = 0;
  }
  /** nine other people, when you're near enough to see them */
  crew() { if (this.men) return; this.men = Array.from({ length: CARS * 2 }, (_, i) => { if (!i) return null; const m = person({ pants: '#23262c', ...FOLK[i - 1], detail: 1 }); m.jv = Float32Array.from(posture('sit', .44, 1, i * .37 % 1)); m.up = 0; m.brave = i * .618 % 1; put(m, m.jv); this.cars[i >> 1].add(m); this.sit(m, i); return m; }); }
  sit(m, i) { m.position.set(i % 2 ? -SEAT : SEAT, .22, -.08); m.rotation.set(0, 0, 0); m.visible = true; }
  // ================= where on the track =================
  /** the frame at s meters along: P, t forward, u up, r to the right */
  at(s, o = this.o0 ||= { p: new THREE.Vector3(), t: new THREE.Vector3(), u: new THREE.Vector3(), r: new THREE.Vector3() }) { const K = this.tr, N = K.N; let q = s / K.h; q = (q % N + N) % N; const i = q | 0, j = (i + 1) % N, f = q - i; const L = (v, a) => v.set(lerp(a[i][0], a[j][0], f), lerp(a[i][1], a[j][1], f), lerp(a[i][2], a[j][2], f)); L(o.p, K.P); L(o.t, K.T).normalize(); L(o.u, K.U).normalize(); o.r.crossVectors(o.t, o.u).normalize(); return o; }
  place() {
    this.cars.forEach((c, i) => { const f = this.at(this.s - 2.1 - i * GAP); T0.copy(f.r).negate(); c.matrix.makeBasis(T0, f.u, f.t).setPosition(f.p); c.matrixWorldNeedsUpdate = true; c.bar.rotation.x = lerp(-1.9, .1, this.bar); }); const u = this.rail.u; u.uAt.value = ((this.s % this.tr.L) + this.tr.L) % this.tr.L; u.uGo.value = clamp(this.v / 8, 0, 1);
  }
  /** a bit further on. slow: how long this frame was */
  roll(dt) {
    const K = this.tr, n = 4, d = dt / n; for (let i = 0; i < n; i++) { const a = (this.s - K.stop + K.L * 4) % K.L; if (this.gone && a > K.L - .12 || this.gone && a < 3 && this.far > 200) { this.s = K.stop; this.v = 0; return 1; } const m = this.at(this.s - 6), dy = m.t.y; this.v = pace(this.v, (this.s % K.L + K.L) % K.L, dy, d, K); const q = this.v * d; this.s += q; this.far += q; } return 0;
  }
  // ================= riding =================
  text() { return this.st === 'rest' ? `Ride the Cloud Rail, ${money(PRICE)}` : `Wait for the train, ${Math.max(1, Math.round(this.left()))} seconds`; }
  left() { const K = this.tr, a = (K.stop - this.s + K.L * 4) % K.L; return a / K.L * 62; }
  go(a) {
    const A = this.A, b = A.rec.b.rail || 0; if (this.st !== 'rest') { this.tw.ui.pop('It\'ll be back in a moment'); return; } const ride = () => { if (A.walk.pay(PRICE)) A.begin('rail', { R: this.R }); };
    A.ask('Cloud Rail', '云轨', b ? `Your best is ${b} points. "Same seat as last time?"` : 'Eleven hundred meters of track, twice round the tower, sixty-eight meters up, and one loop. "Hold on to your phone, or say goodbye to it."', [[`Take the front seat, ${money(PRICE)}`, ride], ['How does it work?', () => A.walk.say('Cloud Rail', '', this.how())], ['Not tonight']]);
  }
  how() { return [`Lights hang along the track. The ones beside it you get by leaning: ${this.key('the stick, left and right', 'the left stick', 'A and D')}.`, `The ones over your head you get with your arms up: ${this.key('hold Arms up', 'hold {2}', 'hold Space')}.`, `${this.key('Scream', '{0}', 'E')} is for screaming. Do it in the right places and the whole train joins in.`, 'Five in a row and everything counts double.']; }
  hint() { return this.key('Lean with the stick. Hold Arms up for the high ones', 'Lean with the left stick, hold {2} for arms up, {0} to scream', 'A and D to lean, hold Space for arms up, E to scream'); }
  labels() { return ['Arms up', 'Scream', 'Camera']; }
  begin(o) {
    const A = this.A, f = A.walk.foot; this.build(); this.crew(); this.R = o.R; this.g.visible = true; const m = A.body('rail0', { ...f.m.look, detail: 1 }, 1); this.me = m; m.scale.setScalar(1); if (m.parent !== this.cars[0]) this.cars[0].add(m); m.jv = Float32Array.from(posture('sit', .44, 1, .2)); put(m, m.jv); this.sit(m, 0); this.eye0 = A.cam.position.clone(); this.q0 = A.cam.quaternion.clone(); this.f0 = A.cam.fov; this.s = this.tr.stop; this.v = 0; this.far = 0; this.gone = 0; this.st = 'you'; this.lean = this.arms = 0; this.k = 0; this.shut = 0; this.rm = 1;
    this.G = { on: 1, phase: 'live', free: 1, P: [], stat: [[]], score: [0, 0], gym: 1, b: { x: 0, y: -9, z: 0 }, me: { m, x: 0, y: 0, z: 0 }, has: 0, pts: 0, n: 0, run: 0, best: 0, loud: 0, top: 0, step: (d, c) => this.play(d, c) }; this.lay(); A.rec.b.railn = (A.rec.b.railn || 0) + 1; return this.G;
  }
  /** hang the lights up. side: -1 left, 1 right, 0 overhead */
  lay() {
    const K = this.tr, L = [], add = (s, side, gold = 0) => { const f = this.at(s), p = f.p.clone().addScaledVector(f.r, -SEAT + side * .95).addScaledVector(f.u, side ? 1.42 : 2.3); T0.copy(f.r).negate(); M0.makeBasis(T0, f.u, f.t); L.push({ s, side, gold, p, q: new THREE.Quaternion().setFromRotationMatrix(M0), k: 1, got: 0 }); };
    let r = (this.A.rec.b.railn || 0) * 7 + 3; const rnd = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647; const easy = [-1, 1, -1, 0, 1, 0, -1, 1, 0, 1, -1, 0]; let i = 0; for (let s = K.hatch + 34; s < K.top - 16; s += 17) add(s, easy[i++ % 12]);
    let t = 0, was = 9; for (let s = K.top + 22; s < K.brake - 12; s += K.h) { t += K.h / max(6, K.V[Math.round(s / K.h) % K.N]); if (t < .86) continue; t = 0; let d; do d = Math.floor(rnd() * 3) - 1; while (d === was && rnd() < .7); was = d; const e = abs(s - K.apex) < 16; if (abs(s - K.apex) < 24 && !e) continue; add(s, e ? 0 : d, e || rnd() < .16 ? 1 : 0); } this.lights = L; this.G.all = L.length; const o = this.orb; o.count = L.length; L.forEach((l, i) => { o.setMatrixAt(i, M0.compose(l.p, l.q, T1.set(1, 1, 1))); o.setColorAt(i, this.tone(l)); }); o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; o.visible = true;
  }
  tone(l) { return (this.cc ||= new THREE.Color()).set(l.gold ? '#ffb020' : l.side === 0 ? '#ff4aa8' : l.side < 0 ? '#38c8ff' : '#4aff9a').multiplyScalar(1.5); }
  intro(dt) { const o = this.A.on; this.k = smooth(.1, 1.9, o.t); if (o.t > 2.1 && !this.shut) { this.shut = 1; knock(this.A.snd, 300, .4); } this.bar = damp(this.bar, o.t > 2 ? 1 : 0, 5, dt); if (o.t > 2.9 && !this.beep) { this.beep = 1; bell(this.A.snd, 660, .2); this.A.say(null, 'Auntie Shen: "Hands in till the light\'s green. ...It\'s green."', 2.4); } this.things(dt, o.G); if (o.t > 4.4) { o.st = 'play'; this.beep = 0; this.gone = 1; this.A.locked = 1; this.A.buzz(.7, .5, 500); this.whoosh(); this.yell(.3); } }
  whoosh() { this.A.snd.whoosh?.(); }
  play(dt, c) {
    const A = this.A, K = this.tr, G = this.G, s0 = this.s; if (A.on.st === 'end') { this.v = 0; return; } const end = this.roll(dt), a = this.s - 2.4, F = this.at(this.s - 2.1); G.top = max(G.top, this.v); if (c) { this.lean = damp(this.lean, c.x, 9, dt); this.arms = damp(this.arms, c.shoot ? 1 : 0, 11, dt); if (c.passP) this.scream(); if (c.stealP) { this.cam2 ^= 1; this.fresh = 1; } } else { this.lean = damp(this.lean, 0, 5, dt); this.arms = damp(this.arms, 0, 5, dt); }
    for (const l of this.lights) if (!l.got && a >= l.s) { const ok = l.side ? this.lean * l.side > .45 : this.arms > .55; l.got = ok ? 1 : 2; if (ok) { G.run++; G.best = max(G.best, G.run); const n = (l.gold ? 25 : 10) * (G.run >= 5 ? 2 : 1); G.pts += n; G.n++; const f = 523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][min(10, G.run - 1)] / 12); bell(A.snd, f, .13); if (l.gold) bell(A.snd, f * 1.5, .1, .06); A.buzz(.1, .4, 60); if (G.run === 5) A.say(null, 'Five in a row. Double points', 1.6); } else G.run = 0; }
    // the clack of the chain on the way up, and the picture they take on the way down
    if (this.far > K.hatch - K.stop + 6 && this.s < K.top - 3) { const q = Math.floor(this.s / 1.15); if (q !== this.ck) { this.ck = q; knock(A.snd, 210 + q % 2 * 50, .1); } } if (s0 < K.top - 40 && this.s >= K.top - 40) A.say(null, pick(['Somebody behind you: "I changed my mind."', 'Somebody behind you: "Is that the RIVER?"', 'Somebody behind you says a very short prayer.']), 2.6); if (s0 < K.top + 14 && this.s >= K.top + 14) { this.yell(1); this.whoosh(); } if (s0 < K.cam && this.s >= K.cam) { this.pic = { up: this.arms > .5, side: this.lean, loud: A.on.t - (this.sc || -9) < 1.6 }; this.flash = 1; A.snd.shutter?.(); knock(A.snd, 2600, .2); } if (s0 < K.apex - 34 && this.s >= K.apex - 34) this.yell(.8); this.zone = this.s > K.top + 8 && this.s < K.top + 95 ? 1 : abs(this.s - K.apex) < 50 ? 2 : this.s > K.apex + 200 && this.s < K.apex + 320 ? 3 : 0;
    const f = A.walk.foot, w = this.world0(F.p); f.x = w.x; f.z = w.z; f.y = max(.1, w.y); const far = F.p.x < 9.5 || F.p.x > 31 || F.p.y > 2; if (far && this.rm) { this.rm = 0; f.room = null; } else if (!far && !this.rm && this.far > 200) { this.rm = 1; f.room = this.R; }
    if (end) { this.gone = 0; this.shut = 0; A.end(); knock(A.snd, 260, .35); } 
  }
  world0(p) { return T3.copy(p).add(T2.set(...ORIGIN)); }
  scream() { const A = this.A, G = this.G, t = A.on.t; if (t - (this.sc ?? -9) < .9) return; this.sc = t; this.yell(.5, 1); if (this.zone && !(G.loud >> this.zone & 1)) { G.loud |= 1 << this.zone; G.pts += 40; A.say(null, 'The whole train screams with you. 40 points', 1.8); this.yell(1); for (const m of this.men) if (m) m.brave = 1; } }
  /** people who are frightened, and having a very good time */
  yell(v, mine) { const s = this.A.snd; if (!s.ok) return; const t = s.c.currentTime, n = mine ? 1 : 3 + (v * 3 | 0); for (let i = 0; i < n; i++) { const w = t + (mine ? 0 : random() * .5), f = mine ? 420 : 480 + random() * 520, d = .8 + random() * .9, o = s.osc('sawtooth', f, w, d, .05 * v * (mine ? 2.4 : 1), s.pn ? s.pn(mine ? 0 : random() * 1.6 - .8, s.sfx) : s.sfx, { a: .06, d, s: .75, r: .35, cut: 2600, cutEnd: 1300, q: 3 }); if (o?.frequency) { o.frequency.setValueAtTime(f, w); o.frequency.linearRampToValueAtTime(f * 1.5, w + .18); o.frequency.linearRampToValueAtTime(f * .8, w + d); } } }
  board() { const G = this.G; return ['Points', G.pts, `${Math.round(this.v * 3.6)} km/h`, G.run >= 5 ? `${G.run} in a row, double` : `${G.n} of ${G.all} lights`, this.A.rec.b.rail || 0, 'Best']; }
  things(dt, G) {
    this.place(); this.hum(dt, 1); this.people(dt); const m = this.me, v = m.jv, u = this.arms, L = this.lean; if (this.A.on.st !== 'in') this.bar = damp(this.bar, this.A.on.st === 'end' ? 0 : 1, 5, dt); this.raise(v, u, .2, dt); put(m, v); m.rotation.z = L * .3; m.position.x = SEAT - L * .16;
    const o = this.orb; let ch = 0; this.lights.forEach((l, i) => { const d = l.s - this.s; if (l.got && l.k > 0) { l.k = max(0, l.k - dt * (l.got === 1 ? 3.2 : 1.6)); ch = 1; const e = l.got === 1 ? 1 + (1 - l.k) * 2.4 : 1; o.setMatrixAt(i, M0.compose(l.p, l.q, T1.setScalar(l.k > .02 ? e : 0))); o.setColorAt(i, this.tone(l).multiplyScalar(l.k * (l.got === 1 ? 2 : .4))); } else if (!l.got && d < 90 && d > -1) { const k = (1 + .1 * sin(this.t * 7 + i)) * (1 + clamp(d - 6, 0, 60) * .022); /* far ones are drawn bigger, so that you see them coming */ o.setMatrixAt(i, M0.compose(l.p, l.q, T1.setScalar(k))); ch = 1; } }); this.t += dt; if (ch) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; }
  }
  /** arms in the air, or on the bar */
  raise(v, u, f, dt) { const k = this.t * 9 + f * 20, w = u * .12; v[0] = lerp(-.95, -2.75 + sin(k) * w, u); v[4] = lerp(-.95, -2.75 + cos(k * 1.1) * w, u); v[1] = lerp(-.55, -.18, u); v[5] = lerp(-.55, -.18, u); v[2] = lerp(-.05, .3, u); v[6] = lerp(-.05, .3, u); }
  people(dt) { const f = this.at(this.s - 6), go = this.v > 12 && f.t.y < .1; this.men.forEach((m, i) => { if (!m) return; m.up = damp(m.up, go && m.brave > .45 ? 1 : this.st === 'rest' ? .12 : 0, 4, dt); this.raise(m.jv, m.up, m.brave); put(m, m.jv); m.rotation.z = sin(this.t * 3 + i) * .02; }); }
  /** wheels and wind. k: how loud it can be */
  hum(dt, k) { const s = this.A.snd; if (!s.ok) return; if (!this.nd) { const c = s.c, mk = (type, f, q) => { const o = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); o.buffer = s.nb; o.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; o.connect(b); b.connect(g); g.connect(s.sfx); o.start(0, random()); return [g.gain, b.frequency]; }; this.nd = [mk('lowpass', 180, 2), mk('bandpass', 700, .6)]; } const t = s.c.currentTime, v = clamp(this.v / 34, 0, 1.1); this.nd[0][0].setTargetAtTime(k * v * .5, t, .08); this.nd[0][1].setTargetAtTime(120 + v * 260, t, .1); this.nd[1][0].setTargetAtTime(k * v * v * .4, t, .1); this.nd[1][1].setTargetAtTime(400 + v * 1100, t, .1); }
  // ================= the camera =================
  film(cam, dt) {
    const A = this.A, o = A.on, chase = this.cam2 && o.st !== 'in', f = this.at(this.s - 2.0), L = this.lean, tall = cam.aspect < 1; this.me.visible = true; if (chase) { const b = this.at(this.s - 15, this.o1 ||= { p: V(0, 0, 0), t: V(0, 0, 0), u: V(0, 0, 0), r: V(0, 0, 0) }); T0.copy(b.p).addScaledVector(b.u, 3.2).addScaledVector(b.r, 1.1); T1.copy(f.p).addScaledVector(f.u, 1.3); T2.copy(b.u).lerp(f.u, .5).normalize(); }
    else { const b = this.at(this.s + 7, this.o1 ||= { p: V(0, 0, 0), t: V(0, 0, 0), u: V(0, 0, 0), r: V(0, 0, 0) }); T0.copy(f.p).addScaledVector(f.u, 1.5 - abs(L) * .06).addScaledVector(f.r, -SEAT + L * .42).addScaledVector(f.t, .2); T1.copy(f.t).lerp(b.t, .55).addScaledVector(f.u, -.05).normalize().add(T0); T2.copy(f.u).addScaledVector(f.r, L * .16).normalize(); const j = clamp(this.v / 34, 0, 1) * .006; T0.x += sin(this.t * 71) * j; T0.y += cos(this.t * 83) * j; }
    M0.lookAt(T0, T1, T2); Q0.setFromRotationMatrix(M0); if (this.fresh || o.t < .1) { this.q.copy(Q0); this.fresh = 0; } else this.q.slerp(Q0, 1 - Math.exp(-dt * (chase ? 9 : 16))); T0.add(T2.set(...ORIGIN)); let fov = (tall ? 82 : 66) + clamp(this.v / 34, 0, 1) * (A.opt?.calm ? 4 : 16); if (o.st === 'in' && this.k < 1) { T0.lerpVectors(this.eye0, T0.clone(), this.k); Q0.copy(this.q0).slerp(this.q, this.k); fov = lerp(this.f0, fov, this.k); } else Q0.copy(this.q); if (o.st === 'end') { const e = smooth(.4, 2.4, o.e); fov = lerp(fov, 60, e); }
    cam.position.copy(T0); cam.quaternion.copy(Q0); cam.up.set(0, 1, 0); if (abs(cam.fov - fov) > .05) { cam.fov = damp(cam.fov, fov, 6, dt); cam.updateProjectionMatrix(); } A.eye.copy(T0); A.look.copy(T0); if (this.flash > 0) { this.flash -= dt * 3; const e = this.fl ||= (() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;background:#fff;pointer-events:none;z-index:4;opacity:0'; document.body.append(d); return d; })(); e.style.opacity = max(0, this.flash) * .8; }
  }
  view() { return [V(0, 2, 0), V(0, 2, 1), 60]; }
  won(G) { return G.n >= G.all * .5; }
  told(o) {
    const G = o.G, r = this.A.rec, old = r.b.rail || 0, w = this.A.walk, all = G.n === G.all, p = this.pic; if (all) this.tw.record?.()?.add?.('rail', 1); o.prize = all ? 600 : G.n >= G.all * .75 ? PRICE : 0; if (G.pts > old) r.b.rail = G.pts; w.jobs.quests?.played?.('rail', G.pts); w.did('Cloud Rail'); if (all) w.did('every light on the Cloud Rail');
    const pic = p ? ` They took your picture on the way down: ${p.up ? 'both arms in the air' : abs(p.side) > .5 ? 'leaning out as if somebody had called you' : 'both hands on the bar'}, ${p.loud ? 'mouth wide open' : p.up ? 'hair straight up' : 'eyes shut'}.` : '';
    return `${G.pts} points, ${G.n} of ${G.all} lights, and ${Math.round(G.top * 3.6)} kilometers an hour at the bottom.${G.pts > old && old ? ` Your old best was ${old}.` : ''}${pic}${all ? ' Auntie Shen comes out from behind the desk to look at you.' : o.prize ? ' "Three out of four? That one\'s on the house," says Auntie Shen.' : ''}`;
  }
  leave() { this.gauge(null); this.me.visible = false; this.orb.visible = false; this.st = 'rest'; this.wait = 16; this.v = 0; this.s = this.tr.stop; this.gone = 0; const [x, z] = this.A.inner.world(this.R, 4.75, -15); this.A.cam.up.set(0, 1, 0); return [x, z, this.R.yaw + PI / 2, this.R]; }
  // ================= without you =================
  /** it goes round with other people in it, as long as you're somewhere you could see it */
  ambient(dt) {
    if (this.A.on?.v === this) return; const c = this.A.cam.position, d = hyp(c.x - ORIGIN[0], c.z - ORIGIN[2]), near = d < 560; if (!near) { if (this.g.visible) { this.g.visible = false; if (this.st === 'go') { this.st = 'rest'; this.s = this.tr.stop; this.v = 0; this.wait = 5; } this.rail.u.uGo.value = 0; this.hum(dt, 0); } return; } this.build(); this.g.visible = true; this.t += dt; if (this.orb.visible) this.orb.visible = false;
    const f = this.A.walk.foot, hall = f.room === this.R, w = this.world0(this.at(this.s - 5).p), e = hyp(w.x - c.x, w.y - c.y, w.z - c.z), see = e < 170; if (see) { this.crew(); } if (this.men) for (const m of this.men) if (m) m.visible = see;
    if (this.st === 'rest') { this.bar = damp(this.bar, this.wait < 3 ? 1 : 0, 4, dt); const busy = hall && hyp(f.x - this.stand()[0], f.z - this.stand()[1]) < 4.5 || this.S().mode !== 'ride'; if (busy) this.wait = max(this.wait, 5); this.wait -= dt; if (this.wait < 0) { this.st = 'go'; this.gone = 1; this.far = 0; this.v = 0; if (e < 40) { this.whoosh(); this.yell(.25); } } }
    else if (this.st === 'go') { const a = this.s; if (this.roll(dt)) { this.st = 'rest'; this.wait = 24; this.gone = 0; } else for (const q of [this.tr.top + 14, this.tr.apex - 34, this.tr.apex + 210]) if (a < q && this.s >= q && e < 220) this.yell(clamp(26 / e, .04, .7)); }
    this.place(); if (see) this.people(dt); this.hum(dt, clamp(1 - e / 90, 0, 1) ** 2 * (f.room ? .3 : 1));
  }
  S() { return this.A.S; }
  stand() { return this.sp ||= this.A.inner.world(this.R, 4.6, -15); }
}

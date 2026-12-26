// Pitch-pot: throwing arrows into a bronze pot, the way people at dinner have done it for two thousand years. Hold to put strength in it, let go when it's right.
// Three rounds of four each, the pot goes back every time, and whoever loses a round drinks a cup, which doesn't help their aim. Measured in the room's own space.
import { THREE, GB, col, clamp, lerp, smooth, damp } from './core.js';
import { SHINY } from './kit.js';
import { act } from './acts.js';
import { person } from './models.js';
import { hand } from './pose.js';
import { Hall, stuff, V, pick, PI, put, grab, ease, knock, bell } from './hallkit.js';
import { urn, arrow } from './rooms_garden.js';
import { LANE } from './gardenplan.js';

const { sin, cos, abs, sign, min, max, hypot: hyp, random } = Math, S = 1.3, MY = .75 * S, RM = .076 * S, EZ = .13 * S, EY = .68 * S, ER = .044 * S, G0 = 9.8, LEN = .84, TH = 56 * PI / 180;
/** who you throw against: name, how good (how far off, sideways and along), how often they go for an ear, what they look like, what they say */
export const RIVALS = [
  ['Dai, who came in out of the rain', [.09, .15], 0, { shirt: '#5a7ac8', hair: '#17141a' }, ['I only came in because of the weather. ...Is it meant to be this heavy?', 'Did that count? It should count.', 'I\'m not even sure what I did there.'], 300],
  ['Miss Qiu, second year of medicine', [.065, .105], .08, { f: 1, long: 1, shirt: '#e8e4da', hair: '#2a1c14' }, ['I have an exam at eight. This is studying. It\'s hand-eye coordination.', 'Angle\'s fine. Force is wrong.', 'I\'ll tell you which muscle that was, if you like.'], 500],
  ['Old Geng, who\'s better after two', [.09, .118], .1, { shirt: '#6a5a4a', hair: '#cfcac2', wear: 'jacket' }, ['I\'m no good sober. Ask my wife. Ask both of them.', 'Here it comes. Here comes the good part of the evening.', 'You hear that? The pot\'s calling me by my name.'], 800],
  ['Teacher Lan, who writes the signs', [.04, .06], .5, { f: 1, bun: 1, shirt: '#2f5a5a', hair: '#4a4448' }, ['It\'s one stroke. You don\'t draw it, you let it out.', 'The mouth is for beginners. Look at the ears.', 'Don\'t look at the arrow. Look at the place where it already is.'], 1200],
  ['Mr. Bian himself', [.03, .044], .3, { shirt: '#2f4a8a', hair: '#8d8784', glasses: 1, wear: 'jacket' }, ['Thirty-one years of paper balls. Go on. After you.', 'I\'m not even warmed up, and I\'m sixty-six.', 'It\'s in when you let go. Did I tell you that? I tell everybody that.'], 2000],
];
const v0 = V(0, 0, 0), HALF = [.078, .066, .056];

export class Go {
  constructor(on, riv, solo) { Object.assign(this, { on, riv, solo, phase: 'live', free: 1, P: [], stat: [[]], score: [0, 0], gym: 1, st: 'aim', t: 0, round: 0, n: [0, 0], who: 0, run: [0, 0], cups: [0, 0], won: [0, 0], rs: [0, 0], d: LANE.d[0], pow: 0, z: 0, b: { x: 0, y: 1, z: 0 }, me: { x: 0, y: 0, z: 0, sta: 1 }, has: 0, T: 0, A: [], best: 0 }); }
  /** how much a hand moves about by itself */
  sway(i) { const c = this.cups[i], a = .035 + .012 * this.round + .034 * c; return a * (sin(this.T * 1.55 + i * 2) + .55 * sin(this.T * 2.7 + 1.1 + i)); }
  get zone() { const k = .5 + (this.d - LANE.d[0]) * .1; return [k - HALF[this.round], k + HALF[this.round]]; }
  get aim() { return this.z + this.sway(0); }
  step(dt, c) {
    if (this.phase !== 'live') return; this.t += dt; this.T += dt; c ||= {}; this.d = damp(this.d, LANE.d[this.round], 3.2, dt);
    if (this.st === 'aim') { this.z = clamp(this.z - (c.x || 0) * dt * .3, -.34, .34); if (c.shootP && this.t > .15) { this.st = 'pull'; this.t = 0; this.pow = 0; this.on('pull', 0); } return; }
    if (this.st === 'pull') { this.z = clamp(this.z - (c.x || 0) * dt * .22, -.34, .34); const u = this.t / 1.25; this.pow = u < 1 ? u : max(0, 2 - u); if (!c.shoot || u >= 2) { const [a, b] = this.zone, m = (a + b) / 2, h = (b - a) / 2, e = (this.pow - m) / h, off = abs(e) <= 1 ? e * .085 : sign(e) * (.085 + (abs(e) - 1) * .3); if (this.pow < .06) { this.st = 'aim'; this.t = 0; return; } this.loose(0, off, this.aim); } return; }
    if (this.st === 'wind') { if (c.shootP) this.t = max(this.t, .95); if (this.t > 1.35) { const [, [sz, sx], ear] = this.riv, k = this.riv === RIVALS[2] ? [1.35, .72, .42][this.cups[1]] ?? .4 : 1 + this.cups[1] * .3, g = () => (random() + random() + random() - 1.5) * 2; this.loose(1, g() * sx * k, (random() < ear ? sign(random() - .5) * EZ : 0) + g() * sz * k * (1 + this.round * .12)); } return; }
    if (this.st === 'fly') { if (this.res && this.t > (this.who && !this.solo ? .9 : 1.15)) this.next(); return; }
    if (this.st === 'round') { if (this.t > 1.2 && (this.t > 3.4 || c.shootP)) { this.round++; if (this.round > 2) { this.st = 'done'; this.t = 0; } else { this.n = [0, 0]; this.rs = [0, 0]; this.run = [0, 0]; this.who = this.lost ?? 0; this.st = this.who ? 'wind' : 'aim'; this.t = this.who ? -1.2 : 0; this.on('move'); } } return; }
    if (this.st === 'done' && this.t > .5) { this.phase = 'over'; this.on('over'); }
  }
  /** off along the lane and sideways from the middle of the pot */
  loose(i, off, z) { this.st = 'fly'; this.t = 0; this.res = null; this.on('loose', { i, off, z }); }
  /** the arrow has settled what it's going to do. k: in, ear, or out */
  land(k) {
    const i = this.who, n = this.n[i]; let p = k === 'in' ? 2 : k === 'ear' ? 4 : 0, w = ''; if (p) { if (!n) { p++; w = 'First arrow'; } if (this.run[i]) { p += this.run[i]; w = `${this.run[i] + 1} in a row`; } this.run[i]++; } else this.run[i] = 0; this.score[i] += p; this.rs[i] += p; this.res = k; if (!i) this.best = max(this.best, this.run[0]); this.t = 0; this.on('land', { i, k, p, w });
  }
  next() {
    const i = this.who; this.n[i]++; this.st = 'aim'; this.t = 0; const o = this.solo ? 0 : 1 - i; if (this.n[o] < 4) this.who = o; else if (this.n[i] >= 4) { if (this.solo) this.lost = null; else { this.lost = this.rs[0] === this.rs[1] ? null : this.rs[0] < this.rs[1] ? 0 : 1; if (this.lost !== null) { this.won[1 - this.lost]++; if (this.round < 2) this.cups[this.lost]++; } } this.st = 'round'; this.on('round', this.lost); return; }
    if (this.who) this.st = 'wind'; this.on('turn', this.who);
  }
}

export class Pots extends Hall {
  constructor(A) { super(A, 'pot'); this.title = 'Pitch-pot'; this.bye = 'Put the arrows back'; this.again = 'Again'; this.name = 'pitch-pot'; this.inT = 1.7; this.air = []; this.lk = V(0, 0, 0); this.tv = 0; }
  rank() { return min(5, this.A.rec.w.pot || 0); }
  ask(R) {
    const A = this.A, n = this.rank(), W = 'Mr. Bian', L = []; if (n < 5) { const q = RIVALS[n]; L.push([`Play ${q[0].split(',')[0]}, ${A.cash(q[5])} if you win`, () => A.start('pot', { R, i: n })]); } if (n) L.push(['Play somebody you\'ve beaten', () => A.ask(W, '边老师', 'Who do you want to embarrass?', [...RIVALS.slice(0, n).map((q, i) => [q[0], () => A.start('pot', { R, i, old: 1 })]), ['Nobody. Never mind']])]);
    L.push(['Let me just throw a few', () => A.start('pot', { R, solo: 1 })], ['How do I do it?', () => this.rules()], ['Not now']);
    A.ask(W, '边老师', !A.rec.b.potn ? 'You\'ve got a good arm? Forget it. You\'ve got a bad arm? Forget that too. Twelve arrows, one pot, and the pot goes back every round. Whoever loses a round drinks a cup.' : n > 4 ? 'You beat me in my own hall. I went home and told my wife, and she laughed until she had to sit down. Throw as much as you like.' : `${pick(['You\'re back. Good. Roll your shoulder first.', 'I kept your arrows for you. They\'re the ones that don\'t fly straight.', 'Show me what you remember.'])} ${RIVALS[n][0]}'s here tonight.`, L);
  }
  how() { return [this.key('Push the stick left or right to move your aim. Your hand never stays quite still, so wait for it.', 'Move the left stick to aim. Your hand never stays quite still, so wait for it.', 'A and D move your aim. Your hand never stays quite still, so wait for it.'), this.key('Hold Throw, and let go when the bar is in the green part. The middle of the green is the middle of the pot.', 'Hold {2}, and let go when the bar is in the green part. The middle of the green is the middle of the pot.', 'Hold Space, and let go when the bar is in the green part. The middle of the green is the middle of the pot.'), 'In the pot is two points. Through one of the little rings on the sides is four. There\'s one more for getting your first arrow in, and one more for every one in a row.', 'The pot goes back every round. Whoever loses a round drinks a cup of wine, and it shows.']; }
  hint() { return this.key('Hold Throw, let go in the green', 'Hold {2}, let go in the green', 'A and D to aim. Hold Space, let go in the green'); }
  build() {
    if (this.built) return; this.built = 1; const g = this.g, C = stuff(this.R.built), b = new GB(); urn(b, 0, 0, 0, S, '#8f6428', .03); b.cyl(0, .001, .018, 0, .32, .3, 30, col('#1a2238'), 0, [SHINY, 0]); this.pot = new THREE.Group(); const m = new THREE.Mesh(b.build(), C); m.rotation.y = PI / 2; this.pot.add(m); const e = new GB(); e.geo(new THREE.TorusGeometry(.31, .009, 5, 40), new THREE.Matrix4().makeRotationX(PI / 2).setPosition(0, .021, 0), col('#6ad8ff'), 2.6); this.pot.add(new THREE.Mesh(e.build(), C)); g.add(this.pot);
    this.arr = [0, 1].map(i => { const q = new GB(); arrow(q, [0, 0, LEN / 2], [0, 0, -LEN / 2], i ? '#ff6a3a' : '#4ab4ff'); return q.build(); }); this.pool2 = []; const r = this.mark = new THREE.Mesh(new THREE.TorusGeometry(.05, .008, 6, 34), new THREE.MeshBasicMaterial({ color: '#fff1a0', transparent: true, depthTest: false })); r.renderOrder = 5; r.rotation.y = PI / 2; g.add(r); const l = this.line = new THREE.Mesh(new THREE.PlaneGeometry(1, .012), new THREE.MeshBasicMaterial({ color: '#fff1a0', transparent: true, opacity: .4, depthWrite: false })); l.rotation.x = -PI / 2; g.add(l);
  }
  mesh(i) { let m = this.pool2.find(q => !q.visible && !q.held && q.i === i); if (!m) { m = new THREE.Mesh(this.arr[i], stuff(this.R.built)); m.i = i; this.pool2.push(m); this.g.add(m); } m.visible = true; return m; }
  begin(o) {
    const R = o.R; this.at(R); this.build(); for (const m of [...this.pot.children, ...this.pool2]) m.material = stuff(R.built); for (const m of this.pool2) m.visible = false; this.air = []; const riv = RIVALS[o.i ?? 0], m = this.stand(this.mine(), LANE.x + .3, LANE.z - .42, -PI / 2); this.him = null; if (!o.solo) this.him = this.stand(this.one('riv', riv[3]), LANE.x + .3, LANE.z + .42, -PI / 2);
    this.wake(R, F => F.x > 12 && hyp(F.x - LANE.x - .8, F.z - LANE.z) > 1.1); const G = this.G = new Go((k, d) => this.A.event(k, d), riv, o.solo); G.me.m = m; this.o1 = o; this.hold ||= [0, 1].map(i => { const m = this.mesh(i); m.held = 1; return m; }); this.hold[1].visible = !!this.him; this.pt = [0, 0]; this.A.rec.b.potn = (this.A.rec.b.potn || 0) + 1; this.kv = 0; this.tilt = 0; this.tv = 0; return G;
  }
  board(o) { const G = o.G, l = G.who ? G.n[1] : G.n[0]; return ['You', G.score[0], G.st === 'round' || G.st === 'done' ? G.solo ? 'Round over' : G.lost === null ? 'A tie. Nobody drinks' : G.round > 1 ? '' : G.lost ? 'They drink' : 'You drink' : G.who ? `${this.nm(G)} throws` : 'Your throw', `Round ${min(3, G.round + 1)} of 3, arrow ${min(4, l + 1)} of 4`, G.solo ? this.A.rec.b.pot || 0 : G.score[1], G.solo ? 'Best' : this.nm(G)]; }
  nm(G) { const n = G.riv[0].split(',')[0]; return n === 'Mr. Bian himself' ? 'Mr. Bian' : n; }
  labels() { return [this.G.who || this.G.st === 'fly' ? null : 'Throw', null, null]; }
  /** one arrow through the air. The point leads. P is where the point is */
  shoot(m, from, off, z, i) {
    const x1 = LANE.x - this.G.d - off, z1 = LANE.z + z, D = hyp(x1 - from.x, z1 - from.z), h = MY + .02 - from.y, v2 = G0 * D * D / (2 * cos(TH) ** 2 * (D * Math.tan(TH) - h)), v = Math.sqrt(max(4, v2)), vh = v * cos(TH); this.air.push({ m, i, st: 'fly', p: from.clone(), v: V((x1 - from.x) / D * vh, v * sin(TH), (z1 - from.z) / D * vh), d: V(0, 0, 0), t: 0 });
  }
  fly(a, dt) {
    const amb = a.pz !== undefined, px = amb ? a.px : LANE.x - this.G.d, pz = amb ? a.pz : LANE.z, S0 = this.A.snd, m = a.m, p = a.p; a.t += dt;
    if (a.st === 'fly') {
      const y0 = p.y, at = y => { const u = clamp((y0 - y) / max(1e-5, y0 - p.y), 0, 1); return [lerp(x0, p.x, u) - px, lerp(z0, p.z, u) - pz]; }, x0 = p.x, z0 = p.z; p.addScaledVector(a.v, dt); a.v.y -= G0 * dt; a.d.copy(a.v).normalize(); let [dx, dz] = [p.x - px, p.z - pz], r = hyp(dx, dz), k = null;
      if (y0 > MY && p.y <= MY) { [dx, dz] = at(MY); r = hyp(dx, dz); if (r < RM * .9) k = 'in'; else if (r < RM * 1.28) k = 'rim'; } if (!k && y0 > EY && p.y <= EY) { [dx, dz] = at(EY); r = hyp(dx, dz); for (const s of [-1, 1]) { const e = hyp(dx, dz - s * EZ); if (e < ER) { k = 'ear'; a.e = s; } else if (e < ER * 1.6 && r > RM) k = 'rim'; } } if (!k && p.y < MY && r < (p.y < .4 * S ? .2 : .075) * S && p.y > .03) k = 'wall';
      if (k === 'in' || k === 'ear') { a.st = k; a.t = 0; a.d0 = a.d.clone(); a.p0 = p.clone(); const w = random() * 6.28, q = k === 'ear' ? .05 : .05 + random() * .07; a.d1 = V(cos(w) * q, -1, sin(w) * q).normalize(); a.p1 = k === 'ear' ? V(px, EY - .34, pz + a.e * EZ) : V(px - a.d1.x * .2, .42 * S, pz - a.d1.z * .2); a.wb = .16; if (!amb) this.tv += .5; knock(S0, k === 'ear' ? 1500 : 620, .3); bell(S0, k === 'ear' ? 1240 : 520, .11, .02, 1.6); if (!amb) { this.A.buzz(.3, .5, 90); this.G.land(k); } }
      else if (k === 'rim') { const n = V(dx, 0, dz).normalize(), good = r < RM * 1.06 && random() < .75; knock(S0, 1900, .24); bell(S0, 880, .07, 0, .7); if (!amb) this.tv += .3 * sign(dx || 1); if (good) { a.v.set(-n.x * r * 2.6, 1.35, -n.z * r * 2.6); a.p.y = MY + .01; p.x += -n.x * .004; a.rim = 1; } else { a.st = 'drop'; a.v.set(n.x * .7 + a.v.x * .25, 1.1, n.z * .9 + a.v.z * .2); this.tumble(a); } }
      else if (k === 'wall') { knock(S0, 420, .32); if (!amb) this.tv += .8; a.st = 'drop'; a.v.set(.8 + random() * .4, .5, (random() - .5) * .9); this.tumble(a); }
      else if (p.y < .012 || p.x < LANE.x0 - .15) { a.st = 'drop'; if (p.x < LANE.x0 - .15) a.v.multiplyScalar(.3).setX(.7); this.tumble(a); knock(S0, 760, .2); }
      if (a.st === 'fly') { m.position.copy(p).addScaledVector(a.d, -LEN / 2); m.lookAt(this.lk.copy(m.position).add(a.d).applyMatrix4(this.g.matrixWorld)); }
    } else if (a.st === 'in' || a.st === 'ear') { const u = smooth(0, .24, a.t), w = a.wb * Math.exp(-a.t * 6) * sin(a.t * 34); a.p.lerpVectors(a.p0, a.p1, u); const px2 = px - (a.px0 ??= px); a.d.lerpVectors(a.d0, a.d1, u); a.d.x += w * u; a.d.normalize(); m.position.copy(a.p).addScaledVector(a.d, -LEN / 2); m.position.x += px2; m.lookAt(this.lk.copy(m.position).add(a.d).applyMatrix4(this.g.matrixWorld)); }
    else if (a.st === 'drop') {
      a.c.addScaledVector(a.v, dt); a.v.y -= G0 * dt; a.f += a.w * dt; const l = a.c.y - abs(sin(a.f)) * LEN / 2; if (l < .012) { a.c.y += .012 - l; if (a.v.y < -.5) { knock(S0, 700 + random() * 500, min(.2, -a.v.y * .07)); a.w = -sign(sin(a.f) * cos(a.f) || 1) * (2 + abs(a.v.y) * 1.6) * sign(1); a.v.y *= -.3; } else { a.v.y = 0; const q = Math.round(a.f / PI) * PI; a.w = damp(a.w, (q - a.f) * 9, 12, dt); } a.v.x *= Math.exp(-dt * 4); a.v.z *= Math.exp(-dt * 4); if (!amb && this.G.res === null && a.i === this.G.who) this.G.land('out'); }
      if (a.go) { a.c.y -= dt * .25; if (a.c.y < -.1) { m.visible = false; a.dead = 1; } } a.d.set(cos(a.y) * cos(a.f), -sin(a.f), sin(a.y) * cos(a.f)); m.position.copy(a.c); m.lookAt(this.lk.copy(a.c).add(a.d).applyMatrix4(this.g.matrixWorld)); a.y += a.sp * dt; a.sp *= Math.exp(-dt * 2);
    }
  }
  tumble(a) { a.c = a.p.clone().addScaledVector(a.d, -LEN / 2); a.f = Math.asin(clamp(-a.d.y, -1, 1)); a.y = Math.atan2(a.d.z, a.d.x); a.w = (random() - .3) * 5; a.sp = (random() - .5) * 3; }
  /** hand to the shoulder, back, and out */
  arm(m, k, dt) {
    const v = m.jv, T = { 0: [-.12, -1.75, -2.15, -1.5][k], 1: [-.18, -1.5, -2.05, -.12][k], 2: [.02, .08, .12, 0][k], 3: [0, .02, -.08, .12][k], 4: [-.05, -.35, -.62, .1][k], 5: [-.2, -.5, -.3, -.3][k], 6: .03, 7: [.05, 0, -.04, .08][k], 13: [0, .12, .34, -.18][k], 8: [0, -.05, .08, -.16][k], 9: [0, .1, .06, .14][k], 10: [0, .04, -.12, .1][k], 11: [0, .06, .14, .06][k] }; ease(m, T, k === 3 ? 22 : 8, dt); put(m, v);
  }
  things(dt, G) {
    this.t += dt; const px = LANE.x - G.d; this.tv += -this.tilt * 90 * dt; this.tv *= Math.exp(-dt * 3.5); this.tilt += this.tv * dt; this.pot.position.set(px, 0, LANE.z); this.pot.rotation.z = clamp(this.tilt * .5, -.05, .05); for (const a of this.air) this.fly(a, dt); this.air = this.air.filter(a => !a.dead);
    for (const i of [0, 1]) {
      const m = i ? this.him : this.me; if (!m) continue; this.pt[i] = max(0, this.pt[i] - dt); const mine = G.who === i && !['round', 'done'].includes(G.st), dr = this.dr?.[i] > 0; if (dr) this.dr[i] -= dt; const k = dr ? -1 : this.pt[i] > 0 ? 3 : !mine || G.st === 'fly' ? 0 : i ? G.t > .75 ? 2 : 1 : G.st === 'pull' ? 2 : 1; if (k >= 0) this.arm(m, k, dt); const h = this.hold[i]; h.visible = k >= 0 && k < 3 && (mine && G.st !== 'fly'); if (h.visible) { const c = hand(m.jv, 0), s = m.scale.y, a = m.rotation.y, x = c[0] * s, z = c[2] * s; h.position.set(m.position.x + cos(a) * x + sin(a) * z, c[1] * s + .02, m.position.z - sin(a) * x + cos(a) * z); const z1 = i ? 0 : G.aim, u = k === 2 ? .32 : .12, L = V(-1, u, (LANE.z + z1 - h.position.z) / G.d).normalize(); h.position.addScaledVector(L, .12); this.L0 ||= [V(0, 0, 0), V(0, 0, 0)]; this.L0[i].copy(h.position).addScaledVector(L, LEN / 2); h.lookAt(this.lk.copy(h.position).add(L).applyMatrix4(this.g.matrixWorld)); }
      m.rotation.y = damp(m.rotation.y, G.st === 'round' && this.him ? i ? PI : 0 : -PI / 2, 5, dt);
    }
    const me = !G.who && (G.st === 'aim' || G.st === 'pull'); this.mark.visible = this.line.visible = me; if (me) { const z = LANE.z + G.aim, on = abs(G.aim) < RM * .9, e = abs(abs(G.aim) - EZ) < ER; this.mark.position.set(px, (e ? EY : MY) + .1, z); this.mark.material.color.set(e ? '#ffb03a' : on ? '#7dff9a' : '#fff1a0'); this.line.scale.x = G.d - .5; this.line.position.set(LANE.x - (G.d - .5) / 2, .02, LANE.z + G.aim * .5 - .02); this.line.rotation.z = -Math.atan2(-G.aim, G.d - .5) * 1; }
    if (me && G.st === 'pull') this.gauge(G.pow, ...G.zone, G.pow > G.zone[0] && G.pow < G.zone[1]); else if (me) this.gauge(0, ...G.zone); else this.gauge(null); this.kv = damp(this.kv, G.st === 'fly' ? 1 : 0, G.st === 'fly' ? 3 : 4, dt);
  }
  view(o, up) {
    const G = o.G, px = LANE.x - G.d, z = LANE.z; if (o.st === 'in') { const u = smooth(0, 1.6, o.t); return [V(lerp(px - .6, LANE.x + 2.95, u), lerp(.9, 2.02, u), z + lerp(1.0, 0, u)), V(lerp(px, px + 1, u), .8, z), up ? 70 : 42]; } if (G.st === 'round' && this.him || o.st === 'end') return [V(LANE.x - 1.75, 1.62, z - .1 + sin(this.t * .25) * .15), V(LANE.x + .35, 1.18, z), up ? 72 : 46];
    const k = this.kv, a = V(LANE.x + 2.95, 2.02, z), b = V(px + 1.75, 1.62, z); a.lerp(b, k * .92); a.y += sin(PI * min(1, k * 1.25)) * .62; a.z += .6 * k * k * k; return [a, V(px + .15 * (1 - k), lerp(.98, .72, k), z), (up ? 58 : 28 - (G.d - 3.2) * 2) + k * (up ? 0 : 9)];
  }
  event(k, d) {
    const A = this.A, s = A.snd, t = s.ok ? s.c.currentTime : 0, G = this.G;
    switch (k) {
      case 'pull': if (s.ok) s.noise(t, .3, .05, 'bandpass', 700, 1, s.sfx); return;
      case 'loose': { const h = this.mesh(d.i), from = this.L0[d.i].clone(); this.pt[d.i] = .55; this.shoot(h, from, d.off, d.z, d.i); if (s.ok) s.noise(t, .2, .16, 'bandpass', 1300, .9, s.sfx); return; }
      case 'land': { const w = d.i ? this.him : null, ear = d.k === 'ear', n = d.i ? this.nm(G) : 'You'; if (d.k !== 'out') { A.say(null, `${ear ? 'Through the ear!' : 'In the pot.'} ${d.p} points${d.w ? `. ${d.w}` : ''}`, 1.9); for (const q of this.L || []) if (random() < (ear ? .9 : .45)) act(q, 'cheer', { wait: random() * .3 }); if (d.p > 3 && s.ok) [659, 784, 988].forEach((f, i) => s.note(f, .12, i * .07, 'triangle', .3)); if (ear || G.run[d.i] > 2) this.shout(pick(['Through the EAR!', 'Did you see that? Did anybody see that?', 'Again! Do it again!', 'Look at that. Look at it stand there.']), pick(this.L || [])); } else { A.say(null, 'Out', 1.2); if (random() < .3) this.shout(pick(['Ooh. So close.', 'That was a good arrow. It was a bad throw.', 'The floor\'s doing well tonight.']), pick(this.L || [])); } if (w && random() < .4) this.shout(pick(G.riv[4]), w); return; }
      case 'round': { const l = d; if (G.solo) { for (const a of this.air) a.go = 1; return; } this.dr = [0, 0]; for (const i of [0, 1]) { const m = i ? this.him : this.me; if (l === i && G.round < 2) { this.dr[i] = 3; act(m, 'drink', { wait: .4 }); } else if (l !== null && l !== i) { this.dr[i] = 1.6; act(m, 'cheer', { wait: .3 }); } } A.say(null, l === null ? 'A tie. Nobody drinks.' : l ? `Your round. ${G.round < 2 ? `${this.nm(G)} drinks.` : ''}` : `${this.nm(G)}'s round. ${G.round < 2 ? 'You drink. Your hand\'s going to notice.' : ''}`, 3); if (s.ok && l !== null) (l ? [523, 659, 784] : [392, 330]).forEach((f, i) => s.note(f, .16, i * .1, 'triangle', .32)); if (this.him && random() < .7) this.shout(l === 0 ? pick(['Drink up. It\'s good for the arm. That\'s a lie.', 'Cheers. Small sips.']) : pick(['All right. All right. Pour it.', 'I\'m only thirsty. I meant to do that.']), this.him); for (const a of this.air) a.go = a.st === 'drop' ? 1 : 0; return; }
      case 'move': for (const a of this.air) if (a.st !== 'drop') { a.m.visible = false; a.dead = 1; } if (s.ok) { s.osc('sine', 180, t, .9, .05, s.sfx, { a: .1, d: .4, s: .6, r: .3 }); s.noise(t, .9, .05, 'bandpass', 500, 2, s.sfx); } A.say(null, `The pot goes back. ${LANE.d[G.round].toFixed(1)} meters`, 2.2); return;
      case 'over': A.end(); return;
    }
  }
  won(G) { return !G.solo && G.score[0] > G.score[1]; }
  told(o) {
    const G = o.G, r = this.A.rec, n = this.nm(G), w = this.won(G); o.prize = 0; if (G.score[0] > (r.b.pot || 0)) r.b.pot = G.score[0]; this.A.walk.jobs.quests?.played?.('pot', G.score[0]); if (G.solo) return `${G.score[0]} points with twelve arrows. ${G.score[0] > 30 ? 'Mr. Bian has stopped pretending to read his newspaper.' : G.score[0] > 15 ? '"You let go too late," says Mr. Bian, without looking up. "But only a little."' : '"The pot\'s over there," says Mr. Bian.'}`;
    if (w) { o.prize = o.o.old ? 40 : G.riv[5]; if (!o.o.old && o.o.i === this.rank()) { r.w.pot = o.o.i + 1; this.up = 1; } } return `${G.score[0]} to ${G.score[1]}. ${w ? o.o.i === 4 ? 'Mr. Bian looks at the pot for a while. Then he takes the whistle off his neck and hangs it on yours.' : `${n} shakes your hand, and holds on to it a second too long, to stay upright.` : G.score[0] === G.score[1] ? 'A tie. You both drink.' : pick([`${n} pats you on the shoulder. That's the worst part.`, 'You were better in the last round. Everybody was, by then.'])}${w && !o.o.old && o.o.i < 4 ? ` Next is ${RIVALS[o.o.i + 1][0]}.` : ''}`;
  }
  /** somebody practicing on the other lane, for as long as you're in the hall */
  practice(dt, R) {
    const A = this.A, on = R.shown && R.built && (A.walk.foot.room === R || A.on?.v === this); let q = this.pr; if (!on) { if (q) q.g.visible = false; return; }
    if (!q) { q = this.pr = { g: new THREE.Group(), L: [], t: 0, n: 0, st: 0 }; this.R = R; this.build(); q.g.position.set(R.x, R.fy, R.z); q.g.rotation.y = R.yaw; A.scene.add(q.g); const p = this.pot.children.map(m => new THREE.Mesh(m.geometry, m.material)); p[0].rotation.y = PI / 2; for (const m of p) { m.position.set(LANE.x - LANE.d[1], 0, LANE.z2); q.g.add(m); } q.m = person({ hair: '#17141a', shirt: '#8a5ac8', pants: '#23262c', long: 1, f: 1, detail: 1 }); q.m.material = person.indoor(R.built.mat.uniforms); q.g.add(q.m); this.stand(q.m, LANE.x + .3, LANE.z2, -PI / 2); q.h = new THREE.Mesh(this.arr[1], stuff(R.built)); q.g.add(q.h); q.g.updateMatrixWorld(true); }
    q.g.visible = true; q.t += dt; const k = q.t < 1.4 ? 0 : q.t < 2.5 ? 1 : q.t < 3.3 ? 2 : q.t < 3.9 ? 3 : 0; this.arm(q.m, k, dt); q.h.visible = k === 1 || k === 2; if (q.h.visible) { const c = hand(q.m.jv, 0), L = V(-1, k === 2 ? .32 : .12, -c[0] / LANE.d[1]).normalize(); q.h.position.set(q.m.position.x - c[2], c[1] + .02, q.m.position.z + c[0]).addScaledVector(L, .12); q.h.lookAt(v0.copy(q.h.position).add(L).applyMatrix4(q.g.matrixWorld)); q.at = q.h.position.clone().addScaledVector(L, LEN / 2); }
    if (k === 3 && !q.did) { q.did = 1; if (q.n > 7) { for (const a of q.L) if (a.st === 'drop') a.go = 1; else { q.g.remove(a.m); a.dead = 1; } q.n = 0; } q.n++; const m = new THREE.Mesh(this.arr[1], stuff(R.built)), G = this.G; q.g.add(m); this.G = { d: LANE.d[1] }; const n = this.air.length, z0 = LANE.z2 - LANE.z; this.shoot(m, q.at, (random() - .5) * .3, z0 + (random() - .5) * .16, 1); this.G = G; const a = this.air.splice(n, 1)[0]; a.px = LANE.x - LANE.d[1]; a.pz = LANE.z2; q.L.push(a); } if (q.t > 5.4) { q.t = 0; q.did = 0; }
    const g = this.g; this.g = q.g; for (const a of q.L) { this.fly(a, dt); if (a.dead) q.g.remove(a.m); } this.g = g; q.L = q.L.filter(a => !a.dead);
  }
  leave() { for (const m of this.pool2) m.visible = false; if (this.him) this.him.visible = false; this.exit = [LANE.x + .9, LANE.z]; this.exh = -PI / 2; return super.leave(); }
}

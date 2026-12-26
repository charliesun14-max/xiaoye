// Climbing the tower on the river with your own two hands. Three climbs of your own choosing, a race up the speed wall against five people, a bell at the top, and the way down on the rope.
// On a wall everything is measured from the bottom of its middle: u to the right, v up, w out toward you (climbplan.js).
import { THREE, clamp, lerp, smooth, damp } from './core.js';
import { CITY } from './where.js';
import { knock, bell } from './hallkit.js';
import { grab } from './outkit.js';
import { High, cord, put } from './skykit.js';
import { posture } from './patrons.js';
import { money } from './ui.js';
import { FACE, ROUTES, LANE, RUNG, TOWER as T, PY, at, hang, next, arms } from './climbplan.js';
import { TOP, above } from './climbtower.js';

const { sin, cos, abs, min, max, hypot: hyp, random, atan2, PI } = Math, V3 = THREE.Vector3, UP = new V3(0, 1, 0), A0 = new V3(), M0 = new THREE.Matrix4(), M1 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), pick = l => l[random() * l.length | 0];
export const WHO = { taipei: ['Shao-Ting', '少婷'], seoul: ['Ha-neul', '하늘'], shanghai: ['Ah-Fei', '阿飞'] }[CITY], HOST = { f: 1, shirt: '#ff7a3a', pants: '#23262c', hair: '#17141a', tail: 1, wear: 'tee' };
/** who races you: name, seconds, what they say first, what they say after losing, how they look, what beating them is worth */
const RIVAL = [
  ['Bean', 13.5, 'Bean is nine. The helmet is not Bean\'s size. "I\'ve been here since four o\'clock," says Bean.', '"My harness was twisted," says Bean. It wasn\'t.', { h: .74, kid: 1, shirt: '#ffd23a', pants: '#2a4a8a', cap: '#ff4a5a', hair: '#17141a' }, 100],
  ['The courier', 10.6, 'He\'s still got his delivery bag on. "I\'ve got four minutes before somebody\'s noodles go cold."', '"Four stairs at a time, every night, and you beat me," he says. "I\'m taking the elevator from now on."', { shirt: '#2fb8a0', pants: '#23262c', cap: '#2fb8a0', hair: '#17141a' }, 250],
  ['The window cleaner', 8.8, '"I do this for a living, only slower, and there\'s glass," she says.', '"Nobody pays me to be fast," she says, and shakes your hand. Hers is like wood.', { f: 1, shirt: '#3a7ab8', pants: '#2a2f36', cap: '#e84a2a', hair: '#3a2a24' }, 500],
  ['The junior champion', 7.4, 'Sixteen, taped fingers, headphones. Takes out one headphone. Looks at you. Puts it back.', 'Both headphones come out. "Again?"', { shirt: '#14181f', pants: '#14181f', hair: '#e8e4da', vest: '#ff2e5a' }, 1000],
  [WHO[0], 6.2, `${WHO[0]} hands the desk to the courier and ties back that hair. "I missed the Olympics by four hundredths of a second," she says. "I've been waiting for somebody to be annoyed at."`, `She hangs on the rope at the top for a while and laughs. "Four hundredths," she says. "Now you know."`, HOST, 2500]];

const SIDE = Math.sign(ROUTES[0].H[0].u - ROUTES[1].H[0].u);
/** a wall as a thing you can put something on: its own x is u, y is v, z is w */
const frame = k => { const f = FACE[k], g = new THREE.Group(); M0.makeBasis(new V3(...f.r), new V3(...f.u), new V3(...f.n)); g.quaternion.setFromRotationMatrix(M0); g.position.set(...f.o); g.updateMatrixWorld(true); return g; };
/** a sleeve moving */
const swish = (s, v = .05, l = .15) => { if (s.ok) s.noise(s.c.currentTime, l, v, 'bandpass', 480 + random() * 260, .8, s.sfx); };
const tap = (s, k = 1) => knock(s, 150 + random() * 60, .22 * k), glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, ...o });

/** somebody on a wall. x, y: where the middle of the shoulders is */
class Body {
  constructor(par, k, m) { this.k = k; this.f = FACE[k]; this.m = m; this.p = new THREE.Group(); this.s = m.scale.y; m.position.set(0, -1.36 * this.s, 0); m.rotation.set(0, PI, 0); m.visible = true; this.p.add(m); par.add(this.p); this.par = par; m.jv = Float32Array.from(posture('stand', undefined, 1, .5)); Object.assign(this, { h: [null, null], at: [new V3(), new V3()], mv: [null, null], x: 0, y: 1.36, vx: 0, vy: 0, roll: 0, out: .31, leg: 0, up: 0, loose: 0, sag: 0, shake: 0, tx: 0, last: 1 }); }
  set(r, l) { this.h = [r, l]; this.mv = [null, null]; this.at[0].set(r.u, r.v, .1); this.at[1].set(l.u, l.v, .1); [this.x, this.y, this.roll] = hang(r, l); this.vx = this.vy = 0; }
  /** send a hand to a hold */
  go(s, h, dur, jump) { this.mv[s] = { h, T: dur, t: 0, a: this.at[s].clone(), jump }; this.up ^= 1; this.last = s; }
  get busy() { return this.mv[0] || this.mv[1]; }
  hold(s) { return this.mv[s]?.h || this.h[s]; }
  step(dt, on) {
    for (const s of [0, 1]) { const q = this.mv[s]; if (!q) continue; q.t = min(1, q.t + dt / q.T); const k = q.jump ? smooth(.12, 1, q.t) : smooth(0, 1, q.t), a = this.at[s]; a.set(lerp(q.a.x, q.h.u, k), lerp(q.a.y, q.h.v, k) + (q.jump ? sin(PI * k) * .16 : 0), .1 + sin(PI * k) * (q.jump ? .3 : .13)); if (q.t >= 1) { this.h[s] = q.h; this.mv[s] = null; on?.(q.h, s, q.jump); } }
    const [tx, ty, tr] = hang(this.hold(0), this.hold(1)), w = this.busy ? 13 : 8; this.vx += ((tx + this.tx - this.x) * w * w - 2 * w * .82 * this.vx) * dt; this.vy += ((ty - this.sag - this.y) * w * w - 2 * w * .82 * this.vy) * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.roll = damp(this.roll, tr, 9, dt); this.leg = damp(this.leg, this.up, 11, dt); this.loose = max(0, this.loose - dt * .75);
  }
  /** put the arms where the hands are, and the legs somewhere sensible */
  pose(dt, tilt = 0) {
    const { p, m, s, leg: f } = this, V = m.jv, L = this.loose, sw = sin(performance.now() * .0045) * L; p.position.set(this.x, this.y, this.out + L * .1); p.rotation.set(tilt + sw * .25, 0, this.roll * .8 + sw * .12); p.updateMatrix(); M1.copy(p.matrix).invert();
    for (const h of [0, 1]) { if (h === (this.rest ?? -1)) { const i = h * 4; V[i] = damp(V[i], .15 + sin(this.shake * 17) * .12, 8, dt); V[i + 1] = damp(V[i + 1], -.25 + sin(this.shake * 17 + 1) * .2, 8, dt); V[i + 2] = damp(V[i + 2], .28, 8, dt); continue; } A0.copy(this.at[h]).applyMatrix4(M1); grab(V, h, [-A0.x / s, A0.y / s + 1.36, -A0.z / s], [h ? .5 : -.5, 1.0, .1]); }
    const hi = (q, k) => { V[8 + q * 2] = damp(V[8 + q * 2], lerp(lerp(-.42, -1.22, k), -.12 - sw * (q ? .9 : -.7), min(1, L * 1.6)), 14, dt); V[9 + q * 2] = damp(V[9 + q * 2], lerp(lerp(.56, 1.72, k), .35 + sw * .3, min(1, L * 1.6)), 14, dt); }; hi(0, f); hi(1, 1 - f); V[3] = damp(V[3], .06, 6, dt); V[12] = 0; V[13] = damp(V[13], 0, 6, dt); put(m, V);
  }
  gone() { this.par.remove(this.p); }
}

export class Wall extends High {
  constructor(A) {
    super(A, 'wall', { rooms: {} }, 'x'); Object.assign(this, { name: 'the climbing tower', title: 'Hold On', again: 'Climb again', bye: 'Unclip', keepOn: 1, mode: 0, st: '', folk: null, blink: [], bt: 0 }); this.g.position.set(0, 0, 0); this.G0 = { e: frame('e'), n: frame('n'), s: frame('s') }; for (const k in this.G0) { A.scene.add(this.G0[k]); this.G0[k].visible = false; }
  }
  get price() { return this.mode === 3 ? 60 : ROUTES[this.mode].pay; }
  near() { const c = this.A.cam.position; return hyp(c.x - T.x, c.z - T.z); }
  // ================= asking for it =================
  offer(R) { return { t: 'Climb the tower', f: () => this.ask(R) }; }
  action() { const f = this.A.walk.foot; if (f.room || abs(f.y - PY) > .6 || this.near() > 30) return null; const e = f.x - T.x - T.r, n = T.z - T.r - f.z, s = f.z - T.z - T.r; if (e > 0 && e < 2.6 && abs(f.z - T.z) < T.r) return { id: 'wall', w: (f.z - FACE.e.o[2]) * FACE.e.r[2] * SIDE > 0 ? 0 : 1, x: T.x + T.r + .5, z: f.z }; if (n > 0 && n < 3.4 && abs(f.x - T.x) < T.r) return { id: 'wall', w: 2, x: f.x, z: T.z - T.r - .5 }; if (s > 0 && s < 2.6 && abs(f.x - T.x) < T.r) return { id: 'wall', w: 3, x: f.x, z: T.z + T.r + .5 }; return null; }
  text(a) { return a.w === 3 ? `Race up the speed wall, ${money(60)}` : `Climb ${ROUTES[a.w].n}, ${money(ROUTES[a.w].pay)}`; }
  do(a) { a.w === 3 ? this.race() : this.climb(a.w); }
  climb(i) { if (this.A.walk.pay(ROUTES[i].pay)) this.A.begin('wall', { i }); }
  rank() { return min(5, this.A.rec.w.wall || 0); }
  race() { const A = this.A, n = this.rank(), i = min(n, 4), R = RIVAL[i]; A.ask(n > 4 ? WHO[0] : R[0], '', n > 4 ? '"You\'ve beaten everybody I know," she says. "Including me. Do it again, for the pleasure of it."' : R[2], [[`Race, ${money(60)}`, () => this.dash(i)], ...(n > 0 && n < 5 ? [['Race somebody I\'ve already beaten', () => this.old(n)]] : n > 4 ? [['Pick somebody else', () => this.old(4)]] : []), ['How does it work?', () => A.walk.say(WHO[0], '', this.how2())], ['Not now']]); }
  old(n) { this.A.ask(WHO[0], WHO[1], 'Who do you want?', [...RIVAL.slice(0, n).map((r, i) => [`${r[0]}, about ${r[1]} seconds`, () => this.dash(i)]), ['Never mind']]); }
  dash(i) { if (this.A.walk.pay(60)) this.A.begin('wall', { i: 3, r: i }); }
  ask(R) {
    const A = this.A, b = A.rec.b, line = !b.wall0 ? 'Shoes are on the rack. Chalk\'s in the bucket. The rope clips itself, so all you have to do is hold on. That\'s the name of the place, it\'s also the instructions.' : !b.wall1 ? 'You did Lantern Street. Everybody\'s arms hurt after Lantern Street. Do you want to try one where you have to let go?' : !b.wall2 ? 'There\'s still the pink one. It leans over you the whole way up, and some of the holds only work when they feel like it.' : 'You\'ve done all three. You know what that makes you? A regular.';
    A.ask(WHO[0], WHO[1], line, [...ROUTES.map((r, i) => [`${r.n}, ${['easy', 'two jumps', 'hard, it leans over you'][i]}, ${money(r.pay)}`, () => this.climb(i)]), ['Race somebody up the speed wall', () => this.race()], ['How does it work?', () => A.walk.say(WHO[0], '', this.how())], ['Not tonight']]);
  }
  how() { return [`${this.key('Press Grab', 'Press {2}', 'Press Space')} and your hand goes to the hold with the ring on it. ${this.key('The stick', 'The left stick', 'W A S D')} picks another one, if you don't like that one.`, 'Watch the ring close. Go when it\'s small, and you waste nothing. That\'s climbing. The rest is holding on.', `The green bar is your grip. It runs out. On a good big hold you can ${this.key('hold Shake out', 'hold {0}', 'hold E')} and get some of it back.`, `If the ring's yellow, it's too far to reach. ${this.key('Hold Grab', 'Hold {2}', 'Hold Space')}, and let go when the mark's in the green.`, 'Lanterns off to the side are worth points. The bell at the top is worth more. If you fall, the rope\'s got you, and so do I.']; }
  how2() { return [`Same holds for everybody, left and right in turn. ${this.key('Press Right, then Left, then Right', 'Press {2}, then {0}, then {2}', 'Press Space for your right hand and E for your left, in turn')}. As fast as you can, and not faster.`, 'If you press the wrong one, or press before your hand gets there, you slip. A slip costs you a third of a second, and a third of a second is everything.', 'Wait for the third light. Slap the white button at the top.']; }
  hint() { return this.mode === 3 ? this.key('Right, Left, Right, Left', '{2}, {0}, {2}, {0}', 'Space, E, Space, E') : this.key('Grab to reach, the stick picks a hold', '{2} to reach, the stick picks a hold', 'Space to reach, W A S D picks a hold'); }
  labels() { if (this.mode === 3) return ['Right', 'Left', 'Camera']; const s = this.st; return s === 'top' ? [this.rang ? null : 'Ring the bell', 'Go down', 'Camera'] : s === 'down' ? ['Kick off', null, 'Camera'] : s === 'up' || s === 'leap' ? ['Grab', this.canRest() || this.resting ? 'Shake out' : null, 'Camera'] : [null, null, 'Camera']; }

  // ================= the start =================
  begin(o) {
    this.open(o); this.mode = o.i; this.g.visible = true; this.clear(); const race = o.i === 3, R = this.r = race ? null : ROUTES[o.i], k = this.fk = race ? 's' : R.face, F = this.G0[k]; F.visible = true; this.mine(); this.b = new Body(F, k, this.me); this.me.jv = Float32Array.from(posture('stand', undefined, 1, .5));
    Object.assign(this, { st: 'stand', t: 0, grip: 100, combo: 0, best: 0, land: 0, aim: null, had: new Set(), rang: 0, resting: 0, pw: 0, cam2: 0, said: {}, ct: 0, slip: 0, n: 0, early: 0, lit: -1, tl: 0, done: 0, side: o.i === 1 ? -1 : 1 }); this.tools(F);
    if (race) { const q = this.ri = RIVAL[o.r]; this.b.set({ u: LANE[0] + .22, v: 1.3 }, { u: LANE[0] - .22, v: 1.3 }); this.rm = this.other(q[4]); if (q[4].h) this.rm.scale.setScalar(q[4].h); this.rb = new Body(F, 's', this.rm); this.rb.set({ u: LANE[1] + .22, v: 1.3 }, { u: LANE[1] - .22, v: 1.3 }); this.rn = 0; this.rt = 0; this.rend = 0; }
    else { this.b.set(R.H[0], R.H[1]); this.lamps(F, R); this.b.last = 1; }
    if (this.folk) for (const q of this.folk) if (q.b) q.b.p.visible = !(race ? 0 : q.r === R || q.r.face === R.face);
    return this.game({ w: this, falls: 0, smooth: 0, lamps: 0, time: 0 }, (d, c) => this.play(d, c));
  }
  /** the ring, the rope, and three lights for the race */
  tools(F) {
    if (!this.ring) { this.ring = new THREE.Group(); const a = this.r1 = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 40), glow('#ffffff', { side: 2 })), b = this.r2 = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 40), glow('#ffffff', { side: 2, opacity: .7 })); this.ring.add(a, b); this.rope = cord(2, '#ffcf5a', .009); this.rope2 = cord(2, '#5ad0ff', .009); this.A.scene.add(this.rope, this.rope2); this.lts = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10), new THREE.MeshBasicMaterial({ color: '#3a0a0a' })); m.position.set((i - 1) * .42, 2.9, .1); return m; }); }
    F.add(this.ring); this.ring.visible = false; this.rope.visible = true; this.rope2.visible = this.mode === 3; for (const m of this.lts) { m.visible = this.mode === 3; m.material.color.set('#3a0a0a'); this.G0.s.add(m); }
  }
  /** the lanterns on a climb */
  lamps(F, R) { this.lan = R.H.filter(h => h.bonus).map(h => { const m = new THREE.Group(), b = new THREE.Mesh(this.lg ||= new THREE.SphereGeometry(.12, 14, 10).scale(1, .82, 1), new THREE.MeshBasicMaterial({ color: '#ff7a2a' })), c = new THREE.Mesh(this.lh ||= new THREE.CylinderGeometry(.05, .05, .03, 10), new THREE.MeshBasicMaterial({ color: '#ffe08a' })), d = c.clone(); c.position.y = .1; d.position.y = -.1; m.add(b, c, d); m.position.set(h.u, h.v, .16); m.h = h; F.add(m); return m; }); }
  clear() { for (const m of this.lan || []) { m.parent?.remove(m); m.children.forEach(q => q.material.dispose()); } this.lan = []; this.b?.gone(); this.b = null; if (this.rb) { this.rb.gone(); this.rm.geometry.dispose(); this.rb = this.rm = null; } if (this.ring) { this.ring.visible = this.rope.visible = this.rope2.visible = false; for (const m of this.lts) m.visible = false; } }
  tell(k, t, S = 3) { if (this.said[k]) return; this.said[k] = 1; this.A.say(null, t, S); }
  intro(dt) { const o = this.A.on; this.k = smooth(0, 1.7, o.t); this.b.step(dt); this.rb?.step(dt); if (o.t > .3) this.tell('hi', this.mode === 3 ? `${WHO[0]}: "Third light. Not the second."` : `${WHO[0]}: "${pick(['Look where your feet are going. Then forget them.', 'You\'re clipped in. Go on.', 'Breathe out when you reach.'])}"`, 3); if (o.t > (this.mode === 3 ? 2 : 1.7)) { o.st = 'play'; this.st = this.mode === 3 ? 'set' : 'up'; this.A.locked = 1; this.land = 0; } }

  // ================= climbing =================
  play(dt, c) {
    const G = this.G; if (c?.stealP) { this.cam2 = (this.cam2 + 1) % 3; this.A.snd.tick?.(); } this.t += dt; if (this.st === 'done') { this.t > this.done && this.A.on && !this.A.on.asked && this.A.on.st === 'play' && this.A.end(); return; }
    if (this.mode === 3) { this.sprint(dt, c); return; } if (this.st === 'up' || this.st === 'leap' || this.st === 'fall' || this.st === 'back') G.time += dt;
    this[{ up: 'reach', leap: 'aimed', fall: 'fall', back: 'back2', over: 'over', top: 'top', down: 'down' }[this.st]]?.(dt, c || {});
    const g = this.grip; if (this.st === 'leap') { const [a, b] = this.need(); this.gauge(this.pw, a, b, 0); } else if (this.st === 'up' || this.st === 'back') this.gauge(g / 100, 0, max(.02, g / 100), g < 25); else this.gauge(null);
  }
  lit2(h) { return h.blink === undefined || (this.bt + h.blink) % 3.2 < 2.1; }
  canRest() { const b = this.b; return this.st === 'up' && b && !b.busy && (b.h[0].k === 0 && !b.h[0].bonus || b.h[1].k === 0 && !b.h[1].bonus); }
  reach(dt, c) {
    const b = this.b, R = this.r, H = R.H, G = this.G, s = this.A.snd, was = this.grip; this.land += dt; b.step(dt, (h, q, j) => this.landed(h, q, j));
    if (this.st !== 'up') return; const [r, l] = b.h, soft = [r, l].reduce((a, h) => a + [0, .3, .55][h.k] + (this.lit2(h) ? 0 : 2.4), 1), rest = c.pass && this.canRest() && !c.shootP; this.resting = rest ? 1 : 0;
    if (rest) { b.rest = r.k === 0 && !r.bonus ? 1 : 0; b.shake += dt; this.grip = min(100, this.grip + 19 * dt); this.combo = 0; if ((this.ph = (this.ph || 0) + dt) > .36) { this.ph = 0; swish(s, .03); } } else { b.rest = -1; this.grip -= (R.steep ? 4.4 : 2.7) * soft * (b.busy ? .6 : 1) * dt; }
    if (this.grip < 25 && was >= 25) this.A.say(null, `${WHO[0]}: "${pick(['You\'re going soft. Find a big one and shake it out.', 'Your arms are full. Rest!', 'Big hold. Now.'])}"`, 2.4);
    if (this.grip <= 0) { this.drop('Your fingers open by themselves.'); return; }
    const a = b.busy ? null : next(H, r, l, c.x || 0, -(c.z || 0), b.last, h => this.had.has(h)); this.aim = a; if (a?.[3]) this.tell('far', this.key('Too far to reach. Hold Grab, let go in the green', 'Too far to reach. Hold {2}, let go in the green', 'Too far to reach. Hold Space, let go in the green'), 4); if (a && !this.lit2(a[0])) this.tell('blink', 'That one goes dark. Wait for it to light up', 3.4);
    if (b.busy) { if (c.shootP) { const m = b.mv[0] || b.mv[1]; if (m.t > .5) this.buf = 1; } return; } if (!a) return; const press = c.shootP || this.buf; if (!press) return; const early = this.buf; this.buf = 0;
    if (!this.lit2(a[0])) { this.grip -= 9; this.combo = 0; tap(s, .5); this.A.say(null, 'It\'s dark. Nothing to hold', 1.4); return; }
    if (a[3]) { this.st = 'leap'; this.pw = 0; this.pt = 0; this.combo = 0; return; }
    const ok = !early && abs(this.land - .3) < .13; if (ok) { this.combo++; G.smooth++; G.pts += 3 + min(5, this.combo); this.best = max(this.best, this.combo); s.note?.(520 * 2 ** (min(12, this.combo) / 12), .07, 0, 'sine', .16); } else if (this.land > .9 || early) this.combo = 0;
    this.grip -= [1.4, 2.8, 4.4][a[0].k] * (R.steep ? 1.2 : 1) * (ok ? .35 : 1); b.go(a[1], a[0], .36 - min(5, this.combo) * .018); swish(s, .04);
  }
  landed(h, q, j) {
    const G = this.G, s = this.A.snd, b = this.b; this.land = 0; tap(s, j ? 1.6 : 1); this.A.buzz(j ? .6 : .15, .2, j ? 140 : 30); if (j) { b.loose = 1; b.vy -= 1.6; G.pts += 25; this.A.say(null, pick(['Caught it! 25 points', 'Got it! 25 points']), 1.6); s.thud?.(.3); }
    if (h.bonus && !this.had.has(h)) { this.had.add(h); G.lamps++; G.pts += 40; const m = this.lan.find(q => q.h === h); if (m) m.children[0].material.color.set('#fff2c0'); [784, 1047, 1319].forEach((f, i) => bell(s, f, .1, i * .07)); this.A.say(null, 'A lantern. 40 points', 1.6); }
    if (min(b.h[0].v, b.h[1].v) > 14.9 && !b.busy) this.finish1();
  }
  /** where you have to let go for this jump: from, to */
  need() { const d = this.aim ? this.aim[2] : 1.6, m = clamp(.5 + (d - 1.45) * .55, .42, .82); return [m - .1, m + .1]; }
  aimed(dt, c) {
    const b = this.b, s = this.A.snd; b.sag = damp(b.sag, .2 * this.pw + .06, 9, dt); b.step(dt); this.pt += dt; this.grip -= 3 * dt; if (this.grip <= 0) { b.sag = 0; this.drop('You waited too long.'); return; } if (c.passP) { b.sag = 0; this.st = 'up'; return; }
    if (c.shoot || this.pt < .06) { const q = this.pt / .95 % 2; this.pw = q < 1 ? q : 2 - q; return; } const [lo, hi] = this.need(), a = this.aim, off = this.pw < lo ? lo - this.pw : this.pw > hi ? this.pw - hi : 0; b.sag = 0; swish(s, .14, .4); this.st = 'up'; this.aim = null;
    if (off < .1 && this.lit2(a[0])) { this.grip -= off > 0 ? 16 : 6; const o = b.h[1 - a[1]], h = a[0]; b.go(a[1], h, .44, 1); b.vy += 3.4; if (off > 0) this.A.say(null, 'Only just', 1.2);
      // the other hand comes too, to whatever is beside it
      const n = this.r.H.filter(q => q !== h && !q.bonus && hyp(q.u - h.u, q.v - h.v) < 1 && arms(a[1] ? q : h, a[1] ? h : q) <= .5).sort((x, y) => hyp(x.u - h.u, x.v - h.v) - hyp(y.u - h.u, y.v - h.v))[0]; if (n && n !== o) b.go(1 - a[1], n, .58, 0); b.last = 1 - a[1]; }
    else { this.miss = a; this.drop(this.pw < lo ? 'Not far enough.' : 'Too far. Your hand goes right over it.'); }
  }
  // ---- off the wall
  drop(t) { const b = this.b, G = this.G; G.falls++; G.pts = max(0, G.pts - 50); this.st = 'fall'; this.t = 0; this.combo = 0; this.buf = 0; this.ring.visible = false; b.rest = -1; b.sag = 0; b.mv = [null, null]; b.vy = this.miss ? 2.6 : .4; b.vx = this.miss ? (this.miss[0].u - b.x) * 1.2 : 0; this.miss = null; this.fy = b.y; this.A.snd.whoosh?.(); this.A.say(null, `${t} Down 50`, 2.4); this.A.buzz(.9, .6, 260); }
  fall(dt) {
    const b = this.b, V = b.m.jv, R = this.r, len = 1.9; b.vy -= 9.8 * dt; const low = this.fy - len; if (b.y < low) { if (!this.fc) { this.fc = 1; this.A.snd.thud?.(.35); this.A.shake = .35; this.tell('got' + this.G.falls, `${WHO[0]}: "${pick(['Got you.', 'I\'ve got you. Shake it out.', 'That\'s what the rope\'s for.'])}"`, 2.2); } b.vy += (low - b.y) * 60 * dt; b.vy *= Math.exp(-dt * 5); } b.y += b.vy * dt; b.x += b.vx * dt; b.vx *= Math.exp(-dt * 1.5); b.out = damp(b.out, (R.steep ? 1.3 : .75) + sin(this.t * 4) * .15, 3, dt); b.roll = damp(b.roll, sin(this.t * 3) * .12, 4, dt);
    for (const h of [0, 1]) { const i = h * 4; V[i] = damp(V[i], -2.0 + sin(this.t * 9 + h) * .3 * (1 - min(1, this.t)), 8, dt); V[i + 1] = damp(V[i + 1], -.7, 8, dt); V[i + 2] = damp(V[i + 2], .25, 8, dt); } for (const q of [0, 1]) { V[8 + q * 2] = damp(V[8 + q * 2], -.7 + q * .25, 6, dt); V[9 + q * 2] = damp(V[9 + q * 2], .8, 6, dt); } b.p.position.set(b.x, b.y, b.out); b.p.rotation.set(-.15, 0, b.roll); put(b.m, V);
    if (this.t > 1.7) { this.fc = 0; if (this.G.falls >= 5) { this.A.say(null, `${WHO[0]}: "That's your arms finished. I'll let you down."`, 3); this.lower(); return; } this.st = 'back'; this.t = 0; this.fb = [b.x, b.y, b.out]; }
  }
  /** pulled back up to where you were */
  back2(dt) { const b = this.b, k = smooth(0, 1, this.t / .9), [x, y] = hang(b.h[0], b.h[1]); b.x = lerp(this.fb[0], x, k); b.y = lerp(this.fb[1], y, k); b.out = lerp(this.fb[2], .31, k); b.vx = b.vy = 0; for (const h of [0, 1]) b.at[h].set(b.h[h].u, b.h[h].v, .1); this.grip = max(this.grip, 62 * k); if (k >= 1) { this.st = 'up'; this.land = 1; this.A.locked = 1; } }

  // ================= the top =================
  finish1() { const b = this.b, G = this.G, R = this.r; if (this.st === 'over') return; this.st = 'over'; this.t = 0; this.ring.visible = false; b.rest = -1; this.par = max(0, Math.round((R.par - G.time) * 4)); const w = b.p.getWorldPosition(new V3()); b.p.updateWorldMatrix(true, false); this.q0b = b.p.getWorldQuaternion(new THREE.Quaternion()); this.w0 = w; const f = b.f, y = atan2(-f.n[0], -f.n[2]); this.yaw0 = y + PI; const [x, z] = above(this.fk, b.x); this.w1 = new V3(x, TOP + .168 + 1.36 * b.s, z); this.G0[this.fk].remove(b.p); this.g.add(b.p); b.p.position.copy(w); b.p.quaternion.copy(this.q0b); this.ty = 0; swish(this.A.snd, .07, .4); }
  over(dt) {
    const b = this.b, k = min(1, this.t / 1.5), V = b.m.jv, up = smooth(0, .62, k), inn = smooth(.4, 1, k); b.p.position.set(lerp(this.w0.x, this.w1.x, inn), lerp(this.w0.y, this.w1.y, up), lerp(this.w0.z, this.w1.z, inn)); Q1.setFromAxisAngle(UP, this.yaw0); b.p.quaternion.copy(this.q0b).slerp(Q1, smooth(.1, .7, k)); const e = sin(PI * clamp(k * 1.15, 0, 1)), T = { 0: lerp(-2.2, -.1, k) + e * .9, 1: -.25 - e * .5, 2: .1, 4: lerp(-2.2, -.1, k) + e * .9, 5: -.25 - e * .5, 6: .1, 8: -1.5 * sin(PI * clamp((k - .35) * 1.7, 0, 1)), 9: 1.7 * sin(PI * clamp((k - .35) * 1.7, 0, 1)), 10: -.9 * sin(PI * clamp((k - .55) * 2.1, 0, 1)), 11: 1.3 * sin(PI * clamp((k - .55) * 2.1, 0, 1)), 3: .5 * e }; for (const i in T) V[i] = damp(V[i], T[i], 16, dt); put(b.m, V);
    if (k >= 1) { this.st = 'top'; this.t = 0; this.bow = 0; this.A.say(null, this.fk === 'n' ? 'The top. The whole river, and nobody else up here' : 'The top. Turn around', 3); this.A.snd.cheer?.(.4); }
  }
  top(dt, c) {
    const b = this.b, V = b.m.jv, R = this.r, G = this.G; if (!this.rang && (c.shootP || this.t > 9)) { this.rang = 1; this.bow = 1; this.t = min(this.t, 5); }
    if (this.bow > 0) { const w = this.bow; this.bow = max(0, this.bow - dt / .9); if (w > .55 && this.bow <= .55) { const s = this.A.snd; for (const [f, d, v] of [[523, 0, .3], [523, .42, .2], [523, .84, .12]]) bell(s, f, v, d, 2.6); this.A.buzz(.4, .3, 200); const p = R.base + this.par; G.pts += p; this.A.say(null, `${R.base} for the top${this.par ? `, ${this.par} for being quick` : ''}`, 3.4); if (this.fk !== 's') this.A.walk.fire?.shell(b.p.position.x - 46, b.p.position.z + (random() - .5) * 40); } }
    this.ty = damp(this.ty, this.bow > 0 ? .35 : 1, 3, dt); Q1.setFromAxisAngle(UP, this.yaw0 + PI * this.ty); b.p.quaternion.copy(Q1); const up = sin(PI * clamp(this.bow, 0, 1)), W = { 0: -2.3 * up, 1: -.5 * up - .15, 2: .25 * up, 3: 0, 4: 0, 5: -.15, 6: .05, 8: 0, 9: 0, 10: 0, 11: 0, 13: 0 }; for (const i in W) V[i] = damp(V[i], W[i], 9, dt); put(b.m, V);
    if (c.passP || this.t > 14) this.lower();
  }
  /** the way down */
  lower() {
    const b = this.b, f = b.f; this.st = 'down'; this.t = 0; this.ring.visible = false; if (b.p.parent !== this.g) { b.p.updateWorldMatrix(true, false); const w = b.p.getWorldPosition(new V3()), q = b.p.getWorldQuaternion(new THREE.Quaternion()); this.G0[this.fk].remove(b.p); this.g.add(b.p); b.p.position.copy(w); b.p.quaternion.copy(q); }
    this.d0 = b.p.position.clone(); this.dq = b.p.quaternion.clone(); this.dv = min(f.L - .9, b.y > 13 ? f.L - .9 : max(1.5, b.y)); this.dw = .72; this.hop = null; this.dk = 0; this.good = 0; this.kick = -9; this.A.locked = 1; if (!this.r.steep) this.tell('kick', this.key('Press Kick off as your feet touch the wall', 'Press {2} as your feet touch the wall', 'Press Space as your feet touch the wall'), 4);
  }
  down(dt, c) {
    const b = this.b, V = b.m.jv, f = b.f, steep = f === FACE.n, s = this.A.snd; this.dk = min(1, this.dk + dt / 1.1); if (c.shootP) this.kick = this.t;
    if (this.dk >= 1) { if (steep) { this.dv -= dt * 3.4; this.dw = damp(this.dw, 1.6, 1, dt); } else { if (!this.hop) this.hop = { t: 0, T: .55, A: .5, D: 1.3, v: this.dv }; const h = this.hop; h.t += dt; const k = min(1, h.t / h.T); this.dv = h.v - h.D * k * k; this.dw = .72 + h.A * sin(PI * k); if (h.t >= h.T + (this.kick > this.t - .2 ? 0 : .13)) { const ok = this.kick > this.t - .34, big = ok && this.dv > 4; s.thud?.(.12); tap(s, .8); if (big) { this.good++; this.G.pts += 15; this.A.say(null, 'Good kick, 15 points', 1); swish(s, .14, .4); } this.kick = -9; this.hop = big ? { t: 0, T: 1.05, A: 2.1, D: 3.9, v: this.dv } : { t: 0, T: .55, A: .45, D: 1.4, v: this.dv }; } } }
    const h = this.hop, air = h ? sin(PI * min(1, h.t / h.T)) * min(1, h.A) : 0, fl = PY + 1.36 * b.s, P = at(f, b.x, max(.2, this.dv), this.dw); P[1] = max(P[1], fl + .02); const land = P[1] <= fl + .4, lean = steep ? -.12 : lerp(-.75, -.1, smooth(3, 1.5, this.dv)), k = smooth(0, 1, this.dk); this.yaw1 = this.yaw0; Q1.setFromAxisAngle(UP, this.yaw0); Q0.setFromAxisAngle(A0.set(1, 0, 0), -lean); Q1.multiply(Q0); b.p.position.set(lerp(this.d0.x, P[0], k), lerp(this.d0.y, P[1], k * k) + sin(PI * k) * .25, lerp(this.d0.z, P[2], k)); b.p.quaternion.copy(this.dq).slerp(Q1, k);
    const W = { 0: -1.9, 1: -.9, 2: .05, 4: -1.0, 5: -1.4, 6: .05, 3: .05, 8: land ? 0 : steep ? -.5 : -.95 - air * .3, 9: land ? 0 : steep ? .7 : .25 + air * .7, 10: land ? 0 : steep ? -.2 : -.8 - air * .2, 11: land ? 0 : steep ? .4 : .2 + air * .5, 13: 0 }; for (const i in W) V[i] = damp(V[i], W[i], 11, dt); put(b.m, V);
    if (this.dk >= 1 && P[1] <= fl + .04) { this.st = 'done'; this.done = this.t + .9; s.thud?.(.2); }
  }

  // ================= the race =================
  sprint(dt, c) {
    const b = this.b, q = this.rb, s = this.A.snd, G = this.G, beep = f => s.note?.(f, f > 700 ? .4 : .14, 0, 'square', .16); c ||= {};
    if (this.st === 'set') {
      const n = this.t < 1 ? -1 : this.t < 1.9 ? 0 : this.t < 2.8 ? 1 : 2; if (n > this.lit) { this.lit = n; const m = this.lts; m[n].material.color.set(n === 2 ? '#3dff7a' : '#ff3a2a'); if (n === 2) for (const l of m) l.material.color.set('#3dff7a'); beep(n === 2 ? 1046 : 523); if (n === 2) { this.st = 'run'; this.t = 0; this.rt = .16 + random() * .06; } }
      if ((c.shootP || c.passP) && n < 2) { this.early++; this.t = 0; this.lit = -1; for (const l of this.lts) l.material.color.set('#3a0a0a'); s.note?.(180, .5, 0, 'sawtooth', .3); this.A.say(null, 'Too early. From the beginning', 2); } b.step(dt); b.sag = lerp(b.sag, .12, .1); q.step(dt); q.sag = b.sag; return;
    }
    b.sag = q.sag = 0; if (!this.end) G.time += dt; const rung = (i, l) => i < 24 ? { ...RUNG[i], u: RUNG[i].u + LANE[l] } : { u: LANE[l], v: 15.05, k: 0 };
    // you
    this.slip = max(0, this.slip - dt); b.sag = this.slip > 0 ? .16 : 0; const press = c.shootP ? 0 : c.passP ? 1 : -1; if (press >= 0 && !this.slip && this.n < 25) { const want = this.n % 2, m = b.mv[1 - want] || b.mv[want]; if (press !== want || m && m.t < .7) { this.slip = .32; this.combo = 0; G.slips = (G.slips || 0) + 1; if (s.ok) s.noise?.(s.c.currentTime, .1, .2, 'bandpass', 900, 2, s.sfx); this.A.buzz(.5, .2, 90); this.A.say(null, press !== want ? 'Wrong hand' : 'Too soon', .7); } else { b.go(want, rung(this.n, 0), .27); this.n++; this.combo++; } }
    b.step(dt, h => { tap(s, .8); if (h.v > 15 && !this.end) { this.end = G.time; bell(s, 1046, .3); s.cheer?.(.6); this.A.buzz(.6, .4, 200); } });
    // them
    const per = this.ri[1] / 25.4; if (this.rn < 25 && (this.rt -= dt) <= 0) { q.go(this.rn % 2, rung(this.rn, 1), min(.3, per * .8)); this.rn++; this.rt = per * (.8 + random() * .4) + (random() < .05 ? .2 : 0); } this.rtm = (this.rtm || 0) + dt; q.step(dt, h => { tap(s, .35); if (h.v > 15 && !this.rend) { this.rend = this.rtm; bell(s, 784, .16); } });
    if (this.end && this.rend || this.end && this.rtm > this.end + 2.5 || this.rend && this.rtm > this.rend + 7) { this.stq = 1; } if (this.stq && this.st === 'run') { this.st = 'done'; this.t = 0; this.done = 1.2; const w = this.end && (!this.rend || this.end < this.rend); this.win = w; this.A.say(null, w ? `You're first. ${this.end.toFixed(2)} seconds` : `${this.ri[0]} is first`, 2.6); }
  }

  // ================= every frame =================
  things(dt) {
    const b = this.b; if (!b) return; this.bt += dt; this.blinks(); this.every(dt); const S = this.st, F = b.p.parent === this.g; if (!F && S !== 'fall') b.pose(dt); if (this.rb) this.rb.pose(dt);
    // the rope goes up to the top of the wall
    b.p.updateWorldMatrix(true, false); const h = A0.set(0, -.42 * b.s, -.14).applyMatrix4(b.p.matrixWorld), a = at(b.f, clamp(b.x * .96, -3.7, 3.7), b.f.L + .06, .16), e = this.A.cam.position; this.rope.visible = S !== 'over' && S !== 'top' || this.k < 1; if (this.rope.visible) this.rope.set([[h.x, h.y, h.z], a], e); if (this.rb) { this.rb.p.updateWorldMatrix(true, false); const g = A0.set(0, -.42 * this.rb.s, -.14).applyMatrix4(this.rb.p.matrixWorld); this.rope2.set([[g.x, g.y, g.z], at(b.f, this.rb.x, b.f.L + .06, .16)], e); }
    // the ring round the hold you'd go to
    const r = this.ring, q = S === 'up' || S === 'leap' ? this.aim : S === 'run' && this.n < 25 && !this.end ? [this.n < 24 ? { u: RUNG[this.n].u + LANE[0], v: RUNG[this.n].v, k: 0 } : { u: LANE[0], v: 15.05, k: 0 }, this.n % 2] : null; if (q) { const [h] = q, far = q[3], on = this.lit2(h); r.visible = true; r.position.set(h.u, h.v, .2); const c = !on ? '#8a4a6a' : far ? '#ffd23a' : S === 'run' ? q[1] ? '#5ad0ff' : '#ffffff' : '#ffffff'; this.r1.material.color.set(c); this.r2.material.color.set(c); this.r1.scale.setScalar(.2); const w = clamp(1 - this.land / .3, -.5, 1); this.r2.visible = S === 'up' && !far && !b.busy && w > -.4; this.r2.scale.setScalar(.2 + max(0, w) * .42); this.r2.material.opacity = w < 0 ? .7 + w : .7; } else r.visible = false;
    for (const m of this.lan) { const g = this.had.has(m.h); m.children[0].scale.setScalar(g ? 1.25 : 1 + sin(this.bt * 3 + m.h.u) * .06); }
    if (S !== 'top' && S !== 'over') { const w = b.p.getWorldPosition(A0); this.here(w.x + b.f.n[0] * 2, PY, w.z + b.f.n[2] * 2); } this.G.me.x = b.x; this.wind(clamp(b.y / 40, 0, .3) + (S === 'fall' ? .4 : 0));
  }
  film(cam, dt) {
    const b = this.b, f = b.f, S = this.st, tall = cam.aspect < 1, set = (e, t, v) => { this.eye.set(...e); this.to.set(...t); this.fv = v; }; if (!b) return; const w = b.p.getWorldPosition(new V3());
    if (this.mode === 3) { const y = clamp(max(b.y, min(this.rb.y, b.y + 2)), 1.4, 14.6), c = this.cam2; c === 1 ? set(at(f, LANE[0] - 1.4, b.y - 2.4, 2.2), at(f, LANE[0] + .3, b.y + 1.6, 0), 66) : c === 2 ? set(at(f, LANE[0] + .9, b.y + 2.5, 1.7), at(f, LANE[0] + .3, b.y - 2.2, .4), 68) : set(at(f, -.5, max(1.2, y - 1.1), tall ? 9.5 : lerp(4.7, 6.4, smooth(2.2, 4.5, y))), at(f, -.35, y + .75, 0), lerp(64, 54, smooth(2.2, 4.5, y))); }
    else if (S === 'over' || S === 'top') { const n = f.n, k = S === 'top' ? smooth(0, 1.6, this.t) : 0, o = S === 'top' ? this.t * (tall ? .02 : .05) + (tall ? .95 : 0) * k : 0, sx = f.r[0], sz = f.r[2], e = [w.x + n[0] * lerp(3.2, -3.0, k) + sx * (1.6 - o), w.y + lerp(1.4, .85, k), w.z + n[2] * lerp(3.2, -3.0, k) + sz * (1.6 - o)], t = [w.x + n[0] * lerp(-.6, 9, k), w.y + lerp(-.2, -1.6, k), w.z + n[2] * lerp(-.6, 9, k)]; set(e, t, 60); }
    else if (S === 'down' || S === 'done') { const v = this.dv; set(at(f, b.x + 3.3 * this.side, v + .9, 3.9), at(f, b.x, v - .5, this.dw * .6), 62); }
    else { const c = this.cam2, d = this.side, lp = S === 'leap' ? this.pw * .4 : 0, ax = this.aim && S === 'leap' ? (this.aim[0].u - b.x) * .4 : 0; c === 1 ? set(at(f, b.x + .5 * d, max(.5, b.y - 2.0), 2.3), at(f, b.x + ax, b.y + 1.7, 0), 68) : c === 2 ? set(at(f, b.x + 1.1 * d, b.y + 2.3, 1.75), at(f, b.x - .1 * d, b.y - 2.4, .5), 70) : set(at(f, b.x + 1.9 * d, max(.9, b.y - .35), (tall ? 6.4 : 4.3) + lp), at(f, b.x + ax - .15 * d, b.y + .62, 0), 58 + lp * 14); }
    if (this.eye.y < PY + .5) this.eye.y = PY + .5; this.shoot(cam, dt, S === 'top' ? 5 : this.mode === 3 ? 12 : 7); const L = 1 - Math.exp(-dt * (this.mode === 3 ? 12 : 6)); if (this.k >= 1) { this.es ? this.es.lerp(this.eye, L) : this.es = this.eye.clone(); if (this.es.distanceTo(this.eye) > 7) this.es.copy(this.eye); cam.position.copy(this.es); } else this.es = null;
  }
  board() { const G = this.G; if (this.mode === 3) return ['You', this.end ? this.end.toFixed(2) : G.time.toFixed(1), this.st === 'set' ? ['Ready', 'Ready', 'Set', 'Go'][this.lit + 1] : `${min(25, this.n)} of 25`, this.slip > 0 ? 'Slipped' : 'Right, left', this.rend ? this.rend.toFixed(2) : min(25, this.rn), this.ri[0]]; const b = this.b, g = Math.ceil(max(0, this.grip)); return ['Points', G.pts, `${G.time.toFixed(0)} s`, this.st === 'up' || this.st === 'leap' ? this.combo > 2 ? `Smooth, ${this.combo} in a row` : `Grip ${g}%` : this.st === 'top' ? this.r.n : `${max(0, Math.round((b ? b.p.getWorldPosition(A0).y : 0) - 1.4))} m`, this.A.rec.b['wall' + this.mode] || 0, 'Best']; }
  won(G) { return this.mode === 3 ? !!this.win : !!this.rang; }
  told(o) {
    const G = o.G, r = this.A.rec, w = this.A.walk, add = (k, n) => w.record?.add?.(k, n); w.did(this.mode === 3 ? 'speed wall' : this.r.n); o.prize = 0;
    if (this.mode === 3) { const R = this.ri, i = o.o.r, t = this.end; if (t && (!r.b.wallt || t < r.b.wallt)) r.b.wallt = +t.toFixed(2); if (this.win) { const up = i === (r.w.wall || 0); o.prize = up ? R[5] : Math.round(R[5] / 5); if (up) r.w.wall = i + 1; if (up && i === 4) add('speedwall', 1); w.jobs.quests?.played?.('wall', 40 + i); return `${t.toFixed(2)} seconds${this.rend ? ` against ${this.rend.toFixed(2)}` : ''}. ${R[3]}${up && i < 4 ? ` Next: ${RIVAL[i + 1][0]}.` : ''}`; } return `${R[0]} touches the button in ${this.rend ? this.rend.toFixed(2) : R[1]}. ${G.slips > 3 ? `${G.slips} slips. Slower hands are faster.` : t ? `You: ${t.toFixed(2)}.` : 'You\'re still on your way up.'}`; }
    const R = this.r, k = 'wall' + this.mode, old = r.b[k] || 0; if (G.pts > old) r.b[k] = G.pts; if (this.rang) { o.prize = old ? Math.round(R.win / 4) : R.win; w.jobs.quests?.played?.('wall', G.pts); if (this.mode === 2 && !G.falls) add('overhang', 1); return `${R.n}, in ${G.time.toFixed(0)} seconds${G.falls ? `, with ${G.falls} fall${G.falls > 1 ? 's' : ''}` : ', without a fall'}. ${G.pts} points${G.lamps ? `, ${G.lamps} of 3 lanterns` : ''}.${G.pts > old && old ? ` Your old best was ${old}.` : ''} ${!G.falls && this.mode === 2 ? `${WHO[0]} doesn't say anything. She holds out a fist, and waits for yours.` : this.mode === 0 ? `"Your forearms are going to hate you tomorrow," says ${WHO[0]}. "Come back when they do."` : `"You climbed that like you were angry at it," says ${WHO[0]}. "It works. For now."`}`; }
    return `${G.pts} points, and ${G.falls} falls. "The wall's not going anywhere," says ${WHO[0]}. "That's the good thing about a wall."`;
  }
  leave() {
    const f = FACE[this.fk], u = clamp(this.b?.x || 0, -2.6, 2.6), p = at(f, u, 0, 1.6); this.gauge(null); this.clear(); this.wind(0); this.es = null; this.end = this.stq = this.rtm = 0; if (this.me) { this.me.visible = false; this.me.parent?.remove(this.me); } this.A.cam.up.copy(UP); const w = this.A.walk.foot; w.y = PY; for (const q of this.folk || []) if (q.b) q.b.p.visible = true; return [clamp(p[0], T.x - 8, T.x + 12), p[2], atan2(-f.n[0], -f.n[2]), null];
  }

  // ================= the ones who are here every night =================
  /** the holds that go dark */
  blinks() { if (!this.blink.length) { const g = this.bg = new THREE.IcosahedronGeometry(1, 1); for (const h of ROUTES[2].H) if (h.blink !== undefined) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ff4fa8' })); m.scale.set(.16, .11, .1); m.position.set(h.u, h.v, .03); m.h = h; this.G0.n.add(m); this.blink.push(m); } } for (const m of this.blink) { const l = (this.bt + m.h.blink) % 3.2, on = l < 2.1; m.material.color.set(on ? l > 1.6 && l * 8 % 1 < .5 ? '#a83a78' : '#ff6ab8' : '#2a1422'); } }
  /** every frame, whatever you're doing */
  every(dt) {
    const d = this.near(), on = d < (this.folk ? 95 : 75); if (!on) { if (this.folk) { for (const q of this.folk) if (q.b) { q.b.gone(); q.m.geometry.dispose(); q.rope.visible = false; } this.folk = null; for (const k in this.G0) this.G0[k].visible = false; } return; } for (const k in this.G0) this.G0[k].visible = true; if (this.A.on?.v !== this) { this.bt += dt; this.blinks(); }
    if (!this.folk) this.folk = [{ r: ROUTES[0], look: { f: 1, shirt: '#5ad0c0', pants: '#2a2f36', hair: '#17141a', hs: 3 }, w: 1 }, { r: ROUTES[2], look: { shirt: '#e8e4da', pants: '#3a3f47', hair: '#3a2a1a' }, w: 3 }]; const q = this.folk.find(q => !q.b); if (q) { q.m = this.other(q.look); q.b = new Body(this.G0[q.r.face], q.r.face, q.m); q.rope = q.rope || cord(2, '#8fd0ff', .008); this.A.scene.add(q.rope); q.b.set(q.r.H[0], q.r.H[1]); if (this.A.on?.v === this && this.r?.face === q.r.face) q.b.p.visible = false; for (let i = 0; i < 6 + random() * 9; i++) { const n = next(q.r.H, q.b.h[0], q.b.h[1], 0, 0, q.b.last); if (!n || n[0].v > 13) break; q.b.h[n[1]] = n[0]; q.b.last = n[1]; } q.b.set(...q.b.h); return; }
    for (const q of this.folk) this.regular(q, dt);
  }
  regular(q, dt) {
    const b = q.b, H = q.r.H; q.rope.visible = b.p.visible; if (!b.p.visible) return; if (q.dn) { q.dn -= dt * 2.4; b.y = q.dn; b.vy = 0; b.out = damp(b.out, q.r.steep ? 1.5 : .8, 2, dt); const V = b.m.jv, W = { 0: -2.0, 1: -.9, 2: .05, 4: -.3, 5: -.6, 6: .1, 8: -.9, 9: .5, 10: -.6, 11: .4, 3: .05 }; for (const i in W) V[i] = damp(V[i], W[i], 6, dt); b.p.position.set(b.x, b.y, b.out); b.p.rotation.set(-.35, 0, 0); put(b.m, V); if (q.dn < 1.5) { q.dn = 0; q.w = 3 + random() * 5; b.out = .31; b.set(H[0], H[1]); } }
    else { b.step(dt, () => { if (min(b.h[0].v, b.h[1].v) > 14.9 && !b.busy) q.dn = b.y; else if (random() < .06) { q.dn = b.y; b.loose = 1; } }); if (!q.dn && !b.busy && (q.w -= dt) < 0) { const n = next(H, b.h[0], b.h[1], 0, 0, b.last); if (!n) q.dn = b.y; else if (!this.lit2(n[0])) q.w = .2; else { b.go(n[1], n[0], n[3] ? .5 : .5 + random() * .2, n[3]); q.w = random() < .12 ? 2 + random() * 3 : .25 + random() * .7; if (n[3]) { b.loose = 0; const m = H.filter(o => o !== n[0] && !o.bonus && hyp(o.u - n[0].u, o.v - n[0].v) < 1 && arms(n[1] ? o : n[0], n[1] ? n[0] : o) <= .5)[0]; if (m) b.go(1 - n[1], m, .62); } } } b.pose(dt); }
    b.p.updateWorldMatrix(true, false); const h = A0.set(0, -.42, -.14).applyMatrix4(b.p.matrixWorld); q.rope.set([[h.x, h.y, h.z], at(b.f, b.x, b.f.L + .06, .16)], this.A.cam.position);
  }
}

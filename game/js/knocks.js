// What happens when bodies and vehicles meet: people stumble, jump clear or go down and get up again, cars are shoved out of their lane and rock on their springs, scooters go over, glass and bits of trim fly, and drivers get out to look at the damage.
import { THREE, GB, clamp, damp, angDiff, rng } from './core.js';
import { sample, act, base, snap, rest } from './acts.js';
import { dropOf } from './pose.js';
import { collide, heightAt, kerbAt } from './plan.js';
import { Actor, randomLook } from './actors.js';
import { material } from './render.js';
import { jolt } from './springs.js';
import { Machine } from './wheels.js';

const hyp = Math.hypot, PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a), one = l => l[Math.random() * l.length | 0], ez = t => t * t * (3 - 2 * t);
const BACK = ['back1', 'back2', 'back3'], FACE = ['face1', 'face2'], W = new Array(16);

// ================= people =================
const start = (p, o) => { const V = p.kn?.V || new Array(16).fill(0); p.kn = { t: 0, y: 0, vy: 0, vx: 0, vz: 0, tilt: 0, fd: 1, yaw: p.yaw, V, ...o }; return p.kn; };
/** knocked by somebody's shoulder: k is how hard, 1 a brush, 2 at a run */
export const shove = (p, x, z, vx, vz, k = 1) => start(p, { s: 'bump', T: .45 + .2 * k, x, z, vx, vz, a: Math.random() < .5 ? 'struck' : 'struck2', k });
/** jumps out of the way of something */
export const leap = (p, x, z, vx, vz, T, yaw) => start(p, { s: 'leap', T, x, z, vx, vz, yaw, k: hyp(vx, vz) });
/** sees it coming and can't move */
export const brace = (p, x, z, yaw) => start(p, { s: 'brace', T: 1.1, x, z, yaw });
/** goes down. into: how fast it hit them */
export function fell(p, x, z, vx, vz, into) {
  const v = hyp(vx, vz) || 1, front = (Math.sin(p.yaw) * vx + Math.cos(p.yaw) * vz) / v < .15, fd = front ? 1 : -1; // hit from the front they land on their back, from behind on their face
  return start(p, { s: 'fly', T: 9, x, z, vx, vz, y: p.kn?.y || 0, tilt: p.kn?.tilt || 0, vy: 1.3 + Math.min(3.2, into * .2), fd, yaw: Math.atan2(vx * -fd, vz * -fd), w: 2.2 + into * .22, a: one(front ? BACK : FACE), lie: rnd(1.5, 2.8) + Math.min(1.5, into * .07), k: into });
}
/** moves whoever that is happening to. Returns true while it lasts. thud: called when they land */
export function tumble(p, dt, thud) {
  const K = p.kn; if (!K) return false; K.t += dt; const e = Math.exp(-dt * (K.s === 'bump' ? 5 : K.s === 'leap' ? 1.6 : K.y > 0 ? .4 : 3.4)); K.vx *= e; K.vz *= e;
  if (hyp(K.vx, K.vz) > .02) { K.x += K.vx * dt; K.z += K.vz * dt; const q = { x: K.x, z: K.z }, n = collide(q, .3); if (n) { const px = q.x - K.x, pz = q.z - K.z, L = hyp(px, pz), u = Math.min(1, .16 / (L || 1)); K.x += px * u; K.z += pz * u; const d = K.vx * n.x + K.vz * n.z; if (d < 0) { K.vx -= n.x * d * 1.2; K.vz -= n.z * d * 1.2; } } }
  let pose = null, k = 0, rate = 15, amp = .05, hop = 0;
  if (K.s === 'bump') { k = Math.min(1, K.t / K.T); pose = K.a; amp = hyp(K.vx, K.vz) > .5 ? .8 : .05; if (K.t > K.T) { K.s = K.k > 1.5 ? 'glare' : 'end'; K.t = 0; K.T = 1.1; } }
  else if (K.s === 'glare') { pose = 'fist'; k = K.t / K.T; if (K.t > K.T) K.s = 'end'; }
  else if (K.s === 'leap') { k = Math.min(1, K.t / K.T); pose = 'leap'; rate = 24; hop = Math.sin(k * PI) * .05 * K.k; if (K.t > K.T) { K.s = K.k > 4 ? 'reel' : 'end'; K.t = 0; K.T = .55; K.vx *= .3; K.vz *= .3; } }
  else if (K.s === 'reel') { k = Math.min(1, K.t / K.T); pose = 'struck'; amp = .7; if (K.t > K.T) { if (Math.random() < .5) { K.s = 'glare'; K.t = 0; K.T = 1.2; K.yaw = K.back ?? K.yaw; } else K.s = 'end'; } }
  else if (K.s === 'brace') { pose = 'brace'; k = .5; if (K.t > K.T) K.s = 'end'; }
  else if (K.s === 'fly') {
    if (K.y > 0 || K.vy > 0) { K.vy -= 13 * dt; K.y = Math.max(0, K.y + K.vy * dt); if (!K.y) K.vy = 0; } K.w = Math.min(7, K.w + dt * 11); K.tilt = Math.min(1.52, K.tilt + K.w * dt); pose = K.tilt < 1 ? 'fling' : K.a; k = .5; if (K.tilt >= 1.52 && !K.y) { K.s = 'lie'; K.t = 0; thud?.(p, K); }
  } else if (K.s === 'lie') { pose = K.a; k = .5; rate = 7; if (K.t > K.lie * .6 && !K.st) { K.st = 1; K.a = one(K.fd > 0 ? BACK : FACE); } if (K.t > K.lie) { K.s = 'up'; K.t = 0; } }
  else if (K.s === 'up') { const u = Math.min(1, K.t / 1.25); K.tilt = 1.52 * (1 - ez(Math.min(1, u * 1.5))); pose = 'rise'; k = Math.max(0, (u - .45) / .55); rate = 9; if (u >= 1) { K.s = 'sore'; K.t = 0; K.tilt = 0; K.T = rnd(1.4, 2.4); } }
  else if (K.s === 'sore') { pose = 'wound'; k = K.t / K.T % 1; rate = 8; if (K.t > K.T) { K.s = 'end'; p.sore = 7; } }
  if (K.s === 'end') return false;
  if (pose) sample(pose, clamp(k, 0, 1), W); else W.fill(0); const r = 1 - Math.exp(-rate * dt); for (let i = 0; i < 16; i++) K.V[i] += (W[i] - K.V[i]) * r; K.V[12] = Math.max(0, dropOf(K.V[8], K.V[9], K.V[10], K.V[11])); p.yaw += angDiff(p.yaw, K.yaw) * Math.min(1, dt * (K.s === 'fly' ? 11 : 8)); K.amp = amp; K.hop = hop; return true;
}
/** are they off their feet? */
export const down = p => { const s = p.kn?.s; return s === 'fly' || s === 'lie' || s === 'up'; };

// ================= cars that are hit =================
const MASS = { scoot: .4, coupe: .95, sedan: 1, taxi: 1, police: 1, van: 1.2, truck: 3, bus: 4 };
/** a car in traffic is hit. n: the way it is pushed, into: how fast, (cx, cz): where, measured from its middle */
export function shunt(o, nx, nz, into, cx, cz, m = 1) {
  const K = o.kn ||= { x: 0, z: 0, r: 0, vx: 0, vz: 0, vr: 0, st: 0 }, M = MASS[o.k] || 1, J = into * .78 * Math.min(1.5, 2 * m / (m + M)), s = Math.sin(o.yaw), c = Math.cos(o.yaw); K.vx += nx * J; K.vz += nz * J; const v = hyp(K.vx, K.vz); if (v > 13) { K.vx *= 13 / v; K.vz *= 13 / v; }
  K.vr = clamp(K.vr + (cz * nx - cx * nz) * J * 3.4 / (o.l * o.l + o.w * o.w), -3, 3); const lx = nx * c - nz * s, lz = nx * s + nz * c; if (o.k === 'scoot') { if (into > 3.4 && !o.tip) o.tip = { a: 0, v: 1.2 + into * .1, s: Math.sign(lx) || 1, t: 0, T: rnd(2, 3.4) }; } else jolt(o, lx * J, lz * J); o.stop = Math.max(o.stop || 0, clamp(1.4 + into * .3, 1.6, 5)); o.v = Math.min(o.v, 1); return J;
}
/** where that has got to. The car stands in its lane plus K, and as it drives on it steers back into it */
export function shunted(o, dt, all) {
  const K = o.kn, v = hyp(K.vx, K.vz); if (v > .02 || Math.abs(K.vr) > .01) {
    const mu = o.k === 'scoot' ? 6 : 8.5, f = Math.max(0, v - mu * dt) / (v || 1); K.vx *= f; K.vz *= f; K.vr -= clamp(K.vr, -5 * dt, 5 * dt); K.x += K.vx * dt; K.z += K.vz * dt; K.r += K.vr * dt;
    const L = Math.max(0, o.l / 2 - o.w / 2), h = o.yaw + K.r, s = Math.sin(h), c = Math.cos(h); for (const e of L ? [-L, L] : [0]) { const p = { x: o.x + K.x + s * e, z: o.z + K.z + c * e, y: o.y || 0 }, x = p.x, z = p.z, n = collide(p, o.w / 2 + .05); if (!n) continue; K.x += p.x - x; K.z += p.z - z; const d = K.vx * n.x + K.vz * n.z; if (d < 0) { K.vx -= n.x * d * 1.25; K.vz -= n.z * d * 1.25; if (d < -2) { jolt(o, (n.x * c - n.z * s) * -d, (n.x * s + n.z * c) * -d); o.clunk = -d; } } }
    if (v > 1) for (const q of all) { if (q === o || !q.T) continue; const dx = q.x - o.x - K.x, dz = q.z - o.z - K.z, r = (o.l + q.l) / 2; if (dx * dx + dz * dz > r * r) continue; const a = Math.cos(angDiff(q.yaw, h)), l = Math.abs(dx * c - dz * s), g = Math.abs(dx * s + dz * c), ca = Math.abs(a), sa = Math.sqrt(1 - a * a); if (l > (o.w + q.w * ca + q.l * sa) / 2 || g > (o.l + q.l * ca + q.w * sa) / 2) continue; const d = hyp(dx, dz) || 1, ux = dx / d, uz = dz / d, w = K.vx * ux + K.vz * uz; if (w > .8) { shunt(q, ux, uz, w, 0, 0, MASS[o.k] || 1); K.vx -= ux * w * .8; K.vz -= uz * w * .8; o.clunk = w; } }
  }
  if (!o.turn) { const a = o.h ? 'x' : 'z', g = K[a]; o.s += g; o[a] += g; K[a] = 0; const N = o.next; if (N?.C && N.act !== 'u' && (o.s - N.C.c) * o.dir > 0) N.act = 's'; } // along the road it just stays where it was pushed to
  if (o.v > .2) { const ds = o.v * dt, k = 1 - Math.exp(-ds / 4.2), s = Math.sin(o.yaw), c = Math.cos(o.yaw), l = K.x * c - K.z * s; K.st = damp(K.st, clamp(-l / 4.2, -.5, .5) * Math.min(1, o.v / 2.5), 5, dt); K.x -= K.x * k; K.z -= K.z * k; K.r -= K.r * k * 1.3; if (hyp(K.x, K.z) < .02 && Math.abs(K.r) < .01 && Math.abs(K.st) < .01 && v < .02) { o.kn = null; return; } } else K.st = damp(K.st, 0, 5, dt);
}
/** a scooter that has gone over, and gets picked up again */
export function tip(o, dt) { const T = o.tip; if (T.t < .01 || T.a < 1.28 && !T.up) { T.v += dt * 9; T.a = Math.min(1.3, T.a + T.v * dt); T.t += dt; if (T.a >= 1.3) { T.hit = 1; T.a = 1.3; } } else { T.t += dt; if (T.t > T.T) { T.up = (T.up || 0) + dt / 1.3; T.a = 1.3 * (1 - ez(Math.min(1, T.up))); if (T.up >= 1) o.tip = null; } } o.stop = Math.max(o.stop || 0, .5); return T.a * T.s; }

// ================= bits of glass and trim =================
const NB = 90;
class Bits {
  constructor(scene) {
    const g = new GB(); g.geo(new THREE.TetrahedronGeometry(.5, 0), new THREE.Matrix4().makeScale(1, .35, .7), [1, 1, 1], 0, [1, 0]); this.m = new THREE.InstancedMesh(g.build(), material({ COLONLY: 1 }), NB); this.m.frustumCulled = false; this.m.setColorAt(0, new THREE.Color()); this.m.count = 0; scene.add(this.m); this.p = []; this.D = new THREE.Object3D(); this.C = new THREE.Color();
  }
  add(x, y, z, vx, vy, vz, s, c, T = 5) { if (this.p.length >= NB) this.p.shift(); this.p.push({ x, y, z, vx, vy, vz, s, c, t: 0, T, a: rnd(0, 6), b: rnd(0, 6), w: rnd(-14, 14), g: Math.max(0, heightAt(x, z, y + .5) + kerbAt(x, z, y + .5)) }); }
  step(dt) {
    if (!this.p.length) { if (this.m.count) this.m.count = 0; return; } let n = 0; this.p = this.p.filter(p => (p.t += dt) < p.T); for (const p of this.p) { if (p.y > p.g + .02 || p.vy > 0) { p.vy -= 15 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += p.w * dt; p.b += p.w * .7 * dt; if (p.y <= p.g + .02) { p.y = p.g + .02; if (p.vy < -2) { p.vy *= -.28; p.vx *= .55; p.vz *= .55; p.w *= .5; } else { p.vy = 0; p.a = 0; } } } const D = this.D; D.position.set(p.x, p.y, p.z); D.rotation.set(p.a, p.b, 0); D.scale.setScalar(p.s * Math.min(1, (p.T - p.t) * 2)); D.updateMatrix(); this.m.setMatrixAt(n, D.matrix); this.m.setColorAt(n++, this.C.set(p.c)); }
    this.m.count = n; this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true;
  }
}

// ================= what is said =================
const BUMP = ['Hey. Watch where you\'re going.', 'Careful!', 'Do you mind?', 'You almost knocked me over.', 'In a hurry, are you?', 'There\'s plenty of room on this sidewalk.'];
const MISS = ['Slow down! You almost hit me!', 'Are you crazy? There are people here!', 'You could have killed somebody!', 'Look at the road, not at your phone!'];
const HURT = ['My leg! You drove right into me!', 'Somebody call an ambulance!', 'What\'s wrong with you? Didn\'t you see me?', 'Don\'t move them! Is anybody a doctor?', 'I got your plate number!'];
const OWNER = ['Look at my car! Do you know what that\'s going to cost me?', 'You drove straight into me. Have you been drinking?', 'I just finished paying for this car. Last month.', 'I was standing still! How do you hit a car that\'s standing still?', 'That\'s the second time this year. The second time!', 'I can\'t afford this. I drive twelve hours a day as it is.'];
const LEAVE = ['Forget it. Just go. I\'m already late for work.', 'I\'m not calling anybody. I know what kind of car that is.', 'You know what, I don\'t want to know who you are. Go.', 'Next time I call the police.'];

export class Knocks {
  constructor(c) { Object.assign(this, c); this.bits = new Bits(this.scene); this.t = 0; this.q = {}; this.hits = []; this.crowd.kn = this; this.traffic.kn = this; this.movers = []; }
  /** nothing else going on that this would get in the way of */
  calm() { const S = this.S; return S.mode === 'ride' && !this.world.frozen && !this.brawl.on && !this.chaser.on && !this.law.heat && !this.jobs.job?.('x') && !this.rider.car?.guest; /* somebody else is driving */ }
  say(who, list, gap = 7) { if (!this.calm() || (this.q.say || 0) > this.t) return; this.q.say = this.t + gap; let l = one(list); if (l === this.q.last) l = one(list); this.q.last = l; this.ui.toast(who, l, 3000); }
  /** sparks and pieces where two hard things met. (nx, nz) points away from whatever was hit */
  burst(x, y, z, nx, nz, k, paint) {
    const c = this.cam.position; if (hyp(x - c.x, z - c.z) > 70) return; const n = Math.min(16, 3 + k * 1.1 | 0); for (let i = 0; i < n; i++) { const a = Math.atan2(nx, nz) + rnd(-1.3, 1.3), v = rnd(1.5, 3 + k * .5); this.kegs.spark(x, y + rnd(-.15, .25), z, Math.sin(a) * v, rnd(.5, 3), Math.cos(a) * v, rnd(.14, .34), rnd(.2, .6), 9); }
    if (k > 4) for (let i = 0; i < Math.min(18, k * 1.3); i++) { const a = Math.atan2(nx, nz) + rnd(-1.5, 1.5), v = rnd(.8, 2 + k * .3), g = i % 3; this.bits.add(x + rnd(-.2, .2), y + rnd(-.1, .3), z + rnd(-.2, .2), Math.sin(a) * v, rnd(1, 3.6), Math.cos(a) * v, g ? rnd(.05, .11) : rnd(.09, .22), g === 1 ? '#bfe4ea' : g ? '#e8ecee' : i % 2 ? '#1c1e22' : paint || '#8d959c', rnd(4, 7)); }
    if (k > 7) for (let i = 0; i < 4; i++) this.drive.puffs.up.add(x + rnd(-.3, .3), y + .1, z + rnd(-.3, .3), nx * rnd(.3, 1.4), rnd(.3, .9), nz * rnd(.3, 1.4), .4, 1.5, .9, .28, [.62, .62, .64]);
  }
  /** you hit a car in traffic */
  car(o, nx, nz, into, cx, cz) {
    if (into < 1.3 || (o.hitT || 0) > this.t) return; o.hitT = this.t + .28; const r = this.rider, C = r.car, m = C ? MASS[C.k] || 1 : .4; shunt(o, nx, nz, into, cx, cz, m); const y = o.k === 'scoot' ? .5 : .62; this.burst(o.x + cx, y, o.z + cz, -nx, -nz, into, o.hex);
    if (C) act(this.walk.foot.m, 'jolt'); const far = hyp(o.x - r.x, o.z - r.z); if (into > 3) setTimeout(() => this.snd.horn?.(false, far), 500 + Math.random() * 500);
    if (into > 4.5 && o.k !== 'scoot' && o.k !== 'bus' && o.k !== 'police' && !this.d && (this.q.drv || 0) < this.t && this.calm() && Math.random() < .7) this.d = { o, t: 0, s: 'wait', T: rnd(1.1, 1.8), cx, cz }; else if (o.k === 'scoot' && into > 3.4) { this.snd.yelp?.(); this.say('The rider', HURT); }
    if (o.k === 'police' && into > 4 && this.calm()) this.law.call(1);
  }
  /** you hit something of your own size that stands in the street, or a car that is after you */
  bump(V, nx, nz, into, x, z) { if (into < 1.3 || (V.hitT || 0) > this.t) return; V.hitT = this.t + .28; const s = Math.sin(V.h), c = Math.cos(V.h); jolt(V, (nx * c - nz * s) * into * .7, (nx * s + nz * c) * into * .7); V.wob = Math.min(1, into * .12); this.burst(x, (V.y || 0) + .62, z, -nx, -nz, into, V.color); }
  /** your own vehicle has hit something: it rocks, and so do you */
  own(V, n, into, wall) {
    const r = this.rider, s = Math.sin(r.h), c = Math.cos(r.h); if (V) { jolt(V, (n.x * c - n.z * s) * into * .75, (n.x * s + n.z * c) * into * .75); if (into > 3 && this.walk.foot.m.joints) act(this.walk.foot.m, 'jolt'); } if (!wall || into < 2.4) return; const w = V ? V.w / 2 : .3, l = V ? V.l / 2 : .9, a = n.x * s + n.z * c, b = n.x * c - n.z * s, fx = Math.abs(a) > .5 ? -Math.sign(a) * l : 0, sx = Math.abs(b) > .4 ? -Math.sign(b) * w : 0; this.burst(r.x + s * fx + c * sx, (r.y || 0) + (V ? .6 : .5), r.z + c * fx - s * sx, n.x, n.z, into, V?.color);
  }
  // ---- somebody on foot (the crowd calls these)
  bumped(p, me) { if (!me.me) return; const f = this.walk.foot; if (me.foot && !this.brawl.on) { f.v *= .55; if (f.v > 1.4 && !f.act) act(f.m, 'brush'); } this.snd.thud?.(.22); if (Math.random() < .55) this.say('A passer-by', BUMP); }
  missed(p, me) { if (!me.me) return; if ((this.q.y || 0) < this.t) { this.q.y = this.t + .5; this.snd.yelp?.(); } if (Math.random() < .3) this.say('A passer-by', MISS, 9); }
  hit(p, me, into) {
    const d = hyp(p.x - this.cam.position.x, p.z - this.cam.position.z); if (d < 40) { this.snd.thud?.(clamp(.35 + into * .03, .3, .9)); this.snd.yelp?.(); } if (!me.me) return; const r = this.rider, C = r.car; r.shake = Math.max(r.shake || 0, C ? .18 : .4); if (C) { r.v *= .93; jolt(C, 0, -into * .3); this.drive.hurt(C, .15); } else { r.v *= .6; r.wob = 1; r.drift = 0; r.charge = 0; }
    this.say('A passer-by', HURT, 8); if (!this.calm()) return; this.hits = this.hits.filter(t => this.t - t < 40); this.hits.push(this.t); if (this.hits.length >= 3) { this.hits.length = 0; this.law.call(1); }
  }
  landed(p) { if (hyp(p.x - this.cam.position.x, p.z - this.cam.position.z) < 22) this.snd.thud?.(.35); }
  /** something went off: whoever was close is thrown down */
  boom(x, z, y = 0) { for (const p of this.crowd.p) { if (!p.vis || Math.abs((p.low ?? 0) - y) > 3) continue; const dx = p.x - x, dz = p.z - z, d = hyp(dx, dz); if (d < 5.5) fell(p, p.x, p.z, dx / (d || 1) * (9 - d), dz / (d || 1) * (9 - d), 13 - d * 1.4); else if (d < 11) shove(p, p.x, p.z, dx / d * 2.4, dz / d * 2.4, 2); } for (const o of this.traffic.v) { const dx = o.x - x, dz = o.z - z, d = hyp(dx, dz); if (d < 8) shunt(o, dx / (d || 1), dz / (d || 1), 10 - d, 0, 0, 1.5); } }
  /** whoever was driving gets out, looks at it, tells you what they think, and drives on. Meanwhile their car is one with doors that open and nobody in it */
  driver(dt) {
    const d = this.d; if (!d) return; const o = d.o, S = this.S, me = S.foot ? this.walk.foot : this.rider, here = this.traffic.v.includes(o); d.t += dt; if (here) o.stop = Math.max(o.stop || 0, .8); const far = hyp(o.x - me.x, o.z - me.z), a = d.a, M = d.M, C = this.rider.car, e = d.e || 1;
    if (M) { Object.assign(M, { x: o.x, z: o.z, h: o.yaw, y: o.y || .015, jr: o.jr || 0, jp: o.jp || 0, vr: 0, vp: 0 }); M.pose(dt); }
    const off = () => { d.a?.off(); M?.off(); o.hide = 0; this.d = null; this.q.drv = this.t + 14; };
    if (!here) { if (a) { this.drive.run.push({ a, t: 1, h: Math.atan2(a.x - me.x, a.z - me.z) }); d.a = null; } off(); return; }
    const side = (k = .55, z = .35) => { const s = Math.sin(o.yaw), c = Math.cos(o.yaw), x = (o.w / 2 + k) * (d.e || 1); return [o.x + x * c + z * s, o.z - x * s + z * c]; };
    if (d.s === 'wait') {
      if (far > 40 || !this.calm()) { this.d = null; return; } if (o.v > .1 || o.kn && hyp(o.kn.vx, o.kn.vz) > .1) d.t = Math.min(d.t, d.T - .5); if (d.t < d.T) return;
      const shut = () => { const [x, z] = side(), q = { x, z }; return collide(q, .26) || this.traffic.v.some(p => p !== o && hyp(p.x - x, p.z - z) < p.w + .6) || C && hyp(C.x - x, C.z - z) < C.w; }; if (shut()) { this.d = null; return; }
      const m = d.M = new Machine(this.scene, o.k, o.hex), [x, z] = side(); m.put(o.x, o.z, o.yaw, o.y || .015); m.t = 0; o.hide = 1; const f = m.seat(0); d.a = new Actor(this.scene, randomLook(rng(Math.random() * 1e6 | 0)), f[0], f[2], o.yaw, f[1]); snap(d.a.m, 'drive'); base(d.a.m, 'drive'); d.from = f; d.to = [x, z]; d.s = 'door'; d.t = 0; return;
    }
    if (d.s === 'door') { M.open = 1; a.y = d.from[1]; a.put(); if (d.t > .35) { d.s = 'out'; d.t = 0; base(a.m, null); act(a.m, 'swing', { T: .34 }); this.snd.thud?.(.3); } return; }
    if (d.s === 'out' || d.s === 'in') {
      if (d.s === 'in' && !d.in) { d.in = 1; d.to = [a.x, a.z]; d.from = M.seat(0); d.g = a.y; base(a.m, 'drive'); act(a.m, 'swing', { T: .34 }); } const k = Math.min(1, d.t / .72), u = ez(d.s === 'out' ? k : 1 - k), g = Math.max(0, heightAt(...d.to)) + kerbAt(...d.to); a.x = d.from[0] + (d.to[0] - d.from[0]) * u; a.z = d.from[2] + (d.to[1] - d.from[2]) * u; a.y = d.from[1] + (g - d.from[1]) * u + Math.sin(k * PI) * .1; a.yaw += angDiff(a.yaw, d.s === 'out' ? o.yaw + PI / 2 * e : o.yaw) * Math.min(1, dt * 8); a.put(); a.m.walk(.05);
      if (k >= 1) { if (d.s === 'in') { d.s = 'shut'; d.t = 0; M.open = 0; } else { a.fixY = false; d.s = 'look'; d.t = 0; } } return;
    }
    if (d.s === 'shut') { a.put(); if (d.t > .6) { this.snd.thud?.(.35); o.stop = .7; off(); } return; }
    // round to where it hurts, then to you
    const go = (x, z, sp, near) => {
      const dx = x - a.x, dz = z - a.z, L = hyp(dx, dz); if (L <= near) { a.v = damp(a.v, 0, 9, dt); return true; } let h = Math.atan2(dx, dz); const q = this.drive.round(a, x, z, null), s = Math.sin(o.yaw), c = Math.cos(o.yaw), X = a.x + dx / L * .5 - o.x, Z = a.z + dz / L * .5 - o.z, lx = X * c - Z * s, lz = X * s + Z * c; if (q) h = Math.atan2(q[0] - a.x, q[1] - a.z); if (Math.abs(lx) < o.w / 2 + .3 && Math.abs(lz) < o.l / 2 + .3) h = Math.abs(lx) > o.w / 2 - .1 ? o.yaw + (dx * s + dz * c > 0 ? 0 : PI) : Math.atan2(c * Math.sign(lx || 1), -s * Math.sign(lx || 1));
      a.v = damp(a.v, sp, 6, dt); a.turn(h, dt); const n = { x: a.x + Math.sin(h) * a.v * dt, z: a.z + Math.cos(h) * a.v * dt }; collide(n, .26); this.drive.boxPush(n, o, .28, .05); if (C) this.drive.boxPush(n, C, .28, .05); a.x = n.x; a.z = n.z; return false;
    };
    if (far > 34 && d.s !== 'back') { d.s = 'back'; d.t = 0; rest(a.m); }
    if (d.s === 'look') { const x = o.x + d.cx * 1.25 + (d.to[0] - o.x) * .5, z = o.z + d.cz * 1.25 + (d.to[1] - o.z) * .5; if (go(x, z, 1.9, .7) || d.t > 4) { a.v = damp(a.v, 0, 9, dt); a.turn(Math.atan2(o.x + d.cx - a.x, o.z + d.cz - a.z), dt); if (!d.lk) { d.lk = d.t; act(a.m, 'heart'); } if (d.t > d.lk + 1.3) { d.s = 'tell'; d.t = 0; } } }
    else if (d.s === 'tell') { const at = go(me.x, me.z, 1.9, 2.1 + (S.foot ? 0 : me.w || 1)) || d.t > 2.2; if (at) { a.v = damp(a.v, 0, 9, dt); a.turn(Math.atan2(me.x - a.x, me.z - a.z), dt); if (!d.sd) { d.sd = d.t; this.q.say = 0; this.say('The driver', OWNER); act(a.m, 'fist'); act(a.m, 'point', { after: 1 }); act(a.m, 'no', { after: 1 }); } if (d.t > d.sd + 4.6 && !d.s2) { d.s2 = 1; this.q.say = 0; this.say('The driver', LEAVE); act(a.m, 'shrug'); } if (d.t > d.sd + 6.4) { d.s = 'back'; d.t = 0; } } }
    else if (d.s === 'back') { const [x, z] = side(); if (go(x, z, 2.1, .3) || d.t > 7) { d.s = 'in'; d.t = 0; a.fixY = true; } }
    a.step(dt);
  }
  /** who is moving through the streets and could run into somebody */
  step(dt, focus) {
    this.t += dt; const M = this.movers; M.length = 0; const S = this.S, w = this.walk.foot, r = this.rider; if (S.mode !== 'title') { if (S.foot) { if (!w.room || w.room.street) M.push({ me: 1, foot: 1, x: w.x, z: w.z, y: w.y || 0, h: w.va ?? w.h, v: w.real || 0, w: .5, l: .5 }); } else if (!r.car || r.car.q.med === 'road') M.push({ me: 1, x: r.x, z: r.z, y: r.y || 0, h: r.h, v: r.v, w: r.w, l: r.l }); } for (const V of this.drive.theirs()) if (V.q.med === 'road') M.push(V); const B = this.crowd.blocks ||= []; B.length = 0; for (const V of this.drive.list) if (V.q.med !== 'water' && !V.npc && !V.gone1 && Math.abs(V.v) < 2.5 && Math.abs(V.x - focus.x) + Math.abs(V.z - focus.z) < 150) B.push(V);
    for (const o of this.traffic.v) { if (o.tip?.hit) { o.tip.hit = 0; const d = hyp(o.x - focus.x, o.z - focus.z); if (d < 40) this.snd.clack?.(); } if (o.clunk) { if (hyp(o.x - focus.x, o.z - focus.z) < 40) { this.snd.hit(o.clunk); this.burst(o.x, .6, o.z, rnd(-1, 1), rnd(-1, 1), o.clunk, o.hex); } o.clunk = 0; } }
    this.driver(dt); this.bits.step(dt);
  }
  reset() { if (this.d) { this.d.a?.off(); this.d.M?.off(); this.d.o.hide = 0; this.d = null; } this.hits.length = 0; this.bits.p.length = 0; for (const p of this.crowd.p) p.kn = null; for (const o of this.traffic.v) { o.kn = o.tip = null; o.stop = 0; } }
}

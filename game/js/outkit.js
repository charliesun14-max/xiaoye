// What everything you do out in the street has in common: where you stand, what the camera sees, and people who stop walking to be people you can see move.
// The buttons, the score at the top and the end of a game are the arena's (sport.js). Each game here is one more of its "v" games: begin intro things view board labels hint won told leave.
import { THREE, clamp } from './core.js';
import { solidsNear, bars } from './plan.js';
import { person } from './models.js';
import { hand } from './pose.js';
import { U } from './render.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z), hyp = Math.hypot, pick = l => l[Math.random() * l.length | 0], PI = Math.PI;
/** can somebody stand here? */
export const clear = (x, z, m = .34) => !solidsNear(x, z).some(s => s.h > .3 && bars(s, .1) && x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m);

export class Out {
  constructor(A, id) { this.A = A; this.id = id; this.quiet = 1; this.fans = { heat: 0, uTo: 0, cheer() { } }; this.g = new THREE.Group(); this.g.visible = false; A.scene.add(this.g); this.t = 0; }
  /** put the game down at a spot in the street: R is its record, (x, z) your place in it. What's in front of the spot is +z */
  at(R, x, z) { this.R = R; const [a, b] = this.A.inner.world(R, x, z); this.g.position.set(a, R.fy, b); this.g.rotation.y = R.yaw; this.g.visible = true; this.g.updateMatrixWorld(true); this.o = [x, z]; }
  /** a place in the game, in the world */
  world(x, z) { const v = V(x, 0, z).applyMatrix4(this.g.matrixWorld); return [v.x, v.z]; }
  /** you, in the clothes you have on */
  mine() { const A = this.A, f = A.walk.foot, l = { ...f.m.look, detail: 1 }, m = A.body('ox', l, 1); if (m.parent !== this.g) this.g.add(m); m.visible = true; m.position.set(0, 0, 0); m.rotation.y = 0; m.walk(.06); return this.me = m; }
  /** the people who belong to this spot get up and get bodies of their own for as long as you play */
  wake(R, keep = () => 1) {
    const B = R.built, ix = B.g.children[0].geometry.index, out = []; this.B = B; this.was = B.people; for (const p of B.people) { const F = p.F; if (!F || !keep(p, F)) continue; if (p.lv && F.keep) ix.array.set(F.keep, F.i0); F.all ||= ix.array.slice(F.i0, F.i2); ix.array.fill(0, F.i0, F.i2); ix.addUpdateRange(F.i0, F.i2 - F.i0); for (const k of [1, 2]) if (p.ms?.[k]) p.ms[k].visible = false; p.lv = 0; const m = person({ ...F.look, h: F.s, detail: 1 }); m.position.set(F.x - this.o[0], 0, F.z - this.o[1]); m.rotation.y = F.yaw; m.walk(.06); this.g.add(m); out.push(m); }
    ix.needsUpdate = true; B.people = B.people.filter(p => !p.F || !keep(p, p.F)); this.up = { ix, L: this.was.filter(p => p.F && keep(p, p.F)) }; return out;
  }
  sleep(L) { const { up, B } = this; if (up) { for (const p of up.L) { up.ix.array.set(p.F.all, p.F.i0); up.ix.addUpdateRange(p.F.i0, p.F.i2 - p.F.i0); } up.ix.needsUpdate = true; B.people = this.was; this.up = null; } for (const m of L || []) { this.g.remove(m); m.geometry.dispose(); } }
  /** whoever runs the place, with a body you can move about */
  host(R) { const K = R.built.keep; if (!K) return null; const m = this.hs = person({ hair: '#17141a', shirt: '#e8e4da', pants: '#2a2d38', ...K.look, detail: 1 }), p = V(K.x, R.fy, K.z).applyMatrix4(this.g.matrixWorld.clone().invert()); m.position.set(p.x, 0, p.z); m.rotation.y = K.yaw - R.yaw; m.walk(.06); this.g.add(m); if (K.m) K.m.visible = false; this.hk = K; return m; }
  unhost() { if (!this.hs) return; this.g.remove(this.hs); this.hs.geometry.dispose(); if (this.hk?.m) this.hk.m.visible = true; this.hs = this.hk = null; }
  /** what to press, in the words of whatever is in your hands */
  key(touch, pad, keys) { const A = this.A; return A.inp.touch ? touch : A.pad()?.on ? A.pad().word(pad) : keys; }
  step() { }
  things() { }
  intro(dt) { const o = this.A.on; this.things(dt, o.G); if (o.t > (this.inT || 1.6) || o.t > .5 && this.A.ctl?.shootP) { o.st = 'play'; this.A.locked = 1; } }
  labels() { return [null, null, null]; }
  rules() { this.A.walk.say('How to play', '', this.how()); }
  /** a bar you have to keep inside its green part, or null. k from 0 to 1 */
  gauge(k, a = 0, b = 1, hot = 0) { let e = this.el; if (!e) { e = this.el = document.createElement('div'); e.id = 'oaG'; e.innerHTML = '<u></u><i></i>'; document.body.append(e); } e.classList.toggle('on', k !== null); if (k === null) return; e.classList.toggle('hot', !!hot); e.firstChild.style.left = a * 100 + '%'; e.firstChild.style.width = (b - a) * 100 + '%'; e.lastChild.style.left = clamp(k, 0, 1) * 100 + '%'; }
  leave() { this.gauge(null); this.me.visible = false; this.g.visible = false; const [x, z] = this.exit || [0, .5], w = this.world(x, z); return [w[0], w[1], this.R.yaw + (this.exh ?? PI)]; }
}
/** a line through points that moves every frame */
export function cord(n, c, w = .004) {
  const p = new Float32Array(n * 6), geo = new THREE.BufferGeometry(), id = []; geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); for (let i = 0; i < n - 1; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); geo.setIndex(id);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .8, side: 2 })); m.frustumCulled = false; m.set = (P, eye) => { const a = geo.attributes.position; for (let i = 0; i < n; i++) { const q = P[Math.min(i, P.length - 1)], d = Math.max(.6, hyp(q[0] - eye.x, q[1] - eye.y, q[2] - eye.z)), k = w * Math.max(1, d * .3); a.setXYZ(i * 2, q[0] - k, q[1], q[2]); a.setXYZ(i * 2 + 1, q[0] + k, q[1] + k, q[2]); } a.needsUpdate = true; }; return m;
}
/** a ring that spreads on water */
export function ripple(g, n = 5) { const L = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(.8, .9, 28), new THREE.MeshBasicMaterial({ color: '#cfe8f4', transparent: true, opacity: 0, depthWrite: false, side: 2 })); m.rotation.x = -PI / 2; m.visible = false; m.t = 9; g.add(m); return m; }); let i = 0; return { put(x, y, z, s = 1) { const m = L[i++ % n]; m.position.set(x, y, z); m.t = 0; m.s = s; m.visible = true; }, step(dt) { for (const m of L) if (m.visible) { m.t += dt / 1.5; m.scale.setScalar(m.s * (.15 + m.t)); m.material.opacity = .5 * (1 - m.t); if (m.t > 1) m.visible = false; } }, off() { for (const m of L) m.visible = false; } }; }
export { U };
/** set a body's joints yourself, for as long as nothing else moves it */
export function put(m, V) { for (let j = 0; j < 4; j++) { const b = m.joints[j]; for (let i = 0; i < 4; i++) b.array[i] = V[j * 4 + i]; b.needsUpdate = true; } }
/** bend an arm so that its hand is at p, measured in the body's own space. side: 0 right, 1 left */
const elbow = (V, side) => { const i = side * 4, g = side ? 1 : -1, rot = (a, b, t) => [a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t)]; let x = g * .178, y = -.262, z = 0, t; [t, y] = rot(0, y, Math.max(0, V[i + 2]) * g); x += t; [y, z] = rot(y, z, V[i]); y += 1.36; [t, z] = rot(x - g * .178, z, Math.max(0, -V[i + 2]) * 1.6 * g); x = t + g * .178; const c = Math.cos(V[13]), s = Math.sin(V[13]); t = x * c + z * s; z = z * c - x * s; x = t; [y, z] = rot(y - .9, z, V[3]); return [x, y + .9 - V[12], z]; };
/** el: where the elbow should rest, if it matters */
export function grab(V, side, p, el) { const i = side * 4, cost = () => { const h = hand(V, side); return (h[0] - p[0]) ** 2 + (h[1] - p[1]) ** 2 + (h[2] - p[2]) ** 2 + (V[i + 1] + 1.2) ** 2 * .0006 + V[i + 2] ** 2 * .0004 + (el ? ((h, e) => (e[0] - h[0]) ** 2 + (e[1] - h[1]) ** 2 + (e[2] - h[2]) ** 2)(elbow(V, side), el) * .3 : 0); }; let c = cost(), s = .3; for (let n = 0; n < 16; n++) { for (const k of [0, 1, 2]) for (const d of [-s, s]) { const v = V[i + k], w = clamp(v + d, [-3, -2.4, -1.1][k], [1.2, 0, 1.6][k]); V[i + k] = w; const e = cost(); if (e < c) c = e; else V[i + k] = v; } s *= .74; } return Math.sqrt(c); }

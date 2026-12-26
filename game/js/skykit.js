// What the three things you can do outside the towers have in common: a camera of their own that starts from wherever you were looking, wind in your ears, and a body on a pivot.
import { THREE, clamp, lerp, smooth, damp } from './core.js';
import { Out, V, put, cord } from './outkit.js';
import { posture } from './patrons.js';
import { person } from './models.js';

const A0 = new THREE.Vector3(), M0 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), { min, max, random, hypot: hyp } = Math;
export class High extends Out {
  constructor(A, id, tw, key) { super(A, id); this.tw = tw; this.R = tw.rooms[key]; this.g.visible = false; this.q = new THREE.Quaternion(); this.eye = new THREE.Vector3(); this.to = new THREE.Vector3(); this.up = new THREE.Vector3(0, 1, 0); this.fv = 62; }
  /** the start of every one of them */
  open(o) { const A = this.A, c = A.cam; this.R = o.R; this.eye0 = c.position.clone(); this.q0 = c.quaternion.clone(); this.f0 = c.fov; this.g.position.set(0, 0, 0); this.g.rotation.set(0, 0, 0); this.g.visible = true; this.g.updateMatrixWorld(true); this.cam2 = 0; this.fresh = 1; this.k = 0; }
  /** the thing the framework wants to know about a game */
  game(more, step) { return this.G = { on: 1, phase: 'live', free: 1, P: [], stat: [[]], score: [0, 0], gym: 1, b: { x: 0, y: -9, z: 0 }, me: { m: this.me, x: 0, y: 0, z: 0 }, has: 0, pts: 0, step, ...more }; }
  /** a body whose middle is where you say, so that it can turn over */
  doll(m, h = .95) { const p = new THREE.Group(), s = m.scale.y; m.position.set(0, -h * s, 0); m.rotation.set(0, 0, 0); m.visible = true; p.add(m); this.g.add(p); m.jv = Float32Array.from(posture('stand', undefined, 1, .5)); put(m, m.jv); p.m = m; return p; }
  mine() { const f = this.A.walk.foot, m = this.A.body('sky' + this.id, { ...f.m.look, detail: 1 }, 1); m.scale.copy(f.m.scale); m.visible = true; return this.me = m; }
  other(look) { return person({ pants: '#23262c', ...look, detail: 1 }); }
  /** arms r and l: [how far forward and up, elbow, out to the side], legs the same, all at once and gently */
  limbs(m, T, k, dt) { const v = m.jv; for (const i in T) v[i] = damp(v[i], T[i], k, dt); put(m, v); }
  /** where you are, for the city: what's near gets drawn, and what you hear */
  here(x, y, z, room) { const f = this.A.walk.foot; f.x = x; f.y = y; f.z = z; f.room = room || null; }
  /** wind past your ears, and a low note under it. v: 0 to 1 */
  wind(v, low = 0) { const s = this.A.snd; if (!s.ok) return; if (!this.nd) { const c = s.c, mk = (type, f, q) => { const o = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); o.buffer = s.nb; o.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; o.connect(b); b.connect(g); g.connect(s.sfx); o.start(0, random()); return [g.gain, b.frequency]; }; this.nd = [mk('bandpass', 500, .7), mk('lowpass', 160, 1)]; } const t = s.c.currentTime; this.nd[0][0].setTargetAtTime(v * v * .5 + v * .05, t, .12); this.nd[0][1].setTargetAtTime(320 + v * 1300, t, .12); this.nd[1][0].setTargetAtTime(low, t, .1); }
  /** set the camera: eye, to and up are world places. k below 1 is still on its way from where you stood */
  shoot(cam, dt, soft = 14) {
    M0.lookAt(this.eye, this.to, this.up); Q0.setFromRotationMatrix(M0); if (this.fresh) { this.q.copy(Q0); this.fresh = 0; } else this.q.slerp(Q0, 1 - Math.exp(-dt * soft)); let f = this.fv + (cam.aspect < 1 ? 16 : 0); A0.copy(this.eye); Q0.copy(this.q); if (this.k < 1) { A0.lerpVectors(this.eye0, this.eye, this.k); Q0.copy(this.q0).slerp(this.q, this.k); f = lerp(this.f0, f, this.k); }
    cam.position.copy(A0); cam.quaternion.copy(Q0); cam.up.copy(UP); if (Math.abs(cam.fov - f) > .05) { cam.fov = this.k < 1 ? f : damp(cam.fov, f, 6, dt); cam.updateProjectionMatrix(); } this.A.eye.copy(A0); this.A.look.copy(this.to).sub(this.eye).add(A0);
  }
  view() { return [V(0, 2, 0), V(0, 2, 1), 60]; }
  /** back into the room, at x and z of it, looking yaw */
  back(x, z, yaw) { this.gauge(null); if (this.me) this.me.visible = false; this.g.visible = !!this.keepOn; this.wind(0); this.A.cam.up.copy(UP); const [a, b] = this.A.inner.world(this.R, x, z); this.A.walk.foot.y = this.R.fy; return [a, b, this.R.yaw + yaw, this.R]; }
}
export { cord, V, put };

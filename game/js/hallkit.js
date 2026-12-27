// The games inside the garden's halls. They're the arena's kind of game (outkit.js), only played under a roof: a game's own space is the room's, x along the front and z back from it.
import { THREE, clamp, damp } from './core.js';
import { person } from './models.js';
import { material } from './render.js';
import { posture } from './patrons.js';
import { idle } from './acts.js';
import { Out, V, pick, PI, put, grab } from './outkit.js';

export { V, pick, PI, put, grab };
/** the stuff things are made of when they move about in a room: plain colors, lit the way that room is */
export const stuff = B => { const m = B.stuff ||= material({ COLONLY: 1, INDOOR: 1 }); if (!m.uniforms.uRc) { const u = m.uniforms; u.uRc = { value: V(1, 1, 1) }; u.uRa = { value: V(.3, .3, .3) }; u.uRo = { value: 1 }; u.uRn = { value: V(0, 0, 0) }; u.uRm = { value: V(0, 0, 0) }; person.light(m, B.mat.uniforms); } return m; };
export class Hall extends Out {
  /** the light of the room, for a body */
  inn(m) { const R = this.R; if (m.hall !== R.built.mat) { m.hall = R.built.mat; m.material = person.indoor(R.built.mat.uniforms); } if (m.parent !== this.g) this.g.add(m); m.visible = true; return m; }
  at(R) { if (!R.built) this.A.inner.build(R); /* nobody plays in a room that's only half there */ this.R = R; this.g.position.set(R.x, R.fy, R.z); this.g.rotation.y = R.yaw; this.g.visible = true; this.g.updateMatrixWorld(true); this.o = [0, 0]; this.hist = this.A.walk.foot; const f = this.hist, d = [f.x - R.x, f.z - R.z]; this.exit = [clamp(d[0] * R.tx + d[1] * R.tz, .5, R.w - .5), clamp(d[0] * R.nx + d[1] * R.nz, -R.D + .5, -.5)]; this.exh = f.yaw - R.yaw; }
  mine() { const f = this.A.walk.foot, m = this.A.body('gx', { ...f.m.look, detail: 1 }, 1); m.scale.copy(f.m.scale); return this.me = this.inn(m); }
  /** somebody else you can see move */
  one(key, look) { return this.inn(this.A.body('g' + key, { hair: '#17141a', shirt: '#4a5a6a', pants: '#23262c', ...look, detail: 1 }, 1)); }
  /** everybody who's on their feet can cheer */
  wake(R, near = () => 1) { const L = super.wake(R, (p, F) => F.V[12] < .1 && near(F)); for (const m of L) { m.material = person.indoor(R.built.mat.uniforms); idle(m, ['shift', 'fold', 'look'], 6); } return this.L = L; }
  shout(l, q, h = 1.95) { if (!q || !l) return; const p = V(q.position.x, h, q.position.z).applyMatrix4(this.g.matrixWorld); this.A.walk.happen?.street?.shout?.(() => [p.x, p.y, p.z], l, 40); }
  stand(m, x, z, yaw) { m.position.set(x, 0, z); m.rotation.y = yaw; m.jv = Float32Array.from(posture('stand', undefined, 1, .2)); put(m, m.jv); return m; }
  leave() { this.sleep(this.L); this.L = null; const a = super.leave(); return [a[0], a[1], a[2], this.R]; }
}
/** move joints towards where they should be. to: { index: angle } */
export function ease(m, to, k, dt) { const v = m.jv; for (const i in to) v[i] = damp(v[i], to[i], k, dt); }
/** a note, and a wooden knock, and something dropped, from whatever the sound's made with */
export const knock = (s, f = 900, v = .2, w = 0) => { if (!s.ok) return; const t = s.c.currentTime + w; s.osc('triangle', f, t, .012, v, s.sfx, { d: .045, r: .03 }); s.noise(t, .035, v * .8, 'bandpass', f * 2.4, 2, s.sfx); };
export const bell = (s, f, v = .12, w = 0, r = 1.2) => { if (!s.ok) return; const t = s.c.currentTime + w; for (const [k, a] of [[1, 1], [2.76, .4], [5.4, .16]]) s.osc('sine', f * k, t, .02, v * a, s.rev || s.sfx, { a: .002, d: r / k ** .5, s: 0, r: .3 }); };
/** one plucked string */
export const pluck = (s, f, v = .16, w = 0, d = .7) => { if (!s.ok) return; const t = s.c.currentTime + w; s.osc('sawtooth', f, t, .02, v * .5, s.sfx, { a: .002, d, s: 0, r: .15, cut: f * 7, cutEnd: f * 1.4 }); s.osc('triangle', f, t, .02, v, s.sfx, { a: .002, d: d * 1.2, s: 0, r: .2 }); s.noise(t, .012, v * .5, 'highpass', 3000, .7, s.sfx); };

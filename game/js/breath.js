// Seoul and Shanghai are cold at night: you can see people breathe, and more of it when they talk. It borrows the street's own steam (street.js), so it costs nothing to draw.
import { THREE } from './core.js';
import { heightAt, kerbAt } from './plan.js';
const Y = new THREE.Vector3();
export class Breath {
  constructor(street, cam) { Object.assign(this, { street, cam, t: 0, w: new WeakMap() }); }
  /** one breath out of a mouth at x y z, facing yaw. k: how hard */
  out(x, y, z, yaw, k = 1) { const S = this.street; if (!S?.P) return; const p = S.P[S.ei = (S.ei + 1) % S.N], s = Math.sin(yaw), c = Math.cos(yaw), v = .5 * k; Object.assign(p, { x: x + s * .13, y, z: z + c * .13, l: 1, T: .8 + Math.random() * .5 * k, s: .13 + .07 * k * Math.random(), o: .1 + .09 * k, vx: s * v + (Math.random() - .5) * .08, vz: c * v + (Math.random() - .5) * .08 }); }
  body(m, k) { const h = m.scale.y, V = m.A?.V; m.getWorldPosition(Y); this.out(Y.x, Y.y + 1.53 * h - (V ? V[12] : 0), Y.z, m.rotation.y + (V ? V[13] + V[14] : 0), k); }
  /** me: your own body. talk: whoever is speaking now, and how far open their mouth is */
  step(dt, me, crowd, talk, hard = 0) {
    this.t += dt; const due = (o, gap) => { const n = this.w.get(o) ?? this.t + Math.random() * gap; if (this.t < n) { this.w.set(o, n); return 0; } this.w.set(o, this.t + gap * (.85 + Math.random() * .3)); return 1; };
    if (me?.visible && due(me, hard ? 1.1 : 3.3)) for (let i = 0; i < 3; i++) this.body(me, (hard ? 1.3 : .7) - i * .15); for (const [m, o] of talk) if (o > .35 && due(m, .16)) this.body(m, .5 + o * .6);
    const c = this.cam.position; let n = 0; for (const p of crowd?.p || []) { if (!p.vis || p.low !== undefined) continue; const d = Math.abs(p.x - c.x) + Math.abs(p.z - c.z); if (d > 12 || ++n > 10) continue; if (due(p, p.jog ? 1 : 3.6)) for (let i = 0; i < 2; i++) this.out(p.x, heightAt(p.x, p.z) + kerbAt(p.x, p.z) + 1.53 * (p.h || 1), p.z, p.yaw, p.jog ? 1.1 : .65); }
  }
}

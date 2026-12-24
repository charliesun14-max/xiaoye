// The scooter: input, physics, lean, and the camera that follows it.
import { THREE, clamp, lerp, damp, angDiff, smooth, TAU } from './core.js';
import { collide, heightAt, kerbAt, nearPath, HILL, rayClear, isMarket, EDGE } from './plan.js';
import { CITY } from './where.js';
import { fly } from './ramps.js';

const PI = Math.PI;
export class Input {
  constructor() {
    this.k = {}; this.steer = 0; this.gas = 0; this.brake = 0; this.tx = 0; this.touch = false; this.tb = 0; this.on = {};
    addEventListener('keydown', e => { if (e.target.closest?.('input,select')) return; const c = e.code; if (/^(Arrow|Space)/.test(c)) e.preventDefault(); if (!this.k[c]) this.on[c]?.(e); this.k[c] = 1; });
    addEventListener('keyup', e => { this.k[e.code] = 0; }); addEventListener('blur', () => { this.k = {}; });
  }
  read() {
    const k = this.k; let s = (k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0), g = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0), b = k.Space || k.ShiftLeft ? 1 : 0;
    const p = navigator.getGamepads?.().find?.(q => q && q.connected); if (p) { const ax = p.axes[0] || 0; if (Math.abs(ax) > .12) s = -ax; const rt = p.buttons[7]?.value || 0, lt = p.buttons[6]?.value || 0; if (rt > .05 || lt > .05) g = rt - lt; if (p.buttons[0]?.pressed || p.buttons[5]?.pressed) b = 1; for (const [i, c] of [[2, 'KeyE'], [3, 'KeyF'], [8, 'KeyB'], [9, 'Escape'], [4, 'KeyV']]) { const d = p.buttons[i]?.pressed; if (d && !(this.pb ||= {})[i]) this.on[c]?.(); (this.pb ||= {})[i] = d; } }
    if (this.touch) { s = this.tx; g = this.tg || (this.auto ? 1 : 0); b = this.tb; }
    this.pad = p ? [...p.axes] : null; this.pads = p ? p.buttons.map(q => q.pressed ? 1 : 0) : null; this.trig = p?.buttons[7]?.value > .4; this.trigX = !!p?.buttons[2]?.pressed; this.steer = s; this.gas = g; this.brake = b; return this;
  }
}

export class Rider {
  constructor(model) { this.m = model; this.x = -112; this.z = 172.5; this.y = 0; this.h = Math.PI / 2; this.va = this.h; this.v = 0; this.lean = 0; this.steer = 0; this.drift = 0; this.charge = 0; this.boost = 0; this.pitch = 0; this.shake = 0; this.spin = 0; this.wob = 0; this.w = .7; this.l = 1.9; this.odo = 0; }
  get yaw() { return this.h; }
  step(dt, inp, world) {
    if (this.car) return this.drive.step(this, dt, inp, world);
    const P = this.spill, off = world.frozen || P; if (P) { P.t += dt; const u = clamp((P.t - P.T) / .75, 0, 1); P.a = P.t < P.T ? Math.min(1.16, P.a + (P.v += dt * 10) * dt) : 1.16 * (1 - u * u * (3 - 2 * u)); if (u >= 1) this.spill = null; } // on its side, and picking it up
    const gas = off ? 0 : inp.gas, st = off ? 0 : inp.steer, br = off ? 1 : inp.brake;
    this.steer = damp(this.steer, st, 9, dt); const market = isMarket(this.x, this.z), max = (market ? 9.5 : 17.5) + (this.boost > 0 ? 8 : 0) + (market ? 0 : this.zip || 0);
    const wasD = this.drift; if (br && Math.abs(this.v) > 7.5 && Math.abs(this.steer) > .25 && !world.frozen) { if (!this.drift) this.drift = Math.sign(this.steer); } else if (!br || this.v < 4.5) this.drift = 0;
    if (wasD && !this.drift && !br) { if (this.charge > .55 && !market) { this.boost = clamp(this.charge * .85, .6, 1.8); world.event('boost', this.charge); } this.charge = 0; } if (this.drift) this.charge += dt * (Math.abs(angDiff(this.va, this.h)) * 1.6 + .25);
    this.boost -= dt;
    // speed
    if (this.fly) { } else if (gas > 0) this.v += (this.v < 0 ? 16 : 10.5 * (1 - Math.pow(Math.max(0, this.v) / max, 2.2)) * (this.boost > 0 ? 2.2 : 1)) * gas * dt; else if (gas < 0) this.v += (this.v > .3 ? -17 : -6) * -gas * dt; else this.v -= this.v * .42 * dt;
    if (br && !this.drift) this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v), (world.frozen ? 24 : 15) * dt); if (this.drift) this.v -= this.v * .16 * dt; if (this.v > max) this.v = damp(this.v, max, 2.6, dt); this.v = clamp(this.v, -3.4, 30);
    // steering: turns tighten when sliding
    const sp = Math.abs(this.v), rate = Math.min(2.5, sp * .62) / (1 + sp * .052) * (this.drift ? 1.62 : 1); this.h += this.steer * rate * dt * Math.sign(this.v || 1) * (this.fly ? .25 : 1);
    this.va += angDiff(this.va, this.h) * (1 - Math.exp(-(this.drift ? 1.9 : 10) * dt)); const px = this.x, pz = this.z; this.x += Math.sin(this.va) * this.v * dt; this.z += Math.cos(this.va) * this.v * dt; this.odo += sp * dt;
    // walls
    const n = (this.fly && this.y > 1 ? null : collide(this, .46)) || this.bounds(); if (n) this.bump(n, world, 1);
    const car = this.fly && this.y > 1.3 ? null : world.cars?.(this); if (car) this.bump(car, world, 1.25);
    // slope and kerb
    const Y = this.y + .3, gy = heightAt(this.x, this.z, Y) + kerbAt(this.x, this.z, Y), f = .65, hf = heightAt(this.x + Math.sin(this.h) * f, this.z + Math.cos(this.h) * f, Y), hb = heightAt(this.x - Math.sin(this.h) * f, this.z - Math.cos(this.h) * f, Y); if (!fly(this, gy, hf, dt, (hard, t, d) => { this.shake = Math.min(.8, hard * .08); this.wob = Math.min(1, hard * .12); world.landed?.(hard, t, d); })) { this.y = this.y < gy ? damp(this.y, gy, 26, dt) : damp(this.y, gy, 18, dt); this.slope = Math.atan2(hf - hb, f * 2); } if (!this.fly) this.v -= Math.sin(this.slope) * 3.4 * dt * (sp > .5 || gas ? 1 : 0);
    this.pose(dt, gas, br);
  }
  bounds() {
    if (CITY !== 'taipei') {
      const c = Math.hypot(this.x - HILL.x, this.z - HILL.z), R = HILL.none ? 0 : HILL.R - 5; if (c < R && c > 11.2) { const q = nearPath(this.x, this.z); if (q.d > 3.7) { if (c < 14) { const k = c - 11.2, nx = (HILL.x - this.x) / c, nz = (HILL.z - this.z) / c; this.x += nx * k; this.z += nz * k; return { x: nx, z: nz }; } if (q.d < 7 || c < R - 4) { const k = Math.min(q.d - 3.7, 1.2), dx = (q.x - this.x) / q.d, dz = (q.z - this.z) / q.d; this.x += dx * k; this.z += dz * k; return { x: dx, z: dz }; } const nx = (this.x - HILL.x) / c, nz = (this.z - HILL.z) / c; this.x += nx * (R - c); this.z += nz * (R - c); return { x: nx, z: nz }; } }
      for (const [k, a, b] of [['x', EDGE.x0, EDGE.x1], ['z', EDGE.z0, EDGE.z1]]) { const v = this[k], w = Math.min(Math.max(v, a + 1), b - 1); if (v !== w) { this[k] = w; const s = Math.sign(w - v); return k === 'x' ? { x: s, z: 0 } : { x: 0, z: s }; } } return null;
    }
    if (this.x > 298.5) { const c = Math.hypot(this.x - HILL.x, this.z - HILL.z); if (c < 11.2) return null; const q = nearPath(this.x, this.z); if (q.d > 3.7) { const dx = (q.x - this.x) / q.d, dz = (q.z - this.z) / q.d; if (c < 14) { const k = c - 11.2, nx = (HILL.x - this.x) / c, nz = (HILL.z - this.z) / c; this.x += nx * k; this.z += nz * k; return { x: nx, z: nz }; } this.x += dx * (q.d - 3.7); this.z += dz * (q.d - 3.7); return { x: dx, z: dz }; } }
    if (this.z > 263.5) { this.z = 263.5; return { x: 0, z: -1 }; } if (this.z < -263.5) { this.z = -263.5; return { x: 0, z: 1 }; } return null;
  }
  bump(n, world, k) {
    const vx = Math.sin(this.va) * this.v, vz = Math.cos(this.va) * this.v, into = -(vx * n.x + vz * n.z); if (into <= 0) return; const sp = Math.abs(this.v) || 1, frac = into / sp;
    let tx = vx + n.x * into * 1.12, tz = vz + n.z * into * 1.12; const s2 = Math.hypot(tx, tz) * (1 - frac * .42); if (frac < .93 && s2 > .6) { const a = Math.atan2(tx, tz) + (this.v < 0 ? Math.PI : 0); this.h += clamp(angDiff(this.h, a), -.5, .5) * .5; this.va = this.h; this.v = s2 * Math.sign(this.v); } else this.v *= -.18;
    if (into > 2.6) { this.shake = Math.min(1, into * .07 * k); this.wob = 1; this.drift = 0; this.charge = 0; world.event('hit', into * k); if (k === 1) world.kn?.own(null, n, into, 1); if (into > 10.5 && frac > .55 && !this.spill && world.kn?.calm()) { this.spill = { t: 0, T: .95, a: 0, v: 1.6, s: Math.sign(n.x * Math.cos(this.h) - n.z * Math.sin(this.h)) || 1 }; this.boost = 0; } }
  }
  pose(dt, gas = 0, br = 0) {
    const m = this.m, sp = Math.abs(this.v), sl = angDiff(this.va, this.h), tgt = clamp(-this.steer * Math.min(1, sp / 9) * .5 - sl * .35, -.72, .72); this.lean = damp(this.lean, tgt, 8, dt); this.wob = damp(this.wob, 0, 4, dt); this.pitch = damp(this.pitch, -gas * .035 * (sp < 13 ? 1 : .3) + (br && sp > 2 ? .05 : 0), 7, dt); this.spin += this.v * dt / .25;
    const tp = this.spill ? this.spill.a : 0; m.root.position.set(this.x, this.y + Math.sin(tp) * .2, this.z); m.root.rotation.set(-this.slope || 0, this.h, 0, 'YXZ'); m.body.rotation.set(this.pitch, 0, this.lean + Math.sin(this.odo * 9) * this.wob * .12 + (sp < .6 ? -.03 : 0) - (tp ? tp * this.spill.s : 0)); m.front.rotation.y = this.steer * lerp(.5, .16, Math.min(1, sp / 12)) * (this.drift ? -.6 : 1) + this.wob * Math.sin(this.odo * 13) * .2; m.wf.rotation.x = m.wr.rotation.x = this.spin; m.head.rotation.set(-.04, this.steer * .5, -this.lean * .55, 'YXZ'); m.look?.(); m.rider.rotation.z = this.lean * -.18; m.rider.position.y = Math.sin(this.odo * 3.1) * .004 * Math.min(1, sp / 5);
  }
}

export const VIEWS = [{ d: 4.3, h: 2.0, look: 1.35, fov: 60 }, { d: 6.6, h: 3.1, look: 1.4, fov: 58 }, { d: 3.1, h: 1.15, look: 1.35, fov: 70 }];
export class Chase {
  constructor(cam) { this.cam = cam; this.yaw = 0; this.d = 5; this.view = 0; this.ox = 0; this.oy = 0; this.idle = 0; this.pos = new THREE.Vector3(); this.tgt = new THREE.Vector3(); this.y = 0; this.roll = 0; this.fov = 60; }
  /** from the driver's seat */
  inside(dt, p, reduce) {
    const C = p.car, s = C.q.s[C.guest || 0], c = this.cam; this.drive.first = true; this.idle -= dt; if (this.idle < 0) { this.ox = damp(this.ox % TAU, 0, 2.6, dt); this.oy = damp(this.oy, 0, 2.6, dt); } this.yaw = p.h; this.y = p.y; C.root.updateMatrixWorld(true); this.pos.set(s[0], s[1] + 1.6, s[2] + .1).applyMatrix4(C.body.matrixWorld); const e = this.eu ||= new THREE.Euler(), q = this.qa ||= new THREE.Quaternion(); e.set(this.oy * .9 + .06, PI + this.ox - p.steer * -.12, 0, 'YXZ'); q.setFromEuler(e); c.position.copy(this.pos); c.quaternion.setFromRotationMatrix(C.body.matrixWorld); c.quaternion.multiply(q); if (p.shake > 0 && !reduce) { p.shake = Math.max(0, p.shake - dt * 2.4); c.position.y += (Math.random() - .5) * p.shake * .08; } const f = c.aspect < 1 ? 84 : 70; this.fov = damp(this.fov, f, 6, dt); if (Math.abs(c.fov - this.fov) > .05) { c.fov = this.fov; c.updateProjectionMatrix(); }
  }
  snap(p) { this.yaw = p.h; this.y = p.y; this.d = 4; this.ox = this.oy = 0; }
  drag(dx, dy) { this.ox -= dx * .0052; this.oy = clamp(this.oy + dy * .0032, -.35, .9); this.idle = 1.6; }
  step(dt, p, reduce) {
    const C = p.car, Q = C?.q.cam, sp = Math.abs(p.v); if (C && this.view === 2 && !this.drive.seq) return this.inside(dt, p, reduce); if (C) this.drive.first = false; const V = Q ? { d: Q[0] * [1, 1.5, 1][this.view], h: Q[1] * [1, 1.45, 1][this.view], look: Q[2], fov: 60 } : VIEWS[this.view]; this.idle -= dt; if (this.idle < 0 && sp > 2) { this.ox = damp(this.ox % TAU, 0, 2.2, dt); this.oy = damp(this.oy, 0, 2.2, dt); }
    const follow = lerp(p.h, p.va, p.drift ? .55 : .2); this.yaw += angDiff(this.yaw, p.v < -.5 ? p.h : follow) * (1 - Math.exp(-(2.6 + sp * .16) * dt)); this.y = damp(this.y, p.y, 12, dt); const a = this.yaw + this.ox, dx = -Math.sin(a), dz = -Math.cos(a), wd = this.wd = damp(this.wd || 0, this.wide ? 1 : 0, 1.6, dt), want = V.d + sp * .055 + wd * .5, clear = rayClear(p.x, p.z, dx, dz, want + .6, 3 + (C ? Math.max(0, p.y) : 0)), d = Math.max(1.1, Math.min(want, clear - .3)); this.d = d < this.d ? damp(this.d, d, 16, dt) : damp(this.d, d, 2.4, dt);
    const cp = Math.cos(this.oy), hh = V.h + Math.sin(this.oy) * this.d * 1.15 + (want - this.d) * .16 + wd * .25; this.pos.set(p.x + dx * this.d * cp, this.y + hh, p.z + dz * this.d * cp); const gy = heightAt(this.pos.x, this.pos.z, this.y + .3) + .5; if (this.pos.y < gy) this.pos.y = gy;
    const ah = 2.4 + sp * .08; this.tgt.set(p.x - dx * ah, this.y + V.look + (p.slope || 0) * 2.2, p.z - dz * ah); if (p.shake > 0 && !reduce) { p.shake = Math.max(0, p.shake - dt * 2.4); this.pos.x += (Math.random() - .5) * p.shake * .3; this.pos.y += (Math.random() - .5) * p.shake * .22; }
    this.roll = damp(this.roll, reduce ? 0 : p.lean * -.085, 5, dt); this.fov = damp(this.fov, V.fov + wd * 2 + (reduce ? 0 : sp * .5 + (p.boost > 0 ? 7 : 0)), 4, dt); const c = this.cam; c.position.copy(this.pos); c.up.set(0, 1, 0); c.lookAt(this.tgt); c.rotateZ(this.roll); const f = c.aspect < 1 ? this.fov + 14 : this.fov; if (Math.abs(c.fov - f) > .05) { c.fov = f; c.updateProjectionMatrix(); }
  }
}

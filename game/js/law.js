// The police. Do something you shouldn't and they come after you: get out of sight, or get indoors, and stay there.
import { THREE, GB, col, clamp, damp, angDiff } from './core.js';
import { heightAt, kerbAt, route, VR, HR } from './plan.js';
import { trafficScooterGeo } from './models.js';

const NUM = 4;
export class Law {
  constructor(c) { // S ui snd scene cam mats walk rider save
    Object.assign(this, c); this.heat = 0; this.hid = 0; this.near = 0; this.u = []; this.seen = false;
    const g = trafficScooterGeo(), L = (x, k) => { const q = new GB(); q.cube(x, 1.22, -.86, .16, .1, .12, col(k), 5); return q.build(); }, a = L(-.1, '#ff1c30'), b = L(.1, '#1c50ff');
    for (let i = 0; i < NUM; i++) { const m = new THREE.Group(), body = new THREE.Mesh(g, this.mats.v || this.mats.c), r = new THREE.Mesh(a, this.mats.c), l = new THREE.Mesh(b, this.mats.c); m.add(body, r, l); m.visible = false; this.scene.add(m); this.u.push({ m, r, l, on: 0, x: 0, z: 0, yaw: 0, v: 0, t: 0, p: null }); }
  }
  /** n: how badly they want you, one to three */
  call(n = 1) { this.heat = Math.max(this.heat, Math.min(3, n)); this.hid = 0; this.near = 0; this.seen = !this.walk.foot.room || !this.S.foot; this.wave = 0; this.snd.whistle?.(); this.ui.toast('Police', this.seen ? 'The police have seen you. Get out of sight, or go indoors and stay there. They don\'t know you\'re one of them.' : 'The police are outside. Get past them without being seen.', 5200); }
  clear() { this.heat = 0; for (const q of this.u) { q.on = 0; q.m.visible = false; } }
  spawn(q, w) {
    const l = [], d = this.cam.getWorldDirection(this.v ||= new THREE.Vector3()); for (const [A, h] of [[VR, 0], [HR, 1]]) for (const r of A) for (const s of [-1, 1]) for (const D of [48, 70, 95]) { const x = h ? w.x + s * D : r.c, z = h ? r.c : w.z + s * D; if (x < -330 || x > 290 || Math.abs(z) > 255) continue; const e = Math.hypot(x - w.x, z - w.z); if (e < 42 || e > 125) continue; const ahead = ((x - w.x) * d.x + (z - w.z) * d.z) / e; l.push([e * .02 + (ahead > .3 ? 2 : 0) + Math.random(), x, z]); }
    if (!l.length) return; l.sort((a, b) => a[0] - b[0]); const [, x, z] = l[0]; Object.assign(q, { on: 1, x, z, v: 9, t: 0, p: null, yaw: Math.atan2(w.x - x, w.z - z) }); q.m.visible = true;
  }
  step(dt, w) {
    if (!this.heat) { for (const q of this.u) if (q.on) { q.v = damp(q.v, 7, 1, dt); q.x += Math.sin(q.yaw) * q.v * dt; q.z += Math.cos(q.yaw) * q.v * dt; this.place(q, dt); if (Math.hypot(q.x - w.x, q.z - w.z) > 90 || (q.out = (q.out || 0) + dt) > 6) { q.on = 0; q.out = 0; q.m.visible = false; } } return; }
    const S = this.S, inside = S.foot && this.walk.foot.room && !this.walk.foot.room.street, high = inside && this.walk.foot.y > 3; if (!inside && !this.seen) { this.seen = true; this.hid = 0; }
    const want = Math.min(NUM, this.heat + 1), on = this.u.filter(q => q.on).length; if (on < want && (this.wave = (this.wave || 0) - dt) <= 0) { const q = this.u.find(p => !p.on); if (q) this.spawn(q, w); this.wave = 1.1; }
    let close = 1e9; for (const q of this.u) {
      if (!q.on) continue; const d = Math.hypot(q.x - w.x, q.z - w.z); close = Math.min(close, d); if (d > 170) { q.on = 0; q.m.visible = false; continue; }
      if ((q.t -= dt) < 0) { q.t = .45 + Math.random() * .3; q.p = d < 16 ? [[w.x, w.z]] : [...route(q.x, q.z, w.x, w.z).pts, [w.x, w.z]]; q.i = 0; }
      const P = q.p; while (q.i < P.length - 1 && Math.hypot(P[q.i][0] - q.x, P[q.i][1] - q.z) < 4.5) q.i++; const g = P[q.i], a = Math.atan2(g[0] - q.x, g[1] - q.z), e = angDiff(q.yaw, a), stop = inside ? 9 : S.foot ? 1.5 : 1.9, vm = d < stop ? 0 : Math.min((13.6 + this.heat * 1.15) * (Math.abs(e) > .7 ? .5 : 1), 4 + d * 1.1);
      q.v = damp(q.v, vm, vm < q.v ? 4 : 1.7, dt); q.yaw += clamp(e, -1, 1) * Math.min(1, dt * 5.5); let x = q.x + Math.sin(q.yaw) * q.v * dt, z = q.z + Math.cos(q.yaw) * q.v * dt; for (const o of this.u) if (o !== q && o.on) { const dx = x - o.x, dz = z - o.z, l = Math.hypot(dx, dz); if (l < 1.6 && l > .01) { x += dx / l * (1.6 - l) * .5; z += dz / l * (1.6 - l) * .5; } } q.x = x; q.z = z; this.place(q, dt, e);
    }
    this.close = close; const f = S.mode === 'ride' && !inside && close < (S.foot ? 1.9 : 2.5) && Math.abs(w.v) < 9; this.near = f ? this.near + dt : Math.max(0, this.near - dt * .7); if (this.near > (S.foot ? 1.0 : 1.5)) { this.bust(); return; }
    const see = !inside && close < 40; if (see) this.hid = Math.max(0, this.hid - dt * 1.4); else if (this.seen) this.hid += dt * (inside ? 1.25 : 1) * (this.quick ? 1.3 : 1); const T = 7 + this.heat * 3; this.left = 1 - clamp(this.hid / T, 0, 1); if (this.hid > T) { this.heat = 0; this.snd.ding?.(1); this.ui.pop('You lost the police'); this.onLost?.(); }
    if ((this.st = (this.st || 0) - dt) < 0) { this.st = .34; this.hi = !this.hi; const v = clamp(1 - close / 95, 0, 1) ** 1.5 * (inside ? .35 : 1) * (high ? .5 : 1); if (v > .02) this.snd.note?.(this.hi ? 920 : 690, .32, 0, 'triangle', v * .5); }
  }
  bust() { const S = this.S, n = Math.min(300, Math.round(S.money * .25 / 5) * 5); S.money -= n; this.heat = 0; this.near = 0; this.snd.whistle?.(); this.ui.toast('Police', n ? `Hands. Empty your pockets. NT$${n}. That'll do instead of a report. You didn't see me, and I didn't see you.` : 'You\'re one of the Kuei kids. You\'re not worth the paperwork. Go home before somebody gets hurt.', 6000); this.onBust?.(); }
  place(q, dt, e = 0) { const t = performance.now() / 1000, y = Math.max(0, heightAt(q.x, q.z)) + kerbAt(q.x, q.z); q.y = q.y === undefined ? y : damp(q.y, y, 14, dt); q.ln = damp(q.ln || 0, clamp(e, -1, 1) * -.35 * Math.min(1, q.v / 8), 6, dt); q.m.position.set(q.x, q.y, q.z); q.m.rotation.set(0, q.yaw, q.ln, 'YXZ'); const f = Math.sin(t * 13) > 0; q.r.visible = f; q.l.visible = !f; }
}

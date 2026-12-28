// The police. Do something you shouldn't and they come after you: get out of sight, or get indoors, and stay there.
import { price } from './where.js';
import { THREE, GB, col, clamp, damp, angDiff } from './core.js';
import { heightAt, kerbAt, route, VR, HR, exists, inside, collide } from './plan.js';
import { trafficScooterGeo } from './models.js';
import { Crewed, med, sail, offshore, ashore } from './pursue.js';
import { under } from './drive.js';

const NUM = 4;
const COP = { hair: '#17141a', shirt: '#2a4a8a', cap: '#1c2a4a', pants: '#1c2434', sleeve: 1 };
export class Law {
  constructor(c) { // S ui snd scene cam mats walk rider save
    Object.assign(this, c); this.heat = 0; this.hid = 0; this.near = 0; this.u = []; this.seen = false;
    const g = trafficScooterGeo({ shirt: '#23407a', vest: '#c6de3a', pants: '#1a2238' }), L = (x, k) => { const q = new GB(); q.cube(x, 1.22, -.86, .16, .1, .12, col(k), 5); return q.build(); }, a = L(-.1, '#ff1c30'), b = L(.1, '#1c50ff');
    for (let i = 0; i < NUM; i++) { const m = new THREE.Group(), body = new THREE.Mesh(g, this.mats.v || this.mats.c), r = new THREE.Mesh(a, this.mats.c), l = new THREE.Mesh(b, this.mats.c); m.add(body, r, l); m.visible = false; this.scene.add(m); this.u.push({ m, r, l, on: 0, x: 0, z: 0, yaw: 0, v: 0, t: 0, p: null }); }
  }
  /** n: how badly they want you, one to three */
  call(n = 1) { this.heat = Math.max(this.heat, Math.min(3, n)); this.hid = 0; this.near = 0; this.seen = !this.walk.foot.room || !this.S.foot; this.wave = 0; this.flats = 0; this.snd.whistle?.(); this.ui.toast('Police', this.seen ? 'The police have seen you. Get out of sight, or go indoors and stay there. They don\'t know you\'re one of them.' : 'The police are outside. Get past them without being seen.', 5200); }
  clear() { this.heat = 0; for (const q of this.u) this.gone(q); }
  gone(q) { q.on = 0; q.flat = 0; q.tire = 0; q.out = 0; q.m.visible = false; q.C?.off(); q.C = null; }
  /** a launch on the river, a helicopter over it, and cars on the road once they mean it */
  man(q, k) { q.C?.off(); q.m.visible = false; q.C = new Crewed(this.scene, k, '#c9ced6', k === 'police' ? [COP] : [COP, COP], this.mats); q.C.V.siren = 1; if (k === 'pheli') q.C.V.rpm = 1; }
  spawn(q, w) {
    const M = q.med = med(this.S, this.rider); if (M !== 'road') { const a = Math.random() * 6.28, [x, z] = M === 'water' ? offshore(w, 60, 110) : [w.x + Math.sin(a) * 100, w.z + Math.cos(a) * 100]; Object.assign(q, { on: 1, x, z, v: 10, t: 0, p: null, y: M === 'air' ? Math.max(40, w.y + 10) : 0, yaw: Math.atan2(w.x - x, w.z - z) }); this.man(q, M === 'water' ? 'patrol' : 'pheli'); return; }
    const l = [], d = this.cam.getWorldDirection(this.v ||= new THREE.Vector3()); for (const [A, h] of [[VR, 0], [HR, 1]]) for (const r of A) for (const s of [-1, 1]) for (const D of [48, 70, 95]) { const x = h ? w.x + s * D : r.c, z = h ? r.c : w.z + s * D; if (!exists(r, h ? x : z) || !inside(x, z)) continue; const e = Math.hypot(x - w.x, z - w.z); if (e < 42 || e > 125) continue; const ahead = ((x - w.x) * d.x + (z - w.z) * d.z) / e; l.push([e * .02 + (ahead > .3 ? 2 : 0) + Math.random(), x, z]); }
    if (!l.length) return; l.sort((a, b) => a[0] - b[0]); const [, x, z] = l[0]; Object.assign(q, { on: 1, x, z, v: 9, t: 0, p: null, yaw: Math.atan2(w.x - x, w.z - z) }); if (this.u.indexOf(q) < (this.rider.car && !this.S.foot ? 2 : this.heat > 1 ? 1 : 0)) this.man(q, 'police'); else { q.C?.off(); q.C = null; q.m.visible = true; }
  }
  step(dt, w) {
    if (!this.heat) { for (const q of this.u) if (q.on) { q.v = damp(q.v, q.flat ? 0 : 7, 1, dt); q.x += Math.sin(q.yaw) * q.v * dt; q.z += Math.cos(q.yaw) * q.v * dt; this.place(q, dt); if (Math.hypot(q.x - w.x, q.z - w.z) > 90 || (q.out = (q.out || 0) + dt) > 6) this.gone(q); } return; }
    const S = this.S, inside = S.foot && this.walk.foot.room && !this.walk.foot.room.street, high = inside && this.walk.foot.y > 3; if (!inside && !this.seen) { this.seen = true; this.hid = 0; }
    const M = med(S, this.rider), want = Math.min(M === 'air' ? 1 : M === 'water' ? 2 : NUM, this.heat + 1), on = this.u.filter(q => q.on).length; if (on < want && (this.wave = (this.wave || 0) - dt) <= 0) { const q = this.u.find(p => !p.on); if (q) this.spawn(q, w); this.wave = 1.1; }
    let close = 1e9; for (const q of this.u) {
      if (!q.on) continue; const d = Math.hypot(q.x - w.x, q.z - w.z); if (q.flat) { this.limp(q, dt, d); continue; } close = Math.min(close, d); if (d > 170 || q.med !== M && d > 45) { this.gone(q); continue; }
      if ((q.t -= dt) < 0 || !q.p) { q.t = .45 + Math.random() * .3; q.p = q.med === 'water' ? sail(q.x, q.z, w.x, w.z) : q.med === 'air' || d < 16 ? [[w.x, w.z]] : [...route(q.x, q.z, w.x, w.z).pts, [w.x, w.z]]; q.i = 0; }
      const P = q.p; while (q.i < P.length - 1 && Math.hypot(P[q.i][0] - q.x, P[q.i][1] - q.z) < 4.5) q.i++; const g = P[q.i], a = Math.atan2(g[0] - q.x, g[1] - q.z), e = angDiff(q.yaw, a), stop = q.med === 'air' ? 16 : q.med === 'water' ? 7 : inside ? 9 : (S.foot ? 1.5 : 1.9) + (q.C ? 1.6 : 0) + (this.rider.car && !S.foot ? this.rider.w * .6 : 0), vm = d < stop ? 0 : Math.min((M === 'air' ? 1.12 : this.rider.car && !S.foot ? this.rider.car.guest === 1 ? 1.14 : 1.26 : 1) * (13.6 + this.heat * 1.15) * (Math.abs(e) > .7 ? .5 : 1), 4 + d * 1.1);
      q.v = damp(q.v, vm, vm < q.v ? 4 : 1.7, dt); q.yaw += clamp(e, -1, 1) * Math.min(1, dt * (q.med === 'road' ? 5.5 : 1.7)); let x = q.x + Math.sin(q.yaw) * q.v * dt, z = q.z + Math.cos(q.yaw) * q.v * dt; for (const o of this.u) if (o !== q && o.on) { const dx = x - o.x, dz = z - o.z, l = Math.hypot(dx, dz); const W = q.med === 'road' ? q.C || o.C ? 2.6 : 1.6 : 9; if (l < W && l > .01) { x += dx / l * (W - l) * .3; z += dz / l * (W - l) * .3; } } q.x = x; q.z = z; if (q.med === 'water') ashore(q); if (q.med === 'air') { let top = 0; for (const k of [0, 9, 18, 28]) top = Math.max(top, under(q.x + Math.sin(q.yaw) * k, q.z + Math.cos(q.yaw) * k).h); q.y = damp(q.y, Math.max((w.y || 0) + 5, top + 7), 1.1, dt); } this.place(q, dt, e);
    }
    this.close = close; const f = S.mode === 'ride' && !inside && close < (M === 'air' ? 19 : M === 'water' ? 9 : (S.foot ? 1.9 : 2.5) + (this.u.some(q => q.on && q.C) ? 1.7 : 0) + (this.rider.car && !S.foot ? 1 : 0)) && Math.abs(w.v) < (M === 'air' ? 5 : 9); this.near = f ? this.near + dt : Math.max(0, this.near - dt * .7); if (this.near > (M !== 'road' ? 4 : S.foot ? 1.0 : this.rider.car?.guest === 1 ? 2.6 : 1.5)) { this.bust(); return; }
    const see = !inside && close < (M === 'road' ? 40 : M === 'water' ? 62 : w.y < 27 ? 30 : 52); /* in the air: get well ahead, or get down between the buildings */ if (see) this.hid = Math.max(0, this.hid - dt * 1.4); else if (this.seen) this.hid += dt * (inside ? 1.25 : 1) * (this.quick ? 1.3 : 1) * (this.sly || 1); const T = 7 + this.heat * 3; this.left = 1 - clamp(this.hid / T, 0, 1); if (this.hid > T) { this.heat = 0; this.snd.ding?.(1); this.ui.pop('You lost the police'); this.onLost?.(); }
    if ((this.st = (this.st || 0) - dt) < 0) { this.st = .34; this.hi = !this.hi; const v = clamp(1 - close / 95, 0, 1) ** 1.5 * (inside ? .35 : 1) * (high ? .5 : 1); if (v > .02) this.snd.note?.(this.hi ? 920 : 690, .32, 0, 'triangle', v * .5); }
  }
  /** somebody has shot out one of his tires: he slides to a stop, and that's him out of it */
  flat(q) { if (q.flat) return; q.flat = .01; q.sl = Math.random() < .5 ? -1 : 1; this.flats = (this.flats || 0) + 1; this.wave = Math.max(this.wave || 0, 4 + this.flats * 1.7); /* they run out of cars */ this.snd.smash?.(.4); this.snd.squeal?.(.5); }
  limp(q, dt, d) {
    q.flat += dt; const v0 = q.v; q.v = Math.max(0, damp(q.v, 0, .9, dt) - 2.2 * dt); q.yaw += q.sl * Math.min(1.5, q.v * .11) * Math.max(0, 1 - q.flat * .55) * dt + Math.sin(q.flat * 17) * .22 * Math.min(1, q.v / 8) * dt; const x = q.x + Math.sin(q.yaw) * q.v * dt, z = q.z + Math.cos(q.yaw) * q.v * dt; if (collide({ x, z, y: heightAt(x, z) + .3 }, .9)) q.v *= .4; else { q.x = x; q.z = z; }
    const P = this.drive?.puffs; if (P && v0 > 2) { const V = q.C?.V, c = Math.cos(q.yaw), s = Math.sin(q.yaw), o = V ? V.w / 2 : 0, b = V ? V.l * .32 : .6, X = q.x + c * q.sl * o - s * b, Z = q.z - s * q.sl * o - c * b; if (Math.random() < dt * 40) P.up.add(X, .2, Z, 0, .5, 0, .25, 1.1, .7, .3, [.5, .5, .52]); if (Math.random() < dt * 30) P.up.add(X, .12, Z, -s * 2, 1.4, -c * 2, .05, .05, .25, 1, [1, .7, .3]); } this.place(q, dt); if (d > 170 || q.flat > 5 && d > 46 && !this.sees(q) || q.flat > 45) this.gone(q);
  }
  sees(q) { const v = this.v4 ||= new THREE.Vector3(); v.set(q.x, (q.y || 0) + 1, q.z).project(this.cam); return v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05; }
  bust() { const S = this.S, n = Math.min(300, Math.round(S.money * .25 / 5) * 5); S.money -= n; this.heat = 0; this.near = 0; this.snd.whistle?.(); this.ui.toast('Police', n ? `Hands. Empty your pockets. ${price(n)}. That'll do instead of a report. You didn't see me, and I didn't see you.` : 'You\'re one of the Kuei kids. You\'re not worth the paperwork. Go home before somebody gets hurt.', 6000); this.onBust?.(); }
  place(q, dt, e = 0) { if (q.C) { if (q.med === 'road') { const y = Math.max(0, heightAt(q.x, q.z)) + kerbAt(q.x, q.z) + .015; q.y = q.y === undefined ? y : damp(q.y, y, 14, dt); } else if (q.med === 'water') { q.y = 0; this.drive?.wake(q.C.V, dt); } q.C.pose(q, dt, e); return; } const t = performance.now() / 1000, y = Math.max(0, heightAt(q.x, q.z)) + kerbAt(q.x, q.z); q.y = q.y === undefined ? y : damp(q.y, y, 14, dt); q.ln = damp(q.ln || 0, clamp(e, -1, 1) * -.35 * Math.min(1, q.v / 8), 6, dt); q.m.position.set(q.x, q.y, q.z); q.m.rotation.set(0, q.yaw, q.ln, 'YXZ'); const f = Math.sin(t * 13) > 0; q.r.visible = f; q.l.visible = !f; }
}

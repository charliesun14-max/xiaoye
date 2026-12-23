// Off the scooter: walking, doorways, furniture you can't walk through, and a camera that keeps up indoors.
import { THREE, clamp, lerp, damp, angDiff } from './core.js';
import { heightAt, kerbAt, solidsNear } from './plan.js';
import { person } from './models.js';

const PI = Math.PI, r0 = .24; export const BELT = .85; // how fast an escalator goes, m/s along the ground
export class Foot {
  constructor(scene, inner, cam) {
    this.inner = inner; this.cam = cam; this.scene = scene; this.look = { hair: '#1d1719', shirt: '#4f79a8', pants: '#2b3040', pack: '#d8362a', shoe: '#f2efe8' }; this.dress(); this.on = false; this.x = this.z = this.y = this.h = this.v = 0; this.va = 0; this.room = null; this.w = .5; this.l = .5; this.yaw = 0; this.pitch = .16; this.d = 3; this.fp = false; this.odo = 0; this.stepT = 0; this.near = []; this.on2 = null; this.auto = null; this.fk = 0; this.er = [0, 0, 0]; this.lo = null; this.lt = 0; this.lifts = null; this.fov = 62;
  }
  dress(o = {}) { Object.assign(this.look, o); const vis = this.m?.visible; if (this.m) { this.scene.remove(this.m); this.m.geometry.dispose(); } this.m = person(this.look); this.out = this.m.material; this.ind ||= person.indoor(); this.m.visible = !!vis; this.scene.add(this.m); }
  place(x, z, h, room = null, y) { Object.assign(this, { x, z, h, room, v: 0, yaw: h, on2: null, auto: null, lo: null, er: [0, 0, 0] }); this.y = room ? room.fy : y ?? heightAt(x, z) + kerbAt(x, z); this.d = 2; }
  get lean() { return 0; }
  doorsNear() { const o = this.near; o.length = 0; if (this.lifts) for (const c of this.lifts.cars) if (c.door.hw && c.bay && Math.abs(c.y - this.y) < 1.2 && Math.abs(c.door.x - this.x) < 3 && Math.abs(c.door.z - this.z) < 3) o.push(c.door); for (const R of this.inner.live) { if (Math.abs(R.fy - this.y) > 1.2 || !R.built) continue; for (const d of R.built.doors) if (d.hw && Math.abs(d.x - this.x) < d.hw + 2 && Math.abs(d.z - this.z) < d.hw + 2) o.push(d); } return o; }
  /** the doorway you are standing in, if any */
  gate() { let b = null, bd = 9; for (const d of this.near) { const other = d.out || null; if (d.in !== this.room && other !== this.room) continue; const dx = this.x - d.x, dz = this.z - d.z, s = dx * d.tx + dz * d.tz, o = dx * d.nx + dz * d.nz; if (Math.abs(s) < d.hw + .1 && Math.abs(o) < .85) { const q = Math.abs(o) + Math.abs(s) * .2; if (q < bd) { bd = q; b = { d, s, o }; } } } return b; }
  resolve() {
    const G = this.gate(), R = this.room; let skipX = 0, skipZ = 0;
    if (G) { const { d } = G; const lim = Math.max(.05, d.hw - r0 - .04); if (Math.abs(G.o) < .3) { const s = G.s + clamp(clamp(G.s, -lim, lim) - G.s, -.035, .035); this.x += (s - G.s) * d.tx; this.z += (s - G.s) * d.tz; G.s = s; } if (Math.abs(G.s) <= lim + .02) { const dir = d.in === R ? 1 : -1; skipX = d.nx * dir; skipZ = d.nz * dir; } }
    if (R) {
      const q = R.rect, m = r0 + .05; if (!(skipX < -.5)) this.x = Math.max(this.x, q[0] + m); if (!(skipX > .5)) this.x = Math.min(this.x, q[2] - m); if (!(skipZ < -.5)) this.z = Math.max(this.z, q[1] + m); if (!(skipZ > .5)) this.z = Math.min(this.z, q[3] - m);
      if (R.built) for (const b of R.built.boxes) { if (b.y > 1.5 || b.y + b.h < .13 || b.w && (skipX || skipZ)) continue; this.push(b, r0); }
    } else for (const s of solidsNear(this.x, this.z)) { if (s.h < .3 && s.h > 0) continue; if (s.b) { const B = s.b, I = { x0: B.I[0], z0: B.I[1], x1: B.I[2], z1: B.I[3] }; if (s.lo > 3) continue; if (!(skipX || skipZ)) this.push(I, r0 + .03); for (const p of B.pil) this.push(p, r0); if (B.boxes) for (const p of B.boxes) this.push(p, r0); } else this.push(s, r0); }
    const X = this.extra?.(); if (X && !R) this.push({ x0: X.x - .12, x1: X.x + .12, z0: X.z - .12, z1: X.z + .12 }, r0 + .25);
    // through the doorway?
    if (G) { const { d } = G, o = (this.x - d.x) * d.nx + (this.z - d.z) * d.nz; if (this.room === d.in && o > .02) this.enter(d.out || null); else if (this.room !== d.in && o < -.02) this.enter(d.in); }
  }
  enter(R) { const from = this.room; if (from?.lift) { this.d = .4; this.lo = null; this.er = [0, 0, 0]; } this.room = R; this.onRoom?.(R, from); }
  push(s, r) { const cx = clamp(this.x, s.x0, s.x1), cz = clamp(this.z, s.z0, s.z1); let dx = this.x - cx, dz = this.z - cz, d = Math.hypot(dx, dz); if (d >= r) return; if (d < 1e-5) { const e = [[this.x - s.x0, -1, 0], [s.x1 - this.x, 1, 0], [this.z - s.z0, 0, -1], [s.z1 - this.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; this.x += e[1] * (e[0] + r); this.z += e[2] * (e[0] + r); return; } this.x += dx / d * (r - d); this.z += dz / d * (r - d); }
  step(dt, inp, world, frozen) {
    this.doorsNear(); const k = inp.k; let mx = 0, mz = 0, run = k.ShiftLeft || k.ShiftRight || k.Space ? 1 : 0;
    if (!frozen) { if (inp.touch) { mx = -(inp.tx || 0); mz = inp.ty || 0; run = Math.hypot(mx, mz) > .92 ? 1 : 0; } else { mz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); mx = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0); const t = (k.ArrowLeft ? 1 : 0) - (k.ArrowRight ? 1 : 0); this.yaw += t * 2.3 * dt; } if (inp.pad) { const [a, b, c, d] = inp.pad; if (Math.hypot(a, b) > .15) { mx = a; mz = -b; run = Math.hypot(a, b) > .85 ? 1 : 0; } if (Math.abs(c) > .15) this.yaw -= c * 2.6 * dt; if (Math.abs(d) > .15) this.pitch = clamp(this.pitch + d * 1.4 * dt, -.5, .75); } }
    if (this.auto) { const a = this.auto, dx = a.x - this.x, dz = a.z - this.z, d = Math.hypot(dx, dz); a.t = (a.t || 0) + dt; if (mx || mz || frozen || d < .12 || a.t > 4) this.auto = null; else { this.yaw += angDiff(this.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 6); const q = Math.atan2(dx, dz); mz = Math.cos(q - this.yaw) * Math.min(1, d + .3); mx = -Math.sin(q - this.yaw) * Math.min(1, d + .3); run = 0; } }
    let l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; l = 1; } const max = (this.room ? 3.6 : 4.2) * (run ? 1.75 : 1), tgt = l * max; this.v = damp(this.v, tgt, l ? 10 : 14, dt);
    if (l > .05) { const a = this.yaw - Math.atan2(mx, mz); this.va = a; this.h += angDiff(this.h, a) * Math.min(1, dt * 13); if (Math.abs(mx) > .1 && !this.fp && mz >= -.1) this.yaw += angDiff(this.yaw, a) * Math.min(1, dt * .9); } else if (this.fp) this.h += angDiff(this.h, this.yaw) * Math.min(1, dt * 10);
    const n = Math.max(1, Math.ceil(this.v * dt / .11)), sx = Math.sin(this.va) * this.v * dt / n, sz = Math.cos(this.va) * this.v * dt / n, ox = this.x, oz = this.z; if (this.on2) this.belt(sx * n, sz * n, dt); else { for (let i = 0; i < n; i++) { this.x += sx; this.z += sz; this.resolve(); } if (!n || this.v < .01) this.resolve(); }
    if (!this.room) { const p = { x: this.x, z: this.z, v: this.v, w: .5 }; if (world?.cars(p)) { this.x = p.x; this.z = p.z; this.resolve(); } }
    const mv = Math.hypot(this.x - ox, this.z - oz); this.odo += mv; this.real = dt > 0 ? mv / dt : 0; const gy = this.room ? this.room.fy : heightAt(this.x, this.z) + kerbAt(this.x, this.z); if (this.on2) { } else this.y = Math.abs(gy - this.y) > 1 || this.room?.lift ? gy : damp(this.y, gy, 14, dt);
    if (this.room?.esc && !this.on2) for (const e of this.room.esc) { const u = (this.x - e.x) * e.dx + (this.z - e.z) * e.dz, q = (this.x - e.x) * -e.dz + (this.z - e.z) * e.dx, go = (Math.sin(this.va) * e.dx + Math.cos(this.va) * e.dz) * this.v; if (Math.abs(q) < .56 && (this.room === e.a ? u > 0 && u < .7 && go > .3 : u < e.L && u > e.L - .7 && go < -.3)) { this.on2 = e; this.eu = u; this.onRide?.(e); break; } }
    if ((this.stepT -= mv) < 0) { this.stepT = run ? 1.0 : .72; this.onStep?.(this.room); } this.pose(dt, Math.min(1, this.real / 3.4));
  }
  /** walking about on an escalator: it carries you, and you can stroll up it, back down it, or just stand */
  belt(sx, sz, dt) {
    const e = this.on2, mv = sx * e.dx + sz * e.dz, side = clamp((this.x - e.x) * -e.dz + (this.z - e.z) * e.dx + (sx * -e.dz + sz * e.dx), -.34, .34); this.eu += mv + BELT * dt; const u = this.eu; this.x = e.x + e.dx * u - e.dz * side; this.z = e.z + e.dz * u + e.dx * side; let t = clamp((u - 1.65) / (e.L - 3.3), 0, 1); t += (t * t * (3 - 2 * t) - t) * .12; this.y = lerp(e.y0, e.y1, t) + .02 * Math.min(1, t * 20, (1 - t) * 20);
    if (this.v < .3) this.h += angDiff(this.h, Math.atan2(e.dx, e.dz)) * Math.min(1, dt * 3); const end = u <= 0 ? e.a : u >= e.L ? e.b : null; if (end) { this.on2 = null; this.y = end.fy; if (end !== this.room) this.enter(end); this.resolve(); }
  }
  pose(dt, amp) {
    const m = this.m; m.position.set(this.x, this.y, this.z); m.rotation.y = this.h; m.walk(amp > .05 ? .35 + amp * .75 : .05); const R = this.room, B = R?.built; if (B) { person.light(this.ind, B.mat.uniforms); m.material = this.ind; } else m.material = this.out;
  }
  drag(dx, dy) { this.yaw -= dx * .0052; this.pitch = clamp(this.pitch + dy * .0035, -.55, .8); }
  /** how far back the camera can sit before something gets in its way */
  clear(dx, dy, dz, want, hy) {
    const R = this.room; if (this.on2 || R?.lift) return want; let t = want; if (R && !R.open) { const q = R.rect, m = .16; if (dx > .001) t = Math.min(t, (q[2] - m - this.x) / dx); else if (dx < -.001) t = Math.min(t, (q[0] + m - this.x) / dx); if (dz > .001) t = Math.min(t, (q[3] - m - this.z) / dz); else if (dz < -.001) t = Math.min(t, (q[1] + m - this.z) / dz); if (dy > .001) t = Math.min(t, (R.fy + R.H - .22 - hy) / dy); if (R.built) { for (const b of R.built.boxes) { if (b.y + b.h < 1.35) continue; t = Math.min(t, hitBox(b, this.x, this.z, dx, dz, t)); } for (const p of R.built.people) if (p.y > 1.2 && Math.abs(p.x - this.x) + Math.abs(p.z - this.z) < 6 && Math.hypot(p.x - this.x, p.z - this.z) > .6) { const q = hitBox({ x0: p.x - .2, x1: p.x + .2, z0: p.z - .2, z1: p.z + .2 }, this.x, this.z, dx, dz, t); if (q > .7) t = Math.min(t, q); } } return Math.max(.25, t); }
    if (R) return want; for (let i = 0; i < 3; i++) { const px = this.x + dx * t * i / 2, pz = this.z + dz * t * i / 2; for (const s of solidsNear(px, pz)) { const y = hy + dy * t; if (s.b) { if (y < 4.3 || s.h > 4.3) { const I = s.b.I; t = Math.min(t, hitBox({ x0: I[0], z0: I[1], x1: I[2], z1: I[3] }, this.x, this.z, dx, dz, t)); } } else if (s.h > 1.4) t = Math.min(t, hitBox(s, this.x, this.z, dx, dz, t)); } } return Math.max(.25, t);
  }
  camera(dt, calm) {
    this.lt = dt;
    const c = this.cam, R = this.room, ind = !!R && !R.big, hy = this.y + 1.56, one = this.fp || R?.lift; this.fk = Math.abs((one ? 1 : 0) - this.fk) < .004 ? (one ? 1 : 0) : damp(this.fk, one ? 1 : 0, R?.lift ? 7 : 10, dt); const fk = this.fk, bob = calm ? 0 : Math.sin(this.odo * 4.4) * .018 * Math.min(1, this.v) + (this.lifts?.shake && R?.lift ? Math.sin(performance.now() * .05) * this.lifts.shake : 0);
    const A = [this.x + Math.sin(this.yaw) * .1, hy + .04 + bob, this.z + Math.cos(this.yaw) * .1]; let P = A;
    if (fk < 1) { const el = this.pitch, want = R?.lift ? this.d : ind ? 2.5 : 3.7, dx = -Math.sin(this.yaw) * Math.cos(el), dz = -Math.cos(this.yaw) * Math.cos(el), dy = Math.sin(el) + .06, t = this.clear(dx, dy, dz, want, hy); this.d = t < this.d ? damp(this.d, t, 22, dt) : damp(this.d, t, 4, dt); if (this.d > t + .3) this.d = Math.max(t + .3, damp(this.d, t, 30, dt)); const sh = ind ? .28 : .34, k = Math.min(1, this.d / 1.6), sx = -Math.cos(this.yaw) * sh * k, sz = Math.sin(this.yaw) * sh * k; let y = hy + dy * this.d; P = [this.x + dx * this.d + sx, y, this.z + dz * this.d + sz]; if (this.on2 || R?.lift) { } else if (R && !R.open) { const q = R.rect; P[0] = clamp(P[0], q[0] + .1, q[2] - .1); P[2] = clamp(P[2], q[1] + .1, q[3] - .1); } else if (!R) { for (const s of solidsNear(P[0], P[2])) if (s.b && s.h > 4 && P[0] > s.x0 && P[0] < s.x1 && P[2] > s.z0 && P[2] < s.z1) y = Math.min(y, 3.85); P[1] = Math.max(y, heightAt(P[0], P[2]) + .3); }
      // a doorway or a wall can move the camera a long way at once: let it glide there
      const O = [P[0] - this.x, P[1] - this.y, P[2] - this.z], l = this.lo; if (l && this.lt > 0) { const a = this.yaw - l[3], ca = Math.cos(a), sa = Math.sin(a), e = [l[0] * ca + l[2] * sa - O[0], l[1] - O[1], l[2] * ca - l[0] * sa - O[2]]; if (Math.hypot(...e) > .22 && Math.hypot(...e) < 7) for (let i = 0; i < 3; i++) this.er[i] += e[i]; } this.lo = [...O, this.yaw]; const q = Math.exp(-8 * dt); for (let i = 0; i < 3; i++) P[i] += this.er[i] *= q; }
    c.position.set(lerp(P[0], A[0], fk), lerp(P[1], A[1], fk), lerp(P[2], A[2], fk)); this.m.visible = fk < .5 && this.d * (1 - fk) > .62;
    c.up.set(0, 1, 0); c.rotation.set(-lerp(this.pitch * .9, this.pitch - .1, fk), this.yaw + PI, 0, 'YXZ'); const f = lerp(ind ? 68 : 62, R?.lift ? 80 : 70, fk) + (c.aspect < 1 ? 12 : 0); this.fov = damp(this.fov, f, 6, dt); if (Math.abs(c.fov - this.fov) > .05) { c.fov = this.fov; c.updateProjectionMatrix(); }
  }
  /** the nearest thing you can do from here, preferring what you are facing */
  action() { const R = this.room; if (this.on2 || R && !R.built) return null; let b = null, bd = 1e9; const rm = R ? [R.built.acts] : []; if (!R) for (const q of this.inner.live) if (q.street && Math.abs(q.cx - this.x) + Math.abs(q.cz - this.z) < 14) rm.push(q.built.acts); for (const l of rm) for (const a of l) { const dx = a.x - this.x, dz = a.z - this.z, d = Math.hypot(dx, dz) - (a.wide || 0), f = d < .35 ? 0 : angDiff(this.fp ? this.yaw : this.h, Math.atan2(dx, dz)); if (d > a.r) continue; const q = d + Math.abs(f) * .25; if (q < bd) { bd = q; b = a; } } return b; }
}
function hitBox(b, x, z, dx, dz, max, m = .14) { let t0 = 0, t1 = max; for (const [p, d, lo, hi] of [[x, dx, b.x0 - m, b.x1 + m], [z, dz, b.z0 - m, b.z1 + m]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return max; continue; } let a = (lo - p) / d, c = (hi - p) / d; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return max; } return t0 > 0 ? t0 : max; }

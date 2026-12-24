// From one thing that's moving to another: you come up out of your seat, jump the gap, hang on to the side, the driver leaves, and it's yours.
// What you came from rolls on by itself until it stops or hits something. F, or E when there's nothing to shoot at.
import { THREE, GB, col, angDiff, clamp, damp, lerp, rng } from './core.js';
import { Machine, SPEC, the } from './wheels.js';
import { Actor, randomLook } from './actors.js';
import { act, base, rest, fall, rise, inCar } from './acts.js';
import { collide, rayClear, heightAt, kerbAt } from './plan.js';
import { push } from './guns.js';
import { jolt } from './springs.js';

const { sin, cos, PI, hypot: hyp, atan2, min, max, abs } = Math, ease = k => k * k * (3 - 2 * k), rnd = (a, b) => a + Math.random() * (b - a), ground = (x, z, y = .5) => heightAt(x, z, y) + kerbAt(x, z, y);
const UP = .3, LAND = .88, PULL = 1.12, IN = 1.36, SIT = 1.78; // seconds: out of the seat, across, hold of the driver, into the seat, sitting

export class Hijack {
  /** c: S ui snd scene cam mats rider drive walk traffic truck chaser law brawl world jobs help record() */
  constructor(c) { Object.assign(this, c); this.loose = []; this.rolls = []; this.t = 0; this.tg = null; this.s = null; const g = new GB(), C = col('#7dfff0'), v = [[-.34, .42, 0], [0, 0, 0], [.34, .42, 0]]; g.limb(v[0], v[1], .05, .05, C, 3, undefined, 6); g.limb(v[1], v[2], .05, .05, C, 3, undefined, 6); this.m = new THREE.Mesh(g.build(), this.mats.c); this.m.visible = false; this.scene.add(this.m); }
  /** may you, just now? */
  get free() { const S = this.S, V = this.rider.car, M = V?.q.med || 'road'; return S.mode === 'ride' && !S.foot && !this.s && !this.drive.seq && !this.drive.lock && !this.walk.busy && !this.walk.up && !(S.film > 0) && !this.world.frozen && !this.rider.fly && !this.rider.spill && M !== 'air' && !(V && (V.guest || V.auto || V.job || V.dead)) && !this.taxi?.on; }
  /** everything that's going the same way: { o, kind, x z yaw v w l y } */
  near() {
    const l = [], V = this.rider.car, wet = V?.q.med === 'water'; if (wet) { for (const m of this.drive.list) if (m !== V && m.q.med === 'water' && m.men && !m.auto && !m.dead && !m.job) l.push({ o: m, kind: 'm', k: m.k, x: m.x, z: m.z, yaw: m.h, v: m.v, w: m.w, l: m.l, y: m.y }); return l; }
    for (const o of this.traffic.v) if (o.k !== 'scoot' && !o.hide && !o.turn) l.push({ o, kind: 't', k: o.k, x: o.x, z: o.z, yaw: o.yaw, v: o.v, w: o.w, l: o.l, y: o.y || 0 }); const T = this.truck; if (T.m.visible && !this.drive.busyTruck?.()) l.push({ o: T, kind: 'T', k: 'truck', x: T.x, z: T.z, yaw: T.yaw, v: T.v, w: 2.2, l: 7.6, y: 0 });
    for (const [kind, q] of [...(this.chaser.med === 'road' ? this.chaser.up : []).map(q => ['c', q]), ...this.law.u.filter(q => q.on && !q.out).map(q => ['p', q])]) if (q.C && !q.lead && q.C.V.q.med === 'road') l.push({ o: q, kind, k: q.C.V.k, x: q.x, z: q.z, yaw: q.yaw, v: q.v, w: q.C.V.w, l: q.C.V.l, y: q.y || 0 }); return l;
  }
  /** the one you'd land on */
  find() {
    const r = this.rider; if (abs(r.v) < 4.5 || !this.free) return null; const s = sin(r.h), c = cos(r.h); let b = null, bs = 1e9;
    for (const q of this.near()) { const dx = q.x - r.x, dz = q.z - r.z, d2 = dx * dx + dz * dz; if (d2 > 160 || q.v < 2.5 || abs(q.v - r.v) > 11 || abs(angDiff(r.h, q.yaw)) > .5 || abs(q.y - r.y) > 1.3) continue; const f = dx * s + dz * c, e = dx * c - dz * s, gap = abs(e) - (r.w + q.w) / 2, L = q.l / 2 + 1.7; if (gap > 3.5 || gap < -.5 || abs(f) > L || rayClear(r.x, r.z, dx / Math.sqrt(d2), dz / Math.sqrt(d2), Math.sqrt(d2), 1.2) < Math.sqrt(d2) - .5) continue; const w = gap + abs(f) * .5 + (this.tg?.o === q.o ? -.8 : 0); if (w < bs) { bs = w; b = q; b.e = e; } } return b;
  }
  action() { return this.tg && !this.jobs?.fighting ? { id: 'hijack' } : null; }
  text() { return `Jump onto ${the(this.tg?.k || 'sedan')}`; }
  /** F. True if it did something */
  press() { const q = this.find(); if (!q) return false; this.go(q); return true; }
  // ================= across =================
  go(q) {
    const r = this.rider, D = this.drive, w = this.walk, f = w.foot, S = this.S, old = r.car; let V = null, look = null, cop = false; this.tg = null; this.m.visible = false; const v0 = r.v, seat = old ? old.seat(0) : [r.x, r.y + .1, r.z];
    // what you're on goes on without you
    if (old) { D.sync(old); old.gas = 0; old.steer = 0; this.loose.push({ V: old, v: v0, h: r.va }); } else { D.home = { x: r.x, y: r.y, z: r.z, h: r.h, slope: r.slope || 0 }; w.come = null; r.pose(0); this.loose.push({ H: D.home, v: v0, h: r.va, sp: r.spin }); }
    // what you're after turns into something you can drive
    const sp = max(3, q.v); if (q.kind === 'm') { V = q.o; const i = D.npc.indexOf(V); if (i >= 0) D.npc.splice(i, 1); V.npc = null; if (V.men) { for (const p of V.men) { V.body.remove(p); p.geometry.dispose(); } V.men = null; } look = { hair: '#5a5450', shirt: '#5a6a5a' }; }
    else if (q.kind === 'c' || q.kind === 'p') { const o = q.o, C = o.C.V; V = new Machine(this.scene, C.k, C.color); V.hp = max(V.q.hp * .5, C.hp || V.q.hp); cop = q.kind === 'p' || C.k === 'police'; look = cop ? { hair: '#17141a', shirt: '#2a4a8a', cap: '#1c2a4a', pants: '#1c2434', sleeve: 1 } : { hair: '#17141a', shirt: '#23262e', pants: '#17181d', wear: 'jacket', grim: 1 }; if (q.kind === 'c') { o.hp = 0; o.dead = 1; this.chaser.free(o); } else this.law.gone(o); }
    else if (q.kind === 'T') { const T = q.o; V = new Machine(this.scene, 'truck', '#f2b817'); T.gone = 140; T.m.visible = false; T.x = 9999; look = { hair: '#8d8784', shirt: '#ff8a1a', cap: '#ff8a1a' }; }
    else { const o = q.o, i = this.traffic.v.indexOf(o); if (i >= 0) this.traffic.v.splice(i, 1); V = new Machine(this.scene, o.k, o.hex); cop = o.k === 'police'; look = cop ? { hair: '#17141a', shirt: '#2a4a8a', cap: '#1c2a4a', pants: '#1c2434', sleeve: 1 } : randomLook(rng(Math.random() * 1e6 | 0)); }
    if (q.kind !== 'm') { V.put(q.x, q.z, q.yaw, q.y || .015); D.list.push(V); } V.v = sp; V.hold = 0; V.moored = 0;
    // k: the side of it you come from. 1 is the driver's
    const dx = r.x - V.x, dz = r.z - V.z, k = dx * cos(V.h) - dz * sin(V.h) > 0 ? 1 : -1, k0 = old ? ((V.x - r.x) * cos(r.h) - (V.z - r.z) * sin(r.h) > 0 ? 1 : -1) : 0;
    this.s = { k: 'hij', t: 0, V, old, side: k, k0, v: sp, look, cop, seat, from: this.loose.at(-1), a: [0, 0, 0], h: r.h, p: 0, tall: V.q.s[0][1] > .9 ? .25 : 0 };
    w.ease(.9); S.foot = false; f.on = false; f.room = null; f.on2 = null; f.hop = null; f.auto = null; r.car = V; D.into(V); r.v = sp; D.seq = this.s; w.dressBody(); this.chase?.snap(r); f.m.visible = true; f.m.cast.visible = true; f.m.material = f.out; rest(f.m); base(f.m, 'perch'); f.m.position.set(...seat); f.m.rotation.set(0, r.h, 0); document.body.classList.remove('fly'); this.snd.whoosh?.(); this.snd.stroke?.(.4); if (old) D.onOut?.(old);
  }
  /** gas and brakes while nobody's holding the wheel: keep going, and don't run into whoever's in front */
  hands() { const s = this.s, r = this.rider, c = cos(r.h), n = sin(r.h); let stop = 0; for (const o of this.traffic.v) { const dx = o.x - r.x, dz = o.z - r.z, f = dx * n + dz * c; if (f > 0 && f < (r.l + o.l) / 2 + 2 + r.v * .45 && abs(dx * c - dz * n) < (r.w + o.w) / 2 + .2 && o.v < r.v) stop = 1; } for (const d of [4, 8]) if (collide({ x: r.x + n * (d + r.l / 2), z: r.z + c * (d + r.l / 2) }, .9)) stop = 1; return { gas: stop ? -.8 : r.v < s.v ? .7 : 0, st: 0, br: 0, up: 0 }; }
  /** drive.js calls this instead of its own walk to the door */
  play(s, dt) {
    const V = s.V, D = this.drive, m = this.walk.foot.m, t = s.t += dt, L = s.from, z0 = V.q.s[0][2], [bx, bz] = V.side(s.side, .17, z0), by = V.y + .3 + s.tall; let ax, ay, az, ah;
    if (L.V) { const O = L.V, [px, pz] = O.side(s.k0, .02, O.q.s[0][2]); ax = px; ay = O.y + .42; az = pz; ah = O.h; } else { ax = L.H.x; ay = L.H.y + .5; az = L.H.z; ah = L.H.h; }
    const face = V.h - s.side * PI / 2;
    if (t < UP) { const u = ease(t / UP), S = L.V ? L.V.seat(0) : [L.H.x, L.H.y + .1, L.H.z]; m.position.set(lerp(S[0], ax, u), lerp(S[1], ay, u), lerp(S[2], az, u)); m.rotation.set(0, ah + angDiff(ah, face) * u * .7, 0, 'YXZ'); }
    else if (t < LAND) { if (!s.p) { s.p = 1; base(m, null); act(m, 'jump', { T: LAND - UP + .08 }); this.brawl.slow = max(this.brawl.slow || 0, .95); this.snd.whoosh?.(); } const k = (t - UP) / (LAND - UP); m.position.set(lerp(ax, bx, k), lerp(ay, by, k) + sin(k * PI) * .62, lerp(az, bz, k)); const h0 = ah + angDiff(ah, face) * .7; m.rotation.set(0, h0 + angDiff(h0, face) * min(1, k * 1.4), 0, 'YXZ'); }
    else if (t < IN) {
      if (s.p === 1) { s.p = 2; base(m, 'cling'); jolt(V, s.side * 7, 0); V.wob = .7; this.rider.shake = .35; this.snd.thud?.(.9); this.snd.clank?.(.4); if (V.door) V.open = 1; } if (s.p === 2 && t > PULL) { s.p = 3; act(m, 'hurl'); this.throwOut(s); } m.position.set(bx, by, bz); m.rotation.set(0, face, 0, 'YXZ'); }
    else { const win = V.pane && s.side < 0; if (s.p < 4) { s.p = 4; act(m, win ? 'slide' : 'swing', { T: win ? .4 : .34 }); base(m, inCar(V, 'drive')); } const u = ease(clamp((t - IN) / (SIT - IN), 0, 1)), p = V.q.s[0], a = D.v3.set(p[0], p[1] + (m.A?.V[12] || 0), p[2]).applyMatrix4(V.body.matrixWorld); m.position.set(lerp(bx, a.x, u), lerp(by, a.y, u) + sin(u * PI) * (win ? .34 : .12), lerp(bz, a.z, u)); m.rotation.set(0, face + angDiff(face, V.h) * u, 0, 'YXZ'); if (t >= SIT) { this.end(s); return; } } m.walk(.05);
  }
  end(s) { const V = s.V, D = this.drive; this.s = null; V.mine = 1; m0(this.walk.foot.m); D.seat(V); D.onTake?.(V, s.cop, true); const R = this.record?.(); R?.add('jump'); this.onDone?.(V); this.S.jacks = (this.S.jacks || 0) + 1; }
  /** whoever was driving goes out of the door, over and over, and lies there a while before running */
  throwOut(s) {
    const V = s.V, wet = V.q.med === 'water', out = V.door ? 1 : s.side, [x, z] = V.side(out, wet ? .9 : .7, V.q.s[0][2] - (out === s.side ? .95 : 0)), c = cos(V.h), n = sin(V.h), v = this.rider.v * .74, a = new Actor(this.scene, s.look, x, z, V.h, V.y + .5); a.m.visible = true; base(a.m, 'tumble'); this.snd.yelp?.(); this.rolls.push({ a, x, z, y: V.y + .5, vx: n * v + c * out * 3, vz: c * v - n * out * 3, vy: 2.2, yaw: V.h, tilt: .2, dir: Math.random() < .5 ? 1 : -1, sp: 4 + v * .2, down: 0, t: 0, wet }); if (this.rolls.length > 4) this.rolls.shift().a.off();
  }
  roll(q, dt) {
    q.t += dt; const g = q.wet ? -.9 : ground(q.x, q.z, q.y + .5); if (!q.down) { q.vy -= 13 * dt; q.y += q.vy * dt; q.tilt = min(1.52, q.tilt + q.sp * dt); if (q.y <= g + .02) { q.y = g; if (q.wet) { q.gone = 1; this.snd.splash?.(.8); return; } if (q.vy < -2.4) { q.vy *= -.3; this.snd.thud?.(.6); } else q.vy = 0; if (q.tilt >= 1.5) { q.down = q.t; fall(q.a.m, q.dir); } } } else { const e = Math.exp(-3 * dt); q.vx *= e; q.vz *= e; q.y = damp(q.y, g, 14, dt); }
    if (q.down && q.t > q.down + 2.1) { q.up = (q.up || 0) + dt; if (q.up === dt) rise(q.a.m); q.tilt = 1.52 * (1 - ease(min(1, q.up / .7))); if (q.up > .75) { const a = q.a; a.x = q.x; a.z = q.z; a.y = q.y; a.yaw = q.yaw; q.gone = 2; this.drive.run.push({ a, t: 0, h: atan2(q.x - this.rider.x, q.z - this.rider.z) }); return; } }
    q.x += q.vx * dt; q.z += q.vz * dt; push(q, .34); const m = q.a.m; m.walk(.05); m.position.set(q.x, q.y + sin(q.tilt) * .14, q.z); m.rotation.set(-q.tilt * q.dir, q.yaw, 0, 'YXZ');
  }
  /** nobody at the wheel */
  coast(q, dt) {
    const V = q.V, H = q.H, o = V || H, R = V ? V.w / 2 : .4, L = V ? V.l / 2 - R : .6, wet = V?.q.med === 'water'; if (V && V === this.rider.car || H && !this.rider.car && !this.S.foot) return true; q.t = (q.t || 0) + dt; if (H && (q.v < 4 || q.fell)) { if (!q.fell) { q.fell = 1; H.lay = { a: 0, v: .6, s: Math.random() < .5 ? -1 : 1 }; } const L = H.lay, a0 = L.a; L.a = min(1.16, L.a + (L.v += dt * 7) * dt); if (L.a === 1.16 && a0 < 1.16) { this.snd.clank?.(.7); this.snd.thud?.(.6); for (let i = 0; i < 6; i++) this.brawl.kegs?.spark(H.x, H.y + .15, H.z, sin(q.h) * q.v * .5 + rnd(-1, 1), rnd(.5, 1.6), cos(q.h) * q.v * .5 + rnd(-1, 1), .4); } } q.v -= min(q.v, (wet ? 1.6 : H?.lay?.a > 1 ? 6 : 2.4 + q.v * .12) * dt); const x = o.x + sin(q.h) * q.v * dt, z = o.z + cos(q.h) * q.v * dt; let hit = null;
    if (!wet) { for (const e of [1, 0, -1]) { const p = { x: x + sin(o.h) * L * e, z: z + cos(o.h) * L * e }; if (collide(p, R)) hit = 1; } for (const c of this.traffic.v) if (hyp(c.x - x, c.z - z) < (c.w + (V?.w || .7)) / 2 + (abs(cos(c.yaw - atan2(c.x - x, c.z - z))) > .6 ? (c.l - c.w) / 2 + L : 0)) hit = 2; } else { const p = { x, z }; if (collide(p, 1.4)) hit = 1; }
    if (hit) { if (q.v > 2) { this.snd.crash?.(min(1, q.v * .08)); this.snd.thud?.(.8); if (V) { jolt(V, 0, -q.v * .8); V.wob = .8; this.drive.hurt(V, max(0, q.v - 6) * 1.2); } } q.v = 0; } else { o.x = x; o.z = z; } if (!wet) o.y = damp(o.y, ground(o.x, o.z, o.y + .5) + (V ? .015 : 0), 16, dt);
    if (V) V.v = q.v; else { const m = this.rider.m; q.sp += q.v * dt / .25; const la = H.lay?.a || 0; m.root.position.set(H.x, H.y + sin(la) * .2, H.z); m.body.rotation.z = sin(q.t * 9) * min(.16, q.v * .02) * (1 - la / 1.16) - la * (H.lay?.s || 0); m.front.rotation.y = sin(q.t * 9 + 1) * min(.3, q.v * .035) * (1 - la / 1.16) + la * .4 * (H.lay?.s || 0); m.wf.rotation.x = m.wr.rotation.x = q.sp; } return q.v < .05 && !(H && !(H.lay?.a > 1.15));
  }
  // ================= every frame =================
  step(dt) {
    this.t += dt; for (const q of [...this.loose]) if (this.coast(q, dt)) this.loose.splice(this.loose.indexOf(q), 1); for (const q of [...this.rolls]) { this.roll(q, dt); if (q.gone) { if (q.gone === 1) q.a.off(); this.rolls.splice(this.rolls.indexOf(q), 1); } }
    if (this.s && this.drive.seq !== this.s) this.s = null; const S = this.S; if ((this.ct = (this.ct || 0) - dt) < 0) { this.ct = .1; this.tg = S.foot || this.s ? null : this.find(); } const q = this.tg, m = this.m; if (q && !this.free) this.tg = null; m.visible = !!this.tg; if (this.tg) { const o = q.o, y = (o.y || 0) + (SPEC[q.k]?.l > 6 ? 3.4 : 2.05) + sin(this.t * 6) * .08; m.position.set(o.x, y, o.z); m.quaternion.copy(this.cam.quaternion); if (!S.tipJack) { S.tipJack = 1; const k = this.jobs?.fighting; this.help(`Match its speed, get right beside it, and press ${k ? 'F' : 'E'} to jump across.`, `Match its speed, get right beside it, and tap ${k ? 'the button at the top' : 'Jump'} to jump across.`); } }
  }
  off() { this.s = null; this.tg = null; this.m.visible = false; this.loose.length = 0; for (const q of this.rolls) q.a.off(); this.rolls.length = 0; }
}
const m0 = m => { m.rotation.set(0, 0, 0); };

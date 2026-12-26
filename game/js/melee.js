// Fist fights, everything past the punch: catch his arm as he swings, step out of the way, throw him into his friends or a wall, and pick up what's lying around.
// brawl.js calls this only when nobody has a gun. Gunfights don't come through here.
import { THREE, clamp, damp, angDiff } from './core.js';
import { act, base, struck, fall, rise } from './acts.js';
import { give, gunGeo, wield, push, floorAt } from './guns.js';
import { jolt } from './springs.js';
import { heightAt, kerbAt } from './plan.js';
import { Arts } from './arts.js';

const { sin, cos, PI, hypot: hyp, atan2, random } = Math, pick = a => a[random() * a.length | 0], rnd = (a, b) => a + random() * (b - a);
/** n: how many blows it's good for. d: what one does. r: how far it reaches */
const ARM = { bat: { n: 9, d: 2, r: 2.5, w: 'a bat' }, pipe: { n: 12, d: 2, r: 2.35, w: 'a pipe' }, bottle: { n: 1, d: 3, r: 1.9, w: 'a bottle' }, plank: { n: 4, d: 2.5, r: 2.6, w: 'a plank' } };
const CATCH = .36; // how long before the blow lands you can still catch it, in seconds

export class Melee {
  constructor(b) { this.b = b; this.items = []; this.w = null; this.gt = 0; this.dg = 0; this.gc = 0; this.tc = 0; this.hold = null; this.cues = null; this.n = { hits: 0, counter: 0, thrown: 0, dodge: 0, armed: 0 }; this.arts = new Arts(this); }
  /** a fist fight, and you're in it */
  get on() { const b = this.b; return b.on && !b.o?.ring?.lying && !b.gunfight && !b.loose && b.S.foot && b.S.mode === 'ride'; }
  get S() { return this.b.S; }
  // ================= starting and stopping =================
  start() {
    const b = this.b, o = b.o, R = o.R || null, f = b.foot; document.body.classList.add('fists'); this.label(1); b.up.forEach((q, i) => { q.blk = !o.spar && (i % 3 === 2 || (o.tough || 0) > 1 && i % 2); }); this.gt = this.dg = this.gc = this.tc = 0; this.hold = null; if (this.items.length || o.ring) return;
    const n = Math.min(3, 1 + (b.up.length > 2 ? 1 : 0) + (random() < .5 ? 1 : 0)); for (let i = 0; i < n; i++) for (let t = 0; t < 9; t++) { const a = random() * 6.28, r = rnd(2.4, 5), q = { x: f.x + sin(a) * r, z: f.z + cos(a) * r }, x0 = q.x, z0 = q.z; push(q, .3, R); if (hyp(q.x - x0, q.z - z0) > .05 || Math.abs(floorAt(q.x, q.z, R, f.y) - f.y) > .3) continue; this.drop(pick(R ? ['bottle', 'bottle', 'plank', 'pipe'] : ['bottle', 'pipe', 'plank', 'bat']), q.x, q.z, f.y); break; }
  }
  stop() { this.arts.off(); document.body.classList.remove('fists'); this.label(0); for (const q of this.b.e) if (q.hp > 0 && (q.tilt > .05 || q.st === 'held')) { if (['fly', 'floor', 'up', 'held'].includes(q.st)) q.st = 'idle'; q.hop = 0; rise(q.m); } this.let(); this.gt = this.dg = 0; this.bin(); this.cue([]); for (const i of this.items) i.t = Math.min(i.t, 6); }
  /** the two buttons on the glass that are Duck and Gun when there are guns */
  label(on) { for (const [id, a, c] of [['tDuck', 'Block', 'Duck'], ['tSwap', 'Throw', 'Gun']]) { const e = document.getElementById(id); if (e) e.textContent = on ? a : c; } }
  /** on the ground, with a ring round it */
  drop(k, x, z, y, vx = 0, vz = 0) { const b = this.b, m = new THREE.Mesh(gunGeo(k), b.mats.c), r = new THREE.Mesh(this.rg ||= new THREE.RingGeometry(.3, .36, 28).rotateX(-PI / 2), this.rm ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.25, .25), transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.rotation.set(PI / 2, 0, random() * 6); b.scene.add(m, r); this.items.push({ k, m, r, x, z, y, t: 40, n: ARM[k].n, vx, vz, s: 1 }); }
  gone(i) { this.b.scene.remove(i.m, i.r); this.items.splice(this.items.indexOf(i), 1); }
  // ================= what you're holding =================
  take(i) { const m = this.b.foot.m; this.w = { k: i.k, n: i.n }; this.gone(i); give(m, i.k, this.b.mats); base(m, 'club'); act(m, 'cock', { T: .2 }); this.b.snd.clack?.(); this.n.armed++; this.b.ui.pop(`You picked up ${ARM[this.w.k].w}`); }
  /** it's broken, or it's over */
  bin(broke) { const m = this.b.foot.m; if (!this.w) return; this.w = null; if (m.gun && ARM[m.gun.k]) give(m, null); if (m.A?.base === 'club') base(m, null); if (broke) this.b.snd.clack?.(); }
  /** in place of a punch, when you've got something. True if it was swung */
  swing(big) { const w = this.w; if (!w) return null; const A = ARM[w.k], f = this.b.foot; act(f.m, 'swat', { T: big ? .5 : .4 }); this.b.snd.whoosh?.(); return A; }
  /** it hit somebody. How much it hurt */
  used(q, big) {
    const w = this.w, b = this.b; if (!w) return 0; const A = ARM[w.k]; w.n--; if (w.k === 'bottle') { b.snd.smash?.(.5); this.bits?.(q.x, q.y + 1.5, q.z, 12, [.35, .75, .5]); this.bin(); } else { b.snd.hit?.(4); if (w.n <= 0) { b.word(q, 'Snap', 0); this.bits?.(q.x, q.y + 1.2, q.z, 6, [.6, .45, .3]); this.bin(1); } } return A.d + (big ? 1 : 0);
  }
  // ================= catching it =================
  /** whoever is about to hit you, soonest first */
  near() { const b = this.b, f = b.foot; let c = null, bt = 9; for (const q of b.up) { if (q.boss?.gun || !q.tg?.me || q.st !== 'wind' && !(q.st === 'hit' && !q.did)) continue; const t = q.st === 'wind' ? q.t + .1 : Math.max(0, q.t - .15), d = hyp(q.x - f.x, q.z - f.z); if (d < 2.4 && t < bt) { bt = t; c = q; } } return c ? { q: c, t: bt } : null; }
  guard() {
    if (!this.on || this.hold) return false; if (this.arts.guard()) return true; if (this.gc > 0) return false; const b = this.b, f = b.foot, n = this.near(); if (n && n.t < CATCH) { this.counter(n.q); return true; }
    this.gt = .42; this.gc = .55; f.act = null; act(f.m, 'block', { T: .46 }); if (n) f.h = atan2(n.q.x - f.x, n.q.z - f.z); return true;
  }
  counter(q) {
    const b = this.b, f = b.foot, a = atan2(q.x - f.x, q.z - f.z), d = hyp(q.x - f.x, q.z - f.z); f.h = a; this.gt = .5; this.gc = .3; f.act = null; act(f.m, 'parry'); if (d > .95) { b.lx = sin(a) * (d - .85); b.lz = cos(a) * (d - .85); b.lt = .12; } q.st = 'hurt'; q.t = 1.5; q.did = 1; q.yaw = a + PI; struck(q.m); this.n.counter++; b.onDeed?.('counter'); b.slow = Math.max(b.slow, .34); b.snd.clack?.(); b.word(q, 'Caught', 0);
    if (q.arm) { const k = q.arm; q.arm = 0; if (q.m.gun) give(q.m, null); base(q.m, null); if (ARM[k] && !this.w) { this.w = { k, n: ARM[k].n }; give(f.m, k, b.mats); base(f.m, 'club'); } else if (ARM[k]) this.drop(k, q.x, q.z, q.y); }
    b.later = { q, big: 1, a, t: .3, c: 1 }; this.nx = .16; this.arts.caught(q);
  }
  /** somebody on the floor, in the air or in your hands can't be hit */
  static off(q) { return q.st === 'fly' || q.st === 'floor' || q.st === 'held' || q.st === 'up'; }
  /** some of them know how to keep their hands up. A kick, a throw or something heavy gets through */
  blocks(q, big) { const b = this.b, f = b.foot; if (!q.blk || big || this.w || q.st !== 'move' || random() > .6 || Math.abs(angDiff(q.yaw, atan2(f.x - q.x, f.z - q.z))) > 1.1) return false; act(q.m, 'block', { T: .4 }); b.snd.thud?.(.35); b.word(q, 'Blocked', 0); q.t = Math.min(q.t, .15); return true; }
  /** a blow that would have landed. True if it didn't */
  takes(q, n) {
    const b = this.b, f = b.foot, a = atan2(q.x - f.x, q.z - f.z); if (this.dg > 0) return true; if (this.hold?.q && this.hold.t > 0) { return random() < .5; } if (this.gt > 0 && Math.abs(angDiff(f.h, a)) < 1.7) { b.snd.thud?.(.45); f.x -= sin(a) * .16; f.z -= cos(a) * .16; if (n > 1) b.hit(1); q.st = 'hurt'; q.t = .3; return true; } return false;
  }
  /** out of the way: a quick step, the way you're going, or back from whoever is nearest */
  dodge() {
    if (!this.on || this.dg > -.25 || this.hold) return this.on; const b = this.b, f = b.foot, q = this.near()?.q; let a = f.h; if (f.real < .8) a = q ? atan2(f.x - q.x, f.z - q.z) : f.h + PI; a = b.o?.ring?.aside() ?? a; b.lx = sin(a) * 1.9; b.lz = cos(a) * 1.9; b.lt = .26; this.dg = .36; act(f.m, 'weave'); b.snd.whoosh?.(); this.n.dodge++; const nr = q && q.st === 'wind' && q.t < .3; if (nr) { q.t = .02; b.onDeed?.('dodge'); } this.arts.slipped(nr); return true;
  }
  // ================= throwing =================
  throw() {
    if (!this.on || this.tc > 0 && !(this.arts.ctr > 0)) return false; if (this.hold) return true; const b = this.b, f = b.foot; let c = null, bd = 1.9; for (const q of b.up) { const dx = q.x - f.x, dz = q.z - f.z, d = hyp(dx, dz), a = Math.abs(angDiff(f.h, atan2(dx, dz))); if (q.st === 'fly' || q.st === 'floor' || (q.boss || q.hvy) && q.st !== 'hurt') continue; if (d + a * .4 < bd + .5 && d < 1.9) { bd = d + a * .4; c = q; } }
    if (this.arts.throw(c && !(this.w && hyp(c.x - f.x, c.z - f.z) > 1.25) ? c : null)) return true; if (!c) { act(f.m, 'grab'); this.tc = .5; b.snd.note?.(150, .07, 0, 'triangle', .18); return true; } this.bin(); f.act = null; f.h = atan2(c.x - f.x, c.z - f.z); act(f.m, 'grab', { T: .5 }); c.st = 'held'; c.did = 1; act(c.m, 'pulled', { T: .5 }); this.hold = { q: c, t: .42 }; this.tc = 2.4; b.snd.thud?.(.4); return true;
  }
  let() { const h = this.hold; this.hold = null; if (h?.q.st === 'held') { h.q.st = 'move'; h.q.t = .5; } }
  hurl() {
    const b = this.b, f = b.foot, { q } = this.hold, a = f.h; this.hold = null; if (q.hp <= 0) return; act(f.m, 'hurl'); Object.assign(q, { st: 'fly', t: .62, fa: a, tilt: .1, fd: random() < .5 ? 1 : -1, wall: 0, hop: 0, fs: 7.6, fn: 2, fu: .42 }); q.yaw = a + (q.fd > 0 ? PI : 0); fall(q.m, q.fd); b.snd.whoosh?.(); this.n.thrown++; b.onDeed?.('throw');
  }
  /** he's in the air, on the floor, or in your hands. Gives the walk code, or null if he can look after himself */
  own(q, dt) {
    const b = this.b, f = b.foot, R = b.o.R || null; if (q.hop) q.hop = Math.max(0, q.hop - dt * 2);
    if (q.st === 'held') { if (this.hold?.q !== q) { q.st = 'move'; q.t = .4; return null; } const k = Math.min(1, dt * 14), X = f.x + sin(f.h) * .66, Z = f.z + cos(f.h) * .66; q.x += (X - q.x) * k; q.z += (Z - q.z) * k; q.yaw += angDiff(q.yaw, f.h + PI) * k; q.gx = q.gz = 0; return .4; }
    if (q.st === 'fly') {
      const v = (q.fs ?? 7.6) * clamp(q.t / .62 + .25, .2, 1), sx = q.x, sz = q.z; q.tilt = Math.min(1.45, q.tilt + dt * 3.4); q.hop = sin(clamp(1 - q.t / .62, 0, 1) * PI) * (q.fu ?? .42); q.gx = sin(q.fa) * v; q.gz = cos(q.fa) * v; const nx = { x: q.x + q.gx * dt, z: q.z + q.gz * dt }, ax = nx.x, az = nx.z; push(nx, .3, R); const off = hyp(nx.x - ax, nx.z - az);
      if (off > .03 && !q.wall) { q.wall = 1; q.t = Math.min(q.t, .12); this.slam(q, sx, sz); }
      for (const p of b.up) if (p !== q && p.st !== 'fly' && p.st !== 'floor' && hyp(p.x - q.x, p.z - q.z) < .95 && !(p.fh > b.t9)) { p.fh = b.t9 + 1; b.land(p, true, q.fa, 1); b.snd.thud?.(.9); q.t = Math.min(q.t, .2); }
      if (q.t < 0) { q.st = 'floor'; q.t = rnd(1.3, 1.9); q.tilt = 1.52; q.hop = 0; b.snd.thud?.(1); this.hurt(q, q.fn ?? 2, q.fa); } return .05;
    }
    if (q.st === 'floor') { q.gx = q.gz = 0; if (q.t < 0) { rise(q.m); q.st = 'up'; q.t = .8; } else q.tilt = 1.52; return .05; }
    if (q.st === 'up') { q.gx = q.gz = 0; q.tilt = damp(q.tilt, 0, 7, dt); if (q.t < 0) { q.tilt = 0; q.st = 'move'; q.t = rnd(.4, 1.1); } return .05; } return null;
  }
  /** into something that doesn't move */
  slam(q, x, z) { const b = this.b; b.snd.hit?.(6); b.snd.thud?.(1.2); if (b.kegs) b.kegs.shk = Math.max(b.kegs.shk || 0, .5); b.word(q, 'Slam', 1); this.bits?.(q.x, q.y + .9, q.z, 5, [.7, .68, .64]); this.hurt(q, 2, q.fa + PI); for (const V of this.cars?.() || []) if (hyp(V.x - q.x, V.z - q.z) < V.l * .6 + .7) { jolt(V, cos(V.h) * sin(q.fa) * 3 - sin(V.h) * cos(q.fa) * 3, 0); b.snd.smash?.(.35); break; } }
  hurt(q, n, a) { if (q.hp <= 0) return; q.hp -= n; if (q.hp <= 0) { q.hp = 0; q.vx = sin(a) * .5; q.vz = cos(a) * .5; const t = q.tilt; this.b.drop(q); q.tilt = t; } }
  // ================= every frame =================
  step(dt) {
    const b = this.b, f = b.foot; b.t9 = (b.t9 || 0) + dt; this.gt -= dt; this.gc -= dt; this.tc -= dt; this.dg -= dt; this.arts.step(dt); if (this.w) wield(f.m, !f.fp); if (this.nx > 0 && (this.nx -= dt) <= 0) { f.act = { k: 13, t: 0, T: .34 }; act(f.m, b.o?.ring ? 'rboot' : 'boot'); }
    for (const i of [...this.items]) { if (Math.abs(i.vx) + Math.abs(i.vz) > .02) { const q = { x: i.x + i.vx * dt, z: i.z + i.vz * dt }; push(q, .1, b.o?.R || null); i.x = q.x; i.z = q.z; const k = Math.exp(-5 * dt); i.vx *= k; i.vz *= k; } i.t -= dt; const y = Math.max(i.y ?? 0, heightAt(i.x, i.z, (i.y || 0) + .5) + kerbAt(i.x, i.z, (i.y || 0) + .5)); i.m.position.set(i.x, y + .035, i.z); i.r.position.set(i.x, y + .012, i.z); i.r.visible = this.on && !this.w; if (i.t < 0) { this.gone(i); continue; } if (this.on && !this.w && !this.hold && hyp(i.x - f.x, i.z - f.z) < .62 && Math.abs(y - f.y) < .6) this.take(i); }
    if (!this.on) { if (this.hold) this.let(); return; } if (this.hold && (this.hold.t -= dt) < 0) this.hurl(); const C = []; for (const q of b.up) if (q.tg?.me && (q.st === 'wind' || q.st === 'hit' && !q.did)) C.push(q); this.cue(C);
  }
  /** a ring that closes on whoever is about to swing, gold when you can catch it */
  cue(l) {
    const b = this.b, E = this.cues ||= [0, 1, 2].map(() => { const e = document.createElement('div'); e.className = 'swing'; b.sight.after(e); return e; }), v = this.v ||= new THREE.Vector3(); E.forEach((e, i) => { const q = l[i]; if (!q) { if (e.className !== 'swing') e.className = 'swing'; return; } const t = q.st === 'wind' ? q.t + .1 : Math.max(0, q.t - .15); v.set(q.x, (q.y || 0) + 1.98, q.z).project(b.cam); if (v.z > 1) { e.className = 'swing'; return; } e.className = 'swing on' + (t < CATCH ? ' now' : ''); e.style.transform = `translate(${((v.x * .5 + .5) * innerWidth).toFixed(1)}px,${((.5 - v.y * .5) * innerHeight).toFixed(1)}px) translate(-50%,-50%) scale(${(1 + clamp(t / .7, 0, 1) * 1.5).toFixed(2)})`; });
  }
}

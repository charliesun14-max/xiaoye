// Fists. They wind up, you step in or step out. Three quick hits put somebody on the floor, and hitting them as they wind up stops them.
import { THREE, clamp, damp, angDiff } from './core.js';
import { heightAt, kerbAt, solidsNear } from './plan.js';
import { person } from './models.js';

const SHIRT = ['#2a2c34', '#3a3f4a', '#d8dade', '#23262e', '#4a4038'], HAIRS = ['#17141a', '#3a2a22', '#6a6a72', '#1f1a1c'], OW = ['砰!', '啪!', '咚!'], GO = ['Stay down. Stay down, it\'s only money.', 'My arm. I can\'t feel my arm.', 'He said that you\'d be alone. He said you\'d be easy.', 'I\'ve got a kid. I\'ve got a kid. Please.', 'It\'s you people who\'ll pay for this.'];
export class Brawl {
  constructor(c) { Object.assign(this, c); this.e = []; this.on = false; this.hp = 6; this.t = 0; this.cd = 0; this.side = 0; this.box = document.getElementById('hurt'); this.words = []; }
  /** put n people at a spot and have them wait for you */
  set(o) { this.end(); this.o = o; const n = o.n; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + .4, R = n > 1 ? 1.5 : 0, m = person({ hair: HAIRS[i % 4], shirt: o.shirt || SHIRT[i % 5], pants: '#1c222c', sleeve: 1, grim: 1, vest: i ? 0 : '#1a1c22', cap: i % 3 === 2 ? '#22303c' : 0, wide: 1 + (i % 3) * .07, h: .98 + (i % 3) * .05, glasses: i % 4 === 1 }); this.scene.add(m); this.e.push({ m, x: o.x + Math.cos(a) * R, z: o.z + Math.sin(a) * R, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), hp: 3 + (o.tough || 0), st: 'idle', t: Math.random(), vx: 0, vz: 0, side: i % 2 ? 1 : -1, tilt: 0 }); } this.hp = this.max(); this.lost = 0; }
  max() { return 6 + (this.bonus || 0); }
  end() { for (const q of this.e) { this.scene.remove(q.m); q.m.geometry.dispose(); } this.e = []; this.on = false; this.o = null; document.body.classList.remove('fight'); }
  get up() { return this.e.filter(q => q.hp > 0); }
  start() { this.on = true; document.body.classList.add('fight'); const q = this.up[0]; if (q && this.o.say) this.ui.toast(this.o.who, this.o.say, 4200); this.help('E, click or tap to hit. Step back when they wind up, or hit them first.', 'Tap Punch to hit. Step back when they wind up, or hit them first.'); for (const e of this.e) if (e.st === 'idle') { e.st = 'move'; e.t = .6 + Math.random() * 1.6; } }
  punch() {
    const f = this.foot, S = this.S; if (!this.on || this.cd > 0 || !S.foot || S.mode !== 'ride') return false; this.side ^= 1; this.combo = this.ct > 0 ? this.combo + 1 : 1; this.ct = .75; const big = this.combo % 3 === 0; this.cd = big ? .46 : .27; f.act = { k: big ? 13 : 10 + this.side, t: 0, T: big ? .36 : .25 };
    let b = null, bd = 2.05; for (const q of this.up) { const dx = q.x - f.x, dz = q.z - f.z, d = Math.hypot(dx, dz), a = Math.abs(angDiff(f.h, Math.atan2(dx, dz))), k = d + a * .5; if (d < 2.05 && a < 1.5 && k < bd + .8) { bd = k; b = q; } }
    if (!b) { this.snd.note?.(150, .07, 0, 'triangle', .18); return true; } const dx = b.x - f.x, dz = b.z - f.z, d = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz); f.h = a; if (d > 1.05) { this.lx = dx / d * (d - .95); this.lz = dz / d * (d - .95); this.lt = .1; }
    this.later = { q: b, big, a, t: .1 }; return true;
  }
  land(q, big, a) { if (q.hp <= 0) return; const early = q.st === 'wind'; q.hp -= big ? 2 : 1; q.st = 'hurt'; q.t = big ? .7 : early ? .8 : .42; const p = big ? 7 : 3; q.vx = Math.sin(a) * p; q.vz = Math.cos(a) * p; this.stop = big ? .09 : .045; this.snd.thud?.(big ? 1.3 : .8); this.snd.note?.(big ? 82 : 130, .14, 0, 'sine', .9); this.word(q, early ? '!' : OW[Math.random() * 3 | 0], big); if (q.hp <= 0) { q.st = 'down'; q.t = 1.7; q.vx *= 1.5; q.vz *= 1.5; if (Math.random() < .4) this.shout = { q, t: 1.75, s: GO[Math.random() * GO.length | 0] }; if (!this.up.length) { this.won = 1.0; } } }
  word(q, s, big) { const p = document.createElement('b'); p.textContent = s; p.className = big ? 'big' : ''; this.box.append(p); this.words.push({ p, x: q.x, y: q.m.position.y + 1.75, z: q.z, t: .6, r: (Math.random() - .5) * 24 }); }
  hit(n = 1) { this.hp -= n; const f = this.foot; f.act = { k: 14, t: 0, T: .3 }; this.snd.hit?.(3); this.box.classList.remove('on'); void this.box.offsetWidth; this.box.classList.add('on'); if (this.hp <= 0) { this.on = false; document.body.classList.remove('fight'); this.lost = 7; this.S.money = Math.max(0, this.S.money - 40); this.ui.toast(this.o.who, 'That\'s enough. Leave them there. Tell your grandmother that this was us being polite.', 5000); for (const q of this.up) { q.st = 'laugh'; q.t = 0; } } }
  step(dt, playing) {
    for (const w of [...this.words]) { w.t -= dt; const v = this.v ||= new THREE.Vector3(); v.set(w.x, w.y + (.6 - w.t) * .8, w.z).project(this.cam); if (w.t <= 0 || v.z > 1) { w.p.remove(); this.words.splice(this.words.indexOf(w), 1); continue; } const k = Math.min(1, (.6 - w.t) * 9); w.p.style.transform = `translate(${((v.x * .5 + .5) * innerWidth).toFixed(1)}px,${((.5 - v.y * .5) * innerHeight).toFixed(1)}px) translate(-50%,-50%) rotate(${w.r | 0}deg) scale(${(.5 + k * .6).toFixed(2)})`; w.p.style.opacity = Math.min(1, w.t * 4); }
    if (!this.e.length) return; const f = this.foot, S = this.S; if (this.stop > 0) { this.stop -= dt; dt *= .08; } this.cd -= dt; this.ct -= dt;
    if (this.lt > 0) { const k = Math.min(1, dt / this.lt); f.x += this.lx * k; f.z += this.lz * k; this.lx *= 1 - k; this.lz *= 1 - k; this.lt -= dt; f.resolve(); }
    if (this.later && (this.later.t -= dt) < 0) { const l = this.later; this.later = null; if (Math.hypot(l.q.x - f.x, l.q.z - f.z) < 1.75) this.land(l.q, l.big, l.a); }
    if (this.shout && (this.shout.t -= dt) < 0) { this.ui.toast(this.o?.who || 'Somebody', this.shout.s, 2600); this.shout = null; }
    const d0 = Math.hypot(this.o.x - f.x, this.o.z - f.z); if (!this.on && !this.lost && playing && S.foot && !f.room && d0 < 7 && this.up.length && S.mode === 'ride') this.start(); if (this.lost > 0 && (this.lost -= dt) <= 0) { this.lost = 0; this.hp = this.max(); for (const q of this.up) { q.st = 'idle'; q.hp = Math.max(q.hp, 2); } } if (this.on && (!S.foot || d0 > 26)) { this.on = false; document.body.classList.remove('fight'); for (const q of this.up) q.st = 'idle'; this.hp = this.max(); }
    const live = this.on && S.mode === 'ride'; let busy = this.e.filter(q => q.st === 'wind' || q.st === 'hit').length;
    for (const q of this.e) {
      const dx = f.x - q.x, dz = f.z - q.z, d = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz); let w = .06, gx = 0, gz = 0; q.t -= dt;
      if (q.hp > 0 && live) {
        if (q.st === 'move') { q.yaw += angDiff(q.yaw, a) * Math.min(1, dt * 9); const want = q.t < 0 && busy < 2 ? 1.05 : 2.3 + q.side * .3, k = clamp((d - want) * 2, -1, 1), sp = q.t < 0 && busy < 2 ? 3.6 : 2.1; gx = dx / d * k * sp + dz / d * q.side * (want > 2 ? .9 : 0); gz = dz / d * k * sp - dx / d * q.side * (want > 2 ? .9 : 0); w = 12.2; if (q.t < 0 && d < 1.35 && busy < 2) { q.st = 'wind'; q.t = .5; busy++; } }
        else if (q.st === 'wind') { q.yaw += angDiff(q.yaw, a) * Math.min(1, dt * 7); w = 15 + clamp(1 - q.t / .5, 0, .99); if (q.t < 0) { q.st = 'hit'; q.t = .26; q.did = 0; } }
        else if (q.st === 'hit') { const k = 1 - q.t / .26; w = 10 + clamp(Math.sin(k * Math.PI), 0, .99); gx = Math.sin(q.yaw) * 2.2; gz = Math.cos(q.yaw) * 2.2; if (!q.did && k > .4) { q.did = 1; if (d < 1.45 && Math.abs(angDiff(q.yaw, a)) < .8) this.hit(1); } if (q.t < 0) { q.st = 'move'; q.t = 1.1 + Math.random() * 1.6; } }
        else if (q.st === 'hurt') { w = 14.6; if (q.t < 0) { q.st = 'move'; q.t = .3 + Math.random() * .9; } } else if (q.st === 'idle' || q.st === 'laugh') { q.st = 'move'; q.t = .8 + Math.random(); }
      } else if (q.hp > 0) { if (d < 14) q.yaw += angDiff(q.yaw, a) * Math.min(1, dt * 3); w = q.st === 'laugh' ? .4 : .06; }
      else if (q.st === 'down') { q.tilt = damp(q.tilt, 1.5, 9, dt); w = .05; if (q.t < 0) { q.st = 'run'; q.t = 6; q.ra = a + Math.PI + (Math.random() - .5); } }
      else if (q.st === 'run') { q.tilt = damp(q.tilt, 0, 7, dt); if (q.tilt < .4) { q.yaw += angDiff(q.yaw, q.ra) * Math.min(1, dt * 8); gx = Math.sin(q.yaw) * 5; gz = Math.cos(q.yaw) * 5; w = 1.35; } if (q.t < 0) q.m.visible = false; }
      q.vx *= Math.exp(-7 * dt); q.vz *= Math.exp(-7 * dt); q.x += (gx + q.vx) * dt; q.z += (gz + q.vz) * dt; for (const o of this.e) if (o !== q && o.hp > 0 && q.hp > 0) { const ex = q.x - o.x, ez = q.z - o.z, l = Math.hypot(ex, ez); if (l < .8 && l > .01) { q.x += ex / l * (.8 - l) * .3; q.z += ez / l * (.8 - l) * .3; } } if (q.hp > 0 && d < .62) { q.x -= dx / d * (.62 - d); q.z -= dz / d * (.62 - d); }
      if (q.st !== 'run' || q.t > 4.5) for (const s of solidsNear(q.x, q.z)) { if (s.lo > 3 || s.h < .3 && s.h > 0) continue; const b = s.b ? { x0: s.b.I[0], z0: s.b.I[1], x1: s.b.I[2], z1: s.b.I[3] } : s, cx = clamp(q.x, b.x0, b.x1), cz = clamp(q.z, b.z0, b.z1), ex = q.x - cx, ez = q.z - cz, l = Math.hypot(ex, ez); if (l < .28 && l > 1e-4) { q.x += ex / l * (.28 - l); q.z += ez / l * (.28 - l); } }
      const y = heightAt(q.x, q.z) + kerbAt(q.x, q.z); q.y = q.y === undefined ? y : damp(q.y, y, 14, dt); q.m.position.set(q.x, q.y + Math.sin(q.tilt) * .14, q.z); q.m.rotation.set(-q.tilt, q.yaw, 0, 'YXZ'); q.m.walk(w);
    }
    if (this.won > 0 && (this.won -= dt) <= 0) { this.won = 0; this.on = false; document.body.classList.remove('fight'); this.gone = 8; this.onWin?.(); } if (this.gone > 0 && (this.gone -= dt) <= 0) { this.gone = 0; if (!this.up.length) this.end(); }
  }
}

// Off the ground: a jump, one hand on something low and over it, across the bonnet of a car, and a roll when there are guns about.
// foot.lp is what you're in the middle of. Nobody is ever moved at once: every one of these is a path that takes its time.
import { clamp, lerp, angDiff } from './core.js';
import { solidsNear, bars, heightAt, kerbAt, afoot, FLOOR } from './plan.js';
import { act } from './acts.js';
import { dry } from './drive.js';

const PI = Math.PI, hyp = Math.hypot, ez = t => t * t * (3 - 2 * t), LOW = 1.3, WIDE = 2.7, G = 12.5;
const roof = { sedan: 1.42, taxi: 1.42, police: 1.42, coupe: 1.18, scoot: 1 };
export class Leap {
  constructor(c) { Object.assign(this, c); this.foot.leap = this; this.n = { jump: 0, vault: 0, slide: 0, roll: 0 }; } // foot drive traffic snd S
  /** the first time you walk up against something you could go over, say how */
  hint(dt) { const S = this.S, f = this.foot; if (S.tipLeap || S.mode !== 'ride' || !S.foot || f.armed || f.v < 2 || (this.ht = (this.ht || 0) - dt) > 0 || this.busy || f.room?.key === 'cnmill') return; this.ht = .3; if (this.over(this.way())) { S.tipLeap = 1; this.help?.('Space to go over it.', 'Tap Jump to go over it.'); } }
  get busy() { const f = this.foot; return !!(f.air || f.ice || f.wet || f.lp || f.kd || f.on2 || f.hop || f.room?.lift || f.duckT); }
  /** which way: where you're pushing, or where you're facing */
  way() { const f = this.foot; return f.v > .6 ? f.va : f.lock ?? f.h; }
  /** Space on foot */
  press(k) {
    if (this.foot.air) return this.foot.chute.press(); if (this.foot.ice) return this.foot.ice.press(); if (this.foot.wet) return this.foot.swim.press(); if (this.S.mode === 'ride' && !this.off?.() && this.foot.swim?.action()) { this.foot.swim.do(); return true; } { const c = this.foot.chute; if (this.S.mode === 'ride' && !this.off?.() && c?.action()) { c.do(); return true; } }
    if (this.melee?.dodge() || this.foot.boxing) return true; const f = this.foot; if (!this.S.foot || this.S.mode !== 'ride' || this.busy || this.off?.()) return false; const a = this.way(), O = this.over(a);
    if (O) { const L = hyp(O.x - f.x, O.z - f.z), car = !!O.car; f.lp = { k: car ? 'slide' : 'vault', t: 0, T: clamp(.34 + L * .15, .5, .82), x0: f.x, z0: f.z, y0: f.y, x1: O.x, z1: O.z, y1: O.y, top: O.top, a, v: Math.max(3.2, f.v), at: O.at }; act(f.m, car ? 'slide' : 'vault', { T: f.lp.T }); this.snd.whoosh?.(); this.snd.step?.(0); this.n[f.lp.k]++; this.on?.(f.lp.k); return true; }
    if (f.armed && this.S.mode === 'ride' && f.guard) { f.lp = { k: 'roll', t: 0, T: .62, a, y: 0 }; f.auto = null; act(f.m, 'tuck', { T: .62 }); this.snd.whoosh?.(); this.n.roll++; this.on?.('roll'); return true; }
    f.lp = { k: 'jump', t: 0, T: 2, vy: 4.35, y: 0 }; act(f.m, f.v > 1.5 ? 'jump' : 'hopup', { T: .72 }); this.snd.step?.(0); this.n.jump++; this.on?.('jump'); return true;
  }
  /** what is at a point: 0 nothing, the height of something low, or 99 for a wall */
  at(x, z) {
    const f = this.foot, R = f.room, m = .26; let t = 0; const box = (b, h) => { if (x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m) t = Math.max(t, h > LOW ? 99 : h); };
    if (R) { const q = R.rect; if (!q || x < q[0] + m || x > q[2] - m || z < q[1] + m || z > q[3] - m || !R.built) return 99; for (const b of R.built.boxes) { if (b.y > 1.7 || b.y + b.h < .16) continue; box(b, b.y + b.h); } for (const p of R.built.people) if (Math.abs((p.y ?? 0) - 0) < 2 && hyp(p.x - x, p.z - z) < .42) return 99; if (!R.open) return t; }
    else for (const s of solidsNear(x, z)) { if (s.h < .3 && s.h > 0 || !bars(s, f.y)) continue; box(s, s.b ? 99 : s.h - (s.low ? 0 : FLOOR.y) - (Math.abs(f.y) < 1.2 && !FLOOR.y ? heightAt(x, z, f.y + .5) : 0)); }
    this.car = null; for (const o of [...this.drive.list, ...this.traffic.v]) { const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz > 40 || Math.abs((o.y || 0) - f.y) > 1.5 || o.gone1 || o.root && !o.root.visible) continue; const h = o.h && o.q ? o.h : o.yaw ?? o.h, s = Math.sin(h), c = Math.cos(h), lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) > o.w / 2 + .3 || Math.abs(lz) > o.l / 2 + .3) continue; const k = roof[o.k]; if (!k || Math.abs(o.v || 0) > 3) return 99; const top = k === 1 ? .98 : lz > o.l * .2 ? .86 : lz < -o.l * .36 ? .98 : k; if (top > t) { t = top; this.car = o; } }
    return t;
  }
  /** something low straight ahead with room to land behind it: { x, z, y, top, car } or null */
  over(a) {
    const f = this.foot, s = Math.sin(a), c = Math.cos(a); let d0 = -1, d1 = -1, top = 0, car = null; const reach = .95 + f.v * .2;
    for (let d = .1; d < 4; d += .1) { const h = this.at(f.x + s * d, f.z + c * d); if (h >= 99) return null; if (h > 0) { if (d0 < 0) { if (d > reach) return null; d0 = d; } top = Math.max(top, h); car ||= this.car; } else if (d0 >= 0) { d1 = d; break; } else if (d > reach) return null; }
    if (d1 < 0 || d1 - d0 > WIDE || top < .3) return null; const d = d1 + .16, x = f.x + s * d, z = f.z + c * d; if (this.at(x, z)) return null; const R = f.room; let y = f.y;
    if (!R) { if (!dry(x, z, f.y) || !afoot(x, z)) return null; y = heightAt(x, z, f.y + .5) + kerbAt(x, z, f.y + .5); if (Math.abs(y - f.y) > .9) return null; } return { x, z, y, top: Math.max(top, .45), car, at: (d0 + d1) / 2 / d };
  }
  /** foot.step hands over to this. True: it has moved you itself */
  run(dt) {
    const f = this.foot, P = f.lp; P.t += dt;
    if (P.k === 'jump') { P.vy -= G * dt; P.y += P.vy * dt; if (P.y <= 0 && P.vy < 0) { f.lp = null; f.jy = 0; this.snd.step?.(0); act(f.m, 'landed'); f.dip = .1; } else f.jy = P.y; return false; }
    if (P.k === 'roll') { const u = Math.min(1, P.t / P.T); f.v = 5.2 * (1 - .45 * u * u); f.va = P.a; f.h += angDiff(f.h, P.a) * Math.min(1, dt * 22); f.spin = ez(u) * PI * 2; if (u >= 1) { f.lp = null; f.spin = 0; } return false; }
    const u = Math.min(1, P.t / P.T), e = lerp(u, ez(u), .35), ox = f.x, oz = f.z; f.x = lerp(P.x0, P.x1, e); f.z = lerp(P.z0, P.z1, e); f.y = lerp(P.y0, P.y1, e); f.h += angDiff(f.h, P.a) * Math.min(1, dt * 16); f.va = P.a; f.v = P.v;
    // over the top of it at the right moment, however wide it is
    const at = clamp(P.at, .3, .7), w = e < at ? e / at : (1 - e) / (1 - at), rise = Math.sin(Math.min(1, w * 1.35) * PI / 2); f.jy = Math.max(0, (P.k === 'slide' ? P.top - .70 : P.top - .42)) * rise + (f.m.A?.V[12] || 0) * rise * (P.k === 'slide' ? 1 : .55);
    const mv = hyp(f.x - ox, f.z - oz); f.odo += mv; f.real = dt > 0 ? mv / dt : 0; if (u >= 1) { f.lp = null; f.jy = 0; this.snd.step?.(0); act(f.m, 'landed'); f.dip = .1; } return true;
  }
}

// In the water: off a pier, off a boat, or out of the sky. foot.wet is set for as long as you're in it, and foot.step hands over to run().
// The river is flat at y 0. You float with your shoulders out when you stop, and lie down to swim when you move. Push against any bank or pier to climb out.
import { clamp, lerp, damp, angDiff } from './core.js';
import { heightAt, kerbAt, solidsNear, PROM, RIVER } from './plan.js';
import { act, base, snap } from './acts.js';
import { dry } from './drive.js';
import { open } from './guns.js';

const { sin, cos, hypot: hyp, PI, abs, min, max } = Math, DEEP = -1.05, FOAM = [.93, .97, 1], C = .95;
export class Swim {
  /** c: S ui snd walk drive jobs help record law */
  constructor(c) { Object.assign(this, c); this.f = this.walk.foot; this.f.swim = this; }
  water(x, z, y = .4) { return x < PROM.x0 && !dry(x, z, y) && !solidsNear(x, z).some(s => s.h > .3 && !(s.y0 > 1.2) && x > s.x0 - .3 && x < s.x1 + .3 && z > s.z0 - .3 && z < s.z1 + .3); }
  /** water in front of you, near enough to jump into: { x, z, a } */
  edge() {
    const f = this.f; if (f.room || f.air || f.wet || f.lp || f.kd || f.hop || f.on2 || f.y > 6 || f.x > PROM.x0 + 3.4) return null; const s = sin(f.h), c = cos(f.h); for (let d = .5; d < 2.7; d += .3) if (!dry(f.x + s * d, f.z + c * d, f.y)) { const e = d + 1.7 + f.y * .3, x = f.x + s * e, z = f.z + c * e; return this.water(x, z) && this.water(x + s, z + c) ? { x, z, a: f.h } : null; } return null;
  }
  /** a bank, a pier or a pontoon in front of you: { x, z, y } */
  land() { const f = this.f; for (const o of [0, .45, -.45, .9, -.9]) { const s = sin(f.h + o), c = cos(f.h + o); for (let d = .5; d < 3.3; d += .25) { const x = f.x + s * d, z = f.z + c * d; if (!dry(x, z, .9) || !open(x, z, .3)) continue; const y = heightAt(x, z, .9) + kerbAt(x, z, .9); if (y < 1.5) return { x, z, y, a: f.h + o }; } } return null; }
  action() { const f = this.f; if (this.S.film > 0) return null; if (f.wet) return f.wet.k === 'swim' && this.land() ? { id: 'swim' } : null; return !this.jobs.fighting && this.edge() ? { id: 'swim' } : null; }
  text() { return this.f.wet ? 'Climb out' : 'Dive in'; }
  do() { const f = this.f; if (f.wet) { const e = this.land(); if (e) this.out(e); return; } const e = this.edge(); if (e) this.dive(e.x, e.z, e.a); }
  /** Space: out if there's a bank, or under for a moment */
  press() { const W = this.f.wet; if (W.k !== 'swim') return true; const e = this.land(); if (e) this.out(e); else if (!(W.dip > 0) && W.t > 1) { W.dip = 1.5; this.snd.splash?.(.35); } return true; }
  // ================= in =================
  dive(x, z, a, y0) { const f = this.f; this.start(); f.h = f.va = a; f.wet = { k: 'dive', t: 0, T: .72 + (y0 ?? f.y) * .05, from: [f.x, y0 ?? f.y, f.z], to: [x, z], px: 0 }; act(f.m, 'plunge', { T: f.wet.T + .5 }); this.snd.whoosh?.(); }
  start() { const f = this.f; this.gun?.(); f.lp = null; f.kd = null; f.jy = f.spin = 0; f.auto = null; f.hop = null; f.top = 0; this.walk.ease(.9); document.body.classList.add('wet'); this.record?.()?.add('dips'); if (!this.S.swam) { this.S.swam = 1; this.help('Swim the way you walk. Hold Shift to go faster. Space takes you under. Swim up to any bank or pier to climb out.', 'Swim the way you walk. Tap Jump to go under. Swim up to any bank or pier to climb out.'); } }
  /** over the side of a boat in the middle of nowhere */
  board(V) { const f = this.f, m = f.m.position.clone(); let s = 1, [x, z] = V.side(1, 1.9); if (!this.water(x, z)) { s = -1; [x, z] = V.side(-1, 1.9); } if (!this.water(x, z)) return false; const a = V.h + PI / 2 * -s; this.drive.leave(true); f.place(m.x, m.z, Math.atan2(x - m.x, z - m.z), null, max(.3, m.y)); f.yaw = V.h; this.dive(x, z, Math.atan2(x - m.x, z - m.z), max(.3, m.y)); return a !== null; }
  /** from the sky, or because the ground stopped */
  drop(v = 0, big = .6) { const f = this.f, y = f.m.position.y, px = f.m.rotation.x; this.start(); f.wet = { k: 'swim', t: 0, dip: 1.1, px, y: min(1.6, y + C) }; f.v = min(2.5, v); f.y = DEEP; base(f.m, 'tread'); this.spray(big); }
  /** every step on foot: standing on water isn't standing */
  wade() { const f = this.f; if (f.x > PROM.x0 - .1 || f.y > .9 || f.room || f.top || f.on2 || f.hop || this.S.mode !== 'ride' || dry(f.x, f.z, f.y + .4) || !this.water(f.x, f.z)) return false; this.drop(f.v, .4); return true; }
  // ================= swimming =================
  run(dt, inp) {
    const f = this.f, W = f.wet, m = f.m, k = inp.k; W.t += dt;
    if (W.k === 'dive') { const u = min(1, W.t / W.T), [x0, y0, z0] = W.from, e = u * (1.15 - .15 * u); f.x = lerp(x0, W.to[0], e); f.z = lerp(z0, W.to[1], e); f.y = lerp(y0, -.9, u * u) + sin(u * PI) * .55; f.v = 2.4; m.rotation.order = 'YXZ'; W.px = 2.05 * u * u * (3 - 2 * u); this.set(W.px, f.y + C, 0); m.walk(.05); if (u >= 1) { W.k = 'swim'; W.t = 0; W.dip = 1.15; W.y = f.y + C; f.y = DEEP; this.spray(.8); } return; }
    let mx = 0, mz = 0, run = k.ShiftLeft || k.ShiftRight ? 1 : 0; if (inp.touch) { mx = -(inp.tx || 0); mz = inp.ty || 0; run = hyp(mx, mz) > .92 ? 1 : 0; } else { mz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); mx = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0); f.yaw += ((k.ArrowLeft ? 1 : 0) - (k.ArrowRight ? 1 : 0)) * 2.3 * dt; }
    if (inp.pad) { const [a, b, c, d] = inp.pad; if (hyp(a, b) > .15) { mx = a; mz = -b; run = hyp(a, b) > .85 ? 1 : 0; } if (c) f.yaw -= c * 2.9 * dt; if (d) f.pitch = clamp(f.pitch + d * 1.6 * dt, -.5, .75); }
    W.dip = max(0, (W.dip || 0) - dt); const l = min(1, hyp(mx, mz)), top = l * (run ? 2.9 : 1.9) * (this.perk || 1) * (W.dip > 0 ? 1.15 : 1); f.v = damp(f.v, top, l ? 2.2 : 1.5, dt); if (l > .05) { const a = f.yaw - Math.atan2(mx, mz); f.h += angDiff(f.h, a) * min(1, dt * 4.2); if (abs(mx) > .1 && !f.fp && mz >= -.1) f.yaw += angDiff(f.yaw, a) * min(1, dt * .7); } f.va = f.h;
    const pull = .72 + .56 * max(0, sin((m.A?.bt || 0) * PI * 2 - .9)), v = f.v * (f.v > .4 ? pull : 1), ox = f.x, oz = f.z, nx = clamp(ox + sin(f.h) * v * dt, RIVER.x0 + 3, PROM.x0 - .2), nz = clamp(oz + cos(f.h) * v * dt, RIVER.z0 + 5, RIVER.z1 - 5); let hit = 0;
    if (this.water(nx, nz)) { f.x = nx; f.z = nz; } else { hit = 1; if (this.water(nx, oz)) f.x = nx; else if (this.water(ox, nz)) f.z = nz; else if (!this.water(ox, oz)) { const e = this.land(); if (e) { this.out(e); return; } } } this.hulls(f); const mv = hyp(f.x - ox, f.z - oz); f.odo += mv; f.real = dt > 0 ? mv / dt : 0; f.y = DEEP; this.record?.()?.add('swim', mv); if (hit) f.v = damp(f.v, .5, 5, dt);
    W.push = hit && l > .4 ? (W.push || 0) + dt : 0; if (W.push > .3 && W.t > .5) { const e = this.land(); if (e) { this.out(e); return; } }
    const g = clamp((f.v - .25) / .8, 0, 1), u = W.dip > 0 ? min(1, W.dip / .45, 1) : 0; W.px = damp(W.px, lerp(.1, 1.3, g) + u * .25, 3.2, dt); W.y = damp(W.y ?? -.8, lerp(-.36, -.07, g) - u * .75, W.dip > 0 ? 5 : 3.4, dt); W.rl = damp(W.rl || 0, clamp(angDiff(f.h, f.yaw) * .1, -.2, .2) * g, 3, dt); this.set(W.px, W.y + sin(W.t * 1.9) * .03, W.rl); base(m, g > .3 ? run ? 'crawl' : 'breast' : 'tread'); m.walk(.05);
    if (u < .5 && (W.fo = (W.fo || 0) - dt * (.4 + f.v)) < 0) { W.fo = .32; this.foam(g); } if (g > .3 && u < .5 && (m.A?.bt || 0) < (W.lb || 0) - .4) this.snd.stroke?.(run ? .3 : .18); W.lb = m.A?.bt || 0;
  }
  set(px, y, rl) { const f = this.f, m = f.m; m.rotation.order = 'YXZ'; m.rotation.set(px, f.h, rl); m.position.set(f.x - sin(f.h) * sin(px) * C * .5, y - cos(px) * C, f.z - cos(f.h) * sin(px) * C * .5); m.visible = true; }
  /** boats are solid */
  hulls(p) { for (const b of this.drive.list) { if (b.q.med !== 'water' || abs(b.x - p.x) + abs(b.z - p.z) > 18) continue; const s = sin(b.h), c = cos(b.h), dx = p.x - b.x, dz = p.z - b.z, u = dx * c - dz * s, w = dx * s + dz * c, hw = b.w / 2 + .35, hl = b.l / 2 + .35; if (abs(u) > hw || abs(w) > hl) continue; const eu = hw - abs(u), ew = hl - abs(w); if (eu < ew) { const q = eu * (u < 0 ? -1 : 1); p.x += c * q; p.z -= s * q; } else { const q = ew * (w < 0 ? -1 : 1); p.x += s * q; p.z += c * q; } } }
  foam(g) { const f = this.f, P = this.drive.puffs, s = sin(f.h), c = cos(f.h); if (g > .3) for (const e of [-1, 1]) P.flat.add(f.x + c * e * .4 + s * .3, .04, f.z - s * e * .4 + c * .3, c * e * .5, 0, -s * e * .5, .34, 1, 1.8, .42, FOAM); else P.flat.add(f.x, .05, f.z, 0, 0, 0, .5, .9, 1.9, .28, FOAM); }
  spray(k) { const f = this.f, P = this.drive.puffs, n = 8 + k * 16 | 0; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, r = .3 + Math.random() * .4, v = (1 + Math.random() * 1.8) * (.6 + k); P.up.add(f.x + sin(a) * r, .1, f.z + cos(a) * r, sin(a) * v * .8, 2.2 + Math.random() * 3.4 * k, cos(a) * v * .8, .16 + Math.random() * .2, .8, .7 + Math.random() * .4, .5, FOAM); } P.flat.add(f.x, .05, f.z, 0, 0, 0, .8, 2.6, 1.9, .5, FOAM); P.flat.add(f.x, .06, f.z, 0, 0, 0, .3, 1.3, 1.3, .5, FOAM); this.snd.splash?.(k); }
  // ================= out =================
  out(e) {
    const f = this.f, m = f.m, W = f.wet, yaw = f.yaw, x = m.position.x, y = m.position.y, z = m.position.z, fp = f.pitch; f.wet = null; m.rotation.set(0, e.a, 0); this.walk.ease(1); f.place(e.x, e.z, e.a, null, e.y); f.yaw = yaw; f.pitch = fp; const T = 1.15; f.hop = { t: 0, T, dx: x - e.x, dy: max(y, -1.4) - e.y, dz: z - e.z, dh: 0, up: 1 }; base(m, null); act(m, 'clamber', { T, then: () => act(m, 'brush') }); document.body.classList.remove('wet'); this.spray(.12); this.snd.thud?.(.2); void W;
  }
  /** a new game, or somebody carried you off */
  off() { const f = this.f; if (!f.wet) return; f.wet = null; f.m.rotation.set(0, f.h, 0); base(f.m, null); document.body.classList.remove('wet'); }
}

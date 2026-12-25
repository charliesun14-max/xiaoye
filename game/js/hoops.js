// Five on five. The rules, the ball, and how nine other people think. No pictures of the hall in here: see rooms_arena.js. sport.js puts it on the screen and hands over what you press.
// The floor is measured from the middle: X along it (14 each way), Z across (7.5 each way). Team 0 shoots at +X.
import { THREE, clamp, lerp, angDiff, TAU } from './core.js';
import { COURT as C } from './arenaplan.js';
import { act, base, snap, strides, LET, ACTS } from './acts.js';
import { hand } from './pose.js';
import { U } from './render.js';

const hyp = Math.hypot, PI = Math.PI, G = 9.8, BR = .12, FY = .04, rnd = (a = 1, b = 0) => b + Math.random() * (a - b), sgn = Math.sign, gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) / .707; };
/** where a team stands when it has the ball: from the middle of its basket, forwards and sideways. One place for each of the five */
const SPOTS = [[[8.6, 0], [7.4, 3.6], [7.4, -3.6]], [[6.0, 5.4], [1.0, 6.7], [7.2, 3.4]], [[6.0, -5.4], [1.0, -6.7], [7.2, -3.4]], [[3.6, 3.1], [5.4, 2.2], [.8, 6.6]], [[1.6, -2.4], [4.6, -1.4], [1.7, 2.3]]];
export const hoopX = t => t ? -C.RIM : C.RIM;

export class Hoops {
  /** o: bodies: [five of ours, five of theirs] as { m, name, num, r: { sp, sh, in, df, rb } }, me: the one you are or null, len: seconds a quarter, quarters, on(what, data), whole: you switch to whoever has the ball */
  constructor(o) {
    Object.assign(this, { len: 60, quarters: 4, on: () => {}, me: null, whole: 0, level: .5 }, o); this.P = []; this.score = [0, 0]; this.q = 1; this.clock = this.len; this.sc = 24; this.has = 0; this.t = 0; this.stat = o.bodies.map(l => l.map(() => ({ p: 0, r: 0, a: 0, s: 0, b: 0 })));
    o.bodies.forEach((l, t) => l.forEach((b, i) => { const p = { ...b, t, i, x: (t ? 1 : -1) * (2 + i), z: (i - 2) * 1.6, y: 0, vx: 0, vz: 0, vy: 0, yaw: t ? -PI / 2 : PI / 2, sta: 1, st: 'run', cd: 0, slow: 0, think: rnd(.4), spot: 0, spotT: rnd(4), bt: 0, stat: this.stat[t][i] }; p.big = i > 2; this.P.push(p); base(p.m, 'bStand'); }));
    this.b = { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, by: null, st: 'dead', spin: 0, last: 0 }; this.net = [0, 0]; this.netV = [0, 0]; this.rim = [0, 0]; this.phase = 'wait';
  }
  team(t) { return this.P.filter(p => p.t === t); }
  /** the referee throws it up */
  tip() { this.phase = 'tip'; this.t = 0; this.b.by = null; this.b.st = 'tip'; Object.assign(this.b, { x: 0, y: 1.2, z: 0, vx: 0, vy: 0, vz: 0 }); for (const p of this.P) { const s = p.t ? 1 : -1; [p.x, p.z] = p.i === 4 ? [s * .75, 0] : [[s * 3.4, 2.6], [s * 2.6, -2.8], [s * .5, 3.2], [s * .4, -3.3]][p.i]; if (p.i === 2 || p.i === 3) p.x = s * 1.1; p.ox = p.x; p.oz = p.z; p.vx = p.vz = 0; p.yaw = Math.atan2(-p.x, -p.z); p.st = 'run'; } this.on('tip'); }
  // ================= every step =================
  step(dt, ctl) {
    this.t += dt; this.ctl = ctl; const b = this.b; for (const p of this.P) { p.cd -= dt; p.slow = Math.max(0, p.slow - dt); p.sta = clamp(p.sta + (p.fast ? -.13 : .085) * dt, 0, 1); }
    if (this.phase === 'tip') this.tipping(dt); else if (this.phase === 'live' || this.phase === 'in') this.clocks(dt);
    if (this.phase === 'live' || this.phase === 'in' || this.phase === 'tip') for (const p of this.P) { if (p.st === 'air' || p.st === 'shoot' || p.st === 'fly') continue; if (p === this.me && ctl) this.drive(p, dt); else this.brain(p, dt); }
    for (const p of this.P) this.body(p, dt); this.apart(); this.ball(dt); for (const p of this.P) this.pose(p, dt);
    for (const i of [0, 1]) { this.rim[i] *= Math.exp(-dt * 5); this.netV[i] += (-this.net[i] * 210 - this.netV[i] * 9) * dt; this.net[i] += this.netV[i] * dt; }
  }
  clocks(dt) {
    const b = this.b; if (this.phase === 'in') { this.inT -= dt; if (this.inT < .75 && b.st !== 'dead' && hyp(this.inb.p.x - b.x, this.inb.p.z - b.z) < 2.2) { b.st = 'dead'; } if (this.inT <= 0) this.inbound(); return; } if (this.free) return;
    if (this.clock > 0) { this.clock -= dt; if (this.clock <= 0) { this.clock = 0; this.on('buzzer'); if (b.st !== 'shot') { this.period(); return; } } } else if (b.st !== 'shot') { this.period(); return; }
    if (b.by || b.st === 'pass') { this.sc -= dt; if (this.sc <= 0) { this.on('late', this.has); this.on('whistle'); this.give(1 - this.has, 0); } }
  }
  period() { if (this.q >= this.quarters && this.score[0] !== this.score[1]) { this.phase = 'over'; this.on('over'); return; } this.q++; this.phase = 'break'; this.on('period', this.q); if (this.q > this.quarters) this.clock = 40; else this.clock = this.len; }
  /** carry on after a break */
  resume() { this.sc = 24; this.give(this.q % 2, 1); }
  /** a team gets the ball at the side or under a basket: how = 0 where it went out, 1 from the middle, 2 after a basket */
  give(t, how) {
    const b = this.b, s = t ? 1 : -1; this.has = t; this.phase = 'in'; this.sc = 24; this.passer = null; const T = this.team(t); let x, z; if (how === 2) { x = hoopX(1 - t) + s * -sgn(hoopX(1 - t)) * 0; x = sgn(hoopX(1 - t)) * (C.L + .35); z = b.z > 0 ? 1.4 : -1.4; } else if (how === 1) { x = 0; z = C.W + .3; } else { x = clamp(b.x, -C.L + 1, C.L - 1); z = (b.z >= 0 ? 1 : -1) * (C.W + .3); }
    const p = how === 2 ? T[3 + (rnd() < .5 ? 1 : 0)] : T.filter(q => q !== this.me).sort((a, c) => hyp(a.x - x, a.z - z) - hyp(c.x - x, c.z - z))[0]; this.inb = { p, x, z, how }; this.inT = how === 2 ? 1.7 : 1.6; b.st = how === 2 ? b.st : 'dead'; b.by = null; for (const q of this.P) { q.want = null; if (q.st !== 'fly') q.st = q.y > 0 ? q.st : 'run'; } this.me0();
  }
  inbound() { const { p, x, z } = this.inb, b = this.b; if (hyp(p.x - x, p.z - z) > .8 && this.inT > -2.4) return; const T = this.team(p.t).filter(q => q !== p), to = (this.me?.t === p.t && this.me !== p && !this.whole ? this.me : T[0]) || T[0]; b.by = p; b.st = 'hold'; p.st = 'run'; this.phase = 'live'; this.inb = null; this.pass(p, to === p ? T[1] : to, 1); }
  /** everybody else's idea of who to control */
  me0() { if (this.whole && this.me && this.has === this.me.t && this.inb && this.me === this.inb.p) this.sw(this.team(this.me.t)[0]); }
  sw(p) { if (!p || p === this.me) return; this.me = p; this.on('me', p); }
  tipping(dt) {
    const b = this.b; if (this.t < .9) { b.y = 1.15 + Math.sin(this.t * 3) * .03; return; } if (b.st === 'tip') { b.st = 'toss'; b.vy = 7.1; this.on('whistle'); }
    if (this.t > 1.35) for (const p of this.P) if (p.i === 4 && p.y === 0 && !p.tipped) { const mine = p === this.me || this.me && this.me.t === p.t; if (p !== this.me) { this.jump(p, mine ? 3.7 : 3.65); p.tipped = 1; } }
    if (this.t > 1.62 && b.vy < 0) { const a = this.P[4], c = this.P[9], w = (this.ctl?.tapT ? clamp(1 - Math.abs(this.ctl.tapT - 1.55) * 2.2, 0, 1) * .4 : 0) + .35 + rnd(.3) + (a.r.rb - c.r.rb) * .5 > .5 ? 0 : 1; const to = this.team(w)[0]; for (const p of this.P) p.tipped = 0; this.has = w; this.phase = 'live'; this.sc = 24; b.by = w ? c : a; b.st = 'hold'; this.pass(b.by, to, 1); this.on('thud'); }
  }
  // ================= bodies =================
  top(p) { return (p.big ? 4.75 : 5.1) * (.94 + p.r.sp * .14) * (p.fast && p.sta > .04 ? 1.36 : 1) * (this.b.by === p ? .93 : 1) * (p.slow > 0 ? .35 : 1); }
  go(p, x, z, k = 1) { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); if (d < .12) { p.wx = p.wz = 0; return d; } const s = Math.min(1, d / .9) * k; p.wx = dx / d * s; p.wz = dz / d * s; return d; }
  jump(p, v) { if (p.y > 0) return; p.vy = v; p.y = .001; p.st = 'air'; }
  body(p, dt) {
    if (p.st === 'fly') { this.flying(p, dt); return; } if (p.y > 0 || p.vy > 0) { p.vy -= G * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; if (p.st === 'air') p.st = 'run'; if (p.st === 'shoot' && p.sh?.out) { p.st = 'run'; p.sh = null; } this.on('land', p); } }
    if (p.st === 'shoot') this.shooting(p, dt); const air = p.y > 0 || p.st === 'shoot', top = this.top(p), wx = air ? p.vx * .97 : (p.wx || 0) * top, wz = air ? p.vz * .97 : (p.wz || 0) * top, a = (air ? 1.2 : 15) * dt, dx = wx - p.vx, dz = wz - p.vz, d = hyp(dx, dz); if (d > a) { p.vx += dx / d * a; p.vz += dz / d * a; if (d > 5.5 && !air && p.v > 2.6 && p.cd2 < this.t) { p.cd2 = this.t + .7; this.on('squeak', p); } } else { p.vx = wx; p.vz = wz; } p.cd2 ??= 0;
    p.x += p.vx * dt; p.z += p.vz * dt; const LX = this.LX || C.L, LZ = this.LZ || C.W, out = this.inb?.p === p || this.phase === 'in' || this.phase === 'break' || this.phase === 'over' ? .8 : -.3; p.x = clamp(p.x, -LX - out, LX + out); p.z = clamp(p.z, -LZ - out, LZ + out); p.v = hyp(p.vx, p.vz);
    const f = p.end ?? (p.face !== undefined && p.face !== null) ? p.end ?? p.face : p.v > .5 ? Math.atan2(p.vx, p.vz) : p.yaw; p.yaw += angDiff(p.yaw, f) * (1 - Math.exp(-dt * (air ? 9 : 11)));
  }
  apart() { const L = this.P; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], c = L[j]; if (Math.abs(a.y - c.y) > .9) continue; const dx = c.x - a.x, dz = c.z - a.z, d = hyp(dx, dz) || .01, m = .72 - d; if (m <= 0) continue; const ka = a.st === 'fly' ? .1 : a.set ? .15 : 1, kc = c.st === 'fly' ? .1 : c.set ? .15 : 1, s = m / (ka + kc) * .6; a.x -= dx / d * s * ka; a.z -= dz / d * s * ka; c.x += dx / d * s * kc; c.z += dz / d * s * kc; const hit = (a.vx - c.vx) * dx / d + (a.vz - c.vz) * dz / d; if (hit > 4.4 && (this.bump0 || 0) < this.t) { this.bump0 = this.t + 1.4; this.on('bump', a); } } }
  /** what the body does, and where the hands are */
  pose(p, dt) {
    const m = p.m, b = this.b, mine = b.by === p, run = p.v > 1.1; if (!m) return; m.position.set(p.x, FY + p.y, p.z); m.rotation.y = p.yaw; const top = 6.6, code = strides(p, top, dt); m.walk(p.y > .02 || p.st === 'fly' ? 16 : code);
    let w = 'bStand'; if (this.phase === 'over') w = this.score[p.t] > this.score[1 - p.t] ? 'bJoy' : 'bSad'; else if (mine) w = b.st === 'drib' ? 'bDrib' : 'bHold'; else if (p.st === 'air') w = m.A?.n ? m.A.base : 'bDef'; else if (this.has !== p.t && this.phase === 'live' && p.guard && !(p.fast && p.v > 4.5)) w = 'bDef'; else if (run) w = 'bRun'; else if (p.call > this.t) w = 'bWant'; if (m.A?.base !== w) base(m, w); if (w === 'bRun' && m.A) { const ph = m.geometry.attributes.iA?.array[3] || 0; m.A.bt = (((ph + U.uTime.value * 7.5) * 1.25 / TAU) % 1 + 1) % 1; }
  }
  hands(p, o) { const V = p.m?.A?.V, h = p.m?.scale.y || 1, c = Math.cos(p.yaw), s = Math.sin(p.yaw), W = ([x, y, z]) => [p.x + (x * c + z * s) * h, FY + p.y + y * h, p.z + (z * c - x * s) * h]; if (!V) return [p.x, 1.1, p.z]; const R = hand(V, 0); if (o === 'r') return W([R[0], R[1], R[2] + .02]); if (o === 'up') return W([R[0] * .55, R[1] + .13, R[2] + .03]); const L = hand(V, 1); return W([(R[0] + L[0]) / 2, (R[1] + L[1]) / 2 + .02, (R[2] + L[2]) / 2 + .09]); }
  // ================= the ball =================
  ball(dt) {
    const b = this.b; b.t = (b.t || 0) + dt; b.px = b.x; b.py = b.y; b.pz = b.z;
    if (b.by) { const p = b.by; b.last = p.t; if (p.st === 'shoot' || p.st === 'fly') { const u = p.fl?.k === 'dunk' ? 0 : p.sh ? clamp(p.sh.t / .3, 0, 1) : clamp((p.fl?.t || 0) / .3, 0, 1), a = this.hands(p), c = this.hands(p, p.fl?.k === 'dunk' ? '' : 'up'); b.x = lerp(a[0], c[0], u); b.y = lerp(a[1], c[1], u); b.z = lerp(a[2], c[2], u); if (p.fl?.k === 'dunk') b.y += .1; }
      else if (b.st === 'drib') { const h = this.hands(p, 'r'), u = p.m?.A?.bt ?? (b.t * 2 % 1), lead = .1 + p.v * .02, g = u < .2 || u > .8 ? 1 : Math.abs(1 - 2 * (u - .2) / .6), y0 = h[1] - .13, was = b.gg || 0; b.x = h[0] + Math.sin(p.yaw) * lead; b.z = h[2] + Math.cos(p.yaw) * lead; b.y = FY + BR + (Math.max(.3, y0 - FY - BR)) * (1 - (1 - g) ** 1.35); if (was > .16 && g <= .16) this.on('bounce', p.v); b.gg = g; b.spin += dt * (4 + p.v * 1.4); }
      else { const h = this.hands(p); b.x = h[0]; b.y = h[1]; b.z = h[2]; } b.vx = p.vx; b.vz = p.vz; b.vy = 0; return; }
    if (b.st === 'dead') { if (this.inb && this.inT < .7) { const p = this.inb.p, h = this.hands(p), k = 1 - Math.exp(-dt * 9); b.x += (h[0] - b.x) * k; b.y += (h[1] - b.y) * k; b.z += (h[2] - b.z) * k; return; } } if (b.st === 'tip') return;
    if (b.st === 'pass') { this.passing(dt); return; }
    this.fall(b, dt); if (this.phase !== 'live') return; if (b.st === 'loose' || b.st === 'shot' && b.touched) { this.grab(dt); if (!b.by && b.y < 1 && (Math.abs(b.x) > C.L + .1 || Math.abs(b.z) > C.W + .1)) { this.on('whistle'); this.on('out', 1 - b.last); this.give(1 - b.last, 0); } }
  }
  /** a ball nobody has: falling, bouncing, rolling */
  fall(b, dt) {
    const n = Math.max(1, Math.ceil(dt * 260)), h = dt / n; for (let i = 0; i < n; i++) { const y0 = b.y; b.vy -= G * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; this.iron(y0, b); if (b.y < FY + BR && b.vy < 0) { b.y = FY + BR; const v = -b.vy; if (v > .7) { b.vy = v * .74; b.vx *= .86; b.vz *= .86; this.on('bounce', v); if (b.st === 'shot') this.missed(b); } else { b.vy = 0; b.vx *= Math.exp(-h * 1.1); b.vz *= Math.exp(-h * 1.1); } } } b.spin += hyp(b.vx, b.vz) * dt * 3;
    for (const [k, L, v] of [['x', C.L + 3, 'vx'], ['z', C.W + 2.1, 'vz']]) if (Math.abs(b[k]) > L) { b[k] = sgn(b[k]) * L; b[v] *= -.4; }
  }
  /** glass, the front of the board, the ring, and through it */
  iron(y0, b) {
    for (const s of [-1, 1]) { const X = b.x * s; if (X < 11.4) continue; const i = s > 0 ? 0 : 1;
      if (X + BR > C.BOARD && X < C.BOARD + .12 && Math.abs(b.z) < .98 && b.y > 2.82 && b.y < 4.05) { if (b.vx * s > 0) { this.on('board', Math.abs(b.vx)); b.vx *= -.62; b.touched = 1; } b.x = s * (C.BOARD - BR - .001); }
      const dx = X - C.RIM || 1e-5, d = hyp(dx, b.z), rx = C.RIM + dx / d * (C.R + .012), rz = b.z / d * (C.R + .012), nx = X - rx, ny = b.y - C.H, nz = b.z - rz, D = hyp(nx, ny, nz); if (D < BR + .012 && !(b.st === 'loose' && b.thru > 0)) { const ux = nx / D, uy = ny / D, uz = nz / D, vn = b.vx * s * ux + b.vy * uy + b.vz * uz; if (vn < 0) { const e = 1.56; b.vx -= s * ux * vn * e; b.vy -= uy * vn * e; b.vz -= uz * vn * e; b.vx *= .94; b.vz *= .94; this.rim[i] = Math.min(1, this.rim[i] - vn * .14); if (vn < -.6) this.on('rim', -vn); } const o = BR + .013 - D; b.x += s * ux * o; b.y += uy * o; b.z += uz * o; if (!b.touched) { b.touched = 1; b.touchT = this.t; } }
      if (y0 >= C.H - .02 && b.y < C.H - .02 && d < C.R + .005 && b.vy < 0) this.through(i, b); if (b.thru > 0 && b.y < C.H - .5) { b.thru = 0; }
    }
  }
  through(i, b) {
    this.net[i] = .2; this.netV[i] = -9; b.vx *= .25; b.vz *= .25; b.vy = Math.max(b.vy * .55, -3.2); b.thru = 1; const s = b.shot; this.on('swish', { i, clean: !b.touched }); if (this.free) { const m = s; b.shot = null; b.st = 'loose'; this.on('made', { p: m?.p, n: m?.n || 2, clean: !b.touched }); return; } const t = i ? 1 : 0; if (this.phase !== 'live') return; const n = s?.n || 2; this.score[t] += n; if (s?.p) s.p.stat.p += n; if (s?.p.t === t && s.from && s.from !== s.p && this.t - s.fromT < 3.6) s.from.stat.a++; this.on('score', { t, n, p: s?.p, k: s?.k, clean: !b.touched, from: s?.from, d: s?.d }); b.st = 'loose'; b.shot = null; b.touched = 0; if (this.clock <= 0 && !this.free) { this.period(); return; } this.give(1 - t, 2);
  }
  missed(b) { const s = b.shot; b.st = 'loose'; b.touched = 1; b.shot = null; if (this.free) { this.on('miss', s); return; } }
  /** whoever is nearest and high enough gets it */
  grab(dt) {
    const b = this.b; let w = null, wd = 9; for (const p of this.P) { if (p.st === 'fly' || p.st === 'shoot' || p.cd > 0 && p === b.from || p.slow > .2) continue; const d = hyp(p.x - b.x, p.z - b.z), H = 2.18 * (p.m?.scale.y || 1) + p.y; if (d < .62 && b.y < H && b.y > p.y + .02 && d - p.r.rb * .1 < wd) { wd = d - p.r.rb * .1; w = p; } } if (!w) return;
    const was = b.st === 'shot' || b.reb; this.own(w); if (was) { w.stat.r++; this.on('rebound', w); if (w.t !== b.rebOf) this.sc = 24; else this.sc = Math.max(this.sc, 14); } else if (w.t !== b.lostBy) { this.sc = 24; } b.reb = 0;
  }
  own(p, st) { const b = this.b; if (this.has !== p.t) { this.sc = 24; this.turnT = this.t; } this.has = p.t; b.by = p; b.st = st || 'drib'; b.shot = null; b.touched = 0; b.reb = 0; b.gotT = this.t; p.st = p.y > 0 ? 'air' : 'run'; p.call = 0; p.think = .25 + rnd(.3); p.from = this.passer && this.passer.t === p.t && this.passer !== p ? this.passer : null; p.fromT = this.t; if (this.whole && this.me && p.t === this.me.t) this.sw(p); this.on('get', p); }
  // ================= passing =================
  pass(p, to, force) {
    const b = this.b; if (b.by !== p || !to) return; const d = hyp(to.x - p.x, to.z - p.z), sp = 11 + d * .35, T = d / sp, lead = force ? .4 : .8, x = clamp(to.x + to.vx * T * lead, -C.L + .5, C.L - .5), z = clamp(to.z + to.vz * T * lead, -C.W + .5, C.W - .5), h = b.st === 'drib' ? .1 : .16; act(p.m, 'bPass'); p.face = Math.atan2(x - p.x, z - p.z); p.hold = this.t + .35; this.passer = p; b.pas = { p, to, x, z, wait: force === 1 && this.phase === 'live' && b.st === 'hold' ? .2 : h, T, d, seen: new Set(), force }; b.st0 = b.st; b.st = 'pass'; b.by = null; b.hx = null; to.get = this.t + T + .6; p.cd = .5; b.from = p;
  }
  passing(dt) {
    const b = this.b, q = b.pas; if (q.wait > 0) { q.wait -= dt; const h = this.hands(q.p); b.x = h[0]; b.y = h[1]; b.z = h[2]; if (q.wait <= 0) { b.x0 = b.x; b.y0 = b.y; b.z0 = b.z; q.d = hyp(q.x - b.x, q.z - b.z); q.T = Math.max(.12, q.d / (11 + q.d * .35)); q.t = 0; this.on('pass'); } return; }
    q.t += dt; const u = q.t / q.T, k = Math.min(1, u); /* the last part of the way follows the hands of whoever it is for */ const to = q.to, hx = lerp(q.x, to.x, k * k * .9), hz = lerp(q.z, to.z, k * k * .9), arc = q.d > 8 ? .16 * (q.d - 5) : .06; b.x = lerp(b.x0, hx, k); b.z = lerp(b.z0, hz, k); b.y = lerp(b.y0, 1.25, k) + Math.sin(k * PI) * arc; b.spin += dt * 12;
    for (const p of this.P) if (p.t !== q.p.t && !q.seen.has(p) && p.st !== 'fly' && k > .12 && k < .93 && b.y < 2.1 + p.y) { const d = hyp(p.x - b.x, p.z - b.z), R = p === this.me && this.ctl?.stealing > 0 ? .95 : .5; if (d < R) { q.seen.add(p); const c = (p === this.me ? .5 + (this.ctl?.stealing > 0 ? .35 : 0) : .1 + p.r.df * .22 + this.level * .08) * (q.force ? .25 : 1); if (rnd() < c) { if (rnd() < .62) { p.stat.s++; this.on('steal', p); this.own(p); } else { this.loose(b.vx * .2 + rnd(3, -3), 2.2, rnd(3, -3), p); this.on('tipped', p); } return; } } }
    if (k >= 1 || k > .55 && hyp(to.x - b.x, to.z - b.z) < .42) { if (hyp(to.x - b.x, to.z - b.z) < 1.15 && to.st !== 'fly') { this.own(to); act(to.m, 'hold', { T: .14, prop: null }); this.on('catch', to); if (to.stat && this.phase === 'live') to.think = Math.min(to.think, .3); } else { const v = q.d / q.T * .5; this.loose((q.x - b.x0) / q.d * v, .6, (q.z - b.z0) / q.d * v, q.p); } }
  }
  loose(vx, vy, vz, by) { const b = this.b; Object.assign(b, { by: null, st: 'loose', vx, vy, vz, shot: null, touched: 1, reb: 0, lostBy: this.has }); if (by) b.last = by.t; }
  // ================= shooting =================
  /** how badly they are being bothered, 0 to 1 */
  cover(p, x = p.x, z = p.z) { const hx = hoopX(p.t), a = Math.atan2(hx - x, -z); let c = 0; for (const q of this.P) if (q.t !== p.t) { const d = hyp(q.x - x, q.z - z); if (d > 2.4) continue; const f = Math.cos(angDiff(Math.atan2(q.x - x, q.z - z), a)); c = Math.max(c, clamp(1.35 - d / 1.75, 0, 1) * (f > .2 ? 1 : f > -.4 ? .55 : .2) * (q.y > .12 ? 1 : .62) * (.75 + q.r.df * .4)); } return c; }
  dist(p) { return hyp(hoopX(p.t) - p.x, p.z); }
  three(p) { const d = this.dist(p); return Math.abs(p.z) > 6.6 - .02 || d > 6.75; }
  /** the chance somebody like this has from here */
  odds(p, d = this.dist(p), c = this.cover(p)) { const s = d < 2.2 ? .7 + p.r.in * .22 : lerp(.56, .42, clamp((d - 2.2) / 4.8, 0, 1)) + (p.r.sh - .5) * .3 - Math.max(0, d - 7.4) * .09; return clamp(s * (1 - c * (d < 2.2 ? .5 : .62)), .02, .95); }
  shoot(p) {
    const b = this.b; if (b.by !== p || p.st === 'shoot' || p.st === 'fly' || p.y > 0) return; const d = this.dist(p), hx = hoopX(p.t), to = Math.atan2(hx - p.x, -p.z), v = p.v, toward = v > .6 ? Math.cos(angDiff(Math.atan2(p.vx, p.vz), to)) : 0, inside = Math.abs(p.x) < C.RIM + .7, mv = v > 2.2 && toward > .35;
    if (inside && (d < 1.75 || d < 4.3 && mv)) { const c = this.cover(p), run = v > 3.6 && toward > .6, can = (p.r.in + (p.big ? .25 : 0) + (p === this.me ? .3 : 0)) > .62, ahead = this.P.some(q => q.t !== p.t && hyp(q.x - hx, q.z) < 1.5 && hyp(q.x - p.x, q.z - p.z) < 1.8); if (can && d > .9 && d < 4.1 && (run || p.big && d < 2.2) && p.sta > .12 && (!ahead || rnd() < .45)) this.fly(p, 'dunk'); else this.fly(p, 'lay'); return; }
    p.st = 'shoot'; p.sh = { t: 0, held: p === this.me && !!this.ctl, out: 0, d, n: this.three(p) ? 3 : 2, mv: clamp(v / 5, 0, 1) }; p.wx = p.wz = 0; p.vx *= .45; p.vz *= .45; p.face = to; act(p.m, 'bShoot', { T: .74 }); b.st = 'hold'; this.on('up', p); if (p !== this.me || !this.ctl) p.sh.rel = .44 + gauss() * (.075 - p.r.sh * .045);
  }
  /** the best moment to let go is .44 seconds in */
  shooting(p, dt) {
    const s = p.sh; if (!s) { p.st = 'run'; return; } s.t += dt; p.face = Math.atan2(hoopX(p.t) - p.x, -p.z); if (s.t > .2 && !s.jumped) { s.jumped = 1; p.vy = 2.75; p.y = .001; } if (s.out) { if (p.y <= 0 && s.t > .62) { p.st = 'run'; p.sh = null; } return; } const A = p.m.A; if (s.held) { if (this.ctl && !this.ctl.shoot || s.t > .82) { s.held = 0; s.rel = s.t; } }
    if (A?.n === 'bShoot' && A.t > .66 * A.T) { if (s.held || s.t < (s.rel ?? 9) - .03) A.t = .66 * A.T; } if (!s.held && s.t >= Math.max(.3, s.rel) + .03) { s.out = 1; this.release(p, s); }
  }
  /** how wide the good part of the meter is, for the screen and for the ball */
  window(p) { const c = this.cover(p), d = this.dist(p); return clamp(.075 + (p.r.sh - .5) * .05 - Math.max(0, d - 6) * .006 - c * .035 - (p.sh?.mv || 0) * .02, .022, .11) * (this.free ? .62 : 1); }
  release(p, s) {
    const b = this.b, c = this.cover(p), w = this.window(p), off = Math.abs(s.rel - .44), good = off < w, k = good ? off / w * .35 : 1 + (off - w) * 7, h = this.hands(p, 'up'), hx = hoopX(p.t); b.x = h[0]; b.y = Math.max(b.y, h[1]); b.z = h[2]; const d = hyp(hx - b.x, b.z), user = p === this.me && this.ctl;
    if (this.swat(p, b)) return; const sd = (d < 3 ? .05 : d < 5.5 ? .078 : d < 7.9 ? .098 : .098 + (d - 7.9) * .075) * (1.32 - p.r.sh * .5) * (1 + c * 1.35) * (1 + s.mv * .35) * (user ? .35 + k * .85 : .8 + k * .35); s.good = good ? off < w * .4 ? 2 : 1 : 0; s.early = s.rel < .44; this.on('release', { p, good: s.good, early: s.early, c });
    const pure = s.good === 2 && c < .5 && user && !this.free ? .5 : 1, e = gauss() * sd * pure, l = gauss() * sd * .6 * pure, ux = (hx - b.x) / d, uz = -b.z / d; this.fling(hx + ux * (e + .015) - uz * l, C.H + .02, uz * (e + .015) + ux * l, d < 3 ? 1.05 : .92); this.shot(p, s.n, 'jump', d);
  }
  shot(p, n, k, d) { const b = this.b; b.by = null; b.st = 'shot'; b.touched = 0; b.thru = 0; b.t = 0; b.reb = 1; b.rebOf = p.t; b.from = p; p.cd = .45; b.shot = { p, n, k, d, from: this.t - (p.fromT || -9) < 5 ? p.from : null, fromT: p.fromT }; b.last = p.t; this.aim = this.land(); this.on('shot', { p, d, n }); }
  /** throw it so that it comes down at x, y, z. a: how steep, in radians */
  fling(x, y, z, a) { const b = this.b, dx = x - b.x, dz = z - b.z, d = Math.max(.05, hyp(dx, dz)), h = y - b.y; let c, q; for (;;) { c = Math.cos(a); q = 2 * c * c * (d * Math.tan(a) - h); if (q > .02 || a > 1.5) break; a += .04; } const v = Math.sqrt(G * d * d / Math.max(.02, q)); b.vx = dx / d * v * c; b.vz = dz / d * v * c; b.vy = v * Math.sin(a); }
  /** where a shot that misses is likely to come down */
  land() { const s = this.b.shot, hx = hoopX(s?.p.t || 0), d = s?.d || 3; return [hx - sgn(hx) * (.6 + rnd(1.2 + d * .16)), rnd(1, -1) * (.7 + d * .24)]; }
  swat(p, b) { for (const q of this.P) if (q.t !== p.t && q.y > .2 && q.st === 'air') { const d = hyp(q.x - b.x, q.z - b.z), top = FY + q.y + 2.16 * (q.m?.scale.y || 1); if (d < .95 && top > b.y - .16) { const me = q === this.me; if (rnd() < (me ? .62 : .1 + q.r.df * .14 + this.level * .06)) { const a = Math.atan2(p.x - q.x, p.z - q.z) + rnd(.8, -.8); this.loose(Math.sin(a) * 4.6, 1.8, Math.cos(a) * 4.6, q); p.st = p.y > 0 ? 'air' : 'run'; p.sh = p.fl = null; q.stat.b++; this.on('block', q); return 1; } } } return 0; }
  // ---- layups and dunks: a path through the air
  fly(p, k) {
    const hx = hoopX(p.t), s = sgn(hx), side = Math.abs(p.z) > .3 ? sgn(p.z) : (p.vz || .1) > 0 ? 1 : -1, d = this.dist(p), S = p.m?.scale.y || 1; let x1, z1, H, T; if (k === 'dunk') { const a = Math.atan2(p.z, s * p.x - C.RIM + .001), r = .56; x1 = s * (C.RIM + Math.min(-.12, Math.cos(a)) * r); z1 = Math.sin(a) * r; H = Math.max(.5, C.H + .16 - 2.08 * S); T = clamp(.44 + d * .1, .5, .82); } else { x1 = s * (C.RIM - .32); z1 = side * .74; H = .62; T = clamp(.38 + d * .07, .42, .64); }
    p.fl = { k, t: 0, T, x0: p.x, z0: p.z, x1, z1, H, out: 0, d }; p.st = 'fly'; p.face = Math.atan2(hx - p.x, -p.z); this.b.st = 'hold'; act(p.m, k === 'dunk' ? 'bDunk' : 'bLay', { T: T / (k === 'dunk' ? LET.bDunk : LET.bLay) }); this.on(k === 'dunk' ? 'soar' : 'up', p);
  }
  flying(p, dt) {
    const f = p.fl; if (!f) { p.st = 'run'; return; } f.t += dt; const u = Math.min(1, f.t / f.T), lift = .16; if (!f.out) { const e = u; p.x = lerp(f.x0, f.x1, e); p.z = lerp(f.z0, f.z1, e); const v = clamp((u - lift) / (1 - lift), 0, 1); p.y = f.H * Math.sin(v * PI / 2) ** .9; p.v = f.d / f.T; p.face = Math.atan2(hoopX(p.t) - p.x, -p.z); p.yaw += angDiff(p.yaw, p.face) * Math.min(1, dt * 10); if (u >= 1) { f.out = 1; this.finish(p, f); if (p.st !== 'fly') return; p.vy = 0; f.hang = f.k === 'dunk' && !f.miss ? .34 : 0; } return; }
    if (f.hang > 0) { f.hang -= dt; this.rim[p.t] = .5; return; } p.vy -= G * dt; p.y += p.vy * dt; p.x -= sgn(p.x) * dt * .8; if (p.y <= 0) { p.y = 0; p.vy = 0; p.st = 'run'; p.fl = null; p.vx = p.vz = 0; this.on('land', p); }
  }
  finish(p, f) {
    const b = this.b, c = this.cover(p), hx = hoopX(p.t), user = p === this.me && this.ctl; if (b.by !== p) return; if (this.swat(p, b)) { return; }
    if (f.k === 'dunk') { this.shot(p, 2, 'dunk', .5); if (rnd() < c * .3 - (user ? .08 : 0)) { f.miss = 1; b.y = C.H + .16; b.x = hx - sgn(hx) * .2; b.vx = -sgn(hx) * rnd(4, 2); b.vz = rnd(2, -2); b.vy = 2.4; b.touched = 1; this.rim[p.t] = 1; this.on('rim', 5); return; } b.x = hx; b.z = 0; b.y = C.H + .05; b.vx = b.vz = 0; b.vy = -5; this.rim[p.t] = 1; this.on('slam', p); return; }
    const h = this.hands(p, 'up'); b.x = h[0]; b.y = Math.max(h[1], 2.35); b.z = h[2]; const sd = .05 * (1.3 - p.r.in * .5) * (1 + c * 1.9) * (user ? .8 : 1), d = hyp(hx - b.x, b.z); this.fling(hx + gauss() * sd, C.H + .02, gauss() * sd, 1.18); this.shot(p, 2, 'lay', d);
  }
  // ================= you =================
  drive(p, dt) {
    const c = this.ctl, b = this.b, mine = b.by === p; p.fast = c.run && hyp(c.x, c.z) > .3; p.wx = c.x; p.wz = c.z; p.face = null; p.guard = null; p.set = 0; if (this.phase === 'tip') { p.wx = p.wz = 0; if (c.shootP && !c.tapT) { c.tapT = this.t; if (p.i === 4) this.jump(p, 3.7); } return; } if (p.hold > this.t) p.face = p.yaw;
    if (this.phase === 'in') { if (this.inb?.p === p) { this.go(p, this.inb.x, this.inb.z); p.face = Math.atan2(-p.x, -p.z); } return; }
    if (mine) { if (c.shootP) { this.shoot(p); return; } if (c.passP) { this.pass(p, this.pick(p, c)); return; } if (hyp(c.x, c.z) < .15) p.face = Math.atan2(hoopX(p.t) - p.x, -p.z); return; }
    if (this.has === p.t) { if (b.st === 'pass' && b.pas.to === p && hyp(c.x, c.z) < .5) { this.go(p, b.pas.x, b.pas.z); p.face = Math.atan2(b.x - p.x, b.z - p.z); } if (c.passP) { p.call = this.t + 1.6; this.on('call', p); if (b.by && b.by !== p) { b.by.toMe = this.t + .9; b.by.think = Math.min(b.by.think, .12); } } if (c.shootP && b.st === 'shot') this.jump(p, 3.6); if (hyp(c.x, c.z) < .15) p.face = Math.atan2(b.x - p.x, b.z - p.z); return; }
    const M = b.by; if (M) { const d = hyp(M.x - p.x, M.z - p.z); if (d < 4.2 && !p.fast) p.guard = M; if (p.guard) p.face = Math.atan2(M.x - p.x, M.z - p.z); if (hyp(c.x, c.z) < .15 && d < 6 && !this.off) { const hx = hoopX(M.t), a = Math.atan2(hx - M.x, -M.z); this.go(p, M.x + Math.sin(a) * 1.15, M.z + Math.cos(a) * 1.15, .9); } }
    if (c.shootP && p.y === 0) { this.jump(p, 3.75); act(p.m, 'bUp'); if (M) p.face = Math.atan2(M.x - p.x, M.z - p.z); } if (c.stealP) this.reach(p); if (c.passP && this.whole) { const T = this.team(p.t).filter(q => q !== p).sort((a, q) => hyp(a.x - b.x, a.z - b.z) - hyp(q.x - b.x, q.z - b.z)); this.sw(T[0]); }
  }
  /** who the pass is for: the way you push, and otherwise whoever is most open */
  pick(p, c) { const T = this.team(p.t).filter(q => q !== p), l = hyp(c.x, c.z); return T.map(q => { const dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz) || 1, a = l > .25 ? (dx * c.x + dz * c.z) / d / l : 0; return [q, a * 2.4 - d * .045 - this.lane(p, q) * .9 - this.cover(q) * .5 + (l > .25 ? 0 : this.odds(q))]; }).sort((a, q) => q[1] - a[1])[0][0]; }
  /** is somebody in the way of a pass? 0 to 1 */
  lane(p, q) { const dx = q.x - p.x, dz = q.z - p.z, L = dx * dx + dz * dz || 1; let w = 0; for (const o of this.P) if (o.t !== p.t) { const k = ((o.x - p.x) * dx + (o.z - p.z) * dz) / L; if (k < .06 || k > .97) continue; const d = hyp(p.x + dx * k - o.x, p.z + dz * k - o.z); w = Math.max(w, clamp(1.25 - d, 0, 1)); } return w; }
  reach(p) { const b = this.b, M = b.by; if (p.cd > 0) return; p.cd = p === this.me ? .75 : 2.4; act(p.m, 'bReach'); if (p === this.me && this.ctl) this.ctl.stealing = .35; if (!M || M.t === p.t || M.st === 'fly') return; const h = hyp(b.x - p.x, b.z - p.z), f = Math.cos(angDiff(p.yaw, Math.atan2(M.x - p.x, M.z - p.z))); if (h > 1.25 || f < .2) return; let c = p === this.me ? .3 : .06 + p.r.df * .09 + this.level * .04; if (b.st === 'drib' && b.y < .7) c += .14; if (M.fast) c += .1; if (M.st === 'shoot') c *= .3; if (M === this.me) c *= .85; if (rnd() < c) { this.on('steal', p); p.stat.s++; if (rnd() < .55) this.own(p); else { const a = Math.atan2(b.x - p.x, b.z - p.z) + rnd(1.6, .6) * (rnd() < .5 ? 1 : -1); this.loose(Math.sin(a) * 3.4, 1.4, Math.cos(a) * 3.4, p); } M.slow = .35; } else p.slow = .42; }
  // ================= everybody else =================
  brain(p, dt) {
    const b = this.b, off = this.has === p.t; p.face = p.hold > this.t ? p.yaw : null; p.fast = false; p.set = 0; p.guard = null; p.wx = p.wz = 0; if (this.phase === 'tip') return;
    if (this.phase === 'in' && this.inb.p === p) { const d = this.go(p, this.inb.x, this.inb.z); p.fast = d > 3; if (d < .5) p.face = Math.atan2(-p.x, -p.z); return; }
    if (b.st === 'loose' || b.st === 'shot' || b.st === 'dead' && 0) { if (this.phase === 'live') { this.chase(p); return; } }
    if (b.st === 'pass' && b.pas.to === p) { const q = b.pas; this.go(p, q.x, q.z); p.face = Math.atan2(b.x - p.x, b.z - p.z); return; }
    if (b.by === p) { this.handle(p, dt); return; } off ? this.attack(p, dt) : this.defend(p, dt);
  }
  /** a shot is up, or it's rolling about */
  chase(p) {
    const b = this.b, up = b.st === 'shot', [ax, az] = up && !b.touched ? this.aim : this.falls(), d = hyp(ax - p.x, az - p.z); let n = 0; for (const q of this.P) if (q.t === p.t && q !== p && hyp(ax - q.x, az - q.z) < d) n++; const go = up ? p.big || n < 2 : n < 2; if (go) { const hx = hoopX(b.rebOf ?? this.has), k = up && !b.touched ? .75 : 1, me = p.t === (b.rebOf ?? this.has); let x = ax, z = az; if (up && !me && !b.touched) { x = lerp(ax, hx, .12); z = az * .9; } this.go(p, x, z, k); p.fast = d > 1.6; p.face = d < 3 ? Math.atan2(b.x - p.x, b.z - p.z) : null; if (b.touched && b.vy < 0 && b.y > 2.1 && b.y < 3.0 && hyp(b.x - p.x, b.z - p.z) < .95 && p.y === 0 && p.cd <= 0) { this.jump(p, 2.6 + p.r.rb * 1.1 + rnd(.4)); act(p.m, 'bUp', { T: .7 }); p.cd = .02; } }
    else if (p.t === (b.rebOf ?? this.has) && !p.big) this.go(p, -sgn(hoopX(p.t)) * (p.i ? 2 : 4), p.z * .6, .8); else { const s = this.spotOf(p); this.go(p, s[0], s[1], .6); p.face = Math.atan2(b.x - p.x, b.z - p.z); }
  }
  falls() { const b = this.b, y = Math.max(0, b.y - 1.4), t = (b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * G * y))) / G; return [clamp(b.x + b.vx * t, -C.L, C.L), clamp(b.z + b.vz * t, -C.W, C.W)]; }
  spotOf(p) { const s = SPOTS[p.i][p.spot % SPOTS[p.i].length], hx = hoopX(p.t); return [hx - sgn(hx) * s[0], s[1] * (this.flip ? -1 : 1)]; }
  /** without the ball, on the team that has it: spread out, cut, set a screen */
  attack(p, dt) {
    const b = this.b, H = b.by || b.pas?.to, hx = hoopX(p.t), s = sgn(hx); if (this.phase === 'in') { if (!H && p.i === 0 && this.inb.p !== p) { this.go(p, this.inb.x + (this.inb.how === 2 ? -sgn(this.inb.x) * 3.2 : 0), this.inb.z * .55); p.face = Math.atan2(this.inb.x - p.x, this.inb.z - p.z); return; } }
    p.spotT -= dt; if (p.spotT < 0) { p.spotT = 2.4 + rnd(3.2); p.spot++; p.cut = 0; if (rnd() < .28 && H && hyp(H.x - hx, H.z) < 11) { p.cut = 1; p.spotT = 1.5; p.spot--; } else if (p.i === 4 && H && !H.big && rnd() < .5 && hyp(H.x - hx, H.z) < 9.5) { p.cut = 2; p.spotT = 2.6; p.spot--; } }
    let [x, z] = this.spotOf(p); if (p.i === 0 && H && H !== p && H.i !== 0 && hyp(H.x - x, H.z - z) < 2.4) { z += sgn(p.z - H.z || 1) * 2.8; }
    if (p.cut === 1) { x = hx - s * 1.1; z = sgn(-p.z || 1) * 1.1; } if (p.cut === 2 && H) { const D = this.P.filter(q => q.t !== p.t).sort((a, q) => hyp(a.x - H.x, a.z - H.z) - hyp(q.x - H.x, q.z - H.z))[0]; if (p.spotT > .9) { x = D.x + (H.x - D.x) * .1; z = D.z + (p.z > D.z ? .74 : -.74); if (hyp(p.x - x, p.z - z) < .35) p.set = 1; } else { x = hx - s * 1; z = 0; } }
    if (H && H !== p && !p.cut) { const d = hyp(H.x - x, H.z - z); if (d < 2.6) { z += sgn(z - H.z || 1) * (2.6 - d); } const drv = hyp(H.x - hx, H.z) < 4; if (drv && !p.big) { x = lerp(x, hx - s * 6.4, .5); } } if (this.t - (this.turnT || -9) < 3 && !p.big) { x = hx - s * (p.i === 0 ? 6 : 3); }
    z = clamp(z, -7, 7); const d = this.go(p, x, z, p.cut || hyp(x - p.x, z - p.z) > 4 ? 1 : .72); p.fast = d > 6 || p.cut === 1; if (d < .8 && H) p.face = Math.atan2(H.x - p.x, H.z - p.z);
  }
  defend(p, dt) {
    const b = this.b, H = b.by || b.pas?.to, hx = hoopX(1 - p.t), s = sgn(hx); let M = this.P[(1 - p.t) * 5 + p.i]; /* whoever is nearest takes the ball if the one who should be there is beaten */
    if (H && this.phase === 'live') { const D = this.P[p.t * 5 + H.i], hd = hyp(H.x - hx, H.z), beat = D !== p && (hyp(D.x - H.x, D.z - H.z) > 1.9 || hyp(D.x - hx, D.z) > hd + .35) && hd < 7.5; if (beat) { const T = this.team(p.t).filter(q => q !== D && q !== this.me).sort((a, q) => hyp(a.x - lerp(H.x, hx, .5), a.z - H.z * .5) - hyp(q.x - lerp(H.x, hx, .5), q.z - H.z * .5)); if (T[0] === p) M = H; } }
    p.guard = M; const on = M === H, a = Math.atan2(hx - M.x, -M.z), md = hyp(M.x - hx, M.z), gap = on ? md < 2.5 ? .85 : clamp(1.5 - p.r.df * .5 - this.level * .15 + (M.r.sh < .4 && md > 6 ? .7 : 0), .9, 2.4) : clamp(md * .22, 1, 2.6), far = Math.abs(M.x - hx) > 14; /* nobody reads a change of direction right away */ const lag = on ? Math.max(.05, .24 - p.r.df * .13 - this.level * .07) * (M.fast ? 1.2 : 1) : .1; let x = M.x - M.vx * lag + Math.sin(a) * gap, z = M.z - M.vz * lag + Math.cos(a) * gap; if (!on && H) { x = lerp(x, H.x, .1); z = lerp(z, H.z, .16); } if (far) { x = hx - s * (4 + p.i % 3 * 1.6); z = [0, 3, -3, 1.6, -1.2][p.i]; } if (M.st === 'fly') { x = hx - s * .9; z = M.z * .5; }
    const d = this.go(p, x, z, on ? 1 : .85); p.fast = d > 2.2 && !(on && md > 9); if (H) p.face = d < 3.5 ? Math.atan2((on ? M.x : lerp(M.x, H.x, .5)) - p.x, (on ? M.z : lerp(M.z, H.z, .5)) - p.z) : null;
    if (on && p.y === 0 && p.cd <= 0 && b.by === M) { const near = hyp(M.x - p.x, M.z - p.z); if (M.st === 'shoot' && near < 2.3 || M.st === 'fly' && near < 1.9) { if (p.re === undefined) p.re = this.t + .1 + rnd(.2) - p.r.df * .06 - this.level * .04; else if (this.t > p.re) { this.jump(p, 2.9 + p.r.df * .8); act(p.m, 'bUp'); p.cd = .9; p.re = undefined; } } else { p.re = undefined; if (near < 1.3 && rnd() < dt * (.16 + p.r.df * .3)) this.reach(p); } }
  }
  /** with the ball in hand */
  handle(p, dt) {
    const hx = hoopX(p.t), s = sgn(hx), d = this.dist(p), c = this.cover(p), late = this.sc < 5 || this.clock < 3 && this.clock > 0; p.think -= dt; const D = this.P.filter(q => q.t !== p.t).sort((a, q) => hyp(a.x - p.x, a.z - p.z) - hyp(q.x - p.x, q.z - p.z))[0], dd = hyp(D.x - p.x, D.z - p.z);
    if (p.toMe > this.t && this.me && this.me.t === p.t && this.me !== p && p.think <= 0) { const w = this.lane(p, this.me); if (w < .75 || p.toMe - this.t < .3) { p.toMe = 0; this.pass(p, this.me); return; } }
    if (p.think <= 0) { p.think = .22 + rnd(.22); const o = this.odds(p, d, c), ev = o * (this.three(p) ? 3 : 2), held = this.t - (this.b.gotT || 0), brk = this.t - (this.turnT || -9) < 4.5; let need = late ? .3 : 1.02 + clamp((this.sc - 10) * .022, -.2, .24) - held * .035; if (d < 9.2 && ev > need && (d < 2 || held > .3) || this.sc < 1.6 || this.clock < 1.1 && this.clock > 0) { this.shoot(p); return; }
      const T = this.team(p.t).filter(q => q !== p).map(q => { const qd = this.dist(q), e = this.odds(q, qd) * (this.three(q) ? 3 : 2) * (qd > 9.5 ? .4 : 1), w = this.lane(p, q), far = hyp(q.x - p.x, q.z - p.z); return [q, e - w * 1.4 - Math.max(0, far - 8) * .08 + (q === this.me && !this.whole ? .16 : 0) - (Math.abs(q.x - hx) > Math.abs(p.x - hx) + 6 ? .5 : 0)]; }).sort((a, q) => q[1] - a[1])[0]; if (T && Math.abs(p.x - hx) < 12.5 && (T[1] > ev + .18 && held > .5 || held > 2.6 + rnd(2) && T[1] > .5 || dd < 1 && held > 1.4 && T[1] > .55)) { this.pass(p, T[0]); return; }
      p.plan = brk || p.r.in > .45 && rnd() < .42 + (dd > 1.6 ? .25 : 0) ? 'drive' : 'hold'; p.sway = rnd() < .5 ? 1 : -1; }
    if (p.plan === 'drive' && d < 11 || this.t - (this.turnT || -9) < 4 && Math.abs(D.x - hx) > Math.abs(p.x - hx)) { const a = Math.atan2(hx - s * .4 - p.x, -p.z), q = Math.atan2(D.x - p.x, D.z - p.z), k = angDiff(a, q), by = dd < 2 && Math.abs(k) < .9 ? (k > 0 ? -1 : 1) * (.95 - Math.abs(k) * .5) : 0; p.wx = Math.sin(a + by); p.wz = Math.cos(a + by); p.fast = p.sta > .25; if (d < 3.1 && (c < .55 || d < 1.7) || d < 1.2) this.shoot(p); }
    else { const [x, z] = d > 10.5 ? [hx - s * 8, p.z * .6] : this.spotOf(p), e = this.go(p, x, z + Math.sin(this.t * 1.7) * .8 * p.sway, d > 10.5 ? .95 : .6); p.fast = d > 14 && e > 5; if (d < 10.5) p.face = Math.atan2(hx - p.x, -p.z); if (dd < 1) { p.wx -= (D.x - p.x) / dd * .5; p.wz -= (D.z - p.z) / dd * .5; } }
  }
}

// ================= twenty-five balls, sixty seconds =================
const RACKS = [-90, -46, 0, 46, 90].map(a => { const r = a * PI / 180; return [C.RIM - Math.cos(r) * 7.0 + (Math.abs(a) === 90 ? -.35 : 0), Math.sin(r) * (Math.abs(a) === 90 ? 6.9 : 7.0)]; });
export class Shootout extends Hoops {
  constructor(o) { super({ ...o, bodies: [[o.one], []] }); this.me = this.P[0]; this.free = 1; this.phase = 'free'; this.i = 0; this.pts = 0; this.left = 60; this.balls = []; this.wait = 2.2; this.take = 0; const [x, z] = RACKS[0]; Object.assign(this.me, { x, z, ox: x, oz: z, yaw: 0 }); this.b.st = 'dead'; this.row = 0; this.made = []; const on = this.on; this.on = (k, d) => { if (k === 'made') { this.pts += this.worth || 1; } on(k, d); }; }
  get rack() { return RACKS[Math.min(4, this.i / 5 | 0)]; }
  get money() { return this.i % 5 === 4; }
  /** where the five racks stand, and which way they are turned */
  racks() { return RACKS.map(([x, z]) => { const a = Math.atan2(C.RIM - x, -z), s = Math.abs(z) > 6 ? 1 : 1; return [x + Math.cos(a) * .95 * s, z - Math.sin(a) * .95 * s, a + PI / 2]; }); }
  /** where the balls still to be thrown are */
  spots() { const L = [], R = this.racks(); for (let i = this.i + (this.b.by || this.b.st === 'hold' ? 1 : 0); i < 25; i++) { const [x, z, a] = R[i / 5 | 0], k = i % 5, o = .52 - k * .26; L.push([x + Math.cos(a) * o, z - Math.sin(a) * o, k === 4]); } return L; }
  step(dt, ctl) {
    this.t += dt; this.ctl = ctl; const p = this.me, b = this.b; if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.on('whistle'); } else if (this.left > 0 && this.i < 25) { this.left -= dt; if (this.left <= 0) { this.left = 0; this.on('buzzer'); } } p.sta = 1; p.wx = p.wz = 0; p.fast = true; p.guard = null; const [x, z] = this.rack, done = this.left <= 0 || this.i >= 25;
    if (p.st !== 'shoot' && p.y === 0 && !done) { const d = this.go(p, x, z); if (d < .3) { p.face = Math.atan2(C.RIM - p.x, -p.z); this.take += dt; if (!b.by && this.take > .34) { b.by = p; b.st = 'hold'; b.touched = 0; b.thru = 0; this.on('catch', p); } if (b.by === p && ctl?.shootP && this.wait <= 0) { this.shoot(p); p.sh.n = 3; p.sh.gold = this.money; } } else { p.face = null; this.take = 0; } }
    this.body(p, dt); if (b.by) this.ball(dt); for (const q of this.balls) { this.worth = q.gold ? 2 : 1; this.fall(q, dt); q.life += dt; } this.balls = this.balls.filter(q => q.life < 4.5); this.pose(p, dt);
    if (b.st === 'shot') { b.gold = this.money; b.life = 0; this.balls.push(b); this.b = { x: 0, y: -2, z: 0, vx: 0, vy: 0, vz: 0, by: null, st: 'dead', spin: 0, last: 0 }; this.i++; this.take = 0; }
    for (const i of [0, 1]) { this.rim[i] *= Math.exp(-dt * 5); this.netV[i] += (-this.net[i] * 210 - this.netV[i] * 9) * dt; this.net[i] += this.netV[i] * dt; } if (done && p.y === 0 && p.st !== 'shoot' && !this.balls.some(q => q.shot)) { this.after = (this.after || 0) + dt; if (this.after > .7 && this.phase !== 'over') { this.phase = 'over'; this.score[0] = 1; this.on('over'); } }
  }
}

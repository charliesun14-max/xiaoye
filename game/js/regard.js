// People in the street notice you: what you've got in your hand, how you drive, who you hit, how long you've been standing there. They stare, film it, get out of the way, or say something, and they remember it when you come back.
// What they say: regtalk.js. street.js owns one of these. note('help') tells it about something it can't see for itself.
import { SEEN } from './regtalk.js';
import { kerbAt } from './plan.js';
const hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0], diff = (a, b) => { let d = (b - a) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; return d; };
/** how long before the same thing gets a rise out of anybody again */
const GAP = { gun: 14, aim: 7, fight: 0, crash: 9, ok: 40, car: 45, drift: 12, hurt: 38, follow: 30, follow2: 30, up: 24, fell: 20, idle: 70, horn: 10, pave: 8, let: 26, mem: 24 };
const FINE = /sport|super|gt|coupe|limo|lux|conv|classic|race|exo|roadster/i;
export class Regard {
  constructor(s) { this.s = s; this.t = 0; this.cool = {}; this.used = []; this.mem = []; this.q = []; this.v = 0; this.sl = 0; this.st = 0; this.fo = null; this.hn = []; this.y = 0; this.n = {}; }
  get brawl() { return this.s.walk.jobs?.brawl; }
  /** people near enough to say something, nearest first */
  who(f, r, front = 0) { const S = this.s, c = S.cam.position, d = S.cam.getWorldDirection(this.dir ||= c.clone()); return S.crowd.p.filter(p => p.vis && !p.jog && !p.kn && !p.cow && !p.fr && !(p.spk > S.crowd.clk) && Math.abs((p.low ?? 0) - Math.max(0, f.y || 0)) < 3).map(p => [hyp(p.x - f.x, p.z - f.z), p]).filter(([l, p]) => l < r && l > .8 && (!front || (p.x - c.x) * d.x + (p.z - c.z) * d.z > .8)).sort((a, b) => a[0] - b[0]).map(a => a[1]); }
  line(k) { const L = SEEN[k], l = L.filter(s => !this.used.includes(s)), s = pick(l.length ? l : L); this.used = [...this.used, s].slice(-40); return s; }
  /** one of them says it out loud, with a gesture */
  tell(p, k, a, far = 18) { const S = this.s, s = this.line(k), T = 1.7 + s.length * .05, clk = S.crowd.clk; if (S.talkers.busy()) S.talkers.con = null; S.shout(() => [p.x, (p.low ?? kerbAt(p.x, p.z)) + 1.98 * p.h, p.z], s, far); p.spk = clk + T * .8; p.spa = a || 'say1'; p.gz = clk + T + 1; this.n[k] = (this.n[k] || 0) + 1; this.said = this.t + T * .8; return p; }
  ready(k) { if (this.cool[k] > this.t) return false; this.cool[k] = this.t + GAP[k]; return true; }
  /** a few people stop to look at a place, and some of them film it */
  gather(x, z, n, T, film = .5) { const C = this.s.crowd, clk = C.clk || 0, L = C.p.filter(p => p.ready && !p.wat && !p.jog && !p.mk && !p.cr && !p.kn && !p.lead && !p.hd && !p.mate && p.on <= 1).map(p => [hyp(p.x - x, p.z - z), p]).filter(a => a[0] < 17 && a[0] > 1.6).sort((a, b) => a[0] - b[0]).slice(0, n); for (const [, p] of L) { p.wat = { x, z, t: clk + rnd(T * .6, T), film: Math.random() < film ? 1 : 0 }; p.done = p.wat.t + 25; } return L.length; }
  note(k, x, z) { const m = this.s.walk.foot; if (x === undefined) { x = m.x; z = m.z; } this.mem = this.mem.filter(q => hyp(q.x - x, q.z - z) > 25 || q.k !== k).slice(-9); this.mem.push({ k, x, z, t: this.t, far: 0 }); }
  later(s, f) { this.q.push([this.t + s, f]); }
  step(dt, f) {
    this.t += dt; const S = this.s, G = S.S, me = G.foot ? S.walk.foot : S.rider, B = this.brawl, R = f.in && !f.in.street && !f.in.open; if (G.mode !== 'ride' || R || S.walk.world?.frozen || (me.y || 0) > 40) { this.q.length = 0; this.v = me.v || 0; this.was = 0; this.st = 0; return; }
    for (const q of [...this.q]) if (q[0] < this.t) { this.q.splice(this.q.indexOf(q), 1); q[1](); } G.foot ? this.foot(dt, S.walk.foot, B) : this.drive(dt, S.rider); if ((this.mt = (this.mt || 0) - dt) < 0) { this.mt = 1; this.back(me); }
  }
  foot(dt, f, B) {
    const S = this.s, clk = S.crowd.clk || 0, v = Math.abs(f.real ?? f.v), fight = !!B?.on;
    // a fight, when it's over
    if (this.was && !fight && B.hp > 0) { const x = f.x, z = f.z; this.note('fight'); if (this.gather(x, z, 6, 24, .6)) { this.later(1.2, () => this.any('fight', f, 16, 'point')); this.later(4.6, () => this.any('fight', f, 16)); this.later(8.5, () => this.any('fight', f, 16)); } } this.was = fight ? 1 : 0; if (fight) return;
    // a gun in your hand, and nobody's started anything
    if (B?.loose) { if (!this.gun) { this.gun = 1; this.note('gun'); } let hit = null; for (const p of this.who(f, 13)) { const a = Math.abs(diff(f.yaw, Math.atan2(p.x - f.x, p.z - f.z))), d = hyp(p.x - f.x, p.z - f.z); if (a < .2 && d < 8 && !hit) hit = p; else if (!p.lead && !p.wat && !(p.hst > clk)) { p.hst = clk + 7; if (!p.mk && !p.cr) p.d = Math.sign((p.hz ? p.x - f.x : p.z - f.z)) || 1; } } if (hit) { hit.wat = { x: f.x, z: f.z, t: clk + 2.6, hands: 1 }; hit.done = clk + 30; } if (this.ready('gun')) this.any('gun', f, 13, 'say3'); else if (hit && !(this.said > this.t) && this.ready('aim')) this.tell(hit, 'aim', 'yield'); return; } this.gun = 0;
    // off a wall, or a long way up
    const y = f.y || 0, g = f.room ? 0 : kerbAt(f.x, f.z); if (!f.room && !f.on2 && y > g + 2.6 && y < 14 && !(S.walk.busy)) { if (v < 2 && this.ready('up')) { const p = this.any('up', { x: f.x, z: f.z, y: 0 }, 20, 'point'); if (p) p.wat ||= { x: f.x, z: f.z, t: clk + 6, film: 1 }; } this.top = Math.max(this.top || 0, y); } else { if (this.top > g + 2.6 && y < g + .4 && !f.room && this.ready('fell')) this.any('fell', f, 12); this.top = 0; }
    if (f.room || G_busy(S)) { this.st = 0; return; }
    if (B && B.hp < B.max?.() * .55 && this.ready('hurt')) this.any('hurt', f, 7, 'ask', 1);
    // walking behind somebody for too long
    if (v > .7 && v < 3.4) { const L = this.who(f, 5.2).filter(p => !p.mk && !p.lead && !p.mate && p.wk && Math.abs(diff(f.h, p.yaw)) < .6 && (p.x - f.x) * Math.sin(f.h) + (p.z - f.z) * Math.cos(f.h) > 1), p = L.includes(this.fo) ? this.fo : L[0]; if (p && p === this.fo) { this.ft += dt; if (this.ft > 7 && this.fs === 0 && this.ready('follow')) { this.fs = 1; p.gz = clk + 2; p.hst = clk + 8; this.tell(p, 'follow', 'look'); } else if (this.ft > 14 && this.fs === 1 && this.ready('follow2')) { this.fs = 2; p.wat = { x: f.x, z: f.z, t: clk + 4 }; p.done = clk + 40; this.tell(p, 'follow2', 'no'); this.later(4.2, () => { p.hst = clk + 14; p.d *= -1; }); } } else if (p && p !== this.fo) { this.fo = p; this.ft = 0; this.fs = 0; } else if ((this.fl = (this.fl || 0) + dt) > 2) { this.fo = null; this.fl = 0; } } else this.fo = null;
    if (v < .1 && !f.act) { this.st += dt; if (this.st > 24 && this.ready('idle')) { this.st = 0; const p = this.any('idle', f, 6, 'ask', 1); if (p && !p.lead && !p.mk) { p.wat = { x: f.x, z: f.z, t: clk + 4 }; p.done = clk + 20; } } } else this.st = 0;
    // your car's at the curb, and it's worth looking at
    const V = this.last; if (V && !V.gone1 && FINE.test(V.k || '') && hyp(V.x - f.x, V.z - f.z) < 16 && Math.abs(V.v) < .3 && this.ready('car') && this.gather(V.x, V.z, 3, 18, .7)) this.later(1.5, () => this.any('car', V, 9, 'point'));
    if (this.out > 0 && (this.out -= dt) < 6.4 && this.ready('ok')) this.any('ok', f, 9, 'ask', 1);
  }
  drive(dt, r) {
    const V = r.car, v = Math.abs(r.v), clk = this.s.crowd.clk || 0; this.last = V; this.was = 0; this.fo = null; this.st = 0; if (V && V.q.med !== 'road') { this.v = v; return; }
    if (this.v - v > 5.5 && dt < .2 && (V ? r.shake > .05 || this.v - v > 8 : true)) { if (this.ready('crash')) { this.note('crash', r.x, r.z); this.out = 8; if (this.gather(r.x, r.z, 5, 15, .4)) { this.later(.9, () => this.any('crash', r, 18, 'point')); this.later(4.2, () => this.any('crash', r, 18)); } } } this.v = v;
    if (r.drift && v > 6) { this.sl += dt; if (this.sl > .9 && this.ready('drift')) this.any('drift', r, 17, 'fist'); } else this.sl = Math.max(0, this.sl - dt);
    if (v > 3 && kerbAt(r.x, r.z) > .08) { this.pv = (this.pv || 0) + dt; if (this.pv > .5 && this.ready('pave')) this.any('pave', r, 13, 'fist'); } else this.pv = 0;
    const h = this.s.snd.honked || 0; if (h !== this.hh) { this.hh = h; this.hn = [...this.hn.filter(t => t > this.t - 7), this.t]; if (this.hn.length > 2 && this.ready('horn')) { this.hn = []; this.any('horn', r, 15, 'shrug'); } }
    if (v < .4) { this.sp = (this.sp || 0) + dt; if (this.sp > .5 && this.sp < 9) for (const p of this.who(r, 11)) if (p.cr && p.go && (p.x - r.x) * Math.sin(r.h) + (p.z - r.z) * Math.cos(r.h) > 2 && this.ready('let')) { this.tell(p, 'let', 'wave'); p.gz = clk + 2; break; } } else this.sp = 0;
  }
  /** you come back to where something happened, and somebody knows you */
  back(m) { for (const q of this.mem) { const d = hyp(q.x - m.x, q.z - m.z); if (d > 70) q.far = 1; if (d < 38 && q.far && this.t - q.t > 60 && this.s.S.foot && this.ready('mem')) { const k = { fight: 'mFight', crash: 'mCrash', help: 'mHelp', gun: 'mGun' }[q.k], p = this.any(k, m, 11, q.k === 'help' ? 'bow' : 'say3', 1); if (p) { this.mem.splice(this.mem.indexOf(q), 1); if (q.k === 'gun' || q.k === 'fight') p.hst = this.s.crowd.clk + 5; } return; } } }
  any(k, f, r, a, front = 0) { const L = this.who(f, r, front); return L.length ? this.tell(L[Math.min(L.length - 1, Math.random() * 2 | 0)], k, a, r + 8) : null; }
}
const G_busy = S => S.walk.busy || S.walk.taxi?.on || S.law?.()?.heat;

// Two people talking in the street, or at the next table: one says something, the other answers, and you're close enough to hear it.
// street.js draws the words, voices.js gives each of them a voice. This picks who talks, and about what.
import { TALK, LOCAL, PHONE, YOU, NIGHTLY, sunUp } from './passing.js';
import { kerbAt } from './plan.js';

const hyp = Math.hypot, pick = l => l[Math.random() * l.length | 0], OLD = k => k === 3 || k === 9;
export class Talkers {
  /** c: street (its says and its crowd) */
  constructor(s) { this.s = s; this.con = null; this.used = []; this.cool = {}; this.t = 0; }
  /** one we haven't heard for a while */
  one(L) { if (sunUp(this.s.env.hour) && L !== TALK.day) { const d = L.filter(q => !NIGHTLY.test([q].flat().join(' '))); if (d.length) L = d; } const l = L.filter(q => !this.used.includes(q)); const q = pick(l.length ? l : L); this.used.push(q); if (this.used.length > 70) this.used.shift(); return q; }
  /** what two people like this would talk about here, now */
  topic(p) { const n = Math.random() < .4 && this.s.heard?.(); if (n) return n; const e = this.s.env, o = []; if (e.rain > .2 && Math.random() < .4) o.push(TALK.wet); if (e.eve > 25 && Math.random() < .4) o.push(TALK.late); if (sunUp(e.hour) && Math.random() < .3) o.push(TALK.day); if (p?.x < -340 && Math.random() < .5) o.push(TALK.river); if (p && OLD(p.k)) o.push(TALK.old, TALK.old); else if (p && [2, 4, 8].includes(p.k) && Math.random() < .5) o.push(TALK.young); if (o.length) return this.one(pick(o)); return this.one(Math.random() < .42 ? LOCAL : TALK.any); }
  /** a: [{ p }, { p }] people in the crowd, or { at } for anybody else */
  start(a, L, gap = 0) { this.con = { a, L, i: 0, w: 0, gap, n: 0 }; }
  busy() { return !!this.con; }
  say(o, s) { const S = this.s, i = [0, 1, 2].find(k => !S.says.some(q => q.i === k)); if (i === undefined) return 0; const T = 1.7 + s.length * .05, at = o.p ? () => [o.p.x, (o.p.low ?? kerbAt(o.p.x, o.p.z)) + 1.98 * o.p.h, o.p.z] : o.at; S.says.push({ i, at, s, t: T, T }); return T; }
  step(dt, f, quiet) {
    this.t += dt; const C = this.con; if (!C) return; if (quiet) { this.con = null; return; } if ((C.w -= dt) > 0) return; if (C.i >= C.L.length) { this.con = null; return; }
    const o = C.a[C.i % C.a.length], c = this.s.cam.position, P = o.p ? [o.p.x, 0, o.p.z] : o.at(); if (o.p && (!o.p.vis || o.p.kn || o.p.on > 1) || hyp(P[0] - c.x, P[2] - c.z) > 15) { this.con = null; return; }
    const s = C.L[C.i], T = this.say(o, s); if (!T) { C.w = .3; if (++C.n > 12) this.con = null; return; } C.i++; C.w = T - .25 + C.gap + Math.random() * .35; const clk = this.s.crowd.clk; if (o.p) { o.p.spk = clk + T * .8; if (!C.gap) o.p.spa = /[!]/.test(s) ? 'say2' : /\?$/.test(s) ? pick(['ask', 'say1']) : pick(['say1', 'say3', 'shift', 'say1']); for (const q of C.a) if (q !== o && q.p) q.p.lsn = clk + T; }
  }
  /** somebody nearby starts to talk. True if somebody did */
  pick(f) {
    const S = this.s, c = S.cam.position, dir = S.cam.getWorldDirection(this.dir ||= c.clone()), front = (x, z) => (x - c.x) * dir.x + (z - c.z) * dir.z > .8, near = (x, z, a, b) => { const d = hyp(x - f.x, z - f.z); return d > a && d < b && front(x, z); };
    if (f.in) { const R = f.in, L = (R.built?.people || []).filter(p => near(p.x, p.z, 1.2, 8)); if (R.quiet) return false; for (let n = 0; n < 6 && L.length > 1; n++) { const p = pick(L), q = L.filter(q => q !== p && hyp(q.x - p.x, q.z - p.z) < 1.7 && hyp(q.x - p.x, q.z - p.z) > .3)[0]; if (q) { const at = p => () => [p.x, R.fy + p.y + .22, p.z]; this.start([{ at: at(p) }, { at: at(q) }], this.topic()); return true; } } return false; }
    const W = S.crowd.p.filter(p => p.vis && !p.jog && !p.kn && p.on <= 1); const you = this.you(f, W.filter(p => near(p.x, p.z, .9, 7))); if (you) return true;
    const P = W.filter(p => p.mate && p.mate.vis && !p.mate.kn && near(p.x, p.z, 1.2, 10.5)); if (P.length && Math.random() < .8) { const p = pick(P), a = [{ p }, { p: p.mate }]; if (Math.random() < .5) a.reverse(); this.start(a, this.topic(p)); return true; }
    const T = W.filter(p => p.hn === 'call' && p.hw > .6 && near(p.x, p.z, 1.2, 9)); if (T.length && Math.random() < .6) { this.start([{ p: pick(T) }], this.one(PHONE), 1.1); return true; } return false;
  }
  /** you're soaked, or you're running, or half the city's looking for you */
  you(f, L) {
    if (!L.length) return false; const say = (k, gap, p = pick(L)) => { if (this.cool[k] > this.t) return false; this.cool[k] = this.t + gap; p.gz = this.s.crowd.clk + 3; this.start([{ p }], [this.one(YOU[k])]); return true; }; const S = this.s;
    if (S.law?.()?.heat) return Math.random() < .5 && say('hot', 26); if (!S.S.foot) return false; if (Math.abs(f.v) > 5.2) return Math.random() < .5 && say('run', 34); if (S.env.rain > .35 && Math.random() < .3) return say('wet', 90); return false;
  }
  /** you've been standing there, looking at somebody */
  stare(dt, f) { const S = this.s, c = S.cam.position, d = this.dir ||= c.clone(); if (!S.S.foot || f.in || Math.abs(f.v) > .3 || this.con) { this.gz = 0; return; } S.cam.getWorldDirection(d); let b = null, bd = .985; for (const p of S.crowd.p) if (p.vis && !p.jog && p.on <= 1) { const x = p.x - c.x, z = p.z - c.z, l = hyp(x, z), e = hyp(p.x - f.x, p.z - f.z); if (e > 3.6 || e < .6) continue; const k = (x * d.x + z * d.z) / l / (hyp(d.x, d.z) || 1); if (k > bd) { bd = k; b = p; } } if (b && b === this.gp) { this.gz += dt; b.gz = S.crowd.clk + 1; if (this.gz > 2.6 && !(this.cool.gaze > this.t)) { this.cool.gaze = this.t + 40; this.gz = 0; this.start([{ p: b }], [this.one(YOU.gaze)]); } } else { this.gp = b; this.gz = 0; } }
}

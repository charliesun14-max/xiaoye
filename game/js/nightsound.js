// What the night work sounds like: knuckles on a door, a bolt, a key in a lock that isn't yours, somebody going through a drawer, your own heart, a hull on the water and the engines out there that are looking for you.
// Recordings where there's one (takes.js), and something made here until it's in. s is the game's Sound. Nothing in here happens before the sound is on.
import { takes } from './takes.js';
const { min, max, random, sin, cos, hypot: hyp } = Math, rnd = (a, b) => a + random() * (b - a), ok = s => s?.ok && s.c;
/** knuckles on wood, n times */
export const rap = (s, n = 3, v = .5, gap = .27) => { if (!ok(s)) return; const t = s.c.currentTime; for (let i = 0; i < n; i++) { const w = t + i * gap * rnd(.94, 1.06); takes.play('wood', { v: v * rnd(.85, 1.1), rate: rnd(1.55, 1.75), at: w, cut: 3000 }); s.osc('triangle', 172, w, .02, .22 * v, s.sfx, { d: .05, r: .03, cut: 700 }); s.noise(w, .03, .2 * v, 'bandpass', 820, 1.2, s.sfx); } };
/** a door opening, and shutting. v: how near it is */
export const opens = (s, v = 1) => { if (ok(s)) takes.play('door', { v: .34 * v, rate: rnd(.92, 1.04), cut: v < .6 ? 1500 : 6000 }) || s.slide?.(); };
export const shuts = (s, v = 1) => { if (ok(s)) takes.play('slam', { v: .26 * v, rate: rnd(.9, 1), cut: v < .6 ? 1100 : 4200 }) || s.thud?.(.14 * v); };
/** a bolt going back, or a lock giving */
export const bolt = (s, v = 1) => { if (!ok(s)) return; const t = s.c.currentTime; takes.play('metal', { v: .16 * v, rate: rnd(2.1, 2.5), at: t, long: .16 }); for (const [w, f, k] of [[0, 1500, .5], [.09, 900, 1]]) { s.noise(t + w, .03, .2 * v * k, 'bandpass', f, 2.4, s.sfx); s.osc('triangle', f * .22, t + w, .02, .12 * v * k, s.sfx, { d: .04, r: .02 }); } };
/** a bunch of keys, and the right one going in */
export const keys = (s, v = 1) => { if (!ok(s)) return; const t = s.c.currentTime; for (let i = 0; i < 11; i++) { const f = rnd(3100, 5600), w = t + rnd(0, .75); s.osc('sine', f, w, .012, .03 * v, s.sfx, { d: .07, r: .05 }); s.osc('sine', f * 1.51, w, .01, .014 * v, s.sfx, { d: .04, r: .03 }); } s.noise(t + .95, .09, .1 * v, 'bandpass', 2300, 3, s.sfx); setTimeout(() => bolt(s, v * .9), 1250); };
/** four notes, and then it waits */
export const sing = s => { if (!ok(s)) return; const t = s.c.currentTime; [[0, 2350, 2900], [.24, 2900, 2500], [.46, 2620, 3350], [.74, 3350, 2380]].forEach(([w, a, b]) => { const o = s.osc('sine', a, t + w, .11, .07, s.rev, { a: .015, d: .16, s: .6, r: .06 }); o?.frequency?.exponentialRampToValueAtTime(b, t + w + .14); }); };
/** hands in somebody else's things */
const cloth = (s, t, v, n = 3) => { for (let i = 0; i < n; i++) s.noise(t + i * rnd(.2, .34), rnd(.16, .3), .11 * v, 'bandpass', rnd(900, 1900), .6, s.sfx); }, drawer = (s, t, v) => { s.noise(t, .42, .16 * v, 'bandpass', 420, .9, s.sfx); s.noise(t + .4, .05, .2 * v, 'bandpass', 700, 1.4, s.sfx); s.osc('triangle', 128, t + .4, .02, .12 * v, s.sfx, { d: .05, r: .03 }); };
const paper = (s, t, v) => { for (let i = 0; i < 3; i++) s.noise(t + i * rnd(.24, .4), rnd(.09, .18), .08 * v, 'highpass', 3000, .6, s.sfx); }, china = (s, t, v) => { for (let i = 0; i < 3; i++) { const f = rnd(1900, 2900); s.osc('sine', f, t + i * rnd(.12, .3), .015, .035 * v, s.sfx, { d: .14, r: .1 }); s.osc('sine', f * 2.4, t + i * .2, .01, .012 * v, s.sfx, { d: .07, r: .05 }); } };
export const rummage = (s, k, v = 1) => { if (!ok(s)) return; const t = s.c.currentTime; if (k === 'desk') { drawer(s, t, v); paper(s, t + .5, v); } else if (k === 'kitchen') { opens(s, .3 * v); china(s, t + .35, v); } else if (k === 'closet') { opens(s, .42 * v); cloth(s, t + .4, v); for (let i = 0; i < 3; i++) s.osc('sine', rnd(2300, 2700), t + .5 + i * .16, .01, .02 * v, s.sfx, { d: .06, r: .04 }); } else if (k === 'shelf') { paper(s, t, v); s.osc('triangle', 150, t + .9, .02, .08 * v, s.sfx, { d: .05, r: .03 }); } else if (k === 'shoes') { takes.play('hard', { v: .12 * v, rate: .8, at: t + .1, cut: 1800 }); takes.play('hard', { v: .1 * v, rate: .74, at: t + .5, cut: 1800 }); cloth(s, t, v, 2); } else cloth(s, t, v, 4); };
/** somebody walking about in there, on a wooden floor. v: how near */
export const foot = (s, v = .5) => { if (ok(s)) takes.play('wood', { v: .05 + .2 * v, rate: rnd(.82, .96), cut: 500 + 2600 * v }) || s.thud?.(.05 + .12 * v); };
/** two knocks from inside your own chest */
export const heart = (s, v = .5) => { if (!ok(s)) return; const t = s.c.currentTime; for (const [w, k, f] of [[0, 1, 84], [.17, .7, 72]]) { const o = s.osc('sine', f, t + w, .05, .42 * v * k, s.sfx, { a: .012, d: .13, s: .2, r: .09 }); o?.frequency?.exponentialRampToValueAtTime(f * .6, t + w + .16); s.noise(t + w, .05, .16 * v * k, 'lowpass', 240, .8, s.sfx); /* a phone's speaker hardly has the low part */ } };
/** keeps your heart going while something is at stake. k: 0 to 1 how close they are to having you. Call it every frame */
export class Heart { constructor(s) { this.s = s; this.w = 0; } step(dt, k) { if (k < .22) { this.w = min(this.w, .3); return; } if ((this.w -= dt) > 0) return; this.w = 1.02 - .5 * min(1, k); heart(this.s, .16 + .5 * min(1, k)); } }

/** out on the river at night */
export class River {
  constructor(s, cam) { this.s = s; this.cam = cam; this.e = []; this.w = this.b = 2; this.h = 9; this.o = 20; }
  pan(x, z) { const m = this.cam.matrixWorld.elements, dx = x - m[12], dz = z - m[14], d = hyp(dx, dz) || 1; return max(-.85, min(.85, (dx * m[0] + dz * m[2]) / d)); }
  /** somebody else's engine, somewhere out there */
  engine(i) { const s = this.s, c = s.c, b = takes.b.truck; if (!b) return null; const q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner?.(); q.buffer = b; q.loop = true; q.loopStart = .04; q.loopEnd = min(b.duration, 2.96); f.type = 'lowpass'; f.frequency.value = 400; g.gain.value = 0; q.connect(f); f.connect(g); if (p) { g.connect(p); p.connect(s.sfx); } else g.connect(s.sfx); q.start(0, random() * 2); return this.e[i] = { q, f, g, p }; }
  /** you: { x, z, v }. L: the launches, each { x, z, v, hot }. lit: how much of their light is on you */
  step(dt, you, L, lit = 0) {
    const s = this.s; if (!ok(s)) return; const t = s.c.currentTime, v = Math.abs(you.v || 0);
    L.forEach((q, i) => { const e = this.e[i] || this.engine(i); if (!e) return; const d = hyp(q.x - you.x, q.z - you.z), k = max(0, 1 - d / 210); e.g.gain.setTargetAtTime(k * k * (q.hot ? .62 : .4), t, .2); e.f.frequency.setTargetAtTime(240 + 2600 * k * k + (q.hot ? 500 : 0), t, .2); e.q.playbackRate.setTargetAtTime(.72 + min(1, Math.abs(q.v || 0) / 20) * .7, t, .3); e.p?.pan.setTargetAtTime(this.pan(q.x, q.z), t, .1); });
    // the water: it slaps at you when you drift, and it bangs on the hull when you don't
    if ((this.w -= dt) < 0) { if (v < 5) { this.w = rnd(.7, 2); takes.play('river', { to: s.pn(rnd(-.7, .7), s.sfx), v: rnd(.1, .2), rate: rnd(.95, 1.3) }) || s.noise(t, .35, .05, 'lowpass', 700, .6, s.sfx); } else { this.w = rnd(.28, .8) * (14 / max(8, v)); const k = min(1, v / 26); s.kick(t, .16 * k * rnd(.5, 1.2), s.sfx, 95); s.noise(t + .02, .22, .13 * k * rnd(.6, 1.2), 'bandpass', rnd(700, 1300), .5, s.sfx); } }
    // rope and wood, a buoy, a ship a long way off
    if ((this.b -= dt) < 0) { this.b = rnd(5, 13); if (v < 5) { const f = rnd(110, 180); for (let i = 0; i < 6; i++) s.osc('sawtooth', f * (1 + i * .03), t + i * rnd(.06, .12), .03, .022, s.sfx, { a: .006, d: .05, r: .04, cut: 900, q: 5 }); } }
    if ((this.h -= dt) < 0) { this.h = rnd(7, 16); const to = s.pn(rnd(-.8, .8), s.rev); for (let i = 0; i < 1 + (random() < .4); i++) for (const [m, a] of [[1, .035], [2.74, .013], [5.2, .005]]) s.osc('sine', 610 * m, t + i * 1.3, .02, a, to, { a: .004, d: 1.1, s: .1, r: .8 }); }
    if ((this.o -= dt) < 0) { this.o = rnd(38, 80); for (const f of [87, 110]) s.osc('sawtooth', f, t, 2.4, .05, s.rev, { a: .3, d: 2, s: .9, r: .7, cut: 260 }); }
    // a searchlight finding you: the clunk of the shutter, and the hum of it
    if (lit > .1 && !this.lit) { this.lit = 1; s.noise(t, .05, .22, 'bandpass', 1200, 2, s.sfx); s.osc('sawtooth', 100, t, 1.1, .03, s.sfx, { a: .02, d: 1, s: .6, r: .4, cut: 700 }); } else if (lit < .02) this.lit = 0;
  }
  off() { const t = this.s.c?.currentTime || 0; for (const e of this.e) if (e) { e.g.gain.setTargetAtTime(0, t, .15); e.q.stop(t + 1); e.q.onended = () => { e.q.disconnect(); e.f.disconnect(); e.g.disconnect(); e.p?.disconnect(); }; } this.e = []; }
}

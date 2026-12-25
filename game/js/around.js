// The city you hear and don't see: a dog two streets away, somebody practising the piano behind a window, a ship on the river, a shutter coming down.
// Each one has a place. Turn your head and it moves; walk towards it and it gets louder. Made here, like everything in audio.js, or recorded (takes.js).
import { takes } from './takes.js';
import { CITY } from './where.js';
const rnd = (a, b) => a + Math.random() * (b - a), many = (n, f) => { for (let i = 0; i < n; i++) f(i); }, pick = l => l[Math.random() * l.length | 0], mf = m => 440 * 2 ** ((m - 69) / 12), { hypot: hyp, sin, cos, PI } = Math;
/** a tune, a bit late here and a bit wrong there: [[note, beats]] */
const tune = (S, t, to, L, b, v, type = 'triangle', slip = .02) => { let w = t; for (const [m, d] of L) { if (m) { const f = mf(m + (Math.random() < slip ? pick([-1, 1]) : 0)); S.osc(type, f, w + rnd(0, .02), d * b * .8, v, to, { a: .004, d: .5, s: .1, r: .16 }); S.osc('sine', f * 2, w, d * b * .4, v * .35, to, { d: .25, r: .1 }); } w += d * b * rnd(.98, 1.05); } return w - t; };
const PIANO = [ // things children are made to practise
  [[60, 1], [62, 1], [64, 1], [65, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 2], [0, 2], [60, 1], [62, 1], [64, 1], [65, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 3]],
  [[64, .5], [63, .5], [64, .5], [63, .5], [64, .5], [59, .5], [62, .5], [60, .5], [57, 1.5], [0, .5], [64, .5], [63, .5], [64, .5], [63, .5], [64, .5], [59, .5], [62, .5], [60, .5], [57, 2]],
  [[67, 1], [64, 1], [64, 2], [65, 1], [62, 1], [62, 2], [60, 1], [62, 1], [64, 1], [65, 1], [67, 1], [67, 1], [67, 2], [0, 1], [67, 1], [64, 1], [64, 2], [65, 1], [62, 1], [62, 2]],
];
/** Westminster's four phrases */
const Q4 = [[64, 62, 60, 55], [60, 64, 62, 55], [60, 62, 64, 60], [64, 60, 62, 55]];
const bell = (S, t, f, v, to, long = 3) => { for (const [m, a, l] of [[.5, .5, 1], [1, 1, .8], [1.19, .5, .6], [1.5, .3, .5], [2, .5, .4], [2.74, .16, .25]]) S.osc('sine', f * m, t, .05, v * a, to, { a: .004, d: long * l, r: long * l * .5 }); };
/** far: how far away it starts, T: how long it lasts, v: how loud. on: when and where you'd hear it */
export const FAR = {
  dog: { far: [30, 80], T: 4, v: .5, w: 3, f: (S, t, to) => { const f = rnd(300, 620), n = 2 + Math.random() * 5 | 0; if (takes.b.dog1) { const r = rnd(.75, 1.15); many(n, i => takes.play('dog', { to, v: rnd(.3, .5), rate: r * rnd(.96, 1.04), at: t + i * rnd(.3, .46) })); return; } many(n, i => { const w = t + i * rnd(.28, .42), o = S.osc('sawtooth', f, w, .07, .16, to, { a: .012, d: .09, r: .04, cut: 1800 }); o.frequency.linearRampToValueAtTime(f * 1.5, w + .04); o.frequency.exponentialRampToValueAtTime(f * .7, w + .16); S.noise(w, .07, .05, 'bandpass', 1300, 1, to); }); } },
  piano: { far: [14, 34], T: 14, v: .7, w: 2.2, on: e => e.home && e.h < 23.5, f: (S, t, to) => { const L = pick(PIANO); let u = tune(S, t, to, L.slice(0, 8 + Math.random() * 6 | 0), .34, .05, 'triangle', .1); tune(S, t + u + 1.1, to, L, .3, .05, 'triangle', .04); } },
  shutter: { far: [18, 50], T: 3, v: .7, w: 2, on: e => e.h > 21 && !e.river, f: (S, t, to) => { many(26, i => S.noise(t + i * .062, .05, .05 + i * .0016, 'bandpass', 700 + (i % 3) * 260, 1.4, to)); S.noise(t + 1.66, .2, .3, 'lowpass', 500, .8, to); S.osc('triangle', 70, t + 1.66, .06, .3, to, { d: .15 }); many(2, i => S.noise(t + 2.1 + i * .16, .03, .1, 'bandpass', 2300, 4, to)); } },
  crates: { far: [14, 40], T: 2, v: .6, w: 2, on: e => !e.river, f: (S, t, to) => many(3, i => { const w = t + i * rnd(.4, .65); S.noise(w, .06, .16, 'bandpass', 900, 1, to); many(7, () => { const f = rnd(2300, 3900); S.osc('sine', f, w + rnd(0, .07), .015, .025, to, { d: .09, r: .06 }); }); }) },
  gears: { far: [40, 110], T: 11, v: .7, w: 2.4, f: (S, t, to) => { const o = S.osc('sawtooth', 70, t, 4.6, .1, to, { a: 1.4, d: 3, s: .5, r: .8, cut: 420, cutEnd: 260 }), k = rnd(.9, 1.2); for (const [w, a, b] of [[0, 74, 150], [1.5, 104, 172], [3, 122, 186]]) { o.frequency.setValueAtTime(a * k, t + w); o.frequency.linearRampToValueAtTime(b * k, t + w + 1.45); } } },
  brakes: { far: [25, 70], T: 3, v: .55, w: 1.6, on: e => !e.river, f: (S, t, to) => { S.osc('sine', rnd(1700, 2300), t, .8, .02, to, { a: .3, d: .5, s: .5, r: .2 }); S.noise(t + 1.1, .7, .16, 'highpass', 2600, .5, to); S.noise(t + 1.9, .3, .1, 'highpass', 3000, .5, to); } },
  window: { far: [12, 26], T: 7, v: .8, w: 2.6, on: e => e.home, f: (S, t, to) => S.murmur(t, 6, .16, to, 900) },
  baby: { far: [14, 34], T: 6, v: .4, w: 1, on: e => e.home && !!takes.b.baby, f: (S, t, to) => { const r = rnd(.92, 1.08); many(2, i => takes.play('baby', { to, v: .3, rate: r * rnd(.98, 1.03), at: t + i * 2.9 })); } },
  dishes: { far: [10, 24], T: 5, v: .6, w: 2, on: e => e.home, f: (S, t, to) => { S.noise(t, 4.4, .035, 'highpass', 3200, .4, to); many(8, () => { const w = t + rnd(.2, 4), f = rnd(1500, 2900); S.osc('sine', f, w, .015, .03, to, { d: .08, r: .06 }); S.noise(w, .03, .05, 'bandpass', 2600, 2, to); }); } },
  plane: { far: [150, 170], T: 16, v: 1.4, w: .8, f: (S, t, to) => { const g = S.G(0, to); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.5, t + 7); g.gain.linearRampToValueAtTime(.0001, t + 15.5); many(8, i => S.noise(t + i * 1.9, 3.4, .2, 'lowpass', 340 - i * 16, .6, g)); setTimeout(() => g.disconnect(), 17500); } },
  can: { far: [8, 26], T: 2, v: .5, w: 1.2, on: e => e.h > 22, f: (S, t, to) => { let w = t; many(6, i => { S.osc('triangle', rnd(900, 1500), w, .012, .05 / (1 + i * .3), to, { d: .04, r: .03 }); S.noise(w, .02, .05 / (1 + i * .4), 'bandpass', 3000, 3, to); w += .26 / (1 + i * .35); }); } },
  gate: { far: [10, 30], T: 2, v: .6, w: 1.8, on: e => e.home, f: (S, t, to) => { const o = S.osc('sawtooth', 420, t, .6, .012, to, { a: .1, d: .4, s: .6, r: .1, cut: 2400 }); o.frequency.linearRampToValueAtTime(610, t + .6); S.osc('triangle', 96, t + .85, .05, .2, to, { d: .1 }); S.noise(t + .85, .09, .2, 'bandpass', 1200, 1, to); many(3, i => S.osc('sine', rnd(2600, 4200), t + 1.2 + i * .09, .01, .02, to, { d: .05 })); } },
  gust: { far: [20, 30], T: 5, v: .9, w: 1.4, f: (S, t, to) => { const g = S.G(0, to); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.35, t + 1.6); g.gain.linearRampToValueAtTime(.0001, t + 4.6); many(5, i => S.noise(t + i * .9, 1.7, .22, 'bandpass', rnd(380, 700), .8, g)); many(7, () => S.noise(t + rnd(.6, 3.4), .05, .05, 'highpass', 3600, 1, to)); setTimeout(() => g.disconnect(), 6500); } },
};
const HERE = {
  taipei: {
    tiles: { far: [10, 24], T: 5, v: .8, w: 3, on: e => e.home, f: (S, t, to) => { many(46, () => { const w = t + rnd(0, 3); S.noise(w, .014, rnd(.05, .1), 'bandpass', rnd(2000, 3200), 3, to); }); many(3, i => S.noise(t + 3.6 + i * .4, .03, .16, 'bandpass', 1500, 2, to)); } },
    temple: { far: [60, 120], T: 16, v: 1, w: .9, f: (S, t, to) => { many(9, i => { S.osc('triangle', 92, t + i * .62, .05, .3, to, { d: .3, r: .2 }); S.noise(t + i * .62, .05, .06, 'lowpass', 600, .8, to); }); bell(S, t + 5.9, 233, .1, to, 2.6); } },
    frogs: { far: [16, 34], T: 6, v: .6, w: 3, on: e => e.river || e.d === 'park', f: (S, t, to) => many(3, k => { const f = 460 + k * 170, g = rnd(.36, .52); many(9, i => { const w = t + k * .2 + i * g; many(4, j => S.osc('square', f, w + j * .026, .012, .02, to, { d: .015, r: .01, cut: 1500 })); }); }) },
    geckos: { far: [5, 14], T: 2, v: .4, w: 1.6, on: e => e.home, f: (S, t, to) => many(7, i => S.noise(t + i * .17, .02, .07, 'bandpass', 2700, 5, to)) },
    scooter: { far: [30, 70], T: 10, v: .7, w: 3, f: (S, t, to) => { if (takes.play('bike', { to, v: .45, rate: rnd(.95, 1.3), at: t })) return; const o = S.osc('square', 88, t, 4, .07, to, { a: .3, d: 3, s: .6, r: .8, cut: 900, cutEnd: 420 }); o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(168, t + 1.3); o.frequency.linearRampToValueAtTime(140, t + 1.5); o.frequency.linearRampToValueAtTime(190, t + 4); } },
  },
  seoul: {
    church: { far: [90, 140], T: 16, v: 1.2, w: .5, on: e => e.h < 23, f: (S, t, to) => many(5, i => bell(S, t + i * 1.7, 311, .16, to, 2.4)) },
    truck: { far: [40, 80], T: 9, v: .9, w: 2.4, on: e => !e.river && e.h < 24, f: (S, t, to) => { tune(S, t, to, [[72, 1], [76, 1], [79, 1], [76, 1]], .2, .03, 'square', 0); S.murmur(t + 1.1, 6.5, .26, to, 1500, 4); } }, // a man selling eggs from a truck, through a horn on the roof
    train: { far: [60, 110], T: 8, v: 1, w: 1.8, f: (S, t, to) => { S.noise(t, 7.5, .16, 'lowpass', 260, .6, to); many(12, i => many(2, j => { S.noise(t + .4 + i * .56 + j * .13, .05, .1, 'bandpass', 500, 1.2, to); })); } },
    kettle: { far: [8, 18], T: 5, v: .4, w: 1.4, on: e => e.home, f: (S, t, to) => { const o = S.osc('sine', 1500, t, 4, .022, to, { a: 1.6, d: 3, s: .9, r: .1 }); o.frequency.linearRampToValueAtTime(2350, t + 2.4); S.noise(t, 4, .03, 'highpass', 4600, .4, to); } },
    door: { far: [8, 22], T: 2, v: .5, w: 2.2, on: e => e.home, f: (S, t, to) => { [784, 988, 1175].forEach((f, i) => S.osc('sine', f, t + i * .11, .08, .05, to, { d: .12, r: .06 })); S.noise(t + .6, .06, .1, 'bandpass', 900, 1, to); S.osc('triangle', 84, t + 1.2, .05, .16, to, { d: .1 }); } },
    skate: { far: [16, 40], T: 5, v: .6, w: 1.6, on: e => e.river || e.d === 'park', f: (S, t, to) => { S.noise(t, 2.2, .1, 'bandpass', 620, .8, to); S.noise(t + 2.2, .05, .2, 'bandpass', 1500, 1, to); S.noise(t + 2.62, .07, .24, 'bandpass', 900, .9, to); S.noise(t + 2.7, 1.8, .09, 'bandpass', 560, .8, to); } },
  },
  shanghai: {
    ship: { far: [90, 160], T: 7, v: 1.6, w: 2.2, west: 1, f: (S, t, to) => many(2, i => { for (const f of [87, 110, 131]) S.osc('sawtooth', f, t + i * 3.1, i ? 1.3 : 2.4, .12, to, { a: .18, d: 1, s: .9, r: .4, cut: 420, cutEnd: 380 }); }) },
    bike: { far: [8, 26], T: 2, v: .5, w: 2.6, f: (S, t, to) => many(2, k => many(7, i => { S.osc('sine', 2637, t + k * .5 + i * .045, .012, .04, to, { d: .09, r: .07 }); S.osc('sine', 3960, t + k * .5 + i * .045, .012, .02, to, { d: .06, r: .05 }); })) },
    erhu: { far: [14, 34], T: 11, v: .8, w: 2, on: e => e.home || e.river || e.d === 'park', f: (S, t, to) => { let w = t, last = 0; for (const [m, d] of pick([[[62, 1.6], [64, .5], [67, 1.9], [69, .5], [67, .5], [64, 1.2], [62, 2.4]], [[69, 1.5], [67, .5], [64, 1.6], [62, .5], [64, .5], [60, 1], [57, 2.6]]])) { const f = mf(m), o = S.osc('sawtooth', f, w, d, .034, to, { a: .09, d: 1, s: .85, r: .12, cut: 2200 }); if (last) { o.frequency.setValueAtTime(last, w); o.frequency.exponentialRampToValueAtTime(f, w + .12); } many(d * 6 | 0, i => o.frequency.linearRampToValueAtTime(f * (i % 2 ? 1.008 : .993), w + .2 + i * .085)); last = f; w += d; } } },
    tiles: { far: [10, 24], T: 5, v: .8, w: 2, on: e => e.home, f: (S, t, to) => many(46, () => S.noise(t + rnd(0, 3), .014, rnd(.05, .1), 'bandpass', rnd(1900, 3000), 3, to)) },
    bellman: { far: [20, 50], T: 6, v: .6, w: 1.6, on: e => e.home, f: (S, t, to) => many(8, i => { const w = t + i * .62; bell(S, w, 1046, .03, to, .5); bell(S, w + .13, 988, .02, to, .4); }) }, // the man who buys old things
    crane: { far: [90, 140], T: 10, v: 1.1, w: 1.4, west: 1, f: (S, t, to) => { many(4, i => S.osc('square', 1180, t + i * .7, .3, .02, to, { d: .3, s: .8, r: .02, cut: 2600 })); S.noise(t + 3.2, .5, .5, 'lowpass', 340, .8, to); bell(S, t + 3.2, 147, .09, to, 1.6); } },
  },
}[CITY];
export const ALL = { ...FAR, ...HERE };
/** the clock you can hear from the river: where it is */
const CLOCK = { shanghai: [-322, 82], seoul: null, taipei: null }[CITY];

export class Around {
  /** c: snd cam env place(x, z) -> district */
  constructor(c) { Object.assign(this, c); this.wait = 5; this.n = 0; this.on = []; this.had = []; this.h = 0; }
  /** a place out there for a sound: it comes from one side, and it's dull when it's far */
  spot(x, z, v, T) {
    const s = this.snd, c = s.c, f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null, r = c.createGain(); f.type = 'lowpass'; f.connect(g); if (p) { g.connect(p); p.connect(s.amb); } else g.connect(s.amb); g.connect(r); r.connect(s.rev); const q = { x, z, v, f, g, p, r, t: T + 1.5, all: [f, g, r, ...(p ? [p] : [])] }; this.set(q, 1); this.on.push(q); return f;
  }
  set(q, now) { const c = this.cam, e = c.matrixWorld.elements, dx = q.x - c.position.x, dz = q.z - c.position.z, d = Math.max(4, hyp(dx, dz)), t = this.snd.c.currentTime, k = now ? .001 : .12, L = hyp(e[0], e[2]) || 1; const v = q.v * 16 / (12 + d) * (this.deaf ? .12 : 1); q.g.gain.setTargetAtTime(v, t, k); q.f.frequency.setTargetAtTime((this.deaf ? 500 : 900) + 9000 / (1 + d / 14), t, k); q.r.gain.setTargetAtTime(Math.min(.9, d / 90), t, k); if (q.p) q.p.pan.setTargetAtTime(Math.max(-1, Math.min(1, (dx * e[0] + dz * e[2]) / L / d)) * .85, t, k); }
  play(k, x, z) { const s = this.snd, q = ALL[k]; if (!s.ok || !q) return; s.murmur ||= murmur; q.f(s, s.c.currentTime + .05, this.spot(x, z, q.v, q.T)); this.last = k; this.n++; }
  step(dt, me, o = {}) {
    const s = this.snd; if (!s.ok) return; this.deaf = o.inside; for (let i = this.on.length; i--;) { const q = this.on[i]; if ((q.t -= dt) < 0) { for (const n of q.all) n.disconnect(); this.on.splice(i, 1); } else this.set(q); }
    const h = this.env.hour; if (CLOCK && this.h && Math.floor(h) !== Math.floor(this.h) && h - this.h < .1 && h > this.h && o.playing && hyp(me.x - CLOCK[0], me.z - CLOCK[1]) < 330) this.chime(Math.floor(h) % 12 || 12); this.h = h; if (!o.playing || o.busy) return;
    if ((this.wait -= dt * (me.v > 9 ? .4 : 1)) > 0 || this.on.length > 2) return; this.wait = rnd(5, 15) * (h > 26 ? 1.5 : 1); const d = this.place(me.x, me.z), river = me.x < -335, e = { h, d, river, home: !river && !['market', 'park'].includes(d) }; const L = Object.keys(ALL).filter(k => (!ALL[k].on || ALL[k].on(e)) && !this.had.includes(k)); let w = 0; for (const k of L) w += ALL[k].w; let r = Math.random() * w, k = L[0]; for (const q of L) if ((r -= ALL[q].w) < 0) { k = q; break; } if (!k) return;
    this.had.push(k); if (this.had.length > 5) this.had.shift(); const D = rnd(...ALL[k].far), a = ALL[k].west ? -PI / 2 + rnd(-.7, .7) : rnd(0, PI * 2); this.play(k, me.x + sin(a) * D, me.z + cos(a) * D);
  }
  /** four phrases, and then the hour */
  chime(h) { const s = this.snd, T = 11 + h * 1.9 + 4, to = this.spot(CLOCK[0], CLOCK[1], 2.2, T), t = s.c.currentTime + .1; Q4.forEach((l, i) => l.forEach((m, j) => bell(s, t + i * 2.7 + j * .58, mf(m), .1, to, 2))); many(h, i => bell(s, t + 11.4 + i * 1.9, mf(43), .22, to, 3.4)); }
}
/** voices through a wall: nobody you can understand */
function murmur(t, T, v, to, cut = 900, hp = 0) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); this.mb2 ||= this.babble(c); s.buffer = this.mb2; s.playbackRate.value = rnd(.85, 1.15); b.type = hp ? 'bandpass' : 'lowpass'; b.frequency.value = cut; b.Q.value = hp ? 1.2 : .7; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * (hp || 2), t + .5); g.gain.setValueAtTime(v * (hp || 2), t + T - .7); g.gain.linearRampToValueAtTime(.0001, t + T); s.connect(b); b.connect(g); g.connect(to); s.start(t, Math.random() * 4); s.stop(t + T + .05); }

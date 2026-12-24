// What Seoul and Shanghai sound like: the radio, and the things you hear when you walk past a place. Nothing here in Taipei, which has its own (audio.js).
// Everything's made from the same few parts as audio.js. No recordings, and no tunes that belong to anybody: the quarter chime is the old Westminster one.
import { CITY } from './where.js';
import { Sound, STATIONS } from './audio.js';
import { AT } from './tasks.js';
import { past } from './chapters.js';

const mf = m => 440 * 2 ** ((m - 69) / 12), hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a);
const RADIO = {
  seoul: [['밤의 도시', 'Night city, 91.3', 106], ['비 오는 종로', 'Rain on Jongno, 95.7', 76], ['트로트 고속도로', 'Trot expressway, 104.9', 126], ['끔', 'Radio off', 0]],
  shanghai: [['城市夜色', 'City after dark, 101.7', 106], ['雨巷', 'Rain lane, 94.7', 76], ['老唱片', 'Old records, 89.9', 112], ['关', 'Radio off', 0]] };

/** bass, chord, bass, chord, and somebody who's been left. What taxi drivers and highway rest stops play */
function trot(s, t, x, bar) {
  const o = this.tone, K = 57, R = [0, 0, 5, 0, 3, 5, 7, 0][bar % 8], minor = R === 7 ? [0, 4, 7, 10] : R === 3 ? [0, 4, 7] : [0, 3, 7]; if (s % 8 === 0) { this.kick(t, .42, o, 120); this.osc('triangle', mf(K - 24 + R), t, x * 3, .3, o, { d: .3, s: .3 }); } if (s % 8 === 4) { this.osc('triangle', mf(K - 24 + R + (R === 7 ? -5 : 7 - 12 * (R > 4))), t, x * 3, .26, o, { d: .3, s: .3 }); this.snare(t, .1, o); }
  if (s % 4 === 2) for (const n of minor) this.osc('sawtooth', mf(K + R + n - (R > 4 ? 12 : 0)), t, x * .9, .022, this.pn(.35, o), { d: .09, s: .3, r: .03, cut: 2600 }); if (s % 2 === 0) this.noise(t, .03, s % 4 ? .05 : .025, 'highpass', 8200, .5, this.pn(-.4, o));
  const m = this.tune(bar, [0, 3, 5, 7, 10], .42, K + 12); if (m) for (const n of m) if (n[0] === (bar % 2) * 16 + s) { this.ed.forEach(d => d.setValueAtTime(x * 3, t)); const L = x * n[2] * 1.1, q = this.osc('sawtooth', mf(n[1]) * .985, t, L, .042, o, { a: .02, d: .5, s: .75, r: .06, cut: 2400, cutEnd: 1700 }); q.frequency.linearRampToValueAtTime(mf(n[1]), t + .06); /* the wobble at the end of a long note */ if (n[2] > 2) for (let i = 0; i < 5; i++) q.frequency.linearRampToValueAtTime(mf(n[1]) * (i % 2 ? .988 : 1.012), t + L * (.5 + i * .1)); this.osc('sawtooth', mf(n[1]), t, L, .02, this.echo, { a: .02, d: .4, s: .6, r: .05, cut: 1900 }); }
}
/** a dance hall in 1936, off a record that's been played too often */
function record(s, t, x, bar) {
  const o = this.tone, K = 60, P = [[0, 4, 9], [9, 12, 16], [2, 5, 9], [7, 11, 17]][bar % 4], w = s % 4 === 3 || s % 4 === 1 ? x * .3 : 0; if (s % 4 === 0) { const b = [P[0], P[1] - 12, P[2] - 12, P[0] + (bar % 2 ? 1 : -1)][s / 4]; this.osc('triangle', mf(K - 24 + b), t, x * 3, .24, o, { d: .28, s: .25 }); this.noise(t, .07, .035, 'bandpass', 3600, .7, o); }
  if (s === 4 || s === 12) { this.noise(t, .16, .06, 'bandpass', 2600, .5, o); for (const n of P) this.osc('square', mf(K + n - 12), t, x * 1.2, .016, this.pn(-.3, o), { d: .1, s: .3, r: .04, cut: 1500 }); } if (Math.random() < .4) this.noise(t + Math.random() * x, .006, rnd(.02, .07), 'highpass', 2600, .6, o); if (s === 0) this.noise(t, x * 17, .016, 'bandpass', 2100, .4, o);
  if (bar < 1) return; const m = this.tune(bar, [0, 2, 4, 7, 9], .36, K + 7); if (m) for (const n of m) if (n[0] === (bar % 2) * 16 + s) { const L = x * n[2], q = this.osc('square', mf(n[1]) * .97, t + w, L, .036, o, { a: .015, d: .35, s: .6, r: .04, cut: 1500, cutEnd: 1000, q: 3 }); q.frequency.linearRampToValueAtTime(mf(n[1]), t + w + .05); this.osc('sine', mf(n[1] - 12), t + w, L, .03, o, { a: .03, d: .4, s: .6, r: .05 }); }
}

// ---- things you hear in passing: (sound, time, how loud, left or right)
const iron = (S, t, v, p) => { const n = 2 + Math.random() * 5 | 0, f = rnd(1500, 2300), g = rnd(.24, .36), to = S.pn(p, S.amb); for (let i = 0; i < n; i++) { const w = t + i * g + rnd(0, .02), k = v * rnd(.7, 1); for (const [m, a] of [[1, .05], [2.76, .03], [5.4, .012]]) S.osc('sine', f * m, w, .05, a * k, to, { d: .16, r: .1 }); S.noise(w, .03, .1 * k, 'bandpass', 2600, 1.4, to); } };
const grind = (S, t, v, p) => { const L = rnd(.9, 2.2), q = S.osc('sawtooth', 460, t, L, .012 * v, S.pn(p, S.amb), { a: .2, d: L, s: .8, r: .25, cut: 3800, q: 4 }); q.frequency.linearRampToValueAtTime(610, t + .4); q.frequency.linearRampToValueAtTime(520, t + L); S.noise(t + .1, L, .05 * v, 'highpass', 5200, .6, S.pn(p, S.amb)); };
const press = (S, t, v, p) => { const to = S.pn(p, S.amb); for (let i = 0; i < 9; i++) { S.noise(t + i * .46, .05, .1 * v, 'bandpass', 900, 1.2, to); S.noise(t + i * .46 + .2, .08, .06 * v, 'bandpass', 2100, .8, to); S.osc('triangle', 92, t + i * .46, .05, .08 * v, to, { d: .07 }); } };
const phone = (S, t, v, p) => { const to = S.pn(p, S.amb); for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) S.osc('square', i % 2 ? 1180 : 940, t + r * 1.5 + i * .05, .04, .014 * v, to, { d: .05, s: .6, r: .01, cut: 1500 }); };
const bell = (S, t, v, p) => { const to = S.pn(p, S.amb); for (let i = 0; i < 9; i++) for (const m of [1, 2.4, 4.1]) S.osc('sine', 1240 * m, t + i * .11 + rnd(0, .02), .04, .035 * v / m, to, { d: .22, r: .16 }); };
const crate = (S, t, v, p) => { const to = S.pn(p, S.amb); S.osc('triangle', 78, t, .07, .2 * v, to, { d: .09 }); S.noise(t, .16, .12 * v, 'bandpass', 640, .8, to); S.noise(t + .22, .5, .05 * v, 'highpass', 3600, .5, to); };
const glass = (S, t, v, p) => { const to = S.pn(p, S.amb), n = 1 + Math.random() * 3 | 0; for (let i = 0; i < n; i++) for (const f of [2900, 4350]) S.osc('sine', f * rnd(.96, 1.04), t + i * rnd(.08, .2), .03, .03 * v, to, { d: .2, r: .14 }); };
const wok = (S, t, v, p) => { const to = S.pn(p, S.amb), n = 3 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) { const w = t + i * .27 + rnd(0, .04); S.noise(w, .12, .07 * v, 'bandpass', 3300, .9, to); S.osc('triangle', rnd(720, 880), w, .03, .035 * v, to, { d: .08 }); } S.noise(t, 1.6, .05 * v, 'highpass', 4600, .4, to); };
const cables = (S, t, v, p) => { const to = S.pn(p, S.amb); for (const f of [61, 92.4, 123.5]) S.osc('sine', f, t, 3.4, .05 * v, to, { a: 1.2, d: 3, s: .7, r: 1.1 }); };
const ship = (S, t, v, p) => { const L = rnd(1.7, 2.8), to = S.pn(p, S.rev), f = rnd(82, 104); for (const m of [1, 1.5, 2.01]) S.osc('sawtooth', f * m, t, L, .09 * v / m, to, { a: .18, d: L, s: .9, r: .7, cut: 520, cutEnd: 380 }); };
const ramp = (S, t, v, p) => { const to = S.pn(p, S.amb); for (let i = 0; i < 7; i++) S.noise(t + i * .15, .07, .08 * v, 'bandpass', 1500, 2.2, to); S.osc('triangle', 58, t + 1.2, .2, .26 * v, to, { d: .3 }); S.noise(t + 1.2, .5, .14 * v, 'bandpass', 420, .8, to); };
/** people here keep them in a little box inside their coats, right through the winter */
const katydid = (S, t, v, p) => { const to = S.pn(p, S.amb), n = 5 + Math.random() * 7 | 0; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) S.osc('sine', 4300 + k * 60, t + i * .19 + k * .028, .016, .012 * v, to, { d: .02, r: .01 }); };
const bike = (S, t, v, p) => { const to = S.pn(p, S.amb); for (const w of [0, .09, .34, .43]) for (const f of [2210, 3350]) S.osc('sine', f, t + w, .03, .035 * v, to, { d: .24, r: .15 }); };
/** three, and then two */
const knock = (S, t, v, p) => { const to = S.pn(p, S.amb); for (const w of [0, .42, .84, 1.75, 2.17]) { S.osc('triangle', 105, t + w, .04, .3 * v, to, { d: .06 }); S.noise(t + w, .06, .14 * v, 'lowpass', 700, .7, to); } };

const on = id => F => !(F.ph >= 1 && !F.free && past(F, id)) && !(F.ph === 0 && F.over);
/** where, how far it carries, the gap between, what it is, and whether it still happens */
const HEAR = {
  seoul: [['lathe', 46, 4, 12, iron], ['lathe', 38, 9, 22, grind], ['mullae', 50, 5, 14, iron], ['print', 34, 5, 12, press], ['callout', 40, 7, 16, phone, on('caller')], ['fishmkt', 60, 9, 24, bell], ['fishmkt', 44, 3, 9, crate], ['nogari', 30, 3, 9, glass], ['pocha', 30, 4, 10, wok], ['mapo', 90, 6, 14, cables]],
  shanghai: [['bund', 210, 28, 75, ship], ['shiliupu', 190, 34, 90, ship], ['ferryW', 52, 16, 40, ramp], ['ferryE', 52, 18, 44, ramp], ['lane', 30, 5, 14, katydid], ['laneEnd', 44, 8, 24, bike], ['noodle', 28, 4, 10, wok], ['whouse', 40, 13, 28, knock, on('minutes')], ['dock', 46, 7, 20, crate]] }[CITY] || [];
const WET = { seoul: ['stream', 'mapo'], shanghai: ['creek', 'ferryW', 'ferryE', 'bund', 'shiliupu'] }[CITY] || [];
// the quarter chime, in the order a clock plays it. The third note's been a little flat since 1997
const Q4 = { 1: [[68, 66, 64, 59]], 2: [[64, 68, 66, 59], [64, 66, 68, 64]], 3: [[68, 64, 66, 59], [59, 66, 68, 64], [68, 66, 64, 59]], 0: [[64, 68, 66, 59], [64, 66, 68, 64], [68, 64, 66, 59], [59, 66, 68, 64]] };

export class Around {
  /** snd, and S.fam for what's happened so far */
  constructor(snd, S) { Object.assign(this, { snd, S, at: HEAR.map(() => rnd(1, 9)), q: -1, w: 0 }); }
  /** how loud and which side, for something at a place */
  near(k, r, me, h) { const a = AT[k]; if (!a) return null; const dx = a[0] - me.x, dz = a[a.length - 1] - me.z, d = hyp(dx, dz); if (d > r) return null; return [(1 - d / r) ** 1.4, d < 3 ? 0 : Math.max(-.9, Math.min(.9, Math.sin(h - Math.atan2(dx, dz)) * Math.min(1, d / 12)))]; }
  /** me: where you are. h: which way the camera looks. hour: the time tonight */
  step(dt, me, h, inside, hour) {
    const S = this.snd; if (!S.ok || S.c.state !== 'running') return; const t = S.c.currentTime + .02, F = this.S.fam || {}, m = inside ? .22 : 1;
    HEAR.forEach(([k, r, a, b, f, when], i) => { if ((this.at[i] -= dt) > 0) return; const l = this.near(k, r, me, h); if (!l || when && !when(F)) { this.at[i] = rnd(.5, 2); return; } this.at[i] = rnd(a, b); f(S, t, l[0] * m, l[1]); });
    if (WET.length) { if (!this.wet) { const c = S.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.nb; s.loop = true; s.playbackRate.value = .55; b.type = 'bandpass'; b.frequency.value = 620; b.Q.value = .6; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(S.amb); s.start(); this.wet = g.gain; this.wf = b.frequency; } this.w += dt; let v = 0; for (const k of WET) v = Math.max(v, this.near(k, 48, me, h)?.[0] || 0); this.wet.setTargetAtTime(v * m * (.055 + .02 * Math.sin(this.w * .9) + .012 * Math.sin(this.w * 2.3)), t, .25); this.wf.setTargetAtTime(600 + 140 * Math.sin(this.w * .7), t, .3); }
    if (AT.customs && hour !== undefined) { const q = Math.floor(hour * 4 + 1e-4); if (this.q >= 0 && q === this.q + 1) { const l = this.near('customs', 240, me, h); if (l) this.strike(t, q, l[0] * m, l[1]); } this.q = q; }
  }
  strike(t, q, v, p) {
    const S = this.snd, to = S.pn(p, S.rev), ring = (m, w, k) => { for (const [a, b] of [[1, 1], [2, .5], [2.4, .32], [3, .2], [.5, .5]]) S.osc('sine', mf(m) * a, w, .5, .16 * v * b * k, to, { a: .004, d: 1.5, r: 1.1 }); }; let w = t;
    for (const l of Q4[q % 4]) { l.forEach((m, i) => ring(i === 2 ? m - .35 : m, w + i * .75, .8)); w += 3.7; } if (q % 4 === 0) { const n = (Math.round(q / 4) % 12) || 12; for (let i = 0; i < n; i++) ring(40, w + .6 + i * 2.1, 1.3); }
  }
}
if (RADIO[CITY]) { RADIO[CITY].forEach(([zh, en, bpm], i) => Object.assign(STATIONS[i], { zh, en, bpm })); Sound.prototype.play2 = CITY === 'seoul' ? trot : record; }

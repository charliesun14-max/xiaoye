// What's between you and the sound. An alley answers back, a temple hangs on to it, a shop leaks its radio through the door.
// And the small noises: rain that's made of drops, a gutter that goes on after it stops, feet in a puddle, somebody coughing across the street, your own breath when you've run.
//   new Air({ snd, voices, inner, crowd, env, cam, foot, lookOf }).step(dt, { me, playing, talk, foot, car })
import { clamp, damp } from './core.js';
import { Sound } from './audio.js';
import { CITY } from './where.js';
import { solidsNear, kerbAt } from './plan.js';
import { RATE, sounds, speak } from './speech.js';
import { voiceOf } from './voices.js';
import { talker } from './talking.js';
import { RoomTone, kindOf } from './roomtone.js';

const { PI, sin, cos, hypot: hyp, random, max, min, abs } = Math, rnd = (a, b) => a + random() * (b - a), pick = l => l[random() * l.length | 0], COLD = CITY !== 'taipei';
// ================= the place you're standing in =================
/** len: how long it hangs on. early: [when, how strong] the first walls to answer. dull: how fast the top goes. wet: how much of it you hear. foot: how much your own noises get */
const SPACE = {
  open: { len: 1.5, early: [[.19, .3], [.31, .2], [.47, .12]], tail: .05, dull: 5, wet: .4, foot: .035 }, street: { len: 1.25, early: [[.034, .5], [.057, .42], [.092, .36], [.131, .26], [.21, .18]], tail: .16, dull: 4, wet: .75, foot: .1 }, alley: { len: .8, early: [[.009, .8], [.017, .7], [.026, .62], [.036, .5], [.047, .42], [.061, .34], [.078, .26]], tail: .4, dull: 5, wet: 1, foot: .3 },
  small: { len: .32, early: [[.005, .7], [.011, .5], [.017, .36]], tail: .5, dull: 9, wet: .7, foot: .16 }, tile: { len: .85, early: [[.006, .8], [.012, .7], [.019, .6], [.03, .45]], tail: .8, dull: 2.4, wet: .95, foot: .3 }, room: { len: .55, early: [[.008, .6], [.016, .5], [.026, .38], [.04, .26]], tail: .55, dull: 6, wet: .8, foot: .2 }, hall: { len: 2.7, early: [[.021, .5], [.037, .45], [.061, .4], [.098, .3]], tail: .7, dull: 2.6, wet: 1.1, foot: .34 }, stairs: { len: 1.7, early: [[.007, .8], [.015, .7], [.024, .6], [.038, .5], [.055, .4]], tail: .9, dull: 2.2, wet: 1.15, foot: .5 }, soft: { len: .22, early: [[.006, .4]], tail: .3, dull: 14, wet: .5, foot: .06 },
};
const HALL = /^(temple|station|platform|mall|lobby|term|theater|cinema|museum|arena|gym|pool|market|hallof|bank)|^s_(atrium|dome|ball|theater|chapel|term|plaza|aqua|engine)/, TILE = /^(kitchen|noodle|hotpot|breakfast|bath|wash|laundry|hospital|clinic|dentist|sushi|fishmkt|cookery|wonton|cnnoodle|butcher|pool|icecream)|toilet|galley/, SOFT = /^(ktv|cloth|hotel|capsule|suite|cabin|massage|radio|studio|book|tarot|home)/, STAIR = /^(stair|roofdoor|garage|parking|tunnel|warehouse|server)/;
/** which kind of space a room is: its size settles it, unless it's a place everybody knows the sound of */
export const spaceOf = R => { const k = R.key || '', v = (R.w || 6) * (R.D || 6) * (R.H || 3); return STAIR.test(k) ? 'stairs' : HALL.test(k) || v > 900 ? 'hall' : TILE.test(k) ? 'tile' : SOFT.test(k) && v < 420 ? 'soft' : v < 70 ? 'small' : 'room'; };
/** what comes back when somebody claps once */
export function answer(k, sr, ch) {
  const S = SPACE[k], n = Math.round(S.len * sr), d = new Float32Array(n); for (const [t, a] of S.early) { const i = Math.round((t * (ch ? 1.07 : .96) + (ch ? .0011 : 0)) * sr), w = Math.max(2, Math.round(sr * .0007 * (1 + S.dull * .2))); for (let j = 0; j < w && i + j < n; j++) d[i + j] += a * (ch ? -1 : 1) * (1 - j / w) * (j % 2 ? .6 : 1); }
  let y = 0; const t0 = S.early[0][0] * sr; for (let i = 0; i < n; i++) { const u = i / n, x = i < t0 ? 0 : (random() * 2 - 1) * S.tail * Math.exp(-6.2 * u) * min(1, (i - t0) / (sr * .02)); y += (x - y) * clamp(Math.exp(-S.dull * u * .7) * .85, .06, 1); d[i] += y * .5; } return d;
}
/** outdoors: how many walls, and how close. walls(x, z) is true inside something tall */
export function outdoors(x, z) { let n = 0, near = 0; for (let k = 0; k < 8; k++) { const a = k * PI / 4; for (const r of [2, 4, 7, 11, 16]) { const X = x + sin(a) * r, Z = z + cos(a) * r; if (solidsNear(X, Z).some(s => s.h > 3.4 && !(s.lo > 3) && s.x0 < X && s.x1 > X && s.z0 < Z && s.z1 > Z)) { n++; if (r < 5) near++; break; } } } return near > 3 || near > 2 && n > 5 ? 'alley' : n > 1 ? 'street' : 'open'; }

// ================= a crowd, a shower of rain =================
const WALLA = ['No, no, I told her yesterday, she wasn\'t even listening.', 'So he says to me, where\'s the car, and I said, what car?', 'Two more here, please, and the bill when you\'ve got a minute.', 'It\'s not the money, it\'s the way he asked for it.', 'You should\'ve seen it, it went right over the wall.', 'Are you coming on Sunday or not? My mother wants to know.', 'I\'ve been standing here for half an hour.', 'That\'s what I said! That\'s exactly what I said!'];
const PEOPLE = [['crowd a', { hair: '#17141a' }], ['crowd b', { hair: '#17141a', long: 1 }], ['crowd c', { hair: '#8d8784' }], ['crowd d', { hair: '#6a3a28', long: 1, perm: 1 }]];
/** six seconds of a full room. Four people saying two things each, and every one of them is heard three times over from different chairs */
export function walla(told) {
  const sr = 16000, N = sr * 6, A = new Float32Array(N), B = new Float32Array(N); PEOPLE.forEach(([n, look], i) => { const v = voiceOf('', look, n), d = []; if (told) { for (const { d: o, sr: r } of told[i]) { for (let j = 0; j < o.length; j += r / sr) d.push(o[j | 0]); for (let j = 0; j < sr * .25; j++) d.push(0); } } else for (const l of [WALLA[i * 2], WALLA[i * 2 + 1]]) for (const p of sounds(l)) { const o = speak(v, p).d; for (let j = 0; j < o.length; j += RATE / sr) d.push(o[j | 0]); for (let j = 0; j < p.gap * sr; j++) d.push(0); } [[0, 1, .2 + i * .2], [2.1 + i * .37, .62, .9 - i * .22], [4.2 - i * .5, .42, .5 + (i % 2 ? .4 : -.4)]].forEach(([w, g, p]) => { const o = w * sr | 0, L = g * cos(p * 1.57), R = g * sin(p * 1.57); let y = 0; const c = .25 + g * .7; for (let j = 0; j < d.length; j++) { y += (d[j] - y) * c; const k = (o + j) % N; A[k] += y * L; B[k] += y * R; } }); });
  let m = 1e-6; for (let i = 0; i < N; i++) m = max(m, abs(A[i]), abs(B[i])); for (let i = 0; i < N; i++) { A[i] *= .85 / m; B[i] *= .85 / m; } return [A, B];
}
Sound.voices = walla;
/** and once the talker's there, the same room with real words in it */
if (!talker.off) talker.then.push(() => { const J = PEOPLE.map(([n, look], i) => [WALLA[i * 2], WALLA[i * 2 + 1]].map(l => talker.ask(l, voiceOf('', look, n), {}, 9))); let left = 8; for (const j of J.flat()) j.done = () => { if (--left) return; const T = J.map(a => a.map(q => q.r).filter(Boolean)); if (T.every(a => a.length)) { Sound.talk = walla(T); Sound.fresh = 1; } }; });
const LSR = 22050;
/** drops. n a second, from how high to how low they ring, how long each one lasts, and how unequal they are */
export function drops(T, n, lo, hi, ms, pow, plink = 0) {
  const N = T * LSR | 0, D = [new Float32Array(N), new Float32Array(N)]; let m = 1e-6; for (let i = 0; i < n * T; i++) { const at = random() * N | 0, f = lo * (hi / lo) ** random(), a = random() ** pow, L = ms / 1000 * LSR * rnd(.6, 1.5) | 0, p = random(), up = random() < plink ? rnd(1.2, 2.2) : 0, gl = cos(p * 1.57) * a, gr = sin(p * 1.57) * a, ph0 = random() * 6; let ph = ph0, ns = 0; const len = up ? L * 3 : L; for (let j = 0; j < len; j++) { const u = j / len, e = (1 - u) ** (up ? 2.4 : 3) * min(1, j / 6); ph += 2 * PI * f * (up ? 1 + u * up * .5 : 1 - u * .2) / LSR; ns += (random() * 2 - 1 - ns) * .5; const x = (up ? sin(ph) : sin(ph) * .45 + ns * .75) * e, k = (at + j) % N; D[0][k] += x * gl; D[1][k] += x * gr; } }
  for (const d of D) for (const x of d) m = max(m, abs(x)); for (const d of D) for (let i = 0; i < N; i++) d[i] = Math.tanh(d[i] / m * 2.2) * .6; return D;
}

// ================= in the game =================
/** what people do when they think nobody's listening. w: how often, on: when */
const FOLK = [['cough', 3], ['throat', 1.6], ['sniff', 1.4, e => COLD || e.rain > .2], ['sneeze', .7], ['laugh', 2.6, e => e.pair], ['giggle', 1.8, e => e.pair && e.young], ['hum', 1.4, e => !e.pair], ['yawn', 1.2, e => e.hour > 23.5], ['sigh', 1, e => !e.pair], ['ring', 1.5], ['keys', .8]];
export class Air {
  constructor(o) { Object.assign(this, o); this.k = null; this.t = 0; this.ft = 4; this.pt = 6; this.run = 0; this.puff = 0; this.wet = 0; this.side = 0; this.L = {}; const s = this.snd, was = s.step.bind(s); s.step = k => { was(k); this.under(k); }; }
  /** two rooms at a time: the one you're in, and the one you've just left */
  wire() {
    const s = this.snd, c = s.c; if (this.two || !c.createConvolver) return !!this.two; this.ir = {}; this.pre = c.createGain(); s.rev.disconnect(); s.rev.connect(this.pre); this.two = [0, 1].map(() => { const v = c.createConvolver(), g = c.createGain(); g.gain.value = 0; this.pre.connect(v); v.connect(g); g.connect(s.master); return { v, g }; }); this.i = 0; this.fs = c.createGain(); this.fs.gain.value = 0; s.sfx.connect(this.fs); this.fs.connect(this.pre);
    // the shop on the other side of the door
    this.lf = c.createBiquadFilter(); this.lf.type = 'lowpass'; this.lf.frequency.value = 800; this.lg = c.createGain(); this.lg.gain.value = 0; this.lp = c.createStereoPanner?.(); this.lf.connect(this.lg); if (this.lp) { this.lg.connect(this.lp); this.lp.connect(s.amb); } else this.lg.connect(s.amb); const thru = this.thru = Object.create(s); thru.sfx = thru.amb = this.lf; thru.pn = () => this.lf; this.leak = new RoomTone(thru);
    { const o = c.createOscillator(), b = c.createBiquadFilter(), g = this.ng = c.createGain(); o.type = 'sawtooth'; o.frequency.value = CITY === 'shanghai' ? 100 : 120; b.type = 'bandpass'; b.frequency.value = 1900; b.Q.value = .7; g.gain.value = 0; o.connect(b); b.connect(g); g.connect(s.amb); o.start(0); } return true;
  }
  buf(d, sr) { const c = this.snd.c, b = c.createBuffer(d.length, d[0].length, sr); d.forEach((x, i) => b.copyToChannel ? b.copyToChannel(x, i) : b.getChannelData(i).set(x)); return b; }
  space(k) { if (k === this.k) return; const s = this.snd, c = s.c, t = c.currentTime, a = this.two[this.i], b = this.two[this.i ^= 1]; if (this.busy > t) { this.i ^= 1; return; } this.busy = t + .7; this.k = k; b.v.buffer = this.ir[k] ||= this.buf([answer(k, c.sampleRate, 0), answer(k, c.sampleRate, 1)], c.sampleRate); a.g.gain.setTargetAtTime(0, t, .12); b.g.gain.setTargetAtTime(SPACE[k].wet, t + .02, .12); this.fs.gain.setTargetAtTime(SPACE[k].foot, t, .2); }
  /** a loop of rain. Made the first time it's needed */
  loop(n) { const s = this.snd, c = s.c, q = this.L[n]; if (q) return q; const [f, type, at] = { drop: [() => drops(4, 420, 1500, 6500, 5, 3.2), 'highpass', 900], puddle: [() => drops(5, 34, 700, 2300, 16, 2, .8), 'highpass', 400], roof: [() => drops(4, 230, 260, 1100, 13, 2.4), 'lowpass', 1700], gutter: [() => drops(5, 60, 420, 1500, 26, 1.3, .7), 'lowpass', 2400] }[n], o = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); o.buffer = this.buf(f(), LSR); o.loop = true; b.type = type; b.frequency.value = at; g.gain.value = 0; o.connect(b); b.connect(g); g.connect(s.amb); o.start(0, random() * 3); return this.L[n] = { o, b, g: g.gain }; }
  /** one more thing under your shoe */
  under(k) {
    const s = this.snd; if (!s.ok || !this.f) return; const t = s.c.currentTime, f = this.f, R = f.room, to = s.pn(this.side = this.side > 0 ? -.14 : .14, s.sfx), v = rnd(.7, 1.1) * (abs(f.v || 0) > 3.4 ? 1.35 : 1); if (!R || R.street || R.open) { const w = this.env.wet ?? 0; if (w > .5) { s.noise(t, .1, .075 * w * v, 'bandpass', rnd(2100, 3200), .7, to); s.noise(t + .03, .16, .035 * w * v, 'highpass', 4200, .5, to); if (random() < w * .3) { const o = s.osc('sine', rnd(500, 800), t + .05, .03, .025 * v, to, { d: .05, r: .03 }); o?.frequency?.exponentialRampToValueAtTime?.(1500, t + .1); } } else s.noise(t + .02, .05, .03 * v, 'highpass', 5200, .6, to); return; }
    const q = this.k; if (/^(home|temple|teahouse|tea|dance|yoga|stage|music|cabin|book|theater|s_)/.test(R.key)) { s.osc('triangle', rnd(150, 190), t, .03, .13 * v, to, { d: .06, r: .04 }); if (random() < .07) { const o = s.osc('sawtooth', rnd(210, 330), t + .06, .16, .012, to, { a: .03, d: .1, r: .06, cut: 1500, q: 6 }); o?.frequency?.linearRampToValueAtTime?.(rnd(240, 380), t + .2); } } else if (q === 'stairs') { s.osc('triangle', 96, t, .04, .16 * v, to, { d: .08 }); s.osc('sine', rnd(620, 700), t, .02, .02 * v, to, { d: .2, r: .12 }); } else if (q !== 'soft') s.noise(t, .02, .1 * v, 'bandpass', rnd(2500, 3300), 2, to);
  }
  // ---- people
  folk(e) {
    const V = this.voices, C = this.crowd, c = this.cam.position; if (!C || V.main || V.on.length > 2) return 0; const l = C.p.filter(p => { if (!p.vis || p.kn || p.jog || p.spk > C.clk) return 0; const d = hyp(p.x - c.x, p.z - c.z); return d > 2.2 && d < 12; }); if (!l.length) return 0; const p = pick(l), E = { ...e, pair: !!(p.mate || p.lead), young: [2, 4, 8].includes(p.k) }; let w = 0; const L = FOLK.filter(q => q[0] !== this.last && (!q[2] || q[2](E))); for (const q of L) w += q[1]; let r = random() * w, k = L[0][0]; for (const q of L) if ((r -= q[1]) < 0) { k = q[0]; break; } this.last = k; const at = () => [p.x, 1.5, p.z];
    if (k === 'ring' || k === 'keys') { const s = this.snd, t = s.c.currentTime + .02, d = hyp(p.x - c.x, p.z - c.z), m = this.cam.matrixWorld.elements, to = s.pn(clamp(((p.x - c.x) * m[0] + (p.z - c.z) * m[2]) / (d || 1), -.9, .9), s.sfx), v = 1 / (1 + d * .3); if (k === 'keys') { for (let i = 0; i < 6; i++) s.osc('sine', rnd(3600, 6200), t + i * rnd(.03, .08), .012, .05 * v, to, { d: .05, r: .04 }); return 1; } const T = pick([[76, 79, 84, 79], [88, 86, 78, 80, 85, 83, 74, 76], [72, 72, 79, 79]]), g = rnd(.09, .16); for (let n = 0; n < 2; n++) T.forEach((q, i) => s.osc('square', 440 * 2 ** ((q - 69) / 12), t + n * (T.length * g + .5) + i * g, g * .7, .035 * v, to, { d: .1, s: .5, r: .02, cut: 3200 })); p.spa = 'call'; p.spk = C.clk + 4; return 1; }
    const v = voiceOf('', this.lookOf?.(p), 'c' + C.p.indexOf(p)), u = V.cry(k, at, v, k === 'hum' ? .5 : .8); if (u) u.c = p; return u ? 1 : 0;
  }
  /** a car you can't see, streets away */
  pass() { const s = this.snd, c = s.c, t = c.currentTime, T = rnd(3, 6), g = s.G(0, s.amb), p = c.createStereoPanner?.(), d = random() < .5 ? 1 : -1; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(rnd(.03, .07), t + T * .5); g.gain.linearRampToValueAtTime(.0001, t + T); if (p) { p.pan.setValueAtTime(-.8 * d, t); p.pan.linearRampToValueAtTime(.8 * d, t + T); p.connect(g); } const n = c.createBufferSource(), b = c.createBiquadFilter(); n.buffer = s.nb; n.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(420, t); b.frequency.linearRampToValueAtTime(700 + (this.env.wet || 0) * 900, t + T * .5); b.frequency.linearRampToValueAtTime(360, t + T); b.Q.value = .6; n.connect(b); b.connect(p || g); n.start(t, random()); n.stop(t + T); setTimeout(() => { g.disconnect(); p?.disconnect(); }, T * 1000 + 400); }
  step(dt, { me, playing, foot, car = 0 }) {
    const s = this.snd; if (!s.ok || s.c.state !== 'running' || !this.wire()) return; const c = s.c, t = c.currentTime, f = this.f = this.foot, R = foot ? f.room : null, inn = R && !R.street && !R.open, e = this.env, rain = e.rain || 0, V = this.voices; this.t += dt; s.duck = damp(s.duck || 0, V.main?.live && playing ? 1 : 0, V.main ? 6 : 1.6, dt);
    if ((this.st = (this.st || 0) - dt) < 0) { this.st = .35; this.space(car && !foot ? 'small' : inn ? spaceOf(R) : outdoors(me.x, me.z)); this.doors(me, inn); }
    // rain
    const set = (n, v) => { const q = this.L[n]; if (v > .002 || q) this.loop(n).g.setTargetAtTime(v, t, .4); }, out = !inn, box = car && !foot; this.wet = max(rain, (this.wet || 0) - dt / 90); const wall = this.k === 'alley' || this.k === 'street'; set('drop', out ? rain * (box ? .05 : .3) : rain * .035); set('puddle', out && !box ? max(rain * .16, (e.wet > .7 ? 1 : 0) * this.wet * .03) : 0); set('roof', box ? rain * .55 : out && wall ? rain * .2 : inn ? rain * (R.up ? .16 : .06) : 0); set('gutter', out && !box && wall ? min(.2, this.wet * .22) : 0);
    this.leakStep(dt, inn); if (!playing) return;
    if (out && foot && (this.ft -= dt) < 0) this.ft = this.folk({ rain, hour: e.hour }) ? rnd(5, 13) : 1.5; if (out && (this.pt -= dt) < 0) { this.pt = rnd(5, 14); this.pass(); }
    // you, out of breath
    const v = foot ? abs(f.v || 0) : 0; this.run = clamp(this.run + (v > 4.6 ? dt : -dt * 1.5), 0, 16); if (this.run > 6 && (this.puff -= dt) < 0 && !V.main) { this.puff = v > 4.6 ? .62 : .9; V.wire(); if (V.vol > .01 && V.on.length < 4) V.crying(voiceOf('You'), 'pant', null, clamp((this.run - 5) / 9, 0, 1) * .34); }
  }
  /** the nearest door with something going on behind it */
  doors(me, inn) { let b = null, bd = 8; if (!inn) for (const R of this.inner.live) { if (R.street || R.open || abs((R.fy || 0) - (me.y || 0)) > 1.6 || !R.built || !kindOf(R.key)) continue; const p = this.inner.world(R, (R.w || 4) / 2, .3), d = hyp(p[0] - me.x, p[1] - me.z); if (d < bd) { bd = d; b = R; this.dp = p; } } if (b !== this.dr) this.dr = b; this.dd = bd; }
  leakStep(dt, inn) { const c = this.cam, t = this.snd.c.currentTime, R = this.dr, v = R && !inn ? (1 - this.dd / 8) ** 1.3 : 0; this.lg.gain.setTargetAtTime(v * .95, t, .2); this.lf.frequency.setTargetAtTime(420 + 1100 * v * v, t, .2); this.ng.gain.setTargetAtTime(v > .5 && this.env.hour > 18 ? .006 * (v - .5) * (1 + sin(this.t * 7) * sin(this.t * 3.1) * .4) : 0, t, .1); if (R && this.lp) { const e = c.matrixWorld.elements, dx = this.dp[0] - c.position.x, dz = this.dp[1] - c.position.z; this.lp.pan.setTargetAtTime(clamp((dx * e[0] + dz * e[2]) / (hyp(dx, dz) + .5), -.9, .9), t, .15); } this.leak.step(dt, v > .02 ? R : null, false, () => 0); }
}

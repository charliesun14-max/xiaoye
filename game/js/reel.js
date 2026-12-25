// How a film is made and shown. A film is a list of shots; each shot draws itself on a canvas from the time, says its lines at the bottom, and makes its sounds.
//   film({ id, zh, en, kind, by, poster(g, w, h), shots: [shot(sec, draw, { say, fx, glow, fi, fo })], score(m, at) })
//   new Reel({ w, h, snd, voices }) .load(f) .step(dt) .t .over     draws onto .cv
// The films themselves are in films_a.js, films_b.js and films_c.js. theater.js puts them on the screens.
import { rng } from './core.js';
import { FONT } from './paint.js';
import { voiceOf } from './voices.js';

export const W = 1024, H = 436, PI = Math.PI, TAU = PI * 2;
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** up at a, down again at b, with soft edges */
export const hump = (a, b, x, e = .5) => ss(a, a + e, x) * (1 - ss(b - e, b, x));
const F = (k, px) => FONT[k].replace('{}', px) + ', "Helvetica Neue", Arial, sans-serif';
export const words = (g, s, x, y, px, c = '#fff', k = 'sans', al = 'center') => { g.font = F(k, px); g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
export const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const disc = (g, x, y, r, c, sy = 1) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(.01, r), Math.max(.01, r * sy), 0, 0, TAU); g.fill(); };
export const poly = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
/** a soft closed shape through points */
export const blob = (g, P, c) => { const n = P.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.beginPath(); let q = m(P[n - 1], P[0]); g.moveTo(q[0], q[1]); for (let i = 0; i < n; i++) { q = m(P[i], P[(i + 1) % n]); g.quadraticCurveTo(P[i][0], P[i][1], q[0], q[1]); } g.closePath(); if (c) { g.fillStyle = c; g.fill(); } };
export const line = (g, P, w, c, cap = 'round') => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
export const sky = (g, S, y0 = 0, y1 = H, x0 = 0, x1 = W) => { const q = g.createLinearGradient(0, y0, 0, y1); S.forEach((s, i) => Array.isArray(s) ? q.addColorStop(s[0], s[1]) : q.addColorStop(i / (S.length - 1), s)); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, y1 - y0); };
/** light: a glow with nothing at its edge */
export const glow = (g, x, y, r, c, a = 1, mode = 'lighter') => { if (a <= 0 || r <= 0) return; const q = g.createRadialGradient(x, y, 0, x, y, r), [R, G, B] = hex(c); q.addColorStop(0, `rgba(${R},${G},${B},${a})`); q.addColorStop(.35, `rgba(${R},${G},${B},${a * .42})`); q.addColorStop(1, `rgba(${R},${G},${B},0)`); g.save(); g.globalCompositeOperation = mode; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
export const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export const tone = (a, b, k) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(mix(v, q[i], cl(k))).toString(16).padStart(2, '0')).join(''); };
export const at = (g, x, y, s, a, f, sx = 1) => { g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(s * sx, s); f(g); g.restore(); };
export const fade = (g, a, c = '#000') => { if (a <= 0) return; g.save(); g.globalAlpha = cl(a); box(g, 0, 0, W, H, c); g.restore(); };
/** things drawn once and kept as long as the film is on */
const kept = new Map();
export const keep = (k, w, h, draw) => { let c = kept.get(k); if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); kept.set(k, c); } return c; };
export const forget = () => { for (const [k, c] of kept) if (k[0] !== '_') { c.width = c.height = 1; kept.delete(k); } };
/** the same layer out of focus */
export const soft = (k, c, n = 7) => keep(k + '~', Math.ceil(c.width / n), Math.ceil(c.height / n), (g, w, h) => { g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); });
export const panSoft = (g, c, x, y, w, h) => { let q = -(((x % w) + w) % w); for (; q < W; q += w) g.drawImage(c, q, y, w + 1, h); };
/** a strip that goes by, over and over */
export const pan = (g, c, x, y = 0, w = c.width) => { let q = -(((x % w) + w) % w); for (; q < W; q += w) g.drawImage(c, q | 0, y); };
const NOISE = () => keep('_n', 256, 256, (g, w, h) => { const d = g.createImageData(w, h), r = rng(3); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); });
export const grain = (g, a, big = 2) => { const c = NOISE(), s = 256 * big, x0 = -Math.random() * s, y0 = -Math.random() * s; g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'overlay'; for (let x = x0; x < W; x += s) for (let y = y0; y < H; y += s) g.drawImage(c, x, y, s, s); g.restore(); };
export const vig = (g, a = .6) => { const c = keep('_v', 256, 109, (q, w, h) => { const d = q.createRadialGradient(w / 2, h / 2, h * .35, w / 2, h / 2, w * .62); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, '#000'); q.fillStyle = d; q.fillRect(0, 0, w, h); }); g.save(); g.globalAlpha = a; g.drawImage(c, 0, 0, W, H); g.restore(); };
export const rain = (g, t, n, c, a, sl = .18, L = 34, sp = 900) => { g.save(); g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < n; i++) { const z = .55 + (i * 37 % 100) / 180, x = (i * 197.3 + t * sl * sp * z) % (W + 80) - 40, y = (i * 113.7 + t * sp * z) % (H + 60) - 40; g.moveTo(x, y); g.lineTo(x + L * sl * z, y + L * z); } g.stroke(); g.restore(); };
/** the picture above y, turned over and broken up by the water */
export const mirror = (g, y, t, { a = .5, h = H - y, amp = 5, sq = .9, dark = '#000', da = .4 } = {}) => { g.save(); for (let i = 0; i < h; i += 3) { const sy = y - i / sq - 3; if (sy < 0) break; const k = i / h, dx = Math.sin(i * .21 + t * 2.1) * amp * (.3 + k * 1.6) + Math.sin(i * .07 - t * 1.3) * amp * k; g.globalAlpha = a * (1 - k * .45); g.drawImage(g.canvas, 0, sy * g.canvas.height / H, g.canvas.width, 3 * g.canvas.height / H, dx, y + i, W, 3.4); } g.globalAlpha = da; box(g, 0, y, W, h, dark); g.restore(); };

// ================= people, from the side =================
/** legs and arms: angles from hanging straight down, forward is plus. [thigh, shin, thigh, shin, upper arm, lower arm, upper arm, lower arm, lean, head] */
export const POSE = { stand: [.04, .0, -.05, -.06, .06, .16, -.08, .04, 0, 0], guard: [.55, .1, -.45, -.75, .9, 2.2, .5, 1.9, .06, 0], punch: [.75, .15, -.6, -.75, 1.6, 1.62, .1, 1.8, .24, .05], jab: [.6, .1, -.5, -.7, .4, 1.9, 1.58, 1.6, .14, .02], kick: [1.72, 1.62, -.12, -.2, -.6, .3, .7, 1.7, -.42, .2], high: [2.35, 2.3, -.1, -.14, -.8, .1, .5, 1.6, -.62, .3], crane: [1.5, -.15, .02, .0, 2.4, 2.9, -2.4, -2.9, -.04, .02], low: [1.2, .0, -.9, -1.7, .7, 1.7, -.6, .2, .3, -.1], fly: [1.0, .5, .7, .2, -1.2, -1.6, -1.5, -1.9, -.9, -.4], down: [1.4, 1.5, 1.45, 1.55, 1.2, 1.5, 1.3, 1.6, -1.45, -.1], jump: [1.3, -.2, .5, -.9, 1.9, 2.4, -.8, -.3, .12, 0], sit: [1.5, .02, 1.42, -.04, .35, 1.2, .3, 1.1, .02, 0], bow: [.05, 0, -.04, -.04, .5, 1.5, .5, 1.5, .85, .25], sweep: [.35, .05, -.3, -.45, .75, 1.0, .35, .8, .22, .16], stomp: [1.35, .2, -.1, -.15, .5, 1.4, -.5, .4, -.08, 0], hug: [.04, 0, -.04, -.04, 1.1, 1.8, 1.0, 1.7, .06, .1], reach: [.2, .06, -.2, -.24, 1.35, 1.5, -.1, .1, .06, 0] };
const named = p => typeof p === 'string' ? POSE[p] : p;
export const blend = (a, b, k) => (b = named(b), named(a)).map((v, i) => mix(v, b[i], k));
export const walk = (p, k = 1) => { const L = q => { const th = .44 * Math.sin(q) * k, kn = (.07 + .72 * Math.max(0, Math.cos(q)) ** 1.4) * k; return [th, th - kn]; }, a = L(p), b = L(p + PI); return [...a, ...b, -.38 * Math.sin(p) * k + .04, -.38 * Math.sin(p) * k + .3, .38 * Math.sin(p) * k + .04, .38 * Math.sin(p) * k + .3, .04 * k, 0]; };
export const run = p => { const L = q => { const th = .86 * Math.sin(q) + .22, kn = .25 + 1.3 * Math.max(0, Math.cos(q)) ** 1.2; return [th, th - kn]; }; return [...L(p), ...L(p + PI), -.9 * Math.sin(p), -.9 * Math.sin(p) + 1.35, .9 * Math.sin(p), .9 * Math.sin(p) + 1.35, .24, 0]; };
/** one pose after the other. K: [[time, pose, how fast it gets there]] */
export const moves = (K, t) => { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const b = K[i], a = K[Math.max(0, i - 1)], k = i ? ss(b[0], b[0] + (b[2] || .16), t) : 1; return blend(P(a[1], t), P(b[1], t), k); };
const P = (p, t) => typeof p === 'function' ? p(t) : typeof p === 'string' ? POSE[p] : p;
/** somebody x, y at the feet, s tall. d: which way. K: colors and what they've got on. Gives back where the hands, the head and the hips are */
export const fig = (g, x, y, s, p, K = {}, d = 1) => {
  if (typeof p === 'string') p = POSE[p];
  const Q = { top: '#222', leg: K.top || '#222', skin: K.top || '#222', hair: K.top || '#222', shoe: K.leg || K.top || '#222', far: .78, ...K }, N = K.fat || 1, sh = (c, k) => Q.flat ? c : tone('#000000', c, k), dn = (a, l) => [Math.sin(a) * l, Math.cos(a) * l], add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const leg = i => { const a = dn(p[i], .245), b = add(a, dn(p[i + 1], .245)); return [a, b]; }, A = leg(0), B = leg(2), drop = K.float ? 0 : Math.max(A[1][1], B[1][1]) + .018, hip = [0, -(K.float ? K.float : drop)], up = -p[8], ne = [hip[0] - Math.sin(up) * .3, hip[1] - Math.cos(up) * .3], sho = [hip[0] - Math.sin(up) * .275, hip[1] - Math.cos(up) * .275], hd = [ne[0] + Math.sin(p[8] + p[9]) * .095, ne[1] - Math.cos(p[8] + p[9]) * .095];
  g.save(); g.translate(x, y); g.scale(s * d, s); if (K.spin) { g.translate(hip[0], hip[1]); g.rotate(K.spin); g.translate(-hip[0], -hip[1]); }
  const limb = (o, i, c, w0, w1, end) => { const a = add(o, dn(p[i], end ? .245 : .15)), b = add(a, dn(p[i + 1], end ? .245 : .145)); line(g, [o, a], w0, c); line(g, [a, b], w1, c); return [a, b]; };
  const foot = (q, a, c) => line(g, [q, [q[0] + Math.cos(a) * .052, q[1] - Math.sin(a) * .052 + .004]], .036, c);
  if (K.back) K.back(g, sho, hip, hd);
  const fa = limb(sho, 6, sh(Q.sleeve || Q.top, Q.far), .052 * N, .042); disc(g, fa[1][0], fa[1][1], .021, sh(Q.skin, Q.far));
  const l2 = limb(hip, 2, sh(Q.leg, Q.far), .078 * N, .056, 1); foot(l2[1], p[3] * .5, sh(Q.shoe, Q.far)); const l1 = limb(hip, 0, Q.leg, .08 * N, .058, 1); foot(l1[1], p[1] * .5, Q.shoe);
  // body
  const ux = Math.cos(up), uy = -Math.sin(up), w1 = .062 * N, w0 = .052 * N * (K.hips || 1); blob(g, [[sho[0] + ux * w1, sho[1] + uy * w1], [ne[0] + ux * .03, ne[1] + uy * .03 + .005], [ne[0] - ux * .03, ne[1] - uy * .03 + .005], [sho[0] - ux * w1, sho[1] - uy * w1], [hip[0] - ux * w0 - .004, hip[1] - uy * w0], [hip[0] - ux * w0, hip[1] + .035], [hip[0] + ux * w0, hip[1] + .035], [hip[0] + ux * w0 + (N - 1) * .06, hip[1] + uy * w0 - .05]], Q.top); poly(g, [[sho[0] + ux * w1 * .8, sho[1] + uy * w1], [sho[0] - ux * w1 * .8, sho[1] - uy * w1], [hip[0] - ux * w0 * .9, hip[1]], [hip[0] + ux * w0 * .9, hip[1]]], Q.top);
  if (K.coat) { const m0 = add(hip, [Math.max(A[0][0], B[0][0]) * K.coat + .05, .245 * K.coat]), m1 = add(hip, [Math.min(A[0][0], B[0][0]) * K.coat - .055, .245 * K.coat]); poly(g, [[hip[0] + w0 + .004, hip[1] - .07], [m0[0] + .012, m0[1]], [m1[0] - .012, m1[1]], [hip[0] - w0 - .006, hip[1] - .07]], Q.top); }
  // head
  line(g, [ne, hd], .04, Q.skin); g.save(); g.translate(hd[0], hd[1]); g.rotate(p[8] * .5 + p[9]); if (K.bald !== 1) { disc(g, -.014, -.012, .064, Q.hair, 1.02); if (K.long) blob(g, [[-.02, -.07], [-.075, -.03], [-.09, .08 + (K.long === 2 ? .1 : 0)], [-.055, .13 + (K.long === 2 ? .12 : 0)], [-.02, .06]], Q.hair); if (K.bun) disc(g, -.07, -.045, .03, Q.hair); if (K.tail) blob(g, [[-.05, -.04], [-.12, -.03 + K.tail * .02], [-.19, .06 + K.tail * .05], [-.15, .05], [-.06, .0]], Q.hair); }
  blob(g, [[.0, -.05], [.045, -.046], [.052, -.01], [.064, .008], [.052, .024], [.046, .05], [.02, .062], [-.02, .045], [-.03, .0]], Q.skin); if (K.beard) blob(g, [[.05, .024], [.055, .06], [.02, .11 * K.beard], [-.03, .05], [-.03, .01]], Q.hair); if (K.hat) K.hat(g); g.restore();
  if (K.front) K.front(g, sho, hip, hd);
  const na = limb(sho, 4, Q.sleeve || Q.top, .054 * N, .043); disc(g, na[1][0], na[1][1], .022, Q.skin); g.restore();
  const wd = q => [x + q[0] * s * d, y + q[1] * s]; return { hand: wd(na[1]), hand2: wd(fa[1]), elbow: wd(na[0]), head: wd(hd), hip: wd(hip), sho: wd(sho), foot: wd(l1[1]), foot2: wd(l2[1]) };
};

// ================= writing films =================
export const shot = (len, draw, o = {}) => ({ len, draw, ...o });
export const film = f => { let t = 0; f.at = []; f.say = []; f.fx = []; for (const s of f.shots) { f.at.push(t); s.t0 = t; for (const [a, b, w, who] of s.say || []) f.say.push([t + a, t + a + b, w, who]); for (const q of s.fx || []) f.fx.push([t + q[0], ...q.slice(1)]); t += s.len; } f.len = t; f.fx.sort((a, b) => a[0] - b[0]); const m = new Score(); f.score?.(m, f.at, t); f.notes = m.n.sort((a, b) => a[0] - b[0]); return f; };
const N0 = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = s => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); return m ? 12 + N0[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * m[3] : null; };
/** notes as words: 'C4 E4:2 . G4+B4:4'. Each is one beat unless it says how many; a dot is a rest */
class Score { constructor() { this.n = []; } line(inst, t, beat, s, v = .5) { for (const w of s.trim().split(/\s+/)) { const [a, l] = w.split(':'), L = (+l || 1) * beat; if (a !== '.') for (const q of a.split('+')) { const m = /^[A-G]/.test(q) ? midi(q) : q; this.n.push([t, inst, m, L, v]); } t += L; } return t; } loop(inst, t, end, beat, s, v) { let n = 0; while (t < end - .01 && n++ < 400) t = this.line(inst, t, beat, s, v); return t; } }
const hz = m => 440 * 2 ** ((m - 69) / 12);
/** what each instrument is made of. S: audio.js, t: when, m: the note, L: how long, v: how loud */
export const PLAY = {
  voice: (S, t, m, L, v, o) => { for (const [d, k] of [[0, 1], [8, .5]]) S.osc('sawtooth', hz(m), t, L * .94, v * .075 * k, o, { a: .09, d: .8, s: .85, r: .2, det: d, cut: 820, cutEnd: 1150, q: 3.2 }); S.osc('sine', hz(m), t, L * .94, v * .13, o, { a: .1, d: .8, s: .85, r: .2 }); S.osc('sine', hz(m) * 2, t + .05, L * .8, v * .03, o, { a: .15, d: .6, s: .7, r: .2, det: 5 }); },
  piano: (S, t, m, L, v, o) => S.ep(m, t, L, v * .2, o), box: (S, t, m, L, v, o) => { S.osc('sine', hz(m + 12), t, .05, v * .14, o, { a: .002, d: .5, r: .5 }); S.osc('sine', hz(m + 12) * 2.76, t, .02, v * .04, o, { a: .001, d: .1, r: .1 }); },
  sax: (S, t, m, L, v, o) => { S.osc('sawtooth', hz(m), t, L * .92, v * .1, o, { a: .06, d: .5, s: .8, r: .1, cut: 1300, cutEnd: 800, q: 1.6 }); S.osc('square', hz(m), t + .03, L * .85, v * .035, o, { a: .09, d: .5, s: .7, r: .12, det: 7, cut: 1700 }); },
  bass: (S, t, m, L, v, o) => S.osc('triangle', hz(m), t, L * .8, v * .24, o, { d: .4, s: .35, r: .06 }), pad: (S, t, m, L, v, o) => { for (const d of [-7, 7]) S.osc('sawtooth', hz(m), t, L * .95, v * .028, o, { a: .5, d: 2, s: 1, r: .6, det: d, cut: 900, cutEnd: 1500 }); }, str: (S, t, m, L, v, o) => { for (const d of [-6, 5]) S.osc('sawtooth', hz(m), t, L * .96, v * .045, o, { a: .12, d: 1, s: .9, r: .25, det: d, cut: 2200, cutEnd: 1800 }); },
  pluck: (S, t, m, L, v, o) => { S.osc('triangle', hz(m), t, .03, v * .24, o, { a: .002, d: .28, r: .3 }); S.osc('sawtooth', hz(m), t, .01, v * .06, o, { a: .001, d: .06, r: .06, cut: 3200 }); }, flute: (S, t, m, L, v, o) => { S.osc('sine', hz(m), t, L * .9, v * .16, o, { a: .07, d: .6, s: .85, r: .12 }); S.osc('triangle', hz(m) * 2, t, L * .85, v * .02, o, { a: .1, d: .5, s: .6, r: .1 }); S.noise(t, .09, v * .03, 'bandpass', hz(m) * 2, 3, o); },
  chip: (S, t, m, L, v, o) => S.osc('square', hz(m), t, L * .8, v * .06, o, { a: .002, d: .1, s: .55, r: .02 }), chipb: (S, t, m, L, v, o) => S.osc('triangle', hz(m), t, L * .85, v * .22, o, { a: .002, d: .3, s: .7, r: .02 }), low: (S, t, m, L, v, o) => { S.osc('sawtooth', hz(m), t, L, v * .1, o, { a: L * .4, d: 2, s: 1, r: .8, cut: 240, cutEnd: 420, q: 3 }); S.osc('sine', hz(m) * .5, t, L, v * .22, o, { a: L * .3, d: 2, s: 1, r: .8 }); }, thin: (S, t, m, L, v, o) => { for (const d of [0, 34]) S.osc('sine', hz(m), t, L, v * .05, o, { a: L * .5, d: 2, s: 1, r: .5, det: d }); },
  drum: (S, t, m, L, v, o) => { const q = m; if (q === 'k') S.kick(t, v * .8, o); else if (q === 's') S.snare(t, v * .4, o); else if (q === 'h') S.noise(t, .04, v * .13, 'highpass', 7500, .5, o); else if (q === 'b') S.noise(t, .3, v * .1, 'highpass', 5200, .4, o); else if (q === 't') { S.kick(t, v * .9, o, 210); S.noise(t, .05, v * .2, 'bandpass', 420, 1, o); } else if (q === 'T') { S.kick(t, v * 1.1, o, 96); S.noise(t, .16, v * .2, 'lowpass', 260, .7, o); } else if (q === 'w') S.osc('square', 880, t, .012, v * .12, o, { a: .001, d: .02, r: .03, cut: 2600 }); else if (q === 'g') { for (const [f, a] of [[196, .3], [311, .2], [523, .12], [742, .08]]) S.osc('sine', f, t, .1, v * a, o, { a: .004, d: 1.4, s: .1, r: 1.3 }); S.noise(t, .8, v * .06, 'bandpass', 2400, .6, o); } else if (q === 'n') S.noise(t, L, v * .2, 'bandpass', 1400, .4, o); },
};

export class Reel {
  constructor(o) { this.o = o; const c = this.cv = document.createElement('canvas'); c.width = o.w || W; c.height = o.h || H; this.g = c.getContext('2d', { alpha: false }); this.f = null; this.t = 0; this.v = 1; this.n = 0; this.tick = 0; this.i = -1; this.glow = '#000000'; }
  load(f, t = 0) { if (this.f && this.f !== f) forget(); this.f = f; this.seek(t); }
  seek(t) { this.t = t; this.n = this.f.notes.findIndex(q => q[0] >= t); if (this.n < 0) this.n = 1e9; this.k = this.f.fx.findIndex(q => q[0] >= t); if (this.k < 0) this.k = 1e9; this.sub = null; this.said = null; this.dirty = 1; }
  get over() { return !this.f || this.t >= this.f.len; }
  /** the film's own way out of the loudspeakers, so that it can be turned down */
  bus() { const S = this.o.snd; if (!S?.ok) return null; if (!this.b) { this.b = S.c.createGain(); this.b.gain.value = 0; this.b.connect(S.sfx); } this.b.gain.setTargetAtTime(this.v, S.c.currentTime, .15); return this.b; }
  /** fps: how many pictures a second. heard: with the sound on */
  step(dt, { fps = 24, heard = true, subs = true } = {}) {
    const f = this.f; if (!f || this.over) return 0; const was = this.t; this.t = Math.min(f.len, this.t + dt); const S = this.o.snd, b = heard && this.bus();
    if (b && S.c.state === 'running') { const c = S.c.currentTime; for (; this.n < f.notes.length && f.notes[this.n][0] < this.t + .09; this.n++) { const [t, i, m, L, v] = f.notes[this.n]; if (t > was - .3 && i !== this.mute) PLAY[i]?.(S, c + Math.max(.005, t - this.t), m, L, v, b); } } else while (this.n < f.notes.length && f.notes[this.n][0] < this.t) this.n++;
    for (; this.k < f.fx.length && f.fx[this.k][0] <= this.t; this.k++) if (heard && S?.ok && this.v > .15) { const [, n, ...a] = f.fx[this.k]; S?.[n]?.(...a); }
    const q = f.say.find(s => this.t >= s[0] && this.t < s[1]); if (q !== this.sub) { this.sub = q; if (q && heard && S?.ok && this.v > .3 && q[3] !== 0) this.o.voices?.()?.speak?.(voiceOf(q[3] || f.voice || f.en, f.cast?.[q[3]] || null), q[2].replace(/["\u201c\u201d]/g, ''), { k: 'film', most: 40, gain: .9 }); this.dirty = 1; }
    this.tick += dt * fps; if (this.tick < 1 && !this.dirty) return 0; this.tick = Math.min(this.tick - 1, 1); if (this.tick < 0) this.tick = 0; this.dirty = 0; this.draw(subs); return 1;
  }
  draw(subs = true) {
    const f = this.f, g = this.g, t = this.t; let i = f.at.length - 1; while (i > 0 && f.at[i] > t) i--; const s = f.shots[i], u = t - s.t0; this.i = i; g.setTransform(this.cv.width / W, 0, 0, this.cv.height / H, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.save(); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); s.draw(g, u, u / s.len, s); g.restore(); f.over?.(g, t, s, u);
    const k = Math.max(s.fi ? 1 - u / s.fi : 0, s.fo ? 1 - (s.len - u) / s.fo : 0); if (k > 0) fade(g, k, s.fc || '#000'); this.glow = k > .02 ? tone(typeof s.glow === 'function' ? s.glow(u) : s.glow || '#404040', '#000000', k) : typeof s.glow === 'function' ? s.glow(u) : s.glow || '#404040';
    if (subs && this.sub) caption(g, this.sub[2]);
  }
}
/** what's being said, at the bottom */
export function caption(g, s, px = 27) { g.font = F('sans', px); g.textAlign = 'center'; g.textBaseline = 'middle'; const L = []; let l = ''; for (const w of s.split(' ')) { if (g.measureText(l + ' ' + w).width > W * .82 && l) { L.push(l); l = w; } else l = l ? l + ' ' + w : w; } L.push(l); g.lineJoin = 'round'; L.forEach((q, i) => { const y = H - 26 - (L.length - 1 - i) * px * 1.22; g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineWidth = 6; g.strokeText(q, W / 2, y); g.fillStyle = '#fffbe8'; g.fillText(q, W / 2, y); }); }
/** the last card */
export const fin = (zh, en, by, bg = '#000', c = '#fff', k = 'serif') => shot(6, (g, t) => { box(g, 0, 0, W, H, bg); g.globalAlpha = ss(.2, 1.2, t); words(g, zh, W / 2, H * .4, 74, c, k); words(g, en, W / 2, H * .6, 26, c, 'sans'); g.globalAlpha = ss(1.5, 2.5, t) * .75; words(g, by, W / 2, H * .78, 18, c, 'sans'); }, { fo: 1.2, glow: '#302820' });

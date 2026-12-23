// The drawing box the small games share: type, neon lines, the score strip, sparks and the way a round ends.
import { clamp, lerp, TAU } from './core.js';
export { clamp, lerp, TAU };
export const W = 960, H = 560, R = Math.random, pick = a => a[R() * a.length | 0];
export const NE = { cy: '#28e0ff', mg: '#ff3fa8', ye: '#ffe14d', gn: '#4dffa0', vi: '#a06aff', or: '#ff8a3a', rd: '#ff4a4a', wh: '#fff6e2' };
export const NS = (s, w = 800) => `${w} ${s}px NS, sans-serif`;
export const ease = t => 1 - (1 - clamp(t, 0, 1)) ** 3, inout = t => (t = clamp(t, 0, 1)) * t * (3 - 2 * t), back = t => { t = clamp(t, 0, 1) - 1; return 1 + 2.2 * t * t * t + 1.2 * t * t; };
/** move a towards b, the same at any frame rate */
export const near = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const text = (g, s, x, y, size, c = NE.wh, al = 'center', w = 800) => { g.font = NS(size, w); g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
export const zh = (g, s, x, y, size, c = NE.wh, f = 'WK') => { g.font = `700 ${size}px ${f}, NS, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
export const rect = (g, c, x, y, w, h, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.min(r, Math.max(0, w / 2), Math.max(0, h / 2))); g.fill(); };
export const box = (g, c, x, y, w, h, r = 0, lw = 3) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); };
export const disc = (g, c, x, y, r, sy = 1, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, r), Math.max(0, r * sy), a, 0, TAU); g.fill(); };
export const poly = (g, c, p) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
export const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
export const ring = (g, c, x, y, r, w = 3, sy = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, Math.max(0, r), Math.max(0, r * sy), 0, 0, TAU); g.stroke(); };
/** a tube of light: two soft passes, the colour, and a pale core. path draws it */
export const tube = (g, c, w, path) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; const a = g.globalAlpha; for (const [k, q] of [[5, .1], [2.6, .2], [1, 1]]) { g.globalAlpha = a * q; g.lineWidth = w * k; g.beginPath(); path(g); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.75)'; g.globalAlpha = a; g.lineWidth = w * .35; g.beginPath(); path(g); g.stroke(); };
export const neon = (g, c, w, ...p) => tube(g, c, w, q => p.forEach((v, i) => i ? q.lineTo(v[0], v[1]) : q.moveTo(v[0], v[1])));
export const neonRing = (g, c, x, y, r, w = 4, sy = 1) => tube(g, c, w, q => q.ellipse(x, y, Math.max(0, r), Math.max(0, r * sy), 0, 0, TAU));
export const neonBox = (g, c, x, y, w, h, r = 10, lw = 3) => tube(g, c, lw, q => q.roundRect(x, y, w, h, r));
export const glow = (g, c, x, y, r, a = .5) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); const o = g.globalAlpha; g.globalAlpha = o * a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = o; };
/** the dark room every game is played in */
export function room(g, a = '#1a1238', b = '#0a0a18', c = NE.mg, t = 0, y = 400) { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, b); q.addColorStop(.7, a); q.addColorStop(1, b); g.globalAlpha = 1; g.fillStyle = q; g.fillRect(0, 0, W, H); if (!y) return; g.strokeStyle = c; g.lineWidth = 1.5; for (let i = -9; i <= 9; i++) { g.globalAlpha = .16; g.beginPath(); g.moveTo(W / 2 + i * 46, y); g.lineTo(W / 2 + i * 150, H); g.stroke(); } for (let i = 0; i < 6; i++) { const k = ((i + t * .25) % 6) / 6; g.globalAlpha = .22 * k; const Y = y + (H - y) * k * k; g.beginPath(); g.moveTo(0, Y); g.lineTo(W, Y); g.stroke(); } g.globalAlpha = 1; }
/** score on the left, time on the right, how far you are to a prize under the score */
export function hud(g, s, { score = 0, goal = 0, left = null, of = 1, note = '', unit = '', lives = null } = {}) {
  s.hs = s.hs === undefined ? score : near(s.hs, score, 11, s.dt || .016); rect(g, 'rgba(6,6,16,.62)', 14, 12, 196, 58, 14); text(g, `${Math.round(s.hs)}${unit}`, 30, 35, 32, NE.ye, 'left'); if (goal) { text(g, `of ${goal}`, 196, 36, 20, 'rgba(255,246,226,.75)', 'right', 700); rect(g, 'rgba(255,255,255,.16)', 28, 56, 168, 6, 3); rect(g, s.hs >= goal ? NE.gn : NE.ye, 28, 56, 168 * clamp(s.hs / goal, 0, 1), 6, 3); }
  if (left !== null) { const k = clamp(left / of, 0, 1), low = left < 8; rect(g, 'rgba(6,6,16,.62)', W - 210, 12, 196, 58, 14); text(g, `${Math.max(0, Math.ceil(left))} s`, W - 30, 35, 30, low ? NE.rd : NE.wh, 'right'); rect(g, 'rgba(255,255,255,.16)', W - 196, 56, 168, 6, 3); rect(g, low ? NE.rd : NE.cy, W - 196, 56, 168 * k, 6, 3); }
  if (lives !== null) for (let i = 0; i < 3; i++) { g.globalAlpha = i < lives ? 1 : .22; text(g, '♥', W - 184 + i * 28 + (left === null ? 60 : 0), 36, 24, NE.mg); g.globalAlpha = 1; } if (note) { g.font = NS(22, 700); const w = g.measureText(note).width + 36; rect(g, 'rgba(6,6,16,.62)', W / 2 - w / 2, 18, w, 38, 14); text(g, note, W / 2, 38, 22, NE.wh, 'center', 700); }
}
// ---- sparks and floating words
export const burst = (s, x, y, c = NE.ye, n = 12, v = 220) => { if (s.calm) n = n / 3 | 0; s.fx ||= []; for (let i = 0; i < n; i++) { const a = R() * TAU, q = v * (.4 + R() * .7); s.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .3, c, t: 0, T: .5 + R() * .35, r: 3 + R() * 4 }); } };
export const say = (s, x, y, w, c = NE.ye, size = 30) => { (s.fx ||= []).push({ x, y, w, c, t: 0, T: .95, size }); };
export function sparks(dt, s, g) { if (!s.fx) return; for (const p of s.fx) { p.t += dt; const k = p.t / p.T; g.globalAlpha = clamp(1.6 * (1 - k), 0, 1); if (p.w) text(g, p.w, p.x, p.y - 46 * ease(k), p.size * (.6 + .4 * back(k * 4)), p.c); else { p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; disc(g, p.c, p.x, p.y, p.r * (1 - k)); } } g.globalAlpha = 1; s.fx = s.fx.filter(p => p.t < p.T); }
/** finish a round. at: scores for one, two and three stars. lines: what is said for none, some, and all */
export function fin(c, score, at, lines, unit = '') { const n = at.filter(a => score >= a).length; c.end(lines[n > 2 ? 2 : n ? 1 : 0], [0, 20, 45, 80][n], undefined, { score: Math.round(score), stars: n, unit }); if (n) [523, 659, 784, 1047].slice(0, n + 1).forEach((f, i) => c.tone(f, .16, i * .1, 'triangle', .5)); else [330, 262].forEach((f, i) => c.tone(f, .24, i * .16, 'triangle', .4)); }
// ---- supper, drawn small. s is half its width
export function food(g, k, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s / 40, s / 40);
  if (k === 'noodle') { for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? '#ffe9a8' : '#f0cc70'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 0, 34 - i * 5, 20 - i * 3, i * .5, 0, 5.2); g.stroke(); } }
  else if (k === 'egg') { disc(g, '#fff8ea', 0, 0, 30, .82); disc(g, '#ff9a2a', 2, 0, 15, .85); disc(g, 'rgba(255,255,255,.6)', -4, -5, 5); }
  else if (k === 'pork') { disc(g, '#8a3f2a', 0, 0, 33, .86); disc(g, '#e8a088', 0, 0, 28, .84); g.strokeStyle = '#fff0e4'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 17, .4, 4.9); g.stroke(); disc(g, '#c4604a', 2, 0, 7); }
  else if (k === 'green') { for (let i = 0; i < 7; i++) { const a = i * .9; g.strokeStyle = i % 2 ? '#5fe07a' : '#c8ffb0'; g.lineWidth = 5; g.beginPath(); g.ellipse(Math.cos(a) * 17, Math.sin(a) * 11, 8, 6, a, 0, TAU); g.stroke(); } }
  else if (k === 'corn') { for (let i = 0; i < 13; i++) { const a = i * 2.4, r = Math.sqrt(i) * 7.6; rect(g, i % 3 ? '#ffd93a' : '#ffec8a', Math.cos(a) * r - 6, Math.sin(a) * r * .75 - 5, 12, 10, 4); } }
  else if (k === 'nori') { rect(g, '#123a2a', -22, -30, 44, 58, 4); for (let i = 0; i < 5; i++) rect(g, 'rgba(120,220,160,.22)', -18 + i * 8, -26, 3, 50); }
  else if (k === 'fish') { disc(g, '#fff', 0, 0, 27); g.strokeStyle = '#ff6a9a'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 30; i++) { const a = i * .36, r = 2 + i * .55; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
  else if (k === 'prawn') { g.strokeStyle = '#ff8a5a'; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.arc(0, 4, 19, 2.7, 6.6); g.stroke(); g.strokeStyle = '#ffd0b0'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { const a = 3 + i * .8; g.beginPath(); g.moveTo(Math.cos(a) * 11, 4 + Math.sin(a) * 11); g.lineTo(Math.cos(a) * 27, 4 + Math.sin(a) * 27); g.stroke(); } poly(g, '#ff5a3a', [[18, 10], [32, 6], [28, 22]]); }
  else if (k === 'salmon' || k === 'tuna' || k === 'omelet' || k === 'eel') { disc(g, '#fffdf4', 0, 9, 30, .5); rect(g, '#fffdf4', -28, 0, 56, 16, 8); const q = { salmon: ['#ff8a4a', '#ffd0a8'], tuna: ['#e0304a', '#ff8a98'], omelet: ['#ffd84a', '#fff0a0'], eel: ['#7a3a1a', '#d89a4a'] }[k]; rect(g, q[0], -33, -14, 66, 20, 10); for (let i = 0; i < 4; i++) line(g, q[1], 3, [-20 + i * 13, -10], [-26 + i * 13, 2]); if (k === 'omelet') rect(g, '#123a2a', -6, -15, 12, 32, 2); }
  else if (k === 'roe') { disc(g, '#123a2a', 0, 4, 29, .8); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = Math.sqrt(i) * 6; disc(g, i % 3 ? '#ff7a1a' : '#ffb84a', Math.cos(a) * r, -3 + Math.sin(a) * r * .6, 6); } }
  else if (k === 'bao') { disc(g, '#fff6e8', 0, 4, 32, .84); g.strokeStyle = '#d8c4a4'; g.lineWidth = 3; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(i * 7, -14, i * 9, -2); g.stroke(); } disc(g, '#f0dcc0', 0, -21, 6, .7); }
  g.restore();
}
/** a round cat face. mood: 0 calm, 1 eyes shut and happy, 2 cross */
export function cat(g, x, y, r, c = '#f0a04a', mood = 0) { for (const s of [-1, 1]) { poly(g, c, [[x + s * r * .92, y - r * (mood === 2 ? .62 : 1.12)], [x + s * r * .25, y - r * .82], [x + s * r * .9, y - r * .2]]); poly(g, '#ff9ab0', [[x + s * r * .8, y - r * (mood === 2 ? .55 : .92)], [x + s * r * .42, y - r * .74], [x + s * r * .78, y - r * .38]]); } disc(g, c, x, y, r, .9); for (const s of [-1, 1]) { if (mood === 1) { g.strokeStyle = '#2a1810'; g.lineWidth = r * .08; g.beginPath(); g.arc(x + s * r * .4, y - r * .02, r * .15, Math.PI, 0); g.stroke(); } else { disc(g, '#dfff8a', x + s * r * .4, y - r * .05, r * .18, mood === 2 ? .6 : 1.05); disc(g, '#1a1210', x + s * r * .4, y - r * .05, r * .08, mood === 2 ? 1 : 1.8); } for (const q of [-.1, .12]) line(g, 'rgba(255,255,255,.7)', r * .035, [x + s * r * .45, y + r * (.32 + q)], [x + s * r * 1.05, y + r * (.26 + q * 2)]); } poly(g, '#ff7a90', [[x - r * .08, y + r * .2], [x + r * .08, y + r * .2], [x, y + r * .3]]); g.strokeStyle = '#5a2a1a'; g.lineWidth = r * .05; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * .12, y + r * .32, r * .12, 0, Math.PI); g.stroke(); } }
/** words in a column w wide, from y down */
export const wrap = (g, s, x, y, size, w, c = NE.wh, lh = 1.3) => { g.font = NS(size, 600); let l = '', Y = y; for (const t of s.split(' ')) { if (l && g.measureText(l + t).width > w) { text(g, l.trim(), x, Y, size, c, 'center', 600); Y += size * lh; l = ''; } l += t + ' '; } text(g, l.trim(), x, Y, size, c, 'center', 600); };

// The half-pipe from outside, and in Shanghai what was a wall of gray concrete before: the hall under the ramp of the elevated road.
import { THREE, GB, col, UVW } from './core.js';
import { material } from './render.js';
import { canvasTex, FONT } from './paint.js';
import { sheets } from './lean.js';
import { CITY } from './where.js';
import { solid, level } from './plan.js';
import { lm, LAMPS } from './city.js';
import { LOOK } from './arena.js';
import { SITE, F, R, W, H, S, LONG, DECK, LIFT, at, world } from './pipeplan.js';

const { sin, cos, min, max, PI } = Math, ON = [2, 0], [A, B, E] = LOOK, P = SITE[CITY], C = c => typeof c === 'string' ? col(c) : c, lerp = (a, b, t) => a + (b - a) * t;
export const NAMES = { taipei: ['落板', 'DROP IN'], seoul: ['드롭인', 'DROP IN'], shanghai: ['桥下', 'UNDER THE RAMP'] }[CITY];
/** a box measured from the middle of the pipe */
const rect = (X0, Z0, X1, Z1) => { const a = world(P, X0, Z0), b = world(P, X1, Z1); return [min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])]; };

export function layPark(city) {
  const wall = (a, b, c, d, h) => { const q = rect(a, b, c, d); solid(q[0], q[1], q[2], q[3], h); }; for (const s of [-1, 1]) { wall(s * (F + .75), -W, s * LONG, W, P.y + H); wall(s * (LONG - .1), -W, s * LONG, W, P.y + H + 1.1); }
  const spot = (X, Z, r, c, k) => lm.spot(...world(P, X, Z), r, c, k); spot(0, 0, 7.5, '#e8f2ff', .95); spot(-LONG, W + 1, 6, A, .55); spot(LONG, W + 1, 6, B, .55); spot(-LONG - 3.6, 1, 6, '#ffe2b8', .7);
  if (!P.ramp && CITY !== 'shanghai') { const q = rect(-LONG - .9, -W - 1.3, LONG + .9, W + 1.9); city.ground.flat(q[0], q[1], q[2], q[3], P.y + .012, UVW, col("#4c545e"), 0, [5, 0]); }
}
function sheet() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), Fk = CITY === 'seoul' ? 'round' : 'sans', f = (k, px) => g.font = FONT[k].replace('{}', px) + ', "Helvetica Neue", Arial, sans-serif'; g.fillStyle = '#05070b'; g.fillRect(0, 0, 1024, 512); g.textBaseline = 'middle'; g.textAlign = 'center';
  f(Fk, 168); while (g.measureText(NAMES[0]).width > 430) f(Fk, parseInt(g.font.match(/(\d+)px/)[1]) - 6); g.shadowColor = B; g.shadowBlur = 26; g.fillStyle = '#fff4fb'; g.fillText(NAMES[0], 240, 128); g.shadowColor = A; let px = 96; f('sans', px); while (g.measureText(NAMES[1]).width > 500) f('sans', --px); g.fillText(NAMES[1], 740, 128); g.shadowBlur = 0;
  // the wall at the low end: paint on paint on paint
  { const y = 256, W2 = 1024, H2 = 256; g.save(); g.beginPath(); g.rect(0, y, W2, H2); g.clip(); g.fillStyle = '#1b2030'; g.fillRect(0, y, W2, H2); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, cs = [A, B, E, '#ff7a3a', '#ffd23a', '#8a4aff', '#3dff9a']; for (let i = 0; i < 46; i++) { g.globalAlpha = .25 + r() * .5; g.fillStyle = cs[r() * cs.length | 0]; const x = r() * W2, Y = y + r() * H2, a = 20 + r() * 90; g.beginPath(); if (i % 3) { g.ellipse(x, Y, a, a * (.3 + r() * .5), r() * 3, 0, 7); } else { g.moveTo(x, Y); for (let k = 0; k < 5; k++) g.lineTo(x + (r() - .5) * a * 3, Y + (r() - .5) * a * 1.6); } g.fill(); } g.globalAlpha = 1;
    // a carp made of boards, going up the ramp
    g.lineCap = 'round'; for (const [w, cc] of [[58, '#0a0c12'], [44, B], [24, '#ffe9f4']]) { g.strokeStyle = cc; g.lineWidth = w; g.beginPath(); g.moveTo(60, y + 196); g.bezierCurveTo(240, y + 250, 330, y + 40, 520, y + 120); g.bezierCurveTo(660, y + 178, 760, y + 40, 930, y + 74); g.stroke(); } g.fillStyle = '#0a0c12'; for (let i = 0; i < 12; i++) { const t = i / 12, x = lerp(120, 860, t), Y = y + 160 - 80 * t + 34 * sin(t * 8.6 + .6); g.beginPath(); g.arc(x, Y, 9, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.beginPath(); g.arc(938, y + 62, 15, 0, 7); g.fill(); g.fillStyle = '#0a0c12'; g.beginPath(); g.arc(942, y + 62, 7, 0, 7); g.fill(); g.restore(); }
  const t = canvasTex(c); sheets.push(t); return t;
}
const UV = { sign: [0, .5, 1, 1], art: [0, 0, 1, .5] };

export function buildPark(scene, mats) {
  const g = new GB(), q = new GB(), M = material({ map: sheet() }), bx = (x0, y0, z0, x1, y1, z1, c, em = 0, f = 'FBLRTU') => g.box({ x: x0, z: z0, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, x1 - x0, y0, y1, 0, z1 - z0, UVW, C(c), em, f, em ? ON : [0, 0], UVW, em), line = (a, b, c, em = 2.6, r = .026) => g.limb(a, b, r, r, col(c), em, ON, 6);
  // the surface: sheets of dark ply with light in the joints, brighter where it stands up
  const cut = [0, F / 2, F]; for (let i = 1; i <= 12; i++) cut.push(F + R * PI / 2 * i / 12); cut.push(S); const Zs = [-W, -W * .5, 0, W * .5, W], tone = ['#3c4a60', '#344156', '#465670'];
  for (const s of [-1, 1]) for (let i = 1; i < cut.length; i++) { const a = at(s * cut[i - 1]), b = at(s * cut[i]); for (let j = 0; j < 4; j++) { const c = col(tone[(i * 2 + j * 3 + (s > 0 ? 1 : 0)) % 7 < 2 ? 1 : (i + j) % 4 === 0 ? 2 : 0]), p = [[a[0], a[1], Zs[j]], [b[0], b[1], Zs[j]], [b[0], b[1], Zs[j + 1]], [a[0], a[1], Zs[j + 1]]]; s > 0 ? g.quad(p[3], p[2], p[1], p[0], UVW, c, .1 + .012 * i, [5, 0]) : g.quad(p[0], p[1], p[2], p[3], UVW, c, .1 + .012 * i, [5, 0]); } }
  // rings of light across it, a hair above the ply
  for (const s of [-1, 1]) for (const [t, c, em] of [[F + .02, E, .9], [F + R * .55, s < 0 ? A : B, 1.1], [F + R * 1.12, s < 0 ? A : B, 1.5]]) { const a = at(s * (t - .022)), b = at(s * (t + .022)), n = .006, u = (e, z) => [e[0] + e[2] * n, e[1] + e[3] * n, z]; s > 0 ? g.quad(u(a, W), u(b, W), u(b, -W), u(a, -W), UVW, col(c), em, ON) : g.quad(u(a, -W), u(b, -W), u(b, W), u(a, W), UVW, col(c), em, ON); }
  // both sides of it: ribs, a skin, and one line of light that is the whole shape
  for (const z of [-W, W]) { const k = Math.sign(z), o = z + k * .1; for (const s of [-1, 1]) { for (let i = 1; i < cut.length; i++) { const a = at(s * cut[i - 1]), b = at(s * cut[i]); if (b[1] > .02 && Math.abs(b[0] - a[0]) > .004) { const p = [[a[0], -LIFT, o], [b[0], -LIFT, o], [b[0], b[1] + .02, o], [a[0], a[1] + .02, o]]; s * k > 0 ? g.quad(p[0], p[1], p[2], p[3], UVW, col('#232b38'), .06, [0, 0]) : g.quad(p[1], p[0], p[3], p[2], UVW, col('#232b38'), .06, [0, 0]); } line([a[0], a[1] + .02, z + k * .05], [b[0], b[1] + .02, z + k * .05], k > 0 ? A : B, 2.8, .034); } const e0 = s * (F + R), e1 = s * LONG, p = [[e0, -LIFT, o], [e1, -LIFT, o], [e1, H, o], [e0, H, o]]; s * k > 0 ? g.quad(...p, UVW, col('#1d2430'), .06, [0, 0]) : g.quad(p[1], p[0], p[3], p[2], UVW, col('#1d2430'), .06, [0, 0]); for (let i = 0; i < 4; i++) { const y = .35 + i * .55; line([s * (F + R + .25), y, z + k * .13], [s * (LONG - .2), y, z + k * .13], [A, E, B, E][i], 1.6, .018); } } }
  // the decks, the pipe along the edge that you hear before you see it, a rail, the rungs at the back
  for (const s of [-1, 1]) { const a = s * (F + R), b = s * LONG, x0 = min(a, b), x1 = max(a, b); bx(x0, H - .1, -W - .1, x1, H, W + .1, '#566375', .1, 'TFB'); g.quad(...(s > 0 ? [[b, -LIFT, W + .1], [b, -LIFT, -W - .1], [b, H, -W - .1], [b, H, W + .1]] : [[b, -LIFT, -W - .1], [b, -LIFT, W + .1], [b, H, W + .1], [b, H, -W - .1]]), UVW, col('#1a212c'), .06, [0, 0]); g.limb([a, H + .02, -W - .08], [a, H + .02, W + .08], .045, .045, col('#e8f4ff'), 1.5, ON, 9); g.flat(x0 + .22, -W, x1 - .1, W, H + .008, UVW, col('#4a5668'), .08, [5, 0]); { const k = s > 0 ? x0 + .3 : x1 - .36; g.flat(k, -W, k + .06, W, H + .014, UVW, col(s < 0 ? A : B), 2, ON); }
    for (let i = 0; i <= 5; i++) g.cyl(b - s * .06, H, H + 1.1, lerp(-W, W, i / 5), .028, .028, 6, col('#8f989f')); for (const h of [.55, 1.1]) line([b - s * .06, H + h, -W], [b - s * .06, H + h, W], h > 1 ? (s < 0 ? A : B) : '#c9d2d8', h > 1 ? 2 : 0, .03); for (const z of [-W, W]) { g.cyl(a + s * .5, H, H + 1.1, z, .028, .028, 6, col('#8f989f')); line([a + s * .5, H + 1.1, z], [b - s * .06, H + 1.1, z], s < 0 ? A : B, 2, .03); }
    for (const z of [-.24, .24]) g.limb([b + s * .16, 0, z], [b + s * .16, H + .9, z], .028, .028, col('#c9d2d8'), 0, [0, 0], 7); for (let i = 1; i < 9; i++) g.limb([b + s * .16, i * .29, -.24], [b + s * .16, i * .29, .24], .02, .02, col(s < 0 ? A : B), 1.4, ON, 6); }
  // the name, over the far deck, to be read from both ends
  { const x = LONG - .12, y0 = H + 1.75, y1 = y0 + 1.5, z0 = -3, z1 = 3; for (const z of [-2.6, 2.6]) bx(x - .06, H, z - .06, x + .06, y0, z + .06, '#2a323c'); bx(x - .1, y0, z0, x + .1, y1, z1, '#10151c'); for (const y of [y0 - .05, y1]) bx(x - .12, y, z0 - .04, x + .12, y + .05, z1 + .04, y > y0 ? A : B, 2.8); q.quad([x - .112, y0 + .05, z0 + .05], [x - .112, y0 + .05, z1 - .05], [x - .112, y1 - .05, z1 - .05], [x - .112, y1 - .05, z0 + .05], UV.sign, [1, 1, 1], 1.4, ON); q.quad([x + .112, y0 + .05, z1 - .05], [x + .112, y0 + .05, z0 + .05], [x + .112, y1 - .05, z0 + .05], [x + .112, y1 - .05, z1 - .05], UV.sign, [1, 1, 1], 1.4, ON); }
  if (CITY !== 'shanghai') { // four lamps on bent poles, and a line round the ground that belongs to it
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (LONG + .55), z = sz * (W + 1); g.cyl(x, 0, 4.9, z, .07, .05, 8, col('#2a323c')); g.limb([x, 4.9, z], [x - sx * 1.1, 5.7, z - sz * .5], .045, .04, col('#2a323c'), 0, [0, 0], 7); bx(x - sx * 1.1 - .42, 5.62, z - sz * .5 - .14, x - sx * 1.1 + .42, 5.7, z - sz * .5 + .14, '#2a323c'); bx(x - sx * 1.1 - .38, 5.6, z - sz * .5 - .1, x - sx * 1.1 + .38, 5.62, z - sz * .5 + .1, '#f4f8ff', 4.5, 'FBLRU'); for (const y of [.5, 1.1, 1.7]) g.cyl(x, y, y + .05, z, .078, .078, 10, col(sx < 0 ? A : B), 2.6, ON); const w = world(P, x, z); solid(w[0] - .12, w[1] - .12, w[0] + .12, w[1] + .12, 5); LAMPS.push([...[world(P, x - sx * 1.1, z - sz * .5)].flatMap(v => [v[0], P.y + 5.5, v[1]])]); }
    const x0 = -LONG - .9, x1 = LONG + .9, z0 = -W - 1.3, z1 = W + 1.9; for (const [a, b, c, d, e] of [[x0, z0, x1, z0 + .07, B], [x0, z1 - .07, x1, z1, A], [x0, z0 + .07, x0 + .07, z1 - .07, A], [x1 - .07, z0 + .07, x1, z1 - .07, B]]) g.flat(a, b, c, d, -LIFT + .024, UVW, col(e), 2, ON); }
  const G = new THREE.Group(), a = new THREE.Mesh(g.build(), mats.c), b = new THREE.Mesh(q.build(), M); G.add(a, b); G.position.set(P.x, P.y + LIFT, P.z); G.rotation.y = P.yaw; scene.add(G); if (ramp) paintWall(scene, M, ...ramp); return { g: G, art: M };
}

// ================= Shanghai: under the ramp =================
let ramp = null;
/** x0..x1: where the road comes down, half: half its width, y: how high the road is at t, n: in how many pieces. Draws the part you can walk under, and says where it begins */
export function underRamp(g, x0, x1, half, y, n) {
  const T = .78, xs = k => lerp(x0, x1, k / n), low = k => y(k / n) - T; let k0 = 0; while (k0 < n && low(k0) < 2.75) k0++; const X = xs(k0), W0 = half, hue = col('#3f7bff'), quad = (...a) => g.quad(...a);
  solid(x0, -W0, X, W0, 8.6); for (let k = k0; k < n; k++) { const p = xs(k), q = xs(k + 1); solid(p, -W0, q, W0, y((k + 1) / n) + 1, low(k)); quad([p, low(k), -W0], [q, low(k + 1), -W0], [q, low(k + 1), W0], [p, low(k), W0], UVW, col('#2a3a66'), .5, ON); { const m = (p + q) / 2, h = (low(k) + low(k + 1)) / 2; g.cube(m, h - .1, 0, .3, .2, W0 * 2 - .3, col('#46526e'), .12); g.cube(m, h - .215, 0, .09, .03, W0 * 2 - 1.4, k % 2 ? hue : col(B), 2.2, ON); } for (const s of [-1, 1]) g.limb([p, low(k) - .04, s * (W0 - .5)], [q, low(k + 1) - .04, s * (W0 - .5)], .04, .04, hue, 2.6, ON, 6); }
  // pillars, and between them a rail with light in it, open in two places on each side
  const cols = []; for (let k = k0 + 1; k <= n; k += 2) cols.push(min(xs(k), x1 - .5)); if (cols.at(-1) < x1 - 1) cols.push(x1 - .5); for (const x of cols) for (const s of [-1, 1]) { const z = s * (W0 - .5), h = y((x - x0) / (x1 - x0)) - T; g.cyl(x, 0, h, z, .4, .4, 14, col('#6d7480')); g.cyl(x, .1, 1.0, z, .42, .42, 14, col('#e8b53a'), .05); for (const [v, c] of [[1.3, A], [1.48, B], [h - .5, A]]) g.cyl(x, v, v + .06, z, .43, .43, 14, col(c), 2.6, ON); solid(x - .36, z - .36, x + .36, z + .36, h); }
  cols.unshift(X); for (let i = 1; i < cols.length; i++) { const a = cols[i - 1] + (i > 1 ? .4 : 0), b = cols[i] - .4; for (const s of [-1, 1]) { if (i === 3) continue; const z = s * (W0 - .5); for (const [h, c, e] of [[1.05, '#c9d2d8', 0], [.98, s < 0 ? A : B, 2.2], [.5, '#8f989f', 0]]) g.limb([a, h, z], [b, h, z], .03, .03, col(c), e, e ? ON : [0, 0], 6); const m = Math.max(1, Math.round((b - a) / 1.6)); for (let j = 0; j <= m; j++) g.cyl(lerp(a, b, j / m), 0, 1.05, z, .028, .028, 6, col('#8f989f')); solid(a, z - .08, b, z + .08, 1.1); } }
  // the ground in there
  g.flat(X, -W0 + .1, x1 + .6, W0 - .1, .05, UVW, col('#454c57'), .05, [5, 0]); level(X, -W0 + .1, x1 + .6, W0 - .1, .05); for (const s of [-1, 1]) g.flat(X, s * (W0 - .92) - .035, x1 + .6, s * (W0 - .92) + .035, .062, UVW, col(s < 0 ? A : B), 1.8, ON); for (let x = X + 3; x < x1 - 14; x += 4.4) g.flat(x, -W0 + 1.4, x + .05, W0 - 1.4, .062, UVW, hue, 1.1, ON);
  for (const [x, c, k] of [[X + 3, '#ffb0dc', .95], [X + 9, '#8fb4ff', .9], [X + 16, '#ffe2b8', .9], [x1 - 2, '#8fb4ff', .9]]) lm.spot(x, 0, 8.5, c, k); ramp = [X, low(k0), W0]; return X;
}
/** the painted wall at the low end */
function paintWall(scene, art, X, h, half) { const g = new GB(), x = X + .03; g.quad([x, .06, half - .3], [x, .06, -half + .3], [x, h - .06, -half + .3], [x, h - .06, half - .3], UV.art, [1, 1, 1], .62, ON); scene.add(new THREE.Mesh(g.build(), art)); }
void DECK; void cos;

// Blackout, the laser tag hall, from outside: a deck of its own, a black front folded like paper with light in the folds, and lasers over the roof. zapplan.js says where everything is, rooms_zap.js is the inside.
import { THREE, GB, col, rng, UVW, lerp } from './core.js';
import { material } from './render.js';
import { canvasTex, FONT } from './paint.js';
import { sheets } from './lean.js';
import { CITY } from './where.js';
import { PROM, solid } from './plan.js';
import { lm, LAMPS } from './city.js';
import { Interiors } from './interiors.js';
import { LOOK } from './arena.js';
import { pierced } from './land.js';
import { DECK as D, WAY, DY as Y, ROOM as S, DOOR, SLIT } from './zapplan.js';

const { sin, cos, hypot, min, max, PI } = Math, ON = [2, 0], [A, B, E] = LOOK, C = c => typeof c === 'string' ? col(c) : c, W = .4, IN = .35, T = Y + S.top;
const bx = (g, x0, y0, z0, x1, y1, z1, c, em = 0, f = 'FBLRTU') => g.box({ x: x0, z: z0, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, x1 - x0, y0, y1, 0, z1 - z0, UVW, C(c), em, f, em ? ON : [0, 0], UVW, em);
export const NAMES = { taipei: ['熄燈', 'BLACKOUT'], seoul: ['블랙아웃', 'BLACKOUT'], shanghai: ['熄灯', 'BLACKOUT'] }[CITY];
const F = { x0: S.x - S.D - W, x1: S.x, z0: S.z - S.w - W, z1: S.z + W };

/** before the ground is made: what you stand on, what stops you, the light on it */
export function layZap(city) {
  const g = city.ground; g.flat(D.x0, D.z0, D.x1, D.z1, Y, UVW, col('#5c6066'), 0, [5, 0]); g.flat(D.x1, WAY[0], PROM.x0, WAY[1], Y, UVW, col('#6f747a'), 0, [5, 0]);
  const side = (x0, z0, x1, z1) => solid(x0, z0, x1, z1, 1.25), [a, b] = WAY; side(D.x0 - .3, D.z0, D.x0 + .12, D.z1); side(D.x0, D.z0 - .3, D.x1, D.z0 + .12); side(D.x0, D.z1 - .12, D.x1, D.z1 + .3); side(D.x1 - .12, D.z0, D.x1 + .3, a); side(D.x1 - .12, b, D.x1 + .3, D.z1); side(D.x1, a - .3, PROM.x0 + .4, a + .12); side(D.x1, b - .12, PROM.x0 + .4, b + .3);
  for (const z of [a + 1.1, b - 1.1]) solid(PROM.x0 - .35, z - .1, PROM.x0 - .15, z + .1, 1); for (const [x, z] of SEATS) solid(x - .3, z - 1.3, x + .3, z + 1.3, .5);
  for (const [x, z, r, c, k] of [[S.x + 3, S.z - DOOR.x, 9, A, .8], [S.x + 3.4, S.z - 22, 9, B, .6], [S.x + 3.4, S.z - 31, 9, E, .5], [-381, -216.5, 7, '#ffe2b8', .6], [-388, -217, 8, '#dfe8ff', .55], [-412, -214, 9, A, .4], [-412, -255, 9, B, .4], [-433, -234, 9, E, .4]]) lm.spot(x, z, r, c, k);
}
const SEATS = [[-385.2, -233], [-385.2, -240], [-385.2, -247]];
/** the name, once for the roof and once, small, for the door */
function sheet() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 384; const g = c.getContext('2d'), f = (k, px) => g.font = FONT[k].replace('{}', px) + ', "Helvetica Neue", Arial, sans-serif', K = CITY === 'seoul' ? 'round' : 'sans'; g.fillStyle = '#030408'; g.fillRect(0, 0, 1024, 384); g.textBaseline = 'middle'; g.textAlign = 'center';
  // each letter has a bite taken out of it, where the light has gone
  const word = (t, x, y, px, k, w, c1) => { f(k, px); while (g.measureText(t).width > w) f(k, px -= 4); g.shadowColor = c1; g.shadowBlur = 26; g.fillStyle = '#fff'; g.fillText(t, x, y); g.fillText(t, x, y); g.shadowBlur = 0; return px; };
  word(NAMES[0], 214, 132, 196, K, 380, A); word(NAMES[1], 710, 132, 128, 'sans', 580, B); g.fillStyle = '#030408'; g.save(); g.beginPath(); g.rect(0, 0, 1024, 256); g.clip(); for (const [x, w] of [[60, 9], [336, 7], [462, 8], [640, 9], [866, 8], [974, 6]]) { g.save(); g.translate(x, 128); g.rotate(.5); g.fillRect(-w / 2, -200, w, 400); g.restore(); } g.restore(); g.fillStyle = A; g.fillRect(420, 208, 580, 7); g.fillStyle = B; g.fillRect(420, 222, 380, 7);
  f('sans', 56); g.fillStyle = '#dfe8ff'; g.fillText('LASER TAG', 200, 322); g.fillStyle = B; g.fillText({ taipei: '全年無休', seoul: '연중무휴', shanghai: '全年无休' }[CITY], 560, 322); const t = canvasTex(c); sheets.push(t); return t;
}
const UV = { sign: [0, 1 / 3, 1, 1], small: [0, 0, .74, .32] };

/** steel edge, rail, a line of light, and piles under it */
export function rim(g, D, [wa, wb], y, c1 = A, c2 = B) {
  const ED = [[D.x0, D.z0, D.x1, D.z0, 0, -1], [D.x0, D.z1, D.x1, D.z1, 0, 1], [D.x0, D.z0, D.x0, D.z1, -1, 0], [D.x1, D.z0, D.x1, wa, 1, 0], [D.x1, wb, D.x1, D.z1, 1, 0], [D.x1, wa, PROM.x0, wa, 0, -1], [D.x1, wb, PROM.x0, wb, 0, 1]];
  for (const [x0, z0, x1, z1, nx, nz] of ED) { const L = hypot(x1 - x0, z1 - z0), h = nz !== 0; if (L < .3) continue; const P = (o0, o1, y0, y1, c, em, f) => h ? bx(g, x0, y0, min(z0 + nz * o0, z0 + nz * o1), x1, y1, max(z0 + nz * o0, z0 + nz * o1), c, em, f) : bx(g, min(x0 + nx * o0, x0 + nx * o1), y0, z0, max(x0 + nx * o0, x0 + nx * o1), y1, z1, c, em, f); P(0, .16, -1.1, y + .012, '#2c323a'); P(.16, .2, -.12, -.06, h ? c1 : c2, 2.6); P(-.02, .05, y + 1.1, y + 1.16, '#a8b2ba'); P(0, .03, y + 1.07, y + 1.1, h ? c2 : c1, 2.2); for (const v of [.3, .56, .82]) P(0, .02, y + v, y + v + .02, '#6d767e', 0, 'FBLR'); const n = max(1, Math.round(L / 2.4)); for (let i = 0; i <= n; i++) { const t = i / n, X = lerp(x0, x1, t) + nx * .01, Z = lerp(z0, z1, t) + nz * .01; bx(g, X - .035, y, Z - .035, X + .035, y + 1.1, Z + .035, '#59636b', 0, 'FBLR'); } }
  for (const [x, z] of [[D.x0 - .9, D.z0 + 5], [D.x0 - .9, (D.z0 + D.z1) / 2], [D.x0 - .9, D.z1 - 5], [D.x1 + .9, D.z0 + 4]]) { g.cyl(x, -2, 3.0, z, .36, .36, 14, col('#4a535b')); g.cyl(x, 3.0, 3.12, z, .4, .4, 14, col(c1), 2.6, ON); g.cyl(x, 3.12, 3.8, z, .36, .05, 14, col('#aeb8bf')); }
}

export function buildZap(scene, mats, city) {
  const g = new GB(), q = new GB(), r = rng(377), y = Y, add = (G, m, n) => { const o = new THREE.Mesh(G.build(), m); o.name = n; scene.add(o); return o; }, tex = sheet(), M = material({ map: tex }), f = { x: S.x, z: S.z, tx: 0, tz: -1, nx: 1, nz: 0 }, DK = '#12151d', mix = (t, k = 1) => { const a = col(A), b = col(B); return a.map((v, i) => lerp(v, b[i], t) * k); };
  rim(g, D, WAY, y);
  // ---- three plain walls with fins, a lit one every fourth, and two lines of light all the way round
  bx(g, F.x0, y, F.z0, F.x0 + IN, T, F.z1, DK); for (const [a, b] of [[F.z0, F.z0 + IN], [F.z1 - IN, F.z1]]) bx(g, F.x0, y, a, F.x1, T, b, DK);
  { const n = 30; for (let i = 0; i < n; i++) { const x = lerp(F.x0 + .3, F.x1 - .5, i / (n - 1)), on = i % 4 === 1; for (const [z, s] of [[F.z1, 1], [F.z0, -1]]) bx(g, x - .06, y + .3, min(z, z + s * .2), x + .06, T - .2, max(z, z + s * .2), on ? mix(i / n) : '#1f2530', on ? 2 : 0, 'FBLR'); const z = lerp(F.z0 + .4, F.z1 - .4, i / (n - 1)); bx(g, F.x0 - .2, y + .3, z - .06, F.x0, T - .2, z + .06, on ? mix(1 - i / n) : '#1f2530', on ? 2 : 0, 'FBLR'); }
    for (const [h, c] of [[3.6, A], [T - y - .12, B]]) { for (const [z, s] of [[F.z1, 1], [F.z0, -1]]) bx(g, F.x0 - .24, y + h, min(z + s * .2, z + s * .26), F.x1, y + h + .07, max(z + s * .2, z + s * .26), c, 2.4); bx(g, F.x0 - .26, y + h, F.z0 - .2, F.x0 - .2, y + h + .07, F.z1 + .2, c, 2.4); } }
  // ---- the front. Below: black wall, the door and a long slit. Above: folded, with light along some of the folds
  const T1 = y + 3.2, hole = [[DOOR.x - DOOR.hw, DOOR.x + DOOR.hw, y, y + DOOR.h, 0], [SLIT[0], SLIT[1], y + SLIT[2], y + SLIT[3], 0]]; pierced(g, f, -W, S.w + W, y, T1, .22, DK, hole, [0, 0], 0); for (const [a, b, p, h] of hole) { const e = (s0, s1, y0, y1, c) => g.box(f, s0, s1, y0, y1, .22, .27, UVW, C(c), 2.6, 'FBLRTU', ON), d = p < y + .1; e(a - .07, a, p, h + .07, d ? E : A); e(b, b + .07, p, h + .07, d ? E : B); e(a, b, h, h + .07, d ? E : mix(.5)); if (!d) e(a, b, p - .07, p, mix(.5)); }
  { const nu = 13, nv = 3, s0 = -W, s1 = S.w + W, P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const ed = j === 0 || j === nv, s = lerp(s0, s1, i / nu) + (i % nu && !ed ? (r() - .5) * 1.6 : 0), h = lerp(T1, T + .5, j / nv) + (ed ? 0 : (r() - .5) * .5), o = j === 0 ? .24 : j === nv ? .5 : .55 + r() * .85; P.push([f.x + o, h, f.z - s, i, j]); }
    const at = (i, j) => P[j * (nu + 1) + i], v = a => [a[0], a[1], a[2]], TR = ['#1a1f2b', '#232a39', '#151a24', '#2b3345'], tri = (a, b, c, k) => g.quad(v(a), v(b), v(c), v(c), UVW, col(TR[k % 4]), .04, [0, 0]), E1 = (a, b, k) => { const o = p => [p[0] + .03, p[1], p[2]]; g.limb(o(a), o(b), .035, .035, mix((a[3] + b[3]) / 2 / nu), k, ON, 4); };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), h = r() * 9 | 0; if ((i + j) % 2) { tri(a, b, c, h); tri(a, c, d, h + 1); if (h % 3 < 2) E1(a, c, 2.5); } else { tri(a, b, d, h); tri(b, c, d, h + 2); if (h % 3 < 2) E1(b, d, 2.5); } if (j && h % 2) E1(a, b, 1.8); if (i && h % 4 === 1) E1(a, d, 1.8); } for (let i = 0; i < nu; i++) { E1(at(i, 0), at(i + 1, 0), 2.6); E1(at(i, nv), at(i + 1, nv), 2.6); g.quad([S.x, T + .5, at(i, nv)[2]], v(at(i, nv)), v(at(i + 1, nv)), [S.x, T + .5, at(i + 1, nv)[2]], UVW, col(DK), 0, [0, 0]); g.quad(v(at(i, 0)), [S.x + .2, T1, at(i, 0)[2]], [S.x + .2, T1, at(i + 1, 0)[2]], v(at(i + 1, 0)), UVW, col('#0c0e14'), 0, [0, 0]); }
    for (const [i, s] of [[0, 1], [nu, -1]]) for (let j = 0; j < nv; j++) { const a = at(i, j), d = at(i, j + 1), Z = a[2]; const p = [[S.x, a[1], Z], v(a), v(d), [S.x, d[1], Z]]; s > 0 ? g.quad(p[0], p[1], p[2], p[3], UVW, col(DK), 0, [0, 0]) : g.quad(p[1], p[0], p[3], p[2], UVW, col(DK), 0, [0, 0]); } }
  // ---- the roof: an edge, two long lights in it, machines, and lasers from four masts to one ball
  bx(g, F.x0, T, F.z0, F.x1, T + .1, F.z1, '#1c212b'); for (const [a, b, c, d] of [[F.x0, F.z0, F.x1, F.z0 + .2], [F.x0, F.z1 - .2, F.x1, F.z1], [F.x0, F.z0 + .2, F.x0 + .2, F.z1 - .2], [F.x1 - .2, F.z0 + .2, F.x1, F.z1 - .2]]) bx(g, a, T + .1, b, c, T + .5, d, '#262d3a'); for (const [z, c] of [[-224, A], [-245, B]]) { bx(g, -428, T + .1, z - .5, -402, T + .3, z + .5, '#0c0e14'); bx(g, -427.8, T + .3, z - .4, -402.2, T + .34, z + .4, mix(z < -230 ? 1 : 0, .8), .9); } for (const [x, z] of [[-425, -231], [-425, -239], [-417, -249.5]]) { bx(g, x - 1.2, T + .1, z - 1, x + 1.2, T + 1.3, z + 1, '#454e59'); g.cyl(x, T + 1.3, T + 1.38, z, .7, .7, 18, col('#20252d')); bx(g, x - 1.22, T + .3, z - 1.02, x + 1.22, T + .36, z + 1.02, E, 1.8, 'FBLR'); }
  { const c = [-411, T + 5.6, -234.6], m = [[F.x0 + 1, F.z0 + 1], [F.x0 + 1, F.z1 - 1], [F.x1 - 5, F.z0 + 1], [F.x1 - 5, F.z1 - 1]]; g.cyl(c[0], T, c[1] - .5, c[2], .14, .07, 10, col('#59636b')); g.ball(...c, .55, col('#f4f8ff'), 1.6, ON, 1, 14); g.cyl(c[0], c[1] - .06, c[1] + .06, c[2], .62, .62, 20, col(E), 2.8, ON); m.forEach(([x, z], i) => { g.cyl(x, T, T + 2.2, z, .09, .06, 8, col('#59636b')); g.ball(x, T + 2.3, z, .16, col(i % 2 ? A : B), 4, ON, 1, 8); g.limb([x, T + 2.3, z], c, .03, .03, col(i % 2 ? A : B), 3, ON, 4); const n = m[[1, 3, 0, 2][i]]; g.limb([x, T + 2.3, z], [n[0], T + 2.3, n[1]], .025, .025, col(E), 2.4, ON, 4); }); }
  // ---- the name, standing on the roof's front edge
  { const m = S.z - S.w / 2, hw = 9.6, h0 = T + 1.0, h1 = h0 + 4.8 * .98, X = S.x - .2; for (const s of [-1, 0, 1]) { bx(g, X - .5, T, m + s * 7 - .1, X - .3, h1 - .3, m + s * 7 + .1, '#2a323c'); g.limb([X - .4, h1 - 1, m + s * 7], [X - 2.6, T + .1, m + s * 7], .06, .06, col('#2a323c'), 0, [0, 0], 6); } bx(g, X - .3, h0, m - hw, X, h1, m + hw, '#07090e'); for (const h of [h0 - .08, h1]) bx(g, X - .32, h, m - hw - .06, X + .04, h + .08, m + hw + .06, h > h0 ? A : B, 2.8); for (const s of [-1, 1]) bx(g, X - .32, h0, min(m + s * hw, m + s * (hw + .08)), X + .04, h1, max(m + s * hw, m + s * (hw + .08)), E, 2.6); q.wall({ x: X + .012, z: m + hw - .05, tx: 0, tz: -1, nx: 1, nz: 0 }, 0, hw * 2 - .1, h0 + .04, h1 - .04, 0, UV.sign, [1, 1, 1], 1.5, ON); q.wall({ x: X - .312, z: m - hw + .05, tx: 0, tz: 1, nx: -1, nz: 0 }, 0, hw * 2 - .1, h0 + .04, h1 - .04, 0, UV.sign, [1, 1, 1], 1.3, ON); }
  // ---- the way in: a hood, a small sign, a path of light from the walkway, seats
  { const z = S.z - DOOR.x; for (const s of [-1, 1]) bx(g, S.x + .2, y, z + s * 1.75 - .1, S.x + 1.9, y + 3.12, z + s * 1.75 + .1, '#1a1f2b'); bx(g, S.x + .2, y + 3.12, z - 1.95, S.x + 2.1, y + 3.3, z + 1.95, '#1a1f2b'); bx(g, S.x + 2.1, y + 3.16, z - 1.95, S.x + 2.14, y + 3.26, z + 1.95, E, 3); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) bx(g, S.x + .5 + i * .55, y + .1, min(z + s * 1.65, z + s * 1.62), S.x + .56 + i * .55, y + 3.1, max(z + s * 1.65, z + s * 1.62), mix(i / 2), 2.6); for (let i = 0; i < 3; i++) bx(g, S.x + .5 + i * .55, y + 3.09, z - 1.62, S.x + .56 + i * .55, y + 3.12, z + 1.62, mix(i / 2), 2.6); solid(S.x + .2, z - 1.85, S.x + 1.9, z - 1.65, 3); solid(S.x + .2, z + 1.65, S.x + 1.9, z + 1.85, 3);
    q.wall({ x: S.x + .235, z: z + 7.6, tx: 0, tz: -1, nx: 1, nz: 0 }, 0, 5, y + 1.6, y + 2.45, 0, UV.small, [1, 1, 1], 1.4, ON);
    for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(-385.6, S.x + 3.4, u), Z = lerp(-216.5, z, u * u * (3 - 2 * u)); g.flat(x - .32, Z - .32, x + .32, Z + .32, y + .012, UVW, mix(u), 1.9, ON); } }
  for (const [x, z] of SEATS) { bx(g, x - .3, y + .06, z - 1.3, x + .3, y + .46, z + 1.3, '#2c333f'); bx(g, x - .31, y + .38, z - 1.31, x + .31, y + .42, z + 1.31, z < -239 ? B : A, 2.2, 'FBLR'); }
  { const [a, b] = WAY; for (const z of [a + 1.1, b - 1.1]) { g.cyl(PROM.x0 - .25, y, y + .82, z, .09, .09, 10, col('#6f787f')); g.cyl(PROM.x0 - .25, y + .82, y + .88, z, .095, .095, 10, col(E), 3, ON); } for (const [z, c] of [[a + .2, A], [b - .2, B]]) { bx(g, -376.76, y, z - .16, -376.44, y + 4.2, z + .16, '#1a1f2b'); bx(g, -376.78, y + .4, z - .03, -376.42, y + 4.1, z + .03, c, 2.6); } bx(g, -376.76, y + 4.2, a, -376.44, y + 5.0, b, '#0a0c12'); bx(g, -376.78, y + 4.16, a, -376.42, y + 4.2, b, E, 2.6); q.wall({ x: -376.42, z: b - .3, tx: 0, tz: -1, nx: 1, nz: 0 }, 0, b - a - .6, y + 4.26, y + 4.95, 0, [0, .36, 1, .98], [1, 1, 1], 1.4, ON); }
  LAMPS.push([S.x + 3, y + 3, S.z - DOOR.x], [S.x + 3, y + 3, S.z - 26]);
  // ---- the room, and what you see of it from far off
  const Bd = { I: [F.x0, F.z0, F.x1 + .1, F.z1], pil: [], land: 1, d: 'mid', rooms: [], arena: 1, zap: 1 }, R = Interiors.rec({ key: 'laser', x: S.x, z: S.z, yaw: S.yaw, w: S.w, D: S.D, H: S.H, fy: y + .02, seed: 47, big: 1, bare: 1, lit: 1, late: 0, b: Bd }); Bd.rooms.push(R); city.rooms.push(R); solid(...Bd.I, T).b = Bd;
  const s = new GB(); s.box(f, DOOR.x - DOOR.hw, DOOR.x + DOOR.hw, y, y + DOOR.h, -.12, -.06, UVW, col('#1a1430'), .5, 'F', ON); s.box(f, SLIT[0], SLIT[1], y + SLIT[2], y + SLIT[3], -.12, -.06, UVW, col('#1c1440'), .7, 'F', ON); for (let i = 0; i < 9; i++) { const u = lerp(SLIT[0] + 1, SLIT[1] - 1, i / 8); s.box(f, u - .05, u + .05, y + SLIT[2], y + SLIT[3], -.06, -.04, UVW, mix(i / 8), 1.8, 'F', ON); } R.nzh = NAMES[0]; R.shut = new THREE.Mesh(s.build(), mats.c); scene.add(R.shut);
  return { mesh: add(g, mats.c, 'Blackout'), words: add(q, M, 'signs of Blackout'), room: R };
}
void sin; void cos; void PI;

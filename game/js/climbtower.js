// The climbing tower on the river, from outside: a deck of its own, three walls with holds that glow, a neon climber on the side that looks at the water, and three bells on top.
import { THREE, GB, col, rng, UVW } from './core.js';
import { material } from './render.js';
import { canvasTex, FONT } from './paint.js';
import { sheets } from './lean.js';
import { CITY } from './where.js';
import { PROM, solid } from './plan.js';
import { lm, LAMPS } from './city.js';
import { LOOK } from './arena.js';
import { PLAT as D, WALK, PY as Y, TOWER as T, FACE, ROUTES, LANE, RUNG, at } from './climbplan.js';

const { sin, cos, hypot, min, max, PI } = Math, ON = [2, 0], [A, B, E] = LOOK, C = c => typeof c === 'string' ? col(c) : c, lerp = (a, b, t) => a + (b - a) * t;
const bx = (g, x0, y0, z0, x1, y1, z1, c, em = 0, f = 'FBLRTU') => g.box({ x: x0, z: z0, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, x1 - x0, y0, y1, 0, z1 - z0, UVW, C(c), em, f, em ? ON : [0, 0], UVW, em);
export const NAMES = { taipei: ['抓緊', 'HOLD ON'], seoul: ['꽉 잡아', 'HOLD ON'], shanghai: ['抓紧', 'HOLD ON'] }[CITY];
export const TOP = Y + T.H, BELLS = [['e', -1.75], ['e', 1.95], ['n', -.1]];
/** where you stand at the top of a wall, u meters from its middle */
export const above = (f, u) => f === 'e' ? [T.x + T.r - .8, T.z - u] : f === 'n' ? [T.x - u, T.z - T.r - T.lean + .8] : [T.x + u, T.z + T.r - .8];

/** before the ground is made: what you stand on and what stops you */
export function layTower(city) {
  const g = city.ground; g.flat(D.x0, D.z0, D.x1, D.z1, Y, UVW, col('#666c72'), 0, [5, 0]); g.flat(D.x1, WALK[0], PROM.x0, WALK[1], Y, UVW, col('#767b81'), 0, [5, 0]);
  const side = (x0, z0, x1, z1) => solid(x0, z0, x1, z1, 1.25), [a, b] = WALK; side(D.x0 - .3, D.z0, D.x0 + .12, D.z1); side(D.x0, D.z0 - .3, D.x1, D.z0 + .12); side(D.x0, D.z1 - .12, D.x1, D.z1 + .3); side(D.x1 - .12, D.z0, D.x1 + .3, a); side(D.x1 - .12, b, D.x1 + .3, D.z1); side(D.x1, a - .3, PROM.x0 + .4, a + .12); side(D.x1, b - .12, PROM.x0 + .4, b + .3);
  for (let z = a + 1.1; z < b - .6; z += (b - a - 2.2) / 2) solid(PROM.x0 - .35, z - .1, PROM.x0 - .15, z + .1, 1);
  solid(T.x - T.r, T.z - T.r, T.x + T.r, T.z + T.r, TOP); for (const s of [-1, 1]) solid(D.x1 - 1.3, T.z + s * 6.6 - 1.2, D.x1 - .7, T.z + s * 6.6 + 1.2, .5);
  for (const [x, z, r, c, k] of [[T.x + 6.4, T.z, 9, '#ffe6c4', .95], [T.x + 10, T.z + 4, 7, A, .5], [T.x, T.z - 7, 8, '#ffd0e4', .75], [T.x, T.z + 7, 8, '#dff2ff', .9], [T.x - 7, T.z, 7, B, .5], [-380.5, T.z, 7, '#ffe2b8', .6]]) lm.spot(x, z, r, c, k);
}
/** the names of things, on one sheet */
function sheet() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), F = CITY === 'seoul' ? 'round' : 'sans', f = (k, px) => g.font = FONT[k].replace('{}', px) + ', "Helvetica Neue", Arial, sans-serif'; g.fillStyle = '#05070b'; g.fillRect(0, 0, 1024, 512); g.textBaseline = 'middle'; g.textAlign = 'center';
  g.shadowColor = A; g.shadowBlur = 24; g.fillStyle = '#f6fbff'; f(F, 168); while (g.measureText(NAMES[0]).width > 460) f(F, parseInt(g.font.match(/(\d+)px/)[1]) - 6); g.fillText(NAMES[0], 250, 122); g.shadowColor = B; f('sans', 92); g.fillText(NAMES[1], 760, 122); g.shadowBlur = 0;
  ROUTES.forEach((r, i) => { const x = i * 341; g.fillStyle = r.c; g.fillRect(x + 6, 262, 329, 240); g.fillStyle = '#0a0d12'; g.fillRect(x + 16, 272, 309, 220); g.fillStyle = r.c; f(F, 84); g.fillText(r.zh, x + 170, 348); g.fillStyle = '#f2f6fa'; f('sans', 34); g.fillText(r.n, x + 170, 436); });
  const t = canvasTex(c); sheets.push(t); return t;
}
const UV = { sign: [0, .52, 1, 1], tag: i => [(i * 341 + 6) / 1024, 1 - 502 / 512, (i * 341 + 335) / 1024, 1 - 262 / 512] };

export function buildTower(scene, mats) {
  const g = new GB(), q = new GB(), r = rng(904), y = Y, add = (G, m) => { const o = new THREE.Mesh(G.build(), m); scene.add(o); return o; }, tex = sheet(), M = material({ map: tex });
  // ---- the deck: steel edge, a line of light, a rail, piles
  const [wa, wb] = WALK, ED = [[D.x0, D.z0, D.x1, D.z0, 0, -1], [D.x0, D.z1, D.x1, D.z1, 0, 1], [D.x0, D.z0, D.x0, D.z1, -1, 0], [D.x1, D.z0, D.x1, wa, 1, 0], [D.x1, wb, D.x1, D.z1, 1, 0], [D.x1, wa, PROM.x0, wa, 0, -1], [D.x1, wb, PROM.x0, wb, 0, 1]];
  for (const [x0, z0, x1, z1, nx, nz] of ED) { const L = hypot(x1 - x0, z1 - z0), h = nz !== 0, P = (o0, o1, y0, y1, c, em, f) => h ? bx(g, x0, y0, min(z0 + nz * o0, z0 + nz * o1), x1, y1, max(z0 + nz * o0, z0 + nz * o1), c, em, f) : bx(g, min(x0 + nx * o0, x0 + nx * o1), y0, z0, max(x0 + nx * o0, x0 + nx * o1), y1, z1, c, em, f); P(0, .16, -1.1, y + .012, '#3a4149'); P(.16, .2, -.12, -.06, h ? A : B, 2.6); P(-.02, .05, y + 1.1, y + 1.16, '#c4ccd2'); P(0, .03, y + 1.07, y + 1.1, h ? B : A, 2.2); P(0, .025, y + .2, y + .95, '#38505f', .05, 'FBLR'); const n = max(1, Math.round(L / 2.2)); for (let i = 0; i <= n; i++) { const t = i / n, X = lerp(x0, x1, t) + nx * .01, Z = lerp(z0, z1, t) + nz * .01; bx(g, X - .035, y, Z - .035, X + .035, y + 1.1, Z + .035, '#7f898f', 0, 'FBLR'); } }
  for (const [x, z] of [[D.x0 - .9, D.z0 + 4], [D.x0 - .9, D.z1 - 4], [D.x1 + .9, D.z0 + 2.4], [D.x1 + .9, D.z1 - 2.4]]) { g.cyl(x, -2, 3.0, z, .36, .36, 14, col('#59636b')); g.cyl(x, 3.0, 3.12, z, .4, .4, 14, col(A), 2.6, ON); g.cyl(x, 3.12, 3.8, z, .36, .05, 14, col('#c9d2d8')); g.cyl(x, .3, .75, z, .54, .54, 14, col('#22272c')); }
  for (let z = wa + 1.1; z < wb - .6; z += (wb - wa - 2.2) / 2) { g.cyl(PROM.x0 - .25, y, y + .82, z, .09, .09, 10, col('#8f979c')); g.cyl(PROM.x0 - .25, y + .82, y + .88, z, .095, .095, 10, col(E), 3, ON); }
  for (const s of [wa + .2, wb - .2]) { bx(g, -376.76, y, s - .16, -376.44, y + 4.2, s + .16, '#20262e'); bx(g, -376.78, y + .4, s - .03, -376.42, y + 4.1, s + .03, s < T.z ? A : B, 2.6); } bx(g, -376.76, y + 4.2, wa, -376.44, y + 4.5, wb, '#20262e'); bx(g, -376.78, y + 4.3, wa + .3, -376.42, y + 4.36, wb - .3, E, 2.6);
  // where you land: rubber in two shades, with a line of light round it
  const mat = (x0, z0, x1, z1, c, d, e) => { const nx = Math.round((x1 - x0) / 1.3), nz = Math.round((z1 - z0) / 1.3), X = i => lerp(x0, x1, i / nx), Z = i => lerp(z0, z1, i / nz); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) g.flat(X(i), Z(j), X(i + 1), Z(j + 1), y + .012, UVW, C((i + j) % 2 ? c : d), .05, [0, 0]); for (const [a, b, f, h] of [[x0, z0, x1, z0 + .06], [x0, z1 - .06, x1, z1], [x0, z0 + .06, x0 + .06, z1 - .06], [x1 - .06, z0 + .06, x1, z1 - .06]]) g.flat(a, b, f, h, y + .022, UVW, C(e), 2, ON); };
  mat(T.x + T.r + .02, T.z - 4.1, T.x + T.r + 3.4, T.z + 4.1, '#2c4a5c', '#2a4152', A); mat(T.x - 4.1, T.z - T.r - 4.2, T.x + 4.1, T.z - T.r - .02, '#5a2f4a', '#4d2a42', '#ff4fa8'); mat(T.x - 4.1, T.z + T.r + .02, T.x + 4.1, T.z + T.r + 3.4, '#3d3f58', '#35374f', B);
  for (const s of [-1, 1]) { const z = T.z + s * 6.6; bx(g, D.x1 - 1.3, y, z - 1.2, D.x1 - .7, y + .46, z + 1.2, '#d4dade'); bx(g, D.x1 - 1.32, y + .06, z - 1.22, D.x1 - .68, y + .1, z + 1.22, s < 0 ? A : B, 2.2); }

  // ---- the walls. They're made of plates, lit from below
  const P = (k, u, v, w = 0) => at(FACE[k], u, v, w), tri = (a, b, c, co, em) => g.quad(a, b, c, c, UVW, co, em, [0, 0]);
  const plates = (k, tone) => { const L = FACE[k].L, nu = 6, nv = 12; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = -T.r + i * T.r * 2 / nu, u1 = u0 + T.r * 2 / nu, v0 = j * L / nv, v1 = v0 + L / nv, h = r(), c = col(tone[(i * 5 + j * 3) % 7 < 2 ? 1 : (i + j * 2) % 5 === 0 ? 2 : 0]).map(q => q * (.92 + h * .16)); g.quad(P(k, u0, v0), P(k, u1, v0), P(k, u1, v1), P(k, u0, v1), UVW, c, .1 + .3 * Math.exp(-v0 / 5) + .1 * v0 / L, [0, 0]); } };
  plates('e', ['#46566a', '#3a485c', '#55677c']); plates('n', ['#5a4a68', '#4a3d58', '#6b587a']); plates('s', ['#4c5470', '#414862', '#5a6384']);
  { const x0 = T.x - T.r, z0 = T.z - T.r, z1 = T.z + T.r, n = 9; for (let i = 0; i < n; i++) { const y0 = Y + i * T.H / n, y1 = Y + (i + 1) * T.H / n; g.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], UVW, col(i % 2 ? '#1d2430' : '#212a37'), .06, [0, 0]); } } // the back
  for (const s of [-1, 1]) { const x = T.x + s * T.r, z = T.z - T.r, a = [x, Y, z], b = [x, TOP, z], c = [x, TOP, z - T.lean]; s > 0 ? tri(a, c, b, col('#3a485c'), .16) : tri(a, b, c, col('#1f2733'), .08); } // what the north wall leans out from
  // shapes that stick out of the walls, where there's no hold in the way
  const used = { e: ROUTES[0].H.concat(ROUTES[1].H), n: ROUTES[2].H.slice() }; for (const k of ['e', 'n']) { let n = 0; for (let t = 0; t < 160 && n < 11; t++) { const s = r.range ? r.range(.32, .62) : .32 + r() * .3, u = (r() * 2 - 1) * (T.r - s - .1), v = .9 + r() * (FACE[k].L - 2.2); if (used[k].some(h => hypot(h.u - u, h.v - v) < s + .2)) continue; used[k].push({ u, v }, { u: u + s * .6, v }, { u: u - s * .6, v }); n++; const m = 3 + (r() * 2 | 0), a0 = r() * 6, V = Array.from({ length: m }, (_, i) => P(k, u + cos(a0 + i * PI * 2 / m) * s, v + sin(a0 + i * PI * 2 / m) * s)), O = P(k, u + (r() - .5) * s * .4, v + (r() - .5) * s * .4, s * .5), c = [A, B, E][n % 3]; for (let i = 0; i < m; i++) { tri(V[i], V[(i + 1) % m], O, col(c).map(q => q * .34 + .08), .16 + .1 * (i % 2)); g.limb(V[i], O, .012, .012, col(c), 2, ON, 4); } } }
  // the holds
  const ico = new THREE.IcosahedronGeometry(1, 1), m4 = new THREE.Matrix4(), bas = new THREE.Matrix4(), spin = new THREE.Matrix4(), V3 = a => new THREE.Vector3(...a), hold = (k, h, c, em) => { const f = FACE[k], s = [.115, .085, .13][h.k], p = P(k, h.u, h.v, .02); bas.makeBasis(V3(f.r), V3(f.u), V3(f.n)); spin.makeRotationZ(h.i * 1.7 % 6); m4.copy(bas).multiply(spin).scale(new THREE.Vector3(s * (h.k === 1 ? 1.7 : 1.15), s * (h.k === 1 ? .62 : .9), h.k === 2 ? .075 : .1)).setPosition(...p); g.geo(ico, m4, C(c), em, [2, 0]); };
  for (const R of ROUTES) for (const h of R.H) if (!h.bonus && h.blink === undefined) hold(R.face, h, R.c, [.62, .5, .42][h.k]);
  LANE.forEach((u, i) => { for (const h of RUNG) hold('s', { ...h, u: h.u + u, k: 0 }, i ? '#38a0ff' : '#ff4a5a', .6); const p = P('s', u, 15.05, .03); g.geo(new THREE.CylinderGeometry(.24, .24, .08, 24).rotateX(PI / 2), new THREE.Matrix4().setPosition(...p), col('#f4f8ff'), 1.1, ON); });
  // light along the edges, between the lanes, and round the top
  const line = (k, u0, v0, u1, v1, c, w = .03, em = 2.6) => g.limb(P(k, u0, v0, w), P(k, u1, v1, w), .028, .028, col(c), em, ON, 6);
  for (const [k, c, d] of [['e', A, B], ['s', B, E], ['n', '#ff4fa8', A]]) { const L = FACE[k].L, e = T.r - .04; line(k, -e, .1, -e, L, c); line(k, e, .1, e, L, d); line(k, -e, L - .02, e, L - .02, c); } line('s', 0, .3, 0, FACE.s.L - .4, '#ffffff', .03, 1.2);
  for (const u of [-3.62, 3.62]) for (let i = 0; i < 24; i++) g.limb(P('s', u - .12, 1 + i * .6, .03), P('s', u + .12, 1.12 + i * .6, .03), .016, .016, col(u < 0 ? '#ff4a5a' : '#38a0ff'), 1.6, ON, 4);
  // the river side: somebody climbing, nine meters tall
  { const X = T.x - T.r - .07, L = (a, b, c, w = .07) => g.limb([X, Y + a[1], T.z + a[0]], [X, Y + b[1], T.z + b[0]], w, w, col(c), 3, ON, 7), H = [-.1, 11.4]; for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, b = (i + 1) / 18 * PI * 2; L([H[0] + cos(a) * .72, H[1] + sin(a) * .72], [H[0] + cos(b) * .72, H[1] + sin(b) * .72], A); } const S = [.15, 10.2], K = [.5, 7], U = (a, b, c, d) => { L(a, b, d); L(b, c, d); }; L(S, K, B); U(S, [1.5, 11.2], [1.7, 13], B); U(S, [-1.3, 9.6], [-2.3, 10.9], B); U(K, [2.1, 6.2], [1.5, 4.4], A); U(K, [-1.2, 6.6], [-1.7, 4.9], A); for (const [z, h, c] of [[1.7, 13.4, E], [-2.5, 11.3, E], [1.5, 4, E], [-1.8, 4.5, E], [2.6, 8.8, A], [-3, 7.6, B], [.2, 14.2, B], [-.4, 2.6, A]]) g.ball(X, Y + h, T.z + z, .2, col(c), 2.6, ON, 1, 10); }

  // ---- on top
  { const x0 = T.x - T.r - .3, x1 = T.x + T.r, z0 = T.z - T.r - T.lean, z1 = T.z + T.r; bx(g, x0, TOP, z0, x1, TOP + .16, z1, '#39424e', .06); g.flat(x0 + .2, z0 + .2, x1 - .2, z1 - .2, TOP + .168, UVW, col('#525c68'), .12, [0, 0]); for (const [a, b, c, d, e] of [[x0, z0 - .02, x1 + .02, z0 + .03, '#ff4fa8'], [x0, z1 - .03, x1 + .02, z1 + .02, B], [x1 - .03, z0, x1 + .02, z1, A]]) bx(g, a, TOP + .1, b, c, TOP + .19, d, e, 2.6);
    // a rail on the side nobody climbs, a mast, and the name
    for (let i = 0; i <= 6; i++) g.cyl(x0 + .1, TOP, TOP + 1.1, lerp(z0 + .2, z1 - .2, i / 6), .03, .03, 6, col('#8f989f')); g.limb([x0 + .1, TOP + 1.1, z0 + .2], [x0 + .1, TOP + 1.1, z1 - .2], .035, .035, col(A), 1.8, ON, 6);
    for (const z of [T.z - 3.4, T.z + 3.4]) bx(g, T.x - 3.3, TOP, z - .1, T.x - 3.1, TOP + 2.6, z + .1, '#2a323c'); const X = T.x - 3.0, zs = 4.7, h0 = TOP + 2.2, h1 = h0 + 2.36; bx(g, X - .24, h0, T.z - zs, X, h1, T.z + zs, '#10151c'); for (const h of [h0 - .06, h1]) bx(g, X - .26, h, T.z - zs - .05, X + .03, h + .06, T.z + zs + .05, h > h0 ? A : B, 2.8); q.quad([X + .012, h0 + .03, T.z + zs - .03], [X + .012, h0 + .03, T.z - zs + .03], [X + .012, h1 - .03, T.z - zs + .03], [X + .012, h1 - .03, T.z + zs - .03], UV.sign, [1, 1, 1], 1.4, ON);
    g.cyl(T.x - 3.2, h1, h1 + 4.2, T.z, .07, .03, 6, col('#c9d2d8')); g.ball(T.x - 3.2, h1 + 4.3, T.z, .14, col('#ff3a2a'), 5, ON, 1, 8);
    for (const [k, u] of BELLS) { const [x, z] = above(k, u - .62), b = [x, TOP + 1.62, z]; g.cyl(x, TOP + .16, TOP + 2.05, z, .035, .03, 8, col('#c9d2d8')); const e = k === 'e' ? [x, TOP + 2.02, z - .34] : [x - .34, TOP + 2.02, z]; g.limb([x, TOP + 2.02, z], e, .024, .024, col('#c9d2d8'), 0, [0, 0], 6); g.cyl(e[0], TOP + 1.7, TOP + 1.92, e[2], .13, .05, 12, col('#e0a83a'), .5, [2, .3]); g.cyl(e[0], TOP + 1.92, TOP + 2.02, e[2], .02, .02, 5, col('#e0a83a'), .3); g.ball(e[0], TOP + 1.69, e[2], .035, col('#8a5a1a'), .1); } }
  // what each climb is called, where it begins
  ROUTES.forEach((R, i) => { const u = [-1.98, 1.72, .02][i], w = .52, a = P(R.face, u - w, .28, .03), b = P(R.face, u + w, .28, .03), c = P(R.face, u + w, 1.04, .03), d = P(R.face, u - w, 1.04, .03); q.quad(a, b, c, d, UV.tag(i), [1, 1, 1], 1.2, ON); });
  // lights that stand on the deck and point up
  for (const [x, z, X, Z] of [[T.x + 8.6, T.z - 5.6, T.x + 4.1, T.z - 2], [T.x + 8.6, T.z + 5.6, T.x + 4.1, T.z + 2], [T.x + 5.4, T.z + 8.2, T.x + 2, T.z + 4.1], [T.x + 5.6, T.z - 8.4, T.x + 2, T.z - 4.5]]) { g.cyl(x, y, y + .3, z, .16, .13, 10, col('#2a3038')); const d = hypot(X - x, Z - z), f = [(X - x) / d, (Z - z) / d]; g.limb([x, y + .36, z], [x + f[0] * .16, y + .56, z + f[1] * .16], .15, .19, col('#3a424c'), 0, [0, 0], 10); g.ball(x + f[0] * .2, y + .62, z + f[1] * .2, .15, col('#f4f8ff'), 5, ON, .8, 8); solid(x - .2, z - .2, x + .2, z + .2, .6); LAMPS.push([x + f[0] * .2, y + .7, z + f[1] * .2]); }
  return { deck: add(g, mats.c), words: add(q, M), tex };
}

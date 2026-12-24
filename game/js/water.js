// Water that isn't the wide river: the stream sunk into the middle of Seoul, Suzhou Creek in Shanghai, and every bridge over them. Taipei has none.
// plan.js knows where the ground is cut away and how high every bridge is. This draws it, and puts up the walls that keep you out of it.
import { THREE, GB, col, mul, UVW, TAU, lerp, clamp } from './core.js';
import { SINKS, BRIDGE, PROM, solid, level } from './plan.js';
import { block, bricks, rail, steps, ON } from './land.js';
import { LAND_SEOUL } from './land_seoul.js';
import { LAND_SHANGHAI } from './land_shanghai.js';
import { lm, LAMPS } from './city.js';
import { PAPERS } from './papers.js';

const STONE = '#8f8a80', DARKER = '#7d786f', COPE = '#a8a398';
/** put a landmark down: x, z, which way it faces (0 is +z), and how big. Its walls, lamps and named spots turn with it */
export function set(scene, mats, L, x, z, a = 0, o = {}) {
  const k = o.k || 1, m = new THREE.Mesh(L.g.build(), mats.s), c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)), P = (u, v) => [x + (u * c + v * s) * k, z + (-u * s + v * c) * k]; m.position.set(x, o.y || 0, z); m.rotation.y = a; m.scale.setScalar(k); scene.add(m);
  if (!o.ghost) for (const [x0, z0, x1, z1, h] of L.solids) { const p = P(x0, z0), q = P(x1, z1); solid(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), h * k + (o.y || 0), o.y > 1 ? o.y - .5 : undefined); }
  for (const [u, v, r, h, e] of L.lamps) lm.spot(...P(u, v), r * k, h, e);
  for (const [u, y, v, nx, nz, ...q] of L.papers || []) { const p = P(u, v); PAPERS.push([p[0], y * k + (o.y || 0), p[1], nx * c + nz * s, -nx * s + nz * c, ...q]); }
  const p = P(L.box[0], L.box[1]), q = P(L.box[2], L.box[3]); return { m, P, at: Object.fromEntries(Object.entries(L.at || {}).map(([n, v]) => [n, v.length > 1 ? P(v[0], v[1]) : v])), box: [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])] };
}
export function water(scene, mats, city) {
  if (!SINKS.length && !BRIDGE) return; const g = new GB(), gd = city.ground, bulbs = [];
  const flat = (x0, z0, x1, z1, y, c, k) => gd.flat(x0, z0, x1, z1, y, UVW, col(c), 0, [k, 0]);
  for (const s of SINKS) {
    const long = s.x1 - s.x0 > s.z1 - s.z0 ? 1 : 0, D = -s.y, over = (s.over || []).filter(o => o.h !== long).sort((a, b) => a.a - b.a), [a0, a1] = long ? [s.x0, s.x1] : [s.z0, s.z1];
    // the walls on both sides: courses of stone, a coping, and one line of light under it
    for (const e of [0, 1]) { const f = long ? { x: e ? s.x1 : s.x0, z: e ? s.z1 : s.z0, tx: e ? -1 : 1, tz: 0, nx: 0, nz: e ? -1 : 1 } : { x: e ? s.x1 : s.x0, z: e ? s.z0 : s.z1, tx: 0, tz: e ? 1 : -1, nx: e ? -1 : 1, nz: 0 }, L = a1 - a0; bricks(g, f, 0, L, s.y - .6, 0, 0, STONE, DARKER, .52);
      const at = t => long ? (e ? s.x1 - t : t - s.x0) : e ? t - s.z0 : s.z1 - t; let p = a0; const run = (p, q) => { if (q - p < 1) return; const u = Math.min(at(p), at(q)), v = Math.max(at(p), at(q)); g.box(f, u, v, 0, .95, -.32, 0, UVW, col(COPE), 0, 'FBLR'); g.box(f, u, v, .95, 1.06, -.38, .06, UVW, col('#b8b3a8'), 0, 'FBLRTU'); g.box(f, u, v, -.3, -.24, .02, .07, UVW, col(s.wet ? '#ffb46a' : '#5ad0ff'), 2, 'FTU', ON); const c = long ? (e ? s.z1 : s.z0) : e ? s.x1 : s.x0, o = e ? [0, .4] : [-.4, 0]; long ? solid(p, c + o[0], q, c + o[1], 1.1) : solid(c + o[0], p, c + o[1], q, 1.1); long ? solid(p, c - .3, q, c + .3, -.5) : solid(c - .3, p, c + .3, q, -.5); };
      for (const o of over) { const gap = o.steps && !e ? 2 : 0; run(p, o.a); p = o.b + gap; if (gap) solid(s.x0 - .3, o.b + gap, s.x0 + .02, a1, -.5); } run(p, a1); }
    if (!long) for (const [z, n] of [[s.z0, 1], [s.z1, -1]]) { const f = { x: n > 0 ? s.x0 : s.x1, z, tx: n, tz: 0, nx: 0, nz: n }, L = s.x1 - s.x0; bricks(g, f, 0, L, s.y - .6, 0, 0, STONE, DARKER, .52); g.box(f, 0, L, 0, .95, -.32, 0, UVW, col(COPE), 0, 'FBLR'); g.box(f, 0, L, .95, 1.06, -.38, .06, UVW, col('#b8b3a8'), 0, 'FBLRTU'); solid(s.x0, z - .3, s.x1, z + .3, 1.1); solid(s.x0, z - .3, s.x1, z + .3, -.5); }
    if (s.wet) { flat(s.x0, s.z0, s.x1, s.z1, s.y, '#14211f', 3); creek(g, s, over); }
    else stream(g, s, flat, bulbs);
    // bridges: the road and the pavement on top, and whatever holds them up
    for (const o of over) { const R = o.r, m = R.truss ? 6.1 : R.w / 2, F = (u0, v0, u1, v1, y, c, k) => long ? flat(u0, v0, u1, v1, y, c, k) : flat(v0, u0, v1, u1, y, c, k), [b0, b1] = long ? [s.z0, s.z1] : [s.x0, s.x1], W = o.b - o.a, mid = [(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2]; F(R.c - m, b0, R.c + m, b1, 0, '#34363b', 0); for (const [p, q] of [[o.a, R.c - m], [R.c + m, o.b]]) { F(p, b0, q, b1, .14, '#8b8a8c', 1); const x = p === o.a ? q : p, n = p === o.a ? 1 : -1; const w = long ? { x, z: n > 0 ? b1 : b0, tx: 0, tz: -n, nx: n, nz: 0 } : { x: n > 0 ? b0 : b1, z: x, tx: n, tz: 0, nx: 0, nz: n }; gd.wall(w, 0, b1 - b0, 0, .14, 0, UVW, col('#b9b6ad'), 0, [2, 0]); }
      if (R.truss) { set(scene, mats, LAND_SHANGHAI.waibaidu(b1 - b0 + 1, 18.4, 0), R.c, mid[1], 0, { y: -.02 }); continue; }
      if (long) { creekBridge(g, R.c, mid[1], W, b1 - b0, s.y, bulbs); continue; }
      set(scene, mats, LAND_SEOUL.streambridge(W, b1 - b0, -s.y), mid[0], R.c, 0, { y: -.02, ghost: !o.steps }); for (const z of [o.a, o.b]) { solid(o.steps && z === o.b ? s.x0 + 2.4 : s.x0, z - .2, s.x1, z + .2, 1.2); }
      for (const u of [-1, 1]) for (const v of [0, 1, 2, 3]) { const x = mid[0] + u * (b1 - b0) / 6, z = o.a + 1.4 + v * (W - 2.8) / 3; solid(x - .45, z - .45, x + .45, z + .45, -.7); } lm.spot(mid[0], R.c, 9, '#5ad0ff', .2);
      if (o.steps) { solid(s.x0 + 2.2, o.b + 1, s.x0 + 2.4, o.b + 4, 1.1); solid(s.x0 + 2.2, o.b + 1, s.x0 + 2.4, o.b + 9.4, -.4); solid(s.x0, o.b + .7, s.x0 + 2.3, o.b + 1, -1.4); } }
  }
  if (BRIDGE) wide(scene, mats, city, g);
  for (const [x, y, z, r, c, k] of bulbs) { lm.spot(x, z, r, c, k); if (y > 1) LAMPS.push([x, y, z]); }
  const m = new THREE.Mesh(g.build(), mats.s); scene.add(m); return m;
}
/** a path on each side of moving water, stepping stones, reeds, and small lights at your feet */
function stream(g, s, flat, bulbs) {
  const w = 4.4, cx = (s.x0 + s.x1) / 2, y = s.y; flat(s.x0, s.z0, s.x0 + w, s.z1, y, '#7a766c', 5); flat(s.x1 - w, s.z0, s.x1, s.z1, y, '#7a766c', 5); flat(s.x0 + w, s.z0, s.x1 - w, s.z1, y - .05, '#10201f', 3);
  for (const e of [-1, 1]) { const x = cx + e * (s.x1 - s.x0 - w * 2) / 2; for (let z = s.z0 + 1, i = 0; z < s.z1 - 1; z += 1.7, i++) { const h = (i * 7919) % 97 / 97; if (h < .82) g.cube(x + e * (.1 + h * .12), y + .02, z, .7 + h * .5, .3 + h * .16, 1.3 + h * .3, col(['#8d887c', '#7b776d', '#99948a'][i % 3])); if (h > .45) for (let k = 0; k < 4; k++) { const a = i * 2.4 + k * 1.7, X = x - e * (.25 + k * .1), H = .5 + ((i + k) * 31 % 17) / 17 * .7; g.limb([X, y - .05, z + k * .16], [X + Math.cos(a) * .22, y + H, z + k * .16 + Math.sin(a) * .22], .018, .006, col(k % 2 ? '#4f7a42' : '#6a8a4a'), 0, undefined, 3); } }
    for (let z = s.z0 + 6; z < s.z1 - 4; z += 9) { const X = cx + e * ((s.x1 - s.x0) / 2 - .35); g.cube(X, y + .32, z, .16, .64, .16, col('#2a2d30')); g.cube(X - e * .09, y + .52, z, .03, .12, .12, col('#ffd9a0'), 4, ON); bulbs.push([cx + e * 5.6, y + .5, z, 6, '#ffd9a0', .5]); } }
  for (let z = s.z0 + 40; z < s.z1 - 20; z += 58) for (let i = 0; i < 6; i++) g.cube(cx - 3 + i * 1.2, y - .02, z + (i % 2) * .12, .85, .26, .95, col(i % 2 ? '#a09b8f' : '#928d82'));
  // where it begins: water comes down over steps, lit from below
  for (let i = 0; i < 5; i++) { block(g, cx - 3.4, s.z0, cx + 3.4, s.z0 + 5 - i, y - .1 + i * .8, y - .1 + (i + 1) * .8, '#6f6b62', 0, undefined, 'FTLR'); g.cube(cx, y + (i + 1) * .8 - .5, s.z0 + 5.03 - i, 6.4, .74, .04, col('#8fd8ff'), .9, ON); } bulbs.push([cx, y + 1, s.z0 + 6, 13, '#7ad0ff', .8]);
}
/** barges tied up along the creek, and the gate at the mouth that keeps the river's tide out */
function creek(g, s, over) {
  const y = s.y, cz = (s.z0 + s.z1) / 2, X = s.x0 - 2.5, H = 7.5; for (let i = 0; i <= 3; i++) { const z = lerp(s.z0, s.z1, i / 3); block(g, X - 3.5, z - 1.6, X + 2.6, z + 1.6, -3.4, H, '#8a867c'); block(g, X - 4, z - 2.1, X + 3.1, z + 2.1, H, H + .5, '#a8a398'); block(g, X - 2.6, z - 1.5, X + 1.8, z + 1.5, H + .5, H + 3.4, '#6f6b62'); for (const n of [-1, 1]) g.cube(X + (n > 0 ? 1.83 : -2.63), H + 2, z, .05, 1, 2, col('#ffdca8'), 1.1, ON); g.cube(X, H + 3.6, z, 5.6, .3, 3.8, col('#3f5a52')); solid(X - 3.5, z - 1.6, X + 2.6, z + 1.6, H); }
  for (let i = 0; i < 3; i++) { const z0 = lerp(s.z0, s.z1, i / 3) + 1.6, z1 = lerp(s.z0, s.z1, (i + 1) / 3) - 1.6; block(g, X - .5, z0, X + .5, z1, -3.4, 1.1, '#39505a'); for (let q = 0; q < 5; q++) block(g, X - .75, lerp(z0, z1, (q + .5) / 5) - .12, X + .75, lerp(z0, z1, (q + .5) / 5) + .12, -3.4, 1.2, '#2d4049'); block(g, X - .8, z0, X + .8, z1, 1.1, 1.3, '#4a626d'); g.cube(X + .82, .9, (z0 + z1) / 2, .04, .06, z1 - z0, col('#ff8a3a'), 2.2, ON); block(g, X - 2.4, z0, X + 1.6, z1, H - .9, H - .1, '#8a867c'); solid(X - .8, z0, X + .8, z1, 1.3); }
  const HULL = ['#2f3f4a', '#4a2f28', '#33413a', '#3a3440'], free = []; let p = s.x0 + 10; for (const o of over) { free.push([p, o.a - 6]); p = o.b + 6; } free.push([p, s.x1 - 6]);
  free.forEach(([a, b], i) => { for (let x = a + 13, k = 0; x < b - 12; x += 34, k++) { const e = (i + k) % 2 ? 1 : -1, z = e > 0 ? s.z1 - 4 : s.z0 + 4, L = 24, c = HULL[(i * 3 + k) % 4]; block(g, x - L / 2 + 2, z - 2.6, x + L / 2 - 2, z + 2.6, y - .5, y + 1.1, c, 0, undefined, 'FBLRT'); for (const n of [-1, 1]) { const P = (u, v, h) => [x + n * (L / 2 - 2 + u), h, z + v]; const q = [P(0, -2.6, y + 1.1), P(0, 2.6, y + 1.1), P(2.4, 1, y + 1.5), P(2.4, -1, y + 1.5)]; n > 0 ? g.quad(q[1], q[2], q[3], q[0], UVW, mul(col(c), 1.3)) : g.quad(q[0], q[3], q[2], q[1], UVW, mul(col(c), 1.3)); for (const v of [-1, 1]) { const a = P(0, v * 2.6, y - .5), b = P(2.4, v, y - .1), d = P(2.4, v, y + 1.5), f = P(0, v * 2.6, y + 1.1); n * v > 0 ? g.quad(a, b, d, f, UVW, col(c)) : g.quad(b, a, f, d, UVW, col(c)); } const a = P(2.4, -1, y - .1), b = P(2.4, 1, y - .1), d = P(2.4, 1, y + 1.5), f = P(2.4, -1, y + 1.5); n > 0 ? g.quad(b, a, f, d, UVW, col(c)) : g.quad(a, b, d, f, UVW, col(c)); }
    block(g, x - 7, z - 2, x + 4, z + 2, y + 1.1, y + 1.7, '#5a5348'); block(g, x + 5, z - 1.7, x + 9, z + 1.7, y + 1.1, y + 3.4, '#c9c6ba'); block(g, x + 4.7, z - 2, x + 9.3, z + 2, y + 3.4, y + 3.6, '#7a3a2a'); for (const n of [-1, 1]) g.cube(x + 7, y + 2.6, z + n * 1.72, 2.6, .7, .04, col('#ffd08a'), 1.2, ON); if (k % 2) for (let j = 0; j < 6; j++) g.cube(x - 6 + j * 1.6, y + 2.3, z, .5, .7, .03, col(['#d8d4c8', '#4a6a8a', '#a8433a', '#33383f'][j % 4])); lm.spot(x + 7, z, 8, '#ffcf8a', .35); } });
}
/** an ordinary bridge over the creek: low stone arches, a stone rail, globe lamps */
function creekBridge(g, x, z, W, L, y, bulbs) {
  const n = 3, w = L / n; block(g, x - W / 2, z - L / 2, x + W / 2, z + L / 2, -.7, -.02, '#85827a', 0, undefined, 'LRU');
  for (let i = 1; i < n; i++) block(g, x - W / 2 - .7, z - L / 2 + i * w - 1.1, x + W / 2 + .7, z - L / 2 + i * w + 1.1, y - .5, -.7, '#7d786f'); for (const e of [-1, 1]) { const X = x + e * W / 2; for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = (k + 1) / 8, h = t => -.7 - 1.5 * (1 - Math.sqrt(Math.max(0, 1 - (t * 2 - 1) ** 2))), za = z - L / 2 + i * w + .9 + t0 * (w - 1.8), zb = z - L / 2 + i * w + .9 + t1 * (w - 1.8); const q = [[X, h(t0), za], [X, h(t1), zb], [X, -.6, zb], [X, -.6, za]]; e < 0 ? g.quad(q[0], q[1], q[2], q[3], UVW, col('#958f84')) : g.quad(q[1], q[0], q[3], q[2], UVW, col('#958f84')); }
    block(g, X - .18, z - L / 2, X + .18, z + L / 2, -.1, .9, COPE); block(g, X - .26, z - L / 2, X + .26, z + L / 2, .9, 1.05, '#b8b3a8'); g.cube(X + e * .2, -.25, z, .05, .06, L, col('#ffb46a'), 2.2, ON); solid(X - .3, z - L / 2, X + .3, z + L / 2, 1.1);
    for (let i = 0; i <= 6; i++) { const Z = z - L / 2 + i * L / 6; block(g, X - .34, Z - .34, X + .34, Z + .34, -.1, 1.35, '#a39d90'); if (i % 2) { g.cyl(X, 1.35, 3.9, Z, .07, .05, 7, col('#23282c')); g.ball(X, 4.1, Z, .27, col('#ffe0a8'), 3.4, ON, 1, 9); bulbs.push([X - e * 2, 4, Z, 10, '#ffdca0', .5]); } } }
}
/** the long bridge over the Han: flat in the middle, a slope at each end */
function wide(scene, mats, city, g) {
  const B = BRIDGE, W = B.w, T = B.top, dark = '#33363a', gd = city.ground; for (let x = B.c, i = 0; x < B.b - .1; x += 50, i++) set(scene, mats, LAND_SEOUL.mapo(50, W, T), x + 25, B.z, Math.PI / 2, { ghost: 1 });
  for (const [p, q, a, b] of [[B.b, B.a, T, 0], [B.d, B.c, 0, T]]) { const n = 12; for (let i = 0; i < n; i++) { const x0 = lerp(p, q, i / n), x1 = lerp(p, q, (i + 1) / n), y0 = lerp(a, b, i / n), y1 = lerp(a, b, (i + 1) / n), z = B.z, m = W / 2, Q = (v0, v1, h, c, e = 0) => g.quad([x0, y0 + h, z + v1], [x1, y1 + h, z + v1], [x1, y1 + h, z + v0], [x0, y0 + h, z + v0], UVW, col(c), e);
      Q(-m + 3, m - 3, 0, dark); for (const e of [-1, 1]) { Q(e > 0 ? m - 3 : -m, e > 0 ? m : -m + 3, .22, '#7f7c74'); Q(e * (m - 3) - .12, e * (m - 3) + .12, .85, '#9aa0a2'); for (const n of [-1, 1]) { const zz = z + e * (m - 3) + n * .12, w = [[x0, y0, zz], [x1, y1, zz], [x1, y1 + .85, zz], [x0, y0 + .85, zz]]; n > 0 ? g.quad(...w, UVW, col('#8a9092')) : g.quad(w[1], w[0], w[3], w[2], UVW, col('#8a9092')); } const Z = z + e * (m - .1); for (const h of [.6, 1.1, 1.7]) g.limb([x0, y0 + .22 + h, Z], [x1, y1 + .22 + h, Z], .035, .035, col('#8d979c'), 0, undefined, 4); g.cyl(x0, y0 + .22, y0 + 1.95, Z, .04, .04, 5, col('#8d979c')); g.limb([x0, y0 - .3, z + e * (m + .1)], [x1, y1 - .3, z + e * (m + .1)], .06, .06, col('#6ab0ff'), 1.7, ON, 4); const s = [[x0, -1.5, z + e * m], [x1, -1.5, z + e * m], [x1, y1 + .22, z + e * m], [x0, y0 + .22, z + e * m]]; e > 0 ? g.quad(...s, UVW, col('#6f6c65')) : g.quad(s[1], s[0], s[3], s[2], UVW, col('#6f6c65'));
        if (i % 4 === 2) { const v = z + e * (m - 2.8); g.cyl(x0, y0, y0 + 8.4, v, .11, .07, 6, col('#8d9498')); g.limb([x0, y0 + 8.4, v], [x0, y0 + 9, v - e * 2], .06, .05, col('#8d9498'), 0, undefined, 5); g.cube(x0, y0 + 8.95, v - e * 2.2, .3, .1, 1, col('#ffc27a'), 3.2, ON); lm.spot(x0, v - e * 3, 11, '#ffc27a', .55); LAMPS.push([x0, y0 + 8.8, v - e * 2.2]); } }
      for (const v of [-.15, .15]) Q(v - .05, v + .05, .012, '#e0a92a', .05); if (i % 2) for (const v of [-3.6, 3.6]) Q(v - .07, v + .07, .012, '#e8e8e0', .05); } }
  for (const e of [-1, 1]) { const z = B.z + e * W / 2; solid(B.c, z - .25, B.b, z + .25, T + 1.9, T - 2.6); solid(B.d, z - .25, B.c, z + .25, T + 1.9); solid(B.b, z - .25, B.a, z + .25, T + 1.9); } // the rail, all the way over. Boats go under the middle
  // the road over the embankment at each end
  for (const [x0, x1, y] of [[B.a, PROM.x1, .155], [-632, B.d, .004]]) { gd.flat(Math.min(x0, x1), B.z - W / 2 + 3, Math.max(x0, x1), B.z + W / 2 - 3, y, UVW, col('#34363b'), 0, [0, 0]); for (const v of [-.15, .15]) gd.flat(Math.min(x0, x1), B.z + v - .05, Math.max(x0, x1), B.z + v + .05, y + .012, UVW, col('#e0a92a'), 0, [2, 0]); }
}

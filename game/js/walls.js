// The bare side walls of the buildings, wherever somebody can stand in front of one: real brick or plaster up to the first floor, a painting with light round it where there's room for one, and otherwise the back of somebody's life: a barred window, a steel door, the meters, posters.
import { THREE, GB, col, rng, sidesOf, UVW, TAU } from './core.js';
import { material } from './render.js';
import { canvasTex } from './paint.js';
import { solid, solidsNear, afoot } from './plan.js';
import { lm } from './city.js';
import { bush } from './leaves.js';
import { CARE, sheets } from './lean.js';
import { CITY } from './where.js';
import { sheet, ART, TILE } from './muralart.js';

const ON = [2, 0], { sin, cos, min, max, PI } = Math, C = { taipei: ['#14dcff', '#ff2a9a', '#ffc24a', '#4dffa0'], seoul: ['#5aa8ff', '#e8f2ff', '#ff5ac8', '#8a5aff'], shanghai: ['#ffb45a', '#ff5a3a', '#35f0d2', '#ff4a9a'] }[CITY];
/** what's drawn over each kind of picture in neon, in the picture's own 1024 by 512 */
const arc = (x, y, r, a = 0, b = TAU, n = 26) => Array.from({ length: n + 1 }, (_, i) => [x + cos(a + (b - a) * i / n) * r, y + sin(a + (b - a) * i / n) * r]), curl = x => Array.from({ length: 13 }, (_, i) => [x + sin(i * 1.04) * 17 * (i / 12 + .4), 196 - i * 11]);
const TUBE = {
  bird: [['#ffe9a8', arc(700, 230, 222, -PI * .98, PI * .1)]], bowl: [['#fff0d8', curl(210)], ['#fff0d8', curl(292)], ['#fff0d8', curl(376)], ['#ff4a3a', [[420, 268], [590, 20]]], ['#ff4a3a', [[458, 280], [634, 44]]]], cat: [['#ffe9a8', arc(800, 142, 122)], ['#ffb050', [[150, 176], [84, 196], [56, 256], [84, 326], [150, 356]]]],
  scooters: [['#ffe9a8', arc(512, 250, 202)]], words: [['#ffd23a', arc(806, 150, 114, PI * .2, PI * 1.36)]], waves: [['#ffb43a', arc(512, 330, 136, PI, TAU)], ['#ff6a4a', arc(512, 330, 230, PI, TAU)]], tiger: [['#ff5a3a', arc(800, 170, 156, -PI * .62, PI * .36)]], koi: [['#35f0d2', arc(330, 240, 228, PI * .55, PI * 1.5)], ['#35f0d2', arc(730, 290, 214, -PI * .4, PI * .5)]], crane: [['#fff0d8', arc(700, 230, 222, -PI * .4, PI * .5)]],
};
const moon = (x, y, r) => [...arc(x, y, r, -PI * .62, PI * .62, 20), ...arc(x + r * .52, y, r * .82, PI * .66, -PI * .66 , 16).slice(1)], boxy = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
/** drawings made of nothing but tubes, on a dark board: [which color, points] */
const LINES = {
  bowl: [[0, arc(420, 270, 220, 0, PI, 20)], [0, [[180, 270], [660, 270]]], [0, [[330, 484], [510, 484]]], [1, curl(330).map(([x, y]) => [x, y + 40])], [1, curl(420).map(([x, y]) => [x, y + 30])], [1, curl(510).map(([x, y]) => [x, y + 40])], [2, [[560, 262], [800, 50]]], [2, [[610, 262], [850, 80]]]],
  cat: [[0, [[372, 200], [360, 60], [452, 128], [572, 128], [664, 60], [652, 200]]], [0, arc(512, 260, 152, -.3, PI + .3, 22)], [1, arc(450, 236, 30, .3, PI - .3, 8)], [1, arc(574, 236, 30, .3, PI - .3, 8)], [2, arc(494, 306, 18, 0, PI, 7)], [2, arc(530, 306, 18, 0, PI, 7)], ...[-1, 1].flatMap(s => [0, 1, 2].map(i => [1, [[512 + s * 96, 290 + i * 18], [512 + s * 260, 266 + i * 42]]]))],
  waves: [...[0, 1, 2].flatMap(j => [0, 1, 2, 3, 4].map(i => [j, arc(150 + i * 170 + (j % 2) * 85, 480 - j * 74, 80, PI, TAU, 12)])), [2, arc(512, 210, 130, PI * .96, TAU + PI * .04, 20)], [1, arc(512, 210, 160, PI, TAU, 20)]],
  night: [[2, moon(220, 160, 100)], ...{ taipei: [[0, [[560, 490], [560, 420], [580, 420], ...[0, 1, 2, 3, 4].flatMap(i => [[574, 414 - i * 56], [566, 368 - i * 56]]), [606, 130], [606, 96], [620, 96], [620, 30], [620, 96], [634, 96], [634, 130], ...[4, 3, 2, 1, 0].flatMap(i => [[674, 368 - i * 56], [666, 414 - i * 56]]), [660, 420], [680, 420], [680, 490]]], [1, [[60, 490], [60, 400], [160, 400], [160, 340], [270, 340], [270, 430], [380, 430], [380, 370], [470, 370], [470, 490]]], [1, [[760, 490], [760, 360], [850, 360], [850, 420], [960, 420], [960, 490]]]], seoul: [[0, [[120, 490], [300, 400], [470, 310], [560, 270], [650, 310], [800, 396], [960, 490]]], [1, [[546, 266], [546, 150], [574, 150], [574, 266]]], [1, boxy(516, 110, 604, 150)], [2, [[560, 110], [560, 24]]], [1, [[60, 490], [60, 420], [150, 420], [150, 470]]]], shanghai: [[0, arc(560, 330, 62)], [0, arc(560, 160, 40)], [2, [[560, 120], [560, 24]]], [1, [[546, 268], [546, 198]]], [1, [[574, 268], [574, 198]]], [1, [[520, 380], [470, 490]]], [1, [[600, 380], [650, 490]]], [0, [[740, 490], [740, 150], [790, 80], [820, 150], [820, 490]]], [2, [[880, 490], [880, 230], [950, 190], [950, 490]]]] }[CITY]],
};
export const KIND = { taipei: ['bird', 'bowl', 'cat', 'scooters', 'words', 'waves'], seoul: ['tiger', 'bowl', 'cat', 'waves', 'words', 'bird'], shanghai: ['koi', 'bowl', 'cat', 'crane', 'words', 'waves'] }[CITY];

const uv = ([x, y, w, h], a = 0, b = 0, c = 1, d = 1) => { const i = 1.6, W = w - i * 2, H = h - i * 2; return [(x + i + W * a) / 2048, 1 - (y + i + H * (1 - b)) / 2048, (x + i + W * c) / 2048, 1 - (y + i + H * (1 - d)) / 2048]; };
const open = (x, z) => afoot(x, z) && !solidsNear(x, z).some(s => s.h > 1.6 && !(s.lo > 2.2) && x > s.x0 - .1 && x < s.x1 + .1 && z > s.z0 - .1 && z < s.z1 + .1);

/** every stretch of side wall at least three meters long with room to stand in front of it, where people can get to */
export function bare(blds) {
  const out = []; for (const B of blds) { const F = sidesOf(B.x0, B.z0, B.x1, B.z1); for (const k of ['S', 'E', 'N', 'W']) { if (B.faces[k] === 'street' || B.faces[k] === 'alley') continue; const f = F[k]; let a = null; for (let s = 0; s <= f.L + .01; s += .5) { const ok = s < f.L && [.8, 1.8, 2.8].every(o => open(f.x + f.tx * s + f.nx * o, f.z + f.tz * s + f.nz * o)); if (ok && a === null) a = s; if ((!ok || s + .5 > f.L) && a !== null) { const b = ok ? f.L : s - .5; if (b - a >= 3) out.push({ f, a: a < .6 ? 0 : a, b, top: B.y0, i: out.length }); a = null; } } } } return out;
}

export function buildWalls({ scene, mats, city }) {
  const W = bare(city.blds); if (!W.length) return { list: [], boards: [], all: 0 };
  const tex = canvasTex(sheet(CARE ? 1024 : 2048)), M = material({ map: tex }), r = rng(9091), cells = new Map(), list = [], boards = []; sheets.push(tex);
  const at = (x, z) => { const k = Math.floor(x / 150) + ',' + Math.floor(z / 150); return cells.get(k) || cells.set(k, { q: new GB(), g: new GB() }).get(k); }; let n = 0, turn = 0;
  for (const S of W) {
    const { f, a, b } = S, L = b - a, H = S.top - .05, mid = (a + b) / 2, P = (s, o, y) => [f.x + f.tx * s + f.nx * o, y, f.z + f.tz * s + f.nz * o], { q, g } = at(...[P(mid, 0, 0)].map(p => [p[0], p[2]])[0]), art = L >= 6.4, brick = art || r() < .55, T = brick ? TILE.brick : TILE.plaster, k = .94 + r() * .1, tint = [k, k, k];
    const pic = (R, s0, s1, y0, y1, o, em = 0, c = [1, 1, 1]) => q.wall(f, s0, s1, y0, y1, o, uv(R), c, em, em ? ON : [0, 0]), bx = (s0, s1, y0, y1, o0, o1, c, em = 0, fc = 'FTLRU') => g.box(f, s0, s1, y0, y1, o0, o1, UVW, typeof c === 'string' ? col(c) : c, em, fc, em ? ON : [0, 0]);
    // the wall itself, a square of two and a half meters at a time
    const U = 2.56, off = r.int(0, 7) * .32; for (let j = Math.floor((a + off) / U); j * U - off < b - .01; j++) { const s = max(a, j * U - off), e = min(b, (j + 1) * U - off), u = (s + off) / U - j; if (e - s < .01) continue; for (let y = 0; y < H; y += U) { const t = min(H, y + U); q.wall(f, s, e, y, t, .05, uv(T, u, 0, u + (e - s) / U, (t - y) / U), tint, 0, [0, 0]); } }
    const c0 = C[r.int(0, 3)], c1 = C[r.int(0, 3)]; bx(a, b, 0, .34, 0, .12, '#4a4e55'); bx(a, b, H - .16, H + .02, 0, .2, '#5a5f68', 0, 'FTLRU'); bx(a + .08, b - .08, H - .2, H - .165, .08, .13, c0, 2.4, 'FU');
    const item = (s, kind) => { // everything a back wall has
      const w = { door: 1, hatch: 1.2, window: 1.25, shut: 1.25, meters: .9, posters: 2.2 }[kind], [y0, y1] = { door: [.14, 2.24], hatch: [.14, 2.5], window: [1.25, 2.5], shut: [1.25, 2.5], meters: [1.2, 2.1], posters: [.6, 2.8] }[kind], s0 = s - w / 2, s1 = s + w / 2; if (kind === 'posters') { if (brick) pic(TILE.posters, s0, s1, y0, y1, .09, 0, tint); return; }
      bx(s0 - .06, s1 + .06, y0, y1 + .06, .05, .12, '#3a3e45', 0, 'FTLR'); pic(TILE[kind], s0, s1, y0, y1, .14, kind === 'window' ? .75 : 0); if (kind === 'window' || kind === 'shut') { bx(s0 - .12, s1 + .12, y0 - .1, y0, .05, .26, '#7a7f86'); if (kind === 'window') lm.spot(...[P(s, 1.4, 0)].map(p => [p[0], p[2]])[0], 3.4, '#ffc878', .5); }
      if (kind === 'door' || kind === 'hatch') { bx(s0 - .2, s1 + .2, y1 + .16, y1 + .24, .05, .75, '#2c3138', 0, 'FTLRU'); bx(s0 - .1, s1 + .1, y1 + .12, y1 + .155, .6, .66, c1, 2.6, 'FU'); lm.spot(...[P(s, 1, 0)].map(p => [p[0], p[2]])[0], 3.6, c1, .6); }
    };
    const pipe = s => { const [x, , z] = P(s, .16, 0); g.cyl(x, .34, H - .16, z, .055, .055, 7, col('#8a8f94')); for (const y of [1.1, 2.5]) g.cyl(x, y, y + .07, z, .078, .078, 7, col('#5f656b')); };
    const fill = (s0, s1) => { let s = s0 + .3; const K = ['window', 'door', 'meters', 'shut', 'posters', 'hatch', 'window']; let i = r.int(0, 6); while (s < s1 - 1) { const kind = K[i++ % 7], w = { door: 1, hatch: 1.2, window: 1.25, shut: 1.25, meters: .9, posters: 2.2 }[kind]; if (s + w > s1 - .2) { if (s1 - s < 1.5) break; if (i > 14) break; continue; } item(s + w / 2, kind); s += w + .35 + r() * .8; if (r() < .4 && s < s1 - .3) { pipe(s - .1); s += .3; } } };
    if (!art) { fill(a, b); continue; }
    const what = ['art', 'life', 'art', 'neon', 'green'][turn++ % 5]; if (what === 'life') { fill(a, b); continue; }
    if (what === 'green') { // steel wires from a long planter to the top of the wall, and something that climbs them
      const w = min(L - .8, 9), s0 = mid - w / 2; bx(s0, s0 + w, .02, .5, .14, .62, '#6d737b'); bx(s0 - .01, s0 + w + .01, .42, .45, .13, .63, c0, 2.1, 'FLR'); g.box(f, s0 + .04, s0 + w - .04, .36, .47, .18, .58, UVW, col('#241c16'), 0, 'T'); for (let s = s0 + .3; s < s0 + w; s += .6) { const [x, , z] = P(s, .2, 0); g.tube(x, .4, z, x, H - .3, z, .008, .008, 4, col('#9aa0a6'), 0, [0, 0]); }
      for (let s = s0 + .35, t = r() * 9; s < s0 + w - .2; s += CARE ? .72 : .52) { const top = 1.5 + (sin(s * 1.3 + t) * .5 + .5) * (H - 2.1); for (let y = .62; y < top; y += CARE ? .62 : .5) { const [x, , z] = P(s + (r() - .5) * .24, .24 + r() * .06, 0); bush(x, y, z, .3 + (CARE ? .1 : 0) + r() * .07, col(r() < .16 ? '#c0406e' : r() < .5 ? '#3a7040' : '#4c8048'), .95, 6); } }
      for (const t of [.2, .5, .8]) { const [x, , z] = P(s0 + w * t, 1.2, 0); lm.spot(x, z, 3.4, '#c8ffb8', .45); bx(s0 + w * t - .09, s0 + w * t + .09, .5, .56, .5, .62, '#eaffdc', 2.2, 'FTLR'); } for (let s = s0; s < s0 + w; s += 2) { const p = P(min(s + 1, s0 + w), .38, 0), e = 1; if (open(...[P(min(s + 1, s0 + w - .1), 1, 0)].map(p => [p[0], p[2]])[0])) solid(p[0] - (f.tx ? e : .26), p[2] - (f.tx ? .26 : e), p[0] + (f.tx ? e : .26), p[2] + (f.tx ? .26 : e), .6); } continue;
    }
    if (what === 'neon') {
      const w = min(L - .9, 5.6), h = w / 2, y0 = .72, s0 = mid - w / 2, K = Object.keys(LINES)[r.int(0, 3)]; bx(s0, s0 + w, y0, y0 + h, .05, .1, '#12151c', 0, 'FTLRU'); for (const [p, q2] of [[y0 - .05, y0], [y0 + h, y0 + h + .05]]) bx(s0 - .05, s0 + w + .05, p, q2, .05, .14, '#5a616b', 0, 'FTLRU'); if (s0 - a > 1.7) fill(a, s0 - .2); if (b - s0 - w > 1.7) fill(s0 + w + .2, b);
      const V = C.slice().sort(() => r() - .5); for (const [i, L2] of LINES[K]) for (let j = 1; j < L2.length; j++) { const X = ([x, y]) => P(s0 + x / 1024 * w, .16, y0 + (1 - y / 512) * h); g.tube(...X(L2[j - 1]), ...X(L2[j]), .021, .021, 5, col(V[i]), 2.8, ON); } const m = P(mid, 1.6, 0); lm.spot(m[0], m[2], 6, V[0], .8); boards.push({ kind: K, x: m[0], z: m[2], yaw: Math.atan2(-f.nx, -f.nz) }); continue;
    }
    const w = min(L - .9, 6.1), h = w / 2, y0 = min(.56, H - .5 - h + .1), i = n++ % 6, s0 = L > 10.5 ? r() < .5 ? a + .5 : b - .5 - w : mid - w / 2, X = (x, y, o) => P(s0 + x / 1024 * w, o, y0 + (1 - y / 512) * h); pic(ART[i], s0, s0 + w, y0, y0 + h, .09, .26);
    if (s0 - a > 1.7) fill(a, s0 - .2); if (b - s0 - w > 1.7) fill(s0 + w + .2, b);
    for (const [c, L2] of TUBE[KIND[i]]) for (let j = 1; j < L2.length; j++) { const p = X(...L2[j - 1], .17), t = X(...L2[j], .17); if (min(L2[j][1], L2[j - 1][1]) < 6 || max(L2[j][1], L2[j - 1][1]) > 508) continue; g.tube(...p, ...t, .021, .021, 5, col(c), 2.7, ON); }
    // a bar of light over it and one under it, on arms
    bx(s0 + .2, s0 + w - .2, y0 + h + .1, y0 + h + .16, .5, .6, '#2b3038'); bx(s0 + .22, s0 + w - .22, y0 + h + .075, y0 + h + .1, .51, .59, '#fff2dc', 2.2, 'U'); for (const t of [.12, .5, .88]) bx(s0 + w * t - .025, s0 + w * t + .025, y0 + h + .11, y0 + h + .15, .05, .5, '#2b3038'); bx(s0, s0 + w, y0 - .06, y0 - .02, .06, .12, c1, 2.5, 'FTU');
    const m = P(s0 + w / 2, 1.7, 0); lm.spot(m[0], m[2], 6.5, { bird: '#ffd890', bowl: '#a8e8ff', cat: '#a8b0ff', scooters: '#ffb080', words: '#ff9a8a', waves: '#ffc890', tiger: '#ffe0b0', koi: '#8af0e0', crane: '#ffa890' }[KIND[i]], .75); list.push({ i, kind: KIND[i], x: m[0], z: m[2], yaw: Math.atan2(-f.nx, -f.nz), f, s: s0 + w / 2, w, h, y0 });
    // something green at the foot of it
    for (const t of [.55, w - .55]) { const p = P(s0 + t, .46, 0), e = .55, o = .2, hx = f.tx ? e : o + .06, hz = f.tx ? o + .06 : e; if (!open(p[0], p[2])) continue; g.box(f, s0 + t - e, s0 + t + e, .14, .54, .2, .72, UVW, col('#6d737b'), 0, 'FTLR'); g.box(f, s0 + t - e - .01, s0 + t + e + .01, .46, .49, .19, .73, UVW, col(c0), 2.1, 'FLR', ON); g.box(f, s0 + t - e + .04, s0 + t + e - .04, .4, .47, .24, .68, UVW, col('#241c16'), 0, 'T'); for (const u of [-.3, .05, .34]) { const v = P(s0 + t + u, .46, 0); bush(v[0], .66, v[2], .27 + r() * .06, col(r() < .4 ? '#b02e62' : '#3a7040'), .85, 8); } solid(p[0] - hx, p[2] - hz, p[0] + hx, p[2] + hz, .7); }
  }
  for (const { q, g } of cells.values()) { const m = new THREE.Mesh(q.build(), M), l = new THREE.Mesh(g.build(), mats.c); m.name = 'painted walls'; l.name = 'what hangs on the painted walls'; for (const e of [m, l]) { e.geometry.computeBoundingSphere(); e.matrixAutoUpdate = false; scene.add(e); } city.small(l); }
  return { list, boards, all: list.length };
}

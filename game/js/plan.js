// The plan of the city: roads, blocks, the hill, places, and the graph used for route-finding.
// A compressed Taipei. x runs east, z runs south, one unit is one metre.
import { clamp, lerp, smooth, TAU } from './core.js';

export const VR = [
  { c: -330, w: 12, zh: '環河路', en: 'Huanhe Rd' }, { c: -230, w: 12, zh: '迪化街', en: 'Dihua St' },
  { c: -150, w: 14, zh: '饒河街', en: 'Raohe St' }, { c: -75, w: 12, zh: '漢中街', en: 'Hanzhong St' },
  { c: 0, w: 26, zh: '復興路', en: 'Fuxing Rd' }, { c: 100, w: 12, zh: '安和路', en: 'Anhe Rd' },
  { c: 190, w: 20, zh: '基隆路', en: 'Keelung Rd' }, { c: 290, w: 12, zh: '松仁路', en: 'Songren Rd' }];
export const HR = [
  { c: -260, w: 12, zh: '民權路', en: 'Minquan Rd' }, { c: -170, w: 12, zh: '民生路', en: 'Minsheng Rd' },
  { c: -90, w: 14, zh: '南京路', en: 'Nanjing Rd' }, { c: 0, w: 24, zh: '忠孝路', en: 'Zhongxiao Rd' },
  { c: 85, w: 12, zh: '仁愛路', en: "Ren'ai Rd" }, { c: 170, w: 14, zh: '信義路', en: 'Xinyi Rd' },
  { c: 260, w: 12, zh: '和平路', en: 'Heping Rd' }];
export const LMRECT = { x0: -620, z0: -300, x1: 580, z1: 300 };
export const MARKET = { x: -150, z0: 14, z1: 163 };
export const isMarket = (x, z) => Math.abs(x - MARKET.x) < 7.5 && z > MARKET.z0 && z < MARKET.z1;

// ---- blocks. slabs are the raised paved areas; each carries its building rectangle and edge types
const swOf = r => r.w >= 20 ? 5.2 : 3.6;
export const slabs = []; export const blocks = []; export const alleys = [];
const SPECIAL = { '1,3': 'temple', '6,2': 'tower', '4,4': 'park', '3,3': 'hub' };
export function districtOf(c, r) {
  if (c <= 1) return 'old';
  if ((c === 2 || c === 3) && (r === 1 || r === 2)) return 'ximen';
  if (c >= 5 && r <= 3) return 'xinyi';
  if (r >= 4 && c >= 2) return 'res';
  return 'mid';
}
for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) {
  const x0 = VR[c].c + VR[c].w / 2, x1 = VR[c + 1].c - VR[c + 1].w / 2, z0 = HR[r].c + HR[r].w / 2, z1 = HR[r + 1].c - HR[r + 1].w / 2;
  const sp = SPECIAL[c + ',' + r], d = districtOf(c, r);
  const b = { c, r, x0, x1, z0, z1, sp, d, sw: { W: swOf(VR[c]), E: swOf(VR[c + 1]), N: swOf(HR[r]), S: swOf(HR[r + 1]) } };
  blocks.push(b);
  const AW = 5.6, mx = (x0 + x1) / 2 + (c * 7 % 5 - 2) * 3, mz = (z0 + z1) / 2 + (r * 5 % 3 - 1) * 4;
  const cutH = !sp && d !== 'xinyi', cutV = !sp && (d === 'res' || (d === 'old' && c === 0 && r % 2 === 1));
  const xs = cutV ? [[x0, mx - AW / 2, 'W', 1], [mx + AW / 2, x1, 1, 'E']] : [[x0, x1, 'W', 'E']];
  const zs = cutH ? [[z0, mz - AW / 2, 'N', 1], [mz + AW / 2, z1, 1, 'S']] : [[z0, z1, 'N', 'S']];
  if (cutH) alleys.push({ h: 1, c: mz, a: VR[c].c, b: VR[c + 1].c, w: AW, block: b });
  if (cutV) alleys.push({ h: 0, c: mx, a: HR[r].c, b: HR[r + 1].c, w: AW, block: b });
  for (const [a0, a1, w, e] of xs) for (const [b0, b1, n, s] of zs) {
    const edge = { W: w === 'W' ? 'street' : 'alley', E: e === 'E' ? 'street' : 'alley', N: n === 'N' ? 'street' : 'alley', S: s === 'S' ? 'street' : 'alley' };
    const i = k => edge[k] === 'street' ? b.sw[k] : .5;
    slabs.push({ x0: a0, x1: a1, z0: b0, z1: b1, edge, block: b, d, sp, bx0: a0 + i('W'), bx1: a1 - i('E'), bz0: b0 + i('N'), bz1: b1 - i('S') });
  }
}
// one row of buildings facing the ring roads from outside
const rim = (x0, x1, z0, z1, face, d) => {
  const edge = { N: 'none', S: 'none', E: 'none', W: 'none' }; edge[face] = 'street';
  const s = { x0, x1, z0, z1, edge, d, rim: 1, bx0: x0, bx1: x1, bz0: z0, bz1: z1, block: { sw: {} } };
  if (face === 'S') s.bz1 -= 3.6; if (face === 'N') s.bz0 += 3.6; if (face === 'W') s.bx0 += 3.6; if (face === 'E') s.bx1 -= 3.6;
  slabs.push(s);
};
rim(-324, -14, -292, -266, 'S', 'old'); rim(14, 300, -292, -266, 'S', 'mid');
rim(-324, -14, 266, 292, 'N', 'res'); rim(14, 300, 266, 292, 'N', 'res');
rim(296, 322, -266, 20, 'W', 'xinyi'); rim(296, 322, 172, 266, 'W', 'res');
export const PROM = { x0: -376, x1: -336, z0: -266, z1: 266 };
/** where a boat can go */
export const RIVER = { x0: -586, x1: -376.2, z0: -322, z1: 322 };
/** decks over the water that you can walk on: three piers, and a platform at the end of the middle one for a helicopter */
export const PIERS = [{ x0: -414, x1: -376, z0: -2, z1: 2 }, { x0: -436, x1: -414, z0: -11, z1: 11, pad: 1 }, { x0: -408, x1: -376, z0: -172, z1: -168 }, { x0: -402, x1: -376, z0: 174, z1: 178 }];
export const onPier = (x, z, m = 0) => { if (x > PROM.x0 + m || x < -437) return false; for (const p of PIERS) if (x > p.x0 + m && x < p.x1 + 1 && z > p.z0 + m && z < p.z1 - m) return true; return false; };
/** places to land. y only where it isn't simply whatever is underneath. k c: what stands there */
export const PADS = [{ id: 'river', x: -425, z: 0, h: Math.PI / 2, k: 'heli', c: '#23262e', name: 'River platform' }, { id: 'pent', x: 121.9, z: 60.8, h: 0, k: 'heli', c: '#8a1f2c', name: 'Ren\'ai Tower' }, { id: 'police', x: 78, z: -276, h: Math.PI, k: 'pheli', c: '#ffffff', name: 'Minquan precinct' }, { id: 'hill', x: 437.5, z: 88, h: -Math.PI / 2, name: 'Elephant Mountain lookout' }];

// ---- the hill, with a road that winds round it to the lookout
export const HILL = { x: 436, z: 88, R: 142, H: 54 };
export const hillPath = [];
{
  const N = 150;
  for (let i = 0; i <= N; i++) {
    const t = i / N, e = t < .06 ? t * .4 : t, r = lerp(139, 7, Math.pow(e, .93)), a = Math.PI + t * TAU * 1.28;
    hillPath.push([HILL.x + Math.cos(a) * r, HILL.z + Math.sin(a) * r]);
  }
}
const baseH = (x, z) => { const r = Math.hypot(x - HILL.x, z - HILL.z) / HILL.R; if (r >= 1) return 0; const k = clamp((1 - r) / .87, 0, 1); return HILL.H * (k * .55 + .45 * k * k * (3 - 2 * k)); };
export function nearPath(x, z) {
  let best = 1e9, bi = 0, bt = 0;
  for (let i = 0; i < hillPath.length - 1; i++) {
    const a = hillPath[i], b = hillPath[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
    const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L, 0, 1), px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < best) { best = d; bi = i; bt = t; }
  }
  const a = hillPath[bi], b = hillPath[bi + 1];
  return { d: best, i: bi, t: bt, x: lerp(a[0], b[0], bt), z: lerp(a[1], b[1], bt) };
}
const G = 2.5, GX0 = HILL.x - 146, GZ0 = HILL.z - 146, GN = Math.ceil(292 / G) + 1, grid = new Float32Array(GN * GN);
for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
  const x = GX0 + i * G, z = GZ0 + j * G; let h = baseH(x, z);
  const q = nearPath(x, z), ph = baseH(q.x, q.z), rc = Math.hypot(x - HILL.x, z - HILL.z);
  const rough = (Math.sin(x * .13) * Math.cos(z * .11) + Math.sin(x * .31 + z * .2) * .5) * 1.6 * smooth(6, 16, q.d) * smooth(HILL.R, HILL.R - 30, rc);
  h = lerp(ph, h + rough, smooth(5.5, 15, q.d));
  if (rc < 24) h = lerp(HILL.H, h, smooth(15, 24, rc));
  grid[j * GN + i] = Math.max(0, h);
}
export const hillGrid = { G, x0: GX0, z0: GZ0, n: GN, h: grid };
/** ground height at a point (paving adds its own 14 cm) */
export function heightAt(x, z) {
  const u = (x - GX0) / G, v = (z - GZ0) / G;
  if (u < 0 || v < 0 || u >= GN - 1 || v >= GN - 1) return 0;
  const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GN + i;
  return lerp(lerp(grid[k], grid[k + 1], a), lerp(grid[k + GN], grid[k + GN + 1], a), b);
}
export function kerbAt(x, z) {
  if (x > PROM.x0 && x < PROM.x1 || x <= PROM.x0 && onPier(x, z)) return .14;
  for (const s of slabs) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) return .14;
  return 0;
}

// ---- solid things, in a spatial hash
const CS = 16, cells = new Map();
const key = (i, j) => i * 4096 + j;
export const solids = [];
/** the leafy part of every tree, for the camera: [x, ground, z, width, height] */
export const CROWNS = [];
export function solid(x0, z0, x1, z1, h = 50) {
  const s = { x0, z0, x1, z1, h }; solids.push(s);
  for (let i = Math.floor(x0 / CS); i <= Math.floor(x1 / CS); i++) for (let j = Math.floor(z0 / CS); j <= Math.floor(z1 / CS); j++) { const k = key(i + 500, j + 500); (cells.get(k) || cells.set(k, []).get(k)).push(s); }
  return s;
}
const NONE = [];
export const solidsNear = (x, z) => cells.get(key(Math.floor(x / CS) + 500, Math.floor(z / CS) + 500)) || NONE;
/** push a circle out of solid boxes; returns the contact normal or null */
export function collide(p, r) {
  let hit = null;
  for (let ox = -1; ox <= 1; ox += 2) for (let oz = -1; oz <= 1; oz += 2) for (const s of solidsNear(p.x + ox * r, p.z + oz * r)) {
    const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1); let dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
    if (d >= r) continue;
    if (d < 1e-5) { // centre is inside: leave by the nearest side
      const e = [[p.x - s.x0, -1, 0], [s.x1 - p.x, 1, 0], [p.z - s.z0, 0, -1], [s.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      p.x += e[1] * (e[0] + r); p.z += e[2] * (e[0] + r); hit = { x: e[1], z: e[2] }; continue;
    }
    dx /= d; dz /= d; p.x += dx * (r - d); p.z += dz * (r - d); hit = { x: dx, z: dz };
  }
  return hit;
}
/** how far a ray travels on the plan before meeting something taller than y */
export function rayClear(x, z, dx, dz, max, y = 3) {
  for (let t = .6; t < max; t += .45) { const px = x + dx * t, pz = z + dz * t; for (const s of solidsNear(px, pz)) if (s.h > y && px > s.x0 - .35 && px < s.x1 + .35 && pz > s.z0 - .35 && pz < s.z1 + .35) return t - .45; }
  return max;
}

// ---- route graph
const lines = [];
// Fuxing Rd has a planted median, so it is two lines, and the lanes either side stop at it
const MED = 5.6;
VR.forEach(r => { for (const o of r.c === 0 ? [-MED, MED] : [0]) lines.push({ h: 0, c: r.c + o, a: -260, b: 260, w: r.w, road: r }); });
HR.forEach((r, i) => lines.push({ h: 1, c: r.c, a: [2, 3, 4].includes(i) ? -356 : -330, b: r.c === 85 ? 297 : 290, w: r.w, road: r }));
alleys.forEach(a => lines.push({ h: a.h, c: a.c, a: a.h && a.a === 0 ? MED : a.a, b: a.h && a.b === 0 ? -MED : a.b, w: a.w, slow: 1.12, alley: a }));
export const nodes = []; export const edges = []; const nk = new Map();
const node = (x, z) => { const k = Math.round(x * 2) + ',' + Math.round(z * 2); if (!nk.has(k)) { nk.set(k, nodes.length); nodes.push({ x, z, e: [], i: nodes.length }); } return nk.get(k); };
const link = (a, b, slow = 1, line) => { const A = nodes[a], B = nodes[b], L = Math.hypot(A.x - B.x, A.z - B.z); const e = { a, b, L, cost: L * slow, line }; edges.push(e); A.e.push(e); B.e.push(e); };
for (const l of lines) {
  const at = new Set([l.a, l.b]);
  for (const m of lines) if (m.h !== l.h && m.c >= l.a - .1 && m.c <= l.b + .1 && l.c >= m.a - .1 && l.c <= m.b + .1) at.add(m.c);
  const s = [...at].sort((a, b) => a - b);
  for (let i = 0; i < s.length - 1; i++) { if (s[i + 1] - s[i] < .6) continue; link(l.h ? node(s[i], l.c) : node(l.c, s[i]), l.h ? node(s[i + 1], l.c) : node(l.c, s[i + 1]), l.slow || 1, l); }
}
// the wharf: along the water, and round the stacked containers
{ let prev = -1; const w = { h: 0, c: -356, a: -200, b: 200, w: 8 }; lines.push(w); for (const [x, z] of [[-356, -200], [-356, -90], [-356, 0], [-356, 85], [-350.3, 101], [-350.3, 150], [-356, 168], [-356, 200]]) { const n = node(x, z); if (prev >= 0) link(prev, n, 1.1, w); prev = n; } }
{ let prev = node(297, 85); for (let i = 0; i < hillPath.length; i += 3) { const n = node(...hillPath[i]); if (n !== prev) link(prev, n, 1); prev = n; } }

const snap = (x, z) => {
  let b = null, bd = 1e9;
  for (const e of edges) { const A = nodes[e.a], B = nodes[e.b], dx = B.x - A.x, dz = B.z - A.z, t = clamp(((x - A.x) * dx + (z - A.z) * dz) / (e.L * e.L || 1), 0, 1), px = A.x + dx * t, pz = A.z + dz * t, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; b = { e, t, x: px, z: pz }; } }
  return b;
};
/** drop the first point when the second can be reached in a straight line */
const lead = (p, x, z) => { const dx = p[1][0] - x, dz = p[1][1] - z, d = Math.hypot(dx, dz); if (d < 1 || rayClear(x, z, dx / d, dz / d, d, .5) >= d) p.shift(); return p; };
/** shortest path between two points, as a list of [x,z] */
export function route(x0, z0, x1, z1) {
  const s = snap(x0, z0), g = snap(x1, z1);
  if (s.e === g.e) return { pts: lead([[s.x, s.z], [g.x, g.z]], x0, z0), L: Math.hypot(s.x - g.x, s.z - g.z) };
  const D = new Float64Array(nodes.length).fill(1e9), P = new Int32Array(nodes.length).fill(-1), done = new Uint8Array(nodes.length);
  D[s.e.a] = s.t * s.e.cost; D[s.e.b] = (1 - s.t) * s.e.cost;
  const open = [s.e.a, s.e.b], H = n => Math.hypot(nodes[n].x - g.x, nodes[n].z - g.z);
  while (open.length) {
    let k = 0; for (let i = 1; i < open.length; i++) if (D[open[i]] + H(open[i]) < D[open[k]] + H(open[k])) k = i;
    const n = open.splice(k, 1)[0]; if (done[n]) continue; done[n] = 1; if (done[g.e.a] && done[g.e.b]) break;
    for (const e of nodes[n].e) { const m = e.a === n ? e.b : e.a, d = D[n] + e.cost; if (d < D[m]) { D[m] = d; P[m] = n; open.push(m); } }
  }
  let n = D[g.e.a] + g.t * g.e.cost < D[g.e.b] + (1 - g.t) * g.e.cost ? g.e.a : g.e.b;
  const pts = [[g.x, g.z]]; while (n >= 0) { pts.push([nodes[n].x, nodes[n].z]); n = P[n]; }
  pts.push([s.x, s.z]); pts.reverse(); lead(pts, x0, z0);
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return { pts, L };
}
/** name of the street, or district, at a point */
export function streetAt(x, z) {
  if (x > 300 && Math.hypot(x - HILL.x, z - HILL.z) < HILL.R + 4) return { zh: '象山', en: 'Elephant Mountain' };
  if (x < -336) return { zh: '大稻埕碼頭', en: 'Dadaocheng Wharf' };
  for (const r of VR) if (Math.abs(x - r.c) < r.w / 2) return r;
  for (const r of HR) if (Math.abs(z - r.c) < r.w / 2) return r;
  let b = VR[0], d = 1e9; for (const r of VR) if (Math.abs(x - r.c) < d) { d = Math.abs(x - r.c); b = r; }
  const n = 1 + Math.abs(Math.floor((z + 300) / 14)); return { zh: b.zh + n + '巷', en: `${b.en}, Lane ${n}` };
}
export const DISTRICTS = {
  old: { zh: '大稻埕', en: 'Dadaocheng', note: 'the old trading town' }, market: { zh: '夜市', en: 'The night market', note: 'watch the line' },
  ximen: { zh: '西門町', en: 'Ximending', note: 'nobody here is over twenty-five' }, mid: { zh: '中山', en: 'Zhongshan', note: 'offices up top, noodles below' },
  xinyi: { zh: '信義', en: 'Xinyi', note: 'glass, money, and the tower' }, res: { zh: '大安', en: "Da'an", note: 'lanes, balconies, cats' },
  river: { zh: '淡水河', en: 'The river', note: 'everyone ends up here eventually' }, hill: { zh: '象山', en: 'Elephant Mountain', note: 'the whole city, all at once' },
};
export function districtAt(x, z) {
  if (isMarket(x, z)) return 'market'; if (x < -336) return 'river'; if (x > 299 && heightAt(x, z) > .5) return 'hill';
  let c = 0, r = 0; for (let i = 0; i < 7; i++) if (x > VR[i].c) c = i; for (let i = 0; i < 6; i++) if (z > HR[i].c) r = i;
  return districtOf(c, r);
}

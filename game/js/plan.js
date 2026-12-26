// The plan of the city: roads, blocks, the hill, places, and the graph used for route-finding.
// The tables are in maps.js. x runs east and z runs south in Taipei, and one unit is one metre.
import { clamp, lerp, smooth, TAU } from './core.js';

import { MAP } from './maps.js';
import { CITY } from './where.js';
import { SITE as COURTS } from './birdplan.js';
import { FOODSTREET } from './bazaarplan.js';
export const VR = MAP.VR, HR = MAP.HR;
/** the road beside the water, and how far the grid goes */
export const QUAY = VR.findIndex(r => !r.far), W0 = VR[QUAY].c, E0 = VR.at(-1).c, N0 = HR[0].c, S0 = HR.at(-1).c;
VR.forEach(r => { r.all = !r.on; r.on ||= [[N0, S0]]; }); HR.forEach(r => { r.all = !r.on; r.on ||= [[W0, r.b ?? E0]]; });
/** does this road exist here, and can cars use it here */
export const exists = (r, t, m = 0) => r.on.some(([a, b]) => t >= a - m && t <= b + m);
export const drivable = (r, t) => exists(r, t) && !(r.shut || []).some(([a, b]) => t > a && t < b);
/** the stretches of a road from one junction to the next: [from, to, the road there, the road there] */
export const stretches = (r, cross) => r.on.flatMap(([a, b]) => { const l = cross.filter(q => q.c >= a - .1 && q.c <= b + .1 && exists(q, r.c, .1)), q = [...(l[0]?.c > a + 14 ? [{ c: a, w: 0, end: 1 }] : []), ...l, ...(l.length && l.at(-1).c < b - 14 ? [{ c: b, w: 0, end: 1 }] : [])]; return q.slice(1).map((n, i) => [q[i], n]); });
export const LMRECT = MAP.light;
/** the street without cars, where people eat. h: which way it runs */
export const MARKET = MAP.market ? { ...MAP.market, x: MAP.market.h ? 1e6 : MAP.market.c, z0: MAP.market.a, z1: MAP.market.b } : { h: 0, c: 1e6, a: 0, b: 1, x: 1e6, z0: 0, z1: 1 };
export const isMarket = (x, z) => MARKET.h ? Math.abs(z - MARKET.c) < 8 && x > MARKET.a && x < MARKET.b : Math.abs(x - MARKET.x) < 7.5 && z > MARKET.z0 && z < MARKET.z1;

// ---- blocks. slabs are the raised paved areas; each carries its building rectangle and edge types
const swOf = r => r.w >= 20 ? 5.2 : 3.6;
export const slabs = []; export const blocks = []; export const alleys = [];
const SPECIAL = MAP.special;
export const districtOf = MAP.style;
for (let c = QUAY; c < VR.length - 1; c++) for (let r = 0; r < HR.length - 1; r++) {
  const x0 = VR[c].c + VR[c].w / 2, x1 = VR[c + 1].c - VR[c + 1].w / 2, z0 = HR[r].c + HR[r].w / 2, z1 = HR[r + 1].c - HR[r + 1].w / 2;
  const sp = SPECIAL[c + ',' + r], d = districtOf(c, r);
  const b = { c, r, x0, x1, z0, z1, sp, d, sw: { W: swOf(VR[c]), E: swOf(VR[c + 1]), N: swOf(HR[r]), S: swOf(HR[r + 1]) } };
  blocks.push(b); if (sp === 'hill') continue; const bk = MAP.back?.[c + ',' + r]; if (bk) for (const k in bk) b.sw[k] += bk[k]; if (sp === 'creek') { slabs.push({ x0, x1, z0, z1: z0 + 26, edge: { W: 'street', E: 'street', N: 'street', S: 'alley' }, block: b, d, bx0: x0 + b.sw.W, bx1: x1 - b.sw.E, bz0: z0 + b.sw.N, bz1: z0 + 24.6 }); continue; }
  if (sp === 'bund') { const m = x0 + (MAP.deep?.[c + ',' + r] || 43); /* one deep row for the river front, then a lane, then ordinary buildings */ slabs.push({ x0, x1: m, z0, z1, edge: { W: 'street', E: 'alley', N: 'street', S: 'street' }, block: b, d, sp, bx0: x0 + b.sw.W, bx1: m - .5, bz0: z0 + b.sw.N, bz1: z1 - b.sw.S }, { x0: m + 5, x1, z0, z1, edge: { W: 'alley', E: 'street', N: 'street', S: 'street' }, block: b, d, bx0: m + 5.5, bx1: x1 - b.sw.E, bz0: z0 + b.sw.N, bz1: z1 - b.sw.S }); alleys.push({ h: 0, c: m + 2.5, a: HR[r].c, b: HR[r + 1].c, w: 5, block: b }); continue; }
  if (MAP.carve?.[c + ',' + r]) { const [a0, b0, a1, b1] = MAP.carve[c + ',' + r], Q = []; // a landmark in the middle of a block, and ordinary buildings on what's left of it
    const put = (p0, q0, p1, q1) => { if (p1 - p0 < 9 || q1 - q0 < 9) { if (p1 - p0 > .1 && q1 - q0 > .1) slabs.push({ x0: p0, x1: p1, z0: q0, z1: q1, edge: { W: 'none', E: 'none', N: 'none', S: 'none' }, block: b, d, sp: 'gap', bx0: p0, bx1: p0, bz0: q0, bz1: q0 }); return; } const e = { W: p0 === x0 ? 'street' : 'alley', E: p1 === x1 ? 'street' : 'alley', N: q0 === z0 ? 'street' : 'alley', S: q1 === z1 ? 'street' : 'alley' }, i = k => e[k] === 'street' ? b.sw[k] : .5; slabs.push({ x0: p0, x1: p1, z0: q0, z1: q1, edge: e, block: b, d, bx0: p0 + i('W'), bx1: p1 - i('E'), bz0: q0 + i('N'), bz1: q1 - i('S') }); };
    slabs.push({ x0: a0, x1: a1, z0: b0, z1: b1, edge: { W: a0 === x0 ? 'street' : 'alley', E: a1 === x1 ? 'street' : 'alley', N: b0 === z0 ? 'street' : 'alley', S: b1 === z1 ? 'street' : 'alley' }, block: b, d, sp: sp || 'land', bx0: a0, bx1: a1, bz0: b0, bz1: b1 });
    put(x0, z0, x1, b0); put(x0, b1, x1, z1); put(x0, b0, a0, b1); put(a1, b0, x1, b1); continue; }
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
for (const q of MAP.rims) rim(...q);
/** the bank on the other side of the river, and the bridge that goes there. The part beside the water is one long pavement */
export const SHORE = MAP.shore || null, BRIDGE = MAP.bridge || null;
if (SHORE) { const f = VR.find(r => r.far), x0 = f ? f.c + f.w / 2 : SHORE.x0, none = { N: 'none', S: 'none', E: 'none', W: 'none' }; for (const [z0, z1] of BRIDGE ? [[SHORE.z0, BRIDGE.z - BRIDGE.w / 2], [BRIDGE.z + BRIDGE.w / 2, SHORE.z1]] : [[SHORE.z0, SHORE.z1]]) slabs.push({ x0, x1: SHORE.x1, z0, z1, edge: none, d: 'mid', sp: 'bank', rim: 1, bx0: x0, bx1: x0, bz0: z0, bz1: z0, block: { sw: {} } }); }
export const PROM = { x0: -376, x1: -336, z0: N0 - 6, z1: MAP.quayEnd || S0 + 6 };
/** as far as anybody on foot or on wheels gets */
export const EDGE = { x0: SHORE ? SHORE.x0 : PROM.x0, x1: E0 + 7, z0: PROM.z0, z1: PROM.z1 };
/** where a boat can go */
export const RIVER = { x0: SHORE ? SHORE.x1 - .2 : -586, x1: -376.2, z0: -322, z1: MAP.reach || 322 };
/** decks over the water that you can walk on: three piers, and a platform at the end of the middle one for a helicopter */
export const PIERS = MAP.piers;
const PX = Math.min(...PIERS.map(p => p.x0)) - 1;
/** pontoons and the gangways to them: [x0, z0, x1, z1] */
export const FLOATS = [];
/** over the river, but on something: a pier, a bridge, or the bank on the other side */
export const onPier = (x, z, m = 0) => { if (x > PROM.x0 + m) return false; if (SHORE && x > SHORE.x0 + m && x < SHORE.x1 - m && z > SHORE.z0 + m && z < SHORE.z1 - m) return true; if (BRIDGE && Math.abs(z - BRIDGE.z) < BRIDGE.w / 2 - m) return true; for (const p of FLOATS) if (x > p[0] + m && x < p[2] - m && z > p[1] + m && z < p[3] - m) return true; if (x < PX) return false; for (const p of PIERS) if (x > p.x0 + m && x < p.x1 + 1 && z > p.z0 + m && z < p.z1 - m) return true; return false; };
/** places to land. y only where it isn't simply whatever is underneath. k c: what stands there */
export const PADS = MAP.pads;

// ---- the hill, with a road that winds round it to the lookout
export const HILL = MAP.hill || { x: 1e5, z: 1e5, R: 1, H: 0, from: 0, none: 1 };
export const hillPath = [];
{
  const N = 150;
  for (let i = 0; i <= N; i++) {
    const t = i / N, e = t < .06 ? t * .4 : t, r = lerp(HILL.R - 3, 7, Math.pow(e, .93)), a = HILL.from + t * TAU * 1.28;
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
const G = 2.5, HB = HILL.rect || [HILL.x - 146, HILL.z - 146, HILL.x + 146, HILL.z + 146], GX0 = HB[0], GZ0 = HB[1], GN = HILL.none ? 0 : Math.ceil((HB[2] - GX0) / G) + 1, GM = HILL.none ? 0 : Math.ceil((HB[3] - GZ0) / G) + 1, grid = new Float32Array(GN * GM), UP = HILL.up || 0;
for (let j = 0; j < GM; j++) for (let i = 0; i < GN; i++) {
  const x = GX0 + i * G, z = GZ0 + j * G; let h = baseH(x, z);
  const q = nearPath(x, z), ph = baseH(q.x, q.z), rc = Math.hypot(x - HILL.x, z - HILL.z);
  const rough = (Math.sin(x * .13) * Math.cos(z * .11) + Math.sin(x * .31 + z * .2) * .5) * 1.6 * smooth(6, 16, q.d) * smooth(HILL.R, HILL.R - 30, rc);
  h = lerp(ph, h + rough, smooth(5.5, 15, q.d));
  if (rc < 24) h = lerp(HILL.H, h, smooth(15, 24, rc));
  grid[j * GN + i] = Math.max(0, h) + (i && j && i < GN - 1 && j < GM - 1 ? UP * smooth(3, 7, q.d + Math.max(0, HILL.R - 12 - rc)) : 0);
}
/** on the map at all, and not in the river */
/** on foot anywhere at all: the streets, or up the hill */
export const afoot = (x, z) => CITY === 'taipei' ? Math.abs(z) < 266 : inside(x, z, 266) || Math.hypot(x - HILL.x, z - HILL.z) < HILL.R;
export const inside = (x, z, lim = 262) => CITY === 'taipei' ? x < 297 && Math.abs(z) < lim : x < E0 + VR.at(-1).w / 2 + 3 && z > N0 - HR[0].w / 2 - 3 && z < (MAP.quayEnd && x < -300 ? MAP.quayEnd - 1 : S0 + HR.at(-1).w / 2 + 3);
export const hillGrid = { G, x0: GX0, z0: GZ0, n: GN, m: GM, h: grid };

// ---- more than one floor: streams below the street, bridges, walkways over it. Taipei has none of these outdoors
/** ground cut away: x0 z0 x1 z1, y of its floor, wet if it's all water */
export const SINKS = MAP.sink || [];
/** floors that aren't the ground. y0 to y1 along x (h: 1) or along z (h: 0). over: something else is underneath, and that is what you get if you don't say how high you are */
export const LEVELS = [];
let LX0 = 1e9, LX1 = -1e9; for (const s of SINKS) { LX0 = Math.min(LX0, s.x0); LX1 = Math.max(LX1, s.x1); }
export const level = (x0, z0, x1, z1, y0, y1 = y0, h = 1, over = 0) => { const L = { x0, z0, x1, z1, y0, y1, h, over }; LEVELS.push(L); LX0 = Math.min(LX0, x0); LX1 = Math.max(LX1, x1); return L; };
/** places above or below the street that you walk to by stairs: x0 z0 x1 z1 and y, ways: [[x, z] at the street end, [x, z] at this end], doors: where somebody could step out of */
export const DECKS = [];
export const deckAt = (x, z, y = 0) => DECKS.find(d => Math.abs(y - d.y) < 1.2 && x > d.x0 - .4 && x < d.x1 + .4 && z > d.z0 - .4 && z < d.z1 + .4) || null;
/** which way to walk first when where you're going is on another level: { x, z, on: 1 on the stairs or up there already }, or null if it's only streets */
export function climb(w, x, z, y) {
  if (!DECKS.length) return null; const A = deckAt(w.x, w.z, w.y), B = deckAt(x, z, y), H = Math.hypot; if (A && A === B) return { x, z, on: 1 };
  const g = w.y || 0; if (!A) for (const d of DECKS) for (const [o, i] of d.ways) { const L = H(i[0] - o[0], i[1] - o[1]), t = ((w.x - o[0]) * (i[0] - o[0]) + (w.z - o[1]) * (i[1] - o[1])) / L, s = Math.abs((w.x - o[0]) * (i[1] - o[1]) - (w.z - o[1]) * (i[0] - o[0])) / L; if (Math.abs(g) < .5 ? d === B && s < 1.2 && t > -1.6 && t < 4 : s < 1.7 && t > -.5 && t < L + .5 && Math.sign(d.y) === Math.sign(g)) { const e = d === B ? i : o; return { x: e[0], z: e[1], on: 1 }; } }
  const D = A || B; if (!D) return null; const b = D.ways.map(([o, i]) => [A ? H(i[0] - w.x, i[1] - w.z) + H(o[0] - x, o[1] - z) : H(o[0] - w.x, o[1] - w.z) + H(i[0] - x, i[1] - z), o, i]).sort((p, q) => p[0] - q[0])[0]; if (!b) return null; const [, o, i] = b;
  if (A) return H(i[0] - w.x, i[1] - w.z) < 1.4 ? { x: o[0], z: o[1], on: 1 } : { x: i[0], z: i[1], on: 1 }; return H(o[0] - w.x, o[1] - w.z) < 1.4 ? { x: i[0], z: i[1], on: 1 } : { x: o[0], z: o[1] };
}
/** the floor under somebody who is at height y, where there is more than one. null: just the ground */
export function levelAt(x, z, y) {
  if (x < LX0 || x > LX1) return null; let b = null;
  for (const L of LEVELS) if (x >= L.x0 && x <= L.x1 && z >= L.z0 && z <= L.z1) { if (y === undefined && L.over) continue; const v = L.y0 === L.y1 ? L.y0 : lerp(L.y0, L.y1, L.h ? (x - L.x0) / (L.x1 - L.x0) : (z - L.z0) / (L.z1 - L.z0)); if ((y === undefined || v <= y + .8 || !L.over && v > 1 && y > -1.2) && (b === null || v > b)) b = v; }
  if (b === null) for (const s of SINKS) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) return s.y;
  return b;
}
for (const s of SINKS) for (const [A, h] of [[VR, 0], [HR, 1]]) for (const r of A) { // every road that meets one goes over it on a flat bridge, pavement included
  const m = r.w / 2, e = h ? [s.z0, s.z1, s.x0, s.x1] : [s.x0, s.x1, s.z0, s.z1]; if (r.c < e[0] + 6 || r.c > e[1] - 6 || (r.mid && r.c > e[0] && r.c < e[1] && e[1] - e[0] < 40) || !r.on.some(([a, b]) => a < e[2] + 1 && b > e[3] - 1)) continue;
  const t = r.truss ? 6.1 : m, k = r.truss ? 9.2 : m + 3.4, steps = !s.wet && r.c > e[0] + 20 && r.c < e[1] - 20; for (const [o0, o1, y] of [[-t, t, 0], [-k, -t, .14], [t, k, .14]]) h ? level(s.x0 - .6, r.c + o0, s.x1 + .6, r.c + o1, y) : level(r.c + o0, s.z0 - .6, r.c + o1, s.z1 + .6, y); (s.over ||= []).push({ h, r, a: r.c - k, b: r.c + k, steps });
  if (steps) { const z = r.c + k; level(s.x0 - .6, z, s.x0 + 2.2, z + 1, 0); level(s.x0 - .3, z + 1, s.x0 + 2.2, z + 9.6, 0, s.y, 0); } // and steps down to the path beside it
}
if (BRIDGE) { const B = BRIDGE, m = B.w / 2, w = 3; for (const [o0, o1, k] of [[-m + w, m - w, 0], [-m, -m + w, .2], [m - w, m, .2]]) for (const [p, q, a, b] of [[B.b, B.a, B.top, 0], [B.c, B.b, B.top, B.top], [B.d, B.c, 0, B.top]]) level(p, B.z + o0, q, B.z + o1, a + k, b + k); }
/** the floor you're on, when it isn't the street: a walkway, a bridge, the path by a stream. 0 the rest of the time */
for (const s of SINKS) if (!s.wet && s.over?.length) { const O = s.over.filter(o => o.h), x = s.x0 + 1.4; DECKS.push({ x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1, y: s.y, ways: O.filter(o => o.steps).map(o => [[x - .4, o.b + .5], [x - .4, o.b + 10.2]]), doors: O.map(o => [x, (o.a + o.b) / 2]) }); }
export const FLOOR = { y: 0 };
export const onFloor = (x, z, y) => { const l = LEVELS.length ? levelAt(x, z, y) : null; FLOOR.y = l === null || Math.abs(l) < 1 ? 0 : l; };
/** does something solid get in the way of somebody whose feet are at y? */
export const bars = (s, y) => !(s.ramp && y > .2) && (LEVELS.length === 0 || !(s.low ? y > s.h - .5 : y < -1.2) && !(s.y0 !== undefined && y + 1.7 < s.y0) && !(FLOOR.y > 2 && y > 2 && s.h < y + .25));
/** ground height at a point (paving adds its own 14 cm) */
/** ramps to jump off: x z (the middle), h (the way up it), L long, W wide, H high at the far end. See ramps.js */
export const RAMPS = [];
export function ramp(x, z, h, L = 5.2, W = 3.2, H = 1.25, c) { const r = { x, z, h, L, W, H, c, s: Math.sin(h), k: Math.cos(h), y0: kerbAt(x, z) }, e = L / 2, a = [x + r.s * e, z + r.k * e], w = W / 2, b = Math.abs(r.k) > .5; RAMPS.push(r); const s = b ? solid(a[0] - w, Math.min(a[1], a[1] - r.k * .1), a[0] + w, Math.max(a[1], a[1] - r.k * .1), H + r.y0) : solid(Math.min(a[0], a[0] - r.s * .1), a[1] - w, Math.max(a[0], a[0] - r.s * .1), a[1] + w, H + r.y0); s.ramp = 1; return r; }
/** how high a ramp stands above the ground here */
export function rampAt(x, z) { for (const r of RAMPS) { const dx = x - r.x, dz = z - r.z; if (dx * dx + dz * dz > 16) continue; const l = dx * r.s + dz * r.k, m = dx * r.k - dz * r.s; if (Math.abs(l) <= r.L / 2 && Math.abs(m) <= r.W / 2) return r.H * (l / r.L + .5); } return 0; }
export const heightAt = (x, z, y) => RAMPS.length ? ground(x, z, y) + rampAt(x, z) : ground(x, z, y);
function ground(x, z, y) {
  const l = LEVELS.length ? levelAt(x, z, y) : null; if (l !== null) return l;
  const u = (x - GX0) / G, v = (z - GZ0) / G;
  if (u < 0 || v < 0 || u >= GN - 1 || v >= GM - 1) return 0;
  const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GN + i;
  return lerp(lerp(grid[k], grid[k + 1], a), lerp(grid[k + GN], grid[k + GN + 1], a), b);
}
export function kerbAt(x, z, y) {
  if (LEVELS.length && levelAt(x, z, y) !== null) return 0;
  if (x > PROM.x0 && x < PROM.x1 || x <= PROM.x0 && onPier(x, z) && !(SHORE && x < SHORE.x1)) return .14;
  for (const s of slabs) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) return .14;
  return 0;
}

// ---- solid things, in a spatial hash
const CS = 16, cells = new Map();
const key = (i, j) => i * 4096 + j;
export const solids = [];
/** the leafy part of every tree, for the camera: [x, ground, z, width, height] */
export const CROWNS = [];
/** h: its top. y0: its underside, for things you can go under. low: the top is below the street, so it's only there for people down at the water */
export function solid(x0, z0, x1, z1, h = 50, y0 = undefined) {
  const s = { x0, z0, x1, z1, h }; if (y0 !== undefined) s.y0 = y0; if (h < 0) s.low = 1; solids.push(s);
  for (let i = Math.floor(x0 / CS); i <= Math.floor(x1 / CS); i++) for (let j = Math.floor(z0 / CS); j <= Math.floor(z1 / CS); j++) { const k = key(i + 500, j + 500); (cells.get(k) || cells.set(k, []).get(k)).push(s); }
  return s;
}
const NONE = [];
export const solidsNear = (x, z) => cells.get(key(Math.floor(x / CS) + 500, Math.floor(z / CS) + 500)) || NONE;
/** push a circle out of solid boxes; returns the contact normal or null */
export function collide(p, r) {
  let hit = null;
  for (let ox = -1; ox <= 1; ox += 2) for (let oz = -1; oz <= 1; oz += 2) for (const s of solidsNear(p.x + ox * r, p.z + oz * r)) {
    if (!bars(s, p.y ?? 0)) continue;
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
  for (let t = .6; t < max; t += .45) { const px = x + dx * t, pz = z + dz * t; for (const s of solidsNear(px, pz)) if (s.h > y && !(s.y0 > y + 1) && px > s.x0 - .35 && px < s.x1 + .35 && pz > s.z0 - .35 && pz < s.z1 + .35) return t - .45; }
  return max;
}

// ---- route graph
const lines = [];
// a road with something down its middle is two lines, and the lanes either side stop at it
const midOf = c => VR.find(r => r.c === c)?.mid || 0;
VR.forEach(r => r.on.forEach(([a, b]) => { for (const o of r.mid ? [-r.mid, r.mid] : [0]) lines.push({ h: 0, c: r.c + o, a, b, w: r.w, road: r }); }));
HR.forEach(r => r.on.forEach(([a, b]) => { for (const o of r.mid ? [-r.mid, r.mid] : [0]) lines.push({ h: 1, c: r.c + o, a: r.quay ? -356 : a, b, w: r.w, road: r }); }));
if (HILL.from === 0 && !HILL.none) lines.push({ h: 1, c: HILL.z, a: HILL.x + HILL.R - 3, b: VR.find(r => r.c > HILL.x + HILL.R).c, w: 8 });
alleys.forEach(a => lines.push({ h: a.h, c: a.c, a: a.h ? a.a + midOf(a.a) : a.a, b: a.h ? a.b - midOf(a.b) : a.b, w: a.w, slow: 1.12, alley: a }));
export const nodes = []; export const edges = []; const nk = new Map();
const node = (x, z) => { const k = Math.round(x * 2) + ',' + Math.round(z * 2); if (!nk.has(k)) { nk.set(k, nodes.length); nodes.push({ x, z, e: [], i: nodes.length }); } return nk.get(k); };
const link = (a, b, slow = 1, line) => { const A = nodes[a], B = nodes[b], L = Math.hypot(A.x - B.x, A.z - B.z); const e = { a, b, L, cost: L * slow, line }; edges.push(e); A.e.push(e); B.e.push(e); };
for (const l of lines) {
  const at = new Set([l.a, l.b]);
  for (const m of lines) if (m.h !== l.h && m.c >= l.a - .1 && m.c <= l.b + .1 && l.c >= m.a - .1 && l.c <= m.b + .1) at.add(m.c);
  const s = [...at].sort((a, b) => a - b);
  for (let i = 0; i < s.length - 1; i++) { if (s[i + 1] - s[i] < .6) continue; link(l.h ? node(s[i], l.c) : node(l.c, s[i]), l.h ? node(s[i + 1], l.c) : node(l.c, s[i + 1]), l.slow || 1, l); }
}
// the wharf: along the water, and in Taipei round the stacked containers
{ let prev = -1; const w = { h: 0, c: -356, a: -200, b: 200, w: 8 }, bz = COURTS[CITY][1], PAST = [[-356, bz - 12.5], [-367.6, bz - 10], [-367.6, bz + 10], [-356, bz + 13]]; /* round the badminton courts */ lines.push(w); for (const [x, z] of MAP.VR[0].zh === '環河路' ? [[-356, -200], [-356, -90], ...PAST, [-356, 0], [-356, 85], [-350.3, 101], [-350.3, 150], [-356, 168], [-356, 200]] : [...[-200, ...HR.filter(r => r.quay || r.on.some(q => q[0] < W0)).map(r => r.c), 200].map(z => [-356, z]), ...PAST].sort((a, b) => a[1] - b[1])) { const n = node(x, z); if (prev >= 0) link(prev, n, 1.1, w); prev = n; } }
if (!HILL.none) { let prev = HILL.from ? node(297, 85) : node(HILL.x + HILL.R - 3, HILL.z); for (let i = 0; i < hillPath.length; i += 3) { const n = node(...hillPath[i]); if (n !== prev) link(prev, n, 1); prev = n; } }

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
  if (!HILL.none && (HILL.rect ? x > HB[0] + 2 && x < HB[2] - 2 && z > HB[1] + 2 && z < HB[3] - 2 : x > 300 && Math.hypot(x - HILL.x, z - HILL.z) < HILL.R + 4)) return { zh: HILL.zh, en: HILL.en };
  if (x < W0 - 6 && x > -588) return MAP.quay; if (MAP.plaza && x < -588) return MAP.plaza;
  for (const r of VR) if (Math.abs(x - r.c) < r.w / 2 && (r.all || exists(r, z, 8))) return r;
  for (const r of HR) if (Math.abs(z - r.c) < r.w / 2 && (r.all || exists(r, x, 8))) return r;
  let b = VR[0], d = 1e9; for (const r of VR) if (Math.abs(x - r.c) < d) { d = Math.abs(x - r.c); b = r; }
  const n = 1 + Math.abs(Math.floor((z + 300) / 14)), [zh, en] = MAP.lane(n); return { zh: b.zh + zh, en: `${b.en}, ${en}` };
}
export const DISTRICTS = MAP.areas;
export function districtAt(x, z) {
  if (FOODSTREET && Math.abs(x - FOODSTREET.x) < FOODSTREET.rx && Math.abs(z - FOODSTREET.z) < FOODSTREET.rz) return 'food';   if (isMarket(x, z)) return 'market'; if (DISTRICTS.south && x < -586) return 'south'; if (x < W0 - 6 && !PIERS.some(p => p.deck && x > p.x0 - .5 && x < p.x1 + .5 && z > p.z0 - .5 && z < p.z1 + .5)) return 'river'; if (!HILL.none && (HILL.rect ? Math.hypot(x - HILL.x, z - HILL.z) < HILL.R : x > 299) && heightAt(x, z) > .5) return 'hill'; if (DISTRICTS.north && z > SINKS[0].z1) return 'north';
  let c = QUAY, r = 0; for (let i = QUAY; i < VR.length - 1; i++) if (x > VR[i].c) c = i; for (let i = 0; i < HR.length - 1; i++) if (z > HR[i].c) r = i;
  return districtOf(c, r);
}

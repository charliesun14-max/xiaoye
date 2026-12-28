// Builds the ordinary fabric of the city: ground, buildings, signs, lamps, trees and the baked light map.
import { THREE, GB, M, rng, col, mul, sidesOf, UVW, clamp, lerp, TAU } from './core.js';
import { treeGeo, leafMat, shade } from './leaves.js';
import { VR, HR, LMRECT, MARKET, slabs, PROM, solid, solids, alleys, isMarket, heightAt, CROWNS, QUAY, W0, E0, N0, S0, SINKS, SHORE, stretches, exists, drivable } from './plan.js';
import { MAP } from './maps.js';
import { CITY } from './where.js';
import { F, fuv, SHOPS } from './paint.js';
import { HALLS } from './poolplan.js';
import { PLACES, nearPlace } from './places.js';
import { slotUV } from './kit.js';
import { furnish, waterTank } from './roofs.js';
import { pack, CARE, MIRROR } from './lean.js';
import { S as NE, PROUD, scheme, onWall, strip as stripOf, tag, buildWalls, lightFacades } from './facades.js';

const GF = 4.1, FH = 3.15;

// ---- baked light: every lamp, shopfront and sign leaves its colour on this map
export class LightMap {
  constructor() { this.k = 2; this.c = document.createElement('canvas'); this.c.width = (LMRECT.x1 - LMRECT.x0) * 2; this.c.height = (LMRECT.z1 - LMRECT.z0) * 2; this.g = this.c.getContext('2d'); this.g.fillStyle = '#000'; this.g.fillRect(0, 0, this.c.width, this.c.height); this.g.globalCompositeOperation = 'lighter'; }
  spot(x, z, r, hex, k = .5) {
    k *= .74; const X = (x - LMRECT.x0) * 2, Y = (z - LMRECT.z0) * 2, R = r * 2, g = this.g, q = g.createRadialGradient(X, Y, 0, X, Y, R), c = new THREE.Color(hex), s = a => `rgba(${c.r ** (1 / 2.2) * 255 | 0},${c.g ** (1 / 2.2) * 255 | 0},${c.b ** (1 / 2.2) * 255 | 0},${a})`;
    q.addColorStop(0, s(k)); q.addColorStop(.35, s(k * .55)); q.addColorStop(.7, s(k * .16)); q.addColorStop(1, s(0)); g.fillStyle = q; g.fillRect(X - R, Y - R, R * 2, R * 2);
  }
}
export const lm = new LightMap();

// ---- instanced props, split by area so far ones are culled
/** a builder that builds nothing, to find out where things will stand */
const NOTHING = Object.fromEntries(['cube', 'limb', 'cyl', 'quad', 'geo', 'ball'].map(k => [k, () => {}]));
/** where the light of every street lamp comes from */
export const LAMPS = [];
export class Props {
  /** low: a plainer one, from further off and in the wet ground. dry: never seen in the wet ground */
  constructor(geo, mat, cell = 65, low = null) { Props.all.push(this); this.low = low; this.lo = []; this.im = []; this.geo = geo; this.mat = mat; this.cell = cell; this.m = new Map(); }
  add(x, y, z, ry = 0, s = 1, c = null, sy = s) { if (this.tint) { const t = this.tint(x, z); c = c ? c.map((v, i) => v * t[i]) : t; } if (this.crown) CROWNS.push([x, y, z, s, sy]); const k = Math.floor(x / this.cell) + ',' + Math.floor(z / this.cell); (this.m.get(k) || this.m.set(k, []).get(k)).push([M(x, y, z, 0, ry, 0, s, sy, s), c]); }
  build(scene) {
    for (const l of this.m.values()) {
      const im = new THREE.InstancedMesh(this.geo, this.mat, l.length); const tint = l.some(e => e[1]);
      l.forEach((e, i) => { im.setMatrixAt(i, e[0]); if (tint) im.setColorAt(i, new THREE.Color(...(e[1] || [1, 1, 1]))); });
      im.computeBoundingSphere(); scene.add(im); this.im.push(im);
      if (this.low) { const lo = new THREE.InstancedMesh(this.low, this.mat, l.length); lo.instanceMatrix = im.instanceMatrix; lo.instanceColor = im.instanceColor; lo.boundingSphere = im.boundingSphere; im.layers.set(1); im.lo = lo; scene.add(lo); } else if (this.dry) im.layers.set(1);
    }
  }
}

Props.all = [];
/** leave out the lamps, trees and boxes too far away to make out */
Props.near = (x, z, R) => { for (const P of Props.all) for (const m of P.im) { const b = m.boundingSphere; const d = Math.hypot(b.center.x - x, b.center.z - z) - b.radius; m.visible = d < R; if (m.lo) { m.lo.visible = d < R; m.visible = d < 28; m.lo.layers.set(m.visible ? MIRROR : 0); } } }; // from further off, and in puddles, trees have fewer leaves

export function buildCity(scene, mats, sheets, seed = 2024) {
  const r = rng(seed), { shop } = sheets, vs = shop.vs, dec = sheets.decal;
  const parked = [], bulbs = [], chunks = []; lightFacades(mats.f, shop);
  const flush = ch => { for (const k of ['f', 's', 'd']) if (ch[k].v) { const m = new THREE.Mesh(k === 'f' ? buildWalls(ch.f) : ch[k].build(), mats[k] || mats.s); scene.add(m); chunks.push(m); if (k === 'd') { m.layers.set(1); small.push(m); } } const T = new Map(); for (const a of ch.t || []) { const k = Math.round((a[0] + a[2]) / 180) * 1000 + Math.round((a[1] + a[3]) / 180); (T.get(k) || T.set(k, []).get(k)).push(a); }
    for (const l of T.values()) { const X = l.flatMap(a => [a[0], a[2]]), Z = l.flatMap(a => [a[1], a[3]]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z); tops.push({ l, x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2, i: 0, g: null, m: null }); } };
  /** what stands on the roofs is only there when it's near enough to see */
  const roofs = (p, all) => { for (const m of small) { const b = m.geometry.boundingSphere, k = b.center; m.visible = Math.hypot(k.x - p.x, k.y - p.y, k.z - p.z) - b.radius < 85; } // plants, washing and air conditioners: too small to see from further off
    // made when you come near, a few roofs a frame, and given up again when you leave
    const far = p.y < 9 && CARE ? -1e3 : p.y < 14 ? 62 : CARE ? 170 : 250; /* on a phone, nobody in the street sees a roof */ let best = null, bd = 1e9; for (const t of tops) { const d = Math.hypot(t.x - p.x, t.z - p.z) - t.r; if (t.m) { t.m.visible = d < far; if (d > far * 1.25 + 30) { scene.remove(t.m); t.m.geometry.dispose(); t.m = null; } } else if (d < far && (all || d < bd)) { bd = d; best = t; if (all) make(t, 1); } }
    if (best && !best.m) make(best, 0); };
  const make = (t, all) => { t.g ||= new GB(); const t0 = performance.now(); while (t.i < t.l.length && (all || performance.now() - t0 < 1.5)) { const a = t.l[t.i++]; if (typeof a[4] === 'function') a[4](t.g); else furnish(t.g, a[0], a[1], a[2], a[3], a[4], a[5], a[6].slice(), a[7]); } if (t.i < t.l.length) return; /* each step in a frame of its own, so that nothing hitches */ if (!t.b) { t.b = t.g.build(); if (!all) return; } if (!t.k) { t.k = pack(t.b); if (!all) return; } t.m = new THREE.Mesh(t.k, mats.s); scene.add(t.m); t.g = t.b = t.k = null; t.i = 0; };
  /** what will stand on this roof: only where it is, for now */
  const upTop = (ch, a) => { const l = ch.t, q = [...a.slice(0, 6), a[6].slice(), a[7]]; furnish(NOTHING, ...a); l.push(q); };
  const chunk = () => ({ f: new GB(), s: new GB(), d: new GB(), t: [] }), tops = [], small = [];

  // ================= ground =================
  const g = new GB(), K = (k, d = 0) => [k, d];
  const asphalt = col('#404247'), pave = { old: col('#8d8078'), ximen: col('#8b8a8c'), mid: col('#86888a'), xinyi: col('#9a9894'), res: col('#858783') };
  /** a flat piece of ground with the streams cut out of it. what goes over them is built with them, in water.js */
  const cut = (x0, z0, x1, z1, f, l = SINKS) => { const s = l[0]; if (!s) return f(x0, z0, x1, z1); const a = Math.max(x0, s.x0), b = Math.min(x1, s.x1), c = Math.max(z0, s.z0), d = Math.min(z1, s.z1), n = l.slice(1); if (a >= b || c >= d) return cut(x0, z0, x1, z1, f, n); if (x0 < a) cut(x0, z0, a, z1, f, n); if (b < x1) cut(b, z0, x1, z1, f, n); if (z0 < c) cut(a, z0, b, c, f, n); if (d < z1) cut(a, d, b, z1, f, n); };
  const WANT = [...CITY === 'taipei' ? Object.values(PLACES).filter(p => p.shop || p.id === 'hospital') : MAP.shops || [], { shop: 'cues', npc: HALLS[CITY] }];
  const Z0 = N0 - 40, Z1 = MAP.quayEnd ? MAP.quayEnd + 34 : S0 + 40; cut(PROM.x1, Z0, E0 + 40, Z1, (a, b, c, d) => g.flat(a, b, c, d, 0, UVW, asphalt, 0, K(0)));
  cut(-900, -700, PROM.x0, 700, (a, b, c, d) => g.flat(a, b, c, d, -.02, UVW, col('#0d1a22'), 0, K(3)), SHORE ? [SHORE] : []);
  if (SHORE) { const s = SHORE; g.flat(s.x0, s.z0, s.x1, s.z1, 0, UVW, asphalt, 0, K(0)); g.quad([s.x1, -.6, s.z1], [s.x1, -.6, s.z0], [s.x1, 0, s.z0], [s.x1, 0, s.z1], UVW, col('#8a877f'), 0, K(1)); } // the pavement's own curb goes on from there
  cut(PROM.x0, Z0, PROM.x1, Z1, (x0, z0, x1, z1) => { /* cool gray stone by the water, warm down the middle where the gardens are */ for (const [a, b, c] of [[-1e3, -371.6, '#666a6e'], [-371.6, -353.8, '#7d786e'], [-353.8, -346.2, '#7b6a5c'], [-346.2, 1e3, '#76726a']]) { const l = Math.max(a, x0), h = Math.min(b, x1); if (h - l > .01) g.flat(l, z0, h, z1, .14, UVW, col(c), 0, K(5, 1)); }
    if (x1 === PROM.x1) g.quad([PROM.x1, 0, z1], [PROM.x1, 0, z0], [PROM.x1, .14, z0], [PROM.x1, .14, z1], UVW, col('#a8a59c'), 0, K(1));
    if (x0 === PROM.x0) g.quad([PROM.x0, -.5, z0], [PROM.x0, -.5, z1], [PROM.x0, .14, z1], [PROM.x0, .14, z0], UVW, col('#8a877f'), 0, K(1)); });
  for (const s of slabs) {
    const kind = s.sp === 'park' ? 1 : s.sp ? 5 : s.d === 'xinyi' ? 5 : 1, c = s.sp === 'temple' ? col('#a39a8a') : pave[s.d];
    g.flat(s.x0, s.z0, s.x1, s.z1, .14, UVW, c, 0, K(kind));
    const sd = sidesOf(s.x0, s.z0, s.x1, s.z1); for (const k in sd) g.wall(sd[k], 0, sd[k].L, 0, .14, 0, UVW, col('#b9b6ad'), 0, K(2));
  }
  // paint
  const white = col('#d9d9d2'), yellow = col('#e0a92a'), red = col('#a8322a');
  const Y = .012; const strip = (h, c, a, b, o, w, co) => h ? g.flat(a, c + o - w / 2, b, c + o + w / 2, Y, UVW, co, 0, K(2)) : g.flat(c + o - w / 2, a, c + o + w / 2, b, Y, UVW, co, 0, K(2));
  const decal = (x, z, w, l, yaw, uv, co = white) => { const c = Math.cos(yaw), s = Math.sin(yaw), P = (u, v) => [x + u * c + v * s, Y + .003, z - u * s + v * c]; g.quad(P(-w / 2, l / 2), P(w / 2, l / 2), P(w / 2, -l / 2), P(-w / 2, -l / 2), uv, co, 0, K(6)); };
  const lights = [];
  const roads = (A, B, h) => A.forEach(R => {
    for (const [from, to] of stretches(R, B)) {
      const a = from.c + from.w / 2, b = to.c - to.w / 2, c = R.c, hw = R.w / 2, split = R.mid > 8 ? R.mid - 4.4 : 0; // a road with a stream down its middle is two, one way each
      const mk = !drivable(R, (a + b) / 2), sea = h && from.far; // over the river it's the bridge's own road
      if (sea) { for (const [e, q] of [[a, 1], [b, -1]]) lights.push({ h, c, road: R, cross: q > 0 ? from : to, e, dir: -q, side: -q }); continue; }
      for (const sd of [-1, 1]) strip(h, c, a, b, sd * (hw - .3), .12, mk ? white : r() < .6 ? red : yellow);
      if (mk) continue;
      const wide = R.w >= 20;
      if (split) for (const sd of [-1, 1]) strip(h, c, a, b, sd * split, .12, yellow); if (!R.mid) { strip(h, c, a + 9.4, b - 9.4, .14, .11, yellow); strip(h, c, a + 9.4, b - 9.4, -.14, .11, yellow); }
      if (wide) for (const sd of [-1, 1]) { const o = split ? (split + hw) / 2 : R.w >= 26 ? 6.6 : R.w * .27; for (let t = a + 10; t < b - 12; t += 7) strip(h, c, t, t + 3, sd * o, .13, white); }
      for (const [e, q] of [[a, 1], [b, -1]]) {
        if ((q > 0 ? from : to).end) continue; for (let o = -hw + .8; o < hw - .4; o += .95) { if (split && Math.abs(o) < split) continue; const p = e + q * 1, p2 = e + q * 3.9; strip(h, c, Math.min(p, p2), Math.max(p, p2), o, .48, white); } // zebra
        // the approach side: right-hand traffic. on this end cars approaching travel along -q
        const dir = -q, side = h ? dir : -dir, i0 = split ? split + .2 : R.w === 26 ? 1.8 : .4;
        const o0 = side * i0, o1 = side * (hw - .5), lo = Math.min(o0, o1), hi = Math.max(o0, o1), sp = e + q * 4.7, sq = e + q * 8.6;
        strip(h, c, Math.min(sp, sp + q * .4), Math.max(sp, sp + q * .4), (lo + hi) / 2, hi - lo, white);
        strip(h, c, Math.min(sq, sq + q * .16), Math.max(sq, sq + q * .16), (lo + hi) / 2, hi - lo, white);
        for (const o of [lo, hi]) strip(h, c, Math.min(sp, sq), Math.max(sp, sq), o, .14, white);
        const yaw = h ? (dir > 0 ? -Math.PI / 2 : Math.PI / 2) : (dir > 0 ? Math.PI : 0), m = (sp + sq) / 2 + q * .1, n = R.w >= 20 ? 2 : 1;
        for (let u = 0; u < n; u++) { const o = lerp(lo, hi, (u + .5) / n); h ? decal(m, c + o, 3, 3, yaw, dec.scooter) : decal(c + o, m, 3, 3, yaw, dec.scooter); }
        if (wide) { const o = lerp(lo, hi, .75), t = e + q * 14; h ? decal(t, c + o, 1.6, 4, yaw, dec.arrow) : decal(c + o, t, 1.6, 4, yaw, dec.arrow); }
        if (r() < .3) { const o = (lo + hi) / 2, t = e + q * 22; h ? decal(t, c + o, 2.4, 4, yaw, r() < .5 ? dec.slow : dec.yield) : decal(c + o, t, 2.4, 4, yaw, dec.slow); }
        lights.push({ h, c, road: R, cross: q > 0 ? from : to, e, dir, side });
      }
      if (r() < .8) { const t = lerp(a, b, .3 + r() * .4), o = (r() < .5 ? 1 : -1) * hw * .5; h ? decal(t, c + o, 1.1, 1.1, 0, dec.manhole) : decal(c + o, t, 1.1, 1.1, 0, dec.manhole); }
    }
  });
  roads(VR, HR, 0); roads(HR, VR, 1);
  if (!MARKET.h && MARKET.x < 1e5) { decal(-150, 19, 6, 4.6, Math.PI, dec.market); decal(-150, 158, 6, 4.6, 0, dec.market); }
  for (const a of alleys) { const L = a.b - a.a; for (const [t, s] of [[a.a + 13, 1], [a.b - 13, -1]]) if (L > 30) a.h ? decal(t, a.c, 2, 3, s > 0 ? -Math.PI / 2 : Math.PI / 2, dec.slow) : decal(a.c, t, 2, 3, s > 0 ? Math.PI : 0, dec.slow); }

  // ================= buildings =================
  const MAIN = { old: [F.brick, F.brick, F.dihua, F.dihua, F.white, F.pink], ximen: [F.white, F.ribbon, F.grid, F.fins, F.beige, F.dark], mid: [F.ribbon, F.fins, F.grid, F.beige, F.brown, F.hotel, F.white], res: [F.beige, F.pink, F.white, F.brown, F.beige], xinyi: [F.glass, F.dark, F.grid, F.hotel, F.glass] };
  const pickShop = {}; for (const d of ['old', 'ximen', 'mid', 'xinyi', 'res']) { const l = []; for (const s of Object.values(SHOPS)) if (s.d.includes(d)) for (let i = 0; i < Math.max(1, s.w * 4 | 0); i++) l.push(s); pickShop[d] = l; }
  const ORDER = ['S', 'E', 'N', 'W'];
  const face = (gb, f, s0, s1, y0, floors, kind, tint, ratio, o = 0, fh = FH, top = 0, N = null) => {
    const L = s1 - s0, Ht = floors * fh, nb = Math.max(1, Math.round(L / 3.1));
    for (let j = 0; j < floors; j += 6) { const nf = Math.min(6, floors - j); for (let i = 0; i < nb; i += 6) { const n = Math.min(6, nb - i); gb.wall(f, s0 + L * i / nb, s0 + L * (i + n) / nb, y0 + j * fh, y0 + (j + nf) * fh, o, fuv(kind, r.int(0, 6 - n), r.int(0, 6 - nf), n, nf), tint, 1, [r() * 50 + .1, ratio]); if (N) tag(gb, N, kind, L * i / nb, L * (i + n) / nb, j * fh, (j + nf) * fh, L, Ht, fh); } }
    if (top) { gb.wall(f, s0, s1, y0 + Ht, y0 + Ht + top, o, fuv(F.side, 0, 5.1, .4, .1), mul(tint, .9), 0, [0, 0]); if (N) tag(gb, N, kind, 0, L, Ht, Ht + top, L, Ht, fh); }
  };
  /** the raised band between storeys that carries the neon on some fronts. a and b say whether it turns the corner at either end */
  const bands = (ch, f, y0, n, kind, tint, N, a, b) => {
    const d = PROUD[N.sc]; if (!d) return; const [c, h] = stripOf(kind), g = ch.f, L = f.L, hh = h * FH * .94, A = a ? -d : .04, Z = b ? L + d : L - .04, i0 = a ? 0 : .04, i1 = b ? L : L - .04, dk = mul(tint, .55), P = (s, y, o) => [f.x + f.tx * s + f.nx * o, y, f.z + f.tz * s + f.nz * o], nb = clamp(Math.round(L / 3.1), 1, 6), plain = fuv(F.side, 0, 5.1, .4, .1);
    for (let k = 1; k < n; k++) { const y = (k + c) * FH, lo = y0 + y - hh, hi = y0 + y + hh; g.wall(f, A, Z, lo, hi, d, fuv(kind, 0, 2 + c - h * .94, nb, h * 1.88), tint, 0, [0, 0]); tag(g, N, kind, A, Z, y - hh, y + hh, L, n * FH, FH);
      g.quad(P(A, hi, d), P(Z, hi, d), P(i1, hi, 0), P(i0, hi, 0), plain, dk, 0, [0, 0]); g.quad(P(i0, lo, 0), P(i1, lo, 0), P(Z, lo, d), P(A, lo, d), plain, dk, 0, [0, 0]); if (!a) g.quad(P(A, lo, 0), P(A, lo, d), P(A, hi, d), P(A, hi, 0), plain, dk, 0, [0, 0]); if (!b) g.quad(P(Z, lo, d), P(Z, lo, 0), P(Z, hi, 0), P(Z, hi, d), plain, dk, 0, [0, 0]); }
  };
  /** where the back lanes have room for something against the wall, and where they have signs. for lanes.js */
  const nooks = [], lanesigns = [], ra = rng(8080), nookAt = (x, z) => { const h = Math.sin(Math.round(x * 4) * 12.9898 + Math.round(z * 4) * 78.233) * 43758.5453; return h - Math.floor(h); };
  const MUTE = { box() { }, quad() { } }; MUTE.s = MUTE.d = MUTE; /** a pole may go up this far from where two shops meet */
  const R_POLE = (U, s) => U.some(u => Math.abs(Math.abs(s - u.a) - 1.35) < .5);
  const vsign = (ch, f, s, y, w, k = 1, list = vs, r1 = r) => { // a lightbox standing out from the wall
    const v = r1.pick(list), t = { x: f.x + f.tx * s, z: f.z + f.tz * s, tx: f.nx, tz: f.nz, nx: -f.nz, nz: f.nx }, h = w * 4;
    ch.s.box(t, .22, .22 + w, y, y + h, -.13, .13, v.uv, [1, 1, 1], .95 * k, 'FB', [r1() < .5 ? 2 : .35 + r1() * .6, 0]);
    ch.s.box(t, .22, .22 + w, y, y + h, -.13, .13, UVW, col('#3a3a3e'), 0, 'LRTU'); ch.s.box(t, 0, .24, y + h * .15, y + h * .15 + .08, -.04, .04, UVW, col('#555'), 0, 'FBTU'); ch.s.box(t, 0, .24, y + h * .85, y + h * .85 + .08, -.04, .04, UVW, col('#555'), 0, 'FBTU');
    lm.spot(f.x + f.tx * s + f.nx * 2, f.z + f.tz * s + f.nz * 2, 8, v.c, .26 * k); return h;
  };
  const acUnit = (ch, f, s, y) => { ch.s.box(f, s, s + .85, y, y + .6, 0, .38, UVW, col('#c9c9c2'), 0, 'FLRTU'); ch.s.box(f, s + .1, s + .5, y + .08, y + .52, .38, .39, UVW, col('#6f7270'), 0, 'F'); };
  const AWN = ['#b5362c', '#2f6a4a', '#33588a', '#d9d2c0', '#c98a2c', '#7a3a4a'];
  const tank = (ch, x, z, y) => waterTank(ch.s, x, z, y);

  const blds = [];
  let bare = 0; // under a tower
  function roofStuff(ch, x0, z0, x1, z1, y, d) {
    const RB = blds.length ? blds[blds.length - 1].roof = [] : [];
    const W = x1 - x0, D = z1 - z0; ch.f.flat(x0, z0, x1, z1, y, fuv(F.roof, 0, 0, 6, 6), mul(r.pick([col('#8f9c8f'), col('#7f8a84'), col('#a29f98'), col('#6c8a76')]), 2.1), 0, [0, 0]); const N = blds[blds.length - 1]?.neon; if (N) tag(ch.f, { ...N, sc: NE.roof, gain: .8 }, F.roof, 0, W, 0, D, W, D, D);
    if (Math.min(W, D) < 6) return;
    if (r() < (d === 'res' || d === 'old' ? .62 : .3)) { // the unofficial extra floor, in corrugated iron
      const w = W * (.45 + r() * .4), l = D * (.35 + r() * .35), a = x0 + r() * (W - w), b = z0 + r() * (D - l), h = 2.5, c = r.pick([col('#5f8a78'), col('#7a8d98'), col('#9a5a4a'), col('#4f7396'), col('#b8b8ae')]), sd = sidesOf(a, b, a + w, b + l);
      RB.push({ x0: a, z0: b, x1: a + w, z1: b + l, h: 3 }); for (const k in sd) { ch.f.wall(sd[k], 0, sd[k].L, y, y + h, 0, fuv(F.tin, 0, 0, Math.min(6, sd[k].L / 2), 2), c, 0, [0, 0]); if (N) tag(ch.f, { ...N, sc: NE.eave }, F.tin, 0, sd[k].L, 0, h, sd[k].L, h, h); }
      const e = .4; ch.f.quad([a - e, y + h, b + l + e], [a + w + e, y + h, b + l + e], [a + w + e, y + h + .9, b - e], [a - e, y + h + .9, b - e], fuv(F.tin, 0, 0, 6, 4), mul(c, 1.15), 0, [0, 0]); if (N) tag(ch.f, { ...N, sc: NE.roof, gain: .6 }, F.roof, 0, w + e * 2, 0, l + e * 2, w + e * 2, l + e * 2, l + 1);
      for (const xx of [a, a + w]) ch.f.quad([xx, y + h, b], [xx, y + h, b + l], [xx, y + h, b + l], [xx, y + h + .9, b], UVW, mul(c, .3), 0, [0, 0]);
      if (r() < .4) { const f = sd[r.pick(ORDER)]; ch.s.wall(f, f.L * .3, f.L * .3 + 1.6, y + .9, y + 1.9, .02, UVW, col('#ffd9a0'), 1.1, [r() * .9 + .1, 0]); }
    }
    const n = 1 + (r() * 3 | 0); const tx = x0 + 1.3 + r() * Math.max(0, W - 2.6 - n * 1.8), tz = r() < .5 ? z0 + 1.4 : z1 - 1.4; for (let i = 0; i < n && tx + i * 1.8 < x1 - .8; i++) { RB.push({ x0: tx + i * 1.8 - .75, x1: tx + i * 1.8 + .75, z0: tz - .75, z1: tz + .75, h: 2.4 }); { const X = tx + i * 1.8; ch.t.push([X - 1, tz - 1, X + 1, tz + 1, g => tank({ s: g }, X, tz, y)]); } }
    if (!bare) upTop(ch, [x0, z0, x1, z1, y, d, RB, 0]);
  }

  const rooms = [], fr = new GB(), uvOf = G => slotUV(G);
  const LEAF = ['#3f7a3a', '#2f6334', '#5a9a48', '#6a8f3a'].map(col);
  /** potted green: arching blades rather than a ball */
  const shrub = (g, x, y, z, s) => { const n = 7 + (r() * 5 | 0); for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), l = (.3 + r() * .4) * s, up = (.5 + r() * .6) * s, w = .07 * s, dx = Math.cos(a), dz = Math.sin(a), c = r.pick(LEAF), m = [x + dx * l * .5, y + up * .85, z + dz * l * .5], t = [x + dx * l, y + up * .6, z + dz * l], b = [x, y, z]; for (const q of [1, -1]) { const e = [m[0] - dz * w * q, m[1] - .03, m[2] + dx * w * q]; g.quad(e, t, m, b, UVW, c); g.quad(e, b, m, t, UVW, c); } } }; // both halves start at the outer corner: starting at the stem drew the fold twice in one place
  const CLOTH = ['#e8e4da', '#8fb0c8', '#d88f9a', '#33435c', '#d8a13a', '#5f7f6a', '#c8352c'].map(col);
  const laundry = (ch, f, s, y) => { ch.s.box(f, s, s + 2.2, y, y + .025, .55, .575, UVW, col('#c9ced0'), 0, 'FBTU'); for (const e of [s, s + 2.2]) ch.s.box(f, e, e + .03, y - .02, y + .01, 0, .58, UVW, col('#8f979a'), 0, 'LRTU'); for (let i = 0; i < 6; i++) if (r() < .8) { const a = s + .08 + i * .35, h = .4 + r() * .45; ch.s.box(f, a, a + .3, y - h, y, .555, .57, UVW, r.pick(CLOTH), 0, 'FB'); } };
  // what the pillars of an arcade are dressed in, one of four ways to a building: tiles up to the chest, dark polished stone, painted bands, or bare with ribs. Every one of them has light in it
  const SHAFT = ['#b5aa9a', '#2c3039', '#a3a7a6', '#c2b8a4'].map(col), TILE = ['#2c5f54', '#6d2c2a', '#2b4a72', '#85703f', '#5a3a62', '#31555f'].map(col), GRAN = col('#33363c'), TRIM = col('#e6ddc8'), CHR = col('#b8c2c8');
  const clad = (ch, f, s0, s1, B) => {
    const k = B.seed % 4, c = TILE[(B.seed >> 3) % 6], hex = col(B.neon.hex), W = (y0, y1, o, co, em, fc = 'FBLR', ax) => ch.s.box(f, s0 - o, s1 + o, y0, y1, -.5 - o, o, UVW, co, em, fc, ax), V = (s, w, y0, y1, o, co, em, fc = 'F') => ch.s.box(f, s - w / 2, s + w / 2, y0, y1, 0, o, UVW, co, em, fc, em ? [2, 0] : undefined), m = (s0 + s1) / 2, e = .055, top = GF - .5;
    W(.14, GF, 0, mul(SHAFT[k], k === 1 ? 1 : B.pc), 0); W(.14, k === 1 ? .36 : .52, .03, k === 1 ? CHR : GRAN, 0, 'FBLRT', k === 1 ? [0, 1] : [0, 0]);
    if (k === 0) { if (!CARE) { W(.52, 1.72, .012, c, .02, 'FBLRT', [0, 0]); W(1.72, 1.79, .022, TRIM, 0, 'FBLRTU'); } for (const s of [s0 + e, s1 - e]) V(s, .035, 1.95, top, .014, hex, 1.9, 'FLR'); }
    else if (k === 1) V(m, .05, .5, top + .1, .016, hex, 2.1, 'FLR');
    else if (k === 2) { if (!CARE) W(.52, 2.3, .012, c, .02, 'FBLRT', [0, 0]); for (let i = 0; i < (CARE ? 1 : 3); i++) W(2.62 + i * .24, 2.665 + i * .24, .02, hex, 1.8 - i * .35, 'FBLRTU', [2, 0]); }
    else { if (!CARE) for (const q of [-.13, 0, .13]) V(m + q, .05, .56, top, .022, mul(SHAFT[3], .82), 0, 'FLR'); W(.52, .56, .045, col('#ffd9a0'), 1.5, 'FBLR', [2, 0]); W(top + .06, top + .11, .03, hex, 1.8, 'FBLRTU', [2, 0]); }
  };
  const pillar = (ch, B, f, A, Bb, u) => { const P = (s0, s1) => { const q = .8 + r() * .3; B.pc ??= q; clad(ch, f, s0, s1, B); const c = [f.x + f.tx * s0, f.z + f.tz * s0, f.x + f.tx * s1 - f.nx * .5, f.z + f.tz * s1 - f.nz * .5]; B.pil.push({ x0: Math.min(c[0], c[2]), z0: Math.min(c[1], c[3]), x1: Math.max(c[0], c[2]), z1: Math.max(c[1], c[3]), h: GF }); }; P(A + (A > .01 ? -.24 : 0), A + (A > .01 ? .24 : .46)); if (Bb > f.L - .01) P(f.L - .46, f.L); };
  /** divide the ground floor into rooms. every opening on the street gets a real one behind it */
  function layout(B, sd, rec) {
    const vis = k => B.faces[k] === 'street' || B.faces[k] === 'alley', U = {}, [ix0, iz0, ix1, iz1] = B.I, all = [];
    const cand = ORDER.filter(vis).sort((p, q) => (B.faces[q] === 'street') * 30 + sd[q].L - (B.faces[p] === 'street') * 30 - sd[p].L), sk = cand[0];
    ORDER.forEach((k, i) => {
      if (!vis(k)) return; const f = sd[k], p = ORDER[(i + 3) % 4], q = ORDER[(i + 1) % 4], s0 = rec[p], s1 = f.L - rec[q], L = [], per = B.faces[k] === 'street' ? 7.2 : 7.8; U[k] = L;
      const cut = (a, b) => { const W = b - a; if (W < .3) return; const nu = Math.max(1, Math.round(W / per)); for (let u = 0; u < nu; u++) L.push({ k, f, a: a + W * u / nu, b: a + W * (u + 1) / nu }); }, SW = 1.6;
      if (k === sk) { // the way upstairs: a narrow door between the shops
        const W = s1 - s0, both = vis(p) && vis(q), n0 = Math.max(1, Math.round((W - SW) / per)); let at; if (n0 > 1) at = s0 + (W - SW) * (n0 >> 1) / n0; else if (both) at = W > 6.4 ? s0 + (W - SW) / 2 : s0 + W / 2 - SW / 2; else at = vis(p) ? s1 - SW : s0; cut(s0, at); L.push({ k, f, a: at, b: Math.min(s1, at + SW), stair: 1 }); cut(at + SW, s1);
      } else if (vis(p) && vis(q) && s1 - s0 > 4.8 && s1 - s0 < per * 1.5) { const m = (s0 + s1) / 2; L.push({ k, f, a: s0, b: m }, { k, f, a: m, b: s1 }); } else cut(s0, s1);
      L.forEach((u, j) => { u.A = j ? u.a : 0; u.B = j === L.length - 1 ? f.L : u.b; u.last = j === L.length - 1; all.push(u); });
    });
    // corner fronts share a room
    ORDER.forEach((k, i) => { const q = ORDER[(i + 1) % 4]; if (!U[k] || !U[q]) return; const a = U[k][U[k].length - 1], b = U[q][0]; if (a.stair || b.stair || a.g || b.g && b.g.length > 1) return; a.g = b.g = [a, b]; });
    const span = u => { const f = u.f, p = f.tx ? f.x + f.tx * u.a : f.z + f.tz * u.a, q = f.tx ? f.x + f.tx * u.b : f.z + f.tz * u.b; return [Math.min(p, q), Math.max(p, q)]; }, done = [];
    const clash = R => done.some(q => R[0] < q[2] - .02 && R[2] > q[0] + .02 && R[1] < q[3] - .02 && R[3] > q[1] + .02);
    const deep = (u, max) => { const [p, q] = span(u), f = u.f, full = f.nz ? iz1 - iz0 : ix1 - ix0; for (let d = Math.min(max, full - .15); d >= 2.3; d -= .2) { const R = f.nz > 0 ? [p, iz1 - d, q, iz1] : f.nz < 0 ? [p, iz0, q, iz0 + d] : f.nx > 0 ? [ix1 - d, p, ix1, q] : [ix0, p, ix0 + d, q]; if (!clash(R)) return R; } return null; };
    const sorted = [...all.filter(u => u.stair), ...all.filter(u => u.g), ...all.filter(u => !u.g && !u.stair).sort((a, b) => (B.faces[b.k] === 'street') - (B.faces[a.k] === 'street'))];
    for (const u of sorted) {
      if (u.room) continue; let g = u.g || [u], rect; if (u.g) { const h = g.find(q => q.f.tx), v = g.find(q => q.f.tz), X = span(h), Z = span(v); rect = [X[0], Z[0], X[1], Z[1]]; if (clash(rect) || Math.min(X[1] - X[0], Z[1] - Z[0]) < 2.3) { g.forEach(q => { q.g = null; }); sorted.push(...g); continue; } } else { rect = deep(u, u.stair ? 4.6 : 7.6); if (!rect || (!u.stair && u.b - u.a < 1.9)) { u.blank = 1; continue; } }
      done.push(rect); const M0 = g.length > 1 ? g.slice().sort((a, b) => (B.faces[b.k] === 'street') * 20 + b.b - b.a - (B.faces[a.k] === 'street') * 20 - a.b + a.a)[0] : u, f = M0.f, mk = ORDER.indexOf(M0.k), st = B.faces[M0.k] === 'street';
      const cx = f.x + f.tx * (M0.A + M0.B) / 2, cz = f.z + f.tz * (M0.A + M0.B) / 2; let sh = u.stair ? null : st ? r.pick(pickShop[B.d]) : r() < .72 ? SHOPS.door : r.pick([SHOPS.shutter, SHOPS.shutter, SHOPS.cafe, SHOPS.salon, SHOPS.book]), pl = null;
      if (!u.stair) for (const q of g) for (const p of WANT) if ( (p.npc[0] - q.f.x) * q.f.nx + (p.npc[1] - q.f.z) * q.f.nz > -2.2 && Math.abs((p.npc[0] - q.f.x) * q.f.nx + (p.npc[1] - q.f.z) * q.f.nz) < 4) { const s = (p.npc[0] - q.f.x) * q.f.tx + (p.npc[1] - q.f.z) * q.f.tz; if (s > q.A && s <= q.B) { pl = p; sh = SHOPS[p.shop || 'hospital']; } }
      const w = f.tx ? rect[2] - rect[0] : rect[3] - rect[1], D = f.tx ? rect[3] - rect[1] : rect[2] - rect[0], ox = f.tx > 0 ? rect[0] : f.tx < 0 ? rect[2] : f.nx > 0 ? rect[2] : rect[0], oz = f.tz > 0 ? rect[1] : f.tz < 0 ? rect[3] : f.nz > 0 ? rect[3] : rect[1];
      const late = u.stair ? 2 : sh.late >= 2 ? 2 : sh.light ? clamp(sh.late + r() * .3 - .1, .06, 1) : r() < .4 ? 2 : .5 + r() * .4, R = { id: rooms.length, key: u.stair ? 'stair' : sh.key, place: CITY === 'taipei' ? pl?.id : undefined, fi: r.int(0, 9), late, x: ox, z: oz, fy: .18, yaw: Math.atan2(f.nx, f.nz), tx: f.tx, tz: f.tz, nx: f.nx, nz: f.nz, w, D, H: 3.3, rect, fronts: g.map(q => ({ side: 'FRBL'[(ORDER.indexOf(q.k) - mk + 4) % 4] })), seed: 1 + (r() * 1e6 | 0), b: B, vi: [], cx, cz, v: r.int(0, 4), outer: 1 };
      rooms.push(R); B.rooms.push(R); if (u.stair) B.stair = R; g.forEach(q => { q.room = R; });
    }
    return U;
  }
  function building(ch, x0, z0, x1, z1, faces, d, opt = {}) {
    const n = opt.n ?? (d === 'old' ? (r() < .8 ? r.int(2, 3) : r.int(4, 6)) : d === 'ximen' ? r.int(4, 9) : d === 'mid' ? r.int(4, 11) : d === 'res' ? (r() < .8 ? r.int(4, 5) : r.int(7, 11)) : r.int(5, 12));
    const main = opt.kind ?? r.pick(MAIN[d]), t = .82 + r() * .3, tint = [t * (1 + r() * .06), t, t * (1 - r() * .05)], ratio = { old: .42, ximen: .5, mid: .44, res: .6, xinyi: .5 }[d];
    const top = GF + n * FH, sd = sidesOf(x0, z0, x1, z1), par = .9;
    solid(x0, z0, x1, z1, top);
    const rec = {}; for (const k of ORDER) rec[k] = faces[k] === 'street' && d !== 'xinyi' && (!MAP.arcade || MAP.arcade(k, x0, z0, x1, z1)) ? 2.1 : 0; // where the pavement runs under the buildings
    const ins = k => ['street', 'alley'].includes(faces[k]) ? 0 : .06;
    const B = { i: blds.length, x0, z0, x1, z1, I: [x0 + rec.W + ins('W'), z0 + rec.N + ins('N'), x1 - rec.E - ins('E'), z1 - rec.S - ins('S')], faces, n, d, y0: GF, fh: FH, seed: 1 + (r() * 1e6 | 0), rooms: [], up: [x0, z0, x1, z1], pil: [] }; blds.push(B); const sv = solids[solids.length - 1]; sv.b = B;
    const units = layout(B, sd, rec), N = scheme(d, B.seed, main); B.neon = N;
    ORDER.forEach((k, i) => {
      const f = sd[k], ty = faces[k], rl = rec[ORDER[(i + 3) % 4]], rr = rec[ORDER[(i + 1) % 4]], vis = ty === 'street' || ty === 'alley';
      face(ch.f, f, 0, f.L, GF, n, vis ? main : F.side, tint, vis ? ratio : .3, 0, FH, par, onWall(N, ty, d));
      { const st = q => faces[ORDER[(i + q) % 4]] === 'street'; if (ty === 'street') bands(ch, f, GF, n, main, tint, N, st(3), st(1)); }
      if (ty === 'street') for (let q = 0, m = Math.max(1, Math.round(f.L / 9)); q < m; q++) { const s = f.L * (q + .5) / m; lm.spot(f.x + f.tx * s + f.nx * 4.5, f.z + f.tz * s + f.nz * 4.5, 9, N.hex, .16); }
      if (ty === 'none') return;
      if (vis) {
        const R = rec[k], U = units[k]; if (R) ch.s.box(f, 0, f.L, GF - .02, GF, -R, 0, UVW, col('#8f8c86'), 0, 'U');
        for (const u of U) {
          const { a, b, A, B: Bb } = u, m = (A + Bb) / 2, wx = f.x + f.tx * m, wz = f.z + f.tz * m, G = u.room;
          ch.s.wall(f, a, b, GF - .3, GF, -R, UVW, col('#4a4744'), 0);
          if (!G) { ch.s.wall(f, a, b, .14, GF - .3, -R, UVW, col(r.pick(['#a89a84', '#9aa09a', '#b0a69a'])), 0); if (b - a > 1.4) { const v = r.pick(shopSigns), w = Math.min(b - a - .4, 3); ch.s.box(f, m - w / 2, m + w / 2, 1.5, 1.5 + w / 6.4, -R, -R + .05, v, [.8, .8, .8], .1, 'F'); } if (R && u.last !== undefined) pillar(ch, B, f, A, Bb, u); continue; }
          const sh = SHOPS[G.key] || SHOPS.door, late = G.late, em = .95; G.vi.push(fr.v); fr.wall(f, a, b, .14, GF - .3, -R, uvOf(G), [1, 1, 1], em, [late, 0]);
          if (u.stair) { // who's upstairs: a lit board with a line for every floor
            ch.s.box(f, a + .1, b - .1, 2.72, 3.2, -R, -R + .12, UVW, col('#161a28'), 0, 'FLRTU'); for (let q = 0; q < 4; q++) { const y = 2.765 + q * .105, h = nookAt(f.x + q * 7.3 + a, f.z - q * 3.1), c = col(['#ff5a4a', '#ffc24a', '#5ad8ff', '#7affb0', '#ff7ac0'][h * 5 | 0]); ch.s.box(f, a + .16, a + .26, y, y + .075, -R + .12, -R + .126, UVW, c, 1.7, 'F', [2, 0]); ch.s.box(f, a + .31, a + .31 + (b - a - .5) * (.45 + ((h * 37) % 1) * .55), y + .008, y + .067, -R + .12, -R + .126, UVW, col(q % 3 === 1 ? '#ffe9c0' : '#e8f0ff'), .8, 'F', [h > .75 ? .3 : 2, 0]); }
            continue; }
          if (ty === 'street') {
            const fa = sh.fascia[G.fi % sh.fascia.length], se = sh.sg[3] ? .85 : .75; ch.s.box(f, A + .12, Bb - .12, GF - .28, GF + .92, 0, .2, fa, [1, 1, 1], sh.light ? se : .12, 'F', [late, 0]); ch.s.box(f, A + .12, Bb - .12, GF - .28, GF + .92, 0, .2, UVW, col('#4c4a48'), 0, 'LRTU');
            if (R) { pillar(ch, B, f, A, Bb, u); ch.s.box(f, m - 1, m + 1, GF - .1, GF - .05, -1.15, -.95, UVW, col(sh.light || '#cfd8e0'), sh.light ? 2.2 : .5, 'U', [2, 0]); }
            if (sh.light) lm.spot(wx + f.nx * 1.2, wz + f.nz * 1.2, (Bb - A) * 1.15, sh.light, sh.late >= 2 ? .74 : .5); else lm.spot(wx + f.nx * .6, wz + f.nz * .6, 5, '#ffd9a0', .3);
            if (sh.light && r() < .22 && d !== 'xinyi') { const c = col(r.pick(AWN)), y = GF + 1.0, P = (s, yy, o) => [f.x + f.tx * s + f.nx * o, yy, f.z + f.tz * s + f.nz * o], a0 = A + .3, b0 = Bb - .3; const st = 8; for (let q = 0; q < st; q++) { const c2 = q % 2 ? c : mul(c, .55), p = lerp(a0, b0, q / st), p2 = lerp(a0, b0, (q + 1) / st); ch.s.quad(P(p, y - .25, 1.5), P(p2, y - .25, 1.5), P(p2, y + .5, 0), P(p, y + .5, 0), UVW, c2, 0); ch.s.quad(P(p, y - .5, 1.5), P(p2, y - .5, 1.5), P(p2, y - .25, 1.5), P(p, y - .25, 1.5), UVW, c2, 0); } }
          } else {
            if (sh.light) lm.spot(wx + f.nx, wz + f.nz, 7, sh.light, .5); if (sh.light && b - a > 3) ch.s.box(f, m - 1.5, m + 1.5, GF - .3, GF + .2, 0, .14, sh.fascia[G.fi % sh.fascia.length], [1, 1, 1], .7, 'FLRTU', [late, 0]);
            if (r() < .6) { const s = a + (.05 + r() * .85) * (b - a); ch.s.box(f, s, s + .3, 3.2, 3.36, 0, .5, UVW, col('#555'), 0, 'FLRTU'); ch.s.box(f, s + .04, s + .26, 3.1, 3.2, .2, .48, UVW, col('#ffc27a'), 4, 'FLRU'); lm.spot(f.x + f.tx * s + f.nx * 1.6, f.z + f.tz * s + f.nz * 1.6, 9, '#ff9d4a', .5); }
            const j = U.indexOf(u), nk = [a, b].map((s, i) => U[j + i * 2 - 1]?.stair ? 1 : nookAt(f.x + f.tx * s, f.z + f.tz * s)); nk.forEach((k, i) => { if (k < .72) nooks.push({ x: f.x + f.tx * (i ? b : a), z: f.z + f.tz * (i ? b : a), nx: f.nx, nz: f.nz, k, i }); });
            if (r() < .75 && b - a > 3.4) for (const e of [a + .35, b - .35]) for (let q = 0; q < 2; q++) { const s = e + (r() - .5) * .4, w = .28 + r() * .16, h = .22 + r() * .1, o = .06 + q * .02 + w / 2, to = nk[e > (a + b) / 2 ? 1 : 0] < .72 ? MUTE : ch; to.s.box(f, s - w / 2, s + w / 2, 0, h, o - w / 2, o + w / 2, UVW, col(r.pick(['#a5552f', '#7d7f82', '#38684a', '#c9b48a'])), 0, 'FLRT'); shrub(to.d, f.x + f.tx * s + f.nx * o, h, f.z + f.tz * s + f.nz * o, .5 + r() * .5); }
          }
        }
        if (ty === 'street') {
          // hanging signs, thickest in Ximen
          const dens = { old: .8, ximen: 2.4, mid: 1.4, res: .75, xinyi: .25 }[d] * Math.max(1, Math.round(f.L / 7.2)); let sn = Math.floor(dens + r());
          for (let q = 0; q < sn; q++) { const s = clamp(f.L * (q + .3 + r() * .4) / sn, .3, f.L - .3), w = d === 'ximen' ? 1.05 + r() * .75 : .8 + r() * .5; let y = GF + 1.25 + r() * .8; const mx = d === 'ximen' ? 3 : 1; for (let c = 0; c < mx && y + w * 4 < top + 1; c++) { y += vsign(ch, f, s, y, w) + .35; if (r() < .45) break; } }
          if (d === 'ximen' && r() < .5 && f.L > 9) { const v = r.pick(shopSigns), y = GF + 2 + r() * 2; if (y + 2 < top) { ch.s.box(f, 1, f.L - 1, y, y + (f.L - 2) / 6.4, 0, .25, v, [1, 1, 1], 1, 'FLRTU', [.8, 0]); } }
        } else {
          const used = []; for (let q = 0; q < f.L / 5; q++) { const fl = r.int(0, n - 1), s = r() * (f.L - 1); if (fl < 2) used.push([s - .25, s + 1.1]); acUnit({ s: ch.d }, f, s, GF + fl * FH + .35); } for (let q = 0; q < f.L / 6; q++) if (r() < .5 && n > 1) { const s = r() * Math.max(.1, f.L - 2.4), fl = r.int(0, Math.min(3, n - 1)); if (fl < 2) used.push([s - .25, s + 2.45]); laundry({ s: ch.d }, f, s, GF + fl * FH + 1.9); }
          // small signs over the lane: the mahjong room, the dentist, the man who does teeth
          for (let q = 0, m = f.L > 4.5 && n > 1 ? Math.floor(f.L / 7.5 + ra()) : 0; q < m; q++) for (let i = 0; i < 6; i++) { const s = .5 + ra() * (f.L - 1), w = .5 + ra() * .34, y = GF + .4 + ra() * (3.4 - w * 4); if (used.some(p => s > p[0] && s < p[1]) || R_POLE(U, s)) continue; used.push([s - 1.6, s + 1.6]); vsign(ch, f, s, y, w, .85, vs, ra); const X = f.x + f.tx * s, Z = f.z + f.tz * s; lanesigns.push([X, Z]); break; }
        }
      } else { // shared or blind wall: only the ground part between arcades
        ch.f.wall(f, rl, f.L - rr, 0, GF, 0, fuv(F.side, 0, 0, Math.min(6, Math.max(1, f.L / 3 | 0)), 1), mul(tint, .85), 0, [0, 0]);
        if (r() < .5) for (let q = 0; q < 3; q++) acUnit({ s: ch.d }, f, r() * (f.L - 1), GF + r.int(0, n - 1) * FH + .4);
      }
    });
    roofStuff(ch, x0, z0, x1, z1, top, d);
    if (main === F.dihua || main === F.brick) for (const k of ORDER) if (faces[k] === 'street') { // stepped, curved gable
      const f = sd[k], c = mul(col(main === F.brick ? '#b98f74' : '#cfc2a8'), t), m = f.L / 2, y = top + par; ch.s.box(f, 0, f.L, y, y + .22, -.3, .18, UVW, c, 0, 'FBLRTU'); ch.s.box(f, m - 2.4, m + 2.4, y + .2, y + 1.3, -.25, .05, UVW, c, 0, 'FBLRT'); ch.s.box(f, m - 1.5, m + 1.5, y + 1.3, y + 2, -.25, .05, UVW, c, 0, 'FBLRT'); ch.s.box(f, m - .6, m + .6, y + 2, y + 2.5, -.25, .05, UVW, mul(c, 1.1), 0, 'FBLRT'); for (const s of [.2, f.L - .5]) ch.s.box(f, s, s + .3, y + .2, y + 1.1, -.25, .05, UVW, c, 0, 'FBLRT'); }
    return top;
  }
  const shopSigns = Object.values(SHOPS).filter(s => s.light).flatMap(s => s.fascia);

  function tower(ch, x0, z0, x1, z1, faces) { // podium of shops, glass above
    const sd = sidesOf(x0, z0, x1, z1); bare = 1; building(ch, x0, z0, x1, z1, faces, 'xinyi', { n: 3, kind: r.pick([F.dark, F.hotel, F.glass]) }); bare = 0;
    const y0 = GF + 3 * FH, m = 3 + r() * 3, a = x0 + m, b = x1 - m, c = z0 + m, d = z1 - m, n = r.int(11, 30), k = r.pick([F.glass, F.glass, F.dark, F.grid, F.hotel]), t = .85 + r() * .3, tint = [t, t, t], s2 = sidesOf(a, c, b, d), N = scheme('xinyi', blds[blds.length - 1].seed + 77, k);
    for (const q in s2) face(ch.f, s2[q], 0, s2[q].L, y0, n, k, tint, .38, 0, 3.4, 1.5, N); const top = y0 + n * 3.4;
    ch.f.flat(a, c, b, d, top, fuv(F.roof, 0, 0, 6, 6), [1.1, 1.1, 1.1], 0, [0, 0]); tag(ch.f, { ...N, sc: NE.roof }, F.roof, 0, b - a, 0, d - c, b - a, d - c, d - c); solid(a, c, b, d, top).b = blds[blds.length - 1]; blds[blds.length - 1].tw = { rect: [a, c, b, d], y0, n, fh: 3.4 }; blds[blds.length - 1].roof = [{ x0: (a + b) / 2 - (b - a) * .25, x1: (a + b) / 2 + (b - a) * .25, z0: (c + d) / 2 - (d - c) * .25, z1: (c + d) / 2 + (d - c) * .25, h: 4 }];
    ch.s.cube((a + b) / 2, top + 2, (c + d) / 2, (b - a) * .5, 4, (d - c) * .5, col('#50565c')); upTop(ch, [a, c, b, d, top, 'xinyi', blds[blds.length - 1].roof, 1]);
    const lc = col(r.pick(['#cfe9ff', '#ffe3b0', '#8fd8ff', '#ffd0a0'])); if (r() < .7) for (const q in s2) { const f = s2[q]; ch.s.box(f, 0, f.L, top + 1.1, top + 1.5, 0, .15, UVW, lc, 1.7, 'F', [2, 0]); }
    if (r() < .5) for (const q in s2) { const f = s2[q]; ch.s.box(f, -.05, .25, y0, top, 0, .15, UVW, lc, 1.2, 'FLR', [2, 0]); }
    if (r() < .5) ch.s.cube((a + b) / 2, top + 6.4, (c + d) / 2, .3, 5, .3, col('#ff3020'), 1.5, [2, 0]);
  }

  for (const s of slabs) {
    if (s.sp) continue;
    const ch = chunk(), x0 = s.bx0, x1 = s.bx1, z0 = s.bz0, z1 = s.bz1, W = x1 - x0, D = z1 - z0;
    const alongX = s.rim ? (s.edge.N !== 'none' || s.edge.S !== 'none') : W >= D, L = alongX ? W : D, T = alongX ? D : W;
    const rows = s.rim ? 1 : T > 15 ? 2 : 1;
    const lot = { old: [6.5, 11], ximen: [10, 17], mid: [12, 20], xinyi: [26, 42], res: [9, 15] }[s.d];
    for (let q = 0; q < rows; q++) {
      const t0 = T * q / rows, t1 = T * (q + 1) / rows; let a = 0;
      while (a < L - .1) {
        let w = r.range(...lot); if (L - a - w < lot[0]) w = L - a; const b = a + w, e = {};
        const first = a < .01, last = b > L - .01; a = b;
        const bx = alongX ? [x0 + b - w, z0 + t0, x0 + b, z0 + t1] : [x0 + t0, z0 + b - w, x0 + t1, z0 + b];
        if (alongX) { e.N = q === 0 ? s.edge.N : 'party'; e.S = q === rows - 1 ? s.edge.S : 'party'; e.W = first ? s.edge.W : 'party'; e.E = last ? s.edge.E : 'party'; }
        else { e.W = q === 0 ? s.edge.W : 'party'; e.E = q === rows - 1 ? s.edge.E : 'party'; e.N = first ? s.edge.N : 'party'; e.S = last ? s.edge.S : 'party'; }
        for (const k in e) if (e[k] === 'none') e[k] = 'party';
        s.d === 'xinyi' && !s.rim ? tower(ch, ...bx, e) : building(ch, ...bx, e, s.d);
      }
    }
    flush(ch);
  }

  // the rest of the city, seen across rooftops and the river
  { const zones = MAP.beyond;
    zones.forEach(([ax, az, bx, bz, st, tall], zi) => { const all = chunk(), ox = zi * .23; /* two of these areas can meet: no two walls on one plane */ for (let x = ax; x < bx; x += st) for (let z = az; z < bz; z += st) { const gone = MAP.gone?.some(q => q[0] > x && q[0] < x + st && q[1] > z && q[1] < z + st) || MAP.open?.some(q => x + st > q[0] - 2 && x < q[2] + 2 && z + st > q[1] - 2 && z < q[3] + 2), ch = gone ? { ...all, f: new GB(), s: new GB() } : all; /* one that would stand in something real is worked out like the others, and left out */ if (Math.abs(x + st / 2) < 22 || MAP.clear?.some(q => Math.hypot(x + st / 2 - q[0], z + st / 2 - q[1]) < q[2] + st * .4)) continue; const w = st * (.6 + r() * .3), l = st * (.6 + r() * .3), n = tall ? r() < .3 ? r.int(30, 46) : r.int(13, 28) : r() < .12 ? r.int(14, 26) : r.int(4, 11), k = r.pick(tall ? [F.glass, F.fins, F.grid, F.ribbon, F.glass] : [F.beige, F.pink, F.ribbon, F.white, F.grid, F.fins, F.brown, F.glass]), t = .8 + r() * .3, sd = sidesOf(x + ox, z + ox, x + w + ox, z + l + ox); if (!gone && MAP.clear && x > SHORE.x0 - st && x < SHORE.x1 && z > SHORE.z0 - st && z < SHORE.z1) solid(x + ox, z + ox, x + w + ox, z + l + ox, n * FH); const N = scheme('far', x * 31 + z * 17 | 0, k); for (const q in sd) face(ch.f, sd[q], 0, sd[q].L, 0, n, k, [t, t, t], .36, 0, FH, 0, N); ch.f.flat(x + ox, z + ox, x + w + ox, z + l + ox, n * FH - zi * .012, fuv(F.roof, 0, 0, 6, 6), [.8, .85, .8], 0, [0, 0]); tag(ch.f, { ...N, sc: NE.roof }, F.roof, 0, w, 0, l, w, l, l); if (r() < .2) { const f = sd[r.pick(ORDER)], v = r.pick(vs); ch.s.wall(f, 1, 3.4, n * FH - 11, n * FH - 1.4, .3, v.uv, [1, 1, 1], 1, [2, 0]); } } flush(all); }); }

  // ================= street furniture =================
  const lampG = (() => { const q = new GB(), c = col('#4d5a55'); q.cyl(0, 0, 6.6, 0, .11, .06, 7, c); q.cyl(0, 0, .5, 0, .18, .16, 7, c); q.limb([0, 6.5, 0], [1.5, 6.95, 0], .05, .04, c); q.cube(1.9, 6.95, 0, .95, .1, .3, col('#5d6a66')); q.cube(1.95, 6.88, 0, .8, .05, .24, col('#fff1d6'), 7); return q.build(); })();
  const treeG = treeGeo(1), woodG = treeGeo(0, 9, 1), lm0 = leafMat();
  /** strings of small lights through a tree */
  const fairyG = (() => { const q = new GB(), R = rng(9), o = new THREE.OctahedronGeometry(.045, 0); for (let i = 0; i < 90; i++) { const t = i / 90, a = t * TAU * 5.3, d = 1.75 + Math.sin(i * 1.7) * .45 - t * .7; q.geo(o, M(Math.cos(a) * d, 2.7 + t * 2.4 + Math.sin(i * .9) * .2, Math.sin(a) * d), [1, 1, 1], 4.5 * (.5 + R() * .7), [1, 7]); } for (let i = 0; i < 26; i++) { const a = i * .62; q.geo(o, M(Math.cos(a) * .24, .3 + i * .085, Math.sin(a) * .24), [1, 1, 1], 4, [1, 0]); } return q.build(); })();
  const lamps = new Props(lampG, mats.c), trees = new Props(treeG, lm0, 45, treeGeo(0)), wood = new Props(treeGeo(1, 9, 1), lm0, 62, woodG), fairy = new Props(fairyG, mats.c); trees.crown = wood.crown = wood.dry = 1; trees.tint = wood.tint = shade;
  const crossing = (x, z, m) => { const nv = VR.some(v => Math.abs(x - v.c) < v.w / 2 + m && (v.all || exists(v, z, v.w / 2 + m))), nh = HR.some(v => Math.abs(z - v.c) < v.w / 2 + m && (v.all || exists(v, x, v.w / 2 + m))); return nv && nh; };
  const alleyMouth = (x, z) => alleys.some(a => a.h ? Math.abs(z - a.c) < a.w / 2 + 1.2 && x > a.a - 8 && x < a.b + 8 : Math.abs(x - a.c) < a.w / 2 + 1.2 && z > a.a - 8 && z < a.b + 8);
  const byMarket = (x, z) => MARKET.h ? Math.abs(z - MARKET.c) < 10 && x > MARKET.a - 4 && x < MARKET.b + 5 : Math.abs(x - MARKET.x) < 9 && z > MARKET.z0 - 4 && z < MARKET.z1 + 5;
  const PAINT = ['#c8352c', '#e8e6df', '#2a2c33', '#5b7fa3', '#e0a83a', '#7fb2a0', '#8a8f96', '#304a6a', '#d88f9a', '#e8e6df', '#2a2c33'].map(col);
  const along = (A, B, h) => A.forEach(R => { for (const sd of [-1, 1]) { const off = R.c + sd * (R.w / 2 + .9); if (!h && R === VR[QUAY] && sd < 0) continue; for (const [r0, r1] of R.on) { const ln = h ? [Math.max(r0, W0), Math.min(r1, E0)] : [r0, r1]; let i = 0;
    for (let t = ln[0] + 10; t < ln[1]; t += .8) { const x = h ? t : off, z = h ? off : t; if (isMarket(x, z) || byMarket(x, z)) continue; if (crossing(x, z, 8.5) || alleyMouth(x, z) || nearPlace(x, z, 5)) { i = 0; continue; }
      const step = i++ % 34, yawIn = h ? (sd < 0 ? -Math.PI / 2 : Math.PI / 2) : (sd < 0 ? 0 : Math.PI);
      if (step === 2) { lamps.add(x, .14, z, yawIn); LAMPS.push([x + Math.cos(yawIn) * 1.9, 6.9, z - Math.sin(yawIn) * 1.9]); const lx = h ? x : R.c + sd * (R.w / 2 - 1.2), lz = h ? R.c + sd * (R.w / 2 - 1.2) : z; lm.spot(lx, lz, R.w >= 20 ? 17 : 14, R.w >= 14 ? '#fff0d8' : '#ffd09a', .62); solid(x - .12, z - .12, x + .12, z + .12, 1.5); }
      const tree = (R.w >= 20 || R.trees);
      if (tree && (step === 12 || step === 24)) { trees.add(x, .14, z, r() * 6, .9 + r() * .4); solid(x - .2, z - .2, x + .2, z + .2, 1.5); }
    }
    // parked scooters, in runs, nose to the kerb
    for (let t = ln[0] + 12; t < ln[1] - 10;) { const n = r.int(4, 13), row = []; for (let k = 0; k < n; k++) { const u = t + k * .82, x = h ? u : off, z = h ? off : u; if (crossing(x, z, 9) || alleyMouth(x, z) || nearPlace(x, z, 4.5) || byMarket(x, z)) break; if (((u - ln[0] - 10) / .8) % 1 >= 0 && solidHit(x, z)) continue; row.push({ x, z, y: .14, yaw: (h ? (sd < 0 ? 0 : Math.PI) : (sd < 0 ? Math.PI / 2 : -Math.PI / 2)) + (r() - .5) * .16, c: r.pick(PAINT), ax: h ? 1 : 0, az: h ? 0 : 1, fall: 0, dir: 0 }); } if (row.length > 2) { row.forEach((p, i) => { p.row = row; p.i = i; parked.push(p); }); } t += n * .82 + r.range(4, 22) * (MAP.gaps || 1); }
  } } });
  const solidHit = (x, z) => false;
  along(VR, HR, 0); along(HR, VR, 1);
  for (const v of VR) for (const h of HR) if ((v.all || exists(v, h.c, 2)) && (h.all || exists(h, v.c, 2)) && !isMarket(v.c, h.c)) lm.spot(v.c, h.c, 9 + (v.w + h.w) * .42, '#ffeed2', .4); // the middle of a crossing, which no lamp on the pavement reaches
  for (const a of alleys) for (let t = a.a + 16; t < a.b - 16; t += r.range(3, 11)) { const o = (r() < .5 ? -1 : 1) * (a.w / 2 - .45), x = a.h ? t : a.c + o, z = a.h ? a.c + o : t; const p = { x, z, y: 0, yaw: a.h ? Math.PI / 2 : 0, c: r.pick(PAINT), ax: 1, az: 0, fall: 0, dir: 0, i: 0, slim: 1 }; p.row = [p]; if (!nearPlace(x, z, 4)) parked.push(p); }
  // promenade
  for (let z = -240; z < S0 - 15; z += 22) { if (SINKS.some(s => s.x0 < PROM.x1 - 4 && z > s.z0 - 4 && z < s.z1 + 4 || s.x0 < PROM.x1 - 4 && z + 11 > s.z0 - 4 && z + 11 < s.z1 + 4)) continue; lamps.add(PROM.x1 - 5, .14, z, Math.PI); LAMPS.push([PROM.x1 - 6.9, 6.9, z]); lm.spot(PROM.x1 - 8, z, 15, '#ffd9a8', .58); trees.add(PROM.x1 - 4, .14, z + 11, r() * 6, 1.2 + r() * .4); solid(PROM.x1 - 5.15, z - .15, PROM.x1 - 4.85, z + .15, 1.5); solid(PROM.x1 - 4.2, z + 10.8, PROM.x1 - 3.8, z + 11.2, 1.5); }
  return { nooks, lanesigns, small: m => { m.layers.set(0); small.push(m); }, rooms, blds, fr, ground: g, lamps, trees, wood, fairy, parked, lights, chunks, chunk, flush, roofs, face, vsign, building, r, alleyMouth, crossing };
}

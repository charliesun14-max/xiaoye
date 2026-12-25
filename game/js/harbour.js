// The edge of the river: the rail along the wharf, three piers, the platform at the end of the middle one, buoys, and the painted circles that helicopters land on.
import { THREE, GB, M, col, mul, UVW, TAU } from './core.js';
import { LAMPS } from './city.js';
import { MAP } from './maps.js';
import { PROM, PIERS, PADS, RIVER, BRIDGE, SHORE, SINKS, solid, solidsNear, heightAt, kerbAt } from './plan.js';

const ND = [2, 0], PI = Math.PI;
/** a landing circle with an H in it. n: neon */
export function pad(g, x, y, z, R, h, c = '#14dcff', c2 = '#ffd31c') {
  const N = 40, ring = (a, b, yy, k, e) => { for (let i = 0; i < N; i++) { const p = i / N * TAU, q = (i + 1) / N * TAU; g.quad([x + Math.cos(q) * a, yy, z + Math.sin(q) * a], [x + Math.cos(p) * a, yy, z + Math.sin(p) * a], [x + Math.cos(p) * b, yy, z + Math.sin(p) * b], [x + Math.cos(q) * b, yy, z + Math.sin(q) * b], UVW, k, e, ND); } };
  ring(.001, R, y, col('#23262d'), 0); ring(R * .86, R * .93, y + .012, col('#e8e4d8'), .22); const s = Math.sin(h), k = Math.cos(h), at = (a, b) => [x + a * k + b * s, y + .012, z - a * s + b * k], bar = (a0, b0, a1, b1) => g.quad(at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1), UVW, col('#f4f0e2'), .3, ND), u = R * .1; bar(-u * 3.2, -u * 4, -u * 2.1, u * 4); bar(-u * 3.2, u * 4, -u * 2.1, -u * 4); bar(u * 2.1, -u * 4, u * 3.2, u * 4); bar(u * 2.1, u * 4, u * 3.2, -u * 4); bar(-u * 2.1, -u * .55, u * 2.1, u * .55); bar(-u * 2.1, u * .55, u * 2.1, -u * .55);
  for (let i = 0; i < N; i++) { const p = i / N * TAU, q = (i + 1) / N * TAU; g.tube(x + Math.cos(p) * R, y + .05, z + Math.sin(p) * R, x + Math.cos(q) * R, y + .05, z + Math.sin(q) * R, .04, .04, 5, col(c), 2.4, ND, 0); } for (let i = 0; i < 12; i++) { const p = i / 12 * TAU; g.cyl(x + Math.cos(p) * R * .97, y, y + .14, z + Math.sin(p) * R * .97, .09, .07, 7, col(c2), 4, ND); }
}
const lampPost = (g, lm, x, y, z, c, n = 9) => { g.cyl(x, y, y + 2.5, z, .05, .035, 6, col('#2a3038')); g.cube(x, y + 2.52, z, .34, .06, .1, col('#1c2028')); g.cube(x, y + 2.47, z, .3, .04, .08, col(c), 5, ND); lm?.spot(x, z, n, c, .5); LAMPS.push([x, y + 2.45, z]); };

export function harbour(g, lm, blds) {
  // the rail stops wherever something goes through it: a pier, a landing, a bridge, the mouth of a creek
  const W = col('#d8dcdc'), z0 = PROM.z0 - 4, LEN = PROM.z1 + 4 - z0, f = { x: PROM.x0 + .3, z: z0, tx: 0, tz: 1, nx: -1, nz: 0 }, Z = [], cuts = [...PIERS.filter(p => p.x1 === PROM.x0).map(p => [p.z0, p.z1]), ...(BRIDGE ? [[BRIDGE.z - BRIDGE.w / 2, BRIDGE.z + BRIDGE.w / 2]] : []), ...SINKS.filter(s => s.x0 < PROM.x1).map(s => [s.z0 - 1.6, s.z1 + 1.6]), ...(MAP.landings || [])].sort((a, b) => a[0] - b[0]); { let a = PROM.z0 - 34; for (const [p, q] of cuts) { Z.push([a, p]); a = q; } Z.push([a, PROM.z1 + 34]); }
  for (const [a, b] of Z) { const s0 = Math.max(0, a - z0), s1 = Math.min(LEN, b - z0); if (s1 - s0 < 1) continue; for (let s = s0; s < s1; s += 2.4) g.box(f, s, s + .08, .14, 1.2, -.05, .05, UVW, W, 0, 'FBLR'); g.box(f, s1 - .08, s1, .14, 1.24, -.05, .05, UVW, W, 0, 'FBLR'); g.box(f, s0, s1, 1.15, 1.24, -.05, .05, UVW, col('#e4e8e8'), 0, 'FBTU'); g.box(f, s0, s1, .6, .65, -.03, .03, UVW, col('#c8cccc'), 0, 'FBT'); g.box(f, s0, s1, -.16, -.1, .02, .07, UVW, col('#14dcff'), 1.8, 'FTU', ND); solid(PROM.x0 - .6, a, PROM.x0 + .5, b, 1.2); }
  // timber decks on posts, a line of light under each edge
  const plank = ['#6e5238', '#7a5c40', '#644a33', '#80624a'], NC = ['#14dcff', '#14dcff', '#ff1f9e', '#ffa414']; PIERS.forEach((p, n) => {
    if (p.deck) return; const c = NC[n]; if (p.pad) { g.cube((p.x0 + p.x1) / 2, -.13, (p.z0 + p.z1) / 2, p.x1 - p.x0, .54, p.z1 - p.z0, col('#4a5058'), 0, undefined, 'FBLRT'); }
    else for (let x = p.x0, i = 0; x < p.x1 - .01; x += .5, i++) g.cube(x + .25, .06, (p.z0 + p.z1) / 2, .48, .16, p.z1 - p.z0, mul(col(plank[(i * 7 + (i >> 2)) % 4]), 1), 0, undefined, 'FBLRT');
    for (const s of [0, 1]) { const z = s ? p.z1 : p.z0, o = s ? 1 : -1; g.cube((p.x0 + p.x1) / 2, .0, z + o * .06, p.x1 - p.x0, .2, .12, col('#2c2a2a')); g.cube((p.x0 + p.x1) / 2, .02, z + o * .15, p.x1 - p.x0, .05, .05, col(c), 2.4, ND); for (let x = p.x0 + 2; x < p.x1; x += p.pad ? 5 : 6) { g.cyl(x, -1.4, p.pad ? .1 : .5, z + o * .22, .16, .16, 8, col('#3a3430')); if (!p.pad) { g.cyl(x, .5, .56, z + o * .22, .19, .19, 8, col(c), 2, ND); solid(x - .2, z + o * .22 - .2, x + .2, z + o * .22 + .2, .9); } } solid(p.x0, Math.min(z, z + o * .1), p.x1, Math.max(z, z + o * .1), .5); }
    if (n > 3) return; const e = p.x0; g.cube(e - .06, 0, (p.z0 + p.z1) / 2, .12, .2, p.z1 - p.z0, col('#2c2a2a')); g.cube(e - .15, .02, (p.z0 + p.z1) / 2, .05, .05, p.z1 - p.z0, col(c), 2.4, ND); if (n !== 0) solid(e - .1, p.z0, e, p.z1, .5); if (p.pad) for (const [a, b] of [[p.z0, -2], [2, p.z1]]) { g.cube(p.x1 + .06, 0, (a + b) / 2, .12, .2, b - a, col('#2c2a2a')); g.cube(p.x1 + .15, .02, (a + b) / 2, .05, .05, b - a, col(c), 2.4, ND); solid(p.x1, a, p.x1 + .1, b, .5); }
    if (!p.pad) for (let x = p.x1 - 3, i = 0; x > p.x0 + 3; x -= 11, i++) { const z = i % 2 ? p.z0 + .22 : p.z1 - .22; lampPost(g, lm, x, .14, z, '#ffd9a0'); solid(x - .1, z - .1, x + .1, z + .1, 2.6); }
    else { for (const [x, z] of [[p.x0 + .8, p.z0 + .8], [p.x0 + .8, p.z1 - .8], [p.x1 - .8, p.z0 + .8], [p.x1 - .8, p.z1 - .8]]) { lampPost(g, lm, x, .14, z, '#bfe8ff', 12); solid(x - .1, z - .1, x + .1, z + .1, 2.6); } } lm.spot((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2, p.pad ? 20 : 16, c, .4);
    // tyres along the side, and a gate where it starts
    if (!p.pad) { for (let x = p.x0 + 5; x < p.x1 - 2; x += 6) for (const s of [-1, 1]) g.geo(new THREE.TorusGeometry(.26, .09, 6, 12), M(x, -.02, (s > 0 ? p.z1 : p.z0) + s * .24), col('#15161a')); for (const z of [p.z0 - .1, p.z1 + .1]) g.cyl(p.x1 + .2, .14, 3.3, z, .09, .09, 8, col('#2a3038')); g.cube(p.x1 + .2, 3.3, (p.z0 + p.z1) / 2, .12, .5, p.z1 - p.z0 + .5, col('#161a22')); for (const s of [-1, 1]) g.cube(p.x1 + .2, 3.3 + s * .27, (p.z0 + p.z1) / 2, .14, .04, p.z1 - p.z0 + .5, col(c), 3, ND); }
  });
  // where boats have to stop: a line of lit buoys at each end of the reach
  for (const s of [-1, 1]) for (let x = RIVER.x0 + 6; x < PROM.x0; x += 15) { const z = s * (RIVER.z1 + 1.5); g.cyl(x, -.3, .4, z, .5, .42, 9, col('#d8301e'), .3, ND); g.cyl(x, .4, 1.2, z, .3, .08, 8, col('#d8301e'), .3, ND); g.ball(x, 1.3, z, .13, col('#ff5a3a'), 6, ND, 1, 7); }
  if (!SHORE) for (let x = -588; x < -376; x += 24) solid(x - 1.2, 234.8, x + 1.2, 237.2, 12);
  if (BRIDGE) for (let x = BRIDGE.c + 25; x < BRIDGE.b; x += 50) for (const s of [-6, 6]) solid(x - 1.6, BRIDGE.z + s - 1.6, x + 1.6, BRIDGE.z + s + 1.6, 1.8).low = 1; /* only in the way down on the water */
  // sheds and tanks on the roofs are solid too, for whoever comes in from above
  for (const B of blds) for (const b of B.roof || []) { const t = B.tw ? B.tw.y0 + B.tw.n * B.tw.fh : B.y0 + B.n * B.fh; solid(b.x0, b.z0, b.x1, b.z1, t + (b.h || 2.4)).lo = t; }
  // circles on the roofs
  for (const p of PADS) { let y = heightAt(p.x, p.z) + kerbAt(p.x, p.z), B = null; if (!p.id.match(/river|hill/)) for (const s of solidsNear(p.x, p.z)) if (p.x > s.x0 && p.x < s.x1 && p.z > s.z0 && p.z < s.z1 && s.h > y) { y = s.h; B = s.b; } if (B) B.pad = p; p.y = y + (B ? .06 : .02); pad(g, p.x, p.y, p.z, p.id === 'hill' ? 4.6 : 5.2, p.h || 0, { river: '#14dcff', pent: '#ff1f9e', police: '#5a8aff', hill: '#1effa8' }[p.id]); }
}

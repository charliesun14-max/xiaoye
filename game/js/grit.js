// What the rooms in Seoul and Shanghai are made of: bare tubes, bunks, racks, pipes, washing, things that have been in one place for forty years.
// No neon in here. raw(k) turns it off for a room, so that plaster looks like plaster.
import { THREE, M, col, mul } from './core.js';
import { SHINY, WOOD, STEEL, TILE } from './kit.js';
import { TENANT, EN, MIX } from './upstairs.js';
import { LIFE } from './life.js';
import { CITY } from './where.js';

export const PI = Math.PI;
export const spread = (a, b, step) => { const n = Math.max(1, Math.round((b - a) / step)); return Array.from({ length: n }, (_, i) => a + (b - a) * (i + .5) / n); };
/** along a wall, unless it's glass */
export const side = (k, s, fn) => k.along(s, L => { if (!k.R.win?.includes(s)) fn(L); });
export const ring = (k, x, y, z, r, t, c, em = 0, rx = 0, ry = 0) => k.geo(new THREE.TorusGeometry(r, t, 5, r < .08 ? 10 : 20), M(x, y, z, rx, ry), col(c), em);
/** a flat round thing facing +z */
export const disc = (k, x, y, z, r, d, c, em = 0, seg = 20) => k.geo(new THREE.CylinderGeometry(r, r, d, seg), M(x, y, z, PI / 2), col(c), em);
/** a tube lying along x */
export const roll = (k, x, y, z, r, L, c, em = 0, seg = 12) => k.geo(new THREE.CylinderGeometry(r, r, L, seg), M(x, y, z, 0, 0, PI / 2), col(c), em);

/** no neon, no projector, no pictures on the walls, and nothing added afterwards */
const TRACE = new Set('lathe printshop drumgrill wonton bathhouse lanekitchen cnnoodle cleaner freight'.split(' ')); // these are bare, but somebody has put a neon up
export function raw(k, a = '#26272a', b = '#2c2a27') { if (k.town && TRACE.has(k.R.key)) k.trace = k.P; k.neo = 0; k.town = 0; k.plain = 1; if (CITY !== 'taipei') k.dull = 1; k.R.bare = 1; k.P = { ...k.P, a, b }; }

/** a bare tube on two hooks. dead: it has stopped working, and nobody has changed it */
export function tube(k, x, z, L = 1.2, yaw = 0, { y = k.H - .32, c = '#f2fff4', dead = 0 } = {}) { k.at(x, 0, z, yaw, () => { for (const s of [-1, 1]) k.limb([s * L * .38, k.H, 0], [s * L * .38, y + .05, 0], .006, .006, col('#3a3a3a'), 0, undefined, 4); k.b(0, y + .02, 0, L, .045, .09, '#b9b6aa'); roll(k, 0, y, 0, .017, L - .08, dead ? '#a8aaa4' : c, dead ? .05 : 5, 8); for (const s of [-1, 1]) k.b(s * (L / 2 - .02), y - .02, 0, .035, .05, .05, '#8d8a80'); }); }
/** a bulb on a wire */
export function bulb(k, x, z, y = 2.2, c = '#ffd79a', shade = null) { k.limb([x, k.H, z], [x, y + .1, z], .005, .005, col('#1c1a18'), 0, undefined, 4); k.c(x, y + .04, z, .022, .07, '#2a2622', 0, 8); k.s(x, y, z, .042, c, 7, 1.15, 10); if (shade) { k.c(x, y + .02, z, .19, .1, shade, 0, 18, .05, SHINY); k.c(x, y + .016, z, .18, .006, '#fff0cc', 1.2, 18); } }
/** pipes along a wall (call it inside side()) */
export function pipes(k, L, y = 2.7, n = 2, c = ['#6d6a62', '#7a4a38', '#8b8a84']) { for (let i = 0; i < n; i++) { const r = .035 - i * .008, Y = y + i * .1; roll(k, L / 2, Y, .09, r, L - .06, c[i % c.length], 0, 8); for (const x of spread(.3, L - .3, 1.6)) k.b(x, Y - .05, .05, .025, .1, .1, '#4a4844'); } }
/** a cable that sags from one point to another */
export function cable(k, a, b, sag = .25, c = '#17181a', r = .008) { let q = a; for (let i = 1; i <= 7; i++) { const t = i / 7, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * sag, a[2] + (b[2] - a[2]) * t]; k.limb(q, p, r, r, col(c), 0, undefined, 4); q = p; } }
/** damp and patched plaster: low, flat, uneven patches on a wall (inside side()) */
export function damp(k, L, c, n = 5, y0 = .15, y1 = 2.4) { const r = k.r; for (let i = 0; i < n; i++) { const x = .4 + r() * (L - .8), y = y0 + r() * (y1 - y0), w = .25 + r() * .6, h = .15 + r() * .4; for (let j = 0; j < 3; j++) k.b(x + (r() - .5) * w * .7, y + (r() - .5) * h, .004 + j * .0015, w * (.5 + r() * .5), h * (.45 + r() * .5), .004, mul(col(c), .92 + r() * .14)); } }
/** paper stuck on a wall */
export function paper(k, x, y, w = .21, h = .29, c = '#ece6d4', ink = '#4a4640', lines = 6) { k.b(x, y, .012, w, h, .006, c); for (let i = 0; i < lines; i++) k.b(x - w * .04 * (i % 3), y + h * (.84 - i * .12), .0165, w * (i ? .72 - (i * 37 % 5) * .05 : .5), h * (i ? .022 : .05), .002, ink); }

/** open steel racking w wide, back at z. put(x, y, i) fills each board */
export function rack(k, x, z, w, h, rows, put, { d = .45, c = '#5d6a72', board = '#8a8578' } = {}) { for (const a of [-1, 1]) for (const b of [.03, d - .03]) k.b(x + a * (w / 2 - .02), 0, z + b, .04, h, .035, c); for (let i = 0; i < rows; i++) { const y = .12 + i * (h - .22) / Math.max(1, rows - 1); k.b(x, y, z + d / 2, w - .02, .025, d, board); k.b(x, y - .012, z + d + .001, w - .03, .045, .012, c); put?.(x, y + .025, i, z + d / 2); } k.sol(x, z + d / 2, w / 2, d / 2, h); }
/** an iron bunk, two beds high, long side along x */
export function bunk(k, x, z, yaw, { L = 1.95, d = .8, low = .36, high = 1.52, c = '#58646a', who = 0, sheets = ['#6a6358', '#4f5a66', '#735a4c', '#5d6650', '#6e6470'], n = 2 } = {}) {
  const r = k.r; k.at(x, 0, z, yaw, () => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.b(a * (L / 2 - .02), 0, b * (d / 2 - .02), .035, n > 1 ? high + .5 : low + .45, .035, c); for (let i = 0; i < n; i++) { const y = i ? high : low, s = r.pick(sheets); k.b(0, y - .05, 0, L, .045, d, c); k.b(0, y, 0, L - .06, .08, d - .06, '#bdb39c'); const m = r() < .3; if (m) { k.b(-L * .3, y + .08, 0, L * .3, .14, d * .7, s); } else { k.b(L * .1, y + .08, .01, L * .72, .05, d - .02, s); k.b(L * .1, y + .02, d / 2 - .02, L * .72, .08, .02, mul(col(s), .8)); } k.b(-L * .39, y + .08, 0, .3, .08, d * .6, '#cfc8b6'); for (const a of [-1, 1]) k.b(a * (L / 2 - .02), y + .28, 0, .03, .03, d - .04, c); }
    if (n > 1) for (let i = 1; i < 4; i++) k.b(L / 2 + .012, low + .2 + i * .22, d * .22, .02, .025, .3, c); k.sol(0, 0, L / 2, d / 2, n > 1 ? high + .3 : low + .3); if (who) k.folk(L * .12, d * .12, 0, 'sit', { free: 1, seat: low + .1 }); });
}
/** washing on a line, from a to b */
export function washing(k, a, b, n, cs = ['#8d939a', '#5f6b78', '#a39c8c', '#6d7a6c', '#7a5c50', '#c9c5b8']) {
  const r = k.r, L = Math.hypot(b[0] - a[0], b[2] - a[2]), yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); cable(k, a, b, .06, '#8b8778', .005);
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, y = a[1] - Math.sin(t * PI) * .06, c = r.pick(cs), w = Math.min(.46, L / n * .9), h = .52 + r() * .2; k.at(x, 0, z, yaw + (r() - .5) * .12, () => { if (r() < .72) { k.b(0, y - h, 0, w * .74, h - .03, .03, c); k.b(0, y - .04, 0, w * .4, .03, .032, mul(col(c), .8)); for (const s of [-1, 1]) k.limb([s * w * .35, y - .06, 0], [s * w * .52, y - h * .62, 0], .045, .036, col(c), 0, undefined, 6); } else { for (const s of [-1, 1]) k.b(s * w * .17, y - h * 1.35, 0, w * .27, h * 1.3, .035, c); k.b(0, y - .12, 0, w * .66, .11, .037, mul(col(c), .85)); } for (const s of [-1, 1]) k.b(s * w * .24, y - .025, 0, .014, .06, .045, '#c9a25a'); }); }
}
/** clothes on a rail, in thin plastic: L long, along x */
export function garments(k, x, y, z, L, step = .085, cs = ['#22252c', '#2f3642', '#4a4038', '#6a6458', '#8f8a80', '#3a2c30', '#d2ccbe', '#514a56']) { const r = k.r; roll(k, x, y, z, .016, L, '#9aa1a4', 0, 8); for (let q = -L / 2 + .06; q < L / 2 - .04; q += step * (.85 + r() * .5)) { const c = r.pick(cs), h = r() < .3 ? 1.12 : .8 + r() * .1; k.limb([x + q, y - .01, z], [x + q, y - .1, z], .005, .005, col('#b9bec0'), 0, undefined, 4); k.b(x + q, y - .12 - h, z, .05, h, .42, c); k.b(x + q, y - .15, z, .04, .05, .3, mul(col(c), 1.12)); if (r() < .55) k.b(x + q, y - .15 - h - .08, z, .062, h + .1, .46, '#cfd8dc', .08, SHINY); if (r() < .5) k.b(x + q + .03, y - .3, z + .2, .004, .07, .05, r.pick(['#e8d04a', '#e88a9a', '#8ac0e0'])); } }
/** a kerosene heater, lit */
export function heater(k, x, z) { k.c(x, 0, z, .24, .06, '#8d2f22', 0, 16, .24, SHINY); k.c(x, .06, z, .15, .34, '#a7a9a4', 0, 16, .15, SHINY); k.c(x, .2, z, .152, .13, '#ff7a2a', 1.6, 16); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; k.b(x + Math.cos(a) * .2, .06, z + Math.sin(a) * .2, .008, .4, .008, '#6d6f6c'); } k.c(x, .44, z, .2, .025, '#8b8d88', 0, 16, .2, SHINY); k.c(x, .465, z, .1, .13, '#c2b07a', 0, 14, .12, SHINY); k.c(x, .595, z, .05, .03, '#8a7a4a', 0, 10); k.steam.push({ x: x + .1, y: .62, z, s: .22 }); k.sol(x, z, .25, .25, .6); }
/** an oil drum */
export function drum(k, x, z, c = '#2f4f6a', h = .88) { k.c(x, 0, z, .29, h, c, 0, 18, .29, SHINY); for (const y of [.02, h * .33, h * .66, h - .03]) k.c(x, y, z, .3, .02, mul(col(c), .75), 0, 18); k.sol(x, z, .29, .29, h); }
/** white foam boxes, the kind fish come in */
export function foam(k, x, z, nx, ny, { s = .5, d = .36, h = .26, c = '#e8ecec' } = {}) { const r = k.r; for (let i = 0; i < nx; i++) for (let y = 0; y < ny - (r() < .4 ? 1 : 0); y++) { const X = x + (i - (nx - 1) / 2) * (s + .03) + (r() - .5) * .03, Z = z + (r() - .5) * .04; k.b(X, y * h, Z, s, h - .045, d, c); k.b(X, y * h + h - .045, Z, s + .015, .035, d + .015, '#dfe4e4'); if (r() < .6) k.b(X + (r() - .5) * .1, y * h + .07, Z + d / 2 + .002, .16, .09, .003, r.pick(['#3a6ea8', '#a83a34', '#4a4a4a'])); } k.sol(x, z, nx * (s + .03) / 2, d / 2 + .03, ny * h); }
/** pallet */
export function pallet(k, x, z, yaw = 0, w = 1.1, d = 1.0) { k.at(x, 0, z, yaw, () => { for (let i = 0; i < 6; i++) k.b(-w / 2 + .09 + i * (w - .18) / 5, .1, 0, .13, .02, d, i % 2 ? '#8f7a58' : '#9b8662', 0, WOOD); for (const q of [-1, 0, 1]) k.b(0, 0, q * (d / 2 - .06), w, .1, .08, '#7d6a4c', 0, WOOD); }); }
/** a steel desk with an old screen on it */
export function desk(k, x, z, yaw, { w = 1.15, d = .62, c = '#8f9088', top = '#b9b2a0', em = 1, screen = 'code' } = {}) { k.at(x, 0, z, yaw, () => { k.b(0, .7, 0, w, .035, d, top, 0, SHINY); for (const s of [-1, 1]) k.b(s * (w / 2 - .02), 0, 0, .03, .7, d - .06, c); k.b(0, .3, -d / 2 + .03, w - .05, .4, .02, c); k.b(0, .735, -.13, .2, .02, .16, '#26282c'); k.b(0, .75, -.15, .04, .1, .03, '#26282c'); k.b(0, .84, -.15, .46, .3, .05, '#1b1c1f', 0, SHINY); if (screen) k.pic(screen, 0, .858, -.122, .262, em, .43, 3); k.b(0, .735, .1, .4, .018, .14, '#3a3b3d'); k.sol(0, 0, w / 2, d / 2, .75); }); }
/** a low wall of brick, w wide and h high, facing +z */
export function bricks(k, x, y, z, w, h, c = '#8a4a38', mortar = '#9a9284') { const r = k.r; k.b(x, y, z, w, h, .02, mortar); const n = Math.max(1, Math.round(h / .075)), bw = .235; for (let j = 0; j < n; j++) for (let q = -w / 2 - (j % 2 ? bw / 2 : 0); q < w / 2 - .02; q += bw) { const a = Math.max(-w / 2, q), b = Math.min(w / 2, q + bw - .014); if (b - a < .03) continue; k.b(x + (a + b) / 2, y + j * h / n + .006, z + .012, b - a, h / n - .013, .014, mul(col(c), .78 + r() * .4)); } }
/** a sink with a tap, back at z */
export function sink(k, x, z, w = .6, c = '#c9ccc6') { k.b(x, .55, z + .24, w, .28, .46, c, 0, SHINY); k.b(x, .831, z + .25, w - .09, .003, .36, '#5f6664', 0, SHINY); k.limb([x, 1.05, z + .02], [x, 1.05, z + .2], .014, .014, col('#a8adb0')); k.limb([x, 1.05, z + .2], [x, .98, z + .22], .014, .012, col('#a8adb0')); k.b(x, 1.07, z + .1, .07, .02, .02, '#a8adb0'); roll(k, x, .3, z + .1, .025, .02, '#888'); k.limb([x, .55, z + .15], [x, .0, z + .08], .025, .025, col('#8a8d88')); k.sol(x, z + .24, w / 2, .25, .85); }
/** thermos flask */
export function flask(k, x, y, z, c = '#a83a30') { k.c(x, y, z, .062, .27, c, 0, 14, .062, SHINY); k.c(x, y + .27, z, .062, .05, '#b9bdb8', 0, 14, .035, SHINY); k.c(x, y + .32, z, .03, .035, '#d8cfae', 0, 10); }
export { STEEL, SHINY, WOOD, TILE };

/** put rooms on the market: who works there, the sign by the door, and which streets have them. everywhere: added to every district; more: added again to some */
export function lets(rooms, everywhere, more = {}) {
  for (const [k, [sign, en, n, hi, d, p, say, o]] of Object.entries(rooms)) { TENANT[k] = sign; EN[k] = en; LIFE[k] = { n, hi, do: d, p, say, own: 1, en, zh: sign.split('|')[0], ...o }; }
  for (const z in MIX) MIX[z].push(...everywhere, ...(more[z] || []));
}

// The sky deck: the two quiet strips on Deck 12, either side of the glass dome. Cabanas along the rail with a bed in each that looks at the sea, grasses between them, and in front of the lift lobby a fire on a stone table (port) or chairs that hang from a hoop (starboard). The first cabana on the port side belongs to the penthouse.
import { THREE, col, mul, lerp, UVW } from './core.js';
import { FLOOR, SHINY, TILE, WOOD } from './kit.js';
import { DESIGN } from './rooms.js';
import { xz, edge, openAir, strolling, done, tor } from './shiprooms.js';
import { fins } from './rooms_atrium.js';
import { tree, couch, shell, bouquet, candle, rug } from './rooms_pent.js';
import { drape } from './rooms_grand.js';
import { lathe } from './furnish.js';
import { CARE } from './lean.js';

const PI = Math.PI, HALF = PI / 2, { sin, cos, sqrt, max } = Math, GOLD = '#c9a86a', TEAK = '#8a6242', WICKER = '#6b5342', CREAM = '#f3ecdf', LINEN = '#e9dfcd', STONE = '#b9ae9c', DARK = '#1b1e26', WARM = '#ffd9a0', SAGE = '#7f8f78', SEA = '#4a6f7a';
/** where things are, both sides the same: u is how far out from the middle of the ship */
export const SKY = { rail: 19.6, cab: [163.4, 168, 172.6, 177.2, 193.2, 197.6], u: 17.3, fire: [12.1, 168.9], bed: [181.6, 184.2, 186.8, 189.4] };

/** a planter with light under it, and grass that bends */
const planter = (k, x, z, w, d, n) => { k.b(x, .03, z, w - .08, .02, d - .08, WARM, 2.2); k.b(x, .06, z, w, .5, d, '#efe9de', .02, SHINY); k.b(x, .56, z, w - .08, .012, d - .08, '#2a2018'); for (let i = 0; i < n; i++) { const a = n > 1 ? i / (n - 1) - .5 : 0; k.leaves(x + (w > d ? a * (w - .4) : 0), .56, z + (w > d ? 0 : a * (d - .4)), .78 + k.r() * .3, CARE ? 7 : 11, ['#8a9a5a', '#a8a86a', '#5f7f4a']); } k.sol(x, z, w / 2, d / 2, .9); };
/** a lantern to stand on the deck */
const lantern = (k, x, z, h = .46) => { const w = .11; k.b(x, 0, z, w * 2.2, .025, w * 2.2, DARK, 0, SHINY); for (const a of [-1, 1]) for (const b of [-1, 1]) k.b(x + a * w, .025, z + b * w, .016, h, .016, DARK, 0, SHINY); k.b(x, h + .025, z, w * 2.3, .03, w * 2.3, DARK, 0, SHINY); k.c(x, .025, z, .04, h * .45, '#fff4dc', .7, 12); k.s(x, .025 + h * .45 + .05, z, .022, '#ffc060', 8, 2, 7); };
const bucket = (k, x, y, z) => { k.c(x, y, z, .1, .2, '#cfd6dc', .1, 18, .13, SHINY); k.c(x, y + .2, z, .135, .012, '#e8eef2', .15, 18, .135, SHINY); for (let i = 0; i < 7; i++) k.b(x + cos(i * 2.4) * .06, y + .17, z + sin(i * 2.4) * .06, .045, .045, .045, '#dff2ff', .3, SHINY); lathe(k, x + .02, y + .13, z + .01, [[.042, 0], [.042, .1], [.04, .125], [.02, .17], [.0165, .19]], '#1f3a2a', 14, .05, [SHINY, 0]); lathe(k, x + .02, y + .13, z + .01, [[.018, .185], [.0165, .25], [.02, .255], [.02, .272], [0, .276]], GOLD, 14, .12, [SHINY, 0]); };
const glass = (k, x, y, z) => { k.c(x, y, z, .034, .006, '#e8f2f6', .2, 12, .034, SHINY); k.c(x, y, z, .004, .1, '#e8f2f6', .2, 6); k.c(x, y + .1, z, .008, .12, '#ffe2a0', .5, 10, .026, SHINY); };

/** four posts, a slatted roof, curtains tied back, and a bed that looks at the sea (+z). name: what's on the edge of the roof, for whoever walks past */
function cabana(k, x, z, yaw, c, name) {
  k.at(x, 0, z, yaw, () => {
    rug(k, 0, -.05, 3.0, 2.86, '#e4dccb', '#b9a98c', .006);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { k.b(a * 1.46, 0, b * 1.36, .1, 2.5, .1, TEAK, 0, WOOD); k.b(a * 1.46, 0, b * 1.36, .14, .05, .14, GOLD, .1, SHINY); k.sol(a * 1.46, b * 1.36, .09, .09, 2.4); }
    // the roof: a frame, slats, and cloth that hangs a little between them
    for (const b of [-1, 1]) k.b(0, 2.5, b * 1.36, 3.12, .13, .1, TEAK, 0, WOOD); for (const a of [-1, 1]) k.b(a * 1.46, 2.5, 0, .1, .13, 2.62, TEAK, 0, WOOD); for (let i = 0; i < 10; i++) k.b(-1.24 + i * .2756, 2.64, 0, .05, .06, 3.0, TEAK, 0, WOOD);
    { const n = 5, m = 4, y = t => 2.6 - .11 * sin(t * PI); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u0 = lerp(-1.4, 1.4, i / n), u1 = lerp(-1.4, 1.4, (i + 1) / n), a = j / m, b = (j + 1) / m, z0 = lerp(-1.3, 1.3, a), z1 = lerp(-1.3, 1.3, b), C = mul(col(CREAM), .94 + .06 * (i % 2)); k.quad([u0, y(a), z0], [u1, y(a), z0], [u1, y(b), z1], [u0, y(b), z1], UVW, C, .16); k.quad([u0, y(b) + .008, z1], [u1, y(b) + .008, z1], [u1, y(a) + .008, z0], [u0, y(a) + .008, z0], UVW, C, .04); } }
    for (const b of [-1, 1]) k.b(0, 2.484, b * 1.3, 2.8, .014, .03, WARM, 2.8); for (const a of [-1, 1]) k.b(a * 1.4, 2.484, 0, .03, .014, 2.56, WARM, 2.8);
    // curtains: drawn across the back, tied to the posts at the front
    drape(k, 0, .05, -1.36, 2.66, 2.44, LINEN); k.sol(0, -1.36, 1.4, .1, 2.5); k.b(0, .012, -1.52, 2.8, .02, .035, WARM, 3); k.b(0, .012, -1.545, 2.86, .035, .012, GOLD, .1, SHINY); for (const a of [-1, 1]) { for (let i = 0; i < 5; i++) { const q = 1.36 - .13 - i * .066, X = a * (1.46 + (i % 2 ? .02 : -.02)); k.limb([X, 2.48, q - .1], [X, 1.15, q], .042, .034, mul(col(LINEN), i % 2 ? 1 : .8), .03, undefined, 7); k.limb([X, 1.15, q], [X, .05, q - .06], .034, .05, mul(col(LINEN), i % 2 ? 1 : .8), .03, undefined, 7); } k.b(a * 1.46, 1.12, 1.36 - .27, .09, .06, .36, GOLD, .1, SHINY); }
    // the bed
    k.b(0, .02, -.28, 2.0, .014, 1.5, WARM, 2.2); k.b(0, .05, -.28, 2.14, .24, 1.64, WICKER, 0, WOOD); for (let i = 0; i < 3; i++) k.b(0, .1 + i * .07, -.28, 2.16, .018, 1.66, mul(col(WICKER), .7), 0, WOOD);
    for (const a of [-1, 1]) { k.b(a * .515, .29, -.1, 1.0, .15, 1.24, CREAM); k.b(a * .515, .44, -.1, .96, .03, 1.2, mul(col(CREAM), .97)); k.quad([a * .515 - .5, .42, -.72], [a * .515 + .5, .42, -.72], [a * .515 + .5, .98, -1.06], [a * .515 - .5, .98, -1.06], UVW, col(CREAM), .02); k.quad([a * .515 + .5, .42, -.9], [a * .515 - .5, .42, -.9], [a * .515 - .5, .98, -1.12], [a * .515 + .5, .98, -1.12], UVW, mul(col(CREAM), .7)); k.quad([a * .515 - .5, .98, -1.06], [a * .515 + .5, .98, -1.06], [a * .515 + .5, .98, -1.12], [a * .515 - .5, .98, -1.12], UVW, col(CREAM)); for (const e of [-1, 1]) { const X = a * .515 + e * .5, p = [[X, .42, -.9], [X, .42, -.72], [X, .98, -1.06], [X, .98, -1.12]]; if (e < 0) p.reverse(); k.quad(...p, UVW, mul(col(CREAM), .86)); } k.limb([a * .515 - .36, .66, -.79], [a * .515 + .36, .66, -.79], .11, .11, col(a > 0 ? c : LINEN), .02, undefined, 10); k.limb([a * .515 - .3, .54, -.6], [a * .515 + .3, .54, -.6], .085, .085, col(a > 0 ? LINEN : c), .02, undefined, 10); }
    k.b(-.5, .47, .3, .94, .03, .5, c); k.b(-.5, .5, .3, .5, .07, .3, '#ffffff', .04); k.b(-.5, .57, .3, .46, .05, .26, '#ffffff', .05); k.sol(0, -.28, 1.09, .84, .5);
    // a table with what you'd want on it
    k.c(1.2, 0, .74, .17, .02, GOLD, .1, 18, .17, SHINY); k.c(1.2, .02, .74, .02, .46, GOLD, .1, 10); k.c(1.2, .48, .74, .24, .025, '#f4efe6', .04, 24, .24, SHINY); bucket(k, 1.27, .505, .67); glass(k, 1.08, .505, .8); glass(k, 1.17, .505, .89); k.sol(1.2, .74, .2, .2, .7);
    lantern(k, -1.2, 1.16, .5); lantern(k, -1.02, 1.24, .3);
    if (name) k.at(0, 0, -1.36, PI, () => { k.b(0, 2.46, .07, 1.5, .2, .03, DARK, 0, SHINY); k.sign(name, 0, 2.475, .089, 1.42, .17, 2.4); });
  });
}
/** a long chair with a cushion, a rolled towel at the head. Feet towards +z */
const longchair = (k, x, z, yaw, c) => k.at(x, 0, z, yaw, () => { for (const a of [-1, 1]) { k.b(a * .33, .2, .12, .05, .06, 1.56, TEAK, 0, WOOD); for (const q of [-.52, .76]) k.b(a * .33, 0, q, .05, .2, .05, TEAK, 0, WOOD); } k.b(0, .24, .3, .6, .03, 1.2, TEAK, 0, WOOD); k.b(0, .27, .3, .6, .09, 1.2, c); const q = (y0, z0, y1, z1, C) => k.quad([-.3, y0, z0], [.3, y0, z0], [.3, y1, z1], [-.3, y1, z1], UVW, C); q(.36, -.3, .84, -.76, col(c)); q(.84, -.76, .78, -.82, mul(col(c), .9)); q(.78, -.82, .27, -.38, mul(col(c), .7)); for (const a of [-1, 1]) { const p = [[a * .3, .27, -.38], [a * .3, .36, -.3], [a * .3, .84, -.76], [a * .3, .78, -.82]]; if (a > 0) p.reverse(); k.quad(...p, UVW, mul(col(c), .8)); } k.limb([-.2, .8, -.66], [.2, .8, -.66], .06, .06, col('#ffffff'), .05, undefined, 9); k.sol(0, .05, .34, .82, .4); });
/** a chair like half an egg, on a hoop */
const egg = (k, x, z, yaw, c) => k.at(x, 0, z, yaw, () => {
  k.c(0, 0, -.1, .56, .03, DARK, 0, 30, .56, SHINY); k.c(0, .03, -.1, .5, .008, WARM, 1.6, 30, .5); let p = null; for (let i = 0; i <= 16; i++) { const a = .3 + i / 16 * 2.95, q = [0, 1.05 - cos(a) * 1.04, .06 - sin(a) * .82]; if (p) k.limb(p, q, .032, .032, col(GOLD), .1, undefined, 8); p = q; } k.limb([0, 2.08, .08], [0, 1.66, .1], .014, .014, col(GOLD), .15, undefined, 6);
  const n = 9, m = 7, R = .52, P = (i, j) => { const a = PI * (.06 + .88 * i / n), b = lerp(-.95, 1.42, j / m), r = R * cos(b * .98), e = 1 + .16 * max(0, sin(b)); return [-cos(a) * r, .92 + sin(b) * R * 1.42 * e * .92, .16 - sin(a) * r]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1), s = .92 + .08 * ((i + j) % 2); k.quad(B, A, D, C, UVW, mul(col(WICKER), s * 1.25)); const o = q => [q[0] * 1.05, q[1], .16 + (q[2] - .16) * 1.05]; k.quad(o(A), o(B), o(C), o(D), UVW, mul(col(WICKER), s)); }
  k.c(0, .5, .12, .4, .12, c, 0, 20, .4); k.limb([-.24, .86, -.18], [.24, .86, -.18], .13, .13, col(c), 0, undefined, 10); k.sol(0, 0, .5, .5, 1.8);
});
/** a string of little lamps between two poles */
const strand = (k, a, b, n, sag) => { let p = a; for (let i = 1; i <= n; i++) { const t = i / n, q = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sin(t * PI) * sag, lerp(a[2], b[2], t)]; k.limb(p, q, .009, .009, col('#2a2620'), 0, undefined, 4); if (i < n) { k.c(q[0], q[1] - .05, q[2], .014, .05, DARK, 0, 6); k.s(q[0], q[1] - .085, q[2], .036, '#ffcf8a', 4.5, 1.15, 7); } p = q; } };

DESIGN.s_sky = k => {
  const { R, w, D, r } = k, sd = R.sd, P = (u, s) => xz(R, sd * u, s), S = sd * HALF, C = [SAGE, SEA, '#b08a6a', '#8a6a7a']; openAir(k); k.light.nz = 5; const o = sd > 0 ? w : 0, i0 = sd > 0 ? 0 : w; edge(k, o, 0, o, -D); edge(k, 0, -D, w, -D); edge(k, i0, 0, i0, -.4);
  for (let i = 0; i < 12; i++) { const s = 170 + i * 2.5, e = sqrt(max(0, 15 * 15 - (s + 1.25 - 185) ** 2)); if (e > 9.4) { const [x, z] = P(9 + (e - 9) / 2, s + 1.25); k.sol(x, z, (e - 9) / 2, 1.26, 2); } }
  // the cabanas, with grass between them, and the long chairs where the dome comes close
  SKY.cab.forEach((s, i) => { const [x, z] = P(SKY.u, s), mine = sd < 0 && !i; cabana(k, x, z, S, mine ? '#2f5560' : C[(i + (sd > 0 ? 2 : 0)) % 4], mine ? '頂層套房 PENTHOUSE|#1b1e26|#ffd9a0' : `0${i + 1}|#1b1e26|#ffd9a0`); const [ax, az] = P(SKY.u + 1.2, s - .1); const [vx, vz] = P(SKY.u - .45, s - .5); if (mine) k.act(ax, az, 'pncab', '', { r: 1.0, v: [vx, 1.08, vz, S] }); else { k.act(ax, az, 'cabchair', '', { r: .95, v: [vx, 1.12, vz, S] }); } });
  for (const s of [165.7, 170.3, 174.9, 195.4]) { const [x, z] = P(17.3, s); planter(k, x, z, 2.3, .42, 4); } { const [x, z] = P(17.3, 179.6); planter(k, x, z, 2.3, .42, 4); } { const [x, z] = P(17.3, 191.2); planter(k, x, z, 2.3, .42, 4); }
  SKY.bed.forEach((s, i) => { const [x, z] = P(18.0, s); longchair(k, x, z, S, i % 2 ? '#e9e2d4' : '#d5dcd8'); if (i % 2) { const [a, b] = P(17.7, s - 1.3); k.c(a, 0, b, .2, .42, '#e9e2d4', .03, 20, .2, SHINY); k.c(a, .42, b, .22, .02, GOLD, .1, 20, .22, SHINY); glass(k, a, .44, b); k.sol(a, b, .2, .2, .5); } }); for (const s of [180.6, 188.1]) { const [x, z] = P(18.95, s); k.act(x, z, 'cabview', '', { r: .9 }); }
  // in front of the lobby
  const [fx, fz] = P(...SKY.fire); k.flat(fx - 2.3, fz - 2.2, fx + 2.3, fz + 2.2, .006, UVW, col(STONE), 0, [FLOOR, 1]); for (const a of [-1, 1]) { k.b(fx + a * 2.3, 0, fz, .04, .014, 4.44, WARM, 1.8); k.b(fx, 0, fz + a * 2.2, 4.56, .014, .04, WARM, 1.8); }
  if (sd < 0) {
    // the fire: a long table of dark stone with a trough down the middle, and glass round the flames
    k.b(fx, .04, fz, .74, .02, 1.94, WARM, 2.0); k.b(fx, .08, fz, .86, .3, 2.06, '#33363f', 0, SHINY); for (const a of [-1, 1]) { k.b(fx + a * .36, .38, fz, .3, .05, 2.2, '#41454f', 0, SHINY); k.b(fx, .38, fz + a * .96, .42, .05, .28, '#41454f', 0, SHINY); } k.b(fx, .381, fz, .41, .012, 1.62, '#14100e'); for (let i = 0; i < 34; i++) k.s(fx + sin(i * 2.7) * .14, .41, fz - .76 + i * .046, .045 + (i % 3) * .012, i % 4 ? '#3a2e2a' : '#ff6a1c', i % 4 ? .12 : 1.8, .7, 7);
    for (const a of [-1, 1]) { k.glass.quad([fx + a * .22, .43, fz - .82], [fx + a * .22, .43, fz + .82], [fx + a * .22, .66, fz + .82], [fx + a * .22, .66, fz - .82], UVW, [1, 1, 1]); } k.sol(fx, fz, .52, 1.12, .5); R.fire = [fx, fz]; candle(k, fx + .36, .43, fz + .8, .1); glass(k, fx - .36, .43, fz - .4); glass(k, fx - .38, .43, fz + .3);
    couch(k, fx - sd * 1.55, fz, S, 2.7, LINEN, [SAGE, SEA, '#b08a6a']); for (const a of [-1, 1]) shell(k, fx + a * -.1, fz + a * 1.78, a > 0 ? PI : 0, SEA, '#e4dccb'); const [bx] = P(12.1 - .86, 0); k.act(bx, fz, 'cabchair', '', { r: .8, v: [fx - sd * 1.25, 1.12, fz, S] });
    k.folk(fx - sd * 1.42, fz - .8, S + .1, 'sit', { free: 1, seat: .47 }); if (!CARE) k.folk(fx + .1, fz - 1.78, 0, 'sit', { free: 1, seat: .47 });
  } else {
    // three chairs that hang, round a low table
    k.c(fx, 0, fz, .3, .36, '#efe9de', .02, 28, .38, SHINY); k.c(fx, .36, fz, .46, .03, GOLD, .1, 32, .46, SHINY); bouquet(k, fx, .39, fz, .6, ['#fff6ea', '#e8c0a0', '#dfe8e0', '#d88a7a']); k.sol(fx, fz, .42, .42, .6); [[-sd * 1.55, 0, S], [.1, -1.5, 0], [.1, 1.5, PI]].forEach(([a, b, h], i) => { egg(k, fx + a, fz + b, h, ['#e9e2d4', '#7f9aa0', '#c9a98a'][i]); const n = [sin(h), cos(h)]; k.act(fx + a + n[0] * .85, fz + b + n[1] * .85, 'cabchair', '', { r: .7, v: [fx + a + n[0] * .1, 1.22, fz + b + n[1] * .1, h] }); });
  }
  for (const s of [166.2, 171.9]) { const [x, z] = P(14.75, s); k.c(x, 0, z, .05, 3.2, TEAK, 0, 10, .045, WOOD); k.c(x, 0, z, .14, .05, GOLD, .1, 16, .14, SHINY); k.sol(x, z, .1, .1, 3); } { const at = (u, s, y) => { const [x, z] = P(u, s); return [x, y, z]; }; strand(k, at(9.4, 166.2, 3.15), at(14.75, 166.2, 3.15), 9, .42); strand(k, at(9.4, 169.6, 3.15), at(14.75, 171.9, 3.15), 9, .42); strand(k, at(14.75, 166.2, 3.15), at(14.75, 171.9, 3.15), 9, .4); }
  for (const [u, s, h] of [[9.9, 166.9, 2.7], [14.0, 175.8, 3.0], [15.1, 192.6, 2.8]]) { const [x, z] = P(u, s); tree(k, x, z, h, .95); }
  // towels, water, and somebody to hand them to you
  { const [x, z] = P(9.5, 160.6); k.at(x, 0, z, S, () => { k.b(0, 0, 0, 2.2, .9, .5, '#efe9de', .02, SHINY); k.b(0, .9, 0, 2.28, .04, .56, TEAK, 0, WOOD); k.b(0, .03, .252, 2.1, .014, .012, WARM, 2.4); for (let q = 0; q < 2; q++) for (let i = 0; i < 6 - q; i++) k.limb([-.85 + i * .16 + q * .08, 1.0 + q * .115, -.16], [-.85 + i * .16 + q * .08, 1.0 + q * .115, .18], .068, .068, col(i % 3 ? '#ffffff' : '#cfe0dc'), .05, undefined, 10); k.c(.55, .94, 0, .13, .34, '#cfeaf2', .22, 20, .13, SHINY); k.c(.55, 1.28, 0, .135, .03, GOLD, .1, 20, .135, SHINY); for (let i = 0; i < 5; i++) k.s(.55 + cos(i * 2.4) * .07, 1.0 + i * .05, sin(i * 2.4) * .07, .03, '#f0e05a', .3, .5, 7); for (let i = 0; i < 4; i++) k.c(.82 + (i % 2) * .09, .94, -.06 + (i >> 1) * .1, .03, .1, '#e4f2f6', .15, 10, .034, SHINY); k.sol(0, 0, 1.12, .28, 1); }); const [a, b] = P(10.25, 159.6); k.folk(a, b, S + .5, 'stand', { free: 1, top: '#f2ece0', leg: '#1f3440' }); }
  strolling(k, CARE ? 2 : 4, r, (x, z) => { const u = sd > 0 ? 9.3 + x : 19.6 - x; return z > -13 && z < -1 && u > 11.2 && u < 15.4; }); done(k);
};

const FV = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', FF = `varying vec2 v;uniform float t,k,s;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){vec2 p=vec2(v.x*5.+s,v.y*1.5);float w=n(vec2(p.x*.9+v.y*.5,p.y*1.4-t*1.6))*.62+n(vec2(p.x*2.3+3.,p.y*2.6-t*2.7))*.38,q=n(vec2(v.x*3.+t*.13+s,t*.35))*.5+.5,e=smoothstep(0.,.1,v.x)*smoothstep(1.,.9,v.x),f=(w*1.25-v.y*(1.35/q)+.1)*e;float a=smoothstep(.02,.42,f),b=smoothstep(.3,.75,f);gl_FragColor=vec4((mix(vec3(.95,.2,.03),vec3(1.,.62,.16),a)+vec3(.5,.42,.2)*b)*a*.8*k*smoothstep(0.,.06,v.y+.03),1.);}`;
/** the flames on the stone table: two sheets, a hand apart, that turn a little towards whoever looks. They burn from dusk, lower by day */
export class DeckFire {
  constructor(ship, scene, cam) { Object.assign(this, { ship, scene, cam, t: 0 }); }
  step(dt) {
    const R = this.R ||= this.ship.rooms.find(q => q.key === 's_sky' && q.sd < 0), on = R?.built && R.shown && R.fire; if (!on) { if (this.g) this.g.visible = false; return; } this.t += dt;
    if (!this.g) { this.g = new THREE.Group(); this.u = []; const [x, z] = this.ship.spot(R, ...R.fire); for (const s of [-1, 1]) { const u = { t: { value: 0 }, k: { value: 1 }, s: { value: s * 3.7 + 5 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1.56, .52), new THREE.ShaderMaterial({ uniforms: u, vertexShader: FV, fragmentShader: FF, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.AdditiveBlending })); m.rotation.y = HALF + s * .05; m.position.set(s * .07, .26, 0); m.renderOrder = 3; m.userData.sea = 1; this.g.add(m); this.u.push(u); } this.g.position.set(x, R.fy + .4, z); this.g.userData.sea = 1; this.scene.add(this.g); }
    const S = R.built.mat.uniforms, sun = S.uSun?.value || 0, k = 1 - .45 * sun, t = this.t, w = k * (.82 + .1 * sin(t * 7.3) + .08 * sin(t * 12.7 + 1)); this.g.visible = true; for (const u of this.u) { u.t.value = t; u.k.value = k; } if (S.uSp && S.uSg) { S.uSp.value.set(R.fire[0], .75, .1, R.fire[1]); S.uSg.value.set(1.0 * w, .46 * w, .15 * w, .5); }
  }
}

// ---------------- the pool side of the lift house: towels, the ship's lantern in gold, and two showers
const TOWEL = ['#f6f1e6', '#5ac8d0', '#f6f1e6', '#ff9a7a'];
const bathhouse = k => {
  k.b(0, .02, .03, 7.2, 2.7, .06, '#1d3a44', 0, SHINY); k.b(0, 2.72, .06, 7.3, .05, .14, GOLD, .14, SHINY); k.b(0, 2.67, .08, 7.1, .03, .03, WARM, 2.6);
  // the lantern
  fins(k, 0, .08, 2.7, .5, 2.1, '#ffb86a', .8, .18); k.at(0, 1.78, .17, 0, () => { k.geo(new THREE.CylinderGeometry(.72, .72, .03, 48), new THREE.Matrix4().makeRotationX(HALF), col('#14272f'), .05); });
  tor(k, 0, 1.78, .2, .72, .028, GOLD, .3, 0, 0, 52); tor(k, 0, 1.78, .2, .66, .009, WARM, 2.8, 0, 0, 52); k.s(0, 1.76, .26, .3, '#ff6a34', 1.25, 1.18, 22); for (let i = 0; i < 6; i++) k.geo(new THREE.TorusGeometry(.303, .007, 5, 30), new THREE.Matrix4().makeRotationY(i * PI / 6).scale(new THREE.Vector3(1, 1.18, 1)).setPosition(0, 1.76, .26), col(GOLD), .5);
  for (const [y, r] of [[2.08, .12], [1.39, .12]]) k.c(0, y, .26, r, .05, GOLD, .3, 18, r, SHINY); k.limb([0, 2.13, .26], [0, 2.44, .24], .008, .008, col(GOLD), .3); for (let i = -2; i < 3; i++) k.limb([i * .018, 1.39, .26], [i * .026, 1.16, .26], .007, .007, col('#c8352c'), .3);
  k.b(0, .58, .19, 2.06, .5, .02, '#14272f', 0, SHINY); for (const y of [.56, 1.08]) k.b(0, y, .195, 2.1, .02, .035, GOLD, .16, SHINY); k.sign('萬燈號|#14272f|#ffd9a0', 0, .8, .205, 1.3, .24, 1.5); k.sign('TEN THOUSAND LANTERNS|#14272f|#ffd9a0', 0, .62, .205, 1.9, .15, 1.3);
  k.b(0, .38, .52, 2.4, .06, .4, TEAK, 0, WOOD); for (const e of [-1, 1]) k.b(e * 1.0, 0, .52, .07, .38, .34, TEAK, 0, WOOD); k.b(0, .36, .52, 2.0, .015, .05, WARM, 2.2); k.sol(0, .52, 1.2, .2, .5);
  // towels, rolled
  k.at(-2.5, 0, 0, 0, () => {
    k.b(0, .1, .09, 1.9, 2.0, .04, '#caa57a', 0, WOOD); for (let i = 0; i <= 4; i++) { k.b(-.95 + i * .475, .1, .27, .035, 2.0, .36, CREAM, .02, SHINY); k.b(0, .1 + i * .49, .27, 1.93, .035, .36, CREAM, .02, SHINY); if (i) k.b(0, .085 + i * .49, .4, 1.84, .012, .02, WARM, 2.4); }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (let j = 0; j < (r === 1 && c === 2 ? 2 : 5); j++) { const top = j > 2, x = -.7125 + c * .475 + (top ? (j - 3.5) * .14 : (j - 1) * .14), y = .1 + r * .49 + .035 + .068 + (top ? .12 : 0); k.geo(new THREE.CylinderGeometry(.067, .067, .3, CARE ? 8 : 12), new THREE.Matrix4().makeRotationX(HALF).setPosition(x, y, .29), col(TOWEL[(r + c) % 4]), .05); }
    k.sign('毛巾|#1d3a44|#ffd9a0', -.42, 2.28, .08, .7, .24, 1.4); k.sign('TOWELS|#1d3a44|#ffd9a0', .4, 2.28, .08, .9, .24, 1.4); lathe(k, 1.16, 0, .5, [[0, .01], [.22, .01], [.27, .5], [.25, .5], [.2, .03]], WICKER, 18, 0, [0, 0]); k.s(1.16, .5, .5, .19, '#5ac8d0', .03, .5, 12); k.s(1.24, .53, .46, .12, '#f6f1e6', .03, .6, 10); k.sol(0, .25, .95, .24, 2); k.sol(1.16, .5, .27, .27, .6); k.act(0, .9, 'cabtowel', '', { r: 1.0, wide: .7 });
  });
  // showers
  k.at(2.55, 0, 0, 0, () => {
    k.b(0, .1, .09, 1.95, 2.5, .04, '#2f9aa6', .02, TILE); k.b(0, 0, .62, 1.95, .05, 1.1, '#cfc4b0', 0, SHINY); for (let i = 0; i < 9; i++) k.b(0, .05, .16 + i * .115, 1.8, .025, .085, TEAK, 0, WOOD);
    for (const e of [-1, 1]) { const x = e * .5; k.limb([x, .1, .16], [x, 2.3, .16], .02, .02, col('#d8dde2'), .12, undefined, 10); k.limb([x, 2.3, .16], [x, 2.32, .6], .018, .018, col('#d8dde2'), .12, undefined, 10); k.c(x, 2.27, .6, .14, .025, '#d8dde2', .12, 24, .14, SHINY); k.c(x, 2.262, .6, .12, .008, '#bfeaf2', 1.6, 24); k.c(x, 1.08, .16, .045, .05, GOLD, .14, 14, .045, SHINY); k.b(x + .1, 1.1, .17, .1, .02, .03, GOLD, .14, SHINY); k.b(x, 1.4, .17, .22, .02, .12, GOLD, .14, SHINY); k.c(x - .05, 1.42, .17, .025, .13, '#f6f1e6', .05, 10); k.c(x + .05, 1.42, .17, .025, .11, '#5ac8d0', .05, 10); }
    k.b(0, .1, .5, .02, 1.95, .8, '#bfe6ea', .06, SHINY); k.b(0, 2.05, .5, .035, .03, .84, GOLD, .14, SHINY); k.sign('淋浴 SHOWERS|#1d3a44|#ffd9a0', 0, 2.36, .125, 1.3, .22, 1.4); k.act(-.5, .75, 'cabrinse', '', { r: .9, wide: .6 }); k.act(.5, .75, 'cabrinse', '', { r: .9, wide: .6 }); k.sol(0, .5, .03, .42, 2);
  });
};
const lido1 = DESIGN.s_lido; DESIGN.s_lido = k => { const [x, z] = xz(k.R, 0, 110); k.at(x, 0, z - .004, PI, () => bathhouse(k)); lido1(k); };

// ---------------- the dark wall inside the dome: what's overhead tonight
const STARS = [['北斗 BIG DIPPER', -7.25, 2.3, [[-.95, .3, 3], [-.55, .42, 3], [-.2, .3, 3], [.12, .12, 2], [.2, -.3, 3], [.75, -.34, 3], [.8, .08, 3]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]], ['獵戶 ORION', -1.75, 2.7, [[-.42, .55, 4], [.4, .6, 3], [-.14, .02, 3], [0, .06, 3], [.14, .1, 3], [-.4, -.6, 3], [.44, -.55, 4]], [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 1]]], ['天蠍 SCORPIUS', 1.75, 2.7, [[.72, .5, 3], [.6, .22, 2], [.64, .72, 2], [.22, .28, 4], [0, .04, 2], [-.1, -.3, 2], [-.3, -.6, 2], [-.7, -.62, 2], [-.86, -.36, 3], [-.7, -.2, 2]], [[2, 0], [0, 1], [0, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]]], ['天鵝 CYGNUS', 7.25, 2.3, [[-.7, .35, 4], [-.24, .14, 3], [.2, -.05, 2], [.78, -.32, 3], [-.44, -.42, 3], [.04, .66, 3]], [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]]]];
const starmap = k => {
  for (const [n, X, W, P, L] of STARS) {
    k.b(X, .7, .012, W, 1.66, .02, '#0c0f2a', .03, SHINY); for (const e of [-1, 1]) { k.b(X + e * W / 2, .7, .02, .03, 1.66, .035, GOLD, .16, SHINY); k.b(X, 1.53 + e * .83 - .015, .02, W + .03, .03, .035, GOLD, .16, SHINY); } const at = p => [X + p[0] * 1.02, 1.62 + p[1] * .82];
    for (let i = 0; i < 26; i++) { const u = (k.r() - .5) * (W - .2), v = (k.r() - .5) * 1.46; k.b(X + u, 1.53 + v, .025, .012, .012, .004, '#cfd8ff', .8 + k.r()); } for (const [i, j] of L) k.limb([...at(P[i]), .03], [...at(P[j]), .03], .005, .005, col('#8a9aff'), 1.2, undefined, 4); for (const p of P) k.s(...at(p), .032, .011 * p[2], p[2] > 3 ? '#ffd9a0' : '#ffffff', 3.4, 1, 8); k.sign(`${n}|#0c0f2a|#ffd9a0`, X, .75, .03, 1.5, .17, 1.4);
  }
};
const dome1 = DESIGN.s_dome; DESIGN.s_dome = k => { const [x] = xz(k.R, 0, 185); k.at(x, 0, -.102, PI, () => starmap(k)); dome1(k); };

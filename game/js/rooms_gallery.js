// The Long Gallery, Deck 2, by the bow elevators: eight paintings and four treasures under their own lamps, and at the far end the room where they're sold. What happens in it is in sale.js.
import { M, col, UVW } from './core.js';
import { FLOOR, SHINY, WOOD } from './kit.js';
import { DESIGN } from './rooms.js';
import { base, walls, doorways, longLight, done } from './shiprooms.js';
import { lathe, soft } from './furnish.js';
import { cushion } from './linen.js';
import { slab } from './seats.js';
import { bouquet, rug } from './rooms_pent.js';
import { drape } from './rooms_grand.js';
import { LOT } from './saletext.js';

const { sin, cos, PI, abs } = Math, HALF = PI / 2, W1 = [1, 1, 1], GOLD = '#c9a86a', NUT = '#4a3426', NUT2 = '#33241b', DARK = '#15171f', GREEN = '#1f4a3c', WALL = '#3c4a50', WARM = '#ffe2b4', S = [SHINY, 0];
/** where everything is, in room space. pics: [name, x, z of the middle on the wall, the way it faces, width, height, lower edge] */
export const G = {
  w: 9.4, d: 17.94,
  pics: [['koi', 0, -1.75, HALF, 1.5, 1.0, 1.12], ['moon', 0, -3.95, HALF, 1.5, 1.0, 1.12], ['peony', 0, -6.15, HALF, 1.5, 1.0, 1.12], ['harbor', 0, -8.35, HALF, 1.5, 1.0, 1.12], ['cranes', 9.4, -1.75, -HALF, 1.5, 1.0, 1.12], ['rain', 9.4, -3.95, -HALF, 1.5, 1.0, 1.12], ['ring', 9.4, -6.15, -HALF, 1.5, 1.0, 1.12], ['lanterns', 6.15, 0, PI, 2.7, 1.8, .82]],
  things: [['jar', 2.9, -7.15], ['vase', 4.1, -7.15], ['bell', 5.3, -7.15], ['chron', 6.5, -7.15]],
  /** four people who bid, and the seat next to the phone */
  seats: [[2.25, -12.3], [5.75, -11.1], [4.35, -11.1], [5.05, -12.3]], tel: [8.55, -13.1, -HALF],
  chair: [8.15, -8.75], stage: -14.4, desk: [7.35, -15.9], easel: [4.05, -16.12], screen: [7.45, 1.96, -17.86, 1.92, .96], y: .16,
};
const rows = [-9.9, -11.1, -12.3], cols = [1.55, 2.25, 2.95, 4.35, 5.05, 5.75];

/** a small gold chair of the kind nobody has ever been comfortable in */
function gilt(k, x, z, yaw = PI) {
  k.at(x, 0, z, yaw, () => { const c = col(GOLD), P = (a, b, r, e = r) => k.limb(a, b, r, e, c, .1, S, 7); for (const s of [-1, 1]) { P([s * .185, 0, .18], [s * .19, .44, .18], .011, .015); P([s * .175, 0, -.22], [s * .18, .46, -.19], .011, .015); P([s * .18, .46, -.19], [s * .168, .93, -.245], .015, .012); for (const q of [.14, .27]) P([s * .184, q, .18], [s * .18, q + .02, -.205], .008); } for (const q of [-.09, 0, .09]) P([q, .52, -.198], [q * .96, .9, -.24], .008); P([-.17, .93, -.245], [.17, .93, -.245], .013); P([-.176, .53, -.2], [.176, .53, -.2], .01); P([-.185, .2, .18], [.185, .2, .18], .008); k.b(0, .43, -.005, .4, .025, .4, GOLD, .08, SHINY); soft(k, 0, .475, 0, .38, .05, .38, .022, '#6a2230'); });
}
/** light from the lamp falling down the wall: brightest under it, gone before the edge */
function wash(k, w, y0, y1, yl, c = WALL, s = .8, n = 12, m = 12) {
  const v = k.v, C = col(c), W = col('#c8a070'); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, y = y0 + (y1 - y0) * j / m, d = yl - y, r = d < 0 ? 1.2 : .46 + d * .3, q = Math.max(0, 1 - (u * w / 2 / (w * .5 * Math.min(1, r))) ** 2), e = q * q * (d < 0 ? Math.max(0, 1 + d * 3.4) : Math.max(0, 1 - d / (yl - y0)) ** .9) * Math.min(1, (y1 - y) * 6), t = e * .5; k.vx(u * w / 2, y, .005, 0, 0, 1, C.map((a, l) => a + (W[l] - a) * t), e * s, [0, 0]); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = v + j * (n + 1) + i; k.tri(a, a + 1, a + n + 2); k.tri(a, a + n + 2, a + n + 1); }
}
/** a ceiling of milky glass with daylight-colored lamps behind it, like the old galleries have */
function skylight(k, x, z, w, d, n, m) {
  const y = k.H - .1; k.b(x, y + .03, z, w, .03, d, '#fff3e0', .95); for (let i = 0; i <= n; i++) k.b(x - w / 2 + w * i / n, y, z, i % n ? .045 : .14, .07, d + .14, i % n ? NUT2 : NUT, 0, WOOD); for (let j = 0; j <= m; j++) k.b(x, y + .008, z - d / 2 + d * j / m, w - .02, .05, j % m ? .045 : .14, j % m ? NUT2 : NUT, 0, WOOD); for (const s of [-1, 1]) { k.b(x + s * (w / 2 + .09), y - .012, z, .03, .05, d + .2, GOLD, .12, SHINY); k.b(x, y - .012, z + s * (d / 2 + .09), w + .2, .05, .03, GOLD, .12, SHINY); }
}
/** a tall panel of walnut with a shell-shaped lamp on it */
function panel(k, x, w, h = 2.4) {
  k.b(x, .19, .025, w, h, .04, NUT, 0, WOOD); for (const s of [-1, 1]) { k.b(x + s * (w / 2 - .02), .19, .035, .02, h, .05, GOLD, .1, SHINY); k.b(x, .19 + (s > 0 ? h - .02 : 0), .035, w - .04, .02, .05, GOLD, .1, SHINY); } const n = Math.max(3, Math.round(w / .16)); for (let i = 1; i < n; i++) k.b(x - w / 2 + w * i / n, .3, .05, .018, h - .22, .014, NUT2, 0, WOOD);
  k.b(x, 1.62, .07, .1, .34, .03, GOLD, .12, SHINY); for (const [a, b, c] of [[0, .13, .24], [-.05, .1, .2], [.05, .1, .2]]) k.b(x + a, 1.76, .1, b * .6, c, .02, '#ffdfb0', 1.35); k.b(x, 1.72, .1, .2, .05, .06, GOLD, .12, SHINY);
}
/** a frame, a lamp over it, and a card beside it */
function picture(k, n, w, h, y) {
  const L = LOT(n);
  k.limb([0, y + h + .14, .06], [0, y + h + .24, .2], .009, .009, col(GOLD), .1, S, 7); k.limb([-w * .24, y + h + .24, .2], [w * .24, y + h + .24, .2], .02, .02, col(GOLD), .1, S, 10); k.b(0, y + h + .214, .2, w * .44, .008, .022, '#fff0d4', 3.4);
  k.b(w / 2 + .3, y + .02, .012, .27, .17, .012, '#f7f2e6', .1); k.sign(`${L.t}|#f7f2e6|#2a2420|serif`, w / 2 + .3, y + .115, .021, .245, .044, .42); k.sign(`${L.by}|#f7f2e6|#6a5a4a|serif`, w / 2 + .3, y + .062, .021, .245, .036, .4);
}

DESIGN.s_gallery = k => {
  const { R, w, D, H, r } = k; k.P = { ...k.P, a: '#ffc98a', b: '#8fb8ff' }; R.tall = 1; R.bare = 1;
  base(k, { floor: '#6a4a32', pat: 3, ceil: '#d8d0c2', wall: WALL }); k.lowL = -1; walls(k, { c: WALL, ax: [0, 0], trim: NUT2, signs: 0 }); doorways(k); longLight(k, 2, 5, 1.9, '#ffe6c4', '#7c776e');
  // a rail of brass and light round the room, and lamps on a track over every picture
  for (const s of ['L', 'R']) k.along(s, L => { k.b(L / 2, 2.62, .03, L - .1, .035, .05, GOLD, .12, SHINY); k.b(L / 2, 2.67, .03, L - .1, .014, .03, '#8fb8ff', 2.4); k.b(L / 2, .0, .02, L - .1, .16, .04, NUT2, 0, WOOD); k.b(L / 2, .165, .035, L - .1, .014, .02, '#ffc98a', 2.2); }, 1);
  k.along('F', L => { k.b(L / 2 - .9, 2.86, .03, L - 2.1, .03, .05, GOLD, .12, SHINY); }, 1);
  for (const [n, x, z, yaw, pw, ph, y] of G.pics) { k.at(x + sin(yaw) * .012, 0, z + cos(yaw) * .012, yaw, () => { picture(k, n, pw, ph, y); wash(k, pw + (yaw === PI ? 1.3 : .66), .19, 2.6, y + ph + .2); }); k.act(x + sin(yaw) * .95, z + cos(yaw) * .95, 'gapic:' + n, '', { r: .95 }); }
  for (const x of [1.5, w - 1.5]) { k.b(x, H - .06, -4.6, .05, .04, 9, DARK, 0, SHINY); for (const [, X, z, yaw] of G.pics) if (abs(X - x) < 2 && yaw !== PI) { const s = X < w / 2 ? -1 : 1; k.limb([x, H - .07, z], [x + s * .1, H - .24, z], .045, .055, col('#22252e'), 0, S, 12); k.limb([x + s * .1, H - .24, z], [x + s * .104, H - .247, z], .045, .045, col(WARM), 3, undefined, 12); } }
  skylight(k, w / 2, -4.2, 4.2, 5.6, 4, 5); skylight(k, 3.95, -11.6, 5.0, 4.4, 5, 4);
  for (const [s, l] of [['L', [10.1, 11.5, 12.9]], ['R', [10.0, 8.7, 7.45, 5.9, 4.5].map(q => q)]]) k.along(s, L => { for (const q of l) panel(k, s === 'L' ? q : q, 1.12); }, 1);
  // where you walk: a long rug, a bench of green leather, flowers
  rug(k, 4.7, -3.7, 3.0, 4.6, '#2c3a36', '#b08a4e', .01); k.at(4.7, 0, -3.7, 0, () => { for (const q of [-.42, .42]) k.geo(cushion(.8, 1.0, .15, 0), M(0, .4, q + .5, -HALF), col(GREEN), 0, [0, 0]); k.b(0, .3, 0, .78, .07, 1.86, NUT, 0, WOOD); for (const a of [-1, 1]) for (const b of [-1, 1]) lathe(k, a * .32, 0, b * .82, [[.016, 0], [.02, .03], [.03, .2], [.034, .3]], GOLD, 12, .1, S); k.sol(0, 0, .4, .93, .5); });
  for (const x of [.62]) { k.at(x, 0, -.55, 0, () => { lathe(k, 0, 0, 0, [[.17, 0], [.18, .03], [.12, .07], [.1, .5], [.13, .78], [.19, .8], [.19, .83]], NUT, 24, 0, S); bouquet(k, 0, .83, 0, .9, ['#fff6ea', '#e88aa4', '#c8506e', '#f4e6ea']); k.sol(0, 0, .2, .2, 1.3); }); }
  // the four stands. What's on them is in sale.js, because it can be sold
  for (const [n, x, z] of G.things) { k.at(x, 0, z, 0, () => { k.b(0, 0, 0, .46, .1, .46, NUT2, 0, WOOD); k.b(0, .1, 0, .42, .84, .42, '#e9e2d4', .02); k.b(0, .94, 0, .46, .025, .46, GOLD, .1, SHINY); k.b(0, .965, 0, .44, .008, .44, '#fff0d4', .5); for (const a of [-1, 1]) { k.glass.quad([a * .215, .975, a * .215], [a * .215, .975, -a * .215], [a * .215, 1.6, -a * .215], [a * .215, 1.6, a * .215], UVW, W1); k.glass.quad([-a * .215, .975, a * .215], [a * .215, .975, a * .215], [a * .215, 1.6, a * .215], [-a * .215, 1.6, a * .215], UVW, W1); } for (const a of [-1, 1]) for (const b of [-1, 1]) k.b(a * .216, .973, b * .216, .008, .63, .008, GOLD, .1, SHINY); k.b(0, 1.6, 0, .44, .012, .44, GOLD, .1, SHINY); k.sign(`${LOT(n).t}|#e9e2d4|#2a2420|serif`, 0, .74, .2115, .34, .058, .34); k.sol(0, 0, .24, .24, 1.6); }); k.act(x, z + .66, 'gapic:' + n, '', { r: .62 }); }
  // ---- where they're sold
  k.flat(.5, G.stage + .15, 7.4, -8.5, .006, UVW, col('#5a2030'), 0, [FLOOR, 5]); for (const x of [.62, 7.28]) k.flat(x - .02, G.stage + .2, x + .02, -8.55, .011, UVW, col('#c09a5a'), 0, [FLOOR, 5]);
  for (const z of rows) for (const x of cols) { gilt(k, x, z); k.sol(x, z, .2, .22, .9); if (!G.seats.some(q => q[0] === x && q[1] === z) && (x < 5 || z > -10) && r() < .5) k.folk(x, z + .02, PI, 'sit', { free: 1, seat: .5 }); }
  // the platform, the desk she sells from, curtains, and a screen for the price
  { const z0 = -D + .02, z1 = G.stage, y = G.y, m = w / 2, zc = (z0 + z1) / 2; k.b(m, 0, zc, w - .06, y, z1 - z0, NUT, 0, WOOD); k.flat(.03, z0, w - .03, z1 - .03, y + .006, UVW, col('#4a1c2a'), 0, [FLOOR, 5]); k.b(m, y - .03, z1 + .006, w - .06, .02, .012, WARM, 2.4); k.b(m, 0, z1 + .012, w - .06, .03, .02, GOLD, .1, SHINY); k.sol(m, zc, w / 2, (z1 - z0) / 2, y); }
  k.along('B', L => { for (const [x, q] of [[1.35, 2.3], [4.6, 3.0]]) drape(k, x, .2, .13, q, H - .5, '#6a2230'); k.b(L / 2, H - .32, .12, L - .1, .2, .24, NUT2, 0, WOOD); k.b(L / 2, H - .34, .2, L - .2, .02, .04, WARM, 2.6); const [x, y, , a, b] = G.screen; k.b(x, y - .07, .045, a + .14, b + .14, .07, '#0c0e14', 0, SHINY); for (const s of [-1, 1]) k.b(x + s * (a / 2 + .09), y - .1, .06, .02, b + .2, .04, GOLD, .1, SHINY); }, 1);
  k.at(G.desk[0], G.y, G.desk[1] + .42, 0, () => { slab(k, 8, 8, (u, v) => [u * .36, .54 + v * .54, .1 + .1 * u * u * -1], () => .02, [0, 0, 1], NUT, 0, [WOOD, 0]); for (const s of [-1, 1]) k.b(s * .33, 0, -.1, .035, 1.06, .34, NUT, 0, WOOD); k.b(0, 0, -.06, .74, .06, .42, NUT2, 0, WOOD); k.quad([-.4, 1.06, .16], [.4, 1.06, .16], [.4, 1.16, -.28], [-.4, 1.16, -.28], UVW, col(NUT2), 0, S); k.b(0, 1.03, .16, .8, .03, .02, GOLD, .1, SHINY); k.b(0, 1.02, -.06, .8, .03, .42, NUT2, 0, WOOD); k.sign('萬燈號|#4a3426|#e8c67a|serif', 0, .62, .131, .34, .07, .9); k.c(.27, 1.11, -.04, .05, .014, '#7a4a28', 0, 18, .05, SHINY); k.sol(0, -.06, .4, .24, 1.2); });
  k.keeper(G.desk[0], G.desk[1], 0, { f: 1, bun: 1, wear: 'suit', sleeve: 1, shirt: '#17181e', pants: '#17181e', shoe: '#0c0c0f', hair: '#8a2f1c', seed: 'vale', h: 1 }); k.act(G.desk[0] + .1, G.stage + .75, 'main', '', { r: 1.35 });
  // the desk with the phones
  gilt(k, G.tel[0], G.tel[1], -HALF);  k.at(9.05, 0, -13.1, -HALF, () => { k.b(0, .72, .2, 1.7, .05, .5, NUT, 0, WOOD); k.b(0, 0, .02, 1.66, .72, .05, NUT2, 0, WOOD); for (const s of [-1, 1]) k.b(s * .81, 0, .2, .05, .72, .46, NUT2, 0, WOOD); for (const q of [-.55, 0, .55]) { k.b(q, .77, .22, .2, .05, .22, '#e8e2d4', .04, SHINY); k.limb([q - .1, .85, .22], [q + .1, .85, .22], .022, .022, col('#e8e2d4'), .05, S, 9); k.s(q + .06, .823, .28, .008, '#7dff9a', 2.6, 1, 6); } k.sol(0, .2, .86, .28, .9); });
  // your chair, turned so that you see the room as well as the lot, a table, something cold
  k.at(G.chair[0], 0, G.chair[1], PI + .42, () => { const c = GREEN; slab(k, 10, 10, (u, v) => [u * (.36 + .03 * v), .82 + v * .4, -.3 - v * .09 + .16 * u * u], (u, v) => .062 * (1 - .75 * Math.max(abs(u), abs(v)) ** 6), [0, .2, .98], c); k.geo(cushion(.62, .6, .17, 0), M(0, .37, .3, -HALF), col(c), 0, [0, 0]); for (const s of [-1, 1]) { slab(k, 8, 6, (u, v) => [s * .37, .5 + v * .15 + (v > 0 ? -.05 * v * Math.max(0, u) : 0), .02 + u * .32], () => .05, [1, 0, 0], c); for (const q of [-.26, .28]) lathe(k, s * .32, 0, q, [[.013, 0], [.02, .05], [.028, .24]], GOLD, 12, .1, S); } k.b(0, .22, .0, .74, .08, .66, NUT, 0, WOOD); k.sol(0, 0, .4, .4, .9); });
  k.at(8.85, 0, -9.75, 0, () => { k.c(0, 0, 0, .15, .02, GOLD, .1, 20, .15, SHINY); k.c(0, .02, 0, .02, .55, GOLD, .1, 10, .02, SHINY); k.c(0, .57, 0, .24, .03, '#e8e2d4', .03, 26, .24, SHINY); lathe(k, -.03, .6, 0, [[.06, 0], [.085, .02], [.1, .17], [.106, .19], [.106, .19], [.1, .188], [.092, .15]], '#d8dde2', 20, .06, S); k.c(-.03, .74, 0, .094, .01, '#cfe4ee', .25, 18); k.limb([-.03, .68, 0], [.04, .95, .02], .036, .034, col('#1f3a24'), 0, S, 10); k.limb([.04, .95, .02], [.06, 1.03, .026], .016, .014, col(GOLD), .1, S, 8); k.sol(0, 0, .24, .24, 1.0); });
  k.act(G.chair[0] - .75, G.chair[1] + .35, 'gasit', '', { r: 1.0 });
  // two people who are only here to look, and somebody with a tray
  k.folk(1.3, -5.2, -HALF + .1, 'stand', { free: 1 }); k.folk(1.45, -4.35, -HALF - .3, 'stand', { free: 1, long: 1 }); k.folk(7.9, -5.0, HALF, 'stand', { free: 1 }); done(k);
};

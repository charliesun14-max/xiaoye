// Everything with an engine that isn't a scooter: cars, vans, buses, lorries, boats and helicopters. What they look like and how they handle.
// Cabins are open, with somebody in the seat. A vehicle comes in two forms: one mesh with a driver in it for traffic (traffic()), and one with doors that open and wheels that turn for driving (Machine).
import { settle } from './springs.js';
import { THREE, GB, M, col, mul, UVW, TAU, clamp, damp, lerp } from './core.js';
import { material } from './render.js';
import { cast } from './cast.js';
import { put, AT } from './patrons.js';
import { crafts } from './craft.js';
import { Shell, skin, pane, wheel, carGlass, mirror } from './bodywork.js';
import { FLEET, plateOf } from './fleet.js';

const RUB = '#17171a', CHR = '#b9c0c4', DRK = '#14171c', P = [1, 0], W1 = [1, 1, 1], PI = Math.PI;
/** w l: size. max m/s, acc, turn: how quickly it comes round, grip: how soon a slide ends. s: seats, as where somebody's feet would be if they were standing (x is to the left), driver first. cam: distance, height, where it looks */
export const SPEC = {
  sedan: { n: 'a sedan', zh: '轎車', med: 'road', w: 1.76, l: 4.4, max: 25, acc: 8.6, turn: 1, grip: 7, R: .31, ax: [-1.32, 1.35], door: [.38, .78, -.4], s: [[.38, -.38, -.12], [-.38, -.38, -.12], [.38, -.36, -.95], [-.38, -.36, -.95]], cam: [6.4, 2.5, 1.3], eng: .62, hp: 10, legs: 'low' },
  taxi: { n: 'a taxi', zh: '計程車', med: 'road', w: 1.76, l: 4.4, max: 25, acc: 8.8, turn: 1, grip: 7, R: .31, ax: [-1.32, 1.35], door: [.38, .78, -.4], s: [[.38, -.38, -.12], [-.38, -.38, -.12], [.38, -.36, -.95], [-.38, -.36, -.95]], cam: [6.4, 2.5, 1.3], eng: .66, hp: 10, legs: 'low' },
  police: { n: 'a police car', zh: '警車', med: 'road', w: 1.76, l: 4.4, max: 28, acc: 10, turn: 1.08, grip: 8, R: .31, ax: [-1.32, 1.35], door: [.38, .78, -.4], s: [[.38, -.38, -.12], [-.38, -.38, -.12], [.38, -.36, -.95], [-.38, -.36, -.95]], cam: [6.4, 2.5, 1.3], eng: .6, hp: 12, legs: 'low' },
  coupe: { n: 'a sports car', zh: '跑車', med: 'road', w: 1.84, l: 4.3, max: 33, acc: 13, turn: 1.18, grip: 9, R: .32, ax: [-1.3, 1.32], door: [.4, .62, -.5], s: [[.4, -.58, -.3], [-.4, -.58, -.3]], cam: [6.1, 2.1, 1.1], eng: .5, hp: 9, legs: 'low' },
  van: { n: 'a delivery truck', zh: '小貨車', med: 'road', w: 1.5, l: 3.5, max: 20, acc: 6.4, turn: 1.1, grip: 6, R: .29, ax: [-1.05, 1.08], door: [.34, 1.42, .5], s: [[.34, -.2, .74], [-.34, -.2, .74]], cam: [6, 2.7, 1.4], eng: .8, hp: 9 },
  bus: { n: 'a bus', zh: '公車', med: 'road', w: 2.45, l: 10.9, max: 18, acc: 4.2, turn: .55, grip: 6, R: .48, ax: [-3.3, 3.4], door: [.7, 5.1, 4.2], s: [[.66, .3, 4.72], [-.66, .3, 4.72]], cam: [12.5, 4.8, 2.2], eng: 1.3, hp: 22, legs: 'up' },
  truck: { n: 'the garbage truck', zh: '垃圾車', med: 'road', w: 2.2, l: 7.6, max: 17, acc: 4.4, turn: .66, grip: 6, R: .46, ax: [-2.1, 2.6], door: [.6, 3.3, 2.3], s: [[.56, .34, 2.5], [-.56, .34, 2.5]], cam: [10, 4.2, 2], eng: 1.2, hp: 20 },
  scoot: { n: 'a scooter', zh: '機車', med: 'road', w: .7, l: 1.9, max: 18, acc: 10.5, turn: 1.5, grip: 10, R: .25, s: [[0, .37, -.32]], cam: [4.3, 2, 1.35], eng: 1, hp: 5, two: 1 },
  speed: { n: 'a speedboat', zh: '快艇', med: 'water', w: 2.1, l: 6.4, max: 24, acc: 8, turn: .9, grip: 1.5, s: [[.42, -.02, -.5], [-.42, -.02, -.5], [.42, -.02, -1.7], [-.42, -.02, -1.7]], cam: [8.4, 3.1, 1.4], eng: .85, hp: 10 },
  patrol: { n: 'a police launch', zh: '巡邏艇', med: 'water', w: 2.7, l: 8.4, max: 22, acc: 7, turn: .8, grip: 1.6, s: [[.5, .34, .3], [-.5, .34, .3], [.5, .3, -2], [-.5, .3, -2]], cam: [10.5, 4, 1.8], eng: 1, hp: 14, legs: 'up' },
  fish: { n: 'a fishing boat', zh: '漁船', med: 'water', w: 2.9, l: 9, max: 10, acc: 2.6, turn: .55, grip: 1.8, s: [[0, .62, -1.9], [.7, .5, .6], [-.7, .5, .6]], cam: [11, 4.4, 2], eng: 1.5, hp: 14, legs: 'up' },
  ferry: { n: 'the river bus', zh: '渡輪', med: 'water', w: 4.2, l: 15, max: 12, acc: 2.4, turn: .4, grip: 1.8, s: [[0, 1.9, 4.5], [.8, 1.9, 4.0], [-.8, 1.9, 4.0]], cam: [17, 6.6, 3], eng: 1.7, hp: 26, legs: 'up' },
  heli: { n: 'a helicopter', zh: '直升機', med: 'air', w: 2.2, l: 8, max: 27, acc: 7, turn: 1, grip: 1.2, s: [[.4, -.02, .62], [-.4, -.02, .62], [.42, -.02, -.32], [-.42, -.02, -.32]], cam: [11.5, 3.6, 1.7], eng: .7, hp: 12, legs: 'low' },
  pheli: { n: 'the police helicopter', zh: '警用直升機', med: 'air', w: 2.2, l: 8, max: 27, acc: 7, turn: 1, grip: 1.2, s: [[.4, -.02, .62], [-.4, -.02, .62], [.42, -.02, -.32], [-.42, -.02, -.32]], cam: [11.5, 3.6, 1.7], eng: .7, hp: 14, legs: 'low' },
};
export const ROAD = Object.keys(SPEC).filter(k => SPEC[k].med === 'road'), WATER = Object.keys(SPEC).filter(k => SPEC[k].med === 'water'), AIR = ['heli', 'pheli'];
/** 'a taxi' to 'the taxi' */
export const the = k => SPEC[k].n.replace(/^an? /, 'the ');

/** head, shoulders and arms on the wheel, for somebody seen through a window. s is a seat */
const bust = (g, s, o = {}) => put(g, { h: undefined, idle: undefined, two: undefined, ...(({ idle, two, h, ...l }) => l)(o) }, ...s, (o.idle ? AT.seat : AT.wheel).map((v, i) => s[1] < -.3 ? i === 8 || i === 10 ? -1.54 : i === 9 || i === 11 ? .04 : v : s[2] > 4 && (i === 9 || i === 11) ? 1.36 : v)); // legs out straight in a low car, or the feet come through the floor; straight down in a bus
const wheelAt = (g, x, y, z, R, w) => wheel(g, x, y, z, R, w, 1, R > .4);
const rims = (g, k) => { const q = SPEC[k], r = q.R; for (const z of q.ax) for (const s of [-1, 1]) wheelAt(g, s * (q.w / 2 - r * .34), r, z, r, r * .66); };
const BLK = '#0c0e12', MET = [0, 1], DULL = [0, 2];
/** lights and plates that follow the curve of the ends. f, r: [y0, y1] of the lamps in front and behind; bar: a line of red from side to side */
const lights = (g, S, f, r, x0 = .36, bar = 1) => {
  const w = S.hw(S.z1) - .04, v = S.hw(S.z0) - .04; for (const s of [-1, 1]) { S.lamp(g, 1, s, w * x0 / .7, .34, f[0], f[1], .012, col('#fff6e0'), 6); S.lamp(g, -1, s, v * .5, .3, r[0], r[1], .012, col('#ff1e12'), 3.3); }
  if (bar) S.face(g, -1, -v * .52, v * .52, (r[0] + r[1]) / 2 - .012, (r[0] + r[1]) / 2 + .012, .014, col('#ff1e12'), 1.8);
};
const plates = (g, S, yf, yr, only, k) => { const [pb, pi] = plateOf(k); for (const [e, y] of [[1, yf], [-1, yr]]) { if (only && e !== only) continue; S.face(g, e, -.225, .225, y - .022, y + .132, .015, col('#101216'), 0, DULL); S.face(g, e, -.2, .2, y, y + .11, .02, col(pb), .1, DULL); for (let i = 0; i < 6; i++) S.face(g, e, -.155 + i * .053, -.125 + i * .053, y + .03, y + .08, .023, col(pi), 0, DULL, 1); } };
/** a smooth roof from z0 to z1 at height y, half as wide as x */
const roofing = (g, x, z0, z1, y, c, ax, dr = .05) => { const R = []; for (let i = 0; i <= 10; i++) { const t = i / 10, u = Math.abs(2 * t - 1) ** 3, h = x - .02 * u, v = y - dr * u, H = [[h, v - .05], [h + .006, v - .022], [h * .94, v + .006], [h * .5, v + .028], [0, v + .034]], z = z0 + (z1 - z0) * t; R.push([...H.map(p => [p[0], p[1], z]), ...H.slice(0, -1).reverse().map(p => [-p[0], p[1], z])]); } skin(g, R, c, 0, ax, [0, y - .4]); g.cube(0, y - .062, (z0 + z1) / 2, x * 2 - .03, .02, z1 - z0 - .04, col('#1b1d22'), 0, DULL); };
/** both sides of a flat bit of bodywork between four corners */
const plate = (g, A, B, C, D, co, ax) => { const o = A[0] < 0 ? -1 : 1; skin(g, [[A, D], [B, C]], co, 0, ax, [A[0] - o * 9, A[1], A[2]]); skin(g, [[A, D], [B, C]], col('#1b1d22'), 0, DULL, [A[0] + o * 9, A[1], A[2]]); };

/** a cabin with windows, seats and a dashboard. screen from za (bottom) to zb (top), back window from zc (top) to zd (bottom) */
function cabin(g, o, G) {
  const { w, belt, za, zb, zc, zd, top } = o, x = w / 2 - .13, xt = w / 2 - .27, D = col(DRK), mid = o.mid ?? null, yt = top - .045, cp = o.cp ?? .38;
  g.cube(0, belt - .02, (za + zd) / 2, w - .44, .025, za - zd - .1, col(BLK), 0, DULL); roofing(g, xt + .035, zc - .1, zb + .1, top + .01, o.roof || W1, o.roof ? undefined : P);
  for (const s of [-1, 1]) {
    g.limb([s * x, belt - .02, za + .02], [s * xt, yt, zb], .036, .028, D, 0, DULL, 6); g.limb([s * xt, yt, zb], [s * xt, yt, zc], .026, .026, D, 0, DULL, 5); if (mid !== null) g.limb([s * x, belt - .02, mid], [s * xt, yt, mid - .02], .032, .028, D, 0, DULL, 5);
    plate(g, [s * x, belt - .02, zd - .03], [s * x, belt - .02, zd + cp], [s * xt, yt + .01, zc + .1], [s * xt, yt + .01, zc - .06], W1, P); g.limb([s * (x + .012), belt + .005, zd + cp], [s * (x + .012), belt + .005, za - .02], .011, .011, col(CHR), 0, MET, 4);
    mirror(g, s, s * (w / 2 - .015), belt + .1, za - .2, W1, P); g.limb([s * (x + .01), belt + .015, za - .17], [s * (w / 2 + .05), belt + .06, za - .185], .017, .022, D, 0, DULL, 5);
  }
  g.cube(0, belt + .02, za - .2, w - .42, .07, .3, col('#15171c'), 0, DULL); g.cube(o.sx, belt + .05, za - .28, .26, .055, .02, col('#8fe8ff'), 1.4); g.cube(0, belt + .045, za - .33, .2, .085, .02, col('#4a8aff'), 1.1); // dashboard, still on
  g.geo(new THREE.TorusGeometry(.17, .017, 5, 16), M(o.sx, belt + .05, za - .44, -.45), col('#0b0c0f'), 0, DULL); for (const s of o.seats) { const c = col('#26292f'); g.geo(new THREE.CapsuleGeometry(.09, .28, 2, 8), M(s[0], belt + .02, s[2] - .22, 0, 0, Math.PI / 2, 1, 1, .8), c, 0, DULL); g.cube(s[0], belt - .05, s[2] - .2, .42, .2, .11, c, 0, DULL); g.geo(new THREE.SphereGeometry(.1, 8, 6), M(s[0], belt + .22, s[2] - .22, 0, 0, 0, 1.2, .85, .5), c, 0, DULL); }
  if (G) { const X = x + .004, T = xt + .004; pane(G, [-X, belt, za + .02], [X, belt, za + .02], [T, yt, zb + .02], [-T, yt, zb + .02], .06, 6); pane(G, [X, belt, zd], [-X, belt, zd], [-T, yt, zc - .02], [T, yt, zc - .02], .05, 6);
    for (const s of [-1, 1]) { const m = mid ?? zd + cp, q = mid ?? zc + .1; if (s < 0) pane(G, [s * X, belt, za - .02], [s * X, belt, m], [s * T, yt, q - .02], [s * T, yt, zb], .01, 2); if (mid !== null) pane(G, [s * X, belt, mid - .02], [s * X, belt, zd + cp], [s * T, yt, zc + .1], [s * T, yt, mid - .04], .01, 2); } } // the driver's window is down
}
const SH = {
  sedan: new Shell({ w: 1.76, R: .31, ax: [-1.32, 1.35], z0: -2.2, z1: 2.2, tops: [[-2.2, .87], [-1.98, .985], [-1.6, 1], [-.4, .985], [.7, .97], [1.05, .95], [1.7, .85], [2.2, .67]], cab: [-1.72, 1.0] }),
  coupe: new Shell({ w: 1.84, R: .32, ax: [-1.3, 1.32], z0: -2.15, z1: 2.15, sill: .2, nose: .2, bow: .24, flare: .055, tuck: .22, tops: [[-2.15, .79], [-1.98, .9], [-1.5, .91], [-.8, .83], [.5, .8], [.86, .785], [1.32, .725], [1.75, .625], [2.15, .53]], cab: [-1.6, .82] }),
  van: new Shell({ w: 1.5, R: .29, ax: [-1.05, 1.08], z0: -1.74, z1: 1.74, sill: .28, nose: .07, bow: .07, flare: .012, tuck: .05, crown: .02, tops: [[-1.74, .66], [.3, .67], [.42, .92], [.7, .94], [1.45, .93], [1.74, .85]], cab: [-1.72, 1.5] }),
  bus: new Shell({ w: 2.45, R: .48, ax: [-3.3, 3.4], z0: -5.45, z1: 4.32, sq: 1, sill: .36, nose: .05, bow: .14, flare: .012, tuck: .04, crown: .07, tops: [[-5.45, 2.98], [-5.2, 3.1], [0, 3.1], [4.32, 3.1]] }),
  cab: new Shell({ w: 2.45, R: .48, ax: [-9, 9], z0: 4.3, z1: 5.46, sq: -1, sill: .36, nose: .06, bow: .16, flare: 0, tuck: .04, crown: .03, tops: [[4.3, 1.36], [5, 1.36], [5.46, 1.34]], cab: [4, 5.2] }),
  truck: new Shell({ w: 2.14, R: .46, ax: [-9, 2.6], z0: 1.66, z1: 3.68, sq: -1, sill: .46, nose: .06, bow: .1, flare: .02, tuck: .05, crown: .02, tops: [[1.66, 1.42], [2.4, 1.42], [3.4, 1.42], [3.68, 1.36]], cab: [1.4, 3.4] }),
};
SH.taxi = SH.police = SH.sedan;
for (const k in SH) if (SPEC[k]?.door) { const [, a, b] = SPEC[k].door; (k === 'bus' ? SH.cab : SH[k]).cuts = [a, b, ...k === 'sedan' ? [b - .95] : []]; } // a rib in the bodywork at every door edge, so that the gap lies flat on it
const DOORY = { sedan: [.33, .93], coupe: [.3, .75], van: [.4, .88], bus: [.5, 1.3], truck: [.6, 1.36] };
/** where the doors shut, and the hole behind the one that opens */
const doors = (g, k, S, live, two) => { const [, a, b] = SPEC[k].door, [y0, y1] = DOORY[k] || DOORY.sedan, D = col('#08090b'), cut = (s, z, u = y0, v = y1) => S.side(g, s, z - .006, z + .006, u, v, .004, D, 0, DULL, 1), hd = (s, z) => g.cube(s * (S.x(z, y1 - .1) + .014), y1 - .1, z, .024, .028, .15, col(CHR), 0, MET);
  for (const s of [-1, 1]) { if (live && s > 0) {
    S.side(g, 1, b - .006, a + .006, y0 - .012, y1 + .002, .006, D, 0, DULL, 14, 7); const z = SPEC[k].s[0][2], H = y1 - y0, C = col('#30343d'), lo = Math.max(b + .02, z - .24), hi = Math.min(a - .1, z + .3); // what an open door shows: a seat, a floor and a lit sill
    S.side(g, 1, lo, hi, y0 + H * .3, y0 + H * .52, .01, C, 0, DULL, 6, 3); S.side(g, 1, lo, lo + .15, y0 + H * .52, y1 - .02, .01, C, 0, DULL, 2, 4); S.side(g, 1, b + .02, a - .02, y0 + .005, y0 + .05, .01, col('#4a4f5a'), 0, DULL, 14, 1); S.side(g, 1, b + .05, a - .05, y0 + .055, y0 + .072, .01, col('#14dcff'), 1.1, [0, 0], 14, 1);
  } else { cut(s, a); cut(s, b); S.side(g, s, b, a, y0 - .006, y0 + .006, .004, D, 0, DULL); hd(s, b + .17); } if (two) { cut(s, b - .95); S.side(g, s, b - .95, b, y0 - .006, y0 + .006, .004, D, 0, DULL); hd(s, b - .78); } } };
const FOUR = (k, cab, extra) => (g, live, who, G) => {
  const q = SPEC[k], S = SH[k]; S.build(g, W1, P); cabin(g, { w: q.w, seats: q.s, sx: q.s[0][0], ...cab }, G); doors(g, k, S, live, q.s.length > 2); for (const s of [-1, 1]) S.side(g, s, q.ax[0] + S.R * S.arch + .004, q.ax[1] - S.R * S.arch - .004, S.sill + .006, S.sill + .07, .012, col('#15171b'), 0, DULL);
  { const n = S.z1 - .3, t = S.z0 + .2, L = col('#0a0b0d'); for (const s of [-1, 1]) { S.over(g, s * .7, s * .56, cab.za + .06, n, .005, L); if (k !== 'coupe') S.over(g, s * .62, s * .6, cab.zd - .05, t, .005, L); } S.over(g, -.56, .56, n, n, .005, L); } // the edges of the bonnet and the boot
  extra?.(g, live, S); if (!live) { rims(g, k); if (who) { bust(g, q.s[0], who); if (who.two) bust(g, q.s[1], { ...who.two, idle: 1 }); } }
};
const ends = (g, S, k) => { S.face(g, 1, -.6, .6, .3, .45, .012, col('#0d0f13'), 0, DULL); for (let i = 0; i < 3; i++) S.face(g, 1, -.56, .56, .335 + i * .036, .343 + i * .036, .018, col('#5a6068'), 0, MET); S.face(g, -1, -.62, .62, .29, .42, .012, col('#121418'), 0, DULL); plates(g, S, .33, .5, 0, k); lights(g, S, [.515, .585], [.69, .755]); };
const SALOON = { belt: 1, za: 1.02, zb: .22, zc: -1.08, zd: -1.72, mid: -.46, top: 1.45 };
const bar = g => { g.cube(0, 1.53, -.4, 1.0, .09, .24, col('#d8dce4'), .1); };
const BODY = {
  sedan: FOUR('sedan', SALOON, (g, l, S) => ends(g, S, 'sedan')),
  taxi: FOUR('taxi', SALOON, (g, l, S) => { const { lamp, sign, line } = FLEET.taxi; ends(g, S, 'taxi'); g.cube(0, 1.545, -.35, .5, .05, .2, col('#22242a')); g.cube(0, 1.635, -.35, .62, .15, .18, col(lamp), 3.2); if (line) for (const s of [-1, 1]) S.side(g, s, -1.0, .72, .66, .72, .006, col(line)); g.cube(-.3, 1.18, .74, .26, .1, .03, col(sign), 3); }),
  police: (g, live, who, G) => { FOUR('police', { ...SALOON, roof: col('#e8ecf0') }, (g, l, S) => { ends(g, S, 'police'); bar(g); for (const s of [-1, 1]) { for (const [a, b, n] of live && s > 0 ? [[-.94, -.41, 4], [.79, .97, 2]] : [[-.94, .97, 12]]) { S.side(g, s, a, b, .6, .74, .006, col(FLEET.police.band), .25, [0, 0], n); S.side(g, s, a, b, .755, .775, .006, col(FLEET.police.thin), .4, [0, 0], n); } } })(g, live, who, G); },
  coupe: FOUR('coupe', { belt: .815, za: .86, zb: .06, zc: -.8, zd: -1.6, top: 1.2, cp: .46 }, (g, l, S) => {
    S.face(g, 1, -.66, .66, .24, .36, .012, col('#0b0c0f'), 0, DULL); plates(g, S, .25, .44, 0, 'coupe'); lights(g, S, [.385, .43], [.655, .695], .3); S.face(g, -1, -.68, .68, .24, .38, .012, col('#0e1013'), 0, DULL); skin(g, [-1, -.9, -.5, 0, .5, .9, 1].map(u => [[-2.12, 0], [-2.02, .025], [-1.86, .012], [-1.84, 0], [-2.0, -.008], [-2.12, 0]].map(([z, y]) => [u * .84, 1.03 - .05 * u ** 4 + y, z + .06 * u * u])), W1, 0, P, [0, 1.02]);
    for (const s of [-1, 1]) { g.cube(s * .56, .955, -1.94, .035, .13, .12, col(DRK), 0, DULL); g.cube(s * .84, .2, 0, .03, .025, 1.7, col('#ff1f9e'), 2.6, DULL); g.geo(new THREE.CylinderGeometry(.055, .055, .12, 12), M(s * .44, .31, -2.12, Math.PI / 2), col(CHR), 0, MET); g.geo(new THREE.CylinderGeometry(.043, .043, .125, 12), M(s * .44, .31, -2.12, Math.PI / 2), col('#070809'), 0, DULL); S.side(g, s, -.6, -.86, .45, .62, .008, col('#0b0c0f'), 0, DULL, 3); for (let i = 0; i < 3; i++) S.side(g, s, -.61, -.85, .485 + i * .045, .497 + i * .045, .016, W1, 0, P, 3, 1); }
  }),
  van: (g, live, who, G) => {
    const q = SPEC.van, S = SH.van, D = col(DRK), x = .66; S.build(g, W1, P); doors(g, 'van', S, live); g.cube(0, .925, .98, 1.1, .02, .92, col(BLK), 0, DULL); roofing(g, .68, .38, 1.16, 1.83, W1, P, .06); g.cube(0, 1.34, .44, 1.34, .9, .05, W1, 0, P); g.cube(0, 1.45, .412, 1.0, .34, .01, col('#0c0e12'));
    for (const s of [-1, 1]) { g.limb([s * x, .9, 1.58], [s * .62, 1.79, 1.12], .036, .03, D, 0, DULL, 6); g.limb([s * .7, .9, .46], [s * .65, 1.79, .46], .03, .03, W1, 0, P, 5); mirror(g, s, s * .77, 1.13, 1.43, D, DULL, .95); g.limb([s * .68, 1.0, 1.46], [s * .84, 1.08, 1.42], .014, .014, D, 0, DULL, 4); }
    if (G) { pane(G, [-x, .93, 1.58], [x, .93, 1.58], [.62, 1.78, 1.14], [-.62, 1.78, 1.14], .05, 6); pane(G, [-.7, .93, 1.5], [-.7, .93, .48], [-.65, 1.78, .48], [-.63, 1.78, 1.08], .005, 1); }
    g.cube(0, .97, 1.4, 1.1, .08, .22, col('#15171c'), 0, DULL); g.cube(.34, 1.03, 1.33, .24, .06, .02, col('#8fe8ff'), 1.3); g.geo(new THREE.TorusGeometry(.17, .017, 5, 16), M(.34, 1.06, 1.2, -.7), col('#0b0c0f'), 0, DULL); for (const s of [-1, 1]) g.cube(s * .34, 1.1, .56, .42, .5, .09, col('#26292f'), 0, DULL);
    S.face(g, 1, -.42, .42, .36, .5, .012, col('#0d0f13'), 0, DULL); plates(g, S, .37, .42, 0, 'van'); lights(g, S, [.62, .73], [.5, .58], .32, 0); for (const s of [-1, 1]) { g.cube(s * .725, .86, -.68, .035, .34, 2.06, W1, 0, P); for (let i = 0; i < 5; i++) g.cube(s * .748, .86, -1.58 + i * .45, .02, .32, .04, W1, 0, P); } g.cube(0, .86, -1.7, 1.46, .34, .035, W1, 0, P); g.cube(0, .7, -.66, 1.42, .02, 2.05, col('#6a4a2c'), 0, DULL);
    for (let i = 0; i < 5; i++) { const X = (i % 2 - .5) * .62, y = .99 + (i > 3 ? .49 : 0), z = -1.32 + (i >> 1) * .62; g.cube(X, y, z, .56, .48, .56, col(['#a8824a', '#c8a468', '#4a7a9a', '#b8925a', '#d8d0bc'][i]), 0, DULL); g.cube(X, y, z, .568, .06, .568, col('#d8c49a'), 0, DULL); } for (const z of [-1.3, -.6, 0]) g.limb([-.74, 1.0, z], [.74, 1.36, z + .1], .008, .008, col('#d8a13a'), 0, DULL, 3); if (!live) { rims(g, 'van'); if (who) bust(g, q.s[0], who); }
  },
  bus: (g, live, who, G) => {
    const { band, thin, sign } = FLEET.bus, q = SPEC.bus, S = SH.bus, C = SH.cab, gl = col('#0d1218'); S.build(g, W1, P); C.build(g, W1, P); roofing(g, 1.21, 4.28, 5.42, 3.1, W1, P, .02); g.cube(0, 2.74, 4.86, 2.36, .62, 1.06, W1, 0, P); g.cube(0, 2, 4.3, 2.3, 1.3, .03, col('#20242b'), 0, DULL);
    for (const s of [-1, 1]) { const a = s > 0 ? -4.2 : -5.1, b = s > 0 ? 4.28 : 4.2; S.side(g, s, a, b, 1.42, 2.56, .004, gl, 0, [0, 0], 12, 2); for (let i = 0; i < 6; i++) { const t = (s > 0 ? -4.1 : -4.95) + i * 1.42; { const v = g.v; S.side(g, s, t, t + 1.3, 1.5, 2.48, .012, W1, 0, [0, s > 0 ? 3 : 4], 2, 1); for (let j = v; j < g.v; j++) { g.u[j * 2] = g.p[j * 3 + 2]; g.u[j * 2 + 1] = g.p[j * 3 + 1]; } } } // the shader draws what's inside (cabin, render.js)
      S.side(g, s, -5.3, 4.3, .8, .98, .006, col(band), .15, [0, 0], 16); S.side(g, s, -5.3, 4.3, 1.02, 1.05, .006, col(thin), .3, [0, 0], 16); C.side(g, s, 4.32, 5.1, .8, .98, .006, col(band), .15); g.limb([s * 1.17, 1.3, 5.3], [s * 1.16, 2.5, 5.36], .05, .05, gl, 0, DULL, 5); g.limb([s * 1.15, 2.6, 5.36], [s * 1.45, 2.5, 5.5], .025, .025, gl, 0, DULL, 4); g.cube(s * 1.46, 2.28, 5.48, .2, .42, .1, gl); if (!FLEET.box) S.side(g, s, -5.3, 4.3, 2.9, 2.93, .01, col('#14dcff'), 1.6, [0, 2], 16, 1); }
    if (G) { pane(G, [-1.14, 1.36, 5.36], [1.14, 1.36, 5.36], [1.13, 2.48, 5.4], [-1.13, 2.48, 5.4], .07, 6); pane(G, [-1.2, 1.36, 5.3], [-1.2, 1.36, 4.34], [-1.2, 2.46, 4.34], [-1.2, 2.46, 5.34], 0, 1); }
    g.cube(0, 1.4, 4.95, 2.2, .06, .8, col('#15171c'), 0, DULL); g.geo(new THREE.TorusGeometry(.25, .02, 5, 16), M(.66, 1.58, 5.06, -.9), col('#0b0c0f'), 0, DULL); g.cube(.66, 1.5, 5.24, .5, .12, .05, col('#8fe8ff'), 1.2); for (const s of [-1, 1]) g.cube(s * .66, 1.6, 4.46, .5, .6, .12, col('#26292f'), 0, DULL); g.cube(0, 2.42, 4.86, 2.2, .02, .8, col('#cfe6ff'), .9, DULL);
    g.cube(0, 2.76, 5.41, 1.9, .42, .03, gl); g.cube(0, 2.76, 5.43, 1.7, .3, .02, col(sign), 2.4); S.face(g, -1, -.45, .45, 2.5, 2.78, .012, col(sign), 2.2); S.face(g, -1, -.95, .95, 1.6, 2.4, .012, gl); lights(g, Object.assign(Object.create(C), {}), [.72, .84], [.4, .41], .4, 0); const v = S.hw(S.z0) - .05; for (const s of [-1, 1]) { S.face(g, -1, s * (v - .2), s * v, .8, 1.3, .012, col('#ff1e12'), 3); } plates(g, S, 9, .62, -1, 'bus'); plates(g, C, .53, 9, 1, 'bus'); if (!live) { rims(g, 'bus'); if (who) bust(g, q.s[0], { ...who, cap: '#2a3a58' }); }
  },
  truck: (g, live, who, G) => { // yellow, ribbed, two flashing lights
    const Y = col('#f2b817'), GY = col('#8f979c'), S = SH.truck; S.build(g, Y, [0, 0]); g.cube(0, 1.43, 2.6, 1.8, .02, 1.5, col(BLK), 0, DULL); roofing(g, 1.0, 1.66, 3.24, 2.46, Y, [0, 0], .07); g.cube(0, 1.9, 1.72, 1.96, 1.04, .08, Y); for (const s of [-1, 1]) { g.limb([s * .97, 1.4, 3.5], [s * .95, 2.4, 3.16], .045, .04, col(DRK), 0, DULL, 6); g.limb([s * .99, 1.4, 2.26], [s * .96, 2.4, 2.26], .035, .035, col(DRK), 0, DULL, 5); g.geo(new THREE.SphereGeometry(.16, 8, 6), M(s * 1.24, 1.92, 3.36, 0, 0, 0, .55, 1.4, .4), col(DRK), 0, DULL); g.limb([s * 1.0, 2.1, 3.34], [s * 1.24, 2.05, 3.36], .02, .02, col(DRK), 0, DULL, 4); } doors(g, 'truck', S, live);
    if (G) { pane(G, [-.98, 1.42, 3.5], [.98, 1.42, 3.5], [.95, 2.38, 3.18], [-.95, 2.38, 3.18], .06, 6); pane(G, [-1.0, 1.42, 3.46], [-1.0, 1.42, 2.28], [-.97, 2.38, 2.28], [-.96, 2.38, 3.16], .005, 1); }
    g.cube(0, 1.5, 3.24, 1.7, .1, .3, col('#15171c'), 0, DULL); g.geo(new THREE.TorusGeometry(.21, .02, 5, 16), M(.56, 1.6, 3.02, -.8), col('#0b0c0f'), 0, DULL); for (const s of [-1, 1]) g.cube(s * .56, 1.66, 2.3, .5, .56, .12, col('#26292f'), 0, DULL);
    g.profile([[-3.1, .7], [-3.3, 1.4], [-2.9, 2.75], [1.5, 2.8], [1.55, .7]], 2.2, .1, Y); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.cube(s * 1.12, 1.75, -2.3 + i * .68, .06, 1.9, .09, mul(Y, .8)); for (const s of [-1, 1]) g.cube(s * 1.16, 1.2, -.6, .012, .16, 4.0, col('#c8352c'), .3); g.profile([[-3.9, .6], [-3.95, 1.5], [-3.4, 2.7], [-3.0, 2.7], [-3.1, .6]], 2.1, .08, GY); g.cube(0, 1.1, -3.8, 1.6, .9, .4, col('#26292c'), 0, DULL); for (let i = 0; i < 9; i++) g.geo(new THREE.PlaneGeometry(.1, .15), M(-.72 + i * .18, 1.47, -4.004, 0, Math.PI, 0), col(i % 2 ? '#f4f4f0' : '#e03a22'), .35, DULL); g.limb([-.66, 2.05, -3.745], [.66, 2.05, -3.745], .03, .03, col(CHR), 0, MET, 6); for (const s of [-1, 1]) g.limb([s * .92, .9, -3.98], [s * .92, 2.5, -3.5], .05, .05, col(CHR), 0, MET, 6);
    S.face(g, 1, -.7, .7, .62, .95, .012, col('#15171b'), 0, DULL); for (let i = 0; i < 4; i++) S.face(g, 1, -.66, .66, .67 + i * .07, .69 + i * .07, .018, col(CHR), 0, MET); plates(g, S, .52, 9, 1, 'van'); const w = S.hw(S.z1) - .06; for (const s of [-1, 1]) { S.face(g, 1, s * .72, s * w, .7, .86, .014, col('#fff6e0'), 6); g.cube(s * .9, .8, -3.99, .2, .14, .04, col('#ff1e12'), 3); g.cyl(s * .7, 2.45, 2.68, 2.5, .12, .12, 10, col('#ff9a1a'), 5); g.cyl(s * .8, 2.75, 2.95, -3.1, .1, .1, 10, col('#ff3a1a'), 5); g.cube(s * .98, .53, 0, .05, .36, 2.6, col('#3a3e44'), 0, DULL); } if (!live) { rims(g, 'truck'); if (who) bust(g, SPEC.truck.s[0], { ...who, cap: '#ff8a1a', shirt: '#ff8a1a' }); }
  },
};
Object.assign(BODY, crafts({ SPEC, bust }));

/** who drives what, when it's traffic */
const WHO = { sedan: { hair: '#17141a', shirt: '#4a5468' }, taxi: { hair: '#8d8784', shirt: '#d8d2c0' }, police: { hair: '#17141a', shirt: '#2a4a8a', cap: '#1c2a4a', two: { shirt: '#2a4a8a', cap: '#1c2a4a' } }, coupe: { hair: '#c8a25a', shirt: '#1f2126' }, van: { hair: '#2a1c18', shirt: '#7a4a3a' }, bus: { shirt: '#dfe6ea' }, truck: {}, speed: { hair: '#17141a', shirt: '#23262e' }, patrol: {}, fish: { shirt: '#5a6a5a' }, ferry: {}, heli: { shirt: '#3a4454' }, pheli: { shirt: '#2a4a8a', two: { shirt: '#2a4a8a' } } };
const geo = {};
/** one mesh, with whoever drives it. who 0: nobody */
export function solidGeo(k, who = 1) { const q = k + (who ? typeof who === 'object' ? JSON.stringify(who) : 1 : 0); if (geo[q]) return geo[q]; const g = new GB(); BODY[k](g, 0, who ? typeof who === 'object' ? who : WHO[k] : 0); return geo[q] = g.build(); }
/** its windows, to go with it. null: hasn't any */
export function glassGeo(k) { const q = k + 'G'; if (q in geo) return geo[q]; const G = new GB(); BODY[k](new GB(), 0, 0, G); return geo[q] = G.v ? G.build() : null; }
/** fix the paint of a copy */
export const tint = (g, c) => { const k = typeof c === 'string' ? col(c) : c, q = g.attributes.aCol.array, x = g.attributes.aX.array; for (let i = 0; i < x.length / 2; i++) if (x[i * 2] > .5) { q[i * 4] *= k[0]; q[i * 4 + 1] *= k[1]; q[i * 4 + 2] *= k[2]; x[i * 2] = 0; } return g; };
const parts = {};
const partsOf = k => {
  if (parts[k]) return parts[k]; const q = SPEC[k], o = {}, B = (f, c) => { const g = new GB(); f(g); return g.build(); }; o.body = B(g => BODY[k](g, 1, 0)); if (q.R) o.wheel = B(g => wheelAt(g, 0, 0, 0, q.R, q.R * .66));
  if (q.door) { const [, a, b] = q.door, S = k === 'bus' ? SH.cab : SH[k], y = DOORY[k] || DOORY.sedan, x = q.w / 2, own = k === 'truck' ? col('#f2b817') : k === 'police' ? col('#e8ecf0') : W1; o.door = B(g => { S.side(g, 1, b + .008, a - .008, ...y, .016, own, 0, own === W1 ? P : [0, 0], 14, 7); g.cube(S.x(b + .17, y[1] - .1) + .02, y[1] - .1, b + .17, .024, .028, .15, col(CHR), 0, MET); if (k === 'police') { S.side(g, 1, b + .01, a - .01, .6, .74, .022, col(FLEET.police.band), .25); S.side(g, 1, b + .01, a - .01, .755, .775, .022, col(FLEET.police.thin), .4); } if (k === 'taxi' && FLEET.taxi.line) S.side(g, 1, b + .01, Math.min(.72, a - .01), .66, .72, .022, col(FLEET.taxi.line)); const ix = Math.min(...[a - .05, b + .05].flatMap(z => [S.x(z, y[0] + .03), S.x(z, y[1] - .03)])) - .035, L = a - b, H = y[1] - y[0]; g.cube(ix, (y[0] + y[1]) / 2, (a + b) / 2, .035, H - .05, L - .08, col('#2a2d35'), 0, DULL);
    // the side you only see when it is open: an arm rest, a pull, a pocket and a line of light
    g.cube(ix - .045, y[0] + H * .66, (a + b) / 2 - L * .06, .07, .05, L * .5, col('#16181d'), 0, DULL); g.cube(ix - .03, y[1] - .1, a - L * .28, .02, .03, .13, col(CHR), 0, MET); g.cube(ix - .035, y[0] + H * .2, (a + b) / 2, .05, H * .2, L * .62, col('#1b1d23'), 0, DULL); g.cube(ix - .021, y[0] + H * .5, (a + b) / 2, .008, .014, L * .78, col('#14dcff'), 1.3); g.cube(ix - .02, y[0] + .05, b + .12, .008, .04, .1, col('#ff3a2a'), 1.1); }); o.door.translate(-x, 0, -a); o.hinge = [x, 0, a]; } o.glass = glassGeo(k);
  if (q.med === 'air') { o.rotor = B(g => { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; g.geo(new THREE.BoxGeometry(.2, .025, 4.3), M(Math.sin(a) * 2.2, 0, Math.cos(a) * 2.2, 0, a, .05), col('#23262c')); g.geo(new THREE.BoxGeometry(.2, .03, .25), M(Math.sin(a) * 4.2, 0, Math.cos(a) * 4.2, 0, a, .05), col('#ffd31c'), .5); } g.cyl(0, -.08, .1, 0, .16, .13, 10, col('#3a3f46')); }); o.tail = B(g => { for (let i = 0; i < 2; i++) g.geo(new THREE.BoxGeometry(.04, 1.5, .11), M(0, 0, 0, i * PI / 2), col('#23262c')); }); }
  return parts[k] = o;
};
let mat, flash, disc; const shine = () => mat ||= material({ COLONLY: 1, SHINE: 1 });
const lampM = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), toneMapped: false });
/** something you can get into: root sits on the ground, body leans */
export class Machine {
  constructor(scene, k, color = '#c9ccd0') {
    const q = this.q = SPEC[k], o = partsOf(k); Object.assign(this, { k, color, x: 0, y: 0, z: 0, h: 0, va: 0, v: 0, vy: 0, steer: 0, gas: 0, lean: 0, pitch: 0, spin: 0, dr: 0, open: 0, rpm: 0, hp: q.hp, w: q.w, l: q.l, wob: 0, t: Math.random() * 9 }); this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body); this.scene = scene; this.own = [];
    const paintIt = g => { const c = tint(g.clone(), color); this.own.push(c); return c; }, add = (g, p) => { const m = new THREE.Mesh(g, shine()); p.add(m); return m; }; { const b = add(paintIt(o.body), this.body); if (q.med === 'road') cast(b); if (o.glass) { const w = new THREE.Mesh(o.glass, carGlass()); w.renderOrder = 5; w.layers.set(1); this.body.add(w); this.pane = w; } } if (o.door) { this.door = new THREE.Group(); this.door.position.set(...o.hinge); add(paintIt(o.door), this.door); this.body.add(this.door); }
    this.wheels = []; if (o.wheel) for (const z of q.ax) for (const s of [-1, 1]) { const a = new THREE.Group(), m = add(o.wheel, a); a.position.set(s * (q.w / 2 - q.R * .34), q.R, z); this.root.add(a); this.wheels.push([a, m, z > 0]); }
    if (o.rotor) { this.rotor = add(o.rotor, this.body); this.rotor.position.set(0, 2.84, -.1); this.tail = add(o.tail, this.body); this.tail.position.set(.14, 1.98, -5.2); disc ||= new THREE.MeshBasicMaterial({ color: '#a8c0d8', transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }); this.disc = new THREE.Mesh(new THREE.RingGeometry(.4, 4.3, 40).rotateX(-PI / 2), disc); this.disc.position.set(0, 2.87, -.1); this.disc.layers.set(1); this.disc.renderOrder = 6; this.body.add(this.disc); }
    if (['police', 'patrol', 'pheli'].includes(k)) { flash ||= [lampM([4, .15, .2]), lampM([.15, .4, 4])]; const [y, z, x] = { police: [1.6, -.4, .28], patrol: [2.56, -.1, .28], pheli: [.62, 1.0, .5] }[k]; this.fl = [-1, 1].map((s, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.42, .1, .2), flash[i]); m.position.set(s * x, y, z); m.visible = false; this.body.add(m); return m; }); }
    scene.add(this.root); this.root.visible = true;
  }
  /** another coat of paint: a color, or the way from one to another (k 0 to 1) */
  paint(c, from, k = 1) { const a = col(c), f = from ? col(from) : a, C = a.map((v, i) => f[i] + (v - f[i]) * k), P = partsOf(this.k); [P.body, P.door].forEach((src, i) => { const g = this.own[i]; if (!g || !src) return; const o = src.attributes.aCol.array, x = src.attributes.aX.array, q = g.attributes.aCol.array; for (let j = 0; j < x.length / 2; j++) if (x[j * 2] > .5) for (let e = 0; e < 3; e++) q[j * 4 + e] = o[j * 4 + e] * C[e]; g.attributes.aCol.needsUpdate = true; }); this.color = c; }
  /** light under the sills, and what it does to the road. c: a color, or nothing to take it off */
  under(c) {
    if (this.glow) { this.root.remove(this.glow); this.glow = null; } if (!c) return; const q = this.q, k = new THREE.Color(c), G = this.glow = new THREE.Group(), tube = new THREE.MeshBasicMaterial({ color: k.clone().multiplyScalar(3.2), toneMapped: false }); for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, q.l * .5), tube); t.position.set(s * (q.w / 2 - .1), q.R ? q.R * .62 : .2, 0); G.add(t); } for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(q.w * .6, .03, .03), tube); t.position.set(0, q.R ? q.R * .62 : .2, s * (q.l / 2 - .22)); G.add(t); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(q.w + 2.6, q.l + 2.2).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { c: { value: k }, s: { value: new THREE.Vector4(q.w / 2, q.l / 2, (q.w + 2.6) / 2, (q.l + 2.2) / 2) } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform vec4 s;varying vec2 v;void main(){vec2 p=abs(v)*s.zw,d=max(p-s.xy+.25,vec2(0.));float a=1.-smoothstep(0.,1.25,length(d));gl_FragColor=vec4(c*a*a*.95,1.);}' })); m.position.y = .03; m.layers.set(1); m.renderOrder = 4; G.add(m); this.root.add(G);
  }
  /** where a seat is in the world */
  seat(i = 0) { const s = this.q.s[Math.min(i, this.q.s.length - 1)], c = Math.cos(this.h), n = Math.sin(this.h); return [this.x + s[0] * c + s[2] * n, this.y + s[1], this.z - s[0] * n + s[2] * c]; }
  /** beside it: out m from the side, on the driver's side (1) or the other (-1), at the driver's door unless z says so */
  side(s = 1, out = .75, z = this.q.s[0][2]) { const x = s * (this.w / 2 + out), c = Math.cos(this.h), n = Math.sin(this.h); return [this.x + x * c + z * n, this.z - x * n + z * c]; }
  put(x, z, h, y = this.y) { Object.assign(this, { x, z, h, va: h, y, v: 0, vy: 0 }); this.pose(0); return this; }
  pose(dt, on) {
    const q = this.q; this.t += dt; this.spin += this.v * dt / (q.R || 1); this.root.position.set(this.x, this.y, this.z); this.root.rotation.set(-(this.slope || 0), this.h, 0, 'YXZ'); this.wob = damp(this.wob, 0, 3.4, dt); settle(this, dt); const jp = this.jp || 0, jr = this.jr || 0;
    if (q.med === 'water') { const t = this.t; this.body.position.y = Math.sin(t * 1.3) * .05 * (1 + q.l * .02) - .05 + Math.min(.16, Math.abs(this.v) * .008); this.body.rotation.set(-this.pitch + jp * 1.2 + Math.sin(t * .9) * .012, 0, this.lean + jr * 1.3 + Math.sin(t * 1.1 + 1) * .02 + Math.sin(t * 13) * this.wob * .05); }
    else if (q.med === 'air') { const a = this.air ? 1 : 0; this.body.rotation.set(this.pitch + jp + Math.sin(this.t * 1.7) * .008 * a, 0, this.lean + jr + Math.sin(this.t * 1.3) * .01 * a + Math.sin(this.t * 17) * this.wob * .06); this.rpm = damp(this.rpm, on || this.hold ? 1 : 0, on ? 1.1 : .5, dt); this.rotor.rotation.y += this.rpm * 31 * dt; this.tail.rotation.x += this.rpm * 44 * dt; this.disc.visible = this.rpm > .45; this.disc.material.opacity = .11; }
    else this.body.rotation.set(this.pitch + jp, 0, this.lean + jr + Math.sin(this.t * 15) * this.wob * .015);
    for (const [a, m, f] of this.wheels) { if (f) a.rotation.y = this.steer * .5; m.rotation.x = this.spin; } if (this.door) { this.dr = damp(this.dr, this.open, 9, dt); this.door.rotation.y = -this.dr * 1.08; } if (this.fl) { const f = Math.sin(performance.now() / 1000 * 13) > 0; this.fl[0].visible = this.siren && f; this.fl[1].visible = this.siren && !f; }
  }
  off() { this.scene.remove(this.root); for (const g of this.own) g.dispose(); this.gone = 1; }
}

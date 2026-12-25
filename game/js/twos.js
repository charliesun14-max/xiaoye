// Places made for two: tables with candles on the river walk, and a blanket spread out where there's a view. One table and one side of the blanket are always free.
import { rng, col } from './core.js';
import { PROM, SINKS, PIERS, HILL, solidsNear, solids, heightAt, kerbAt } from './plan.js';
import { DESIGN } from './rooms.js';
import { SHINY, WOOD, STEEL } from './kit.js';
import { LIFE } from './life.js';
import { CITY } from './where.js';
import { yardAt } from './yardtext.js';

const PI = Math.PI, WARM = '#ffc27a', C = { taipei: ['#ff8a4a', '#2fe0c8'], seoul: ['#ff7aa0', '#8ab4ff'], shanghai: ['#ffb45a', '#ff5a4a'] }[CITY];
const candle = (k, x, y, z) => { k.c(x, y, z, .034, .075, '#d8a860', .5, 12, .04); k.c(x, y + .012, z, .024, .04, '#f4ead4', .7, 10); k.s(x, y + .072, z, .013, '#ffc860', 6, 1.9, 6); };
const glass = (k, x, y, z, c) => { k.c(x, y, z, .03, .005, '#c8d0d6', 0, 12); k.c(x, y + .005, z, .0045, .075, '#c8d0d6', 0, 6); k.c(x, y + .08, z, .018, .055, c, .06, 12, .032, SHINY); };
/** a small round table with a cloth to the ground. n: how many are already sitting at it */
const forTwo = (k, x, z, n) => {
  const { r } = k; k.c(x, .02, z, .4, .7, '#e8e2d6', .03, 26, .37); k.c(x, .72, z, .43, .018, '#f4efe4', .05, 28); k.c(x, .7, z, .435, .02, '#f4efe4', .05, 28); candle(k, x, .738, z);
  for (const s of [-1, 1]) { k.c(x + s * .24, .738, z, .1, .008, '#fbf8f2', .04, 20, .115, SHINY); k.b(x + s * .24, .738, z - .15, .16, .006, .012, '#c8ccd0', 0, STEEL); k.b(x + s * .24, .738, z + .15, .16, .006, .012, '#c8ccd0', 0, STEEL); glass(k, x + s * .1, .738, z - s * .2, '#7a1a2a'); k.chair(x + s * .74, z, -s * PI / 2, '#3a2a20', '#7a2a2c'); if (n) { k.c(x + s * .24, .748, z, .06, .02, r.pick(['#c9762a', '#8a4a2a', '#d8c08a']), .03, 10, .04); k.folk(x + s * .74, z, -s * PI / 2, s > 0 ? 'eat' : 'sit', { free: 1, seat: .46, long: s > 0 }); } }
  k.c(x - .06, .738, z + .2, .022, .11, '#8ab0b8', .05, 10, .016, SHINY); for (let i = 0; i < 3; i++) k.s(x - .06 + (i - 1) * .025, .88 + (i % 2) * .02, z + .2, .024, r.pick(['#e8445a', '#f0d0d8', '#f0b84a']), .15, .8, 7);
};
Object.assign(DESIGN, {
  /** supper by the water: two tables, a waiter, and bulbs on wires overhead */
  xtwo(k) {
    const { w, D } = k, zb = -D + .3; k.lamps(1, 1, 1.25, WARM, '#3a3230', 'none', .14); k.wc = '#4a4440'; k.doors.push({ x: w / 2, z: 0, yaw: 0, hw: 0, L: w });
    k.b(w / 2, .006, -D / 2 - .1, w - .5, .014, D - .5, '#5a1f24'); k.b(w / 2, .02, -D / 2 - .1, w - .8, .005, D - .8, '#6e2a2c'); const P = [[.25, -.35], [w - .25, -.35], [.25, zb], [w - .25, zb]];
    for (const [x, z] of P) { k.c(x, 0, z, .17, .34, '#4a3428', 0, 16, .2); k.c(x, .335, z, .185, .01, '#1d1612', 0, 14); k.c(x, .28, z, .203, .014, C[0], 2.4, 16); k.leaves(x, .34, z, .55, 8); k.c(x, .3, z, .028, 2.5, '#2a2420', 0, 8); k.s(x, 2.82, z, .05, '#2a2420', 0, 1, 8); }
    const wire = (a, b, sag, n) => { let p = null; for (let i = 0; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, 2.78 - Math.sin(t * PI) * sag, a[1] + (b[1] - a[1]) * t]; if (p) k.limb(p, q, .006, .006, col('#1c1a18'), 0, undefined, 3); if (i % 2) { k.limb(q, [q[0], q[1] - .06, q[2]], .005, .005, col('#1c1a18'), 0, undefined, 3); k.s(q[0], q[1] - .09, q[2], .036, i % 4 === 1 ? '#ffdca0' : '#ffc27a', 5.5, 1.15, 7); } p = q; } };
    wire(P[0], P[3], .5, 14); wire(P[1], P[2], .5, 14); wire(P[0], P[1], .3, 12); wire(P[2], P[3], .3, 12);
    const Z = -1.35; forTwo(k, w * .24, Z, 0); forTwo(k, w * .74, Z - .05, 2); k.R.two = [[w * .24 - .74, Z, PI / 2], [w * .24 + .74, Z, -PI / 2], .46, [w * .24, -.15]];
    const x = w * .5; k.b(x, 0, zb - .02, 1.3, .92, .42, '#3a2620', 0, WOOD); k.b(x, .92, zb - .02, 1.38, .035, .48, '#5a3a28', 0, SHINY); k.b(x, .05, zb + .195, 1.26, .02, .01, C[0], 2.8); k.b(x, .86, zb + .195, 1.26, .02, .01, C[1], 2.4); for (let i = 0; i < 4; i++) k.bottle(x - .5 + i * .13, .955, zb - .1, ['#2a4a30', '#5a1a22', '#2a4a30', '#c8b060'][i]); for (let i = 0; i < 3; i++) glass(k, x + .15 + i * .11, .955, zb - .08, '#c8d8dc'); k.cup(x + .52, .955, zb, '#fff', .04, .06); k.pic('menu', x, .2, zb + .2, .8, .55, .25);
    k.keeper(x - .95, zb + .35, .25, { shirt: '#e8e4dc', sleeve: 1, vest: '#1a1c20', pants: '#17181c', hair: '#17141a' }); k.act(x + .1, -.1, 'main', undefined, { r: 1.5 });
  },
  /** a blanket, a lantern and a basket, and nobody on it yet */
  xrug(k) {
    const { w, D, r } = k, x = w / 2, z = -D / 2 - .1, c = r.pick([['#a8342e', '#ecdcc0'], ['#2e5a7a', '#e6e4d6'], ['#4a6a3a', '#ece2c4']]); k.lamps(1, 1, 1, WARM, '#363a48', 'none', .14); k.wc = '#3a4438'; k.doors.push({ x: w / 2, z: 0, yaw: 0, hw: 0, L: w });
    k.b(x, .008, z, 2.1, .02, 1.7, c[0]); for (let i = 0; i < 6; i++) if (i % 2) k.b(x - 1.05 + (i + .5) * .35, .022, z, .33, .0105, 1.64, c[1]); for (let i = 0; i < 5; i++) if (i % 2) k.b(x, .022, z - .85 + (i + .5) * .34, 2.04, .0155, .17, c[1]); for (const s of [-1, 1]) k.b(x, .02, z + s * .83, 2.1, .02, .04, c[1]);
    const b = [x + .02, z - .52]; k.b(b[0], .038, b[1], .5, .22, .32, '#a8743c', 0, WOOD); k.b(b[0], .258, b[1], .52, .02, .34, '#c08a4a', 0, WOOD); for (const s of [-1, 1]) k.limb([b[0] + s * .22, .27, b[1]], [b[0] + s * .1, .43, b[1]], .012, .012, col('#a8743c'), 0, undefined, 5); k.limb([b[0] - .1, .43, b[1]], [b[0] + .1, .43, b[1]], .012, .012, col('#a8743c'), 0, undefined, 5); k.b(b[0] + .05, .278, b[1] + .1, .3, .006, .24, '#f0ece0');
    k.c(x, .038, z + .32, .07, .018, '#2a2c32', 0, 14); k.c(x, .056, z + .32, .055, .15, '#ffd9a0', 2.2, 14); k.c(x, .206, z + .32, .07, .03, '#2a2c32', 0, 14, .03);
    for (const s of [-1, 1]) { k.c(x + s * .2, .038, z + .05, .09, .012, '#f4efe2', 0, 16, .105, SHINY); for (let i = 0; i < 3; i++) k.s(x + s * .2 + (i - 1) * .045, .062, z + .05 + (i % 2) * .03, .026, ['#e8d8b0', '#c98a4a', '#d8553a'][i], .04, .75, 7); k.c(x + s * .1, .038, z + .2, .03, .085, '#e8e4da', 0, 12, .036); }
    k.R.two = [[x - .56, z + .02, .12], [x + .56, z + .02, -.12], .045, [x, .1]]; k.act(x, -.1, 'main', undefined, { r: 1.4 });
  },
});
LIFE.xtwo = { n: 'Waiter', hi: ['Good evening. The table on the end\'s free, if you\'re two.', 'We only have two tables. The river does the rest.', 'People come here to propose, or to say sorry. I can always tell which. It\'s the shoes.', 'I light the candles eleven times a night. It\'s the wind. I\'ve stopped minding.'], do: 'Eat something at the bar', p: 320, say: ['You eat standing up. Behind you, two people have stopped talking, and it isn\'t a bad silence.', 'He puts a small plate next to yours that you didn\'t order. "It\'s a good night," he says. "Take it."'], fx: 'full' };
LIFE.xrug = { n: '', hi: [], do: 'Take something from the basket', p: 0, say: ['There\'s a note pinned to the lid: "Help yourselves. Fold it up when you go."', 'It\'s still warm. Somebody\'s been looking after this place, and you never see who.'], fx: 'full' };

/** where they go. Before the benches are put out, so that the benches go round them */
export function buildTwos({ street }) {
  const r = rng(6121), x0 = PROM.x0, z0 = PROM.z0 + 14, z1 = PROM.z1 - 14, out = [], hit = (s, x, z, a, b) => x + a > s.x0 && x - a < s.x1 && z + b > s.z0 && z - b < s.z1;
  const free = (x, z, a, b) => { for (let u = -1; u <= 1; u += .5) for (let v = -1; v <= 1; v += .5) if (yardAt(x + u * a, z + v * b, .6)) return false; return !SINKS.some(s => hit(s, x, z, a + 1.5, b + 1.8)) && !PIERS.some(p => p.x1 === x0 && z + b + 2.5 > p.z0 && z - b - 2.5 < p.z1) && !street.list.some(R => x + a + .6 > R.rect[0] && x - a - .6 < R.rect[2] && z + b + .6 > R.rect[1] && z - b - .6 < R.rect[3]) && !solids.some(s => hit(s, x, z, a + .3, b + .3)); };
  const near = (want, x, a, b, step = 2) => { for (let d = 0; d < 90; d += step) for (const s of [1, -1]) { const z = want + d * s; if (z > z0 && z < z1 && free(x, z, a, b) && !out.some(o => Math.abs(o[1] - z) < 26 && Math.abs(o[0] - x) < 10)) return z; } return null; };
  for (const t of [.3, .68]) { const x = x0 + 5.4, z = near(z0 + (z1 - z0) * t, x, 2.3, 3.3); if (z === null) continue; out.push([x, z]); street.add('xtwo', x, z, -PI / 2, 6.4, 4.2, { gap: .5 }); }
  // the blankets: up on the hill, on the grass at the foot of it, or by the river
  const flat = (x, z, m) => { const y = heightAt(x, z); let hi = 0; for (let i = 0; i < 8; i++) hi = Math.max(hi, Math.abs(heightAt(x + Math.cos(i * .785) * m, z + Math.sin(i * .785) * m) - y)); return hi; };
  const rug = (x, z, yaw, fy) => { out.push([x, z]); street.add('xrug', x, z, yaw, 2.7, 2.3, { gap: .5, ...(fy === undefined ? {} : { fy }) }); };
  if (HILL.rect) { const [X0, Z0, X1, Z1] = HILL.rect; let n = 0; for (let i = 0; i < 900 && n < 3; i++) { const x = X0 + 6 + r() * (X1 - X0 - 12), z = Z0 + 6 + r() * (Z1 - Z0 - 12); if (heightAt(x, z) > .2 || flat(x, z, 2) > .06 || !free(x, z, 1.8, 1.8) || out.some(o => Math.hypot(o[0] - x, o[1] - z) < 30)) continue; const a = Math.atan2(x - HILL.x, z - HILL.z); rug(x, z, Math.round(a / (PI / 2)) * PI / 2); n++; } }
  else if (!HILL.none) { let b = null, bs = 1e9; for (let a = 0; a < 6.28; a += .2) for (let d = 2.4; d < 9; d += .6) { const x = HILL.x + Math.cos(a) * d, z = HILL.z + Math.sin(a) * d, f = flat(x, z, 1.7), s = f * 40 + Math.abs(x - HILL.x + 5) * .15; if (s < bs && !solidsNear(x, z, 3).some(q => hit(q, x, z, 1.7, 1.7)) && !street.list.some(R => x + 2 > R.rect[0] && x - 2 < R.rect[2] && z + 2 > R.rect[1] && z - 2 < R.rect[3])) { bs = s; b = [x, z, f]; } } if (b && b[2] < .3) rug(b[0], b[1], -PI / 2, heightAt(b[0], b[1]) + kerbAt(b[0], b[1]) + .02); }
  if (!out.some(o => street.list.some(R => R.key === 'xrug' && Math.hypot(R.cx - o[0], R.cz - o[1]) < 1))) for (const t of [.45, .85]) { const x = x0 + 11, z = near(z0 + (z1 - z0) * t, x, 1.6, 1.8); if (z !== null) rug(x, z, -PI / 2); }
  return out;
}

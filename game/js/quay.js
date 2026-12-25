// Life on the quay beside the ship: stalls, lights strung over the way to the terminal, people with suitcases, and a rank of taxis for whoever has just landed.
import { col, lerp } from './core.js';
import { solid } from './plan.js';
import { lm } from './city.js';
import { DESIGN } from './rooms.js';
import { SHINY, WOOD } from './kit.js';
import { LIFE } from './life.js';
import { FLEET } from './fleet.js';
import { K } from './hull.js';

const PI = Math.PI, W = -PI / 2, E = PI / 2, ZP = [-282, -298, -314, -330, -346, -362], XA = -364.5, XB = -353.5;
const ground = (k, am = '#4a4650', c = '#ffd2a0', l = 1.7) => { k.lamps(1, 1, l, c, am, 'none', .14); k.wc = '#4a4a58'; k.doors.push({ x: k.w / 2, z: 0, yaw: 0, hw: 0, L: k.w }); };
/** a suitcase on its wheels. q: how big */
const bag = (k, x, z, yaw, c, q = 1, up = 1) => k.at(x, 0, z, yaw, () => { const w = .42 * q, h = .62 * q, d = .24 * q; k.b(0, .06, 0, w, h, d, c, 0, SHINY); for (const o of [-.3, -.1, .1, .3]) k.b(o * w * 1.15, .1, 0, .014, h - .08, d + .014, '#1a1b22', 0, SHINY); k.b(0, .06 + h * .5, 0, w + .012, .02, d + .012, k.P.a, 1.6); for (const s of [-1, 1]) for (const e of [-1, 1]) k.s(s * w * .4, .032, e * d * .36, .032, '#15151a', 0, 1, 6); if (up) { for (const s of [-1, 1]) k.b(s * .1 * q, .06 + h, -d * .3, .014, .34, .014, '#b8bec8', 0, SHINY); k.b(0, .4 + h, -d * .3, .24 * q, .03, .03, '#1a1b22'); } else k.b(0, .06 + h, 0, .16, .03, .04, '#1a1b22'); });
const BAGS = ['#c8352c', '#2a62a8', '#e0a83a', '#1f7a6a', '#8a8f9c', '#7a3a8a', '#23262e', '#e07aa0'];

Object.assign(DESIGN, {
  // a coach party: rows of people, and a woman with a flag who has counted them twice
  xtour(k) {
    const { w, D, r } = k; ground(k, '#4a4650', '#ffdcb0', 2); const hat = r.pick(['#e8c23a', '#ff5a5a', '#46b8e0']); for (let i = 0; i < 7; i++) { const x = .55 + (i % 4) * (w - 1.1) / 3 + (i > 3 ? .5 : 0), z = -D + .6 + (i > 3 ? 1.05 : 0) + (r() - .5) * .2; if (x > w - .3) continue; k.folk(x, z, (r() - .5) * .5, r.pick(['stand', 'stand', 'phone']), { free: 1, cap: r() < .75 ? hat : undefined, k: i === 2 ? .72 : undefined }); if (r() < .8) bag(k, x + .38, z - .08, (r() - .5) * .6, r.pick(BAGS), .8 + r() * .3); }
    const x = w * .5, z = -.75; k.keeper(x, z, PI, { shirt: '#c8352c', pants: '#1a1b20', cap: hat, long: 1 }); k.limb([x + .32, .75, z - .1], [x + .36, 2.5, z - .14], .012, .009, col('#d8dce4')); k.quad([x + .36, 2.08, z - .14], [x + .92, 2.12, z - .1], [x + .92, 2.46, z - .1], [x + .36, 2.48, z - .14], undefined, col(hat), .5); k.quad([x + .92, 2.12, z - .1], [x + .36, 2.08, z - .14], [x + .36, 2.48, z - .14], [x + .92, 2.46, z - .1], undefined, col(hat), .5); k.act(x, -.12, 'main', undefined, { r: 1.4 });
  },
  // everything they own, and somewhere to sit on it
  xfam(k) {
    const { w, D, r } = k; ground(k); bag(k, w * .22, -D + .5, .1, BAGS[6], 1.25, 0); bag(k, w * .22, -D + 1.0, -.1, BAGS[1], 1.15); k.at(w * .5, 0, -D + .55, 0, () => { k.b(0, .02, 0, .9, .44, .42, '#8a6a3a', 0, WOOD); k.b(0, .46, 0, .94, .03, .46, '#5a3f24', 0, WOOD); for (const s of [-1, 1]) k.b(s * .3, .0, 0, .05, .5, .44, '#c9a25a', 0, SHINY); }); k.folk(w * .5 - .2, -D + .62, 0, 'sit', { free: 1, seat: .5, long: true }); k.folk(w * .5 + .26, -D + .62, .2, 'phone', { free: 1, k: .62 }); bag(k, w * .8, -D + .5, .5, BAGS[0], 1.05); k.b(w * .8, .02, -D + 1.05, .4, .32, .3, '#e8e2d4'); k.c(w * .8, .34, -D + 1.05, .13, .14, '#f4f0e6', .1, 14, .15); // the rice cooker
    k.keeper(w * .72, -.95, -.2, { shirt: '#5a6a7a', pants: '#2a2c33', hair: '#17141a' }); k.act(w * .6, -.15, 'main', undefined, { r: 1.3 });
  },
  // two people, one ticket
  xbye(k) { const { w, D } = k; ground(k, '#40404e', '#c8d4ff', 1.5); k.keeper(w / 2 - .22, -D * .5, E - .1, { shirt: '#2a3a5a', pants: '#1a1b20', hair: '#17141a' }); k.folk(w / 2 + .24, -D * .5, W + .1, 'stand', { free: 1, top: '#c9b48a', long: true }); bag(k, w / 2 + .75, -D * .5 - .15, .4, BAGS[3], 1.05); k.act(w / 2, -.12, 'main', undefined, { r: 1.2 }); },
  // a brass trolley with far too much on it
  xport(k) {
    const { w, D, r } = k; ground(k, '#4a4438', '#ffce98', 1.8); const x = w * .58, z = -D * .55; k.b(x, .16, z, 1.5, .05, .78, '#7a1f2a'); k.b(x, .14, z, 1.54, .04, .82, '#d8a83a', .1, SHINY); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.s(x + a * .62, .08, z + b * .32, .08, '#15151a', 0, 1, 8); k.c(x + a * .72, .18, z + b * .36, .018, 1.55, '#d8a83a', .12, 8, .018, SHINY); } for (const b of [-1, 1]) { k.b(x, 1.72, z + b * .36, 1.46, .035, .035, '#d8a83a', .12, SHINY); k.b(x, .19, z + b * .4, 1.46, .02, .014, k.P.a, 2.8); } for (const a of [-1, 1]) k.b(x + a * .72, 1.72, z, .035, .035, .72, '#d8a83a', .12, SHINY);
    let y = .21; for (let j = 0; j < 3; j++) { const h = .34 - j * .03; for (let i = 0; i < (j < 2 ? 2 : 1); i++) { const c = r.pick(BAGS), X = x - .34 + i * .68 + (j === 2 ? .3 : 0); k.b(X, y, z + (r() - .5) * .08, .62, h - .02, .56, c, 0, SHINY); k.b(X, y + h * .42, z + .3, .16, .03, .03, '#1a1b22'); k.b(X, y + .02, z, .63, .016, .57, '#1a1b22'); } y += h; } k.sol(x, z, .8, .45, 1.6); k.keeper(x - 1.05, z, E, { shirt: '#7a1f2a', pants: '#1a1b20', cap: '#7a1f2a', hair: '#c8c4bc' }); k.act(x - .9, -.15, 'main', undefined, { r: 1.4 });
  },
  // the same ship forty times over
  xship(k) {
    const { w, D, r } = k; ground(k, '#40384a', '#ffd0e0', 1.9); const z = -D * .52; k.b(w / 2, 0, z, w - .5, .82, .7, '#1c2a4a', 0, SHINY); k.b(w / 2, .82, z, w - .4, .05, .8, '#e9edf2', 0, SHINY); k.b(w / 2, .74, z + .36, w - .48, .03, .02, k.P.a, 3.2); k.b(w / 2, .1, z + .36, w - .48, .03, .02, k.P.b, 3.2); k.sign('萬燈號 紀念品|#1c2a4a|#bfe4ff', w / 2, .28, z + .362, w - .9, .4, 1);
    const ship = (x, y, zz, s) => { k.b(x, y, zz, .3 * s, .05 * s, .07 * s, '#f2f4f8', .1); k.b(x, y + .05 * s, zz, .26 * s, .035 * s, .06 * s, '#ffe9c0', 1); k.b(x + .01, y + .085 * s, zz, .2 * s, .03 * s, .05 * s, '#f2f4f8', .1); k.b(x, y + .006, zz, .305 * s, .012 * s, .074 * s, '#2f8aff', 2.2); }; for (let i = 0; i < 5; i++) { ship(w / 2 - .9 + i * .45, .87, z + .2, 1); if (i % 2) k.c(w / 2 - .9 + i * .45, .87, z - .12, .07, .24, '#9ad0e8', .25, 12, .07, SHINY); else ship(w / 2 - .9 + i * .45, .87, z - .14, 1.25); }
    for (const s of [-1, 1]) k.c(w / 2 + s * (w / 2 - .22), 0, z - .3, .022, 2.35, '#8f979a', 0, 6); k.b(w / 2, 2.33, z - .3, w - .3, .03, .03, '#8f979a'); for (let i = 0; i < 7; i++) { const x = w / 2 - 1.05 + i * .35, c = ['#ff5a3a', '#ffc24a', '#ff7ac0', '#7ad8ff'][i % 4]; k.c(x, 2.18, z - .3, .003, .15, '#333', 0, 3); k.s(x, 2.06 - (i % 2) * .08, z - .3, .12, c, 1.5, .85, 10); }
    for (const s of [-1, 1]) { const x = w / 2 + s * 1.08, c = col(s < 0 ? '#2f6fae' : '#c8352c'); k.quad([x - .24, 1.25, z - .34], [x + .24, 1.25, z - .34], [x + .24, 1.88, z - .34], [x - .24, 1.88, z - .34], undefined, c, .14); k.quad([x - .24, 1.38, z - .334], [x + .24, 1.38, z - .334], [x + .24, 1.45, z - .334], [x - .24, 1.45, z - .334], undefined, col('#f2f4f8'), .3); } k.keeper(w / 2 + .2, z - .72, 0, { apron: '#1c2a4a', shirt: '#e8e4da', perm: 1, hair: '#8d8784' }); k.act(w / 2, -.12, 'main', undefined, { r: 1.5 }); k.folk(w - .3, -.25, PI + .5, 'phone', { free: 1 });
  },
});
const X = (n, hi, d, p, say, more = {}) => ({ n, hi, do: d, p, say, ...more });
Object.assign(LIFE, {
  xtour: X('Tour guide Miss Ho', ['Thirty-one people, thirty-one passports. I count them every ten minutes. At night I dream about counting them.', 'They get two hours in this city, and they all want the same photo.', 'If you see a man in a green hat, please send him back to me.'], 'Help her count heads', 0, ['You both count. You get thirty-one and she gets thirty. You do it again, and this time you leave out the driver.'], { fx: 'calm' }),
  xfam: X('Mr. Kwan', ['We sold the shop to pay for this. My wife calls it a holiday. I think we\'re moving.', 'My son keeps asking if the ship can sink. I told him to ask his mother.', 'Everybody else brought clothes. We brought the rice cooker.'], 'Carry one of the suitcases for them', 0, ['It\'s a lot heavier than it looks. "Photo albums," he says. "She wouldn\'t leave them."'], { fx: 'luck' }),
  xbye: X('Wen-Hao', ['She has a ticket for tonight and I don\'t. That\'s all there is to it.', 'We said no crying on the quay. We\'re not doing very well.', 'It\'s only two nights away. People keep telling me that.'], 'Take a photo of the two of them', 0, ['They stand very close, and they both blink. You take another one. They tell you it\'s perfect without looking at it.'], { fx: 'calm' }),
  xport: X('Porter Old Gan', ['The heavy ones are always the ones that say hand luggage.', 'I\'ve loaded this ship for nineteen years, and I\'ve never been past the top of the gangway.', 'A man once gave me a trunk with air holes in it. I didn\'t ask. I should have asked.'], 'Help him push', 0, ['The trolley has one bad wheel, and it wants to go in the water. The two of you talk it out of it.'], { fx: 'zip' }),
  xship: X('Auntie Bao', ['Ship in a bottle, ship on a spoon, ship on a towel. The towel is very good quality.', 'Nobody buys on the way out. They all think they\'ll remember it.', 'My husband paints the little windows. One thousand a week. He can\'t see a thing anymore.'], 'Buy a ship in a bottle', 90, ['It\'s the same ship with the same lights, and it\'s about as long as your thumb.'], { fx: 'luck' }),
});
/** what stands where: [what, x, z, facing, wide, deep, more] */
const LAY = [['xcart', -339.8, -281, W, 2.8, 2.4, { v: 1 }], ['xship', -339.8, -291, W, 3.4, 2.4], ['xcart', -339.8, -303, W, 2.8, 2.4, { v: 2 }], ['xdine', -339.8, -319.5, W, 5.2, 2.4], ['xcart', -339.8, -330.6, W, 2.8, 2.4, { v: 4 }], ['xlotto', -339.6, -341.4, W, 2.2, 1.7], ['xbusker', -340.6, -352.6, W, 5, 4.6, { v: 1 }],
  ['xfish', -374.1, -279, E, 2.2, 2.6], ['xfish', -374.1, -287, E, 3.6, 2.6], ['xbye', -372.6, -303, E, 2.6, 2.2], ['xphoto', -371.4, -320, E, 5, 4], ['xtour', -369.8, -334.5, 0, 5.2, 3.4], ['xfam', -369.9, -353.5, 0, 3.6, 2.2], ['xport', -355.2, -356.6, 0, 3.4, 2.2]];
/** once the streets and the vehicles are there */
export function peopleQuay(street, drive) {
  for (const [k, x, z, a, w, D, o] of LAY) street.add(k, x, z, a, w, D, { fy: .14, ...o });
  const T = FLEET.c.taxi, C = (k, c, x, z, h) => { const m = drive.add(k, c, x, z, h); m.at = [x, z, h]; }; [-335, -341, -347].forEach((z, i) => C('taxi', T[i % T.length], -350.9, z, 0)); C('bus', FLEET.c.bus[0], -346.4, -387, 0); C('van', '#e9ebea', -346.8, -402, 0); C('coupe', '#c81e3a', -350.9, -326, 0);
}
/** the light that lies on the ground under them. Before the map of light is handed over */
export function lightQuay() { for (const z of ZP) { lm.spot(XA, z, 11, '#ffc890', .62); lm.spot(XB, z, 11, '#ffc890', .62); lm.spot((XA + XB) / 2, z + 8, 12, '#ff9ac8', .42); } for (let z = -400; z > -600; z -= 22) lm.spot(-358, z, 14, '#8fc8ff', .34); for (const [k, x, z, , w] of LAY) if (k !== 'xphoto') lm.spot(x, z, Math.max(6, w * 1.6), '#ffca8a', .62); }
/** posts, wires, bulbs and lanterns over the way from the arch to the terminal */
export function strings(g, r = 0) {
  const P = [[-346.9, -268, 5.9], [-336.9, -268, 5.9]], top = 5.5; for (const x of [XA, XB]) for (const z of ZP) { g.cyl(x, .14, .34, z, .19, .15, 12, col('#1c2434'), 0, K.paint); g.cyl(x, .34, top, z, .062, .05, 10, col('#2a3348'), 0, K.paint); g.ball(x, top + .12, z, .15, col('#ffe0a8'), 5, K.paint, 1, 10); for (const y of [1.2, 4.9]) g.cyl(x, y, y + .035, z, .072, .072, 10, col(y > 2 ? '#ff3aa8' : '#2fd0ff'), 3.4, K.paint); solid(x - .16, z - .16, x + .16, z + .16, 2.4); }
  const wire = (a, b, sag, lan) => { const p = t => [lerp(a[0], b[0], t), lerp(a[2], b[2], t) - Math.sin(t * PI) * sag, lerp(a[1], b[1], t)], L = Math.hypot(a[0] - b[0], a[1] - b[1]), n = Math.max(5, Math.round(L / 1.6)), m = Math.round(L / .62); for (let i = 0; i < n; i++) g.limb(p(i / n), p((i + 1) / n), .011, .011, col('#14161e'), 0, K.paint, 4); for (let i = 1; i < m; i++) { const q = p(i / m), big = lan && i % 6 === 3; if (big) { const c = col(['#ff4a2a', '#ffb03a', '#ff5aa8', '#ff7a2a'][(i + r) % 4]); g.cyl(q[0], q[1] - .17, q[1], q[2], .008, .008, 4, col('#222'), 0, K.paint); g.ball(q[0], q[1] - .36, q[2], .2, c, 1.9, K.paint, .82, 12); g.cyl(q[0], q[1] - .55, q[1] - .51, q[2], .07, .07, 8, col('#c9a25a'), .4, K.paint); g.cyl(q[0], q[1] - .21, q[1] - .17, q[2], .07, .07, 8, col('#c9a25a'), .4, K.paint); } else g.ball(q[0], q[1] - .07, q[2], .042, col('#ffe6b8'), 5.5, K.paint, 1.1, 6); } r++; };
  const A = z => [XA, z, top], B = z => [XB, z, top]; ZP.forEach((z, i) => { wire(A(z), B(z), .75, 1); if (i < 5) { wire(A(z), B(ZP[i + 1]), .85, 1); wire(B(z), A(ZP[i + 1]), .85, 1); wire(A(z), A(ZP[i + 1]), .8, 0); wire(B(z), B(ZP[i + 1]), .8, 0); } }); const Q = [-276, -292, -308, -324.5, -343, -358.5]; Q.forEach((z, i) => { const x = -338; g.cyl(x, .14, 3.9, z, .045, .035, 8, col('#2a3348'), 0, K.paint); g.ball(x, 3.98, z, .09, col('#ffe0a8'), 5, K.paint, 1, 8); if (i) wire([x, Q[i - 1], 3.9], [x, z, 3.9], .55, 1); }); wire(P[0], A(ZP[0]), .9, 1); wire(P[1], B(ZP[0]), .8, 1); wire(A(ZP[5]), [XA, -366.4, 5.7], .1, 0); wire(B(ZP[5]), [XB, -366.4, 5.7], .1, 0);
}

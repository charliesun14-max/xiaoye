// The lawns at the foot of the hill in Seoul: people with mats, little tents and a box of chicken, under strings of bulbs.
import { THREE, GB, rng, col } from './core.js';
import { HILL, heightAt, solid, solids } from './plan.js';
import { Lane } from './lanes.js';
import { lm } from './city.js';
import { DESIGN } from './rooms.js';
import { SHINY, WOOD } from './kit.js';
import { LIFE } from './life.js';
import { yardAt } from './yardtext.js';

const PI = Math.PI, SIT = .045, WARM = '#ffc88a';
export const lawn = (k, l = 1.05) => { k.lamps(1, 1, l, WARM, '#363a48', 'none', .14); k.wc = '#3a4438'; k.doors.push({ x: k.w / 2, z: 0, yaw: 0, hw: 0, L: k.w }); };
/** a mat with a check or stripes woven into it, and an edge */
export const mat = (k, x, z, w, d, c, c2, check) => {
  k.b(x, .006, z, w, .02, d, c); const n = Math.round(w / .34); for (let i = 0; i < n; i++) if (i % 2) k.b(x - w / 2 + (i + .5) * w / n, .02, z, w / n * .94, .0105, d - .06, c2);
  if (check) { const m = Math.round(d / .34); for (let i = 0; i < m; i++) if (i % 2) k.b(x, .02, z - d / 2 + (i + .5) * d / m, w - .06, .0155, d / m * .5, c2); } for (const s of [-1, 1]) { k.b(x, .02, z + s * (d / 2 - .02), w, .02, .04, c2); k.b(x + s * (w / 2 - .02), .02, z, .04, .02, d - .08, c2); }
};
export const shoes = (k, x, z, n, r) => { for (let i = 0; i < n; i++) { const c = r.pick(['#e8e4da', '#2a2c34', '#b8483a', '#3a5a8a']); for (const s of [-1, 1]) k.at(x + i * .27 + s * .05, .006, z + r() * .04, (r() - .5) * .3, () => { k.b(0, 0, 0, .08, .05, .24, c); k.b(0, 0, 0, .088, .018, .25, '#f0ece2'); }); } };
export const can = (k, x, z, c, y = .036) => { k.c(x, y, z, .033, .115, c, 0, 10); k.c(x, y + .115, z, .029, .004, '#c8ccd0', 0, 10); };
/** a small lantern to stand on a mat */
export const lamp = (k, x, z, c = '#ffd9a0') => { k.c(x, .036, z, .06, .02, '#2a2c32', 0, 12); k.c(x, .056, z, .048, .13, c, 2.4, 12); k.c(x, .186, z, .06, .025, '#2a2c32', 0, 12, .03); };
const chicken = (k, x, z) => { k.b(x, .036, z, .3, .09, .24, '#e8b93a'); k.b(x, .126, z, .26, .004, .2, '#5a3420'); for (let i = 0; i < 9; i++) k.ball(x - .09 + (i % 3) * .09, .15 + (i % 2) * .012, z - .06 + (i / 3 | 0) * .06, .036, col(i % 2 ? '#b5642a' : '#c97a34'), 0, undefined, .8, 6); k.b(x + .02, .13, z - .19, .3, .2, .01, '#e8b93a'); };
export const cooler = (k, x, z, y, c = '#2f6fb0') => k.at(x, .006, z, y, () => { k.b(0, 0, 0, .52, .3, .32, c); k.b(0, .3, 0, .54, .06, .34, '#eef0f2'); k.b(0, .36, 0, .3, .02, .03, '#c8ccd0', 0, SHINY); });

Object.assign(DESIGN, {
  /** three from the same office, and one box of chicken */
  xmat(k) {
    const { r } = k, x = k.w / 2, z = -k.D / 2 - .2, C = r.pick([['#c8433a', '#f0e8da'], ['#2f6a8a', '#e8eef0'], ['#4a7a4a', '#eee6c8']]); lawn(k); mat(k, x, z, 2.7, 2, ...C, 1); chicken(k, x, z + .05); lamp(k, x - .42, z - .12); for (const [a, b, c] of [[.34, .14, '#d8a83a'], [.42, -.16, '#3a8a5a'], [-.3, .32, '#d8a83a'], [.12, .36, '#c8ccd0']]) can(k, x + a, z + b, c);
    k.folk(x - .92, z - .1, PI / 2 - .25, 'eat', { free: 1, seat: SIT, flat: 1 }); k.folk(x + .95, z + .05, -PI / 2 + .1, 'sit', { free: 1, seat: SIT }); k.folk(x + .12, z - .78, .1, 'sit', { free: 1, seat: SIT, flat: 1 }); shoes(k, x - .75, z + 1.18, 3, r); cooler(k, x + 1.55, z - .7, .3); k.act(x, -.1, 'main', undefined, { r: 1.5 });
  },
  /** a little tent with a lamp in it. You rent them by the hour */
  xtent(k) {
    const { r } = k, x = k.w / 2, z = -k.D / 2 - .35, c = col(r.pick(['#f0a868', '#e88f86', '#e8cc80', '#b9c6cf', '#c79ad0'])), W = 1.12, H = 1.62, d = 1.05; lawn(k, .95); mat(k, x, z + .42, 2.6, 2.7, '#d8cfba', '#a88a6a');
    for (const s of [-1, 1]) { const a = [x + s * W, .04, z - d], b = [x + s * W, .04, z + d], t = [x, H, z + d], u = [x, H, z - d]; k.quad(...(s > 0 ? [b, a, u, t] : [a, b, t, u]), undefined, c, .55); k.quad(...(s > 0 ? [a, b, t, u].map(q => [q[0] - .012, q[1], q[2]]) : [b, a, u, t].map(q => [q[0] + .012, q[1], q[2]])), undefined, c, .85); for (const e of [-1, 1]) k.limb([x + s * (W + .02), .02, z + e * d], [x - s * .1, H + .14, z + e * d], .016, .013, col('#c9a678'), 0, undefined, 6); }
    k.quad([x + W, .04, z - d], [x - W, .04, z - d], [x, H, z - d], [x, H, z - d], undefined, c, .5); k.quad([x - W, .04, z - d + .012], [x + W, .04, z - d + .012], [x, H, z - d + .012], [x, H, z - d + .012], undefined, c, .85); k.limb([x, H + .02, z - d - .08], [x, H + .02, z + d + .08], .016, .016, col('#c9a678'), 0, undefined, 6);
    for (const s of [-1, 1]) for (const f of [0, 1]) { const q = [[x + s * W, .04, z + d], [x + s * (W + .16), .05, z + d + .42], [x + s * .5, H * .5, z + d + .06], [x + s * .05, H - .04, z + d]]; k.quad(...(f ? q : [q[1], q[0], q[3], q[2]]), undefined, c, .3); } // the door, folded back
    for (let i = 0; i <= 8; i++) k.ball(x, H - .05, z - d + .12 + i * (2 * d - .24) / 8, .022, col('#ffe2b0'), 5, undefined, 1, 6); k.b(x, .036, z - .5, 1.5, .1, .8, '#6a5a7a'); k.b(x - .4, .13, z - .75, .42, .11, .26, '#e8dccb'); k.b(x + .42, .13, z - .7, .4, .11, .26, '#c86a5a'); lamp(k, x, z + .1);
    k.folk(x - .36, z + 1.02, .12, 'sit', { free: 1, seat: SIT, flat: 1, long: true }); k.folk(x + .36, z + 1.0, -.15, r() < .5 ? 'type' : 'sit', { free: 1, seat: SIT }); can(k, x + .8, z + 1.5, '#d86a7a'); can(k, x - .82, z + 1.42, '#6ab0d8'); k.act(x, -.1, 'main', undefined, { r: 1.5 });
  },
  /** a family, a gas ring and a pot of noodles */
  xramyeon(k) {
    const { r } = k, x = k.w / 2, z = -k.D / 2 - .2; lawn(k); mat(k, x, z, 2.9, 2.1, '#b8c0c8', '#8a949e'); k.b(x, .036, z + .02, .72, .24, .5, '#8a5f38', 0, WOOD); k.b(x, .276, z + .02, .76, .025, .54, '#a4754a', 0, WOOD); k.b(x, .301, z + .02, .3, .07, .24, '#30343a', 0, SHINY); k.c(x, .371, z + .02, .1, .012, '#4a90ff', 2.6, 14); k.c(x, .386, z + .02, .115, .1, '#d8b04a', 0, 16, .125, 1); k.c(x, .482, z + .02, .112, .006, '#c8502a', .15, 16); for (const s of [-1, 1]) k.b(x + s * .15, .45, z + .02, .05, .012, .05, '#d8b04a', 0, SHINY); for (const s of [-1, 1]) { k.c(x + s * .28, .301, z + .16, .06, .04, '#e8e4da', 0, 12, .075); k.b(x + s * .28 + .1, .301, z + .1, .008, .008, .2, '#b8bcc2', 0, SHINY); }
    k.folk(x - .92, z - .05, PI / 2, 'eat', { free: 1, seat: SIT }); k.folk(x + .1, z - .72, 0, 'sit', { free: 1, seat: SIT, k: .62 }); k.folk(x + .96, z - .02, -PI / 2 + .15, 'sit', { free: 1, seat: SIT, flat: 1, hair: '#b8b4b0', long: true }); lamp(k, x - .5, z + .72, '#fff0d2'); cooler(k, x - 1.68, z - .55, -.2, '#c85a4a'); shoes(k, x + .3, z + 1.22, 3, r); k.act(x, -.1, 'main', undefined, { r: 1.5 });
  },
});
const X = (n, hi, what, p, say, o) => ({ n, hi, do: what, p, say, ...o });
Object.assign(LIFE, {
  xmat: X('Three from the office', ['Sit down, there\'s plenty. He ordered for six and we\'re three.', 'We don\'t talk about work out here. That\'s the rule. He\'s broken it twice already.', 'Our boss thinks we\'re still upstairs. The lights are on. That\'s all he checks.', 'The delivery man found us in the dark by the smell of our last box.'], 'Take a piece of chicken', 0, ['It\'s still hot, and the skin cracks. "Good?" they ask, all three of them at once.', 'You eat it standing up. They argue about who paid last time.'], { fx: 'full' }),
  xtent: X('The two in the tent', ['We both live with our parents. This is four thousand won an hour, and nobody knocks.', 'You can hear the whole city in here, but it sounds like it\'s next door.', 'We said we\'d go home at eleven. We say that every time.', 'It isn\'t camping. There\'s a convenience store right there. But don\'t tell her that.'], 'Tell them it\'s a good spot', 0, ['"It\'s the best one," they say. "You have to come at six to get it."'], { fx: 'calm' }),
  xramyeon: X('Mr. Seo and his family', ['It\'s the same noodles as at home. The boy says they taste better out here, so out here we come.', 'My mother grew up behind this hill. There weren\'t any lights on it then. She says you could hear foxes.', 'He\'s meant to be in bed. It\'s his birthday until midnight, so I can\'t say a thing.'], 'Have a bowl with them', 0, ['The grandmother fills the bowl before you can say no. She watches until it\'s empty, and then she fills it again.'], { fx: 'full' }),
});

export function buildPicnics({ scene, mats, street }) {
  if (!HILL.rect) return { n: 0 }; const [X0, Z0, X1, Z1] = HILL.rect, r = rng(4417), l = new Lane(), g = l.g, KEY = ['xmat', 'xtent', 'xramyeon', 'xtent', 'xmat'], wood = col('#6a4a30'); let n = 0, poles = 0;
  const free = (x, z, m) => x > X0 + 4 + m && x < X1 - 4 - m && z > Z0 + 4 + m && z < Z1 - 4 - m && heightAt(x, z) < .2 && [0, 1, 2, 3, 4, 5, 6, 7].every(i => heightAt(x + Math.cos(i * .785) * m, z + Math.sin(i * .785) * m) < .24) && !yardAt(x, z, m) && !solids.some(s => x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m);
  for (const [cx, cz] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) {
    const sx = Math.sign(HILL.x - cx), sz = Math.sign(HILL.z - cz), at = []; let mx = 0, mz = 0;
    for (let i = 0; i < 260 && at.length < 5; i++) { const x = cx + sx * (6 + r() * 32), z = cz + sz * (6 + r() * 32); if (!free(x, z, 3.1) || at.some(q => Math.hypot(q[0] - x, q[1] - z) < 7.2)) continue; at.push([x, z]); mx += x; mz += z; }
    if (!at.length) continue; mx /= at.length; mz /= at.length; for (const [i, [x, z]] of at.entries()) { const a = Math.atan2(x - HILL.x, z - HILL.z); street.add(KEY[(i + n) % 5], x, z, Math.round(a / (PI / 2)) * PI / 2, 4.2, 3.9, { gap: .5 }); } n += at.length;
    // a mast in the middle, and strings of bulbs out to the shorter posts round it
    const post = (x, z, h) => { const y = .13; g.cyl(x, y, y + h, z, .075, .055, 9, wood); g.cyl(x, y + h, y + h + .05, z, .07, .05, 9, col('#2a2c32')); g.cyl(x, y, y + .16, z, .12, .1, 9, col('#4a4a52')); solid(x - .1, z - .1, x + .1, z + .1, h); poles++; };
    const clear = (x, z) => at.every(q => Math.hypot(q[0] - x, q[1] - z) > 4.4); let hub = null; for (let i = 0; i < 160 && !hub; i++) { const a = i * 2.4, d = Math.sqrt(i) * .5, x = mx + Math.cos(a) * d, z = mz + Math.sin(a) * d; if (free(x, z, .7) && clear(x, z)) hub = [x, z]; } if (!hub) continue; post(...hub, 5.4); lm.spot(...hub, 11, WARM, .75);
    const out = []; for (let i = 0; i < 7; i++) for (let d = 11.5; d > 6.5; d -= .8) { const a = i * .8976 + .3, x = hub[0] + Math.cos(a) * d, z = hub[1] + Math.sin(a) * d; if (!free(x, z, .6) || !clear(x, z)) continue; out.push([x, z]); post(x, z, 3.3); lm.spot(x, z, 6, WARM, .5); break; }
    for (const [x, z] of out) { const N = Math.round(Math.hypot(x - hub[0], z - hub[1]) / .72), Q = l.line([hub[0], 5.5, hub[1]], [x, 3.4, z], .85, .011, undefined, N); for (let j = 1; j < N; j++) { const v = g.v; l.bulb(...Q[j], col(j % 4 ? '#ffd9a0' : '#ffb878'), 5.5); l.hang(v, Q[j][1]); } }
  }
  const m = new THREE.Mesh(g.build(), mats.c); m.name = 'bulbs over the lawn'; if (n) scene.add(m); return { n, poles };
}

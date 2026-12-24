// What Seoul and Shanghai have that isn't a building: where you start, what the title screen looks at, stamps, boats and helicopters, food carts and chess tables, and the hoardings where a street stops.
// Taipei keeps its own lists where they have always been. START and TITLE have all three.
import { THREE, GB, col, UVW, rng } from './core.js';
import { CITY } from './where.js';
import { MAP } from './maps.js';
import { VR, HR, W0, E0, N0, S0, QUAY, PROM, SHORE, solid, solidsNear } from './plan.js';
import { STAMPS } from './places.js';

const PI = Math.PI, E = PI / 2, W = -PI / 2;
/** free roam: the car, where it stands, and which way it points */
export const START = {
  taipei: { x: -36, z: 5.4, h: E, k: 'coupe', c: '#c81e3a', say: 'It\'s parked outside Yeguang City. The keys are in it.' },
  seoul: { x: 34.6, z: 20, h: 0, k: 'sedan', c: '#23262e', say: 'You\'re on Eulji-ro. The stream\'s one street over, on your left. Namsan\'s the hill behind you with the tower on it.' },
  shanghai: { x: -331.4, z: -62, h: 0, k: 'coupe', c: '#2a2f3a', say: 'You\'re on the Bund. The river\'s on your right. Nanjing Road\'s a few blocks up, on your left.' },
}[CITY];
/** the title screen: four or five slow shots. From, to, looking at, and what it's looking at by the end */
export const TITLE = {
  taipei: null,
  seoul: [[[117.4, -3.6, -60], [117.4, -3.4, -42], [118.5, -3.2, -10], [119, -2.6, 20]], [[36, 2.4, 70], [36, 3.2, 84], [48, 8, 126], [56, 11, 127]], [[216, 1.9, 22], [214, 2, 34], [222, 1.7, 40], [226, 1.7, 46]], [[-196, 58, -10], [-204, 57, -18], [-60, 20, -30], [-40, 22, -10]], [[-150, 2, -196], [-158, 2.6, -192], [-172, 8, -213], [-172, 9, -213]]],
  shanghai: [[[-346, 2.2, 70], [-346, 2.6, 92], [-312, 14, 112], [-310, 16, 130]], [[-352, 3, -40], [-352, 3.4, -24], [-700, 60, 10], [-710, 66, 0]], [[-60, 2, 170], [-44, 2.2, 170], [0, 6, 170], [40, 7, 170]], [[-113, 2.4, -98], [-113, 2.8, -106], [-113, 4, -130], [-113, 5, -132]], [[-318, 3, 286], [-322, 3.6, 290], [-328, 5, 330], [-328, 6, 336]]],
}[CITY];
const SIGHTS = {
  seoul: [
    { id: 's:gate', x: -172, z: -196, zh: '남대문', en: 'The south gate', fact: 'It was the main way into the old walled city. In 2008 a man who was angry about his property money set fire to it. It took five years to rebuild.' },
    { id: 's:stream', x: 117.2, z: 24, zh: '청계천', en: 'The stream', fact: 'For thirty years there was a highway on top of it. They tore the highway down and let the water back out in 2005.' },
    { id: 's:sewoon', x: 161, z: 112, zh: '세운상가', en: 'Sewoon Sangga', fact: 'People used to say that if you gave the men in here enough time, they could build you a submarine. Most of them are over sixty now.' },
    { id: 's:tower', x: -230, z: -30, zh: '남산', en: 'Namsan', fact: 'You can see the river from up here, and the hills all the way round. The city used to stop at this one. Now it\'s in the middle.' },
    { id: 's:fish', x: -656, z: 57, zh: '노량진', en: 'Noryangjin fish market', fact: 'The auction starts at one in the morning. By five, everything has gone to a restaurant somewhere, and they hose down the floor.' },
    { id: 's:bridge', x: -490, z: -161.6, zh: '한강', en: 'The river bridge', fact: 'There are phones along the rail, for people who need somebody to talk to. Somebody always answers, all night.' },
    { id: 's:palace', x: 301, z: -214, zh: '궁', en: 'The palace wall', fact: 'The wall goes on for another half a mile. At night there\'s only a guard, and he\'s mostly looking at his phone.' },
    { id: 's:tents', x: 215, z: 58, zh: '포장마차', en: 'The tents', fact: 'You pay cash, and you pour for the person next to you, never for yourself. If your glass is empty, somebody hasn\'t been looking after you.' },
  ],
  shanghai: [
    { id: 'c:customs', x: -323.6, z: 82, zh: '海关大楼', en: 'The Customs House', fact: 'The clock was shipped over from England in 1927. It plays on the hour, and you can hear it from the other side of the river.' },
    { id: 'c:bund', x: -368, z: 30, zh: '外滩', en: 'The Bund', fact: 'Banks built all of this, about a hundred years ago, to look at the river. Now everybody stands with their backs to it and looks at the other side.' },
    { id: 'c:nanjing', x: 62, z: 170, zh: '南京东路', en: 'Nanjing East Road', fact: 'It was the first shopping street in China with electric signs. Nobody\'s ever turned them off for long.' },
    { id: 'c:lane', x: 145, z: -184, zh: '弄堂', en: 'The last lane', fact: 'Sixty families shared these houses, and one tap. When a lane comes down, people get an apartment an hour away, with a bathroom. They still come back to play cards.' },
    { id: 'c:garden', x: -113, z: -100, zh: '九曲桥', en: 'The crooked bridge', fact: 'It has nine corners because bad luck can only go in a straight line. That\'s the idea, anyway.' },
    { id: 'c:creek', x: -314, z: 292, zh: '外白渡桥', en: 'The old steel bridge', fact: 'It was put up in 1907, and it was only supposed to last forty years. They took it away in 2008, mended it, and brought it back on a barge.' },
    { id: 'c:mill', x: -342, z: 398, zh: '杨树浦', en: 'The cotton warehouse', fact: 'There were thirty mills along this road once. The girls who worked in them started at twelve and did twelve hours.' },
    { id: 'c:ferry', x: -603, z: 134, zh: '轮渡', en: 'The ferry on the other side', fact: 'Two yuan, and it runs all night. The people on the last boat are the same people who are on the first one.' },
  ],
}[CITY];
if (SIGHTS) { STAMPS.length = 0; STAMPS.push(...SIGHTS); }

/** who else is on the water and in the air. [kind, color, the way they go, how fast, stops] */
export const WATER = {
  seoul: [['ferry', '#e8e4d8', [[-411, -60], [-411, 0], [-411, 60], [-440, 120], [-470, 190], [-520, 200], [-545, 90], [-540, -60], [-490, -120], [-440, -100]], 7, [1]], ['speed', '#e07aa0', [[-490, -290], [-490, -170], [-486, -60], [-450, 110], [-450, 230], [-500, 280], [-560, 200], [-560, 0], [-540, -110], [-490.5, -168], [-515, -250]], 14, []], ['patrol', '#ffffff', [[-490, 290], [-476, 60], [-489, -100], [-490, -170], [-488, -250], [-440, -290], [-489, -240], [-490.4, -172], [-520, -60], [-574, 60], [-545, 260]], 10, []], ['fish', '#2f6a4a', [[-392, 40], [-420, 60], [-428, 20], [-400, 90]], 2.6, []]],
  shanghai: [['ferry', '#e8e4d8', [[-411, 128], [-411, 118], [-440, 100], [-520, 110], [-556, 128], [-566, 150], [-520, 176], [-440, 160]], 6.5, [1, 5]], ['fish', '#4a3a30', [[-520, -290], [-505, -120], [-540, 0], [-505, 160], [-530, 330], [-565, 400], [-560, 60], [-550, -200]], 5, []], ['fish', '#3a4a5a', [[-450, 400], [-470, 200], [-450, 20], [-470, -200], [-500, -290], [-486, -100], [-500, 90], [-480, 300]], 5, []], ['patrol', '#ffffff', [[-430, 380], [-430, 200], [-450, 40], [-450, -260], [-560, -260], [-574, 20], [-540, 200], [-540, 380]], 9, []], ['speed', '#e8a21c', [[-430, -260], [-468, -80], [-470, 60], [-432, 260], [-440, 420], [-528, 430], [-530, 200], [-530, 0], [-548, -190]], 13, []]],
}[CITY];
export const AIR = { seoul: [['heli', '#e8a21c', [[-300, 120], [-60, 200], [150, 130], [250, -60], [120, -210], [-90, -190], [-330, -140], [-480, 10]], 15], ['pheli', '#ffffff', [[60, 60], [-60, 110], [-160, 170], [-90, 220], [90, 190], [200, 60]], 12]], shanghai: [['heli', '#e8a21c', [[-300, 120], [-60, 200], [150, 130], [250, -60], [120, -210], [-120, -200], [-330, -140], [-480, 10]], 15], ['pheli', '#ffffff', [[60, 60], [-110, 90], [-210, -40], [-90, -150], [90, -190], [200, -30]], 12]] }[CITY];
/** boats and cars nobody is using: [kind, color, x, z, heading] */
export const MOORED = {
  seoul: [['speed', '#c8352c', -386, 3.6, E], ['speed', '#e8ecf0', -396, 3.6, E], ['fish', '#2a7f8a', -391, -4.1, W], ['speed', '#2a2f8a', -391, 115.5, E], ['speed', '#e0a83a', -389, 104.5, W], ['fish', '#c86a2a', -390, 211.8, E], ['patrol', '#ffffff', -389, 200, W]],
  shanghai: [['speed', '#c8352c', -386, 3.6, E], ['speed', '#e8ecf0', -396, 3.6, E], ['fish', '#2a7f8a', -391, -4.1, W], ['speed', '#2a2f8a', -391, 125.5, E], ['patrol', '#ffffff', -389, 114.4, W], ['speed', '#e0a83a', -389, -208, W], ['fish', '#4a5a6a', -390, -198.4, E]],
}[CITY];
export const PARKED = {
  seoul: [['taxi', '#e8752a', 34, -20, 0], ['sedan', '#cdd1d6', -640 + 6.4, 20, PI], ['van', '#e8ecf0', -646, 36, 0], ['coupe', '#c81e3a', -324.6, 40, 0]],
  shanghai: [['taxi', '#2f8a7a', -321.6, 20, PI], ['sedan', '#17191d', -321.6, 146, PI], ['van', '#8a8d92', -345, 384, E], ['coupe', '#c8b23a', 284, -30, PI]],
}[CITY];
/** out on the pavement: [what, x, z, which way, width, depth, more] */
export const STALLS = {
  seoul: [['xcart', 214.6, 66, W, 2.8, 2.4, { v: 1 }], ['xdine', -31, 60, 0, 5.2, 2.2], ['xphoto', -222, -58, 0, 5, 4], ['xchess', -196, -196, 0, 3, 3], ['xchess', -148, -232, 0, 3, 3], ['xbusker', -150, -188, 0, 5.5, 5, { v: 2 }], ['xphoto', 304, -224, W, 4, 4], ['xcart', 47, 174, 0, 2.8, 2.4, { v: 3 }], ...[-120, -60, 30, 90, 150, 230].map((z, i) => ['xfish', -374.2, z, E, i % 2 ? 2.2 : 3.6, 2.6]), ['xdance', -365, -110, E, 9, 8.5], ['xbusker', -363, 76, W, 6, 5, { v: 1 }], ['xcart', -352, 24, W, 2.8, 2.4], ['xphoto', -366, 50, E, 5, 4]],
  shanghai: [['xdance', -361, 34, E, 9, 8.5], ['xphoto', -368, 88, E, 5, 4], ['xphoto', -368, -30, E, 5, 4], ['xbusker', -366, 150, W, 6, 5, { v: 1 }], ['xchess', -362, -120, 0, 3, 3], ['xchess', -362, -150, 0, 3, 3], ['xcart', -343, 60, W, 2.8, 2.4], ['xcart', -343, -96, W, 2.8, 2.4, { v: 2 }], ...[-240, -180, -66, 190, 236, 270].map((z, i) => ['xfish', -374.2, z, E, i % 2 ? 2.2 : 3.6, 2.6]), ['xwish', -85, -110, W, 2.6, 2.2], ['xcart', -139, -104, E, 2.8, 2.4, { v: 1 }], ['xbusker', 40, 176.4, PI, 5, 3.6, { v: 0 }], ['xdine', 148.6, -172.4, PI, 5.2, 2.2]],
}[CITY];
/** gas bottles, for anybody who has to shoot something: [x, z] */
export const KEGS = { seoul: [[-660, 40], [-660, 74], [-668, 38], [98, 36], [98, 50], [60, 106], [186, 106], [-660, 88], [218, 34]], shanghai: [[-339, 394], [-339, 436], [-346, 420], [-360, 390], [140, -178], [150, -178], [-352, 70], [-352, 130], [-350, -230]] }[CITY];

/** nobody falls off the edge: hoardings wherever a street runs out and there's no building behind it */
export function fences(scene, mats) {
  const g = new GB(), r = rng(5), tone = CITY === 'seoul' ? ['#cfd4d6', '#2f6f9a'] : ['#2f6a8a', '#e8e4d8'], put = (x0, z0, x1, z1) => { const h = z0 === z1, L = h ? x1 - x0 : z1 - z0, a = h ? [x0, z0, 1, 0] : [x0, z0, 0, 1]; for (const s of [1, -1]) { const f = h ? { x: s > 0 ? x0 : x1, z: z0, tx: s, tz: 0, nx: 0, nz: s } : { x: x0, z: s > 0 ? z1 : z0, tx: 0, tz: -s, nx: s, nz: 0 }; g.box(f, 0, L, .02, 2.6, 0, .05, UVW, col(tone[0]), 0, 'FT'); for (let i = .4; i < L - .3; i += 2.2) g.box(f, i, i + .08, .02, 2.6, .05, .1, UVW, col('#7d868c'), 0, 'FLR'); g.box(f, 0, L, 1.05, 1.3, .05, .07, UVW, col(tone[1]), .08, 'F'); for (let i = 3; i < L; i += 11) g.box(f, i, i + .22, 2.6, 2.84, -.1, .1, UVW, col('#ff8a2a'), 2.6, 'FBLRT', [2, 0]); } solid(Math.min(x0, x1) - .15, Math.min(z0, z1) - .15, Math.max(x0, x1) + .15, Math.max(z0, z1) + .15, 4); };
  const walled = (x, z, dx, dz) => { for (let t = .3; t < 34; t += 1.2) { const X = x + dx * t, Z = z + dz * t; for (const s of solidsNear(X, Z)) if (s.h > 1.8 && !(s.y0 > 2) && X > s.x0 - .1 && X < s.x1 + .1 && Z > s.z0 - .1 && Z < s.z1 + .1) return true; } return false; };
  const side = (a, b, P, D) => { let from = null; for (let t = a; t <= b + .01; t += 1) { const [x, z] = P(t), open = t < b && !walled(x, z, ...D); if (open && from === null) from = t; if (!open && from !== null) { const p = P(from - .6), q = P(t + .2); if (t - from > .9) put(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])); from = null; } } };
  const hw = q => q.w / 2 + .3, n = N0 - hw(HR[0]), s = S0 + hw(HR.at(-1)), e = E0 + hw(VR.at(-1)), top = MAP.quayEnd ? MAP.quayEnd : s, free = MAP.quayEnd ? -236 : PROM.x0; side(PROM.x0 - .4, e, t => [t, n], [0, -1]); side(free, e, t => [t, s], [0, 1]); side(n, s, t => [e, t], [1, 0]); if (top > s) side(PROM.x0, -300, t => [t, top], [0, 1]);
  if (SHORE && QUAY) { const f = VR[0], x = f.c - f.w / 2 - .3; side(SHORE.z0, SHORE.z1, t => [x, t], [-1, 0]); for (const z of [SHORE.z0, SHORE.z1]) put(x, z, SHORE.x1, z); }
  for (const q of MAP.fence || []) put(...q); scene.add(new THREE.Mesh(g.build(), mats.s));
}

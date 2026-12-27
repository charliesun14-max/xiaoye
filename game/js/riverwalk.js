// The walk along the river: lines of light in the paving, and benches that face the water. Sit down on one and the night goes by faster.
import { THREE, GB, rng, col, clamp, UVW } from './core.js';
import { PROM, SINKS, PIERS, solid, solidsNear } from './plan.js';
import { Lane } from './lanes.js';
import { bush } from './leaves.js';
import { buildGardens } from './rivergarden.js';
import { lm, LAMPS } from './city.js';
import { DESIGN } from './rooms.js';
import { SHINY, WOOD, STEEL } from './kit.js';
import { LIFE } from './life.js';
import { CITY } from './where.js';
import { yardAt } from './yardtext.js';
import { SITE as KITE } from './kiteplan.js';

const PI = Math.PI, pick = a => a[Math.random() * a.length | 0], C = { taipei: ['#14dcff', '#ff2a9a', '#ffc26a'], seoul: ['#5aa8ff', '#e8f2ff', '#8a5aff'], shanghai: ['#ffb45a', '#ffd9a0', '#ff5a3a'] }[CITY];
const SOFT = { taipei: '#ffe2ee', seoul: '#e8f2ff', shanghai: '#ffe6c0' }[CITY], SEAT = .47, MID = -.78; // how high the boards are, and how far back

/** a long bench: concrete ends, warm boards, a line of light underneath. empty: the side that's kept free */
const bench = (k, x) => { if (k.R.ledge) { k.doors.push({ x: k.w / 2, z: 0, yaw: 0, hw: 0, L: k.w }); return; } k.lamps(1, 1, 1.1, SOFT, '#3c3e4c', 'none', .14); k.wc = '#4a4a58'; k.doors.push({ x: k.w / 2, z: 0, yaw: 0, hw: 0, L: k.w });
  for (const s of [-1, 1]) { k.b(x + s * .98, 0, MID, .16, .42, .5, '#8e8c88'); k.b(x + s * .98, .42, MID - .24, .1, .5, .05, '#2a2d34', 0, STEEL); } for (let i = 0; i < 4; i++) k.b(x, .42, MID - .19 + i * .128, 2.16, .05, .11, i % 2 ? '#94663c' : '#8a5c34', 0, WOOD); for (let i = 0; i < 2; i++) k.b(x, .62 + i * .15, MID - .2, 2.16, .11, .035, '#8f6138', 0, WOOD); k.b(x, .385, MID, 1.7, .025, .06, C[0], 2.6); k.sol(x, MID, 1.1, .3, .9); };
Object.assign(DESIGN, {
  /** nobody on it */
  xseat(k) { const x = k.w / 2; bench(k, x); if (k.r() < .4) { k.c(x + .72, SEAT, MID, .035, .1, '#e8e4da', 0, 9); k.c(x + .72, SEAT + .1, MID, .037, .012, '#2f8a4a', 0, 9); } else if (k.r() < .4) k.b(x + .55, SEAT, MID + .02, .3, .006, .22, '#d8d4c4'); k.act(x - .3, MID, 'bench', undefined, { r: 1.75 }); },
  /** somebody at one end, and room for you at the other */
  xbench(k) { const { r } = k, x = k.w / 2, v = r.int(0, 3); bench(k, x); k.folk(x + .66, MID + .02, -.08, v === 1 ? 'type' : v === 2 ? 'eat' : 'sit', { free: 1, seat: SEAT }); k.act(x - .36, MID, 'bench', undefined, { r: 1.55 }); k.act(x + .95, MID + .5, 'main', undefined, { r: 1.0 }); },
});
const HI = {
  taipei: ['My husband proposed on that side of the river. There was nothing there. Just mud, and him.', 'I get off at eleven and I can\'t go home yet. I\'ve still got the noise in my ears.', 'The ones with one light are fishing boats. The ones with no lights, you didn\'t see.', 'My daughter\'s flight went over at nine. I waved. I know.', 'You can sit. It\'s the city\'s bench.', 'They\'ve promised to clean this river since I was in school. It does smell better. I\'ll give them that.'],
  seoul: ['I tell my wife the last train was late. Really I just sit here for twenty minutes.', 'Four interviews this month. They all said they\'d call. My phone\'s on loud.', 'My father drove a truck over that bridge when it was new. He honked every time.', 'Sit, sit. I\'m only waiting for my laundry.', 'If you look at the water long enough, the office gets smaller.', 'You can\'t see any stars. But count the windows. It\'s nearly the same.'],
  shanghai: ['When I was a girl, that whole side was vegetable fields. We went over for cabbages.', 'I danced here every morning for thirty years. Now it\'s my knees that decide.', 'They turn the lights off at ten to save money. Then it\'s a river again.', 'My son bought on the twenty-ninth floor. He\'s never once looked out.', 'There\'s room. I don\'t bite, and I don\'t talk much.', 'My ship used to come in right there. Forty days out, and my mother standing by that lamp.'],
}[CITY];
LIFE.xseat = { n: '', hi: [], do: 'Sit down', p: 0, say: [] };
LIFE.xbench = { n: 'Someone on the bench', hi: HI, do: 'Ask how they\'re doing', p: 0, say: ['"Quiet," they say. "I like it quiet." Then, after a while: "And yours?"', 'You tell them it\'s been long. They nod as if that\'s a complete answer.'], fx: 'calm' };
/** what goes through your head */
const THINK = {
  taipei: ['The river\'s black, and all the colors lie on top of it. None of them sink.', 'You count the boats. You used to do this with your uncle, for ten dollars a boat.', 'Somewhere behind you, a scooter won\'t start. Then it does.', 'It\'s the first time tonight that nobody needs anything from you.', 'The wind smells of diesel and fried basil.', 'You think about who isn\'t here. You give it a minute. Then you look at the bridge again.'],
  seoul: ['A subway train crosses the bridge, a row of small yellow rooms. Everybody in it\'s asleep.', 'The cold comes up through the boards. You stay anyway.', 'You try to remember the last time you sat down when it wasn\'t in a car.', 'Somebody\'s left a paper cup. The coffee in it is still warm.', 'Across the river, one office floor goes dark, and then the next.', 'You could stay here till morning. That\'s the thing about it. You could.'],
  shanghai: ['A barge goes by, very low and very slow. There\'s a woman on it, hanging out shirts.', 'The clock strikes behind you. It\'s always a little late.', 'Over there it\'s all glass. Over here it\'s all stone. You\'re sitting in between.', 'Two men lost everything on this street once, and built it again. Nobody remembers which two.', 'The rail\'s worn smooth where people lean on it.', 'For a while you don\'t think about the family at all.'],
}[CITY];

/** and while the sun's up */
const THINK2 = {
  taipei: ['You can see the bottom of the river at the edge. A shoe, a bottle, a crab going about its day.', 'An old man counts his stretches out loud. He skips eleven every time.', 'It\'s strange to see this place with the lights off. You can tell who painted their own walls.', 'Somebody\'s mother calls a name three times. The third time, all the kids look up.', 'The sun\'s on your knees. You can\'t remember the last time you sat still in it.', 'A plane goes over, low. You read the name on it, and you don\'t wonder where it\'s going.'],
  seoul: ['The river\'s wide and brown, and it isn\'t in a hurry. Everybody next to it is.', 'A man in a suit takes his shoes off, puts his feet on the grass, and looks around to see who noticed.', 'The bridges are quieter in the daytime. It\'s just people going to work.', 'Two students are asleep on one textbook.', 'You can smell somebody\'s lunch, and for a second you\'re nine.', 'A leaf comes down and lands on your sleeve. You leave it there.'],
  shanghai: ['You can see all of it from here in the daytime, and nobody\'s looking. They\'re all looking at their phones.', 'The barges go by with their washing out. Somebody\'s grown a tomato plant in a paint can.', 'Three women are dancing to a small speaker. A fourth one\'s standing off to the side, working up to it.', 'The towers across the river go up into the haze. You can\'t see where they stop.', 'A boy lets go of his balloon on purpose, and watches it all the way up.', 'The bench is warm. Somebody was here before you, for a long time.'],
}[CITY];

export function buildRiverwalk({ scene, mats, street, city }) {
  const g = new GB(), r = rng(909), c = C.map(h => col(h)), ON = [2, -2], y = .148, x0 = PROM.x0, z0 = PROM.z0 + 4, z1 = PROM.z1 - 4;
  const free = (x, z, m) => !yardAt(x, z, m + .4) && !SINKS.some(s => x > s.x0 - m - 1 && x < s.x1 + m + 1 && z > s.z0 - m - 1.6 && z < s.z1 + m + 1.6) && !street.list.some(R => x > R.rect[0] - m && x < R.rect[2] + m && z > R.rect[1] - m && z < R.rect[3] + m) && !solidsNear(x, z, m + 1).some(s => x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m), kites = (z, m) => { const t = (z - KITE[CITY].z) * KITE[CITY].k; return t > -6.4 - m && t < 15.4 + m; }, gate = (z, m) => kites(z, m) || PIERS.some(p => p.x1 === x0 && z > p.z0 - m && z < p.z1 + m);
  // benches first: the lines go round them
  let n = 0; for (let z = z0 + 11, i = 0; z < z1 - 8; z += 6) { const x = x0 + 3.3; let ok = !gate(z, 3); for (let a = -1.6; a <= 1.6 && ok; a += .8) for (let b = -1.6; b <= 1.6 && ok; b += .8) ok = free(x + a, z + b, .35); if (!ok) continue; street.add(i % 5 < 3 ? 'xbench' : 'xseat', x, z, -PI / 2, 2.6, 1.4, { gap: .5 }); i++; n++; z += 14; }
  const gardens = buildGardens({ g, scene, street, city, free, gate, C });
  // round beds with a lit rim to sit on, down the middle
  let beds = 0; for (let z = z0 + 21; z < z1 - 8; z += 5) { const x = -360.4; if (z > -78 && z < -57) continue; /* where cars come out of Riverside Row */ let ok = 1; for (let a = 0; a < 8 && ok; a++) ok = free(x + Math.cos(a * .785) * 2, z + Math.sin(a * .785) * 2, .5); if (!ok || !free(x, z, .5)) continue; beds++; const Y = .14, R = 1.55;
    g.cyl(x, Y, Y + .4, z, R, R, 28, col('#8b8880')); g.cyl(x, Y + .4, Y + .47, z, R + .08, R + .08, 28, col('#a9a59c')); g.cyl(x, Y + .47, Y + .48, z, R - .32, R - .32, 24, col('#1d1612')); g.cyl(x, Y + .335, Y + .375, z, R + .035, R + .035, 28, c[beds % 3], 2.6, ON); g.cyl(x, Y, Y + .03, z, R + .05, R + .05, 28, c[beds % 3], 1.4, ON);
    const F = [['#3b6230', '#c8455a', '#e8b03a'], ['#476b33', '#e8e4f0', '#8a5ac8'], ['#365c2c', '#e07aa0', '#f0ece0']][beds % 3]; bush(x, Y + .85, z, .62, col(F[0])); for (let i = 0; i < 6; i++) { const a = i * 1.047; bush(x + Math.cos(a) * .78, Y + .62, z + Math.sin(a) * .78, .34, col(F[0]), .8, 8); } for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = .25 + Math.sqrt(r()) * .85; g.ball(x + Math.cos(a) * d, Y + .82 + (1 - d) * .5 + r() * .12, z + Math.sin(a) * d, .045 + r() * .03, col(F[1 + i % 2]), .12, [1, 0], .7, 5); }
    lm.spot(x, z, 5.5, C[beds % 3], .5); solid(x - R, z - R, x + R, z + R, .6); z += 21; }
  // bulbs strung from lamp to lamp along the water
  const l = new Lane(), P = LAMPS.filter(q => q[0] < x0 + 14 && q[0] > x0 + 1 && q[2] > z0 && q[2] < z1 && q[1] < 7).sort((a, b) => a[2] - b[2]); let strings = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (b[2] - a[2] > 19 || b[2] - a[2] < 5 || Math.abs(b[0] - a[0]) > 2) continue; strings++; const ya = a[1] - .12, yb = b[1] - .12, Q = l.line([a[0], ya, a[2]], [b[0], yb, b[2]], .75, .012, undefined, 13); for (let j = 1; j < 13; j++) { const v = l.g.v; l.bulb(...Q[j], j % 3 ? col('#ffd9a0') : c[(i + j) % 3], 6); l.hang(v, Q[j][1]); } }
  { const q = new THREE.Mesh(l.g.build(), mats.c); q.name = 'bulbs along the river'; if (l.g.v) scene.add(q); }
  // lines: one by the rail, one on either side of the flower beds
  let cells = 0; for (const [x, w, k, len, gap] of [[x0 + 1.25, .12, 0, 3.4, .5], [-352.1, .09, 1, 2.2, 1.6], [-347.9, .09, 1, 2.2, 1.6], [-365.6, .09, 2, .6, 1.8], [-355.2, .09, 2, .6, 1.8]]) for (let z = z0; z < z1 - len; z += len + gap) { let ok = 1; for (let a = 0; a <= len + .01 && ok; a += len / Math.max(1, Math.ceil(len / 1.1))) ok = free(x, z + a, .12); if (!ok) continue; g.flat(x - w / 2, z, x + w / 2, z + len, y, UVW, c[k], 2.3, ON); if (!(cells++ % 3)) lm.spot(x, z + len / 2, 3.6, C[k], .3); }
  // and every so often a row of them right across, so that the walk has a beat to it
  for (let z = z0 + 6; z < z1 - 6; z += 30) for (let x = x0 + 5.2; x < -353.4; x += 1.5) if (free(x + .4, z, .5) && Math.abs(x + 365.2) > .7 && Math.abs(x + 354.8) > .7) g.flat(x, z - .05, x + .8, z + .05, y, UVW, c[1], 1.7, ON);
  const m = new THREE.Mesh(g.build(), mats.c); m.name = 'lights in the river walk'; scene.add(m); void r; return { n, gardens, cells, beds, strings, lamps: P.length };
}

/** sitting down. o: { walk, ship, S, env, ui, snd, inp } */
export function sitDown(a, o) {
  const { walk: W, ship, S, env, ui, inp } = o, R = a.R, f = W.foot, h = R.yaw, sx = Math.sin(h), sz = Math.cos(h), x = a.x, z = a.z, y = R.fy, fx = f.x, fz = f.z, fh = f.h, by = y + SEAT - .39; let said = 0, next = 9, i = Math.random() * THINK.length | 0, calm = 0; const mate = () => S.free && !S.film;
  ship.trip({ pose: 'seat', yaw: h, pitch: -.1, fov: 62, glide: 1.1, tip: mate() ? inp.touch ? 'Drag to look around. Time goes by while you sit. Press the button to get up.' : 'Drag to look around. Time goes by while you sit, and faster while you hold Space. E to get up.' : 'Drag to look around. E to get up.', off: () => 1,
    go: (t, dt, q) => { const e = clamp(t / .8, 0, 1), k = e * e * (3 - 2 * e); ship.body3(fx + (x - fx) * k, y + (by - y) * k, fz + (z - fz) * k, fh + Math.atan2(Math.sin(h - fh), Math.cos(h - fh)) * k); if (mate() && t > 2.5 && (S.free || env.hour < 29.8)) { env.hour += dt * (inp.k.Space ? .16 : .035); if (env.hour >= 41.4) env.hour -= 24; if (!S.free) env.hour = Math.min(29.8, env.hour); } if (t > 5 && !calm) { calm = 1; W.fx('calm'); } if (t > next && said < THINK.length) { next = t + 17; { const D = env.hour > 30.2 || env.hour < 17.8 ? THINK2 : THINK; ui.toast('You', D[(i + said++) % D.length], 6500); } }
      const p = q.yaw, d = 2.5 + clamp(-q.pitch, 0, .8) * 1.4; return { x: x - Math.sin(p) * d + Math.cos(p) * -.5, y: y + 1.62 - q.pitch * 1.1, z: z - Math.cos(p) * d + Math.sin(p) * .5 }; },
    end: () => { f.place(x + sx * .62, z + sz * .62, h, null); f.hop = { t: 0, T: .6, up: 0, dx: -sx * .62, dy: by - y, dz: -sz * .62, dh: 0 }; W.did('bench'); } });
}

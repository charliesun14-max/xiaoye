// The two safehouses abroad: a room in Sewoon Sangga that smells of solder, and the last house on the lane. Same shape as HOMES in safe.js.
// Each is a room in the building nearest the place it belongs to. settle(city, spots) finds it once the city is built.
import { floorsOf } from './upstairs.js';
import { Interiors } from './interiors.js';
import { HOMES, ROOM, bed, board, closet, locker } from './safe.js';
import { PI, SHINY, WOOD, bulb, cable, damp, disc, flask, heater, paper, pipes, raw, roll, sink, tube } from './grit.js';

const hyp = Math.hypot;
Object.assign(HOMES, {
  sewoon: { city: 'seoul', at: 'sewoon', fl: '3F', l: 'There\'s a burn on the desk the shape of a soldering iron. Somebody has written the days of the week inside the closet door, and crossed out most of them.', n: 'The room in Sewoon Sangga', zh: '세운상가', w: 'On the third floor, off the south walkway', c: '#6fb7ff', who: 'Noh Mi-kyung', hi: 'The key\'s on the hook behind the radio shop. Kick the heater, low down, on the left. If somebody knocks and says it\'s about the gas, it isn\'t about the gas. There\'s an old car by the steps. It was hers, too.', car: ['sedan', '#3c4046', 49.7, 121, Math.PI], sign: '세를 놓지 않음|#1d2733|#dfe6ea',
    dream: ['You\'re in a stairwell, and the bulb\'s gone. Somebody\'s coming up, slowly. You count the steps, and you get to fourteen.', 'It\'s a woman with a teapot. She sets it down between you, turns the handle to your side, and says, "Have you eaten?"'] },
  lane: { city: 'shanghai', at: 'lane', fl: '2F', l: 'There are two bowls on the shelf, and one of them\'s clean. The radio\'s set to the weather for ships.', n: 'The back room on the lane', zh: '老西门', w: 'Over the noodle shop, by the mouth of the lane', c: '#ffb36b', who: 'The woman from the noodle shop', hi: 'There\'s a room over the shop. My son\'s. He\'s in Shenzhen, he won\'t mind, he never calls. The stairs are steep. Hold on to the rope. If you need the van, the key\'s in the flour tin.', car: ['van', '#8a8d92', 127, -174.8, -Math.PI / 2], sign: '阿林|#4a2a22|#ffd9a0',
    dream: ['You\'re walking down the lane, and every door\'s been bricked up. You can hear people eating supper behind the bricks.', 'You knock. Everybody stops talking. Then a voice you know says, "Leave it. It\'s only the wind."'] },
});
export function settle(city, spots, CITY) {
  for (const id in HOMES) {
    const H = HOMES[id]; if (H.city !== CITY || H.R) continue; const P = spots[H.at]; if (!P) continue; let b = null, bd = 1e9;
    for (const B of city.blds) { if (!B.n || !(B.stair || B.rooms?.some(q => q.key === 'lobby'))) continue; const d = hyp((B.x0 + B.x1) / 2 - P[0], (B.z0 + B.z1) / 2 - P[1]) + (B.n < parseInt(H.fl) - 1 ? 60 : 0); if (d < bd) { bd = d; b = B; } } if (!b) continue;
    const F = floorsOf(b, Interiors.rec).filter(f => !f.roof), f = F.find(q => q.no === H.fl) || F.at(-1), l = f?.rooms.filter(R => R !== f.hall) || [], R = (l.filter(q => q.win?.length).length ? l.filter(q => q.win?.length) : l).sort((p, q) => Math.abs(p.w * p.D - 22) - Math.abs(q.w * q.D - 22))[0]; if (!R) continue;
    const i = f.rooms.indexOf(R), lab = f.hall.labels?.[i - 1]; R.key = 'safe'; R.safe = id; R.home = H; R.v = 0; f.names = f.rooms.slice(1).map(q => q.key); if (lab) lab.t = H.sign; Object.assign(H, { R, Fl: f, B: b });
  }
}

Object.assign(ROOM, {
  /** somebody mended radios in here for forty years, and then somebody slept in it */
  sewoon(k) {
    const { w, D, r } = k; raw(k, '#2a2c2f', '#2c2a27'); k.shell({ floor: '#8b7f6a', pat: 6, wall: '#cfcabb', low: '#7f8f86', lowH: 1.1, ceil: '#b9b5a8' }); k.lamps(1, 2, 1.0, '#ffe2b4', '#7a746a', 'none'); tube(k, w / 2, -D * .3, 1.2, PI / 2, { y: k.H - .3 }); bulb(k, w * .5, -D + 1.1, 2.0, '#ffcf96', '#5a6258'); k.front('flat', { door: .5, hw: .55, panel: '#4f5a56', wallC: '#a9a698' });
    k.along('L', L => { bed(k, Math.min(L - .85, L * .68), 1.1, '#5a4a3a', '#5c6470', -1); damp(k, L, '#a8a08c', 4); });
    k.along('B', L => { const x = L * .56, W = Math.min(1.9, L - 2.2); if (W < .9) return; k.b(x, .74, .34, W, .05, .62, '#7a5f42', 0, WOOD); for (const q of [-1, 1]) k.b(x + q * (W / 2 - .05), 0, .34, .06, .74, .56, '#4a3a2a', 0, WOOD); k.b(x, .79, .1, W, .34, .04, '#5a4836', 0, WOOD); for (let i = 0; i < 9; i++) { const X = x - W / 2 + .1 + i * (W - .2) / 8; k.b(X, .82, .14, .13, .1, .05, ['#6a7a80', '#8a8574', '#5a4a3a'][i % 3]); k.b(X, .95, .14, .13, .1, .05, ['#8a8574', '#5a6a5a', '#7a7a78'][i % 3]); } // little drawers, a radio with its back off, an iron in its stand
      k.b(x - W * .24, .79, .38, .36, .2, .2, '#6a4a30', 0, WOOD); k.b(x - W * .24, .81, .485, .32, .16, .008, '#c9b98a'); disc(k, x - W * .32, .89, .492, .055, .01, '#2a2622'); k.c(x + W * .2, .79, .42, .05, .03, '#2a2c30', 0, 12); k.limb([x + W * .2, .82, .42], [x + W * .2 + .16, .92, .5], .009, .006, k.S ? [.55, .56, .58] : [.5, .5, .5]); k.b(x + .02, .79, .5, .2, .012, .14, '#d8d2c0'); for (let i = 0; i < 7; i++) k.b(x + .06 + r() * .4, .792, .36 + r() * .16, .02, .012, .012, ['#b0452c', '#3a5a8a', '#c9a23a'][i % 3]); k.b(x - .04, 1.28, .22, .3, .03, .1, '#3a3d40'); k.b(x - .04, 1.27, .22, .26, .012, .06, '#fff2d2', 4); cable(k, [x - .04, 1.31, .2], [x + W / 2, 1.9, .05]); k.sol(x, .34, W / 2, .32, .8); k.stool(x, .98, '#4a4438', .46); pipes(k, L, 2.55, 2); });
    k.along('R', L => { closet(k, .85, 1.1, '#6a5a48'); if (L > 4.4) board(k, L - 1.35, 1.5); else board(k, L - .95, 1.05); }); k.at(w, 0, 0, PI, () => locker(k, .72, .95)); heater(k, w * .5, -D * .5); k.at(w, 0, 0, PI, () => { for (let i = 0; i < 3; i++) paper(k, w - .5 - i * .28, 1.35 + (i % 2) * .08, .2, .27); });
  },
  /** a boy's room over a noodle shop, the way he left it */
  lane(k) {
    const { w, D, r } = k; raw(k, '#2f2b26', '#2b2a27'); k.shell({ floor: '#7a5538', pat: 3, wall: '#d9d2bd', low: '#6f8a7c', lowH: 1.05, ceil: '#c2baa6' }); k.lamps(1, 2, 1.0, '#ffd9a2', '#7a7060', 'none'); bulb(k, w / 2, -D * .42, 2.15, '#ffcd8e', '#d8d2c0'); k.front('flat', { door: .5, hw: .52, panel: '#6a3f2a', wallC: '#bfb59c' });
    k.along('L', L => { bed(k, Math.min(L - .8, L * .7), 1.0, '#6a4228', '#7a3f3a', -1); damp(k, L, '#b0a68c', 5); if (L > 4) { k.b(.75, .02, .28, .9, .72, .46, '#7a5232', 0, WOOD); k.b(.75, .72, .28, .94, .03, .5, '#8a6240', 0, WOOD); k.b(.6, .75, .26, .34, .2, .13, '#8f2f28', 0, SHINY); k.b(.6, .79, .33, .3, .11, .006, '#e8dcb8', .6); k.limb([.74, .95, .24], [.86, 1.3, .2], .004, .003, [.6, .6, .62], 0, undefined, 4); flask(k, 1.02, .75, .26, '#3f7a6a'); k.sol(.75, .28, .46, .26, .75); } });
    k.along('B', L => { if (!k.R.win?.includes('B')) { k.b(L * .55, 1.35, .13, 1.2, .03, .22, '#7a5232', 0, WOOD); k.bowl(L * .55 - .35, 1.38, .13, '#d8dcd6', '#e8e4d8'); k.bowl(L * .55 - .1, 1.38, .13, '#d8dcd6', '#8a6a4a'); for (let i = 0; i < 6; i++) k.b(L * .55 + .16 + i * .055, 1.38, .13, .045, .2 + (i % 3) * .02, .15, ['#8a3a32', '#3a5a7a', '#c9b98a', '#4a6a52'][i % 4]); } sink(k, L - .55, .02, .5); });
    k.along('R', L => { closet(k, .85, 1.1, '#7a5232'); if (L > 4.4) board(k, L - 1.5, 1.5); else board(k, L - 1.0, 1.0); }); k.at(w, 0, 0, PI, () => { locker(k, .72, .95); for (let i = 0; i < 4; i++) paper(k, w - .42 - i * .26, 1.32 + (i % 2) * .1, .2, .26, i % 2 ? '#e8d8a8' : '#dfe4e6'); });
    k.at(w * .52, 0, -D * .62, .2, () => { k.table(0, 0, .8, .6, '#8a6240', '#6a4a30', .72); k.cup(-.18, .72, .05, '#e8e4da'); k.chair(0, .62, PI, '#6a4a30', '#8a6240'); k.sol(0, 0, .4, .3, .75); }); roll(k, w * .5, 2.42, -D + .3, .012, Math.min(2.6, w - .6), '#8a7a5a'); for (let i = 0; i < 4; i++) k.b(w * .5 - .7 + i * .42, 1.98 - (i % 2) * .06, -D + .3, .32, .44 + (i % 2) * .06, .03, ['#5f6b78', '#c9c5b8', '#7a5c50', '#3f4a58'][i]);
  },
});

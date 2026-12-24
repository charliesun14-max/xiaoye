// The two safehouses abroad: a room in Sewoon Sangga that smells of solder, and the last house on the lane. Same shape as HOMES in safe.js.
// Each is a room in the building nearest the place it belongs to. settle(city, spots) finds it once the city is built.
import { floorsOf } from './upstairs.js';
import { Interiors } from './interiors.js';
import { HOMES } from './safe.js';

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

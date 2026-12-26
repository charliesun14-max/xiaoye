// The cooks of the night market, standing at their stalls, and whoever's waiting to be served. The stalls are raised by nightmarket.js.
import { DESIGN } from './rooms.js';
import { KINDS, COOKS, JOBS } from './markettext.js';
import { SIG } from './tasks.js';
import './town.js';

Object.assign(SIG, JOBS);
const PI = Math.PI, TOPS = ['#e8649a', '#3a5a8a', '#d8d4c8', '#2f7a52', '#c8352c', '#23262e', '#e0a83a', '#8a6ad8'];
for (const id of COOKS) DESIGN['xm' + id] = k => { const { w, r, R } = k, K = KINDS[id], [ax, az, ay] = K.at || [0, -.15, 0], Z = z => z - 1.6; k.lamps(1, 1, 2.4, '#fff0d8', '#b8a890', 'none', .14); k.wc = '#4a4a58'; k.doors.push({ x: w / 2, z: 0, yaw: 0, hw: 0, L: w }); k.keeper(w / 2 + ax, Z(az), ay, { pants: '#2a2d38', ...K.look }); k.act(w / 2 + (K.at?.[1] > 1.6 ? ax + .6 : 0), .05, 'main', undefined, { r: 1.7 });
  const n = r() < .3 ? 0 : r() < .55 ? 1 : 2, s = r() < .5 ? 1 : -1; for (let i = 0; i < n; i++) { const x = w / 2 + s * (.75 + i * .68), game = K.game || id === 'balloon'; k.folk(x, .42 + r() * .14, PI + (r() - .5) * .5, K.menu ? i ? r.pick(['eat', 'phone']) : 'stand' : game ? 'look' : r.pick(['stand', 'phone']), { free: 1, top: TOPS[(i * 3 + (R.v || 0)) % 8] }); } };
/** a spot for each of them */
export function marketSpots(street, live) { for (const [id, x, z, yaw, y = 0] of live.stands || []) { const S = Math.sin(yaw), C = Math.cos(yaw); street.add('xm' + id, x + S * .35, z + C * .35, yaw, 3.8, 2.5, { gap: .1, H: 2.6, fy: y }); } }

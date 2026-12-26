// The cotton mill on Yangshupu Road, which is a fight club now. Where everything lies, for the front of the building (land_shanghai.js), the hall (rooms_mill.js) and the fights (ringside.js).
// In room space: x along the front, z from 0 at the front to -D at the back.
export const MILL = { w: 32.4, D: 21.4, H: 10.4, door: { a: 27.9, b: 30.7, q: 3.5 } };
/** the ring: its middle, half its width, and half the width of the way in, which is on the side of the street */
export const RING = { x: 14.2, z: -11.4, h: 3.9, gate: .85 };
/** the corners: whoever you're up against stands at the back on the left, and you stand at the front on the right */
export const CORNER = { them: [-2.7, -2.7], you: [2.6, 2.5] };
/** the changing room, and the way from its curtain to the ring */
export const BOOTH = { x0: .12, x1: 3.6, z0: -5.3, z1: -1.9, a: -4.25, b: -2.95 }, WAY = [[1.7, -3.6], [4.6, -3.6], [13.2, -4.9], [RING.x, -6.4], [RING.x, RING.z + 2.6]];
/** the seats, as in arenaplan.js */
export const SEATS = [];
for (let i = 0; i < 5; i++) SEATS.push({ s: 'X', x0: 6.6 - i * .8, x1: 6.6 - i * .8, z0: -17, z1: -7, y: .3 + i * .4, yaw: Math.PI / 2, i });
for (let i = 0; i < 4; i++) SEATS.push({ s: 'X', x0: 8.4, x1: 20, z0: -17.6 - i * .8, z1: -17.6 - i * .8, y: .3 + i * .4, yaw: 0, i }, { s: 'X', x0: 21.4 + i * .8, x1: 21.4 + i * .8, z0: -17, z1: -7, y: .3 + i * .4, yaw: -Math.PI / 2, i });

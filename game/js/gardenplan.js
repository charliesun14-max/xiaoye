// The walled garden in Shanghai's Old City: where the four pavilions, the pond and the bridge lie. garden.js builds the outsides, rooms_garden.js the insides.
// In room space: x along the front, z from 0 at the front to -D at the back. yaw 0 faces south, towards the square with the lanterns.
const PI = Math.PI;
export const POND = { x0: -130, z0: -143.5, x1: -96, z1: -117.5, y: .16 };
/** a front w long in n bays. d: the bays that are doors. Every opening is [a, b] along the front, from p to q above the floor */
const bays = (w, n, d, o = {}) => Array.from({ length: n }, (_, i) => { const e = w / n, m = (i + .5) * e; return d.includes(i) ? { a: m - 1.05, b: m + 1.05, p: 0, q: 2.9, k: 0, door: 1 } : { a: i * e + .24, b: (i + 1) * e - .24, p: .66, q: 2.9, k: 0, ...o }; });
/** out: the edge of the veranda all round. x z yaw w D H fy: the room. c: the two colors of its neon */
export const HALLS = {
  cnwater: { out: [-120, -137.6, -106, -126], x: -118.5, z: -127.5, yaw: 0, w: 11, D: 8.6, H: 4.15, fy: .7, holes: bays(11, 3, [1]), back: bays(11, 3, []), side: bays(8.6, 3, []), c: ['#35f0d2', '#ffb84a'], sign: 'b10', n: 'Nine Bends Teahouse' },
  cnshadow: { out: [-133.2, -160.2, -92.8, -149], x: -132.4, z: -150.8, yaw: 0, w: 21.6, D: 9, H: 5.1, fy: .54, holes: bays(21.6, 7, [1, 5]), c: ['#ffae3a', '#ff3a2a'], sign: 'b11', n: 'One Lamp Shadow Theater' },
  cnriddle: { out: null, x: -110.4, z: -150.8, yaw: 0, w: 16.8, D: 9, H: 5.1, fy: .54, holes: bays(16.8, 5, [1, 3]), c: ['#ff5aa8', '#ffd04a'], sign: 'b12', n: 'The Hall of Riddles' },
  cnpitch: { out: [-141.2, -141, -132.4, -116], x: -134, z: -116.4, yaw: PI / 2, w: 24.2, D: 6.7, H: 4.5, fy: .54, holes: bays(24.2, 7, [1, 5]), c: ['#4ab4ff', '#ffc24a'], sign: 'b13', n: 'The Pitch-Pot Hall' },
  cncricket: { out: [-93.6, -141, -84.8, -116], x: -92, z: -140.6, yaw: -PI / 2, w: 24.2, D: 6.7, H: 4.5, fy: .54, holes: bays(24.2, 7, [1, 5]), c: ['#7dff8a', '#ff9a3a'], sign: 'b14', n: 'The House of Autumn Voices' },
};
/** the crooked bridge, corner by corner, and the landing in front of the teahouse */
export const BENDS = [[-130.6, -121.5], [-125, -121.5], [-125, -125.5], [-120, -125.5], [-120, -121.1], [-114, -121.1], [-114, -123.9], [-108, -123.9], [-108, -120.7], [-102, -120.7], [-102, -124.5], [-95.4, -124.5]];
export const LAND = [-114.2, -126.1, -111.8, -124.6];
export const DECK = .66;
/** the shadow theater: the screen (its middle, how big it is, how high it starts), and the racks the puppets hang on: [x, z, yaw, length] */
export const SHOW = { x: 10.8, z: -6.7, w: 5.2, h: 2.6, y: 1.0, racks: [[.1, -6.6, PI / 2, 3.4], [21.5, -5.6, -PI / 2, 3.6]] };
/** the lanterns with riddles under them: [x, z, how high] */
export const SLIPS = Array.from({ length: 24 }, (_, i) => [1.9 + (i % 8) * 1.857 + (i >> 3) % 2 * .3, [-1.9, -3.9, -5.9][i >> 3], 1.98 + (i * 7 % 5) * .07]);
/** the pitch-pot lanes: where you stand (x), your lane (z) and the other one, half its width, where the screen behind the pot is, and how far away the pot can be */
export const LANE = { x: 16.6, x0: 10.4, z: -4.75, z2: -2.0, h: .95, d: [3.2, 4.1, 5.1] };
/** the ring the crickets meet in */
export const PIT = { x: 12.1, z: -3.35, y: .96, r: .22 };

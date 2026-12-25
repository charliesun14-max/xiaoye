// Where Riverside Row lies: four buildings side by side on a deck in the river, north of the helicopter pier. The same place in all three cities.
// From south to north: cars, clothes, a passage out to the terrace over the water, model guns, and the movie theater. row.js builds the outside, rooms_row.js and rooms_movie.js the inside.
import { CITY } from './where.js';
const PI = Math.PI;
/** the deck, the two ways onto it (the one in the south is for cars), and how high it is */
export const ROW = { x0: -440, x1: -384, z0: -152, z1: -62 }, GATES = [[-116, -108], [-70.2, -63.6]], RY = .14;
/** the rooms. Fronts look at the promenade, so x runs north from the southern corner and z runs out to the promenade */
export const SHOPS = {
  motors: { x: -397, z: -66, w: 22, D: 20, H: 6.2, top: 7.2, big: 1 },
  loom: { x: -399, z: -92, w: 15, D: 17, H: 4.8, top: 9.4 },
  guns: { x: -399, z: -111, w: 12, D: 25, H: 3.9, top: 4.6 },
  movie: { x: -399, z: -127, w: 22, D: 34, H: 9.5, top: 12.6, big: 1 },
};
export const YAW = PI / 2;
/** what a car you have just bought stands on, and which way it points */
export const BAY = { x: -389.6, z: -66.9, h: PI / 2 };
/** the platform with something fast on it */
export const STAGE = { x: -388.9, z: -84.6, r: 3.1 };
export const NAMES = {
  taipei: { row: ['河岸街', 'Riverside Row'], motors: ['夜路車業', 'Nightroad Motors'], loom: ['夜織', 'Nightweave'], guns: ['鐵鶴模型', 'Steel Crane Models'], movie: ['銀燈戲院', 'Silver Lantern Cinema'] },
  seoul: { row: ['강변거리', 'Riverside Row'], motors: ['밤길 모터스', 'Nightroad Motors'], loom: ['밤직물', 'Nightweave'], guns: ['강철학 모형', 'Steel Crane Models'], movie: ['은등극장', 'Silver Lantern Cinema'] },
  shanghai: { row: ['江边街', 'Riverside Row'], motors: ['夜路汽车', 'Nightroad Motors'], loom: ['夜织', 'Nightweave'], guns: ['铁鹤模型', 'Steel Crane Models'], movie: ['银灯影院', 'Silver Lantern Cinema'] },
}[CITY];
/** a room's corner in the world: u along the front from the south, v in from the front */
export const spot = (k, u, v) => { const S = SHOPS[k]; return [S.x - v, S.z - u]; };
/** a place in a room, in the world */
export const place = (R, x, z) => [R.x + R.tx * x + R.nx * z, R.z + R.tz * x + R.nz * z];

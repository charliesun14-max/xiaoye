// The cruise ship, on paper: where she lies, how high every deck is, and which cabin is where.
// X runs across her, + towards the quay. s runs forward from the stern. World: x = SX + X, z = SZ - s. She never moves: when she sails, the city does (see voyage.js).
/** the stage of the Lotus Theater: how deep, how high, half the width you look through, how high that is, and the row and seat that's yours */
export const STAGE = { d: 7, y: 1, hw: 8.4, hi: 5.5, row: -11.2, seat: 1.56 };
export const SX = -400, SZ = -306, W = 20, LEN = 250, PITCH = 3.6;
/** the floor of a deck. 1 is under the water, 2 is where you come aboard, 12 is open to the sky */
export const deckY = d => d <= 1 ? -3.2 : d === 2 ? .42 : 4.1 + (d - 3) * PITCH;
export const at = (X, s) => [SX + X, SZ - s];
export const NAME = { en: 'Ten Thousand Lanterns', zh: '萬燈號' };
/** the two blocks of lifts: from, to. The shaft stands in the middle, with doors at both ends */
export const CORE = [[98, 110], [158, 170]];
/** what is solid round a shaft: half its width, and where it starts and ends */
export const shaft = i => ({ hw: 2.7, a: CORE[i][0] + 3.4, b: CORE[i][1] - 3.4 });
/** cabin decks, the two passages on each, and how far a cabin and its balcony reach out */
export const CAB = { d0: 6, d1: 11, in: 11, out: 12.9, wall: 18.2, cell: 4 };
/** how far aft each deck reaches: they step back one after the other */
export const aft = d => d >= 12 ? 18.5 : 6 + (d - 6) * 2;
/** the doors on the quay side */
export const DOOR = { s: 84, hw: 1.9 };
/** runs of cabins along one side: [from, to] */
export const RUNS_OUT = [[26, 98], [98, 110], [110, 158], [158, 170], [170, 198]];
export const RUNS_IN = [[26, 98], [110, 158], [170, 198]];
/** the penthouse: decks 10 and 11, quay side, from the bow lifts to the bow. X0 to X1 across her, s0 to s1 along her. mid: where the hall that's two decks high starts. up: how far out the upper floor goes, before the terrace. door: the front door, and the way straight through. st: the middle of the stairs */
/** the opening between the atrium on deck 2 and Lantern Street: half its width, where it begins and ends, and its middle */
/** the atrium's tall windows on the quay side: from, to (along the ship), how many panes */
export const WINS = [[75.9, 81.4, 4], [87.5, 96.7, 7]];
export const WELL = { X: 2.1, s0: 79, s1: 87, s: 83 };
/** the curved front of deck d: u 0 is the quay side, 1 the sea side, w meters in from the glass. [X, s] */
export const prow = (d, u, w = 0) => { const a = u * Math.PI, R0 = d >= 10 ? 20.2 : 20; return [Math.cos(a) * (R0 - w), 198 + (d - 5) * -.5 + Math.pow(Math.sin(a), .75) * (15 - (d - 5) * .9 - w)]; };
export const PENT = { d: 10, X0: 2.04, X1: 19.9, s0: 170.02, mid: 184, s1: 197.94, up: 14.1, door: 11.95, st: 3.3 };
/** is this side of this deck, forward of the bow lifts, part of it? */
export const penthouse = (d, sd) => sd > 0 && d >= PENT.d && d <= CAB.d1;
export const cells = ([a, b]) => { const n = Math.round((b - a) / CAB.cell); return Array.from({ length: n }, (_, i) => [a + i * CAB.cell, a + (i + 1) * CAB.cell]); };
/** half as wide as she is at s, at height y */
export function beam(s, y) {
  const f = Math.min(1, Math.max(0, y / 11.3)) ** .7; if (s < 12) { const q = 1 - s / 12; return 20 - q * q * (2.6 + 2.4 * (1 - f)); }
  const top = s <= 196 ? 20 : 20 * Math.max(0, 1 - ((s - 196) / 54) ** 2.1), low = s <= 172 ? 20 : 20 * Math.max(0, 1 - ((s - 172) / 68.5) ** 1.75); return low + (top - low) * f;
}
/** the two diving towers: how far out, how far from the stern, and which way their boards point (inwards and towards the bow) */
export const DIVE = { x: 5.6, s: 4.6, u: .64, v: .768 };
/** the pool deck after dark (deckband.js): the floor that lights up, your place on it, where everybody else dances, and the drum kit */
export const PARTY = { x: 4.4, s0: 140, s1: 147.6, me: [0, 143.9], kit: [0, 153.6], spots: [[-2.7, 141.6], [2.7, 141.8], [-3.3, 144.6], [3.4, 144.9], [-1.7, 146.6], [1.9, 146.7]] };

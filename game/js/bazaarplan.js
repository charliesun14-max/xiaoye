// Where the rows of food stalls are in Seoul and Shanghai, for everybody who needs to know: bazaar.js puts them up, sim.js sends people there, the map marks them.
import { CITY } from './where.js';
/** z: 1 if it runs along z, 0 if it runs along x · c: its middle line · a, b: from and to · out: how far out the backs of the stalls are · step: how far apart they stand */
export const PLAN = { seoul: { z: 1, c: -351.6, a: 128, b: 217, out: 6.6, step: 7.6 }, shanghai: { z: 0, c: 170, a: 14, b: 94, out: 7.6, step: 6.7 } }[CITY];
/** the middle of it, and how far it goes each way */
export const FOODSTREET = PLAN && { x: PLAN.z ? PLAN.c : (PLAN.a + PLAN.b) / 2, z: PLAN.z ? (PLAN.a + PLAN.b) / 2 : PLAN.c, rx: PLAN.z ? 9 : (PLAN.b - PLAN.a) / 2 + 3, rz: PLAN.z ? (PLAN.b - PLAN.a) / 2 + 3 : 8.5 };

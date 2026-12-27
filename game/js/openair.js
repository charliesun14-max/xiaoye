// Things to do out in the street with the people who do them every night. Ask any of them, and they make room for you.
import { Angling } from './angling.js';
import { Aunties } from './aunties.js';
import { Chess } from './chess.js';
import { Arms, armTables } from './arms.js';
import { Sky, skyStalls } from './sky.js';
import { Kick, kickRings } from './kick.js';
import { Cups, cupMen } from './cups.js';
import { Punch, punchers } from './punch.js';
import { Busk } from './busk.js';
import { Wall } from './wallclimb.js';
import { deskAt } from './climbdesk.js';
import { Skate } from './skater.js';
import { skateSpots } from './skatedesk.js';
import { Kites } from './kite.js';
import { kiteSpots } from './kitedesk.js';
import { Jets } from './jets.js';
import { jetSpots } from './jetdesk.js';
import { Mural } from './mural.js';
import { Laser } from './laser.js';
import { Pool } from './pool.js';
import { Pops } from './pops.js';
import { Karts } from './kart.js';
import { kartSpots } from './kartdesk.js';
import { Birds } from './bird.js';
import { birdSpots } from './birddesk.js';
import { paintSpots } from './muraldesk.js';
import './laserdesk.js';
import { marketSpots } from './marketdesk.js';
import { solids } from './plan.js';
import { STANDS } from './pudongplan.js';
import { lawnSpots } from './lawns.js';
import { CITY } from './where.js';

export const openSpots = street => { lawnSpots(street); armTables(street); skyStalls(street); kickRings(street); cupMen(street); punchers(street); deskAt(street); skateSpots(street); kiteSpots(street); jetSpots(street); paintSpots(street); kartSpots(street); birdSpots(street); marketSpots(street, street.live); if (CITY === 'shanghai') for (const [k, x, z, a, w, D, o] of STANDS) { const c = Math.abs(Math.cos(a)) > .5, hw = (c ? w : D) / 2, hd = (c ? D : w) / 2; if (!solids.some(s => s.x0 < x + hw && s.x1 > x - hw && s.z0 < z + hd && s.z1 > z - hd && s.h > .3)) street.add(k, x, z, a, w, D, o); } };

/** which spot offers what */
const WHERE = { xfish: ['fish'], xdance: ['aunties'], xarm: ['arm'], xchess: ['chess'], xsky: ['sky'], xkick: ['kick'], xcups: ['cups'], xpunch: ['punch'], xbusker: ['busk'], xclimb: ['wall'], xskate: ['skate'], xkite: ['kite'], xjets: ['jets'], xpaint: ['mural'], laser: ['laser'], cues: ['cue'], xmballoon: ['pops'], xkart: ['kart'], xbird: ['bird'] };
export class OpenAir {
  constructor(A) { this.A = A; this.all = { fish: new Angling(A), aunties: new Aunties(A), arm: new Arms(A), chess: new Chess(A), sky: new Sky(A), kick: new Kick(A), cups: new Cups(A), punch: new Punch(A), busk: new Busk(A), wall: new Wall(A), skate: new Skate(A), kite: new Kites(A), jets: new Jets(A), mural: new Mural(A), laser: new Laser(A), cue: new Pool(A), pops: new Pops(A), kart: new Karts(A), bird: new Birds(A) }; Object.assign(A.more, this.all); }
  /** one more thing to say to people at a spot */
  offers(o, R, close) { return (WHERE[R.key] || []).map(k => { const q = this.all[k].offer(R); return q && { hot: this.A.walk.jobs?.quests?.act.some(j => { const s = j.def.steps[j.i]; return s?.k === 'play' && s.g === k; }) ? 1 : .3, t: q.t, f: () => { close(o); q.f(); } }; }).filter(Boolean); }
}

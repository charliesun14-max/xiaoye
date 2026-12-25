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

export const openSpots = street => { armTables(street); skyStalls(street); kickRings(street); cupMen(street); punchers(street); };

/** which spot offers what */
const WHERE = { xfish: ['fish'], xdance: ['aunties'], xarm: ['arm'], xchess: ['chess'], xsky: ['sky'], xkick: ['kick'], xcups: ['cups'], xpunch: ['punch'], xbusker: ['busk'] };
export class OpenAir {
  constructor(A) { this.A = A; this.all = { fish: new Angling(A), aunties: new Aunties(A), arm: new Arms(A), chess: new Chess(A), sky: new Sky(A), kick: new Kick(A), cups: new Cups(A), punch: new Punch(A), busk: new Busk(A) }; Object.assign(A.more, this.all); }
  /** one more thing to say to people at a spot */
  offers(o, R, close) { return (WHERE[R.key] || []).map(k => { const q = this.all[k].offer(R); return q && { hot: this.A.walk.jobs?.quests?.act.some(j => { const s = j.def.steps[j.i]; return s?.k === 'play' && s.g === k; }) ? 1 : .3, t: q.t, f: () => { close(o); q.f(); } }; }).filter(Boolean); }
}

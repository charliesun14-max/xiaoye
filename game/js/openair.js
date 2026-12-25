// Things to do out in the street with the people who do them every night. Ask any of them, and they make room for you.
import { Angling } from './angling.js';
import { Aunties } from './aunties.js';
import { Chess } from './chess.js';
import { Arms, armTables } from './arms.js';
import { Sky, skyStalls } from './sky.js';

export const openSpots = street => { armTables(street); skyStalls(street); };

/** which spot offers what */
const WHERE = { xfish: ['fish'], xdance: ['aunties'], xarm: ['arm'], xchess: ['chess'], xsky: ['sky'] };
export class OpenAir {
  constructor(A) { this.A = A; this.all = { fish: new Angling(A), aunties: new Aunties(A), arm: new Arms(A), chess: new Chess(A), sky: new Sky(A) }; Object.assign(A.more, this.all); }
  /** one more thing to say to people at a spot */
  offers(o, R, close) { return (WHERE[R.key] || []).map(k => { const q = this.all[k].offer(R); return q && { hot: .3, t: q.t, f: () => { close(o); q.f(); } }; }).filter(Boolean); }
}

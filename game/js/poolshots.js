// Ten shots somebody sets up for you, from one that anybody can make to one you'll dream about. Only numbers: tools/pool.mjs looks for a way to make every one of them.
// c: where the cue ball is. b: the others. in: which have to go down, all with one shot. no: which can't. rail: how many cushions the cue ball needs first.
import { HX, HZ, BR } from './poolplan.js';
const D = BR * 2 + .0006, J = .036; // nearly in: a ball that's hanging over a corner
export const SHOTS = [
  { n: 'Straight in', t: 'One ball, one pocket, one line. If you can\'t make this one, put the cue down.', c: [-.1, -.075], b: [[1, .6, .27]], in: [1] },
  { n: 'Thin as paper', t: 'Hardly touch it. If you hear it, you hit too much of it.', c: [.32, .1], b: [[2, .74, .47]], in: [2] },
  { n: 'Two for one', t: 'Two of them are asleep over the pockets on that side. Wake them both up.', c: [-.25, -.05], b: [[3, HX - J, HZ - J], [4, HX - J, -HZ + J]], in: [3, 4] },
  { n: 'The little train', t: 'Three in a row. You only touch the first one. The last one has to fall.', c: [-.35, -.2], b: [[5, .2, .078], [6, .2 + D * .894, .078 + D * .447], [7, .2 + D * 1.788, .078 + D * .894]], in: [7] },
  { n: 'Off the wall', t: 'You can\'t get there from here. So send it to the wall, and it\'ll come back to the pocket behind you.', c: [.711, -.093], b: [[1, .564, -.346]], in: [1], hole: 4 },
  { n: 'The long way', t: 'There\'s a fence. Go round it: a cushion first, and then the ball.', c: [-.6, .2], b: [[8, .7, .5], [9, -.05, .36], [10, -.05, .425], [11, -.05, .49], [12, -.05, .555], [13, -.05, .295], [14, -.05, .23]], in: [8], rail: 1 },
  { n: 'Through the gate', t: 'There\'s a ball and a half between those two. Go through, and don\'t touch either of them.', c: [-.32, -.17], b: [[2, .62, .24], [9, .88, .508], [15, .98, .332]], in: [2], still: [9, 15] },
  { n: 'Follow me', t: 'Put the first one in, and send the white after it. The second one\'s waiting.', c: [.1, -.02], b: [[3, .55, .205], [4, HX - J, HZ - J]], in: [3, 4] },
  { n: 'Come back', t: 'Put it in, and then bring the white all the way home to the other one. Hit it low.', c: [.45, .045], b: [[5, .8, .22], [6, -HX + J, -HZ + J]], in: [5, 6] },
  { n: 'One for each', t: 'Two in the middle, two over the pockets. One shot, and both of the far ones have to fall.', c: [-.63, -.015], b: [[1, .06, -D / 2], [2, .06, D / 2], [4, HX - J, -HZ + J], [6, HX - J, HZ - J]], in: [4, 6] },
];
/** did it work? T: the table after the shot. was: where everything stood */
export function made(S, T, was) { if (T.down.includes(0)) return 0; if (!S.in.every(n => T.down.includes(n))) return 0; if (S.hole !== undefined && T.ball(S.in[0]).hole !== S.hole) return 0; if (S.rail && !(T.rail0 >= S.rail)) return 0; if (S.still) for (const n of S.still) { const b = T.ball(n), w = was.find(q => q[0] === n); if (!b.on || Math.hypot(b.x - w[1], b.z - w[2]) > .002) return 0; } return 1; }

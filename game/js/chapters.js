// The whole story in order: a prologue, seven acts and an epilogue. The words are in missions.js (the first five), acts1.js and acts2.js.
//
// S.fam.x is how many missions are done, and S.fam.xv says which numbering that is. Don't compare x with a number: ask past(V, 'lamp').
// Acts One to Five are the five floors. On each: three favors, with a mission after the first and one after the second; then the captain, the vote, and the big one.
import { MISSIONS as OLD, FOLK as FOLK0 } from './missions.js';
import * as A from './acts1.js';
import * as B from './acts2.js';

const more = (m, ...steps) => ({ ...m, do: V => [...m.do(V), ...steps] });
/** act, id, the mission, and what has to be true before it starts: [votes, favors done on the next floor] */
const L = [
  [1, 'truck', A.truck, [0, 1]], [1, 'boat', A.boat, [0, 2]], [1, 'lamp', OLD[0], [1, 0]],
  [2, 'wedding', A.wedding, [1, 1]], [2, 'names', A.names, [1, 2]], [2, 'padlocks', more(OLD[1], ['home', 'temple']), [2, 0]],
  [3, 'gas', A.gas, [2, 1]], [3, 'nightboat', A.nightboat, [2, 2]], [3, 'envelopes', OLD[2], [3, 0]],
  [4, 'banker', B.banker, [3, 1]], [4, 'lap', B.lap, [3, 2]], [4, 'families', OLD[3], [4, 0]],
  [5, 'fare', B.fare, [4, 1]], [5, 'doctor', B.doctor, [4, 2]], [5, 'ninth', OLD[4], [5, 0]],
  [7, 'four', B.four], [7, 'stairs', B.stairs], [7, 'river', B.river], [7, 'gao', B.gao],
];
export const MISSIONS = L.map(([act, id, m, need]) => ({ ...m, act, id, need }));
export const AT = Object.fromEntries(MISSIONS.map((m, i) => [m.id, i]));
/** that one is behind you */
export const past = (V, id) => (V.x || 0) > AT[id];
/** the missions of Act Seven start here */
export const SEVEN = AT.four;
export const FOLK = { ...FOLK0, ...A.FOLK1, ...B.FOLK2 };
export const SPOTS = { ...A.SPOTS1, ...B.SPOTS2 };

export const ACTS = [
  { zh: '序幕', en: 'Prologue', t: 'The wharf', l: 'A man you\'ve never met gives you his gun, and then he dies.', c: '#ff3a4a' },
  { zh: '第一幕', en: 'Act One', t: 'The Door', l: 'Your mother ran this floor. They still set a place for her.', c: '#ff5a3a' },
  { zh: '第二幕', en: 'Act Two', t: 'The Thread', l: 'Nine hundred people have new names because of this family.', c: '#ff4fb0' },
  { zh: '第三幕', en: 'Act Three', t: 'The Stove', l: 'Everybody has to eat. Pan knows that, too.', c: '#ffb01c' },
  { zh: '第四幕', en: 'Act Four', t: 'The Table', l: 'Six hundred families owe this floor money.', c: '#2fe0ff' },
  { zh: '第五幕', en: 'Act Five', t: 'The Shadow', l: 'Somebody here already knows who you are.', c: '#9a6aff' },
  { zh: '第六幕', en: 'Act Six', t: 'Elephant Mountain', l: 'He taught you how to fly a kite up here.', c: '#ff7a4a' },
  { zh: '第七幕', en: 'Act Seven', t: 'Before sunrise', l: 'They were supposed to come at four. They\'re early.', c: '#ff3a4a' },
  { zh: '尾聲', en: 'Epilogue', t: 'Morning', l: '', c: '#ffd0a0' },
];
/** which act this is */
export const actOf = V => !V.ph ? 0 : V.ph >= 9 ? 8 : V.ph === 4 ? 7 : V.ph === 3 ? 6 : Math.min(5, 1 + Math.floor((V.x || 0) / 3));
/** a game saved when there were five missions, not nineteen */
export function migrate(V) {
  if (V.xv === 2) return; V.xv = 2; if (V.ph === undefined || !V.ph) return; const k = V.x ?? Math.min(5, V.ph > 1 ? 5 : V.rank || 0), r = V.rank || 0; if (V.ph >= 3) V.x = SEVEN; else if (k >= 5) V.x = SEVEN; else if (r > k) V.x = k * 3 + 2; else { V.x = k * 3; V.xi = 0; }
}

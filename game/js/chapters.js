// The whole story in order: a prologue, nine acts and an epilogue, over eight nights and in three cities. The words are in missions.js, acts1.js and acts2.js (Taipei), seoul.js and shanghai.js.
//
// S.fam.x is how many missions are done, and S.fam.xv says which numbering that is. Don't compare x with a number: ask past(V, 'lamp').
// Five of the acts are the five floors. On each: three favors, with a mission after the first and one after the second; then the captain, the vote, and the big one.
// Between the second floor and the third you're in Seoul, and between the fourth and the fifth in Shanghai. Nobody votes while you're away.
import { MISSIONS as OLD, FOLK as FOLK0 } from './missions.js';
import * as A from './acts1.js';
import * as B from './acts2.js';
import * as KR from './seoul.js';
import * as CN from './shanghai.js';
import { CITY } from './where.js';

const more = (m, ...steps) => ({ ...m, do: V => [...m.do(V), ...steps] });
/** act, id, the mission, what has to be true before it starts: [votes, favors done on the next floor], and what time of night it is */
const L = [
  [1, 'truck', A.truck, [0, 1], 21.4], [1, 'boat', A.boat, [0, 2], 22.6], [1, 'lamp', OLD[0], [1, 0], 23.8],
  [2, 'wedding', A.wedding, [1, 1], 24.6], [2, 'names', A.names, [1, 2], 25.4], [2, 'padlocks', more(OLD[1], ['home', 'temple']), [2, 0], 26.4],
  [3, 'laundry', KR.laundry, [2, 0], 20.9], [3, 'caller', KR.caller, [2, 0], 22.8], [3, 'lathe', KR.lathe, [2, 0], 24.4], [3, 'cold', KR.cold, [2, 0], 27], [3, 'bridge', KR.bridge, [2, 0], 28],
  [4, 'gas', A.gas, [2, 1], 21.2], [4, 'nightboat', A.nightboat, [2, 2], 22.6], [4, 'envelopes', OLD[2], [3, 0], 23.8],
  [5, 'banker', B.banker, [3, 1], 24.8], [5, 'lap', B.lap, [3, 2], 25.8], [5, 'families', OLD[3], [4, 0], 26.8],
  [6, 'lane', CN.lane, [4, 0], 20.9], [6, 'ferry', CN.ferry, [4, 0], 24.9], [6, 'payroll', CN.payroll, [4, 0], 25.6], [6, 'minutes', CN.minutes, [4, 0], 27], [6, 'clock', CN.clock, [4, 0], 29.2],
  [7, 'fare', B.fare, [4, 1], 21.6], [7, 'doctor', B.doctor, [4, 2], 23], [7, 'ninth', OLD[4], [5, 0], 24.6],
  [9, 'four', B.four, 0, 27], [9, 'stairs', B.stairs, 0, 27.8], [9, 'river', B.river, 0, 28.6], [9, 'gao', B.gao, 0, 29.2],
];
/** city: where you have to be when it starts. The first of each trip starts at home, with a phone call */
const ABROAD = { 3: 'seoul', 6: 'shanghai' }, FROM = { laundry: 1, lane: 1 };
export const MISSIONS = L.map(([act, id, m, need, at]) => ({ ...m, act, id, need: need || undefined, at, city: FROM[id] ? 'taipei' : ABROAD[act] || 'taipei' }));
export const AT = Object.fromEntries(MISSIONS.map((m, i) => [m.id, i]));
/** that one is behind you */
export const past = (V, id) => (V.x || 0) > AT[id];
/** the last act starts here */
export const SEVEN = AT.four;
/** the first mission of each floor. Two missions in, its captain will see you */
export const FLOOR1 = [AT.truck, AT.wedding, AT.gas, AT.banker, AT.fare];
export const FOLK = { ...FOLK0, ...A.FOLK1, ...B.FOLK2, ...KR.FOLK_SEOUL, ...CN.FOLK_SHANGHAI };
/** places outside, by name. Only the ones in this city */
export const SPOTS = { seoul: KR.SPOTS_SEOUL, shanghai: CN.SPOTS_SHANGHAI }[CITY] || { ...A.SPOTS1, ...B.SPOTS2 };

export const ACTS = [
  { zh: '序幕', en: 'Prologue', t: 'The wharf', l: 'A man you\'ve never met gives you his gun, and then he dies.', c: '#ff3a4a' },
  { zh: '第一幕', en: 'Act One', t: 'The Door', l: 'Your mother ran this floor. They still set a place for her.', c: '#ff5a3a' },
  { zh: '第二幕', en: 'Act Two', t: 'The Thread', l: 'Nine hundred people have new names because of this family.', c: '#ff4fb0' },
  { zh: '第三幕', en: 'Act Three', t: 'Borrowed money', l: 'Seoul. A woman who presses suits was paid to kill your mother, and didn\'t.', c: '#6fb7ff' },
  { zh: '第四幕', en: 'Act Four', t: 'The Stove', l: 'Everybody has to eat. Pan knows that, too.', c: '#ffb01c' },
  { zh: '第五幕', en: 'Act Five', t: 'The Table', l: 'Six hundred families owe this floor money.', c: '#2fe0ff' },
  { zh: '第六幕', en: 'Act Six', t: 'Payroll', l: 'Shanghai. Everybody Pan ever paid is written down, and it\'s inside a wall.', c: '#ffb36b' },
  { zh: '第七幕', en: 'Act Seven', t: 'The Shadow', l: 'Somebody here already knows who you are.', c: '#9a6aff' },
  { zh: '第八幕', en: 'Act Eight', t: 'Elephant Mountain', l: 'He taught you how to fly a kite up here.', c: '#ff7a4a' },
  { zh: '第九幕', en: 'Act Nine', t: 'Before sunrise', l: 'They were supposed to come at four. They\'re early.', c: '#ff3a4a' },
  { zh: '尾聲', en: 'Epilogue', t: 'Morning', l: '', c: '#ffd0a0' },
];
/** the mountain and the last act, by number: the only two that don't go by which mission is next */
export const HILL = 8, LASTACT = 9;
/** which act this is */
export const actOf = V => !V.ph ? 0 : V.ph >= 9 ? LASTACT + 1 : V.ph === 4 ? LASTACT : V.ph === 3 ? HILL : Math.min(HILL - 1, MISSIONS[V.x || 0]?.act ?? HILL - 1);
/** games saved when there were five missions, and then nineteen */
const V2 = ['truck', 'boat', 'lamp', 'wedding', 'names', 'padlocks', 'gas', 'nightboat', 'envelopes', 'banker', 'lap', 'families', 'fare', 'doctor', 'ninth', 'four', 'stairs', 'river', 'gao'];
export function migrate(V) {
  if (V.xv !== 2 && V.xv !== 3) { V.xv = 2; if (V.ph) { const k = V.x ?? Math.min(5, V.ph > 1 ? 5 : V.rank || 0), r = V.rank || 0; if (V.ph >= 3 || k >= 5) V.x = 15; else if (r > k) V.x = k * 3 + 2; else { V.x = k * 3; V.xi = 0; } } }
  if (V.xv === 2) { V.xv = 3; if (!V.ph) return; const x = V.x || 0, k = x > 18 ? MISSIONS.length : AT[V2[x]]; if (x > 18 || V.ph > 2) { V.x = k; V.stay = 1; /* they never left Taipei */ return; } V.x = k; /* past the second floor already: Seoul comes next, then Shanghai, and then back to where you were */ if (x > 5) { V.skip = k; V.x = AT.laundry; V.xi = 0; } }
}
/** you've finished one of the trips a save from before them had to go back for */
export function rejoin(V) { if (V.skip === undefined) return; if (V.x === AT.gas) V.x = V.skip > AT.families ? AT.lane : Math.max(V.skip, V.x); else if (V.x === AT.fare) V.x = Math.max(V.skip, V.x); else return; if (V.x !== AT.lane) delete V.skip; }

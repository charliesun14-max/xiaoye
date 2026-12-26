// Who's in the street, in the city you're in. In Taipei this does nothing. In Seoul and Shanghai it takes the Taipei people, jobs, news and small talk
// out of the shared tables and puts that city's in, before anything is built. The words are in people_seoul.js and people_shanghai.js.
import { MEALS } from './markettext.js';
import { CITY } from './where.js';
import { PEOPLE } from './story.js';
import { PLACES } from './places.js';
import { LIFE, KIN, STREET } from './life.js';
import { SIG, AT, TOTAL, ERR, HELLO, AGAIN, WAITING } from './tasks.js';
import { ROLE } from './jobtext.js';
import { TALES, RESPECT, MURMUR } from './tales.js';
import { NEWS, NIGHT } from './news.js';
import { ECHO, FOLLOW } from './trace.js';
import './beats.js';
import * as KR from './people_seoul.js';
import * as CN from './people_shanghai.js';
import * as HEARD from './news_abroad.js';
import { TALES_SEOUL, TALES_SHANGHAI, TURN_ABROAD } from './tales_abroad.js';
import { TURN, SECOND } from './turns.js';
import * as MORE from './turns_abroad.js';
import { SPOTS_SEOUL } from './seoul.js';
import { SPOTS_SHANGHAI } from './shanghai.js';
import { rng } from './core.js';
import { winter } from './dress.js';
import { openSpot, ground } from './actors.js';

const all = (M, s) => Object.fromEntries(['PEOPLE', 'SIG', 'ERRANDS', 'TOWN', 'ROLES', 'KEEP', 'SURNAMES', 'GIVEN', 'TITLES', 'SERVE'].map(k => [k, M[`${k}_${s}`]]));
export const TOWNS = { seoul: { ...all(KR, 'SEOUL'), SPOTS: SPOTS_SEOUL }, shanghai: { ...all(CN, 'SHANGHAI'), SPOTS: SPOTS_SHANGHAI } };
export const TOWN = TOWNS[CITY] || null;
/** the Taipei people keep their entries, because the story phones them. They aren't in the street */
export const AWAY = TOWN ? Object.keys(PEOPLE) : [];

const h = s => { let v = 2166136261; for (let i = 0; i < s.length; i++) { v ^= s.charCodeAt(i); v = Math.imul(v, 16777619); } return v >>> 0; };
const wipe = o => { for (const k in o) delete o[k]; }, fill = (l, m) => { l.length = 0; l.push(...m); };
/** names for strangers, the way they're said here: family name first */
export const names = T => { const l = []; T.SURNAMES.forEach((s, i) => { T.TITLES.forEach(t => l.push(`${t} ${s}`)); for (let j = 0; j < 4; j++) l.push(`${s} ${T.GIVEN[(i * 4 + j * 7) % T.GIVEN.length]}`); }); const r = rng(42); for (let i = l.length - 1; i > 0; i--) { const j = r.int(0, i); [l[i], l[j]] = [l[j], l[i]]; } return [...new Set(l)]; };
export const NAMED = TOWN ? names(TOWN) : null;
const FOOD = new Set(['noodle tea breakfast betel hotpot cafe fruit lan bar cookery sushi icecream bakery teahouse xcart xdine'.split(' '), ...MEALS.map(k => 'xm' + k)]);

if (TOWN) {
  const T = TOWN; for (const [k, [x, z]] of Object.entries(T.SPOTS)) { AT[k] = [x, z]; AT[k + '^'] = [x, 14, z]; }
  for (const o of [SIG, TALES, NEWS, NIGHT, ECHO, FOLLOW]) wipe(o);
  Object.assign(SIG, T.SIG); Object.assign(TALES, CITY === 'seoul' ? TALES_SEOUL : TALES_SHANGHAI); wipe(TURN); Object.assign(TURN, TURN_ABROAD, MORE['TURN_' + CITY.toUpperCase()]); wipe(SECOND); Object.assign(SECOND, MORE['SECOND_' + CITY.toUpperCase()]); Object.assign(NEWS, HEARD['NEWS_' + CITY.toUpperCase()]); Object.assign(NIGHT, HEARD['NIGHT_' + CITY.toUpperCase()]); Object.assign(PEOPLE, T.PEOPLE);
  for (const k in T.PEOPLE) { const s = T.PEOPLE[k].at, [x, z, en] = T.SPOTS[s]; PLACES['t:' + k] = { id: 't:' + k, zh: '', en, ring: [x, z], npc: [x, z], face: 0, spot: s }; PEOPLE[k] = { ...T.PEOPLE[k], look: winter(T.PEOPLE[k].look), at: 't:' + k }; }
  fill(TOTAL, T.ERRANDS.map((_, i) => `C${i}:0`)); ERR.town = T.ERRANDS;
  fill(HELLO, T.TOWN.hello); fill(AGAIN, T.TOWN.again); fill(WAITING, T.TOWN.waiting); fill(ROLE, T.ROLES); fill(RESPECT, [[], [], [], [], []].map(() => T.TOWN.again));
  fill(MURMUR, [[], [], [], [], []]);
  for (const k in STREET) fill(STREET[k], T.TOWN.street);
  fill(KIN, NAMED.slice(0, 16));
  let i = 0; for (const k in LIFE) { const L = LIFE[k]; if (L.own || !L.hi.length && !T.SERVE[k]) continue; const l = T.KEEP[FOOD.has(k) ? 'f' : 's'], a = i++; const q = { ...L, hi: !L.hi.length ? [] : [l[a % l.length], l[(a * 3 + 1) % l.length]].filter((v, j, m) => m.indexOf(v) === j) }; if (T.SERVE[k]) { q.do = T.SERVE[k][0]; q.say = [T.SERVE[k][1]]; } if (/^(Mr|Mrs|Ms|Miss|Dr|Doctor|Master|Old|Uncle|Auntie|Grandpa|Grandma|Ah-|Hsiao|Teacher|Teller|Doorman)|^[A-Z][a-z]+$/.test(L.n || '')) q.n = NAMED[h(k) % NAMED.length]; LIFE[k] = q; }
}
/** once the ground is there: everybody a few steps from their spot and from each other, looking at the road */
export function settle(npcs) {
  if (!TOWN) return; for (const k of AWAY) if (npcs[k]) { npcs[k].position.set(9e3, -400, 9e3); npcs[k].visible = false; }
  const got = []; for (const k in TOWN.PEOPLE) { const m = npcs[k], [x, z, , , Y] = TOWN.SPOTS[TOWN.PEOPLE[k].at]; let p = [x, z]; for (let i = 0; i < 24; i++) { p = openSpot(x, z, 7 + i * .5, h(k) % 9973 + i); if (got.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 3) && (Y === undefined || Math.abs(ground(...p) - Y) < 1)) break; } got.push(p); /* down by the stream, not up on the road */ m.position.set(p[0], ground(...p), p[1]); m.userData.face = m.rotation.y = Math.atan2(x - p[0], z - p[1]); const P = PLACES['t:' + k]; P.npc = p; P.ring = [x, z]; }
}

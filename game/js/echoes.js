// The city remembers. Whoever you drove to the hospital, whoever's home you were in, whoever's door you knocked on and whoever was on the other end of the night boat, comes up to you in the street a while later, once, and says how it is now. The radio and the people walking by talk about it too, without knowing it was you.
// Words: echotext.js. The meetings are Events like the rest (events.js), the news goes to the radio by way of snd.news, and talkers.js asks for something to talk about.
// Kept with the other jobs: S.runs.echo[city] = { q: [[key, how it ended, met, heard, talked about]...], big: [the bigger jobs already accounted for] }
import { CITY } from './where.js';
import { SHIFT } from './shifttext.js';
import { BREAK } from './breaktext.js';
import { BULLETIN } from './djtext.js';
import { DUES } from './duestext.js';
import { ECHO, AIR } from './echotext.js';
import { ECHO2, AIR2 } from './echotext2.js';
import { fit } from './dress.js';

const E = { ...ECHO[CITY], ...ECHO2[CITY] }, A = { ...AIR[CITY], ...AIR2[CITY] }, PROP = { read: 'letter', phone: 'phone', carry: 'bag' }, PRE = 'e:', { random } = Math, WAIT = 260, SOON = 70;
for (const k in A) A[k].forEach((v, i) => { BULLETIN[PRE + k + ':' + i] = v[0]; });
export const book = S => { const r = (S.runs ||= {}).echo ||= {}; return r[CITY] ||= { q: [] }; };
/** one of your nights is over. k: c, b, h or n (echotext.js, echotext2.js) and which one it was, w: how it ended (0 or 1, see echotext.js) */
export const note = (S, k, w) => { const B = book(S), o = B.q.find(q => q[0] === k); if (o) { if (!o[2]) { o[1] = w; o[3] = o[4] = 0; } } else B.q.push([k, w, 0, 0, 0]); (note.at ||= {})[k] = null; };
/** who that is: [the name over their words, whose voice, look] */
const person = (k, who) => {
  if (Array.isArray(who)) return [who[0], who[0], who[1]]; const i = +k.slice(1); if (k[0] === 'h') { const [n, l] = DUES.doors[i].who; return [n, n, l]; } const C = k[0] === 'c' ? SHIFT.calls[i] : BREAK.jobs[i], [n, look] = k[0] === 'c' ? [C.n, C.look] : C.who; if (who === 'a') return [n, n, look]; const [b, l] = C.by; return [/^(His|Her) /.test(b) ? `${n.replace(/^A /, 'The ')}'s ${b.slice(4)}` : b, b, l];
};
export const Echoes = {
  /** when it happened, on this visit. Something from an earlier one has had time to get around */
  since(k) { const a = note.at ||= {}; if (a[k] === null) a[k] = this.age0 || 0; return a[k] === undefined ? 1e9 : (this.age0 || 0) - a[k]; },
  /** a bigger job that's over since the last time we looked. The ones from before all this was here are old news */
  bigs() { const V = this.quests?.sv, B = book(this.S); if (!V) return; const l = Object.keys(V.sec || {}).filter(k => k.startsWith('D:')); if (!B.big) { B.big = l; return; } for (const k of l) if (!B.big.includes(k)) { B.big.push(k); const w = V.turn?.[k]; if (A['d:' + k.slice(2)] && w !== undefined) note(this.S, 'd:' + k.slice(2), w ? 1 : 0); } },
  /** who could come up to you now */
  owed() { return book(this.S).q.filter(q => !q[2] && E[q[0][0]]?.[+q[0].slice(1)] && this.since(q[0]) > WAIT && !(this.shy?.[q[0]] > this.age0)); },
  *echo() {
    const L = this.owed(), p = this.near(10, 21); if (!L.length || !p) return; const q = L[random() < .6 ? 0 : random() * L.length | 0], k = q[0], [w, does, hi, say, ...o] = E[k[0]][+k.slice(1)][q[1] ? 1 : 0], [who, voice, look] = person(k, w); this.quests.voices?.like?.(who, voice, look);
    return yield* this.meeting(p, { who, look: fit(look), does, prop: PROP[does], hi, say, t: 'Stop and talk', bye: 'No, of course. I\'m sorry. Go on.', o, no: r => { (this.shy ||= {})[k] = this.age0 + 200; if (r) this.toast(who, r, 4600); }, done: () => { q[2] = 1; this.quests.save?.(); } });
  },
  /** for the radio: what it hasn't read out yet, the newest last */
  airs() { this.bigs(); return book(this.S).q.filter(q => A[q[0]] && !q[3] && this.since(q[0]) > SOON).map(q => `${PRE}${q[0]}:${q[1]}`); },
  aired(k) { if (!k.startsWith(PRE)) return; const c = k.slice(2, -2), q = book(this.S).q.find(q => q[0] === c); if (q) q[3] = 1; },
  /** for two people walking by: once each, and not all in a row */
  chat() { if (this.chatAt > this.age0) return null; this.bigs(); const q = book(this.S).q.find(q => A[q[0]] && !q[4] && this.since(q[0]) > SOON * 2); if (!q) return null; q[4] = 1; this.chatAt = this.age0 + 75; return A[q[0]][q[1] ? 1 : 0][1]; },
};

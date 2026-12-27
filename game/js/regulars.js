// The people from regtext.js, in the street. One generator for all of them, on Events like the rest: they're where you happen to be, you can walk past, and next time they pick up where you left it.
// What you said is kept with the quests: sv.reg[id] = [your first answer, your second...]. Between two meetings there are at least five minutes and something else.
import { CITY } from './where.js';
import { act, base } from './acts.js';
import { ground } from './actors.js';
import { REGULARS } from './regtext.js';
const { random, atan2, hypot: hyp } = Math, val = (x, c) => typeof x === 'function' ? x(c) : x, BYE = ['Take care', 'Good night', 'See you around'], PROP = { read: 'letter', carry: 'poster', text: 'phone', photo: 'phone' }, SIGN = { qiao: 'poster', im: 'bag', ning: 'umbrella' };
/** only what's between quotation marks gets said out loud, if the line tells you what they do as well */
export const aloud = s => { const q = [...s.matchAll(/"([^"]+)"/g)].map(m => m[1]), out = s.replace(/"[^"]+"/g, '').trim(); return q.length && /[a-z]{3}/i.test(out) ? q.join(' ') : s; };
export const Regulars = {
  get reg() { const s = this.quests?.sv; return s ? s.reg ||= {} : null; },
  /** who could turn up now: [id, which meeting] */
  due() { const r = this.reg, L = REGULARS[CITY]; if (!r || !L) return []; const at = this.regAt ||= {}; return Object.keys(L).filter(k => (r[k]?.length || 0) < L[k][4].length && !(at[k] > this.age0 - 300)).map(k => [k, r[k]?.length || 0]); },
  *regular() {
    const L = this.due().sort((a, b) => b[1] - a[1]), p = this.near(10, 21); if (!L.length || !p) return; const [id, n] = L[random() < .6 ? 0 : random() * L.length | 0], [name, was, look, does, meets] = REGULARS[CITY][id], m = meets[n], c = this.reg[id] || [], who = n ? name : was, no = r => { this.regAt[id] = this.age0 - 120; if (r) this.toast(who, r, 4600); };
    this.quests.voices?.like?.(who, name, look); const r = yield* this.meeting(p, { who, look, does, prop: SIGN[id] || PROP[does], hi: val(m.hi, c), say: val(m.say, c), t: n ? `Talk to ${name}` : 'See what they want', bye: n ? 'All right. Another time.' : 'Sure. Sorry to bother you.', o: m.o.map(q => q.map(x => typeof x === 'function' ? x(c) : x)), no, done: r => { this.reg[id] = [...c, r]; this.quests.save?.(); this.regAt[id] = this.age0; if (n + 1 >= meets.length) this.record?.('help', 1); } }); return r;
  },
  /** somebody in the street wants a word: they call out, you stop or you don't, they say their piece, and what you answer is kept. o: { who look does prop hi say t bye o no(why) done(r) } */
  *meeting(p, q) {
    const a = this.one(q.look, p[0], p[1], random() * 6), { who, o } = q; a.n = who; a.stay = 0; base(a.m, q.prop && q.does === 'fold' ? 'carry' : q.does, q.prop ? { prop: q.prop } : undefined);
    let t = 0, said = 0; while (true) { t += this.dt; const d = this.dist(a); if (d < 9) { a.face = atan2(this.me.x - a.x, this.me.z - a.z); if (!said) { said = 1; this.say(a, q.hi); if (d > 3) act(a.m, 'wave'); } } else if (d > 13) a.face = null; if (this.offer({ t: q.t, x: a.x, z: a.z, r: 2.4 })) break; if (t > 80) return; yield; }
    const f = this.walk.foot; f.yaw = f.h = atan2(a.x - f.x, a.z - f.z); a.path = null; const ui = this.ui, turn = s => { ui.aloud = aloud(s); return s; }; this.quests.frame?.({ g: { x: a.x, z: a.z, y: ground(a.x, a.z) }, h: q.look.h, actor: 0 }); const end = () => { this.walk.cine(null); if (this.quests.crowd) this.quests.crowd.clear = null; };
    const r = yield* this.talk(who, turn(q.say), [...o.map(x => x[0]), 'Say you have to go']); if (r >= o.length) { end(); this.toast(who, q.bye, 3200); q.no(); yield* this.wait(1.4); return; }
    const x = o[r][2] || {}; if (x.give) { if (this.S.money < x.give) { end(); q.no('It\'s all right. I can see you haven\'t got it. Thank you for stopping.'); yield* this.wait(2); return; } this.S.money -= x.give; ui.pop('-' + this.money(x.give)); act(f.m, 'give'); act(a.m, 'take'); yield* this.wait(.8); } else act(f.m, /^"/.test(o[r][0]) ? 'say1' : 'yes');
    yield* this.wait(.3); yield* this.talk(who, turn(o[r][1]), [x.law ? 'Walk away' : BYE[random() * BYE.length | 0]]); end(); if (x.pay) this.pay(x.pay); q.done(r); if (x.law) { act(a.m, 'point'); yield* this.wait(.7); this.leave(a, 4.2); a.stay = 0; this.law.call(1); return r; }
    act(a.m, x.act || 'bow'); if (x.act === 'sob') base(a.m, 'sob'); yield* this.wait(x.act === 'sob' ? 5 : 2.4); return r;
  },
};

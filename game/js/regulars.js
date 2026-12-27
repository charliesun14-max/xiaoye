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
    const L = this.due().sort((a, b) => b[1] - a[1]), p = this.near(10, 21); if (!L.length || !p) return; const [id, n] = L[random() < .6 ? 0 : random() * L.length | 0], [name, was, look, does, meets] = REGULARS[CITY][id], m = meets[n], c = this.reg[id] || [], who = n ? name : was, prop = SIGN[id] || PROP[does], a = this.one(look, p[0], p[1], random() * 6); a.n = who; a.stay = 0; const idle = () => base(a.m, prop && does === 'fold' ? 'carry' : does, prop ? { prop } : undefined); idle(); this.quests.voices?.like?.(who, name, look);
    let t = 0, said = 0; while (true) { t += this.dt; const d = this.dist(a); if (d < 9) { a.face = atan2(this.me.x - a.x, this.me.z - a.z); if (!said) { said = 1; this.say(a, val(m.hi, c)); if (d > 3) act(a.m, 'wave'); } } else if (d > 13) a.face = null; if (this.offer({ t: n ? `Talk to ${name}` : 'See what they want', x: a.x, z: a.z, r: 2.4 })) break; if (t > 80) return; yield; }
    const f = this.walk.foot; f.yaw = f.h = atan2(a.x - f.x, a.z - f.z); a.path = null; const ui = this.ui, turn = s => { ui.aloud = aloud(s); return s; }; this.quests.frame?.({ g: { x: a.x, z: a.z, y: ground(a.x, a.z) }, h: look.h, actor: 0 }); const end = () => { this.walk.cine(null); if (this.quests.crowd) this.quests.crowd.clear = null; };
    const o = m.o.map(q => q.map(x => typeof x === 'function' ? x(c) : x)), r = yield* this.talk(who, turn(val(m.say, c)), [...o.map(q => q[0]), 'Say you have to go']); if (r >= o.length) { end(); this.toast(who, n ? 'All right. Another time.' : 'Sure. Sorry to bother you.', 3200); this.regAt[id] = this.age0 - 120; yield* this.wait(1.4); return; }
    const x = o[r][2] || {}; if (x.give) { if (this.S.money < x.give) { end(); this.toast(who, 'It\'s all right. I can see you haven\'t got it. Thank you for stopping.', 4600); this.regAt[id] = this.age0 - 120; yield* this.wait(2); return; } this.S.money -= x.give; ui.pop('-' + this.money(x.give)); act(f.m, 'give'); act(a.m, 'take'); yield* this.wait(.8); } else act(f.m, /^"/.test(o[r][0]) ? 'say1' : 'yes');
    yield* this.wait(.3); yield* this.talk(who, turn(o[r][1]), [BYE[random() * BYE.length | 0]]); end(); if (x.pay) this.pay(x.pay); this.reg[id] = [...c, r]; this.quests.save?.(); this.regAt[id] = this.age0; if (n + 1 >= meets.length) this.record?.('help', 1); act(a.m, x.act || 'bow'); if (x.act === 'sob') base(a.m, 'sob'); yield* this.wait(x.act === 'sob' ? 5 : 2.4);
  },
};

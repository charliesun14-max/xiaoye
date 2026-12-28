// Talking to people for its own sake: getting to know anybody in the city, making them laugh, giving them things, having them walk along with you.
// And going out with women you meet, if they'd like that too. They're all grown up, they can always say no, and a kiss good night is as far as this goes.
// What everybody says is in heartstext.js, the seven women with stories of their own are in hearts7.js, and the two bodies are moved by duo.js.
// quests.js asks options() for one more thing to say to people, near() for the seven, and here() run() aim() state() for an evening out, which is a side job whose steps are { k: 'us' }.
import { THREE, clamp, damp, angDiff } from './core.js';
import { act, base, rest, snap } from './acts.js';
import { Actor, lookOf, openSpot, ground } from './actors.js';
import { Duo } from './duo.js';
import * as X from './heartstext.js';
import { SEVEN } from './hearts7.js';
import { LIFE } from './life.js';
import { PEOPLE } from './story.js';
import { roomName } from './names.js';
import { load, store } from './keep.js';
import { open, push, clearTo } from './guns.js';
import { money } from './ui.js';
import { CITY } from './where.js';

const hyp = Math.hypot, PI = Math.PI, pick = a => a[Math.random() * a.length | 0], MOST = 60, TOWNS = { taipei: 'Taipei', seoul: 'Seoul', shanghai: 'Shanghai' };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const grey = c => { if (typeof c !== 'string' || c.length < 7) return 0; const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return Math.min(...v) > 105 && Math.max(...v) - Math.min(...v) < 40; };
const woman = L => L.f !== undefined ? !!L.f : !!(L.long || L.dress || L.bun || L.perm || L.hs > 0 && L.hs < 4), old = L => !!(L.old ?? (grey(L.hair) || L.perm)), child = L => (L.h || 1) < .84;
const SHE = /^(Mrs|Miss|Ms|Auntie|Granny|Sister|Madam|Grandma)\b/, TITLE = /^(Mrs?|Miss|Ms|Auntie|Uncle|Old|Little|Teacher|Doctor|Dr|Cousin|Granny|Grandpa|Manager|Master|Sister|Brother|Madam|Boss|Coach|Driver)\b/, T1 = CITY === 'taipei';
const FEM = new Set([...X.GIRLS, 'Ting-Ting', 'Hsiao-Man', 'Chun-Hua', 'Li-Li', 'Ping-Ping', 'Yun-Yun', 'Shan-Shan', 'Wei-Wei', 'Ji-hye', 'Mi-ran', 'Hye-jin', 'Na-ri', 'Kyung-ja', 'Eun-young', 'Mi-sook', 'Ha-na', 'Soon-ja', 'Xiaoyan', 'Lijuan', 'Yuting', 'Xiuying', 'Dandan', 'Guifang', 'Xinyi', 'Hongmei', 'Ying', 'Shufen', 'Lanlan', 'Xueqin', 'Fang']);
/** a name that suits whoever's wearing it. n: the one off the list, h: a number of their own */
export function fit(n, L, h) {
  if (!L || !n) return n; const w = n.split(' '), t = TITLE.test(n), sur = t || T1 ? w.at(-1) : w[0], given = t ? '' : T1 ? w[0] : w.slice(1).join(' '), make = l => { const g = l[(h >>> 3) % l.length]; return T1 ? `${g} ${sur}` : `${sur} ${g}`; }, F = woman(L);
  if (child(L)) return t ? make(F ? X.GIRLS : X.BOYS) : n; if (F && !old(L)) return FEM.has(given) ? n : make(X.GIRLS); if (F) return SHE.test(n) ? n : `Mrs${T1 ? '' : '.'} ${sur}`; return SHE.test(n) || FEM.has(given) ? make(X.BOYS) : n;
}
/** what you'd call her */
const short = n => { const w = n.split(' '); return n === 'Isabel Reyes' ? 'Isabel' : w.length < 2 || TITLE.test(n) ? n : SEVEN_N.has(n) || !T1 ? w.slice(1).join(' ') : w[0]; }, SEVEN_N = new Set(Object.values(SEVEN).map(w => w.n));
/** where nobody gets flirted with */
const NOT = /school|student|family|dorm|study|kinder|daycare|toys|playground/;
/** things to do near by, that somebody might tell you about */
const FUN = { claw: 'Everybody loses. It\'s great', ktv: 'You can sing as badly as you like in there', bowling: 'It\'s open all night, and nobody\'s any good', netcafe: 'It\'s full of people who should be asleep', boardgame: 'They\'ll teach you if you ask', gym: 'There\'s a ring in the back', arcade: 'The old machines still work', shrimpery: 'You catch your own dinner', bar: 'The bartender listens better than my sister does', teahouse: 'It\'s the quietest room on this street', tarot: 'She was right about my knee', record: 'He\'ll play you anything', cinema: 'They still use real seats', catcafe: 'There\'s one with one eye. Ask for him', planet: 'You lie down and look at the stars', cnball: 'They still dance the old way', cnauction: 'Don\'t scratch your nose', tattoo: 'I only went in to look', massage: 'I couldn\'t feel my legs, in a good way', photo: 'Take one with somebody you like' };

export class Hearts {
  /** c: S ui snd scene cam walk rider jobs quests inner crowd live atlas photo stage draw drive env money record */
  constructor(c) {
    Object.assign(this, c); const v = load().hearts || {}; this.rec = v.rec || {}; this.T = v.T || 0; this.tmp = new Map(); this.her = {}; this.mate = null; this.tx = 150; this.duo = new Duo({ walk: this.walk, jobs: this.jobs, cam: this.cam });
    this.place(); const a = (this.quests.sv.act || []).find(q => q.code?.startsWith('H:')); if (a) { const def = this.def(a.code); if (def) { const q = { ...a, def, i: Math.min(a.i, 2), d: {}, keep: a.d || {} }; this.quests.act.push(q); this.enter(q, def.steps[q.i]); } }
    addEventListener('pagehide', () => this.keep());
  }
  keep() { this.dirty = 0; const l = Object.values(this.rec); if (l.length > MOST) for (const r of l.filter(r => !r.num && !r.w).sort((a, b) => a.b - b.b).slice(0, l.length - MOST)) delete this.rec[r.id]; store({ hearts: { rec: this.rec, T: Math.round(this.T) } }); }

  // ================= who they are =================
  /** what's known about whoever this is. o: what quests.js calls a person, or { w: 'wen' } */
  of(o) {
    const id = o.w ? 'w:' + o.w : `${CITY}/${o.id}`; let r = this.rec[id] || this.tmp.get(id); const W = SEVEN[o.w], p = o.c !== undefined ? this.crowd.p[o.c] : null, L = W ? W.look : o.story ? PEOPLE[o.story].look : p ? lookOf(p) : o.folk ? { ...o.folk[0].built?.people[o.folk[1]]?.F?.look } : { ...o.R?.built?.keep?.look };
    if (!r) { const h = hash(id), named = !!o.story || o.id?.startsWith('k:') || o.id?.startsWith('p:'); r = { id, n: W ? W.n : o.n, zh: o.zh || '', city: W ? W.city : CITY, t: W ? W.t : X.KINDS[(h >>> 6) % 5], age: W ? W.age : 24 + h % 19, b: 0, f: 0, st: 0, num: 0, k: 0, d: 0, w: o.w || 0, kid: child(L) ? 1 : 0, own: named ? 1 : 0, tk: !W && (h >>> 11) % 4 === 0 ? 1 : 0, ok: !!W || woman(L) && !old(L) && !child(L) && !named && !o.cat && !(o.R && (NOT.test(o.R.key) || o.room && !o.id.startsWith('r:'))) && !(o.folk && NOT.test(o.folk[0].key)) ? 1 : 0, look: L, sh: p ? [...p.sh].slice(0, 3).map(v => +v.toFixed(3)) : 0, pa: p ? [...p.pa].slice(0, 3).map(v => +v.toFixed(3)) : 0 }; this.tmp.set(id, r); if (W) Object.assign(r, { zh: W.zh, job: W.job }); }
    return r;
  }
  held(r) { if (!this.rec[r.id] && (r.b >= 5 || r.num || r.w)) { if (!r.home && r.city === CITY) { const m = this.walk.foot; r.at = [Math.round(m.x), Math.round(m.z)]; } this.rec[r.id] = r; this.tmp.delete(r.id); } this.dirty ||= 4; }
  close(r) { return r.b >= 55 ? 2 : r.b >= 22 ? 1 : 0; }
  gain(r, n) { r.b = clamp(r.b + n, 0, 100); this.held(r); }
  /** how an answer lands: -2 to 3 */
  land(r, style) { const v = X.T[r.t][style] ?? 0; this.gain(r, v >= 2 ? 5 : v === 1 ? 3 : v === 0 ? 1 : -2); if (v >= 2) this.snd.note?.(988, .16, 0, 'sine', .12); return v; }

  // ================= stop and talk =================
  /** one more line on everybody's list (quests.js) */
  options(o) { if (o.cat || o.story && !PEOPLE[o.story]) return []; return [{ t: 'Just talk', f: () => this.talk(o) }]; }
  say(o, l) { return new Promise(r => this.quests.lines(o, Array.isArray(l) ? l : [l], r)); }
  ask(o, t, opts) { return new Promise(r => this.quests.ask(o, t, opts, r)); }
  busy(r) { return r.pt >= (r.w ? 9 : 7) && this.T - (r.ptT || 0) < 200; }
  /** the seven don't have a job for you, so this is all of it */
  async talk(o) {
    const r = this.of(o), W = SEVEN[r.w], Q = this.quests; if (this.T - (r.ptT ?? -1e3) > 200) { r.pt = 0; r.gv = 0; } r.ptT = this.T; o = { ...o, n: r.w ? r.met ? r.n : W.job.split(',')[0].replace(/^(Runs|Used).*/, 'A woman with a very good look round') : o.n }; if (r.w && !r.met) o.n = 'Somebody you don\'t know'; let line;
    if (W && !r.met) { await this.say(o, W.hi); r.met = 1; const F = W.first, i = await this.ask(o, W.hi.at(-1), F.map(a => a[0])); this.land(r, F[i][1]); await this.say(o, F[i][2]); o.n = r.n; line = `I'm ${short(r.n)}, by the way.`; this.held(r); this.atlas.pts && this.atlas.collect?.(); }
    else if (this.busy(r)) { await this.say(o, pick(X.BUSY[r.t])); Q.close(o); return; } else line = r.kid ? pick(X.KID.hi) : r.b > 4 ? pick(X.AGAIN[r.t][this.close(r)]) : pick(X.SMALL);
    let n = 0; for (;;) {
      const L = this.list(o, r); const i = await this.ask(o, line, [...L.map(q => q[0]), 'Goodbye']); if (i >= L.length) break; r.pt = (r.pt || 0) + 1; line = await L[i][1](n++); if (line == null) { this.held(r); return; } if (this.busy(r)) { await this.say(o, [line, pick(X.BUSY[r.t])].filter(Boolean)); break; }
    }
    Q.close(o); this.held(r); this.walk.did('just talked');
  }
  list(o, r) {
    const W = SEVEN[r.w], L = [], add = (t, f) => L.push([t, f]), out = this.mate || this.quests.act.some(q => q.code?.startsWith('H:'));
    if (r.st >= 1 && !out && r.city !== 'x') add(r.st > 1 ? 'Go out tonight?' : 'Ask her out', () => this.invite(o, r));
    if (r.kid) { add('Give them a snack', () => this.gift(o, r)); add('Tell them a joke', () => this.joke(o, r)); add('Say something nice', () => { this.gain(r, 3); return pick(X.KID.nice); }); return L; }
    const q = W ? W.ask[r.k] : !r.own && X.ASK[r.k]; if (q) add(q[0], () => this.question(o, r)); else add('Talk about nothing much', () => { this.gain(r, 2); return pick(X.SMALL); });
    if (r.ok && !r.no) add(r.f ? 'Flirt with her' : 'Flirt a little', () => this.flirt(o, r)); if (r.ok && !r.no && r.f && !r.num) add('Ask for her number', () => this.number(o, r));
    add('Tell a joke', () => this.joke(o, r)); if (!r.ok || r.b < 14) add('Say something nice', () => this.nice(o, r)); if (!r.gv) add('Give a present', () => this.gift(o, r));
    if (!r.tip && !W) add('Ask what\'s good near here', () => this.tip(o, r)); if (r.b >= 10 && o.actor) add('Take a picture', () => this.picture(o, r)); if (r.b >= 20 && o.actor && !out && !W && !r.st) add('Come with me for a while', () => this.along1(o, r)); return L.slice(0, 7);
  }
  async question(o, r) {
    const W = SEVEN[r.w]; if (W) { const [q, l, A] = W.ask[r.k]; await this.say(o, l); const i = await this.ask(o, l.at(-1), A.map(a => a[0])); r.k++; const v = this.land(r, A[i][1]); void q; void v; return A[i][2]; }
    const [, P] = X.ASK[r.k], h = hash(r.id + P), pool = X[P], e = pool[h % pool.length], l = P === 'WORK' ? [e[1], e[2]] : [e]; if (P === 'WORK') r.job = e[0]; r.k++; await this.say(o, l); const B = X.BACK[P], i = await this.ask(o, l.at(-1), B.map(a => a[0])), v = this.land(r, B[i][1]); return pick(v > 0 ? X.GOOD[r.t] : X.POOR[r.t]);
  }
  async joke(o, r) { const l = X.JOKES, h = (this.jk = (this.jk ?? hash(r.id)) + 1) % l.length, [a, b] = l[h]; await this.tell('You', [a, b]); const ok = Math.random() < ({ dry: .45, warm: .8, shy: .7, bold: .7, calm: .35 }[r.t] - (r.jk || 0) * .15); r.jk = (r.jk || 0) + 1; act(this.quests.spk?.m, ok ? 'laugh' : 'no'); this.gain(r, ok ? 4 : 1); return r.kid ? pick(X.KID.laugh) : pick(ok ? X.LAUGHED[r.t] : X.GROANED[r.t]); }
  async nice(o, r) { const [t] = pick(X.NICE); await this.tell('You', [t]); this.gain(r, r.nc ? 1 : 3); r.nc = 1; return pick(X.NICED[r.t]); }
  async gift(o, r) {
    const W = SEVEN[r.w], G = r.kid ? X.GIFTS.filter(g => g[0] === 'snack') : X.GIFTS.filter(g => r.ok || g[0] !== 'necklace'), i = await this.ask(o, r.kid ? 'Is it for me?' : 'What have you got there?', [...G.map(g => `${g[1]}, ${money(g[2])}`), 'Nothing, never mind']); if (i >= G.length) return r.kid ? 'Aw.' : 'Okay.'; const [id, , p] = G[i];
    if (id === 'necklace' && r.b < 45) { this.gain(r, -1); return X.TOOMUCH[r.b < 20 ? 0 : 1]; } if (!this.walk.pay(p)) return 'It\'s the thought that counts. Really.'; r.gv = 1; const m = this.quests.spk?.m; this.walk.body('give', { prop: id === 'flowers' ? 'flowers' : 'bag' }); act(m, 'take', { wait: .35 }); this.gain(r, ({ tea: 3, snack: 3, flowers: r.ok ? 7 : 4, scarf: 6, book: 5, necklace: 14 }[id] || 3) * (W?.gift.includes(id) ? 1.7 : 1) | 0); if (this.date) this.date.mood += W?.gift.includes(id) || id === 'necklace' ? 2 : 1; return r.kid ? pick(X.KID.snack) : pick(X.GIVEN[r.t]);
  }
  async flirt(o, r) {
    const F = [['k', pick(X.FLIRT.k)], ['j', pick(X.FLIRT.j)], ['b', pick(X.FLIRT.b)]], i = await this.ask(o, r.f ? '(She waits to hear what you\'re going to say.)' : '(She looks at you, and doesn\'t look away.)', [...F.map(f => f[1]), 'Lose your nerve']); if (i > 2) return '...What? You were going to say something.';
    if (r.tk) { r.no = 1; this.gain(r, 1); return X.TAKEN[hash(r.id) % X.TAKEN.length]; } const v = X.T[r.t][F[i][0]] + (r.b >= 10 ? 1 : 0) + (r.b >= 30 ? 1 : 0) - (r.fl > this.T - 60 ? 1 : 0); r.fl = this.T; if (v >= 1) { r.f++; this.gain(r, 4 + Math.min(2, v)); act(this.quests.spk?.m, 'laugh'); return pick(X.FLIRTED[r.t]); } this.gain(r, -3); return pick(X.FLOP[r.t]);
  }
  async number(o, r) {
    await this.tell('You', ['Can I have your number?']); if (r.b < 14 || r.w && r.k < 2) { this.gain(r, -1); return pick(X.NONUM[r.t]); } r.num = 1; r.st = Math.max(r.st, 1); r.tm = this.T; this.gain(r, 3); act(this.quests.spk?.m, 'text', { T: 2.4 }); this.snd.msg?.(); this.walk.did('got a number'); setTimeout(() => this.ui.pop(`${short(r.n)} is in your phone, under People`), 600); if (!r.home) this.door(r); return pick(X.NUMBER[r.t]);
  }
  async tip(o, r) {
    r.tip = 1; const m = this.walk.foot, L = this.inner.list.filter(R => FUN[R.key] && !R.b?.hub && !R.b?.ship && !R.up && hyp(R.cx - m.x, R.cz - m.z) < 330 && hyp(R.cx - m.x, R.cz - m.z) > 18).sort((a, b) => hyp(a.cx - m.x, a.cz - m.z) - hyp(b.cx - m.x, b.cz - m.z)).slice(0, 7); this.gain(r, 1); if (!L.length) return 'Around here? Honestly, just walk. Something always happens.';
    const R = L[hash(r.id + this.T) % L.length], n = roomName(R).en; await this.say(o, `${pick(X.TIP)} ${n}? ${FUN[R.key]}.`); const i = await this.ask(o, 'It isn\'t far. Do you want me to show you on the map?', ['Yes, show me', 'Maybe later']); if (!i) { this.atlas.set({ kind: 'pin', name: n, x: R.cx + R.nx * 1.5, z: R.cz + R.nz * 1.5, R }); return 'There. Follow the light. Tell them I sent you. It won\'t help.'; } return 'Suit yourself.';
  }
  /** you, saying something yourself, with the lens where it is */
  tell(n, l) { return new Promise(r => { this.S.mode = 'talk'; this.world.frozen = true; this.ui.talk(n, '', l, r, () => this.snd.tick()); }); }

  // ================= people who come with you =================
  key(r) { return 'h_' + hash(r.id).toString(36); }
  /** from standing in the street to walking beside you. a: the Actor they are now, if they're here already */
  bring(r, a) {
    const J = this.jobs, C = J.crew, k = this.key(r), W = SEVEN[r.w]; if (this.mate) this.leave(); const M = J.bring({ k, name: r.n, zh: r.zh, look: { ...r.look, mask: 0, detail: 1 }, gun: null, helmet: pick(['#e8e4da', '#d85a6a', '#5a8ad8']), paint: '#d8a8b0', hi: X.AGAIN[r.t][2], idle: X.ONWAY[r.t], yes: 'Okay.', stay: X.PAL.stay, chat: [], talk: [], down: ['...'], up: ['I\'m okay. I\'m okay.'], won: ['Is it over?'] });
    M.heart = r; M.soft = 1; M.wait = false; M.leave = false; if (r.sh) for (const m of [M.m, M.sit]) { const g = m.geometry.attributes; g.iA.array.set(r.sh, 0); g.iB.array.set(r.pa, 0); g.iA.needsUpdate = g.iB.needsUpdate = true; } if (a) { M.put(a.x, a.z, null, a.y); M.yaw = a.yaw; a.release ? a.release = null : 0; if (a.p) { M.p = a.p; const i = this.quests.actors.indexOf(a); if (i >= 0) this.quests.actors.splice(i, 1); } a.off(); } C.pt = 0; if (!C.has(k)) { for (const q of [...C.on]) { q.leave = true; } C.on.length = 0; C.on.push(M); } this.jobs.pt0 = 0; this.mate = M; this.mt = 14; this.hand = r.st >= 2 ? 1 : 0; this.wi = 0; void W; return M;
  }
  /** they go their own way */
  leave() { const M = this.mate; if (!M) return; this.pil(); if (M.hop) { M.put(M.hop.p[0], M.hop.p[1], null); M.hop = null; } this.duo.stop(); M.duo = 0; this.mate = null; this.jobs.bye(M.k); if (M.p) { const p = M.p; M.p = null; setTimeout(() => { p.on = Math.min(.9, Math.random()); p.ready = 0; }, 14000); } this.free(); }
  free() { if (this.held1) { this.held1 = 0; base(this.walk.foot.m, null); } }
  async along1(o, r) { await this.say(o, X.PAL.yes[r.t]); const a = o.actor; this.quests.close({ ...o, actor: null }); this.bring(r, a); this.walk.did('had company'); return null; }
  /** E on whoever's walking with you (crew.js) */
  async company(M) {
    const r = M.heart, q = this.quests.act.find(q => q.code === 'H:' + r.id + ':' + q.def?.plan), home = q && q.i === 2, D = this.date; this.lock(M, 1); this.shot('her'); let line = pick(r.st ? X.AGAIN[r.t][this.close(r)] : X.SMALL);
    for (;;) {
      const L = [], add = (t, f) => L.push([t, f]); if (!(this.cq > this.T)) add('Talk for a minute', async () => { this.cq = this.T + 50; const B = this.once(r, 'bs', X.BESIDE); if (!r.ok) { this.gain(r, 2); return pick(X.SMALL); } const i = await this.pickLine(B[0], B[1].map(a => a[0])), v = this.land(r, B[1][i][1]); if (D) D.mood += Math.sign(v); return B[1][i][2]; });
      if (r.st >= 2 && this.S.foot) add(this.hand ? 'Let go of her hand' : 'Take her hand', () => { this.hand = this.hand ? 0 : 1; return this.hand ? '(She laces her fingers through yours.)' : '(She puts her hands in her pockets.)'; }); if (r.st >= 2) add('Hug her', async () => { await this.hug(r); return pick(X.BYE.hug.y); }); if (r.st >= 3) add('Kiss her', async () => { await this.kiss(r); return '(She keeps her eyes closed for a second longer than you do.)'; });
      if (!r.gv && r.b >= 8) add('Give a present', () => this.gift2(r)); add('Take a picture together', async () => { await this.snapTwo(r); return pick(X.GOOD[r.t]); }); if (!q) { add(M.wait ? 'Come with me' : 'Wait here', () => { M.wait = !M.wait; M.path.length = 0; return M.wait ? X.PAL.stay : 'Coming.'; }); add('That\'s all for tonight', () => { this.end1 = 1; return r.st ? pick(X.DOOR.ok[r.t]) : X.PAL.bye[r.t]; }); } else if (!home) add('Let\'s call it a night', () => { this.off1 = q; return 'Oh. Okay. Did something happen?'; });
      const i = await this.pickLine(line, [...L.map(q => q[0]), 'Let\'s go']); if (i >= L.length) break; line = await L[i][1](); if (this.end1 || this.off1) { await this.hear(line); break; }
    }
    this.unlock(); if (this.end1) { this.end1 = 0; this.leave(); } if (this.off1) { const q = this.off1; this.off1 = 0; if (this.date) this.date.mood -= 2; this.quests.drop(q); }
  }
  /** one of a list that they haven't heard yet */
  once(r, k, l) { const u = r[k] ||= []; if (u.length >= l.length) u.length = 0; let i = hash(r.id + k + u.length) % l.length; while (u.includes(i)) i = (i + 1) % l.length; u.push(i); return l[i]; }
  async gift2(r) { const G = X.GIFTS, i = await this.pickLine('What have you got there?', [...G.map(g => `${g[1]}, ${money(g[2])}`), 'Nothing, never mind']), W = SEVEN[r.w]; if (i >= G.length) return 'Okay.'; const [id, , p] = G[i]; if (id === 'necklace' && r.b < 45) return X.TOOMUCH[1]; if (!this.walk.pay(p)) return 'It\'s the thought that counts. Really.'; r.gv = 1; this.duo.do(0, 'give', { prop: id === 'flowers' ? 'flowers' : 'bag' }); this.duo.do(1, 'take', { wait: .35 }); const f = W?.gift.includes(id); this.gain(r, id === 'necklace' ? 14 : f ? 9 : 5); if (this.date) this.date.mood += f || id === 'necklace' ? 2 : 1; return pick(X.GIVEN[r.t]); }

  // ================= the two of you, with the city holding still =================
  /** near: stay where you are and turn to each other */
  lock(M, near) {
    const S = this.S, f = this.walk.foot, r = M.heart; S.mode = 'talk'; this.world.frozen = true; this.inp.touchReset?.(); document.body.classList.add('talking'); this.free(); this.two = M; M.duo = 1; M.v = 0; this.quests.spk = { n: r.n, m: M.m }; this.jobs.P = { x: M.x, z: M.z, y: M.y + 1.55, mate: M, R: M.R }; f.v = 0; this.duo.mate = M; this.duo.begin(M.m, () => [M.x, M.y, M.z, M.yaw]); this.crowd.clear = { x: (f.x + M.x) / 2, z: (f.z + M.z) / 2, r: 2 };
    if (near) { const d = hyp(M.x - f.x, M.z - f.z) || 1, h = Math.atan2(M.x - f.x, M.z - f.z), D = clamp(d, .75, 1.15); let X1 = f.x + Math.sin(h) * D, Z1 = f.z + Math.cos(h) * D; f.h = f.yaw = h; M.yaw = h + PI; if (Math.abs(D - d) > .05 && open(X1, Z1, .2, f.room)) { M.x = X1; M.z = Z1; } this.duo.put(0, { x: f.x, z: f.z, h }); this.duo.put(1, { x: M.x, z: M.z, h: h + PI }); }
  }
  unlock() { const S = this.S, M = this.two; this.walk.cine(null); this.crowd.clear = null; S.mode = 'ride'; this.world.frozen = false; document.body.classList.remove('talking'); this.duo.stop(); if (M) { M.duo = 0; M.path.length = 0; } this.two = null; }
  shot(kind, o) { const f = this.walk.foot; if (this.near1) { kind = 'front'; o = { far: 1.5, fov: 40, low: .3, up: .06 }; } return this.duo.shot(kind, { R: f.room, s: this.side || 1, ...o }); }
  hear(l) { const r = this.two.heart; return new Promise(d => { this.S.mode = 'talk'; this.ui.talk(r.n, r.zh, Array.isArray(l) ? l : [l], d, () => this.snd.tick()); }); }
  pickLine(t, opts) { const r = this.two.heart; return new Promise(d => { this.S.mode = 'talk'; this.ui.choose(r.n, r.zh, t, opts, d); }); }
  wait(s) { return new Promise(d => this.waits.push([s, d])); }
  waits = [];
  /** both of them step up to each other, a apart */
  async meet(a) { const [p, q] = this.duo.L, mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2, h = Math.atan2(q.x - p.x, q.z - p.z), s = Math.sin(h), c = Math.cos(h); this.duo.L[0].sp = this.duo.L[1].sp = 1; await Promise.all([this.duo.put(0, { x: mx - s * a / 2, z: mz - c * a / 2, h }), this.duo.put(1, { x: mx + s * a / 2, z: mz + c * a / 2, h: h + PI })]); }
  async hug(r) { this.shot('two', { far: 1.5, fov: 38 }); await this.meet(.42); this.duo.pose(0, 'hug1'); this.duo.pose(1, 'hug2'); await this.wait(2.8); this.duo.pose(0, null); this.duo.pose(1, null); await this.meet(.85); void r; this.shot('her'); }
  async kiss(r) { this.shot('two', { far: 1.05, fov: 36, low: .06 }); await this.meet(.4); this.duo.pose(0, 'kiss1'); this.duo.pose(1, 'kiss2'); this.snd.note?.(523, .9, .1, 'sine', .07); this.snd.note?.(784, 1.1, .5, 'sine', .06); await this.wait(2.6); this.duo.pose(0, null); this.duo.pose(1, null); await this.meet(.85); void r; this.shot('her'); }
  async cheek() { this.shot('two', { far: 1.2, fov: 36, low: .06 }); await this.meet(.52); this.duo.do(0, 'peck'); await this.wait(2.1); await this.meet(.85); this.shot('her'); }
  /** side by side, looking at your phone */
  async snapTwo(r) {
    const [p, q] = this.duo.L, mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2, c = this.cam.position, h = Math.atan2(c.x - mx, c.z - mz), cx = Math.cos(h), sz = -Math.sin(h), R = this.walk.foot.room; await Promise.all([this.duo.put(0, { x: mx - cx * .24, z: mz - sz * .24, h: h + .06 }), this.duo.put(1, { x: mx + cx * .24, z: mz + sz * .24, h: h - .1 })]); this.duo.L.forEach(q => { q.th = q === p ? h + .06 : h - .1; }); this.shot('front', { far: 1.15, fov: 40, low: .14, R }); this.duo.do(0, 'selfie'); this.duo.do(1, 'vee'); await this.wait(1.9); this.photo.snap?.(`${short(r.n)} and you, ${TOWNS[CITY]}`); this.gain(r, r.pic ? 1 : 3); r.pic = (r.pic || 0) + 1; await this.wait(1.3); const g = Math.atan2(q.x - p.x, q.z - p.z); p.th = g; q.th = g + PI; this.shot('her');
  }
  async picture(o, r) { const a = o.actor, M = { heart: r, m: a.m, x: a.x, y: a.y, z: a.z, yaw: a.yaw, path: [], v: 0 }; this.quests.close({ ...o, actor: null }); this.lock(M); this.duo.L[1].home = () => [a.x, a.y, a.z, a.yaw]; await this.wait(.05); await this.snapTwo(r); this.unlock(); return pick(X.GOOD[r.t]); }

  // ================= going out =================
  /** her front door: a real one, a walk away from where you met */
  door(r) {
    if (r.home) return r.home; const W = SEVEN[r.w], m = this.walk.foot; if (W) { const p = this.posts?.[r.w]; if (p) return r.home = [p.x, p.z]; } const at = r.at || [m.x, m.z], L = this.inner.list.filter(R => ['lobby', 'stair', 'door', 'flat'].includes(R.key) && !R.up && !R.b?.hub && !R.b?.ship && !R.street).map(R => [R, hyp(R.cx - at[0], R.cz - at[1])]).filter(q => q[1] > 45).sort((a, b) => a[1] - b[1]).slice(0, 5), R = L.length ? L[hash(r.id) % L.length][0] : null, g = R ? this.quests.locR(R).d : openSpot(at[0], at[1], 20, 5); const s = R ? this.beside(R, g) : g; return r.home = s.map(v => +v.toFixed(1));
  }
  /** next to a doorway, and not in it */
  beside(R, g) { for (const [t, o] of [[1.5, .2], [-1.5, .2], [2.2, .4], [-2.2, .4], [0, 1.4], [3, .8], [-3, .8], [0, .4]]) { const x = g[0] + R.tx * t + R.nx * o, z = g[1] + R.tz * t + R.nz * o; if (open(x, z, .38)) return [x, z]; } return openSpot(g[0], g[1], 4, 3); }
  /** where this kind of evening would be, or null. R: the room, x z: how to get there */
  venue(plan, near) {
    const m = near || this.me(), Q = this.quests, best = (f, sea) => { let b = null, bd = 1e9; for (const R of sea ? this.walk.ship?.rooms || [] : this.inner.list) { if (!sea !== !R.b?.ship || !f(R)) continue; const d = hyp(R.cx - m.x, R.cz - m.z) + (R.up ? 120 : 0) + (R.b?.hub ? 40 : 0); if (d < bd) { bd = d; b = R; } } return b && { R: b, ...Q.locR(b) }; };
    switch (plan) {
      case 'coffee': return best(R => R.key === 'cafe' && R.w > 3.05 && R.D > 3.85 && !R.up && !R.b?.hub); case 'walk': return best(R => R.key === 'xseat') || best(R => R.key === 'xbench'); case 'dinner': return best(R => R.key === 'xtwo'); case 'picnic': return best(R => R.key === 'xrug'); case 'sing': return best(R => R.key === 'ktv'); case 'claw': return best(R => R.key === 'claw' && !R.up); case 'arena': return best(R => R.key === 'arena'); case 'skate': return best(R => R.key === 'rink'); case 'kite': return best(R => R.key === 'xkite'); case 'fountain': return best(R => R.key === 'xjets'); case 'paint': return best(R => R.key === 'xpaint'); case 'pops': return best(R => R.key === 'xmballoon'); case 'pipe': return best(R => R.key === 'xskate'); case 'laser': return best(R => R.key === 'laser'); case 'cue': return best(R => R.key === 'cues'); case 'climb': return best(R => R.key === 'xclimb'); case 'kart': return best(R => R.key === 'xkart'); case 'bird': return best(R => R.key === 'xbird');
      case 'wheel': return this.live.wheel ? best(R => R.key === 'sky') : null; case 'dance': return best(R => R.key === (CITY === 'shanghai' ? 'cnball' : 'xdance')); case 'movie': return best(R => R.key === 'cinema' || R.key === 'movie'); case 'show': return best(R => R.key === 's_theater', 1); case 'drive': return { drive: 1 };
    } return null;
  }
  me() { const f = this.S.foot ? this.walk.foot : this.rider; return f; }
  plans(r) { const W = SEVEN[r.w], L = Object.keys(X.PLANS).filter(p => this.venue(p)); const h = hash(r.id + (r.d || 0)); L.sort((a, b) => (W?.likes.includes(b) ? 1 : 0) - (W?.likes.includes(a) ? 1 : 0) || (hash(a) + h) % 97 - (hash(b) + h) % 97); return L; }
  /** will she? null for yes, or what she says instead */
  answer(r, plan) { if (r.mad > this.T) return 'I\'m still angry. Give me some time.'; if (r.next > this.T) return pick(X.TIRED); if (r.b < 12) return X.COLD[r.d ? 0 : 1]; void plan; return null; }
  async invite(o, r) {
    const L = this.plans(r).slice(0, 6), i = await this.ask(o, r.st > 1 ? 'What did you have in mind?' : 'That depends. Doing what?', [...L.map(p => `${X.PLANS[p].n}${X.PLANS[p].p ? `, ${money(X.PLANS[p].p)}` : ''}`), 'Forget I asked']); if (i >= L.length) return 'I won\'t. Forget it, I mean. Ask me again.'; const p = L[i], no = this.answer(r, p); await this.tell('You', [X.PLANS[p].ask]); if (no) return no; await this.say(o, SEVEN[r.w]?.loathes.includes(p) ? 'It isn\'t really my thing. But all right. For you.' : pick(['Yes. Let\'s go. Right now, before I think about it.', 'I\'d like that. Let me just tell somebody where I\'m going. ...Okay. Ready.', 'Now? ...You know what? Yes.'])); const a = o.actor || null; this.quests.close({ ...o, actor: null }); this.begin(r, p, a, o); return null;
  }
  def(code) { const i = code.lastIndexOf(':'), r = this.rec[code.slice(2, i)], plan = code.slice(i + 1), P = X.PLANS[plan]; if (!r || !P) return null; const s = short(r.n), D = plan === 'drive'; return { r, P, plan, t: `${P.t} with ${s}`, ask: ['It\'s just the two of us.'], done: [], pay: 0, remote: 1, steps: [{ k: 'us', s: 'meet', txt: `Meet ${s} at her door` }, { k: 'us', s: 'go', txt: D ? `Take ${s} for a drive` : `Go there with ${s}` }, { k: 'us', s: 'home', txt: `Take ${s} home` }] }; }
  /** a: she's here already, and comes straight along */
  begin(r, plan, a, o) {
    const Q = this.quests; this.held(r); if (!r.num) { r.num = 1; r.st = Math.max(1, r.st); } this.door(r); const code = `H:${r.id}:${plan}`, def = this.def(code), q = { id: 'h:' + r.id, n: r.n, name: r.n, code, seed: hash(code) % 99991, def, g: { x: r.home[0], z: r.home[1], n: r.n, zh: r.zh }, i: a || o?.folk || o?.R ? 1 : 0, d: {}, keep: {} }; Q.act.push(q); Q.track = q; this.date = { q, r, mood: 0, t: 0, hits: 0 }; if (SEVEN[r.w]?.likes.includes(plan)) this.date.mood += 2; if (SEVEN[r.w]?.loathes.includes(plan)) this.date.mood -= 2;
    if (q.i) { let A = a; if (!A) { const f = this.walk.foot, s = o?.g || f; A = new Actor(this.scene, r.look, clamp(s.x, f.x - .8, f.x + .8), clamp(s.z, f.z - .8, f.z + .8), f.h + PI, f.y); if (o?.folk) this.took = o; } this.bring(r, A); if (r.w && this.her[r.w]) { this.her[r.w] = null; } } this.jobs.track = 'side'; this.jobs.sync?.(); this.snd.ding(1); this.ui.card('', def.t, q.i ? '' : 'She\'s getting ready'); this.enter(q, def.steps[q.i]); Q.save(); this.walk.did('went out');
  }
  // ---- what quests.js asks about an evening out
  enter(q, s) {
    const d = q.d, r = q.def.r; if (!s) return; this.date ||= { q, r, mood: 0, t: 0, hits: 0 }; this.date.q = q; this.quests.quiet(); if (s.s === 'meet') { const [x, z] = this.door(r); if (this.her[r.w]) { this.her[r.w].off(); this.her[r.w] = null; } d.a = new Actor(this.scene, r.look, x, z, 0); if (r.sh) d.a.tint(r.sh, r.pa); base(d.a.m, r.w ? SEVEN[r.w].pose : 'cold'); d.t = 0; }
    else { if (!this.mate || this.mate.heart !== r) this.bring(r); if (s.s === 'go') { d.V = this.venue(q.def.plan); d.m = 0; } }
  }
  clear(q) { const d = q.d; if (d?.a) { if (!d.took) { this.quests.walkOff(d.a); } d.a = null; } if (!this.quests.act.includes(q)) { if (this.mate?.heart === q.def.r) { if (!this.kept) q.def.r.b = Math.max(0, q.def.r.b - 4); this.leave(); } this.kept = 0; this.date = null; this.held(q.def.r); } }
  aim(q, s) { const d = q.d, r = q.def.r; if (s.s === 'meet') return d.a ? { x: d.a.x, z: d.a.z, r: 1.2 } : { x: r.home[0], z: r.home[1], r: 1.2 }; if (s.s === 'home') return { x: r.home[0], z: r.home[1], r: 1.6 }; const V = d.V; return !V || V.drive || this.back?.id === 'skate' ? null : { ...V, r: 1.6 }; }
  state(q, s) { const d = q.d; if (s.s === 'go' && d.V?.drive) return d.m < 900 ? `${Math.round(Math.min(900, d.m) / 10) * 10} of 900 m` : 'Stop where you like the view, and get off'; return ''; }
  run(q, s, d, dt, live) {
    const m = this.me(), M = this.mate; if (s.s === 'meet') { const a = d.a; if (!a) return; if (live) d.t += dt; const e = hyp(a.x - m.x, a.z - m.z); a.m.visible = hyp(a.x - this.cam.position.x, a.z - this.cam.position.z) < 75; if (e < 80) { if (e < 9 && live) { a.face = Math.atan2(m.x - a.x, m.z - a.z); if (!d.hi) { d.hi = 1; base(a.m, null); act(a.m, 'wave'); } } a.step(dt); } if (d.t > 780 && live && e > 40) { this.quests.act.splice(this.quests.act.indexOf(q), 1); if (this.quests.track === q) this.quests.track = this.quests.act[0] || null; this.kept = 1; this.clear(q); q.def.r.b = Math.max(0, q.def.r.b - 8); this.ui.toast(q.def.r.n, 'I waited for a long time. I\'m going back up. Good night.', 7000); this.quests.save(); } return; }
    if (!M) return; if (s.s === 'go' && d.V?.drive && live && !this.S.foot) { d.m += Math.abs(this.rider.v) * dt; if (d.m >= 900 && !d.told) { d.told = 1; this.jobs.crew.say(M, 'Stop somewhere. I want to look at it for a minute.', 5200); } } this.quests.quiet();
  }
  /** is she close enough to do something together? */
  by(d = 5) { const M = this.mate, f = this.walk.foot; return !!M && M.shown && M.st === 'foot' && !M.pil && M.act !== 'down' && M.R === f.room && hyp(M.x - f.x, M.z - f.z) < d && Math.abs(M.y - f.y) < 1.6; }
  here(q, s) {
    const f = this.walk.foot, d = q.d, r = q.def.r, n = short(r.n); if (!this.S.foot || this.jobs.fighting) return []; if (s.s === 'meet') return d.a ? [{ x: d.a.x, z: d.a.z, r: 2.1, label: `Talk to ${n}`, f: () => this.met(q) }] : [];
    if (!this.by()) return []; if (s.s === 'home') return hyp(f.x - r.home[0], f.z - r.home[1]) < 5 ? [{ x: f.x + Math.sin(f.h) * .4, z: f.z + Math.cos(f.h) * .4, r: 3, label: 'Say good night', f: () => this.night(q) }] : [];
    const V = d.V, p = q.def.plan, at = { x: f.x + Math.sin(f.h) * .4, z: f.z + Math.cos(f.h) * .4, r: 3 }; if (!V) return []; if (V.drive) return d.m >= 900 && !f.room ? [{ ...at, label: `Look at the view with ${n}`, f: () => this.evening(q) }] : []; const R = V.R, open1 = R.street, near = open1 ? !f.room && hyp(R.cx - f.x, R.cz - f.z) < Math.max(R.w, R.D) / 2 + 2.6 : f.room === R; if (!near) return []; const w = { coffee: 'Sit down together', walk: 'Sit down together', dinner: 'Take the free table', picnic: 'Sit down on the blanket', sing: `Sing with ${n}`, claw: `Try the claw machines with ${n}`, arena: `Shoot threes for ${n}`, kite: `Fly kites with ${n}`, kart: `Race ${n}`, bird: `Play badminton with ${n}`, fountain: `Run through the water with ${n}`, paint: `Paint the wall with ${n}`, pipe: `Skate for ${n}`, climb: `Climb it for ${n}`, laser: `Play laser tag with ${n}`, cue: `Play pool with ${n}`, wheel: `Ride the wheel with ${n}`, dance: `Dance with ${n}`, movie: `Watch a movie with ${n}`, show: `See a show with ${n}` }[p]; return [{ ...at, label: w, f: () => this.evening(q) }];
  }
  /** she's at her door, and there you are */
  async met(q) {
    const r = q.def.r, a = q.d.a, late = q.d.t > 260, o = { id: '-', n: r.n, zh: r.zh, g: { x: a.x, z: a.z }, h: r.look.h, actor: a }; a.face = Math.atan2(this.walk.foot.x - a.x, this.walk.foot.z - a.z); if (late) this.date.mood -= 1; if (this.others(r)) { if (await this.heard(o, r) < 0) { this.quests.close(o); this.kept = 1; const Q = this.quests; Q.act.splice(Q.act.indexOf(q), 1); if (Q.track === q) Q.track = Q.act[0] || null; this.clear(q); Q.save(); return; } } else await this.say(o, [...(late ? [pick(X.LATE)] : []), ...pick(X.MEET[r.t])]); this.quests.close(o); q.d.took = 1; q.d.a = null; this.bring(r, a); this.quests.advance(q);
  }
  others(r) { return r.st >= 2 && !r.hrd && Object.values(this.rec).some(o => o !== r && o.st >= 2 && o.city === r.city && o.d > 0 && (r.d > 1 || r.st > 2)); }
  async heard(o, r) { r.hrd = 1; const [t, A] = X.HEARD, i = await this.ask(o, t, A.map(a => a[0])); await this.say(o, A[i][2]); if (i) { this.gain(r, -14); if (r.st > 2) r.st = 2; r.mad = this.T + 420; return -1; } this.gain(r, -4); return 1; }

  /** the part everybody remembers */
  async evening(q) {
    const { r, P, plan } = q.def, M = this.mate, V = q.d.V, R = V.R, W = SEVEN[r.w], D = this.date, f = this.walk.foot; if (this.run1) return; this.run1 = 1; try {
      this.lock(M, 1); let T = null; if (P.p && this.S.money >= P.p) { this.S.money -= P.p; this.ui.pop('-' + money(P.p)); this.snd.tick(); } const poor = P.p > this.S.money + P.p;
      if (R && !P.on) T = this.seats(R, plan); if (T) { const [a, b] = T; this.side = 1; const go = [this.duo.put(0, a), this.duo.put(1, b)]; this.wide(T); await Promise.race([Promise.all(go), this.wait(11)]); this.sit(T); await this.wait(.6); } else this.shot('two'); this.quests.quiet();
      if (P.on !== 'drive') await this.hear([...(poor ? [pick(X.HERS)] : []), ...P.at]); else await this.hear(pick([['Look at it. All of it. And we\'re the only two people standing still.'], ['Turn the engine off. ...Listen. You can hear the whole city breathing.']]));
      if (P.on && P.on !== 'drive') { const n = await this.play(P.on, q); if (n === null) { this.run1 = 0; return; } const ok = P.best ? n >= P.best : 1; D.mood += ok ? 2 : 0; this.lock(M, 1); this.shot('two'); await this.hear(pick(P.on === 'film' && X.FILM[this.walk.theater?.last] || P.on === 'stage' && X.SHOW[this.walk.bill?.last] || (ok ? P.good : P.bad))); if (P.on === 'waltz') await this.turn(); } else if (P.on === 'drive') D.mood += D.hits > 2 ? -1 : 2;
      const deep = W && W.deep[Math.min(r.d, 2)], beside = plan === 'walk' || plan === 'picnic' || P.on === 'drive', asks = []; if (deep && !(r.dp > r.d)) { asks.push(deep); r.dp = r.d + 1; } asks.push(this.once(r, beside ? 'bs' : 'tb', beside ? X.BESIDE : X.TABLE)); if (!P.on && !deep) asks.push(this.once(r, beside ? 'tb' : 'tb', X.TABLE));
      for (const [i, [t, A]] of asks.entries()) { this.shot('her'); const l = Array.isArray(t) ? t : [t]; if (l.length > 1) await this.hear(l); const j = await this.pickLine(l.at(-1), A.map(a => a[0])); const v = this.land(r, A[j][1]); D.mood += clamp(v, -2, 3); if (/hand/.test(A[j][0]) && v >= 0) this.hand = 1; await this.wait(.5); act(M.m, v > 1 ? 'laugh' : v < 0 ? 'down' : 'yes'); await this.hear(A[j][2]); }
      if (!P.on) { this.shot('two'); await this.hear(pick(D.mood >= 3 ? X.OVER.good : X.OVER.bad)); } this.shot('two'); this.near1 = 0; if (T) { this.up(); await Promise.race([this.duo.end(), this.wait(8)]); } this.unlock(); this.quests.advance(q);
    } finally { this.near1 = this.run1 = 0; this.side = 1; if (this.two && !this.back) this.unlock(); }
  }
  /** two places next to each other, from what the room has kept free */
  seats(R, plan) {
    const w = (x, z) => this.inner.world(R, x, z), f = this.walk.foot, y = R.fy; let L = R.two; if (!L && (R.key === 'xseat' || R.key === 'xbench')) { const c = R.w / 2, a = R.key === 'xseat' ? [-.36, .36] : [-.12, -.74]; L = [[c + a[0], -.78, 0], [c + a[1], -.78, 0], .47, [c, .35]]; } if (!L) return null; const [a, b, s, v] = L, lawn = plan === 'picnic', far = (q, p) => { const [x, z] = w(q[0], q[1]); return hyp(x - p.x, z - p.z); }, M = this.mate, swap = far(a, f) + far(b, M) > far(b, f) + far(a, M), O = swap ? [b, a] : [a, b], beside = Math.abs(a[2] - b[2]) < .5; this.near1 = beside;
    return O.map((q, i) => { const [x, z] = w(q[0], q[1]), via = []; if (v) via.push(w(v[0] + (q[0] - v[0]) * .3, v[1])); if (v && R.key !== 'xseat' && R.key !== 'xbench' && !lawn) via.push(w(q[0] * 1 + 0, v[1] - .35)); void i; return { x, z, h: R.yaw + q[2] + (q[2] || !beside ? 0 : (q[0] < O[1 - i][0] ? 1 : -1) * .2), y, pose: lawn ? 'lawn' : 'chat', seat: s, via }; });
  }
  sit(T) { this.duo.L.forEach((q, i) => { const t = T[i]; if (hyp(q.x - t.x, q.z - t.z) > .05 || !q.pose) { q.path = []; q.done = null; q.x = t.x; q.z = t.z; q.h = q.th = t.h; q.gy = t.y; this.duo.pose(i, t.pose, t.seat); } }); }
  up() { for (const i of [0, 1]) this.duo.pose(i, null); }
  /** from a little way off, while you walk to the table */
  wide(T) { const x = (T[0].x + T[1].x) / 2, z = (T[0].z + T[1].z) / 2, y = T[0].y, R = this.mate.R, f = this.walk.foot, a0 = Math.atan2(f.x - x, f.z - z), L = []; for (const d of [3.1, 2.4]) for (const a of [.9, -.9, .5, -.5, 1.4, -1.4]) L.push([x + Math.sin(a0 + a) * d, y + 1.75, z + Math.cos(a0 + a) * d]); const t = new THREE.Vector3(x, y + 1.05, z); this.walk.cine({ pos: this.duo.best(L, t, R), tgt: t, k: 0, fov: 46, t: 0, sway: 1, me: 1 }); }
  /** the thing you came to do. Resolves to how it went, or null if it never started */
  play(id, q) {
    const w = this.walk, M = this.mate; return new Promise(done => {
      this.unlock(); this.got = undefined; this.back = { id, done, t: 0, n: w.sport?.rec.n }; void q; if (id === 'three') { M.wait = true; w.sport.go('three'); } else if (id === 'skate') { w.rink.paid = 1; q.def.steps[q.i].txt = `Skate with ${short(M.heart.n)}, for as long as you like`; this.back.went = 0; this.walk.ui.toast(M.heart.n, 'Well? Are we going out there, or are we going to look at it?', 5600); } else if (id === 'wheel') { M.duo = 1; w.sitWheel(); } else if (id === 'kite') w.sport.start('kite', { i: w.sport.more.kite.mine0(), date: 1 }); else if (id === 'jets') w.sport.start('jets', { date: 1 }); else if (id === 'kart') w.sport.begin('kart', { m: 'race', i: Math.min(1, w.sport.more.kart.rank), date: 1 }); else if (id === 'bird') w.sport.begin('bird', { m: 'rally', date: 1 }); else if (id === 'mural') w.sport.start('mural', { m: 'pic', date: 1 }); else if (id === 'pops') { M.wait = true; w.sport.begin('pops', { m: 'ten', date: 1 }); } else if (id === 'laser') w.sport.begin('laser', { m: 'team', i: Math.min(3, w.sport.rec.w.laser || 0), date: 1 }); else if (id === 'cue') w.sport.begin('cue', { m: 'duel', k: 8, to: 1, date: 1 }); else if (id === 'pipe') { M.wait = true; w.sport.start('skate', { i: Math.min(4, w.sport.more.skate.rank()) }); } else if (id === 'wall') { M.wait = true; w.sport.start('wall', { i: 0 }); } else w.play(id); if (this.S.mode === 'ride' && !['three', 'skate', 'kite', 'jets', 'mural', 'pops', 'pipe', 'wall', 'laser', 'kart', 'cue', 'bird'].includes(id)) { this.back = null; done(0); } });
  }
  /** quests.score() and sport.js pass every result on */
  score(id, n) { if (id === 'skate' && this.back?.id === 'pipe') id = 'pipe'; if (this.back?.id === id) this.got = Math.max(this.got || 0, n); }
  /** after the music game: slowly round and round, for as long as the song lasts */
  async turn() {
    const R = this.walk.foot.room, L = this.duo.L, mid = R && [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2], [2, 1], [-2, 1]].map(([a, b]) => this.inner.world(R, R.w / 2 + a, -R.D / 2 + b)).find(([x, z]) => open(x, z, .85, R) && L.every(q => clearTo(q.x, q.z, x, z, R) === 1)); if (mid) { const [x, z] = mid, h = Math.atan2(L[1].x - L[0].x, L[1].z - L[0].z), s = Math.sin(h) * .3, c = Math.cos(h) * .3; this.shot('two', { far: 2.6 }); await Promise.race([Promise.all([this.duo.put(0, { x: x - s, z: z - c, h }), this.duo.put(1, { x: x + s, z: z + c, h: h + PI })]), this.wait(9)]); }
    await this.meet(.5); this.duo.pose(0, 'waltz1'); this.duo.pose(1, 'waltz2'); this.duo.spin(.75, .27); const n = [392, 494, 587, 494, 440, 523, 659, 523]; for (let i = 0; i < 4; i++) { this.shot('two', { far: 1.9 - i * .1, s: i % 2 ? -1 : 1 }); for (let k = 0; k < 4; k++) { this.snd.note?.(n[(i * 4 + k) % 8] / 2, .9, 0, 'triangle', .09); this.snd.note?.(n[(i * 4 + k) % 8], .7, 0, 'sine', .06); await this.wait(.72); } } this.duo.spin(0); this.duo.pose(0, null); this.duo.pose(1, null); await this.meet(.85); }

  /** at her door */
  async night(q) {
    const r = q.def.r, M = this.mate, D = this.date, Q = this.quests; if (this.run1) return; this.run1 = 1; try {
      this.lock(M, 1); this.side = 1; this.shot('her'); const g = D.mood >= 5 ? 'good' : D.mood >= 1 ? 'ok' : 'bad', L = [['Hug her', 'hug', r.b >= 18 && g !== 'bad'], ['Kiss her on the cheek', 'cheek', r.b >= 28 && g !== 'bad'], ['Kiss her', 'kiss', r.b >= 40 && g === 'good' || r.st > 2 && g !== 'bad']]; const us = r.st === 2 && r.d >= 2 && r.b >= 55; if (us) L.unshift(['Tell her you don\'t want to see anybody else', 'us', r.b >= 62 && g !== 'bad']); L.push(['Just say good night', 'bye', 1]); let line = pick(X.DOOR[g][r.t]); this.gain(r, g === 'good' ? 14 : g === 'ok' ? 7 : -6);
      for (;;) { const i = await this.pickLine(line, L.map(l => l[0])), [, k, y] = L[i]; if (k === 'us') { await this.tell('You', [X.US.ask]); if (y) { r.st = 3; this.gain(r, 8); const W = SEVEN[r.w]; await this.hear(W ? W.yes : pick(X.US.yes[r.t])); this.walk.did('together'); this.kissed = 1; await this.kiss(r); this.ui.card('', `${short(r.n)} and you`, 'Together, from tonight'); } else { L.splice(i, 1); line = pick(X.US.no[r.t]); continue; } } else if (k === 'bye') await this.hear('Good night. Go carefully.'); else { if (y) { if (k === 'hug') await this.hug(r); else if (k === 'cheek') await this.cheek(); else { await this.kiss(r); this.walk.did('first kiss'); } this.gain(r, { hug: 2, cheek: 3, kiss: 5 }[k]); } else { this.duo.do(1, 'no'); this.gain(r, -1); } await this.hear(pick(X.BYE[k][y ? 'y' : 'n'])); } break; }
      r.d++; if (r.st < 2 && (g !== 'bad' || r.b >= 30)) r.st = 2; r.next = this.T + 420; r.tm = this.T; r.hrd = 0; this.unlock(); this.kept = 1; Q.act.splice(Q.act.indexOf(q), 1); if (Q.track === q) Q.track = Q.act[0] || null; this.clear(q); Q.save(); this.keep(); this.snd.ding(1); this.record?.()?.add?.('dates');
    } finally { this.run1 = 0; if (this.two) this.unlock(); }
  }

  // ================= on the road =================
  /** every frame, from crew.js: true if they're being moved here */
  ride(M, dt) { if (M.hop) { this.hop(M, dt); return true; } if (M.pil && (this.S.foot || this.rider.car)) { this.pil(); return true; } if (this.S.foot || this.rider.car || M.act === 'down' || M.wait && !M.pil) return false; return this.pillion(M, dt); }
  /** you drove off without them. They come walking up once you've stopped */
  comeUp(M) { const r = this.rider; M.retry = .5; if (Math.abs(r.v) > .5) return; const c = this.cam.position; for (let i = 0; i < 40; i++) { const a = r.h + PI + (i % 2 ? 1 : -1) * i * .06, d = 9 + i % 7, x = r.x + Math.sin(a) * d, z = r.z + Math.cos(a) * d; if (!open(x, z, .35) || (x - c.x) * (r.x - c.x) + (z - c.z) * (r.z - c.z) > 0) continue; M.put(x, z, null); M.yaw = Math.atan2(r.x - x, r.z - z); M.pt = 0; this.jobs.crew.say(M, pick(['There you are. I took a taxi. You\'re paying me back.', 'You drove off without me! I had to run after a bus.']), 5200); return; } }
  /** she rides behind you, holding on (ride() calls this instead of giving her a scooter). false: nothing to do */
  pillion(M, dt) {
    const r = this.rider;
    const root = r.m.root, sd = [r.x + Math.cos(r.h) * .75 - Math.sin(r.h) * .45, r.z - Math.sin(r.h) * .75 - Math.cos(r.h) * .45], d = hyp(sd[0] - M.x, sd[1] - M.z); M.path.length = 0;
    if (!M.pil) { M.pt = (M.pt || 0) + dt; if (d > 45 || M.pt > 14 && d > 3) { M.shown = false; M.retry = 2; M.pt = 0; return true; } if (d < .5 || M.pt > 5 && d < 2.4) { M.pil = { t: 0, x: M.x, y: M.y, z: M.z, h: M.yaw }; M.R = null; base(M.m, 'pillion'); M.m.cast.visible = false; this.snd.tick?.(); } else { this.jobs.crew.to(M, sd[0], sd[1], dt, 5.4); this.jobs.crew.pose(M, dt); return true; } }
    M.pt = 0; const P = M.pil; P.t += dt; root.updateMatrixWorld(true); const v = this.v1 ||= new THREE.Vector3(), q = this.q1 ||= new THREE.Quaternion(), k = clamp(P.t / .55, 0, 1), e = k * k * (3 - 2 * k); v.set(0, .365, -.43).applyMatrix4(r.m.body.matrixWorld); q.setFromRotationMatrix(r.m.body.matrixWorld); const m = M.m; m.position.set(P.x + (v.x - P.x) * e, P.y + (v.y - P.y) * e + Math.sin(k * PI) * .22, P.z + (v.z - P.z) * e); if (k < 1) m.rotation.set(0, P.h + angDiff(P.h, r.h) * e, 0); else m.quaternion.copy(q); m.walk(.05); m.material = M.out; M.x = m.position.x; M.z = m.position.z; M.y = r.y; M.yaw = r.h; M.v = 0; return true;
  }
  /** off she gets */
  pil() { const M = this.mate; if (!M?.pil) return; const r = this.rider, f = this.walk.foot; M.pil = null; M.m.cast.visible = true; base(M.m, null); M.m.rotation.set(0, r.h, 0); const p = [[-.8, -.5], [.8, -.7], [0, -1.6], [-.9, .3]].map(([a, b]) => [r.x + Math.cos(r.h) * a + Math.sin(r.h) * b, r.z - Math.sin(r.h) * a + Math.cos(r.h) * b]).find(([x, z]) => open(x, z, .25) && hyp(x - f.x, z - f.z) > .5) || [M.x, M.z]; M.hop = { t: 0, x: M.x, z: M.z, y: M.m.position.y, p }; }
  /** down off the saddle */
  hop(M, dt) { const h = M.hop; h.t += dt; const k = clamp(h.t / .5, 0, 1), e = k * k * (3 - 2 * k), y = ground(h.p[0], h.p[1]); M.x = h.x + (h.p[0] - h.x) * e; M.z = h.z + (h.p[1] - h.z) * e; M.y = y; M.m.position.set(M.x, h.y + (y - h.y) * e + Math.sin(k * PI) * .16, M.z); M.m.rotation.set(0, M.yaw, 0); M.m.walk(.05); if (k >= 1) { M.hop = null; M.put(M.x, M.z, null, y); } }
  /** things that spoil an evening: quests.emit() passes on every knock */
  hit(v) { const D = this.date, M = this.mate; if (!M || v < 4 || this.S.foot || (this.ht || 0) > this.T) return; this.ht = this.T + 9; if (D) { D.hits++; D.mood -= M.heart.t === 'bold' ? .5 : 1; } this.jobs.crew.say(M, pick(X.CRASH[M.heart.t]), 4200); }

  // ================= the seven =================
  /** where each of them can be found in this city */
  place() {
    this.posts = {}; for (const k in SEVEN) { const W = SEVEN[k]; if (W.city !== CITY && W.city !== 'ship') continue; const key = W.city === 'ship' ? 's_term' : W.near, a = W.at || [-42, 30], L = this.inner.list.filter(R => R.key === key && !R.up && !R.b?.hub && !(R.b?.ship && !R.land && key !== 's_term')).sort((p, q) => hyp(p.cx - a[0], p.cz - a[1]) - hyp(q.cx - a[0], q.cz - a[1])), R = L[0]; if (!R) continue; const g = this.quests.locR(R).d, [x, z] = this.beside(R, g); this.posts[k] = { x, z, R, yaw: Math.atan2(R.nx, R.nz) + .3 }; }
  }
  out(k) { return this.mate?.heart.w === k || this.quests.act.some(q => q.code?.startsWith(`H:w:${k}:`)); }
  stand(dt, m) {
    for (const k in this.posts) { const p = this.posts[k], a = this.her[k], d = hyp(p.x - m.x, p.z - m.z); if (this.out(k)) { if (a) { this.quests.walkOff(a); this.her[k] = null; } continue; } if (!a) { if (d < 70 && d > (this.seen1 ? 14 : 0)) { const W = SEVEN[k], b = this.her[k] = new Actor(this.scene, { ...W.look, detail: 1 }, p.x, p.z, p.yaw); base(b.m, W.pose); b.face = null; } continue; } if (d > 95) { a.off(); this.her[k] = null; continue; } if (this.duo.on && this.duo.L[1].m === a.m) continue; const c = this.cam.position; a.m.visible = hyp(a.x - c.x, a.z - c.z) < 80; const talk = this.quests.spk?.m === a.m && this.S.mode === 'talk', in1 = d < 3.4 && this.S.foot && !m.room; if (in1 !== !!a.in1) { a.in1 = in1; base(a.m, in1 ? null : SEVEN[k].pose); } a.face = in1 || talk ? Math.atan2(m.x - a.x, m.z - a.z) : p.yaw; a.step(dt); }
    this.seen1 = 1;
  }
  near(near) { for (const k in this.her) { const a = this.her[k]; if (!a) continue; const r = this.rec['w:' + k]; near(a.x, a.z, 2.3, .6, () => ({ id: 'q', label: `Talk to ${r?.met ? short(SEVEN[k].n) : 'her'}`, f: () => this.talk({ w: k, id: 'w:' + k, n: SEVEN[k].n, zh: '', g: { x: a.x, z: a.z }, h: a.h, actor: a }) })); } }
  /** marks over heads, and pins on the map */
  tags(m, tag) { for (const k in this.her) { const a = this.her[k]; if (!a) continue; const e = hyp(a.x - m.x, a.z - m.z); if (e < 24) tag.push([e, a.x, a.y + 2.05 * a.h, a.z, 'heart']); } const q = this.date?.q, a = q?.d?.a; if (a) tag.push([-50, a.x, a.y + 2.05 * a.h, a.z, 'heart']); }
  pins(A) { for (const k in this.posts) { const r = this.rec['w:' + k]; if (r?.met && !this.out(k)) A.add('help', this.posts[k].x, this.posts[k].z, SEVEN[k].n, SEVEN[k].job, { big: 1, c: '#ff6a9a', zh: SEVEN[k].zh }); } }

  // ================= the phone =================
  /** how things stand, in a few words */
  how(r) { return r.st > 2 ? 'You\'re together' : r.st === 2 ? r.d > 1 ? `You\'ve been out ${r.d} times` : 'You\'ve been out once' : r.num ? 'You\'ve got her number' : r.b >= 22 ? 'A friend' : 'You\'ve talked'; }
  page(b, ph) {
    const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, r = this.sel && this.rec[this.sel]; if (r) { this.person(b, ph, r, el); return; }
    const L = Object.values(this.rec).filter(r => r.num || r.met || r.b >= 10).sort((a, b) => b.st - a.st || b.b - a.b), U = Object.keys(this.posts).filter(k => !this.rec['w:' + k]?.met); if (!L.length) b.append(el('p', 'no', 'Nobody yet. Stop anybody in the street, choose "Just talk," and see how it goes.'));
    for (const q of L) this.line(ph.row(b, q.n, `${this.how(q)}${q.city !== CITY && TOWNS[q.city] ? `. In ${TOWNS[q.city]}` : ''}`, 'Open', () => { this.sel = q.id; ph.open('heart'); }), q, el); if (U.length) b.append(el('h3', '', 'People worth meeting')); for (const k of U) { const p = this.posts[k]; ph.row(b, SEVEN[k].city === 'ship' ? 'Somebody by the cruise terminal' : `Somebody outside ${roomName(p.R).en}`, SEVEN[k].job.split(/[.,]/)[0], 'Show the way', () => { this.atlas.set({ kind: 'pin', name: 'Somebody worth meeting', x: p.x, z: p.z }); ph.close(); }); }
  }
  line(row, r, el) { const i = el('i', 'hb'); i.style.setProperty('--v', (r.b / 100).toFixed(2)); row.firstChild.append(i); }
  person(b, ph, r, el) {
    const W = SEVEN[r.w], back = () => { this.sel = null; ph.open('heart'); }, here = r.city === CITY || r.city === 'ship', out = !!this.date || !!this.mate; ph.row(b, r.n, this.how(r), 'Back', back); const p = el('p', 'no', [W ? `${W.age}. ${W.job}. ${W.know}` : `${r.age}. ${r.job ? r.job[0].toUpperCase() + r.job.slice(1) + '. ' : ''}${{ warm: 'Warm, and easy to talk to.', dry: 'Dry. Laughs with one eyebrow.', shy: 'Shy, until you get to know them.', bold: 'Loud. Never bored for long.', calm: 'Serious. Likes a straight answer.' }[r.t]}`].join('')); b.append(p); this.line(p.parentNode.querySelector('.gr'), r, el);
    if (!r.num) { b.append(el('p', 'no', 'You haven\'t got their number.')); return; } if (!here) { b.append(el('p', 'no', `${short(r.n)} is in ${TOWNS[r.city]}, and you're in ${TOWNS[CITY]}.`)); }
    ph.row(b, 'Call, just to talk', 'She likes it when you do', 'Call', () => { ph.close(); this.call(r); }); if (here && !out) { b.append(el('h3', '', 'Ask her out')); for (const k of this.plans(r)) { const P = X.PLANS[k]; ph.row(b, P.n, `${P.p ? money(P.p) : 'Free'}${W?.likes.includes(k) && r.k > 1 ? '. She\'d like this' : ''}`, 'Ask', () => { ph.close(); this.sel = null; this.invite2(r, k); }); } if (r.st > 1 && this.S.foot && !this.walk.foot.room) ph.row(b, 'Ask her to come over', 'She walks around with you for a while', 'Ask', () => { ph.close(); this.over(r); }); } else if (here && out) b.append(el('p', 'no', 'You\'re already with somebody.'));
    if (r.st > 1) ph.row(b, 'Stop seeing her', 'There\'s no nice way to do it', 'Tell her', async () => { ph.close(); this.sel = null; await this.tell('You', [X.LETGO.ask]); await this.tell(`${r.n}, on the phone`, [pick(X.LETGO.l[r.t])]); this.done1(); r.st = 1; r.b = 10; r.next = this.T + 1200; this.held(r); });
  }
  done1() { this.S.mode = 'ride'; this.world.frozen = false; document.body.classList.remove('talking'); base(this.walk.foot.m, null); }
  ring() { this.S.mode = 'talk'; this.world.frozen = true; document.body.classList.add('talking'); if (this.S.foot) base(this.walk.foot.m, 'call'); this.snd.msg?.(); }
  async call(r) { this.ring(); const n = `${r.n}, on the phone`, late = r.cl > this.T - 240; await this.tell(n, [pick(X.CALL[r.t])]); if (!late) { const [t, A] = this.once(r, 'tb', X.TABLE); const i = await new Promise(d => this.ui.choose(n, '', t, A.map(a => a[0]), d)); this.land(r, A[i][1]); await this.tell(n, [A[i][2].replace(/^\([^)]*\)\s*/, '') || '...']); } else await this.tell(n, ['You called ten minutes ago. ...I don\'t mind.']); r.cl = this.T; this.held(r); this.done1(); }
  async invite2(r, k) { this.ring(); const n = `${r.n}, on the phone`; await this.tell('You', [X.PLANS[k].ask]); const no = this.answer(r, k); await this.tell(n, [no || pick(X.YES[r.t])]); this.done1(); if (!no) this.begin(r, k); }
  async over(r) { this.ring(); await this.tell(`${r.n}, on the phone`, ['I\'m close by. Stay where you are, I\'ll find you.']); this.done1(); this.bring(r); }

  // ================= every frame =================
  step(dt, playing) {
    for (let i = this.waits.length - 1; i >= 0; i--) if ((this.waits[i][0] -= dt) <= 0) this.waits.splice(i, 1)[0][1](); this.duo.step(dt); const S = this.S, f = this.walk.foot, M = this.mate; if (S.mode === 'title' || S.mode === 'load' || S.mode === 'end') return; if (this.dirty && (this.dirty -= dt) <= 0) this.keep(); this.stand(dt, S.foot ? f : this.rider);
    const B = this.back; if (B) { B.t += dt; if (B.id === 'wheel' && M && S.mode === 'sit') { const s = this.walk.seat, v = this.v2 ||= new THREE.Vector3(); s.pos(v); M.m.visible = true; M.m.position.set(v.x + .46, v.y - 1.12, v.z - .62); M.m.rotation.set(0, -.9, 0); if (!B.sat) { B.sat = 1; base(M.m, 'chat', { lap: 1 }); snap(M.m, 'chat'); } M.m.walk(.05); if (B.t > 9 && !B.said) { B.said = 1; this.jobs.crew.say(M, pick(['Oh. Okay. That\'s high. That\'s really pretty, and it\'s really high.', 'You can see my roof from here. I think that\'s my laundry.', 'Don\'t rock it. ...Did you just rock it?']), 5600); } } if (B.id === 'skate') { if (this.walk.foot.ice) B.went = 1; else if ((B.went || B.t > 150) && S.mode === 'ride') { this.back = null; B.done(this.got || 0); } } else if (['three', 'kite', 'jets', 'mural', 'pops', 'pipe', 'wall', 'laser', 'kart', 'cue', 'bird'].includes(B.id) && this.walk.sport.rec.n === B.n) { if (S.mode === 'ride' && B.t > 14) { this.back = null; M.wait = false; B.done(null); } } else if (B.t > .6 && S.mode === 'ride' && !this.walk.busy && !S.film && !this.walk.theater?.on && !this.walk.bill?.on) { this.back = null; if (B.id === 'wheel') { base(M.m, null); M.duo = 0; } if (['three', 'pipe', 'wall'].includes(B.id)) { M.wait = false; } if (!this.by(9) && M) { const s = this.near2(f); M.put(s[0], s[1], f.room, f.y); M.yaw = f.h + PI; } B.done(this.got || 0); } }
    if (!playing) return; if (S.mode === 'ride') this.T += dt; if (S.mode !== 'ride') return;
    if (M) { const r = M.heart, F = this.jobs.fighting; if (F) this.fr = 1; else if (this.fr) { this.fr = 0; if (this.date) this.date.mood -= r.t === 'bold' ? .5 : 1.5; this.walk.wait(() => this.mate === M && this.jobs.crew.say(M, pick(X.SCARED[r.t]), 5200), 1500); } if (!F && (this.mt -= dt) < 0) { this.mt = 34 + Math.random() * 14; const l = X.ONWAY[r.t]; if (M.shown && this.wi < l.length) this.jobs.crew.say(M, l[this.wi++], 5600); }
      const hold = this.hand && S.foot && !F && !S.phone && this.by(.98) && !f.air && !f.wet && !f.low && !f.on2 && !f.room?.lift && f.v < 3.4 && !(M.wait) && f.fp !== 1; M.near = this.hand && S.foot && !F && !f.room?.lift ? 1 : 0; if (hold) { const dx = M.x - f.x, dz = M.z - f.z, s = dx * Math.cos(f.h) - dz * Math.sin(f.h) > 0 ? 1 : -1, al = Math.abs(dx * Math.sin(f.h) + dz * Math.cos(f.h)); if (al < .42) { this.held1 = 1; base(f.m, s > 0 ? 'handL' : 'handR'); base(M.m, s > 0 ? 'handR' : 'handL'); } else this.drop1(M); } else this.drop1(M); }
    else if (this.held1) this.free();
    // somebody writes to you now and then
    if ((this.tx -= dt) < 0) { this.tx = 200 + Math.random() * 180; const L = Object.values(this.rec).filter(r => r.num && r.st && r !== M?.heart && r !== this.date?.r && this.T - (r.tm || 0) > 90 && !(r.mad > this.T)); if (L.length && !this.jobs.fighting && !this.jobs.chase?.on) { const r = L.sort((a, b) => (a.tm || 0) - (b.tm || 0))[0], W = SEVEN[r.w], l = W && Math.random() < .6 ? W.text : X.TEXTS[r.t][this.close(r)]; r.tm = this.T; r.ti = (r.ti ?? -1) + 1; this.ui.toast(r.n, l[r.ti % l.length], 6500); this.snd.msg?.(); } }
  }
  drop1(M) { if (!this.held1) return; this.free(); base(M.m, null); }
  near2(f) { for (const a of [0, .6, -.6, 1.2, -1.2, 2, -2, PI]) { const x = f.x + Math.sin(f.h + a) * .95, z = f.z + Math.cos(f.h + a) * .95; if (open(x, z, .25, f.room)) return [x, z]; } return [f.x + .5, f.z + .5]; }
  /** your arms are busy (quests.bodies) */
  get arms() { return !!this.held1 || this.duo.on; }
}
export { damp, push, rest, LIFE, short };

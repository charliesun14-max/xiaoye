// Settling things. Somebody in the neighborhood has a small table, and two people who can't stand each other are coming to sit at it. You're the one in the middle.
// Each of them says what they want. You look at them, because what's really the matter shows somewhere: in their hands, in what they've brought. You have three questions. Ask the right one of each, and you know enough to find a way out that both can live with.
// Ask the wrong ones and they get louder, until one of them gets up. Words: settletext.js. Any hour, all three cities.
import { THREE, GB, col, clamp, angDiff } from './core.js';
import { CITY } from './where.js';
import { streetAt } from './plan.js';
import { Actor, spot, walkway, ground } from './actors.js';
import { act, base } from './acts.js';
import { open, clearTo } from './guns.js';
import { fit } from './dress.js';
import { TABLE, SAID } from './settletext.js';

const { sin, cos, abs, min, max, random, hypot: hyp, atan2, PI } = Math, pick = a => a[random() * a.length | 0], K = { ...TABLE.keep, look: fit(TABLE.keep.look) }, HUE = '#e0a878', SIDE = .84;
const JOBS = TABLE.jobs.map(D => ({ ...D, a: [D.a[0], fit(D.a[1], 1)], b: [D.b[0], fit(D.b[1], 2)] }));
/** where the table is: near [x, z] */
const CORNER = { taipei: [-160, -36], seoul: [104, 60], shanghai: [60, -90] }[CITY];
const START = .48, UP = .82, ASKS = 3, PAY = { fair: 480, one: 240, split: 300, walk: 60 };
export class Settle {
  /** c: S ui snd scene cam mats walk rider jobs runs law world save money voices() brk */
  constructor(c) {
    Object.assign(this, c); this.on = null; this.t = 0; this.fake = { id: 'sit', D: {}, G: [], riv: [] }; let b = null; for (let r = 40; r < 90 && !b; r += 25) for (let i = 0; i < 40 && !b; i++) { const q = spot(...CORNER, 0, r, 900 + i); if (hyp(q[0] - CORNER[0], q[1] - CORNER[1]) < r + 5 && this.room(...q)) b = q; } this.at = b || spot(...CORNER, 0, 60, 7);
    this.h = this.way(...this.at); const s = sin(this.h), k = cos(this.h), [x, z] = this.at; this.seat = [[x + k * SIDE, z - s * SIDE, this.h - PI / 2], [x - k * SIDE, z + s * SIDE, this.h + PI / 2]]; this.you = [x + s * .92, z + k * .92]; this.stand = [x - s * 1.15 + k * .3, z - k * 1.15 - s * .3]; this.runs.sit = this; this.join(this.runs);
  }
  /** a circle of free pavement */
  room(x, z) { for (let i = 0; i < 12; i++) { const a = i * PI / 6; if (!open(x + sin(a) * 1.35, z + cos(a) * 1.35, .3)) return false; } return open(x, z, .6); }
  /** which way the open side is */
  way(x, z) { let h = 0, b = -1; for (let i = 0; i < 8; i++) { const a = i * PI / 4; let q = 1; while (q < 8 && open(x + sin(a) * q, z + cos(a) * q, .2)) q += .5; if (q > b) { b = q; h = a; } } return h; }
  get mine() { const r = (this.S.runs ||= {}); return (r.sit ||= {})[CITY] ||= { n: 0, part: 0, done: [], old: [] }; }
  /** from when they sit down until one of them gets up */
  get deep() { return !!this.on && this.on.st !== 'come'; }
  join(R) {
    const me = this, was = (k, f) => { const o = R[k].bind(R); R[k] = (...a) => f(o, ...a); }, P = Object.getOwnPropertyDescriptor(R, 'on'), H = Object.getOwnPropertyDescriptor(R, 'hue'); Object.defineProperty(R, 'on', { configurable: true, get: () => P.get() || (me.deep && !me.inn ? me.fake : null), set: P.set }); Object.defineProperty(R, 'hue', { configurable: true, get: () => me.on && !R.shift?.live ? HUE : H.get() });
    was('action', o => me.act0() || o()); was('text', (o, a) => a.r === 'sit' ? me.text(a) : o(a)); was('do', (o, a) => a.r === 'sit' ? me.do(a) : o(a)); was('goal', o => o() || me.goal()); was('card', (o, l) => me.on && !R.shift?.live ? me.card() : o(l)); was('startT', (o, id) => id === 'sit' ? { x: me.stand[0], z: me.stand[1], name: K.n } : o(id)); was('reset', o => { me.reset(); o(); });
    was('list', o => [...o(), { id: 'sit', n: 'Settling things', zh: '', c: HUE, who: me.mine.n ? `${K.n}, ${me.mine.n} so far` : 'Somebody with a tea table', at: me.stand, where: streetAt(...me.stand).en, t: '', m: -1, w: !!me.mine.n }]); was('step', (o, dt, p) => { me.inn = 1; o(dt, p); me.inn = 0; me.step(dt, p); });
  }
  // ================= whose table it is =================
  busy() { return this.runs.on || this.runs.shift?.live || this.brk?.on || this.runs.due?.on || this.runs.dark?.on || this.runs.tail?.on || this.jobs.fighting || this.law.heat; }
  host() {
    const c = this.cam.position, [x, z] = this.stand, d = hyp(x - c.x, z - c.z), a = this.man; if (a) { if (d > 85) { a.off(); this.man = null; this.set.visible = false; } return; } if (d > 78) return; const m = this.man = new Actor(this.scene, K.look, x, z, this.h); m.y0 = this.h; base(m.m, 'wipe');
    if (!this.set) { const s = this.set = new THREE.Group(); s.add(this.table()); this.scene.add(s); s.position.set(this.at[0], ground(...this.at), this.at[1]); s.rotation.y = this.h; } this.set.visible = true;
  }
  /** a small round table, two stools, a pot and three cups */
  table() {
    const g = new GB(), W = col('#5a3a24'), T = col('#6e4a2e'), R = col({ taipei: '#b8322a', seoul: '#2f5f8a', shanghai: '#8a3a2a' }[CITY]), P = col('#7a4a34'), C = col('#e8e4da'), M = col('#8a8d90'); g.cyl(0, .66, .7, 0, .4, .41, 20, T); g.cyl(0, .02, .66, 0, .05, .04, 10, W); g.cyl(0, 0, .03, 0, .24, .2, 14, W); for (const s of [1, -1]) { g.cyl(s * SIDE, .4, .44, 0, .17, .17, 14, R); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; g.tube(s * SIDE + sin(a) * .15, 0, cos(a) * .15, s * SIDE + sin(a) * .11, .4, cos(a) * .11, .016, .016, 6, R, 0, [0, 0], 0); } }
    g.ball(0, .765, -.12, .075, P, 0, [0, 0], .86, 12); g.cyl(0, .82, .84, -.12, .035, .03, 10, P); g.ball(0, .855, -.12, .013, P); g.tube(.06, .75, -.12, .13, .81, -.12, .016, .01, 7, P, 0, [0, 0], 0); for (const [x, z] of [[.24, .02], [-.24, .02], [.02, .25]]) { g.cyl(x, .7, .745, z, .024, .034, 10, C); g.cyl(x, .738, .741, z, .029, .029, 10, col('#8a5a2a')); } g.cyl(-.15, .7, .92, -.2, .05, .05, 12, M); g.cyl(-.15, .92, .96, -.2, .035, .03, 10, R); return new THREE.Mesh(g.build(), this.mats.c);
  }
  P(who, a, look) { this.known(who, look); return { name: who, zh: '', x: a.x, z: a.z, y: a.y + (a.in ? 1.1 : 1.5) * (a.h || 1), a }; }
  who() { return this.mine.n ? K.n : K.was; }
  known(n, look) { const v = this.voices?.(); if (!v) return; if (look) v.like(n, n === K.was ? K.n : n, look); if (v.sit1) return; v.sit1 = 1; const b = v.beside, m = v.named, who = n => { const o = this.on; return n === K.n || n === K.was ? this.man : o?.P && n === o.D.a[0] ? o.P[0] : o?.P && n === o.D.b[0] ? o.P[1] : null; }; v.beside = n => b?.(n) || !!who(n); v.named = n => { const a = who(n); return a ? a.m : m?.(n); }; }
  act0() {
    const f = this.walk.foot, a = this.man, o = this.on; if (!this.S.foot || !a || f.room && !f.room.street) return null; const d = hyp(a.x - f.x, a.z - f.z); if (o) return o.st === 'come' && o.sat === 2 && hyp(this.at[0] - f.x, this.at[1] - f.z) < 2.5 ? { id: 'run', r: 'sit', k: 'sit', x: this.at[0], z: this.at[1], d: 0 } : o.st === 'come' && d < 2 ? { id: 'run', r: 'sit', k: 'man', x: a.x, z: a.z, d: 1 } : null;
    if (this.busy()) return null; return d < 2.4 && abs(a.y - (f.y || 0)) < 1.6 ? { id: 'run', r: 'sit', k: 'man', x: a.x, z: a.z, d: 1 } : null;
  }
  text(a) { return a.k === 'sit' ? 'Hear them out' : this.mine.n || this.on ? `Talk to ${K.n}` : 'Talk to the ' + K.was.replace(/^An? /, ''); }
  do(a) { if (a.k === 'sit') this.start(); else this.hello(); }
  hello() {
    const a = this.man, J = this.jobs, me = this.mine, P = this.P(this.who(), a, K.look), o = this.on; J.look?.(P); if (o) { J.choose(P, 'They\'re on their way. Do you want out of it?', [['No, I\'ll wait', null], ['I can\'t stay', () => { this.leave(); this.end(); this.ui.pop('You called it off'); }]]); return; }
    const old = me.old.splice(0, 1).map(([i, k]) => JOBS[i]?.later[k]).filter(Boolean), go = () => { J.look?.(P); J.choose(P, me.n ? K.again : K.hi, [[K.yes, () => this.brief(P)], [K.no, () => { if (!me.n) this.ui.toast(P.name, K.bye, 4200); }]]); }; if (old.length) { this.save(); J.talk(P, old, go); } else go();
  }
  next() { const me = this.mine; let L = JOBS.map((_, i) => i).filter(i => !me.done.includes(i)); if (!L.length) { me.done = me.done.slice(-1); L = JOBS.map((_, i) => i).filter(i => !me.done.includes(i)); } return this.only ?? (me.n ? pick(L) : L[0]); }
  brief(P) { const i = this.next(), D = JOBS[i]; this.jobs.look?.(P); this.jobs.talk(P, [...D.ask, ...(this.mine.n ? [] : [K.tip])], () => { this.jobs.look?.(P); this.jobs.choose(P, `${D.a[0]} and ${D.b[0]}. They'll be here in a minute.`, [['I\'ll hear them out', () => this.take(i, D)], ['On second thought, no', null]]); }); }
  /** they come from two different sides, and they don't look at each other */
  take(i, D) {
    const o = this.on = { i, D, st: 'come', sat: 0, t: 0, k: 0, asked: {}, know: [0, 0], hot: [START, START], due: [], P: [] }; [D.a, D.b].forEach(([n, l], j) => { const [sx, sz, sh] = this.seat[j]; let p = null; for (let t = 0; t < 60 && !p; t++) { const q = spot(...this.at, 9, 24, random() * 1e6 | 0), k = (q[0] - this.at[0]) * (sx - this.at[0]) + (q[1] - this.at[1]) * (sz - this.at[1]); if (hyp(q[0] - this.at[0], q[1] - this.at[1]) > 7 && open(...q, .4) && clearTo(...q, sx, sz) === 1 && (k > 0 || t > 34)) p = q; } p ||= [this.at[0] + sin(this.h) * 8, this.at[1] + cos(this.h) * 8]; const a = new Actor(this.scene, l, ...p, 0); o.P.push(a); this.known(n, l); const s = sin(sh), c = cos(sh), e = [sx - s * .34, sz - c * .34]; a.go([p, e], 1.5 + j * .12); a.onEnd = () => { a.onEnd = null; this.down(j); }; }); this.save();
  }
  down(j) { const o = this.on, a = o?.P[j]; if (!a) return; [a.x, a.z, a.yaw] = this.seat[j]; a.path = null; a.v = 0; a.face = a.yaw; a.fixY = true; a.y = ground(...this.at); base(a.m, 'seatup', { lap: 1 }); a.in = 1; o.sat++; this.snd.stroke?.(.2); this.snd.clack(); if (o.sat === 2) this.note('They\'re both here. Neither of them says hello.', 4200); }
  note(t, ms) { this.brk.note(t, ms); }
  soon(t, f) { this.on?.due.push([t, f]); }
  goal() { const o = this.on; return o && o.st === 'come' ? { x: this.at[0], z: this.at[1], name: K.n } : null; }
  card() { const o = this.on; return { c: HUE, icon: '?', step: o.sat === 2 ? 'Hear them out' : 'Wait for them at the table', zh: '', dish: o.D.n, where: '', note: 'Talk to ' + K.n + ' to call it off' }; }
  // ================= the table =================
  /** one of them: 0 or 1 */
  Q(j) { const o = this.on, [n, l] = j ? o.D.b : o.D.a; return this.P(n, o.P[j], l); }
  /** somebody says something, with the view on them */
  says(j, lines, done) { const o = this.on, P = this.Q(j), a = o.P[j]; o.last = j; this.turn(j); this.jobs.look?.(P); act(a.m, o.hot[j] > .7 ? pick(['point', 'say2']) : pick(['say1', 'say3', 'say2'])); this.jobs.talk(P, lines, done); }
  /** whoever is talking turns to you. The other one looks at the table, or away from it */
  turn(j) { const o = this.on; o.P.forEach((a, i) => { if (!a.in) return; const h = this.seat[i][2], y = atan2(this.you[0] - a.x, this.you[1] - a.z); a.want = i === j ? h + angDiff(h, y) * .75 : h - angDiff(h, y) * (o.hot[i] > .6 ? .5 : 0); }); }
  /** what you see, with no voice of its own */
  tells(j, line, done) { const P = this.Q(j); this.jobs.look?.(P); this.jobs.talk({ ...P, name: '' }, [line], done); }
  start() {
    const o = this.on, f = this.walk.foot, D = o.D; o.st = 'sit'; [f.x, f.z] = this.you; f.h = f.yaw = this.h + PI; f.auto = null; f.v = 0; f.pin = 1; f.resolve?.(); this.note(''); if (this.man) { base(this.man.m, null); act(this.man.m, 'use'); }
    this.tells(0, SAID.sit, () => this.says(0, [D.open[0]], () => this.says(1, [D.open[1]], () => this.tells(0, D.see[0], () => this.tells(1, D.see[1], () => this.ask())))));
  }
  mood(j, d) { const o = this.on; o.hot[j] = clamp(o.hot[j] + d, .05, 1); const v = this.voices?.(); if (v?.feel) v.feel(o.P[j].m, o.hot[j] > .6 ? 2 : o.know[j] ? 3 : 0, o.hot[j] > .6 || o.know[j] ? 60 : 0); }
  ask() {
    const o = this.on, J = this.jobs, D = o.D, left = ASKS - o.k; if (left <= 0) { this.verdict(); return; } const L = [], hot = o.hot[0] > o.hot[1] ? 0 : 1, add = (j, Q) => { if (Q.some((_, i) => !o.asked[j + ':' + i])) L.push([`Ask ${this.nm(j)}`, () => this.ask1(j, Q)]); }; add(0, D.qa); add(1, D.qb); if (o.i % 2) L.reverse(); if (!o.poured && o.hot[hot] > .55) L.push([SAID.pour, () => this.pour()]); if (o.k) L.push([SAID.enough, () => this.verdict()]);
    const P = this.Q(o.hot[hot] > .7 ? hot : 1 - (o.last || 0)); J.look?.(P); const h = o.hot[hot] > .7 ? SAID.hot[o.hot[hot] > .85 ? 0 : 1].replace('{n}', (hot ? D.b : D.a)[0]) + ' ' : ''; J.choose({ ...P, name: '' }, h + SAID.turn[ASKS - left], L);
  }
  nm(j) { return (j ? this.on.D.b : this.on.D.a)[0].replace(/^The /, 'the '); }
  /** what you could ask one of them. You look at them again first, and you see what you saw before */
  ask1(j, Q) { const o = this.on, P = this.Q(j); o.last = j; this.turn(j); this.jobs.look?.(P); this.jobs.choose({ ...P, name: '' }, o.D.see[j], [...Q.map((q, i) => [q[0], () => this.answer(j, i, q), i]).filter(q => !o.asked[j + ':' + q[2]]), [SAID.other, () => this.ask()]]); }
  answer(j, i, q) {
    const o = this.on; o.k++; o.asked[j + ':' + i] = 1; if (q[4]) o.know[j] = 1; this.mood(j, q[2]); this.mood(1 - j, q[3]); this.says(j, [q[1]], () => { const up = o.hot[j] >= UP ? j : o.hot[1 - j] >= UP ? 1 - j : -1; if (up >= 0) this.walks(up); else this.ask(); });
  }
  pour() { const o = this.on; o.poured = 1; if (this.man) act(this.man.m, 'use'); this.snd.stroke?.(.12); this.brew(); this.mood(0, -.24); this.mood(1, -.24); this.tells(1 - (o.last || 0), SAID.poured, () => this.ask()); }
  /** tea going into a cup */
  brew() { const s = this.snd; if (!s.ok) return; const t = s.c.currentTime; for (let i = 0; i < 16; i++) s.osc('sine', 430 + i * 26 + random() * 120, t + .1 + i * .07, .03, .03, s.sfx, { d: .04, r: .03 }); s.noise(t + .1, 1.2, .03, 'bandpass', 1500, .7, s.sfx); }
  verdict() {
    const o = this.on, J = this.jobs, D = o.D, L = []; if (o.know[0] && o.know[1]) L.push([D.fair[0], () => this.done1('fair', D.fair)]); L.push([D.sa[0], () => this.done1('one', D.sa)], [D.sb[0], () => this.done1('one', D.sb)], [D.split[0], () => this.done1('split', D.split)]); const P = this.Q(1 - (o.last || 0)); J.look?.(P); J.choose({ ...P, name: '' }, SAID.end, L);
  }
  done1(k, q) { const o = this.on; o.how = k; if (k === 'fair') { this.mood(0, -.9); this.mood(1, -.9); } const j = q === o.D.sb ? 1 : 0; this.says(j, [q[1 + j]], () => this.says(1 - j, [q[2 - j]], () => this.over())); }
  /** one of them has had enough */
  walks(j) { const o = this.on, D = o.D, n = (j ? D.b : D.a)[0]; o.how = 'walk'; this.stands(j); this.snd.thud?.(.4); this.snd.clack(); this.tells(j, SAID.up.replace('{n}', n), () => this.says(j, [D.walk[j]], () => this.says(1 - j, [D.walk[1 - j]], () => this.over()))); }
  stands(j) { const a = this.on.P[j]; a.fixY = false; a.y = ground(a.x, a.z); a.in = 0; base(a.m, null); a.put(); }
  /** they go, and you hear what your friend with the table thinks */
  leave() { const o = this.on; if (!o) return; const fair = o.how === 'fair', q = spot(...this.at, 40, 70, random() * 1e6 | 0); o.P.forEach((a, j) => { a.onEnd = null; if (a.in) this.stands(j); const p = fair ? [q[0] + j * .9, q[1] + j * .3] : spot(...this.at, 40, 70, random() * 1e6 | 0), s = this.seat[j], out = [s[0] + sin(this.h) * 1.1, s[1] + cos(this.h) * 1.1]; a.face = null; a.go([[a.x, a.z], ...(o.st === 'come' ? [] : [out]), ...walkway(...(o.st === 'come' ? [a.x, a.z] : out), ...p).slice(1)], fair ? 1.35 : 1.7 + random() * .4); (this.ex ||= []).push(a); }); o.P = []; }
  over() {
    const o = this.on, me = this.mine, J = this.jobs, k = o.how, f = this.walk.foot; if (k === 'fair') { act(o.P[0].m, 'bow'); act(o.P[1].m, 'bow'); } this.leave(); f.pin = 0; const P = this.P(K.n, this.man || { x: this.stand[0], z: this.stand[1], y: ground(...this.stand), h: 1 }, K.look), s = TABLE.story[me.part], L = [K[k]];
    me.n++; me.done.push(o.i); if (k !== 'walk') { me.old.push([o.i, { fair: 0, one: 1, split: 2 }[k]]); if (me.old.length > 3) me.old.shift(); } if (s) { L.push(s); me.part++; } this.on = null; this.save(); const n = PAY[k]; if (this.man) J.look?.(P); J.talk(P, L, () => { this.S.money += n; this.snd.cash?.(); this.ui.pop(`+${this.money(n)}`); this.walk.did?.('run:sit'); this.save(); });
  }
  end() { const o = this.on; if (!o) return; for (const a of o.P) a.off(); if (o.st !== 'come') this.walk.foot.pin = 0; this.note(''); this.on = null; }
  reset() { this.end(); for (const a of this.ex || []) a.off(); this.ex = null; this.man?.off(); this.man = null; if (this.set) this.set.visible = false; }
  // ================= each frame =================
  step(dt, playing) {
    this.t += dt; const S = this.S; if (S.mode === 'title') { if (this.on || this.man) this.reset(); return; } if ((this.tt = (this.tt || 0) - dt) < 0) { this.tt = .4; this.host(); } const m = this.man, c = this.cam.position, f = this.walk.foot, w = S.foot ? f : this.rider, still = this.world.frozen, live = playing && S.mode === 'ride' && !still, o = this.on;
    if (m) { const d = hyp(m.x - w.x, m.z - w.z); m.m.visible = hyp(m.x - c.x, m.z - c.z) < 70; const near = d < 6 && S.foot && !this.deep; m.face = near ? atan2(w.x - m.x, w.z - m.z) : m.y0; if (near !== !!m.up) { m.up = near; base(m.m, near || this.deep ? null : 'wipe'); } if (!still) m.step(dt); if (live && S.foot && !f.room && d < 6 && !this.hey && !o && !this.busy()) { this.hey = 1; this.known(this.who(), K.look); this.ui.toast(this.who(), this.mine.n ? 'There you are. I\'ve got two for you.' : 'You. You look like you listen. Come here a minute.', 3800); } }
    if (this.ex) { this.ex = this.ex.filter(a => { if (hyp(a.x - c.x, a.z - c.z) > 60 || !a.path) { a.off(); return false; } if (!still) a.step(dt); return true; }); if (!this.ex.length) this.ex = null; }
    if (!o) return; for (const a of o.P) { a.m.visible = hyp(a.x - c.x, a.z - c.z) < 80; if (a.in) { a.yaw += angDiff(a.yaw, a.want ?? a.yaw) * min(1, dt * 5); a.put(); } else if (!still) a.step(dt); else a.put(); } if (!live) return; o.t += dt; for (const a of o.P) if (a.path && o.t > 45) { a.path = null; a.onEnd?.(); }
    if (o.st === 'come' && hyp(w.x - this.at[0], w.z - this.at[1]) > 90) { this.leave(); this.end(); this.ui.pop('You didn\'t wait for them'); }
  }
}

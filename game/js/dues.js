// Collecting, door to door. Somebody who keeps the book gives you a name and a floor. You knock, they let you in, and they tell you why they haven't got it. While they talk you can look around: the room says something too,
// and it doesn't always agree. What you find you can ask about. Then you take all of it, or a part, or nothing, and you go back and account for that. Words: duestext.js. The apartment is the one from breakroom.js, with the lights on.
import { CITY } from './where.js';
import { streetAt } from './plan.js';
import { Actor, spot } from './actors.js';
import { act, base, ACTS } from './acts.js';
import { open } from './guns.js';
import { stuff } from './hallkit.js';
import { plan, Door } from './breakroom.js';
import { Breakin } from './breakin.js';
import { fit } from './dress.js';
import { DUES, SAID } from './duestext.js';
import { note as noted } from './echoes.js';
import * as NS from './nightsound.js';

const { sin, cos, abs, min, random, hypot: hyp, atan2, PI } = Math, pick = a => a[random() * a.length | 0], K = { ...DUES.keep, look: fit(DUES.keep.look) }, DOORS = DUES.doors.map(D => ({ ...D, who: [D.who[0], fit(D.who[1], 1)] })), SPOTS = ['desk', 'bed', 'closet', 'kitchen', 'shelf', 'shoes'], HUE = '#c8a05a', LOOKS = 3, long = s => 1.7 + s.length * .058;
/** where the one with the book stands: near [x, z] */
const CORNER = { taipei: [58, 64], seoul: [22, 88], shanghai: [-64, -52] }[CITY];
export class Dues {
  /** c: S ui snd scene cam mats env walk rider jobs runs law world inner city save money voices() brk */
  constructor(c) {
    Object.assign(this, c); this.on = null; this.t = 0; this.fake = { id: 'due', D: {}, G: [], riv: [] }; const L = [...Array(18)].map((_, i) => spot(...CORNER, 0, 40, 300 + i)).filter(([x, z]) => open(x, z, .5)); this.stand = L[0] || spot(...CORNER, 0, 60, 7); this.runs.due = this; this.join(this.runs);
    const N = this.walk.sneak, a = N.action.bind(N); N.action = () => this.act1() || a();
  }
  get mine() { const r = (this.S.runs ||= {}); return (r.due ||= {})[CITY] ||= { n: 0, part: 0, done: [], old: [], lies: 0 }; }
  get R() { return this.on?.R; }
  /** from when you knock until you're out of there */
  get deep() { const o = this.on; return !!o && (o.st === 'knock' || o.st === 'in'); }
  sum(n) { return this.money(n * 20); }
  tell(s, D) { return s.replace(/\{sum\}/g, this.sum(D.sum)); }
  join(R) {
    const me = this, was = (k, f) => { const o = R[k].bind(R); R[k] = (...a) => f(o, ...a); }, P = Object.getOwnPropertyDescriptor(R, 'on'), H = Object.getOwnPropertyDescriptor(R, 'hue'); Object.defineProperty(R, 'on', { configurable: true, get: () => P.get() || (me.deep && !me.inn ? me.fake : null), set: P.set }); Object.defineProperty(R, 'hue', { configurable: true, get: () => me.on && !R.shift?.live ? HUE : H.get() });
    was('action', o => me.act0() || o()); was('text', (o, a) => a.r === 'due' ? me.text(a) : o(a)); was('do', (o, a) => a.r === 'due' ? me.do(a) : o(a)); was('goal', o => o() || me.goal()); was('card', (o, l) => me.on && !R.shift?.live ? me.card() : o(l)); was('startT', (o, id) => id === 'due' ? { x: me.stand[0], z: me.stand[1], name: K.n } : o(id)); was('reset', o => { me.reset(); o(); });
    was('list', o => [...o(), { id: 'due', n: 'The account book', zh: '', c: HUE, who: me.mine.n ? `${K.n}, ${me.mine.n} ${me.mine.n === 1 ? 'door' : 'doors'} so far` : 'Somebody who needs money collected', at: me.stand, where: streetAt(...me.stand).en, t: '', m: -1, w: !!me.mine.n }]); was('step', (o, dt, p) => { me.inn = 1; o(dt, p); me.inn = 0; me.step(dt, p); });
  }
  // ================= whoever keeps the book =================
  busy() { return this.runs.on || this.runs.shift?.live || this.brk?.on || this.runs.dark?.on || this.runs.tail?.on || this.runs.sit?.on || this.jobs.fighting || this.law.heat; }
  host() { const c = this.cam.position, [x, z] = this.stand, d = hyp(x - c.x, z - c.z), a = this.man; if (a) { if (d > 85) { a.off(); this.man = null; } return; } if (d > 78) return; const m = this.man = new Actor(this.scene, K.look, x, z, 0); let h = 0, b = -1; for (let i = 0; i < 8; i++) { const a = i * PI / 4; let q = 0; while (q < 7 && open(x + sin(a) * (q + .5), z + cos(a) * (q + .5), .2)) q += .5; if (q > b) { b = q; h = a; } } m.yaw = m.y0 = h; base(m.m, 'write'); }
  P(who, a, look) { this.known(who, look); return { name: who, zh: '', x: a.x, z: a.z, y: a.y + 1.5 * (a.h || 1), a }; }
  who() { return this.mine.n ? K.n : K.was; }
  known(n, look) { const v = this.voices?.(); if (!v) return; if (look) v.like(n, n === K.was ? K.n : n, look); if (v.due) return; v.due = 1; const b = v.beside, m = v.named, who = n => { const o = this.on; return n === K.n || n === K.was ? this.man : o?.a && n === o.D.who[0] ? o.a : null; }; v.beside = n => b?.(n) || !!who(n); v.named = n => { const a = who(n); return a ? a.m : m?.(n); }; }
  act0() { const f = this.walk.foot, a = this.man; if (!this.S.foot || !a || f.room && !f.room.street || this.busy()) return null; return hyp(a.x - f.x, a.z - f.z) < 2.2 && abs(a.y - (f.y || 0)) < 1.6 ? { id: 'run', r: 'due', k: 'man', x: a.x, z: a.z, d: 1 } : null; }
  hello() {
    const a = this.man, J = this.jobs, me = this.mine, P = this.P(this.who(), a, K.look), o = this.on; J.look?.(P);
    if (o) { if (o.pick !== undefined || o.st === 'back') { this.pay(P); return; } J.choose(P, 'You haven\'t been yet. Do you want out of it?', [['I\'m on my way', null], ['Give it to somebody else', () => { this.end(); this.ui.pop('You called it off'); }]]); return; }
    const old = me.old.splice(0, 1).map(([i, k]) => DOORS[i]?.later[k]).filter(Boolean), go = () => { J.look?.(P); J.choose(P, me.n ? K.again : K.hi, [[K.yes, () => this.brief(P)], [K.no, () => { if (!me.n) this.ui.toast(P.name, K.bye, 4200); }]]); };
    if (me.due) { me.due = 0; const n = min(360, this.S.money); old.unshift(K.lied); this.S.money -= n; this.ui.pop('-' + this.money(n)); } if (old.length) { this.save(); J.talk(P, old, go); } else go();
  }
  next() { const me = this.mine; let L = DOORS.map((_, i) => i).filter(i => !me.done.includes(i)); if (!L.length) { me.done = me.done.slice(-2); L = DOORS.map((_, i) => i).filter(i => !me.done.includes(i)); } return this.only ?? (me.n ? pick(L) : L[0]); }
  brief(P) {
    const i = this.next(), D = DOORS[i], R = this.find(i, D); if (!R) { this.ui.toast(P.name, 'Leave it for today. The whole street\'s got visitors.', 4200); return; }
    const L = [...D.ask.map(s => this.tell(s, D)), ...(this.mine.n ? [] : [K.tip])]; this.jobs.look?.(P); this.jobs.talk(P, L, () => { this.jobs.look?.(P); this.jobs.choose(P, `${streetAt(R.cx, R.cz).en}, floor ${parseInt(R.no)}. They're in. They're always in.`, [['I\'ll go and knock', () => this.take(i, D, R)], ['On second thought, no', null]]); });
  }
  take(i, D, R) {
    const o = this.on = { i, D, R, F: R.F0, st: 'go', t: 0, found: {}, asked: {}, n: 0, key: R.key, bare: R.bare, due: [] }; this.inner.drop(R); R.key = 'brk'; R.brk = { i: i + 2 }; o.P = { ...plan(R), greet: [R.w * .3 < .7 ? .7 : R.w * .3, -1.7] }; this.world2(o); const g = this.walk.ground?.get(R.b) || (R.b.stair?.key ? R.b.stair : R.b.rooms?.find(q => ['stair', 'lobby'].includes(q.key))) || R.b.rooms?.[0]; o.d = g ? [g.cx + g.nx * 1.5, g.cz + g.nz * 1.5] : [R.cx, R.cz]; R.locked = 1; this.known(K.n, K.look); this.save();
  }
  goal() { const o = this.on; if (!o) return null; if (o.pick !== undefined && !this.inside() || o.st === 'back') return { x: this.stand[0], z: this.stand[1], name: K.n }; const f = this.walk.foot, R = f.room; if (this.S.foot && R && R.b === o.R.b) return o.st === 'go' && R !== o.R ? { x: o.Q.out[0], z: o.Q.out[1], y: o.R.fy, name: R === o.F.hall ? 'The door' : `Floor ${parseInt(o.R.no)}`, tight: 1 } : null; return { x: o.d[0], z: o.d[1], name: `Floor ${parseInt(o.R.no)}`, tight: 1 }; }
  card() {
    const o = this.on, T = this.goal(), w = this.S.foot ? this.walk.foot : this.rider, m = T ? Math.round(hyp(T.x - w.x, T.z - w.z) / 5) * 5 : 0, n = o.D.who[0]; let step, where = T && m ? `${m} m` : '';
    if (o.st === 'back' || o.pick !== undefined && !this.inside()) step = `Go back to ${K.n}`; else if (o.st === 'go') step = this.inside() ? this.walk.foot.room === o.F.hall ? 'Knock on the door' : `Go up to floor ${parseInt(o.R.no)}` : 'Get into the building'; else if (o.st === 'knock') step = 'Wait for them to open'; else if (o.pick !== undefined) step = 'Leave them alone'; else { step = `Look around, and talk to ${n}`; where = `${o.n} of ${LOOKS}`; } return { c: HUE, icon: '?', step, zh: '', dish: `${n}, ${this.sum(o.D.sum)}`, where, note: 'Talk to them again to call it off' };
  }
  // ================= what you can do =================
  act1() {
    const o = this.on, f = this.walk.foot; if (!o || !this.S.foot || !f.room || this.world.frozen || o.busy || o.pick !== undefined) return null; const A = (k, x, z, w) => ({ id: 'run', r: 'due', k, x, z, w, d: 0, hot: 1 });
    if (f.room === o.F.hall && o.st === 'go') { const [x, z] = o.Q.out; return hyp(x - f.x, z - f.z) < 1.25 ? A('door', x, z) : null; } if (f.room !== o.R || o.st !== 'in') return null;
    let b = null, bd = 1.05; if (o.n < LOOKS) for (const k of SPOTS) { if (o.found[k]) continue; const [x, z] = o.Q[k], d = hyp(x - f.x, z - f.z); if (d < bd) { bd = d; b = k; } } const a = o.a, d = a ? hyp(a.x - f.x, a.z - f.z) : 9; if (a && !a.path && d < 1.9 && (!b || d < bd + .25)) return A('talk', a.x, a.z); return b ? A('look', ...o.Q[b], b) : null;
  }
  text(a) { const o = this.on; return a.k === 'man' ? this.mine.n ? `Talk to ${K.n}` : 'Talk to the woman with the book' : a.k === 'door' ? SAID.knock : a.k === 'talk' ? SAID.talk + o.D.who[0] : SAID.look + SAID.at[a.w]; }
  do(a) { switch (a.k) { case 'man': this.hello(); break; case 'door': this.knock(); break; case 'look': this.look(a.w); break; case 'talk': this.talk(); break; } }
  soon(t, f) { this.on?.due.push([t, f]); }
  note(t, ms) { this.brk.note(t, ms); }
  knock() {
    const o = this.on, f = this.walk.foot, [x, z] = o.Q.out, D = o.D; o.st = 'knock'; f.x = x; f.z = z; f.h = f.yaw = o.R.yaw + PI; f.auto = null; f.pin = 1; o.busy = 1; act(f.m, 'press'); this.soon(.1, () => NS.rap(this.snd, 3, .6)); this.soon(1.4, () => this.note(SAID.wait, 2400)); this.soon(1.7, () => this.snd.stroke?.(.12));
    this.soon(2.8, () => { this.known(D.who[0], D.who[1]); this.ui.toast(D.who[0], D.in, long(D.in) * 1000 + 600); }); const w = 3 + long(D.in); this.soon(w, () => NS.bolt(this.snd, 1));
    this.soon(w + .7, () => { if (!o.a) this.body2(); o.R.locked = 0; if (o.door) o.door.want = 1; NS.opens(this.snd); o.busy = 0; f.pin = 0; o.st = 'in'; const a = o.a; a.path = null; [a.x, a.z] = o.Q.greet; a.yaw = o.R.yaw; this.ui.toast(D.who[0], D.hi, long(D.hi) * 1000 + 900); act(a.m, 'say1'); this.soon(1.6, () => { this.go(a, 'table', .95); }); this.soon(long(D.hi) + .6, () => { if (o.pick === undefined && !o.n) this.note(SAID.in, 5200); }); });
  }
  body2() { const o = this.on, a = o.a = this.body(o.D.who[1], o.R, ...o.P.mid); this.known(o.D.who[0], o.D.who[1]); return a; }
  look(k) {
    const o = this.on, f = this.walk.foot, [x, z] = o.Q[k], [u, v] = this.local(x, z), T = this.inner.world(o.R, ...(k === 'closet' || k === 'bed' ? [o.R.w, v] : k === 'desk' ? [u, -o.R.D] : [0, v])), [see, say] = o.D.see[k]; f.auto = null; f.pin = 1; o.busy = 1; f.h = atan2(T[0] - f.x, T[1] - f.z); act(f.m, k === 'closet' || k === 'kitchen' ? 'use' : 'look', { T: 1.5 }); NS.rummage(this.snd, k, .7); o.found[k] = 1; o.n++;
    this.soon(1.2, () => { f.pin = 0; o.busy = 0; const ms = 2600 + see.length * 46; this.note(see, ms); const w = min(5.2, 1.2 + see.length * .021); this.soon(w, () => { if (o.pick === undefined && this.S.mode === 'ride') this.line(say, k === o.D.key ? 'no' : pick(['say3', 'shrug', 'say1'])); }); const left = LOOKS - o.n; this.soon(w + long(say) + .5, () => { if (o.pick !== undefined || o.n !== LOOKS - left) return; if (!left) this.line(pick(SAID.enough), 'point'); else this.note(SAID.left[LOOKS - 1 - left], 2600); }); });
  }
  line(t, how = 'say1') { const o = this.on, a = o?.a; if (!a) return; this.known(o.D.who[0]); this.ui.toast(o.D.who[0], t, long(t) * 1000 + 700); if (!a.path) act(a.m, ACTS[how] ? how : 'say1'); }
  /** they say their piece, and after that it's you who asks */
  talk() {
    const o = this.on, D = o.D, J = this.jobs, f = this.walk.foot, a = o.a; o.due = []; this.note(''); f.h = f.yaw = atan2(a.x - f.x, a.z - f.z); a.yaw = a.face = atan2(f.x - a.x, f.z - a.z); const P = () => this.P(D.who[0], a, D.who[1]), menu = () => {
      const p = P(), L = []; J.look?.(p); for (const k in o.found) { const q = D.see[k]; if (q[2] && !o.asked[k]) L.push([q[2], () => { o.asked[k] = 1; J.look?.(p); J.talk(p, [this.tell(q[3], D)], menu); }]); } if (o.n < LOOKS) L.push([SAID.more, () => this.note(SAID.left[o.n ? o.n - 1 : 0] && o.n ? SAID.left[o.n - 1] : SAID.in, 2800)]); const M = [SAID.all, SAID.half, SAID.none].map((t, i) => [t, () => this.settle(i)]); /* no more buttons at once than a phone on its side has room for */ if (L.length < 2) L.push(...M); else L.push([SAID.money, () => { J.look?.(p); J.choose(p, SAID.sure, M); }]); J.choose(p, SAID.sure, L); };
    if (o.said) { menu(); return; } o.said = 1; const p = P(); J.look?.(p); J.talk(p, D.say.map(s => this.tell(s, D)), menu);
  }
  settle(i) { const o = this.on, D = o.D, a = o.a, p = this.P(D.who[0], a, D.who[1]), f = this.walk.foot; o.pick = i; this.jobs.look?.(p); if (i < 2) { act(a.m, 'give'); act(f.m, 'take'); this.snd.stroke?.(.2); } else act(f.m, 'no'); this.jobs.talk(p, [D.out[i]], () => { o.st = 'in'; base(a.m, i === 0 ? 'sob' : null); if (i < 2) this.ui.pop(`${this.sum(D.sum / (i ? 2 : 1))} in an envelope`); this.save(); }); }
  // ================= accounting for it =================
  pay(P) {
    const o = this.on, me = this.mine, J = this.jobs, D = o.D, i = o.pick; if (i === undefined) { J.talk(P, [K.away], () => this.end()); return; }
    const done = (p, L = []) => { const s = DUES.story[me.part]; me.n++; if (i !== 1) noted(this.S, 'h' + o.i, i ? 0 : 1); me.done.push(o.i); me.old.push([o.i, i]); if (me.old.length > 4) me.old.shift(); if (s) { L.push(s); me.part++; } this.end(); this.save(); const fin = () => { this.S.money += p; this.snd.cash?.(); this.ui.pop(`+${this.money(p)}`); this.walk.did?.('run:due'); this.save(); }; J.look?.(P); if (L.length) J.talk(P, L, fin); else fin(); };
    act(this.walk.foot.m, i < 2 ? 'give' : 'shrug'); if (i === 0) { J.talk(P, [K.all], () => done(420 + Math.round(D.sum / 200) * 10)); return; } if (i === 1) { J.talk(P, [K.half], () => done(280 + Math.round(D.sum / 400) * 10)); return; }
    J.talk(P, [K.none], () => { J.look?.(P); J.choose(P, 'What do you tell her?', [[K.truth[0], () => done(90, [K.truth[1]])], [K.lie[0], () => { me.lies++; if (me.lies % 2 === 0) me.due = 1; done(240, [K.lie[1]]); }]]); });
  }
  end() { const o = this.on; if (!o) return; if (o.busy) this.walk.foot.pin = 0; this.on = null; o.a?.off(); o.door?.off(); const R = o.R; R.locked = 0; R.house = undefined; (this.old1 ||= []).push([R, o.key, o.bare]); this.tidy(); }
  reset() { if (this.on) this.end(); this.man?.off(); this.man = null; }
  // ================= each frame =================
  step(dt, playing) {
    this.t += dt; const S = this.S; if (S.mode === 'title') { if (this.on) this.reset(); return; } if ((this.tt = (this.tt || 0) - dt) < 0) { this.tt = .4; this.host(); if (this.old1?.length) this.tidy(); } const m = this.man, c = this.cam.position, f = this.walk.foot, w = S.foot ? f : this.rider, live = playing && S.mode === 'ride' && !this.world.frozen;
    if (m) { const d = hyp(m.x - w.x, m.z - w.z); m.m.visible = hyp(m.x - c.x, m.z - c.z) < 70; const near = d < 7 && S.foot; m.face = near ? atan2(w.x - m.x, w.z - m.z) : m.y0; if (near !== !!m.up) { m.up = near; base(m.m, near ? null : 'write'); } if (!this.world.frozen) m.step(dt); if (live && S.foot && !f.room && d < 6 && !this.hey && !this.on && !this.busy()) { this.hey = 1; this.known(this.who(), K.look); this.ui.toast(this.who(), this.mine.n ? 'There you are. I\'ve got a name for you.' : 'You. You look like you can climb stairs. Come here a minute.', 3800); } }
    const o = this.on; if (!o) return; const R = o.R; if (R.built && R.shown && !o.door) { const d = R.built.doors.find(q => q.hw); if (d) { o.door = new Door(this.scene, R, o.F.hall.built ? stuff(o.F.hall.built) : this.mats.c, d); if (o.st === 'in') o.door.want = o.door.o = 0; } } if (R.built && !o.a && o.st !== 'back') this.body2(); R.house = .95;
    const a = o.a; if (a) { a.m.visible = !!R.shown; this.lit(a); if (!this.world.frozen) { if (!a.path) a.face = f.room === R ? atan2(f.x - a.x, f.z - a.z) : a.face; a.step(dt); if (a.path && f.room === R && (a.stp = (a.stp || 0) - dt) < 0) { a.stp = .56; NS.foot(this.snd, .5); } } }
    if (o.door) { o.door.m.visible = !!R.shown; if (live) { if (!R.locked && S.foot && (f.room === R || f.room === o.F.hall)) { const q = o.door.d, n = hyp(q.x - f.x, q.z - f.z); if (n < 1.3) { if (!o.door.want) NS.opens(this.snd); o.door.want = 1; } else if (n > 2.1 && o.door.want) { o.door.want = 0; NS.shuts(this.snd, .8); } } o.door.step(dt); } } if (!live) return;
    for (const q of [...o.due]) if ((q[0] -= dt) < 0) { const i = o.due.indexOf(q); if (i < 0) continue; o.due.splice(i, 1); q[1](); if (this.on !== o) return; }
    if (o.busy && f.room !== o.F.hall && f.room !== R) { o.busy = 0; f.pin = 0; o.due = []; if (o.st === 'knock') o.st = 'go'; } if (o.pick !== undefined && !this.inside() && o.st !== 'back') { o.st = 'back'; }
    if (o.st === 'in' && o.pick === undefined && !this.inside()) { o.left = (o.left || 0) + dt; if (o.left > 40) { o.st = 'back'; this.note(''); } } else o.left = 0;
  }
}
/** what it has in common with a break-in: finding an apartment, where things are in it, and people who walk around in there */
for (const k of ['find', 'world2', 'inside', 'local', 'body', 'lit', 'R2', 'tidy']) Dues.prototype[k] = Breakin.prototype[k];
Dues.prototype.go = function (a, k, v) { const o = this.on, Q = o.Q, p = Q[k] || Q.mid, P = [[a.x, a.z]]; if (hyp(a.x - p[0], a.z - p[1]) > 1.9) P.push(Q.mid); P.push(p); a.go(P, v); a.face = null; };

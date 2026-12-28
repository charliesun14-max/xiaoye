// Following people. Somebody who finds things out for a living points you at a stranger. You stay about twenty steps behind: near enough to see, far enough not to be seen. They look back now and then, and they slow down before they do.
// They stop in three places, and you take a picture of each. Then you go back and say what you saw, or something kinder. Words: tailtext.js. Daytime or night, all three cities.
import { THREE, clamp } from './core.js';
import { CITY } from './where.js';
import { streetAt, heightAt } from './plan.js';
import { Actor, spot, walkway, lengthOf } from './actors.js';
import { act, base, ACTS } from './acts.js';
import { open, blocked } from './guns.js';
import { fit } from './dress.js';
import { TAILS, SAID } from './tailtext.js';
import { note as noted } from './echoes.js';
import { Heart } from './nightsound.js';

const { sin, cos, abs, min, max, random, hypot: hyp, atan2, atan, PI } = Math, pick = a => a[random() * a.length | 0], K = { ...TAILS.keep, look: fit(TAILS.keep.look) }, HUE = '#b9a6e8', long = s => 1.7 + s.length * .058;
const JOBS = TAILS.jobs.map(D => ({ ...D, who: [D.who[0], fit(D.who[1], 1)], stops: D.stops.map((q, i) => ({ ...q, by: q.by && [q.by[0], fit(q.by[1], 2 + i), q.by[2]] })) }));
/** where the one who pays you stands: near [x, z] */
const CORNER = { taipei: [-10, -96], seoul: [-58, -40], shanghai: [-20, 20] }[CITY];
const PACE = 2.5, NEAR = 6.5, FAR = 36, GONE = 50, SHOT = 30, SLOW = 1, LOOK = 1.7, WAITS = 24, FILM = 2.3;
export class Tail {
  /** c: S ui snd scene cam mats walk rider jobs runs law world save money voices() brk still(from, at, fov, seconds) crowd */
  constructor(c) {
    Object.assign(this, c); this.on = null; this.t = 0; this.fake = { id: 'tail', D: {}, G: [], riv: [] }; const L = [...Array(18)].map((_, i) => spot(...CORNER, 0, 40, 700 + i)).filter(([x, z]) => open(x, z, .5)); this.stand = L[0] || spot(...CORNER, 0, 60, 9); this.runs.tail = this; this.join(this.runs);
    const e = this.el = document.createElement('div'); e.id = 'tailcam'; e.className = 'off'; for (let i = 0; i < 4; i++) e.append(document.createElement('i')); this.no = document.createElement('b'); e.append(this.no); document.body.append(e); const N = this.walk.sneak, a = N.action.bind(N); N.action = () => this.act1() || a();
  }
  get mine() { const r = (this.S.runs ||= {}); return (r.tail ||= {})[CITY] ||= { n: 0, part: 0, done: [], old: [] }; }
  /** while you're after them, nothing else happens to you */
  get deep() { const o = this.on; return !!o && (o.st === 'go' || o.st === 'stop' || o.st === 'end'); }
  tell(s, D = this.on?.D) { const [he, him, his] = D?.p === 'she' ? ['she', 'her', 'her'] : ['he', 'him', 'his']; return s.replace(/\{he\}/g, he).replace(/\{him\}/g, him).replace(/\{his\}/g, his).replace(/\{He\}/g, he[0].toUpperCase() + he.slice(1)); }
  join(R) {
    const me = this, was = (k, f) => { const o = R[k].bind(R); R[k] = (...a) => f(o, ...a); }, P = Object.getOwnPropertyDescriptor(R, 'on'), H = Object.getOwnPropertyDescriptor(R, 'hue'); Object.defineProperty(R, 'on', { configurable: true, get: () => P.get() || (me.deep && !me.inn ? me.fake : null), set: P.set }); Object.defineProperty(R, 'hue', { configurable: true, get: () => me.on && !R.shift?.live ? HUE : H.get() });
    was('action', o => me.act0() || o()); was('text', (o, a) => a.r === 'tail' ? me.text(a) : o(a)); was('do', (o, a) => a.r === 'tail' ? me.do(a) : o(a)); was('goal', o => o() || me.goal()); was('card', (o, l) => me.on && !R.shift?.live ? me.card() : o(l)); was('startT', (o, id) => id === 'tail' ? { x: me.stand[0], z: me.stand[1], name: K.n } : o(id)); was('reset', o => { me.reset(); o(); });
    was('list', o => [...o(), { id: 'tail', n: 'Following people', zh: '', c: HUE, who: me.mine.n ? `${K.n}, ${me.mine.n} so far` : 'Somebody who finds things out', at: me.stand, where: streetAt(...me.stand).en, t: '', m: -1, w: !!me.mine.n }]); was('step', (o, dt, p) => { me.inn = 1; o(dt, p); me.inn = 0; me.step(dt, p); });
  }
  // ================= whoever pays you =================
  busy() { return this.runs.on || this.runs.shift?.live || this.brk?.on || this.runs.due?.on || this.runs.dark?.on || this.runs.sit?.on || this.jobs.fighting || this.law.heat; }
  host() { const c = this.cam.position, [x, z] = this.stand, d = hyp(x - c.x, z - c.z), a = this.man; if (a) { if (d > 85) { a.off(); this.man = null; } return; } if (d > 78) return; const m = this.man = new Actor(this.scene, K.look, x, z, 0); m.yaw = m.y0 = this.clear(x, z); base(m.m, 'read'); }
  /** the way that has the most room in front of it, and the way that has the least */
  clear(x, z, least) { let h = 0, b = least ? 99 : -1; for (let i = 0; i < 8; i++) { const a = i * PI / 4; let q = 0; while (q < 7 && open(x + sin(a) * (q + .5), z + cos(a) * (q + .5), .2)) q += .5; if (least ? q < b : q > b) { b = q; h = a; } } return h; }
  P(who, a, look) { this.known(who, look); return { name: who, zh: '', x: a.x, z: a.z, y: a.y + 1.5 * (a.h || 1), a }; }
  who() { return this.mine.n ? K.n : K.was; }
  /** whose voice that is, and whose mouth moves */
  known(n, look) { const v = this.voices?.(); if (!v) return; if (look) v.like(n, n === K.was ? K.n : n, look); if (v.tail) return; v.tail = 1; const b = v.beside, m = v.named, who = n => { const o = this.on; return n === K.n || n === K.was ? this.man : o?.a && n === o.D.who[0] ? o.a : o?.b && n === o.b.n ? o.b : null; }; v.beside = n => b?.(n) || !!who(n); v.named = n => { const a = who(n); return a ? a.m : m?.(n); }; }
  hello() {
    const a = this.man, J = this.jobs, me = this.mine, P = this.P(this.who(), a, K.look), o = this.on; J.look?.(P);
    if (o) { if (o.st === 'back') { this.tellall(P); return; } if (o.st === 'burn' || o.st === 'lost') { const n = o.st === 'burn' ? 60 : 40; J.talk(P, [K[o.st === 'burn' ? 'burned' : 'lost']], () => { this.end(); this.paid(n); }); return; } J.choose(P, `${o.D.who[0]} is just over there. Do you want out of it?`, [['No, I\'m going', null], ['Give it to somebody else', () => { this.end(); this.ui.pop('You called it off'); }]]); return; }
    const old = me.old.splice(0, 1).map(([i, k]) => JOBS[i]?.o[k]?.[2]).filter(Boolean), go = () => { J.look?.(P); J.choose(P, me.n ? K.again : K.hi, [[K.yes, () => this.brief(P)], [K.no, () => { if (!me.n) this.ui.toast(P.name, K.bye, 4200); }]]); }; if (old.length) { this.save(); J.talk(P, old, go); } else go();
  }
  next() { const me = this.mine; let L = JOBS.map((_, i) => i).filter(i => !me.done.includes(i)); if (!L.length) { me.done = me.done.slice(-2); L = JOBS.map((_, i) => i).filter(i => !me.done.includes(i)); } return this.only ?? (me.n ? pick(L) : L[0]); }
  brief(P) { const i = this.next(), D = JOBS[i], L = [...D.ask, ...(this.mine.n ? [] : [K.tip])]; this.jobs.look?.(P); this.jobs.talk(P, L, () => { const w = this.plan(D); if (!w) { this.ui.toast(P.name, 'Not now. There are too many people out. Come back in a while.', 4200); return; } this.jobs.look?.(P); this.jobs.choose(P, `${streetAt(...w[0]).en}. ${D.who[0]} will be out on the street in a minute.`, [['I\'ll follow', () => this.take(i, D, w)], ['On second thought, no', null]]); }); }
  /** where they wait, and the three places they stop at: each a walk of 55 to 150 m from the last, with room for two */
  plan(D) {
    const T = []; let p = null; for (let t = 0; t < 14 && !p; t++) { const q = spot(...this.stand, 26, 60, random() * 1e6 | 0); if (open(...q, .6)) p = q; } if (!p) return null; T.push(p); for (let i = 0; i < 3; i++) { let b = null, u = T[i - 1]; for (let t = 0; t < 40 && !b; t++) { const q = spot(...T[i], 50, 105, random() * 1e6 | 0); if (!open(...q, .7) || T.some(r => hyp(r[0] - q[0], r[1] - q[1]) < 34) || D.stops[i].by && this.beside(q, .95) === null || u && t < 30 && (T[i][0] - u[0]) * (q[0] - T[i][0]) + (T[i][1] - u[1]) * (q[1] - T[i][1]) < 0 /* not straight back past you */) continue; const L = lengthOf(walkway(...T[i], ...q)); if (L > 50 && L < 170) b = q; } if (!b) return null; T.push(b); } return T;
  }
  /** room for somebody else next to a place: the way to them, or null */
  beside(q, d) { for (let i = 0; i < 8; i++) { const a = i * PI / 4; if (open(q[0] + sin(a) * d, q[1] + cos(a) * d, .35) && !blocked(...q, 1, q[0] + sin(a) * d, q[1] + cos(a) * d, 1)) return a + 1e-6; } return null; }
  take(i, D, way) {
    const o = this.on = { i, D, way, st: 'wait', k: 0, t: 0, heat: 0, gone: 0, got: 0, due: [], next: 7 + random() * 5, said: {} }, a = o.a = new Actor(this.scene, D.who[1], ...way[0], 0); a.yaw = a.face = this.clear(...way[0]); base(a.m, ACTS[D.hold]?.loop ? D.hold : 'phone'); a.m.visible = false; o.seen = [a.x, a.z]; this.known(...D.who); this.known(K.n, K.look); this.save();
  }
  soon(t, f) { this.on?.due.push([t, f]); }
  note(t, ms) { this.brk.note(this.tell(t), ms); }
  /** something you're told once in a while, not every frame */
  hint(k, gap = 7) { const o = this.on; if ((o.said[k] || 0) > this.t) return; o.said[k] = this.t + gap; this.note(SAID[k], 2800); }
  goal() { const o = this.on; if (!o) return null; if (o.st === 'back' || o.st === 'burn' || o.st === 'lost') return { x: this.stand[0], z: this.stand[1], name: K.n }; return { x: o.seen[0], z: o.seen[1], name: o.blind > 1.5 ? 'Last seen here' : o.D.who[0] }; }
  card() {
    const o = this.on, T = this.goal(), w = this.S.foot ? this.walk.foot : this.rider, m = T ? Math.round(hyp(T.x - w.x, T.z - w.z) / 5) * 5 : 0, n = o.D.who[0], step = o.st === 'back' ? `Tell ${K.n} what you saw` : o.st === 'burn' || o.st === 'lost' ? `Go back to ${K.n}` : o.st === 'wait' ? `Find ${n}` : o.st === 'go' ? `Follow ${n}` : o.st === 'stop' ? 'Take a picture' : 'Walk away';
    return { c: HUE, icon: '?', step, zh: '', dish: o.D.n, where: m ? `${m} m` : '', note: o.st === 'wait' || o.st === 'go' || o.st === 'stop' ? `${o.got} of 3 pictures` : '' };
  }
  // ================= what you can do =================
  /** the camera comes before anything else you could do there */
  act1() { const f = this.walk.foot, o = this.on; return o?.st === 'stop' && this.S.foot && (!f.room || f.room.street) && !o.shot && !this.world.frozen && !f.armed && !f.on2 && this.sees(SHOT) && o.d > 3.4 ? { id: 'run', r: 'tail', k: 'shot', x: o.a.x, z: o.a.z, d: 0, hot: 1 } : null; }
  act0() {
    const f = this.walk.foot, a = this.man, o = this.on; if (!this.S.foot || f.room && !f.room.street) return null;
    if (!a || o?.st === 'go' || o?.st === 'stop' || this.busy()) return null; return hyp(a.x - f.x, a.z - f.z) < 2.2 && abs(a.y - (f.y || 0)) < 1.6 ? { id: 'run', r: 'tail', k: 'man', x: a.x, z: a.z, d: 1 } : null;
  }
  text(a) { return a.k === 'man' ? this.mine.n || this.on ? `Talk to ${K.n}` : 'Talk to the ' + K.was.replace(/^An? /, '') : 'Take a picture'; }
  do(a) { if (a.k === 'man') this.hello(); else this.shoot(); }
  /** nothing between you and them, and no further than that */
  sees(r) { const o = this.on, f = this.walk.foot, a = o.a; return o.d < r && abs((f.y || 0) - a.y) < 6 && !blocked(f.x, f.z, (f.y || 0) - a.y + 1.6, a.x, a.z, 1.45); }
  /** the picture itself: down the lens, close enough to see what it is */
  shoot() {
    const o = this.on, f = this.walk.foot, a = o.a, q = o.D.stops[o.k], b = o.b, x = b ? (a.x + b.x) / 2 : a.x, z = b ? (a.z + b.z) / 2 : a.z, dx = x - f.x, dz = z - f.z, tall = this.cam.aspect < .85, y = a.y + 1.5, [cx, cz, d] = this.angle(x, z, atan2(-dx, -dz), hyp(dx, dz)), ux = (x - cx) / d, uz = (z - cz) / d; o.shot = 1; o.got++; f.h = f.yaw = atan2(dx, dz); act(f.m, 'photo', { T: 1.6 }); f.v = 0; this.say1(); this.line(q);
    if (this.crowd) this.crowd.clear = { x: (x + cx) / 2, z: (z + cz) / 2, r: d / 2 + .9 };
    this.still([cx, y, cz], [cx + ux * .3, y, cz + uz * .3], [x, a.y + 1.12, z], clamp(atan((tall ? 1.9 : b ? 1.28 : 1.12) / d) * 2 * 180 / PI, 5, 52), FILM); this.no.textContent = `${o.k + 1} / 3`; this.el.className = 'on'; this.soon(.55, () => { this.snd.shutter?.(); this.el.classList.add('snap'); }); this.soon(.72, () => this.el.classList.remove('snap')); this.soon(FILM + .05, () => { if (this.crowd) this.crowd.clear = null; this.el.className = 'off'; this.note(q.see, 3200 + q.see.length * 48); });
    o.left = FILM + 1.2 + min(5, q.see.length * .03);
  }
  /** where the lens looks from: the way you're standing if it can, and otherwise a step or two around whatever's in front of them */
  angle(x, z, h, far) {
    const o = this.on, J = this.jobs, L = [o.a, o.b].filter(Boolean); let best = null, bs = 1e9; for (const r of [min(far, 7.5), 5, 3.6]) for (const t of [0, .22, -.22, .5, -.5, .85, -.85, 1.25, -1.25, 1.7, -1.7, 2.3, -2.3, PI]) { const X = x + sin(h + t) * r, Z = z + cos(h + t) * r; let s = abs(t) * .5 + (7.5 - r) * .12; if (s >= bs) continue; if (!open(X, Z, .15)) s += 6; for (const q of L) { const T = { x: q.x, y: q.y + 1.42 * (q.h || 1), z: q.z, m: q.m, a: q }; s += (J.across?.(X, q.y + 1.5, Z, T) || 0) * 2 + (J.heads?.(X, Z, T) ? 1.2 : 0); } /* one of the two in front of the other */ if (o.b) s += max(0, abs(((o.b.x - o.a.x) * sin(h + t) + (o.b.z - o.a.z) * cos(h + t)) / (hyp(o.b.x - o.a.x, o.b.z - o.a.z) || 1)) - .5) * 2.4; if (s < bs) { bs = s; best = [X, Z, r]; } } return best;
  }
  say1() { const o = this.on, q = o.D.stops[o.k], a = o.a, b = o.b; if (!ACTS[q.do]?.loop) act(a.m, q.do); if (b && !ACTS[q.by[2]]?.loop) act(b.m, q.by[2]); }
  line(q) { const o = this.on; if (!q.hear || o.heard === o.k) return; o.heard = o.k; const n = q.hb ? q.by[0] : o.D.who[0]; this.known(n, q.hb ? q.by[1] : null); this.ui.toast(n, q.hear, long(q.hear) * 1000 + 600); }
  // ================= them =================
  /** on to the next place */
  off2() { const o = this.on, a = o.a; base(a.m, null); a.face = null; if (o.b) { const b = o.b; o.b = null; base(b.m, null); const L = [spot(b.x, b.z, 30, 60, random() * 1e6 | 0)]; b.go(walkway(b.x, b.z, ...L[0]), 1.6); (o.left2 ||= []).push(b); } o.st = 'go'; a.go(walkway(a.x, a.z, ...o.way[o.k + 1]), PACE); o.next = 6 + random() * 6; o.lk = 0; }
  /** they've got where they were going */
  there() {
    const o = this.on, a = o.a, q = o.D.stops[o.k]; o.st = 'stop'; o.shot = 0; o.lk = 0; o.left = o.k < 2 ? WAITS : 1e9; o.rep = 0; a.path = null; const w = q.by ? this.beside([a.x, a.z], .95) : null;
    if (q.by) { const n = /^hug/.test(q.do) ? .46 : q.by[1].h < .75 ? .8 : .95, h = w ?? a.yaw, b = o.b = new Actor(this.scene, q.by[1], a.x + sin(h) * n, a.z + cos(h) * n, h + PI); b.n = q.by[0]; b.face = h + PI; a.face = h; if (ACTS[q.by[2]]?.loop) base(b.m, q.by[2]); this.known(q.by[0], q.by[1]); } else a.face = ['phone', 'cold', 'eat', 'write', 'photo', 'neck'].includes(q.do) ? this.clear(a.x, a.z) : this.clear(a.x, a.z, 1);
    if (ACTS[q.do]?.loop) base(a.m, q.do, q.prop ? { prop: q.prop } : undefined); this.hint(o.k < 2 ? 'stop' : 'last', 1);
  }
  caught() { const o = this.on, a = o.a, f = this.walk.foot, D = o.D; o.st = 'burn'; o.t = 0; this.quiet(); a.path = null; base(a.m, null); a.face = atan2(f.x - a.x, f.z - a.z); act(a.m, 'point'); this.snd.drum?.(); this.known(...D.who); this.ui.toast(D.who[0], D.seen, long(D.seen) * 1000 + 700); this.soon(long(D.seen), () => { const p = spot(a.x, a.z, 60, 110, random() * 1e6 | 0); a.go(walkway(a.x, a.z, ...p), 4.4); this.ui.pop('You were seen'); }); }
  lost() { const o = this.on; o.st = 'lost'; o.t = 0; this.quiet(); this.ui.pop('You\'ve lost them'); }
  quiet() { if (this.crowd?.clear && this.on?.shot) this.crowd.clear = null; this.brk.keep = 0; this.brk.meter(null); this.note(''); this.el.className = 'off'; const o = this.on; if (o) o.due = []; this.easy(0); }
  /** you, being nobody: standing there with your phone out */
  easy(on) { const f = this.walk.foot, o = this.on; if (!o || !!o.easy === !!on) return; o.easy = on ? 1 : 0; f.does = on ? 'phone' : null; base(f.m, f.does); }
  // ================= what you say =================
  tellall(P) {
    const o = this.on, me = this.mine, J = this.jobs, D = o.D, done = i => { const s = K && TAILS.story[me.part], L = [D.o[i][1]]; me.n++; me.done.push(o.i); me.old.push([o.i, i]); if (me.old.length > 4) me.old.shift(); if (s) { L.push(s); me.part++; } noted(this.S, 't' + o.i, i); const n = 160 + 70 * o.got; this.end(); this.save(); J.look?.(P); J.talk(P, L, () => this.paid(n, 1)); };
    act(this.walk.foot.m, 'give'); const ask = () => { J.look?.(P); J.choose(P, D.q, D.o.map((q, i) => [q[0], () => done(i)])); }; if (o.got < 3) J.talk(P, [K.less], ask); else ask();
  }
  paid(n, did) { this.S.money += n; this.snd.cash?.(); this.ui.pop(`+${this.money(n)}`); if (did) this.walk.did?.('run:tail'); this.save(); }
  end() { const o = this.on; if (!o) return; this.quiet(); this.on = null; for (const a of [o.a, o.b, ...(o.left2 || [])]) if (a) { const c = this.cam.position; if (hyp(a.x - c.x, a.z - c.z) > 60) a.off(); else (this.ex ||= []).push(a); } }
  reset() { if (this.on) this.end(); for (const a of this.ex || []) a.off(); this.ex = null; this.man?.off(); this.man = null; }
  // ================= each frame =================
  step(dt, playing) {
    this.t += dt; const S = this.S; if (S.mode === 'title') { if (this.on) this.reset(); return; } if ((this.tt = (this.tt || 0) - dt) < 0) { this.tt = .4; this.host(); } const m = this.man, c = this.cam.position, f = this.walk.foot, w = S.foot ? f : this.rider, still = this.world.frozen, live = playing && S.mode === 'ride' && !still;
    if (m) { const d = hyp(m.x - w.x, m.z - w.z); m.m.visible = hyp(m.x - c.x, m.z - c.z) < 70; const near = d < 7 && S.foot; m.face = near ? atan2(w.x - m.x, w.z - m.z) : m.y0; if (near !== !!m.up) { m.up = near; base(m.m, near ? null : 'read'); } if (!still) m.step(dt); if (live && S.foot && !f.room && d < 6 && !this.hey && !this.on && !this.busy()) { this.hey = 1; this.known(this.who(), K.look); this.ui.toast(this.who(), this.mine.n ? 'There you are. Did anybody see you come in?' : 'You. Yes. You\'ve got a very ordinary way of standing. Do you want to earn something?', 3800); } }
    if (this.ex) { this.ex = this.ex.filter(a => { const d = hyp(a.x - c.x, a.z - c.z); if (d > 60) { a.off(); return false; } if (!still) a.step(dt); return true; }); if (!this.ex.length) this.ex = null; }
    const o = this.on; if (!o) return; const a = o.a, film = S.film > 0 && o.shot; o.t += dt; o.d = hyp(a.x - w.x, a.z - w.z); for (const q of [a, o.b, ...(o.left2 || [])]) if (q) { q.m.visible = hyp(q.x - c.x, q.z - c.z) < 90; if (!still || film) q.step(dt); }
    if (live || film) for (const q of [...o.due]) if ((q[0] -= dt) < 0) { const i = o.due.indexOf(q); if (i < 0) continue; o.due.splice(i, 1); q[1](); if (this.on !== o) return; }
    if (o.b || o.st === 'stop') { if ((o.rep -= dt) < 0) { o.rep = 3.4 + random(); if (!still || film) this.say1(); } } if (!live) return;
    if (o.st === 'burn' || o.st === 'lost' || o.st === 'back') { if (this.easy && o.easy) this.easy(0); return; } if (this.law.heat > 1 && o.st !== 'wait') { this.lost(); return; }
    const on = S.foot && (!f.room || f.room.street), eye = on && o.d < 60 && this.sees(60), moving = S.foot ? f.real || 0 : abs(this.rider.v); if (eye) { o.blind = 0; o.seen = [a.x, a.z]; } else o.blind = (o.blind || 0) + dt;
    if (o.st === 'wait') { if (o.d < 40 && !o.hi) { o.hi = 1; this.note(SAID.wait, 3600); this.soon(3.4, () => { this.off2(); this.soon(.4, () => this.hint('go', 1)); }); } if (o.d < 40) o.seen = [a.x, a.z]; return; }
    // ---- how much of you they've noticed
    let up = 0; const looking = o.lk > 0 && o.lk <= LOOK; if (S.foot && eye) { o.by = o.d < NEAR && !o.lk ? (o.by || 0) + dt : 0; if (o.d < NEAR && o.st !== 'end' && (moving > .5 || o.by > 5)) { up += .34; this.hint('near'); } /* somebody they walk past is nobody. Somebody who stays is somebody */ if (moving > 5.4 && o.d < 24) { up += .3; this.hint('run'); } if (f.low && o.d < 28) { up += .16; this.hint('low', 12); } if (looking && o.d < 32) { if (moving > .5 && !o.easy) { up += o.d < 16 ? .95 : .6; o.dirty = 1; } else if (o.d < 5) { up += .16; o.dirty = 1; } } } else if (!S.foot && o.d < 26 && moving > .5) { up += .26; this.hint('ride'); }
    o.heat = clamp(o.heat + (up || -.055) * dt, 0, 1); this.brk.keep = o.heat > .04 ? 1 : 0; this.brk.meter(o.heat > .04 ? o.heat : null, o.heat > .55); (o.beat ||= new Heart(this.snd)).step(dt, o.heat * .9); if (o.heat >= 1) { this.caught(); return; }
    // ---- they look back
    if (o.st === 'go') {
      if (o.lk > 0) { const was = o.lk; o.lk -= dt; a.sp = .001; a.v = min(a.v, max(0, (o.lk - LOOK + .3) * 2)); if (o.lk <= LOOK) { if (was > LOOK) o.to = o.d < 34 ? atan2(w.x - a.x, w.z - a.z) : a.yaw + PI; a.turn(o.to, dt, 8); a.put(); } if (S.foot && o.d < 34 && moving < .5) this.easy(1); else if (moving > 1.2) this.easy(0); if (o.lk <= 0) { o.lk = 0; a.sp = PACE; o.next = 10 + random() * 9; this.easy(0); if (!o.dirty && eye && o.d < 32) this.hint2(); o.dirty = 0; } }
      else { a.sp = o.d > FAR - 2 ? .9 : PACE; if ((o.next -= dt) < 0 && a.len - a.s > 7 && a.s > 6) { if (o.d < 46) { o.lk = SLOW + LOOK; this.hint('slow', 1); } else o.next = 3; } if (!a.path || a.s >= a.len - .2) this.there(); }
      if (o.d > FAR) this.hint('far', 6); o.gone = o.d > GONE ? o.gone + dt : max(0, o.gone - dt * 2); if (o.gone > 14) { this.lost(); return; } return;
    }
    if (o.st === 'stop') {
      const q = o.D.stops[o.k]; if (o.shot || o.k < 2) o.left -= dt; if (eye && o.d < 22) this.line(q); o.gone = o.d > 70 ? o.gone + dt : 0; if (o.gone > 25) { this.lost(); return; } if (o.left > 0) return;
      if (!o.shot) this.note(SAID.miss, 2600); if (o.k < 2) { o.k++; this.off2(); return; } o.st = 'end'; this.note(SAID.back, 4200); return;
    }
    if (o.st === 'end' && o.d > 17) { o.st = 'back'; this.quiet(); }
  }
  hint2() { const o = this.on; if ((o.said.phew || 0) > this.t) return; o.said.phew = this.t + 20; this.note(pick(SAID.phew), 2200); }
}

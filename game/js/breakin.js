// Break-ins. Somebody in the street asks you to get something back out of an apartment. You pick the lock by feel, look through the place in the dark with a small light, and either they're asleep in there or they
// come home while you're at it. Then you hide, and hear who they are when they think they're alone. Whatever else you find, you decide about. Words: breaktext.js. The apartment: breakroom.js.
import { THREE, GB, col, clamp, damp, angDiff } from './core.js';
import { CITY } from './where.js';
import { heightAt, kerbAt, streetAt, solidsNear, bars } from './plan.js';
import { Actor, spot } from './actors.js';
import { act, base, idle, rest, CALM } from './acts.js';
import { open } from './guns.js';
import { person } from './models.js';
import { floorsOf } from './upstairs.js';
import { Interiors } from './interiors.js';
import { stuff } from './hallkit.js';
import { plan, quilt, Door } from './breakroom.js';
import { BREAK, SAY } from './breaktext.js';
import { note as noted } from './echoes.js';
import * as NS from './nightsound.js';

const { sin, cos, abs, min, max, random, hypot: hyp, atan2, PI } = Math, pick = a => a[random() * a.length | 0], M = BREAK.man, JOBS = BREAK.jobs, SPOTS = ['desk', 'bed', 'closet', 'kitchen', 'shelf', 'shoes'], HUE = '#7fb0c8';
const gy = (x, z) => max(0, heightAt(x, z)) + kerbAt(x, z), long = s => 1.7 + s.length * .058, AIR = 6.4, CLOSE = 5.2;
/** where they stand: near [x, z] */
const CORNER = { taipei: [-22, 118], seoul: [-46, 132], shanghai: [14, -74] }[CITY];

export class Breakin {
  /** c: S ui snd scene cam mats walk rider jobs runs law world inner city save money inp pad() voices() */
  constructor(c) {
    Object.assign(this, c); this.on = null; this.t = 0; this.fake = { id: 'brk', D: {}, G: [], riv: [] }; this.mats1 = {}; const L = [...Array(14)].map((_, i) => spot(...CORNER, 0, 40, 900 + i)).filter(([x, z]) => open(x, z, .5)); this.stand = L[0] || spot(...CORNER, 0, 60, 7); this.runs.brk = this; this.join(this.runs); this.hud();
    { const N = this.walk.sneak, m = N.men, a = N.action.bind(N); N.men = () => { const l = m.call(N), o = this.on; return o?.a && !o.a.hid ? [...l, ...[o.a, o.b].filter(q => q && !q.hid && q.R)] : l; }; N.action = () => this.act1() || a(); }
    { const f = this.walk.foot, was = f.camera.bind(f); f.camera = (dt, calm) => this.on?.hid ? this.view(dt) : this.on?.lock && this.on.door ? this.close2(dt) : was(dt, calm); }
    addEventListener('keydown', e => this.key(e, 1), true); addEventListener('keyup', e => this.key(e, 0), true); addEventListener('blur', () => { this.held = 0; });
  }
  get mine() { const r = (this.S.runs ||= {}); return ((r.brk ||= {})[CITY] ||= { n: 0, part: 0, done: [], old: [] }); }
  /** quiet jobs are for after dark */
  get day() { return this.env.hour > 30.6 && this.env.hour < 40.9; }
  get R() { return this.on?.R; }
  /** from the moment you're at the door until you're out of there, nothing else happens to you */
  get deep() { const o = this.on; return !!o && (o.lock || o.st === 'in' || o.st === 'home' || o.st === 'seen'); }
  join(R) {
    const me = this, was = (k, f) => { const o = R[k].bind(R); R[k] = (...a) => f(o, ...a); }, P = Object.getOwnPropertyDescriptor(R, 'on'), H = Object.getOwnPropertyDescriptor(R, 'hue'); Object.defineProperty(R, 'on', { configurable: true, get: () => P.get() || (me.deep && !me.inn ? me.fake : null), set: P.set }); Object.defineProperty(R, 'hue', { configurable: true, get: () => me.on && !R.shift?.live ? HUE : H.get() });
    was('action', o => me.act0() || o()); was('text', (o, a) => a.r === 'brk' ? me.text(a) : o(a)); was('do', (o, a) => a.r === 'brk' ? me.do(a) : o(a)); was('goal', o => o() || me.goal()); was('card', (o, l) => me.on && !R.shift?.live ? me.card() : o(l)); was('startT', (o, id) => id === 'brk' ? { x: me.stand[0], z: me.stand[1], name: M.n } : o(id)); was('reset', o => { me.reset(); o(); });
    was('list', o => [...o(), { id: 'brk', n: 'A quiet job', zh: '', c: HUE, who: me.day ? `${me.mine.n ? M.n : 'Somebody who needs a door opened'}, after dark` : me.mine.n ? `${M.n}, ${me.mine.n} ${me.mine.n === 1 ? 'job' : 'jobs'} so far` : 'Somebody who needs a door opened', at: me.stand, where: streetAt(...me.stand).en, t: '', m: -1, w: !!me.mine.n }]);
    was('step', (o, dt, p) => { me.inn = 1; o(dt, p); me.inn = 0; me.step(dt, p); });
  }
  // ================= whoever asks =================
  busy() { return this.runs.on || this.runs.shift?.live || this.runs.due?.on || this.runs.dark?.on || this.runs.tail?.on || this.jobs.fighting || this.law.heat; }
  host() { const c = this.cam.position, [x, z] = this.stand, d = hyp(x - c.x, z - c.z), a = this.man; if (a) { if (d > 85) { a.off(); this.man = null; } return this.man; } if (d > 78) return null; const st = streetAt(x, z), m = this.man = new Actor(this.scene, M.look, x, z, 0); let h = 0, b = -1; for (let i = 0; i < 8; i++) { const a = i * PI / 4; let q = 0; while (q < 7 && open(x + sin(a) * (q + .5), z + cos(a) * (q + .5), .2)) q += .5; if (q > b) { b = q; h = a; } } m.yaw = m.y0 = h; return m; }
  P(who, a, look) { this.known(who, look); return { name: who, zh: '', x: a.x, z: a.z, y: a.y + 1.5 * (a.h || 1), a }; }
  /** a voice that goes with the face, coming from where they are and not down a phone */
  known(n, look) { const v = this.voices?.(); if (!v) return; if (look) v.like(n, n, look); if (v.brk) return; v.brk = 1; const b = v.beside, m = v.named, who = n => { const o = this.on; return n === M.n || n === 'The locksmith' || n === 'The woman by the wall' ? this.man : !o?.J ? null : n === o.J.who[0] ? o.a : n === o.J.by?.[0] ? o.b : n === 'Somebody in the hall' ? o.nb : null; }; v.beside = n => b?.(n) || !!who(n); v.named = n => { const a = who(n); return a ? a.hid ? null : a.m : m?.(n); }; }
  act0() { const f = this.walk.foot, a = this.man; if (!this.S.foot || !a || f.room && !f.room.street || this.busy()) return null; return hyp(a.x - f.x, a.z - f.z) < 2.2 && abs(a.y - (f.y || 0)) < 1.6 ? { id: 'run', r: 'brk', k: 'man', x: a.x, z: a.z, d: 1 } : null; }
  who() { return this.mine.n ? M.n : 'The locksmith'; }
  hello() {
    const a = this.man, J = this.jobs, me = this.mine, n = CITY === 'shanghai' && !me.n ? 'The woman by the wall' : this.who(), P = this.P(n, a, M.look), o = this.on; J.look?.(P); this.known(n, M.look);
    if (o) { if (o.got || o.pick !== undefined && o.sub || o.st === 'back') { this.pay(P); return; } J.choose(P, 'You haven\'t been yet. Do you want out?', [['I\'m on my way', null], ['Let it go', () => { this.end(); this.ui.pop('You called it off'); }]]); return; }
    const old = me.old.splice(0, 1).map(([i, k]) => JOBS[i]?.later[k]).filter(Boolean), go = () => { J.look?.(P); if (this.day) { if (this.night) this.night.dusk(P, M.day); else J.talk(P, [M.day]); return; } J.choose(P, me.n ? M.again : M.hi, [[M.yes, () => this.brief(P)], [M.no, () => { if (!me.n) this.ui.toast(P.name, M.bye, 4200); }]]); }; if (old.length) { this.save(); J.talk(P, old, go); } else go();
  }
  /** which one, and where: the ones you haven't done come first */
  next() { const me = this.mine; let L = JOBS.map((_, i) => i).filter(i => !me.done.includes(i)); if (!L.length) { me.done = me.done.slice(-2); L = JOBS.map((_, i) => i).filter(i => !me.done.includes(i)); } return this.only ?? (me.n ? pick(L) : L[0]); }
  brief(P) {
    const i = this.next(), J = JOBS[i], R = this.find(i, J); if (!R) { this.ui.toast(P.name, 'Not tonight after all. They\'ve got people over.', 4200); return; } const S = this.jobs, L = [...J.ask, ...(this.mine.n ? [] : [M.tip])]; S.look?.(P); S.talk(P, L, () => { S.look?.(P); const st = streetAt(R.cx, R.cz).en, b = R.b; S.choose(P, `${st}, floor ${parseInt(R.no)}. ${J.kind === 'bed' ? 'They\'ll be in, and asleep.' : 'There\'s nobody in now. I can\'t say for how long.'}`, [['I\'ll go now', () => this.take(i, J, R)], ['On second thought, no', null]]); });
  }
  /** an ordinary apartment of about the right size, near where the job says */
  find(i, J) {
    const me = this.walk.foot, l = []; for (const B of this.city.blds) { if (!B.n || !(B.stair || B.rooms?.some(q => q.key === 'lobby'))) continue; const d = hyp((B.x0 + B.x1) / 2 - J.near[0], (B.z0 + B.z1) / 2 - J.near[1]); l.push([d, B]); } l.sort((a, b) => a[0] - b[0]);
    for (const wide of [0, 1]) for (const [d, B] of l) { if (d > 260) break; for (const F of floorsOf(B, Interiors.rec)) { if (F.roof || F.rooms.length > 9) continue; for (const R of F.rooms) { if (R === F.hall || R.shown || R.safe || R.home || !['flat', 'family', 'granny', 'student', 'lanekitchen', 'guhouse', 'dorm', 'goshiwon', 'study'].includes(R.key) || !R.win?.includes('B')) continue; if (R.w > (wide ? 5.9 : 6.2) && R.w < (wide ? 8.8 : 7.9) && R.D > (wide ? 5.1 : 5.4) && R.D < (wide ? 8 : 7.2) && F.hall.w < 40) { R.F0 = F; return R; } } } } return null;
  }
  take(i, J, R) {
    const o = this.on = { i, J, R, F: R.F0, st: 'go', P: null, t: 0, found: {}, wake: 0, key: R.key, bare: R.bare, due: [], cap: 0 }; this.inner.drop(R); R.key = 'brk'; R.brk = { i }; o.P = plan(R); this.world2(o); const g = this.walk.ground?.get(R.b) || (R.b.stair?.key ? R.b.stair : R.b.rooms?.find(q => ['stair', 'lobby'].includes(q.key))) || R.b.rooms?.[0]; o.d = g ? [g.cx + g.nx * 1.5, g.cz + g.nz * 1.5] : [R.cx, R.cz]; R.locked = 1; this.ui.toast(M.n, 'Go on foot for the last bit. And don\'t run on the stairs.', 4200); this.known(M.n, M.look);
  }
  /** the places in the apartment, out in the world */
  world2(o) { const W = (x, z) => this.inner.world(o.R, x, z), Q = o.Q = {}; for (const k in o.P) { const v = o.P[k]; if (Array.isArray(v)) Q[k] = W(...v); } Q.hide = {}; for (const k in o.P.hide) { const [x, z, a] = o.P.hide[k]; Q.hide[k] = [...W(x, z), a + o.R.yaw]; } Q.out = W(o.P.door[0], .75); }
  goal() {
    const o = this.on; if (!o) return null; if (o.got && !this.inside() || o.st === 'back') return { x: this.stand[0], z: this.stand[1], name: M.n }; const f = this.walk.foot, R = f.room; if (this.S.foot && R && R.b === o.R.b) { if (o.st === 'go' && R !== o.R) return { x: o.Q.out[0], z: o.Q.out[1], y: o.R.fy, name: R === o.F.hall ? 'The door' : `Floor ${parseInt(o.R.no)}`, tight: 1 }; return null; } return { x: o.d[0], z: o.d[1], name: `Floor ${parseInt(o.R.no)}`, tight: 1 };
  }
  inside() { const o = this.on, R = this.S.foot && this.walk.foot.room; return !!(o && R && (R.b === o.R.b || R.lift)); }
  card() {
    const o = this.on, T = this.goal(), w = this.S.foot ? this.walk.foot : this.rider, m = T ? Math.round(hyp(T.x - w.x, T.z - w.z) / 5) * 5 : 0; let step = '', where = T && m ? `${m} m` : '', n = Object.keys(o.found).length; if (o.st === 'back' || o.got && !this.inside()) step = `Go back to ${M.n}`; else if (o.st === 'go') step = this.inside() ? this.walk.foot.room === o.F.hall ? 'Get the door open' : `Go up to floor ${parseInt(o.R.no)}` : 'Get into the building'; else if (o.st === 'seen') step = SAY.run; else if (o.got) step = 'Get out without a sound'; else if (o.hid) step = 'Stay where you are'; else { step = 'Look for what you came for'; where = `${n} of 6`; }
    return { c: HUE, icon: '?', step, zh: '', dish: o.J.n, where, note: 'Talk to them again to call it off' };
  }
  // ================= what you can do =================
  act1() {
    const o = this.on, f = this.walk.foot; if (!o || !this.S.foot || !f.room || this.world.frozen) return null; const A = (k, x, z, w) => ({ id: 'run', r: 'brk', k, x, z, w, d: 0, hot: 1 }); if (o.lock || o.q || o.breath || o.busy) return null; if (o.hid) return A('leave', f.x, f.z);
    if (f.room === o.F.hall && o.R.locked && o.st === 'go') { const [x, z] = o.Q.out; return hyp(x - f.x, z - f.z) < 1.25 ? A('door', x, z) : null; } if (f.room !== o.R) return null;
    const hot = o.st === 'home' && !o.seen || o.warn; let b = null, bd = 1.05; for (const k of SPOTS) { if (o.found[k] && !(hot && o.Q.hide[k])) continue; const [x, z] = o.Q[k], d = hyp(x - f.x, z - f.z); if (d < bd) { bd = d; b = k; } } if (hot) { const [x, z] = o.Q.window, d = hyp(x - f.x, z - f.z); if (d < bd) { bd = d; b = 'window'; } if (b && o.Q.hide[b] && !(b === 'bed' && o.lain)) return A('hide', ...o.Q[b], b); if (o.st === 'home') return null; }
    if (b && b !== 'window') return A('look', ...o.Q[b], b); return null;
  }
  text(a) { const o = this.on; switch (a.k) { case 'man': return `Talk to ${this.mine.n ? M.n : CITY === 'shanghai' ? 'the woman by the wall' : 'the locksmith'}`; case 'door': return SAY.door; case 'leave': return SAY.out; case 'hide': return SAY.hide[a.w]; case 'look': return a.w === 'bed' && o.J.kind === 'bed' ? SAY.reach : `Look in ${SAY.names[a.w]}`.replace('in under', 'under').replace('in the desk', 'through the desk').replace('in the shelf', 'along the shelf').replace('in the kitchen', 'around the kitchen'); } return ''; }
  do(a) { switch (a.k) { case 'man': this.hello(); break; case 'door': this.pickLock(); break; case 'hide': this.hide(a.w); break; case 'leave': this.unhide(); break; case 'look': this.look(a.w); break; } }
  soon(t, f) { this.on?.due.push([t, f]); }
  // ================= the lock =================
  pickLock() { const o = this.on, f = this.walk.foot, [x, z] = o.Q.out; f.stand0 = 0; this.walk.sneak.stand(); this.walk.ease(.8); f.x = x; f.z = z; { const h = this.knob(); if (h) { f.x = h[0] + h[2] * .66 - h[4] * .12; f.z = h[1] + h[3] * .66 - h[5] * .12; } } f.h = o.R.yaw + PI; f.yaw = o.R.yaw + PI; f.pin = 1; f.auto = null; const n = min(5, 3 + (this.mine.n > 1 ? 1 : 0) + (this.mine.n > 4 ? 1 : 0)); o.lock ||= o.kept || { n, i: 0, a: 0, s: this.sweet(0), p: 0, slips: 0 }; o.kept = null; this.held = 0; base(f.m, f.does = 'lockpick'); this.show('lock'); if (!o.nbT) o.nbT = random() < (this.nosy ?? .5) ? this.t + 5 + random() * 6 : 1e9; }
  sweet(a) { let s; do s = random() * 1.7 - .85; while (abs(s - a) < .35); return s; }
  letGo() { const o = this.on, f = this.walk.foot; if (!o?.lock) return; o.kept = o.lock; this.walk.ease(.6); o.lock = null; f.pin = 0; base(f.m, f.does = null); this.show(null); }
  lockStep(dt) {
    const o = this.on, l = o.lock, I = this.inp, k = I.k, p = I.pad?.[0] || 0, v = I.touch ? -(I.tx || 0) : (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) || (abs(p) > .15 ? p : 0); const c = clamp(1 - abs(l.a - l.s) / .34, 0, 1), good = c > .74;
    if (!this.held) { l.a = clamp(l.a + v * dt * (.85 - .35 * c), -1, 1); l.p = damp(l.p, 0, 14, dt); l.block = 0; } else if (!l.block) { l.p += dt * 1.55; const lim = good ? 1 : .22 + c * .55; if (l.p >= lim) { if (good) { l.i++; l.p = 0; l.block = 1; NS.bolt(this.snd, .8); this.rum(.5, 90); if (l.i >= l.n) { this.opened(); return; } l.s = this.sweet(l.a); } else { l.block = 1; l.slips++; l.p = 0; l.shake = .5; this.snd.clack(); this.snd.snap?.(); this.note(SAY.slip[(l.slips - 1) % 3], 1800); this.rum(.9, 160); o.loud = this.t + 1.6; if (o.a && o.J.kind === 'bed') o.wake = min(.95, o.wake + .22); } } }
    if ((l.tk = (l.tk || 0) - dt * (abs(v) > .05 && !this.held ? 1 : 0)) < 0) { l.tk = .19 - .13 * c; this.snd.note?.(1500 + c * 1300, .02, 0, 'triangle', .1 + c * .3); if (c > .6) this.rum(.12 + c * .15, 30); } l.shake = max(0, (l.shake || 0) - dt); this.drawLock(c);
  }
  rum(v, ms) { this.pad?.()?.rumble?.(v * .5, v, ms); }
  /** where the handle is: x z, which way is out into the hall, which way is from the hinge to the handle */
  knob() { const D = this.on?.door; if (!D) return null; const p = D.m.position, h = D.h, w = D.d.hw * 2 - .13; return [p.x + Math.cos(h) * w, p.z - sin(h) * w, D.d.nx, D.d.nz, Math.cos(h), -sin(h)]; }
  /** from the side the handle's on: the lock up close, and your face while you listen to it */
  close2(dt) { const o = this.on, [x, z, nx, nz, tx, tz] = this.knob(), c = this.cam, f = this.walk.foot, y = o.R.fy, s = sin(this.t * .7) * .012; f.m.visible = true; c.up.set(0, 1, 0); c.position.set(x + nx * .5 + tx * .95, y + 1.16 + s, z + nz * .5 + tz * .95); c.lookAt(x + nx * .3 - tx * .3, y + .84, z + nz * .3 - tz * .3); if (abs(c.fov - 50) > .1) { c.fov = 50; c.updateProjectionMatrix(); } f.fov = 50; f.lo = null; }
  opened() { const o = this.on, f = this.walk.foot; this.walk.ease(.7); o.lock = o.kept = null; o.R.locked = 0; f.pin = 0; base(f.m, f.does = null); act(f.m, 'press'); this.show(null); NS.opens(this.snd, .55); o.door.want = 1; o.st = 'in'; o.t = 0; this.note(`${SAY.open} ${o.J.kind === 'bed' ? SAY.inBed : SAY.in}`, 7600); if (o.nb) o.nbT = 1e9; o.back = o.J.kind === 'out' ? (this.first ?? 78) : 1e9; }
  /** somebody who lives on this floor, coming home. They walk past you, and they look at what you're doing */
  neighbor() {
    const o = this.on, H = o.F.hall, [x, z] = this.inner.world(H, 2.6, -H.D / 2), me = this.walk.foot, u = (me.x - H.x) * H.tx + (me.z - H.z) * H.tz; if (u < 6.5 && H.w - u < 6.5) { o.nbT = 1e9; return; } const up = u >= 6.5, a = o.nb = this.body({ hair: pick(['#17141a', '#8d8784', '#2a1c18']), shirt: pick(['#33435c', '#6a3a28', '#5f7f6a', '#8a8f94']), pants: '#2a2d38', long: random() < .5 ? 1 : 0, glasses: random() < .3 ? 1 : 0 }, H, up ? 2.6 : H.w - .8, -H.D / 2); o.nbT = 1e9; this.snd.lift?.(); this.note(SAY.hear, 3600); const [X, Z] = this.inner.world(H, up ? H.w - .7 : 2.6, -H.D / 2); this.soon(1.3, () => a.go([[a.x, a.z], [X, Z]], 1.25)); a.onEnd = () => { a.hid = 1; }; a.sus = 0;
  }
  nbStep(dt) { const o = this.on, a = o.nb; if (!a) return; a.step(dt); a.m.visible = !a.hid; if (a.hid) { a.off(); o.nb = null; return; } const f = this.walk.foot; if (f.room !== a.R) return; const d = hyp(a.x - f.x, a.z - f.z); if (o.lock && (d < 6.5 || o.loud > this.t)) { a.sus += dt * (.5 + (6.5 - min(d, 6.5)) * .16); this.meter(min(1, a.sus), 1); if (a.sus >= 1) { this.letGo(); a.path = null; a.face = atan2(f.x - a.x, f.z - a.z); act(a.m, 'call'); this.known('Somebody in the hall', a.m.look); this.ui.toast('Somebody in the hall', SAY.suspect, 4600); o.caught = 1; this.back(); this.soon(12, () => { a.hid = 1; }); } } else if (d < 2.6 && !a.said) { a.said = 1; this.known('Somebody in the hall', a.m.look); this.ui.toast('Somebody in the hall', pick(SAY.neighbor), 3000); act(a.m, 'yes'); this.meter(null); } }
  // ================= looking through the place =================
  look(k) {
    const o = this.on, f = this.walk.foot, J = o.J, near = o.a && o.J.kind === 'bed' ? hyp(o.a.x - f.x, o.a.z - f.z) : 9, [x, z] = o.Q[k], [u, v] = this.local(x, z), P = o.R, to = k === 'closet' || k === 'bed' ? [P.w, v] : k === 'desk' || k === 'shelf' && 0 ? [u, -P.D] : [0, v]; const T = this.inner.world(P, ...to); f.auto = null; f.pin = 1; o.busy = 1; f.h = atan2(T[0] - f.x, T[1] - f.z); act(f.m, k === 'bed' || k === 'shoes' ? 'pick' : 'use', { T: 1.7 }); NS.rummage(this.snd, k, .5);
    if (near < 9) { const w = k === 'bed' ? .3 : near < 2.6 ? .13 : .06; o.wake = min(.98, o.wake + w * (f.low ? .7 : 1.4)); }
    this.soon(1.7, () => {
      f.pin = 0; o.busy = 0; if (this.on !== o) return; o.found[k] = 1; const it = J.it[0] === k, two = J.two[0] === k; if (it) { const no = o.pick !== undefined && o.sub; if (!no) { o.got = 1; this.snd.cash?.(); } this.note(J.it[1] + (no ? ' You leave it where it is.' : ''), 3000 + J.it[1].length * 52); o.t2 = this.t; if (!no) this.soon(6 + J.it[1].length * .03, () => { if (!o.q && !o.hid && o.st === 'in') this.note(Object.keys(o.found).length > 4 ? SAY.got : `${SAY.got} ${o.pick === undefined ? SAY.more : ''}`, 5200); }); if (o.back < 1e8) o.back = max(min(o.back, o.t + (o.pick === undefined ? 26 : 11)), 24); }
      else if (two) { this.note(J.two[1], 3000 + J.two[1].length * 46); this.soon(min(7, 2.5 + J.two[1].length * .017), () => { if (this.on === o && !o.hid && o.st === 'in') this.ask(o); else if (this.on === o) o.askAt = 1; }); } else this.note(J.look[k] || 'Nothing.', 2600 + (J.look[k] || '').length * 48); if (it && two) this.ask(o);
    });
  }
  local(x, z) { const R = this.R; return [(x - R.x) * R.tx + (z - R.z) * R.tz, (x - R.x) * R.nx + (z - R.z) * R.nz]; }
  /** something to decide about */
  ask(o) { const [, , q, A, B] = o.J.two; o.askAt = 0; if (o.pick !== undefined) return; o.q = 1; this.walk.foot.pin = 1; this.note(q, 1e6); this.show('ask', [A, B]); }
  choose(i) { const o = this.on; if (!o?.q) return; o.q = 0; o.pick = i; this.walk.foot.pin = 0; this.show(null); if (i === 1 && o.J.sub) { o.sub = 1; if (o.got) { o.got = 0; act(this.walk.foot.m, 'put'); } } this.snd.tick(); this.note(o.got || o.sub ? SAY.got : SAY.more, 3600); if (o.back < 1e8 && (o.got || o.sub)) o.back = max(min(o.back, o.t + 9), 22); }
  // ================= who lives there =================
  body(look, R, x, z, yaw = 0) { const [X, Z] = this.inner.world(R, x, z), a = new Actor(this.scene, look, X, Z, yaw + R.yaw, R.fy); a.R = R; a.boss = 1; a.eye = 0; this.lit(a); return a; }
  lit(a) { const B = a.R?.built; if (!B || a.lm === B.mat) return; a.lm = B.mat; a.m.material = person.indoor(B.mat.uniforms); }
  /** they sleep on their back with their head on the pillow */
  bedded(a) { const o = this.on, [x, z] = o.Q.lie, f = 1.7 * a.h - .98, y = o.R.yaw; a.path = null; a.x = o.Q.face[0]; a.z = o.Q.face[1]; if (!a.lain) { a.lain = 1; a.m.walk(.02); rest(a.m); base(a.m, null); idle(a.m, null); this.cover(1); } a.yaw = y; a.m.position.set(x + sin(y) * f, a.y + .56, z + cos(y) * f); a.m.rotation.set(-1.52, y, 0, 'YXZ'); o.lain = 1; }
  /** the blanket, with somebody under it */
  cover(on) { const o = this.on, R = o?.R; if (!on) { if (o?.cov) { this.scene.remove(o.cov); o.cov.geometry.dispose(); o.cov = null; } return; } if (o.cov) return; const g = new GB(), C = col(R.brk ? quilt(R) : '#5c6470'), n = 12, Z = [-.44, -.36, -.1, .3, .62, .84, .98], H = [.17, .22, .235, .2, .16, .2, .1]; for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < n; j++) { const P = (q, k) => { const u = k / n * 2 - 1; return [u * .54, .585 + H[q] * Math.pow(max(0, cos(u * PI / 2)), .8), Z[q]]; }; g.quad(P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), P(i, j), undefined, C.map(v => v * (.92 + .08 * cos(j * 1.7 + i)))); } const m = o.cov = new THREE.Mesh(g.build(), stuff(R.built)), [x, z] = o.Q.lie; m.position.set(x, R.fy, z); m.rotation.y = R.yaw; this.scene.add(m); }
  asleep(dt) {
    const o = this.on, a = o.a, f = this.walk.foot, n = this.walk.sneak.noise(), d = f.room === o.R ? hyp(o.Q.face[0] - f.x, o.Q.face[1] - f.z) : 99; this.bedded(a); let r = -.05; if (!o.hid && d < n * .95 + .1) r = .1 + .42 * (1 - d / (n + .4)); const lamp = !f.low && f.room === o.R && this.lit2(o.Q.face[0], .62, o.Q.face[1]); if (lamp) r = max(r, .3); if (o.loud > this.t) r = max(r, .2); o.wake = clamp(o.wake + r * dt, 0, 1); a.eye = o.wake; if (o.wake > .55 && !o.stir) { o.stir = 1; this.note(SAY.stir, 2600); this.snd.stroke?.(.25); } if (o.wake < .3) o.stir = 0;
    if ((o.br = (o.br || 0) - dt) < 0 && d < 9) { o.br = 2.6 + random() * .5; this.snd.stroke?.(.03 + .05 * (1 - d / 9)); } if (o.J.kind === 'bed' && o.t > 9 && (o.mt = (o.mt || 0) - dt) < 0 && o.mu < o.J.home.length) { const L = o.J.home[o.mu++]; o.mt = 15; this.known(o.J.who[0], o.J.who[1]); this.ui.toast(o.J.who[0], L[1], 4600); } if (o.wake >= 1) this.seen(a);
  }
  /** the elevator, steps in the hall, the key: you've got as long as that takes */
  coming() { const o = this.on, H = o.F.hall, J = o.J; o.warn = 1; this.snd.lift?.(); const near = this.walk.foot.room === o.R; this.note(SAY.lift[o.i % 3], 3600); const a = o.a = this.body(J.who[1], H, 2.6, -H.D / 2), q = this.inner.world(H, 2.6, -H.D / 2), c = o.Q.out, u = (c[0] - H.x) * H.tx + (c[1] - H.z) * H.tz, m = this.inner.world(H, u, -H.D / 2); this.known(J.who[0], J.who[1]); a.home = 1; const P = [q, m, c]; let v = 1.25; const len = abs(u - 2.6) + 1; if (len < 6) a.wait = 6 - len; a.go(P, v); if (J.by) { const b = o.b = this.body(J.by[1], H, 1.9, -H.D / 2 + .25); this.known(J.by[0], J.by[1]); b.go([[b.x, b.z], m, [c[0] + H.tx * .7, c[1] + H.tz * .7]], v); b.wait = a.wait; } a.onEnd = () => { a.onEnd = null; o.keyT = 2.3; a.face = o.R.yaw + PI; act(a.m, 'use'); NS.keys(this.snd); if (this.walk.foot.room === o.R) this.note(SAY.keys, 2400); if (!o.R.locked) { o.door.want = 0; } }; }
  enter() {
    const o = this.on, f = this.walk.foot, a = o.a; o.keyT = 0; o.warn = 0; o.st = 'home'; o.door.want = 1; NS.opens(this.snd); o.L = o.J.home.map(q => [...q]); o.li = 0; const W = b => { this.go(b, 'door', 1.1); }; W(a); this.soon(.9, () => { if (!o.J.dark) { this.snd.tick(); this.snd.clack(); o.bright = 1; } }); if (o.b) this.soon(.9, () => W(o.b)); this.soon(2.2, () => { o.door.want = 0; NS.shuts(this.snd); this.line(); }); if (f.room !== o.R) this.slip();
  }
  R2(a, R) { if (a.R !== R) { a.R = R; this.lit(a); } }
  /** from where they are to a place in the room, round the middle of it */
  go(a, k, v = 1.05) { const o = this.on, Q = o.Q, p = Q[k] || Q.mid, m = Q.mid, P = [[a.x, a.z]]; if (hyp(a.x - p[0], a.z - p[1]) > 1.9 && k !== 'door') P.push(m); P.push(p); a.at = k; a.go(P, v); a.face = null; const to = { table: 'closet', window: 0, kitchen: 0 }; a.onEnd = () => { const [u, w] = this.local(...p), R = o.R, t = k === 'kitchen' || k === 'shoes' || k === 'shelf' ? [0, w] : k === 'window' || k === 'desk' ? [u, -R.D] : k === 'table' || k === 'closet' || k === 'bed' ? [R.w, w] : null; if (t) { const T = this.inner.world(R, ...t); a.face = atan2(T[0] - a.x, T[1] - a.z); } if (k === 'kitchen') act(a.m, 'drink'); else if (k === 'shoes') act(a.m, 'pick'); else if (k === 'table') base(a.m, 'phone'); }; }
  /** the next thing they say, and where they go to say it */
  line() {
    const o = this.on; if (!o?.a || o.st !== 'home') return; const q = o.L[o.li]; if (!q) { this.settle(); return; } const [w, t, k] = q, a = w === 'B' && o.b ? o.b : o.a, n = w === 'B' && o.b ? o.J.by[0] : o.J.who[0]; o.li++; base(a.m, null);
    if (k === 'near') { this.close(a, () => this.tell(n, a, t)); return; } if (a.at !== k) this.go(a, k); const walk = a.path ? a.len / a.sp : 0; this.soon(min(1.6, walk * .5 + .2), () => { if (this.on === o && o.st === 'home') this.tell(n, a, t); }); this.soon(max(walk + .8, long(t) + .9), () => this.line());
  }
  tell(n, a, t) { if (t === '...') return; this.known(n); this.ui.toast(n, t, long(t) * 1000 + 700); act(a.m, 'say2'); }
  /** they come right up to where you are. You can hear them breathe, so they could hear you */
  close(a, then) {
    const o = this.on, h = o.hid || (this.walk.foot.room === o.R ? null : 'closet'), k = h || pick(['closet', 'window']); this.go(a, k === 'bed' ? 'bed' : k, .8); const w = a.len / a.sp; this.soon(.3, then); this.soon(w + .2, () => { if (this.on !== o || o.st !== 'home') return; if (o.hid) { o.breath = { t: CLOSE, air: 1, a }; this.show('breath'); this.note(SAY.near, 3200); this.held = 0; } if (k === 'bed') act(a.m, 'down'); else act(a.m, 'look'); this.soon(CLOSE + .4, () => { if (this.on === o && o.st === 'home') { o.breath = null; this.show(null); this.line(); } }); });
  }
  breathe(dt) { const o = this.on, b = o.breath; b.t -= dt; if (this.held && b.air > 0) { b.air -= dt / AIR; b.on = 1; } else { b.air = min(1, b.air + dt * .3); b.loose = (b.loose || 0) + dt; const k = b.air < .04 ? 1.4 : b.loose < .9 && !b.on ? .12 : .5; b.a.eye = min(1, (b.a.eye || 0) + dt * k); if ((b.gs = (b.gs || 0) - dt) < 0) { b.gs = 1.1; this.snd.stroke?.(.2); } if (b.air <= .04 && !b.told) { b.told = 1; this.note(SAY.gasp, 2000); } } this.fuse.style.setProperty('--k', max(0, b.air).toFixed(3)); this.meter(b.a.eye, 1); if (b.a.eye >= 1) { o.breath = null; this.unhide(1); this.seen(b.a); } }
  /** they've said what they had to say. The light goes off, and they lie down */
  settle() { const o = this.on; o.calm = 1; if (o.b) { const b = o.b; this.go(b, 'door', 1.5); b.onEnd = () => { b.onEnd = null; o.door.want = 1; this.soon(.5, () => { b.go([[b.x, b.z], o.Q.out, this.inner.world(o.F.hall, 2.4, -o.F.hall.D / 2)], 1.6); this.R2(b, o.F.hall); NS.shuts(this.snd); b.onEnd = () => { b.hid = 1; }; this.soon(1.1, () => { o.door.want = 0; }); }); }; } this.soon(o.b ? 3 : .4, () => { if (this.on !== o || o.st !== 'home') return; const a = o.a; a.eye = 0; base(a.m, null); this.go(a, 'bed'); a.onEnd = () => { a.onEnd = null; if (o.hid === 'bed') act(a.m, 'sit'); this.soon(1, () => { this.snd.tick(); o.bright = 0; this.snd.stroke?.(.3); a.z0 = 1; this.bedded(a); o.wake = .12; this.soon(2, () => this.note(SAY.sleep, 5200)); }); }; }); }
  /** you were out before they came in */
  slip() { this.on.passed = 1; }
  seen(a) {
    const o = this.on; if (o.seen) return; o.seen = 1; o.st = 'seen'; o.caught = 1; o.t3 = 0; o.breath = null; o.q = 0; this.walk.foot.pin = 0; this.show(null); this.unhide(1); o.due = []; o.busy = 0; this.snd.drum?.(); if (!o.J.dark || 1) { o.bright = 1; this.snd.tick(); } if (a.lain) { a.lain = 0; o.lain = 0; this.cover(0); a.z0 = 0; base(a.m, null); idle(a.m, CALM, 6); a.m.rotation.set(0, a.yaw, 0, 'YXZ'); [a.x, a.z] = o.Q.bed; a.m.walk(.06); } a.path = null; const f = this.walk.foot; a.face = atan2(f.x - a.x, f.z - a.z); act(a.m, 'no'); this.known(o.J.who[0], o.J.who[1]); this.ui.toast(o.J.who[0], o.J.seen, 5600); o.door.want = 1; this.note(SAY.run, 3000); if (o.b && !o.b.hid) { o.b.path = null; act(o.b.m, 'call'); }
  }
  // ================= hiding =================
  hide(k) { const o = this.on, f = this.walk.foot, [x, z, h] = o.Q.hide[k]; this.walk.ease(.55); o.hid = k; this.walk.sneak.stand(); f.auto = null; f.pin = 1; o.was = [f.x, f.z]; f.x = o.Q[k][0]; f.z = o.Q[k][1]; f.h = h; f.v = 0; o.eye = { x, z, h, y: k === 'bed' ? .22 : 1.5, yaw: 0, p: 0 }; this.gap.dataset.h = k; this.gap.className = 'on'; this.look3(); this.snd.stroke?.(.3); if (o.a && o.a.eye > .3) o.a.eye += .1; }
  unhide(quick) { const o = this.on; if (!o?.hid) return; if (o.breath) return; const f = this.walk.foot, k = o.hid; this.walk.ease(.5); o.hid = null; f.pin = 0; [f.x, f.z] = o.Q[k]; f.yaw = o.eye.h; this.gap.className = ''; this.look3(); if (!quick) this.snd.stroke?.(.3); f.m.visible = true; }
  /** out through the gap: a camera where your eyes are, that turns a little */
  view(dt) { const o = this.on, e = o.eye, c = this.cam, I = this.inp, k = I.k, f = this.walk.foot; const p = I.pad, v = (k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0) || (p && abs(p[0]) > .15 ? -p[0] : 0) || (I.touch ? I.tx || 0 : 0); e.yaw = clamp(e.yaw + v * dt * 1.4 + angDiff(o.fy ?? f.yaw, f.yaw), -.8, .8); f.yaw = o.fy = e.h; f.m.visible = false; const s = o.breath ? .004 * sin(this.t * 31) * (1 - o.breath.air) : 0, b = o.breath && this.held ? 0 : sin(this.t * 1.9) * .008; c.position.set(e.x, o.R.fy + e.y + b, e.z); c.up.set(0, 1, 0); c.rotation.set(o.hid === 'bed' ? .1 : -.05 + s, e.h + e.yaw + PI + s, 0, 'YXZ'); if (abs(c.fov - 62) > .1) { c.fov = 62; c.updateProjectionMatrix(); } f.lo = null; }
  // ================= out, and what came of it =================
  free() { const o = this.on, f = this.walk.foot; if (o.lock) this.letGo(); if (o.hid || o.q || o.busy) { o.hid = o.breath = null; o.q = o.busy = 0; f.pin = 0; f.m.visible = this.S.foot; this.gap.className = ''; this.show(null); } }
  back() { const o = this.on; this.free(); o.st = 'back'; o.warn = 0; this.meter(null); }
  pay(P) {
    const o = this.on, J = o.J, me = this.mine, T = this.jobs, ok = o.got || o.sub, L = []; if (!ok) { L.push(o.caught ? M.caught : M.out); T.talk(P, L, () => this.end()); return; } const k = o.pick; L.push(o.caught ? M.caught : M.clean); if (k !== undefined) L.push(J.ends[k]); else L.push(BREAK.plain); const p = Math.round((520 + me.n * 40) * (o.caught ? .5 : 1) / 10) * 10, part = BREAK.story[me.part]; me.n++; me.done.push(o.i); if (k !== undefined) { me.old.push([o.i, k]); noted(this.S, 'b' + o.i, k); if (me.old.length > 4) me.old.shift(); } if (part) { L.push(part); me.part++; } act(this.man.m, 'give'); this.end(); this.save(); T.talk(P, L, () => { this.S.money += p; this.snd.cash?.(); this.ui.pop(`+${this.money(p)}`); this.walk.did?.('run:brk'); this.save(); });
  }
  end() {
    const o = this.on; if (!o) return; const f = this.walk.foot; if (o.hid) { o.breath = null; this.unhide(1); } if (o.lock || o.busy || o.q) f.pin = 0; if (o.lock || o.arm) base(f.m, null); f.does = null; this.cover(0); this.on = null; this.show(null); this.meter(null); this.note(''); for (const a of [o.a, o.b, o.nb]) if (a) a.off(); o.door?.off(); const R = o.R; R.locked = 0; R.house = undefined; const u = R.built?.mat.uniforms; if (u) { u.uSg.value.set(0, 0, 0, 0); u.uTq.value.w = 0; } (this.old1 ||= []).push([R, o.key, o.bare]); this.tidy();
  }
  /** once you've gone, it's the apartment it was before */
  tidy(all) { this.old1 = (this.old1 || []).filter(([R, k, b]) => { if (!all && (R.shown || this.walk.foot.room === R)) return true; this.inner.drop(R); R.key = k; R.brk = undefined; R.bare = b; return false; }); }
  reset() { if (this.on) this.end(); this.man?.off(); this.man = null; }
  // ================= each frame =================
  step(dt, playing) {
    this.t += dt; const S = this.S; if (S.mode === 'title') { if (this.on) this.reset(); return; } if ((this.tt = (this.tt || 0) - dt) < 0) { this.tt = .4; this.host(); if (this.old1?.length) this.tidy(); } const m = this.man, c = this.cam.position, f = this.walk.foot, w = S.foot ? f : this.rider, live = playing && S.mode === 'ride' && !this.world.frozen;
    if (m) { const d = hyp(m.x - w.x, m.z - w.z); m.m.visible = hyp(m.x - c.x, m.z - c.z) < 70; m.face = d < 7 && S.foot ? atan2(w.x - m.x, w.z - m.z) : m.y0; if (!this.world.frozen) m.step(dt); if (live && S.foot && !f.room && d < 6.5 && !this.hey && !this.day && !this.on && !this.busy()) { this.hey = 1; const n = CITY === 'shanghai' && !this.mine.n ? 'The woman by the wall' : this.who(); this.known(n, M.look); this.ui.toast(n, this.mine.n ? 'You again. Good. Come here a second.' : 'You there. Have you got a minute? It\'s about a door.', 3800); } }
    const o = this.on; this.el.classList.toggle('off', !o && !this.keep && !(this.nt > this.t)); if (this.nt && this.nt < this.t) this.note(''); if (!o) return; const R = o.R; if (S.mode === 'title') return; if (R.built && R.shown && !o.door) { const d = R.built.doors.find(q => q.hw); if (d) o.door = new Door(this.scene, R, o.F.hall.built ? stuff(o.F.hall.built) : this.mats.c, d); if (o.J.kind === 'bed' && !o.a) { o.a = this.body(o.J.who[1], R, ...o.P.lie); o.mu = 0; } }
    if (o.door) { o.door.m.visible = !!R.shown; if (live) { if (!R.locked && !o.hid && S.foot && (f.room === R || f.room === o.F.hall)) { const d = o.door.d, n = hyp(d.x - f.x, d.z - f.z); if (n < 1.15) { if (!o.door.want) NS.opens(this.snd, .5); o.door.want = o.door.near = 1; } else if (o.door.near && n > 1.9 && (o.st === 'home' || o.warn)) o.door.want = o.door.near = 0; } o.door.step(dt); } } if (o.st !== 'back') { o.house = damp(o.house ?? 0, o.bright ? .95 : 0, 14, dt); R.house = o.house; } if (live) (o.beat ||= new NS.Heart(this.snd)).step(dt, o.st === 'home' ? Math.max(.34, o.a?.eye || 0) : o.st === 'seen' ? .9 : o.lock && o.warn ? .4 : o.lain ? (o.wake || 0) * .85 : 0); for (const a of [o.a, o.b]) if (a) a.m.visible = !a.hid && !!(a.R === R ? R.shown : o.F.hall.shown); if (o.cov) o.cov.visible = !!R.shown; this.torch(o, f);
    if (o.a && !o.a.lain && o.J.kind === 'bed' && !o.seen) this.bedded(o.a); if (!live) return; o.t += o.st === 'in' && f.room === R ? dt : 0;
    if (this.law.heat && this.deep && !o.caught) { o.caught = 1; } if (this.jobs.fighting && o.lock) this.letGo();
    for (const q of [...o.due]) if ((q[0] -= dt) < 0) { const i = o.due.indexOf(q); if (i < 0) continue; o.due.splice(i, 1); q[1](); if (this.on !== o) return; }
    if (o.lock) { if (f.room !== o.F.hall || !S.foot) this.letGo(); else { this.lockStep(dt); if (this.on !== o) return; if (this.t > o.nbT && !o.nb) this.neighbor(); } } this.nbStep(dt); if (o.askAt && !o.hid && o.st === 'in') this.ask(o);
    switch (o.st) {
      case 'in': if (o.a?.lain) this.asleep(dt); if (this.on !== o || o.st !== 'in') break; if (o.J.kind === 'out' && !o.a && (o.t > o.back || o.left > 14)) { if (o.q) break; this.coming(); } if (f.room !== R) { o.left = (o.left || 0) + dt; if (o.found[o.J.two[0]] && o.pick === undefined && !o.q) this.ask(o); } else o.left = 0; if (o.a?.home) this.homeward(dt); this.meters(); break;
      case 'home': this.people(dt); if (this.on !== o) break; if (o.breath) this.breathe(dt); if (this.on === o && o.a?.lain) this.asleep(dt); this.meters(); break;
      case 'seen': o.t3 += dt; this.people(dt); if (o.t3 > 3 && !o.rang) { o.rang = 1; act(o.a.m, 'call', { T: 9 }); } if (o.t3 > 15 && this.inside() && !this.law.heat) this.law.call(1); break;
    }
    if (this.on === o && (o.st === 'in' || o.st === 'home' || o.st === 'seen') && !this.inside()) { this.free(); /* wherever you are now, it isn't in there */ const ok = o.got || o.sub; if (o.st === 'in' && !ok && !(o.left > 25)) return; this.note(ok ? o.caught ? '' : SAY.gone : '', 3000); this.back(); }
  }
  /** they walk along the hall to their own door, whether you're in there or standing next to it */
  homeward(dt) { const o = this.on; for (const a of [o.a, o.b]) { if (!a) continue; if (a.wait > 0) { a.wait -= dt; continue; } a.step(dt); } const a = o.a, f = this.walk.foot; if (f.room === a.R && !a.said && hyp(a.x - f.x, a.z - f.z) < 2.6 && !o.keyT) { a.said = 1; this.ui.toast(o.J.who[0], pick(SAY.neighbor.slice(0, 2)), 2600); act(a.m, 'yes'); } if (a.path && (o.stp = (o.stp || 0) - dt) < 0 && !(a.wait > 0)) { o.stp = .55; const d = hyp(a.x - f.x, a.z - f.z); if (d < 16) NS.foot(this.snd, 1 - d / 16); } if (o.keyT && (o.keyT -= dt) <= 0) this.enter(); }
  /** people in the room: do they see you? */
  people(dt) {
    const o = this.on, f = this.walk.foot; for (const a of [o.a, o.b]) { if (!a || a.hid || a.lain) continue; a.step(dt); if (a.R === o.F.hall && !(o.b === a && o.calm)) { const [, v] = this.local(a.x, a.z); if (v < .02) this.R2(a, o.R); } if (o.st !== 'home') { a.face = a.path ? null : atan2(f.x - a.x, f.z - a.z); continue; } if (a.path && (a.stp = (a.stp || 0) - dt) < 0) { a.stp = .56; this.snd.step?.(1); }
      if (o.hid || f.room !== o.R || a.R !== o.R) { if (!o.breath) a.eye = max(0, (a.eye || 0) - dt * .25); continue; } const r = this.walk.sneak.rate(a) * (o.bright ? 1.25 : .5); a.eye = clamp((a.eye || 0) + dt * (r || -.2), 0, 1); if (a.eye > .45 && !a.path) a.face = atan2(f.x - a.x, f.z - a.z); if (a.eye >= 1) { this.seen(a); return; } }
  }
  meters() { const o = this.on; if (!o || o.breath || o.nb?.sus && o.lock) return; const e = max(o.a?.eye || 0, o.b?.eye || 0); this.meter(e > .04 ? e : null, o.a?.lain ? 0 : 1); }
  /** the flashlight in your hand. It points where you look, as far as you can turn your arm. Crouch, and you keep your fingers over it */
  torch(o, f) {
    const u = o.R.built?.mat.uniforms; if (!u) return; u.uDm.value.set(.02 + .1 * o.house, .07 + .13 * o.house); const on = this.S.foot && f.room === o.R && !o.hid && o.st !== 'back' && !(o.house > .6); o.lm = damp(o.lm || 0, on ? f.low ? .4 : 1 : 0, 9, .016); if (on !== !!o.arm) { o.arm = on ? 1 : 0; f.does = on ? 'torch' : null; if (!f.low) base(f.m, f.does); } if (o.lm < .01) { u.uSg.value.set(0, 0, 0, 0); u.uTq.value.w = 0; o.ray = null; return; }
    const w = angDiff(f.h, f.yaw), a = f.h + (abs(w) < 1.9 ? clamp(w, -1.1, 1.1) : 0), p = clamp(-.16 - (f.pitch || 0) * .55, -.75, .35) + (f.low ? .1 : 0), q = o.aim ||= [a, p]; q[0] += angDiff(q[0], a) * min(1, .016 * 9); q[1] = damp(q[1], p, 9, .016); const s = f.low ? .72 : 1.12, X = f.x + sin(f.h) * .34 - Math.cos(f.h) * .2, Z = f.z + Math.cos(f.h) * .34 + sin(f.h) * .2, wob = sin(this.t * 2.3) * .012, y = q[1] + wob, h = q[0] + sin(this.t * 1.7) * .014, D = [sin(h) * Math.cos(y), sin(y), Math.cos(h) * Math.cos(y)], [x, z] = this.local(X, Z), R = o.R, b = h - R.yaw, d = [sin(b) * Math.cos(y), D[1], Math.cos(b) * Math.cos(y)], k = o.lm;
    let t = 6; if (d[0] > .01) t = min(t, (R.w - x) / d[0]); if (d[0] < -.01) t = min(t, -x / d[0]); if (d[2] > .01) t = min(t, -z / d[2]); if (d[2] < -.01) t = min(t, (-R.D - z) / d[2]); if (d[1] < -.01) t = min(t, s / -d[1]); t = max(.3, t); u.uTq.value.set(x, s, z, 5.2 * k); u.uTr.value.set(...d, f.low ? .955 : .925); const e = max(.2, t - .45), l = k * .42 / (1 + t * .22); u.uSg.value.set(1.2 * l, 1.08 * l, .84 * l, .9); u.uSp.value.set(x + d[0] * e, max(.2, s + d[1] * e), .05, z + d[2] * e); /* what comes back off whatever it's on */ o.ray = [X, Z, D];
  }
  /** is it shining in their face? */
  lit2(x, y, z) { const r = this.on?.ray; if (!r) return false; const f = this.walk.foot, a = x - r[0], b = y - (f.low ? .72 : 1.12), c = z - r[1], l = hyp(a, b, c) || 1; return l < 4.5 && (a * r[2][0] + b * r[2][1] + c * r[2][2]) / l > .955; }
  // ================= on the screen =================
  hud() {
    const e = this.el = document.createElement('div'); e.id = 'brk'; e.className = 'off'; e.innerHTML = '<p></p><div class="m"><i></i></div><div class="l"><svg viewBox="-110 -96 220 116"><path class="r" d="M-84,0A84,84 0 0 1 84,0"/><g class="n"></g><circle r="25" cy="0"/><g class="t"><path d="M0,-6V13"/></g><path class="k" d="M0,-4V-74"/></svg></div><div class="a"><button type="button"><kbd></kbd><span></span></button><button type="button"><kbd></kbd><span></span></button><s></s></div>'; this.gap = document.createElement('div'); this.gap.id = 'brkv'; const gl = document.getElementById('gl'); if (gl?.after) gl.after(this.gap); /* behind everything that's written on the screen */ else document.body.append(this.gap); document.body.append(e);
    const q = s => e.querySelector(s); this.p = q('p'); this.mt = q('.m'); this.mi = q('.m i'); this.kn = q('.k'); this.tn = q('.t'); this.pins = q('.n'); this.svg = q('svg'); this.fuse = q('s'); this.bt = [...e.querySelectorAll('button')]; this.bt.forEach((b, i) => { b.addEventListener('pointerdown', v => { v.preventDefault(); v.stopPropagation(); if (v.pointerType === 'touch') this.inp.touch = true; this.press(i, 1); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => this.press(i, 0)); b.addEventListener('click', v => v.stopPropagation()); });
  }
  note(t, ms = 4000) { this.p.textContent = t; this.p.classList.toggle('on', !!t); document.body.classList.toggle('brksay', !!t); this.nt = t ? this.t + ms / 1000 : 0; }
  meter(v, hot) { this.mt.classList.toggle('on', v !== null); if (v === null) return; this.mi.style.width = Math.round(clamp(v, 0, 1) * 100) + '%'; this.mt.classList.toggle('hot', !!hot); }
  /** null, 'lock', 'breath' or 'ask': which buttons there are */
  show(k, L) {
    this.mode = k; this.held = 0; const C = this.el.classList; for (const q of ['lock', 'breath', 'ask']) C.toggle(q, q === k); this.look3(); if (!k) return; const p = this.pad?.(), K = this.inp.touch ? ['', ''] : p?.on ? [p.word('{2}'), p.word('{1}')] : ['E', 'H'], T = k === 'lock' ? ['Hold to push the pin', SAY.stop] : k === 'breath' ? ['Hold your breath'] : L; this.bt.forEach((b, i) => { b.style.display = T[i] ? '' : 'none'; b.querySelector('span').textContent = T[i] || ''; const q = b.querySelector('kbd'); q.textContent = K[i]; q.style.display = K[i] ? '' : 'none'; }); this.fuse.style.setProperty('--k', 1);
    if (k === 'lock') { this.pins.textContent = ''; const l = this.on.lock; for (let i = 0; i < l.n; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', (i - (l.n - 1) / 2) * 13); c.setAttribute('cy', 13); c.setAttribute('r', 4); this.pins.append(c); } if (!this.S.tipPick) { this.S.tipPick = 1; this.note(this.inp.touch ? 'Slide left and right until the pick trembles. Then hold the button until the pin sets.' : p?.on ? 'Move the stick left and right until the pick trembles. Then hold the button until the pin sets.' : 'A and D move the pick. When it trembles, hold E until the pin sets.', 9000); } }
  }
  look3() { document.body.classList.toggle('brk', !!this.mode); document.body.classList.toggle('brkhid', !!this.on?.hid); }
  drawLock(c) { const l = this.on?.lock; if (!l) return; const j = c > .5 && !this.held ? sin(this.t * 58) * (c - .5) * 5 : 0, s = l.shake ? sin(this.t * 70) * l.shake * 14 : 0; this.kn.setAttribute('transform', `rotate(${(l.a * 72 + j + s).toFixed(1)})`); this.tn.setAttribute('transform', `rotate(${(l.i / l.n * 70 + l.p * 24).toFixed(1)})`); [...this.pins.children].forEach((q, i) => q.classList.toggle('on', i < l.i)); this.svg.style.setProperty('--c', c.toFixed(2)); }
  press(i, down) { const o = this.on; if (!o) return; if (this.mode === 'ask') { if (down) this.choose(i); return; } if (this.mode === 'lock' && i) { if (down) this.letGo(); return; } if (!i) this.held = down; }
  /** E and H belong to this for as long as its buttons are up */
  key(e, down) { if (!this.on || !this.mode || this.world.frozen || this.S.mode !== 'ride' || document.body.classList.contains('phoning')) return; const i = { KeyE: 0, Digit1: 0, KeyH: 1, Digit2: 1, KeyC: this.pad?.()?.on ? 1 : undefined /* what B is when you're on foot */ }[e.code]; if (i === undefined && !(['Space', 'KeyF', 'KeyC', 'KeyQ', 'KeyG', 'KeyR'].includes(e.code))) return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (i !== undefined && !e.repeat) this.press(i, down); }
}

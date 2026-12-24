// Side jobs with a car in them, and the ones that need the phone, a taxi, a jump or some fast driving. quests.js hands these steps over to here; the jobs themselves are in cartext.js.
//   car    get into the car that goes with the job (def.car: { k, c, n: what it's called, at, hurt 0 to 1, bent })
//   drive  bring that car to a place and stop. with: { n, look } somebody comes along, say: [...] what they tell you on the way, care: how much of the car has to be left
//   work   at the workshop. do: 'fix' or 'paint'. It goes on the owner's account
//   cab    get there by taxi. with and say as for drive
//   call   ring somebody on your phone. n, why, say, r: [[question, [[answer, what they say to it], ...]], ...], end
//   leap   over things on foot. id: vault, slide or jump, n: how many, at and rad if it has to be somewhere
//   stunt  id: score, air or near, n: how much
import { act } from './acts.js';
import { Actor } from './actors.js';
import { lane } from './auto.js';
import { dent } from './dents.js';
import { SPEC } from './wheels.js';
import { SHOP } from './garage.js';
import { nodes, RAMPS, solidsNear, bars } from './plan.js';
import { SIG, TOTAL, ERR, AT } from './tasks.js';
import './town.js';
import { ECHO } from './trace.js';
import { MECHANIC, ERRANDS, ECHOES } from './cartext.js';

const hyp = Math.hypot, CAR = new Set(['car', 'drive', 'work']);
export const KINDS = new Set(['car', 'drive', 'work', 'cab', 'call', 'leap', 'stunt']);
/** what the man at the workshop has for you, one after another, and what strangers might ask */
MECHANIC.forEach((q, i) => { SIG['g:' + i] = q; }); ERRANDS.forEach((_, i) => TOTAL.push(`W${i}:0`)); ERR.wheels = ERRANDS; ECHOES.forEach((l, i) => { ECHO['W' + i] = l; });
AT.garage = [SHOP.x + Math.sin(SHOP.h * Math.PI / 2) * 8, SHOP.z + Math.cos(SHOP.h * Math.PI / 2) * 8];

const blocked = ([x, z], h, l) => [-l, -l / 2, 0, l / 2, l].some(o => { const X = x + Math.sin(h) * o, Z = z + Math.cos(h) * o; return solidsNear(X, Z).some(s => s.h > .1 && bars(s, 0) && X > s.x0 - .95 && X < s.x1 + .95 && Z > s.z0 - .95 && Z < s.z1 + .95); });

export class CarJobs {
  constructor(Q, flow) {
    this.Q = Q; this.flow = flow; const w = Q.walk, g = this.g = w.garage, x = this.x = w.taxi, F = flow; this.D = w.drive;
    // the workshop, the taxi and the driving all say when something has happened
    if (g) { g.onWork = (k, V) => this.each('work', q => { const s = q.def.steps[q.i]; if (q.V === V && s.do === k) Q.advance(q); }); const open = g.open.bind(g); g.open = () => { if (!Q.S.foot || !this.mech(open)) open(); }; }
    if (x) { const done = x.done.bind(x); x.done = () => { const V = x.V, far = x.dist || 0; done(); if (V && far > 20) this.each('cab', q => { const l = Q.loc(q.def.steps[q.i].at, q); if (hyp(l.x - V.x, l.z - V.z) < (q.def.steps[q.i].rad || 34)) { q.d.cab = V; Q.advance(q); } else Q.ui.pop('That wasn\'t far enough. Get another one'); }); }; }
    if (F) { const hook = (n, f) => { const was = F[n]; F[n] = (...a) => { was?.(...a); f(...a); }; }; hook('onBank', p => this.stunt('score', p)); hook('onAir', d => this.stunt('air', d)); hook('onNear', () => this.stunt('near', 1)); }
  }
  each(k, f) { for (const q of [...this.Q.act]) if (q.def.steps[q.i]?.k === k) f(q); }
  stunt(id, v) {
    this.each('stunt', q => {
      const s = q.def.steps[q.i], k = q.keep; if (s.id !== id) return; if (id === 'near') { k.c = (k.c || 0) + 1; if (k.c >= s.n) this.Q.advance(q); else this.Q.ui.pop(`${k.c} of ${s.n}`); return; }
      if (v >= s.n) this.Q.advance(q); else if (v > (k.best || 0)) { k.best = v; this.Q.ui.pop(id === 'air' ? `${v.toFixed(1)} m. You need ${s.n}` : `${Math.round(v)}. You need ${s.n} in one go`); }
    });
  }

  // ================= the man at the workshop =================
  get id() { const Q = this.Q, a = Q.act.find(q => q.id.startsWith('g:')); if (a) return a.id; const i = MECHANIC.findIndex((_, i) => !Q.sv.done['g:' + i]); return i < 0 ? null : 'g:' + i; }
  mech(open) {
    const Q = this.Q, id = this.id, m = this.g.man; if (!id) return false; const o = { id, n: SHOP.who, zh: SHOP.wz, g: { x: m.x, z: m.z, y: SHOP.y }, h: 1, actor: m }, L = Q.options(o).filter(a => a.f); m.face = Math.atan2(Q.walk.foot.x - m.x, Q.walk.foot.z - m.z);
    const hot = L.find(a => a.hot), say = hot?.hi || (Q.act.some(q => q.id === id) ? 'Is it done?' : 'You want something for a car, or are you looking for work? I\'ve got both.'); L.sort((a, b) => (b.hot || 0) - (a.hot || 0)); const T = L.map(a => /help with anything|anything else I can do/.test(a.t) ? 'Have you got any work for me?' : a.t); Q.ask(o, say, [...T, 'Look at the cars', 'Goodbye'], i => { Q.close(o); if (L[i]) L[i].f(); else if (i === L.length) open(); }); return true;
  }
  /** the mark over his head */
  mark() { const id = this.id, Q = this.Q; if (!id) return null; const a = Q.act.find(q => q.id === id); return a ? a.def.steps[a.i] ? null : 'to' : 'ask'; }

  // ================= the car =================
  /** at the curb, as near as it can be to there */
  curb(x, z, long = 2.3) {
    let b = null, bs = 1e9; const N = nodes.filter(n => n.e.some(e => e.line?.road)).map(n => [hyp(n.x - x, n.z - z), n]).filter(n => n[0] > 24).sort((a, c) => a[0] - c[0]).slice(0, 9);
    for (const [, n] of N) {
      const T = lane(n.x, n.z, x, z); if (T.L < 14) continue; for (let i = T.P.length - 1; i > 8 && T.P.length - i < 45; i -= 2) { // back along the curb until there's nothing in the way of it
        const e = T.P[i], f = T.P[i - 2], h = Math.atan2(e[0] - f[0], e[1] - f[1]), c = hyp(e[0] - x, e[1] - z); if (c >= bs) continue; if (blocked(e, h, long) || this.D.list.some(m => hyp(m.x - e[0], m.z - e[1]) < 3 + long)) continue; bs = c; b = [e[0], e[1], h]; break;
      }
    } return b || [x, z, 0];
  }
  /** what state it should be in by this step */
  spawn(q) {
    const c = q.def.car, L = q.def.steps.slice(0, q.i), Q = this.Q, w = Q.outside(c.at ? Q.loc(c.at, q) : q.g), fixed = L.some(s => s.k === 'work'), paint = L.findLast(s => s.k === 'work' && s.c), late = L.some(s => CAR.has(s.k)) && q.keep.at; const [x, z, h] = late || this.curb(w.x, w.z, SPEC[c.k].l / 2), V = this.D.add(c.k, paint?.c || c.c, x, z, h); V.at = null; V.job = 1; V.lent = 1; V.bill = 1; q.V = V; if (!fixed) this.spoil(V, c); return V;
  }
  spoil(V, c) { if (c.hurt) V.hp = V.q.hp * (1 - c.hurt); for (let i = 0; i < (c.bent || 0); i++) { const a = [2.4, .3, -1.9, 3.1][i % 4]; dent(V, Math.sin(V.h + a), Math.cos(V.h + a), 11 + i * 2); } }
  /** nobody drives off with it once you've handed it back */
  end(q) { this.off(q); const V = q.V; q.V = null; if (!V || V.gone) return; V.job = 0; V.bill = 0; V.mine = 0; if (V !== this.D.V) { V.sold = 1; V.locked = 1; } else (this.back ||= []).push(V); }
  lost(q, why) { const L = q.def.steps, i = L.findIndex(s => s.k === 'car'); if (q.V && !q.V.gone && !q.V.dead) this.end(q); q.V = null; this.Q.fail(q, why, q.i - Math.max(0, i)); }

  // ================= whoever is coming along =================
  /** into the seat beside the driver */
  sit(q, V, who) { const n = V.men?.slice(), p = this.D.man(V, who.look, 1); V.men = n || null; q.pal = { p, V, who }; this.Q.snd.thud?.(.3); if (q.d.a) { q.d.a.off(); q.d.a = null; } }
  out(q) { const P = q.pal; if (!P) return; q.pal = null; const V = P.V; P.p.parent?.remove(P.p); P.p.geometry?.dispose(); if (V.gone) return; let [x, z] = V.side(-1, .8); const a = new Actor(this.Q.scene, { ...P.who.look }, x, z, V.h - Math.PI / 2); act(a.m, 'swing', { T: .3 }); this.Q.snd.thud?.(.3); return a; }
  off(q) { const a = this.out(q); if (a) { q.pal = null; this.Q.walkOff(a); } }

  // ================= the steps =================
  enter(q, s, again) {
    const Q = this.Q, k = q.keep, d = q.d; if (CAR.has(s.k) && q.def.car && (!q.V || q.V.gone || q.V.dead)) this.spawn(q); d.say = 0; d.t = 0; if (s.k === 'leap') k.c ??= 0;
    if (s.with && !q.pal) { const V = s.k === 'drive' ? q.V : null, g = s.from ? Q.outside(Q.loc(s.from, q)) : V ? { x: V.side(-1, 1)[0], z: V.side(-1, 1)[1] } : null; if (g) { d.a = new Actor(Q.scene, { ...s.with.look }, g.x, g.z, 0); } else { const o = Q.outside(q.g), p = Q.standing([o.x, o.z], 5); d.a = new Actor(Q.scene, { ...s.with.look }, p[0], p[1], 0); } }
  }
  clear(q) { const n = q.def.steps[q.i + 1]; if (q.pal && !(n?.with && n.with.n === q.pal.who.n)) this.off(q); }
  /** what they tell you on the way, a line at a time */
  talk(q, s, dt, on) { const d = q.d; if (!s.say || !on || d.say >= s.say.length) return; d.t += dt; if (d.t > (d.say ? 7.5 : 2.5)) { d.t = 0; this.Q.ui.toast(s.with?.n || q.def.t, s.say[d.say++], 6800); } }
  run(q, s, dt, live) {
    const Q = this.Q, D = this.D, d = q.d, me = D.V; if (this.back) this.back = this.back.filter(V => { if (V.gone) return false; if (D.V !== V) { V.sold = 1; V.locked = 1; return false; } return true; });
    if (q.pal && !q.pal.V.gone) D.sit(q.pal.p, q.pal.V, 1);
    if (d.a) { const a = d.a, m = Q.me(), e = hyp(a.x - m.x, a.z - m.z); if (e < 9) a.face = Math.atan2(m.x - a.x, m.z - a.z); if (e < 7 && !a.hi) { a.hi = 1; act(a.m, 'wave'); } a.step(dt); }
    if (CAR.has(s.k)) {
      const V = q.V; if (!V) { this.spawn(q); return; } if (V.dead) { this.lost(q, `${up(q.def.car.n)} is burned out. They\'ve got the insurance to find another one just like it, and you get one more go.`); return; } if (V.gone) { q.V = null; this.spawn(q); return; }
      if (V.bill && me === V && !D.seq) q.keep.at = [V.x, V.z, V.h]; if (!live) return; const on = me === V && !D.seq;
      if (s.k === 'car') { if (on) Q.advance(q); return; } if (s.k === 'work') return;
      if (s.with && on && !q.pal) this.sit(q, V, s.with); this.talk(q, s, dt, on && Math.abs(V.v) > 2); if (s.care && V.hp / V.q.hp < s.care) { this.lost(q, s.bad || 'It\'s in no state to hand over now. Go back for it, and drive it like it\'s somebody\'s.'); return; }
      const l = Q.outside(Q.loc(s.at, q)), c = d.cb; if (on && Math.abs(V.v) < 1.2 && (hyp(l.x - V.x, l.z - V.z) < (s.rad || 16) || c && hyp(c[0] - V.x, c[1] - V.z) < 7)) Q.advance(q); return;
    }
    if (s.k === 'cab') { const x = this.x, on = x?.on && !D.seq; if (s.with && on && !q.pal) this.sit(q, x.V, s.with); if (q.pal && !on && q.pal.V !== x?.V) { const a = this.out(q); if (a) d.a = a; } this.talk(q, s, dt, on && x.dist > 4); if (on && x.t !== undefined && s.say) x.told = 1; return; }
    if (s.k === 'leap') { const L = Q.walk.foot.leap?.n; if (!L) return; const n = L[s.id]; if (d.n === undefined) d.n = n; if (n > d.n) { d.n = n; const l = s.at && Q.loc(s.at, q), m = Q.me(); if (l && hyp(l.x - m.x, l.z - m.z) > s.rad) return; q.keep.c++; if (q.keep.c >= s.n) Q.advance(q); else { Q.ui.pop(`${q.keep.c} of ${s.n}`); Q.save(); } } }
  }
  aim(q, s) {
    const Q = this.Q, V = q.V, D = this.D, g = SHOP; if (CAR.has(s.k)) { if (!V) return null; if (D.V !== V) return { x: V.x, z: V.z, r: 1.6 }; if (s.k === 'work') { const [x, z] = this.g.at, f = hyp(x - V.x, z - V.z) < 9; return f ? { x: g.x, z: g.z, r: 2.2 } : { x, z, r: 2.4 }; } const l = Q.outside(Q.loc(s.at, q)), c = q.d.cb ||= this.curb(l.x, l.z); return { x: c[0], z: c[1], r: 3 }; }
    if (s.k === 'cab') { const a = q.d.a, m = Q.me(); if (a && !this.x?.V && hyp(a.x - m.x, a.z - m.z) > 14) return { x: a.x, z: a.z, r: 1.4 }; return { ...Q.outside(Q.loc(s.at, q)), r: 9, area: 1 }; } if (s.k === 'leap' && s.at) { const l = Q.loc(s.at, q); return { x: l.x, z: l.z, r: Math.min(10, s.rad), area: 1 }; } if (s.k === 'stunt' && s.id === 'air') { const m = Q.me(), r = RAMPS.reduce((b, r) => !b || hyp(r.x - m.x, r.z - m.z) < hyp(b.x - m.x, b.z - m.z) ? r : b, null); return r && { x: r.x, z: r.z, r: 3 }; } return null;
  }
  state(q, s) { const k = q.keep; if (s.k === 'leap' || s.k === 'stunt' && s.id === 'near') return `${k.c || 0} of ${s.n}`; if (s.k === 'stunt') return k.best ? `best so far ${s.id === 'air' ? k.best.toFixed(1) + ' m' : Math.round(k.best)}` : ''; if ((s.k === 'drive' || s.k === 'work') && this.D.V !== q.V) return `get back in ${q.def.car.n}`; if (s.care && q.V) { const h = q.V.hp / q.V.q.hp; return h > .93 ? '' : h > (1 + s.care) / 2 ? 'a few scrapes' : 'careful, it won\'t take much more'; } return ''; }
  /** who your phone can ring for a job */
  calls() { const Q = this.Q; return Q.act.filter(q => q.def.steps[q.i]?.k === 'call').map(q => { const s = q.def.steps[q.i]; return { n: s.n, why: s.why || `About: ${q.def.t.toLowerCase()}`, f: () => { clearTimeout(this.ct); this.ct = setTimeout(() => this.ring(q, s), this.now ? 0 : 1300); } }; }); }
  ring(q, s) {
    const Q = this.Q; if (!Q.act.includes(q) || q.def.steps[q.i] !== s || Q.S.mode !== 'ride' || Q.walk.jobs?.fighting) return; const o = { id: '-', n: s.n, zh: '' }; let i = 0; const next = () => { const r = s.r?.[i++]; if (!r) { const end = () => { Q.close(o); Q.advance(q); }; s.end ? Q.lines(o, s.end, end) : end(); return; } Q.ask(o, r[0], r[1].map(a => a[0]), j => Q.lines(o, [r[1][j][1]], next)); }; Q.lines(o, s.say, next);
  }
}
const up = t => t.replace(/^./, a => a.toUpperCase());

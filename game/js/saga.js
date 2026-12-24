// The parts of a mission that need more than somewhere to stand: getting into something and bringing it somewhere, voices on the way, a new safehouse, and the card at the start of an act.
// Mixed into Jobs (jobs.js). The steps are described at the top of acts1.js.
import { ACTS, FOLK, HILL, LASTACT, MISSIONS, SEVEN, actOf, past } from './chapters.js';
import { SPEC, the } from './wheels.js';
import { under } from './drive.js';
import { heightAt, kerbAt } from './plan.js';
import { Actor } from './actors.js';
import * as F from './family.js';
import { HOMES } from './safe.js';
import { ROOFPAD } from './hub.js';

const hyp = Math.hypot, NEW = ['take', 'ride', 'radio', 'away', 'come', 'home', 'run', 'end'], ROUND = { road: 10, water: 13, air: 9 };
export const isNew = k => NEW.includes(k);
const cap = s => s[0].toUpperCase() + s.slice(1);

export const SAGA = {
  // ================= the thing you drive =================
  /** put it where it should be waiting, or use the one that is already there */
  machine(j, s, i) {
    const D = this.drive, [, k, p, , o = {}] = s, key = k + i; j.cars ||= {}; let V = j.cars[key]; if (V && !V.dead && !V.gone1) return V;
    let [x, z, h] = p; V = D.list.find(m => m.k === k && !m.npc && !m.dead && hyp(m.x - x, m.z - z) < 5 && m !== D.V); if (!V) { V = D.add(k, o.c || '#8d959c', x, z, h); } V.job = 1; V.mine = o.heat ? 0 : 1; if (V.hp < V.q.hp) V.hp = V.q.hp; return j.cars[key] = V;
  },
  /** everything a mission needs is standing there from the start */
  lay(j, from = 0) { j.do.forEach((s, i) => { if (i >= from && s[0] === 'take' && Array.isArray(s[2])) this.machine(j, s, i); }); },
  /** the mission is over: what it used belongs to the street again, or to you */
  unlay(j) { for (const V of Object.values(j.cars || {})) { V.job = 0; if (V !== j.V && V !== this.drive.V && !V.at && !V.gone1) V.job = 0; } if (j.V) j.V.job = 0; this.pax(j, 0); j.rq = null; },
  /** somebody in the back */
  pax(j, name) { if (j.px) { const { V, p, a } = j.px; V.body.remove(p); p.geometry.dispose(); V.px = 0; if (V.men) V.men = V.men.filter(q => q !== p); if (V.men && !V.men.length) V.men = null; j.px = null; } if (!name) return; const V = j.V, i = Math.min(V.q.s.length - 1, V.q.s.length > 2 ? 2 : 1); V.px = i; this.folk = this.folk.filter(a => a.name !== name || (a.off(), 0)); j.px = { V, p: this.drive.man(V, FOLK[name], i), n: name }; },
  /** where your ride is, if you aren't in it */
  mountT(j) { const V = j.V; if (V && !V.dead && !V.gone1 && V.q.med !== 'road') return { x: V.x, z: V.z, name: cap(the(V.k)) }; return this.drive.ride(); },

  // ================= starting a step =================
  begin2(j, s, st, from) {
    const k = s[0], w = this.S.foot ? this.walk.foot : this.rider;
    if (k === 'take') { if (Array.isArray(s[2])) st.V = this.machine(j, s, j.i); else { st.V = j.V && !j.V.gone1 && !j.V.dead ? j.V : null; if (!st.V) { const a = j.at0 || (() => { const b = this.beside(w.x, w.z, 1.6, 6); return [b.x, b.z, 0]; })(); st.V = this.drive.add(s[1], (j.do.find(q => q[0] === 'take' && q[1] === s[1] && q[4]?.c)?.[4].c) || '#8d959c', a[0], a[1], a[2]); st.V.mine = st.V.job = 1; } } st.V.job = 1; j.V = st.V; this.takeT(st); }
    if (k === 'ride') { st.to = this.where(s[1], j.last || from, j.id + j.i); st.T = st.to; j.last = { x: st.to.x ?? st.to.R.cx, z: st.to.z ?? st.to.R.cz }; j.lastT = st.to; if (st.to.R && st.to.R === this.sky) { const p = this.inner.world(this.sky, ...ROOFPAD); st.hub = this.sky; st.T = st.to = { x: p[0], z: p[1], name: st.to.name }; } if (s[3]?.sec) st.left = s[3].sec; }
    if (k === 'away') { st.left = s[2]; st.V = j.V; st.T = null; }
    if (k === 'come') { const [x, z, h] = s[2], V = this.drive.add(s[1], '#5a1f6a', x, z, h), y = under(x, z, 200).h; st.V = V; V.job = 1; st.to = { x, z, h, y }; st.t = 0; V.hold = 1; V.rpm = 1; V.put(x + 46, z + 30, h, y + 34); V.air = 0; this.drive.man(V, { hair: '#17141a', shirt: '#3a4454', cap: '#2a3038' }); st.T = { x, z, name: 'The helicopter' }; }
    if (k === 'radio') { const l = s[1].filter(([n]) => { const c = Object.values(this.crew.all).find(q => q.name === n && !q.guest); return !c || this.crew.has(c.k); }); (j.rq ||= []).push(...l.map(q => [...q])); }
    if (k === 'home') this.safe?.open(s[1]);
    if (k === 'run') { st.V = j.V; st.T = null; }
  },
  takeT(st) { const V = st.V, [x, z] = V.q.med === 'road' ? V.side(1, .7) : [V.x, V.z]; st.T = { x, z, name: cap(the(V.k)), tight: 1 }; },

  // ================= each frame of a step =================
  play2(j, s, st, w, dt) {
    const k = s[0], S = this.S, D = this.drive, C = this.chase;
    if (k === 'take') {
      if (st.V.dead || st.V.gone1) { this.enter(j); return true; } this.takeT(st); if (D.V !== st.V || D.seq) return false; const V = st.V; j.V = V; j.at0 = [V.x, V.z, V.h]; if (s[4]?.pax) this.pax(j, s[4].pax); if (s[4]?.heat && this.law.heat < s[4].heat) this.law.call(s[4].heat); this.next(j); return true;
    }
    if (k === 'ride') {
      const V = j.V, o = s[3] || {}, in1 = D.V === V && !D.seq; if (!V || V.dead || V.gone1) { this.retry(j, o.late && o.sec ? 'It\'s wrecked. Start again from where you got in.' : 'That one\'s finished. There\'s another one where you started.'); return true; } st.T = in1 ? st.to : { x: V.x, z: V.z, name: cap(the(V.k)) };
      if (o.chase && !st.ch && in1 && Math.abs(this.rider.v) > 5) { st.ch = 1; if (!C.on && !this.brawl.on) C.set({ n: o.chase[0], who: o.chase[1], say: o.chase[2], by: 'car', far: 1, done: () => { } }); }
      if (o.sec) { if (in1 || st.go) { st.go = 1; st.left -= dt; } if (st.left < 11 && Math.ceil(st.left) !== st.beep) { st.beep = Math.ceil(st.left); this.snd.tick?.(); } if (st.left <= 0) { this.retry(j, o.late, V); return true; } }
      if (!in1) return false; const T = st.to, r = o.r || ROUND[V.q.med], hub = st.hub, at = hub ? V.y > 15 && V.x > hub.rect[0] && V.x < hub.rect[2] && V.z > hub.rect[1] && V.z < hub.rect[3] && typeof D.spot(V) !== 'string' : hyp(V.x - T.x, V.z - T.z) < r && (V.q.med !== 'water' || !!D.shore(V));
      if (!at || Math.abs(this.rider.v) > (V.q.med === 'water' ? 4 : 3) || V.q.med === 'air' && V.air) return false; if (o.chase && C.on) C.end(); if (o.sec) this.ui.pop(`${Math.ceil(st.left)} seconds left`); this.next(j); if (j.px) j.px.out = 1; return true;
    }
    if (k === 'away') {
      const V = st.V; if (!V || V.gone1) { this.next(j); return true; } st.T = { x: V.x, z: V.z, name: 'Get away from it' }; st.left -= dt; if (Math.ceil(st.left) !== st.beep) { st.beep = Math.ceil(st.left); this.snd.tick?.(); } const d = hyp(w.x - V.x, w.z - V.z), foot = S.foot && !D.seq; if (st.left > 0 && !(foot && d > s[1])) return false;
      if (D.V === V) D.leave(true); V.gone1 = 1; V.dead = 1; for (const [a, b, c] of [[0, .3, 0], [1.6, 1, 2.4], [-1.4, .8, -2.2]]) D.kegs.boom({ x: V.x + a, z: V.z + c, y: V.y + b, R: null, live: 1 }, null); V.root.visible = false; setTimeout(() => D.drop(V), 150); j.V = null; this.next(j); this.S.foot && (j.st.w = 1.6); return true;
    }
    if (k === 'come') {
      const V = st.V, T = st.to; st.t += dt; const u = Math.min(1, st.t / 6.5), e = 1 - (1 - u) ** 2.4, q = 1 - e; V.x = T.x + 46 * q; V.z = T.z + 30 * q; V.y = T.y + .02 + 34 * q * (1 - .35 * u); V.h = T.h + q * 1.2; V.pitch = -.16 * q * u; V.v = 0; V.rpm = 1; V.hold = 1; if (st.t > 5.4) this.drive.wash(V, dt);
      if (st.t < 7.3) return false; if (V.men) { for (const p of V.men) { V.body.remove(p); p.geometry.dispose(); } V.men = null; D.out(V, { hair: '#17141a', shirt: '#3a4454', cap: '#2a3038' }); } V.hold = 0; V.mine = 1; this.ui.toast(s[3], s[4], 6500); j.V = V; this.next(j); return true;
    }
    if (k === 'run') {
      const R = this.runs; if (!R) { this.next(j); return true; } if (st.done) { this.next(j); return true; } st.T = R.on ? R.gateT() : D.V === j.V ? R.startT(s[1]) : j.V && !j.V.gone1 ? { x: j.V.x, z: j.V.z, name: cap(the(j.V.k)) } : null; if (!j.V || j.V.dead || j.V.gone1) { this.retry(j, 'The car\'s wrecked. There\'s another one where you started.'); return true; } if (!R.on && D.V === j.V && !D.seq) R.start(s[1], { V: j.V, story: 1, done: win => { if (win) st.done = 1; else this.ui.toast(s[3] || 'Swallow', 'He beat you. He says he\'ll give you another try, because he\'s enjoying himself.', 6000); } }); return false;
    }
    if (k === 'end') { if (!S.foot || this.fighting || this.world.frozen) return false; this.choice(j); return true; }
    this.next(j); return true;
  },
  /** it went wrong with a clock running, or it is a wreck: back to where you got in */
  retry(j, say, bang) {
    let i = j.i; while (i > 0 && j.do[i][0] !== 'take') i--; const V0 = j.V; j.st = { k: 'wait' }; j.wait = 1; if (this.chase.on) this.chase.end(); if (say) this.ui.toast(j.who?.name || 'The family', say, 6500); if (bang && j.x !== undefined && MISSIONS[j.x].id === 'gas') this.drive.kegs.boom({ x: V0.x, z: V0.z, y: V0.y + .4, R: null, live: 1 }, null);
    this.downed(() => { const D = this.drive; if (D.V) D.leave(true); if (V0 && !V0.gone1) { if (V0.at) { V0.put(...V0.at); } else D.drop(V0); } for (const k in j.cars || {}) if (j.cars[k] === V0) delete j.cars[k]; this.pax(j, 0); j.V = null; j.wait = 0; j.rq = null; j.i = i; this.enter(j); const V = j.st.V; if (V) { const [x, z] = V.q.med === 'water' ? this.drive.shore(V) || V.side(1, 1) : V.side(1, 1.1); this.inner.floor = null; this.walk.foot.place(x, z, V.h, null, under(x, z, V.y + 1.2).h); this.walk.ease?.(.01); } });
  },

  // ================= voices on the way =================
  voices(j, dt) {
    if (j.px?.out && this.S.foot) this.pax(j, 0); const l = j.rq; if (!l?.length || this.S.mode !== 'ride' || this.world.frozen) return; if ((j.rw = (j.rw ?? .9) - dt) > 0) return; const [n, t] = l.shift(), ms = 2300 + t.length * 52, q = Object.values(this.crew.all).find(c => c.name === n); if (q && q.shown) this.crew.say(q, t, ms); else this.ui.toast(n, t, ms); this.snd.msg && !q && this.snd.tick?.(); j.rw = ms / 1000 + .5; if (!l.length) j.rq = null;
  },

  // ================= who a question is put to =================
  /** 'n:Name' in an ask: somebody standing here, or the one you have just beaten */
  face(id) {
    const f = this.walk.foot, w = f; if (!id.includes(':')) { const q = this.crew.all[id]; return this.crew.has(id) ? this.crew.P(q) : { name: q.name, zh: q.zh, x: w.x + Math.sin(w.h) * 1.6, z: w.z + Math.cos(w.h) * 1.6, y: (w.y || 0) + 1.5, R: f.room }; }
    const n = id.slice(2), h = this.brawl.held, a = this.folk.find(p => p.name === n); if (h?.boss?.n === n) return { name: n, zh: h.boss.zh || '', x: h.x, z: h.z, y: h.y + 1.25, R: this.brawl.o?.R || null }; if (a) return { name: n, zh: '', x: a.x, z: a.z, y: a.y + a.top, R: a.R, a }; return { name: n, zh: '', x: w.x + Math.sin(w.h) * 1.6, z: w.z + Math.cos(w.h) * 1.6, y: (w.y || 0) + 1.5, R: f.room };
  },

  // ================= what comes next =================
  /** is the next mission ready to ring? */
  ready() {
    const V = this.fam, M = MISSIONS[V.x || 0]; if (!M || this.runs?.on || this.job('x') || this.due() || this.fighting || this.law.heat) return false; if (M.act === LASTACT) return V.ph === 4; if (V.ph < 1 || V.ph > 2) return false; const [r, n] = M.need; return V.rank > r || V.rank === r && this.done(r) >= n && (!n || !this.list.length);
  },
  past(id) { return past(this.fam, id); },
  /** the end of it: under the lamp, with the ledger, and the light coming */
  choice(j) {
    const V = this.fam; this.cine(null); this.P = null; this.choose({ name: 'The ledger', zh: '帳' }, F.CHOICE.ask, F.CHOICE.opts.map((t, i) => [t, () => { V.end = i; V.ph = 9; V.rank = i ? 5 : 6; V.x = MISSIONS.length; this.list = this.list.filter(q => q !== j); this.clearThings(j); this.unlay(j); this.keepSave(); this.finale(); }]));
  },
  /** the title of an act, across the whole picture */
  actCard(n) {
    const A = ACTS[n], e = document.getElementById('actc'); if (!A || !e) return; clearTimeout(this.actT); e.style.setProperty('--c', A.c); e.querySelector('b').textContent = A.zh; e.querySelector('i').textContent = A.en; e.querySelector('strong').textContent = A.t; e.querySelector('p').textContent = A.l; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); document.body.classList.add('acting'); this.snd.act?.(); this.actT = setTimeout(() => { e.classList.remove('go'); document.body.classList.remove('acting'); }, 6200);
  },
  actStep(dt, live) { const n = actOf(this.fam); if (!live || n === this.act0 || n > LASTACT || !n && !this.job('op') || this.fighting || this.world.frozen || this.brawl.on || this.chase.on || this.S.free) return; if ((this.act1 = (this.act1 || 0) + dt) < (n === 1 || n === LASTACT ? .5 : 2.5)) return; this.act1 = 0; const V = this.fam; this.act0 = n; this.actCard(n); if (n === 1 && !V.g0) { V.g0 = 1; this.walk.wait(() => { this.snd.msg?.(); this.ui.toast('Unknown number', F.GAO0, 9000); }, 9000); this.walk.wait(() => { this.snd.msg?.(); this.ui.toast('Auntie Lan', HOMES.lan.hi, 9000); }, 40000); } },
  /** for the book: every act, and what you did in it */
  acts() { const V = this.fam, now = actOf(V); return ACTS.map((A, i) => ({ ...A, s: i < now ? 2 : i === now ? 1 : 0, l2: MISSIONS.map((m, x) => [m, x]).filter(([m]) => m.act === i).map(([m, x]) => ({ t: m.t, zh: m.zh, s: x < (V.x || 0) ? 2 : this.job('x')?.x === x ? 1 : 0 })), x: i === 0 ? (V.op ? 2 : 1) : i === HILL ? (V.ph > 3 ? 2 : V.ph === 3 ? 1 : 0) : 0 })); },
};

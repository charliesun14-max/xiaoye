// The steps the missions in Seoul and Shanghai need, and what's different about the story when you aren't in Taipei. Goes on top of Jobs (jobs.js), the way saga.js goes into it.
//   ['city', which, line]                          travel. First in a mission: get to the airport bus. Later on: straight away. A dark screen, the line, and then you're there
//   ['push', where, { n, guns, waves }, who, say]  fight your way there. They come from ahead of you, and they don't stop until you arrive or there's nobody left
//   ['clock', seconds, late] … ['clock', 0]        one clock over several steps. Too slow, and it all starts again from the first of them
//   ['quiet', 1] … ['quiet', 0]                    fire a gun or bring the police in between, and it starts again
//   ['follow', kind, [x, z, h], where, what to do, [[x, z] …]] a truck drives from here to there, by way of those corners if there are any. Stay behind it
// Places: in:laundry is the room that belongs to that place (ROOM below), callroom:door, callroom:hall and callroom:room are a floor in an office block, and cold is the cold store.
import { angDiff, clamp, damp } from './core.js';
import { CITY } from './where.js';
import { travel } from './keep.js';
import { heightAt, kerbAt, route } from './plan.js';
import { floorsOf } from './upstairs.js';
import { Interiors } from './interiors.js';
import { Crewed } from './pursue.js';
import { base } from './acts.js';
import { person } from './models.js';
import { AT, MISSIONS, SPOTS, past } from './chapters.js';
import { AMBUSH, BANTER, CREW, DOWN, INTRO, ROAD, TALK, UP, WON } from './crewtext.js';
import { HILLTOP } from './missions.js';
import { settle } from './homes.js';
import * as KR from './seoul.js';
import * as CN from './shanghai.js';

const hyp = Math.hypot, pick = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a), MINE = ['city', 'push', 'clock', 'quiet', 'follow'], AWAY = CITY !== 'taipei';
/** which room belongs to a place, and how far from it we'd still call it the same place */
const ROOM = { laundry: 'cleaner', lathe: 'lathe', fishmkt: 'coldstore', print: 'printshop', pocha: 'drumgrill', lane: 'guhouse', noodle: 'cnnoodle', whouse: 'millfloor' };
const NAMES = { laundry: 'Noh\'s dry cleaner\'s', lathe: 'Master Yang\'s workshop', fishmkt: 'Cold store number seven', print: 'The print shop', pocha: 'The tent bar', lane: 'Mr. Gu\'s house', noodle: 'The noodle shop', whouse: 'The old mill floor' };
/** what those rooms are called, and what you notice when you walk in */
const OWN = {
  laundry: { n: 'Noh\'s dry cleaner\'s', zh: '노씨세탁소', l: 'There\'s a coat at the end of the rail with a ticket from 2019. Somebody still brushes it.' },
  lathe: { n: 'Master Yang\'s workshop', zh: '정밀가공', l: 'The demolition company\'s calendar hangs over the lathe. Every day has been crossed off, neatly, up to today.' },
  fishmkt: { n: 'Cold store number seven', zh: '냉동창고', l: 'The dial says minus eighteen. There are scratches on the inside of the door, low down.' },
  callroom: { n: 'Mirinae Credit', zh: '미래내신용', l: 'The same sheet of paper is taped to every desk. The first line says, "Don\'t let them hang up."' },
  lane: { n: 'Mr. Gu\'s house', zh: '顾家', l: 'Somebody has taped a piece of foam to the low beam. There\'s a dent in it the size of a forehead.' },
  noodle: { n: 'The noodle shop', zh: '阿婆面馆', l: 'The radio\'s playing opera, very quietly. The cook\'s lips are moving along with it.' },
};
/** the one floor in an office block that a mission needs: how high, and what's on it */
const FLOORS = { callroom: ['callout', 6, 'callroom', 'The office block', 'Sixth floor', 'The call room'] };

// ---- who comes with you here, and what they say about the place
{
  const N = CITY.toUpperCase(), S = CITY === 'seoul' ? KR : CITY === 'shanghai' ? CN : null; if (S) for (const [to, k] of [[CREW, 'CREW'], [TALK, 'TALK'], [BANTER, 'BANTER'], [WON, 'WON'], [DOWN, 'DOWN'], [UP, 'UP'], [AMBUSH, 'AMBUSH'], [ROAD, 'ROAD'], [INTRO, 'INTRO']]) Object.assign(to, S[`${k}_${N}`]);
}
export const CRY = { seoul: KR.TAUNT_SEOUL, shanghai: CN.TAUNT_SHANGHAI }[CITY] || null;

/** the first step of the stretch that step i is in, if it's inside a clock or a quiet part */
const stretch = (l, i) => { let a = -1; for (let k = 0; k <= i && k < l.length; k++) if (l[k][0] === 'clock' || l[k][0] === 'quiet') a = l[k][1] ? a < 0 ? k : a : -1; return a; };

const NEW = {
  // ================= starting one =================
  begin3(j, s, st, from) {
    const k = s[0], w = this.S.foot ? this.walk.foot : this.rider;
    if (k === 'city') { st.w = 1.6; if (s[1] === CITY) return this.pass(j); if (!j.i) { const c = SPOTS.airport ? this.where('place:airport') : { ...this.curb(w.x, w.z, 45, 130), name: 'The airport bus' }; st.T = c; } }
    if (k === 'clock') { if (s[1]) { j.clk = { left: s[1], all: s[1], i: j.i, say: s[2] }; j.r0 = [w.x, w.z, w.h || 0]; } else { if (j.clk) this.ui.pop(`${Math.floor(j.clk.left / 60)}:${String(Math.floor(j.clk.left % 60)).padStart(2, '0')} left`); j.clk = null; } return this.pass(j); }
    if (k === 'quiet') { j.hush = s[1] ? { i: j.i } : null; if (s[1]) j.r0 = [w.x, w.z, w.h || 0]; return this.pass(j); }
    if (k === 'push') { st.T = this.where(s[1], j.last || from, j.id + j.i); j.last = st.T.R ? { x: st.T.R.cx, z: st.T.R.cz } : st.T; j.lastT = st.T; st.to = st.T; }
    if (k === 'follow') { const T = this.where(s[3], j.last || from, j.id + j.i); st.to = T; j.lastT = T; j.last = { x: T.x, z: T.z }; st.q = this.lorry(j, s, T); st.T = { x: st.q.x, z: st.q.z, name: 'The blue truck' }; st.near = st.far = 0; this.help('Stay behind the truck. Too close and he\'ll notice you, too far and you\'ll lose him.', 'Stay behind the truck. Too close and he\'ll notice you, too far and you\'ll lose him.'); }
  },
  /** on to the next step without a sound */
  pass(j) { j.i++; if (j.i >= j.do.length) return this.finish(j); this.enter(j); },

  // ================= each frame of one =================
  play3(j, s, st, w, dt) {
    const k = s[0], S = this.S, B = this.brawl;
    if (k === 'city') { if (this.fighting || this.law.heat || this.walk.busy || S.foot && this.walk.foot.room?.lift) return false; const T = st.T; if (T && !(hyp(T.x - w.x, T.z - w.z) < 6 && Math.abs(w.v) < 3)) return false; if (!T && (st.w -= dt) > 0) return false; this.depart(j, s); return true; }
    if (k === 'push') {
      const o = s[2], T = st.to, mine = B.o?.j === j, d = hyp(T.x - w.x, T.z - w.z) + (this.level(T, w) ? 0 : 99), here = S.foot && (!this.walk.foot.room || this.walk.foot.room.street);
      if (st.sc) { if (B.o?.j === j) return false; this.next(j); return true; } if (here && d < 5 && (st.gone || mine)) { if (mine) { st.sc = 1; B.scatter(); B.o.done = () => { if (j.st === st) this.next(j); }; return false; } this.next(j); return true; } if (mine) { for (const q of [B.o, B.src]) { q.x = w.x; q.z = w.z; } return false; }
      if (st.gone || B.on || this.chase.on || !here || B.o && !B.o.j && B.up.length) return false; B.set({ ...o, now: 1, far: 1, to: T, j, x: w.x, z: w.z, who: s[3], say: s[4], done: () => { st.gone = 1; } }); return true;
    }
    if (k === 'follow') {
      const q = st.q, V = j.V, D = this.drive; if (!V || V.dead || V.gone1) { this.again(j, this.from(j), 'The van\'s finished. Start again from the ferry.'); return true; } const d = hyp(q.x - w.x, q.z - w.z), in1 = D.V === V && !D.seq;
      st.T = in1 ? { x: q.x, z: q.z, name: 'The blue truck' } : { x: V.x, z: V.z, name: 'The van' }; if (!q.go) { if (in1 && d < 70) { q.go = 1; st.near = -4; } return false; }
      if (q.end) { if (d > 80) return false; this.next(j); return true; }
      st.near = d < 12 && in1 ? st.near + dt : Math.max(Math.min(st.near, 0), st.near - dt); st.far = d > 78 ? st.far + dt : Math.max(0, st.far - dt * 2); if (st.near > 1 && !st.n1) { st.n1 = 1; this.ui.pop('Too close. Fall back'); this.snd.tick?.(); } if (st.near <= 0) st.n1 = 0; if (st.far > 1.5 && !st.f1) { st.f1 = 1; this.ui.pop('You\'re losing him'); this.snd.tick?.(); } if (!st.far) st.f1 = 0;
      if (st.near > 4.5) { this.again(j, this.from(j), 'He\'s pulled over, and he\'s looking at us in his mirror. That\'s it for tonight. We\'ll try the next one.'); return true; } if (st.far > 9) { this.again(j, this.from(j), 'He\'s gone. I didn\'t see which way he turned. We\'ll have to wait for the next one.'); return true; } return false;
    }
    return false;
  },
  /** where to go back to when it goes wrong */
  from(j) { const a = stretch(j.do, j.i); return a < 0 ? j.i : a; },
  /** the clock and the quiet, whatever step you're on */
  watchful(j, dt) {
    const c = j.clk; if (c && !j.wait) { c.left -= dt; if (c.left < 61 && !c.b) { c.b = 1; this.ui.pop('One minute'); this.snd.tick?.(); } if (c.left < 11 && Math.ceil(c.left) !== c.t) { c.t = Math.ceil(c.left); this.snd.tick?.(); } if (c.left <= 0) { this.again(j, c.i, c.say); return true; } }
    if (j.hush && !j.wait && (this.loud || this.law.heat)) { const l = this.loud; this.loud = 0; this.again(j, j.hush.i, l ? 'You fired a gun on the river at one in the morning. He\'s gone, and so\'s everybody else. We start again.' : 'There\'s a police car behind you, and the truck\'s seen it too. We start again.'); return true; } this.loud = 0; return false;
  },
  /** it went wrong: a dark screen, and back to step i, with everything where it was */
  again(j, i, say) {
    if (j.wait) return; j.wait = 1; j.st = { k: 'wait' }; j.rq = null; this.brawl.end(); if (this.chase.on) this.chase.end(); const c = this.crew.on.find(q => q.shown); if (say) c ? this.crew.say(c, say, 6500) : this.ui.toast('', say, 6500);
    this.dark('', () => { const D = this.drive; if (D.V) D.leave(true); this.pax(j, 0); for (const k in j.cars || {}) { const V = j.cars[k]; if (V && !V.gone1 && D.list.includes(V)) D.drop(V); delete j.cars[k]; } j.V = null; j.clk = j.hush = null; this.lorryOff(j); this.law.clear(); this.loud = 0; const p = j.r0; if (p) { const b = this.beside(p[0], p[1], .4, .2); this.inner.floor = null; this.walk.foot.place(b.x, b.z, p[2], null); this.walk.ease?.(.01); } j.wait = 0; j.i = i; this.enter(j); });
  },

  // ================= the truck =================
  lorry(j, s, T) {
    this.lorryOff(j); const [, , [x0, z0, h]] = s, sn = Math.sin(h), cs = Math.cos(h), x = x0 + sn * 26, z = z0 + cs * 26, C = new Crewed(this.scene, 'van', '#2c4f86', [{ hair: '#1a1718', shirt: '#4a5058', sleeve: 1, cap: '#2a2e34' }], this.mats); C.V.root.scale.setScalar(1.32);
    const P = (s[5] || route(x, z, T.x, T.z).pts).map(p => [p[0], p[1]]), dx = T.x - (P.at(-1)?.[0] ?? x), dz = T.z - (P.at(-1)?.[1] ?? z), L = hyp(dx, dz); if (L > 16) P.push([T.x - dx / L * 14, T.z - dz / L * 14]); const q = j.truck = { C, x, z, yaw: h, v: 0, y: undefined, P, i: 0, go: 0, end: P.length ? 0 : 1, hold: 0 }; this.haul(q, 0); return q;
  },
  haul(q, dt) {
    let e = 0; if (q.go && !q.end) {
      const p = q.P[q.i], d = hyp(p[0] - q.x, p[1] - q.z), last = q.i === q.P.length - 1, n = q.P[q.i + 1], turn = n ? Math.abs(angDiff(Math.atan2(p[0] - q.x, p[1] - q.z), Math.atan2(n[0] - p[0], n[1] - p[1]))) : 0; if (d < (last ? 1.6 : 5)) { if (last) q.end = 1; else { q.i++; q.lit = 0; } }
      if (!last && !q.lit && d < 24) { q.lit = 1; q.hold = Math.random() < .45 ? rnd(1.6, 3.4) : 0; } e = angDiff(q.yaw, Math.atan2(p[0] - q.x, p[1] - q.z)); let v = Math.min(11.5, 3 + d * (last ? .35 : turn > .5 ? .32 : 1)); if (q.hold > 0 && d < 12) { v = 0; if (q.v < .4) q.hold -= dt; } if (Math.abs(e) > .6) v = Math.min(v, 4.5);
      q.v = damp(q.v, v, v < q.v ? 1.7 : .7, dt); q.yaw += clamp(e, -1, 1) * Math.min(1, dt * 2.4) * Math.min(1, q.v / 3);
    } else q.v = damp(q.v, 0, 2, dt);
    q.x += Math.sin(q.yaw) * q.v * dt; q.z += Math.cos(q.yaw) * q.v * dt; const s = Math.sin(q.yaw), c = Math.cos(q.yaw), H = o => Math.max(0, heightAt(q.x + s * o, q.z + c * o)) + kerbAt(q.x + s * o, q.z + c * o), a = H(1.5), b = H(-1.5); q.y = q.y === undefined ? (a + b) / 2 : damp(q.y, (a + b) / 2, 14, dt); q.slope = damp(q.slope || 0, Math.atan2(a - b, 3), 12, dt); q.C.pose(q, dt, e);
  },
  lorryOff(j) { if (j.truck) { j.truck.C.off(); j.truck = null; } },

  // ================= rooms that belong to the story =================
  /** the room near a place, turned into the one the mission needs if nobody has put it there already */
  parlor(k) {
    const P = SPOTS[k], want = ROOM[k]; if (!P || !want) return null; const M = this.made ||= {}; if (M[k]) return { ...M[k] }; let b = null, bs = 1e9;
    for (const R of this.inner.list) { if (R.up || R.street || R.b?.hub || R.mem || R.safe || !R.b && R.key !== want) continue; const d = hyp(R.cx - P[0], R.cz - P[1]), ok = R.key === want; if (!ok && (['lobby', 'stair', 'lan', 'tower', 'mall', 'mrt'].includes(R.key) || R.story || R.w < 3.6 || R.D < 3.6 || R.w * R.D > 150)) continue; const s = d - (ok ? 60 : 0) + Math.abs(R.w * R.D - 34) * .12; if (s < bs) { bs = s; b = R; } }
    if (!b) return null; if (b.key !== want) { if (b.built) this.inner.drop(b); b.key = want; b.v = 0; } b.story = k; if (OWN[k]) b.home = OWN[k]; M[k] = { R: b, name: NAMES[k] }; return { ...M[k] };
  },
  /** one floor of an office block */
  storey(k, part) {
    const [spot, n, key, a, b, c] = FLOORS[k], P = SPOTS[spot], M = this.made ||= {}; let F = M[k]; if (!P) return null;
    if (!F) { let B0 = null, bd = 1e9; for (const B of this.city.blds) { if (!B.n || !(B.stair || B.rooms?.some(q => q.key === 'lobby'))) continue; const d = hyp((B.x0 + B.x1) / 2 - P[0], (B.z0 + B.z1) / 2 - P[1]) + Math.abs(Math.min(0, B.n + (B.tw?.n || 0) + 1 - n)) * 22; if (d < bd) { bd = d; B0 = B; } } if (!B0) return null; const l = floorsOf(B0, Interiors.rec).filter(f => !f.roof && f.rooms.length > 1), fl = l.find(f => f.no === n + 'F') || l.at(-1), R = fl.rooms.filter(q => q !== fl.hall && !q.safe).sort((p, q) => q.w * q.D - p.w * p.D)[0], i = fl.rooms.indexOf(R); for (const q of fl.rooms) if (q !== R && !q.empty) { q.empty = 1; if (q.built) this.inner.drop(q); } if (R.key !== key) { if (R.built) this.inner.drop(R); R.key = key; R.v = 0; if (fl.hall.labels?.[i - 1]) fl.hall.labels[i - 1].t = '미래내신용|#1a2430|#dfe6ea'; if (fl.hall.built) this.inner.drop(fl.hall); } if (OWN[k]) R.home = OWN[k]; F = M[k] = { fl, R }; }
    return part === 'door' ? { ...this.lx(F.fl.hall), name: a } : { R: part === 'hall' ? F.fl.hall : F.R, Fl: F.fl, name: part === 'hall' ? b : c };
  },

  // ================= from one city to another =================
  /** a dark screen with a line on it. then() runs while it's dark */
  dark(line, then, ms = line ? 3600 : 1500) {
    const S = this.S, e = document.getElementById('black'); let p = e.querySelector('p'); if (!p) { p = document.createElement('p'); p.style.cssText = 'position:absolute;left:8%;right:8%;top:46%;margin:0 auto;max-width:30em;text-align:center;color:#d8d2c6;font:400 clamp(16px,2.4vw,21px)/1.6 Georgia,"Noto Serif TC",serif;letter-spacing:.02em'; e.append(p); } p.textContent = line; this.world.frozen = true; this.inp?.touchReset?.(); e.classList.add('on');
    this.walk.wait(() => { const stay = then(); if (stay) return; if (S.mode === 'ride') this.world.frozen = false; e.classList.remove('on'); this.walk.wait(() => { p.textContent = ''; }, 900); }, ms);
  },
  depart(j, s) {
    j.wait = 1; const V = this.fam, D = this.drive; if (D.V) D.leave(true); if (this.brawl.o) this.brawl.end();
    this.dark('', () => { const M = MISSIONS[j.x]; j.i++; if (j.i >= j.do.length) { this.finish(j); V.trip = { l: s[2], a: typeof M.after === 'function' ? M.after(V) : M.after }; } else V.trip = { l: s[2] }; this.goTo(s[1]); return 1; }, 1300);
  },
  /** save, and be somewhere else. The page starts again there */
  goTo(city) { const V = this.fam; V.city = city; V.home = null; this.unfolk(); this.keepSave(); this.away = 1; travel(city, 'story'); },
  /** you've just got here */
  landed() {
    const V = this.fam, t = V.trip; if (!t || V.city !== CITY) { V.trip = null; return; } V.trip = null; this.xt = .2; this.told0 = V.xi > 0 ? 1 : 0; if (!this.told0) this.xt = 12; const p = SPOTS.arrive; if (AWAY && p) { const b = this.beside(p[0], p[1], .6, .4), f = this.walk.foot, r = this.rider; this.inner.floor = null; this.S.foot = true; f.on = true; f.place(b.x, b.z, 0, null); f.m.visible = true; const c = this.beside(p[0], p[1], .7, 2.6); Object.assign(r, { x: c.x, z: c.z, v: 0 }); r.y = heightAt(c.x, c.z) + kerbAt(c.x, c.z); r.pose?.(0); this.inner.step(f.x, f.y, f.z, 0); this.walk.ease?.(.01); }
    this.dark(t.l || '', () => { }, 3800); if (t.a) this.walk.wait(() => { this.snd.msg?.(); this.ui.toast(t.a[0], t.a[1], 8000); }, 9500); this.keepSave();
  },

  // ================= the woman who came over for this =================
  /** Noh Mi-kyung, on the mountain. She was hired first, and she wants to see the man who said yes */
  nohComes(again) { const V = this.fam; if (V.nohw && !again || V.stay || !past(V, 'bridge')) return; V.nohw = 1; const q = KR.CREW_SEOUL.noh, H = HILLTOP.noh; this.bring({ ...q, k: 'noh', talk: [], chat: [], won: ['That isn\'t all of them. Stay down.'], down: KR.DOWN_SEOUL.noh, up: KR.UP_SEOUL.noh }); if (!again) this.walk.wait(() => this.ui.toast(...H.road, 7500), 21500); },
  /** he's down, and she's sitting against a tree */
  nohGoes(then) {
    const q = this.crew.all.noh, H = HILLTOP.noh, V = this.fam; if (!q || !this.crew.has('noh') || !q.shown || V.nohe) return then(); V.nohe = 1; q.act = 'down'; q.t = 1e9; q.hp = 0;
    this.walk.wait(() => { const P = this.crew.P(q); this.speak(H.end, () => { this.look(P); this.choose(P, H.ask[0], H.ask[1].map(([t, k, v]) => [t, () => { (V.ch ||= {})[k] = v; const m = person(q.look); m.position.set(q.x, q.y, q.z); m.rotation.y = q.yaw; this.scene.add(m); base(m, 'slump'); q.shown = false; q.m.visible = false; this.bye('noh'); this.keepSave(); this.walk.wait(then, 1800); }])); }); }, 1600);
  },
};

/** what Jobs already does, with these on top of it */
export function onTop(J) {
  Object.assign(J.prototype, NEW); const P = J.prototype, was = n => P[n], put = (n, f) => { const o = was(n); P[n] = function (...a) { return f.call(this, o.bind(this), ...a); }; };
  put('enter', function (go, j) { const s = j.do[j.i]; if (!MINE.includes(s[0])) return go(j); const w = this.S.foot ? this.walk.foot : this.rider, from = j.at || (j.at = { x: w.x, z: w.z }); j.st = { k: s[0] }; this.clearThings(j); const st = j.st; this.begin3(j, s, st, from); if (j.st === st) this.keepSave(); });
  put('play', function (go, j, s, st, w, dt) { if (j.wait) return false; if (this.watchful(j, dt)) return true; return MINE.includes(s[0]) ? this.play3(j, s, st, w, dt) : go(j, s, st, w, dt); });
  put('where', function (go, w, from, seed) { const [t, k] = w.split(':'); if (t === 'in') return this.parlor(k) || go('place:' + k, from, seed); if (t === 'cold') return this.parlor('fishmkt'); if (FLOORS[t]) return this.storey(t, k); return go(w, from, seed); });
  put('unlay', function (go, j) { this.lorryOff(j); go(j); });
  /** a saved game never starts again halfway through a clock */
  put('keepSave', function (go) { const X = this.job('x'); go(); if (!X) return; let i = this.fam.xi; const a = stretch(X.do, i); if (a >= 0) { i = Math.max(0, a - 1); while (i > 0 && !this.safeAt(X.do[i])) i--; this.fam.xi = i; this.save(); } });
  /** abroad it's only the people who came with you, and the ones you've met there */
  put('mates', function (go) { const V = this.fam, X = this.job('x'); if (!AWAY || V.free) return go(); if (V.ph < 1 || V.ph > 4) return []; const on = (id, i) => past(V, id) || X?.x === AT[id] && X.i >= i; return CITY === 'seoul' ? ['swallow', ...(on('laundry', 99) ? ['noh'] : [])] : ['hai', ...(on('ferry', 2) ? ['luo'] : [])]; });
  /** nobody here is carrying a gun, and nobody here belongs to the family */
  put('ambush', function (go, w) {
    if (this.list.some(j => j.hush || j.clk)) { this.at0 = 8; return; } if (!AWAY) return go(w); const S = this.S, f = this.walk.foot, k = this.rank; this.at0 = 12; if (!S.foot || f.room && !f.room.street || f.on2 || this.list.some(j => j.id === this.track && !['go', 'round', 'see', 'back'].includes(j.do[j.i]?.[0])) || this.quests?.busy?.()) return;
    const q = this.crew.on.find(p => !p.guest && p.shown && AMBUSH[p.k]); if (q) this.crew.say(q, pick(AMBUSH[q.k])); const n = 3 + (k > 3 ? 1 : 0), pay = 120 + k * 40; this.brawl.set({ x: w.x, z: w.z, n, guns: 0, knives: 1, who: CITY === 'seoul' ? 'A collector' : 'Tao\'s man', say: 0, now: 1, far: 1, done: () => { S.money += pay; this.snd.cash(); this.ui.pop('+' + this.money(pay)); } }); this.at0 = [420, 240, 130][this.opt?.fights ?? 2] * rnd(.8, 1.3);
  });
  /** Gao, the votes and the captains are all in Taipei */
  put('due', function (go) { return AWAY ? null : go(); });
  put('main', function (go) { if (!AWAY || this.fam.free) return go(); const V = this.fam; if (this.job('x') || V.ph < 1 || V.ph > 2) return null; const c = CITY === 'seoul' ? '#6fb7ff' : '#ffb36b', id = CITY === 'seoul' ? 'sewoon' : 'lane'; return { c, zh: CITY === 'seoul' ? '서울' : '上海', dish: 'Wait for the phone to ring', step: CITY === 'seoul' ? 'Seoul' : 'Shanghai', T: this.safe?.has(id) ? this.safe.goal(id) : null, note: '' }; });
  put('cast3', function (go, l, T) { const f = this.walk.foot, R = f.room && !f.room.street ? f.room : null, mine = new Set(this.crew.on.map(q => q.name)); for (const [n] of l) { const a = this.folk.find(q => q.name === n); if (a && ((a.R || null) !== R || hyp(a.x - f.x, a.z - f.z) > 11)) { a.off(); this.folk.splice(this.folk.indexOf(a), 1); } } go(l.filter(([n]) => !mine.has(n)), T); const X = this.cur, how = X?.do[X.i]?.[4]?.pose; if (how) for (const n in how) { const a = this.folk.find(q => q.name === n); if (a) { base(a.m, how[n]); a.sat = 1; a.top = .85; } } });
  put('face', function (go, id) { if (id.startsWith('n:')) { const n = id.slice(2); if (this.brawl.held?.boss?.n !== n && !this.crew.on.some(q => q.name === n && q.shown)) this.cast3([[n, '']]); const q = this.crew.on.find(c => c.name === n && c.shown); if (q) return this.crew.P(q); } return go(id); });
  put('night', function (go, dt, w, live) {
    if (this.away) return; if (this.fam.trip && live) { this.landed(); return; } go(dt, w, live); for (const j of this.list) if (j.truck) { if (dt > 0 && live) this.haul(j.truck, dt); if (j.truck.end && j.st.q !== j.truck && hyp(j.truck.x - w.x, j.truck.z - w.z) > 95) this.lorryOff(j); }
    // somebody who was standing there a moment ago, and is coming with you now
    for (const a of [...this.folk]) { const q = this.crew.on.find(c => c.name === a.name); if (!q) continue; if (this.S.foot && this.world.frozen) continue; if (this.S.foot || !q.shown) { q.put(a.x, a.z, a.R || null, a.y); q.yaw = a.yaw ?? 0; } a.off(); this.folk.splice(this.folk.indexOf(a), 1); }
  });
  put('reset', function (go) { this.away = 0; settle(this.city, SPOTS, CITY); if (AWAY) for (const k in OWN) FLOORS[k] ? this.storey(k) : this.parlor(k); this.brawl.cry = CRY; this.brawl.onShot = this.chase.onShot = () => { this.loud = 1; }; go(); });
  /** which mission this is a clock for, on the card in the corner */
  put('card', function (go, left) { const c = go(left), j = this.cur; if (!c || !j) return c; const s = j.do[j.i], st = j.st, k = s?.[0], q = j.clk; let n = null; if (k === 'city') n = st.T ? 'Catch the airport bus' : 'Time to go'; if (k === 'push') n = this.brawl.on && this.brawl.up.length ? 'Keep moving. Shoot while you run' : 'Keep moving'; if (k === 'follow') { const d = st.q ? hyp(st.q.x - (this.S.foot ? this.walk.foot : this.rider).x, st.q.z - (this.S.foot ? this.walk.foot : this.rider).z) : 0; n = this.S.foot ? 'Get in the van' : d < 15 ? 'Too close' : d > 68 ? 'Too far back' : s[4]; } if (n) c.note = n; if (q) c.note = `${Math.floor(q.left / 60)}:${String(Math.floor(q.left % 60)).padStart(2, '0')}. ${c.note || ''}`.trim(); if (AWAY && j.x !== undefined) c.step = CITY === 'seoul' ? 'Seoul' : 'Shanghai'; return c; });
}

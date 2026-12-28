// Going out with one of the butlers a step ahead of you: up to the bridge, down to the private room in the casino, or to the front row at the theater, and home again. These are more methods of Pent (pent.js), which has the people, the walking and the talking.
import { act, base } from './acts.js';
import { Actor } from './actors.js';
import { CITY, CITIES } from './where.js';
import { at } from './shipplan.js';
import { money } from './ui.js';
import { CLOTHES } from './galatext.js';
import * as T from './penttext.js';

const PI = Math.PI, HALF = PI / 2, { sin, random, hypot: hyp, min } = Math, pick = a => a[random() * a.length | 0];
/** what the house gives you to start with, once for every time you take the suite */
const GIFT = 50000, TIP = 20000;
/** from your door to the lift, and back: [room, X, s, what's said there] */
const DOWN = [['lf', 10.6, 168.2], ['lf', 11.3, 163.7], ['lf', 10.6, 161.8], ['lf', 6, 160.3], ['lf', 1.35, 160.1]];
export const HOME = [['lf', 0, 160], ['lf', 6, 160.3, 'out'], ['lf', 10.6, 161.8], ['lf', 11.3, 163.7], ['lf', 10.55, 168.5]];
/** where each one is: who takes you, the lift lobby, what the lift shows, and the way from there */
const WAY = {
  bridge: { k: 'h', lob: 'l11', no: '11', l: [['l11', -6, 160.3], ['l11', -11.2, 162.4], ['l11', -11.9, 163.4], ['l11', -11.95, 169], ['c11', -11.95, 184, 'mid'], ['c11', -11.95, 196.3]], in: [['br', -11.9, 198.7], ['br', -10.9, 199.2], ['br', -7.3, 199], ['br', -5.6, 198.65], ['br', -4.1, 198.65], ['br', -3, 199.3], ['br', -1.9, 199.9]] },
  spa: { k: 'h', lob: 'l2f', no: '2', l: [['l2f', 0, 159.6], ['l2f', -5.6, 161.2], ['l2f', -9.6, 163.6, 'way'], ['l2f', -10.3, 168.2], ['spa', -10.3, 171.6], ['spa', -11.0, 174.2]], in: [['spa', -11.6, 177.2], ['spa', -12.6, 180.55]] },
  salon: { k: 'c', lob: 'l2f', no: '2', l: [['l2f', 0, 159.2], ['h2f', 0, 157], ['h2f', 0, 149.5, 'hall'], ['h2f', 0, 141.5], ['cas', 0, 139], ['cas', -4, 136.4, 'rope'], ['cas', -6.9, 134.4], ['cas', -8, 134.1]], in: [['cas', -10.9, 134.1]] },
  cabana: { k: 'c', lob: 'l12f', no: '12', l: [['l12f', 0, 160], ['l12f', -5.6, 160.6], ['l12f', -7.7, 163.7], ['sky', -10.3, 164], ['sky', -14.6, 163.9, 'look'], ['sky', -14.9, 161.2]], in: [['sky', -17.95, 161.35]] },
  ashore: { k: 'c', lob: 'l2f', no: '2', l: [['l2f', 0, 159.1], ['h2f', 0, 157], ['h2f', 0, 149.5], ['h2f', 0, 141.5], ['cas', 0, 138, 'cas'], ['cas', 3.2, 134.4], ['cas', 4.7, 128.5], ['cas', 4.85, 120.5], ['cas', 4.85, 111.4], ['l2a', 4.85, 108.7], ['l2a', 9.5, 106], ['l2a', 9.5, 102.3], ['l2a', 4.85, 99.6], ['at2', 4.85, 97.7, 'girl'], ['at2', 4.85, 95], ['at2', 6.2, 92.95], ['at2', 8.6, 90.5], ['at2', 9.2, 83.4], ['at2', 12.1, 82.95], ['at2', 14.5, 83.7], ['at2', 19, 84.4], ['gang', 20.4, 84.5, 'gang'], ['gang', 24.5, 84.5], ['term', 29.7, 84.5], ['term', 31.9, 83.7], ['term', 33.4, 80], ['term', 33.8, 72.5], ['term', 38, 69.2, 'car'], ['term', 45, 70]] },
  gala: { k: 'c', lob: 'l3f', no: '3', lob2: 'l2f', l: [['l3f', 3.6, 160.2], ['l3f', 4.85, 158.9], ['str', 4.85, 155.5, 'street'], ['str', 4.2, 148], ['str', 4.2, 100], ['str', 4.0, 92], ['str', 3.1, 89.8]], in: [['str', 4.2, 89.5], ['str', 5, 88.4], ['str', 5, 87.6], ['at2', 5, 76.4], ['at2', 5.5, 75.1], ['at2', 3.3, 74.8], ['at2', -3.7, 74.9], ['at2', -4.5, 75.5]],
    ret: [['at2', -3.6, 74.9], ['at2', 3.2, 74.8], ['at2', 5.4, 74.9], ['at2', 6.9, 75.8], ['at2', 7.9, 80], ['at2', 7.9, 90], ['at2', 6.2, 92.95], ['at2', 4.85, 95], ['at2', 4.85, 97.7], ['l2a', 4.85, 99.6], ['l2a', 9.5, 102.3], ['l2a', 9.5, 106], ['l2a', 4.85, 108.7], ['cas', 4.85, 111.4], ['cas', 4.85, 120.5], ['cas', 4.7, 128.5], ['cas', 3.2, 134.4], ['cas', 0, 138], ['h2f', 0, 141.5], ['h2f', 0, 149.5], ['h2f', 0, 157], ['l2f', 0, 159.1]] },
  show: { k: 'c', lob: 'l3f', no: '3', l: [['l3f', 3.5, 161], ['l3f', 4.9, 162.2], ['l3f', 4.9, 169], ['th', 4.9, 171], ['th', 2.9, 172.2], ['th', 1.5, 172.4]], in: [['th', -1.5, 172]] },
};

export const TRIPS = {
  /** the rooms on the way. Called once, when the ship is there */
  streets(F) { Object.assign(this.P, { l11: F('s_lobby', 11, 164), c11: this.ship.rooms.find(R => R.key === 's_hall' && R.deck === 11 && -306 - R.rect[1] > 190 && R.rect[0] < -400), br: this.ship.bridge, l3f: F('s_lobby', 3, 164), th: F('s_theater', 3, 184), l12f: F('s_lobby', 12, 164), sky: this.ship.rooms.find(R => R.key === 's_sky' && R.sd < 0), spa: F('s_spa', 2, 179), str: this.ship.street }); for (const k of ['l11', 'c11', 'br', 'l3f', 'th', 'l12f', 'sky', 'spa', 'str']) if (this.P[k] && !this.all.includes(this.P[k])) this.all.push(this.P[k]); },
  /** where to? */
  outs(a) {
    const O = T.OUT, V = this.ship.voyage, c = this.A.c, h = this.A.h, go = o => { const q = WAY[o].k === 'c' ? c : h; if (o === 'bridge' && V.at !== 'sea' && V.at !== 'out') return this.say(h || a, O.bridge.port); if (!q || q !== a && q.job && q.job !== 'greet') return this.say(a, O.busy); if (q !== a) { act(a.m, 'yes'); this.say(a, O.other[o] || O.other[a.k]); } const run = () => this.job(q, this.trip(q, o, q !== a), 'out'); if (o === 'gala') return this.black(a, run); run(); };
    this.ask(a, O.ask, [...Object.keys(O.list).filter(o => o !== 'ashore' || V.at === 'dock').map(o => [O.list[o], () => go(o)]), ['Never mind', null]]);
  },
  /** before the gala: is it time yet, and what have you got on? */
  black(a, go) {
    const O = T.OUT.gala, g = this.ship.gala1, S = this.S, dress = () => { if (g.black) { this.say(this.A.c || a, O.on); return go(); } this.ask(a, O.wear, [...CLOTHES.map(([n, o], i) => [n, () => { this.ship.dark(1300, () => g.wear(o)); this.walk.wait(() => this.say(this.A.c || a, O.put[i]), 1500); this.walk.wait(go, 2600); }]), [O.bare, () => { this.say(this.A.c || a, O.bareA); go(); }]]); };
    if (g.time) return dress(); if (!S.free) return this.say(a, O.early); this.ask(a, O.rest, [[O.nap, () => { this.ship.dark(3200, () => { this.env.hour = 19.05; }); this.walk.fx('calm'); this.walk.did('sleep'); this.walk.wait(() => this.say(this.A.c || a, O.up), 3400); this.walk.wait(dress, 6000); }], [O.later, null]]);
  },
  /** a card from the captain, once an evening */
  *invite(a) { const g = this.ship.gala1; g.sv.inv = 1; if (!(yield* this.toYou(a, 1.5))) return; a.eyes = 1; act(a.m, 'give', { prop: null }); this.say(a, T.OUT.gala.card); let go = 0; const o = this.offer(a, 'Go to the captain\'s gala', () => { go = 1; }); while (!o.next().done) yield; if (go) { a.job = null; this.black(a, () => this.job(a, this.trip(a, 'gala'), 'out')); } },
  /** like to(), but they wait for you on the way */
  *with(a, n, sp) {
    const f = this.foot, d = () => hyp(f.x - a.x, f.z - a.z) + Math.abs(f.y - a.y) * 1.5; let said = 0; for (;;) {
      const p = this.path(a, n); a.face = null; a.eyes = 0; if (p.length < 2) break; a.go(p, sp); let far = 0; while (a.path) { if (d() > 7.5) { far = 1; break; } yield; } if (!far) break;
      a.path = null; a.eyes = 1; let lag = 0; while (d() > 5 && lag < 5) { lag += this.dt; yield; } if (d() > 5) { if (++said > 6 || !(yield* this.toYou(a, 1.9))) return false; this.say(a, pick(T.ESC.lag)); yield* this.wait(1.2); }
    } a.at = n; return true;
  },
  /** the lift: you first, then them, and they press the button */
  *ride(a, from, to, no, line) {
    const f = this.foot, e = this.esc, L = this.walk.lifts; e.st = 'lift'; a.eyes = 1; this.say(a, T.ESC.lift); act(a.m, 'point'); let t = 0; while (!f.room?.lift) { t += this.dt; if (t > 60 || !this.all.includes(f.room)) { e.lost = 1; return; } yield; } const c = f.room.car; if (c.bay.R !== from) { e.lost = 1; return; }
    yield* this.wait(.5); a.eyes = 0; const W = (s, n) => [c.bay.x + c.bay.tx * s + c.bay.nx * n, c.bay.z + c.bay.tz * s + c.bay.nz * n], s0 = (f.x - c.bay.x) * c.bay.tx + (f.z - c.bay.z) * c.bay.tz > .05 ? -.44 : .44; a.go([[a.x, a.z], W(0, .75), W(s0 * .5, -.3), W(s0, -.6)], 1.25); while (a.path) { if (!f.room?.lift) { e.lost = 1; return; } yield; }
    a.pin = 1; a.loc = [s0, -.6]; a.R = c.room; yield* this.wait(.25); act(a.m, 'press'); this.snd.tick(); yield* this.wait(.5); L.go({ no, room: to, floor: { rooms: this.ship.want(to) } }); yield* this.wait(1.2); if (line) this.say(a, line);
    while (c.ride || c.bay.R !== to) { if (!f.room?.lift) break; yield; } e.st = 'top'; t = 0; while (f.room?.lift) { t += this.dt; if (t > 6) { t = -20; this.say(a, T.ESC.lift); } yield; } a.loc = null; a.pin = 0; a.R = c.bay.R || from; a.y = a.R.fy; if (f.room !== to) { e.lost = 1; return; } a.sp = 1.9; a.jn = null;
  },
  /** there and back */
  *trip(a, o, called) {
    const f = this.foot, O = T.OUT[o], Q = WAY[o], P = this.P, n = ((this.pn.o ||= {})[o] || 0) + 1; if (a.prop) this.hold(a, null); if ((called || hyp(f.x - a.x, f.z - a.z) > 4.5) && !(yield* this.toYou(a, 1.8))) return; if (!called) act(a.m, 'yes'); this.say(a, n > 1 ? O.again : O.go); yield* this.wait(2.6);
    const e = this.esc = { a, st: 'walk', out: o }; if (o === 'ashore') { this.pn.car = 1; this.keep(); } a.m.layers.enable(3); if (!(yield* this.with(a, 'lx', 1.65))) { this.esc = null; return; } a.sp = 1.5; a.jn = null; yield* this.lead(a, DOWN); if (e.lost) return; if (o === 'ashore') this.seeOff(O); const L = T.OUT.ride[a.k]; yield* this.ride(a, P.lf, P[Q.lob], Q.no, L[(n + this.pn.n) % L.length]); if (e.lost) return;
    yield* this.lead(a, Q.l.map(q => q[3] ? [...q.slice(0, 3), O[q[3]]] : q)); if (e.lost) return; e.st = 'there'; this.pn.o[o] = n; this.keep(); yield* this[o](a, e, O, n); if (e.lost) return;
    // they wait where they are, until you want to go, or send them off
    let away = 0; a.eyes = 0; base(a.m, a.k === 'c' ? 'thold' : null); while (!e.back) { if (e.free) { base(a.m, null); a.eyes = 0; const W = Q.ret || [...Q.l].reverse(); for (const [, X, s] of W) { a.go([[a.x, a.z], at(X, s)], 1.35); while (a.path) yield; } e.lost = 1; return; } const d = hyp(f.x - a.x, f.z - a.z); a.eyes = d < 3.4 && !e.busy ? 1 : 0; away = d > 30 || !this.all.includes(f.room) && this.S.mode === 'ride' ? away + this.dt : 0; if (away > 50) { e.lost = 1; return; } yield; }
    base(a.m, null); a.sp = 1.5; a.jn = null; e.st = 'walk'; this.say(a, T.OUT.back[a.k]); yield* this.lead(a, [...(Q.ret || [...[...(Q.in || [])].reverse().slice(1), ...[...Q.l].reverse()]), [Q.lob2 || Q.lob, 1.35, 160.1]].map(q => q.slice(0, 3))); if (e.lost) return;
    yield* this.ride(a, P[Q.lob2 || Q.lob], P.lf, '10', null); if (e.lost) return; yield* this.lead(a, HOME.map(q => q.slice(0, 3))); if (e.lost) return; e.st = 'door'; a.eyes = 1; act(a.m, 'point'); this.say(a, o === 'gala' && this.pn.gala?.pic && this.pn.gala.pd !== 2 ? O.frame : T.OUT.home[a.k]); let g = 0; while (f.room !== P.lo) { g = this.own.includes(f.room) ? 0 : g + this.dt; if (g > 20) { e.lost = 1; return; } yield; } yield* this.wait(.8);
    this.esc = null; a.eyes = 0; a.at = 'lx'; a.m.layers.disable(3);
  },
  /** you've parted ways up here: they go back in by themselves */
  goHome(a) { const l = HOME.map(q => at(q[1], q[2])); let i = 0; l.forEach(([x, z], j) => { if (hyp(x - a.x, z - a.z) < hyp(l[i][0] - a.x, l[i][1] - a.z)) i = j; }); this.esc = null; this.unact(a); a.loc = null; a.pin = 0; a.eyes = 0; a.face = null; a.path = null; base(a.m, null); a.m.layers.disable(3); a.guest = 0; const own = this.own.includes(a.R); if (!own) { a.R = this.P.lf; a.y = a.R.fy; } a.job = null; a.G = (function* () { if (!own) { a.go([[a.x, a.z], ...l.slice(i)], 1.3); while (a.path) yield; } a.at = own ? a.at : 'lx'; })(); },
  /** the last few steps, inside: you're there already, so nobody waits for anybody */
  *inside(a, l) { a.eyes = 0; a.face = null; a.go([[a.x, a.z], ...l.map(([, X, s]) => at(X, s))], 1.3); while (a.path) { a.sp = 1.3; yield; } },
  /** what they say about it while they stand there */
  thereMenu(a) { const e = this.esc; this.ask(a, pick(T.OUT.there[a.k]), [['Take me back up', () => { e.back = 1; }], ['Talk for a minute', () => this.story(a)], ['You can go. I\'ll stay a while', () => { this.say(a, T.OUT.free[a.k]); e.free = 1; }], ['Nothing, thanks', null]]); },
  /** somebody who stands in the room and belongs to it */
  host(R, who, t) { const m = R.built?.keep?.m; if (m) act(m, pick(['say1', 'say2', 'say3'])); this.ui.toast(who, t, min(9000, 2600 + t.length * 46)); return this.wait(1.4 + t.length * .046); },
  // ---------------- the bridge. She has never been past the door
  *bridge(a, e, O, n) {
    const P = this.P, V = this.ship.voyage, p = this.pn, B = this.ship.bridge1, n0 = B.took | 0, cap = t => this.host(P.br, 'Captain Shen', t), f = this.foot; a.eyes = 1; if (n < 2) { this.say(a, O.door); yield* this.wait(4.6); yield* cap(O.cap[0]); a.eyes = 0; act(a.m, 'yes'); yield* this.wait(1.2); }
    yield* this.inside(a, WAY.bridge.in); yield* this.turn(a, PI); if (n < 2) { yield* cap(O.cap[1]); this.say(a, O.h); yield* this.wait(3); yield* cap(O.cap[2]); } else yield* cap(O.cap2);
    const used = () => (B.took | 0) > n0; if (V.at === 'sea' && !used()) yield* cap(O.wheel); while (!e.back && !e.free && !p.br && f.room === P.br && V.at === 'sea') { e.busy = V.helm === 1; if (used() && !e.busy && this.S.mode === 'ride') { yield* this.herTurn(a, e, O, cap); break; } yield; } e.busy = 0;
  },
  /** and then the captain lets her hold the wheel */
  *herTurn(a, e, O, cap) {
    const V = this.ship.voyage, B = this.P.br, p = this.pn, [x, z] = this.ship.spot(B, B.w / 2, -B.D + 3.12), [x0, z0] = [a.x, a.z], f = this.foot; yield* this.wait(.8); yield* cap(O.now); a.eyes = 0; a.face = null; for (let t = 0; hyp(f.x - x, f.z - z) < .8 && t < 9; t += this.dt) yield; a.go([[a.x, a.z], [x, z]], .85); while (a.path) yield; yield* this.turn(a, PI); base(a.m, 'helm'); V.helm = 2; V.gas = 0;
    try {
      const S = [[1.6, () => this.say(a, O.h1)], [6, () => cap(O.c1)], [12, () => this.say(a, O.h2)], [19.5, () => cap(O.c2)]]; let i = 0; for (let t = 0; t < 26 && V.at === 'sea'; t += this.dt) { V.want = sin(t * .55) * .3 * min(1, t / 3); while (S[i] && t > S[i][0]) S[i++][1](); yield; }
    } finally { V.helm = 0; V.want = 0; }
    base(a.m, null); p.br = 1; if (p.ex < 3) p.ex = min(3, p.ex + 2); this.keep(); this.walk.did('penthouse bridge'); this.record?.()?.add?.('pent', 1); a.face = null; a.go([[a.x, a.z], [x0, z0]], 1); while (a.path) yield; a.eyes = 1; yield* this.wait(.6); act(a.m, 'bow'); this.say(a, O.thanks); this.walk.fx('calm'); yield* this.wait(3); a.eyes = 0;
  },
  // ---------------- the private room behind the rope
  *salon(a, e, O) {
    const p = this.pn, S = this.S, ma = t => { this.ui.toast('Floor boss Ma', t, min(9000, 2600 + t.length * 46)); return this.wait(1.4 + t.length * .046); }; a.eyes = 1; if (p.hs !== p.n) { p.hs = p.n; this.keep(); yield* ma(O.ma); S.money += GIFT; this.snd.cash(); this.ui.pop('+' + money(GIFT)); this.say(a, O.take); yield* this.wait(4.4); } else yield* ma(O.ma2); yield* this.inside(a, WAY.salon.in); yield* this.turn(a, 0); this.say(a, O.stay);
  },
  // ---------------- the cabana on the top deck
  /** lie down in it. With or without somebody to bring you things */
  cab(a, R) {
    if (this.at) return; if (!this.yours) { this.ui.toast('A small brass sign', T.OUT.cabana.no, 5600); return; } const V = this.ship.voyage, o = T.OUT.cabana, L = this.hour > 6 && this.hour < 17.5 ? o.day : V.at === 'dock' ? o.port : o.night; this.at = 'cab'; this.ship.look(R, a.v, { fov: 72, pitch: .02, tip: 'Drag to look around. E to get up.', end: () => { this.at = null; } }); this.walk.wait(() => this.at === 'cab' && this.S.mode === 'sit' && this.esc?.out !== 'cabana' && this.you(pick(L), 6500), 4200); this.walk.did('penthouse cabana');
  },
  *cabana(a, e, O) {
    const f = this.foot, S = this.S; a.eyes = 1; yield* this.wait(.4); this.say(a, O.here); yield* this.wait(1.2); yield* this.inside(a, WAY.cabana.in); a.eyes = 1; base(a.m, 'thold'); let n = 0, t = 0;
    while (!e.back && !e.free) { if (S.mode === 'ride' && hyp(f.x - a.x, f.z - a.z) > 13) break; if (this.at === 'cab' && S.mode === 'sit') { t += this.dt; if (t > (n ? 40 : 1.6) && n < 4) { e.busy = 1; yield* this[n % 2 ? 'cool' : 'open'](a, O, n); e.busy = 0; n++; t = 0; } } else t = 0; yield; }
  },
  /** he turns to the little table, and back */
  *table(a, s) { a.eyes = 0; yield* this.turn(a, PI); base(a.m, 'tend', { prop: null }); yield* this.wait(s); base(a.m, null); a.face = null; a.eyes = 1; yield* this.wait(.5); act(a.m, 'give', { prop: null }); yield* this.wait(.7); },
  *open(a, O, n) {
    const S = this.S, V = this.ship.voyage, h = this.hour, sun = S.free ? h > 7 && h < 17.6 ? 'Wake me for the sunset' : h > 20.5 || h < 4.6 ? 'Wake me for the sunrise' : null : null, L = O.d, i = yield* this.sitAsk(...T.WHO.c, O.ask[n ? 1 : 0], [...L.map(q => q[0]), ...(sun ? [sun] : []), 'Nothing. This is perfect']); if (i < 0) return; const d = L[i]; act(a.m, 'yes');
    if (d) { yield* this.wait(.5); yield* this.table(a, 2.4); if (!i) { const s = this.snd; if (s.ok) { const t = s.c.currentTime; s.osc('sine', 420, t, .05, .2, s.sfx, { to: 140, a: .001, d: .05, s: 0, r: .03 }); s.noise(t + .05, 1.4, .03, 'highpass', 4200, .5, s.sfx); } } else this.clink(.04); this.say(a, d[2]); yield* this.wait(1.6); this.ui.pop(d[0]); this.walk.fx(d[1]); this.walk.did('penthouse cabana drink'); yield* this.wait(9); if (this.at === 'cab' && !n) { this.pn.c++; this.say(a, T.CHEUNG[this.pn.c % T.CHEUNG.length][0], 9000); this.keep(); yield* this.wait(6); } return; }
    if (sun && i === L.length) { const eve = sun.endsWith('sunset'); this.say(a, O.nap); yield* this.wait(2.8); if (this.at !== 'cab' || S.mode !== 'sit') return; let k = 0; this.ship.dark(3000, () => { this.env.hour = eve ? 18.9 : 29.9; if (!eve) S.dawn = 0; k = 1; }); while (!k) yield; yield* this.wait(2); this.walk.fx('calm'); this.say(a, eve ? O.eve : O.dawn); this.walk.did('sleep'); yield* this.wait(5); return; }
    this.say(a, O.none); void V; yield* this.wait(3);
  },
  /** something nobody asked for */
  *cool(a, O, n) { yield* this.table(a, 1.8); if (this.at !== 'cab') return; const [p, t, x] = O.more[(n >> 1) % O.more.length]; this.say(a, t); yield* this.wait(1.8); this.ui.pop(p); this.walk.fx(x); yield* this.wait(5); },
  // ---------------- the spa. She has the towel ready before you know you want one
  *spa(a, e, O, n) {
    const P = this.P, R = P.spa, f = this.foot, S = this.S, sp = this.ship.spa1, H = O.halim, W = (x, z) => this.ship.spot(R, x, z), walk = function* (me, l, v = 1.25) { a.eyes = 0; a.face = null; a.go([[a.x, a.z], ...l.map(q => W(...q))], v); while (a.path) yield; void me; }, hands = p => { if (p) this.hold(a, p); else { this.hold(a, null); base(a.m, 'tend'); } };
    a.eyes = 1; yield* this.host(R, 'Sunniva Dahl', n > 1 ? O.sun2 : O.sun); if (e.lost) return; this.say(a, n > 1 ? O.h2 : O.h); act(a.m, 'say2'); yield* this.wait(2.2); yield* this.inside(a, WAY.spa.in); a.eyes = 1; base(a.m, 'tend'); let t = 0, k = 0, wet = 0, bed = 0; sp.out = 0;
    while (!e.back && !e.free) {
      if (f.room !== R && S.mode === 'ride' && hyp(f.x - a.x, f.z - a.z) > 14) break; const at0 = sp.at; if (at0 === 'pool') { t += this.dt; wet = 1; } else t = 0;
      // to the edge of the pool, on your right, with something on a tray
      if (at0 === 'pool' && k < H.tray.length && t > (k ? 34 : 13)) {
        e.busy = 1; const [p, l, x] = H.tray[k++]; yield* walk(this, [[7.2, -10.9], [8.0, -11.05]]); yield* this.turn(a, HALF); act(a.m, 'press'); this.clink(.05); yield* this.wait(1.5); hands('salver'); yield* walk(this, [[5.2, -10.6], [2.5, -10.55]], 1.1);
        if (sp.at === 'pool') { a.eyes = 1; this.say(a, l); act(a.m, 'give', { prop: 'salver' }); yield* this.wait(1.7); this.ui.pop(p); this.walk.fx(x); this.walk.did('spa service'); yield* this.wait(3.4); if (k === 3 || k === 2 && n > 1) { this.say(a, H.window); yield* this.wait(4); } } hands(null); yield* walk(this, [[4.9, -10.49]]); a.eyes = 1; e.busy = 0; t = 0; continue;
      }
      // you're out, and there's a towel
      if (wet && !at0 && S.mode === 'ride') { wet = 0; if (sp.lt > 9 && f.room === R) { e.busy = 1; hands('sztowel'); yield* walk(this, [[5.35, -9.6], [5.35, -7.4], [4.55, -6.35]], 1.7); a.eyes = 1; this.say(a, H.towel[sp.out++ % 2]); act(a.m, 'give', { prop: 'sztowel' }); if (S.mode === 'ride') this.walk.body('take', { prop: null }); yield* this.wait(1.6); hands(null); this.walk.did('spa towel'); yield* this.wait(1); yield* walk(this, [[5.35, -7.4], [5.3, -9.6], [4.9, -10.49]]); a.eyes = 1; e.busy = 0; } continue; }
      if (at0 === 'bed' && !bed && sp.lb > 24) { bed = 1; this.say(a, H.bed); }
      yield;
    }
  },
  // ---------------- off the ship: down to the car, with somebody to see you go
  /** Miss Halim got there first, by the crew stairs */
  seeOff(O) {
    const R = this.P.at2, [x, z] = at(16.4, 81.9), [tx, tz] = at(12.6, 83), h = this.xh = new Actor(this.scene, T.LOOK.h, x, z, 0, R.fy); h.k = 'h'; h.R = R; h.at = 'l1'; h.job = 'bye'; h.m.userData.sea = 1; h.face = h.yaw = Math.atan2(tx - x, tz - z); this.lit(h); this.L.push(h); const f = this.foot, me = this;
    h.G = (function* () { const d = () => hyp(f.x - h.x, f.z - h.z) + Math.abs(f.y - h.y) * 3; if (me.pn.bag) { me.onme = 1; base(h.m, 'carry', { prop: 'pack' }); } else base(h.m, 'thold'); while (d() > 5.2) yield; h.eyes = 1; if (!me.onme) { base(h.m, null); act(h.m, 'bow'); } yield* me.wait(1.2); me.say(h, O.h); if (me.onme) { while (d() < 7 && d() > 2.1) yield; if (d() <= 2.1 && me.pn.bag) { act(h.m, 'give', { prop: null }); me.walk.body('take', { prop: null }); yield* me.wait(.5); me.stow(0); base(h.m, null); yield* me.wait(1.2); me.say(h, T.BAG.back); } base(h.m, null); me.onme = 0; } while (d() < 6) yield; act(h.m, 'wave'); for (;;) { h.eyes = d() < 9 ? 1 : 0; yield; } })();
  },
  *ashore(a, e, O) {
    const f = this.foot, S = this.S; e.busy = 1; yield* this.wait(.6); a.eyes = 1; act(a.m, 'bow'); yield* this.wait(1.3); while (S.mode !== 'ride') yield; let got = null; this.ask(a, O.ask, [[`Give him an envelope, ${money(TIP)}`, () => { if (S.money < TIP) { got = 1; return; } S.money -= TIP; this.walk.body('give', { prop: null }); got = 0; }], ['Shake his hand', () => { this.walk.body('give', { prop: null }); got = 1; }], ['I\'ll see you soon, Mr. Cheung', () => { got = 2; }]]); while (got === null) yield; act(a.m, got ? 'yes' : 'bow'); if (got === 1) act(a.m, 'give', { prop: null }); yield* this.wait(.7); this.say(a, O.by[got]); this.walk.did('penthouse ashore');
    let w = 0; const d = () => hyp(f.x - a.x, f.z - a.z); while (d() < 16 && w < 90) { w += this.dt; if (!e.wv && d() > 6) { e.wv = 1; act(a.m, 'wave'); } yield; } e.lost = 1;
  },
  /** the ship's tied up, and you're upstairs: somebody comes to tell you */
  *docked(a) {
    const O = T.OUT.ashore; yield* this.wait(5); if (!(yield* this.toYou(a, 1.5))) return; a.eyes = 1; this.say(a, O.dock.replace('%', CITIES[CITY].n)); let go = 0; const o = this.offer(a, 'Go down with Mr. Cheung', () => { go = 1; }); while (!o.next().done) yield; if (go) { a.job = 'out'; yield* this.trip(a, 'ashore'); }
  },
  // ---------------- the captain's gala. You go down the stairs first, and he's a few steps behind you
  *gala(a, e, O, n) {
    const P = this.P, f = this.foot, g = this.ship.gala1, c = [], say = (k, t) => { if (!c[k]) { c[k] = 1; this.say(a, t); } }; a.eyes = 1; act(a.m, 'point'); this.say(a, n > 1 ? O.stairs2 : O.stairs); e.busy = 1; for (let t = 0; f.y > P.str.fy - 1.1 && t < 14; t += this.dt) yield; yield* this.wait(.5); yield* this.inside(a, WAY.gala.in); a.eyes = 1; base(a.m, 'thold'); for (let t = 0; (g.busy || this.S.mode !== 'ride' || g.hail && t < 3.5) && t < 12; t += this.dt) yield; if (g.mode === 'before' && !g.busy) this.say(a, O.here); e.busy = 0; let t = 0;
    while (!e.back && !e.free) { e.busy = g.busy || g.D ? 1 : 0; if (g.run && g.busy) c.on = 1; if (g.mode === 'after' && !g.busy && !g.D && this.S.mode === 'ride') { t += this.dt; if (c.on && t > 4) say(0, O.dance); if (t > 5) say(1, O.done[g.res?.n ?? 1]); } if (!g.tw && f.room === P.at2 || !g.time && !g.D && !g.busy) say(2, O.late); if (this.S.mode === 'ride' && hyp(f.x - a.x, f.z - a.z) > 34) break; yield; } e.busy = 0;
  },
  // ---------------- the front row
  *show(a, e, O) {
    const th = this.P.th; a.eyes = 1; yield* this.host(th, 'Stage manager Peng', O.peng); this.pn.front = 1; this.keep(); a.sp = 1.2; a.jn = null; a.eyes = 0; const [X, s] = WAY.show.in[0].slice(1); a.go([[a.x, a.z], at(X, s)], 1.1); while (a.path) yield; yield* this.turn(a, PI); if (e.back || e.free) return; for (let t = 0; this.S.mode !== 'ride' && t < 20; t += this.dt) yield; if (this.foot.room !== th) return; const S = this.S, B = this.walk.bill; for (let t = 0; !B?.pick(th, 2) && t < 12; t += this.dt) yield; while (S.mode === 'talk') yield; for (let t = 0; S.mode === 'ride' && t < 16 && !e.back && !e.free; t += this.dt) yield; if (S.mode !== 'ride' && S.mode !== 'talk') { let sat = 0; while (S.mode !== 'ride') { sat += this.dt; yield; } if (sat > 40) { yield* this.wait(1); this.say(a, O.after); } }
  },
};
void HALF;

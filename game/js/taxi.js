// Taxis. Ring for one or wave one down, get in the back, say where, and look out of the window. He stops for the lights unless you make it worth his while.
import { clamp } from './core.js';
import { CITY } from './where.js';
import { FLEET } from './fleet.js';
import { lane, Auto, outset, onward } from './auto.js';
import { act } from './acts.js';
import { SHOP } from './garage.js';
import { signalAt } from './sim.js';
import { open } from './guns.js';

const hyp = Math.hypot, pick = a => a[Math.random() * a.length | 0];
const LOOKS = [{ hair: '#8d8784', shirt: '#d8d2c0', pants: '#2b3040' }, { hair: '#17141a', shirt: '#5a6a7a', pants: '#23252c', glasses: 1 }, { hair: '#5a5450', shirt: '#7a3a34', pants: '#2b3040', cap: '#2a3038' }, { hair: '#c8c4bc', shirt: '#3a5a4a', pants: '#23252c' }];
/** what they talk about. One a ride, and never the same one twice until they've all been heard */
const TALK = {
  taipei: ['I\'ve driven nights for nineteen years. My wife works days. We leave each other notes on the fridge.', 'They\'re tearing down that old market on the corner. I proposed to my wife in there, over a plate of stinky tofu.', 'If the wipers bother you, say so. The left one squeaks. It\'s always squeaked.', 'My son wants to make video games. I told him to learn to fix cars first. There\'s always somebody who needs a car fixed.', 'See that hotel? That was a rice field when I was a boy. And I\'m not that old.', 'I don\'t go down to the wharf after midnight anymore. Nothing happened to me. It happened to a friend.', 'The Mazu on the dashboard is from Beigang. Eleven years, and not one accident.'],
  seoul: ['My last fare cried all the way from Gangnam. I turned the radio up, so he could do it in peace.', 'I used to run a factory. Forty people. Then came 1997. Now I\'ve got one employee, and he talks too much.', 'It\'s quicker by the river. But everybody knows that, so it isn\'t.', 'My daughter says I should get a dashcam. I said what for, so I can watch it all again?', 'Have you eaten? There\'s a place behind the station that\'s open till six. Say the taxi man sent you. She\'ll give you less.', 'Some of us sleep in the lot behind the depot. I\'ve got a blanket in the trunk. It\'s not so bad.', 'You\'re quiet. That\'s fine. The quiet ones tip better.'],
  shanghai: ['When I was a kid there was nothing on that side of the river. My father said nobody would ever want to live there.', 'They moved my mother out of the lanes. New apartment, elevator, everything. She hates it. There\'s nobody to argue with.', 'The app takes a quarter of everything I make. So if you\'ve got cash, I\'m your friend.', 'A girl got in my friend\'s cab once and said, just drive. He drove eleven hours, to Wenzhou. They\'ve got two kids now.', 'Don\'t mind the smell. It\'s the tea. My doctor says it\'s that or cigarettes.', 'After two in the morning it\'s drunks and nurses. I like the nurses.', 'I\'ve been to every street in this city, and I\'ve never been up the tower. Isn\'t that something?'] }[CITY];
const LOK = { hair: '#1a1618', hs: 2, wear: 'suit', sleeve: 1, shirt: '#14151a', pants: '#14151a', cap: '#14151a', peak: 1, seed: 'lok' }, QUIET = ['There\'s water in the door, and a towel. It\'s still warm.', 'Mr. Cheung says you like to see out of both sides. So I washed the windows.'], LOKGO = ['Very good.', 'Yes. Ten minutes, if the lights like us.'];
const GO = ['All right. Belt on.', 'Sure. Not far.', 'I know it. Hold on.', 'Okay. Watch the door.'], WHERE = ['Where to?', 'Evening. Where are you going?', 'Get in, get in. Where to?'], FAST = ['For double? Hold on to something.', 'Double. All right. If the police stop us, your wife is having a baby.', 'You said double. I heard you.'], THERE = ['Here we are.', 'This is it. Watch the scooters when you open the door.', 'Here you go. Take care of yourself.'], POLICE = 'Is that for you? No. No, no. Get out. I\'ve got kids.', SHORT = 'That\'s all you\'ve got? ...Go on, then. Go on.';

export class Taxi {
  constructor(c) { Object.assign(this, c); this.V = null; this.away = []; this.said = []; const D = this.drive; D.onGuest = () => this.ask(); }
  get on() { return !!this.V && this.drive.V === this.V; }
  say(t, ms = 4600) { this.ui.toast(this.V?.ship ? 'Mr. Lok' : 'The driver', t, ms); }
  /** the ship's own black car, waiting at the side door of the terminal. It costs nothing, and it doesn't mind waiting */
  pier(x, z, h, gone) { if (this.V) return false; const V = this.V = this.drive.add('sedan', '#0b0c10', x, z, h); V.job = 1; V.at = null; V.ship = 1; V.done1 = gone; this.drive.man(V, LOK); V.guest = 3; V.hail = 1; this.w = 0; return true; }
  busy() { const S = this.S; return !S.foot || S.mode !== 'ride' || this.jobs.fighting || this.law.heat || this.runs?.on || this.walk.up; }
  make(k, x, z, h, hex) { const V = this.drive.add('taxi', hex, x, z, h); V.job = 1; V.at = null; this.drive.man(V, pick(LOOKS)); return V; }
  auto(V, T, o) { const a = new Auto(this.drive, V, T, { v: 13.5, sig: () => signalAt(this.traffic.clock), ...o }); a.to(T); return a; }
  /** ring for one */
  call() {
    if (this.V) { this.ui.pop(this.on ? 'You\'re in one' : 'It\'s already on its way'); return false; } if (this.busy()) { this.ui.pop(this.law.heat ? 'Not with the police behind you' : 'Not right now'); return false; } const f = this.walk.foot, R = f.room; if ((f.y || 0) > 6 || R?.up) { this.ui.pop('Go down to the street first'); return false; }
    const x = R && !R.street ? R.cx + R.nx * 6 : f.x, z = R && !R.street ? R.cz + R.nz * 6 : f.z, e = this.cam.matrixWorld.elements, T = outset(x, z, { x: this.cam.position.x, z: this.cam.position.z, dx: -e[8], dz: -e[10] }); if (!T) { this.ui.pop('There\'s no road to where you are'); return false; }
    const V = this.V = this.make('taxi', T.P[0][0], T.P[0][1], Math.atan2(T.P[2][0] - T.P[0][0], T.P[2][1] - T.P[0][1]), pick(FLEET.c.taxi)); this.auto(V, T, { v: 15, sig: null }).onEnd = () => this.wait(); this.snd.msg?.(); this.ui.toast('Taxi', pick(['A driver\'s on his way to you.', 'Two minutes. Look for the light on the roof.', 'Your driver is around the corner.']), 3600); return true;
  }
  /** wave at the road, and one stops if it's near */
  hail() {
    const f = this.walk.foot; if (this.V || this.busy() || f.room || (f.y || 0) > 6) return; act(f.m, 'wave', { T: 1.3 }); let b = null, bd = 1e9; for (const o of this.traffic.v) { if (o.k !== 'taxi' || o.turn || o.kn || o.ghost > 0) continue; const dx = f.x - o.x, dz = f.z - o.z, a = dx * Math.sin(o.yaw) + dz * Math.cos(o.yaw), l = Math.abs(dx * Math.cos(o.yaw) - dz * Math.sin(o.yaw)); if (a < 9 || a > 60 || l > 22) continue; const d = a + (dx * -Math.cos(o.yaw) + dz * Math.sin(o.yaw) < 0 ? 30 : 0); if (d < bd) { bd = d; b = o; } }
    if (!b) { this.miss = (this.miss || 0) + 1; this.ui.pop(this.miss % 2 ? 'No taxi close enough' : 'No taxi. Ring for one on your phone'); return; }
    const L = this.traffic.v, dx = f.x - b.x, dz = f.z - b.z, a = Math.max(13, dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw) + 1), T = lane(b.x, b.z, b.x + Math.sin(b.yaw) * a, b.z + Math.cos(b.yaw) * a); L.splice(L.indexOf(b), 1); const V = this.V = this.make('taxi', b.x, b.z, b.yaw, b.hex); V.v = b.v; this.auto(V, T, { v: 12, sig: null }).onEnd = () => this.wait(); this.snd.whistle?.();
  }
  wait() { const V = this.V; if (!V) return; const free = k => [.62, 1.1].every(o => open(...V.side(k, o, V.q.s[3][2]), .28)); V.guest = free(-1) || !free(1) ? 3 : 2; V.hail = 1; this.w = 0; this.snd.horn?.(false, 14); }
  /** where you might be going */
  places() {
    const J = this.goal(), L = [], w = V => hyp(V.x - this.V.x, V.z - this.V.z), add = (n, x, z) => { if (Number.isFinite(x) && w({ x, z }) > 45 && !L.some(q => hyp(q.x - x, q.z - z) < 8)) L.push({ n, x, z }); }; if (J) add(J.n, J.x, J.z); const P = this.S.pin; if (P) add(`The place on your map${P.name ? `, ${P.name}` : ''}`, P.x, P.z); for (const h of this.safe.list().filter(h => h.on)) { const g = this.safe.goal(h.id), p = g && this.jobs.lx(g.R); if (p && (h.here || L.length < 3)) add(h.n, p.x, p.z); } add(SHOP.en, SHOP.x + Math.sin(SHOP.h * Math.PI / 2) * 8, SHOP.z + Math.cos(SHOP.h * Math.PI / 2) * 8); return L.slice(0, 4);
  }
  /** you're in. He wants to know where */
  ask() {
    const V = this.V, S = this.S; if (!V || !this.on) return; V.hail = 0; if (this.law.heat) { this.refuse(); return; } const L = this.places(), end = () => { S.mode = 'ride'; this.world.frozen = false; this.hud(true); }; S.mode = 'talk'; this.world.frozen = true; this.hud(false);
    if (V.ship) V.done1?.(); this.ui.choose(V.ship ? 'Mr. Lok' : 'The driver', '', V.ship ? 'Good evening. Where would you like to go?' : pick(WHERE), [...L.map(q => q.n), 'Just drive around for a while', 'Never mind'], i => { end(); if (i < L.length) this.go(L[i]); else if (i === L.length) { this.tour = 1; this.next(); this.say('Sure. It\'s your money.'); } else { this.fare = 0; this.pull(); } });
  }
  go(q) { const V = this.V, T = onward(V, q.x, q.z, 1); this.tour = 0; if (!T) { this.say('I can\'t get anywhere near there.'); this.fare = 0; this.pull(); return; } this.dest = q; this.set(T); this.say(pick(V.ship ? LOKGO : GO), 2600); }
  set(T) { const a = this.V.auto || this.auto(this.V, T, {}); a.to(T); a.stop = 0; a.o.v = 13.5; a.o.rush = 0; a.o.sig = () => signalAt(this.traffic.clock); if (this.dist === undefined) { this.dist = 0; this.fast = 0; this.t = 0; } a.onEnd = () => this.tour ? this.next() : this.arrive(); }
  /** nowhere in particular: one corner after another */
  next() { const V = this.V; let T = null; for (let i = 0; i < 14 && !T; i++) { const x = V.x + (Math.random() - .5) * 420, z = V.z + (Math.random() - .5) * 420, q = onward(V, clamp(x, -335, 285), clamp(z, -250, 255), 0); if (q && q.L > 90) T = q; } if (!T) { this.pull(); return; } this.set(T); V.auto.o.thru = 1; }
  cost() { return this.V?.ship ? 0 : Math.round((70 + (this.dist || 0) * .32) * (this.fast ? 2 : 1) / 5) * 5; }
  action() { return this.on && !this.drive.seq && this.dist !== undefined && !this.fast && !this.end && !this.V.ship && this.V.auto && !this.V.auto.stop ? { id: 'taxi', d: 0 } : null; }
  text() { return `Offer him double to hurry`; }
  hurry() { if (!this.action()) return; this.fast = 1; const a = this.V.auto; a.o.v = 24; a.o.acc = 6; a.o.rush = 1; a.o.racer = 1; this.say(pick(FAST), 3600); }
  /** stop here, wherever here is */
  pull() { const a = this.V?.auto; if (!a || this.end) return; this.end = 1; a.stop = 1; }
  out() { if (this.end) return; if (this.dist === undefined) this.fare = 0; this.pull(); }
  arrive() { this.end = 2; }
  refuse() { this.say(POLICE); this.fare = 0; this.pull(); }
  /** he's stopped, so pay him and get out */
  done() {
    const V = this.V, S = this.S, n = this.fare ?? this.cost(), p = Math.min(n, Math.max(0, S.money)); if (n) { S.money -= p; this.snd.cash?.(); this.ui.pop(`−${this.money(p)}`); this.say(p < n ? SHORT : this.end === 2 ? pick(THERE) : 'Here? All right.', 3400); this.record?.('taxi'); } this.drive.leave(true); this.bye();
  }
  /** and he's off to find somebody else */
  bye() { const V = this.V; if (V) { V.guest = 0; V.hail = 0; if (V.auto) V.auto.stop = 1; this.away.push({ V, t: 0 }); } this.V = null; this.dist = undefined; this.fare = undefined; this.end = 0; this.fast = 0; this.tour = 0; this.dest = null; }
  step(dt) {
    const V = this.V, w = this.S.foot ? this.walk.foot : this.rider; if (V) {
      if (V.gone || V.dead) { if (this.on && V.dead) this.drive.leave(true); this.V = null; this.bye(); this.away = this.away.filter(a => a.V && !a.V.gone && !a.V.dead); }
      else if (V.hail) { this.w += dt; const d = hyp(w.x - V.x, w.z - V.z); if (this.law.heat && d < 30) { this.bye(); } else if (V.ship ? d > 330 : this.w > 45 || d > 70) { if (d < 60) this.say('I can\'t wait all night.'); this.bye(); } }
      else if (this.on && !this.drive.seq) { const a = V.auto; if (this.dist !== undefined && !this.end) { this.dist += V.v * dt; this.t += dt; if (this.t > 9 && !this.told) { this.told = 1; const L = V.ship ? QUIET : TALK.filter(t => !this.said.includes(t)), t = pick(L.length ? L : TALK); if (!V.ship) { if (!L.length) this.said = []; this.said.push(t); } this.say(t, 7000); } } if (this.law.heat && !this.end) this.refuse(); if (this.end && (!a || Math.abs(V.v) < .3)) { this.told = 0; this.done(); } }
      else if (!this.on && !V.auto) this.V = null;
    }
    for (const q of [...this.away]) { q.t += dt; const { V } = q, c = this.cam.position; if (V.gone || V.dead) { this.away.splice(this.away.indexOf(q), 1); continue; } if (!q.go && q.t > 2.4) { q.go = 1; let T = null; for (let i = 0; i < 12 && !T; i++) { const r = onward(V, clamp(V.x + (Math.random() - .5) * 440, -335, 285), clamp(V.z + (Math.random() - .5) * 440, -250, 255), 0); if (r && r.L > 130) T = r; } if (T) { V.auto?.off1(); this.auto(V, T, { v: 12, thru: 1 }); } else q.t = 60; } if (q.t > 9 && hyp(V.x - c.x, V.z - c.z) > (q.t > 50 ? 45 : 95)) { this.drive.drop(V); this.away.splice(this.away.indexOf(q), 1); } }
  }
  reset() { if (this.V) { this.V.auto?.off1(); this.V.guest = 0; } this.V = null; this.bye(); this.away.length = 0; this.told = 0; }
}

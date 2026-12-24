// Somebody in each city who can teach you to fight. You pay, they show you on a student, and then you do it three times yourself.
// The moves are in arts.js. brawl.js runs the practice as a fight with o.spar: nobody goes down for good, and neither do you.
import { THREE, GB, col, angDiff, clamp, damp } from './core.js';
import { CITY } from './where.js';
import { ARTS } from './arts.js';
import { Actor, ground } from './actors.js';
import { act, base, fall, rise, struck, idle, CALM } from './acts.js';
import { solid } from './plan.js';
import { gunGeo } from './guns.js';
import { load, store } from './keep.js';

const { sin, cos, PI, hypot: hyp, atan2, min, max } = Math, pick = a => a[Math.random() * a.length | 0];
export const TEACH = {
  taipei: {
    n: 'Master Kuo', zh: '郭師傅', at: [-166, 66, 0], c: '#ff8a2a', form: 'form', kform: 'drill', moves: { floor: 400, sweep: 900, fling: 1500 }, place: 'In front of the temple',
    look: { hair: '#c9c6c0', shirt: '#23262e', pants: '#15161a', wear: 'jacket', wide: 1.06, grim: 1 }, kit: [{ hair: '#17141a', shirt: '#e8e2d4', pants: '#1a1b20', wear: 'tee' }, { hair: '#2a1d18', shirt: '#e8e2d4', pants: '#1a1b20', wear: 'tee', bun: 1, h: .95 }],
    hi: ['You\'re holding your ribs. Who taught you to fight? Nobody. I thought so.', 'I stood in doorways for thirty-one years. Clubs, card rooms, one funeral. I\'m too old for that now, so I teach these two at night, when the temple\'s quiet.', 'I can show you three things. You pay me, you do each one three times on my students, and after that it\'s yours. They know how to fall.'],
    ask: ['What do you want to learn?', 'Still walking. Good. What\'ll it be?'], done: 'That\'s everything I have. Go home early for once. That\'s the last thing I teach, and nobody ever learns it.',
    say: { floor: 'A man on the ground isn\'t finished. He\'s angry, and he\'s about to get up. So go over there first.', sweep: 'Hit him high twice. He\'ll put his hands up to look after his face. Then take his legs away.', fling: 'People get attached to the thing in their hand. It\'s a pipe. Throw it at him.' },
  },
  seoul: {
    n: 'Coach Bae', zh: '배 코치', at: [-354, 54, PI / 2], c: '#ff3f7a', form: null, kform: 'drill', moves: { spin: 1200, knee: 1800, elbow: 2400 }, place: 'By the river',
    look: { hair: '#17141a', bun: 1, shirt: '#c8352c', pants: '#17181d', wear: 'jacket', grim: 1 }, kit: [{ hair: '#17141a', shirt: '#2a3f6a', pants: '#e4e4e4', wear: 'hoodie' }, { hair: '#3a2a22', shirt: '#2a3f6a', pants: '#e4e4e4', wear: 'hoodie', h: 1.03, wide: 1.06 }],
    hi: ['Don\'t stand there. If you\'re going to watch, take your jacket off and work.', 'I had a gym for eleven years. Then the landlord sent four men to explain the new rent to me. They left on foot, and it took them a while. I lost the gym anyway.', 'So now it\'s out here, and it\'s cash. Three kicks... well, two and an elbow. You do it three times on these two and I\'ll believe you.'],
    ask: ['Which one?', 'You\'re late. Which one are we doing?'], done: 'You\'ve got all three. There isn\'t a fourth. Come back anyway. They could use somebody new to hit.',
    say: { spin: 'Three hits, and everybody thinks you\'re done. You aren\'t. Keep your weight on the front foot and go all the way round.', knee: 'You\'re running at him already. Don\'t stop to hit him. Just don\'t stop.', elbow: 'He swings, you\'re not there, and now you\'re closer than he wants. That\'s where the elbow lives.' },
  },
  shanghai: {
    n: 'Old Ding', zh: '老丁', at: [-358, 82, PI / 2], c: '#3affa0', form: 'form', kform: 'form', moves: { shove: 1800, lock: 2600, calm: 3500 }, place: 'On the riverfront',
    look: { hair: '#e8e6e2', shirt: '#e6e2d6', pants: '#e6e2d6', wear: 'jacket', h: .95 }, kit: [{ hair: '#17141a', shirt: '#5a6a5a', pants: '#23252c', wear: 'hoodie', wide: 1.05 }, { hair: '#4a4440', shirt: '#5a6a5a', pants: '#23252c', wear: 'hoodie', glasses: 1 }],
    hi: ['You can join in, or you can stand there and be cold. It\'s the same price.', 'My wife and I did this here every night for forty years. She was better than me. Before that I drove for a man who had a lot of enemies, and I found out what it\'s for.', 'People think it\'s dancing. Pay me, and I\'ll show you it isn\'t.'],
    ask: ['Sit down or start. Which one?', 'Your shoulders are up by your ears again. What do you want to learn?'], done: 'You have all three now. Come and stand with us sometimes, when you don\'t need anything. That\'s the part people skip.',
    say: { shove: 'Three men are holding a door shut. You don\'t push the men. You push the door. Hands up, and then all of you at once.', lock: 'You\'ve caught his arm. Good. Don\'t let him have it back. An arm only turns so far.', calm: 'Don\'t be where the fist is. Three times. Then breathe out, all the way, and you\'ll find you weren\'t as tired as you thought.' },
  },
};
const GOOD = ['Again.', 'Good. Again.', 'Better. One more like that.', 'That\'s it. Once more.', 'Yes. Don\'t stop to look at it.'], OUCH = ['Hands up.', 'That hurt. Do it right and it won\'t.', 'You stopped moving.'];
/** what they do while you watch: [seconds, who (0 teacher, 1 student), what] */
const SHOW = {
  floor: [[0, 0, 'sweepk'], [.38, 1, 'down'], [1.3, 0, 'near'], [1.75, 0, 'stomp'], [2.05, 1, 'thud'], [2.9, 1, 'up']], sweep: [[0, 0, 'hit'], [.3, 0, 'hitl'], [.1, 1, 'block'], [.65, 0, 'sweepk'], [1.04, 1, 'down'], [2.3, 1, 'up']], fling: [[.2, 0, 'fling'], [.65, 1, 'hurt'], [.7, 1, 'down'], [2.3, 1, 'up']],
  spin: [[0, 0, 'hit'], [.08, 1, 'block'], [.3, 0, 'hitl'], [.6, 0, 'boot'], [1, 0, 'spin'], [1.35, 1, 'down'], [2.6, 1, 'up']], knee: [[0, 0, 'run'], [.62, 0, 'kneel1'], [.86, 1, 'down'], [2.4, 1, 'up']], elbow: [[.2, 1, 'hit'], [.2, 0, 'weave'], [.62, 0, 'elbow'], [.8, 1, 'hurt'], [.9, 1, 'down'], [2.4, 1, 'up']],
  shove: [[.1, 0, 'block'], [.2, 1, 'hit'], [.55, 0, 'shove'], [.7, 1, 'down'], [2.2, 1, 'up']], lock: [[.2, 1, 'hit'], [.25, 0, 'parry'], [.62, 0, 'wrist'], [.62, 1, 'pulled'], [1.08, 1, 'down'], [2.7, 1, 'up']], calm: [[.1, 1, 'hit'], [.1, 0, 'weave'], [.8, 1, 'hitl'], [.8, 0, 'parry'], [1.5, 1, 'hit'], [1.5, 0, 'weave'], [2.1, 0, 'form']],
};
export class Trainer {
  /** c: S ui snd scene mats walk jobs brawl law help say money save record film() */
  constructor(c) {
    Object.assign(this, c); this.T = TEACH[CITY]; this.S.arts = load().arts || {}; this.men = null; this.les = null; this.demo = null; this.set(); this.brawl.melee.arts.on1 = k => this.did(k);
    this.box = document.createElement('section'); this.box.id = 'lesson'; this.box.setAttribute('aria-live', 'polite'); this.box.innerHTML = '<b></b><span></span><i></i>'; document.body.append(this.box);
  }
  /** a square of light on the ground, and something to hit */
  set() {
    const [x, z, h] = this.T.at, g = new GB(), c = col(this.T.c), K = col('#1a1b20'), W = col('#7a5232'), y = ground(x, z), s = 5, R = this.T; for (const [a, b, w, d] of [[0, -s, s * 2, .07], [0, s, s * 2, .07], [-s, 0, .07, s * 2 - .2], [s, 0, .07, s * 2 - .2]]) { g.cube(a, .02, b, w, .04, d, c, 1.7); g.cube(a, .012, b, w + .1, .024, d + .1, K); } for (const [a, b] of [[-s, -s], [s, -s], [-s, s], [s, s]]) { g.cyl(a, 0, .62, b, .1, .08, 10, K); g.cyl(a, .62, .86, b, .13, .13, 12, c, 1.5); g.cyl(a, .86, .9, b, .15, .1, 12, K); }
    for (const q of [-1, 1]) { const u = q * 3.4, v = 4.15; if (CITY === 'seoul') { g.cube(u - .55, 1.15, v, .08, 2.3, .08, K); g.cube(u + .55, 1.15, v, .08, 2.3, .08, K); g.cube(u, 2.32, v, 1.2, .08, .08, K); g.cube(u, .05, v, 1.3, .1, .9, K); g.cyl(u, 2.0, 2.3, v, .015, .015, 5, col('#8a8d94')); g.cyl(u, .75, 2.0, v, .2, .2, 14, col(q > 0 ? '#8a2420' : '#23262e')); g.cyl(u, 1.3, 1.4, v, .205, .205, 14, c, .9); } else { g.cyl(u, .1, 1.75, v, .13, .12, 12, W); g.cyl(u, 0, .1, v, .42, .4, 14, K); for (const [ay, ar, al] of [[1.42, .5, .55], [1.42, -.5, .55], [1.05, 0, .5]]) g.limb([u, ay, v], [u + sin(ar) * al, ay + .03, v - cos(ar) * al], .035, .022, W); g.limb([u, .7, v], [u + .12, .32, v - .42], .05, .035, W); g.cyl(u, 1.6, 1.64, v, .135, .135, 12, c, 1.1); } }
    const m = new THREE.Mesh(g.build(), this.mats.c); m.position.set(x, y, z); m.rotation.y = h + PI; this.scene.add(m); this.set3 = m; for (const q of [-1, 1]) { const [a, b] = this.p(q * -3.4, -4.15); solid(a - .4, b - .4, a + .4, b + .4, y + 2); } for (const [a, b] of [[-s, -s], [s, -s], [-s, s], [s, s]]) { const [e, f] = this.p(a, b); solid(e - .13, f - .13, e + .13, f + .13, y + .9); } void R;
  }
  /** a place on the square: u to the teacher's left, v in front of them */
  p(u, v) { const [x, z, h] = this.T.at; return [x + cos(h) * u + sin(h) * v, z - sin(h) * u + cos(h) * v]; }
  knows(k) { return !!this.S.arts[k]; }
  // ================= them =================
  show(on) {
    if (!on) { if (this.men) { for (const a of this.men) a.off(); this.men = null; } return; } if (this.men) return; const T = this.T, h = T.at[2], mk = (l, u, v, y) => { const a = new Actor(this.scene, l, ...this.p(u, v), y); a.home = [...this.p(u, v), y]; a.tilt = 0; a.fd = 1; a.pt = 0; return a; };
    this.men = [mk(T.look, 0, -1.2, h), mk(T.kit[0], -1.5, 2.6, h + PI), mk(T.kit[1], 1.5, 2.6, h + PI)]; this.rest1();
  }
  rest1() { const T = this.T, [t, a, b] = this.men; T.form ? base(t.m, T.form) : (base(t.m, null), idle(t.m, CALM, 5)); for (const k of [a, b]) base(k.m, T.kform); for (const k of [t, a, b]) if (k.m.A) k.m.A.bt = 0; }
  who() { const a = this.men[0]; return { name: this.T.n, zh: this.T.zh, x: a.x, z: a.z, y: a.y + 1.5, a }; }
  // ================= what E does =================
  action() { const f = this.walk.foot, S = this.S, a = this.men?.[0]; if (!a || this.les || this.demo || !S.foot || S.mode !== 'ride' || S.film > 0 || f.room || this.jobs.fighting || this.law.heat) return null; const d = hyp(a.x - f.x, a.z - f.z); return d < 2.1 ? { id: 'teach', x: a.x, z: a.z, d } : null; }
  text() { return `Talk to ${this.T.n}`; }
  do() {
    const P = this.who(), J = this.jobs, T = this.T, m = P.a.m, me = this.S.arts; P.a.face = atan2(this.walk.foot.x - P.x, this.walk.foot.z - P.z); base(m, null); J.look?.(P); const left = Object.keys(T.moves).filter(k => !me[k]);
    const menu = () => { J.look?.(P); J.choose(P, pick(T.ask), [...left.map(k => [`${ARTS[k].n}, ${this.money(T.moves[k])}`, () => this.pay(k, P)]), ['Not tonight', () => this.free()]]); };
    if (!left.length) { act(m, 'bow'); return J.talk(P, [T.done], () => this.free()); } if (!me['m_' + CITY]) return J.talk(P, T.hi, () => { me['m_' + CITY] = 1; store({ arts: me }); menu(); }); act(m, 'yes'); menu();
  }
  free() { const a = this.men?.[0]; if (!a) return; a.face = a.home[2]; this.rest1(); }
  pay(k, P) {
    const S = this.S, c = this.T.moves[k]; if (S.money < c) { this.ui.toast(this.T.n, pick(['You haven\'t got it. Go and earn it, and mind your ribs.', `It's ${this.money(c)}. I have to eat too.`]), 5000); this.free(); return; } if (this.jobs.crew?.on?.length) { this.ui.toast(this.T.n, 'You\'ve got people waiting for you. Finish that first.', 5000); this.free(); return; }
    S.money -= c; this.snd.cash?.(); act(this.walk.foot.m, 'give'); act(P.a.m, 'take'); this.paid = c; this.jobs.look?.(P); this.jobs.talk(P, [this.T.say[k]], () => this.start(k)); this.save();
  }
  // ================= they show you =================
  start(k) {
    const [t, a, b] = this.men, h = this.T.at[2], far = k === 'fling' || k === 'knee', at = this.p(0, far ? 3.4 : -.1); base(t.m, null); for (const q of [a, b]) base(q.m, null); t.face = h; a.path = null; a.go([[a.x, a.z], at], 2.6); a.face = h + PI; b.face = atan2(at[0] - b.x, at[1] - b.z);
    this.demo = { k, t: -1.15, i: 0 }; const f = this.walk.foot, [ox, oz] = this.T.at, u = (f.x - ox) * cos(h) - (f.z - oz) * sin(h), r = u < 0 ? -1 : 1, C = this.p(0, far ? 1.3 : -.65), A = this.p(-r * (far ? 6 : 4.3), far ? 2.4 : .9), B = this.p(-r * (far ? 5.2 : 3.5), far ? 2 : .4), y = t.y, [x, z] = this.p(r * 3, far ? 1.3 : -.4); f.place(x, z, atan2(C[0] - x, C[1] - z)); this.film([A[0], y + 1.5, A[1]], [B[0], y + 1.3, B[1]], [C[0], y + .95, C[1]], far ? 44 : 40, 4.6); this.panel(ARTS[k].n, 'Watch', 0, 0);
  }
  play(n, who) {
    const a = this.men[who], o = this.men[1 - who], m = a.m, w = atan2(o.x - a.x, o.z - a.z);
    if (n === 'down') { a.fall = 1; a.fd = 1; fall(m, 1); a.vx = -sin(a.yaw) * 1.6; a.vz = -cos(a.yaw) * 1.6; this.snd.thud?.(.7); } else if (n === 'up') { a.fall = 0; rise(m); } else if (n === 'thud') { this.snd.thud?.(1); this.snd.hit?.(4); struck(m); } else if (n === 'hurt') { struck(m); this.snd.hit?.(4); this.snd.thud?.(.8); } else if (n === 'hit' || n === 'hitl') { a.pt = .26; a.ps = n === 'hit' ? 10 : 11; act(m, n === 'hit' ? 'jabR' : 'jabL'); this.snd.whoosh?.(); }
    else if (n === 'near') { a.path = null; a.vx = sin(w) * 3.4; a.vz = cos(w) * 3.4; } else if (n === 'kneel1') { a.path = null; a.v = 0; a.m.walk(.06); a.amp = .06; a.vx = sin(w) * 2.4; a.vz = cos(w) * 2.4; a.hop = .4; act(m, n); this.snd.whoosh?.(); } else if (n === 'run') { const d = hyp(o.x - a.x, o.z - a.z) - 1.15; a.go([[a.x, a.z], [a.x + sin(w) * d, a.z + cos(w) * d]], 6.4); a.v = 3; } else { act(m, n); if (n === 'spin' || n === 'sweepk') a.tn = { t: 0, T: n === 'spin' ? .37 : .56, k: n === 'spin' ? -1 : 1 }; if (n === 'fling') this.shot = { t: -.2, T: .26 }; if (n !== 'form' && n !== 'block') this.snd.whoosh?.(); }
  }
  // ================= you do it =================
  spar(k) {
    const [t, a, b] = this.men, B = this.brawl, f = this.walk.foot, T = this.T; t.path = null; const back = this.p(0, -3.6); t.go([[t.x, t.z], back], 2.4); t.face = T.at[2]; const o = { spar: 1, n: 2, now: 1, x: f.x, z: f.z, tough: 90, who: T.n, say: `${this.how(k)}. Go on.`, kit: T.kit, spots: [a, b].map(q => ({ x: q.x, z: q.z })), done: null };
    for (const q of [a, b]) q.m.visible = false; act(f.m, 'neck'); B.set(o); B.e.forEach((e, i) => { e.yaw = [a, b][i].yaw; }); this.les = { k, n: 0, o, t: 0, hp: B.hp }; B.melee.arts.try = k; this.panel(ARTS[k].n, this.how(k), 0, ARTS[k].need);
  }
  how(k) { return this.say(ARTS[k].how, ARTS[k].tap); }
  did(k) { const L = this.les; if (!L || L.k !== k || L.end) return; L.n++; this.snd.note?.(520 + L.n * 90, .16, 0, 'triangle', .5); this.panel(ARTS[k].n, this.how(k), L.n, ARTS[k].need); if (L.n >= ARTS[k].need) L.end = 1.3; else this.ui.toast(this.T.n, pick(GOOD), 2200); }
  panel(n, how, i, of) { const b = this.box; b.classList.add('on'); b.children[0].textContent = n; b.children[1].textContent = how; b.children[2].innerHTML = Array.from({ length: of }, (_, q) => `<u class="${q < i ? 'on' : ''}"></u>`).join(''); }
  /** the students are the ones you were fighting, and they're standing where they stopped */
  stop() {
    const B = this.brawl, L = this.les; this.les = null; this.box.classList.remove('on'); B.melee.arts.try = null; if (this.men) [this.men[1], this.men[2]].forEach((a, i) => { const e = B.src === L.o ? B.e[i] : null; if (e) { a.x = e.x; a.z = e.z; a.yaw = e.yaw; a.y = e.y ?? a.y; a.tilt = e.tilt; a.fd = e.fd || 1; if (a.tilt > .3) rise(a.m); } a.fall = 0; a.m.visible = true; a.amp = -1; a.step(0); a.back = 1.6; }); if (B.src === L.o) { B.on = false; B.rest(); B.end(); } const t = this.men?.[0]; if (t) t.back = 2.2;
  }
  win() {
    const k = this.les.k, S = this.S, T = this.T; this.stop(); S.arts[k] = 1; store({ arts: S.arts }); this.record?.()?.add('arts'); this.snd.cheer?.(); this.ui.card?.(T.zh, ARTS[k].n, 'You know this now'); if (this.men) { for (const a of this.men) act(a.m, 'bow', { wait: .4 }); } act(this.walk.foot.m, 'bow', { wait: .3 }); const n = Object.keys(T.moves).filter(q => !S.arts[q]).length; setTimeout(() => this.ui.toast(T.n, n ? 'That one\'s yours. Come back when you want the next.' : T.done, 6500), 2600); this.save();
  }
  /** you walked off, or somebody else turned up */
  leave() { const r = this.record?.(); this.S.money += this.paid || 0; if (r?.cash !== undefined) r.cash += this.paid || 0; this.paid = 0; this.stop(); this.ui.toast(this.T.n, 'We weren\'t finished. Here, take your money back.', 5000); }
  off() { this.demo = null; if (this.les) this.stop(); this.box.classList.remove('on'); }
  // ================= every frame =================
  step(dt) {
    const f = this.walk.foot, w = this.S.foot ? f : this.rider, [x, z] = this.T.at, d = hyp(w.x - x, w.z - z); this.show(this.S.mode !== 'title' && d < (this.men ? 95 : 85) || !!this.les); this.set3.visible = d < 170; if (!this.men) return; const D = this.demo, L = this.les;
    if (D) { D.t += dt; const S = SHOW[D.k]; if (D.t < 0 && this.men[1].path === null) this.men[1].turn(this.T.at[2] + PI, dt, 9); while (D.i < S.length && this.at1(S, D.i)[0] <= D.t) { const [, q, n] = this.at1(S, D.i++); this.play(n, q); } if (D.t > 3.3 && !(this.S.film > 0)) { this.demo = null; this.spar(D.k); } }
    if (this.shot) { const q = this.shot; q.t += dt; if (q.t > 0) { const [t, a] = this.men, u = min(1, q.t / q.T); if (!q.m) { q.m = new THREE.Mesh(gunGeo('pipe'), this.mats.c); this.scene.add(q.m); } q.m.position.set(t.x + (a.x - t.x) * u, t.y + 1.5 - u * .25, t.z + (a.z - t.z) * u); q.m.rotation.set(u * 9, t.yaw, 0, 'YXZ'); if (u >= 1) { this.scene.remove(q.m); this.shot = null; this.snd.clack?.(); } } }
    if (L) { const B = this.brawl; L.t += dt; if (L.end > 0) { if ((L.end -= dt) <= 0) { this.win(); return; } } else if (B.src !== L.o || !B.on && L.t > 1 || d > 24 || !this.S.foot) { this.leave(); return; } if (B.hp <= 2 && !L.low) { L.low = 1; this.ui.toast(this.T.n, pick(OUCH), 2600); } if (B.hp > 3) L.low = 0; if (B.hp < B.max() && (L.r = (L.r || 0) + dt) > 3.2) { L.r = 0; B.hp++; } if (L.k === 'fling' && !B.melee.w && !B.melee.items.length && !B.melee.arts.fly.length && (L.g = (L.g || 0) + dt) > .8) { L.g = 0; const t = this.men[0], a = atan2(f.x - t.x, f.z - t.z); act(t.m, 'lob'); B.melee.drop('pipe', t.x + sin(a), t.z + cos(a), t.y, sin(a) * 9, cos(a) * 9); } this.men[0].face = atan2(f.x - this.men[0].x, f.z - this.men[0].z); }
    for (const [i, a] of this.men.entries()) {
      if (L && i) continue; a.step(dt); if (a.pt > 0) { a.pt = max(0, a.pt - dt); a.m.walk(a.pt > 0 ? a.ps + clamp(sin((1 - a.pt / .26) * PI), 0, .99) : .06); a.amp = .06; } if (a.vx || a.vz) { a.x += a.vx * dt; a.z += a.vz * dt; const k = Math.exp(-4 * dt); a.vx *= k; a.vz *= k; if (Math.abs(a.vx) + Math.abs(a.vz) < .02) a.vx = a.vz = 0; } if (a.hop > 0) { a.hop = max(0, a.hop - dt); a.m.position.y += sin((1 - a.hop / .4) * PI) * .42; } a.tilt = a.fall ? min(1.52, a.tilt + dt * (1.4 + a.tilt * 5)) : damp(a.tilt, 0, 6, dt); if (a.tn) { a.tn.t += dt; const k = min(1, a.tn.t / a.tn.T); a.ty = a.tn.k * PI * 2 * k * k * (3 - 2 * k); if (k >= 1) { a.tn = null; a.ty = 0; } }
      if (a.tilt > .002 || a.ty || a.tl) { a.tl = a.tilt > .002 || !!a.ty; a.m.rotation.set(-a.tilt * a.fd, a.yaw + (a.ty || 0), 0, 'YXZ'); a.m.position.y += sin(a.tilt) * .14; }
      if (a.back > 0 && (a.back -= dt) <= 0) { const [hx, hz, hy] = a.home; if (hyp(hx - a.x, hz - a.z) > .3) { a.face = hy; a.go([[a.x, a.z], [hx, hz]], 1.5); a.onEnd = () => { a.onEnd = null; a.face = hy; if (!this.demo && !this.les) this.rest1(); }; } else { a.face = hy; if (!this.demo && !this.les) this.rest1(); } }
    }
  }
  at1(S, i) { return (this.srt ||= new Map()).get(S)?.[i] || (this.srt.set(S, [...S].sort((a, b) => a[0] - b[0])), this.srt.get(S)[i]); }
  marks() { const [x, z] = this.T.at, w = this.S.foot ? this.walk.foot : this.rider; return hyp(w.x - x, w.z - z) < 130 && Object.keys(this.T.moves).some(k => !this.S.arts[k]) ? [[x, z, this.T.c, '拳']] : []; }
  /** the list in your record */
  page(b, el) {
    b.append(el('p', 'hn', 'Moves')); for (const c in TEACH) for (const k in TEACH[c].moves) { const A = ARTS[k], ok = this.S.arts[k], r = el('div', 'gr sk' + (ok ? ' ok' : '')), p = el('p'); p.append(el('b', '', A.n), el('span', '', ok ? `${this.how(k)}. ${A.what}` : `${TEACH[c].n} teaches it in ${c[0].toUpperCase() + c.slice(1)}. ${TEACH[c].place}.`)); r.append(p, el('strong', '', ok ? 'Yours' : this.money(TEACH[c].moves[k]))); b.append(r); }
  }
}
void angDiff;

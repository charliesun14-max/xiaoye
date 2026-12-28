// Things that happen in the street whether you're there or not. A thief, a stalled car, a police chase, a procession. You can step in, or keep walking.
// Each one is a generator that runs a frame at a time: *name(E) { ...; yield; }. E.dt is the time that passed. this.act = { t, x, z, f } is what the E key offers.
import { THREE, GB, clamp, damp, angDiff, rng, col } from './core.js';
import { CITY } from './where.js';
import { FLEET } from './fleet.js';
import { act, base, struck } from './acts.js';
import { Actor, Prop, spot, walkway, randomLook, clearAt, ground, along, lengthOf } from './actors.js';
import { Auto, outset, onward } from './auto.js';
import { heightAt } from './plan.js';
import { Moments, MOMENTS } from './moments.js';
import { Regulars } from './regulars.js';
import { Echoes } from './echoes.js';

const { sin, cos, PI, hypot: hyp, random, atan2 } = Math, pick = a => a[random() * a.length | 0], rnd = (a, b) => a + random() * (b - a), r0 = rng(Date.now() & 65535), look = o => ({ ...randomLook(r0), ...o }), by = o => o[CITY];
const COP = { hair: '#17141a', shirt: '#2a3a5c', pants: '#1c222c', cap: '#1c2a48', sleeve: 1 };
const SAY = {
  bag: ['My bag! Stop him!', 'Thief! Somebody stop him!', 'He\'s got my bag! Stop!'], lost: ['He\'s gone. My whole month\'s pay was in there. ...Thank you for trying.', 'Forget it. He\'s gone. My son\'s picture was in that bag.'], thanks: ['You ran after him? Nobody runs after them. Here, please take this.', 'You got it back. I had the rent in there. Please, take something.', 'Oh, thank you. Thank you. I thought everybody was just going to stand there and film it.'],
  give: ['All right! All right. Take it. Don\'t call anybody.', 'Okay, okay! I give up. I haven\'t eaten since yesterday.', 'Get off me! Take the bag, just take it!'], free: ['...Why? ...All right. Thanks.', 'You\'re letting me go? ...I won\'t do it here again.'], hand: ['Please. I\'ve got a kid. Please.', 'They\'ll put me away for this. You know that.'],
  mine: 'That man who bumped into you just took your money. He\'s running!', back: ['Take it! It\'s all there. You run fast.', 'All right, here! How was I supposed to know who you are?'], away: 'He got away with it.',
  stall: ['It just died on me. Right here, of course.', 'Come on. Not tonight. Please, not tonight.', 'My wife told me to sell it. She told me twice.'], push: ['You\'d do that? Thank you. On three.', 'Would you? I\'ll steer. You push.'], go: ['It\'s running! Here, for a drink. No, take it. Four people walked past me.', 'Ha! Thank you. Get yourself something to eat.', 'You\'re a good kid. Tell your mother I said so.'],
  bout: ['Say it again! Say it to my face!', 'You owe me eleven months! Eleven!', 'Don\'t you ever talk about my sister!', 'I trusted you with the shop!'], crowd: ['Somebody stop them.', 'Leave them. It\'s been coming for years.', 'I\'m filming this.', 'They used to be best friends.'], part: ['...All right. All right, I\'m done. I\'m done.', 'He started it. ...Ask anybody. He started it.', 'We\'ve been friends for twenty years. Look at us.'],
  photo: ['Excuse me! Could you take our picture? With all the lights behind us.', 'Sorry, could you take one of the two of us?'], shot: ['Oh, that\'s lovely. Thank you!', 'Look at that. We look happy. Thank you.', 'One day we\'ll look at this and miss being this cold.'],
  drunk: ['I\'m fine. I\'m waiting for the ground to stop.', 'She said don\'t come home. So I\'m not home. See?', 'They let nine of us go today. We went for one drink.'], cab: ['You\'re a good person. I love this person!', 'Home? ...Yes. Home. Thank you.'], wife: 'You don\'t know me. A driver brought my husband home and said somebody paid for the ride. Thank you. I had the phone in my hand, calling hospitals.',
};
const PARADE = {
  taipei: { n: 'A temple procession', say: ['Mazu\'s going out to see her neighborhood tonight.', 'Every year since my grandfather was a boy.', 'Mind the firecrackers!'], c: ['#c8281c', '#e8b02a'] },
  seoul: { n: 'A candlelight march', say: ['They\'re tearing down our building in the spring.', 'Forty years we\'ve worked on this street.', 'We just want somebody to look.'], c: ['#2b3040', '#5a6068'] },
  shanghai: { n: 'A wedding party', say: ['Sister, don\'t cry! You\'ll ruin your makeup!', 'They met in the lane they\'re pulling down.', 'Drink! Everybody drinks!'], c: ['#b81c24', '#e8b02a'] },
};
const geos = {}, G1 = (k, f) => geos[k] ||= (() => { const g = new GB(); f(g); return g.build(); })();
const lantern = c => G1('lan' + c, g => { g.limb([.2, .95, .3], [.2, 2.25, .5], .014, .012, col('#4a2f1c')); g.limb([.2, 2.25, .5], [.2, 2.12, .72], .008, .008, col('#4a2f1c')); g.ball(.2, 1.88, .72, .17, col(c), 1.5, undefined, 1.15); g.cyl(.2, 2.04, 2.09, .72, .07, .07, 10, col('#e8b02a')); g.cyl(.2, 1.66, 1.7, .72, .07, .07, 10, col('#e8b02a')); g.limb([.2, 1.66, .72], [.2, 1.46, .72], .012, .02, col('#e8b02a')); });
const flag = c => G1('flag' + c, g => { g.limb([.2, .9, .3], [.2, 2.7, .42], .015, .012, col('#3a2a1c')); const q = (y, w) => [.2 + w, y, .4 + y * .008]; g.quad(q(1.85, 0), q(2.0, .62), q(2.35, .62), q(2.65, 0), undefined, col(c), .12); g.quad(q(2.65, 0), q(2.35, .62), q(2.0, .62), q(1.85, 0), undefined, col(c), .12); });
const candle = () => G1('candle', g => { g.cyl(.2, 1.0, 1.1, .36, .035, .045, 10, col('#e8e4da'), .3); g.ball(.2, 1.15, .36, .022, col('#ffb04a'), 5, undefined, 1.7, 8); });
const drum = () => G1('drum', g => { g.cyl(0, .92, 1.22, .42, .25, .25, 20, col('#a81c18')); g.cyl(0, 1.22, 1.235, .42, .24, .24, 20, col('#e8dcc0')); g.cyl(0, 1.19, 1.24, .42, .262, .262, 20, col('#d8a02a')); });
const shrine = () => G1('shrine', g => { for (const s of [-1, 1]) g.limb([s * .46, 1.36, -1.7], [s * .46, 1.36, 1.7], .035, .035, col('#7a1c14')); g.cube(0, 1.42, 0, 1.0, .14, 1.0, col('#8a1f16')); g.cube(0, 1.78, 0, .74, .6, .74, col('#c02418'), .1); g.cube(0, 1.8, .375, .44, .44, .02, col('#ffc24a'), 1.8); g.cube(0, 1.78, .39, .16, .3, .03, col('#2a1410')); for (const s of [-1, 1]) for (const z of [-1, 1]) g.limb([s * .43, 1.48, z * .43], [s * .43, 2.1, z * .43], .028, .028, col('#e0a82a')); for (let i = 0; i < 4; i++) { const w = 1.24 - i * .27; g.cube(0, 2.13 + i * .085, 0, w, .09, w, col(i % 2 ? '#e0a82a' : '#a81c18'), i % 2 ? .25 : .05); } g.ball(0, 2.52, 0, .08, col('#ffc24a'), .9); for (const s of [-1, 1]) for (const z of [-1, 1]) { g.limb([s * .56, 2.12, z * .56], [s * .68, 2.26, z * .68], .024, .01, col('#e0a82a')); g.ball(s * .6, 1.98, z * .6, .07, col('#ff5a2a'), 2.2, undefined, 1.2, 8); } });

export class Events {
  /** c: S ui snd scene cam world walk rider drive traffic law jobs brawl chaser runs street taxi money mat goal() */
  constructor(c) { Object.assign(this, c, { A: [], out: [], V: [], P: [], g: null, t: 22, last: [], act: null, dt: 0 }); }
  // ================= who, where =================
  get me() { return this.S.foot ? this.walk.foot : this.rider; }
  dist(a) { const m = this.me; return hyp(a.x - m.x, a.z - m.z); }
  /** is it on the screen, more or less */
  seen(a) { const c = this.cam.position, d = this.cam.getWorldDirection(this.v ||= new THREE.Vector3()), x = a.x - c.x, z = a.z - c.z, l = hyp(x, z) || 1; return l < 9 || (x * d.x + z * d.z) / l > .5; }
  /** someone new, never popping up in front of you: they come round a corner or they've been there all along */
  one(l, x, z, yaw = 0) { const a = new Actor(this.scene, l, x, z, yaw); a.tl = (l.h || 1) * 1.98; this.A.push(a); return a; }
  /** a place on the pavement ahead of you */
  near(r1, r2, front = 1) { const m = this.me, c = this.cam.getWorldDirection(new THREE.Vector3()); let b = null, bs = 1e9; for (let i = 0; i < 24 && (i < 10 || !b); i++) { if (i === 12) { r2 *= 1.5; r1 *= .8; } const [x, z] = spot(m.x, m.z, r1, r2, random() * 1e6 | 0), d = hyp(x - m.x, z - m.z), k = ((x - m.x) * c.x + (z - m.z) * c.z) / (d || 1); if (d < r1 * .7 || d > r2 * 1.25 || !clearAt(x, z, .5)) continue; const s = Math.abs(k - (front ? .8 : 0)) * 20 + random() * 3; if (s < bs) { bs = s; b = [x, z]; } } return b; }
  say(a, t, far = 26) { this.street.shout?.(() => [a.x, a.y + a.tl, a.z], t, far); }
  toast(w, t, ms = 5600) { this.ui.toast(w, t, ms); }
  pay(n) { this.S.money += n; this.snd.cash?.(); this.ui.pop('+' + this.money(n)); }
  hang(a, g) { const m = new THREE.Mesh(g, this.mat); m.frustumCulled = false; a.m.add(m); return m; }
  *wait(s) { while ((s -= this.dt) > 0) yield; }
  *talk(name, text, opts) { const S = this.S; let r = -1; S.mode = 'talk'; this.world.frozen = true; this.hud(false); this.ui.choose(name, '', text, opts, i => { r = i; S.mode = 'ride'; this.world.frozen = false; this.hud(true); }); while (r < 0) yield; return r; }
  // ================= when =================
  calm() { const S = this.S, f = this.walk.foot; return S.mode === 'ride' && !this.world.frozen && !(S.film > 0) && !this.jobs.fighting && !this.law.heat && !this.chaser.on && !this.runs?.on && !this.jobs.job?.('op') && !this.taxi?.on && !(S.foot && f.room && !f.room.street) && !(this.rider.car && !S.foot && this.rider.car.q.med !== 'road'); }
  clear() { const g = this.goal?.(), m = this.me; return this.calm() && !(g && hyp(g.x - m.x, g.z - m.z) < 55) && !this.jobs.riot; }
  start(k) {
    const F = Math.abs(this.me.v) < 7 && this.S.foot, L0 = k ? [k] : (F ? ['snatch', 'lifted', 'stall', 'bout', 'photo', 'drunk', 'pursuit', 'racers', 'parade', ...MOMENTS] : ['pursuit', 'racers', 'parade', 'stall', 'bout', 'snatch']).filter(q => q !== 'lifted' || this.S.money > 260), L1 = L0.filter(q => !this.last.includes(q)), L = k || L1.length ? k ? L0 : L1 : L0.filter(q => !this.last.slice(-3).includes(q)); /* a long drive has seen all of them */ const n = !k && F && this.last.at(-1) !== 'echo' && random() < .34 && this.owed().length ? 'echo' : !k && F && this.last.at(-1) !== 'regular' && random() < .36 && this.due().length ? 'regular' : pick(L); this.last = [...this.last, n].slice(-8); this.k = n; this.g = this[n](this); this.age = 0;
  }
  finish() { this.act = null; for (const a of this.A) { a.lt = 0; this.out.push(a); if (!a.stay) { base(a.m, null); this.leave(a); } } this.A = []; for (const V of this.V) if (!V.gone1) { V.job = V.auto ? 1 : 0; V.lt = 0; this.outV.push(V); } this.V = []; for (const p of this.P) p.off?.(); this.P = []; this.g = null; this.k = null; this.t = rnd(34, 62); }
  outV = [];
  leave(a, sp = 1.4) { const to = spot(a.x, a.z, 45, 90, random() * 1e6 | 0); a.go(walkway(a.x, a.z, to[0], to[1], random() < .5 ? 1 : -1), sp); }
  shade(sh, near) { for (const l of [this.A, this.out]) for (const a of l) if (a.m.visible && near(a.x, a.z)) sh.add(a.x, a.y, a.z, 0, .75, .75); }
  reset() { this.g?.return?.(); for (const a of [...this.A, ...this.out]) a.off(); for (const p of this.P) p.off?.(); for (const V of [...this.V, ...this.outV]) if (this.drive.list.includes(V)) this.drive.drop(V); this.A = []; this.out = []; this.P = []; this.V = []; this.outV = []; this.g = null; this.act = null; this.k = null; this.t = 25; }
  step(dt) {
    this.dt = dt; this.age0 = (this.age0 || 0) + dt; this.at = null; const S = this.S; if (this.g) { this.age += dt; const o = this.A[0] || this.V[0]; if (this.jobs.fighting && !this.mine || this.law.heat || this.S.film > 0 || o && this.dist(o) > 165 || this.age > 150) { this.g.return?.(); this.finish(); } else { this.act = this.act?.keep ? this.act : null; const r = this.g.next(); if (r.done) this.finish(); } }
    else if (this.clear() && (this.t -= dt) < 0) { this.t = 9; this.start(); }
    const far = a => { const c = this.cam.position, d = hyp(a.x - c.x, a.z - c.z); return d > 95 || d > 26 && !this.seen(a); };
    for (const l of [this.A, this.out]) for (const a of l) { a.step(dt); this.body(a, dt); } for (const a of [...this.out]) if (far(a) || (a.lt += dt) > 90 && a.lt > 0 && !this.seen(a)) { a.off(); this.out.splice(this.out.indexOf(a), 1); } else if (!a.path && !a.stay && a.lt > 1 && a.v < .1) this.leave(a);
    for (const V of [...this.outV]) { V.lt += dt; if (!this.drive.list.includes(V) || V === this.drive.V) { this.outV.splice(this.outV.indexOf(V), 1); continue; } if (V.auto?.done) this.next(V); const d = hyp(V.x - this.cam.position.x, V.z - this.cam.position.z); if (V.auto && (d > 140 || d > 60 && !this.seen(V)) || !V.auto && d > 90) { this.drive.drop(V); this.outV.splice(this.outV.indexOf(V), 1); } }
    for (const p of this.P) p.step?.(dt, this.me);
  }
  /** they're solid: you can't walk through them, and they go down if you drive into them */
  body(a, dt) {
    const f = this.walk.foot, S = this.S, m = a.m; if (a.fell > 0) { a.fell -= dt; a.tk = damp(a.tk || 0, a.fell > .7 ? 1 : 0, a.fell > .7 ? 9 : 5, dt); m.rotation.set(-1.52 * a.tk, a.yaw, 0, 'YXZ'); m.position.y = a.y + .13 * a.tk; if (a.fell <= 0) { m.rotation.set(0, a.yaw, 0); a.tk = 0; } return; }
    if (S.foot) { if (f.room && !f.room.street || Math.abs(f.y - a.y) > 1.5) return; const dx = f.x - a.x, dz = f.z - a.z, d = hyp(dx, dz); if (d < .56 && d > .01 && !f.lp) { f.x += dx / d * (.56 - d); f.z += dz / d * (.56 - d); } return; }
    const r = this.rider, dx = a.x - r.x, dz = a.z - r.z, s = sin(r.h), c = cos(r.h), l = Math.abs(dx * c - dz * s), h = Math.abs(dx * s + dz * c); if (Math.abs(r.v) > 2.5 && l < (r.w || .7) / 2 + .3 && h < (r.l || 1.9) / 2 + .3 && Math.abs((r.y || 0) - a.y) < 1.5) { a.fell = 4.2; a.path = null; a.v = 0; struck(m); this.snd.thud?.(.6); this.snd.yelp?.(); r.v *= .8; this.law.call(1); }
  }
  /** a mark on the map, once you're close enough to have noticed */
  marks() { const o = this.at || this.A[0] || this.V[0]; return this.g && o && this.k !== 'lifted' && this.dist(o) < 95 ? [[o.x, o.z, '#ffd31c', '!']] : []; }
  action() { const A = this.act; if (!A || !this.S.foot || this.S.mode !== 'ride') return null; const f = this.walk.foot; if (hyp(A.x - f.x, A.z - f.z) > (A.r || 1.9)) return null; return { id: 'event', d: 0 }; }
  text() { return this.act?.t || ''; }
  do() { const f = this.act?.f; this.act = null; f?.(); }
  /** offer something this frame. Gives true on the frame it's taken */
  offer(o) { const k = o.t; if (this.took === k) { this.took = null; return true; } this.act = { ...o, f: () => { this.took = k; } }; return false; }
  // ================= cars =================
  car(k, c, T, o, l) { const [x, z] = T.P[0], q = T.P[Math.min(3, T.P.length - 1)], V = this.drive.add(k, c, x, z, atan2(q[0] - x, q[1] - z)); V.job = 1; V.at = null; V.root.visible = true; this.drive.man(V, l || look({})); const a = new Auto(this.drive, V, T, o); a.to(T); V.v = a.v = (o.v || 12) * .8; this.V.push(V); return V; }
  /** on to somewhere else, still going */
  next(V) { if (V.nt > this.age0) return true; V.nt = this.age0 + .6; let T = V.after?.length ? V.after.shift() : null; for (let i = 0; i < 12 && !T; i++) { const a = V.h + rnd(-1, 1), d = rnd(120, 260), q = onward(V, clamp(V.x + sin(a) * d, -335, 285), clamp(V.z + cos(a) * d, -250, 255), 0); if (q && q.L > 70) T = q; } if (!T) return false; V.auto.to(T); V.auto.o.thru = 1; V.fan?.after.push(T); return true; }
  road(d1 = 100, d2 = 220, p) { const m = this.me, c = this.cam.getWorldDirection(new THREE.Vector3()); return outset(p ? p[0] : m.x + c.x * 14, p ? p[1] : m.z + c.z * 14, { x: this.cam.position.x, z: this.cam.position.z, dx: c.x, dz: c.z }, d1, d2); }
  // ================= what can happen =================
  /** he pulls a bag off a woman's shoulder and runs */
  *snatch() {
    const p = this.near(17, 32); if (!p) return; const w = this.one(look({ long: 1, cap: undefined }), p[0], p[1], random() * 6), a = random() * 6; let x = p[0] + sin(a) * 9, z = p[1] + cos(a) * 9; if (!clearAt(x, z, .5)) [x, z] = spot(p[0], p[1], 5, 14, 7); const th = this.one({ hair: '#17141a', shirt: '#2c3038', pants: '#23252c', cap: '#17191d', sleeve: 1 }, x, z, 0); base(w.m, 'carry', { prop: 'bag' }); yield* this.wait(1.2);
    th.go([[th.x, th.z], [w.x + sin(th.yaw) * .5, w.z + cos(th.yaw) * .5]], 3.4); while (hyp(th.x - w.x, th.z - w.z) > .9 && th.path) yield; act(th.m, 'take'); struck(w.m); base(w.m, null); base(th.m, 'carry', { prop: 'bag' }); this.snd.yelp?.(); w.face = atan2(th.x - w.x, th.z - w.z); this.say(w, pick(SAY.bag), 60); this.toast('A woman', pick(SAY.bag), 4200); const got = yield* this.run(th); act(w.m, 'point');
    if (!got) { this.toast('The woman', pick(SAY.lost)); return; } const r = yield* this.caught(th, pick(SAY.give));
    base(th.m, null); base(this.walk.foot.m, 'carry', { prop: 'bag' }); this.S.phone = 1; if (r === 0) { this.toast('The thief', pick(SAY.free), 3600); this.leave(th, 2.4); } else { this.toast('The thief', pick(SAY.hand), 3600); base(th.m, 'yield'); } const done = () => { this.S.phone = 0; if (this.S.foot) base(this.walk.foot.m, null); };
    let t = 80, rt = 0; try { while ((t -= this.dt) > 0) { const d = this.dist(w); this.at = w; if ((rt -= this.dt) < 0 && d > 6) { rt = 5; w.go(walkway(w.x, w.z, this.me.x, this.me.z), 3.2); } if (d < 3) { w.path = null; w.face = atan2(this.me.x - w.x, this.me.z - w.z); if (this.offer({ t: 'Give her the bag', x: w.x, z: w.z, r: 2.6 })) { act(this.walk.foot.m, 'give'); act(w.m, 'take'); yield* this.wait(.7); done(); base(w.m, 'carry', { prop: 'bag' }); this.toast('The woman', pick(SAY.thanks)); act(w.m, 'bow'); yield* this.wait(1); this.pay(180); this.record?.('help', 1); yield* this.wait(1.4); return; } } yield; } } finally { done(); }
  }
  /** and sometimes it's you */
  *lifted() {
    const f = this.walk.foot, m = this.cam.getWorldDirection(new THREE.Vector3()); let x = f.x - m.x * 7, z = f.z - m.z * 7; if (!clearAt(x, z, .5)) { const p = spot(f.x, f.z, 6, 16, 5); [x, z] = p; } const th = this.one({ hair: '#2a1c18', shirt: '#4a4438', pants: '#23252c', sleeve: 1 }, x, z, 0); let t = 9; while (this.dist(th) > .85 && (t -= this.dt) > 0) { if (!this.S.foot || f.room && !f.room.street) return; th.path = null; const h = atan2(f.x - th.x, f.z - th.z), v = Math.max(3, f.v + 1.4); th.turn(h, this.dt); th.v = v; th.x += sin(h) * v * this.dt; th.z += cos(h) * v * this.dt; yield; } if (t <= 0) return;
    act(f.m, 'jolt'); this.snd.thud?.(.3); const n = Math.min(300, Math.round(this.S.money * .15 / 10) * 10); this.S.money -= n; this.ui.pop(`−${this.money(n)}`); this.toast('A passer-by', SAY.mine, 5200); const got = yield* this.run(th); if (!got) { this.toast('A passer-by', SAY.away, 3600); return; } this.S.money += n; act(f.m, 'take'); act(th.m, 'give'); this.snd.cash?.(); this.ui.pop('+' + this.money(n)); this.toast('The pickpocket', pick(SAY.back), 4200); this.record?.('help', 1); yield* this.wait(1.6); this.leave(th, 2.2); yield* this.wait(.5);
  }
  /** he runs. True if you catch him */
  *run(th) {
    const m = this.me; let b = null, bs = -1e9; for (let i = 0; i < 7; i++) { const q = spot(th.x, th.z, 95, 170, random() * 1e6 | 0), P = walkway(th.x, th.z, q[0], q[1], random() < .5 ? 1 : -1), e = along(P, 9), s = hyp(e[0] - m.x, e[1] - m.z) + Math.min(130, lengthOf(P)) * .15; if (s > bs) { bs = s; b = P; } } th.go(b, 6.6); let t = 0;
    while (true) { t += this.dt; const d = this.dist(th); th.sp = clamp(6.9 - t * .09, 4.6, 6.9) * (d > 34 ? .7 : 1); if (!th.path && t > 2 || d > 78 || t > 60) return false; if (th.fell > 0) return true; this.at = th; if (t > 1.6 && d < 2.1 && this.S.foot && this.offer({ t: 'Grab him', x: th.x, z: th.z, r: 2.2 })) { const f = this.walk.foot; f.h = f.yaw = atan2(th.x - f.x, th.z - f.z); act(f.m, 'grip'); struck(th.m); th.path = null; th.v = 0; this.snd.thud?.(.5); th.face = atan2(f.x - th.x, f.z - th.z); return true; } yield; }
  }
  *caught(th, line) { th.path = null; while (th.fell > 0) yield; base(th.m, 'yield'); th.face = atan2(this.me.x - th.x, this.me.z - th.z); yield* this.wait(.5); return yield* this.talk('The thief', line, ['Give me the bag and go', 'Give me the bag. The police can have you']); }
  /** a dead engine at the kerb. Push it, and it goes */
  *stall() {
    const p = this.near(38, 66), T = p && this.road(60, 200, p); if (!T) return; const [x, z] = T.P.at(-1), q = T.P.at(-4) || T.P[0], h = atan2(x - q[0], z - q[1]), D0 = this.dist({ x, z }); if (D0 < 18 || this.seen({ x, z }) && D0 < 34) return; const k = pick(['sedan', 'sedan', 'van']), L = look({ h: 1 }), V = this.drive.add(k, pick(FLEET.c[k]), x, z, h); V.job = 1; V.at = null; V.sold = 1; V.root.visible = true; this.V.push(V); const s = sin(h), c = cos(h), [mx, mz] = V.side(-1, .5, V.l / 2 - .5), a = this.one(L, mx, mz, h + PI / 2); base(a.m, 'fix'); let t = 0, st = 0;
    while (true) {
      t += this.dt; if (random() < this.dt * 7) this.drive.puffs.up.add(V.x + s * (V.l / 2 - .6), V.y + 1.0, V.z + c * (V.l / 2 - .6), rnd(-.2, .2), rnd(.5, 1), rnd(-.2, .2), .3, .7, 2.2, .3, [.85, .87, .9]); const d = this.dist(V); if (d < 13 && !st) { st = 1; base(a.m, null); a.face = atan2(this.me.x - a.x, this.me.z - a.z); act(a.m, 'shrug'); this.say(a, pick(SAY.stall)); } if (d > 30 && st) { st = 0; base(a.m, 'fix'); a.face = h + PI / 2; }
      const bx = V.x - s * (V.l / 2 + .55), bz = V.z - c * (V.l / 2 + .55); if (this.offer({ t: 'Help push the car', x: bx, z: bz, r: 2.4 })) break; if (t > 100 && d > 50) return; yield;
    }
    const f = this.walk.foot; this.toast('The driver', pick(SAY.push), 3000); this.S.phone = 1; const [dx, dz] = V.side(1, .3, V.q.s[0][2]); a.go([[a.x, a.z], V.side(-1, .9, V.l / 2 + .8), V.side(1, .9, V.l / 2 + .8), [dx, dz]], 2.4); this.walk.ease?.(); let k1 = 0; const x0 = f.x, z0 = f.z, h0 = f.h; this.world.frozen = true; base(f.m, 'push');
    try {
      while (a.path) { k1 = Math.min(1, k1 + this.dt * 1.8); const bx = V.x - s * (V.l / 2 + .5), bz = V.z - c * (V.l / 2 + .5); f.x = x0 + (bx - x0) * k1; f.z = z0 + (bz - z0) * k1; f.h = h0 + angDiff(h0, h) * k1; f.v = k1 < 1 ? 1.4 : 0; yield; } this.drop(a); this.drive.man(V, L); let v = 0, g = 0;
      while (g < 11) { v = Math.min(2.3, v + this.dt * .7); g += v * this.dt; V.x += s * v * this.dt; V.z += c * v * this.dt; V.v = v; V.y = damp(V.y, heightAt(V.x, V.z) + .015, 12, this.dt); f.x = V.x - s * (V.l / 2 + .5); f.z = V.z - c * (V.l / 2 + .5); f.h = h; f.yaw += angDiff(f.yaw, h + .5) * Math.min(1, this.dt * 1.5); f.v = v; if (g > 6 && !this.cg) { this.cg = 1; this.snd.crank?.(); } yield; } this.cg = 0;
    } finally { this.world.frozen = false; this.S.phone = 0; base(f.m, null); f.v = 0; }
    V.sold = 0; for (let i = 0; i < 8; i++) this.drive.puffs.up.add(V.x - s * V.l / 2, V.y + .3, V.z - c * V.l / 2, -s * 2, .4, -c * 2, .2, 1, 1.2, .35, [.3, .3, .32]); this.toast('The driver', pick(SAY.go)); this.pay(120); this.record?.('help', 1); yield* this.wait(1.4); let T2 = null; for (let i = 0; i < 10 && !T2; i++) { const A = h + rnd(-.8, .8), q = onward(V, clamp(V.x + sin(A) * 200, -335, 285), clamp(V.z + cos(A) * 200, -250, 255), 0); if (q && q.L > 60) T2 = q; } if (T2) { const U = new Auto(this.drive, V, T2, { v: 12, thru: 1 }); U.to(T2); this.snd.horn?.(false, 6); }
  }
  drop(a) { a.off(); const i = this.A.indexOf(a); if (i >= 0) this.A.splice(i, 1); }
  /** two men who should know better, and everybody watching */
  *bout() {
    const p = this.near(20, 36); if (!p) return; const [x, z] = p, h = random() * 6, A = this.one(look({ h: 1, long: 0, bun: 0 }), x + sin(h) * .55, z + cos(h) * .55, h + PI), B = this.one(look({ h: .98, long: 0, bun: 0, hair: '#8d8784' }), x - sin(h) * .55, z - cos(h) * .55, h), W = []; for (let i = 0; i < 5; i++) { const a = h + .8 + i * 1.15, X = x + sin(a) * 3, Z = z + cos(a) * 3; if (clearAt(X, Z, .35)) { const w = this.one(look({}), X, Z, a + PI); W.push(w); if (i % 2) base(w.m, 'photo'); } } let t = 0, n = 0, sw = .6;
    while (true) {
      t += this.dt; sw -= this.dt; const near = this.dist(A) < 34; if (sw < 0) { const [q, o] = n++ % 2 ? [A, B] : [B, A]; act(q.m, pick(['jabR', 'jabL', 'boot'])); sw = rnd(.55, 1.2); if (random() < .7) setTimeout(() => { if (this.g) struck(o.m); }, 140); if (near) this.snd.thud?.(.16 + .2 / (1 + this.dist(A) * .15)); } if (near && random() < this.dt * .4) this.say(random() < .55 ? pick([A, B]) : pick(W) || A, pick(random() < .55 ? SAY.bout : SAY.crowd)); if (random() < this.dt * .35 && W.length) act(pick(W).m, pick(['cheer', 'point', 'no']));
      if (this.offer({ t: 'Get between them', x, z, r: 3.2 })) break; if (t > 48) { act(A.m, 'no'); base(B.m, null); yield* this.wait(1); return; } yield;
    }
    const f = this.walk.foot; act(f.m, 'fling'); struck(A.m); struck(B.m); const ha = atan2(A.x - f.x, A.z - f.z); A.go([[A.x, A.z], [x + sin(h) * 1.9, z + cos(h) * 1.9]], 1.6); B.go([[B.x, B.z], [x - sin(h) * 1.9, z - cos(h) * 1.9]], 1.6); yield* this.wait(1.4); for (const q of [A, B]) q.face = atan2(f.x - q.x, f.z - q.z);
    const r = yield* this.talk('The older man', pick(SAY.part), ['Go home, both of you', 'Shake hands', 'Hit him once more and I\'ll hit you']); if (r === 1) { A.face = h + PI; B.face = h; A.go([[A.x, A.z], [x + sin(h) * .5, z + cos(h) * .5]], 1.1); B.go([[B.x, B.z], [x - sin(h) * .5, z - cos(h) * .5]], 1.1); while (A.path || B.path) yield; act(A.m, 'give'); act(B.m, 'give'); this.toast('The older man', '...Come on. I\'ll buy you a drink. You can tell me about the eleven months.'); for (const w of W) { base(w.m, null); act(w.m, 'cheer'); } } else { act(A.m, 'bow'); act(B.m, 'no'); this.toast('The younger man', r ? 'All right! All right. We\'re going.' : 'Fine. ...Fine. Tell my wife I walked into a door.'); } this.record?.('help', 1); yield* this.wait(2.4);
  }
  /** visitors who want a picture of themselves */
  *photo() {
    const p = this.near(12, 26); if (!p) return; const h = random() * 6, A = this.one(look({ long: 1, h: .95 }), p[0], p[1], h), B = this.one(look({ long: 0, h: 1.02 }), p[0] + cos(h) * .5, p[1] - sin(h) * .5, h); let t = 0, said = 0;
    while (true) { t += this.dt; const d = this.dist(A); if (d < 9) { for (const q of [A, B]) q.face = atan2(this.me.x - q.x, this.me.z - q.z); if (!said) { said = 1; act(A.m, 'wave'); this.say(A, pick(SAY.photo)); this.toast('A visitor', pick(SAY.photo), 4600); } } if (this.offer({ t: 'Take their picture', x: A.x, z: A.z, r: 3.4 })) break; if (t > 70) return; yield; }
    const f = this.walk.foot; f.h = atan2(A.x + cos(h) * .25 - f.x, A.z - f.z); act(f.m, 'photo'); base(A.m, 'say1'); act(B.m, 'heart'); yield* this.wait(1.1); this.snd.shutter?.(); this.brawl.air?.flash?.([f.x + sin(f.h) * .5, f.y + 1.5, f.z + cos(f.h) * .5], .5, .1); yield* this.wait(.7); base(A.m, null); act(A.m, 'cheer'); act(B.m, 'bow'); this.toast('The visitor', pick(SAY.shot)); this.record?.('help', 1); yield* this.wait(2.2);
  }
  /** too much to drink. Put him in a taxi */
  *drunk() {
    const p = this.near(14, 30); if (!p) return; const L = look({ long: 0, h: 1, shirt: '#e8e4da', pants: '#23252c', bun: 0 }), a = this.one(L, p[0], p[1], random() * 6); base(a.m, 'neck'); let t = 0, sw = 0; const [x0, z0] = p;
    while (true) { t += this.dt; if ((sw -= this.dt) < 0) { sw = rnd(2, 4); const h = random() * 6, X = x0 + sin(h) * 1.2, Z = z0 + cos(h) * 1.2; if (clearAt(X, Z, .4)) a.go([[a.x, a.z], [X, Z]], .6); if (this.dist(a) < 12) this.say(a, pick(SAY.drunk)); } a.m.rotation.z = sin(t * 1.4) * .07; if (this.offer({ t: `Send him home in a taxi, ${this.money(100)}`, x: a.x, z: a.z, r: 2.3 })) { if (this.S.money < 100) { this.ui.pop('Not enough money'); } else break; } if (t > 90) return; yield; }
    this.S.money -= 100; this.snd.whistle?.(); act(this.walk.foot.m, 'wave'); this.toast('The man', pick(SAY.cab), 4200); a.path = null; const c = this.cam.getWorldDirection(new THREE.Vector3()), T = outset(a.x, a.z, { x: this.cam.position.x, z: this.cam.position.z, dx: c.x, dz: c.z }); if (!T) return; const V = this.car('taxi', pick(FLEET.c.taxi), T, { v: 14 }); t = 0; while (!V.auto.done && (t += this.dt) < 40) { a.m.rotation.z = sin(t * 1.4) * .07; yield; } a.m.rotation.z = 0; const D = V.side(-1, .35, V.q.s[3]?.[2] ?? -.8); a.go(walkway(a.x, a.z, D[0], D[1]).length > 3 && hyp(a.x - D[0], a.z - D[1]) > 14 ? walkway(a.x, a.z, D[0], D[1]) : [[a.x, a.z], D], 1.2); t = 0; while (a.path && (t += this.dt) < 25) yield; act(a.m, 'wave'); yield* this.wait(.7); this.drop(a); this.drive.man(V, L, 3); this.snd.clack?.(); yield* this.wait(.9); this.next(V); V.auto.o.v = 13; this.record?.('help', 1); const w = SAY.wife; setTimeout(() => { if (!['title', 'load', 'end'].includes(this.S.mode)) { this.toast('Unknown number', w, 9000); this.pay(200); } }, 60000);
  }
  /** a car with nothing to lose, and the police behind it */
  *pursuit() {
    const T = this.road(130, 280); if (!T) return; const A = this.car(pick(['coupe', 'sedan']), pick(['#17191d', '#c81e3a', '#e8ecf0']), T, { v: 21, acc: 9, rush: 1, racer: 1, thru: 1 }); yield* this.wait(.9); const B = this.car('police', FLEET.c.police[0], T, { v: 21.5, acc: 10, rush: 1, racer: 1, thru: 1 }, COP); B.siren = 1; B.after = []; A.fan = B; let t = 0, end = random() < .45, near = 0;
    while (t < 60) {
      t += this.dt; const d = this.dist(A); if (d < 30) near = 1; this.at = A; for (const V of [A, B]) if (V.auto.done && (V === A || B.after.length)) this.next(V);
      if (end && near && d > 16 && d < 60 && A.v > 8 && A.v < 17) { // he runs out of road
        A.auto.stop = 1; B.auto.stop = 1; B.auto.o.racer = 0; this.snd.squeal?.(); this.snd.hit?.(5); this.drive.puffs.up.add(A.x, A.y + .8, A.z, 0, 1, 0, .4, 1.2, 3, .4, [.7, .7, .74]); while (A.v > .2 || B.v > .2) yield; yield* this.wait(.5); const m = A.men?.[0], [x, z] = A.side(1, .7, A.q.s[0][2]); if (m) { m.visible = false; } const r = this.one(look({ long: 0, h: 1 }), x, z, A.h + PI / 2); base(r.m, 'yield'); r.stay = 1; const c = this.one(COP, ...B.side(1, .6, .4), B.h); c.stay = 1; if (B.men?.[0]) B.men[0].visible = false; const e = [r.x + sin(A.h + .6) * -1.5, r.z + cos(A.h + .6) * -1.5]; c.go([[c.x, c.z], e], 4.2); this.say(c, 'Hands! Let me see your hands!', 50); while (c.path) yield; c.face = atan2(r.x - c.x, r.z - c.z); base(c.m, 'point'); yield* this.wait(1); base(c.m, 'call'); let w = 0; while ((w += this.dt) < 60 && this.dist(A) < 90) { if (random() < this.dt * .1) this.say(c, pick(['One in custody. Send a wagon.', 'Stay where you are.', 'Keep moving, please. Nothing to see.'])); yield; } return;
      } if (d > 150 && near) return; yield;
    }
  }
  /** two idiots with loud engines */
  *racers() { const T = this.road(130, 280); if (!T) return; const c = [['#c81e3a', '#ff2ad0'], ['#e8ecf0', '#2ad8ff']], L = []; for (const [p, u] of c) { const V = this.car('coupe', p, T, { v: 22 + L.length, acc: 10, rush: 1, racer: 1, thru: 1 }); V.under?.(u); V.after = []; if (L[0]) L[0].fan = V; L.push(V); yield* this.wait(.7); } let t = 0, near = 0; while (t < 55) { t += this.dt; for (const V of L) { if (V.auto.done && (V === L[0] || V.after.length)) this.next(V); if (this.dist(V) < 26) near = 1; } if (near && L.every(V => this.dist(V) > 140)) return; yield; } }
  /** a procession, down the pavement and past you */
  *parade() {
    const K = by(PARADE), m = this.me, c = this.cam.getWorldDirection(new THREE.Vector3()); let P = null, bs = 1e9; for (let i = 0; i < 12; i++) { const a = spot(m.x, m.z, 45, 85, random() * 1e6 | 0), b = spot(2 * m.x - a[0], 2 * m.z - a[1], 0, 60, random() * 1e6 | 0), k = this.seen({ x: a[0], z: a[1] }) && hyp(a[0] - m.x, a[1] - m.z) < 60, Q = walkway(a[0], a[1], b[0], b[1], random() < .5 ? 1 : -1), L = lengthOf(Q); if (L < 70 || L > 260) continue; let d = 1e9; for (let s = 0; s < L; s += 4) { const q = along(Q, s); d = Math.min(d, hyp(q[0] - m.x, q[1] - m.z)); } const sc = d + (k ? 25 : 0) + Math.abs(L - 130) * .08; if (sc < bs) { bs = sc; P = Q; } } if (!P || bs > 40) return;
    const L = lengthOf(P), F = [], add = (l, s, o, prop, pose) => { const [x, z, h] = along(P, 0), a = this.one(l, x, z, h); a.m.visible = false; a.s0 = s; a.o = o; if (prop) this.hang(a, prop); if (pose) base(a.m, pose); F.push(a); return a; }, [c1, c2] = K.c, robe = { shirt: c2, pants: c1, sleeve: 1, cap: c1 }; let S0 = null;
    if (CITY === 'taipei') { for (const o of [-.6, .6]) add(look(robe), 0, o, flag(o < 0 ? '#c8281c' : '#e8b02a'), 'lantern'); add(look(robe), -1.7, 0, drum(), 'drum'); for (let i = 0; i < 3; i++) for (const o of [-.6, .6]) add(look({ shirt: '#e8dcc0', pants: '#2b3040' }), -3.4 - i * 1.5, o, lantern('#ff4a22'), 'lantern'); for (const s of [0, -3]) for (const o of [-.46, .46]) add(look(robe), -8.6 + s, o, null, 'bear'); S0 = new THREE.Mesh(shrine(), this.mat); S0.frustumCulled = false; S0.visible = false; this.scene.add(S0); this.P.push({ off: () => this.scene.remove(S0) }); for (const o of [-.6, .6]) add(look({ shirt: '#e8dcc0' }), -13.4, o, lantern('#ff4a22'), 'lantern'); add(look({ hair: '#8d8784' }), -14.8, 0, null, 'pray'); }
    else if (CITY === 'seoul') for (let i = 0; i < 8; i++) for (const o of [-.6, .6]) add(look({ hair: i % 3 ? '#17141a' : '#8d8784' }), -i * 1.35 - (o > 0 ? .5 : 0), o, candle(), 'lantern');
    else { add(look({ shirt: '#23252c', pants: '#23252c', long: 0, h: 1.03 }), -1.6, -.4, null, null); add({ hair: '#17141a', shirt: '#c81c28', pants: '#c81c28', skirt: 1, bun: 1, h: .95 }, -1.6, .4, null, 'heart'); add(look({ shirt: c1 }), 0, 0, drum(), 'drum'); for (let i = 0; i < 5; i++) for (const o of [-.6, .6]) add(look(i % 2 ? { shirt: c1 } : {}), -3.4 - i * 1.4, o, i % 2 ? null : lantern('#ff2a22'), i % 2 ? null : 'lantern'); }
    let s = 0, bt = 0, n = 0, tl = 5, told = 0, cr = 4; const tail = -Math.min(...F.map(a => a.s0));
    while (s < L + tail) {
      const near = F.reduce((b, a) => a.m.visible ? Math.min(b, this.dist(a)) : b, 99); s += this.dt * 1.05; for (const a of F) { const q = s + a.s0, on = q > .2 && q < L - .2; if (on !== a.m.visible) { const e = along(P, clamp(q, 0, L)); if (on || !this.seen({ x: e[0], z: e[1] }) || hyp(e[0] - this.cam.position.x, e[1] - this.cam.position.z) > 40 || q > L + 3) a.m.visible = on; } if (!on) continue; const [x, z, h] = along(P, q), w = a.fell > 0 ? 0 : 1; if (w) { a.x = x + cos(h) * a.o; a.z = z - sin(h) * a.o; a.face = h; a.v = 1.05; } }
      if (S0) { const B = F.filter(a => a.m.visible && a.s0 <= -8.6 && a.s0 >= -11.6 && Math.abs(a.o) < .5); S0.visible = B.length === 4; if (S0.visible) { const [x, z, h] = along(P, s - 10.1); S0.position.set(x, ground(x, z) + sin(s * 5) * .025, z); S0.rotation.set(sin(s * 2.5) * .02, h, sin(s * 5) * .03); } }
      if (near < 45 && CITY !== 'seoul') { bt -= this.dt; if (bt < 0) { const v = clamp(1.2 - near / 40, 0, 1) * .7; this.snd.drum?.(v * (n % 4 ? .6 : 1)); if (n % 8 === 0) this.snd.gong?.(v); n++; bt = [.42, .42, .21, .21, .42, .42, .21, .63][n % 8]; } cr -= this.dt; if (cr < 0 && near < 40) { cr = rnd(5, 9); const a = F[0], [x, z] = along(P, clamp(s + 5, 0, L)); for (let i = 0; i < 14; i++) setTimeout(() => { if (!this.g) return; const p = [x + rnd(-.6, .6), ground(x, z) + rnd(.05, .4), z + rnd(-.6, .6)]; this.brawl.air?.flash?.(p, .35, .05); this.snd.clack?.(); this.drive.puffs.up.add(...p, 0, .5, 0, .2, .7, 1.6, .22, [.8, .78, .76]); }, i * 70 + random() * 30); } }
      if (near < 30 && !told) { told = 1; this.ui.pop(K.n); } if (near < 16 && (tl -= this.dt) < 0) { tl = rnd(5, 9); const a = pick(F.filter(a => a.m.visible)); if (a) this.say(a, pick(K.say)); } yield;
    }
  }
}
Object.assign(Events.prototype, Moments, Echoes); Object.defineProperties(Events.prototype, Object.getOwnPropertyDescriptors(Regulars));

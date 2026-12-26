// Racing on the river. You climb into a kart, roll out behind the others, and go: a race, a knockout where the last one over the line each lap goes home, or three laps alone against your own best.
// Where the road goes is kartplan.js, how a kart behaves and who wins is kartrace.js, what it looks like is kartkit.js and karttrack.js. Here's who drives, what you see and hear, and what you win.
import { THREE, clamp, lerp, smooth, damp } from './core.js';
import { CITY } from './where.js';
import { CARE } from './lean.js';
import { knock, bell } from './hallkit.js';
import { put } from './outkit.js';
import { High } from './skykit.js';
import { posture, headOf } from './patrons.js';
import { base } from './acts.js';
import { stands } from './stands.js';
import { money } from './ui.js';
import { LOOK } from './arena.js';
import { DY, X0, LINE, HW, find, turn } from './kartplan.js';
import { Race, Kart, TOP } from './kartrace.js';
import { track as T, SITE, Z0, RISE } from './karttrack.js';
import { Ride, under, trails, sparks, holo, chassis } from './kartkit.js';

const { sin, cos, abs, min, max, hypot: hyp, random, round, floor, sign, PI } = Math, V3 = THREE.Vector3, [A1, B1, E1] = LOOK, pick = l => l[random() * l.length | 0], C = T.C, Y0 = DY + RISE, KEY = 'kart_' + CITY;
export const FEE = 100, HOLE = [71.2, 13.6];
export const WHO = { taipei: ['Mrs. Luan', '欒太太'], seoul: ['Instructor Pyo', '표 강사'], shanghai: ['Ma Xiaolu', '马小鹿'] }[CITY];
export const HOST = { taipei: { f: 1, shirt: '#2f5a7a', pants: '#2a2d38', hair: '#8d8784', perm: 1, old: 1, glasses: 1, vest: '#ffb43a' }, seoul: { shirt: '#e8ecf0', pants: '#23262c', hair: '#b8b4ae', old: 1, glasses: 1, vest: '#3a2f6a', sleeve: 1 }, shanghai: { f: 1, shirt: '#c8322a', pants: '#2a2d34', hair: '#17141a', bun: 1, sleeve: 1 } }[CITY];
/** the other five: name, what they look like, the paint, the light, how good they are next to each other, what they shout when they go by, and what they say when you hit them */
const THEM = {
  taipei: [
    ['Ah-Bao', { shirt: '#ff8a1a', skin: '#c99064' }, '#ff7a1a', '#ffd23a', .03, 'Delivery!', 'Hey! I\'ve got soup in here!'],
    ['Dentist Kuo', { shirt: '#d8ecf4', glasses: 1, skin: '#e8b48a' }, '#e8f0f6', '#38e6ff', -.01, 'Open wide!', 'That one\'s going on your bill.'],
    ['Granny Shih', { f: 1, old: 1, shirt: '#c84a8a', skin: '#e0ac84', h: .92 }, '#ff3f9a', '#ff9ad8', .05, 'Excuse me, dear.', 'I\'m eighty-one, you hooligan!'],
    ['Night nurse Lo', { f: 1, shirt: '#4ac8a8', skin: '#ecc09a' }, '#18b88a', '#6affc8', -.04, 'Coming through!', 'I\'ll see you at work, then.'],
    ['Quiet Tseng', { shirt: '#2a2d38', skin: '#d9a47c' }, '#20242e', '#b06aff', .01, '...', 'Hm.']],
  seoul: [
    ['Baker Gong', { shirt: '#f0e4d0', skin: '#e8b48a', wide: 1.08 }, '#e8c07a', '#ffd23a', -.02, 'Hot tray, hot tray!', 'My back! I need that back!'],
    ['Su-ah, who failed nine times', { f: 1, shirt: '#ffb02a', skin: '#f0c8a4' }, '#ffb02a', '#ff5ab4', .05, 'I still don\'t have a license!', 'Was that on the test?'],
    ['Attorney Min', { f: 1, shirt: '#23304a', skin: '#ecc09a' }, '#2a3f8a', '#4fb8ff', .02, 'Overtaking. Legally.', 'You\'ll be hearing from me.'],
    ['Ki-tae from the subway', { shirt: '#3a8a5a', skin: '#d9a47c' }, '#1f9a5a', '#6affa0', .0, 'Stand clear of the doors!', 'Please mind the gap!'],
    ['Grandpa Do', { old: 1, shirt: '#8a5a3a', skin: '#d8a078' }, '#7a2a2a', '#ff6a4a', -.05, 'Too slow, too slow.', 'In my day, we used the horn.']],
  shanghai: [
    ['Fatty Lin', { shirt: '#e84a3a', wide: 1.12, skin: '#e8b48a' }, '#e8382a', '#ffd23a', -.04, 'Heavy goods!', 'You hit me and YOU stopped.'],
    ['Miss Du', { f: 1, shirt: '#f2f2ee', skin: '#f0c8a4' }, '#f2f2f0', '#ff4fb0', .03, 'After you. No, after me.', 'This paint is NEW.'],
    ['Old Bao', { old: 1, shirt: '#5a6a4a', skin: '#c99064' }, '#4a6a3a', '#a0ff5a', .0, 'Bus lane!', 'I drove a truck to Tibet. I felt nothing.'],
    ['Third Brother', { shirt: '#1c1f28', skin: '#d9a47c' }, '#1c2030', '#3dd8ff', .05, 'See you!', 'All right. If that\'s how you want it.'],
    ['Yoyo', { f: 1, shirt: '#8a4aff', skin: '#ecc09a', h: .95 }, '#7a3aff', '#c88aff', -.01, 'Byeee!', 'I\'m telling everybody about that.']],
}[CITY];
/** the four races: what it's called, how fast they go, what the winner gets, what your host says about it */
export const LV = [['The slow one', .74, 300, { taipei: 'They\'ve all had dinner. They\'re full, and they\'re slow. Go and win one.', seoul: 'They have been told to keep a safe distance. You haven\'t.', shanghai: 'I\'ve turned their batteries down. They don\'t know. Shh.' }], ['The proper one', .84, 600, { taipei: 'Now they\'re awake. If you can\'t slide by now, you\'ll learn.', seoul: 'Full lights, full power. Brake BEFORE the bend. I say it every time.', shanghai: 'Batteries up. Don\'t touch the walls, they don\'t like it.' }], ['The fast one', .93, 1000, { taipei: 'They\'ve been out there since six. They know every bump by name.', seoul: 'I taught all five of them. I\'m sorry.', shanghai: 'This is where the money starts. Slide through everything.' }], ['The last one', 1.0, 2000, { taipei: 'Nobody who\'s paid at that window has ever won this one. I\'d like to see it before I retire.', seoul: 'If you win this, I\'ll sign anything you put in front of me.', shanghai: 'I raced the whole country for third place. These five are why I stopped at third.' }]].map(l => [...l.slice(0, 3), l[3][CITY]]);
const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'], NTH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'last'], SPARK = ['#ffffff', '#7ad8ff', '#ffb43a', '#ff4fd0'];
export const clock = t => t > 0 && t < 999 ? `${t / 60 | 0}:${(t % 60).toFixed(2).padStart(5, '0')}` : '-';

/** the sound of an electric motor, and of rubber going sideways. One for you, one for whoever's nearest */
class Hum {
  constructor(s) {
    const c = s.c, N = (f, ...a) => { const o = c['create' + f](); for (const [k, v] of a) o[k].value !== undefined ? o[k].value = v : o[k] = v; return o; }, out = this.out = N('Gain', ['gain', 0]); out.connect(s.sfx); this.c = c;
    this.o = [['sawtooth', .15], ['square', .05], ['sine', .2], ['triangle', .1]].map(([t, v]) => { const o = N('Oscillator'), g = N('Gain', ['gain', v]); o.type = t; o.connect(g); g.connect(t === 'sine' || t === 'triangle' ? out : this.lp ||= (() => { const l = N('BiquadFilter', ['frequency', 700], ['Q', 1.2]); l.type = 'lowpass'; l.connect(out); return l; })()); o.start(); return o; });
    const n = N('BufferSource'), b = this.b = N('BiquadFilter', ['frequency', 1500], ['Q', 3.2]); this.sk = N('Gain', ['gain', 0]); n.buffer = s.nb; n.loop = true; b.type = 'bandpass'; n.connect(b); b.connect(this.sk); this.sk.connect(out); n.start(0, random());
  }
  /** v: how fast, 0 to 1 and a bit; load: foot down or not; skid: 0 to 1; g: how loud; d: closer or farther, for the pitch */
  set(v, load, skid, g, d = 1) { const t = this.c.currentTime, f = (52 + v * 118) * d, S = (p, x, k = .05) => p.setTargetAtTime(x, t, k); S(this.o[0].frequency, f); S(this.o[1].frequency, f * 1.503); S(this.o[2].frequency, (210 + v * 760) * d); S(this.o[3].frequency, (420 + v * 1530) * d); S(this.lp.frequency, 380 + v * 900 + load * 900); S(this.sk.gain, skid * .42); S(this.b.frequency, 1250 + v * 700 + random() * 90, .03); S(this.out.gain, g * (.34 + load * .3 + v * .2), .08); }
  off() { this.out.gain.setTargetAtTime(0, this.c.currentTime, .15); }
}

export class Karts extends High {
  constructor(A) {
    super(A, 'kart', { rooms: {} }, 'x'); this.w = new THREE.Group(); this.w.visible = false; A.scene.add(this.w); this.todo = []; T.karts = Array.from({ length: 6 }, (_, i) => new Kart(i, T)); T.karts.forEach((k, i) => { k.m = 'box'; k.ghost = 1; this.box(k, i); }); T.on = (e, k, ...a) => this.ev(e, k, a); this.t = 0; this.sh = 0; this.op = 0; this.cool = 2; this.high = C.S.map((p, i) => i).filter(i => C.S[i].y > 1.2 && i % 2 === 0); this.lk = null; this.tk = 0;
  }
  get K() { return T.karts; }
  box(k, i = k.n) { k.set(64.6, [15, 18.4, 21.8, 25.2, 28.6, 32][i], PI); k.path = null; k.m = 'box'; k.ghost = 1; k.r = 0; k.sl = 0; k.dr = 0; }
  room() { return this.A.inner.list.find(r => r.key === 'xkart'); }
  // ================= building it, a piece at a time =================
  build() {
    if (this.built) return; this.built = 1; const { A } = this, Q = this.todo, M = A.mats; this.rides = []; this.hum = this.hum || null;
    THEM.forEach((q, i) => Q.push(() => { const r = this.rides[i + 1] = new Ride(M, null, q[2], q[3], i + 2); this.w.add(r.g); }, () => { this.rides[i + 1].sit({ hair: '#17141a', ...q[1] }); }));
    Q.push(() => { const r = this.rides[0] = new Ride(M, null, '#f2c230', E1, 1); this.w.add(r.g); r.full(0); }, () => { this.un = under(7); this.tr = trails(CARE ? 4 : 6); this.sp = sparks(); this.w.add(this.un, this.tr, this.sp); this.lamps = [1, 0, -1].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.23, 18, 12), new THREE.MeshBasicMaterial({ color: '#1a0c0e' })); m.scale.z = .5; m.position.set(X0 + 57 + i * .95, DY + 3.62, Z0 + LINE + .28); this.w.add(m); return m; }); }, () => { const S = [24, 29, 34, 39].map(v => ({ s: 'P', x0: X0 + 74.9, x1: X0 + 74.9, z0: Z0 + v - 1.2, z1: Z0 + v + 1.2, y: DY + .02, yaw: -PI / 2 })); this.crowd = stands(S, { full: CARE ? .75 : .9, a: A1, b: B1, to: [X0 + 57, 1, Z0 + LINE], step: .6, seats: 0, seed: 41 }); this.w.add(this.crowd); this.fans = this.crowd; });
  }
  undo() { if (!this.built) return; this.built = 0; this.todo = []; for (const r of this.rides) r?.drop(); this.rides = null; for (const m of [this.un, this.tr, this.sp, ...(this.lamps || []), this.crowd]) if (m) { this.w.remove(m); m.traverse?.(o => { o.geometry?.dispose(); }); } this.un = this.tr = this.sp = this.crowd = null; this.lamps = null; if (this.gh) { this.w.remove(this.gh); this.gh.geometry.dispose(); this.gh = null; } this.fans = { heat: 0, uTo: 0, cheer() { } }; }
  // ================= when you're only walking by =================
  every(dt) {
    const A = this.A, S = A.S; if (A.on?.v === this) return; const w = A.walk.foot, f = S.foot ? w : A.rider || w, R = S.foot ? w.room : null, d = hyp(max(0, abs(f.x - X0 - 38) - 38), max(0, abs(f.z - Z0 - 22.5) - 22.5)), near = d < (this.w.visible ? 120 : 100) && (!R || R.open || R.street);
    if (!near) { if (this.w.visible) { this.w.visible = false; this.hum?.off(); } if (CARE && this.built && d > 240) this.undo(); return; } this.build(); if (this.todo.length) { this.todo.shift()(); return; } this.w.visible = true; dt = min(dt, .05); this.t += dt; this.near = S.foot ? hyp(w.x - X0 - HOLE[0], w.z - Z0 - HOLE[1]) < (this.near ? 11 : 8) : 0; this.round(dt); this.draw(dt); this.hear(dt, f, d);
  }
  /** a few of them going round for the fun of it. They come in when somebody's at the window */
  round(dt) {
    const K = this.K, n = CARE ? 3 : 5; let out = 0; this.cool -= dt; for (const k of K) if (k.n && k.path && k.m === 'out') out = 1;
    for (const k of K) {
      if (!k.n) { if (k.m !== 'box' && !k.path) this.box(k); if (k.path && T.follow(k, dt, 5.5)) this.box(k); continue; }
      if (k.m === 'box') { if (!this.near && k.n <= n && !out && this.cool <= 0 && !K.some(q => q.path && q.m === 'in')) { k.path = { r: T.out(k, k.n - 1), s: 0, v: 0 }; k.m = 'out'; k.ghost = 1; this.cool = 1.3; out = 1; } }
      else if (k.path) { if (T.follow(k, dt, k.m === 'out' ? 6.5 : 6)) { if (k.m === 'out') this.free(k); else this.box(k); } }
      else { if (k.m !== 'free') this.free(k); k.skill = .8 + THEM[k.n - 1][4]; T.tow(k, dt); this.sub(dt, h => k.drive(T.think(k, h, .12), h, TOP * k.skill)); this.pads(k); if (this.near && this.gate(k)) this.home(k); }
    }
    T.t += dt; T.bump(dt);
  }
  sub(dt, f) { const n = max(1, Math.ceil(dt * 60 - .01)); for (let i = 0; i < n; i++) f(dt / n); }
  pads(k) { for (const p of T.pads) if (abs((k.s - p.s + C.L * 1.5) % C.L - C.L / 2) < 1.5 && abs(k.d - p.d) < 1.15 && !k.air && k.bt < .9) { k.bt = 1.1; this.ev('pad', k, []); } }
  free(k) { k.m = 'free'; k.ghost = 0; k.path = null; k.locate(T.i0 - 10, 60); }
  /** just over the line, where the lane begins */
  gate(k) { return k.q > .4 && k.q < 5 && k.x > 53; }
  home(k) { k.path = { r: T.back(k, k.n), s: 0, v: k.sp }; k.m = 'in'; k.ghost = 1; k.dr = k.ch = k.lv = k.bt = k.tow = 0; }
  // ================= at the window =================
  offer() { return { t: 'Race a kart', f: () => this.ask() }; }
  text(a) { return a.id === 'main' ? null : a.id === 'can' ? 'Buy a cold drink' : null; }
  get rank() { return this.A.rec.w[KEY] || 0; }
  ask() {
    const A = this.A, n = this.rank, i = min(n, 3), b = A.rec.b[KEY], first = !A.rec.b.kartN; A.ask(WHO[0], WHO[1], first ? { taipei: 'I drove the night bus for twenty-seven years. Four hundred and six stops, and never one minute early. Do you know what I thought about, the whole time? This. Take the yellow one.', seoul: 'Eleven thousand people have failed their driving test with me. Eleven thousand. This is the only place in Seoul where I\'ll let any of them drive. The yellow one is yours.', shanghai: 'See the batteries? Every one of them used to deliver noodles. They die at two years old, and people throw them out. I put in new cells, and they do a hundred. Yours is the yellow one.' }[CITY]
      : n > 3 ? { taipei: 'There\'s the driver! I\'ve told everybody on the forty-seven about you.', seoul: 'I have looked for something to correct. I couldn\'t find it. I didn\'t sleep.', shanghai: 'You again! Third Brother\'s been practicing at four in the morning. He thinks I don\'t see the electric bill.' }[CITY] : pick([LV[i][3], { taipei: 'Hands on the wheel, bottom in the seat. No eating.', seoul: 'Mirrors. There are no mirrors. Good. You\'re learning.', shanghai: 'I fixed your left wheel. It was fine. I fixed it anyway.' }[CITY]]),
      [[`Race: ${LV[i][0].toLowerCase()}, ${money(LV[i][2])} to win`, () => this.go({ m: 'race', i })], ['Knockout: last over the line goes home', () => this.go({ m: 'out', i })], [`Three laps alone${b ? `, against your ${clock(b)}` : ''}`, () => this.go({ m: 'time', i: 0 })], ...(n ? [['A different race', () => this.who(n)]] : []), ['How do I drive one?', () => this.rules()], ['Not tonight']]);
  }
  who(n) { this.A.ask(WHO[0], WHO[1], 'Which one?', [...LV.slice(0, min(4, n + 1)).map((l, i) => [`${l[0]}, ${money(l[2])} to win`, () => this.go({ m: 'race', i })]), ['Never mind']]); }
  go(o) { if (this.A.walk.pay(FEE)) this.A.begin('kart', o); }
  how() { return [this.key('Your left thumb steers, and it goes by itself. Pull back to brake.', 'The left stick steers, and {run} is the gas. Pull back to brake.', 'W is the gas, A and D steer, and S brakes.'), `${this.key('Hold Slide', 'Hold {2}', 'Hold Space')} while you turn, and the back comes around. The sparks go blue, then orange, then pink. Let go, and you're thrown forward. The longer you held it, the farther.`, 'Stay right behind somebody on a straight, and they\'ll pull you along. Then go around them.', `At the start, ${this.key('tap Slide', 'press {run}', 'press W')} just before the lights go green. Too early, and you'll sit there and watch.`]; }
  hint() { return this.key('Hold Slide in a bend, and let go to shoot forward', '{run} is the gas. Hold {2} in a bend to slide, and let go to shoot forward', 'W is the gas. Hold Space in a bend to slide, and let go to shoot forward'); }
  labels() { return ['Slide', null, 'Brake']; }

  // ================= the start =================
  /** o: { m: 'race', 'out' or 'time', i: which race, date } */
  begin(o) {
    const A = this.A, f = A.walk.foot, c = A.cam, L = LV[o.i || 0], K = this.K; this.build(); while (this.todo.length) this.todo.shift()(); const again = this.live; this.live = 1; this.o1 = o; this.mode = o.m || 'race'; this.w.visible = true; A.rec.b.kartN = (A.rec.b.kartN || 0) + 1;
    if (!again) { this.eye0 = c.position.clone(); this.q0 = c.quaternion.clone(); this.f0 = c.fov; this.k = 0; this.from = [clamp(f.x - X0, 66.9, 75.4), clamp(f.z - Z0, 1, 44)]; this.pt = o.date ? A.walk.jobs?.quests?.hearts?.mate || null : null; if (this.pt) { this.pt.wait = true; this.pt.m.visible = false; const r = this.rides[4]; this.old4 = 1; r.b.remove(r.who); r.who.geometry.dispose(); r.sit({ ...this.pt.m.look, detail: 1 }); } }
    this.fresh = 1; this.title = this.mode === 'time' ? 'Three laps' : 'Kart race'; const me = K[0], r = this.rides[0], l = { ...f.m.look, detail: 1 }, sg = JSON.stringify(l) + f.m.scale.y; if (this.lk !== sg) { this.lk = sg; if (r.who) { r.who.parent?.remove(r.who); r.who.geometry.dispose(); } r.sit({ ...l, h: f.m.scale.y }); r.jS = Float32Array.from(posture('stand', undefined, 1, .5)); r.jS[15] = 0; }
    if (!this.me || this.sg !== sg) { this.sg = sg; this.me = A.body('kw', l, 1); this.me.scale.copy(f.m.scale); } this.w.add(this.me); this.me.visible = false; r.up = 0; if (!again) r.full(0);
    const field = this.mode === 'time' ? [me] : K.slice(); K.forEach((k, i) => { Object.assign(k, { lap: -1, top: 0, laps: [], best: 0, done: 0, gone: 0, stall: 0, react: 0, mode: 'box', skill: i ? L[1] + THEM[i - 1][4] * (.5 + .5 * (o.i || 0) / 3) : 1, bias: i ? (i % 3 - 1) * .22 : 0, dodge: 0, auto: 0, h0: 0 }); }); this.R1 = new Race(T, { mode: this.mode, laps: this.mode === 'time' ? 3 : SITE.laps, level: L[1], on: (e, k, ...a) => this.ev(e, k, a) }); this.R1.in = field;
    { const ord = field.filter(k => k.n).sort((a, b) => b.skill - a.skill); this.slot = new Map(ord.map((k, i) => [k.n, i])); this.slot.set(0, this.mode === 'time' ? 0 : field.length - 1); }
    Object.assign(this, { it: 0, ph: 'walk', pt2: 0, fin: 0, off: 0, shk: 0, hd: undefined, trig: 0, rec: [], recT: 0, best: this.mode === 'time' ? A.rec.b[KEY] || 0 : 0, gT: 0, said: {}, say0: 0, over: 0, ey: 0, place: 6, card: 0, passT: 0, was: 6, new: 0, green: 0, mine1: 0 }); this.ghost(); for (const m of this.lamps) m.material.color.set('#1a0c0e'); if (again) this.grid();
    return this.game({ kart: this, L: null }, (d, q) => this.play(d, q));
  }
  /** everybody where they start, at once. Only behind a black screen */
  grid() { for (const k of this.K) { if (this.R1.in.includes(k)) { const [x, z] = T.slot(this.slot.get(k.n)); k.path = null; k.set(x, z, 0, T.i0 - 8); k.m = 'grid'; k.ghost = 0; k.r = RISE; } else if (k.m !== 'box' || k.path) this.box(k); } const r = this.rides[0]; this.me.visible = false; this.seatMe(1); r.full(1); this.ph = 'grid'; this.k = 1; this.fresh = 1; this.hero = 0; this.hd = undefined; this.tr?.clear(); this.pt2 = 0; }
  /** into the seat: u from 0, standing beside it, to 1 */
  seatMe(u) { const r = this.rides[0], w = r.who, s = w.scale.y, e = u * u * (3 - 2 * u), V = r.V; if (w.parent !== r.b) r.b.add(w); for (let i = 0; i < 16; i++) V[i] = lerp(r.jS[i], r.P[1][i], e); V[15] = 1; w.position.set(-.98 * (1 - e), sin(e * PI) * .12, -.36 + (1 - e) * .1); w.rotation.set(0, (1 - e) * 1.3, 0); put(w, V); w.visible = true; r.s1 = undefined; this.hatOn(r.hat, r.b, V, s, w); }
  hatOn(h, par, V, s, w) { if (h.parent !== par) par.add(h); const [y, z] = headOf(V, s), c = cos(w.rotation.y), q = sin(w.rotation.y); h.position.set(w.position.x + q * z, w.position.y + y + .012, w.position.z + c * z + .012); h.rotation.set(0, w.rotation.y + V[14] + V[13], 0); }
  intro(dt) {
    const o = this.A.on, A = this.A, K = this.K, r = this.rides[0], me = K[0], C1 = A.ctl; dt = min(dt, .05); this.it += dt; this.pt2 += dt; const t = this.pt2;
    if (this.ph !== 'grid' && this.it > .7 && !this.cut1 && (C1?.shootP || C1?.passP || this.it > 26)) { this.cut1 = 1; A.walk.fade(() => { this.cut1 = 0; if (A.on === o && o.st === 'in') this.grid(); }, 200); }
    // the others roll out, or finish their lap and stop where they start
    let here = 1; for (const k of K) { if (!k.n || !this.R1.in.includes(k)) { if (k.n) { if (k.path) { if (T.follow(k, dt, 6)) this.box(k); } else if (k.m !== 'box') { this.sub(dt, h => k.drive(T.think(k, h, .4), h, TOP * .8)); if (this.gate(k)) this.home(k); } } continue; } const j = this.slot.get(k.n); if (k.m === 'grid') continue; here = 0;
      if (k.m === 'in') { if (!k.path || T.follow(k, dt, 6)) this.box(k); } else if (k.m === 'box') { if (this.it > .4 + k.n * .3 && this.ph !== 'grid') { k.path = { r: T.out(k, j), s: 0, v: 0 }; k.m = 'out'; } } else if (k.path) { if (T.follow(k, dt, 7.4)) { k.m = 'grid'; k.ghost = 0; k.locate(T.i0 - 8, 60); } } else { /* still going round */ k.ghost = 0; this.sub(dt, h => k.drive(T.think(k, h, .5), h, TOP * .82)); const [x, z] = T.slot(j); if (k.x > 52 && k.z < z - 5 && k.z > 3 && abs(turn(k.h, 0)) < .5) { k.path = { r: this.into(k, x, z), s: 0, v: k.sp }; k.ghost = 1; k.m = 'out'; } } }
    const w = r.who; if (this.ph === 'walk') { here = 0; const P = [this.from, [67.5, this.from[1] > 17 ? 17 : 12.7], [67.4, 15], [66.2, 15], [65.62, 15.1]].filter((p, i, a) => i !== 1 || abs(this.from[1] - 15) > 1.2 || this.from[0] > 69.2); this.wlk ||= 0; let s = this.wlk += dt * 2.3 * smooth(0, .3, t), i = 0; const seg = i => hyp(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); while (i < P.length - 2 && s > seg(i)) s -= seg(i++); const e = min(1, s / (seg(i) || 1)), x = lerp(P[i][0], P[i + 1][0], e), z = lerp(P[i][1], P[i + 1][1], e), yaw = Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); this.yw = this.yw === undefined ? A.walk.foot.yaw : this.yw + turn(yaw, this.yw) * (1 - Math.exp(-9 * dt));
      // your helmet's in your hands, and then it's on
      const put1 = t > .55, m = put1 ? w : this.me; this.me.visible = !put1; if (w.parent !== this.w) this.w.add(w); w.visible = put1; m.position.set(X0 + x, DY, Z0 + z); m.rotation.set(0, this.yw, 0); if (!this.b1) { this.b1 = 1; for (const q of [this.me, w]) { base(q, null); put(q, r.jS); } } m.walk(.62); const h = r.hat; if (h.parent !== this.w) this.w.add(h); const u = smooth(.05, .5, t), sc = w.scale.y, hy = headOf(r.jS, sc)[0]; h.visible = true; h.position.set(X0 + x + sin(this.yw) * lerp(.36, .012, u), DY + lerp(1.05, hy + .012, u), Z0 + z + cos(this.yw) * lerp(.36, .012, u)); h.rotation.set(lerp(-.7, 0, u), this.yw, 0); if (put1 && !this.said.hat) { this.said.hat = 1; knock(A.snd, 420, .2); } this.op = damp(this.op, x < 69.4 && abs(z - 15) < 3 ? 1 : 0, 6, dt); if (e >= 1 && i === P.length - 2) { this.ph = 'sit'; this.pt2 = 0; w.walk(.06); base(w, null); knock(A.snd, 260, .2); } }
    else if (this.ph === 'sit') { here = 0; this.seatMe(min(1, t / .75)); if (t > .75 && !this.said.on) { this.said.on = 1; r.full(1); A.snd.note?.(330, .1, 0, 'triangle', .4); A.snd.note?.(494, .14, .09, 'triangle', .4); } this.op = damp(this.op, 0, 5, dt); if (t > 1.05 && !K.some(k => k.n && k.path && k.m === 'out' && (k.z > 7.5 && k.x > 60 || k.x > 59.6))) { this.ph = 'out'; me.path = { r: T.out(me, this.slot.get(0)), s: 0, v: 0 }; me.m = 'out'; } }
    else if (this.ph === 'out') { here = 0; this.op = damp(this.op, 0, 5, dt); if (T.follow(me, dt, 6.8)) { me.m = 'grid'; me.ghost = 0; me.locate(T.i0 - 8, 60); this.ph = 'grid'; this.pt2 = 0; } }
    T.t += dt; if (this.ph === 'grid' && here && this.pt2 > .5) { this.op = 0; for (const k of this.R1.in) k.mode = 'grid'; this.wlk = this.b1 = 0; this.yw = undefined; this.R1.start(); o.st = 'play'; A.locked = 1; this.A.say(null, { race: LV[this.o1.i || 0][0] + `, ${SITE.laps} laps`, out: 'The last one over the line goes home, every lap', time: this.best ? `Three laps. The one to beat is ${clock(this.best)}` : 'Three laps, and nobody in your way' }[this.mode], 3); }
  }
  /** from the straight into a place on it */
  into(k, x, z) { return ((a, b) => { const L = hyp(b[0] - a[0], b[1] - a[1]); return { L, at(q) { const u = clamp(q / L, 0, 1), e = u * u * (3 - 2 * u), de = 6 * u * (1 - u) / L; return [lerp(a[0], b[0], e), lerp(a[1], b[1], u), Math.atan2((b[0] - a[0]) * de, (b[1] - a[1]) / L)]; } }; })([k.x, k.z], [x, z]); }

  // ================= driving =================
  play(dt, c) {
    const A = this.A, R = this.R1, me = this.K[0], o = A.on; if (!o) return; dt = min(dt, .1); if (o.st === 'play' && A.S.mode !== 'sport') { this.still = 1; return; } this.still = 0; const touch = A.inp.touch && !A.pad()?.on, pad = A.pad()?.on, bot = !!A.bot, kb = !touch && !pad && !bot;
    const q = { x: 0, gas: 0, brake: 0, slide: false }; if (c) { q.x = kb ? abs(c.x) > .3 ? sign(c.x) : 0 : clamp(c.x * (touch ? 1.2 : 1.05), -1, 1); q.slide = !!c.shoot; q.brake = c.steal || c.z > (kb ? .3 : .62) ? 1 : 0; if (pad && c.run) this.trig = 1; q.gas = kb || bot ? c.z < -.3 ? 1 : 0 : pad && this.trig ? c.run ? 1 : 0 : R.st === 'go' ? 1 : c.shoot ? 1 : 0; if (q.brake) q.gas = 0; if (R.st !== 'go') q.slide = false; } this.inq = q;
    this.sub(dt, h => { R.step(h, q); for (const k of this.K) { if (k.path) { if (T.follow(k, h, k.m === 'in' ? 6.6 : 6)) { this.box(k); k.mode = 'box'; } } else if (k.n && k.m === 'free' && !R.in.includes(k)) { k.drive(T.think(k, h, .4), h, TOP * .8); if (this.gate(k)) this.home(k); } else if (k.mode === 'cool' && k.m !== 'box' && this.gate(k) && (k.done || k.gone)) { R.in = R.in.filter(p => p !== k); this.home(k); } } });
    if (this.mode === 'time' && R.st === 'go' && me.mode === 'race') { this.recT += dt; while (this.recT >= .1) { this.recT -= .1; if (me.lap >= 0) this.rec.push(round(me.x * 50), round(me.z * 50), round(turn(me.h + me.dr * .34, 0) * 100), round(me.y * 50)); } }
    // somebody goes by
    if (R.st === 'go' && me.mode === 'race' && this.mode !== 'time') { const p = me.place; this.passT -= dt; if (p > this.was && this.passT <= 0 && R.t > 3) { const k = R.order[R.order.indexOf(me) - 1]; if (k && me.prog > k.prog - 6) { this.passT = 5; this.talk(k, THEM[k.n - 1][5]); } } this.was = p; this.place = p; } else if (me.done || me.gone) this.place = me.place;
    if (this.fin && (this.fin += dt) > 2.4 && o.st === 'play') A.end();
  }
  named(k) { return !k.n ? 'You' : k.n === 4 && this.pt ? this.pt.heart?.n || 'Your date' : THEM[k.n - 1][0]; }
  talk(k, t) { if (this.R1 && this.R1.t - this.say0 < 2.4 && this.say0) return; this.say0 = this.R1?.t || 0; if (k.n === 4 && this.pt) t = pick(['Too slow!', 'Catch me!', 'Bye!']); this.A.say(null, `${this.named(k).split(',')[0]}: "${t}"`, 2.2); }
  /** what happens to a kart */
  ev(e, k, a) {
    const A = this.A, s = A.snd, on = A.on?.v === this, me = k && k.n === 0 && on, r = k && this.rides?.[k.n], N = (...q) => { if (s.ok) s.noise(s.c.currentTime, ...q, s.sfx); }; if (!this.w.visible || !r && k) return; const g = me || !k ? 1 : this.loud(k) * .5;
    const spray = (n, c, o = 0, v = 3) => { if (!this.sp) return; const S = sin(k.h + k.dr * .34), Q = cos(k.h + k.dr * .34), x = X0 + k.x + Q * o - S * .62, z = Z0 + k.z - S * o - Q * .62; for (let i = 0; i < n; i++) this.sp.put(x, Y0 + k.y + .08, z, -S * v * random() + (random() - .5) * 2.4, .8 + random() * 2.2, -Q * v * random() + (random() - .5) * 2.4, c, .42); };
    switch (e) {
      case 'slide': N(.16, .16 * g, 'bandpass', 1500, 2); return;
      case 'spark': spray(8, SPARK[a[0]], -.57 * k.dr); if (me) { s.note([0, 523, 659, 880][a[0]], .1, 0, 'triangle', .5); A.buzz(.12 * a[0], .2 * a[0], 90); } return;
      case 'boost': case 'pad': case 'launch': { const lv = e === 'boost' ? a[0] : 2; spray(14, SPARK[lv], .3, 7); spray(10, SPARK[lv], -.3, 7); N(.5, .3 * g, 'bandpass', 900 + lv * 300, .8); if (s.ok) { const t = s.c.currentTime, q = s.osc('sawtooth', 160, t, .34, .12 * g, s.sfx, { d: .3, s: .5, r: .2, cut: 1600 }); q?.frequency?.exponentialRampToValueAtTime(620 + lv * 120, t + .3); } if (me) { this.bst = 1; A.buzz(.4, .8, 180); if (e === 'launch') A.say(null, 'Perfect start!', 1.6); } return; }
      case 'stall': A.say(null, 'Too early! It stalled', 1.6); N(.3, .3, 'lowpass', 300, 1); return;
      case 'wall': { const h = a[0], sd = a[1]; spray(min(16, 5 + h * 2), '#ffd89a', sd * .6, 4); N(.16, clamp(h * .07, .08, .45) * g, 'lowpass', 700, .8); if (h > 3 && s.ok && g > .2) s.thud(clamp(h * .06, .1, .5) * g); if (me) { this.shk = min(1, h * .11); A.buzz(clamp(h * .1, .1, 1), .3, 120); } return; }
      case 'bump': { N(.1, .22 * g, 'lowpass', 900, .8); if (g > .2) s.clack?.(); const q = a[1]; spray(6, '#ffffff', 0, 3); if (on && (!k.n || !q.n)) { this.shk = max(this.shk, .4); A.buzz(.6, .3, 110); const h = k.n ? k : q; if (a[0] > 2 && random() < .45) this.talk(h, THEM[h.n - 1][6]); } return; }
      case 'land': if (me) { this.shk = max(this.shk, clamp(a[0] * .12, .1, .6)); A.buzz(.5, .2, 120); } N(.12, .3 * g, 'lowpass', 260, .8); spray(8, '#ffd89a', .5); spray(8, '#ffd89a', -.5); return;
      case 'tow': if (me) N(.7, .12, 'bandpass', 700, 1.4); return;
      case 'light': { const n = a[0]; this.lamps.forEach((m, i) => m.material.color.set(n > 3 ? '#4affa0' : i < n ? '#ff2a3a' : '#1a0c0e').multiplyScalar(n > 3 || i < n ? 2.6 : 1)); if (n < 4) s.note(392, .22, 0, 'square', .5); else { s.note(784, .6, 0, 'square', .5); s.note(1175, .6, 0, 'triangle', .4); this.crowd?.cheer(.8, 3); this.green = 1.2; } return; }
      case 'go': this.gT = 0; return;
      case 'lap': { if (this.mode === 'time' && me) { const t = a[0], old = A.rec.b[KEY] || 0; if (!old || t < old) { A.rec.b[KEY] = +t.toFixed(3); (A.rec.kg ||= {})[CITY] = this.rec.slice(0, 1600); this.new = 1; this.best = t; A.keep(); this.ghost(); bell(s, 1319, .12); bell(s, 1760, .12, .12); A.say(null, old ? `${clock(t)}. That's your best, by ${(old - t).toFixed(2)}` : `${clock(t)}. Now beat it`, 2.8); } else { bell(s, 880, .12); A.say(null, `${clock(t)}. ${(t - old).toFixed(2)} behind your best`, 2.6); } this.rec = []; this.recT = 0; this.gT = this.R1.t; } else if (me) { bell(s, 1047, .1); const left = SITE.laps - k.lap; if (this.mode === 'race' && left === 1) { A.say(null, 'Last lap!', 2); s.note(1047, .12, .1, 'square', .3); s.note(1047, .12, .3, 'square', .3); } } return; }
      case 'out': this.fans.cheer(.6, 2); if (me) { this.fin = .01; A.say(null, 'You\'re out', 2); s.note(220, .5, 0, 'sawtooth', .3); s.note(165, .7, .3, 'sawtooth', .3); } else { A.say(null, `${this.named(k).split(',')[0]} is out. ${this.R1.in.filter(q => q.mode === 'race').length} left`, 2.2); s.note(330, .3, 0, 'sawtooth', .16); } return;
      case 'finish': if (me) { this.fin = .01; this.place = a[0]; const w = a[0] === 1 || this.mode === 'time'; this.fans.cheer(w ? 1 : .5, w ? 7 : 3); if (w && this.mode !== 'time') { this.rides[0].up = 1; if (this.crowd) this.crowd.wave = 6; for (let i = 0; i < 40; i++) this.sp.put(X0 + 57 + (random() - .5) * 6, DY + 3.9, Z0 + LINE + .4, (random() - .5) * 5, 2 + random() * 4, (random() - .5) * 5 + 3, pick([A1, B1, E1, '#ffffff']), 1.4, .03); } this.A.say(null, this.mode === 'time' ? 'That\'s three' : a[0] === 1 ? 'You won!' : `You came ${NTH[a[0]]}`, 3); [523, 659, 784, 1047].forEach((f, i) => (w || i < 2) && s.note(f, .22, i * .12, 'triangle', .5)); } else this.fans.cheer(.5, 2); return;
    }
  }

  // ================= what you see =================
  /** your best lap, driven by nobody */
  ghost() { const L = this.A.rec.kg?.[CITY]; if (this.mode !== 'time' || !L?.length) { if (this.gh) this.gh.visible = false; return; } if (!this.gh) { this.gh = new THREE.Mesh(chassis('#ffffff', A1, 1), holo(A1)); this.gh.frustumCulled = false; this.w.add(this.gh); } this.gh.visible = false; }
  things(dt) {
    dt = this.still ? 0 : min(dt, .05); this.t += dt; if (this.gh && this.mode === 'time') { const L = this.A.rec.kg?.[CITY], q = (this.R1.t - this.gT) * 10, i = floor(q) * 4; this.gh.visible = this.R1.st === 'go' && this.K[0].lap >= 0 && this.K[0].mode === 'race' && !!L && i + 7 < L.length; if (this.gh.visible) { const f = q % 1, v = j => lerp(L[i + j], L[i + 4 + j], f); this.gh.position.set(X0 + v(0) / 50, Y0 + v(3) / 50, Z0 + v(1) / 50); this.gh.rotation.y = L[i + 2] / 100 + turn(L[i + 6] / 100, L[i + 2] / 100) * f; } } this.draw(dt); this.hear(dt);
    if (this.green > 0 && (this.green -= dt) <= 0) for (const m of this.lamps) m.material.color.set('#1a0c0e');
  }
  draw(dt) {
    const K = this.K, L = []; if (!this.un) return; let n = 0, any = 0; for (const k of K) {
      const r = this.rides[k.n]; if (!r) continue; const out = k.path || k.m === 'box', q = out ? find(C, k.x, k.z, 0, C.N) : k.f; if (k.path) any = 1; k.r = damp(k.r || 0, q && q.y < .3 && abs(q.d) > HW + .2 ? 0 : RISE, 12, dt); const s = !out && k.f ? k.f.g * cos(turn(k.h, k.f.h)) : 0; r.step(k, dt, DY + k.r, X0, Z0, s); if (k.n) { if (r.who && !r.on) r.full(1); } else if (this.A.on?.v !== this && r.on) r.full(0);
      this.un.set(n++, X0 + k.x, r.g.position.y + .012 - (k.air ? k.y - (k.f?.y || 0) : 0), Z0 + k.z, k.h + (r.sl || 0), Math.atan(r.gr || 0), r.d, .42 + (k.bt > 0 ? .4 : 0) + (k.lv ? .12 * k.lv : 0));
      if (k.n < (CARE ? 4 : 6)) L[k.n] = k.sp > 5 ? { x: X0 + k.x, y: r.g.position.y, z: Z0 + k.z, h: k.h + (r.sl || 0), k: clamp((k.sp - 6) / 12, 0, 1) * .5 + (k.bt > 0 ? .7 : 0), c: k.bt > 0 ? '#ffd8a0' : r.d, w: k.bt > 0 ? .06 : .035 } : null;
      if (k.dr && !k.air && dt && random() < dt * 60 * .8) { const c = SPARK[k.lv], S = sin(k.h + r.sl), Q = cos(k.h + r.sl); for (const o of [-1, 1]) if (k.lv || o === -k.dr) this.sp.put(X0 + k.x + Q * o * .6 - S * .72, r.g.position.y + .06, Z0 + k.z - S * o * .6 - Q * .72, -S * 2 + (random() - .5) * 1.6 + Q * o, .7 + random() * 1.7, -Q * 2 + (random() - .5) * 1.6 - S * o, c, .3 + k.lv * .06); }
    } this.un.end(n); this.tr.step(dt || .001, L); this.sp.step(dt); if (this.crowd) this.crowd.step(dt, .08); this.sh = damp(this.sh, any ? 0 : 1, 3.2, dt); const V1 = T.view; if (V1) { V1.shut(this.sh); V1.open(this.op); }
  }
  // ================= what you hear =================
  loud(k) { const c = this.A.cam.position, d = hyp(X0 + k.x - c.x, Z0 + k.z - c.z, 1); return clamp(5 / d, 0, 1) * clamp((85 - d) / 30, 0, 1); }
  hear(dt) {
    const s = this.A.snd; if (!s.ok || !s.nb) return; if (!this.hum) this.hum = { a: new Hum(s), b: new Hum(s), off() { this.a.off(); this.b.off(); } }; const on = this.A.on?.v === this, me = this.K[0]; if (this.still || this.A.S.mode === 'title') { this.hum.off(); return; } if (on && (me.path || me.m !== 'box' || this.ph === 'out')) this.hum.a.set(clamp(me.sp / TOP, 0, 1.35), this.inq?.gas || (me.path ? .3 : 0), me.dr && !me.air ? .8 : clamp(abs(me.w || 0) * me.sp / 34 - .55, 0, .3), .2); else this.hum.a.off();
    let b = null, g = 0; for (const k of this.K) if (k.n && k.m !== 'box' && k.sp > .3) { const l = this.loud(k); if (l > g) { g = l; b = k; } } if (!b || on && this.R1.st !== 'go' && b.sp < .3) this.hum.b.off(); else { const c = this.A.cam.position, dx = c.x - X0 - b.x, dz = c.z - Z0 - b.z, l = hyp(dx, dz) || 1, v = (sin(b.va) * dx + cos(b.va) * dz) / l * b.sp - (on ? me.sp * (sin(me.va) * dx + cos(me.va) * dz) / l * .6 : 0); this.hum.b.set(clamp(b.sp / TOP, 0, 1.35), .6, b.dr ? .7 : 0, g * (on ? .1 : .16), 1 + clamp(v / 90, -.2, .24)); } if (on) this.wind(clamp((me.sp - 6) / 18, 0, 1) * .7, 0);
  }

  // ================= the camera =================
  /** the highest it can go at a place: there may be a road overhead */
  roof(x, z, y) { let t = 99; for (const i of this.high) { const p = C.S[i]; if (p.y > y + 1.1 && abs(p.x - x) < 5 && abs(p.z - z) < 5 && hyp(p.x - x, p.z - z) < HW + .7) t = min(t, p.y - .34 - .3); } return t; }
  film(cam, dt) {
    const me = this.K[0], o = this.A.on, up = cam.aspect < 1; if (!o) return; if (this.still) dt = 0; const path = !!me.path, wait = this.ph === 'walk' || this.ph === 'sit'; this.shk = max(0, this.shk - dt * 2.6); this.bst = damp(this.bst || 0, me.bt > 0 ? 1 : 0, 5, dt || .001); if (this.fin) this.off = damp(this.off, me.m === 'box' || me.path && me.path.s > me.path.r.L * .55 ? -2.5 : 0, 1.1, dt);
    if (o.st === 'in') this.k = max(this.k, smooth(.25, 1.7, this.it)); const hd = me.va + turn(me.h + (me.dr || 0) * .2, me.va) * .3; this.hd = this.hd === undefined ? hd : this.hd + turn(hd, this.hd) * (1 - Math.exp(-(path ? 4.5 : 7.5) * dt)); const a = this.hd + this.off, S = sin(a), Q = cos(a), ds = (up ? 4.3 : 3.45) + me.sp * .035 + this.bst * .35, x = me.x - S * ds, z = me.z - Q * ds, j = !path && me.m !== 'box' ? C.S[((me.i - round(ds / C.ds)) % C.N + C.N) % C.N].y : 0, ey = max(me.y + (up ? 1.75 : 1.42), j + 1.1); this.ey = this.fresh || !this.ey ? ey : damp(this.ey, ey, 9, dt); const y = min(this.ey, this.roof(x, z, me.y));
    const E = this.eye, F = this.to, sh = this.shk * .09, n = this.t * 47; E.set(X0 + x + sin(n) * sh, Y0 + y + cos(n * 1.3) * sh, Z0 + z); F.set(X0 + me.x + S * 3.4, Y0 + me.y + .5 + (me.f && !path ? clamp(me.f.g, -.25, .25) * 2.2 : 0), Z0 + me.z + Q * 3.4); let fv = 63 + clamp(me.sp / TOP, 0, 1.3) * 8 + this.bst * 8;
    if (o.st === 'in' && this.ph !== 'grid' || this.hero > 0) { /* in front of your kart while you climb in, and it watches you leave */ const u = wait ? 0 : this.ph === 'out' && me.path ? smooth(.52, .9, me.path.s / me.path.r.L) : 1; this.hero = u < 1 ? 1 : 0; const hx = X0 + 63.9, hy = DY + (up ? 2.1 : 1.75), hz = Z0 + 9.7, w = this.who1 ||= new V3(), q = this.ph === 'walk' ? this.rides[0].hat.position : null; w.set(X0 + (wait ? 64.9 : me.x), DY + .8, Z0 + (wait ? 15 : me.z)); if (q && this.it > .1) w.lerp(A0.set(clamp(q.x, X0 + 64, X0 + 69), DY + .95, clamp(q.z, Z0 + 13, Z0 + 17)), .45); E.lerp(A0.set(hx, hy, hz), 1 - u); F.lerp(w, 1 - u); fv = lerp(up ? 58 : 46, fv, u); }
    this.fv = fv; this.shoot(cam, dt || .001, 13); if (this.k < 1) /* over the fence, not through it */ cam.position.y += sin(this.k * PI) * 1.7;
  }

  // ================= the end =================
  board() {
    const R = this.R1, me = this.K[0], P = SITE.laps; if (!R) return null; const n = clamp(me.lap + 1, 1, this.mode === 'time' ? 3 : P), t = R.st === 'go' && me.mode === 'race' ? me.lap >= 0 ? R.t - me.t0 : R.t : me.laps.at(-1) || 0;
    if (this.mode === 'time') return ['This lap', clock(t), `Lap ${n}`, 'of 3', clock(this.best), 'Best']; if (this.mode === 'out') return ['Place', ORD[this.place], `${R.st === 'go' ? R.in.filter(k => k.mode === 'race').length || 1 : 6} left`, 'last one goes home', clock(R.t), 'Time']; return ['Place', ORD[this.place], `Lap ${n}`, `of ${P}`, clock(t), 'This lap'];
  }
  won() { return this.mode === 'time' ? !!this.new : this.place === 1; }
  get name() { return 'kart race'; }
  get price() { return FEE; }
  get again() { return this.mode === 'time' ? 'Three more laps' : 'Race again'; }
  get bye() { return 'Get out'; }
  told(o) {
    const A = this.A, W = A.walk, i = this.o1.i || 0, L = LV[i], p = this.place, Q = W.jobs?.quests, me = this.K[0]; let t, n = 0, sc;
    if (this.mode === 'time') { const b = min(...me.laps); sc = b < 99 ? 500 : 0; t = `${me.laps.map(clock).join(', ')}. ${this.new ? 'Your best lap yet. Next time, that\'s the one you\'ll be chasing.' : `Your best is still ${clock(A.rec.b[KEY])}.`}`; o.prize = 0; if (this.new) W.record?.add?.('kartlap', 1); }
    else { sc = [0, 1000, 700, 500, 300, 200, 100][p]; n = o.prize = p < 4 ? round(L[2] * [0, 1, .4, .2][p] / 10) * 10 : 0; const up = p === 1 && this.mode === 'race' && i === this.rank && i < 4; this.title = p === 1 ? 'You won' : `You came ${NTH[p]}`; if (p === 1) { W.record?.add?.('kart', 1); if (up) { A.rec.w[KEY] = i + 1; if (i === 3) W.record?.add?.('kartall', 1); } } const best = this.K.filter(k => k.n && k.place === 1)[0]; t = p === 1 ? `${this.mode === 'out' ? 'Everybody else went home.' : `In front of ${this.named(this.second()).split(',')[0]}.`} ${me.best ? `Your fastest lap was ${clock(me.best)}.` : ''}${up ? i < 3 ? ` ${WHO[0]} writes your name on the board, and then looks at the next one down: "${LV[i + 1][0]}".` : { taipei: ' Mrs. Luan takes off her cap. She doesn\'t say anything for a while. Then she says, "Twenty-seven years."', seoul: ' Instructor Pyo takes out a pen and a form, and looks for something to write. He gives you the pen.', shanghai: ' Ma Xiaolu is standing on the counter, screaming. Nobody can hear what.' }[CITY] : ''}` : `${best ? `${this.named(best).split(',')[0]} won it.` : ''} ${this.mode === 'out' ? `You lasted ${7 - p} of 6.` : me.best ? `Your fastest lap was ${clock(me.best)}.` : ''}${n ? '' : ' The first three get paid.'}`; if (this.mode === 'out' && p > 1) t = `${best ? `${this.named(best).split(',')[0]} won it. ` : ''}${p === 6 ? 'You were the first to go home.' : `${6 - p === 1 ? 'One person' : `${['', '', 'Two', 'Three', 'Four'][6 - p]} people`} went home before you did.`}`; }
    Q?.played?.('kart', sc); Q?.hearts?.score?.('kart', sc); A.keep(); return t.trim();
  }
  second() { return this.K.filter(k => k.n && this.R1).sort((a, b) => (a.place || 9) - (b.place || 9)).find(k => k.place > 1) || this.K[1]; }
  leave() {
    const r = this.rides[0], K = this.K; this.live = 0; this.still = 0; this.wind(0); this.hum?.off(); this.gauge(null); this.wlk = this.b1 = 0; this.yw = undefined; this.op = 0; this.hero = 0; if (this.gh) this.gh.visible = false; if (this.me) this.me.visible = false; if (r.who.parent !== r.b) r.b.add(r.who); if (r.hat.parent !== r.b) r.b.add(r.hat); r.up = 0; r.full(0); this.box(K[0]); for (const k of K) { k.mode = 'box'; k.auto = 0; if (k.n && k.m !== 'box' && !k.path) { k.m = 'free'; k.ghost = 0; k.locate(T.i0, C.N); } } for (const m of this.lamps) m.material.color.set('#1a0c0e'); T.crossed = null; this.R1 = null; this.cool = 6; this.tr.clear();
    if (this.pt) { this.pt.wait = false; this.pt.m.visible = true; this.pt = null; const q = this.rides[4]; q.b.remove(q.who); q.who.geometry.dispose(); q.sit({ hair: '#17141a', ...THEM[3][1] }); } this.A.cam.up.set(0, 1, 0); this.A.walk.foot.y = DY; return [X0 + 68, Z0 + 18.4, PI / 2, null];
  }
}
const A0 = new V3(); 

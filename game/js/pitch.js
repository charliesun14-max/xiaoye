// The pitch beside the hall: the people who play there when you walk by, who you talk to, and how the five-a-side game you play in yourself looks and sounds. soccer.js knows the rules, sport.js runs the evening.
import { THREE, GB, col, clamp, lerp, smooth, damp, TAU } from './core.js';
import { CITY } from './where.js';
import { LOOK } from './arena.js';
import { PITCH as F, BENCH, DY } from './arenaplan.js';
import { stands } from './stands.js';
import { Soccer } from './soccer.js';
import { person } from './models.js';
import { base, idle } from './acts.js';
import { blobs, halo } from './sportkit.js';
import { canvasTex } from './paint.js';

const hyp = Math.hypot, PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), pick = l => l[Math.random() * l.length | 0], GATE = [F.x + 2.1, F.z - F.W - 1.5];
/** five teams to get past, the same way as in the hall: name, short name, two colors, how good they are, who they are */
export const KICK = {
  taipei: [['Cab Rank', 'CAB', '#ffd21a', '#1a1a1e', .1, ['Lin', 'Ah-De', 'Chou', 'Fat Kao', 'Gloves']], ['Fish Market', 'FSH', '#2f8ae0', '#ffffff', .28, ['Tsai', 'Wen', 'Hsieh', 'Pao', 'Uncle Net']], ['Night School', 'NSC', '#e8e4da', '#7a1c2c', .46, ['Ken', 'Liao', 'Shih', 'Teng', 'Tall Yeh']], ['Temple Road', 'TMP', '#d8282a', '#ffd84a', .66, ['Chiu', 'Fong', 'Mao', 'Lu', 'Bell']], ['Harbor Police', 'HPD', '#1c2a4a', '#8fd8ff', .9, ['Sergeant Ho', 'Tung', 'Peng', 'Wang', 'The Door']]],
  seoul: [['Delivery Kings', 'DLV', '#2fd0a0', '#0c2a22', .1, ['Gyu', 'Hoon', 'Man-su', 'Pil', 'Gloves']], ['Hill Village', 'HLV', '#e87a2a', '#ffffff', .28, ['Yong', 'Seok', 'Chan', 'Ik', 'Uncle Net']], ['Night School', 'NSC', '#e8e4da', '#7a1c2c', .46, ['Ji-ho', 'Hwan', 'Won', 'Tae-yang', 'Tall Shin']], ['Tower Guards', 'TWR', '#d8282a', '#ffffff', .66, ['Cheol', 'Ma', 'Byung', 'Nam', 'Bell']], ['Black Ferry', 'FRY', '#16181e', '#ff4fb0', .9, ['Cha', 'Gil', 'Do', 'Moon', 'The Door']]],
  shanghai: [['Lane Cleaners', 'LNC', '#39b85a', '#ffffff', .1, ['Xu', 'Da', 'Shen', 'Fat Gu', 'Gloves']], ['Ferry Hands', 'FRY', '#2f8ae0', '#ffffff', .28, ['Tao', 'Wei', 'Hong', 'Bo', 'Uncle Net']], ['Night School', 'NSC', '#e8e4da', '#7a1c2c', .46, ['Kun', 'Liao', 'Shi', 'Teng', 'Tall Ye']], ['Steel Works', 'STL', '#7a828c', '#ff7a2a', .66, ['Qiu', 'Feng', 'Mao', 'Lu', 'Hammer']], ['Bund Eleven', 'BND', '#16181e', '#5ad8ff', .9, ['Cai', 'Dong', 'Peng', 'Yan', 'The Door']]],
}[CITY];
const WHO = { taipei: ['Old Qiu', '老邱'], seoul: ['Mr. Bang', '방 씨'], shanghai: ['Old Gu', '老顾'] }[CITY];
const kid = (i, l) => ({ sp: [.5, .55, .42, .62, .5][i] + l * .3, sh: [.42, .46, .36, .6, .2][i] + l * .32, in: .5, df: [.5, .46, .6, .36, .55][i] + l * .36, rb: .5 });

export class Pitch {
  /** A: the arena (sport.js) */
  constructor(A) { this.A = A; this.g = new THREE.Group(); this.g.position.set(F.x, DY, F.z); this.g.rotation.y = PI; this.g.visible = false; A.scene.add(this.g); this.on = false; this.t = 0; this.todo = []; }
  /** a place in the world, measured from the middle of the pitch, and back */
  at(x, z) { return [F.x - x, F.z - z]; }
  // ================= what there is only when somebody is near =================
  build() {
    if (this.built) return; this.built = 1; const T = this.todo, A = this.A; T.push(() => { this.fans = stands(BENCH, { full: .78, a: LOOK[0], b: LOOK[1], to: [F.x, 3, F.z], seed: 21 }); A.scene.add(this.fans); });
    T.push(() => { const g = new GB(), P = new THREE.IcosahedronGeometry(1, 0).attributes.position, W = col('#f4f6f8'), K = col('#14161a'); g.geo(new THREE.SphereGeometry(.11, 20, 14), new THREE.Matrix4(), W, .1, [0, 0]); const seen = []; for (let i = 0; i < P.count; i++) { const n = V(P.getX(i), P.getY(i), P.getZ(i)).normalize(); if (seen.some(q => q.distanceTo(n) < .1)) continue; seen.push(n); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n); const c = new THREE.ConeGeometry(.041, .006, 5); g.geo(c, new THREE.Matrix4().compose(n.clone().multiplyScalar(.1085), q, V(1, 1, 1)), K, 0, [0, 0]); } this.ball = new THREE.Mesh(g.build(), A.mats.c); this.g.add(this.ball); this.sh = blobs(80, this.g, .036); [this.ring, this.mark] = halo(this.g, .04); });
    T.push(() => { const m = this.man = person({ shirt: '#1c2430', pants: '#2a3240', shoe: '#e8e4da', hair: '#d8d6d2', skin: '#d9a47c', cap: LOOK[1], detail: 1, vest: LOOK[0] }); m.position.set(GATE[0], DY, GATE[1]); m.rotation.y = PI; this.yaw = PI; base(m, 'fold'); idle(m); A.scene.add(m); });
  }
  bodies(t, L, lv, you) { const A = this.A; return A.kit(t, L, lv, you, { out: 1, keep: 4, gifts: kid, names: t ? L[5] : ['Zhu', ...{ taipei: ['Kang', 'Ming', 'Jie'], seoul: ['Kang', 'Ji', 'Su'], shanghai: ['Kang', 'Ming', 'Jie'] }[CITY], 'Shutter'] }); }
  hide() { for (const m of this.A.pool.values()) if (m.out) m.visible = false; }
  field(l) { this.hide(); for (const b of l.flat()) { if (b.m.parent !== this.g) this.g.add(b.m); b.m.visible = true; } }
  // ================= walking by =================
  /** x, z: where you are. a kickabout with nobody keeping count */
  step(dt, x, z, room) {
    const d = hyp(Math.max(0, Math.abs(x - F.x) - F.L), Math.max(0, Math.abs(z - F.z) - F.W)), near = d < (this.g.visible ? 105 : 85) && (!room || room.open); if (!near) { if (this.g.visible) { this.g.visible = false; if (this.fans) this.fans.visible = false; if (this.man) this.man.visible = false; this.show = null; this.sq = 0; } return; }
    this.g.visible = true; this.build(); if (this.todo.length) { this.todo.shift()(); return; } this.fans.visible = this.man.visible = true; const lv = this.pair ??= Math.random() * 4 | 0, L = KICK[lv];
    if (!this.show) { this.sq ||= 0; if (this.sq < 10) { const k = this.sq++; this.A.only = k; this.bodies(k > 4 ? 1 : 0, L, L[4]); this.A.only = null; return; } const a = this.bodies(0, null, .4), b = this.bodies(1, L, L[4]); this.field([a, b]); const G = this.show = new Soccer({ bodies: [a, b], len: 120, quarters: 2, level: L[4], on: (k, q) => this.event(k, q, clamp(1 - d / 40, 0, 1) * .5) }); G.L = L; for (const p of G.P) [p.x, p.z] = G.place(p); G.score = [Math.random() * 3 | 0, Math.random() * 3 | 0]; G.tip(); }
    const G = this.show, [X, Z] = this.at(x, z), f = this.A.walk.foot, on = this.A.S.foot && !f.room && Math.abs(X) < F.L + .2 && Math.abs(Z) < F.W + .2 && f.y < 1.2; if (on) { if (!this.stop) { this.stop = 1; this.A.ui.toast(pick(L[5]), pick(['Hey! We\'re playing here!', 'Come on, off the pitch. Talk to the old man at the gate if you want a game.', 'Watch out! You\'ll take a ball in the face!']), 4600); } } else this.stop = 0;
    if (on) { for (const p of G.P) { p.wx = p.wz = 0; p.face = Math.atan2(X - p.x, Z - p.z); if (p.st !== 'run') p.st = 'run'; G.body(p, dt); G.pose(p, dt); } G.ball(dt); } else { G.step(dt, null); if ((G.phase === 'break' || G.phase === 'over') && (this.brk = (this.brk || 0) + dt) > 7) { this.brk = 0; if (G.phase === 'over') { G.score = [0, 0]; G.q = 1; G.clock = 120; } G.resume(); } }
    this.things(dt, G); this.greet(dt, x, z);
  }
  greet(dt, x, z) { const m = this.man, d = hyp(x - GATE[0], z - GATE[1]), w = d < 6 ? Math.atan2(x - GATE[0], z - GATE[1]) : 0; this.yaw += Math.atan2(Math.sin(w - this.yaw), Math.cos(w - this.yaw)) * Math.min(1, dt * 3); m.rotation.y = this.yaw; }
  action() { const f = this.A.walk.foot; if (!this.man?.visible || f.room || hyp(f.x - GATE[0], f.z - GATE[1]) > 1.9 || Math.abs(f.y - DY) > 1) return null; return { id: 'pitch', x: GATE[0], z: GATE[1] }; }
  text() { return `Talk to ${WHO[0]}`; }
  do() {
    const A = this.A, n = A.rec.w.soccer || 0, i = Math.min(n, 4), next = KICK[i]; A.ask(WHO[0], WHO[1], !A.rec.kick ? 'Five a side, boards all round, so the ball never goes out. We\'re a man down tonight. You play?' : n > 4 ? 'You\'ve beaten everybody who comes down here. They still turn up. That\'s what I like about them.' : `${next[0]} are warmed up. You coming on?`, [[`Play five a side against ${next[0]}`, () => this.length(i)], ...(n ? [['Play somebody else', () => A.ask('Which team?', '', 'You can play anybody you\'ve already beaten.', [...KICK.slice(0, Math.min(5, n + 1)).map((l, k) => [l[0], () => this.length(k)]), ['Never mind']])]] : []), ['How do I play?', () => this.rules()], ['Not today']]);
  }
  length(i) { const A = this.A, L = KICK[i]; A.ask(L[0], '', `${['They drive cabs all day. They like to stretch their legs.', 'They kick hard. Get used to it.', 'Quick kids. They\'ll pass around you all night if you let them.', 'They don\'t give the ball away. You have to take it.', 'They play like it\'s work. Nobody down here has beaten them.'][i]} Win, and there\'s ${A.cash(A.purse(i))} in it.`, [['A quick game, about three minutes', () => A.start('soccer', { i, len: 60, quarters: 2 })], ['A longer game, about six minutes', () => A.start('soccer', { i, len: 130, quarters: 2 })], ['Not now']]); }
  rules() { const A = this.A, p = A.pad(); A.walk.say('How to play', '', A.inp.touch ? ['Your thumb on the left moves you. Push it all the way and you run. You always play as whoever has the ball.', 'Hold Shoot for a harder shot and let go. Push up or down while you shoot to pick a corner.', 'Pass goes to whoever you\'re pushing toward. When they have the ball, Tackle goes in for it and Switch gives you the player nearest to it.'] : p?.on ? [p.word('The left stick moves you, and {7} runs. You always play as whoever has the ball.'), p.word('Hold {2} for a harder shot and let go. Push up or down while you shoot to pick a corner.'), p.word('{0} passes to whoever you\'re pushing toward. When they have the ball, {2} or {1} tackles, and {0} gives you the player nearest to it.')] : ['W, A, S and D move you, and Shift runs. You always play as whoever has the ball.', 'Hold Space for a harder shot and let go. Press up or down while you shoot to pick a corner.', 'E passes to whoever you\'re moving toward. When they have the ball, Space or F tackles, and E gives you the player nearest to it.']); }
  // ================= playing =================
  begin(o) {
    const A = this.A, L = KICK[o.i]; this.g.visible = true; this.build(); while (this.todo.length) this.todo.shift()(); this.fans.visible = this.man.visible = true; this.show = null; this.sq = 0; A.rec.kick = 1; const a = this.bodies(0, null, .34 + o.i * .08, 1), b = this.bodies(1, L, L[4]); this.field([a, b]); const G = new Soccer({ bodies: [a, b], len: o.len, quarters: o.quarters, level: L[4], whole: 1, on: (k, d) => A.event(k, d) }); G.me = G.P[3]; G.L = L; for (const p of G.P) { [p.x, p.z] = G.place(p); p.yaw = p.t ? -PI / 2 : PI / 2; } G.b.x = G.b.z = 0; G.b.y = .13; return G;
  }
  /** the camera goes over the pitch while everybody finds their place */
  intro(dt) { const o = this.A.on, G = o.G; for (const p of G.P) { p.wx = p.wz = 0; p.face = p.t ? -PI / 2 : PI / 2; G.body(p, dt); G.pose(p, dt); } if (o.t > 4.2 || o.t > .8 && (this.A.ctl?.shootP || this.A.ctl?.passP)) { o.st = 'play'; this.A.cut(0); G.tip(); } }
  things(dt, G) {
    if (this.A.on || (this.lazy = (this.lazy || 0) + 1) % 2) this.fans.step(dt * (this.A.on ? 1 : 2), 0); const b = G.b; this.ball.position.set(b.x, b.y, b.z); this.ball.rotation.set(b.spin * .7, b.spin * .4, 0); const S = this.sh; S.start(); for (const p of G.P) { S.put(p.x, p.z, 1 + p.y * .4, 1 + p.y * .4, 0, .8); for (const a of [.8, 2.34, 3.94, 5.48]) S.put(p.x + Math.sin(a) * .55, p.z + Math.cos(a) * .55, .5, 1.6, a, .3); } S.put(b.x, b.z, .34 + b.y * .07, .34 + b.y * .07, 0, .65 * clamp(1 - b.y * .16, .25, 1)); S.end();
    const me = this.A.on && G.me; this.ring.visible = !!me && G.phase !== 'over'; if (me) { this.ring.position.x = me.x; this.ring.position.z = me.z; } const t = me && G.b.by === me && this.A.ctl && G.phase === 'live' ? G.pick(me, this.A.ctl) : null; this.mark.visible = !!t; if (t) { this.mark.position.x = damp(this.mark.position.x, t.x, 18, dt); this.mark.position.z = damp(this.mark.position.z, t.z, 18, dt); }
  }
  view(o, up) {
    const G = o.G, b = G.b, p = G.me; if (o.st === 'in') { const u = smooth(0, 4.4, o.t); return [V(lerp(16, 1, u), lerp(2.2, 7.4, u), lerp(7, 11.6, u)), V(lerp(-4, 0, u), lerp(1.6, .4, u), lerp(-4, -1, u)), up ? 70 : 52]; } if (o.st === 'end') { const a = o.t * .12; p.end = Math.atan2(this.A.eye.x - p.x, this.A.eye.z - p.z); return [V(clamp(p.x, -17, 17) * .95 + Math.sin(a) * 2.4, 1.8, Math.min(p.z + 6, 11.6)), V(p.x, 1.25, p.z), up ? 60 : 42]; }
    const fx = clamp(b.x * .75 + p.x * .25 + (G.has ? -1 : 1) * 1.6, -14, 14), n = smooth(7, 15, Math.abs(fx)); return [V(fx * .86, 8.2 - n * .9, 11.9), V(fx, .2, clamp(b.z * .42 - 1.2, -5, 2.4)), (up ? 74 : 53) - n * 3];
  }
  /** what's written above. true: this file has done it */
  event(k, d, v = 1) {
    const A = this.A, s = A.snd, on = A.on, G = on?.G || this.show, t = s.ok ? s.c.currentTime : 0, N = (...a) => { if (s.ok) s.noise(...a); }, cheer = (a, T) => this.fans?.cheer(a, T); if (v <= .01 && k !== 'goal') return;
    switch (k) {
      case 'touch': if (s.ok) s.kick(t, .07 * v, s.sfx, 150); return; case 'bounce': if (s.ok) { s.kick(t, clamp(.08 + d * .03, .08, .3) * v, s.sfx, 105); N(t, .05, .1 * v, 'lowpass', 700, .7, s.sfx); } return;
      case 'kick': if (s.ok) { s.kick(t, (.3 + d * .4) * v, s.sfx, 95 + d * 30); N(t, .06, (.12 + d * .2) * v, 'lowpass', 1500, .7, s.sfx); } return;
      case 'boards': if (s.ok) { N(t, .16, clamp(d * .03, .08, .4) * v, 'bandpass', 260, 1.1, s.sfx); s.kick(t, clamp(d * .03, .1, .4) * v, s.sfx, 70); } return; case 'post': s.note(690, .5, 0, 'triangle', .4 * v); s.note(1034, .3, 0, 'sine', .22 * v); if (on) { A.say(null, pick(['Off the post!', 'Off the crossbar!', 'It hits the frame!'])); cheer(.7, 1.4); } return;
      case 'shot': cheer(.45, .8); return; case 'save': N(t, .09, .3 * v, 'lowpass', 1100, .8, s.sfx); if (on) A.say(d, pick(['makes the save!', 'gets a hand to it!', 'keeps it out!'])); cheer(.7, 1.6); return; case 'block': N(t, .08, .22 * v, 'lowpass', 700, .8, s.sfx); if (on) A.say(d, 'gets in the way.', 1.2); return;
      case 'slide': N(t, .5, .14 * v, 'bandpass', 900, .8, s.sfx); return; case 'steal': if (on) { A.say(d, pick(['wins it back!', 'takes the ball!']), 1.4); if (d === G.me) A.buzz(.6, .4, 140); } return; case 'squeak': return; case 'bump': N(t, .1, .16 * v, 'lowpass', 380, .8, s.sfx); return;
      case 'goal': { if (!on) { cheer(1, 4); if (s.ok && v > .02) A.roar(v, 2.4); return; } const mine = d.t === 0; cheer(mine ? 1 : .35, mine ? 4.4 : 1.4); if (mine) this.fans.wave = 4; A.say(d.own ? null : d.p, d.own ? 'An own goal!' : pick(['scores!', 'puts it in the net!', 'with a goal!'])); A.flash = mine ? 'GOAL!' : ''; if (mine) { for (const [f, w] of [[523, 0], [659, .1], [784, .2], [1047, .32]]) s.note(f, .22, w, 'triangle', .38); if (!A.opt.calm) { A.slow = .7; A.shake = .35; } if (d.p === G.me) A.buzz(1, 1, 420); } return; }
      case 'whistle': if (v === 1) A.whistle(); else if (s.ok) s.note(2380, .2, 0, 'square', .05 * v); return; case 'buzzer': A.whistle(); return;
      case 'period': if (on) { A.brk = 0; A.say(null, G.q > G.quarters ? 'All square. The next goal wins it.' : 'Second half.', 3); } return; case 'over': if (on) A.end(); else cheer(.9, 5); return; case 'call': if (d === G?.me) s.note?.(520, .08, 0, 'triangle', .2); return; case 'me': if (on && s.ok) s.tick(); return;
    }
  }
  /** what it says at the end */
  told(o) { const s = o.G.stat[0].reduce((a, q) => ({ p: a.p + q.p, a: a.a + q.a }), { p: 0, a: 0 }), G = o.G; return `${o.won ? 'You won' : 'You lost'}, ${G.score[0]} to ${G.score[1]}.${G.q > G.quarters ? ' It took an extra goal to settle it.' : ''}`; }
  hint() { const A = this.A; return A.inp.touch ? 'Hold Shoot for more power. Push up or down to pick a corner.' : A.pad()?.on ? A.pad().word('{7} to run, hold {2} to shoot, {0} to pass, {1} to tackle') : 'Shift to run, hold Space to shoot, E to pass, F to tackle'; }
  /** back through the gate */
  leave() { this.hide(); this.ring.visible = this.mark.visible = false; return [GATE[0] - 1.6, GATE[1] - .2, 0]; }
}

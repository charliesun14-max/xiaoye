// The punching machine outside the bars. Three goes for the price of a drink, five names on the board, and a small crowd that's had a few.
// Measured from the front of the machine: it stands at -Z, you're at +Z and hit towards -Z.
import { THREE, GB, col, clamp, lerp, smooth, damp } from './core.js';
import { CITY } from './where.js';
import { DESIGN } from './rooms.js';
import { LIFE } from './life.js';
import { ACTS, motion, act, base, idle } from './acts.js';
import { Out, V, pick, PI } from './outkit.js';

const W = 3.2, D = 3.2, PAD = 1.36, COST = 30, { sin, cos, random, hypot: hyp, abs } = Math;
/** the names on the board, from the bottom, what they scored, and what beating them is worth */
const BOARD = { taipei: [['Ah-Pin, 19', 412], ['The scooter guy', 566], ['Officer Hung (off duty)', 688], ['Sister Mei', 804], ['Mute Tseng', 918]], seoul: [['Intern Kim', 405], ['Manager Kim', 571], ['Mullae Welding', 702], ['Grandmother Seok', 811], ['Truck Park', 926]], shanghai: [['Little Wang', 398], ['Room 301', 580], ['Dockside Wu', 696], ['The opera warrior', 799], ['Teacher Bei\'s wife', 931]] }[CITY], PAY = [60, 120, 240, 480, 960];
Object.assign(ACTS, {
  wind: motion(1.4, [[0, { d: .75, de: -1.85, do: .25, o: -1.05, oe: -1.5, oo: .1, tw: -.55, b: .1, h1: -.3, k1: .3, h2: .3, k2: .25 }], [.5, { d: .85, de: -1.95, do: .28, o: -1.1, oe: -1.5, oo: .1, tw: -.62, b: .12, h1: -.34, k1: .36, h2: .32, k2: .3 }], [1, { d: .75, de: -1.85, do: .25, o: -1.05, oe: -1.5, oo: .1, tw: -.55, b: .1, h1: -.3, k1: .3, h2: .3, k2: .25 }]], { loop: 1 }),
  haym: motion(.75, [[0, { d: .85, de: -1.95, do: .28, o: -1.1, oe: -1.5, oo: .1, tw: -.62, b: .12, h1: -.34, k1: .36, h2: .32, k2: .3 }], [.22, { d: -1.5, de: -.12, do: .02, o: .3, oe: -1.6, oo: .2, tw: .5, b: .28, h1: -.55, k1: .5, h2: .5, k2: .12 }], [.42, { d: -1.42, de: -.3, do: -.15, o: .35, oe: -1.6, oo: .25, tw: .72, b: .34, h1: -.6, k1: .6, h2: .55, k2: .15 }], [1, {}]]),
});

const machine = (k, x, z) => {
  k.b(x, 0, z - .36, .92, .14, .8, '#15171c'); k.b(x, .14, z - .5, .8, 1.15, .46, '#b8242a'); k.b(x, .3, z - .262, .6, .8, .012, '#f0b429', .5); k.b(x, .36, z - .255, .5, .68, .012, '#1a1d26'); k.sign({ taipei: '拳力|#1a1d26|#ffd34a', seoul: '펀치|#1a1d26|#ffd34a', shanghai: '拳王|#1a1d26|#ffd34a' }[CITY], x, .7, z - .246, .44, .4, 1.6);
  for (const s of [-1, 1]) { k.b(x + s * .42, .14, z - .5, .07, 2.06, .5, '#23262e'); k.b(x + s * .457, .3, z - .5, .006, 1.7, .05, '#ff3a5a', 3); k.b(x + s * .42, 2.0, z - .2, .07, .2, .6, '#23262e'); }
  k.b(x, 1.62, z - .56, .8, .62, .34, '#1a1d26'); k.b(x, 2.2, z - .4, .92, .3, .72, '#b8242a'); k.b(x, 2.2, z - .035, .86, .24, .012, '#ffd34a', 1.4); k.b(x + .3, 1.02, z - .25, .07, .12, .02, '#c8ccd2'); k.b(x + .3, 1.06, z - .238, .04, .008, .004, '#0c0d10');
};
DESIGN.xpunch = k => {
  const { r } = k, x = k.w / 2, z = -k.D / 2 - .45; k.wc = '#46424e'; k.doors.push({ x, z: 0, yaw: 0, hw: 0, L: k.w }); k.lamps(1, 1, 2, '#ff9ab0', '#443844', 'none', .1); machine(k, x, z); k.R.pad = k.ni; k.limb([x, 2.02, z - .16], [x, 1.52, z - .16], .02, .02, col('#8d979e'), 0, undefined, 6); k.s(x, PAD, z - .16, .17, '#c4281c', 0, 1.15, 14); k.R.pad = [k.R.pad, k.ni];
  k.b(x + 1.15, 0, z - .3, .5, .5, .5, '#3a3f44'); for (let i = 0; i < 5; i++) k.c(x + 1.0 + (i % 3) * .15, .5, z - .42 + (i / 3 | 0) * .2, .032, .2, ['#2f8a4a', '#6a3a1a', '#2f8a4a'][i % 3], .05, 8, .024);
  k.keeper(x - 1.12, z - .1, .9, { shirt: '#6a3a7a', wear: 'jacket', hair: CITY === 'seoul' ? '#c8a25a' : '#17141a', f: 1, long: 1 }); for (const [a, b] of [[1.15, .75], [.95, 1.35], [-1.2, 1.15]]) k.folk(x + a, z + b, Math.atan2(-a, -b), r() < .3 ? 'phone' : 'stand', { free: 1 }); k.act(x, -.1, 'main', undefined, { r: 2 });
};
LIFE.xpunch = { n: { taipei: 'Coco', seoul: 'Bora', shanghai: 'Kiki Zhou' }[CITY], hi: ['It takes coins, notes, and your dignity.', 'They all take a run at it. You\'re not supposed to take a run at it.', 'A man proposed to that machine last week. It was a long night.'], do: 'Watch somebody try', p: 0, say: ['He takes off his jacket and gives it to his girlfriend. He takes off his watch. He hits it, and it says 214. She gives him back his jacket.'] };

export class Go {
  constructor(on) { Object.assign(this, { on, phase: 'live', free: 1, P: [], stat: [[]], score: [0, 0], gym: 1, st: 'power', t: 0, n: 0, all: [], best: 0, p: 0, a: 0, b: { x: 0, y: 1, z: 0 }, me: { x: 0, y: 0, z: 0, sta: 1 }, has: 0, s: 0, swing: 0 }); }
  /** it fills slowly and then all at once, and then it's empty again */
  power() { const u = this.t * (.78 + this.n * .07) % 1; return u ** 1.9; }
  aim() { const u = this.t * (1.25 + this.n * .18) % 2; return u < 1 ? u * 2 - 1 : 3 - u * 2; }
  step(dt, c) {
    if (this.phase !== 'live') return; this.t += dt; c ||= {};
    if (this.st === 'power') { this.p = this.power(); if (c.shootP && this.t > .2) { this.lock = this.p; this.st = 'aim'; this.t = .35; this.on('lock'); } return; }
    if (this.st === 'aim') { this.a = this.aim(); if (c.shootP && this.t > .5) { this.st = 'hit'; this.t = 0; const k = this.lock * (1 - Math.min(.5, abs(this.a) * .5)); this.s = Math.round(clamp(130 + 868 * k ** 1.08 + (random() - .5) * 14, 60, 999)); this.on('swing'); } return; }
    if (this.st === 'hit') { if (!this.did && this.t > .16) { this.did = 1; this.swing = this.lock; this.on('hit', this.s); } if (this.t > 2.7) { this.did = 0; this.all.push(this.s); this.best = Math.max(this.best, this.s); this.n++; this.t = 0; if (this.n > 2) { this.st = 'done'; this.on('done'); } else this.st = 'power'; } return; }
    if (this.t > .8) { this.phase = 'over'; this.on('over'); }
  }
}

export class Punch extends Out {
  constructor(A) { super(A, 'punch'); this.title = 'Three goes'; this.bye = 'Shake your hand out'; this.again = `Three more, ${A.cash(COST)}`; this.name = 'the punching machine'; this.inT = 1.3; }
  price = COST;
  rank() { return Math.min(5, this.A.rec.w.punch || 0); }
  offer(R) { return { t: `Hit the punching machine, ${this.A.cash(COST)}`, f: () => this.ask(R) }; }
  ask(R) { const A = this.A, n = this.rank(), N = LIFE.xpunch.n; A.ask(N, '', n > 4 ? 'You\'re at the top. I\'ve had people come and take pictures of your name. It\'s not even your name, it says "YOU".' : `Three hits. ${n ? `You're over ${BOARD[n - 1][0]} now. ` : ''}Beat ${BOARD[n][1]}. That's ${BOARD[n][0]}. I'll give you ${A.cash(PAY[n])}, and I'll write it on the board.`, [[`Three goes, ${A.cash(COST)}`, () => { if (A.walk.pay(COST)) A.start('punch', { R }); }], ['Who\'s on the board?', () => A.walk.say(N, '', [...BOARD].reverse().map(([a, b], i) => `${b}. ${a}.${4 - i < n ? ' Beaten.' : ''}`))], ['How do I do it?', () => this.rules()], ['My hand hurts just looking at it']]); }
  how() { return [this.key('Press Punch when the bar\'s nearly full. If you wait too long, it\'s empty again.', 'Press {2} when the bar\'s nearly full. If you wait too long, it\'s empty again.', 'Press Space when the bar\'s nearly full. If you wait too long, it\'s empty again.'), 'Then press it again when the mark\'s in the middle. That\'s where you hit it.', 'You get three. Only the best one counts.']; }
  hint() { return this.key('Punch when it\'s nearly full, then again in the middle', '{2} when it\'s nearly full, then again in the middle', 'Space when it\'s nearly full, then again in the middle'); }
  build() {
    if (this.built) return; this.built = 1; const g = this.g, b = new GB(); b.limb([0, 0, 0], [0, -.5, 0], .02, .02, col('#8d979e')); b.ball(0, -.66, 0, .17, col('#c4281c'), .05, [0, 0], 1.15, 18); b.cyl(0, -.7, -.62, 0, .174, .174, 20, col('#f4efe2')); this.pad = new THREE.Mesh(b.build(), this.A.mats.c); this.pad.position.set(0, 2.02, -.16); g.add(this.pad);
    const c = this.cv = document.createElement('canvas'); c.width = 512; c.height = 400; this.tx = new THREE.CanvasTexture(c); this.tx.colorSpace = THREE.SRGBColorSpace; const m = this.scr = new THREE.Mesh(new THREE.PlaneGeometry(.72, .56), new THREE.MeshBasicMaterial({ map: this.tx })); m.position.set(0, 1.93, -.382); g.add(m);
  }
  paint(n, l = '') {
    const c = this.cv, x = c.getContext('2d'), R = this.rank(); const k = `${n}|${l}|${R}`; if (k === this.pk) return; this.pk = k; x.fillStyle = '#0a0c12'; x.fillRect(0, 0, 512, 400); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 190px "Arial Narrow",Arial,sans-serif'; x.fillStyle = '#2a1416'; x.fillText('888', 256, 112); x.fillStyle = l === 'top' ? '#ffd34a' : '#ff3a3a'; x.fillText(String(n).padStart(3, '0'), 256, 112); x.font = '700 30px Arial,sans-serif'; [...BOARD].reverse().forEach(([a, b], i) => { const y = 226 + i * 36, j = 4 - i; x.fillStyle = j < R ? '#4a5058' : j === R ? '#ffd34a' : '#cfd8e4'; x.textAlign = 'left'; x.fillText(a.length > 20 ? a.slice(0, 19) + '.' : a, 28, y); x.textAlign = 'right'; x.fillText(String(b), 484, y); }); this.tx.needsUpdate = true;
  }
  begin(o) {
    this.build(); const R = o.R; this.at(R, R.w / 2, -R.D / 2 - .45); const m = this.mine(); m.position.set(.06, 0, .5); m.rotation.y = PI; this.L = this.wake(R); [[-1.25, .95], [-.75, 1.75], [-1.75, .4], [1.5, -.35]].forEach(([x, z], i) => { const q = this.L[i]; if (q) { q.position.x = x; q.position.z = z; q.rotation.y = Math.atan2(-x, -z); } }); for (const q of this.L) idle(q, ['phone', 'fold', 'shift', 'laugh'], 5); this.keep = R.built.keep?.m; { const l = R.pad, ix = R.built.g.children[0].geometry.index; this.kept = ix.array.slice(...l); ix.array.fill(0, ...l); ix.addUpdateRange(l[0], l[1] - l[0]); ix.needsUpdate = true; } this.pa = 0; this.pv = 0; this.cnt = 0; this.paint(0); base(m, 'wind'); this.r0 = this.rank(); this.gain = 0; const G = this.G = new Go((k, d) => this.A.event(k, d)); G.me.m = m; this.A.rec.b.punchn = (this.A.rec.b.punchn || 0) + 1; return G;
  }
  board(o) { const G = o.G, n = this.rank(), B = BOARD[Math.min(4, n)]; return ['Best', `${G.best}`, G.st === 'power' ? 'How hard?' : G.st === 'aim' ? 'Now hit it' : '', `Go ${Math.min(3, G.n + 1)} of 3`, B[1], n > 4 ? 'You\'re top' : B[0].split(/,| \(/)[0]]; }
  labels() { return ['Punch', null, null]; }
  things(dt, G) {
    this.t += dt; const P = this.pad; this.pv += (-this.pa * 46 - this.pv * 1.5) * dt; this.pa += this.pv * dt; if (this.pa > 1.45) { this.pa = 1.45; this.pv *= -.35; } P.rotation.x = this.pa; // away from you is up into the machine
    if (G.st === 'hit' && G.did && G.t > .45) { const u = clamp((G.t - .45) / 1.35, 0, 1), n = Math.round(G.s * (1 - (1 - u) ** 2.2)); if (n !== this.cnt) { if ((n / 40 | 0) !== (this.cnt / 40 | 0) && this.A.snd.ok) this.A.snd.note(300 + n * .9, .03, 0, 'square', .12); this.cnt = n; } this.paint(n, u >= 1 && G.s > BOARD[4][1] ? 'top' : ''); if (u >= 1 && !this.told1) { this.told1 = 1; this.react(G.s); } } else if (G.st === 'power') { this.told1 = 0; this.paint(G.n ? G.all.at(-1) : 0); }
    const m = this.me; m.position.z = damp(m.position.z, G.st === 'hit' && G.t < .5 ? .36 : .56, 14, dt); if (G.st === 'power') this.gauge(G.p, .8, .985); else if (G.st === 'aim') this.gauge((G.a + 1) / 2, .4, .6); else this.gauge(null);
  }
  /** beaten somebody on the board? */
  react(s) { const A = this.A, r = A.rec, L = this.L; let n = this.rank(), up = 0; while (n < 5 && s > BOARD[n][1]) { this.gain += PAY[n]; n++; up = 1; } r.w.punch = n; if (s > (r.b.punch || 0)) r.b.punch = s; A.keep(); if (up) { this.pk = ''; for (const q of L) act(q, 'cheer', { wait: random() * .3 }); if (this.keep) act(this.keep, 'cheer'); if (A.snd.ok) [523, 659, 784, 1047].forEach((f, i) => A.snd.note(f, .14, i * .08, 'square', .22)); A.buzz(.8, .8, 400); this.shout(pick([`That's ${BOARD[n - 1][0].split(/,| \(/)[0]} gone!`, 'Write it down! Write it DOWN!', 'Did you see the number?'])); } else { const l = s > 700 ? ['Not bad. Not bad at all.', 'I felt that one from here.'] : s > 400 ? ['My sister got more than that.', 'Again. You were thinking about it.'] : ['Did you hit it or ask it a question?', 'It says "try again." That\'s the machine being kind.', 'I think it was the wind.']; if (random() < .8) this.shout(pick(l)); for (const q of L) if (random() < .5) act(q, s > 700 ? 'yes' : 'laugh', { wait: random() * .4 }); } }
  view(o, up) {
    const G = o.G; if (o.st === 'in') { const u = smooth(0, 1.3, o.t); return [V(lerp(-2.4, 1.75, u), lerp(1.7, 1.5, u), lerp(2.6, 1.7, u)), V(0, lerp(1.2, 1.38, u), lerp(-.3, .05, u)), up ? 70 : 50]; } if (o.st === 'end') return [V(-1.3, 1.6, 2.0), V(0, 1.4, 0), up ? 70 : 50];
    if (G.st === 'hit' && G.t > .5) return [V(.6, 1.95, 1.12), V(.02, 1.9, -.3), up ? 64 : 46]; return [V(1.75 - (G.st === 'aim' ? .2 : 0), 1.5, 1.7 - (G.st === 'aim' ? .2 : 0)), V(0, 1.36, .05), (up ? 66 : 47) - (G.st === 'aim' ? 4 : 0)];
  }
  shout(l) { const q = pick(this.L || []); if (!q) return; const p = this.world(q.position.x, q.position.z); this.A.walk.happen?.street?.shout?.(() => [p[0], this.R.fy + 1.95, p[1]], l, 30); }
  event(k, d) {
    const A = this.A, s = A.snd, t = s.ok ? s.c.currentTime : 0, G = this.G;
    switch (k) {
      case 'lock': if (s.ok) s.note(300 + G.lock * 500, .08, 0, 'square', .2); A.buzz(.2, .2, 60); return;
      case 'swing': base(this.me, null); act(this.me, 'haym'); if (s.ok) s.noise(t, .18, .16, 'bandpass', 900, .8, s.sfx); return;
      case 'hit': this.pv = 7 + G.lock * 17; A.shake = .1 + G.lock * .25; if (s.ok) { s.kick(t, .5 + G.lock * .6, s.sfx, 105); s.noise(t, .1, .3 + G.lock * .3, 'lowpass', 900, .8, s.sfx); s.noise(t + .16, .08, .16, 'bandpass', 1400, 2, s.sfx); } A.buzz(.6 + G.lock * .4, .7, 220); setTimeout(() => this.G === G && G.phase === 'live' && G.n < 3 && base(this.me, 'wind'), 1900); return;
      case 'done': base(this.me, null); act(this.me, 'wrist'); return; case 'over': A.end(); return;
    }
  }
  won() { return this.gain > 0; }
  told(o) { const G = o.G, n = this.rank(), r = this.A.rec; o.prize = this.gain; this.A.walk.jobs.quests?.played?.('punch', G.best); return `${G.all.join(', ')}. ${this.gain ? `You're over ${BOARD[n - 1][0]} now.${n < 5 ? ` Next is ${BOARD[n][0]}, with ${BOARD[n][1]}.` : ' That\'s the whole board.'}` : n < 5 ? `${BOARD[n][0]} is still up there with ${BOARD[n][1]}.` : 'You\'re still top. The machine doesn\'t care.'}`; }
  leave() { base(this.me, null); { const l = this.R.pad, ix = this.R.built.g.children[0].geometry.index; ix.array.set(this.kept, l[0]); ix.addUpdateRange(l[0], l[1] - l[0]); ix.needsUpdate = true; } this.sleep(this.L); this.L = null; this.exit = [0, this.R.D / 2 + .6]; return super.leave(); }
}
const AT = { taipei: [[15, 36.5, 0], [-346, 200, -PI / 2]], seoul: [[25.9, 43.4, 0], [-346, 176, -PI / 2]], shanghai: [[18, 15.5, 0], [-346, 216, -PI / 2]] }[CITY];
export function punchers(street) { for (const [x, z, a] of AT) street.add('xpunch', x, z, a, W, D, { gap: .6 }); }

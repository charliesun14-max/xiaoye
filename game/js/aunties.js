// Dancing in the square with the women who do it every night. She calls a step, everybody does it on the next beat, and then she stops calling.
// Do well and tomorrow you stand one row further forward. Measured from the middle of your place: -Z towards the woman in front, X to the right.
import { clamp, lerp, smooth, damp } from './core.js';
import { CITY } from './where.js';
import { LIFE } from './life.js';
import './street.js';
import { ACTS, motion as A1, act, base } from './acts.js';
import { Out, V, pick, PI } from './outkit.js';

const both = (s, e, u, x = {}) => ({ d: s, de: e, do: u, o: s, oe: e, oo: u, ...x }), R0 = both(-.35, -.9, .06, { h1: -.12, k1: .24, h2: -.12, k2: .24 }), knee = (a, b) => ({ h1: -a, k1: a * 1.9, h2: -b, k2: b * 1.9 });
Object.assign(ACTS, {
  sway: A1(1.07, [[0, { ...R0, tw: -.08 }], [.25, { ...R0, ...knee(.28, .05), tw: 0 }], [.5, { ...R0, tw: .08 }], [.75, { ...R0, ...knee(.05, .28), tw: 0 }], [1, { ...R0, tw: -.08 }]], { loop: 1 }),
  stL: A1(.5, [[0, R0], [.4, { d: -1.5, de: -.3, do: -.5, o: -1.3, oe: -.2, oo: .75, tw: .38, t: .15, ...knee(.12, .42) }], [1, R0]]), stR: A1(.5, [[0, R0], [.4, { o: -1.5, oe: -.3, oo: -.5, d: -1.3, de: -.2, do: .75, tw: -.38, t: -.15, ...knee(.42, .12) }], [1, R0]]),
  stF: A1(.5, [[0, R0], [.4, both(-2.85, -.25, .16, { n: -.15, ...knee(.05, .3) })], [1, R0]]), stB: A1(.5, [[0, R0], [.4, both(-.95, -.2, .3, { b: .3, n: .1, ...knee(.62, .62) })], [1, R0]]),
  stC: A1(.5, [[0, R0], [.3, both(-1.5, -.75, .32)], [.45, both(-1.5, -.8, -.4)], [.7, both(-1.45, -.8, -.36)], [1, R0]]),
});
const MOVE = { L: ['Left', 'stL', -.42, 0, 180], R: ['Right', 'stR', .42, 0, 0], F: ['Up', 'stF', 0, -.3, 270], B: ['Down', 'stB', 0, .25, 90], C: ['Clap', 'stC', 0, 0, null] }, BPM = 112, BEAT = 60 / BPM;
const WHO = { taipei: 'Auntie Fei', seoul: 'Mrs. Kwak', shanghai: 'Teacher Liu' }[CITY];
{ const L = LIFE.xdance; if (L) L.n = CITY === 'taipei' ? L.n : `Dance leader ${WHO}`; }
const ROW = ['the back row', 'the fourth row', 'the third row', 'the second row', 'the front row'];
const SAY = { good: ['"Look at that. Somebody taught this one."', '"Who are you, and why aren\'t you married?"', '"Better than my husband."', '"See? It\'s only walking, with opinions."'], bad: ['"Other left, dear."', '"It\'s all right. I kicked a man on my first night."', '"Watch my feet, not hers. She\'s showing off."', '"Breathe. It\'s not an exam."'], alone: ['"Now without me!"', '"I\'m not saying it. You know it!"', '"Again! Nobody help them!"'] };
/** the tune: steps of a five-note scale, two to a beat. 9 is a rest */
const TUNE = { taipei: [4, 4, 3, 2, 1, 2, 3, 9, 4, 5, 4, 3, 2, 9, 2, 9, 3, 3, 2, 1, 0, 1, 2, 9, 3, 2, 1, 0, 0, 9, 9, 9], seoul: [0, 9, 0, 2, 3, 3, 2, 9, 3, 4, 5, 4, 3, 9, 3, 9, 5, 5, 4, 3, 2, 3, 4, 9, 3, 2, 0, 2, 0, 9, 9, 9], shanghai: [2, 3, 4, 9, 5, 4, 3, 2, 3, 9, 2, 9, 0, 1, 2, 9, 2, 3, 4, 9, 5, 7, 5, 4, 3, 9, 2, 1, 0, 9, 9, 9] }[CITY], SCALE = [0, 2, 4, 7, 9, 12, 14, 16];

class Go {
  constructor(on) {
    Object.assign(this, { on, phase: 'live', free: 1, P: [], stat: [[]], score: [0, 0], gym: 1, st: 'dance', t: -BEAT * 4, pts: 0, max: 0, combo: 0, b: { x: 0, y: 1, z: 0 }, me: { x: 0, y: 0, z: 0, sta: 1 }, has: 0, eighth: -9, done: 0 });
    // bars of eight beats: slow, then quicker, and every third one from memory
    const L = this.L = []; let at = 4; const K = 'LRFBC', roll = (n, s) => { let last = ''; return Array.from({ length: n }, (_, i) => { let k; do k = K[Math.random() * (s < 2 ? 3 : 5) | 0]; while (k === last && Math.random() < .8 || i === n - 1 && s > 1 && 0); last = k; return k; }); };
    for (let b = 0; b < 12; b++) { const alone = b % 3 === 2, gap = b < 3 ? 2 : b < 9 ? (b % 2 ? 1 : 2) : 1, n = 8 / gap, k = alone ? this.was : roll(n, b); const g = alone ? this.wg : gap; k.forEach((m, i) => L.push({ m, t: (at + i * g) * BEAT, alone, bar: b, i, g })); this.was = k; this.wg = g; at += 8; if (b === 5) at += 4; }
    this.end = (at + 2) * BEAT; this.max = L.length * 100;
  }
  step(dt, c) {
    if (this.phase !== 'live') return; this.t += dt; const e = Math.floor(this.t / BEAT * 2); while (this.eighth < e) { this.eighth++; this.on('eighth', this.eighth); } const L = this.L;
    if (c) { const d = { L: c.x < -.55, R: c.x > .55, F: c.z < -.55, B: c.z > .55, C: !!c.shoot }, w = this.dn || {}; for (const k in d) if (d[k] && !w[k]) this.press(k); this.dn = d; }
    for (const q of L) { if (!q.called && this.t > q.t - BEAT * Math.min(1, q.g)) { q.called = 1; this.on('call', q); } if (!q.led && this.t > q.t - .03) { q.led = 1; this.on('led', q); } if (!q.hit && this.t > q.t + .2) { q.hit = -1; this.combo = 0; this.done++; this.on('miss', q); } }
    if (this.t > this.end) { this.phase = 'over'; this.st = 'end'; this.on('over'); }
  }
  press(k) { let b = null, bd = .23; for (const q of this.L) if (!q.hit) { const d = Math.abs(q.t - this.t); if (d < bd) { bd = d; b = q; } } this.on('me', k); if (!b) return; if (b.m !== k) { if (bd < .13) { b.hit = -1; this.combo = 0; this.done++; this.on('wrong', b); } return; } b.hit = 1; this.done++; const g = bd < .085 ? 2 : 1; this.combo++; this.pts += g > 1 ? 100 : 65; this.on('hit', { g, early: b.t > this.t, q: b }); }
  now() { return this.L.find(q => !q.hit && q.t > this.t - .2); }
}

export class Aunties extends Out {
  constructor(A) { super(A, 'aunties'); this.title = 'The square'; this.bye = 'Thank them and go'; this.again = 'One more dance'; this.name = 'dancing in the square'; this.inT = 1.9; }
  row() { return Math.min(4, this.A.rec.b.row || 0); }
  offer(R) { return { t: `Dance, in ${ROW[this.row()]}`, f: () => this.ask(R) }; }
  ask(R) { const A = this.A, r = this.row(), n = A.rec.b.aunt || 0; A.ask(WHO, '', !n ? 'There\'s always room in the back row. I call it, you do it. If you get lost, clap.' : r > 3 ? 'You\'re up here with me now. Don\'t look at me. They\'re looking at you.' : `You're in ${ROW[r]} tonight. Do it well and I'll move you up.${r > 1 ? ' Two of them have complained already. Good.' : ''}`, [['Go on, then', () => A.start('aunties', { R })], ['How do I do it?', () => this.rules()], ['I\'ll only watch']]); }
  how() { return [this.key('She calls a step. Push the stick that way, on the beat, when the ring closes.', 'She calls a step. Push the left stick that way, on the beat, when the ring closes.', 'She calls a step. Press A, D, W or S on the beat, when the ring closes.'), this.key('When she says clap, press Clap.', 'When she says clap, press {2}.', 'When she says clap, press Space.'), 'Every third time she stops calling, and you do the last steps again from memory. If you\'re stuck, watch the others.']; }
  hint() { return this.key('Push the stick the way she calls, when the ring closes', 'Push the left stick the way she calls, when the ring closes', 'A, D, W and S for the steps, Space to clap, when the ring closes'); }
  begin(o) {
    const R = o.R, row = this.row(), j = 4 - row; this.j = j; const zr = -R.D + 3 + j * 1.25 + (j > 3 ? .15 : 0); this.at(R, R.w / 2, zr); const m = this.mine(); m.rotation.y = PI; this.gals = this.wake(R); // whoever stood in your place goes to the back
    let n = null, bd = 1.05; for (const g of this.gals) { const d = Math.hypot(g.position.x, g.position.z); if (d < bd) { bd = d; n = g; } } if (n) n.position.set(R.w * .5 - .6, 0, -.35 - zr + (j > 3 ? 0 : .2)); for (const g of this.gals) { if (g !== n && Math.hypot(g.position.x, g.position.z) < .75) g.position.x += g.position.x < 0 ? -.35 : .35; g.home = [g.position.x, g.position.z]; g.late = (Math.random() - .3) * .13; g.off = [0, 0]; base(g, 'sway'); g.A.bt = 0; }
    this.boss = R.built.keep?.m; if (this.boss) { base(this.boss, 'sway'); this.boss.A.bt = 0; this.bh = [this.boss.position.x, this.boss.position.z]; this.bo = [0, 0]; } base(m, 'sway'); m.A.bt = 0; this.mo = [0, 0]; this.q = []; this.miss = 0; const G = this.G = new Go((k, d) => this.A.event(k, d)); G.me.m = m; this.A.rec.b.aunt = (this.A.rec.b.aunt || 0) + 1; this.hud(1); return G;
  }
  hud(on) { let e = this.el2; if (!e) { e = this.el2 = document.createElement('div'); e.id = 'oaC'; e.innerHTML = '<svg viewBox="-50 -50 100 100"><circle r="30"/><circle class="r" r="30"/><path d="M-16-9H2V-20L22 0 2 20V9H-16Z"/><g><path d="M-14-6-4-18 4-4-2 14-14 12Z"/><path d="M14-6 4-18-4-4 2 14 14 12Z" opacity=".6"/></g></svg><b></b>'; document.body.append(e); } e.className = on ? 'on' : ''; }
  board(o) { const G = o.G, p = G.done ? Math.round(G.pts / (G.done * 100) * 100) : 100; return ['In step', `${p}%`, G.combo > 2 ? `${G.combo} in a row` : 'With the others', ROW[this.row()].replace(/^the /, '').replace(/^./, c => c.toUpperCase()), this.A.rec.b.aunties || 0, 'Best']; }
  labels() { return ['Clap', null, null]; }
  move(m, k, off) { act(m, MOVE[k][1]); if (off) { off[0] = MOVE[k][2]; off[1] = MOVE[k][3]; } }
  things(dt, G) {
    this.t += dt; const q = G.phase === 'live' ? G.now() : null, e = this.el2; if (e) { const show = q && G.t > q.t - BEAT * Math.max(1.05, q.g), a = q?.alone; e.classList.toggle('w', !show); if (show) { const u = clamp((q.t - G.t) / (BEAT * Math.min(1, q.g)), 0, 1), M = MOVE[q.m]; e.children[0].children[1].setAttribute('r', (30 + u * 26).toFixed(1)); const p = e.children[0].children[2], g = e.children[0].children[3]; p.style.display = a || M[4] === null ? 'none' : ''; g.style.display = a || M[4] !== null ? 'none' : ''; if (M[4] !== null) p.setAttribute('transform', `rotate(${M[4]})`); const t = a ? '?' : M[0]; if (e.lastChild.textContent !== t) e.lastChild.textContent = t; e.classList.toggle('al', !!a); } }
    for (let i = 0; i < this.q.length;) { const w = this.q[i]; if ((w.t -= dt) <= 0) { this.move(w.m, w.k, w.off); this.q.splice(i, 1); } else i++; } const f = Math.exp(-dt * 3.2), go = (m, h, off, cur) => { cur[0] = damp(cur[0], off[0], 11, dt); cur[1] = damp(cur[1], off[1], 11, dt); off[0] *= f; off[1] *= f; m.position.x = h[0] + cur[0]; m.position.z = h[1] + cur[1]; };
    for (const g of this.gals) go(g, g.home, g.off, g.cur ||= [0, 0]); go(this.me, [0, 0], this.mo, this.mc ||= [0, 0]); if (this.boss) { const c = Math.cos(this.R.yaw), s = Math.sin(this.R.yaw), k = this.bc ||= [0, 0]; k[0] = damp(k[0], this.bo[0], 11, dt); k[1] = damp(k[1], this.bo[1], 11, dt); this.bo[0] *= f; this.bo[1] *= f; this.boss.position.x = this.bh[0] + k[0] * c + k[1] * s; this.boss.position.z = this.bh[1] - k[0] * s + k[1] * c; }
  }
  view(o, up) {
    const G = o.G, back = this.j * 1.25 + 1.3; if (o.st === 'in') { const u = smooth(0, 1.9, o.t); return [V(lerp(-4.6, 1.5, u), lerp(1, 2.5, u), lerp(-back - .4, 3.6, u)), V(0, lerp(1.2, .9, u), lerp(-back * .5, -back, u)), up ? 66 : 50]; }
    if (o.st === 'end') { const a = o.t * .1; return [V(Math.sin(a) * .5 + .2, 1.62, -1.02), V(0, 1.36, 0), up ? 70 : 56]; } const s = Math.sin(this.t * .16); return [V(1.5 * s, 2.55 + Math.sin(this.t * .11) * .2, 3.7), V(0, .95, -Math.max(2, back * .75)), up ? 66 : 48];
  }
  event(k, d) {
    const A = this.A, s = A.snd, t = s.ok ? s.c.currentTime : 0, G = this.G;
    switch (k) {
      case 'eighth': { const i = d, b = i >> 1; if (!s.ok || i < -7) return; if (i < 0) { if (!(i & 1)) s.note(660, .06, 0, 'square', .18); return; } if (!(i & 1)) { s.kick(t, .34, s.sfx, 105); if (b % 2) s.noise(t, .11, .2, 'bandpass', 1700, .8, s.sfx); } else s.noise(t, .03, .1, 'highpass', 7000, .7, s.sfx); const r = [0, 0, 5, 7][b >> 2 & 3]; s.note(82.4 * 2 ** (r / 12) * (i & 1 ? 2 : 1), .16, 0, 'triangle', .42); const n = TUNE[i % TUNE.length]; if (n < 9) { const f = 392 * 2 ** (SCALE[n] / 12); s.note(f, .2, 0, 'sawtooth', .1); s.note(f * 1.005, .22, 0, 'square', .06); } return; }
      case 'call': if (!d.alone && this.boss) A.walk.happen?.street?.shout?.(() => [this.boss.position.x, this.R.fy + 1.95, this.boss.position.z], `${MOVE[d.m][0]}!`, 30); if (d.alone && !d.i) { A.say(null, pick(SAY.alone), 2.4); if (s.ok) s.note(1320, .1, 0, 'triangle', .4); } return;
      case 'led': if (this.boss && !d.alone) this.move(this.boss, d.m, this.bo); for (const g of this.gals) if (!d.alone || Math.random() < .93) this.q.push({ t: Math.max(0, .02 + g.late + Math.random() * .03 + (d.alone ? .05 : 0)), m: g, k: d.m, off: g.off }); return;
      case 'me': this.move(this.me, d, this.mo); if (d === 'C' && s.ok) s.noise(t, .05, .4, 'bandpass', 1500, 1.4, s.sfx); return;
      case 'hit': A.feel({ good: d.g, early: d.early, c: 0 }); if (d.g > 1) A.buzz(.25, .5, 80); if (G.combo === 10 || G.combo === 25) A.say(null, pick(SAY.good), 2.6); this.miss = 0; return;
      case 'wrong': case 'miss': if (++this.miss === 3) { A.say(null, pick(SAY.bad), 2.8); this.miss = -4; } if (s.ok && k === 'wrong') s.note(150, .08, 0, 'sine', .3); return;
      case 'over': this.hud(0); for (const g of [...this.gals, this.boss, this.me]) if (g) { base(g, null); act(g, 'clap', {}) || act(g, 'cheer'); } A.end(); return;
    }
  }
  pct(G) { return Math.round(G.pts / G.max * 100); }
  won(G) { return this.pct(G) >= 60; }
  told(o) { const r = this.A.rec, p = this.pct(o.G), old = r.b.aunties || 0, row = this.row(); if (p > old) r.b.aunties = p; let t = `${p}% in step.${p > old && old ? ` Your best was ${old}.` : ''}`; if (p >= 72 && row < 4) { r.b.row = row + 1; t += ` ${WHO} takes you by the sleeve and moves you up. ${ROW[row + 1].replace(/^./, c => c.toUpperCase())}, from now on.`; } else if (p >= 72) t += ' Somebody\'s filming. The front row pretends not to notice.'; else if (p >= 45) t += ' "Not bad," she says. "Drink some water. You\'re all shoulders."'; else t += ' "You came," she says. "That\'s most of it."'; this.A.walk.fx?.('zip'); this.A.walk.jobs.quests?.played?.('aunties', p); return t; }
  leave() { this.hud(0); const R = this.R; this.sleep(this.gals); this.gals = null; if (this.boss) { base(this.boss, null); this.boss.position.x = this.bh[0]; this.boss.position.z = this.bh[1]; } this.exit = [0, .7 - this.g.position.length() * 0 + (-.35 - (-R.D + 3 + this.j * 1.25 + (this.j > 3 ? .15 : 0)))]; return super.leave(); }
}

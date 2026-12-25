// Sitting in with a busker. They've got the song, you've got a wooden box to drum on. Every so often they stop and look at you, and those four beats are yours.
// Measured from the busker: they face +Z, towards the people. You sit on the box, a little in front and to one side.
import { THREE, GB, col, clamp, lerp, smooth, damp } from './core.js';
import { CITY } from './where.js';
import { LIFE } from './life.js';
import './street.js';
import { posture } from './patrons.js';
import { act, idle } from './acts.js';
import { Out, V, pick, PI, put, grab } from './outkit.js';

const SEAT = .46, { sin, cos, random, hypot: hyp, abs } = Math, mf = m => 440 * 2 ** ((m - 69) / 12);
/** name, beats a minute, chords (root, minor?) one to a bar, what you play in eighths (b low, s slap, x both), what they sing, what's in the case at the end */
const SONGS = [
  ['Last Bus Home', 86, [[57, 1], [53, 0], [60, 0], [55, 0]], ['b...s...', 'b..bs...', 'b...s..b'], 200],
  ['Two Umbrellas', 108, [[60, 0], [57, 1], [65, 0], [67, 0]], ['b.b.s...', 'b..bs.b.', 'b.sbs...', 'bb..s.s.'], 400],
  ['Nobody\'s Birthday', 128, [[62, 1], [60, 0], [58, 0], [57, 0]], ['b.bss.b.', 'bs.bs.sb', 'x.bbs.b.', 'b.sbx.ss'], 800],
], BARS = 20, LOOK = 1.7;
/** the tune, made once for each song so that it's always the same one */
const tune = i => { let s = 7 + i * 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [0, 2, 4, 7, 9, 12, 14, 16], M = [0, 1].map(() => { const o = []; let p = 3; for (let e = 0; e < 16; e++) { const on = e % 4 === 0 || r() < .42; if (on) { p = clamp(p + ((r() * 5 | 0) - 2), 0, 7); o.push([e, p, 1 + (r() * 2 | 0)]); } } return o; }); return b => { const m = M[(b >> 2) % 3 === 2 ? 1 : 0], h = b % 2 * 8; return m.filter(q => q[0] >= h && q[0] < h + 8).map(([e, p, l]) => [e - h, P[p], l]); }; };

export class Go {
  constructor(on, i) {
    const [, bpm, , pat] = SONGS[i]; Object.assign(this, { on, i, phase: 'live', free: 1, P: [], stat: [[]], score: [0, 0], gym: 1, st: 'play', E: 60 / bpm / 2, b: { x: 0, y: 1, z: 0 }, me: { x: 0, y: 0, z: 0, sta: 1 }, has: 0, pts: 0, max: 0, done: 0, combo: 0, coins: 0, e: -1, fill: 0, free1: [] }); this.t = -this.E * 8; const L = this.L = [];
    for (let b = 2; b < BARS; b++) { if (b % 6 === 1) { this.free1.push(b); continue; } const p = pat[b < 6 ? (b % 2 ? 0 : Math.min(1, b >> 1 & 1)) : (b * 5 + (b >> 2)) % pat.length]; for (let e = 0; e < 8; e++) if (p[e] !== '.') L.push({ t: (b * 8 + e) * this.E, k: p[e] }); } L.push({ t: BARS * 8 * this.E, k: 'x' }); this.end = (BARS * 8 + 5) * this.E;
  }
  bar() { return Math.floor(this.t / this.E / 8 + 1e-6); }
  solo() { return this.free1.includes(this.bar()); }
  step(dt, c) {
    if (this.phase !== 'live') return; this.t += dt; const e = Math.floor(this.t / this.E); while (this.e < e) { this.e++; this.on('eighth', this.e); } if (c) { if (c.shootP && c.passP || c.stealP) this.press('x'); else if (c.shootP) this.press('b'); else if (c.passP) this.press('s'); }
    for (const q of this.L) if (!q.hit && this.t > q.t + .16) { q.hit = -1; this.combo = 0; this.done++; this.on('miss', q); } if (this.t > this.end) { this.phase = 'over'; this.st = 'end'; this.on('over'); }
  }
  press(k) {
    this.on('drum', k); if (this.solo()) { const d = abs(this.t / this.E - Math.round(this.t / this.E)) * this.E, g = d < .06; this.fill++; if (this.fill < 11) { this.pts += g ? 40 : 10; } this.on('solo', g); return; }
    let b = null, bd = .15; for (const q of this.L) if (!q.hit) { const d = abs(q.t - this.t); if (d < bd) { bd = d; b = q; } } if (!b) { this.combo = 0; this.on('stray'); return; } if (b.k !== k) { if (b.k === 'x' && !b.half) { b.half = k; return; } if (b.k === 'x' && b.half !== k) { /* the other hand came along */ } else { b.hit = -1; this.combo = 0; this.done++; this.on('miss', b); return; } } b.hit = 1; this.done++; this.combo++; const g = bd < .065 ? 2 : 1; this.pts += g > 1 ? 100 : 65; this.on('hit', { g, q: b });
  }
  pc() { return this.done ? Math.min(100, Math.round(this.pts / (this.done * 100) * 100)) : 100; }
}

export class Busk extends Out {
  constructor(A) { super(A, 'busk'); this.title = 'Sitting in'; this.bye = 'Give the box back'; this.again = 'One more song'; this.solo = 1; this.name = 'playing with a busker'; this.inT = 1.6; }
  lv() { return Math.min(2, this.A.rec.w.busk || 0); }
  offer(R) { return { t: 'Sit in on the drum box', f: () => this.ask(R) }; }
  ask(R) { const A = this.A, w = A.rec.w.busk || 0, i = this.lv(), go = i => A.start('busk', { R, i }); A.ask('Busker', '', w ? w > 2 ? 'There you are. People ask me where my drummer is. I say you\'ve got a real job.' : `You kept time for me. Do you know how rare that is? There's a quicker one. It's called "${SONGS[i][0]}".` : `You see that box? My drummer sold his half of the act and moved to the coast. Sit on it, hit it when I nod. We split what's in the case.`, [[`Play "${SONGS[i][0]}"`, () => go(i)], ...SONGS.slice(0, w ? Math.min(3, w + 1) : 0).map((s, j) => j !== i && [`Play "${s[0]}"`, () => go(j)]).filter(Boolean), ['How do I do it?', () => this.rules()], ['I\'d rather listen']]); }
  how() { return ['The notes slide along to the line. Hit the box when they get there.', this.key('A big dot is a low hit, press Low. A ring is a slap, press Slap. If they come together, press Both.', 'A big dot is a low hit, press {2}. A ring is a slap, press {0}. If they come together, press {1}.', 'A big dot is a low hit, press Space. A ring is a slap, press E. If they come together, press F.'), 'When the bar lights up, it\'s your turn. Play whatever you like for four beats, and keep to the beat.']; }
  hint() { return this.key('Low for a dot, Slap for a ring, when they reach the line', '{2} for a dot, {0} for a ring, {1} for both, when they reach the line', 'Space for a dot, E for a ring, F for both, when they reach the line'); }
  build() {
    if (this.built) return; this.built = 1; const g = this.g, b = new GB(), W = col('#a8743c'); b.cube(0, .23, 0, .31, .46, .31, W); b.cube(0, .23, .158, .29, .44, .006, col('#c89a5a')); b.cyl(0, .16, .17, 0, .001, .001, 6, W); for (const [x, y] of [[-.12, .42], [.12, .42], [-.12, .04], [.12, .04]]) b.cube(x, y, .163, .012, .012, .004, col('#3a2a1c')); this.box = new THREE.Mesh(b.build(), this.A.mats.c); g.add(this.box);
    const c = new GB(); c.cyl(0, -.003, .003, 0, .02, .02, 10, col('#e8c85a'), .6); const C = c.build(); this.coins = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(C, this.A.mats.c); m.visible = false; g.add(m); return m; });
  }
  hud(on) { let e = this.lane; if (!e) { e = this.lane = document.createElement('div'); e.id = 'oaB'; e.innerHTML = '<u></u><s></s>' + '<i></i>'.repeat(14) + '<b></b>'; document.body.append(e); this.dots = [...e.querySelectorAll('i')]; } e.className = on ? 'on' : ''; }
  begin(o) {
    this.build(); const R = o.R; this.i = o.i ?? this.lv(); this.at(R, R.w / 2, -R.D + .8); const two = R.v % 3 === 1, X = two ? -.86 : .92, Z = .42; this.X = X; this.Z = Z; this.zf = Math.min(3.45, R.D - 1.05); const m = this.mine(); m.position.set(X, 0, Z); m.rotation.y = X < 0 ? .3 : -.3; this.box.position.set(X, 0, Z); this.box.rotation.y = m.rotation.y; this.pv = Float32Array.from(posture('eat', SEAT, m.scale.y, .5)); this.L = this.wake(R, (p, F) => hyp(F.x - this.o[0], F.z - this.o[1]) > 1.3); this.L.forEach((q, i) => { const s = i % 2 ? 1 : -1, n = i >> 1; q.position.x = s * (1.85 + n * .22); q.position.z = 1.0 + n * .62; q.rotation.y = Math.atan2(-q.position.x, -q.position.z + .2); }); for (const q of this.L) { idle(q, ['phone', 'shift', 'look', 'fold'], 6); } this.h = [0, 0]; this.nod = 0; this.tn = tune(this.i); this.hud(1); const G = this.G = new Go((k, d) => this.A.event(k, d), this.i); G.me.m = m; this.A.rec.b.buskn = (this.A.rec.b.buskn || 0) + 1; this.warm = 0; return G;
  }
  board(o) { const G = o.G; return ['In time', `${G.pc()}%`, G.solo() ? 'Your turn!' : G.combo > 7 ? `${G.combo} in a row` : SONGS[this.i][0], G.coins ? `${G.coins} in the case` : 'Nothing in the case yet', this.A.rec.b['busk' + this.i] || 0, 'Best']; }
  labels() { return ['Low', 'Slap', 'Both']; }
  things(dt, G) {
    this.t += dt; const m = this.me, v = this.pv, s = m.scale; for (const i of [0, 1]) this.h[i] = Math.max(0, this.h[i] - dt * 5.5); const beat = Math.max(0, cos((G.t / G.E / 2 % 1) * PI * 2)); this.nod = damp(this.nod, beat, 14, dt); v[3] = .42 + this.nod * .03; v[7] = .05 + this.nod * .16; v[14] = sin(this.t * .5) * .35; [[0, -.1], [1, .1]].forEach(([i, x]) => { const u = this.h[i], y = i === 0 ? lerp(.36, .3, u) : lerp(.4, .4, u), z = lerp(.33, .175, Math.min(1, u * 1.6)); grab(v, i, [x / s.x, y / s.y, z / s.z]); }); put(m, v);
    const e = this.lane, w = this.lw ||= e.clientWidth || 380, L = G.L; let n = 0; if ((this.lwt = (this.lwt || 0) + dt) > 1) { this.lwt = 0; this.lw = 0; } for (const q of L) { const u = (q.t - G.t) / LOOK; if (q.hit > 0 || u > 1 || u < -.1 || n > 13) continue; const d = this.dots[n++]; const c = `n ${q.k}${q.hit < 0 ? ' m' : ''}`; if (d.className !== c) d.className = c; d.style.transform = `translateX(${(w * (.12 + u * .88)).toFixed(1)}px)`; } for (; n < 14; n++) if (this.dots[n].className !== '') this.dots[n].className = ''; const so = G.solo(); e.classList.toggle('so', so); const h = this.fl > 0 ? (this.fl -= dt, 1) : 0; e.classList.toggle('hit', !!h); { const nb = G.free1.find(b => b * 8 * G.E > G.t - .01), u = so ? 0 : nb === undefined ? 9 : (nb * 8 * G.E - G.t) / LOOK, a = so ? clamp(1 - (G.t / G.E / 8 - G.bar()), 0, 1) * 8 * G.E / LOOK : 8 * G.E / LOOK, el = e.firstChild; el.hidden = u > 1; if (u <= 1) { el.style.left = (12 + Math.max(0, u) * 88) + '%'; el.style.width = Math.min(88 - Math.max(0, u) * 88, a * 88) + '%'; } }
    for (const c of this.coins) if (c.f) { const f = c.f; f.t += dt; const u = Math.min(1, f.t / .7); c.position.set(lerp(f.a[0], f.b[0], u), lerp(f.a[1], f.b[1], u) + sin(u * PI) * .5, lerp(f.a[2], f.b[2], u)); c.rotation.set(f.t * 14, f.t * 9, 0); if (u >= 1) { c.rotation.set(0, 0, 0); c.f = null; if (this.A.snd.ok) this.A.snd.osc('sine', 3600 + random() * 900, this.A.snd.c.currentTime, .012, .035, this.A.snd.sfx, { d: .08, r: .05 }); } }
    this.warm = damp(this.warm, G.pc() / 100 * Math.min(1, G.done / 20), 1, dt);
  }
  /** somebody puts something in the case */
  coin() { const G = this.G, q = pick(this.L); if (!q) return; const c = this.coins[G.coins % 14]; G.coins++; c.visible = true; c.f = { t: 0, a: [q.position.x * .86, 1.1, q.position.z * .86], b: [.1 + (random() - .5) * .6, .1 + random() * .02, .95 + (random() - .5) * .14] }; act(q, 'throw' ); }
  view(o, up) { const X = this.X, G = o.G; if (o.st === 'in') { const u = smooth(0, 1.6, o.t); return [V(lerp(X * 2.6, X * .4, u), lerp(1.8, 1.5, u), lerp(this.zf + .7, this.zf, u)), V(X * .45, .95, lerp(.4, .3, u)), up ? 72 : 48]; } const a = sin(this.t * .13); if (G.solo()) { this.cl = damp(this.cl || 0, 1, 4, 1 / 60); } else this.cl = damp(this.cl || 0, 0, 2.5, 1 / 60); const c = this.cl; return [V(lerp(X * .3 + a * .9, X * .95, c), lerp(1.5, 1.25, c), lerp(this.zf, Math.min(2.35, this.zf), c)), V(lerp(X * .42, X, c), lerp(.98, .72, c), .25), (up ? 68 : lerp(46, 40, c)) + (3.45 - this.zf) * 9]; }
  event(k, d) {
    const A = this.A, s = A.snd, G = this.G, t = s.ok ? s.c.currentTime + .02 : 0;
    switch (k) {
      case 'eighth': { if (d < -8 || G.phase !== 'live') return; const E = G.E, b = Math.floor(d / 8), e = ((d % 8) + 8) % 8, C = SONGS[this.i][2], last = d >= BARS * 8, [r, min] = C[last ? 0 : ((b % 4) + 4) % 4], erhu = this.R.v % 3 === 2; if (!s.ok) return; if (d < 0) { if (d % 2 === 0) s.noise(t, .03, .16, 'bandpass', 2400, 2, s.sfx); return; }
        if (last) { if (d === BARS * 8) for (const n of [0, min ? 3 : 4, 7, 12]) this.pluck(r + n, t + n * .006, E * 10, .13); return; }
        const solo = G.solo(), ar = [0, 7, 12, min ? 15 : 16, 12, 7, 12, 7][e]; if (!solo || e === 0) { if (e === 0) this.pluck(r - 12, t, E * 7, .16); this.pluck(r + ar, t, E * 3, solo ? .1 : .085); if (this.i > 0 && (e === 2 || e === 6) && !solo) for (const n of [0, min ? 3 : 4, 7]) this.pluck(r + n + 12, t + n * .002, E * .8, .05); }
        if (b >= 2 && !solo) for (const [q, p, l] of this.tn(b)) if (q === e) { const root = this.i === 0 ? 57 + 3 : this.i === 1 ? 60 : 62 + 3, f = mf(root + p + (erhu ? 0 : 0)), o = s.osc(erhu ? 'sawtooth' : 'triangle', f, t, E * l * 1.5, erhu ? .055 : .1, s.sfx, { a: erhu ? .07 : .03, d: .8, s: .7, r: .12, cut: erhu ? 2400 : 1900 }); if (this.lf) { o.frequency.setValueAtTime(this.lf, t); o.frequency.exponentialRampToValueAtTime(f, t + (erhu ? .1 : .04)); } for (let v = 0; v < 4; v++) o.frequency.linearRampToValueAtTime(f * (v % 2 ? 1.006 : .995), t + .16 + v * .08); this.lf = f; } return; }
      case 'drum': { const lo = d !== 's', hi = d !== 'b'; if (lo) this.h[0] = 1; if (hi) this.h[1] = 1; if (s.ok) { if (lo) { s.kick(t - .02, .75, s.sfx, 118); s.noise(t - .02, .05, .1, 'lowpass', 500, .8, s.sfx); } if (hi) { s.noise(t - .02, .11, .3, 'bandpass', 2300, .8, s.sfx); s.osc('triangle', 330, t - .02, .02, .16, s.sfx, { d: .05, r: .03 }); } } return; }
      case 'hit': A.feel({ good: d.g, c: 0 }); A.buzz(.25, .25, 60); this.fl = .1; if (G.combo % 8 === 0 && random() < .55 + this.warm * .4) this.coin(); if (G.combo === 24) { const q = pick(this.L); if (q) { act(q, 'cheer'); this.shout(pick(['That\'s good. That\'s really good.', 'Are they always here?', 'I missed my train for this.']), q); } } return;
      case 'miss': return; case 'stray': return; case 'solo': if (d) { this.fl = .08; A.buzz(.3, .3, 70); if (G.fill % 5 === 4) this.coin(); } return;
      case 'over': for (const q of this.L) act(q, G.pc() > 60 ? 'cheer' : pick(['yes', 'shift']), { wait: random() * .5 }); A.end(); return;
    }
  }
  pluck(m, t, len, v) { const s = this.A.snd, f = mf(m); s.osc('triangle', f, t, len * .5, v, s.sfx, { a: .003, d: .42, s: .12, r: .16 }); s.osc('sawtooth', f, t, len * .25, v * .3, s.sfx, { a: .002, d: .14, r: .06, cut: 3200, cutEnd: 700 }); }
  shout(l, q) { const p = this.world(q.position.x, q.position.z); this.A.walk.happen?.street?.shout?.(() => [p[0], this.R.fy + 1.95, p[1]], l, 30); }
  won(G) { return G.pc() >= 65; }
  told(o) { const G = o.G, r = this.A.rec, n = G.pc(), up = n >= 65 && this.i === (r.w.busk || 0), k = 'busk' + this.i; o.prize = Math.round(SONGS[this.i][4] * clamp((n - 25) / 75, 0, 1) / 10) * 10; if (n > (r.b[k] || 0)) r.b[k] = n; if (up) { r.w.busk = this.i + 1; if (this.i < 2) o.o.i = this.i + 1; } this.again = o.o.i !== undefined && o.o.i !== this.i ? `Play "${SONGS[o.o.i][0]}"` : 'Play it again'; this.A.walk.jobs.quests?.played?.('busk', n); this.A.walk.fx?.('calm'); return `${n}% in time. ${n > 84 ? 'They count the case twice, and then they count it again and give you the bigger half.' : n > 64 ? '"You listen," they say. "Most people only hit things."' : n > 40 ? '"It got better," they say. "Around the middle."' : '"The box is all right," they say, checking the box.'}${up && this.i < 2 ? ` Next time, try "${SONGS[this.i + 1][0]}".` : ''}`; }
  leave() { this.hud(0); this.sleep(this.L); this.L = null; for (const c of this.coins) { c.visible = false; c.f = null; } this.box.position.y = 0; this.exit = [0, this.R.D - .8 + .35]; return super.leave(); }
}

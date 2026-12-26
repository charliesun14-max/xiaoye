// How a kite moves on the end of its line, what happens when two lines cross, and where in each city people fly them.
// No pictures in here, so that tools/quests can fly one without a browser. a: how far to the right, e: how high, both in radians from the hand that holds the line.
const { sin, cos, abs, min, max, atan2, hypot: hyp, PI, random } = Math, TAU = PI * 2;
/** where you stand, and which way along the walk the stand is */
export const SITE = { taipei: { x: -371.4, z: -45, k: -1 }, seoul: { x: -371.4, z: 163, k: 1 }, shanghai: { x: -371.0, z: 75, k: -1 } };
export const HAND = 1.36, LINE = 22, GAP = 4.6, SIDE = .92, TOP = 1.16, LOW = -.03, SKIM = .05, HOME = [.0, .62], V0 = .72, HIT = .098;
/** sp: how fast, tn: how quickly it turns, st: how much its line can take */
export const KITES = [
  { id: 'swallow', n: 'The swallow', d: 'It does what you ask. Start with this one', sp: 1, tn: 1, st: 1 },
  { id: 'shield', n: 'The shield', d: 'A hole in the middle. It turns on a coin, and it\'s made for cutting', sp: 1, tn: 1.4, st: .95 },
  { id: 'ray', n: 'The stingray', d: 'Slow, with a tail as long as a bus', sp: .9, tn: .96, st: 1.25 },
  { id: 'butterfly', n: 'The butterfly', d: 'Light. It floats when the others drop', sp: .94, tn: 1.18, st: 1.02 },
  { id: 'delta', n: 'The arrow', d: 'Fast. Very fast. The line hates it', sp: 1.22, tn: 1.02, st: .82 },
  { id: 'dragon', n: 'The dragon', d: 'Nine plates on one line. Turn slowly, and everybody looks up', sp: .86, tn: .84, st: 1.5 }];
/** the shortest way round from b to a */
export const turnTo = (a, b) => { const d = (a - b) % TAU; return d > PI ? d - TAU : d < -PI ? d + TAU : d; };
/** how hard the wind pulls there: most straight in front of you and low, nothing at the edges */
export const power = (a, e) => max(0, cos(a * 1.2)) * max(0, cos(max(0, e - .3) * 1.08));
/** a place on the sky, in meters from the hand. x is to the LEFT, y up, z out over the river */
export const at = (a, e, L = LINE) => [-sin(a) * cos(e) * L, sin(e) * L, cos(a) * cos(e) * L];

export class Kite {
  constructor(K = KITES[0]) { this.K = K; this.ev = []; this.reset(); }
  reset(a = 0, e = .5) { Object.assign(this, { a, e, h: 0, v: 0, T: 0, wear: 0, st: 'fly', t: 0, L: LINE, loop: 0, spun: 0, wet: 0, skim: 0 }); this.ev.length = 0; return this; }
  /** c: { x right, y up, pull, spin }. g: how much wind there is just now, 1 on an ordinary day */
  step(dt, c, g = 1) {
    const K = this.K; this.t += dt; if (this.st === 'gone') { this.a += this.va * dt; this.e -= .13 * dt * min(3, this.t); this.L += 5 * dt; this.h += this.vh * dt; return; }
    if (this.st === 'wet') { /* hauled out by whoever's nearest, and up again */ this.v = 0; this.T = 0; this.h += turnTo(0, this.h) * (1 - Math.exp(-dt * 3)); if (this.t > .9) this.e += dt * .34 * min(1, (this.t - .9) * 2); if (this.e > .34) { this.st = 'fly'; this.v = .25; } return; }
    const pw = power(this.a, this.e), m = min(1, hyp(c.x, c.y));
    if (c.spin && this.e > .16 && (this.st === 'spin' || this.wound > .25)) { // slack: it turns on the spot, and it drops
      if (this.st !== 'spin') { this.st = 'spin'; this.spun = 0; this.dir = this.dh < 0 ? -1 : 1; if (abs(c.x) > .3) this.dir = c.x > 0 ? 1 : -1; } const w = 8.4 * K.tn ** .5; this.h += this.dir * w * dt; this.spun += w * dt; this.v += (.1 - this.v) * (1 - Math.exp(-dt * 6)); this.fall = min(.34, (this.fall || 0) + dt * .5); this.e -= this.fall * dt * (K.id === 'butterfly' ? .7 : 1); this.T += (0 - this.T) * (1 - Math.exp(-dt * 9)); this.wear = max(0, this.wear - dt * .5); this.loop = 0; if (this.e < LOW + .02) this.dunk(); return;
    }
    if (this.st === 'spin') { this.st = 'fly'; this.fall = 0; this.wound = 0; const n = Math.floor(this.spun / TAU + .12); if (n > 0) this.ev.push(['spin', n]); this.v = .3; } this.wound = (this.wound || 0) + dt;
    let x = c.x, y = c.y, go = m; if (m < .18) { const dx = HOME[0] + .1 * sin(this.t * .37) - this.a, dy = HOME[1] + .05 * sin(this.t * .53) - this.e, d = hyp(dx, dy); x = dx; y = dy; go = min(.34, d * 1.4); if (d < .09) { x = dx * .4; y = 1; go = .05; } }
    const d = turnTo(atan2(x, y), this.h), rate = K.tn * (c.pull ? 5.2 : 4.1) * (.42 + .58 * min(1, this.v / V0)) * (m < .18 ? .45 : 1), s = Math.sign(d) * min(abs(d), rate * dt); this.h += s; this.dh = s / dt;
    if (this.v > .22 && abs(this.dh) > 1.1) { if (this.loop * this.dh < 0) this.loop = 0; this.loop += s; if (abs(this.loop) > TAU) { this.ev.push(['loop']); this.loop -= Math.sign(this.loop) * TAU; } } else if (abs(this.loop) > .001) this.loop *= Math.exp(-dt * 3);
    const vt = V0 * K.sp * go * Math.max(.06, pw) ** .5 * (c.pull ? 1.55 : 1) * (1 - .15 * cos(this.h)) * (.72 + .28 * g) * (1 - .3 * min(1, abs(d) / 1.8)); this.v += (vt - this.v) * (1 - Math.exp(-dt * (vt > this.v ? 4 : 2.6)));
    this.a += this.v * sin(this.h) * dt / max(.45, cos(this.e)); this.e += this.v * cos(this.h) * dt; if (abs(this.a) > SIDE) { this.a = Math.sign(this.a) * SIDE; this.v *= Math.exp(-dt * 5); } if (this.e > TOP) { this.e = TOP; this.v *= Math.exp(-dt * 5); }
    const T = (.22 + .78 * min(1.6, this.v / V0) ** 2 * .62 + (c.pull ? .24 : 0)) * pw * g; this.T += (T - this.T) * (1 - Math.exp(-dt * 7)); const over = this.T - 1.0; this.wear = max(0, this.wear + (over > 0 ? over * 1.9 + .12 : -.4) * dt / K.st); if (this.wear > 1) { this.cut('snap'); return; }
    if (this.e < SKIM && this.v > .2) { if (cos(this.h) < -.62) { this.e < LOW + .01 && this.dunk(); } else { this.skim += dt; if (this.e < LOW) this.e = LOW; if (!this.sk) this.ev.push(['skim', 1]); this.sk = 1; } } else { if (this.sk) this.ev.push(['skim', 0, this.skim]); this.sk = 0; this.skim = 0; } if (this.e < LOW) this.v < .2 && m >= .18 ? this.dunk() : this.e = LOW;
  }
  dunk() { if (this.st === 'wet') return; this.st = 'wet'; this.t = 0; this.e = LOW; this.sk = 0; this.skim = 0; this.loop = 0; this.fall = 0; this.ev.push(['dunk']); }
  /** the line's gone: over the river it goes */
  cut(how) { if (this.st === 'gone') return; this.st = 'gone'; this.t = 0; this.va = this.v * sin(this.h) * .4; this.vh = 1.4 * (random() < .5 ? -1 : 1); this.ev.push([how]); }
}

/** rings to fly through, one after another: each one can be reached from the last without stopping. r: a source of random numbers */
export function* rings(r = random) {
  let a = 0, e = .62, h = 1.4, n = 0; for (;;) { n++; if (n % 7 === 0) { a = max(-.55, min(.55, a + (r() - .5) * .5)); e = .075; h = r() < .5 ? 1.57 : -1.57; yield { a, e, h, gold: 1 }; continue; }
    let A, E, k = 0; do { h += (r() - .5) * (k < 6 ? 1.7 : 5); const d = .42 + r() * .26; A = a + sin(h) * d; E = e + cos(h) * d * .85; k++; } while (k < 60 && (abs(A) > .72 || E < .2 || E > .98)); if (k >= 60) { A = 0; E = .55; } h = atan2(A - a, E - e); a = A; e = E; yield { a, e, h }; }
}

/** where a and b are nearest to each other: how far apart, how far along each line, and where */
export function cross(P, Q, R, S) {
  const d1 = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]], d2 = [S[0] - R[0], S[1] - R[1], S[2] - R[2]], w = [P[0] - R[0], P[1] - R[1], P[2] - R[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], a = dot(d1, d1), b = dot(d1, d2), c = dot(d2, d2), d = dot(d1, w), e = dot(d2, w), D = a * c - b * b;
  let s = D < 1e-6 ? 0 : (b * e - c * d) / D; s = max(0, min(1, s)); let t = (b * s + e) / c; t = max(0, min(1, t)); s = max(0, min(1, (b * t - d) / a)); const p = [0, 1, 2].map(i => P[i] + d1[i] * s), q = [0, 1, 2].map(i => R[i] + d2[i] * t); return { d: hyp(p[0] - q[0], p[1] - q[1], p[2] - q[2]), s, t, p: [0, 1, 2].map(i => (p[i] + q[i]) / 2) };
}
/** two lines, and what they do to each other. Whoever's line runs faster cuts deeper */
export class Duel {
  constructor(me, him, lv) { this.me = me; this.him = him; this.hp = [1, 1]; this.lv = lv; this.on = 0; this.t = 0; this.x = null; }
  step(dt, c, d) {
    this.t += dt; const { me, him } = this, up = k => k.st === 'fly', P = at(me.a, me.e, me.L), Q = at(him.a, him.e, him.L), O = [-GAP, 0, 0]; if (!up(me) || !up(him)) { this.on = 0; this.x = null; return; }
    const x = cross([0, 0, 0], P, O, [Q[0] + O[0], Q[1], Q[2]]), hit = x.d < .85 && x.s > .22 && x.t > .22; this.x = hit ? x : null; this.on = hit ? this.on + dt : 0; if (!hit) return;
    const w = (k, q) => .05 + k.v / V0 * (q.pull ? 1.35 : .72), a = w(me, c), b = w(him, d) * (.62 + .38 * this.lv); this.run = [a, b]; this.hp[1] -= a * .3 * dt / him.K.st; this.hp[0] -= b * .3 * dt / me.K.st; if (this.hp[1] <= 0) him.cut('cut'); else if (this.hp[0] <= 0) me.cut('cut');
  }
}
/** somebody who does this for a living, or is eight. l: how good they are, 0 to 1 */
export function rival(l, r = random) {
  let st = 'fly', t = 0, T = 2.5, ph = r() * 9, tx = 0, ty = 0; return (k, foe, D, dt) => {
    t += dt; ph += dt; const c = { x: 0, y: 0, pull: 0, spin: 0 }; if (k.st !== 'fly') return c; const go = (a, e, f = 1) => { const x = a - k.a, y = e - k.e, d = hyp(x, y) || 1; c.x = x / d * min(1, d * 5) * f; c.y = y / d * min(1, d * 5) * f; return d; };
    if (st === 'fly') { go(.18 + sin(ph * (1 + l * .4)) * .42, .56 + sin(ph * 2 * (1 + l * .4)) * .2, .75 + l * .2); if (t > T && foe.st === 'fly') { st = 'go'; t = 0; tx = -.26 - r() * .16; ty = (r() - .5) * .12; } }
    else if (st === 'go') { const d = go(foe.a + tx, foe.e + ty, 1); c.pull = d > .12 && k.T < .98 + l * .06 ? 1 : 0; if (D.on > .1) { st = 'saw'; t = 0; } else if (t > 3.4 - l || foe.st !== 'fly') { st = 'fly'; t = 0; T = 2.6 - l * 1.4 + r(); } }
    else if (st === 'saw') { /* back and forth across it, as fast as it'll go */ const w = 2.6 + l * 1.4, s = sin(ph * w); c.x = s + (foe.a - .22 - k.a) * 2.4; c.y = cos(ph * w) * .55 + (foe.e - k.e) * 3; c.pull = k.T < .96 ? 1 : 0; if (!D.on && t > .5) { st = 'fly'; t = 0; T = 2.4 - l * 1.4 + r(); } if (D.on && D.run && D.run[0] > D.run[1] * (1.5 - l * .4) && t > .9 - l * .4) { st = 'off'; t = 0; } }
    else { go(.62, foe.e > .55 ? .3 : .86); c.pull = k.T < .9 ? 1 : 0; if (l > .6 && t < .5 && D.on) c.spin = 1; if (t > 1.3) { st = 'fly'; t = 0; T = 1.8 - l + r() * .8; } } return c;
  };
}
/** flies the ring run as somebody quite good would */
export const pilot = (k, q, dt = 0, l = .8) => { const c = { x: 0, y: 0, pull: 0, spin: 0 }; void dt; if (!q || k.st !== 'fly') return c; const x = q.a - k.a, y = q.e - k.e, d = hyp(x, y) || 1; c.x = x / d; c.y = y / d; c.pull = k.T < .86 + l * .1 && k.wear < .35 && abs(turnTo(atan2(x, y), k.h)) < .7 && q.e > .15 ? 1 : 0; return c; };
/** how hard it's blowing: mostly steady, and every ten seconds or so a gust */
export class Gusts { constructor(w = .5, r = random) { this.w = w; this.r = r; this.t = 0; this.n = 7 + r() * 4; this.g = 1; this.on = 0; } step(dt) { this.t += dt; const u = this.t - this.n; this.on = u > 0 && u < 2.2 ? sin(u / 2.2 * PI) : 0; if (u > 2.2) { this.t = 0; this.n = 8 + this.r() * 6 - this.w * 3; } return this.g = .96 + .08 * sin(this.t * 1.7) + this.w * .1 + this.on * (.36 + this.w * .14); } }

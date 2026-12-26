// How a shuttle flies, what counts as in, and how everybody else on a badminton court thinks. Only numbers in here, so that tools/bird.mjs can play whole matches without a browser.
// The court's own space: x across it, z along it, y up, the net at z 0. Team 0 stands on the z side and looks towards minus z, with plus x to the right.
const { sin, cos, abs, min, max, hypot: hyp, atan2, sign, floor, round, PI, sqrt, log } = Math, clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
/** the middle of the two courts in each city, on the river walk, and how far each is from it */
export const SITE = { taipei: [-350.3, -18.5], seoul: [-350.3, -15], shanghai: [-350.3, -1.5] }, OFF = 4.45, SPAN = [17.4, 18.6];
/** is this on the courts, or within m of them? */
export const courtAt = (c, x, z, m = 0) => x > SITE[c][0] - 14.8 - m && x < SITE[c][0] + SPAN[0] / 2 + m && abs(z - SITE[c][1]) < SPAN[1] / 2 + m; // (the stand between the courts and the water is part of it)
/** is it on the mats themselves? Nobody out for a walk goes over them */
export const matAt = (c, x, z, m = 0) => abs(x - SITE[c][0]) < SPAN[0] / 2 + m && abs(z - SITE[c][1]) < SPAN[1] / 2 + m;
export const HL = 6.7, HW = 3.05, SW = 2.59, SHORT = 1.98, NET = 1.524, R = 1.2, TALL = 2.6, LEAP = 2.95;
const G = 9.81, K = G / 7.2 ** 2, DT = 1 / 90, RAD = PI / 180;

/** where a shuttle goes from p at speed v, all the way to the floor. It slows down so fast that it falls almost straight at the end */
export function fly(p, v) {
  let [x, y, z] = p, [a, b, c] = v, net = 0, nt = 0; const P = [[x, y, z, a, b, c]];
  for (let i = 0; i < 540 && y > .03; i++) { const s = K * hyp(a, b, c), z0 = z, y0 = y, x0 = x; a -= a * s * DT; b -= (b * s + G) * DT; c -= c * s * DT; x += a * DT; y += b * DT; z += c * DT;
    if (!net && z0 * z < 0) { const u = z0 / (z0 - z), h = lerp(y0, y, u), w = lerp(x0, x, u); if (h < NET + .02 && abs(w) < HW + .12) { net = 1; nt = P.length * DT; z = sign(z0) * .06; x = w; y = h; a *= .08; b = min(b, 0) * .2; c *= -.05; } else P.over = h; }
    P.push([x, max(.03, y), z, a, b, c]); }
  P.T = (P.length - 1) * DT; P.net = net; P.nt = nt; P.end = [x, z]; return P;
}
/** the place on a path at a time */
export const at = (P, t, o = []) => { const u = clamp(t / DT, 0, P.length - 1), i = min(P.length - 1, floor(u)), j = min(P.length - 1, i + 1), f = u - i, A = P[i], B = P[j]; for (let k = 0; k < 6; k++) o[k] = lerp(A[k], B[k], f); return o; };
/** how far a shuttle gets when it leaves at height h, angle e and speed v, and how high it is after n meters */
function reach(h, e, v, n) { let a = v * cos(e), b = v * sin(e), x = 0, y = h, o = -1; for (let i = 0; i < 540 && y > .03; i++) { const s = K * hyp(a, b), x0 = x, y0 = y; a -= a * s * DT; b -= (b * s + G) * DT; x += a * DT; y += b * DT; if (o < 0 && x >= n) o = lerp(y0, y, (n - x0) / (x - x0 || 1)); } reach.o = o; return x; }
/** how to hit it from p so that it comes down at (tx, tz): the flattest way from lo degrees up that's over the net by clr and no faster than vm */
export function aim(p, tx, tz, { lo = -30, hi = 74, vm = 40, clr = .1, st = 3 } = {}) {
  const dx = tx - p[0], dz = tz - p[2], d = hyp(dx, dz) || .01, n = p[2] * tz < 0 ? d * abs(p[2] / dz) : -1; let best = null;
  for (let e = max(lo, atan2(-(p[1] - .03), d) / RAD + 1.2); e <= hi; e += st) { const E = e * RAD; if (reach(p[1], E, vm, n) < d) continue; let a = 1, b = vm; for (let i = 0; i < 13; i++) { const m = (a + b) / 2; if (reach(p[1], E, m, n) < d) a = m; else b = m; } reach(p[1], E, b, n); best = [E, b]; if (n < 0 || reach.o > NET + clr) break; }
  const [E, v] = best || [hi * RAD, vm]; return [v * cos(E) * dx / d, v * sin(E), v * cos(E) * dz / d];
}
/** the ways to hit it. c: how much room it leaves over the net */
export const SHOT = {
  smash: { lo: -40, vm: 48, clr: .07 }, drive: { lo: -8, vm: 30, clr: .1 }, drop: { lo: -14, vm: 19, clr: .11 }, net: { lo: 24, vm: 13, clr: .12, st: 4 }, lob: { lo: 44, vm: 75, clr: .5, st: 4 }, short: { lo: 10, vm: 16, clr: .1 }, long: { lo: 54, vm: 75, clr: .6, st: 4 },
};
/** a random number that's mostly near nothing */
export const wob = r => sqrt(-2 * log(max(1e-6, r()))) * cos(2 * PI * r());

export class Match {
  /** o: { mode: 'duel' | 'pairs' | 'rally', to, lv: how good everybody is, 0 to 1, you first, auto: nobody's you, on(event, data), r } */
  constructor(o) {
    Object.assign(this, { mode: 'duel', to: 7, on: () => { }, r: Math.random, lives: 3, ...o }); this.dbl = this.mode === 'pairs'; this.w = this.dbl ? HW : SW; const lv = o.lv || [.5, .5, .5, .5], T = this.dbl ? [0, 0, 1, 1] : [0, 1];
    this.P = T.map((t, i) => ({ i, t, s: t ? -1 : 1, k: this.dbl ? i % 2 : 0, x: 0, z: 0, vx: 0, vz: 0, yaw: t ? 0 : PI, lv: lv[i] ?? .5, me: !i && !o.auto, plan: null, arm: null, sw: null, run: 0, hits: 0 }));
    this.score = [0, 0]; this.sv = this.mode === 'rally' ? 1 : o.first ?? 0; this.turn = [0, 0]; this.n = 0; this.best = 0; this.len = 0; this.t = 0; this.id = 0; this.bird = null; this.count = 0; this.pts = 0; this.ready();
    for (const p of this.P) { p.x = p.hx; p.z = p.hz; }
  }
  /** everybody to their places */
  ready() {
    this.st = 'ready'; this.wait = 1.15; this.bird = null; this.n = 0; const e = this.mode === 'rally' ? 0 : this.score[this.sv] % 2, T = this.P.filter(p => p.t === this.sv), O = this.P.filter(p => p.t !== this.sv); this.srv = T[this.dbl ? this.turn[this.sv] % 2 : 0]; this.rec = O[this.dbl ? (this.score[0] + this.score[1]) % 2 : 0]; const s = this.srv.s, sx = this.sx = s * (e ? -1 : 1);
    for (const p of this.P) { p.plan = p.arm = null; p.k0 = 0; if (p === this.srv) { p.hx = sx * .75; p.hz = s * 2.5; } else if (p === this.rec) { p.hx = -sx * 1.25; p.hz = -s * 3.9; } else if (p.t === this.sv) { p.hx = -sx * .5; p.hz = s * 4.8; } else { p.hx = sx * 1.4; p.hz = -s * 4.6; } }
    this.on('ready', this.srv);
  }
  me() { return this.P[0].me ? this.P[0] : null; }
  top(p) { return (p.me ? 4.4 : this.mode === 'rally' ? 4.6 : lerp(2.5, 4.1, p.lv)) / (1 + max(0, this.n - 4) * (this.mode === 'rally' && !p.me ? 0 : .014)); }
  /** is it in? */
  fair(x, z, t) { if (this.first) { const s = this.rec.s; return z * s > SHORT - .03 && abs(z) < HL + .03 && (this.dbl ? abs(z) < 5.94 + .03 : 1) && abs(x) < this.w + .03 && x * -this.sx > -.03; } return z * (t ? -1 : 1) > 0 && abs(z) < HL + .03 && abs(x) < this.w + .03; }
  step(dt, c) {
    dt = min(dt, .05); this.t += dt; const b = this.bird;
    if (this.st === 'ready') { this.wait -= dt; let far = 0; for (const p of this.P) far = max(far, this.go(p, p.hx, p.hz, dt, 1)); if (this.wait < 0 && (far < .25 || this.wait < -1.6)) { this.st = 'serve'; this.wait = .3 + this.r() * .5; this.on('serve', this.srv); } for (const p of this.P) this.face(p, dt); return; }
    if (this.st === 'serve') { const p = this.srv; for (const q of this.P) if (q !== p && !q.me) this.go(q, q.hx, q.hz, dt, 1); else if (q.me && q !== p) this.drive(q, c, dt); else this.go(q, q.hx, q.hz, dt, 1); for (const q of this.P) this.face(q, dt);
      if (p.sw) { if (this.t >= p.sw.t) this.serve(p); return; } if (p.me) { const k = c?.stealP ? 'long' : c?.shootP || c?.passP ? 'short' : null; if (k) { this.aimed = [c.x, c.z]; this.toss(p, k); } } else if ((this.wait -= dt) < 0) this.toss(p, this.mode === 'rally' || this.r() < .45 ? 'long' : 'short'); if (p.sw && p.me && c) this.aimed = [c.x, c.z]; return; }
    if (this.st === 'fly') { b.t += dt; for (const p of this.P) { if (p.me) this.drive(p, c, dt); else this.think(p, dt); this.face(p, dt); } if (this.st === 'fly' && this.bird === b) { if (b.P.net && !b.nh && b.t > b.P.nt) { b.nh = 1; this.on('net', b); } if (b.t >= b.P.T) this.down(b); } return; }
    if (this.st === 'dead') { this.wait -= dt; for (const p of this.P) { p.vx *= .9; p.vz *= .9; if (p.me && c) this.move(p, c.x * 2.4, c.z * 2.4, dt); else this.move(p, 0, 0, dt); this.face(p, dt); } if (this.wait < 0) { if (this.end()) { this.st = 'over'; this.on('over'); } else this.ready(); } }
  }
  end() { if (this.mode === 'rally') return this.lives <= 0; const [a, b] = this.score, n = this.to; return max(a, b) >= n && abs(a - b) > 1 || max(a, b) >= n + 3; }
  // ---- feet
  move(p, vx, vz, dt) {
    const a = 1 - Math.exp(-dt * 11); p.vx += (vx - p.vx) * a; p.vz += (vz - p.vz) * a; p.x += p.vx * dt; p.z += p.vz * dt; const X = 3.75, Z = clamp(p.z * p.s, .5, 8.1); if (abs(p.x) > X) { p.x = sign(p.x) * X; p.vx = 0; } if (Z !== p.z * p.s) { p.z = Z * p.s; p.vz = 0; }
    for (const q of this.P) if (q !== p && q.t === p.t) { const dx = p.x - q.x, dz = p.z - q.z, d = hyp(dx, dz); if (d < .8 && d > .01) { const u = (.8 - d) * .5; const w = p.me ? .2 : 1; p.x += dx / d * u * w; p.z += dz / d * u * w; } } p.run += hyp(p.vx, p.vz) * dt;
  }
  go(p, x, z, dt, k = 1) { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz), v = min(this.top(p) * k, d * 7); this.move(p, d > .03 ? dx / d * v : 0, d > .03 ? dz / d * v : 0, dt); return d; }
  /** they look where the shuttle is, or across the net */
  face(p, dt) { const b = this.bird, o = b ? at(b.P, b.t) : [0, 1, 0]; let dx = o[0] - p.x, dz = o[2] - p.z; if (dz * p.s > -1.2) dz = -p.s * 1.2; dx = clamp(dx, -abs(dz) * 1.1, abs(dz) * 1.1); let d = atan2(dx, dz) - p.yaw; d = atan2(sin(d), cos(d)); p.yaw += d * (1 - Math.exp(-dt * 9)); }
  // ---- you
  drive(p, c, dt) {
    const b = this.bird, mine = this.st === 'fly' && b.to === p.t && b.t < b.P.T, v = this.top(p); c ||= { x: 0, z: 0 }; if (p.sw && this.t > p.sw.t + .22) p.sw = null;
    if (mine && !p.arm && this.taker(p)) { const k = c.shootP ? 'smash' : c.passP ? 'drop' : c.stealP ? 'lob' : null; if (k) p.arm = { k, t: this.t, c: 0, up: 0 }; } if (!mine) p.arm = null; const A = p.arm;
    if (!A) { p.hint = mine ? this.stand(p) : null; this.move(p, c.x * v, c.z * v, dt); return; }
    const held = A.k === 'smash' ? c.shoot : A.k === 'drop' ? c.pass : c.steal; if (!held) A.up = 1; if (!A.up) A.c = min(1, A.c + dt / .45); A.x = c.x; A.z = c.z;
    // with the racket up, your feet only put right what's nearly right, and the stick says where it goes
    const h = this.hitAt(p, A); if (h) { const S = h.S, dx = S[0] - p.x, dz = S[1] - p.z, d = hyp(dx, dz), u = min(3.1, d * 9); this.move(p, d > .02 ? dx / d * u : 0, d > .02 ? dz / d * u : 0, dt); if (!p.sw || p.sw.id !== b.id) p.sw = { id: b.id, k: A.k }; p.sw.t = this.t + h.t - b.t; p.sw.p = h.p; if (b.t >= h.t) this.strike(p, h, A); } else { this.move(p, c.x * v * .8, c.z * v * .8, dt); if (p.sw && p.sw.id === b.id) p.sw = null; }
  }
  /** the best place on its way to hit it from here, with only a step or so to help */
  hitAt(p, A) {
    const b = this.bird, L = b.P, top = A.k === 'smash' && A.c > .7 ? LEAP : TALL; let best = null, bs = 9; for (let i = max(0, floor(b.t / DT)); i < L.length; i += 2) { const q = L[i], t = i * DT; if (q[1] > top || q[2] * p.s < .06) continue; const S = this.stance(p, q), d = max(0, hyp(S[0] - p.x, S[1] - p.z) - 3.1 * (t - b.t)); if (d > R) { if (best) break; continue; } const s = d * 1.2 + (t - b.t) * .9 + (q[1] < 1.2 ? .5 : 0); if (s < bs) { bs = s; best = { t, p: q, S, d }; } } return best;
  }
  /** where your feet belong for a shuttle that's hit at q */
  stance(p, q) { const h = q[1], f = h > 1.75 ? .3 : .55, r = h > 1.75 ? .26 : (q[0] - p.x) * p.s > -.15 ? .62 : -.55; return [q[0] - p.s * r, max(.5, q[2] * p.s + f) * p.s]; }
  /** where somebody would have to stand for the one that's coming */
  stand(p) { const h = this.meet(p, 1); return h ? h.S : null; }
  // ---- everybody else
  /** whose is it? */
  taker(p) {
    if (!this.dbl) return true; const b = this.bird; if (b.taker === undefined) { const T = this.P.filter(q => q.t === b.to); if (this.first) b.taker = this.rec.i; else { const c = T.map(q => { const h = this.meet(q, 1); return h ? h.late * 3 + h.go * .3 - (q.me ? .5 : 0) : 9 + hyp(q.x - b.P.end[0], q.z - b.P.end[1]); }); b.taker = T[c[0] <= c[1] ? 0 : 1].i; } this.on('mine', this.P[b.taker]); } return b.taker === p.i;
  }
  /** where to meet it. all: look at the whole way, not only what's left */
  meet(p, all) {
    const b = this.bird, L = b.P, v = this.top(p), top = p.lv > .62 && !p.me ? LEAP - .1 : TALL - .12; let best = null, bs = -9; for (let i = max(0, floor((b.t + .06) / DT)); i < L.length; i += 3) { const q = L[i], t = i * DT; if (q[1] > top || q[2] * p.s < .1 || q[1] < .2) continue; const S = this.stance(p, q), go = max(0, hyp(S[0] - p.x, S[1] - p.z) - .22), late = go / v + .07 - (t - b.t), s = (q[1] > 1.95 ? 1.3 : q[1] / 2.2) - max(0, late) * 5 - (t - b.t) * .22 - (abs(q[2]) > HL + .6 ? .4 : 0); if (s > bs) { bs = s; best = { t, p: q, S, late: max(0, late), go }; } } void all; return best;
  }
  think(p, dt) {
    const b = this.bird, R0 = this.r; if (p.sw && this.t > p.sw.t + .22) p.sw = null; if (b.to !== p.t || !this.taker(p)) { p.plan = null; const O = this.dbl ? this.spot(p) : [clamp(at(b.P, b.t)[0] * .18, -.5, .5), 3.5 * p.s]; this.go(p, O[0], O[1], dt, .8); return; }
    if (!p.plan || p.plan.id !== b.id) { p.plan = { id: b.id, re: this.mode === 'rally' ? .15 : lerp(.42, .15, p.lv) + R0() * .12 + (b.k === 'smash' ? lerp(.2, .05, p.lv) : b.k === 'drop' ? lerp(.22, .08, p.lv) : 0), out: 0 }; const e = b.P.end, m = lerp(.55, .06, p.lv) + abs(wob(R0)) * lerp(.35, .05, p.lv); if (this.mode !== 'rally' && !b.P.net && !this.fair(e[0], e[1], p.t)) { const o = this.first ? .3 : max(abs(e[0]) - this.w, abs(e[1]) - HL); if (o > m) p.plan.out = 1; } if (b.P.net) p.plan.out = 1; }
    const A = p.plan; if ((A.re -= dt) > 0) { this.move(p, 0, 0, dt); return; } if (A.out) { this.move(p, 0, 0, dt); return; } if (!A.h || (A.n = (A.n || 0) - dt) < 0) { A.n = .12; const h = this.meet(p); if (h) A.h = h; } const h = A.h; if (!h) { this.go(p, b.P.end[0], b.P.end[1], dt); return; } this.go(p, h.S[0], h.S[1], dt);
    if (b.t > h.t - .4) { if (!p.sw || p.sw.id !== b.id) p.sw = { id: b.id, k: h.p[1] > 1.9 ? 'smash' : 'lob' }; p.sw.t = this.t + h.t - b.t; p.sw.p = h.p; } if (b.t >= h.t) { const d = hyp(h.S[0] - p.x, h.S[1] - p.z); if (d < R * lerp(.75, 1, p.lv)) this.strike(p, { ...h, d }, this.choose(p, h, d)); else { A.out = 1; } }
  }
  /** in doubles: where to be while the other one's hitting, or while they are */
  spot(p) { const b = this.bird, m = this.P.find(q => q.t === p.t && q !== p), atk = this.up?.[p.t]; if (atk) { const back = (p.z - m.z) * p.s > 0; return back ? [0, 5 * p.s] : [clamp(at(b.P, b.t)[0] * .3, -.8, .8), 2.1 * p.s]; } const L = p.x < m.x || p.x === m.x && p.i < m.i; return [(L ? -1 : 1) * 1.5, 3.9 * p.s]; }
  choose(p, h, d) {
    const r = this.r, y = h.p[1], z = abs(h.p[2]), lv = p.lv, O = this.P.filter(q => q.t !== p.t), L = []; if (this.mode === 'rally') { const n = this.n, o = O[0], w = min(1, .2 + n * .022), hard = min(.75, max(0, n - 12) * .022), side = o.x > 0 ? -1 : 1, u = r(), k = r() < hard ? y > 2 && n > 26 && u < .5 ? 'smash' : y > 1.3 && u < .75 ? 'drive' : z < 3.4 ? 'net' : 'drop' : 'lob', far = r() < hard; return { k, tx: far ? side * lerp(1, 2.2, r()) : clamp(o.x + (r() - .5) * 3.8 * w, -2.2, 2.2), tz: k === 'net' || k === 'drop' ? 1.5 : k === 'smash' || k === 'drive' ? 4.4 : clamp(4.6 + (r() - .5) * 3.2 * w, 2.4, 6), c: .8 }; }
    const wd = this.w - .25, add = (k, x, zz, g) => { const w = min(...O.map(q => hyp(q.x - x, abs(q.z) - zz))); L.push([w * (.5 + lv * .5) + g + r() * (2.3 - 1.7 * lv), k, x, zz]); };
    for (const s of [-1, 0, 1]) { if (y > 2) { add('smash', s * wd * .85, 4.3, 1.5 + (z < 4.8 ? 1.2 : .1)); if (s) { add('lob', s * wd * .85, 6, -.3); add('drop', s * wd * .85, 1.6, .3 + .4 * lv); } } else if (y > 1.25) { add('drive', s * wd * .8, 4.9, .6); if (s) { add('lob', s * wd * .85, 6, .4); add(z < 3 ? 'net' : 'drop', s * wd * .8, 1.25, .3 * lv); } } else { add('lob', s * wd * .85, 5.9, .9); if (s && z < 3.4) add('net', s * wd * .8, 1.1, .2 + .6 * lv); } }
    L.sort((a, b) => b[0] - a[0]); const [, k, x, zz] = L[0], n = .62 + .38 * lv; return { k, tx: x * n, tz: zz > 5 ? lerp(5.2, zz, lv) : zz < 2 ? lerp(2.1, zz, lv) : zz, c: .35 + .6 * lv, d };
  }
  // ---- the shuttle
  toss(p, k) { p.sw = { id: ++this.id, k: 'serve', s: k, t: this.t + .42, p: [p.x + p.s * .3, 1.02, p.z - p.s * .42] }; this.on('toss', p); }
  serve(p) {
    const s = p.s, me = p.me, a = me ? this.aimed || [0, 0] : [0, 0], k = p.sw.s, r = this.r, lv = me ? .75 : p.lv, e = lerp(.32, .1, lv), side = -this.sx, back = this.dbl ? 5.5 : 6.2; let tx = me ? side * (this.w / 2 + .1) + a[0] * 1.0 : side * lerp(.35, this.w - .35, r()), tz = k === 'long' ? me ? back - .25 - a[1] * .3 : lerp(5, back, r()) : me ? 2.75 - a[1] * .45 : lerp(2.35, 3.1, r()); if (this.mode === 'rally') { tx = side * .5; tz = 4.4; } tx = clamp(tx, side > 0 ? .3 : -this.w + .25, side > 0 ? this.w - .25 : -.3);
    this.first = 1; this.launch(p, [p.x + s * .3, 1.02, p.z - s * .42], k, tx + wob(r) * e, -s * (tz + wob(r) * e), SHOT[k], .8); p.hits++;
  }
  strike(p, h, A) {
    const r = this.r, y = h.p[1], me = p.me, c = me ? A.c : A.c ?? .6, q = clamp(1 - h.d / R * .55, 0, 1) * (me ? .62 + .38 * c : lerp(.55, 1, p.lv)), late = me ? 0 : h.late || 0; let k = A.k, tx = A.tx, tz = A.tz; const z = abs(h.p[2]);
    if (me) { const wd = this.w - .22; if (k === 'smash' && y < 2) k = y > 1.15 ? 'drive' : 'lob'; if (k === 'drop' && y < 1.75 && z < 4.2) k = 'net'; tx = A.x * wd * .92; tz = k === 'smash' ? 4.4 - A.z * 1.1 : k === 'drive' ? 4.7 - A.z * .9 : k === 'lob' ? 5.75 - A.z * .55 : k === 'net' ? 1.25 - A.z * .5 : 1.7 - A.z * .6; if (this.mode === 'rally') { tx *= .8; tz = clamp(tz, 2, 5.4); } } else if (k === 'smash' && y < 1.9) k = 'drive';
    const S = { ...SHOT[k] }, w = (me ? .62 : lerp(.85, .34, p.lv) + this.n * .006) * (1.15 - q) + late * .8; if (k === 'smash') S.vm = me ? lerp(36, 62, c) * (.72 + .28 * q) : lerp(30, 58, p.lv); if (k === 'drive') S.vm = me ? lerp(24, 36, c) : lerp(22, 34, p.lv); S.clr += wob(r) * (1 - q) * .16; if (!me && this.mode !== 'rally' && r() < lerp(.11, .025, p.lv) + late * .3 + this.n * .0013) S.clr = -.25 - r() * .3;
    if (this.up) this.up[p.t] = k === 'smash' || k === 'drop' || k === 'drive'; else this.up = [0, 0]; this.first = 0; p.arm = p.plan = null; p.hits++; this.launch(p, h.p, k, tx + wob(r) * w, -p.s * max(.35, tz + wob(r) * w * .9), S, q, h);
  }
  launch(p, at0, k, tx, tz, S, q, h) {
    const f = at0.slice(0, 3); const v = aim(f, tx, tz, S), P = fly(f, v), was = this.bird; this.bird = { P, t: 0, by: p, k, to: 1 - p.t, id: ++this.id, q, v0: hyp(...v), y: f[1] }; this.st = 'fly'; this.n++; if (p.sw) { p.sw.k2 = k; p.sw.t = this.t; p.sw.p = f; p.sw.id = this.id; p.sw.hit = 1; } for (const o of this.P) if (o !== p) o.plan = o.arm = null; if (this.mode === 'rally') { this.count++; if (this.n > this.best) this.best = this.n; } this.on('hit', { p, k, q, v: this.bird.v0, y: f[1], z: f[2], d: h?.d || 0, was });
  }
  /** it's on the floor */
  down(b) {
    const [x, z] = b.P.end, by = b.by.t, ok = !b.P.net && this.fair(x, z, b.to), win = ok ? by : 1 - by; this.st = 'dead'; this.wait = 1.5; this.len = max(this.len, this.n); for (const p of this.P) p.arm = null;
    if (this.mode === 'rally') { this.lives--; this.on('drop', { x, z, n: this.n, who: z > 0 ? 0 : 1, net: b.P.net }); return; }
    this.score[win]++; this.pts++; if (win !== this.sv) { this.sv = win; this.turn[win]++; } const e = this.end(); if (e) this.wait = 2.1; this.on('point', { win, x, z, ok, net: b.P.net, by: b.by, k: b.k, n: this.n, serve: this.first, end: e });
  }
  won() { return this.score[0] > this.score[1]; }
}
/** somebody who plays through the buttons, as well as lv says: for the tests, and for anybody who lets go of the controls */
export function hands(M, lv = .6, r = Math.random) { let was = 0, sh = null; return () => { const c = { x: 0, z: 0 }, p = M.P[0], b = M.bird; if (M.st === 'serve' && M.srv === p && !p.sw) { if (r() < .05) c[r() < .5 ? 'stealP' : 'shootP'] = 1; return c; } if (M.st !== 'fly' || b.to !== 0 || !M.taker(p)) { const d = [0 - p.x, 3.6 - p.z], l = hyp(...d); if (l > .3) { c.x = d[0] / l; c.z = d[1] / l; } was = 0; return c; } if (b.t < lerp(.4, .12, lv)) return c; if (!p.arm) { const h = M.meet(p); if (!h) return c; const d = [h.S[0] - p.x, h.S[1] - p.z], l = hyp(...d); if (l > .25) { c.x = d[0] / l; c.z = d[1] / l; } if (l < .9 && h.t - b.t < .55) { const y = h.p[1], u = r(); sh = y > 2 ? u < .6 ? 'shoot' : u < .8 ? 'pass' : 'steal' : y > 1.2 ? u < .5 ? 'shoot' : u < .7 ? 'pass' : 'steal' : u < .3 ? 'pass' : 'steal'; c[sh + 'P'] = 1; c[sh] = 1; was = [r() < .5 ? -1 : 1, (r() - .5) * 2]; } return c; } c[sh] = 1; const O = M.P.find(q => q.t); c.x = was ? (O.x > 0 ? -1 : 1) * lerp(.2, .95, lv) * (r() < .85 ? 1 : .6) : 0; c.z = was ? was[1] * .6 : 0; return c; }; }

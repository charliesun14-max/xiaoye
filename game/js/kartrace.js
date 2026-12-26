// How a kart goes: grip, sliding, boost, the crest of the bridge, walls and each other. How the other five drive, and what makes a race a race.
// Numbers only: kart.js draws it, tools/kart.mjs runs it a thousand times over.
import { circuit, line, side, find, clamp, turn, HW, KW, LINE, GRID } from './kartplan.js';
const { min, max, abs, hypot: hyp, sin, cos, atan2, PI, exp, sign, random, floor } = Math, near = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
export const TOP = 15.4, LEVELS = [.55, 1.15, 1.9], GIVES = [.55, 1.0, 1.6], RUSH = 4.4, G = 15;
/** the lane behind the wall where they wait: six places, facing north */
export const LANE = { u: 62.5, park: 64.6, v: [15, 18.4, 21.8, 25.2, 28.6, 32] };

/** a way drawn through points, to be followed at walking pace or faster */
export function rail(P) { const n = P.length, o = []; const at = i => P[clamp(i, 0, n - 1)]; for (let i = 0; i < n - 1; i++) for (let k = 0; k < 14; k++) { const t = k / 14, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } o.push(P[n - 1]); let L = 0; const s = o.map((p, i) => i ? L += hyp(p[0] - o[i - 1][0], p[1] - o[i - 1][1]) : 0); return { L, at(q) { q = clamp(q, 0, L); let i = 0; while (i < s.length - 2 && s[i + 1] < q) i++; const a = o[i], b = o[i + 1], t = (q - s[i]) / (s[i + 1] - s[i] || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, atan2(b[0] - a[0], b[1] - a[1])]; } }; }

export class Kart {
  constructor(n, T) { Object.assign(this, { n, T, x: 0, z: 0, y: 0, vy: 0, h: 0, va: 0, sp: 0, st: 0, i: 0, s: 0, d: 0, lap: -1, q: 0, dr: 0, ch: 0, lv: 0, bt: 0, tow: 0, air: 0, wob: 0, mode: 'box', box: n, laps: [], t0: 0, done: 0, place: n + 1, skill: .9, bias: 0, dodge: 0, wide: 0, hop: 0, grip: 1, late: 0 }); }
  set(x, z, h, i) { this.x = x; this.z = z; this.h = this.va = h; this.y = 0; this.vy = 0; this.sp = 0; this.st = this.dr = this.ch = this.lv = this.bt = this.tow = this.air = 0; if (i !== undefined) this.locate(i, 400); }
  locate(i = this.i, w = 14) { const f = find(this.T.C, this.x, this.z, i, w); this.i = f.i; this.s = f.s; this.d = f.d; this.f = f; const T = this.T, q = (f.s - T.s0 + T.C.L) % T.C.L; if (w < 20) { if (q < T.C.L * .25 && this.q > T.C.L * .75) { this.lap++; T.crossed?.(this); } else if (q > T.C.L * .75 && this.q < T.C.L * .25) this.lap--; } this.q = q; this.prog = this.lap * T.C.L + q; return f; }
  /** c: x -1 (left) to 1 (right), gas and brake 0 to 1, slide. top: how fast this one can go */
  drive(c, dt, top = TOP) {
    const T = this.T, on = T.on, st0 = -c.x; this.st = near(this.st, st0, abs(st0) < abs(this.st) ? 14 : 9, dt); const st = this.st, boost = this.bt > 0; let V = top + (boost ? RUSH : 0) + this.tow * 1.7, sp = this.sp; if (boost) this.bt -= dt * (c.brake > .3 ? 5 : 1);
    // sliding: press it while you're turning, hold it, and let go
    if (c.slide && !this.held) { this.held = 1; if (!this.air) { this.hop = 1; if (abs(st0) > .3 && sp > 6.5) { this.dr = sign(st0); this.ch = 0; this.lv = 0; on('slide', this); } } } else if (c.slide && !this.dr && !this.air && abs(st0) > .45 && sp > 6.5) { this.dr = sign(st0); this.ch = 0; this.lv = 0; on('slide', this); }
    if (!c.slide) this.held = 0;
    if (this.dr) { const inn = st * this.dr; this.ch += dt * (.72 + .5 * max(0, inn)) * (this.air ? .3 : 1); const lv = LEVELS.filter(v => this.ch > v).length; if (lv > this.lv) { this.lv = lv; on('spark', this, lv); } if (!c.slide || sp < 5) { if (this.lv && !c.slide) { this.bt = max(this.bt, GIVES[this.lv - 1]); on('boost', this, this.lv); } this.dr = 0; this.ch = 0; this.lv = 0; } }
    // speed
    if (this.air) sp -= dt * .4; else if (boost) sp += (V - sp > 0 ? min(20, (V - sp) * 6) : (V - sp) * 1.4) * dt; else if (c.brake > .1) sp -= (sp > 0 ? 17 : 6) * c.brake * dt; else if (c.gas > .1) sp += (sp < V ? min(8.4, (V - sp) * 2.6 + .25) * c.gas : (V - sp) * 1.5) * dt; else sp -= (1.6 + sp * .16) * dt * sign(sp);
    sp = max(sp, c.brake > .1 ? -3 : 0); if (!this.air) sp -= abs(st) * (this.dr ? .7 : 1.5) * clamp(sp / 12, 0, 1) * dt - (-this.f?.g || 0) * 5 * dt;
    // where it points, and where it's really going
    const g = this.grip, w = this.dr ? this.dr * (1.42 + .98 * st * this.dr) * clamp(sp / 9, .5, 1.08) : st * min(abs(sp) * .4, 2.12) * (1 - .016 * max(0, sp - 9)) * sign(sp || 1); this.h += w * (this.air ? .35 : 1) * dt; const e = turn(this.h, this.va); this.va += e * (1 - exp(-(this.air ? .8 : this.dr ? 5.2 : 13) * g * dt)); this.w = w; this.sp = sp; this.wob = near(this.wob, 0, 5, dt); this.hop = max(0, this.hop - dt * 4.5);
    this.x += sin(this.va) * sp * dt; this.z += cos(this.va) * sp * dt; this.body(dt);
  }
  /** the road under it, and the walls beside it */
  body(dt) {
    const f = this.locate(), T = this.T, y0 = this.y, W = HW - KW; if (this.fly) { this.vy -= G * dt; this.y += this.vy * dt; if (this.y > f.y + .05) this.air += dt; if (this.y <= f.y) { if (this.air > .16) T.on('land', this, -this.vy); this.y = f.y; this.air = this.vy = this.fly = 0; } } else { /* it holds the road, except over the top of the bridge */ this.y = f.y; this.air = 0; const nx = f.g * this.sp, pk = this.climb = max(nx, (this.climb || 0) - G * .72 * dt); if (nx < pk - .5 && pk > 1.6) { this.fly = 1; this.vy = pk; this.climb = 0; } } void y0;
    if (abs(f.d) > W) { const s = sign(f.d), over = abs(f.d) - W, p = f.h, nx = cos(p) * s, nz = -sin(p) * s; this.x -= nx * over; this.z -= nz * over; const vx = sin(this.va) * this.sp, vz = cos(this.va) * this.sp, vn = vx * nx + vz * nz; if (vn > 0) { const hit = vn, back = vn * 1.18, X = vx - nx * back, Z = vz - nz * back, along = turn(p, this.va); this.sp = hyp(X, Z) * sign(this.sp || 1) * (1 - min(.34, hit * .035)); if (this.sp > .5) this.va = atan2(X, Z); this.h += turn(this.va, this.h) * min(.55, .16 + hit * .05); if (hit > 1.4) { T.on('wall', this, hit, s); this.wob = min(1, hit * .12) * s; if (hit > 4.5 && this.dr) { this.dr = 0; this.ch = 0; this.lv = 0; } } void along; } this.locate(); }
  }
}

export class Track {
  constructor(site, on = () => { }) { this.site = site; this.C = line(circuit(site.way)); this.on = on; const S = this.C.S; let b = 0; S.forEach((p, i) => { if (abs(p.x - 57) < 1.5 && abs(p.z - LINE) < abs(S[b].z - LINE) + (abs(S[b].x - 57) < 1.5 ? 0 : 99)) b = i; }); this.i0 = b; this.s0 = b * this.C.ds; this.karts = []; this.t = 0;
    /* pieces of road that throw you forward */ this.pads = (site.pads || []).map(([x, z, d]) => { let b = 0, bd = 1e9; S.forEach((p, i) => { const e = hyp(p.x - x, p.z - z) + (p.y > 1 ? 9 : 0); if (e < bd) { bd = e; b = i; } }); return { i: b, s: b * this.C.ds, d }; }); }
  slot(j) { const [v, d] = GRID[j]; return [57 + d, v, 0]; }
  /** out of the lane, round, and into a place on the grid */
  out(k, j) { const [x, z] = this.slot(j), v = k.z; return rail([[k.x, v], [k.x, v - 1], [LANE.u, v - 4.2], [LANE.u, min(v - 5, 12)], [LANE.u - .3, 8.4], [60, 5.9], [57.6, 7.4], [57 + (x - 57) * .7, 10.4], [x, max(z - 2.2, 12)], [x, z]].filter((p, i, a) => i < 3 || p[1] < v - 4.5 || i > 4)); }
  /** off the road past the line, round, and down the lane to a place to park */
  back(k, b) { const v = LANE.v[b]; return rail([[k.x, k.z], [k.x + (58.6 - k.x) * .4, k.z + 2.6], [59.6, max(k.z + 5, 37.4)], [61.6, 40.3], [63.6, 40.2], [LANE.u + 1, 37], [LANE.u, min(35, v + 4.5)], [LANE.u + .5, v + 2.6], [LANE.park, v + .4], [LANE.park, v]].filter((p, i) => i !== 6 || v < 31)); }
  step(dt) { this.t += dt; }
  /** they can't be in the same place. m: how much each of them gives way */
  bump(dt) {
    const K = this.karts; for (let a = 0; a < K.length; a++) for (let b = a + 1; b < K.length; b++) { const p = K[a], q = K[b]; if (p.path || q.path || p.ghost || q.ghost || abs(p.y - q.y) > .9) continue; let dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz); const R = 1.52; if (d > R || d < 1e-4) continue; dx /= d; dz /= d; const o = (R - d) / 2 * min(1, dt * 26); p.x -= dx * o; p.z -= dz * o; q.x += dx * o; q.z += dz * o; const vp = [sin(p.va) * p.sp, cos(p.va) * p.sp], vq = [sin(q.va) * q.sp, cos(q.va) * q.sp], r = (vp[0] - vq[0]) * dx + (vp[1] - vq[1]) * dz; if (r > 0) { const j = r * .62; for (const [k, v, s] of [[p, vp, -1], [q, vq, 1]]) { v[0] += dx * j * s; v[1] += dz * j * s; const n = hyp(...v); if (n > .6 && k.sp > .5) { k.sp = n; const a = atan2(v[0], v[1]); k.va += turn(a, k.va) * .8; } } if (r > 1.1 && this.t - (p.bT || 0) > .3) { p.bT = q.bT = this.t; this.on('bump', p, r, q); this.on('bumped', q, r, p); } } }
  }
  /** somebody just ahead of you breaks the wind */
  tow(k, dt) { let on = 0; if (k.sp > 9) for (const q of this.karts) { if (q === k || q.path || q.ghost || abs(q.y - k.y) > 1) continue; const dx = q.x - k.x, dz = q.z - k.z, a = dx * sin(k.va) + dz * cos(k.va), l = abs(dx * cos(k.va) - dz * sin(k.va)); if (a > 1.4 && a < 7.5 && l < 1) on = 1; } const was = k.tow; k.tow = clamp(k.tow + (on ? dt / .9 : -dt / .6), 0, 1); if (k.tow === 1 && was < 1) this.on('tow', k); }
  /** what one of the others does with the wheel. ease: 0 to 1, how relaxed */
  think(k, dt, ease = 0) {
    const C = this.C, N = C.N, sp = max(4, k.sp), ahead = 2.6 + sp * .3, j = (k.i + round(ahead / C.ds)) % N; let o = C.o[j] + k.bias; // who's in the way
    let want = 0; for (const q of this.karts) { if (q === k || q.path || q.ghost) continue; const a = ((q.q - k.q + C.L * 1.5) % C.L) - C.L / 2; if (a > .3 && a < 5.5 && abs(q.y - k.y) < 1 && q.sp < k.sp + .8 && abs(q.d - k.d) < 1.7) want = q.d > 0 ? -1.75 : 1.75; else if (abs(a) < 1.6 && abs(q.d - k.d) < 2) want = sign(k.d - q.d || 1) * .7; } k.dodge = near(k.dodge, want, 3.2, dt); o = clamp(o + k.dodge, -HW + 1.05, HW - 1.05);
    const [x, z] = side(C, j, o), hd = atan2(x - k.x, z - k.z), soon = k.d + sin(turn(k.va, k.f.h)) * sp * .34, over = abs(soon) - (HW - KW - .15), e = clamp(turn(hd, k.dr ? k.va + turn(k.h, k.va) * .5 : k.h), -1.4, 1.4) - (over > 0 ? sign(soon) * min(.9, over * .55) : 0), jj = (k.i + round((1.5 + sp * .12) / C.ds)) % N, vt = C.v[jj] * (.93 + k.skill * .12) - ease * 3, j2 = (k.i + round(sp * .5 / C.ds)) % N, need = max(abs(C.S[j].k), abs(C.S[j2].k)) * sp; const c = { x: clamp(-e * 3.1, -1, 1), gas: 1, brake: 0, slide: false }; if (sp > vt + .7) { c.gas = 0; if (sp > vt + 2) c.brake = min(1, (sp - vt) * .5); }
    if (!ease) { if (!k.dr) { if (need > 1.5 && abs(e) > .12 && abs(C.turn[j2]) > .75 && sign(C.turn[j2]) === sign(e) && k.slack <= 0) { k.sl = 1; k.slT = 0; } } else { k.slT += dt; const S = C.S, end = abs(S[(k.i + round(sp * .22 / C.ds)) % N].k) < .055; if (end && k.slT > .5 || k.slT > 2.6 || turn(k.va, k.f.h) * k.dr > .28 && soon * k.dr > o * k.dr - .4 && abs(C.turn[k.i]) < 1.1) { k.sl = 0; k.slack = .3; } else if (sign(C.S[j].k) !== k.dr && abs(C.S[j].k) > .04 && k.slT > .3) k.sl = k.slack = 0; } k.slack = max(0, (k.slack || 0) - dt); if (!k.dr && k.sl && (k.slW = (k.slW || 0) + dt) > .4) { k.sl = 0; k.slW = 0; } if (k.dr) k.slW = 0; c.slide = !!k.sl; if (k.dr) c.x = clamp(-e * 2.6 + k.dr * .05, -1, 1); }
    return c;
  }
  /** along a way that isn't the road: out of the lane, or back into it. True when it's there */
  follow(k, dt, v) { const p = k.path; p.v = near(p.v, min(v, 1.2 + (p.r.L - p.s) * 1.5), p.v > v ? 2.6 : 3.4, dt); p.s += p.v * dt; const [x, z, h] = p.r.at(p.s), u = clamp(p.s / 3, 0, 1); k.x = x; k.z = z; const w = turn(h, k.h); k.st = near(k.st, clamp(w * 5, -1, 1), 8, dt); k.h += w * (1 - exp(-10 * dt)); k.va = k.h; k.sp = p.v; k.y = near(k.y, 0, 6, dt); void u; if (p.s >= p.r.L - .06) { k.sp = 0; k.path = null; k.h = h; return true; } return false; }
}
const round = Math.round;

/** a race. karts[0] is you. mode: race, out (the last one over the line each lap goes home) or time */
export class Race {
  constructor(T, o) { this.T = T; this.mode = o.mode; this.laps = o.laps; this.level = o.level ?? .5; this.me = T.karts[0]; this.on = o.on || (() => { }); this.t = 0; this.st = 'grid'; this.wait = 0; this.gone = 0; this.order = []; this.best = 0; this.light = 0; this.early = 0; this.in = T.karts.slice(); T.crossed = k => this.crossed(k); }
  /** the lights: three red ones, then green */
  start() { this.st = 'lights'; this.wait = 3.05 + random() * .3; this.light = 0; }
  crossed(k) {
    if (this.st !== 'go' || k.mode !== 'race') return; const C = this.T.C; if (k.lap <= 0 || k.lap <= (k.top || 0)) return; k.top = k.lap; const t = this.t - k.t0; k.t0 = this.t; k.laps.push(t); if (!k.best || t < k.best) k.best = t; this.on('lap', k, t);
    if (this.mode === 'out') { const L = this.in.filter(q => q.mode === 'race'), left = L.filter(q => q.lap < k.lap); if (left.length === 1) { const q = left[0]; q.place = L.length; q.mode = 'cool'; q.gone = 1; this.on('out', q, L.length); if (L.length === 2) { k.place = 1; k.mode = 'cool'; k.done = this.t; this.on('finish', k, 1); } } }
    else if (k.lap >= this.laps) { this.gone++; k.place = this.gone; k.done = this.t; k.mode = 'cool'; this.on('finish', k, this.gone); } void C;
  }
  step(dt, c) {
    const { T, me } = this, K = this.in; if (this.st === 'lights') { this.wait -= dt; const n = this.wait > 2.4 ? 0 : this.wait > 1.6 ? 1 : this.wait > .8 ? 2 : this.wait > 0 ? 3 : 4; if (n !== this.light) { this.light = n; this.on('light', null, n); } if (c.gas > .3 && !this.gasT && this.wait < 2.2) this.gasT = this.wait; if (c.gas <= .3 && this.gasT && this.wait > .02) this.gasT = 0; if (this.wait <= 0) { this.st = 'go'; this.t = 0; for (const k of K) { k.mode = 'race'; k.t0 = 0; k.lap = -1; k.top = 0; k.locate(this.T.i0 - 10, 60); k.lap = -1; k.prog = -T.C.L + k.q; k.react = k === me ? 0 : .08 + random() * .3 * (1.2 - k.skill); } /* press it in the last part of a second, not before */ if (this.gasT > 0 && this.gasT < .75) { me.bt = 1.0; this.on('launch', me, this.gasT); } else if (this.gasT > 1.5) { me.stall = .55; this.on('stall', me); } this.on('go'); } }
    if (this.st === 'go') {
      this.t += dt; for (const k of K) { if (k.path) continue; if (k.stall > 0) { k.stall -= dt; continue; } if (k.react > 0) { k.react -= dt; continue; } let q = c, top = TOP; if (k !== me || k.auto || k.mode === 'cool') { q = T.think(k, dt, k.mode === 'cool' ? .8 : 0); const lead = me.mode === 'race' ? clamp((me.prog - k.prog) * .0024, -.05, .055) : 0; top = TOP * (k === me ? .8 : (k.skill + lead) * (k.mode === 'cool' ? .8 : 1)); } T.tow(k, dt); k.drive(q, dt, top); for (const p of T.pads) if (abs((k.s - p.s + T.C.L * 1.5) % T.C.L - T.C.L / 2) < 1.5 && abs(k.d - p.d) < 1.15 && !k.air && k.bt < .9) { k.bt = 1.1; this.on('pad', k); } }
      T.bump(dt); this.order = K.filter(k => k.mode === 'race').sort((a, b) => b.prog - a.prog); const n0 = this.mode === 'out' ? 0 : this.gone; this.order.forEach((k, i) => { k.place = n0 + i + 1; });
    }
  }
}

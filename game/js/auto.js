// Somebody else at the wheel: one of your cars being brought to you, a taxi with you in the back, or a man racing you down the river road.
// lane() turns a route into the line a car really drives: in the right-hand lane, with the corners rounded, and in to the kerb at the end.
import { clamp, damp, angDiff } from './core.js';
import { route, heightAt, kerbAt, nodes, collide, VR, HR, exists } from './plan.js';
import { LANES } from './sim.js';

const hyp = Math.hypot, PI = Math.PI;
/** the line of one stretch of road: a point on it, which way it goes, and how far it is to the kerb from there */
function stretch(a, b) {
  const L = hyp(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, rx = -tz, rz = tx, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, h = Math.abs(tx) > .9, v = Math.abs(tz) > .9;
  for (const R of h ? HR : v ? VR : []) { if (Math.abs((h ? mz : mx) - R.c) > R.w / 2 || !exists(R, h ? mx : mz, 3)) continue; const o = LANES(R)[0], s = h ? rz : rx; return { p: h ? [a[0], R.c + s * o] : [R.c + s * o, a[1]], tx, tz, rx, rz, kerb: Math.max(0, R.w / 2 - 1.55 - o), L, w: R.w }; }
  return { p: [a[0] + rx * .9, a[1] + rz * .9], tx, tz, rx, rz, kerb: .5, L, w: 5 };
}
/** the way from one place to another for a car, a point every metre or so. in1: pull in to the kerb at the end. via: a place to go through first */
export function lane(x0, z0, x1, z1, in1 = 1, via = null) {
  const N = [[x0, z0], ...(via ? [[via.x, via.z], ...route(via.x, via.z, x1, z1).pts] : route(x0, z0, x1, z1).pts)].filter((p, i, A) => !i || hyp(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) > 1.2); if (N.length < 2) N.push([x1, z1]);
  const S = []; for (let i = 0; i < N.length - 1; i++) { const s = stretch(N[i], N[i + 1]), q = S.at(-1); if (q && Math.abs(q.tx * s.tx + q.tz * s.tz) > .97 && q.tx * s.tx + q.tz * s.tz > 0 && Math.abs((s.p[0] - q.p[0]) * q.rx + (s.p[1] - q.p[1]) * q.rz) < .4) { q.end = N[i + 1]; q.L += s.L; continue; } s.end = N[i + 1]; S.push(s); }
  const on = (s, p) => { const t = (p[0] - s.p[0]) * s.tx + (p[1] - s.p[1]) * s.tz; return [s.p[0] + s.tx * t, s.p[1] + s.tz * t]; }, P = [on(S[0], N[0])], put = (x, z) => { const l = P.at(-1); if (hyp(x - l[0], z - l[1]) > .3) P.push([x, z]); };
  // where one stretch meets the next. A road with something down its middle has a line on each side of it, so a stretch across can come out shorter than nothing: those go
  const meet = (a, b) => { const cr = a.tx * b.tz - a.tz * b.tx, dot = a.tx * b.tx + a.tz * b.tz; if (dot < -.85) return { u: 1, p: on(a, a.end), q: on(b, a.end) }; if (Math.abs(cr) > .25) { const t = ((b.p[0] - a.p[0]) * b.tz - (b.p[1] - a.p[1]) * b.tx) / cr, c = [a.p[0] + a.tx * t, a.p[1] + a.tz * t]; return { p: c, q: c }; } const p = on(a, a.end), q = on(b, a.end), c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return { p: c, q: c }; };
  let J = []; for (let go = 1, n = 0; go && n < 40; n++) {
    go = 0; J = []; for (let i = 0; i < S.length - 1; i++) J.push(meet(S[i], S[i + 1])); for (let i = 0; i < S.length; i++) { const s = S[i], a = i ? J[i - 1].q : P[0], b = i < J.length ? J[i].p : on(s, s.end), l = (b[0] - a[0]) * s.tx + (b[1] - a[1]) * s.tz; s.L = Math.max(.1, l); if (l < 1.6 && S.length > 1) { S.splice(i, 1); const p = S[i - 1], q = S[i]; if (p && q && p.tx * q.tx + p.tz * q.tz > .97 && Math.abs((q.p[0] - p.p[0]) * p.rx + (q.p[1] - p.p[1]) * p.rz) < .4) { p.end = q.end; S.splice(i, 1); } if (!i) P[0] = on(S[0], P[0]); go = 1; break; } }
  }
  for (let i = 0; i < S.length - 1; i++) {
    const a = S[i], b = S[i + 1], { u, p, q } = J[i], R = Math.min(8, a.L * .48, b.L * .48);
    if (u) { const e = 8; for (let k = 0; k <= 12; k++) { const t = k / 12, u = 1 - t, c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; put(p[0] * (c[0] + c[1]) + a.tx * e * (c[1] + c[2]) + q[0] * (c[2] + c[3]), p[1] * (c[0] + c[1]) + a.tz * e * (c[1] + c[2]) + q[1] * (c[2] + c[3])); } continue; }
    for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; put((p[0] - a.tx * R) * u * u + 2 * u * t * p[0] + (p[0] + b.tx * R) * t * t, (p[1] - a.tz * R) * u * u + 2 * u * t * p[1] + (p[1] + b.tz * R) * t * t); }
  }
  const z = S.at(-1), E = on(z, N.at(-1));
  // don't stop on a crossing, or in the middle of a junction
  if (in1) { const h = Math.abs(z.tx) > .9, v = h ? E[0] : E[1], at0 = h ? E[1] : E[0], g = h ? z.tx : z.tz; for (const C of h ? VR : HR) if (Math.abs(v - C.c) < C.w / 2 + 8 && exists(C, at0, -2)) { const back = C.c - g * (C.w / 2 + 8), d = (v - back) * g, on1 = C.c + g * (C.w / 2 + 6), room = ((h ? P.at(-1)[0] : P.at(-1)[1]) - back) * -g; if (d > 0 && room > 7) { if (h) E[0] = back; else E[1] = back; } else if (exists(h ? HR.find(R => Math.abs(R.c - at0) < R.w / 2) || C : VR.find(R => Math.abs(R.c - at0) < R.w / 2) || C, on1, 6)) { if (h) E[0] = on1; else E[1] = on1; } break; } }
  put(...E); const D = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L)); for (let k = 1; k <= n; k++) D.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  let s = 0; const A = [0]; for (let i = 1; i < D.length; i++) A.push(s += hyp(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1])); if (in1) for (let i = 0; i < D.length; i++) { const k = clamp(1 - (s - A[i] - 5) / Math.min(15, z.L * .6), 0, 1), e = k * k * (3 - 2 * k) * z.kerb; D[i] = [D[i][0] + z.rx * e, D[i][1] + z.rz * e]; }
  // round whatever is standing in the road
  const U = D.map(([x, z]) => { const p = { x, z, y: heightAt(x, z) + .2 }; collide(p, 1.05); return hyp(p.x - x, p.z - z) > .03 ? [p.x - x, p.z - z] : null; }); if (U.some(Boolean)) for (let i = 0; i < D.length; i++) { let bx = 0, bz = 0, bk = 0; for (let j = Math.max(0, i - 11); j < Math.min(D.length, i + 12); j++) if (U[j]) { const k = 1 - Math.abs(i - j) / 12, e = k * k * (3 - 2 * k), m = hyp(...U[j]) * e; if (m > bk) { bk = m; bx = U[j][0] * e; bz = U[j][1] * e; } } D[i] = [D[i][0] + bx, D[i][1] + bz]; }
  return { P: D, S: A, L: s, w: z.w };
}
export const at = (T, s) => { s = clamp(s, 0, T.L); let a = 0, b = T.S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; T.S[m] <= s ? a = m : b = m; } const t = (s - T.S[a]) / Math.max(.01, T.S[b] - T.S[a]), p = T.P[a], q = T.P[b]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
const head = (T, s) => { const a = at(T, s - .8), b = at(T, s + .8); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
/** a place on the road to set off from, out of sight, whose way here ends on your side of the street */
export function outset(x, z, eye, near = 85, far = 210) {
  let b = null, bs = 1e9; const N = nodes.filter(n => { const d = hyp(n.x - x, n.z - z); return d > near * .7 && d < far && n.e.some(e => e.line?.road); }).sort((a, c) => hyp(a.x - x, a.z - z) - hyp(c.x - x, c.z - z)).slice(0, 26);
  for (const n of N) { const T = lane(n.x, n.z, x, z), e = T.P.at(-1), dx = n.x - eye.x, dz = n.z - eye.z, d = hyp(dx, dz) || 1, s = Math.abs(T.L - near * 1.25) * .3 + hyp(e[0] - x, e[1] - z) * 5 + ((dx * eye.dx + dz * eye.dz) / d > .45 && d < 170 ? 45 : 0); if (T.L > 34 && s < bs) { bs = s; b = T; } } return b;
}

/** from where V is, the way it's facing, to somewhere else. If that's behind, on to the next corner first */
export function onward(V, x, z, in1 = 1) {
  const s = Math.sin(V.h), c = Math.cos(V.h), ok = T => { if (T.P.length < 6) return false; const a = T.P[0], b = T.P[Math.min(6, T.P.length - 1)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; return ((b[0] - a[0]) * s + (b[1] - a[1]) * c) / l > .7; };
  const T = lane(V.x, V.z, x, z, in1); if (ok(T)) return T; let b = null, bf = 1e9; for (const n of nodes) { if (!n.e.some(e => e.line?.road)) continue; const dx = n.x - V.x, dz = n.z - V.z, f = dx * s + dz * c, l = Math.abs(dx * c - dz * s); if (f > 14 && f < 230 && l < 11 && f < bf) { bf = f; b = n; } } if (!b) return null; const Q = lane(V.x, V.z, x, z, in1, b); return ok(Q) ? Q : null;
}
/** the way from wherever V stands, whichever way it points: a curve out into the lane first, and round if it has to be. Nothing if a car can't get out of here */
export function begin(V, x, z, in1 = 1) {
  const T0 = onward(V, x, z, in1); if (T0 && hyp(T0.P[0][0] - V.x, T0.P[0][1] - V.z) < 1.2) return T0;
  const s0 = Math.sin(V.h), c0 = Math.cos(V.h), L = [lane(V.x, V.z, x, z, in1)]; if (T0) L.unshift(T0); for (const n of nodes.filter(n => n.e.some(e => e.line?.road) && hyp(n.x - V.x, n.z - V.z) < 90).sort((a, b) => hyp(a.x - V.x, a.z - V.z) - hyp(b.x - V.x, b.z - V.z)).slice(0, 4)) L.push(lane(V.x, V.z, x, z, in1, n)); let B = null, bs = 1e9;
  for (const T of L) for (const s of [7, 11, 16, 23, 32, 44]) {
    if (s > T.L - 3) continue; const p = at(T, s), h = head(T, s), d = hyp(p[0] - V.x, p[1] - V.z); if (d < 5 || d > 60) continue;
    for (const k of [.4, .7, 1.1, 1.6]) { const e = Math.max(4, d * k), P = []; let ok = true, r = 0, len = 0, h1 = V.h; for (let i = 0; i <= 26 && ok; i++) { const t = i / 26, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, g = t * t * t, X = (a + b) * V.x + b * s0 * e + (c + g) * p[0] - c * Math.sin(h) * e, Z = (a + b) * V.z + b * c0 * e + (c + g) * p[1] - c * Math.cos(h) * e; if (i) { const l = P.at(-1), D = hyp(X - l[0], Z - l[1]), H = Math.atan2(X - l[0], Z - l[1]), w = Math.abs(angDiff(h1, H)) / Math.max(.05, D); if (i > 1 && w > .3) ok = false; r = Math.max(r, w); len += D; h1 = H; const y = heightAt(X, Z) + .2, q = { x: X, z: Z, y }; if (collide(q, .95) && hyp(q.x - X, q.z - Z) > .06 && D > 0 && len > 1.5) ok = false; } P.push([X, Z]); } if (!ok) continue; const q = len + r * 40 + T.L * .25; if (q < bs) { bs = q; B = { T, s, P }; } }
  }
  if (!B) return T0 && hyp(T0.P[0][0] - V.x, T0.P[0][1] - V.z) < 2.6 ? T0 : null; const P = [...B.P], { T, s } = B; for (let i = 0; i < T.P.length; i++) if (T.S[i] > s + .6) P.push(T.P[i]); const D = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l)); for (let k = 1; k <= n; k++) D.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } let u = 0; const A = [0]; for (let i = 1; i < D.length; i++) A.push(u += hyp(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1])); return { P: D, S: A, L: u, w: T.w };
}
/** drives V along T. D: the Drive that V belongs to. o: { v: how fast, rush: 1 if he won't wait at a red light, sig: () => the lights } */
export class Auto {
  constructor(D, V, T, o = {}) { Object.assign(this, { D, V, T, o, s: 0, v: V.v || 0, off: 0, side: 0, stuck: 0, ghost: 0, k: 1, stop: 0, done: 0 }); V.auto = this; V.job = 1; V.npc = null; const me = this; this.see = { get x() { return V.x; }, get z() { return V.z; }, get yaw() { return V.h; }, get v() { return me.v; }, l: V.l, w: V.w, auto: this }; D.traffic.extra?.push(this.see); }
  /** somewhere else to go, from here */
  to(T) { this.T = T; this.done = 0; this.stop = 0; this.side = 0; this.o.thru = 0; const V = this.V; let b = 0, bd = 1e9; for (let i = 0; i < T.P.length && T.S[i] < 14; i++) { const d = hyp(T.P[i][0] - V.x, T.P[i][1] - V.z); if (d < bd) { bd = d; b = i; } } this.s = T.S[b]; const h = head(T, this.s), dx = V.x - T.P[b][0], dz = V.z - T.P[b][1]; this.s = Math.max(0, this.s + dx * Math.sin(h) + dz * Math.cos(h)); this.off = dx * Math.cos(h) - dz * Math.sin(h); }
  off1() { const E = this.D.traffic.extra, i = E?.indexOf(this.see); if (i >= 0) E.splice(i, 1); if (this.V.auto === this) { this.V.auto = null; this.V.job = 0; } }
  /** how far ahead the first thing in the way is, if we ease over to the line that is d to the left of ours */
  clear(d, far) {
    const V = this.V, D = this.D, S = D.S, L = []; const add = (o, l, w) => { if (Math.abs(o.x - V.x) + Math.abs(o.z - V.z) < far + 14) L.push([o, l / 2, w / 2]); };
    for (const o of D.traffic.v) if (!o.hide) add(o, o.l, o.w); for (const o of D.traffic.extra || []) if (o !== this.see && !(o.auto && this.o.racer)) add(o, o.l, o.w); for (const m of D.list) if (m !== V && !m.auto && m.q.med === 'road' && !m.gone1) add(m, m.l, m.w); if (S.foot) { const f = D.walk.foot; if (!f.room && !f.lp) add({ x: f.x, z: f.z, h: 0, v: 0, me: 1 }, .7, .7); } else if (D.rider.car !== V && !this.o.racer) add({ x: D.rider.x, z: D.rider.z, h: D.rider.h, v: D.rider.v, me: 1 }, D.rider.l, D.rider.w); if (D.traffic.flat) for (const p of D.traffic.flat) add(p, 1.4, 1.4); if (V.guest && D.V === V && !this.o.racer) for (const p of D.crowd?.p || []) if (Math.abs((p.y || 0) - V.y) < 1) add({ x: p.x, z: p.z, h: 0, v: 0, ped: 1 }, .7, .7); // with somebody in the back he stops for people
    this.why = null; if (!L.length) return far; for (let u = V.l / 2; u < far; u += 1.2) { const [x, z] = at(this.T, this.s + u), h = head(this.T, this.s + u), k = clamp((u - V.l / 2) / 6, 0, 1), e = this.off + (d - this.off) * k, X = x + Math.cos(h) * e, Z = z - Math.sin(h) * e; for (const [o, l, w] of L) { const y = o.yaw ?? o.h ?? 0, s = Math.sin(y), c = Math.cos(y), a = X - o.x, b = Z - o.z; if (Math.abs(a * c - b * s) < w + V.w / 2 + .15 && Math.abs(a * s + b * c) < l + V.w / 2 + .15) { this.why = o; return u - V.l / 2; } } } return far;
  }
  /** is there a wall, a pillar or a planter on the line that is d to the left? */
  solid(d) { for (let u = 5; u < 17; u += 2) { const [x, z] = at(this.T, this.s + u), h = head(this.T, this.s + u), q = { x: x + Math.cos(h) * d, z: z - Math.sin(h) * d }, X = q.x, Z = q.z; q.y = heightAt(X, Z) + .2; if (collide(q, .95) && hyp(q.x - X, q.z - Z) > .05) return true; } return false; }
  step(dt) {
    dt *= this.k; const V = this.V, T = this.T, q = V.q, rem = T.L - this.s; let tgt = Math.min(this.o.v || 12, q.max); if (this.done) tgt = 0; if (this.stop) tgt = 0; if (!this.o.thru) tgt = Math.min(tgt, Math.sqrt(Math.max(0, rem - .3) * 6)); const h0 = head(T, this.s);
    for (let d = 3; d < 34; d += 4) { const e = Math.abs(angDiff(head(T, this.s + d), head(T, this.s + d + 5))); if (e > .16) tgt = Math.min(tgt, Math.sqrt((this.o.grip || (this.o.racer ? 58 : 30)) + 11 * Math.max(0, d - 3)) * (e > .7 ? .85 : 1)); }
    // the lights, for somebody who stops at them
    const sig = !this.o.rush && this.o.sig?.(); if (sig) { const h = Math.abs(Math.sin(V.h)) > .92, g = h ? Math.sign(Math.sin(V.h)) : Math.sign(Math.cos(V.h)), p = h ? V.x : V.z, l = h ? V.z : V.x; if (h || Math.abs(Math.cos(V.h)) > .92) for (const C of h ? VR : HR) { const d = (C.c - g * C.w / 2 - p) * g - 5 - V.l / 2; if (d < -1 || d > 34 || !exists(C, l, 0)) continue; const st = h ? sig.ew : sig.ns; if (st === 'r' || st === 'y' && d > this.v * .7) { tgt = Math.min(tgt, d < .4 ? 0 : Math.sqrt(d * 6.5)); this.red = 1; } } }
    if (this.ghost > 0) this.ghost -= dt; else { const gap = this.clear(this.side, 8 + this.v * 1.5); if (this.why) { const o = this.why, lead = Math.max(0, (o.v || 0) * Math.cos(angDiff(o.yaw ?? o.h ?? 0, V.h))), s = clamp((gap - (lead > .5 ? 1.8 : 4)) * 1.5 + lead * .85, 0, 40); if (s < tgt) { tgt = s; if (this.v < 2.2 || this.o.racer && lead < this.v - 2) { this.stuck += dt; if (o.me && this.stuck > 1.6 && !this.hk) { this.hk = 1; this.D.traffic.honk?.({ x: V.x, z: V.z, k: V.k }); } if (this.stuck > (this.o.racer ? .15 : 1.3) && !this.side) { const far = this.o.hot ? 13 : 22; for (const d of this.o.hot ? [3.1, -2.6, 5.6, -4, 7.2] : [3.1, -2.6, 5.6]) if (this.clear(d, far) > far - 2 && !this.solid(d)) { this.side = d; this.st = 0; break; } } if (this.stuck > (this.o.hot ? 2.2 : 7)) { this.ghost = 3; this.stuck = 0; } } } } else this.stuck = Math.max(0, this.stuck - dt * 2); }
    if (this.side) { this.st += this.v * dt; if (this.st > 12 && rem > 1 && this.clear(0, 16) > 15 || rem < 14) this.side = 0; } const o0 = this.off; { const lim = (this.v > 8 ? .26 : .5) * this.v * dt; this.off += clamp((this.side - this.off) * (this.o.racer ? 2.6 : 1.7) * dt, -lim, lim); }
    this.v = tgt < this.v ? Math.max(tgt, this.v - (this.o.racer ? 15 : 9) * dt) : Math.min(tgt, this.v + (this.o.acc || q.acc * .55) * dt); const v0 = V.v; this.s += this.v * dt; const f = q.ax ? q.ax[1] : 1, a = at(T, this.s + f), b = at(T, this.s - f), n = head(T, this.s), c = Math.cos(n), s = Math.sin(n), sl = this.v > .4 ? Math.atan2(this.off - o0, this.v * dt) : 0;
    const X = (a[0] + b[0]) / 2 + c * this.off, Z = (a[1] + b[1]) / 2 - s * this.off, H = (hyp(a[0] - b[0], a[1] - b[1]) > .5 ? Math.atan2(a[0] - b[0], a[1] - b[1]) : n) + sl, e = angDiff(V.h, H) * Math.min(1, dt * 14), lim = (.6 + Math.min(this.v, 8) * .3) * dt, turn = clamp(e, -lim, lim), rate = this.v > .3 ? turn / Math.max(dt, .004) : 0; V.x = X; V.z = Z; V.h += turn; V.va = V.h; V.v = this.v; V.steer = damp(V.steer, clamp(rate * 2.6 / Math.max(3, this.v) * 1.5, -1, 1), 7, dt); V.lean = damp(V.lean, clamp(rate * this.v * .006, -.07, .07), 6, dt); V.pitch = damp(V.pitch, clamp((v0 - this.v) / Math.max(dt, .004) * .005, -.03, .045), 6, dt);
    const G = o => { const x = V.x + Math.sin(V.h) * o, z = V.z + Math.cos(V.h) * o; return heightAt(x, z, V.y + .6) + kerbAt(x, z, V.y + .6); }, ya = G(f), yb = G(-f); V.y = damp(V.y, (ya + yb) / 2 + .015, 14, dt); V.slope = damp(V.slope || 0, Math.atan2(ya - yb, f * 2), 12, dt);
    if (!this.done && (rem < .5 && this.v < .6 || this.o.thru && rem < 1)) { this.done = 1; if (!this.o.thru) this.v = V.v = 0; this.onEnd?.(); }
  }
}

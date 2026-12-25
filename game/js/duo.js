// Two people doing something together: sitting down at a table, side by side on a bench, a dance, a hug. Both bodies walk to their places, stay there while the talking goes on, and walk back again.
// begin(m) with the other person's body, put() to send the two of you somewhere, shot() for the camera, end() when it's over. Nothing here jumps: whatever moves, moves there.
import { THREE, clamp, damp, angDiff } from './core.js';
import { act, base, rest } from './acts.js';

const hyp = Math.hypot, PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
/** how high above the ground under your feet each way of sitting puts the seat */
const SEAT = { chat: .463, lawn: .045 };

export class Duo {
  /** c: walk jobs cam */
  constructor(c) { Object.assign(this, c); this.on = 0; }
  /** m: the other body. home: () => [x, y, z, yaw], where it belongs when this is over */
  begin(m, home) {
    const f = this.walk.foot, me = f.m; this.on = 1; this.out = 0; this.t0 = 0; this.turn = null; this.L = [{ m: me, home: () => [f.x, f.y, f.z, f.h] }, { m, home }]; for (const q of this.L) { const [x, y, z, h] = q.home(); Object.assign(q, { x, y, z, h, v: 0, path: [], pose: null, sit: 0, dy: 0, th: null, done: null }); rest(q.m); base(q.m, null); }
  }
  /** i: 0 you, 1 them. o: { x, z, h, y, pose, seat, via: [[x, z], ...], quick }. Resolves when they're there */
  put(i, o) {
    const q = this.L[i]; if (q.pose) { base(q.m, null); q.pose = null; } q.sit = 0; q.path = [...(o.via || []), [o.x, o.z]]; q.gy = o.y ?? q.y; q.th = o.h; q.o = o; q.quick = o.quick || 0; return new Promise(r => { q.done = r; });
  }
  /** sitting, or however else they are when they've arrived */
  pose(i, n, seat) { const q = this.L[i]; q.pose = n; q.sit = n && SEAT[n] !== undefined ? 1 : 0; q.dy = q.sit ? seat - SEAT[n] : 0; base(q.m, n, q.sit ? { lap: 1 } : {}); }
  do(i, n, o) { act(this.L[i]?.m, n, o); }
  /** round and round each other */
  spin(w, r = .3) { const [a, b] = this.L; this.turn = w ? { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, a: Math.atan2(a.x - b.x, a.z - b.z), w: 0, W: w, r } : null; }
  step(dt) {
    if (!this.on) return; const T = this.turn; if (T) { T.w = damp(T.w, T.W, 1.4, dt); T.a += T.w * dt; }
    this.L.forEach((q, i) => {
      if (this.out) { const [x, y, z, h] = q.home(); if (q.path.length) q.path[q.path.length - 1] = [x, z]; q.gy = y; q.th = h; }
      if (T) { const a = T.a + i * PI; q.x += (T.x + Math.sin(a) * T.r - q.x) * Math.min(1, dt * 9); q.z += (T.z + Math.cos(a) * T.r - q.z) * Math.min(1, dt * 9); q.h += angDiff(q.h, a + PI) * Math.min(1, dt * 9); q.v = Math.abs(T.w) * .9; }
      else if (q.path.length) { const p = q.path[0], dx = p[0] - q.x, dz = p[1] - q.z, d = hyp(dx, dz), last = q.path.length < 2; q.v = damp(q.v, clamp(d * 3 + (last ? .25 : 1), .3, q.quick ? 2.6 : 1.55), 7, dt); const s = Math.min(d, q.v * dt); if (d > 1e-4) { q.x += dx / d * s; q.z += dz / d * s; } if (d > .3 || !last) q.h += angDiff(q.h, Math.atan2(dx, dz)) * Math.min(1, dt * 8); else q.h += angDiff(q.h, q.th ?? q.h) * Math.min(1, dt * 6); if (d < .03) { q.path.shift(); if (!q.path.length) q.t = 0; } }
      else { q.v = damp(q.v, 0, 10, dt); if (q.th != null) q.h += angDiff(q.h, q.th) * Math.min(1, dt * 7); if (q.done && Math.abs(angDiff(q.h, q.th ?? q.h)) < .12) { const f = q.done; q.done = null; if (q.o?.pose) this.pose(i, q.o.pose, q.o.seat); f(); } }
      q.y = damp(q.y, (q.gy ?? q.y) + (q.pose ? q.dy : 0), 7, dt); const m = q.m; m.rotation.order = 'YXZ'; m.position.set(q.x, q.y, q.z); m.rotation.set(0, q.h, 0); m.visible = !this.hide?.[i]; m.walk(q.v > .12 ? .35 + Math.min(1.1, q.v / 3.4) * .75 : .05);
    });
    if (this.out && (this.t0 += dt) > .1 && this.L.every(q => { const [x, , z] = q.home(); return hyp(x - q.x, z - q.z) < .06; })) { this.on = 0; const f = this.fin; this.fin = null; f?.(); }
  }
  /** back to where the two of you were standing */
  end() { if (!this.on) return Promise.resolve(); this.turn = null; for (const q of this.L) { base(q.m, null); rest(q.m); q.pose = null; q.done = null; const [x, , z] = q.home(); q.path = [...(q.o?.via ? [...q.o.via].reverse() : []), [x, z]]; } this.out = 1; this.t0 = 0; return new Promise(r => { this.fin = r; }); }
  /** at once, for when the game has something else to do */
  stop() { if (!this.on) return; for (const q of this.L) { base(q.m, null); rest(q.m); } this.on = 0; this.turn = null; this.fin = null; }
  head(i, k = 1.56) { const q = this.L[i]; return V3(q.x + Math.sin(q.h) * .05, q.y + k - (q.sit ? .86 - (SEAT[q.pose] - .027) : 0) * 1, q.z + Math.cos(q.h) * .05); }
  /** somewhere to put the lens: nothing between it and the two of you, and inside the room. L: [[x, y, z], ...] in the order you'd like them */
  best(L, T, R) { const J = this.jobs, k = R && !R.street && !R.open ? R.rect : null, P = { x: T.x, z: T.z, y: this.L[0].y, mate: this.mate }; let b = null, bs = 1e9; for (const [i, [x, y, z]] of L.entries()) { const X = k ? clamp(x, k[0] + .15, k[2] - .15) : x, Z = k ? clamp(z, k[1] + .15, k[3] - .15) : z; if (hyp(X - T.x, Z - T.z) < .5) continue; if (J?.walled?.(X, y, Z, { x: T.x, y: T.y, z: T.z, R, in: !!k })) continue; const s = i * .4 + (J?.spoilt?.(X, Z, P) || 0); if (s < bs) { bs = s; b = [X, y, Z]; } } if (b) return V3(...b); const [x, y, z] = L[0]; return V3(k ? clamp(x, k[0] + .15, k[2] - .15) : x, y, k ? clamp(z, k[1] + .15, k[3] - .15) : z); }
  /** kind: 'two' from the side, 'her' past your shoulder, 'you' past hers, 'back' from behind both. s: which side */
  shot(kind, o = {}) {
    const [a, b] = this.L, A = this.head(0), B = this.head(1), R = o.R || null, s = o.s || 1, mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, my = (A.y + B.y) / 2; let ux = B.x - A.x, uz = B.z - A.z; const l = hyp(ux, uz) || 1; ux /= l; uz /= l; const nx = uz * s, nz = -ux * s, tall = this.cam.aspect < 1, far = (o.far || 1.9) + l * .35, M = V3(mx, my - (o.low ?? .16), mz); let L, T = M, fov = o.fov || 40;
    if (kind === 'two') L = [[1, 0], [1, .35], [1, -.35], [-1, 0], [.8, .8], [-1, .4]].map(([n, u]) => [mx + (nx * n + ux * u) * far, my + (o.up ?? .02), mz + (nz * n + uz * u) * far]);
    else if (kind === 'front' || kind === 'back') { const h = (a.th ?? a.h), k = kind === 'front' ? 1 : -1, fx = Math.sin(h) * k, fz = Math.cos(h) * k; L = [[.0, 1], [.5, .9], [-.5, .9], [1, .6], [-1, .6]].map(([n, f]) => [mx + (fx * f + ux * n) * far, my + (o.up ?? .1), mz + (fz * f + uz * n) * far]); }
    else { const F = kind === 'her' ? A : B, G = kind === 'her' ? B : A, d = kind === 'her' ? 1 : -1; T = V3(G.x, G.y - .2, G.z); L = [[.42, .5], [-.42, .5], [.6, .1], [-.6, .1]].map(([n, u]) => [F.x - ux * d * u + nx * n, F.y + .1, F.z - uz * d * u + nz * n]); if (l < .8) { T = V3(G.x, G.y - .16, G.z); L = [[1.25, .1], [-1.25, .1], [1, -.5]].map(([n, u]) => [mx + nx * n + ux * d * u, my + .04, mz + nz * n + uz * d * u]); } }
    const P = this.best(L, T, R); if (tall && (kind === 'two' || kind === 'front' || kind === 'back')) P.lerp(M, -.28); this.walk.cine({ pos: P, tgt: T, k: 0, fov, t: 0, sway: 1, me: 1 }); return P;
  }
}

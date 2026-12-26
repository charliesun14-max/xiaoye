// A nine-foot pool table and how balls move on it. Only numbers in here: pool.js plays on it, poolmind.js thinks with it, tools/pool.mjs tests it.
// The table lies in x (long, -HX to HX) and z (across, -HZ to HZ). A ball slides until its spin and its speed agree, and then it rolls. That's what makes draw, follow and english work.
const { sqrt, abs, min, max, hypot, sin, cos } = Math;
export const BR = .028575, HX = 1.27, HZ = .635, G = 9.81;
/** cloth: how hard it grips a sliding ball, how much it slows a rolling one, how fast side spin dies */
const SLIDE = .2, ROLL = .0105, TWIST = 11, BB = .955, BF = .045, RB = .87, RF = .16, H = 1 / 960;
const CM = .0884, SM = .064; // half a mouth: how far the noses stop short of a corner, and of the middle of a side pocket
/** six holes: x, z, how close the middle of a ball has to come, and where the ball ends up */
export const HOLES = [[-HX - .022, -HZ - .022, .066], [0, -HZ - .052, .058], [HX + .022, -HZ - .022, .066], [-HX - .022, HZ + .022, .066], [0, HZ + .052, .058], [HX + .022, HZ + .022, .066]];
/** where you aim for: the middle of the mouth */
export const MOUTH = [[-HX + .012, -HZ + .012], [0, -HZ - .006], [HX - .012, -HZ + .012], [-HX + .012, HZ - .012], [0, HZ + .006], [HX - .012, HZ - .012]];
/** the cushions, as lines a ball bounces off: six noses and the twelve cheeks beside the holes. [x0, z0, x1, z1, soft] */
export const RAILS = []; for (const s of [-1, 1]) {
  for (const e of [-1, 1]) { RAILS.push([e * SM, s * HZ, e * (HX - CM), s * HZ, 0], [e * SM, s * HZ, e * (SM - .016), s * (HZ + .07), 1], [e * (HX - CM), s * HZ, e * (HX - CM + .06), s * (HZ + .078), 1], [e * HX, s * (HZ - CM), e * (HX + .078), s * (HZ - CM + .06), 1]); }
  RAILS.push([s * HX, -(HZ - CM), s * HX, HZ - CM, 0]);
}
/** where the balls stand at the start: the foot spot and the head spot */
export const FOOT = HX / 2, HEAD = -HX / 2;
const D = BR * 2 + .0004, DX = D * sqrt(3) / 2;
/** a triangle of fifteen, or a diamond of nine. order: which ball stands where. jog: nobody racks them perfectly */
export function rack(kind, rnd = Math.random) {
  const J = () => (rnd() - .5) * .0005, out = []; let n;
  if (kind === 9) { const rows = [1, 2, 3, 2, 1], S = [2, 3, 4, 5, 6, 7, 8].sort(() => rnd() - .5); n = 0; rows.forEach((c, i) => { for (let j = 0; j < c; j++, n++) out.push([n === 0 ? 1 : n === 4 ? 9 : S.pop(), FOOT + i * DX + J(), (j - (c - 1) / 2) * D + J()]); }); return out; }
  const so = [1, 2, 3, 4, 5, 6, 7].sort(() => rnd() - .5), st = [9, 10, 11, 12, 13, 14, 15].sort(() => rnd() - .5), P = []; for (let i = 0; i < 5; i++) for (let j = 0; j <= i; j++) P.push([i, j]); const id = Array(15); id[4] = 8; const a = rnd() < .5; id[10] = a ? so.pop() : st.pop(); id[14] = a ? st.pop() : so.pop(); const rest = [...so, ...st].sort(() => rnd() - .5); for (let k = 0; k < 15; k++) id[k] ||= rest.pop();
  P.forEach(([i, j], k) => out.push([id[k], FOOT + i * DX + J(), (j - i / 2) * D + J()])); return out;
}
export class Ball {
  constructor(n, x = 0, z = 0) { this.n = n; this.on = 1; this.x = x; this.z = z; this.vx = this.vz = this.wx = this.wy = this.wz = 0; this.go = 0; this.hole = -1; }
  still() { this.vx = this.vz = this.wx = this.wy = this.wz = 0; this.go = 0; }
}
export class Table {
  constructor(list = []) { this.B = list.map(([n, x, z]) => new Ball(n, x, z)); this.t = 0; this.acc = 0; this.ev = null; }
  copy() { const T = new Table(); T.B = this.B.map(b => Object.assign(new Ball(b.n), b)); return T; }
  ball(n) { return this.B.find(b => b.n === n); }
  get moving() { for (const b of this.B) if (b.on && b.go) return true; return false; }
  /** hit the cue ball. h: which way (0 is +z, a quarter turn is +x). v: meters a second. a, b: where the tip meets it, right and up, in parts of its radius */
  strike(h, v, a = 0, b = 0) {
    const c = this.ball(0), fx = sin(h), fz = cos(h), q = 2.5 * v / BR; c.vx = fx * v; c.vz = fz * v; c.wx = fz * b * q; c.wz = -fx * b * q; c.wy = a * q * .8; c.go = 1; this.t = 0; this.first = -1; this.cush = 0; this.after = 0; this.down = []; this.hits = 0; this.rail0 = 0;
  }
  /** move on by dt. Everything that happens goes to ev(kind, how hard, ball, other) */
  step(dt) { this.acc += dt; while (this.acc >= H) { this.acc -= H; this.tick(); if (!this.moving) { this.acc = 0; return; } } }
  tick() {
    const B = this.B, N = B.length; this.t += H;
    for (let i = 0; i < N; i++) { const b = B[i]; if (!b.on || !b.go) continue;
      const ux = b.vx + b.wz * BR, uz = b.vz - b.wx * BR, u = hypot(ux, uz);
      if (u > .012) { const a = min(SLIDE * G * H, u * 2 / 7) / u, ax = -ux * a, az = -uz * a; b.vx += ax; b.vz += az; b.wx -= 2.5 * az / BR; b.wz += 2.5 * ax / BR; }
      else { const v = hypot(b.vx, b.vz), k = v > 0 ? max(0, 1 - ROLL * G * H / v) : 0; b.vx *= k; b.vz *= k; b.wx = b.vz / BR; b.wz = -b.vx / BR; }
      if (b.wy) { const w = abs(b.wy); b.wy *= max(0, 1 - TWIST * H / w); }
      if (b.vx * b.vx + b.vz * b.vz < 2.5e-5 && u < .012) { b.vx = b.vz = b.wx = b.wz = 0; if (abs(b.wy) < 1) { b.wy = 0; b.go = 0; } }
      b.x += b.vx * H; b.z += b.vz * H; }
    for (let i = 0; i < N; i++) { const a = B[i]; if (!a.on) continue; for (let j = i + 1; j < N; j++) { const b = B[j]; if (!b.on || !(a.go || b.go)) continue; const dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz; if (d2 < 4 * BR * BR && d2 > 1e-12) this.kiss(a, b, dx, dz, sqrt(d2)); } }
    for (let i = 0; i < N; i++) { const b = B[i]; if (!b.on || !b.go) continue; if (abs(b.x) > HX - BR - .002 || abs(b.z) > HZ - BR - .002) { this.wall(b); this.fall(b); } }
  }
  kiss(a, b, dx, dz, d) {
    const nx = dx / d, nz = dz / d, o = (2 * BR - d) / 2 + 1e-7; a.x -= nx * o; a.z -= nz * o; b.x += nx * o; b.z += nz * o; const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (v <= 0) return;
    const j = v * (1 + BB) / 2, tx = -nz, tz = nx, s = (a.vx - b.vx) * tx + (a.vz - b.vz) * tz + (a.wy + b.wy) * BR * -1, f = max(-BF * j, min(BF * j, s / 7)); a.vx -= j * nx + f * tx; a.vz -= j * nz + f * tz; b.vx += j * nx + f * tx; b.vz += j * nz + f * tz; a.go = b.go = 1; this.hits++;
    if (a.n === 0 || b.n === 0) { if (this.first < 0) { this.first = a.n || b.n; this.rail0 = this.cush; } } this.ev?.('kiss', v, a, b);
  }
  wall(b) {
    for (const r of RAILS) { const ex = r[2] - r[0], ez = r[3] - r[1], l = ex * ex + ez * ez, t = max(0, min(1, ((b.x - r[0]) * ex + (b.z - r[1]) * ez) / l)), nx0 = b.x - r[0] - ex * t, nz0 = b.z - r[1] - ez * t, d = hypot(nx0, nz0); if (d >= BR || d < 1e-9) continue; const nx = nx0 / d, nz = nz0 / d, v = -(b.vx * nx + b.vz * nz); b.x += nx * (BR - d); b.z += nz * (BR - d); if (v <= 0) continue;
      const e = (r[4] ? .62 : RB) - min(.2, v * .028), tx = -nz, tz = nx, u = b.vx * tx + b.vz * tz + b.wy * BR, j = v * (1 + e), f = max(-RF * j, min(RF * j, u * 2 / 7)); b.vx += nx * j - tx * f; b.vz += nz * j - tz * f; b.wy -= 2.5 * f / BR; if (!r[4]) { this.cush++; if (this.first >= 0) this.after++; } this.ev?.('rail', v, b, null); }
  }
  fall(b) { for (let i = 0; i < 6; i++) { const h = HOLES[i]; if (hypot(b.x - h[0], b.z - h[1]) < h[2]) return this.sink(b, i); } if (abs(b.x) > HX + .1 || abs(b.z) > HZ + .1) { let i = 0, m = 9; HOLES.forEach((h, k) => { const d = hypot(b.x - h[0], b.z - h[1]); if (d < m) { m = d; i = k; } }); this.sink(b, i); } }
  sink(b, i) { b.on = 0; b.hole = i; b.sp = hypot(b.vx, b.vz); b.dx = b.vx; b.dz = b.vz; b.still(); this.down.push(b.n); this.ev?.('down', b.sp, b, i); }
  /** play it to the end, with nobody watching. Says how long it took */
  run(T = 25) { while (this.moving && this.t < T) this.tick(); return this.t; }
  /** is there room for a ball here? */
  room(x, z, but = 0) { return abs(x) < HX - BR && abs(z) < HZ - BR && !this.B.some(b => b.on && b.n !== but && hypot(b.x - x, b.z - z) < BR * 2 + .001); }
  /** the nearest free place to put a ball back, going down the middle from the foot spot */
  spot(n) { const b = this.ball(n); b.still(); for (let k = 0; k < 90; k++) { for (const s of [1, -1]) { const x = FOOT + s * k * .012; if (this.room(x, 0, n)) { b.x = x; b.z = 0; b.on = 1; b.hole = -1; return b; } } } }
}
/** where the cue ball would meet the first thing on its way: {x, z, d, ball or null} */
export function aim(T, h, from = T.ball(0), skip) {
  const fx = sin(h), fz = cos(h), x = from.x, z = from.z; let D0 = 9, hit = null; for (const b of T.B) { if (!b.on || b === from || b.n === skip) continue; const dx = b.x - x, dz = b.z - z, p = dx * fx + dz * fz; if (p <= 0) continue; const q = dx * dx + dz * dz - p * p, r = 4 * BR * BR - q; if (r <= 0) continue; const d = p - sqrt(r); if (d < D0) { D0 = max(0, d); hit = b; } }
  for (const [c, f, m] of [[x, fx, HX - BR], [z, fz, HZ - BR]]) if (abs(f) > 1e-6) { const d = ((f > 0 ? m : -m) - c) / f; if (d < D0) { D0 = max(0, d); hit = null; } } return { x: x + fx * D0, z: z + fz * D0, d: D0, ball: hit };
}
/** where the pool hall is in each city: its front door */
export const HALLS = { taipei: [-35, 127], seoul: [-94, 154], shanghai: [52, -38] };
/** where things stand in the hall, by how big it is: two tables with their heads to the door, the bar at the back, somewhere to wait by the walls */
export const LAY = (w, D) => ({ a: [2.95, -3.62], b: [w - 2.95, -3.62], yaw: Math.PI / 2, bar: [w / 2, -D + 1.32] });

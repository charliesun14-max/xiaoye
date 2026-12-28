// The bed in the penthouse: a duvet that hangs over the sides, gets turned down in the evening, and rises over you when you're under it. And pillows.
//   new Linen(pent)   step(dt)      cushion(w, h, d) -> geometry, standing up, facing +z, its bottom edge on y 0
import { THREE, GB, col, damp, lerp, M } from './core.js';

const { sin, cos, min, max, abs, PI, exp, hypot: hyp } = Math, HALF = PI / 2, X = 6.3, Z = -1.12;
// the mattress, seen from the headboard: a across, b down to the foot. Your side is -a
const W = 1.135, TOP = .588, Z0 = -.5, Z1 = 1.075, DROP = .33, R = .06, NS = 50, NT = 44;
/** how far along, and how far down, a cloth is that goes over an edge at e */
const over = (v, e) => { const q = v - (e - R); if (q <= 0) return [v, 0]; if (q < R * HALF) return [e - R + sin(q / R) * R, R - cos(q / R) * R]; return [e + (q - R * HALF) * .06, R + q - R * HALF]; };
const g2 = (v, s) => exp(-v * v / (2 * s * s)), P3 = [0, 0, 0];
/** a point of the cloth. l: somebody's under it */
let UP = 0; // you're sitting up, and there's nothing of you under the top edge
function surf(a, b, l, out = P3) {
  const [x, dx] = over(abs(a), W), [z, dz] = over(b, Z1), d = max(dx, dz), hang = min(1, d / .12), top = 1 - hang; let y = TOP - d; const w = .008 * sin(a * 3.1 + b * 1.7 + 1) + .0055 * sin(a * 6.3 - b * 4.4 + .6) + .0035 * sin(b * 12 + sin(a * 4.2) * 1.6) + .003 * sin(a * 15 + b * 5);
  y += w * top; if (l > 0) { const ch = g2(b + .3, .2) * g2(a, .22) * .2 * (1 - UP), hip = g2(b - .02, .26) * g2(a, .2) * .15, u = min(1, max(0, (b - .05) / .3)), e = min(1, max(0, (b - .8) / .2)), two = (p, s) => hyp(g2(a - p, s), g2(a + p, s)) / (1 + .35 * g2(a, p)), leg = (two(.11 + b * .035, .1) * .1 + g2(a, .2) * .03) * u * u * (3 - 2 * u) * (1 - e * e * (3 - 2 * e)), ft = two(.15, .078) * g2(b - .8, .085) * .085; y += l * top * (hyp(ch, hip, leg) + ft + .006 * sin(a * 9 + b * 7) * g2(a, .4)); }
  const fl = .016 * sin(b * 13 + 1.2) * (dx > dz ? hang : 0), fz = .016 * sin(a * 12 + .4) * (dz >= dx ? hang : 0); out[0] = (a < 0 ? -1 : 1) * (x + fl); out[1] = max(y, .326); out[2] = z + fz; return out;
}
// where the corner is folded over: from the side of the bed to the middle of its top edge
const FA = [-(W + DROP), .42], FB = [.02, Z0], FL = hyp(FB[0] - FA[0], FB[1] - FA[1]), FN = [(FB[1] - FA[1]) / FL, -(FB[0] - FA[0]) / FL];
const IVORY = col('#f1e9d9'), SHEET = col('#fffaf0'), GOLD = col('#cfae6c'), TEAL = col('#2f6068'), DEEP = col('#244c54');

/** a pillow */
export function cushion(w, h, d, sag = .1) {
  const n = 14, m = 12, P = [], N = [], I = [], pr = u => Math.pow(max(0, 1 - Math.pow(abs(u), 3.6)), .55);
  for (const s of [1, -1]) { const v0 = P.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = sin((i / n * 2 - 1) * HALF), v = sin((j / m * 2 - 1) * HALF), f = (a, b) => { const k = pr(a) * pr(b), e = 1 - k; return [w / 2 * a * (1 - .045 * (1 - b * b) * a * a), h / 2 + h / 2 * b * (1 - .045 * (1 - a * a) * b * b), s * (d / 2 * k * (1 - sag * b) + .007 * sin(a * 9 + b * 7 + s) * e * k * 2)]; }, p = f(u, v), q = f(min(1, u + .02), v), r = f(u, min(1, v + .02)), q0 = f(max(-1, u - .02), v), r0 = f(u, max(-1, v - .02)), A = [q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]], B = [r[0] - r0[0], r[1] - r0[1], r[2] - r0[2]]; let a = A[1] * B[2] - A[2] * B[1], b = A[2] * B[0] - A[0] * B[2], c = A[0] * B[1] - A[1] * B[0]; if (s < 0) { a = -a; b = -b; c = -c; } const L = hyp(a, b, c) || 1; P.push(...p); N.push(a / L, b / L + .15, c / L); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = v0 + j * (n + 1) + i, b = a + 1, c = a + n + 1, e = c + 1; s > 0 ? I.push(a, b, e, a, e, c) : I.push(a, e, b, a, c, e); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setIndex(I); return g;
}
/** everything on the bed that never moves. k is at the bed's middle, the foot towards +z */
export function pillows(k) {
  const big = cushion(.74, .66, .24), flat = cushion(.76, .5, .23, .16); for (const s of [-1, 1]) { k.geo(big, M(s * .56, .57, -.93, -.2, s * .03, 0), SHEET); k.geo(big, M(s * .555, .57, -.79, -.36, -s * .04, 0), IVORY); k.geo(flat, M(s * .55, .575, -.52, -.98, s * .05, s * .02), SHEET); } big.dispose(); flat.dispose();
}

export class Linen {
  constructor(p) { this.p = p; this.f = this.l = 0; this.m = null; this.k0 = ''; this.td = 0; }
  grid(g, a0, a1, b0, b1, ns, nt, up, c) { const v0 = g.v; for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) g.vx(0, 0, 0, 0, 1, 0, c(i / ns, j / nt), 0, [0, 0]); for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) { const a = v0 + j * (ns + 1) + i, b = a + 1, d = a + ns + 1, e = d + 1; g.tri(a, d, b); g.tri(b, d, e); g.tri(a, b, d); g.tri(b, e, d); } (this.G ||= []).push({ v0, a0, a1, b0, b1, ns, nt, up }); }
  make() {
    const g = new GB(); this.G = []; const L = W + DROP, B = Z1 + DROP; this.grid(g, -L, L, Z0, B, NS, NT, 0, (u, v) => v < .075 ? SHEET : v < .098 ? GOLD : IVORY); this.grid(g, -L - .015, L + .015, .38, .93, NS, 13, .011, (u, v) => { const j = Math.round(v * 13); return j === 1 || j === 12 ? GOLD : j % 2 ? TEAL : DEEP; }); const q = g.build(); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .5, .3), 2.2); return q;
  }
  /** lay the cloth. f: how far the corner's been folded over, l: how much of you is under it. The crease runs through corners of the net, or it'd be a saw */
  lay(f, l) {
    const q = this.m.geometry, P = q.attributes.position.array, N = q.attributes.normal.array, o = [0, 0, 0], e = [0, 0, 0];
    for (const { v0, a0, a1, b0, b1, ns, nt, up } of this.G) {
      for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) { let a = lerp(a0, a1, i / ns), b = lerp(b0, b1, j / nt), dist = (a - FA[0]) * FN[0] + (b - FA[1]) * FN[1]; const t = (v0 + j * (ns + 1) + i) * 3; if (f > 0 && !up && abs(dist) < .0195) { const q = dist * min(1, f * 4); a -= q * FN[0]; b -= q * FN[1]; dist -= q; } surf(a, b, l, o); if (f > 0 && dist > 0 && !up) { surf(a - 2 * dist * FN[0], b - 2 * dist * FN[1], l, e); const k = f, y = e[1] + .036 * (1 - exp(-dist / .03)); o[0] = lerp(o[0], e[0], k); o[1] = lerp(o[1], y, k) + sin(PI * k) * dist * .85; o[2] = lerp(o[2], e[2], k); } P[t] = o[0]; P[t + 1] = o[1] + up; P[t + 2] = o[2]; if (up && o[1] < TOP - .05) P[t] += (a < 0 ? -1 : 1) * up; }
      for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) { const id = (x, y) => (v0 + y * (ns + 1) + x) * 3, A = id(max(0, i - 1), j), B = id(min(ns, i + 1), j), C = id(i, max(0, j - 1)), D = id(i, min(nt, j + 1)), t = id(i, j), ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[D] - P[C], vy = P[D + 1] - P[C + 1], vz = P[D + 2] - P[C + 2]; let x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux; if (y < 0 && f > .5 && !up && P[t + 1] > .5) { x = -x; y = -y; z = -z; } const L = hyp(x, y, z) || 1; y = max(y / L, .28); x /= L; z /= L; const K = hyp(x, y, z); N[t] = x / K; N[t + 1] = y / K; N[t + 2] = z / K; }
    }
    q.attributes.position.needsUpdate = q.attributes.normal.needsUpdate = true;
  }
  step(dt) {
    const p = this.p, R0 = p.P.bed; if (!R0.built || !R0.shown) { if (this.m) { for (const m of [this.m, this.cu, this.sl]) if (m) { p.scene.remove(m); m.geometry.dispose(); } this.m = this.cu = this.sl = null; } if (this.used && p.foot.room !== R0) { this.td = this.used = 0; } this.f = this.td; this.l = 0; return; }
    if (!this.m) { this.m = p.mesh(this.make(), R0, X, 0, Z, PI); this.k0 = ''; const g = new GB(), c = cushion(.72, .34, .17); g.geo(c, M(0, .585, -.42, -.42, 0, 0), TEAL); c.dispose(); for (const s of [-1, 1]) g.geo(new THREE.TorusGeometry(.06, .004, 6, 16), M(s * .2, .76, -.418, -.42, 0, 0, .12, 2.3, 1), GOLD); this.cu = p.mesh(g.build(), R0, X, 0, Z, PI); }
    const lie = p.at === 'bed' ? 1 : 0; if (lie) { this.td = 1; this.used = 1; } this.l = abs(this.l - lie) < .002 ? lie : damp(this.l, lie, 2.6, dt); this.f = abs(this.f - this.td) < .002 ? this.td : damp(this.f, this.td, 1.7, dt); const f = this.f * (1 - this.l), k = f.toFixed(3) + this.l.toFixed(3) + (UP = p.tray?.up || 0).toFixed(3); if (k !== this.k0) { this.k0 = k; this.lay(f, this.l); } this.cu.visible = !lie && !this.td;
    if (this.slip && !this.sl) { const g = new GB(); g.cube(0, .004, 0, .52, .008, .4, col('#f6f0e2'), 0); g.cube(0, .0085, .17, .52, .0012, .012, GOLD, 0); for (const s of [-1, 1]) slipper(g, s * .075, .009, 0, s); this.sl = p.mesh(g.build(), R0, 8.02, 0, -1.35, HALF); }
    if (this.sl && !this.slip) { p.scene.remove(this.sl); this.sl.geometry.dispose(); this.sl = null; }
  }
}
/** one slipper, toes towards +z */
function slipper(g, x, y, z, s) {
  const n = 22, wide = t => (.036 + .011 * sin(max(0, t) * 2.4)) * Math.pow(max(0, 1 - Math.pow(abs(t * 2 - 1), 4.5)), .5), mid = t => s * .006 * sin(t * PI), at = t => lerp(-.125, .135, t);
  const grid = (p, m, q, c, flip) => { const v0 = g.v; for (let j = 0; j <= m; j++) for (let i = 0; i <= q; i++) { const u = i / q, v = j / m, o = p(u, v), a = p(u + .01, v), b = p(u, v + .01), a0 = p(u - .01, v), b0 = p(u, v - .01), A = [a[0] - a0[0], a[1] - a0[1], a[2] - a0[2]], B = [b[0] - b0[0], b[1] - b0[1], b[2] - b0[2]]; let nx = A[1] * B[2] - A[2] * B[1], ny = A[2] * B[0] - A[0] * B[2], nz = A[0] * B[1] - A[1] * B[0]; if (hyp(nx, ny, nz) < 1e-9) ny = 1; const L = hyp(nx, ny, nz) * (ny < 0 ? -1 : 1); g.vx(x + o[0], y + o[1], z + o[2], nx / L, ny / L, nz / L, c(u, v), 0, [0, 0]); } for (let j = 0; j < m; j++) for (let i = 0; i < q; i++) { const a = v0 + j * (q + 1) + i, b = a + 1, d = a + q + 1, e = d + 1; g.tri(a, d, b); g.tri(b, d, e); g.tri(a, b, d); g.tri(b, e, d); } };
  grid((u, v) => { const t = min(1, max(0, v)), w = wide(t), q = (u * 2 - 1) * 1.25, k = min(1, abs(q)); return [mid(t) + w * (q < 0 ? -k : k), .013 - max(0, abs(q) - 1) * .052 - .003 * (1 - k * k), at(t)]; }, n, 10, u => abs(u - .5) > .38 ? SHEET : LINING);
  grid((u, v) => { const t = lerp(.52, .985, min(1, max(0, v))), a = (u * 2 - 1) * HALF * 1.02, w = wide(t) + .003; return [mid(t) + sin(a) * w, .006 + cos(a) * lerp(.05, .024, Math.pow(min(1, max(0, v)), 1.4)), at(t) + .012 * cos(a) * (v - .5)]; }, 10, 16, (u, v) => v < .11 ? GOLD : SHEET);
  { const w = .013, h = lerp(.05, .024, .3) + .0076; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; g.geo(BALL, M(x + mid(.66) + cos(a) * w * .55, y + h, z + at(.66) + sin(a) * w * .55, 0, 0, 0, .0062, .0022, .0062), GOLD); } }
}
const LINING = col('#e6dcc8'), BALL = new THREE.SphereGeometry(1, 8, 6);

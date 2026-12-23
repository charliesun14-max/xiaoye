// Maths, random numbers and the geometry builder that every model in the game is made with.
import * as THREE from '../vendor/three.module.min.js';
export { THREE };

export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const TAU = Math.PI * 2;
export const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

export function rng(seed) {
  let s = seed >>> 0;
  const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.range = (a, b) => a + (b - a) * r();
  r.int = (a, b) => Math.floor(a + (b - a + 1) * r());
  r.pick = a => a[Math.floor(r() * a.length)];
  r.chance = p => r() < p;
  return r;
}

const _c = new THREE.Color();
const cache = new Map();
/** sRGB hex -> linear [r,g,b] */
export function col(hex) {
  let v = cache.get(hex);
  if (!v) { _c.set(hex); v = [_c.r, _c.g, _c.b]; cache.set(hex, v); }
  return v;
}
export const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

/** The four outward-facing sides of a box, each as a frame: origin, tangent, normal, length. */
export function sidesOf(x0, z0, x1, z1) {
  return {
    S: { x: x0, z: z1, tx: 1, tz: 0, nx: 0, nz: 1, L: x1 - x0 },
    E: { x: x1, z: z1, tx: 0, tz: -1, nx: 1, nz: 0, L: z1 - z0 },
    N: { x: x1, z: z0, tx: -1, tz: 0, nx: 0, nz: -1, L: x1 - x0 },
    W: { x: x0, z: z0, tx: 0, tz: 1, nx: -1, nz: 0, L: z1 - z0 },
  };
}
export const frameAt = (x, z, yaw = 0) => ({ x, z, tx: Math.cos(yaw), tz: -Math.sin(yaw), nx: Math.sin(yaw), nz: Math.cos(yaw), L: 0 });

const WHITE = [1, 1, 1];
export const UVW = [0.0624, 0.0624, 0.0626, 0.0626]; // inside the white cell of the shops-and-signs atlas
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _m3 = new THREE.Matrix3();

const RINGS = {}, ring = n => { let r = RINGS[n]; if (!r) { r = RINGS[n] = new Float64Array(n * 2); for (let i = 0; i < n; i++) { r[i * 2] = Math.cos(i / n * Math.PI * 2); r[i * 2 + 1] = Math.sin(i / n * Math.PI * 2); } } return r; };
const TPL = new Map(); /** the same few shapes over and over: make each once */ export const shape = (k, ...a) => { const q = k + a.map(v => typeof v === 'number' ? +v.toFixed(3) : v).join(); let g = TPL.get(q); if (!g) { if (TPL.size > 900) TPL.clear(); TPL.set(q, g = new THREE[k + 'Geometry'](...a)); } return g; };

/** Geometry builder. Attributes: position, normal, uv, aCol (rgb + emissive), aX (two free values). */
/** buffers are handed from one builder to the next, so that making a room leaves nothing behind to be tidied away */
const FREE = {}, FREEI = {}, takeV = c => FREE[c]?.pop() || { p: new Float32Array(c * 3), n: new Float32Array(c * 3), u: new Float32Array(c * 2), cl: new Float32Array(c * 4), x: new Float32Array(c * 2) }, takeI = c => FREEI[c]?.pop() || new Uint32Array(c);
const give = (F, c, b) => { const l = F[c] ||= []; if (l.length < (c > 9000 ? 1 : 3) && c < 7e4) l.push(b); }; // big ones aren't worth keeping: a phone hasn't the room
export class GB {
  constructor() { this.cap = 512; this.capI = 1024; Object.assign(this, takeV(this.cap)); this.i = takeI(this.capI); this.v = this.ni = 0; this.ax = [0, 0]; }
  /** make sure there is space for n more vertices and k more indices */
  need(n, k) {
    if (this.v + n > this.cap) { let c = this.cap; while (c < this.v + n) c *= 2; const o = { p: this.p, n: this.n, u: this.u, cl: this.cl, x: this.x }, b = takeV(c), v = this.v; b.p.set(o.p.subarray(0, v * 3)); b.n.set(o.n.subarray(0, v * 3)); b.u.set(o.u.subarray(0, v * 2)); b.cl.set(o.cl.subarray(0, v * 4)); b.x.set(o.x.subarray(0, v * 2)); give(FREE, this.cap, o); Object.assign(this, b); this.cap = c; }
    if (this.ni + k > this.capI) { let c = this.capI; while (c < this.ni + k) c *= 2; const b = takeI(c); b.set(this.i.subarray(0, this.ni)); give(FREEI, this.capI, this.i); this.i = b; this.capI = c; }
  }
  quad(a, b, c, d, uv = UVW, co = WHITE, em = 0, ax = this.ax) {
    const e1x = c[0] - a[0], e1y = c[1] - a[1], e1z = c[2] - a[2], e2x = d[0] - b[0], e2y = d[1] - b[1], e2z = d[2] - b[2]; // diagonals, so triangles work too
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
    this.need(4, 6); const p = this.p, n = this.n, u = this.u, cl = this.cl, x = this.x, id = this.i, v = this.v; let o = v * 3, q = v * 4, w = v * 2, t = this.ni;
    p[o] = a[0]; p[o + 1] = a[1]; p[o + 2] = a[2]; p[o + 3] = b[0]; p[o + 4] = b[1]; p[o + 5] = b[2]; p[o + 6] = c[0]; p[o + 7] = c[1]; p[o + 8] = c[2]; p[o + 9] = d[0]; p[o + 10] = d[1]; p[o + 11] = d[2];
    u[w] = u[w + 6] = uv[0]; u[w + 1] = u[w + 3] = uv[1]; u[w + 2] = u[w + 4] = uv[2]; u[w + 5] = u[w + 7] = uv[3];
    for (let k = 0; k < 4; k++, o += 3, q += 4, w += 2) { n[o] = nx; n[o + 1] = ny; n[o + 2] = nz; cl[q] = co[0]; cl[q + 1] = co[1]; cl[q + 2] = co[2]; cl[q + 3] = em; x[w] = ax[0]; x[w + 1] = ax[1]; }
    id[t] = v; id[t + 1] = v + 1; id[t + 2] = v + 2; id[t + 3] = v; id[t + 4] = v + 2; id[t + 5] = v + 3; this.ni = t + 6; this.v = v + 4;
    return this;
  }
  /** flat rectangle on the ground plane, facing up */
  flat(x0, z0, x1, z1, y, uv, co, em, ax) { return this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], uv, co, em, ax); }
  /** wall in a side frame, facing along the frame's normal */
  wall(f, s0, s1, y0, y1, o, uv, co, em, ax) {
    const P = (s, y) => [f.x + f.tx * s + f.nx * o, y, f.z + f.tz * s + f.nz * o];
    return this.quad(P(s0, y0), P(s1, y0), P(s1, y1), P(s0, y1), uv, co, em, ax);
  }
  /** box in a side frame. faces: string of F(ront) B(ack) L R T U(nder) */
  box(f, s0, s1, y0, y1, o0, o1, uv = UVW, co = WHITE, em = 0, faces = 'FBLRTU', ax = this.ax, uv2 = UVW, emSide = 0, coSide = co) {
    const P = (s, y, o) => [f.x + f.tx * s + f.nx * o, y, f.z + f.tz * s + f.nz * o];
    for (const k of faces) {
      if (k === 'F') this.quad(P(s0, y0, o1), P(s1, y0, o1), P(s1, y1, o1), P(s0, y1, o1), uv, co, em, ax);
      else if (k === 'B') this.quad(P(s1, y0, o0), P(s0, y0, o0), P(s0, y1, o0), P(s1, y1, o0), uv, co, em, ax);
      else if (k === 'L') this.quad(P(s0, y0, o0), P(s0, y0, o1), P(s0, y1, o1), P(s0, y1, o0), uv2, coSide, emSide, ax);
      else if (k === 'R') this.quad(P(s1, y0, o1), P(s1, y0, o0), P(s1, y1, o0), P(s1, y1, o1), uv2, coSide, emSide, ax);
      else if (k === 'T') this.quad(P(s0, y1, o1), P(s1, y1, o1), P(s1, y1, o0), P(s0, y1, o0), uv2, coSide, emSide, ax);
      else this.quad(P(s0, y0, o0), P(s1, y0, o0), P(s1, y0, o1), P(s0, y0, o1), uv2, coSide, emSide, ax);
    }
    return this;
  }
  /** axis-aligned coloured box by centre and size, with an optional matrix */
  cube(cx, cy, cz, sx, sy, sz, co = WHITE, em = 0, ax = this.ax, faces = 'FBLRTU') {
    return this.box({ x: cx - sx / 2, z: cz, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, sx, cy - sy / 2, cy + sy / 2, -sz / 2, sz / 2, UVW, co, em, faces, ax, UVW, em);
  }
  geo(g, m, co = WHITE, em = 0, ax = this.ax) {
    const P = g.attributes.position.array, N = g.attributes.normal.array, ix = g.index?.array, e = m.elements, cnt = P.length / 3, T = ix ? ix.length : cnt; this.need(cnt, T);
    const p = this.p, n = this.n, u = this.u, cl = this.cl, x = this.x, id = this.i, v0 = this.v, c0 = co[0], c1 = co[1], c2 = co[2], a0 = ax[0], a1 = ax[1], q = _m3.getNormalMatrix(m).elements;
    for (let k = 0; k < cnt; k++) {
      const j = k * 3, X = P[j], Y = P[j + 1], Z = P[j + 2], a = N[j], b = N[j + 1], c = N[j + 2], v = v0 + k, o = v * 3, w = v * 2, r = v * 4; p[o] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; p[o + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; p[o + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14];
      const A = q[0] * a + q[3] * b + q[6] * c, B = q[1] * a + q[4] * b + q[7] * c, C = q[2] * a + q[5] * b + q[8] * c, l = Math.sqrt(A * A + B * B + C * C) || 1; n[o] = A / l; n[o + 1] = B / l; n[o + 2] = C / l; u[w] = UVW[0]; u[w + 1] = UVW[1]; cl[r] = c0; cl[r + 1] = c1; cl[r + 2] = c2; cl[r + 3] = em; x[w] = a0; x[w + 1] = a1;
    }
    const flip = m.determinant() < 0; let t = this.ni; for (let k = 0; k < T; k += 3) { const a = v0 + (ix ? ix[k] : k), b = v0 + (ix ? ix[k + 1] : k + 1), c = v0 + (ix ? ix[k + 2] : k + 2); id[t++] = a; if (flip) { id[t++] = c; id[t++] = b; } else { id[t++] = b; id[t++] = c; } } this.ni = t;
    this.v += cnt; return this;
  }
  /** one vertex */
  vx(x, y, z, a, b, c, co, em, ax) { const v = this.v; if (v >= this.cap) this.need(1, 0); const o = v * 3, w = v * 2, r = v * 4, p = this.p, n = this.n, cl = this.cl; p[o] = x; p[o + 1] = y; p[o + 2] = z; n[o] = a; n[o + 1] = b; n[o + 2] = c; this.u[w] = UVW[0]; this.u[w + 1] = UVW[1]; cl[r] = co[0]; cl[r + 1] = co[1]; cl[r + 2] = co[2]; cl[r + 3] = em; this.x[w] = ax[0]; this.x[w + 1] = ax[1]; this.v = v + 1; return v; }
  /** one triangle */
  tri(a, b, c) { if (this.ni + 3 > this.capI) this.need(0, 3); const t = this.ni, i = this.i; i[t] = a; i[t + 1] = b; i[t + 2] = c; this.ni = t + 3; }
  /** a tube from a to b, straight or tapering. caps closes the ends */
  tube(ax_, ay, az, bx, by, bz, r0, r1, seg, co, em, ax, caps) {
    let dx = bx - ax_, dy = by - ay, dz = bz - az; const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; dx /= L; dy /= L; dz /= L;
    // two directions across it
    let ux, uy, uz; if (Math.abs(dy) > .999) { ux = 1; uy = 0; uz = 0; } else { const h = Math.sqrt(dx * dx + dz * dz); ux = dz / h; uy = 0; uz = -dx / h; } const wx = uy * dz - uz * dy, wy = uz * dx - ux * dz, wz = ux * dy - uy * dx, C = ring(seg), sl = (r0 - r1) / L, k = 1 / Math.sqrt(1 + sl * sl), v = this.v;
    for (let i = 0; i < seg; i++) { const c = C[i * 2], s = C[i * 2 + 1], nx = ux * c + wx * s, ny = uy * c + wy * s, nz = uz * c + wz * s, a = (nx + dx * sl) * k, b = (ny + dy * sl) * k, d = (nz + dz * sl) * k; this.vx(ax_ + nx * r0, ay + ny * r0, az + nz * r0, a, b, d, co, em, ax); this.vx(bx + nx * r1, by + ny * r1, bz + nz * r1, a, b, d, co, em, ax); }
    for (let i = 0; i < seg; i++) { const a = v + i * 2, b = v + (i + 1) % seg * 2; this.tri(a, a + 1, b); this.tri(b, a + 1, b + 1); }
    if (caps) for (const e of [0, 1]) { const r = e ? r1 : r0; if (r < 1e-4) continue; const X = e ? bx : ax_, Y = e ? by : ay, Z = e ? bz : az, q = e ? 1 : -1, o = this.v; for (let i = 0; i < seg; i++) { const c = C[i * 2], s = C[i * 2 + 1]; this.vx(X + (ux * c + wx * s) * r, Y + (uy * c + wy * s) * r, Z + (uz * c + wz * s) * r, dx * q, dy * q, dz * q, co, em, ax); } for (let i = 1; i < seg - 1; i++) e ? this.tri(o, o + i + 1, o + i) : this.tri(o, o + i, o + i + 1); }
    return this;
  }
  orb(x, y, z, r, sy, seg, rows, co, em, ax) {
    const C = ring(seg), v = this.v; this.vx(x, y + r * sy, z, 0, 1, 0, co, em, ax); for (let j = 1; j < rows; j++) { const t = Math.PI * j / rows, h = Math.cos(t), w = Math.sin(t); for (let i = 0; i < seg; i++) { const c = C[i * 2] * w, s = C[i * 2 + 1] * w, ny = h / sy, l = Math.sqrt(c * c + s * s + ny * ny); this.vx(x + c * r, y + h * r * sy, z + s * r, c / l, ny / l, s / l, co, em, ax); } } const e = this.vx(x, y - r * sy, z, 0, -1, 0, co, em, ax);
    for (let i = 0; i < seg; i++) { const n = (i + 1) % seg; this.tri(v, v + 1 + n, v + 1 + i); for (let j = 0; j < rows - 2; j++) { const a = v + 1 + j * seg + i, b = v + 1 + j * seg + n; this.tri(a, b, a + seg); this.tri(b, b + seg, a + seg); } const q = v + 1 + (rows - 2) * seg; this.tri(q + i, q + n, e); }
    return this;
  }
  cyl(x, y0, y1, z, r0, r1 = r0, seg = 8, co = WHITE, em = 0, ax = this.ax) { return this.tube(x, y0, z, x, y1, z, r0, r1, seg, co, em, ax, 1); }
  ball(x, y, z, r, co = WHITE, em = 0, ax = this.ax, sy = 1, seg = 10) { return this.orb(x, y, z, r, sy, seg, Math.max(5, seg * 0.7 | 0), co, em, ax); }
  /** rounded limb between two points */
  limb(a, b, r0, r1, co, em = 0, ax = this.ax, seg = 7) { this.tube(a[0], a[1], a[2], b[0], b[1], b[2], r0, r1, seg, co, em, ax, 0); if (r0 > .006) this.orb(a[0], a[1], a[2], r0, 1, seg, r0 > .03 ? 5 : 3, co, em, ax); if (r1 > .006) this.orb(b[0], b[1], b[2], r1, 1, seg, r1 > .03 ? 5 : 3, co, em, ax); return this; }
  /** side profile [[z,y],...] pulled across x to width w, with soft edges */
  profile(pts, w, bevel, co, em = 0, ax = this.ax, x = 0, curve = false) {
    const s = new THREE.Shape();
    if (curve) { const v = pts.map(p => new THREE.Vector2(p[0], p[1])); s.setFromPoints(new THREE.SplineCurve([...v, v[0]]).getPoints(pts.length * 4)); }
    else s.setFromPoints(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const d = Math.max(.001, w - bevel * 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: this.bs || 2, curveSegments: 6 });
    // shape is drawn in (z,y) and extruded along x
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0));
    m.setPosition(x + d / 2, 0, 0);
    return this.geo(g, m, co, em, ax);
  }
  build() {
    const g = new THREE.BufferGeometry();
    const F = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(a.slice(0, this.v * s), s));
    F('position', this.p, 3); F('normal', this.n, 3); F('uv', this.u, 2); F('aCol', this.cl, 4); F('aX', this.x, 2);
    g.setIndex(this.v > 65535 ? new THREE.BufferAttribute(this.i.slice(0, this.ni), 1) : new THREE.BufferAttribute(new Uint16Array(this.i.subarray(0, this.ni)), 1));
    { const P = this.p; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; const L = this.v * 3; for (let i = 0; i < L; i += 3) { const X = P[i], Y = P[i + 1], Z = P[i + 2]; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z; } if (L) g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2); else g.computeBoundingSphere(); }
    give(FREE, this.cap, { p: this.p, n: this.n, u: this.u, cl: this.cl, x: this.x }); give(FREEI, this.capI, this.i); this.p = this.n = this.u = this.cl = this.x = this.i = null;
    return g;
  }
}
const _e = new THREE.Euler(), _q = new THREE.Quaternion();
/** matrix from position, rotation and scale */
export function M(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.clone().setFromEuler(_e.set(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
}

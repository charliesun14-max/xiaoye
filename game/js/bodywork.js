// Curved metal and glass for everything with wheels: smooth skins stretched over cross-sections.
import { THREE, GB, M, col, mul, clamp, TAU } from './core.js';
import { U } from './render.js';
import { PANO } from './pano.js';

const ID = M(), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** a smooth skin over rows of points. It faces away from the point (or line along z) `from` */
export function skin(g, rows, co, em = 0, ax = [0, 0], from = null, closed = 0) {
  const n = rows[0].length, P = [], I = []; for (const r of rows) for (const p of r) P.push(p[0], p[1], p[2]); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); q.setIndex(I); q.computeVertexNormals(); const N = q.attributes.normal; if (closed) for (let i = 0; i < rows.length; i++) { const a = i * n, b = a + n - 1, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } let s = 0; for (let i = 0; i < N.count; i++) s += (P[i * 3] - (from ? from[0] : 0)) * N.getX(i) + (P[i * 3 + 1] - (from ? from[1] : .6)) * N.getY(i) + (from && from.length > 2 ? (P[i * 3 + 2] - from[2]) * N.getZ(i) : 0);
  if (s < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } q.setIndex(I); for (let i = 0; i < N.array.length; i++) N.array[i] *= -1; } g.geo(q, ID, co, em, ax); return g;
}
/** the shape of a car. o: w, R, ax [rear, front], z0 (tail), z1 (nose), sill, top [[z, y], …], nose: how much the plan narrows, bow: how much the ends curve */
export class Shell {
  constructor(o) { Object.assign(this, { sill: .24, nose: .17, bow: .16, crown: .035, arch: 1.17, flare: .022, tuck: .1 }, o); }
  top(z) { const t = this.tops; let i = 0; while (i < t.length - 2 && z > t[i + 1][0]) i++; const [a, b] = [t[i], t[i + 1]], q = (n) => { const [p, c, d] = [t[Math.max(0, n - 1)], t[n], t[Math.min(t.length - 1, n + 1)]]; return (d[1] - p[1]) / (d[0] - p[0] || 1); }, h = b[0] - a[0], s = clamp((z - a[0]) / h, 0, 1), s2 = s * s, s3 = s2 * s; return a[1] * (2 * s3 - 3 * s2 + 1) + q(i) * h * (s3 - 2 * s2 + s) + b[1] * (3 * s2 - 2 * s3) + q(i + 1) * h * (s3 - s2); }
  end(z) { const m = (this.z0 + this.z1) / 2, h = (this.z1 - this.z0) / 2; if (this.sq && this.sq * (z - m) > 0) return 0; return clamp((Math.abs(z - m) - h + .85) / .85, 0, 1); }
  hw(z) { const e = this.end(z); let f = 0; for (const a of this.ax) f = Math.max(f, 1 - sm(this.R * .9, this.R * 1.9, Math.abs(z - a))); return this.w / 2 * (1 - this.nose * e ** 2.3) + this.flare * f; }
  low(z) { let y = this.sill + .09 * this.end(z) ** 3; for (const a of this.ax) { const d = Math.abs(z - a), r = this.R * this.arch; if (d < r) y = Math.max(y, this.R + Math.sqrt(r * r - d * d)); } return y; }
  bend(p) { const m = (this.z0 + this.z1) / 2, k = sm(.35, 1, this.end(p[2])); p[2] -= Math.sign(p[2] - m) * this.bow * k * (p[0] / (this.w / 2)) ** 2; return p; }
  /** one side from the sill to the middle of the top. k: 1 at the very end, where the edges are rounded off */
  half(z, k = 0, off = 0) { const lo = this.low(z) + .05 * k, t = this.top(z) - .055 * k, w = this.hw(z) - .045 * k + off, h = Math.max(.02, t - lo), c = this.cab && z > this.cab[0] && z < this.cab[1] ? -.05 : this.crown; return [[w - .1, lo], [w - .014, lo + .008], [w - this.tuck * .25, lo + h * .14], [w, lo + h * .42], [w * .994, lo + h * .68], [w * .966, t - Math.min(.075, h * .2)], [w * .925, t - .02], [w * .8, t], [w * .42, t + c * .8], [0, t + c]]; }
  ring(z, k) { const a = this.half(z, k); return [...a.map(p => this.bend([p[0], p[1], z])), ...a.slice(0, -1).reverse().map(p => this.bend([-p[0], p[1], z]))]; }
  zs() { const s = new Set([this.z0, this.z0 + .025, this.z0 + .08, this.z1 - .08, this.z1 - .025, this.z1]), n = 20; for (let i = 1; i < n; i++) s.add(+(this.z0 + (this.z1 - this.z0) * i / n).toFixed(3)); for (const a of this.ax) for (let i = -5; i <= 5; i++) s.add(+(a + Math.sin(i / 5 * Math.PI / 2) * this.R * this.arch * (Math.abs(i) === 5 ? 1.001 : 1)).toFixed(3)); return [...s].filter(z => z >= this.z0 && z <= this.z1).sort((a, b) => a - b); }
  build(g, co, ax) {
    skin(g, this.zs().map(z => this.ring(z, this.sq && this.sq * (z - (this.z0 + this.z1) / 2) > 0 ? 0 : z === this.z0 || z === this.z1 ? 1 : Math.abs(z - this.z0) < .03 || Math.abs(z - this.z1) < .03 ? .35 : 0)), co, 0, ax);
    for (const z of [this.z0, this.z1]) { if (this.sq && this.sq * (z - (this.z0 + this.z1) / 2) > 0) continue; const h = this.half(z, 1).slice(3), lo = h[0][1], b = this.half(z, 1)[1][1], xs = [...h.map(p => [p[0], p[1], b + (lo - b) * sm(.7, 1, p[0] / h[0][0]) * .8]), ...h.slice(0, -1).reverse().map(p => [-p[0], p[1], b + (lo - b) * sm(.7, 1, p[0] / h[0][0]) * .8])]; skin(g, [0, .33, .66, 1].map(t => xs.map(([x, y1, y0]) => { const q = this.bend([x, y0 + (y1 - y0) * t, z]); q[2] += Math.sign(z) * .035 * Math.sin(t * Math.PI); return q; })), co, 0, ax, [0, .6, 0]); }
    const m = this.w - .5, D = col('#0b0c0f'), y = this.sill - .05; g.cube(0, y + .15, (this.z0 + this.z1) / 2, m, .3, this.z1 - this.z0 - .4, D); for (const a of this.ax) if (a > this.z0 && a < this.z1) { const h = Math.min(this.top(a - this.R * 1.15), this.top(a + this.R * 1.15), this.R * 2.3) - .1; g.cube(0, .16 + h / 2, a, m, h - .02, this.R * 2.3, D); } return g;
  }
  /** a strip of the side between two heights */
  x(z, y) { const h = this.half(z).slice(1, 7); for (let i = 0; i < h.length - 1; i++) if (y <= h[i + 1][1]) { const t = clamp((y - h[i][1]) / (h[i + 1][1] - h[i][1] || 1), 0, 1); return h[i][0] + (h[i + 1][0] - h[i][0]) * t; } return h[h.length - 1][0]; }
  side(g, s, a, b, y0, y1, off, co, em = 0, ax, n = 6, m = 4) { const R = []; for (let i = 0; i <= n; i++) { const z = a + (b - a) * i / n, r = []; for (let j = 0; j <= m; j++) { const y = y0 + (y1 - y0) * j / m; r.push(this.bend([s * (this.x(z, y) + off), y, z])); } R.push(r); } return skin(g, R, co, em, ax); }
  /** a strip across the nose (e 1) or the tail (e -1), from x a to x b */
  face(g, e, a, b, y0, y1, off, co, em = 0, ax, n = 6) { const z = e > 0 ? this.z1 : this.z0, h = this.half(z, 1), b0 = h[1][1], b1 = h[7][1], R = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, r = []; for (const y of [y0, y1]) { const q = this.bend([x, y, z]), t = clamp((y - b0) / (b1 - b0), 0, 1); q[2] += e * (.035 * Math.sin(t * Math.PI) + off); r.push(q); } R.push(r); } return skin(g, R, co, em, ax, [0, .6, 0]); }
}
/** tyre and rim, lying across x */
const TY = [[.60, .5], [.70, .5], [.92, .47], [.985, .36], [1, .18], [1, -.18], [.985, -.36], [.92, -.47], [.70, -.5], [.60, -.5]];
export function wheel(g, x, y, z, R, w, side = 1, big = 0) {
  const L = new THREE.LatheGeometry(TY.map(p => new THREE.Vector2(p[0] * R, p[1] * w)), 22), m = M(x, y, z, 0, 0, Math.PI / 2); g.geo(L, m, col('#131416')); const C = col('#7f868e'), D = col('#1a1c20'), MET = [0, 1];
  for (const s of [-1, 1]) { g.geo(new THREE.CircleGeometry(R * .62, 20), M(x + s * w * .3, y, z, 0, s * Math.PI / 2, 0), D); g.geo(new THREE.TorusGeometry(R * .62, R * .035, 5, 22), M(x + s * w * .48, y, z, 0, Math.PI / 2, 0), C, 0, MET); }
  const n = big ? 8 : 5; for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (const k of big ? [0] : [-.12, .12]) { const a = i / n * TAU, c = [x + s * w * .44, y + Math.sin(a + k * 1.6) * R * .12, z + Math.cos(a + k * 1.6) * R * .12], d = [x + s * w * .47, y + Math.sin(a + k) * R * .6, z + Math.cos(a + k) * R * .6]; g.limb(c, d, R * .055, R * .045, C, 0, MET, 4); }
  g.geo(new THREE.CylinderGeometry(R * .14, R * .14, w * 1.0, 10), m, C, 0, MET); return g;
}

let gm; /** car glass: what's inside through it, the street across it */
export const carGlass = () => gm ||= new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, uniforms: { uHor: U.uHor, uZen: U.uZen, uNight: U.uNight, uPan: U.uPan },
  vertexShader: 'varying vec3 vW,vN;void main(){vec4 w=vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;n=mat3(instanceMatrix)*n;\n#endif\nw=modelMatrix*w;vW=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `uniform vec3 uHor,uZen;uniform float uNight;varying vec3 vW,vN;${PANO}void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);float d=dot(n,v);if(d<0.){n=-n;d=-d;}float F=.07+.85*pow(1.-d,3.6);vec3 r=reflect(-v,n);vec3 s=mix(uHor,uZen,smoothstep(0.,.7,r.y))+pano(r,vW,1.)*uNight;float a=.26+.6*F;gl_FragColor=vec4(s*F/a,a);}`,
});
/** a pane between four corners, bulging by b. Goes into its own builder */
export function pane(g, A, B, C, D, b = .02, n = 4) { const L = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), u = new THREE.Vector3(...B).sub(new THREE.Vector3(...A)), w = new THREE.Vector3(...D).sub(new THREE.Vector3(...A)), N = u.cross(w).normalize(), R = []; for (let i = 0; i <= n; i++) { const a = L(A, B, i / n), d = L(D, C, i / n), r = []; for (let j = 0; j <= 2; j++) { const p = L(a, d, j / 2), k = b * Math.sin(i / n * Math.PI); r.push([p[0] + N.x * k, p[1] + N.y * k, p[2] + N.z * k]); } R.push(r); } const m = A.map((v, i) => (v + C[i]) / 2); return skin(g, R, [1, 1, 1], 0, [0, 0], [m[0] - N.x, m[1] - N.y, m[2] - N.z]); }

const thin = new Map(); /** the same thing with far fewer triangles, for further off and for its shadow: points in one cell of the grid become one */
export function coarse(geo, cell = .09) {
  const key = geo.uuid + cell; if (thin.has(key)) return thin.get(key); const p = geo.attributes.position.array, n = p.length / 3, at = new Map(), of = new Int32Array(n), sum = []; for (let i = 0; i < n; i++) { const k = Math.round(p[i * 3] / cell) + ',' + Math.round(p[i * 3 + 1] / cell) + ',' + Math.round(p[i * 3 + 2] / cell); let c = at.get(k); if (c === undefined) { at.set(k, c = sum.length); sum.push([0, 0, 0, 0]); } of[i] = c; const s = sum[c]; s[0] += p[i * 3]; s[1] += p[i * 3 + 1]; s[2] += p[i * 3 + 2]; s[3]++; }
  const I = geo.index.array, J = [], seen = new Set(), use = new Map(), src = [], N = geo.attributes.normal.array; for (let i = 0; i < I.length; i += 3) { const a = of[I[i]], b = of[I[i + 1]], c = of[I[i + 2]]; if (a === b || b === c || a === c) continue; const q = [I[i], I[i + 1], I[i + 2]], s = q.reduce((v, j) => v + Math.round(N[j * 3]) + 3 * Math.round(N[j * 3 + 1]) + 9 * Math.round(N[j * 3 + 2]), 0), k = [a, b, c].sort((x, y) => x - y).join() + ',' + Math.sign(s); if (seen.has(k)) continue; seen.add(k); for (const j of q) { let u = use.get(j); if (u === undefined) { use.set(j, u = src.length); src.push(j); } J.push(u); } }
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) { const A = geo.attributes[k]; if (A.isInstancedBufferAttribute) continue; const w = A.itemSize, o = new A.array.constructor(src.length * w); for (let i = 0; i < src.length; i++) for (let j = 0; j < w; j++) o[i * w + j] = k === 'position' ? sum[of[src[i]]][j] / sum[of[src[i]]][3] : A.array[src[i] * w + j]; g.setAttribute(k, new THREE.BufferAttribute(o, w, A.normalized)); } g.setIndex(J); thin.set(key, g); return g;
}

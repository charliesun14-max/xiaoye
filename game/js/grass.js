// Grass you can see the blades of. The ground itself is a flat picture of a lawn; this stands real blades on it for about twenty meters round you.
// Where they may grow is read off the ground once: every half meter whose topmost surface is grass, and whose neighbors are too, so nothing comes up through a path.
import { THREE, rng } from './core.js';
import { U, material } from './render.js';
import { solids, HILL } from './plan.js';

const C = .5, N = 32, T = C * N, key = (a, b) => (a + 2048) * 4096 + b + 2048, MAX = 5200, R = 20;

/** one tuft: a few narrow blades, each bent a little its own way */
function tuft() {
  const r = rng(12), p = [], u = [], c = [], x = [], nn = [], ix = []; for (let b = 0; b < 11; b++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * .27, h = .09 + r() * .13, w = .013 + r() * .009, lean = .03 + r() * .08, l = a + (r() - .5) * 2, X = Math.cos(a) * d, Z = Math.sin(a) * d, sx = -Math.sin(l), sz = Math.cos(l), t = .8 + r() * .4, v = p.length / 3;
    for (const [k, q, e] of [[0, 1, .7], [.5, .85, 1.5], [1, 0, 2.5]]) for (const s of q ? [-1, 1] : [0]) { const o = lean * k * k; p.push(X + Math.cos(l) * o + sx * w * q * s, h * k, Z + Math.sin(l) * o + sz * w * q * s); nn.push(0, 1, 0); u.push(0, 0); c.push(t * e, t * e, t * e, 0); x.push(1, 0); }
    ix.push(v, v + 1, v + 3, v, v + 3, v + 2, v + 2, v + 3, v + 4);
  }
  const g = new THREE.BufferGeometry(), F = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); F('position', p, 3); F('normal', nn, 3); F('uv', u, 2); F('aCol', c, 4); F('aX', x, 2); g.setIndex(ix); return g;
}
export class Grass {
  constructor(scene, meshes) {
    this.t = new Map(); this.pal = []; const pk = new Map();
    for (const pass of [1, 0]) for (const m of meshes) { // the lawns first, then whatever lies on top of them
      if (!m) continue; const g = m.geometry, P = g.attributes.position.array, K = g.attributes.aX.array, Q = g.attributes.aCol.array, I = g.index.array;
      for (let i = 0; i < I.length; i += 3) {
        const a = I[i], b = I[i + 1], c = I[i + 2], on = Math.abs(K[a * 2] - 4) < .3; if (on !== !!pass) continue;
        const ax = P[a * 3], az = P[a * 3 + 2], bx = P[b * 3], bz = P[b * 3 + 2], cx = P[c * 3], cz = P[c * 3 + 2], D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-5) continue;
        const ay = P[a * 3 + 1], by = P[b * 3 + 1], cy = P[c * 3 + 1], x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz); let col = 0;
        if (on) { const k = Q[a * 4] * 255 >> 3 << 16 | Q[a * 4 + 1] * 255 >> 3 << 8 | Q[a * 4 + 2] * 255 >> 3; col = pk.get(k); if (!col) { this.pal.push([Q[a * 4], Q[a * 4 + 1], Q[a * 4 + 2]]); col = Math.min(255, this.pal.length); pk.set(k, col); } }
        for (let tx = Math.floor(x0 / T); tx <= Math.floor(x1 / T); tx++) for (let tz = Math.floor(z0 / T); tz <= Math.floor(z1 / T); tz++) {
          const k = key(tx, tz); let q = this.t.get(k); if (!q) { if (!on) continue; q = { x: tx * T, z: tz * T, h: new Float32Array(N * N).fill(-1e6), k: new Uint8Array(N * N) }; this.t.set(k, q); }
          const i0 = Math.max(0, Math.ceil((x0 - q.x) / C - .5)), i1 = Math.min(N - 1, Math.floor((x1 - q.x) / C - .5)), j0 = Math.max(0, Math.ceil((z0 - q.z) / C - .5)), j1 = Math.min(N - 1, Math.floor((z1 - q.z) / C - .5));
          for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = q.x + (i + .5) * C, z = q.z + (j + .5) * C, u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D; if (u < -.001 || v < -.001 || u + v > 1.001) continue; const y = u * ay + v * by + (1 - u - v) * cy, n = j * N + i; if (y > q.h[n]) { q.h[n] = y; q.k[n] = col; } }
        }
      }
    }
    const m = material({ COLONLY: 1, side: THREE.DoubleSide }); m.defines.GRASS = 1; this.m = new THREE.InstancedMesh(tuft(), m, MAX); this.m.setColorAt(0, new THREE.Color()); this.m.frustumCulled = false; this.m.layers.set(1); this.m.name = 'grass'; this.m.count = 0; this.m.visible = false; scene.add(this.m); this.x = 1e9; this.z = 0; this.most = 1;
  }
  /** what grows in one square of the plan, worked out the first time you come near it */
  tile(q) {
    if (q.l) return q.l; const l = [], r = rng(Math.abs(q.x * 31 + q.z * 17 | 0) + 5), at = (i, j) => { if (i >= 0 && j >= 0 && i < N && j < N) return q.k[j * N + i]; const n = this.t.get(key(Math.round(q.x / T) + (i < 0 ? -1 : i >= N ? 1 : 0), Math.round(q.z / T) + (j < 0 ? -1 : j >= N ? 1 : 0))); return n ? n.k[(j + N) % N * N + (i + N) % N] : 0; }, S = solids.filter(s => s.x1 > q.x && s.x0 < q.x + T && s.z1 > q.z && s.z0 < q.z + T);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = r(), b = r(), c = r(), d = r(), k = q.k[j * N + i]; if (!k || !at(i - 1, j) || !at(i + 1, j) || !at(i, j - 1) || !at(i, j + 1)) continue; const x = q.x + (i + a) * C, z = q.z + (j + b) * C; if (HILL && Math.hypot(x - HILL.x, z - HILL.z) < 13.5 || S.some(s => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1)) continue; const h = (p, o) => { const v = q.h[Math.min(N - 1, Math.max(0, o)) * N + Math.min(N - 1, Math.max(0, p))]; return v < -1e5 ? q.h[j * N + i] : v; }, gx = (h(i + 1, j) - h(i - 1, j)) / C / (i > 0 && i < N - 1 ? 2 : 1), gz = (h(i, j + 1) - h(i, j - 1)) / C / (j > 0 && j < N - 1 ? 2 : 1); l.push(x, q.h[j * N + i] + gx * (a - .5) * C + gz * (b - .5) * C - .012, z, c * 6.28, .7 + d * .75, k); }
    q.h = null; return q.l = l;
  }
  fill(x, z) {
    this.x = x; this.z = z; const M = this.m, A = M.instanceMatrix.array, B = M.instanceColor.array, max = MAX * this.most | 0; let n = 0; const near = []; for (let a = Math.floor((x - R) / T); a <= Math.floor((x + R) / T); a++) for (let b = Math.floor((z - R) / T); b <= Math.floor((z + R) / T); b++) { const q = this.t.get(key(a, b)); if (q) near.push(this.tile(q)); }
    for (const l of near) for (let i = 0; i < l.length && n < max; i += 6) { const dx = l[i] - x, dz = l[i + 2] - z; if (dx * dx + dz * dz > R * R) continue; const s = l[i + 4], c = Math.cos(l[i + 3]) * s, e = Math.sin(l[i + 3]) * s, o = n * 16; A[o] = c; A[o + 1] = 0; A[o + 2] = -e; A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = s; A[o + 6] = 0; A[o + 7] = 0; A[o + 8] = e; A[o + 9] = 0; A[o + 10] = c; A[o + 11] = 0; A[o + 12] = l[i]; A[o + 13] = l[i + 1]; A[o + 14] = l[i + 2]; A[o + 15] = 1; const p = this.pal[l[i + 5] - 1], t = .85 + (s - .7) * .5; B[n * 3] = p[0] * t * (s > 1.25 ? 1.35 : 1.05); B[n * 3 + 1] = p[1] * t * 1.1; B[n * 3 + 2] = p[2] * t * .8; n++; }
    M.count = n; M.visible = n > 0; M.instanceMatrix.needsUpdate = M.instanceColor.needsUpdate = true;
  }
  /** cam: where the picture is taken from. me: whoever is walking or driving through it, and how wide they are */
  step(cam, dir, me, w, on) { U.uMe.value.set(me.x, me.y || 0, me.z, w); if (!on) { this.m.visible = false; this.x = 1e9; return; } const x = cam.x + dir.x * 9, z = cam.z + dir.z * 9; if (Math.hypot(x - this.x, z - this.z) > 3) this.fill(x, z); }
}

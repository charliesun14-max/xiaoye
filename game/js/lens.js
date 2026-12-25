// What gets in the camera's way that isn't a wall: parasols, awnings, crates on a roof. The bigger triangles over waist height are sorted into 8 m squares, a few thousand a frame, and the camera tests only the ones round about.
import { UP, under } from './brolly.js';
const CS = 8, key = (i, j) => i * 8192 + j;
/** the city is in a few big pieces. Anything smaller might walk off */
const wide = m => { const g = m.geometry; if (!g?.attributes.position) return false; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, w = b.max.x - b.min.x, d = b.max.z - b.min.z; return Math.max(w, d) > 100 && Math.max(w, d) < 1500; };
export class Lens {
  constructor(c) { this.scene = c.scene; this.ground = c.ground; this.todo = []; this.city = null; }
  /** sort a list of meshes, bit by bit. base: the height they stand on, or a function of x and z */
  sort(meshes, base) { const o = { cells: new Map(), done: false }; this.todo.push(this.work(o, meshes, base)); return o; }
  *work(o, meshes, base) {
    const P = new Float32Array(9); let n = 0;
    for (const m of meshes) {
      const g = m.geometry, p = g?.attributes.position; if (!p || p.isInterleavedBufferAttribute) continue; const A = p.array, st = p.itemSize, I = g.index?.array, N = I ? I.length : p.count, e = m.matrixWorld.elements;
      for (let i = 0; i + 2 < N; i += 3) {
        if (++n % 3000 === 0) yield; for (let k = 0; k < 3; k++) { const q = (I ? I[i + k] : i + k) * st, x = A[q], y = A[q + 1], z = A[q + 2]; P[k * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[k * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[k * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
        const hi = Math.max(P[1], P[4], P[7]), lo = Math.min(P[1], P[4], P[7]); if (hi < 1.2) continue; const x0 = Math.min(P[0], P[3], P[6]), x1 = Math.max(P[0], P[3], P[6]), z0 = Math.min(P[2], P[5], P[8]), z1 = Math.max(P[2], P[5], P[8]); if (x1 - x0 > 26 || z1 - z0 > 26) continue; const b = typeof base === 'number' ? base : base(P[0], P[2]); if (hi < b + 1.25 || lo > b + 6) continue;
        const ax = P[3] - P[0], ay = P[4] - P[1], az = P[5] - P[2], bx = P[6] - P[0], by = P[7] - P[1], bz = P[8] - P[2], ar = Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx), l = Math.max(Math.hypot(ax, ay, az), Math.hypot(bx, by, bz), Math.hypot(ax - bx, ay - by, az - bz)); if (ar < .05 || ar / l < .16) continue; // wires, poles and small things don't matter
        for (let a = Math.floor(x0 / CS); a <= Math.floor(x1 / CS); a++) for (let c = Math.floor(z0 / CS); c <= Math.floor(z1 / CS); c++) { const k = key(a + 4096, c + 4096); let q = o.cells.get(k); if (!q) o.cells.set(k, q = []); q.push(P[0], P[1], P[2], ax, ay, az, bx, by, bz); }
      }
    }
    for (const [k, q] of o.cells) o.cells.set(k, new Float32Array(q)); o.done = true;
  }
  step() { for (let i = 0; i < 1 && this.todo.length; i++) if (this.todo[0].next().done) this.todo.shift(); }
  /** the city itself, and the open rooms: carts, the mall, the roof */
  sets(rooms, x, z) {
    this.city ||= this.sort(this.scene.children.filter(m => m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && m.visible && m.material && !m.material.transparent && wide(m)), this.ground); const l = [this.city];
    for (const R of rooms) { const B = R.built; if (!B || !(R.street || R.open) || !(R.open && !R.street) && Math.abs(R.cx - x) + Math.abs(R.cz - z) > 22) continue; if (!B.lens) { const m = []; B.g.updateMatrixWorld(true); B.g.children.forEach(q => { if (q.isMesh && !q.isInstancedMesh && !q.material.transparent) m.push(q); }); B.lens = this.sort(m, R.fy); } l.push(B.lens); } return l;
  }
  /** how far you can see from o along d, up to max */
  ray(sets, ox, oy, oz, dx, dy, dz, max) {
    if (UP.length) max = under(ox, oy, oz, dx, dy, dz, max); let t = max; const i0 = Math.floor(Math.min(ox, ox + dx * max) / CS), i1 = Math.floor(Math.max(ox, ox + dx * max) / CS), j0 = Math.floor(Math.min(oz, oz + dz * max) / CS), j1 = Math.floor(Math.max(oz, oz + dz * max) / CS);
    for (const s of sets) for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const q = s.cells.get(key(i + 4096, j + 4096)); if (!q) continue; for (let n = 0; n < q.length; n += 9) {
      const ax = q[n + 3], ay = q[n + 4], az = q[n + 5], bx = q[n + 6], by = q[n + 7], bz = q[n + 8], px = dy * bz - dz * by, py = dz * bx - dx * bz, pz = dx * by - dy * bx, D = ax * px + ay * py + az * pz; if (D > -1e-7 && D < 1e-7) continue; const sx = ox - q[n], sy = oy - q[n + 1], sz = oz - q[n + 2], u = (sx * px + sy * py + sz * pz) / D; if (u < 0 || u > 1) continue;
      const cx = sy * az - sz * ay, cy = sz * ax - sx * az, cz = sx * ay - sy * ax, v = (dx * cx + dy * cy + dz * cz) / D; if (v < 0 || u + v > 1) continue; const h = (bx * cx + by * cy + bz * cz) / D; if (h > .3 && h < t) t = h; } } return t;
  }
}

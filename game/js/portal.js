// Indoors, all there is to see of the city is what's behind a window or a door. This leaves out everything else before it's drawn.
// holes() finds out where the walls of a room are open, once, when it's built. look() works out before every picture which room the camera's in and what its windows let you see.
// The renderer asks a Frustum about every mesh, so the question is widened there. Meshes with frustumCulled off are never asked about.
import { THREE } from './core.js';
const V = new THREE.Vector3(), C = new THREE.Vector3(), S = new THREE.Sphere(), old = THREE.Frustum.prototype.intersectsObject, CELL = .25, NEAR = .22, SX = [0, -.34, .34, -.34, .34], SY = [0, -.34, -.34, .34, .34]; // each square of a wall is asked about in five places

/** where the box of a room isn't covered by its own walls: a rectangle for each side with anything open, in the room's own space. w along the front, D deep, H high */
export function holes(g, w, D, H) {
  // the six sides: which way they face, where they are, and the two directions along them
  const F = [[0, 0, 2, 1, D, H], [0, w, 2, 1, D, H], [2, 0, 0, 1, w, H], [2, -D, 0, 1, w, H], [1, 0, 0, 2, w, D], [1, H, 0, 2, w, D]].map(([ax, at, u, v, lu, lv]) => { const nu = Math.max(1, Math.ceil(lu / CELL)), nv = Math.max(1, Math.ceil(lv / CELL)); return { ax, at, u, v, lu, lv, nu, nv, c: new Uint8Array(nu * nv) }; });
  g.traverse(m => {
    if (!m.isMesh || m.material.transparent || m.isInstancedMesh) return; const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count, A = [0, 0, 0], B = [0, 0, 0], E = [0, 0, 0], get = (o, i) => { const j = I ? I.getX(i) : i; o[0] = P.getX(j); o[1] = P.getY(j); o[2] = P.getZ(j); };
    for (let i = 0; i < n; i += 3) {
      get(A, i); get(B, i + 1); get(E, i + 2);
      for (const f of F) {
        const a = f.ax; if (Math.abs(A[a] - f.at) > NEAR || Math.abs(B[a] - f.at) > NEAR || Math.abs(E[a] - f.at) > NEAR) continue; const s = f.v === 2 ? -1 : 1, t = f.u === 2 ? -1 : 1, x0 = A[f.u] * t, y0 = A[f.v] * s, x1 = B[f.u] * t, y1 = B[f.v] * s, x2 = E[f.u] * t, y2 = E[f.v] * s, d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(d) < 1e-5) continue;
        const du = f.lu / f.nu, dv = f.lv / f.nv, i0 = Math.max(0, Math.floor(Math.min(x0, x1, x2) / du - .9)), i1 = Math.min(f.nu - 1, Math.ceil(Math.max(x0, x1, x2) / du - .1)), j0 = Math.max(0, Math.floor(Math.min(y0, y1, y2) / dv - .9)), j1 = Math.min(f.nv - 1, Math.ceil(Math.max(y0, y1, y2) / dv - .1));
        for (let q = j0; q <= j1; q++) for (let p = i0; p <= i1; p++) { const k = q * f.nu + p; if (f.c[k] === 31) continue; for (let e = 0; e < 5; e++) { if (f.c[k] >> e & 1) continue; const x = (p + .5 + SX[e]) * du, y = (q + .5 + SY[e]) * dv, u = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / d, v = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / d; if (u >= -.01 && v >= -.01 && u + v <= 1.01) f.c[k] |= 1 << e; } }
      }
    }
  });
  const out = []; for (const f of F) {
    let i0 = 1e9, i1 = -1, j0 = 1e9, j1 = -1; for (let q = 0; q < f.nv; q++) for (let p = 0; p < f.nu; p++) if (f.c[q * f.nu + p] !== 31) { if (p < i0) i0 = p; if (p > i1) i1 = p; if (q < j0) j0 = q; if (q > j1) j1 = q; } if (i1 < 0) continue; const du = f.lu / f.nu, dv = f.lv / f.nv, U = [i0 * du - .3, (i1 + 1) * du + .3], W = [j0 * dv - .3, (j1 + 1) * dv + .3];
    out.push([[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => { const p = [0, 0, 0]; p[f.ax] = f.at; p[f.u] = U[a] * (f.u === 2 ? -1 : 1); p[f.v] = W[b] * (f.v === 2 ? -1 : 1); return p; }));
  } return out;
}
/** a hole in the world, from four corners going round it. c: somewhere inside the room */
export function hole(q, c) { const p = q.map(a => new THREE.Vector3(...a)), mid = p.reduce((s, a) => s.add(a), new THREE.Vector3()).multiplyScalar(.25), n = V.subVectors(p[1], p[0]).clone().cross(V.subVectors(p[2], p[0])).normalize(); if (n.dot(V.set(...c).sub(mid)) > 0) n.negate(); return { p, mid, n, N: [0, 1, 2, 3].map(() => new THREE.Vector3()) }; }

/** node: a room, and the way your eye gets there: h the last hole it went through, b the hole on the other side of the same wall, up the room before. by: the rooms with a door onto it */
let N0 = null, flip = 0; const NODES = [], OUT = [], DEEP = 3;
const box = (r, v, e = 0) => v.x > r.rect[0] - e && v.x < r.rect[2] + e && v.z > r.rect[1] - e && v.z < r.rect[3] + e && v.y > r.fy - e && v.y < r.fy + r.H + e;
/** the four sides of what's to be seen through a hole from where the camera is */
function sides(h, t) { if (h.t === t) return; h.t = t; h.far = V.subVectors(C, h.mid).dot(h.n); h.all = Math.abs(h.far) < .35; if (h.all) return; for (let i = 0; i < 4; i++) { const n = h.N[i].subVectors(h.p[i], C).cross(V.subVectors(h.p[(i + 1) % 4], C)).normalize(); if (n.dot(V.subVectors(h.mid, C)) < 0) n.negate(); } }
/** is any of hole q in what's to be seen through hole h */
const through = (h, q) => { if (h.all) return true; for (const n of h.N) { let k = 0; for (const p of q.p) if (n.dot(V.subVectors(p, C)) > -.05) { k = 1; break; } if (!k) return false; } return true; };
let clock = 0;
/** the rooms on the other side of a wall with holes in it, and how much of that wall they take up */
function beside(h, node, live) {
  const ax = Math.abs(h.n.x) > .5 ? 'z' : 'x', bx = ax === 'x' ? 'z' : 'x', sg = h.n[bx], a0 = Math.min(h.p[0][ax], h.p[1][ax], h.p[2][ax]) + .3, a1 = Math.max(h.p[0][ax], h.p[1][ax], h.p[2][ax]) - .3, y0 = Math.min(h.p[0].y, h.p[2].y) + .75, y1 = Math.max(h.p[0].y, h.p[2].y) - .75, at = h.mid[bx], L = []; let end = a0;
  for (const r of live) { if (!r.built?.view || r === node.R || r.look || r.fy > y0 || r.fy + r.H < y1) continue; const q = r.rect, lo = ax === 'x' ? q[0] : q[1], hi = ax === 'x' ? q[2] : q[3], near = ax === 'x' ? sg > 0 ? q[1] : q[3] : sg > 0 ? q[0] : q[2]; if (Math.min(hi, a1) - Math.max(lo, a0) < .1 || Math.abs(near - at) > .7) continue; L.push({ r, lo, hi, near, bx, sg }); }
  L.sort((p, q) => p.lo - q.lo); for (const l of L) { if (l.lo > end + .4) break; if (l.hi > end) end = l.hi; } L.gap = end < a1 - .4; return L; // a gap that no room fills: that's outside
}
function open(node, live, deep) {
  for (const h of node.R.built.view) {
    sides(h, clock); const flat = Math.abs(h.n.y) > .5, L = flat ? null : beside(h, node, live); if (L) for (const l of L) node.by.add(l.r.built.g); // the frame round a door and the sign over it are part of the room behind them, and stick out on this side
    if (h.far > (node.up ? 0 : .35) || h === node.b) continue; let ok = 1; for (let k = node; k.up && ok; k = k.up) if (!through(k.h, h) || k.b && !through(k.b, h)) ok = 0; if (!ok) continue;
    if (flat) { OUT.push({ h, up: node }); continue; } // up or down a level: whatever's there
    if (deep < DEEP) for (const { r, near, bx, sg } of L) { let seen = 0; for (let k = node; k; k = k.up) if (k.R === r) seen = 1; if (seen) continue; for (const b of r.built.view) { if (b.n[bx] * sg > -.5 || Math.abs(b.mid[bx] - near) > .3) continue; sides(b, clock); let ok = through(h, b); for (let k = node; k.up && ok; k = k.up) if (!through(k.h, b)) ok = false; if (!ok) continue; const m = { R: r, h, b, up: node, by: new Set() }; NODES.push(m); open(m, live, deep + 1); } }
    if (L.gap) OUT.push({ h, up: node });
  }
}
/** what the camera can see from the room it's in. live: the rooms that are being shown, cam: yours, mir: the one that draws what's in the puddles, no: you're in an elevator */
export function look(c, live, cam, mir, no) {
  N0 = null; if (no || c !== cam && c !== mir) return; C.setFromMatrixPosition(cam.matrixWorld); let bd = 1e9, R = null; for (const r of live) { if (!r.built?.view || !(r.look ? r.look(C) : box(r, C))) continue; const a = r.w * r.D; if (a < bd) { bd = a; R = r; } }
  if (!R) return; flip = c === mir ? 1 : 0; NODES.length = OUT.length = 0; clock++; N0 = { R, h: null, b: null, up: null, by: new Set() }; NODES.push(N0); open(N0, live, 0);
}
/** and when that's drawn, everything counts again */
export const done = () => { N0 = null; };
export const seen = { off: 0, get room() { return N0?.R; }, get n() { return [NODES.length, OUT.length]; }, NODES, OUT };
const pass = (h, c, r) => { if (h.all) return true; V.subVectors(c, C); return h.N[0].dot(V) >= -r && h.N[1].dot(V) >= -r && h.N[2].dot(V) >= -r && h.N[3].dot(V) >= -r; };
THREE.Frustum.prototype.intersectsObject = function (o) {
  if (!old.call(this, o)) return false; if (!N0 || seen.off) return true; const q = o.boundingSphere || o.geometry.boundingSphere; if (!q || o.material.depthTest === false) return true;
  S.copy(q).applyMatrix4(o.matrixWorld); const c = S.center, r = S.radius; if (flip) c.y = -c.y;
  else for (const k of NODES) { const g = k.R.built?.g; if (o.parent !== g && o.parent?.parent !== g && !k.by.has(o.parent) && (r > 4 + k.R.w + k.R.D || !box(k.R, c, .6))) continue; let ok = 1; for (let j = k; j.up && ok; j = j.up) if (!pass(j.h, c, r) || j.b && !pass(j.b, c, r)) ok = 0; if (ok) return true; }
  for (const l of OUT) { if (V.subVectors(c, l.h.mid).dot(l.h.n) < -r || !pass(l.h, c, r)) continue; let ok = 1; for (let j = l.up; j.up && ok; j = j.up) if (!pass(j.h, c, r) || j.b && !pass(j.b, c, r)) ok = 0; if (ok) return true; } return false;
};

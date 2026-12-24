// Bodywork that remembers: every hard knock pushes in the panels where it landed, scrapes the paint and puts out a lamp.
// Each car you can drive has its own copy of its shape (Machine.own), so this bends that copy and nothing else.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const MOST = .34;
/** keeps a copy of how it was */
const first = g => { const q = g.userData; if (!q.o) q.o = { p: g.attributes.position.array.slice(), n: g.attributes.normal.array.slice(), c: g.attributes.aCol.array.slice() }; return q.o; };
/** one shape, pushed in at (x, y, z) along (nx, nz), all in its own space */
function press(g, x, y, z, nx, nz, R, D) {
  const o = first(g), P = g.attributes.position, N = g.attributes.normal, C = g.attributes.aCol, p = P.array, n = N.array, c = C.array, cnt = P.count, hit = new Uint8Array(cnt); let any = 0;
  for (let i = 0; i < cnt; i++) {
    const a = i * 3, dx = o.p[a] - x, dy = (o.p[a + 1] - y) * .75, dz = o.p[a + 2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > R * R) continue; const k = 1 - Math.sqrt(d2) / R, r = hash(Math.round(o.p[a] * 40), Math.round(o.p[a + 1] * 40), Math.round(o.p[a + 2] * 40)), q = D * k * (2 - k) * (.5 + r * .8);
    p[a] += nx * q + (r - .5) * D * .3 * k; p[a + 1] += (r - .62) * D * .5 * k; p[a + 2] += nz * q + (hash(r, k, 1) - .5) * D * .3 * k;
    const ex = p[a] - o.p[a], ey = p[a + 1] - o.p[a + 1], ez = p[a + 2] - o.p[a + 2], l = Math.hypot(ex, ey, ez); if (l > MOST) { const f = MOST / l; p[a] = o.p[a] + ex * f; p[a + 1] = o.p[a + 1] + ey * f; p[a + 2] = o.p[a + 2] + ez * f; } hit[i] = 1; any = 1;
    const b = i * 4; if (c[b + 3] > 1 && k > .25) { c[b] *= .12; c[b + 1] *= .12; c[b + 2] *= .13; c[b + 3] = 0; } else if (c[b + 3] < .5) { const s = k * (r > .45 ? .75 : .3); for (let j = 0; j < 3; j++) c[b + j] += (.13 * (.6 + r * .6) - c[b + j]) * s; }
  }
  if (!any) return 0; const I = g.index?.array, T = I ? I.length : cnt; const at = I ? j => I[j] : j => j, s = new Float32Array(cnt * 3);
  for (let t = 0; t < T; t += 3) { const a = at(t), b = at(t + 1), e = at(t + 2); if (!(hit[a] || hit[b] || hit[e])) continue; const A = a * 3, B = b * 3, E = e * 3, ux = p[B] - p[A], uy = p[B + 1] - p[A + 1], uz = p[B + 2] - p[A + 2], vx = p[E] - p[A], vy = p[E + 1] - p[A + 1], vz = p[E + 2] - p[A + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; for (const v of [A, B, E]) { s[v] += X; s[v + 1] += Y; s[v + 2] += Z; } }
  for (let i = 0; i < cnt; i++) if (hit[i]) { const a = i * 3; let X = s[a], Y = s[a + 1], Z = s[a + 2]; const l = Math.hypot(X, Y, Z); if (l < 1e-9) continue; const f = (X * o.n[a] + Y * o.n[a + 1] + Z * o.n[a + 2] < 0 ? -1 : 1) / l; n[a] = X * f; n[a + 1] = Y * f; n[a + 2] = Z * f; }
  P.needsUpdate = N.needsUpdate = C.needsUpdate = true; return 1;
}
/** V has hit something. wx wz: which way it was pushed, in the world. into: how fast it went in, m/s */
export function dent(V, wx, wz, into) {
  if (!V?.own?.length || V.q.med === 'air' || into < 3.2) return; const s = Math.sin(V.h), c = Math.cos(V.h), nx = wx * c - wz * s, nz = wx * s + wz * c, q = V.q, x = clamp(-nx * 1.5, -1, 1) * q.w / 2, z = clamp(-nz * 1.5, -1, 1) * q.l / 2, D = clamp(.012 + (into - 3) * .0125, .015, .2), R = clamp(.4 + into * .035, .45, 1.15), y = q.med === 'water' ? .5 : Math.min(1.1, q.R + .3), e = (Math.random() - .5) * .5;
  const px = Math.abs(nx) > .7 ? x : clamp(x + e * q.w, -q.w / 2, q.w / 2), pz = Math.abs(nx) > .7 ? clamp(z + e * q.l * .8, -q.l / 2, q.l / 2) : z; press(V.own[0], px, y, pz, nx, nz, R, D); if (V.door && V.own[1]) { const d = V.door.position; press(V.own[1], px - d.x, y - d.y, pz - d.z, nx, nz, R, D); }
  V.bent = (V.bent || 0) + D * R; if (V.pane && V.pane.visible && (into > 13 || V.bent > .62)) { V.pane.visible = false; return 'glass'; }
}
/** as good as new */
export function mend(V) { for (const g of V.own || []) { const o = g.userData.o; if (!o) continue; for (const [k, a] of [['position', o.p], ['normal', o.n], ['aCol', o.c]]) { g.attributes[k].array.set(a); g.attributes[k].needsUpdate = true; } g.userData.o = null; } V.bent = 0; if (V.pane) V.pane.visible = true; V.hp = V.q.hp; V.dead = 0; }

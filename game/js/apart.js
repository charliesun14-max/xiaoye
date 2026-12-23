// Two surfaces must never share a plane, or they flicker. Rooms are furnished by many hands, so this looks through a finished one
// and wherever two flat faces lie in the same place, facing the same way, brings the one drawn later forward by a hair.
const HAIR = .0016, SAME = 1e-4, NEAR = .0009;

/** the whole of a room at once. Gives the number of faces moved */
export function apart(k) { const g = parting(k); let r; do r = g.next(); while (!r.done); return r.value; }
/** the same, a few thousand triangles at a time */
export function* parting(k) {
  const { p, cl, u, x, i: id, ni } = k, skip = k.skip || [], L = new Map(); let s = 0, moved = 0, rest = 21000;
  const N = [0, 0, 0, 0], way = t => { const a = id[t] * 3, b = id[t + 1] * 3, c = id[t + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z); if (l < 2e-5) return false; N[0] = x / l; N[1] = y / l; N[2] = z / l; N[3] = l; return true; };
  const near = (F, d) => { const q = Math.round(d / .002), o = []; for (let j = -1; j <= 1; j++) { const l = F.get(q + j); if (l) o.push(l); } return o; };
  const shift = (f, d) => { const by = d - f.d; f.F.get(f.q)?.splice(f.F.get(f.q).indexOf(f), 1); for (const v of f.v) { p[v * 3] += f.nx * by; p[v * 3 + 1] += f.ny * by; p[v * 3 + 2] += f.nz * by; } f.d = d; moved++; put(f); };
  const put = f => { f.q = Math.round(f.d / .002); const l = f.F.get(f.q); l ? l.push(f) : f.F.set(f.q, [f]); };
  for (let t = 0; t < ni;) {
    if (t > rest) { rest = t + 21000; yield; }
    // a face: triangles one after another that hold on to the same corners and look the same way
    if (!way(t)) { t += 3; continue; } const a = id[t], nx = N[0], ny = N[1], nz = N[2], size = N[3], V = [a, id[t + 1], id[t + 2]]; t += 3;
    while (t < ni && V.length < 40) { const q = id[t], r = id[t + 1], w = id[t + 2]; if (!(V.includes(q) || V.includes(r) || V.includes(w)) || !way(t) || N[0] * nx + N[1] * ny + N[2] * nz < .9999) break; for (const j of [q, r, w]) if (!V.includes(j)) V.push(j); t += 3; }
    if (V.length < 5 && size < 4e-4) continue; // one small facet of something round
    while (s < skip.length && a >= skip[s][1]) s++; if (s < skip.length && a >= skip[s][0]) continue; // people
    if (ny < -.7 && p[a * 3 + 1] < .3) continue; // the underside of things on the floor
    let flat = true; const d = p[a * 3] * nx + p[a * 3 + 1] * ny + p[a * 3 + 2] * nz; for (let j = 1; j < V.length && flat; j++) { const o = V[j] * 3; flat = Math.abs(p[o] * nx + p[o + 1] * ny + p[o + 2] * nz - d) < 3e-4; } if (!flat) continue;
    const up = Math.abs(ny) > .7, tx = up ? 1 : nz, tz = up ? 0 : -nx, bx = up ? 0 : -ny * nx, by = up ? 0 : 1, bz = up ? 1 : -ny * nz; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const v of V) { const X = p[v * 3], Y = p[v * 3 + 1], Z = p[v * 3 + 2], g = X * tx + Z * tz, h = X * bx + Y * by + Z * bz; if (g < x0) x0 = g; if (g > x1) x1 = g; if (h < y0) y0 = h; if (h > y1) y1 = h; }
    if ((x1 - x0) * (y1 - y0) < 3e-4) continue; x0 += .002; x1 -= .002; y0 += .002; y1 -= .002;
    const key = Math.round(nx * 200) + 1e3 * Math.round(ny * 200) + 1e6 * Math.round(nz * 200), F = L.get(key) || L.set(key, new Map()).get(key), f = { F, d, nx, ny, nz, v: V, x0, x1, y0, y1, c: a, q: 0 };
    const look = e => { const A = a * 4, B = e.c * 4; if (Math.abs(cl[A] - cl[B]) + Math.abs(cl[A + 1] - cl[B + 1]) + Math.abs(cl[A + 2] - cl[B + 2]) + Math.abs(cl[A + 3] - cl[B + 3]) > .01) return true; const g = a * 2, h = e.c * 2; return x[g] !== x[h] || u[g] !== u[h] || u[g + 1] !== u[h + 1]; };
    for (let j = 0; j < 8; j++) { let hit = null; for (const l of near(F, f.d)) { for (const e of l) if (e !== f && Math.abs(e.d - f.d) < NEAR && e.x0 < x1 && x0 < e.x1 && e.y0 < y1 && y0 < e.y1 && look(e)) { hit = e; break; } if (hit) break; }
      if (!hit) break; if (f.d < hit.d - SAME) { if (j > 5) break; shift(hit, f.d + HAIR); } else { if (!f.F.get(f.q)?.includes(f)) put(f); shift(f, hit.d + HAIR); } }
    if (!f.F.get(f.q)?.includes(f)) put(f);
  }
  return moved;
}

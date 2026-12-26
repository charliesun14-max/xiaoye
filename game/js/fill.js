// Nobody leaves half a room empty in this city. After a room is laid out, look for open floor and use it.
import { rng, col } from './core.js';
import { SHINY, WOOD } from './kit.js';
import { holo } from './neon.js';
const PI = Math.PI, NOT = new Set('mall sky hallway stair station platform door temple dance yoga bowling pool shrimpery moto cinema hospital arcade claw planet aquarium flat granny student boxing clinic safe darkroom server counting dorm watchroom cues'.split(' '));
const seat = (k, x, z, yaw, r) => { k.stool(x, z, '#3a4258', .46); if (r() < .78) k.folk(x, z, yaw, r.pick(['eat', 'type', 'sit']), { free: 1, seat: .46 }); };
// each piece: half width, half depth, what it is
const SET = [
  [1.15, .5, (k, r) => { k.round(0, 0, .42, '#2a3040', .74); seat(k, .74, 0, -PI / 2, r); seat(k, -.74, 0, PI / 2, r); }, 5],
  [.95, 1.25, (k, r) => { k.table(0, 0, 1.5, .75, '#2a3040', '#8f979a', .74); for (const s of [-1, 1]) for (const x of [-.4, .4]) seat(k, x, s * .72, s > 0 ? PI : 0, r); }, 4],
  [1.1, 1.15, (k, r) => { k.sofa(0, -.75, 1.9, 0, r.pick(['#3a4a7a', '#6a2a5a', '#2a5a5a'])); k.table(0, .3, .9, .45, '#2a3040', '#8f979a', .38); for (const x of [-.45, .45]) if (r() < .75) k.folk(x, -.7, 0, r.pick(['sit', 'type']), { free: 1, seat: .46 }); }, 4],
  [.55, .55, (k, r) => { k.c(0, 0, 0, .46, .5, '#171c2a', 0, 22, .5, SHINY); k.c(0, .06, 0, .505, .025, k.P.b, 3, 22); k.c(0, .5, 0, .44, .02, k.P.a, 3, 22); holo(k, 0, 1.25, 0, k.P, .8); k.sol(0, 0, .46, .46, 1.6); }, 3],
  [.45, .45, k => k.plant(0, 0, 1.35, '#1c2030'), 3],
  [.5, .4, (k, r) => { k.b(0, 0, 0, .62, 1.75, .16, '#141826', 0, SHINY); for (const s of [-1, 1]) { k.b(s * .325, .05, 0, .02, 1.66, .17, k.P.a, 3); } for (const q of [0, PI]) k.at(0, 0, 0, q, () => { k.pic(r.pick(['film1', 'film2', 'film3', 'sea']), 0, .5, .085, .95, 1.1, .54); }); k.sol(0, 0, .32, .1, 1.7); }, 2],
  [.8, .5, (k, r) => { k.folk(-.36, 0, PI / 2, 'stand', { free: 1 }); k.folk(.36, 0, -PI / 2, r() < .5 ? 'stand' : 'phone', { free: 1 }); }, 5],
];
export function fill(k) {
  const { R, w, D } = k; if (R.cells || k.plain || NOT.has(R.key) || w < 4 || D < 4 || w * D < 26 || R.street || (R.open && R.key !== 'roof' && R.key !== 'deck')) return;
  const r = rng((R.seed | 0) + 991), G = .95, roof = R.key === 'roof', B = k.boxes.filter(b => b.y < 1.6).concat(roof ? (R.extra || []).map(b => ({ x: (b.x0 + b.x1) / 2 - R.x, z: (b.z0 + b.z1) / 2 - R.z, hx: (b.x1 - b.x0) / 2, hz: (b.z1 - b.z0) / 2, y: 0 })) : []);
  const pts = [...k.acts.map(a => [a.x, a.z, 1.0]), ...k.doors.filter(d => d.hw).map(d => [d.x, d.z, 1.7]), ...k.people.map(p => [p.x, p.z, .55]), ...(k.keep ? [[k.keep.x, k.keep.z, .8]] : [])];
  const ok = (x, z, hx, hz) => x - hx > .85 && x + hx < w - .85 && z + hz < -1.35 && z - hz > -D + .85 && !B.some(b => Math.abs(b.x - x) < b.hx + hx + G && Math.abs(b.z - z) < b.hz + hz + G) && !pts.some(([a, b, m]) => Math.abs(a - x) < hx + m && Math.abs(b - z) < hz + m);
  let left = Math.min(roof || R.key === 'deck' ? 16 : 10, Math.round(w * D / 14)); const spots = []; for (let x = 1.3; x < w - 1.2; x += .45) for (let z = -1.8; z > -D + 1.2; z -= .45) spots.push([x, z]); for (let i = spots.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [spots[i], spots[j]] = [spots[j], spots[i]]; }
  const bag = SET.flatMap(s => Array(s[3]).fill(s)); let used = new Set(), n0 = 0;
  for (const [x, z] of [...spots, ...spots]) { if (!left) break; const s = n0++ < spots.length * .6 ? SET[r() * 3 | 0] : r.pick(bag); if (used.has(s) && r() < .3) continue; if (k.dull && s === SET[3]) continue; const [hx, hz, fn] = s; if (!ok(x, z, hx, hz)) continue; used.add(s); k.at(x, 0, z, r() < .5 ? 0 : PI, () => { fn(k, r); }); B.push({ x, z, hx, hz, y: 0 }); left--; }
}
/** rooms with two doors, and roofs full of tanks: make sure one way in leads to the other, letting go of whatever small thing is in the way */
export function clearWay(k) {
  if (k.R.cells) return; const { R, w, D } = k, roof = R.key === 'roof', ds = k.doors.filter(d => d.hw); if (!roof && ds.length < 2) return;
  const ex = roof ? (R.extra || []).map(b => ({ x: (b.x0 + b.x1) / 2 - R.x, z: (b.z0 + b.z1) / 2 - R.z, hx: (b.x1 - b.x0) / 2, hz: (b.z1 - b.z0) / 2, y: 0, h: b.h })) : [], st = .15, m = .29, nx = Math.max(1, Math.floor((w - 2 * m) / st) + 1), nz = Math.max(1, Math.floor((D - 2 * m) / st) + 1);
  const X = i => m + i * st, Z = j => -D + m + j * st, goals = [...ds.map(d => [d.x - Math.sin(d.yaw) * .5, d.z - Math.cos(d.yaw) * .5, .45]), ...k.acts.map(a => [a.x, a.z, a.r + (a.wide || 0) - .1])]; if (goals.length < 2) return;
  let last = null; const miss = skip => { const bl = new Uint8Array(nx * nz); for (const b of [...k.boxes, ...ex]) { if (b === skip || b.y > 1.5 || b.y + b.h < .13) continue; for (let j = 0; j < nz; j++) { const dz = Math.max(0, Math.abs(Z(j) - b.z) - b.hz); if (dz < .23) for (let i = 0; i < nx; i++) if (Math.hypot(Math.max(0, Math.abs(X(i) - b.x) - b.hx), dz) < .23) bl[j * nx + i] = 1; } }
    const seen = new Uint8Array(nx * nz), Q = [], [gx, gz, gr] = goals[0]; let best = -1, bd = roof ? 99 : gr; for (let c = 0; c < nx * nz; c++) if (!bl[c]) { const d = Math.hypot(X(c % nx) - gx, Z(c / nx | 0) - gz); if (d < bd) { bd = d; best = c; } } if (best < 0) return goals.length; seen[best] = 1; Q.push(best); while (Q.length) { const c = Q.pop(), i = c % nx, j = c / nx | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b, q = z * nx + x; if (x < 0 || z < 0 || x >= nx || z >= nz || bl[q] || seen[q]) continue; seen[q] = 1; Q.push(q); } }
    last = seen; return goals.filter(([x, z, r]) => { for (let c = 0; c < nx * nz; c++) if (seen[c] && Math.hypot(X(c % nx) - x, Z(c / nx | 0) - z) < r) return false; return true; }).length; };
  let n = miss(); for (let t = 0; n && t < 4; t++) { let b0 = null, q0 = n, a0 = 9e9; for (const b of k.boxes) { if (b.hx * b.hz * 4 > 5 || b.y > 1.5) continue; const q = miss(b), a = b.hx * b.hz; if (q < q0 || (q === q0 && b0 && a < a0)) { b0 = b; q0 = q; a0 = a; } } if (!b0) break; k.boxes.splice(k.boxes.indexOf(b0), 1); n = q0; }
  // still cut off by a water tank: the neighbour comes over to this side
  if (roof && n) { miss(); if (last) { const q = goals[0], dn = k.acts.find(a => a.x === q[0] && a.z === q[1]); let b = null, bd = 99; for (let c = 0; c < nx * nz; c++) if (last[c]) { const x = X(c % nx), z = Z(c / nx | 0), d = Math.hypot(x - q[0], z - q[1]); if (d < bd) { bd = d; b = [x, z]; } } if (dn && b && bd > .8) { dn.x = b[0]; dn.z = b[1]; } } const a = k.acts.find(q => q.id === 'main'), [gx, gz] = goals[0]; let best = null, bd = 0; for (let c = 0; last && c < nx * nz; c++) if (last[c]) { const x = X(c % nx), z = Z(c / nx | 0), d = Math.min(4, Math.hypot(x - gx, z - gz)); if (d > bd) { bd = d; best = [x, z]; } } if (a && best) { a.x = best[0]; a.z = best[1]; k.keeper(best[0], best[1], Math.atan2(gx - best[0], gz - best[1]), k.keep?.look); } }
}

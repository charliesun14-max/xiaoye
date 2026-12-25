// Guns: what they are, what they look like, what they do to the air, and what stops a bullet.
import { THREE, GB, col, clamp } from './core.js';
import { hand } from './pose.js';
import { base } from './acts.js';
import { SHAPES } from './gunshapes.js';
import { solidsNear, heightAt, kerbAt, PROM, onPier, FLOOR, afoot, SHORE } from './plan.js';

/** mag rounds, cd seconds between shots, dmg, re reload, far metres, pel pellets */
export const GUNS = {
  pistol: { n: 'Your mother\'s pistol', s: 'Pistol', mag: 8, cd: .3, dmg: 1, re: 1.15, far: 34 },
  shotgun: { n: 'Mama Lin\'s shotgun', s: 'Shotgun', mag: 5, cd: .82, dmg: 3, re: 1.8, far: 13, long: 1 },
  auto: { n: 'Ruby\'s machine pistol', s: 'Machine pistol', mag: 24, cd: .1, dmg: .5, re: 1.6, far: 26, hold: 1 },
  // what Steel Crane Models keeps behind the wall. long: held with both hands, at the shoulder. low: how loud it is
  revolver: { n: 'A six-shot revolver', s: 'Revolver', mag: 6, cd: .48, dmg: 2, re: 1.9, far: 38 },
  quiet: { n: 'A pistol with a silencer', s: 'Silenced', mag: 10, cd: .28, dmg: 1, re: 1.15, far: 32, low: .3 },
  heavy: { n: 'A heavy pistol', s: 'Heavy pistol', mag: 7, cd: .38, dmg: 1.6, re: 1.35, far: 36 },
  smg: { n: 'A submachine gun', s: 'Submachine gun', mag: 32, cd: .085, dmg: .5, re: 1.7, far: 30, hold: 1, long: 1 },
  carbine: { n: 'A short carbine', s: 'Carbine', mag: 24, cd: .13, dmg: .8, re: 1.7, far: 42, hold: 1, long: 1 },
  rifle: { n: 'An assault rifle', s: 'Rifle', mag: 30, cd: .11, dmg: .9, re: 1.9, far: 52, hold: 1, long: 1 },
  marksman: { n: 'A marksman\'s rifle', s: 'Long rifle', mag: 5, cd: .95, dmg: 4, re: 2.2, far: 90, long: 1 },
};
/** the guns you have on you: what the story has given you and what you've bought, less what you've left behind */
export const carried = (S, had) => { const A = S.arms || {}, l = [...new Set([...had, ...(A.own || [])])], q = l.filter(k => !A.left?.includes(k)); return q.length ? q : had.slice(0, 1); };
const geo = {};
/** fin: a color it's been plated in */
export function gunGeo(k, fin) {
  if (fin) { const n = k + fin; if (geo[n]) return geo[n]; const q = geo[n] = gunGeo(k).clone(), a = q.attributes.aCol, c = col(fin); for (let i = 0; i < a.count; i++) { if (a.getW(i) > 1) continue; const l = .16 + 1.5 * Math.max(a.getX(i), a.getY(i), a.getZ(i)); a.setXYZW(i, Math.min(1.2, c[0] * l), Math.min(1.2, c[1] * l), Math.min(1.2, c[2] * l), Math.max(a.getW(i), .22)); } return q; }
  if (geo[k]) return geo[k]; const g = new GB(), m = col('#23252c'), s = col('#8f98a6'), w = col('#5a3420');
  if (SHAPES[k]) SHAPES[k](g);
  else if (k === 'bat') { g.cyl(0, -.1, .2, 0, .017, .015, 8, w, .05); g.cyl(0, .2, .74, 0, .034, .017, 9, col('#a87a4a'), .1); g.cyl(0, -.12, -.1, 0, .024, .024, 8, w, .05); g.cyl(0, -.08, .1, 0, .0185, .0185, 8, col('#1b1c20')); }
  else if (k === 'pipe') { g.cyl(0, -.12, .66, 0, .017, .017, 8, s, .2); g.cyl(0, .6, .69, 0, .025, .025, 8, s, .2); g.cyl(0, -.1, .06, 0, .0195, .0195, 8, col('#23242a')); }
  else if (k === 'knife') { g.cube(0, -.01, 0, .02, .12, .03, col('#17181c'), .05); g.cube(0, .125, .004, .005, .16, .032, s, .3); g.cube(0, .22, .009, .004, .05, .02, s, .3); }
  else if (k === 'bottle') { const c = col('#2f7a4a'); g.cyl(0, -.09, .02, 0, .013, .015, 8, c, .25); g.cyl(0, .02, .06, 0, .015, .034, 10, c, .25); g.cyl(0, .06, .2, 0, .034, .034, 12, c, .25); g.cyl(0, .08, .16, 0, .0352, .0352, 12, col('#e8dcc0'), .15); g.cyl(0, -.1, -.085, 0, .015, .015, 8, col('#c8a03a'), .2); }
  else if (k === 'plank') { g.cube(0, .3, 0, .085, .92, .024, col('#8a6a44'), .06); g.cube(0, .62, 0, .087, .03, .027, col('#5a4028'), .04); g.cube(0, .1, 0, .087, .02, .027, col('#5a4028'), .04); }
  else SHAPES.pistol(g);
  return geo[k] = g.build();
}
/** a gun in the right hand of somebody whose arms are up */
export function give(m, k, mats, fin) { if (m.gun) m.remove(m.gun); if (!k) { m.gun = null; return; } const q = m.gun = new THREE.Mesh(gunGeo(k, fin), mats.c); q.frustumCulled = false; q.position.set(-.232, 1.43, .62); q.k = k; q.visible = false; m.add(q); return q; }
/** put it where the hands are: d is how far down on one knee, r the kick of the last shot */
export function hold(m, on, d = 0, r = 0) {
  const q = m.gun; if (!q) return; q.visible = on; const b0 = m.A?.base, two = b0 === 'grip' || b0 === 'gripl'; if (on && m.code >= 16) { const n = GUNS[q.k]?.long ? 'gripl' : 'grip'; if (b0 !== n && (!b0 || two)) base(m, n); } else if (!on && two) base(m, null);
  let y = 1.43 - .38 * d + r * .05, z = .62 - r * .09, x = -.232, t = -r * .5; const V = m.A?.V, w = V && V[15];
  if (w > .02) { const h = hand(V, 0, 1), p = two && !m.A.n ? 0 : V[0] + V[1] + 1.5 - V[3]; x += (h[0] + (two ? .035 : 0) - x) * w; y += (h[1] - .38 * d + .03 - y) * w; z += (h[2] + .06 - z) * w; t += p * w; } // the hand is doing something else: the gun goes with it
  const u = m.A?.hip || 0; if (u) { const c = Math.cos(u), s = Math.sin(u), n = x * c - z * s; z = z * c + x * s; x = n; } q.position.set(x, y, z); q.rotation.set(t, -u, 0, 'YXZ');
}

/** a bat, a pipe or a knife: in the right fist, and pointing up out of it */
export function wield(m, on) { const q = m.gun; if (!q) return; q.visible = on; const V = m.A?.V; if (!V || !on) return; const h = hand(V, 0, V[15]), u = m.A?.hip || 0; let x = h[0], z = h[2] + .02; if (u) { const c = Math.cos(u), s = Math.sin(u), n = x * c - z * s; z = z * c + x * s; x = n; } q.position.set(x, h[1] - .01, z); q.rotation.set(clamp((V[0] + V[1]) * V[15] + 2.35, -.5, 2.3), -u, 0, 'YXZ'); }

// ================= what stops a bullet =================
const boxesOf = (R, x, z) => R ? R.built?.boxes || [] : solidsNear(x, z);
const top = s => s.y !== undefined ? s.y + s.h : s.low ? FLOOR.y < s.h - .5 ? s.h - FLOOR.y : 0 : FLOOR.y ? FLOOR.y < 0 ? 0 : s.h - FLOOR.y : s.h > 0 ? s.h : 3, low = s => s.y !== undefined ? s.y : (s.y0 ?? s.lo ?? 0) - (s.y0 ? FLOOR.y : 0);
const rect = s => s.b?.I ? { x0: s.b.I[0], z0: s.b.I[1], x1: s.b.I[2], z1: s.b.I[3] } : s;
/** how far along the line from a to b (0 to 1) something tall stands in the way, or 1 */
export function clearTo(ax, az, bx, bz, R) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / .55)); for (let i = 1; i < n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; for (const s of boxesOf(R, x, z)) { if (top(s) < 1.45 || low(s) > 1.3) continue; const q = rect(s); if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) return t; } } return 1;
}
/** does anything stand across the line from height ha at a to height hb at b? For eyes: a crate hides somebody who's crouching behind it */
export function blocked(ax, az, ha, bx, bz, hb, R = null) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / .25)); for (let i = 1; i < n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, h = ha + (hb - ha) * t; for (const s of boxesOf(R, x, z)) { if (top(s) < h || low(s) > h) continue; const q = rect(s); if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) return true; } } return false;
}
/** can the lens see somebody's head and shoulders from here, with no post or pillar across them? */
export function seen(ax, az, bx, bz, R, w = .24) {
  const L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L; for (let d = .1; d < L - .35; d += .14) for (const o of [0, w * Math.min(1, d / L + .3), -w * Math.min(1, d / L + .3)]) { const x = ax + ux * d + uz * o, z = az + uz * d - ux * o; for (const s of boxesOf(R, x, z)) { if (top(s) < 1.25 || low(s) > 1.7) continue; const q = rect(s); if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) return false; } } return true;
}
/** is there something waist high between you and them, close enough to hide behind? */
export function cover(x, z, fx, fz, R) {
  const d = Math.hypot(fx - x, fz - z) || 1, ux = (fx - x) / d, uz = (fz - z) / d; for (let t = .3; t < Math.min(1.9, d); t += .3) { const px = x + ux * t, pz = z + uz * t; for (const s of boxesOf(R, px, pz)) { const h = top(s); if (h < .45 || low(s) > .7) continue; const q = rect(s); if (px > q.x0 - .16 && px < q.x1 + .16 && pz > q.z0 - .16 && pz < q.z1 + .16) return true; } } return false;
}
/** keep a body out of walls and furniture */
export function push(q, r = .28, R = null) {
  if (R) { const k = R.rect; q.x = clamp(q.x, k[0] + r + .06, k[2] - r - .06); q.z = clamp(q.z, k[1] + r + .06, k[3] - r - .06); } else if (q.x < PROM.x0 + .9 && !onPier(q.x, q.z)) { const w = Math.abs(q.x - PROM.x0) < 1.6; if (w) q.x = PROM.x0 + .9; }
  for (const s of boxesOf(R, q.x, q.z)) { if (low(s) > (R ? 1.5 : 3) || top(s) < .13 || !R && s.h < .3 && s.h > 0) continue; const b = rect(s), cx = clamp(q.x, b.x0, b.x1), cz = clamp(q.z, b.z0, b.z1), ex = q.x - cx, ez = q.z - cz, l = Math.hypot(ex, ez); if (l < r && l > 1e-4) { q.x += ex / l * (r - l); q.z += ez / l * (r - l); } else if (l <= 1e-4) { const e = [[q.x - b.x0, -1, 0], [b.x1 - q.x, 1, 0], [q.z - b.z0, 0, -1], [b.z1 - q.z, 0, 1]].sort((p, o) => p[0] - o[0])[0]; q.x += e[1] * (e[0] + r); q.z += e[2] * (e[0] + r); } }
}
/** up against something low on the way to (x, z), a crate or a table: the corner of it to walk to first, or null */
export function corner(q, x, z, R = null) {
  const L = Math.hypot(x - q.x, z - q.z) || 1, ux = (x - q.x) / L, uz = (z - q.z) / L; let best = null, low1 = 1e9;
  for (const s of boxesOf(R, q.x + ux * .3, q.z + uz * .3)) { if (low(s) > (R ? 1.5 : 3) || top(s) < .13) continue; const b = rect(s), cx = clamp(q.x, b.x0, b.x1), cz = clamp(q.z, b.z0, b.z1); if (Math.hypot(q.x - cx, q.z - cz) > .5 || (cx - q.x) * ux + (cz - q.z) * uz < .02) continue;
    for (const X of [b.x0 - .42, b.x1 + .42]) for (const Z of [b.z0 - .42, b.z1 + .42]) { const d = Math.hypot(X - q.x, Z - q.z), over = (X < b.x0) !== (q.x < cx + 1e-3) && (Z < b.z0) !== (q.z < cz + 1e-3), c = d + Math.hypot(x - X, z - Z) + (over ? 5 : 0); if (d > .3 && c < low1 && open(X, Z, .24, R)) { low1 = c; best = [X, Z]; } } } return best;
}
export const open = (x, z, m, R = null) => { if (R) { const k = R.rect; if (x < k[0] + m || x > k[2] - m || z < k[1] + m || z > k[3] - m) return false; } else if (x < PROM.x0 + 1 && !onPier(x, z, m) || !(SHORE && x < PROM.x0) && !afoot(x, z)) return false; for (const s of boxesOf(R, x, z)) { if (low(s) > (R ? 1.5 : 3) || top(s) < .13) continue; const b = rect(s); if (x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m) return false; } return true; };
/** y: how high they are now, if they're anywhere yet */
export const floorAt = (x, z, R, y = FLOOR.y) => R ? R.fy : heightAt(x, z, y + .3) + kerbAt(x, z, y + .3);

// ================= light in the air =================
const glow = c => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }); return m; };
export class Fx {
  constructor(scene, cam) {
    this.cam = cam; this.a = []; const line = new THREE.BoxGeometry(.018, .018, 1).translate(0, 0, .5), star = new THREE.PlaneGeometry(1, 1), mk = (g, c) => { const m = new THREE.Mesh(g, glow(c)); m.visible = false; m.frustumCulled = false; m.layers.set(1); m.renderOrder = 7; scene.add(m); return m; };
    this.line = Array.from({ length: 14 }, () => mk(line, '#ffd9a0')); this.aim = Array.from({ length: 6 }, () => mk(line, '#ff2030')); const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, 'rgba(255,220,160,.9)'); r.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,240,210,.9)'; for (let i = 0; i < 4; i++) { g.save(); g.translate(32, 32); g.rotate(i * Math.PI / 4 + .2); g.fillRect(-1, -30 + (i % 2) * 8, 2, 60 - (i % 2) * 16); g.restore(); }
    this.tex = new THREE.CanvasTexture(cv); this.star = Array.from({ length: 14 }, () => { const m = mk(star, '#ffe2b0'); m.material.map = this.tex; return m; }); this.li = this.si = 0;
  }
  put(m, a, b) { m.position.set(...a); m.lookAt(...b); m.scale.set(1, 1, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); m.visible = true; }
  tracer(a, b) { const m = this.line[this.li = (this.li + 1) % this.line.length]; this.put(m, a, b); m.t = m.T = .075; }
  flash(p, s = .5, T = .06) { const m = this.star[this.si = (this.si + 1) % this.star.length]; m.position.set(...p); m.scale.setScalar(s * (.8 + Math.random() * .5)); m.quaternion.copy(this.cam.quaternion); m.rotateZ(Math.random() * 3); m.visible = true; m.t = m.T = T; }
  /** the red lines of people taking aim: [[from, to, 0..1], …] */
  lines(l) { this.aim.forEach((m, i) => { const q = l[i]; if (!q) { m.visible = false; return; } this.put(m, q[0], q[1]); m.scale.x = m.scale.y = .5 + q[2] * .9; m.material.opacity = .22 + q[2] * .75; }); }
  step(dt) { for (const l of [this.line, this.star]) for (const m of l) if (m.visible) { m.t -= dt; m.material.opacity = clamp(m.t / m.T, 0, 1); if (m.t <= 0) m.visible = false; } }
  off() { this.lines([]); }
}

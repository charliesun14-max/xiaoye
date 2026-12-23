// People and things that quests put into the city: walkers with somewhere to go, lost property, checkpoints, and the marker over whoever you are looking for.
import { idle, CALM, KIDS, TENSE } from './acts.js';
import { THREE, GB, M, rng, col, clamp, lerp, damp, angDiff, TAU } from './core.js';
import { VR, HR, slabs, solidsNear, heightAt, kerbAt, route, HILL, PROM, isMarket } from './plan.js';
import { person } from './models.js';
import { U } from './render.js';

export const ground = (x, z) => heightAt(x, z) + kerbAt(x, z);
const LOOKS = [{ hair: '#17141a' }, { hair: '#2a1c18', long: 1, dress: 1, pants: '#e2ae86' }, { hair: '#1a1618', pack: '#c8352c' }, { hair: '#8f8a86', perm: 1 }, { hair: '#141216', shorts: 1, cap: '#2f5a8a' }];
/** the same passer-by, up close */
export const lookOf = p => ({ ...LOOKS[p.k], h: p.h });
const CLOTH = ['#c8352c', '#4f79a8', '#e0a83a', '#5f7f6a', '#e8e4da', '#8a5ad0', '#e07aa0', '#33435c', '#2f8a6a'], HAIR = ['#17141a', '#2a1c18', '#6a3a28', '#8d8784', '#1a1618'];
export const randomLook = r => ({ hair: r.pick(HAIR), shirt: r.pick(CLOTH), pants: r.pick(['#23252c', '#3a3f4a', '#8a7d68', '#2b3040']), long: r() < .35 ? 1 : 0, bun: r() < .15 ? 1 : 0, glasses: r() < .25 ? 1 : 0, cap: r() < .2 ? r.pick(CLOTH) : undefined, h: r.range(.92, 1.06) });

/** free pavement between rmin and rmax metres of a point. always the same answer for the same seed */
export function spot(x, z, rmin, rmax, seed) {
  const r = rng(seed); let best = null, bs = 1e9;
  for (let t = 0; t < 220; t++) {
    const s = r.pick(slabs); if (s.sp || s.rim && r() < .6) continue; const dx = clamp(x, s.x0, s.x1) - x, dz = clamp(z, s.z0, s.z1) - z; if (Math.hypot(dx, dz) > rmax) continue;
    const E = ['S', 'E', 'N', 'W'].filter(k => s.edge[k] === 'street'); if (!E.length) continue; const k = r.pick(E), h = k === 'S' || k === 'N', sw = s.block.sw[k] || 3.6, inn = sw - r.range(.7, 1.5), a = r.range(h ? s.x0 + 2 : s.z0 + 2, h ? s.x1 - 2 : s.z1 - 2), c = k === 'S' ? s.z1 - inn : k === 'N' ? s.z0 + inn : k === 'E' ? s.x1 - inn : s.x0 + inn, X = h ? a : c, Z = h ? c : a, d = Math.hypot(X - x, Z - z);
    if (!clearAt(X, Z, .5)) continue; const miss = Math.max(rmin - d, 0, d - rmax); if (miss < bs) { bs = miss; best = [X, Z]; } if (!miss) break;
  }
  return best || [x, z];
}
/** open ground such as the park, the wharf or a square */
export function openSpot(x, z, rad, seed) { const r = rng(seed); for (let t = 0; t < 80; t++) { const a = r() * TAU, q = Math.sqrt(r()) * rad, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; if (clearAt(X, Z, .55)) return [X, Z]; } return spot(x, z, 0, rad * 1.5, seed); }
export function clearAt(x, z, m) { for (const s of solidsNear(x, z)) if (s.h > .1 && x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m) return false; return x > PROM.x0 + .8 && x < 297 && Math.abs(z) < 262 || Math.hypot(x - HILL.x, z - HILL.z) < 9; }

/** a road route pulled over to the pavement, for people on foot (side 1 or -1) or something rolling along the kerb */
export function walkway(x0, z0, x1, z1, side = 1) {
  const { pts } = route(x0, z0, x1, z1), P = [[x0, z0]]; const wide = (x, z, h) => { let w = 6; for (const v of h ? HR : VR) if (Math.abs((h ? z : x) - v.c) < v.w / 2) w = v.w; return w / 2 + 1.5; };
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 14) continue; const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, w = wide((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(tx) > .5), ox = -tz * w * side, oz = tx * w * side, k = Math.min(6.5, L * .3); P.push([a[0] + tx * k + ox, a[1] + tz * k + oz], [b[0] - tx * k + ox, b[1] - tz * k + oz]); }
  P.push([x1, z1]); return P;
}
export const lengthOf = P => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
/** point at distance s along a line */
export function along(P, s) { for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s <= L || i === P.length - 1) { const t = clamp(s / (L || 1), 0, 1); return [lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t), Math.atan2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])]; } s -= L; } return [...P[0], 0]; }

/** somebody with their own legs */
export class Actor {
  constructor(scene, look, x, z, yaw = 0, y = null) { this.scene = scene; this.m = person(look); this.h = look.h || 1; this.x = x; this.z = z; this.y = y ?? ground(x, z); this.fixY = y !== null; this.yaw = yaw; this.v = 0; this.face = null; this.path = null; this.s = 0; this.crumbs = []; this.amp = .06; scene.add(this.m); this.put(); idle(this.m, this.h < .8 ? KIDS : look.grim ? TENSE : CALM, 6); }
  /** wear exactly what the passer-by was wearing */
  tint(sh, pa) { const g = this.m.geometry.attributes; g.iA.array.set([sh[0], sh[1], sh[2]], 0); g.iB.array.set([pa[0], pa[1], pa[2]], 0); g.iA.needsUpdate = g.iB.needsUpdate = true; return this; }
  put() { this.m.position.set(this.x, this.y, this.z); this.m.rotation.y = this.yaw; }
  go(path, sp = 1.5) { this.path = path; this.len = lengthOf(path); this.s = 0; this.sp = sp; }
  /** walk after somebody by stepping where they stepped, so corners and railings look after themselves */
  follow(p, dt, gap = 1.9) {
    const C = this.crumbs, l = C[C.length - 1]; if (!l || Math.hypot(p.x - l[0], p.z - l[1]) > .45) C.push([p.x, p.z]); if (C.length > 400) C.shift(); const d = Math.hypot(p.x - this.x, p.z - this.z); let want = 0;
    if (d > gap && C.length) { let i = 0; while (C.length > 1 && Math.hypot(C[0][0] - this.x, C[0][1] - this.z) < .5) C.shift(); const q = C[i], dx = q[0] - this.x, dz = q[1] - this.z, L = Math.hypot(dx, dz); want = clamp((d - gap) * 1.6 + .8, 0, 7.6); if (L > .05) { this.v = damp(this.v, want, 7, dt); const k = Math.min(1, this.v * dt / L); this.x += dx * k; this.z += dz * k; this.turn(Math.atan2(dx, dz), dt); } } else { this.v = damp(this.v, 0, 9, dt); if (this.v < .3) { this.turn(Math.atan2(p.x - this.x, p.z - this.z), dt, 4); if (C.length > 6) C.splice(0, C.length - 6); } }
  }
  turn(a, dt, k = 8) { this.yaw += angDiff(this.yaw, a) * Math.min(1, dt * k); }
  step(dt) {
    if (this.path) { this.v = damp(this.v, this.s < this.len ? this.sp : 0, 6, dt); this.s += this.v * dt; const [x, z, a] = along(this.path, this.s); this.x = x; this.z = z; if (this.s < this.len) this.turn(a, dt, 7); else if (this.v < .1) { this.path = null; this.onEnd?.(); } }
    else if (this.face !== null) this.turn(this.face, dt, 6);
    if (!this.fixY) this.y = damp(this.y, ground(this.x, this.z), 14, dt); const amp = this.v > .15 ? .35 + Math.min(1.1, this.v / 3.4) * .75 : .06; if (Math.abs(amp - this.amp) > .01) { this.amp = amp; this.m.walk(amp); } this.put();
  }
  off() { this.scene.remove(this.m); this.m.geometry.dispose(); }
}

// ---- things you can pick up, put down or chase
const cat = (g, c) => { const k = col(c), d = [k[0] * .7, k[1] * .7, k[2] * .7]; g.ball(0, .17, -.05, .13, k, .05, undefined, 1.0, 9); g.ball(0, .32, .1, .085, k, .05, undefined, .95, 9); for (const s of [-1, 1]) { g.geo(new THREE.ConeGeometry(.032, .07, 4), M(s * .045, .405, .1), k, .05); g.ball(s * .03, .335, .176, .012, col('#e8ff9a'), 1.2, undefined, 1.2, 5); g.limb([s * .05, .12, .08], [s * .05, .02, .1], .028, .024, k, .05, undefined, 5); g.ball(s * .075, .08, -.1, .06, k, .05, undefined, 1.1, 7); g.limb([s * .08, .035, -.1], [s * .08, .025, -.02], .026, .022, k, .05, undefined, 5); } g.limb([0, .12, -.16], [.12, .14, -.3], .026, .02, d, .05, undefined, 5); g.limb([.12, .14, -.3], [.16, .28, -.34], .02, .014, d, .05, undefined, 5); };
const dog = (g, c) => { const k = col(c), n = col('#1b1518'); g.geo(new THREE.CapsuleGeometry(.12, .3, 3, 8), M(0, .34, 0, Math.PI / 2), k, .05); g.ball(0, .5, .26, .11, k, .05, undefined, 1, 9); g.geo(new THREE.CapsuleGeometry(.05, .08, 2, 7), M(0, .47, .37, Math.PI / 2), k, .05); g.ball(0, .49, .44, .024, n); for (const s of [-1, 1]) { g.ball(s * .1, .52, .23, .045, n, 0, undefined, 1.7, 6); g.ball(s * .045, .53, .355, .014, n, 0, undefined, 1, 5); for (const z of [-.15, .15]) g.limb([s * .07, .28, z], [s * .07, .03, z], .034, .028, k, .05, undefined, 5); } g.limb([0, .4, -.24], [0, .58, -.36], .028, .016, k, .05, undefined, 5); g.geo(new THREE.TorusGeometry(.1, .016, 5, 14), M(0, .43, .2, -.7), col('#d8302a'), .4); };
const T = {
  cat: g => cat(g, '#d8893a'), graycat: g => cat(g, '#8a8a90'), dog: g => dog(g, '#d8a86a'), blackdog: g => dog(g, '#2f2b2a'),
  letter: g => { g.cube(0, .3, 0, .34, .22, .02, col('#f8f0dc'), .3); g.cube(0, .33, .013, .3, .015, .004, col('#c4281c'), .5); g.ball(0, .29, .015, .03, col('#c4281c'), .6, undefined, 1, 8); },
  key: g => { g.geo(new THREE.TorusGeometry(.08, .022, 6, 16), M(0, .42, 0), col('#f0c23a'), .7); g.cube(0, .25, 0, .035, .24, .025, col('#f0c23a'), .7); for (const y of [.16, .21]) g.cube(.04, y, 0, .06, .025, .025, col('#f0c23a'), .7); },
  clip: g => { g.cube(0, 0, 0, .03, .12, .045, col('#3a3f4a'), .15); g.cube(0, .062, 0, .02, .012, .035, col('#d8a33a'), .5); },
  mic: g => { g.limb([0, -.1, 0], [0, .05, .02], .016, .024, col('#1c1d22'), 0, undefined, 7); g.ball(0, .08, .025, .036, col('#8a8f98'), .15, undefined, 1, 8); },
  phone: g => { g.cube(0, .3, 0, .15, .3, .02, col('#17181c')); g.cube(0, .3, .012, .13, .26, .004, col('#7fd8ff'), 1.4); },
  umbrella: g => { g.limb([0, .05, 0], [0, .62, 0], .012, .012, col('#555')); g.geo(new THREE.ConeGeometry(.09, .46, 9), M(0, .36, 0, Math.PI), col('#d8362a'), .25); g.limb([0, .62, 0], [.06, .68, 0], .014, .014, col('#8a5a34')); },
  lantern: g => { g.ball(0, .42, 0, .19, col('#e8302a'), 1.5, undefined, .82, 12); for (const y of [.26, .58]) g.cyl(0, y - .02, y + .02, 0, .08, .08, 10, col('#f0c23a'), .8); g.limb([0, .24, 0], [0, .08, 0], .012, .018, col('#f0c23a'), .8); },
  balloon: g => { g.ball(0, 1.5, 0, .24, col('#ff5a9a'), .5, undefined, 1.18, 12); g.limb([0, 1.2, 0], [0, .1, 0], .005, .005, col('#fff'), .4, undefined, 4); },
  box: g => { g.cube(0, .18, 0, .42, .34, .34, col('#c9a46a'), .1); g.cube(0, .352, 0, .07, .006, .342, col('#e8d8b0'), .2); g.cube(0, .2, .172, .16, .1, .004, col('#fff'), .3); },
  book: g => { g.cube(0, .3, 0, .24, .32, .06, col('#2f5a8a'), .15); g.cube(.006, .3, 0, .238, .3, .045, col('#f4ecd8'), .2); g.cube(-.02, .34, .031, .14, .05, .004, col('#ffe14d'), .6); },
  glove: g => { g.cube(0, .26, 0, .14, .18, .07, col('#e8a21c'), .2); for (let i = 0; i < 4; i++) g.limb([-.05 + i * .034, .34, 0], [-.056 + i * .038, .45, 0], .018, .016, col('#e8a21c'), .2, undefined, 6); g.limb([.07, .28, 0], [.13, .35, 0], .02, .017, col('#e8a21c'), .2, undefined, 6); g.cube(0, .165, 0, .15, .03, .08, col('#fff'), .3); },
  tile: g => { g.cube(0, .26, .012, .2, .27, .08, col('#f8f4e6'), .3); g.cube(0, .26, -.045, .2, .27, .035, col('#1f8a5a'), .3); g.ball(0, .3, .055, .035, col('#d8302a'), .7, undefined, 1, 8); g.ball(0, .21, .055, .022, col('#1f6fae'), .7, undefined, 1, 8); },
  robot: g => { g.cube(0, .24, 0, .2, .2, .14, col('#5a9ad8'), .2); g.cube(0, .42, 0, .15, .12, .12, col('#d8dee0'), .2); for (const s of [-1, 1]) { g.ball(s * .035, .43, .065, .018, col('#ffe14d'), 2.4, undefined, 1, 6); g.cube(s * .05, .08, 0, .06, .14, .09, col('#8f979c')); g.cube(s * .13, .25, 0, .04, .15, .05, col('#d8302a'), .2); } g.limb([0, .48, 0], [0, .56, 0], .008, .008, col('#999')); g.ball(0, .57, 0, .02, col('#ff4f3a'), 2.4, undefined, 1, 6); },
  flower: g => { for (let i = 0; i < 5; i++) { const a = i * 1.26, x = Math.cos(a) * .07, z = Math.sin(a) * .07; g.limb([0, .06, 0], [x, .38, z], .008, .008, col('#3f8a3a'), .1, undefined, 4); g.ball(x, .4, z, .05, col(['#ffd31c', '#ff7ab0', '#fff', '#ff8a3a', '#d8302a'][i]), .5, undefined, .8, 8); } g.cyl(0, .04, .24, 0, .03, .1, 8, col('#f8ead8'), .2); },
  white: g => { for (let i = 0; i < 5; i++) { const a = i * 1.26, x = Math.cos(a) * .07, z = Math.sin(a) * .07; g.limb([0, .06, 0], [x, .38, z], .008, .008, col('#3f8a3a'), .1, undefined, 4); g.ball(x, .4, z, .05, col('#f1efe6'), .5, undefined, .8, 8); } g.cyl(0, .04, .24, 0, .03, .1, 8, col('#f8ead8'), .2); },
  paper: g => { g.cyl(0, 0, .52, 0, .2, .27, 10, col('#ffc98a'), 1.5); g.cyl(0, .52, .6, 0, .27, .1, 10, col('#ffd9a8'), 1.3); g.cyl(0, -.02, .015, 0, .2, .2, 10, col('#6a4a2a'), .3); },
  record: g => { g.geo(new THREE.CylinderGeometry(.18, .18, .012, 24), M(0, .3, 0, Math.PI / 2), col('#17181c'), .05); g.geo(new THREE.CylinderGeometry(.06, .06, .016, 16), M(0, .3, 0, Math.PI / 2), col('#e8302a'), .6); },
  hat: g => { g.cyl(0, .2, .22, 0, .2, .2, 18, col('#d8b87a'), .15); g.cyl(0, .22, .34, 0, .11, .1, 14, col('#d8b87a'), .15); g.cyl(0, .225, .255, 0, .114, .113, 14, col('#c4281c'), .3); },
  bag: g => { g.cube(0, .22, 0, .26, .3, .13, col('#fff3d8'), .25); g.cube(0, .24, .068, .13, .1, .004, col('#d8302a'), .5); for (const s of [-1, 1]) g.limb([s * .06, .37, 0], [s * .03, .47, 0], .008, .008, col('#c9a46a'), 0, undefined, 4); },
  poster: g => { g.cube(0, .62, 0, .5, .7, .025, col('#fff3d8'), .35); g.cube(0, .78, .015, .4, .2, .004, col('#d8302a'), .7); for (let i = 0; i < 3; i++) g.cube(0, .6 - i * .09, .015, .36 - i * .07, .03, .004, col('#33435c'), .2); for (const s of [-1, 1]) g.limb([s * .2, .28, -.02], [s * .24, 0, .12 * s], .014, .014, col('#8a5a34')); },
  bowl: g => { g.cyl(0, .02, .1, 0, .09, .15, 14, col('#2f6fae'), .15); g.cyl(0, .09, .105, 0, .13, .13, 12, col('#b8743a'), .2); },
  coin: g => { g.geo(new THREE.CylinderGeometry(.15, .15, .03, 20), M(0, .34, 0, Math.PI / 2), col('#f0c23a'), .9); g.cube(0, .34, .018, .07, .07, .006, col('#a8741a'), .4); },
  lamp: g => { g.cyl(0, .02, .16, 0, .07, .11, 10, col('#c9862f'), .3); g.ball(0, .22, 0, .055, col('#ffb04a'), 4, undefined, 1.6, 8); },
  mango: g => { g.geo(new THREE.SphereGeometry(.12, 12, 9), M(0, .26, 0, 0, 0, .5, 1.25, 1, 1), col('#f2a51c'), .2); g.geo(new THREE.SphereGeometry(.1, 10, 7), M(.045, .31, .01, 0, 0, .5, 1.1, .9, 1.05), col('#e0552a'), .2); g.limb([-.1, .33, 0], [-.13, .38, 0], .009, .006, col('#5a3a1c'), 0, undefined, 5); g.geo(new THREE.SphereGeometry(.05, 7, 5), M(-.17, .39, 0, 0, 0, .3, 1.3, .2, .7), col('#3f8a3a'), .1); },
  shoe: g => { g.geo(new THREE.CapsuleGeometry(.055, .16, 4, 9), M(0, .22, .02, Math.PI / 2, 0, 0, 1, 1, .8), col('#8a4a24'), .15); g.cyl(0, .23, .33, -.07, .052, .056, 10, col('#8a4a24'), .15); g.cube(0, .17, .02, .11, .025, .29, col('#2a1810')); for (let i = 0; i < 3; i++) g.cube(0, .272 + (2 - i) * .012, .02 + i * .03, .07, .008, .012, col('#f4ecd8'), .3); },
  sock: g => { g.limb([0, .5, 0], [0, .27, 0], .05, .052, col('#ffd31c'), .3, undefined, 9); g.limb([0, .26, .01], [0, .23, .13], .054, .045, col('#ffd31c'), .3, undefined, 9); g.cyl(0, .47, .53, 0, .057, .057, 10, col('#fff'), .3); for (const y of [.33, .39]) g.cyl(0, y, y + .02, 0, .054, .054, 10, col('#d8302a'), .3); },
  goggles: g => { for (const s of [-1, 1]) { g.geo(new THREE.TorusGeometry(.055, .014, 6, 16), M(s * .068, .3, .02), col('#1789c8'), .3); g.geo(new THREE.CylinderGeometry(.05, .05, .01, 14), M(s * .068, .3, .02, Math.PI / 2), col('#8fe0ff'), .8); } g.geo(new THREE.TorusGeometry(.13, .01, 5, 20, Math.PI), M(0, .3, .01, -Math.PI / 2), col('#17181c')); },
  sack: g => { g.ball(0, .2, 0, .19, col('#9a7a4a'), .1, undefined, 1, 10); g.cyl(0, .35, .44, 0, .06, .1, 9, col('#9a7a4a'), .1); g.cyl(0, .355, .375, 0, .068, .068, 9, col('#d8302a'), .3); for (const [x, z] of [[-.04, .02], [.04, -.02], [0, .045]]) g.ball(x, .44, z, .038, col('#17171a'), 0, undefined, 1, 6); g.cube(0, .2, .186, .14, .1, .008, col('#f4ecd8'), .2); },
  rubbish: g => { g.ball(0, .19, 0, .2, col('#4a9ad8'), .12, undefined, .95, 10); g.cyl(0, .35, .45, 0, .045, .075, 8, col('#4a9ad8'), .12); g.cyl(0, .355, .372, 0, .052, .052, 8, col('#fff'), .3); },
  bottle: g => { g.cyl(0, .12, .36, 0, .062, .062, 12, col('#2f8a5a'), .3); g.cyl(0, .36, .44, 0, .062, .024, 12, col('#2f8a5a'), .3); g.cyl(0, .44, .53, 0, .024, .024, 10, col('#2f8a5a'), .3); g.cyl(0, .53, .565, 0, .022, .02, 8, col('#c9a46a'), .2); g.cyl(0, .17, .33, 0, .066, .066, 12, col('#fff3d8'), .5); },
  plate: g => { g.geo(new THREE.CylinderGeometry(.17, .11, .03, 24), M(0, .32, 0, 1.0), col('#f0c23a'), .8); g.geo(new THREE.CylinderGeometry(.1, .1, .034, 20), M(0, .322, .002, 1.0), col('#c9862f'), .5); },
  jar: g => { g.cyl(0, .06, .3, 0, .11, .11, 14, col('#8fd8e8'), .5); g.cyl(0, .3, .34, 0, .11, .08, 14, col('#8fd8e8'), .5); g.cyl(0, .34, .39, 0, .085, .085, 14, col('#c9a46a'), .2); },
  trolley: g => { for (const s of [-1, 1]) { for (const y of [.42, .62, .82]) g.limb([s * .24, y, -.36], [s * .2, y, .36], .012, .012, col('#c8d0d4'), .1, undefined, 5); for (const z of [-.28, .28]) { g.geo(new THREE.CylinderGeometry(.06, .06, .035, 12), M(s * .2, .06, z, 0, 0, Math.PI / 2), col('#222')); g.limb([s * .2, .1, z], [s * .2, .41, z], .012, .012, col('#8f979c'), .1, undefined, 5); } for (const y of [.42, .62, .82]) g.limb([-.2, y, .36], [.2, y, .36], .012, .012, col('#c8d0d4'), .1, undefined, 5); g.limb([s * .2, .41, .36], [s * .2, .82, .36], .012, .012, col('#c8d0d4'), .1, undefined, 5); g.limb([s * .24, .41, -.34], [s * .24, .95, -.42], .016, .016, col('#c8d0d4'), .1, undefined, 5); } g.cube(0, .4, 0, .44, .02, .72, col('#a8b2b8')); g.limb([-.24, .95, -.42], [.24, .95, -.42], .022, .022, col('#d8302a'), .3); g.ball(0, .52, .05, .13, col('#3f8a3a'), .1); g.ball(.13, .5, -.12, .1, col('#e8a21c'), .1); },
};
const cache = {}; export const geoOf = k => cache[k] ||= (() => { const g = new GB(); (T[k] || T.box)(g); return g.build(); })();
const glowMat = c => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true, uniforms: { uTime: U.uTime, c: { value: new THREE.Vector3(...c) }, k: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uTime,k;uniform vec3 c;varying vec2 v;void main(){float r=length(v);float q=smoothstep(.55,.62,r)*smoothstep(.72,.65,r)+.35*smoothstep(.62,.0,r)*(.7+.3*sin(uTime*3.));gl_FragColor=vec4(c*q*k,1.);}' });
const disc = new THREE.CircleGeometry(.75, 28).rotateX(-Math.PI / 2);
/** one thing lying in the street. kind 'get' floats and turns, 'put' is an empty place for something */
export class Prop {
  constructor(scene, mat, what, x, z, put = false, y = null) { this.scene = scene; this.what = what; this.x = x; this.z = z; this.y = y ?? ground(x, z); this.put = put; this.t = Math.random() * 6; this.go = 0; this.k = put ? 0 : 1; this.m = new THREE.Mesh(geoOf(what), mat); this.live = /cat|dog/.test(what); this.g = new THREE.Mesh(disc, glowMat(put ? [.1, .8, 1.2] : [1.3, .85, .15])); this.g.layers.set(1); this.g.renderOrder = 6; this.g.position.set(x, this.y + .035, z); this.m.position.set(x, this.y, z); this.m.visible = !put; this.m.rotation.y = this.t; scene.add(this.m, this.g); }
  take() { if (!this.go) this.go = 1e-3; }
  /** put the thing down here */
  set() { this.done = 1; this.m.visible = true; this.k = 0; }
  step(dt, to) {
    this.t += dt; if (this.go) { this.go = Math.min(1, this.go + dt * 2.6); const e = this.go * this.go * (3 - 2 * this.go); this.m.position.set(lerp(this.x, to.x, e), lerp(this.y, to.y + 1.0, e) + Math.sin(e * Math.PI) * .5, lerp(this.z, to.z, e)); this.m.scale.setScalar(1 - e * .85); this.m.rotation.y += dt * 9; this.g.material.uniforms.k.value = 1 - e; if (this.go >= 1) { this.off(); return false; } return true; }
    if (this.put) { if (this.done) { this.k = damp(this.k, 1, 9, dt); this.m.scale.setScalar(Math.max(.01, this.k)); this.g.material.uniforms.k.value = Math.max(0, 1 - this.k); } } else if (this.live) { this.m.scale.y = 1 + Math.sin(this.t * 2) * .03; this.m.rotation.y += angDiff(this.m.rotation.y, Math.atan2(to.x - this.x, to.z - this.z)) * Math.min(1, dt * 2.5); } else { this.m.position.y = this.y + .12 + Math.sin(this.t * 2) * .06; this.m.rotation.y += dt * 1.1; } return true;
  }
  off() { this.scene.remove(this.m, this.g); this.g.material.dispose(); this.gone = 1; }
}
/** something that has got away and is not stopping */
export class Runaway {
  constructor(scene, mat, what, path, sp) { this.scene = scene; this.what = what; this.path = path; this.len = lengthOf(path); this.sp = sp; this.v = 0; this.s = 0; this.t = 0; [this.x, this.z, this.yaw] = along(path, 0); this.y = ground(this.x, this.z); this.m = new THREE.Mesh(geoOf(what), mat); scene.add(this.m); this.put(); }
  put() { const hop = this.what === 'balloon' ? .5 + Math.sin(this.t * 1.7) * .3 : this.what.includes('dog') || this.what.includes('cat') ? Math.abs(Math.sin(this.t * 9)) * .07 * Math.min(1, this.v / 3) : 0; this.m.position.set(this.x, this.y + hop, this.z); this.m.rotation.set(this.what === 'balloon' ? Math.sin(this.t * 2) * .12 : 0, this.yaw, this.what === 'trolley' ? Math.sin(this.t * 13) * .015 : 0); }
  /** keeps ahead of you, but not by much, and tires */
  step(dt, me) { this.t += dt; const d = Math.hypot(me.x - this.x, me.z - this.z), tired = clamp(1 - this.t / 70, .45, 1), v = this.s >= this.len - .5 ? 0 : this.sp * tired * (d < 7 ? 1.12 : d < 16 ? 1 : d < 40 ? .62 : .12); this.v = damp(this.v, v, 3, dt); this.s += this.v * dt; const [x, z, a] = along(this.path, this.s); this.x = x; this.z = z; this.yaw += angDiff(this.yaw, a) * Math.min(1, dt * 7); this.y = damp(this.y, ground(x, z), 12, dt); this.put(); return d; }
  off() { this.scene.remove(this.m); }
}
/** a lit arch to ride through */
export class Gate {
  constructor(scene, mat, x, z, yaw, last) { this.scene = scene; this.x = x; this.z = z; this.yaw = yaw; this.k = 0; this.on = 0; const k = last ? 'gateL' : 'gate'; const g = cache[k] ||= (() => { const g = new GB(), c = col(last ? '#ffd31c' : '#46e0ff'), d = col('#1a1d28'); for (const s of [-1, 1]) { g.cube(s * 2.7, 1.5, 0, .16, 3, .16, d); g.cube(s * 2.7, 1.5, .095, .06, 2.9, .02, c, 3); g.cube(s * 2.7, 1.5, -.095, .06, 2.9, .02, c, 3); g.cube(s * 2.7, .06, 0, .6, .12, .6, d); } g.cube(0, 3.06, 0, 5.6, .16, .16, d); for (const z of [-.095, .095]) g.cube(0, 3.06, z, 5.3, .06, .02, c, 3); if (last) for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) g.cube(-2.2 + i * .4, 2.75 - j * .22, 0, .4, .22, .03, col((i + j) % 2 ? '#17181c' : '#fff'), .4); return g.build(); })(); this.m = new THREE.Mesh(g, mat); this.m.position.set(x, heightAt(x, z), z); this.m.rotation.y = yaw; scene.add(this.m); }
  step(dt, want) { this.k = damp(this.k, want, 7, dt); this.m.scale.set(1, Math.max(.02, this.k), 1); this.m.visible = this.k > .03; }
  off() { this.scene.remove(this.m); }
}

const spriteTex = (t, bg, fg) => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#1b1413'; g.beginPath(); g.arc(48, 42, 40, 0, TAU); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(48, 42, 34, 0, TAU); g.fill(); g.beginPath(); g.moveTo(36, 74); g.lineTo(60, 74); g.lineTo(48, 92); g.fill(); g.fillStyle = fg; g.font = '900 52px GR, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 48, 45); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; };
/** the little signs over people's heads, and the light on the spot you are heading for */
export class Signs {
  constructor(scene) {
    const mk = t => new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }); this.mt = { ask: mk(spriteTex('!', '#ffd31c', '#1f1613')), to: mk(spriteTex('?', '#46e0ff', '#1f1613')) }; this.pool = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(this.mt.ask); s.visible = false; s.layers.set(1); s.renderOrder = 8; scene.add(s); return s; }); this.n = 0;
    const sh = f => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime }, vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `uniform float uTime;varying vec2 v;varying vec3 w;const vec3 c=vec3(.12,.85,1.15);${f}` });
    this.b = new THREE.Group(); const r = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true).translate(0, .5, 0), wall = new THREE.Mesh(r, sh('void main(){float s=.6+.4*sin(v.x*50.+uTime*2.);gl_FragColor=vec4(c*pow(1.-v.y,2.2)*s*1.2,1.);}')); wall.scale.y = .9; this.beam = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 60, 12, 1, true).translate(0, 30, 0), sh('void main(){float d=length(w-cameraPosition);gl_FragColor=vec4(c*pow(1.-v.y,1.6)*smoothstep(8.,50.,d)*.5,1.);}')); this.b.add(wall, this.beam); this.b.traverse(o => { o.layers.set(1); o.renderOrder = 6; }); this.b.visible = false; scene.add(this.b);
  }
  begin() { this.n = 0; }
  add(x, y, z, k, t) { const s = this.pool[this.n]; if (!s) return; this.n++; s.visible = true; s.material = this.mt[k]; s.position.set(x, y + .06 + Math.sin(t * 2.4 + x) * .05, z); s.scale.setScalar(.36); }
  end() { for (let i = this.n; i < this.pool.length; i++) this.pool[i].visible = false; }
  mark(x, y, z, r, inside) { this.b.visible = true; this.b.position.set(x, y, z); this.b.scale.set(r, 1, r); this.beam.visible = !inside; this.beam.scale.set(1 / r, 1, 1 / r); }
  hide() { this.b.visible = false; }
}

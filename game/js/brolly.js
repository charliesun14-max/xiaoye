// Big parasols at the places where people sit out in the open: chess tables, picnic mats, anglers, tables in the street.
// They stand there folded, and go up when it starts to rain. A thin ring of light runs round the edge.
import { cast } from './cast.js';
import { THREE, GB, TAU, col, lerp, clamp } from './core.js';
import { material, env, U } from './render.js';

const MAX = 48, DROP = .36, RIB = 8, D = new THREE.Object3D(), C = new THREE.Color();
/** where they stand in each kind of place: right of the middle, behind the middle, how wide, how high */
const AT = {
  xchess: R => R.gap ? [] : [[.1, -.88, 1.8, 2.42]], // the ones in the park already have a roof
  xmat: () => [[.62, -1.2, 2.05, 2.36]], xclass: () => [[1.5, -1.25, 2.1, 2.4]], xvillage: () => [[-1.05, -1.15, 1.9, 2.4]], xbride: () => [[.1, -1.3, 2.05, 2.36]], xramyeon: () => [[.6, -1.2, 2.05, 2.36]], xtent: () => [[1.02, 1.28, 1.75, 2.3]],
  xfish: R => (R.w > 3 ? [R.w * .28, R.w * .74] : [R.w / 2]).map(x => [x - R.w / 2 + .22, -R.D / 2 + 1.42, 1.3, 2.5]),
  xdine: R => [.24, .74].map(q => [R.w * (q - .5), .02, 1.45, 2.36]),
  xblanket: R => [[.72, R.D * -.5 + .3, 1.75, 2.4]],
};
const HUE = [['#d8433a', '#ff7ab0'], ['#2f7fae', '#46e0ff'], ['#e8a830', '#ffd24a'], ['#2f8a6a', '#4affb4'], ['#7a5ac8', '#b48aff']];
/** the cloth, 1 m from the pole to the edge, hung from its top at 0. Every other panel is white */
function cloth() {
  const g = new GB(), P = (i, r) => { const a = i / RIB * TAU; return [Math.cos(a) * r, -DROP * (r * .72 + r * r * .28), Math.sin(a) * r]; }, T = [1, 0], N = [0, 0];
  for (let i = 0; i < RIB; i++) {
    const w = i % 2 ? T : N, c = i % 2 ? [1, 1, 1] : col('#e6e2da'), u = c.map(v => v * .62);
    for (const [a, b] of [[.02, .5], [.5, 1]]) { g.quad(P(i + 1, b), P(i, b), P(i, a), P(i + 1, a), undefined, c, .05, w); g.quad(...[P(i, b), P(i + 1, b), P(i + 1, a), P(i, a)].map(q => [q[0], q[1] - .012, q[2]]), undefined, u, .05, w); }
    const e = P(i, 1), f = P(i + 1, 1), d = q => [q[0], q[1] - .085, q[2]]; g.quad(d(f), d(e), e, f, undefined, c, .05, w); g.quad(d(e), d(f), f, e, undefined, u, .05, w); // the flap round the edge
    g.limb(P(i, .06).map((v, k) => k === 1 ? v - .03 : v), P(i, 1).map((v, k) => k === 1 ? v - .03 : v), .008, .006, col('#c9ced2'), 0, N, 4);
  }
  return g.build();
}
function ring() { const g = new GB(); for (let i = 0; i < RIB; i++) { const a = i / RIB * TAU, b = (i + 1) / RIB * TAU, q = t => [Math.cos(t) * 1.006, -DROP - .088, Math.sin(t) * 1.006]; g.limb(q(a), q(b), .011, .011, [1, 1, 1], 2.4, [1, 0], 5); } return g.build(); }
function pole() { const g = new GB(); g.cyl(0, 0, .05, 0, .24, .22, 14, col('#3a3e46')); g.cyl(0, .05, .1, 0, .06, .05, 10, col('#3a3e46')); g.cyl(0, .05, 1, 0, .021, .021, 8, col('#aab0b6')); return g.build(); }
const ease = t => { const u = t - 1; return 1 + 2.1 * u * u * u + 1.1 * u * u; }; // past the end a little, and back

/** the ones that are up: the camera stays out of them (lens.js) */
export const UP = [];
/** how far along a line the first of them is */
export function under(ox, oy, oz, dx, dy, dz, max) {
  for (const p of UP) {
    const x = ox - p.x, z = oz - p.z, r = p.r + .2, a = dx * dx + dz * dz, b = x * dx + z * dz, c = x * x + z * z - r * r, D = b * b - a * c; if (D < 0 || a < 1e-6) continue; const q = Math.sqrt(D); let t0 = (-b - q) / a, t1 = (-b + q) / a;
    const y0 = p.y + p.h - .62 - oy, y1 = p.y + p.h + .12 - oy; if (Math.abs(dy) < 1e-5) { if (y0 > 0 || y1 < 0) continue; } else { const s0 = y0 / dy, s1 = y1 / dy; t0 = Math.max(t0, Math.min(s0, s1)); t1 = Math.min(t1, Math.max(s0, s1)); }
    if (t0 > .3 && t0 < t1 && t0 < max) max = t0;
  }
  return max;
}

export class Brollies {
  constructor(scene, inner) {
    this.inner = inner; const m = material({ COLONLY: 1 }); [this.cloth, this.ring, this.pole] = [cloth(), ring(), pole()].map(g => { const o = new THREE.InstancedMesh(g, m, MAX); o.count = 0; o.frustumCulled = false; o.setColorAt(0, C.set('#fff')); scene.add(o); return o; });
    // the shade under them by day: a round, one meter up and one meter wide, that nobody sees except as a shadow
    { const g = new GB(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, b = (i + 1) / 16 * TAU; g.quad([0, 1, 0], [Math.cos(b), .94, Math.sin(b)], [Math.cos(a), .94, Math.sin(a)], [0, 1, 0], undefined, [1, 1, 1]); } this.shade = new THREE.InstancedMesh(g.build(), new THREE.MeshBasicMaterial({ visible: false }), MAX); this.shade.count = 0; this.shade.frustumCulled = false; scene.add(this.shade); cast(this.shade); }
    this.t = 0; this.wet = 0; this.dry = U.uSun.value > .4 ? 1 : 0; this.up = new Map();
  }
  /** those of one place, in the world */
  of(R) { return R.brolly ||= (AT[R.key]?.(R) || []).map(([a, b, r, h], i) => { const l = R.w / 2 + a, d = -R.D / 2 + b, n = Math.abs(Math.round(R.x * 7 + R.z * 13)) + i * 3; return { x: R.x + R.tx * l + R.nx * d, z: R.z + R.tz * l + R.nz * d, y: R.fy, r, h, n, o: this.wet || this.dry ? 1 : 0, w: (n % 17) / 17 }; }); }
  step(dt) {
    this.t += dt; const W = U.uWind.value, rain = env.rain; if (rain > .2) this.wet = 1; else if (rain < .07) this.wet = 0; if (U.uSun.value > .4) this.dry = 1; else if (U.uSun.value < .25) this.dry = 0; const want = this.wet || this.dry ? 1 : 0; let n = 0; UP.length = 0;
    for (const R of this.inner.live) { if (!AT[R.key] || R.b?.ship) continue; for (const p of this.of(R)) {
      if (n >= MAX) break; const go = want; if (p.o !== go) { if ((p.lag = (p.lag ?? .4 + p.w * 5) - dt) <= 0) p.o = clamp(p.o + (go ? 1 : -1) * dt / .95, 0, 1); } else p.lag = undefined;
      if (p.o > .3) UP.push(p);
      const e = p.o >= 1 ? 1 : p.o <= 0 ? 0 : want ? ease(p.o) : p.o * p.o * (3 - 2 * p.o), s = lerp(.13, p.r, e), q = this.t * 1.6 + p.n, k = W.w * .05 * (.3 + .7 * e); // folded, the cloth hangs down along the pole
      const [hue, neon] = HUE[p.n % HUE.length]; D.position.set(p.x, p.y, p.z); D.rotation.set(0, 0, 0); D.scale.set(1, p.h + .06, 1); D.updateMatrix(); this.pole.setMatrixAt(n, D.matrix); this.pole.setColorAt(n, C.set('#fff'));
      D.position.y = p.y + p.h + .03 - (1 - e) * .02; D.rotation.set(Math.sin(q) * k + W.z * k, p.n * .7, Math.cos(q * .83) * k - W.x * k); D.scale.set(s, lerp(3.3, 1.25, e), s); D.updateMatrix(); this.cloth.setMatrixAt(n, D.matrix); this.cloth.setColorAt(n, C.set(hue)); this.ring.setMatrixAt(n, D.matrix); D.position.y = p.y + .028; D.rotation.set(0, 0, 0); D.scale.set(s, p.h, s); D.updateMatrix(); this.shade.setMatrixAt(n, D.matrix); this.ring.setColorAt(n, C.set(neon).multiplyScalar(.04 + .96 * clamp(p.o * 1.4 - .4, 0, 1))); n++;
    } }
    for (const m of [this.cloth, this.ring, this.pole]) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } this.shade.count = n; this.shade.visible = n > 0 && U.uSun.value > .25; this.shade.instanceMatrix.needsUpdate = true;
  }
}

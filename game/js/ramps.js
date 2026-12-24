// Ramps, and what happens to wheels that leave the ground. RAMPS (plan.js) are part of the ground, so everybody can walk or drive up one.
import { THREE, GB, col, damp, clamp, UVW } from './core.js';
import { RAMPS, ramp } from './plan.js';
import { CITY } from './where.js';

/** x, z, which way (0 +z, 1 +x, 2 -z, 3 -x), and how high */
const AT = { // [x, z, way]
  taipei: [[-372, -111, 0], [-345, 201, 0], [-249, -126, 1], [-183, 129, 1], [-135, 216, 3], [-276, -48, 1]],
  seoul: [[-372, -54, 0], [-372, 147, 0], [-600, 159, 0], [-141, -225, 1], [-60, 132, 1], [-93, 36, 3]],
  shanghai: [[-370, 60, 0], [-370, -135, 0], [-313, -126, 3], [-244, 294, 1], [-190, 114, 1], [-136, -48, 3]],
};
export const placeRamps = () => { for (const [x, z, h, H = 1.42] of AT[CITY] || []) ramp(x, z, h * Math.PI / 2, 5.4, 3, H); };
/** steel and boards, with arrows up the middle and a light along each edge */
export function buildRamps(scene, mats) {
  if (!RAMPS.length) return; const g = new GB(); const W = col('#5a4630'), D = col('#3c3f46'), Y = col('#ffc21a'), K = col('#15161a');
  for (const r of RAMPS) {
    const s = Math.sin(r.h), c = Math.cos(r.h), P = (x, y, z) => [r.x + x * c + z * s, (r.y0 || 0) + y, r.z - x * s + z * c], L = r.L, w = r.W / 2, H = r.H, at = z => H * (z / L + .5), n = 9;
    const quad = (a, b, d, e, co, em = 0) => g.quad(a, b, d, e, UVW, co, em);
    for (let i = 0; i < n; i++) { const z0 = -L / 2 + L * i / n + .012, z1 = -L / 2 + L * (i + 1) / n - .012, k = i % 2 ? W : col('#66503a'); quad(P(-w, at(z0) + .012, z0), P(w, at(z0) + .012, z0), P(w, at(z1) + .012, z1), P(-w, at(z1) + .012, z1), k); }
    for (const e of [-1, 1]) { quad(...(e < 0 ? [P(-w, 0, -L / 2), P(-w, at(-L / 2) + .02, -L / 2), P(-w, H, L / 2), P(-w, 0, L / 2)] : [P(w, 0, L / 2), P(w, H, L / 2), P(w, at(-L / 2) + .02, -L / 2), P(w, 0, -L / 2)]), D); g.limb(P(e * w, at(-L / 2) + .05, -L / 2), P(e * w, H + .05, L / 2), .035, .035, col(r.c || '#ff3f7a'), 2.6, undefined, 6); for (const z of [-.1, .28]) g.limb(P(e * (w - .1), 0, L * z), P(e * (w - .1), at(L * z), L * z), .04, .04, K, 0, undefined, 5); }
    quad(P(w, 0, L / 2), P(-w, 0, L / 2), P(-w, H, L / 2), P(w, H, L / 2), D); g.limb(P(-w, H + .03, L / 2), P(w, H + .03, L / 2), .04, .04, Y, 2, undefined, 6);
    for (let i = 0; i < 3; i++) { const z = -L * .26 + i * L * .24, up = .03, t = .42; for (const e of [-1, 1]) { const a = P(0, at(z + t) + up, z + t), b = P(0, at(z + t - .22) + up, z + t - .22), d = P(e * .62, at(z - .22) + up, z - .22), f = P(e * .62, at(z) + up, z); e < 0 ? quad(b, a, f, d, Y, 1.1) : quad(a, b, d, f, Y, 1.1); } }
  }
  const m = new THREE.Mesh(g.build(), mats.s); m.name = 'ramps'; scene.add(m); return m;
}
const G = 13.5;
/** r is about to be put on ground at height g, with its front wheels over fa and its back wheels over fb. True while it is in the air, and then its height and slope have been dealt with.
 *  land(hard, t, d) is called when it comes down */
export function fly(r, g, fa, dt, land) {
  const F = r.fly, up = Math.sin(r.slope || 0) * r.v;
  if (!F) { const drop = (r.fa0 ?? fa) - fa; r.fa0 = fa; if (drop > .38 && up > 1.1 && r.v > 5) { r.fly = { t: 0, x: r.x, z: r.z, vy: up * 1.05, s: r.slope }; r.fa0 = undefined; r.drift = 0; } else return false; }
  const f = r.fly; f.t += dt; f.vy -= G * dt; r.y += f.vy * dt; const want = clamp(Math.atan2(f.vy, Math.max(6, Math.abs(r.v))) * .7, -.42, .4); r.slope = damp(r.slope, want, 3.2, dt);
  if (r.y <= g && f.vy < 0) { r.y = g; r.fly = null; r.fa0 = undefined; land(-f.vy, f.t, Math.hypot(r.x - f.x, r.z - f.z)); return false; } return true;
}

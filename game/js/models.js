// People, scooters, cars. All built from code; everything shares the city's lighting.
import { THREE, GB, M, col, mul, UVW, TAU } from './core.js';
import { material } from './render.js';
import { cast } from './cast.js';
import { skin } from './bodywork.js';

const LEG_L = 1, LEG_R = 2, ARM_L = 3, ARM_R = 4;
/** a person 1.7 m tall, facing +z. aX = [tint slot, moving part] */
export function personGeo(o = {}) {
  const g = new GB(), hi = o.detail, lo = o.lod, seg = hi ? 10 : lo ? 4 : 6, skin = col(o.skin || '#e2ae86'), sh = o.shirt ? col(o.shirt) : [1, 1, 1], pt = o.pants ? col(o.pants) : [1, 1, 1], hair = col(o.hair || '#17141a'), S1 = o.shirt ? 0 : 1, S2 = o.pants ? 0 : 2;
  if (o.sit) { for (const s of [-1, 1]) { g.limb([s * .1, .86, 0], [s * .19, .84, .4], .09, .074, pt, 0, [S2, 0], seg); g.limb([s * .19, .84, .4], [s * .2, .44, .36], .068, .052, pt, 0, [S2, 0], seg); g.geo(new THREE.SphereGeometry(.07, seg, 5), M(s * .2, .4, .41, 0, 0, 0, .85, .65, 1.7), col('#e4e2dc'), 0, [0, 0]); } } else for (const [s, p] of [[-1, LEG_L], [1, LEG_R]]) { g.limb([s * .095, .86, 0], [s * .1, .46, .01], .088, .068, pt, 0, [S2, p], seg); g.limb([s * .1, .46, .01], [s * .1, .1, 0], .066, .05, o.shorts ? skin : pt, 0, [o.shorts ? 0 : S2, p], seg); g.geo(new THREE.SphereGeometry(.07, seg, 5), M(s * .1, .05, .05, 0, 0, 0, .85, .65, 1.7), col(o.shoe || '#e4e2dc'), 0, [0, p]); }
  const T = new THREE.CapsuleGeometry(.165, .32, lo ? 1 : 3, seg + 2); g.geo(T, M(0, 1.14, 0, 0, 0, 0, 1.08, 1, .72), sh, 0, [S1, 0]);
  if (o.dress) g.geo(new THREE.CylinderGeometry(.15, .27, .52, seg + 2), M(0, .82, 0, 0, 0, 0, 1, 1, .85), sh, 0, [S1, 0]);
  if (o.apron) { g.geo(new THREE.CylinderGeometry(.186, .205, .66, 14, 1, true, -1.05, 2.1), M(0, .98, .012, 0, 0, 0, 1.02, 1, .8), col(o.apron), 0, [0, 0]); }
  for (const [s, p] of [[-1, ARM_L], [1, ARM_R]]) { g.limb([s * .178, 1.355, 0], [s * .232, 1.1, .0], .062, .049, sh, 0, [S1, p], seg); g.limb([s * .232, 1.09, 0], [s * .228, .86, .05], .037, .032, o.sleeve ? sh : skin, 0, [o.sleeve ? S1 : 0, p], seg); g.ball(s * .235, .81, .06, .045, skin, 0, [0, p], 1.1, seg); }
  g.cyl(0, 1.4, 1.5, 0, .05, .05, seg, skin, 0, [0, 0]); g.ball(0, 1.6, .005, .118, skin, 0, [0, 0], 1.12, hi ? 14 : 8);
  const cap = (r, y, z, t, sx = 1, sy = 1, sz = 1, c = hair) => g.geo(new THREE.SphereGeometry(r, hi ? 14 : lo ? 6 : 8, lo ? 3 : 7, 0, TAU, 0, t), M(0, y, z, -.32, 0, 0, sx, sy, sz), c, 0, [0, 0]);
  if (!o.bald) { cap(.128, 1.612, -.012, o.cap ? 1.42 : 1.75, 1.03, 1.12, 1.04); if (o.long) g.geo(new THREE.CapsuleGeometry(.1, .2, 3, seg), M(0, 1.47, -.07, .1, 0, 0, 1.15, 1, .6), hair, 0, [0, 0]); if (o.bun) g.ball(0, 1.76, -.06, .065, hair, 0, [0, 0]); if (o.perm && !lo) for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 1.6 + (i / 16) * .15; g.ball(Math.cos(a) * .11, y, Math.sin(a) * .1 - .03, .055, hair, 0, [0, 0], 1, 6); } }
  if (hi) { // a face that reads at conversation distance
    for (const s of [-1, 1]) { g.ball(s * .042, 1.612, .108, .0135, col('#1b1518'), 0, [0, 0], 1.35, 7); g.geo(new THREE.BoxGeometry(.036, .007, .01), M(s * .043, 1.645, .111, 0, 0, s * (o.grim ? .22 : -.02)), hair, 0, [0, 0]);  g.ball(s * .118, 1.6, 0, .024, skin, 0, [0, 0], 1.3, 6); }
    g.ball(0, 1.585, .122, .014, mul(skin, .94), 0, [0, 0], 1, 6); if (o.smile) g.geo(new THREE.TorusGeometry(.024, .005, 4, 8, Math.PI), M(0, 1.555, .108, 0, 0, Math.PI), col('#8f3a34'), 0, [0, 0]); else { g.geo(new THREE.BoxGeometry(.034, .006, .008), M(0, 1.543, .109), col('#8a4038'), 0, [0, 0]); for (const s of [-1, 1]) g.geo(new THREE.BoxGeometry(.012, .005, .008), M(s * .021, 1.541, .107, 0, 0, s * -.5), col('#8a4038'), 0, [0, 0]); }
    if (o.glasses) for (const s of [-1, 1]) g.geo(new THREE.TorusGeometry(.03, .004, 4, 12), M(s * .043, 1.61, .122), col('#222'), 0, [0, 0]);
    if (o.beard) g.geo(new THREE.SphereGeometry(.09, 9, 6, 0, TAU, 1.7, 1.4), M(0, 1.56, .02, 0, 0, 0, 1, 1, 1.05), col(o.beard), 0, [0, 0]);
  }
  if (o.cap) { cap(.136, 1.63, -.004, 1.56, 1.01, 1, 1.02, col(o.cap)); g.geo(new THREE.CylinderGeometry(.095, .105, .012, 10, 1, false, -1.4, 2.8), M(0, 1.682, .08, .06), mul(col(o.cap), .7), 0, [0, 0]); } // the peak stays above the eyebrows: you see their eyes
  if (o.vest) g.geo(new THREE.CapsuleGeometry(.175, .26, 3, seg + 2), M(0, 1.16, 0, 0, 0, 0, 1.08, 1, .75), col(o.vest), .35, [0, 0]);
  if (o.pack) g.geo(new THREE.BoxGeometry(.26, .36, .14), M(0, 1.18, -.19), col(o.pack), 0, [0, 0]);
  return g.build();
}
/** neon on a face: keep its brightness, lose half of its colour, so that skin still looks like skin */
const soft = c => { const g = (c.x + c.y + c.z) / 3, k = .55; return c.set(c.x + (g - c.x) * k, c.y + (g - c.y) * k, c.z + (g - c.z) * k); };
/** people under a room's own lamps instead of the street's */
person.indoor = u => { const m = material({ COLONLY: 1, PERSON: 1, POSE: 1, INDOOR: 1 }); m.uniforms.uRc = { value: new THREE.Vector3(1, 1, 1) }; m.uniforms.uRa = { value: new THREE.Vector3(.3, .3, .3) }; m.uniforms.uRo = { value: 1 }; m.uniforms.uRn = { value: new THREE.Vector3() }; m.uniforms.uRm = { value: new THREE.Vector3() }; if (u) person.light(m, u); return m; };
person.light = (m, u) => { const a = m.uniforms, L = u.uLn.value; a.uRc.value.copy(u.uLc.value).multiplyScalar(L.z * .4 * Math.sqrt(L.x * L.y) / (1 + L.w * 4)); a.uRa.value.copy(u.uAm.value); const nk = u.uNk ? u.uNk.value.y * 1.7 : 0; if (nk) { soft(a.uRn.value.copy(u.uNa.value).multiplyScalar(nk)); soft(a.uRm.value.copy(u.uNb.value).multiplyScalar(nk)); a.uRa.value.addScalar(.05); } else { a.uRn.value.set(0, 0, 0); a.uRm.value.set(0, 0, 0); } a.uRo = u.uOn; };
let pmat; export const personMat = () => pmat ||= material({ COLONLY: 1, PERSON: 1 });
/** the same, with joints (pose.js): needs iP iQ iR iS on the geometry, which joints() puts there for n people */
let qmat; export const poseMat = () => qmat ||= material({ COLONLY: 1, PERSON: 1, POSE: 1 });
export const joints = (g, n) => { g.J = ['iP', 'iQ', 'iR', 'iS'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }); return g.J; };
/** one posed character. returns the mesh and a setter for walking, plus colours */
export function person(o = {}) {
  const geo = personGeo({ detail: 1, ...o }), g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  const a = new THREE.InstancedBufferAttribute(new Float32Array([1, 1, 1, Math.random() * 6]), 4), b = new THREE.InstancedBufferAttribute(new Float32Array([1, 1, 1, .06]), 4); g.setAttribute('iA', a); g.setAttribute('iB', b); joints(g, 1); g.instanceCount = 1;
  const m = new THREE.Mesh(g, poseMat()); m.frustumCulled = false; m.joints = g.J; cast(m, 2); m.walk = v => { m.code = v; b.array[3] = v; b.needsUpdate = true; }; const s = o.h || 1; m.scale.set(s * (o.wide || 1), s, s * (o.wide || 1)); return m;
}

// ================= scooters =================
const RUB = '#17171a', CHR = '#b9c0c4', DRK = '#2a2b30';
const wheel = (g, z, r = .25, w = .1, ax = [0, 0]) => { g.geo(new THREE.TorusGeometry(r - w / 2, w / 2, 7, 16), M(0, r, z, 0, Math.PI / 2, 0), col(RUB), 0, ax); g.geo(new THREE.CylinderGeometry(r * .56, r * .56, w * .7, 12), M(0, r, z, 0, 0, Math.PI / 2), col(CHR), 0, ax); g.geo(new THREE.CylinderGeometry(r * .2, r * .2, w * 1.1, 8), M(0, r, z, 0, 0, Math.PI / 2), col(DRK), 0, ax); };
/** a rounded body along z. S: [z, middle height, half height, half width]; e: how square it is */
const pod = (g, S, c, ax, em = 0, n = 10, e = .78) => { const pw = (v, k) => Math.sign(v) * Math.abs(v) ** k; return skin(g, S.map(([z, y, h, w]) => { const r = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; r.push([pw(Math.cos(a), e) * w, y + pw(Math.sin(a), e) * h, z]); } return r; }), c, em, ax, [0, S[S.length >> 1][1]]); };
/** a panel that follows a curve: rows of [y, z] from top to bottom, half width w(t), wrapped backwards by k at the edges */
const apron = (g, L, w, k, c, ax, back) => { const R = L.map(([y, z], i) => [-1, -.8, -.4, 0, .4, .8, 1].map(u => [u * w(i / (L.length - 1)), y, z - k * u * u])); skin(g, R, c, 0, ax, [0, .7, -.4]); if (back) skin(g, R.map(r => r.map(p => [p[0] * .97, p[1], p[2] - .012])), back, 0, [0, 2], [0, .7, 3]); };
const guard = (g, z, R, a0, a1, w, c, ax) => skin(g, Array.from({ length: 9 }, (_, i) => { const a = a0 + (a1 - a0) * i / 8, s = w * Math.sin((i + 1.4) / 10.8 * Math.PI) ** .35; return [-1, -.7, 0, .7, 1].map(u => [u * s, .25 + Math.sin(a) * (R - .035 * u * u), z + Math.cos(a) * (R - .035 * u * u)]); }), c, 0, ax, [0, .25, z]);
/** scooter for parked rows and traffic; paint in slot 1 */
export function parkedGeo() {
  const g = new GB(), P = [1, 0], w = [1, 1, 1], K = col('#141518'), C = col(CHR), MET = [0, 1], DULL = [0, 2]; g.bs = 1;
  for (const z of [-.62, .7]) { g.geo(new THREE.TorusGeometry(.185, .062, 6, 16), M(0, .245, z, 0, Math.PI / 2, 0, 1, 1, .9), K, 0, DULL); g.geo(new THREE.CylinderGeometry(.13, .13, .05, 12), M(0, .245, z, 0, 0, Math.PI / 2), col('#7f868e'), 0, MET); g.geo(new THREE.CylinderGeometry(.045, .045, .11, 8), M(0, .245, z, 0, 0, Math.PI / 2), K, 0, DULL); }
  pod(g, [[-1.02, .73, .02, .03], [-.98, .72, .07, .1], [-.86, .7, .13, .155], [-.6, .665, .165, .18], [-.34, .62, .18, .175], [-.16, .55, .19, .15], [-.05, .46, .16, .12], [-.0, .42, .02, .04]], w, P); pod(g, [[-.96, .85, .012, .06], [-.9, .85, .045, .125], [-.66, .845, .055, .145], [-.42, .81, .045, .14], [-.2, .8, .05, .12], [-.06, .77, .04, .08], [-.02, .76, .01, .03]], K, DULL, 0, 8, .7);
  g.cube(0, .3, .17, .3, .06, .48, w, 0, P); g.cube(0, .335, .17, .24, .012, .42, K, 0, DULL); for (const s of [-1, 1]) g.cube(s * .152, .3, .17, .012, .024, .46, C, 0, MET);
  apron(g, [[1.03, .5], [.94, .535], [.8, .57], [.62, .59], [.46, .565], [.32, .47], [.29, .4]], t => .135 + .08 * Math.sin(Math.min(1, t * 1.5) * 1.5), .09, w, P, col('#1d1f24')); guard(g, .7, .325, .1, 2.5, .085, w, P); for (const s of [-1, 1]) g.limb([s * .06, .25, .7], [s * .05, .62, .56], .02, .024, C, 0, MET, 5);
  g.geo(new THREE.SphereGeometry(.15, 10, 7), M(0, 1.06, .46, .15, 0, 0, 1.05, .72, .82), w, 0, P); g.limb([-.32, 1.09, .37], [.32, 1.09, .37], .017, .017, K, 0, DULL, 5); g.geo(new THREE.SphereGeometry(.07, 8, 6), M(0, 1.06, .555, 0, 0, 0, 1.25, .8, .5), col('#dfe9ef'), .18); g.cube(0, 1.145, .4, .13, .02, .08, col('#10141a'), 0, MET);
  for (const s of [-1, 1]) { g.limb([s * .2, 1.1, .39], [s * .3, 1.3, .35], .007, .007, C, 0, MET, 3); g.geo(new THREE.SphereGeometry(.055, 7, 5), M(s * .31, 1.33, .35, 0, 0, 0, 1.15, .75, .4), K, 0, DULL); g.geo(new THREE.SphereGeometry(.028, 6, 4), M(s * .2, .93, .53, 0, 0, 0, 1.4, .7, .6), col('#ff9a1a'), .35); }
  g.geo(new THREE.SphereGeometry(.06, 8, 5), M(0, .74, -.985, 0, 0, 0, 1.7, .62, .55), col('#c8281e'), .25); g.cube(0, .54, -.93, .2, .12, .01, col('#f0f0ec'), 0, DULL); g.limb([.15, .3, -.4], [.17, .33, -.9], .034, .045, col('#5a5f66'), 0, MET, 7); g.limb([.1, .3, -.2], [.16, .04, -.26], .013, .013, C, 0, MET, 4); g.cube(-.13, .3, -.48, .08, .15, .36, K, 0, DULL);
  return g.build();
}
/** the same from further off: a tenth of the triangles */
export function parkedFar() {
  const g = new GB(), P = [1, 0], w = [1, 1, 1], K = col('#141518'), D = [0, 2]; for (const z of [-.62, .7]) g.geo(new THREE.CylinderGeometry(.247, .247, .1, 9), M(0, .245, z, 0, 0, Math.PI / 2), K, 0, D);
  pod(g, [[-1.0, .72, .05, .08], [-.8, .7, .15, .16], [-.3, .61, .19, .17], [-.02, .44, .1, .08]], w, P, 0, 6); pod(g, [[-.95, .85, .03, .1], [-.6, .84, .055, .145], [-.05, .77, .03, .06]], K, D, 0, 5); g.cube(0, .31, .17, .3, .08, .48, w, 0, P); g.quad([-.2, .3, .44], [.2, .3, .44], [.17, 1.02, .5], [-.17, 1.02, .5], UVW, w, 0, P); g.quad([.17, 1.02, .5], [.2, .3, .44], [-.2, .3, .44], [-.17, 1.02, .5].map((v, i) => v), UVW, K, 0, D);
  g.cube(0, 1.06, .46, .28, .18, .2, w, 0, P); g.cube(0, 1.09, .37, .62, .035, .035, K, 0, D); g.cube(0, .52, .7, .13, .06, .4, w, 0, P); for (const s of [-1, 1]) g.cube(s * .31, 1.32, .35, .12, .08, .03, K, 0, D); g.cube(0, .74, -1.0, .18, .06, .03, col('#c8281e'), .25); g.cube(0, .54, -.95, .2, .12, .01, col('#f0f0ec'), 0, D);
  return g.build();
}
/** scooter with a rider for traffic. slot 1 is paint */
export function trafficScooterGeo() {
  const g = new GB(), src = parkedGeo(); g.geo(src, M()); // copy, then restore its colours
  const n = src.attributes.position.count, c = src.attributes.aCol.array, x = src.attributes.aX.array; for (let i = 0; i < n * 4; i++) g.cl[i] = c[i]; for (let i = 0; i < n * 2; i++) g.x[i] = x[i];
  const J = col('#3d4a5e'), sk = col('#e2ae86'), pn = col('#2c2f3a'); g.geo(new THREE.CapsuleGeometry(.17, .34, 3, 8), M(0, 1.13, -.28, .12, 0, 0, 1.1, 1, .8), J); for (const s of [-1, 1]) { g.limb([s * .1, .86, -.26], [s * .14, .8, .12], .085, .07, pn); g.limb([s * .14, .8, .12], [s * .13, .38, .16], .065, .05, pn); g.limb([s * .2, 1.36, -.22], [s * .28, 1.14, .02], .055, .045, J); g.limb([s * .28, 1.14, .02], [s * .27, 1.06, .36], .043, .035, J); }
  g.ball(0, 1.58, -.2, .12, sk); g.geo(new THREE.SphereGeometry(.155, 10, 7, 0, TAU, 0, 1.75), M(0, 1.6, -.21, -.15), [1, 1, 1], 0, [1, 0]); g.geo(new THREE.SphereGeometry(.158, 10, 4, -1.1 + Math.PI / 2 - .47, 3.14, 1.05, .62), M(0, 1.6, -.205, -.05), col('#0c0f14'), 0, [0, 1]); for (const s of [-1, 1]) g.geo(new THREE.SphereGeometry(.07, 7, 5), M(s * .13, .37, .2, 0, 0, 0, .85, .65, 1.6), col('#e4e2dc')); g.cube(0, 1.05, .6, .13, .06, .02, col('#fff6dc'), 7); g.cube(0, .74, -1.02, .18, .04, .02, col('#ff2a1a'), 4);
  return g.build();
}

/** the player's scooter: returns a group with moving parts */
export function playerScooter() {
  const mat = material({ COLONLY: 1, SHINE: 1 }), root = new THREE.Group(), body = new THREE.Group(), front = new THREE.Group(); root.add(body);
  const MINT = col('#7fc9b4'), CREAM = col('#f1e9d6'), RED = col('#d8362a'), dk = col(DRK), ch = col(CHR);
  const add = (g, p) => { const m = new THREE.Mesh(g.build(), mat); p.add(m); return m; };
  let g = new GB();
  // rear body: rounded cowl, two-tone
  g.profile([[-.98, .62], [-.9, .8], [-.5, .84], [-.12, .72], [.0, .5], [-.02, .3], [-.22, .25], [-.5, .3], [-.78, .44]], .36, .1, MINT, 0, undefined, 0, true);
  g.profile([[-.86, .52], [-.5, .60], [-.12, .56], [-.1, .46], [-.5, .48], [-.84, .47]], .385, .02, CREAM); // side flash
  g.profile([[-.92, .8], [-.86, .9], [-.62, .93], [-.42, .88], [-.1, .87], [.0, .8], [-.06, .74], [-.5, .8]], .31, .07, col('#5a3524'), 0, undefined, 0, true); // seat
  g.box({ x: -.17, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, .34, .24, .32, -.06, .56, UVW, MINT); for (let i = 0; i < 5; i++) g.cube(0, .325, .06 + i * .09, .28, .012, .03, dk);
  g.cube(0, .7, -1.0, .24, .07, .05, col('#ff2015'), 5); for (const s of [-1, 1]) { g.ball(s * .17, .7, -.96, .045, col('#ff9a1a'), 1.2); g.limb([s * .17, .84, -.6], [s * .15, .9, -1.02], .012, .012, ch, 0, undefined, 5); } g.limb([-.15, .9, -1.02], [.15, .9, -1.02], .012, .012, ch, 0, undefined, 5);
  g.box({ x: 0, z: -1.02, tx: -1, tz: 0, nx: 0, nz: -1 }, -.13, .13, .48, .62, 0, .012, UVW, col('#f4f4f0'), .1); for (let i = 0; i < 6; i++) g.box({ x: 0, z: -1.034, tx: -1, tz: 0, nx: 0, nz: -1 }, -.1 + i * .035, -.08 + i * .035, .52, .585, 0, .002, UVW, dk, 0, 'F');
  g.geo(new THREE.CylinderGeometry(.055, .065, .42, 10), M(.2, .27, -.66, Math.PI / 2 - .12), ch); g.geo(new THREE.CylinderGeometry(.03, .03, .43, 8), M(.2, .27, -.67, Math.PI / 2 - .12), dk); g.cube(-.13, .3, -.5, .12, .16, .4, dk);
  g.profile([[-.95, .4], [-.8, .52], [-.55, .53], [-.42, .4], [-.55, .47], [-.8, .46]], .16, .02, MINT);
  add(g, body);
  // leg shield is fixed; column, headset, fender and wheel turn
  g = new GB(); g.profile([[.42, .22], [.52, .26], [.6, .6], [.56, 1.0], [.48, 1.0], [.5, .6], [.4, .3]], .42, .05, MINT, 0, undefined, 0, true); g.profile([[.6, .5], [.62, .82], [.585, .84], [.57, .5]], .12, .02, CREAM); g.cube(0, .7, .45, .3, .28, .06, dk); add(g, body);
  front.position.set(0, 0, .5); body.add(front); g = new GB(); const zf = .22;
  g.profile([[zf - .3, .36], [zf - .22, .5], [zf, .57], [zf + .22, .49], [zf + .3, .34], [zf + .2, .42], [zf, .49], [zf - .2, .43]], .17, .03, MINT); for (const s of [-1, 1]) g.limb([s * .09, .25, zf], [s * .06, .62, zf - .1], .022, .026, ch, 0, undefined, 6);
  g.geo(new THREE.SphereGeometry(.16, 14, 10), M(0, 1.06, .02, 0, 0, 0, 1.15, .8, 1), MINT); g.geo(new THREE.CylinderGeometry(.09, .1, .05, 16), M(0, 1.06, .165, Math.PI / 2), ch); g.geo(new THREE.CylinderGeometry(.078, .078, .02, 16), M(0, 1.06, .195, Math.PI / 2), col('#fff4d6'), 7);
  g.geo(new THREE.CylinderGeometry(.018, .018, .7, 8), M(0, 1.1, -.05, 0, 0, Math.PI / 2), ch); for (const s of [-1, 1]) { g.geo(new THREE.CylinderGeometry(.026, .026, .13, 8), M(s * .33, 1.1, -.05, 0, 0, Math.PI / 2), col(RUB)); g.limb([s * .22, 1.1, -.03], [s * .32, 1.34, -.02], .008, .008, ch, 0, undefined, 5); g.geo(new THREE.CylinderGeometry(.065, .065, .02, 14), M(s * .34, 1.38, -.02, Math.PI / 2, 0, 0), ch); g.geo(new THREE.CylinderGeometry(.056, .056, .022, 14), M(s * .34, 1.38, -.024, Math.PI / 2, 0, 0), col('#6f8fb0'), .1); g.limb([s * .24, 1.09, 0], [s * .36, 1.06, .03], .006, .006, ch, 0, undefined, 4); }
  g.cube(0, 1.18, -.06, .11, .2, .015, col('#14161a')); g.box({ x: 0, z: -.069, tx: -1, tz: 0, nx: 0, nz: -1 }, -.045, .045, 1.1, 1.26, 0, .002, UVW, col('#8fe8c8'), .9, 'F'); add(g, front);
  const wf = new THREE.Group(), wr = new THREE.Group(); g = new GB(); wheel(g, 0, .25, .1); for (let i = 0; i < 5; i++) g.cube(.0, .25 + Math.sin(i * TAU / 5) * .1, Math.cos(i * TAU / 5) * .1, .085, .04, .04, dk); const wg = g.build(); wg.translate(0, -.25, 0);
  wf.add(new THREE.Mesh(wg, mat)); wr.add(new THREE.Mesh(wg, mat)); wf.position.set(0, .25, zf); wr.position.set(0, .25, -.68); front.add(wf); body.add(wr);
  // insulated box with 宵 on three sides
  g = new GB(); g.profile([[-1.04, .96], [-1.04, 1.4], [-.62, 1.4], [-.62, .96]], .44, .035, RED); g.cube(0, 1.425, -.83, .46, .03, .44, col('#a82318')); add(g, body);
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#d8362a'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#fff3d8'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.fillStyle = '#c4281c'; c.font = '700 74px WK'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('宵', 64, 68);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const lab = material({ map: tx }); g = new GB(); const Q = [0, 0, 1, 1]; g.box({ x: 0, z: -1.042, tx: -1, tz: 0, nx: 0, nz: -1 }, -.17, .17, 1.01, 1.35, 0, .004, Q, [1, 1, 1], .35, 'F', [2, 0]); g.box({ x: .22, z: -.83, tx: 0, tz: -1, nx: 1, nz: 0 }, -.16, .16, 1.02, 1.34, 0, .004, Q, [1, 1, 1], .25, 'F', [2, 0]); g.box({ x: -.22, z: -.83, tx: 0, tz: 1, nx: -1, nz: 0 }, -.16, .16, 1.02, 1.34, 0, .004, Q, [1, 1, 1], .25, 'F', [2, 0]); body.add(new THREE.Mesh(g.build(), lab));
  // rider
  const rider = new THREE.Group(); body.add(rider); const suit = (jk, pn, coat) => { const g = new GB(), J = col(jk), P = col(pn), sk = col('#e2ae86');
    g.geo(new THREE.CapsuleGeometry(.175, .34, 4, 14), M(0, 1.17, -.3, .14, 0, 0, 1.12, 1, .82), J); if (coat) { g.geo(new THREE.CylinderGeometry(.2, .33, .36, 14, 1, true), M(0, .98, -.27, .1, 0, 0, 1.05, 1, .95), J); g.geo(new THREE.CylinderGeometry(.19, .3, .3, 14, 1, true), M(0, .86, -.06, -.9, 0, 0, 1.05, 1, .7), J); }
    else { g.geo(new THREE.CylinderGeometry(.19, .2, .06, 14), M(0, .94, -.31, .14, 0, 0, 1.1, 1, .85), col('#d9d2c2')); g.box({ x: 0, z: -.46, tx: -1, tz: 0, nx: 0, nz: -1 }, -.1, .1, 1.12, 1.3, .02, .03, UVW, mul(J, .8), 0, 'F'); }
    for (const s of [-1, 1]) { g.limb([s * .1, .9, -.26], [s * .15, .84, .16], .095, .078, P, 0, undefined, 9); g.limb([s * .15, .84, .16], [s * .13, .42, .2], .072, .055, P, 0, undefined, 9); g.geo(new THREE.SphereGeometry(.075, 9, 6), M(s * .13, .355, .25, 0, 0, 0, .85, .6, 1.75), col('#f2efe8')); g.cube(s * .13, .335, .25, .1, .02, .24, col('#c8352c')); g.limb([s * .21, 1.41, -.24], [s * .3, 1.18, .0], .066, .054, J, 0, undefined, 9); g.limb([s * .3, 1.18, 0], [s * .32, 1.12, .38], .05, .042, J, 0, undefined, 9); g.ball(s * .33, 1.115, .43, .046, sk, 0, undefined, .9, 8); }
    g.cyl(0, 1.44, 1.56, -.23, .055, .055, 9, sk); return g.build(); };
  const dry = new THREE.Mesh(suit('#4f79a8', '#2b3040', 0), mat), wet = new THREE.Mesh(suit('#f5c51f', '#2b3040', 1), mat); wet.visible = false; rider.add(dry, wet);
  const head = new THREE.Group(); head.position.set(0, 1.62, -.2); rider.add(head); g = new GB(); const sk = col('#e2ae86'); g.ball(0, 0, .02, .115, sk, 0, undefined, 1.1, 14); for (const s of [-1, 1]) g.ball(s * .04, .0, .125, .013, col('#1b1518'), 0, undefined, 1.3, 6); g.ball(0, -.02, .14, .013, mul(sk, .92));
  g.geo(new THREE.SphereGeometry(.165, 20, 12, 0, TAU, 0, 1.72), M(0, .035, -.01, -.2, 0, 0, 1, 1, 1.08), col('#f4efe2')); g.geo(new THREE.TorusGeometry(.163, .012, 6, 26), M(0, .02, -.012, Math.PI / 2 - .2, 0, 0, 1, 1.08, 1), col('#c8352c')); g.geo(new THREE.TorusGeometry(.166, .02, 5, 16, Math.PI), M(0, .03, -.01, 0, Math.PI / 2, 0, 1.08, 1, 1), col('#c8352c')); g.geo(new THREE.CylinderGeometry(.12, .155, .02, 14, 1, false, -1.2, 2.4), M(0, .055, .1, .22), col('#c8352c')); for (const s of [-1, 1]) g.limb([s * .13, -.03, .0], [s * .03, -.13, .06], .008, .008, col(DRK), 0, undefined, 4); g.geo(new THREE.CapsuleGeometry(.055, .16, 3, 8), M(0, -.13, -.13, .5), col('#1d1719')); add(g, head);
  const parts = []; root.traverse(m => { const a = m.geometry?.attributes?.aCol; if (!a) return; for (const [k, c] of [['paint', MINT], ['jacket', col('#4f79a8')]]) { const l = []; for (let i = 0; i < a.count; i++) { const q = a.getX(i) / c[0]; if (Math.abs(a.getY(i) / c[1] - q) < .02 && Math.abs(a.getZ(i) / c[2] - q) < .02 && q > .7 && q < 1.02) l.push(i, q); } if (l.length) parts.push([k, a, l]); } });
  const own = []; root.traverse(m => m.isMesh && m.material === mat && own.push(m)); for (const m of own) cast(m); const recolor = o => { for (const [k, a, l] of parts) { if (!o[k]) continue; const c = col(o[k]); for (let i = 0; i < l.length; i += 2) a.setXYZ(l[i], c[0] * l[i + 1], c[1] * l[i + 1], c[2] * l[i + 1]); a.needsUpdate = true; } };
  return { root, body, front, wf, wr, head, rider, dry, wet, recolor };
}

// ================= four wheels =================
export function carGeos() {
  const car = (low, cab, w, wz, more) => { const g = new GB(), P = [1, 0]; g.profile(low, w, .07, [1, 1, 1], 0, P); g.profile(cab, w - .22, .08, col('#10151b'), 0); for (const z of wz) for (const s of [-1, 1]) { g.geo(new THREE.CylinderGeometry(.31, .31, .2, 14), M(s * (w / 2 - .1), .31, z, 0, 0, Math.PI / 2), col(RUB)); g.geo(new THREE.CylinderGeometry(.19, .19, .21, 10), M(s * (w / 2 - .1), .31, z, 0, 0, Math.PI / 2), col(CHR)); } more(g, P); return g.build(); };
  const lamps = (g, w, zf, zr, y, yr = y + .05) => { for (const s of [-1, 1]) { g.cube(s * (w / 2 - .26), y, zf, .34, .12, .05, col('#fff6e0'), 7); g.cube(s * (w / 2 - .24), yr, zr, .32, .12, .05, col('#ff1e12'), 3.2); } g.cube(0, y - .18, zf + .01, .44, .14, .03, col('#f4f4f0'), .15); g.cube(0, yr - .2, zr - .01, .44, .14, .03, col('#f4f4f0'), .15); };
  const low = [[-2.15, .32], [-2.2, .78], [-2.05, .96], [-1.2, 1.0], [.95, .98], [1.9, .82], [2.18, .62], [2.16, .3]], roof = [[-1.72, .95], [-1.1, 1.42], [.25, 1.45], [1.08, .95]];
  const roofP = (g, P, w) => g.profile([[-1.06, 1.4], [-.98, 1.47], [.12, 1.49], [.24, 1.42]], w - .26, .04, [1, 1, 1], 0, P);
  const sedan = car(low, roof, 1.76, [-1.32, 1.35], (g, P) => { lamps(g, 1.76, 2.17, -2.2, .7, .8); roofP(g, P, 1.76); for (const s of [-1, 1]) g.cube(s * .93, .98, .75, .16, .11, .1, [1, 1, 1], 0, P); });
  const taxi = car(low, roof, 1.76, [-1.32, 1.35], (g, P) => { lamps(g, 1.76, 2.17, -2.2, .7, .8); roofP(g, P, 1.76); g.cube(0, 1.6, -.35, .62, .2, .2, col('#fff3c4'), 3.2); for (const s of [-1, 1]) { g.cube(s * .93, .98, .75, .16, .11, .1, [1, 1, 1], 0, P); g.cube(s * .885, .72, -.1, .015, .16, 1.1, col('#2a2a2a')); } g.cube(0, 1.2, .78, .3, .12, .05, col('#ff3a1a'), 3); });
  const van = car([[-1.7, .34], [-1.74, .8], [-1.7, .92], [.5, .92], [1.2, .95], [1.66, .84], [1.72, .3]], [[.42, .9], [.5, 1.78], [1.1, 1.76], [1.52, .92]], 1.5, [-1.05, 1.08], (g, P) => { lamps(g, 1.5, 1.72, -1.74, .68, .66); g.profile([[.4, 1.74], [.45, 1.84], [1.02, 1.82], [1.12, 1.72]], 1.3, .03, [1, 1, 1], 0, P); for (const s of [-1, 1]) g.cube(s * .73, 1.08, -.62, .05, .3, 2.1, [1, 1, 1], 0, P); g.cube(0, 1.08, -1.68, 1.46, .3, .05, [1, 1, 1], 0, P); for (let i = 0; i < 5; i++) g.cube((i % 2 - .5) * .62, 1.12 + (i > 3 ? .5 : 0), -1.3 + (i >> 1) * .62, .56, .46, .56, col(['#a8824a', '#c8a468', '#4a7a9a', '#b8925a', '#d8d0bc'][i])); });
  const bus = (() => { const g = new GB(), P = [1, 0]; g.profile([[-5.4, .4], [-5.45, 2.95], [-5.2, 3.1], [5.1, 3.1], [5.4, 2.9], [5.45, .4]], 2.45, .1, [1, 1, 1], 0, P); for (const s of [-1, 1]) { const f = { x: s * 1.225, z: 0, tx: 0, tz: -s, nx: s, nz: 0 }; g.box(f, -5.1, 5.1, 1.4, 2.55, 0, .012, UVW, col('#11161c'), 0, 'F'); for (let i = 0; i < 7; i++) g.box(f, -4.95 + i * 1.45, -3.65 + i * 1.45, 1.5, 2.45, 0, .02, UVW, col('#e8f2ff'), .75, 'F'); g.box(f, -5.3, 5.3, .75, 1.0, 0, .014, UVW, col('#2a8a5a'), .15, 'F'); } for (const z of [-3.3, 3.4]) for (const s of [-1, 1]) { g.geo(new THREE.CylinderGeometry(.48, .48, .26, 14), M(s * 1.13, .48, z, 0, 0, Math.PI / 2), col(RUB)); g.geo(new THREE.CylinderGeometry(.27, .27, .27, 10), M(s * 1.13, .48, z, 0, 0, Math.PI / 2), col(CHR)); } g.cube(0, 1.95, 5.44, 2.2, 1.3, .06, col('#11161c')); g.cube(0, 2.85, 5.46, 1.7, .32, .04, col('#ff9a1a'), 2.6); g.cube(0, 2.7, -5.47, .7, .3, .04, col('#ff9a1a'), 2.2); for (const s of [-1, 1]) { g.cube(s * .9, .8, 5.47, .4, .16, .04, col('#fff6e0'), 7); g.cube(s * 1, 1, -5.47, .22, .4, .04, col('#ff1e12'), 3); } return g.build(); })();
  // garbage truck: yellow, ribbed, two flashing lights
  const truck = (() => { const g = new GB(), Y = col('#f2b817'), GY = col('#8f979c'); g.profile([[1.7, .5], [1.66, 1.4], [1.9, 2.4], [3.2, 2.42], [3.62, 1.5], [3.66, .5]], 2.1, .1, Y); g.cube(0, 1.95, 3.42, 1.8, .7, .16, col('#10151b')); g.profile([[-3.1, .7], [-3.3, 1.4], [-2.9, 2.75], [1.5, 2.8], [1.55, .7]], 2.2, .06, Y); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.cube(s * 1.12, 1.75, -2.3 + i * .68, .06, 1.9, .09, mul(Y, .8)); g.profile([[-3.9, .6], [-3.95, 1.5], [-3.4, 2.7], [-3.0, 2.7], [-3.1, .6]], 2.1, .05, GY); g.cube(0, 1.1, -3.8, 1.6, .9, .4, col('#26292c')); for (const z of [-2.1, 2.6]) for (const s of [-1, 1]) g.geo(new THREE.CylinderGeometry(.46, .46, .3, 14), M(s * .95, .46, z, 0, 0, Math.PI / 2), col(RUB)); lamps(g, 2.1, 3.68, -3.98, .8, .75); for (const s of [-1, 1]) { g.cyl(s * .7, 2.45, 2.68, 2.5, .12, .12, 8, col('#ff9a1a'), 5); g.cyl(s * .8, 2.75, 2.95, -3.1, .1, .1, 8, col('#ff3a1a'), 5); } g.cube(0, 1.6, 1.62, 1.8, 1.4, .05, GY); return g.build(); })();
  return { sedan, taxi, van, bus, truck };
}
export function umbrellaGeo() { const g = new GB(), n = 8; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, R = .62, P = (t, r, y) => [Math.cos(t) * r, y, Math.sin(t) * r]; g.quad(P(b, R, 1.92), P(a, R, 1.92), P(a, .34, 2.1), P(b, .34, 2.1), UVW, [1, 1, 1], .06, [1, 0]); g.quad(P(b, .34, 2.1), P(a, .34, 2.1), P(a, .01, 2.18), P(b, .01, 2.18), UVW, [1, 1, 1], .06, [1, 0]); g.quad(P(a, R, 1.915), P(b, R, 1.915), P(b, .01, 2.17), P(a, .01, 2.17), UVW, [.6, .6, .6], .06, [1, 0]); } g.cyl(0, 1.1, 2.25, 0, .012, .012, 4, col('#555')); return g.build(); }

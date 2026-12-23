// People, scooters, cars. All built from code; everything shares the city's lighting.
import { THREE, GB, M, col, mul, UVW, TAU } from './core.js';
import { MINT, bodyGeo, frontGeo, wheelGeo, boxGeo, suitGeo, headGeo } from './scooter.js';
import { material } from './render.js';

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
  const m = new THREE.Mesh(g, poseMat()); m.frustumCulled = false; m.joints = g.J; m.walk = v => { m.code = v; b.array[3] = v; b.needsUpdate = true; }; const s = o.h || 1; m.scale.set(s * (o.wide || 1), s, s * (o.wide || 1)); return m;
}

// ================= scooters =================
const RUB = '#17171a', CHR = '#b9c0c4', DRK = '#2a2b30';
const wheel = (g, z, r = .25, w = .1, ax = [0, 0]) => { g.geo(new THREE.TorusGeometry(r - w / 2, w / 2, 7, 16), M(0, r, z, 0, Math.PI / 2, 0), col(RUB), 0, ax); g.geo(new THREE.CylinderGeometry(r * .56, r * .56, w * .7, 12), M(0, r, z, 0, 0, Math.PI / 2), col(CHR), 0, ax); g.geo(new THREE.CylinderGeometry(r * .2, r * .2, w * 1.1, 8), M(0, r, z, 0, 0, Math.PI / 2), col(DRK), 0, ax); };
/** low-detail scooter for parked rows; paint in slot 1 */
export function parkedGeo() {
  const g = new GB(), P = [1, 0], w = [1, 1, 1]; g.bs = 1;
  for (const z of [-.6, .62]) { g.geo(new THREE.CylinderGeometry(.24, .24, .09, 10), M(0, .24, z, 0, 0, Math.PI / 2), col(RUB)); g.geo(new THREE.CylinderGeometry(.12, .12, .1, 8), M(0, .24, z, 0, 0, Math.PI / 2), col(CHR)); }
  g.profile([[-.86, .56], [-.8, .74], [-.3, .72], [-.06, .62], [-.04, .3], [-.3, .28], [-.55, .42]], .3, .05, w, 0, P); g.profile([[-.76, .74], [-.7, .84], [-.1, .8], [-.04, .72]], .26, .03, col(RUB)); g.cube(0, .28, .18, .3, .08, .5, w, 0, P); g.profile([[.36, .26], [.44, .3], [.5, .92], [.4, .96]], .38, .03, w, 0, P);
  g.cube(0, 1.0, .42, .24, .14, .18, w, 0, P); g.cube(0, 1.04, .4, .62, .035, .035, col(RUB)); g.cube(0, 1.0, .515, .14, .08, .01, col('#dfe6ea'), .15); for (const s of [-1, 1]) { g.limb([s * .24, 1.05, .42], [s * .3, 1.24, .38], .008, .008, col(CHR), 0, undefined, 3); g.cube(s * .31, 1.27, .38, .1, .07, .02, col(DRK)); } g.cube(0, .66, -.86, .2, .06, .03, col('#c8281e'), .25); g.cube(0, .5, -.84, .2, .12, .01, col('#f0f0ec')); g.limb([.1, .3, -.2], [.16, .04, -.26], .015, .015, col(CHR), 0, undefined, 4); g.cube(0, .46, .62, .13, .05, .4, w, 0, P);
  return g.build();
}
/** scooter with a rider for traffic. slot 1 is paint */
export function trafficScooterGeo() {
  const g = new GB(), src = parkedGeo(); g.geo(src, M()); // copy, then restore its colours
  const n = src.attributes.position.count, c = src.attributes.aCol.array, x = src.attributes.aX.array; for (let i = 0; i < n * 4; i++) g.cl[i] = c[i]; for (let i = 0; i < n * 2; i++) g.x[i] = x[i];
  const J = col('#3d4a5e'), sk = col('#e2ae86'), pn = col('#2c2f3a'); g.geo(new THREE.CapsuleGeometry(.17, .34, 3, 8), M(0, 1.13, -.28, .12, 0, 0, 1.1, 1, .8), J); for (const s of [-1, 1]) { g.limb([s * .1, .86, -.26], [s * .14, .8, .12], .085, .07, pn); g.limb([s * .14, .8, .12], [s * .13, .38, .16], .065, .05, pn); g.limb([s * .2, 1.36, -.22], [s * .28, 1.14, .02], .055, .045, J); g.limb([s * .28, 1.14, .02], [s * .27, 1.06, .36], .043, .035, J); }
  g.ball(0, 1.58, -.2, .12, sk); g.geo(new THREE.SphereGeometry(.155, 10, 7, 0, TAU, 0, 1.75), M(0, 1.6, -.21, -.15), [1, 1, 1], 0, [1, 0]); g.cube(0, 1.0, .52, .13, .07, .02, col('#fff6dc'), 7); g.cube(0, .66, -.88, .18, .05, .02, col('#ff2a1a'), 4);
  return g.build();
}

/** the player's scooter: returns a group with moving parts */
export function playerScooter() {
  const mat = material({ COLONLY: 1, SHINE: 1 }), root = new THREE.Group(), body = new THREE.Group(), front = new THREE.Group(); root.add(body);
    const add = (g, p) => { const m = new THREE.Mesh(g.build(), mat); p.add(m); return m; };
  // the parts are in scooter.js. what turns with the bars hangs from the steering post
  let g; add(bodyGeo(), body); front.position.set(0, 0, .5); body.add(front); add(frontGeo(), front);
  const wf = new THREE.Group(), wr = new THREE.Group(); add(wheelGeo(true), wf); add(wheelGeo(), wr); wf.position.set(0, .25, .22); wr.position.set(0, .25, -.68); front.add(wf); body.add(wr);
  add(boxGeo(), body); // insulated box with 宵 on three sides
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#8f2018'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#d9cfb8'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.fillStyle = '#c4281c'; c.font = '700 74px WK'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('宵', 64, 68);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const lab = material({ map: tx }); g = new GB(); const Q = [0, 0, 1, 1]; g.box({ x: 0, z: -1.042, tx: -1, tz: 0, nx: 0, nz: -1 }, -.17, .17, 1.01, 1.35, 0, .004, Q, [1, 1, 1], .35, 'F', [2, 0]); g.box({ x: .22, z: -.83, tx: 0, tz: -1, nx: 1, nz: 0 }, -.16, .16, 1.02, 1.34, 0, .004, Q, [1, 1, 1], .25, 'F', [2, 0]); g.box({ x: -.22, z: -.83, tx: 0, tz: 1, nx: -1, nz: 0 }, -.16, .16, 1.02, 1.34, 0, .004, Q, [1, 1, 1], .25, 'F', [2, 0]); body.add(new THREE.Mesh(g.build(), lab));
  // rider
  const rider = new THREE.Group(); body.add(rider); const dry = add(suitGeo('#4f79a8', false), rider), wet = add(suitGeo('#d8a81c', true), rider); wet.visible = false;
  const head = new THREE.Group(); head.position.set(0, 1.62, -.2); rider.add(head); add(headGeo(), head);
  const parts = []; root.traverse(m => { const a = m.geometry?.attributes?.aCol; if (!a) return; for (const [k, c] of [['paint', MINT], ['jacket', col('#4f79a8')]]) { const l = []; for (let i = 0; i < a.count; i++) { const q = a.getX(i) / c[0]; if (Math.abs(a.getY(i) / c[1] - q) < .02 && Math.abs(a.getZ(i) / c[2] - q) < .02 && q > .45 && q < 1.02) l.push(i, q); } if (l.length) parts.push([k, a, l]); } });
  const recolor = o => { for (const [k, a, l] of parts) { if (!o[k]) continue; const c = col(o[k]); for (let i = 0; i < l.length; i += 2) a.setXYZ(l[i], c[0] * l[i + 1], c[1] * l[i + 1], c[2] * l[i + 1]); a.needsUpdate = true; } };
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

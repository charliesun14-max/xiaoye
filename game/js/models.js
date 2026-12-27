// People, scooters, cars. All built from code; everything shares the city's lighting.
import { THREE, GB, M, col, mul, UVW, TAU } from './core.js';
import { material } from './render.js';
import { share } from './winlight.js';
import { cast } from './cast.js';
import { skin } from './bodywork.js';
import { FLEET } from './fleet.js';
import { personGeo } from './people.js';
import { put, AT } from './patrons.js';
import { pack, CARE } from './lean.js';

export { personGeo };
/** neon on a face: keep its brightness, lose half of its colour, so that skin still looks like skin */
const soft = c => { const g = (c.x + c.y + c.z) / 3, k = .55; return c.set(c.x + (g - c.x) * k, c.y + (g - c.y) * k, c.z + (g - c.z) * k); };
/** people under a room's own lamps instead of the street's */
person.indoor = u => { const m = material({ COLONLY: 1, PERSON: 1, POSE: 1, INDOOR: 1 }); m.uniforms.uRc = { value: new THREE.Vector3(1, 1, 1) }; m.uniforms.uRa = { value: new THREE.Vector3(.3, .3, .3) }; m.uniforms.uRo = { value: 1 }; m.uniforms.uRn = { value: new THREE.Vector3() }; m.uniforms.uRm = { value: new THREE.Vector3() }; if (u) person.light(m, u); return m; };
person.light = (m, u) => { const a = m.uniforms, L = u.uLn.value; a.uRc.value.copy(u.uLc.value).multiplyScalar(L.z * .4 * Math.sqrt(L.x * L.y) / (1 + L.w * 4)); a.uRa.value.copy(u.uAm.value); const nk = u.uNk ? u.uNk.value.y * 1.7 : 0; if (nk) { soft(a.uRn.value.copy(u.uNa.value).multiplyScalar(nk)); soft(a.uRm.value.copy(u.uNb.value).multiplyScalar(nk)); a.uRa.value.addScalar(.05); } else { a.uRn.value.set(0, 0, 0); a.uRm.value.set(0, 0, 0); } a.uRo = u.uOn; if (u.uAir) { a.uAir = u.uAir; a.uAirM = u.uAirM; a.uAirW = u.uAirW; } share(a, u); };
let pmat; export const personMat = () => pmat ||= material({ COLONLY: 1, PERSON: 1 });
/** the same, with joints (pose.js): needs iP iQ iR iS on the geometry, which joints() puts there for n people */
let qmat; export const poseMat = () => qmat ||= material({ COLONLY: 1, PERSON: 1, POSE: 1 });
export const joints = (g, n) => { g.J = ['iP', 'iQ', 'iR', 'iS'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }); return g.J; };
/** one posed character. returns the mesh and a setter for walking, plus colours */
/** one body for everybody who looks the same. n: how many are using it. Bodies nobody uses any more are given up, the oldest first */
const looks = new Map(), all = new Set(), IDLE = CARE ? 8 : 60, SHARED = ['position', 'normal', 'uv', 'aCol', 'aX'];
const geoOf = (o, d) => { const { h, wide, ...l } = o, k = d + JSON.stringify(l); let L = looks.get(k); if (L) looks.delete(k); else L = { k, n: 0, g: pack(personGeo({ ...l, detail: d })) }; looks.set(k, L); return L; };
const tidy = () => { let q = 0; for (const L of looks.values()) if (!L.n) q++; if (q > IDLE) for (const L of looks.values()) { if (L.n) continue; looks.delete(L.k); L.last?.free(); if (--q <= IDLE) break; } };
const over = (L, from) => { const geo = L.g, g = new THREE.InstancedBufferGeometry(); L.n++; g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); if (from) { for (const k of ['iA', 'iB', 'iP', 'iQ', 'iR', 'iS']) g.setAttribute(k, from.attributes[k]); g.J = from.J; } g.instanceCount = 1; g.boundingSphere = geo.boundingSphere; g.L = L; g.own = !from; g.free = g.dispose; return g; };
/** give a body back. What it shares with others stays on the graphics chip: the first one that was ever drawn is kept aside, because only through that can it be taken off again */
const back = g => { const L = g?.L; if (!L) return; L.n--; g.L = null; if (!g.own) for (const k of ['iA', 'iB', 'iP', 'iQ', 'iR', 'iS']) g.deleteAttribute(k); if (g.seen && !L.last) L.last = g; else { for (const k of SHARED) g.deleteAttribute(k); g.index = null; g.free(); } tidy(); };
/** people further than a few steps away are drawn with fewer triangles, and the full body is only made when you come close */
export function nearer(cam) { const c = cam.position, z = 40 / cam.fov, w = new THREE.Vector3(); let make = 2; for (const m of all) { if (!m.parent) continue; let v = 1, p = m; for (;;) { if (!p.visible) { v = 0; break; } if (!p.parent) break; p = p.parent; } if (!v || !p.isScene) continue; w.setFromMatrixPosition(m.matrixWorld); const d = w.distanceTo(c) * z, far = d > (m.far ? 7 : 8.5); if (far !== !!m.far) { if (!far && !m.fine) { if (make-- <= 0) continue; m.fine = over(geoOf(m.look, m.look.detail ?? 1), m.rough); m.fine.dispose = m.rough.dispose; } m.far = far; m.geometry = far ? m.rough : m.fine; if (m.cast) m.cast.geometry = m.geometry; } if (far && m.fine && d > 30) { back(m.fine); m.fine = null; } } }
/** for the reflection on wet ground, where nobody can see the difference */
export const plain = on => { for (const m of all) if (m.fine && !m.far) m.geometry = on ? m.rough : m.fine; };
export function person(o = {}) {
  const g = over(geoOf(o, 0));
  const a = new THREE.InstancedBufferAttribute(new Float32Array([1, 1, 1, Math.random() * 6]), 4), b = new THREE.InstancedBufferAttribute(new Float32Array([1, 1, 1, .06]), 4); g.setAttribute('iA', a); g.setAttribute('iB', b); joints(g, 1); g.instanceCount = 1;
  const m = new THREE.Mesh(g, poseMat()); m.look = o; m.rough = g; m.far = true; m.onBeforeRender = () => { m.geometry.seen = 1; }; g.dispose = () => { all.delete(m); back(m.fine); m.fine = null; m.far = true; m.geometry = m.rough; back(g); };
  if (o.detail ?? 1) { all.add(m); m.addEventListener('removed', () => all.delete(m)); m.addEventListener('added', () => all.add(m)); } m.frustumCulled = false; m.joints = g.J; cast(m, 2); m.walk = v => { m.code = v; b.array[3] = v; b.needsUpdate = true; }; const s = o.h || 1; m.scale.set(s * (o.wide || 1), s, s * (o.wide || 1)); return m;
}

// ================= scooters =================
const RUB = '#17171a', CHR = '#b9c0c4', DRK = '#2a2b30';
const wheel = (g, z, r = .25, w = .1, ax = [0, 0]) => { g.geo(new THREE.TorusGeometry(r - w / 2, w / 2, 7, 16), M(0, r, z, 0, Math.PI / 2, 0), col(RUB), 0, ax); g.geo(new THREE.CylinderGeometry(r * .56, r * .56, w * .7, 12), M(0, r, z, 0, 0, Math.PI / 2), col(CHR), 0, ax); g.geo(new THREE.CylinderGeometry(r * .2, r * .2, w * 1.1, 8), M(0, r, z, 0, 0, Math.PI / 2), col(DRK), 0, ax); };
/** a rounded body along z. S: [z, middle height, half height, half width]; e: how square it is */
export const pod = (g, S, c, ax, em = 0, n = 10, e = .78) => { const pw = (v, k) => Math.sign(v) * Math.abs(v) ** k; return skin(g, S.map(([z, y, h, w]) => { const r = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; r.push([pw(Math.cos(a), e) * w, y + pw(Math.sin(a), e) * h, z]); } return r; }), c, em, ax, [0, S[S.length >> 1][1]]); };
/** a panel that follows a curve: rows of [y, z] from top to bottom, half width w(t), wrapped backwards by k at the edges */
export const apron = (g, L, w, k, c, ax, back) => { const R = L.map(([y, z], i) => [-1, -.8, -.4, 0, .4, .8, 1].map(u => [u * w(i / (L.length - 1)), y, z - k * u * u])); skin(g, R, c, 0, ax, [0, .7, -.4]); if (back) skin(g, R.map(r => r.map(p => [p[0] * .97, p[1], p[2] - .012])), back, 0, [0, 2], [0, .7, 3]); };
export const guard = (g, z, R, a0, a1, w, c, ax) => skin(g, Array.from({ length: 9 }, (_, i) => { const a = a0 + (a1 - a0) * i / 8, s = w * Math.sin((i + 1.4) / 10.8 * Math.PI) ** .35; return [-1, -.7, 0, .7, 1].map(u => [u * s, .25 + Math.sin(a) * (R - .035 * u * u), z + Math.cos(a) * (R - .035 * u * u)]); }), c, 0, ax, [0, .25, z]);
/** scooter for parked rows and traffic; paint in slot 1. up: somebody's riding it, so the stand is folded away */
export function parkedGeo(up) {
  const g = new GB(), P = [1, 0], w = [1, 1, 1], K = col('#141518'), C = col(CHR), MET = [0, 1], DULL = [0, 2]; g.bs = 1;
  for (const z of [-.62, .7]) { g.geo(new THREE.TorusGeometry(.185, .062, 6, 16), M(0, .245, z, 0, Math.PI / 2, 0, 1, 1, .9), K, 0, DULL); g.geo(new THREE.CylinderGeometry(.13, .13, .05, 12), M(0, .245, z, 0, 0, Math.PI / 2), col('#7f868e'), 0, MET); g.geo(new THREE.CylinderGeometry(.045, .045, .11, 8), M(0, .245, z, 0, 0, Math.PI / 2), K, 0, DULL); }
  pod(g, [[-1.02, .73, .02, .03], [-.98, .72, .07, .1], [-.86, .7, .13, .155], [-.6, .665, .165, .18], [-.34, .62, .18, .175], [-.16, .55, .19, .15], [-.05, .46, .16, .12], [-.0, .42, .02, .04]], w, P); pod(g, [[-.96, .85, .012, .06], [-.9, .85, .045, .125], [-.66, .845, .055, .145], [-.42, .81, .045, .14], [-.2, .8, .05, .12], [-.06, .77, .04, .08], [-.02, .76, .01, .03]], K, DULL, 0, 8, .7);
  g.cube(0, .3, .17, .3, .06, .48, w, 0, P); g.cube(0, .335, .17, .24, .012, .42, K, 0, DULL); for (const s of [-1, 1]) g.cube(s * .152, .3, .17, .012, .024, .46, C, 0, MET);
  apron(g, [[1.03, .5], [.94, .535], [.8, .57], [.62, .59], [.46, .565], [.32, .47], [.29, .4]], t => .135 + .08 * Math.sin(Math.min(1, t * 1.5) * 1.5), .09, w, P, col('#1d1f24')); guard(g, .7, .325, .1, 2.5, .085, w, P); for (const s of [-1, 1]) g.limb([s * .06, .25, .7], [s * .05, .62, .56], .02, .024, C, 0, MET, 5);
  g.geo(new THREE.SphereGeometry(.15, 10, 7), M(0, 1.06, .46, .15, 0, 0, 1.05, .72, .82), w, 0, P); g.limb([-.32, 1.09, .37], [.32, 1.09, .37], .017, .017, K, 0, DULL, 5); g.geo(new THREE.SphereGeometry(.07, 8, 6), M(0, 1.06, .555, 0, 0, 0, 1.25, .8, .5), col('#dfe9ef'), .18); g.cube(0, 1.145, .4, .13, .02, .08, col('#10141a'), 0, MET);
  for (const s of [-1, 1]) { g.limb([s * .2, 1.1, .39], [s * .3, 1.3, .35], .007, .007, C, 0, MET, 3); g.geo(new THREE.SphereGeometry(.055, 7, 5), M(s * .31, 1.33, .35, 0, 0, 0, 1.15, .75, .4), K, 0, DULL); g.geo(new THREE.SphereGeometry(.028, 6, 4), M(s * .2, .93, .53, 0, 0, 0, 1.4, .7, .6), col('#ff9a1a'), .35); }
  g.geo(new THREE.SphereGeometry(.06, 8, 5), M(0, .74, -.985, 0, 0, 0, 1.7, .62, .55), col('#c8281e'), .25); g.cube(0, .54, -.93, .2, .12, .01, col('#f0f0ec'), 0, DULL); g.limb([0, .66, -.8], [0, .53, -.922], .05, .02, K, 0, DULL, 4); g.limb([.15, .3, -.4], [.17, .33, -.9], .034, .045, col('#5a5f66'), 0, MET, 7); g.limb([.1, .3, -.2], up ? [.12, .25, -.46] : [.16, .04, -.26], .013, .013, C, 0, MET, 4); g.cube(-.13, .3, -.48, .08, .15, .36, K, 0, DULL);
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
export function trafficScooterGeo(who) { const bx = who ? null : FLEET.box;
  const g = new GB(), src = parkedGeo(1); g.geo(src, M()); // copy, then restore its colours
  const n = src.attributes.position.count, c = src.attributes.aCol.array, x = src.attributes.aX.array; for (let i = 0; i < n * 4; i++) g.cl[i] = c[i]; for (let i = 0; i < n * 2; i++) g.x[i] = x[i];
  put(g, { shirt: bx ? bx[1] : '#3d4a5e', wear: 'jacket', lid: 'paint', ...who }, 0, .1, -.17, AT.bike);
  if (bx) { const b = col(bx[0]), k = col('#1d1f23'); g.cube(0, 1.12, -.86, .44, .42, .42, b, .06); g.cube(0, 1.335, -.86, .46, .03, .44, k); g.cube(0, 1.13, -1.074, .3, .1, .006, col('#f4f4ee'), .25); g.cube(0, .89, -.86, .3, .04, .36, k); for (const s of [-1, 1]) g.cube(s * .223, 1.13, -.86, .006, .1, .3, col('#f4f4ee'), .15); } g.cube(0, 1.05, .6, .13, .06, .02, col('#fff6dc'), 7); g.cube(0, .74, -1.02, .18, .04, .02, col('#ff2a1a'), 4);
  return g.build();
}

/** the player's scooter: returns a group with moving parts */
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

// Shadows thrown by the lamps: everybody near a street lamp, or under the lights of a room, has one, and it swings round as they walk past.
import { THREE } from './core.js';
import { VERT, U } from './render.js';
import { coarse } from './bodywork.js';

const N = 8; export const LP = { value: Array.from({ length: N }, () => new THREE.Vector3(0, -99, 0)) }, LR = { value: 15 }, LA = { value: .4 }, DAY = { value: 0 };
const ZERO = Array.from({ length: 4 }, () => new THREE.Vector4()), WIN = { uWn: { value: ZERO }, uWp: { value: ZERO }, uWz: { value: new THREE.Vector3(1, 1, 1) }, uWk: { value: 0 }, uAirM: { value: new THREE.Matrix4() } }; // the windows of the room you're in
const mats = {}, mat = k => mats[k] ||= new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp, uniforms: { uTime: U.uTime, uLP: LP, uLR: LR, uLA: LA, uSD: U.uSD, uSunS: U.uSunS, uSunK: U.uSunK, uLMR: U.uLMR, uDayS: DAY, ...WIN },
  defines: { COLONLY: 1, CAST: 1, LAK: '2.7', ...(k > 0 ? { PERSON: 1 } : {}), ...(k > 1 ? { POSE: 1 } : {}) }, vertexShader: VERT, fragmentShader: 'uniform float uLA;varying vec2 vS;void main(){float a=uLA*vS.x*(1.-vS.y*.62);if(a<.012)discard;gl_FragColor=vec4(0.,0.,.012,a);}', side: THREE.DoubleSide,
});
/** a shadow for this mesh. k: 0 anything, 1 people without joints, 2 people with */
export function cast(m, k = 0, geo = k || m.geometry.index.count < 5000 ? m.geometry : coarse(m.geometry.from || m.geometry, .06)) {
  const s = m.isInstancedMesh ? new THREE.InstancedMesh(geo, mat(k), 1) : new THREE.Mesh(geo, mat(k)); if (m.isInstancedMesh) { s.instanceMatrix = m.instanceMatrix; s.count = 0; many.push([m, s]); } s.frustumCulled = m.frustumCulled; s.renderOrder = 3; s.layers.set(1); m.add(s); m.cast = s; return s;
}
const many = []; const l = [];
/** which eight lights matter just now. lamps: [x, y, z]. R: the room you are in */
export function lights(cam, lamps, R, night) {
  for (const [m, s] of many) s.count = m.count; const c = cam.position; l.length = 0;
  const air = R?.sky || R?.air, day = U.uSun.value > .25; if (R?.built?.g && R.built.mat && !R.open && !R.street && !(air && day)) { const u = R.built.mat.uniforms, n = u.uLn.value, z = u.uSz.value, g = R.built.g; for (let i = 0; i < n.x; i++) for (let j = 0; j < n.y; j++) { const v = new THREE.Vector3(z.x * (i + .5) / n.x, z.z - .1, -z.y * (j + .5) / n.y).applyMatrix4(g.matrixWorld); l.push([(v.x - c.x) ** 2 + (v.z - c.z) ** 2, v.x, v.y, v.z]); } LR.value = 5.5; LA.value = .3 * u.uOn.value; DAY.value = 0; if (u.uWk?.value > 0 && U.uSun.value > .05) { DAY.value = 2; LA.value = .3; for (const k in WIN) WIN[k].value = u[k].value; } }
  else { for (const p of lamps) { const d = (p[0] - c.x) ** 2 + (p[2] - c.z) ** 2; if (d < 3600) l.push([d, ...p]); } LR.value = 15; DAY.value = day ? 1 : 0; LA.value = DAY.value ? .52 * U.uSun.value * (1 - U.uRain.value * .9) : .62 * night; }
  l.sort((a, b) => a[0] - b[0]); for (let i = 0; i < N; i++) l[i] ? LP.value[i].set(l[i][1], l[i][2], l[i][3]) : LP.value[i].set(0, -99, 0);
}

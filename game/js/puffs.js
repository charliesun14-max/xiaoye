// Smoke, spray, foam and dust: soft round clouds in one draw call each. up: they face you. flat: they lie on the water.
import { THREE } from './core.js';
import { U } from './render.js';

const N = 220;
class Set1 {
  constructor(scene, flat) {
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const at = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; this.A = at('iP', 4); this.B = at('iC', 4); g.instanceCount = N; this.p = Array.from({ length: N }, () => ({ t: 0 })); this.i = 0;
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uNoise: U.uNoise, uNight: U.uNight, uAT: U.uAT, uCityGlow: U.uCityGlow },
      vertexShader: `attribute vec4 iP;attribute vec4 iC;varying vec2 v;varying vec4 c;varying float r;void main(){v=uv-.5;c=iC;r=fract(iP.x*.37+iP.z*.71);vec3 p=iP.xyz;${flat ? 'p.xz+=position.xy*iP.w;p.y+=.0;vec4 w=viewMatrix*vec4(p,1.);' : 'vec4 w=viewMatrix*vec4(p,1.);w.xy+=position.xy*iP.w;'}gl_Position=projectionMatrix*w;if(iC.a<=.001)gl_Position=vec4(2.,2.,2.,1.);}`,
      fragmentShader: `uniform sampler2D uNoise;uniform vec3 uAT,uCityGlow;varying vec2 v;varying vec4 c;varying float r;void main(){float d=length(v)*2.;float n=texture2D(uNoise,v*.35+r).r*.75+texture2D(uNoise,v*.9-r).g*.45;float a=smoothstep(1.,.15,d+(n-.55)*${flat ? '1.1' : '.7'})*c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb*(.35+uAT*1.4+uCityGlow*.8),a);}`,
    });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.layers.set(1); this.m.renderOrder = flat ? 3 : 9; scene.add(this.m);
  }
  add(x, y, z, vx, vy, vz, s, grow, T, a, c) { const p = this.p[this.i = (this.i + 1) % N]; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.s = s; p.g = grow; p.T = p.t = T; p.a = a; p.c = c; }
  step(dt) { let any = 0; for (let i = 0; i < N; i++) { const p = this.p[i], a = this.A.array, b = this.B.array, j = i * 4; if (p.t <= 0) { b[j + 3] = 0; continue; } any = 1; p.t -= dt; const f = Math.exp(-1.6 * dt); p.vx *= f; p.vz *= f; p.vy *= Math.exp(-.8 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s += p.g * dt; const k = Math.max(0, p.t / p.T); a[j] = p.x; a[j + 1] = p.y; a[j + 2] = p.z; a[j + 3] = p.s; b[j] = p.c[0]; b[j + 1] = p.c[1]; b[j + 2] = p.c[2]; b[j + 3] = p.a * Math.min(1, k * 1.6) * Math.min(1, (1 - k) * 9 + .2); } this.m.visible = !!any; if (any) this.A.needsUpdate = this.B.needsUpdate = true; }
}
export class Puffs {
  constructor(scene) { this.up = new Set1(scene, 0); this.flat = new Set1(scene, 1); }
  step(dt) { this.up.step(dt); this.flat.step(dt); }
}

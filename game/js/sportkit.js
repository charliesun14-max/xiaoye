// Two things every game needs under its players: soft shadows, and the ring round whoever you are.
import { THREE, col } from './core.js';
import { LOOK } from './arena.js';
import { U } from './render.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** n soft dark patches that lie on the floor of g at height y. start(), put(...), end() once a frame */
export function blobs(n, g, y = .052) {
  const q = new THREE.PlaneGeometry(1, 1); q.rotateX(-Math.PI / 2); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 v;varying float k;void main(){v=uv*2.-1.;k=instanceMatrix[1].x;vec4 p=vec4(position,1.);mat4 M=instanceMatrix;M[1].x=0.;gl_Position=projectionMatrix*modelViewMatrix*M*p;}', fragmentShader: 'varying vec2 v;varying float k;void main(){float d=dot(v,v);gl_FragColor=vec4(0.,0.,.01,k*exp(-d*2.6)*(1.-smoothstep(.7,1.,d)));}' }), s = new THREE.InstancedMesh(q, m, n), M = new THREE.Matrix4(); s.frustumCulled = false; s.count = 0; g.add(s); let i = 0;
  s.start = () => { i = 0; }; s.put = (x, z, w, l, a, k) => { if (i >= n) return; const c = Math.cos(a), e = Math.sin(a); M.set(c * w, k, e * l, x, 0, 1, 0, y, -e * w, 0, c * l, z, 0, 0, 0, 1); s.setMatrixAt(i++, M); }; s.end = () => { s.count = i; s.instanceMatrix.needsUpdate = true; }; return s;
}
/** the ring under your feet, and a smaller one under whoever would get the ball */
export function halo(g, y = .06) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: V(...col(LOOK[2])) }, uTime: U.uTime, k: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float uTime,k;varying vec2 v;void main(){float r=length(v),w=fwidth(r)*1.2;float o=smoothstep(.08+w,.08,abs(r-.82));float p=smoothstep(.95,.5,r)*.16;gl_FragColor=vec4(c*1.5,(o+p)*k);}' }), q = new THREE.PlaneGeometry(1.15, 1.15); q.rotateX(-Math.PI / 2);
  const a = new THREE.Mesh(q, m), b = new THREE.Mesh(q, m.clone()); b.material.uniforms.c.value = V(1, 1, 1); b.material.uniforms.uTime = U.uTime; b.scale.setScalar(.8); a.position.y = y; b.position.y = y - .004; a.visible = b.visible = false; g.add(a, b); return [a, b];
}

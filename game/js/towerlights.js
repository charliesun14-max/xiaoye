// The light show on the towers across the river in Shanghai: a line of neon at every storey, and colors that run up, around and through them all night.
// Each tower wears a thin shell a hand outside its walls. The lines are worked out per pixel, so from far away they melt into a glow and never flicker.
import { THREE, TAU, lerp } from './core.js';
import { U } from './render.js';
import { PEARL, GOLD, GATE, SPIRAL } from './pudongplan.js';

const FH = 4.2, C = c => new THREE.Color(c);
/** outlines, the same ones land_shanghai.js builds with. Every part: [y0, y1, steps, ring(t)] */
const oct = w => { const a = w / 2, b = w * .32; return [[-b, -a], [b, -a], [a, -b], [a, b], [b, a], [-b, a], [-a, b], [-a, -b]]; };
const PARTS = {
  gold: (() => { const h = [26, 23, 20, 17, 14.5, 12, 9.5, 7, 5.5, 4, 3, 2.5], out = []; let y = 0, w = 22; h.forEach((q, i) => { const W = w; out.push([i ? y : 7, y + q - .55, 1, () => oct(W)]); y += q; w *= i < 7 ? .965 : .8; }); return out; })(),
  gate: [[0, 168, 38, t => { const a = 11.5, c = lerp(a, a * .06, t * .84); return [[-a, -c], [a, -c], [a, c], [-a, c]]; }], [193.2, 200, 1, () => [[-11.5, -2.7], [11.5, -2.7], [11.5, 2.7], [-11.5, 2.7]]]],
  spiral: [[0, 256, 88, t => { const r = lerp(17.5, 8.6, Math.pow(t, .82)), a = t * 2.1; return Array.from({ length: 12 }, (_, i) => { const q = i / 12 * TAU, k = 1 + .1 * Math.cos(q * 3) - (i === 0 ? .13 : 0); return [Math.cos(q + a) * r * k, Math.sin(q + a) * r * k]; }); }]],
};
/** a ball, for the beads of the Pearl */
const bead = (y, r) => [y - r * .93, y + r * .93, 14, t => { const v = (t * 2 - 1) * .93, R = Math.sqrt(1 - v * v) * r; return Array.from({ length: 28 }, (_, i) => [Math.cos(i / 28 * TAU) * R, Math.sin(i / 28 * TAU) * R]); }];
PARTS.pearl = [bead(41.76, 11.72), bead(110.78, 10.56)];

const VERT = 'attribute vec2 aP;varying vec2 p;varying vec3 w,n;void main(){p=aP;n=normal;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}';
const FRAG = `uniform vec3 A,B,uFC;uniform float uTime,uNight,uFD,uRain,k,cols,fh,seed;varying vec2 p;varying vec3 w,n;
float H(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  float s=p.y/fh,px=max(fwidth(p.y),1e-4),d=abs(fract(s+.5)-.5)*fh,W=.1,T=uTime+seed;
  float L=mix(clamp((W-d)/px+.5,0.,1.),2.*W/fh,smoothstep(.45,1.1,px/fh*2.));
  // three shows, one after the other: a wave going up, a ribbon going round, and rows that light up like a level meter
  float q=T/16.,m=mod(floor(q),3.),f=smoothstep(0.,.08,fract(q))*(1.-smoothstep(.92,1.,fract(q)));
  float a=pow(.5+.5*sin(p.y*.07-T*1.7),6.),b=pow(.5+.5*sin(p.x*6.2832*2.+p.y*.055-T*1.1),5.),e=step(p.y,k*(.35+.6*abs(sin(T*1.3+floor(p.x*6.)*1.7)*sin(T*.7+floor(p.x*6.)))));
  float z=(m<.5?a:m<1.5?b:e*.75)*f;
  vec3 c=mix(A,B,.5+.5*sin(p.y*.021+p.x*6.2832-T*.35));
  // a window here and there goes bright and fades again
  vec2 g=vec2(p.x*cols,s),gw=fwidth(g),r=fract(g),id=floor(g);float h=H(id),on=pow(max(0.,sin(T*(.3+h)+h*80.)),24.);
  float cell=smoothstep(.12,.2,r.x)*(1.-smoothstep(.8,.88,r.x))*smoothstep(.2,.28,r.y)*(1.-smoothstep(.74,.82,r.y))*(1.-smoothstep(.3,.7,max(gw.x,gw.y)));
  float D=length(w-cameraPosition),F=exp(-D*uFD*(1.+uRain*.9)),v=.5+.5*abs(dot(normalize(n),normalize(cameraPosition-w)));
  vec3 O=c*L*(.55+2.4*z)*v+c*z*.085*v+mix(c,vec3(1.),.35)*cell*on*.9;
  gl_FragColor=vec4(O*mix(.12,1.,uNight)*F,1.);}`;

function shell(parts) {
  const P = [], N = [], Q = [], I = []; for (const [y0, y1, n, ring] of parts) for (let j = 0; j < n; j++) { const A = ring(j / n), B = ring((j + 1) / n), a = lerp(y0, y1, j / n), b = lerp(y0, y1, (j + 1) / n), K = A.length, out = ([x, z]) => { const r = Math.hypot(x, z) || 1, k = 1.028 + .12 / r; return [x * k, z * k]; };
    for (let i = 0; i < K; i++) { const k = (i + 1) % K, p = [out(A[i]), out(A[k]), out(B[k]), out(B[i])], v = P.length / 3, nx = p[1][1] - p[0][1], nz = p[0][0] - p[1][0], l = Math.hypot(nx, nz) || 1, s = nx * (p[0][0] + p[1][0]) + nz * (p[0][1] + p[1][1]) > 0 ? 1 : -1; p.forEach(([x, z], q) => { P.push(x, q < 2 ? a : b, z); N.push(nx / l * s, 0, nz / l * s); Q.push((i + (q === 1 || q === 2 ? 1 : 0)) / K, q < 2 ? a : b); }); s > 0 ? I.push(v, v + 2, v + 1, v, v + 3, v + 2) : I.push(v, v + 1, v + 2, v, v + 2, v + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I); return g;
}
export function towerLights(scene) {
  const out = []; for (const [key, at, A, B, k, cols, fh, seed] of [['gold', GOLD, '#ffb43a', '#ff5a1a', 168, 40, FH, 0], ['gate', GATE, '#3aa8ff', '#c8f0ff', 200, 28, FH, 21], ['spiral', SPIRAL, '#1ff0c8', '#a050ff', 256, 48, FH, 37], ['pearl', PEARL, '#ff3a90', '#5ac8ff', 124, 56, 1.5, 9]]) {
    const m = new THREE.Mesh(shell(PARTS[key]), new THREE.ShaderMaterial({ uniforms: { A: { value: C(A) }, B: { value: C(B) }, k: { value: k }, cols: { value: cols }, fh: { value: fh }, seed: { value: seed }, uTime: U.uTime, uNight: U.uNight, uFD: U.uFD, uFC: U.uFC, uRain: U.uRain }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    m.position.set(at[0], 0, at[1]); m.name = 'lights on the ' + key; m.renderOrder = 2; scene.add(m); out.push(m);
  }
  return out;
}

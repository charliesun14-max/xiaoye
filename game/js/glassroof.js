// The glass roof over the open middle of the mall: the sky in it, and by day the sun that comes down through it. What the sun does on the floors is in winlight.js (dome).
import { THREE } from './core.js';
import { U } from './render.js';
import { CARE } from './lean.js';

/** quads: [x0, z0, x1, z1] of glass, y: how high. V: from x, to x, from z, to z of the opening, y0: the lowest floor, fh: from one floor to the next, c: from a floor to its ceiling. All of it out in the world */
export function glassRoof(scene, quads, y, V, y0, fh, c) {
  const p = [], ix = []; for (const [a, b, d, e] of quads) { const n = p.length / 3; p.push(a, y, b, d, y, b, d, y, e, a, y, e); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const sky = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uZen: U.uZen, uHor: U.uHor, uCityGlow: U.uCityGlow, uNoise: U.uNoise, uTime: U.uTime, uSun: U.uSun, uNight: U.uNight }, vertexShader: 'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vW;uniform vec3 uZen,uHor,uCityGlow;uniform sampler2D uNoise;uniform float uTime,uSun,uNight;void main(){vec3 d=normalize(vW-cameraPosition);vec2 q=d.xz/max(d.y,.12)*.16+uTime*.0011;float f=texture2D(uNoise,q).r*.6+texture2D(uNoise,q*2.7+.3).g*.4,k=smoothstep(.46,.72,f);
      vec3 s=mix(uHor,uZen,smoothstep(.05,.85,d.y)),day=mix(mix(uHor,uZen,smoothstep(-.1,.5,d.y))*.86,vec3(1.08,1.08,1.06),k*.8),eve=s+uCityGlow*(.12+.5*k);gl_FragColor=vec4(mix(eve,day,uSun),1.);}` })); sky.matrixAutoUpdate = false; scene.add(sky);
  // sheets of light through every row of panes, both ways, each as wide as the opening
  const N = CARE ? 4 : 7, a = [], jx = []; for (const w of [0, 1]) for (let i = 0; i < N; i++) { const n = a.length / 4, s = (i + .5) / N; for (const [u, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) a.push(w ? s : u, t, w ? u : s, w); jx.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const h = new THREE.BufferGeometry(); h.setAttribute('q', new THREE.Float32BufferAttribute(a, 4)); h.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(a.length / 4 * 3), 3)); h.setIndex(jx); h.boundingSphere = new THREE.Sphere(new THREE.Vector3((V[0] + V[1]) / 2, (y + y0) / 2, (V[2] + V[3]) / 2), 24);
  const B = `uniform vec3 uSD;uniform vec4 uV;uniform vec4 uY;uniform float uSun;varying vec3 vW;varying float vK;`;
  const sun = new THREE.Mesh(h, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uSD: U.uSD, uSC: U.uSC, uSun: U.uSun, uNoise: U.uNoise, uTime: U.uTime, uV: { value: new THREE.Vector4(...V) }, uY: { value: new THREE.Vector4(y, y0, fh, c) } },
    vertexShader: B + `attribute vec4 q;void main(){vec3 T=normalize(vec3(uSD.x,uSD.y*2.1,uSD.z));vec3 a=vec3(mix(uV.x,uV.y,q.x),uY.x,mix(uV.z,uV.w,q.z));a-=T*((uY.x-uY.y)/T.y)*q.y;vW=a;vec3 n=normalize(cross(T,q.w>.5?vec3(0.,0.,1.):vec3(1.,0.,0.))),v=normalize(cameraPosition-a);vK=abs(dot(n,v));gl_Position=uSun<.02?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(a,1.);}`,
    fragmentShader: B + `uniform vec3 uSC;uniform sampler2D uNoise;uniform float uTime;void main(){vec3 T=normalize(vec3(uSD.x,uSD.y*2.1,uSD.z));float up=(uY.x-vW.y)/T.y;vec2 g=vW.xz+T.xz*up,z=vec2(uV.y-uV.x,uV.w-uV.z)/7.;
      float ce=uY.y+uY.z*floor((vW.y-uY.y)/uY.z)+uY.w;vec2 o=vW.xz+T.xz*max(ce-vW.y,0.)/T.y,i=smoothstep(uV.xz-.05,uV.xz+.3,o)*(1.-smoothstep(uV.yw-.3,uV.yw+.05,o));vec2 r=(g-uV.xz)/z,m=abs(fract(r+.5)-.5)*z;float s=.12+up*.02;
      float k=i.x*i.y*smoothstep(0.,s+.2,m.x)*smoothstep(0.,s+.2,m.y),d=texture2D(uNoise,floor(r)*.137+.05).r,e=texture2D(uNoise,vW.xz*.05+vec2(vW.y*.03-uTime*.006,uTime*.004)).g;
      k*=(.12+1.25*smoothstep(.42,.66,d))*(.5+e)*exp(-up*.055)*smoothstep(.1,.6,vK)*smoothstep(1.2,5.,distance(vW,cameraPosition))*uSun;gl_FragColor=vec4(uSC*vec3(1.,.93,.8)*k*.013*${(7 / N).toFixed(2)},0.);}` })); sun.matrixAutoUpdate = false; sun.renderOrder = 6; scene.add(sun); return { sky, sun };
}

// The rest of the traffic. Real cars only drive within a couple of hundred meters of you (sim.js). Past that, and in the streets past the edge of the map,
// this draws nothing but their lights: white coming toward you, red going away, and the pale patch on the road in front. The graphics card moves them, so they cost next to nothing.
import { THREE, rng, smooth } from './core.js';
import { U } from './render.js';
import { VR, HR, BRIDGE, W0, E0, MARKET } from './plan.js';
import { MAP } from './maps.js';
import { LANES } from './sim.js';
import { CITY } from './where.js';
import { OPEN } from './pudongplan.js';

const HEAD = `attribute vec4 iP,iQ;attribute vec2 iR;uniform float uTime,uNight,uRain,uFD,uMany,uNear;uniform vec4 uBr;varying vec3 c;`, GO = `
  float L=iQ.y-iQ.x,t=mod(iP.x+iP.z*uTime,L),s=iQ.z>0.?iQ.x+t:iQ.y-t,dir=iQ.z; vec3 h=iQ.w>.5?vec3(dir,0.,0.):vec3(0.,0.,dir);
  vec3 p=iQ.w>.5?vec3(s,.6,iP.y):vec3(iP.y,.6,s); if(uBr.w>0.&&iQ.w>.5&&p.x<uBr.x)p.y+=uBr.w*clamp(min((uBr.x-p.x)/(uBr.x-uBr.y),(p.x-uBr.z)/(uBr.x-uBr.y)),0.,1.);
  float d=distance(cameraPosition,p),k=smoothstep(uNear,uNear+14.,d-iR.x*34.)*step(iR.y,uMany)*smoothstep(0.,7.,t)*smoothstep(L,L-7.,t);`;
const VERT = HEAD + `varying vec2 q;
void main(){${GO} k*=exp(-d*uFD*(1.+uRain*.9))*uNight;
  int i=int(position.z); vec3 v=normalize(cameraPosition-p); float a=dot(v,h); q=position.xy; vec4 e;
  if(i==2){ vec3 w=p+h*(position.y*7.+8.5)+vec3(h.z,0.,-h.x)*position.x*2.6; w.y=p.y-.5; e=viewMatrix*vec4(w,1.); e.z+=.7; c=vec3(.36,.33,.27)*k*smoothstep(.02,.3,v.y); }
  else { p+=h*(i==0?2.1:-2.1); e=viewMatrix*vec4(p,1.); e.xy+=position.xy*max(i==0?1.3:1.1,d*(i==0?.0062:.0056)); e.z+=1.2; a=i==0?a:-a; c=(i==0?vec3(2.3,2.05,1.6):vec3(3.2,.14,.07))*k*(.3+.7*smoothstep(-.05,.6,a)); }
  gl_Position=k<=.004?vec4(2.,2.,2.,1.):projectionMatrix*e;
}`;
const FRAG = `varying vec2 q;varying vec3 c;void main(){float r=max(0.,1.-length(q));gl_FragColor=vec4(c*(r*r*.7+r*r*r*r*1.6),1.);}`;

/** and from high up, where you can make out the cars themselves, a plain shape under the lights */
const BODY = HEAD + `attribute vec3 normal2;varying float f;void main(){${GO} vec3 r=vec3(h.z,0.,-h.x); p.y-=.45; p+=r*position.x+vec3(0.,position.y,0.)+h*position.z; float z=fract(iR.x*7.3); vec3 b=z<.3?vec3(.62,.63,.66):z<.55?vec3(.05,.055,.07):z<.75?vec3(.75,.46,.05):z<.88?vec3(.3,.05,.06):vec3(.08,.14,.26); if(position.y>.85)b=mix(b,vec3(.03,.04,.06),step(normal2.y,.5));
  c=b*(.3+.45*normal2.y+.12*abs(normal2.x)); f=exp(-d*uFD*(1.+uRain*.9)); gl_Position=k<.5||d>420.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.); }`;
const box = (x, y0, y1, z0, z1, P, N) => { const F = [[[0, 1, 0], [[-x, y1, z0], [-x, y1, z1], [x, y1, z1], [x, y1, z0]]], [[1, 0, 0], [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]]], [[-1, 0, 0], [[-x, y0, z1], [-x, y1, z1], [-x, y1, z0], [-x, y0, z0]]], [[0, 0, 1], [[x, y0, z1], [x, y1, z1], [-x, y1, z1], [-x, y0, z1]]], [[0, 0, -1], [[-x, y0, z0], [-x, y1, z0], [x, y1, z0], [x, y0, z0]]]]; for (const [n, q] of F) for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i]); N.push(...n); } };

export class FarLights {
  constructor(scene) {
    const R = rng(77), P = [], Q = [], S = [], put = (h, a, b, lane, dir, v, gap) => { if (CITY === 'shanghai') for (const [x0, z0, x1, z1] of OPEN) { /* nobody drives across the plaza */ const [u0, u1, w0, w1] = h ? [x0, x1, z0, z1] : [z0, z1, x0, x1]; if (lane > w0 - 2 && lane < w1 + 2 && a < u1 && b > u0) { put(h, a, u0 - 6, lane, dir, v, gap); put(h, u1 + 6, b, lane, dir, v, gap); return; } } for (const q of MAP.gone || []) if (!h && Math.abs(lane - q[0]) < 18 && a < q[1]) a = q[1] + 13; if (b - a < 26) return; let s = R() * gap; for (; s < b - a; s += gap * (.35 + R() * R() * 2.6)) { P.push(s, lane, v, 0); Q.push(a, b, dir, h); S.push(R(), R()); } };
    const road = (r, h, a, b) => { const l = LANES(r); for (const dir of [1, -1]) l.forEach((o, i) => put(h, a, b, r.c + (h ? 1 : -1) * dir * o, dir, 10.5 + i * 1.4 + R(), r.w >= 20 ? 24 : 34)); };
    for (const [A, h] of [[VR, 0], [HR, 1]]) for (const r of A) for (const [a, b] of r.on) { let at = a; for (const [x, y] of [...(r.shut || []), [b, b]]) { if (x > at) road(r, h, at, Math.min(x, b)); at = Math.max(at, y); } }
    // the city past the edges stands in rows: something drives between every other two of them
    for (const [ax, az, bx, bz, st] of MAP.beyond) { let n = 0; for (let x = ax + st; x < bx; x += st) if (n++ % 2 === 0 && Math.abs(x) > 30) for (const d of [1, -1]) put(0, az, bz, x - st * .05 - d * .8, d, 9 + R() * 3, 30); n = 0; for (let z = az + st; z < bz; z += st) if (n++ % 2 === 0) for (const d of [1, -1]) put(1, ax, bx, z - st * .05 + d * .8, d, 9 + R() * 3, 30); if (ax < -30 && bx > 30) for (const d of [1, -1]) for (const o of [3, 7]) put(0, az, bz, -d * o, d, 12, 20); }
    const g = new THREE.InstancedBufferGeometry(), pos = [], ix = []; for (let i = 0; i < 3; i++) { pos.push(-1, -1, i, 1, -1, i, 1, 1, i, -1, 1, i); const v = i * 4; ix.push(v, v + 1, v + 2, v, v + 2, v + 3); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(P), 4)); g.setAttribute('iQ', new THREE.InstancedBufferAttribute(new Float32Array(Q), 4)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(new Float32Array(S), 2)); g.instanceCount = this.n = P.length / 4;
    const m = this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true, vertexShader: VERT, fragmentShader: FRAG, uniforms: { uTime: U.uTime, uNight: U.uNight, uRain: U.uRain, uFD: U.uFD, uMany: { value: 1 }, uNear: { value: 165 }, uBr: { value: BRIDGE ? new THREE.Vector4(BRIDGE.a, BRIDGE.b, BRIDGE.d, BRIDGE.top) : new THREE.Vector4() } } });
    this.m = new THREE.Mesh(g, m); this.m.name = 'far traffic'; this.m.frustumCulled = false; this.m.layers.set(1); this.m.renderOrder = 6; scene.add(this.m);
    const bg = new THREE.InstancedBufferGeometry(), bp = [], bn = []; box(.88, 0, .85, -2.2, 2.2, bp, bn); box(.72, .85, 1.35, -1.5, .7, bp, bn); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setAttribute('normal2', new THREE.Float32BufferAttribute(bn, 3)); for (const n of ['iP', 'iQ', 'iR']) bg.setAttribute(n, g.attributes[n]); bg.instanceCount = this.n;
    this.b = new THREE.Mesh(bg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: BODY, fragmentShader: 'uniform vec3 uFC;varying vec3 c;varying float f;void main(){gl_FragColor=vec4(mix(uFC,c*.5,f),1.);}', uniforms: { ...m.uniforms, uFC: U.uFC } })); this.b.name = 'far cars'; this.b.frustumCulled = false; scene.add(this.b);
  }
  /** fewer of them late at night, and none while you are inside with no view. From high up they start nearer, because a real car is only a dot from there */
  step(hour, on, y) { this.mat.uniforms.uNear.value = 165 - 60 * smooth(18, 60, y); this.b.visible = on && y > 24; this.m.visible = on && U.uNight.value > .05; this.mat.uniforms.uMany.value = hour < 23 ? 1 : Math.max(.42, 1 - (hour - 23) * .11); }
}

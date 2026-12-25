// What the ice rink is made of, as far as it moves: the ice, the marks that skates leave, the blades, the ice machine, a penguin on runners.
import { THREE, GB, col, TAU } from './core.js';
import { U } from './render.js';
import { ICE, SHELL, inside, lap, PARK } from './rinkplan.js';

export const TOP = .045, N = 12; // how high the ice is above the floor; how many people it can show a reflection of
const COLD = col('#bfe4ff'), HOT = col('#ff2f6e');
/** a sheet that shows what's over it: the ribs of light, the snowflake, the boards and whoever is standing on it. All of it is worked out, nothing is drawn twice */
export function sheet() {
  const n = 96, p = [0, 0, 0], ix = [], T = lap(0, 0)[4]; for (let i = 0; i < n; i++) { const q = lap(i / n * T, -.02); p.push(q[0], 0, q[1]); ix.push(0, i + 1, (i + 1) % n + 1); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setIndex(ix);
  const W = 72, H = 36, data = new Uint8Array(W * H), tex = new THREE.DataTexture(data, W, H, THREE.RedFormat, THREE.UnsignedByteType); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const u = { uTime: U.uTime, uN: U.uNoise, uW: { value: tex }, uA: { value: new THREE.Vector3(...COLD) }, uB: { value: new THREE.Vector3(...HOT) }, uP: { value: Array.from({ length: N }, () => new THREE.Vector4(0, 0, 0, 0)) }, uC: { value: Array.from({ length: N }, () => new THREE.Vector3()) }, uL: { value: Array.from({ length: N }, () => new THREE.Vector3()) } };
  const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -20, /* the room itself is drawn 12 nearer than it is */ uniforms: u, vertexShader: 'varying vec2 p;varying vec3 E;void main(){p=position.xz;E=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D uN,uW;uniform float uTime;uniform vec3 uA,uB;uniform vec4 uP[${N}];uniform vec3 uC[${N}],uL[${N}];varying vec2 p;varying vec3 E;
const vec2 HF=vec2(${ICE.L.toFixed(1)},${ICE.W.toFixed(1)});const float RC=${ICE.r.toFixed(1)};
float ins(vec2 q){vec2 a=abs(q)-(HF-RC);return RC-length(max(a,0.))-min(max(a.x,a.y),0.);}
float seg(vec2 q,vec2 a,vec2 b){vec2 d=b-a,e=q-a;return length(e-d*clamp(dot(e,d)/dot(d,d),0.,1.));}
float gl(float d,float s,float w){return w/s*exp(-d*d/(s*s));}
float flake(vec2 q,float R){float r=length(q),a=mod(atan(q.y,q.x+1e-5)+.5236,1.0472)-.5236;vec2 c=r*vec2(cos(a),abs(sin(a)));float d=seg(c,vec2(R*.08,0.),vec2(R,0.));d=min(d,seg(c,vec2(R*.34,0.),vec2(R*.464,R*.156)));d=min(d,seg(c,vec2(R*.56,0.),vec2(R*.734,R*.218)));return min(d,seg(c,vec2(R*.78,0.),vec2(R*.892,R*.14)));}
float cut(vec2 q,float k,float px){float f=abs(fract(q.y*k)-.5)/k;return smoothstep(px*1.1+.004,px*.2,f)*smoothstep(.05,.012,px);}
void main(){
 vec3 P0=vec3(p.x,0.,p.y),V=P0-E;float D=length(V);V/=max(D,.001);float nv=clamp(-V.y,.001,1.),px=fwidth(p.x)+fwidth(p.y);
 float wet=texture2D(uW,p/(HF*2.)+.5).r,n1=texture2D(uN,p*.06).r,n2=texture2D(uN,p*.37+.3).g,n3=texture2D(uN,p*1.7).r;
 float sc=0.;for(int i=0;i<3;i++){float a=float(i)*1.13+.4;mat2 M=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 q=M*p;q.y+=.5*sin(q.x*.31+float(i)*2.1)+.12*sin(q.x*1.3+float(i));sc+=cut(q,2.3+float(i)*.9,px)*smoothstep(.45,.75,texture2D(uN,q*.09+float(i)*.27).r);}
 float rough=mix(.026+.03*n2,.009,wet);vec3 R=vec3(V.x,nv,V.z);R.xz+=(vec2(n2,n3)-.5)*.022*(1.-wet)+(vec2(n1,n2)-.5)*.01;R=normalize(R);
 vec3 C=vec3(0.,4.5,1.1),ax=vec3(30.5,15.,19.5),o=(P0-C)/ax,d=R/ax;float a=dot(d,d),b=dot(o,d),c=dot(o,o)-1.,t=(-b+sqrt(max(b*b-a*c,0.)))/a;vec3 Q=P0+R*t;float h=clamp(Q.y/19.,0.,1.),s=.12+rough*t*.75;
 vec3 L=mix(vec3(.035,.055,.1),vec3(.06,.085,.15),h)+vec3(.20,.27,.36)*exp(-pow((Q.y-5.4)/1.7,2.));L=mix(L,vec3(.13,.075,.045),smoothstep(3.5,2.9,Q.y));
 float an=atan(-Q.x/30.,(Q.z-1.1)/19.),f=fract(an*2.2282+.5)-.5,rr=length(Q.xz)/25.;L+=mix(uA,uB,clamp(h*1.5-.5,0.,1.))*2.3*gl(f*11.2*rr,s,.11);
 L+=uA*2.*gl(Q.y-3.2,s,.09)+uB*1.7*gl(Q.y-13.5*(1.+.1257*sin(2.*an+.7)),s*1.3,.10);
 if(R.y>.04){float t2=12.55/R.y,s2=.05+rough*t2*.6;vec2 q=p+R.xz*t2;float k=flake(q,3.7);L+=(uA*2.+vec3(.4))*gl(k,s2,.075)*smoothstep(4.6,3.6,length(q));}
 float lh=max(length(R.xz),1e-4),w=0.;vec2 hd=R.xz/lh;for(int i=0;i<9;i++)w+=max(ins(p+hd*w),0.);float tb=w/lh,y=R.y*tb,e=.012+rough*tb*.45;
 vec3 bd=y<.2?vec3(.62,.42,.05):vec3(.50,.55,.60);bd=mix(bd,vec3(.05,.16,.6),smoothstep(.05,.02,abs(y-.757)));L=mix(L,bd*.8,smoothstep(1.06+e,1.06-e,y));vec2 bp=p+hd*w;L+=(fract(atan(bp.y,bp.x)*1.273)<.5?uA:uB)*2.4*gl(y-1.08,.03+e,.035);
 for(int i=0;i<${N};i++){vec4 g=uP[i];if(g.w<=0.)continue;vec2 v=g.xy-p;float t3=dot(v,R.xz)/(lh*lh);if(t3<0.||t3>tb)continue;float yy=R.y*t3-g.z;if(yy>g.w+.3)continue;float r=length(v-R.xz*t3),z=yy/g.w,wd=(z<.48?.15:z<.82?.2:.115),e3=.02+rough*t3*.7;float k=smoothstep(wd+e3,wd-e3,r)*smoothstep(g.w+e3,g.w-e3,yy)*step(0.,yy);L=mix(L,(z<.48?uL[i]:z<.82?uC[i]:vec3(.42,.27,.19))*.62,k);}
 float F=.12+.86*pow(1.-nv,2.1);F*=mix(.74,1.08,wet)*(1.-.45*min(sc,1.));
 vec3 I=mix(vec3(.075,.135,.20),vec3(.145,.225,.30),n1*.7+n2*.3)*(.78+.5*exp(-dot(p,p)/90.));I+=vec3(.075,.10,.12)*sc*(1.-wet*.9);I*=mix(1.,.72,wet);
 float r0=length(p),aa=max(px,.004),ln=smoothstep(.045+aa,.045,abs(r0-4.1))+smoothstep(.06+aa,.06,flake(p,3.3));ln+=smoothstep(.05+aa,.05,abs(abs(p.x)-6.2))*step(.5,1.);I=mix(I,vec3(.05,.17,.55),min(ln,1.)*.5);
 I*=.6+.4*smoothstep(-.02,.7,ins(p));gl_FragColor=vec4(mix(I,L,clamp(F,0.,.96)),1.);}` })); m.position.y = TOP; m.wet = { W, H, data, tex }; m.u = u; return m;
}
/** the cells of the wet map that the machine can reach, and how many there are */
export const CELLS = (() => { const l = []; for (let j = 0; j < 36; j++) for (let i = 0; i < 72; i++) if (inside(-ICE.L + .25 + i * .5, -ICE.W + .25 + j * .5) > .8) l.push(j * 72 + i); return l; })();

/** the lines that skates leave. add(x0, z0, x1, z1, how much), oldest ones go first */
export function marks(n = 1500) {
  const g = new THREE.InstancedBufferGeometry(), a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(n * 2).fill(-999), 2); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('a', a); g.setAttribute('b', b); g.instanceCount = 0; a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -60, uniforms: { uTime: U.uTime }, vertexShader: 'attribute vec4 a;attribute vec2 b;uniform float uTime;varying float k,v;vec4 pj(vec2 p){return projectionMatrix*modelViewMatrix*vec4(p.x,0.,p.y,1.);}void main(){vec2 d=normalize(a.zw-a.xy+vec2(1e-5)),q=vec2(-d.y,d.x),p=mix(a.xy,a.zw,position.x);float far=-(modelViewMatrix*vec4(p.x,0.,p.y,1.)).z;k=b.y*(1.-smoothstep(20.,70.,uTime-b.x))*smoothstep(26.,9.,far);v=position.y;vec4 C=pj(p);if(C.w>.3){vec4 E=pj(p+q*.008),T=pj(p+d*.02);vec2 as=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.),o=(E.xy/E.w-C.xy/C.w)*as,t=(T.xy/T.w-C.xy/C.w)*as,nr=normalize(vec2(-t.y,t.x)+vec2(1e-7));float L=abs(dot(o,nr)),h=max(L,.0028);k*=L/h;C.xy+=nr*h*position.y/as*C.w;}else C=pj(p+q*.008*position.y);gl_Position=C;if(k<.01)gl_Position=vec4(2.,2.,2.,1.);}', fragmentShader: 'varying float k,v;void main(){gl_FragColor=vec4(.72,.84,.92,min(1.,k*1.15)*max(0.,1.-v*v)*.8);}' })); m.frustumCulled = false; m.position.y = TOP + .004; m.renderOrder = 2; let i = 0, full = 0;
  m.add1 = (x0, z0, x1, z1, k) => { a.setXYZW(i, x0, z0, x1, z1); b.setXY(i, U.uTime.value, k); a.addUpdateRange?.(i * 4, 4); b.addUpdateRange?.(i * 2, 2); a.needsUpdate = b.needsUpdate = true; i = (i + 1) % n; if (!i) full = 1; g.instanceCount = full ? n : i; };
  m.wipe = (x, z, r) => { let hit = 0; for (let j = 0; j < g.instanceCount; j++) if (b.getY(j) > 0 && Math.hypot(a.getX(j) - x, a.getY(j) - z) < r) { b.setY(j, 0); hit = 1; } if (hit) { b.clearUpdateRanges?.(); b.needsUpdate = true; } }; m.onAfterRender = () => { a.clearUpdateRanges?.(); b.clearUpdateRanges?.(); }; return m;
}
/** two blades to a person. put(who, on or off) once a frame */
export function blades(n) {
  const g = new GB(), S = col('#cfdbe2'), D = col('#3a434c'); g.cube(0, -.034, .02, .009, .032, .3, S, .25); g.cube(0, -.02, .085, .02, .036, .045, D, 0); g.cube(0, -.02, -.06, .02, .036, .045, D, 0); const G = g.build(), m = new THREE.InstancedMesh(G, new THREE.ShaderMaterial({ uniforms: {}, vertexShader: 'attribute vec3 color;varying vec3 c,n;void main(){c=color;n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 c,n;void main(){gl_FragColor=vec4(c*(.42+.5*max(n.y,0.)+.45*abs(n.x)),1.);}' }), n * 2); m.frustumCulled = false; m.count = 0; let i = 0; const A = new THREE.Matrix4(), B = new THREE.Matrix4(), O = [];
  /** where a sole is, from the hip and the knee. s: 0 or 1 */
  m.sole = (V, s, o = O) => { const h = V?.[8 + s * 2] || 0, k = V?.[9 + s * 2] || 0; o[0] = s ? .093 : -.093; o[1] = .86 - (V?.[12] || 0) - .38 * Math.cos(h) - .48 * Math.cos(h + k); o[2] = -.38 * Math.sin(h) - .48 * Math.sin(h + k); o[3] = h + k; return o; };
  m.start = () => { i = 0; }; m.put = q => { if (i >= n * 2) return; q.updateMatrixWorld(); for (const s of [0, 1]) { const o = m.sole(q.A?.V, s); A.makeRotationX(o[3]).setPosition(o[0], o[1], o[2]); m.setMatrixAt(i++, B.multiplyMatrices(q.matrixWorld, A)); } }; m.end = () => { m.count = i; m.instanceMatrix.needsUpdate = true; }; if (!G.attributes.color) m.visible = false; return m;
}
/** a penguin on two runners, for people who can't skate yet */
export function penguin() { const g = new GB(), K = col('#1c222c'), W = col('#f0f2f4'), O = col('#ff9a2a'); g.ball(0, .4, 0, .24, K, 0, undefined, 1.2, 14); g.ball(0, .36, -.05, .22, W, .02, undefined, 1.2, 14); g.ball(0, .72, 0, .17, K, 0, undefined, 1, 14); g.ball(0, .7, -.05, .145, W, .02, undefined, 1, 12); g.ball(0, .7, -.2, .045, O, .1, undefined, 1, 8); for (const s of [-1, 1]) { g.ball(s * .07, .76, -.17, .024, K, 0, undefined, 1, 8); g.limb([s * .24, .5, 0], [s * .34, .3, -.04], .045, .03, K, 0, undefined, 6); g.limb([s * .15, .82, .06], [s * .26, .9, .16], .02, .02, O, .1, undefined, 6); g.cube(s * .14, .03, 0, .05, .05, .62, O, .05); g.limb([s * .13, .22, 0], [s * .14, .05, 0], .03, .03, O, 0, undefined, 6); } g.limb([-.26, .9, .16], [.26, .9, .16], .018, .018, O, .1, undefined, 6); return g; }
/** the ice machine: the bin for the snow in front, the driver up behind it, and the part that does the work at the back. Nose to +z */
export function machine() {
  const g = new GB(), B = col('#e8ecf0'), R = col('#d8264e'), D = col('#20262e'), S = col('#9aa6ae'), Y = col('#ffc83a');
  g.cube(0, .62, .05, 1.72, .5, 2.9, D, 0); g.cube(0, 1.12, .55, 1.86, .74, 1.86, B, 0); g.cube(0, .86, .55, 1.875, .12, 1.875, R, .08); for (const s of [-1, 1]) { g.cube(s * .945, 1.32, .55, .012, .03, 1.8, COLD, 2.6); g.cube(s * .945, .98, .55, .012, .02, 1.8, HOT, 2.4); } g.cube(0, 1.52, .55, 1.92, .07, 1.92, S, 0); g.cube(0, 1.562, .55, 1.6, .02, 1.6, col('#f4f8fb'), .06); g.cube(0, 1.18, 1.49, 1.3, .3, .02, R, .1);
  for (const s of [-1, 1]) { g.ball(s * .66, .92, 1.47, .085, col('#fff6e0'), 2.6, undefined, 1, 10); for (const z of [-.95, 1.02]) { g.geo(new THREE.CylinderGeometry(.31, .31, .24, 18), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(s * .82, .31, z), col('#15171b'), 0); g.geo(new THREE.CylinderGeometry(.15, .15, .25, 14), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(s * .82, .31, z), S, 0); } }
  g.cube(0, .98, -.92, 1.6, .22, .95, B, 0); g.cube(0, 1.16, -1.02, .5, .1, .46, D, 0); g.cube(0, 1.46, -1.25, .5, .56, .08, D, 0); g.limb([0, 1.08, -.52], [0, 1.62, -.62], .03, .03, D, 0, undefined, 8); g.geo(new THREE.TorusGeometry(.17, .02, 8, 20), new THREE.Matrix4().makeRotationX(-1.0).setPosition(0, 1.64, -.63), D, 0); g.cube(.42, 1.3, -.56, .3, .28, .12, D, 0); g.cube(.42, 1.32, -.625, .22, .16, .01, COLD, 1.4);
  for (const s of [-1, 1]) g.limb([s * .5, .7, -1.35], [s * .5, .3, -1.72], .04, .04, S, 0, undefined, 8); g.cube(0, .24, -1.75, 2.3, .34, .6, R, .06); g.cube(0, .43, -1.75, 2.32, .03, .62, S, 0); g.cube(0, .06, -2.02, 2.2, .1, .05, col('#e8dcc0'), 0); g.limb([.78, 1.05, -1.2], [.78, 2.12, -1.2], .02, .02, S, 0, undefined, 6); g.cyl(.78, 2.12, 2.17, -1.2, .07, .07, 12, D, 0); return g;
}
/** its gate: a piece of the boards on rails */
export function gate() { const g = new GB(), G = PARK.gate; g.cube(0, .51, 0, .14, 1.02, G * 2, col('#e6eef4'), .02); g.cube(0, .1, 0, .165, .2, G * 2, col('#f2c230'), 0); g.cube(0, .757, 0, .155, .035, G * 2, col('#2f6ae0'), 0); g.cube(0, 1.04, 0, .2, .045, G * 2, col('#cfd8de'), 0); g.cube(0, 1.075, 0, .05, .02, G * 2, HOT, 2.7); for (const s of [-1, 1]) g.cube(0, 1.8, s * G * .98, .05, 1.45, .04, col('#93a0aa'), 0); g.cube(0, 2.52, 0, .05, .035, G * 2, col('#93a0aa'), 0); return g; }
/** one half of the gate in front, its hinge at 0. It opens away from the ice */
export function leaf(w) { const g = new GB(); g.cube(w / 2, .51, 0, w, .96, .1, col('#e6eef4'), .02); g.cube(w / 2, .11, 0, w, .16, .12, col('#f2c230'), 0); g.cube(w / 2, .757, 0, w, .035, .115, col('#2f6ae0'), 0); g.cube(w / 2, 1.01, 0, w, .045, .15, col('#cfd8de'), 0); g.cube(w / 2, 1.045, 0, w, .02, .05, COLD, 2.7); g.cube(w - .1, .9, .08, .03, .12, .05, col('#8f989e'), 0); return g; }
/** the blocks that mark the inside of the race track */
export function cones(l) { const g = new GB(); g.cube(0, .022, 0, .16, .044, .08, col('#17181c'), 0); g.cube(0, .0465, 0, .1, .004, .03, HOT, 1.4); const m = new THREE.InstancedMesh(g.build(), null, l.length); m.frustumCulled = false; return m; }
export { SHELL, TAU };

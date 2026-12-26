// What a pool table looks like: cloth under a bar of light, sixteen balls that mirror it, a cue, and somebody bending over the rail to use one.
// A table's own space: x along it, z across, y up from the floor. The cloth is at TH.
import { THREE, GB, col, mul, clamp, lerp, damp, UVW } from './core.js';
import { CITY } from './where.js';
import { FONT, canvasTex } from './paint.js';
import { LOOK } from './arena.js';
import { CARE } from './lean.js';
import { posture } from './patrons.js';
import { put, grab } from './outkit.js';
import { BR, HX, HZ, HOLES, RAILS } from './poolplan.js';

const { sin, cos, abs, min, max, hypot: hyp, PI, sign, atan2 } = Math, V3 = THREE.Vector3, [NA, NB, NC] = LOOK;
/** cloth height, and how high the lamps hang over it */
export const TH = .785, LY = 1.06, OX = HX + .175, OZ = HZ + .175, LEN = 1.47, LX = [-.86, 0, .86];
const LOOKS = { taipei: ['#0a6674', '#161b24', '#1f8f9e'], seoul: ['#34329a', '#1b1628', '#5a58d8'], shanghai: ['#0d6a42', '#3c0c10', '#1a9a62'] }[CITY], CLOTH = col(LOOKS[0]), BODY = LOOKS[1];
export const COLORS = ['#f4f1e6', '#f2b90c', '#1a3fb8', '#d0202a', '#5a2590', '#ee6a12', '#0e7a3e', '#7a1420', '#15161a'];
export const tint = n => COLORS[n > 8 ? n - 8 : n];

// ================= the numbers =================
let NUM; const numbers = () => { if (NUM) return NUM; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#121216'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let n = 1; n < 16; n++) { const x = n % 4 * 128 + 64, y = (n >> 2) * 128 + 64, t = String(n); g.font = FONT.sans.replace('{}', n > 9 ? 70 : 86); if (!/\d+px/.test(g.font)) g.font = `900 ${n > 9 ? 70 : 86}px sans-serif`; g.fillText(t, x, y + 5); if (n === 6 || n === 9) g.fillRect(x - 24, y + 42, 48, 7); } return NUM = canvasTex(c, { srgb: true, mip: true }); };

// ================= light =================
const F3 = v => `vec3(${v.map(q => q.toFixed(4)).join(',')})`, F = v => v.toFixed(5);
const LIGHT = `
uniform vec4 uB[16]; uniform vec3 uEye; uniform float uK;
const vec3 CL=${F3(CLOTH)},NA=${F3(col(NA))},NB=${F3(col(NB))},LC=vec3(1.,.955,.87);
const float LY=${F(LY)},BR=${F(BR)};
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float li(vec3 p,vec3 n,float x){vec3 d=vec3(x,LY,0.)-p;float q=dot(d,d);d/=sqrt(q);return max(dot(n,d),0.)*max(d.y,0.)/(q*.72+.24);}
vec3 lit(vec3 p,vec3 n){return LC*1.08*(li(p,n,${F(LX[0])})+li(p,n,0.)+li(p,n,${F(LX[2])}))*uK;}
vec3 amb(vec3 n){return vec3(.05,.052,.066)*(.7+.3*n.y)+(NA*max(n.x*.6+.3,0.)+NB*max(-n.x*.6+.3,0.))*.05;}
vec3 env(vec3 p,vec3 r){
  if(r.y>.015){ vec2 q=p.xz+r.xz*(LY-p.y)/r.y; float a=0.; for(int i=-1;i<2;i++){ vec2 w=max(abs(q-vec2(float(i)*${F(LX[2])},0.))-vec2(.31,.075),0.); float d=length(w); a+=1.-smoothstep(0.,.05,d)+.08*exp(-d*5.); }
    float h=r.y/length(r); return LC*a*4.6*uK+(NA*smoothstep(-.1,.6,r.x)+NB*smoothstep(-.1,.6,-r.x))*(exp(-pow((h-.42)*22.,2.))*1.1+exp(-pow((h-.11)*16.,2.))*.35)+vec3(.018,.02,.03); }
  vec2 q=p.xz-r.xz*p.y/min(r.y,-.02); float in1=1.-smoothstep(-.02,.02,max(abs(q.x)-${F(HX)},abs(q.y)-${F(HZ)})); return mix(vec3(.012,.013,.02),CL*lit(vec3(q.x,0.,q.y),vec3(0.,1.,0.))*.9,in1);
}`;
const HOLE = `float hole(vec2 p){p=abs(p);return min(length(p-vec2(${F(HOLES[2][0])},${F(HOLES[5][1])}))-${F(.064)},length(p-vec2(0.,${F(HOLES[4][1])}))-${F(.06)});}`;
const tableMat = () => new THREE.ShaderMaterial({
  uniforms: { uB: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, uEye: { value: new V3() }, uK: { value: 1 } },
  vertexShader: `attribute vec4 aCol;attribute vec2 aX;varying vec3 vP,vN;varying vec4 vC;flat varying float vK;void main(){vP=position;vP.y-=${F(TH)};vN=normal;vC=aCol;vK=aX.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 vP,vN;varying vec4 vC;flat varying float vK;${LIGHT}${HOLE}
void main(){
  vec3 n=normalize(vN),p=vP,v=normalize(uEye-p); if(dot(n,v)<0.&&vK>3.5)n=-n; float k=vK; float ho=hole(p.xz); if((k==0.||k==1.||k==2.)&&n.y>.5&&ho<0.)discard;
  vec3 a=vC.rgb,c;
  if(k==1.||k==2.){
    // cloth: a weave you see from close by, a nap that catches the light, chalk where everybody breaks from
    a=CL; vec2 u=p.xz*620.; float fw=max(fwidth(u.x),fwidth(u.y)),wv=(h21(floor(u))-.5)*(1.-smoothstep(.25,.9,fw)); float cl=h21(floor(p.xz*9.))*.5+h21(floor(p.xz*23.+3.))*.5; a*=1.+wv*.22+(cl-.5)*.03; a+=vec3(.05,.08,.1)*smoothstep(.16,.0,length(vec2(p.x+${F(HX / 2)},p.z*.5)))*(.35+wv)*.5*step(k,1.5);
    float s[3]; s[0]=s[1]=s[2]=1.; float ao=1.;
    if(k==1.){ vec2 b=vec2(${F(HX)},${F(HZ)})-abs(p.xz); ao*=mix(.42,1.,smoothstep(-.012,.045,min(b.x,b.y)));
      float lw=fwidth(p.x)+1e-5,ln1=(1.-smoothstep(max(.0010-lw*.5,0.),.0010+lw,abs(p.x+${F(HX / 2)})))*.11*min(1.,.0026/lw); a=mix(a,vec3(.7),ln1); a=mix(a,vec3(.03),smoothstep(.0075,.006,length(p.xz-vec2(${F(HX / 2)},0.)))*.6); }
    else ao*=mix(.45,1.,smoothstep(-.002,.03,p.y));
    for(int i=0;i<16;i++){ vec4 b=uB[i]; if(b.w<.5)continue; vec2 q=p.xz-b.xz; float d2=dot(q,q); if(d2>.03)continue; float r2=BR*BR; ao*=1.-.9*pow(r2/(r2+d2),1.5); if(k==1.)for(int j=0;j<3;j++){ vec2 o=(b.xz-vec2((float(j)-1.)*${F(LX[2])},0.))*BR/(LY-BR); float w=1.+length(o)*9.; s[j]*=1.-(1.-smoothstep(BR*.35,BR*1.45*w,length(q-o)))*.94; } }
    vec3 L=LC*1.08*uK*(li(p,n,${F(LX[0])})*s[0]+li(p,n,0.)*s[1]+li(p,n,${F(LX[2])})*s[2]);
    float nv=max(dot(n,v),0.); c=a*(L*(.92+.35*pow(1.-nv,3.))+amb(n)*ao)*mix(1.,ao,.45);
    c*=mix(.25,1.,smoothstep(.0,.012,ho));
  } else {
    vec3 L=lit(p,n)*(p.y>.02?1.:smoothstep(-.3,.02,p.y)*.5); vec3 r=reflect(-v,n); float f=.045+.8*pow(1.-max(dot(n,v),0.),5.),me=k==3.?1.:0.;
    if(k==0.&&n.y>.5){ float cm=step(${F(HX - .055)},abs(p.x))*step(${F(HZ - .055)},abs(p.z))+step(abs(p.x),.105); if(cm>.5){a=vec3(.34,.35,.38);me=1.;} float ed=min(ho,.02)/.02; a*=mix(.5,1.,ed); }
    if(k==4.){ a*=smoothstep(-.12,.03,p.y); }
    c=a*(L*(1.-me*.6)+amb(n)*(p.y<-.1?.8:1.)); if(k==5.)c=a*(lit(p,n)*0.+amb(n)*1.6); if(k!=4.)c+=env(p,r)*mix(vec3(f),a*.9,me)*(p.y>.02?1.:.35);
  }
  c+=vC.rgb*vC.a; gl_FragColor=vec4(c,1.);
}` });
const ballMat = u => new THREE.ShaderMaterial({ defines: CARE ? {} : { FINE: 1 },
  uniforms: { ...u, map: { value: numbers() }, uP: { value: COLORS.slice(0, 9).map(c => new V3(...col(c))) } },
  vertexShader: `attribute float idn;varying vec3 vP,vO,vN;flat varying int vI;void main(){vO=position;vI=int(idn+.5);vec4 w=instanceMatrix*vec4(position*BR0,1.);vP=w.xyz;vN=mat3(instanceMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(w.x,w.y+${F(TH)},w.z,1.);}`.replace('BR0', F(BR)),
  fragmentShader: `varying vec3 vP,vO,vN;flat varying int vI;uniform sampler2D map;uniform vec3 uP[9];${LIGHT}
vec3 paint(vec3 o,int id){ int c=id>8?id-8:id; vec3 w=vec3(.86,.84,.76),b=uP[c]; float fw=fwidth(o.y)*1.2+.002; if(id==0){ vec3 q=abs(o); float m=max(q.x,max(q.y,q.z)); return mix(w,vec3(.62,.03,.04),smoothstep(.9915-fw*.12,.9915+fw*.12,m)); }
  vec3 a=id>8?mix(b,w,smoothstep(.5-fw,.5+fw,abs(o.y))):b; float d=length(o.yz); float in1=1.-smoothstep(.40-fw,.40+fw,d); if(in1>0.){ vec2 q=vec2(o.x>0.?-o.z:o.z,o.y)/.40*.5; q=q*.92+.5; vec2 cell=vec2(float(id%4),float(3-id/4)); vec3 t=textureGrad(map,(cell+clamp(q,.02,.98))*.25,dFdx(o.zy)*.28,dFdy(o.zy)*.28).rgb; a=mix(a,w*t,in1); } return a; }
void main(){
  vec3 n=normalize(vN),p=vP,v=normalize(uEye-p),o=normalize(vO),a=paint(o,vI); float nv=max(dot(n,v),0.),h=p.y; vec3 r=reflect(-v,n);
  float ao=mix(.3,1.,smoothstep(-.1,.75,n.y*.5+.5)); vec3 L=lit(p,n),bo=CL*lit(vec3(p.x,0.,p.z),vec3(0.,1.,0.))*max(.35-.65*n.y,0.)*.55*smoothstep(0.,.03,h+.004);
  vec3 e=env(p,r);
  #ifdef FINE
  { float t0=9.; int hit=-1; for(int i=0;i<16;i++){ vec4 b=uB[i]; if(b.w<.5||i==vI)continue; vec3 q=vec3(b.x,BR+b.y,b.z)-p; float d=dot(q,q); if(d>.35)continue; float m=dot(q,r); if(m<0.)continue; float z=BR*BR-d+m*m; if(z>0.){ float t=m-sqrt(z); if(t<t0){t0=t;hit=i;} } if(d<.02){ float g=max(dot(n,q)/sqrt(d),0.); ao*=1.-.55*g*BR*BR/d*2.; } }
    if(hit>=0){ vec4 b=uB[hit]; vec3 q=p+r*t0,m=(q-vec3(b.x,BR+b.y,b.z))/BR; int c=hit>8?hit-8:hit; vec3 k=hit==0?vec3(.86,.84,.76):hit>8?mix(uP[c],vec3(.86,.84,.76),.45):uP[c]; e=k*(lit(q,m)+amb(m))+vec3(.9)*pow(max(dot(reflect(r,m),vec3(0.,1.,0.)),0.),40.)*uK; } }
  #endif
  float f=.05+.75*pow(1.-nv,5.); vec3 c=a*(L*.9+amb(n)+bo)*ao+e*f*mix(.55,1.,ao); float s=.045*pow(max(dot(r,normalize(vec3(0.,LY,0.)-p)),0.),12.); c+=LC*s*uK; gl_FragColor=vec4(c,1.);
}` });

// ================= the table =================
let GEO; const table = () => {
  if (GEO) return GEO; const g = new GB(), y = v => TH + v, W = [1, 1, 1], q4 = (a, b, c, d, co, em, k) => g.quad(a, b, c, d, UVW, co, em, [k, 0]), body = col(BODY), dark = col('#07080c'), iw = .054;
  g.flat(-HX - .06, -HZ - .06, HX + .06, HZ + .06, y(0), UVW, W, 0, [1, 0]);
  // cushions: a nose the ball meets, cloth on top, and a slope under it
  for (const [x0, z0, x1, z1, soft] of RAILS) { if (soft) continue; const lon = abs(z0 - z1) < 1e-6, s = sign(lon ? z0 : x0), N = .037, TP = .043; const e = (x, z) => { // the back of the cushion, slanted by the cheek that belongs to this end
      if (lon) { const near = abs(abs(x) - .064) < 1e-4; return [x + sign(x) * (near ? -.0125 : .042), s * (HZ + iw)]; } return [s * (HX + iw), z + sign(z) * .042]; }; const A = [x0, z0], B = [x1, z1], Ab = e(x0, z0), Bb = e(x1, z1), dx = lon ? 0 : s * .009, dz = lon ? s * .009 : 0, up = (a, b, c, d) => { const n = (b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]); return n < 0 ? [a, b, c, d] : [b, a, d, c]; };
    q4(...up([A[0], y(N), A[1]], [B[0], y(N), B[1]], [Bb[0], y(TP), Bb[1]], [Ab[0], y(TP), Ab[1]]), W, 0, 2);
    const face = (a, b, c, d, nx, nz) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], 0, u[0] * v[1] - u[1] * v[0]]; return n[0] * nx + n[2] * nz > 0 ? q4(a, b, c, d, W, 0, 2) : q4(b, a, d, c, W, 0, 2); };
    face([A[0], y(N), A[1]], [B[0], y(N), B[1]], [B[0] + dx, y(0), B[1] + dz], [A[0] + dx, y(0), A[1] + dz], lon ? 0 : -s, lon ? -s : 0); for (const [P, Q] of [[A, Ab], [B, Bb]]) { const m = lon ? [sign(P[0] - (A[0] + B[0]) / 2), 0] : [0, sign(P[1])]; face([P[0], y(N), P[1]], [Q[0], y(TP), Q[1]], [Q[0], y(0), Q[1]], [P[0] + dx, y(0), P[1] + dz], ...m); } }
  // the frame, with the marks everybody aims by
  const ix = HX + iw, iz = HZ + iw, T1 = y(.045), b = .012; g.flat(-OX, iz, OX, OZ, T1, UVW, body, 0, [0, 0]); g.flat(-OX, -OZ, OX, -iz, T1, UVW, body, 0, [0, 0]); g.flat(-OX, -iz, -ix, iz, T1, UVW, body, 0, [0, 0]); g.flat(ix, -iz, OX, iz, T1, UVW, body, 0, [0, 0]);
  for (let i = 1; i < 8; i++) if (i !== 4) for (const s of [-1, 1]) dot(-HX + i * HX / 4, s * (HZ + .115)); for (let j = 1; j < 4; j++) for (const s of [-1, 1]) dot(s * (HX + .115), -HZ + j * HZ / 2);
  function dot(x, z) { const r = .0085; q4([x - r, T1 + .0012, z], [x, T1 + .0012, z + r], [x + r, T1 + .0012, z], [x, T1 + .0012, z - r], col('#f4ead0'), .9, 5); }
  for (const [s, L, M] of [[0, OX, OZ], [PI, OX, OZ], [PI / 2, OZ, OX], [-PI / 2, OZ, OX]]) { const c = cos(s), n = sin(s), P = (a, h, d) => [a * c + d * n, h, -a * n + d * c], strip = (h0, d0, h1, d1, co, em, k = 0, e0 = 0, e1 = 0) => q4(P(-L - e0 + 0, h0, M + d0), P(L + e0, h0, M + d0), P(L + e1, h1, M + d1), P(-L - e1, h1, M + d1), co, em, k); strip(T1 - b, b, T1, 0, mul(body, 1.5), 0, 0, b, 0); strip(y(-.12), b, T1 - b, b, body, 0, 0, b, b); strip(y(-.135), b + .001, y(-.12), b + .001, col(s % PI ? NB : NA), 2.6, 5, b, b); strip(y(-.17), -.02, y(-.135), b, body, 0, 0, -.02, b); strip(y(-.3), -.14, y(-.17), -.02, mul(body, .7), 0, 0, -.14, -.02); }
  g.quad([-OX + .1, y(-.3), -OZ + .1], [OX - .1, y(-.3), -OZ + .1], [OX - .1, y(-.3), OZ - .1], [-OX + .1, y(-.3), OZ - .1], UVW, dark, 0, [5, 0]);
  for (const s of [-1, 1]) { const x = s * .82; g.cube(x, .3, 0, .3, .4, .62, mul(body, .8), 0, [0, 0]); g.cube(x, .06, 0, .46, .12, .9, body, 0, [0, 0]); for (const e of [-1, 1]) { g.cube(x, .3, e * .316, .2, .36, .012, col(s > 0 ? NA : NB), 1.7, [5, 0]); g.cube(x, .125, e * .445, .44, .012, .014, col(NC), 1.5, [5, 0]); } }
  // six holes: leather outside, dark inside, and a rim round the back
  for (const [hx, hz, ,] of HOLES) { const r = hx ? .064 : .06, n = 22, lx = hx ? HX - .005 : 9, lz = HZ + (hx ? -.005 : .012); for (let i = 0; i < n; i++) { const a = i / n * PI * 2, e = (i + 1) / n * PI * 2, p = [hx + cos(a) * r, hz + sin(a) * r], q = [hx + cos(e) * r, hz + sin(e) * r], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], back = hx ? abs(m[0]) > lx || abs(m[1]) > lz : abs(m[1]) > lz, top = back ? T1 : y(0); q4([p[0], y(-.15), p[1]], [q[0], y(-.15), q[1]], [q[0], top, q[1]], [p[0], top, p[1]], col('#2a2320'), 0, 4); if (back) g.limb([p[0], T1, p[1]], [q[0], T1, q[1]], .0075, .0075, col(hx ? '#3a3d46' : '#3a3d46'), 0, [3, 0], 6); } g.flat(hx - r, hz - r, hx + r, hz + r, y(-.149), UVW, [0, 0, 0], 0, [4, 0]); }
  return GEO = g.build();
};
const lampGeo = H => { const g = new GB(), d = col('#0c0e14'), Y = TH + LY; g.cube(0, Y + .075, 0, 2.5, .05, .2, d, 0, [5, 0]); for (const x of LX) { g.cube(x, Y + .03, 0, .7, .05, .24, d, 0, [5, 0]); g.cube(x, Y + .002, 0, .62, .01, .15, col('#fff2dc'), 3.4, [5, 0]); } for (const s of [-1, 1]) { g.cube(0, Y + .075, s * .103, 2.5, .016, .008, col(s > 0 ? NA : NB), 3, [5, 0]); for (const e of [-1, 1]) g.cyl(e * 1.05, Y + .1, H - .02, s * .06, .004, .004, 5, d, 0, [5, 0]); } return g.build(); };
const floorGlow = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.3).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;void main(){vec2 q=abs(p)-vec2(${F(OX - .1)},${F(OZ - .1)});float d=length(max(q,0.))+min(max(q.x,q.y),0.)*.35;float k=exp(-abs(d)*4.6)*smoothstep(.85,.45,max(q.x,q.y));vec3 c=mix(${F3(col(NB))},${F3(col(NA))},smoothstep(-1.4,1.4,p.x+p.y*.6));gl_FragColor=vec4(c*k*.16,1.);}` })); m.position.y = .007; m.renderOrder = 1; return m; };

const M0 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), A0 = new V3(), A1 = new V3(), ONE = new V3(1, 1, 1), E0 = new THREE.Euler(0, 0, 0, 'YXZ');
export class TableView {
  /** in the room's space: where, which way, and how high the ceiling is */
  constructor(parent, x, z, yaw, H) {
    const g = this.g = new THREE.Group(), m = this.mat = tableMat(); g.position.set(x, 0, z); g.rotation.y = yaw; g.add(new THREE.Mesh(table(), m)); const l = this.lamp = new THREE.Mesh(lampGeo(H), m); g.add(l, floorGlow());
    const s = new THREE.SphereGeometry(1, CARE ? 20 : 30, CARE ? 14 : 20), b = this.balls = new THREE.InstancedMesh(s, ballMat(m.uniforms), 16), id = new Float32Array(16); for (let i = 0; i < 16; i++) id[i] = i; s.setAttribute('idn', new THREE.InstancedBufferAttribute(id, 1)); b.frustumCulled = false; g.add(b); this.q = Array.from({ length: 16 }, () => new THREE.Quaternion().random()); this.y = new Float32Array(16); this.vy = new Float32Array(16); this.st = new Int8Array(16); parent.add(g);
  }
  /** a new rack: nothing's in a pocket, and the balls lie every which way */
  reset() { this.st.fill(0); this.y.fill(0); this.vy.fill(0); for (const q of this.q) q.random(); }
  /** the balls, where the table says they are */
  sync(T, dt, eye) {
    const u = this.mat.uniforms.uB.value; for (const v of u) v.w = 0; for (let i = 0; i < 16; i++) { M0.makeScale(0, 0, 0); this.balls.setMatrixAt(i, M0); }
    for (const b of T.B) { const i = b.n; let x = b.x, z = b.z; if (b.on) { this.st[i] = 0; this.y[i] = damp(this.y[i], b.up || 0, 16, dt); } else { if (b.hole < 0) continue; if (!this.st[i]) { this.st[i] = 1; this.vy[i] = 0; b.fx = b.x; b.fz = b.z; } if (this.y[i] < -.2) continue; const h = HOLES[b.hole], e = 1 - Math.exp(-dt * 11); this.vy[i] -= 7 * dt; this.y[i] += this.vy[i] * dt; b.fx += (h[0] - b.fx) * e + (b.dx || 0) * dt * .25; b.fz += (h[1] - b.fz) * e + (b.dz || 0) * dt * .25; x = b.fx; z = b.fz; }
      const w = hyp(b.wx, b.wy, b.wz); if (w > .01 && b.on) this.q[i].premultiply(Q0.setFromAxisAngle(A0.set(b.wx / w, b.wy / w, b.wz / w), w * dt)); this.balls.setMatrixAt(i, M0.compose(A0.set(x, BR + this.y[i], z), this.q[i], ONE)); u[i].set(x, this.y[i], z, b.on && this.y[i] < .02 ? 1 : 0); }
    this.balls.instanceMatrix.needsUpdate = true; if (eye) { A1.copy(eye); this.g.worldToLocal(A1); A1.y -= TH; this.mat.uniforms.uEye.value.copy(A1); }
  }
}

// ================= a cue, and somebody holding it =================
/** it lies along z: the tip's at 0 and the rest is behind it */
export const cueGeo = (c = NA, wrap = '#15171d') => { const g = new GB(), P = [0, 1], O = [0, 0], w = col('#dcb27a'); g.limb([0, 0, 0], [0, 0, -.008], .0056, .006, col('#2f6fb8'), 0, O, 8); g.tube(0, 0, -.008, 0, 0, -.03, .0062, .0064, 10, col('#f2efe6'), 0, O, 0); g.tube(0, 0, -.03, 0, 0, -.76, .0064, .0102, 10, w, 0, P, 0); g.tube(0, 0, -.76, 0, 0, -.79, .0108, .0108, 10, col('#c8ccd4'), 0, P, 0); g.tube(0, 0, -.79, 0, 0, -1.02, .0106, .0122, 10, mul(col(c), .55), .08, P, 0); g.tube(0, 0, -.88, 0, 0, -.888, .0117, .0117, 10, col(c), 2.6, O, 0); g.tube(0, 0, -1.02, 0, 0, -1.3, .0126, .0136, 10, col(wrap), 0, O, 0); g.tube(0, 0, -1.3, 0, 0, -1.44, .0136, .0146, 10, mul(col(c), .55), .08, P, 0); g.tube(0, 0, -1.38, 0, 0, -1.387, .0146, .0146, 10, col(c), 2.6, O, 0); g.limb([0, 0, -1.44], [0, 0, -1.462], .0146, .012, col('#101114'), 0, O, 10); return g.build(); };
/** how steep the cue has to be to clear the rail, and any ball that's in the way */
export function steep(T, x, z, h, b = 0) { const ux = -sin(h), uz = -cos(h), dx = ux > 1e-6 ? (HX - x) / ux : ux < -1e-6 ? (-HX - x) / ux : 9, dz = uz > 1e-6 ? (HZ - z) / uz : uz < -1e-6 ? (-HZ - z) / uz : 9, d = min(dx, dz), ty = BR * (1 + b * .7); let p = d < 1.35 ? min(.3, atan2(.07 - ty, d + .05)) : .03; if (T) for (const o of T.B) { if (!o.on || !o.n) continue; const a = (o.x - x) * ux + (o.z - z) * uz, s = abs((o.x - x) * uz - (o.z - z) * ux); if (a > .02 && a < 1.2 && s < BR + .014) p = max(p, atan2(BR * 2 + .015 - ty, max(.03, a - BR * .6))); } return clamp(p, .035, .45); }
/** and how high the tip is: over the middle of the ball, or higher when the cushion is right behind it */
export const tipY = (x, z, h, b, p) => { const ux = -sin(h), uz = -cos(h), d = min(ux > 1e-6 ? (HX - x) / ux : ux < -1e-6 ? (-HX - x) / ux : 9, uz > 1e-6 ? (HZ - z) / uz : uz < -1e-6 ? (-HZ - z) / uz : 9); return min(BR * 1.7, max(BR * (1 + b * .7), .07 - (d + .05) * Math.tan(p))); };
const back = (x, z, h) => { const ux = -sin(h), uz = -cos(h); return min(ux > 1e-6 ? (OX - x) / ux : ux < -1e-6 ? (-OX - x) / ux : 9, uz > 1e-6 ? (OZ - z) / uz : uz < -1e-6 ? (-OZ - z) / uz : 9); };
/** where you stand to hit a ball at (x, z) toward h: beside the table, behind it, or leaning in from the side with the rest */
export function stance(x, z, h) {
  const fx = sin(h), fz = cos(h), d = back(x, z, h), side = .15; if (d < 1.34) { const D = max(d + .17, .82); return { x: x - fx * D + fz * side, z: z - fz * D - fx * side, yaw: h, D, rest: d > 1.12 }; }
  const gx = x - fx * .98, gz = z - fz * .98, sz = sign(gz || 1), sx = sign(gx || 1); if (OZ - abs(gz) < OX - abs(gx) + .3) { const X = clamp(gx, -OX + .1, OX - .1), Z = sz * (OZ + .15); return { x: X, z: Z, yaw: atan2(lerp(gx, x, .5) - X, lerp(gz, z, .5) - Z), D: 1, rest: 1, lean: 1 }; } const X = sx * (OX + .15), Z = clamp(gz, -OZ + .1, OZ - .1); return { x: X, z: Z, yaw: atan2(lerp(gx, x, .5) - X, lerp(gz, z, .5) - Z), D: 1, rest: 1, lean: 1 };
}
// the way round a table: a box you walk along
const PX = OX + .52, PZ = OZ + .5, SEG = [PX * 2, PZ * 2, PX * 2, PZ * 2], RL = 4 * (PX + PZ), at = s => { s = (s % RL + RL) % RL; if (s < SEG[0]) return [-PX + s, PZ]; s -= SEG[0]; if (s < SEG[1]) return [PX, PZ - s]; s -= SEG[1]; if (s < SEG[2]) return [PX - s, -PZ]; return [-PX, -PZ + s - SEG[2]]; }, on = (x, z) => { const c = [[clamp(x, -PX, PX), PZ], [PX, clamp(z, -PZ, PZ)], [clamp(x, -PX, PX), -PZ], [-PX, clamp(z, -PZ, PZ)]], d = c.map(p => hyp(p[0] - x, p[1] - z)), i = d.indexOf(min(...d)), p = c[i]; return [p[0] + PX, SEG[0] + PZ - p[1], SEG[0] + SEG[1] + PX - p[0], SEG[0] * 2 + SEG[1] + p[1] + PZ][i]; };
const CORNER = [0, SEG[0], SEG[0] + SEG[1], SEG[0] * 2 + SEG[1]];
export const route = (x0, z0, x1, z1) => { const a = on(x0, z0), b = on(x1, z1); let d = ((b - a) % RL + RL) % RL; if (d > RL / 2) d -= RL; const L = [at(a)]; const C = CORNER.flatMap(c => [c - RL, c, c + RL]).filter(c => d > 0 ? c > a && c < a + d : c < a && c > a + d).sort((p, q) => d > 0 ? p - q : q - p); for (const c of C) L.push(at(c)); L.push(at(a + d), [x1, z1]); return L; };
const STAND = posture('stand', undefined, 1, .2);
export class Shooter {
  /** m: a body, c: its cue. Both are moved in the table's own space */
  constructor(tv, m, c, home) { this.tv = tv; this.m = m; this.c = c; this.home = home; this.u = 0; this.w = null; this.t = Math.random() * 9; this.pull = 0; this.f = 0; this.V0 = Float32Array.from(STAND); this.V1 = Float32Array.from(STAND); m.jv = Float32Array.from(STAND); if (m.A) m.A.own = 1; tv.g.add(m, c); m.visible = c.visible = true; m.position.set(home[0], 0, home[1]); m.rotation.set(0, home[2], 0); this.chalk = 0; this.wt = this.lean = 0; this.up(0); this.pose(0); }
  get busy() { return !!this.w; }
  /** walk there, round the table, and turn */
  to(x, z, yaw, f) { const p = this.m.position; this.ad = null; this.w = hyp(p.x - x, p.z - z) < .05 ? [] : route(p.x, p.z, x, z); this.wy = yaw; this.then = f; }
  rest() { this.to(...this.home); }
  /** go and get down over the ball */
  address(T, x, z, h, b = 0) { const s = stance(x, z, h); this.to(s.x, s.z, s.yaw, () => { const p = steep(T, x, z, h, b); this.sh = { x, z, h, b, s, p, y: tipY(x, z, h, b, p) }; this.down = 1; this.aimV(); }); }
  aim(T, h, b = 0) { const q = this.sh; if (!q) return; q.h = h; q.b = b; q.p = steep(T, q.x, q.z, h, b); q.y = tipY(q.x, q.z, h, b, q.p); }
  /** what the joints do when they're down over the shot */
  aimV() { const V = this.V1, s = this.sh.s; V.set(STAND); V[3] = s.lean ? 1.02 : .98 + (s.D > 1.1 ? .12 : 0); V[7] = -.62; V[13] = s.lean ? 0 : -.42; V[14] = s.lean ? 0 : .34; V[8] = -.34; V[9] = .16; V[10] = .22; V[11] = .06; V[12] = .015; V[15] = 1; V[0] = .4; V[1] = -1.2; V[4] = -1.7; V[5] = -.25; }
  /** a place in the table's space, in the body's own */
  own(x, y, z) { const m = this.m, s = m.scale.y, a = m.rotation.y, dx = x - m.position.x, dz = z - m.position.z; return [(dx * cos(a) - dz * sin(a)) / s, y / s, (dx * sin(a) + dz * cos(a)) / s]; }
  up(dt) { const m = this.m, s = m.scale.y; A0.set(-.3, .035, .16).multiplyScalar(s).applyAxisAngle(A1.set(0, 1, 0), m.rotation.y); this.b0 = [m.position.x + A0.x, .035, m.position.z + A0.z]; }
  /** where the tip is, how it points: {p, q} for the cue held upright and the cue on the shot */
  held(P, Q) { const m = this.m; Q.setFromEuler(E0.set(-PI / 2 + .07, m.rotation.y + .5, 0)); A1.set(0, 0, LEN).applyQuaternion(Q); P.set(this.b0[0] + A1.x, this.b0[1] + A1.y, this.b0[2] + A1.z); }
  shot(P, Q) { const q = this.sh, r = this.pull + (this.f || 0); Q.setFromEuler(E0.set(q.p, q.h, 0)); const k = -(BR + .004 + r), cp = cos(q.p); P.set(q.x + sin(q.h) * cp * k, TH + q.y - sin(q.p) * k, q.z + cos(q.h) * cp * k); }
  step(dt) {
    const m = this.m, p = m.position; this.t += dt; let v = 0;
    if (this.w && !this.down) { if (this.u > .02) { /* first stand up */ } else { let go = 1.5 * dt; while (this.w.length && go > 0) { const [x, z] = this.w[0], d = hyp(x - p.x, z - p.z); if (d <= go) { p.x = x; p.z = z; go -= d; this.w.shift(); } else { this.fy = atan2(x - p.x, z - p.z); p.x += (x - p.x) / d * go; p.z += (z - p.z) / d * go; go = 0; } v = 1; } const y = this.w.length ? this.fy ?? this.wy : this.wy; let a = y - m.rotation.y; a = atan2(sin(a), cos(a)); m.rotation.y += a * (1 - Math.exp(-dt * (this.w.length ? 9 : 7))); if (!this.w.length && abs(a) < .06) { this.w = null; const f = this.then; this.then = null; f?.(); } } }
    this.u = damp(this.u, this.down ? 1 : 0, this.down ? 4.2 : 5, dt); if (!this.down && this.u < .012) this.u = 0; this.wt = damp(this.wt, v, 9, dt); m.walk(this.wt > .08 ? .1 + .52 * this.wt : .06); this.up(dt); this.pose(dt);
  }
  pose(dt) {
    const m = this.m, V = m.jv, u = this.u * this.u * (3 - 2 * this.u), a = this.V0, c = this.c; a.set(STAND); a[15] = 1; const br = sin(this.t * 1.3) * .012; a[3] += br; a[14] = this.look ?? sin(this.t * .37) * .25; a[7] = .04; if (this.wt > .05) { a[8] = a[9] = a[10] = a[11] = 0; a[12] = 0; a[4] = sin(this.t * 7.5) * .3 * this.wt; a[5] = -.3; }
    a[0] = -.55; a[1] = -1.25; grab(a, 0, [-.27, .98 + br, .2]); if (this.chalk > 0) { this.chalk -= dt; this.held(A0, Q0); const o = this.own(A0.x, min(A0.y, 1.62 * m.scale.y), A0.z); a[4] = -1.7; a[5] = -1.3; grab(a, 1, [o[0] + .05 + sin(this.t * 14) * .02, min(1.42, o[1] - .05), o[2]]); }
    if (this.over) for (let i = 0; i < 16; i++) if (this.over[i] !== undefined) a[i] = this.over[i];
    this.held(A0, Q0); if (u > 0 && this.sh) { const b = this.V1, q = this.sh, fx = sin(q.h), fz = cos(q.h), cp = cos(q.p), tp = sin(q.p), line = d => [q.x - fx * d * cp, TH + q.y + tp * d, q.z - fz * d * cp]; this.shot(A1, Q1); const gr = line(q.s.rest ? 1.2 : 1.12 + this.pull), bd = q.s.rest ? .42 : max(.2, q.s.D - .84), bh = line(bd); if (q.s.lean) { const w = this.own(...line(1.02 + this.pull)); grab(b, 0, [w[0], w[1] + .02, w[2]]); const l = this.own(...line(.72)); grab(b, 1, [l[0] + .12, TH / m.scale.y + .02, l[2] - .1]); } else { const g = this.own(...gr); grab(b, 0, [g[0], g[1] - .02, g[2]], [g[0] - .05, g[1] + .26, g[2] - .02]); const l = this.own(bh[0], TH + .035, bh[2]); grab(b, 1, [l[0] + .02, l[1], l[2]]); } for (let i = 0; i < 16; i++) V[i] = lerp(a[i], b[i], u); A0.lerp(A1, u); Q0.slerp(Q1, u); } else V.set(a);
    put(m, V); c.position.copy(A0); c.quaternion.copy(Q0);
  }
  /** straighten up */
  rise() { this.down = 0; this.pull = 0; }
  off() { const m = this.m; if (m.A) { m.A.own = 0; } m.removeFromParent(); this.c.visible = false; this.c.removeFromParent(); }
}
/** the two hands you see in front of you: a bridge on the cloth */
export function bridge(skin, sleeve) { const g = new GB(), k = col(skin || '#f0c8a4'), c = col(sleeve || '#4a5a6a'), P = [0, 0]; for (let i = 0; i < 4; i++) { const a = -.5 + i * .3; g.limb([-.012 + i * .004, .034, -.05], [sin(a) * .058, .03, .0 + cos(a) * .012 - .008], .0085, .0085, k, .02, P, 7); g.limb([sin(a) * .058, .03, cos(a) * .012 - .008], [sin(a) * .085, .007, .03 + cos(a) * .022], .0082, .007, k, .02, P, 7); } g.limb([-.03, .024, -.055], [-.046, .042, -.012], .0105, .0095, k, .02, P, 7); g.limb([-.046, .042, -.012], [-.026, .05, .016], .0092, .008, k, .02, P, 7); g.ball(-.002, .027, -.07, .034, k, .02, P, .62, 10); g.limb([0, .028, -.085], [.02, .045, -.19], .025, .029, k, .02, P, 9); g.limb([.016, .042, -.165], [.1, .1, -.44], .036, .052, c, .02, P, 11); g.ball(.1, .1, -.44, .0525, c, .02, P, 1, 11); g.limb([.1, .1, -.44], [.34, .2, -.92], .052, .072, c, .02, P, 11); return g.build(); }

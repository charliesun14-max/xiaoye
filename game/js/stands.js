// A crowd in its seats: hundreds of people in one draw. Each has two poses, sitting and on their feet with their arms up, and goes from one to the other when something happens.
import { THREE, GB, col, rng } from './core.js';
import { U } from './render.js';
import { AISLE } from './arenaplan.js';

const SK = [2, 0], HR = [3, 0], TP = [1, 0], LG = [4, 0], GL = [5, 0], W = [1, 1, 1];
/** the same person twice, with the same corners in the same order */
function fan(up) {
  const g = new GB(), L = (a, b, r0, r1, ax, n = 5) => g.tube(...a, ...b, r0, r1, n, W, 0, ax, 0), hip = up ? .86 : .44, z = up ? 0 : -.04;
  g.tube(0, hip - .04, z, 0, hip + .3, z + .01, .15, .185, 6, W, 0, TP, 1); g.tube(0, hip + .3, z + .01, 0, hip + .52, z, .185, .07, 6, W, 0, TP, 1); g.ball(0, hip + .68, z + .02, .105, W, 0, SK, 1.2, 7); g.orb(0, hip + .715, z - .012, .118, 1.02, 7, 4, W, 0, HR);
  for (const s of [-1, 1]) {
    if (up) { L([s * .09, .86, 0], [s * .11, .44, .03], .085, .062, LG); L([s * .11, .44, .03], [s * .12, .02, 0], .06, .045, LG); L([s * .2, hip + .46, 0], [s * .33, hip + .68, .08], .055, .045, TP, 4); L([s * .33, hip + .68, .08], [s * .27, hip + .98, .1], .042, .036, SK, 4); g.ball(s * .265, hip + 1.02, .1, .045, W, 0, SK, 1, 5); }
    else { L([s * .09, .47, 0], [s * .12, .49, .42], .085, .062, LG); L([s * .12, .49, .42], [s * .12, .04, .4], .06, .045, LG); L([s * .2, hip + .46, z], [s * .26, hip + .2, .06], .055, .045, TP, 4); L([s * .26, hip + .2, .06], [s * .12, hip + .12, .28], .042, .036, SK, 4); g.ball(s * .1, hip + .12, .31, .045, W, 0, SK, 1, 5); }
  }
  if (up) g.tube(.27, hip + 1.0, .1, .3, hip + 1.42, .14, .022, .026, 5, W, 0, GL, 1); else g.tube(.1, hip + .12, .32, .13, hip + .38, .46, .022, .026, 5, W, 0, GL, 1); return g.build();
}
let F = null; const geo = () => { if (F) return F; const a = fan(0), b = fan(1); a.setAttribute('pos2', b.attributes.position); a.setAttribute('nor2', b.attributes.normal); return F = a; };
let S = null; const seat = () => { if (S) return S; const g = new GB(); g.cube(0, .43, .02, .46, .05, .42, W, 0, TP); g.cube(0, .66, -.2, .46, .46, .05, W, 0, TP); g.cube(0, .2, -.06, .06, .42, .3, W, 0, LG); return S = g.build(); };
const COMMON = 'uniform float uTime;uniform vec3 uAm,uKey,uTo,uBack;';
const mat = seats => new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uUp: { value: 0 }, uAm: { value: new THREE.Vector3(.1, .11, .15) }, uKey: { value: new THREE.Vector3(.75, .78, .85) }, uTo: { value: new THREE.Vector3() }, uBack: { value: new THREE.Vector3(.1, .2, .4) }, uGlow: { value: 1 }, uA: { value: new THREE.Vector3(...col('#14dcff')) }, uB: { value: new THREE.Vector3(...col('#ff1f9e')) }, uWave: { value: 0 } },
  vertexShader: `${COMMON}attribute vec4 aCol;attribute vec2 aX;attribute vec4 iP;attribute vec4 iC;${seats ? '' : 'attribute vec3 pos2,nor2;'}uniform float uUp,uWave;uniform vec3 uA,uB;varying vec3 vC,vN,vW;varying float vG;
  float h(float a){return fract(sin(a*91.7)*43758.5);}
  void main(){
    float f=iC.w,k=aX.x;vec3 p=position,n=normal; vC=iC.rgb; vG=0.;
    ${seats ? 'vC=iC.rgb*(k>3.5?.35:1.);' : `
    float t=uTime*(5.4+f*2.6)+f*40.,w=uWave>0.?smoothstep(2.6,0.,abs(mod(iP.x+iP.z*.35-uTime*15.,62.)-31.))*uWave:0.,u=clamp(max((uUp*1.35-h(f+.3)*.9)*2.2,w),0.,1.); u=u*u*(3.-2.*u);
    p=mix(position,pos2,u); n=normalize(mix(normal,nor2,u)); p.y+=abs(sin(t))*.09*u; p.x+=sin(t*.5)*.03*u*step(1.,p.y); if(u<.5&&k<2.5&&p.y>.5&&p.y<.75&&p.z>.2)p.y+=max(0.,sin(uTime*(8.+f*3.)+f*9.))*.05*step(h(f+.7),uUp*2.+.12); // clapping, now and again
    p.x+=sin(uTime*(.5+f*.5)+f*60.)*.02*p.y; p.xz*=.93+.14*h(f+.1); p.y*=.92+.13*h(f+.2);
    float s=h(f+.4); if(k>1.5&&k<2.5)vC=mix(vec3(.72,.42,.27),vec3(.86,.6,.42),s); else if(k>2.5&&k<3.5)vC=s<.75?vec3(.018,.015,.02):s<.88?vec3(.09,.04,.02):vec3(.35,.33,.32); else if(k>3.5&&k<4.5)vC=mix(vec3(.02,.025,.04),vec3(.12,.13,.17),h(f+.5));
    if(k>4.5){ vG=step(.55,h(f+.6)); if(vG<.5)p=vec3(0.,.5,0.); vC=h(f+.6)>.78?uA:uB; }`}
    float c=cos(iP.w),q=sin(iP.w); p=vec3(p.x*c+p.z*q,p.y,p.z*c-p.x*q)+iP.xyz; n=vec3(n.x*c+n.z*q,n.y,n.z*c-n.x*q); vN=n; vW=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader: `${COMMON}uniform float uGlow;varying vec3 vC,vN,vW;varying float vG;void main(){vec3 n=normalize(vN),d=uTo-vW;float r=length(d);d/=r;float l=max(dot(n,normalize(d+vec3(0.,.55,0.))),0.);vec3 L=uAm*(.7+.3*n.y)+uKey*l/(1.+r*r*.0035)+uBack*max(-dot(n,d)+.15,0.)*(.5+.5*n.y);gl_FragColor=vec4(vC*L+vC*vG*uGlow*1.8,1.);}` });
/** rows: see ROWS in arenaplan.js. full: how many of the seats are taken. a, b: the colors of the two sides */
export function stands(rows, { full = .8, a = '#14dcff', b = '#ff1f9e', to = [0, 2, 0], step = .54, seed = 5, seats = 1, seatC = ['#2b3a58', '#22304a'] } = {}) {
  const r = rng(seed), P = [], CP = [], Q = [], CQ = [], A = col(a), B = col(b), OT = ['#d8d4c8', '#22262e', '#3a4a66', '#7a2c34', '#4a6a5a', '#c8a86a', '#8a94a4', '#1a1c22', '#e8e4da', '#5a4a6a'].map(col), T = seatC.map(col);
  for (const R of rows) { const L = Math.hypot(R.x1 - R.x0, R.z1 - R.z0), n = Math.floor(L / step), gap = AISLE[R.s] || []; for (let i = 0; i < n; i++) { const s = (i + .5) * L / n; if (gap.some(q => Math.abs(q - s) < .75)) continue; const t = s / L, x = R.x0 + (R.x1 - R.x0) * t, z = R.z0 + (R.z1 - R.z0) * t; Q.push(x, R.y, z, R.yaw); CQ.push(...T[(i >> 3) % T.length], 0); if (r() > full) continue; const side = R.s === 'L' ? .12 : R.s === 'R' ? .88 : t * (R.s === 'M' ? 1 : 1), c = r() < .55 ? (r() < .5 + (.5 - side) * .9 ? A : B) : OT[r() * OT.length | 0], k = .35 + r() * .5; P.push(x + (r() - .5) * .06, R.y, z, R.yaw + (r() - .5) * .3); CP.push(c[0] * k, c[1] * k, c[2] * k, r()); } }
  const inst = (g0, p, c, m) => { const g = new THREE.InstancedBufferGeometry(); g.index = g0.index; for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(p), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(c), 4)); g.instanceCount = p.length / 4; const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o; };
  const g = new THREE.Group(), m = mat(0); m.uniforms.uTo.value.set(...to); g.add(inst(geo(), P, CP, m)); if (seats) { const s = mat(1); s.uniforms.uTo.value.set(...to); g.add(inst(seat(), Q, CQ, s)); g.seats = s; } g.fans = m; g.n = P.length / 4; const u = m.uniforms; u.uA.value.set(...A); u.uB.value.set(...B);
  /** how loud it is from 0 to 1: they get up, and sit down again after a while */
  g.heat = 0; g.cheer = (k, T = 2.6) => { if (k >= g.heat || !(g.for > 0)) { g.to = k; g.for = T; } }; g.step = (dt, low = 0) => { g.for = (g.for || 0) - dt; const t = g.for > 0 ? g.to : low; g.heat += (t - g.heat) * (1 - Math.exp(-dt * (t > g.heat ? 5 : 1.3))); u.uUp.value = g.heat; u.uWave.value += ((g.wave > 0 ? 1 : 0) - u.uWave.value) * Math.min(1, dt * 2); g.wave = (g.wave || 0) - dt; };
  return g;
}

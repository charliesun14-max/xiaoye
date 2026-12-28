// What comes in through a window. By day the sun, in the shape of the panes, with the shadow of the bars across the floor, and the light of the sky. By night the signs on the other side of the street.
// Rooms (kit.js) and whoever is in them (render.js, INDOOR) both use it. The beam of a flashlight is in here as well (breakin.js).
import { THREE } from './core.js';

/** needs uSC uAT uHor uSD uSun uSunK uSunS uLMR uNight. Everything in the room's own space: x along the front, y up, z back (negative) */
export const WINL = /* glsl */`
uniform vec4 uWn[4],uWp[4],uTq,uTr,uVd,uVh; uniform vec3 uWz,uWa,uWb; uniform float uWk;
/** 1 in the glass, 0 behind the wall, less behind a bar. r: from, to, sill, top. q: which wall, where the bars start, how far apart. s: how soft */
float pane(vec2 w,vec4 r,vec4 q,float s){ vec2 a=smoothstep(r.xz-s,r.xz+s,w)*(1.-smoothstep(r.yw-s,r.yw+s,w)); float m=abs(fract((w.x-q.y)/q.z+.5)-.5)*q.z; return a.x*a.y*(1.-min(1.,.034/s)*(1.-smoothstep(max(.034-s,0.),.034+s,m))); }
float outSun(vec3 p){ vec2 e=textureLod(uSunS,(p.xz-uLMR.xy)*uLMR.zw,0.).rg; e=60.*e/(1.002-e)-p.y; vec2 s=1.-smoothstep(vec2(.1),vec2(1.4),e); return mix(s.g,s.r,uSunK); }
/** a glass roof over the open middle of a building. uVd: from x, to x, from z, to z. uVh: this storey's ceiling, the glass, how far apart its bars are along x and along z */
float grid(vec2 q,float s){ vec2 a=smoothstep(uVd.xz-s,uVd.xz+s,q)*(1.-smoothstep(uVd.yw-s,uVd.yw+s,q)),m=abs(fract((q-uVd.xz)/uVh.zw+.5)-.5)*uVh.zw,b=1.-min(1.,.17/s)*(1.-smoothstep(vec2(max(.17-s,0.)),vec2(.17+s),m)); return a.x*a.y*b.x*b.y; }
vec3 dome(vec3 P,vec3 n,vec3 S,vec3 w){
  vec2 c=clamp(P.xz,uVd.xz,uVd.yw); float up=max(uVh.x-P.y,.1),deep=uVh.y-P.y; c=mix(c,vec2(uVd.x+uVd.y,uVd.z+uVd.w)*.5,.25); vec3 e=vec3(c.x-P.x,up+1.5,c.y-P.z); float Q=dot(e,e); e/=sqrt(Q);
  vec3 L=(uAT*.8+uHor*.35)*vec3(1.03,1.,.94)*uSun*(max(dot(n,e),0.)*.8+.2)*e.y*26./(26.+Q)*(.62+.35*exp(-deep*.16));
  vec3 T=normalize(vec3(S.x,S.y*2.1,S.z)); float t=deep/T.y; vec2 g=P.xz+T.xz*t,o=P.xz+T.xz*max(uVh.x-P.y,0.)/T.y; float s=.03+t*.009;
  vec2 i=smoothstep(uVd.xz-s,uVd.xz+s,o)*(1.-smoothstep(uVd.yw-s,uVd.yw+s,o)); float k=i.x*i.y; if(uSun<.004||k<.002)return L;
  return L+uSC*vec3(1.,.95,.86)*k*grid(g,s)*max(dot(n,T),0.)*uSun*1.9*outSun(w+normalize(vec3(uSD.x,uSD.y*2.1,uSD.z))*t);
}
vec3 through(vec3 P,vec3 n,vec3 S,vec3 w){
  vec3 L=uVh.y>0.?dome(P,n,S,w):vec3(0.),S0=S; S=normalize(vec3(S.x,S.y*.4,S.z)); // out in the streets the sun stands high enough to get down to the ground. In here it's a winter sun, that reaches across the floor
  for(int i=0;i<4;i++){ if(float(i)+.5>uWk)break; vec4 r=uWn[i],q=uWp[i]; bool bk=q.x<.5; float sg=q.x>1.5?1.:-1.;
    float d=max(bk?P.z+uWz.y:q.x>1.5?uWz.x-P.x:P.x,0.),a=bk?P.x:P.z,So=bk?-S.z:S.x*sg,Sa=bk?S.x:S.z; vec3 N=vec3(bk?n.x:n.z,n.y,bk?-n.z:n.x*sg);
    { vec2 c=mix(clamp(vec2(a,P.y),r.xz,r.yw),vec2(r.x+r.y,r.z+r.w)*.5,.3); vec3 e=vec3(c.x-a,c.y-P.y,d+.1); float Q=dot(e,e); e/=sqrt(Q); float g=(max(dot(N,e),0.)*.85+.15)*e.z*min((r.y-r.x)*(r.w-r.z),8.)/(1.4+Q); L+=mix(uHor*.12,(uAT*.8+uHor*.35)*vec3(1.05,1.,.9)*.95,uSun)*g; }
    if(uSun>.004&&So>.04){ float t=d/So,k=smoothstep(.04,.2,So)*pane(vec2(a+Sa*t,P.y+S.y*t),r,q,.012+t*.011)*max(dot(n,S),0.); if(k>.002)L+=uSC*vec3(1.,.94,.84)*k*uSun*2.8*outSun(w+vec3(uSD.x,uSD.y*.4,uSD.z)*(d/So)/length(vec3(uSD.x,uSD.y*.4,uSD.z))+uSD*min(3.2/max(bk?-S0.z:S0.x*sg,.05),14.)); }
    if(uNight>.01){ float s=.01+.02*d,f=uNight/(1.+d*d*.035);
      vec3 e=vec3(mix(r.x,r.y,.22)-a,4.4-P.y,d+3.); float k=pane(vec2(a,P.y)+e.xy*(d/e.z),r,q,s)*max(dot(N,normalize(e)),0.); L+=uWa*k*f;
      e=vec3(mix(r.x,r.y,.86)-a,-.9-P.y,d+2.6); k=pane(vec2(a,P.y)+e.xy*(d/e.z),r,q,s)*max(dot(N,normalize(e)),0.); L+=uWb*k*f; } }
  return L/(1.+.17*max(L.r,max(L.g,L.b)));
}
/** how much sun falls on that point through the windows, 0 to 1. S0: where the sun is, up: how far up its ray something is that might be in the way */
float sunk(vec3 P,vec3 S0,vec3 w,float up){
  vec3 S=normalize(vec3(S0.x,S0.y*.4,S0.z)); float K=0.; for(int i=0;i<4;i++){ if(float(i)+.5>uWk)break; vec4 r=uWn[i],q=uWp[i]; bool bk=q.x<.5; float sg=q.x>1.5?1.:-1.,So=bk?-S.z:S.x*sg; if(So<.04)continue;
    float d=max(bk?P.z+uWz.y:q.x>1.5?uWz.x-P.x:P.x,0.),t=d/So; if(up>t+.2)continue; K=max(K,smoothstep(.04,.2,So)*pane(vec2((bk?P.x:P.z)+(bk?S.x:S.z)*t,P.y+S.y*t),r,vec4(q.x,q.y,1e4,q.w),.012+t*.011)*outSun(w+vec3(uSD.x,uSD.y*.4,uSD.z)*t/length(vec3(uSD.x,uSD.y*.4,uSD.z))+uSD*min(3.2/max(bk?-S0.z:S0.x*sg,.05),14.))); }
  return K;
}
/** what a floor with a shine on it shows of the windows. R: the way the eye's ray leaves it */
vec3 glint(vec3 P,vec3 R){
  vec3 L=vec3(0.); if(uVh.y>0.&&R.y>.08){ vec2 a=P.xz+R.xz*max(uVh.x-P.y,0.)/R.y,b=smoothstep(uVd.xz-.2,uVd.xz+.2,a)*(1.-smoothstep(uVd.yw-.2,uVd.yw+.2,a)); L+=b.x*b.y*grid(P.xz+R.xz*(uVh.y-P.y)/R.y,.12)*(uHor+uAT*.5)*.95*uSun; }
  for(int i=0;i<4;i++){ if(float(i)+.5>uWk)break; vec4 r=uWn[i],q=uWp[i]; bool bk=q.x<.5; float sg=q.x>1.5?1.:-1.,o=bk?-R.z:R.x*sg; if(o<.05)continue;
    float t=max(bk?P.z+uWz.y:q.x>1.5?uWz.x-P.x:P.x,0.)/o; vec2 h=vec2((bk?P.x:P.z)+(bk?R.x:R.z)*t,P.y+R.y*t); L+=pane(h,r,q,.05+t*.07)*mix(mix(uWa,uWb,smoothstep(r.x,r.y,h.x+sin(h.y*2.+q.w*6.)*.5))*.5*uNight,(uHor+uAT*.4)*.9,uSun); }
  return L;
}
/** uTq: where the flashlight is, and how strong. uTr: which way it points, and the cosine of how wide */
vec3 beam(vec3 P,vec3 n){ vec3 d=uTq.xyz-P; float q=dot(d,d); d/=sqrt(q); float x=(1.+dot(d,uTr.xyz))/(1.-uTr.w),b=(1.-smoothstep(.8,1.1,x))*(.5+.6*exp(-x*4.5)+.16*smoothstep(.4,.55,x)*(1.-smoothstep(.6,.78,x)))+.035*exp(-max(x-1.,0.)*.5); return vec3(1.,.94,.8)*uTq.w*b*(max(dot(n,d),0.)*.9+.1)/(.6+q*.3); }
`;
const V4 = () => Array.from({ length: 4 }, () => new THREE.Vector4());
export const winU = () => ({ uWn: { value: V4() }, uWp: { value: V4() }, uWz: { value: new THREE.Vector3(1, 1, 1) }, uWa: { value: new THREE.Vector3() }, uWb: { value: new THREE.Vector3() }, uWk: { value: 0 }, uTq: { value: new THREE.Vector4() }, uTr: { value: new THREE.Vector4(0, 0, -1, .9) }, uVd: { value: new THREE.Vector4() }, uVh: { value: new THREE.Vector4() } });
const NAMES = Object.keys(winU());
/** somebody or something in that room gets the same light. a, u: uniforms */
export const share = (a, u) => { if (u.uWk) for (const k of NAMES) a[k] = u[k]; };

/** the signs across the street, two for every room, never the same pair next door */
const SIGNS = [['#ff2d8a', '#19c8ff'], ['#ff5a2a', '#3a7bff'], ['#19e0b0', '#ff3a6a'], ['#b04aff', '#ffb02a'], ['#ff2a3a', '#2ad0ff'], ['#ffd02a', '#e03aff'], ['#3aa0ff', '#ff4ab0']];
/** k.panes: [wall, from, to, sill, top, where the bars start, how far apart] along the wall. Back into the room's own space */
export function windows(u, k) {
  const { w, D, H, R } = k, L = k.panes.slice(0, 4), s = (Math.abs(Math.round((R.cx || 0) * 3 + (R.cz || 0) * 7 + (R.fy || 0) * 5))) % SIGNS.length, c = q => { const v = new THREE.Color(q); return [v.r, v.g, v.b].map(n => n * .86 + .1); };
  L.forEach(([q, a, b, y0, y1, o, p], i) => { const z = q === 'B' ? [a, b, o] : q === 'L' ? [-b, -a, -o] : [a - D, b - D, o - D]; u.uWn.value[i].set(z[0], z[1], y0, y1); u.uWp.value[i].set(q === 'B' ? 0 : q === 'L' ? 1 : 2, z[2], p, i / 4 + s / 9); });
  if (R.dome) { const [a, b, c, d, y, i, j] = R.dome; u.uVd.value.set(a, b, c, d); u.uVh.value.set(H, y, (b - a) / i, (d - c) / j); }
  u.uWk.value = L.length; u.uWz.value.set(w, D, H); const sea = R.b?.ship, g = sea ? .16 /* nothing but the moon out there */ : R.brk ? .62 : 1.1; u.uWa.value.set(...c(sea ? '#a9bcf0' : SIGNS[s][0])).multiplyScalar(g); u.uWb.value.set(...c(sea ? '#7f9be0' : SIGNS[s][1])).multiplyScalar(sea ? g * .4 : g);
}

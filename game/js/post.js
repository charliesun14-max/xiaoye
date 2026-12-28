// What happens to the picture after it is drawn: shade in corners and under things, reflections on polished floors, a soft background when somebody is talking, and smooth edges.
import { THREE } from './core.js';

const DEPTH = `uniform sampler2D d;uniform vec4 pj;float L(vec2 u){float z=textureLod(d,u,0.).r;return pj.z*pj.w/(pj.w-z*(pj.w-pj.z));}`;
/** r: how much light reaches it (what you hold in your hand or eat from is looked at more finely, or a white cup turns grey). g: how far away it is */
const AO = `${DEPTH}uniform vec2 px;uniform float seed;
vec3 P(vec2 u){float z=L(u);return vec3((u*2.-1.)*pj.xy*z,z);}
void main(){
  vec2 v=(floor(gl_FragCoord.xy)*2.+.5)*px;vec3 p=P(v);if(p.z>110.){gl_FragColor=vec4(1.,p.z,0.,1.);return;}
  vec3 l=p-P(v-vec2(px.x,0.)),r=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(0.,px.y)),t=P(v+vec2(0.,px.y))-p;
  vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));if(dot(n,p)>0.)n=-n;
  float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,R=min(.62+p.z*.014,.05+p.z*.36),o=0.;vec2 k=.5*min(R/p.z,.42)/pj.xy;
  for(int i=0;i<N;i++){float f=(float(i)+.5)/float(N),h=a+float(i)*2.39996;vec3 q=P(v+vec2(cos(h),sin(h))*k*(f*.92+.08))-p;float m=dot(q,q);o+=max(0.,dot(q,n)-.006-p.z*.0016)/(m+.015)*max(0.,1.-m/(R*R*1.4));}
  gl_FragColor=vec4(mix(clamp(1.-o*STR*R/float(N),0.,1.),1.,smoothstep(60.,105.,p.z)),p.z,0.,1.);
}`;
/** four by four, leaving out whatever is at another distance */
const BLUR = `uniform sampler2D t;uniform vec2 px;void main(){vec4 c=textureLod(t,v,0.);float w=1.,s=c.r,e=.03+c.g*.03;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec4 q=textureLod(t,v+(vec2(i,j)+.5)*px,0.);float k=max(0.,1.-abs(q.g-c.g)/e);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`;
/** what a polished floor shows: only surfaces that say how polished they are, in the alpha of the picture */
const SSR = `${DEPTH}uniform sampler2D t;uniform vec3 up;uniform vec2 px;
vec3 P(vec2 u,float z){return vec3((u*2.-1.)*pj.xy*z,z);}vec2 S(vec3 p){return p.xy/(pj.xy*p.z)*.5+.5;}
void main(){
  gl_FragColor=vec4(0.);vec2 v=(floor(gl_FragCoord.xy)*2.+.5)*px;float g=2.-2.*textureLod(t,v,0.).a;if(g<.03)return;float z=L(v);if(z>45.)return;vec3 p=P(v,z),e=normalize(p);float c=dot(-e,up);if(c<.02)return;
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 r=reflect(e,normalize(up+(vec3(j,fract(j*7.3),fract(j*3.7))-.5)*.022));
  float s=.05+z*.012,k=s*(.4+j*.8),q=0.;vec2 u=v;bool hit=false;
  for(int i=0;i<26;i++){vec3 w=p+r*k;if(w.z<.12)break;u=S(w);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float d1=w.z-L(u);if(d1>.02&&d1<s*2.2+.25){hit=true;break;}q=k;s*=1.16;k+=s;}
  if(!hit)return;for(int i=0;i<5;i++){float m=(q+k)*.5;vec3 w=p+r*m;if(w.z>L(S(w)))k=m;else q=m;}u=S(p+r*k);
  vec2 ed=smoothstep(vec2(0.),vec2(.09),u)*smoothstep(vec2(0.),vec2(.09),1.-u);float F=(.1+.72*pow(max(1.-c,0.),3.))*g*ed.x*ed.y*exp(-k*.09);
  vec3 o=(textureLod(t,u,0.).rgb*2.+textureLod(t,u+px*2.5,0.).rgb+textureLod(t,u-px*2.5,0.).rgb+textureLod(t,u+vec2(px.x,-px.y)*2.5,0.).rgb+textureLod(t,u+vec2(-px.x,px.y)*2.5,0.).rgb)/6.;gl_FragColor=vec4(min(o,vec3(5.))*F,F);
}`;
/** the same again for reflections, wider the further they reach */
const RBLUR = `uniform sampler2D t;uniform vec2 px;void main(){vec4 s=vec4(0.);for(int i=-2;i<2;i++)for(int j=-2;j<2;j++)s+=textureLod(t,v+(vec2(i,j)*1.25+.62)*px,0.);gl_FragColor=s/16.;}`;
/** a quarter of the size, every pixel counted, so that a far-off bulb blurs to a disc and not to a ring of dots */
const QUART = `uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++)s+=min(texture2D(t,v+(vec2(i&1,i>>1)*2.-1.)*px).rgb,vec3(14.));gl_FragColor=vec4(s*.25,1.);}`;
const SOFT = `uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<16;i++){float f=(float(i)+.5)/16.,a=float(i)*2.39996;vec3 c=min(texture2D(t,v+vec2(cos(a),sin(a))*sqrt(f)*px*3.1).rgb,vec3(9.));float k=1.+max(c.r,max(c.g,c.b))*.6;s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`;
/** everything together, and out to the colours of a screen */
const FINAL = `uniform sampler2D t,b,ao,sr,so;uniform float bloom,time,fade,warm,speed,dof,foc,lift,vig;uniform vec2 px,hp;uniform mat3 gm;uniform vec3 gl0;
#ifdef FULL
${DEPTH}
#endif
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d0=v-.5;float r2=dot(d0,d0);
  vec2 ab=d0*r2*(.004+speed*.02);
  vec3 c=vec3(texture2D(t,v+ab).r,texture2D(t,v).g,texture2D(t,v-ab).b);if(any(isnan(c))||any(isinf(c)))c=vec3(0.);
  #ifdef FULL
  float z=L(v);
  { vec4 q[4];vec2 g=v/hp-.5,f=fract(g);g=(floor(g)+.5)*hp;float w=0.,s=0.;for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1);vec4 a=textureLod(ao,g+o*hp,0.);float k=(o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y)*(.002+max(0.,1.-abs(a.g-z)/(.04+z*.04)))+1e-5;s+=a.r*k;w+=k;}s/=w;
    float l=dot(c,vec3(.3,.6,.1));c*=mix(vec3(1.),mix(vec3(s*s*.35+s*.65)*vec3(.94,.96,1.04),vec3(1.),smoothstep(.55,1.9,l)),1.); }
  #ifdef MIRROR
  { vec4 s=textureLod(sr,v,0.);c=c*(1.-s.a*.7)+s.rgb; }
  #endif
  if(dof>.01){float k=clamp((z-foc*1.25)/(foc*2.6+1.),0.,1.);c=mix(c,texture2D(so,v).rgb,smoothstep(.08,.75,k)*dof);}
  #endif
  if(speed>.02){vec3 s=c;for(int i=1;i<6;i++)s+=min(texture2D(t,v-d0*r2*float(i)*.028*speed).rgb,vec3(6.));c=mix(c,s/6.,smoothstep(.04,.2,r2));}
  c+=texture2D(b,v).rgb*bloom;
  c*=1.28+lift;c=aces(c);
  float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,1.13);
  c=mix(c,c*vec3(.92,1.,1.09)+vec3(.0,.005,.015),(1.-l)*(1.-warm)*.8);
  c=mix(c,c*c*(3.-2.*c),.13);
  c*=1.-r2*vig;
  c=pow(max(c,0.),vec3(1./2.2));c=clamp(gm*c+gl0,0.,1.);
  #ifndef FULL
  float g=fract(sin(dot(v*px+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.012;c*=fade;
  #endif
  gl_FragColor=vec4(c,1.);}`;
/** stair-steps along bright edges, and a little crispness everywhere else */
const EDGE = `uniform sampler2D t;uniform vec2 px;uniform float time,fade;float Y(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec3 m=texture2D(t,v).rgb,a=texture2D(t,v+vec2(-px.x,-px.y)).rgb,b=texture2D(t,v+vec2(px.x,-px.y)).rgb,c=texture2D(t,v+vec2(-px.x,px.y)).rgb,e=texture2D(t,v+px).rgb;
  float M=Y(m),A=Y(a),B=Y(b),C=Y(c),E=Y(e),lo=min(M,min(min(A,B),min(C,E))),hi=max(M,max(max(A,B),max(C,E)));vec3 o;
  if(hi-lo>max(.07,hi*.13)){vec2 d=vec2(-((A+B)-(C+E)),(A+C)-(B+E));float r=max((A+B+C+E)*.03,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.)*px;
    vec3 p=.5*(texture2D(t,v-d/6.).rgb+texture2D(t,v+d/6.).rgb),q=p*.5+.25*(texture2D(t,v-d*.5).rgb+texture2D(t,v+d*.5).rgb);float l=Y(q);o=l<lo||l>hi?p:q;}
  else{vec3 s=(a+b+c+e)*.25;o=clamp(m+(m-s)*.45,min(m,min(min(a,b),min(c,e))),max(m,max(max(a,b),max(c,e))));}
  float g=fract(sin(dot(v/px+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453);o+=(g-.5)*.014*(1.-Y(o)*.6);
  gl_FragColor=vec4(o*fade,1.);}`;

export class Post {
  constructor(pass) {
    const T = () => ({ value: null }), P = () => ({ value: new THREE.Vector2() }), F = v => ({ value: v }), D = { d: T(), pj: { value: new THREE.Vector4() } }; this.D = D; const C = this.C = { t: T(), b: T(), ao: T(), sr: T(), so: T(), bloom: F(.2), time: F(0), fade: F(1), warm: F(0), speed: F(0), dof: F(0), foc: F(4), lift: F(0), vig: F(.58), gm: { value: new THREE.Matrix3() }, gl0: { value: new THREE.Vector3() }, px: P(), hp: P(), ...D };
    const mk = (f, u, def = {}) => { const m = pass(f, u); m.defines = def; return m; }; this.ao = [8, 13].map(n => mk(AO, { ...D, px: P(), seed: F(0) }, { N: n, STR: '1.75' })); this.blur = mk(BLUR, { t: T(), px: P() }); this.ssr = mk(SSR, { ...D, t: T(), up: { value: new THREE.Vector3() }, px: P() }); this.rblur = mk(RBLUR, { t: T(), px: P() }); this.soft = mk(SOFT, { t: T(), px: P() }); this.quart = mk(QUART, { t: T(), px: P() }); this.edge = mk(EDGE, { t: T(), px: P(), time: C.time, fade: C.fade }); this.fin = [{}, { FULL: 1 }, { FULL: 1, MIRROR: 1 }].map(d => mk(FINAL, C, d));
  }
  size(W, H, q) {
    this.off(); this.q = q; this.C.px.value.set(W, H); if (!q) return; const w = Math.max(2, W >> 1), h = Math.max(2, H >> 1), o = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }, R = (a, b, e) => { const t = new THREE.WebGLRenderTarget(a, b, { ...o, ...e }); this.r.push(t); return t; }, L = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.a = R(w, h); this.b = R(w, h); this.s = R(w, h, L); this.s2 = R(w, h, L); this.f0 = R(w >> 1, h >> 1, L); this.f = R(w >> 1, h >> 1, L); this.o = R(W, H, { ...L, type: THREE.UnsignedByteType }); this.C.hp.value.set(1 / w, 1 / h); this.w = w; this.h = h; this.W = W; this.H = H;
  }
  off() { for (const t of this.r || []) t.dispose(); this.r = []; }
  /** S: the stage, once the picture is in S.main */
  before(S, cam, mirror) {
    const D = this.D, e = cam.projectionMatrix.elements; D.d.value = S.main.depthTexture; D.pj.value.set(1 / e[0], 1 / e[5], cam.near, cam.far); const C = this.C, q = this.q; C.t.value = S.main.texture; if (!q) return this.fin[0];
    const A = this.ao[q - 1].uniforms; A.px.value.set(1 / this.W, 1 / this.H); S.blit(this.ao[q - 1], this.a); this.blur.uniforms.t.value = this.a.texture; this.blur.uniforms.px.value.set(1 / this.w, 1 / this.h); S.blit(this.blur, this.b); C.ao.value = this.b.texture;
    if (C.dof.value > .01) { const o = this.quart.uniforms, u = this.soft.uniforms; o.t.value = S.main.texture; o.px.value.set(1 / this.W, 1 / this.H); S.blit(this.quart, this.f0); u.t.value = this.f0.texture; u.px.value.set(1 / this.f0.width, 1 / this.f0.height); S.blit(this.soft, this.f); C.so.value = this.f.texture; }
    if (mirror) { const u = this.ssr.uniforms; u.t.value = S.main.texture; u.px.value.set(1 / this.W, 1 / this.H); const M = cam.matrixWorldInverse.elements; u.up.value.set(M[4], M[5], -M[6]).normalize(); S.blit(this.ssr, this.s); this.rblur.uniforms.t.value = this.s.texture; this.rblur.uniforms.px.value.set(1 / this.w, 1 / this.h); S.blit(this.rblur, this.s2); C.sr.value = this.s2.texture; return this.fin[2]; } return this.fin[1];
  }
  after(S, mat) { if (!this.q) { S.blit(mat, null); return; } S.blit(mat, this.o); const u = this.edge.uniforms; u.t.value = this.o.texture; u.px.value.set(1 / this.W, 1 / this.H); S.blit(this.edge, null); }
}

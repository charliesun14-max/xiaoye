// Water you sit in: the hot tub on the penthouse terrace and the bath by the window. You look down through the ripples at tiles, a bench and the lamps under the water; foam where the jets come in.
//   new HotWater(pent)   step(dt)      `jets` goes up while somebody's in it
import { THREE, damp } from './core.js';
import { U } from './render.js';

const V = `varying vec3 vL,vE;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vE=transpose(mat3(modelMatrix))*(w.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}`;
const F = `precision highp float;varying vec3 vL,vE;uniform float uT,uJ,uDay;uniform vec3 uS,uLi,uZen,uHor;uniform vec2 uB;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float sg(float x){return x<0.?-1.:1.;}float sd(float x){return sg(x)*max(abs(x),1e-4);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.3)*.29+vn(p*4.3+3.1)*.16;}
#ifdef BATH
#define NJ 1
vec2 jet(int i){return vec2(uS.x*.62,0.);}
#else
#define NJ 5
vec2 jet(int i){return i==0?vec2(-uS.x*.62,-uS.y*.45):i==1?vec2(-uS.x*.6,uS.y*.5):i==2?vec2(uS.x*.6,-uS.y*.55):i==3?vec2(uS.x*.62,uS.y*.4):vec2(.04,-.02);}
#endif
float H(vec2 p){float h=(fb(p*4.2+vec2(uT*.42,-uT*.3))-.5)*.034*(.25+uJ)+(fb(p*9.7-vec2(uT*.5,uT*.63))-.5)*.013*(.3+uJ);for(int i=0;i<NJ;i++){float d=length(p-jet(i));h+=sin(d*24.-uT*6.2+float(i)*2.1)*exp(-d*3.6)*.008*uJ;}return h;}
/** bright nets of light on the bottom */
float net(vec2 p){vec2 q=p*3.4;q+=vec2(vn(q*.9+uT*.35),vn(q*.9-uT*.3+9.))*1.5;float a=abs(vn(q*1.3+uT*.22)-.5),b=abs(vn(q*1.7-uT*.19+4.)-.5);return pow(max(0.,1.-a*2.6),7.)+pow(max(0.,1.-b*2.6),7.)*.7;}
void main(){
  vec2 p=vL.xz;vec3 e=normalize(vE);float far=length(vE);const float s=.011;float h=H(p);vec3 n=normalize(vec3(h-H(p+vec2(s,0.)),s,h-H(p+vec2(0.,s))));n=normalize(mix(n,vec3(0.,1.,0.),smoothstep(3.,16.,far)*.85));
  vec3 d=refract(e,n,.752);d.y=min(d.y,-.12);vec3 o=vec3(p.x,0.,p.y),c;float L;
  #ifdef BATH
    vec3 R=vec3(uS.x,uS.z,uS.y),a=o/R,b=d/R;float A=dot(b,b),B=dot(a,b),C=min(dot(a,a)-1.,-.0001);L=(-B+sqrt(max(0.,B*B-A*C)))/A;vec3 q=o+d*L,m=-normalize(q/(R*R));
    c=vec3(.93,.935,.92)*(uLi*(.62+.38*m.y)+uLi*.34*net(q.xz*1.5)*smoothstep(.0,.6,m.y));c*=exp(-L*vec3(1.55,.24,.2)*1.5);c+=vec3(.02,.17,.2)*uLi*(1.-exp(-L*1.6));
  #else
    vec2 S2=uS.xy-uB.x,q;float t=uB.y/-d.y,tw=min((sg(d.x)*uS.x-o.x)/sd(d.x),(sg(d.z)*uS.y-o.z)/sd(d.z));vec3 m=vec3(0.,1.,0.);q=o.xz+d.xz*t;
    if(tw<t){L=tw;m=abs(o.x+d.x*tw)>uS.x-.001?vec3(-sg(d.x),0.,0.):vec3(0.,0.,-sg(d.z));}
    else if(abs(q.x)>S2.x||abs(q.y)>S2.y)L=t;
    else{float u=uS.z/-d.y,ui=min((sg(d.x)*S2.x-o.x)/sd(d.x),(sg(d.z)*S2.y-o.z)/sd(d.z));if(ui<u){L=ui;m=abs(o.x+d.x*ui)>S2.x-.001?vec3(-sg(d.x),0.,0.):vec3(0.,0.,-sg(d.z));}else L=u;}
    vec3 w=o+d*L;vec2 g=(m.y>.5?w.xz:abs(m.x)>.5?w.zy:w.xy)/.052,i=floor(g),f=abs(fract(g)-.5);float px=(L+far)*.0016/.052,k=1.-smoothstep(.15,.6,px),r=h2(i+17.);
    c=mix(vec3(.06,.33,.42),mix(vec3(.03,.2,.3),vec3(.22,.6,.66),r*r),k);c=mix(c,vec3(.62,.6,.5),step(.965,r)*k);c*=1.-.45*k*smoothstep(.44-px,.47,max(f.x,f.y));
    float gl=0.;for(int j=0;j<4;j++){vec3 l=vec3(j<2?S2.x*(j==0?1.:-1.):0.,-.62,j<2?0.:S2.y*(j==2?1.:-1.));vec3 v=l-w;float z=dot(v,v);gl+=(.35+.65*max(0.,dot(normalize(v),m)))/(1.+z*4.2);if(z<.0064*1.6)c=vec3(3.2);}
    vec3 lit=uLi*(.4+.6*m.y)+vec3(.42,.95,1.05)*gl*mix(1.05,.28,uDay);c*=lit*(1.+net(w.xz)*(m.y>.5?.75:.25));c*=exp(-L*vec3(1.1,.2,.15));c+=vec3(.02,.27,.33)*(uLi*.6+gl*.34*mix(1.,.4,uDay))*(1.-exp(-L*1.1));
  #endif
  // the sky and the roof on top of it, and the foam
  float fr=.02+.98*pow(clamp(1.-dot(-e,n),0.,1.),5.);vec3 rr=reflect(e,n);c=mix(c,mix(uHor,uZen,smoothstep(0.,.6,abs(rr.y)))*.7+uLi*.16,min(fr,.6));
  float fo=0.;
  #ifdef BATH
    {vec2 g=p-vec2(uS.x*.4,.02);float z=dot(g*vec2(2.2,3.4),g*vec2(2.2,3.4));fo=smoothstep(.4,.62,fb(p*7.+vec2(uT*.02,0.))+.4*exp(-z*3.)-.16);}
  #else
    for(int i=0;i<NJ;i++){vec2 g=p-jet(i);float z=length(g);fo+=exp(-z*z*(i==4?7.:13.))*uJ*(i==4?1.:.9);}{vec2 g=p+vec2(fb(p*3.+uT*.3),fb(p*3.-uT*.27+5.))*.22;fo=clamp(fo*1.25,0.,1.)*smoothstep(.36,.66,fb(g*8.-vec2(uT*.35,uT*.22))+fo*.16)+.35*uJ*smoothstep(.61,.74,fb(g*5.+vec2(-uT*.12,uT*.1)));}
  #endif
  if(fo>.004){vec2 g=p*74.+vec2(vn(p*9.+uT)*2.4);vec2 i=floor(g),f=fract(g);float z=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 q2=vec2(x,y),k2=q2+vec2(h2(i+q2),h2(i+q2+31.))*.8+.1-f;z=min(z,dot(k2,k2));}float puff=fb(p*13.+vec2(uT*.2,-uT*.13)),cell=(.74+.42*puff)*mix(1.,.9+.16*smoothstep(.55,.02,z),1.-smoothstep(.25,.9,far*.0016*74.));vec3 wh=(uLi*.95+vec3(.3,.46,.5)*mix(.55,.05,uDay))*cell;c=mix(c,wh,clamp(fo,0.,1.)*.88);}
  gl_FragColor=vec4(c,mix(.7,1.,clamp(fo*1.5,0.,1.)));
}`;
const D3 = THREE.Vector3;
// half its width, half its length, how deep; the bench: how wide, how far under; where, in room space
const TUBS = [{ key: 'deck', at: [3.35, .562, -11.3], s: [1.25, 1.25, .92], b: [.42, .4], li: [[.3, .29, .33], [.95, .98, 1]] }, { key: 'bed', bath: 1, at: [1.5, .46, -3.35], s: [.815, .335, .34], b: [0, 0], li: [[.66, .58, .47], [.95, .95, .93]] }];

export class HotWater {
  constructor(p, l = TUBS) { this.p = p; this.l = l.map(o => ({ o, m: null, j: .55 })); this.t = 0; }
  step(dt) {
    const p = this.p; this.t = (this.t + dt) % 600; const h = p.hour, day = Math.max(0, Math.min(1, h < 12 ? (h - 5.5) / 1.5 : (18.4 - h) / 1.4)); for (const q of this.l) {
      const o = q.o, R = p.P[o.key]; if (!R?.built || !R.shown) { if (q.m) { p.scene.remove(q.m); q.m.geometry.dispose(); q.m.material.dispose(); q.m = null; } continue; }
      if (!q.m) { const g = o.bath ? new THREE.CircleGeometry(1, 44) : new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); g.scale(o.s[0], 1, o.s[1]); const m = q.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines: o.bath ? { BATH: 1 } : {}, uniforms: { uT: { value: 0 }, uJ: { value: q.j }, uDay: { value: 0 }, uS: { value: new D3(...o.s) }, uB: { value: new THREE.Vector2(...o.b) }, uLi: { value: new D3() }, uZen: U.uZen, uHor: U.uHor }, vertexShader: V, fragmentShader: F })), [x, z] = p.ship.spot(R, o.at[0], o.at[2]); m.position.set(x, R.fy + o.at[1], z); m.rotation.y = R.yaw; m.userData.sea = 1; p.scene.add(m); }
      const u = q.m.material.uniforms, a = o.li[0], b = o.li[1]; q.j = damp(q.j, p.at === 'bath' && p.foot.room === R ? 1 : o.bath ? .12 : .55, .8, dt); u.uT.value = this.t; u.uJ.value = q.j; u.uDay.value = day; u.uLi.value.set(a[0] + (b[0] - a[0]) * day, a[1] + (b[1] - a[1]) * day, a[2] + (b[2] - a[2]) * day);
    }
  }
}

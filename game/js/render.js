// Shared uniforms, city materials, wet-ground reflections, sky, rain and the post chain.
import { Post } from './post.js';
import { CARE, MIRROR } from './lean.js';
import { THREE, lerp, clamp, smooth, col } from './core.js';
import * as POSE from './pose.js';
import { PANO } from './pano.js';
import { WINL, winU } from './winlight.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const U = {
  uLM: { value: null }, uLMR: { value: new THREE.Vector4() },
  uAT: { value: V3() }, uAB: { value: V3() }, uSC: { value: V3() }, uSD: { value: V3(0, 1, 0) },
  uFC: { value: V3() }, uZen: { value: V3() }, uHor: { value: V3() }, uGlow: { value: V3() }, uCityGlow: { value: V3() },
  uNight: { value: 1 }, uLate: { value: 0 }, uWet: { value: .3 }, uRain: { value: 0 }, uTime: { value: 0 }, uFD: { value: .002 },
  uHP: { value: V3() }, uHD: { value: V3(0, 0, 1) }, uHI: { value: 0 }, uKey: { value: .3 }, uRim: { value: 0 },
  uHill: { value: new THREE.Vector4(1e5, 1e5, 1, 0) }, uRT: { value: null }, uRM: { value: new THREE.Matrix4() }, uRefl: { value: 1 }, uNoise: { value: null },
  uSunS: { value: null }, uSun: { value: 0 }, uSunK: { value: 1 }, uCloud: { value: .5 }, uStars: { value: 0 }, uPan: { value: null }, uPlan: { value: 1 }, uShore: { value: new THREE.Vector2(1e5, 1e5) },
  uMist: { value: 0 }, uFlash: { value: new THREE.Vector4(0, .3, 1, 0) }, uWind: { value: new THREE.Vector4(-.94, 0, .34, .1) }, uDrift: { value: new THREE.Vector2() }, uMe: { value: new THREE.Vector4(1e6, 0, 0, .5) },
};

// lines and cells that average out, rather than sparkle, once they are smaller than a pixel. f is how much of the pattern one pixel covers
export const AIRY = /* glsl */`/** the sun for something outdoors that stands in a room of its own. P: where it is, in the room; s: which way the sun is; h: how high the walls on the left and right are, and what's overhead */
float airy(vec3 P,vec3 s,float w,vec3 h){ float a=P.y+s.y/max(abs(s.x),.02)*(s.x>0.?w-P.x:P.x); return (s.x>0.?smoothstep(h.y-.35,h.y+.35,a):smoothstep(h.x-.35,h.x+.35,a))*(h.z>0.?1.-smoothstep(h.z-.4,h.z+.1,a):1.); }
`;
export const SEAM = `
float ln(float d,float w,float f){f=max(f,1e-4);return mix(clamp((min(d+f*.5,w)-max(d-f*.5,-w))/f,0.,1.),0.,smoothstep(8.,40.,f/w));}
float seam(vec2 q,float w,vec2 f){f=max(f,vec2(1e-4));vec2 d=.5-abs(fract(q)-.5),c=clamp((min(d+f*.5,vec2(w))-max(d-f*.5,vec2(-w)))/f,0.,1.);c=mix(c,vec2(w*2.),smoothstep(.35,.9,f));return max(c.x,c.y);}
float cel(vec2 f){return 1.-smoothstep(.2,.7,max(f.x,f.y));}`;
export const MASON = /* glsl */`float vnoise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),f.x),f.y);}
/* what a landmark's wall is made of, drawn from where it stands. 5: cut stone in courses, 6: brick, 8: cast concrete, 11: glazed tiles, 12: plaster. land.js has the names */
vec3 mason(float k,vec3 p,vec3 n,float y){
  if(abs(n.y)>.6)return vec3(1.);
  vec2 u=vec2(abs(n.x)>.5?p.z:p.x,y),fu=fwidth(u); float s=1.,v=.5;
  if(k<5.5){ vec2 z=vec2(1.24,.52),q=u/z,f=fu/z; q.x+=.5*mod(floor(q.y),2.); float c=cel(f),w=fract(q.y); v=mix(.5,h21(floor(q)+3.),c); s=.9+.2*v; s+=c*(smoothstep(.8,.95,w)*.13-smoothstep(.2,.05,w)*.13); s*=1.-.62*seam(q,.02,f); s*=mix(1.,.9+.2*vnoise(u*vec2(9.,11.)),cel(fu*9.)); }
  else if(k<7.){ vec2 z=vec2(.25,.083),q=u/z,f=fu/z; q.x+=.5*mod(floor(q.y),2.); v=mix(.5,h21(floor(q)+7.),cel(f)); s=.78+.44*v; s*=1.-.42*seam(q,.07,f); }
  else if(k>10.5&&k<11.5){ vec2 z=vec2(.243,.066),q=u/z,f=fu/z; float c=cel(f); v=mix(.5,h21(floor(q)+5.),c); s=.9+.2*v; s*=1.-.3*max(seam(vec2(q.x,.5),.012,vec2(f.x,1e-4)),seam(vec2(.5,q.y),.05,vec2(1e-4,f.y))); } // glazed strips, one over the other
  else if(k>11.5){ v=.5; s=.95+.1*mix(.5,h21(floor(u*48.)),cel(fu*48.)); float d=u.y-1.06; s*=mix(1.,.72,smoothstep(.012+fu.y,.0,d))*(1.-.35*ln(d,.014,fu.y)); } // plaster, painted darker as high as people lean on it
  else { vec2 z=vec2(2.6,1.32),q=u/z,f=fu/z; v=mix(.5,h21(floor(q)+1.),cel(f)); s=.93+.14*v; s*=1.-.4*seam(q,.007,f); vec2 h=abs(abs(fract(q)-.5)-vec2(.31,.27))*z; s*=1.-.5*smoothstep(.045,.03,length(h))*cel(fu*18.); }
  s*=mix(.8,1.08,vnoise(u*vec2(.23,.11)))*mix(.84,1.08,vnoise(vec2(u.x*2.1,u.y*.16)+9.)); // weather, and what runs down from the ledges
  s*=mix(.66,1.,smoothstep(-.1,1.3,y+.5*vnoise(vec2(u.x*1.3,4.)))); // and what splashes up from the street
  return vec3(s)*mix(vec3(.96,1.,1.04),vec3(1.05,1.,.93),v);
}
`;
export const COMMON = /* glsl */`
uniform sampler2D uLM,uSunS; uniform float uSun,uSunK; uniform vec4 uLMR;
uniform vec4 uHill; uniform vec3 uAT,uAB,uSC,uSD,uFC,uGlow,uHP,uHD,uHor,uZen; uniform vec2 uShore;
uniform float uNight,uLate,uWet,uRain,uTime,uFD,uHI,uMist;
#ifdef PERSON
uniform float uKey,uRim; // people never go quite black: the darker it is where they stand, the more of this they get
#endif
#ifdef INDOOR
uniform vec3 uRc,uRa,uRn,uRm; uniform float uRo; uniform vec4 uAir; uniform mat4 uAirM; uniform float uAirW;
${AIRY}${WINL}#endif
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
${SEAM}
float hg(vec3 p){float k=clamp((1.-length(p.xz-uHill.xy)/uHill.z)*1.1494,0.,1.);return p.y-uHill.w*k*(.55+.45*k*(3.-2.*k));} // height over the street, or over the side of the hill (baseH in plan.js)
vec3 lamp(vec2 xz){vec3 l=texture2D(uLM,(xz-uLMR.xy)*uLMR.zw).rgb;l*=l*4.6;vec2 h=xz-vec2(436.,88.);float q=dot(h,h);if(q<2500.)l+=vec3(.62,.46,.32)*exp(-q/240.);return l/(1.+l*.42);}
#ifdef GROUND
#define HEAD 4.6 // on the road, the light of your own lamps has to be seen from behind the car
#else
#define HEAD (max(dot(n,-d),0.)*.6+.35)
#endif
vec3 spill(vec2 xz,vec3 t){vec3 w=textureLod(uLM,(xz-uLMR.xy)*uLMR.zw,5.3).rgb;float m=max(w.r,max(w.g,w.b));return (w*.32+t*m*1.05)*(.32+m*1.7);} // everything that shines in a street, spread over all of it
vec2 sunny(vec3 p,vec3 n){vec2 e=texture2D(uSunS,(p.xz+n.xz*.75-uLMR.xy)*uLMR.zw).rg;e=60.*e/(1.002-e)-p.y-max(n.y,0.)*.12-max(p.y,0.)*.012;vec2 s=1.-smoothstep(vec2(.1),vec2(.9),e),b=exp(-max(e,0.)/26.);return vec2(mix(s.g,s.r,uSunK),mix(b.g,b.r,uSunK));} // daylight.js: how high you'd have to be here to stand in the sun. y: how near the sunlight is, and so how much of it comes back off the walls and the street
vec3 lightAt(vec3 p,vec3 n,float ao){
  #ifdef INDOOR
  vec3 li=(uRa*(.75+.25*n.y)+uRc*(.42+.58*max(n.y*.7+n.z*.2+.25,0.))+uRn*(.5+.5*n.x)+uRm*(.5-.5*n.x))*mix(.2,1.,uRo);
  float lm=max(dot(li,vec3(.3,.55,.15)),.001),le=max(lm-.5,0.); li*=(min(lm,.5)+le/(1.+le*1.9))/lm; // the brightest rooms don't wash a face out to white
  if(uWk+uVh.y>.5||uTq.w>.001){ vec3 Q=(uAirM*vec4(p,1.)).xyz; mat3 A=mat3(uAirM); vec3 m=A*n; if(uWk+uVh.y>.5)li+=through(Q,m,A*uSD,p)*.8; if(uTq.w>.001)li+=beam(Q,m)*.8; } // what comes in through the window falls on people too
  if(uAir.w*uSun<.004)return li;
  { vec2 s=sunny(p,n); s.x*=airy((uAirM*vec4(p,1.)).xyz,mat3(uAirM)*uSD,uAirW,uAir.xyz); vec3 l=mix(uAB,uAT,n.y*.5+.5)*vec3(1.07,.99,.84)+uSC*vec3(1.,.95,.86)*(.05+.13*s.y)*(.8+.2*n.y)+uSC*max(dot(n,uSD),0.)*s.x; float m=max(l.r,max(l.g,l.b)); if(m>.9)l*=(.9+(m-.9)/(1.+(m-.9)*.55))/m; return mix(li,l,uSun*uAir.w); } // an open deck, by day
  #endif
  vec3 l=mix(uAB,uAT,n.y*.5+.5)*ao;
  { float q=smoothstep(3.,17.,p.y); if(uSun>.001){ vec2 s=sunny(p,n); q=mix(q,s.x,uSun); l=mix(l,l*vec3(1.07,.99,.84),uSun)+uSC*vec3(1.,.95,.86)*uSun*(.05+.13*s.y)*(.8+.2*n.y)*ao; } l+=uSC*max(dot(n,uSD),0.)*q; float m=max(l.r,max(l.g,l.b)); if(uSun>.001&&m>.9)l*=mix(1.,(.9+(m-.9)/(1.+(m-.9)*.55))/m,uSun); } // the eye gets used to the sun
  { float y=max(hg(p)-2.,0.),q=.5+.5*sin(p.x*.043+sin(p.z*.031)*1.7+1.3),s=.5+.5*sin(p.z*.037-p.x*.019+4.1); vec3 tn=mix(mix(vec3(.72,.2,.86),vec3(.14,.62,.98),q),vec3(1.,.42,.22),s*s*.5); l+=tn*uNight*(.075*exp(-y/22.)+.03*exp(-y/90.))*(1.+max(n.y,0.)*(smoothstep(6.,13.,hg(p))*1.6-.45)); l+=spill(p.xz,tn)*uNight*exp(-y/9.)*(.7+.3*n.y); l+=vec3(.085,.10,.135)*uNight*(.65+.35*n.y)*exp(-y/26.); } // and the glow of the sky over it, in the parks as well // a city this bright lights its own walls
  { float k=1.-smoothstep(uHill.z*.86,uHill.z,length(p.xz-uHill.xy)); l+=vec3(.105,.135,.175)*k*uNight*(.72+.28*n.y)*exp(-max(hg(p)-9.,0.)/14.); } // under the trees on the hill: the sky over a city never goes dark
  l+=lamp(p.xz+n.xz*1.6)*exp(-max(hg(p)-1.5,0.)/7.)*(.75+.25*n.y)*uNight;
  vec3 d=p-uHP;float r=length(d);d/=max(r,.01);
  float c=dot(d,uHD);
  l+=vec3(1.,.93,.8)*uHI*(smoothstep(.80,.985,c)*.7+smoothstep(.955,.995,c)*.6)*smoothstep(.3,4.5,r)/(1.+r*r*.0042)*HEAD;
  #ifdef PERSON
  l+=vec3(.50,.50,.60)*uKey*(.45+.55*max(dot(n,normalize(cameraPosition-p)),0.))*exp(-3.2*dot(l,vec3(.3,.6,.1)));
  #endif
  return l;
}
vec3 fogged(vec3 c,vec3 p){
  vec3 d=p-cameraPosition;float L=length(d);d/=L;
  float f=L*uFD*(1.+uRain*.9);
  if(uMist>0.){ float a=max(cameraPosition.y,0.)/24.,b=max(hg(p),0.)/24.,e=b-a; f+=L*uMist*(abs(e)<.02?exp(-a):(exp(-a)-exp(-b))/e); } // fog lies thick on the street and thins out above the roofs
  f=1.-exp(-f);
  vec3 g=uFC+uGlow*pow(max(dot(d,uSD),0.),6.)*.6;
  g+=lamp(p.xz)*(.028+min(uMist*5.,.13))*uNight*exp(-max(hg(p),0.)/14.);
  return mix(c,g,f);
}`;

/** a picture seen from so close that its dots are bigger than the screen's. Between four dots there's a lightest and a darkest, and wherever they're far apart the way from one to the other gets shorter: an edge stays an edge, and it keeps its curve. From further off it's the plain picture */
export const CRISP = /* glsl */`vec4 crisp(sampler2D s,vec2 uv){ vec2 z=vec2(textureSize(s,0)),q=uv*z,f=fwidth(q); float m=max(f.x,f.y); if(m>.75)return texture2D(s,uv); vec2 i=floor(q-.5),t=q-.5-i; t=t*t*(3.-2.*t); ivec2 o=ivec2(mod(i,z)),e=ivec2(mod(i+1.,z));
vec4 a=texelFetch(s,o,0),b=texelFetch(s,ivec2(e.x,o.y),0),c=texelFetch(s,ivec2(o.x,e.y),0),d=texelFetch(s,e,0),v=mix(mix(a,b,t.x),mix(c,d,t.x),t.y),l=min(min(a,b),min(c,d)),r=max(max(max(a,b),max(c,d))-l,vec4(1e-4));
float w=max(m*.8,.16); vec4 u=clamp(((v-l)/r-.5)/(2.*w)+.5,0.,1.); return mix(v,l+r*u*u*(3.-2.*u),smoothstep(.05,.16,max(r.x,max(r.y,r.z)))*smoothstep(.75,.4,m)); }`;
export const VERT = /* glsl */`
#ifdef CAST
uniform vec3 uLP[8],uSD;uniform float uLR,uDayS,uSunK;uniform sampler2D uSunS;uniform vec4 uLMR;varying vec2 vS;
uniform vec4 uWn[4],uWp[4];uniform vec3 uWz;uniform float uWk;uniform mat4 uAirM;
/** indoors by day: how much sun a point gets through the windows (see winlight.js). w: the same point outside, S0: where the sun is, in the room's own space */
float winK(vec3 P,vec3 S0,vec3 w){ vec3 S=normalize(vec3(S0.x,S0.y*.4,S0.z)); float K=0.; for(int i=0;i<4;i++){ if(float(i)+.5>uWk)break; vec4 r=uWn[i],q=uWp[i]; bool bk=q.x<.5; float sg=q.x>1.5?1.:-1.,So=bk?-S.z:S.x*sg; if(So<.04)continue; float t=max(bk?P.z+uWz.y:q.x>1.5?uWz.x-P.x:P.x,0.)/So,s=.03+t*.02;
  vec2 v=vec2((bk?P.x:P.z)+(bk?S.x:S.z)*t,P.y+S.y*t),a=smoothstep(r.xz-s,r.xz+s,v)*(1.-smoothstep(r.yw-s,r.yw+s,v)); vec3 o=w+vec3(uSD.x,uSD.y*.4,uSD.z)*t/length(vec3(uSD.x,uSD.y*.4,uSD.z))+uSD*min(3.2/max(bk?-S0.z:S0.x*sg,.05),14.); vec2 e=textureLod(uSunS,(o.xz-uLMR.xy)*uLMR.zw,0.).rg; e=1.-smoothstep(vec2(.1),vec2(1.4),60.*e/(1.002-e)-o.y); K=max(K,smoothstep(.04,.2,So)*a.x*a.y*mix(e.g,e.r,uSunK)); } return K; }
#endif
attribute vec4 aCol; attribute vec2 aX;
#ifdef PERSON
attribute vec4 iA; attribute vec4 iB;
#endif
#ifdef POSE
${POSE.HEAD}
#endif
varying vec2 vUv; varying vec3 vW,vN; varying vec4 vC; flat varying vec2 vX;
uniform float uTime; uniform vec4 uWind;
#ifdef GRASS
uniform vec4 uMe;
#endif
void main(){
  vUv=uv; vC=aCol; vX=aX;
  vec3 p=position, n=normal;
  #ifdef PERSON
    vUv=vec2(position.x*1.3+position.z*.8,position.y); // cloth creases by where it is on the body
    float part=aX.y, a=0.; vec2 piv=vec2(.86,0.);
    float ph=iA.w+uTime*7.5;
    if(part>.5&&part<1.5)a=sin(ph); else if(part>1.5&&part<2.5)a=-sin(ph);
    else if(part>2.5&&part<3.5){a=-sin(ph)*.8;piv.x=1.36;} else if(part>3.5){a=sin(ph)*.8;piv.x=1.36;}
    float wk=iB.w,md=0.,kk=0.; if(wk>=10.){md=floor(wk+.001);kk=fract(wk+.001);wk=.05;} a*=wk*.62;
    if(md>9.5){ // fists: 10 right, 11 left, 12 on guard, 13 kick, 14 hurt, 15 winding up
      if(part>2.5&&part<3.5)a=md<10.5?-.95:md<11.5?-1.-kk*.65:md<13.5?-1.:md<14.5?.7:-.8;
      else if(part>3.5)a=md<10.5?-1.-kk*.65:md<13.5?-.95:md<14.5?.9:-.9+kk*1.7;
      else if(part>1.5)a=md>12.5&&md<13.5?-1.5*kk:-.16; else if(part>.5)a=.18;
    }
    float kn=0.;
    if(md>15.5){ // 16 gun up, legs walking by the fraction. 17 down on one knee by the fraction, gun up. 18 the same with the hands down
      if(part>2.5)a=md>17.5&&md<18.5?-.35:part<3.5?-1.5:-1.12;
      else if(part>.5){ float bw=md>18.5?-1.:1.; if(md<16.5||md>18.5){ a=(part<1.5?1.:-1.)*sin(ph*1.25)*.72*kk-.1; kn=kk*1.05*max(0.,(part<1.5?-bw:bw)*cos(ph*1.25))+.16; } else { a=part<1.5?-1.45*kk:.12*kk; kn=part<1.5?1.45*kk:1.35*kk; } }
    }
    #ifdef POSE
${POSE.glsl(POSE.PRE)}
    #endif
    float gw=part>.47&&part<.5?1.:0.; if(gw>.5){ // a long skirt goes where the legs under it go
      float w1=smoothstep(.13,-.13,p.x),h=smoothstep(.93,.68,p.y),a1=sin(ph)*wk*.62,a2=-a1,k1=wk*.8*max(0.,-cos(ph)),k2=wk*.8*max(0.,cos(ph));
      #ifdef POSE
        a1+=iR.x; a2+=iR.z; k1+=iR.y; k2+=iR.w;
      #endif
      a=mix(a2,a1,w1)*h; kn=max(0.,mix(k2,k1,w1))*h*mix(.55,1.,smoothstep(.5,1.1,abs(a))); p.x+=sin(uTime*1.6+iA.w+p.y*4.)*.011*h; p.z+=cos(uTime*1.3+iA.w+p.y*3.)*.009*h; }
    float s=sin(a),c=cos(a);
    vec2 q=vec2(p.y-piv.x,p.z); if(kn>0.&&q.x<-.38){float s2=sin(kn),c2=cos(kn);vec2 r=vec2(q.x+.38,q.y);q=vec2(r.x*c2-r.y*s2-.38,r.x*s2+r.y*c2);} if(part>.5||gw>.5){p.y=piv.x+q.x*c-q.y*s; p.z=q.x*s+q.y*c; float ny=n.y;n.y=ny*c-n.z*s;n.z=ny*s+n.z*c;}
    p.y+=abs(sin(ph))*.035*wk; if(md>16.5&&md<18.5)p.y-=.38*kk; else if(md>15.5)p.y+=(1.-abs(sin(ph*1.25)))*.05*kk-.015;
    #ifdef POSE
${POSE.glsl(POSE.POST)}
    #endif
    if(aX.x>.5&&aX.x<1.5)vC.rgb*=iA.rgb; else if(aX.x>2.5){float q=fract(sin(dot(iA.xyz,vec3(12.99,78.23,37.72))+dot(iB.xyz,vec3(26.65,49.38,64.17)))*43.7);vC.rgb=q<.24?vec3(.56,.55,.52):q<.5?vec3(.02,.02,.024):q<.64?vec3(.1,.11,.13):q<.75?vec3(.035,.05,.12):q<.86?vec3(.15,.075,.035):q<.94?vec3(.36,.29,.2):vec3(.3,.03,.035);} else if(aX.x>1.5)vC.rgb*=iB.rgb;
  #endif
  #if defined(COLONLY)&&!defined(PERSON)&&!defined(USE_INSTANCING)
    if(aX.y>8.5&&aX.y<9.5){ float q=uTime*1.35+p.x*.5+p.z*.5,k=aX.x*(.5+uWind.w*2.4); p.x+=(sin(q)*.055+sin(q*2.3+p.y)*.018+uWind.x*uWind.w*.14)*k; p.z+=(cos(q*.87)*.055+cos(q*2.1+p.y)*.018+uWind.z*uWind.w*.14)*k; } // lanterns and washing over the lanes, by how far they hang down
  #endif
  #if (defined(COLONLY)||defined(LEAF))&&!defined(PERSON)&&defined(USE_INSTANCING)
    if(aX.y>6.5){ float q=uTime*1.25+instanceMatrix[3].x*.7+instanceMatrix[3].z*.3; float k=max(0.,p.y-1.8)*(.8+uWind.w*3.2); p.x+=(sin(q)*.02+sin(q*2.7+p.z*2.+p.y)*.012+uWind.x*uWind.w*.012)*k; p.z+=(cos(q*.83)*.018+sin(q*3.1+p.x*2.)*.012+uWind.z*uWind.w*.012)*k; } // leaves in the wind
  #endif
  vec4 w=vec4(p,1.);
  #ifdef USE_INSTANCING
    w=instanceMatrix*w; n=mat3(instanceMatrix)*n;
    #ifdef GRASS
      { vec3 o=instanceMatrix[3].xyz; float t=max(position.y,0.)*instanceMatrix[1][1],g=1.-smoothstep(12.5,18.,distance(cameraPosition,o)+fract(o.x*7.3+o.z*3.1)*2.5); g*=smoothstep(.7,1.7,distance(cameraPosition,o)); float q=uTime*(1.1+uWind.w)+o.x*.55+o.z*.4;
        w.xyz=o+(w.xyz-o)*g; vec2 d=o.xz-uMe.xz; float m=smoothstep(uMe.w+.35,uMe.w*.4,length(d))*step(abs(o.y-uMe.y),1.2); // it lies down where you step
        w.xz+=(uWind.xz*(uWind.w*1.6+.12)*(.7+.5*sin(q))+vec2(sin(q*1.9+o.z),cos(q*1.6+o.x))*.09)*t*g+normalize(d+.001)*m*t*1.1; w.y-=m*t*.75*g; n=vec3(0.,1.,0.); }
    #endif
    #ifdef USE_INSTANCING_COLOR
      #ifndef PERSON
      if(aX.x>.5)vC.rgb*=instanceColor;
      #endif
    #endif
  #endif
  w=modelMatrix*w; vW=w.xyz; vN=normalize(mat3(modelMatrix)*n);
  #ifdef CAST
  { mat4 O=modelMatrix;
    #ifdef USE_INSTANCING
    O=O*instanceMatrix;
    #endif
    vec3 b=O[3].xyz,L=vec3(0.,-99.,0.); float d1=1e9,d2=1e9; for(int i=0;i<8;i++){ if(uLP[i].y<b.y+1.8||uLP[i].y>b.y+14.)continue; vec2 q=uLP[i].xz-b.xz; float d=dot(q,q); if(d<d1){ d2=d1; d1=d; L=uLP[i]; } else if(d<d2)d2=d; }
    d1=sqrt(d1); d2=sqrt(d2); float gy=b.y+.022,t=(L.y-gy)/max(L.y-w.y,.45); vS=vec2(L.y>-9.?smoothstep(uLR,uLR*.35,d1)*smoothstep(0.,uLR*.16,d2-d1):0.,clamp((w.y-b.y)/2.,0.,1.));
    float ws=0.; if(uDayS>1.5){ vec3 P=(uAirM*vec4(b,1.)).xyz,S0=mat3(uAirM)*uSD; ws=winK(P+vec3(0.,.9,0.),S0,b+vec3(0.,.9,0.)); if(ws>.12){ float hh=max(w.y-gy,0.); vec2 o=-uSD.xz/max(uSD.y*.4,.03)*hh; vec3 q=vec3(w.x+o.x,gy,w.z+o.y); vS=vec2(min(LAK*smoothstep(.12,.5,ws)*winK((uAirM*vec4(q,1.)).xyz,S0,q),1.),clamp(hh/3.2,0.,1.)); w.xyz=q; } else vS.x*=1.-ws/.12; } // somebody in the sun from a window has that shadow, and nobody else's
    if(ws>.12){} else if(uDayS>.5&&uDayS<1.5){ vec2 e=textureLod(uSunS,(b.xz-uLMR.xy)*uLMR.zw,0.).rg;float hh=max(w.y-gy,0.); e=1.-smoothstep(vec2(.2),vec2(1.4),60.*e/(1.002-e)-b.y); vS=vec2(mix(e.g,e.r,uSunK),clamp(hh/3.2,0.,1.)); w.xyz=vec3(w.x-uSD.x/max(uSD.y,.3)*hh,gy,w.z-uSD.z/max(uSD.y,.3)*hh); } // by day it's the sun, for anybody the sun can reach
    else w.xyz=vec3(L.x+(w.x-L.x)*t,gy,L.z+(w.z-L.z)*t); }
  #endif
  gl_Position=projectionMatrix*viewMatrix*w;
  #ifndef PERSON
  if(aX.y<-.5)gl_Position.z+=aX.y*gl_Position.w*6e-7; // thin things on far walls, in the order they lie on each other
  #endif
}`;

const FRAG = /* glsl */`
#ifndef COLONLY
uniform sampler2D map;
#endif
#ifdef LEAF
uniform float uTS;
#endif
#ifdef FACADE
uniform sampler2D emap;
#endif
varying vec2 vUv; varying vec3 vW,vN; varying vec4 vC; flat varying vec2 vX;
${COMMON}
#ifdef SHINE
uniform float uLamp; // a car with nobody in it has its lights off
${PANO}
// through the side window of a bus: seats, whoever is in them, poles, the lights along the ceiling and the windows on the other side. q: along the bus and up. d: the way you look, x going in
vec3 cabin(vec2 q,vec3 d){
  d.x=max(d.x,.035); float far=2.36/d.x,ty=d.y>0.?(2.6-q.y)/max(d.y,1e-4):(.98-q.y)/min(d.y,-1e-4),t=min(far,ty); vec3 p=vec3(d.x*t,q.y+d.y*t,q.x+d.z*t),c;
  if(ty<far)c=d.y>0.?mix(vec3(.5,.54,.58),vec3(2.1,2.25,2.4),smoothstep(.17,.11,abs(p.x-1.18))*step(.1,fract(p.z/1.42))):vec3(.07,.075,.09);
  else { float w=fract((p.z+4.1)/1.42); c=p.y>1.5&&p.y<2.48&&w<.915?vec3(.012,.015,.03)+vec3(.05,.022,.06)*h21(vec2(floor(p.z*1.7),floor(p.y*5.))):vec3(.26,.28,.3)*(.4+.4*p.y/2.5); }
  for(int i=0;i<5;i++){ float X=i==0?1.98:i==1?1.6:i==2?1.12:i==3?.74:.34,u=X/d.x; if(u>t)continue; float y=q.y+d.y*u,z=q.x+d.z*u+20.; if(y>2.6||y<.98)continue;
    if(i==2){ float a=abs(fract(z/1.6)-.5)*1.6; if(a<.02)c=vec3(.85,.62,.12); else { float b=abs(fract(z/.4)-.5)*.4; if(abs(y-2.4)<.012)c=vec3(.6,.63,.66); else if(y>2.2&&y<2.4&&(b<.008||y<2.27&&b<.045&&!(y>2.215&&y<2.25&&b<.03)))c=vec3(.7,.72,.7); } continue; }
    float k=floor(z/.8),f=(z-k*.8)+(y-1.5)*.1,h=h21(vec2(k*1.7+3.,float(i)*5.3)),g=.26+.3*smoothstep(1.2,2.3,y);
    if(h<.44){ vec2 e=vec2(f-.35,y-2.03); vec3 s=mix(vec3(.62,.42,.3),vec3(.72,.53,.4),fract(h*37.)),hr=mix(vec3(.03,.026,.03),vec3(.3,.29,.28),step(.36,h)); if(length(e*vec2(1.18,.92))<.115)c=(e.x<.02+e.y*.5||e.y>.055?hr:s)*g*1.35; else if(y<1.9-pow(abs(f-.31)*3.6,3.)&&abs(f-.31)<.17)c=mix(vec3(.08,.09,.13),mix(vec3(.42,.16,.15),vec3(.2,.3,.44),fract(h*91.)),fract(h*53.))*g*1.3; else if(y<1.96&&abs(f-.31)<.05)c=s*g; }
    if(f>.03&&f<.13&&y<1.93||f>.03&&f<.52&&y<1.4)c=vec3(.08,.2,.42)*g*1.2; else if(f>.045&&f<.115&&y<2.0)c=vec3(.07,.075,.09); }
  return c;
}
#endif
#ifdef FACADE
// a room behind every lit window: where the line of sight meets its back wall, sides, ceiling or floor
vec3 rooms(vec2 q,vec3 n,vec3 v,float h,float h2){
  vec3 T=vec3(n.z,0.,-n.x),dx=dFdx(vW),dy=dFdy(vW); vec2 ux=dFdx(q),uy=dFdy(q); float a1=dot(dx,T),b1=dx.y,a2=dot(dy,T),b2=dy.y,det=a1*b2-a2*b1; if(abs(det)<1e-9)return vec3(1.);
  vec2 s=vec2(ux.x*b2-uy.x*b1,uy.y*a1-ux.y*a2)/det,f=fract(q); vec3 d=vec3(-dot(v,T)*s.x,-v.y*s.y,max(dot(v,n),.02)/3.4),o=vec3(f,0.);
  vec3 t=vec3(((d.x>0.?1.:0.)-f.x)/d.x,((d.y>0.?1.:0.)-f.y)/d.y,1./d.z); float k=min(t.x,min(t.y,t.z)); vec3 p=o+d*k; float dim=1.16-.42*p.z;
  float r1=fract(h*57.3),r2=fract(h2*31.7),r3=fract(h*91.1+h2); vec3 wall=mix(vec3(1.),mix(vec3(1.25,.95,.7),vec3(.72,1.,1.22),r1),.55);
  if(k==t.z){ vec3 c=wall; vec2 u=p.xy; // the back wall
    if(r2<.4){ float w=step(.12,u.x)*step(u.x,.88)*step(u.y,.72); float sh=step(.12,fract(u.y*7.)); vec3 bk=mix(vec3(.4),1.5*fract(vec3(3.1,7.7,5.3)*h21(vec2(floor(u.x*22.),floor(u.y*7.)+h*9.))),.75); c=mix(c,bk*sh,w); } // shelves
    else if(r2<.75){ vec2 g=abs(u-vec2(.3+.4*r3,.62)); c=mix(c,.35+1.6*fract(vec3(1.3,2.9,4.1)*(r1+floor(u.x*16.)*.13)),step(g.x,.13)*step(g.y,.09)); c*=1.-.45*step(abs(u.x-(.78-.5*r3)),.09)*step(u.y,.66); } // a picture and a door
    else c=mix(c,vec3(.35,.75,1.5)*(1.1+.5*sin(uTime*3.+h*40.)),step(abs(u.x-.5),.2)*step(abs(u.y-.52),.13)); // the television is on
    float px=.5+.32*sin(uTime*(.05+.07*r1)+h*60.); if(r3<.42){ vec2 g=u-vec2(px,0.); float b=min(step(abs(g.x),.075)*step(g.y,.46),1.)+step(length((g-vec2(0.,.53))*vec2(1.,.8)),.05); c*=1.-.82*min(b,1.); } // somebody about
    return c*dim; }
  if(k==t.y)return d.y>0.?mix(wall*.8,vec3(2.6),smoothstep(.2,.1,length((p.xz-vec2(.5,.45))*vec2(1.,.7))))*dim:vec3(.62,.46,.34)*dim*(.8+.2*step(.06,fract(p.x*5.)));
  return wall*.78*dim;
}
#endif
#ifndef COLONLY
${CRISP}
#endif
#if !defined(FACADE)&&!defined(COLONLY)&&!defined(LEAF)
${MASON}#endif
void main(){
  vec3 n=normalize(vN); vec3 a=vC.rgb; vec3 e=vec3(0.);
  float ao=mix(.5,1.,smoothstep(0.,7.,vW.y));
  #ifdef FACADE
    a*=crisp(map,vUv).rgb;
    float m=crisp(emap,vUv).r;
    vec2 cell=floor(vUv*24.);
    float h=h21(cell+vX.x*17.3), h2=h21(cell*1.7+vX.x*5.1);
    float ratio=vX.y*(1.-uLate*.82);
    float lit=smoothstep(ratio+.02,ratio-.02,h);
    vec3 wc=h2<.62?mix(vec3(1.,.66,.33),vec3(1.,.83,.6),fract(h2*7.)):(h2<.93?vec3(.82,.94,1.):mix(vec3(.4,.7,1.),vec3(1.,.4,.7),fract(h2*31.)));
    vec3 v=normalize(cameraPosition-vW);
    e=wc*m*lit*uNight*(.35+fract(h*37.)*.95)*vC.a;
    { float near=smoothstep(95.,40.,distance(cameraPosition,vW)); if(near*lit*m>.02&&abs(n.y)<.5)e*=mix(vec3(1.),rooms(vUv*24.,n,v,h,h2),near); }
    float fr=.12+.75*pow(1.-max(dot(n,v),0.),4.);
    vec3 r=reflect(-v,n);
    vec3 sky=mix(uHor,uZen,smoothstep(0.,.6,abs(r.y)));
    sky+=uSC*pow(max(dot(r,uSD),0.),40.)*3.;
    vec3 L=lightAt(vW,n,ao);
    vec3 c=a*L; c=mix(c,sky,fr*smoothstep(.02,.4,m)*(1.-lit*uNight*.7));
  #else
    #ifndef COLONLY
      #ifdef LEAF
      vec4 t=texture2D(map,vUv);
      #else
      vec4 t=crisp(map,vUv);
      #endif
      #ifdef LEAF
        { vec2 q=vUv*uTS,x=dFdx(q),y=dFdy(q); if(t.a*(1.+max(0.,.5*log2(max(dot(x,x),dot(y,y))))*.3)<.45)discard; float d=distance(cameraPosition,vW); if(d<3.3&&vW.y>2.75&&h21(floor(gl_FragCoord.xy))>smoothstep(1.3,3.3,d))discard; } // far off, a leaf is less than a pixel: keep as much of the crown as there was
      #else
      if(t.a<.35)discard;
      #endif
      #ifdef FRONT
      float ot=smoothstep(.86,.7,t.a);
      #endif
      a*=t.rgb;
      #ifndef LEAF
      { float k=vX.y<-.5?fract(-vX.y):0.; k=k>.2&&k<.4?6.:k>.4&&k<.6?5.:k>.6&&k<.8?8.:vX.y; if(k>4.5)a*=mason(k,vW,n,hg(vW)); }
      #endif
    #endif
    float open=vX.x>1.5||vX.x<=0.?1.:smoothstep(uLate-.02,uLate+.02,vX.x);
    #ifdef COLONLY
      open=1.;
    #endif
    #ifdef PERSON
      float sk=vC.a<-.5&&vC.a>-1.5?1.:0.,hr=vC.a<-1.5?1.:0.,cl=1.-max(sk,hr); vec3 pv=normalize(cameraPosition-vW);
      { vec2 q=vUv*vec2(17.,30.)+vec2(0.,vUv.x*13.),i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float w=mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),f.x),f.y);a*=1.+cl*(w-.55)*.18*smoothstep(26.,9.,distance(cameraPosition,vW)); }
    #endif
    vec3 L0=lightAt(vW,n,ao);
    #ifdef PERSON
      { float m=dot(L0,vec3(.34,.5,.16)); if(m>.9)L0*=(.9+(m-.9)/(1.+(m-.9)*1.1))/m; } // under bright shop lights faces keep their color
    #endif
    #ifdef FRONT
    vec3 c=a*L0*mix(1.,.3,clamp(vC.a*1.6,0.,1.)*open*(1.-ot))*(1.-.34*ot*uNight);
    #else
    vec3 c=a*L0*mix(1.,.3,clamp(vC.a*1.6,0.,1.)*open);
    #endif
    #ifdef PERSON
      { float lum=dot(L0,vec3(.34,.5,.16)),d=max(dot(n,pv),0.); vec3 h=normalize(pv+vec3(.25,1.1,.15));
        c+=sk*(a*vec3(.20,.055,.03)*lum*(1.-d*.6)+L0*.05*pow(max(dot(n,h),0.),22.)); // blood under the skin, and a little shine on it
        vec3 T=normalize(vec3(-n.x*n.y,1.-n.y*n.y+.001,-n.z*n.y)); float th=dot(T,h); c+=hr*L0*(a*1.4+.045)*pow(max(0.,1.-th*th),26.)*.9; // the ring of light on hair
        c+=cl*a*L0*.32*pow(max(1.-d,0.),3.); } // cloth catches light at its edges
      { float m=max(c.r,max(c.g,c.b)); if(m>.55)c*=(.55+(m-.55)/(1.+(m-.55)*1.6))/m; } // a white shirt under a bright sign is a shirt, not a lamp
    #endif
    #ifdef PERSON
    c+=vec3(.42,.58,.85)*uRim*pow(1.-max(dot(n,normalize(cameraPosition-vW)),0.),2.2)*(.16+.84*smoothstep(5.,17.,distance(cameraPosition,vW))); // in a fight, an edge of light round everybody: black coats at night
    #endif
    #if defined(COLONLY)&&!defined(PERSON)&&!defined(SHINE)
      { float m=max(c.r,max(c.g,c.b)); if(m>.5)c*=(.5+(m-.5)/(1.+(m-.5)*1.7))/m; } // white things under a bright lamp keep their shape
    #endif
    #ifndef COLONLY
      a=pow(a,vec3(1.12));
    #endif
    e=a*max(vC.a,0.)*mix(.05,1.,open)*mix(.3,1.,uNight);
    #ifdef FRONT
    e*=1.-ot;
    #endif
    #ifdef SHINE
      vec3 v=normalize(cameraPosition-vW);
      vec3 r=reflect(-v,n);
      if(vX.y>2.5){ vec3 zx=normalize(cross(n,vec3(0.,1.,0.)))*(vX.y<3.5?1.:-1.); c=mix(vec3(.3,.33,.38),cabin(vUv,vec3(dot(v,n),-v.y,-dot(v,zx))),smoothstep(75.,30.,distance(cameraPosition,vW)))*mix(.3,.86,uNight); e=vec3(0.); }
      e*=uLamp;
      float met=vX.y>.5&&vX.y<1.5?1.:0., mt=vX.y>1.5&&vX.y<2.5?0.:1., fr=mix(.085+.68*pow(1.-max(dot(n,v),0.),3.4),.62,met)*mt; // aX.y: 1 is chrome, 2 has no shine at all
      vec3 s=mix(uHor,uZen,smoothstep(0.,.7,r.y))+lamp(vW.xz+r.xz*5.)*uNight*(.2+.4*smoothstep(-.2,.3,r.y))+pano(r,vW,.6)*uNight*smoothstep(26.,6.,hg(vW));
      { float m=max(c.r,max(c.g,c.b)); c*=m>.34?(.34+(m-.34)/(1.+(m-.34)*2.1))/m:1.; c*=mix(1.,(.52+.48*smoothstep(.12,.85,hg(vW)))*(.66+.34*smoothstep(-.35,.6,n.y)),mt); } // pale paint under a street lamp keeps its shape
      c=mix(c,c*.35,met)+s*fr*(vC.a>.01?0.:1.);
    #endif
  #endif
  gl_FragColor=vec4(fogged(c+e,vW),1.);
}`;

export function material(opts = {}) {
  const defines = {};
  for (const k of ['FACADE', 'COLONLY', 'PERSON', 'POSE', 'SHINE', 'INDOOR', 'LEAF', 'FRONT']) if (opts[k]) defines[k] = 1;
  const u = { ...U };
  if (opts.map) u.map = { value: opts.map };
  if (opts.emap) u.emap = { value: opts.emap };
  if (opts.INDOOR) Object.assign(u, { uAir: { value: new THREE.Vector4() }, uAirM: { value: new THREE.Matrix4() }, uAirW: { value: 1 }, ...winU() });
  if (opts.SHINE) u.uLamp = { value: opts.lamp ?? 1 };
  return new THREE.ShaderMaterial({ defines, uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: opts.side ?? THREE.FrontSide });
}

// ---- ground: asphalt, paving, paint, river. aX.x is the kind of surface
export function groundMaterial(decals) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, map: { value: decals } }, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
    vertexShader: /* glsl */`
      attribute vec4 aCol; attribute vec2 aX; varying vec4 vC; varying vec3 vW,vN; varying vec2 vUv,vX; varying vec4 vR; uniform mat4 uRM;
      void main(){vC=aCol;vX=aX;vUv=uv;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=uRM*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: /* glsl */`
      #define GROUND
      uniform sampler2D map,uRT,uNoise; uniform float uRefl,uPlan; varying vec4 vC; varying vec3 vW,vN; varying vec2 vUv,vX; varying vec4 vR;
      ${COMMON}
      ${PANO}
      vec2 ripple(vec2 p,float t){vec2 i=floor(p),f=fract(p)-.5;float h=h21(i);float a=fract(t+h);vec2 o=(vec2(h21(i+3.1),h21(i+7.7))-.5)*.5;vec2 d=f-o;float r=length(d);float w=sin((r-a*.45)*48.)*smoothstep(.06,0.,abs(r-a*.45))*(1.-a);return d/max(r,.01)*w;}
      void main(){
        float k=floor(vX.x+.5); vec2 p=vW.xz; vec3 a=vC.rgb; float D=length(vW-cameraPosition);
        float n1=texture2D(uNoise,p*.021).r, n2=texture2D(uNoise,p*.37).g, n3=texture2D(uNoise,p*1.9).b;
        float gloss=0.; vec3 N=normalize(vN),em=vec3(0.); vec2 dist=vec2(0.);
        float detail=exp(-D*.022); vec2 fp=fwidth(p);
        if(k>5.5&&k<6.5){vec4 t=texture2D(map,vUv);if(t.a<.3+n3*.3)discard;a*=t.rgb;}
        if(k<.5||k>5.5){ // asphalt with patches and seams
          float patchy=smoothstep(.52,.56,texture2D(uNoise,p*.008+.3).r);
          if(k<.5)a*=mix(1.,.8,patchy);
          a*=.78+.44*mix(.5,n3,detail);
          if(k<.5&&D<70.){ float u=1.-smoothstep(30.,70.,D),g=texture2D(uNoise,p*3.3).b,w=max(fp.x,fp.y)*.8+.001; vec2 wp=p+(texture2D(uNoise,p*.031+.13).rg-.5)*3.4+(vec2(n2,n3)-.5)*.16;
            a*=1.+(smoothstep(.62,.95,g)*1.1-smoothstep(.45,.1,g)*.4)*exp(-D*.09); // stone in the tar
            for(int i=0;i<2;i++){ vec2 q=i<1?wp:wp.yx+7.3; float id=floor(q.x/7.+.5),l=q.y/9.+h21(vec2(id,3.+float(i)))*5.,h=h21(vec2(id,floor(l))+float(i)*31.),e=fract(l),b=mix(.010,.026,step(.8,h)); a*=1.-u*step(.5,h)*smoothstep(0.,.12,e)*smoothstep(1.,.8,e)*.6*(1.-smoothstep(b,b+w,abs(q.x-id*7.)))*min(1.,b*2./w); } // cracks across and along, the wide ones filled with tar
            { vec2 c=floor(p/vec2(19.,27.)),q=(fract(p/vec2(19.,27.))-.5)*vec2(19.,27.); float h=h21(c+5.); if(h>.5){ vec2 r=vec2(.45+h21(c+7.)*.8,1.+h21(c+9.)*2.4); if(h>.75)r=r.yx; q=abs(q-(vec2(h21(c+11.),h21(c+13.))-.5)*9.)-r; float o=max(q.x,q.y); a*=1.-u*.2*(1.-smoothstep(0.,w,o)); a*=1.-u*.5*(1.-smoothstep(.022,.022+w,abs(o)))*min(1.,.044/w); } } // where somebody dug it up and closed it again
            a*=1.-.17*u*smoothstep(.42,.86,texture2D(uNoise,p*.093+.41).g)*smoothstep(.34,.72,n1)*(.7+.6*n2); } // oil, and years of tires: wide and soft, or it looks like camouflage in the sun
          if(uSun>0.)a=mix(a,(a*.4+dot(a,vec3(.3,.55,.15))*vec3(.63,.6,.55))*1.42,uSun); // dry tar in daylight: paler than by night, and grey, not blue
          gloss=.55;
        } else if(k<1.5){ // paving slabs
          vec2 q=p*vec2(1.65,1.65); vec2 fq=fp*1.65; float line=seam(q,.02,fq);
          float t=mix(.5,h21(floor(q)),cel(fq)); a*=(.84+.26*t)*(1.-line*.42); gloss=.4;
          if(uSun>0.){ // the sun shows what the night hides: no two slabs alike, grit, the way people walk, old chewing gum
            float g=texture2D(uNoise,p*2.9).b; vec2 c=floor(p*1.25),o=(fract(p*1.25)-.5-(vec2(h21(c+3.),h21(c+17.))-.5)*.8)/1.25; float gum=step(.66,h21(c+9.))*(1.-smoothstep(.028,.028+max(fp.x,fp.y)*1.2+.008,length(o)))*exp(-D*.09);
            a*=mix(1.,(.62+.36*t)*(1.-line*.4)*(.84+.3*n1)*(1.+(g-.5)*.5*detail)*(1.-.34*gum),uSun); }
        } else if(k<2.5){ a*=.72+.4*smoothstep(.2,.45,n2+n3*.3); gloss=.5; }
        else if(k<3.5){ gloss=1.; }
        else if(k<4.5){ float b1=texture2D(uNoise,p*vec2(2.7,.9)).g,b2=texture2D(uNoise,p.yx*vec2(3.1,1.1)+.37).b,b=max(b1,b2); a*=(.55+.7*n2)*mix(1.,.45+1.25*smoothstep(.35,.8,b),detail)*mix(vec3(1.),vec3(1.32,1.08,.6),smoothstep(.45,.75,n1)*.55); gloss=0.; } // blades, and drier patches
        else { vec2 q=p*.62,fq=fp*.62; a*=(.9+.16*mix(.5,h21(floor(q)),cel(fq)))*(1.-seam(q,.01,fq)*.35); gloss=.7;
          if(vX.y<.5){ // squares: a row of dark stone round every field of five slabs by five
            vec2 b=fract(q/6.)*6.,f1=clamp(min(b,1.-b)/fq+.5,0.,1.); f1=mix(f1,vec2(.1667),smoothstep(vec2(.35),vec2(.9),fq)); a*=1.-.36*max(f1.x,f1.y); }
          if(uSun>0.&&vX.y<2.5){ float g=texture2D(uNoise,p*2.3).b; a*=mix(1.,(.7+.22*mix(.5,h21(floor(q)+5.),cel(fq)))*(1.-seam(q,.01,fq)*.3)*(.86+.26*n1)*(1.+(g-.5)*.42*detail)*(vX.y<.5?.94:1.04),uSun); }
          if(vX.y>2.5){ // the fountains: dark granite with a groove every half meter, and water standing on it
            vec2 sq=p*2.,fs=fp*2.; a*=(.82+.3*mix(.5,h21(floor(sq)+3.),cel(fs)))*(1.-seam(sq,.02,fs)*.55); gloss=1.; }
          else if(vX.y>.5){ // the river walk: a dark row every eighth slab, and two bands of small stones that wind round each other. By night there are lights set into them
            float by=fract(q.y/8.)*8.,f1=clamp(min(by,1.-by)/fq.y+.5,0.,1.),w=vX.y>1.5?length(p-vec2(-706.0,6.0))-39.:p.x+357.,t=vX.y>1.5?atan(p.y-(6.0),p.x-(-706.0))*9.:p.y*.2;
            a*=1.-.34*mix(f1,.125,smoothstep(.35,.9,fq.y));
            float s1=abs(w+1.6*sin(t)),s2=abs(w-1.6*sin(t)),fw=max(length(fp),.001),k1=min(1.,.8/fw),r1=clamp((.4-s1)/fw+.5,0.,1.)*k1,r2=clamp((.4-s2)/fw+.5,0.,1.)*k1; vec2 sq=p*7.; float gr=mix(1.,.72+.5*h21(floor(sq)),cel(fp*7.));
            a*=mix(1.,.84+.32*h21(floor(q)+7.),cel(fq))*(.9+.2*n1); if(vX.y>1.5){ float rg=(w+39.)/13.,fr=fwidth(rg); { float id=mod(floor(rg+.5),4.); vec3 st=id<.5?vec3(1.16,.94,.76):id<1.5?vec3(1.):id<2.5?vec3(1.14,.86,.80):vec3(.80,.98,.93); a*=mix(st,vec3(1.025,.945,.873),smoothstep(.25,.8,fr)); } /* sandstone, granite and green slate, one ring after the other: they change under the dark row */ a*=1.-.36*clamp((.09-abs(fract(rg)-.5))/max(fr,1e-4)+.5,0.,1.)*min(1.,.18/max(fr,1e-4)); }
            a=mix(a,vec3(.25,.085,.05)*gr,r2*.9); a=mix(a,vec3(.03,.10,.125)*gr,r1*.92);
            float d1=length(vec2(s1,(fract(t*.7958)-.5)*(vX.y>1.5?5.5:6.28))),d2=length(vec2(s2,(fract(t*.7958+.5)-.5)*(vX.y>1.5?5.5:6.28))),ks=min(1.,.16/fw)*uNight; em=(vec3(.1,1.,.85)*(smoothstep(.09+fw*.6,.05,d1)*3.+.07*exp(-d1*2.6))+vec3(1.,.28,.6)*(smoothstep(.09+fw*.6,.05,d2)*3.+.07*exp(-d2*2.6)))*ks; }
        }
        float puddle=smoothstep(.60-.22*uWet,.74-.16*uWet,n1*.8+n2*.2)*step(.5,gloss*2.);
        float wet=clamp(uWet*(.42+.2*n2)+puddle*uWet*1.1,0.,1.)*step(.01,gloss);
        if(k>4.5&&k<5.5&&vX.y>2.5){puddle=max(puddle,.35+.65*smoothstep(.3,.62,n2));wet=.92;}
        vec3 V=normalize(cameraPosition-vW); float c=max(V.y,0.);
        float F=.03+.97*pow(max(1.-c,0.),5.);
        float rs; float lod;
        if(k>2.5&&k<3.5){ // river
          float t=uTime; vec2 g=vec2(0.),d1=vec2(.8,.6),d2=vec2(-.5,.866),d3=vec2(.966,-.259); float nr=exp(-D*.03),md=exp(-D*.006),wl=dot(d1,p)*.42,wk=1.-smoothstep(.25,1.4,fwidth(wl));
          g+=d1*cos(wl+t*.9)*.02*wk+d2*cos(dot(d2,p)*.83+t*1.3)*.022*md+d3*cos(dot(d3,p)*1.7+t*1.9)*.02*nr;
          g+=(texture2D(uNoise,p*.031+vec2(t*.009,t*.013)).rg-.5)*.13+(texture2D(uNoise,p*.09+vec2(-t*.017,t*.011)).gr-.5)*.17*md+(texture2D(uNoise,p*.19+vec2(t*.021,-t*.027)).rg-.5)*.2*nr;
          N=normalize(vec3(-g.x,1.,-g.y)); vec2 fw=normalize(V.xz+1e-4),rt=vec2(-fw.y,fw.x);
          dist=vec2(dot(g,rt)*.16,dot(g,fw)*(.10+.5*c)); F=.03+.97*pow(1.-clamp(dot(N,V),0.,1.),4.2); rs=.16+.84*F; lod=1.6;
          float sh=min(abs(p.x-uShore.x)+max(0.,-880.-p.y)*9.,abs(p.x-uShore.y)+max(0.,-432.-p.y)*9.); /* the far bank ends there, and then it's open sea */ sh=min(sh,abs(p.y+880.)+max(0.,uShore.x-p.x)*9.); float fo=smoothstep(.55,.8,texture2D(uNoise,p*.23+vec2(t*.02,0.)).g+.42*smoothstep(1.6,0.,sh+sin(p.y*.7+t)*.25)); fo*=smoothstep(2.4,.2,sh);
          a=mix(a*.32,vec3(.55),fo*.7); rs*=1.-fo*.6; puddle=0.; wet=0.;
        } else {
          dist=(vec2(n2,n3)-.5)*mix(.016,.004,puddle);
          if(uRain>.05&&D<38.) dist+=(ripple(p*2.2,uTime*1.3)+ripple(p*3.1+9.,uTime*1.7+.4))*.022*uRain*(.35+puddle);
          if(k>4.5&&k<5.5&&vX.y>2.5&&D<45.) dist+=(ripple(p*1.7,uTime*1.5)+ripple(p*2.6+5.,uTime*1.9+.3))*.02;
          rs=wet*(.16+.07*uRain+.84*sqrt(F))*mix(.62+.18*uRain,1.,puddle); lod=mix(4.2-uWet*1.3,1.1,puddle);
        }
        vec3 lg=lightAt(vW,N,1.); { float b=dot(a*lg,vec3(.3,.6,.1)); lg/=1.+max(b-.4,0.)*1.75; } /* pale stone in the headlights keeps its joints and doesn't burn out */
        vec3 base=a*mix(1.,.55-.17*uRain,wet)*lg; /* rain soaks in: stone and tar go dark, and what's left is shine */
        vec3 refl=vec3(0.);
        float pln=uPlan*step(-1.2,vW.y); if(pln<.99){ vec3 r=reflect(-V,N); r.y=abs(r.y); refl=mix(uHor,uZen,smoothstep(0.,.5,r.y))+lamp(p+r.xz*7.)*uNight*.4+pano(r,vW,2.)*uNight*.5*(k>2.5&&k<3.5?smoothstep(-1500.,-700.,p.y):1.); }
        #ifdef REFLECT
        if(rs>.01&&pln>.01){
          vec2 uv=vR.xy/vR.w+dist; float st=(1.-puddle)*.035/(1.+D*.05);if(k>2.5&&k<3.5)st=.016+.05*c;
          vec3 pl=textureLod(uRT,uv,lod).rgb*.4+textureLod(uRT,uv+vec2(0.,st),lod+.6).rgb*.25+textureLod(uRT,uv+vec2(0.,-st*1.5),lod+1.).rgb*.2+textureLod(uRT,uv+vec2(0.,-st*3.4),lod+1.5).rgb*.15;
          refl=mix(refl,pl,pln);
        }
        #endif
        vec3 o=base*(1.-rs*.55)+refl*rs*uRefl;
        if(k>2.5&&k<3.5)o+=vec3(.007,.017,.027)*uNight*(.75+.5*smoothstep(.3,.9,texture2D(uNoise,p*.06+vec2(-uTime*.012,uTime*.009)).g)+.35*smoothstep(.4,.8,texture2D(uNoise,p*.23+vec2(uTime*.02,-uTime*.017)).g))*smoothstep(.02,.35,c); // looking down into a river, it's never quite black
        o+=em; gl_FragColor=vec4(fogged(o,vW),1.);
      }`,
    defines: { REFLECT: 1 },
  });
}

// ---- sky dome
export function makeSky() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: U,
    vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: /* glsl */`
      varying vec3 vD; uniform sampler2D uNoise; uniform vec3 uZen,uHor,uGlow,uSD,uSC,uCityGlow,uFC; uniform float uTime,uCloud,uStars,uRain,uNight,uMist; uniform vec4 uFlash;
      float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
      void main(){
        vec3 d=normalize(vD); float y=max(d.y,0.);
        vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.72,y),.55));
        float s=max(dot(d,uSD),0.);
        float low=1.-smoothstep(0.,.5,y);
        c+=uGlow*(pow(s,5.)*.55*low+pow(s,40.)*.9);
        c+=uGlow*vec3(1.,.8,.5)*smoothstep(.9994,.9998,s)*9.*(1.-uCloud*.6)*smoothstep(.99,.7,uNight);
        vec3 lit=uCityGlow*(.7+.8*texture2D(uNoise,vec2(atan(d.x,d.z)*.318,.37)).r)*mix(vec3(1.15,.8,1.05),vec3(.75,1.05,1.3),smoothstep(.35,.65,texture2D(uNoise,vec2(atan(d.x,d.z)*.159,.81)).r)); // the glow of the city, not the same colour everywhere
        c+=lit*exp(-y*5.5);
        vec3 Mo=normalize(vec3(-.74,.40,.36)); float mo=dot(d,Mo),up=smoothstep(.2,.6,uNight); // the moon, three days off full
        { vec3 mx=normalize(cross(Mo,vec3(0.,1.,0.))),my=cross(mx,Mo); vec2 q=vec2(dot(d,mx),dot(d,my))/.021; float r=length(q),disc=smoothstep(1.,.93,r),sh=smoothstep(1.02,.84,length(q-vec2(.34,.1))); if(mo>0.){ c+=vec3(1.,.95,.84)*disc*(.12+.95*sh)*(.72+.45*texture2D(uNoise,q*.16+.4).r)*1.35*up*(1.-uRain); c+=vec3(.55,.6,.78)*(exp(-(1.-mo)*620.)*.22+exp(-(1.-mo)*46.)*.075)*up*(1.-uRain*.8); } }
        if(uStars>.01&&y>.05){vec2 g=d.xz/(d.y+.35)*70.;vec2 i=floor(g);float h=h21(i);vec2 f=fract(g)-.5;c+=uStars*step(.985,h)*smoothstep(.18,0.,length(f))*(.3+.7*fract(h*91.))*(.7+.3*sin(uTime*2.+h*90.))*smoothstep(.05,.3,y);}
        vec2 q=d.xz/(d.y+.16)*.13; float t=uTime*.0016;
        q+=(texture2D(uNoise,q*.9+t).rg-.5)*.09; float n=texture2D(uNoise,q*.5+t).r*.56+texture2D(uNoise,q*1.3-t*1.4).r*.27+texture2D(uNoise,q*3.1+t*2.).g*.12+texture2D(uNoise,q*7.3+t*3.).b*.07;
        float cl=smoothstep(.62-uCloud*.36-uRain*.22,.86-uCloud*.2-uRain*.2,n)*smoothstep(.0,.16-uRain*.1,y);
        vec3 cc=mix(uHor*.7+uCityGlow*.9,uZen*.75+uCityGlow*.5,smoothstep(0.,.6,y))+uGlow*(pow(s,2.)*.8+.22)*(1.45-n*1.2);
        float n2=texture2D(uNoise,(q+vec2(.012,.02))*.5+t).r*.56+texture2D(uNoise,(q+vec2(.012,.02))*1.3-t*1.4).r*.27; cc*=.82+.9*clamp((n-n2-.12)*3.,0.,1.); cc+=lit*(.5*exp(-y*2.4)+.12)+vec3(.5,.55,.72)*pow(max(mo,0.),24.)*.16*up;
        { float dy=smoothstep(.3,.02,uNight)*(1.-uRain); if(dy>.001)cc=mix(cc,vec3(.80,.86,.96)*(.62+.75*clamp((n-n2-.03)*3.4,0.,1.))*(1.15-n*.35)+uGlow*pow(s,8.)*.5,dy*.92); } // white, by day, and blue underneath
        cc*=1.-uRain*(.5-1.1*clamp(n-.38,0.,.4)); /* the bellies of rain clouds are dark, with paler rags between */ c=mix(c,cc,cl*(.9+uRain*.08));
        if(uNight>.5)for(int i=0;i<3;i++){ float fi=float(i),az=fi*2.2+.9,sw=sin(uTime*(.07+.02*fi)+fi*2.4); vec3 h=vec3(sin(az),0.,cos(az)),b=normalize(h*.8+vec3(0.,1.15,0.)+vec3(h.z,0.,-h.x)*sw*.8),nn=normalize(cross(h,b)); float qd=abs(dot(d,nn)),al=dot(d,h+b); if(al>.6)c+=(i==0?vec3(.35,.8,1.):i==1?vec3(1.,.45,.8):vec3(.8,.85,1.))*(exp(-qd*qd*14000.)*.55+exp(-qd*qd*1500.)*.18)*smoothstep(.02,.16,y)*exp(-y*3.2)*(.55+cl*.8)*uNight*.34; } // lights sweeping the clouds
        if(uFlash.w>.001)c+=vec3(.5,.6,.92)*uFlash.w*(pow(max(dot(d,normalize(uFlash.xyz)),0.),5.)*1.5+.14)*(.25+cl*1.1);
        c=mix(c,uFC,(1.-smoothstep(0.,.06+uRain*.12+uMist*28.,y))*(.75+min(uMist*18.,.22)));
        gl_FragColor=vec4(c,1.);
      }`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 20), m);
  s.frustumCulled = false; s.renderOrder = -10;
  return s;
}

// ---- time of day. h runs 17.6 (dusk) to 30 (six in the morning)
const K = (h, zen, hor, glow, sunC, sunE, west, at, ab, night, late, star, city) => ({ h, zen: col(zen), hor: col(hor), glow: col(glow), sunC: col(sunC), sunE, west, at: col(at), ab: col(ab), night, late, star, city: col(city) });
const KEYS = [
  K(17.4, '#5b8fc4', '#ffc489', '#ff9a4a', '#ffc07a', .16, 1, '#8fa9c8', '#8a7466', .35, 0, 0, '#000000'),
  K(18.2, '#3f5f9e', '#ff9a6b', '#ff6a2c', '#ff8a45', .05, 1, '#6d7fae', '#7a5a5c', .8, 0, 0, '#140a0a'),
  K(19.0, '#22356e', '#a8647a', '#d8503e', '#5a2a48', .0, 1, '#3f4a80', '#46344e', 1, 0, .15, '#2a1822'),
  K(20.0, '#0e1838', '#34305c', '#20101c', '#000000', .3, 1, '#262f58', '#262238', 1, .05, .35, '#3c2430'),
  K(23.0, '#0a1330', '#252a50', '#0c1420', '#0a1020', .6, 0, '#1f2850', '#201e34', 1, .3, .35, '#34222e'),
  K(26.0, '#070f28', '#18203f', '#0a1220', '#0c1428', .7, 0, '#1a2346', '#181a2c', 1, .72, .8, '#22182a'),
  K(28.0, '#0c1b42', '#33406e', '#241a30', '#000000', .1, 0, '#24305c', '#1f2138', .95, .8, .6, '#1c1626'),
  K(28.9, '#2d4d8a', '#e58a7a', '#ff6a50', '#ff8a6a', .03, 0, '#5c71a8', '#5d4c62', .75, .8, .1, '#0c080c'),
  K(29.6, '#5f97cf', '#ffd09a', '#ffae5c', '#ffcf95', .13, 0, '#a0b7d6', '#94806f', .25, .8, 0, '#000000'),
  K(30.4, '#6fa8de', '#ffdaa8', '#ffb868', '#ffd6a0', .28, 0, '#b8cce4', '#a59684', .1, .8, 0, '#000000'),
  K(32.0, '#3c8add', '#d3e6f2', '#ffe0a8', '#fff0d2', .62, 0, '#a9c4ea', '#9a9488', .04, .4, 0, '#000000'), // and then the day, for whoever is still up: eight
  K(36.0, '#1f68c8', '#b4d4ee', '#fff2d8', '#fff8ea', 2.1, 0, '#a6c2ee', '#a19c94', 0, 0, 0, '#000000'), // noon
  K(39.0, '#3478cc', '#cfdfe6', '#ffe2ac', '#fff0cf', .95, 1, '#a4bde6', '#9c9486', .03, 0, 0, '#000000'), // three
  K(40.4, '#4a84c8', '#fbd3a0', '#ffa85a', '#ffc884', .38, 1, '#9ab4d8', '#94806f', .16, 0, 0, '#000000'),
  K(41.4, '#5b8fc4', '#ffc489', '#ff9a4a', '#ffc07a', .16, 1, '#8fa9c8', '#8a7466', .35, 0, 0, '#000000'), // and it's 17.4 again
];
const L3 = (o, a, b, t, k = 1) => o.set(lerp(a[0], b[0], t) * k, lerp(a[1], b[1], t) * k, lerp(a[2], b[2], t) * k);
/** eve: the hour as far as crowds and traffic care. In the small hours nobody is about; by eight in the morning they all are */
export const env = { hour: 18, rain: 0, wet: .25, cloud: .5, get eve() { const h = this.hour; return h < 29 ? h : h > 32 ? 20 : lerp(27.5, 20, (h - 29) / 3); } };
const grey = V3();
export function applyEnv() {
  const h = clamp(env.hour, KEYS[0].h, KEYS[KEYS.length - 1].h - .001);
  let i = 0; while (KEYS[i + 1].h <= h) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = (h - a.h) / (b.h - a.h), r = env.rain;
  L3(U.uZen.value, a.zen, b.zen, t, .8); L3(U.uHor.value, a.hor, b.hor, t, .85); L3(U.uGlow.value, a.glow, b.glow, t, 1 - r * .94);
  L3(U.uSC.value, a.sunC, b.sunC, t, (2.2 + .8 * smooth(30.6, 33, h) * (1 - smooth(39, 41.2, h))) * (1 - r * .9)); L3(U.uAT.value, a.at, b.at, t, 1.15); L3(U.uAB.value, a.ab, b.ab, t, .75);
  L3(U.uCityGlow.value, a.city, b.city, t, 1 + r * .8);
  const g = (v, k) => { const m = (v.x + v.y + v.z) / 3; grey.set(m * .9, m * .98, m * 1.12); v.lerp(grey, k); };
  g(U.uZen.value, r * .85); g(U.uHor.value, r * .85); { const d = 1 - r * .42 * clamp((20.5 - h) / 1.5 + (h > 27 ? 1 : 0) * (h - 27.5) + (h > 27 ? (h - 20.5) / 1.5 : 0), 0, 1); U.uZen.value.multiplyScalar(d); U.uHor.value.multiplyScalar(d); g(U.uAT.value, r * .7); g(U.uAB.value, r * .7); U.uAT.value.multiplyScalar(d * d); U.uAB.value.multiplyScalar(d * d); } // rain takes the color out of a sunset
  const el = lerp(a.sunE, b.sunE, t) + .02, west = h < 22 ? 1 : 0;
  if (h > 30.4) { const k = (h - 30.4) / 11; const s = Math.sin(clamp(k, 0, 1) * Math.PI); U.uSD.value.set(lerp(.95, -1, k), el * 1.1, lerp(-.32, -.22, k) - .42 * s).normalize(); } /* it's December: even at noon the sun stands well to one side */ else U.uSD.value.set(west ? -1 : .95, el * 1.1, west ? -.22 : -.32).normalize();
  U.uSun.value = U.uSunS.value ? smooth(30.2, 31, h) * (1 - smooth(40.7, 41.4, h)) * (1 - .85 * smooth(.05, .5, r)) : 0;
  U.uNight.value = lerp(a.night, b.night, t); U.uLate.value = lerp(a.late, b.late, t);
  U.uStars.value = lerp(a.star, b.star, t) * (1 - r); U.uRain.value = r; U.uWet.value = env.wet * (1 - (1 - r) * .82 * smooth(30.6, 32.5, h) * (1 - smooth(39.6, 41.3, h))); U.uCloud.value = clamp(env.cloud + r * .5, 0, 1);
  U.uFC.value.copy(U.uHor.value).multiplyScalar(.62).addScaledVector(U.uZen.value, .25).addScaledVector(U.uCityGlow.value, .55).multiplyScalar(1 - r * .22);
  U.uFD.value = lerp(.0017 - .0008 * smooth(30.6, 33, h) * (1 - smooth(39, 41.2, h)), .0032, r);
}

// ---- tileable noise
export function makeNoise(r) {
  const S = 256, d = new Uint8Array(S * S * 4);
  const layer = (oct) => {
    const o = new Float32Array(S * S); let amp = 1, tot = 0;
    for (const f of oct) {
      const g = new Float32Array(f * f); for (let i = 0; i < f * f; i++) g[i] = r();
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / S * f, v = y / S * f, i = u | 0, j = v | 0, fu = u - i, fv = v - j;
        const a = fu * fu * (3 - 2 * fu), b = fv * fv * (3 - 2 * fv), i1 = (i + 1) % f, j1 = (j + 1) % f;
        o[y * S + x] += amp * lerp(lerp(g[j * f + i], g[j * f + i1], a), lerp(g[j1 * f + i], g[j1 * f + i1], a), b);
      }
      tot += amp; amp *= .55;
    }
    let mn = 9, mx = -9; for (const v of o) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
    return o.map(v => (v - mn) / (mx - mn));
  };
  const A = layer([4, 8, 16, 32, 64]), B = layer([8, 16, 32, 64, 128]), C = layer([64, 128, 256]);
  for (let i = 0; i < S * S; i++) { d[i * 4] = A[i] * 255; d[i * 4 + 1] = B[i] * 255; d[i * 4 + 2] = C[i] * 255; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// ---- rain streaks that wrap around the camera
export function makeRain() {
  const N = 8400, g = new THREE.InstancedBufferGeometry(); // every other drop belongs to the far curtain, which fills a box twice the size
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const s = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) s[i] = Math.random(); for (let i = 0; i < N; i += 2) s[i * 4 + 3] += 2;
  g.setAttribute('s', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = N;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, uVel: { value: V3() }, uPx: { value: .00082 } },
    vertexShader: /* glsl */`attribute vec4 s; varying float vA,vL; varying vec3 vW; uniform float uTime,uRain,uPx; uniform vec3 uVel; uniform vec4 uWind; uniform vec2 uDrift;
      void main(){float far=step(1.5,s.w),w=s.w-far*2.; vec3 B=mix(vec3(30.,17.,30.),vec3(84.,34.,84.),far); vec3 o=s.xyz*B; o.y-=uTime*(15.+w*5.); o.xz+=uDrift;
        vec3 c=cameraPosition-B*.5; vec3 p=mod(o-c,B)+c;
        vec3 dir=normalize(vec3(uWind.x*(1.2+uWind.w*7.),-17.,uWind.z*(1.2+uWind.w*7.))-uVel*.55); vec3 side=normalize(cross(dir,cameraPosition-p));
        float d=length(p-cameraPosition),wd=mix(.0026,.0085,far),W=max(wd,d*uPx); p+=side*position.x*W-dir*position.y*mix(.7,1.5,far); vW=p; vL=.55+.9*fract(w*37.7); vA=step(w,uRain*uRain*.75+uRain*.25)*(1.-position.y)*smoothstep(1.2,3.5,d)*sqrt(wd/W)*mix(1.,smoothstep(10.,22.,d)*smoothstep(44.,30.,d)*.8,far);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: /* glsl */`varying float vA,vL; varying vec3 vW; ${COMMON}
      void main(){ if(vA<.01)discard; vec3 l=lamp(vW.xz)*exp(-max(vW.y-3.,0.)/11.)*uNight; vec3 c=uAT*1.5+vec3(.10,.115,.16)*uNight+l*1.5; gl_FragColor=vec4(c*vA*vL*.58,vA*.13);}`,
  });
  const r = new THREE.Mesh(g, m); r.frustumCulled = false; r.renderOrder = 20; r.name = 'rain'; r.most = N; return r;
}

// ---- renderer with mirrored pass, bloom and grade
export class Stage {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = true;
    r.info.autoReset = false;
    this.scale = 1; this.quality = 2;
    this.mcam = new THREE.PerspectiveCamera(); this.m4 = new THREE.Matrix4(); this.rm0 = new THREE.Matrix4();
    this.fs = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
    this.fs.frustumCulled = false; this.fsc = new THREE.Scene(); this.fsc.add(this.fs); this.oc = new THREE.Camera();
    const pass = (frag, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + frag });
    const T = () => ({ value: null }), P = () => ({ value: new THREE.Vector2() });
    this.down = pass(`uniform sampler2D t;uniform vec2 px;uniform float first;void main(){
      vec3 c=texture2D(t,v).rgb*.5+(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb)*.125;
      if(any(isnan(c))||any(isinf(c)))c=vec3(0.);if(first>.5){c=min(c,vec3(14.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.55,1.5,l);}gl_FragColor=vec4(c,1.);}`, { t: T(), px: P(), first: { value: 0 } });
    this.up = pass(`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);
      for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);c+=texture2D(t,v+px*vec2(i,j)).rgb*w;}
      gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*k,1.);}`, { t: T(), b: T(), px: P(), k: { value: .85 } });
    this.post = new Post(pass); this.final = { uniforms: this.post.C };
    this.resize();
  }
  setQuality(q) { this.quality = q; this.resize(); }
  /** out of sight: give the screens back, so that a phone has less reason to close the page. resize() makes them again */
  doze() { if (this.made === -1) return; this.made = -1; this.main?.depthTexture?.dispose(); this.main?.dispose(); this.mir?.dispose(); this.mips?.forEach(m => m.dispose()); this.ups?.forEach(m => m.dispose()); this.post.off(); }
  resize() {
    const w = innerWidth, h = innerHeight; if (!w || !h) return;
    const q = this.quality, dpr = Math.min(devicePixelRatio || 1, [1, 1.25, 1.75][q]) * this.scale;
    const W = Math.max(2, w * dpr | 0), H = Math.max(2, h * dpr | 0); this.aspect = w / h; if (W === this.W && H === this.H && this.made === q) return; this.made = q; this.W = W; this.H = H;
    this.r.setPixelRatio(1); this.r.setSize(W, H, false);
    this.main?.depthTexture?.dispose(); this.main?.dispose(); this.mir?.dispose(); this.mips?.forEach(m => m.dispose()); this.ups?.forEach(m => m.dispose());
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.main = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: true, stencilBuffer: true, samples: q && CARE < 2 ? 4 : 2 }); if (q) { const dt = this.main.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedInt248Type); dt.format = THREE.DepthStencilFormat; dt.minFilter = dt.magFilter = THREE.NearestFilter; }
    const rs = [.3, .4, .5][q];
    this.mir = new THREE.WebGLRenderTarget(Math.max(2, W * rs | 0), Math.max(2, H * rs | 0), { ...o, depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.mips = []; this.ups = [];
    let a = W >> 1, b = H >> 1; for (let i = 0; i < 6 && a > 7 && b > 7; i++) { this.mips.push(new THREE.WebGLRenderTarget(a, b, o)); this.ups.push(new THREE.WebGLRenderTarget(a, b, o)); a >>= 1; b >>= 1; }
    U.uRT.value = this.mir.texture; this.aspect = w / h; this.post.size(W, H, q);
  }
  blit(mat, to) { this.fs.material = mat; this.r.setRenderTarget(to); this.r.render(this.fsc, this.oc); }
  mirror(scene, cam, hide) {
    const m = this.mcam, p = cam.position, d = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    m.position.set(p.x, -p.y, p.z);
    m.up.set(-up.x, up.y, -up.z); // reflected basis, kept right-handed
    m.lookAt(p.x + d.x, -p.y - d.y, p.z + d.z);
    m.projectionMatrix.copy(cam.projectionMatrix); if (CARE) { const e = m.projectionMatrix.elements, n = cam.near, f = 220; e[10] = -(f + n) / (f - n); e[14] = -2 * f * n / (f - n); } m.projectionMatrixInverse.copy(m.projectionMatrix).invert(); // a puddle doesn't show what's streets away
    m.updateMatrixWorld(); m.layers.set(0); m.layers.enable(MIRROR);
    U.uRM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    hide.forEach(o => o.visible = false); this.plain?.(1);
    const keep = U.uRT.value; U.uRT.value = null;
    this.r.setRenderTarget(this.mir); this.both(scene, m);
    U.uRT.value = keep; hide.forEach(o => o.visible = true); this.plain?.(0);
  }
  /** at sea the shore is drawn first, from where the ship really is, and then the ship itself over the top (voyage.js) */
  both(scene, cam) {
    const r = this.r, V = this.sail?.(); if (!V) { r.render(scene, cam); return; } const on = this.on2 ||= [], off = this.off2 ||= [], c = this.scam ||= new THREE.PerspectiveCamera(); on.length = off.length = 0; for (const o of scene.children) if (o.visible) (V.aboard(o) ? on : off).push(o);
    c.copy(cam, false); c.matrixAutoUpdate = true; c.position.copy(cam.position).applyMatrix4(V.M); c.quaternion.setFromRotationMatrix(this.m4.extractRotation(V.M)).multiply(cam.quaternion); c.up.set(0, 1, 0); c.updateMatrixWorld(); const k = this.rm0.copy(U.uRM.value); U.uRM.value.multiply(V.I); V.sky.position.copy(c.position);
    for (const o of on) o.visible = false; r.render(scene, c); U.uRM.value.copy(k); for (const o of on) o.visible = true; for (const o of off) o.visible = false; r.autoClear = false; r.render(scene, cam); r.autoClear = true; for (const o of off) o.visible = true;
  }
  /** ask for every shader the first picture needs in one go, so that the driver can make them side by side */
  async warm(scene, cam) { const r = this.r; try { r.setRenderTarget(this.main); await Promise.race([r.compileAsync(scene, cam), new Promise(f => setTimeout(f, 6000))]); } catch { /* the first picture makes them itself */ } r.setRenderTarget(null); }
  render(scene, cam, hide, reflect) {
    this.r.info.reset();
    if (reflect) this.mirror(scene, cam, hide);
    this.r.setRenderTarget(this.main); this.both(scene, cam);
    let src = this.main.texture, w = this.W, h = this.H;
    this.mips.forEach((m, i) => { this.down.uniforms.t.value = src; this.down.uniforms.px.value.set(1 / w, 1 / h); this.down.uniforms.first.value = i ? 0 : 1; this.blit(this.down, m); src = m.texture; w = m.width; h = m.height; });
    let acc = this.mips[this.mips.length - 1];
    for (let i = this.mips.length - 2; i >= 0; i--) { const u = this.up.uniforms; u.t.value = acc.texture; u.b.value = this.mips[i].texture; u.px.value.set(1 / acc.width, 1 / acc.height); this.blit(this.up, this.ups[i]); acc = this.ups[i]; }
    const f = this.post.C; f.b.value = acc.texture; f.time.value = U.uTime.value % 100; this.post.after(this, this.post.before(this, cam, this.shiny));
  }
}

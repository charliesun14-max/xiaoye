// Furniture and light for the inside of every building. Rooms are built in their own space:
// x runs along the shopfront, y up from the floor, and z comes out towards the street (so the room is at z < 0).
import { pack, CARE } from './lean.js';
import { THREE, GB, M, col, mul, UVW, TAU, rng, clamp, lerp, shape } from './core.js';
import { posture, looks, model, add, headOf, handOf } from './patrons.js';
import { U, SEAM, AIRY, CRISP, MASON } from './render.js';
import { WINL, winU, windows } from './winlight.js';
import { palette, grade, holo, drone, mural, abroad, blades, fans, overhead } from './neon.js';
import { CITY } from './where.js';

export const H = 3.3, TOP = 3.62, MAXB = 26;
// what a vertex is made of (aX.x)
export const FLOOR = 1, SHINY = 2, SCREEN = 3, TILE = 4, WOOD = 5;

// ================= light =================
const VERT = /* glsl */`
attribute vec4 aCol; attribute vec2 aX; varying vec2 vUv; varying vec3 vP,vN,vW,vV; varying vec4 vC; flat varying vec2 vX; varying vec3 vS; uniform vec3 uSD; uniform float uTime,uSt,uDk; uniform vec3 uSz,uTk; uniform vec4 uPp[6],uPn[6]; uniform float uMo[6];
void main(){
  vUv=uv; vC=aCol; vX=aX; vec3 p=position,n=normal;
  if(aX.x!=1.){ float k=floor(aX.y+.001),f=fract(aX.y),t=uTime,jw=0.;
    if(k>8.5&&k<13.){ k-=8.; if(uv.y>.5){ float bt=fract(t*.19+f*31.); p.y-=(uv.y-.55)*.1*smoothstep(0.,.012,bt)*(1.-smoothstep(.02,.034,bt)); } else jw=(uv.y-.25)*.1; vUv=vec2(.0625); } // customers blink, and their mouths move while they talk
    if(k==8.){ float w=vUv.x; p.y+=smoothstep(.45,.95,sin(t*(.8+f*.5)+f*50.))*.21*w; p.z-=smoothstep(.45,.95,sin(t*(.8+f*.5)+f*50.))*.05*w; vUv=vec2(.0625); k=1.; } // the hand that's busy comes up to the mouth
    if(k==1.||k==2.){ p.x+=sin(t*1.1+f*40.)*.014*max(p.y-.4,0.); p.z+=cos(t*.83+f*70.)*.01*max(p.y-.4,0.); }
    if(k==2.) p.y+=smoothstep(.45,.95,sin(t*(.8+f*.5)+f*50.))*.2;
    if(k==3.){ float a=t*(f>.5?.7:5.); vec2 q=p.xz-uv; p.xz=uv+vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a)); vUv=vec2(.0625); }
    if(k==4.){ float w=1.-uDk; p.y+=abs(sin(t*4.2+f*20.))*.07*w; p.x+=sin(t*2.1+f*20.)*.06*max(p.y-.1,0.)*w; p.z+=sin(t*4.2+f*31.)*.03*max(p.y-.9,0.)*w; }
    if(k==1.||k==2.){ int b=-1; float e=.42; for(int i=0;i<6;i++) if(uPp[i].z>.1&&p.y<uPp[i].z+.3){ vec2 q=p.xz-uPp[i].xy-uPn[i].xy*.02; float d=dot(q,q); if(d<e){ e=d; b=i; } } // the six nearest customers can turn their heads, nod and lean. Each point goes with whoever it's nearest to
      if(b>=0){ vec4 h=uPp[b],m=uPn[b]; p.y-=jw*uMo[b]; if(e<.075&&p.y>h.z-.2){ vec2 q=p.xz-h.xy; float w=smoothstep(h.z-.2,h.z-.1,p.y),a=h.w*w,c=cos(a),s=sin(a); q=vec2(q.x*c+q.y*s,q.y*c-q.x*s); n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s); float u=dot(q,m.xy); p.xz=h.xy+q+m.xy*m.z*w*(p.y-h.z+.12); p.y-=m.z*w*u; }
        p.xz+=m.xy*m.w*max(p.y-h.z+.7,0.); } }
    if((k==1.||k==2.)&&uTk.z>.001&&distance(p.xz,uTk.xy)<.62){ float h=max(p.y-.7,0.)*uTk.z; p.x+=sin(t*2.7)*.05*h; p.z+=sin(t*5.1)*.035*h; if(k==2.)p.y+=(.5+.5*sin(t*3.3))*.12*uTk.z; }
    if(uDk>.001&&(k==1.||k==2.||k==4.)){ float h=smoothstep(.3,.95,p.y); p.y-=h*uDk*(.44+.05*f); p.x+=sin(uTime*19.+f*50.)*.006*h*uDk; } // shots: everybody gets down
    if(k==5.){ p.xy+=uv*fract(t*f*4.); vUv=vec2(.0625); }
    if(k==6.||k==7.){ float sg=sign(uv.y),q=fract(t*.85/13.+(abs(uv.y)-100.)/100.),d=q*13.,h=clamp((d-.8)/11.4,0.,1.)*5.2; p.x+=uv.x+sg*d; p.y+=(k==6.?h:5.2-h); vUv=vec2(.0625); vX=vec2(-smoothstep(.045,.0,min(q,1.-q))-.0001,0.); }
  }
  if(uSt<.5){ if(abs(p.x)<.003)p.x+=.012; if(abs(p.x-uSz.x)<.003)p.x-=.012; if(abs(p.z+uSz.y)<.003)p.z+=.012; if(abs(p.y-uSz.z)<.003)p.y-=.01; } // a finger's width inside the building's own walls
  vP=p; vN=n; vec4 w=modelMatrix*vec4(p,1.); vS=transpose(mat3(modelMatrix))*uSD;
  #ifdef FALL
  { float h=aX.x==1.?-1.:max(p.y-.02,0.); vP.y=h; 
  #ifdef WINF
  float lo=max(uSD.y*.4,.03);
  #else
  float lo=max(uSD.y,.3);
  #endif
  w.xz-=uSD.xz/lo*max(h,0.); w.y=(modelMatrix*vec4(p.x,.024,p.z,1.)).y; vW=w.xyz; }
  #endif
  vV=transpose(mat3(modelMatrix))*(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w;
}`;
const FRAG = /* glsl */`
uniform sampler2D map,uLM,uSunS; uniform vec4 uLMR,uAir; uniform vec3 uSC,uAT,uAB,uHor; uniform float uSun,uSunK,uAirG,uRain; varying vec3 vS; varying vec2 vUv; varying vec3 vP,vN,vW,vV; varying vec4 vC; flat varying vec2 vX;
uniform vec3 uSz,uLc,uAm,uWc,uNa,uNb; uniform vec3 uNk; uniform vec4 uLn; uniform vec4 uBx[${MAXB}]; uniform int uBn; uniform float uOn,uTime,uNight; uniform vec4 uOp,uSg,uSp;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
${SEAM}
${CRISP}
uniform vec3 uSD; uniform vec2 uDm;
${WINL}
${MASON}
uniform float uOut; uniform mat4 uAirM; uniform sampler2D uNoise; uniform vec3 uZen,uCityGlow;
vec3 lamp(vec2 xz){vec3 l=texture2D(uLM,(xz-uLMR.xy)*uLMR.zw).rgb;l*=l*4.6;return l/(1.+l*.42);}
${AIRY}
vec2 sunAt(vec3 p){vec2 e=texture2D(uSunS,(p.xz-uLMR.xy)*uLMR.zw).rg;e=60.*e/(1.002-e)-p.y-.12-max(p.y,0.)*.012;vec2 s=1.-smoothstep(vec2(.1),vec2(.9),e),b=exp(-max(e,0.)/26.);return vec2(mix(s.g,s.r,uSunK),mix(b.g,b.r,uSunK));}
vec3 lightPos(float i,float j){return vec3(uSz.x*(i+.5)/uLn.x,uSz.z-.1,-uSz.y*(j+.5)/uLn.y);}
/** the street side of a wall stands in the street's light: the same sum as lightAt in render.js, so that nothing changes when a picture of a shop turns into the shop */
vec3 outside(vec3 p,vec3 n,float ao){ vec3 l=mix(uAB,uAT,n.y*.5+.5)*ao; if(uSun>.001){ vec2 s=sunAt(p+n*.6); l=mix(l,l*vec3(1.07,.99,.84),uSun)+uSC*vec3(1.,.95,.86)*uSun*(.05+.13*s.y)*(.8+.2*n.y)*ao+uSC*max(dot(n,uSD),0.)*s.x*uSun; float m=max(l.r,max(l.g,l.b)); if(m>.9)l*=mix(1.,(.9+(m-.9)/(1.+(m-.9)*.55))/m,uSun); }
  float q=.5+.5*sin(p.x*.043+sin(p.z*.031)*1.7+1.3),s=.5+.5*sin(p.z*.037-p.x*.019+4.1),y=max(p.y-2.,0.); vec3 tn=mix(mix(vec3(.72,.2,.86),vec3(.14,.62,.98),q),vec3(1.,.42,.22),s*s*.5),w=textureLod(uLM,(p.xz-uLMR.xy)*uLMR.zw,5.3).rgb; float m=max(w.r,max(w.g,w.b));
  l+=(tn*(.075*exp(-y/22.)+.03*exp(-y/90.))+(w*.32+tn*m*1.05)*(.32+m*1.7)*exp(-y/9.)*(.7+.3*n.y)+vec3(.085,.10,.135)*(.65+.35*n.y)+lamp(p.xz+n.xz*1.6)*exp(-max(p.y-1.5,0.)/7.)*(.75+.25*n.y))*uNight; return l*(1.-.34*uNight); }
void main(){
  vec4 t=crisp(map,vUv); if(t.a<.4||vX.x<0.&&h21(floor(gl_FragCoord.xy)*.37)<-vX.x-.0002)discard;
  vec3 n=normalize(vN),v=normalize(vV),a=vC.rgb*t.rgb,P=vP,fP=fwidth(vP); float k=vX.x, gl=0.;
  float detail=smoothstep(26.,6.,length(vV));
  if(k==7.){ vec3 d=-v; vec2 q=d.xz/max(d.y,.12)*.16+uTime*.0011; float f=textureLod(uNoise,q,1.).r*.6+textureLod(uNoise,q*2.7+.3,1.).g*.4,g=smoothstep(.46,.72,f); vec3 s=mix(uHor,uZen,smoothstep(.05,.85,d.y)); gl_FragColor=vec4(mix(s+uCityGlow*(.12+.5*g),mix(mix(uHor,uZen,smoothstep(-.1,.5,d.y))*.86,vec3(1.08,1.08,1.06),g*.8),uSun),1.); return; } // the sky, in a glass roof
  if(k==1.){ float f=vX.y; vec2 q=P.xz,fq=fP.xz; gl=.5;
    if(f<.5){}
    else if(f<1.5){ q*=1.67; fq*=1.67; a*=(.94+.1*mix(.5,h21(floor(q)),cel(fq)))*(1.-seam(q,.016,fq)*.3); gl=.8; }
    else if(f<2.5){ q*=2.5; fq=max(fq*2.5,1e-4); vec2 b=2.*(abs(fract((q-.5*fq)*.5)-.5)-abs(fract((q+.5*fq)*.5)-.5))/fq; float c=.5-.5*b.x*b.y; a*=mix(1.,.5,mix(.5,c,cel(fq*.7))); gl=.8; }
    else if(f<3.5){ float r=floor(q.x*6.5),fr=fq.x*6.5,cr=cel(vec2(fr)); float s=q.y*.55+h21(vec2(r,3.))*4.; a*=.72+.36*mix(.5,h21(vec2(r,floor(s))),cr)+.06*sin(q.y*30.+h21(vec2(r,1.))*9.)*cr*cel(vec2(fq.y*5.)); a*=1.-seam(vec2(q.x*6.5,.5),.028,vec2(fr,1e-4))*.4; gl=.45; }
    else if(f<4.5){ // terrazzo: rounded chips of stone, each with a soft edge one pixel wide
      vec2 z=q*17.,i=floor(z); float h=h21(i),h2=h21(i+7.3),fz=max(fq.x,fq.y)*17.,an=h2*6.28; vec2 o=fract(z)-.5-(vec2(h2,fract(h*17.))-.5)*.3; o=vec2(o.x*cos(an)+o.y*sin(an),(o.y*cos(an)-o.x*sin(an))*1.5); float e=length(o)-(.14+.17*fract(h*31.)),cv=(1.-smoothstep(-.5*fz-.03,.5*fz+.03,e))*step(.35,h)*(1.-smoothstep(.12,.5,fz));
      vec3 ch=h>.78?a*2.1+.05:h>.56?a*.45:mix(a,uNa+.1,.35)*1.25; a=mix(a*1.06,ch,cv*.6); a*=1.-seam(q*.8,.005,fq*.8)*.5; gl=.75; }
    else if(f<5.5){ a*=.86+.12*mix(.5,h21(floor(q*3.)),cel(fq*3.))+.1*mix(.5,h21(floor(q*60.)),cel(fq*60.)); gl=.12; }
    else if(f<6.5){ a*=.9+.2*mix(.5,h21(floor(q*70.)),cel(fq*70.)); gl=0.; }
    else if(f>8.5){ // marble, in big slabs cut from one block: soft clouds, and veins that are gone before they would be thinner than a pixel
      vec2 z=q*.62,i=floor(z),w=q*.055+vec2(h21(i),h21(i+3.7))*3.; float n=textureLod(uNoise,w,0.).r,m=textureLod(uNoise,w*2.6+.31,0.).g,fz=max(fq.x,fq.y),r=abs(n+(m-.5)*.45-.5),v=(1.-smoothstep(.0,.014+fz*.25,r))*(1.-smoothstep(.03,.16,fz)),u=(1.-smoothstep(.0,.09,abs(n*.6+m*.4-.42)))*.5; a*=.93+.1*m+.05*h21(i+9.); a=mix(a,a*vec3(.62,.56,.5),max(v*.62,u*.3)); a*=1.-seam(z,.0035,fq*.62)*.4; gl=1.05; }
    else { // a roof: poured in bays and painted, or laid with tiles, and then a few years of rain on it
      vec2 w=q*.62+3.1,i=floor(w),g=fract(w); g=g*g*(3.-2.*g); float m=mix(mix(h21(i),h21(i+vec2(1.,0.)),g.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),g.x),g.y); w=q*2.3+m*1.7; i=floor(w); g=fract(w); g=g*g*(3.-2.*g); float m2=mix(mix(h21(i),h21(i+vec2(1.,0.)),g.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),g.x),g.y),wr=smoothstep(.5,.78,m*.6+m2*.45);
      if(f<7.5){ a=mix(a,mix(vec3(dot(a,vec3(.33))),vec3(.3,.31,.28),.6),wr*.45); a*=(.9+.2*m2)*(.95+.1*mix(.5,h21(floor(q*55.)),cel(fq*55.))); a*=1.-seam(q*.41,.0055,fq*.41)*.55; }
      else { vec2 z=q*3.3,fz=fq*3.3; a*=(.9+.2*mix(.5,h21(floor(z)),cel(fz)))*(.86+.26*m2); a*=1.-seam(z,.03,fz)*.38; a=mix(a,a*.62,wr*.5); }
      gl=mix(.1,.95,uRain)*(.55+.45*(1.-m2)); }
  } else if(k==4.&&vX.y<-.5){ a*=mason(-vX.y,P,n,P.y); gl=vX.y<-10.5&&vX.y>-11.5?.35:.04; }
  else if(k==4.){ vec2 q=vec2(P.x+P.z,P.y)*5.,fq=vec2(fP.x+fP.z,fP.y)*5.; a*=(.95+.08*mix(.5,h21(floor(q)),cel(fq)))*(1.-seam(q,.035,fq)*.28); gl=.35; }
  else if(k==5.){ float s=(abs(n.y)>.6?P.z:P.y)*2.+P.x*(abs(n.x)>.6?0.:1.)*.4; float fs=(fP.x+fP.y+fP.z)*2.; a*=.84+.2*mix(.5,h21(vec2(floor(s*14.),7.)),cel(vec2(fs*14.)))+.08*sin(s*60.+sin((P.x+P.z)*3.)*2.)*cel(vec2(fs*12.)); gl=.2; }
  else if(k==6.){ float u=(abs(n.x)>.5?P.z:P.x),y=P.y; vec2 q=vec2(u/1.2,y/1.1),fq=vec2((fP.x+fP.z)/1.2,fP.y/1.1); a*=(.8+.35*mix(.5,h21(floor(q)),cel(fq)))*(1.-seam(q,.007,fq)*.7); gl=.7; }
  else if(k==2.)gl=.9;
  float ot=0.; if(uOut>.5){ ot=step(-.07,P.z)*step(.3,n.z); ot=max(ot,uOp.x*step(P.x,.07)*step(.3,-n.x)); ot=max(ot,uOp.y*step(uSz.x-.07,P.x)*step(.3,n.x)); ot=max(ot,uOp.w*step(P.z,-uSz.y+.07)*step(.3,-n.z)); if(ot>.5&&uOut>1.5&&vC.a<=.02){ gl_FragColor=vec4(a,.6); return; } }
  // the room's own lamps
  vec3 L=uAm*(.72+.28*n.y); vec3 r=reflect(-v,n); float sp=0.;
  for(int i=0;i<int(uLn.x);i++)for(int j=0;j<int(uLn.y);j++){ vec3 d=lightPos(float(i),float(j))-P; float q=dot(d,d); d/=sqrt(q); L+=uLc*uLn.z*(max(dot(n,d),0.)*.82+.18)/(1.+q*uLn.w); if(k==2.)sp+=pow(max(dot(r,d),0.),60.); }
  // two colours of neon: coves along the floor and ceiling, and a wash from either side
  vec4 sd=vec4(P.x+uOp.x*9.,uSz.x-P.x+uOp.y*9.,-P.z+uOp.z*9.,P.z+uSz.y+uOp.w*9.); float wl=min(min(sd.x,sd.y),min(sd.z,sd.w)),up=uSz.z-P.y;
  L+=(uNa*(.5+.5*n.x)+uNb*(.5-.5*n.x))*uNk.y*(.7+.3*n.z);
  if(uNk.x>0.){ L+=uNa*exp(-length(vec2(max(wl,0.),P.y))*1.5)*uNk.x*(n.y>.5?1.2:.8)+uNb*exp(-length(vec2(max(wl,0.),up))*1.35)*uNk.x*(n.y<-.5?1.3:.9); }
  // corners gather shade; so does the floor under anything standing on it
  vec3 e=vec3(min(P.x,uSz.x-P.x),P.y,min(-P.z,P.z+uSz.y));
  float ao=1.; if(abs(n.x)<.5)ao*=mix(.6,1.,smoothstep(0.,.8,min(sd.x,sd.y))); if(abs(n.z)<.5)ao*=mix(.6,1.,smoothstep(0.,.8,min(sd.z,sd.w))); if(abs(n.y)<.5)ao*=mix(.62,1.,smoothstep(-.05,.6,P.y))*mix(.75,1.,smoothstep(0.,.5,uSz.z-P.y));
  if(k==1.){ float s=9.; for(int i=0;i<uBn;i++){ vec2 q=max(abs(P.xz-uBx[i].xy)-uBx[i].zw,0.); s=min(s,length(q)); } ao*=mix(.36,1.,smoothstep(-.02,.5,s)); }
  L*=ao; float dy=uAir.w*uSun; if(dy>.004){ vec2 s=sunAt(vW); s.x*=airy(P,vS,uSz.x,uAir.xyz); vec3 l=(mix(uAB,uAT,n.y*.5+.5)*vec3(1.07,.99,.84)+uSC*vec3(1.,.95,.86)*(.05+.13*s.y)*(.8+.2*n.y))*ao+uSC*max(dot(n,vS),0.)*s.x; float m=max(l.r,max(l.g,l.b)); if(m>.9)l*=(.9+(m-.9)/(1.+(m-.9)*.55))/m; L=mix(L,l,dy); if(uAirG>1.&&!(vC.a<-.5||k==0.&&vX.y>=1.&&(vX.y<3.||vX.y>=4.&&vX.y<5.||vX.y>=8.))){ float g=dot(a,vec3(.3,.55,.15)); a=mix(a,min(mix(vec3(g),a,.86)*uAirG+.022,vec3(.92)),dy); } } // out of doors, by day
  vec3 st=lamp(vW.xz+vec2(0.))*uNight*.4*smoothstep(3.,0.,-P.z)*(.35+.65*max(n.z,0.)+.3*max(n.y,0.)); L=L*mix(uDm.y,1.,uOn)+st*ao; vec3 wnl=vec3(0.); if(uWk+uVh.y>.5){ wnl=through(P,n,vS,vW)*mix(.7,1.,ao); L+=wnl; } if(uTq.w>.001)L+=beam(P,n); if(uSg.w>0.){ vec3 sd1=vec3(clamp(P.x,uSp.x-uSp.z*.55,uSp.x+uSp.z*.55),uSp.y,uSp.w)-P; float sq=dot(sd1,sd1); sd1/=sqrt(sq); L+=uSg.rgb*(max(dot(n,sd1),0.)*.85+.12)/(1.+sq*uSg.w)*mix(.6,1.,ao); }
  if(ot>.5){ L=outside(vW,transpose(mat3(uAirM))*n,mix(.5,1.,smoothstep(0.,7.,vW.y))); L+=(uNa*(.5+.5*n.x)+uNb*(.5-.5*n.x))*.05*uNight; }
  vec3 c=a*L*mix(1.,.35,clamp(vC.a,0.,1.))+wnl*.06; /* even a black floor shows a patch of sun */
  if(vC.a<-.5||k==0.&&vX.y>=1.&&(vX.y<3.||vX.y>=4.&&vX.y<5.||vX.y>=8.)){ // people: skin, hair and cloth
    float sk=vC.a<-.5&&vC.a>-1.5?1.:0.,hr=vC.a<-1.5?1.:0.,cl=1.-max(sk,hr),d=max(dot(n,v),0.),lum=dot(L,vec3(.34,.5,.16)); vec3 h=normalize(v+vec3(.25,1.1,.15)),T=normalize(vec3(-n.x*n.y,1.-n.y*n.y+.001,-n.z*n.y)); float th=dot(T,h);
    c+=sk*(a*vec3(.20,.055,.03)*lum*(1.-d*.6)+L*.05*pow(max(dot(n,h),0.),22.))+hr*L*(a*1.4+.045)*pow(max(0.,1.-th*th),26.)*.9;
    vec2 q=vec2(P.x*1.3+P.z*.8,P.y)*vec2(17.,30.),i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float w=mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),f.x),f.y); c*=1.+cl*(w-.55)*.17*smoothstep(20.,6.,length(vV)); c+=cl*a*L*.32*pow(max(1.-d,0.),3.); }
  if(gl>0.&&k!=5.||k==5.){ float F=(.04+.7*pow(1.-max(dot(n,v),0.),4.))*gl; vec3 R=uWc*.32;
    if(k==1.&&r.y>.01){ vec3 q=P+r*((uSz.z-P.y)/r.y); float g=0.; for(int i=0;i<int(uLn.x);i++)for(int j=0;j<int(uLn.y);j++){ vec3 l=lightPos(float(i),float(j)); vec2 w=max(abs(q.xz-l.xz)-vec2(.55,.09),0.); g+=exp(-length(w)*mix(9.,3.5,smoothstep(1.,6.,length(vV)))); } if(q.z>0.)R=st*1.4; R+=uLc*g*1.5; }
    if(uNk.x>0.&&k!=5.){ vec3 iv=1./(abs(r)+1e-4),hd=vec3(r.x>0.?uSz.x-P.x:P.x,0.,r.z>0.?-P.z:P.z+uSz.y); float tx=hd.x*iv.x,tz=hd.z*iv.z,tt=min(tx,tz),hy=P.y+r.y*tt; float op=tx<tz?(r.x>0.?uOp.y:uOp.x):(r.z>0.?uOp.z:uOp.w); if(op<.5&&hy<uSz.z+.2&&hy>-.2){ float w=1.+tt*.25; R+=(uNb*exp(-abs(hy-uSz.z+.06)*7./w)*(1.-smoothstep(uSz.z,uSz.z+.2,hy))+uNa*exp(-abs(hy-.1)*7./w)+uNa*max(uNk.z,0.)*exp(-abs(hy-1.15)*9./w))*3.2; } }
    if(k==2.)R=R*.6+uWc*(.4+.6*smoothstep(-.2,.9,r.y))+uLc*sp*3.;
    vec3 gi=uWk+uVh.y>.5&&k!=5.?glint(P,r):vec3(0.); c+=(mix(R,uHor*.7,dy)*mix(uDm.y,1.,uOn)+gi)*F*ao; if(k==2.)c+=uLc*sp*.25*uOn; }
  if(dy>.004){ float m=max(c.r,max(c.g,c.b)); if(m>.62)c*=mix(1.,(.62+(m-.62)/(1.+(m-.62)*2.2))/m,dy); } // white in the sun is white, not a lamp
  vec3 em=vC.rgb*t.rgb*max(vC.a,0.)*(1.-.45*dy);
  if(uNk.x>0.){ if(k==1.){ float fw=max(fP.x,fP.z); em+=uNa*(ln(wl-.34,.013,fw)*.9+exp(-abs(wl-.34)*22.)*.07); if(wl>1.6)em+=mix(uNb,uNa,step(.5,fract((wl-2.2)*.227)))*ln(mod(wl-1.1,2.2)-1.1,.014,fw)*.5*step(5.,min(uSz.x,uSz.y))*step(-.5,uNk.z); } if(k==6.){ float u=(abs(n.x)>.5?P.z:P.x); float c=floor(u/1.2),q=seam(vec2(u/1.2,.5),.007,vec2((fP.x+fP.z)/1.2,1e-4)); float h=h21(vec2(c,floor(uSz.x*9.))); em+=mix(uNa,uNb,step(.5,h))*q*(.05+.9*smoothstep(.0,.25,.25-abs(fract(P.y*.3-uTime*.22*(.6+h)+h)-.5)))*detail; } }
  if(k==3.){ float tt=floor(uTime*.7+vX.y*9.); em*=.75+.35*h21(vec2(tt,vX.y*7.))+.06*sin(P.y*220.); }
  c+=em*mix(uDm.x,1.,max(uOn,step(2.9,vC.a)*0.));
  gl_FragColor=vec4(c,k==1.?1.-.5*gl*(.3+.7*uOn):1.);
}`;
let smap = null; export const setRoomMap = t => { smap = t; };
/** what the sun throws on the floor of an open deck: everything in the room once more, laid flat. s: how dark */
const FALLEN = /* glsl */`uniform float uMar; uniform sampler2D map,uSunS; uniform vec4 uLMR,uAir; uniform vec3 uSz; uniform float uSun,uSunK,uRain; varying vec2 vUv; varying vec3 vP,vS,vW; varying vec4 vC;
${AIRY}
void main(){ vec3 s=vS/max(vS.y,.3),q=vec3(vP.x-s.x*vP.y,.02,vP.z-s.z*vP.y); if(vP.y<.003||q.x<.02-uMar||q.z>uMar-.02||q.x>uSz.x-.02+uMar||q.z<.02-uSz.y-uMar||texture2D(map,vUv).a<.4)discard; vec2 e=texture2D(uSunS,(vW.xz-uLMR.xy)*uLMR.zw).rg; e=1.-smoothstep(vec2(.2),vec2(1.4),60.*e/(1.002-e)-vW.y-max(vW.y,0.)*.012);
  float a=.52*uSun*(1.-uRain*.9)*mix(e.g,e.r,uSunK)*airy(q,vS,uSz.x,uMar>0.?vec3(-99.,-99.,0.):uAir.xyz)*(1.-.35*clamp(vP.y/5.,0.,1.)); if(a<.012)discard; gl_FragColor=vec4(0.,0.,.012,a); }`;
const fallMat = (u, mar) => new THREE.ShaderMaterial({ defines: { FALL: 1 }, vertexShader: VERT, fragmentShader: FALLEN, uniforms: { ...u, uMar: { value: mar } }, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp });
/** the same for a room with windows: whatever stands in the sun that comes in throws a shadow across the floor (sunk in winlight.js) */
const FALLIN = /* glsl */`uniform sampler2D map,uSunS; uniform vec4 uLMR; uniform vec3 uSz,uSD; uniform float uSun,uSunK,uRain; varying vec2 vUv; varying vec3 vP,vS,vW; varying vec4 vC;
${WINL.replace(/vec3 dome\([\s\S]*?\n}\n/, '').replace(/vec3 through\([\s\S]*?\n}\n/, '').replace(/vec3 glint\([\s\S]*?\n}\n/, '')}
void main(){ float l=max(vS.y*.4,.03); vec3 s=vS/l,q=vec3(vP.x-s.x*vP.y,.02,vP.z-s.z*vP.y); if(vP.y<.03||q.x<.02||q.z>-.02||q.x>uSz.x-.02||q.z<.02-uSz.y||texture2D(map,vUv).a<.4)discard;
  float up=vP.y*length(vec3(vS.x,l,vS.z))/l,a=.68*uSun*(1.-uRain*.9)*sunk(q,vS,vW,up)*(1.-.4*smoothstep(1.,9.,up)); if(a<.012)discard; gl_FragColor=vec4(.0,.0,.014,a); }`;
const fallIn = u => { const m = fallMat(u, 0); m.defines.WINF = 1; m.fragmentShader = FALLIN; return m; };
const roomMat = R => new THREE.ShaderMaterial({ polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -12, vertexShader: VERT, fragmentShader: FRAG, uniforms: { map: { value: smap }, uLM: U.uLM, uLMR: U.uLMR, uTime: U.uTime, uSun: U.uSun, uSunS: U.uSunS, uSunK: U.uSunK, uSD: U.uSD, uSC: U.uSC, uAT: U.uAT, uAB: U.uAB, uHor: U.uHor, uZen: U.uZen, uCityGlow: U.uCityGlow, uNoise: U.uNoise, uRain: U.uRain, uAir: { value: new THREE.Vector4() }, uAirM: { value: new THREE.Matrix4() }, uAirW: { value: R.w }, uAirG: { value: 1 }, uOut: { value: R.outer || 0 }, uMo: { value: [0, 0, 0, 0, 0, 0] }, uNight: U.uNight, uSz: { value: new THREE.Vector3(R.w, R.D, R.H || H) }, uLc: { value: new THREE.Vector3(1, 1, 1) }, uAm: { value: new THREE.Vector3(.3, .3, .3) }, uWc: { value: new THREE.Vector3(1, 1, 1) }, uNa: { value: new THREE.Vector3() }, uNb: { value: new THREE.Vector3() }, uNk: { value: new THREE.Vector3() }, uLn: { value: new THREE.Vector4(2, 2, 1, .25) }, uBx: { value: Array.from({ length: MAXB }, () => new THREE.Vector4()) }, uBn: { value: 0 }, uOn: { value: 1 }, uOp: { value: new THREE.Vector4() }, uSt: { value: R.street || R.big ? 1 : 0 }, ...winU(), uDm: { value: new THREE.Vector2(.12, .2) }, uSg: { value: new THREE.Vector4() }, uSp: { value: new THREE.Vector4() }, uDk: { value: 0 }, uTk: { value: new THREE.Vector3() }, uPp: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uPn: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) } } });
let gmat; export const glassMat = () => gmat ||= new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, uniforms: { uHor: U.uHor, uZen: U.uZen, uNight: U.uNight, uLM: U.uLM, uLMR: U.uLMR },
  vertexShader: 'varying vec3 vW,vN,vP;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: 'uniform vec3 uHor,uZen;uniform float uNight;uniform sampler2D uLM;uniform vec4 uLMR;varying vec3 vW,vN,vP;void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);float d=dot(n,v);if(d<0.){n=-n;d=-d;}float F=.05+.8*pow(max(1.-d,0.),4.);vec3 r=reflect(-v,n);vec3 l=texture2D(uLM,(vW.xz+r.xz*6.-uLMR.xy)*uLMR.zw).rgb;l*=l*3.;float s=smoothstep(.0,.06,sin((vP.x+vP.z)*1.7+vP.y*1.3)-.86)*.03;gl_FragColor=vec4(mix(uHor,uZen,.4)*.9+l*uNight*.8+.1,clamp(F+s,0.,.8));}',
});

// ================= the kit =================
const PI = Math.PI, SKIN = ['#e2ae86', '#e8b890', '#d29a70', '#cf9468', '#f0c8a0'], HAIR = ['#17141a', '#17141a', '#2a1c18', '#1a1618', '#6a3a28', '#8d8784', '#c8a25a'], TOPS = ['#e8e4da', '#33435c', '#b8433a', '#d8a13a', '#5f7f6a', '#1f2126', '#8fb0c8', '#c88a9a', '#6a5a7a', '#3f6f7f', '#a8553a', '#f0c8d4'], LEGS = ['#2a2d38', '#4a5468', '#1a1b1f', '#8a7d68', '#5a5f66'];
export const STEEL = '#b9c2c6', DARK = '#2a2b30';

/** in Seoul and Shanghai only these are lit like Taipei. Everywhere else has the colors and shapes of its own city (town), or bare lamps and painted walls (raw() in grit.js) */
const GLOW = new Set('mall sky ktv claw arcade bar lounge netcafe dance bowling cinema planet aquarium studio radio server watchroom boutique record tarot stair platform cues'.split(' '));
export class Kit extends GB {
  constructor(R, sheet) {
    super(); Object.assign(this, { R, w: R.w, D: R.D, H: R.H || H, r: rng(R.seed), S: sheet, glass: new GB(), boxes: [], acts: [], doors: [], steam: [], keep: null, light: { nx: 2, nz: 2, k: 1.5, f: .25, c: '#fff' }, am: '#4a4640', wc: '#888', cats: [], people: [], bays: [], panes: [] });
    this.neo = !(R.street || R.open || R.bare) || !!R.neon; this.lux = !!(R.b?.ship || R.b?.grand) && this.neo; this.lit = !!R.b?.ship && !this.neo && !R.street && !R.sky; this.P = palette(R); if (this.neo && CITY !== 'taipei' && !GLOW.has(R.key) && !R.b?.hub && !R.b?.ship && !R.b?.grand) { this.town = CITY; this.P = abroad(this.P, CITY); } this.skip = []; this.open = {}; for (const f of R.fronts) this.open[f.side] = 1;
  }
  // ---- placing things
  at(x, y, z, yaw, fn) {
    const s = this.v, g = this.glass, gs = g.v, A = this.art, as = A?.v || 0, L = ['boxes', 'acts', 'doors', 'steam', 'cats', 'people', 'bays'].map(k => this[k].length), k0 = this.keep; this.dp = (this.dp || 0) + 1; const q = fn(); this.dp--;
    const c = Math.cos(yaw), n = Math.sin(yaw), T = (a, b) => [x + a * c + b * n, z - a * n + b * c];
    for (const [G, from] of this.art ? [[this, s], [g, gs], [this.art, as]] : [[this, s], [g, gs]]) for (let i = from; i < G.v; i++) { const j = i * 3; let t = T(G.p[j], G.p[j + 2]); G.p[j] = t[0]; G.p[j + 1] += y; G.p[j + 2] = t[1]; const a = G.n[j], b = G.n[j + 2]; G.n[j] = a * c + b * n; G.n[j + 2] = -a * n + b * c; if (G.x[i * 2 + 1] >= 3 && G.x[i * 2 + 1] < 4 && G.x[i * 2] !== FLOOR) { t = T(G.u[i * 2], G.u[i * 2 + 1]); G.u[i * 2] = t[0]; G.u[i * 2 + 1] = t[1]; } }
    const ac = Math.abs(c), an = Math.abs(n); for (let i = L[0]; i < this.boxes.length; i++) { const b = this.boxes[i], t = T(b.x, b.z), hx = b.hx; b.x = t[0]; b.z = t[1]; b.hx = ac * hx + an * b.hz; b.hz = an * hx + ac * b.hz; b.y += y; }
    for (const [k, i0] of [['acts', L[1]], ['doors', L[2]], ['steam', L[3]], ['cats', L[4]], ['people', L[5]], ['bays', L[6]]]) for (let i = i0; i < this[k].length; i++) { const b = this[k][i], t = T(b.x, b.z); b.x = t[0]; b.z = t[1]; if (b.y !== undefined) b.y += y; if (b.yaw !== undefined) b.yaw += yaw; }
    if (this.keep && this.keep !== k0) { const t = T(this.keep.x, this.keep.z); this.keep.x = t[0]; this.keep.z = t[1]; this.keep.yaw += yaw; } return q;
  }
  /** run fn in a frame that starts at one end of a wall, x along it, z out into the room. returns false on a glass side */
  along(side, fn, force) { if (this.open[side] && !force) return false; const { w, D } = this; const s0 = this.side, d0 = this.sd; this.side = side; this.sd = (this.dp || 0) + 1; if (side === 'B') this.at(0, 0, -D, 0, () => fn(w)); else if (side === 'L') this.at(0, 0, 0, PI / 2, () => fn(D)); else if (side === 'R') this.at(w, 0, -D, -PI / 2, () => fn(D)); else this.at(w, 0, 0, PI, () => fn(w)); this.side = s0; this.sd = d0; return true; }
  mat(k, an, fn) { const o = this.ax; this.ax = [k, an]; const q = fn(); this.ax = o; return q; }
  sol(x, z, hx, hz, h = 1, y = 0) { this.boxes.push({ x, z, hx, hz, h, y }); }
  /** a lift shaft with a doorway in it, facing +z. the doors and the cabin are in lifts.js */
  lift(x, z, yaw, { w = 1.62, d = 1.66, h = this.H, glass = 0, back = 1 } = {}) {
    this.at(x, 0, z, yaw, () => { const { a: A, b: B } = this.P, dk = '#1a1f30', jw = w / 2 - .5;
      if (!glass) { for (const s of [-1, 1]) this.b(s * (w / 2 - .02), 0, -d / 2, .04, h, d, dk, 0, SHINY); if (back) this.b(0, 0, -d + .02, w - .08, h, .04, dk); } else for (const s of [-1, 1]) for (const q of [-.05, -d + .05]) this.b(s * (w / 2 - .04), 0, q, .08, h, .08, '#c9d2dc', 0, SHINY);
      for (const s of [-1, 1]) { if (glass) { this.b(s * (.5 + .06), 0, -.05, .12, 2.6, .1, dk, 0, SHINY); this.glass.quad([s * .62, 0, -.05], [s * (w / 2 - .08), 0, -.05], [s * (w / 2 - .08), 2.6, -.05], [s * .62, 2.6, -.05]); } else this.b(s * (.5 + jw / 2), 0, -.05, jw, h, .1, dk, 0, SHINY); this.b(s * .53, 0, .008, .035, 2.2, .03, A, 3.2); }
      this.b(0, 2.2, -.05, glass ? w - .16 : 1, glass ? .4 : h - 2.2, .1, dk, 0, SHINY); this.b(0, 2.2, .008, 1.1, .035, .03, A, 3.2); this.b(0, 2.34, .004, .5, .22, .012, '#05070d'); this.b(0, -.004, -.1, 1, .016, .2, '#8f979c', 0, SHINY);
      if (glass) { this.b(0, 2.6, -.05, w, .04, .12, B, 3); for (const s of [-1, 1]) this.b(s * (w / 2 - .04), 0, .0, .03, h, .02, B, 2.6); }
      const px = .5 + Math.min(.16, jw * .55); this.b(px, .98, .012, .1, .26, .024, '#0c1018'); this.b(px, 1.14, .026, .035, .035, .012, B, 4); this.b(px, 1.06, .026, .035, .035, .012, A, 4);
      this.boxes.push({ x: 0, z: -d / 2, hx: w / 2, hz: d / 2, h, y: 0, w: 1 }); this.act(0, .8, 'lift'); this.bays.push({ x: 0, z: 0, yaw: 0, w, d, glass }); });
  }
  act(x, z, id, label, o = {}) { this.acts.push({ x, z, id, label, r: 1.35, ...o }); }
  // ---- basic solids: b() stands on y
  b(x, y, z, sx, sy, sz, c, em = 0, k) { const o = this.ax; if (k !== undefined) this.ax = [k, 0]; this.cube(x, y + sy / 2, z, sx, sy, sz, typeof c === 'string' ? col(c) : c, em); this.ax = o; }
  c(x, y, z, r, h, c, em = 0, seg = 10, r2 = r, k) { const o = this.ax; if (k !== undefined) this.ax = [k, 0]; this.cyl(x, y, y + h, z, r, r2, seg, typeof c === 'string' ? col(c) : c, em); this.ax = o; }
  s(x, y, z, r, c, em = 0, sy = 1, seg = 9) { this.ball(x, y, z, r, typeof c === 'string' ? col(c) : c, em, undefined, sy, seg); }
  /** a printed thing, facing +z */
  pic(n, x, y, z, h, em = 0, w = 0, k = 0) { const uv = this.S.uv[n]; if (!uv) { console.warn('no picture', n); return; } if (z < .12 && this.dp === this.sd && y < 2.4 && y + h > .9 && this.R.win?.includes(this.side) && !/^m[A-Z]|menu|way/.test(n)) return; /* nobody hangs a picture on the window */ w ||= h * this.S.asp[n]; this.wall({ x: x - w / 2, z, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, w, y, y + h, 0, uv, [1, 1, 1], em, [k, .3]); }
  /** strip of goods w wide, h tall */
  sign(t, x, y, z, w, h, em = .9) { const uv = this.S.sign(t); this.wall({ x: x - w / 2, z, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, w, y, y + h, 0, uv, [1, 1, 1], em, [0, .3]); }
  row(n, x0, x1, y, z, h, em = 0, c = [1, 1, 1]) { const uv = this.S.uv[n], per = h * this.S.asp[n]; let x = x0; while (x < x1 - .02) { const q = Math.min(per, x1 - x), o = this.r() * (1 - q / per), W = uv[2] - uv[0]; this.wall({ x, z, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, q, y, y + h, 0, [uv[0] + W * o, uv[1], uv[0] + W * (o + q / per), uv[3]], c, em, [0, 0]); x += q; } }

  // ---- the shell: floor, walls, ceiling, whatever faces the street
  shell({ floor = '#b9b4aa', pat = 1, wall = '#e8e4da', low = null, ceil = '#dcdad4', lowH = 1.15 }) {
    const { w, D, H, P } = this, F = [FLOOR, pat]; this.flat(0, -D, w, 0, 0, UVW, col(floor), 0, F); this.quad([0, H, -D], [w, H, -D], [w, H, 0], [0, H, 0], UVW, mul(col(ceil), .55), 0, [0, 0]); this.wc = wall; this.shelled = 1; this.lowL = low ? 1 : 0;
    for (const s of ['L', 'B', 'R']) this.along(s, L => { const f = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 }; const win = this.R.win?.includes(s); if (win) this.window(L, col(wall)); else { this.wall(f, 0, L, 0, H, 0, UVW, col(wall), 0, [6, 0]); if (low) { this.b(L / 2, .12, .012, L, lowH - .12, .024, low, 0, SHINY); this.b(L / 2, lowH, .02, L, .028, .03, P.a, 2.6); } }
      const tr = this.plain || this.dull ? mul(col(low || wall), .62) : '#14161f'; this.b(L / 2, 0, .02, L, .1, .04, tr); this.b(L / 2, .1, .022, L, .022, .03, P.a, 3.4); if (this.plain || this.dull && !this.R.up) { this.b(L / 2, H - .05, .02, L, .05, .04, mul(col(wall), .8)); if (this.trace) { this.b(L / 2, H - .085, .03, L, .02, .03, this.trace.b, 2.8); if (!win && s !== 'B' && L > 2.4 && H > 2.95) (CITY === 'seoul' ? blades : fans)(this, L, H, this.trace); } return; } this.b(L / 2, H - .16, .05, L, .16, .1, '#14161f'); this.b(L / 2, H - .185, .06, L, .022, .05, P.b, 3.4); for (const x of [.03, L - .03]) { if (s !== 'B' && !this.open.B && (x > 1) === (s === 'L')) continue; this.b(x, .1, .03, .024, H - .28, .024, x < 1 ? P.a : P.b, 2.2); } // one tube to a corner, not two in the same place
      if (!win && s !== 'B' && L > 2.4 && H > 3 && !this.R.bare && !this.dull && !this.R.b?.grand) this.town === 'seoul' ? blades(this, L, H, P) : this.town ? fans(this, L, H, P) : mural(this, L, 2.42, P, s); });
  }
  /** an outside wall with a run of windows in it: you look straight out at the city */
  window(L, wc, y0 = .85, y1 = Math.min(2.45, this.H - .3)) {
    const f = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 }, H = this.H, full = this.R.tall, a = full ? .05 : .35, b = L - a; if (full) { y0 = .12; y1 = H - .12; } if (b - a < .8) { this.wall(f, 0, L, 0, H, 0, UVW, wc, 0, [0, 0]); return; }
    this.wall(f, 0, L, 0, y0, 0, UVW, wc, 0, [0, 0]); this.wall(f, 0, L, y1, H, 0, UVW, wc, 0, [0, 0]); this.wall(f, 0, a, y0, y1, 0, UVW, wc, 0, [0, 0]); this.wall(f, b, L, y0, y1, 0, UVW, wc, 0, [0, 0]); this.b(L / 2, 0, .01, L, .08, .02, mul(wc, .55)); this.glass.wall(f, a, b, y0, y1, -.04, UVW, [1, 1, 1]);
    const n = Math.max(1, Math.round((b - a) / 1.5)), fc = col('#8d9499'), cu = !full && !this.R.bare ? (b - a) * .13 : 0; this.panes.push([this.side, a + cu, b - cu, y0, y1, a, (b - a) / n]); for (let i = 0; i <= n; i++) this.box(f, lerp(a, b, i / n) - .03, lerp(a, b, i / n) + .03, y0, y1, -.07, .015, UVW, fc, 0, 'FLR'); this.box(f, a, b, y0 - .03, y0 + .03, -.07, .09, UVW, mul(wc, .92), 0, 'FTU'); this.box(f, a, b, y1 - .03, y1 + .03, -.07, .02, UVW, fc, 0, 'FU');
    if (!full && !this.R.bare) { const cc = col(this.r.pick(['#d8cfc0', '#b8c4b0', '#c8a8a0', '#9fb0c0', '#e8dcc0'])); this.b(L / 2, y1 + .08, .1, b - a + .3, .025, .025, '#6a5a4a'); for (const [p, q] of [[a - .12, a + (b - a) * .13], [b - (b - a) * .13, b + .12]]) for (let x = p; x < q - .03; x += .075) this.cyl(x + .035, y0 - .35, y1 + .08, .1, .038, .034, 5, cc); }
  }
  lamps(nx, nz, k, c = '#fff8ec', am = '#5a564e', style = 'tube', f = .25) {
    nx = clamp(nx, 1, 3); nz = clamp(nz, 1, 4); const { w, D, H, P } = this, A = col(P.a), B = col(P.b), cc = typeof c === 'string' ? col(c) : c, mix3 = (p, q, t) => p.map((v, i) => lerp(v, q[i], t)); this.am = am;
    if (this.trace) k *= .72; if (this.lit) { k *= 2; this.am = col(am).map(v => v * 1.9 + .07); } else if (this.lux) { c = mix3(cc, A, .05); k *= .92; this.am = mix3(col(am), A, .06).map(v => v * .8 + .02); } else if (this.town) { c = mix3(cc, this.town === 'seoul' ? A : B, .1); k *= .8; const a = col(am), m = (a[0] + a[1] + a[2]) / 3; this.am = this.town === 'seoul' ? [m * .4 + .01, m * .43 + .012, m * .6 + .025] : [m * .54 + .02, m * .43 + .012, m * .42 + .014]; } else if (this.neo) { c = mix3(cc, A, .22); k *= .66; const a = col(am), m = (a[0] + a[1] + a[2]) / 3; this.am = [m * .36 + .01, m * .38 + .012, m * .62 + .03]; } this.light = { nx, nz, k, c, f };
    const TG = r => new THREE.TorusGeometry(r, .018, 4, 26), on = (x, y, z, r, q, e) => this.geo(TG(r), M(x, y, z, PI / 2), q, e); const up = H < 3 ? Math.min(.3, 3.1 - H) : 0; // under a low ceiling lamps hang on a shorter cord, over the heads and the camera
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = w * (i + .5) / nx, z = -D * (j + .5) / nz, alt = (i + j) % 2 ? P.a : P.b;
      if ((this.dull || this.town === 'shanghai' && /lantern|bulb|paper/.test(style)) && style !== 'none') { const e = '#8f8c82';
        if (style === 'tube' || style === 'panel') { const p = style === 'panel'; this.b(x, H - .06, z, 1.28, .06, p ? .6 : .16, p ? '#b9b7ae' : e); this.b(x, H - .07, z, 1.2, .014, p ? .52 : .05, c, p ? 2 : 4.5); }
        else if (style === 'spot') for (const o of [-.3, .3]) { this.c(x + o, H - .1, z, .07, .1, '#26272a', 0, 12); this.c(x + o, H - .105, z, .055, .01, c, 5, 12); }
        else if (style === 'lantern') { this.c(x, H - .4 + up, z, .008, .4 - up, '#222', 0, 4); this.s(x, H - .62 + up, z, .19, '#c42a1a', 1.1, .85, 12); for (const y of [-.47, -.79]) this.c(x, H + y + up, z, .08, .03, '#7a5a24', 0, 12); this.b(x, H - .98 + up, z, .03, .18, .03, '#b8862a'); }
        else { const pp = style === 'paper'; this.c(x, H - .5 + up, z, .006, .5 - up, '#222', 0, 4); if (pp) this.s(x, H - .62 + up, z, .24, '#f4ead2', 1.5, .85, 14); else { this.c(x, H - .62 + up, z, .17, .1, '#4f6258', 0, 16, .04, SHINY); this.s(x, H - .64 + up, z, .045, c, 6, 1.1, 8); } }
        continue; }
      if (style === 'tube') { this.b(x, H - .06, z, 1.3, .06, .2, '#1a1d28'); for (const s of [-1, 1]) this.b(x, H - .08, z + s * .06, 1.24, .022, .028, c, 4); this.b(x, H - .075, z, 1.3, .012, .012, alt, 3); } else if (style === 'panel') { this.b(x, H - .05, z, 1.24, .05, .64, '#1a1d28'); this.b(x, H - .062, z, 1.0, .014, .42, c, 2.2); for (const s of [-1, 1]) { this.b(x, H - .064, z + s * .28, 1.2, .014, .02, alt, 3.4); this.b(x + s * .58, H - .064, z, .02, .014, .56, alt, 3.4); } }
      else if (style === 'bulb') { this.c(x, H - .55 + up, z, .006, .55 - up, '#222', 0, 4); on(x, H - .62 + up, z, .24, cc, 3.4); on(x, H - .72 + up, z, .15, col(alt), 3.6); this.s(x, H - .66 + up, z, .05, c, 6); } else if (style === 'lantern') { this.c(x, H - .4 + up, z, .01, .4 - up, '#222', 0, 4); this.s(x, H - .62 + up, z, .2, '#ff2a1a', 1.5, .85, 12); for (const [r, y] of [[.16, -.46], [.26, -.62], [.16, -.78]]) on(x, H + y + up, z, r, col(P.b), 3.2); this.b(x, H - 1.08 + up, z, .04, .24, .04, P.b, 2.4); }
      else if (style === 'spot') { for (const o of [-.3, .3]) { this.c(x + o, H - .07, z, .1, .07, '#1a1d28', 0, 14); this.c(x + o, H - .075, z, .05, .01, c, 6, 10); on(x + o, H - .072, z, .085, col(alt), 3); } } else if (style === 'paper') { this.c(x, H - .4 + up, z, .006, .4 - up, '#222', 0, 4); on(x, H - .5 + up, z, .42, cc, 3.2); on(x, H - .62 + up, z, .29, col(P.a), 3.4); on(x, H - .72 + up, z, .16, col(P.b), 3.4); } } }
  /** everything on the street side(s). leaves a doorway hw*2 wide */
  front(style, { door = .5, hw = .8, frame = '#8d9499', panel = '#3a3a3e', low = 0, sideDoor = true, wallC = '#a89a84' } = {}) {
    if (this.R.b?.ship && this.R.deck > 1 && !this.R.outer && (style === 'flat' || style === 'shut')) { style = 'wood'; frame = '#4a3224'; panel = '#3c2a1e'; } // nobody puts bars on a shop window at sea
    for (const F of this.R.fronts) { const main = F.side === 'F', L = F.side === 'F' || F.side === 'B' ? this.w : this.D, d = main ? clamp(L * door, hw + .15, L - hw - .15) : L / 2, HW = Math.min(hw, L / 2 - .2); this.at(...(main ? [0, 0, 0, 0] : F.side === 'R' ? [this.w, 0, 0, PI / 2] : F.side === 'L' ? [0, 0, -this.D, -PI / 2] : [this.w, 0, -this.D, PI]), () => { this.pane(style, L, d, HW, { frame, panel, low, wallC }); this.doors.push({ x: d, z: 0, yaw: 0, hw: HW, L }); }); }
  }
  pane(style, L, d, hw, { frame, panel, low, wallC }) {
    const TOP = this.H + .02, up = this.R.up; if (up) { if (style === 'shut' || style === 'open' && this.R.plain) style = 'flat'; if (style === 'flat') wallC = this.R.hallC || '#d8d2c4'; }
    const fc = col(frame), f = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 }, a = d - hw, b = d + hw, g = this.glass, post = (x, y0, y1, t = .05, c = fc) => this.box(f, x - t / 2, x + t / 2, y0, y1, -.05, .03, UVW, c, 0, 'FBLR'), rail = (x0, x1, y, h = .06, c = fc) => this.box(f, x0, x1, y, y + h, -.05, .03, UVW, c, 0, 'FBTU');
    if (style === 'glass' || style === 'wood') { const lo = style === 'wood' ? .75 : low, hd = 2.55; this.box(f, 0, L, Math.min(3.05, TOP - .1), TOP, -.08, .04, UVW, col(panel), 0, 'FBU'); rail(0, L, hd); rail(0, L, hd + .1);
      for (const [p, q] of [[.03, a], [b, L - .03]]) { if (q - p < .1) continue; const n = Math.max(1, Math.round((q - p) / 1.35)); for (let i = 0; i <= n; i++) post(lerp(p, q, i / n), 0, Math.min(3.05, TOP)); rail(p, q, 0, .07); if (lo) { this.box(f, p, q, .02, lo, -.03, .01, UVW, style === 'wood' ? mul(fc, .8) : fc, 0, 'FB', [style === 'wood' ? WOOD : 0, 0]); rail(p, q, lo, .05); } g.wall(f, p, q, lo, hd, 0, UVW, [1, 1, 1]); this.sol((p + q) / 2, 0, (q - p) / 2, .07, 3, 0); }
      g.wall(f, 0, L, hd + .06, Math.min(2.99, TOP - .1), 0, UVW, [1, 1, 1]); for (const [p, q] of [[a - hw * .85, a + .06], [b - .06, b + hw * .85]]) { if (p < 0 || q > L) continue; for (const x of [p, q]) this.box(f, x - .03, x + .03, 0, hd, -.12, -.08, UVW, mul(fc, .8), 0, 'FBLR'); } }
    else if (style === 'open') { this.box(f, 0, L, Math.min(2.95, TOP - .15), TOP, -.4, .02, UVW, col(panel), 0, 'FBU'); for (let i = 0; i < (up ? 0 : 6); i++) this.box(f, .1, L - .1, 2.72 + i * .035, 2.745 + i * .035, -.3 + i * .01, -.2, UVW, col(i % 2 ? '#9aa2a4' : '#868e90'), 0, 'FBU'); for (const x of [.04, L - .04]) this.box(f, x - .05, x + .05, 0, 2.95, -.3, .02, UVW, col('#8f979a'), 0, 'FBLR'); this.sol(.04, -.14, .05, .16, 3); this.sol(L - .04, -.14, .05, .16, 3); }
    else if (style === 'shut') { const c1 = col('#8f9894'), c2 = col('#7b8480'), full = L > 5.4 ? [[.05, d - hw - .5, .02], [d - hw - .5, d + hw + .5, 1.98], [d + hw + .5, L - .05, .02]] : [[.05, L - .05, 1.98]]; this.box(f, 0, L, 3.0, TOP, -.4, .02, UVW, col(panel), 0, 'FBU'); for (const [p, q, y0] of full) { if (q - p < .05) continue; const n = Math.round((3 - y0) / .075), dh = (3 - y0) / n, sd = this.R.seed + (p * 7 | 0), dn = y0 < 1 && q - p > .9; for (let i = 0; i < n; i++) { const g = 1 - .42 * Math.max(0, 1 - (y0 + i * dh) / .8) - (sd * 31 + i * 17) % 7 * .012, y = y0 + i * dh; this.box(f, p, q, y, y + dh * .72, -.06, .016, UVW, mul(c1, g), 0, 'FBU', [SHINY, 0]); this.box(f, p, q, y + dh * .72, y + dh, -.06, 0, UVW, mul(c2, g * .62), 0, 'FB'); } if (dn) { const m = (p + q) / 2, W = Math.min(q - p - .16, 2.5); if (sd % 5 < 3) this.pic('tag' + (this.R.seed + (p > d ? 1 : 0)) % 3, m, .62 + sd % 4 * .08, .034, W / 2.18, 0, W); if (sd % 7 < 5) this.pic('stickers', sd % 2 ? p + .42 : q - .42, 1.62, .046, .27, 0, .66); this.b(m, .09, .05, .16, .1, .06, '#3a3f42', 0, SHINY); this.c(m, .1, .095, .028, .05, '#c9a84a', 0, 8); } this.box(f, p, q, y0, y0 + .06, -.08, .03, UVW, col('#5a6462'), 0, 'FBU'); if (y0 < 1) this.sol((p + q) / 2, 0, (q - p) / 2, .08, 3); for (const x of [p, q]) post(x, 0, 3, .08, col('#6a7270')); } }
    else if (style === 'flat') { const wc = col(wallC), wn = [], O = this.R.outer ? skin(this.R) : null, oc = O && col(O[0]); const seg = (x0, x1, y0, y1) => { if (x1 - x0 > .01 && y1 - y0 > .01) { this.box(f, x0, x1, y0, y1, -.12, 0, UVW, wc, 0, O ? 'BLRTU' : 'FBLRTU', [TILE, 0]); if (O) { const v = this.v; this.box(f, x0, x1, y0, y1, -.12, 0, UVW, oc, 0, 'F', [TILE, -O[1]]); this.skip.push([v, this.v]); } } }; seg(a - .06, b + .06, 2.25, TOP);
      for (const [p, q] of [[0, a - .06], [b + .06, L]]) { const W = q - p; if (W > 1.5) { const m = (p + q) / 2, h = Math.min(1.7, W - .6) / 2; seg(p, m - h, 0, TOP); seg(m + h, q, 0, TOP); seg(m - h, m + h, 0, 1); seg(m - h, m + h, 2.3, TOP); wn.push([m - h, m + h]); } else seg(p, q, 0, TOP); this.sol((p + q) / 2, -.05, W / 2, .12, 3); }
      // prints pasted on what's left of the wall. Where they go is the same for every room of a kind, so that it's right from far off; what they are isn't
      if (!up) { let n = 7; for (const c of slotKey(this.R)) n = (n * 31 + c.charCodeAt(0)) % 9973; const bare = [[0, a - .16], [b + .16, L]].flatMap(([p, q]) => { const i = wn.find(w => w[0] > p && w[1] < q); return i ? [[p, i[0] - .04], [i[1] + .04, q]] : [[p, q]]; }); bare.forEach(([p, q], i) => { const W = q - p - .16, k = n + i * 5, h = Math.min(2.2 + k % 4 * .1, W / .536); if (h < 1.15 || k % 9 === 4) return; const w = h * .536, x = p + .08 + w / 2 + (W - w) * (k * 7 % 10) / 10; this.pic('up' + (k * 3 + i * 5 + Math.floor(Math.abs(this.R.seed || 0))) % 8, x, .3 + (k % 3) * .06, .007, h, .16); if (W - w > .75) this.pic('stickers', x + (x - p > q - x ? -1 : 1) * (w / 2 + .3), 1.5 + (k % 5) * .06, .007, .2, .1, .5); }); }
      for (const [p, q] of wn) { g.wall(f, p, q, 1, 2.3, -.06, UVW, [1, 1, 1]); for (const x of [p, (p + q) / 2, q]) this.box(f, x - .025, x + .025, 1, 2.3, -.09, -.03, UVW, fc, 0, 'FBLR'); for (let x = p + .1; x < q; x += .14) this.box(f, x, x + .016, 1, 2.3, .12, .136, UVW, col('#c9ced0'), 0, 'FBLR'); for (const y of [1, 1.45, 1.9, 2.29]) this.box(f, p - .02, q + .02, y, y + .02, .1, .14, UVW, col('#c9ced0'), 0, 'FBTU'); }
      const dc = col(panel); this.box(f, a - .08, a, 0, 2.27, -.14, .05, UVW, mul(dc, .7), 0, 'FBLR'); this.box(f, b, b + .08, 0, 2.27, -.14, .05, UVW, mul(dc, .7), 0, 'FBLR'); this.box(f, a - .08, b + .08, 2.2, 2.28, -.14, .05, UVW, mul(dc, .7), 0, 'FBU'); if (!this.R.brk) /* breakin.js hangs a door there that can be shut */ this.at(a, 0, -.12, PI / 2 - .18, () => { this.box(f, 0, hw * 1.9, .02, 2.18, -.03, .03, UVW, dc, 0, 'FBLRT', [SHINY, 0]); for (const y of [.25, 1.2]) for (const s of ['F', 'B']) this.box(f, .15, hw * 1.9 - .15, y, y + .75, s === 'F' ? .03 : -.04, s === 'F' ? .04 : -.03, UVW, mul(dc, 1.25), 0, s); if (this.neo) for (const x of [.05, hw * 1.9 - .05]) this.box(f, x - .012, x + .012, .06, 2.14, -.036, .036, UVW, col(this.P.b), 2.8, 'FB'); }); }
    else if (style === 'none') { this.box(f, 0, L, Math.min(3.1, TOP - .1), TOP, -.1, .02, UVW, col(panel), 0, 'FBU'); }
    if (this.neo) { const A = col(this.P.a), B = col(this.P.b), hd = style === 'flat' ? 2.3 : 2.62, wd = style !== 'open' && style !== 'none' && style !== 'shut', e0 = up ? .06 : .05; for (const z of [e0, -.15]) { if (wd) { for (const x of [a - .1, b + .1]) if (x > .02 && x < L - .02) this.box(f, x - .016, x + .016, .02, hd, z - .012, z + .012, UVW, A, 3.4, 'FBLR'); this.box(f, Math.max(.02, a - .1), Math.min(L - .02, b + .1), hd - .016, hd + .016, z - .012, z + .012, UVW, A, 3.4, 'FBTU'); } if (!up || style === 'glass') this.box(f, .04, L - .04, TOP - .09, TOP - .06, z - .012, z + .012, UVW, B, 3, 'FBTU'); } if (style === 'glass' && !up) for (const x of [.05, L - .05]) this.box(f, x - .016, x + .016, .05, TOP - .08, .045, .07, UVW, B, 2.6, 'FLR'); }
  }

  // ---- furniture
  table(x, z, w = 1.1, d = .7, c = '#d8dcdd', leg = '#8f979a', y = .74) { const g = this.P.a; this.b(x, y - .03, z, w, .03, d, c, 0, SHINY); for (const s of [-1, 1]) { this.b(x, y - .048, z + s * (d / 2 - .012), w - .02, .016, .014, g, 2.4); this.b(x + s * (w / 2 - .012), y - .048, z, .014, .016, d - .02, g, 2.4); this.b(x + s * (w / 2 - .14), 0, z, .05, y - .05, d * .62, leg, 0, SHINY); this.b(x + s * (w / 2 - .14), 0, z, .09, .025, d * .8, leg); } this.sol(x, z, w / 2, d / 2, y); }
  round(x, z, r = .4, c = '#d9c3a0', y = .74) { this.c(x, y - .03, z, r, .03, c, 0, 20, r, SHINY); if (r > .1) { this.c(x, y - .05, z, r * .97, .016, this.P.a, 2.4, 20); this.c(x, .03, z, r * .5, .014, this.P.b, 2.2, 14); } this.c(x, 0, z, .05, y - .05, '#c8ccd8', 0, 10, r * .32, SHINY); this.c(x, 0, z, r * .55, .03, '#333', 0, 14); this.sol(x, z, r * .85, r * .85, y); }
  stool(x, z, c = '#c4281c', h = .45, back = false) { const o = this.R.street; this.c(x, h - .05, z, .13, .05, c, 0, 12, .165, SHINY); if (o) for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .4; this.limb([x + Math.cos(a) * .16, 0, z + Math.sin(a) * .16], [x + Math.cos(a) * .1, h - .03, z + Math.sin(a) * .1], .012, .012, col('#777'), 0, undefined, 4); } else { this.c(x, h - .068, z, .135, .016, this.P.b, 2.6, 12); this.c(x, 0, z, .035, h - .06, '#c8ccd8', 0, 7, .06, SHINY); this.c(x, 0, z, .14, .02, '#333', 0, 12); } this.sol(x, z, .13, .13, h); }
  chair(x, z, yaw = 0, c = '#8a5a34', seat = null) { this.at(x, 0, z, yaw, () => { this.b(0, .41, 0, .42, .05, .42, seat || c, 0, SHINY); this.b(0, .395, .2, .4, .014, .014, this.P.a, 2.4); this.c(0, 0, -.02, .16, .025, '#333', 0, 12); this.c(0, 0, -.02, .03, .4, '#c8ccd8', 0, 8, .06, SHINY); this.b(0, .5, -.2, .4, .5, .04, c, 0, SHINY); for (const s of [-1, 1]) this.b(s * .205, .46, -.2, .014, .52, .05, this.P.a, 2.2); this.sol(0, 0, .2, .2, .9); }); }
  sofa(x, z, w, yaw, c = '#7a3a3a') { this.at(x, 0, z, yaw, () => { const d = mul(col(c), .8); this.b(0, .08, 0, w, .3, .8, d); const n = Math.max(1, Math.round((w - .3) / .65)); for (let i = 0; i < n; i++) this.b(-w / 2 + .15 + (w - .3) * (i + .5) / n, .36, .04, (w - .3) / n - .03, .13, .66, c); this.b(0, .3, -.32, w, .52, .2, c); for (const s of [-1, 1]) this.b(s * (w / 2 - .08), .1, 0, .17, .52, .82, c); this.b(0, .06, .39, w - .06, .02, .02, this.P.a, 3); this.b(0, .82, -.32, w, .014, .03, this.P.b, 2.6); this.sol(0, 0, w / 2, .4, .85); }); }
  counter(x, z, w, d = .6, h = .95, c = '#e8e4da', top = '#cfd4d4', k = TILE) { this.b(x, 0, z, w, h - .05, d, c, 0, k); this.b(x, h - .05, z, w + .06, .05, d + .06, top, 0, SHINY); this.b(x, 0, z, w + .004, .08, d + .004, '#3a3834'); const L = w > d; for (const [y, q, e] of [[h - .075, this.P.a, 3.2], [.09, this.P.b, 3], [h * .55, this.P.a, 1.6]]) { this.b(x, y, z, w + .016, .018, d + .016, q, e); if (q === this.P.a && e < 2) for (const s of [-1, 1]) for (let t = -1; t <= 1; t += 2) L ? this.b(x + t * w * .3, h * .3, z + s * (d / 2 + .004), .016, h * .26, .01, q, 2) : this.b(x + s * (w / 2 + .004), h * .3, z + t * d * .3, .01, h * .26, .016, q, 2); } this.sol(x, z, w / 2 + .03, d / 2 + .03, h); }
  /** wall shelving w wide with goods on every board, back at z, facing +z */
  shelf(x, z, w, h, rows, kinds, { c = '#e8e8e4', d = .34, y0 = .12, em = 0, back = null } = {}) { const g = col(c); if (back !== false) this.b(x, 0, z + .01, w, h, .02, back || mul(g, .8)); for (const s of [-1, 1]) this.b(x + s * (w / 2 - .015), 0, z + d / 2, .03, h, d, g); const rh = (h - y0) / rows; for (let i = 0; i <= rows; i++) { this.b(x, y0 + i * rh - .025, z + d / 2, w - .02, .025, d, g); this.b(x, y0 + i * rh - .02, z + d + .002, w - .04, .012, .008, i % 2 ? this.P.b : this.P.a, 2.4); } for (let i = 0; i < rows; i++) { const k = kinds[(i + (this.r() * 9 | 0)) % kinds.length], q = rh * .86; for (const o of [.45, .92]) this.row(k, x - w / 2 + .04, x + w / 2 - .04, y0 + i * rh, z + d * o, q, Math.max(em, .3)); } if (em) this.b(x, h, z + d / 2, w, .05, d, '#fff', em * 2); this.sol(x, z + d / 2, w / 2, d / 2, h); }
  /** low double-sided shelving down an aisle, long axis x */
  gondola(x, z, w, kinds, h = 1.32) { const D = .7; this.b(x, 0, z, w, .14, D, '#5a605e'); this.b(x, .1, z, w, h - .1, .03, '#e8eceA'); for (const s of [0, PI]) this.at(x, 0, z, s, () => { for (let i = 0; i < 3; i++) { const y = .16 + i * .39; this.b(0, y - .025, .18, w, .025, .3, '#f0f2f0'); this.b(0, y - .025, .335, w, .02, .01, i % 2 ? this.P.b : this.P.a, 2.4); const k = kinds[(i + (s ? 2 : 0) + (this.r() * 5 | 0)) % kinds.length]; for (const o of [.14, .31]) this.row(k, -w / 2 + .03, w / 2 - .03, y, o, .34, .3); } }); for (const s of [-1, 1]) this.b(x + s * w / 2, 0, z, .03, h, D, '#d8dedb'); this.sol(x, z, w / 2 + .02, D / 2, h); }
  /** lit drinks cabinet, back at z facing +z */
  fridge(x, z, w = .9, h = 2.05, kinds = ['bottle', 'can'], c = '#e8ecec') { this.b(x, 0, z + .32, w, .16, .64, '#2a2d30'); this.b(x, h, z + .32, w, .2, .64, c); this.b(x, .16, z + .02, w, h - .16, .03, '#f4fbff', .7); for (const s of [-1, 1]) this.b(x + s * (w / 2 - .025), .16, z + .32, .05, h - .16, .64, c); for (let i = 0; i < 5; i++) { const y = .2 + i * (h - .24) / 5; this.b(x, y - .02, z + .3, w - .08, .015, .5, '#dfe8ea', .2); for (const o of [.36, .52]) this.row(kinds[i % kinds.length], x - w / 2 + .06, x + w / 2 - .06, y, z + o, (h - .24) / 5 * .86, .5); } this.b(x, h - .04, z + .56, w - .1, .03, .03, '#f4fbff', 3); for (const s of [-1, 1]) this.b(x + s * (w / 2 - .02), .16, z + .65, .02, h - .1, .012, this.P.a, 3); this.b(x, h + .05, z + .645, w, .02, .012, this.P.b, 3); const f = { x: x - w / 2, z: z + .645, tx: 1, tz: 0, nx: 0, nz: 1 }; this.glass.wall(f, .04, w - .04, .18, h - .02, 0, UVW, [1, 1, 1]); this.b(x + w / 2 - .1, .7, z + .67, .025, .7, .03, '#333'); this.sol(x, z + .32, w / 2, .33, h); }
  tv(x, y, z, w, n = 'news', em = 1.3) { this.b(x, y, z + .03, w + .06, w * .5625 + .06, .05, '#101114'); for (const s of [0, 1]) this.b(x, y - .03 + s * (w * .5625 + .1), z + .04, w + .1, .014, .02, s ? this.P.b : this.P.a, 3); this.pic(n, x, y + .03, z + .06, w * .5625, em, w, SCREEN); }
  steamer(x, y, z, r = .3, n = 3) { for (let i = 0; i < n; i++) { this.c(x, y + i * .13, z, r, .12, i % 2 ? '#c99a5a' : '#d8ad6c', 0, 16, r); this.c(x, y + i * .13 + .1, z, r + .008, .025, '#9a6a34', 0, 16); } this.steam.push({ x, y: y + n * .13, z, s: r * 1.6 }); }
  pot(x, y, z, r = .26, h = .36, soup = '#7a2f14', st = true) { this.c(x, y, z, r, h, STEEL, 0, 16, r, SHINY); this.c(x, y + h - .03, z, r * .94, .012, soup, .15, 16, r * .94, SHINY); for (const s of [-1, 1]) this.b(x + s * (r + .02), y + h * .7, z, .05, .03, .1, '#8f979a'); if (st) this.steam.push({ x, y: y + h, z, s: r * 2 }); }
  bowl(x, y, z, c = '#c4281c', f = '#c9762a', k = 1) { this.c(x, y, z, .055 * k, .075 * k, c, 0, 12, .105 * k, SHINY); this.c(x, y + .062 * k, z, .095 * k, .008, f, .1, 12); this.b(x + .02, y + .07 * k, z, .07 * k, .012, .03 * k, '#f2e6c8'); }
  cup(x, y, z, c = '#fff', r = .035, h = .1) { this.c(x, y, z, r * .8, h, c, 0, 9, r); }
  /** the crown of a tree: n leaves on a few overlapping balls, darker underneath and inside */
  crown(x, y, z, R, Ry, n, cols, L = .17, em = 0) {
    const r = rng(n + Math.abs(x * 13 + z * 5) | 0), C = cols.map(c => col(c)), B = [[0, .1, 0, .72], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.05 + .3) * .55, (i % 3 - 1) * .3, Math.sin(i * 1.05 + .3) * .55, .5])];
    for (let i = 0; i < n; i++) { const b = B[i % 7], u = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - u * u), rr = b[3] * (.8 + r() * .2), nx = q * Math.cos(a), nz = q * Math.sin(a), p = [x + (b[0] + nx * rr) * R, y + (b[1] + u * rr) * Ry, z + (b[2] + nz * rr) * R], w = r() * TAU, l = L * (.8 + r() * .5);
      // a leaf lies nearly flat on the ball, its tip pointing out and down
      let tx = -Math.sin(a) * Math.cos(w) + nx * .5, ty = Math.sin(w) * .6 - .35, tz = Math.cos(a) * Math.cos(w) + nz * .5; const m = 1 / Math.hypot(tx, ty, tz); tx *= m; ty *= m; tz *= m; let sx = ty * nz - tz * u, sy = tz * nx - tx * nz, sz = tx * u - ty * nx; const o = .3 / (Math.hypot(sx, sy, sz) || 1); sx *= o; sy *= o; sz *= o;
      const e = clamp(.62 + .3 * u + .22 * ((p[1] - y) / Ry), .34, 1.12), c = C[r() * C.length | 0].map(v => v * e), A = p, E = [p[0] + (tx * .5 + sx) * l, p[1] + (ty * .5 + sy) * l, p[2] + (tz * .5 + sz) * l], T = [p[0] + tx * l, p[1] + ty * l, p[2] + tz * l], F = [p[0] + (tx * .5 - sx) * l, p[1] + (ty * .5 - sy) * l, p[2] + (tz * .5 - sz) * l]; this.quad(A, E, T, F, UVW, c, em); this.quad(A, F, T, E, UVW, c.map(v => v * .8), em); }
  }
  plant(x, z, s = 1, pot = '#a5552f') { this.c(x, 0, z, .14 * s, .28 * s, pot, 0, 12, .19 * s); if (this.neo) this.c(x, .24 * s, z, .192 * s, .018, this.P.a, 3, 14); const r = this.r; this.leaves(x, .28 * s, z, s, 9 + (r() * 5 | 0)); this.sol(x, z, .17 * s, .17 * s, .9); }
  /** arching blades, each a folded pair of triangles */
  leaves(x, y, z, s, n, c = ['#3f7a3a', '#2f6334', '#5a9a48']) { // blades that rise, bend over and come to a point
    const r = this.r, a0 = r() * 6; n = Math.round(n * 1.7); for (let i = 0; i < n; i++) { const a = a0 + i * 2.4 + r() * .5, l = (.2 + r() * .4) * s, up = (.45 + r() * .55) * s, w = Math.min(.05 * s, .06), dx = Math.cos(a), dz = Math.sin(a), k = col(r.pick(c)), kt = mul(k, 1.6), P = (d, h, q) => { const X = x + dx * l * d, Z = z + dz * l * d, Y = y + up * h; return [[X - dz * w * q, Y, Z + dx * w * q], [X + dz * w * q, Y, Z - dx * w * q]]; }, S = [P(.03, 0, .3), P(.35, .72, 1), P(1, .7, .06)];
      for (let j = 0; j < 2; j++) { const [p, q] = S[j], [u, v] = S[j + 1]; this.quad(p, q, v, u, UVW, j ? kt : k); this.quad(q, p, u, v, UVW, j ? k : kt); } } }
  register(x, y, z, yaw = 0) { this.at(x, y, z, yaw, () => { this.b(0, 0, 0, .34, .1, .34, '#2a2c30'); this.b(0, .1, -.03, .03, .1, .03, '#2a2c30'); this.b(0, .18, 0, .3, .2, .03, '#1a1b1e'); this.pic('code', 0, .195, .018, .17, .9, .27, SCREEN); }); }
  ac(x, y, z) { this.b(x, y, z + .1, .85, .28, .2, '#f2f2ee'); this.b(x, y + .03, z + .2, .75, .05, .01, '#b8bcb8'); }
  clock(x, y, z) { this.geo(shape('Cylinder', .16, .16, .03, 20), M(x, y, z + .02, PI / 2), col('#fff')); this.geo(shape('Torus', .16, .015, 5, 20), M(x, y, z + .035), col('#c4281c')); this.b(x, y, z + .036, .012, .1, .004, '#111'); this.b(x + .04, y - .006, z + .036, .08, .012, .004, '#111'); }
  fan(x, z) { const y = this.H; this.c(x, y - .35, z, .02, .35, '#ddd', 0, 6); this.c(x, y - .42, z, .09, .1, '#e8e4da', 0, 12); const o = this.ax, u = [x, z, x, z]; for (let i = 0; i < 4; i++) { const a = i * PI / 2, c = Math.cos(a), s = Math.sin(a), P = (l, w) => [x + c * l - s * w, y - .38, z + s * l + c * w], q = [P(.08, .06), P(.62, .08), P(.62, -.08), P(.08, -.06)]; this.quad(q[0], q[1], q[2], q[3], u, col('#c9b48a'), 0, [0, 3]); this.quad(q[3], q[2], q[1], q[0], u, col('#8a7a5a'), 0, [0, 3]); } this.ax = o; }
  boxes_(x, z, n = 4) { const r = this.r; for (let i = 0; i < n; i++) { const s = .3 + r() * .2, a = (i % 2) * .42, y = (i >> 1) * .36; this.at(x + a, y, z, (r() - .5) * .3, () => { this.b(0, 0, 0, s, .35, s * .9, r.pick(['#c9a46a', '#b98f55', '#d9bc8a'])); this.b(0, .352, 0, .06, .002, s * .9, '#e8d8b0'); }); } this.sol(x + .2, z, .42, .24, .8); }
  bottle(x, y, z, c = '#2f8a4a', h = .24) { this.c(x, y, z, .032, h * .65, c, 0, 8, .032, SHINY); this.c(x, y + h * .65, z, .03, h * .35, c, 0, 8, .012, SHINY); }
  altar(x, z, w = 1.4, yaw = 0) { this.at(x, 0, z, yaw, () => { this.b(0, 0, .3, w, 1.05, .5, '#6a2418', 0, WOOD); this.b(0, 1.05, .32, w + .16, .06, .62, '#7e2a1a', 0, WOOD); this.b(0, .35, .56, w * .8, .5, .012, '#c4281c'); this.b(0, .45, .57, w * .5, .3, .012, '#e8b53a', .15); this.pic('god', 0, 1.3, .03, 1.1, .75); for (const s of [-1, 1]) { this.pic(s < 0 ? 'coupL' : 'coupR', s * .72, 1.25, .025, 1.2, .1); this.s(s * w * .4, 1.36, .35, .075, '#ff5a2a', 2.6, 1, 8); this.c(s * w * .4, 1.11, .35, .04, .18, '#e8b53a', .2, 8); this.c(s * w * .22, 1.11, .36, .07, .05, '#e8e2d0', 0, 10, .1); for (let i = 0; i < 3; i++) this.s(s * w * .22 + (i - 1) * .06, 1.2, .36, .042, s < 0 ? '#f29a1c' : '#c4281c', .05, 1, 7); } this.c(0, 1.11, .42, .09, .12, '#c9973a', .15, 12, .12, SHINY); for (let i = 0; i < 5; i++) { const a = (i - 2) * .025; this.c(a, 1.22, .42 + (i % 2) * .02, .004, .2, '#8a3a1c', 0, 3); this.s(a, 1.425, .42 + (i % 2) * .02, .008, '#ff8a3a', 5, 1, 4); } this.steam.push({ x: 0, y: 1.45, z: .42, s: .16, thin: 1 }); this.sol(0, .3, w / 2 + .08, .34, 1.1); }); }
  /** one of the people who are just here for the evening */
  folk(x, z, yaw, pose = 'stand', o = {}) {
    if (this.R.empty) return;
    const v0 = this.v, r = this.r, ph = r() * .9 + .05, skin = o.skin || r.pick(SKIN), hair = o.hair || r.pick(HAIR), top = o.top || r.pick(TOPS), leg = o.leg || r.pick(LEGS), k = o.k || .94 + r() * .1, long = o.long ?? r() < .4, f = ph * 1009 % 1, sit = !['stand', 'cook', 'sing', 'phone'].includes(pose), V = posture(pose, sit ? o.seat || .47 : undefined, k, f), side = pose === 'sing' ? 4 : pose === 'eat' || pose === 'type' || pose === 'cook' ? 3 : 0;
    if (o.flat) { V[8] = -1.46; V[9] = .12 + f * .3; V[10] = -1.52; V[11] = .1; } // on the ground, with the legs out in front
    const F = { look: looks({ skin, hair, shirt: top, pants: leg, long: long ? 1 : 0, apron: o.apron, cap: o.cap, bald: o.bald }, f), V, s: k, an: (o.dance ? 4 : 1) + ph, en: (o.dance ? 4 : 8) + ph, side }, [hd, ln] = headOf(V, k); F.hd = hd;
    this.at(x, o.y || 0, z, yaw, () => { this.people.push({ x: 0, z: 0, y: hd, fy: 0, ln, yaw: 0, F }); F.i0 = this.ni; add(this, model(F, 0), V, k, F.an, F.en, side); F.i1 = this.ni;
      if (pose === 'phone' || pose === 'sing') { const h = handOf(V, k), ax = this.ax; this.ax = [0, F.an]; if (pose === 'sing') this.limb([h[0] * .7, h[1] - .02, h[2] + .02], [h[0] * .4, h[1] + .09, h[2] - .01], .016, .026, col('#222'), 0, this.ax, 6); else { const X = h[0] + .02, Y = h[1] + .05, Z = h[2] + .035, u = [.0375, .069, .034], q = (a, b, d) => [X + a, Y + b, Z + b * .55 + d]; this.quad(q(u[0], -u[1], 0), q(-u[0], -u[1], 0), q(-u[0], u[1], 0), q(u[0], u[1], 0), undefined, col('#8fd0ff'), 1.4); this.quad(q(-u[0], -u[1], .012), q(u[0], -u[1], .012), q(u[0], u[1], .012), q(-u[0], u[1], .012), undefined, col('#17181c')); } this.ax = ax; }
      F.i2 = this.ni; /* and what they're holding */ if (!o.free) this.sol(0, sit ? .1 : 0, .2, sit ? .26 : .18, 1.2); }); this.skip.push([v0, this.v]);
  }
  keeper(x, z, yaw, look = {}) { if (this.R.empty && !this.R.mem) return; this.keep = { x, z, yaw, look }; }

  // ---- finished: turn it all into meshes
  /** the neon, and everybody's colours pulled towards it. Once */
  finish() {
    if (this.fin) return; this.fin = 1; const R = this.R; if (this.neo) { const { P, w, D, H, light: L } = this; if (this.shelled && !this.plain && w > 3.3 && D > 3.6 && H > 3) { const x = L.nx % 2 ? w * .5 + w / L.nx * .5 * (L.nx > 1 ? 1 : .55) : w * .5, z = -D * (L.nz % 2 ? .5 + (L.nz > 1 ? .5 / L.nz : .22) : .5); if (R.key !== 'hallway' && !R.bare && x < w - .5) { if (this.town) overhead(this, w, D, H, P, this.town); else { this.c(x, H - .05, z, .16, .05, '#1a1d28', 0, 14); this.c(x, H - .056, z, .1, .008, P.b, 4, 12); holo(this, x, H - .62, z, P, .8); } } if (R.seed % 5 < 2 && !R.bare && !this.town) drone(this, w * .24, 2.35, -D * .62, P); } grade(this, this.town === 'shanghai' ? P.b : P.a, this.lux, !!this.town); const g = [w, 0, 0]; this.wc = (typeof this.wc === 'string' ? col(this.wc) : this.wc).map((v, i) => v * (this.lux ? .7 : this.town ? [.27, .27, .31][i] : [.16, .18, .26][i])); }
  }
  done() {
    this.finish(); const R = this.R, m = roomMat(R), u = m.uniforms, L = this.light, v = (o, c, k = 1) => { const q = Array.isArray(c) ? c : col(c); o.value.set(q[0] * k, q[1] * k, q[2] * k); };
    v(u.uLc, L.c); v(u.uAm, this.am, this.trace ? .62 : .82); v(u.uWc, this.wc); u.uLn.value.set(L.nx, L.nz, L.k * 1.32 / Math.sqrt(L.nx * L.nz), L.f); const fl = this.boxes.filter(b => b.y < .1 && b.h < 2.9 && Math.max(b.hx, b.hz) > .1).slice(0, MAXB); fl.forEach((b, i) => u.uBx.value[i].set(b.x, b.z, Math.max(.02, b.hx - .04), Math.max(.02, b.hz - .04))); u.uBn.value = fl.length; if (this.trace) { v(u.uNa, this.trace.a); v(u.uNb, this.trace.b); u.uNk.value.set(.8, this.wash || .1, 0); } if (this.neo) { v(u.uNa, this.P.a); v(u.uNb, this.P.b); const bg = clamp((Math.min(this.w, this.D) - 6) / 6, 0, 1); u.uNk.value.set(this.shelled ? this.lux ? .5 : 1.3 : 0, this.lux ? .07 : this.shelled ? .24 + bg * .16 : .5, this.lowL || 0); } const O = this.open; u.uOp.value.set(O.L ? 1 : 0, O.R ? 1 : 0, this.solidF ? 0 : 1, O.B ? 1 : 0);
    windows(u, this); u.uAirM.value.makeRotationY(R.yaw || 0).setPosition(R.x || 0, R.fy || 0, R.z || 0).invert();
    const g = new THREE.Group(), a = new THREE.Mesh(pack(this.build()), m); g.add(a); if (this.glass.v) { const q = new THREE.Mesh(pack(this.glass.build()), glassMat()); q.renderOrder = 4; q.layers.set(1); g.add(q); } if (this.art) g.add(new THREE.Mesh(pack(this.art.build()), this.artMat())); g.userData.mat = m;
    const air = R.air || (R.sky ? [] : R.street && R.key !== 'xtent' ? /^xm(?!at$)|^xcart$/.test(R.key) ? [0, 0, 2.3] : [] : 0); // a tent has a roof and walls of its own
    if (air) { const [l = 0, r = 0, o = 0] = air; u.uAir.value.set(l, r, o, 1); if (this.neo) u.uAirG.value = 2.5; g.position.set(R.x, R.fy, R.z); g.rotation.y = R.yaw; g.updateMatrix(); u.uAirM.value.copy(g.matrix).invert(); if (!R.street || !CARE) { const s = g.fall = new THREE.Mesh(a.geometry, fallMat(u, R.street ? 3 : 0)); s.frustumCulled = false; s.renderOrder = 3; s.layers.set(1); s.visible = false; g.add(s); } } else if (this.panes.length && !R.dome) { const s = g.fall = new THREE.Mesh(a.geometry, fallIn(u)); s.frustumCulled = false; s.renderOrder = 3; s.layers.set(1); s.visible = false; s.win = 1; g.add(s); } return g;
  }
}
export { SKIN, HAIR, TOPS, LEGS };

// ---- how each kind of room looks from across the road: one small picture per design, rendered at start-up
const SL = [], COLS = 10, ROWS = 9; const VAR = { door: 5, shutter: 5 };
/** what a house front is built of at street level, by city. 5: stone, 6: brick, 8: concrete, 11: glazed tiles, 12: plaster (mason in render.js). One kind of room always has the same, so that it looks right from far off too */
const SKINS = { taipei: [['#b9a88a', 11], ['#8f9a8c', 11], ['#a06a50', 6], ['#b8b0a0', 8], ['#a88a68', 11], ['#c2b49c', 12], ['#7f8c90', 11]], seoul: [['#96563e', 6], ['#a8a29a', 5], ['#a3664a', 6], ['#b5b0a8', 8], ['#c4b8a2', 12], ['#7d5a4c', 6], ['#9aa09c', 5]], shanghai: [['#8b8c8a', 6], ['#c9b48e', 12], ['#98573f', 6], ['#a99f8e', 5], ['#7f8583', 6], ['#b3a184', 5], ['#c0aa98', 12]] }[CITY];
const skin = R => { let n = R.key === 'door' ? R.v % 5 : 3; if (R.key !== 'door') for (const c of slotKey(R)) n = (n * 31 + c.charCodeAt(0)) % 9973; return SKINS[n % SKINS.length]; };
export const slotKey = R => R.key + (VAR[R.key] ? R.v % VAR[R.key] : '');
export const slotUV = R => { const k = slotKey(R); let i = SL.findIndex(s => s.k === k); if (i < 0) { i = SL.length; SL.push({ k, key: R.key, v: R.v || 0, out: 0 }); if (i >= COLS * ROWS) console.warn('too many front pictures'); } if (R.outer) SL[i].out = 2; const x = i % COLS, y = i / COLS | 0, e = .004; return [(x + e) / COLS, (y + e * 2) / ROWS, (x + 1 - e) / COLS, (y + 1 - e * 2) / ROWS]; };
export const slots = SL, slotGrid = [COLS, ROWS];

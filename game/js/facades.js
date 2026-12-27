// Neon on every storey of every building. It is drawn by the façade shader, not built: each wall carries a scheme, two colours
// and a seed, and the shader works out the tubes from how far along and how high up the wall a point is. So a whole tower of
// neon costs no triangles, and a tube that gets thinner than a pixel dims instead of sparkling.
import { THREE, col, rng } from './core.js';
import { F, SHOPS } from './paint.js';

const HUE = ['#14dcff', '#ff1f9e', '#8440ff', '#86ff2e', '#ffa414', '#ff5a14', '#ff1e34', '#2360ff', '#1effa8', '#ff66cc', '#ffcf2a', '#38ffe6', '#cfe6ff', '#ffdca8'];
const H = Object.fromEntries('cy mg vi li am or rd bl mn pk go aq ic wm'.split(' ').map((k, i) => [k, i]));
/** the ways a wall can be lit */
export const S = { slab: 1, frames: 2, fins: 3, comb: 4, chevron: 5, rails: 6, circuit: 7, arches: 8, diamonds: 9, bulbs: 10, ribs: 11, blind: 12, patch: 13, brackets: 14, waves: 15, eave: 16, tower: 17, roof: 18 };
// two colours to a building, the first one doing most of the work
const PAL = {
  old: ['am rd', 'rd go', 'mn am', 'pk aq', 'or mn', 'go rd', 'aq pk', 'wm rd'],
  ximen: ['mg cy', 'cy mg', 'vi li', 'pk go', 'li mg', 'bl pk', 'or vi', 'go mg', 'aq mg'],
  mid: ['cy mg', 'mn bl', 'vi cy', 'aq pk', 'bl am', 'pk vi', 'am cy', 'cy or'],
  res: ['am pk', 'aq vi', 'mn am', 'pk aq', 'cy am', 'vi pk', 'wm mn'],
  xinyi: ['cy vi', 'bl aq', 'vi pk', 'ic cy', 'aq bl', 'mg vi', 'ic bl'],
  far: ['cy mg', 'mg vi', 'vi cy', 'am pk', 'aq bl', 'bl mg', 'mn cy', 'or am', 'pk vi'],
};
const KIT = {
  old: ['patch', 'patch', 'rails', 'circuit', 'frames', 'diamonds', 'slab', 'brackets'],
  ximen: ['bulbs', 'chevron', 'frames', 'diamonds', 'fins', 'waves', 'circuit', 'slab', 'bulbs'],
  mid: ['slab', 'fins', 'comb', 'circuit', 'brackets', 'chevron', 'frames', 'rails', 'ribs'],
  res: ['rails', 'waves', 'slab', 'brackets', 'patch', 'circuit', 'frames', 'comb'],
  xinyi: ['ribs', 'comb', 'fins', 'ribs', 'slab', 'chevron', 'circuit'],
  far: ['ribs', 'slab', 'comb', 'fins', 'circuit', 'ribs'],
};
const SIGNS = { old: 2, ximen: 4, mid: 3, res: 2, xinyi: 1, far: 0 }, last = [];
// where the glass is in one bay of each kind of wall, as painted in paint.js: left, right, bottom, top
const PANE = Array(16).fill([.07, .937, .297, .742]); for (const [k, v] of [['beige', [.164, .82, .297, .766]], ['white', [.164, .82, .297, .766]], ['pink', [.117, .867, .273, .836]], ['ribbon', [0, 1, .32, .719]], ['brick', [.281, .727, .18, .648]], ['fins', [.14, .86, .18, .883]], ['glass', [0, 1, .04, .81]], ['dark', [0, 1, .04, .72]], ['tin', [.1, .9, .1, .9]], ['dihua', [.246, .832, .156, .754]], ['tower', [0, 1, .04, .79]], ['grid', [.094, .906, .14, .86]], ['brown', [.094, .914, .297, .8125]], ['side', [.328, .68, .367, .695]]]) PANE[F[k]] = v;
/** the wall between one row of windows and the next: its middle, in storeys above a floor line, and half its height */
export const strip = kind => { const [, , a, b] = PANE[kind]; return [(b - 1 + a) / 2, (a - b + 1) / 2]; };
/** schemes that are carried on a raised band, and how far it stands out */
export const PROUD = { [S.slab]: .1, [S.chevron]: .1, [S.rails]: .2, [S.diamonds]: .08, [S.bulbs]: .14, [S.waves]: .1 };
/** choose how a building is lit: never the way, or the colour, of the two before it */
export function scheme(d, seed, kind) {
  const r = rng(seed ^ 0x5bd1e995), P = PAL[d], K = KIT[d]; let p, k, n = 0;
  do { p = r.pick(P); k = r.pick(K); if (kind === F.brick) k = r() < .6 ? 'arches' : k; } while (++n < 9 && last.some(l => l[0] === p.slice(0, 2) || l[1] === k));
  last.unshift([p.slice(0, 2), k]); last.length = Math.min(last.length, 2);
  const [a, b] = p.split(' '); return { sc: S[k], a: H[a], b: H[b], seed: r() * .98, gain: .85 + r() * .25, signs: SIGNS[d], hex: HUE[H[a]] };
}
/** what one wall of that building carries, given what it faces */
export function onWall(N, face, d) {
  if (face === 'street') return N;
  if (face === 'alley') return { ...N, sc: d === 'old' || d === 'res' ? S.patch : N.sc, signs: Math.min(1, N.signs), gain: N.gain * .8 };
  return { ...N, sc: S.blind, signs: 0, gain: N.gain * .72 };
}
/** tell the wall just added to gb (four corners: left foot, right foot, right head, left head) where it is and how it is lit */
export function tag(gb, N, kind, s0, s1, y0, y1, L, Ht, fh, t0 = s0, t1 = s1) {
  const g = [N.sc + 32 * kind, N.a + 16 * N.b + 256 * (N.signs || 0), Math.round((N.gain ?? 1) * 10) + N.seed, fh];
  (gb.neon ||= []).push([gb.v - 4, [s0, y0, L, Ht, s1, y0, L, Ht, t1, y1, L, Ht, t0, y1, L, Ht], [...g, ...g, ...g, ...g]]);
}
/** build the walls of a chunk, neon and all */
export function buildWalls(gb) {
  const n = gb.v, l = gb.neon || [], a = new Float32Array(n * 4), b = new Float32Array(n * 4); for (const [v, p, q] of l) { a.set(p, v * 4); b.set(q, v * 4); }
  const g = gb.build(); g.setAttribute('aF', new THREE.BufferAttribute(a, 4)); g.setAttribute('aG', new THREE.BufferAttribute(b, 4)); return g;
}

const NS = 40; // how many different signs hang between the windows
const GLSL = /* glsl */`
varying vec4 vF; flat varying vec4 vG; uniform vec3 uHue[${HUE.length}]; uniform vec2 uSg[${NS}]; uniform sampler2D uSign;
const vec4 PANE[16]=vec4[16](${PANE.map(v => `vec4(${v.map(q => q.toFixed(4))})`)});
vec3 nE,nH; float nM; // light, light on the wall, and how much of the wall a tube or a sign covers
float cv(float d,float w,float f){return clamp((min(d+f*.5,w)-max(d-f*.5,-w))/f,0.,1.);}
float bx(float x,float a,float b,float f){return clamp((min(x+f*.5,b)-max(x-f*.5,a))/f,0.,1.);}
// one glass tube: d metres from its middle, f metres to a pixel. it never gets thinner than a pixel, only dimmer. nH is what it throws on the wall
// the same as bx, and beside it how much light still gets there from the end of a tube that stops: that part has no edge. bp: a row of them, P apart
vec2 bb(float x,float a,float b,float f){float d=max(max(a-x,x-b),0.);return vec2(bx(x,a,b,f),1./(1.+d*d*5.));}
vec2 bp(float x,float a,float b,float P,float f){float d=x<a?min(a-x,x+P-b):x>b?min(x-b,a+P-x):0.;return vec2(bx(x,a,b,f),1./(1.+d*d*5.));}
vec2 mx(float a,vec2 b,float t){return mix(vec2(a),b,t);}
// g: how bright it is here, and how bright what it throws on the wall
void tb(float d,float f,vec3 c,vec2 g){f=max(f,.002);float w=max(.03,f*.6),k=pow(.03/w,.55),x=d/(.13+f*.8),q=1.+x*x;float o=cv(d,w,f);nM=max(nM,o*k*min(g.x,1.)*.85);nE+=(c*o+(c*.4+.6)*cv(d,w*.42,f)*.55)*k*g.x;nH+=c*g.y*(k/(q*q)+.17/(1.+d*d*.55));}
void tb(float d,float f,vec3 c,float g){tb(d,f,c,vec2(g));}
vec3 neon(vec3 wall){
  nM=0.;  vec2 dx=dFdx(vF.xy),dy=dFdy(vF.xy),fw=abs(dx)+abs(dy);
  float sc=mod(vG.x,32.); if(sc<.5)return vec3(0.);
  float kd=floor(vG.x/32.),L=vF.z,H=vF.w,fh=vG.w,s=vF.x,y=vF.y,fs=max(fw.x,.002),fy=max(fw.y,.002),sd=fract(vG.z)*91.,T=uTime;
  vec3 A=uHue[int(mod(vG.y,16.))],B=uHue[int(mod(floor(vG.y/16.),16.))]; float sg=floor(vG.y/256.);
  float nb=max(1.,floor(L/3.1+.5)),wb=L/nb,n=floor(H/fh+.5); vec4 W=PANE[int(kd)];
  // the strip of wall between one row of windows and the next is where most of it goes. k counts strips, dv is metres above the middle of one
  float bc=(W.w-1.+W.z)*.5,hb=(W.z-W.w+1.)*.5*fh,q=y/fh-bc,k=floor(q+.5),dv=(q-k)*fh;
  float bi=floor(s/wb),u=s-bi*wb,st=floor(y/fh),v=y-st*fh;
  float r1=h21(vec2(k+3.,sd)),r2=h21(vec2(k*1.7+9.,sd+4.)),r3=h21(vec2(bi+st*17.+2.,sd+8.));
  float mg=1.-smoothstep(.12,.42,fs/wb),g=.55+.45*step(.45,r2); vec2 em=bb(s,.18,L-.18,fs); // some storeys shine, some only glow
  vec3 C=r1<.2?B:A,D=r1<.2?A:B; nE=vec3(0.);nH=vec3(0.);nM=0.; vec3 lit=vec3(0.); float hole=1.;
  if(sc>11.5&&sc<12.5){ // a blind side wall: a rung at every storey, and on some one big drawing
    float e=fract(sd)<.5?s:L-s,m=mod(k+floor(sd),4.),len=L*(m<.5?.62:m<1.5?.3:m<2.5?.44:.18);
    tb(dv,fy,C,(.7+.3*step(.5,r2))*bb(e,.35,.35+len,fs)); tb(dv,fy,B,.45*step(.35,r2)*bb(L-e,.35,.35+L*.16,fs)); tb(e-.35,fs,A,.55*bb(y,.4,H-.2,fy));
    float z=fract(sd*7.),R=min(L*.2,H*.16); vec2 p=vec2(e-L*.72,y-H*.76);
    if(R>1.2){ if(z<.3){float l=length(p);vec2 o=abs(p)/max(l,.01);float f=o.x*fs+o.y*fy;for(int i=0;i<3;i++)tb(l-R*(1.-float(i)*.28),f,i==1?B:A,.8);}
      else if(z<.55){float a=abs(p.x)/R,f=(fs+fy)*.71;for(int i=0;i<3;i++)tb((p.y+abs(p.x)-float(i)*.8)*.71,f,i==1?B:A,.8*bb(abs(p.x),0.,R,fs));}
      else if(z<.75){float w=R*.8,t=abs(mod(p.y/w,2.)-1.)*2.-1.;for(int i=0;i<2;i++)tb((p.x-t*w*.5-float(i)*.5)*.71,(fs+fy)*.71,i==1?B:A,.75*bb(p.y,-H*.4,H*.18,fy));}}
    }
  else if(sc>17.5){ float ex=min(s,L-s),ey=min(y,H-y); tb(ex-.35,fs,A,.85*bb(ey,.35,99.,fy)); tb(ey-.35,fy,A,.85*bb(ex,.35,99.,fs)); if(fract(sd)<.4&&min(L,H)>8.){tb(ex-1.1,fs,B,.4*bb(ey,1.1,99.,fy));tb(ey-1.1,fy,B,.4*bb(ex,1.1,99.,fs));} }
  else if(sc>16.5){ // the tower: every floor lit, each a little longer than the one below, and a spine up the middle
    float m=mod(k,4.),c=abs(s-L*.5); tb(dv,fy,m<.5?B:A,(m<.5?.6:.75)*bb(c,2.2,m<.5?L*.5:L*(.2+.075*m),fs)); tb(min(s,L-s)-.3,fs,A,.9); tb(c-1.4,fs,A,.55*bb(v,.2,fh-.2,fy)); vec2 a=vec2(c,dv);tb((a.y+a.x*.6)*.857,fy*.857+fs*.51,A,.8*bb(c,0.,1.2,fs)); }
  else if(sc>15.5){ tb(v-fh+.22,fy,A,.8*em); }
  else if(k>n-.5&&n>1.5){ float a=y-H; tb(a-.14,fy,A,em); tb(a-.52,fy,B,.6*em); } // along the parapet
  else {
    // a tenant's sign, two windows wide, in the wall between storeys
    float gw=wb*2.,of=floor(r1*2.)*wb,gi=floor((s+of)/gw),gx=s+of-gi*gw,sw=min(gw*.86,hb*1.8*6.375),sh=sw/6.375;
    if(sg>.5&&k>.5&&(k-bc)<n&&gi*gw-of>-.1&&(gi+1.)*gw-of<L+.1){ float h=h21(vec2(gi+k*13.,sd+21.)); if(h<sg*.075){ vec2 p=vec2(gx-gw*.5,dv),e=abs(p)-vec2(sw,sh)*.5;
      float in1=bx(p.x,-sw*.5,sw*.5,fs)*bx(p.y,-sh*.5,sh*.5,fy); vec2 o=uSg[int(h21(vec2(gi+5.,k+sd))*${NS}.)],z=vec2(.0996,.03125),t=clamp(p/vec2(sw,sh)+.5,.01,.99);
      vec2 gd=z/vec2(sw,sh); vec3 tx=textureGrad(uSign,o+t*z,dx*gd,dy*gd).rgb; float th=.1+fract(h*911.)*1.6,on=1.-.8*smoothstep(th-.03,th+.03,uLate); nM=in1; lit=pow(max(tx,0.),vec3(1.12))*.85*in1*on;
      hole=1.-bx(p.x,-sw*.5-.28,sw*.5+.28,fs); tb(max(e.x,e.y)-.09,e.x>e.y?fs:fy,A,.85); } }
    vec3 kE=nE,kH=nH; float kM=nM; if(k<.5&&sg>.5)hole=0.; // the shop sign is there
    nE=vec3(0.);nH=vec3(0.);nM=0.;
    if(sc<1.5){ float gl=wb*(2.+floor(r2*3.)),x=mod(s+floor(r1*4.)*wb,gl); vec2 b=mx(.95,bp(x,.16,gl-.16,gl,fs),mg)*em; tb(dv,fy,C,g*b); if(r1>.55)tb(dv-.17,fy,D,.55*b); }
    else if(sc<2.5||sc>13.5&&sc<14.5){ // window outlines, whole or only their corners
      vec2 c=vec2(max(W.x,.05)+min(W.y,.95),W.z+W.w)*.5*vec2(wb,fh),h=vec2(min(W.y,.95)-max(W.x,.05),W.w-W.z)*.5*vec2(wb,fh)+.07,p=abs(vec2(u,v)-c),e=p-h; bool sx=e.x>e.y; float d=max(e.x,e.y),f=sx?fs:fy;
      if(sc<3.){ float o=mix(.6,step(r3,.6),mg); tb(d,f,h21(vec2(st,sd))<.25?B:A,(sx?mg:1.)*o*.9); tb(v-c.y+h.y,fy,B,(1.-o)*.55*bb(p.x,0.,h.x*.7,fs)); }
      else { vec2 o=sx?bb(p.y,h.y-.42,h.y+.1,fy)*mg:mx(.35,bb(p.x,h.x-.5,h.x+.1,fs),mg); tb(d,f,r3<.25?B:A,o); if(r2>.5)tb(dv,fy,D,.6*mx(.3,bb(abs(u-c.x),0.,.45,fs),mg)); } }
    else if(sc<3.5){ // upright tubes between the bays, like the bars of an equaliser
      float i=floor(s/wb+.5),z=s-i*wb; vec2 o=step(h21(vec2(i,floor((st+floor(sd))*.5)+sd)),.62)*bb(v,.12,fh-.12,fy); if(i<.5)z-=.16;if(i>nb-.5)z+=.16; tb(z,fs,mod(i,3.)<.5?B:A,o*mg); tb(dv,fy,C,(.3+.4*step(.7,r2))*em); }
    else if(sc<4.5){ float e=min(s,L-s),m=abs(mod(k,6.)-3.),l=min(L*.46,wb*(.4+m*.55)); tb(e-.17,fs,A,mix(.3,1.,mg)); tb(dv,fy,m<.5?B:A,bb(e,.17,l,fs)*(m<.5?1.:.8)); tb(dv,fy,B,.55*bb(abs(s-L*.5),0.,.35+.25*m,fs)*step(l+.9,L*.5)); }
    else if(sc<5.5){ // chevrons that brighten one after another along the wall
      float dr=r1<.5?1.:-1.,P=.6,a=min(hb*.62,.3),x=mod(s+abs(dv)*dr,P)-P*.5,gl=wb*3.,z=mod(s+floor(r2*3.)*wb,gl),nr=1.-smoothstep(.15,.5,fs/P); vec2 part=mx(.66,bp(z,.2,wb*2.-.2,gl,fs),mg);
      float run=.3+.7*pow(.5+.5*sin(6.283*(s/gl+T*.12*dr)),2.); tb(x*.71,(fs+fy)*.71,C,part*nr*run*bb(abs(dv),0.,a,fy)*em); nE+=C*(1.-nr)*part.x*.16*run*bx(abs(dv),0.,a,fy); tb(dv,fy,D,(1.-part)*.7*em); tb(dv+a+.12,fy,C,.4*em); }
    else if(sc<6.5){ float a=min(hb*.55,.3); vec2 o=mx(.93,bp(u,.14,wb-.14,wb,fs),mg); tb(dv-a,fy,C,o*g*1.1); tb(dv,fy,D,o*.4); tb(dv+a,fy,D,o*.4); float z=abs(u-wb*.5)-wb*.5+.14; tb(z,fs,C,.5*mg*bb(dv,-a,a,fy)); }
    else if(sc<7.5){ // one line that climbs the whole front, turning at every storey
      float a0=(mod(k,2.)<.5?.06+.3*r1:.94-.3*r1)*L,n1=h21(vec2(k+4.,sd)),a1=(mod(k+1.,2.)<.5?.06+.3*n1:.94-.3*n1)*L,jog=min(.3,L*.1); a0=clamp(floor(a0/wb+.5)*wb,jog,L-jog); a1=clamp(floor(a1/wb+.5)*wb,jog,L-jog); // risers keep between the windows
      tb(dv,fy,A,bb(s,min(a0,a1),max(a0,a1),fs)); float up=dv>0.?a1:a0; tb(s-up,fs,A,mix(.4,1.,mg)); vec2 p=vec2(s-a1,dv);float l=length(p);vec2 o=abs(p)/max(l,.01); tb(l-.2,o.x*fs+o.y*fy,B,mg*.9);
      if(r2>.4)tb(dv-.2,fy,B,.6*bb(s,mix(a0,a1,.25),mix(a0,a1,.25)+(a1>a0?1.6:0.),fs)+.6*bb(s,mix(a0,a1,.25)-(a1>a0?0.:1.6),mix(a0,a1,.25),fs)); }
    else if(sc<8.5){ vec2 p=vec2(u/wb-.504,v/fh-.625)*vec2(wb,fh); float R=.235*wb+.05; if(p.y>0.){float l=length(p);vec2 o=abs(p)/max(l,.01);tb(l-R,o.x*fs+o.y*fy,C,mix(.4,1.,mg));} else tb(abs(p.x)-R,fs,C,mg*bb(p.y,-1.5,0.,fy)); tb(dv+.1,fy,D,.55*mx(.8,bb(u,.3,wb-.3,fs),mg)); }
    else if(sc<9.5){ float P=wb/3.,a=min(hb*.55,.28),z=abs(fract(s/P)*2.-1.)*2.-1.,m=4.*a/P,c=1./sqrt(1.+m*m),f=(fs*m+fy)*c,nr=1.-smoothstep(.2,.6,fs/P),gl=wb*4.; vec2 o=mx(.6,bp(mod(s+floor(r2*4.)*wb,gl),0.,wb*(r1<.4?4.:2.),gl,fs),mg)*em; tb((dv-z*a)*c,f,C,o*nr*.95); tb((dv+z*a)*c,f,D,o*nr*.7); nE+=(C+D)*.1*o.x*(1.-nr)*bx(abs(dv),0.,a,fy); tb(dv,fy,C,(1.-o)*.8*em); }
    else if(sc<10.5){ // marquee bulbs, a slow wave of light running along them
      float P=wb/7.,i=floor(s/P),x=mod(s,P)-P*.5,nr=1.-smoothstep(.2,.6,fs/P),w=.35+.65*pow(.5+.5*cos(6.283*(i/14.+k*.25-T*.16)),2.),l=length(vec2(x,dv)),f=max(fs,fy); nE+=mix(C,vec3(1.,.95,.85),.35)*1.5*w*em.x*mix(.28*cv(dv,max(.06,fy*.6),fy),cv(l,.065+f*.2,f),nr); nH+=C*.5*w*em.y/(1.+dv*dv*40.); tb(dv-.2,fy,D,.6*em); tb(dv+.2,fy,D,.6*em); tb(min(s,L-s)-.16,fs,A,.7*mg); }
    else if(sc<11.5){ // glass towers: a fine line at every floor, colour sliding up the building, a slow swell of light through it
      vec3 c=mix(A,B,smoothstep(.15,.9,y/max(H,1.))); float w=.5+.5*sin(6.283*(s/L*.5+k*.075-T*.05)+sd); tb(dv,fy,c,(.24+.8*w*w)*em); if(mod(k+floor(sd),5.)<.5)tb(dv-.2,fy,B,.8*em); }
    else if(sc<13.5){ // old lanes: whatever tube the tenant could get, wired up window by window
      float x0=W.x*wb,x1=W.y*wb,y0=W.z*fh,y1=W.w*fh,e=.12,z=fract(r3*13.); vec3 c=r3<.62?A:r3<.86?B:uHue[int(fract(r3*47.)*12.)]; vec2 mi=mx(.8,bb(u,x0,x1,fs),mg);
      if(z<.32)tb(v-y0+e,fy,c,mi); else if(z<.56){tb(v-y1-e,fy,c,mi);} else if(z<.72){tb(u-x0+e,fs,c,mg*bb(v,y0,y1,fy));tb(v-y0+e,fy,c,.8*mx(.4,bb(u,x0,x0+.9,fs),mg));} else if(z<.86){vec2 p=vec2(u-(x0+x1)*.5,v-y1),a=abs(p);tb((p.y-.42+a.x*.4)*.93,fy+fs*.37,c,mg*bb(a.x,0.,(x1-x0)*.5,fs));} else tb(dv,fy,c,.6*mi);
      tb(dv,fy,D,.45*bb(s,L*(r1<.5?0.:.55)+.2,L*(r1<.5?.45:1.)-.2,fs)); }
    else { float P=2.2,a=min(hb*.5,.24),w=6.283/P,ph=T*.35+k*1.3,nr=1.-smoothstep(.2,.6,fs/P); for(int i=0;i<2;i++){float t=s*w+ph*(i==0?1.:-.7)+float(i)*2.4,m=a*w*cos(t),c=1./sqrt(1.+m*m);tb((dv-a*sin(t)*nr)*c,(fy+abs(m)*fs*nr)*c,i==0?C:D,(i==0?1.:.55)*g*em);} }
    if(sc>1.5&&sc<3.5||sc>7.5&&sc<8.5||sc>12.5&&sc<14.5)hole=max(hole,step(v,W.w*fh+.2)*step(W.z*fh-.2,v)); nE=nE*hole+kE; nH=nH*hole+kH; nM=max(kM,nM*hole);
  }
  float gn=floor(vG.z)*.1*mix(.38,1.,uNight)*mix(1.,.5+.4*step(.4,fract(sd)),uLate);
  return (nE*2.1+nH*(wall*.8+.025))*gn+lit*mix(.35,1.,uNight);
}
`;
/** teach the façade material to draw neon. shop is the sheet the signs are painted on */
export function lightFacades(mat, shop) {
  const fas = Object.values(SHOPS).filter(s => s.light && s.key !== 'hospital' && s.key !== 'lobby').flatMap(s => s.fascia), sg = Array.from({ length: NS }, (_, i) => { const u = fas[i % fas.length]; return new THREE.Vector2(u[0], u[1]); });
  Object.assign(mat.uniforms, { uHue: { value: HUE.map(h => new THREE.Vector3(...col(h))) }, uSg: { value: sg }, uSign: { value: shop.tex } });
  const put = (src, at, now) => { if (!src.includes(at)) console.error('façade shader has changed: neon left out at', at); return src.replace(at, () => now); }, out = 'gl_FragColor=vec4(fogged(c+e,vW),1.);', pos = 'gl_Position=projectionMatrix*viewMatrix*w;';
  mat.vertexShader = put(put(mat.vertexShader, 'void main(){', 'attribute vec4 aF,aG; varying vec4 vF; flat varying vec4 vG;\nvoid main(){'), pos, pos + 'vF=aF;vG=aG;');
  mat.fragmentShader = put(put(mat.fragmentShader, 'void main(){', GLSL + 'void main(){'), out, '{vec3 q=neon(a);c*=1.-nM;e=e*(1.-nM)+q;}' + out);
}

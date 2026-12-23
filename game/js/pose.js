// Joints for people: shoulders, elbows, hips, knees, back and head. The shader does the bending; acts.js decides the angles.
// iP: arm 3 (shoulder, elbow, out to the side), how far the back leans. iQ: arm 4 the same, nod. iR: hip and knee of leg 1, hip and knee of leg 2. iS: how far down, twist, turn of the head, how much of all this applies to the arms.
// Forward is minus for shoulders, elbows and hips, and plus for knees, back and nod. Only floats in here: tools/quests/pose.mjs runs the same lines as JavaScript.
export const HEAD = 'attribute vec4 iP; attribute vec4 iQ; attribute vec4 iR; attribute vec4 iS;';
/** before a limb swings: a is the swing of this part, kn its knee. Walking bends the knees and elbows by itself */
export const PRE = `
    float gg=0.,c1=0.,s1=0.,r1=0.,r2=0.,m1=0.;
    if(part>.5&&part<2.5){
      if(md<.5)kn+=wk*.8*max(0.,part<1.5?-cos(ph):cos(ph));
      a+=part<1.5?iR.x:iR.z; kn+=part<1.5?iR.y:iR.w;
    }
    if(part>2.5){
      gg=part<3.5?-1.:1.;
      float el=part<3.5?iP.y:iQ.y; float ou=part<3.5?iP.z:iQ.z;
      a=mix(a,part<3.5?iP.x:iQ.x,iS.w); el*=iS.w; ou*=iS.w; if(md<.5)el-=(.12+wk*.5)*(1.-iS.w);
      if(PY<1.098){ c1=cos(el);s1=sin(el);r1=PY-1.098;r2=PZ;PY=1.098+r1*c1-r2*s1;PZ=r1*s1+r2*c1;m1=NY;NY=m1*c1-NZ*s1;NZ=m1*s1+NZ*c1; }
      ou=max(0.,ou); c1=cos(ou*gg);s1=sin(ou*gg);r1=PX-gg*.178;r2=PY-1.36;PX=gg*.178+r1*c1-r2*s1;PY=1.36+r1*s1+r2*c1;m1=NX;NX=m1*c1-NY*s1;NY=m1*s1+NY*c1;
    }
`;
/** after it: head, back, and down */
export const POST = `
    if(part>2.5){ // a minus on 'out' brings the arm across the chest
      gg=part<3.5?-1.:1.; r1=max(0.,-(part<3.5?iP.z:iQ.z))*1.6*iS.w*gg; c1=cos(r1);s1=sin(r1);r1=PX-gg*.178;r2=PZ;PX=gg*.178+r1*c1-r2*s1;PZ=r2*c1+r1*s1;m1=NX;NX=m1*c1-NZ*s1;NZ=NZ*c1+m1*s1;
    }
    if(part<.5||part>2.5){
      if(part<.5&&PY>1.45){
        c1=cos(iQ.w);s1=sin(iQ.w);r1=PY-1.46;r2=PZ;PY=1.46+r1*c1-r2*s1;PZ=r2*c1+r1*s1;m1=NY;NY=m1*c1-NZ*s1;NZ=NZ*c1+m1*s1;
        c1=cos(iS.z);s1=sin(iS.z);r1=PX;r2=PZ;PX=r1*c1+r2*s1;PZ=r2*c1-r1*s1;m1=NX;NX=m1*c1+NZ*s1;NZ=NZ*c1-m1*s1;
      }
      gg=part>2.5?1.:smoothstep(.84,1.1,PY);
      c1=cos(iS.y*gg);s1=sin(iS.y*gg);r1=PX;r2=PZ;PX=r1*c1+r2*s1;PZ=r2*c1-r1*s1;m1=NX;NX=m1*c1+NZ*s1;NZ=NZ*c1-m1*s1;
      c1=cos(iP.w*gg);s1=sin(iP.w*gg);r1=PY-.9;r2=PZ;PY=.9+r1*c1-r2*s1;PZ=r2*c1+r1*s1;m1=NY;NY=m1*c1-NZ*s1;NZ=NZ*c1+m1*s1;
    }
    PY-=iS.x;
`;
/** the same lines with vectors named the way the shader has them */
export const glsl = s => s.replace(/\bP([XYZ])\b/g, (_, a) => 'p.' + a.toLowerCase()).replace(/\bN([XYZ])\b/g, (_, a) => 'n.' + a.toLowerCase());

/** where a hand is, in the person's own space. V is the sixteen numbers in the order iP iQ iR iS, side 0 the right hand, 1 the left */
export function hand(V, side = 0) {
  const i = side * 4, g = side ? 1 : -1, S = V[i] * V[15], E = V[i + 1] * V[15] - .12 * (1 - V[15]), O = Math.max(0, V[i + 2]) * V[15] * g, I = Math.max(0, -V[i + 2]) * 1.6 * V[15] * g; let x = g * .235, y = .81, z = .07, t; const rot = (a, b, c, s) => [a * c - b * s, a * s + b * c];
  [y, z] = rot(y - 1.098, z, Math.cos(E), Math.sin(E)); y += 1.098; [x, t] = rot(x - g * .178, y - 1.36, Math.cos(O), Math.sin(O)); x += g * .178; y = t; [y, z] = rot(y, z, Math.cos(S), Math.sin(S)); y += 1.36; [x, z] = rot(x - g * .178, z, Math.cos(I), Math.sin(I)); x += g * .178;
  const tw = V[13], b = V[3], c = Math.cos(tw), s = Math.sin(tw); t = x * c + z * s; z = z * c - x * s; x = t; const cb = Math.cos(b), sb = Math.sin(b), r = y - .9; y = .9 + r * cb - z * sb; z = z * cb + r * sb; return [x, y - V[12], z];
}
/** how far the hips come down for these legs, so that the lower foot stays on the ground */
export const dropOf = (h1, k1, h2, k2) => .86 - Math.max(.38 * Math.cos(h1) + .48 * Math.cos(h1 + k1), .38 * Math.cos(h2) + .48 * Math.cos(h2 + k2));

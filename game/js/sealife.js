// What lives out there: a pod of dolphins that comes in beside the bow and rides along, and a humpback that comes up, breathes, jumps once and goes down with its tail in the air.
// On a dark night the sea is full of plankton, and everything that moves through it glows. Bodies bend along the line they swim, in the shader; the timing and the spray are here.
import { THREE, col, clamp, lerp, damp, smooth, TAU } from './core.js';
import { U } from './render.js';
import { act } from './acts.js';
import { at, beam, PENT } from './shipplan.js';
import { CARE } from './lean.js';
import * as T from './penttext.js';

const { sin, cos, random, atan2, max, min, abs, sqrt, hypot: hyp, PI } = Math, HALF = PI / 2, rnd = (a, b) => a + random() * (b - a), pick = l => l[random() * l.length | 0];
const NS = CARE ? 190 : 420, ND = CARE ? 6 : 10, G = 9.8, NOSE = 6.6;

// ================= bodies =================
/** rings of points joined into skins: each station is [center, half axis, half axis]; f gives the color at (angle, station) */
function skins(parts) {
  const P = [], C = [], I = [];
  for (const { S, n, f } of parts) {
    const o = P.length / 3; S.forEach(([p, u, v], i) => { for (let j = 0; j < n; j++) { const a = j / n * TAU, c = cos(a), s = sin(a); P.push(p[0] + u[0] * c + v[0] * s, p[1] + u[1] * c + v[1] * s, p[2] + u[2] * c + v[2] * s); C.push(...f(a, i / (S.length - 1)), 0); } });
    const q = (S.length >> 1) * n + o, V = i => new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), a = V(q), b = V(q + 1), c = V(q + n), m = S[S.length >> 1][0], out = b.clone().sub(a).cross(c.sub(a)).dot(a.clone().sub(new THREE.Vector3(...m))) > 0;
    for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n; j++) { const A = o + i * n + j, B = o + i * n + (j + 1) % n, D = A + n, E = B + n; out ? I.push(A, B, D, B, E, D) : I.push(A, D, B, B, D, E); }
  }
  const g = new THREE.BufferGeometry(), k = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('aX', new THREE.Float32BufferAttribute(new Float32Array(k * 2), 2)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(k * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const mix = (a, b, k) => a.map((q, i) => lerp(q, b[i], k)), rgb = c => { const q = col(c); return Array.isArray(q) ? q.slice(0, 3) : [q.r, q.g, q.b]; };
/** the trunk: [z, half width, half height, how high] */
const trunk = l => l.map(([z, w, h, y]) => [[0, y, z], [w, 0, 0], [0, h, 0]]);
/** a fin from its root to its tip: [center, half chord (vector), half thickness (vector)] */
const fin = (l, th) => l.map(([p, c, t]) => [p, c, th(t)]);
function dolphin() {
  const top = rgb('#2f3b48'), side = rgb('#66758a'), low = rgb('#d3d8da'), dark = () => top, up = t => [t, 0, 0], lie = t => [0, t, 0];
  const body = { n: 14, S: trunk([[-1.36, .012, .012, -.07], [-1.34, .04, .03, -.07], [-1.14, .055, .042, -.055], [-1.09, .1, .1, -.01], [-1.0, .15, .155, .01], [-.8, .205, .215, .01], [-.5, .24, .255, 0], [-.1, .245, .265, 0], [.25, .205, .23, 0], [.6, .135, .16, .01], [.95, .065, .1, .02], [1.18, .034, .055, .02], [1.3, .012, .02, .02]]), f: a => { const s = sin(a); return s > .25 ? top : s > -.35 ? mix(side, top, clamp((s + .35) / .6, 0, 1)) : mix(low, side, clamp((s + .75) / .4, 0, 1)); } };
  return skins([body, { n: 6, f: dark, S: fin([[[0, .2, -.02], [0, 0, .24], .03], [[0, .36, .1], [0, 0, .14], .02], [[0, .47, .2], [0, 0, .06], .012], [[0, .51, .25], [0, 0, .012], .004]], up) },
    ...[-1, 1].flatMap(s => [{ n: 6, f: dark, S: fin([[[s * .19, -.12, -.6], [0, 0, .12], .026], [[s * .34, -.24, -.5], [0, 0, .085], .018], [[s * .46, -.33, -.36], [0, 0, .02], .006]], lie) }, { n: 6, f: dark, S: fin([[[0, .02, 1.2], [0, 0, .12], .026], [[s * .18, .02, 1.26], [0, 0, .09], .018], [[s * .33, .02, 1.36], [0, 0, .045], .01], [[s * .4, .02, 1.43], [0, 0, .008], .004]], lie) }])]);
}
function whale() {
  const top = rgb('#1d242c'), side = rgb('#2b343d'), low = rgb('#a9b2b6'), pale = rgb('#c9d0d2'), lie = t => [0, t, 0];
  const body = { n: 26, S: trunk([[-6.6, .1, .06, .1], [-6.5, .42, .24, .08], [-6.0, .8, .52, .02], [-5.0, 1.12, .92, -.06], [-3.8, 1.36, 1.26, -.1], [-2.2, 1.5, 1.46, -.1], [-.4, 1.46, 1.44, -.06], [1.4, 1.18, 1.2, 0], [3.0, .76, .84, .06], [4.4, .4, .52, .1], [5.4, .2, .32, .12], [6.0, .1, .16, .12]]), f: (a, i) => { const s = sin(a), j = Math.round(a / TAU * 26); return s < -.3 && i < .62 ? (j % 2 ? mix(side, low, .85) : mix(side, low, .35)) : s < -.3 ? side : s > .4 ? top : side; } }; // pleats under the throat
  return skins([body, { n: 8, f: () => top, S: fin([[[0, 1.02, 1.5], [0, 0, .75], .16], [[0, 1.32, 1.72], [0, 0, .4], .09], [[0, 1.52, 1.96], [0, 0, .08], .02]], t => [t, 0, 0]) },
    ...[-1, 1].flatMap(s => [{ n: 8, f: (a, i) => i > .1 && sin(a) < .3 ? pale : side, S: fin([[[s * 1.2, -.5, -3.5], [0, 0, .5], .16], [[s * 2.0, -1.0, -3.1], [0, 0, .52], .13], [[s * 3.1, -1.5, -2.5], [0, 0, .42], .1], [[s * 4.0, -1.8, -1.9], [0, 0, .26], .06], [[s * 4.5, -1.9, -1.5], [0, 0, .05], .02]], lie) },
      { n: 8, f: (a, i) => sin(a) < 0 && i > .2 ? pale : top, S: fin([[[0, .12, 5.9], [0, 0, .5], .13], [[s * .8, .14, 6.05], [0, 0, .52], .1], [[s * 1.6, .18, 6.35], [0, 0, .36], .07], [[s * 2.2, .24, 6.75], [0, 0, .12], .03], [[s * 2.36, .26, 6.95], [0, 0, .02], .01]], lie) }]),
    ...[-1, 1].map(s => ({ n: 8, f: () => rgb('#0a0c10'), S: [-.1, 0, .1].map(d => [[s * (1.1 - abs(d)), -.1, -4.9 + d], [0, .001 + (.1 - abs(d)) * .9, 0], [0, 0, .001 + (.1 - abs(d)) * .3]]) }))]);
}

// ================= shaders =================
const FIND = 'vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal;';
/** a leap: every slice of the body goes through the same point of the arc, one after the other */
const LEAP = `vec3 q=position*aJ.y; float s0=2.*aJ.x*aI.z,cl=cos(aJ.z),sl=sin(aJ.z); q.z*=inversesqrt(1.+s0*s0); q.xy=mat2(cl,sl,-sl,cl)*q.xy; vec3 m=normal; m.xy=mat2(cl,sl,-sl,cl)*m.xy;
 float xi=aI.z-q.z,y=aI.w-aJ.x*xi*xi; vec2 t=y>-3.?normalize(vec2(1.,-2.*aJ.x*xi)):vec2(1.,0.); y=max(y,-3.); vec4 w=vec4(aI.x+q.x,y+q.y*t.x,aI.y+q.z+t.y*q.y,1.); vW=w.xyz; vN=vec3(m.x,m.y*t.x-m.z*t.y,m.y*t.y+m.z*t.x);`;
/** rolling: up a slope, over a circle, down a slope. uQ is how far the nose is past the top */
const ROLL = `vec3 q=position,m=normal; if(uK.x>.5){ float l=uQ-(q.z+${NOSE.toFixed(1)}),a=clamp(l/uK.y,-uK.z,uK.w),e=l-a*uK.y,c=cos(a),s=sin(a); q=vec3(q.x,uTop-uK.y+uK.y*c-e*s+q.y*c,-(uK.y*s+e*c+q.y*s)); m=vec3(m.x,m.y*c+m.z*s,-m.y*s+m.z*c); }
 vec4 w=modelMatrix*vec4(q,1.); vW=w.xyz; vN=mat3(modelMatrix)*m;`;
const SPV = `uniform float uT,uV,uL,uN; attribute vec4 aO,aV,aK; varying vec2 vQ; varying vec4 vA; varying vec3 vS;
void main(){ float t=uT-aO.w,k=clamp(t/aK.y,0.,1.),e=(1.-exp(-.9*t))/.9; vec3 p=aO.xyz+aV.xyz*e; if(aK.x<.5)p.y-=4.2*t*t; p.z+=uV*t; float s=aV.w*(aK.x<.5?.45+k*1.25:aK.x<1.5?.3+1.7*sqrt(k):.3+1.1*sqrt(k)); vQ=position.xy; vS=vec3(aK.w,aK.x,k);
 float a=aK.x<.5?pow(1.-k,1.3)*.85:aK.x>2.5?.5*(1.-k)*(1.-k)*smoothstep(0.,.1,k):aK.x<1.5?.42*(1.-k)*smoothstep(0.,.08,k):.75*(1.-k)*smoothstep(0.,.06,k); if(t<0.||t>aK.y||(aK.x<.5&&p.y<-.4)){ s=0.; a=0.; }
 float g=aK.z*uN; vA=vec4(mix(vec3(.86,.93,1.)*uL,mix(vec3(.05,.42,.95),vec3(.1,.8,1.),a)*1.25,g),a*mix(1.,.8,g)); vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 p=aK.x>2.5?vec3(p.x+position.x*(.34+.7*k)*aV.w,.1+.05*fract(aK.w*7.),p.z+position.y*aV.w*3.4):aK.x>1.5?vec3(p.x+position.x*s,.09+.05*fract(aK.w*7.),p.z+position.y*s*1.25):p+(r*position.x+u*position.y)*s; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const SPF = `uniform sampler2D uNoise; varying vec2 vQ; varying vec4 vA; varying vec3 vS; void main(){ float d=length(vQ); vec2 o=vS.x*vec2(3.1,5.7); float n=texture2D(uNoise,vQ*.22+o).r,m=texture2D(uNoise,vQ*(vS.y<.5?vec2(.52,.3):vec2(.55,.8))+o.yx).g,a=vA.a;
 if(vS.y>2.5||vS.y>.5&&vS.y<1.5)a*=smoothstep(1.,.1,d+(n-.5)*.9); // breath and light are soft
 else if(vS.y<.5)a*=smoothstep(.27,.8,m*.75+n*.35-d*.34)*smoothstep(1.,.6,d); // water in the air breaks into drops
 else a*=smoothstep(.3+.3*vS.z,.5+.36*vS.z,m*.7+n*.45-d*d*.3)*smoothstep(1.,.75,d); // foam tears open as it spreads
 if(a<.004)discard; gl_FragColor=vec4(vA.rgb*a,a); }`;

export class SeaLife {
  /** c: ship voyage scene cam foot S ui snd walk */
  constructor(c) { Object.assign(this, c); this.T = 0; this.i = 0; this.clock = 0; this.n = 0; }
  /** is there something to see right now? */
  get see() { return !!(this.pod || this.wh) && !this.done; }
  get open() { return this.ship.sail1.open || !this.ship.here; }
  make() {
    const h = this.ship.hull.mat, own = (code, head, more = {}) => { const v = h.vertexShader.replace(FIND, code); if (v === h.vertexShader) throw Error('sealife: the hull shader has changed'); return new THREE.ShaderMaterial({ uniforms: { ...h.uniforms, ...more }, vertexShader: head + v, fragmentShader: h.fragmentShader, side: THREE.DoubleSide }); };
    const add = (m, n) => { m.name = n; m.frustumCulled = false; m.userData.sea = 1; m.layers.set(1); this.scene.add(m); return m; };
    const b = dolphin(), g = new THREE.InstancedBufferGeometry(); g.index = b.index; for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); for (const k of ['aI', 'aJ']) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(ND * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = ND; this.D = add(new THREE.Mesh(g, own(LEAP, 'attribute vec4 aI,aJ;')), 'dolphins');
    this.wu = { uQ: { value: 0 }, uK: { value: new THREE.Vector4(1, 14, .5, .5) }, uTop: { value: 1 } }; this.W = add(new THREE.Mesh(whale(), own(ROLL, 'uniform float uQ,uTop; uniform vec4 uK;', this.wu)), 'whale'); this.D.visible = this.W.visible = false;
    if (!this.P) this.spray();
  }
  /** everything that flies: drops, mist, foam. One mesh for all of it */
  spray() {
    const add = (m, n) => { m.name = n; m.frustumCulled = false; m.userData.sea = 1; m.layers.set(1); this.scene.add(m); return m; };
    const u = this.u = { uT: { value: 0 }, uV: { value: 0 }, uL: { value: 1 }, uN: { value: 0 }, uNoise: U.uNoise }, s = new THREE.InstancedBufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); s.setIndex([0, 1, 2, 0, 2, 3]); for (const k of ['aO', 'aV', 'aK']) s.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(NS * 4), 4).setUsage(THREE.DynamicDrawUsage)); s.attributes.aO.array.fill(-999); s.instanceCount = NS;
    this.P = add(new THREE.Mesh(s, new THREE.ShaderMaterial({ uniforms: u, vertexShader: SPV, fragmentShader: SPF, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })), 'spray'); this.P.renderOrder = 3;
  }
  drop() { for (const m of [this.D, this.W, this.P]) if (m) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } this.D = this.W = this.P = null; this.pod = this.wh = null; this.done = 0; }
  // ================= spray =================
  /** k: 0 drops, 1 breath, 2 foam lying on the water, 3 the glowing line behind a dolphin */
  put(k, x, y, z, vx, vy, vz, size, life, glow = 0) { const i = this.i = (this.i + 1) % NS, A = this.P.geometry.attributes; A.aO.array.set([x, y, z, this.T], i * 4); A.aV.array.set([vx, vy, vz, size], i * 4); A.aK.array.set([k, life, glow, random()], i * 4); this.wet = 1; }
  splash(x, z, n, r, up, size, foam) { if (CARE) n = Math.ceil(n * .6); for (let i = 0; i < n; i++) { const a = random() * TAU, q = sqrt(random()) * r; this.put(0, x + cos(a) * q * .3, .1, z + sin(a) * q * .3, cos(a) * q, up * rnd(.45, 1), sin(a) * q, size * rnd(.6, 1.2), rnd(.7, 1.1) * (.5 + up * .11), .8); } if (foam) this.put(2, x, 0, z, 0, 0, 0, foam, 2.2 + foam * .35, 1); }
  noise(x, z, len, v, f, type = 'lowpass') { const s = this.snd, d = hyp(x - this.cam.position.x, this.cam.position.y, z - this.cam.position.z); if (s.ok && this.open) s.noise(s.c.currentTime + d / 340, len, v * clamp(1.5 - d / 190, 0, 1), type, f, .6, s.sfx); }
  // ================= the pod =================
  dolphins() { if (!this.D) this.make(); this.done = 0; this.pod = { t: 0, X: 120, s: 126, l: Array.from({ length: ND }, (_, i) => ({ dx: rnd(-9, 9), ds: rnd(-17, 17), w: rnd(.2, 4), a: 0, sc: rnd(.98, 1.28), lean: 0, tr: random() })) }; this.tell(U.uNight.value > .6 ? 'glow' : 'pod'); }
  stepPod(dt) {
    const p = this.pod, t = p.t += dt, END = 46, off = smooth(END - 9, END, t); p.X = lerp(lerp(118, 47, smooth(0, 9, t)), 128, off) + 5 * sin(t * .23); p.s = lerp(130, 206, smooth(0, 13, t)) + 11 * sin(t * .17) - off * 50; if (t > END) { this.pod = null; this.D.visible = false; return; }
    const A = this.D.geometry.attributes, I = A.aI.array, J = A.aJ.array, V = 8.6, now = this.T, glow = this.u.uN.value;
    p.l.forEach((d, i) => {
      if (d.a) { d.k += dt; if (!d.out) { d.out = 1; this.splash(d.x, d.z - 1, 4, 1.4, 2.6, .5, 1.1); } if (!d.in && d.k > d.a - .12) { d.in = 1; this.splash(d.x, d.z - 1.4, 9, 2.4, 4.2, .75, 2.1); this.noise(d.x, d.z, .5, .05, 1500, 'bandpass'); } if (d.k > d.a + .4) { d.a = 0; d.w = rnd(.8, 3.4); } }
      else if ((d.w -= dt) < 0 && t > 2 && t < END - 1.5) { d.vy = random() < .2 ? rnd(7.2, 8.6) : rnd(4.4, 6.2); d.a = 2 * d.vy / G; d.k = -.25; d.out = d.in = 0; d.lean = rnd(-.35, .35) * (d.vy > 7 ? 3 : 1); const n = p.l[(i + 1) % ND]; if (!n.a && random() < .5) n.w = rnd(.1, .35); } // where one goes, the next one follows
      const X = p.X + d.dx + 1.6 * sin(t * .5 + i * 2), S = p.s + d.ds + 3 * sin(t * .37 + i) - (d.a ? d.k * 2.4 : 0); const [x, z] = at(X, S); d.x = d.x === undefined ? x : damp(d.x, x, 3, dt); d.z = d.z === undefined ? z : damp(d.z, z, 3, dt);
      if (glow > .3 && (d.tr -= dt) < 0) { d.tr = CARE ? .32 : .2; this.put(3, d.x, 0, d.z + .6, 0, 0, 0, rnd(.8, 1.15), 2.1, 1); }
      const h = d.a ? d.vy * d.vy / (2 * G) : -3; I.set([d.x, d.z, d.a ? V * (d.k - d.a / 2) : 0, h - .15], i * 4); J.set([d.a ? G / (2 * V * V) : 0, d.sc, d.lean * smooth(0, d.a || 1, d.k), 0], i * 4);
    }); void now; A.aI.needsUpdate = A.aJ.needsUpdate = true; this.D.visible = this.open;
  }
  // ================= the whale =================
  humpback() { if (!this.D) this.make(); this.done = 0; this.wh = { s: PENT.mid + 395, X: 98, n: 0, m: 0, L: [[575, 'roll'], [470, 'roll'], [372, 'roll'], [268, 'breach'], [152, 'dive']] }; this.tell('whale'); }
  stepWhale(dt) {
    const w = this.wh, v = max(5, this.voyage.v - 2), u = this.wu, K = u.uK.value; w.s -= v * dt; const [x, z] = at(w.X, w.s); w.x = x; w.z = z;
    if (!w.m && w.L[0] && w.s < w.L[0][0]) { w.m = w.L.shift()[1]; w.t = 0; w.b = 0; w.r = 0; K.set(w.m === 'breach' ? 0 : 1, w.m === 'dive' ? 7 : 15, w.m === 'dive' ? .42 : .48, w.m === 'dive' ? 1.42 : .5); u.uTop.value = w.m === 'dive' ? 1.3 : .75; this.W.rotation.set(0, 0, 0); }
    const m = this.W; if (!w.m) { m.visible = false; if (!w.L.length || w.s < 20) { this.wh = null; } return; } m.visible = this.open; const t = w.t += dt, wet = (d, n, r, up, sz, f) => { if ((w.b -= dt) < 0) { w.b = d; this.splash(x + rnd(-.8, .8), z + rnd(-2, 2), n, r, up, sz, f); } };
    if (w.m === 'breach') {
      const HIT = 2.45, a = clamp(t / 1.7, 0, 1), y = t < 1.7 ? 2.3 - 11.5 * (1 - a) ** 2 : t < HIT ? 2.3 - 4.9 * (t - 1.7) ** 2 : lerp(-.45, -6, smooth(HIT, HIT + 3, t)), k = smooth(.7, HIT, t); m.position.set(x, y, z); m.rotation.set(lerp(1.13, .1, k * k), .5, lerp(0, 2.1, smooth(.5, HIT + .3, t)), 'YXZ');
      if (t > .3 && t < 1.7) wet(.05, 3, 4, 7.5, 1.5, 0); if (t > .35 && !w.r) { w.r = 1; this.put(2, x, 0, z, 0, 0, 0, 5, 5, 1); this.noise(x, z, 1.4, .2, 700); }
      if (t > HIT && w.r === 1) { w.r = 2; for (let i = 0; i < 4; i++) this.splash(x + rnd(-1, 1), z - 5 + i * 3, 16, 9, 10, 3.1, 7.5); this.noise(x, z, 2.2, .5, 240); this.noise(x, z, 2.8, .16, 1100); this.big(); } if (t > HIT + 3) { w.m = 0; w.b = 0; } return;
    }
    const dive = w.m === 'dive', Q = u.uQ.value = -7 + t * (dive ? 3.0 : 3.5); if (dive) u.uTop.value = 1.3 + 2.3 * smooth(6, 13.5, Q); m.position.set(x, 0, z); const head = Q > -3 && Q < 9; if (!w.r && Q > .2) { w.r = 1; w.puff = .7; this.noise(x, z, 1.5, .34, 620); } // the breath
    if (w.puff > 0) { w.puff -= dt; if ((w.pf = (w.pf || 0) - dt) < 0) { w.pf = CARE ? .06 : .035; const j = -clamp(Q - 2.2, -1, 3); this.put(1, x + rnd(-.15, .15), 1.0, z + j + rnd(-.15, .15), rnd(-.7, .7), rnd(4.4, 7), rnd(-.7, .7), 1.5, rnd(1.7, 2.7), .25); } }
    if (head) wet(.3, 2, 1.5, 1.6, .8, 2.6); else if (Q < 20) wet(.45, 1, 1.4, 1.3, .7, 2.2); if (Q > (dive ? 27 : 21)) { if (dive) { this.splash(x, z, 8, 2, 3, 1, 4); this.done = 1; } w.m = 0; }
  }
  /** it comes down flat, and everybody on the ship says something at once */
  big() { const s = this.ship, d = hyp(this.wh.x - this.foot.x, this.wh.z - this.foot.z); if (!this.open || d > 260) return; this.walk.fx('calm'); this.walk.did('whale'); s.pent1.jump?.(); this.snd.cheer?.(); }
  // ================= who tells you =================
  tell(k) { const R = this.ship.here; if (!R) return; if (!(R.pent && this.ship.pent1.spots(k))) this.ui.toast('Captain Shen, on the speakers', pick(T.SEA.speaker[k]), 7600); }
  /** the telescope: what's worth pointing it at. from: where the eye is */
  aim(x, y, z) { const w = this.wh, p = this.pod; let q = null; if (w && w.s < 640 && w.s > 60) q = { k: 'whale', x: w.x, z: w.z, y: .8 }; else if (p) { const d = p.l.find(d => d.a) || p.l[0]; q = { k: 'pod', x: d.x, z: d.z, y: .3 }; } if (!q || q.x === undefined || q.x - x < 8) return null; const d = hyp(q.x - x, q.z - z); return { k: q.k, d, yaw: atan2(q.x - x, q.z - z), pitch: atan2(q.y - y, d) }; }
  /** it follows them for you, until you turn it yourself */
  follow(s, dt) { if (s.py !== undefined && (abs(s.yaw - s.py) > 1e-4 || abs(s.pitch - s.pp) > 1e-4)) s.mine = 2.5; s.mine = (s.mine || 0) - dt; if (s.mine < 0) { const e = this.cam.position, q = this.aim(e.x, e.y, e.z); if (q) { s.yaw = damp(s.yaw, q.yaw, 2.6, dt); s.pitch = damp(s.pitch, q.pitch, 2.6, dt); } } s.py = s.yaw; s.pp = s.pitch; }
  /** where the bow opens the water: drops thrown out to both sides, and mist */
  stem(dt) {
    const v = this.voyage.v, c = this.cam.position, [x, z] = at(0, 249); if (!(v > 4) || !this.open || hyp(c.x - x, c.y, c.z - z) > 170) { this.sq = 0; return; } if (!this.P) this.spray(); const g = v / 15; this.sq = (this.sq || 0) + dt * (CARE ? 14 : 40) * g;
    while (this.sq > 1) { this.sq--; const q = random() < .5 ? -1 : 1, a = rnd(0, 7); const w = beam(249 - a, 1.3) + .15; this.put(0, x + q * w, .7, z + a, q * rnd(1.4, 5), rnd(2.6, 6.2) * g, rnd(-1.5, .5), rnd(.3, .85), rnd(.7, 1.2)); if (random() < .3) this.put(1, x + q * (w + .5), .8, z + a, q * rnd(.6, 2.2), rnd(.7, 1.8), 0, rnd(1.1, 2.3), rnd(.9, 1.7)); if (random() < .1) this.put(2, x + q * rnd(3, 6), 0, z + rnd(8, 14), q * 1.4, 0, 0, rnd(1.4, 2.8), 3.2); }
  }
  // ================= every frame =================
  step(dt) {
    const V = this.voyage; if (V.at !== 'sea') { if (this.D || this.P && !(V.v > 3)) this.drop(); this.clock = 0; this.n = 0; } else this.clock += dt; const WHEN = [34, 100], w = WHEN[this.n] ?? WHEN[1] + (this.n - 1) * 130; if (V.at === 'sea' && this.clock > w && V.left > 40) { if (!this.pod && !this.wh) this.n++ % 2 ? this.humpback() : this.dolphins(); }
    this.stem(dt); if (!this.P) return; this.T += dt; const u = this.u, n = U.uNight.value; u.uT.value = this.T; u.uV.value = V.v; u.uN.value = smooth(.5, .9, n); u.uL.value = lerp(.9, .3, n); this.P.visible = this.open; if (this.pod) this.stepPod(dt); if (this.wh) this.stepWhale(dt); if (this.wet) { this.wet = 0; for (const k of ['aO', 'aV', 'aK']) this.P.geometry.attributes[k].needsUpdate = true; }
  }
}

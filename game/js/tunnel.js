// The light tunnel under the river in Shanghai: the bore with everything that plays on its walls, and the glass capsule that takes you through it.
// You sit down on one side, it really goes the whole two hundred and eighty meters, and you get up on the other.
import { THREE, GB, col, clamp, lerp, damp, UVW, TAU } from './core.js';
import { U, material } from './render.js';
import { person } from './models.js';
import { posture } from './patrons.js';
import { put } from './outkit.js';
import { TUBE } from './pudongplan.js';

const PI = Math.PI, { sin, cos, abs, min, max } = Math, ON = [2, 0], C = c => typeof c === 'string' ? col(c) : c, Y = TUBE.y, ZR = TUBE.z, CY = Y + 1.3, X0 = TUBE.west.deck.x + 16, X1 = TUBE.east.deck.x, L = X1 - X0, FLOOR = Y + .02;
const HUE = ['#ff3aa0', '#ff7a3a', '#ffd23a', '#5aff8a', '#35d8ff', '#6a7aff', '#c05aff'];
const bx = (g, x0, y0, z0, x1, y1, z1, c, em = 0, f = 'FBLRTU') => g.box({ x: x0, z: z0, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, x1 - x0, y0, y1, 0, z1 - z0, UVW, C(c), em, f, em ? ON : [0, 0], UVW, em);

/** the show: seven rooms of light, one after another. p.x: how far along, p.y: how far round */
const FRAG = `uniform float uTime,on;varying vec2 p;varying vec3 w;
float H(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}
float ln(float d,float w,float f){return mix(clamp((w-abs(d))/max(f,1e-4)+.5,0.,1.),0.,smoothstep(.5,1.6,f/w*.2));}
void main(){
  float x=p.x,a=p.y,T=uTime,L=${L.toFixed(1)},s=x/L*7.,k=floor(s),f=fract(s),fx=fwidth(x),D=length(w-cameraPosition),far=exp(-D*.016);
  float e=smoothstep(0.,.06,f)*(1.-smoothstep(.94,1.,f)); vec3 c=vec3(0.);
  // hoops everywhere, brighter as they come close
  float h=abs(fract(x/3.)-.5)*3.; c+=hue(x*.012-T*.05)*(1.-smoothstep(.05,.05+fx*1.2,h))*1.1*(1.-smoothstep(1.,2.6,fx));
  if(k<.5){ float q=fract(x/9.-T*.55); c+=hue(floor(x/9.-T*.55)*.143)*smoothstep(.0,.05,q)*(1.-smoothstep(.12,.5,q))*1.5; }
  else if(k<1.5){ float v=sin(a*6.2832*3.+x*.22-T*2.)+sin(a*6.2832*2.-x*.13+T*1.3); c+=mix(vec3(.0,.12,.5),vec3(.1,1.,.9),smoothstep(-.4,1.7,v))*(.18+.8*smoothstep(.9,1.8,v)); }
  else if(k<2.5){ vec2 q=vec2(x*1.4-T*9.,a*46.),i=floor(q),r=fract(q)-.5; float z=H(i*vec2(1.,3.7)),o=step(.965,z); vec2 fw=fwidth(q); c+=vec3(.75,.85,1.)*o*(1.-smoothstep(.1,.5,length(r*vec2(.35,1.))))*2.4*(1.-smoothstep(.8,2.,max(fw.x*.35,fw.y))); c+=vec3(.05,.02,.16); }
  else if(k<3.5){ float q=x*.5+a*6.*6.2832/6.2832-T*3.,g=fract(q/2.),fq=fwidth(q/2.); c+=mix(vec3(1.,.08,.4),vec3(1.,.75,.1),fract(a*2.+x*.02))*(smoothstep(0.,fq*1.5+.02,g)-smoothstep(.45,.45+fq*1.5+.02,g))*(1.-smoothstep(.3,.8,fq))*.62; }
  else if(k<4.5){ float n=floor(a*24.),u=fract(a*24.),b=.18+.82*abs(sin(T*2.4+n*.9)*sin(T*1.7+n*2.3)); float y=fract(x/6.); c+=hue(n/24.+T*.05)*step(y,b)*smoothstep(.08,.16,u)*(1.-smoothstep(.84,.92,u))*.95*(1.-smoothstep(1.5,3.5,fx)); }
  else if(k<5.5){ vec2 q=vec2(x*.7,a*20.),i=floor(q),r=fract(q)-.5; float z=H(i),t=fract(T*.35+z),fw=max(fwidth(q.x),fwidth(q.y)); c+=hue(z*.35+.82)*(1.-smoothstep(.02,.06+fw,abs(length(r)-t*.48)))*(1.-t)*2.2*(1.-smoothstep(.5,1.1,fw)); c+=vec3(.12,.0,.14); }
  else { float q=T*7.-x*.25,g=pow(.5+.5*sin(q),8.); c+=mix(vec3(1.,.1,.45),vec3(1.,.8,.5),g)*(.1+1.1*g); }
  gl_FragColor=vec4((c*mix(.35,1.,e)*on)*far*.8+vec3(.006,.007,.014),1.);}`;

export class Tunnel {
  constructor(c) {
    Object.assign(this, c); this.at = 'west'; this.o = 0; this.u = 0; this.go = 0; this.g = new THREE.Group(); this.g.name = 'light tunnel'; this.g.visible = false; this.scene.add(this.g); this.told = 0;
  }
  /** made the first time you come down here */
  build() {
    const n = 40, m = 90, P = [], Q = [], I = []; for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const a = j / n * TAU, x = X0 + L * i / m; P.push(x, CY + sin(a) * TUBE.r, ZR + cos(a) * TUBE.r); Q.push(x - X0, j / n); } for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const v = i * (n + 1) + j; I.push(v, v + 1, v + n + 1, v + 1, v + n + 2, v + n + 1); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('aP', new THREE.Float32BufferAttribute(Q, 2)); G.setIndex(I); this.mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: U.uTime, on: { value: .5 } }, vertexShader: 'attribute vec2 aP;varying vec2 p;varying vec3 w;void main(){p=aP;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: FRAG }); const t = new THREE.Mesh(G, this.mat); t.name = 'the bore'; t.frustumCulled = false; this.g.add(t);
    const g = new GB(); for (const s of [-1, 1]) g.limb([X0 - 15.8, Y - .62, ZR + s * .6], [X1 + 15.8, Y - .62, ZR + s * .6], .05, .05, C('#8a94a4'), 0, [0, 0], 6);
    // where it stops: a trough with a lit wall behind, and a hoop where the bore begins
    for (const [a, s] of [[X0 - 16, 1], [X1, -1]]) { const b = a + 16, z0 = 34.12, z1 = 38.1, y0 = Y - .74, y1 = Y + 3.95; bx(g, a, y0 - .1, z0, b, y0, z1, '#15171f', 0, 'T'); bx(g, a, y1, z0, b, y1 + .1, z1, '#0c0e14', 0, 'U'); bx(g, a, y0, z1, b, y1, z1 + .1, '#1c1f2a', 0, 'B'); const e = s > 0 ? a : b, f = s > 0 ? b : a; bx(g, e - (s > 0 ? .1 : 0), y0, z0, e + (s > 0 ? 0 : .1), y1, z1, '#1c1f2a', 0, s > 0 ? 'R' : 'L'); bx(g, a, Y - .74, 33.9, b, Y - .02, 34.13, '#262a36', 0, 'F');
      for (let i = 0; i < 26; i++) { const x = a + .3 + i * .6, h = 1.1 + 1.6 * abs(sin(i * .42)); bx(g, x, Y - .1, z1 - .06, x + .34, Y - .1 + h, z1 - .02, HUE[i % 7], .8, 'BTULR'); bx(g, x, Y - .06 + h, z1 - .07, x + .34, Y - .02 + h, z1 - .02, '#fff', 2.2, 'BTULR'); }
      for (const y of [Y + 3.3, Y + 3.6]) bx(g, a + .1, y, z1 - .1, b - .1, y + .05, z1 - .02, y > Y + 3.4 ? '#35d8ff' : '#ff3aa0', 2.6, 'BTU');
      { const k = 40, q = [[z0, y0], [z1, y1]]; for (let i = 0; i < k; i++) { const A = i / k * TAU, B = (i + 1) / k * TAU, R = r => (t => [f, CY + sin(t) * r, ZR + cos(t) * r]), S = t => { const dz = cos(t), dy = sin(t), u = min(dz > 0 ? (z1 - ZR) / dz : dz < 0 ? (z0 - ZR) / dz : 99, dy > 0 ? (y1 - CY) / dy : dy < 0 ? (y0 - CY) / dy : 99); return [f, CY + dy * max(u, TUBE.r), ZR + dz * max(u, TUBE.r)]; }; const p = [R(TUBE.r)(A), R(TUBE.r)(B), S(B), S(A)]; s > 0 ? g.quad(p[0], p[1], p[2], p[3], UVW, C('#1c1f2a')) : g.quad(p[3], p[2], p[1], p[0], UVW, C('#1c1f2a')); } for (const [r, c, d] of [[TUBE.r + .02, '#ff3aa0', .06], [TUBE.r + .2, '#35d8ff', .04]]) { let p = null; for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, v = [f - s * .05, CY + sin(t) * r, ZR + cos(t) * r]; if (p && v[1] > y0 && p[1] > y0 && v[2] > z0 && p[2] > z0) g.limb(p, v, d, d, C(c), 3, ON, 6); p = v; } } } }
    const st = new THREE.Mesh(g.build(), this.solid = material({ COLONLY: 1 })); st.name = 'under the river'; st.frustumCulled = false; this.g.add(st); this.capsule(); this.made = 1;
  }
  /** an egg of glass with a white belt, a bench along the far side, and two people on it who've done this before */
  capsule() {
    const g = new GB(), q = new GB(), c = this.c = new THREE.Group(), HL = 2.7, HW = 1.24, W = '#e8ecf6', dk = '#262a36', hw = z => HL * (1 - .16 * (z / HW) ** 2);
    const ring = (y, k = 1, n = 36) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, cx = Math.sign(cos(a)) * abs(cos(a)) ** .55, cz = Math.sign(sin(a)) * abs(sin(a)) ** .55; return [cx * HL * k, y, cz * HW * k]; }), door = p => p[2] < -HW * .5 && abs(p[0]) < .66;
    const skin = (y0, y1, k0, k1, co, em, G = g, all) => { const A = ring(y0, k0), B = ring(y1, k1), n = A.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (!all && door(A[i]) && door(A[j])) continue; if (G === q) q.quad(A[i], A[j], B[j], B[i], undefined, [1, 1, 1]); else { g.quad(A[j], A[i], B[i], B[j], UVW, C(co), em, em ? ON : [0, 0]); g.quad(A[i].map((v, t) => t === 1 ? v : v * .97), A[j].map((v, t) => t === 1 ? v : v * .97), B[j].map((v, t) => t === 1 ? v : v * .97), B[i].map((v, t) => t === 1 ? v : v * .97), UVW, C(co === W ? '#c8cedc' : co), em * .5, em ? ON : [0, 0]); } } };
    skin(-.34, 0, .8, .98, dk, 0, g, 1); skin(0, .5, .98, 1, W, 0); skin(.5, .56, 1.005, 1.005, '#ff3aa0', 2.4); skin(.56, .62, 1.005, 1.005, '#35d8ff', 2.4); skin(.62, 2.02, 1, .93, W, 0, q); skin(2.02, 2.12, .93, .9, W, 0, g, 1); skin(2.12, 2.42, .9, .6, W, 0, g, 1);
    const flat = (y, k, up, co, em = 0) => { const A = ring(y, k); for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length, m = [0, y, 0]; up ? g.quad(m, A[j], A[i], m, UVW, C(co), em, em ? ON : [0, 0]) : g.quad(m, A[i], A[j], m, UVW, C(co), em, em ? ON : [0, 0]); } }; flat(0, .97, 1, '#3a4050'); flat(2.42, .6, 1, W); flat(2.1, .89, 0, '#dfe5f2'); bx(g, -1.9, 2.05, -.05, 1.9, 2.085, .05, '#f4f8ff', 3, 'FBLRU');
    bx(g, -1.9, .0, .42, 1.9, .4, .98, '#8f98ac', 0); bx(g, -1.94, .4, .38, 1.94, .47, 1.0, '#ff5ab0', 0); bx(g, -1.92, .36, .37, 1.92, .39, .385, '#35d8ff', 2.6); for (const s of [-1, 1]) { g.limb([s * .7, 0, -1.12], [s * .7, 2.06, -1.04], .024, .024, C('#c9d2e0'), 0, [2, 0], 7); bx(g, s * .69 - .03, .02, -1.24, s * .69 + .03, 2.04, -1.14, W); bx(g, s * .655 - .008, .04, -1.25, s * .655 + .008, 2.0, -1.235, s < 0 ? '#ff3aa0' : '#35d8ff', 2.6); } bx(g, -.66, 2.0, -1.24, .66, 2.08, -1.1, W); bx(g, -.62, -.05, -1.62, .62, .0, -1.1, '#8f98ac', 0);
    for (const s of [-1, 1]) { g.cube(s * 1.7, -.42, 0, .5, .2, 1.3, C(dk)); bx(g, s * 2.52 - .02, .2, -.4, s * 2.52 + .02, .32, .4, s < 0 ? '#ff3a3a' : '#fff6e0', 3); }
    const body = new THREE.Mesh(g.build(), this.solid), gl = new THREE.Mesh(q.build(), new THREE.MeshBasicMaterial({ color: '#8fd8ff', transparent: true, opacity: .075, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false })); gl.renderOrder = 5; const leaf = s => { const d = new GB(); bx(d, s < 0 ? -.63 : 0, .02, -1.2, s < 0 ? 0 : .63, .52, -1.16, W); bx(d, s < 0 ? -.63 : 0, 1.94, -1.2, s < 0 ? 0 : .63, 2.0, -1.16, W); for (const x of s < 0 ? [-.63, -.05] : [0, .58]) bx(d, x, .5, -1.2, x + .05, 1.95, -1.16, W); const m = new THREE.Mesh(d.build(), this.solid); m.s = s; return m; }; this.doors = [leaf(-1), leaf(1)]; c.add(body, gl, ...this.doors);
    // the way it's drawn: standing on the rails, its floor level with the platform
    c.position.set(TUBE.west.stop, FLOOR, ZR); this.g.add(c); this.who = [[-1.35, { hair: '#8d8784', shirt: '#5a4a6a', pants: '#23262c', f: 1, long: 0 }], [-.72, { hair: '#17141a', shirt: '#ffd23a', pants: '#2f4a8a', h: .74 }]].map(([x, l]) => { const m = person({ ...l, detail: 1 }); m.position.set(x, 0, .62); m.rotation.y = PI; m.jv = Float32Array.from(posture('sit', .47, l.h || 1, .3)); put(m, m.jv); c.add(m); return m; });
  }
  near() { const R = this.foot().room; return R?.key === 'cndeckw' ? 'west' : R?.key === 'cndecke' ? 'east' : null; }
  foot() { return this.walk.foot; }
  text() { return this.go ? null : 'Get in the capsule'; }
  /** walk in, sit down */
  board() {
    const f = this.foot(), W = this.walk, a = this.near(); if (!a || this.go || W.busy) return; if (this.at !== a) this.at = a; const from = TUBE[a].stop, d = a === 'west' ? 1 : -1, to = from + d * abs(TUBE.east.stop - TUBE.west.stop), other = this.rooms[a === 'west' ? 'cndecke' : 'cndeckw']; this.go = 1; this.p = { t: 0, from, to, d, v: 0, x: from, st: 'in', other }; this.snd.slide?.(); W.did('light tunnel');
    W.sit({ yaw: d > 0 ? PI / 2 - .35 : -PI / 2 + .35, pitch: -.03, fov: 74, glide: 1.9, len: 1e9, tip: 'Drag or use the arrows to look around', off: () => this.p.st === 'out', wait: () => this.ui.pop('Not under the river'), pos: v => v.set(this.p.x + .35, FLOOR + 1.22, ZR + .44), tick: s => this.ride(s), end: () => this.off() });
  }
  /** one trip: the doors, away gently, fast in the middle, and gently in */
  ride(s) {
    const p = this.p, dt = min(.05, s.t - (p.was ?? s.t)); p.was = s.t; const f = this.foot(), D = abs(p.to - p.from);
    if (p.st === 'in') { if (s.t > 2.1) { p.st = 'shut'; p.t = 0; this.snd.slide?.(); this.ui.pop(this.told++ ? 'Mind the doors' : 'Next stop, the other side of the river'); } return; }
    if (p.st === 'shut') { p.t += dt; if (p.t > 1) { p.st = 'run'; p.t = 0; this.hum(1); } return; }
    if (p.st === 'run') { p.t += dt; const T = 41, k = clamp(p.t / T, 0, 1), r = .13, e = k < r ? k * k / (2 * r) : k > 1 - r ? 1 - r - (1 - k) ** 2 / (2 * r) : k - r / 2, q = e / (1 - r), sec = Math.floor(((p.d > 0 ? q : 1 - q)) * 7); p.x = p.from + p.d * D * q; f.x = p.x; f.z = ZR; this.chord(sec); if (k > .45 && !p.half) { p.half = 1; this.inner.floor = { rooms: [p.other] }; const L = ['Grandma, are we under the fish now?', 'We\'re under the fish, and the fish are under the boats.']; this.ui.toast('A child on the bench', L[0], 3200); setTimeout(() => this.go && this.ui.toast('Her grandmother', L[1], 3600), 3300); } if (k >= 1) { p.st = 'dock'; p.t = 0; p.x = p.to; this.hum(0); this.snd.lift?.(); this.at = p.d > 0 ? 'east' : 'west'; } return; }
    if (p.st === 'dock') { p.t += dt; if (p.t > .5 && !p.op) { p.op = 1; this.snd.slide?.(); } if (p.t > 1.5) { p.st = 'out'; this.walk.stand(); } }
  }
  off() { const f = this.foot(), R = this.p.other; this.inner.floor = { rooms: [R] }; f.place(this.p.to, 33.1, PI, R); f.y = R.fy; f.yaw = PI; this.go = 0; this.p = null; this.ui.pop('You\'re on the other side'); }
  /** a note for each room of light, all from one chord */
  chord(i) { const s = this.snd; if (i === this.sec || !s.ok) { this.sec = i; return; } this.sec = i; const t = s.c.currentTime, N = [57, 60, 64, 67, 71, 74, 76], f = 440 * 2 ** ((N[clamp(i, 0, 6)] - 69) / 12); for (const [m, v, d] of [[1, .1, 4.5], [1.5, .05, 5], [2, .04, 3]]) s.osc('sine', f * m, t, 3, v, s.rev || s.sfx, { a: .5, d, s: .3, r: 2 }); s.noise(t, 1.4, .06, 'bandpass', 700 + i * 160, 1.2, s.sfx); }
  hum(on) { const s = this.snd; if (!s.ok) return; if (on) { s.motor?.(41, 1); } }
  step(dt) {
    const a = this.near(), want = a || this.go; if (want && !this.made) this.build(); if (!this.made) return; this.g.visible = !!want; if (!want) return; if (a && !this.go && this.at !== a) this.at = a; const p = this.p, x = p ? p.x : TUBE[this.at].stop; this.c.position.set(x, FLOOR + (p?.st === 'run' ? sin(p.t * 5.1) * .006 : 0), ZR); this.mat.uniforms.on.value = damp(this.mat.uniforms.on.value, p?.st === 'run' ? 1 : .55, 1.4, dt);
    const open = p ? p.st === 'in' || p.st === 'out' || p.op : hypot2(this.foot().x - x, this.foot().z - 34) < 9; this.o = clamp(this.o + (open ? 1 : -1) * dt * 1.5, 0, 1); const e = this.o * this.o * (3 - 2 * this.o); for (const d of this.doors) d.position.x = d.s * e * .6; for (const m of this.who) m.walk?.(.001);
  }
}
const hypot2 = (a, b) => a * a + b * b;

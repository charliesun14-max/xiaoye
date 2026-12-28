// The Lotus Theater aboard the ship: real shows, one after another all night, whether anybody's watching or not.
// This file is the stage: curtain, lights, painted backdrops, the cast walking to their marks, the camera, and you in your seat. The shows themselves are in shows.js.
// Measured from the middle of the front edge of the stage: X to the right as the audience sees it, Y up from the boards, Z towards the audience (so the stage is at minus Z).
import { THREE, GB, col, clamp, damp, lerp, angDiff } from './core.js';
import { U } from './render.js';
import { Reel, caption } from './reel.js';
import { person } from './models.js';
import { act, base, rest, snap, ACTS } from './acts.js';
import { hand } from './pose.js';
import { voiceOf } from './voices.js';
import { blobs } from './sportkit.js';
import { letGo } from './lean.js';
import { STAGE } from './shipplan.js';

void caption;
const PI = Math.PI, hyp = Math.hypot, GAP = 22, PRICE = 150, NS = 4, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ZERO = [0, 0, 0];
const lit = (c, k = 1) => { const q = col(c); return [q[0] * k, q[1] * k, q[2] * k]; };
/** a scene: how long, who does what (m), what they say, the light (L, and later cues), and where you see it from (cam) */
export const scene = (len, o = {}) => ({ len, ...o });

/** boards, drapes and scenery. Everything on the stage is lit by the stage's own lamps, not the room's */
const VERT = `attribute vec4 aCol;attribute vec2 aX;uniform mat4 uS;varying vec3 P,N;varying vec4 C;varying vec2 X;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vec4 w=modelMatrix*p;P=(uS*w).xyz;N=mat3(uS)*mat3(modelMatrix)*n;C=aCol;X=aX;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `uniform vec3 uA,uB,uF;uniform vec4 uQ[${NS}];uniform vec3 uQc[${NS}];varying vec3 P,N;varying vec4 C;varying vec2 X;float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 n=normalize(N);vec3 c=C.rgb;if(X.x>2.5&&n.y>.5){float b=floor(P.x/.22),e=abs(fract(P.x/.22)-.5);c*=.8+.34*h(vec2(b,floor((P.z+h(vec2(b,1.))*3.)/2.4)));c*=1.-.5*smoothstep(.5-fwidth(P.x/.22)*1.2-.02,.5,e);}
vec3 L=uA*(.68+.32*n.y)+uF*max(dot(n,vec3(0.,.55,.835)),0.)+uB*(max(dot(n,vec3(.38,.5,-.78)),0.)+max(dot(n,vec3(-.38,.5,-.78)),0.));
for(int i=0;i<${NS};i++){vec3 s=vec3(uQ[i].x*.55,6.6,6.5),t=vec3(uQ[i].x,.9+uQ[i].w,uQ[i].y),a=t-s;float l=length(a);a/=l;vec3 v=P-s;float d=dot(v,a),r=length(v-a*d)/max(.01,uQ[i].z*d/l);L+=uQc[i]*smoothstep(1.,.78,r)*(max(dot(n,-a),0.)*.8+.2);}
vec3 o=c*L;float m=max(o.r,max(o.g,o.b));if(m>.8)o*=(.8+(m-.8)/(1.+(m-.8)*1.3))/m;gl_FragColor=vec4(o+C.rgb*max(C.a,0.),1.);}`;

/** what a cone of light looks like in the air */
export const beam = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: V() }, uTime: U.uTime }, vertexShader: 'varying vec2 v;varying vec3 w,n;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;mat3 M=mat3(modelMatrix);vec3 k=normal/vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2]));n=normalize(M*k);gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'uniform vec3 c;uniform float uTime;varying vec2 v;varying vec3 w,n;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5);}float q(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){float e=abs(dot(normalize(n),normalize(cameraPosition-w))),a=e*e*e*smoothstep(1.,.5,v.y)*smoothstep(0.,.06,v.y)*(.45+.8*q(w*1.5+vec3(uTime*.1,-uTime*.05,uTime*.08)));gl_FragColor=vec4(c*a*.042,1.);}' });
/** plays the notes and sounds of a show without drawing anything */
export class Band extends Reel { constructor() { super({ w: 1, h: 1 }); } draw() { } }

export class Playbill {
  /** c: S ui snd scene cam walk inner inp stage money saveGame world1 pad record hearts crew voices */
  constructor(c) {
    Object.assign(this, c); this.shows = null; this.clock = Math.random() * 300; this.R = null; this.vol = 0; this.k = 0; this.todo = []; this.who = {}; this.p = {}; this.v = {}; this.band = new Band(); this.house = 1; this.open = 0; this.v1 = V(); this.v2 = V(); this.q1 = new THREE.Quaternion(); this.q2 = new THREE.Quaternion(); this.m4 = new THREE.Matrix4();
    const e = this.cap = document.createElement('p'); e.id = 'cap'; document.body.append(e); this.l = { a: [0, 0, 0], b: [0, 0, 0], f: [0, 0, 0], sa: [0, 0, 0], sb: [0, 0, 0], bk: 0, s: Array.from({ length: NS }, () => ({ x: 0, z: -3, r: 1.4, c: [0, 0, 0] })) };
  }
  /** in your seat, or on the way to it */
  get on() { return !!(this.seated || this.way); }
  get seen() { return this.S.shows ||= []; }
  need() { if (this.asked) return; this.asked = 1; this.band.o.snd = this.snd; import('./shows.js').then(a => { this.shows = a.default; this.total = this.shows.reduce((s, f) => s + f.len + GAP, 0); }); }
  /** what's on, how far in, and what comes after */
  now(c = this.clock) { let t = c % this.total; for (const [i, f] of this.shows.entries()) { const n = this.shows[(i + 1) % this.shows.length]; if (t < GAP) return [null, t - GAP, f]; t -= GAP; if (t < f.len) return [f, t, n]; t -= f.len; } return [null, -GAP, this.shows[0]]; }
  /** the curtain comes down on whatever was on, and this one begins in a few seconds */
  start(f) { let c = 0; for (const q of this.shows) { if (q === f) break; c += q.len + GAP; } this.clock = c + GAP - 7; }
  world(R, x, z) { return [R.x + R.tx * x + R.nx * z, R.z + R.tz * x + R.nz * z]; }
  at(x, y, z, v = V()) { return v.set(x, y, z).applyMatrix4(this.g.matrixWorld); }

  // ================= the stage itself =================
  put(R) {
    if (this.R === R) return; this.away(); this.R = R; const g = this.g = new THREE.Group(); g.position.set(...(([x, z]) => [x, R.fy + STAGE.y, z])(this.world(R, R.w / 2, -R.D + STAGE.d))); g.rotation.y = Math.atan2(R.nx, R.nz); g.updateMatrixWorld(true); g.userData.sea = 1; this.scene.add(g); this.yaw = Math.atan2(-R.nx, -R.nz); this.inv = g.matrixWorld.clone().invert();
    const u = this.u = { uS: { value: this.inv }, uA: { value: V() }, uB: { value: V() }, uF: { value: V() }, uQ: { value: Array.from({ length: NS }, () => new THREE.Vector4(0, -3, 1, 0)) }, uQc: { value: Array.from({ length: NS }, () => V()) } }; this.mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
    const W = STAGE.hw, T = STAGE.hi - STAGE.y, B = STAGE.d - .55; // boards, drapes to both sides for people to come out of, and more of them overhead
    { const b = new GB(), dr = (x0, x1, z, y0, y1, c, n) => { for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), e = lerp(x0, x1, (i + 1) / n), za = z + Math.sin(i * 2.4) * .07, zb = z + Math.sin((i + 1) * 2.4) * .07; b.quad([a, y0, za], [e, y0, zb], [e, y1, zb], [a, y1, za], undefined, col(c), 0); } }; b.flat(-W - 3.4, -B, W + 3.4, -.02, .02, undefined, col('#7a5436'), 0, [3, 0]);
      for (const s of [-1, 1]) for (const [z, c, w] of [[-1.5, '#5a1420', 1.5], [-3.1, '#471020', 1.7], [-4.7, '#38101e', 1.9]]) dr(s * (W - w + .9), s * (W + 3.2), z, .02, T + .3, c, 14); for (const [z, y] of [[-1.5, T - .15], [-3.1, T], [-4.7, T - .3]]) dr(-W - .4, W + .4, z + .02, y, T + 1.2, '#38101c', 60); for (const s of [-1, 1]) { b.quad([s * (W + 3.3), .02, 0], [s * (W + 3.3), .02, -B], [s * (W + 3.3), T + 1, -B], [s * (W + 3.3), T + 1, 0], undefined, col('#1a0c14'), 0); }
      for (let i = 0; i < 9; i++) for (const z of [-2.1, -3.7]) { const x = -W + 1.4 + i * (W * 2 - 2.8) / 8; b.limb([x, T + .1, z], [x, T - .22, z + .13], .07, .1, col('#15161c'), 0, undefined, 8); b.cyl(x, T - .26, T - .24, z + .14, .085, .085, 10, col(['#ff9a5a', '#5ab4ff', '#ff6ac8'][i % 3]), 1.2); } g.add(this.box = new THREE.Mesh(b.build(), this.mat)); }
    // what's painted at the back
    this.bm = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, c: { value: V(1, 1, 1) }, r: { value: new THREE.Vector4(0, 0, 1, 1) } }, vertexShader: 'uniform vec4 r;varying vec2 v;void main(){v=r.xy+uv*r.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;uniform vec3 c;varying vec2 v;void main(){vec3 q=texture2D(t,v).rgb;gl_FragColor=vec4(pow(q,vec3(1.5))*c,1.);}' }); this.bk = new THREE.Mesh(new THREE.PlaneGeometry(W * 2 + 1.2, T + .5), this.bm); this.bk.position.set(0, (T + .5) / 2 + .01, -B + .02); this.bk.visible = false; g.add(this.bk);
    // the curtain: two halves, all folds
    { const n = 84, G = new THREE.PlaneGeometry(1, 1, n, 1), a = G.attributes.position, C = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { const u = a.getX(i) + .5, q = u * 13 * PI * 2; a.setX(i, u); a.setY(i, a.getY(i) + .5); a.setZ(i, Math.sin(q) * .12 + Math.sin(q * .37 + 1) * .05); const l = .52 + .48 * Math.cos(q + .7), k = .3 + l * .8; C.set([k, k * .92, k * .9], i * 3); } G.setAttribute('color', new THREE.BufferAttribute(C, 3)); this.cm = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }); this.cl = [-1, 1].map(d => { const c = new THREE.Mesh(G, this.cm); c.position.set(d * (W + .5), .04, -.62); c.scale.set(-d, T + .1, 1); g.add(c); return c; }); }
    // spotlights, seen in the air
    { const q = new THREE.CylinderGeometry(1, .06, 1, 28, 1, true); q.translate(0, .5, 0); this.cones = Array.from({ length: NS }, () => { const m = new THREE.Mesh(q, beam()); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; g.add(m); return m; }); }
    // dust, petals, sparks and smoke
    { const n = 420, G = new THREE.BufferGeometry(); this.bits = { n, i: 0, p: new Float32Array(n * 3), v: new Float32Array(n * 3), c: new Float32Array(n * 4), l: new Float32Array(n), T: new Float32Array(n), g: new Float32Array(n), w: new Float32Array(n) }; for (const [k, a, s] of [['position', this.bits.p, 3], ['c', this.bits.c, 4]]) { const q = new THREE.BufferAttribute(a, s); q.setUsage(THREE.DynamicDrawUsage); G.setAttribute(k, q); } this.pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { s: { value: 600 } }, vertexShader: 'attribute vec4 c;uniform float s;varying vec4 q;void main(){q=vec4(c.rgb,1.);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float z=abs(c.a);q.a=c.a<0.?.16:1.;gl_PointSize=min(z*s/max(.1,-p.z),260.);if(z<.001)gl_Position=vec4(2.,2.,2.,1.);}', fragmentShader: 'varying vec4 q;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(q.rgb,q.a<.5?q.a*(1.-d)*(1.-d)*2.:smoothstep(1.,.5,d));}' }); this.pts = new THREE.Points(G, this.pm); this.pts.frustumCulled = false; this.pts.renderOrder = 5; g.add(this.pts); }
    this.sh = blobs(20, g, .028); this.cur = this.up = null; this.open = 0; this.sc = -1; this.house = 1;
  }
  away() {
    if (!this.g) return; this.strike(); this.scene.remove(this.g); this.g.traverse(o => { if (o.isMesh || o.isPoints) { o.geometry.dispose(); if (o.material !== this.mat) o.material.dispose?.(); } }); this.mat.dispose(); this.bm.uniforms.t.value?.dispose(); const R = this.R, q = R?.built?.mat.uniforms; if (q) q.uSg.value.set(0, 0, 0, 0); if (R) R.house = undefined; this.R = this.g = null; this.say(null);
  }
  // ================= putting a show up and taking it down, a piece at a time =================
  /** something made for this show, taken away with it */
  mesh(f, o = {}) { const b = new GB(); f(b); const m = new THREE.Mesh(b.build(), this.mat); m.visible = !!o.on; (o.in || this.g).add(m); this.own.push(m); return m; }
  many(f, n, o = {}) { const b = new GB(); f(b); const m = new THREE.InstancedMesh(b.build(), this.mat, n); m.count = 0; m.frustumCulled = false; (o.in || this.g).add(m); this.own.push(m); return m; }
  rig(f) {
    this.strike(); this.up = f; this.own = []; this.p = {}; this.v = {}; const T = this.todo;
    if (f.backs) T.push(() => { const c = document.createElement('canvas'), n = f.backs.length, w = 1024, h = 288; c.width = w; c.height = h * n; const g = c.getContext('2d'); f.backs.forEach((d, i) => { g.save(); g.beginPath(); g.rect(0, i * h, w, h); g.clip(); g.translate(0, i * h); d(g, w, h); g.restore(); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; this.bm.uniforms.t.value?.dispose(); this.bm.uniforms.t.value = t; letGo(this.stage.r, t); });
    for (const [id, l] of Object.entries(f.cast)) T.push(() => { const L = typeof l === 'function' ? l(this) : l; if (!L) return; const m = person({ detail: 1, ...L }); m.material = person.indoor(); m.visible = false; m.rotation.order = 'YXZ'; if (m.cast) m.cast.visible = false; this.g.add(m); this.who[id] = { id, m, look: L, x: 0, y: 0, z: 0, h: 0, i: -1, hw: 1 }; }); if (f.build) T.push(() => f.build(this)); if (f.more) for (const q of f.more) T.push(() => q(this));
  }
  strike() { this.todo.length = 0; for (const q of Object.values(this.who)) { base(q.m, null); rest(q.m); q.m.removeFromParent(); q.m.geometry.dispose(); q.m.material.dispose(); } this.who = {}; for (const m of this.own || []) { m.removeFromParent(); m.geometry.dispose(); m.dispose?.(); } this.own = []; this.up = null; this.p = {}; if (this.bk) this.bk.visible = false; if (this.sh) this.sh.count = 0; this.sc = -1; if (this.bits) { this.bits.c.fill(0); this.bits.l.fill(0); } }
  // ================= what a scene can use =================
  /** n little things flying off from a place. o: v how fast, up, g how they fall, T how long, w how they drift, sp how far apart they start, s size, soft for smoke */
  puff(x, y, z, n, c, o = {}) { const b = this.bits, K = Array.isArray(c) ? c.map(q => col(q)) : [col(c)], r = () => Math.random() * 2 - 1; for (let j = 0; j < n; j++) { const i = b.i = (b.i + 1) % b.n, v = o.v ?? 1, s = o.sp ?? .1, k = K[j % K.length], e = o.em ?? 1; b.p.set([x + r() * s * (o.wx || 1), y + r() * s * (o.wy || 1), z + r() * s * (o.wz || 1)], i * 3); b.v.set([r() * v, (o.up ?? 1) + r() * v * .6, r() * v], i * 3); b.c.set([k[0] * e, k[1] * e, k[2] * e, (o.s ?? .05) * (.6 + Math.random() * .8) * (o.soft ? -1 : 1)], i * 4); b.T[i] = b.l[i] = (o.T ?? 1.5) * (.6 + Math.random() * .8); b.g[i] = o.g ?? -3; b.w[i] = o.w ?? 0; } }
  /** where somebody's hand is, on the stage */
  hand(id, side = 0) { const q = this.who[id]; if (!q?.m.A) return [q?.x || 0, (q?.y || 0) + 1, q?.z || 0]; const [x, y, z] = hand(q.m.A.V, side), k = q.m.scale, c = Math.cos(q.h), s = Math.sin(q.h); return [q.x + (x * c + z * s) * k.x, q.y + y * k.y, q.z + (z * c - x * s) * k.z]; }
  /** a body turned over in the air: x y z is where its middle is */
  flip(id, x, y, z, yaw, pitch = 0, roll = 0) { const q = this.who[id]; if (!q) return; const m = q.m, C = .95 * m.scale.y; m.rotation.set(pitch, yaw, roll); this.v1.set(0, C, 0).applyEuler(m.rotation); m.position.set(x - this.v1.x, y - this.v1.y, z - this.v1.z); m.visible = true; q.x = x; q.z = z; q.y = y - C; q.h = yaw; q.man = 1; q.on = 1; }
  /** put somebody somewhere by hand, for this frame. v: how fast their legs are going */
  go(id, x, z, h, v = 0, y = 0) { const q = this.who[id]; if (!q) return; q.x = x; q.z = z; q.y = y; q.h = h; const m = q.m; m.visible = true; m.position.set(x, y + .02, z); m.rotation.set(0, h, 0); const w = v > .15 ? .35 + Math.min(1.1, v / 3.4) * .75 : .06; q.w = damp(q.w ?? w, w, 10, this.dt || .016); m.walk(q.w); }
  set(id, x, y, z) { const q = this.who[id]; if (!q) return; q.x = x; q.y = y; q.z = z; q.m.position.set(x, y + .02, z); }
  back(i) { const n = this.up.backs?.length || 1; this.bk.visible = i >= 0; if (i >= 0) this.bm.uniforms.r.value.set(0, 1 - (i + 1) / n, 1, 1 / n); }
  // ================= every frame =================
  step(dt) {
    const S = this.S, f = this.walk.foot, here = S.foot ? f.room : null; let R = here?.key === 's_theater' ? here : null; if (!R) for (const q of this.inner.live) if (q.key === 's_theater') R = q;
    if (!R?.built) { if (this.g) this.away(); this.mute(dt, 0); this.wayOut(); return; } this.need(); if (!this.shows) return; this.put(R); const inside = here === R; if (!inside) this.wayOut(); this.walkIn(dt, f);
    const idle = S.mode === 'talk' && this.seated; if (!this.hold && !idle) this.clock += dt; const d = this.hold || idle ? 0 : dt, [F, t, nx] = this.now(); this.mute(dt, this.seated ? 1 : inside ? .6 : 0); if (this.seated) this.vol = Math.max(this.vol, .3);
    // between shows: down comes the curtain, and behind it they put up the next one
    if (!F) { if (this.cur) { const was = this.cur; this.cur = null; this.say(null); if (this.seated && was === this.s0) this.done(); } if (this.open < .02 && this.up !== nx) this.rig(nx); } else if (this.up !== F && !this.cur) this.rig(F);
    if (this.todo.length) this.todo.shift()(); const on = F && this.up === F && !this.todo.length; if (on && this.cur !== F) { this.cur = F; this.band.load(F, t); this.sc = -1; if (!this.warm) { this.warm = 1; } }
    if (on) { const b = this.band; if (Math.abs(b.t - t) > .6) { b.seek(t); this.sc = -1; } b.v = this.vol; if (d) b.step(d, { heard: this.vol > .03, subs: false }); this.play(b.t, d); this.lines(b.t); }
    this.curtain(dt, F && on, inside); this.light(dt, F && on ? F.shots[this.sc] : null, inside, R); if (this.bits) this.fly(dt); this.shade(); this.near(dt, R);
  }
  mute(dt, v) { this.vol = damp(this.vol, v, 3, dt); if (this.vol < .004) this.vol = 0; if (this.vol || this.was) this.snd.hush = clamp(this.vol * 1.5, 0, 1); this.was = this.vol; }
  /** where everybody is at this moment, and what they start doing */
  play(t, dt) {
    const f = this.cur; let i = f.at.length - 1; while (i > 0 && f.at[i] > t) i--; const s = f.shots[i], u = t - s.t0; this.t = u; this.dt = dt; if (i !== this.sc) { const from = this.sc; this.sc = i; this.enter(s, from >= 0 && i === from + 1); }
    for (const id in this.who) { const q = this.who[id], K = this.sm?.[id]; q.man = 0; if (!K) { q.on = 0; q.m.visible = false; continue; } this.mark(q, K, u, dt); }
    for (const [j, c] of (s.do || []).entries()) if (u >= c[0] && !this.did.has(j)) { this.did.add(j); if (u < c[0] + .8) c[1](this); } s.tick?.(this, u, dt); if (s.ask && !this.asked1 && u >= s.ask.t) { this.asked1 = 1; this.question(s.ask); }
  }
  enter(s) { this.did = new Set(); this.sm = typeof s.m === 'function' ? s.m(this) : s.m; this.asked1 = 0; for (const q of Object.values(this.who)) q.i = -1; if (s.back !== undefined) this.back(s.back); for (const [k, m] of Object.entries(this.p)) for (const q of [m].flat()) if (q?.isObject3D) q.visible = !!s.on?.includes(k); s.in?.(this); }
  mark(q, K, u, dt) {
    let i = 0; while (i < K.length - 1 && K[i + 1][0] <= u) i++; const a = K[i], b = K[i + 1], o = a[3] || {}, m = q.m; if (u < K[0][0]) { q.on = 0; m.visible = false; return; } let x = a[1], z = a[2], y = o.y || 0, v = 0, dir = null;
    if (b) { const T = Math.max(.01, b[0] - a[0]), k = clamp((u - a[0]) / T, 0, 1), e = b[3]?.lin ? k : k * k * (3 - 2 * k), dx = b[1] - a[1], dz = b[2] - a[2], d = hyp(dx, dz); x += dx * e; z += dz * e; y = lerp(y, b[3]?.y ?? y, e); v = d / T * (b[3]?.lin ? 1 : 6 * k * (1 - k)); if (d > .06) dir = Math.atan2(dx, dz); }
    let h = q.h; { let j = i; while (j >= 0 && K[j][3]?.h === undefined) j--; if (j >= 0) h = K[j][3].h; } if (dir !== null && v > .12 && !b[3]?.slip) h = dir + (b[3]?.back ? PI : 0); const first = q.i < 0; if (first || !q.on) { q.h = h; q.on = 1; } else q.h += angDiff(q.h, h) * (1 - Math.exp(-7 * dt));
    if (q.i !== i) { let B; for (let j = i; j >= 0 && B === undefined; j--) B = K[j][3]?.b; if (first) { rest(m); base(m, B || null, { prop: null }); if (B) snap(m, B, Math.random()); } else if (o.b !== undefined) base(m, o.b, { prop: null }); if (o.a && u < a[0] + .7) act(m, o.a, { T: o.T, prop: o.p ?? null }); q.i = i; }
    q.x = x; q.z = z; q.y = y; m.visible = o.off ? false : true; m.position.set(x, y + .02, z); m.rotation.set(0, q.h, 0); const w = v > .15 && !b?.[3]?.slip ? .35 + Math.min(1.1, v / 3.4) * .75 : .06; q.w = damp(q.w ?? w, w, 10, dt || .016); m.walk(q.w);
  }
  /** what's being said, by whoever's saying it */
  lines(t) {
    const f = this.cur, q = f.say.find(s => t >= s[0] && t < s[1]); if (q !== this.sub) { this.sub = q; if (q && typeof q[2] === 'function') q[2] = q[2](this); if (this.lip) { this.voices?.()?.set?.(this.lip, 0); this.lip = null; } this.say(this.seated || this.vol > .3 ? q?.[2] : null, q?.[3]); const w = q && this.who[q[3]]; if (w) { if (q[2][0] === '♪') this.lip = w.m; else { if (!w.m.A?.n && !w.m.A?.base && w.w < .3) act(w.m, ['say1', 'say2', 'say3'][q[2].length % 3]); if (this.snd.ok && this.vol > .2) this.voices?.()?.speak?.(voiceOf(f.names?.[q[3]] || q[3], w.look), q[2].replace(/["\u201c\u201d]/g, ''), { k: 'film', m: w.m, most: 40, gain: 1.5 * this.vol }); } } else if (q && this.snd.ok && this.vol > .2 && q[3]) this.voices?.()?.speak?.(voiceOf(q[3], null), q[2], { k: 'film', most: 40, gain: .8 * this.vol }); }
    if (this.lip) this.voices?.()?.set?.(this.lip, .35 + .35 * Math.sin(t * 5.1) * Math.sin(t * 2.3));
  }
  say(s) { const e = this.cap; if (this.cs === s) return; this.cs = s; if (s) e.textContent = s; e.classList.toggle('on', !!s); }
  curtain(dt, F, inside) { void inside; const sc = this.cur?.shots[this.sc]; this.open = clamp(this.open + (F && !sc?.shut ? .55 : -.6) * dt, 0, 1); const o = this.open, e = lerp(1, .05, o * o * (3 - 2 * o)), W = STAGE.hw + .55; for (const [i, m] of this.cl.entries()) { m.scale.x = (i ? -1 : 1) * W * e; m.scale.z = lerp(1, 2.2, o); } const q = .16 + this.house * .5, a = this.l.f; this.cm.color.setRGB(.62 * q + a[0] * .1, .06 * q + a[1] * .04, .1 * q + a[2] * .05); }
  /** lamps go where the scene wants them, and never jump */
  light(dt, s, inside, R) {
    let L = s?.L || null; if (s?.cue) for (const c of s.cue) if (this.t >= c[0]) L = c[1]; const l = this.l, u = this.u, e = 1 - Math.exp(-3.2 * dt), to = (a, c) => { const b = c ? lit(...(Array.isArray(c) ? c : [c])) : ZERO; for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * e; }; to(l.a, L?.a); to(l.b, L?.b); to(l.f, L?.f); to(l.sa, L?.sd?.[0]); to(l.sb, L?.sd?.[1]); l.bk += ((L ? L.bk ?? 1 : 0) - l.bk) * e; u.uA.value.set(...l.a); u.uB.value.set(...l.b); u.uF.value.set(...l.f); this.bm.uniforms.c.value.setScalar(l.bk);
    for (let i = 0; i < NS; i++) { const q = l.s[i], c = L?.s?.[i], w = c && (typeof c[0] === 'string' ? this.who[c[0]] : { x: c[0][0], z: c[0][1], y: 0 }), dark = q.c[0] + q.c[1] + q.c[2] < .03; if (w) { const k = dark ? 1 : 1 - Math.exp(-5 * dt); q.x += (w.x - q.x) * k; q.z += (w.z - q.z) * k; q.y = (q.y || 0) + ((w.y || 0) - (q.y || 0)) * k; q.r += ((c[3] || 1.3) - q.r) * k; } to(q.c, c && w ? [c[1], c[2] ?? 2] : null); u.uQ.value[i].set(q.x, q.z, q.r, q.y || 0); u.uQc.value[i].set(...q.c); const m = this.cones[i], on = q.c[0] + q.c[1] + q.c[2] > .05; m.visible = on; if (on) { const p = this.v1.set(q.x * .55, 6.6, 6.5), a = this.v2.set(q.x, .9 + (q.y || 0), q.z).sub(p), len = a.length() * 1.18; m.position.copy(p); m.quaternion.setFromUnitVectors(UP, a.normalize()); m.scale.set(q.r * 1.18, len, q.r * 1.18); m.material.uniforms.c.value.set(...q.c); } }
    // and the light on every one of them
    for (const w of Object.values(this.who)) if (w.m.visible) { const r = w.m.material.uniforms, cx = w.x, cz = w.z; let a = 0, b = 0, c = 0; for (const q of l.s) { const d = hyp(cx - q.x, cz - q.z), k = clamp((q.r * 1.05 - d) / (q.r * .4), 0, 1); a += q.c[0] * k; b += q.c[1] * k; c += q.c[2] * k; } r.uRc.value.set(l.f[0] * .6 + a * .62, l.f[1] * .6 + b * .62, l.f[2] * .6 + c * .62); r.uRa.value.set(l.a[0] * .8 + l.b[0] * .22 + a * .2, l.a[1] * .8 + l.b[1] * .22 + b * .2, l.a[2] * .8 + l.b[2] * .22 + c * .2); r.uRn.value.set(...l.sa); r.uRm.value.set(...l.sb); }
    // the house goes dark, and what's on the stage lights the first rows
    const run = !!s; this.house = damp(this.house, inside && run ? .13 : inside ? .8 : 1, 1.4, dt); R.house = this.house; const q = R.built.mat.uniforms, o = this.open, g = [0, 1, 2].map(i => (l.f[i] * .5 + l.a[i] * .3 + l.bk * .12 + (l.s[0].c[i] + l.s[1].c[i]) * .22) * o * 1.5); q.uSg.value.set(g[0], g[1], g[2], .03); q.uSp.value.set(R.w / 2, STAGE.y + 2, 7, -R.D + STAGE.d - 1);
  }
  fly(dt) { const b = this.bits; let any = 0; for (let i = 0; i < b.n; i++) if (b.l[i] > 0) { any = 1; b.l[i] -= dt; const j = i * 3; b.v[j + 1] += b.g[i] * dt; if (b.w[i]) { b.v[j] += Math.sin(U.uTime.value * 2 + i) * b.w[i] * dt; b.v[j] *= 1 - dt * .8; b.v[j + 1] = Math.max(b.v[j + 1], -b.w[i] * .7); b.v[j + 2] *= 1 - dt * .8; } b.p[j] += b.v[j] * dt; b.p[j + 1] += b.v[j + 1] * dt; b.p[j + 2] += b.v[j + 2] * dt; if (b.p[j + 1] < .03 && b.p[j + 2] < 0) { b.p[j + 1] = .03; b.v[j] *= .5; b.v[j + 2] *= .5; b.v[j + 1] = 0; } if (b.l[i] <= 0) b.c[i * 4 + 3] = 0; else if (b.l[i] < .4) b.c[i * 4 + 3] *= 1 - dt * 2.4; } this.pts.visible = !!any; if (any) { this.pm.uniforms.s.value = this.stage.r.domElement.height / 2 / Math.tan(this.cam.fov * PI / 360); this.pts.geometry.attributes.position.needsUpdate = this.pts.geometry.attributes.c.needsUpdate = true; } }
  shade() { const s = this.sh; if (!s) return; s.start(); for (const w of Object.values(this.who)) if (w.m.visible && w.y < 3) s.put(w.x, w.z, .75, .6, 0, .55 * clamp(1 - w.y / 3, 0, 1)); s.end(); }
  /** a question from the stage. If you aren't in your seat, they ask somebody else */
  question(q) { if (!this.seated || q.if && !q.if(this)) { q.then(-1, this); return; } const S = this.S; this.hold = 1; this.say(null); S.mode = 'talk'; document.body.classList.add('talking'); this.ui.choose(q.who, q.zh || '', typeof q.text === 'function' ? q.text(this) : q.text, q.opts, i => { document.body.classList.remove('talking'); S.mode = 'sit'; this.hold = 0; q.then(i, this); }); }

  // ================= choosing, and your seat =================
  title(f) { return `"${f.en}"`; }
  text() { const [f, , n] = this.shows ? this.now() : []; return f ? `Take a seat. ${this.title(f)} is on` : n ? `Take a seat. ${this.title(n)} is next` : 'Take a seat'; }
  /** which show. paid: you've been charged already */
  pick(R, paid) {
    if (!this.shows || R?.key !== 's_theater') return false; const S = this.S, [f, t, nx] = this.now(), L = [], F = []; if (f && t < f.len - 20) { L.push(`${f.en}. It's already started`); F.push([f, 1]); } else if (!f && t > -12) { L.push(`${nx.en}. The curtain's about to go up`); F.push([nx, 1]); } for (const q of this.shows) { if (F[0]?.[0] === q && !f) continue; L.push(`${q.en}. ${q.kind}${this.seen.includes(q.id) ? ', seen' : ''}`); F.push([q, 0]); } L.push('Nothing right now'); S.mode = 'talk'; this.world1.frozen = true;
    this.ui.choose('Stage manager Peng', '蓮花劇場', paid ? 'Good. Which one do you want? I can talk them into anything if I get to them before the makeup\'s off.' : `Four shows, all night. A seat is ${this.money(PRICE)}. Which one?`, L, i => { S.mode = 'ride'; this.world1.frozen = false; const q = F[i]; if (!q || !paid && !this.walk.pay(PRICE)) { if (!q && paid === 1 && !this.hearts?.()?.back) S.money += PRICE; return; } this.take(R, q[1] ? null : q[0]); }); return true;
  }
  take(R, f) { this.want = f; const p = this.walk.foot, W = (x, z) => this.world(R, x, z), lx = (p.x - R.x) * R.tx + (p.z - R.z) * R.tz, d = lx < R.w / 2 ? -1 : 1, z = STAGE.row, x = R.w / 2 + d * STAGE.seat; this.to = R; this.spot = [x, z, d]; this.way = [W(R.w / 2, z - .68), W(x, z - .68)]; this.wt = 0; this.lead(); }
  lead() { const [x, z] = this.way[0]; this.walk.foot.auto = { x, z }; this.wt = 0; }
  wayOut() { if (this.way) { this.way = null; this.walk.foot.auto = null; } }
  walkIn(dt, f) {
    if (!this.way?.length) return; const S = this.S, k = this.inp.k, T = this.inp; if (S.mode !== 'ride' || !S.foot || f.room !== this.to) { this.way = null; return; } const [x, z] = this.way[0], d = hyp(x - f.x, z - f.z); this.wt += dt; if ((k.KeyW || k.KeyA || k.KeyS || k.KeyD || k.ArrowUp || k.ArrowDown || Math.abs(T.tx || 0) > .4 || Math.abs(T.ty || 0) > .4) && this.wt > .6) { this.wayOut(); return; }
    if (d < .26 || this.wt > 11 + d * .2 || this.way.length === 1 && this.wt > 4 && d < 1) { this.way.shift(); if (this.way.length) this.lead(); else { f.auto = null; this.way = null; this.sit(); } } else if (!f.auto) f.auto = { x, z };
  }
  sit() {
    const R = this.R, [x, z] = this.spot, [wx, wz] = this.world(R, x, z), T = this.inp.touch, P = this.pad?.()?.on; this.eye = [wx, R.fy + 1.24, wz]; this.look = 0; this.k = 0; this.seated = 1; this.py = undefined; if (this.want) this.start(this.want); this.want = null;
    this.walk.sit({ glide: 1.4, yaw: this.yaw, pitch: .07, fov: 58, len: 1e9, tip: T ? 'Drag to look around. Press the button to get up' : P ? this.pad().word('{1} to get up') : 'Drag to look around. E to get up', view: (dt, c) => this.view(dt, c), pos: v => v.set(wx, R.fy + 1.24, wz), end: () => this.rise() }); this.walk.wait(() => { if (this.seated) document.getElementById('help').classList.add('off'); }, 5200); document.body.classList.add('movie'); const n = this.now(); this.s0 = n[0] || n[2]; this.her(1);
  }
  rise() { this.seated = 0; this.hold = 0; this.say(null); document.body.classList.remove('movie'); this.her(0); const f = this.walk.foot; f.yaw = f.h = f.m.rotation.y = this.yaw; }
  /** whoever came with you sits next to you */
  her(on) { const M = this.hearts?.()?.mate, R = this.R; if (on) { if (!M || M.R && M.R !== R) return; this.M = M; M.duo = 1; M.path.length = 0; this.mp = this.world(R, this.spot[0] + this.spot[2] * .72, this.spot[1]); base(M.m, 'chat', { lap: 1 }); snap(M.m, 'chat'); this.hs = 0; } else if (this.M) { const m = this.M; this.M = null; if (!m.duo) return; m.duo = 0; base(m.m, null); const [x, z] = this.world(R || this.to, this.spot[0] + this.spot[2] * .72, this.spot[1] - .68); m.put(x, z, R || this.to, (R || this.to).fy); } }
  near(dt, R) { const m = this.M; if (!m) return; m.m.visible = true; m.m.position.set(this.mp[0], R.fy - .02, this.mp[1]); m.m.rotation.set(0, this.yaw, 0); m.x = this.mp[0]; m.z = this.mp[1]; m.m.walk?.(.05); const X = this.cur?.hers; if (X && this.hs < X.length && this.band.t > this.cur.len * [.35, .8][this.hs]) this.crew().say(m, X[this.hs++], 5200); }
  /** from your seat, and after a moment the show is all there is. Look around and you're back in your seat */
  view(dt, c) {
    const s = this.walk.seat, k = this.inp.k, mv = (k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0), mu = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); s.yaw += mv * 1.2 * dt; s.pitch = clamp(s.pitch + mu * .8 * dt, -1, 1.1); const moved = Math.abs(s.yaw - (this.py ?? s.yaw)) + Math.abs(s.pitch - (this.pp ?? s.pitch)) > .0006; this.look = moved ? 0 : this.look + dt;
    const sc = this.cur?.shots[this.sc], on = sc?.cam && this.open > .55, T = on && this.look > 2.6 ? 1 : 0; this.k = damp(this.k, T, T ? 1.3 : 2.6, dt); if (this.k > .5 && T) { s.yaw = damp(s.yaw, this.yaw, 2, dt); s.pitch = damp(s.pitch, .07, 2, dt); } this.py = s.yaw; this.pp = s.pitch;
    const e = this.k > .985 ? 1 : this.k * this.k * (3 - 2 * this.k), A = c.aspect, f0 = A < 1 ? 74 : 58; c.up.set(0, 1, 0); c.position.set(...this.eye); c.rotation.set(s.pitch, s.yaw + PI, 0, 'YXZ'); let fov = f0;
    if (e > .002 && sc?.cam) { const K = sc.cam; let i = K.length - 1; while (i > 0 && K[i][0] > this.t) i--; const q = K[i], n = K[i + 1]?.[0] ?? sc.len, k1 = clamp((this.t - q[0]) / Math.max(.1, n - q[0]), 0, 1), o = q[4] || {}, P = o.to || q[1], G = o.tt || q[2], pt = a => typeof a === 'function' ? pt(a(this)) : typeof a === 'string' ? (w => [w?.x || 0, (w?.y || 0) + 1.35, w?.z || 0])(this.who[a]) : typeof a[0] === 'string' ? (w => [(w?.x || 0) + a[1], (w?.y || 0) + a[2], (w?.z || 0) + (a[3] || 0)])(this.who[a[0]]) : a, a0 = pt(q[1]), a1 = pt(P), b0 = pt(q[2]), b1 = pt(G), E = k1 * k1 * (3 - 2 * k1) * .6 + k1 * .4, p = this.at(lerp(a0[0], a1[0], E), lerp(a0[1], a1[1], E), lerp(a0[2], a1[2], E), this.v1), g = this.at(lerp(b0[0], b1[0], E), lerp(b0[1], b1[1], E), lerp(b0[2], b1[2], E), this.v2); if (this.ci !== this.sc * 100 + i || !this.sg) { this.ci = this.sc * 100 + i; this.sg = (this.sg || V()).copy(g); this.sp = (this.sp || V()).copy(p); } else { this.sg.lerp(g, 1 - Math.exp(-6 * dt)); this.sp.lerp(p, 1 - Math.exp(-8 * dt)); }
      this.q1.copy(c.quaternion); this.m4.lookAt(this.sp, this.sg, UP); this.q2.setFromRotationMatrix(this.m4); c.quaternion.copy(this.q1).slerp(this.q2, e); c.position.lerp(this.sp, e); const f1 = q[3] || 36, wide = 2 * Math.atan(Math.tan(f1 * PI / 360) * Math.max(1, 1.45 / A)) * 180 / PI; fov = lerp(f0, Math.min(86, wide), e); } if (Math.abs(c.fov - fov) > .02) { c.fov = fov; c.updateProjectionMatrix(); } this.walk.foot.fov = 62;
  }
  /** you sat through it */
  done() {
    const f = this.s0, S = this.S; if (!f) return; this.s0 = null; const T = typeof f.after === 'function' ? f.after(this) : f.after; this.snd.cheer?.(); this.walk.wait(() => { if (!this.seated) return; this.walk.stand(); const first = !this.seen.includes(f.id); if (first) this.seen.push(f.id); this.last = f.id; this.walk.did('stage show'); this.walk.fx('calm'); if (first) this.record?.()?.add?.('shows'); if (T) this.walk.wait(() => this.ui.toast('You', T, 5200), 900); if (first && this.seen.length === this.shows.length) this.walk.wait(() => { this.ui.card('', 'You\'ve seen every show aboard', 'Peng keeps a seat for you now'); S.money += 4000; this.saveGame(); }, 6800); this.saveGame(); }, 2600);
  }
}
const UP = V(0, 1, 0); void ACTS;

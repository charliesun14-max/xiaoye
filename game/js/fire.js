// Fireworks: shells that climb, burst, and light up the street underneath. Every spark works out by itself where it is and where it has just been, so ten bursts cost as much as one.
import { THREE, clamp, col } from './core.js';
import { U } from './render.js';

/** where a spark is after a seconds. A streak runs from where it is to where it was tl seconds ago, drawn on one square that just holds it */
const SV = `attribute vec3 v,c;attribute vec4 q;attribute float tl;uniform float t;uniform vec2 r;varying vec3 k;varying vec4 s;
vec3 at(float a,float d){float e=(1.-exp(-d*a))/d;vec3 p=position+v*e;p.y-=(a-e)/d*3.4;return p;}
void main(){float a=t-q.x,L=abs(q.y),u=a/L,w=r.y*.5*projectionMatrix[1][1]*q.z;k=vec3(0.);s=vec4(0.);gl_PointSize=1.;gl_Position=vec4(0.,0.,3.,1.);if(u<0.||u>1.)return;
if(q.w<0.){vec4 m=viewMatrix*modelMatrix*vec4(position+v*a,1.);if(m.z>-1.)return;gl_Position=projectionMatrix*m;float g=q.w<-1.5?.6+.7*u:1.;gl_PointSize=min(w*g/-m.z*2.,900.);k=c*(q.w<-1.5?smoothstep(0.,.12,u)*(1.-u)*(1.-u):exp(-u*4.)*(1.-u));s=vec4(0.,0.,0.,-1.);return;}
vec4 A=viewMatrix*modelMatrix*vec4(at(a,q.w),1.),B=viewMatrix*modelMatrix*vec4(at(max(0.,a-tl),q.w),1.);if(A.z>-1.||B.z>-1.)return;float W=w/-A.z,x=max(W,1.5);A=projectionMatrix*A;B=projectionMatrix*B;
vec2 h=(A.xy/A.w-B.xy/B.w)*.25*r;float l=length(h),S=min(2.*l+x*3.,220.);h*=min(1.,(S-x*2.)*.5/max(l,.01));
float b=pow(1.-u,1.15);if(q.y<0.){float f=fract(sin(dot(position.xz+c.xy,vec2(12.98,78.2))+v.x+floor(t*17.))*43758.5);b*=u<.35?.5:step(.62,f)*2.4;}
float y=max(c.r,max(c.g,c.b));k=mix(vec3(y*1.7),c*mix(vec3(1.),vec3(1.1,.72,.5),smoothstep(.55,1.,u)*.6),smoothstep(.0,.16,a))*b*min(1.,.35+W/x*.65);s=vec4(h.x,-h.y,x,S);gl_PointSize=S;gl_Position=vec4((A.xy/A.w+B.xy/B.w)*.5,A.z/A.w,1.);}`;
const SF = `varying vec3 k;varying vec4 s;void main(){vec2 p=gl_PointCoord-.5;if(s.w<0.){float d=length(p)*2.;gl_FragColor=vec4(k*pow(max(0.,1.-d*d),2.)*(.35+.65*(1.-min(1.,d))),1.);return;}
p*=s.w;float L=max(length(s.xy),.001);vec2 n=s.xy/L;float e=dot(p,n)/L,d=length(p-s.xy*clamp(e,-1.,1.))/s.z,g=.5+.5*clamp(e,-1.,1.);if(L<.6)g=1.;gl_FragColor=vec4(k*(exp(-d*d*9.)*2.6+exp(-d*d*2.2)*.5)*(.06+.94*g*g*g),1.);}`;
const N = 9000, { sin, cos, PI, random, hypot: hyp, acos } = Math, pick = l => l[random() * l.length | 0];
export const HUES = ['#ff3a4a', '#ffb43a', '#4affb0', '#5ab4ff', '#d86aff', '#fff0c8', '#ff6ab4', '#8aff4a'];
export class Fire {
  /** c: scene cam snd opt */
  constructor(c) {
    Object.assign(this, c); this.n = 0; this.t = 0; this.up = []; this.late = []; this.lit = []; const g = this.g = new THREE.BufferGeometry(), at = (k, s) => { const a = new THREE.BufferAttribute(new Float32Array(N * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.P = at('position', 3); this.V = at('v', 3); this.C = at('c', 3); this.T = at('q', 4); this.T.array.fill(-99);
    this.L = at('tl', 1); this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, r: { value: new THREE.Vector2(1280, 720) } }, vertexShader: SV, fragmentShader: SF });
    this.m = new THREE.Points(g, this.mat); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; this.scene.add(this.m); const wh = new THREE.Vector2(); this.m.onBeforeRender = r => { const T = r.getRenderTarget(); T ? wh.set(T.width, T.height) : r.getDrawingBufferSize(wh); this.mat.uniforms.r.value.copy(wh); this.mat.uniformsNeedUpdate = true; };
  }
  /** tail: how many seconds of its way you see at once. A drag below 0 makes it a soft glow instead, drifting with a, b, c */
  spark(x, y, z, a, b, c, co, k, life, size, drag, wait = 0, tail = .07) { const i = this.n; this.n = (i + 1) % N; this.P.array.set([x, y, z], i * 3); this.V.array.set([a, b, c], i * 3); this.C.array.set([co[0] * k, co[1] * k, co[2] * k], i * 3); this.T.array.set([this.t + wait, life, size, drag], i * 4); this.L.array[i] = tail; this.lo = Math.min(this.lo ?? i, i); this.hi = Math.max(this.hi ?? i, i); this.end = Math.max(this.end || 0, this.t + wait + Math.abs(life)); }
  /** send one up. k: peony, willow, ring, palm, crackle. big: 1 is the usual size */
  shell(x, z, k = 'peony', o = {}) { const big = o.big || 1, T = o.T || 1.25 + random() * .35, h = o.h || (34 + random() * 14) * (.75 + big * .25); this.up.push({ x, z, y: o.y || .5, k, big, t: 0, T, h, dx: o.dx ?? (random() - .5) * 5, dz: o.dz ?? (random() - .5) * 5, c: o.c || col(pick(HUES)), c2: o.c2 || col(pick(HUES)), done: o.done, quiet: o.quiet }); if (!o.quiet) this.sound('up', x, z, big); }
  burst(s, x, y, z) {
    const { k, big } = s, L = 1 + big * .15, dir = () => { const u = random() * 2 - 1, a = random() * PI * 2, q = Math.sqrt(1 - u * u); return [q * cos(a), u, q * sin(a)]; }; this.lit.push({ x, y, z, c: s.c, t: 0, k: big }); const far = hyp(x - this.cam.position.x, z - this.cam.position.z) > 230, few = far ? .6 : 1;
    if (k === 'willow') { const g = col('#ffc86a'); for (let i = 0; i < 120 * few; i++) { const d = dir(), v = (13 + random() * 9) * big, l = 3.4 + random() * .9; for (let j = 0; j < (far ? 2 : 4); j++) this.spark(x, y, z, d[0] * v, d[1] * v + 3, d[2] * v, g, 1.25 * (1 - j * .22), l, (.5 - j * .06) * L, .85, j * .2, .2); } }
    else if (k === 'ring') { const a = random() * PI, b = .5 + random() * .9, n = 54; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const q = i / n * PI * 2, r = j ? 13 : 23, X = cos(q), Y = sin(q) * cos(b), Z = sin(q) * sin(b); this.spark(x, y, z, (X * cos(a) - Z * sin(a)) * r * big, Y * r * big + 2, (X * sin(a) + Z * cos(a)) * r * big, j ? s.c2 : s.c, 2, 2.1, .72 * L, 1.25, 0, .1); } }
    else if (k === 'palm') { const g = s.c; for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2 + random() * .2, v = (20 + random() * 3) * big; const up = (8 + random() * 2) * big; for (let j = 0; j < 6; j++) this.spark(x, y, z, cos(a) * v, up, sin(a) * v, g, 2 * (1 - j * .14), 2.7, (1.05 - j * .13) * L, 1, j * .12, .13); for (let j = 0; j < 14 * few; j++) { const w = .15 + random() * 1.1; this.spark(x, y, z, cos(a) * v + random() - .5, up + random() - .5, sin(a) * v + random() - .5, g, .8, 2.9, .34 * L, 1.25, w, .05); } } }
    else if (k === 'crackle') { for (let i = 0; i < 230 * few; i++) { const d = dir(), v = (16 + random() * 12) * big; this.spark(x, y, z, d[0] * v, d[1] * v + 2, d[2] * v, i % 3 ? col('#fff0c8') : s.c, 1.8, -(2.1 + random() * .9), .62 * L, 1.3, 0, .06); } this.late.push({ t: .9, x, z, big, k: 'crack' }); }
    else for (let i = 0, n = 250 * few | 0, w = random() * 6; i < n; i++) { const q = i % 5 < 4 ? 1 : .55, u = 1 - 2 * (i + .5) / n, a = i * 2.39996 + w, p = Math.sqrt(1 - u * u), v = (24 + random() * 3) * q * big, l = 1.75 + random() * .5, co = q < 1 ? s.c2 : s.c; this.spark(x, y, z, cos(a) * p * v, u * v + 2, sin(a) * p * v, co, 1.9, l, .72 * L, 1.45, 0, .13); if (!far) this.spark(x, y, z, cos(a) * p * v, u * v + 2, sin(a) * p * v, co, .7, l, .5 * L, 1.45, .13, .16); }
    this.spark(x, y, z, 0, 0, 0, [1, .96, .9], 3.2, .3, 13 * big, -1); this.spark(x, y, z, 0, 0, 0, s.c, k === 'willow' ? .12 : .2, 1.5, 62 * big, -1); for (let i = 0; i < (far ? 1 : 3); i++) { const d = dir(); this.spark(x + d[0] * 9 * big, y + d[1] * 6 * big, z + d[2] * 9 * big, 1.2 + random(), .3, .5, [.62 + s.c[0] * .3, .64 + s.c[1] * .3, .7 + s.c[2] * .3], .05, 5.5 + random() * 3, (22 + random() * 14) * big, -2, .25); } if (!s.quiet) this.late.push({ t: hyp(x - this.cam.position.x, y - this.cam.position.y, z - this.cam.position.z) / 340, x, z, big, k: 'boom' }); s.done?.(x, y, z);
  }
  /** what it sounds like from where you are */
  sound(k, x, z, big = 1) {
    const s = this.snd; if (!s?.ok) return; const d = hyp(x - this.cam.position.x, z - this.cam.position.z), v = clamp(1.15 - d / 420, .08, 1) * big * (this.inside ? .3 : 1), t = s.c.currentTime; if (k === 'up') { s.kick(t, .3 * v, s.sfx, 120); if (d < 160) { s.noise(t + .03, .9, .1 * v, 'bandpass', 2100, 3, s.sfx, 3600); } return; }
    if (k === 'boom') { s.kick(t, .85 * v, s.sfx, 74); s.noise(t, .5, .55 * v, 'lowpass', d > 200 ? 240 : 620, .7, s.sfx); s.noise(t + .12, 1.5, .24 * v, 'lowpass', 300, .6, s.rev || s.sfx); return; } for (let i = 0; i < 16; i++) s.noise(t + i * .055 + random() * .05, .025, (.16 + random() * .16) * v, 'bandpass', 2600 + random() * 2600, 2.2, s.sfx);
  }
  step(dt, inside = 0) {
    this.t += dt; this.inside = inside; for (let i = this.up.length; i--;) { const s = this.up[i]; s.t += dt; const u = s.t / s.T, e = 1 - (1 - Math.min(1, u)) ** 1.8, x = s.x + s.dx * u, y = s.y + s.h * e, z = s.z + s.dz * u; for (let j = 0; j < 2; j++) this.spark(x, y, z, (random() - .5) * 1.6, -2 - random() * 3, (random() - .5) * 1.6, [1, .72, .4], 1, .3 + random() * .25, .3, 1.4); if (u >= 1) { this.up.splice(i, 1); this.burst(s, x, y, z); } } for (let i = this.late.length; i--;) { const l = this.late[i]; if ((l.t -= dt) <= 0) { this.late.splice(i, 1); this.sound(l.k, l.x, l.z, l.big); } }
    this.m.visible = this.t < (this.end || 0) + .1; if (this.lo !== undefined) { const wrap = this.hi - this.lo > N * .6; for (const [a, s] of [[this.P, 3], [this.V, 3], [this.C, 3], [this.T, 4], [this.L, 1]]) { if (!wrap) a.addUpdateRange(this.lo * s, (this.hi - this.lo + 1) * s); a.needsUpdate = true; } this.lo = this.hi = undefined; }
    this.mat.uniforms.t.value = this.t;
    let r = 0, g = 0, b = 0; const c = this.cam.position; for (let i = this.lit.length; i--;) { const l = this.lit[i]; l.t += dt; if (l.t > 1.3) { this.lit.splice(i, 1); continue; } const k = Math.exp(-l.t * 2.6) * l.k / (1 + hyp(l.x - c.x, l.y - c.y, l.z - c.z) ** 2 / 9000) * (this.opt?.calm ? .3 : 1); r += l.c[0] * k; g += l.c[1] * k; b += l.c[2] * k; } if (!inside && (r || g || b)) { const m = Math.min(1, .9 / Math.max(r, g, b, .001)); U.uAT.value.x += r * m * .42; U.uAT.value.y += g * m * .42; U.uAT.value.z += b * m * .42; U.uFC.value.x += r * m * .06; U.uFC.value.y += g * m * .06; U.uFC.value.z += b * m * .06; }
  }
}

/** somebody else's fireworks: a few over the far bank now and again, and the whole river at midnight */
export class Night {
  constructor(c) { Object.assign(this, c); this.wait = 150 + random() * 200; this.q = []; this.h0 = 0; }
  step(dt, me, playing) {
    const h = this.env.hour, wet = this.env.rain > .35; if (playing && !wet) { if (this.h0 && this.h0 < 24 && h >= 24 && h < 24.3) this.show(me); if (!this.q.length && h > 19.5 && h < 29 && (this.wait -= dt) < 0) { this.wait = 260 + random() * 320; const n = 3 + random() * 5 | 0, x = -640 - random() * 120, z = me.z + (random() - .5) * 260, k = pick(['peony', 'willow', 'crackle']); for (let i = 0; i < n; i++) this.q.push({ t: i * (1.1 + random() * 1.6), x: x + random() * 26, z: z + random() * 26, k: random() < .7 ? k : pick(['peony', 'ring']), big: 1 + random() * .5 }); } } this.h0 = h;
    for (let i = this.q.length; i--;) { const s = this.q[i]; if ((s.t -= dt) <= 0) { this.q.splice(i, 1); this.fire.shell(s.x, s.z, s.k, { big: s.big, h: s.h }); if (!this.said || this.fire.t - this.said > 40) { this.said = this.fire.t; this.look?.(); } } }
  }
  show(me) { const z = clamp(me.z, -230, 230); let t = 1; for (let i = 0; i < 46; i++) { const last = i > 33; t += last ? .22 : i % 6 ? .55 + random() * .5 : 1.8; this.q.push({ t, x: -535 + (random() - .5) * 50, z: z + (random() - .5) * 190, k: last ? pick(['willow', 'peony', 'crackle']) : pick(['peony', 'peony', 'ring', 'willow', 'palm', 'crackle']), big: 1.1 + random() * .6, h: 30 + random() * 26 }); } this.ui.toast('You', 'Midnight. Somebody always sets them off over the river at midnight.', 6000); }
}

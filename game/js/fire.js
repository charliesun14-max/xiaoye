// Fireworks: shells that climb, burst, and light up the street underneath. Every spark works out by itself where it is, so ten bursts cost as much as one.
import { THREE, clamp, col } from './core.js';
import { U } from './render.js';

const N = 7000, { sin, cos, PI, random, hypot: hyp, acos } = Math, pick = l => l[random() * l.length | 0];
export const HUES = ['#ff3a4a', '#ffb43a', '#4affb0', '#5ab4ff', '#d86aff', '#fff0c8', '#ff6ab4', '#8aff4a'];
export class Fire {
  /** c: scene cam snd opt */
  constructor(c) {
    Object.assign(this, c); this.n = 0; this.t = 0; this.up = []; this.late = []; this.lit = []; const g = this.g = new THREE.BufferGeometry(), at = (k, s) => { const a = new THREE.BufferAttribute(new Float32Array(N * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.P = at('position', 3); this.V = at('v', 3); this.C = at('c', 3); this.T = at('q', 4); this.T.array.fill(-99);
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, h: { value: 700 } }, vertexShader: 'attribute vec3 v,c;attribute vec4 q;uniform float t,h;varying vec3 k;void main(){float a=t-q.x,L=abs(q.y),u=a/L;if(u<0.||u>1.){gl_Position=vec4(0.,0.,3.,1.);gl_PointSize=0.;k=vec3(0.);return;}float d=q.w,e=(1.-exp(-d*a))/d;vec3 p=position+v*e;p.y-=(a-e)/d*3.4;float b=pow(1.-u,1.3);if(q.y<0.){float s=fract(sin(dot(position.xz+c.xy,vec2(12.98,78.2))+floor(t*17.))*43758.5);b*=u<.35?.35:step(.62,s)*2.4;}k=c*b;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(q.z*h/max(1.,-m.z),1.5,60.);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,d);gl_FragColor=vec4(k*(a*a*2.2+smoothstep(.35,0.,d)*2.),1.);}' });
    this.m = new THREE.Points(g, this.mat); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; this.scene.add(this.m);
  }
  spark(x, y, z, a, b, c, co, k, life, size, drag, wait = 0) { const i = this.n; this.n = (i + 1) % N; this.P.array.set([x, y, z], i * 3); this.V.array.set([a, b, c], i * 3); this.C.array.set([co[0] * k, co[1] * k, co[2] * k], i * 3); this.T.array.set([this.t + wait, life, size, drag], i * 4); this.lo = Math.min(this.lo ?? i, i); this.hi = Math.max(this.hi ?? i, i); this.end = Math.max(this.end || 0, this.t + wait + Math.abs(life)); }
  /** send one up. k: peony, willow, ring, palm, crackle. big: 1 is the usual size */
  shell(x, z, k = 'peony', o = {}) { const big = o.big || 1, T = o.T || 1.25 + random() * .35, h = o.h || (34 + random() * 14) * (.75 + big * .25); this.up.push({ x, z, y: o.y || .5, k, big, t: 0, T, h, dx: o.dx ?? (random() - .5) * 5, dz: o.dz ?? (random() - .5) * 5, c: o.c || col(pick(HUES)), c2: o.c2 || col(pick(HUES)), done: o.done, quiet: o.quiet }); if (!o.quiet) this.sound('up', x, z, big); }
  burst(s, x, y, z) {
    const { k, big } = s, L = 1 + big * .15, dir = () => { const u = random() * 2 - 1, a = random() * PI * 2, q = Math.sqrt(1 - u * u); return [q * cos(a), u, q * sin(a)]; }, trail = (n, f) => { for (let i = 0; i < n; i++) f(i * .045, 1 - i / n * .8); }; this.lit.push({ x, y, z, c: s.c, t: 0, k: big }); const far = hyp(x - this.cam.position.x, z - this.cam.position.z) > 230, few = far ? .6 : 1;
    if (k === 'willow') { const g = col('#ffc86a'); for (let i = 0; i < 90 * few; i++) { const d = dir(), v = (13 + random() * 9) * big; trail(far ? 2 : 4, (w, b) => this.spark(x, y, z, d[0] * v, d[1] * v + 3, d[2] * v, g, 1.1 * b, 3.4 + random() * .8, .42 * L, .85, w)); } }
    else if (k === 'ring') { const a = random() * PI, b = .5 + random() * .9, n = 54; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const q = i / n * PI * 2, r = j ? 13 : 23, X = cos(q), Y = sin(q) * cos(b), Z = sin(q) * sin(b); trail(2, (w, e) => this.spark(x, y, z, (X * cos(a) - Z * sin(a)) * r * big, Y * r * big + 2, (X * sin(a) + Z * cos(a)) * r * big, j ? s.c2 : s.c, 1.8 * e, 2, .55 * L, 1.25, w)); } }
    else if (k === 'palm') { const g = s.c; for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2 + random() * .2, v = (20 + random() * 3) * big; trail(far ? 4 : 9, (w, b) => this.spark(x, y, z, cos(a) * v, (8 + random() * 2) * big, sin(a) * v, g, 1.9 * b, 2.6, .8 * L, 1, w)); } }
    else if (k === 'crackle') { for (let i = 0; i < 170 * few; i++) { const d = dir(), v = (16 + random() * 12) * big; this.spark(x, y, z, d[0] * v, d[1] * v + 2, d[2] * v, i % 3 ? col('#fff0c8') : s.c, 1.7, -(2.1 + random() * .9), .5 * L, 1.3); } this.late.push({ t: .9, x, z, big, k: 'crack' }); }
    else for (let i = 0; i < 190 * few; i++) { const d = dir(), q = i % 5 < 4 ? 1 : .55, v = (24 + random() * 3) * q * big; trail(far ? 1 : 2, (w, b) => this.spark(x, y, z, d[0] * v, d[1] * v + 2, d[2] * v, q < 1 ? s.c2 : s.c, 1.7 * b, 1.7 + random() * .5, .6 * L, 1.45, w)); }
    for (let i = 0; i < 6; i++) this.spark(x, y, z, 0, 0, 0, [1, 1, 1], 2.6, .16, 4 * big, 1); if (!s.quiet) this.late.push({ t: hyp(x - this.cam.position.x, y - this.cam.position.y, z - this.cam.position.z) / 340, x, z, big, k: 'boom' }); s.done?.(x, y, z);
  }
  /** what it sounds like from where you are */
  sound(k, x, z, big = 1) {
    const s = this.snd; if (!s?.ok) return; const d = hyp(x - this.cam.position.x, z - this.cam.position.z), v = clamp(1.15 - d / 420, .08, 1) * big * (this.inside ? .3 : 1), t = s.c.currentTime; if (k === 'up') { s.kick(t, .3 * v, s.sfx, 120); if (d < 160) { s.noise(t + .03, .9, .1 * v, 'bandpass', 2100, 3, s.sfx, 3600); } return; }
    if (k === 'boom') { s.kick(t, .85 * v, s.sfx, 74); s.noise(t, .5, .55 * v, 'lowpass', d > 200 ? 240 : 620, .7, s.sfx); s.noise(t + .12, 1.5, .24 * v, 'lowpass', 300, .6, s.rev || s.sfx); return; } for (let i = 0; i < 16; i++) s.noise(t + i * .055 + random() * .05, .025, (.16 + random() * .16) * v, 'bandpass', 2600 + random() * 2600, 2.2, s.sfx);
  }
  step(dt, inside = 0) {
    this.t += dt; this.inside = inside; for (let i = this.up.length; i--;) { const s = this.up[i]; s.t += dt; const u = s.t / s.T, e = 1 - (1 - Math.min(1, u)) ** 1.8, x = s.x + s.dx * u, y = s.y + s.h * e, z = s.z + s.dz * u; for (let j = 0; j < 2; j++) this.spark(x, y, z, (random() - .5) * 1.6, -2 - random() * 3, (random() - .5) * 1.6, [1, .72, .4], 1, .3 + random() * .25, .3, 1.4); if (u >= 1) { this.up.splice(i, 1); this.burst(s, x, y, z); } } for (let i = this.late.length; i--;) { const l = this.late[i]; if ((l.t -= dt) <= 0) { this.late.splice(i, 1); this.sound(l.k, l.x, l.z, l.big); } }
    this.m.visible = this.t < (this.end || 0) + .1; if (this.lo !== undefined) { const wrap = this.hi - this.lo > N * .6; for (const [a, s] of [[this.P, 3], [this.V, 3], [this.C, 3], [this.T, 4]]) { if (!wrap) a.addUpdateRange(this.lo * s, (this.hi - this.lo + 1) * s); a.needsUpdate = true; } this.lo = this.hi = undefined; }
    this.mat.uniforms.t.value = this.t; this.mat.uniforms.h.value = innerHeight * .95 * (60 / (this.cam.fov || 60));
    let r = 0, g = 0, b = 0; const c = this.cam.position; for (let i = this.lit.length; i--;) { const l = this.lit[i]; l.t += dt; if (l.t > 1.3) { this.lit.splice(i, 1); continue; } const k = Math.exp(-l.t * 2.6) * l.k / (1 + hyp(l.x - c.x, l.y - c.y, l.z - c.z) ** 2 / 9000) * (this.opt?.calm ? .3 : 1); r += l.c[0] * k; g += l.c[1] * k; b += l.c[2] * k; } if (!inside && (r || g || b)) { const m = Math.min(1, .9 / Math.max(r, g, b, .001)); U.uAT.value.x += r * m * .42; U.uAT.value.y += g * m * .42; U.uAT.value.z += b * m * .42; U.uFC.value.x += r * m * .06; U.uFC.value.y += g * m * .06; U.uFC.value.z += b * m * .06; }
  }
}

/** somebody else's fireworks: a few over the far bank now and again, and the whole river at midnight */
export class Night {
  constructor(c) { Object.assign(this, c); this.wait = 150 + random() * 200; this.q = []; this.h0 = 0; }
  step(dt, me, playing) {
    const h = this.env.hour, wet = this.env.rain > .35; if (playing && !wet) { if (this.h0 && this.h0 < 24 && h >= 24 && h < 24.3) this.show(me); if (!this.q.length && h > 19.5 && (this.wait -= dt) < 0) { this.wait = 260 + random() * 320; const n = 3 + random() * 5 | 0, x = -640 - random() * 120, z = me.z + (random() - .5) * 260, k = pick(['peony', 'willow', 'crackle']); for (let i = 0; i < n; i++) this.q.push({ t: i * (1.1 + random() * 1.6), x: x + random() * 26, z: z + random() * 26, k: random() < .7 ? k : pick(['peony', 'ring']), big: 1 + random() * .5 }); } } this.h0 = h;
    for (let i = this.q.length; i--;) { const s = this.q[i]; if ((s.t -= dt) <= 0) { this.q.splice(i, 1); this.fire.shell(s.x, s.z, s.k, { big: s.big, h: s.h }); if (!this.said || this.fire.t - this.said > 40) { this.said = this.fire.t; this.look?.(); } } }
  }
  show(me) { const z = clamp(me.z, -230, 230); let t = 1; for (let i = 0; i < 46; i++) { const last = i > 33; t += last ? .22 : i % 6 ? .55 + random() * .5 : 1.8; this.q.push({ t, x: -500 + (random() - .5) * 50, z: z + (random() - .5) * 170, k: last ? pick(['willow', 'peony', 'crackle']) : pick(['peony', 'peony', 'ring', 'willow', 'palm', 'crackle']), big: 1.1 + random() * .6, h: 52 + random() * 30 }); } this.ui.toast('You', 'Midnight. Somebody always sets them off over the river at midnight.', 6000); }
}

// Weather. It comes in by itself, a few minutes at a time: clear, wind, rain, a storm with thunder in it, fog off the river.
// In the story it follows the night. In free roam it does what it likes, unless you choose.
import { THREE, clamp, damp, lerp, smooth, rng } from './core.js';
import { U, env } from './render.js';
import { heightAt, kerbAt } from './plan.js';

const { sin, cos, random, PI, hypot } = Math, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** rain, mist (how thick), wind, cloud, and whether there's lightning in it */
export const KIND = {
  clear: { n: 'Clear', rain: 0, mist: 0, wind: .12, cloud: .38 }, windy: { n: 'Windy', rain: 0, mist: 0, wind: .95, cloud: .66 }, drizzle: { n: 'Drizzle', rain: .28, mist: .0016, wind: .2, cloud: .85 },
  rain: { n: 'Rain', rain: .7, mist: .001, wind: .4, cloud: .95 }, storm: { n: 'Thunderstorm', rain: 1, mist: .0012, wind: .85, cloud: 1, bolt: 1 }, fog: { n: 'Fog', rain: 0, mist: .03, wind: .03, cloud: .6 },
};
/** what can come after what */
const NEXT = { clear: ['windy', 'drizzle', 'fog', 'clear'], windy: ['storm', 'rain', 'clear'], drizzle: ['rain', 'clear', 'fog'], rain: ['storm', 'drizzle', 'drizzle'], storm: ['rain', 'drizzle'], fog: ['clear', 'drizzle'] };
/** the story's night, by the hour */
const night = h => h < 20.2 ? 'clear' : h < 20.95 ? 'windy' : h < 21.5 ? 'rain' : h < 23.5 ? 'storm' : h < 24.3 ? 'drizzle' : h < 25.3 ? 'clear' : h < 26.8 ? 'fog' : h < 28.6 ? 'clear' : 'fog';
const pick = a => a[random() * a.length | 0];

export class Weather {
  /** c: S scene cam snd opt fighting() */
  constructor(c) {
    Object.assign(this, c, { k: 'clear', t: 170 + random() * 120, next: pick(NEXT.clear), g: .1, gt: 0, mist: 0, cloud: .5, bolts: [], wait: 9, fl: 0, fp: null, drift: 0 }); this.dir = V3(-.94, 0, .34); this.litter(); this.splash(); this.fork();
  }
  // ================= things in the air =================
  /** leaves, receipts and a plastic bag or two, blown along the street */
  litter() {
    const N = 130, g = new THREE.InstancedBufferGeometry(), s = new Float32Array(N * 4), r = rng(19); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (let i = 0; i < N * 4; i++) s[i] = r(); g.setAttribute('s', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = N;
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uG: { value: 0 } }, vertexShader: `attribute vec4 s;varying vec2 q;varying vec4 c;varying vec3 vW;uniform float uTime,uG;uniform vec4 uWind;uniform vec2 uDrift;
      void main(){float k=step(s.w,(uWind.w-.3)*1.5);vec3 B=vec3(46.,1.,46.);float f=.55+s.y*.7;vec2 o=s.xz*B.xz+uDrift*f+vec2(sin(uTime*(.7+s.y)+s.x*40.),cos(uTime*(.6+s.w)+s.z*40.))*.9;vec2 a=cameraPosition.xz-B.xz*.5;vec2 p=mod(o-a,B.xz)+a;
        float h=pow(s.y,2.6)*5.5,y=uG+.06+h*(.75+.25*sin(uTime*1.3+s.x*20.))+abs(sin(uTime*(2.+s.w*2.)+s.z*30.))*.22*uWind.w;float a1=uTime*(3.+s.x*5.)+s.z*20.,a2=uTime*(2.+s.w*4.)+s.x*20.;
        float w=s.w<.12?.24:s.w<.45?.13:.085;vec3 e=vec3(position.x*w,position.y*w*(s.w<.45?1.3:.6),0.);e=vec3(e.x*cos(a1),e.y*cos(a2)-e.x*sin(a1)*sin(a2),e.y*sin(a2)+e.x*sin(a1)*cos(a2));
        vW=vec3(p.x,y,p.y)+e;q=position.xy;c=vec4(s.w<.12?vec3(.85,.35,.42):s.w<.45?vec3(.8,.78,.7):mix(vec3(.24,.2,.07),vec3(.12,.2,.07),fract(s.x*7.)),s.w<.45?0.:1.);gl_Position=k<.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      fragmentShader: `varying vec2 q;varying vec4 c;varying vec3 vW;uniform sampler2D uLM;uniform vec4 uLMR;uniform vec3 uAT;uniform float uNight;void main(){if(c.a>.5&&length(q*vec2(1.,2.1+q.x))>.5)discard;vec3 l=texture2D(uLM,(vW.xz-uLMR.xy)*uLMR.zw).rgb;l*=l*4.6;l=l/(1.+l*.42);gl_FragColor=vec4(c.rgb*(uAT*1.1+l*uNight*exp(-max(vW.y-2.,0.)/7.)+.03),1.);}` });
    this.L = new THREE.Mesh(g, m); this.L.frustumCulled = false; this.L.layers.set(1); this.L.visible = false; this.scene.add(this.L);
  }
  /** drops breaking on the road round about you */
  splash() {
    const N = this.N = 620, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.A = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.A.setUsage(THREE.DynamicDrawUsage); g.setAttribute('s', this.A); g.instanceCount = N; this.age = new Float32Array(N).map(() => random() * .34);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U }, vertexShader: `attribute vec4 s;varying vec2 q;varying float a;varying vec3 vW;void main(){float t=s.w;vec3 v=cameraPosition-s.xyz;float d=length(v);vec3 e=normalize(vec3(v.z,0.,-v.x));float r=.016+t*.045;vW=s.xyz+e*position.x*r+vec3(0.,position.y*(.022+.07*t*(1.-t)*2.),0.);q=vec2(position.x,position.y);a=(1.-t)*smoothstep(17.,7.,d)*smoothstep(.8,2.,d)*step(0.,t);gl_Position=a<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      fragmentShader: `varying vec2 q;varying float a;varying vec3 vW;uniform sampler2D uLM;uniform vec4 uLMR;uniform vec3 uAT;uniform float uNight;void main(){float x=abs(q.x),w=smoothstep(.16,0.,x)*(1.-q.y)+smoothstep(1.,.2,length(vec2(x,q.y*3.2)))*.7;vec3 l=texture2D(uLM,(vW.xz-uLMR.xy)*uLMR.zw).rgb;l*=l*4.6;l=l/(1.+l*.42);float k=w*a*.3;if(k<.01)discard;gl_FragColor=vec4(uAT*1.5+l*.9*uNight+.05,k);}` });
    this.P = new THREE.Mesh(g, m); this.P.frustumCulled = false; this.P.layers.set(1); this.P.renderOrder = 19; this.P.visible = false; this.scene.add(this.P);
  }
  // ================= lightning =================
  fork() { const g = new THREE.BufferGeometry(); this.bp = new THREE.BufferAttribute(new Float32Array(120 * 12), 3); this.bp.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.bp); this.ba = new THREE.BufferAttribute(new Float32Array(120 * 4), 1); g.setAttribute('a', this.ba); const I = []; for (let i = 0; i < 120; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); g.setIndex(I); this.F = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: 'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;varying float v;void main(){gl_FragColor=vec4(vec3(.72,.8,1.)*k*v,1.);}' })); this.F.frustumCulled = false; this.F.visible = false; this.scene.add(this.F); }
  /** one bolt, from the cloud down behind the roofs */
  draw(a, D) {
    const c = this.cam.position, x0 = c.x + sin(a) * D, z0 = c.z + cos(a) * D, sx = cos(a), sz = -sin(a), P = this.bp.array, A = this.ba.array; let n = 0; const seg = (u0, y0, u1, y1, w, k) => { if (n >= 120) return; const q = n * 12, L = hypot(u1 - u0, y1 - y0) || 1, nx = (y1 - y0) / L * w, ny = -(u1 - u0) / L * w; [[u0 + nx, y0 + ny], [u0 - nx, y0 - ny], [u1 - nx, y1 - ny], [u1 + nx, y1 + ny]].forEach(([u, y], i) => { P[q + i * 3] = x0 + sx * u; P[q + i * 3 + 1] = y; P[q + i * 3 + 2] = z0 + sz * u; A[n * 4 + i] = k; }); n++; };
    const run = (u, y, end, w, k, lean, deep) => { while (y > end) { const s = 9 + random() * 20, u1 = u + (random() - .5) * 26 + lean, y1 = y - s; seg(u, y, u1, y1, w, k); if (deep && random() < .2) run(u1, y1, y1 - 40 - random() * 90, w * .5, k * .45, (random() < .5 ? -1 : 1) * (7 + random() * 9), 0); u = u1; y = y1; } }; run((random() - .5) * 40, D * .62, 0, D * .0022, 1, (random() - .5) * 7, 1);
    for (let i = n * 4; i < 480; i++) A[i] = 0; for (let i = n * 12; i < P.length; i++) P[i] = 0; this.bp.needsUpdate = this.ba.needsUpdate = true;
  }
  strike(near) {
    const a = random() < .7 ? Math.atan2(this.look.x, this.look.z) + (random() - .5) * 1.7 : random() * PI * 2, D = near ? 190 + random() * 80 : 300 + random() * 420, seen = near || random() < .62; if (seen) this.draw(a, D); this.fp = { t: 0, a, D, seen, k: near ? 1 : clamp(1.15 - D / 800, .35, .9), two: random() < .5 }; this.bolts.push({ t: D / 340, v: clamp(1.25 - D / 640, .2, 1), D }); U.uFlash.value.set(sin(a), .32, cos(a), 0);
  }
  /** bright, dark, bright again, then gone. Never more than twice, and gently if you've asked for less movement */
  flash(dt) {
    const f = this.fp; let k = 0; if (f) { f.t += dt; const t = f.t; k = t < .05 ? 1 : t < .12 ? .25 : f.two && t < .3 ? .85 * (1 - (t - .12) / .18) : Math.max(0, .25 * (1 - (t - .12) / .3)); k *= f.k; if (t > .5) this.fp = null; } if (this.opt.calm) k *= .22; this.fl = k; U.uFlash.value.w = k; this.F.visible = !!f?.seen && k > .02; this.F.material.uniforms.k.value = k * 16; const q = k * .55; U.uAT.value.x += q * .62; U.uAT.value.y += q * .74; U.uAT.value.z += q; U.uFC.value.x += q * .14; U.uFC.value.y += q * .17; U.uFC.value.z += q * .24;
    for (let i = this.bolts.length; i--;) { const b = this.bolts[i]; if ((b.t -= dt) <= 0) { this.bolts.splice(i, 1); if (this.S.mode !== 'title') this.snd.thunder?.(b.v * (this.in ? .4 : 1), b.D); } }
  }
  // ================= the clock =================
  /** what it is, and what's coming, in words */
  get name() { return KIND[this.k].n; }
  set(k) { this.S.wx = k || null; if (k) { this.k = k; this.t = 1e9; } else { this.t = 90 + random() * 120; this.next = pick(NEXT[this.k]); } }
  ahead() { if (!this.S.free) { let k = this.k, h = env.hour; for (let i = 0; i < 90 && night(h) === k; i++) h += .1; return [KIND[night(h)].n, 'later tonight']; } if (this.S.wx) return null; const m = Math.max(1, Math.round(this.t / 60)); return [KIND[this.next].n, `in about ${m} minute${m > 1 ? 's' : ''}`]; }
  step(dt, me, look, indoor) {
    const S = this.S, play = !['title', 'load', 'end'].includes(S.mode); this.look = look; this.in = indoor;
    if (!play) this.k = 'clear'; else if (!S.free) { this.k = night(env.hour); if (S.film > 0 || env.rain > .8) this.k = 'storm'; } else if ((this.t -= dt) <= 0) { this.k = this.next; this.next = pick(NEXT[this.k]); this.t = this.k === 'storm' ? 110 + random() * 90 : 150 + random() * 170; }
    const K = KIND[this.k]; if (S.free) env.rain = damp(env.rain, K.rain, .16, dt); if (S.free && K.rain < env.rain && env.rain < .03) env.rain = K.rain;
    const f = this.fighting?.() ? .5 : 1; this.mist = damp(this.mist, K.mist * f, .12, dt); this.cloud = damp(this.cloud, K.cloud, .1, dt); env.cloud = this.cloud; this.im = damp(this.im ?? 1, indoor ? .06 : 1, 4, dt); U.uMist.value = this.mist * this.im; { const c = U.uFC.value, m = clamp(this.mist * this.im / .03, 0, 1), l = (c.x + c.y + c.z) / 3; c.set(lerp(c.x, l * 1.5 + .062, m), lerp(c.y, l * 1.5 + .066, m), lerp(c.z, l * 1.7 + .078, m)); } // fog in a lit city is paler than the sky
    // gusts
    this.gt += dt; const n = .62 + .24 * sin(this.gt * .37) + .14 * sin(this.gt * 1.13 + 2) + .12 * sin(this.gt * .21 + 1); this.g = damp(this.g, clamp(K.wind * n * 1.15, 0, 1), .8, dt); const w = this.g, W = U.uWind.value; W.set(this.dir.x, 0, this.dir.z, w); const v = 1.2 + w * 7; this.dx = (this.dx || 0) + this.dir.x * v * dt; this.dz = (this.dz || 0) + this.dir.z * v * dt; U.uDrift.value.set(this.dx, this.dz);
    const out = !indoor, y = me.room ? me.y : heightAt(me.x, me.z); this.L.visible = out && w > .32; this.L.material.uniforms.uG.value = y; this.drops(dt, out);
    if (K.bolt && env.rain > .55 && play) { if ((this.wait -= dt) <= 0) { this.wait = 7 + random() * 17; this.strike(random() < .1); } } else this.wait = Math.max(this.wait, 5); this.flash(dt);
  }
  drops(dt, out) {
    const on = out && env.rain > .12 && this.opt.q > 0; this.P.visible = on; if (!on) return; const A = this.A.array, c = this.cam.position, n = this.N * clamp(env.rain * 1.15, 0, 1) | 0; for (let i = 0; i < this.N; i++) { if ((this.age[i] += dt) > .34) { if (i >= n) { this.age[i] = .34; A[i * 4 + 3] = -1; continue; } this.age[i] = random() * .05; const r = 1 + Math.sqrt(random()) * 15, a = random() * PI * 2, x = c.x + sin(a) * r, z = c.z + cos(a) * r; A[i * 4] = x; A[i * 4 + 1] = kerbAt(x, z) + .008; A[i * 4 + 2] = z; } A[i * 4 + 3] = this.age[i] / .34; } this.A.needsUpdate = true;
  }
}

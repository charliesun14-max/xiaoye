// What the city thinks of your driving: rubber left on the road, slides, near misses and jumps, added up while you keep it going and lost if you hit something.
import { THREE, clamp, angDiff } from './core.js';
import { U } from './render.js';

const N = 900, hyp = Math.hypot;
/** tyre marks: a long ring of flat pieces, each with the time it was made */
class Marks {
  constructor(scene) {
    const g = this.g = new THREE.BufferGeometry(), at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(N * 4 * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; this.P = at('position', 3); this.T = at('aT', 3); const I = new Uint16Array(N * 6); for (let i = 0; i < N; i++) I.set([0, 2, 1, 1, 2, 3].map(v => v + i * 4), i * 6); g.setIndex(new THREE.BufferAttribute(I, 1)); this.i = 0; this.w = new Map(); this.T.array.fill(-1e6);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uTime: U.uTime, uNoise: U.uNoise },
      vertexShader: 'attribute vec3 aT;varying vec3 t;varying vec3 w;void main(){t=aT;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float uTime;uniform sampler2D uNoise;varying vec3 t;varying vec3 w;void main(){float age=uTime-t.x;float a=t.y*(1.-smoothstep(35.,60.,age))*smoothstep(1.,.6,abs(t.z))*(.62+.5*texture2D(uNoise,w.xz*.9).r)*smoothstep(95.,60.,length(w-cameraPosition));if(a<.01)discard;gl_FragColor=vec4(.012,.012,.016,min(a,.8));}' });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.layers.set(1); this.m.renderOrder = 2; scene.add(this.m);
  }
  /** a wheel is at (x, y, z) going along h; k is how hard it is sliding, 0 to lift it */
  wheel(id, x, y, z, h, k, wd = .09) {
    const l = this.w.get(id); if (k <= .02) { if (l) this.w.delete(id); return; } const cx = Math.cos(h) * wd, cz = -Math.sin(h) * wd, e = [x - cx, y, z - cz, x + cx, y, z + cz, k]; if (!l) { this.w.set(id, e); return; } const d = hyp((l[0] + l[3]) / 2 - x, (l[2] + l[5]) / 2 - z); if (d < .28) return; if (d > 3) { this.w.set(id, e); return; }
    const i = this.i, p = this.P.array, t = this.T.array, T = U.uTime.value; this.i = (i + 1) % N; p.set([l[0], l[1], l[2], l[3], l[4], l[5], e[0], e[1], e[2], e[3], e[4], e[5]], i * 12); t.set([T, l[6], -1, T, l[6], 1, T, k, -1, T, k, 1], i * 12); for (const [A, s] of [[this.P, 12], [this.T, 12]]) { A.addUpdateRange(i * s, s); A.needsUpdate = true; } this.w.set(id, e);
  }
}
const NAME = { drift: 'Slide', near: 'Close one', air: 'Jump', fast: 'Flat out' };
export class Flow {
  constructor(c) { Object.assign(this, c); this.marks = new Marks(this.scene); this.box = document.getElementById('flow'); this.clear(); this.nr = new Map(); this.sum = { drift: 0, near: 0, air: 0 }; this.best = 0; } // S ui snd rider drive traffic scene pay
  clear() { this.pts = 0; this.kinds = new Set(); this.n = 0; this.left = 0; this.last = ''; this.show(); }
  get mult() { return Math.min(6, Math.max(1, this.n)); }
  add(k, p, fresh) { if (fresh || this.last !== k) { this.n++; this.last = k; } this.kinds.add(k); this.pts += p; this.left = 1.9; this.name = NAME[k]; }
  /** you hit something: whatever you'd built up is gone */
  lose() { if (this.pts > 40) { this.box.classList.add('lost'); this.onLose?.(this.pts * this.mult); setTimeout(() => this.box.classList.remove('lost'), 700); } this.pts = 0; this.n = 0; this.last = ''; this.left = 0; this.kinds.clear(); this.dr = 0; this.shown = 0; }
  bank() { const p = Math.round(this.pts * this.mult); if (p >= 50) { const cash = Math.round(p / 12); this.S.style += p; this.pay?.(cash); this.onBank?.(p, [...this.kinds]); if (p > this.best) this.best = p; this.box.classList.remove('won'); void this.box.offsetWidth; this.box.classList.add('won'); this.snd.note?.(660, .12, 0, 'triangle', .22); this.snd.note?.(990, .2, .08, 'triangle', .2); this.won = 1.1; this.text(`+${p.toLocaleString('en-US')}`, ''); } this.pts = 0; this.n = 0; this.last = ''; this.kinds.clear(); }
  text(a, b) { const c = this.box.children; if (this.ta !== a) c[0].textContent = this.ta = a; if (this.tb !== b) c[1].textContent = this.tb = b; }
  show() { const on = this.pts >= 25 || this.won > 0; if (on !== this.vis) this.box.classList.toggle('on', this.vis = on); if (this.pts >= 25) this.text(`${this.name || ''} ${Math.round(this.pts).toLocaleString('en-US')}`, this.mult > 1 ? `x${this.mult}` : ''); }
  step(dt) {
    const S = this.S, r = this.rider, V = r.car, on = S.mode === 'ride' && !S.foot && (!V || V.q.med === 'road') && !this.drive.seq, v = Math.abs(r.v); this.won = Math.max(0, (this.won || 0) - dt); if (!on) { if (this.pts) this.bank(); this.marks.w.clear(); this.show(); return; }
    const sl = Math.abs(angDiff(r.va, r.h)), fly = !!r.fly;
    // rubber
    const k = fly || v < 4 ? 0 : V ? clamp((V.slip || 0) * 1.7 + (V.brk || 0) * .5, 0, .85) : r.drift ? .5 : r.lock ? .5 : 0, s = Math.sin(r.h), c = Math.cos(r.h), y = r.y - (V ? 0 : 0) + .012; if (V) { const x = V.q.w / 2 - V.q.R * .34, z = V.q.ax ? V.q.ax[0] : -.7; for (const e of V.q.two ? [0] : [-1, 1]) this.marks.wheel('b' + e, r.x + e * x * c + z * s, y, r.z - e * x * s + z * c, r.va, k, V.q.l > 6 ? .16 : .1); if (V.brk > .5 && V.q.ax) for (const e of [-1, 1]) this.marks.wheel('f' + e, r.x + e * x * c + V.q.ax[1] * s, y, r.z - e * x * s + V.q.ax[1] * c, r.va, k * .8, .1); else { this.marks.wheel('f-1', 0, 0, 0, 0, 0); this.marks.wheel('f1', 0, 0, 0, 0, 0); } } else this.marks.wheel('s', r.x - s * .62, y, r.z - c * .62, r.va, k, .05);
    // a slide counts while it lasts
    if (!fly && r.drift && v > 7 && sl > .14) { this.dr = (this.dr || 0) + dt; if (this.dr > .25) { this.add('drift', v * Math.min(.9, sl) * dt * 14, this.dr - dt <= .25); this.sum.drift += v * dt; this.onSlide?.(this.dr); } } else this.dr = 0;
    // past somebody else's car with nothing to spare
    if (v > 11 && !fly) for (const o of this.traffic.v) { const dx = o.x - r.x, dz = o.z - r.z; if (dx * dx + dz * dz > 60) continue; const T = S.time; if (T - (this.nr.get(o) || -9) < 3) continue; const h = o.yaw, a = Math.sin(h), b = Math.cos(h), rel = hyp(Math.sin(r.va) * r.v - a * o.v, Math.cos(r.va) * r.v - b * o.v); if (rel < 8.5) continue; const lx = Math.abs(-dx * b + dz * a), lz = Math.abs(-dx * a - dz * b), t = Math.abs(Math.sin(r.h - h)), hw = o.w / 2 + r.w / 2 * (1 - t) + r.l / 2 * t, hl = o.l / 2 + r.l / 2 * (1 - t) + r.w / 2 * t, gap = hyp(Math.max(0, lx - hw), Math.max(0, lz - hl)); if (gap < .95) (this.pend ||= []).push({ o, t: .32, p: 60 + (1 - gap) * 70 + rel * 2 }), this.nr.set(o, T); }
    if (this.pend) { for (const p of this.pend) if ((p.t -= dt) <= 0) { this.add('near', p.p, 1); this.sum.near++; this.onNear?.(); this.snd.whoosh?.(); } this.pend = this.pend.filter(p => p.t > 0); if (this.nr.size > 60) this.nr.clear(); }
    if (this.pts && !(this.dr > .1) && !fly && (this.left -= dt) <= 0) this.bank(); this.show();
  }
  hit(into) { if (into > 3) { this.pend = null; this.lose(); } }
  /** back on the ground after t seconds and d metres */
  landed(t, d) { if (t < .35) return; this.add('air', t * 260 + d * 6, 1); this.sum.air++; this.name = `Jump, ${d.toFixed(0)} m`; this.onAir?.(d, t); }
}

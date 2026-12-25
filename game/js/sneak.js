// Keeping low: crouching, how much noise you make, who can see you, a man taken from behind, and a bottle thrown to make somebody look the other way.
// It works on two kinds of people: the guards in yards.js, and anybody brawl.js has standing about before a fight (they have q.eye, 0 to 1. At 1 they've seen you).
import { THREE, angDiff, clamp, damp } from './core.js';
import { act, base, fall } from './acts.js';
import { blocked, gunGeo } from './guns.js';

const { sin, cos, PI, hypot: hyp, atan2, min, max, abs } = Math, pick = a => a[Math.random() * a.length | 0];
const STEP = 1.12, HOLD = 1.32, DONE = 2.05; // how far one crouched stride goes, when he stops struggling, when he's on the ground

/** the mark over somebody's head: an outline that fills up as he works out that you're there */
class Eyes {
  constructor(scene, cam) {
    this.cam = cam; this.g = new THREE.PlaneGeometry(.34, .34); this.l = Array.from({ length: 12 }, () => {
      const m = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { k: { value: 0 }, a: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k,a;varying vec2 v;void main(){float d=abs(v.x)*1.25+abs(v.y);float o=smoothstep(.98,.9,d);float i=smoothstep(.72,.64,d);float f=step(v.y*.5+.5,mix(.12,.88,k));vec3 c=k<.45?mix(vec3(1.),vec3(1.,.82,.2),k/.45):mix(vec3(1.,.72,.1),vec3(1.,.12,.12),clamp((k-.45)/.4,0.,1.));float q=o*(1.-i)+i*(f*.95+(1.-f)*.28);vec3 h=mix(vec3(.03,.02,.05),c,o*(1.-i)+i*f);if(q*a<.01)discard;gl_FragColor=vec4(h,q*a);}' })); m.visible = false; m.layers.set(1); m.renderOrder = 12; m.frustumCulled = false; scene.add(m); return m;
    });
  }
  /** l: people. low: you're crouching, so it's worth showing where everybody is */
  draw(l, low, f, dt) { let n = 0; for (const q of l) { if (n >= this.l.length) break; const d = hyp(q.x - f.x, q.z - f.z), k = q.eye || 0, want = k > .02 ? 1 : low && d < 34 ? .5 : 0; q.ea = damp(q.ea || 0, want, 9, dt); if (q.ea < .02) continue; const m = this.l[n++], s = clamp(this.cam.position.distanceTo(m.position) / 9, .8, 2.6) * (1 + (k > .45 ? .18 : 0)); m.visible = true; m.position.set(q.x, (q.y || 0) + 2.08 + s * .1, q.z); m.scale.setScalar(s); m.quaternion.copy(this.cam.quaternion); m.material.uniforms.k.value = k; m.material.uniforms.a.value = q.ea * clamp((46 - d) / 10, 0, 1); } for (; n < this.l.length; n++) this.l[n].visible = false; }
}

export class Sneak {
  /** c: S ui snd scene cam mats inp walk brawl chaser law weather help say bits record() */
  constructor(c) { Object.assign(this, c); this.f = c.walk.foot; this.eyes = new Eyes(this.scene, this.cam); this.kill = null; this.lamps = []; this.also = []; this.men = () => []; this.fly = null; this.n = 5; this.cd = 0; this.soft = 1; this.b0 = document.body.classList; }
  // ================= you =================
  get able() { const f = this.f, S = this.S; return S.foot && S.mode === 'ride' && !(S.film > 0) && !f.armed && !f.wet && !f.air && !f.kd && !f.on2 && !f.top && !f.room?.lift && !this.brawl.on && !this.brawl.loose && !(S.phone && !f.low); }
  /** C, or the button on the glass */
  press() { const f = this.f; if (this.kill || f.ice) return true; if (f.low) { this.stand(); return true; } if (!this.able || f.lp) return false; f.low = 1; this.snd.stroke?.(.12); if (!this.S.tipLow) { this.S.tipLow = 1; this.help('You\'re down low, and quiet. Stay out of the light and get behind them. Q throws a bottle. C to stand up.', 'You\'re down low, and quiet. Stay out of the light and get behind them. Throw makes them look the other way.'); } return true; }
  stand() { const f = this.f; if (!f.low) return; f.low = 0; if (f.m.A?.base === 'prowl' || f.m.A?.base === 'crouch') base(f.m, null); }
  /** how far off they can hear you */
  noise() { const f = this.f, v = f.real || 0; if (this.kill) return 1.2; return (f.low ? v > 2.6 ? 4.6 : v > .3 ? 1.1 : 0 : v > 5 ? 11 : v > .5 ? 5 : 0) * this.soft; }
  /** standing under a lamp? 0 to 1 */
  lit() { const f = this.f; let b = 0; for (const [x, z, r] of this.lamps) { const d = hyp(x - f.x, z - f.z); if (d < r) b = max(b, 1 - d / r); } return min(1, b * 1.8); }
  /** how fast somebody at q is working out that you're there, for each second. Nothing if he can't see or hear you */
  rate(q) {
    const f = this.f, dx = f.x - q.x, dz = f.z - q.z, d = hyp(dx, dz); if (d > 24 || abs((q.y ?? f.y) - f.y) > 2.4 || (q.R || null) !== (f.room && !f.room.street ? f.room : null)) return 0; const low = f.low, R = (low ? 8.2 : 14.5) * (1 + .4 * this.lit()) * (this.weather?.thick?.() || 1), a = abs(angDiff(q.yaw, atan2(dx, dz))); let r = 0;
    if (d < R && a < (d < 2.6 ? 1.35 : .92) && !blocked(q.x, q.z, 1.62, f.x, f.z, low ? .95 : 1.6, q.R || null)) r = .3 + (1 - d / R) * (low ? 1.9 : 3.4); q.sees = r > 0; const n = this.noise(); if (d < n) r = max(r, .25 + .55 * (1 - d / n)); return this.eats?.has('c') ? r * .75 : r;
  }
  // ================= taking somebody from behind =================
  /** who's near enough, with his back to you, and hasn't seen you */
  target() {
    const f = this.f; let b = null, bd = 1.5; for (const q of this.all()) { if (q.boss || q.held || q.out || (q.eye || 0) >= 1) continue; const dx = q.x - f.x, dz = q.z - f.z, d = hyp(dx, dz); if (d > bd || abs((q.y ?? f.y) - f.y) > .6) continue; const a = atan2(dx, dz); if (abs(angDiff(q.yaw, a)) > 1.1 || abs(angDiff(f.h, a)) > 1.5 || blocked(f.x, f.z, 1, q.x, q.z, 1, q.R || null)) continue; bd = d; b = q; } return b;
  }
  /** everybody who could notice you just now */
  all() { const B = this.brawl, l = this.men().filter(q => !q.out); if (B.o && !B.on && !B.loose && !B.lost && !B.src?.spar && !B.won) for (const q of B.up) { q.R = B.o.R || null; l.push(q); } return l; }
  action() { if (this.kill || !this.able) return null; const T = this.target(); return T ? { id: 'quiet', T, x: T.x, z: T.z, d: 0, hot: 1 } : null; }
  text() { return 'Take him down quietly'; }
  do(a) { const f = this.f; f.low = 1; f.auto = null; this.kill = this.grip(f, a.T); }
  /** one of yours does it (posse.js). Gives back something whose done says when */
  take(q, T) { const f = { m: q.m, v: 0, get x() { return q.x; }, set x(n) { q.x = n; }, get z() { return q.z; }, set z(n) { q.z = n; }, get h() { return q.yaw; }, set h(n) { q.yaw = n; } }, K = this.grip(f, T); this.also.push(K); return K; }
  grip(f, T) { f.v = 0; const K = { T, f, t: 0, x: f.x, z: f.z, h: T.yaw, s: 0 }; T.held = 1; T.path = null; T.v = 0; T.vx = T.vz = 0; T.fd = -1; T.tilt = 0; if (T.hp !== undefined) { T.hp = 0; T.st = 'taken'; } act(f.m, 'choke'); act(T.m, 'choked', { T: 1.95 }); this.snd.whoosh?.(); this.snd.stroke?.(.3); return K; }
  /** the two of you, for as long as it takes */
  hold(dt, K = this.kill) {
    const T = K.T, f = K.f, t = K.t += dt, sx = sin(K.h), sz = cos(K.h), in1 = min(1, t / .2), e = in1 * in1 * (3 - 2 * in1), g = clamp((t - HOLD) / (DONE - HOLD), 0, 1), back = .31 + .5 * g * g * (3 - 2 * g); if (K.ox === undefined) { K.ox = T.x; K.oz = T.z; } const X = T.x - sx * back, Z = T.z - sz * back; f.x += (X - f.x) * (in1 < 1 ? e : 1); f.z += (Z - f.z) * (in1 < 1 ? e : 1); f.h += angDiff(f.h, K.h) * min(1, dt * 16); f.v = 0; T.yaw = K.h;
    if (!K.s && t > .5) { K.s = 1; this.snd.stroke?.(.2); } if (K.s === 1 && t > DONE - .26) { K.s = 2; fall(T.m, -1); } if (g > 0) { T.tilt = 1.52 * g * g * (3 - 2 * g); }
    if (t >= DONE) { T.tilt = 1.52; T.held = 0; T.out = 1; K.done = 1; if (this.kill === K) { this.kill = null; this.record?.()?.add('quiet'); } this.snd.thud?.(.35); if (T.hp !== undefined) { T.st = 'down'; T.dead = 1; T.t = 2; const B = this.brawl; if (!B.up.length && B.o) { B.o.waves = []; B.won = .9; } } T.onOut?.(); }
  }
  // ================= people waiting for a fight =================
  /** brawl.js asks: they're near enough to start, but have they noticed? true: not yet */
  hush(dt) {
    const B = this.brawl; if (this.kill || this.also.length) return true; if (!this.f.low) { for (const q of B.up) q.eye = 0; return false; } let hot = 0; for (const q of B.up) { q.R = B.o.R || null; q.h0 ??= q.yaw; const r = this.rate(q); q.eye = clamp((q.eye || 0) + dt * (r || -.22), 0, 1); if (q.look > 0) { q.look -= dt; q.yaw += angDiff(q.yaw, q.la) * min(1, dt * 4); } else if (q.eye > .4) q.yaw += angDiff(q.yaw, atan2(this.f.x - q.x, this.f.z - q.z)) * min(1, dt * 2); else q.yaw += angDiff(q.yaw, q.h0 + sin((this.sw = (this.sw || 0) + dt * .12) * 3 + q.want * 5) * .9) * min(1, dt * 1.4); if (q.eye >= 1) hot = 1; } if (hot) { this.snd.drum?.(); this.stand(); } return !hot;
  }
  // ================= something to make them look the other way =================
  toss() {
    const f = this.f; if (!f.low || this.kill || this.fly || this.cd > 0) return false; if (this.n < 1) { this.ui.pop('Nothing left to throw'); return true; } this.n--; this.cd = 1; act(f.m, 'throw'); const y = f.yaw; let L = 11; for (let d = 1.2; d <= 11; d += .4) if (blocked(f.x + sin(y) * (d - .5), f.z + cos(y) * (d - .5), 1.5, f.x + sin(y) * (d + .1), f.z + cos(y) * (d + .1), 1.3, f.room || null)) { L = max(1, d - .5); break; }
    f.h = y; const m = new THREE.Mesh(gunGeo('bottle'), this.mats.c); this.scene.add(m); m.visible = false; this.fly = { m, t: -.42, T: .35 + L * .045, a: [f.x, f.y + 1.35, f.z], b: [f.x + sin(y) * L, f.y + .05, f.z + cos(y) * L] }; this.ui.pop(this.n ? `${this.n} left` : 'That was the last one'); return true;
  }
  toss1(dt) {
    const q = this.fly; q.t += dt; if (q.t < 0) return; const u = min(1, q.t / q.T), [x0, y0, z0] = q.a, [x1, y1, z1] = q.b; q.m.visible = true; q.m.position.set(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sin(u * PI) * 1.3, z0 + (z1 - z0) * u); q.m.rotation.set(u * 13, this.f.yaw, 0, 'YXZ'); if (u < 1) return;
    this.scene.remove(q.m); this.fly = null; this.snd.smash?.(.5); this.snd.clack?.(); this.bits?.(x1, y1 + .1, z1, 9, [.25, .6, .4]); this.heard(x1, z1, 10.5);
  }
  /** a noise somewhere: whoever's near goes to look */
  heard(x, z, r) { for (const q of this.all()) { if (hyp(q.x - x, q.z - z) > r || (q.eye || 0) >= 1) continue; if (q.hear) q.hear(x, z); else { q.la = atan2(x - q.x, z - q.z); q.look = 4.5; } } }
  // ================= every frame =================
  step(dt) {
    const f = this.f, S = this.S; this.cd = max(0, this.cd - dt); if (f.low && !this.kill && (!this.able || f.lp)) this.stand(); if (this.fly) this.toss1(dt); if (this.kill) this.hold(dt); if (this.also.length) { for (const K of this.also) this.hold(dt, K); this.also = this.also.filter(K => !K.done); }
    if (f.low) { const go = !this.kill && (f.real || 0) > .15; base(f.m, go ? 'prowl' : 'crouch'); if (go) f.m.A.bt = (f.m.A.bt + f.real * dt / STEP) % 1; }
    const l = S.foot && S.mode === 'ride' ? this.all() : [], near = l.some(q => hyp(q.x - f.x, q.z - f.z) < 34); this.eyes.draw(l, f.low, f, dt); const c = `${f.low ? 1 : 0}${near && this.able ? 1 : 0}`; if (c !== this.cls) { this.cls = c; this.b0.toggle('low', !!f.low); this.b0.toggle('lurk', !!f.low || c[1] === '1'); }
    if (near && !f.low && this.able && !S.tipLurk && this.brawl.o && !this.brawl.on) { S.tipLurk = 1; this.help('They haven\'t seen you. C to crouch, and you can get behind them.', 'They haven\'t seen you. Tap Sneak, and you can get behind them.'); }
  }
  off() { this.stand(); if (this.kill) { this.kill.T.held = 0; this.kill = null; } for (const K of this.also) { K.T.held = 0; K.done = 1; } this.also = []; if (this.fly) { this.scene.remove(this.fly.m); this.fly = null; } this.b0.remove('low', 'lurk'); this.cls = ''; }
}

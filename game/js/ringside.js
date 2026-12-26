// The Iron Cloth, as far as it moves: two people boxing when you aren't, you against whoever is on the card, the count, the crowd, the bets.
// Your own fight goes through brawl.js and melee.js with o.ring set to this. They ask here what your opponent does next (mind), whether a blow lands (turn), and what happens when somebody goes down (felled, down).
// Everything is in room space (millplan.js), measured from the middle of the ring: u along the front, v towards the street.
import { THREE, GB, col, clamp, damp, angDiff } from './core.js';
import { ACTS, motion as A, act, base, fall, rise, struck, idle, rest } from './acts.js';
import { hand } from './pose.js';
import { Actor } from './actors.js';
import { person } from './models.js';
import { stands } from './stands.js';
import { blobs } from './sportkit.js';
import { solid } from './plan.js';
import { past } from './chapters.js';
import { canvasTex, FONT } from './paint.js';
import { papers, PAPERS } from './papers.js';
import { SHINY } from './kit.js';
import { CARE } from './lean.js';
import { money } from './ui.js';
import { U } from './render.js';
import { MILL, RING, CORNER, WAY, SEATS, BOOTH } from './millplan.js';
import { CARD, REST, OPEN, OPENL, OPENW, RUAN, WU, STY } from './ringtext.js';

const { sin, cos, PI, hypot: hyp, atan2, min, max, abs, random } = Math, pick = a => a[random() * a.length | 0], rnd = (a, b) => a + random() * (b - a), H = RING.h - .36, NOTES = 26, TEN = .95;
/** hands up, one foot in front of the other */
const UP = { d: -1.02, de: -2.28, do: -.05, o: -1.3, oe: -2.0, oo: -.1, b: .16, n: .14, tw: .26 }, FEET = { h1: .12, k1: .32, h2: -.34, k2: .42 }, IN = { h1: .3, k1: .18, h2: -.5, k2: .5 }, box = (o = {}) => ({ ...UP, ...FEET, ...o });
Object.assign(ACTS, {
  mitt: A(1.05, [[0, box()], [.25, box({ d: -1.1, o: -1.22, k1: .42, k2: .54, b: .2, t: .06 })], [.5, box()], [.75, box({ d: -.98, o: -1.36, k1: .4, k2: .52, b: .19, t: -.06 })], [1, box()]], { loop: 1, war: 1 }),
  mittw: A(.46, [[0, box({ h1: .24, k1: .22, h2: -.42, k2: .4 })], [.25, box({ h1: .02, k1: .62, h2: -.2, k2: .4 })], [.5, box({ h1: -.06, k1: .36, h2: -.16, k2: .32 })], [.75, box({ h1: .14, k1: .3, h2: -.4, k2: .78 })], [1, box({ h1: .24, k1: .22, h2: -.42, k2: .4 })]], { loop: 1, war: 1 }),
  gloved: A(2.6, [0, .5, 1].map((t, i) => [t, { d: -.34 - (i % 2) * .1, de: -.95, do: .12, o: -.34 + (i % 2) * .06, oe: -.95, oo: .12 }]), { loop: 1 }),
  rcock: A(.5, [[0, box()], [.75, box({ d: -.55, de: -2.35, do: .34, tw: -.34, b: -.02, k1: .5, k2: .5 })], [1, box({ d: -.5, de: -2.3, do: .36, tw: -.4, b: -.02, k1: .52, k2: .52 })]], { war: 1 }),
  rjabL: A(.3, [[0, box()], [.42, box({ ...IN, o: -1.6, oe: -.06, oo: -.04, tw: -.2, b: .2 })], [.6, box({ ...IN, o: -1.6, oe: -.1, oo: -.04, tw: -.18, b: .2 })], [1, box()]], { war: 1 }),
  rjabR: A(.32, [[0, box()], [.42, box({ ...IN, d: -1.62, de: -.05, do: -.05, tw: .82, b: .24 })], [.6, box({ ...IN, d: -1.6, de: -.12, do: -.05, tw: .78, b: .24 })], [1, box()]], { war: 1 }),
  rboot: A(.42, [[0, box()], [.26, box({ h1: -1.5, k1: 1.7, h2: .06, k2: .22, b: -.1 })], [.46, box({ h1: -1.72, k1: .1, h2: .16, k2: .1, b: -.42, d: -.5, de: -1.7, do: .4 })], [.62, box({ h1: -1.6, k1: .35, h2: .14, k2: .14, b: -.32, d: -.6 })], [1, box()]], { war: 1 }),
});
const EL = [.2, 1.09, 0], HT = new THREE.Quaternion(0, 1, 0, 0); // the elbow, and half a turn
/** a glove, along the arm: the fist, the thumb, and a cuff with a line of light round it */
function mitten(c) { const g = new GB(), C = col(c), e = c[3] === 'b' ? .34 : .2; g.ball(0, .015, .006, .088, C, e, undefined, 1.12, 14); g.ball(.062, -.012, .03, .036, C, e, undefined, 1.3, 9); g.cyl(0, -.145, -.05, 0, .056, .064, 14, C, .06, undefined); g.cyl(0, -.118, -.098, 0, .067, .067, 14, col('#fff4e0'), 1.5); return g.build().scale(1.1, 1.1, 1.1); }

export class Ringside {
  /** c: S ui snd scene mats walk inner inp pad brawl law jobs posse save record world say(key, tap) */
  constructor(c) {
    Object.assign(this, c); this.R = this.inner.list.find(r => r.key === 'cnmill'); this.foot = this.walk.foot; this.far = 0; this.ph = 'rest'; this.t = 2; this.men = []; this.boxes = []; this.tip = 0; if (!this.R) return; const R = this.R, D = MILL.door;
    { const [x0, z0] = this.inner.world(R, D.a, .3), [x1, z1] = this.inner.world(R, D.b, -.1); this.bar = solid(min(x0, x1), min(z0, z1), max(x0, x1), max(z0, z1), 4); const g = new GB(), m = (D.a + D.b) / 2, W = D.b - D.a; for (let i = 0; i < 17; i++) { g.cube(m, .1 + i * .205, .16, W, .16, .05, col('#59636a'), 0, [SHINY, 0]); g.cube(m, .1 + i * .205 + .1, .13, W, .05, .04, col('#2f363b'), 0, [SHINY, 0]); } g.cube(m, .06, .2, W, .12, .08, col('#c89a2a'), 0, [SHINY, 0]); this.shut = this.place(new THREE.Mesh(g.build(), this.mats.c)); this.scene.add(this.shut); }
    { const [x, z] = this.inner.world(R, (D.a + D.b) / 2 - .3, .62), P = PAPERS.splice(0); PAPERS.push([x, R.fy + 5.05, z, R.nx, R.nz, 4.6, .86, 'b9', 0, 1.7]); this.name = papers(this.scene); PAPERS.length = 0; PAPERS.push(...P); }
    const e = this.el = document.createElement('section'); e.id = 'ring'; e.innerHTML = '<b></b><u><i></i></u><strong></strong><span></span><em><i></i></em>'; document.body.append(e); this.door();
  }
  get rec() { const d = this.S.deck ||= {}; return d.mill ||= { n: 0, w: 0, l: 0 }; }
  /** in the story nobody gets in here until the people who are locked up in it have been let out */
  get open() { const F = this.S.fam; return !!(this.S.free || !F || F.free || F.ph >= 1 && past(F, 'minutes')); }
  door() { const o = this.open; if (o === this.was) return; this.was = o; this.bar.h = o ? .05 : 4; this.shut.visible = !o; this.name.visible = o; }
  /** you walked up to it before it opened */
  knock(dt) { const f = this.foot, [x, z] = this.inner.world(this.R, 29.3, .6), d = hyp(f.x - x, f.z - z); if (d > 6) this.kn = 0; if (this.kn || d > 1.9 || !this.S.foot || this.S.mode !== 'ride' || this.jobs().fighting) return; this.kn = 1; this.snd.thud(.4); this.ui.toast('You', 'It\'s locked, and I can hear people shouting numbers on the other side. I\'ll come back later.', 5200); }
  /** are you in the middle of a fight here, or about to be */
  get mine() { return ['call', 'wait', 'toll', 'bout', 'over'].includes(this.ph); }
  // ================= places =================
  place(o) { const R = this.R; o.position.set(R.x, R.fy, R.z); o.rotation.y = R.yaw; return o; }
  /** from the middle of the ring to the world, and back */
  at(u, v) { return this.inner.world(this.R, RING.x + u, RING.z + v); }
  uv(x, z) { const R = this.R, dx = x - R.x, dz = z - R.z; return [dx * R.tx + dz * R.tz - RING.x, dx * R.nx + dz * R.nz - RING.z]; }
  inside(o, m = 0) { const [u, v] = this.uv(o.x, o.z); return abs(u) < RING.h - m && abs(v) < RING.h - m; }
  /** keep somebody between the ropes. True if they were at them */
  keep(o) { const [u, v] = this.uv(o.x, o.z), a = clamp(u, -H, H), b = clamp(v, -H, H); if (a === u && b === v) return false; [o.x, o.z] = this.at(a, b); return true; }
  yaw(h) { return this.R.yaw + h; }
  // ================= building it, a piece a frame =================
  plan() {
    const g = this.g0 = this.place(new THREE.Group()), B = this.R.built; this.mat = B.mat; return [
      () => { const f = this.fans = stands(SEATS, { full: CARE > 1 ? .5 : .86, a: '#ffb44a', b: '#ff2438', to: [RING.x, 3, RING.z], step: .56, seats: 0, seed: 31 }), u = f.fans.uniforms; u.uAm.value.set(.09, .06, .06); u.uKey.value.set(.62, .54, .46); u.uBack.value.set(.2, .05, .04); g.add(f); },
      () => { const q = new GB(), G = RING.gate; for (const [i, y] of [.5, .85, 1.2].entries()) q.limb([0, y, 0], [G * 2 - .05, y, 0], .021, .021, col(i === 1 ? '#f3efe6' : i ? '#ffb44a' : '#ff2438'), 2.1); q.limb([.34, .5, 0], [.34, 1.2, 0], .014, .014, col('#8b949b')); q.limb([G * 2 - .4, .5, 0], [G * 2 - .4, 1.2, 0], .014, .014, col('#8b949b')); this.gate = new THREE.Mesh(q.build(), B.mat); this.gate.position.set(RING.x - G, 0, RING.z + RING.h); g.add(this.gate); this.gk = this.gk ?? 0; },
      () => { this.gl = ['#d8202f', '#ffb21f'].map(c => { const m = new THREE.InstancedMesh(mitten(c), this.mats.c, 8); m.frustumCulled = false; m.count = 0; this.scene.add(m); return m; }); },
      () => { this.bl = blobs(6, g, .052); const q = new THREE.PlaneGeometry(.155, .077).rotateX(-PI / 2), m = this.notes = new THREE.InstancedMesh(q, new THREE.MeshBasicMaterial({ color: '#c06a72', side: THREE.DoubleSide }), NOTES); m.frustumCulled = false; m.count = 0; this.nl = []; g.add(m); },
      () => { const c = this.cv = document.createElement('canvas'); c.width = 512; c.height = 256; this.tex = canvasTex(c, { srgb: true }); const m = new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }); m.color.setScalar(1.35); this.key = ''; const k = new THREE.Group(), q = new GB(); k.position.set(RING.x, 5.75, RING.z); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.25), m), a = i * PI / 2; p.position.set(sin(a) * 1.285, 0, cos(a) * 1.285); p.rotation.y = a; k.add(p); } q.cube(0, 0, 0, 2.54, 1.36, 2.54, col('#101216'), 0, [SHINY, 0]); for (const y of [.71, -.71]) for (const s of [-1, 1]) { const c = col(y > 0 ? '#ffb44a' : '#ff2438'); q.cube(0, y, s * 1.3, 2.66, .06, .06, c, 2.4); q.cube(s * 1.3, y, 0, .06, .06, 2.54, c, 2.4); } for (const s of [-1, 1]) q.cube(s * .9, 1.0, 0, .04, .62, .04, col('#8b949b')); k.add(new THREE.Mesh(q.build(), B.mat)); g.add(k); this.led = m; },
    ];
  }
  away() {
    if (!this.g0) return; for (const a of this.men) this.drop1(a); this.men = []; this.scene.remove(this.g0, ...(this.gl || [])); for (const m of this.gl || []) { m.geometry.dispose(); m.dispose(); } this.gl = null; if (this.up1) { this.foot.boxing = 0; this.bag(0); base(this.foot.m, null); this.up1 = 0; } this.vk = 0; this.vc = null; this.g0.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== this.mat) o.material.dispose?.(); } }); this.tex?.dispose(); this.g = this.g0 = this.todo = this.mat = null; this.hold(false); this.ph = 'rest'; this.t = 1; this.pr = null; this.cnt = null; this.roar(0);
  }
  drop1(a) { base(a.m, null); rest(a.m); const m = a.m.material; a.off(); m.dispose?.(); }
  /** the way in is shut, or it isn't */
  hold(on) { const B = this.R.built?.boxes; if (this.gb && (!on || this.gB !== B)) { const i = this.gB.indexOf(this.gb); if (i >= 0) this.gB.splice(i, 1); this.gb = null; } if (on && !this.gb && B) { const [x0, z0] = this.at(-RING.gate, RING.h - .07), [x1, z1] = this.at(RING.gate, RING.h + .07); this.gB = B; B.push(this.gb = { x0: min(x0, x1), x1: max(x0, x1), z0: min(z0, z1), z1: max(z0, z1), h: 1.25, y: 0 }); } this.shutg = on ? 1 : 0; }
  // ================= sound =================
  bell(n = 1) { const s = this.snd; for (let i = 0; i < n; i++) { const w = i * .34; s.note(1180, 1.1, w, 'triangle', .5); s.note(1768, .8, w, 'sine', .3); s.note(2650, .5, w, 'sine', .2); } }
  roar(v) {
    const s = this.snd; if (!s.ok || !s.nb) return; if (!this.rn) { if (!v) return; const c = s.c, mk = (f, q, r) => { const o = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); o.buffer = s.nb; o.loop = true; o.playbackRate.value = r; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; o.connect(b); b.connect(g); g.connect(s.sfx); o.start(0, random()); return g.gain; }; this.rn = [mk(480, .8, .8), mk(1080, .9, 1)]; }
    const h = this.fans?.heat || 0, t = s.c.currentTime, w = 1 + .2 * sin(U.uTime.value * 1.9) + .1 * sin(U.uTime.value * 4.7); [.03 + h * .15, .008 + h * .12].forEach((k, i) => this.rn[i].setTargetAtTime(k * w * v, t, .18));
  }
  near1() { const f = this.foot, [x, z] = this.at(0, 0); return clamp(1.25 - hyp(f.x - x, f.z - z) / 20, .12, 1); }
  // ================= every frame =================
  step(dt) {
    if (!this.R) return; this.door(); if (!this.open) this.knock(dt); const R = this.R, B = R.built, f = this.foot, near = this.S.foot && (f.room === R || hyp(f.x - R.x - R.tx * 29, f.z - R.z - R.tz * 29) < 16); if (this.g0 && (!B || B.mat !== this.mat)) this.quit();
    if (!B || !near || !this.open) { this.far += dt; this.roar(0); if (this.far > 4 && this.mine && this.ph !== 'over') { this.ui.toast('Ruan Mei', RUAN.leave, 5200); this.quit(); } if (this.g0 && (!B || this.far > 5)) this.quit(); this.settle(); return; } this.far = 0;
    if (!this.g) { this.todo ||= this.plan(); this.todo.shift()?.(); if (this.todo.length) return; this.g = this.g0; this.scene.add(this.g); this.hold(!!this.shutg); } this.g.visible = this.inner.live.has(R);
    this.t -= dt; this[this.ph](dt); this.fans.step(dt, this.ph === 'amb' || this.ph === 'bout' ? .16 : .02); this.roar(f.room === R ? 1 : .35); this.gk = damp(this.gk, this.shutg, 6, dt); this.gate.rotation.y = (1 - this.gk) * 1.75 * -1; this.paper(dt); this.paint();
    this.bl.start(); const put = (x, z, k = .5, w = .32) => { const [u, v] = this.uv(x, z); this.bl.put(u + RING.x, v + RING.z, w, w, 0, k); }; for (const a of this.men) { if (a.m.visible) put(a.x, a.z, .5, a.tilt > .8 ? .55 : .32); a.m.visible = a.hid ? false : this.g.visible; } if (this.e) put(this.e.x, this.e.z, .5, this.e.tilt > .8 ? .55 : .32); if (f.room === R && this.inside(f, -1)) put(f.x, f.z); this.bl.end();
  }
  /** gloves on everybody who's here to use them, and on you once the gate's shut */
  hands(dt) {
    const f = this.foot, on = ['toll', 'bout'].includes(this.ph) || this.ph === 'over' && this.t > .6, n = [0, 0], P = this.pa ||= new THREE.Vector3(), D = this.pd ||= new THREE.Vector3(), Y = this.py ||= new THREE.Vector3(0, 1, 0), Q = this.pq ||= new THREE.Quaternion(), S = this.ps ||= new THREE.Vector3(), M = this.pm ||= new THREE.Matrix4(); if (on !== !!this.up1) { f.boxing = this.up1 = on ? 1 : 0; this.bag(on); base(f.m, on ? 'mitt' : null); } else if (on && !f.kd && !f.m.A?.base) base(f.m, 'mitt'); this.gs = damp(this.gs || 0, on ? 1 : 0, 9, dt);
    const put = (m, c, k) => { const V = m.A?.V; if (!V || !m.visible) return; m.updateMatrixWorld(); for (const s of [0, 1]) { const h = hand(V, s); P.set(...h); const e = hand(V, s, V[15], EL); D.set(...h).sub(S.set(...e)).normalize(); Q.setFromUnitVectors(Y, D); if (s) Q.multiply(HT); P.addScaledVector(D, .035); if (n[c] < 8) this.gl[c].setMatrixAt(n[c]++, M.compose(P, Q, S.setScalar(k)).premultiply(m.matrixWorld)); } };
    for (const a of this.men) if (!a.hid) put(a.m, a.cr, 1); if (this.e) put(this.e.m, 0, 1); if (this.gs > .03 && !f.fp) put(f.m, 1, this.gs); this.gl.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; });
  }
  /** the backpack stays with Ruan while you're in there */
  bag(on) { const f = this.foot; if (on ? f.look.pack : this.bg) { const c = on ? 0 : this.bg; this.bg = on ? f.look.pack : 0; f.dress({ pack: c }); } }
  /** what somebody's body is doing while they box */
  stance(q) { if (q.hp > 0 && !['fly', 'floor', 'up', 'held'].includes(q.st)) base(q.m, hyp(q.gx || 0, q.gz || 0) > .7 && q.st !== 'run' ? 'mittw' : 'mitt'); }
  /** in the ring the camera's over your shoulder, high enough to see both of you, and it goes round with them. main.js, after everything else that moves the camera */
  view(dt, cam) {
    if (this.g) this.hands(dt); // last of all, or the gloves are a step behind the hands
    const f = this.foot, on = this.g && ['toll', 'bout', 'over'].includes(this.ph) && f.room === this.R && !f.fp && this.S.mode === 'ride' && (this.e || this.foe) ? 1 : 0; this.vk = clamp((this.vk || 0) + (on ? dt / .9 : -dt / .7), 0, 1); if (!this.vk) { this.vc = null; return; }
    const o = this.e || this.foe, C = this.vc ||= { a: f.yaw, off: 0, set: null, x: f.x, z: f.z, dn: 0, d: 1.5, ox: f.x + sin(f.yaw) * 2, oz: f.z + cos(f.yaw) * 2 }; if (on && o) { const q = 1 - Math.exp(-dt * 7); C.ox += (o.x - C.ox) * q; C.oz += (o.z - C.oz) * q; }
    if (C.set !== null) { if (f.dragged) C.off = clamp(C.off + angDiff(C.set, f.yaw), -1.5, 1.5); } f.dragged = 0; C.off *= Math.exp(-dt * .7); const q = 1 - Math.exp(-dt * 10); C.x += (f.x - C.x) * q; C.z += (f.z - C.z) * q; C.dn = damp(C.dn, this.lying ? 1 : 0, 3, dt); const dx = C.ox - C.x, dz = C.oz - C.z, d = hyp(dx, dz); C.d = damp(C.d, min(d, 5), 4, dt);
    if (d > .5) C.a += angDiff(C.a, atan2(dx, dz)) * (1 - Math.exp(-dt * (d < 1.1 ? 2.2 : 3.6))); const a = C.a + C.off, s = sin(a), c = cos(a), up = cam.aspect < 1, bk = 2.25 + C.dn * (up ? 1.4 : .5) + C.d * .1 + (up ? .5 : 0), rt = up ? .62 - C.dn * .3 : 1.2 + C.dn * .5, [u, v] = this.uv(C.x - s * bk - c * rt, C.z - c * bk + s * rt), [x, z] = this.at(clamp(u, -5.3, 5.3), clamp(v, -5.1, 5.3)), y = f.y + 1.98 + C.dn * .25, w = .5 - C.dn * .2, tx = C.x + dx * w, tz = C.z + dz * w, ty = f.y + 1.12 - C.dn * .35;
    const M = this.vm ||= new THREE.Matrix4(), P = this.vp ||= new THREE.Vector3(), Q = this.vq ||= new THREE.Quaternion(), T = this.vt ||= new THREE.Vector3(), k = this.vk * this.vk * (3 - 2 * this.vk); M.lookAt(P.set(x, y, z), T.set(tx, ty, tz), cam.up.set(0, 1, 0)); Q.setFromRotationMatrix(M); cam.position.lerp(P, k); cam.quaternion.slerp(Q, k); const fv = up ? 74 : 56, F = f.fov + (fv - f.fov) * k; if (abs(cam.fov - F) > .02) { cam.fov = F; cam.updateProjectionMatrix(); } if (k > .4) f.m.visible = true;
    if (on) { f.yaw += angDiff(f.yaw, atan2(tx - x, tz - z)) * min(1, dt * 14); C.set = f.yaw; } // so that forward is still forward
  }
  // ================= people =================
  /** somebody comes out of the changing room */
  enter(C, side) { const a = new Actor(this.scene, C.look, ...this.inner.world(this.R, ...WAY[0]), this.yaw(PI / 2), this.R.fy); a.m.material = person.indoor(this.mat.uniforms); a.m.rotation.order = 'YXZ'; a.C = C; a.cr = side ? 1 : 0; a.tilt = 0; a.fd = 1; base(a.m, 'gloved'); this.men.push(a); this.go(a, side, 1); return a; }
  /** along the red carpet. in: 1 there, 0 back. side: 0 the far corner, 1 the near one */
  go(a, side, into) {
    const o = into ? -.36 : .36, W = WAY.map(([x, z], i) => this.inner.world(this.R, x + (i > 2 ? o : 0), z + (i > 2 ? 0 : -o * .8))), [u, v] = side ? CORNER.you : CORNER.them, c = this.at(u, v); a.there = 0; a.face = null; if (into) { a.go([[a.x, a.z], ...W.slice(1), c], 2.5); a.onEnd = () => { a.onEnd = null; a.there = 1; a.face = atan2(this.at(0, 0)[0] - a.x, this.at(0, 0)[1] - a.z); base(a.m, 'mitt'); }; }
    else { a.tilt = 0; base(a.m, 'gloved'); a.go([[a.x, a.z], this.at(o, RING.h - .9), ...W.slice(0, 4).reverse()], 2.7); a.onEnd = () => { a.onEnd = null; a.gone = 1; }; }
  }
  /** everybody who's walking or standing about */
  walkers(dt) { const f = this.foot; for (const a of [...this.men]) { if (a.hid || a.box) continue; if (a.path) { const dx = f.x - a.x, dz = f.z - a.z, d = hyp(dx, dz); a.sp ||= 2.5; if (f.room === this.R && d < .95 && abs(angDiff(a.yaw, atan2(dx, dz))) < 1 && !(a.by > 0)) { a.v = 0; if (a.amp !== .06) a.m.walk(a.amp = .06); if ((a.w8 = (a.w8 || 0) + dt) > 1.3) { a.w8 = 0; a.by = 2.6; if (!(a.sr > 0)) { a.sr = 9; this.ui.toast(a.C.n, pick(['Sorry. Can I get through?', 'Behind you.', 'Excuse me.']), 2600); } } a.m.position.set(a.x, a.y, a.z); continue; } a.sr = (a.sr || 0) - dt;
      if (a.by > 0) { a.by -= dt; if (f.room === this.R && d < .72 && !f.kd) { const s = angDiff(a.yaw, atan2(dx, dz)) > 0 ? 1 : -1, w = (.72 - d) * 6 * dt; f.x += dx / (d || 1) * w + cos(a.yaw) * s * dt * 1.5; f.z += dz / (d || 1) * w - sin(a.yaw) * s * dt * 1.5; f.resolve?.(); } } }
      a.step(dt); this.lie(a, dt); if (a.gone && !this.booth) { this.drop1(a); this.men.splice(this.men.indexOf(a), 1); } } }
  /** are you in the changing room? Then nobody comes out of it, and nobody disappears into it */
  get booth() { const f = this.foot; if (f.room !== this.R) return false; const [u, v] = this.uv(f.x, f.z), x = u + RING.x, z = v + RING.z; return x < BOOTH.x1 + .7 && z > BOOTH.z0 && z < BOOTH.z1; }
  lie(a, dt) { if (a.down) { a.fv = min(5.5, (a.fv ?? .4) + dt * 11); a.tilt = min(1.52, a.tilt + a.fv * dt); } else if (a.tilt > .001) a.tilt = damp(a.tilt, 0, 6, dt); else a.tilt = 0; a.m.position.set(a.x, a.y + sin(a.tilt) * .14 + (a.hop || 0), a.z); a.m.rotation.set(-a.tilt * a.fd, a.yaw, 0, 'YXZ'); }
  out(l) { for (const a of l) { a.box = 0; a.down = 0; this.go(a, a.side, 0); } this.hold(false); this.ph = 'leave'; }
  // ================= when it isn't you =================
  rest(dt) { this.walkers(dt); if (this.booth) return; if (this.next) { this.call0(); return; } if (this.t > 0) return; const p = this.pair(); if (this.foot.room === this.R && this.inside(this.foot, -.1)) { this.t = 5; this.ui.toast('Ruan Mei', pick(RUAN.out), 4200); return; } this.pr = p; this.nx = null; this.enter(p.a, 0); this.ph = 'walkin'; this.t = 2.4; }
  /** who fights next, and who wins. Wu wants to know before they do */
  pair() { if (this.nx) return this.nx; const a = pick(REST); let b = a; while (b === a || b.sty === a.sty) b = pick(REST); const p = clamp(.5 + (a.k - b.k) * .11 + rnd(-.05, .05), .2, .8); return this.nx = { a, b, p, w: random() < p ? a : b }; }
  walkin(dt) { this.walkers(dt); if (this.men.length < 2 && this.t < 0 && !this.booth) this.enter(this.pr.b, 1); if (this.next && this.men.every(a => a.path)) { this.out(this.men); return; } if (this.men.length === 2 && this.men.every(a => a.there)) { if (this.foot.room === this.R && this.inside(this.foot, -.1)) { if (!(this.shoo > this.t)) { this.shoo = this.t - 6; this.ui.toast('Ruan Mei', pick(RUAN.out), 4200); } return; } this.shoo = 0; this.hold(true); this.bell(1); this.fans.cheer(.5, 2); this.ph = 'amb'; this.t = 70; const [a, b] = this.men; for (const q of [a, b]) Object.assign(q, { box: 1, st: 'move', hp: 15, top: 15, vx: 0, vz: 0, gx: 0, gz: 0, sty: { ...q.C.forms[0], rush: 0 }, side: random() < .5 ? 1 : -1, ups: random() < .5 ? 1 : 0, luck: q.C === this.pr.w }), q.t = rnd(.3, 1.2), base(q.m, 'mitt'), idle(q.m, null); a.foe = b; b.foe = a; } }
  /** both of them, thinking for themselves */
  amb(dt) {
    const V = this.near1(), [a, b] = this.men; if (this.next || this.bet) for (const q of [a, b]) if (!q.luck) q.hp -= dt * (this.next ? 6 : .35); if (this.next && !this.cnt) { this.bell(1); this.out(this.men); this.settle(); this.pr = null; return; }
    if (this.cnt) { const c = this.cnt; if ((c.t -= dt) <= 0) { c.n++; c.t = TEN * .8; if (V > .5) this.snd.note(240, .08, 0, 'square', .16 * V); if (c.up === c.n) { c.q.down = 0; rise(c.q.m); c.q.hp = 7; c.q.st = 'hurt'; c.q.t = .9; c.q.ups--; this.cnt = null; this.fans.cheer(.6, 2); } else if (c.n > 9) { this.cnt = null; this.won1(c.q.foe, c.q); return; } } } else if (this.t < 0) { const l = a.luck ? b : a; l.hp = 0; l.ups = 0; this.down1(l); }
    for (const q of [a, b]) { const o = q.foe; q.t -= dt; q.gx = q.gz = 0; let w = .05; if (q.hp > 0) w = this.cnt ? this.corner(q, dt, q.side) : this.mind(q, dt, { x: o.x, z: o.z, hp: o.hp, hit: n => this.take1(o, q, n, V) }); const e = Math.exp(-7 * dt); q.vx *= e; q.vz *= e; q.x += (q.gx + q.vx) * dt; q.z += (q.gz + q.vz) * dt; if (!q.down && !o.down) { const dx = q.x - o.x, dz = q.z - o.z, l = hyp(dx, dz); if (l < .72 && l > .01) { q.x += dx / l * (.72 - l) * .5; q.z += dz / l * (.72 - l) * .5; } } this.keep(q); q.amp = -1; this.stance(q); q.m.walk(w); this.lie(q, dt); }
  }
  take1(o, q, n, V) { const Y = o.sty; if (o.down || o.hp <= 0) return; if (random() < Y.slip * .7) { act(o.m, 'weave'); return; } if (o.st !== 'hurt' && random() < .28 + Y.blk * .35) { act(o.m, 'block', { T: .4 }); this.snd.thud(.22 * V); return; } struck(o.m); this.snd.thud(.6 * V); o.hp -= n * (o.luck ? .8 : 1.15); o.st = 'hurt'; o.t = .4; const a = atan2(o.x - q.x, o.z - q.z); o.vx = sin(a) * 3; o.vz = cos(a) * 3; if (n > 1 || random() < .2) this.fans.cheer(.35 + random() * .3, 1.2); if (o.hp <= 0) o.luck ? o.hp = 1 : this.down1(o); }
  down1(o) { o.hp = 0; o.down = 1; o.fv = .4; o.fd = 1; fall(o.m, 1); this.snd.thud(.9 * this.near1()); this.fans.cheer(.85, 3); this.cnt = { q: o, n: 0, t: TEN, up: o.ups > 0 ? 5 + (random() * 3 | 0) : 0 }; }
  won1(w, l) { this.bell(3); this.fans.cheer(1, 5); act(w.m, 'cheer'); this.ph = 'bow'; this.t = 4.2; this.wl = [w, l]; w.box = l.box = 0; base(w.m, 'gloved'); w.face = l.face = null; w.path = null; w.v = 0; this.settle(); }
  bow(dt) { const [w, l] = this.wl; if (this.t < 2.6 && l.down) { l.down = 0; rise(l.m); base(l.m, 'gloved'); act(l.m, 'bow', { after: 1 }); act(w.m, 'bow', { wait: .9 }); w.face = atan2(l.x - w.x, l.z - w.z); l.face = w.face + PI; } this.walkers(dt); if (this.t < 0 || this.next && this.t < 2) this.out(this.men); }
  leave(dt) { this.walkers(dt); if (this.next && !this.booth && this.men.every(a => !this.inside(a, -1.2))) { this.call0(); return; } if (!this.men.length) { this.ph = 'rest'; this.t = rnd(5, 9); this.pr = null; } }
  // ================= what they do =================
  /** what somebody in the ring does next. T: who they're fighting. Gives the walk code, like brawl.js fists() */
  mind(q, dt, T) {
    const Y = q.sty, b = this.brawl, dx = T.x - q.x, dz = T.z - q.z, d = hyp(dx, dz) || 1, a = atan2(dx, dz); q.tg = T; q.cv = max(0, (q.cv || 0) - dt); q.sk = max(0, (q.sk || 0) - dt); if (T.me && this.cnt) return this.corner(q, dt, 0); let w = 12;
    if (q.st === 'move') {
      q.yaw += angDiff(q.yaw, a) * min(1, dt * 9); if (random() < dt * .45) q.side *= -1; const go = q.t < 0 && !(q.cv > 0); if (go && !q.pl) q.pl = random() < (Y.rush || 0) && d > 1.7 ? 'run' : 'box'; if (go && q.pl === 'run') { q.st = 'set'; q.t = .62; act(q.m, 'tuck', { T: .62 }); q.pl = 0; if (T.me) { b.word(q, '!!', 1); this.snd.thud(.4); } return 15; }
      const want = go ? 1.05 : Y.far + q.side * .22, k = clamp((d - want) * 2, -1, 1), sp = go ? Y.sp : Y.sp * .6, c = go ? .12 : Y.side; q.gx = dx / d * k * sp + dz / d * q.side * c; q.gz = dz / d * k * sp - dx / d * q.side * c; w = 12.2; if (go && d < 1.4) this.wind(q);
    } else if (q.st === 'wind') { q.yaw += angDiff(q.yaw, a) * min(1, dt * 7); if (d > 1.15) { q.gx = dx / d * 1.6; q.gz = dz / d * 1.6; } w = 15 + clamp(1 - q.t / (q.T0 || Y.wd), 0, .99); if (q.fe && q.t < .19) { q.fe = 0; q.st = 'fake'; q.t = .2; act(q.m, 'weave', { T: .3 }); } else if (q.t < 0) { q.st = 'hit'; q.t = .26; q.did = 0; const m = Y.mv[(q.mi = (q.mi || 0) + 1) % Y.mv.length]; act(q.m, m === 'spin' || m === 'elbow' ? m : 'r' + m, m === 'spin' || m === 'elbow' ? { T: .4 } : {}); if (T.me) this.snd.whoosh?.(); } }
    else if (q.st === 'fake') { q.gx = -dx / d * .9; q.gz = -dz / d * .9; w = 12.2; if (q.t < 0) { q.st = 'wind'; q.t = q.T0 = Y.wd * .85; act(q.m, 'rcock', { T: q.t }); } }
    else if (q.st === 'hit') {
      const k = 1 - q.t / .26; w = 10 + clamp(sin(k * PI), 0, .99); q.gx = sin(q.yaw) * 2.2; q.gz = cos(q.yaw) * 2.2; if (!q.did && k > .4) { q.did = 1; if (d < 1.5 && abs(angDiff(q.yaw, a)) < .85) { if (T.me && b.melee.takes(q, Y.hit)) { if (q.cn > 1) q.st = 'hit'; } else T.hit(Y.hit); } if (this.cnt) return 12; }
      if (q.t < 0 && q.st === 'hit') { if (--q.cn > 0) { q.st = 'wind'; q.t = q.T0 = Y.gap; q.fe = 0; act(q.m, 'rcock', { T: Y.gap }); } else this.calm(q, Y); }
    } else if (q.st === 'set') { q.yaw += angDiff(q.yaw, a) * min(1, dt * 6); w = 15 + clamp(1 - q.t / .62, 0, .99); if (q.t < 0) { q.st = 'run'; q.t = 1.3; q.ra = q.yaw; q.did = 0; this.snd.whoosh?.(); } }
    else if (q.st === 'run') {
      const vx = sin(q.ra) * Y.rs, vz = cos(q.ra) * Y.rs; q.gx = vx; q.gz = vz; q.yaw = q.ra; w = 1.35; const M = b.melee; if (!q.did && d < .98 && abs(angDiff(q.ra, a)) < 1.05 && !(T.me && M.dg > .02)) { q.did = 1; const held = T.me && M.gt > 0; act(q.m, 'shove', { T: .45 }); this.snd.thud(1.2); T.hit(held ? 1 : 2); if (T.me) { b.lx = vx * .22; b.lz = vz * .22; b.lt = .2; } this.fans.cheer(.6, 1.6); this.calm(q, Y); return 12; }
      const [u, v] = this.uv(q.x + vx * dt, q.z + vz * dt); if (abs(u) >= H - .02 || abs(v) >= H - .02) { q.st = 'hurt'; q.t = 1.9; q.vx = -vx * .55; q.vz = -vz * .55; struck(q.m); this.snd.thud(1.1); this.snd.note(74, .3, 0, 'sine', .9); this.twang(); if (T.me) { b.word(q, 'Ropes', 1); this.fans.cheer(.7, 2); this.tip += 60; this.note(3); } } else if (q.t < 0) this.calm(q, Y);
    } else if (q.st === 'hurt') { w = 14.6; q.t -= dt * Y.rec; if (q.t < 0) { q.st = 'move'; q.t = rnd(.05, .5); q.pl = 0; } } else { q.st = 'move'; q.t = rnd(.6, 1.4); }
    return w;
  }
  calm(q, Y) { q.st = 'move'; q.t = rnd(...Y.go); q.pl = 0; }
  wind(q, T = q.sty.wd * rnd(.92, 1.12), n = 0) { const Y = q.sty; q.st = 'wind'; q.t = q.T0 = T; q.cn = n || (Y.n > 1 ? random() < .75 ? Y.n : Y.n - 1 : 1); q.fe = !n && random() < (Y.feint || 0) ? 1 : 0; q.pl = 0; q.cv = 0; act(q.m, 'rcock', { T }); }
  /** to a corner while the other one is counted */
  corner(q, dt, s) { const [x, z] = this.at(...(s > 0 ? CORNER.you : CORNER.them)), dx = x - q.x, dz = z - q.z, d = hyp(dx, dz); q.st = 'move'; q.t = 1; q.pl = 0; if (d > .3) { q.gx = dx / d * 2; q.gz = dz / d * 2; q.yaw += angDiff(q.yaw, atan2(dx, dz)) * min(1, dt * 7); return 12.2; } const [cx, cz] = this.at(0, 0); q.yaw += angDiff(q.yaw, atan2(cx - q.x, cz - q.z)) * min(1, dt * 6); return 12; }
  /** the ropes give, and you can see it */
  twang() { this.tw = .5; }
  // ================= what your blows do. brawl.js land() =================
  /** true if it didn't land */
  turn(q, big, bare) {
    const Y = q.sty; if (!Y) return false; if (bare) { q.str = 0; return false; } if (q.cv > 0) { if (big && random() < Y.open) { q.cv = 0; return false; } return this.stopped(q, Y); }
    if (q.st === 'move' || q.st === 'fake') { if (random() < Y.slip) { act(q.m, 'weave', { T: .32 }); this.brawl.word(q, 'Missed', 0); const s = q.side; q.vx = cos(q.yaw) * s * 4.4; q.vz = -sin(q.yaw) * s * 4.4; this.wind(q, .42, 1); return true; } if (random() < (big ? Y.blk * (1 - Y.open) + .04 : Y.blk)) return this.stopped(q, Y); }
    if ((q.st === 'hit' && !q.did || q.st === 'wind' && !big && random() < Y.firm) && q.hp > 2) { q.hp -= big ? 2 : 1; this.brawl.melee.n.hits++; this.snd.thud(.6); this.brawl.word(q, 'Ow', 0); return true; } // a jab doesn't stop a fist that's already on its way
    q.str = q.sk > 0 ? q.str + 1 : 1; q.sk = 1.2; if (q.str > Y.poise) { q.str = 0; q.cv = .9; q.st = 'move'; q.t = .8; q.bn = 9; return this.stopped(q, Y); } // that's enough: hands up, and then it's their turn
    return false;
  }
  stopped(q, Y) { const b = this.brawl, f = this.foot, a = atan2(f.x - q.x, f.z - q.z); act(q.m, 'block', { T: .4 }); this.snd.thud(.4); b.word(q, 'Blocked', 0); b.lx = sin(a) * .22; b.lz = cos(a) * .22; b.lt = .1; if (q.st === 'hurt') { q.st = 'move'; q.t = .4; } if (++q.bn >= 2 && q.st !== 'wind' || random() < (Y.ans || 0)) { q.bn = 0; if (q.st !== 'wind' && q.st !== 'hit') this.wind(q, max(.44, Y.wd * .8), min(2, Y.n)); } q.bn ||= 0; return true; }
  /** out of the way of somebody who's running: to the side with more room. melee.js dodge() */
  aside() { const e = this.e; if (!e || e.st !== 'run' && e.st !== 'set') return undefined; const h = e.st === 'run' ? e.ra : e.yaw, f = this.foot, [u, v] = this.uv(f.x + cos(h), f.z - sin(h)), [p, q] = this.uv(f.x - cos(h), f.z + sin(h)); return h + (max(abs(u), abs(v)) < max(abs(p), abs(q)) ? PI / 2 : -PI / 2); }
  // ================= your fight =================
  text(a) { if (a.R !== this.R) return null; if (a.id === 'main') return 'Talk to Ruan Mei'; if (a.id === 'bets') return 'Talk to Abacus Wu'; if (a.id === 'beer') return `Order a beer, ${money(60)}`; return null; }
  do(a) { if (a.id === 'main') this.desk(a); else if (a.id === 'bets') this.wu(); else if (this.walk.pay(60)) { this.walk.body('take'); this.walk.body('drink', { after: 1 }); this.walk.fx('zip'); this.ui.pop('Cold, and gone in a minute'); } }
  ask(n, zh, t, L) { const S = this.S; S.mode = 'talk'; this.world.frozen = true; document.body.classList.add('talking'); this.ui.choose(n, zh, t, L.map(q => q[0]), i => { S.mode = 'ride'; this.world.frozen = false; document.body.classList.remove('talking'); L[i][1]?.(); }); }
  ruan(t, L) { this.ask('Ruan Mei', '阮梅', t, L); }
  desk(a) {
    if (this.mine) { this.ui.toast('Ruan Mei', RUAN.in, 3600); return; } const r = this.rec, C = CARD[r.n], no = this.law().heat ? RUAN.heat : this.jobs().fighting || this.brawl.o && !this.brawl.src?.spar ? RUAN.busy : null, t = !r.met ? RUAN.first : no || pick(r.n >= CARD.length ? RUAN.champ : r.ll ? RUAN.lost : RUAN.back); r.met = 1;
    this.ruan(t, [...(no ? [] : [C ? [`Fight ${C.n}, "${C.nick}". ${money(C.purse)}`, () => this.offer(C)] : [`Defend the belt. ${money(5000)}`, () => this.offer(this.guest())], ...(r.n ? [['Fight somebody again', () => this.again()]] : [])]), ['How does it work?', () => this.rules()], ['Can we talk?', () => this.walk.talk(this.R, a)], ['I\'ll just watch']]);
  }
  /** after the champion: somebody new every time, and better than the last */
  guest() { const w = this.rec.d || 0, c = pick(REST), Y = STY[c.sty], e = 1 + min(.3, w * .04); return { ...c, hp: 22 + min(9, w), ups: 1 + (w > 3 ? 1 : 0), purse: 5000, pay: 1.8, forms: [{ ...Y, go: Y.go.map(g => g / e), wd: Y.wd / (1 + min(.15, w * .02)), blk: min(.94, Y.blk + .1) }, STY[pick(['quick', 'liar', 'bull', 'wall'])]], hi: `${c.n} has wanted this for weeks. ${{ heavy: 'Hits hard, moves like furniture.', quick: 'Quick hands. Three at a time.', slow: 'Not fast. Doesn\'t get tired.', bull: 'Runs at people. Step aside.', wall: 'Hands up all night. Use your feet.', liar: 'Half of it\'s lies. Wait for the gold.' }[c.sty]} And don't get used to it, because people in here learn.`, say: pick(OPEN), lost: pick(OPENL), won: pick(OPENW), guest: 1 }; }
  again() { const n = min(this.rec.n, CARD.length); this.ruan('Who do you want?', [...CARD.slice(0, n).slice(-5).reverse().map(C => [`${C.n}, "${C.nick}". ${money(C.purse / 2)}`, () => this.offer({ ...C, purse: C.purse / 2, pay: 1.2, belt: 0, old: 1 })]), ['Nobody', () => {}]]); }
  offer(C) { const S = this.S, go = c => () => this.sign(C, c), L = [['I\'ll do it', go(0)]]; for (const c of [500, 5000]) if (S.money >= c) L.push([`I'll do it, and ${money(c)} says I win. Pays ${money(Math.round(c * C.pay))}`, go(c)]); this.ruan(C.hi, [...L, [C.f ? 'Not her. Not yet' : 'Not him. Not yet']]); }
  rules() { const t = this.inp.touch, p = this.pad?.()?.on, s = (k, g, x) => p ? this.pad().say(k) : t ? g : x || k; this.ruan(`The ring around them closes when they're about to hit you. When it turns gold, ${s('R', 'Block', 'R or a right click')} catches the arm. ${s('Space', 'Jump')} steps aside. ${s('Q', 'Throw')} grabs. ${s('E', 'Punch')} three times ends in a kick.`, [['And if I go down?', () => this.ruan(`I count to ten. Tap ${s('E', 'Punch')} as fast as you can to get up. You can do that twice. The third time you go down, it's over. It's the same for them, except some of them get up more than they should.`, [['All right']])], ['All right']]); }
  sign(C, bet) { const S = this.S; if (bet) { S.money -= bet; this.snd.cash?.(); } this.next = C; this.stake = bet; if (this.jobs().crew?.on?.length || this.posse?.().out?.length) this.ui.toast('Ruan Mei', RUAN.crew, 4600); else this.ui.toast('Ruan Mei', this.men.length ? 'Give me a second to clear the ring. Then it\'s you.' : 'Get your breath. I\'ll bring them out.', 4600); }
  /** your opponent comes out */
  call0() { this.C = this.next; this.next = null; this.pr = null; this.hold(false); this.foe = this.enter(this.C, 0); this.ph = 'call'; this.fans.cheer(.6, 4); this.snd.cheer?.(); this.tip = 0; }
  call(dt) { this.walkers(dt); if (!this.foe.there) return; this.ph = 'wait'; this.t = 60; this.ui.toast('Ruan Mei', RUAN.in, 5200); }
  wait(dt) { this.walkers(dt); if (this.foot.room === this.R && this.inside(this.foot, .55) && this.S.mode === 'ride' && !this.brawl.o) { this.ph = 'toll'; this.t = 3.1; this.hold(true); this.ui.toast(this.C.n, this.C.say, 4200); this.fans.cheer(.8, 3); } else if (this.t < 0) { this.t = 60; this.ui.toast('Ruan Mei', 'We\'re waiting for you. The gate\'s on the side of the street.', 4600); } }
  /** the gate's shut, and you're looking at each other */
  toll(dt) { const a = this.foe, f = this.foot; a.face = atan2(f.x - a.x, f.z - a.z); this.walkers(dt); this.keep(f); if (this.t < 0) this.fight(); }
  get lying() { return this.cnt?.me || this.ph === 'over' && !this.win ? 1 : 0; }
  fight() {
    const a = this.foe, C = this.C, B = this.brawl, o = this.o = { spar: 1, ring: this, n: 1, now: 1, R: this.R, x: a.x, z: a.z, tough: C.hp - 3, who: C.n, kit: [C.look], spots: [{ x: a.x, z: a.z }] }; a.hid = 1; a.m.visible = false; B.set(o); const e = this.e = B.e[0]; Object.assign(e, { yaw: a.yaw, sty: C.forms[0], fm: 0, ups: C.ups, hvy: C.forms[0].heavy, st: 'move', t: 1, bn: 0, str: 0 }); this.ph = 'bout'; this.bt = 0; this.dn = 0; this.cnt = null; this.pts = [0, 0]; this.n0 = { ...B.melee.n }; this.bell(1); this.el.children[0].textContent = `${C.n}, "${C.nick}"`; this.el.className = 'on'; this.show = 0;
  }
  bout(dt) {
    const B = this.brawl, e = this.e, f = this.foot, M = B.melee.n, n = this.n0; if (B.src !== this.o || !B.e.includes(e)) { this.quit(); return; } this.bt += dt; this.stance(e); if (this.keep(e)) e.vx = e.vz = 0; if (this.keep(f)) f.resolve?.();
    if (M.hits !== n.hits) { this.pts[0] += M.hits - n.hits; if (random() < .4) this.fans.cheer(.4, 1); } if (M.counter !== n.counter) { this.fans.cheer(.75, 2); this.tip += 40; this.note(3); this.pts[0] += 2; } if (M.thrown !== n.thrown) { this.fans.cheer(.9, 2.6); this.tip += 60; this.note(5); this.pts[0] += 2; } Object.assign(n, M);
    const w = clamp(e.hp / e.top, 0, 1); if (abs(w - this.show) > .002) { this.show = w; this.el.children[1].firstChild.style.width = (w * 100).toFixed(1) + '%'; }
    const c = this.cnt; if (c) { if (c.me) { f.kd ||= { t: 0, vx: 0, vz: 0, y: 0, vy: 0, tilt: 1.52, w: 3, fd: 1, yaw: f.h, s: 1 }; if (f.kd.s === 1 && !c.up) f.kd.t = 0; c.k = max(0, c.k - dt * .7); this.el.children[4].firstChild.style.width = min(100, c.k / c.need * 100).toFixed(0) + '%'; if (c.up) { if (!f.kd || f.kd.s === 2 && f.kd.t > .7) { this.count(null); e.t = 1.1; e.st = 'move'; } return; } }
      if ((c.t -= dt) <= 0) { c.t = TEN; c.n++; this.snd.note(c.me ? 196 : 262, .12, 0, 'square', .2); this.el.children[2].textContent = c.n; if (c.n === c.at) { const Y = this.C.forms; e.dead = 0; e.hp = Math.ceil(e.top * .48); e.ups--; e.tilt = 1.52; e.st = 'up'; e.t = .85; rise(e.m); this.count(null); this.fans.cheer(.7, 2.4); if (Y.length > 1) { e.fm = min(Y.length - 1, e.fm + 1); e.sty = Y[e.fm]; e.hvy = e.sty.heavy; this.ui.toast('Ruan Mei', this.C.f ? RUAN.change.replace('He\'s', 'She\'s').replace('his', 'her') : RUAN.change, 3200); } else this.ui.toast('Ruan Mei', RUAN.rise[this.C.f ? 1 : 0], 2600); } else if (c.n >= 10) this.over0(!c.me); } }
    else if (this.bt > 200) { const w = this.pts[0] >= this.pts[1]; this.ui.toast('Ruan Mei', RUAN.points[w ? 0 : 1], 4600); this.over0(w, 1); }
  }
  /** start counting, or stop. c: { me, at } */
  count(c) { this.cnt = c; const E = this.el; if (!c) { E.classList.remove('count', 'me'); E.children[2].textContent = E.children[3].textContent = ''; return; } c.n = 0; c.t = TEN * 1.1; c.k = 0; E.classList.add('count'); E.classList.toggle('me', !!c.me); if (c.me) E.children[3].textContent = `Tap ${this.say('E', 'Punch')} to get up`; }
  /** they're down. brawl.js drop() */
  felled(q) { const B = this.brawl; if (this.ph !== 'bout') return; q.hp = 0; q.st = 'down'; q.dead = 1; q.t = 1e9; q.cv = 0; q.fd = q.fd || 1; q.fv = .6; q.vx *= 1.2; q.vz *= 1.2; if (!(q.tilt > 1)) { q.fd = cos(angDiff(q.yaw, atan2(q.vx, q.vz))) > 0 ? -1 : 1; fall(q.m, q.fd); } B.slow = .8; this.fans.cheer(1, 3.4); this.snd.cheer?.(); this.tip += 100; this.note(6); this.pts[0] += 4; this.count({ at: q.ups > 0 ? 6 + (random() * 3 | 0) : 0 }); }
  /** and so are you. brawl.js hit() */
  down() {
    const B = this.brawl, f = this.foot, e = this.e; if (this.ph !== 'bout') return true; if (this.cnt) { B.hp = 1; return true; } B.hp = 0; this.dn++; this.pts[1] += 4; const a = atan2(f.x - e.x, f.z - e.z); B.melee.let(); B.melee.cue([]); B.later = null; B.lt = 0; f.act = null; f.kd = { t: 0, vx: sin(a) * 2.6, vz: cos(a) * 2.6, y: 0, vy: 1.3, tilt: 0, w: 2.6, fd: 1, yaw: a + PI, s: 0 }; fall(f.m, 1); this.up1 = 1; B.slow = .9; this.fans.cheer(.9, 3); this.snd.thud(1.2); if (this.dn > 2) { this.over0(false); return true; } this.ui.toast('Ruan Mei', RUAN.down, 2600); this.count({ me: 1, need: 6 + this.dn * 5 }); return true;
  }
  /** E while you're lying there. brawl.js punch() */
  tap() { const c = this.cnt; if (!c) return !!this.lying || this.ph !== 'bout'; if (!c.me) return false; if (c.up) return true; c.k++; this.snd.note(120 + c.k * 14, .05, 0, 'triangle', .3); if (c.k >= c.need) { c.up = 1; const B = this.brawl; B.hp = max(3, Math.round(B.max() * (this.dn > 1 ? .45 : .6))); if (this.foot.kd) this.foot.kd.t = 1; else this.count(null); this.fans.cheer(.9, 2.6); } return true; }
  over0(win, pts) {
    const S = this.S, r = this.rec, C = this.C, f = this.foot, e = this.e, a = this.foe, B = this.brawl; this.win = win; this.count(null); this.el.className = ''; this.bell(3); this.ph = 'over'; this.t = 5; this.said = 0; this.pts2 = pts; Object.assign(a, { x: e.x, z: e.z, yaw: e.yaw, tilt: e.tilt, fd: e.fd || 1, down: win && !pts ? 1 : 0, hid: 0, path: null, face: null, v: 0, amp: -1 }); if (a.down) { a.tilt = max(a.tilt, .2); base(a.m, e.m.A?.base || 'back1'); } this.lie(a, 0); a.m.visible = true; e.dead = 0; e.tilt = 0; this.e = null; B.on = false; B.won = 0; B.lost = 0; B.end(); this.o = null; let get = 0;
    if (win) { this.fans.cheer(1, 7); this.snd.cheer?.(); this.note(14); get = C.purse + this.tip + (this.stake ? Math.round(this.stake * C.pay) : 0); act(f.m, 'cheer', { wait: .3 }); r.w++; r.ll = 0; if (C.guest) r.d = (r.d || 0) + 1; else if (!C.old) r.n = max(r.n, CARD.findIndex(q => q.id === C.id) + 1); } else { this.fans.cheer(.6, 3); act(a.m, 'cheer', { wait: .3 }); r.l++; r.ll = 1; if (f.kd && f.kd.s === 1) f.kd.t = 0; }
    this.get = get; if (get) { S.money += get; const q = this.record?.(); if (q?.cash !== undefined) q.cash += get; } this.stake = 0; { const q = this.record?.(); if (win) { q?.add('fist'); q?.add('ring'); if (C.belt) q?.add('belt'); } this.walk.did?.('ring'); } this.save?.();
  }
  over(dt) {
    const f = this.foot, C = this.C, a = this.foe; if (!this.win && f.kd?.s === 1 && this.t > 2.6) f.kd.t = 0; this.walkers(dt);
    if (this.said === 0 && this.t < 3.6) { this.said = 1; if (this.win) { this.ui.card?.(C.belt ? '冠军' : '胜', C.belt ? 'Champion' : 'You win', `${money(C.purse)} purse${this.tip ? `, ${money(this.tip)} from the seats` : ''}${this.get > C.purse + this.tip ? `, ${money(this.get - C.purse - this.tip)} on yourself` : ''}`); this.snd.cash?.(); } }
    if (this.said === 1 && this.t < 2.4) { this.said = 2; if (a.down) { a.down = 0; rise(a.m); } base(a.m, 'gloved'); this.ui.toast(C.n, this.win ? C.lost : C.won, 5600); a.face = atan2(f.x - a.x, f.z - a.z); act(a.m, 'bow', { wait: 1 }); if (this.win) act(f.m, 'bow', { wait: 1.1 }); }
    if (this.t < 0) { if (this.win && C.belt) this.ui.toast('Ruan Mei', 'This is yours. It\'s the drive belt off loom number six, with a buckle on it. It isn\'t worth anything. Don\'t sell it.', 7000); else if (!this.win) this.ui.toast('Ruan Mei', pick(['Drink some water. Then come and see me, or don\'t.', 'You did all right. Sit down before you fall down.']), 4600); this.out([a]); this.foe = null; this.tip = 0; }
  }
  /** everything stops, wherever it was */
  quit() { const B = this.brawl; if (this.o && B.src === this.o) { for (const e of B.e) e.dead = 0; B.on = false; B.rest(); B.end(); } if (this.cnt?.me || this.lying) this.foot.kd = null; if (this.stake) this.S.money += this.stake; this.o = this.e = this.foe = this.next = null; this.stake = 0; this.count(null); this.el.className = ''; this.away(); }
  drop0() { if (this.R && (this.g0 || this.mine)) this.quit(); }
  // ================= bets =================
  wu() {
    const W = (t, L) => this.ask('Abacus Wu', '吴算盘', t, L); if (this.mine || this.next) { this.ui.toast('Abacus Wu', WU.you, 5200); return; } if (this.bet) { this.ui.toast('Abacus Wu', WU.one, 4200); return; } const p = this.pair(), L = [[p.a, p.p], [p.b, 1 - p.p]].map(([c, k]) => { const o = Math.max(1.1, Math.round(.93 / k * 10) / 10); return [`${c.n}, "${c.nick}". Pays ${o.toFixed(1)} to 1`, () => { const S = this.S, l = [200, 2000, 20000].filter(m => S.money >= m); if (!l.length) { this.ui.toast('Abacus Wu', 'You haven\'t got enough for a bet. Go and eat something.', 4200); return; } W(`${c.n}. How much?`, [...l.map(m => [money(m), () => { S.money -= m; this.snd.cash?.(); this.bet = { p, c, m, get: Math.round(m * o) }; this.save?.(); this.ui.toast('Abacus Wu', this.ph === 'amb' ? `${money(m)} on ${c.n}. They're on right after these two.` : `${money(m)} on ${c.n}. Find yourself a seat.`, 4600); }]), ['Nothing. Forget it']]); }]; }); W(pick(WU.hi), [...L, ['Not tonight']]);
  }
  /** pay out. You left, or it was stopped: it's still settled */
  settle() { const b = this.bet; if (!b || this.pr === b.p && this.ph === 'amb') return; if (this.pr !== b.p && this.g) return; this.bet = null; const ok = b.p.w === b.c; if (ok) { this.S.money += b.get; this.snd.cash?.(); const q = this.record?.(); if (q?.cash !== undefined) q.cash += b.get - b.m; } this.ui.toast('Abacus Wu', `${pick(ok ? WU.won : WU.lost)}${ok ? ` ${money(b.get)}.` : ''}`, 5600); this.save?.(); }
  // ================= paper money, and the four screens =================
  note(n) { const l = this.nl; for (let i = 0; i < n; i++) { const a = random() * PI * 2, r = 6.4 + random(), q = { u: cos(a) * r, v: min(sin(a) * r, 5), y: 2 + random() * .8, r: random() * 6, s: 0, k: random() * 9 }, u = rnd(-3, 3), v = rnd(-3, 3); q.vu = (u - q.u) / 1.5; q.vv = (v - q.v) / 1.5; q.vy = 3.2 + random(); if (l.length >= NOTES) l.shift(); l.push(q); } }
  paper(dt) { const l = this.nl, m = this.notes; if (!l.length) { m.count = 0; return; } const M = this.M4 ||= new THREE.Matrix4(), E = this.E ||= new THREE.Euler(), Q = this.Q ||= new THREE.Quaternion(), P = this.P ||= new THREE.Vector3(), O = this.O ||= new THREE.Vector3(1, 1, 1); l.forEach((q, i) => { const fl = .062 + i * .0042; q.s += dt; if (q.y > fl) { q.vy = max(-1.05, q.vy - 7 * dt); q.y = max(fl, q.y + q.vy * dt); const k = Math.exp(-.7 * dt); q.vu *= k; q.vv *= k; q.u += (q.vu + sin(q.s * 5 + q.k) * .5) * dt; q.v += (q.vv + cos(q.s * 4.3 + q.k) * .5) * dt; q.r += dt * 2; E.set(q.y > fl ? sin(q.s * 7 + q.k) * .9 : 0, q.r, q.y > fl ? cos(q.s * 6 + q.k) * .7 : 0); } else E.set(0, q.r, 0); M.compose(P.set(q.u + RING.x, q.y, q.v + RING.z), Q.setFromEuler(E), O); m.setMatrixAt(i, M); }); m.count = l.length; m.instanceMatrix.needsUpdate = true; if (!this.mine && this.ph !== 'leave' && l[0].s > 20) l.shift(); }
  paint() {
    const c = this.cnt, C = this.C, A = this.pr, B = this.brawl, on = this.mine, a = on ? ['你', 'YOU'] : A ? [A.a.zh, A.a.nick] : null, b = on ? [C.zh, C.nick] : A ? [A.b.zh, A.b.nick] : null, h = on && this.e ? [B.hp / B.max(), this.e.hp / this.e.top] : this.ph === 'amb' ? this.men.map(q => max(0, q.hp / q.top)) : [1, 1], key = [a, b, h.map(v => (v * 24 | 0)), c?.n, this.ph === 'over' && this.win].join(); if (key === this.key) return; this.key = key;
    const g = this.cv.getContext('2d'), T = (t, x, y, s, k, f = 'kai', w = 220) => { g.font = FONT[f].replace('{}', s); g.fillStyle = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y, w); }; g.fillStyle = '#0b0608'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#ff2438'; g.fillRect(0, 0, 512, 6); g.fillStyle = '#ffb44a'; g.fillRect(0, 250, 512, 6);
    if (c) { T(c.n || '!', 256, 120, 190, c.n > 7 ? '#ff3a3a' : '#ffd98a', 'sans', 400); T('COUNT', 256, 226, 30, '#ffffff', 'sans'); } else if (this.ph === 'over') { T(this.win ? '胜' : C.zh, 256, 104, 130, '#ffd98a', 'kai', 460); T('WINNER', 256, 212, 44, '#ffffff', 'sans'); }
    else if (a) { T(a[0], 132, 84, 74, '#ffb44a'); T(b[0], 380, 84, 74, '#ff5a4a'); T(a[1].toUpperCase(), 132, 152, 26, '#fff', 'sans'); T(b[1].toUpperCase(), 380, 152, 26, '#fff', 'sans'); T('VS', 256, 88, 34, '#fff', 'sans', 60); [0, 1].forEach(i => { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(i ? 274 : 26, 190, 212, 20); g.fillStyle = i ? '#ff2438' : '#ffb44a'; const w = 212 * clamp(h[i], 0, 1); g.fillRect(i ? 486 - w : 26, 190, w, 20); }); }
    else { T('铁布衫', 256, 96, 112, '#ff5a4a', 'kai', 460); T('NEXT BOUT SOON', 256, 200, 32, '#ffd98a', 'sans', 460); } this.tex.needsUpdate = true;
  }
}

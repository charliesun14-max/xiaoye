// What the long stories leave behind: things you can see from then on. Everything here grows in or drifts; nothing pops.
import { THREE, GB, col, clamp, rng } from './core.js';
import { geoOf, clearAt, ground } from './actors.js';
import { AT } from './tasks.js';
import { TALES } from './tales.js';

const TAU = Math.PI * 2, ease = t => t * t * (3 - 2 * t);
export class Gifts {
  constructor(c) { Object.assign(this, c); this.on = {}; this.k = {}; }
  /** now = false lets it grow in; true for a game picked up again */
  give(k, now) { if (this.on[k]) return; this.on[k] = 1; this.k[k] = now ? 1 : 0; this[k] ? this[k]() : this.leave(TALES[k]?.left); }
  /** abroad: a few plain things around a place */
  leave(l) {
    if (!l) return; const [what, at, n, rad] = l, [cx, cz] = AT[at], r = rng(n * 77 + at.length), P = []; for (let i = 0; i < 160 && P.length < n; i++) { const a = r() * TAU, d = 2 + r() * rad, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (clearAt(x, z, .4) && P.every(p => Math.hypot(p[0] - x, p[1] - z) > 1.1)) P.push([x, z, r() * TAU]); }
    const m = new THREE.InstancedMesh(geoOf(what), this.mat, Math.max(1, P.length)), o = new THREE.Object3D(); m.count = P.length; P.forEach(([x, z, a], i) => { o.position.set(x, ground(x, z) + .004, z); o.rotation.y = a; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; this.scene.add(m); (this.kept ||= []).push(m);
  }
  // lamps left out along cat lane, so that nobody walks it in the dark
  lane() { const [, cz] = AT.cats, l = []; for (let i = 0; i < 18; i++) { const x = -66 + i * 3.15, z = cz + (i % 2 ? 3.35 : -2.45); if (clearAt(x, z, .16)) l.push([x, z]); } this.ll = l; this.lamps = new THREE.InstancedMesh(geoOf('lamp'), this.mat, l.length); this.lamps.frustumCulled = false; this.scene.add(this.lamps); this.light(this.k.lane); }
  light(k) { const m = new THREE.Matrix4(); this.ll.forEach(([x, z], i) => { const e = Math.max(.001, ease(clamp(k * 2 - i / this.ll.length, 0, 1))); m.makeScale(e * 1.8, e * 1.8, e * 1.8); m.setPosition(x, ground(x, z) + .004, z); this.lamps.setMatrixAt(i, m); }); this.lamps.instanceMatrix.needsUpdate = true; }
  // a red charm from the temple, tied to the rack behind the box
  radio() {
    const p = this.charm = new THREE.Group(), g = new GB(), red = col('#a81c1c'), gold = col('#c9973a'); g.limb([0, 0, 0], [0, -.07, 0], .004, .004, red, 0, undefined, 5); g.cube(0, -.115, 0, .075, .09, .016, red); g.cube(0, -.085, .0095, .055, .006, .002, gold, .2); g.cube(0, -.118, .0095, .02, .036, .002, gold, .2); g.cube(0, -.118, -.0095, .02, .036, .002, gold, .2); for (let i = 0; i < 5; i++) g.limb([(i - 2) * .006, -.16, 0], [(i - 2) * .011, -.25, 0], .003, .002, red, 0, undefined, 4);
    p.add(new THREE.Mesh(g.build(), this.mat)); p.position.set(-.17, .91, -1.0); this.rider.m.body.add(p); this.sw = [0, 0, 0, 0];
  }
  // your mother's coat, on foot and on the scooter, unless you've bought something else since
  coat() { this.walk.wear(); }
  // one lamp, at the end of the pier, for somebody who isn't coming
  two() { const [x, z] = [-372, 40], m = this.pl = new THREE.Mesh(geoOf('lamp'), this.mat); let p = [-364, 40]; for (let i = 0; i < 24; i++) if (clearAt(x + i * .5, z, .3)) { p = [x + i * .5, z]; break; } m.position.set(p[0], ground(p[0], p[1]) + .004, p[1]); m.scale.setScalar(2.4); this.scene.add(m); }
  // white flowers in the park
  flowers() {
    const r = rng(808), l = [], [cx, cz] = AT.park; for (let t = 0; t < 900 && l.length < 120; t++) { const a = r() * TAU, d = 6 + Math.sqrt(r()) * 30, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (clearAt(x, z, .35) && this.grass(x, z)) l.push([x, .185, z, r() * TAU, .7 + r() * .6, r()]); }
    this.fl = l; this.beds = new THREE.InstancedMesh(geoOf('white'), this.mat, l.length); this.beds.frustumCulled = false; this.beds.count = l.length; this.scene.add(this.beds); this.grow(this.k.flowers);
  }
  grass(x, z) { const dx = x - 53.5, dz = z - 127; return Math.abs(dx) > 3.6 && Math.abs(dz) > 3.6 && Math.hypot(dx, dz) > 9.8 && Math.hypot(dx - 17, dz - 16) > 4.8 && Math.sin(x * .31) + Math.sin(z * .27 + 1.3) > .1; } // off the paths, in drifts, not a grid
  grow(k) { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); this.fl.forEach(([x, y, z, a, s, d], i) => { const e = ease(clamp(k * 1.6 - d * .6, 0, 1)); m.compose(new THREE.Vector3(x, y - .2 * (1 - e), z), q.setFromAxisAngle(Y, a), new THREE.Vector3(1, 1, 1).multiplyScalar(Math.max(.001, s * e))); this.beds.setMatrixAt(i, m); }); this.beds.instanceMatrix.needsUpdate = true; }
  // lanterns on the river; they fade in upstream and out downstream
  river() { const r = rng(515); this.la = Array.from({ length: 46 }, () => [-380 - r() * 34, r() * 220, .35 + r() * .35, r() * TAU, .8 + r() * .5]); this.lan = new THREE.InstancedMesh(geoOf('lantern'), this.mat, 46); this.lan.frustumCulled = false; this.scene.add(this.lan); }
  // paper lanterns, going up from the river one after another
  vigil() { const r = rng(717); this.up = Array.from({ length: 54 }, (_, i) => [-384 - r() * 70, -110 + r() * 260, i / 54 + r() * .01, r() * TAU, .9 + r() * .6, 3 + r() * 9]); this.sky = new THREE.InstancedMesh(geoOf('paper'), this.mat, 54); this.sky.frustumCulled = false; this.scene.add(this.sky); }
  step(dt, me) {
    const t = this.t = (this.t || 0) + dt, S = this.S; for (const k in this.on) if (this.k[k] < 1) { this.k[k] = Math.min(1, this.k[k] + dt * (k === 'flowers' ? .16 : k === 'lane' ? .3 : .8)); if (k === 'flowers') this.grow(this.k[k]); if (k === 'lane') this.light(this.k[k]); }
    if (this.charm) { const q = this.rider, w = this.sw, a = clamp(((q.v - (this.pv ?? q.v)) / Math.max(dt, .001)) * .035, -.7, .7), b = -q.lean * 1.1; this.pv = q.v; w[1] += ((a - w[0]) * 60 - w[1] * 3.2) * dt; w[0] += w[1] * dt; w[3] += ((b - w[2]) * 60 - w[3] * 3.2) * dt; w[2] += w[3] * dt; this.charm.rotation.set(clamp(w[0], -1, 1) + Math.sin(t * 1.7) * .02, 0, clamp(w[2], -1, 1)); this.charm.scale.setScalar(Math.max(.001, ease(this.k.radio))); }
    if (this.beds) this.beds.visible = Math.hypot(me.x - AT.park[0], me.z - AT.park[1]) < 160; if (this.lamps) this.lamps.visible = Math.hypot(me.x - AT.cats[0], me.z - AT.cats[1]) < 170;
    if (this.lan) { const near = me.x < -250; this.lan.visible = near; if (near) { const m = this.lm ||= new THREE.Matrix4(), k = ease(this.k.river); this.la.forEach(([x, z0, v, a, s], i) => { const u = ((z0 + t * v) % 220) / 220, z = -90 + u * 220, e = s * k * ease(clamp(Math.min(u, 1 - u) * 12, 0, 1)); m.makeScale(Math.max(.001, e), Math.max(.001, e), Math.max(.001, e)); m.setPosition(x + Math.sin(t * .22 + a) * 1.1, -.1 + Math.sin(t * 1.1 + a) * .035, z); this.lan.setMatrixAt(i, m); }); this.lan.instanceMatrix.needsUpdate = true; } }
if (this.sky) { const near = me.x < -90 && !(S.foot && this.walk.foot.room); this.sky.visible = near; if (near) { const m = this.sm ||= new THREE.Matrix4(), k = ease(this.k.vigil); this.up.forEach(([x, z, p, a, s, d], i) => { const u = (p + t / 95) % 1, e = Math.max(.001, s * k * ease(clamp(u * 22, 0, 1)) * ease(clamp((1 - u) * 7, 0, 1))); m.makeScale(e, e, e); m.setPosition(x - u * u * 60 + Math.sin(t * .13 + a) * d * u, .2 + u * 96, z + Math.sin(t * .11 + a * 2) * d * u); this.sky.setMatrixAt(i, m); }); this.sky.instanceMatrix.needsUpdate = true; } }
  }
}

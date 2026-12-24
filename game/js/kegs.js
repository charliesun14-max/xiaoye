// Things that go up. Gas bottles stand outside the kitchens and on the building sites, as they do all over the city: put a bullet in one and it takes whoever is beside it.
// The petrol bottles that Pan's people throw are in here too: a ring on the ground, a second to move, and fire for a while.
import { KEGS } from './abroad.js';
import { THREE, GB, M, col, rng, clamp } from './core.js';
import { solid, heightAt, kerbAt, slabs } from './plan.js';
import { open } from './guns.js';

const hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), Y = (x, z) => Math.max(0, heightAt(x, z)) + kerbAt(x, z);
const ember = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,214,130,.85)'); r.addColorStop(.65, 'rgba(255,110,30,.35)'); r.addColorStop(1, 'rgba(255,60,10,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); };
const bottles = burnt => {
  const g = new GB(), B = burnt ? [[-.2, 0, 1], [.24, .1, 1]] : [[-.26, 0, 0], [.22, .06, 0], [0, .42, 0]], c = col(burnt ? '#141212' : '#59656c'), y = col(burnt ? '#1a1614' : '#8a6420'), red = col(burnt ? '#1a1210' : '#ff3a24');
  for (const [x, z, lie] of B) if (lie) g.geo(new THREE.CylinderGeometry(.17, .17, .8, 12), M(x, .19, z, Math.PI / 2, 0, x * 3), c, .1); else { g.cyl(x, .02, .1, z, .15, .19, 12, y); g.cyl(x, .1, .84, z, .19, .19, 12, c, .06); g.cyl(x, .84, .96, z, .19, .08, 12, c, .06); g.cyl(x, .44, .6, z, .193, .193, 12, red, .9); g.cyl(x, .96, 1.04, z, .035, .035, 7, y, .1); g.cyl(x, 1.02, 1.12, z, .11, .11, 10, y, .05); }
  return g.build();
};
export class Kegs {
  constructor(c) { // scene mats snd cam inner
    Object.assign(this, c); this.l = []; this.fire = []; this.fly = []; this.t = 0; this.shk = 0; const g = [bottles(0), bottles(1)]; this.pool = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(g[0], this.mats.c); m.visible = false; this.scene.add(m); return m; }); this.g = g;
    const map = ember(), mk = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); s.visible = false; s.layers.set(1); s.renderOrder = 8; this.scene.add(s); return { s, t: 0 }; }; this.sp = Array.from({ length: 90 }, mk); this.si = 0;
    const flat = (r0, r1, cl, o) => { const m = new THREE.Mesh(r0 ? new THREE.RingGeometry(r0, r1, 40) : new THREE.CircleGeometry(r1, 32), new THREE.MeshBasicMaterial({ color: cl, transparent: true, opacity: o, blending: o < .5 ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, toneMapped: false, map: r0 ? null : map })); m.rotation.x = -Math.PI / 2; m.visible = false; m.layers.set(1); m.renderOrder = 4; this.scene.add(m); return m; };
    this.ring = Array.from({ length: 4 }, () => flat(1.55, 1.75, '#ff5a2a', .9)); this.pool2 = Array.from({ length: 6 }, () => flat(0, 2.6, '#ff8a3a', .8)); const b = new GB(); b.cyl(0, -.12, .06, 0, .05, .05, 8, col('#4a8a5a'), .5); b.cyl(0, .06, .16, 0, .02, .02, 7, col('#4a8a5a'), .5); b.ball(0, .2, 0, .05, col('#ffb040'), 8, undefined, 1, 7); const bg = b.build(); this.bot = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(bg, this.mats.c); m.visible = false; this.scene.add(m); return m; }); this.place();
  }
  add(x, z, R = null) { this.l.push({ x, z, y: R ? R.fy : Y(x, z), R, live: 1, keg: 1, hp: 1, top: 1, dk: 0, st: 'keg' }); if (!R) solid(x - .42, z - .28, x + .42, z + .58, 1.05); }
  /** where they stand: the places with a story, and kitchens' back steps all over the city */
  place() {
    const P = KEGS || [[-369.2, 132], [-359.4, 126.5], [-366, 119.8], [-361.5, 214.5], [-368.6, 226], [-354.5, 208.4], [-50.5, 9.4], [-33.4, 7.6], [-41.5, 11.2], [-197, 92.6], [-182.6, 92.6], [43.4, -162.8], [57, -162.8]]; for (const [x, z] of P) for (const [a, b] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.3], [0, -1.3], [2, 1.5], [-2, -1.5]]) if (open(x + a, z + b, .75)) { this.add(x + a, z + b); break; }
    const r = rng(7117), doors = this.inner.list.filter(q => !q.up && !q.b?.hub && q.fy < 1); for (let q = 0, n = 0; q < 900 && n < 44; q++) { const s = slabs[r() * slabs.length | 0]; if (s.sp) continue; const E = ['S', 'E', 'N', 'W'].filter(k => s.edge[k] === 'street'); if (!E.length) continue; const k = E[r() * E.length | 0], w = (s.block.sw[k] || 3.6) - .62, h = k === 'S' || k === 'N', x = h ? s.x0 + 2 + r() * (s.x1 - s.x0 - 4) : k === 'W' ? s.x0 + w : s.x1 - w, z = h ? k === 'N' ? s.z0 + w : s.z1 - w : s.z0 + 2 + r() * (s.z1 - s.z0 - 4); if (!open(x, z, .7) || doors.some(d => hyp(d.cx - x, d.cz - z) < 3.4) || this.l.some(o => hyp(o.x - x, o.z - z) < 26)) continue; this.add(x, z); n++; }
  }
  spark(x, y, z, vx, vy, vz, s, T, g = 0) { const p = this.sp[this.si = (this.si + 1) % this.sp.length]; Object.assign(p, { x, y, z, vx, vy, vz, sc: s, T, t: T, g }); p.s.visible = true; }
  /** the one worth shooting at: somebody is standing next to it, and you aren't */
  near(q, f, R = null) { let b = null, bd = 3.1; for (const k of this.l) if (k.live && k.R === R) { const d = hyp(k.x - q.x, k.z - q.z); if (d < bd && hyp(k.x - f.x, k.z - f.z) > 5) { bd = d; b = k; } } return b; }
  boom(k, by) {
    if (!k.live) return; k.live = 0; k.hp = 0; k.gone = this.t; const { x, z } = k, y = k.y; this.snd.boom?.(clamp(1.3 - hyp(x - this.cam.position.x, z - this.cam.position.z) / 70, .15, 1)); this.shk = Math.max(this.shk, clamp(1.2 - hyp(x - this.cam.position.x, z - this.cam.position.z) / 30, 0, 1));
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, v = rnd(1, 7); this.spark(x, y + .6, z, Math.cos(a) * v, rnd(1, 7), Math.sin(a) * v, rnd(1, 2.6), rnd(.35, .9), -3); } this.spark(x, y + 1, z, 0, 1, 0, 7.5, .28); for (let i = 0; i < 10; i++) { const a = Math.random() * 6.28; this.spark(x, y + .5, z, Math.cos(a) * rnd(5, 11), rnd(3, 9), Math.sin(a) * rnd(5, 11), .3, rnd(.6, 1.1), 14); }
    this.burn(x, z, y, 5.5, 0); this.onBoom?.(x, z, y, k.R, by); for (const o of this.l) if (o !== k && o.live && o.R === k.R && hyp(o.x - x, o.z - z) < 5) o.fuse = .28;
  }
  burn(x, z, y, T, hot = 1) { this.fire.push({ x, z, y, t: T, T, hot, h: 0 }); if (this.fire.length > 6) this.fire.shift(); }
  /** a burning bottle, from one place to another */
  toss(a, b, R) { const T = clamp(hyp(b.x - a.x, b.z - a.z) / 13, .85, 1.35); this.fly.push({ a, b, t: 0, T, R }); if (this.fly.length > 4) this.fly.shift(); }
  step(dt) {
    this.t += dt; const c = this.cam.position; this.shk = Math.max(0, this.shk - dt * 2.4); if ((this.nt = (this.nt || 0) - dt) < 0) { this.nt = .3; this.vis = this.l.filter(k => { const d = hyp(k.x - c.x, k.z - c.z); if (!k.live && this.t - k.gone > 40 && d > 95) { k.live = 1; k.hp = 1; } k.d = d; return d < 85 && (!k.R || this.inner.live.has(k.R)); }).sort((a, b) => a.d - b.d); }
    this.pool.forEach((m, i) => { const k = this.vis[i]; m.visible = !!k; if (k) { m.geometry = this.g[k.live ? 0 : 1]; m.position.set(k.x, k.y, k.z); } }); for (const k of this.l) if (k.fuse > 0 && (k.fuse -= dt) <= 0) this.boom(k);
    this.fly = this.fly.filter(q => { q.t += dt / q.T; if (q.t < 1) return true; const { x, z, y } = q.b; this.snd.smash?.(); for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28; this.spark(x, y + .2, z, Math.cos(a) * rnd(1, 4), rnd(1, 4), Math.sin(a) * rnd(1, 4), rnd(.6, 1.5), rnd(.3, .7), 0); } this.burn(x, z, y, 5); return false; });
    this.bot.forEach((m, i) => { const q = this.fly[i], o = this.ring[i]; m.visible = o.visible = !!q; if (!q) return; const t = q.t; m.position.set(q.a.x + (q.b.x - q.a.x) * t, q.a.y + 1.6 + (q.b.y - q.a.y - 1.4) * t + Math.sin(t * Math.PI) * 2.6, q.a.z + (q.b.z - q.a.z) * t); m.rotation.set(t * 11, 0, t * 5); if (Math.random() < .7) this.spark(m.position.x, m.position.y, m.position.z, 0, .4, 0, .35, .3); o.position.set(q.b.x, q.b.y + .03 + i * .004, q.b.z); o.material.opacity = .45 + .45 * Math.sin(t * 22); });
    this.fire = this.fire.filter(q => (q.t -= dt) > 0); this.pool2.forEach((m, i) => { const q = this.fire[i]; m.visible = !!q; if (!q) return; const k = clamp(q.t / 1.2, 0, 1); m.position.set(q.x, q.y + .05 + i * .005, q.z); m.material.opacity = k * (.42 + .12 * Math.sin(this.t * 17 + i)); if (Math.random() < dt * 34 * k) { const a = Math.random() * 6.28, r = Math.random() * 1.4; this.spark(q.x + Math.cos(a) * r, q.y + .15, q.z + Math.sin(a) * r, 0, rnd(1, 2.4), 0, rnd(.5, 1.2) * k, rnd(.4, .8)); } });
    for (const p of this.sp) if (p.t > 0) { p.t -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = clamp(p.t / p.T, 0, 1); p.s.visible = p.t > 0; p.s.position.set(p.x, p.y, p.z); p.s.scale.setScalar(p.sc * (.5 + (1 - k) * .7)); p.s.material.opacity = k * k; }
  }
}

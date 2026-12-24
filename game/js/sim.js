// Life on the street: traffic that obeys the lights, people on the pavement, rows of parked scooters.
import { clearRun } from './yardtext.js';
import { THREE, GB, M, rng, col, clamp, lerp, TAU, angDiff, UVW } from './core.js';
import { VR, HR, slabs, MARKET, heightAt, kerbAt, collide, exists, drivable, isMarket, W0, E0, S0, SINKS, BRIDGE } from './plan.js';
import { MAP } from './maps.js';
import { material, U } from './render.js';
import { solidGeo, glassGeo } from './wheels.js';
import { carGlass, coarse } from './bodywork.js';
import { FLEET } from './fleet.js';
import { DRESS } from './dress.js';
import { cast } from './cast.js';
import { dim } from './lean.js';
import { trafficScooterGeo, parkedGeo, parkedFar, personGeo, personMat, poseMat, joints, umbrellaGeo } from './models.js';
import { ACTS, sample } from './acts.js';
import { hand } from './pose.js';

import { tumble, shove, leap, brace, fell, down, shunted, tip } from './knocks.js';
import { settle } from './springs.js';

const r = rng(4242), D = new THREE.Object3D(); D.rotation.order = 'YXZ';
export const LANES = R => { const w = R.w; return R.lanes || (R.mid > 8 ? [R.mid - 2, R.mid + 2.6] : w >= 26 ? [4, 9.4] : w >= 24 ? [3.3, 8.4] : w >= 20 ? [2.9, 7.2] : [3]); };
/** how high the road is, for cars: only bridges are anything but flat */
const BUMPY = SINKS.length || BRIDGE ? 1 : 0, roadY = (x, z) => BUMPY ? heightAt(x, z) + (BRIDGE && x < -336 && x > BRIDGE.a - 1 ? .155 : .015) : .015;
/** is there a junction of these two, and can you drive on from it in this direction */
const meets = (R, C) => exists(R, C.c, .1) && exists(C, R.c, .1), onward = (R, s, d) => drivable(R, s + d * 40) && drivable(R, s + d * 22);
export const CYCLE = 24;
export const signalAt = t => { const p = t % CYCLE; return { ns: p < 9 ? 'g' : p < 11 ? 'y' : 'r', ew: p < 12 ? 'r' : p < 21 ? 'g' : p < 23 ? 'y' : 'r', cn: Math.ceil(9 - p), ce: Math.ceil(21 - p) }; };

export class Traffic {
  constructor(scene, mat, max = 54) {
    this.max = max; this.v = []; const G = { taxi: solidGeo('taxi'), sedan: solidGeo('sedan'), van: solidGeo('van'), bus: solidGeo('bus'), coupe: solidGeo('coupe'), police: solidGeo('police') }; this.truckGeo = solidGeo('truck');
    this.T = { taxi: { g: G.taxi, w: 1.76, l: 4.4, p: .27, c: ['#f5b81a'] }, sedan: { g: G.sedan, w: 1.76, l: 4.4, p: .2, c: ['#cdd1d6', '#17191d', '#8d959c', '#3a4d66', '#7a2226', '#a8adb4'] }, van: { g: G.van, w: 1.5, l: 3.5, p: .1, c: ['#3f6f9f', '#cfd3d2', '#5f7f6a'] }, bus: { g: G.bus, w: 2.45, l: 10.9, p: .05, c: ['#d0d4d4', '#b9cbd8'] }, scoot: { g: trafficScooterGeo(), w: .7, l: 1.9, p: .3, c: ['#c8352c', '#e8e6df', '#2a2c33', '#5b7fa3', '#7fb2a0', '#e0a83a'] }, coupe: { g: G.coupe, w: 1.84, l: 4.3, p: .05, c: ['#c81e3a', '#23262e', '#cfd4da', '#e0a83a', '#2a4ac8'] }, police: { g: G.police, w: 1.76, l: 4.4, p: .03, c: ['#c9ced6'] } };
    for (const k in FLEET.c) Object.assign(this.T[k], { c: FLEET.c[k], p: FLEET.p[k] });
    for (const k in this.T) { const t = this.T[k]; t.m = new THREE.InstancedMesh(t.g, mat, k === 'scoot' ? 40 : 30); t.m.frustumCulled = false; t.m.setColorAt(0, new THREE.Color()); scene.add(t.m); const w = k !== 'scoot' && glassGeo(k); if (w) { t.pane = new THREE.InstancedMesh(w, carGlass(), 1); t.pane.instanceMatrix = t.m.instanceMatrix; t.pane.count = 0; t.pane.frustumCulled = false; t.pane.renderOrder = 5; t.pane.layers.set(1); scene.add(t.pane); } const lite = coarse(t.g, k === 'scoot' ? .05 : .085); cast(t.m, 0, coarse(t.g, k === 'scoot' ? .06 : .12)); t.f = new THREE.InstancedMesh(lite, mat, t.m.instanceMatrix.count); t.f.frustumCulled = false; t.f.setColorAt(0, new THREE.Color()); scene.add(t.f); const rough = coarse(t.g, k === 'scoot' ? .1 : .16); t.h = new THREE.InstancedMesh(rough, mat, t.m.instanceMatrix.count); t.h.frustumCulled = false; t.h.setColorAt(0, new THREE.Color()); scene.add(t.h); dim(t.m, lite); dim(t.f, rough); if (w) { t.pane2 = new THREE.InstancedMesh(w, carGlass(), 1); t.pane2.instanceMatrix = t.f.instanceMatrix; t.pane2.count = 0; t.pane2.frustumCulled = false; t.pane2.renderOrder = 5; t.pane2.layers.set(1); scene.add(t.pane2); } }
    this.clock = 0; this.honk = null;
  }
  lanePos(o) { const R = o.h ? HR[o.i] : VR[o.i]; o.h ? (o.x = o.s, o.z = R.c + o.dir * o.off, o.yaw = o.dir * Math.PI / 2) : (o.z = o.s, o.x = R.c - o.dir * o.off, o.yaw = o.dir > 0 ? 0 : Math.PI); }
  /** on the lane, and as far out of it as it takes to get round something */
  line(o) { this.lanePos(o); if (o.ev) { o.x += Math.cos(o.yaw) * o.ev; o.z -= Math.sin(o.yaw) * o.ev; o.yaw += o.et || 0; } }
  /** what is standing in the road: cars left there, and you if you have been sitting there a while */
  still(P, dt) { const S = this.st ||= []; S.length = 0; this.pst = Math.abs(P.v || 0) < .3 ? (this.pst || 0) + dt : 0; if (this.cars) for (const m of this.cars()) if (!(m.auto && !m.auto.done && !m.auto.stop) && !m.gone1 && m.q.med === 'road' && Math.abs(m.v) < .5) S.push({ x: m.x, z: m.z, yaw: m.h, l: m.l, w: m.w }); if (this.pst > 2.2 && !P.in) S.push({ x: P.x, z: P.z, yaw: P.yaw || 0, l: P.l || 1.9, w: P.w || .7, me: 1 }); return S; }
  /** how far to pull out to get round what is ahead: [how far, how near it is], or nothing */
  round(o, S, all, red) {
    const h = o.h ? o.dir * Math.PI / 2 : o.dir > 0 ? 0 : Math.PI, fx = Math.sin(h), fz = Math.cos(h), R = o.h ? HR[o.i] : VR[o.i]; let best = null; for (const p of S) { const dx = p.x - o.x, dz = p.z - o.z, f = dx * fx + dz * fz, al = Math.abs(Math.cos(p.yaw - h)), pl = (p.l * al + p.w * (1 - al)) / 2, gap = f - o.l / 2 - pl; if (gap < -(o.l + pl * 2 + 1.2) || gap > 24 || p.me && red) continue; const lr = dz * fx - dx * fz - (o.ev || 0), half = (o.w + p.w * al + p.l * (1 - al)) / 2 + .45; if (Math.abs(lr) >= half) continue; const right = -(half + lr), ev = lr < -.2 && o.off - right < R.w / 2 - o.w / 2 - .15 ? right : half - lr; if (!best || Math.abs(ev) > Math.abs(best[0])) best = [ev, Math.min(gap, best?.[1] ?? 99), 0]; }
    if (best && best[0] > .2 && o.off - best[0] < o.w / 2 + .2) for (const p of all) { if (p === o || p.turn) continue; const dx = p.x - o.x, dz = p.z - o.z, f = dx * fx + dz * fz; if (f < 0 || f > 42 || Math.cos(p.yaw - h) > -.5) continue; if (Math.abs(dz * fx - dx * fz - (o.ev || 0) + best[0]) < (o.w + p.w) / 2 + .3) { best[2] = 1; break; } } return best;
  }
  spawn(px, pz, near, cam) {
    for (let q = 0; q < 14; q++) {
      const h = r() < .5 ? 1 : 0, A = h ? HR : VR, W = A.map(a => a.w); let i = 0, t = r() * W.reduce((a, b) => a + b * b, 0); for (; i < A.length - 1; i++) { t -= W[i] * W[i]; if (t <= 0) break; }
      const R = A[i], on = r.pick(R.on), s = r.range(on[0] + 8, on[1] - 8); if (!drivable(R, s) || !drivable(R, s + 10) || !drivable(R, s - 10)) continue;
      let u = r(), k = 'sedan'; for (const n in this.T) { if ((u -= this.T[n].p) < 0) { k = n; break; } }
      const w = R.w; if (k === 'bus' && (w < 20 || R.w !== 20 && R.truss)) k = 'taxi'; const T = this.T[k], ls = LANES(R), li = r.int(0, ls.length - 1);
      const o = { h, i, s, dir: r() < .5 ? 1 : -1, k, T, l: T.l, w: T.w, off: k === 'scoot' ? w / 2 - 1.5 - r() * .5 : k === 'bus' ? ls[ls.length - 1] : ls[li], v: 7, max: k === 'bus' ? 9 : k === 'scoot' ? r.range(10, 14) : r.range(9, 13), c: new THREE.Color(r.pick(T.c)), stuck: 0, ghost: 0, lean: 0 }; o.hex = r.pick(T.c); o.c.set(o.hex);
      this.lanePos(o); const dx = o.x - px, dz = o.z - pz, d = Math.hypot(dx, dz); if (d < near || d > 200) continue; if (cam && d < 120 && (dx * cam.x + dz * cam.z) / d > .3) continue;
      const cross = (h ? VR : HR).some(c => Math.abs(s - c.c) < c.w / 2 + 6 && meets(R, c)); if (cross) continue; if (this.v.some(p => Math.hypot(p.x - o.x, p.z - o.z) < 9 + (p.l + o.l) / 2) || this.st?.some(p => Math.hypot(p.x - o.x, p.z - o.z) < 14 + (p.l + o.l) / 2)) continue; this.v.push(o); return;
    }
  }
  choose(o) { // what to do at the next junction
    const cs = o.h ? VR : HR, me = o.h ? HR[o.i] : VR[o.i]; let j = -1; for (let k = 0; k < cs.length; k++) { const q = o.dir > 0 ? k : cs.length - 1 - k; if ((cs[q].c - o.s) * o.dir > cs[q].w / 2 + .5 && meets(me, cs[q])) { j = q; break; } }
    if (j < 0) { const end = me.on.map(q => o.dir > 0 ? q[1] : q[0]).find(q => (q - o.s) * o.dir > 0); if (end === undefined) { o.dead = 1; return; } o.next = { j: -1, C: { c: end, w: 0 }, act: 'u' }; return; } const C = cs[j], opts = []; // a road that just stops: turn round
    if (onward(me, C.c, o.dir)) opts.push('s', 's', 's');
    for (const nd of [1, -1]) if (onward(C, me.c, nd)) { const right = o.h ? nd === o.dir : nd === -o.dir; opts.push(nd); if (right) opts.push(nd); }
    o.next = { j, C, act: opts.length ? r.pick(opts) : 'u' };
  }
  step(dt, t, pl, hour, cam) {
    this.clock = t; const sig = signalAt(t), want = Math.round(this.max * (this.thin || 1) * (hour < 23 ? 1 : hour < 28 ? lerp(1, .38, (hour - 23) / 3 > 1 ? 1 : (hour - 23) / 3) : .5)), P = pl;
    for (let i = this.v.length - 1; i >= 0; i--) { const o = this.v[i]; if (o.dead || Math.hypot(o.x - P.x, o.z - P.z) > 215) this.v.splice(i, 1); }
    for (let k = 0; k < 2 && this.v.length < want; k++) this.spawn(P.x, P.z, 75, cam);
    const all = this.extra ? this.v.concat(this.extra) : this.v, flat = this.flat, S = this.still(P, dt);
    for (const o of this.v) {
      const fx = Math.sin(o.yaw), fz = Math.cos(o.yaw); let tgt = o.max, red = false;
      if (!o.turn) {
        if (!o.next) this.choose(o); if (o.dead) continue; const C = o.next.C, edge = C.c - o.dir * (C.w / 2), dist = (edge - o.s) * o.dir, stop = dist - 5 - o.l / 2 + (o.k === 'scoot' ? .2 : 0), st = C.w ? o.h ? sig.ew : sig.ns : 'g';
        if (stop > -1 && (st === 'r' || (st === 'y' && stop > o.v * .7))) { tgt = Math.min(tgt, Math.sqrt(Math.max(0, stop) * 6.5)); if (stop < .4) tgt = 0; red = stop < 30; }
        if (o.next.act !== 's') tgt = Math.min(tgt, Math.max(4.6, dist * .55 + 4.6));
      } else tgt = Math.min(tgt, 5.2);
      // round anything left standing in the lane, once nothing is coming the other way
      let ev = 0, wait = 0; if (S.length && !o.turn && !(o.next.act !== 's' && (o.next.C.c - o.s) * o.dir < o.next.C.w / 2 + 3)) { const g = this.round(o, S, all, red); if (g) { if (g[2] && g[1] > 0 && Math.abs((o.ev || 0) - g[0]) > .4) { wait = 1; tgt = Math.min(tgt, Math.sqrt(Math.max(0, g[1] - 6.5) * 6.5)); } else { ev = g[0]; tgt = Math.min(tgt, Math.abs(ev - (o.ev || 0)) > .25 ? 3 + Math.max(0, g[1]) * .3 : 7.5); } } }
      let blocked = null; const look = 4 + o.v * 1.25 + o.l / 2;
      if (o.ghost <= 0) { const chk = (p, pl2, pw) => { const dx = p.x - o.x, dz = p.z - o.z, f = dx * fx + dz * fz; if (f <= .1 || f > look + pl2) return; const lat = Math.abs(dx * fz - dz * fx), al = Math.abs(Math.cos(p.yaw - o.yaw)); if (lat > (o.w + pw * al + pl2 * (1 - al)) / 2 + .22) return; const gap = f - o.l / 2 - (pl2 * al + pw * (1 - al)) / 2; const s = clamp((gap - 1.1) * 1.5, 0, 30); if (s < tgt) { tgt = s; blocked = p; } }; for (const p of all) if (p !== o && !(p.turn && o.turn) && !(p.auto && (p.auto.done || p.auto.stop) && Math.abs(p.v) < .5)) chk(p, p.l, p.w); if (flat) for (const p of flat) chk(p, 1.6, 1.6); if (o.turn) for (const p of S) if (!p.me) chk(p, p.l, p.w); if (!(this.pst > 2.2 && !P.in && (ev || wait || o.ev))) chk(P, P.l || 1.9, P.w || .7); }
      if (o.stop > 0) { o.stop -= dt; tgt = 0; red = true; } const v0 = o.v; // hit, and pulling themselves together
      o.v = tgt < o.v ? Math.max(tgt, o.v - 11 * dt) : Math.min(tgt, o.v + 3.6 * dt);
      if (o.v < .25 && blocked && !red) { o.stuck += dt; if (blocked === P && o.stuck > 1.4 && this.honk) { this.honk(o); o.stuck = -2; if ((o.hk = (o.hk || 0) + 1) > 2) { o.hk = 0; o.stuck = 0; o.ghost = 3; } } if (o.stuck > 7) { o.ghost = 2.5; o.stuck = 0; } } else o.stuck = Math.max(0, o.stuck - dt); o.ghost -= dt; o.dive = lerp(o.dive || 0, clamp((v0 - o.v) / Math.max(dt, .004) * (o.k === 'bus' ? .0022 : .0042), -.02, .045), Math.min(1, dt * 7)); if (o.kn) o.yaw -= o.kn.r + o.kn.st;
      if (ev || o.ev) { const e0 = o.ev || 0, m = .42 * o.v * dt; o.ev = e0 + clamp((ev - e0) * Math.min(1, dt * 3), -m, m); if (!ev && Math.abs(o.ev) < .02) o.ev = 0; o.et = lerp(o.et || 0, o.v > .3 ? Math.atan2(o.ev - e0, o.v * dt) : 0, Math.min(1, dt * 8)); }
      const ds = o.v * dt; let ty = 0;
      if (o.turn) { const q = o.turn; q.t += ds / q.L; const k = Math.min(1, q.t), a = 1 - k, x = a * a * q.a[0] + 2 * a * k * q.b[0] + k * k * q.c[0], z = a * a * q.a[1] + 2 * a * k * q.b[1] + k * k * q.c[1], dx = 2 * a * (q.b[0] - q.a[0]) + 2 * k * (q.c[0] - q.b[0]), dz = 2 * a * (q.b[1] - q.a[1]) + 2 * k * (q.c[1] - q.b[1]); o.x = x; o.z = z; const ny = Math.atan2(dx, dz); ty = angDiff(o.yaw, ny); o.yaw = ny; if (q.t >= 1) { Object.assign(o, q.n); o.turn = null; o.next = null; o.ev = o.et = 0; this.lanePos(o); } }
      else { o.s += ds * o.dir; const C = o.next.C, e = C.c - o.dir * (C.w / 2 + .8); if ((o.s - e) * o.dir > 0) { if (o.next.act === 's') { if ((o.s - C.c) * o.dir > C.w / 2 + .6) o.next = null; } else if (o.next.act === 'u') { const me = o.h ? HR[o.i] : VR[o.i], ls = LANES(me), n = { h: o.h, i: o.i, dir: -o.dir, off: o.k === 'scoot' ? me.w / 2 - 1.7 : ls[ls.length - 1], s: o.s - o.dir * 2 }, T = { ...n }; this.lanePos(T); this.line(o); const a = [o.x, o.z], c = [T.x, T.z], b = o.h ? [o.x + o.dir * 9, (a[1] + c[1]) / 2] : [(a[0] + c[0]) / 2, o.z + o.dir * 9]; o.turn = { a, b, c, t: 0, n, L: Math.hypot(a[0] - c[0], a[1] - c[1]) + 7 }; } else { const nd = o.next.act, me = o.h ? HR[o.i] : VR[o.i], ls = LANES(C), off = o.k === 'scoot' ? C.w / 2 - 1.7 : ls[ls.length - 1]; const n = { h: 1 - o.h, i: o.next.j, dir: nd, off, s: me.c + nd * (me.w / 2 + .8) }, T = { ...n }; this.lanePos(T); this.line(o); const a = [o.x, o.z], c = [T.x, T.z], b = o.h ? [c[0], a[1]] : [a[0], c[1]]; o.turn = { a, b, c, t: 0, n, L: (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * .82 + .1 }; } } if (!o.turn) this.line(o); }
      if (o.kn) { shunted(o, dt, all); const K = o.kn; if (K) { o.x += K.x; o.z += K.z; o.yaw += K.r + K.st; } } settle(o, dt); o.tp = o.tip ? tip(o, dt) : 0;
      o.lean = lerp(o.lean, clamp(-ty / Math.max(dt, .001) * .16, -.45, .45), Math.min(1, dt * 7));
    }
    const n = {}, f = {}, h = {}; for (const k in this.T) n[k] = f[k] = h[k] = 0; const ex = this.eye || { x: pl.x, z: pl.z };
    for (const o of this.v) { if (o.hide || this.veil && this.veil.y < 5 && veiled(this.veil, o.x, o.z, o.l / 2 + .3)) continue; const T = o.T, d2 = (o.x - ex.x) ** 2 + (o.z - ex.z) ** 2, fr = d2 > (o.fr ? 21 : 24) ** 2; o.fr = fr; const far = d2 > (o.far ? 58 : 63) ** 2; o.far = far; const i = far ? h[o.k]++ : fr ? f[o.k]++ : n[o.k]++, m = far ? T.h : fr ? T.f : T.m; if (i >= m.instanceMatrix.count) continue; o.y = roadY(o.x, o.z); const slant = BRIDGE && o.x < BRIDGE.a && o.x > BRIDGE.d ? Math.atan2(roadY(o.x - Math.sin(o.yaw), o.z) - roadY(o.x + Math.sin(o.yaw), o.z), 2) : 0; D.position.set(o.x, o.y + (o.tp ? Math.sin(Math.abs(o.tp)) * .24 : 0), o.z); D.rotation.set(slant + (o.k === 'scoot' ? 0 : (o.dive || 0) + (o.jp || 0)), o.yaw, o.k === 'scoot' ? o.lean - (o.tp || 0) : o.jr || 0); D.updateMatrix(); m.setMatrixAt(i, D.matrix); m.setColorAt(i, o.c); }
    for (const k in this.T) { const T = this.T[k]; for (const [m, c, p] of [[T.m, n[k], T.pane], [T.f, f[k], T.pane2], [T.h, h[k]]]) { m.count = Math.min(c, m.instanceMatrix.count); m.visible = m.count > 0; if (m.dim) { m.dim.count = m.count; m.dim.visible = m.visible; } if (p) p.count = m.count; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
  }
}

const dogGeo = () => { const g = new GB(), w = [1, 1, 1], k = col('#1a1618'), S = [1, 0]; g.limb([0, .3, -.2], [0, .32, .16], .1, .11, w, 0, S, 8); g.ball(0, .46, .27, .095, w, 0, S, 1, 8); g.ball(0, .43, .37, .05, w, 0, S, .9, 6); g.ball(0, .445, .415, .018, k); for (const s of [-1, 1]) { g.geo(new THREE.ConeGeometry(.035, .09, 4), M(s * .06, .56, .25), w, 0, S); g.ball(s * .04, .485, .345, .014, k); for (const z of [-.18, .14]) g.cyl(s * .06, 0, .28, z, .024, .034, 5, w, 0, S); } g.limb([0, .36, -.26], [0, .5, -.36], .03, .02, w, 0, S, 5); g.cyl(0, .38, .42, .2, .075, .075, 8, col('#d8302a')); g.limb([0, .4, .2], [.42, .95, -.35], .006, .006, col('#d8302a'), 0, undefined, 3); return g.build(); };

// ================= people =================
const SHIRT = DRESS.shirts.map(col), PANTS = DRESS.pants.map(col);
/** while somebody talks: is this in the picture, and nearer than they are? m is how wide it is, from its middle */
const veiled = (V, x, z, m) => { const ex = x - V.x, ez = z - V.z, t = ex * V.ux + ez * V.uz, o = Math.abs(ex * V.uz - ez * V.ux); return t > -m && t < V.L - .25 + (m > 1 ? m * .5 : 0) && o < Math.max(0, t) * V.w + m; };
export class Crowd {
  constructor(scene, nWalk = 150, nMarket = 90, nCross = 34, nJog = 10) {
    const looks = DRESS.looks;
    this.p = []; this.nk = looks.length; this.kinds = [0, 1, 2].flatMap(q => looks.map(o => { const lod = q === 1 ? 1 : 0, g = personGeo({ ...o, lod, detail: q === 2 ? 1 : 0 }), n = q === 2 ? 8 : lod ? 80 : 30, m = new THREE.InstancedMesh(g, lod ? personMat() : poseMat(), n), J = lod ? null : joints(g, n); const A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('iA', A); g.setAttribute('iB', B); m.frustumCulled = false; scene.add(m); if (!lod) cast(m, 2); return { m, A, B, J, n: 0, max: n }; }));
    { const g = new GB(); g.cube(0, .02, 0, .075, .15, .012, col('#17181d')); g.cube(0, .02, -.0075, .064, .132, .002, col('#8fd0ff'), 1.6); this.phones = new THREE.InstancedMesh(g.build(), material({ COLONLY: 1 }), 60); this.phones.frustumCulled = false; this.phones.count = 0; scene.add(this.phones); }
    this.um = new THREE.InstancedMesh(umbrellaGeo(), material({ COLONLY: 1 }), 200); this.um.frustumCulled = false; this.um.setColorAt(0, new THREE.Color()); scene.add(this.um);
    for (let i = 0; i < nWalk + nMarket + nCross + nJog; i++) this.p.push({ mk: i >= nWalk && i < nWalk + nMarket, cr: i >= nWalk + nMarket && i < nWalk + nMarket + nCross, jog: i >= nWalk + nMarket + nCross, dog: i < nWalk && i % 13 === 3, k: r.int(0, 9), sh: r.pick(SHIRT), pa: r.pick(PANTS), uc: new THREE.Color(r.pick(['#d8362a', '#2a6fa8', '#f2c21a', '#e8e8e4', '#2f8a6a', '#e07aa0', '#1f2126', '#8a5ad0'])), ph: r() * 6, sp: r.range(.9, 1.55), h: r.range(.9, 1.06), ox: 0, oz: 0, x: 1e5, z: 0, yaw: 0, on: r(), hab: r(), hw: 0 });
    for (const p of this.p) p.dc = new THREE.Color(r.pick(['#d8a86a', '#f0ead8', '#2a2624', '#a86a3a', '#e8d0a8'])); this.dogs = new THREE.InstancedMesh(dogGeo(), material({ COLONLY: 1 }), 14); this.dogs.frustumCulled = false; this.dogs.setColorAt(0, new THREE.Color()); this.dogs.count = 0; scene.add(this.dogs);
    this.slabs = slabs.filter(s => !s.sp || !['temple', 'park', 'gap', 'bank'].includes(s.sp));
  }
  place(p, px, pz, first) {
    p.low = undefined; p.kn = null; p.ox = p.oz = 0;
    if (p.jog) { if (p.k % 2 && SINKS[0] && !SINKS[0].wet) { const s = SINKS[0]; if (Math.abs(px - s.x0) > 70) { p.ready = 0; return; } p.a = s.z0 + 8; p.b = s.z1 - 6; p.hz = 0; p.c = r() < .5 ? s.x0 + 3.1 : s.x1 - 1.6; p.low = s.y; p.t = clamp(pz + r.range(-90, 90), p.a, p.b); p.d = r() < .5 ? -1 : 1; p.sp = r.range(1, 1.5); p.ready = 1; return; } if (Math.abs(px + 350) > 130) { p.ready = 0; return; } [p.a, p.b] = clearRun(pz, -255, BRIDGE ? 250 : 196); p.hz = 0; p.c = r.range(-368, -361); p.t = clamp(pz + r.range(-90, 90), p.a, p.b); p.d = r() < .5 ? -1 : 1; p.sp = r.range(2.4, 3.6); p.ready = 1; return; }
    if (p.cr) { // someone waiting to cross
      const l = []; for (const v of VR) for (const h of HR) if (Math.hypot(v.c - px, h.c - pz) < 85 && !v.far && meets(v, h) && drivable(p.hz ? v : h, p.hz ? h.c + 20 : v.c + 20)) l.push([v, h]); if (!l.length) { p.ready = 0; return; } const [v, h] = r.pick(l); p.hz = r() < .5 ? 1 : 0; const A = p.hz ? v : h, B = p.hz ? h : v, side = r() < .5 ? -1 : 1; p.c = B.c + side * (B.w / 2 + 1.2 + r() * (A.mid > 8 ? 1.6 : 2.5)); p.a = A.c - A.w / 2 - .7 - r() * .9; p.b = A.c + A.w / 2 + .7 + r() * .9; if (p.hz ? p.b > E0 + 7 || p.a < W0 - 8 : Math.abs(p.c) > 460) { p.ready = 0; return; } p.d = r() < .5 ? -1 : 1; p.t = p.d > 0 ? p.a : p.b; p.go = 0; p.wt = r() * .9; p.cs = Math.max(1.25, (p.b - p.a) / 11.4); p.ready = 1; return; }
    if (p.mk) { p.stand = r() < .42; p.side = r() < .5 ? -1 : 1; p.d = r() < .5 ? -1 : 1; p.s = r.range(MARKET.a + 4, MARKET.b - 4); p.lane = MARKET.h ? p.stand ? r.range(.6, 6.4) : r.range(2.4, 6.6) : p.stand ? 4.75 : r.range(2.7, 4.4); p.ready = 1; return; }
    for (let q = 0; q < 12; q++) { const s = r.pick(this.slabs), E = ['S', 'E', 'N', 'W'].filter(k => s.edge[k] === 'street'); if (!E.length) continue; const k = r.pick(E), sw = s.block.sw[k] || 3.6, inn = sw - 1.05 + r() * .5; const h = k === 'S' || k === 'N'; const a = h ? s.x0 : s.z0, b = h ? s.x1 : s.z1, t = r.range(a + 1, b - 1), c = k === 'S' ? s.z1 - inn : k === 'N' ? s.z0 + inn : k === 'E' ? s.x1 - inn : s.x0 + inn; const x = h ? t : c, z = h ? c : t, d = Math.hypot(x - px, z - pz); if (d > 105 || (!first && d < 45)) continue; Object.assign(p, { hz: h, a: a + .9, b: b - .9, c, t, d: r() < .5 ? -1 : 1, ready: 1 }); return; }
    p.ready = 0;
  }
  /** is somebody about to run into this one, or doing it now? */
  meet(p, x, z, MV, clk, dt) {
    const N = this.kn; for (const m of MV) {
      const dx = x - m.x, dz = z - m.z, sp = Math.abs(m.v), R = m.l / 2 + 1 + sp * .9; if (dx * dx + dz * dz > R * R || Math.abs((p.low ?? 0) - (m.y || 0)) > 2) continue; const s = Math.sin(m.h), c = Math.cos(m.h), f = dx * s + dz * c, l = dx * c - dz * s;
      if (m.foot) { const d = Math.hypot(dx, dz); if (d < .52 && sp > 1.6 && !p.kn && !(p.bt > clk) && f > -.1) { p.bt = clk + 1.4; const u = d || 1, k = sp > 5 ? 2 : 1; shove(p, x, z, dx / u * 1.3 + s * sp * .3, dz / u * 1.3 + c * sp * .3, k); N?.bumped(p, m, k); } continue; }
      const dir = m.v < 0 ? -1 : 1, hw = m.w / 2 + .2, hl = m.l / 2 + .2, g = f * dir - m.l / 2;
      if (Math.abs(l) < hw && Math.abs(f) < hl) { const q = Math.sign(l) || (Math.random() < .5 ? -1 : 1); if (sp > 3.2 && g > -Math.max(.8, sp * .12)) { const v = Math.min(9, 1 + sp * .52); fell(p, x, z, s * dir * v + c * q * 1.1, c * dir * v - s * q * 1.1, sp); N?.hit(p, m, sp); return; } const e = q * (hw - Math.abs(l)) * Math.min(1, dt * 9); if (p.kn) { p.kn.x += c * e; p.kn.z -= s * e; return; } if (sp < .5) { p.ox += c * e; p.oz -= s * e; return; } shove(p, x + c * e, z - s * e, c * q * 2, -s * q * 2, 1); if (sp > 1) N?.bumped(p, m); return; }
      if (sp > 2.4 && g > 0 && g < sp * .72 + .5 && Math.abs(l) < m.w / 2 + .55 && !p.kn && !(p.dz > clk)) {
        p.dz = clk + 2.2; const q = Math.sign(l) || (Math.random() < .5 ? -1 : 1), t = Math.max(.12, g / sp), ok = Math.random() < (sp < 10 ? .96 : .96 - (sp - 10) * .03); if (!ok) { brace(p, x, z, m.h + (dir > 0 ? Math.PI : 0)); return; } const need = m.w / 2 + .75 - Math.abs(l), v = clamp(need / Math.min(.4, t * .8), 2.2, 7); const K = leap(p, x, z, c * q * v + s * dir * .6, -s * q * v + c * dir * .6, clamp(need / v * 1.25, .24, .5), m.h + q * 1.35); K.back = m.h; N?.missed(p, m); return;
      }
    }
  }
  /** something with wheels has been left on the pavement: walk round it, and never through it. True while it is in the way */
  round(p, x, z, yaw, go, dt) {
    let on = 0; for (const b of this.blocks) {
      const dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > 64) continue; const h = b.h, s = Math.sin(h), c = Math.cos(h), hw = b.w / 2 + .36, hl = b.l / 2 + .36, lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) < hw && Math.abs(lz) < hl) { const px = hw - Math.abs(lx), pz = hl - Math.abs(lz), k = Math.min(Math.min(px, pz), 2.8 * dt), ax = px < pz ? Math.sign(lx) || 1 : 0, az = px < pz ? 0 : Math.sign(lz) || 1; p.ox += (ax * c + az * s) * k; p.oz += (-ax * s + az * c) * k; on = 1; }
      if (!go) { on ||= Math.abs(lx) < hw + .12 && Math.abs(lz) < hl + .12; continue; } const fx = Math.sin(yaw), fz = Math.cos(yaw); let ahead = 0; for (const e of [.5, 1.1, 1.8, 2.6]) { const ax = lx + (fx * c - fz * s) * e, az = lz + (fx * s + fz * c) * e; if (Math.abs(ax) < hw + .06 && Math.abs(az) < hl + .06) { ahead = e; break; } }
      if (ahead) { let lo = 1e9, hi = -1e9; for (const i of [-1, 1]) for (const j of [-1, 1]) { const X = i * hw * c + j * hl * s - dx, Z = -i * hw * s + j * hl * c - dz, q = X * fz - Z * fx; lo = Math.min(lo, q); hi = Math.max(hi, q); } p.wy = p.wy && p.wb === b ? p.wy : -lo < hi ? -1 : 1; p.wb = b; const k = p.wy * Math.min(1.5, .5 + 1.6 / ahead) * dt; p.ox += fz * k; p.oz -= fx * k; on = 1; } else if (Math.abs(lx) < hw + .15 && Math.abs(lz) < hl + .15) on = 1;
    } if (!on) p.wy = 0; return on;
  }
  step(dt, pl, hour, rain) {
    for (const k of this.kinds) k.n = 0; let dn = 0, pn = 0; const cam = this.cam, look = cam.getWorldDirection(this.dir ||= new THREE.Vector3()), far = pl.in && !pl.in.open ? pl.in.up || pl.in.lvl > 0 ? 0 : 45 : 130; const phs = U.uTime.value % CYCLE, MV = this.movers, clk = this.clk || 0; (this.flat ||= []).length = 0; let un = 0; const busy = hour < 23 ? 1 : lerp(1, .22, clamp((hour - 23) / 3.5, 0, 1)), mb = hour < 24 ? 1 : lerp(1, .12, clamp((hour - 24) / 2, 0, 1)), MH = MARKET.h, inM = MH ? Math.hypot(pl.z - MARKET.c, clamp(pl.x, MARKET.a, MARKET.b) - pl.x) < 120 : Math.hypot(pl.x - MARKET.x, clamp(pl.z, MARKET.z0, MARKET.z1) - pl.z) < 120;
    for (const p of this.p) {
      p.vis = 0; if (p.on > (p.mk ? mb : busy) || (p.mk && !inM)) continue; if (!p.ready) { this.place(p, pl.x, pl.z, p.x > 1e4); if (!p.ready) continue; }
      let bx, bz, yaw, amp; const F = this.fear, fd = F ? Math.hypot(p.x - F.x, p.z - F.z) : 99, run = fd < 42; if (run) { const w = p.mk ? Math.sign(p.s - (MH ? F.x : F.z)) || 1 : Math.sign((p.hz ? p.x - F.x : p.z - F.z)) || 1, e = p.mk ? p.s : p.t, end = p.mk ? w > 0 ? MARKET.b - 3 : MARKET.a + 3 : w > 0 ? p.b : p.a; p.cow = (e - end) * w > -.6; p.d = p.cow ? p.d : w; p.fr = 1; if (p.mk) p.stand = false; if (p.cr) p.go = 1; } else if (p.fr) { p.fr = 0; p.cow = false; } const q0 = p.mk ? p.s : p.t; const kn = p.kn, slow = kn ? 0 : p.sore > 0 ? .5 : 1; if (p.sore > 0) p.sore -= dt; if (run && !p.cow && !kn) { if (p.mk) p.s += p.d * dt * 3.4; else p.t += p.d * dt * 3.4; }
      if (p.mk) { if (p.stand) { bx = MARKET.c + p.side * p.lane; bz = p.s; yaw = p.side * Math.PI / 2 + Math.sin(p.ph) * (MH ? 3 : .4); amp = .07; } else { p.s += p.d * p.sp * dt * .7 * slow; if (p.s > MARKET.b - 2 || p.s < MARKET.a + 2) p.d *= -1; bx = MARKET.c + p.side * p.lane; bz = p.s; yaw = p.d > 0 ? 0 : Math.PI; amp = .7; } if (MH) { const q = bx; bx = bz; bz = q; yaw += yaw ? -Math.PI / 2 * (p.stand ? 0 : 1) : p.stand ? 0 : Math.PI / 2; } if (p.stand && (MH ? VR.some(v => Math.abs(bx - v.c) < v.w / 2 + 2) : bz > 77 && bz < 93)) { p.ready = 0; continue; } }
      else if (p.cr) { if (!p.go) { const ok = p.hz ? phs > 11.6 + p.wt && phs < 13 + p.wt : phs > 23.4 || phs < .7 + p.wt; if (ok) p.go = 1; } else { p.t += p.d * p.cs * dt * slow; if (p.t > p.b || p.t < p.a) { p.t = clamp(p.t, p.a, p.b); p.d *= -1; p.go = 0; if (r() < .3) { p.ready = 0; continue; } } } bx = p.hz ? p.t : p.c; bz = p.hz ? p.c : p.t; yaw = p.hz ? p.d * Math.PI / 2 : p.d > 0 ? 0 : Math.PI; amp = p.go ? 1 : .06; if (Math.hypot(bx - pl.x, bz - pl.z) > 100) { p.ready = 0; continue; } }
      else { p.t += p.d * p.sp * dt * slow; if (p.t > p.b || p.t < p.a) { p.d *= -1; p.t = clamp(p.t, p.a, p.b); } bx = p.hz ? p.t : p.c; bz = p.hz ? p.c : p.t; yaw = p.hz ? p.d * Math.PI / 2 : p.d > 0 ? 0 : Math.PI; amp = p.jog ? 1.35 : 1; if (Math.hypot(bx - pl.x, bz - pl.z) > 115) { p.ready = 0; continue; } }
      if (run) { if (p.cow) { if (p.mk) { p.s = q0; if (MH) bx = q0; else bz = q0; } else { p.t = q0; if (p.hz) bx = q0; else bz = q0; } amp = 18.92; } else amp = 1.45; }
      // step out of the scooter's way
      let x = kn ? kn.x : bx + p.ox, z = kn ? kn.z : bz + p.oz; const dx = x - pl.x, dz = z - pl.z, d = Math.hypot(dx, dz), sp = Math.abs(pl.v), rad = pl.w === .5 ? .95 : .75 + (pl.w || .5) * .5 + Math.min(sp, 3) * .13, ox0 = p.ox, oz0 = p.oz;
      if (kn) { } else if (d < rad && d > .01 && (sp < 3 || pl.w === .5)) { const lx = dx / d, lz = dz / d, k = (rad - d) * Math.min(1, dt * 13); const fx = Math.sin(pl.h), fz = Math.cos(pl.h), side = Math.sign(dx * fz - dz * fx) || 1; p.ox += (lx * .4 + fz * side) * k; p.oz += (lz * .4 - fx * side) * k; } else if (this.blocks?.length && this.round(p, x, z, yaw, amp > .3, dt)) { } else { const L = Math.hypot(p.ox, p.oz), k = L ? Math.min(L * .8, 1.15) * dt / L : 0; p.ox -= p.ox * k; p.oz -= p.oz * k; }
      if (MV && MV.length && !(kn && kn.s !== 'bump' && kn.s !== 'brace' && kn.s !== 'glare')) this.meet(p, x, z, MV, clk, dt);
      if (p.kn) { if (tumble(p, dt, this.thud ||= q => this.kn?.landed(q))) { const K = p.kn; x = K.x; z = K.z; amp = K.amp; if (down(p)) this.flat.push(K); } else { const K = p.kn; p.kn = null; if (p.mk) { const s = MH ? K.x : K.z; if (!p.stand) p.s = clamp(s, MARKET.a + 3, MARKET.b - 3); } else p.t = clamp(p.hz ? K.x : K.z, p.a, p.b); const nx = p.mk ? MH ? p.s : bx : p.hz ? p.t : p.c, nz = p.mk ? MH ? bz : p.s : p.hz ? p.c : p.t; bx = nx; bz = nz; p.ox = K.x - bx; p.oz = K.z - bz; } }
      if (!p.kn) { const sl = Math.hypot(p.ox - ox0, p.oz - oz0) / Math.max(dt, .004); if (amp < .3 && sl > .25 && sl < 6) amp = Math.min(.8, .3 + sl * .3); }
      if (!p.kn) { x = bx + p.ox; z = bz + p.oz; } p.x = x; p.z = z; const kq = p.kn;
      if (this.clear && Math.hypot(x - this.clear.x, z - this.clear.z) < this.clear.r) continue; const cx = x - cam.position.x, cz = z - cam.position.z, cd = Math.hypot(cx, cz), beh = cd > 5 && cx * look.x + cz * look.z < -cd * .15 || this.veil && cd < 9 && this.veil.y < 5 && veiled(this.veil, x, z, .5); if (!kq) p.yaw += angDiff(p.yaw, yaw) * Math.min(1, dt * 6); if (beh || cd > far) continue; let K = this.kinds[p.k + (cd < 5 ? this.nk * 2 : 0)]; if (K.n >= K.max) K = this.kinds[p.k]; if (cd > 17 || K.n >= K.max) K = this.kinds[p.k + this.nk]; const i = K.n; if (i >= K.max) continue; p.vis = 1; K.n++;
      const gy = p.low ?? (BUMPY ? heightAt(x, z) : 0) + kerbAt(x, z); D.position.set(x, gy + (kq ? kq.y + kq.hop + Math.sin(kq.tilt) * .14 : 0), z); D.rotation.set(kq ? -kq.tilt * kq.fd : 0, p.yaw, 0); D.scale.setScalar(p.h); D.updateMatrix(); K.m.setMatrixAt(i, D.matrix); K.A.array.set([...p.sh, p.ph], i * 4); K.B.array.set([...p.pa, amp], i * 4);
      if (K.J) { // near enough to see their hands: umbrellas are held, and some people are on the phone, reading it, eating, or looking at the lights
        const um = rain > .15 && !run && !kq && p.on < .7 * busy && !(p.mk && p.stand), st = p.mk && p.stand, w = run || p.jog || kq ? null : um ? 'umb' : st ? ['eat', 'text', 'drink', 'look', 'eat', 'call', 'fold', 'shift'][p.hab * 8 | 0] : p.hab < .1 ? 'text' : p.hab < .17 ? 'call' : p.hab < .24 ? 'carry' : p.cr && !p.go ? ['look', 'shift', 'text', 'fold'][p.hab * 97 % 4 | 0] : null;
        if (w) p.hn = w; p.hw += ((w ? 1 : 0) - p.hw) * Math.min(1, dt * 6); const V = this.V ||= new Array(16); if (p.hw > .01 && p.hn) { const c = ACTS[p.hn], u = (this.clk + p.ph * 5) / c.T % 1, k = c.loop ? u : p.hn === 'text' || p.hn === 'call' ? .5 + .2 * Math.sin(u * 6.28) : u; sample(p.hn, k, V); const mv = amp > .2 && amp < 10; for (let j = 0; j < 16; j++) V[j] *= p.hw * (mv && j > 7 && j < 13 ? 0 : 1); if ((p.hn === 'text' || p.hn === 'call') && p.hw > .5 && pn < 60) { const h = hand(V), q = this.pv ||= new THREE.Vector3(); q.set(h[0], h[1] + .03, h[2] + .03).applyMatrix4(D.matrix); const M4 = this.pm ||= new THREE.Matrix4(); M4.copy(D.matrix).setPosition(q); this.phones.setMatrixAt(pn++, M4); } } else V.fill(0); if (kq) for (let j = 0; j < 16; j++) V[j] = kq.V[j]; for (let j = 0; j < 4; j++) for (let e = 0; e < 4; e++) K.J[j].array[i * 4 + e] = V[j * 4 + e];
      } if (p.dog && dn < 14) { D.scale.setScalar(1); const a = p.yaw - .5; D.position.set(x + Math.sin(a) * 1.05, gy + Math.abs(Math.sin(this.clk * 9 + p.ph)) * .03, z + Math.cos(a) * 1.05); D.rotation.set(0, p.yaw, 0); D.updateMatrix(); this.dogs.setMatrixAt(dn, D.matrix); this.dogs.setColorAt(dn++, p.dc); }
      if (rain > .15 && !run && !(kq && kq.tilt > .05) && p.on < .7 * busy && un < 200 && !(p.mk && p.stand)) { this.um.setMatrixAt(un, D.matrix); this.um.setColorAt(un++, p.uc); }
    }
    D.rotation.set(0, 0, 0); D.scale.setScalar(1); for (const K of this.kinds) { K.m.count = K.n; K.m.instanceMatrix.needsUpdate = K.A.needsUpdate = K.B.needsUpdate = true; if (K.J) for (const a of K.J) a.needsUpdate = true; } this.phones.count = pn; this.phones.instanceMatrix.needsUpdate = true; this.clk = (this.clk || 0) + dt; this.dogs.count = dn; this.dogs.instanceMatrix.needsUpdate = true; if (this.dogs.instanceColor) this.dogs.instanceColor.needsUpdate = true; this.um.count = un; this.um.instanceMatrix.needsUpdate = true; this.um.instanceColor.needsUpdate = true;
  }
}

// ================= parked scooters, which fall like dominoes =================
export class Parked {
  constructor(scene, mat, list) {
    this.list = list; this.N = 520; this.ms = [parkedGeo(), parkedFar()].map(g => { const m = new THREE.InstancedMesh(g, mat, this.N); m.frustumCulled = false; m.setColorAt(0, new THREE.Color()); scene.add(m); return m; }); dim(this.ms[0], this.ms[1].geometry); this.cell = new Map(); this.fall = []; this.lx = 1e9; this.lz = 0; this.R = 85;
    for (const p of list) { const k = (p.x >> 3) + ',' + (p.z >> 3); (this.cell.get(k) || this.cell.set(k, []).get(k)).push(p); p.y = Math.max(p.y, 0); p.slot = -1; }
  }
  mat(p) { const lx = Math.cos(p.yaw), lz = -Math.sin(p.yaw), sg = Math.sign(lx * p.ax * p.dir + lz * p.az * p.dir) || 1; D.position.set(p.x, p.y + Math.sin(Math.abs(p.fall)) * .13, p.z); D.rotation.set(0, p.yaw, -sg * p.fall + (p.fall ? 0 : .09)); D.updateMatrix(); return D.matrix; }
  refresh(x, z) { this.lx = x; this.lz = z; const R = this.R, c = []; for (let i = (x - R) >> 3; i <= (x + R) >> 3; i++) for (let j = (z - R) >> 3; j <= (z + R) >> 3; j++) { const l = this.cell.get(i + ',' + j); if (l) for (const p of l) { p.slot = -1; const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < R * R) c.push([d, p]); else if (p.fall) { p.fall = 0; } } } if (c.length > this.N) { c.sort((a, b) => a[0] - b[0]); c.length = this.N; } const C = new THREE.Color(); for (const m of this.ms) m.count = 0; for (const [d, p] of c) { const m = p.m = this.ms[d < 1100 ? 0 : 1]; p.slot = m.count++; m.setMatrixAt(p.slot, this.mat(p)); m.setColorAt(p.slot, C.setRGB(...p.c)); } this.ms[0].dim.count = this.ms[0].count; for (const m of this.ms) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
  /** knock a scooter over; its neighbours follow */
  push(p, dir) { if (p.fall || p.going) return 0; let n = 0; for (let i = p.i, k = 0; i >= 0 && i < p.row.length; i += dir, k++) { const q = p.row[i]; if (!q || q.fall || q.going) break; if (k && Math.hypot(q.x - p.row[i - dir].x, q.z - p.row[i - dir].z) > 1.4) break; q.dir = dir; q.going = 1; q.wait = k * .11; q.end = i + dir < 0 || i + dir >= p.row.length || !p.row[i + dir] ? 1.35 : .95; this.fall.push(q); n++; } return n; }
  hit(x, z, rad) { let b = null, bd = rad; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = this.cell.get(((x >> 3) + i) + ',' + ((z >> 3) + j)); if (l) for (const p of l) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd && !p.fall && !p.going) { bd = d; b = p; } } } return b; }
  step(dt, x, z, onClack) { if (Math.hypot(x - this.lx, z - this.lz) > 9) this.refresh(x, z); if (!this.fall.length) return; for (let i = this.fall.length - 1; i >= 0; i--) { const p = this.fall[i]; if ((p.wait -= dt) > 0) continue; p.vel = (p.vel || .6) + dt * 9; p.fall = Math.min(p.end, p.fall + p.vel * dt); if (p.fall >= p.end) { p.going = 0; p.vel = 0; this.fall.splice(i, 1); onClack?.(p); } if (p.slot >= 0) p.m.setMatrixAt(p.slot, this.mat(p)); } for (const m of this.ms) m.instanceMatrix.needsUpdate = true; }
}
/** soft dark pools under anything that moves */
export class Shadows {
  constructor(scene) { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){float d=length(v)*2.;gl_FragColor=vec4(0.,0.,.01,.62*smoothstep(1.,.35,d));}' }); this.m = new THREE.InstancedMesh(g, m, 260); this.m.frustumCulled = false; this.m.renderOrder = 2; scene.add(this.m); this.n = 0; }
  begin() { this.n = 0; } add(x, y, z, yaw, w, l) { if (this.n >= 260) return; D.position.set(x, y + .03, z); D.rotation.set(0, yaw, 0); D.scale.set(w, 1, l); D.updateMatrix(); D.scale.setScalar(1); this.m.setMatrixAt(this.n++, D.matrix); } end() { this.m.count = this.n; this.m.instanceMatrix.needsUpdate = true; }
}

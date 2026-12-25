// People who are after you in something bigger than a scooter: cars that follow the roads, boats that come round the piers, helicopters that come over the roofs.
import { clamp, damp, angDiff } from './core.js';
import { Machine, SPEC } from './wheels.js';
import { PIERS, RIVER, collide } from './plan.js';
import { person } from './models.js';
import { base, snap, act } from './acts.js';
import { give, hold } from './guns.js';

const hyp = Math.hypot, PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a);
/** road, water or air: what somebody is moving on */
export const med = (S, r) => S.foot ? 'road' : r.car?.q.med || 'road';
/** the way there over water: round the end of any pier that is between the two */
export function sail(x0, z0, x1, z1) {
  const o = [], s = Math.sign(z1 - z0) || 1, notch = (x, z) => x > -444 && Math.abs(z) < 14; let x = x0, z = z0; // the platform at the end of the middle pier sticks out on both sides
  if (notch(x, z) && (notch(x1, z1) ? z * z1 < 0 : 1)) { const e = Math.sign(z || 1) * 18; o.push([Math.max(x - 2, -430), e]); z = e; } const end = notch(x1, z1) ? [Math.max(x1 - 2, -430), Math.sign(z1 || 1) * 18] : null, zt = end ? end[1] : z1;
  for (const p of PIERS.filter(p => !p.pad && p.deck !== 2).sort((a, b) => s * (a.z0 - b.z0))) { const m = (p.z0 + p.z1) / 2; if ((m - z) * (m - zt) > 0) continue; const mid = p.x0 < -410 && !p.deck, t = (m - z) / (zt - z || 1), xm = x + ((end ? end[0] : x1) - x) * t, e = mid ? -447 : p.x0 - 8, g = mid ? 17 : p.deck ? (p.z1 - p.z0) / 2 + 6 : 6; if (xm > e) o.push([e, m - s * g], [e, m + s * g]); }
  if (end && (z0 !== z || !notch(x0, z0) || o.length)) o.push(end); o.push([x1, z1]); return o;
}
/** a place to come from, out on the river */
export function offshore(w, d0 = 55, d1 = 95) { for (let i = 0; i < 40; i++) { const a = Math.random() * PI * 2, d = rnd(d0, d1), x = w.x + Math.sin(a) * d, z = w.z + Math.cos(a) * d; if (x > RIVER.x0 + 12 && x < RIVER.x1 - 34 && Math.abs(z) < RIVER.z1 - 12 && !PIERS.some(p => x > p.x0 - 8 && z > p.z0 - 8 && z < p.z1 + 8)) return [x, z]; } return [clamp(w.x - 60, RIVER.x0 + 14, RIVER.x1 - 34), clamp(w.z + 60, -300, 300)]; }
/** kept off banks and piers */
export function ashore(q, r = 1.4) { const p = { x: q.x, z: q.z }, h = collide(p, r); q.x = clamp(p.x, RIVER.x0 + r, RIVER.x1 - r); q.z = clamp(p.z, RIVER.z0 + r, RIVER.z1 - r); return h; }

/** a vehicle with people in it, that somebody else's code moves about */
export class Crewed {
  constructor(scene, k, color, looks, mats, guns = []) { this.V = new Machine(scene, k, color); this.V.root.visible = true; this.men = looks.map((l, i) => { const p = person(l); p.cast.visible = false; this.V.body.add(p); base(p, i ? guns[i] ? 'guncar' : 'seat' : 'drive'); snap(p, i ? guns[i] ? 'guncar' : 'seat' : 'drive'); if (guns[i]) { give(p, guns[i], mats); p.armed = 1; } return p; }); }
  /** q: { x, y, z, yaw, v }. e: how hard it is turning. tg: who the passenger is looking at */
  pose(q, dt, e = 0, tg = null) {
    const V = this.V, k = V.q.med; Object.assign(V, { x: q.x, y: q.y || 0, z: q.z, h: q.yaw, v: q.v }); V.steer = damp(V.steer, clamp(e * 1.6, -1, 1), 6, dt); if (k === 'road') { V.lean = damp(V.lean, clamp(e, -1, 1) * .05 * Math.min(1, q.v / 9), 6, dt); V.slope = q.slope || 0; } else if (k === 'water') { V.lean = damp(V.lean, -clamp(e * 1.4, -1, 1) * .22 * Math.min(1, q.v / 14), 3, dt); V.pitch = damp(V.pitch, Math.min(.08, q.v * .004), 2, dt); } else { V.air = q.air ?? 1; V.hold = q.dead ? 0 : 1; V.lean = damp(V.lean, -clamp(e, -1, 1) * .32, 2.4, dt); V.pitch = damp(V.pitch, clamp(q.v / 27, 0, 1) * .16, 2.4, dt); }
    V.pose(dt); this.men.forEach((p, i) => { const s = V.q.s[Math.min(i, V.q.s.length - 1)]; p.position.set(s[0], s[1] + (p.A?.V[12] || 0), s[2]); p.walk(.05); if (p.armed) { const a = tg && !q.dead ? clamp(angDiff(q.yaw, Math.atan2(tg.x - q.x, tg.z - q.z)), -1.7, 1.7) : 0; p.rotation.y = damp(p.rotation.y, a, 7, dt); hold(p, !q.dead, 0, p.kick = damp(p.kick || 0, 0, 9, dt)); } });
  }
  /** hit */
  slump() { for (const p of this.men) { act(p, 'struck'); base(p, 'slump'); } }
  off() { for (const p of this.men) p.geometry.dispose(); this.V.off(); }
}
export { SPEC };

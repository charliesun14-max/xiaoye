// Getting into things and driving them: cars on the road, boats on the river, helicopters over it. rider.car is what you are in, and rider keeps its position, so everybody who follows your scooter follows this too.
// Other people drive as well: boats that go up and down the river and stop at the piers, and helicopters that go from pad to pad.
import { THREE, clamp, damp, lerp, angDiff, smooth, rng } from './core.js';
import { SPEC, Machine, the } from './wheels.js';
import { collide, solidsNear, heightAt, kerbAt, PROM, PIERS, PADS, onPier, RIVER, isMarket, route, BRIDGE, SHORE, levelAt } from './plan.js';
import { person } from './models.js';
import { act, base, snap, rest, inCar } from './acts.js';
import { open, give, hold } from './guns.js';
import { fly } from './ramps.js';
import { dent } from './dents.js';
import { jolt } from './springs.js';
import { Puffs } from './puffs.js';
import { MOORED, PARKED, WATER, AIR } from './abroad.js';
import { Interiors } from './interiors.js';
import { floorsOf } from './upstairs.js';
import { Actor, randomLook } from './actors.js';

const PI = Math.PI, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], WHITE = [.82, .88, .95], GREY = [.3, .3, .33], DUST = [.5, .47, .42];
export const dry = (x, z, y) => x > PROM.x0 || onPier(x, z) && !(y !== undefined && BRIDGE && x > SHORE.x1 && Math.abs(z - BRIDGE.z) < BRIDGE.w / 2 && levelAt(x, z) > y + 1.5);
/** the highest thing under a point that is not above y: ground, a pier, a roof, or the river (-1). b is the building */
export function under(x, z, y = 999) { let h = dry(x, z, y) ? heightAt(x, z, y) + kerbAt(x, z, y) : -1, b = null; for (const s of solidsNear(x, z)) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && s.h > h && s.h <= y + .8 && s.h > 2.5 && (s.b || s.h < 49.9)) { h = s.h; b = s.b || null; } return { h, b }; }
/** out of walls that are taller than y */
function keepOff(p, r, y) { let hit = null; for (let ox = -1; ox <= 1; ox += 2) for (let oz = -1; oz <= 1; oz += 2) for (const s of solidsNear(p.x + ox * r, p.z + oz * r)) { if (s.h <= y || s.y0 > y + 3) continue; const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1); let dx = p.x - cx, dz = p.z - cz, d = hyp(dx, dz); if (d >= r) continue; if (d < 1e-5) { const e = [[p.x - s.x0, -1, 0], [s.x1 - p.x, 1, 0], [p.z - s.z0, 0, -1], [s.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; p.x += e[1] * (e[0] + r); p.z += e[2] * (e[0] + r); hit = { x: e[1], z: e[2] }; continue; } dx /= d; dz /= d; p.x += dx * (r - d); p.z += dz * (r - d); hit = { x: dx, z: dz }; } return hit; }

/** how high the roof is */
const tall = m => ({ bus: 3.1, truck: 2.8, ferry: 3.9, heli: 2.5, pheli: 2.5, van: 1.8, fish: 2.9, patrol: 2.3 }[m.k] || 1.4);
export class Drive {
  constructor(c) { // S ui snd scene cam mats rider walk traffic truck inner crowd kegs help inp world env chase
    Object.assign(this, c); this.list = []; this.npc = []; this.run = []; this.puffs = new Puffs(this.scene); this.seq = null; this.home = null; this.t = 0; this.moor(); this.people(); this.walk.foot.cars = (t, dx, dy, dz, hy) => this.ray(t, dx, dy, dz, hy); this.walk.foot.keep = (p, dt, R) => this.keep(p, dt, R); this.q = new THREE.Quaternion(); this.v3 = new THREE.Vector3();
  }
  get V() { return this.rider.car || null; }
  add(k, c, x, z, h, y) { const m = new Machine(this.scene, k, c); if (y === undefined) y = SPEC[k].med === 'water' ? 0 : under(x, z, 200).h; m.put(x, z, h, y); m.root.visible = false; this.list.push(m); return m; }
  /** what is waiting for somebody to take it */
  moor() {
    const W = (k, c, x, z, h) => { const m = this.add(k, c, x, z, h); m.moored = 1; m.at = [x, z, h]; return m; }, C = (k, c, x, z, h) => { const m = this.add(k, c, x, z, h); m.at = [x, z, h]; return m; };
    if (MOORED) { for (const q of MOORED) W(...q); } else { W('speed', '#c8352c', -386, 3.6, PI / 2); W('speed', '#e8ecf0', -396, 3.6, PI / 2); W('fish', '#2a7f8a', -391, -4.1, -PI / 2); W('fish', '#c86a2a', -392, 180.2, PI / 2); W('speed', '#2a2f8a', -391, 172.5, -PI / 2); W('speed', '#e0a83a', -389, -173.4, PI / 2); W('patrol', '#ffffff', -399, -166.2, -PI / 2); }
    for (const p of PADS) if (p.k) { const m = this.add(p.k, p.c, p.x, p.z, p.h || 0, p.y ?? under(p.x, p.z, 200).h); m.at = [p.x, p.z, p.h || 0]; m.pad = p; }
    if (PARKED) { for (const q of PARKED) C(...q); return; }
    C('coupe', '#c81e3a', -344.5, 11, PI); C('van', '#3f6f9f', -343.6, 187, PI); C('sedan', '#17191d', -344.2, -160, 0); C('taxi', '#f5b81a', -343.8, 44, 0); C('coupe', '#23262e', -345, -28, 0); C('sedan', '#cdd1d6', -344, -186, PI);
  }
  // ================= other people's =================
  people() {
    const R = RIVER, mk = (k, c, P, sp, look, stops = []) => { const m = this.add(k, c, P[0][0], P[0][1], 0, SPEC[k].med === 'water' ? 0 : 60); m.npc = { P, s: Math.random() * 400, sp, stops, wait: 0 }; m.v = sp; this.man(m, look); this.npc.push(m); return m; };
    if (WATER) { const L = [{ hair: '#8d8784', shirt: '#e8ecf0', cap: '#1c2a4a', sleeve: 1 }, { hair: '#5a5450', shirt: '#5a6a5a', cap: '#d8c48a' }, { hair: '#17141a', shirt: '#2a4a8a', cap: '#1c2a4a', sleeve: 1 }]; for (const [k, c, P, sp, stops] of WATER) mk(k, c, P, sp, L[k === 'ferry' ? 0 : k === 'patrol' ? 2 : 1], stops); for (const [k, c, P, sp] of AIR) mk(k, c, P, sp, L[2]); }
    else { mk('ferry', '#e8e4d8', [[-411, -200], [-411, -170], [-411, -140], [-446, -90], [-452, 0], [-440, 110], [-405, 150], [-404.9, 176], [-405, 204], [-452, 214], [-486, 120], [-492, -60], [-470, -190], [-430, -222]], 7.5, { hair: '#8d8784', shirt: '#e8ecf0', cap: '#1c2a4a', sleeve: 1 }, [1, 7]);
    mk('fish', '#7a5636', [[-520, -240], [-505, -120], [-540, 0], [-505, 110], [-530, 200], [-565, 60], [-560, -120]], 4.6, { hair: '#5a5450', shirt: '#5a6a5a', cap: '#d8c48a' }); mk('fish', '#2f6a4a', [[-392, -90], [-420, -60], [-428, -110], [-400, -130]], 3, { hair: '#17141a', shirt: '#7a4a3a', cap: '#c8b48a' });
    mk('speed', '#e07aa0', [[-430, -260], [-468, -80], [-470, 60], [-432, 222], [-432, 250], [-470, 300], [-528, 250], [-528, 222], [-530, 0], [-548, -190]], 15, { hair: '#2a1c18', long: 1, shirt: '#e8e4da' }); mk('patrol', '#ffffff', [[-456, 290], [-456, 222], [-476, 40], [-476, -280], [-560, -260], [-574, 20], [-552, 222], [-552, 250], [-510, 300]], 10, { hair: '#17141a', shirt: '#2a4a8a', cap: '#1c2a4a', sleeve: 1 });
    mk('heli', '#e8a21c', [[-300, -120], [-60, -200], [150, -130], [250, 60], [120, 210], [-120, 200], [-330, 120], [-480, 10]], 15, { hair: '#17141a', shirt: '#3a4454', cap: '#2a3038' }); mk('pheli', '#ffffff', [[60, 60], [-110, 90], [-210, -40], [-90, -150], [90, -190], [200, -30]], 12, { hair: '#17141a', shirt: '#2a4a8a', cap: '#2a3038' }); }
    for (const m of this.npc) { const N = m.npc; N.c = new THREE.CatmullRomCurve3(N.P.map(p => new THREE.Vector3(p[0], 0, p[1])), true); N.L = N.c.getLength(); N.at = N.stops.map(i => { let b = 0, bd = 1e9; for (let s = 0; s < 1; s += .002) { const q = N.c.getPointAt(s), d = hyp(q.x - N.P[i][0], q.z - N.P[i][1]); if (d < bd) { bd = d; b = s; } } return b * N.L; }); }
  }
  /** somebody at the wheel */
  man(m, look, i = 0) { const p = person({ ...look, sit: 0 }); p.cast.visible = false; m.body.add(p); (m.men ||= []).push(p); p.si = i; base(p, inCar(m, i ? 'seat' : 'drive')); snap(p, inCar(m, i ? 'seat' : 'drive')); this.sit(p, m, i); return p; }
  sit(p, m, i) { const s = m.q.s[Math.min(i, m.q.s.length - 1)]; p.position.set(s[0], s[1] + (p.A?.V[12] || 0), s[2]); }
  drift(m, dt, t) {
    const N = m.npc, C = N.c; if (N.wait > 0) { N.wait -= dt; m.v = damp(m.v, 0, 1.4, dt); } else { let sp = N.sp; for (const a of N.at) { const d = ((a - N.s) % N.L + N.L) % N.L; if (d < 40) sp = Math.min(sp, .5 + d * .22); if (d < .7 && N.last !== a) { N.last = a; N.wait = 16; } } if (N.last !== undefined && ((N.s - N.last) % N.L + N.L) % N.L > 60) N.last = undefined; const r = this.rider, f = this.S.foot ? this.walk.foot : r, dx = f.x - m.x, dz = f.z - m.z, ahead = dx * Math.sin(m.h) + dz * Math.cos(m.h); if (m.q.med === 'water' && this.V?.q.med === 'water' && ahead > 0 && ahead < 18 && Math.abs(dx * Math.cos(m.h) - dz * Math.sin(m.h)) < 4) sp *= .2; m.v = damp(m.v, sp, .8, dt); }
    N.s = (N.s + m.v * dt) % N.L; const u = N.s / N.L, p = C.getPointAt(u), q = C.getPointAt((u + 3 / N.L) % 1), h = Math.atan2(q.x - p.x, q.z - p.z), e = angDiff(m.h, h); m.x = p.x; m.z = p.z; m.h += e * Math.min(1, dt * 1.6); m.va = m.h; m.lean = damp(m.lean, -clamp(e, -.4, .4) * (m.q.med === 'air' ? .9 : .4), 2, dt); m.steer = 0;
    if (m.q.med === 'air') { let top = 0; for (let i = -1; i < 7; i++) { const s = under(m.x + Math.sin(m.h) * i * 11, m.z + Math.cos(m.h) * i * 11); top = Math.max(top, s.h); } m.y = damp(m.y, Math.max(46, top + 15) + Math.sin(t * .2) * 2, .55, dt); m.air = 1; m.hold = 1; m.pitch = damp(m.pitch, .06, 2, dt); } else m.pitch = Math.min(.05, m.v * .004);
  }
  // ================= what is within reach =================
  /** the nearest thing you could get into, or null */
  near() {
    const f = this.walk.foot, S = this.S, R = f.room; if (!S.foot || S.mode !== 'ride' || this.seq || this.locked || f.lp) return null; if (R && !R.open) return null; let b = null, bd = 1.9; const box = (o, yaw, pad = 0) => { const dx = f.x - o.x, dz = f.z - o.z, s = Math.sin(yaw), c = Math.cos(yaw), lx = Math.abs(dx * c - dz * s) - o.w / 2, lz = Math.abs(dx * s + dz * c) - o.l / 2; return hyp(Math.max(0, lx), Math.max(0, lz)) - pad; };
    for (const m of this.list) { if (Math.abs(m.y - f.y) > (m.q.med === 'water' ? 1.6 : 1) || m.dead || Math.abs(m.v) > 1.5 || m.auto && !m.hail || m.sold) continue; let d = box(m, m.h, m.q.med === 'water' ? 1.1 : 0); if (m.hail && d < 1.9) d -= 2; if (d < bd) { bd = d; b = { V: m }; } }
    if (!R) { for (const o of this.traffic.v) if (o.k !== 'scoot' && o.v < 3.2) { const d = box(o, o.yaw) + .2; if (d < bd) { bd = d; b = { o }; } } const T = this.truck; if (T.m.visible && T.v < 7) { const d = box(T, T.yaw) + .3; if (d < bd && !this.busyTruck?.()) { bd = d; b = { T }; } } } return b;
  }
  nameOf(n) { return n.V ? n.V.q.n : n.o ? SPEC[n.o.k].n : 'the garbage truck'; }
  text(n) { const V = n.V, k = V?.k || n.o?.k || 'truck'; if (V?.hail) return 'Get in the back'; if (n.o || n.T) return `Take ${the(k)}`; if (V.npc) return `Take the wheel of ${the(k)}`; return V.q.med === 'air' ? `Fly ${the(k)}` : V.q.med === 'water' ? `Get into ${the(k)}` : `Drive ${the(k)}`; }
  /** it was somebody else's a moment ago */
  take(n) {
    let V = n.V, look = null; const f = this.walk.foot; if (V?.hail) { this.enter(V); return; }
    if (n.o) { const o = n.o, i = this.traffic.v.indexOf(o); if (i < 0) return; this.traffic.v.splice(i, 1); V = new Machine(this.scene, o.k, o.hex); V.put(o.x, o.z, o.yaw, .015); this.list.push(V); look = this.kn?.d?.o === o && this.kn.d.a ? null : randomLook(rng(Math.random() * 1e6 | 0)); if (look && o.k === 'police') look = { hair: '#17141a', shirt: '#2a4a8a', cap: '#1c2a4a', pants: '#1c2434', sleeve: 1 }; }
    if (n.T) { const T = this.truck; V = new Machine(this.scene, 'truck', '#f2b817'); V.put(T.x, T.z, T.yaw, .015); this.list.push(V); T.gone = 140; T.m.visible = false; T.x = 9999; look = { hair: '#8d8784', shirt: '#ff8a1a', cap: '#ff8a1a' }; }
    if (V.npc) { const i = this.npc.indexOf(V); if (i >= 0) this.npc.splice(i, 1); V.npc = null; V.hold = 0; }
    if (V.men) { for (const p of V.men) { V.body.remove(p); p.geometry.dispose(); } V.men = null; look ||= { hair: '#5a5450', shirt: '#5a6a5a' }; }
    if (look) this.out(V, look); const cop = V.k === 'police' || V.k === 'patrol' || V.k === 'pheli'; if (look || cop && !V.mine) this.onTake?.(V, cop, !!look); V.mine = 1; this.enter(V);
  }
  /** whoever was driving gets out, and doesn't argue */
  out(V, look) {
    const s = V.q.med === 'road' ? 1 : -1; let [x, z] = V.side(s, .8); const f = this.walk.foot; if (hyp(x - f.x, z - f.z) < .9) [x, z] = V.side(s, .9, V.q.s[0][2] - 1.5); if (V.q.med !== 'road' && !dry(x, z)) { const p = this.shore(V); if (p) [x, z] = p; else return; } const a = new Actor(this.scene, look, x, z, Math.atan2(x - f.x, z - f.z), under(x, z, V.y + 1).h), h = V.h + PI * .5; act(a.m, 'swing', { T: .3 }); let away = Math.atan2(x - f.x, z - f.z); for (let i = 0; i < 12; i++) { const q = away + (i % 2 ? 1 : -1) * i * .26; if ([2, 5, 9, 14].every(d => open(x + Math.sin(q) * d, z + Math.cos(q) * d, .4))) { away = q; break; } } this.snd.yelp?.(); this.run.push({ a, t: 0, h: away }); if (this.run.length > 5) this.run.shift().a.off();
  }
  // ================= in and out =================
  enter(V, now) {
    const S = this.S, w = this.walk, f = w.foot, r = this.rider; if (S.mode === 'sit') return; if (!r.car) { w.come = null; this.home = { x: r.x, y: r.y, z: r.z, h: r.h, slope: r.slope || 0 }; r.v = 0; r.pose(0); }
    w.ease(1.1); const from = [f.x, f.y, f.z, f.h]; S.foot = false; f.on = false; f.room = null; f.on2 = null; f.hop = null; f.auto = null; w.up = null; this.inner.floor = null; r.car = V; this.into(V); w.dressBody(); this.chase.snap(r); rest(f.m); f.m.material = f.out; f.m.visible = true; V.hold = 0; V.moored = 0; if (V.q.med === 'air') V.hold = 1;
    const P = [], q = V.q; if (q.med === 'road') { const dx = f.x - V.x, dz = f.z - V.z, side = dx * Math.cos(V.h) - dz * Math.sin(V.h), fw = dx * Math.sin(V.h) + dz * Math.cos(V.h); if (side < V.w * .35) { const e = fw > -V.l * .2 ? q.l / 2 + .45 : -q.l / 2 - .45; if (side < -V.w * .35) P.push(V.side(-1, .5, e)); P.push(V.side(1, .6, e)); } P.push(V.side(1, .62)); } else if (q.med === 'air') { const dx = f.x - V.x, dz = f.z - V.z, side = dx * Math.cos(V.h) - dz * Math.sin(V.h); if (side < -.3) P.push(V.side(-1, .75, 3), V.side(1, .75, 3)); P.push(V.side(1, .55)); }
    if (V.guest) { P.length = 0; const k = V.guest === 2 ? 1 : -1, dx = f.x - V.x, dz = f.z - V.z, side = (dx * Math.cos(V.h) - dz * Math.sin(V.h)) * k, e = dx * Math.sin(V.h) + dz * Math.cos(V.h) > 0 ? q.l / 2 + .5 : -q.l / 2 - .5; if (side < V.w * .35) { if (side < -V.w * .35) P.push(V.side(-k, .5, e)); P.push(V.side(k, .6, e)); } P.push(V.side(k, .6, V.q.s[V.guest][2])); }
    if (now || w.instant) { this.seat(V); return; } this.seq = { k: 'walk', V, P, x: from[0], y: from[1], z: from[2], h: from[3], t: 0, T: 0 };
  }
  /** rider takes on the size and place of what you are in */
  into(V) { const r = this.rider; Object.assign(r, { x: V.x, y: V.y, z: V.z, h: V.h, va: V.h, v: V.v || 0, w: V.w, l: V.l, steer: 0, lean: 0, pitch: 0, slope: V.slope || 0, drift: 0, charge: 0, boost: 0, vy: 0, fly: null }); }
  seat(V) {
    const f = this.walk.foot; this.seq = null; V.open = 0; f.m.visible = true; rest(f.m); base(f.m, inCar(V, V.guest ? 'seat' : 'drive')); this.armed = false; this.S.drove ||= {}; const q = V.q.med; this.snd.thud?.(.35); this.walk.dressBody(); document.body.classList.toggle('fly', q === 'air');
    if (!this.S.drove[q] && !V.guest) { this.S.drove[q] = 1; if (q === 'road') this.help('W to go, S to brake, A and D to steer. Space is the handbrake. F to get out, V to change the view.', 'Hold Go, steer on the left. Hold Brake in a turn to slide. Tap Get out when you want to stop.'); else if (q === 'water') this.help('W for power, A and D to steer. She slides, so turn early. Bring her to a pier and press F to get off.', 'Hold Go, steer on the left. Bring her to a pier, then tap Get out.'); else this.help('Space to climb, Shift or C to come down. W and S for forward and back, A and D to turn. Land gently, then F to get out. F high up to jump.', 'Up and Down to climb and come down. Drag on the left to move and turn. Land gently, then tap Get out.'); }
    if (V.guest) { this.onGuest?.(V); return; } this.onIn?.(V);
  }
  /** a dry place beside a boat */
  shore(V) { for (const o of [.7, 1.3, 2, 2.7, 3.4]) for (const z of [V.q.s[0][2], 0, 2, -2, V.l / 2 - .4, -V.l / 2 + .4]) for (const s of [1, -1]) { const [x, y] = V.side(s, o, z); if (dry(x, y) && open(x, y, .3)) return [x, y]; } for (const e of [1, -1]) for (const o of [.6, 1.4, 2.2]) { const x = V.x + Math.sin(V.h) * e * (V.l / 2 + o), z = V.z + Math.cos(V.h) * e * (V.l / 2 + o); if (dry(x, z) && open(x, z, .3)) return [x, z]; } return null; }
  /** somewhere to stand: [x, z, room, floor] or a reason why not */
  spot(V) {
    const q = V.q.med; if (q === 'water') { const p = this.shore(V); return p ? [...p, null] : 'Bring her alongside a pier first'; } if (q === 'air' && V.air) return 'Land first';
    const s = under(V.x, V.z, V.y + .6), T = []; for (const o of [.62, 1.1, 1.8]) for (const z of [V.q.s[V.guest || 0][2], V.q.s[0][2] - 1.4, 0, -V.l * .3, V.l / 2 + .6, -V.l / 2 - .6]) for (const k of V.guest === 3 ? [-1, 1] : [1, -1]) T.push(V.side(k, o, z)); for (const e of [1, -1]) T.push([V.x + Math.sin(V.h) * e * (V.l / 2 + .7), V.z + Math.cos(V.h) * e * (V.l / 2 + .7)]);
    if (q === 'air' && s.b) { const B = s.b, F = B.hub ? null : floorsOf(B, Interiors.rec), fl = F?.at(-1), R = B.hub ? this.jobs.sky : fl?.hall; if (!R || Math.abs(R.fy - V.y) > 1.2) { if (B.n && !B.hub) for (const [x, z] of T) { const u = under(x, z, V.y + .6); if (u.b === B && Math.abs(u.h - s.h) < .1) return [x, z, null]; } return 'You can\'t get out here'; } this.inner.show?.(R, 0); for (const [x, z] of T) { const k = R.rect; if (x > k[0] + .5 && x < k[2] - .5 && z > k[1] + .5 && z < k[3] - .5 && open(x, z, .3, R)) return [x, z, R, fl]; } return 'You can\'t get out here'; }
    if (q === 'air' && s.h < 0) return 'That\'s the river'; for (const [x, z] of T) if (dry(x, z) && open(x, z, .28)) return [x, z, null]; return q === 'air' ? 'You can\'t get out here' : [...this.dryland(V), null];
  }
  leave(force) {
    const V = this.V, S = this.S, r = this.rider, w = this.walk, f = w.foot; if (!V || this.seq && !force) return false; if (!force && Math.abs(r.v) > (V.q.med === 'road' ? 4 : 3)) { this.ui.pop('Slow down first'); return false; } const P = this.spot(V); if (typeof P === 'string') { if (!force) { this.ui.pop(P); return false; } } const [x, z, R, fl] = typeof P === 'string' ? [...(this.dryland(V)), null] : P;
    this.sync(V); V.v = 0; V.gas = 0; V.steer = 0; V.hold = 0; const from = [f.m.position.x, f.m.position.y + (f.m.A?.V[12] || 0) * 0, f.m.position.z]; w.ease(.9); r.car = null; this.seq = null; r.fly = null; Object.assign(r, { w: .7, l: 1.9, v: 0, steer: 0, lean: 0, pitch: 0, drift: 0, vy: 0, ...this.home, va: this.home.h }); r.pose(0);
    S.foot = true; f.on = true; if (fl) this.inner.floor = fl; f.place(x, z, V.h, R || null, R ? undefined : under(x, z, V.y + 1.2).h); if (!R) { const u = under(x, z, V.y + 1.2); if (u.b?.n && !u.b.hub) f.top = u.h; } f.m.visible = true; f.m.cast.visible = true; base(f.m, null); if (!w.instant && !force) { f.hop = { t: 0, T: .62, dx: from[0] - x, dy: from[1] - f.y, dz: from[2] - z, dh: 0 }; snap(f.m, inCar(V, V.guest ? 'seat' : 'drive')); act(f.m, 'swing', { T: .3 }); V.open = V.guest ? 0 : 1; V.shut = .8; } document.body.classList.remove('fly'); w.dressBody(); this.snd.thud?.(.3); if (V.q.med === 'water') V.moored = 1; this.trim(); this.onOut?.(V); return true;
  }
  /** for when there is no choice: the nearest pier or street */
  dryland(V) { let b = [PROM.x0 + 2, clamp(V.z, PROM.z0 + 12, PROM.z1 - 12)]; if (dry(V.x, V.z)) { for (let r = 1; r < 40; r += 1.5) for (let a = 0; a < 6.2; a += .5) { const x = V.x + Math.sin(a) * r, z = V.z + Math.cos(a) * r; if (dry(x, z) && open(x, z, .4)) return [x, z]; } } else for (const p of PIERS) { const x = clamp(V.x, p.x0 + 1, p.x1), z = (p.z0 + p.z1) / 2; if (hyp(x - V.x, z - V.z) < hyp(b[0] - V.x, b[1] - V.z)) b = [x, z]; } return b; }
  /** too many left about: the ones furthest away go, and what belongs at a pier goes back to it */
  trim() { const f = this.S.foot ? this.walk.foot : this.rider, far = m => hyp(m.x - f.x, m.z - f.z); for (const m of [...this.list]) if (m !== this.V && !m.at && !m.npc && !m.job && far(m) > 170) this.drop(m); const l = this.list.filter(m => m !== this.V && !m.at && !m.npc && !m.job); if (l.length > 7) { l.sort((a, b) => far(b) - far(a)); if (far(l[0]) > 45) this.drop(l[0]); } }
  drop(m) { m.auto?.off1(); m.onGone?.(m); m.off(); const i = this.list.indexOf(m); if (i >= 0) this.list.splice(i, 1); }
  sync(V) { const r = this.rider; Object.assign(V, { x: r.x, y: r.y, z: r.z, h: r.h, v: r.v, steer: r.steer, lean: r.lean, pitch: r.pitch, slope: r.slope || 0 }); }
  /** where to go for something to ride in */
  ride() { const f = this.walk.foot, r = this.rider; let b = { x: r.x, z: r.z, name: 'Your scooter' }, bd = hyp(r.x - f.x, r.z - f.z); for (const m of this.list) if (m.mine && !m.dead && m.q.med === 'road') { const d = hyp(m.x - f.x, m.z - f.z); if (d < bd) { bd = d; b = { x: m.x, z: m.z, name: the(m.k).replace(/^t/, 'T') }; } } return b; }
  // ================= at the wheel =================
  /** Rider.step comes here when you are in something */
  step(r, dt, inp, world) {
    const V = r.car; if (V.auto && V.guest && !this.seq) { V.auto.step(dt); Object.assign(r, { x: V.x, y: V.y, z: V.z, h: V.h, va: V.h, v: V.v, steer: V.steer, lean: V.lean, pitch: V.pitch, slope: V.slope || 0, drift: 0, fly: null }); r.odo += Math.abs(r.v) * dt * .4; V.pose(dt, 1); if (V.men) for (const p of V.men) { this.sit(p, V, p.si); p.walk(.05); } this.own(dt); return; }
    const off = world.frozen || this.seq || V.dead || this.lock || V.guest, I = { gas: off ? 0 : inp.gas, st: off ? 0 : inp.steer, br: off ? 1 : inp.brake, up: 0 }; if (!off && V.q.med === 'air') { const k = inp.k; I.up = (k.Space || inp.tu ? 1 : 0) - (k.ShiftLeft || k.ShiftRight || k.KeyC || inp.td ? 1 : 0); const p = inp.pads; if (p) I.up = I.up || (p[0] ? 1 : 0) - (p[1] ? 1 : 0); I.br = 0; } this[V.q.med](r, V, dt, I, world); r.odo += Math.abs(r.v) * dt * .4; this.sync(V); V.gas = I.gas; V.pose(dt, 1); this.own(dt); this.effects(V, dt, I);
  }
  gears(r, q, dt, I, max, coast, rev) { if (I.gas > 0) r.v += (r.v < 0 ? q.acc * 1.6 : q.acc * Math.max(0, 1 - Math.pow(Math.max(0, r.v) / max, 2))) * I.gas * dt; else if (I.gas < 0) r.v += (r.v > .4 ? -(rev[0]) : -q.acc * .55) * -I.gas * dt; else r.v -= r.v * coast * dt; if (r.v > max) r.v = damp(r.v, max, 2, dt); r.v = Math.max(r.v, -rev[1]); }
  /** circles along the length of it, pushed out of walls. Returns what it hit */
  hull(r, V, R, f = collide) { const L = Math.max(0, V.l / 2 - R), n = V.l > 6 ? 5 : 3, s = Math.sin(r.h), c = Math.cos(r.h), x0 = r.x, z0 = r.z; let hit = null; for (let i = 0; i < n; i++) { const o = L * (i / (n - 1) * 2 - 1), p = { x: r.x + s * o, y: r.y, z: r.z + c * o }, x = p.x, z = p.z, h = f(p, R); if (!h) continue; const dx = p.x - x, dz = p.z - z; r.x += dx; r.z += dz; r.h += clamp((dx * c - dz * s) * o / (L * L + .5) * .5, -.06, .06); hit = h; } const ox = r.x - x0, oz = r.z - z0, m = hyp(ox, oz); if (m > .3) { r.x = x0 + ox / m * .3; r.z = z0 + oz / m * .3; } return hit; }
  crash(r, V, n, world, k = .3) { const vx = Math.sin(r.va) * r.v, vz = Math.cos(r.va) * r.v, into = -(vx * n.x + vz * n.z); if (into <= 0) return; const sp = Math.abs(r.v) || 1, tx = vx + n.x * into * (1 + k), tz = vz + n.z * into * (1 + k), s2 = hyp(tx, tz) * (1 - into / sp * .3); if (into / sp < .9 && s2 > .5) { const a = Math.atan2(tx, tz) + (r.v < 0 ? PI : 0); r.va += angDiff(r.va, a); r.yk = clamp(angDiff(r.h, a), -.4, .4) * .6; r.v = s2 * Math.sign(r.v); } else r.v *= k === .1 ? .3 : -.2; if (into > 1.5 && !(V.ouch > this.t)) this.kn?.own(V, n, into, k !== .1); if (into > 3 && !(V.ouch > this.t)) { V.ouch = this.t + .3; r.shake = Math.min(1, into * .05); V.wob = Math.min(1, into * .09); world.event('hit', into * .8); this.hurt(V, Math.max(0, into - 6) * .16); if (dent(V, n.x, n.z, into) === 'glass') this.glass(V); } }
  /** the windows go */
  glass(V) { this.snd.smash?.(); for (let i = 0; i < 9; i++) this.puffs.up.add(V.x + rnd(-.7, .7), V.y + 1.1, V.z + rnd(-.7, .7), rnd(-2, 2), rnd(.5, 2), rnd(-2, 2), .12, .3, .7, .5, WHITE); }
  /** pinned: neither the gas nor reverse has moved it. Finds the nearest place it would fit, and works itself over there */
  pinned(r, V, dt, I, hit) {
    const p = V.pin ||= { x: r.x, z: r.z, f: 0, b: 0 }; if (hyp(r.x - p.x, r.z - p.z) > .45) { V.pin = null; return; } if (I.gas) p[I.gas > 0 ? 'f' : 'b'] += dt; if (hit) p.n = 1; if (!p.n || p.f < .9 || p.b < .9) return; V.pin = null;
    const R = V.w / 2 + .04, L = Math.max(0, V.l / 2 - R), n = Math.ceil(L * 2 / .7), fits = (x, z, h) => { const s = Math.sin(h), c = Math.cos(h); for (let i = 0; i <= n; i++) { const o = L * (i / n * 2 - 1), X = x + s * o, Z = z + c * o; if (!dry(X, Z) || collide({ x: X, z: Z }, R)) return false; } return true; };
    for (let d = .2; d < 9; d += .35) for (const a of [0, .2, -.2, .5, -.5, .9, -.9, 1.4, -1.4]) for (let i = 0; i < 14; i++) { const t = r.h + i * PI / 7, x = r.x + Math.sin(t) * d, z = r.z + Math.cos(t) * d; if (Math.abs(a) < d * .8 + .25 && fits(x, z, r.h + a)) { V.out = { x, z, h: r.h + a, t: 7 }; return; } }
  }
  /** turned round by a knock: it takes a moment */
  slew(r, dt) { if (!r.yk) return; const y = r.yk * (1 - Math.exp(-11 * dt)); r.h += y; r.yk = Math.abs(r.yk) < .002 ? 0 : r.yk - y; }
  road(r, V, dt, I, world) {
    if (V.out) { const o = V.out, dx = o.x - r.x, dz = o.z - r.z, L = hyp(dx, dz), e = angDiff(r.h, o.h); o.v = Math.min(1.7, (o.v || 0) + dt * 2.5); if ((o.t -= dt) < 0 || L < .04 && Math.abs(e) < .03) V.out = null; else { const k = Math.min(1, o.v * dt / Math.max(L, .001)); r.x += dx * k; r.z += dz * k; r.h += clamp(e, -.8 * dt, .8 * dt); } }
    const free = !V.out, q = V.q, mk = isMarket(r.x, r.z), max = mk ? 6 : q.max, sp = Math.abs(r.v); r.steer = damp(r.steer, I.st, sp > 12 ? 4.6 : 7, dt); V.brk = r.v > 5 && (I.gas < 0 || I.br) && !r.fly ? Math.min(1, r.v / 16) : 0; if (!r.fly) this.gears(r, q, dt, I, max, .3, [17, 7]); const hb = I.br && sp > 2; if (I.br) r.v -= Math.sign(r.v) * Math.min(Math.abs(r.v), (I.gas > 0 && sp > 5 ? 5 : 11) * dt);
    const base1 = q.ax ? q.ax[1] - q.ax[0] : 1.4, d = r.steer * .62 / (1 + Math.pow(sp / 13, 1.5)) * q.turn; let rate = r.v / base1 * Math.tan(d); rate = clamp(rate, -1.9, 1.9) * (hb ? 1.55 : 1); if (r.fly) rate *= .12; if (!free) { r.v = 0; r.va = r.h; rate = 0; } r.h += rate * dt; this.slew(r, dt); const slip = angDiff(r.va, r.h); r.va += slip * (1 - Math.exp(-(r.fly ? 0 : hb ? 1.3 : (r.know || 1) * q.grip * (sp > 16 ? .75 : 1)) * dt)); const sl = Math.abs(slip); if (sl > .12) r.v -= r.v * sl * .5 * dt; r.drift = sl > .2 && sp > 6 ? Math.sign(slip) : 0; V.slip = sl > .16 && sp > 5 ? sl : hb && sp > 7 ? .2 : 0;
    r.x += Math.sin(r.va) * r.v * dt; r.z += Math.cos(r.va) * r.v * dt; const up = r.fly && r.y > 1, R = q.w / 2 + .02, n = free && ((up ? this.hull(r, V, R, (p, R) => keepOff(p, R, r.y + .1)) : this.hull(r, V, R)) || r.bounds()); if (n) this.crash(r, V, n, world); if (free) this.pinned(r, V, dt, I, n); const c = free && !(r.fly && r.y > 1.4) && world.cars(r); if (c) this.crash(r, V, c, world, .1);
    const s = Math.sin(r.h), k = Math.cos(r.h), a = (q.ax ? q.ax[1] : .7), b = (q.ax ? q.ax[0] : -.7), H = o => heightAt(r.x + s * o, r.z + k * o, r.y + .5) + kerbAt(r.x + s * o, r.z + k * o, r.y + .5), ya = H(a), yb = H(b), gy = (ya + yb) / 2 + .015; if (!fly(r, gy, ya, dt, (hard, t, d) => { jolt(V, 0, -hard * .9); V.wob = Math.min(1, hard * .12); r.shake = Math.min(.8, hard * .07); this.hurt(V, Math.max(0, hard - 8) * .3); for (const e of [-1, 1]) this.puffs.up.add(r.x + k * e, r.y + .1, r.z - s * e, k * e * 2, .5, -s * e * 2, .6, 2, .8, .22, DUST); world.landed?.(hard, t, d); })) { r.y = damp(r.y, gy, 16, dt); r.slope = damp(r.slope || 0, Math.atan2(ya - yb, a - b), 14, dt); } if (!r.fly) r.v -= Math.sin(r.slope) * 3.6 * dt * (sp > .5 || I.gas ? 1 : 0); r.lean = damp(r.lean, clamp(rate * r.v * .006, -.07, .07), 6, dt); r.pitch = damp(r.pitch, clamp(-I.gas * .022 * (sp < 14 ? 1 : .3) + (I.gas < 0 && r.v > 2 ? .03 : 0) + (hb ? .025 : 0), -.04, .05), 6, dt);
  }
  water(r, V, dt, I, world) {
    const q = V.q, sp = Math.abs(r.v); r.steer = damp(r.steer, I.st, 4, dt); this.gears(r, q, dt, I, q.max, .32, [q.acc * 1.3, 4]); if (I.br) r.v -= Math.sign(r.v) * Math.min(sp, 4 * dt); const rate = r.steer * q.turn * Math.min(1, sp / 5 + (I.gas ? .22 : 0)) * (r.v < -.3 ? -1 : 1) / (1 + sp * .012); r.h += rate * dt; this.slew(r, dt); r.va += angDiff(r.va, r.h) * (1 - Math.exp(-(q.grip * (.7 + sp * .03)) * dt)); r.x += Math.sin(r.va) * r.v * dt; r.z += Math.cos(r.va) * r.v * dt; const R = q.w / 2;
    let n = this.hull(r, V, R); const B = RIVER, L = V.l / 2 - R; for (const o of [-L, L]) { const x = r.x + Math.sin(r.h) * o, z = r.z + Math.cos(r.h) * o; if (x < B.x0 + R) { r.x += B.x0 + R - x; n = { x: 1, z: 0 }; } if (x > B.x1 - R) { r.x -= x - B.x1 + R; n = { x: -1, z: 0 }; } if (z < B.z0 + R) { r.z += B.z0 + R - z; n = { x: 0, z: 1 }; } if (z > B.z1 - R) { r.z -= z - B.z1 + R; n = { x: 0, z: -1 }; } } if (n) this.crash(r, V, n, world, .25);
    for (const m of this.list) if (m !== V && m.q.med === 'water' && hyp(m.x - r.x, m.z - r.z) < (m.l + V.l) / 2) { const h = this.boxPush(r, m, R, (2.4 + sp + Math.abs(m.v)) * dt); if (h) { this.crash(r, V, h, world, .2); if (!m.npc) { m.v = 0; m.x -= h.x * .02; m.z -= h.z * .02; } } }
    r.y = 0; r.slope = 0; r.lean = damp(r.lean, -r.steer * Math.min(1, sp / q.max) * .24, 3, dt); r.pitch = damp(r.pitch, clamp((I.gas > 0 ? .05 : 0) * (1 - sp / q.max * .4) + sp / q.max * .035, 0, .09), 2, dt); r.drift = 0;
  }
  /** most: how far it may move you at once, so that two boats in one place drift apart instead of jumping */
  boxPush(p, o, pad, most = 9) { const dx = p.x - o.x, dz = p.z - o.z, y = o.h ?? o.yaw, s = Math.sin(y), c = Math.cos(y), lx = dx * c - dz * s, lz = dx * s + dz * c, hx = o.w / 2 + pad, hz = o.l / 2 + pad; if (Math.abs(lx) >= hx || Math.abs(lz) >= hz) return null; const px = hx - Math.abs(lx), pz = hz - Math.abs(lz); let ax = 0, az = 0; px < pz ? ax = Math.sign(lx) || 1 : az = Math.sign(lz) || 1; const k = Math.min(px, pz, most), wx = ax * c + az * s, wz = -ax * s + az * c; p.x += wx * k; p.z += wz * k; return { x: wx, z: wz }; }
  air(r, V, dt, I, world) {
    const q = V.q, S = under(r.x, r.z, r.y), fl = Math.max(S.h, S.h < 0 ? .35 : 0) + .02, up = I.up, live = V.rpm > .55; V.air = r.y > fl + .06; r.steer = damp(r.steer, I.st, 4.5, dt); r.h += r.steer * 1.25 * dt * (V.air ? 1 : 0); this.slew(r, dt);
    if (V.air) { const f = I.gas > 0 ? q.max : 11, tgt = I.gas * f; r.v = damp(r.v, tgt, I.gas ? .85 : .55, dt); r.va += angDiff(r.va, r.h) * (1 - Math.exp(-1.7 * dt)); } else r.v = damp(r.v, 0, 5, dt);
    const g = r.y - fl, down = V.dead ? -9 : g < 7 ? -1.6 - g * .55 : -8; r.vy = damp(r.vy || 0, V.dead ? down : up > 0 && live ? 7.5 : up < 0 ? down : 0, up ? 1.5 : 1.9, dt); r.x += Math.sin(r.va) * r.v * dt; r.z += Math.cos(r.va) * r.v * dt; r.y += r.vy * dt; const n = this.hull(r, V, 2.5, (p, R) => keepOff(p, R, r.y + .35)); if (n) this.crash(r, V, n, world, .5);
    if (r.y < fl) { const hard = -r.vy; r.y = fl; r.vy = 0; if (hard > 4) { world.event('hit', hard); V.wob = 1; r.shake = .5; this.hurt(V, hard - 3); } } if (r.y > 150) { r.y = 150; r.vy = Math.min(0, r.vy); } r.x = clamp(r.x, SHORE ? SHORE.x0 - 4 : -600, 560); r.z = clamp(r.z, -330, RIVER.z1 + 8); if (S.h < 0 && r.y < 1.2 && !V.dead) r.vy = Math.max(r.vy, .6);
    r.slope = 0; r.drift = 0; r.pitch = damp(r.pitch, V.air ? clamp((I.gas * 1.1 - r.v / q.max * .35) * .2 + r.v / q.max * .06, -.22, .26) : 0, 2.4, dt); r.lean = damp(r.lean, V.air ? -r.steer * (.1 + Math.abs(r.v) / q.max * .3) : 0, 2.6, dt); V.gnd = fl;
  }
  /** you, in the seat */
  own(dt) {
    const f = this.walk.foot, V = this.V, m = f.m, s = this.seq; if (!V) return; V.root.updateMatrixWorld(true); if (s) { this.play(s, dt); return; } const p = V.q.s[V.guest || 0]; m.visible = !this.first; m.cast.visible = false; m.position.set(p[0], p[1] + (m.A?.V[12] || 0), p[2]).applyMatrix4(V.body.matrixWorld); m.quaternion.setFromRotationMatrix(V.body.matrixWorld); { const C = this.chaser, g = !!C?.on && !V.guest, tg = g && C.tg; if (g !== !!this.armed) { this.armed = g; base(m, inCar(V, g ? 'wheelgun' : 'drive')); if (g && m.gun?.k !== C.brawl.kind) give(m, C.brawl.kind, this.mats); } m.walk(.05); this.aim = damp(this.aim || 0, tg ? clamp(angDiff(V.h, Math.atan2(tg.x - V.x, tg.z - V.z)), -.9, 1.5) : 0, 8, dt); if (g || Math.abs(this.aim) > .01) m.quaternion.multiply(this.q.setFromAxisAngle(this.up3 ||= new THREE.Vector3(0, 1, 0), this.aim * .55)); if (m.gun) hold(m, g, 0, this.kick = damp(this.kick || 0, 0, 9, dt)); } f.x = V.x; f.z = V.z; f.y = V.y; f.h = V.h; f.yaw = V.h;
  }
  /** walk round to the door, open it, sit down, shut it */
  play(s, dt) {
    const V = s.V, m = this.walk.foot.m; s.t += dt; if (s.k === 'walk') { const g = s.P[0]; if (g) { const dx = g[0] - s.x, dz = g[1] - s.z, L = hyp(dx, dz), v = 3.7 * dt; if (L > .02) s.h += angDiff(s.h, Math.atan2(dx, dz)) * Math.min(1, dt * 12); if (L <= v || s.t > 5) { s.x = g[0]; s.z = g[1]; s.P.shift(); } else { s.x += dx / L * v; s.z += dz / L * v; } s.y = damp(s.y, Math.max(under(s.x, s.z, V.y + 1).h, V.q.med === 'water' ? -9 : 0), 12, dt); if (s.P.length < 2) V.open = V.door && !V.guest ? 1 : 0; } if (!s.P.length) { s.k = 'in'; s.t = V.door ? -.16 : 0; act(m, 'swing', { T: .34 }); base(m, inCar(V, V.guest ? 'seat' : 'drive')); } m.walk(s.P.length ? .95 : .05); m.position.set(s.x, s.y, s.z); m.rotation.set(0, s.h, 0); return; }
    const k = clamp(s.t / .72, 0, 1), e = k * k * (3 - 2 * k), p = V.q.s[V.guest || 0], a = this.v3.set(p[0], p[1] + (m.A?.V[12] || 0), p[2]).applyMatrix4(V.body.matrixWorld), up = V.q.med === 'water' ? .5 : .1; m.position.set(lerp(s.x, a.x, e), lerp(s.y, a.y, e) + Math.sin(k * PI) * up, lerp(s.z, a.z, e)); m.rotation.set(0, s.h + angDiff(s.h, V.h) * e, 0); m.walk(.05); if (k >= 1) this.seat(V);
  }
  // ================= what it does to the air, the water and itself =================
  effects(V, dt, I) {
    const r = this.rider, P = this.puffs, s = Math.sin(r.h), c = Math.cos(r.h), sp = Math.abs(r.v), rate = n => Math.random() < n * dt, q = V.q;
    if (q.med === 'road' && V.slip && rate(46)) for (const k of [-1, 1]) { const x = k * (q.w / 2 - .15), z = q.ax ? q.ax[0] : -.6; P.up.add(r.x + x * c + z * s, r.y + .2, r.z - x * s + z * c, Math.sin(r.va) * r.v * .3, .6, Math.cos(r.va) * r.v * .3, .5, 2.2, .9, .3 * Math.min(1, V.slip * 2.4), WHITE); }
    if (q.med === 'water') this.wake(V, dt); if (q.med === 'air' && V.rpm > .5) this.wash(V, dt); this.smoke(V, dt);
  }
  wake(V, dt) { const c = this.cam.position; if (hyp(V.x - c.x, V.z - c.z) > 150) return; const P = this.puffs, sp = Math.abs(V.v), s = Math.sin(V.h), k = Math.cos(V.h), q = V.q; if (sp < .8) return; const n = Math.min(1, sp / 12); V.wk = (V.wk || 0) + dt * (10 + sp * 1.6); while (V.wk > 1) { V.wk--; for (const e of [-1, 1]) { const x = e * q.w * .42, z = rnd(-.5, .35) * q.l; P.flat.add(V.x + x * k + z * s, .06, V.z - x * s + z * k, e * k * (1 + sp * .16), 0, -e * s * (1 + sp * .16), .5 + n * .6, 1.1 + n * 1.6, 1.4 + n * 1.2, .16 + n * .3, WHITE); } P.flat.add(V.x - s * q.l * .52, .05, V.z - k * q.l * .52, 0, 0, 0, q.w * .6, 1.2, 2 + n * 1.4, .2 + n * .36, WHITE); if (sp > 9 && q.l < 9) P.up.add(V.x + s * q.l * .28 + k * rnd(-1, 1), .35, V.z + k * q.l * .28 - s * rnd(-1, 1), V.v * s * .5 + k * rnd(-3, 3), rnd(1, 2.6) * n, V.v * k * .5 - s * rnd(-3, 3), .5, 1.5, .55, .22 * n, WHITE); } }
  wash(V, dt) { const u = under(V.x, V.z, V.y).h, g = V.y - Math.max(0, u); if (g > 11 || Math.random() > dt * 34) return; const a = Math.random() * 6.28, r = rnd(1.5, 4), k = 1 - g / 11, v = 5 + k * 5, w = u < 0; (w ? this.puffs.flat : this.puffs.up).add(V.x + Math.sin(a) * r, Math.max(0, u) + (w ? .06 : .25), V.z + Math.cos(a) * r, Math.sin(a) * v, w ? 0 : .5, Math.cos(a) * v, 1, 2.8, 1.1, (w ? .36 : .16) * k, w ? WHITE : DUST); }
  smoke(V, dt) { const k = V.hp / V.q.hp; if (k > .45 || Math.random() > dt * (V.dead ? 26 : 12)) return; const z = V.q.med === 'air' ? -.4 : V.q.med === 'water' ? -V.l * .42 : V.l * .36; this.puffs.up.add(V.x + Math.sin(V.h) * z, V.y + (V.q.med === 'air' ? 2.3 : 1), V.z + Math.cos(V.h) * z, rnd(-.4, .4), rnd(1.6, 2.6), rnd(-.4, .4), .6, 1.7, 1.7, .5, k < .2 ? [.07, .07, .08] : GREY); if (V.dead && Math.random() < .5) this.kegs.spark(V.x + Math.sin(V.h) * z, V.y + 1, V.z + Math.cos(V.h) * z, 0, 2, 0, rnd(.8, 1.6), .5); }
  /** knocks and bullets. At nothing left it burns, and you want to be somewhere else */
  hurt(V, n) { if (n <= 0 || V.dead) return; V.hp -= n; if (V.hp > 0) return; V.hp = 0; V.dead = 1; V.fuse = 5; if (V === this.V) this.ui.pop(V.q.med === 'air' ? 'The engine\'s gone. Hold on' : 'It\'s on fire. Get out'); }
  burn(V, dt) {
    if (!V.dead || V.gone1) return; const you = V === this.V; if (you && V.q.med === 'air' && V.air) return; V.fuse -= dt; if (you && V.fuse < 3.4 && !this.seq) { this.rider.v *= Math.exp(-3 * dt); this.leave(true); return; } if (V.fuse > 0) return; V.gone1 = 1; const k = { x: V.x, z: V.z, y: V.y + .3, R: null, live: 1 }; this.kegs.boom(k, null); V.root.visible = false; setTimeout(() => this.drop(V), 100);
  }
  // ================= each frame =================
  frame(dt, playing) {
    this.t += dt; const c = this.cam.position, V = this.V, T = this.t; if ((this.tt = (this.tt || 0) - dt) < 0) { this.tt = 2; if (!V) this.trim(); }
    for (const m of [...this.list]) { if (m.npc) this.drift(m, dt, T); if (m.auto && m !== V) m.auto.step(dt); const d = hyp(m.x - c.x, m.z - c.z, (m.y - c.y) * .6), see = d < (m.q.med === 'road' ? 170 : 420) && !m.gone1; m.root.visible = see; if (m !== V) { if (m.shut > 0 && (m.shut -= dt) <= 0) m.open = 0; if (m.q.med === 'air' && !m.npc && m.air) { const g = under(m.x, m.z, m.y).h; m.y = Math.max(g, m.y - 5 * dt); if (m.y <= g + .02) m.air = 0; } if (see && (d < 90 || m.npc || m.auto || m.wob > .01 || m.rpm > .02)) { m.pose(dt); if (m.men) for (const p of m.men) { this.sit(p, m, p.si); p.walk(.05); p.visible = d < 90; } } if (see && m.npc) { if (m.q.med === 'water') this.wake(m, dt); else if (d < 60) this.wash(m, dt); } if (see) this.smoke(m, dt); } this.burn(m, dt); }
    for (const q of [...this.run]) { q.t += dt; const a = q.a; if (q.t > .35) { a.v = damp(a.v, q.t > 7 ? 1.4 : 5.6, 5, dt); let ok = 0; for (let i = 0; i < 9; i++) { const h = q.h + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .5; if (open(a.x + Math.sin(h) * 1.2, a.z + Math.cos(h) * 1.2, .32)) { q.h = h; ok = 1; break; } } if (ok) { a.x += Math.sin(q.h) * a.v * dt; a.z += Math.cos(q.h) * a.v * dt; } else a.v = 0; a.turn(q.h, dt); } a.step(dt); if (q.t > 5 && hyp(a.x - c.x, a.z - c.z) > 38 || q.t > 30) { a.off(); this.run.splice(this.run.indexOf(q), 1); } }
    this.puffs.step(dt);
  }
  /** back to how the night starts */
  reset() { const V = this.V; if (V) { const f = this.walk.foot; base(f.m, null); f.m.cast.visible = true; this.rider.car = null; Object.assign(this.rider, { w: .7, l: 1.9, vy: 0 }); this.drop(V); } this.seq = null; document.body.classList.remove('fly'); this.home = null; }
  /** how near the nearest rotor is, 0 to 1, for the sound of it */
  near1(f) { let k = 0; for (const m of this.list) if (m.q.med === 'air' && m.rpm > .1 && m !== this.V) k = Math.max(k, m.rpm * clamp(1 - hyp(m.x - f.x, m.z - f.z, (m.y - (f.y || 0)) * .8) / 130, 0, 1) ** 1.6); return k; }
  /** is there a vehicle between these two points, or round either of them? */
  across(x0, y0, z0, x1, y1, z1) { for (const m of [...this.list, ...this.theirs()]) { const ax = x0 - m.x, az = z0 - m.z; if (ax * ax + az * az > 200) continue; const s = Math.sin(m.h), c = Math.cos(m.h), x = ax * c - az * s, z = ax * s + az * c, ex = x1 - x0, ez = z1 - z0, u = ex * c - ez * s, v = ex * s + ez * c, w = (m.q.med === 'air' ? 1 : m.w / 2) + .08, l = (m.q.med === 'air' ? 1.9 : m.l / 2) + .08; let a = 0, b = 1; for (const [p, d, h] of [[x, u, w], [z, v, l], [y0 - m.y - tall(m) / 2, y1 - y0, tall(m) / 2 + .05]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(p) > h) { b = -1; break; } continue; } let q = (-h - p) / d, r = (h - p) / d; if (q > r) [q, r] = [r, q]; a = Math.max(a, q); b = Math.min(b, r); } if (a <= b) return true; } return false; }
  /** how far a line from your head gets before there is a vehicle in the way */
  ray(t, dx, dy, dz, hy) { const f = this.walk.foot; for (const m of [...this.list, ...this.theirs()]) { const ax = f.x - m.x, az = f.z - m.z; if (ax * ax + az * az > 140) continue; const H = m.y + tall(m); if (hy > H || H < f.y + 1) continue; const s = Math.sin(m.h), c = Math.cos(m.h), x = ax * c - az * s, z = ax * s + az * c, u = dx * c - dz * s, v = dx * s + dz * c, w = (m.q.med === 'air' ? 1 : m.w / 2) + .12, l = (m.q.med === 'air' ? 1.9 : m.l / 2) + .12; let a = 0, b = t; for (const [p, d, h] of [[x, u, w], [z, v, l]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(p) > h) { b = -1; break; } continue; } let q = (-h - p) / d, r = (h - p) / d; if (q > r) [q, r] = [r, q]; a = Math.max(a, q); b = Math.min(b, r); } if (a <= b && a > .05 && hy + dy * a < H + .1) t = Math.min(t, Math.max(.3, a - .1)); } return t; }
  /** the parked vehicle that a straight walk from a to b would run into */
  inWay(ax, az, bx, bz, y = 0, rad = .3) {
    for (const m of this.list) {
      if (m.npc || m.q.med === 'water' || Math.abs(m.y - y) > 1.6 || hyp(ax - m.x, az - m.z) > 14) continue; const s = Math.sin(m.h), c = Math.cos(m.h), x = (ax - m.x) * c - (az - m.z) * s, z = (ax - m.x) * s + (az - m.z) * c, u = (bx - ax) * c - (bz - az) * s, v = (bx - ax) * s + (bz - az) * c, w = (m.q.med === 'air' ? 1 : m.w / 2) + rad, l = (m.q.med === 'air' ? 1.9 : m.l / 2) + rad;
      let a = 0, b = 1; for (const [p, d, h] of [[x, u, w], [z, v, l]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(p) >= h) { b = -1; break; } continue; } let q = (-h - p) / d, r = (h - p) / d; if (q > r) [q, r] = [r, q]; a = Math.max(a, q); b = Math.min(b, r); } if (b - a > 1e-3) return { m, s, c, w, l };
    } return null;
  }
  /** where to walk next to get from p to (x, z) round whatever is parked between: [x, z] of a corner, or null if the way is clear */
  round(p, x, z, R = null) {
    const y = p.y || 0, W = this.inWay(p.x, p.z, x, z, y, .28); if (!W) return null; const { m, s, c, w, l } = W; let b = null, bs = 1e9;
    for (const i of [1, -1]) for (const j of [1, -1]) { const u = i * (w + .16), v = j * (l + .16), X = m.x + u * c + v * s, Z = m.z - u * s + v * c, d = hyp(X - p.x, Z - p.z), hid = this.inWay(p.x, p.z, X, Z, y, .1)?.m === m, k = d + hyp(x - X, z - Z) + (hid ? 40 : 0) + (open(X, Z, .22, R) ? 0 : 60) + (this.inWay(X, Z, x, z, y, .1)?.m === m ? 6 : 0); if (d > .3 && k < bs) { bs = k; b = [X, Z]; } } return b;
  }
  /** nobody on foot stands inside a parked vehicle: they are moved out of its side, a little each frame. For your crew everywhere, and for you on a roof (in the street world.cars does it) */
  keep(p, dt, R = null, rad = .3) {
    for (const m of this.list) {
      if (m.npc || m.q.med === 'water' || m.y > (p.y || 0) + 1.6 || (p.y || 0) > m.y + 1.6) continue; const ax = p.x - m.x, az = p.z - m.z; if (ax * ax + az * az > 60) continue;
      const s = Math.sin(m.h), c = Math.cos(m.h), x = ax * c - az * s, z = ax * s + az * c, w = (m.q.med === 'air' ? 1 : m.w / 2) + rad, l = (m.q.med === 'air' ? 1.9 : m.l / 2) + rad; if (Math.abs(x) >= w || Math.abs(z) >= l) continue;
      const E = [[w - x, 1, 0], [w + x, -1, 0], [l - z, 0, 1], [l + z, 0, -1]].sort((a, b) => a[0] - b[0]).map(([d, a, b]) => [d, a * c + b * s, b * c - a * s]), e = E.find(([d, a, b]) => open(p.x + a * d, p.z + b * d, .22, R)) || E[0], k = Math.min(e[0], 5 * dt); p.x += e[1] * k; p.z += e[2] * k; return true;
    } return false;
  }
  /** what the police and the people after you are driving */
  theirs() { const o = []; for (const u of [this.chaser?.u, this.law?.u]) if (u) for (const q of u) if (q.on && q.C) o.push(q.C.V); return o; }
  /** for the map: what is waiting at the piers and on the pads */
  marks(w) { const o = []; for (const m of this.list) if (!m.npc && m !== this.V && (m.at || m.mine) && hyp(m.x - w.x, m.z - w.z) < 260) o.push([m.x, m.z, m.mine ? '#7fc9b4' : '#9fb4c8', { road: '車', water: '船', air: '飛' }[m.q.med]]); return o; }
  /** lights in the air and on the road: whatever is moving or has somebody in it */
  beams(G, near) { for (const m of [...this.list, ...this.theirs()]) { if (!m.root.visible || !near(m.x, m.z) || m.dead || m === this.V && m.q.med === 'road') continue; const lit = m === this.V || m.npc || m.siren || m.auto || Math.abs(m.v) > .5; if (!lit) continue; if (m.q.med === 'road') G.car(m.x, m.y, m.z, m.h, m.l, m.w); else if (m.q.med === 'water') G.car(m.x, m.y + .5, m.z, m.h, m.l, m.w * .6, 0, 0); else G.down(m.x, m.y + .5, m.z, m.h, m.y - under(m.x, m.z, m.y).h); } }
  /** everything with a shadow */
  shade(S, near) { for (const m of this.list) if (m.root.visible && near(m.x, m.z)) { if (m.q.med === 'road') S.add(m.x, m.y - .015, m.z, m.h, m.w * 1.45, m.l * 1.18); else if (m.q.med === 'air') { const g = under(m.x, m.z, m.y).h, h = m.y - g; if (g >= 0 && h < 26) S.add(m.x, g, m.z, m.h, 3 + h * .16, 8 + h * .2); } } for (const q of this.run) S.add(q.a.x, q.a.y, q.a.z, 0, .8, .8); }
}

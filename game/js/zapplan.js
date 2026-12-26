// Blackout, the laser tag hall on the river: where it stands, where every wall of the maze is, and the rules. Numbers only, so a whole match runs in Node (tools/zap.mjs).
// In the maze everything is measured from its middle: a to the right as you come in, b towards the door. The first team starts at the left end, the second at the right.
const { min, max, abs, hypot, sin, cos, atan2, floor, PI } = Math;
/** the deck, the walkway onto it, how high it is. The same place in all three cities */
export const DECK = { x0: -434, x1: -384, z0: -256, z1: -213 }, WAY = [-218.6, -214.4], DY = .14;
/** the room: its front looks at the promenade, so x runs north and z back over the water */
export const ROOM = { x: -392.4, z: -215.6, w: 38, D: 39, H: 5.6, yaw: PI / 2, top: 7.4 };
/** the way in, and the slit you can look through: how far along the front, and how high */
export const DOOR = { x: 10, hw: 1.35, h: 2.9 }, SLIT = [15, 34, .95, 2.35];
/** the two ways from the lobby into the maze, and the window between them */
export const GAPS = [3, 35], GW2 = 1.15, PANE = [9.5, 28.5, 1.0, 2.7];
/** who's who: your light and theirs */
export const TEAM = ['#22e0ff', '#ff3a5c'];
/** where the maze starts, its middle, and half its size */
export const LOBBY = 9, MID = { x: 19, z: -24.2 }, HA = 18.8, HB = 14.6;
export const TALL = 2.7, LOW = 1.12;

// one half of it. The other half is the same, turned round, so neither team has the better end
const T = .16, wall = (a0, b0, a1, b1, h = TALL) => ({ a0: min(a0, a1) - (a0 === a1 ? T : 0), b0: min(b0, b1) - (b0 === b1 ? T : 0), a1: max(a0, a1) + (a0 === a1 ? T : 0), b1: max(b0, b1) + (b0 === b1 ? T : 0), h }), crate = (a, b, w = .65, d = .65, h = LOW) => ({ a0: a - w, b0: b - d, a1: a + w, b1: b + d, h, low: 1 });
const HALF = [
  wall(-14.4, -4, -14.4, 4), wall(-14.4, 8.4, -10.2, 8.4), wall(-10.2, 8.4, -10.2, 11.2), wall(-14.4, -8, -14.4, -11.2),
  wall(-10.6, -9.6, -10.6, -4.2), wall(-10.6, -4.2, -7.4, -4.2), wall(-9.8, .6, -9.8, 4.6), wall(-9.8, .6, -7.2, .6),
  wall(-6.4, 4.2, -6.4, 9.6), wall(-6.4, 4.2, -3.2, 4.2), wall(-5.6, -8, -5.6, -11.6), wall(-5.6, -8, -2.6, -8), wall(-2.4, 8, -2.4, 11.4),
  crate(-12.2, -.8, .5, 1.2), crate(-12.4, 5.6), crate(-12.6, 11.6, 1.2, .5), crate(-12.9, -6.2, .55, .6), crate(-8.2, -7.2, .6, 1.1), crate(-9, 6.4, .6, .6), crate(-7.8, -12, 1.1, .5), crate(-4.6, .4, .5, 1.3), crate(-4.4, 6.9, .6, .6), crate(-4.6, 12.2, .55, 1.0), crate(-2.6, -5, 1.1, .5), crate(-1, -10.6, .6, 1.1), crate(-16.6, 6.4, .6, .6), crate(-16.6, -6.4, .6, .6)];
export const WALLS = [...HALF, ...HALF.map(q => ({ ...q, a0: -q.a1, a1: -q.a0, b0: -q.b1, b1: -q.b0, far: 1 }))];
/** the column of light in the middle, and the ring round it where the power comes up */
export const CORE = { r: 1.05 }; WALLS.push({ a0: -.8, b0: -.8, a1: .8, b1: .8, h: 5, core: 1 });
export const PADS = [[-2.6, 1.9], [2.6, -1.9]];
/** each team's light, on the wall behind them: four hits put it out */
export const BASE = [{ a: -HA + .2, b: 0 }, { a: HA - .2, b: 0 }];
/** things to shoot at when you're on your own: a, b, which way they look, how high */
export const MARKS = [[-14.2, 2.4, 1, 0], [-10.8, -6.8, -1, 0], [-9.6, 2.6, 1, 0], [-6.6, 7, -1, 0], [-5.4, -9.8, 1, 0], [-2.6, 9.7, -1, 0], [-8.9, -4, 0, 1], [-4.8, 4, 0, -1], [-12.3, 8.2, 0, -1], [-4.1, -7.8, 0, 1], [-18.6, 9.5, 1, 0], [-18.6, -9.5, 1, 0], [-9, -14.4, 0, 1], [-3, 14.4, 0, -1], [-11.5, 14.4, 0, -1]].flatMap(([a, b, c, d]) => [[a, b, c, d], [-a, -b, -c, -d]]);

/** is anything in the way between two points that high? 1 when it's clear, or how far along it stops */
export function ray(a0, b0, h0, a1, b1, h1) {
  let best = 1; const da = a1 - a0, db = b1 - b0; for (const w of WALLS) {
    let s = 0, e = best; if (abs(da) < 1e-6) { if (a0 <= w.a0 || a0 >= w.a1) continue; } else { const p = (w.a0 - a0) / da, q = (w.a1 - a0) / da; s = max(s, min(p, q)); e = min(e, max(p, q)); } if (abs(db) < 1e-6) { if (b0 <= w.b0 || b0 >= w.b1) continue; } else { const p = (w.b0 - b0) / db, q = (w.b1 - b0) / db; s = max(s, min(p, q)); e = min(e, max(p, q)); }
    if (s >= e) continue; const u = h0 + (h1 - h0) * s, v = h0 + (h1 - h0) * e; if (min(u, v) < w.h) best = u < w.h ? s : s + (e - s) * (u - w.h) / max(1e-6, u - v); } return best;
}
/** keep somebody out of the walls */
export function push(p, r = .3) {
  p.x = max(-HA + r, min(HA - r, p.x)); p.z = max(-HB + r, min(HB - r, p.z)); for (const w of WALLS) { const x = max(w.a0, min(w.a1, p.x)), z = max(w.b0, min(w.b1, p.z)), dx = p.x - x, dz = p.z - z, l = hypot(dx, dz); if (l >= r) continue; if (l > 1e-4) { p.x = x + dx / l * r; p.z = z + dz / l * r; } else { const o = [[p.x - w.a0, -1, 0], [w.a1 - p.x, 1, 0], [p.z - w.b0, 0, -1], [w.b1 - p.z, 0, 1]].sort((m, n) => m[0] - n[0])[0]; p.x += o[1] * (o[0] + r); p.z += o[2] * (o[0] + r); } }
}
const free = (x, z, r = .42) => abs(x) < HA - r && abs(z) < HB - r && !WALLS.some(w => x > w.a0 - r && x < w.a1 + r && z > w.b0 - r && z < w.b1 + r);
/** can a body walk straight from one place to the other? */
const S = 8, GW = Math.ceil(HA * 2 * S), GH = Math.ceil(HB * 2 * S); let MAP; // the floor in squares of 12 cm: 1 where a body fits
const lay = () => { MAP = new Uint8Array(GW * GH).fill(1); const e = .36, q = (v, h, n) => max(0, min(n, Math.round((v + h) * S))); for (const w of [...WALLS, { a0: -HA, a1: HA, b0: -HB, b1: -HB }, { a0: -HA, a1: HA, b0: HB, b1: HB }, { a0: -HA, a1: -HA, b0: -HB, b1: HB }, { a0: HA, a1: HA, b0: -HB, b1: HB }]) for (let j = q(w.b0 - e, HB, GH); j < q(w.b1 + e, HB, GH); j++) MAP.fill(0, j * GW + q(w.a0 - e, HA, GW), j * GW + q(w.a1 + e, HA, GW)); };
const walkable = (x0, z0, x1, z1) => { const n = Math.ceil(hypot(x1 - x0, z1 - z0) * S * 1.2) || 1, u = (x1 - x0) * S / n, v = (z1 - z0) * S / n; let x = (x0 + HA) * S, z = (z0 + HB) * S; for (let i = 0; i <= n; i++, x += u, z += v) if (i > 2 && !MAP[(z | 0) * GW + (x | 0)]) return false; /* you may be leaning on a wall when you set off */ return true; };
/** places to go through, and the next one on the way from any of them to any other */
export const NODES = []; let NEXT, COST;
export function paths() {
  if (NEXT) return; lay(); for (let x = -17.4; x < 17.5; x += 1.74) for (let z = -13.6; z < 13.7; z += 1.7) for (const [dx, dz] of [[0, 0], [.5, 0], [-.5, 0], [0, .5], [0, -.5]]) if (free(x + dx, z + dz, .5)) { NODES.push([x + dx, z + dz]); break; }
  const n = NODES.length; COST = new Float32Array(n * n).fill(1e9); NEXT = new Int16Array(n * n).fill(-1); for (let i = 0; i < n; i++) { COST[i * n + i] = 0; for (let j = 0; j < n; j++) { const d = hypot(NODES[i][0] - NODES[j][0], NODES[i][1] - NODES[j][1]); if (i !== j && d < 3.7 && walkable(...NODES[i], ...NODES[j])) { COST[i * n + j] = d; NEXT[i * n + j] = j; } } }
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const c = COST[i * n + k]; if (c > 1e8) continue; for (let j = 0; j < n; j++) { const d = c + COST[k * n + j]; if (d < COST[i * n + j]) { COST[i * n + j] = d; NEXT[i * n + j] = NEXT[i * n + k]; } } }
}
export const near = (x, z) => { let b = -1, bd = 1e9; for (let i = 0; i < NODES.length; i++) { const d = hypot(NODES[i][0] - x, NODES[i][1] - z); if (d < bd && d < 4 && (d < .6 || walkable(x, z, ...NODES[i]))) { bd = d; b = i; } } if (b < 0) for (let i = 0; i < NODES.length; i++) { const d = hypot(NODES[i][0] - x, NODES[i][1] - z); if (d < bd) { bd = d; b = i; } } return b; };
export const cost = (i, j) => COST[i * NODES.length + j], next = (i, j) => NEXT[i * NODES.length + j];

export const MAG = 8, RUN = 4.5, WALK = 3.1, DOWN = 4, SAFE = 1.6, LEN = 150, FAR = 26;
const turn = (a, b) => atan2(sin(b - a), cos(b - a)), G2 = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
/** how high the muzzle and the chest are. dk: how far down on one knee */
const eye = p => 1.36 - .62 * p.dk, chest = p => 1.2 - .56 * p.dk;

export class Match {
  /** o: { mode 'team' 'solo' 'run', lv 0..1 how good the others are, mate how good yours are, on } */
  constructor(o) {
    paths(); Object.assign(this, { on: () => { }, mode: 'team', lv: .4, mate: .4, len: LEN, ...o }); this.t = 0; this.left = this.mode === 'run' ? 60 : this.len; this.phase = 'live'; this.score = [0, 0]; this.P = []; this.base = BASE.map(b => ({ ...b, hp: 4, off: 0 })); this.pad = { i: 0, on: 0, t: 14 }; this.m = 0; this.pts = 0; this.hits = 0; this.shots = 0;
    const n = this.mode === 'run' ? 1 : 8; for (let i = 0; i < n; i++) this.P.push({ i, t: this.mode === 'solo' ? i : i < 4 ? 0 : 1, me: !i, bot: i > 0, lv: i && i < 4 && this.mode === 'team' ? this.mate : this.lv, dk: 0, vx: 0, vz: 0, ch: MAG, cd: 0, rest: 0, out: 0, safe: 1, pow: 0, score: 0, tags: 0, outs: 0, run: 0, see: null, st: 'go', w: Math.random() * .5, go: -1, side: Math.random() < .5 ? -1 : 1 });
    this.P.forEach(p => this.spawn(p, 1)); this.me = this.P[0]; if (this.mode === 'run') this.next();
  }
  spawn(p, first) {
    if (this.mode === 'solo') { const S = NODES.map((q, i) => [i, min(...this.P.filter(o => o !== p && o.x !== undefined).map(o => hypot(o.x - q[0], o.z - q[1])), 99)]).filter(q => abs(NODES[q[0]][0]) > 2).sort((a, b) => b[1] - a[1]).slice(0, 5), q = NODES[S[Math.random() * S.length | 0][0]]; p.x = q[0]; p.z = q[1]; p.yaw = atan2(-p.x, -p.z); return; }
    const s = p.t ? 1 : -1, k = p.i % 4; p.x = s * 16.4; p.z = s * [-1.2, 1.4, -3.6, 3.8][k]; p.yaw = -s * PI / 2; if (!first) { p.go = -1; }
  }
  static push = push;
  /** how many of yours went home */
  hits_() { return this.hits || this.me.tags; }
  foes(p, q) { return p !== q && p.t !== q.t; }
  /** can p hit q from here? */
  open(p, q) { return ray(p.x, p.z, eye(p), q.x, q.z, chest(q)) >= 1; }
  /** a new thing to shoot at, not where you are looking now */
  next() { const p = this.me, L = MARKS.map((m, i) => [i, hypot(m[0] - p.x, m[1] - p.z)]).filter(q => q[0] !== this.mk && q[0] !== this.mk0 && q[1] > 4 && q[1] < 15); this.mk0 = this.mk; this.mk = L[Math.random() * L.length | 0][0]; this.mt = 0; }
  // ----- one frame. c: what you do { x z: which way, in the maze. run shoot duck yaw as: how much help with aiming }
  step(dt, c) {
    if (this.phase !== 'live') { for (const p of this.P) { p.vx *= .8; p.vz *= .8; } return; } this.t += dt; this.left -= dt; this.mt += dt; if (this.left <= 0) { this.left = 0; this.phase = 'over'; this.on('over'); return; }
    for (const b of this.base) if (b.off > 0 && (b.off -= dt) <= 0) { b.off = 0; b.hp = 4; this.on('relit', b); }
    if (this.mode !== 'run') { const d = this.pad; if (!d.on) { if ((d.t -= dt) <= 0) { d.on = 1; d.i ^= 1; this.on('pad', d); } } else for (const p of this.P) if (!p.out && hypot(p.x - PADS[d.i][0], p.z - PADS[d.i][1]) < .75) { d.on = 0; d.t = 22; p.pow = 10; p.ch = MAG; this.on('power', p); break; } }
    for (const p of this.P) {
      p.cd -= dt; p.rest += dt; if (p.pow > 0) p.pow = max(0, p.pow - dt); if (p.rest > .85) p.ch = min(MAG, p.ch + dt * 5.5); if (p.safe > 0) p.safe = max(0, p.safe - dt); if (p.out > 0) { p.out -= dt; if (p.out <= 0) { p.out = 0; p.safe = SAFE; p.ch = MAG; this.on('back', p); } }
      const w = p.bot || this.auto ? this.think(p, dt) : this.yours(p, dt, c || {}); p.dk += ((w.duck && !p.out ? 1 : 0) - p.dk) * (1 - Math.exp(-11 * dt)); const top = (p.out ? 2.6 : w.run ? RUN : WALK) * (1 - .62 * p.dk), k = 1 - Math.exp(-10 * dt); p.vx += (w.x * top - p.vx) * k; p.vz += (w.z * top - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt;
      for (const q of this.P) if (q !== p) { const dx = p.x - q.x, dz = p.z - q.z, l = hypot(dx, dz); if (l < .56 && l > 1e-4) { p.x += dx / l * (.56 - l) * .5; p.z += dz / l * (.56 - l) * .5; } } push(p); if (w.shoot) this.fire(p, w.at, w.err, w.to);
    }
  }
  /** what you're pointing at: somebody close to the middle of the view, whom nothing hides. cam: where the view is from { x z h yaw pitch } */
  aim(p, yaw, as = 1, cam) {
    let b = null, bs = 1; const C = cam || p, see = (x, z, h, w, o) => { const d = hypot(x - C.x, z - C.z); if (d > FAR || d < .3 || hypot(x - p.x, z - p.z) < .3) return; const g = abs(turn(yaw, atan2(x - C.x, z - C.z))), lim = as * (.03 + w / max(1.4, d)); if (g > lim || cam && abs(atan2(h - cam.h, d) - cam.pitch) > as * (.05 + w * 1.9 / max(1.4, d))) return; const s = g / lim + d * .02; if (s < bs && ray(p.x, p.z, eye(p), x, z, h) >= .995 - .3 / d) { bs = s; b = o; } };
    if (this.mode === 'run') { const m = MARKS[this.mk]; see(m[0] + m[2] * .1, m[1] + m[3] * .1, 1.5, .34, { m: this.mk, x: m[0], z: m[1], h: 1.5 }); return b; } for (const q of this.P) if (this.foes(p, q) && !q.out) see(q.x, q.z, chest(q), .36, q); if (this.mode === 'team') { const e = this.base[p.t ^ 1]; if (!e.off) see(e.a, e.b, 1.6, .5, e); } return b;
  }
  yours(p, dt, c) { if (c.yaw !== undefined) p.yaw = c.yaw; this.tg = p.out ? null : this.aim(p, p.yaw, c.as || 1, c.cam); return { x: c.x || 0, z: c.z || 0, run: c.run && !c.shoot, duck: c.duck, shoot: c.shoot, at: this.tg, to: c.cam }; }
  fire(p, at, err = 0, cam) {
    if (p.out || p.cd > 0 || p.ch < 1) { if (p.ch < 1 && p.me && p.cd <= 0) { p.cd = .3; this.on('dry', p); } return; } p.cd = p.pow ? .13 : p.me ? .21 : .3; if (!p.pow) p.ch -= 1; p.rest = 0; if (p.me) this.shots++; p.kick = 1;
    const sx = p.x, sz = p.z, h = eye(p); let yaw = p.yaw, hit = null; if (at) { const x = at.x ?? at.a, z = at.z ?? at.b, d = hypot(x - sx, z - sz); yaw = atan2(x - sx, z - sz) + err; if (abs(err) * d < .34) hit = at; } const h1 = hit ? hit.hp !== undefined ? 1.6 : hit.h || chest(hit) : h; let L = hit ? hypot((hit.x ?? hit.a) - sx, (hit.z ?? hit.b) - sz) : FAR, h2 = h1; if (!at && cam) { /* nobody there: where the middle of the view meets a wall */ const c = cos(cam.pitch), X = cam.x + sin(cam.yaw) * c * FAR, Z = cam.z + cos(cam.yaw) * c * FAR, H = cam.h + sin(cam.pitch) * FAR, k = min(ray(cam.x, cam.z, cam.h, X, Z, H), H < 0 ? cam.h / (cam.h - H) : 1); yaw = atan2(cam.x + (X - cam.x) * k - sx, cam.z + (Z - cam.z) * k - sz); L = hypot(cam.x + (X - cam.x) * k - sx, cam.z + (Z - cam.z) * k - sz); h2 = cam.h + (H - cam.h) * k; } let x = sx + sin(yaw) * L, z = sz + cos(yaw) * L; const r = ray(sx, sz, h, x, z, h2); if (hit && r < .995 - .3 / L) hit = null; if (!hit) { let k = r; if (abs(x) > HA) k = min(k, (HA - abs(sx)) / max(.01, abs(x) - abs(sx))); if (abs(z) > HB) k = min(k, (HB - abs(sz)) / max(.01, abs(z) - abs(sz))); x = sx + (x - sx) * k; z = sz + (z - sz) * k; }
    this.on('beam', { p, x, z, h: h2, hit }); if (!hit) return; if (hit.m !== undefined) { const v = max(0, 1 - this.mt / 6); this.hits++; const n = 50 + Math.round(v * 10) * 5; this.pts += n; this.left = min(60, this.left + .4); this.on('mark', { n, m: hit.m }); this.next(); return; }
    if (hit.hp !== undefined) { hit.hp--; this.on('basehit', { p, b: hit }); if (hit.hp <= 0) { hit.off = 40; this.add(p, 500); this.on('base', { p, b: hit }); } return; } if (hit.safe) { this.on('safe', { p, q: hit }); return; }
    hit.out = DOWN; hit.outs++; hit.run = 0; hit.pow = 0; p.tags++; p.run++; this.add(p, 100); this.on('tag', { p, q: hit });
  }
  add(p, n) { p.score += n; if (this.mode === 'team') this.score[p.t] += n; }
  /** who's ahead, best first */
  table() { return [...this.P].sort((a, b) => b.score - a.score || a.outs - b.outs); }
  // ----- somebody else's head
  think(p, dt) {
    const L = p.lv, o = { x: 0, z: 0 }; p.w -= dt; if (p.out) { p.see = null; p.st = 'out'; const s = this.mode === 'solo' ? null : p.t ? 1 : -1; if (p.st0 !== 'out') p.go = Math.random() * NODES.length | 0; if (s) this.walk(p, o, s * 15.8, s * (p.i % 2 ? 4 : -4)); else this.walk(p, o, ...NODES[p.go]); p.st0 = 'out'; p.yaw += turn(p.yaw, atan2(o.x || sin(p.yaw), o.z || cos(p.yaw))) * min(1, dt * 7); return o; } if (p.st === 'out') { p.st = p.st0 = 'go'; p.go = -1; }
    // who can I see? Twice as far ahead as behind, and somebody down behind a crate not at all
    if ((p.lk = (p.lk || 0) - dt) <= 0) { p.lk = .12 + Math.random() * .08; let b = null, bs = 1e9; for (const q of this.P) { if (!this.foes(p, q) || q.out || q.safe > .4) continue; const d = hypot(q.x - p.x, q.z - p.z), g = abs(turn(p.yaw, atan2(q.x - p.x, q.z - p.z))); if (d > (g > 1.35 ? 3.2 : 17) || !this.open(p, q)) continue; const s = d + (q === p.see ? -3 : 0) + g * 2; if (s < bs) { bs = s; b = q; } } if (b !== p.see) { p.see = b; p.re = b ? (.95 - .5 * L) * (.75 + Math.random() * .6) : 0; if (b) { p.mem = { x: b.x, z: b.z }; p.err = G2() * (.7 - .28 * L); } } }
    const e = p.see; if (e) {
      p.mem = { x: e.x, z: e.z, t: 2.5 }; const d = hypot(e.x - p.x, e.z - p.z), h = atan2(e.x - p.x, e.z - p.z); p.yaw += turn(p.yaw, h) * min(1, dt * (7 + 6 * L)); p.re -= dt; if ((p.jk = (p.jk || 0) - dt) <= 0) { p.jk = .5 + Math.random() * .9; p.side = Math.random() < .5 ? -1 : 1; p.hide = Math.random() < .25 + L * .35 && this.cover(p, e); }
      p.err = (p.err || 0) * Math.exp(-dt * (.9 + 1.5 * L)); if (p.ch < 1.5) p.dry = 1; else if (p.ch > 6) p.dry = 0; const back = p.dry ? -.9 : d > 9 ? .7 : d < 3.4 ? -.6 : .1; o.x = cos(h) * p.side * .75 + sin(h) * back; o.z = -sin(h) * p.side * .75 + cos(h) * back; const l = hypot(o.x, o.z); o.x /= l; o.z /= l; if (p.hide) { o.x *= .15; o.z *= .15; } o.duck = p.hide && (p.dry || p.cd > .05 && p.rest < .5 && sin(this.t * 3 + p.i) > .1);
      if (p.re <= 0 && !p.dry && p.cd <= 0 && abs(turn(p.yaw, h)) < .3) { o.shoot = 1; o.at = e; const mv = hypot(e.vx, e.vz) / RUN; o.err = p.err + G2() * (.27 - .12 * L) * (1 + mv * .9); if (Math.random() < .24) p.re = .3 + Math.random() * (.8 - .4 * L); } return o; }
    // the other team's light, when it's in front of you
    if (this.mode === 'team') { const E = this.base[p.t ^ 1]; if (!E.off && hypot(E.a - p.x, E.b - p.z) < 9 && ray(p.x, p.z, eye(p), E.a, E.b, 1.6) > .97) { const h = atan2(E.a - p.x, E.b - p.z); p.yaw += turn(p.yaw, h) * min(1, dt * 7); if (p.cd <= -.25 && p.ch >= 1 && abs(turn(p.yaw, h)) < .2) { o.shoot = 1; o.at = E; o.err = G2() * .05; } return o; } }
    if (p.mem && (p.mem.t -= dt) > 0) { this.walk(p, o, p.mem.x, p.mem.z); if (hypot(p.mem.x - p.x, p.mem.z - p.z) < 1.2) p.mem = null; } else { p.mem = null; if (p.go < 0 || p.w <= 0 || hypot(NODES[p.go][0] - p.x, NODES[p.go][1] - p.z) < 1) this.plan(p); this.walk(p, o, ...NODES[p.go]); }
    if (o.x || o.z) p.yaw += turn(p.yaw, atan2(o.x, o.z) + sin(this.t * 1.3 + p.i * 2) * .5) * min(1, dt * 6); o.run = !p.mem && L > .2; return o;
  }
  /** somewhere to go: the power in the middle, their light, or a corner nobody has looked into */
  plan(p) {
    p.w = 5 + Math.random() * 5; const r = Math.random(), s = p.t ? -1 : 1; if (this.pad.on && r < .4) { p.go = near(...PADS[this.pad.i]); return; } if (this.mode === 'team' && r < .56 + p.lv * .2 && !this.base[p.t ^ 1].off) { p.go = near(s * 13, Math.random() * 12 - 6); return; } if (this.mode === 'team' && r > .86) { p.go = near(-s * 9, Math.random() * 16 - 8); return; } p.go = Math.random() * NODES.length | 0; if (this.mode === 'team' && NODES[p.go][0] * s < -6) p.go = near(s * 4, NODES[p.go][1]);
  }
  /** from place to place, and straight there when nothing's in between */
  walk(p, o, x, z) { let tx = x, tz = z; if (!(p.sw > this.t && p.sx === undefined)) { const i = p.nd = p.nd !== undefined && hypot(NODES[p.nd][0] - p.x, NODES[p.nd][1] - p.z) < 1.6 && walkable(p.x, p.z, ...NODES[p.nd]) ? p.nd : near(p.x, p.z), j = near(x, z); if (i !== j) { let k = next(i, j); if (k >= 0) { if (walkable(p.x, p.z, ...NODES[k])) { p.nd = k; } else if (hypot(NODES[i][0] - p.x, NODES[i][1] - p.z) > .4) k = i; [tx, tz] = NODES[k]; } } } const dx = tx - p.x, dz = tz - p.z, l = hypot(dx, dz); if (l < .15) return; o.x = dx / l; o.z = dz / l; }
  cover(p, e) { const d = hypot(e.x - p.x, e.z - p.z), x = p.x + (e.x - p.x) / d * 1.5, z = p.z + (e.z - p.z) / d * 1.5; return WALLS.some(w => w.low && ((a, b) => hypot(a - (p.x + x) / 2, b - (p.z + z) / 2) < .75)(max(w.a0, min(w.a1, (p.x + x) / 2)), max(w.b0, min(w.b1, (p.z + z) / 2)))); }
}

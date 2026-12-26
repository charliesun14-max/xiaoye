// The fountain's rules: where the jets are, which walls of water are up, how the jets dance, who finds a way through. Numbers only, so that it runs in Node too.
const { sin, cos, abs, min, max, hypot: hyp, floor, exp, atan2, random, PI } = Math;
/** x z: the middle. yaw: which way you look at it when you play. desk: where whoever runs it stands, in the fountain's own x and z, and turned how */
export const SITE = { taipei: { x: 212, z: -48, yaw: PI / 2, desk: [-8.6, 0, PI / 2] }, seoul: { x: -172, z: -196.6, yaw: PI, desk: [-8.6, 0, PI / 2] }, shanghai: { x: -648, z: -66, yaw: -PI / 2, desk: [-8.6, 0, PI / 2] } };
/** cells along a side, how wide one is, half the whole square, the edge of the stone */
export const N = 5, C = 1.7, H = N * C / 2, R = 6.15;
/** the walls: x z the middle, hz 1 if it runs along x, a b the cells it stands between (or -1) */
export const WALLS = []; for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) { const p = -H + i * C, q = -H + (j + .5) * C; WALLS.push({ x: p, z: q, hz: 0, a: i ? (i - 1) + j * N : -1, b: i < N ? i + j * N : -1 }); WALLS.push({ x: q, z: p, hz: 1, a: i ? j + (i - 1) * N : -1, b: i < N ? j + i * N : -1 }); }
export const cellAt = (x, z) => { const i = floor((x + H) / C), j = floor((z + H) / C); return i < 0 || j < 0 || i >= N || j >= N ? -1 : i + j * N; }, mid = c => [-H + (c % N + .5) * C, -H + ((c / N | 0) + .5) * C];
const NEXT = Array.from({ length: N * N }, () => []); WALLS.forEach((w, i) => { if (w.a >= 0 && w.b >= 0) { NEXT[w.a].push([w.b, i]); NEXT[w.b].push([w.a, i]); } });
/** every jet: x z, w the wall it belongs to (or -1), k: 0 wall, 1 the ring round the outside, 2 the big one in the middle */
export const JETS = []; WALLS.forEach((w, i) => { for (let n = 0; n < 4; n++) { const t = (n - 1.5) * C / 4; JETS.push({ x: w.x + (w.hz ? t : 0), z: w.z + (w.hz ? 0 : t), w: i, k: 0 }); } }); for (let i = 0; i < 28; i++) { const a = (i + .5) / 28 * 2 * PI; JETS.push({ x: sin(a) * (R - .16), z: cos(a) * (R - .16), w: -1, k: 1 }); } JETS.push({ x: 0, z: 0, w: -1, k: 2 }); for (const j of JETS) { j.r = hyp(j.x, j.z); j.a = atan2(j.x, j.z); }
export const UP = 1.95, WARN = .95;

/** walls that go up and down. pace: 0 easy, 1 quick */
export class Maze {
  constructor(pace = 0, full = .46) { this.pace = pace; this.full = full; this.h = new Float32Array(WALLS.length); this.up = new Uint8Array(WALLS.length); this.next = new Uint8Array(WALLS.length); this.t = 0; this.n = 0; this.plan(); this.T = 2.2; }
  /** some of them, and never so many that a cell has no way out */
  plan() { const q = this.next, f = this.full; for (let i = 0; i < q.length; i++) { const w = WALLS[i], rim = w.a < 0 || w.b < 0; q[i] = random() < (rim ? .34 : f) ? 1 : 0; } for (let c = 0; c < N * N; c++) { const L = NEXT[c].filter(([, i]) => q[i]); if (L.length === NEXT[c].length) for (let k = 0; k < 2; k++) q[L[random() * L.length | 0][1]] = 0; } }
  /** 0 to 1: how soon this one comes up, or 0 */
  warn(i) { return this.next[i] && !this.up[i] && this.t > this.T - WARN ? (this.t - this.T + WARN) / WARN : 0; }
  step(dt) { this.t += dt; if (this.t >= this.T) { this.t = 0; this.n++; this.up.set(this.next); this.plan(); this.T = 3 - this.pace * 1.15; } for (let i = 0; i < this.h.length; i++) { const g = this.up[i] ? UP : this.warn(i) > 0 ? .16 : 0, d = g - this.h[i]; this.h[i] += d * (1 - exp(-dt * (d > 0 ? 9 : 6))); } }
  /** does a way from one place to another go through water? */
  hit(x0, z0, x1, z1, m = .13) { for (let i = 0; i < WALLS.length; i++) { if (this.h[i] < .6) continue; const w = WALLS[i], a = w.hz ? z0 - w.z : x0 - w.x, b = w.hz ? z1 - w.z : x1 - w.x, s = w.hz ? x1 - w.x : z1 - w.z; if (abs(s) < C / 2 - .04 && (a * b < 0 || abs(b) < m)) return i + 1; } return 0; }
  open(i) { return !this.up[i] && this.warn(i) < .35 && this.h[i] < .6; }
  /** from one cell to another without getting wet: the cells on the way, or null */
  way(a, b) { if (a < 0 || b < 0) return null; const from = new Int8Array(N * N).fill(-1), q = [a]; from[a] = a; while (q.length) { const c = q.shift(); if (c === b) { const L = [b]; let k = b; while (from[k] !== k) L.unshift(k = from[k]); return L; } for (const [n, i] of NEXT[c]) if (from[n] < 0 && this.open(i)) { from[n] = c; q.push(n); } } return null; }
}
/** the lights to pick up: n of them at a time, never two in one cell */
export class Lights {
  constructor(n = 3) { this.L = []; this.n = n; this.k = 0; }
  fill(busy = []) { while (this.L.length < this.n) { let c, g = 40; do c = random() * N * N | 0; while (--g && (this.L.some(l => l.c === c) || busy.includes(c))); this.k++; const [x, z] = mid(c); this.L.push({ c, x: x + (random() - .5) * .5, z: z + (random() - .5) * .5, gold: this.k % 7 === 0 ? 1 : 0, t: 0, id: this.k }); } }
  step(dt) { for (const l of this.L) l.t += dt; this.L = this.L.filter(l => l.t < (l.gold ? 6 : 11)); }
  take(x, z, r = .52) { const i = this.L.findIndex(l => l.t > .15 && hyp(l.x - x, l.z - z) < r); return i < 0 ? null : this.L.splice(i, 1)[0]; }
}
/** somebody running about in it. l: how good, 0 to 1. want: the lights, or nothing for somebody who's only playing */
export class Runner {
  constructor(x, z, l) { Object.assign(this, { x, z, l, vx: 0, vz: 0, h: 0, wet: 0, n: 0, got: 0, idle: random() * 2, goal: -1 }); }
  step(dt, M, lights) {
    this.wet = max(0, this.wet - dt); const c = cellAt(this.x, this.z); let gx = null, gz = null; if (lights) { if (!this.to || !lights.L.includes(this.to) || (this.re = (this.re || 0) - dt) < 0) { this.re = .7 - this.l * .4 + random() * .4; let b = null, bd = 1e9; for (const l of lights.L) { const w = M.way(c, l.c), d = (w ? w.length : 9) - l.gold * 1.5 + random() * (1.6 - this.l); if (d < bd) { bd = d; b = l; } } this.to = b; } if (this.to) { const w = M.way(c, this.to.c); if (w && w.length > 1) [gx, gz] = mid(w[1]); else if (w) { gx = this.to.x; gz = this.to.z; } else if (random() < dt * (.55 - this.l * .5)) this.rash = .7; if ((this.rash = (this.rash || 0) - dt) > 0) { gx = this.to.x; gz = this.to.z; } } }
    else { if ((this.idle -= dt) < 0) { this.idle = .5 + random() * 1.8; const l = c < 0 ? [[random() * N * N | 0]] : NEXT[c].filter(([, i]) => M.open(i) || random() < .12); this.goal = l.length ? l[random() * l.length | 0][0] : -1; } if (this.goal >= 0) [gx, gz] = mid(this.goal); }
    if (gx === null && c >= 0) [gx, gz] = mid(c); const s = (2.35 + this.l * .75) * (this.wet > .6 ? .3 : 1), dx = (gx ?? this.x) - this.x, dz = (gz ?? this.z) - this.z, d = hyp(dx, dz), v = min(s, d * 5); const tx = d > .04 ? dx / d * v : 0, tz = d > .04 ? dz / d * v : 0, e = 1 - exp(-dt * 9); this.vx += (tx - this.vx) * e; this.vz += (tz - this.vz) * e; const x = this.x + this.vx * dt, z = this.z + this.vz * dt; this.sp = 0; if (!this.wet && M.hit(this.x, this.z, x, z)) { this.wet = 1.4; this.n++; this.sp = 1; } this.x = x; this.z = z; if (hyp(this.vx, this.vz) > .3) this.h = atan2(this.vx, this.vz);
  }
}
/** how high each jet stands while the music plays. k: which dance, j: the jet, b: the beat, counted in fractions */
export const DANCES = {
  sleep: (j, b) => j.k === 1 ? .22 + .08 * sin(j.a * 3 + b) : j.k ? 0 : .02,
  wave: (j, b) => j.k === 2 ? 2 : (j.k ? .6 : 1.15) * (1 + sin(j.x * .95 - b * PI / 2)) + .1,
  drops: (j, b) => { const q = (b % 4) * 1.95, d = j.r - q; return .12 + 3 * exp(-d * d / .5) * (1 - (b % 4) * .14) + (j.k === 2 ? 5.5 * exp(-(b % 4) * 2.4) : 0); },
  spiral: (j, b) => j.k === 2 ? 3.4 : .12 + 2.9 * (cos(j.a * 2 - j.r * .95 + b * PI / 4) * .5 + .5) ** 3,
  stairs: (j, b) => { const s = ((floor(j.a / (2 * PI) * 8 + 8 - b) % 8) + 8) % 8; return j.k === 2 ? .4 : .15 + s / 8 * (j.k ? 1.6 : 2.9); },
  doors: (j, b) => { const s = floor(b / 2) % 2, q = b / 2 % 1; return j.k === 1 ? 1.2 : j.k === 2 ? (s ? 4 : 0) : WALLS[j.w].hz === s ? 2.6 * sin(min(1, q * 1.4) * PI) + .1 : .1; },
  heart: (j, b) => { const x = j.x / 4, z = (j.z + .5) / 4, f = (x * x + z * z - .62) ** 3 - x * x * z * z * z * 1.25, p = .75 + .25 * abs(sin(b * PI / 2)) ** .5; return j.k ? .3 : f < 0 ? 2.5 * p : .12; },
  clap: (j, b) => { const q = b % 1; return .1 + (floor(b) % 2 === (j.k ? 0 : floor(j.r / 1.7) % 2) ? 2.7 * sin(PI * min(1, q * 1.25)) : 0) + (j.k === 2 && floor(b) % 4 === 3 ? 6 * sin(PI * q) : 0); },
  all: (j, b) => j.k === 2 ? 9.5 + sin(b * PI) * .8 : j.k ? 3 + .6 * sin(j.a * 7 + b * PI) : 1.5 + 1.7 * exp(-j.r * .35) + .5 * sin(b * PI + j.r),
};
/** the songs: beats a minute, the bass note of each bar, a tune of 64 half beats (a minus sign holds the note), and the order of the dances, eight beats each */
export const SONGS = [
  { n: 'Six Lanes Home', bpm: 112, root: 57, bass: [0, 0, -4, -4, -7, -7, -2, -2], tune: '7-a-c-a-7-5-3-5-7---c---a-------5-7-a-7-5-3-0-3-5---7-----------', up: [0, 3, 7], go: ['wave', 'drops', 'stairs', 'spiral', 'heart', 'clap', 'doors', 'drops', 'all'] },
  { n: 'The Boats Are In', bpm: 96, root: 55, bass: [0, -5, -3, -8, -7, -5, 0, 0], tune: '4---7---9---7-4-2---4---7-------9---c---e---c-9-7---4---2-------', up: [0, 4, 7], go: ['sleep', 'wave', 'heart', 'spiral', 'drops', 'wave', 'stairs', 'all'] },
  { n: 'Tin Roof, Heavy Rain', bpm: 128, root: 50, bass: [0, 0, 3, 3, 5, 5, -2, -2], tune: 'c-ca--7-5-7-a---c-ca--7-5-3-5---3-35--7-a-7-5---7-a-c-e-c-------', up: [0, 3, 7], go: ['clap', 'stairs', 'doors', 'drops', 'clap', 'spiral', 'doors', 'heart', 'clap', 'all'] },
];
export const songTime = s => s.go.length * 8 * 60 / s.bpm;
/** is this in the water, or closer to it than m? */
export const wetAt = (k, x, z, m = 0) => { const s = SITE[k]; return !!s && (x - s.x) ** 2 + (z - s.z) ** 2 < (R + .4 + m) ** 2; };

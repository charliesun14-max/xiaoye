// The half-pipe, in numbers only, so it can be tried out in Node: its shape, and how somebody on a board goes up and down it.
// s is the way along the surface, 0 in the middle of the flat, growing toward one side. x along the pipe, y up.
const { sin, cos, abs, min, max, sqrt, sign, round, PI } = Math, H2 = PI / 2, clamp = (v, a, b) => min(b, max(a, v));
/** half of the flat, the curve, what stands straight up on it, the deck beyond, half the width */
export const F = 1.9, R = 2.3, UPR = .25, DECK = 1.5, W = 3.5, H = R + UPR, S = F + R * H2 + UPR, LONG = F + R + DECK, G = 9.8;
/** where s is: x, y, the way off the surface (nx, ny), the way along it (tx, ty) */
export function at(s) { const q = s < 0 ? -1 : 1, d = abs(s); if (d <= F) return [s, 0, 0, 1, 1, 0]; const a = min(H2, (d - F) / R), e = max(0, d - F - R * H2); return [q * (F + R * sin(a)), R * (1 - cos(a)) + e, -q * sin(a), cos(a), cos(a), q * sin(a)]; }
/** how far up the curve, 0 at the bottom and 1 at the edge, and where on it to let go */
export const up = s => (abs(s) - F) / (S - F); export const GO = [.46, .74];
const TOP = 2.45, GRAB = ['Indy grab', 'Nose grab', 'Tail grab'];
const SPIN = { 0: '', 180: 'fakie', 360: '360', 540: '540', 720: '720', 900: '900', 1080: '1080' };

export class Ride {
  constructor() { this.ev = []; this.reset(-1); }
  /** on the deck, on one side (-1 or 1), waiting to drop in */
  reset(q) { Object.assign(this, { st: 'deck', s: q * S, v: 0, z: 0, t: 0, nose: -q, cr: 0, was: 0, spin: 0, base: 0, turn: 0, grab: 0, gk: 0, flip: 0, flips: 0, h: 0, vy: 0, T: 0, used: {}, streak: 0, high: 0, lean: 0, sl: 0, zv: 0 }); }
  drop() { const q = sign(this.s); this.st = 'roll'; this.s = q * (S - .02); this.v = -q * 1.1; this.nose = -q; this.t = 0; this.ev.push(['drop']); }
  get side() { return this.s < 0 ? -1 : 1; }
  /** c: x and z of the stick, shoot (held), shootP, pass (held), steal pressed */
  step(dt, c) {
    this.t += dt; this[this.st](dt, c || {}); this.high = max(this.high, this.st === 'air' ? this.h : 0);
  }
  deck(dt, c) { if (c.shootP && this.t > .2) this.drop(); }
  roll(dt, c) {
    const q = this.side, p = up(this.s), rise = this.s * this.v > 0; this.sl = max(0, this.sl - dt * 1.5);
    // crouch, and stand up in the curve: that's where the speed comes from
    if (c.shoot) this.cr = min(1, this.cr + dt * 4.2); else { if (this.was && this.cr > .3) { if (rise && p > 0) { const m = (GO[0] + GO[1]) / 2, k = clamp(1.25 - abs(p - m) / .28, 0, 1), good = p >= GO[0] && p <= GO[1]; this.v += sign(this.v) * .95 * k * min(1, this.cr + .2); this.ev.push(['pump', good ? 2 : k > .25 ? 1 : 0]); } else { this.v += sign(this.v || 1) * .16; this.ev.push(['pump', 0]); } } this.cr = max(0, this.cr - dt * 7); } this.was = c.shoot ? 1 : 0;
    const e = at(this.s); this.v -= (G * e[5] + this.v * .028 + sign(this.v) * .03) * dt; { const m = sqrt(2 * G * (H + TOP - e[1])); this.v = clamp(this.v, -m, m); } this.s += this.v * dt; this.z += -this.z * min(1, abs(this.v) * .12 * dt); if (abs(this.v) < .25 && abs(this.s) < F && !this.push) { this.push = 1; this.ev.push(['push']); } if (this.push) { this.v += (this.v < 0 || !this.v && this.s > 0 ? -1 : 1) * 4 * dt; if (abs(this.v) > 3.4) this.push = 0; }
    if (abs(this.s) >= S && this.s * this.v > 0) { const v = abs(this.v); this.s = q * S; if (c.pass && v < 2.7 && v > .3) { this.st = 'grind'; this.t = 0; this.zv = (this.z > .3 ? -1 : this.z < -.3 ? 1 : c.x < 0 ? -1 : 1) * 1.7; this.ev.push(['grind']); return; } if (v < 1) { this.v = -q * .1; return; } this.st = 'air'; this.t = 0; this.vy = v; this.T = 2 * v / G; this.h = 0; this.spin = 0; this.sd = 0; this.gt = 0; this.grab = 0; this.flip = 0; this.flips = 0; this.gk = 0; this.top = v * v / 2 / G; this.cr = 0; this.ev.push(['pop', this.top]); }
  }
  air(dt, c) {
    const left = this.T - this.t, q = this.side; this.h = max(0, this.vy * this.t - G * this.t * this.t / 2); const x = c.x || 0;
    if (abs(x) > .3 && left > .06) { this.sd = sign(x); this.spin += this.sd * (c.shoot ? 610 : 430) * dt; } else { const n = round(this.spin / 180) * 180, d = n - this.spin; this.spin += clamp(d, -330 * dt, 330 * dt); }
    if (c.pass && !this.flip) { if (!this.grab) { this.kind = (c.z || 0) < -.3 ? 1 : (c.z || 0) > .3 ? 2 : 0; this.ev.push(['grab']); } this.grab = min(1, this.grab + dt * 9); this.gt += dt; } else this.grab = max(0, this.grab - dt * 9);
    if (c.stealP && !c.pass && left > .1 && (!this.flip || this.flip > .82)) { this.flips++; this.flip = .001; this.ev.push(['flip']); } if (this.flip) { this.flip += dt / .4; if (this.flip >= 1) this.flip = 0; }
    if (left <= 0) this.land(c);
  }
  land(c) {
    const q = this.side, n = round(this.spin / 180) * 180, off = abs(this.spin - n), full = abs(n) + 180, why = off > 58 ? 'Sideways. The wheels stop, you don\'t' : this.flip && this.flip < .8 ? 'The board\'s still turning' : c.pass && this.grab > .5 && this.gt > .12 ? 'You never let go of the board' : ''; this.s = q * (S - .01); this.h = 0;
    const L = []; if (this.gt > .16) L.push(GRAB[this.kind]); if (this.flips) L.push(this.flips > 1 ? this.flips > 2 ? 'Triple kickflip' : 'Double kickflip' : 'Kickflip'); if (full > 180) L.push(SPIN[full] || full + ''); const key = L.join('+') || 'air';
    if (why) { this.ev.push(['bail', why, key]); this.fall(-q); return; }
    const sloppy = off > 26 || this.flip > 0, seen = this.used[key] || 0; this.used[key] = seen + 1; this.streak = sloppy ? 0 : min(4, this.streak + (L.length ? 1 : 0)); let p = 20 + 55 * this.top + (this.gt > .16 ? 90 + 130 * min(1, this.gt) : 0) + [0, 130, 340, 620][min(3, this.flips)] + ({ 180: 0, 360: 120, 540: 280, 720: 560, 900: 1000, 1080: 1500 }[full] || 0); if (L.length > 1) p *= 1 + .22 * (L.length - 1); p *= seen === 0 ? 1 : seen === 1 ? .55 : .3; if (sloppy) p *= .5; const m = 1 + .25 * max(0, this.streak - 1); p = round(p * m / 5) * 5;
    if (full / 180 % 2) this.nose *= -1; this.v = -q * this.vy * (sloppy ? .72 : .985); this.st = 'roll'; this.t = 0; this.sl = sloppy ? 1 : 0; this.cr = 0; this.was = 0; this.ev.push(['land', L.map((w, i) => i ? w.toLowerCase() : w).join(' ') || 'Air', p, sloppy, m, this.top, L.length]);
  }
  grind(dt, c) {
    const q = this.side; this.s = q * S; this.z += this.zv * dt; const p = 60 + 150 * this.t; if (this.t > 1.75 || abs(this.z) > W - .32) { this.ev.push(['bail', 'You run out of edge', 'Grind']); this.fall(-q); return; }
    if (!c.pass) { const n = this.used.grind || 0; this.used.grind = n + 1; this.v = -q * 1.3; this.nose = -q; this.st = 'roll'; this.t = 0; this.streak = min(4, this.streak + 1); this.ev.push(['land', this.t > 1 ? 'Long grind' : 'Grind', round(p * (n ? n > 1 ? .4 : .6 : 1) * (1 + .25 * max(0, this.streak - 1)) / 5) * 5, 0, 1 + .25 * max(0, this.streak - 1), 0, 1]); }
  }
  fall(d) { this.st = 'bail'; this.t = 0; this.v = d * min(4.2, max(2.4, abs(this.vy) * .7)); this.streak = 0; this.s0 = this.s; this.cr = 0; this.was = 0; this.grab = 0; this.flip = 0; }
  bail(dt) { // down the curve on your knee pads, and up again
    const t = this.t; if (t < 1.25) { const e = at(this.s); this.v -= (G * e[5] * .7 + this.v * 1.5) * dt; this.s = clamp(this.s + this.v * dt, -S, S); if (abs(this.s) < F) this.v *= Math.exp(-dt * 2.2); } else if (abs(this.s) > F * .8) this.s -= sign(this.s) * dt * 1.6; if (t > 2.3) { this.st = 'roll'; this.t = 0; this.v = (this.s > 0 ? -1 : 1) * .6; this.nose = sign(this.v); this.push = 1; this.spin = 0; this.h = 0; }
  }
}
/** somebody who can already do it. k: 0 to 1, how good they are. Returns what the hands do */
export function auto(k, rnd = Math.random) {
  let plan = null, held = 0, aim = .6; return (r, c = {}) => {
    const o = { x: 0, z: 0, shoot: 0, shootP: 0, pass: 0, passP: 0, steal: 0, stealP: 0 }; if (r.st === 'deck') { if (r.t > .7) o.shoot = o.shootP = 1; return o; }
    if (r.st === 'roll') { plan = null; const p = up(r.s), rise = r.s * r.v > 0; if (!held) aim = .6 + (rnd() - .5) * .44 * (1 - k); if (rise && p < aim && p > -.35) o.shoot = held = 1; else held = 0; if (rise && p > .85 && abs(r.v) < 1.6 && rnd() < k * .5) o.pass = 1; return o; }
    if (r.st === 'grind') { o.pass = r.t < .5 + k * .7 && abs(r.z) < W - .6 ? 1 : 0; return o; }
    if (r.st === 'air') { if (!plan) { const T = r.T, m = rnd(), n = min(720, Math.floor((T - .24) * (k > .8 ? 610 : 430) / 180) * 180); plan = { x: rnd() < .5 ? -1 : 1, n: m < .3 + k * .35 && n >= 180 ? (rnd() < k ? n : 180) : 0, g: rnd() < .25 + k * .5, f: rnd() < .15 + k * .4, z: (rnd() * 3 | 0) - 1 }; if (plan.f && T > .7) { plan.g = plan.g && T > 1; } else plan.f = 0; }
      const left = r.T - r.t; if (abs(r.spin) < plan.n - 25 && left > .1) { o.x = plan.x; if (k > .8) o.shoot = 1; } if (plan.f && r.t > .07 && !r.flips) o.steal = o.stealP = 1; if (plan.g && left > .2 && r.t > .08 && !(plan.f && (r.flip || !r.flips))) { o.pass = 1; o.z = plan.z; } }
    return o;
  };
}
/** where each city has one: its middle, which way it lies, and the ground. X along the pipe, Z across it, toward the camera */
export const SITE = { taipei: { x: -350.5, z: -40, yaw: H2, y: .14 }, seoul: { x: -354, z: -76, yaw: H2, y: .14 }, shanghai: { x: -175, z: 0, yaw: 0, y: .05 } };
/** the ply lies this far above the ground it stands on */
export const LIFT = .035;
export const world = (P, X, Z) => [P.x + X * cos(P.yaw) + Z * sin(P.yaw), P.z - X * sin(P.yaw) + Z * cos(P.yaw)];
export const local = (P, x, z) => { const a = x - P.x, b = z - P.z; return [a * cos(P.yaw) - b * sin(P.yaw), a * sin(P.yaw) + b * cos(P.yaw)]; };

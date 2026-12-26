// The jump off the Sky Bridge in Shanghai: where the arm sticks out, where the pool is, the four cords, and how somebody falls on one.
// No drawing here, so that a test can drop a few thousand people and see where they stop.
const { max, min, hypot, abs } = Math, G = 9.8;
/** x: the line you fall down. door: how far along the bridge you go out. tip: where the arm ends. y: its floor */
export const JUMP = { x: -794.85, door: 15.45, z0: -119.3, tip: -97.2, y: 193.5, pool: [-794.85, -95.6, 6.6], water: .42 };
/** name, color, how long it is before it stretches, what Kang says */
export const CORDS = [
  ['The blue one', '#3aa8ff', 88, 'You\'ll stop a whole building above the ground. "That\'s for people with a dinner after this."'],
  ['The green one', '#4aff9a', 99, 'You\'ll stop about four floors up. "That\'s what I give most people."'],
  ['The yellow one', '#ffd23a', 108, 'Your hair might get wet. "Keep your arms out and it won\'t."'],
  ['The red one', '#ff4a3a', 112, 'It depends on you. "Dive like a stone and you\'ll be swimming."'],
];
const K = 31;
export const body = (L, wind = 0) => ({ x: 0, y: JUMP.y + 1, z: 0, vx: 0, vy: 1.6, vz: 2.1, L, wind, tuck: 0, t: 0, a: 0, taut: 0, low: 999, wet: 0 });
/** a little later. x and z are measured from the tip of the arm, y from the ground */
export function fall(b, dt) {
  const v = hypot(b.vx, b.vy, b.vz), c = .0046 - .0025 * b.tuck, dy = JUMP.y - b.y, d = hypot(b.x, dy, b.z), s = max(0, d - b.L), f = K * s / b.L; let ax = -c * v * b.vx + b.wind * .35, ay = -G - c * v * b.vy, az = -c * v * b.vz; b.taut = s; b.a = f;
  if (s > 0) { const nx = -b.x / d, ny = dy / d, nz = -b.z / d, r = (b.vx * nx + b.vy * ny + b.vz * nz) * -.16; ax += nx * (f + r); ay += ny * (f + r); az += nz * (f + r); } if (b.y < JUMP.water) { ay -= b.vy * 1.4 - 3 * min(1, JUMP.water - b.y); b.wet = max(b.wet, JUMP.water - b.y); }
  ax -= b.vx * .05; az -= b.vz * .05; b.vx += ax * dt; b.vy += ay * dt; b.vz += az * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.t += dt; b.low = min(b.low, b.y); return b;
}
/** how low you'd go if you stayed as you are now */
export function bottom(b) { const q = { ...b }; let n = 0; while (q.vy < 0 || q.t < .6) { fall(q, 1 / 30); if (++n > 500) break; } return q.y; }

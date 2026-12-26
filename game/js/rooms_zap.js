// Inside Blackout: a lobby with a window onto the dark, and behind it the maze. Its walls are in zapplan.js, everything that moves or can go out is in laser.js.
import { THREE, M, col, mul, lerp, TAU, UVW } from './core.js';
import { SHINY, FLOOR, SCREEN } from './kit.js';
import { DESIGN } from './rooms.js';
import { side, disc } from './grit.js';
import { CITY } from './where.js';
import { LOOK } from './arena.js';
import { NAMES } from './zaphall.js';
import { HOST } from './laser.js';
import { DOOR, SLIT, GAPS, GW2, PANE, LOBBY, MID, HA, HB, WALLS, CORE, PADS, MARKS, TEAM } from './zapplan.js';

const PI = Math.PI, F0 = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 }, [A, B, E] = LOOK, [T0, T1] = TEAM, BLK = '#0b0e15', DK = '#161b27', MIDC = '#242c3c', STEEL = '#8b959c', { sin, cos, min, max, abs } = Math;
/** a place in the maze, in the room */
export const mz = (a, b) => [MID.x + a, MID.z + b];
const F1 = [0, 0, 0];
/** lines of light on a wall that faces you: x along it, y up */
const line = (k, x0, y0, x1, y1, c, e = 2, w = .022, z = .014) => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, a = -(y1 - y0) / L * w, b = (x1 - x0) / L * w; k.quad([x0 - a, y0 - b, z], [x1 - a, y1 - b, z], [x1 + a, y1 + b, z], [x0 + a, y0 + b, z], UVW, typeof c === 'string' ? col(c) : c, e, [0, 0]); };
const path = (k, P, c, e, w) => { for (let i = 1; i < P.length; i++) line(k, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], c, e, w); };
/** what's drawn on the outer walls of the maze: streets on a map, the cells of a hive, or waves. Every city has its own */
const deco = (k, L, x0, x1, c0, c1, r) => {
  const c = x => { const t = (x - x0) / (x1 - x0), a = col(c0), b = col(c1); return a.map((v, i) => lerp(v, b[i], t)); };
  if (CITY === 'taipei') for (let i = 0, x = x0 + .6; x < x1 - 1.6; x += 1.05 + r() * .5, i++) { const h = .7 + (i * 37 % 11) * .22, u = x + .6 + r() * .8, q = min(3.9, h + .7 + r() * 1.5); path(k, [[x, .5], [x, h], [min(u, x1 - .3), h + (min(u, x1 - .3) - x)], [min(u, x1 - .3), q]], c(x), 1.9, .02); line(k, min(u, x1 - .3) - .07, q + .07, min(u, x1 - .3) + .07, q + .07, '#ffffff', 2.4, .07); if (i % 3 === 0) line(k, x + .22, .5, x + .22, h * .7, c(x), 1.2, .014); }
  else if (CITY === 'seoul') { const R = .62, dx = R * 1.5, dy = R * Math.sqrt(3); for (let i = 0; x0 + .8 + i * dx < x1 - .7; i++) for (let j = 0; j < 3; j++) { if ((i * 7 + j * 5 + (r() * 3 | 0)) % 5 < 2) continue; const x = x0 + .8 + i * dx, y = 1.0 + j * dy + (i % 2 ? dy / 2 : 0); if (y > 4.2) continue; for (let q = 0; q < 6; q++) { const a = q * PI / 3, b = a + PI / 3, s = R * .88; line(k, x + cos(a) * s, y + sin(a) * s, x + cos(b) * s, y + sin(b) * s, c(x), 1.8, .018); } if ((i + j) % 4 === 0) for (let q = 0; q < 6; q++) { const a = q * PI / 3, b = a + PI / 3, s = R * .42; line(k, x + cos(a) * s, y + sin(a) * s, x + cos(b) * s, y + sin(b) * s, '#ffffff', 1.3, .014); } } }
  else for (let j = 0; j < 5; j++) for (let i = 0, R = .72; x0 + R + i * R * 2 + (j % 2) * R < x1 - R; i++) { if ((i * 5 + j * 3 + (r() * 2 | 0)) % 6 === 0) continue; const x = x0 + R + i * R * 2 + (j % 2) * R, y = .5 + j * .62; for (const s of [1, .7, .4]) { const n = 7; for (let q = 0; q < n; q++) { const a = PI * q / n, b = PI * (q + 1) / n; line(k, x + cos(a) * R * s, y + sin(a) * R * s, x + cos(b) * R * s, y + sin(b) * R * s, c(x), s === 1 ? 1.9 : 1.1, .017 * (s * .5 + .5)); } } }
};
/** a vest on a hook, or on the wall: a black shell and four lights */
const vest = (k, x, y, z, c, on = 1) => { k.b(x, y, z, .36, .5, .12, '#1a1e27', 0, SHINY); for (const s of [-1, 1]) { k.b(x + s * .13, y + .5, z, .09, .09, .12, '#1a1e27', 0, SHINY); k.b(x + s * .13, y + .34, z + .063, .05, .2, .01, c, on ? 2.6 : .1); } k.b(x, y + .14, z + .063, .16, .1, .01, c, on ? 2.6 : .1); };
const gun = (k, x, y, z, c, yaw = 0) => k.at(x, y, z, yaw, () => { k.b(0, 0, 0, .34, .075, .05, '#e6ebf0', 0, SHINY); k.b(.02, .02, .027, .2, .022, .004, c, 2.8); k.b(-.09, -.12, 0, .05, .13, .045, '#1a1e27', 0, SHINY); k.b(.19, .015, 0, .06, .045, .04, c, 1.6); k.b(-.02, .075, 0, .12, .03, .035, '#1a1e27', 0, SHINY); });

DESIGN.laser = k => {
  const { w, D, H, r } = k, Z = -LOBBY - .3; k.plain = 1; k.P = { ...k.P, a: A, b: B }; k.trace = { a: T0, b: T1 }; k.wash = .3; k.wc = '#1b2140'; k.am = '#1d2340'; k.light = { nx: 3, nz: 3, k: 2.1, c: '#8f93ff', f: .035 };
  // ---- floor, ceiling, walls
  k.flat(0, -D, w, 0, 0, UVW, col('#10141d'), 0, [FLOOR, 1]); k.quad([0, H, -D], [w, H, -D], [w, H, 0], [0, H, 0], UVW, col('#0a0c12'), 0, [0, 0]); for (const s of ['L', 'B', 'R']) k.along(s, L => k.wall(F0, 0, L, 0, H, 0, UVW, col(DK), 0, [0, 0]));
  { const piece = (a, b, y0, y1) => k.b((a + b) / 2, y0, -.13, b - a, y1 - y0, .22, DK, 0); const c = [DOOR.x - DOOR.hw, DOOR.x + DOOR.hw]; piece(0, c[0], 0, H); piece(c[0], c[1], DOOR.h, H); piece(c[1], SLIT[0], 0, H); piece(SLIT[0], SLIT[1], 0, SLIT[2]); piece(SLIT[0], SLIT[1], SLIT[3], H); piece(SLIT[1], w, 0, H); k.glass.wall(F0, SLIT[0], SLIT[1], SLIT[2], SLIT[3], -.04, UVW, [1, 1, 1]); for (const y of [SLIT[2] - .03, SLIT[3]]) k.b((SLIT[0] + SLIT[1]) / 2, y, -.25, SLIT[1] - SLIT[0], .03, .02, y < 2 ? A : B, 2.4); for (const x of c) k.b(x, 0, -.25, .05, DOOR.h, .02, E, 2.6);
    k.doors.push({ x: DOOR.x, z: 0, yaw: 0, hw: DOOR.hw, L: w }); k.sol(c[0] / 2, -.1, c[0] / 2, .16, 4); k.sol((w + c[1]) / 2, -.1, (w - c[1]) / 2, .16, 4); }
  // ---- the wall between, with a way through at each end and a long window
  { const piece = (a, b, y0, y1, s) => { k.b((a + b) / 2, y0, Z + .15, b - a, y1 - y0, .3, DK, 0); if (s) k.sol((a + b) / 2, Z + .15, (b - a) / 2, .15, y1); }, g = GAPS.map(x => [x - GW2, x + GW2]), [p, q, y0, y1] = PANE; piece(0, g[0][0], 0, H, 1); piece(g[0][1], p, 0, H, 1); piece(p, q, 0, y0, 0); piece(p, q, y1, H, 0); k.sol((p + q) / 2, Z + .15, (q - p) / 2, .15, 3); piece(q, g[1][0], 0, H, 1); piece(g[1][1], w, 0, H, 1); for (const [a, b] of g) piece(a, b, 2.5, H, 0);
    k.glass.wall({ x: 0, z: Z + .15, tx: 1, tz: 0, nx: 0, nz: 1 }, p, q, y0, y1, 0, UVW, [1, 1, 1]); for (const z of [Z + .31, Z - .01]) { for (const [y, c] of [[y0 - .05, T0], [y1, T1]]) k.b((p + q) / 2, y, z, q - p, .05, .02, c, 2.6); g.forEach(([a, b], i) => { const c = TEAM[i]; for (const x of [a, b]) k.b(x, 0, z, .07, 2.5, .03, c, 2.8); k.b((a + b) / 2, 2.5, z, b - a + .07, .07, .03, c, 2.8); }); } g.forEach(([a, b], i) => { const c = TEAM[i]; for (let j = 0; j < 4; j++) k.flat(a + .25, Z + 1.0 + j * .42, b - .25, Z + 1.14 + j * .42, .008, UVW, col(c), 1.6, [0, 0]); k.sign(`${i ? 'RED' : 'BLUE'}|#0b0e15|#ffffff`, (a + b) / 2, 2.72, Z + .325, 1.7, .46, 1.5); }); }
  // ---- the desk, with the maze behind it
  k.at(19, 0, -5.9, 0, () => { k.b(0, 0, 0, 5.2, 1.02, .8, MIDC, 0, SHINY); k.b(0, 1.02, 0, 5.3, .05, .9, '#c4ccd8', 0, SHINY); for (let i = 0; i < 9; i++) k.b(-2.3 + i * .575, .16, .405, .03, .72, .012, i % 2 ? T1 : T0, 2.2); k.b(0, .95, .41, 5.2, .03, .02, E, 2.6); k.b(0, .04, .41, 5.2, .03, .02, A, 2.2); k.sol(0, 0, 2.65, .46, 1.1); gun(k, -1.6, 1.13, .1, T0, .4); gun(k, -.9, 1.13, .05, T1, -.3); k.b(1.5, 1.07, -.1, .62, .4, .03, BLK, 0, SHINY); k.pic('code', 1.5, 1.1, -.08, .33, .9, .56, SCREEN); });
  k.keeper(19, -7.1, 0, HOST); k.act(19, -4.9, 'main', '', { wide: 1.7 });
  // the name, over the window
  k.at(19, 0, Z + .31, 0, () => { k.b(0, 3.15, .05, 12.6, 1.7, .1, BLK, 0, SHINY); k.sign(`${NAMES[0]}|#0b0e15|#ffffff`, -3.1, 3.42, .106, 3.6, 1.15, 1.7); k.sign('BLACKOUT|#0b0e15|#9fe8ff', 2.5, 3.5, .106, 6.6, 1.0, 1.7); for (const [y, c] of [[3.12, T1], [4.85, T0]]) k.b(0, y, .1, 12.7, .04, .03, c, 2.8); });
  // ---- vests and taggers, on the left
  side(k, 'L', L => { const c = L - 4.6; k.b(c, .5, .08, 7.4, 2.5, .1, BLK, 0, SHINY); for (let i = 0; i < 9; i++) { vest(k, c - 3.2 + i * .8, 1.75, .24, i < 5 ? T0 : T1, i !== 3); k.b(c - 3.2 + i * .8, 2.4, .18, .03, .03, .16, STEEL); if (i < 8) gun(k, c - 2.8 + i * .8, 1.02, .2, i < 4 ? T0 : T1); } k.b(c, .9, .2, 7.2, .03, .24, '#2c3444', 0, SHINY); k.b(c, 3.02, .14, 7.4, .04, .04, A, 2.6); k.b(c, .5, .14, 7.4, .03, .04, B, 2.4); k.sol(c, .16, 3.7, .2, 3); k.b(c, 0, 1.6, 3.2, .42, .5, MIDC, 0, SHINY); k.b(c, .36, 1.6, 3.22, .03, .52, T0, 2.2); k.sol(c, 1.6, 1.6, .25, .45); });
  k.act(1.6, -4.6, 'vest', '', { r: 1.5, wide: 1.5 });
  // ---- somewhere to wait, on the right: seats, something to drink, and what everybody scored
  k.sofa(33.6, -6.9, 3.2, 0, '#2b3350'); k.sofa(36.9, -4.4, 2.8, -PI / 2, '#4a2a44'); k.round(34.2, -4.7, .55, '#1c2230', .42); k.cup(34.0, .42, -4.6, '#fff'); k.cup(34.4, .42, -4.85, B); k.folk(33.0, -6.8, 0, 'phone', { free: 1, seat: .47 }); k.folk(34.3, -6.8, .2, 'drink', { free: 1, seat: .47 }); k.folk(36.8, -4.1, -PI / 2, 'sit', { free: 1, seat: .47 });
  side(k, 'R', L => { k.b(5.0, 1.75, .05, 4.6, 2.4, .08, BLK, 0, SHINY); for (let i = 0; i < 8; i++) { const y = 3.72 - i * .25, c = i % 2 ? T1 : T0; k.b(3.1, y, .1, .12, .12, .012, c, 2.2); k.b(3.95 - (i * 3 % 4) * .08, y + .02, .1, 1.1 - (i * 3 % 4) * .16, .075, .012, '#c8d4f0', .9); k.b(6.0 - (.95 - i * .1) / 2 + .55, y + .02, .1, .95 - i * .1, .075, .012, c, 1.5); } k.b(5.0, 4.15, .1, 4.7, .04, .03, B, 2.6); });
  k.at(29.8, 0, -.85, PI, () => { k.b(0, 0, 0, 1.15, 2.05, .75, '#1c2230', 0, SHINY); k.b(-.16, .7, .38, .74, 1.2, .012, '#0b0e15', 0, SHINY); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) k.c(-.42 + i * .17, .74 + j * .29, .35, .05, .2, [T0, T1, E, '#d8e0f0'][(i + j * 3) % 4], .7, 8); k.b(.42, 1.1, .385, .2, .5, .012, A, 1.3); k.b(0, 1.95, .385, 1.1, .06, .012, B, 2.6); k.sol(0, 0, .58, .4, 2.1); }); k.act(29.8, -1.9, 'can', '', {});
  k.folk(14.6, -3.4, 1.4, 'stand', { free: 1 }); k.folk(15.7, -3.2, -1.7, 'stand', { free: 1 }); k.folk(24.6, -1.5, .2, 'phone', { free: 1 });
  // a figure of light on the front wall, taking aim
  k.at(w, 0, -.24, PI, () => { k.at(2.3, 0, 0, 0, () => { const P = (l, c) => path(k, l, c, 2.6, .032); P([[0, 0], [.35, .95], [.75, 1.55], [.75, 2.25], [.3, 2.5], [.45, 2.95], [.85, 2.95], [1.0, 2.55], [.75, 2.25]], T0); P([[1.5, 0], [1.3, .85], [.75, 1.55]], T0); P([[.75, 2.15], [1.5, 1.95], [2.2, 2.2]], T1); P([[2.2, 2.2], [2.75, 2.3]], '#ffffff'); }); });
  // ---- lights along the ceiling: yours on your side, theirs on theirs
  for (let i = 0; i < 7; i++) { const z = Z - 2 - i * 4.3; k.b(w / 2, H - .22, z, w - 1, .1, .16, '#141924'); for (const s of [-1, 1]) k.b(w / 2 + s * w * .24, H - .245, z, w * .4, .03, .05, s < 0 ? T0 : T1, 2.4); } for (const z of [-2.6, -5.8]) { k.b(w / 2, H - .2, z, w - 2, .1, .3, '#141924'); k.b(w / 2, H - .22, z, w - 2.4, .03, .14, '#cfd6ff', 2.6); }
  // ================= the maze =================
  k.at(MID.x, 0, MID.z, 0, () => {
    for (const W of WALLS) { const x = (W.a0 + W.a1) / 2, z = (W.b0 + W.b1) / 2, sx = W.a1 - W.a0, sz = W.b1 - W.b0, c = W.far ? T1 : T0; if (W.core) continue; k.sol(x, z, sx / 2, sz / 2, W.h);
      if (W.low) { k.b(x, 0, z, sx, W.h, sz, MIDC, 0, SHINY); k.b(x, W.h - .09, z, sx + .02, .035, sz + .02, c, 2.2); k.b(x, .1, z, sx + .02, .025, sz + .02, c, 1.2); for (const [s, u] of [[0, sx], [PI, sx], [PI / 2, sz], [-PI / 2, sz]]) k.at(x, 0, z, s, () => k.at(0, 0, (abs(s) === PI / 2 ? sx : sz) / 2, 0, () => { const a = u / 2 - .14; line(k, -a, .26, a, .9, c, 1.1, .016); line(k, -a, .9, a, .26, c, 1.1, .016); })); }
      else { k.b(x, 0, z, sx, W.h, sz, '#1a2130', 0, 6); k.b(x, W.h - .06, z, sx + .02, .05, sz + .02, c, 2.6); const L = max(sx, sz); if (L > 1.5) for (const s of sx > sz ? [0, PI] : [PI / 2, -PI / 2]) k.at(x, 0, z, s, () => k.at(0, 0, T0 && min(sx, sz) / 2, 0, () => { const n = (r() * 3 | 0) + 2, u = -L / 2 + .5 + r() * max(0, L - 2.6); for (let i = 0; i < n; i++) { const X = u + i * .24; if (X + 1.1 < L / 2 - .1) line(k, X, .55, X + .95, 1.95, i === 1 ? '#ffffff' : c, i === 1 ? 1.5 : 1.9, .026); } })); } }
    // the column in the middle
    { const R = CORE.r; k.c(0, 0, 0, R, .3, '#1c2230', 0, 28, R, SHINY); k.c(0, .3, 0, R + .02, .05, E, 2.8, 28); k.c(0, H - .5, 0, R, .5, '#1c2230', 0, 28, R, SHINY); k.c(0, H - .55, 0, R + .02, .05, E, 2.8, 28); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.limb([cos(a) * .72, .35, sin(a) * .72], [cos(a + 2.1) * .72, H - .5, sin(a + 2.1) * .72], .035, .035, col(i % 2 ? T0 : T1), 2.6, [0, 0], 6); } k.c(0, .35, 0, .3, H - .85, '#8f93ff', .8, 14); k.sol(0, 0, .8, .8, 5); }
    for (const [a, b] of PADS) { k.c(a, 0, b, .78, .02, '#1c2230', 0, 28, .78, SHINY); k.c(a, 0, b, .82, .012, E, 1.4, 28); }
    // where to shoot when you're by yourself
    for (const [a, b, c, d] of MARKS) k.at(a, 0, b, Math.atan2(c, d), () => { disc(k, 0, 1.5, .02, .21, .03, '#2a3242', 0, 18); });
    // the two lights: six sides, one inside the other
    for (const s of [-1, 1]) k.at(s * HA, 0, 0, -s * PI / 2, () => { const c = s < 0 ? T0 : T1; for (const [R, e] of [[1.15, 2.6], [.95, 1.4]]) for (let i = 0; i < 6; i++) { const a = i * PI / 3, b = a + PI / 3; line(k, cos(a) * R, 1.6 + sin(a) * R, cos(b) * R, 1.6 + sin(b) * R, c, e, .035, .06); } k.b(0, 0, .1, 2.6, .16, .5, '#1c2230', 0, SHINY); for (let i = 0; i < 3; i++) k.flat(-2.2, 1.2 + i * .5, 2.2, 1.26 + i * .5, .008, UVW, col(c), 1.6, [0, 0]); });
  });
  // the outer walls
  for (const s of ['L', 'R']) side(k, s, L => { const [a, b] = s === 'L' ? [.6, L - LOBBY - .8] : [LOBBY + .8, L - .6], c = s === 'L' ? T0 : T1, m = s === 'L' ? L + MID.z : -MID.z; deco(k, L, a, m - 1.7, c, c, r); deco(k, L, m + 1.7, b, c, c, r); }); k.along('B', L => deco(k, L, .6, L - .6, T0, T1, r)); k.at(w, 0, Z - .012, PI, () => { deco(k, w, w - GAPS[1] + 1.6, w - PANE[1] - .3, T1, T1, r); deco(k, w, w - PANE[0] + .3, w - GAPS[0] - 1.6, T0, T0, r); });
};
void THREE; void M; void mul; void F1; void HB;

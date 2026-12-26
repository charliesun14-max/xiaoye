// The far bank in Shanghai, from outside: a plaza with lines of light in it, a green wall round it, the four entrance halls at the feet of the towers, and the two kiosks of the tunnel under the river.
// pudongplan.js says where everything is, rooms_pudong.js is the inside, and the rides have files of their own.
import { THREE, GB, col, mul, lerp, UVW, TAU, rng } from './core.js';
import { material } from './render.js';
import { sheets } from './lean.js';
import { canvasTex, FONT } from './paint.js';
import { solid } from './plan.js';
import { lm, LAMPS } from './city.js';
import { Interiors } from './interiors.js';
import { hole } from './portal.js';
import { washer } from './land_shanghai.js';
import { railTrack } from './railtrack.js';
import { skyArm } from './skyjump.js';
import { skyLedge } from './skyledge.js';
import { towerLights } from './towerlights.js';
import { LANE_S, PEARL, GOLD, GATE, SPIRAL, HEDGE, HALL, TOP, TUBE } from './pudongplan.js';

const ON = [2, 0], PI = Math.PI, C = c => typeof c === 'string' ? col(c) : c, Y = .14, W = .4, IN = W - .05;
const bx = (g, x0, y0, z0, x1, y1, z1, c, em = 0, f = 'FBLRTU') => g.box({ x: x0, z: z0, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, x1 - x0, y0, y1, 0, z1 - z0, UVW, C(c), em, f, em ? ON : [0, 0], UVW, em);
/** the front of a hall as a wall frame: s runs along it from its left corner, o comes out of it */
const front = (S, o = 0) => { const c = Math.cos(S.yaw), s = Math.sin(S.yaw); return { x: S.x + s * o, z: S.z + c * o, tx: c, tz: -s, nx: s, nz: c }; };

/** the names over the doors, on one sheet of 1024 by 640: five rows */
const NAMES = [['明珠塔', 'THE PEARL', '#ff4a9a', '#7fd4ff'], ['金塔', 'THE GOLD STEPS', '#ffb43a', '#ffe9b8'], ['天门', 'THE SKY GATE', '#4ab8ff', '#d8f2ff'], ['旋塔', 'THE SPIRAL', '#35f0d2', '#a86aff'], ['江底光廊', 'THE LIGHT TUNNEL', '#ff3aa0', '#35d8ff']], uv = i => [2 / 1024, 1 - (i * 128 + 126) / 640, 1022 / 1024, 1 - (i * 128 + 2) / 640];
function sheet() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d'); g.fillStyle = '#05070c'; g.fillRect(0, 0, 1024, 640); g.textBaseline = 'middle'; g.textAlign = 'center';
  NAMES.forEach(([zh, en, a, b], i) => { const y = i * 128 + 64; g.font = FONT.sans.replace('{}', 92); const w = g.measureText(zh).width; let px = 54; do g.font = FONT.sans.replace('{}', px) + ', "Helvetica Neue", Arial, sans-serif'; while (g.measureText(en).width > 960 - w && (px -= 2) > 20); const w2 = g.measureText(en).width, x0 = 512 - (w + 44 + w2) / 2; g.shadowBlur = 18; g.shadowColor = b; g.fillStyle = '#fff'; g.fillText(en, x0 + w + 44 + w2 / 2, y + 4); g.font = FONT.sans.replace('{}', 92); g.shadowColor = a; for (let k = 0; k < 2; k++) g.fillText(zh, x0 + w / 2, y + 4); g.shadowBlur = 0; });
  return canvasTex(c);
}

export function pudong({ scene, mats, city, live }) {
  const g = new GB(), q = new GB(), tex = sheet(), M = material({ map: tex }), r = rng(607), o = { rooms: {} }; sheets.push(tex);
  const sign = (f, i, s0, s1, y0, y1, out, em = 1.5) => q.wall(f, s0, s1, y0, y1, out, uv(i), [1, 1, 1], em, ON);
  hedge(g); ground(g, city, r); halls(g, sign); kiosks(g, sign);
  const m = new THREE.Mesh(g.build(), mats.c), n = new THREE.Mesh(q.build(), M); m.name = 'the plaza over the river'; n.name = 'names over the doors there'; scene.add(m, n); o.lights = towerLights(scene); o.rail = railTrack(scene, mats); o.pool = skyArm(scene, mats, lm); o.ledge = skyLedge(scene, mats);
  // ---- the rooms
  const rec = (key, S, more) => Interiors.rec({ key, x: S.x, z: S.z, yaw: S.yaw || 0, w: S.w, D: S.D, H: S.H, fy: Y + .02, seed: 60 + key.length, bare: 1, lit: 1, late: 0, ...more });
  const down = (key, S) => { const f = front(S), P = [[0, .1], [S.w, .1], [0, -S.D - W], [S.w, -S.D - W]].map(([s, d]) => [f.x + f.tx * s + f.nx * d, f.z + f.tz * s + f.nz * d]), side = Math.abs(f.nx) > .5 ? 1 : 0, I = [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; I[side] -= W; I[side + 2] += W; const B = { I, pil: [], land: 1, d: 'mid', rooms: [], arena: 1 }, R = rec(key, S, { b: B }); B.rooms.push(R); city.rooms.push(R); solid(...I, S.top || S.H + .6).b = B; o.rooms[key] = R;
    const s = new GB(); s.wall(f, 0, S.w, .16, S.H - .2, -.3, UVW, col(S.c?.[1] || '#7fd4ff'), .16, ON); for (let i = 0; i < 6; i++) s.wall(f, S.w * (i + .25) / 6, S.w * (i + .75) / 6, .6, S.H - .8, -.26, UVW, col(S.c?.[i % 2] || '#ff3aa0'), .3, ON); R.shut = new THREE.Mesh(s.build(), mats.c); scene.add(R.shut); return R; };
  const high = (key, S) => o.rooms[key] = rec(key, S, { b: { I: [0, 0, 0, 0], pil: [], land: 1 }, fy: S.fy, no: S.no, open: 0 });
  // up there the walls are glass: there's something to see on every side, and in two of them under your feet as well
  const see = (R, floor) => { const [a, b, c, d] = R.rect, y = R.fy, T = y + R.H, m = [(a + c) / 2, y + R.H / 2, (b + d) / 2]; R.holes3 = [[[a, y, b], [c, y, b], [c, T, b], [a, T, b]], [[a, y, d], [c, y, d], [c, T, d], [a, T, d]], [[a, y, b], [a, y, d], [a, T, d], [a, T, b]], [[c, y, b], [c, y, d], [c, T, d], [c, T, b]], ...(floor ? [[[a, y, b], [c, y, b], [c, y, d], [a, y, d]]] : [])].map(q => hole(q, m)); };
  for (const [k, S] of Object.entries(HALL)) down(k, S); for (const [k, S] of Object.entries(TOP)) { const w = S.w || S.r * 2, D = S.D || S.r * 2; high(k, { ...S, x: S.at[0] - w / 2, z: S.at[1] + D / 2, w, D }); see(o.rooms[k], k === 'cnsphere' || k === 'cnbridge'); }
  for (const [k, S] of [['west', TUBE.west], ['east', TUBE.east]]) { down('cntube' + k[0], S.kiosk); high('cndeck' + k[0], { ...S.deck, fy: TUBE.y, no: 'B2' }); }
  const R = o.rooms, bank = (a, ...up) => ({ rooms: [R[a], ...up.map(k => R[k])], stops: [{ no: '1F', what: a.startsWith('cntube') ? 'Street' : 'Entrance hall', room: R[a] }, ...up.map(k => ({ no: R[k].no, what: TOP[k]?.what || 'Tunnel platform', room: R[k], floor: { rooms: [R[k]] } }))] });
  live.banks = [bank('cnpearl', 'cnorbit', 'cnsphere'), bank('cngold', 'cnledge'), bank('cngate', 'cnbridge'), bank('cnspiral', 'cnheart'), bank('cntubew', 'cndeckw'), bank('cntubee', 'cndecke')]; live.pudong = o; return o;
}

/** a wall of leaves all the way round, with a light at the foot of it */
function hedge(g) {
  for (const [x0, z0, x1, z1] of HEDGE) { const h = x1 - x0 > z1 - z0, a = h ? [x0, z0 - .55, x1, z0 + .55] : [x0 - .55, z0, x0 + .55, z1]; bx(g, a[0] - .08, Y, a[1] - .08, a[2] + .08, Y + .5, a[3] + .08, '#4a5058'); bx(g, a[0] - .1, Y + .42, a[1] - .1, a[2] + .1, Y + .47, a[3] + .1, '#35f0d2', 2.2, 'FBLR'); solid(...a, 3);
    const L = h ? x1 - x0 : z1 - z0, n = Math.round(L / 1.1); for (let i = 0; i < n; i++) { const t = (i + .5) * L / n, k = .86 + .3 * Math.abs(Math.sin(i * 12.9 + x0)), x = h ? x0 + t : x0, z = h ? z0 : z0 + t; g.ball(x, Y + 1.5, z, .74, mul(col(['#2c5a34', '#356a3a', '#27502f', '#3f7a42'][i % 4]), k), 0, [0, 0], 1.55 * k, 7); } }
}
/** what's drawn on the ground: rings round each tower, and lines from door to door */
function ground(g, city, r) {
  const y = Y + .012, ring = (c, r0, w, co, a0 = 0, a1 = TAU, n = 56) => washer(g, y, r0, r0 + w, col(co), 1, 2.1, n, ON, a0, a1, c[0], c[1]), line = (x0, z0, x1, z1, w, co, yy = y + .006) => { const L = Math.hypot(x1 - x0, z1 - z0), a = (z1 - z0) / L * w / 2, b = (x1 - x0) / L * w / 2; g.quad([x0 + a, yy, z0 - b], [x0 - a, yy, z0 + b], [x1 - a, yy, z1 + b], [x1 + a, yy, z1 - b], UVW, col(co), 2.1, ON); };
  const pv = (x0, z0, x1, z1, c, yy) => city.ground.flat(x0, z0, x1, z1, yy, UVW, col(c), 0, [5, 0]); pv(-741.4, -35.4, -650.6, 45.4, '#8c919c', Y + .004); pv(-841.4, -167.4, -736.6, 3.4, '#858a96', Y + .004); pv(-650.4, -115.4, -601, 128, '#7d828e', Y + .004); pv(-689.4, 45.6, -650.6, 128, '#7d828e', Y + .004); pv(-689.4, -115.4, -650.6, -35.6, '#7d828e', Y + .004);
  ring(PEARL, 29.6, .16, '#ff4a9a'); ring(PEARL, 30.2, .07, '#7fd4ff'); ring(PEARL, 33.2, .1, '#ff4a9a', .5, TAU - .5); ring(SPIRAL, 21.6, .14, '#35f0d2', 1.1, TAU - 1.1); ring(SPIRAL, 23, .08, '#a86aff', 1.1, TAU - 1.1); ring(GOLD, 14.6, .14, '#ffc24a', .9, TAU - .9); ring(GATE, 17.2, .14, '#4ab8ff', .8, TAU - .8);
  for (const s of [-1, 1]) { line(-676.4, 6 + s * 3.2, -652, 6 + s * 3.2, .12, s > 0 ? '#ff4a9a' : '#7fd4ff'); line(-652, 6 + s * 3.2, -604, 6 + s * 9, .12, s > 0 ? '#ff4a9a' : '#7fd4ff'); } for (let i = 0; i < 9; i++) { const x = -674 + i * 7.4; line(x, 4.6, x + 1.2, 6, .1, '#e8f4ff'); line(x + 1.2, 6, x, 7.4, .1, '#e8f4ff'); }
  // from the pink tower round to the other three
  const way = [[-672, -8], [-676, -27], [-712, -30.5], [-740, -27], [-744, -27]], w2 = [[-740, -44], [-739.6, -78], [-752, -100], [-767, -122]]; for (const [P, c] of [[way, '#35f0d2'], [w2, '#ffc24a']]) for (let i = 1; i < P.length; i++) line(...P[i - 1], ...P[i], .12, c, y + .012);
  // trees in pots with a glowing rim, seats round them, and lamps
  const pots = [[-662, -18], [-662, 30], [-668, -52], [-636, -24], [-625, -46], [-612, -20], [-640, 64], [-622, 84], [-640, 104], [-690, 40.5], [-722, 40.5], [-690, -30.5], [-752, -54], [-744.5, -100], [-780, -88.6], [-822, -96], [-822, -60], [-822, -26], [-812, -148], [-776, -150], [-752, -140], [-612, 34], [-612, 60]];
  pots.forEach(([x, z], i) => { const c = ['#ff4a9a', '#35f0d2', '#ffc24a', '#7fd4ff'][i % 4]; g.cyl(x, Y, Y + .5, z, 1.5, 1.62, 18, col('#c9ced6')); g.tube(x, Y + .36, z, x, Y + .42, z, 1.61, 1.62, 22, col(c), 2.4, ON, 0); g.cyl(x, Y + .5, Y + .52, z, 1.24, 1.24, 18, col('#231a14')); city.trees.add(x, Y + .4, z, i * 1.7 % 6, .85 + (i * 7 % 5) * .06, [.95, 1.05, .95]); solid(x - 1.45, z - 1.45, x + 1.45, z + 1.45, .55); });
  for (const [x, z, c] of [[-668, -30, 0], [-668, 40, 1], [-646, -10, 2], [-646, 58, 0], [-628, 8, 1], [-616, -44, 2], [-672, -92, 1], [-634, -78, 0], [-606, -96, 2], [-676, 74, 0], [-668, 112, 2], [-712, -33, 0], [-712, 43, 1], [-738, -50, 2], [-738, -110, 0], [-760, -46, 1], [-770, -154, 2], [-800, -160, 0], [-832, -130, 1], [-832, -70, 2], [-832, -10, 0], [-806, 0, 1], [-756, 0, 2], [-640, 86, 1], [-628, 112, 0]]) { const k = ['#ffd9b0', '#cfe8ff', '#ffc8e4'][c]; g.cyl(x, Y, Y + 5.2, z, .1, .06, 8, col('#aab2be')); g.cyl(x, Y, Y + .4, z, .2, .16, 10, col('#5a616c')); g.tube(x, Y + 5.1, z, x, Y + 5.22, z, .62, .62, 18, col(k), 4, ON, 0); washer(g, Y + 5.1, .3, .62, col(k), -1, 3.4, 18, ON, 0, TAU, x, z); washer(g, Y + 5.22, .02, .62, col('#aab2be'), 1, 0, 18, [0, 0], 0, TAU, x, z); lm.spot(x, z, 13, k, .62); LAMPS.push([x, Y + 5, z]); solid(x - .14, z - .14, x + .14, z + .14, 5); }
  for (const [c, R, k, e] of [[PEARL, 40, '#ff6ab0', .5], [SPIRAL, 30, '#4af0d8', .4], [GOLD, 22, '#ffc86a', .5], [GATE, 24, '#5ac0ff', .45]]) lm.spot(c[0], c[1], R, k, e);
}

/** the four halls: a box with glass in front, and something round it that says which one it is */
function halls(g, sign) {
  Object.entries(HALL).forEach(([key, S], n) => {
    const X = S.x - S.D - W, N = S.z - S.w - W, Z = S.z + W, T = Y + S.top, f = front(S), [a, b] = S.c, wall = ['#4a4654', '#6a5f4e', '#3f5262', '#34424c'][n], c = S.w / 2, H = S.H, dr = [2.4, 2.2, 2.2, 3][n];
    for (const [p, q] of [[N, N + IN], [Z - IN, Z]]) bx(g, X, Y, p, S.x, T, q, wall, 0, 'FBLR'); bx(g, X, T - .3, N, S.x, T, Z, '#7a828e', 0, 'FBLRT'); if (n) bx(g, X, Y, N, X + IN, T - .3, Z, wall, 0, 'LR'); else { const l = S.z - LANE_S, u = Y + 3.32; bx(g, X, Y, N, X + IN, T - .3, l - 1.52, wall, 0, 'LR'); bx(g, X, Y, l + 1.52, X + IN, T - .3, Z, wall, 0, 'LR'); bx(g, X, u, l - 1.52, X + IN, T - .3, l + 1.52, wall, 0, 'LR'); }
    const P = (s0, s1, y0, y1, co, em = 0, o0 = -.12, o1 = .08) => g.box(f, s0, s1, Y + y0, Y + y1, o0, o1, UVW, C(co), em, 'FBLRTU', em ? ON : [0, 0]), post = '#2c333e';
    // glass: posts, a sill and a head, and the doorway
    const np = Math.round(S.w / 2.4); for (let i = 0; i <= np; i++) { const s = i * S.w / np; if (Math.abs(s - c) < dr + .12 || !n && Math.abs(s - LANE_S) < 1.6) continue; P(s - .05, s + .05, 0, H - .1, post); } for (const s of [-1, 1]) { P(c + s * (dr + .1) - .1, c + s * (dr + .1) + .1, 0, H - .1, post, 0, -.14, .16); P(c + s * (dr + .1) - .03, c + s * (dr + .1) + .03, .1, 3.2, s < 0 ? a : b, 2.8, .16, .19); } P(c - dr, c + dr, 3.2, 3.42, post, 0, -.14, .16); P(c - dr, c + dr, 3.26, 3.32, b, 2.8, .16, .19); if (n) P(0, c - dr, 0, .2, post); else { P(0, LANE_S - 1.52, 0, .2, post); P(LANE_S + 1.52, c - dr, 0, .2, post); for (const q of [-1, 1]) { P(LANE_S + q * 1.58 - .07, LANE_S + q * 1.58 + .07, 0, H - .1, post, 0, -.14, .16); P(LANE_S + q * 1.52 - .03, LANE_S + q * 1.52 + .03, 0, 3.32, q < 0 ? b : a, 3, .16, .2); } P(LANE_S - 1.55, LANE_S + 1.55, 3.3, 3.5, post, 0, -.14, .16); P(LANE_S - 1.55, LANE_S + 1.55, 3.3, 3.36, '#ffd23a', 3, .16, .2); } P(c + dr, S.w, 0, .2, post); P(0, S.w, H - .12, H + .16, post);
    if (n === 0) { // three hoops over the way in, like the beads on the tower
      for (let i = 0; i < 3; i++) { let p = null; const O = .6 + i * 1.5, R = 5.5 - i * .4; for (let j = 0; j <= 26; j++) { const t = PI * j / 26, s = c - Math.cos(t) * R, y = Y + Math.sin(t) * (R + .6), v = [f.x + f.nx * O + f.tx * s, y, f.z + f.nz * O + f.tz * s]; if (p) { g.limb(p, v, .16, .16, col('#c9cfd8'), 0, undefined, 8); g.limb([p[0] + .17, p[1], p[2]], [v[0] + .17, v[1], v[2]], .04, .04, col(i % 2 ? b : a), 3, ON, 5); } p = v; } for (const s of [-1, 1]) { const x = f.x + f.nx * O + f.tx * (c + s * R), z = f.z + f.nz * O + f.tz * (c + s * R); solid(x - .2, z - .2, x + .2, z + .2, 3); } }
      sign(f, 0, c - 4.4, c + 4.4, Y + 4.1, Y + 5.2, .1); bx(g, S.x - 4, T, N - .3, S.x + .5, T + .3, Z + .3, '#cfd6de'); bx(g, S.x - 4.02, T + .1, N - .34, S.x + .54, T + .18, Z + .34, a, 2.4, 'FBLR');
    } else if (n === 1) { // gold fins that step up to the middle
      for (let i = 0; i < 9; i++) { const u = Math.abs(i - 4), h = S.top + 5.4 - u * 1.15, s = c + (i - 4) * S.w / 8.4; if (u > .5 || 1) { const lo = Math.abs(s - c) < dr + .4 ? 3.5 : 0; P(s - .22, s + .22, lo, h, '#a8863e', 0, .1, .75); P(s - .05, s + .05, lo + .1, h - .1, '#ffd98a', 2.2, .75, .79); for (let k = 1; k < 4; k++) P(s - .3, s + .3, h - k * .5, h - k * .5 + .1, '#e8c878', .3, .06, .82); } }
      bx(g, S.x - .1, T, N, S.x + .1, T + 2.2, Z, '#6a5f4e'); sign(f, 1, c - 4.8, c + 4.8, Y + 4.4, Y + 5.6, .84);
    } else if (n === 2) { // a frame with a hole in it, the way the tower ends at the top
      const V = (s, y, o) => [f.x + f.nx * o + f.tx * s, Y + y, f.z + f.nz * o + f.tz * s], K = [[c - 7.2, 0], [c - 5.4, S.top + 5.2], [c + 5.4, S.top + 5.2], [c + 7.2, 0]]; for (let i = 0; i < 3; i++) { const p = K[i], q = K[i + 1]; for (const o of [.9, 2.3]) { g.limb(V(...p, o), V(...q, o), .2, .2, col('#8fa6b8'), 0, undefined, 8); g.limb(V(p[0], p[1], o + .2), V(q[0], q[1], o + .2), .045, .045, col(i === 1 ? '#d8f2ff' : a), 3, ON, 5); } } for (let i = 0; i < 12; i++) for (const s of [0, 2]) { const t = i / 12, p = K[s], q = K[s + 1], e = (u, o) => V(lerp(p[0], q[0], u), lerp(p[1], q[1], u), o); g.limb(e(t, .9), e(t + 1 / 12, 2.3), .05, .05, col('#b8cad8'), 0, undefined, 5); }
      for (const s of [c - 7.2, c + 7.2]) { const v = V(s, 0, 1.6); solid(v[0] - .8, v[2] - .25, v[0] + .8, v[2] + .25, 3); } sign(f, 2, c - 4.6, c + 4.6, Y + S.top + 3.6, Y + S.top + 4.75, 1.6); bx(g, S.x + 1.5, Y + S.top + 3.5, S.z - c - 4.8, S.x + 1.58, Y + S.top + 4.85, S.z - c + 4.8, '#10161e');
    } else { // ribbons that climb round the glass box
      for (let k = 0; k < 7; k++) { let p = null; const co = k % 2 ? b : a; for (let j = 0; j <= 30; j++) { const t = j / 30, s = lerp(-.3, S.w + .3, t), y = 1.5 + k * 1.95 + Math.sin(t * PI * 1.2 + k * .5) * 1.1, v = [f.x + f.nx * (.3 + .5 * Math.sin(t * PI)), Y + Math.min(y, S.top + .8), f.z + f.tz * s]; if (p && !(Math.abs(s - c) < dr + .4 && y < 3.6)) g.limb(p, v, .05, .05, col(co), 2.6, ON, 5); p = v; } }
      bx(g, S.x - .1, T, N - .2, S.x + .3, T + .5, Z + .2, '#cfe0e8'); sign(f, 3, c - 5.4, c + 5.4, Y + 10.6, Y + 11.95, 1.0); bx(g, S.x + .9, Y + 10.5, S.z - c - 5.6, S.x + .98, Y + 12.05, S.z - c + 5.6, '#0c1218');
      for (const z of [N, Z]) for (let k = 0; k < 6; k++) bx(g, X + 1, Y + 1.2 + k * 2, z - (z === N ? .06 : 0), S.x, Y + 1.32 + k * 2, z + (z === Z ? .06 : 0), k % 2 ? b : a, 2.2, 'FB');
    }
    lm.spot(S.x + 4, S.z - c, 13, ['#ffb0d4', '#ffdca0', '#b8e0ff', '#a8ffee'][n], .9); LAMPS.push([S.x + 2, 4, S.z - c]);
  });
}
/** the tunnel's kiosks: a shell of ribs with every color running through it */
function kiosks(g, sign) {
  for (const T of [TUBE.west, TUBE.east]) {
    const S = T.kiosk, f = front(S), c = S.w / 2, V = (s, y, o) => [f.x + f.nx * o + f.tx * s, Y + y, f.z + f.nz * o + f.tz * s], P = (s0, s1, y0, y1, o0, o1, co, em = 0, fc = 'FBLRTU') => g.box(f, s0, s1, Y + y0, Y + y1, o0, o1, UVW, C(co), em, fc, em ? ON : [0, 0]);
    P(-W, -W + IN, 0, S.H + .4, -S.D - W, 0, '#2a3140'); P(S.w + W - IN, S.w + W, 0, S.H + .4, -S.D - W, 0, '#2a3140'); P(-W, S.w + W, 0, S.H + .4, -S.D - W, -S.D - .05, '#2a3140'); P(-W, S.w + W, S.H + .1, S.H + .42, -S.D - W, .1, '#3a4252');
    const HUE = ['#ff3aa0', '#ff7a3a', '#ffd23a', '#5aff8a', '#35d8ff', '#6a7aff', '#c05aff']; for (let i = 0; i < 7; i++) { const o = -S.D + .3 + i * (S.D + .9) / 6; let p = null; for (let j = 0; j <= 22; j++) { const t = PI * j / 22, v = V(c - Math.cos(t) * (c + .9), Math.pow(Math.sin(t), .7) * (S.H + 1.5), o); if (p) { g.limb(p, v, .11, .11, col('#c9cfd8'), 0, undefined, 7); g.limb(p.map((q, k) => k === 1 ? q + .12 : q), v.map((q, k) => k === 1 ? q + .12 : q), .04, .04, col(HUE[i]), 3, ON, 5); } p = v; } for (const s of [-1, 1]) { const v = V(c + s * (c + .9), 0, o); if (i) solid(v[0] - .16, v[2] - .16, v[0] + .16, v[2] + .16, 3); } }
    for (const s of [0, c - 1.5, c + 1.5, S.w]) P(s - .06, s + .06, 0, S.H, -.1, .06, '#2c333e'); P(0, S.w, S.H - .1, S.H + .14, -.1, .06, '#2c333e'); P(c - 1.5, c + 1.5, 2.6, 2.7, -.1, .08, '#35d8ff', 2.6); sign(f, 4, c - 3.6, c + 3.6, Y + S.H + .5, Y + S.H + 1.4, .95); P(c - 3.7, c + 3.7, S.H + .44, S.H + 1.46, .86, .93, '#10151c'); for (let i = 0; i < 6; i++) P(.4, S.w - .4, .5 + i * .52, .56 + i * .52, -S.D - W - .03, -S.D - W, HUE[i], 1.9, 'BTU'); const m = V(c, 0, 3); lm.spot(m[0], m[2], 10, '#ffa8dc', .8); const u = V(c, 0, -S.D - 2.4); lm.spot(u[0], u[2], 7, '#a8b8ff', .5);
  }
}

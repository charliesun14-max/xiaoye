// Yards by the river that belong to the wrong people (yardtext.js has where, and what's in them). Walls, containers, a few lamps, men with torches, and an office with a strongbox.
// Get to the box any way you like: past everybody, one man at a time from behind (sneak.js), or straight through the gate, and then it's a fight like any other (brawl.js).
import { THREE, GB, col, mul, rng, angDiff, clamp, damp, TAU } from './core.js';
import { CITY } from './where.js';
import { YARDS, SIZE, HUH, NAH, SEEN, BODY, CHAT, TELL, AGAIN, DONE, OURS } from './yardtext.js';
import { solid } from './plan.js';
import { lm } from './city.js';
import { Actor, ground } from './actors.js';
import { act, base, idle, TENSE } from './acts.js';
import { open, blocked } from './guns.js';
import { THINGS } from './things.js';
import { load, store } from './keep.js';

const { sin, cos, PI, hypot: hyp, atan2, min, max, abs } = Math, pick = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a), Y0 = .14;
THINGS.torch ||= g => { const K = col('#1b1c20'), t = (z0, z1, r0, r1, c, e = 0) => g.tube(0, 0, z0, 0, 0, z1, r0, r1, 10, c, e, g.ax, 1); t(-.09, .1, .018, .018, K); t(.1, .15, .02, .032, K); t(.15, .155, .029, .029, col('#fff2d0'), 6); };
/** u goes across from the river side, v from the back towards the gate. box: containers [u, v, 'u' or 'v' (which way it lies), how many high]. low: things to hide behind when you're crouching. gap: ways in through the wall [side, from, to] (r: the river side, l: the land side, g: the gate). way: who walks where */
const PLAN = {
  big: { gap: [['g', 1.5, 7], ['r', 4.4, 7], ['l', -13.6, -11.4]],
    box: [[-9.2, 11, 'v', 1], [-5.6, 11, 'v', 2], [.6, 9.6, 'u', 1], [10.6, 11, 'v', 1], [-8.6, -.4, 'u', 1], [-.4, .4, 'v', 2], [6.2, 1.4, 'u', 1], [11.2, -4, 'v', 1], [-10.6, -9, 'v', 1], [-3, -8.4, 'u', 2], [4.6, -7.4, 'v', 1]],
    low: [[3.2, 13.8], [-1.6, 13], [-3.8, 4.6], [3.4, 5.4], [8.6, 5.2], [-11.2, 3.6], [-5.6, -5], [8.4, -7.6], [.8, -12.4], [-6.6, -13], [7.6, 13.9], [2.4, -3.6]], drum: [[-.9, 6.4], [-8, -5], [11.6, 6.6]], lamp: [[7.4, 15.6], [-3.2, 7.2], [8.6, -1.2], [-7, -11.6], [2.6, -14.4]], den: [8.2, -14.6],
    way: [[[4.2, 15.2], [-3, 15]], [[-2.6, 6], [2.8, 3.6], [9.4, 7.4]], [[-12, 13], [-12, -3], [-6, -4]], [[8.4, -4.6], [2, -4.8], [1.2, -11]], [[5.2, -11.8]], [[-7.4, -14.6], [-1, -14.8]]] },
  long: { gap: [['g', -1.5, 3.2], ['r', 1.4, 3.6]],
    box: [[-4.6, 9, 'v', 1], [4.8, 7.6, 'v', 2], [.8, .8, 'u', 1], [4.9, -4.4, 'v', 1], [-4.9, -6, 'v', 1]],
    low: [[-1.2, 9.8], [1.6, 5.6], [-4.8, 3.6], [1.8, -3.2], [-1.6, -7.6], [-1.4, -3.8]], drum: [[-.6, 3.6], [-5.4, -11.8]], lamp: [[2.2, 11.6], [-5.2, -1.2], [1.8, -7.6]], den: [3.2, -11],
    way: [[[1.6, 11.8], [-1.6, 6.6]], [[-3.4, 1.6], [-.4, -2.4], [2, -5.6]], [[-2, -10.8], [-1.8, -5.2]], [[.2, -9.4]]] },
  wide: { gap: [['g', -4.4, 1], ['r', -6, -3.6], ['l', 3.4, 5.6]],
    box: [[-10.6, 8.6, 'v', 2], [-7, 8.6, 'v', 1], [4.6, 9.2, 'u', 1], [11.6, 9.4, 'v', 1], [11.6, .2, 'v', 2], [-10.8, -.6, 'v', 1], [-3.6, -1, 'u', 1], [4.6, -1, 'u', 1], [-9, -10.6, 'u', 1], [.6, -9, 'v', 1]],
    low: [[-3, 9.6], [1.4, 6], [-3.6, 3.6], [7.4, 4.8], [-6.4, -4.6], [2.8, -4.4], [8, -4.2], [-3, -8.8], [-6.6, 3], [3.4, -12.2], [8.6, 12.2]], drum: [[-.6, 2.6], [-12.4, 13], [-3.4, -12.6]], lamp: [[2.4, 13], [-3.4, 6], [8.2, 1.6], [-7.6, -6.4], [4, -7.4]], den: [9.2, -11.4],
    way: [[[-1.6, 12.4], [3, 11.8]], [[-4.6, 1.6], [2, 2.6], [8.4, 7]], [[-12.4, 4], [-7.6, 1.8], [-8, -4.4]], [[4.6, -5.8], [-3, -5.6]], [[5.6, -9.6]], [[-4.4, -8], [-3, -13.4]]] },
};
const PAINT = ['#a8321f', '#1f5a8a', '#2f7a52', '#c8862a', '#5a5f6a', '#7a2f5a', '#d8d2c4'], LOOK = [{ hair: '#17141a', shirt: '#23262e', pants: '#1a1b20', wear: 'jacket', cap: '#22303c' }, { hair: '#2a1d18', shirt: '#4a4038', pants: '#23252c', wear: 'hoodie' }, { hair: '#17141a', shirt: '#2f3a4a', pants: '#17181d', wear: 'puffer', wide: 1.05 }, { hair: '#5a5450', shirt: '#3a3f38', pants: '#23252c', wear: 'jacket', h: .97, glasses: 1 }, { hair: '#17141a', shirt: '#17181d', pants: '#17181d', wear: 'jacket', wide: 1.12, h: 1.04 }, { hair: '#1f1a1c', shirt: '#5a2a2a', pants: '#1c222c', wear: 'hoodie', h: 1.02 }], MATE = [{ hair: '#17141a', shirt: '#b8452e', pants: '#1c1e26', wear: 'jacket', wide: 1.05 }, { hair: '#2a1d18', shirt: '#23303e', pants: '#1c1e26', wear: 'puffer', bun: 1 }];

/** where a yard's own measurements come out in the city */
const place = Y => { const P = PLAN[Y.plan], w = Y.w || SIZE[Y.plan][0], d = Y.d || SIZE[Y.plan][1], ku = w / P.w, kv = d / P.d, s = Y.flip ? -1 : 1; return { P, w, d, s, ku, kv, at: (u, v) => [Y.at[0] + u * ku * s, Y.at[1] + v * kv * Y.f] }; };

/** everything that doesn't move. Called while the city is being built, so that nobody else puts anything here */
export function buildYards(scene, mats) {
  for (const k in PLAN) [PLAN[k].w, PLAN[k].d] = SIZE[k];
  for (const [i, Y] of YARDS[CITY].entries()) {
    const L = Y.L = place(Y), r = rng(700 + i * 31 + CITY.length), g = new GB(), K = col('#1a1b20'), C = col(Y.c), W = col('#5b626b'), W2 = col('#454b54'), { w, d } = L, P = L.P, [cx, cz] = Y.at, box = (x, z, sx, sz, h) => { solid(x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2, h + Y0); };
    // the wall: sheets of corrugated iron, a rail along the top with a line of light in it
    const side = (k, a, b) => { // along the wall from a to b, in yard measures from its middle
      const H = 2.5, lr = k === 'r' || k === 'l', X = k === 'r' ? -w / 2 * L.s : w / 2 * L.s, Z = (k === 'g' ? d / 2 : -d / 2) * Y.f, A = lr ? a * L.kv * Y.f : a * L.ku * L.s, B = lr ? b * L.kv * Y.f : b * L.ku * L.s, lo = min(A, B), hi = max(A, B), n = max(1, Math.round((hi - lo) / .24)); if (hi - lo < .1) return; const at = (q, o) => lr ? [cx + X + o, cz + q] : [cx + q, cz + Z + o];
      for (let j = 0; j < n; j++) { const q0 = lo + (hi - lo) * j / n, q1 = lo + (hi - lo) * (j + 1) / n, o = j % 2 ? .035 : -.035, c = mul(j % 2 ? W : W2, .86 + r() * .2), [x0, z0] = at(q0, o), [x1, z1] = at(q1, o); g.cube((x0 + x1) / 2, Y0 + H / 2, (z0 + z1) / 2, lr ? .09 : q1 - q0, H, lr ? q1 - q0 : .09, c, .05); }
      const [mx, mz] = at((lo + hi) / 2, 0), l = hi - lo; g.cube(mx, Y0 + H + .03, mz, lr ? .16 : l, .08, lr ? l : .16, K); g.cube(mx, Y0 + H + .1, mz, lr ? .05 : l, .05, lr ? l : .05, C, 2.2); for (let q = lo; q < hi + .1; q += max(2.4, (hi - lo) / Math.round((hi - lo) / 3 || 1))) { const [x, z] = at(min(hi, q), 0); g.cube(x, Y0 + H / 2, z, .14, H + .1, .14, K); } box(mx, mz, lr ? .36 : l, lr ? l : .36, H);
    };
    for (const k of ['g', 'b', 'r', 'l']) { const lr = k === 'r' || k === 'l', e = lr ? P.d / 2 : P.w / 2, c = P.gap.filter(q => q[0] === k).sort((a, b) => a[1] - b[1]); let a = -e; for (const [, p, q] of c) { side(k, a, p); a = q; } side(k, a, e); }
    // the gate: two posts, a beam, and a sign
    { const [, a, b] = P.gap[0], [x0, z0] = L.at(a, P.d / 2), [x1] = L.at(b, P.d / 2), m = (x0 + x1) / 2, l = abs(x1 - x0); for (const x of [x0, x1]) { g.cube(x, Y0 + 2.05, z0, .3, 4.1, .3, K); g.cube(x, Y0 + 2.05, z0 + .17 * Y.f, .06, 3.7, .04, C, 2.4); box(x, z0, .3, .3, 4); } g.cube(m, Y0 + 4.0, z0, l + .3, .22, .3, K); Y.sign = { x: m, z: z0, l }; Y.gate = [m, z0 + 2.4 * Y.f]; lm.spot(m, z0 + 2 * Y.f, 8, Y.c, .55); }
    // containers
    const can = (x, z, ax, y, c, n) => { const l = 6.06, b = 2.44, h = 2.59, u = ax === 'x', c1 = col(c), c2 = mul(c1, .8), q = (a, yy, o, sa, sy, so, co, em = 0) => u ? g.cube(x + a, y + yy, z + o, sa, sy, so, co, em) : g.cube(x + o, y + yy, z + a, so, sy, sa, co, em); q(0, h / 2, 0, l - .12, h - .1, b - .14, c2, .07); for (const s of [-1, 1]) { for (let j = 0; j < 19; j++) q(-l / 2 + .3 + j * (l - .6) / 18, h / 2, s * (b / 2 - .05), .16, h - .34, .06, c1, .07); q(0, .08, s * (b / 2 - .04), l, .16, .1, c2); q(0, h - .08, s * (b / 2 - .04), l, .16, .1, c2); for (const e of [-1, 1]) q(e * (l / 2 - .06), h / 2, s * (b / 2 - .06), .14, h, .14, c2); q(l * .28, h * .66, s * (b / 2 - .012), 1.3, .5, .012, col('#e8e4da'), .06); q(l * .28, h * .66, s * (b / 2 - .004), 1.1, .09, .012, col(n % 2 ? '#23262e' : Y.c), .1); }
      for (const o of [-.6, .6]) { q(l / 2 - .02, h / 2, o, .05, h - .3, 1.08, c1, .07); for (const e of [-.3, .3]) { q(l / 2 + .03, h / 2, o + e, .035, h - .26, .035, col('#b9c2c6')); q(l / 2 + .05, 1.1, o + e * .7, .03, .04, .26, col('#b9c2c6')); } } q(0, h + .012, b / 2 - .02, l - .3, .035, .05, C, 1.7); };
    P.box.forEach(([u, v, ax, n], j) => { const [x, z] = L.at(u, v), along = ax === 'u' ? 'x' : 'z'; for (let k = 0; k < n; k++) can(x, z, along, Y0 + k * 2.62, PAINT[(j * 3 + k * 2 + i) % PAINT.length], j + k); ax === 'u' ? box(x, z, 6.1, 2.5, 2.62 * n) : box(x, z, 2.5, 6.1, 2.62 * n); });
    // crates, and drums
    for (const [j, [u, v]] of P.low.entries()) { const [x, z] = L.at(u, v), s = 1.16 + r() * .16, h = 1.22, wood = mul(col(['#8a6a44', '#7a5a3a', '#9a7a50'][j % 3]), .85 + r() * .25), dk = mul(wood, .62), n = j % 3 === 1 ? 2 : 1; for (let k = 0; k < n; k++) { const X = x + (n > 1 ? (k - .5) * (s + .04) : 0); g.cube(X, Y0 + h / 2, z, s - .06, h - .04, s - .06, wood); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.cube(X + a * (s / 2 - .05), Y0 + h / 2, z + b * (s / 2 - .05), .12, h, .12, dk); g.cube(X, Y0 + (a > 0 ? h - .06 : .06), z + b * (s / 2 - .03), s, .12, .07, dk); g.cube(X + b * (s / 2 - .03), Y0 + (a > 0 ? h - .06 : .06), z, .07, .12, s, dk); } } box(x, z, n > 1 ? s * 2 + .04 : s, s, h); }
    for (const [j, [u, v]] of P.drum.entries()) { const [x, z] = L.at(u, v), c = col(['#2f5a8a', '#8a3a24', '#3a5a44'][j % 3]); g.cyl(x, Y0, Y0 + .9, z, .3, .3, 16, c); for (const y of [.02, .3, .6, .87]) g.cyl(x, Y0 + y, Y0 + y + .03, z, .315, .315, 16, mul(c, .7)); if (!j) { g.cyl(x, Y0 + .9, Y0 + .905, z, .26, .26, 14, col('#ff7a1a'), 3.4); lm.spot(x, z, 5, '#ff7a2a', .8); } box(x, z, .62, .62, .95); }
    // lamps on poles: you're easy to see under one
    Y.lamps = P.lamp.map(([u, v]) => { const [x, z] = L.at(u, v); g.cyl(x, Y0, Y0 + .3, z, .2, .16, 10, K); g.cyl(x, Y0 + .3, Y0 + 5, z, .06, .05, 8, col('#6a7078')); g.cube(x, Y0 + 5, z, 1.3, .07, .07, K); for (const s of [-1, 1]) { g.cube(x + s * .52, Y0 + 4.98, z, .42, .16, .3, K); g.cube(x + s * .52, Y0 + 4.885, z, .36, .03, .24, col('#ffe6b8'), 6); } box(x, z, .32, .32, 5); lm.spot(x, z, 7.5, '#ffdca0', .95); return [x, z, 5]; });
    // the office: three walls and a roof, a desk, a shelf, and the box against the back wall
    { const [x, z] = L.at(...P.den), q = Y.f, T = col('#8a8478'), D = col('#4a4640'), IN = .3, X = 4.2, Z = 3.4; Y.den = [x, z]; g.cube(x, Y0 + .05, z, X, .1, Z, D, IN); g.cube(x, Y0 + 1.35, z - q * Z / 2, X, 2.5, .12, T, IN); for (const s of [-1, 1]) { g.cube(x + s * X / 2, Y0 + 1.35, z, .12, 2.5, Z, T, IN); g.cube(x + s * (X / 2 - .1), Y0 + 1.4, z + q * (Z / 2 - .02), .05, 2.3, .05, C, 2.2); box(x + s * X / 2, z, .32, Z, 2.7); } g.cube(x, Y0 + 2.66, z, X + .5, .12, Z + .5, K); g.cube(x, Y0 + 2.66, z + q * (Z / 2 + .27), X + .5, .06, .04, C, 2.4); box(x, z - q * Z / 2, X, .32, 2.7);
      g.cube(x - 1.25, Y0 + .84, z - q * .2, 1.0, .06, 1.7, col('#8a6440'), .25); for (const a of [-1, 1]) for (const b of [-1, 1]) g.cube(x - 1.25 + a * .42, Y0 + .46, z - q * .2 + b * .75, .06, .74, .06, K); box(x - 1.25, z - q * .2, 1.0, 1.7, .9); g.cube(x - 1.35, Y0 + 1.06, z - q * .5, .06, .34, .5, K); g.cube(x - 1.315, Y0 + 1.07, z - q * .5, .012, .28, .44, col('#3fd0ff'), 1.7); g.cyl(x - 1.05, Y0 + .87, Y0 + .97, z + q * .35, .04, .045, 10, col('#e8e4da')); for (let k = 0; k < 3; k++) g.cube(x - 1.2 + k * .02, Y0 + .885 + k * .022, z + q * .12, .3, .02, .22, col(['#e8dcc0', '#c8d4e0', '#e8dcc0'][k])); g.cube(x + .1, Y0 + 2.56, z, .9, .05, .16, col('#fff0d0'), 5); for (const y of [1.5, 1.95]) { g.cube(x - .7, Y0 + y, z - q * (Z / 2 - .2), 2.2, .04, .3, K); for (let k = 0; k < 5; k++) g.cube(x - 1.55 + k * .4, Y0 + y + .15, z - q * (Z / 2 - .2), .24 + r() * .1, .26, .22, mul(col(PAINT[k]), .8), .2); } lm.spot(x, z, 5, '#ffe6b8', .9);
      const SF = col('#56626e'); Y.safe = [x + 1.15, z - q * (Z / 2 - .46)]; const [a, b] = Y.safe; g.cube(a, Y0 + .1 + .02, b, .86, .04, .72, K); g.cube(a, Y0 + .62, b - q * .33, .8, .96, .05, SF, .2); for (const s of [-1, 1]) g.cube(a + s * .375, Y0 + .62, b, .05, .96, .68, SF, .2); g.cube(a, Y0 + 1.1, b, .82, .05, .7, SF, .2); g.cube(a, Y0 + .6, b - q * .02, .7, .03, .56, mul(SF, .7), .2); for (let k = 0; k < 7; k++) g.cube(a - .2 + (k % 3) * .2, Y0 + .16 + (k / 3 | 0) * .055, b - q * .05 + r() * .05, .17, .05, .3, col(['#e8dcc0', '#c8b48a', '#d8d2c4'][k % 3]), .25); for (let k = 0; k < 4; k++) g.cube(a - .2 + k * .13, Y0 + .73, b - q * .08, .1, .22 - (k % 2) * .04, .3, mul(col(PAINT[k + 1]), .8), .25); box(a, b, .9, .76, 1.12); }
    const m = new THREE.Mesh(g.build(), mats.c); m.name = 'yard'; scene.add(m); Y.m = m; m.geometry.computeBoundingSphere();
    // the door of the box, on its hinge
    { const [a, b] = Y.safe, q = Y.f, h = new GB(), S = col('#66727e'); h.cube(.39, 0, 0, .74, .92, .07, S, .2); h.cube(.39, 0, q * .04, .6, .78, .02, mul(S, 1.2), .2); h.cyl(.52, -.02, .02, 0, .001, .001, 3, S); for (let k = 0; k < 10; k++) { const t = k / 10 * TAU; h.cube(.5 + cos(t) * .09, sin(t) * .09, q * .065, .05, .05, .04, col('#c8ccd0'), .2); } h.cube(.5, 0, q * .06, .1, .1, .05, col('#c8ccd0'), .2); h.cube(.18, .2, q * .055, .16, .1, .012, C, 1.8); const D = Y.door = new THREE.Mesh(h.build(), mats.c); D.position.set(a - .39, Y0 + .62, b + q * .33); scene.add(D); }
    // its name, over the gate
    { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 180; Y.cv = cv; Y.tx = new THREE.CanvasTexture(cv); Y.tx.colorSpace = THREE.SRGBColorSpace; Y.tx.anisotropy = 8; const l = min(5, Y.sign.l + .2), M = Y.face = new THREE.MeshBasicMaterial({ map: Y.tx, color: new THREE.Color(1.35, 1.35, 1.35), toneMapped: false }), B = new THREE.Mesh(new THREE.BoxGeometry(l + .12, l * 180 / 640 + .12, .12), new THREE.MeshBasicMaterial({ color: '#0c0b10' })); Y.top = new THREE.Group(); Y.top.position.set(Y.sign.x, Y0 + 4.12 + l * 90 / 640 + .06, Y.sign.z); Y.top.add(B); for (const s of [0, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(l, l * 180 / 640), M); p.position.z = s ? -.066 : .066; p.rotation.y = s * PI; Y.top.add(p); } scene.add(Y.top); }
  }
}
function paint(Y, c) { if (Y.pc === c) return; Y.pc = c; const g = Y.cv.getContext('2d'); g.fillStyle = '#0d0b12'; g.fillRect(0, 0, 640, 180); g.strokeStyle = c; g.lineWidth = 7; g.strokeRect(9, 9, 622, 162); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.shadowColor = c; g.shadowBlur = 20; let s = 92; do { g.font = `900 ${s}px NS, sans-serif`; s -= 4; } while (g.measureText(Y.zh).width > 580 && s > 30); g.fillText(Y.zh, 320, 72); g.shadowBlur = 0; g.fillStyle = c; g.font = '800 32px GR, sans-serif'; g.fillText(Y.n, 320, 142); Y.tx.needsUpdate = true; }

// ================= the light of a torch on the ground =================
const NR = 18, FAR = 8.6, HALF = .9, beam = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color('#ffe2a8') }, k: { value: 0 } }, vertexShader: 'attribute vec2 e;varying vec2 v;void main(){v=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float k;varying vec2 v;void main(){float s=1.-smoothstep(.3,1.,abs(v.x));float r=smoothstep(0.,.07,v.y)*(1.-smoothstep(.35,1.,v.y)*.86);gl_FragColor=vec4(c*k*s*r,1.);}' });
class Beam {
  constructor(scene) { this.scene = scene; const g = new THREE.BufferGeometry(), n = NR + 1; this.p = new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3); this.e = new THREE.BufferAttribute(new Float32Array(n * 2 * 2), 2); this.p.setUsage(THREE.DynamicDrawUsage); this.e.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.p); g.setAttribute('e', this.e); const I = []; for (let i = 0; i < NR; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); g.setIndex(I); this.m = new THREE.Mesh(g, beam()); this.m.frustumCulled = false; this.m.layers.set(1); this.m.renderOrder = 5; scene.add(this.m); this.l = new Float32Array(n).fill(1); this.w = new Float32Array(n).fill(FAR); this.i = 0; this.a = 0; }
  step(q, dt, on) {
    this.a = damp(this.a, on ? 1 : 0, 7, dt); this.m.visible = this.a > .02; if (!this.m.visible) return; const n = NR + 1; for (let c = 0; c < 5; c++) { const i = this.i = (this.i + 7) % n, a = q.yaw + (i / NR * 2 - 1) * HALF, sx = sin(a), sz = cos(a); let d = .5; while (d < FAR && !blocked(q.x + sx * d, q.z + sz * d, .5, q.x + sx * (d + .5), q.z + sz * (d + .5), .5)) d += .5; if (d < FAR) { d -= .5; while (d < FAR && !blocked(q.x + sx * d, q.z + sz * d, .5, q.x + sx * (d + .26), q.z + sz * (d + .26), .5)) d += .13; } this.w[i] = d; }
    const P = this.p.array, E = this.e.array, y = q.y + .028; for (let i = 0; i < n; i++) { this.l[i] = damp(this.l[i], this.w[i], 16, dt); const t = i / NR * 2 - 1, a = q.yaw + t * HALF, sx = sin(a), sz = cos(a), r = this.l[i], j = i * 6, k = i * 4; P[j] = q.x + sx * .45; P[j + 1] = y; P[j + 2] = q.z + sz * .45; P[j + 3] = q.x + sx * max(.46, r); P[j + 4] = y; P[j + 5] = q.z + sz * max(.46, r); E[k] = t; E[k + 1] = .05; E[k + 2] = t; E[k + 3] = r / FAR; } this.p.needsUpdate = this.e.needsUpdate = true;
    const e = q.eye || 0, c = this.m.material.uniforms; c.k.value = this.a * (.17 + e * .16); c.c.value.setRGB(1, damp(c.c.value.g, e > .8 ? .15 : e > .4 ? .6 : .82, 6, dt), damp(c.c.value.b, e > .4 ? .12 : .55, 6, dt));
  }
  off() { this.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}

// ================= somebody who's paid to stand there =================
class Guard extends Actor {
  constructor(Y, i, look, way, T) { super(T.scene, { ...look, grim: 1, detail: 1 }, ...way[0], Y.f > 0 ? 0 : PI); this.Y = Y; this.T = T; this.i = i; this.look0 = look; this.way = way; this.k = 0; this.wait = rnd(1, 4); this.eye = 0; this.tilt = 0; this.fd = 1; this.st = 'post'; this.f0 = this.yaw; this.sw = rnd(0, 9); this.ph = 0; this.found = new Set(); base(this.m, 'torch'); idle(this.m, null); this.lamp = new Beam(T.scene); }
  bark(l, ms = 1900) { this.T.bark(this, pick(l), ms); }
  to(x, z, sp) { const p = this.T.nav.path(this.x, this.z, x, z); if (p.length < 2) { this.path = null; return false; } this.go(p, sp); return true; }
  hear(x, z) { if (this.out || this.held) return; this.eye = max(this.eye, .46); this.look(x, z); }
  look(x, z) { if (this.st !== 'look') this.bark(HUH); this.st = 'look'; this.lx = x; this.lz = z; this.lt = 0; this.path = null; this.face = atan2(x - this.x, z - this.z); this.hes = .7; }
  think(dt) {
    const f = this.T.walk.foot, own = this.T.inside(this.Y, .6) || this.T.got, r = this.T.live && (own || this.eye < .4) ? this.T.sneak.rate(this) * (own ? 1 : .4) : 0; /* anybody can walk past outside. He'll only look */ this.eye = clamp(this.eye + dt * (r ? r : this.st === 'look' ? -.07 : -.2), 0, 1); if (this.eye >= 1) return this.T.alarm(this, SEEN); if (r && this.eye > .45) { if (this.st !== 'look') this.look(f.x, f.z); else { this.lx = f.x; this.lz = f.z; if (!this.path) this.face = atan2(f.x - this.x, f.z - this.z); } }
    // one of his own, lying there
    if ((this.bt = (this.bt || 0) - dt) < 0) { this.bt = .35; for (const q of this.T.men) if (q !== this && q.out && !this.found.has(q)) { const dx = q.x - this.x, dz = q.z - this.z, d = hyp(dx, dz); if (d < 8 && abs(angDiff(this.yaw, atan2(dx, dz))) < 1 && !blocked(this.x, this.z, 1.62, q.x, q.z, .3)) { this.found.add(q); this.st = 'body'; this.bd = q; this.bark(['Hey. Hey! What are you doing down there?', 'Is he asleep?']); this.eye = max(this.eye, .5); this.to(q.x - dx / (d || 1) * .9, q.z - dz / (d || 1) * .9, 2.2); this.lt = 0; } } }
    if (this.st === 'body') { if (!this.path) { this.lt += dt; this.face = atan2(this.bd.x - this.x, this.bd.z - this.z); if (this.lt < dt * 1.5) act(this.m, 'aid', { T: 1.8 }); if (this.lt > 1.7) this.T.alarm(this, BODY); } return; }
    if (this.st === 'look') { if (this.hes > 0) { if ((this.hes -= dt) <= 0) { const d = hyp(this.lx - this.x, this.lz - this.z); if (d > 1.6) this.to(this.lx, this.lz, 1.7); } return; } if (!this.path) { this.lt += dt; this.face = this.f1 = this.f1 ?? this.yaw; this.face = this.f1 + sin(this.lt * 1.7) * 1.25; if (this.lt > 4.2) { this.f1 = undefined; this.st = 'post'; this.bark(NAH); this.wait = .1; } } else this.f1 = undefined; return; }
    // his round
    if (this.path) return; this.wait -= dt; this.sw += dt; if (this.way.length < 2 && hyp(this.way[0][0] - this.x, this.way[0][1] - this.z) < .5) { this.face = this.f0 + sin(this.sw * .42) * 1.5; if (this.wait < 0) this.wait = 5; return; } this.face = (this.f2 ??= this.yaw) + sin(this.sw * .9) * .75; if (this.wait < 0) { this.f2 = undefined; this.k = (this.k + 1) % this.way.length; this.wait = rnd(2.2, 5); this.to(...this.way[this.k], 1.12); }
  }
  tick(dt) {
    if (!this.out && !this.held) this.think(dt); if (this.out || this.held) { this.path = null; this.face = null; this.v = 0; this.m.walk(.05); this.put(); this.m.rotation.set(-this.tilt * this.fd, this.yaw, 0, 'YXZ'); this.m.position.y += sin(this.tilt) * .14; } else this.step(dt); this.lamp.step(this, dt, !this.out && !this.held);
  }
  off() { super.off(); this.lamp.off(); }
}

/** the way round things: squares half a metre across, open or not */
class Nav {
  constructor(Y) { const { w, d } = Y.L, s = this.s = .5; this.x0 = Y.at[0] - w / 2 - 3; this.z0 = Y.at[1] - d / 2 - 3; this.nx = Math.ceil((w + 6) / s); this.nz = Math.ceil((d + 6) / s); this.g = new Uint8Array(this.nx * this.nz); for (let i = 0; i < this.nx; i++) for (let j = 0; j < this.nz; j++) this.g[i * this.nz + j] = open(...this.xz(i, j), .36) ? 1 : 0; this.p = new Int32Array(this.nx * this.nz); this.q = new Int32Array(this.nx * this.nz); }
  xz(i, j) { return [this.x0 + (i + .5) * this.s, this.z0 + (j + .5) * this.s]; }
  near(x, z) { const I = Math.floor((x - this.x0) / this.s), J = Math.floor((z - this.z0) / this.s); for (let r = 0; r < 7; r++) { let b = -1, bd = 1e9; for (let i = I - r; i <= I + r; i++) for (let j = J - r; j <= J + r; j++) { if (i < 0 || j < 0 || i >= this.nx || j >= this.nz || !this.g[i * this.nz + j]) continue; const [a, c] = this.xz(i, j), d = hyp(a - x, c - z); if (d < bd) { bd = d; b = i * this.nz + j; } } if (b >= 0) return b; } return -1; }
  clear(a, b) { const L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .25); for (let i = 1; i < n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (!this.g[Math.floor((x - this.x0) / this.s) * this.nz + Math.floor((z - this.z0) / this.s)]) return false; } return true; }
  path(x0, z0, x1, z1) {
    const A = this.near(x0, z0), B = this.near(x1, z1), { nz, nx, g, p, q } = this; if (A < 0 || B < 0) return []; p.fill(-1); let h = 0, t = 0; q[t++] = B; p[B] = B; while (h < t && p[A] < 0) { const c = q[h++], i = c / nz | 0, j = c % nz; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= nx || J >= nz) continue; const n = I * nz + J; if (!g[n] || p[n] >= 0 || a && b && !(g[i * nz + J] && g[I * nz + j])) continue; p[n] = c; q[t++] = n; } } if (p[A] < 0) return [];
    const l = [[x0, z0]]; for (let c = A; ; c = p[c]) { l.push(this.xz(c / nz | 0, c % nz)); if (c === B) break; } const o = [l[0]]; for (let i = 0; i < l.length - 1;) { let k = l.length - 1; while (k > i + 1 && !this.clear(l[i], l[k])) k--; o.push(l[k]); i = k; } return o;
  }
}

export class Yards {
  /** c: S ui snd scene mats walk rider jobs brawl law sneak money save help record() */
  constructor(c) { Object.assign(this, c); this.list = YARDS[CITY]; this.men = []; this.ours = []; this.Y = null; this.S.yards = load().yards || {}; this.t = 0; this.say0 = 0; this.fight = null; this.tell = 60; this.cool = 0; for (const Y of this.list) paint(Y, this.of(Y) ? '#3affa0' : Y.c); this.sneak.men = () => this.fight ? [] : this.men; }
  of(Y) { const y = this.S.yards[Y.id]; return y && !y.back ? y : null; }
  get mine() { return this.list.filter(Y => this.of(Y)).length; }
  get count() { return Object.values(this.S.yards).filter(y => y.n).length; }
  /** may something start here? not in the middle of somebody else's trouble */
  get live() { const J = this.jobs, B = this.brawl; return this.S.foot && this.S.mode === 'ride' && !(this.S.film > 0) && !this.law.heat && !(B.o && B.src !== this.fight?.o) && !J.riot && !this.fight; }
  bark(q, s, ms) { const f = this.walk.foot; if (this.t < this.say0 || hyp(q.x - f.x, q.z - f.z) > 22) return; this.say0 = this.t + 2.4; this.ui.toast('A guard', s, ms); }
  inside(Y, m = 0) { const f = this.walk.foot, { w, d } = Y.L; return abs(f.x - Y.at[0]) < w / 2 + m && abs(f.z - Y.at[1]) < d / 2 + m; }
  // ================= who's there =================
  fill(Y) { const { P, at } = Y.L, y = this.S.yards[Y.id], n = min(P.way.length, Y.men + (y?.n ? 1 : 0)); this.nav = new Nav(Y); this.men = Array.from({ length: n }, (_, i) => new Guard(Y, i, LOOK[(i + this.list.indexOf(Y) * 2) % LOOK.length], P.way[i].map(p => at(...p)), this)); this.sneak.lamps = Y.lamps; this.sneak.n = 5; this.seen = 0; this.got = 0; this.open = 0; Y.door.rotation.y = 0; }
  mates(Y) { const { P, at } = Y.L; this.ours = [0, 1].map(i => { const [x, z] = at(...(i ? [P.den[0] - 2.6, P.den[1] + 3.2] : [P.gap[0][2] - .9, P.d / 2 - 1.2])), a = new Actor(this.scene, MATE[i], x, z, Y.f > 0 ? 0 : PI); idle(a.m, TENSE, 6); return a; }); }
  empty() { for (const q of this.men) q.off(); this.men = []; for (const q of this.ours) q.off(); this.ours = []; if (this.Y) this.sneak.lamps = []; this.Y = null; this.fight = null; }
  // ================= it goes wrong =================
  alarm(g, l) {
    const B = this.brawl, Y = this.Y; if (this.fight || B.o) { g.eye = .9; return; } const up = this.men.filter(q => !q.out && !q.held); if (!up.length) return; const G = min(up.length, Y.guns), o = { x: g.x, z: g.z, n: up.length, guns: G, knives: Y.knives, now: 1, spots: up.map(q => ({ x: q.x, z: q.z })), kit: up.map(q => ({ ...q.look0, grim: 1 })), who: 'A guard', say: pick(l), waves: Y.guns > 1 ? [2] : [], done: () => this.won() }; this.sneak.stand(); this.snd.drum?.(.9); this.snd.whistle?.(); for (const q of up) { q.m.visible = false; q.gone = 1; q.lamp.step(q, 9, false); } this.seen = 1; this.fight = { o, t: 0 }; B.set(o); for (const [i, q] of B.e.entries()) if (up[i]) q.yaw = up[i].yaw;
  }
  won() { this.fight = null; for (const q of this.men) q.out = 1; if (this.got) return this.done('loud'); this.ui.pop('That\'s everybody. The strongbox is in the office'); }
  /** they beat you, or you left */
  lost() { const B = this.brawl; if (B.src === this.fight?.o) { B.on = false; B.rest(); B.end(); } this.fight = null; this.cool = 14; this.gone = 1; }
  // ================= what E does =================
  action() {
    const f = this.walk.foot, Y = this.Y; if (!Y || !this.S.foot || this.S.mode !== 'ride' || f.room || this.work || this.fight || this.brawl.on) return null; if (this.ours.length) { for (const a of this.ours) { const d = hyp(a.x - f.x, a.z - f.z); if (d < 1.8) return { id: 'yard', a, x: a.x, z: a.z, d }; } return null; }
    if (this.got) return null; const [x, z] = Y.safe, d = hyp(x - f.x, z - f.z); return d < 1.7 ? { id: 'yard', x, z, d, hot: 1 } : null;
  }
  text(a) { return a.a ? 'Talk to him' : 'Open the strongbox'; }
  do(a) { const f = this.walk.foot; if (a.a) { a.a.face = atan2(f.x - a.a.x, f.z - a.a.z); act(a.a.m, 'yes'); this.ui.toast('One of ours', pick(OURS), 4200); return; } this.work = { t: 0 }; act(f.m, 'fix', { T: 2.8 }); f.auto = null; this.snd.tick?.(); }
  working(dt) {
    const W = this.work, f = this.walk.foot, Y = this.Y; if (!Y || this.fight || f.v > .6 || this.S.mode !== 'ride') { this.work = null; return; } const o = W.t; W.t += dt; if (Math.floor(o / .32) !== Math.floor(W.t / .32) && W.t < 2.5) this.snd.tick?.(); f.h += angDiff(f.h, atan2(Y.safe[0] - f.x, Y.safe[1] - f.z)) * min(1, dt * 8); if (W.t < 2.8) return;
    this.work = null; this.got = 1; this.open = .001; this.snd.clack?.(); this.snd.cash?.(); act(f.m, 'take', { prop: 'letter' }); this.ui.toast('In the strongbox', Y.box, 9000); this.snd.stamp?.(); if (!this.men.some(q => !q.out)) this.walk.wait(() => this.Y === Y && this.got && this.done(this.seen ? 'loud' : 'quiet'), 2600); else this.walk.wait(() => this.got === 1 && this.help('That\'s what you came for. Now get out without being seen.', 'That\'s what you came for. Now get out without being seen.'), 1200);
  }
  done(how) {
    const Y = this.Y, S = this.S; if (!Y || this.got === 2) return; this.got = 2; const y = S.yards[Y.id] || {}, again = y.n ? .5 : 1, pay = Math.round(Y.pay * again * { ghost: 1.5, quiet: 1.2, loud: .8 }[how] / 50) * 50; S.yards[Y.id] = { n: (y.n || 0) + 1, t: 0, how: y.how === 'ghost' ? 'ghost' : how }; store({ yards: S.yards }); S.money += pay; this.snd.cheer?.(); this.ui.card?.(Y.zh, Y.n, DONE[how]); this.ui.pop(`+${this.money(pay)}`); paint(Y, '#3affa0'); const R = this.record?.(); R?.add('yard'); if (how === 'ghost') R?.add('ghost'); this.tell = max(this.tell, 200);
    const all = this.mine === this.list.length && !S.yards['all_' + CITY]; if (all) { S.yards['all_' + CITY] = { }; store({ yards: S.yards }); } if (again === 1) this.walk.wait(() => this.ui.toast('Swallow', Y.after, 9500), 9000); if (all) this.walk.wait(() => { this.ui.toast('Swallow', 'That\'s all three. The river\'s ours now, and everybody\'s heard. Your businesses are going to feel it.', 8000); }, 21000); this.save(); this.gone = 1;
  }
  // ================= every frame =================
  step(dt) {
    const S = this.S, f = this.walk.foot, w = S.foot ? f : this.rider; this.t += dt; this.cool = max(0, this.cool - dt); if ((this.vt = (this.vt || 0) - dt) < 0) { this.vt = .5; for (const Y of this.list) { const d = hyp(w.x - Y.at[0], w.z - Y.at[1]); Y.m.visible = Y.top.visible = d < 260; Y.door.visible = d < 60; } this.clock(.5); }
    if (S.mode === 'title') { if (this.Y) this.empty(); return; } let N = null, nd = 1e9; for (const Y of this.list) { const d = hyp(w.x - Y.at[0], w.z - Y.at[1]); if (d < nd) { nd = d; N = Y; } }
    if (this.Y && (this.Y !== N || nd > 78 || this.gone && nd > 34 && !this.inside(this.Y, 9) || !!this.of(this.Y) !== !!this.ours.length && !this.got && nd > 34)) { if (this.fight) this.lost(); this.empty(); this.gone = 0; }
    if (!this.Y && nd < 70 && !this.cool && !(this.brawl.o && this.brawl.src?.spar)) { this.Y = N; this.gone = 0; if (this.of(N)) this.mates(N); else { this.fill(N); this.sneak.men = () => this.fight ? [] : this.men; } }
    const Y = this.Y; if (!Y) return; if (this.open > 0) { this.open = min(1, this.open + dt * 1.6); const k = this.open; Y.door.rotation.y = -Y.f * 1.9 * k * k * (3 - 2 * k); } if (this.work) this.working(dt);
    for (const q of this.ours) q.step(dt); const F = this.fight; if (F) { F.t += dt; const B = this.brawl; if (B.src !== F.o) { this.fight = null; this.gone = 1; } else if (F.t > 1.5 && !B.on && !B.won && !B.wt) { if (!(B.lost > 0)) this.lost(); } }
    for (const q of this.men) if (!q.gone) q.tick(dt); if (F || !this.men.length) return;
    if (this.live && !this.men.some(q => q.eye > .3) && (this.ch = (this.ch ?? 6) - dt) < 0) { this.ch = rnd(9, 18); const q = this.men.filter(q => !q.out && !q.held && hyp(q.x - f.x, q.z - f.z) < 15).sort(() => Math.random() - .5)[0]; if (q) this.bark(q, pick(CHAT), 1950); }
    if (this.live && !S.tipYard && S.foot && this.inside(Y, 3)) { S.tipYard = 1; this.help('C to crouch. They only see what\'s in front of them, and not far when you\'re low. The strongbox is in the office at the back.', 'Tap Sneak to crouch. They only see what\'s in front of them. The strongbox is in the office at the back.'); }
    if (this.got === 1 && !this.inside(Y, 3.5) && !this.men.some(q => q.eye > .45)) this.done(this.men.some(q => q.out) ? 'quiet' : 'ghost');
  }
  /** as time goes by: Swallow tells you about them, and one you've cleared doesn't stay empty for ever */
  clock(dt) {
    const S = this.S; if (S.mode !== 'ride' || S.film > 0 || this.jobs.fighting || this.walk.foot.room?.b?.ship) return; const met = S.free || S.fam?.met?.swallow; if (met && !S.yards.told && (this.tell -= dt) < 0) { S.yards.told = { }; store({ yards: S.yards }); this.ui.toast('Swallow', TELL[0], 9500); this.snd.msg?.(); this.walk.wait(() => this.ui.toast('Swallow', TELL[1], 9000), 10500); }
    if (S.free || met) for (const Y of this.list) { const y = this.of(Y); if (!y || Y === this.Y) continue; if ((y.t += dt) > 2400) { y.back = 1; y.t = 0; paint(Y, Y.c); store({ yards: S.yards }); this.ui.toast('Swallow', `${AGAIN} ${Y.n}. They don't learn, do they?`, 6500); } }
  }
  marks() { const w = this.S.foot ? this.walk.foot : this.rider, l = []; for (const Y of this.list) if (hyp(w.x - Y.at[0], w.z - Y.at[1]) < 240 && Y !== this.Y) l.push([...Y.at, this.of(Y) ? '#3affa0' : Y.c, '箱']); if (this.Y && !this.of(this.Y)) { if (!this.got) l.push([...this.Y.safe, '#ffd97a', '箱']); if (!this.fight) for (const q of this.men) if (!q.out) l.push([q.x, q.z, q.eye > .45 ? '#ff4a3a' : '#e8e4da', '•']); } return l; }
  shade(sh, near) { for (const q of [...this.men, ...this.ours]) if (!q.gone && near(q.x, q.z)) sh.add(q.x, q.y, q.z, 0, .75, q.out ? 1.4 : .75); }
  reset() { this.empty(); this.gone = 0; this.cool = 0; this.work = null; this.sneak.off(); this.S.yards = load().yards || {}; for (const Y of this.list) paint(Y, this.of(Y) ? '#3affa0' : Y.c); }
}
void ground;

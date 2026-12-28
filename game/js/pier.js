// Where the cruise ship ties up, north of the river walk: the quay, the terminal, the gangway, the ropes, and the sea beyond.
import { THREE, GB, col, lerp, UVW, TAU } from './core.js';
import { LAMPS } from './city.js';
import { solid, PROM } from './plan.js';
import { K, TXT } from './hull.js';
import { SX, SZ, DOOR, deckY } from './shipplan.js';
import { strings, lightQuay } from './quay.js';
import { PORT, layPort, buildPort } from './port.js';

const PI = Math.PI, Z0 = -300;
/** how far north you can go on the quay, and the opening you come through */
export const PIER = { z0: -604, x0: PROM.x0, x1: PROM.x1 - .6, gap: [-346.4, -337.4] };
/** before the ground is made: paving, the land behind it, and water all the way to the horizon */
export function layPier(city) {
  const g = city.ground, A = (x0, z0, x1, z1, y, c, k) => g.flat(x0, z0, x1, z1, y, UVW, col(c), 0, [k, 0]), W = '#0d1a22', X0 = PROM.x0, X1 = PROM.x1, N = PIER.z0;
  A(X0, N, X1, Z0, .14, '#9a958c', 5); A(X1, N, 620, Z0, 0, '#34363b', 0); layPort(A, (a, b, c, d) => g.quad(a, b, c, d, UVW, col('#8a877f'), 0, [1, 0])); g.quad([X1, 0, Z0], [X1, 0, N], [X1, .14, N], [X1, .14, Z0], UVW, col('#a8a59c'), 0, [1, 0]); g.quad([X0, -.5, N], [X0, -.5, Z0], [X0, .14, Z0], [X0, .14, N], UVW, col('#8a877f'), 0, [1, 0]);
  A(-3200, -9600, 3200, -1000, -.02, W, 3); A(X0, -1000, 3200, PORT.n, -.02, W, 3); A(-3200, -1000, X0, -700, -.02, W, 3); A(-3200, -700, -900, 700, -.02, W, 3); A(-3200, 700, X0, 3200, -.02, W, 3);
  for (let z = -314; z > N + 8; z -= 22) { city.lamps.add(X1 - 5, .14, z, PI); LAMPS.push([X1 - 6.9, 6.9, z]); solid(X1 - 5.15, z - .15, X1 - 4.85, z + .15, 1.5); if (z - 11 > N + 6) { city.trees.add(X1 - 3.4, .14, z - 11, z * 7 % 6, 1.15 + Math.abs(z * .37 % .4)); solid(X1 - 3.6, z - 11.2, X1 - 3.2, z - 10.8, 1.5); } }
  for (let x = X1 + 12; x < -70; x += 23) city.trees.add(x, 0, N - 3, x * 5 % 6, 1.1 + Math.abs(x * .31 % .4)); // a line of green between the yards and the city
  lightQuay();
  // nobody wanders off behind the quay, or over the end of it
  solid(X1 - .5, N - 2, X1 - .1, -264.4, 3); solid(X0 - 1, N - 2, X1, N + .3, 3); solid(X0 - .6, N, X0 + .5, Z0, 1.2); { const s = solid(-371.3, SZ - 92.2, -352.7, SZ - 61.9, 6); if (s) s.door = 1; } solid(-376, SZ - DOOR.s - 1.75, -371, SZ - DOOR.s + 1.75, 3.7);
}
/** everything that stands on it. mat: the ship's own paint. returns what has to move when she sails */
export function buildPier(scene, mat) {
  const g = new GB(), X0 = PROM.x0, X1 = PROM.x1, N = PIER.z0, F = 'FBLRTU', b = (x0, y0, z0, x1, y1, z1, c, em = 0, f = F) => g.box({ x: x0, z: z1, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, x1 - x0, y0, y1, z0 - z1, 0, UVW, col(c), em, f, K.paint), CY = '#2fd0ff', PK = '#ff3aa8', WH = '#e9edf2', DK = '#1c2434';
  const pic = (k, x, y, z, w, h, N1, em, c = [1, 1, 1]) => { const t = TXT[k]; if (!t) return; const a = w / 2, q = N1 === 'S' ? [[x - a, y, z], [x + a, y, z], [x + a, y + h, z], [x - a, y + h, z]] : N1 === 'N' ? [[x + a, y, z], [x - a, y, z], [x - a, y + h, z], [x + a, y + h, z]] : N1 === 'E' ? [[x, y, z + a], [x, y, z - a], [x, y + h, z - a], [x, y + h, z + a]] : [[x, y, z - a], [x, y, z + a], [x, y + h, z + a], [x, y + h, z - a]]; g.quad(...q, t, c, em, K.pic); };
  const pane = (a, c, y0, y1, h, on = 1) => g.quad([a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]], [0, 0, 1, 1], [1, 1, 1], on, [K.pane, h]);
  // the rail along the water, with a gap where the gangway goes over
  const door = SZ - DOOR.s, rail = (z0, z1) => { for (let z = z0; z <= z1 + .01; z += (z1 - z0) / Math.max(1, Math.round((z1 - z0) / 3))) b(X0 + .2, .14, z - .04, X0 + .3, 1.22, z + .04, '#8f979c'); for (const [y, h] of [[1.18, .07], [.78, .03], [.46, .03]]) b(X0 + .2, y, z0, X0 + .3, y + h, z1, '#c4ccd2'); b(X0 + .22, 1.13, z0, X0 + .28, 1.16, z1, CY, 2.4); }; rail(N + .4, door - 1.8); rail(door + 1.8, -270.4);
  // glass and light between the quay and the yards behind it
  for (let z = N + .2; z < -266; z += 4) { const e = Math.min(z + 4, -266); b(X1 - .42, .14, z - .05, X1 - .28, 2.5, z + .05, '#56606e'); b(X1 - .37, .5, z + .08, X1 - .33, 2.3, e - .08, '#30405a', .12); } b(X1 - .42, 2.5, N, X1 - .28, 2.58, -266, '#8f979c'); b(X1 - .44, 2.58, N, X1 - .26, 2.62, -266, PK, 2.2); b(X1 - .44, .14, N, X1 - .26, .3, -266, '#8a877f');
  for (let i = 0, x = X0 + .4; x < X1 - 1; x += 1.3, i++) b(x, .6, N + .3, Math.min(x + 1.3, X1 - .5), 1.2, N + .4, i % 2 ? '#e8e6df' : '#d8301e', .15);
  // the arch you come in by
  { const [a, c] = PIER.gap, z = -268; for (const x of [a - .5, c + .2]) { b(x, .14, z - .25, x + .5, 5.6, z + .25, DK); b(x + .02, .3, z + .25, x + .1, 4.43, z + .3, CY, 3); } b(a - .5, 4.5, z - .3, c + .7, 5.9, z + .3, DK); b(a - .5, 5.9, z - .3, c + .7, 5.96, z + .3, CY, 3); b(a - .5, 4.44, z - .3, c + .7, 4.5, z + .3, CY, 3); const m = (a + c) / 2 + .1; pic('term', m, 4.68, z + .32, 7.6, .62, 'S', 2.6, [.75, .92, 1]); pic('termzh', m, 5.3, z + .32, 2.6, .48, 'S', 2.6, [1, .8, .5]); pic('enw', m, 4.85, z - .32, 8.2, .7, 'N', 2.4); for (const x of [a - .5, c + .2]) solid(x, z - .3, x + .5, z + .3, 5.6); }
  // the terminal from outside
  const x0 = -371.2, x1 = -352.8, z1 = SZ - 62 + .06, z0 = SZ - 92.2, dz = SZ - 62 - 8, H = 5.75;
  b(x0, .14, z0, x0 + .15, H, door - 1.65, WH, .05, 'FBLT'); b(x0, .14, door + 1.65, x0 + .15, H, z1, WH, .05, 'FBLT'); b(x0, 3.45, door - 1.65, x0 + .15, H, door + 1.65, WH, .05, 'LU'); b(x1 - .15, .14, z0, x1, H, dz - 1.7, WH, .05, 'FBRT'); b(x1 - .15, .14, dz + 1.7, x1, H, z1, WH, .05, 'FBRT'); b(x1 - .15, 2.6, dz - 1.7, x1, H, dz + 1.7, WH, .05, 'RU'); b(x0, .14, z0, x1, H, z0 + .15, WH, .05, 'B'); for (const y of [.5, 4.9]) { b(x0 - .05, y, z0 - .05, x0, y + .08, y > 1 ? z1 : door - 1.8, CY, 2.6, 'LTU'); b(x1, y, z0 - .05, x1 + .05, y + .08, y > 1 ? z1 : dz - 1.8, CY, 2.6, 'RTU'); }
  for (let z = z0 + 1.2, i = 0; z < z1 - 2; z += 2.6, i++) { if (Math.abs(z + 1.1 - door) > 3) pane([x0 - .01, z], [x0 - .01, z + 2.2], 1.1, 4.1, 2 + (i * 37 % 90) / 100, .9); if (Math.abs(z + 1.1 - dz) > 3) pane([x1 + .01, z + 2.2], [x1 + .01, z], 1.1, 4.1, 2 + (i * 53 % 90) / 100, .9); }
  b(x0 - 1.4, H, z0 - 1, x1 + 1.4, H + .34, z1 + 3.2, WH, .1); b(x0 - 1.42, H + .1, z0 - 1.02, x1 + 1.42, H + .2, z1 + 3.22, CY, 2.8, 'FBLR'); for (let x = x0 + 1.4; x < x1; x += 3.2) b(x, H - .05, z1 + .5, x + 1.8, H, z1 + 2.6, '#fff4e0', 2.6, 'U'); for (const x of [x0 + .6, x1 - 1]) b(x, .14, z1 + 2.5, x + .4, H, z1 + 2.9, DK, 0, 'FBLR');
  { const m = (x0 + x1) / 2, y = H + .34, z = z1 + 1.9; b(m - 8.6, y, z - .3, m + 8.6, y + .2, z, DK); for (const x of [-8, -2.7, 2.7, 8]) b(m + x - .08, y, z - .4, m + x + .08, y + 3.6, z - .24, DK); pic('term', m, y + .35, z, 16.4, 1.36, 'S', 3, [.55, .85, 1]); pic('termzh', m + 1.6, y + 1.95, z, 7.6, 1.5, 'S', 3, [1, .72, .36]); pic('markw', m - 5.4, y + 1.7, z, 1.6, 2.2, 'S', 3, [.4, .8, 1]); pic('term', m, y + .35, z - .42, 16.4, 1.36, 'N', 3, [.55, .85, 1]); }
  // bollards, a trolley or two, and somewhere to queue
  const poles = [-316, -334, -352, -412, -440, -470, -500, -530, -556]; for (const z of poles) { g.cyl(X0 + 1.15, .14, .62, z, .2, .17, 12, col('#e8b81c'), .1, K.paint); g.cyl(X0 + 1.15, .62, .74, z, .28, .28, 12, col('#1c2028'), 0, K.paint); solid(X0 + .9, z - .25, X0 + 1.4, z + .25, .8); }
  for (const [x, z, h] of [[-350.4, -372, 0], [-349.8, -383, 1], [-350.6, -388, 2]]) { b(x - .5, .3, z - .8, x + .5, .36, z + .8, '#8f979c'); for (const e of [-.7, .7]) for (const f of [-.4, .4]) g.ball(x + f, .22, z + e, .08, col('#111'), 0, K.paint, 1, 6); b(x - .5, .36, z - .82, x + .5, 1.3, z - .78, '#8f979c', 0, 'FB'); for (let i = 0; i < 4; i++) b(x - .42 + (i % 2) * .44, .36 + (i > 1 ? .42 : 0), z - .5, x - .06 + (i % 2) * .44, .74 + (i > 1 ? .36 : 0), z + .3, ['#c8352c', '#2a3a5a', '#d8a13a', '#2a8a6a'][(i + h) % 4]); solid(x - .55, z - .85, x + .55, z + .85, 1.2); }
  strings(g);
  const shore = new THREE.Mesh(g.build(), mat); shore.name = 'pier'; scene.add(shore);
  // ---- the ropes that hold her, and the bridge you walk aboard on
  const l = new GB(), rope = (z, s, y = 6.4) => { const p = i => { const t = i / 9; return [lerp(X0 + 1.15, SX + 20.05, t), lerp(.68, y, t) - Math.sin(t * PI) * .55, lerp(z, SZ - s, t)]; }; for (let i = 0; i < 9; i++) l.limb(p(i), p(i + 1), .035, .035, col('#d8c8a0'), .12, K.paint, 5); }; rope(-316, 30); rope(-334, 16); rope(-352, 60); rope(-412, 96); rope(-440, 148); rope(-470, 150); rope(-500, 176); rope(-530, 208); rope(-556, 190);
  const lines = new THREE.Mesh(l.build(), mat); lines.name = 'mooring ropes'; scene.add(lines);
  const q = new GB(), y0 = deckY(2), L = 8.7, bx = (a, c, y, h, z, d, k, em = 0, f = F) => q.box({ x: a, z: z + d, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, c - a, y, y + h, -d * 2, 0, UVW, col(k), em, f, K.paint); bx(0, L, y0 - .3, .24, 0, 1.62, WH, .06, 'FBLRU'); bx(0, L, y0 + 3.06, .16, 0, 1.66, WH, .12, 'FBLRT'); for (const s of [-1, 1]) { for (let i = 0; i <= 6; i++) bx(i * (L - .12) / 6, i * (L - .12) / 6 + .12, y0 - .06, 3.12, s * 1.6, .05, WH, .1); bx(0, L, y0 + 1.0, .07, s * 1.63, .03, CY, 2.8); bx(0, L, y0 - .16, .05, s * 1.66, .02, CY, 2.8); const a = [[L, y0, s * 1.58], [0, y0, s * 1.58]], [m, n] = s > 0 ? [a[1], a[0]] : a; for (let i = 0; i < 3; i++) { const u = lerp(m[0], n[0], i / 3), v = lerp(m[0], n[0], (i + 1) / 3); q.quad([u, y0, m[2]], [v, y0, m[2]], [v, y0 + 3.06, m[2]], [u, y0 + 3.06, m[2]], [0, 0, 1, 1], [1, 1, 1], .8, [K.pane, 2.31 + i * .2]); } } for (const x of [2.2, 7.6]) bx(x, x + .3, -.4, .52, 0, 1.2, DK);
  const bridge = new THREE.Mesh(q.build(), mat); bridge.name = 'gangway'; bridge.position.set(SX + 20.12, 0, door); scene.add(bridge);
  // her door, for when it's shut
  const hatch = new THREE.Group(); hatch.name = 'her door'; for (const e of [-1, 1]) { const d = new GB(), z = e < 0 ? 1.4 : 0; d.box({ x: 0, z: z, tx: 0, tz: -1, nx: 1, nz: 0 }, 0, 1.4, y0 - .02, y0 + 2.9, -.05, .05, UVW, col(WH), .12, 'FB', K.paint); d.box({ x: 0, z: z, tx: 0, tz: -1, nx: 1, nz: 0 }, e < 0 ? .2 : 0, e < 0 ? 1.4 : 1.2, y0 + 1.2, y0 + 1.27, .05, .06, UVW, col(CY), 2.4, 'F', K.paint); const m = new THREE.Mesh(d.build(), mat); m.userData.sea = 1; m.e = -e; hatch.add(m); } /* two halves, and they slide apart (voyage.js) */ hatch.position.set(SX + 20.02, 0, door); hatch.visible = false; hatch.userData.sea = 1; scene.add(hatch);
  // the glass at the front, until you are close enough to see in
  const s = new GB(), a0 = -371, w = 18; for (let i = 0; i < 6; i++) s.quad([a0 + i * w / 6 + .1, .2, z1], [a0 + (i + 1) * w / 6 - .1, .2, z1], [a0 + (i + 1) * w / 6 - .1, 4.3, z1], [a0 + i * w / 6 + .1, 4.3, z1], [0, 0, 1, 1], [1, 1, 1], 1, [K.pane, 2 + (i * 29 % 90) / 100]); const shut = new THREE.Mesh(s.build(), mat); shut.name = 'terminal front'; scene.add(shut); void TAU;
  return { shore, lines, bridge, hatch, shut, move: [lines, bridge], port: buildPort(scene, mat) };
}

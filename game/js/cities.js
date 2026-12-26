// Seoul and Shanghai: everything in them that isn't an ordinary building. The models are Claude Duet's (land_seoul.js, land_shanghai.js). This puts them on the map,
// makes the walkways, gates and landings something you can stand on, and adds what lies between them: a palace, a garden, a silver hall, market stalls, tables in an alley.
import { yardAt } from './yardtext.js';
import { THREE, GB, M, col, mul, UVW, TAU, lerp, clamp, rng, sidesOf } from './core.js';
import { bush } from './leaves.js';
import { bazaar } from './bazaar.js';
import { slabs, solid, solids, level, DECKS, FLOATS, HILL, PROM, SHORE, VR, HR, MARKET, heightAt } from './plan.js';
import { block, band, bricks, rail, dome, loft, columns, ON } from './land.js';
import { LAND_SEOUL } from './land_seoul.js';
import { LAND_SHANGHAI, haze } from './land_shanghai.js';
import { lm, LAMPS } from './city.js';
import { set, water } from './water.js';
import { mountain, signals, ranges, airliner, cats, swallowRoof, lantern, wire } from './landmarks.js';
import { harbour } from './harbour.js';
import { papers } from './papers.js';
import { Interiors } from './interiors.js';
import { CITY } from './where.js';
import { canvasTex, FONT } from './paint.js';
import { SHELL, skin, DOOR, ROOM as RINK } from './rinkplan.js';
import { garden } from './garden.js';
import { pudong } from './pudong.js';
import { underRamp } from './skatepark.js';

const PI = Math.PI, H2 = PI / 2, STEEL = '#7d868e';
/** where a few things are, for the story: [x, z] */
export const AT = {};
const floorOf = (sp, c, r) => slabs.find(s => s.sp === sp && (c === undefined || s.block.c === c && s.block.r === r));
/** plain paving over a piece of a block */
const pave = (city, x0, z0, x1, z1, c = '#8f8b84', k = 1, y = .144) => city.ground.flat(x0, z0, x1, z1, y, UVW, col(c), 0, [k, 0]);
const lampPost = (g, x, z, y = .14, c = '#ffe0b0', h = 4.4, r = 11, k = .6) => { g.cyl(x, y, y + h, z, .08, .05, 7, col('#23282c')); g.cyl(x, y, y + .5, z, .14, .1, 8, col('#1b1f22')); g.ball(x, y + h + .16, z, .2, col(c), 3.4, ON, 1, 9); lm.spot(x, z, r, c, k); LAMPS.push([x, y + h, z]); solid(x - .1, z - .1, x + .1, z + .1, h); };
/** a plain cooking stall with a lamp in it, facing (nx, nz) */
const stool = (g, x, z, c, y = .14) => { g.cyl(x, y + .4, y + .46, z, .17, .17, 10, col(c)); for (let i = 0; i < 4; i++) { const a = i * H2 + .78; g.limb([x + Math.cos(a) * .15, y, z + Math.sin(a) * .15], [x + Math.cos(a) * .1, y + .4, z + Math.sin(a) * .1], .014, .014, col('#6a7076'), 0, undefined, 4); } };
const table = (g, x, z, c = '#c8ccd0', y = .14) => { g.cyl(x, y + .7, y + .74, z, .42, .42, 16, col(c), 0, [0, 1]); g.cyl(x, y, y + .7, z, .04, .04, 6, col('#6a7076')); g.cyl(x, y, y + .03, z, .24, .24, 12, col('#4a5056')); };

export function buildAway(scene, mats, city, sheets) {
  const r = rng(99), live = { update: [], cats: [], stalls: {}, trains: [], stations: [] }, put = g => { const m = new THREE.Mesh(g.build(), mats.s); scene.add(m); return m; };
  const near = (x, z) => solids.filter(q => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
  /** rooms inside a landmark. I: the walls people outside can't go through. rooms: one or more, [key, front left corner, yaw, width, depth, height, floor, more] */
  /** the hall behind the front of a house on the Bund: a room, and something for its windows to show from far off. T: from at(), L: from the builder, a: how it's turned */
  live.hall = (T, L, a) => { const q = L.hall, [x, z] = T.P(q.x, q.z), b = L.solids[0], u = T.P(b[0] - .4, b[1] - .4), v = T.P(b[2] + .4, b[3] + .4), B = live.open([Math.min(u[0], v[0]), Math.min(u[1], v[1]), Math.max(u[0], v[0]), Math.max(u[1], v[1])], [{ key: q.key, x, z, yaw: a, w: q.w, D: q.D, H: q.H, fy: .16, holes: q.holes, neon: 1, seed: 40 + q.key.length }]), R = B.rooms[0]; B.grand = 1; const g = haze(q); R.shut = new THREE.Mesh(g.build(), mats.s); R.shut.position.set(x, .16, z); R.shut.rotation.y = a; scene.add(R.shut); return R; };
  live.open = (I, rooms) => { const B = { I, pil: [], land: 1, d: 'mid', rooms: [] }; for (const o of rooms) { const R = Interiors.rec({ v: 0, seed: 7, ...o, b: B }); B.rooms.push(R); city.rooms.push(R); } for (const q of near((I[0] + I[2]) / 2, (I[1] + I[3]) / 2)) if (!q.low && !(q.y0 > 3)) q.b = B; return B; };
  water(scene, mats, city); const at = (L, x, z, a, o) => set(scene, mats, L, x, z, a, o);
  (CITY === 'seoul' ? seoul : shanghai)({ scene, mats, city, r, live, put, at });
  { const g = new GB(); harbour(g, lm, city.blds); put(g); }
  bazaar({ scene, mats, live });
  papers(scene); signals(scene, city, live, put); airliner(scene, mats, r, live); live.wheel = null; return live;
}

// ================================================ Seoul ================================================
function seoul({ scene, mats, city, r, live, put, at }) {
  const g = new GB();
  // Namsan, and the tower on top of it
  mountain(scene, mats, city, r, live, put, null); { const T = at(LAND_SEOUL.tower(), HILL.x - 8, HILL.z + 24, 0, { y: heightAt(HILL.x - 8, HILL.z + 24) - 1.2 }); AT.tower = T.at.foot; }
  // the old south gate, on its own island of grass with traffic all round it
  { const s = floorOf('gate'), cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2; at(LAND_SEOUL.southgate(), cx, cz, 0); city.ground.flat(s.x0 + 5, s.z0 + 5, cx - 16, s.z1 - 5, .15, UVW, col('#2f4a2a'), 0, [4, 0]); city.ground.flat(cx + 16, s.z0 + 5, s.x1 - 5, s.z1 - 5, .15, UVW, col('#2f4a2a'), 0, [4, 0]); pave(city, cx - 16, s.z0 + 2, cx + 16, s.z1 - 2, '#8a857a', 5);
    for (const e of [-1, 1]) { const x = cx + e * 13; bricks(g, { x: x + (e > 0 ? 0 : -14), z: cz + 2.2, tx: 1, tz: 0, nx: 0, nz: 1 }, 0, 14, .14, 5.2, 0, '#8f887a', '#7a7468', .62); bricks(g, { x: x + (e > 0 ? 14 : 0), z: cz - 2.2, tx: -1, tz: 0, nx: 0, nz: -1 }, 0, 14, .14, 5.2, 0, '#8f887a', '#7a7468', .62); block(g, x + (e > 0 ? 0 : -14), cz - 2.4, x + (e > 0 ? 14 : 0), cz + 2.4, 5.2, 5.5, '#6f695e', 0, undefined, 'FBLRT'); for (let i = 0; i < 9; i++) block(g, x + e * (.5 + i * 1.55) - .5, cz - 2.4, x + e * (.5 + i * 1.55) + .5, cz - 1.8, 5.5, 6.3, '#7f796c'); block(g, x + e * 14 - .02, cz - 2.2, x + e * 14 + .02, cz + 2.2, .14, 5.2, '#8f887a'); solid(Math.min(x, x + e * 14), cz - 2.4, Math.max(x, x + e * 14), cz + 2.4, 6); }
    for (const [x, z] of [[-14, 16], [14, 16], [-14, -16], [14, -16], [-34, 22], [34, 22], [-34, -22], [34, -22]]) lampPost(g, cx + x, cz + z); for (let i = 0; i < 26; i++) { const x = cx + (r() < .5 ? -1 : 1) * (32 + r() * 14), z = s.z0 + 8 + r() * (s.z1 - s.z0 - 16); if (Math.abs(z - cz) > 5) city.trees.add(x, .14, z, r() * 6, .8 + r() * .5, [.95, 1.05, .9]); } }
  // the long concrete building, on both sides of the stream, and the walkways that join it up
  { const L = 41, W = 5.6, h = 7.2, A = LAND_SEOUL.sewoon(L), a = at(A, 161, 127.5, H2), E = LAND_SEOUL.sewoon(L, [6.2, 13.4], 'hallB'), b = at(E, 83, 127.5, -H2), x0 = 62.5, x1 = 181.5; AT.sewoon = a; AT.sewoon2 = b; live.hall(a, A, H2); live.hall(b, E, -H2); pave(city, 51, 108.5, 104, 146.5, '#7f7b72', 5); pave(city, 140, 108.5, 193, 146.5, '#7f7b72', 5);
    for (const s of [-1, 1]) { const z0 = 127.5 + s * 10, z1 = z0 + s * W, lo = Math.min(z0, z1), hi = Math.max(z0, z1), m = (lo + hi) / 2; level(x0, lo, x1, hi, h, h, 1, 1); level(51, m - 1.4, x0, m + 1.4, 0, h, 1); level(x1, m - 1.4, 193, m + 1.4, h, 0, 1);
      DECKS.push({ x0, z0: lo, x1, z1: hi, y: h, ways: [[[50, m], [x0 + 1, m]], [[194, m], [x1 - 1, m]]], doors: [65, 79, 87, 95, 101, 143, 151, 159, 167, 175].map(x => [x, z0 + s * .8]) });
      // over the road and the stream
      block(g, 103.5, lo, 140.5, hi, h - .45, h - .004, '#807d74', 0, undefined, 'FBLRTU'); for (const z of [lo + .1, hi - .1]) { rail(g, [103.5, z], [140.5, z], h, 1.15, 15, '#3f464c'); g.cube(122, h - .2, z + (z === m ? 0 : z > m ? .13 : -.13), 37, .08, .06, col('#5ad0ff'), 2, ON); } for (const x of [112.6, 131.4]) { block(g, x - .7, m - 1.6, x + .7, m + 1.6, 0, h - .45, '#807d74'); solid(x - .7, m - 1.6, x + .7, m + 1.6, h - .5); } for (let x = 106; x < 140; x += 5.6) g.cube(x, h - .47, m, .16, .05, 1.8, col('#eef4ff'), 2.2, ON);
      const R = (a0, b0, a1, b1) => solid(a0, b0, a1, b1, h + 1.2, h - .5); R(x0, z1 - .15, x1, z1 + .15); R(103.5, z0 - .15, 140.5, z0 + .15); for (const [x, o] of [[x0, -.15], [x1, .15]]) { R(Math.min(x, x + o), lo, Math.max(x, x + o), m - 1.4); R(Math.min(x, x + o), m + 1.4, Math.max(x, x + o), hi); }
      for (const [p, q] of [[51, x0], [x1, 193]]) for (const e of [-1, 1]) { const up = p === 51 ? 1 : 0, A0 = [p, up ? 0 : h, m + e * 1.32], B0 = [q, up ? h : 0, m + e * 1.32]; g.limb([A0[0], A0[1] + 1, A0[2]], [B0[0], B0[1] + 1, B0[2]], .035, .035, col('#8d969c'), 0, [0, 1], 6); for (let i = 0; i <= 7; i++) { const t = i / 7, x = lerp(p, q, t), y = lerp(A0[1], B0[1], t); g.cyl(x, y, y + 1, m + e * 1.32, .022, .022, 5, col('#8d969c'), 0, [0, 1]); } solid(p, m + e * 1.4 - .08, q, m + e * 1.4 + .08, h + 1); } }
    // lamps, benches and planters up there
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = 70 + i * 12.8 + (s > 0 ? 5 : 0), z = 127.5 + s * 10.35; if (x > 178) continue; g.cyl(x, h, h + 2.9, z, .055, .04, 6, col('#2a3035')); g.cube(x, h + 2.92, z + s * .45, .12, .06, .9, col('#2a3035')); g.cube(x, h + 2.88, z + s * .6, .1, .03, .5, col('#ffe2b0'), 3.4, ON); LAMPS.push([x, h + 2.8, z + s * .6]); }
    for (let i = 0; i < 12; i++) { const x = 66 + i * 10, s = i % 2 ? 1 : -1, z = 127.5 + s * 15; g.cube(x, h + .22, z, 2.2, .44, .6, col('#5a5f58')); for (let k = 0; k < 5; k++) bush(x - .8 + k * .4, h + .56, z, .26, col(['#3f6a3a', '#4f7a42', '#35592f'][k % 3]), .9, 7); solid(x - 1.1, z - .3, x + 1.1, z + .3, h + .8, h - .5); } }
  // tents on the wide pavement, off Jongno
  { const s = slabs.find(q => q.block?.c === 7 && q.block?.r === 3), z = (Math.max(s.z0, 0) + 40), T = at(LAND_SEOUL.tents(5), s.x0 + 5.4, 42, -H2); AT.pocha = T.at.front; }
  // workshops: an alley of them off Eulji-ro, and the ironworks across the river
  { const I = at(LAND_SEOUL.ironworks(8, 4), 51.5, 43, -H2); AT.lathe = I.at.lathe; AT.latheEnd = I.at.end; pave(city, 51, 34, 95, 52, '#4a4844', 0, .146); const J = at(LAND_SEOUL.ironworks(8, 5), -650, 94, H2); AT.mullae = J.at.end; pave(city, -696, 84, -648, 104, '#46443f', 0, .02); }
  { const F = at(LAND_SEOUL.fishmarket(), -678.6, 57, H2); AT.fish = F; pave(city, -712, 30, -648, 84, '#4a4d50', 0, .01); }
  hall(g, city, floorOf('design'), live, scene, mats); palace(g, city, r, at); ranges(put, Math.PI, 1.5);
  // gardens and towers of flats on the south bank, seen from the road over there
  { const s = SHORE; for (let z = s.z0 + 12; z < s.z1; z += 13) { if (Math.abs(z + 170) < 16) continue; city.trees.add(-594.5, .14, z, r() * 6, .9 + r() * .4, [1, 1.05, .95]); if ((z | 0) % 2) lampPost(g, -589.4, z + 5, .14, '#eaf4ff', 5); } city.ground.flat(-600, -160, -592, 262, .15, UVW, col('#2b4528'), 0, [4, 0]); city.ground.flat(-600, -262, -592, -180, .15, UVW, col('#2b4528'), 0, [4, 0]); const f = { x: -586.3, z: s.z0, tx: 0, tz: 1, nx: 1, nz: 0 }; for (const [a, b] of [[0, 82], [102, 524]]) { for (let q = a; q < b; q += 2.4) g.box(f, q, q + .08, .14, 1.2, -.05, .05, UVW, col('#aab2b6'), 0, 'FBLR'); g.box(f, a, b, 1.15, 1.24, -.05, .05, UVW, col('#c8d0d4'), 0, 'FBTU'); g.box(f, a, b, .6, .65, -.03, .03, UVW, col('#aab2b6'), 0, 'FBT'); solid(s.x1 - .5, s.z0 + a, s.x1 + .3, s.z0 + b, 1.2); } }
  for (const [x, z] of [[-40 + 6.5, 47], [40 - 11.6, 62]]) lampPost(g, x, z, .14, '#ffd9a0', 3.6);
  cats(scene, mats, live, [['#d8893a', 49.4, 53.6, 0], ['#3a3a3e', 49, 32, 2], ['#e8e2d6', 117, 60, .4], ['#8a7a68', 96, 107.6, 2.6]].filter(c => c[1] !== 117)); put(g);
}
/** a big silver hall with no corners in it, lit from under its skin. There's an ice rink in it (rinkplan.js): the door looks at the avenue */
function hall(g, city, s, live, scene, mats) {
  if (!s) return; const { bx0: x0, bx1: x1, bz0: z0, bz1: z1 } = s, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, N = SHELL.N, P = skin; pave(city, s.x0, s.z0, s.x1, s.z1, '#a4a29d', 5);
  for (let j = 0; j < 7; j++) for (let i = 0; i < N; i++) { if (!j && DOOR.i.includes(i)) continue; const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), v = ((i * 31 + j * 17) % 11) / 11, glass = !j; g.quad(b, a, d, c, UVW, glass ? col(i % 3 ? '#1d2c38' : '#ffe8c4') : mul(col('#9aa2aa'), .78 + v * .3), glass ? i % 3 ? .06 : .9 : 0, glass ? ON : [0, 1]); if (j && (i * 7 + j * 5) % 9 === 0) { const m = [0, 1, 2].map(k => (a[k] + c[k]) / 2), n = [m[0] - cx, 0, m[2] - cz], l = Math.hypot(...n); g.cube(m[0] + n[0] / l * .06, m[1], m[2] + n[2] / l * .06, .18, .18, .18, col('#bfe4ff'), 2.4, ON); } }
  for (let i = 0; i < N; i++) { const a = P(i, 1), b = P(i + 1, 1); g.limb([a[0], a[1], a[2]], [b[0], b[1], b[2]], .07, .07, col('#cfe8ff'), 2, ON, 4); } solid(x0 + 8, z0 + 2.5, x1 - 8, z1 - 2.5, 18); rinkDoor(g, city, live, scene, mats); for (const [x, z] of [[x0, cz], [x1, cz], [cx, z0], [cx, z1]]) lm.spot(x, z, 22, '#dcecff', .6);
}
/** the way in: a lit tunnel through the skin, a name over it, and a glow behind the glass until the room itself is there */
function rinkDoor(g, city, live, scene, mats) {
  const R = RINK, y = .14, Z = SHELL.z, hw = DOOR.hw, H = DOOR.h, X0 = R.x, X1 = DOOR.out + 1.5, ICE = col('#bfe8ff'), HOT = col('#ff2f6e');
  for (const s of [-1, 1]) { const z = Z + s * (hw + .2); block(g, SHELL.x + 14.8, z - .2, X1, z + .2, y, H + .5, '#2a343f', 0, undefined); g.cube(X1 + .02, y + H / 2, Z + s * (hw + .03), .05, H, .06, ICE, 3, ON); solid(X0 + .1, Math.min(z - .2, z + .2), X1, Math.max(z - .2, z + .2), 4); for (let i = 0; i < 4; i++) g.cube(X0 + .5 + i * .85, y + 1.5, Z + s * (hw - .012), .035, 2.7, .02, i % 2 ? HOT : ICE, 2.2, ON); }
  block(g, SHELL.x + 14.8, Z - hw - .4, X1, Z + hw + .4, H + .1, H + .5, '#2a343f', 0, undefined); g.cube(X1 + .02, H + .08, Z, .05, .06, hw * 2 + .12, ICE, 3, ON); g.cube((X0 + X1) / 2, H + .085, Z, X1 - X0 - .4, .02, .5, col('#eaf6ff'), 1.8, ON); block(g, X1 - .3, Z - 3.7, X1 + .1, Z + 3.7, H + .5, H + 1.75, '#10161e'); for (const q of [H + .5, H + 1.75]) g.cube(X1 + .12, q, Z, .05, .05, 7.4, q > H + 1 ? HOT : ICE, 2.8, ON); for (let i = 0; i < 3; i++) city.ground.flat(X1 + .4 + i * 1.5, Z - 1.6 + i * .3, X1 + .55 + i * 1.5, Z + 1.6 - i * .3, .158, UVW, col('#bfe8ff'), 1.4, ON);
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const x = c.getContext('2d'), F = (k, s) => { x.font = FONT[k].replace('{}', s) + ', sans-serif'; }; x.fillStyle = '#0b1118'; x.fillRect(0, 0, 1024, 160); x.textAlign = 'center'; x.textBaseline = 'middle'; const T = (t, u, v, s, k, a) => { F(k, s); x.shadowColor = a; x.shadowBlur = 22; x.fillStyle = '#fff'; x.fillText(t, u, v); x.fillText(t, u, v); x.shadowBlur = 0; }; T('실버홀 아이스', 385, 84, 82, 'round', '#5ac8ff'); T('S I L V E R   H A L L', 836, 60, 27, 'sans', '#ff3a78'); T('SKATING ALL NIGHT', 836, 106, 22, 'sans', '#5ac8ff'); x.strokeStyle = '#dff2ff'; x.lineWidth = 5; x.lineCap = 'round'; x.shadowColor = '#5ac8ff'; x.shadowBlur = 16; for (let i = 0; i < 6; i++) { x.save(); x.translate(82, 80); x.rotate(i * PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(50, 0); x.moveTo(24, 0); x.lineTo(35, 11); x.moveTo(24, 0); x.lineTo(35, -11); x.moveTo(37, 0); x.lineTo(46, 9); x.moveTo(37, 0); x.lineTo(46, -9); x.stroke(); x.restore(); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.13), new THREE.ShaderMaterial({ uniforms: { m: { value: canvasTex(c) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D m;varying vec2 v;void main(){gl_FragColor=vec4(pow(texture2D(m,v).rgb,vec3(1.8))*1.9,1.);}' })); m.position.set(X1 + .125, H + 1.125, Z); m.rotation.y = PI / 2; m.name = 'rink sign'; scene.add(m); }
  for (const p of city.parked) if (p.x > X1 - 4 && p.x < X1 + 26 && Math.abs(p.z - Z) < 4.2) { p.row[p.i] = null; p.out = 1; } city.parked.splice(0, city.parked.length, ...city.parked.filter(p => !p.out)); lm.spot(X1 + 2, Z, 12, '#cfeaff', .8); lm.spot(X1 + 1, Z, 6, '#ff5a8a', .35);
  const B = { I: [R.x - R.D - .1, R.z - R.w - .1, R.x + .1, R.z + .1], pil: [], land: 1, d: 'mid', rooms: [], arena: 1 }, Q = Interiors.rec({ key: 'rink', x: R.x, z: R.z, yaw: R.yaw, w: R.w, D: R.D, H: R.H, fy: .16, seed: 31, big: 1, bare: 1, lit: 1, late: 0, b: B }); B.rooms.push(Q); city.rooms.push(Q); solid(...B.I, 18).b = B; for (const q of solids) if (q.x0 < SHELL.x && q.x1 > SHELL.x && q.z0 < Z && q.z1 > Z) q.b = B;
  const q = new GB(), x = -3.6; q.quad([RINK.w / 2 - hw, 0, x], [RINK.w / 2 + hw, 0, x], [RINK.w / 2 + hw, H, x], [RINK.w / 2 - hw, H, x], UVW, col('#5f93b8'), .5, ON); q.flat(RINK.w / 2 - hw, x, RINK.w / 2 + hw, -.02, .004, UVW, col('#2c3a48'), .1, ON); for (let i = 0; i < 9; i++) q.cube(RINK.w / 2 - 2.2 + i * .55, 1.1 + (i * 7 % 5) * .22, x + .05, .05, .5 + (i * 5 % 4) * .35, .02, i % 3 ? ICE : HOT, 1.6, ON); Q.shut = new THREE.Mesh(q.build(), mats.s); Q.shut.position.set(R.x, .16, R.z); Q.shut.rotation.y = R.yaw; scene.add(Q.shut); live.rink = Q;
}
/** the palace across the top road: a gate with three arches, a long wall with tiles on it, and trees behind */
function palace(g, city, r, at) {
  const x = 306, z0 = -300, z1 = -156, cz = -214; for (const [a, b] of [[z0, cz - 13], [cz + 13, z1]]) { const f = { x, z: a, tx: 0, tz: 1, nx: -1, nz: 0 }; bricks(g, f, 0, b - a, 0, 3.4, 0, '#8c867a', '#99938a', .42); block(g, x, a, x + 1, b, 3.4, 3.5, '#6a655c'); for (const s of [-1, 1]) { const m = x + .5; s < 0 ? g.quad([m - 1.1, 3.5, a], [m - 1.1, 3.5, b], [m, 4.25, b], [m, 4.25, a], UVW, col('#2f3438')) : g.quad([m + 1.1, 3.5, b], [m + 1.1, 3.5, a], [m, 4.25, a], [m, 4.25, b], UVW, col('#2f3438')); } g.cube(x + .5, 4.3, (a + b) / 2, .34, .22, b - a, col('#3d4348')); for (let q = 0; q < b - a; q += .62) g.limb([x - .62, 3.56, a + q], [x + .5, 4.32, a + q], .05, .05, col('#454b50'), 0, undefined, 4); g.cube(x - .08, .2, (a + b) / 2, .06, .06, b - a, col('#ffd9a0'), 1.6, ON); solid(x - .2, a, x + 1.4, b, 4); for (let q = a + 6; q < b; q += 9) { lm.spot(x - 2, q, 9, '#ffd9a0', .4); city.wood.add(x + 7 + r() * 5, 0, q, r() * 6, 1.1 + r() * .7, [.92, 1.05, .95]); city.wood.add(x + 15 + r() * 7, 0, q + 4, r() * 6, 1.2 + r() * .8, [.85, 1, .9]); } }
  at(LAND_SEOUL.southgate(), x + 6, cz, -H2); city.ground.flat(297, z0, x, z1, .147, UVW, col('#8d887e'), 0, [5, 0]); city.ground.flat(x, z0, x + 60, z1, .01, UVW, col('#24381f'), 0, [4, 0]);
  // two halls further in, only their roofs over the wall
  for (const [dx, w, h] of [[34, 34, 8], [52, 24, 11]]) { block(g, x + dx - 6, cz - w / 2, x + dx + 6, cz + w / 2, 0, h, '#7a2a22'); block(g, x + dx - 6.3, cz - w / 2 - .3, x + dx + 6.3, cz + w / 2 + .3, h - 1.4, h, '#2c6a5a', .12, ON); const q = new GB(); swallowRoof(q, 0, 0, w + 5, 17, h, 4.6, '#3a4046', '#23282c'); g.geo ? g.geo(q.build(), M(x + dx, 0, cz, 0, H2, 0), [1, 1, 1]) : 0; }
}

// ================================================ Shanghai ================================================
function shanghai({ scene, mats, city, r, live, put, at }) {
  const g = new GB(), S = LAND_SHANGHAI;
  // the Bund: stone fronts looking at the river, all lit
  { const x = -319.4; for (const s of slabs.filter(q => q.sp === 'bund')) pave(city, s.x0, s.z0, s.x1, s.z1, '#8d8981', 5); const F = (L, z, d) => { const T = at(L, x + d, z, -H2); live.hall(T, L, -H2); return T; }; // d: from the front of the pavement to the middle of the building
    AT.customs = F(S.customs(), 82, 22); AT.bank = F(S.bank(), 128, 23); AT.hotel = F(S.hotel(), 193, 26); let i = 0; for (const [a, b] of [[-83, -13], [13, 50], [207, 253]]) { const n = Math.max(1, Math.round((b - a) / 27)), w = (b - a) / n; for (let k = 0; k < n; k++, i++) F(S.bund(i, w - 1.6, 30), a + w * (k + .5), 19.5); }
    for (let z = -80; z < 252; z += 16) if (!VR.length || HR.every(h => Math.abs(h.c - z) > h.w / 2 + 3)) lm.spot(-318, z, 15, '#ffcf94', .75); }
  // the river walk: planters, benches, lamps in threes
  { for (let z = PROM.z0 + 10; z < 292; z += 15) { if ([0, 120, -204].some(q => Math.abs(q - z) < 5)) continue; const x = -350; if (yardAt(x, z, 3)) continue; g.box({ x, z, tx: 0, tz: 1, nx: -1, nz: 0 }, -3, 3, .14, .74, -1.2, 1.2, UVW, col('#8a867e'), 0, 'FBLRT'); for (let k = 0; k < 11; k++) bush(x - .8 + (k % 3) * .8, .95, z - 2.6 + k * .52, .5, col(['#3b6230', '#476b33', '#365c2c'][k % 3])); solid(x - 1.2, z - 3, x + 1.2, z + 3, 1.1); if (!yardAt(-373.6, z + 7)) lampPost(g, -373.6, z + 7, .14, '#ffe2b4', 4.2, 10); } }
  elevatedRoad(g, at, S);
  // across the river: the towers everybody comes to look at, and the ferry's other landing
  { at(S.pearl(), -706, 6, 0); at(S.jinmao(), -768, -78, 0); at(S.opener(), -800, -122, 0); at(S.twist(), -786, -26, 0); const E = at(S.landing(), SHORE.x1 - 9.6, 130, 0); AT.ferryE = E; const s = SHORE; for (let z = s.z0 + 8; z < s.z1; z += 14) if (Math.abs(z - 130) > 9) { city.trees.add(-597, .14, z, r() * 6, .9 + r() * .4, [1, 1.05, .95]); if (z % 2 < 1) lampPost(g, -592.4, z + 6, .14, '#eaf4ff', 5); }
    pudong({ scene, mats, city, live });
    const f = { x: s.x1 - .3, z: s.z0, tx: 0, tz: 1, nx: 1, nz: 0 }, gap = [130 - 3 - s.z0, 130 + 3 - s.z0]; for (const [a, b] of [[0, gap[0]], [gap[1], s.z1 - s.z0]]) { for (let q = a; q < b; q += 2.4) g.box(f, q, q + .08, .14, 1.2, -.05, .05, UVW, col('#aab2b6'), 0, 'FBLR'); g.box(f, a, b, 1.15, 1.24, -.05, .05, UVW, col('#c8d0d4'), 0, 'FBTU'); g.box(f, a, b, .6, .65, -.03, .03, UVW, col('#aab2b6'), 0, 'FBT'); solid(s.x1 - .6, s.z0 + a, s.x1 + .2, s.z0 + b, 1.2); }
    solid(s.x0 - 3, s.z0, s.x0 + .2, s.z1, 6); for (const z of [s.z0, s.z1]) solid(s.x0, z - .3, s.x1, z + .3, 1.2); landing(E, 1); }
  // the rest of that bank: a wall, trees, lamps, and the ground the towers stand on
  { const s = SHORE, X = s.x1 - .4; city.ground.flat(-1016, -430, s.x0 - 3, 440, .12, UVW, col('#4c5054'), 0, [1, 0]); for (const [a, b] of [[-430, s.z0 - .3], [s.z1 + .3, 440]]) { city.ground.flat(s.x0 - 3, a, X, b, .13, UVW, col('#6d7074'), 0, [1, 0]); g.quad([X, -.6, b], [X, -.6, a], [X, .13, a], [X, .13, b], UVW, col('#8a877f'), 0, [1, 0]); g.box({ x: X - .1, z: a, tx: 0, tz: 1, nx: 1, nz: 0 }, 0, b - a, .02, .08, .1, .16, UVW, col('#46b8ff'), 2.4, 'FT', ON);
      for (let z = a + 6; z < b - 3; z += 12) { city.trees.add(X - 6.5, .13, z, r() * 6, .9 + r() * .5, [1, 1.05, .95]); if ((z / 12 | 0) % 2) lampPost(g, X - 2.4, z + 6, .13, '#eaf4ff', 5); } } }
  { const E = at(S.landing(), PROM.x0 + 9.6, 404, PI); AT.ferryW = E; landing(E, -1); }
  // the warehouse on the quay beyond the creek, with its yard
  { const L = S.warehouse(), w = at(L, -316, 414, -H2); AT.ware = w; live.hall(w, L, -H2); pave(city, -376, 375, -236, 440, '#4b4a47', 0, .146); pave(city, -336, 375, -296, 440, '#55534e', 5, .15);
    for (const [x0, z0, x1, z1] of [[-335.6, 396.6, -335.2, 397], [-335.6, 431, -335.2, 431.4]]) { block(g, x0, z0, x1, z1, .14, 3.4, '#4a5258'); } for (let i = 0; i < 3; i++) for (let k = 0; k < 2 + i % 2; k++) { const z = 433.5 - i * 3, x = -356 + i * .4, C = ['#8a3a2a', '#2f5a6a', '#6a6a3a'][i]; block(g, x - 6, z - 1.22, x + 6, z + 1.22, .15 + k * 2.6, 2.7 + k * 2.6, C, 0, undefined, 'FBLRT'); for (let q = 0; q < 30; q++) for (const s of [-1, 1]) g.cube(x - 5.8 + q * .4, 1.42 + k * 2.6, z + s * 1.24, .16, 2.3, .04, mul(col(C), .8)); if (!k) solid(x - 6, z - 1.25, x + 6, z + 1.25, 2.7 + (1 + i % 2) * 2.6); } for (const [x, z] of [[-344, 388], [-344, 428], [-368, 424]]) lampPost(g, x, z, .15, '#ffc98a', 6, 15, .8);
    for (let i = 0; i < 9; i++) { const x = -331 + (i % 3) * 1.3, z = 392 - (i / 3 | 0) * 1.3; block(g, x - .6, z - .5, x + .6, z + .5, .15, .28, '#8a6a44'); if (i % 4) block(g, x - .5, z - .42, x + .5, z + .42, .28, .9 + (i % 3) * .3, ['#a8845a', '#5a6a7a', '#9a7a50'][i % 3]); } solid(-331.7, 388.8, -327.7, 392.6, 1.2);
    // wall at the end of the quay
    for (const [a, b] of [[-376, -300], [-300, -236]]) { bricks(g, { x: b, z: 440, tx: -1, tz: 0, nx: 0, nz: -1 }, 0, b - a, .14, 3.2, 0, '#6a4034', '#5c382e', .4); } solid(-376, 440, -236, 441, 4); solid(-236.6, 376, -236, 441, 4); block(g, -236.6, 376, -236, 441, .1, 3, '#5c6266', 0, undefined, 'L'); }
  // the lane, half of it bricked up
  { const L = at(S.lane(14, 4), 145, -177, 0); AT.lane = L.at; pave(city, 133, -250, 157, -176, '#5a5751', 5, .146); }
  garden({ city, s: floorOf('yuyuan'), live, scene, mats, pave }); nanjing(g, r); ranges(put, Math.PI, .18);
  cats(scene, mats, live, [['#d8893a', 143.2, -196, 0], ['#3a3a3e', 146.8, -221, 2], ['#e8e2d6', -344, 300 - 14, .4], ['#8a7a68', -334, 382, 2.6]]); put(g);
}
/** a landing goes down to a pontoon: something to walk on */
function landing(E, s) { const p = E.P, a = p(9, -2.4), b = p(22, 2.4), c = p(22, -13), d = p(30, 13), x = v => [Math.min(...v), Math.max(...v)], [ax, bx] = x([a[0], b[0]]), [az, bz] = x([a[1], b[1]]), [cx, dx] = x([c[0], d[0]]), [cz, dz] = x([c[1], d[1]]); level(ax, az, bx, bz, s > 0 ? .16 : .4, s > 0 ? .4 : .16, 1); level(cx, cz, dx, dz, .4); FLOATS.push([ax - .1, az, bx + .1, bz], [cx, cz, dx, dz]); for (const z of [cz, dz]) solid(cx, z - .2, dx, z + .2, .5); const e = s > 0 ? cx : dx; solid(e - .15, cz, e + .15, az, .5); solid(e - .15, bz, e + .15, dz, .5); }
/** the elevated road over Yan'an Road, and where it comes down */
function elevatedRoad(g, at, S) {
  const X = VR.map(q => q.c), Y = 9; for (let i = 1; i < X.length; i++) { const a = X[i - 1], b = X[i], D = b - a; if (i === 1) continue; if (i === 2) { // the ramp
      const x0 = a + 9, x1 = b - 16, n = 18, W = 6.6, y = t => .02 + (Y + .88) * (t * t * (3 - 2 * t)), x9 = underRamp(g, x0, x1, W, y, n); for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, p = lerp(x0, x1, t0), q = lerp(x0, x1, t1), y0 = y(t0), y1 = y(t1), Q = (v0, v1, h, c, e = 0) => g.quad([p, y0 + h, v1], [q, y1 + h, v1], [q, y1 + h, v0], [p, y0 + h, v0], UVW, col(c), e, e > 1 ? ON : undefined); Q(-W, W, 0, '#3a3d42'); for (const s of [-1, 1]) { const lo = p >= x9 - .01 ? [y0 - .78, y1 - .78] : [0, 0], w = [[p, lo[0], s * W], [q, lo[1], s * W], [q, y1 + 1, s * W], [p, y0 + 1, s * W]], v = w.map((m, i) => [m[0], i < 2 ? [y0, y1][i] : m[1], s * (W - .3)]); s > 0 ? g.quad(...w, UVW, col('#7d8183')) : g.quad(w[1], w[0], w[3], w[2], UVW, col('#7d8183')); s > 0 ? g.quad(v[1], v[0], v[3], v[2], UVW, col('#8d9092')) : g.quad(...v, UVW, col('#8d9092')); Q(s > 0 ? W - .3 : -W, s > 0 ? W : -W + .3, 1, '#9a9ea0'); g.limb([p, y0 + 1.04, s * W], [q, y1 + 1.04, s * W], .05, .05, col('#3f7aff'), 1.6, ON, 4); } if (k % 2) for (const v of [-.12, .12]) Q(v - .05, v + .05, .015, '#e8b53a', .05); }
      const L = b + 20 - x1; at(S.elevated(L), x1 + L / 2, 0, 0); continue; }
    const a0 = i === 3 ? a + 20 : a, L0 = b - a0 + (i === X.length - 1 ? 60 : 0), n = Math.max(1, Math.round(L0 / 38)), L = L0 / n; for (let k = 0; k < n; k++) at(S.elevated(L), a0 + L * (k + .5), 0, 0); }
}
/** the walking street: lamps with four arms, benches, planters, a little train with nobody in it */
function nanjing(g, r) {
  const z = MARKET.c, a = MARKET.a + 8, b = MARKET.b - 8; for (let x = a, i = 0; x < b; x += 13, i++) { if (VR.some(v => Math.abs(v.c - x) < v.w / 2 + 2.4)) continue; const s = i % 2 ? 1 : -1; if (i % 3 === 0) { g.cyl(x, .02, 5.2, z, .12, .08, 8, col('#1f2a2a')); g.cyl(x, .02, .8, z, .26, .18, 10, col('#1a2323')); for (let k = 0; k < 4; k++) { const q = k * H2 + .78, X = x + Math.cos(q) * .95, Z = z + Math.sin(q) * .95; g.limb([x, 4.7, z], [X, 5, Z], .035, .03, col('#1f2a2a'), 0, undefined, 5); g.ball(X, 5.22, Z, .24, col('#ffe6bc'), 3.2, ON, 1, 9); } g.ball(x, 5.7, z, .28, col('#ffe6bc'), 3.2, ON, 1, 9); lm.spot(x, z, 15, '#ffe0b4', .8); LAMPS.push([x, 5.3, z]); solid(x - .22, z - .22, x + .22, z + .22, 5); }
    else { block(g, x - 1.9, z - .8, x + 1.9, z + .8, .02, .62, '#7a736a'); for (let k = 0; k < 8; k++) bush(x - 1.5 + k * .43, .82, z + (k % 2 ? .25 : -.25), .4, col(['#3b6230', '#a83a4a', '#476b33', '#c8a03a'][k % 4])); for (const e of [-1, 1]) { g.cube(x, .46, z + e * 1.12, 3.4, .06, .5, col('#7a5a3a')); for (const q of [-1.3, 1.3]) g.cube(x + q, .23, z + e * 1.12, .08, .42, .42, col('#2a2f32')); } solid(x - 1.9, z - 1.4, x + 1.9, z + 1.4, .8); } }
}

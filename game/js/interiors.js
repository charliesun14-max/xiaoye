// Keeps the rooms: builds the ones near you, puts them away again, and lays out every floor of every building.
import { holes, hole } from './portal.js';
import { parting } from './apart.js';
import { fill, clearWay } from './fill.js';
import { stations } from './stations.js';
import { THREE, rng, clamp } from './core.js';
import { Kit, setRoomMap, slots, slotGrid } from './kit.js';
import './furnish.js';
import { DESIGN } from './rooms.js';
import { roomSheet } from './pics.js';
import './upstairs.js';
import './dens.js';
import './rooms_seoul.js';
import './rooms_shanghai.js';
import './rooms_bund.js';
import './rooms_arcade.js';
import './rooms_arena.js';
import './rooms_rink.js';
import './rooms_mill.js';
import './rooms_garden.js';
import './rooms_pudong.js';
import './rooms_row.js';
import './rooms_movie.js';
import './rooms_zap.js';
import './rooms_pool.js';
import './rooms_tower.js';
import { person } from './models.js';
import { SPARE, trim, letGo, CARE } from './lean.js';
import { U } from './render.js';

const V = new THREE.Vector3(), IN = CARE ? .3 : 7; // how near you have to be for the furniture to throw shadows in the sun from the windows
/** a room is made in this order: furniture, things to do, clutter, and then the mesh itself */
const STAGES = [(h, I) => { h.k = new Kit(h.R, I.sheet); (DESIGN[h.R.cells ? 'cells' : h.R.key] || DESIGN.door)(h.k); }, h => { stations(h.k); }, h => { fill(h.k); }, h => { if (!h.R.b?.ship || !h.R.big && !h.k.plain) clearWay(h.k); }, h => { h.k.finish(); }, h => !(h.p ||= parting(h.k)).next().done, h => { h.g = h.k.done(); }, h => { h.holes = h.R.holes3 ? [] : holes(h.g, h.R.w, h.R.D, h.R.H); }];
export class Interiors {
  constructor(scene, city) {
    this.scene = scene; this.list = city.rooms; this.sheet = roomSheet(); setRoomMap(this.sheet.tex); this.live = new Set(); this.R = 34; this.cell = new Map(); this.floor = null; this.hook = null; this.fr = null;
    for (const R of this.list) this.index(R);
  }
  index(R) { if (R.big || R.D > 26 || R.w > 26) { (this.wide ||= []).push(R); return; } const k = Math.floor(R.cx / 24) + ',' + Math.floor(R.cz / 24); (this.cell.get(k) || this.cell.set(k, []).get(k)).push(R); }
  /** a room record in world space from its front-left corner */
  static rec(o) { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), R = { H: 3.3, late: 2, v: 0, fi: 0, seed: 1, vi: [], fronts: [{ side: 'F' }], fy: .18, ...o, tx: c, tz: -s, nx: s, nz: c }; const a = [R.x, R.z], b = [R.x + R.tx * R.w - R.nx * R.D, R.z + R.tz * R.w - R.nz * R.D]; R.rect = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; R.cx = R.x + R.tx * R.w / 2; R.cz = R.z + R.tz * R.w / 2; return R; }
  world(R, x, z) { return [R.x + R.tx * x + R.nx * z, R.z + R.tz * x + R.nz * z]; }
  build(R, slot = 'half') {
    if (R.built) return R.built; const h = this[slot]?.R === R ? this[slot] : this.lifted?.R === R ? this.lifted : { R, k: null, at: 0 }; while (h.at < STAGES.length) if (!STAGES[h.at](h, this)) h.at++; if (this.half === h) this.half = null; if (this.lifted === h) this.lifted = null; const k = h.k, g = h.g; g.position.set(R.x, R.fy, R.z); g.rotation.y = R.yaw; g.updateMatrixWorld(true);
    const W = (x, z) => this.world(R, x, z), c = Math.abs(R.tx), s = Math.abs(R.tz), B = { g, mat: g.userData.mat, boxes: k.boxes.map(b => { const [x, z] = W(b.x, b.z), hx = c * b.hx + s * b.hz, hz = s * b.hx + c * b.hz; return { x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, h: b.h, y: b.y, w: b.w }; }).concat(R.extra || []), acts: k.acts.map(a => { const [x, z] = W(a.x, a.z); return { ...a, x, z, lx: a.x, lz: a.z, R }; }), doors: k.doors.map(d => { const [x, z] = W(d.x, d.z), a = R.yaw + d.yaw; return { x, z, tx: Math.cos(a), tz: -Math.sin(a), nx: Math.sin(a), nz: Math.cos(a), hw: d.hw, in: R, out: d.out || R.out || null }; }), steam: k.steam.map(q => { const [x, z] = W(q.x, q.z); return { ...q, x, z, y: q.y + R.fy }; }), cats: k.cats.map(q => { const [x, z] = W(q.x, q.z); return { x, z, y: R.fy, yaw: (q.yaw || 0) + R.yaw }; }), people: k.people.map(q => { const [x, z] = W(q.x, q.z); if (q.F) Object.assign(q.F, { x: q.x, z: q.z, y: q.y - q.F.hd, yaw: q.yaw || 0 }); return { x, z, y: q.y, fy: 0, ln: q.ln || 0, F: q.F }; }), keep: null, lit: R.late, on: 1 }; B.bays = k.bays.map(q => { const [x, z] = W(q.x, q.z), a = q.yaw + R.yaw; return { x, z, yaw: a, tx: Math.cos(a), tz: -Math.sin(a), nx: Math.sin(a), nz: Math.cos(a), w: q.w, d: q.d, glass: q.glass, R }; });
    if (k.keep) { const [x, z] = W(k.keep.x, k.keep.z); B.keep = { x, z, yaw: k.keep.yaw + R.yaw, look: k.keep.look }; } B.view = R.holes3 || h.holes.map(q => hole(q.map(([x, y, z]) => { const p = W(x, z); return [p[0], R.fy + y, p[1]]; }), [...W(R.w / 2, -R.D / 2), 0].map((v, i, a) => i === 1 ? R.fy + R.H / 2 : i === 2 ? a[1] : v))); R.built = B; return B;
  }
  /** one part of getting a room ready ahead of time, so that no single frame has to do it all */
  ahead(R, slot = 'half') { const h = this[slot]?.R === R ? this[slot] : this[slot] = { R, k: null, at: 0 }; if (!STAGES[h.at](h, this)) h.at++; if (h.at < STAGES.length) return 0; this.build(R, slot); return 1; }
  show(R, late = 0) {
    const B = this.build(R); if (!R.shown) { R.shown = 1; this.scene.add(B.g); B.g.userData.sea = R.b?.ship && !R.land ? 1 : 0; this.live.add(R); this.front(R, 0); if (B.keep && !B.keep.m) { const m = person({ hair: '#17141a', shirt: '#e8e4da', pants: '#2a2d38', ...B.keep.look }); m.material = person.indoor(B.mat.uniforms); m.position.set(B.keep.x, R.fy, B.keep.z); m.rotation.y = B.keep.yaw; B.keep.m = m; m.userData.sea = B.g.userData.sea; } if (B.keep) this.scene.add(B.keep.m); this.hook?.(R, 1); }
    const open = R.house !== undefined ? R.house : R.dim ? .3 : R.late > 1.5 || R.late <= 0 || R.lit ? 1 : 1 - clamp((late - R.late + .02) / .04, 0, 1) * .72; B.on += (open - B.on) * (R.fresh ? .06 : 1); B.mat.uniforms.uOn.value = B.on; return B;
  }
  hide(R) { if (!R.shown) return; R.shown = 0; const B = R.built; this.scene.remove(B.g); if (B.keep?.m) this.scene.remove(B.keep.m); this.live.delete(R); this.front(R, 1); this.hook?.(R, 0); }
  drop(R) { this.hide(R); const B = R.built; if (!B) return; B.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); if (this.held === null) this.held = B.mat; else B.mat.dispose(); B.keep?.m?.geometry.dispose(); R.built = null; }
  /** swap the picture on the wall for the room behind it, or back */
  front(R, on) { if (R.shut) R.shut.visible = !!on; if (!this.fr || !R.vi.length) return; const p = this.fr.geometry.attributes.position; for (const v of R.vi) { for (let i = 0; i < 4; i++) p.array[(v + i) * 3 + 1] = on ? this.fy[v + i] : -90; p.addUpdateRange((v) * 3, 12); } p.needsUpdate = true; }
  setFronts(m) { this.fr = m; this.fy = new Float32Array(m.geometry.attributes.position.count); for (let i = 0; i < this.fy.length; i++) this.fy[i] = m.geometry.attributes.position.getY(i); }
  /** shots nearby: the customers get down, and get up again a while after the last one */
  duck(dt, F) { for (const R of this.live) { const B = R.built, u = B?.mat?.uniforms?.uDk; if (!u || !B.people.length) continue; const d = F ? Math.hypot(R.cx - F.x, R.cz - F.z) : 99, on = d < (R.street ? 34 : 22) && Math.abs((F.y ?? 0) - R.fy) < 4; B.fr = on ? 2.5 + (R.cx * 7 % 1 + 1) % 1 * 2 : Math.max(0, (B.fr || 0) - dt); const w = B.fr > 0 ? 1 : 0; if (u.value !== w) { u.value += (w - u.value) * Math.min(1, dt * (w ? 7 : 1.8)); if (Math.abs(u.value - w) < .004) u.value = w; } } }
  /** x,z: where to look from. builds at most one room a frame unless you are about to walk into it */
  step(x, y, z, late) {
    const day = U.uSun.value > .02; for (const R of this.live) { const s = R.built.g.fall; if (s) s.visible = s.win ? day && Math.abs(R.fy - y) < 1.5 && x > R.rect[0] - IN && x < R.rect[2] + IN && z > R.rect[1] - IN && z < R.rect[3] + IN : day && (!R.street || Math.abs(R.cx - x) + Math.abs(R.cz - z) < 44); }
    const R0 = this.R, near = [], add = R => { const q = R.rect, dx = Math.max(q[0] - x, 0, x - q[2]), dz = Math.max(q[1] - z, 0, z - q[3]), dy = R.b?.hub ? (R.key === 'mall' ? (this.inHub ? 0 : R.lvl ? 99 : 0) : R.key === 'sky' ? (y > R.fy - 7 ? 0 : 99) : Math.abs(R.fy - y) > 2.6 ? 99 : 0) : Math.max(R.fy - y - 1, 0, y - R.fy - 4) * 2.2, d = Math.hypot(dx, dz, dy); if (d < R0) near.push([d, R]); }; this.wide?.forEach(add); for (let i = Math.floor((x - R0) / 24); i <= Math.floor((x + R0) / 24); i++) for (let j = Math.floor((z - R0) / 24); j <= Math.floor((z + R0) / 24); j++) { const l = this.cell.get(i + ',' + j); if (l) l.forEach(add); }
    near.sort((a, b) => a[0] - b[0]); if (near.length > this.max) near.length = this.max || 40; const keep = new Set(near.map(n => n[1])); if (this.floor) for (const R of this.floor.rooms) keep.add(R); for (const R of [...this.live]) if (!keep.has(R)) this.hide(R);
    let n = 0; if (this.floor) for (const R of this.floor.rooms) { if (!R.built) { if (n) continue; n++; const q = R.rect; if (!(x > q[0] - 1 && x < q[2] + 1 && z > q[1] - 1 && z < q[3] + 1) && !this.ahead(R)) continue; } this.show(R, 0); }
    const h = this.half?.R, todo = near.reduce((a, q) => a + (q[1].built ? 0 : 1), 0); if (h && !n) { const i = near.findIndex(q => q[1] === h); if (i > 0 && near.find(q => !q[1].built)[0] > 5) near.unshift(near.splice(i, 1)[0]); }
    for (const [d, R] of near) { if (!R.built) { if (n && d > 1.2) continue; n++; if (d > 5) { if (this.gap > 0) { this.gap--; continue; } const ok = this.ahead(R); this.gap = todo > 3 ? 0 : ok ? 3 : 1; if (!ok) continue; } } this.show(R, late); R.used = performance.now(); }
    if ((this.t = (this.t || 0) + 1) % 90 === 0) { const b = this.list.filter(R => R.built && !R.shown && R.key !== 'mall' && R.key !== 'sky'); if (b.length > SPARE) b.sort((a, c) => a.used - c.used).slice(0, b.length - SPARE).forEach(R => this.drop(R)); }
  }
  doors(out) { for (const R of this.live) for (const d of R.built.doors) out.push(d); return out; }
  /** render one of each design as seen from the street, into the sheet used for shops further away */
  bake(r, size) {
    const [cx, cy] = slotGrid, W = size, HH = size / 2, w = W / cx, h = HH / cy, rt = new THREE.WebGLRenderTarget(W, HH, { type: THREE.UnsignedByteType, colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: true }); rt.texture.anisotropy = 8;
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(), E = 7.5, y0 = 0, y1 = 3.62, wid = 7.2; sc.matrixWorldAutoUpdate = true; r.setRenderTarget(rt); r.setClearColor(0x2a2624, 1); r.clear(); const ac = r.autoClear; r.autoClear = false;
    this.held = null; // the first room's material stays until the last picture is taken: once nobody uses a shader three.js throws it away, and every room would make it again
    slots.forEach((s, i) => { const W2 = s.w || (s.key === 'stair' ? 1.6 : wid), R = Interiors.rec({ key: s.key, v: s.v, seed: 41 + i, x: -W2 / 2, z: 0, fy: 0, yaw: 0, w: W2, D: s.D || 6.4, outer: s.out }); const B = this.build(R); sc.add(B.g); let m; if (B.keep) { m = person({ hair: '#17141a', shirt: '#e8e4da', pants: '#2a2d38', ...B.keep.look }); m.material = person.indoor(B.mat.uniforms); m.position.set(B.keep.x, 0, B.keep.z); m.rotation.y = B.keep.yaw; sc.add(m); }
      const n = .2, k = n / E, cyy = 1.75; cam.position.set(0, cyy, E); cam.projectionMatrix.makePerspective(-W2 / 2 * k, W2 / 2 * k, (y1 - cyy) * k, (y0 - cyy) * k, n, 40); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.layers.enable(1); cam.updateMatrixWorld(); rt.viewport.set((i % cx) * w, (i / cx | 0) * h, w, h); r.setRenderTarget(rt); r.render(sc, cam); sc.remove(B.g); if (m) { sc.remove(m); m.geometry.dispose(); } R.shown = 0; this.live.delete(R); this.drop(R); });
    this.held?.dispose(); this.held = undefined; r.autoClear = ac; r.setClearColor(0, 1); r.setRenderTarget(null); trim(r, rt); letGo(r, this.sheet.tex); this.rt = rt; return rt.texture;
  }
}

// People and things that quests put into the city: walkers with somewhere to go, lost property, checkpoints, and the marker over whoever you are looking for.
import { DRESS, winter } from './dress.js';
import { idle, CALM, KIDS, TENSE } from './acts.js';
import { THREE, GB, M, rng, col, clamp, lerp, damp, angDiff, TAU } from './core.js';
import { VR, HR, slabs, solidsNear, heightAt, kerbAt, route, HILL, BRIDGE, PROM, isMarket, inside, SHORE, FLOOR, bars, LEVELS, levelAt, SINKS } from './plan.js';
import { person } from './models.js';
import { U } from './render.js';
import { THINGS } from './things.js';

export const ground = (x, z) => heightAt(x, z, FLOOR.y + .3) + kerbAt(x, z, FLOOR.y + .3);
const LOOKS = DRESS.looks;
/** the same passer-by, up close */
export const lookOf = p => ({ ...LOOKS[p.k], h: p.h });
const CLOTH = ['#c8352c', '#4f79a8', '#e0a83a', '#5f7f6a', '#e8e4da', '#8a5ad0', '#e07aa0', '#33435c', '#2f8a6a'], HAIR = ['#17141a', '#2a1c18', '#6a3a28', '#8d8784', '#1a1618'];
export const randomLook = r => winter({ hair: r.pick(HAIR), shirt: r.pick(CLOTH), pants: r.pick(['#23252c', '#3a3f4a', '#8a7d68', '#2b3040']), long: r() < .35 ? 1 : 0, bun: r() < .15 ? 1 : 0, glasses: r() < .25 ? 1 : 0, cap: r() < .2 ? r.pick(CLOTH) : undefined, h: r.range(.92, 1.06) });

/** free pavement between rmin and rmax metres of a point. always the same answer for the same seed */
export function spot(x, z, rmin, rmax, seed) {
  const r = rng(seed); let best = null, bs = 1e9;
  for (let t = 0; t < 220; t++) {
    const s = r.pick(slabs); if (s.sp || s.rim && r() < .6) continue; const dx = clamp(x, s.x0, s.x1) - x, dz = clamp(z, s.z0, s.z1) - z; if (Math.hypot(dx, dz) > rmax) continue;
    const E = ['S', 'E', 'N', 'W'].filter(k => s.edge[k] === 'street'); if (!E.length) continue; const k = r.pick(E), h = k === 'S' || k === 'N', sw = s.block.sw[k] || 3.6, inn = sw - r.range(.7, 1.5), a = r.range(h ? s.x0 + 2 : s.z0 + 2, h ? s.x1 - 2 : s.z1 - 2), c = k === 'S' ? s.z1 - inn : k === 'N' ? s.z0 + inn : k === 'E' ? s.x1 - inn : s.x0 + inn, X = h ? a : c, Z = h ? c : a, d = Math.hypot(X - x, Z - z);
    if (!clearAt(X, Z, .5)) continue; const miss = Math.max(rmin - d, 0, d - rmax); if (miss < bs) { bs = miss; best = [X, Z]; } if (!miss) break;
  }
  return best || [x, z];
}
/** open ground such as the park, the wharf or a square */
export function openSpot(x, z, rad, seed) { const r = rng(seed); for (let t = 0; t < 80; t++) { const a = r() * TAU, q = Math.sqrt(r()) * rad, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; if (clearAt(X, Z, .55)) return [X, Z]; } return spot(x, z, 0, rad * 1.5, seed); }
/** is there room to stand here? judged from the floor that's really at this point, not from the one the player happens to be on */
export function clearAt(x, z, m) { const l = LEVELS.length && FLOOR.y ? levelAt(x, z, FLOOR.y + .3) : null, y = l !== null && Math.abs(l - FLOOR.y) < 1 ? FLOOR.y : 0; for (const s of SINKS) if (!s.wet && x > s.x0 + 3.9 && x < s.x1 - 3.9 && z > s.z0 && z < s.z1 && (y < -2 || !s.over.some(o => z > o.a && z < o.b))) return false; /* on the path, not in the stream */ for (const s of solidsNear(x, z)) if (s.h > .1 && bars(s, y) && x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m) return false; return x > PROM.x0 + .8 && inside(x, z) || BRIDGE && x < PROM.x0 + 1 && x > BRIDGE.d && Math.abs(Math.abs(z - BRIDGE.z) - BRIDGE.w / 2 + 1.6) < 1.1 || SHORE && x > SHORE.x0 + 1 && x < SHORE.x1 - 1 && z > SHORE.z0 + 1 && z < SHORE.z1 - 1 || Math.hypot(x - HILL.x, z - HILL.z) < 9; }

/** a road route pulled over to the pavement, for people on foot (side 1 or -1) or something rolling along the kerb */
/** how much of a straight line is inside something, sampled every two metres */
const stuck = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 2)); let k = 0; for (let i = 0; i <= n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n); for (const s of solidsNear(x, z)) if (s.h > .9 && s.y0 === undefined && !s.low && x > s.x0 - .2 && x < s.x1 + .2 && z > s.z0 - .2 && z < s.z1 + .2) { k++; break; } } return k; };
/** the middle of the road nearest to a point, straight across from it */
const across = (x, z) => { let b = null, d = 40; for (const [A, h] of [[VR, 0], [HR, 1]]) for (const r of A) { const e = Math.abs((h ? z : x) - r.c); if (e < d && (r.a === undefined || (h ? x : z) > r.a && (h ? x : z) < r.b)) { d = e; b = h ? [x, r.c] : [r.c, z]; } } return b; };
/** along the pavements from one place to another. side: which one to start with; it changes over where that side is built up */
export function walkway(x0, z0, x1, z1, side = 1) {
  const { pts } = route(x0, z0, x1, z1), P = [[x0, z0]]; const wide = (x, z, h) => { let w = 6; for (const v of h ? HR : VR) if (Math.abs((h ? z : x) - v.c) < v.w / 2) w = v.w; return w / 2 + 1.5; };
  // the first and last stretch, from where you are to the first corner
  const join = (q, x, z) => { const a = across(x, z); return a && q && (Math.abs(a[0] - q[0]) < 1 || Math.abs(a[1] - q[1]) < 1) && Math.hypot(a[0] - q[0], a[1] - q[1]) > 9 ? a : null; }, a0 = join(pts[0], x0, z0), a1 = join(pts.at(-1), x1, z1), N = [...(a0 ? [a0] : []), ...pts, ...(a1 ? [a1] : [])];
  for (let i = 0; i < N.length - 1; i++) {
    const a = N[i], b = N[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 14) continue; const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, w = wide((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(tx) > .5), ka = i || !a0 ? Math.min(6.5, L * .3) : 0, kb = i < N.length - 2 || !a1 ? Math.min(6.5, L * .3) : 0;
    let best = null, bs = 1e9; for (const s of [side, -side]) for (const e of [0, -.8, .9, -2.2, 2.8, 4.6]) { const ox = -tz * (w + e) * s, oz = tx * (w + e) * s, q = [[a[0] + tx * ka + ox, a[1] + tz * ka + oz], [b[0] - tx * kb + ox, b[1] - tz * kb + oz]], c = stuck(...q[0], ...q[1]) * 3 + stuck(...P.at(-1), ...q[0]) * 3 + (s === side ? 0 : 2) + Math.abs(e) * .6; if (c < bs) { bs = c; best = q; } if (c < .1) break; } P.push(...best);
  }
  P.push([x1, z1]);
  // any stretch that still goes through something steps out to one side and back: planters down the middle of the river walk, say
  for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az); let bs = stuck(ax, az, bx, bz), best = null; if (!bs || L < 6) continue; const tx = (bx - ax) / L, tz = (bz - az) / L; for (const o of [2.4, -2.4, 3.6, -3.6, 5, -5, 7, -7]) for (const k of [1.5, 4]) { const q = [[ax + tx * k - tz * o, az + tz * k + tx * o], [bx - tx * k - tz * o, bz - tz * k + tx * o]], c = stuck(ax, az, ...q[0]) + stuck(...q[0], ...q[1]) + stuck(...q[1], bx, bz) + Math.abs(o) * .05; if (c < bs) { bs = c; best = q; } } if (best) { P.splice(i, 0, ...best); i += 2; } }
  return P;
}
export const lengthOf = P => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
/** point at distance s along a line */
export function along(P, s) { for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s <= L || i === P.length - 1) { const t = clamp(s / (L || 1), 0, 1); return [lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t), Math.atan2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])]; } s -= L; } return [...P[0], 0]; }

/** somebody with their own legs */
export class Actor {
  constructor(scene, look, x, z, yaw = 0, y = null) { this.scene = scene; this.m = person(look); this.h = look.h || 1; this.x = x; this.z = z; this.y = y ?? ground(x, z); this.fixY = y !== null; this.yaw = yaw; this.v = 0; this.face = null; this.path = null; this.s = 0; this.crumbs = []; this.amp = .06; scene.add(this.m); this.put(); idle(this.m, this.h < .8 ? KIDS : look.grim ? TENSE : CALM, 6); }
  /** wear exactly what the passer-by was wearing */
  tint(sh, pa) { const g = this.m.geometry.attributes; g.iA.array.set([sh[0], sh[1], sh[2]], 0); g.iB.array.set([pa[0], pa[1], pa[2]], 0); g.iA.needsUpdate = g.iB.needsUpdate = true; return this; }
  put() { this.m.position.set(this.x, this.y, this.z); this.m.rotation.y = this.yaw; }
  go(path, sp = 1.5) { this.path = path; this.len = lengthOf(path); this.s = 0; this.sp = sp; }
  /** walk after somebody by stepping where they stepped, so corners and railings look after themselves */
  follow(p, dt, gap = 1.9) {
    const C = this.crumbs, l = C[C.length - 1]; if (!l || Math.hypot(p.x - l[0], p.z - l[1]) > .45) C.push([p.x, p.z]); if (C.length > 400) C.shift(); const d = Math.hypot(p.x - this.x, p.z - this.z); let want = 0;
    if (d > gap && C.length) { let i = 0; while (C.length > 1 && Math.hypot(C[0][0] - this.x, C[0][1] - this.z) < .5) C.shift(); const q = C[i], dx = q[0] - this.x, dz = q[1] - this.z, L = Math.hypot(dx, dz); want = clamp((d - gap) * 1.6 + .8, 0, 7.6); if (L > .05) { this.v = damp(this.v, want, 7, dt); const k = Math.min(1, this.v * dt / L); this.x += dx * k; this.z += dz * k; this.turn(Math.atan2(dx, dz), dt); } } else { this.v = damp(this.v, 0, 9, dt); if (this.v < .3) { this.turn(Math.atan2(p.x - this.x, p.z - this.z), dt, 4); if (C.length > 6) C.splice(0, C.length - 6); } }
  }
  turn(a, dt, k = 8) { this.yaw += angDiff(this.yaw, a) * Math.min(1, dt * k); }
  step(dt) {
    if (this.path) { this.v = damp(this.v, this.s < this.len ? this.sp : 0, 6, dt); this.s += this.v * dt; const [x, z, a] = along(this.path, this.s); this.x = x; this.z = z; if (this.s < this.len) this.turn(a, dt, 7); else if (this.v < .1) { this.path = null; this.onEnd?.(); } }
    else { if (this.v && !this.crumbs.length) this.v = this.v < .1 ? 0 : damp(this.v, 0, 9, dt); /* sent somewhere, and then told to stop: the legs stop too */ if (this.face !== null) this.turn(this.face, dt, 6); }
    if (!this.fixY) this.y = damp(this.y, ground(this.x, this.z), 14, dt); const amp = this.v > .15 ? .35 + Math.min(1.1, this.v / 3.4) * .75 : .06; if (Math.abs(amp - this.amp) > .01) { this.amp = amp; this.m.walk(amp); } this.put();
  }
  off() { this.scene.remove(this.m); this.m.geometry.dispose(); }
}

// ---- things you can pick up, put down or chase
const T = THINGS; export const KINDS = Object.keys(T); const cache = {}; export const geoOf = k => cache[k] ||= (() => { const g = new GB(); (T[k] || T.box)(g); return g.build(); })();
const glowMat = c => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true, uniforms: { uTime: U.uTime, c: { value: new THREE.Vector3(...c) }, k: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uTime,k;uniform vec3 c;varying vec2 v;void main(){float r=length(v);float q=smoothstep(.55,.62,r)*smoothstep(.72,.65,r)+.35*smoothstep(.62,.0,r)*(.7+.3*sin(uTime*3.));gl_FragColor=vec4(c*q*k,1.);}' });
const disc = new THREE.CircleGeometry(.75, 28).rotateX(-Math.PI / 2);
/** one thing lying in the street. kind 'get' floats and turns, 'put' is an empty place for something */
export class Prop {
  constructor(scene, mat, what, x, z, put = false, y = null) { this.scene = scene; this.what = what; this.x = x; this.z = z; this.y = y ?? ground(x, z); this.put = put; this.t = Math.random() * 6; this.go = 0; this.k = put ? 0 : 1; this.m = new THREE.Mesh(geoOf(what), mat); this.live = /cat|dog/.test(what); this.g = new THREE.Mesh(disc, glowMat(put ? [.1, .8, 1.2] : [1.3, .85, .15])); this.g.layers.set(1); this.g.renderOrder = 6; this.g.position.set(x, this.y + .035, z); this.m.position.set(x, this.y, z); this.m.visible = !put; this.m.rotation.y = this.t; scene.add(this.m, this.g); }
  take() { if (!this.go) this.go = 1e-3; }
  /** put the thing down here */
  set() { this.done = 1; this.m.visible = true; this.k = 0; }
  step(dt, to) {
    this.t += dt; if (this.go) { this.go = Math.min(1, this.go + dt * 2.6); const e = this.go * this.go * (3 - 2 * this.go); this.m.position.set(lerp(this.x, to.x, e), lerp(this.y, to.y + 1.0, e) + Math.sin(e * Math.PI) * .5, lerp(this.z, to.z, e)); this.m.scale.setScalar(1 - e * .85); this.m.rotation.y += dt * 9; this.g.material.uniforms.k.value = 1 - e; if (this.go >= 1) { this.off(); return false; } return true; }
    if (this.put) { if (this.done) { this.k = damp(this.k, 1, 9, dt); this.m.scale.setScalar(Math.max(.01, this.k)); this.g.material.uniforms.k.value = Math.max(0, 1 - this.k); } } else if (this.live) { this.m.scale.y = 1 + Math.sin(this.t * 2) * .03; this.m.rotation.y += angDiff(this.m.rotation.y, Math.atan2(to.x - this.x, to.z - this.z)) * Math.min(1, dt * 2.5); } else { this.m.position.y = this.y + .12 + Math.sin(this.t * 2) * .06; this.m.rotation.y += dt * 1.1; } return true;
  }
  off() { this.scene.remove(this.m, this.g); this.g.material.dispose(); this.gone = 1; }
}
/** something that has got away and is not stopping */
export class Runaway {
  constructor(scene, mat, what, path, sp) { this.scene = scene; this.what = what; this.path = path; this.len = lengthOf(path); this.sp = sp; this.v = 0; this.s = 0; this.t = 0; [this.x, this.z, this.yaw] = along(path, 0); this.y = ground(this.x, this.z); this.m = new THREE.Mesh(geoOf(what), mat); scene.add(this.m); this.put(); }
  put() { const hop = this.what === 'balloon' ? .5 + Math.sin(this.t * 1.7) * .3 : this.what.includes('dog') || this.what.includes('cat') ? Math.abs(Math.sin(this.t * 9)) * .07 * Math.min(1, this.v / 3) : 0; this.m.position.set(this.x, this.y + hop, this.z); this.m.rotation.set(this.what === 'balloon' ? Math.sin(this.t * 2) * .12 : 0, this.yaw, this.what === 'trolley' ? Math.sin(this.t * 13) * .015 : 0); }
  /** keeps ahead of you, but not by much, and tires */
  step(dt, me) { this.t += dt; const d = Math.hypot(me.x - this.x, me.z - this.z), tired = clamp(1 - this.t / 70, .45, 1), v = this.s >= this.len - .5 ? 0 : this.sp * tired * (d < 7 ? 1.12 : d < 16 ? 1 : d < 40 ? .62 : .12); this.v = damp(this.v, v, 3, dt); this.s += this.v * dt; const [x, z, a] = along(this.path, this.s); this.x = x; this.z = z; this.yaw += angDiff(this.yaw, a) * Math.min(1, dt * 7); this.y = damp(this.y, ground(x, z), 12, dt); this.put(); return d; }
  off() { this.scene.remove(this.m); }
}
/** a lit arch to ride through */
export class Gate {
  constructor(scene, mat, x, z, yaw, last) { this.scene = scene; this.x = x; this.z = z; this.yaw = yaw; this.k = 0; this.on = 0; const k = last ? 'gateL' : 'gate'; const g = cache[k] ||= (() => { const g = new GB(), c = col(last ? '#ffd31c' : '#46e0ff'), d = col('#1a1d28'); for (const s of [-1, 1]) { g.cube(s * 2.7, 1.5, 0, .16, 3, .16, d); g.cube(s * 2.7, 1.5, .095, .06, 2.9, .02, c, 3); g.cube(s * 2.7, 1.5, -.095, .06, 2.9, .02, c, 3); g.cube(s * 2.7, .06, 0, .6, .12, .6, d); } g.cube(0, 3.06, 0, 5.6, .16, .16, d); for (const z of [-.095, .095]) g.cube(0, 3.06, z, 5.3, .06, .02, c, 3); if (last) for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) g.cube(-2.2 + i * .4, 2.75 - j * .22, 0, .4, .22, .03, col((i + j) % 2 ? '#17181c' : '#fff'), .4); return g.build(); })(); this.m = new THREE.Mesh(g, mat); this.m.position.set(x, heightAt(x, z), z); this.m.rotation.y = yaw; scene.add(this.m); }
  step(dt, want) { this.k = damp(this.k, want, 7, dt); this.m.scale.set(1, Math.max(.02, this.k), 1); this.m.visible = this.k > .03; }
  off() { this.scene.remove(this.m); }
}

const spriteTex = (t, bg, fg) => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#1b1413'; g.beginPath(); g.arc(48, 42, 40, 0, TAU); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(48, 42, 34, 0, TAU); g.fill(); g.beginPath(); g.moveTo(36, 74); g.lineTo(60, 74); g.lineTo(48, 92); g.fill(); g.fillStyle = fg; g.font = '900 52px GR, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 48, 45); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; };
/** the little signs over people's heads, and the light on the spot you are heading for */
export class Signs {
  constructor(scene) {
    const mk = t => new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }); this.mt = { ask: mk(spriteTex('!', '#ffd31c', '#1f1613')), to: mk(spriteTex('?', '#46e0ff', '#1f1613')), heart: mk(spriteTex('\u2665', '#ff6a9a', '#fff4f0')) }; this.pool = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(this.mt.ask); s.visible = false; s.layers.set(1); s.renderOrder = 8; scene.add(s); return s; }); this.n = 0;
    const sh = f => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime }, vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `uniform float uTime;varying vec2 v;varying vec3 w;const vec3 c=vec3(.12,.85,1.15);${f}` });
    this.b = new THREE.Group(); const r = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true).translate(0, .5, 0), wall = new THREE.Mesh(r, sh('void main(){float s=.6+.4*sin(v.x*50.+uTime*2.);gl_FragColor=vec4(c*pow(max(1.-v.y,0.),2.2)*s*1.2,1.);}')); wall.scale.y = .9; this.beam = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 60, 12, 1, true).translate(0, 30, 0), sh('void main(){float d=length(w-cameraPosition);gl_FragColor=vec4(c*pow(max(1.-v.y,0.),1.6)*smoothstep(8.,50.,d)*.5,1.);}')); this.b.add(wall, this.beam); this.b.traverse(o => { o.layers.set(1); o.renderOrder = 6; }); this.b.visible = false; scene.add(this.b);
  }
  begin() { this.n = 0; }
  add(x, y, z, k, t) { const s = this.pool[this.n]; if (!s) return; this.n++; s.visible = true; s.material = this.mt[k]; s.position.set(x, y + .06 + Math.sin(t * 2.4 + x) * .05, z); s.scale.setScalar(.36); }
  end() { for (let i = this.n; i < this.pool.length; i++) this.pool[i].visible = false; }
  mark(x, y, z, r, inside) { this.b.visible = true; this.b.position.set(x, y, z); this.b.scale.set(r, 1, r); this.beam.visible = !inside; this.beam.scale.set(1 / r, 1, 1 / r); }
  hide() { this.b.visible = false; }
}

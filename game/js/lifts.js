// Lifts you walk into. Doors slide open when you come near, the cabin travels, and you walk out where it stops.
import { THREE, GB, col, clamp, lerp, damp, smooth, angDiff } from './core.js';
import { U } from './render.js';

const PI = Math.PI, HW = .5, DH = 2.18, RIDE = 3; // half a doorway, its height, and the layer that is all you see between floors
const cabMat = o => new THREE.ShaderMaterial({ side: THREE.FrontSide, uniforms: { uTime: U.uTime, uS: { value: 0 }, uA: { value: new THREE.Color('#14dcff') }, uB: { value: new THREE.Color('#ff1f9e') } }, ...o,
  vertexShader: `attribute vec4 aCol; attribute vec2 aX; varying vec3 vP,vN,vV; varying vec4 vC; flat varying float vK; void main(){ mat4 m=modelMatrix;
    #ifdef USE_INSTANCING
    m=m*instanceMatrix;
    #endif
    vP=position; vN=normal; vC=aCol; vK=aX.x; vec4 w=m*vec4(position,1.); vV=transpose(mat3(m))*(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float uTime,uS; uniform vec3 uA,uB; varying vec3 vP,vN,vV; varying vec4 vC; flat varying float vK; void main(){ vec3 n=normalize(vN),v=normalize(vV),a=vC.rgb; float F=pow(1.-max(dot(n,v),0.),3.);
    float up=clamp(vP.y/2.3,0.,1.); vec3 L=vec3(.10,.11,.15)+vec3(.55,.6,.72)*(.12+.42*up*up)*(.6+.4*abs(n.y))+uA*.16*pow(max(1.-up,0.),2.)+uB*.14*up*up; vec3 c=a*L; vec3 r=reflect(-v,n);
    if(vK>.5&&vK<1.5){ c+=(uA*.4*exp(-abs(r.y+.35)*7.)+uB*.35*exp(-abs(r.y-.4)*7.)+vec3(.5,.55,.65)*exp(-abs(r.x*.8+r.y*.35)*6.)*.2)*(.16+.84*F); }
    float e=vC.a; if(vK>8.5){ float q=fract(vP.y*.42+uS); e*=.12+smoothstep(.0,.08,q)*smoothstep(.34,.12,q)*1.5; }
    gl_FragColor=vec4(c*mix(1.,.3,min(e,1.))+a*e,1.); }` });
const C = c => typeof c === 'string' ? col(c) : c, SH = [1, 0];
function leafGeo() { const g = new GB(); g.cube(.5, DH / 2, 0, 1, DH, .036, C('#8d97a8'), 0, SH); for (const s of [-1, 1]) { g.cube(.045, DH / 2, s * .02, .03, DH - .1, .008, C('#14dcff'), 2.4, [0, 0]); for (const y of [.62, 1.5]) g.cube(.54, y, s * .02, .8, .012, .006, C('#ff1f9e'), 1.4, [0, 0]); g.cube(.54, 1.06, s * .02, .72, .74, .004, C('#5a6478'), 0, SH); } return g.build(); }
function cabin(W, L, glass) { // looking out of the doors is +z; the floor is y 0; the doors are at z 0
  const g = new GB(), b = (x, y, z, sx, sy, sz, c, e = 0, k = 0) => g.cube(x, y + sy / 2, z, sx, sy, sz, C(c), e, [k, 0]), z0 = -.2, z1 = z0 - L, zm = (z0 + z1) / 2, T = 2.42, dk = '#222838', st = '#6f7a8e', A = '#14dcff', B = '#ff1f9e';
  b(0, -.02, zm, W + .06, .05, L + .06, dk, 0, 1); for (const [x, z, sx, sz] of [[0, z1 + .07, W - .1, .025], [-W / 2 + .07, zm, .025, L - .12], [W / 2 - .07, zm, .025, L - .12]]) b(x, .03, z, sx, .008, sz, A, 2.6);
  b(0, T, zm, W + .06, .08, L + .06, dk); b(0, T - .02, zm, W * .56, .02, L * .56, '#eaf4ff', 2.4); for (const s of [-1, 1]) { b(s * (W / 2 - .06), T - .025, zm, .025, .02, L - .1, B, 3); b(0, T - .025, zm + s * (L / 2 - .06), W - .12, .02, .025, B, 3); }
  for (const s of [-1, 1]) { b(s * (W / 2 + HW) / 2, 0, z0 + .015, W / 2 - HW, T, .03, st, 0, 1); b(s * (HW + .02), 0, z0 - .004, .022, DH, .012, A, 2.6); } b(0, DH, z0 + .015, HW * 2, T - DH, .03, st, 0, 1); b(0, DH + .005, z0 - .004, 1.06, .02, .012, A, 2.6);
  if (glass) { for (const x of [-1, 1]) for (const z of [z0 - .02, z1 + .02]) b(x * (W / 2 - .01), 0, z, .05, T, .05, '#c9d2dc', 0, 1); for (const s of [-1, 1]) { b(s * (W / 2 - .03), .96, zm, .03, .035, L - .06, '#c9a46a', 0, 1); b(s * W / 2, 0, zm, .03, .1, L, st, 0, 1); } b(0, .96, z1 + .05, W - .06, .035, .03, '#c9a46a', 0, 1); b(0, 0, z1, W, .1, .03, st, 0, 1); }
  else { for (const s of [-1, 1]) { b(s * (W / 2 + .012), 0, zm, .024, T, L, st, 0, 1); b(s * (W / 2 - .045), .94, zm, .03, .04, L - .24, '#c9a46a', 0, 1); for (const z of [z1 + .16, z0 - .16]) b(s * (W / 2 - .004), .12, z, .012, T - .24, .07, z < zm ? B : A, 2.8, 9); } b(0, 0, z1 - .012, W, T, .024, st, 0, 1); b(0, .94, z1 + .045, W - .1, .04, .03, '#c9a46a', 0, 1); b(0, 1.12, z1 + .006, W * .72, 1.0, .01, '#aab6cc', 0, 1); for (const x of [-W * .38, W * .38]) b(x, .12, z1 + .006, .05, T - .24, .012, x < 0 ? A : B, 2.8, 9); }
  { const x = W / 2 - .012, z = z0 - .34; b(x, .92, z, .02, .72, .2, '#0c1018'); for (let i = 0; i < 12; i++) b(x - .012, 1.0 + (i >> 1) * .1, z - .045 + (i & 1) * .09, .008, .055, .055, i % 5 ? '#bfe9ff' : '#ffb35a', 1.5); }
  return g.build();
}
const numOf = no => /^B\d/.test(no) ? -parseInt(no.slice(1)) : /^\d+/.test(no) ? parseInt(no) : no === 'Roof' ? 99 : 1;

export class Lifts {
  constructor({ scene, inner, foot, snd, S, cam, hub }) {
    Object.assign(this, { scene, inner, foot, snd, S, cam, hub }); this.mat = cabMat(); this.leaf = leafGeo(); this.land = new THREE.InstancedMesh(this.leaf, this.mat, 96); this.land.frustumCulled = false; this.land.count = 0; this.land.layers.set(1); scene.add(this.land);
    const cv = this.cv = document.createElement('canvas'); cv.width = 160; cv.height = 64; this.g = cv.getContext('2d'); this.tex = new THREE.CanvasTexture(cv); this.tex.colorSpace = THREE.SRGBColorSpace; const dm = new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }); dm.color.setScalar(1.5);
    this.box = this.car(1.5, 1.4, 0, dm); this.sky = this.car(1.96, 1.76, 1, dm); this.cars = [this.box, this.sky]; this.sign = new THREE.Mesh(new THREE.PlaneGeometry(.44, .176), dm); this.sign.layers.set(1); this.sign.visible = false; scene.add(this.sign); this.dark = false; this.M = new THREE.Matrix4(); this.shown = '';
    if (hub) { this.sky.home = hub.floors.map(F => F.hall); }
  }
  car(W, L, glass, dm) {
    const g = new THREE.Group(), body = new THREE.Mesh(cabin(W, L, glass), this.mat), a = new THREE.Mesh(this.leaf, this.mat), b = new THREE.Mesh(this.leaf, this.mat), d = new THREE.Mesh(new THREE.PlaneGeometry(.3, .12), dm); d.position.set(-(HW + Math.min(.24, (W / 2 - HW) / 2 + .02)), 1.62, -.226); d.rotation.y = PI; if (!glass) d.scale.setScalar(.72); g.add(body, a, b, d); let gl = null;
    if (glass) { const q = new GB(), z0 = -.22, z1 = -.2 - L, x = W / 2, w = [1, 1, 1]; for (const s of [-1, 1]) q.quad([s * x, .1, z0], [s * x, .1, z1], [s * x, 2.42, z1], [s * x, 2.42, z0], undefined, w); q.quad([-x, .1, z1], [x, .1, z1], [x, 2.42, z1], [-x, 2.42, z1], undefined, w); gl = new THREE.Mesh(q.build(), new THREE.MeshBasicMaterial({ color: '#7fd8ff', transparent: true, opacity: .07, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false })); gl.renderOrder = 5; g.add(gl); }
    g.traverse(o => { if (o.isMesh) { o.layers.set(1); o.layers.enable(RIDE); o.frustumCulled = false; } }); g.visible = false; this.scene.add(g);
    const room = { key: 'lift', lift: 1, H: 2.4, w: W, D: L, rect: [0, 0, 0, 0], fy: 0, up: 1, b: null, fronts: [], vi: [], built: { boxes: [], acts: [], doors: [], people: [], cats: [], steam: [], bays: [], mat: null } }, c = { g, leaves: [a, b], W, L, glass, room, bay: null, o: 0, wait: 0, y: 0, ride: null, hold: 0, told: false, idle: 6 }; room.car = c; c.door = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1, hw: 0, in: room, out: null }; room.built.acts.push({ id: 'panel', x: 0, z: 0, r: 3, R: room }); return c;
  }
  /** park a cabin behind a doorway */
  put(c, bay, y = bay.R.fy) { c.bay = bay; c.y = y; const R = c.room; R.b = bay.R.b; R.up = bay.R.up; R.no = bay.R.no; R.nx = bay.nx; R.nz = bay.nz; R.tx = bay.tx; R.tz = bay.tz; R.yaw = bay.yaw; const w = (s, n) => [bay.x + bay.tx * s + bay.nx * n, bay.z + bay.tz * s + bay.nz * n], p = w(-c.W / 2, -.2), q = w(c.W / 2, -.2 - c.L); R.rect = [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]; R.cx = (p[0] + q[0]) / 2; R.cz = (p[1] + q[1]) / 2; R.x = R.cx; R.z = R.cz; R.built.mat = bay.R.built?.mat || R.built.mat; Object.assign(c.door, { tx: bay.tx, tz: bay.tz, nx: bay.nx, nz: bay.nz, out: bay.R }); [c.door.x, c.door.z] = w(0, -.16); Object.assign(R.built.acts[0], { x: R.cx, z: R.cz }); this.lift(c, y); }
  lift(c, y) { c.y = y; c.room.fy = y; c.g.position.set(c.bay.x, y, c.bay.z); c.g.rotation.y = c.bay.yaw; c.g.updateMatrixWorld(true); }
  bays(R) { return this.inner.build(R).bays; }
  /** the bay in the room you are in that you are walking up to */
  near() { const f = this.foot, R = f.room; if (!this.S.foot || !R?.built || R.lift) return null; let b = null, bd = 2.5; for (const q of R.built.bays || []) { const dx = f.x - q.x, dz = f.z - q.z, n = dx * q.nx + dz * q.nz, d = Math.hypot(dx, dz); if (n > -.35 && d < bd) { bd = d; b = q; } } return b; }
  get inside() { return this.foot.room?.lift && this.S.foot ? this.foot.room.car : null; }
  /** go. stop = { no, room, floor } */
  go(stop) { const c = this.inside; if (!c || c.ride) return false; c.ride = { stop, p: 0, t: 0, from: c.bay, n0: numOf(c.bay.R.no || '1F'), n1: numOf(stop.no) }; return true; }
  show(t) { if (t === this.shown) return; this.shown = t; const { g, cv } = this; g.fillStyle = '#05070d'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#ffb35a'; g.font = '700 44px ui-monospace, Menlo, Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, cv.width / 2, 35, cv.width - 12); this.tex.needsUpdate = true; }
  label(n) { if (this.foot.room?.b?.ship) return n > 12.5 ? 'TOWER' : 'DECK ' + Math.max(1, Math.round(n)); return n < .5 ? 'B' + Math.max(1, Math.round(-n)) : Math.abs(n - 99) < .01 ? 'RF' : Math.max(1, Math.round(n)) + 'F'; }
  step(dt) {
    const f = this.foot, want = this.near(), me = this.inside; let dark = false, sign = null;
    for (const c of this.cars) {
      const W = want && !!want.glass === !!c.glass ? want : null, r = c.ride, mine = me === c; let open = false;
      if (mine && !r) { open = true; const dx = f.x - c.door.x, dz = f.z - c.door.z, n = -(dx * c.bay.nx + dz * c.bay.nz); if (!c.told && c.o > .98 && n > .5) { c.told = true; this.onPanel?.(c); } }
      else if (!mine) c.told = false;
      if (W && !mine && !r) { if (c.bay === W && !(c.go > 0)) { if (c.wait > 0) { c.wait -= dt; this.show(this.label(numOf(W.R.no || '1F')) + (c.wait > .35 ? ' ▼' : '')); if (c.wait <= 0) this.snd.lift?.(); } else open = true; } else if (c.o <= .001) { if (!c.glass) { this.put(c, W); c.wait = .75; } else if (!c.bay) { this.put(c, W); c.wait = .2; } else if (c.to !== W) c.to = W; } }
      if (c.glass && !mine) this.fetch(c, dt, W);
      // somebody in the doorway keeps it open
      if (!open && c.o > 0 && c.bay && this.S.foot) { const dx = f.x - c.door.x, dz = f.z - c.door.z; if (Math.abs(dx * c.bay.nx + dz * c.bay.nz) < .34 && Math.abs(dx * c.bay.tx + dz * c.bay.tz) < .6 && Math.abs(f.y - c.y) < 1) open = true; }
      if (r) open = this.travel(c, r, dt); c.v = damp(c.v || 0, open ? 1 : -1, 9, dt); if (open && c.v < 0) c.v = 0; const o0 = c.o; c.o = clamp(c.o + c.v * dt * 1.45, 0, 1); if (o0 === 0 && c.o > 0 || o0 === 1 && c.o < 1) this.snd.slide?.();
      c.door.hw = c.o > .62 ? HW : 0; c.g.visible = !!c.bay && (c.glass ? (this.inner.inHub || c.near) : (c.o > 0 || mine)); if (c.g.visible) this.leaves(c.o, -.165, c.leaves);
      if (mine && r?.p === 1 && !c.glass) dark = true; if (c.bay && !sign && (mine || W && c.bay)) sign = mine ? null : W;
    }
    // every other doorway in sight stays shut
    let n = 0; for (const R of this.inner.live) for (const b of R.built?.bays || []) { if (n > 94) break; const c = b.glass ? this.sky : this.box, o = c.bay === b && !(c.go > 0) ? c.o : 0, e = o * o * (3 - 2 * o), w = lerp(.5, .24, e); for (const s of [-1, 1]) { const x0 = s * HW * e, i = n++; this.M.set(b.tx * s * w, 0, b.nx * s, b.x + b.tx * x0 - b.nx * .12, 0, 1, 0, R.fy + .005, b.tz * s * w, 0, b.nz * s, b.z + b.tz * x0 - b.nz * .12, 0, 0, 0, 1); this.land.setMatrixAt(i, this.M); } } this.land.count = n; this.land.instanceMatrix.needsUpdate = true;
    this.sign.visible = !!sign; if (sign) { this.sign.position.set(sign.x + sign.nx * .012, sign.R.fy + 2.42, sign.z + sign.nz * .012); this.sign.rotation.y = sign.yaw; }
    if (me) me.room.no = me.ride?.p === 1 ? this.shown.replace(/ .*/, '') : me.bay.R.no || '1F';
    if (dark !== this.dark) { this.dark = dark; if (dark) this.cam.layers.set(RIDE); else { this.cam.layers.set(0); this.cam.layers.enable(1); } }
  }
  leaves(o, z, L) { const e = o * o * (3 - 2 * o), w = lerp(.5, .24, e); L.forEach((m, i) => { const s = i ? 1 : -1; m.position.set(s * HW * e, .005, z); m.rotation.y = i ? 0 : PI; m.scale.set(w, 1, 1); }); }
  /** the glass lift comes to whoever is waiting, and otherwise goes about its evening */
  fetch(c, dt, W) {
    if (!this.inner.inHub) { c.near = false; return; } if (!c.bay) { const b = this.bays(this.sky.home[2])?.find(q => q.glass); if (b) this.put(c, b); return; }
    if (!W && c.o <= .001 && !(c.go > 0) && (c.idle -= dt) < 0) { c.idle = 7 + Math.random() * 8; const h = this.sky.home, b = this.bays(h[Math.random() * h.length | 0])?.find(q => q.glass); if (b && b !== c.bay) c.to = b; }
    if (!c.to) return; if (!(c.go > 0)) { if (c.o > .001) return; c.go = 1e-6; c.y0 = c.y; c.T = 1.1 + Math.abs(c.to.R.fy - c.y) / 3.4; } c.go += dt; const k = Math.min(1, c.go / c.T), y = lerp(c.y0, c.to.R.fy, k * k * k * (k * (k * 6 - 15) + 10)); this.lift(c, y); if (W) this.show(this.label(1 + (y - this.sky.home[0].fy) / 5.2 > 5.5 ? 99 : 1 + (y - this.sky.home[0].fy) / 5.2) + (c.to.R.fy > c.y0 ? ' ▲' : ' ▼')); if (k >= 1) { this.put(c, c.to); c.to = null; c.go = 0; c.wait = 0; if (W) this.snd.lift?.(); }
  }
  /** returns whether the doors should be open */
  travel(c, r, dt) {
    const up = r.n1 > r.n0; r.t += dt; if (r.p === 0) { if (r.t < .25) return true; if (c.o > .6 && (r.w = r.w || 0) < 6 && this.waiting?.(c)) { r.w += dt; return true; } if (c.o > 0) return false; r.p = 1; r.t = 0; const to = r.stop.room; if (c.glass) { r.to = this.bays(to).find(q => q.glass); r.y0 = c.y; r.y1 = to.fy; r.T = 1.6 + Math.abs(r.y1 - r.y0) / 2.7; } else r.T = clamp(2 + .3 * Math.abs(Math.min(r.n1, r.n0 + 30) - r.n0), 2.6, 8.5); this.snd.motor?.(r.T, up); return false; }
    if (r.p === 1) { const k = clamp(r.t / r.T, 0, 1), e = k * k * k * (k * (k * 6 - 15) + 10), v = 30 * k * k * (k - 1) * (k - 1) / r.T, top = r.n1 >= 99 ? r.stop.top || r.n0 + 1 : r.n1, bot = r.n0 >= 99 ? r.stop.top || r.n1 + 1 : r.n0; this.show((k > .985 ? this.label(r.n1) : this.label(lerp(bot, top, e))) + (k > .985 ? '' : up ? ' ▲' : ' ▼')); this.mat.uniforms.uS.value += (up ? 1 : -1) * v * dt * Math.min(9, 1.4 + Math.abs(top - bot) * .75); this.shake = v * .002;
      if (c.glass) this.lift(c, lerp(r.y0, r.y1, e)); else if (!r.moved && !r.stop.room.built && k < .5) this.inner.ahead(r.stop.room, 'lifted'); /* a piece of the room a frame, so that nothing stops when it gets there */ else if (k > .5 && !r.moved) { r.moved = 1; this.swap(c, r.stop); }
      if (k >= 1) { if (c.glass) this.put(c, r.to); r.p = 2; r.t = 0; this.snd.lift?.(); this.onArrive?.(r.stop, c); } return false; }
    if (r.t > .3) { c.ride = null; this.shake = 0; } return true;
  }
  /** nobody can see out, so this is when the cabin changes shafts. you, the camera and it all turn together */
  swap(c, stop) { const f = this.foot, a = c.bay; this.onSwap?.(stop); const l = this.bays(stop.room), b = l.find(q => !q.glass) || l[0], dx = f.x - a.x, dz = f.z - a.z, s = dx * a.tx + dz * a.tz, n = dx * a.nx + dz * a.nz, dy = b.yaw - a.yaw; this.put(c, b); f.x = b.x + b.tx * s + b.nx * n; f.z = b.z + b.tz * s + b.nz * n; f.h += dy; f.yaw += dy; f.va += dy; f.y = c.y; }
}

// Off a roof, or out of a helicopter: a wing suit first, then a parachute. foot.air is set for as long as you're up there, and foot.step and foot.camera hand over to it.
// W dives, S holds you up, A and D turn, Space opens it. If you leave it too late it opens by itself. A lit ring picks a place to come down and pays for how close you get.
import { THREE, GB, M, col, mul, clamp, lerp, damp, angDiff, rng } from './core.js';
import { heightAt, kerbAt, solidsNear, rayClear, PROM, RIVER, PADS, afoot } from './plan.js';
import { act, base, snap, ACTS } from './acts.js';
import { under, dry } from './drive.js';
import { floorsOf } from './upstairs.js';
import { Interiors } from './interiors.js';
import { open } from './guns.js';
import { CITY } from './where.js';

const { sin, cos, hypot: hyp, PI, abs, min, max, exp } = Math, LOW = 7, TINT = { taipei: ['#e8392c', '#f6ecd6', '#ff2a9a'], seoul: ['#1f6fe0', '#f0f2f4', '#19e0ff'], shanghai: ['#f2b32a', '#25304a', '#ffb01f'] }[CITY];
// ================= what it looks like =================
/** nine cells bent into an arc, a lit strip along the front, and the lines down to your shoulders */
function canopy(gold) {
  const g = new GB(), a = col(gold ? '#ffc437' : TINT[0]), b = col(gold ? '#1c1a1a' : TINT[1]), n = col(TINT[2]), N = 36, W = .72, R = 6.1, pr = [[1.3, .04], [1.22, .24], [.8, .42], [.1, .38], [-.7, .2], [-1.35, 0]], at = (i, z, y) => { const t = lerp(-W, W, i / N), k = R + y * (1 - .5 * t * t) + sin((i % 4) / 4 * PI) * .13 * (y > .02 ? 1 : .35), s = 1 - .28 * (t / W) ** 4; return [sin(t) * k, cos(t) * k, z * s]; };
  for (let i = 0; i < N; i++) { const cell = i >> 2, c = cell === 4 ? b : cell % 2 ? mul(a, .82) : a, d = mul(c, .5); for (let j = 0; j < 5; j++) { const [z0, y0] = pr[j], [z1, y1] = pr[j + 1]; g.quad(at(i, z0, y0), at(i + 1, z0, y0), at(i + 1, z1, y1), at(i, z1, y1), undefined, j ? c : mul(n, .5), j ? .26 : 1.7); } g.quad(at(i, 1.3, .04), at(i, -1.35, 0), at(i + 1, -1.35, 0), at(i + 1, 1.3, .04), undefined, d, .2); g.quad(at(i, -1.35, .035), at(i + 1, -1.35, .035), at(i + 1, -1.35, -.035), at(i, -1.35, -.035), undefined, n, 2.2); }
  const L = [[-.2, 0], [.2, 0]], k = col('#c9ccd2'); for (const i of [0, 4, 8, 12, 24, 28, 32, 36]) for (const z of [1, .1, -1]) { const p = at(i, z, 0), s = L[i < 18 ? 0 : 1]; g.limb([s[0], 0, z * .06], p, .006, .006, k, .25, [0, 2], 3); } return g.build();
}
/** cloth from your wrists to your ankles, in your own space, arms out */
function wing(far) {
  const g = new GB(), c = col(far ? '#3a2a12' : '#20242e'), n = col(far ? '#ffc23a' : TINT[2]), two = (p, q, r, s, k, e) => { g.quad(p, q, r, s, undefined, k, e); g.quad(s, r, q, p, undefined, k, e); }; for (const s of [-1, 1]) { const w = [s * .74, 1.36, -.03], u = [s * .2, 1.42, -.07], h = [s * .17, .92, -.07], f = [s * .15, .14, -.05]; two(u, w, f, h, c, .05); two(w, [w[0], w[1] - .035, w[2]], [f[0], f[1] - .03, f[2]], f, n, 2.4); } two([-.17, .9, -.07], [.17, .9, -.07], [.15, .16, -.05], [-.15, .16, -.05], c, .05); return g.build();
}
function ring() { const g = new GB(), n = col(TINT[2]), w = col('#fff6dc'); for (const [r0, r1, c] of [[0, .35, w], [1.3, 1.55, n], [3.6, 3.9, n], [7.8, 8.05, n]]) for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2, b = (i + 1) / 40 * PI * 2; g.quad([sin(a) * r0, 0, cos(a) * r0], [sin(a) * r1, 0, cos(a) * r1], [sin(b) * r1, 0, cos(b) * r1], [sin(b) * r0, 0, cos(b) * r0], undefined, c, 2.6); } return g.build(); }

export class Chute {
  /** c: S ui snd scene cam mats walk rider drive inner jobs city money help record weather */
  constructor(c) { Object.assign(this, c); this.f = this.walk.foot; this.f.chute = this; this.old = []; this.c = new THREE.Vector3(); this.p = new THREE.Vector3(); }
  get on() { return !!this.f.air; }
  mesh(k) { const M1 = this.g ||= {}; return M1[k] ||= { canopy, wing, ring }[k](k === 'canopy' ? this.gold : this.far2); }
  /** what you get for finding things: see hunt.js */
  better(gold, far) { if (gold && !this.gold) { this.gold = 1; if (this.g) delete this.g.canopy; } if (far && !this.far2) { this.far2 = 1; if (this.g) delete this.g.wing; this.w?.parent?.remove(this.w); this.w = null; } }
  // ================= going =================
  /** walking on top of a building where there's no roof garden: what's under your feet, and what's over the edge */
  tread(dt) {
    const f = this.f, U = under(f.x, f.z, f.y + .1), h = max(U.h, 0), q = f.y - h; if (q > LOW) { this.go(f.va, max(2, f.v), .6); return; }
    if (q > .3) { f.vy = (f.vy || 0) + 13 * dt; f.y = max(h, f.y - f.vy * dt); if (f.y > h) return; if (f.vy > 4) { act(f.m, 'landed'); f.dip = .14; this.snd.thud?.(.5); } } f.vy = 0; const R = (U.b?.n || U.b?.hub) && this.roofOf(f.x, f.z, h); if (R && f.x > R.R.rect[0] + .2 && f.x < R.R.rect[2] - .2 && f.z > R.R.rect[1] + .2 && f.z < R.R.rect[3] - .2) { this.inner.show?.(R.R, 0); if (R.fl) this.inner.floor = R.fl; f.enter(R.R); f.y = R.R.fy; f.resolve(); return; } f.y = h; f.top = U.b?.n || h > 2.5 ? h : 0;
  }
  /** a roof with an edge in front of you: { x, z, a, drop } */
  edge() {
    const f = this.f, R = f.room; if (!this.S.foot || f.y < 5 || f.lp || f.air || f.on2) return null; let q; if (f.top && !R) { const s = solidsNear(f.x, f.z).find(s => s.b && abs(s.h - f.y) < .3 && f.x > s.x0 && f.x < s.x1 && f.z > s.z0 && f.z < s.z1); if (!s) return null; q = [s.x0, s.z0, s.x1, s.z1]; } else if (R?.open && ['roof', 'helipad', 'sky'].includes(R.key)) q = R.rect; else return null; let b = null, bd = 1.5; for (const [d, a] of [[f.x - q[0], -PI / 2], [q[2] - f.x, PI / 2], [f.z - q[1], PI], [q[3] - f.z, 0]]) if (d < bd && abs(angDiff(f.h, a)) < 1.1) { bd = d; b = a; } if (b === null) return null;
    const x = f.x + sin(b) * (bd + 1.6), z = f.z + cos(b) * (bd + 1.6), U = solidsNear(x, z).find(s => s.b?.n && !s.b.hub && s.h > f.y + .4 && x > s.x0 + .3 && x < s.x1 - .3 && z > s.z0 + .3 && z < s.z1 - .3); if (U) return U.h - f.y < 3.5 ? { x, z, a: b, up: U.h - f.y, y: U.h } : null; const y = max(0, under(x, z, f.y - 1.3).h); return f.y - y > 1.3 && !solidsNear(x, z).some(s => s.h > f.y - .9 && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) ? { x, z, a: b, drop: f.y - y } : null;
  }
  action() { return this.jobs.fighting || this.S.film > 0 ? null : this.edge() ? { id: 'jump' } : null; }
  text() { const e = this.edge(); return e?.up ? 'Climb up' : (e?.drop || 9) > LOW ? 'Jump off the roof' : 'Drop down to the next roof'; }
  do() {
    const e = this.edge(), f = this.f; if (!e || f.hop) return; if (e.up) {
      const x = f.x, y = f.y, z = f.z; if (f.room) { f.enter(null); this.inner.floor = null; } this.walk.ease(1.1); f.x = e.x; f.z = e.z; f.y = f.top = e.y; f.vy = 0; f.h = f.va = e.a; f.v = 0; const q = this.roofOf(e.x, e.z, e.y); if (q) { this.inner.show?.(q.R, 0); if (q.fl) this.inner.floor = q.fl; f.enter(q.R); f.y = q.R.fy; f.resolve(); } const T = 1 + e.up * .12; f.hop = { t: 0, T, dx: x - f.x, dy: y - f.y, dz: z - f.z, dh: 0, up: 1 }; act(f.m, 'clamber', { T }); this.snd.thud?.(.3); return;
    } if (e.drop > LOW) { this.go(e.a, 4.4, 3.4); return; } const x = f.x, y = f.y, z = f.z; if (f.room) { f.enter(null); this.inner.floor = null; } this.walk.ease(.6); f.x = e.x; f.z = e.z; f.top = y; f.vy = 0; f.h = f.va = e.a; f.v = 2; f.hop = { t: 0, T: .5, dx: x - e.x, dy: 0, dz: z - e.z, dh: 0 }; act(f.m, 'jump', { T: .6 }); this.snd.whoosh?.();
  }
  /** out of the helicopter, and it takes itself home */
  bail(V) {
    const r = this.rider, f = this.f, fl = max(0, under(V.x, V.z, V.y).h); if (V.y - fl < LOW + 4) return false; const v = r.v, va = r.va, h = V.h, m = f.m, from = m.position.clone(), D = this.drive; D.leave(true); f.room = null; f.hop = null; f.place(from.x, from.z, h, null, from.y); f.yaw = this.walk.yaw0 ?? h; const [x, z] = V.side(1, 1.2); f.x = x; f.z = z; f.y = from.y - .6; f.hop = null; this.home(V, v); this.go(h + .5, max(3, v), .4, [sin(va) * v, cos(va) * v]); f.swing = { x: from.x - x, y: .6, z: from.z - z, t: 0 }; return true;
  }
  home(V, v) { // up a little, across, and down onto its pad
    const P = PADS.map(p => p).sort((a, b) => hyp(a.x - V.x, a.z - V.z) - hyp(b.x - V.x, b.z - V.z))[0]; V.rpm = 1; V.air = true; V.moored = 0; V.v = v; const s = { t: 0 }; V.auto = { off1() { V.auto = null; }, step: dt => {
      s.t += dt; const dx = (P?.x ?? V.x) - V.x, dz = (P?.z ?? V.z) - V.z, d = hyp(dx, dz), base1 = max(0, under(V.x, V.z, V.y + 1).h), top = d > 9 ? max(V.y, 62) : base1 + .02; V.rpm = 1; V.v = damp(V.v || 0, d > 9 ? 17 : min(5, d), .8, dt); if (d > 1.2) V.h += angDiff(V.h, Math.atan2(dx, dz)) * min(1, dt * .8); V.x += sin(d > 9 ? V.h : Math.atan2(dx, dz)) * V.v * dt; V.z += cos(d > 9 ? V.h : Math.atan2(dx, dz)) * V.v * dt; V.vy = damp(V.vy || 0, clamp((top - V.y) * .5, -5, 4), 1.5, dt); V.y += V.vy * dt; V.pitch = damp(V.pitch || 0, d > 9 ? .14 : 0, 1.5, dt); V.lean = damp(V.lean || 0, 0, 2, dt); V.air = V.y > base1 + .1; if (d <= 1.6 && V.y - base1 < .15 || s.t > 90) { V.auto = null; V.v = 0; V.vy = 0; V.y = max(V.y, base1 + .02); V.air = false; } } };
  }
  /** a: which way, v: how fast, up: off your toes */
  go(a, v, up, push) {
    const f = this.f, S = this.S; f.lp = null; f.kd = null; f.jy = f.spin = 0; f.lo = null; f.er = [0, 0, 0]; f.on2 = null; f.auto = null; if (f.room) { f.enter(null); this.inner.floor = null; } this.walk.ease(1); f.air = { k: 'wing', t: 0, rl: 0, px: 0, a, v, vy: up, y0: f.y, turn: 0, dive: 0, spread: 0, open: 0, look: f.yaw, el: .32, far: f.d || 4, near: 0, pts: 0, push: push || [0, 0], x0: f.x, z0: f.z }; f.va = f.h = a; const m = f.m; m.visible = true; this.dress(1); act(m, 'jump', { T: .7 }); if (!m.gun) base(m, 'glide'); this.snd.whoosh?.(); this.record?.()?.add('jumps'); document.body.classList.add('air'); this.aim();
    if (!S.flown) { S.flown = 1; this.help('W to dive, S to hold yourself up, A and D to turn. Space opens the parachute.', 'Drag on the left to steer: up dives, down slows. Tap Jump to open the parachute.'); }
  }
  dress(on) { const m = this.f.m; if (on) { this.w ||= new THREE.Mesh(this.mesh('wing'), this.mats.c); m.add(this.w); this.w.scale.set(.01, 1, 1); this.w.visible = true; } else this.w?.parent?.remove(this.w); }
  /** a place to aim for: a roof, or open ground, that you can really reach */
  aim() {
    this.unaim(); const f = this.f, A = f.air, l = [], r = Math.random; const ok = (x, z, y) => { const d = hyp(x - f.x, z - f.z), h = f.y - y; return h > 9 && d > h * .5 && d < h * 1.9 + 12 && abs(angDiff(A.a, Math.atan2(x - f.x, z - f.z))) < 1.3; };
    for (const B of this.city.blds || []) { const q = B.tw ? B.tw.rect : B.up; if (!q || B.hub || q[2] - q[0] < 11 || q[3] - q[1] < 11) continue; const x = (q[0] + q[2]) / 2, z = (q[1] + q[3]) / 2; if (hyp(x - f.x, z - f.z) > 190) continue; const y = under(x, z, f.y - 6).h; if (y > 6 && ok(x, z, y) && this.roofOf(x, z, y)) l.push([x, y, z]); }
    for (let i = 0; i < 60; i++) { const a = A.a + (r() - .5) * 2.4, d = 20 + r() * 170, x = f.x + sin(a) * d, z = f.z + cos(a) * d; if (!dry(x, z) || !afoot(x, z) || x < PROM.x0 + 5) continue; let o = 1; for (let k = 0; k < 8 && o; k++) o = open(x + sin(k * .785) * 4, z + cos(k * .785) * 4, .6); if (!o || !open(x, z, 1)) continue; const y = heightAt(x, z) + kerbAt(x, z); if (y < 3 && ok(x, z, y)) l.push([x, y, z]); }
    if (!l.length) return; const [x, y, z] = l[r() * l.length | 0], m = new THREE.Mesh(this.mesh('ring'), this.mats.c); m.position.set(x, y + .05, z); m.layers.set(1); this.scene.add(m); const bm = new THREE.Mesh(this.bg ||= new THREE.CylinderGeometry(1.5, 1.5, 90, 24, 1, true).translate(0, 45, 0), this.bmat ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(TINT[2]) } }, vertexShader: 'varying float h;void main(){h=position.y/90.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying float h;void main(){gl_FragColor=vec4(c*(1.-h)*(.35+(1.-h)*.9),1.);}' })); bm.layers.set(1); m.add(bm); this.T = { x, y, z, m };
  }
  unaim() { if (this.T) { this.scene.remove(this.T.m); this.T = null; } }
  roofOf(x, z, y) { const s = under(x, z, y + .6), B = s.b; if (!B || abs(s.h - y) > 1) return null; const F = B.hub ? null : floorsOf(B, Interiors.rec), fl = F?.at(-1), R = B.hub ? this.jobs.sky : fl?.roof ? fl.hall : null; return R && abs(R.fy - s.h) < 1.3 ? { R, fl: B.hub ? null : fl } : null; }
  // ================= in the air =================
  steer(inp) { const k = inp.k; let x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), y = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); if (inp.touch) { x = -(inp.tx || 0); y = inp.ty || 0; } const p = inp.pad; if (p && hyp(p[0], p[1]) > .15) { x = p[0]; y = -p[1]; } return [clamp(x, -1, 1), clamp(y, -1, 1)]; }
  press() { const A = this.f.air; if (!A) return false; if (A.k === 'wing' && A.t > .35) this.pull(); return true; }
  pull(late) {
    const f = this.f, A = f.air; A.k = 'open'; A.o = 0; A.late = late; const c = this.cn = new THREE.Mesh(this.mesh('canopy'), this.mats.c); c.castShadow = false; this.scene.add(c); c.scale.set(.05, .5, .3); base(f.m, 'toggles'); snap(f.m, 'toggles', 0); this.dress(0); this.snd.whoosh?.(); this.snd.thud?.(.7); if (late) this.ui.pop('It opened by itself');
  }
  run(dt, inp) {
    const f = this.f, A = f.air, [sx, sy] = this.steer(inp); A.t += dt; if (inp.pad) { if (inp.pad[2]) A.look -= inp.pad[2] * 2.2 * dt; if (inp.pad[3]) A.el = clamp(A.el + inp.pad[3] * 1.2 * dt, -.5, 1.1); } A.turn = damp(A.turn, sx, A.k === 'wing' ? 3.2 : 2.4, dt); A.dive = damp(A.dive, sy, 2.4, dt); const S = under(f.x, f.z, f.y + .4), fl = max(S.h, 0), g = f.y - fl;
    if (A.k === 'wing') { const u = clamp(A.t / .8, 0, 1); A.spread = damp(A.spread, u, 5, dt); const v = 21 + A.dive * (A.dive > 0 ? 14 : 8), dn = -9.5 - A.dive * (A.dive > 0 ? 15 : 5.2); if (A.t < .5) A.vy -= 11 * dt; else { A.v = damp(A.v, v, .75, dt); A.vy = damp(A.vy, dn * (this.far2 ? .74 : 1), 1.1, dt); } A.a -= A.turn * dt * 1.25 * u; this.w?.scale.set(max(.02, A.spread), 1, 1); if (g < max(15, -A.vy * 1.25 + 4) && A.t > .3) this.pull(1); }
    else { A.o = min(1, A.o + dt / (A.late ? .5 : .8)); const e = 1 - (1 - A.o) ** 3, fv = 9.2 + A.dive * (A.dive > 0 ? 4.4 : 5), dn = -4.4 - (A.dive > 0 ? A.dive * 4.6 : A.dive * 2.5); A.v = damp(A.v, fv, 1.6 + e * 2.2, dt); A.vy = damp(A.vy, dn, e * (A.late ? 7 : 4.2), dt); A.a -= A.turn * dt * 1.15; }
    A.push[0] *= exp(-dt * .8); A.push[1] *= exp(-dt * .8); const gale = (this.weather?.g || 0) * 1.4, vx = sin(A.a) * A.v + A.push[0] * .5 + gale, vz = cos(A.a) * A.v + A.push[1] * .5, ox = f.x, oz = f.z, n = max(1, Math.ceil(hyp(vx, vz) * dt / .3)); let hit = null; for (let i = 0; i < n; i++) { f.x += vx * dt / n; f.z += vz * dt / n; hit = this.wall(f) || hit; } f.y += A.vy * dt; f.x = clamp(f.x, -590, 552); f.z = clamp(f.z, -322, 322);
    if (hit) { const nx = hit.x, nz = hit.z, d = sin(A.a) * nx + cos(A.a) * nz; if (d < -.2) { const tx = sin(A.a) - d * nx * 1.5, tz = cos(A.a) - d * nz * 1.5; A.a = Math.atan2(tx, tz); if (A.k === 'wing' && d < -.55) { this.pull(1); A.v = 4; A.vy = min(A.vy, -4); } else A.v *= .7; this.snd.thud?.(.6); this.shake = .4; } }
    f.h += angDiff(f.h, A.a) * min(1, dt * 6); f.va = A.a; f.v = hyp(vx, vz); f.real = 0; A.look += angDiff(A.look, A.a) * min(1, dt * (A.k === 'wing' ? 1.6 : 1)) * (this.held > 0 ? 0 : 1); this.held = max(0, (this.held || 0) - dt); f.yaw = A.look; f.odo += 0; this.close(dt, A, vx, vz); this.body(dt, A); const F2 = under(f.x, f.z, f.y + .5), y1 = max(0, F2.h); if (f.y <= y1 + .03 && F2.h >= 0) this.land(y1, F2); else if (f.y < .1 && F2.h < 0) this.wet();
  }
  /** out of anything taller than you are high */
  wall(p, r = .55) { let h = null; for (let ox = -1; ox <= 1; ox += 2) for (let oz = -1; oz <= 1; oz += 2) for (const s of solidsNear(p.x + ox * r, p.z + oz * r)) { if (s.h <= p.y + .3 || s.y0 > p.y + 1.8 || !s.b && s.h > 49 && p.y > 8) continue; const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1); let dx = p.x - cx, dz = p.z - cz, d = hyp(dx, dz); if (d >= r) continue; if (d < 1e-5) { const e = [[p.x - s.x0, -1, 0], [s.x1 - p.x, 1, 0], [p.z - s.z0, 0, -1], [s.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; p.x += e[1] * (e[0] + r); p.z += e[2] * (e[0] + r); h = { x: e[1], z: e[2] }; continue; } dx /= d; dz /= d; p.x += dx * (r - d); p.z += dz * (r - d); h = { x: dx, z: dz }; } return h; }
  /** past a wall, fast and near enough to touch it */
  close(dt, A, vx, vz) {
    if (A.k !== 'wing' || A.t < 1.2 || (A.ct = (A.ct || 0) - dt) > 0) return; A.ct = .12; const f = this.f, v = hyp(vx, vz) || 1, L = [vz / v, -vx / v]; let b = 9; for (const s of [-1, 1]) b = min(b, rayClear(f.x, f.z, L[0] * s, L[1] * s, 9, f.y)); if (b < 4.2) { A.near = (A.near || 0) + .12; if (A.near > .36) { A.near = -.6; const n = (A.pts ? 40 : 30) + (b < 2.4 ? 40 : 0); A.pts += n; A.k1 = (A.k1 || 0) + 1; this.snd.tick?.(); this.ui.pop(`${b < 2.4 ? 'Very close' : 'Close'} +${this.money(n)}`); } } else if (A.near > 0) A.near = 0;
  }
  body(dt, A) {
    const f = this.f, m = f.m, w = A.k === 'wing', t = A.t; m.rotation.order = 'YXZ'; A.px = damp(A.px || 0, w ? 1.28 + A.dive * .22 : .1 + A.dive * .1 + (A.v - 9) * .012, w ? 3.4 : 5, dt); A.rl = damp(A.rl || 0, A.turn * (w ? .85 : .42), 4, dt); const px = A.px, c = .95; m.rotation.set(px, f.h, A.rl); const s = f.swing; let ex = 0, ey = 0, ez = 0; if (s) { s.t += dt; const k = max(0, 1 - s.t / .5), e = k * k; ex = s.x * e; ey = s.y * e; ez = s.z * e; if (!k) f.swing = null; }
    m.position.set(f.x + ex - sin(f.h) * sin(px) * c, f.y + ey + c - cos(px) * c + (w ? sin(t * 9) * .012 : 0), f.z + ez - cos(f.h) * sin(px) * c); m.walk(.05); const C = this.cn; if (C && !w) { const o = A.o, e = o < 1 ? 1 - (1 - o) ** 3 : 1, over = sin(min(1, o) * PI) * .12, br = 1 + sin(t * 2.3) * .012; C.rotation.order = 'YXZ'; C.rotation.set(lerp(-.9, .06 + A.dive * .13, e), f.h, A.rl * 1.35); C.position.set(m.position.x + sin(f.h) * .02, m.position.y + 1.42, m.position.z + cos(f.h) * .02); C.scale.set((lerp(.06, 1, e) + over) * br, lerp(.7, 1, e), lerp(.25, 1, e) + over); }
    if (this.T) { const T = this.T, d = hyp(T.x - f.x, T.z - f.z); T.m.children[0].visible = d > 6; if ((this.dt1 = (this.dt1 || 0) - dt) < 0) { this.dt1 = .2; this.ui.set?.('airT', `${Math.round(d)} m to the ring`); } } else this.ui.set?.('airT', ''); this.ui.set?.('airH', String(Math.round(max(0, f.y - max(0, under(f.x, f.z, f.y + .4).h)))));
    this.tail(dt);
  }
  tail(dt) { for (const q of [...this.old]) { q.t += dt; const u = min(1, q.t / 1.5), k = q.t > 1.6 ? max(0, 1 - (q.t - 1.6) / .5) : 1; q.m.position.x += q.vx * dt * (1 - u); q.m.position.z += q.vz * dt * (1 - u); q.m.position.y = lerp(q.y, q.y - 1.25, u * u); q.m.rotation.x = lerp(q.rx, 1.35, u); q.m.scale.set(k * lerp(1, .8, u), k * lerp(1, .13, u), k); if (!k) { this.scene.remove(q.m); this.old.splice(this.old.indexOf(q), 1); } } }
  // ================= down =================
  /** into the river: the canopy lies down on it behind you */
  wet() { const f = this.f, A = f.air, v = min(6, A.v); this.stow(v); f.air = null; f.swing = null; this.walk.ease(1); document.body.classList.remove('air'); this.record?.()?.most('drop', Math.round(A.y0)); if (A.pts) { this.S.money += A.pts; this.snd.cash?.(); } this.unaim(); f.vy = 0; f.top = 0; f.yaw = A.look; this.walk.swim.drop(v * .4, clamp(-A.vy / 12, .4, 1)); }
  stow(v) { const A = this.f.air; if (this.cn) { this.old.push({ m: this.cn, t: 0, y: this.cn.position.y, rx: this.cn.rotation.x, vx: sin(A.a) * v * .8, vz: cos(A.a) * v * .8 }); this.cn = null; } this.dress(0); }
  land(y, F) {
    const f = this.f, A = f.air, m = f.m, soft = -A.vy < 5.2 && A.k === 'open'; let R = null, fl = null, top = 0; if (y > 2.5) { const q = (F.b?.n || F.b?.hub) && this.roofOf(f.x, f.z, y); if (q) { R = q.R; fl = q.fl; } else if (F.b?.n || (A.slid = (A.slid || 0) + 1) > 240) top = y; else { const s = solidsNear(f.x, f.z).find(s => abs(s.h - y) < .1 && f.x > s.x0 && f.x < s.x1 && f.z > s.z0 && f.z < s.z1); f.y = y + .04; A.vy = max(0, A.vy); if (s) { const a = Math.atan2(f.x - (s.x0 + s.x1) / 2, f.z - (s.z0 + s.z1) / 2); A.a += angDiff(A.a, a) * .12; } return; } }
    const T = this.T, d = T ? hyp(T.x - f.x, T.z - f.z) + abs(T.y - y) * 2 : 99, v = min(6, A.v); this.stow(v); f.air = null; f.swing = null; m.rotation.set(0, f.h, 0); if (R) this.inner.show?.(R, 0); if (fl) this.inner.floor = fl; const yaw = A.look, x = clamp(f.x, R ? R.rect[0] + .5 : -1e9, R ? R.rect[2] - .5 : 1e9), z = clamp(f.z, R ? R.rect[1] + .5 : -1e9, R ? R.rect[3] - .5 : 1e9); this.walk.ease(.9); f.place(x, z, A.a, R, R ? undefined : y); f.top = top; f.yaw = yaw; f.va = A.a; f.resolve?.(); base(m, null); document.body.classList.remove('air');
    if (soft || R || top) { act(m, 'landed'); f.v = v; f.dip = .16; this.snd.step?.(0); this.snd.thud?.(.35); } else { f.thrown(sin(A.a) * v, cos(A.a) * v, 3); this.snd.thud?.(1); } let pay = A.pts || 0, say = ''; if (T) { const n = d < 1.6 ? 600 : d < 4 ? 300 : d < 8.2 ? 120 : 0; pay += n; say = d < 1.6 ? 'Dead center' : d < 4 ? 'Inside the ring' : d < 8.2 ? 'On the edge of the ring' : `${Math.round(d)} meters off`; if (d < 1.6) this.record?.()?.add('bulls'); } this.record?.()?.most('drop', Math.round(A.y0 - y)); if (say) this.ui.toast(say, pay ? `${this.money(pay)}. You came down ${Math.round(A.y0 - y)} meters.` : `You came down ${Math.round(A.y0 - y)} meters. Watch for the ring next time.`, 4600); if (pay) { this.S.money += pay; this.snd.cash?.(); } this.unaim(); this.onLand?.(d, A);
  }
  /** put everything away, wherever you are: a death, a new game */
  off() { const f = this.f; if (this.cn) { this.scene.remove(this.cn); this.cn = null; } this.dress(0); this.unaim(); for (const q of this.old) this.scene.remove(q.m); this.old = []; if (f.air) { f.air = null; f.m.rotation.set(0, f.h, 0); base(f.m, null); } document.body.classList.remove('air'); }
  step(dt) { if (!this.on && this.old.length) this.tail(dt); }
  // ================= looking =================
  drag(dx, dy) { const A = this.f.air; A.look -= dx * .0045; A.el = clamp(A.el + dy * .0035, -.5, 1.15); this.held = 1.4; }
  camera(dt, calm) {
    const f = this.f, A = f.air, c = this.cam, w = A.k === 'wing', want = w ? 5.6 + clamp((A.v - 15) / 20, 0, 1) * 1.2 : 9.6; A.far = damp(A.far, want, 1.8, dt); A.up = damp(A.up ?? 1.2, w ? .7 : 2.6, 2, dt); const el = A.el + (w ? .02 : -.06), ce = cos(el), dx = -sin(A.look) * ce, dz = -cos(A.look) * ce, dy = sin(el), hy = f.y + A.up; let D = A.far; const l = hyp(dx, dz) || 1; D = min(D, max(1.6, (rayClear(f.x, f.z, dx / l, dz / l, D * l + .6, max(f.y + 1, hy + dy * D * .6)) - .5) / l)); this.D = D < (this.D ?? D) ? damp(this.D, D, 14, dt) : damp(this.D ?? D, D, 3, dt); D = this.D;
    this.shake = max(0, (this.shake || 0) - dt); const q = calm ? 0 : (w ? clamp((A.v - 20) / 18, 0, 1) * .018 : 0) + this.shake * .1, t = A.t * 31; c.position.set(f.x + dx * D + sin(t) * q, max(hy + dy * D, max(0, under(f.x + dx * D, f.z + dz * D, hy + dy * D + .5).h) + .4) + sin(t * 1.3 + 1) * q, f.z + dz * D + cos(t * .9) * q); c.up.set(0, 1, 0); this.c.set(f.x + sin(A.look) * 2.2, f.y + (w ? .5 : 2.1) - (w ? 1 : .6), f.z + cos(A.look) * 2.2); c.lookAt(this.c); if (!calm) c.rotateZ(-A.rl * (w ? .22 : .16)); const fv = (w ? 64 + clamp((A.v - 16) / 20, 0, 1) * 16 : 64) + (c.aspect < 1 ? 12 : 0) + (f.fa || 0); f.fov = damp(f.fov, fv, 3, dt); if (abs(c.fov - f.fov) > .05) { c.fov = f.fov; c.updateProjectionMatrix(); } f.m.visible = true; f.d = 3.4; f.lo = null; f.pitch = damp(f.pitch, .12, 1, dt);
  }
}

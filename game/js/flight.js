// The ship's own helicopter, on the bow. Deck officer Lang flies you once around the ship and puts you down where you started.
// Drag (or the right stick) to look about while you're up there.
//   new Flight({ ship, scene, S, ui, snd, walk, foot, cam, inp, wheels })   step(dt), go()
import { THREE, clamp, damp, angDiff } from './core.js';
import { Machine } from './wheels.js';
import { at, deckY } from './shipplan.js';

const PI = Math.PI, { sin, cos, min, max, hypot: hyp, atan2 } = Math, PAD = [0, 224], LANG = { shirt: '#f0d02a', pants: '#1a2440', cap: '#f0d02a', sleeve: 1 };
export const FARE = 6000;
/** round the ship: X (+ is the quay side), meters from the stern, and height. Out over the water first, and past your own windows last */
const WAY = [[0, 224, 11.3], [0, 225, 21], [-9, 238, 31], [-46, 246, 38], [-88, 205, 37], [-92, 140, 31], [-84, 70, 29], [-58, 4, 36], [-6, -42, 50], [40, -22, 64], [44, 40, 68], [18, 96, 76], [6, 146, 80], [30, 186, 62], [56, 204, 44], [58, 182, 35], [54, 214, 35], [36, 258, 31], [8, 262, 27], [0, 244, 23], [0, 226, 20], [0, 224, 11.3]];
const SAY = [[.03, 'Hold on. The first ten meters are the interesting ones.'], [.17, 'Two hundred and fifty meters, end to end. From down there you forget it\'s moving.'], [.36, 'That\'s the wake. In the morning you can see where we\'ve been for an hour behind us.'], [.52, 'Pool deck. Somebody\'s always waving. ...There.'], [.7, null], [.88, 'And back to the pad. It\'s the size of a stamp, from here. Don\'t look at it. Look at me. No, look at it.']];

export class Flight {
  constructor(c) { Object.assign(this, c); this.on = 0; this.y0 = deckY(5); const P = WAY.map(([X, s, y]) => { const [x, z] = at(X, s); return new THREE.Vector3(x, y, z); }); this.curve = new THREE.CatmullRomCurve3(P, false, 'centripetal'); this.curve.arcLengthDivisions = 500; this.L = this.curve.getLength(); this.a = new THREE.Vector3(); this.b = new THREE.Vector3(); this.pad = at(...PAD); }
  get guest() { return this.ship.pent1?.yours; }
  text() { return this.on ? '' : this.guest ? 'Get in the helicopter. Once around the ship' : `Fly around the ship, ${this.money(FARE)}`; }
  make() { if (this.M) return; const M = this.M = new Machine(this.scene, 'heli', '#f4f2ec'), [x, z] = this.pad; M.root.userData.sea = 1; M.put(x, z, PI, 11.3); M.lights?.(0); }
  go() {
    if (this.on || this.S.mode !== 'ride') return; this.make(); if (!this.guest) { if (this.S.money < FARE) { this.ui.pop('Not enough money'); return; } this.S.money -= FARE; this.snd.cash(); this.ui.pop('-' + this.money(FARE)); }
    const M = this.M, f = this.foot, [sx, sz] = M.side(-1, .62); this.on = 1; this.t = 0; this.s = 0; this.v = 0; this.n = 0; this.h = PI; this.bank = 0; this.up = 0; this.st = 'in'; this.want = [sx, sz]; f.auto = { x: sx, z: sz }; M.open = 1; if (!M.men) { this.wheels().man(M, LANG); this.pal = this.wheels().man(M, { ...f.look, pack: 0 }, 1); } M.men[0].visible = true; this.pal.visible = false; this.snd.thud?.(.25);
  }
  seat() {
    const M = this.M, S = this; this.st = 'spin'; this.pal.visible = true; M.open = 0; M.shut = 1; this.snd.thud?.(.35); this.goal = PI + .5; this.tilt = -.16; this.walk.sit({ yaw: PI, pitch: -.2, fov: 62, glide: 1.6, len: 1e9, tip: 'Drag to look around.', hi: .5, pos: p => S.camera(p), off: () => S.on === 0, wait: () => S.ui.pop('Not from up here'), tick: s => { const D = angDiff(s.lh ?? s.yaw, s.yaw); s.lh = s.yaw; if (Math.abs(D) > .0005) s.held = 2.5; else s.held = max(0, (s.held || 0) - S.dt); if (!s.held) { s.yaw += angDiff(s.yaw, S.goal) * min(1, S.dt * .8); s.pitch = damp(s.pitch, S.tilt, .8, S.dt); s.lh = s.yaw; } } }); setTimeout(() => document.getElementById('help')?.classList.add('off'), 5200);
  }
  camera(p) { const s = this.walk.seat, M = this.M, d = 12.5, y = s ? s.yaw : PI, q = s ? s.pitch : -.2; p.set(M.x - sin(y) * cos(q) * d, M.y + 2.1 - sin(q) * d, M.z - cos(y) * cos(q) * d); if (M.y < 13.5) p.y = max(p.y, 12.4); }
  step(dt) {
    this.dt = dt; const c = this.cam.position, [px, pz] = this.pad, far = hyp(c.x - px, c.z - pz) > 420; if (!this.M) { if (!far && this.S.mode !== 'title') this.make(); return; } const M = this.M; M.root.visible = !far || !!this.on; if (!M.root.visible) return; if (!this.on) { M.hold = 0; M.air = 0; M.pose(dt); M.lights?.(this.ship.voyage.at !== 'dock' || (this.night?.() ?? 1) > .3); return; }
    this.t += dt; const f = this.foot; if (this.st === 'in') { const d = hyp(f.x - this.want[0], f.z - this.want[1]); if (d < .4 || this.t > 4) { f.auto = null; this.seat(); this.t = 0; } M.pose(dt); return; }
    M.hold = 1; this.wheels().extra = M; if (this.st === 'spin') { M.pose(dt); this.goal = PI + .5; this.tilt = -.16; if (M.rpm > .93 && this.t > 3) { this.st = 'fly'; M.air = 1; this.ui.toast('Deck officer Lang', SAY[0][1], 4600); this.n = 1; } return; }
    if (this.st === 'fly') {
      const k0 = this.s / this.L, left = this.L - this.s, vm = min(24, 1.2 + this.s * .34, 1.0 + left * .3); this.v = damp(this.v, vm, 1.1, dt); if (this.v > vm + 1) this.v = vm + 1; this.s = min(this.L, this.s + this.v * dt); const u = this.s / this.L, a = this.curve.getPointAt(u, this.a), b = this.curve.getPointAt(min(1, u + 9 / this.L), this.b), dx = b.x - a.x, dz = b.z - a.z, flat = hyp(dx, dz), h = flat > 3 ? atan2(dx, dz) : u > .9 || u < .05 ? PI : this.h, w = angDiff(this.h, h); this.h += w * min(1, dt * 1.6); this.bank = damp(this.bank, clamp(-w * this.v * .045, -.42, .42), 1.8, dt); M.x = a.x; M.y = a.y; M.z = a.z; M.h = this.h; M.v = this.v; M.lean = this.bank; M.pitch = damp(M.pitch, clamp((vm - this.v) * .03 + this.v * .006, -.12, .2), 1.6, dt); void k0; M.pose(dt, 1); M.lights?.(1);
      // look past the helicopter at the ship, wherever that is
      const [cx, cz] = at(0, clamp(124 + (-306 - M.z - 124) * .55, 20, 235)), g = atan2(cx - M.x, cz - M.z), near = hyp(cx - M.x, cz - M.z); this.goal = u < .06 || u > .94 ? this.h + .55 : this.h + clamp(angDiff(this.h, g), -1.25, 1.25); this.tilt = near < 26 ? -.42 : -.2;
      for (; this.n < SAY.length && u > SAY[this.n][0]; this.n++) this.ui.toast('Deck officer Lang', SAY[this.n][1] || (this.guest ? 'Those tall windows, under the dome. That\'s you. I\'ve flown past them for six years and never been in.' : 'Those tall windows, under the dome. Two decks, one guest. It\'s empty more nights than you\'d think.'), 6200);
      if (left < .06 || u >= .9999) { this.st = 'down'; this.t = 0; M.air = 0; M.v = 0; M.y = 11.3; M.lean = 0; M.pitch = 0; M.wob = .6; this.snd.thud?.(.4); this.walk.did('ship flight'); this.walk.fx('zip'); } return;
    }
    M.lean = damp(M.lean, 0, 4, dt); M.pitch = damp(M.pitch, 0, 4, dt); M.pose(dt); M.hold = this.t < 1.4 ? 1 : 0; if (this.t > 1.6 && !this.bye) { this.bye = 1; M.open = 1; const [x, z] = M.side(-1, .75); f.x = x; f.z = z; f.y = f.room?.fy ?? f.y; f.h = f.yaw = atan2(x - M.x, z - M.z); this.pal.visible = false; this.on = 0; this.walk.stand(); this.ui.toast('Deck officer Lang', 'Watch your head. It\'s still turning.', 4200); this.snd.thud?.(.3); setTimeout(() => { M.open = 0; this.bye = 0; }, 1600); }
  }
}

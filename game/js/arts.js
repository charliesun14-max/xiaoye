// The moves somebody has to teach you (trainer.js), nine of them. melee.js asks here before an ordinary punch, block or throw. S.arts has the ones you know.
import { THREE, clamp, angDiff } from './core.js';
import { act, base, fall, struck } from './acts.js';
import { gunGeo, give, push } from './guns.js';

const { sin, cos, PI, hypot: hyp, atan2, abs, min, max } = Math, RISING = { bat: 1, pipe: 1, plank: 1, bottle: 1 };
/** n: what it's called. how, tap: what you press. what: what it's good for. need: how often in the lesson */
export const ARTS = {
  floor: { n: 'Stay down', how: 'Hit a man who\'s already on the ground', tap: 'Punch a man who\'s already on the ground', what: 'Finishes somebody you\'ve put on the floor before he gets up.', need: 3 },
  sweep: { n: 'Low sweep', how: 'E, E, then R', tap: 'Punch, Punch, then Block', what: 'Takes the legs from under everybody in front of you.', need: 3 },
  fling: { n: 'Let go of it', how: 'Q with something in your hands and nobody close', tap: 'Throw, with something in your hands and nobody close', what: 'Throws whatever you\'re holding at whoever is coming.', need: 3 },
  spin: { n: 'Turning kick', how: 'E four times without stopping', tap: 'Punch four times without stopping', what: 'The fourth one goes all the way round and hits everybody near you.', need: 3 },
  knee: { n: 'Flying knee', how: 'Hold Shift, run at him, then E', tap: 'Run at him, then Punch', what: 'Covers four meters and puts him on his back.', need: 3 },
  elbow: { n: 'Slip and elbow', how: 'Space, then E right away', tap: 'Jump, then Punch right away', what: 'Step out of the way and come back in with the elbow. It hurts more than anything else you can do with your hands.', need: 3 },
  shove: { n: 'Open the door', how: 'R twice, quickly', tap: 'Block twice, quickly', what: 'When there are too many of them on top of you, it puts them all back.', need: 3 },
  lock: { n: 'Turn the wrist', how: 'Catch his arm, then Q', tap: 'Catch his arm, then Throw', what: 'Once you have his arm, turn it. Most of them won\'t want to go on.', need: 3 },
  calm: { n: 'Breathe out', how: 'Catch or step aside three times without being hit', tap: 'Catch or step aside three times without being hit', what: 'You get some of your strength back in the middle of a fight.', need: 2 },
};
export class Arts {
  constructor(m) { this.m = m; this.due = []; this.fly = []; this.ctr = 0; this.br = 0; this.cd = 0; this.slip = 0; this.try = null; this.tn = null; }
  get b() { return this.m.b; }
  knows(k) { return this.try === k || !!this.m.S.arts?.[k]; }
  did(k) { this.on1?.(k); this.b.onDeed?.('art'); }
  /** the nearest of them within r and w to either side of where you're looking */
  best(r, w, ok = q => !this.m.constructor.off(q)) { const f = this.b.foot; let b = null, bd = 1e9; for (const q of this.b.up) { if (!ok(q)) continue; const dx = q.x - f.x, dz = q.z - f.z, d = hyp(dx, dz), a = abs(angDiff(f.h, atan2(dx, dz))); if (d < r && a < w && d + a * .5 < bd) { bd = d + a * .5; b = q; } } return b; }
  all(r, w) { const f = this.b.foot; return this.b.up.filter(q => !this.m.constructor.off(q) && hyp(q.x - f.x, q.z - f.z) < r && abs(angDiff(f.h, atan2(q.x - f.x, q.z - f.z))) < w); }
  to(q) { const f = this.b.foot; return atan2(q.x - f.x, q.z - f.z); }
  /** in time with the arm or the leg */
  at(t, f) { this.due.push({ t, f }); }
  /** off his feet. v: how fast he goes, n: what the floor does to him */
  send(q, a, v, n, up = .42) { const m = this.m; if (q.hp <= 0) return; if (m.hold?.q === q) m.hold = null; Object.assign(q, { st: 'fly', t: .62, fa: a, tilt: .1, fd: cos(angDiff(q.yaw, a)) > 0 ? -1 : 1, wall: 0, hop: 0, fs: v, fn: n, fu: up, did: 1 }); fall(q.m, q.fd); }
  go(k, T, n, o) { const b = this.b, f = b.foot; b.later = null; this.m.nx = 0; f.act = null; act(f.m, n, { T, ...o }); b.snd.whoosh?.(); b.cd = T + .06; b.combo = 0; b.ct = 0; }
  lunge(q, gap, t) { const b = this.b, f = b.foot, a = this.to(q), d = hyp(q.x - f.x, q.z - f.z); f.h = a; if (d > gap) { b.lx = sin(a) * (d - gap); b.lz = cos(a) * (d - gap); b.lt = t; } return a; }
  bang(k = 1) { const b = this.b; b.snd.thud?.(1.1 * k); b.snd.hit?.(4); b.stop = .07; if (b.kegs) b.kegs.shk = max(b.kegs.shk || 0, .22 * k); }
  // ================= in place of a punch =================
  strike() {
    const m = this.m, b = this.b, f = b.foot; if (m.w) return false;
    if (this.slip > 0 && this.knows('elbow')) { const q = this.best(3, 2.4); if (q) { this.slip = 0; const a = this.lunge(q, .72, .14); this.go('elbow', .46, 'elbow'); this.at(.15, () => { if (hyp(q.x - f.x, q.z - f.z) > 1.8 || q.hp <= 0) return; q.hp -= 1; b.land(q, true, a, 1); q.t = 1.3; this.bang(); this.did('elbow'); }); return true; } }
    if ((f.real || 0) > 3.7 && this.knows('knee')) { const q = this.best(4.4, .8), d = q && hyp(q.x - f.x, q.z - f.z); if (d > 1.2) { const a = this.lunge(q, .7, .2 + d * .02); this.go('knee', .62, 'kneel1'); this.hopT = .4; this.at(.24, () => { if (hyp(q.x - f.x, q.z - f.z) > 2 || q.hp <= 0) return; b.land(q, true, a, 1); if (q.hp > 0) this.send(q, a, 5.6, 1); this.bang(1.3); this.did('knee'); }); return true; } }
    if (this.knows('floor')) { const q = this.best(1.95, 1.5, q => (q.st === 'floor' || q.st === 'fly' && q.t < .1) && q.hp > 0), s = this.best(1.5, .9); if (q && !s) { this.lunge(q, .75, .12); this.go('floor', .6, 'stomp'); q.t = max(q.t, .8); this.at(.3, () => { if (hyp(q.x - f.x, q.z - f.z) > 1.9 || q.hp <= 0) return; q.t = max(q.t, 1); m.hurt(q, 3, f.h); b.word(q, 'Down', 1); this.bang(1.2); this.did('floor'); }); return true; } }
    if (b.combo >= 3 && b.combo % 3 === 0 && b.ct > 0 && this.knows('spin')) { const q = this.best(2.6, 2); if (q) this.lunge(q, 1.15, .14); this.go('spin', .62, 'spin'); this.tn = { t: 0, T: .37, k: -1 }; this.at(.34, () => { const l = this.all(2.35, PI); for (const p of l) { const a = this.to(p); b.land(p, true, a, 1); if (p.hp > 0) this.send(p, a, 4.4, 1); } if (l.length) { this.bang(1.2); this.did('spin'); } }); return true; }
    return false;
  }
  // ================= in place of a block =================
  guard() {
    const m = this.m, b = this.b, f = b.foot;
    if (b.combo === 2 && b.ct > 0 && !m.w && this.knows('sweep')) { this.go('sweep', .66, 'sweepk'); m.gc = .5; this.tn = { t: 0, T: .56, k: 1 }; this.at(.38, () => { const l = this.all(2.15, 2); for (const q of l) { q.hp > 1 && (q.hp -= 1); this.send(q, this.to(q), 1.5, 1, .16); } if (l.length) { this.bang(.8); this.did('sweep'); } }); return true; }
    if (m.gt > 0 && m.gt < .4 && !(this.cd > 0) && this.knows('shove')) { this.cd = 2.2; this.go('shove', .55, 'shove'); m.gt = .4; this.at(.12, () => { const l = this.all(2.5, 2.2); for (const q of l) this.send(q, this.to(q), 5.2, 1, .2); if (l.length) { this.bang(.8); this.did('shove'); } }); return true; }
    return false;
  }
  // ================= in place of a throw =================
  throw(c) {
    const m = this.m, b = this.b, f = b.foot;
    if (this.ctr > 0 && this.cq?.hp > 0 && !m.w && this.knows('lock')) { const q = this.cq, a = this.lunge(q, .7, .1); this.ctr = 0; this.go('lock', .8, 'wrist'); m.tc = .9; q.st = 'held'; q.did = 1; m.hold = { q, t: 9 }; act(q.m, 'pulled', { T: .5 }); this.at(.42, () => { m.hold = null; if (q.hp <= 0) return; b.snd.snap?.(); b.word(q, 'Crack', 1); this.bang(1.1); m.hurt(q, 4, a); if (q.hp > 0) this.send(q, a + 1.1, 2.4, 1, .12); this.did('lock'); }); return true; }
    if (!c && m.w && this.knows('fling')) { const q = this.best(13, .75), w = m.w, a = q ? this.lunge(q, 99, 0) : f.h; this.go('fling', .5, 'fling'); m.tc = .6; this.at(.2, () => { if (m.w !== w) return; m.w = null; if (f.m.gun && RISING[f.m.gun.k]) give(f.m, null); if (f.m.A?.base === 'club') base(f.m, null); const o = new THREE.Mesh(gunGeo(w.k), b.mats.c), h = q?.hp > 0 ? this.to(q) : a; b.scene.add(o); this.fly.push({ m: o, w, q, x: f.x + sin(h) * .6, y: f.y + 1.35, z: f.z + cos(h) * .6, a: h, d: 0 }); b.snd.whoosh?.(); }); return true; }
    return false;
  }
  caught(q) { this.ctr = 1; this.cq = q; this.breath(); }
  slipped(near) { this.slip = .75; if (near) this.breath(); }
  breath() { if (!this.knows('calm')) return; const b = this.b; if (++this.br < 3) return; this.br = 0; b.hp = min(b.max(), b.hp + 2); this.b.ui.pop('You get your breath back'); b.snd.chime?.('side'); this.did('calm'); }
  hit() { this.br = 0; }
  off() { this.due.length = 0; this.ctr = this.slip = this.br = 0; this.tn = null; this.b.foot.tn = 0; for (const p of this.fly.splice(0)) this.b.scene.remove(p.m); }
  step(dt) {
    const b = this.b, f = b.foot; this.ctr -= dt; this.slip -= dt; this.cd -= dt; for (const d of [...this.due]) if ((d.t -= dt) <= 0) { this.due.splice(this.due.indexOf(d), 1); if (b.on) d.f(); }
    if (this.tn) { const T = this.tn; T.t += dt; const k = min(1, T.t / T.T); f.tn = k < 1 ? T.k * PI * 2 * k * k * (3 - 2 * k) : 0; if (k >= 1) this.tn = null; } if (this.hopT > 0) { this.hopT = max(0, this.hopT - dt); f.jy = sin((1 - this.hopT / .4) * PI) * .42; if (!this.hopT) f.jy = 0; }
    for (const p of [...this.fly]) {
      const v = 15.5 * dt; p.d += v; if (p.q?.hp > 0 && p.d < 8) p.a += clamp(angDiff(p.a, atan2(p.q.x - p.x, p.q.z - p.z)), -dt * 3, dt * 3); const o = { x: p.x + sin(p.a) * v, z: p.z + cos(p.a) * v }, ax = o.x, az = o.z; push(o, .08, b.o?.R || null); const wall = hyp(o.x - ax, o.z - az) > .02; p.x = o.x; p.z = o.z; p.y -= dt * (.15 + p.d * .09); p.m.position.set(p.x, p.y, p.z); p.m.rotation.set(p.d * 1.9, p.a, 0, 'YXZ');
      const q = b.up.find(q => q.st !== 'floor' && hyp(q.x - p.x, q.z - p.z) < .55); if (!q && !wall && p.d < 15 && p.y > f.y + .1) continue; this.fly.splice(this.fly.indexOf(p), 1); b.scene.remove(p.m); const glass = p.w.k === 'bottle';
      if (q) { b.land(q, true, p.a, 1); if (q.hp > 0) q.t = 1.2; this.bang(); if (glass) { b.snd.smash?.(.6); this.m.bits?.(p.x, p.y, p.z, 12, [.35, .75, .5]); } this.did('fling'); } else if (glass) { b.snd.smash?.(.4); this.m.bits?.(p.x, p.y, p.z, 10, [.35, .75, .5]); } else b.snd.clack?.(); if (!glass && p.w.n > 2) { this.m.drop(p.w.k, p.x, p.z, f.y, -sin(p.a) * 1.5, -cos(p.a) * 1.5); this.m.items.at(-1).n = p.w.n - 2; }
    }
  }
}

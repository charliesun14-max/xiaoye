// Your gun, out in your hand, when nobody has started anything. G (or the Gun button) takes it out and puts it away.
// It fires where you look: at gas tanks, parked scooters, cars going by, and anybody who was waiting for you. Passers-by run or get down, and aren't hit. The police come.
import { angDiff, clamp, damp } from './core.js';
import { clearTo, hold, floorAt } from './guns.js';
import { CITY } from './where.js';

const hyp = Math.hypot, LOUD = { taipei: [4, 1], seoul: [3, 2], shanghai: [1, 2] }[CITY]; // how many shots before somebody calls the police, and how badly they want you then
const MATES = { kun: 'What is it? Who are you shooting at?', swallow: 'Everybody on this street just picked up their phone. Can we go?', hai: 'I counted those. Somebody else did, too.' };
export class Drawn {
  constructor(c) { // S brawl foot jobs law kegs traffic parked snd ui cam help walk
    Object.assign(this, c); this.brawl.drawn = this; this.n = 0; this.hot = 0; this.t = 0; this.far = 12; this.loud = 0; this.call = 0; this.gl = document.getElementById('gl');
    document.addEventListener('mousemove', e => { // with the gun out the mouse turns you without a button held
      if (!this.brawl.loose || this.S.mode !== 'ride' || e.buttons && document.pointerLockElement !== this.gl) return; const held = document.pointerLockElement === this.gl, x = e.movementX || 0, y = e.movementY || 0; if (Math.abs(x) + Math.abs(y) < 260) this.foot.drag(x * .8, y * .8); /* some browsers send one wild jump when they take the pointer */ this.edge = held ? 0 : e.clientX < innerWidth * .07 ? -1 : e.clientX > innerWidth * .93 ? 1 : 0;
    });
  }
  get room() { const R = this.foot.room; return R && !R.street ? R : null; }
  /** what's stopping you, in words, or nothing */
  why() {
    const S = this.S, f = this.foot, R = this.room; if (!S.fam?.guns?.length) return 'You don\'t have a gun'; if (!S.foot) return 'Not while you\'re driving';
    if (R?.lift || f.on2) return 'Not in here'; if (R && (R.key === 'mall' || R.b?.hub)) return 'Not in the family\'s building'; if (R?.safe) return 'You live here'; if (CITY === 'shanghai' && this.jobs.job('x')) return 'One shot, and the armed police come'; return '';
  }
  toggle() { const B = this.brawl; if (this.walk.foot.ice) return; if (B.loose) { this.away(); return; } if (this.S.mode !== 'ride' || B.on || this.jobs.chase.on || this.walk.busy || this.walk.foot.air || this.walk.foot.wet || this.walk.world?.frozen) return; const w = this.why(); if (w) { this.ui.pop(w); return; } this.out(); }
  out() {
    const B = this.brawl, S = this.S, f = this.foot; B.loose = 1; B.duck = 0; B.down = 0; B.tg = null; this.t = 25; this.edge = 0; document.body.classList.add('fight', 'guns', 'loose'); B.equip(S.fam.guns.includes(B.kind) ? B.kind : S.fam.guns.at(-1)); f.yaw = f.fp ? f.yaw : f.yaw + angDiff(f.yaw, f.h) * (Math.abs(angDiff(f.yaw, f.h)) > 1.6 ? 0 : .3);
    if (!S.drew) { S.drew = 1; this.help('The mouse aims. Click or Enter to shoot, and you can walk while you do. C gets down, R reloads, Q changes gun. G puts it away.', 'Drag on the right to aim, and hold Shoot. You can walk while you do. Tap Put away when you\'re done.'); } if (!this.inp.touch) try { this.gl.requestPointerLock?.()?.catch?.(() => 0); } catch { /* the mouse still turns you without it */ }
  }
  /** back under your coat */
  away() { const B = this.brawl; if (!B.loose) return; B.loose = 0; B.tg = null; document.body.classList.remove('loose'); B.rest(); this.snd.rack?.(); this.free(); }
  free() { if (document.pointerLockElement === this.gl) document.exitPointerLock?.(); }
  /** how far a bullet gets along h before something stops it, and what: { d, car, bike } */
  along(h, max) {
    const f = this.foot, R = this.room, sx = Math.sin(h), sz = Math.cos(h), o = { d: clearTo(f.x, f.z, f.x + sx * max, f.z + sz * max, R) * max }; if (R || Math.abs(f.y) > 1.2) return o;
    for (const c of this.traffic.v) { const dx = c.x - f.x, dz = c.z - f.z, t = dx * sx + dz * sz; if (t < 1 || t > o.d + 3 || Math.abs(dx * sz - dz * sx) > 7) continue; const cx = Math.sin(c.yaw), cz = Math.cos(c.yaw); // into its own frame, then against its sides
      const px = -dx * cz + dz * cx, pz = -(dx * cx + dz * cz), vx = sx * cz - sz * cx, vz = sx * cx + sz * cz; let a = 0, b = o.d; for (const [p, v, l] of [[px, vx, c.w / 2], [pz, vz, c.l / 2]]) { if (Math.abs(v) < 1e-5) { if (Math.abs(p) > l) b = -1; continue; } const u = (-l - p) / v, w = (l - p) / v; a = Math.max(a, Math.min(u, w)); b = Math.min(b, Math.max(u, w)); } if (a < b && a > 0) { o.d = a; o.car = c; } }
    for (let t = 1.2; t < o.d; t += .5) { const p = this.parked.hit(f.x + sx * t, f.z + sz * t, .42); if (p) { o.d = t; o.bike = p; o.car = null; break; } } return o;
  }
  /** a tank near the middle of the view, or somebody who was already waiting for you */
  pick() {
    const f = this.foot, R = this.room, B = this.brawl; let b = null, bs = .2; for (const q of B.gunfight ? B.up : []) { const d = hyp(q.x - f.x, q.z - f.z), a = Math.abs(angDiff(f.yaw, Math.atan2(q.x - f.x, q.z - f.z))); if (d < 44 && a < bs + .8 / d && clearTo(f.x, f.z, q.x, q.z, R) === 1) { b = q; q.open = true; bs = a; } } if (b) return b;
    for (const k of this.kegs.l) { if (!k.live || k.R !== R || Math.abs(k.y - f.y) > 2) continue; const d = hyp(k.x - f.x, k.z - f.z), a = Math.abs(angDiff(f.yaw, Math.atan2(k.x - f.x, k.z - f.z))); if (d < 3.5 || d > 38 || a > bs || a > .05 + .7 / d) continue; const e = 1 - .75 / d; if (clearTo(f.x, f.z, f.x + (k.x - f.x) * e, f.z + (k.z - f.z) * e, R) === 1) { b = k; bs = a; k.open = true; } } return b;
  }
  /** you pulled the trigger. o: what along() says about it, if you hit nobody */
  fired(o, h) {
    const S = this.S, J = this.jobs, L = this.law, first = !this.loud; this.loud = 7; this.t = 25; this.hot++; if (o?.car) { const c = o.car; this.snd.thud?.(.7); if (!c.shot) { c.shot = 1; c.max = Math.max(c.max, 15); this.snd.horn?.(); } } if (o?.bike) this.parked.push(o.bike, Math.sin(h - o.bike.yaw) > 0 ? 1 : -1);
    if (first && !S.told1) { const q = J.crew?.on.find(q => q.shown && q.act !== 'down' && MATES[q.k]); if (q) { S.told1 = 1; this.walk.wait(() => J.crew.say(q, MATES[q.k]), 1400); } }
    if (J.job('x') || J.job('op') || J.runs?.on) return; if (L.heat) { L.hid = 0; if (this.hot > 14) L.heat = Math.max(L.heat, Math.min(3, LOUD[1] + 1)); } else if (this.hot >= LOUD[0] && !this.call) this.call = 4;
  }
  step(dt, playing) {
    const B = this.brawl, S = this.S, f = this.foot; this.loud = Math.max(0, this.loud - dt); this.hot = Math.max(0, this.hot - dt * .22); if (this.call > 0 && (this.call -= dt) <= 0) { this.call = 0; if (!this.law.heat && !B.on && !this.jobs.job('x')) this.law.call(LOUD[1]); }
    const has = !!S.fam?.guns?.length && S.foot; if (has !== this.has) document.body.classList.toggle('hasgun', this.has = has); if (document.pointerLockElement === this.gl && (S.mode !== 'ride' || !B.loose && !B.on)) this.free();
    if (!B.loose) return; if (B.on) { B.loose = 0; document.body.classList.remove('loose'); return; } if (['pause', 'book', 'map', 'photo'].includes(S.mode)) return; if (!playing || S.mode !== 'ride' || this.walk.busy || this.walk.world?.frozen || this.jobs.chase.on || this.why()) { this.away(); return; }
    if ((this.t -= dt) < 0) { this.away(); return; } if ((this.nt = (this.nt || 0) - dt) < 0) { this.nt = .4; const j = this.jobs.job('x'), s = j?.do[j.i], T = j?.st?.T; if (s && T && !['fight', 'shoot', 'hunt', 'chase'].includes(s[0]) && hyp(T.x - f.x, T.z - f.z) < 6 && Math.abs((T.y ?? T.R?.fy ?? f.y) - f.y) < 3) { this.away(); return; } }
    B.cd -= dt; B.ct -= dt; B.kick = Math.max(0, B.kick - dt * 7); f.armed = 1; f.duck = B.duck; if (this.edge) f.yaw -= this.edge * dt * 1.9; if ((this.tq = (this.tq || 0) - dt) < 0 || B.tg && (B.tg.hp <= 0 || B.tg.keg && !B.tg.live)) { this.tq = .1; B.tg = this.pick(); }
    const q = B.tg; f.lock = q ? Math.atan2(q.x - f.x, q.z - f.z) : f.yaw; B.trigger(dt, true, f); if (!B.loose) return; // that may have started a fight
    if (B.tg) B.reticle(B.tg); else { const o = this.along(f.yaw, 34); this.far = damp(this.far, o.d, 16, dt); const p = this.p ||= { hp: 0, top: 1, open: true, dk: 0 }; p.x = f.x + Math.sin(f.yaw) * this.far; p.z = f.z + Math.cos(f.yaw) * this.far; p.y = f.y + .29 - .38 * f.dk; B.reticle(p); }
  }
}

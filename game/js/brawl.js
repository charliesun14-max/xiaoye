// Fights. Fists: they wind up, you step in or step out. Guns: they take aim, a red line shows where, and you move, or get down behind something.
// Your friends (crew.js) fight in here too. A fight is described by one object, see set().
import { THREE, clamp, damp, angDiff } from './core.js';
import { route, deckAt } from './plan.js';
import { act, base, struck, fall, rise, doing, strides } from './acts.js';
import { person } from './models.js';
import { GUNS, give, hold, wield, clearTo, cover, push, open, floorAt, Fx } from './guns.js';

const SHIRT = ['#2a2c34', '#3a3f4a', '#d8dade', '#23262e', '#4a4038'], HAIRS = ['#17141a', '#3a2a22', '#6a6a72', '#1f1a1c'], OW = ['砰!', '啪!', '咚!'], PI = Math.PI;
const GO = ['Stay down! It\'s only money!', 'My arm! I can\'t feel my arm!', 'He told us you\'d be alone! He said it\'d be easy!', 'I\'ve got a kid. Please, I\'ve got a kid.', 'Your whole family\'s going to pay for this.'];
const MORE = ['More of them! Watch the corners!', 'There\'s another car! Get down!', 'They just keep coming! Reload!', 'Behind the scooters! Over there!'], hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];

export class Brawl {
  constructor(c) { // S ui snd scene cam foot help inp mats
    Object.assign(this, c); this.e = []; this.old = []; this.on = false; this.hp = 6; this.t = 0; this.cd = 0; this.side = 0; this.box = document.getElementById('hurt'); this.words = []; this.air = new Fx(this.scene, this.cam); this.kind = 'pistol'; this.mag = {}; this.re = 0; this.kick = 0; this.duck = 0; this.calm = 9; this.sight = document.createElement('div'); this.sight.id = 'sight'; this.sight.innerHTML = '<i></i>'; this.box.after(this.sight); this.am = document.getElementById('ammo'); this.slow = 0; if (this.kegs) this.kegs.onBoom = (x, z, y, R, by) => this.blast(x, z, y, R, by);
  }
  /** something went up: whoever was beside it goes down */
  blast(x, z, y, R, by) {
    const S = this.S, f = S.foot ? this.foot : this.rider, dm = (d, a, b) => d < 3.7 ? a : d < 5.6 ? b : 0; for (const q of [...this.up]) { const d = hyp(q.x - x, q.z - z), n = dm(d, q.boss ? 4 : 6, 2); if (!n || Math.abs((q.y || 0) - y) > 3) continue; const a = Math.atan2(q.x - x, q.z - z); this.shotAt(q, n, a, by); q.vx = Math.sin(a) * 9; q.vz = Math.cos(a) * 9; }
    for (const t of this.friends?.(R) || []) { const n = dm(hyp(t.x - x, t.z - z), 3, 1); if (n) t.hit(n); } this.onBlast?.(x, z, dm); if (this.on && S.foot && (f.room && !f.room.street ? f.room : null) === (R || null)) { const n = dm(hyp(f.x - x, f.z - z) + .5, 2, 1); if (n) this.hit(n); }
  }
  /** put people at a spot and have them wait for you.
   *  x z, n how many, guns how many of those are armed, waves [n, …] who come after, who and say, tough extra health, shirt,
   *  R a room to fight in, now start at once, boss {n, zh, hp, look, gun, flee}, done() when it is over */
  set(o) { this.end(); this.stale = 0; this.src = o; this.hold = o.hold || 0; this.held = null; this.gone = 0; this.won = 0; this.wt = 0; this.o = { guns: 0, ...o, waves: [...(o.waves || [])] }; this.spawn(o.n, true); this.hp = this.max(); this.lost = 0; this.won = 0; this.wt = 0; if (o.now) this.start(); }
  /** the same again, once you're back on your feet */
  retry() { const o = this.src; if (o) this.set({ ...o, now: 0, hold: 5, say: 0 }); }
  /** let go of somebody who was talking: he runs, or he's finished */
  release() { const q = this.held; if (!q) return; this.held = null; if (q.boss.gao) { this.gone = 600; return; } if (q.boss.flee) { q.st = 'flee'; q.t = 9; q.ra = q.yaw + Math.PI + (Math.random() - .5); } else { q.st = 'down'; q.dead = 1; q.t = 2; this.snd.thud?.(.8); } this.gone = 8; }
  spawn(n, first) {
    const o = this.o, R = o.R || null, G = o.guns, last = !o.waves.length, boss = o.boss && last ? o.boss : null; if (boss) n++;
    for (let i = 0; i < n; i++) {
      const b = boss && i === n - 1, gun = b ? boss.gun || 'pistol' : G ? (first ? i < G : Math.random() < Math.min(1, G / Math.max(1, o.n))) || (!first && i < 2) ? (o.heavy && i % 3 === 1 ? 'auto' : o.heavy && i % 4 === 2 ? 'shotgun' : 'pistol') : 0 : 0;
      const m = person(b ? boss.look : { hair: HAIRS[i % 4], shirt: o.shirt || SHIRT[(i + (first ? 0 : 2)) % 5], pants: '#1c222c', sleeve: 1, grim: 1, vest: i ? 0 : '#1a1c22', cap: i % 3 === 2 ? '#22303c' : 0, wide: 1 + (i % 3) * .07, h: .98 + (i % 3) * .05, glasses: i % 4 === 1 });
      if (R) { m.mt = person.indoor(); person.light(m.mt, R.built.mat.uniforms); m.material = m.mt; } this.scene.add(m); if (gun) give(m, gun, this.mats); const arm = !gun && !b && o.knives ? ['bat', 'knife', 'pipe', 'knife'][i % 4] : 0; if (arm) { give(m, arm, this.mats); base(m, 'club'); }
      let p = first && !o.far ? this.stand(i, n, G) : this.arrive(i); if (first && !R && !o.far) { const f = this.foot, d = hyp(p.x - f.x, p.z - f.z); if (d < 48 && (d < 10 || this.S.foot && Math.abs(angDiff(f.yaw, Math.atan2(p.x - f.x, p.z - f.z))) < 1.1 && clearTo(f.x, f.z, p.x, p.z) === 1)) p = this.arrive(i); } this.e.push({ m, x: p.x, z: p.z, yaw: Math.atan2(this.foot.x - p.x, this.foot.z - p.z), hp: b ? boss.hp : 3 + (o.tough || 0), top: b ? boss.hp : 3 + (o.tough || 0), st: this.on ? 'move' : 'idle', t: rnd(.4, 1.8), vx: 0, vz: 0, side: i % 2 ? 1 : -1, tilt: 0, gun, arm, boss: b ? boss : null, see: 0, st2: 0, dk: 0, want: rnd(7.5, 12), lt: Math.random() * .3 });
    }
  }
  /** where the first of them are standing */
  stand(i, n, G) {
    const o = this.o, R = o.R; if (R) { for (let q = 0; q < 90; q++) { const k = R.rect, x = rnd(k[0] + .8, k[2] - .8), z = rnd(k[1] + .8, k[3] - .8); if (open(x, z, .45, R) && hyp(x - this.foot.x, z - this.foot.z) > Math.min(4, (k[2] - k[0]) * .4) && !this.e.some(p => hyp(p.x - x, p.z - z) < 1)) return { x, z }; } return { x: o.x, z: o.z }; }
    if (!G) { const a = i / n * 6.28 + .4, r = n > 1 ? 1.5 : 0; return { x: o.x + Math.cos(a) * r, z: o.z + Math.sin(a) * r }; }
    for (let q = 0; q < 60; q++) { const a = Math.random() * 6.28, r = rnd(1.5, 4 + q * .1), x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r; if (open(x, z, .5) && clearTo(x, z, o.x, o.z) === 1 && !this.e.some(p => hyp(p.x - x, p.z - z) < 1.8)) return { x, z }; } return { x: o.x, z: o.z };
  }
  /** where the next lot come from: out of your sight, never out of thin air */
  arrive(i) {
    const o = this.o, f = this.foot, R = o.R; if (R) { const d = R.built.doors?.[0], b = R.built.acts?.find(a => a.id === 'lift'), k = R.rect, from = b || d; for (let q = 0; q < 80; q++) { const x = from ? from.x + rnd(-1.6, 1.6) * (1 + q * .03) : rnd(k[0], k[2]), z = from ? from.z + rnd(-1.6, 1.6) * (1 + q * .03) : rnd(k[1], k[3]); if (open(x, z, .4, R) && hyp(x - f.x, z - f.z) > 3) return { x, z }; } return this.stand(i, 1, 1); }
    const K = deckAt(f.x, f.z, f.y); if (K) { const l = K.doors.map(([x, z]) => { const d = hyp(x - f.x, z - f.z), a = Math.abs(angDiff(f.yaw, Math.atan2(x - f.x, z - f.z))); return [x, z, (d < 13 ? 60 : 0) + (a < 1 ? 14 : 0) + d * .4 + (o.to ? Math.abs(angDiff(Math.atan2(o.to.x - f.x, o.to.z - f.z), Math.atan2(x - f.x, z - f.z))) * 9 : 0) + (this.e.some(p => hyp(p.x - x, p.z - z) < 1.6) ? 30 : 0) + Math.random() * 6]; }).sort((p, q) => p[2] - q[2])[0]; if (l) return { x: l[0] + rnd(-.5, .5), z: l[1] }; }
    let b = null, bs = 1e9; for (let q = 0; q < 70; q++) { const a = Math.random() * 6.28, r = rnd(24, 40), x = f.x + Math.cos(a) * r, z = f.z + Math.sin(a) * r; if (!open(x, z, .5)) continue; const seen = Math.abs(angDiff(f.yaw, a)) < 1 && clearTo(f.x, f.z, x, z) === 1, s = (seen ? 50 : 0) + r * .3 + hyp(x - o.x, z - o.z) * .2 + (o.to ? Math.abs(angDiff(Math.atan2(o.to.x - f.x, o.to.z - f.z), a)) * 9 : 0) + Math.abs(floorAt(x, z) - f.y) * 4 + Math.random() * 6; if (s < bs) { bs = s; b = { x, z }; } } return b || { x: o.x, z: o.z };
  }
  /** could you see somebody standing here? */
  inView(x, z) { const f = this.foot, d = hyp(x - f.x, z - f.z); return d < 9 || d < 80 && Math.abs(angDiff(f.yaw, Math.atan2(x - f.x, z - f.z))) < 1.15 && clearTo(f.x, f.z, x, z) === 1; }
  /** a man who can't find a way to you comes from another side, and one who's been left goes back to his place. Never while you could see it */
  astray(q, d, dt) {
    if (this.o.R || q.hp <= 0) return; if (this.on) { q.stk = d > 13 && !q.see ? (q.stk || 0) + dt : 0; if (q.stk < 7) return; if (this.inView(q.x, q.z)) { q.stk = 6; return; } const p = this.arrive(0); if (this.inView(p.x, p.z)) { q.stk = 6; return; } Object.assign(q, { x: p.x, z: p.z, y: undefined, rt: 0, no: 0, stk: 0 }); return; }
    if (hyp(q.x - this.o.x, q.z - this.o.z) < 16 || (q.stk = (q.stk || 0) + dt) < 3) return; q.stk = 2; if (this.inView(q.x, q.z)) return; const p = this.stand(0, 1, 1); if (!this.inView(p.x, p.z)) Object.assign(q, { x: p.x, z: p.z, y: undefined, stk: 0 });
  }
  /** you got where you were going: whoever's left gives up on you */
  scatter() { const o = this.o; if (!o) return; o.waves = []; o.done = null; this.wt = 0; for (const p of this.up) { p.hp = 0; p.st = 'run'; p.t = 6; p.ra = Math.atan2(p.x - this.foot.x, p.z - this.foot.z); if (p.m.gun) p.m.gun.visible = false; } this.won = .5; }
  max() { return 6 + (this.bonus || 0) + (this.S.fam.vest ? 2 : 0) + (this.S.fam.rest ? 1 : 0) + (this.o?.guns ? 2 : 0); }
  clean(q) { this.scene.remove(q.m); q.m.geometry.dispose(); }
  end() { for (const q of this.e) q.dead ? this.old.push(q) : this.clean(q); this.e = []; this.on = false; this.o = null; this.rest(); }
  /** put the guns away */
  rest() { document.body.classList.remove('fight', 'guns', 'chase'); this.air.off(); this.sides([]); const f = this.foot; f.armed = 0; f.lock = null; f.duck = 0; this.duck = 0; this.down = 0; if (f.m?.gun) hold(f.m, false); this.sight.className = ''; this.tg = null; this.road = 0; this.hud(); }
  hudFor(v) { this.road = v ? 1 : 0; this.hud(); }
  get up() { return this.e.filter(q => q.hp > 0); }
  get gunfight() { return !!(this.o?.guns || this.o?.boss?.gun); }
  get armed() { return this.on && this.gunfight && this.S.fam.guns?.length > 0; }
  start() {
    this.on = true; const g = this.armed; document.body.classList.add('fight'); document.body.classList.toggle('guns', g); const q = this.up[0]; if (q && this.o.say) this.ui.toast(this.o.who, this.o.say, 4200); if (g) this.equip(this.S.fam.guns.includes(this.kind) ? this.kind : this.S.fam.guns.at(-1));
    if (g) this.help('Click, E or Enter to shoot, and you can keep moving while you do. Hold it to keep firing. C takes cover. A red line means move.', 'Move with your left thumb and hold Shoot with your right. Duck takes cover. A red line means move.'); else this.help('E, click or tap to hit. Step back when they wind up, or hit them first.', 'Tap Punch to hit. Step back when they wind up, or hit them first.'); for (const e of this.e) if (e.st === 'idle') { e.st = 'move'; e.t = e.gun ? rnd(.1, 1.1) : rnd(.6, 2.2); } this.onStart?.(g);
  }
  // ================= your gun =================
  /** is the trigger held? On keys, the mouse, a pad or the button on the glass */
  held1(k = this.inp?.k) { return !!(k?.KeyE || k?.Enter || this.down || this.inp?.trigX || this.S.foot && this.inp?.trig); }
  equip(k) { this.kind = k; this.mag[k] ??= GUNS[k].mag; this.re = 0; const m = this.foot.m; if (m.gun?.k !== k) give(m, k, this.mats); if (this.armed) act(m, 'draw'); this.snd.rack?.(); this.hud(1); }
  swap() { const l = this.S.fam.guns || []; if (!this.armed || l.length < 2 || this.re > 0) return; this.equip(l[(l.indexOf(this.kind) + 1) % l.length]); this.ui.pop(GUNS[this.kind].n); }
  reload() { const G = GUNS[this.kind]; if (!this.armed || this.re > 0 || this.mag[this.kind] >= G.mag) return; this.re = G.re; act(this.foot.m, this.kind === 'shotgun' ? 'shells' : 'reload', { T: G.re }); this.snd.rack?.(); this.snd.rack?.(G.re - .2); this.hud(1); }
  toggleDuck() { if (this.armed) this.duck = this.duck ? 0 : 1; }
  /** pick who you are shooting at: near the middle of the view, near you, and in the open */
  mark() { const f = this.foot, R = f.room && !f.room.street ? f.room : null; let b = null, bs = 1e9; for (const q of this.up) { const dx = q.x - f.x, dz = q.z - f.z, d = hyp(dx, dz), a = Math.abs(angDiff(f.yaw, Math.atan2(dx, dz))); if (d > 44) continue; const c = clearTo(f.x, f.z, q.x, q.z, R) === 1, s = a * 9 + d * .55 + (c ? 0 : 26) + (q === this.tg ? -4 : 0) + (q.st === 'aim' ? -2 : 0); q.open = c; if (s < bs) { bs = s; b = q; } const k = this.kegs?.near(q, f, R); if (k && d > 4 && !this.S.kegTip) { this.S.kegTip = 1; this.ui.toast('Gas tanks', 'Shoot them when somebody\'s standing next to them, and they\'ll blow up.', 5500); } if (k && d > 4) { const da = Math.abs(angDiff(f.yaw, Math.atan2(k.x - f.x, k.z - f.z))), kc = clearTo(f.x, f.z, k.x, k.z, R) === 1, ks = da * 9 + hyp(k.x - f.x, k.z - f.z) * .55 - 5 + (k === this.tg ? -4 : 0); if (kc && ks < bs) { k.open = true; bs = ks; b = k; } } } return b; }
  shoot() {
    const G = GUNS[this.kind], f = this.foot, S = this.S; if (this.cd > 0 || this.re > 0 || S.mode !== 'ride' || !S.foot) return false; if (!(this.mag[this.kind] > 0)) { this.reload(); return true; }
    this.onShot?.(); this.mag[this.kind]--; this.cd = G.cd; this.kick = 1; this.snd.shot?.(this.kind, 1); const q = this.tg, R = f.room && !f.room.street ? f.room : null, h = q ? Math.atan2(q.x - f.x, q.z - f.z) : f.yaw; f.h += angDiff(f.h, h) * .8; const y = f.y + 1.44 - .38 * f.dk, a = [f.x + Math.sin(h) * .85 - Math.cos(h) * .03, y, f.z + Math.cos(h) * .85 + Math.sin(h) * .03]; this.air.flash(a, G.dmg > 2 ? .9 : .55); this.hud(1);
    const shots = this.kind === 'shotgun' ? 5 : 1; let hit = 0; for (let i = 0; i < shots; i++) { const d = q ? hyp(q.x - f.x, q.z - f.z) : 24, far = q ? 0 : 1, jit = this.kind === 'shotgun' ? rnd(-.09, .09) : rnd(-.012, .012), th = h + jit, X = f.x + Math.sin(th) * (d + 1.5), Z = f.z + Math.cos(th) * (d + 1.5), t = clearTo(f.x, f.z, X, Z, R), ok = q && t > d / (d + 1.6), ty = q ? q.y + (q.keg ? .5 : q.dk > .5 ? .75 : 1.15) + rnd(-.15, .15) : y; const k = t < 1 ? t : 1, B = [f.x + (X - f.x) * (ok ? d / (d + 1.5) : k), ty, f.z + (Z - f.z) * (ok ? d / (d + 1.5) : k)]; this.air.tracer(a, B); if (!ok) { if (t < 1 || far) { this.air.flash(B, .22, .09); if (Math.random() < .6) this.snd.ping?.(.7); } } if (ok) hit++; }
    if (q?.keg) { if (hit) this.kegs.boom(q, 1); if (this.mag[this.kind] <= 0) this.reload(); return true; }
    if (q && hit) { const d = hyp(q.x - f.x, q.z - f.z), P = (d < G.far * .45 ? 1 : clamp(1 - (d - G.far * .45) / G.far, .3, 1)) * (q.dk > .5 ? .5 : 1) * (this.real > 3 ? .78 : .95) * (q.st === 'move' ? .85 : 1); if (Math.random() < P) this.shotAt(q, G.dmg * (shots > 1 ? clamp(1.25 - d / G.far, .3, 1) : 1), h); else this.snd.ping?.(.5); }
    if (this.mag[this.kind] <= 0) this.reload(); return true;
  }
  /** a bullet finds one of them */
  shotAt(q, dmg, a, by) { if (q.hp <= 0) return; q.hp -= dmg; this.air.flash([q.x, q.y + 1.15, q.z], .3, .08); this.snd.thud?.(.5); q.vx = Math.sin(a) * 1.6; q.vz = Math.cos(a) * 1.6; q.m.walk(14.4); if (q.hp <= 0) this.drop(q, by); else if (!q.boss || Math.random() < .35) { q.st = q.st === 'aim' && Math.random() < .45 ? 'aim' : 'hurt'; if (q.st === 'hurt') q.t = q.boss ? .25 : .4; } }
  drop(q, by) {
    q.fd = Math.cos(q.yaw - Math.atan2(q.vx, q.vz)) > .25 && (this.gunfight || Math.random() < .5) ? -1 : 1; q.fv = .4; if (q.boss) base(q.m, 'yield'); else fall(q.m, q.fd); if (q.arm && q.m.gun) q.m.gun.visible = false;
    if (q.boss) { q.hp = 0; q.st = 'hold'; q.t = 1e9; this.held = q; if (q.m.gun) q.m.gun.visible = false; for (const p of this.up) { p.hp = 0; p.st = 'run'; p.t = 6; p.ra = Math.atan2(p.x - this.foot.x, p.z - this.foot.z); if (p.m.gun) p.m.gun.visible = false; } }
    else { q.st = 'down'; q.t = 1.7; if (this.gunfight) { q.dead = 1; if (q.m.gun) q.m.gun.visible = false; q.vx *= 1.6; q.vz *= 1.6; } else { q.vx *= 1.5; q.vz *= 1.5; if (Math.random() < .4) this.shout = { q, t: 1.75, s: pick(this.cry || GO) }; } }
    if (!this.up.length) { if (this.o.waves.length) this.wt = 1.5; else { this.won = 1.1; if (this.gunfight && this.on && (this.src?.n || 0) > 2) this.slow = .75; } }
  }
  // ================= your fists =================
  punch() {
    const f = this.foot, S = this.S; if (this.armed) { const n = this.up.reduce((b, q) => Math.min(b, hyp(q.x - f.x, q.z - f.z)), 99); if (n > 1.5) return this.shoot(); }
    if (!this.on || this.cd > 0 || !S.foot || S.mode !== 'ride') return false; this.side ^= 1; this.combo = this.ct > 0 ? this.combo + 1 : 1; this.ct = .75; const big = this.combo % 3 === 0; this.cd = big ? .46 : .27; f.act = { k: big ? 13 : 10 + this.side, t: 0, T: big ? .36 : .25 }; act(f.m, big ? 'boot' : this.side ? 'jabL' : 'jabR');
    let b = null, bd = 2.05; for (const q of this.up) { const dx = q.x - f.x, dz = q.z - f.z, d = hyp(dx, dz), a = Math.abs(angDiff(f.h, Math.atan2(dx, dz))), k = d + a * .5; if (d < 2.05 && a < 1.5 && k < bd + .8) { bd = k; b = q; } }
    if (!b) { this.snd.note?.(150, .07, 0, 'triangle', .18); return true; } const dx = b.x - f.x, dz = b.z - f.z, d = hyp(dx, dz) || 1, a = Math.atan2(dx, dz); f.h = a; if (d > 1.05) { this.lx = dx / d * (d - .95); this.lz = dz / d * (d - .95); this.lt = .1; }
    this.later = { q: b, big, a, t: .1 }; return true;
  }
  land(q, big, a) { if (q.hp <= 0) return; const early = q.st === 'wind' || q.st === 'aim'; q.hp -= (big ? 2 : 1) * (this.gunfight ? 1.5 : 1); q.st = 'hurt'; struck(q.m); q.t = big ? .7 : early ? .8 : .42; const p = big ? 7 : 3; q.vx = Math.sin(a) * p; q.vz = Math.cos(a) * p; this.stop = big ? .09 : .045; this.snd.thud?.(big ? 1.3 : .8); this.snd.note?.(big ? 82 : 130, .14, 0, 'sine', .9); this.word(q, early ? '!' : pick(OW), big); if (q.hp <= 0) this.drop(q); }
  word(q, s, big) { const p = document.createElement('b'); p.textContent = s; p.className = big ? 'big' : ''; this.box.append(p); this.words.push({ p, x: q.x, y: q.m.position.y + 1.75, z: q.z, t: .6, r: (Math.random() - .5) * 24 }); }
  hit(n = 1) {
    this.hp -= n; this.calm = 0; const f = this.foot; if (!this.armed) f.act = { k: 14, t: 0, T: .3 }; if (!this.re) struck(f.m); this.snd.hit?.(3); this.box.classList.remove('on'); void this.box.offsetWidth; this.box.classList.add('on'); if (this.hp > 0) return;
    const g = this.gunfight; this.on = false; this.lost = 7; for (const q of this.up) { q.st = 'laugh'; q.t = 0; act(q.m, 'laugh', { T: 6 }); } this.rest(); act(f.m, 'beaten', { T: 4.5 }); this.S.money = Math.max(0, this.S.money - 40); this.down = 0; if (this.onDown?.(g)) { this.lost = 9; return; } this.ui.toast(this.o.who, this.o.knives ? 'That\'s enough. Leave them. Somebody\'ll find them in the morning.' : g ? 'Leave that one. If we kill somebody, their whole family will come after us.' : 'That\'s enough. Leave them there. Go tell your grandmother that next time we won\'t be this nice.', 5000);
  }
  // ================= them =================
  /** who this one is after: you, or one of yours */
  choose(q, F) { let b = null, bs = 1e9; for (const t of F) { const s = hyp(t.x - q.x, t.z - q.z) + (t.me ? 0 : 3.5) + Math.random() * 5; if (s < bs) { bs = s; b = t; } } return b; }
  volley(q, T, d, R) {
    const G = GUNS[q.gun], h = Math.atan2(T.x - q.x, T.z - q.z), y = q.y + 1.42, a = [q.x + Math.sin(h) * .9, y, q.z + Math.cos(h) * .9]; this.air.flash(a, .5); this.snd.shot?.(q.gun, clamp(1.05 - d / 48, .12, .85)); q.kick = 1;
    const near = clearTo(q.x, q.z, T.x, T.z, R), hid = T.duck > .5 && cover(T.x, T.z, q.x, q.z, R); let P = near < 1 || T.me && this.out ? 0 : hid ? .04 : (T.duck > .5 ? .42 : .74) - clamp((T.v - 1) * .13, 0, .48) - clamp((d - 9) * .018, 0, .25); if (q.gun === 'auto') P *= .5; if (q.gun === 'shotgun') P *= d < 7 ? 1.3 : .45; const ok = Math.random() < P, o = ok ? 0 : rnd(.35, .8) * (Math.random() < .5 ? -1 : 1), k = near < 1 ? near : ok ? 1 : 1.35; const B = [q.x + (T.x + Math.cos(h) * o - q.x) * k, near < 1 ? y - .3 : T.y + (T.duck > .5 ? .8 : 1.2) + (ok ? 0 : rnd(-.3, .5)), q.z + (T.z - Math.sin(h) * o - q.z) * k]; this.air.tracer(a, B);
    if (ok) T.hit(q.gun === 'shotgun' && d < 6 ? 2 : 1); else { if (near < 1 || hid) this.air.flash(hid ? [T.x + Math.sin(h + PI) * .8, T.y + .8, T.z + Math.cos(h + PI) * .8] : B, .24, .09); if (T.me) this.snd.ping?.(.8); }
  }
  /** you have been sitting behind the same thing for too long */
  thrower(q, d, R) { const o = this.o; if (!this.kegs || !q.tg?.me || q.boss || !(o.heavy || o.fire) || this.camp < 3.2 || this.tc > 0 || d < 7 || d > 24 || !q.see && d > 18) return false; this.tc = rnd(9, 14); this.camp = 0; q.st = 'toss'; q.t = .75; q.did = 0; act(q.m, 'lob'); return true; }
  gunman(q, dt, F, R) { // move to somewhere with a clear line, take aim, fire, get down, again
    const f = this.foot; if (!q.tg || q.tg.hp <= 0 || (q.tt = (q.tt || 0) - dt) < 0) { q.tg = this.choose(q, F); q.tt = rnd(2.5, 5); } const T = q.tg; if (!T) return .05; const dx = T.x - q.x, dz = T.z - q.z, d = hyp(dx, dz) || 1, a = Math.atan2(dx, dz); let w = 16, g = 0; if ((q.lt -= dt) < 0) { q.lt = .22; q.see = clearTo(q.x, q.z, T.x, T.z, R) === 1; } q.no = q.see ? 0 : (q.no || 0) + dt; q.yaw += angDiff(q.yaw, a) * Math.min(1, dt * 8);
    if (q.st === 'move') {
      let tx = 0, tz = 0; const want = R ? Math.min(q.want, 5) : q.gun === 'shotgun' ? 5 : q.want; if (!q.see) { if (!R && q.no > 1.2 && d > 12) { if ((q.rt = (q.rt || 0) - dt) < 0 || !q.P) { q.rt = 1.2; const P = route(q.x, q.z, T.x, T.z).pts; q.P = P.find(p => hyp(p[0] - q.x, p[1] - q.z) > 3.5) || [T.x, T.z]; } const px = q.P[0] - q.x, pz = q.P[1] - q.z, l = hyp(px, pz) || 1; tx = px / l; tz = pz / l; } else { tx = dx / d + dz / d * q.side * .7; tz = dz / d - dx / d * q.side * .7; if (q.no > 2.5 && Math.random() < dt) q.side *= -1; } } else { const k = clamp((d - want) * .5, -1, 1); tx = dx / d * k + dz / d * q.side * .55; tz = dz / d * k - dx / d * q.side * .55; if (Math.random() < dt * .35) q.side *= -1; }
      const l = hyp(tx, tz) || 1, sp = (q.see ? 2.3 : 4.6) * Math.min(1, l); q.gx = tx / l * sp; q.gz = tz / l * sp; w = 16 + clamp(sp / 4.6, 0, .98); if (q.t < 0 && q.see && d < 30 && this.aiming < (this.up.length > 3 ? 3 : 2)) { q.st = 'aim'; q.T = q.t = (q.boss ? .65 : .8) + Math.random() * .3; this.aiming++; }
      if (q.t < 0 && this.thrower(q, d, R)) return w;
    } else if (q.st === 'toss') { w = 15 + clamp(1 - q.t / .75, 0, .99); if (!q.did && q.t < .2) { q.did = 1; this.kegs.toss({ x: q.x, y: q.y, z: q.z }, { x: T.x, y: T.y, z: T.z }, R); this.snd.whoosh?.(); const c = this.mates?.(); this.ui.toast(c || q.name || 'Somebody', pick(['Bottle! Move!', 'Fire! Get out of there!', 'They\'re trying to burn you out! Move!']), 2200); } if (q.t < 0) { q.st = 'move'; q.t = .8; }
    } else if (q.st === 'aim') { g = 1; if (!q.see && Math.random() < dt * 3) { q.st = 'move'; q.t = .3; } else if (q.t < 0) { q.st = 'fire'; q.n = q.gun === 'auto' ? 4 : q.boss ? 2 : 1; q.t = 0; } }
    else if (q.st === 'fire') { if (q.t <= 0) { this.volley(q, T, d, R); q.t = q.gun === 'auto' ? .1 : .28; if (--q.n <= 0) { q.st = Math.random() < .5 ? 'duck' : 'move'; q.t = q.st === 'duck' ? rnd(1, 1.6) : rnd(.45, 1.35); if (q.st === 'duck') act(q.m, q.gun === 'shotgun' ? 'shells' : 'reload', { T: q.t }); } } }
    else if (q.st === 'duck') { w = 17 + Math.min(.99, q.dk); if (q.t < 0) { q.st = 'move'; q.t = rnd(.2, 1); } } else if (q.st === 'hurt') { w = 14.6; if (q.t < 0) { q.st = 'move'; q.t = rnd(.3, .9); } } else { q.st = 'move'; q.t = rnd(.5, 1.6); }
    q.g = g ? clamp(1 - q.t / q.T, 0, 1) : 0; return w;
  }
  fists(q, dt, F) {
    if (!q.tg || q.tg.hp <= 0 || q.st === 'move' && (q.tt = (q.tt || 0) - dt) < 0) { q.tg = this.choose(q, F); q.tt = rnd(2, 4); } const T = q.tg; if (!T) return .05; const dx = T.x - q.x, dz = T.z - q.z, d = hyp(dx, dz) || 1, a = Math.atan2(dx, dz), mine = T.me, busy = mine ? this.busy : 0, long = q.arm === 'bat' || q.arm === 'pipe', wd = long ? .68 : .5, in1 = long ? 1.45 : 1.05; let w = 12;
    if (q.st === 'move') { q.yaw += angDiff(q.yaw, a) * Math.min(1, dt * 9); const go = q.t < 0 && busy < 2, want = go ? in1 : 2.3 + q.side * .3, k = clamp((d - want) * 2, -1, 1), sp = go || d > 6 ? 3.6 : 2.1; q.gx = dx / d * k * sp + dz / d * q.side * (want > 2 ? .9 : 0); q.gz = dz / d * k * sp - dx / d * q.side * (want > 2 ? .9 : 0); w = d > 5 ? 1.1 : 12.2; if (q.t < 0 && d < in1 + .3 && busy < 2) { q.st = 'wind'; q.t = wd; if (q.arm) act(q.m, long ? 'cock' : 'dirk', { T: wd }); if (mine) this.busy++; } }
    else if (q.st === 'wind') { q.yaw += angDiff(q.yaw, a) * Math.min(1, dt * 7); w = 15 + clamp(1 - q.t / wd, 0, .99); if (q.t < 0) { q.st = 'hit'; q.t = .26; q.did = 0; act(q.m, q.arm ? long ? 'swat' : 'stab' : 'jabR'); } }
    else if (q.st === 'hit') { const k = 1 - q.t / .26; w = 10 + clamp(Math.sin(k * PI), 0, .99); q.gx = Math.sin(q.yaw) * 2.2; q.gz = Math.cos(q.yaw) * 2.2; if (!q.did && k > .4) { q.did = 1; if (d < in1 + .4 && Math.abs(angDiff(q.yaw, a)) < .8) T.hit(long ? 2 : 1); } if (q.t < 0) { q.st = 'move'; q.t = rnd(1.1, 2.7); } }
    else if (q.st === 'hurt') { w = 14.6; if (q.t < 0) { q.st = 'move'; q.t = rnd(.3, 1.2); } } else { q.st = 'move'; q.t = rnd(.8, 1.8); } return w;
  }
  /** a body goes slowly at first, and then all at once */
  topple(q, dt) { if (q.tilt >= 1.52) return; q.fv = Math.min(5.5, (q.fv ?? .4) + dt * 11); q.tilt += q.fv * dt; if (q.tilt >= 1.52) { q.tilt = 1.52; if (hyp(q.x - this.foot.x, q.z - this.foot.z) < 16) this.snd.thud?.(.5); } }
  step(dt, playing) {
    for (const w of [...this.words]) { w.t -= dt; const v = this.v ||= new THREE.Vector3(); v.set(w.x, w.y + (.6 - w.t) * .8, w.z).project(this.cam); if (w.t <= 0 || v.z > 1) { w.p.remove(); this.words.splice(this.words.indexOf(w), 1); continue; } const k = Math.min(1, (.6 - w.t) * 9); w.p.style.transform = `translate(${((v.x * .5 + .5) * innerWidth).toFixed(1)}px,${((.5 - v.y * .5) * innerHeight).toFixed(1)}px) translate(-50%,-50%) rotate(${w.r | 0}deg) scale(${(.5 + k * .6).toFixed(2)})`; w.p.style.opacity = Math.min(1, w.t * 4); }
    this.air.step(dt); const f = this.foot, S = this.S; for (const q of [...this.old]) { this.topple(q, dt); q.m.rotation.set(-q.tilt * (q.fd || 1), q.yaw, 0, 'YXZ'); q.age = (q.age || 0) + dt; const d = hyp(q.x - f.x, q.z - f.z); if (d > 60 || q.age > 25 && (d > 18 || Math.abs(angDiff(f.yaw, Math.atan2(q.x - f.x, q.z - f.z))) > 1.4)) { this.clean(q); this.old.splice(this.old.indexOf(q), 1); } }
    if (!this.e.length || !this.o) return; if (this.stop > 0) { this.stop -= dt; dt *= .08; } this.cd -= dt; this.ct -= dt; this.kick = Math.max(0, this.kick - dt * 7); const o = this.o, R = o.R || null, G = this.gunfight;
    if (this.lt > 0) { const k = Math.min(1, dt / this.lt); f.x += this.lx * k; f.z += this.lz * k; this.lx *= 1 - k; this.lz *= 1 - k; this.lt -= dt; f.resolve(); }
    if (this.later && (this.later.t -= dt) < 0) { const l = this.later; this.later = null; if (hyp(l.q.x - f.x, l.q.z - f.z) < 1.75) this.land(l.q, l.big, l.a); }
    if (this.shout && (this.shout.t -= dt) < 0) { this.ui.toast(o.who || 'Somebody', this.shout.s, 2600); this.shout = null; }
    const here = R ? f.room === R : !f.room || f.room.street, d0 = hyp(o.x - f.x, o.z - f.z), nearest = this.up.reduce((b, q) => Math.min(b, hyp(q.x - f.x, q.z - f.z)), 99); this.hold = Math.max(0, this.hold - dt); this.idle = this.on || nearest > 38 || S.mode !== 'ride' ? 0 : (this.idle || 0) + dt; if (!this.on && !this.lost && !this.hold && playing && S.foot && here && this.up.length && S.mode === 'ride' && (R || (G ? nearest < (this.idle > 2.5 ? 36 : 17) && this.up.some(q => hyp(q.x - f.x, q.z - f.z) < (this.idle > 2.5 ? 38 : 20) && clearTo(f.x, f.z, q.x, q.z) === 1) : d0 < 7))) this.start();
    if (this.lost > 0 && (this.lost -= dt) <= 0) { this.lost = 0; this.hp = this.max(); for (const q of this.up) { q.st = 'idle'; q.hp = Math.max(q.hp, Math.min(q.top, 2)); } } this.away = this.on && S.foot && !here ? (this.away || 0) + dt : 0; if (this.on && (!S.foot && (this.rode = (this.rode || 0) + dt) > .5 || this.away > (G ? 7 : 2) || !R && Math.min(d0, nearest) > (G ? 58 : 26))) { this.rode = 0; this.away = 0; this.on = false; this.rest(); for (const q of this.up) q.st = 'idle'; this.hp = this.max(); this.stale = 1; } if (this.stale && !this.on && this.up.length && d0 > 34 && nearest > 24) { this.stale = 0; if (this.o.now) { const o1 = this.src; this.retry(); this.src = o1; } else this.retry(); return; }
    const live = this.on && S.mode === 'ride', g = this.armed; this.real = f.real; this.busy = this.e.filter(q => q.hp > 0 && (q.st === 'wind' || q.st === 'hit') && q.tg?.me).length; this.aiming = this.e.filter(q => q.hp > 0 && (q.st === 'aim' || q.st === 'fire')).length;
    // you
    if (g) { const G1 = GUNS[this.kind]; this.duckk = f.dk; f.armed = 1; f.duck = this.duck; if ((this.tq = (this.tq || 0) - dt) < 0 || !this.tg || this.tg.hp <= 0) { this.tq = .15; this.tg = this.mark(); } const q = this.tg; if (live && q) { const a = Math.atan2(q.x - f.x, q.z - f.z); f.lock = a; if (!this.drag) f.yaw += angDiff(f.yaw, a) * Math.min(1, dt * 1.5); } else f.lock = null; if (this.re > 0 && (this.re -= dt) <= 0) { this.mag[this.kind] = G1.mag; this.hud(1); } const k = this.inp?.k, tr = this.inp?.trig; if (live && tr && !this.tr0) this.punch(); this.tr0 = tr; if (live && this.held1(k) && (G1.hold || (this.hot = (this.hot || 0) + dt) > .32 && this.cd < -G1.cd * .25)) this.punch(); if (!this.held1(k)) this.hot = 0; hold(f.m, !f.fp || f.fk < .5, f.dk, this.kick); this.calm += dt; if (this.calm > 5 && this.hp < this.max()) { this.calm = 3.6; this.hp++; } this.covered = this.duck && this.up.some(p => p.gun && cover(f.x, f.z, p.x, p.z, R)); this.hud(); } else if (f.armed) this.rest();
    if (live) { this.tc = (this.tc || 0) - dt; this.camp = (f.real || 0) < .5 && (this.duck || this.covered) ? (this.camp || 0) + dt : Math.max(0, (this.camp || 0) - dt * 3); for (const p of this.kegs?.fire || []) if (p.hot) { p.h -= dt; if (p.h < 0 && here && Math.abs(f.y - p.y) < 1.2 && hyp(f.x - p.x, f.z - p.z) < 1.75) { p.h = .85; this.hit(1); if (!this.on) break; } for (const q of this.up) if (hyp(q.x - p.x, q.z - p.z) < 1.4 && Math.random() < dt * .9) this.shotAt(q, 1, q.yaw + PI); } }
    this.reticle(g && live ? this.tg : null); const me = this.me ||= { me: 1, hit: n => this.hit(n) }; this.out = !here; Object.assign(me, { x: f.x, z: f.z, y: f.y, hp: this.hp, v: f.real || 0, duck: f.dk }); const F = [me, ...(this.friends?.(R) || [])], lines = [];
    for (const q of this.e) {
      const dx = f.x - q.x, dz = f.z - q.z, d = hyp(dx, dz) || 1, a = Math.atan2(dx, dz); let w = .06; q.gx = q.gz = 0; q.t -= dt; q.g = 0; if (playing) this.astray(q, d, dt);
      if (q.hp > 0 && live) w = q.gun ? this.gunman(q, dt, F, R) : this.fists(q, dt, F);
      else if (q.hp > 0) { if (d < 14) q.yaw += angDiff(q.yaw, a) * Math.min(1, dt * 3); w = .06; }
      else if (q.st === 'hold') { w = 18.62; q.dk = .62; if (d < 14) q.yaw += angDiff(q.yaw, a) * Math.min(1, dt * 3); }
      else if (q.st === 'down') { this.topple(q, dt); w = .05; if (!q.dead && q.t < 0) { rise(q.m); q.st = 'run'; q.t = 6; q.ra = a + PI + (Math.random() - .5); } }
      else if (q.st === 'run' || q.st === 'flee') { q.tilt = damp(q.tilt, 0, 6, dt); if (q.tilt < .2) { q.yaw += angDiff(q.yaw, q.ra) * Math.min(1, dt * 8); const sp = q.st === 'flee' ? 6.4 : 5; q.gx = Math.sin(q.yaw) * sp; q.gz = Math.cos(q.yaw) * sp; w = 1.35; } if (q.t < 0 || q.st === 'flee' && d > 45) q.m.visible = false; }
      q.dk = damp(q.dk, q.st === 'duck' ? 1 : 0, 9, dt); q.kick = Math.max(0, (q.kick || 0) - dt * 6); q.vx *= Math.exp(-7 * dt); q.vz *= Math.exp(-7 * dt); q.x += (q.gx + q.vx) * dt; q.z += (q.gz + q.vz) * dt; for (const p of this.e) if (p !== q && p.hp > 0 && q.hp > 0) { const ex = q.x - p.x, ez = q.z - p.z, l = hyp(ex, ez); if (l < .8 && l > .01) { q.x += ex / l * (.8 - l) * .3; q.z += ez / l * (.8 - l) * .3; } } if (q.hp > 0 && d < .62) { q.x -= dx / d * (.62 - d); q.z -= dz / d * (.62 - d); }
      if (!['run', 'flee'].includes(q.st) || q.t > 4.5) push(q, .28, R); if (!R || R.open) this.foot.keep?.(q, dt, R); const y = floorAt(q.x, q.z, R, q.y); q.y = q.y === undefined ? y : damp(q.y, y, 14, dt); if (R && q.st !== 'run') q.m.visible = !this.inner || this.inner.live.has(R); q.m.position.set(q.x, q.y + Math.sin(q.tilt) * .14, q.z); q.m.rotation.set(-q.tilt * (q.fd || 1), q.yaw, 0, 'YXZ'); q.m.walk(w >= 16 && w < 17 && q.hp > 0 && dt > 0 ? strides(q, 5, dt) : w); if (q.gun) hold(q.m, q.hp > 0 && (live || q.st === 'idle') && w >= 16 && w < 18, w >= 17 ? q.dk : 0, q.kick); else if (q.arm) wield(q.m, q.hp > 0);
      if (q.g > 0 && q.tg) { const T = q.tg, h = Math.atan2(T.x - q.x, T.z - q.z); lines.push([[q.x + Math.sin(h) * .85, q.y + 1.42, q.z + Math.cos(h) * .85], [T.x, T.y + (T.duck > .5 ? .8 : 1.2), T.z], T.me ? q.g : q.g * .4, T.me]); }
    }
    this.air.lines(live ? lines : []); this.sides(live ? lines.filter(l => l[3]) : []);
    if (this.wt > 0 && (this.wt -= dt) <= 0) { this.wt = 0; const n = o.waves.shift(); this.spawn(n, false); const c = this.mates?.(); if (!o.waves.length && o.lastSay) this.ui.toast(o.lastSay[0], o.lastSay[1], 5000); else if (c) this.ui.toast(c, pick(MORE), 2800); }
    if (this.won > 0 && (this.won -= dt) <= 0) { this.won = 0; this.on = false; this.rest(); this.gone = 8; this.stale = 0; this.onWin?.(); o.done?.(); } if (!this.held && this.gone > 0 && (this.gone -= dt) <= 0) { this.gone = 0; if (!this.up.length) this.end(); }
  }
  // ================= what you see of it =================
  /** a red mark towards anybody who is taking aim from outside the picture. l: [where from, where to, how far on] */
  sides(l) {
    const W = this.wr ||= [0, 1, 2].map(() => { const e = document.createElement('div'); e.className = 'aimer'; this.sight.after(e); return e; }), c = this.cam, v = this.v2 ||= new THREE.Vector3(); let n = 0;
    for (const [a, , g] of l) { if (n > 2) break; v.set(a[0], a[1], a[2]).project(c); if (v.z < 1 && Math.abs(v.x) < .98 && Math.abs(v.y) < 1) continue; const d = c.getWorldDirection(v), h = hyp(d.x, d.z) || 1, X = a[0] - c.position.x, Z = a[2] - c.position.z, r = (-X * d.z + Z * d.x) / h, f = (X * d.x + Z * d.z) / h, q = Math.atan2(r, f), e = W[n++]; e.style.opacity = .35 + .65 * g; e.style.transform = `translate(${innerWidth * (.5 + Math.sin(q) * .36)}px,${innerHeight * (.45 - Math.cos(q) * .25)}px) translate(-50%,-50%) rotate(${q}rad)`; }
    for (let i = 0; i < 3; i++) if (i >= n && W[i].style.opacity !== '0') W[i].style.opacity = '0';
  }
  reticle(q) { const s = this.sight; if (!q) { if (s.className) s.className = ''; return; } const v = this.v ||= new THREE.Vector3(); v.set(q.x, (q.y || 0) + (q.keg ? .55 : q.dk > .5 ? .75 : 1.15), q.z).project(this.cam); if (v.z > 1 || Math.abs(v.x) > 1.05) { s.className = ''; return; } s.className = q.keg ? 'on keg' : q.open ? 'on' : 'on no'; const d = hyp(q.x - this.foot.x, q.z - this.foot.z), z = clamp(420 / (d + 3), 26, 84); s.style.transform = `translate(${((v.x * .5 + .5) * innerWidth).toFixed(1)}px,${((.5 - v.y * .5) * innerHeight).toFixed(1)}px) translate(-50%,-50%)`; s.style.width = s.style.height = z.toFixed(0) + 'px'; s.style.setProperty('--h', clamp(q.hp / q.top, 0, 1).toFixed(2)); }
  hud() { const e = this.am; if (!e) return; const G = GUNS[this.kind], n = this.mag[this.kind] ?? G.mag, t = this.armed || this.road ? `${G.s}|${this.re > 0 ? 'Reloading' : `${n} / ${G.mag}`}|${this.road ? '' : this.covered ? 'In cover' : this.duck ? 'Down, no cover' : ''}` : ''; if (t === this.ht) return; this.ht = t; const p = t.split('|'); e.innerHTML = t ? `<b>${p[0]}</b><span>${p[1]}</span>${p[2] ? `<i>${p[2]}</i>` : ''}` : ''; }
}

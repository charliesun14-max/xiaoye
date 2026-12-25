// One of your crew at the wheel, and you in the seat beside them. You both get out and walk round the car to change places.
// They stop at the lights, talk, and if somebody comes after you they drive for their life while you shoot out of the window.
import { THREE, clamp, angDiff, lerp } from './core.js';
import { CITY } from './where.js';
import { Auto, begin, lane } from './auto.js';
import { act, base, rest, inCar } from './acts.js';
import { under } from './drive.js';
import { GUNS, open, clearTo } from './guns.js';
import { SHOP } from './garage.js';
import { signalAt } from './sim.js';
import { SKILL, WHEEL, ASKS } from './wheeltext.js';

const { sin, cos, hypot: hyp, atan2, min, max, abs, random } = Math, PI = Math.PI, pick = a => a[random() * a.length | 0];
const OUT = .42, IN = .6, WALK = 3.9;

export class Wheelman {
  /** c: S ui snd cam world walk rider drive traffic law chaser jobs runs safe crew hud goal help posse record() */
  constructor(c) { Object.assign(this, c); this.q = null; this.V = null; this.s = null; this.t = 0; this.hot = 0; this.said = {}; this.clear(); const D = this.drive, g = D.onGuest; D.onGuest = V => V.wm ? this.sat() : g?.(V); }
  clear() { this.dest = null; this.tour = 0; this.fast = 0; this.end = 0; this.wait = 0; this.gone = 0; }
  /** they're driving and you're beside them */
  get on() { const V = this.V; return !!V && this.drive.V === V && V.guest === 1 && !!this.q; }
  say(k, ms = 4200) { const q = this.q, l = WHEEL[q?.k]?.[k]; if (l) { this.crew.say(q, pick(l), ms); this.crew.bt = max(this.crew.bt || 0, 16); } }
  /** could they take this one? */
  can(V) { return !!V && V.q.med === 'road' && V.q.s.length > 1 && !V.dead && !V.hail && !V.npc && (V === this.V || !V.auto && !V.job); }
  /** who'd do it: whoever's in front, or anybody who's in the car */
  who(V) { const l = this.crew.on.filter(q => q.V === V && q.st === 'in' && !q.i && !q.o && !q.sw && q.act !== 'down' && SKILL[q.k]); return l.find(q => q.seat === 1) || l[0] || null; }
  get calm() { const S = this.S; return S.mode === 'ride' && !S.foot && !this.drive.seq && !this.drive.lock && !(S.film > 0) && !this.world.frozen && !this.runs?.on && !this.taxi?.on && !this.jobs.fighting; }
  action() { if (!this.calm) return null; if (this.armed) return this.tg ? { id: 'wheel' } : null; if (this.on) return this.end ? null : { id: 'wheel' }; const V = this.rider.car; return V && abs(this.rider.v) < 1.2 && !this.law.heat && this.can(V) && this.who(V) ? { id: 'wheel' } : null; }
  text() { return this.armed ? 'Shoot out the tires' : this.on ? ASKS.talk1(this.q.name) : ASKS.let1(this.who(this.rider.car)?.name || 'them'); }
  do() { if (this.armed) this.tires(); else if (this.on) this.ask(); else { const V = this.rider.car, q = this.who(V); if (q) this.swap(V, q, 1); } }
  /** on foot beside a car: an order for whoever's nearest */
  offer(l) {
    if (this.walk.foot.wet || this.runs?.on || this.jobs.job?.('x') && !this.posse.mine) return null; const n = this.drive.near(), V = n?.V; if (!this.can(V)) return null; const q = l.filter(q => SKILL[q.k] && !q.job && hyp(q.x - V.x, q.z - V.z) < 14 && !q.R).sort((a, b) => hyp(a.x - V.x, a.z - V.z) - hyp(b.x - V.x, b.z - V.z))[0]; if (!q || ![.62, 1.1].some(o => open(...V.side(-1, o, V.q.s[1][2]), .28))) return null;
    return { t: `${q.name.split(' ')[0]}, ${ASKS.drive.toLowerCase()}`, f: () => { this.clear(); this.V = V; this.q = q; V.wm = q; V.guest = 1; q.wait = false; q.path.length = 0; V.mine = 1; act(this.walk.foot.m, 'point'); this.drive.enter(V); } };
  }
  // ================= changing places =================
  /** the way round from one door to another: over the bonnet end or the boot end. Nothing if there isn't one */
  path(V, a, b, e) { const L = V.l / 2 + .55, sa = V.q.s[a][0] > 0 ? 1 : -1, sb = V.q.s[b][0] > 0 ? 1 : -1, P = [V.side(sa, .62, V.q.s[a][2])]; if (sa !== sb) P.push(V.side(sa, .55, e * L), V.side(sb, .55, e * L)); P.push(V.side(sb, .62, V.q.s[b][2])); return P.every(([x, z]) => open(x, z, .24)) ? P : null; }
  /** give: 1 they take the wheel, 0 you do */
  swap(V, q, give) {
    const n = q.seat, mine = give ? [0, 1] : [1, 0], theirs = give ? [n, 0] : [0, 1]; let A = null, B = null; for (const e of [1, -1]) { const a = this.path(V, ...mine, e), b = this.path(V, ...theirs, -e); if (a && b) { A = a; B = b; break; } A ||= a; B ||= b; }
    if (!A || !B) { this.ui.pop('There\'s no room to open the doors here'); return false; } if (!give) this.say('back', 2400); else { this.clear(); this.V = V; this.q = q; }
    const w = (m, P, [from, to], d) => ({ m, P, from, to, t: -d, st: 'sit', x: 0, y: 0, z: 0, h: V.h }); V.auto?.off1(); this.drive.seq = this.s = { k: 'swap', V, q, give, t: 0, W: [w(this.walk.foot.m, A, mine, 0), w(q.m, B, theirs, .22)] }; this.walk.ease(1); return true;
  }
  /** drive.js hands over here while it's going on */
  play(s, dt) {
    const { V, q } = s, f = this.walk.foot; V.root.updateMatrixWorld(true); const seat = (n, m) => (this.v ||= this.cam.position.clone()).set(V.q.s[n][0], V.q.s[n][1] + (m.A?.V[12] || 0), V.q.s[n][2]).applyMatrix4(V.body.matrixWorld);
    if (!s.go) { const m = f.m; m.position.copy(seat(s.W[0].from, m)); m.quaternion.setFromRotationMatrix(V.body.matrixWorld); m.walk(.05); if (abs(this.rider.v) > .22) return; s.go = 1; q.sw = 1; this.rider.v = 0; }
    s.t += dt; let done = 0; for (const o of s.W) {
      const { m } = o; if (o.st === 'end') { done++; m.position.copy(seat(o.to, m)); m.quaternion.setFromRotationMatrix(V.body.matrixWorld); m.walk(.05); continue; } o.t += dt; if (o.t < 0) continue; const T = o.T0 ??= { ...{ x: seat(o.from, m).x, y: this.v.y, z: this.v.z, h: V.h } };
      if (o.st === 'sit') { o.st = 'out'; o.t = 0; m.cast.visible = true; rest(m); base(m, null); act(m, 'swing', { T: .3 }); this.snd.tick?.(); if (o.from === 0) V.open = 1; }
      if (o.st === 'out') { const k = clamp(o.t / OUT, 0, 1), e = k * k * (3 - 2 * k), [x, z] = o.P[0], g = under(x, z, V.y + 1).h, a = V.h + (V.q.s[o.from][0] > 0 ? PI / 2 : -PI / 2); o.x = lerp(T.x, x, e); o.z = lerp(T.z, z, e); o.y = lerp(T.y, g, e); o.h = T.h + angDiff(T.h, a) * e; m.walk(.05); if (k >= 1) { o.st = 'walk'; o.i = 1; } }
      else if (o.st === 'walk') { const g = o.P[o.i], dx = g[0] - o.x, dz = g[1] - o.z, L = hyp(dx, dz), v = WALK * dt; if (L > .02) o.h += angDiff(o.h, atan2(dx, dz)) * min(1, dt * 11); if (L <= v) { o.x = g[0]; o.z = g[1]; if (++o.i >= o.P.length) { o.st = 'in'; o.t = 0; o.T0 = { x: o.x, y: o.y, z: o.z, h: o.h }; act(m, 'swing', { T: .34 }); base(m, inCar(V, o.to ? 'seat' : 'drive')); if (o.to === 0) V.open = 1; } } else { o.x += dx / L * v; o.z += dz / L * v; } o.y += (under(o.x, o.z, V.y + 1).h - o.y) * min(1, dt * 14); m.walk(.95); }
      else { const k = clamp(o.t / IN, 0, 1), e = k * k * (3 - 2 * k), p = seat(o.to, m); o.x = lerp(T.x, p.x, e); o.y = lerp(T.y, p.y, e) + sin(k * PI) * .1; o.z = lerp(T.z, p.z, e); o.h = T.h + angDiff(T.h, V.h) * e; m.walk(.05); if (k >= 1) { o.st = 'end'; m.cast.visible = false; this.snd.thud?.(.3); if (o.to === 0) V.open = 0; } }
      m.position.set(o.x, o.y, o.z); m.rotation.set(0, o.h, 0); if (m === q.m) { q.x = o.x; q.y = o.y; q.z = o.z; q.yaw = o.h; }
    }
    if (done < 2) return; this.s = null; q.sw = 0; q.seat = s.give ? 0 : 1; if (s.give) { V.wm = q; V.guest = 1; V.mine ??= 1; } else { V.wm = null; V.guest = 0; this.V = this.q = null; this.clear(); } this.drive.seat(V);
  }
  /** you've sat down. Are they in yet? */
  sat() { this.wait = 1; this.w = 0; }
  // ================= where to =================
  places() {
    const V = this.V, J = this.goal(), L = [], add = (n, x, z) => { if (Number.isFinite(x) && hyp(x - V.x, z - V.z) > 40 && !L.some(q => hyp(q.x - x, q.z - z) < 8)) L.push({ n, x, z }); }; if (J) add(J.n, J.x, J.z); const P = this.S.pin; if (P) add(`The place on your map${P.name ? `, ${P.name}` : ''}`, P.x, P.z); for (const h of this.safe.list().filter(h => h.on)) { const g = this.safe.goal(h.id), p = g && this.jobs.lx(g.R); if (p && (h.here || L.length < 3)) add(h.n, p.x, p.z); } add(SHOP.en, SHOP.x + sin(SHOP.h * PI / 2) * 8, SHOP.z + cos(SHOP.h * PI / 2) * 8); return L.slice(0, 4);
  }
  get moving() { const a = this.V?.auto; return !!a && !a.stop && !a.done; }
  ask(more) {
    const S = this.S, q = this.q, O = [], add = (t, f) => O.push([t, f]), go = this.moving && !more; if (go) { add(this.fast ? ASKS.slow : ASKS.fast, () => this.hurry()); add(ASKS.other, () => this.ask(1)); if (!this.tour) add(ASKS.tour, () => this.round()); add(ASKS.pull, () => this.pull()); } else { for (const p of this.places()) add(p.n, () => this.go(p)); add(ASKS.tour, () => this.round()); }
    add(ASKS.me, () => { if (this.moving) { this.pull(2); return; } this.swap(this.V, q, 0); }); add(go || more ? ASKS.keep : ASKS.none, null); S.mode = 'talk'; this.world.frozen = true; this.hud(false); this.frame();
    this.ui.choose(q.name, q.zh || '', pick(go || more ? ['Yeah?', 'What is it?'] : WHEEL[q.k].ask), O.map(o => o[0]), i => { this.film(null); S.mode = 'ride'; this.world.frozen = false; this.hud(true); O[i]?.[1]?.(); });
  }
  /** the two of you through the windshield, from whichever side there's room on */
  frame() { const V = this.V, s = V.q.s[0], y = V.y + s[1] + .38, cx = V.x + sin(V.h) * s[2], cz = V.z + cos(V.h) * s[2], d = 3.5 + max(0, V.w - 1.8); for (const a of [.45, -.45, .15]) { const x = cx + sin(V.h + a) * d, z = cz + cos(V.h + a) * d; if (clearTo(cx, cz, x, z) < 1 || !open(x, z, .2)) continue; this.film({ pos: new THREE.Vector3(x, y + 1.42, z), tgt: new THREE.Vector3(cx, y + .42, cz), k: 1, fov: 38, t: 0, dur: 1e6, sway: 1 }); return; } }
  how() { const k = SKILL[this.q.k], f = this.fast || this.hot, q = this.V.q; return { v: min(q.max, f ? k.h : k.f), acc: f ? 6.4 : undefined, rush: f || !k.red ? 1 : 0, racer: f ? 1 : 0, hot: this.hot, grip: this.hot ? k.g : 0, sig: () => signalAt(this.traffic.clock) }; }
  set(T) { const V = this.V; this.end = 0; if (V.auto) { Object.assign(V.auto.o, this.how()); V.auto.to(T); } else { V.auto = new Auto(this.drive, V, T, this.how()); V.auto.to(T); } V.auto.onEnd = () => this.tour || this.hot ? this.next() : this.arrive(); }
  go(p) { const T = begin(this.V, p.x, p.z, 1); if (!T) { this.say('no'); return false; } this.tour = 0; this.dest = p; this.set(T); this.say('go', 2800); return true; }
  round() { this.tour = 1; this.dest = null; if (this.next()) this.say('tour', 3200); else this.say('no'); }
  /** one corner after another. With somebody behind you, away from them */
  next() {
    const V = this.V, h = this.hot && this.foes(); let b = null, bs = -1e9; for (let i = 0; i < (h ? 9 : 14); i++) { const x = clamp(V.x + (random() - .5) * 460, -335, 285), z = clamp(V.z + (random() - .5) * 460, -250, 255), T = begin(V, x, z, 0); if (!T || T.L < 90) continue; const s = h ? min(...h.map(o => hyp(o.x - x, o.z - z)), 260) + T.L * .3 : random() * 50; if (s > bs) { bs = s; b = T; } if (!h) break; }
    if (!b) { this.pull(); return false; } this.set(b); V.auto.o.thru = 1; return true;
  }
  foes() { const l = [...this.law.u.filter(q => q.on), ...(this.chaser.on ? this.chaser.up : [])]; return l.length ? l : null; }
  hurry() { this.fast = this.fast ? 0 : 1; this.say(this.fast ? 'fast' : 'slow', 2800); this.pace(); }
  pace() { const a = this.V?.auto; if (a) { const o = a.o, { thru } = o; Object.assign(o, this.how(), { thru }); } }
  arrive() { this.dest = null; this.say('there', 3000); }
  /** pull in here. then: 1 you're getting out, 2 you want the wheel */
  pull(then = 0) { const a = this.V?.auto; this.tour = 0; this.dest = null; this.end = 1; this.then = then; if (a) a.stop = 1; if (!then) this.say('stop', 2200); }
  /** F */
  out() { if (this.s) return; if (abs(this.rider.v) < 1.5) { this.drive.leave(); return; } if (!this.end || this.then !== 1) this.pull(1); }
  // ================= every frame =================
  step(dt) {
    document.body.classList.toggle('sat', this.on); this.aim(dt); if (this.s && this.drive.seq !== this.s) { this.s.q.sw = 0; this.s = null; } const V = this.V, q = this.q; if (!V || this.s) return;
    if (this.drive.V !== V || V.gone || V.dead || !this.crew.on.includes(q)) { const here = this.drive.V === V && !V.dead && !V.gone; this.off(); if (here) this.over(V); return; } if (this.S.mode !== 'ride' || this.world.frozen) return; this.t += dt;
    if (this.wait) { this.w += dt; if (q.st === 'in' && q.V === V && !q.i) { this.wait = 0; this.posse?.gain(q.k, 3); if (!this.S.rode) { this.S.rode = 1; this.help('Look around while they drive. E to say where, or to take the wheel. F to get out. If somebody\'s after you, you can shoot from here.', 'Look around while they drive. Use the button to say where, or to take the wheel. If somebody\'s after you, you can shoot from here.'); } this.walk.wait(() => { if (this.on && !this.moving && this.calm) this.ask(); }, 350); } else if (this.w > 14) { this.off(); this.over(V); } return; }
    // somebody's after you
    const hot = !!(this.law.heat || this.chaser.on); if (hot !== !!this.hot) { this.hot = hot ? 1 : 0; if (hot) { this.say('run', 2800); this.pace(); if (!this.moving || this.end !== 1) { if (!this.dest || hyp(this.dest.x - V.x, this.dest.z - V.z) < 120) this.next(); } } else { this.say('lost', 3600); this.pace(); if (this.dest) this.go(this.dest); else if (!this.tour) this.pull(3); } }
    if (this.hot && V.auto?.why && (this.hk = (this.hk || 0) - dt) < 0) { this.hk = 2.2; this.traffic.hoot = 1.8; this.snd.horn?.(true); }
    if (this.hot && this.tour === 0 && V.auto?.done && !V.auto.o.thru) this.next();
    if (this.end && abs(V.v) < .25) { const n = this.then; this.end = 0; this.then = 0; if (n === 1) this.drive.leave(); else if (n === 2) { V.auto?.off1(); this.swap(V, q, 0); } return; }
    // and now and then they talk
    if (this.moving && !this.hot && !this.foes()) { this.gone += dt; const L = WHEEL[q.k].talk, i = this.said[q.k] || 0; if (this.gone > (i % L.length ? 34 : 11)) { this.gone = 0; if (i < L.length * 2) { this.said[q.k] = i + 1; this.crew.say(q, L[i % L.length], 6200); this.crew.bt = max(this.crew.bt || 0, 20); } } }
  }
  // ================= out of the window =================
  /** the police are behind you, and you've got a gun and both hands free */
  get armed() { return this.on && !this.s && !!this.law.heat && !this.chaser.on && !!this.S.fam?.guns?.length; }
  /** whoever's nearest and could be hit */
  cop() { const r = this.rider; let b = null, bd = 38; for (const q of this.law.u) { if (!q.on || q.flat || q.med !== 'road') continue; const d = hyp(q.x - r.x, q.z - r.z); if (d < bd && clearTo(r.x, r.z, q.x, q.z) === 1) { bd = d - (q === this.tg ? 4 : 0); b = q; } } return b; }
  /** one shot at a tire. It takes a few */
  tires() {
    const T = this.tg, C = this.chaser, B = C.brawl, V = this.V; if (!T || this.cd > 0 || B.re > 0) return; if (!this.S.fam.guns.includes(B.kind) || GUNS[B.kind].long) B.kind = this.S.fam.guns.includes('auto') ? 'auto' : this.S.fam.guns.find(k => !GUNS[k].long) || 'pistol'; const G = GUNS[B.kind]; B.mag[B.kind] ??= G.mag; if (!(B.mag[B.kind] > 0)) { C.reload(); return; }
    B.mag[B.kind]--; this.cd = G.cd * .9; this.fx = 1; this.drive.kick = 1; this.snd.shot?.(B.kind, 1); const h = atan2(T.x - V.x, T.z - V.z), side = sin(h - V.h) > 0 ? 1 : -1, [x, z] = V.side(side, .15, V.q.s[1][2]), y = V.y + V.q.s[1][1] + 1.35, d = hyp(T.x - x, T.z - z), ok = random() < clamp(1.08 - d * .02, .3, .92), o = ok ? 0 : (random() - .5) * 2.4;
    B.air.flash([x, y, z], .5); const X = T.x + cos(T.yaw) * .7 + sin(T.yaw) * 1.3 + o, Z = T.z - sin(T.yaw) * .7 + cos(T.yaw) * 1.3 + o; B.air.tracer([x, y, z], [X, (T.y || 0) + (ok ? .32 : .05), Z]); B.air.flash([X, (T.y || 0) + .3, Z], .3, .08);
    if (ok) { this.snd.ping?.(.5); T.tire = (T.tire || 0) + G.dmg; if (T.C) T.C.V.wob = .5; if (T.tire >= 3) { this.law.flat(T); this.tg = null; this.posse?.gain(this.q.k, 2); this.record?.()?.add('tires'); if (!this.tw || this.t > this.tw) { this.tw = this.t + 12; this.say('tire', 2600); } } } if (B.mag[B.kind] <= 0) C.reload();
  }
  aim(dt) {
    const C = this.chaser, B = C.brawl; this.cd = (this.cd || 0) - dt; const a = this.armed; if (a) { this.tg = this.cop(); if (B.re > 0 && (B.re -= dt) <= 0) B.mag[B.kind] = GUNS[B.kind].mag; if (B.held1(this.inp?.k) && this.tg) this.tires(); B.reticle(this.tg ? Object.assign(this.R ||= {}, { x: this.tg.x, z: this.tg.z, y: (this.tg.y || 0) - .55, dk: 0, open: true, hp: 3 - (this.tg.tire || 0), top: 3 }) : null); if (!this.told) { this.told = 1; this.help('Aim for the tires. E or click to shoot. Nobody gets hurt, and it slows them down.', 'Aim for the tires. Nobody gets hurt, and it slows them down.'); } } else if (this.was) { this.tg = null; if (!C.on) B.reticle(null); } this.was = a; if ((this.fx = (this.fx || 0) - dt) > 0 && !C.on && !B.on) B.air.step(dt);
  }
  /** nobody at the wheel, so you slide across */
  over(V) { this.drive.slip = 1; this.drive.seat(V); }
  /** you're in charge again */
  off() { const V = this.V, q = this.q; if (V) { V.auto?.off1(); if (V.wm) { V.wm = null; V.guest = 0; } V.job = 0; } if (q) q.sw = 0; this.V = this.q = this.s = null; this.hot = 0; this.clear(); }
  reset() { this.off(); document.body.classList.remove('sat'); }
}

// Badminton on the river walk, in every city. One against one, two against two, or see how long the two of you can keep it in the air.
// How a shuttle flies and how everybody thinks is in birdplan.js, how it looks in birdkit.js, who they are in birdtext.js.
import { THREE, clamp, lerp, smooth, damp } from './core.js';
import { CARE } from './lean.js';
import { knock, bell } from './hallkit.js';
import { High } from './skykit.js';
import { heightAt } from './plan.js';
import { money } from './ui.js';
import { act, base } from './acts.js';
import { LOOK } from './arena.js';
import { Match, OFF, HL, HW, NET, at } from './birdplan.js';
import { Player, Shuttle, buildCourts, CX, CZ, MID, FAR, world } from './birdkit.js';
import { WHO, HOST, RIVAL, PAL, TWO, REG, HELLO, DONE, HER, MINE, YOURS, GOOD, BAD, He, he, his } from './birdtext.js';

const { sin, cos, abs, min, max, hypot: hyp, random, round, PI } = Math, V3 = THREE.Vector3, A0 = new V3(), E0 = new V3(), pick = l => l[random() * l.length | 0], [A1, B1, E1] = LOOK, FEE = 60, Y = .14, cap = t => t[0].toUpperCase() + t.slice(1);
export { WHO, HOST };
const ring = (r, c) => { const m = new THREE.Mesh(new THREE.RingGeometry(r * .8, r, 40), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = .034; m.visible = false; m.renderOrder = 1; m.material.color.multiplyScalar(1.7); return m; };

export class Birds extends High {
  constructor(A) { super(A, 'bird', { rooms: {} }, 'x'); Object.assign(this, { name: 'badminton', title: 'Badminton', again: 'Play again', bye: 'Put the racket back', keepOn: 1, M: null, amb: null, T: [], said: {} }); this.C = MID.map(z => { const g = new THREE.Group(); g.position.set(CX, heightAt(CX, z) + Y, z); g.rotation.y = -PI / 2; g.updateMatrixWorld(true); g.visible = false; A.scene.add(g); return g; }); this.y0 = this.C[0].position.y; this.ey = new V3(); this.f1 = new V3(0, 1, 0); }
  /** the masts and the nets, once the street is there */
  static build(scene, mats) { Birds.kit = buildCourts(scene, mats); }
  mat() { return this.A.mats?.v; }
  rank() { return min(4, this.A.rec.w.bird || 0); }
  offer() { return { t: 'Play badminton', f: () => this.ask() }; }
  /** you can walk onto the empty one and start from there, too */
  action() { const f = this.A.walk.foot; if (f.room || abs(f.y - this.y0) > .7 || abs(f.x - CX) > 7.4 || abs(f.z - MID[0]) > 3.6) return null; return { id: 'bird', x: f.x, z: f.z }; }
  text() { return `Play badminton, ${money(FEE)}`; }
  do() { this.ask(); }
  ask() {
    const A = this.A, n = this.rank(), b = A.rec.b.bird || 0, q = RIVAL[min(3, n)], R = A.rec.b; const t = !R.birdN ? HELLO : n > 3 ? 'They all want to play you now. They pretend that they don\'t. They come past and tie their shoes.' : `${b ? `${b} in a row, that's your best. ` : ''}${cap(q[7])}'s here${n ? ', and asked if you were coming' : ''}. Water's on the bench.`; R.birdN = 1;
    A.ask(WHO[0], WHO[1], t, [[`One against one: ${n > 3 ? 'who do you want?' : q[0]}`, () => n > 3 ? this.old(4) : this.go1(n)], [`Two against two, with ${PAL[0]}`, () => this.go2()], [`Keep it in the air${b ? `. Your best is ${b}` : ''}`, () => this.go({ m: 'rally' })], ...(n && n < 4 ? [['Somebody I\'ve already beaten', () => this.old(n)]] : []), ['How do I play?', () => this.rules()], ['Not now']]);
  }
  old(n) { this.A.ask(WHO[0], WHO[1], 'Who do you want?', [...RIVAL.slice(0, n).map((q, i) => [cap(q[0]), () => this.go1(i)]), ['Never mind']]); }
  go1(i) { const q = RIVAL[i], up = i === this.rank(); this.A.ask(cap(q[7]), '', q[2], [[`Play to 7, ${money(FEE)}. ${money(up ? q[6] : round(q[6] / 5))} if you win`, () => this.go({ m: 'duel', i })], ['Maybe later']]); }
  go2() { this.A.ask(PAL[0], '', `"You take the front, or the back, I don't mind," says ${PAL[0]}. "When I shout, it's mine. When I don't shout, run. We've got ${TWO[0]}."`, [[`Play to 7, ${money(FEE)}. ${money(this.A.rec.w.bird2 ? 200 : 600)} if you win`, () => this.go({ m: 'pairs' })], ['Maybe later']]); }
  go(o) { if (this.A.walk.pay(FEE)) this.A.begin('bird', o); }
  how() { return [`${this.key('Your left thumb runs', 'The left stick runs', 'W A S D to run')}. The ring on your side is where you want to be.`, `Press ${this.key('Smash, Drop or Lob', '{2}, {0} or {3}', 'Space, E or F')} early, while it's still coming, and hold it. You put the racket back, and you hit it by yourself when it gets there. The longer you hold, the harder it goes.`, `While you hold it, ${this.key('your thumb', 'the stick', 'W A S D')} says where it'll land. The small mark on the other side shows you.`, `${this.key('Smash', '{2}', 'Space')} is hard and flat, and it wants a high one. ${this.key('Drop', '{0}', 'E')} dies just over the net. ${this.key('Lob', '{3}', 'F')} goes high and all the way to the back, and gives you time to breathe.`, 'If it\'s going out, get out of its way. First to 7, and you have to be two ahead.']; }
  hint() { return this.key('Run to the ring, and press Smash, Drop or Lob early', 'Run to the ring, and hold {2}, {0} or {3} early', 'Run to the ring, and hold Space, E or F early'); }
  labels() { const M = this.M, s = M && (M.st === 'serve' || M.st === 'ready') && M.srv.me; return s ? ['Short', null, 'Long'] : ['Smash', 'Drop', 'Lob']; }

  // ================= a game =================
  /** o: { m: 'duel' | 'pairs' | 'rally', i: which rival, date } */
  begin(o) {
    this.open(o); this.clear(); const A = this.A, G = this.C[0], mat = this.mat(), me = this.mine(); G.visible = true; this.g.visible = false; this.m1 = o.m; this.o1 = o; this.pt = null; this.rv = null; const P = this.T = [new Player(me, G, A1, mat)], add = (l, c, h) => { const m = this.other(l); if (h || l.h) m.scale.setScalar(h || l.h); m.mine = 1; const p = new Player(m, G, c, mat); P.push(p); return p; }; let lv = [.5, .5];
    if (o.m === 'duel') { const q = this.rv = RIVAL[o.i]; add(q[5], B1); lv = [.5, q[1]]; } else if (o.m === 'pairs') { add(PAL[1], A1); for (const l of TWO[1]) add(l, B1); lv = [.5, .56, .42, .42]; }
    else { const H = o.date ? A.walk.jobs?.quests?.hearts?.mate : null; if (H) { this.pt = H; H.wait = true; base(H.m, null); this.oldp = H.m.parent; const p = new Player(H.m, G, E1, mat); P.push(p); lv = [.5, .85]; } else { add(HOST, B1); lv = [.5, .9]; } }
    this.M = new Match({ mode: o.m, to: 7, lv, first: random() < .5 ? 0 : 1, on: (e, d) => this.ev(e, d) }); this.b = new Shuttle(G, mat, '#8fe8ff'); Object.assign(this, { said: {}, over: 0, et: 0, sh: 0, fast: 0, long: 0, aces: 0, slow: 0, cx: 0, zz: 0, tq: 0, best0: A.rec.b.bird || 0, lead: 0 }); if (!this.rg) { this.rg = ring(.42, '#8dff9a'); this.mk = ring(.3, A1); this.pk = ring(.2, '#ffffff'); } G.add(this.rg, this.mk, this.pk); Birds.kit?.boards[0].show(0, 0); for (const p of this.M.P) this.T[p.i].step(p, this.M, 1); return this.game({ w: this }, (d, c) => this.play(d, c));
  }
  clear() { for (const p of this.T) { p.off(); if (p.m.mine) { p.m.parent?.remove(p.m); p.m.geometry.dispose(); } } this.T = []; this.b?.gone(); this.b = null; this.M = null; for (const m of [this.rg, this.mk, this.pk]) if (m) m.visible = false; if (this.pt) { const m = this.pt.m, a = m.A; if (a) { a.own = 0; a.zero = 0; a.V.set(m.jv || a.V); } (this.oldp || this.A.scene).add(m); const [x, z] = world(0, 1.4, HL + 1.3); this.pt.put(x, z, null, this.y0); this.pt.yaw = PI / 2; this.pt.wait = false; this.pt = null; } }
  tell(k, t, T = 2.6) { if (this.said[k]) return; this.said[k] = 1; this.A.say(null, t, T); }
  intro(dt) { const o = this.A.on; this.k = smooth(0, 1.5, o.t); if (o.t > .3) this.tell('hi', this.m1 === 'rally' ? this.pt ? 'Just keep it in the air. Three shuttles' : `Keep it in the air with ${WHO[0]}. You've got three shuttles` : this.m1 === 'pairs' ? `You and ${PAL[0]}, to 7` : `${cap(this.rv[7])}, to 7`, 2.4); this.M.step(dt, { x: 0, z: 0 }); if (o.t > 1.5) { o.st = 'play'; this.A.locked = 1; } }
  play(dt, c) {
    const M = this.M; if (!M) return; c ||= { x: 0, z: 0 }; this.ctl = c; if (this.slow > 0) { this.slow -= dt; dt *= .35; } if (this.over) { this.et += dt; M.step(dt, null); if (this.et > 1.6 && this.A.on?.st === 'play') this.A.end(); return; } if (c.shootP || c.passP || c.stealP) this.used = 1; M.step(dt, c); const G = this.G; G.score[0] = M.score[0]; G.score[1] = M.score[1];
    if (M.st === 'serve' && M.srv.me && (this.sv0 = (this.sv0 || 0) + dt) > .5) this.tell('sv', this.key('Your serve. Short or Long, and your thumb says where', 'Your serve. {2} is short, {3} is long', 'Your serve. Space is short, F is long'), 3.4);
    if (M.st === 'fly' && M.bird.to === 0 && M.n < 3 && !this.used) this.tell('go', this.key('Run to the ring and hold a button', 'Run to the ring, and hold {2}, {0} or {3}', 'Run to the ring, and hold Space, E or F'), 3);
  }
  // ================= what happens =================
  ev(e, d) {
    const A = this.A, s = A.snd, M = this.M, me = d?.p?.me; if (!M) return; if (e === 'hit') { this.pock(d, 0); if (me) { A.buzz(d.k === 'smash' ? .7 : .25, d.k === 'smash' ? .5 : .2, d.k === 'smash' ? 110 : 45); if (d.v > this.fast && d.k === 'smash') this.fast = d.v; if (d.k === 'smash' && d.q > .8) this.sh = .3; } if (this.m1 === 'rally') { const n = M.n; Birds.kit?.boards[0].show(n, M.best); if (n % 10 === 0) { A.say(null, `${n} in a row`, 1.2); bell(s, 660 + min(8, n / 10) * 80, .1); } else if (n === this.best0 + 1 && this.best0 > 5) { A.say(null, 'That\'s more than you\'ve ever done', 2); s.cheer?.(); } else if (this.pt && n % 14 === 7) A.say({ name: this.pt.heart?.n || 'Her' }, `says, "${pick(HER)}"`, 2); this.G.pts = M.count; } else if (M.n === 20) { this.tell('long' + M.pts, 'Nobody wants to let this one drop', 1.8); s.cheer?.(); } }
    else if (e === 'net') { knock(s, 260, .14); this.nt = .5; } else if (e === 'mine') { if (this.m1 === 'pairs' && d.t === 0 && random() < .5) A.say({ name: PAL[0] }, `shouts, "${d.me ? pick(YOURS) : pick(MINE)}"`, .9); }
    else if (e === 'point') this.point(d); else if (e === 'drop') { this.drop(d); knock(s, 420, .12); } else if (e === 'over') { this.stop(); } else if (e === 'serve') this.sv0 = 0; else if (e === 'ready') Birds.kit?.boards[0].show(this.m1 === 'rally' ? 0 : M.score[0], this.m1 === 'rally' ? M.best : M.score[1], this.m1 === 'rally' ? -1 : M.sv);
  }
  /** strings: a low thump under it when it's hit hard */
  pock(d, far) { const s = this.A.snd; if (!s.ok) return; const v = clamp(d.v / 60, .12, 1) * (1 - far), t = s.c.currentTime; s.noise(t, .028 + v * .03, .16 + v * .34, 'bandpass', 1500 + v * 1500, 1.1, s.sfx); s.osc('triangle', 520 + v * 380, t, .012, .1 + v * .22, s.sfx, { d: .05, r: .03 }); if (d.k === 'smash' && far < .3) { s.kick?.(t, .16 + v * .2, s.sfx, 150); s.noise(t + .02, .16, .1 * v, 'highpass', 3200, .7, s.sfx); } }
  point(d) {
    const A = this.A, s = A.snd, us = d.win === 0, me = d.by.me, [a, b] = this.M.score, pl = this.m1 === 'pairs'; Birds.kit?.boards[0].show(a, b, d.win); knock(s, 420, .16); s.note?.(us ? 784 : 330, .12, .1, 'sine', .2); const km = this.fast * 3.6; let t;
    if (d.serve && !d.ok && !d.net) t = me ? 'Your serve went out' : 'Bad serve'; else if (d.net) t = me ? 'In the net' : 'Into the net!'; else if (!d.ok) t = me ? 'Out' : us ? 'Out! Good leave' : 'Out'; else if (d.k === 'smash') t = me ? `Smash! ${round(this.M.bird.v0 * 3.6)} km/h` : 'What a smash'; else if (d.k === 'drop' || d.k === 'net') t = me ? 'It dies on the other side of the net' : 'Just over the net'; else t = us ? 'It\'s down!' : 'It\'s down on your side'; void km; if (us && d.ok && me && d.k === 'smash') { this.slow = .22; this.sh = .25; } if (d.n > 11) t += `, after ${d.n} hits`; if (d.end) t = us ? 'Game! That\'s yours' : 'Game'; else if (max(a, b) >= 6 && abs(a - b) >= 1 && (a >= 6 && a > b || b >= 6 && b > a)) t += a > b ? '. One more!' : '. They need one more'; A.say(null, t, 1.7); if (us) { if (d.ok && d.n > 6 || d.end) s.cheer?.(); }
    if (pl && !d.end && random() < .55) setTimeout(() => { if (A.on?.v === this && this.M) A.say({ name: PAL[0] }, `says, "${pick(us ? GOOD : BAD)}"`, 1.4); }, 900); if (d.end) { this.over = 1; this.et = 0; }
  }
  drop(d) { const A = this.A, n = d.n, L = this.M.lives; Birds.kit?.boards[0].show(n, this.M.best); if (n > 12) A.snd.cheer?.(); A.say(null, `${n > 1 ? `${n} in a row. ` : ''}${L ? L === 1 ? 'Last shuttle' : `${L} shuttles left` : 'That was the last one'}`, 1.8); if (!L) { this.over = 1; this.et = 0; } }
  stop() { if (!this.over) { this.over = 1; this.et = 0; } }

  // ================= every frame while you play =================
  things(dt) {
    this.every(dt); const M = this.M; if (!M) return; const me = M.P[0], b = M.bird, eye = this.C[0].worldToLocal(this.ey.copy(this.A.cam.position)), t = performance.now() * .001, end = this.A.on?.st === 'end' || this.over; if (this.slow > 0) dt *= .35; const [wx, wz] = world(0, me.x, me.z); this.here(wx, this.y0, wz);
    M.P.forEach((p, i) => { const q = this.T[i], w = M.score[p.t] > M.score[1 - p.t]; if (end && this.m1 !== 'rally' && this.et > .7) { if (!q.fr) { q.fr = 1; q.free(1); act(q.m, w ? 'cheer' : pick(['down', 'shrug']), { loop: w ? 1 : 0 }); } q.m.walk(.05); q.m.position.y = damp(q.m.position.y, 0, 9, dt); q.carry(); } else q.step(p, M, dt); });
    if (b) { this.b.show(1); this.b.step(b, eye, dt, b.k === 'smash' ? 1.3 : .8); if (b.t >= b.P.T) this.b.t.visible = false; } else { const p = M.srv, q = this.T[p.i], u = p.sw && p.sw.k === 'serve'; void q; this.b.show(M.st === 'serve' || M.st === 'ready'); const T = this.b; T.t.visible = false; const h = A0.set(.1, 1.02, .42); q.m.updateMatrix(); if (u && p.sw.p) A0.set(...p.sw.p); else h.applyMatrix4(q.m.matrix); T.g.position.copy(A0); T.g.rotation.set(PI / 2, 0, 0); T.s.position.set(A0.x, .03, A0.z); T.s.scale.setScalar(1); T.s.material.opacity = .4; }
    // where to stand, where it's going, and where yours will come down
    const tm = M.st === 'fly' && b.to === 0 && M.taker(me), S = tm && !b.P.net ? M.stand(me) : null; this.S0 = S; this.show(this.rg, S && !me.arm ? S : null, .75, dt); if (this.rg.visible) this.rg.scale.setScalar(1 + sin(t * 9) * .05); this.show(this.pk, tm && !b.P.net ? b.P.end : null, .4, dt); const c = this.ctl, A = me.arm; let K = null; if (A && c && this.m1 !== 'rally') { const wd = M.w - .22, k = A.k; K = [c.x * wd * .92, -(k === 'smash' ? 4.4 - c.z * 1.1 : k === 'drop' ? 1.7 - c.z * .6 : 5.75 - c.z * .55)]; } this.show(this.mk, K, .9, dt); if (K) { this.mk.scale.setScalar(1.25 - .45 * A.c); this.mk.material.color.set(A.c > .9 ? '#ffffff' : A1).multiplyScalar(1.7); }
    if (Birds.kit && this.nt > 0) { this.nt -= dt; const n = Birds.kit.nets.children[0]; n.position.x = CX + sin(this.nt * 40) * this.nt * .06; } if (this.sh > 0) this.sh -= dt;
  }
  show(m, p, o, dt) { const a = m.material; a.opacity = damp(a.opacity, p ? o : 0, 12, dt); if (p) { if (a.opacity < .08) m.position.set(p[0], m.position.y, p[1]); m.position.x = damp(m.position.x, p[0], 22, dt); m.position.z = damp(m.position.z, p[1], 22, dt); } m.visible = a.opacity > .02; }
  film(cam, dt) {
    const M = this.M; if (!M) return; const me = M.P[0], b = M.bird, tall = cam.aspect < 1, q = b ? at(b.P, b.t) : [0, 1, 0], end = this.over && this.et > .8 || this.A.on?.st === 'end', f = 1 - Math.exp(-dt * 3.4); this.cx = lerp(this.fresh ? me.x : this.cx, me.x * .5 + q[0] * .12, this.fresh ? 1 : f); const S = this.S0 || [0, 0], back = max(0, max(me.z, S[1]) - 5) * .85, hi = b && q[1] > 3.4 ? (q[1] - 3.4) * .22 : 0; this.zz = lerp(this.zz || 0, back, f); this.hi = lerp(this.hi || 0, min(1, hi), f * .8);
    if (end) { this.ea = (this.ea ?? 0) + dt * .16; this.eye.set(me.x + sin(this.ea + .5) * 3.6, 1.75, me.z - cos(this.ea + .5) * 3.9); this.to.set(me.x * .94, 1.12, me.z + .1); } else { this.ea = undefined; const j = this.sh > 0 ? this.sh * .12 : 0; this.eye.set(this.cx * .82 + (tall ? .35 : .6) + sin(this.sh * 90) * j, (tall ? 4.9 : 4.35) + this.hi * .3, (tall ? 11.9 : 11) + this.zz); this.to.set(this.cx * .6 + .1, .55 + this.hi * 1.9, tall ? -.6 : -1); }
    this.eye.x = clamp(this.eye.x, -4.4, 4.6); this.C[0].localToWorld(this.eye); this.C[0].localToWorld(this.to); this.fv = tall ? 45 : end ? 46 : 42; this.shoot(cam, dt, 12);
  }
  board() {
    const M = this.M; if (!M) return null; if (this.m1 === 'rally') return ['In a row', M.n, `${M.lives} shuttle${M.lives === 1 ? '' : 's'}`, this.best0 ? `Your best: ${this.best0}` : '', M.best, 'Best']; const s = M.score, t = M.st === 'fly' && M.n > 5 ? `${M.n} hits` : M.sv ? 'Their serve' : 'Your serve'; return ['You', s[0], 'To 7', t, s[1], this.m1 === 'pairs' ? 'Them' : this.rv[7].replace(/^The/, 'The')];
  }
  won() { return this.m1 === 'rally' ? this.M.best >= 20 : this.M.won(); }
  told(o) {
    const r = this.A.rec, w = this.A.walk, M = this.M, Q = w.jobs?.quests; w.did('bird'); o.prize = 0; const best = M.mode === 'rally' ? M.best : M.len, old = r.b.bird || 0, up = best > old; if (up) r.b.bird = best; w.record?.most?.('birdn', best); const km = round(this.fast * 3.6), sm = km > 150 ? ` Your best smash went ${km} km/h.` : ''; if (km) w.record?.most?.('birdk', km);
    if (this.m1 === 'rally') { Q?.played?.('bird', best); if (this.pt) { Q?.hearts?.score?.('bird', best); return `${best} in a row, the two of you. ${best >= 30 ? 'People had stopped to watch, and neither of you noticed.' : best >= 12 ? 'She did a little bow to the net.' : 'Most of it was running after it. That was the good part.'}`; } o.prize = up || best >= 60 ? best >= 60 ? 1200 : best >= 40 ? 600 : best >= 20 ? 200 : 0 : 0; return `${best} in a row${up && old ? `. Your old best was ${old}` : ''}. ${best >= 60 ? `${WHO[0]} sits down on the bench and drinks a whole bottle of water. "All right," ${he} says. "All right."` : best >= 20 ? `"You're looking at the shuttle and not at me," says ${WHO[0]}. "Good. Most people look at me."` : `"Get there first, and hit it second," says ${WHO[0]}. It takes 20 to win something.`}`; }
    const ok = M.won(), sc = `${M.score[0]} to ${M.score[1]}`, ln = M.len > 14 ? ` The longest one took ${M.len} hits.` : ''; if (this.m1 === 'pairs') { Q?.played?.('bird', ok ? 40 : 1); if (ok) { o.prize = r.w.bird2 ? 200 : 600; r.w.bird2 = 1; } return `${ok ? 'You won' : 'You lost'}, ${sc}.${ln} ${ok ? `${PAL[0]} wants to know what you're doing tomorrow. And the day after.` : `"They live in the same house," says ${PAL[0]}. "They practice at breakfast. We'll get them."`}`; }
    const i = this.o1.i, q = this.rv, first = ok && i === (r.w.bird || 0); Q?.played?.('bird', ok ? 50 : 1); if (ok) { o.prize = first ? q[6] : round(q[6] / 5); if (first) { r.w.bird = i + 1; w.record?.add?.('bird', 1); if (i === 3) w.record?.add?.('birds', 1); } } return `${ok ? 'You won' : 'You lost'}, ${sc}.${ln}${ok ? sm : ''} ${ok ? q[3] : q[4]}${first ? i < 3 ? ` Next: ${RIVAL[i + 1][0]}.` : ` ${DONE}` : ''}`;
  }
  leave() { const me = this.M?.P[0]; this.gauge(null); this.wind(0); const p = me ? [clamp(me.x, -3, 3), clamp(me.z, 1.2, HL)] : [0, 4]; this.clear(); this.C[0].visible = !!this.amb && false; if (this.me) { this.me.visible = false; this.me.parent?.remove(this.me); this.me.position.set(0, 0, 0); this.me.rotation.set(0, 0, 0); } Birds.kit?.boards[0].show('–', '–'); this.A.cam.up.copy(this.f1); this.A.walk.foot.y = this.y0; const [x, z] = world(0, ...p); return [x, z, PI / 2, null]; }

  // ================= the other court: they're always playing =================
  every(dt) {
    const A = this.A, c = A.cam.position, d = hyp(c.x - CX, c.z - MID[1]), far = CARE ? 42 : 62, G = this.C[1], S = A.S; if (d > far) { if (this.amb) G.visible = false; if (this.amb && d > far + 70) this.quit(); return; } const mat = this.mat(); if (!mat || !Birds.kit) return;
    if (!this.amb) { const T = REG.map(([l], i) => { const m = this.other(l); return new Player(m, G, i ? B1 : A1, mat); }), M = new Match({ mode: 'duel', auto: 1, to: 11, lv: REG.map(q => q[1]), on: (e, q) => this.other1(e, q) }); this.amb = { T, M, b: new Shuttle(G, mat, '#ffffff'), far: 1, s: 0 }; Birds.kit.boards[1].show(0, 0, 0); } G.visible = true; const { T, M, b } = this.amb; dt = min(dt, .05); this.amb.far = clamp((d - 6) / 34, 0, 1);
    // somebody's walked onto their court: they hold the shuttle and wait
    const f = S?.foot ? A.walk.foot : null, inw = f && !f.room && A.on?.v !== this && abs(f.x - CX) < HL + .4 && abs(f.z - MID[1]) < HW + .4; if (inw && M.st !== 'fly' && M.st !== 'dead') { if (!this.amb.s) { this.amb.s = 1; A.ui?.pop?.(pick(['"We\'re playing here!"', '"The other one\'s free!"', '"Careful!"'])); } } else if (!inw) this.amb.s = 0; if (!(inw && M.st !== 'fly' && M.st !== 'dead')) M.step(dt, null); if (M.st === 'over') { Object.assign(M, { score: [0, 0], pts: 0, len: 0, st: 'ready' }); M.ready(); M.wait = 4; Birds.kit.boards[1].show(0, 0, 0); }
    M.P.forEach((p, i) => T[i].step(p, M, dt)); const q = M.bird; b.show(q || M.st === 'serve' || M.st === 'ready'); if (q) { b.step(q, G.worldToLocal(E0.copy(c)), dt, .7); if (q.t >= q.P.T) b.t.visible = false; } else { b.t.visible = false; const s = T[M.srv.i].m; s.updateMatrix(); b.g.position.set(.1, 1.02, .42).applyMatrix4(s.matrix); b.g.rotation.set(PI / 2, 0, 0); b.s.position.set(b.g.position.x, .03, b.g.position.z); b.s.material.opacity = .4; }
  }
  other1(e, d) { const a = this.amb; if (!a) return; if (e === 'hit' && a.far < .95 && this.A.S?.mode !== 'title') this.pock({ ...d, v: d.v * .6 }, .35 + a.far * .62); else if (e === 'point') Birds.kit?.boards[1].show(a.M.score[0], a.M.score[1], d.win); }
  quit() { for (const p of this.amb.T) { p.off(); p.m.parent?.remove(p.m); p.m.geometry.dispose(); } this.amb.b.gone(); this.amb = null; Birds.kit?.boards[1].show('–', '–'); }
}
void OFF; void NET; void FAR; void CZ; void He; void his; void cos;

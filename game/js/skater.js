// Dropping in. A half-pipe on the river walk in Taipei and Seoul, and under the ramp in Shanghai: pump for speed, go over the edge, and do something worth looking at before you come down.
// How it moves is in pipeplan.js. Here's how it looks, what your hands do, and the five people who think they're better than you.
import { THREE, GB, col, clamp, lerp, smooth, damp } from './core.js';
import { CITY } from './where.js';
import { knock, bell } from './hallkit.js';
import { grab as reach } from './outkit.js';
import { High, put } from './skykit.js';
import { posture } from './patrons.js';
import { dropOf } from './pose.js';
import { money } from './ui.js';
import { Ride, auto, at, up, GO, SITE, F, R, S, W, H, LONG, LIFT, world, local } from './pipeplan.js';

const { sin, cos, abs, min, max, hypot: hyp, random, acos, atan2, round, PI } = Math, V3 = THREE.Vector3, UP = new V3(0, 1, 0), A0 = new V3(), M0 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), pick = l => l[random() * l.length | 0], ON = [2, 0], ARC = F + R * PI / 2;
export const WHO = { taipei: ['Ya-Ting', '雅婷'], seoul: ['Min-gyu', '민규'], shanghai: ['Uncle Fang', '方叔'] }[CITY], HOST = { taipei: { f: 1, shirt: '#2fb8a0', pants: '#2a2f38', hair: '#17141a', cap: '#ffd23a', wear: 'tee' }, seoul: { shirt: '#f0ede4', pants: '#3a4454', hair: '#17141a', cap: '#ff4fa8', sleeve: 1 }, shanghai: { shirt: '#c8482a', pants: '#3a3f47', hair: '#b8b4ae', beard: 1, cap: '#2a2f36' } }[CITY], P = SITE[CITY];
const PR = { taipei: ['She', 'she', 'her'], seoul: ['He', 'he', 'his'], shanghai: ['He', 'he', 'his'] }[CITY];
/** who you have to beat: name, points, how good they look, what they say, what they say afterward, how they look, what it's worth */
const RIVAL = [
  ['Pudding', 2500, .25, '"I fell off at school and now I\'ve got a gold tooth," says Pudding, and shows you. "So I\'m basically a professional."', '"My wheels are old," says Pudding. The wheels are new. You can still see the price.', { h: .84, kid: 1, shirt: '#ffd23a', pants: '#2a4a8a', cap: '#ff7a3a', hair: '#17141a' }, 150],
  ['The night nurse', 5000, .5, '"I put people back together from nine to six," she says. "Then I come here. Yes, I know."', '"If you break something, ask for ward four," she says. "I\'ll look after you."', { f: 1, shirt: '#8fd0c8', pants: '#e8ecf0', hair: '#17141a', tail: 1 }, 400],
  ['The tax inspector', 8500, .7, 'He\'s taken off his jacket and folded it. The tie stays on. "I have forty minutes," he says.', 'He puts his jacket back on. "I\'d like to see the receipt for that," he says, and he smiles. It\'s the first time anybody\'s seen it.', { shirt: '#dfe6ee', pants: '#23262f', sleeve: 1, glasses: 1, hair: '#17141a' }, 900],
  ['No Hands', 12500, .85, 'Nobody knows her name. She\'s got her hands in her pockets. She keeps them there.', 'She takes one hand out of her pocket, and holds it out for you to shake. Everybody goes quiet.', { f: 1, shirt: '#14181f', pants: '#14181f', hair: '#e8e4da', vest: '#8a4aff' }, 2000],
  [WHO[0], 17000, 1, `${WHO[0]} hands the keys to Pudding. "I built this thing," ${PR[1]} says. "I've had it eight years, and nobody's ever beaten me on it. Nobody's going to start tonight."`, `${WHO[0]} sits down on the edge and doesn't say anything for a while. "Eight years," ${PR[1]} says. "Finally. I was getting so bored."`, HOST, 4000]];

/** a board: seven plies, four wheels, and light under it */
function board(c, d) {
  const g = new GB(), o = g.ax; g.ax = [0, 0]; const n = 10, w = .105, y = .095, z = i => -.4 + i * .8 / n, rise = i => { const a = abs(z(i)); return a > .27 ? (a - .27) * .42 : 0; }, wd = i => { const a = abs(z(i)); return a > .32 ? w * Math.sqrt(max(.05, 1 - ((a - .32) / .09) ** 2)) : w; };
  for (let i = 0; i < n; i++) { const a = z(i), b = z(i + 1), p = y + rise(i), q = y + rise(i + 1), u = wd(i), v = wd(i + 1); g.quad([-u, p + .014, a], [-v, q + .014, b], [v, q + .014, b], [u, p + .014, a], undefined, col('#1a1c22'), .02); g.quad([u, p, a], [v, q, b], [-v, q, b], [-u, p, a], undefined, col(c), .55); for (const s of [-1, 1]) { const A = [s * u, p, a], B = [s * v, q, b], C = [s * v, q + .014, b], D = [s * u, p + .014, a]; s > 0 ? g.quad(B, A, D, C, undefined, col(d), .9, ON) : g.quad(A, B, C, D, undefined, col(d), .9, ON); } }
  for (const s of [-1, 1]) { g.cube(0, .068, s * .22, .1, .03, .05, col('#aeb6bd'), 0); g.limb([-.085, .045, s * .22], [.085, .045, s * .22], .012, .012, col('#c9d0d6'), 0, [0, 0], 5); for (const t of [-1, 1]) g.limb([t * .07, .032, s * .22], [t * .105, .032, s * .22], .032, .032, col(d), 1.6, ON, 9); } g.ax = o; return g.build();
}
/** legs whose feet are p meters under the hips, one in front of the other */
const leg = (P, z) => { const a = .38, b = .48, D = min(.855, hyp(P, z)), be = acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1)), k = PI - acos(clamp((a * a + b * b - D * D) / (2 * a * b), -1, 1)); return [-(atan2(z, P) + be), k]; };

/** somebody on a board: r is what they're doing (pipeplan.js), m is their body */
class Skater {
  constructor(par, m, c, d, mat) { this.g = new THREE.Group(); this.m = m; this.b = new THREE.Mesh(board(c, d), mat); this.bg = new THREE.Group(); this.bg.add(this.b); par.add(this.g, this.bg); this.g.add(m); m.position.set(0, .11, 0); m.rotation.set(0, 0, 0); m.visible = true; m.jv = Float32Array.from(posture('stand', undefined, 1, .5)); this.r = new Ride(); this.c = 0; this.mix = 0; this.p0 = new V3(); this.q0 = new THREE.Quaternion(); this.bp = new V3(); this.bq = new THREE.Quaternion(); this.yaw = 0; this.bs = 1; this.arm = .4; this.par = par; }
  /** t: the state just changed: don't jump there, go there */
  ease() { this.p0.copy(this.g.position); this.q0.copy(this.g.quaternion); this.bp.copy(this.bg.position); this.bq.copy(this.bg.quaternion); this.mix = 1; }
  pose(dt) {
    const { r, g, m } = this, V = m.jv, q = r.side, air = r.st === 'air', bail = r.st === 'bail', deck = r.st === 'deck', k = air ? clamp(r.t / r.T, 0, 1) : 0, e = at(r.s); let x = e[0], y = e[1], ux = e[2], uy = e[3], ph = 0, nose = r.nose, tip = 0;
    this.back = damp(this.back || 0, deck && this.rest ? 1 : 0, 3, dt); if (deck) { x = q * (F + R + .34 + .5 * this.back); y = H; ux = 0; uy = 1; nose = -q; tip = -.24 * (1 - this.back); } else if (r.st === 'grind') { x = q * (F + R + .02); y = H + .05; ux = -q * .25; uy = .97; } else if (air) { const w = sin(PI * k); x = q * (F + R - .22 * w); y = H + r.h; const a = .68 * w; ux = lerp(-q, 0, a); uy = a; if (r.sd && r.t < .25) this.bs = r.sd; ph = this.bs * PI * smooth(0, 1, k) + r.spin * PI / 180; }
    const L = hyp(ux, uy) || 1; ux /= L; uy /= L; this.yaw = ph; const U = new V3(ux, uy, 0), T = new V3(uy, -ux, 0).multiplyScalar(nose), Z = new V3().crossVectors(U, T); if (r.st === 'grind') { T.set(0, 0, Math.sign(r.zv) || 1); Z.crossVectors(U, T); } T.applyAxisAngle(U, ph); Z.crossVectors(U, T); M0.makeBasis(Z, U, T); const Q = Q0.setFromRotationMatrix(M0), tp = A0.set(x, y, r.z); this.mix = max(0, this.mix - dt * 3.6); const w = smooth(0, 1, this.mix); g.position.copy(tp).lerp(this.p0, w); g.quaternion.copy(Q).slerp(this.q0, w);
    // the board: under the feet, turning over, or somewhere else altogether
    const B = this.bg; if (bail) { this.lost = min(1, (this.lost || 0) + dt * 2.4); const s = clamp(this.s0 * (1 - this.lost * .8) + sin(r.t * 2.2) * .3, -S, S), a = at(s), f = 1 - smooth(1.7, 2.3, r.t); M0.makeBasis(new V3(0, 0, 1), new V3(a[2], a[3], 0), new V3(a[4], a[5], 0)); Q0.setFromRotationMatrix(M0); B.position.lerp(A0.set(a[0], a[1], r.z + .85 * f), 1 - Math.exp(-dt * 7)); B.quaternion.slerp(Q0, 1 - Math.exp(-dt * 6)); if (r.t > 1.7) { B.position.lerp(g.position, smooth(1.7, 2.3, r.t)); B.quaternion.slerp(g.quaternion, smooth(1.7, 2.3, r.t)); } }
    else { B.position.copy(g.position); B.quaternion.copy(g.quaternion); this.lost = 0; this.s0 = r.s; } this.b.rotation.set(tip, 0, r.flip ? r.flip * PI * 2 : 0); this.b.position.set(0, r.flip ? -.16 * sin(PI * r.flip) + .06 : 0, tip ? -.05 : 0); m.position.y = .11 + (r.flip ? .07 * sin(PI * r.flip) : 0);
    // the body: how low, which way it's turned, what the arms are for
    const cr = deck ? .12 : bail ? 1 : air ? .42 + .4 * r.grab + .3 * (r.flip ? sin(PI * r.flip) : 0) + (r.sd && abs(r.spin) > 20 && k < .85 ? .2 : 0) : r.st === 'grind' ? .5 : .16 + .8 * r.cr + .25 * r.sl + max(0, up(r.s)) * .14; this.c = damp(this.c, cr, 13, dt); const c = this.c, hip = lerp(.8, .43, min(1, c)), fw = r.s * r.v > 0 ? 1 : -1, [h1, k1] = leg(hip, .235), [h2, k2] = leg(hip, -.235), D = (i, v, s = 13) => V[i] = damp(V[i], v, s, dt), fly = air ? 1 : 0;
    if (bail) { const u = smooth(1.35, 2.2, r.t); D(8, lerp(-.5, h1, u)); D(9, lerp(2.0, k1, u)); D(10, lerp(-.35, h2, u)); D(11, lerp(2.0, k2, u)); D(3, lerp(.35, .15, u)); D(0, -1.3 * (1 - u), 9); D(1, -.5, 9); D(2, .5, 9); D(4, -1.1 * (1 - u), 9); D(5, -.6, 9); D(6, .6, 9); D(13, 0, 6); D(14, 0, 6); V[12] = lerp(V[12], lerp(.4, dropOf(V[8], V[9], V[10], V[11]), u), 1 - Math.exp(-dt * 12)); put(m, V); return; }
    if (r.push) { const s = sin(r.t * 9); D(10, h2 + s * .5); D(11, k2 + .2 + s * .2); } else { D(10, h2, 16); D(11, k2, 16); } D(8, h1, 16); D(9, k1, 16); V[12] = dropOf(V[8], V[9], V[10], V[11]); D(3, .12 + c * .42, 10); D(13, -.95 + (air && r.sd ? -r.sd * .35 * (1 - k) : 0), 8); D(14, .8, 8);
    const ar = air ? .75 + .5 * sin(PI * k) - (abs(r.spin) > 20 && k < .8 ? .55 : 0) : r.st === 'grind' ? 1.15 + sin(r.t * 11) * .2 : .3 + c * .35 + r.sl * .8 + (rough(r) ? .2 : 0); this.arm = damp(this.arm, ar, 9, dt); D(4, -.3 - c * .3, 10); D(5, -.5 - .3 * c, 10); D(6, this.arm, 12); if (r.grab > .05 && air) { reach(V, 0, r.kind === 1 ? [-.04, .1, .36] : r.kind === 2 ? [-.05, .1, -.36] : [-.13, .07, .02], [-.5, .5, .1]); } else { D(0, .1 - c * .35 * fly, 10); D(1, -.45 - .3 * c, 10); D(2, this.arm, 12); } put(m, V);
  }
  gone() { this.par.remove(this.g, this.bg); this.b.geometry.dispose(); }
}
const rough = r => abs(r.v) < 1.4 && r.st === 'roll';

export class Skate extends High {
  constructor(A) { super(A, 'skate', { rooms: {} }, 'x'); Object.assign(this, { name: 'the half-pipe', title: 'Drop In', again: 'Go again', bye: 'Get off the board', keepOn: 1, reg: null, b: null }); this.G0 = new THREE.Group(); this.G0.position.set(P.x, P.y + LIFT, P.z); this.G0.rotation.y = P.yaw; this.G0.updateMatrixWorld(true); A.scene.add(this.G0); }
  get price() { return this.free ? 0 : 80; }
  near() { const c = this.A.cam.position; return hyp(c.x - P.x, c.z - P.z); }
  rank() { return min(5, this.A.rec.w.skate || 0); }
  offer(R) { return { t: 'Skate the half-pipe', f: () => this.ask(R) }; }
  action() { const f = this.A.walk.foot; if (f.room || abs(f.y - P.y) > .6) return null; const [X, Z] = local(P, f.x, f.z); if (abs(X) > LONG + 1.3 || abs(Z) > W + 1.4) return null; return { id: 'skate', x: f.x, z: f.z }; }
  text() { return `Skate the half-pipe, ${money(80)}`; }
  do() { this.ask(); }
  ask() {
    const A = this.A, n = this.rank(), i = min(n, 4), q = RIVAL[i], b = A.rec.b.skate || 0;
    A.ask(WHO[0], WHO[1], !b ? 'Boards on the rack, helmets in the box. You go down one side and up the other. That\'s all there is to it. The rest is what you do while you\'re up there.' : n > 4 ? `You've beaten everybody, and your best is ${b.toLocaleString('en-US')}. I've written it on the back of the ramp. Nobody'll ever see it, but it's there.` : `Your best is ${b.toLocaleString('en-US')}. ${q[0]} is on ${q[1].toLocaleString('en-US')}.`, [
      [`Take a turn, one minute, ${money(80)}`, () => this.go2(i)], ...(n && n < 5 ? [['Against somebody I\'ve already beaten', () => this.old(n)]] : n > 4 ? [['Pick who I\'m up against', () => this.old(5)]] : []), ['Just ride around, no clock', () => A.begin('skate', { free: 1 })], ['How does it work?', () => A.walk.say(WHO[0], '', this.how())], ['Not tonight']]);
  }
  old(n) { this.A.ask(WHO[0], WHO[1], 'Who do you want?', [...RIVAL.slice(0, n).map((q, i) => [`${q[0]}, ${q[1].toLocaleString('en-US')}`, () => this.go2(i)]), ['Never mind']]); }
  go2(i) { const q = RIVAL[i]; this.A.ask(q[0], '', q[3], [['Drop in', () => { if (this.A.walk.pay(80)) this.A.begin('skate', { i }); }], ['Maybe later']]); }
  how() { return [`${this.key('Hold Crouch', 'Hold {2}', 'Hold Space')} on the way across, and let go in the curve, when the mark's in the green. That's where the speed comes from. Do it every time.`, `When you go over the edge you've got about a second. ${this.key('The stick', 'The left stick', 'A and D')} to spin, ${this.key('hold Grab', 'hold {0}', 'hold E')} to grab the board, ${this.key('Flip', '{1}', 'F')} to kick it over. ${this.key('Hold Crouch', 'Hold {2}', 'Hold Space')} while you spin and you spin faster.`, 'Let go of everything before the bar runs out. The board has to be under you, and it has to be straight.', `If you only just make it to the edge, ${this.key('hold Grab', 'hold {0}', 'hold E')} and you'll slide along it. Get off before it ends.`, 'Do the same trick twice and nobody\'s impressed. Land a few in a row and it all counts for more. And if you fall, get up. Everybody falls.']; }
  hint() { return this.key('Hold Crouch, let go in the green', 'Hold {2}, let go in the green', 'Hold Space, let go in the green'); }
  labels() { const s = this.b?.r.st; return s === 'deck' ? ['Drop in', null, null] : ['Crouch', 'Grab', 'Flip']; }

  // ================= a turn =================
  begin(o) {
    this.free = o.free; this.open(o); this.clear(); this.mine(); const mt = this.A.mats?.c || this.me.material; this.b = new Skater(this.G0, this.me, '#ff4fa8', '#3df0ff', mt); this.rv = o.free ? null : RIVAL[o.i]; this.b.r.reset(-1); Object.assign(this, { said: {}, last: '', lt: 0, over: 0, et: 0, hi: 0, best1: 0, cnt: 0, fell: 0, climb: 1, side: 1, tm: 60, shake: 0 });
    if (this.reg) this.reg.home = 1; if (this.rv) { this.rm = this.other(this.rv[5]); if (this.rv[5].h) this.rm.scale.setScalar(this.rv[5].h); this.rm.jv = Float32Array.from(posture('stand', undefined, 1, .4)); this.rm.position.set(F + R + .8, H, -2.75); this.rm.rotation.y = -PI / 2 + .3; this.G0.add(this.rm); this.cheer = 0; } this.ladder(0);
    return this.game({ w: this, falls: 0 }, (d, c) => this.play(d, c));
  }
  clear() { this.b?.gone(); this.b = null; if (this.rm) { this.G0.remove(this.rm); this.rm.geometry.dispose(); this.rm = null; } }
  tell(k, t, T = 3) { if (this.said[k]) return; this.said[k] = 1; this.A.say(null, t, T); }
  /** up the rungs at the back, with the board under one arm. k: 0 on the ground, 1 at the edge */
  ladder(k) {
    const b = this.b, V = b.m.jv, y = H * smooth(0, .62, k), x = lerp(-LONG - .3, -(F + R + .34), smooth(.55, 1, k)); b.g.position.set(x, y, 0); b.g.rotation.set(0, PI / 2, 0); const a = k < .62 ? 1 : 0, s = sin(k * 34); b.m.position.y = 0; const T = { 0: a ? -2.1 + s * .45 : -.1, 1: a ? -.7 - s * .3 : -.2, 2: .1, 4: a ? -1.2 : -.3, 5: a ? -1.9 : -.9, 6: .35, 8: a ? -.7 + s * .6 : sin(k * 26) * .4, 9: a ? 1.0 - s * .6 : .3, 10: a ? -.7 - s * .6 : -sin(k * 26) * .4, 11: a ? 1.0 + s * .6 : .3, 3: a ? .12 : 0, 13: 0, 14: 0, 12: 0 }; for (const i in T) V[i] = T[i]; put(b.m, V);
    const e = smooth(.86, 1, k); b.bg.position.set(lerp(x - .02, x, e), y + lerp(1.02, 0, e), lerp(.36, 0, e)); b.bg.rotation.set(0, PI / 2, lerp(PI / 2, 0, e)); b.b.rotation.set(0, 0, 0); b.b.position.set(0, 0, 0);
  }
  intro(dt) { const o = this.A.on; this.k = smooth(0, 1.8, o.t); if (o.t > .2) this.tell('hi', this.rv ? `${this.rv[0]}: ${this.rv[1].toLocaleString('en-US')}. You've got a minute` : 'No clock. Take as long as you like', 3); if (o.t < 2.3) this.ladder(clamp((o.t - .25) / 2, 0, 1)); else if (this.climb) { this.climb = 0; this.b.ease(); } if (o.t > 2.5) { o.st = 'play'; this.A.locked = 1; this.b.r.t = 0; } }
  play(dt, c = {}) {
    const G = this.G, r = this.b.r, s = this.A.snd; if (!c) c = {}; if (r.st !== 'deck' && !this.over) this.tm -= this.free ? 0 : dt; if (this.over) { this.finish(dt); return; }
    const was = r.st; r.step(dt, c); for (const e of r.ev.splice(0)) this.event(e, G, s); if (was !== r.st && (r.st === 'roll' && was !== 'air' || r.st === 'grind' || r.st === 'bail')) this.b.ease(); this.lt += dt;
    if (r.st === 'deck') { this.tell('drop', this.key('Drop in when you\'re ready', '{2} to drop in', 'Space to drop in'), 3); if (r.t > 6) r.drop(); }
    const p = up(r.s), rise = r.s * r.v > 0; if (r.st === 'roll') this.gauge(rise ? clamp((p + .35) / 1.35, 0, 1) : 0, (GO[0] + .35) / 1.35, (GO[1] + .35) / 1.35, 0); else if (r.st === 'air') { const k = r.t / r.T, safe = 1 - .2 / r.T; this.gauge(k, 0, safe, k > safe && (r.grab > .4 || r.flip || abs(r.spin - round(r.spin / 180) * 180) > 30)); } else if (r.st === 'grind') this.gauge(clamp(r.t / 1.75, 0, 1), 0, .86, r.t > 1.4); else this.gauge(null);
    const near = !this.free && this.tm < 0; if (near && r.st !== 'air' && r.st !== 'grind') { this.over = 1; this.et = 0; s.note?.(392, .7, 0, 'square', .2); this.gauge(null); this.A.say(null, 'That\'s time', 2); if (r.st === 'bail') r.t = max(r.t, 1.4); } else if (near) this.tell('last', 'Time! This one still counts', 1.6); else if (!this.free && this.tm < 10 && this.tm > 0) { const n = Math.ceil(this.tm); if (n !== this.bp0) { this.bp0 = n; s.note?.(n < 4 ? 880 : 660, .06, 0, 'square', .1); } }
  }
  event([k, a, b, c, d, h, n], G, s) {
    const A = this.A; if (k === 'drop') { knock(s, 140, .35); A.buzz(.4, .2, 90); } else if (k === 'pump') { if (a === 2) { s.note?.(440 + this.cnt * 12, .08, 0, 'sine', .22); A.buzz(.25, .1, 50); if (!this.said.pump) this.tell('pump', 'That\'s it. Every time', 1.6); } else if (a === 1) s.note?.(330, .06, 0, 'sine', .12); }
    else if (k === 'pop') { knock(s, 520, .28); if (a > 1) s.cheer && a > 2 && random() < .4 && s.cheer(); if (a > .35 && !this.said.trick && !G.pts) this.tell('trick', this.key('In the air: spin, Grab, or Flip', 'In the air: stick to spin, {0} to grab, {1} to flip', 'In the air: A or D to spin, E to grab, F to flip'), 3.4); } else if (k === 'grind') { this.gr = 0; }
    else if (k === 'flip') knock(s, 900, .16); else if (k === 'grab') knock(s, 240, .14);
    else if (k === 'land') { G.pts += b; this.cnt++; this.hi = max(this.hi, h || 0); if (b > this.best1) { this.best1 = b; this.bt1 = a; } knock(s, 170, .42); s.thud?.(.12); A.buzz(c ? .7 : .35, .2, 100); if (a !== 'Air' || b > 90) A.say(null, `${a}${c ? ', sloppy' : ''}, ${b}${d > 1 ? `, x${d}` : ''}`, 1.7); if (n > 1 || b > 500) { s.cheer?.(); this.cheer = 1.6; for (let i = 0; i < 3; i++) bell(s, [784, 988, 1175][i], .08, i * .06); } else if (a !== 'Air') bell(s, 784, .08); if (/900|1080/.test(a)) this.big = 1; }
    else if (k === 'bail') { G.falls++; this.fell = 1; s.thud?.(.4); knock(s, 110, .5); A.buzz(1, .7, 300); A.shake = .4; A.say(null, a, 2.2); } else if (k === 'push' && !this.said.push) this.tell('push', 'Slow? Crouch across the flat, stand up in the curve', 3);
  }
  /** the clock's stopped: up onto the deck, and turn round */
  finish(dt) { const r = this.b.r; this.et += dt; if (this.over === 1) { if (r.st === 'roll') { const e = at(r.s), v = Math.sqrt(2 * 9.8 * max(.02, H + .05 - e[1])); r.v = (r.v < 0 ? -1 : 1) * max(abs(r.v), v + .3); if (abs(r.s) > S - .3 && r.s * r.v > 0) { const q = r.side; this.b.ease(); r.st = 'deck'; r.s = q * S; r.t = -99; r.v = 0; this.over = 2; this.et = 0; return; } } r.step(dt, {}); r.ev.length = 0; if (r.st === 'air') { r.st = 'deck'; r.t = -99; this.b.ease(); this.over = 2; this.et = 0; } if (this.et > 7) this.over = 2; } else if (this.et > 1.1 && this.A.on && this.A.on.st === 'play') this.A.end(); }

  // ================= every frame =================
  things(dt) {
    this.every(dt); const b = this.b; if (!b) return; if (!this.climb) b.pose(dt); const r = b.r, s = this.A.snd, w = world(P, b.g.position.x, 6.4); this.here(w[0], P.y, w[1]); this.wind(r.st === 'roll' ? min(1, abs(r.v) / 9.5) * .62 : r.st === 'air' ? .3 : 0, r.st === 'roll' ? min(.3, abs(r.v) * .04) : 0); if (r.st === 'grind' && s.ok && (this.gr = (this.gr || 0) - dt) < 0) { this.gr = .07; s.noise(s.c.currentTime, .09, .13, 'bandpass', 2300 + random() * 900, 5, s.sfx); }
    if (this.rm) { this.cheer = max(0, this.cheer - dt); const V = this.rm.jv, u = this.cheer > 0 ? 1 : 0, t = performance.now() * .001; const T = { 0: u ? -2.5 + sin(t * 11) * .2 : -.35, 1: u ? -.4 : -1.7, 2: u ? .35 : -.35, 4: u ? -2.5 - sin(t * 11) * .2 : -.35, 5: u ? -.4 : -1.75, 6: u ? .35 : -.35 }; for (const i in T) V[i] = damp(V[i], T[i], 7, dt); V[14] = damp(V[14], clamp(atan2(b.g.position.z + 2.75, F + R + .85 - b.g.position.x), -.9, .9), 6, dt); put(this.rm, V); }
  }
  film(cam, dt) {
    const b = this.b; if (!b) return; const p = b.g.position, r = b.r, tall = cam.aspect < 1, d = tall ? 6.2 : 4.95, j = this.fell > 0 ? (this.fell = max(0, this.fell - dt * 1.6)) : 0, y = max(p.y, .2), deck = r.st === 'deck' ? 1 : 0; this.dk = damp(this.dk ?? 1, deck, 2.4, dt); const D = lerp(d, d - 1.4, this.dk);
    this.eye.set(p.x * .56 + sin(j * 40) * j * .06, 1.25 + y * .52 + sin(j * 31) * j * .05, D); this.to.set(p.x * .84, lerp(y * .8 + .62, y * .92 + .75, this.dk), p.z * .5); this.lad = this.climb ? 1 : damp(this.lad || 0, 0, 2.6, dt); if (this.lad > .001) { const l = this.lad * this.lad * (3 - 2 * this.lad); this.eye.lerp(A0.set(p.x + 1.9, 2.3 + p.y * .75, tall ? 7.6 : 6.4), l); this.to.lerp(A0.set(p.x + .25, p.y + 1.0, 0), l); } this.G0.localToWorld(this.eye); this.G0.localToWorld(this.to); this.fv = tall ? 62 : lerp(63, 56, this.dk); this.shoot(cam, dt, 9); if (this.k >= 1) { const L = 1 - Math.exp(-dt * 8); this.es ? this.es.lerp(this.eye, L) : this.es = this.eye.clone(); cam.position.copy(this.es); } else this.es = null;
  }
  board() { const G = this.G, r = this.b?.r, t = Math.ceil(max(0, this.tm)), m = r ? 1 + .25 * max(0, r.streak - 1) : 1; return ['Points', G.pts.toLocaleString('en-US'), this.free ? 'No clock' : `${t} s`, r?.st === 'air' ? `${(r.h + .05).toFixed(1)} m up` : m > 1 ? `x${m}` : '', this.rv ? this.rv[1].toLocaleString('en-US') : this.A.rec.b.skate || 0, this.rv ? this.rv[0] : 'Best']; }
  won(G) { return this.rv ? G.pts > this.rv[1] : false; }
  told(o) {
    const G = o.G, r = this.A.rec, w = this.A.walk, old = r.b.skate || 0; w.did('half-pipe'); o.prize = 0; if (this.big) { this.big = 0; w.record?.add?.('nine', 1); } if (this.free) return `${G.pts.toLocaleString('en-US')} points, and nobody was counting.`; if (G.pts > old) r.b.skate = G.pts; w.jobs.quests?.played?.('skate', G.pts); const n = G.pts.toLocaleString('en-US'), q = this.rv, i = o.o.i, hi = this.bt1 ? ` Your best one was the ${this.bt1[0].toLowerCase() + this.bt1.slice(1)}, ${this.best1}.` : '';
    if (this.won(G)) { const up = i === (r.w.skate || 0); o.prize = up ? q[6] : round(q[6] / 5); if (up) { r.w.skate = i + 1; if (i === 4) w.record?.add?.('pipe', 1); } return `${n} against ${q[1].toLocaleString('en-US')}.${hi} ${q[4]}${up && i < 4 ? ` Next: ${RIVAL[i + 1][0]}.` : ''}`; } return `${n}. ${q[0]} has ${q[1].toLocaleString('en-US')}.${hi} ${G.falls > 2 ? '"You fall well," says ' + WHO[0] + '. "That\'s the hard part."' : G.falls ? '"Again," says ' + WHO[0] + '.' : '"Nobody fell, nobody died," says ' + WHO[0] + '. "Now go higher."'}`;
  }
  leave() { this.gauge(null); const q = this.b?.r.side ?? -1; this.clear(); this.wind(0); this.es = null; this.dk = undefined; if (this.me) { this.me.visible = false; this.me.parent?.remove(this.me); this.me.position.set(0, 0, 0); this.me.rotation.set(0, 0, 0); } if (this.reg) this.reg.home = 0; this.A.cam.up.copy(UP); const [x, z] = world(P, q * (LONG + 1.1), 1.2); this.A.walk.foot.y = P.y; return [x, z, P.yaw + (q > 0 ? -PI / 2 : PI / 2), null]; }

  // ================= the one who's here every night =================
  every(dt) {
    const d = this.near(); if (d > (this.reg ? 80 : 62)) { if (this.reg) { this.reg.k.gone(); this.reg.m.geometry.dispose(); this.reg = null; } return; }
    if (!this.reg) { const m = this.other({ taipei: { shirt: '#ff7a3a', pants: '#3a3f47', hair: '#17141a', cap: '#23262c' }, seoul: { shirt: '#8a4aff', pants: '#23262c', hair: '#e8a25a' }, shanghai: { f: 1, shirt: '#3dd0ff', pants: '#2a2f36', hair: '#17141a', hs: 3 } }[CITY]), k = new Skater(this.G0, m, '#ffd23a', '#8aff5a', this.A.mats?.c || m.material); this.reg = { m, k, c: auto(.5), home: this.A.on?.v === this ? 1 : 0 }; k.r.reset(1); k.r.z = -1.7; return; }
    const { k, c } = this.reg, r = k.r, f = this.A.walk.foot, [X, Z] = local(P, f.x, f.z), wait = this.reg.home || this.A.S.foot && !f.room && abs(X) < F + 1.2 && abs(Z) < W; const was = r.st; k.rest = wait || r.t < 1.6;
    if (r.st === 'deck') { if (!wait && r.t > 2.5) r.drop(); else r.t += dt; } else { const o = c(r); r.step(dt, o); if (r.st === 'roll' && abs(r.s) > S - .2 && r.s * r.v > 0 && (wait || random() < dt * .8)) { const q = r.side; k.ease(); r.st = 'deck'; r.s = q * S; r.v = 0; r.t = wait ? 0 : -2; r.z = -1.7; } else if (r.st === 'air' && wait && r.t < dt * 1.5) { const q = r.side; r.st = 'deck'; r.s = q * S; r.t = 0; r.z = -1.7; k.ease(); } }
    const s = this.A.snd; for (const e of r.ev.splice(0)) if (d < 26 && s.ok && !this.reg.home) { const v = .5 * (1 - d / 26); if (e[0] === 'land') knock(s, 170, .4 * v); if (e[0] === 'pop') knock(s, 520, .25 * v); if (e[0] === 'bail') knock(s, 110, .5 * v); } if (was !== r.st && (r.st === 'roll' && was !== 'air' || r.st === 'grind' || r.st === 'bail')) k.ease(); k.pose(dt);
  }
}
void ARC;

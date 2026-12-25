// Keeping a feathered shuttle in the air with whoever's in the park: jianzi in Taipei and Shanghai, jegichagi in Seoul. No teams, nobody wins. It just mustn't touch the ground.
// Measured from the middle of the circle: you're at +Z, looking towards -Z.
import { THREE, GB, col, clamp, lerp, smooth, damp } from './core.js';
import { CITY } from './where.js';
import { DESIGN } from './rooms.js';
import { LIFE } from './life.js';
import { ACTS, motion, act, idle } from './acts.js';
import { Out, V, pick, PI } from './outkit.js';

const S = 6.2, G0 = 6.4, HIT = .42, R0 = 1.65, J = CITY === 'seoul', { sin, cos, hypot: hyp, random, atan2 } = Math;
const WHO = { taipei: ['Mr. Liang', '梁先生'], seoul: ['Mrs. Ok', '옥 여사'], shanghai: ['Aunt Zhen', '珍阿姨'] }[CITY], THING = J ? 'jegi' : 'jianzi';
Object.assign(ACTS, {
  kin: motion(.52, [[0, {}], [.3, { h1: -1.15, k1: 1.15, o: -.25, oo: .7, oe: -.3, d: .2, do: .6, de: -.3, b: .06, n: .25 }], [.5, { h1: -1.3, k1: .95, o: -.3, oo: .75, oe: -.3, d: .25, do: .65, de: -.3, b: .02, n: .15 }], [1, {}]]),
  kup: motion(.55, [[0, {}], [.32, { h1: -1.55, k1: 1.75, oo: .6, oe: -.5, do: .6, de: -.5, b: .1, n: .2 }], [.5, { h1: -1.75, k1: 1.7, oo: .7, oe: -.4, do: .7, de: -.4, b: 0, n: -.3 }], [1, {}]]),
  kheel: motion(.62, [[0, {}], [.32, { h1: .3, k1: 1.95, tw: .45, t: .5, oo: .9, oe: -.3, do: .5, de: -.3, b: .12 }], [.52, { h1: .4, k1: 2.05, tw: .5, t: .6, oo: 1, oe: -.2, do: .6, de: -.2, b: .08 }], [1, {}]]),
});

DESIGN.xkick = k => {
  const { r } = k, x = k.w / 2, z = -k.D / 2; k.lamps(1, 1, 2.2, '#dfe6ff', '#444a50', 'none', .1); k.wc = '#444a58'; k.doors.push({ x, z: 0, yaw: 0, hw: 0, L: k.w });
  // coats and bags in a heap on a bench at the back
  k.b(x, .4, z - 2.65, 1.7, .05, .42, '#6a4a2c'); for (const s of [-1, 1]) k.b(x + s * .7, 0, z - 2.65, .08, .4, .38, '#3a3f44'); for (let i = 0; i < 4; i++) k.b(x - .6 + i * .38, .45, z - 2.68 + (r() - .5) * .08, .34, .1 + r() * .1, .3, r.pick(['#8a3a3a', '#2a3f6a', '#c8a25a', '#3a4a3a', '#5a5f6a'])); for (let i = 0; i < 3; i++) k.c(x + .55 + i * .12, 0, z - 2.3, .035, .22, ['#5a9ad8', '#e8e4da', '#4a9a6a'][i], .05, 8);
  k.keeper(x, z - R0, 0, J ? { shirt: '#a8486a', perm: 1, f: 1, wear: 'padded', hair: '#3a2a24' } : CITY === 'shanghai' ? { shirt: '#c04a3a', bun: 1, f: 1, wear: 'padded', hair: '#4a4543' } : { shirt: '#4a7a8a', wear: 'polo', hair: '#8d8784' });
  k.folk(x - R0 * .96, z - .2, PI / 2, 'stand', { free: 1, k: .92 }); k.folk(x + R0 * .96, z - .2, -PI / 2, 'stand', { free: 1 }); for (const [a, b] of [[-2.5, 1.9], [2.6, 1.6], [2.55, -1.9]]) if (r() < .8) k.folk(x + a, z + b, atan2(-a, -b), r() < .4 ? 'phone' : 'stand', { free: 1 }); k.act(x, -.1, 'main', undefined, { r: 2.6 });
};
LIFE.xkick = { n: WHO[0], hi: [`Don't kick it hard. Kick it like you're handing it over.`, 'My knees were finished ten years ago. Nobody told my feet.', 'Eleven years, same corner, every night. I don\'t know that one\'s last name.'], do: 'Watch for a while', p: 0, say: ['It goes around and around. Nobody\'s counting out loud, but everybody\'s counting.'] };

export class Go {
  constructor(on, P) { Object.assign(this, { on, phase: 'live', free: 1, P: [], stat: [[]], score: [0, 0], gym: 1, st: 'serve', t: 0, F: P, row: 0, best: 0, pts: 0, lives: 3, drop: 0, b: { x: 0, y: 1, z: -1.2, vx: 0, vy: 0, vz: 0 }, me: { x: 0, y: 0, z: R0, sta: 1 }, has: 0, to: -1, left: 0, T: 1, tx: 0, tz: 0, by: 0, combo: 0 }); }
  /** send it to somebody. off: how badly */
  send(to, off = 0, T = 0) { const h = to ? this.F[to - 1].home : [this.me.x, this.me.z], a = random() * PI * 2; this.T = this.left = T || clamp(1.36 - this.row * .006, 1.0, 1.36); this.tx = h[0] + cos(a) * off; this.tz = h[1] + sin(a) * off; if (!to) { this.tx = clamp(this.tx, -1.7, 1.7); this.tz = clamp(this.tz, .35, 2.7); } this.sx = this.b.x; this.sy = this.b.y; this.sz = this.b.z; this.to = to; }
  step(dt, c) {
    if (this.phase !== 'live') return; this.t += dt; c ||= {}; const m = this.me; { const v = 3.3, L = hyp(c.x || 0, c.z || 0), k = L > 1 ? 1 / L : 1; m.vx = damp(m.vx || 0, (c.x || 0) * k * v, 12, dt); m.vz = damp(m.vz || 0, (c.z || 0) * k * v, 12, dt); m.x = clamp(m.x + m.vx * dt, -1.9, 1.9); m.z = clamp(m.z + m.vz * dt, .3, 2.8); }
    if (this.st === 'serve') { if (this.t > 1.5) { this.st = 'fly'; this.b.x = 0; this.b.y = 1; this.b.z = -R0 + .3; this.by = 1; this.on('serve'); this.send(0, .2, 1.45); } return; }
    if (this.st === 'full') { this.b.y = Math.max(.9, this.b.y - dt); if (this.t > 2.4) { this.phase = 'over'; this.on('over'); } return; }
    if (this.st === 'down') { if (this.t > 1.7) { if (this.lives <= 0) { this.phase = 'over'; this.on('over'); } else { this.st = 'serve'; this.t = 0; } } return; }
    this.left -= dt; const u = this.T - this.left, k = u / this.T, vy = (HIT - this.sy + .5 * G0 * this.T * this.T) / this.T; this.b.x = lerp(this.sx, this.tx, k); this.b.z = lerp(this.sz, this.tz, k); this.b.y = Math.max(.03, this.sy + vy * u - .5 * G0 * u * u);
    if (this.to > 0) { const f = this.F[this.to - 1]; f.go = [this.tx, this.tz]; if (this.left <= 0) { const far = hyp(this.tx - f.home[0], this.tz - f.home[1]), miss = far > .6 && random() < (far - .5) * .7; f.go = null; if (miss) { this.fall(this.to); return; } this.touch(this.to); const nx = random() < .52 ? 0 : 1 + (this.to - 1 + 1 + (random() * 2 | 0)) % 3; this.by = this.to; this.send(nx, nx ? .15 : clamp(.22 + this.row * .016, 0, .95)); } return; }
    const d = hyp(this.tx - m.x, this.tz - m.z), a = c.shootP ? 0 : c.passP ? 1 : c.stealP ? 2 : -1; if (a >= 0 && !(this.wait > this.t)) { const w = [.2, .24, .13][a], e = Math.abs(this.left); if (this.left > .55) { /* far too early: nothing */ } else if (e < w && d < .62) { const q = clamp(1 - e / w * .6 - Math.max(0, d - .2) * .9, 0, 1); this.combo++; const p = [1, 2, 4][a]; this.pts += p; this.touch(0, a, q); if (a === 1) { this.b.y = HIT; this.send(0, (1 - q) * .7 + .1, 1.95); } else { let to = c.x < -.4 ? 2 : c.x > .4 ? 3 : random() < .5 ? 1 : 2 + (random() * 2 | 0); this.b.y = HIT; this.send(to, (1 - q) * 1.25); } this.by = 0; return; } else { this.wait = this.t + .3; this.on('whiff', { a, early: this.left > 0, d }); } }
    if (this.left < -.26) this.fall(0);
  }
  touch(i, a = 0, q = 1) { this.row++; this.best = Math.max(this.best, this.row); this.on('touch', { i, a, q }); if (this.row >= 100) { this.st = 'full'; this.t = 0; } }
  fall(i) { this.st = 'down'; this.t = 0; this.b.y = .03; if (!i) { this.lives--; this.combo = 0; } this.lost = this.row; this.row = 0; this.on('fall', i); }
}

export class Kick extends Out {
  constructor(A) { super(A, 'kick'); this.title = 'In the circle'; this.bye = 'Get your coat'; this.again = 'Once more around'; this.name = `kicking the ${THING}`; this.inT = 1.8; }
  offer(R) { return { t: `Join in and kick the ${THING}`, f: () => this.ask(R) }; }
  ask(R) { const A = this.A, b = A.rec.b.kick || 0; A.ask(WHO[0], WHO[1], b > 59 ? `${b} in a row. I tell people about it. They think I'm making it up.` : b ? `There you are. We got to ${b} with you last time. Come on, before my knees hear about it.` : 'Take your coat off, you\'ll be warm in a minute. There\'s one rule. It doesn\'t touch the ground.', [['Join the circle', () => A.start('kick', { R })], ['How do I do it?', () => this.rules()], ['I\'ll only watch']]); }
  how() { return ['A ring on the ground shows where it\'s coming down. Get there first.', this.key('Press Kick as the ring closes. Push the stick left or right to choose who gets it.', 'Press {2} as the ring closes. Push the left stick left or right to choose who gets it.', 'Press Space as the ring closes. Hold A or D to choose who gets it.'), this.key('Up sends it straight up, so you get another go. Heel is behind your back. It\'s harder, and they love it.', '{0} sends it straight up, so you get another go. {1} is a heel kick behind your back. It\'s harder, and they love it.', 'E sends it straight up, so you get another go. F is a heel kick behind your back. It\'s harder, and they love it.'), 'If you let it drop three times, everybody goes home.']; }
  hint() { return this.key('Stand in the ring, and kick when it closes', 'Stand in the ring. {2} to kick when it closes, {0} up, {1} heel', 'Stand in the ring. Space to kick when it closes, E up, F heel'); }
  build() {
    if (this.built) return; this.built = 1; const g = this.g, b = new GB(); b.cyl(0, 0, .012, 0, .021, .021, 12, col('#c8a25a'), .25); b.cyl(0, .012, .02, 0, .012, .012, 8, col('#8a2a22')); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, c = J ? ['#e8e4da', '#ff5a8a', '#5ad0ff'][i % 3] : ['#ff3a4a', '#ffb43a', '#3ae08a', '#ffffff'][i % 4]; b.quad([cos(a) * .008, .02, sin(a) * .008], [cos(a + .8) * .01, .02, sin(a + .8) * .01], [cos(a + .5) * .062, .15, sin(a + .5) * .062], [cos(a) * .05, .135, sin(a) * .05], undefined, col(c), .75); b.quad([cos(a + .8) * .01, .02, sin(a + .8) * .01], [cos(a) * .008, .02, sin(a) * .008], [cos(a) * .05, .135, sin(a) * .05], [cos(a + .5) * .062, .15, sin(a + .5) * .062], undefined, col(c), .75); }
    this.sh = new THREE.Mesh(b.build(), this.A.mats.c); this.sh.scale.setScalar(1.5); g.add(this.sh); const ring = (a, c, o) => { const m = new THREE.Mesh(new THREE.RingGeometry(a, 1, 40), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: 2 })); m.rotation.x = -PI / 2; m.renderOrder = 3; g.add(m); return m; }; this.r1 = ring(.86, '#ffffff', .75); this.r2 = ring(.93, '#ffcf4a', .95); this.dk = ring(0, '#000000', .35); this.r1.scale.setScalar(.34);
  }
  begin(o) {
    this.build(); const R = o.R; this.at(R, R.w / 2, -R.D / 2); const m = this.mine(); m.position.set(0, 0, R0); m.rotation.y = PI; const L = this.wake(R); this.keep = this.host(R); const near = s => L.reduce((a, b) => hyp(b.position.x - s * R0, b.position.z) < hyp(a.position.x - s * R0, a.position.z) ? b : a), l = near(-1), r = near(1); this.L = L; this.crowd = L.filter(q => q !== l && q !== r); for (const q of this.crowd) idle(q, ['phone', 'look', 'shift'], 7);
    const F = [[this.keep, 0, -R0], [l, -R0, -.15], [r, R0, -.15]].map(([m, x, z]) => ({ m, home: [x, z], x: m ? m.position.x : x, z: m ? m.position.z : z, go: null })); this.F = F; const G = this.G = new Go((k, d) => this.A.event(k, d), F); G.me.m = m; this.A.rec.b.kickn = (this.A.rec.b.kickn || 0) + 1; this.yaw = PI; return G;
  }
  board(o) { const G = o.G; return ['In a row', `${G.row}`, G.st === 'full' ? 'A hundred!' : G.st === 'down' ? 'Down it goes' : G.row > 40 ? 'Nobody\'s breathing' : G.row > 20 ? 'People have stopped to look' : 'Keep it up', `${G.lives} left`, Math.max(this.A.rec.b.kick || 0, G.best), 'Best']; }
  labels() { return ['Kick', 'Up', 'Heel']; }
  things(dt, G) {
    this.t += dt; const m = this.me, b = G.b, P = G.me, sp = hyp(P.vx || 0, P.vz || 0); m.position.set(P.x, 0, P.z); m.walk(sp > .25 ? .3 + sp * .13 : .06); const ty = atan2(b.x - P.x, b.z - P.z), dy = Math.atan2(sin(ty - this.yaw), cos(ty - this.yaw)); if (hyp(b.x - P.x, b.z - P.z) > .5) this.yaw += dy * Math.min(1, dt * 8); m.rotation.y = this.yaw;
    this.F.forEach((f, i) => { if (!f.m) return; const [X, Z] = f.go || f.home, dx = X - f.x, dz = Z - f.z, d = hyp(dx, dz), v = Math.min(d * 4, 2.6); if (d > .05) { f.x += dx / d * v * dt; f.z += dz / d * v * dt; } f.m.position.set(f.x, f.m.position.y, f.z); f.m.walk(d > .12 ? .4 : .06); const a = atan2(b.x - f.x, b.z - f.z), e = Math.atan2(sin(a - f.m.rotation.y), cos(a - f.m.rotation.y)); if (hyp(b.x - f.x, b.z - f.z) > .5) f.m.rotation.y += e * Math.min(1, dt * 7); });
    const s = this.sh; s.visible = G.st !== 'serve'; s.position.set(b.x, b.y, b.z); s.rotation.set(sin(this.t * 9) * .12, this.t * 7, cos(this.t * 8) * .12); if (G.st === 'down') s.rotation.set(1.3, 1, 0); const mine = G.st === 'fly' && G.to === 0; if (G.st === 'full') s.visible = G.t < .5; this.r1.visible = this.r2.visible = mine; this.dk.visible = G.st === 'fly'; if (mine) { this.r1.position.set(G.tx, .012, G.tz); this.r2.position.set(G.tx, .014, G.tz); this.r2.scale.setScalar(.34 + clamp(G.left, 0, 1.6) * 1.15); const hot = Math.abs(G.left) < .2; this.r1.material.color.set(hot ? '#4aff8a' : '#ffffff'); } this.dk.position.set(b.x, .01, b.z); this.dk.scale.setScalar(.07 + b.y * .03);
  }
  view(o, up) {
    const G = o.G, P = G.me; if (o.st === 'in') { const u = smooth(0, 1.8, o.t); return [V(lerp(-3.6, 0, u), lerp(1.4, 2.35, u), lerp(2.6, 5.7, u)), V(0, lerp(.9, .95, u), lerp(-.4, -.2, u)), up ? 72 : 48]; } if (o.st === 'end') { const a = o.t * .1; return [V(3.4 * cos(a + 1.1), 1.5, 3.4 * sin(a + 1.1)), V(0, .95, 0), up ? 74 : 52]; }
    this.vx = damp(this.vx || 0, P.x, 3, 1 / 60); this.vz = damp(this.vz ?? R0, P.z, 3, 1 / 60); this.vy = damp(this.vy || 0, Math.max(0, G.b.y - 1.5), 4, 1 / 60); return [V(this.vx * .62, 2.35, 3.95 + this.vz * .62), V(this.vx * .55, .92 + this.vy * .3, -.15 + (this.vz - R0) * .3), up ? 70 : 47];
  }
  say(i, l) { const f = i ? this.F[i - 1].m : this.me; if (!f) return; const p = this.world(f.position.x, f.position.z); this.A.walk.happen?.street?.shout?.(() => [p[0], this.R.fy + 1.95, p[1]], l, 30); }
  event(k, d) {
    const A = this.A, s = A.snd, t = s.ok ? s.c.currentTime : 0, G = this.G; const tap = (v = 1) => { if (!s.ok) return; s.noise(t, .05, .3 * v, 'bandpass', 620, 1.2, s.sfx); s.kick(t, .22 * v, s.sfx, 150); for (let i = 0; i < 2; i++) s.osc('sine', 3300 + random() * 500, t + .012 + i * .03, .02, .02 * v, s.sfx, { d: .07, r: .05 }); };
    switch (k) {
      case 'serve': if (this.keep) act(this.keep, 'lob'); return;
      case 'touch': { if (d.i) { const f = this.F[d.i - 1].m; if (f) act(f, random() < .16 ? 'kheel' : random() < .3 ? 'kup' : 'kin', { wait: -.16 }); tap(.7); } else { act(this.me, ['kin', 'kup', 'kheel'][d.a], { wait: -.17 }); tap(1); A.feel({ good: d.q > .75 ? 2 : 1, c: 0 }); A.buzz(.25 + d.q * .3, .3, 90); if (d.a === 2) { for (const q of this.F) if (q.m && random() < .6) act(q.m, 'cheer', { wait: .2 }); this.say(1 + (random() * 3 | 0), pick(['Oh!', 'Look at that!', 'Who taught you that?', 'Behind the back!'])); } }
        if ([10, 25, 50, 75, 100].includes(G.row)) { if (s.ok) [523, 659, 784].forEach((f, i) => s.note(f, .12, i * .07, 'triangle', .3)); this.say(1 + (random() * 3 | 0), { 10: 'Ten!', 25: 'Twenty-five! Keep going!', 50: 'FIFTY!', 75: 'Don\'t anybody talk!', 100: 'A HUNDRED! Stop! I have to sit down!' }[G.row]); } if (G.row === 100) for (const f of this.F) if (f.m) act(f.m, 'cheer', { wait: .3 + random() * .4 }); return; }
      case 'whiff': act(this.me, ['kin', 'kup', 'kheel'][d.a]); if (d.d > .62) A.say(null, 'Get under it first', 1.2); else A.say(null, d.early ? 'A bit too early' : 'A bit too late', 1.1); return;
      case 'fall': if (s.ok) { s.noise(t, .06, .16, 'bandpass', 900, 1, s.sfx); s.osc('sine', 3100, t + .03, .02, .03, s.sfx, { d: .12, r: .08 }); } if (!d) act(this.me, 'shrug'); else { const f = this.F[d - 1].m; if (f) act(f, 'shrug'); } this.say(d || 1 + (random() * 3 | 0), d ? pick(['Mine! Sorry, that was mine.', 'My knee! It was my knee.', 'I was looking at the dog.']) : G.lost > 20 ? pick([`${G.lost}! That's ${G.lost}!`, 'Ohhh. So close.']) : pick(['Never mind. Again.', 'Shoes. It\'s the shoes.', 'Loose ankle! Like shaking out a sock.', 'Again, again.'])); return;
      case 'over': A.end(); return;
    }
  }
  won(G) { return G.best >= 20; }
  told(o) { const G = o.G, r = this.A.rec, n = G.best, old = r.b.kick || 0; o.prize = 0; if (n > old) r.b.kick = n; this.A.walk.jobs.quests?.played?.('kick', n); this.A.walk.fx?.('zip'); return `${n} in a row.${n > old && old ? ' That\'s the best you\'ve done.' : ''} ${n > 99 ? `${WHO[0]} catches it by the feathers and puts it in a pocket. "We stop there," they say. "I want to remember it."` : n > 59 ? 'They clap, all of them, and then they look embarrassed about it.' : n > 24 ? `${WHO[0]} hands you a cup of tea out of a flask. That's how you know.` : n > 9 ? 'Somebody gives you half a mandarin.' : '"Come tomorrow," says ' + WHO[0] + '. "It\'s only the first eleven years that are hard."'}`; }
  leave() { this.unhost(); this.keep = null; this.sleep(this.L); this.L = this.F = null; this.exit = [0, this.R.D / 2 + .2]; return super.leave(); }
}
const AT = { taipei: [[52.5, 119, 0], [-356, -88, -PI / 2]], seoul: [[55.5, 126.5, 0], [-356, 80, -PI / 2]], shanghai: [[-352.5, 111, -PI / 2], [-356, 144, -PI / 2]] }[CITY];
export function kickRings(street) { for (const [x, z, a] of AT) street.add('xkick', x, z, a, S, S, { gap: .6 }); }

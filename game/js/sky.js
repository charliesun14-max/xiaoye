// Fireworks off the river wall. A man with a folding table sells them by the box, and you're the one who lights them. People stop to look.
// Measured from where you stand: the tubes are in front of you at -Z, over the water, and everybody watching is behind you at +Z.
import { col, clamp, lerp, smooth, damp } from './core.js';
import { CITY } from './where.js';
import { DESIGN } from './rooms.js';
import { LIFE } from './life.js';
import { ACTS, motion, act, idle } from './acts.js';
import { person } from './models.js';
import { Out, V, pick, PI, clear } from './outkit.js';
import { HUES } from './fire.js';

const W = 6, D = 5.2, TUBES = 7, GAP = .5;
const WHO = { taipei: ['Uncle Hsin', '新叔'], seoul: ['Mr. Bok', '복 씨'], shanghai: ['Old Cao', '老曹'] }[CITY];
/** name, price, shells, how many of those are for the end */
const BOX = [['A small box', 120, 12, 4], ['A good box', 400, 24, 8], ['The big one', 1000, 40, 14]];
const LINE = { taipei: ['My brother makes them in Yanshui. He\'s got nine fingers, so he\'s careful now.', 'Light it, take one step back, look up. In that order.'], seoul: ['The man from the park office goes home at ten. I set up at five past.', 'People propose here. I\'ve seen eleven of them. Nine said yes.'], shanghai: ['You can\'t set these off inside the ring road any more. So I never unpack the van.', 'When I was a boy the whole street was red paper the next morning. You couldn\'t see the ground.'] }[CITY];
ACTS.fuse = motion(.7, [[0, {}], [.35, { d: -.95, de: -.25, do: .05, b: .42, n: .1, h1: -.5, k1: .75, h2: -.25, k2: .6 }], [.6, { d: -.95, de: -.25, do: .05, b: .42, n: .1, h1: -.5, k1: .75, h2: -.25, k2: .6 }], [1, {}]]);
ACTS.gaze = motion(3.4, [[0, {}], [.12, { n: -.42 }], [.8, { n: -.46 }], [1, {}]]); ACTS.film = motion(4.2, [[0, {}], [.12, { d: -1.75, de: -.75, do: -.2, o: -1.75, oe: -.75, oo: -.2, n: -.3 }], [.85, { d: -1.85, de: -.7, do: -.2, o: -1.85, oe: -.7, oo: -.2, n: -.34 }], [1, {}]]);

DESIGN.xsky = k => {
  const { r } = k, x = k.w / 2, z = -k.D; k.lamps(1, 1, 2, '#ffcf90', '#4a4038', 'none', .12); k.wc = '#40404e'; k.doors.push({ x, z: 0, yaw: 0, hw: 0, L: k.w });
  // the rack of tubes, leaning out over the water
  k.b(x, 0, z + .55, TUBES * GAP + .3, .1, .42, '#4a3a2a'); for (let i = 0; i < TUBES; i++) { const X = x + (i - (TUBES - 1) / 2) * GAP; k.limb([X, .06, z + .62], [X, .62, z + .34], .062, .062, col(i % 2 ? '#8a2a22' : '#2a3a5a'), 0, undefined, 10); k.limb([X, .56, z + .37], [X, .625, z + .337], .068, .068, col('#c8a25a'), 0, undefined, 10); }
  for (const s of [-1, 1]) k.limb([x + s * (TUBES * GAP / 2 + .06), .04, z + .74], [x + s * (TUBES * GAP / 2 + .06), .56, z + .36], .02, .02, col('#5a5f62'), 0, undefined, 6);
  // the table, and what's on it
  const T = x - 2.1, Z = -1.5; k.b(T, .7, Z, 1.3, .035, .62, '#d8dcdd'); for (const a of [-1, 1]) for (const b of [-1, 1]) k.limb([T + a * .58, 0, Z + b * .26], [T + a * .5, .7, Z + b * .2], .014, .014, col('#8f979a'), 0, undefined, 5);
  for (let i = 0; i < 9; i++) { const c = r.pick(['#c4281c', '#e8a21c', '#2a62a8', '#7a2a8a', '#2f7a52']), X = T - .5 + (i % 5) * .25, h = .1 + r() * .16; k.b(X, .735, Z + (i > 4 ? .16 : -.12), .2, h, .2, c); k.b(X, .735 + h * .4, Z + (i > 4 ? .262 : -.018), .13, h * .35, .004, '#ffe2a0', .5); }
  for (let i = 0; i < 12; i++) k.limb([T + .42 + r() * .12, .74, Z + .1 + r() * .1], [T + .44 + r() * .16, 1.14 + r() * .12, Z + .06 + r() * .14], .006, .006, col(i % 2 ? '#c4281c' : '#c8a25a'), 0, undefined, 4);
  k.b(T - .1, 0, Z - .75, .62, .42, .46, '#8a6a44'); k.b(T + .5, 0, Z - .7, .4, .3, .4, '#7a5c3a'); k.c(x + TUBES * GAP / 2 + .45, 0, z + .75, .16, .32, '#2f6fae', 0, 12, .13); k.c(x + TUBES * GAP / 2 + .45, .3, z + .75, .14, .02, '#c9b48a', 0, 12); k.c(T - .52, .735, Z + .18, .1, .1, '#c4281c', 0, 14);
  k.keeper(T, Z - .55, 0, CITY === 'seoul' ? { shirt: '#3a4a5a', wear: 'padded', cap: '#1c1e24', hair: '#8d8784' } : CITY === 'shanghai' ? { shirt: '#5a5f52', wear: 'jacket', hair: '#dcdad6', glasses: 1 } : { shirt: '#c8a25a', wear: 'tee', apron: '#3a2a22', hair: '#8d8784' });
  for (const [a, b, h] of [[-.7, -1.1], [.15, -.7], [1.0, -1.25], [1.75, -.75], [2.35, -1.6], [.62, -1.9, .68]]) if (h || r() < .94) k.folk(x + a, b, PI, h ? 'stand' : r() < .35 ? 'phone' : 'stand', { free: 1, ...(h ? { h } : {}) }); k.act(x, -.1, 'main', undefined, { r: 2.4 });
};
LIFE.xsky = { n: WHO[0], hi: [...LINE, 'Save some for the end. Everybody forgets to save some for the end.'], do: 'Light a sparkler', p: 10, say: ['It burns for forty seconds. You write your name in the air, and it\'s gone before you\'ve finished.', 'The girl next to you lights hers off yours.'], fx: 'luck' };

const KIND = [['peony', 'ring'], ['willow', 'palm'], ['crackle', 'crackle']];
export class Go {
  constructor(on, box) { Object.assign(this, { on, box, phase: 'live', free: 1, P: [], stat: [[]], score: [0, 0], gym: 1, st: 'show', t: 0, x: 0, left: box[2], fin: box[3], sent: 0, got: 0, pts: 0, heat: .15, last: null, lit: -9, b: { x: 0, y: 1, z: 0 }, me: { x: 0, y: 0, z: 0, sta: 1 }, has: 0, tops: 0, n: [0, 0, 0] }); }
  step(dt, c) {
    if (this.phase !== 'live') return; this.t += dt; c ||= {}; if (this.st === 'after') { if (this.t > 4.2) { this.phase = 'over'; this.on('over'); } return; }
    const w = (TUBES - 1) / 2 * GAP; this.vx = damp(this.vx || 0, clamp(c.x || 0, -1, 1) * 2.1, 9, dt); this.x = clamp(this.x + this.vx * dt, -w, w); const dark = this.last ? this.t - this.last.t : 0; if (dark > 2.4) this.heat = Math.max(0, this.heat - dt * .07);
    const k = c.shootP ? 0 : c.passP ? 1 : c.stealP ? 2 : -1; if (k >= 0 && this.left && this.t - this.lit > .17) { this.lit = this.t; this.left--; this.sent++; const end = this.left < this.fin; if (this.left === this.fin - 1) this.on('end'); this.on('light', { k, kind: KIND[k][this.n[k]++ % 2], x: this.x, end }); }
    if (!this.left && this.got >= this.sent) { this.st = 'after'; this.t = 0; this.on('last'); }
  }
  /** one has opened. What did people think? */
  open(s) {
    const L = this.last, g = L ? this.t - L.t : 1; let q = 1, why = ''; if (s.end) { if (g > .5) { q *= .6; why = 'All of them. Now.'; } } else if (g < .5) { q *= .5; why = 'Too quick. Let them look at it'; } else if (g > 2.2) { q *= clamp(1.2 - (g - 2.2) * .3, .35, .8); why = 'The sky went dark'; }
    if (L && !s.end) { if (L.k === s.k) { q *= L.k2 === s.k ? .45 : .7; why ||= 'The same again'; } if (Math.abs(L.x - s.x) < .4) { q *= .86; why ||= 'The same spot again'; } } this.last = { t: this.t, k: s.k, k2: L?.k, x: s.x }; this.got++; this.pts += q; if (q > .84) this.tops++; this.heat = clamp(this.heat + (q - .55) * .16, 0, 1); this.on('open', { q, why, s });
  }
  mark() { return this.got ? Math.round(this.pts / Math.max(this.got, 1) * 100) : 0; }
}

export class Sky extends Out {
  constructor(A) { super(A, 'sky'); this.title = 'Over the river'; this.bye = 'Thank him and go'; this.again = 'Another box'; this.name = 'fireworks'; this.inT = 2.4; }
  offer(R) { return { t: 'Set off fireworks', f: () => this.ask(R) }; }
  ask(R) { const A = this.A, go = i => { if (A.walk.pay(BOX[i][1])) { this.price = BOX[i][1]; A.start('sky', { R, i }); } }, b = A.rec.b.sky; if (A.env?.rain > .35) { A.walk.say(WHO[0], WHO[1], ['Not in this. Wet ones don\'t go up, they go sideways.', 'Come back when it stops.']); return; } A.ask(WHO[0], WHO[1], b ? `You got ${b} out of a hundred off that lot last time. The hat goes around after. What do you want?` : 'I sell them, you light them, and the hat goes around after. Don\'t fire them all at once. Let people look. Then at the end, fire them all at once.', [...BOX.map((q, i) => [`${q[0]}, ${q[2]} shells, ${A.cash(q[1])}`, () => go(i)]), ['How do I do it?', () => this.rules()], ['Maybe later']]); }
  how() { return [this.key('Three kinds: Flower, Willow and Crackle. Walk along the tubes with the stick to choose where they go up.', 'Three kinds: {2} for a flower, {0} for a willow, {1} for a crackle. Walk along the tubes to choose where they go up.', 'Three kinds: Space for a flower, E for a willow, F for a crackle. Walk along the tubes with A and D to choose where they go up.'), 'Light the next one just as the last one fades. Mix the kinds, and don\'t send two up in the same place.', 'He\'ll tell you when it\'s time for the end. Then light everything you\'ve got left, as fast as you can.']; }
  hint() { return this.key('Flower, Willow, Crackle. Mix them, and give people time to look', '{2} flower, {0} willow, {1} crackle. Mix them, and give people time to look', 'Space flower, E willow, F crackle. Mix them, and give people time to look'); }
  begin(o) {
    const R = o.R; this.at(R, R.w / 2, -R.D + 1.32); const m = this.mine(); m.rotation.y = PI; this.crowd = this.wake(R); for (const q of this.crowd) { q.rotation.y = PI + (Math.random() - .5) * .3; idle(q, ['phone', 'look', 'shift'], 7); } this.extra = []; this.keep = R.built.keep?.m; this.px = 0; this.o1 = 0; this.fl = 0;
    const G = this.G = new Go((k, d) => this.A.event(k, d), BOX[o.i || 0]); G.me.m = m; this.i = o.i || 0; return G;
  }
  /** somebody walking by stops, and comes over */
  come() {
    if (this.extra.length > 8) return; const s = Math.random() < .5 ? -1 : 1; for (let n = 0; n < 12; n++) { const x = (Math.random() - .5) * 7.4, z = 2.4 + Math.random() * 3.4, w = this.world(x, z), a = this.world(s * 10, z + .6); if (!clear(...w, .4) || !clear(...a, .3) || [...this.extra, ...this.crowd].some(q => Math.hypot((q.to?.[0] ?? q.position.x) - x, (q.to?.[1] ?? q.position.z) - z) < .62)) continue; const f = Math.random() < .5, m = person({ skin: pick(['#d8a47a', '#e0ad86', '#c98f68']), shirt: pick(['#2a3f6a', '#5a5f6a', '#8a3a3a', '#e8e4da', '#3a4a3a', '#c8a25a', '#4a3a5a']), pants: pick(['#2a2c33', '#3a3f4a', '#5a4a3a']), hair: pick(['#17141a', '#2a1c18', '#5a5450']), long: f, f: f ? 1 : 0, wear: CITY === 'taipei' ? pick(['tee', 'shirt', 'hoodie']) : pick(['jacket', 'padded', 'hoodie']), shoe: '#1a1c22', h: .93 + Math.random() * .12, detail: 1 }); m.position.set(s * 10, 0, z + .6); m.to = [x, z]; m.sp = 1.3 + Math.random() * .5; m.walk(.42); this.g.add(m); this.extra.push(m); return; }
  }
  board(o) { const G = o.G; return [`${G.left} left`, `${G.mark()}`, G.st === 'after' ? 'Look up' : G.left <= G.fin ? 'The end! Light them all' : `${G.left - G.fin} before the end`, G.heat > .75 ? 'The whole wall is watching' : G.heat > .4 ? 'People are stopping' : 'A few people are watching', this.A.rec.b.sky || 0, 'Best']; }
  labels() { return ['Flower', 'Willow', 'Crackle']; }
  things(dt, G) {
    this.t += dt; const m = this.me; const dx = G.x - m.position.x; m.position.x = damp(m.position.x, G.x, 14, dt); m.walk(Math.abs(dx) > .02 ? .3 : .06); m.rotation.y = damp(m.rotation.y, PI - clamp((G.vx || 0) * .35, -.7, .7), 8, dt);
    for (const q of this.extra) if (q.to) { const x = q.to[0] - q.position.x, z = q.to[1] - q.position.z, d = Math.hypot(x, z); if (d < .08) { q.to = null; q.walk(.06); idle(q, ['phone', 'look'], 6); continue; } const s = Math.min(d, q.sp * dt); q.position.x += x / d * s; q.position.z += z / d * s; q.rotation.y = Math.atan2(x, z); } else q.rotation.y = damp(q.rotation.y, PI - q.position.x * .05, 4, dt);
    if (G.st === 'show' && (this.ct = (this.ct ?? 1) - dt) < 0) { this.ct = 2.6 - G.heat * 1.9 + Math.random(); if (G.got > 1 && this.extra.length < 2 + G.heat * 8) this.come(); }
  }
  all() { return [...this.crowd, ...this.extra.filter(q => !q.to)]; }
  view(o, up) {
    const G = o.G, x = this.me.position.x; if (o.st === 'in') { const u = smooth(0, 2.3, o.t); return [V(lerp(-3.4, .35, u), lerp(1.7, 2.3, u), lerp(1.1, 4.2, u)), V(lerp(-1.2, 0, u), lerp(1, 10.8, u), lerp(-.5, -34, u)), up ? 74 : lerp(50, 64, u)]; }
    if (G.st === 'after' && G.t > 1.5 || o.st === 'end') { const a = G.t + (o.st === 'end' ? o.t : 0); return [V(-1.5 + a * .05, 1.6, -.35), V(.5, 1.36, 2.6), up ? 72 : 52]; } // their faces, lit from above
    this.vx = damp(this.vx || 0, x, 2.5, 1 / 60); return [V(.35 + this.vx * .5, 2.3, 4.2), V(this.vx * 2.5, 10.8, -34), up ? 78 : 64];
  }
  event(k, d) {
    const A = this.A, s = A.snd, t = s.ok ? s.c.currentTime : 0, G = this.G, fire = A.walk.fire, sh = (x, z, l) => { const p = this.world(x, z); A.walk.happen?.street?.shout?.(() => [p[0], this.R.fy + 1.95, p[1]], l, 34); };
    switch (k) {
      case 'light': { act(this.me, 'fuse'); A.buzz(.2, .4, 90); if (s.ok) s.noise(t, .3, .12, 'highpass', 4200, .7, s.sfx); const a = this.world(d.x, -.92), b = this.world(d.x * 19 + (Math.random() - .5) * 6, -58 - Math.random() * 6); if (!fire) { G.open(d); return; } fire.shell(a[0], a[1], d.kind, { y: this.R.fy + .6, dx: b[0] - a[0], dz: b[1] - a[1], h: 27 + Math.random() * 9 + (d.end ? 4 : 0), T: 1.25 + Math.random() * .2, big: 1.35 + this.i * .1 + Math.random() * .2, c: col(pick(HUES)), done: () => this.G === G && G.phase === 'live' && G.open(d) }); return; }
      case 'open': { A.buzz(.35, .1, 120); if (d.q > .84) A.feel({ good: 1, c: 0 }); const L = this.all(); for (const q of L) if (Math.random() < .4) act(q, Math.random() < .3 ? 'film' : 'gaze', { wait: Math.random() * .3 }); if (d.why && d.q < .72 && G.t - (this.wt || -9) > 3) { this.wt = G.t; A.say(null, d.why, 1.7); } else if (d.q > .84 && Math.random() < .3 + G.heat * .3) { const q = pick(L); if (q) sh(q.position.x, q.position.z, pick(G.heat > .6 ? ['Oh, that one!', 'Get the kids, quick!', 'Look, look, look!', 'It\'s all in the water, too!', 'Who IS that?'] : ['Ooh.', 'Pretty.', 'There\'s another one.', 'Hold on, let me film it.', 'Is it a holiday?'])); } return; }
      case 'end': A.say(null, `${WHO[0]}: "Now! All of it!"`, 2.2); if (this.keep) act(this.keep, 'point'); return;
      case 'last': for (const q of this.all()) act(q, pick(['cheer', 'gaze', 'film', 'cheer']), { wait: .6 + Math.random() * 1.2 }); if (this.keep) act(this.keep, 'cheer', { wait: 1 }); return;
      case 'over': A.end(); return;
    }
  }
  won(G) { return G.mark() >= 65; }
  told(o) {
    const G = o.G, r = this.A.rec, n = G.mark(), up = n > (r.b.sky || 0), first = !r.b.sky; o.prize = Math.round(BOX[this.i][1] * clamp((n - 20) / 80, 0, 1) * 1.7 / 10) * 10; if (up) r.b.sky = n; this.A.walk.jobs.quests?.played?.('sky', n); const c = this.crowd.length + this.extra.length;
    return `${n > 84 ? 'It\'s quiet for a second after the last one. Then the whole wall claps.' : n > 64 ? 'People clap, and somebody whistles.' : n > 40 ? 'A few people clap. A child asks if that was all.' : 'The smoke drifts back over everybody. Somebody coughs.'} ${c} people stopped to watch.${up && !first ? ' That\'s your best one.' : ''} ${o.prize ? 'The hat comes back to you.' : 'The hat comes back empty.'}`;
  }
  leave() { for (const q of this.extra) { this.g.remove(q); q.geometry.dispose(); } this.extra = []; this.sleep(this.crowd); this.crowd = []; this.exit = [0, this.R.D - 1.32 + .2]; return super.leave(); }
}
const AT = { taipei: [[-366, -34, PI / 2]], seoul: [[-366, -34, PI / 2]], shanghai: [[-358, -34, PI / 2]] }[CITY];
export function skyStalls(street) { for (const [x, z, a] of AT) street.add('xsky', x, z, a, W, D, { gap: .8 }); }

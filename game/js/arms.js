// Arm wrestling at a folding table on the river walk, for money. Push on the beat, brace when he comes at you, and don't let your elbow up.
// Measured from the middle of the table: you sit at +Z and look towards -Z. Your right hand and his meet over the middle.
import { col, clamp, lerp, smooth, damp } from './core.js';
import { CITY } from './where.js';
import { DESIGN } from './rooms.js';
import { LIFE } from './life.js';
import { posture } from './patrons.js';
import { act, idle } from './acts.js';
import { person } from './models.js';
import { Out, V, pick, PI, put, grab } from './outkit.js';

const W = 3.4, D = 3.6, TOP = .72, SEAT = .44, OFF = .56;
/** who's running it, and who you have to beat, one after another: name, how strong, how quick, looks, what they say before, when they lose, when they win */
const RUN = { taipei: ['Uncle Butcher', '肉伯'], seoul: ['Auntie Geum', '금 아주머니'], shanghai: ['Old Kong', '老孔'] }[CITY];
export const MEN = {
  taipei: [['Ah-Zhi, who carries gas bottles', .3, .9, { shirt: '#e8e2d4', wear: 'tee', hair: '#17141a' }, 'I\'ve got work at five. Let\'s be quick.', 'That\'s my good arm, too.', 'Don\'t feel bad. I lift people\'s dinners all day.'], ['The nurse from the night shift', .42, 1.05, { shirt: '#5aa0a8', wear: 'tee', hair: '#17141a', f: 1, bun: 1 }, 'I turn grown men over in bed for a living.', 'Hm. I\'ll allow it.', 'Next. ...Sorry. Habit.'], ['Fatty Lung', .56, .9, { shirt: '#c4281c', wear: 'tee', wide: 1.3, bald: 1 }, 'I had two dinners for this.', 'I should\'ve had three.', 'Go and eat something. You\'re breaking my heart.'], ['The crane man', .64, 1.15, { shirt: '#f0b429', wear: 'jacket', wide: 1.12, cap: '#f0b429' }, '(He only cracks his neck.)', '(He looks at his hand for a while. Then he shakes yours.)', '(He nods. It\'s the longest speech anyone\'s heard from him.)'], ['Mute Tseng', .74, 1.25, { shirt: '#1c1e24', wear: 'tee', wide: 1.18, grim: 1, hair: '#8d8784' }, '(People stop talking. He puts his cigarette down, still lit.)', '(He pushes the money across. Then he takes off his watch and puts that down, too, and leaves.)', '(He picks his cigarette up. It\'s still lit.)']],
  seoul: [['A boy on leave from the army', .3, .95, { shirt: '#4a5a3a', wear: 'jacket', hair: '#17141a' }, 'I\'ve got until tomorrow at six. Come on.', 'Don\'t tell my sergeant.', 'Eighteen months of digging, sir.'], ['The haenyeo\'s daughter', .43, 1.05, { shirt: '#2a3f6a', wear: 'hoodie', f: 1, long: 1, hair: '#17141a' }, 'My mother dives for abalone. I get it from her.', 'She\'d have beaten you.', 'Breathe out next time.'], ['Truck Park', .57, .9, { shirt: '#5a5f6a', wear: 'jacket', wide: 1.24 }, 'No power steering. Thirty years.', 'It\'s the cold. It gets in the elbow.', 'You drive an automatic, don\'t you?'], ['The ironworker from Mullae', .64, 1.15, { shirt: '#3a3f46', wear: 'jacket', wide: 1.12, beard: '#2a2224' }, 'Tell me when it hurts.', 'Good. That\'s an honest arm.', 'You didn\'t tell me when it hurt.'], ['Grandmother Seok', .74, 1.3, { shirt: '#8a5a7a', wear: 'padded', perm: 1, hair: '#dcdad6', f: 1, h: .9 }, 'I\'ve been wringing out laundry by hand since the war. Sit up straight.', '...Well. Who raised you? They did it right.', 'There, there. Eat more anchovies.']],
  shanghai: [['A delivery rider between orders', .3, .95, { shirt: '#2a7ac8', wear: 'jacket', hair: '#17141a' }, 'I\'ve got four minutes. Somebody\'s soup is getting cold.', 'I\'m telling them you did this to their soup.', 'Three minutes left. Anybody else?'], ['The noodle puller', .44, 1.1, { shirt: '#e8e4da', wear: 'tee', cap: '#f4efe2' }, 'Four hundred bowls a day. Pull, fold. Pull, fold.', 'You pull like you mean it.', 'It\'s all in the fold.'], ['Dockside Wu', .58, .9, { shirt: '#4a4440', wear: 'jacket', wide: 1.26 }, 'I\'ve unloaded ships that were smaller than my lunch.', 'I\'m retired. It doesn\'t count.', 'They don\'t make docks like they used to.'], ['The opera warrior', .64, 1.2, { shirt: '#7a2a3a', wear: 'jacket', wide: 1.06, hair: '#17141a' }, 'I do eleven backflips a night in forty pounds of armor. You?', 'Beautifully done. I\'d bow, but my arm\'s asleep.', 'And that\'s without the armor.'], ['Teacher Bei', .74, 1.3, { shirt: '#c8ccd2', wear: 'shirt', glasses: 1, hair: '#dcdad6', h: .96 }, 'I teach calligraphy. The wrist is everything. Shall we?', 'Remarkable. Your wrist\'s terrible. How did you do that?', 'You see? One stroke.']],
}[CITY], PRIZE = [200, 400, 700, 1200, 2200], STAKE = 100;
const CRY = { go: ['Go!', 'Come on!', 'Push!', 'Don\'t look at him!', 'Your elbow!', 'Again!'], hi: ['He\'s got it!', 'Look at that!', 'Oh, he\'s going!'], lo: ['Hold on!', 'Don\'t let go!', 'Not like that!'] };

DESIGN.xarm = k => {
  const { r } = k, x = k.w / 2, z = -k.D / 2; k.lamps(1, 1, 2.1, '#ffd09a', '#4a4438', 'none', .14); k.wc = '#4a4a58'; k.doors.push({ x, z: 0, yaw: 0, hw: 0, L: k.w });
  k.b(x, TOP - .04, z, .72, .04, .56, '#b8322a'); k.b(x, TOP - .06, z, .74, .02, .58, '#d8dee0'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.limb([x + a * .33, 0, z + b * .25], [x + a * .28, TOP - .06, z + b * .2], .014, .014, col('#8f979a'), 0, undefined, 5); for (const s of [-1, 1]) { k.b(x - s * .1, TOP, z + s * .17, .17, .03, .15, '#1c1e24'); k.stool(x, z + s * .6, '#2f6fae', SEAT - .02); } k.b(x + .27, TOP, z - .06, .15, .012, .08, '#c8a25a'); k.b(x + .26, TOP + .012, z - .06, .15, .012, .08, '#5a9ad8');
  for (const s of [-1, 1]) k.c(x + s * 1.55, 0, z - 1.3, .025, 2.5, '#5a5f62', 0, 6); for (let i = 1; i < 8; i++) { const t = i / 8; k.s(x - 1.55 + t * 3.1, 2.48 - Math.sin(t * PI) * .3, z - 1.3, .055, '#ffe2a8', 6, 1.1, 7); } let p = null; for (let i = 0; i <= 10; i++) { const t = i / 10, q = [x - 1.55 + t * 3.1, 2.54 - Math.sin(t * PI) * .3, z - 1.3]; if (p) k.limb(p, q, .006, .006, col('#222'), 0, undefined, 3); p = q; }
  k.b(x - 1.35, 0, z - .5, .46, .34, .34, '#d8a22a'); for (let i = 0; i < 5; i++) k.c(x - 1.48 + (i % 3) * .13, .34, z - .57 + (i / 3 | 0) * .14, .03, .2, i % 2 ? '#2f8a4a' : '#6a3a1a', .05, 8, .02); k.c(x - .3, TOP, z + .2, .035, .09, '#e8e4da', 0, 9);
  k.folk(x, z - .6, 0, 'sit', { free: 1, seat: SEAT, top: MEN[0][3].shirt, hair: '#17141a', long: false }); k.keeper(x + 1.15, z - .55, -1.1, CITY === 'seoul' ? { shirt: '#c8649a', perm: 1, f: 1, wear: 'padded', hair: '#6a3a28' } : { shirt: '#e8e4da', apron: '#7a1a14', wide: 1.2, bald: CITY === 'taipei' ? 1 : 0, hair: '#8d8784' });
  for (const [a, b] of [[-1.15, -.95], [-.55, -1.42], [.35, -1.45], [1.05, -1.3], [-1.35, .25], [1.42, -.75], [-1.0, 1.05]]) if (r() < .92) k.folk(x + a, z + b, Math.atan2(-a, -b), r() < .3 ? 'phone' : 'stand', { free: 1 }); k.act(x, -.1, 'main', undefined, { r: 1.9 });
};
LIFE.xarm = { n: RUN[0], hi: ['A hundred on the table, elbow on the pad, no crying. That\'s the whole rulebook.', 'Sit down or stand back. You\'re in the light.', 'The last one went home with ice on it.'], do: 'Watch a round', p: 0, say: ['It takes nine seconds. Then everybody argues about it for five minutes.'] };

export class Go {
  constructor(on, m) { Object.assign(this, { on, m, phase: 'live', free: 1, P: [], stat: [[]], score: [0, 0], gym: 1, st: 'ready', t: 0, a: 0, v: 0, sta: 1, hs: 1, n: 0, sw: 0, zone: .5, push: 0, his: 0, brace: 0, surge: 0, next: 3.5, b: { x: 0, y: 1, z: 0 }, me: { x: 0, y: 0, z: 0, sta: 1 }, has: 0, clock: 0 }); }
  /** the green part of the bar: smaller when you're tired */
  half() { return lerp(.09, .16, this.sta) * (1.15 - this.m[1] * .35); }
  step(dt, c) {
    this.t += dt; c ||= {}; const [, S, Q] = this.m; if (this.st === 'ready') { if (this.t > 2.2) { this.st = 'go'; this.t = 0; this.on('go'); } return; } if (this.st !== 'go') { if (this.t > 1.4 && this.phase === 'live') { this.phase = 'over'; this.on('over'); } return; }
    this.clock += dt; const w = this.sw; this.sw = (this.sw + dt * (.85 + Q * .25 + this.clock * .006)) % 2; const u = this.at = 1 - Math.abs(this.sw - 1); if (this.sw < w) this.done = 0; if (w < 1 && this.sw >= 1) this.done = 0;
    if (this.surge > 0) { this.surge -= dt; this.brace = !!c.pass; if (this.surge <= 0) { this.next = 2.4 + Math.random() * 3.2 - Q * .6; this.on('calm'); } } else { this.brace = 0; if ((this.next -= dt) < 0) { this.surge = .9 + S * 1.1; this.warn = 0; this.on('surge'); } }
    if (c.shootP) { const h = this.half(), d = Math.abs(u - this.zone); if (this.surge > 0) { this.sta = Math.max(0, this.sta - .08); this.on('bad'); } else if (this.done) { this.sta = Math.max(0, this.sta - .05); this.on('bad'); } else if (d < h) { const g = d < h * .4 ? 1 : .62; this.push = .2 + g * .62; this.done = 1; this.n++; this.hs = Math.max(.25, this.hs - .022 * g); this.on('push', g); this.zone = .28 + Math.random() * .44; } else { this.done = 1; this.sta = Math.max(0, this.sta - .13); this.on('bad'); } }
    this.push = Math.max(0, this.push - dt * 1.15); this.sta = Math.min(1, this.sta + dt * .035); let f = this.push * 1.0 - (.17 + S * .3) * this.hs * (.82 + .18 * Math.sin(this.clock * 2.3)); if (this.surge > 0) f -= this.brace ? .02 + S * .06 : .34 + S * .52; else if (this.brace) f -= .05; if (this.a < -.6) f += .14; // it's hard to finish somebody off
    if (this.a > .6) f -= .05; this.v = damp(this.v, f * 1.15, 6, dt); this.a = clamp(this.a + this.v * dt, -1, 1); if (Math.abs(this.a) >= 1) { this.st = this.a > 0 ? 'won' : 'lost'; this.t = 0; this.on(this.st); }
  }
}

export class Arms extends Out {
  constructor(A) { super(A, 'arm'); this.title = 'At the table'; this.bye = 'Get up'; this.name = 'arm wrestling'; this.inT = 2; }
  lvl() { return Math.min(4, this.A.rec.w.arm || 0); }
  offer(R) { return { t: `Arm wrestle for ${this.A.cash(PRIZE[this.lvl()])}`, f: () => this.ask(R) }; }
  ask(R) { const A = this.A, w = A.rec.w.arm || 0, i = this.lvl(), m = MEN[i]; const go = i => { if (A.walk.pay(STAKE)) A.start('arm', { R, i }); }; A.ask(RUN[0], RUN[1], w > 4 ? 'You\'ve sat down with all of them. They come from other neighborhoods now, just to look at your arm.' : `${w ? 'You\'re back. Good, I\'ve told people. ' : 'It\'s a hundred to sit down. '}${m[0].replace(/^The /, 'the ').replace(/^A /, 'a ').replace(/^./, c => w ? c.toUpperCase() : c.toUpperCase())}. Beat ${m[3].f ? 'her' : 'him'}, and it's ${A.cash(PRIZE[i])}.`, [[`Sit down, ${A.cash(STAKE)}`, () => go(i)], ...(w ? [['Somebody I\'ve already beaten', () => this.who(R, go)]] : []), ['How do I do it?', () => this.rules()], ['Not tonight']]); }
  who(R, go) { const A = this.A, n = Math.min(5, A.rec.w.arm || 0); A.ask(RUN[0], RUN[1], 'They\'ve all been asking for another go.', [...MEN.slice(0, n).map((m, i) => [m[0], () => go(i)]), ['Never mind']]); }
  how() { return [this.key('Press Push when the white mark is in the green. The closer to the middle, the harder you push.', 'Press {2} when the white mark is in the green. The closer to the middle, the harder you push.', 'Press Space when the white mark is in the green. The closer to the middle, the harder you push.'), this.key('When the bar turns red, he\'s throwing everything at you. Hold Brace until it stops, and don\'t push.', 'When the bar turns red, he\'s throwing everything at you. Hold {0} until it stops, and don\'t push.', 'When the bar turns red, he\'s throwing everything at you. Hold E until it stops, and don\'t push.'), 'Push at the wrong moment and you get tired, and the green gets smaller.']; }
  hint() { return this.key('Push in the green. When it turns red, hold Brace', '{2} in the green. When it turns red, hold {0}', 'Space in the green. When it turns red, hold E'); }
  begin(o) {
    const R = o.R; this.at(R, R.w / 2, -R.D / 2); const m = this.mine(); m.rotation.y = PI; const i = o.i ?? this.lvl(); this.i = i; const L = MEN[i]; this.crowd = this.wake(R); let him = this.crowd.reduce((a, b) => Math.hypot(b.position.x, b.position.z + .6) < Math.hypot(a.position.x, a.position.z + .6) ? b : a); this.crowd = this.crowd.filter(q => q !== him); this.g.remove(him); him.geometry.dispose(); him = this.him = person({ skin: ['#d8a47a', '#e0ad86', '#c98f68', '#b87a54', '#d8a47a'][i], pants: '#2a2c33', shoe: '#1a1c22', sleeve: 0, ...L[3], detail: 1 }); this.g.add(him); him.walk(.06); m.walk(.06);
    for (const q of this.crowd) idle(q); this.keep = R.built.keep?.m; this.pv = [posture('eat', SEAT, m.scale.y, .5), posture('eat', SEAT, him.scale.y, .3)].map(v => Float32Array.from(v)); for (const [q, z] of [[m, OFF], [him, -OFF]]) q.position.set(0, 0, z); him.rotation.y = 0; const G = this.G = new Go((k, d) => this.A.event(k, d), L); G.me.m = m; this.sh = 0; this.ct = 2; return G;
  }
  board(o) { const G = o.G, s = Math.round((G.a + 1) * 50); return ['You', `${s}%`, G.st === 'ready' ? 'Elbows down' : G.surge > 0 ? 'Brace!' : `${Math.round(G.clock)} ${Math.round(G.clock) === 1 ? 'second' : 'seconds'}`, G.sta < .35 ? 'You\'re getting tired' : '', `${100 - s}%`, this.G.m[0].split(/,| who| from| between| on /)[0].replace(/^(The|A) /, '').replace(/^./, c => c.toUpperCase())]; }
  labels() { return ['Push', 'Brace', null]; }
  things(dt, G) {
    this.t += dt; const a = clamp(G.a, -1, 1) * 1.28, shake = G.st === 'go' ? (.004 + (G.surge > 0 ? .008 : 0) + (1 - G.sta) * .005) : 0, y = TOP + .05 + Math.cos(a) * .3, x = -Math.sin(a) * .28; const T = [x + Math.sin(this.t * 47) * shake, y + Math.sin(this.t * 39) * shake, Math.sin(this.t * 31) * shake * .6];
    [[this.me, 1, G.push > .3 ? .05 : 0], [this.him, 0, G.surge > 0 ? .07 : 0]].forEach(([m, mine, e], i) => { const v = this.pv[i], s = m.scale.y, up = G.st === 'ready' ? smooth(.6, 1.5, G.t) : 1; const lean = (G.st === 'go' ? .46 : .36) + e, side = (mine ? 1 : -1) * G.a; v[3] = damp(v[3], lean + Math.max(0, side) * .06, 7, dt); v[13] = damp(v[13], (mine ? 1 : -1) * -a * .22 * (mine ? 1 : -1), 7, dt); v[7] = damp(v[7], -.22 - e, 6, dt); v[14] = Math.sin(this.t * 1.3 + i) * .06; const p = [T[0], lerp(TOP + .04, T[1], up), T[2]], z = p[2] - m.position.z, h = mine ? [-p[0], p[1], -z] : [p[0], p[1], z]; grab(v, 0, h.map((q, j) => j === 0 ? q / m.scale.x - .02 : j === 2 ? q / m.scale.z - .02 : q / s), G.st === 'ready' && G.t < .5 ? undefined : [-.1 / m.scale.x, (TOP + .045) / s, (OFF - .17) / m.scale.z]); grab(v, 1, [.2, (TOP + .03) / s, .38]); put(m, v); });
    if (this.keep && G.st === 'ready' && !this.kd) { this.kd = 1; act(this.keep, 'point'); } if (G.st === 'go' && (this.ct -= dt) < 0) { this.ct = 1 + Math.random() * 1.6; const q = pick(this.crowd); if (q) { act(q, pick(['cheer', 'wave', 'point', 'cheer'])); const p = this.world(q.position.x, q.position.z); this.A.walk.happen?.street?.shout?.(() => [p[0], this.R.fy + 1.95, p[1]], pick(G.a > .4 ? CRY.hi : G.a < -.35 ? CRY.lo : CRY.go), 30); } }
    this.gauge(G.st === 'go' ? G.at || 0 : null, G.surge > 0 ? 0 : G.zone - G.half(), G.surge > 0 ? 1 : G.zone + G.half(), G.surge > 0); this.el.classList.toggle('red', G.surge > 0); this.el.classList.toggle('did', !!G.done && !(G.surge > 0));
  }
  view(o, up) {
    const G = o.G; if (o.st === 'in') { const u = smooth(0, 2, o.t); return [V(lerp(-2.7, 1.5, u), lerp(1.9, 1.35, u), lerp(2.6, 1.15, u)), V(0, .95, lerp(0, -.05, u)), up ? 66 : 48]; }
    if (G.st === 'won' || G.st === 'lost' || o.st === 'end') { const a = .7 + o.t * .02; return [V(1.45, 1.42, 1.05 + a * .1), V(0, 1.0, -.05), up ? 64 : 48]; }
    const n = G.surge > 0 ? 1 : 0; this.nz = lerp(this.nz || 0, n, .06); return [V(1.62 - this.nz * .3, 1.32 - this.nz * .14, .98 - this.nz * .25), V(-G.a * .08, .98, -.06), (up ? 62 : 45) - this.nz * 7];
  }
  event(k, d) {
    const A = this.A, s = A.snd, t = s.ok ? s.c.currentTime : 0, G = this.G;
    switch (k) {
      case 'go': this.kd = 0; A.walk.happen?.street?.shout?.(() => [...((p => [p[0], this.R.fy + 2, p[1]])(this.world(1.1, -.55)))], 'Go!', 30); if (s.ok) { s.clack(); s.note(660, .12, 0, 'square', .3); } return;
      case 'push': A.feel({ good: d > .9 ? 2 : 1, c: 0 }); A.buzz(.4 + d * .4, .2, 130); if (s.ok) { s.kick(t, .3 + d * .3, s.sfx, 95); s.noise(t, .12, .16, 'bandpass', 480, 1.2, s.sfx); } return;
      case 'bad': A.buzz(.1, .6, 90); if (s.ok) s.note(140, .09, 0, 'sine', .35); return;
      case 'surge': A.buzz(.9, .3, 260); if (s.ok) { s.noise(t, .4, .24, 'bandpass', 300, 1.6, s.sfx); s.note(196, .25, 0, 'sawtooth', .16); } A.say(null, this.key('Hold Brace!', 'Hold {0}!', 'Hold E!'), 1.2); return; case 'calm': return;
      case 'won': case 'lost': { this.gauge(null); if (s.ok) { s.thud(.8); s.clack(); } A.buzz(1, 1, 320); const w = k === 'won'; if (this.keep) act(this.keep, w ? 'cheer' : 'yes'); for (const q of this.crowd) act(q, w || Math.random() < .4 ? 'cheer' : 'down', { wait: Math.random() * .4 }); A.say(null, G.m[w ? 5 : 6].replace(/^\((.*)\)$/, '$1').replace(/^(?=[^H(])/, ''), 3.6); if (w && s.ok) [523, 659, 784, 1047].forEach((f, i) => s.note(f, .16, .2 + i * .09, 'triangle', .35)); return; }
      case 'over': A.end(); return;
    }
  }
  won(G) { return G.st === 'won'; }
  told(o) { const r = this.A.rec, G = o.G, w = this.won(G), up = w && this.i === (r.w.arm || 0); o.prize = w ? PRIZE[this.i] : 0; if (up) r.w.arm = this.i + 1; if (w) this.A.walk.jobs.quests?.played?.('arm', this.i + 1); const q = MEN[this.i][w ? 5 : 6]; return `${q.startsWith('(') ? q.slice(1, -1) : `"${q}"`} ${w ? `It took you ${Math.round(G.clock)} seconds.` : 'Your hand hits the table.'}${up ? this.i < 4 ? ` Next up: ${MEN[this.i + 1][0].replace(/^The /, 'the ').replace(/^A /, 'a ')}.` : ' That was the last of them. Nobody sits down for a while.' : ''}`; }
  price = STAKE;
  leave() { this.sleep(this.crowd); this.g.remove(this.him); this.him.geometry.dispose(); this.crowd = this.him = null; this.exit = [0, this.R.D / 2 + .15]; return super.leave(); }
}
/** where the tables are */
const AT = { taipei: [[-346, 84, -PI / 2], [45, 127, 0]], seoul: [[-346, 8, -PI / 2], [223.4, 24, 0]], shanghai: [[-346, -36, -PI / 2], [88, -247.6, 0]] }[CITY];
export function armTables(street) { for (const [x, z, a] of AT) street.add('xarm', x, z, a, W, D, { gap: .7 }); }


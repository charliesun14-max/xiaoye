// The Hall of Riddles: twenty-four lanterns, a riddle under each, and an old woman who can tell when you're guessing. Get one right and its lantern turns gold and stays gold.
// Her granddaughter's nine and will play you for it: whoever says it first.
import { THREE, GB, col, clamp, damp } from './core.js';
import { SHINY } from './kit.js';
import { load, store } from './keep.js';
import { money } from './ui.js';
import { stuff, knock, bell, pick } from './hallkit.js';
import { SLIPS } from './gardenplan.js';

/** the riddle, what it is, and three things it isn't */
export const RIDDLES = [
  ['Somebody cuts it a little thinner every night until there\'s none left. Two weeks later it\'s whole again.', 'The moon', 'A cake', 'A bar of soap', 'A debt'],
  ['The more of them you take, the more you leave behind you.', 'Footsteps', 'Photographs', 'Taxis', 'Deep breaths'],
  ['I have a neck and no head, two arms and no hands. Every morning you put your own head in me.', 'A shirt', 'A bottle', 'An armchair', 'A guitar'],
  ['I only go up when something else comes down.', 'An umbrella', 'An elevator', 'The river', 'Smoke'],
  ['Two thin brothers who always work together. They touch every dish on the table before you do, and never swallow a bite.', 'Chopsticks', 'Eyebrows', 'A pair of shoes', 'Waiters'],
  ['A white house with no door and no windows. Somebody inside is working on a way out.', 'An egg', 'A prison', 'A mailbox', 'A snowman'],
  ['It\'s full of holes from one side to the other, and it still holds water.', 'A sponge', 'A fishing net', 'A sieve', 'An old roof'],
  ['I walk behind you all evening and never make a sound. When the light goes out, I\'m gone.', 'Your shadow', 'A cat', 'A policeman', 'Your reputation'],
  ['It weighs less than a feather, and the strongest man in Shanghai can\'t hold it for ten minutes.', 'His breath', 'A secret', 'An ice cube', 'A goldfish'],
  ['I\'ve got cities with no houses, rivers with no water, and roads nobody\'s ever driven on.', 'A map', 'A dream', 'The moon', 'A radio'],
  ['Say what I am out loud and you\'ve already broken me.', 'Silence', 'A window', 'A law', 'An egg'],
  ['I was green once. They dried me until I was brown and thin. Put me in hot water and I remember.', 'A tea leaf', 'A frog', 'A dollar bill', 'A noodle'],
  ['Feed me and I live. Give me a drink and I die.', 'Fire', 'A goldfish', 'A cactus', 'An uncle'],
  ['I\'ve got forty teeth and I\'ve never bitten anybody. I go for a walk on your head every morning.', 'A comb', 'A saw', 'A zipper', 'A crocodile'],
  ['Five brothers in one house. No two are the same height, and every one of them wears a hard little hat.', 'Your fingers', 'Five bells', 'A row of bottles', 'Firemen'],
  ['The more it dries, the wetter it gets.', 'A towel', 'A river', 'Paint', 'An umbrella'],
  ['I\'ve stood at the gate with my mouth open for three hundred years, and I\'ve never said a word or eaten a soul.', 'A stone lion', 'A taxi driver', 'A mailbox', 'A bell'],
  ['It belongs to you. Everybody else uses it more than you do.', 'Your name', 'Your phone', 'Your money', 'Your umbrella'],
  ['It has a face and two hands, and it\'s never washed either.', 'A clock', 'A coin', 'A doll', 'A mechanic'],
  ['It runs past this city all day and all night, and it never once gets out of bed.', 'The river', 'A fever', 'A dog', 'The subway'],
  ['A red coat and a short temper. It only says one thing in its life, and it says it very loudly.', 'A firecracker', 'A rooster', 'A stop sign', 'A chili pepper'],
  ['I\'ve got a spine and no bones, and leaves and no branches. I\'ve got no mouth, and I\'ve told you a thousand stories.', 'A book', 'A fish', 'A willow', 'A television'],
  ['Scratch his head once. It\'s the only idea he\'ll ever have, and it goes straight up.', 'A match', 'A cricket', 'A pencil', 'A monkey'],
  ['The man who makes it doesn\'t need it. The man who buys it doesn\'t want it. The man who gets it never says thank you.', 'A coffin', 'A birthday cake', 'A parking ticket', 'Medicine'],
  ['A white field and black seeds. One hand plants them, and your eyes bring in the harvest.', 'Writing', 'Rice', 'Snow', 'A chessboard'],
  ['I fly without wings and cry without eyes. When I\'ve finished crying, there\'s nothing left of me.', 'A cloud', 'A kite', 'A candle', 'A mosquito'],
  ['An old man with a bent back who wears armor all his life. He only turns red when it\'s too late.', 'A shrimp', 'A soldier', 'A lantern', 'A turtle'],
  ['Two sisters live on either side of one hill. They\'ve never seen each other, and they always cry together.', 'Your eyes', 'Two rivers', 'Two windows', 'Twins'],
  ['The more of it there is, the less you can see.', 'Darkness', 'Money', 'Neon', 'Traffic'],
  ['You buy it by the yard and wear it out by the foot.', 'A carpet', 'A scarf', 'A shoe', 'A rope'],
  ['It goes all the way round the world and never leaves its corner.', 'A stamp', 'A spider', 'A globe', 'A broom'],
  ['A green coat, a white shirt, a red belly, and black buttons on the inside. In August everybody wants to cut him open.', 'A watermelon', 'A mailman', 'A frog', 'A cactus'],
  ['I was born in the sea. Put me back in it and you\'ll never find me again.', 'Salt', 'A pearl', 'A crab', 'A ship'],
  ['The fatter it is, the emptier it is, and the emptier it is, the more noise it makes.', 'A drum', 'A melon', 'A piggy bank', 'A landlord'],
  ['A beggar and a king spend it at exactly the same speed.', 'Time', 'Money', 'Luck', 'Salt'],
  ['I\'m only happy with a string around my neck. Cut it and I\'m free, and that\'s the end of me.', 'A kite', 'A dog', 'A puppet', 'A necktie'],
  ['A thousand needles, and it\'s never sewn a stitch.', 'A pine tree', 'A tailor', 'A sewing machine', 'A compass'],
  ['You always answer it. It\'s never asked you a question.', 'A knock at the door', 'A teacher', 'A riddle', 'A parrot'],
  ['Four legs and no feet, a back and no head. It\'s been waiting all day for you to come home.', 'A chair', 'A dog', 'A table', 'A bed'],
  ['Everybody wants to have it. Nobody wants to get it.', 'Old age', 'A cold', 'A bill', 'A motorcycle'],
];
/** what's brushed on the slip: 何物也打一字, near enough, as strokes in a square (x and height from 0 to 1, thicker where the brush lands) */
const HAND = [
  [[.28, .95, .05, .55, .1], [.17, .7, .17, .02, .09], [.38, .8, 1, .86, .1], [.5, .58, .5, .26, .08], [.5, .56, .74, .58, .07], [.74, .58, .72, .26, .08], [.5, .28, .74, .3, .07], [.9, .84, .88, .06, .1], [.88, .08, .74, .16, .06]],
  [[.2, .92, .06, .66, .08], [.12, .74, .42, .78, .08], [.28, .96, .28, .02, .1], [.04, .4, .44, .52, .08], [.62, .94, .46, .56, .09], [.58, .78, .96, .8, .09], [.96, .8, .82, .06, .1], [.74, .76, .5, .3, .08], [.88, .76, .56, .1, .08]],
  [[.04, .56, .9, .74, .09], [.9, .74, .84, .42, .09], [.5, .98, .5, .3, .1], [.2, .84, .2, .1, .1], [.2, .1, .92, .1, .11], [.92, .1, .94, .28, .07]],
  [[.04, .72, .42, .78, .08], [.24, .96, .24, .06, .1], [.24, .06, .12, .14, .06], [.02, .36, .44, .5, .08], [.5, .8, .98, .84, .1], [.76, .82, .76, .06, .1], [.76, .06, .6, .16, .06]],
  [[.04, .5, .96, .56, .12]],
  [[.5, .98, .54, .86, .1], [.1, .8, .08, .6, .08], [.1, .78, .92, .82, .08], [.92, .82, .84, .64, .08], [.28, .6, .7, .62, .08], [.7, .62, .5, .44, .08], [.5, .46, .52, .04, .1], [.52, .04, .38, .12, .06], [.06, .32, .94, .36, .1]],
].map(c => c.map(([a, b, x, y, w]) => [a, b, x, y, w * .075]));
const PRIZE = { 6: 200, 12: 400, 18: 700, 24: 1500 }, H = 5.1, { sin, cos, PI, random, max, min, floor } = Math, WHO = 'Auntie Meng', ZH = '孟阿姨';
const mix = (l, s) => { l = [...l]; let h = s >>> 0 || 1; for (let i = l.length - 1; i > 0; i--) { h = Math.imul(h ^ h >>> 15, 2246822519) + 0x9e3779b9 >>> 0; const j = h % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };

export class Riddles {
  constructor(c) { Object.assign(this, c); this.rec = { done: [], tried: 0, duel: 0, set: 1 + floor(random() * 9e5), ...load().riddles }; this.out = {}; this.t = 0; this.pop = {}; this.order = mix(RIDDLES.map((_, i) => i), this.rec.set); }
  get n() { return this.rec.done.length; }
  save() { store({ riddles: this.rec }); }
  text(a) { if (a.id === 'main') return 'Talk to Auntie Meng'; if (this.rec.done.includes(a.i)) return 'Read this one again'; return this.out[a.i] > 0 ? null : 'Read the riddle'; }
  do(a) { if (a.id === 'main') this.desk(); else this.read(a.i); }
  /** what the riddle under lantern i is, and its answers in an order of their own */
  q(i) { const r = RIDDLES[this.order[i]]; return { q: r[0], a: r[1], L: mix(r.slice(1), this.rec.set + i * 77 + this.rec.tried * 13) }; }
  /** over your shoulder at the slip, with the lantern above it */
  look(i) {
    const w = this.walk, f = w.foot, R = f.room, [sx, sz, y] = SLIPS[i]; if (!R || !w.cine) return; const X = R.x + R.tx * sx + R.nx * sz, Z = R.z + R.tz * sx + R.nz * sz; let dx = X - f.x, dz = Z - f.z, d = Math.hypot(dx, dz); if (d < .15) { dx = sin(f.h); dz = cos(f.h); d = 1; } dx /= d; dz /= d;
    f.h = f.yaw = Math.atan2(dx, dz); this.rd = i; { let a = f.h + PI - R.yaw; a -= Math.round(a / PI) * PI; this.fa = a; } /* the slip has writing on both sides, and turns to face you */ w.cine({ pos: new THREE.Vector3(X - dx * 1.5 - dz * .3, R.fy + 1.72, Z - dz * 1.5 + dx * .3), tgt: new THREE.Vector3(X - dz * .12, R.fy + y - .18, Z + dx * .12), k: 0, fov: 46, t: 0, sway: 1 });
  }
  read(i) {
    this.look(i); const back = () => { this.rd = -1; this.walk.cine?.(null); };
    const Q = this.q(i); if (this.rec.done.includes(i)) { this.say('Under the lantern', '灯谜', [Q.q, `${Q.a}. It's gold because of you.`], back); return; }
    this.walk.body?.('take'); this.ask('Under the lantern', '灯谜', Q.q, [...Q.L.map(t => [t, () => { back(); this.answer(i, t === Q.a, Q); }]), ['I need to think about it', back]]);
  }
  answer(i, ok, Q) {
    const r = this.rec, S = this.S, s = this.snd; r.tried++; if (!ok) { this.out[i] = 40; knock(s, 240, .3); knock(s, 180, .3, .13); this.walk.did('riddle wrong'); this.ui.toast(WHO, pick(['No. Think about something else for a minute, and then come back to it.', 'No! But I like how you said it.', 'That\'s what my husband said. He was wrong too.', 'No. Read it again. Slowly. It\'s all in there.']), 3800); this.save(); return; }
    r.done.push(i); this.pop[i] = 1; const n = this.n; [0, 2, 4, 7].forEach((k, j) => bell(s, 523 * 2 ** ((k + [0, 2, 4, 7, 9][n % 5]) / 12), .12, j * .09, 1.4)); this.pad?.()?.rumble?.(.3, .5, 160); this.walk.did('riddle'); this.walk.jobs?.quests?.played?.('riddle', n); const p = PRIZE[n]; if (p) { S.money += p; s.cash?.(); }
    this.ui.toast(WHO, p ? { 6: `Six! That's more than my son-in-law. Here's ${money(p)}. Buy yourself something with sugar on it.`, 12: `Twelve. Half the hall. ${money(p)}, and stand up straight, people are looking at you.`, 18: `Eighteen! Who raised you? ${money(p)}. Go on, there are only six left.`, 24: `All of them. Look up. In twenty-six years I've seen that four times. ${money(p)}, and I don't want to hear you say it was easy.` }[n] : pick([`${Q.a}! Yes. That's ${n}.`, `${n}. Don't smile yet.`, 'Yes! You got that one quicker than I did.', `Correct. ${24 - n} to go.`, 'Good. Now explain it to the boy behind you, he\'s been stuck on it for an hour.']), 4200); if (n === 24) this.walk.fx('luck'); this.save();
  }
  desk() {
    const n = this.n, L = []; if (n >= 24) L.push(['Can you hang new ones?', () => { this.rec.set = 1 + floor(random() * 9e5); this.rec.done = []; this.order = mix(RIDDLES.map((_, i) => i), this.rec.set); this.save(); this.walk.fade?.(() => { }, 200); this.say(WHO, ZH, ['New ones! He wants new ones. All right. Turn round and don\'t look.', 'There. Twenty-four. Some of them are old friends in new places.'].map(t => t.replace('He wants', 'Somebody wants'))); }]);
    L.push(['Play Dandan for it', () => this.duel()], ['How does it work?', () => this.say(WHO, ZH, ['Every lantern\'s got a slip under it. Stand under one and read it. Four answers are on the back, and one of them\'s right.', 'If you\'re wrong, the lantern goes dark for a bit. Go and be clever somewhere else, and come back.', `There's money at six, twelve, eighteen and twenty-four. ${n ? `You've got ${n}.` : 'You\'ve got none.'}`])], ['I\'ll walk around']); this.ask(WHO, ZH, n >= 24 ? 'You\'ve finished them. All of them. My granddaughter\'s asking if you\'re real.' : n ? `${n} of twenty-four. ${n > 17 ? 'I\'m going to have to write harder ones.' : n > 11 ? 'I\'ve stopped helping you. I never started, but I\'ve stopped.' : 'Take your time. They\'ve been hanging there longer than you have.'}` : 'There\'s a riddle under every lantern. Take a slip, read it, tell me what it is. My granddaughter Dandan does them faster than anybody in this city, and she\'ll tell you so herself.', L);
  }
  // ================= Dandan =================
  duel() {
    const p = mix(RIDDLES.map((_, i) => i), random() * 1e9), D = this.d = { p, i: 0, you: 0, she: 0, r: this.rec.duel }; this.ask('Dandan', '丹丹', D.r ? pick(['You again! I beat you in my sleep last night. Really. I had a dream.', 'First to five. I\'m warmed up. Are you warmed up?']) : 'I\'m nine. Everybody asks. First one to five wins. I\'ve got a bell, and when I ring it, it means I know. You can\'t have a bell.', [['Go on, then', () => this.next()], ['How fast is she?', () => this.say(WHO, ZH, ['She\'ll read it once and think about it for as long as it takes her to scratch her nose. Then the bell goes.', 'She isn\'t always right. Don\'t tell her I said that.'])], ['I\'m scared of her']]);
  }
  next() {
    const D = this.d, R = RIDDLES[D.p[D.i++ % D.p.length]], L = mix(R.slice(1), random() * 1e9), t0 = performance.now(), T = (1.6 + R[0].length * .052 + random() * 2.6) * [1.15, 1, .88, .8][min(3, D.r)] * 1000, S = this.S; let done = 0; const end = () => { S.mode = 'ride'; this.world.frozen = false; document.body.classList.remove('talking'); };
    S.mode = 'talk'; this.world.frozen = true; document.body.classList.add('talking'); const tm = setTimeout(() => { if (done || !this.ui.opts) return; bell(this.snd, 1760, .2, 0, 1.8); bell(this.snd, 1760, .16, .12, 1.8); this.ui.pick(-1); }, T);
    this.ui.choose(`You ${D.you}, Dandan ${D.she}`, '丹丹', R[0], L, i => { done = 1; clearTimeout(tm); end(); const me = i >= 0, ok = me && L[i] === R[1], she = !me && random() < .8; if (ok) D.you++; else if (me || she) D.she++; else D.you++; if (ok) [784, 988, 1319].forEach((f, j) => bell(this.snd, f, .1, j * .07, 1)); else if (me) knock(this.snd, 220, .3); const l = ok ? [pick(['Wait. WAIT. I was about to say that!', 'That\'s one. That\'s only one.', 'I had my hand on the bell! Grandma, I had my hand on the bell!'])] : me ? [`No! It's "${R[1].toLowerCase()}". ${pick(['That\'s my point.', 'I get a point because you were wrong. That\'s the rule.', 'Even my cousin knows that one, and he eats chalk.'])}`] : she ? [`Ding! "${R[1]}."`, pick(['You were still reading. I could see your lips move.', 'Too slow!', 'I didn\'t even need the end of it.'])] : [`Ding! It's, um. It's "${R[2 + floor(random() * 3)].toLowerCase()}".`, `No, it isn't, says Auntie Meng. "${R[1]}." That's your point.`]; this.say('Dandan', '丹丹', l, () => { if (D.you > 4 || D.she > 4) this.over(); else this.next(); }); });
  }
  over() { const D = this.d, r = this.rec, S = this.S; if (D.you > D.she) { const p = [250, 400, 600, 900][min(3, r.duel)]; r.duel++; S.money += p; this.snd.cash?.(); this.walk.did('beat Dandan'); this.walk.jobs?.quests?.played?.('dandan', D.you); this.say('Dandan', '丹丹', [`${D.you} to ${D.she}. ...Best of three?`, `She pays you out of her own red envelope. ${money(p)}. You try to give it back, and she looks at you as if you'd slapped her. "I'm not a baby," she says.`]); } else this.say('Dandan', '丹丹', [`${D.she} to ${D.you}! ${D.you > 2 ? 'You\'re all right. You\'re the second best this week.' : 'That was easy. Was that easy, Grandma?'}`, 'Come back when you\'ve read a book.']); this.save(); }
  // ================= the lanterns =================
  build(R) {
    const g = this.g = new THREE.Group(); g.position.set(R.x, R.fy, R.z); g.rotation.y = R.yaw; this.scene.add(g); const make = (c, em, c2, e2) => { const b = new GB(), y0 = -2.35; b.cyl(0, y0 + .5, 0, 0, .004, .004, 4, col('#2a1a14')); for (let i = 0; i < 6; i++) { const a = i * PI / 3, r = .2; b.limb([cos(a) * r, y0 + .02, sin(a) * r], [cos(a) * r, y0 + .4, sin(a) * r], .01, .01, col('#2a120e')); b.limb([cos(a) * r, y0 + .4, sin(a) * r], [cos(a) * r * 1.5, y0 + .45, sin(a) * r * 1.5], .009, .005, col('#e8c46a'), .3); } b.cyl(0, y0 + .02, y0 + .4, 0, .19, .19, 6, col(c), em); b.cyl(0, y0 + .4, y0 + .5, 0, .23, .1, 6, col('#2a120e'), 0, [SHINY, 0]); b.cyl(0, y0 - .02, y0 + .02, 0, .19, .21, 6, col('#2a120e')); b.cyl(0, y0 + .2, y0 + .225, 0, .196, .196, 6, col(c2), e2); b.cube(0, y0 - .3, 0, .13, .46, .004, col('#fff0d0'), .5); HAND.forEach((c, i) => c.forEach(([x0, h0, x1, h1, w = .0055]) => { const X = (x1 - x0) * .052, Y = (h1 - h0) * .052, l = Math.hypot(X, Y) || 1, nx = -Y / l * w / 2, ny = X / l * w / 2, ax = (x0 - .5) * .052, ay = y0 - .115 - i * .066 + (h0 - .5) * .052, t = .55; for (const s of [1, -1]) b.quad([s * (ax - nx), ay - ny, s * .0062], [s * (ax + X - nx * t), ay + Y - ny * t, s * .0062], [s * (ax + X + nx * t), ay + Y + ny * t, s * .0062], [s * (ax + nx), ay + ny, s * .0062], undefined, col('#2a120e')); })); b.cube(0, y0 - .545, 0, .14, .02, .012, col('#c4281c'), .3); b.limb([0, y0 - .02, 0], [0, y0 - .08, 0], .003, .003, col('#c4281c')); return b.build(); };
    this.m = [make('#ff6fa8', .85, '#ffe0ee', 2), make('#ffc23f', 1.35, '#fff4c8', 3), make('#4a2f3c', 0, '#6a4a58', 0)].map(q => { const m = new THREE.InstancedMesh(q, stuff(R.built), 24); m.frustumCulled = false; m.count = 0; g.add(m); return m; }); this.k = Array.from({ length: 24 }, () => 0); this.fk = [];
  }
  step(dt, R) {
    for (const i in this.out) if (this.out[i] > 0 && (this.out[i] -= dt) <= 0) bell(this.snd, 660, .03, 0, .6); const on = R.shown && !!R.built; if (!this.g) { if (!on) return; this.build(R); } this.g.visible = on; if (!on) return; this.t += dt; const n = [0, 0, 0], f = this.walk.foot, inn = f.room === R, [fx, fz] = inn ? [(f.x - R.x) * R.tx + (f.z - R.z) * R.tz, (f.x - R.x) * R.nx + (f.z - R.z) * R.nz] : [99, 99];
    SLIPS.forEach(([x, z, y], i) => { const st = this.rec.done.includes(i) ? 1 : this.out[i] > 0 ? 2 : 0, d = Math.hypot(fx - x, fz - z); this.k[i] = damp(this.k[i], max(0, 1 - d / 1.3), 3, dt); if (this.pop[i] > 0) this.pop[i] -= dt * .5; if (this.rd === i || this.fk[i] > .002) this.fk[i] = damp(this.fk[i] || 0, this.rd === i ? 1 : 0, 4, dt); const p = clamp(this.pop[i] || 0, 0, 1), a = .02 + this.k[i] * .05 + p * .12; E.set(sin(this.t * 1.1 + i * 1.7) * a, (1 - (this.fk[i] || 0)) * sin(this.t * .37 + i * 2.3) * .5 + (this.fk[i] || 0) * (this.fa || 0) + p * 9, cos(this.t * .93 + i) * a); q4.setFromEuler(E); v1.set(x, y + 2.35, z); s1.setScalar(1 + sin(p * PI) * .16); m4.compose(v1, q4, s1); this.m[st].setMatrixAt(n[st]++, m4); }); this.m.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; });
  }
}
const E = new THREE.Euler(), q4 = new THREE.Quaternion(), v1 = new THREE.Vector3(), s1 = new THREE.Vector3(), m4 = new THREE.Matrix4();

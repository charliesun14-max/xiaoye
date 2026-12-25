// Small things that happen to you in the street, and take half a minute. A wallet on the ground, a ball in the road, somebody who doesn't know where they are.
// Nobody's keeping score. They're generators on Events, the same as the big ones: see events.js.
import { THREE, GB, angDiff, col, rng } from './core.js';
import { CITY } from './where.js';
import { ACTS, motion, act, base } from './acts.js';
import { Prop, walkway, along, clearAt, ground, randomLook } from './actors.js';
import { kerbAt } from './plan.js';
import { AT } from './tasks.js';

const { sin, cos, PI, hypot: hyp, random, atan2 } = Math, pick = a => a[random() * a.length | 0], rnd = (a, b) => a + random() * (b - a), R = rng(Date.now() & 65535), look = o => ({ ...randomLook(R), ...o }), by = o => o[CITY];
const GRAN = { hair: '#dcdad6', perm: 1, shirt: '#8a5a7a', pants: '#3a3a42', h: .9 }, KID = { hair: '#17141a', shirt: '#ffd31c', pants: '#2f6fae', h: .7 }, TOUR = { hair: '#c8a25a', shirt: '#e8785a', pants: '#8a7d68', pack: '#2f8a6a', h: 1.05 };
/** places somebody might be looking for: what they call it, and where it is */
const WAY = by({
  taipei: [['the night market', AT.market], ['the park', AT.park], ['the train station', AT.station], ['the river', [-352, 0]], ['the temple', AT.temple], ['the hospital', AT.hospital]],
  seoul: [['Sewoon Sangga', AT.sewoon], ['the tents on Jongno 3-ga', AT.pocha], ['Nogari Alley', AT.nogari], ['the river', [-352, 0]], ['the printing alley', AT.print]],
  shanghai: [['the Bund', AT.bund], ['People\'s Square', AT.renmin], ['the ferry at Shiliupu', AT.shiliupu], ['the Customs House clock', AT.customs]],
});
/** what's in it, if you keep it */
const LOST = [
  { p: 'book', n: 'wallet', in: 90, keep: ['A bus pass, a photo of a dog, and money. You put the dog back where they\'ll find it.', 'There\'s a library card in it, and a list. Milk, batteries, call Mom.'], thanks: ['My wallet? I didn\'t even feel it go. ...It\'s all here. You didn\'t even take a finder\'s fee.', 'Oh, thank God. My work pass is in there. They dock you a day for that.', 'You ran all this way? People don\'t do that. Here, please, get yourself something hot.'] },
  { p: 'phone', n: 'phone', in: 60, keep: ['It rings in your pocket. "Mom." It stops. It rings again. The man at the stall gives you a price and doesn\'t ask.'], thanks: ['I\'ve been patting my pockets for a whole block. Thank you. My whole life\'s on that thing, unfortunately.', 'That\'s mine! I was about to blame my brother.'] },
  { p: 'glove', n: 'glove', in: 0, keep: ['One glove, left hand. It doesn\'t fit. You put it on a railing, where gloves go.'], thanks: ['You chased me for a glove? ...I\'ve only got the one pair. Thank you.', 'My mother knitted that. She\'d have noticed before I did.'] },
  { p: 'key', n: 'bunch of keys', in: 0, keep: ['Six keys and a plastic cat. You stand there with somebody\'s whole house in your hand, and then you leave it on the wall.'], thanks: ['My keys. I\'d have stood outside my own door all night. Again.', 'You don\'t know what you just did. My wife\'s asleep, and she doesn\'t wake up nicely.'] },
];
const FLYER = [
  '"LOST PARROT. Gray. Answers to Manager. Knows my bank code. Please call."', '"Learn English in 30 days. Or 60. Ask for Kevin."', '"We buy old phones, old gold, old wine. We do not buy old husbands. Please stop asking."', '"Karaoke, second hour free. No crying after midnight."', '"Roommate wanted. Quiet, clean, no snakes. The last one had a snake."', '"FOOT MASSAGE. You will say ouch. Then you will say thank you."', '"Are you tired? Are you in debt? Come and sing with us on Sunday." There\'s a map on the back.', '"Moving sale. Everything must go, because I have to."', '"Fortune telling. If I\'m wrong, come back and I\'ll tell you another one."', '"Noodles." That\'s the whole flyer.'];
const LIGHT = [
  ['Thanks. Fourteen hours in that kitchen, and the only air I get is this.', 'My daughter thinks I quit. She\'s nine. She checks my pockets.'], ['Thanks. I told them I was taking out the trash. That was twenty minutes ago.', 'They\'re letting somebody go tonight. If I\'m not in the room, maybe it isn\'t me.'], ['Appreciate it. I drive nights. You see a lot of people at the best and worst moment of their life, and none of them tip.', 'A lady had a baby back there in June. Named it after the car.'], ['Thanks, friend. My brother\'s getting married upstairs. To my ex.', 'It\'s fine. The food\'s good.'], ['You\'re a lifesaver. Well. Not with these.', 'The doctor says one a day. This is tomorrow\'s.'],
];
const SOB = [
  { a: ['It\'s nothing. ...I got the job. I got the job, and I haven\'t got anybody to call.'], o: ['Tell me about the job', 'Congratulations. Really'], r: ['It\'s only an office. It\'s got a window, though. I\'ve never had a window. ...Thank you. I feel stupid. I feel great.', 'Thank you. You\'re the first one. ...That\'s going to be a funny story someday.'] },
  { a: ['I\'m okay. I gave the cat to my neighbor tonight. The new place doesn\'t take cats.', 'Eleven years. He didn\'t even look back. They don\'t, do they?'], o: ['Go and visit him', 'He knew'], r: ['...She did say Sundays. She said I could come on Sundays.', 'You think so? ...He did sit on my shoes this morning. He never sits on my shoes.'] },
  { a: ['Do you ever get off at the wrong stop on purpose? So you don\'t have to be home yet?'], o: ['All the time', 'Is somebody waiting at home?'], r: ['Ha. Okay. Then it isn\'t only me. ...I\'ll get the next one.', 'No. That\'s the thing. ...I\'ll go and see my sister. She\'s awake. She\'s always awake.'] },
  { a: ['They closed our school today. The little one, by the bridge. I taught there for twenty-six years.', 'I\'ve got all their drawings in this bag. I don\'t know where you put four hundred drawings.'], o: ['Give them back to the kids', 'Keep them'], r: ['They\'re grown up. One of them\'s a dentist. ...He\'d hate it. He\'d love it. All right.', 'All four hundred? ...I\'ve got a hallway. It\'s a long hallway.'] },
];
const HOME = [
  ['You\'re strong. Are you married? It\'s only a question.', 'My son says get it delivered. Then who would I complain to?', 'Slow down. You walk like you owe somebody money.', 'I\'ve lived on this street for sixty years. That used to be a duck farm.', 'It\'s cabbages. Four cabbages. They were on sale, so I lost my head.'],
  ['Left foot, right foot. That\'s all there is to it, my husband used to say. He was a postman.', 'There used to be nine of us in that building. Now there\'s me and a dentist.', 'Don\'t swing the bag. There are eggs in the bag. ...There might not be, now.', 'You\'ve got a nice face. You should let it rest sometimes.'],
];
const VOW = {
  ask: ['I had a speech. I had a whole speech. ...Will you marry me?', 'I know it\'s next to a trash can. I couldn\'t wait. Will you marry me?'],
  yes: ['Yes. Yes! Get up, you\'re kneeling in something.', 'Yes, you idiot. I found the ring in March.', 'You\'re really doing this here? ...Yes. Okay. Yes.'], no: ['Can we talk about this at home?', 'Oh, no. Not here. ...Get up. Please get up.', 'I thought you were tying your shoe.'],
  crowd: ['Say yes!', 'Is that a real ring?', 'Hold on, I wasn\'t filming.', 'I give it two years.', 'My husband did it by text.'], glad: ['Thank you! Did you see her face?', 'We\'re getting married! You\'re the first person who knows!'], sad: ['...Did a lot of people see that?', 'It\'s fine. We\'re going to talk about it at home.'],
};
ACTS.knee = motion(3, [0, .5, 1].map(u => [u, { h1: -1.45, k1: 1.5, h2: .06, k2: 1.62, b: .04, n: -.32, d: -1.02, de: -.75 - (u === .5 ? .05 : 0), do: -.12, o: -1.02, oe: -.75, oo: -.12 }]), { loop: 1 });
let BG = null; const ballGeo = () => BG ||= (() => { const g = new GB(); g.ball(0, 0, 0, .12, col('#e8402a'), .12, undefined, 1, 16); g.cyl(0, -.012, .012, 0, .1215, .1215, 20, col('#f4efe2')); return g.build(); })();

export const MOMENTS = ['dropped', 'asks', 'ball', 'bags', 'vow', 'flyer', 'light', 'sobs'];
export const Moments = {
  /** turn to look at you */
  eye(a) { a.face = atan2(this.me.x - a.x, this.me.z - a.z); },
  /** something falls out of a pocket in front of you, and they keep walking */
  *dropped() {
    const p = this.near(9, 18); if (!p) return; const L = pick(LOST), f = this.walk.foot, c = this.cam.getWorldDirection(new THREE.Vector3()), a = this.one(look({}), p[0], p[1], atan2(c.x, c.z)), far = walkway(p[0], p[1], p[0] + c.x * 150, p[1] + c.z * 150, random() < .5 ? 1 : -1); a.go(far, 1.35); yield* this.wait(2.2); const o = new Prop(this.scene, this.mat, L.p, a.x - sin(a.yaw) * .5, a.z - cos(a.yaw) * .5); this.P.push(o); this.snd.tick?.(); let t = 0;
    while (true) { t += this.dt; this.at = o; if (this.offer({ t: `Pick up the ${L.n}`, x: o.x, z: o.z, r: 1.8 })) break; if (t > 45) { o.off(); this.P = []; return; } yield; } act(f.m, 'pick'); o.take(); yield* this.wait(.7);
    const k = yield* this.talk(`A ${L.n}`, `Somebody just dropped this. They're still walking, ${this.dist(a) > 30 ? 'a long way up the street' : 'just ahead of you'}.`, ['Go after them', 'Keep it']); if (k) { this.toast(`The ${L.n}`, pick(L.keep), 6000); if (L.in) this.pay(L.in); yield* this.wait(.5); return; }
    this.toast(`The ${L.n}`, 'Catch up with them before they\'re gone.', 3600); a.sp = 1.5; t = 0; if (!a.path) a.go(walkway(a.x, a.z, a.x + c.x * 90, a.z + c.z * 90), 1.4);
    while (true) { t += this.dt; this.at = a; if (this.dist(a) < 2.4 && this.offer({ t: `Give back the ${L.n}`, x: a.x, z: a.z, r: 2.4 })) break; if (t > 70 || this.dist(a) > 130) { this.toast(`The ${L.n}`, `They're gone. You leave the ${L.n} at the nearest shop, and the woman there puts it in a drawer full of them.`, 6000); return; } yield; }
    a.path = null; a.v = 0; this.eye(a); act(f.m, 'give'); yield* this.wait(.45); act(a.m, 'take'); yield* this.wait(.7); this.toast('A stranger', pick(L.thanks), 6000); act(a.m, 'bow'); if (L.in) { yield* this.wait(1.1); this.pay(Math.round(L.in * .7 / 10) * 10); } this.record?.('help', 1); yield* this.wait(1.6);
  },
  /** somebody who isn't from here. You know this city. Which way is it? */
  *asks() {
    const p = this.near(9, 20); if (!p) return; const m = this.me, l = WAY.filter(([, q]) => q && hyp(q[0] - m.x, q[1] - m.z) > 60); if (!l.length) return; const [n, q] = pick(l), a = this.one(random() < .6 ? TOUR : look({ pack: '#4f79a8' }), p[0], p[1], random() * 6); let t = 0, said = 0; base(a.m, 'text', { prop: 'phone' });
    while (true) { t += this.dt; if (this.dist(a) < 9) { this.eye(a); if (!said) { said = 1; act(a.m, 'wave'); this.say(a, `Excuse me! Do you know the way to ${n}?`); } } if (this.offer({ t: 'Help them find the way', x: a.x, z: a.z, r: 2.4 })) break; if (t > 60) return; yield; }
    const f = this.walk.foot, c = this.cam.getWorldDirection(new THREE.Vector3()), h = atan2(c.x, c.z), g = atan2(q[0] - f.x, q[1] - f.z), u = angDiff(h, g), D = hyp(q[0] - f.x, q[1] - f.z), O = [['Straight ahead', 0], ['Off to the left', PI / 2], ['Off to the right', -PI / 2], ['Behind us', PI]]; base(a.m, null); this.eye(a);
    const r = yield* this.talk('A visitor', pick([`I'm trying to get to ${n}. My phone says I'm in the river.`, `Sorry, ${n}? I've walked past this corner three times.`, `Is ${n} near here? A man told me ten minutes. That was an hour ago.`]), [...O.map(o => o[0]), 'I don\'t know. Sorry']); if (r > 3) { this.toast('The visitor', 'That\'s all right. Thank you for not guessing.'); act(a.m, 'bow'); yield* this.wait(1.2); return; }
    const w = h + O[r][1], off = Math.abs(angDiff(w, g)), ok = off < PI / 4 + .3; f.yaw = w; act(f.m, 'point'); yield* this.wait(.9); a.go(walkway(a.x, a.z, a.x + sin(w) * 90, a.z + cos(w) * 90), 1.5); act(a.m, 'bow');
    if (ok) { this.toast('The visitor', D > 250 ? 'That far? ...All right. I\'ve got good shoes. Thank you!' : pick(['That way? Thank you! You\'re the first person who looked up.', 'Oh, it\'s that way. I was so sure. Thank you!'])); this.record?.('help', 1); yield* this.wait(3); return; }
    this.toast('The visitor', 'Thank you so much!'); t = 0; while ((t += this.dt) < 16) yield; if (this.dist(a) < 70) { a.path = null; act(a.m, 'shrug'); yield* this.wait(1); this.say(a, 'This isn\'t it! It\'s a wall!', 80); a.go(walkway(a.x, a.z, a.x - sin(w) * 90, a.z - cos(w) * 90), 1.9); yield* this.wait(2); }
  },
  /** a ball in the road, and a kid who's been told not to go after it */
  *ball() {
    let p = null, d = null; for (let i = 0; i < 14 && !d; i++) { p = this.near(10, 24); if (!p) return; for (let k = 0; k < 12 && !d; k++) { const h = k / 12 * PI * 2, at = s => [p[0] + sin(h) * s, p[1] + cos(h) * s]; let s0 = 0; for (let s = .5; s < 6 && !s0; s += .5) { const q = at(s); if (!clearAt(...q, .3)) break; if (kerbAt(...q) < .05) s0 = s; } if (s0) { const q = at(s0 + 2.4); if (kerbAt(...q) < .05 && clearAt(...q, .3)) d = [h, s0 + 2.4]; } } } if (!d) return;
    const [h, s1] = d, kid = this.one({ ...KID, shirt: pick(['#ffd31c', '#4fa0e8', '#e8649a']) }, p[0], p[1], h), g = this.one({ ...GRAN, shirt: pick(['#8a5a7a', '#4a6a5a']) }, p[0] - sin(h) * 1.6 + cos(h) * .7, p[1] - cos(h) * 1.6 - sin(h) * .7, h), B = new THREE.Mesh(ballGeo(), this.mat), b = { x: p[0], z: p[1], v: 0, h, m: B, off: () => this.scene.remove(B) }; this.scene.add(B); this.P.push(b); if (!clearAt(g.x, g.z, .3)) { g.x = p[0]; g.z = p[1] + .9; g.put?.(); }
    const roll = () => { const e = b.v * this.dt; b.x += sin(b.h) * e; b.z += cos(b.h) * e; b.v = Math.max(0, b.v - this.dt * (1.1 + b.v * .35)); B.rotation.y = b.h; B.rotation.x += e / .12; B.position.set(b.x, ground(b.x, b.z) + .12, b.z); }; roll();
    while (this.dist(kid) > 17) { if (this.age > 50) return; yield; } act(kid.m, 'kKick'); yield* this.wait(.35); b.v = Math.sqrt(2 * 1.6 * s1) * 1.22; this.snd.thud?.(.2); let t = 0; while (b.v > .05 && t < 5) { t += this.dt; roll(); if (hyp(b.x - p[0], b.z - p[1]) > s1 + .3) b.v *= .8; yield; } b.v = 0; this.say(kid, 'My ball!'); act(kid.m, 'point'); yield* this.wait(1.4); this.say(g, pick(['You stay on that sidewalk. You stay right there.', 'Don\'t you dare. That\'s a road.'])); t = 0; let hn = 0;
    while (true) { t += this.dt; this.at = b; this.eye(kid); if (!hn && kerbAt(this.me.x, this.me.z) < .05 && this.dist(b) < 5) { hn = 1; this.snd.horn?.(false, 7); } if (this.offer({ t: 'Kick the ball back', x: b.x, z: b.z, r: 1.7 })) break; if (t > 50) { this.say(g, 'That\'s it. Bus got it. We\'ll buy another one.'); act(kid.m, 'sob'); yield* this.wait(2); return; } yield; }
    const f = this.walk.foot; b.h = atan2(kid.x - b.x, kid.z - b.z); f.h = f.yaw = b.h; act(f.m, 'kKick'); yield* this.wait(.3); this.snd.thud?.(.3); const D = hyp(kid.x - b.x, kid.z - b.z); b.v = Math.sqrt(2 * 1.6 * D) * 1.35; t = 0; while (hyp(kid.x - b.x, kid.z - b.z) > .45 && b.v > .1 && t < 5) { t += this.dt; roll(); yield; } b.v = 0; b.x = kid.x + sin(kid.yaw) * .4; b.z = kid.z + cos(kid.yaw) * .4; roll(); act(kid.m, 'cheer'); this.say(kid, pick(['You kicked it from the ROAD!', 'Do it again!', 'Are you on a team?'])); yield* this.wait(1.6); this.toast('The grandmother', pick(['Thank you. That\'s the third one this month. The second one went to the harbor.', 'Say thank you. ...He says thank you.', 'I turn around for one second. One. Thank you.']));  act(g.m, 'bow'); this.record?.('help', 1); yield* this.wait(2.4);
  },
  /** four cabbages and a long street */
  *bags() {
    const p = this.near(10, 22); if (!p) return; const a = this.one({ ...GRAN, shirt: pick(['#8a5a7a', '#5a6a8a', '#a04a4a']) }, p[0], p[1], random() * 6), T = pick(HOME); base(a.m, 'carry', { prop: 'bag' }); let t = 0, st = 0;
    while (true) { t += this.dt; if (this.dist(a) < 10) { this.eye(a); if (!st) { st = 1; base(a.m, 'hips'); this.say(a, pick(['Who put the hill here? There was never a hill here.', 'One minute. I\'m only resting my arms.', 'They make these bags thinner every year. It\'s the fingers that go.'])); } } if (this.offer({ t: 'Carry her shopping', x: a.x, z: a.z, r: 2.3 })) break; if (t > 75) return; yield; }
    const f = this.walk.foot; act(a.m, 'give'); act(f.m, 'take'); this.toast('An old woman', 'You\'re sure? It\'s only to the corner. ...It\'s a bit past the corner.', 4600); yield* this.wait(.8); base(a.m, 'back1'); base(f.m, 'carry', { prop: 'bag' }); this.S.phone = 1; let P = null; for (let i = 0; i < 8 && !P; i++) { const h = random() * 6, q = walkway(a.x, a.z, a.x + sin(h) * 60, a.z + cos(h) * 60, i % 2 ? 1 : -1), e = along(q, rnd(34, 46)); if (clearAt(e[0], e[1], .4)) P = q; } if (!P) P = [[a.x, a.z], [a.x + 1, a.z]];
    const len = Math.min(44, P.reduce((s, q, i) => i ? s + hyp(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) : 0, 0)), Q = [P[0]]; for (let s = 0, i = 1; i < P.length; i++) { const l = hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s + l >= len) { Q.push(along(P, len).slice(0, 2)); break; } s += l; Q.push(P[i]); } a.go(Q, 1.25); let n = 0, nx = 3, lost = 0; t = 0;
    try { while (a.path) { t += this.dt; this.at = a; const d = this.dist(a); a.sp = d > 9 ? .01 : 1.25; if (d > 9) { this.eye(a); if ((lost += this.dt) > 4) { lost = 0; this.say(a, pick(['That\'s my dinner you\'re walking off with!', 'Hello? My cabbages?', 'I\'m over here! I\'m the slow one!']), 60); } if (d > 60) { this.toast('An old woman', 'You\'re standing there with a bag of somebody else\'s cabbages. You leave it with a doorman, who knows her.', 5600); return; } } else { a.face = null; if ((nx -= this.dt) < 0 && n < T.length) { nx = 6.4; this.say(a, T[n++]); } } if (t > 120 || !this.S.foot) return; yield; }
      this.eye(a); this.say(a, 'This is me. Third floor. No, no, I can manage the stairs.'); while (true) { this.at = a; if (this.offer({ t: 'Give her the bag', x: a.x, z: a.z, r: 2.4 })) break; if (this.dist(a) > 40) return; yield; } act(f.m, 'give'); act(a.m, 'take'); yield* this.wait(.7);
    } finally { this.S.phone = 0; if (this.S.foot) base(f.m, null); } base(a.m, 'carry', { prop: 'bag' }); this.toast('An old woman', pick(['Here. It\'s a mandarin. Don\'t say no, I\'ve got nine of them.', 'Next time, get married first and then carry bags. Good night, dear.', 'If you were mine, I\'d feed you more. Good night.']), 5600); act(a.m, 'bow'); this.walk.fx?.('calm'); this.record?.('help', 1); yield* this.wait(2.2);
  },
  /** on one knee, next to a trash can */
  *vow() {
    const p = this.near(13, 26); if (!p) return; const h = random() * 6, A = this.one(look({ long: 0, bun: 0, h: 1, cap: undefined }), p[0], p[1], h), B = this.one(look({ long: 1, h: .95, cap: undefined }), p[0] + sin(h) * .95, p[1] + cos(h) * .95, h + PI), W = []; let t = 0;
    while (this.dist(A) > 15) { if (this.age > 60) return; yield; } base(A.m, 'knee'); yield* this.wait(.8); act(B.m, 'heart'); this.say(A, pick(VOW.ask), 40); yield* this.wait(2.2); for (let i = 0; i < 4; i++) { const u = h + .9 + i * 1.35, X = p[0] + sin(u) * 3.4, Z = p[1] + cos(u) * 3.4; if (clearAt(X, Z, .4)) { const w = this.one(look({}), X + sin(u) * 2.5, Z + cos(u) * 2.5, u + PI); if (clearAt(w.x, w.z, .3)) w.go([[w.x, w.z], [X, Z]], 1.2); w.face = u + PI; W.push(w); } } let n = 0; while (t < 5.5) { t += this.dt; if (t > 1.5 + n * 1.6 && n < 2 && W.length) { n++; const w = pick(W); base(w.m, 'photo'); this.say(w, pick(VOW.crowd), 40); } yield; }
    const yes = random() < .72; this.say(B, pick(yes ? VOW.yes : VOW.no), 50); act(B.m, yes ? 'yes' : 'no'); yield* this.wait(1.2); base(A.m, null); yield* this.wait(.5); for (const w of W) { base(w.m, null); act(w.m, yes ? 'cheer' : 'shrug', { wait: random() * .5 }); } if (yes) { act(A.m, 'hug1'); act(B.m, 'hug2'); this.snd.good?.(); } t = 0;
    while ((t += this.dt) < 14) { if (this.offer(yes ? { t: 'Clap for them', x: p[0], z: p[1], r: 4 } : { t: 'Look away', x: p[0], z: p[1], r: 4 })) { if (yes) act(this.walk.foot.m, 'cheer'); else act(this.walk.foot.m, 'neck'); yield* this.wait(.8); this.toast(yes ? 'The happy couple' : 'The man', pick(yes ? VOW.glad : VOW.sad)); break; } yield; } yield* this.wait(1.6);
  },
  /** a piece of paper you didn't ask for */
  *flyer() {
    const p = this.near(8, 18); if (!p) return; const a = this.one(look({ cap: pick(['#d8302a', '#2f8a6a', '#ffd31c']) }), p[0], p[1], random() * 6); base(a.m, 'carry', { prop: 'letter' }); let t = 0, s = 1;
    while (true) { t += this.dt; if (this.dist(a) < 11) { this.eye(a); if ((s -= this.dt) < 0) { s = rnd(4, 7); act(a.m, 'give'); this.say(a, pick(['Flyer? Take a flyer. I can\'t go home until they\'re gone.', 'Free! It\'s free! It\'s paper!', 'You look like somebody who reads.', 'Two hundred of these. I\'ve done six.'])); } } if (this.offer({ t: 'Take a flyer', x: a.x, z: a.z, r: 2.2 })) break; if (t > 55) return; yield; }
    act(a.m, 'give'); act(this.walk.foot.m, 'take'); yield* this.wait(.8); act(this.walk.foot.m, 'read'); this.toast('The flyer', pick(FLYER), 7000); yield* this.wait(1.2); this.say(a, pick(['A hundred and ninety-three.', 'Bless you.', 'You\'re not going to drop it around the corner, are you? ...They all do.'])); yield* this.wait(3);
  },
  /** out the back door for five minutes */
  *light() {
    const p = this.near(9, 20); if (!p) return; const a = this.one(look({ shirt: pick(['#e8e4da', '#2b3040', '#3a4a3a']), h: 1 }), p[0], p[1], random() * 6), L = pick(LIGHT); let t = 0, s = 0;
    while (true) { t += this.dt; if (this.dist(a) < 9) { this.eye(a); if (!s) { s = 1; act(a.m, 'ask'); this.say(a, pick(['Got a light?', 'You don\'t have a lighter, do you?'])); } } if (this.offer({ t: 'Give them a light', x: a.x, z: a.z, r: 2.1 })) break; if (t > 60) return; yield; }
    const f = this.walk.foot; f.yaw = atan2(a.x - f.x, a.z - f.z); act(f.m, 'light'); yield* this.wait(1.1); base(a.m, 'smoke'); this.snd.tick?.(); for (const l of L) { this.say(a, l); yield* this.wait(2.2 + l.length * .045); if (this.dist(a) > 14) return; } act(a.m, 'yes'); this.record?.('help', 1); yield* this.wait(5);
  },
  /** somebody who isn't all right */
  *sobs() {
    const p = this.near(11, 24); if (!p) return; const a = this.one(look({ cap: undefined }), p[0], p[1], random() * 6), L = pick(SOB); base(a.m, 'sob'); let t = 0; while (true) { t += this.dt; if (this.offer({ t: 'Ask if they\'re all right', x: a.x, z: a.z, r: 2.4 })) break; if (t > 70) return; yield; }
    base(a.m, null); this.eye(a); yield* this.wait(.5); const r = yield* this.talk('A stranger', L.a.join('\n'), [...L.o, 'Leave them be']); if (r > 1) { base(a.m, 'sob'); this.toast('A stranger', 'It\'s okay. Thanks for stopping.'); yield* this.wait(1.4); return; } act(this.walk.foot.m, 'say1'); yield* this.wait(.6); this.toast('A stranger', L.r[r], 7000); act(a.m, r ? 'yes' : 'bow'); this.record?.('help', 1); yield* this.wait(3.4);
  },
};

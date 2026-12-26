// The Nine Bends Teahouse: a father and a daughter on a small stage, two lutes, and three stories. They haven't spoken to each other since spring, except up there.
// You sit at the front table. Each story stops once, in the middle, and asks the room what happens next.
import { THREE, GB, col, damp, lerp, smooth } from './core.js';
import { SHINY } from './kit.js';
import { posture } from './patrons.js';
import { load, store } from './keep.js';
import { Hall, V, stuff, put, grab, pick, pluck, PI } from './hallkit.js';

const { sin, cos, min, max, hypot: hyp, random } = Math, F = 'Lu Baisheng', D = 'Lu Qin';
/** the lines go back and forth between the two of them. 'ask' is where the story stops */
export const TALES = [
  { id: 'ferry', zh: '夜渡', en: 'The Night Ferry', note: 'the one about the man who rowed the dead', a: [
    [F, 'There was a man who rowed the dead across the river. It paid badly, but it was steady.'], [D, 'He had one rule. He never looked at who was in the boat. You look at one of them, and you start asking names, and then you\'re no good to anybody.'], [F, 'Eleven years he rowed, with his eyes on the far bank.'],
    [D, 'Then one night somebody gets in, and the boat goes down on the left side. Only a little. And he knows that weight. He was married to it for thirty years.'], [F, 'He doesn\'t turn round.'], [D, 'No. He doesn\'t.']],
    who: D, ask: 'You, at the front table. He\'s halfway across, and it\'s dark, and his wife\'s sitting behind him. Does he look?', o: [
      ['He looks', [[D, 'He looks. And it\'s her. She\'s got her good coat on. She says, "You\'ve gotten old." And he says, "You haven\'t."'], [F, 'And the boat doesn\'t go to the far bank, and it doesn\'t go back, either. So if you\'re ever out on the river before it gets light, and there\'s a little boat in the middle, don\'t ring your bell at it.'], [D, 'They\'re talking.']]],
      ['He keeps rowing', [[F, 'He rows. But he talks. He tells the far bank everything she\'s missed. The roof. The price of pork. The boy\'s exam.'], [D, 'And when they touch the bank, he feels the boat come up on the left side. He never saw her.'], [F, 'But somebody had folded his coat.']]]],
    end: 'They\'re both tuning. The daughter tells Old Ye, very loudly, that the lamp on the left\'s too hot. Her father\'s sitting right next to her. He reaches over and moves the lamp.' },
  { id: 'clock', zh: '偷钟人', en: 'The Man Who Held the Clock', note: 'the one about the clock', a: [
    [D, 'There was a town with one clock, and everybody lived by it. And there was a young woman in the jail, who was going to be hanged when it struck six.'], [F, 'What had she done?'], [D, 'Nothing. It\'s a story.'], [F, 'They always say that.'],
    [D, 'Her father was the man who wound the clock.'], [F, 'He went up there that night with his key and his lamp, and he thought: if it doesn\'t strike six, then it isn\'t six.'], [D, 'So he took hold of the big hand, and he hung on it like a coat on a nail.']],
    who: F, ask: 'And the sergeant comes up the stairs. He\'s got a daughter, too. He sees the old man hanging there. You tell me, what does he do?', o: [
      ['He stops his own watch', [[F, 'He takes out his watch, and he looks at it, and he stops it with his thumb. He says, "I make it five to."'], [D, 'And it was five to six in that town for as long as it takes a girl to walk to the next one.']]],
      ['He pulls him off', [[F, 'He pulls him off. It takes four of them. The hand drops, and the bell goes.'], [D, 'And it strikes five. He\'d hung on so hard that he\'d broken it. They had to send to the capital for a man to mend it, and by the time he came, there was nobody in the cell.']]]],
    tail: [[D, 'He could\'ve gone to see her, you know. He had the whole night. He could\'ve just sat with her.'], [F, 'That\'s not how it goes.'], [D, 'No. It never is.']],
    end: 'That last part wasn\'t in the story. You can tell, because the old man\'s stopped playing, and he\'s looking at his hands. "It was the spring," Old Ye says when she fills your cup. "His wife. He was on that stage when she went. The girl was at the hospital. Nobody\'s ever asked him about it. I\'ve got a business to run."' },
  { id: 'table', zh: '最后一桌', en: 'The Last Table', note: 'the new one', need: 2, a: [
    [F, 'This one\'s new. My daughter hasn\'t heard it.'], [F, 'There was a man who told stories in a teahouse. One night in spring, in the break, a boy brings him a note from the hospital. It says: come now.'], [F, 'There are sixty people in the room. He folds the note up. He goes back out, and he sits down.'],
    [D, 'Why?'], [F, 'That\'s not in it.'], [D, 'Then put it in. There\'s sixty people sitting there. Go on. Why does he sit down?']],
    who: F, ask: 'You\'ve heard us twice now. You tell her. Why does he sit down?', o: [
      ['Because he was scared', [[F, 'The kid\'s right. He was scared.']]], ['That\'s for you to say', [[F, 'Yes. All right.']]]],
    tail: [[F, 'He thinks: she\'s alive. I know that, because the note says so. And as long as I\'m in the middle of a story, nothing happens. Nobody\'s ever died in the middle of one of mine. I\'ll just keep going.'], [F, 'So I kept going. I did two hours. I put in everything I knew. I put in the weather.'], [D, 'She asked where you were.'], [F, 'I know.'], [D, 'I told her you were on your way.'], [F, 'I know you did. Thank you.'], [D, 'It\'s "he." You said "I." It\'s supposed to be "he."'], [F, 'It was never a very good story.'], [D, 'The weather was good.'], [D, 'You\'re flat, by the way. You\'ve been flat since April.'], [F, 'I know. I was waiting for you to say so.']],
    end: 'Nobody claps. Old Ye takes the kettle off so that it won\'t whistle. Up on the stage they\'re tuning again, and this time they\'re doing it together. When you reach for your money, Old Ye puts her hand on top of yours. "Not from you," she says. "Not anymore."' },
];
const AFTER = [[D, 'You\'re flat.'], [F, 'You\'re sharp.'], [D, 'Did you eat?'], [F, 'I had an egg.'], [D, 'An egg isn\'t dinner.'], [F, 'Your mother said that.'], [D, 'I know. That\'s where I got it.']];
/** two airs for two lutes. One number is one string: how many half steps over D. '-' is a rest */
const AIR = ['0 - 5 7 12 - 10 7 5 - 7 5 3 - 0 - 3 5 7 - 10 12 15 12 10 - 7 5 7 - - -', '12 10 7 - 5 7 10 - 12 - 15 12 10 7 5 - 7 5 3 0 3 - 5 - 7 - - 5 0 - - -', '7 - 7 10 12 15 12 10 7 - 5 3 5 7 5 - 0 3 5 3 0 - -2 0 3 - 5 7 0 - - -'].map(s => s.split(' ').map(n => n === '-' ? null : +n));

/** a lute shaped like a pear, or a small round one with skin on it and a very long neck. The belly's at 0, the neck goes up */
function lute(long) {
  const b = new GB(); if (long) { b.cyl(0, -.035, .035, 0, .098, .098, 22, col('#3a1a10'), 0, 'z'); b.cyl(0, .035, .04, 0, .092, .092, 22, col('#d8c08a'), 0, 'z'); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .02 + i * .0045; b.ball(cos(a) * r, sin(a) * r, .041, .007, col('#6a5a34'), 0, [0, 0], .3, 6); } b.limb([0, .06, .02], [0, .74, .02], .016, .013, col('#2a120c')); b.limb([0, .74, .02], [0, .84, -.03], .02, .015, col('#2a120c')); for (let i = 0; i < 3; i++) b.limb([-.06, .75 + i * .03, .005], [.06, .75 + i * .03, .005], .006, .006, col('#e8dcc0')); for (let i = -1; i < 2; i++) b.limb([i * .008, -.05, .048], [i * .006, .74, .034], .0011, .0011, col('#ffe9b0'), .5); }
  else { const s = new THREE.Shape(); s.moveTo(-.022, .3); s.bezierCurveTo(-.03, .16, -.15, .06, -.152, -.08); s.bezierCurveTo(-.152, -.2, -.07, -.25, 0, -.25); s.bezierCurveTo(.07, -.25, .152, -.2, .152, -.08); s.bezierCurveTo(.15, .06, .03, .16, .022, .3); s.lineTo(-.022, .3); b.geo(new THREE.ExtrudeGeometry(s, { depth: .045, bevelEnabled: true, bevelThickness: .014, bevelSize: .008, bevelSegments: 3, curveSegments: 14 }), new THREE.Matrix4().makeTranslation(0, 0, -.03), col('#5a2214'), 0, [SHINY, 0]); b.geo(new THREE.ShapeGeometry(s, 14), new THREE.Matrix4().makeScale(.93, .93, 1).setPosition(0, -.004, .0312), col('#d8a868')); b.limb([0, .28, .012], [0, .54, .006], .021, .017, col('#4a1c12')); b.limb([0, .54, .006], [0, .68, -.055], .024, .03, col('#4a1c12')); for (let i = 0; i < 4; i++) { const y = .565 + i * .028; b.limb([0, y, -.012 - i * .012], [(i % 2 ? 1 : -1) * .075, y + .004, -.012 - i * .012], .007, .009, col('#e8dcc0')); } for (let i = 0; i < 11; i++) b.limb([-.022 - max(0, 5 - i) * .003, -.02 + i * .042, .036], [.022 + max(0, 5 - i) * .003, -.02 + i * .042, .036], .003, .003, col('#f0e4c4')); for (let i = 0; i < 4; i++) b.limb([(i - 1.5) * .011, -.15, .042], [(i - 1.5) * .007, .54, .03], .0011, .0011, col('#ffe9b0'), .5); b.limb([-.04, -.15, .036], [.04, -.15, .036], .007, .007, col('#2a120c')); }
  return b.build();
}

export class Tales extends Hall {
  constructor(A, voices) { super(A, 'tale'); this.voices = voices; this.name = 'teahouse story'; this.inT = 2.2; this.rec = { heard: [], ...load().tales }; this.title = 'Nine Bends Teahouse'; this.bye = 'Get up'; this.n = 0; this.beat = 0; this.air = 0; this.hit = [0, 0]; this.look = 0; this.wait = 20; this.li = 0; }
  save() { store({ tales: this.rec }); }
  get done() { return TALES.every(t => this.rec.heard.includes(t.id)); }
  text() { return this.next().need && this.next().need > this.rec.heard.length ? 'Sit down and listen' : this.done ? 'Sit down and listen' : `Sit down and listen to ${this.next().note}`; }
  next() { return TALES.find(t => !this.rec.heard.includes(t.id)) || TALES[(this.rec.last ?? 0) % 3]; }
  do(a) { this.A.start('tale', { R: a.R, i: TALES.indexOf(this.next()) }); }
  hint() { return ''; }
  how() { return ['Listen. They\'ll ask you something in the middle.']; }
  // ================= the two of them =================
  build(R) {
    if (this.tg) return; const g = this.tg = new THREE.Group(); g.position.set(R.x, R.fy, R.z); g.rotation.y = R.yaw; this.A.scene.add(g); const A = this.A, X = R.w / 2, Z = -R.D + 1.42, mat = stuff(R.built); this.X = X; this.Z = Z; const was = this.g; this.R = R;
    this.duo = [[F, { shirt: '#2f5a7a', wear: 'jacket', pants: '#23262c', hair: '#8d8784', beard: '#9a9490' }, -1], [D, { f: 1, shirt: '#18705f', pants: '#18705f', hair: '#17141a', long: 1 }, 1]].map(([n, look, s], i) => { const m = A.body('gt' + i, { skin: '#e8b996', ...look, detail: 1 }, 1); m.hall = null; this.g = g; this.inn(m); this.g = was; m.position.set(X + s * .98, .32, Z); m.rotation.y = -s * .2; const jv = m.jv = Float32Array.from(posture('sit', .45, 1, .2)), L = new THREE.Mesh(lute(!i), mat); m.add(L); L.position.set(...(i ? [.0, .66, .25] : [-.1, .63, .21])); L.rotation.set(-.12, .1, i ? -.4 : -.92); put(m, jv); return { n, m, s, L, jv, base: jv.slice(), i, ph: i * 2, talk: 0 }; }); g.updateMatrixWorld(true);
    const v = this.voices?.(); if (v && !v.tales) { const old = v.named; v.named = n => n === F ? this.duo[0].m : n === D ? this.duo[1].m : old?.(n); v.tales = 1; }
  }
  /** hands on the strings, eyes anywhere but on each other */
  bodies(dt) {
    this.t += dt; const friends = this.done; for (const q of this.duo) { const { jv, base, i, s } = q; q.ph += dt; const h = this.hit[i] = max(0, this.hit[i] - dt * 5), a = i ? -.4 : -.92, P = q.L.position, up = [-sin(a), cos(a)], slide = .36 + .05 * sin(q.ph * .7) + (this.fr?.[i] || 0) * .09; for (let j = 0; j < 8; j++) jv[j] = base[j]; jv[0] = -.6; jv[1] = -1.4; jv[4] = -.8; jv[5] = -1.4;
      const st = h * .045 * (this.n % 2 ? 1 : -1); grab(jv, 0, [P.x - up[0] * .02 - .03, P.y - up[1] * .02 + st, P.z + .07]); grab(jv, 1, [P.x + up[0] * slide * (i ? 1 : 1.35), P.y + up[1] * slide * (i ? 1 : 1.35), P.z + .0]);
      const see = this.eyes === i ? -s * .15 : friends && sin(this.t * .23 + i) > .55 ? s * -.85 : s * (.12 + .1 * sin(q.ph * .31)); jv[14] = damp(jv[14], see, 3, dt); jv[7] = damp(jv[7], .12 + h * .07 + (this.eyes === i ? -.08 : .06) + .03 * sin(q.ph * 1.3), 5, dt); jv[3] = damp(jv[3], .04 + .03 * sin(q.ph * .9), 4, dt); jv[13] = .05 * sin(q.ph * .6); put(q.m, jv); }
  }
  /** they never stop playing. While somebody's talking they only play less */
  music(dt, v) {
    this.beat += dt / .27; const n = this.beat | 0; if (n === this.n) return; this.n = n; const A = AIR[this.air], i = n % 32, soft = this.A.S.mode === 'talk'; if (i === 0 && n % 64 === 0) this.air = random() * 3 | 0; const s = this.A.snd, hz = k => 146.83 * 2 ** (k / 12), m = A[i]; this.fr = [m === null ? 0 : (m % 7) / 7, m === null ? 0 : (m % 5) / 5];
    if (m !== null && !(soft && i % 4)) { this.hit[1] = 1; if (v > .01) { pluck(s, hz(m + 12), .1 * v, 0, .5); if (!soft && i % 8 === 4 && random() < .6) for (let j = 1; j < 5; j++) pluck(s, hz(m + 12), .05 * v, j * .06, .2); } } if (i % 4 === 0 || !soft && i % 8 === 6) { this.hit[0] = 1; if (v > .01) pluck(s, hz([0, 0, -5, 0, 3, -2, -5, 0][i >> 2] - (i % 8 ? 0 : 12)), .13 * v, 0, .8); }
  }
  ambient(dt, R) {
    const A = this.A, mine = A.on?.v === this, f = A.walk.foot, near = R.shown && !!R.built, inn = f.room === R || mine; const [a, b] = near ? A.inner.world(R, R.w / 2, -R.D + 1.4) : [0, 0], d = near ? hyp(f.x - a, f.z - b) : 99, on = near && (inn || d < 17); if (this.tg) this.tg.visible = on; if (!on) return; this.build(R); if (!inn && (this.sk = !this.sk)) return; const v = inn ? min(1, 2.6 / (1.4 + d * .35)) : max(0, .3 - d * .018); if (A.S.mode !== 'talk' || mine) this.music(dt, v); this.bodies(dt);
    if (this.done && f.room === R && !mine && A.S.mode === 'ride' && (this.wait -= dt) < 0) { const [n, l] = AFTER[this.li++ % AFTER.length]; this.wait = this.li % AFTER.length ? 3.4 : 40; const q = this.duo[n === D ? 1 : 0].m, p = V(q.position.x, 1.95, q.position.z).applyMatrix4(this.tg.matrixWorld); A.walk.happen?.street?.shout?.(() => [p.x, p.y, p.z], l, 16); }
  }
  // ================= sitting at the front table =================
  begin(o) {
    const R = o.R, T = TALES[o.i]; this.o1 = o; this.at(R); this.build(R); const X = this.X; this.exit = [X + 1.3, -4.1]; this.exh = PI; const me = this.stand(this.mine(), X, -3.77, PI); me.jv = Float32Array.from(posture('sit', .45, 1, .3)); me.jv[0] = me.jv[4] = -.75; me.jv[1] = me.jv[5] = -.85; put(me, me.jv); this.eyes = null; this.see = 0; this.who = null; this.again = this.rec.heard.length + (this.rec.heard.includes(T.id) ? 0 : 1) < 3 ? 'Stay for the next one' : 'Stay for another one';
    return this.G = { on() { }, phase: 'live', free: 1, P: [], stat: [[]], score: [0, 0], gym: 1, b: { x: 0, y: 1, z: 0 }, me: { x: 0, y: 0, z: 0, sta: 1, m: me }, has: 0, t: 0, step: dt => { const G = this.G; G.t += dt; if (!G.go && G.t > .3) { G.go = 1; this.tell(T); } if (G.over && !G.end) { G.end = 1; this.A.end(); } } };
  }
  line(n, l, f) { const A = this.A, S = A.S; S.mode = 'talk'; document.body.classList.add('talking'); this.eyes = n === F ? 0 : 1; A.ui.talk(n, n === F ? '陆柏生' : '陆琴', [l], () => { S.mode = 'sport'; document.body.classList.remove('talking'); f(); }, () => A.snd.tick()); }
  tell(T) {
    const G = this.G, run = (L, then) => { let i = 0; const go = () => { if (this.A.on?.G !== G) return; if (i >= L.length) return then(); const [n, l] = L[i++]; this.line(n, l, go); }; go(); }, A = this.A, S = A.S;
    run(T.a, () => { S.mode = 'talk'; document.body.classList.add('talking'); this.eyes = T.who === F ? 0 : 1; this.asks = 1; A.ui.choose(T.who, T.who === F ? '陆柏生' : '陆琴', T.ask, T.o.map(q => q[0]), i => { S.mode = 'sport'; this.asks = 0; document.body.classList.remove('talking'); run([...T.o[i][1], ...T.tail || []], () => { this.eyes = null; G.over = 1; }); }); });
  }
  board() { return null; }
  things(dt) { this.gauge(null); this.see = damp(this.see, this.eyes === null || this.asks ? 0 : 1, 2.4, dt); this.side = damp(this.side || 0, this.eyes ? 1 : -1, 2.6, dt); const v = this.me.jv; v[14] = damp(v[14], this.eyes === null ? 0 : this.eyes ? -.2 : .2, 3, dt); v[7] = .03 + .02 * sin(this.t * .7); put(this.me, v); }
  view(o, up) { const X = this.X, Z = this.Z, k = this.see, s = this.side, u = o.st === 'in' ? smooth(0, 2.1, o.t) : 1; return [V(lerp(X + lerp(2.2, 1.0, u), X + s * .5, k), lerp(lerp(2.0, 1.78, u), 1.5, k), lerp(lerp(-1.4, -2.75, u), -4.75, k)), V(lerp(X, X + s * .9, k), lerp(1.12, 1.2, k), Z), up ? lerp(64, 46, k) : lerp(42, 29, k)]; }
  won() { return true; }
  told(o) { const T = TALES[o.o.i], r = this.rec, A = this.A, first = !r.heard.includes(T.id); o.prize = 0; if (first) r.heard.push(T.id); r.last = o.o.i + 1; this.save(); A.walk.jobs.quests?.played?.('tale', r.heard.length); if (first) A.walk.fx?.('luck'); o.o.i = TALES.indexOf(this.next()); return first ? T.end : pick(['You\'ve heard it before. It\'s better when you know what\'s coming.', 'Old Ye fills your cup. She\'s heard it nine hundred times, and she still stops pouring at the good part.']); }
  leave() { this.eyes = null; this.voices?.()?.hush?.('ui'); const u = this.A.ui; if (u.next || u.opts) { u.next = u.opts = null; u.show('talk', false); } return super.leave(); }
}

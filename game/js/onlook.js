// The city notices what's going on in it. People stop for a song, look up at fireworks, and run for a doorway when it rains, and whoever's selling something tells you so.
import { ACTS, motion, act } from './acts.js';
import { CITY } from './where.js';

const hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0];
const EAT = {
  taipei: ['Hot! Careful, it\'s hot! Who\'s next?', 'Last ten! I say that every night. Tonight it\'s true.', 'You, in the jacket! You look hungry!', 'Two for the price of two! I\'m an honest man!', 'Scallion pancakes! Egg, no egg, I don\'t judge!'],
  seoul: ['Fish cakes! The broth\'s free, sit down!', 'Rice cakes! They\'re spicy! Don\'t cry on my counter!', 'Get warm! Everybody gets warm here!', 'You came back! ...You didn\'t? Sit down anyway!', 'Sweet pancakes! Don\'t bite it yet! He bit it.'],
  shanghai: ['Pan-fried buns! Eight in a box!', 'Mind the soup, it squirts! Look at his shirt!', 'Crispy on the bottom! Who wants the last tray?', 'Eat it now! It\'s no good on the train!', 'Sweet potatoes! Hot ones! Put one in your pocket!'],
}[CITY];
const CALL = {
  xcart: EAT, xdine: EAT, xlotto: ['Somebody\'s going to win! It\'s never me!', 'Scratch one! What else are you doing with it?', 'A man won here in March! He never came back to say thank you!'], xblanket: ['Three for a hundred! Four for a hundred and thirty!', 'Look all you want! Looking\'s free!', 'If you see the police, whistle!'],
  xcups: ['One ball! Three cups! Even my mother can do it!', 'Double your money! Who\'s got good eyes?', 'You, my friend! You\'ve got lucky ears!'], xpunch: ['Three goes! Come and hit something that deserves it!', 'Bad day at work? Come here!', 'Nine hundred and you\'re on the board!'], xarm: ['Who\'s next? Come on, who\'s got an arm?', 'You! Sit down! It only hurts for a week!'],
  xsky: ['Rockets! Fountains! Nothing under a hundred!', 'Light it and walk away! Don\'t run! ...All right, run!'], xkick: ['We need one more! Can you kick?', 'Come on! It\'s good for the knees!'], xdance: ['Back row, wake up! And one, and two!', 'Join in! Nobody\'s looking! ...Everybody\'s looking!'],
};
/** what makes people stop, how far off they'll stop, and how likely it is */
const SHOW = { xbusker: [10, .7], xcups: [7.5, .65], xpunch: [8, .6], xdance: [12, .5], xkick: [9, .55], xarm: [8, .6], xsky: [10, .5] };
// an arm over your head, for all the good it does; and a head tipped back, with a mouth open
ACTS.cover = motion(1.2, [[0, { d: -2.75, de: -1.55, do: .15, o: -.35, oe: -1.1, oo: .05, b: .2, n: .22 }], [.5, { d: -2.7, de: -1.6, do: .18, o: -.4, oe: -1.15, oo: .05, b: .23, n: .25 }], [1, { d: -2.75, de: -1.55, do: .15, o: -.35, oe: -1.1, oo: .05, b: .2, n: .22 }]], { loop: 1 });
ACTS.skyward = motion(4, [[0, { n: -.62, b: -.06, oe: -.2, de: -.2 }], [.5, { n: -.68, b: -.08, oe: -.2, de: -.2, t: .15 }], [1, { n: -.62, b: -.06, oe: -.2, de: -.2 }]], { loop: 1 });
export class Onlook {
  constructor(s) { this.s = s; this.t = 2; this.ct = 7; this.last = []; }
  step(dt, f) {
    const S = this.s, C = S.crowd, clk = C.clk || 0; if ((this.t -= dt) < 0) { this.t = .8; this.stop(clk, f); } if ((this.ct -= dt) < 0) { this.ct = this.call(f) ? rnd(9, 17) : 2; }
  }
  /** passers-by slow down, look, and stay a while */
  stop(clk) {
    const S = this.s, L = []; for (const R of S.inner.live) { const q = SHOW[R.key]; if (q) L.push([R.cx - R.nx * R.D * .6, R.cz - R.nz * R.D * .6, q]); } const F = S.fire, up = F && (F.up.length || F.end > F.t + .4); if (up) this.sky = clk + 4; if (!L.length && !(this.sky > clk)) return;
    let n = 0; for (const p of S.crowd.p) if (p.wat) n++; for (const p of S.crowd.p) {
      if (p.wat || p.jog || p.mk || p.cr || p.kn || p.lead || p.hd || !p.ready || p.on > 1 || p.done > clk || n > 16) continue; if (this.sky > clk && p.vis && Math.random() < .16) { p.wat = { up: 1, t: clk + rnd(5, 13) }; p.done = p.wat.t + 30; n++; continue; }
      for (const [x, z, [r, k]] of L) { const d = hyp(p.x - x, p.z - z); if (d < r && d > 2.2) { p.done = clk + 45; if (Math.random() < k) { p.wat = { x, z, t: clk + rnd(14, 38), c: 1 }; n++; } break; } }
    }
  }
  /** somebody behind a stall wants you to know about it */
  call(f) {
    const S = this.s; if (S.S.mode !== 'ride' || !S.S.foot || f.in || S.says.length > 1 || S.talkers.busy()) return 0; const L = S.inner.live ? [...S.inner.live].filter(R => CALL[R.key] && R.built?.keep && hyp(R.built.keep.x - f.x, R.built.keep.z - f.z) < 15 && hyp(R.built.keep.x - f.x, R.built.keep.z - f.z) > 2.6) : []; if (!L.length) return 0; const R = pick(L), K = R.built.keep, l = CALL[R.key].filter(t => !this.last.includes(t)), t = pick(l.length ? l : CALL[R.key]); this.last = [...this.last, t].slice(-12); S.shout(() => [K.x, R.fy + 2.0 * (K.look?.h || 1), K.z], t, 20); if (K.m) act(K.m, Math.random() < .6 ? 'wave' : 'say2'); return 1;
  }
}

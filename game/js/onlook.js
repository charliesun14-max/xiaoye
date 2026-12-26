// The city notices what's going on in it. People stop for a song, look up at fireworks, and run for a doorway when it rains, and whoever's selling something tells you so.
import { matAt } from './birdplan.js';
import { ACTS, motion, act } from './acts.js';
import { CITY } from './where.js';
import { clearAt } from './actors.js';
import { kerbAt } from './plan.js';
import { NIGHTLY, sunUp } from './passing.js';
import { CRIES } from './markettext.js';

const hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0];
const EAT = {
  taipei: ['Hot! Careful, it\'s hot! Who\'s next?', 'Last ten! I say that every night. Tonight it\'s true.', 'You, in the jacket! You look hungry!', 'Two for the price of two! I\'m an honest man!', 'Scallion pancakes! Egg, no egg, I don\'t judge!'],
  seoul: ['Fish cakes! The broth\'s free, sit down!', 'Rice cakes! They\'re spicy! Don\'t cry on my counter!', 'Get warm! Everybody gets warm here!', 'You came back! ...You didn\'t? Sit down anyway!', 'Sweet pancakes! Don\'t bite it yet! He bit it.'],
  shanghai: ['Pan-fried buns! Eight in a box!', 'Mind the soup, it squirts! Look at his shirt!', 'Crispy on the bottom! Who wants the last tray?', 'Eat it now! It\'s no good on the train!', 'Sweet potatoes! Hot ones! Put one in your pocket!'],
}[CITY];
const CALL = { ...CRIES,
  xcart: EAT, xdine: EAT, xlotto: ['Somebody\'s going to win! It\'s never me!', 'Scratch one! What else are you doing with it?', 'A man won here in March! He never came back to say thank you!'], xblanket: ['Three for a hundred! Four for a hundred and thirty!', 'Look all you want! Looking\'s free!', 'If you see the police, whistle!'],
  xcups: ['One ball! Three cups! Even my mother can do it!', 'Double your money! Who\'s got good eyes?', 'You, my friend! You\'ve got lucky ears!'], xpaint: ['Free wall! Paint\'s free! Opinions are free, too!', 'Who wants a can? Nobody\'s bad at it for the first five minutes!', 'Mind the ladder! Mind the paint! Mind me!'], xjets: ['Mind the orange line! It means something!', 'Towels! Dry ones! Nearly dry!', 'Next song in a minute! Stand back, or don\'t!'], xbird: ['One more! We need one more!', 'Free court! Rackets are on the wall!', 'You! You\'ve got good arms! Come here!'], xkart: ['Six karts! One line! Who\'s first?', 'Three laps! One yellow kart, still free!', 'Put your phone down and drive something!'], xkite: ['Kites! They fly, or you get your money back!', 'Look up! No, higher!', 'Wind\'s good! Wind\'s free! Kites!'], xskate: ['Bend your knees! I said BEND them!', 'Who\'s next? Helmet! No, on your head!', 'That was nearly something! Again!'], xclimb: ['Clipped in? Then go! Go!', 'Feet! Use your feet!', 'Next one\'s at your left hand! Your other left!'], xpunch: ['Three goes! Come and hit something that deserves it!', 'Bad day at work? Come here!', 'Nine hundred and you\'re on the board!'], xarm: ['Who\'s next? Come on, who\'s got an arm?', 'You! Sit down! It only hurts for a week!'],
  xsky: ['Rockets! Fountains! Nothing under a hundred!', 'Light it and walk away! Don\'t run! ...All right, run!'], xkick: ['We need one more! Can you kick?', 'Come on! It\'s good for the knees!'], xdance: ['Back row, wake up! And one, and two!', 'Join in! Nobody\'s looking! ...Everybody\'s looking!'],
};
/** what makes people stop, how far off they'll stop, and how likely it is */
const SHOW = { xkite: [12, .8], xbusker: [12, .9], xcups: [9, .85], xpunch: [9, .8], xclimb: [12, .75], xskate: [12, .75], xdance: [14, .7], xkick: [11, .75], xarm: [9, .8], xsky: [12, .7] };
// an arm over your head, for all the good it does; and a head tipped back, with a mouth open
ACTS.cover = motion(1.2, [[0, { d: -2.75, de: -1.55, do: .15, o: -.35, oe: -1.1, oo: .05, b: .2, n: .22 }], [.5, { d: -2.7, de: -1.6, do: .18, o: -.4, oe: -1.15, oo: .05, b: .23, n: .25 }], [1, { d: -2.75, de: -1.55, do: .15, o: -.35, oe: -1.1, oo: .05, b: .2, n: .22 }]], { loop: 1 });
ACTS.skyward = motion(4, [[0, { n: -.62, b: -.06, oe: -.2, de: -.2 }], [.5, { n: -.68, b: -.08, oe: -.2, de: -.2, t: .15 }], [1, { n: -.62, b: -.06, oe: -.2, de: -.2 }]], { loop: 1 });
export class Onlook {
  constructor(s) { this.s = s; this.t = 2; this.ct = 7; this.last = []; }
  step(dt, f) {
    const S = this.s, C = S.crowd, clk = C.clk || 0; if ((this.t -= dt) < 0) { this.t = .8; this.stop(clk, f); if (!f.in || f.in.street || f.in.open) this.stroll(f, clk); } if ((this.ct -= dt) < 0) { this.ct = this.call(f) ? rnd(9, 17) : 2; }
  }
  /** passers-by slow down, look, and stay a while */
  stop(clk) {
    const S = this.s, L = []; for (const R of S.inner.live) { const q = SHOW[R.key]; if (q) L.push([R.cx - R.nx * R.D * .6, R.cz - R.nz * R.D * .6, q, R]); } const F = S.fire, up = F && (F.up.length || F.end > F.t + 5 /* the smoke hangs on for longer than anybody looks at it */); if (up) this.sky = clk + 4; if (!L.length && !(this.sky > clk)) return;
    let n = 0; for (const p of S.crowd.p) if (p.wat) n++; for (const p of S.crowd.p) {
      if (p.wat || p.jog || p.mk || p.cr || p.kn || p.lead || p.hd || !p.ready || p.on > 1 || p.done > clk || n > 16) continue; if (this.sky > clk && p.vis && Math.random() < .16) { p.wat = { up: 1, t: clk + rnd(5, 13) }; p.done = p.wat.t + 30; n++; continue; }
      for (const [x, z, [r, k], R] of L) { const d = hyp(p.x - x, p.z - z); if (d < r + 7 && d > 2.2) { p.done = clk + 40; if (Math.random() < k) { const g = this.stand(R, p); if (!g) break; p.wat = { x, z, t: clk + rnd(26, 70), c: 1, gx: g[0], gz: g[1] }; n++; } break; } }
    }
  }
  /** squares and the river walk have no pavement for anybody to walk along, so somebody comes by in front of the show: from out of sight, along a line that's clear, and on again */
  stroll(f, clk) {
    const S = this.s, P = S.crowd.p; let R = null, bd = 34; for (const q of S.inner.live) if (SHOW[q.key]) { const d = hyp(q.cx - f.x, q.cz - f.z); if (d < bd) { bd = d; R = q; } } if (!R) return; let n = 0; for (const p of P) if (!p.mk && !p.jog && p.ready && p.on <= 1 && hyp(p.x - R.cx, p.z - R.cz) < 26) n++; if (n > 7) return;
    const hz = Math.abs(R.nx) < .5 ? 1 : 0, s = hz ? Math.sign(R.nz) : Math.sign(R.nx), o = R.D * .5 + rnd(2.4, 5), c = (hz ? R.cz : R.cx) + s * (o - R.D * .5), m = hz ? R.cx : R.cz, ok = t => { const x = hz ? t : c, z = hz ? c : t; return kerbAt(x, z) > .05 && clearAt(x, z, .45) && !matAt(CITY, x, z, .6); }; if (!ok(m)) return; let a = m, b = m; while (m - a < 34 && ok(a - .8)) a -= .8; while (b - m < 34 && ok(b + .8)) b += .8; if (b - a < 12) return;
    const e = Math.random() < .5 ? a : b, x = hz ? e : c, z = hz ? c : e, C = S.cam, D = C.getWorldDirection(this.dv ||= C.position.clone()), dx = x - C.position.x, dz = z - C.position.z, l = hyp(dx, dz) || 1; if (l < 12 || l < 30 && (dx * D.x + dz * D.z) / l > .35) return;
    const p = P.find(p => !p.mk && !p.jog && !p.cr && !p.lead && !p.kn && !p.wat && !p.hd && p.on <= 1 && !p.vis && (!p.ready || hyp(p.x - f.x, p.z - f.z) > 48)); if (!p) return; Object.assign(p, { hz, a, b, c, t: e, d: e === a ? 1 : -1, ox: 0, oz: 0, ready: 1, out: 0, hd: 0, x, z, yaw: hz ? (e === a ? Math.PI / 2 : -Math.PI / 2) : e === a ? 0 : Math.PI, done: 0 });
  }
  /** a free place in the half circle in front, with pavement all the way there */
  stand(R, p) {
    const T = this.s.crowd.p.filter(q => q.wat?.gx !== undefined), h = Math.atan2(R.nx, R.nz), x0 = R.cx - R.nx * R.D * .5, z0 = R.cz - R.nz * R.D * .5; for (let i = 0; i < 7; i++) { const a = h + rnd(-1.25, 1.25), r = R.D / 2 + Math.abs(Math.sin(a - h)) * Math.max(0, (R.w - R.D) / 2) + rnd(.7, 2), x = x0 + Math.sin(a) * r, z = z0 + Math.cos(a) * r; if (T.some(q => hyp(q.wat.gx - x, q.wat.gz - z) < .75) || !clearAt(x, z, .35)) continue; let ok = 1; for (let k = 1; k < 9 && ok; k++) { const u = k / 9, X = p.x + (x - p.x) * u, Z = p.z + (z - p.z) * u; if (kerbAt(X, Z) < .05 || !clearAt(X, Z, .3)) ok = 0; } if (ok) return [x, z]; } return null;
  }
  /** somebody behind a stall wants you to know about it */
  call(f) {
    const S = this.s; if (S.S.mode !== 'ride' || !S.S.foot || f.in || S.says.length > 1 || S.talkers.busy()) return 0; const L = S.inner.live ? [...S.inner.live].filter(R => CALL[R.key] && R.built?.keep && hyp(R.built.keep.x - f.x, R.built.keep.z - f.z) < 15 && hyp(R.built.keep.x - f.x, R.built.keep.z - f.z) > 2.6) : []; if (!L.length) return 0; const R = pick(L), K = R.built.keep, C = CALL[R.key].filter(t => !(sunUp(S.env.hour) && NIGHTLY.test(t))), l = C.filter(t => !this.last.includes(t)), t = pick(l.length ? l : C); if (!t) return 0; this.last = [...this.last, t].slice(-12); S.shout(() => [K.x, R.fy + 2.0 * (K.look?.h || 1), K.z], t, 20); if (K.m) act(K.m, Math.random() < .6 ? 'wave' : 'say2'); return 1;
  }
}

// The sounds of the things themselves, recorded, in place of the ones audio.js makes: engines, tires, thunder, rain and wind, waves, a crowd, a fist, a crash.
// audio.js still decides when and how loud, and nothing that calls it has to know. Whatever isn't loaded yet, or can't be had, sounds the way it did before.
//   new Foley(sound, where)   where(): { car, key } whether you're at the wheel, and the key of the room you're in
// A loop is a recording that goes round without a seam. LOOP says how long one round is (tools/takes/more.py prints it)
import { takes } from './takes.js';
const LOOP = { engine: 4, truck: 2.92, squeal: 2.4, rain: 9, wind: 9.5, waves: 14, diners: 11 }, { min, max, random } = Math, rnd = (a, b) => a + random() * (b - a), clamp = (x, a, b) => max(a, min(b, x));
const EAT = /noodle|hotpot|break|sushi|dumpl|cook|dine|dining|bbq|grill|canteen|diner|xtwo|xline|izak|krbbq|kitchen|foodc|mess|cafe|tea/;
export class Foley {
  constructor(snd, where) {
    this.s = snd; this.where = where; this.L = {}; const w = (n, f) => { const was = snd[n]?.bind(snd); if (was) snd[n] = (...a) => { if (!snd.ok || !takes.c) return was(...a); return f(was, ...a); }; };
    // a blow: the smack of it recorded, the weight of it as before
    w('thud', (was, v = .3) => { const hard = v >= .36 && takes.play('punch', { v: min(1.3, v * 1.1), rate: rnd(.78, .98) / (1 + max(0, v - .8) * .25) }); if (v >= 1) takes.play('fall', { v: .22 * v, rate: rnd(.9, 1.1), cut: 2600 }); was(hard ? v * .55 : v); });
    w('hit', (was, k = 4) => { const v = clamp(k * .07, .15, .8), a = this.where?.().car ? takes.play('crash', { v: v * 1.2, rate: rnd(.8, 1.05) }) && (v < .45 || takes.play('fall', { v: v * .3, rate: rnd(1.1, 1.4) }), 1) : takes.play('knock', { v: v * .8, rate: rnd(.8, 1.05) }) && takes.play('punch', { v: v * 1.2, rate: rnd(.8, 1) }); was(a ? k * .5 : k); });
    w('boom', (was, v = 1) => { const a = v >= .02 && takes.play('blast', { v: min(1.3, v * 1.2), rate: rnd(.85, 1.05) }); if (a && v > .4) takes.play('fall', { v: v * .4, rate: .8, at: snd.c.currentTime + .12 }); was(a ? v * .6 : v); });
    w('thunder', (was, v = 1, D = 300) => { if (v < .03) return; const near = clamp(1 - D / 420, 0, 1), t = snd.c.currentTime; if (near > .25) takes.play('crack', { to: snd.rev, v: near * v * .9, rate: rnd(.85, 1.1), at: t }); const a = takes.play('thunder', { to: snd.amb, v: v * (.32 + near * .6), rate: rnd(.82, 1.05), at: t + (near > .25 ? .12 : 0), cut: 500 + near * 5000 }); was(a ? v * .4 : v, D); });
    w('cheer', was => { if (takes.play('cheer', { v: rnd(.45, .6), rate: rnd(.94, 1.06), long: rnd(3.4, 5.5) })) takes.play('clap', { v: .28, rate: rnd(.95, 1.05), at: snd.c.currentTime + .5, long: 4 }); else was(); });
    w('squeal', (was, v = .4) => { takes.play('squeal', { v: v * .8, rate: rnd(.85, 1.1), long: rnd(.7, 1.1) }) || was(v); });
    w('horn', (was, own, dist = 0) => { const r = own ? 1.12 : [.84, .92, 1, 1.09][random() * 4 | 0]; if (takes.play('honk', { v: (own ? .5 : .62) / (1 + dist * .08), rate: r })) { if (!own && random() < .4) takes.play('honk', { v: .55 / (1 + dist * .08), rate: r * .92, at: snd.c.currentTime + .42 }); } else was(own, dist); });
    w('splash', (was, v = .6) => { const a = v > .1 && takes.play('plunge', { v: min(1, v), rate: rnd(1.25, 1.4) - min(1, v) * .35 }); was(a ? v * .35 : v); });
    const frame = snd.frame.bind(snd); snd.frame = q => { frame(q); if (snd.ok && takes.c) this.after(q); };
  }
  /** a loop, once its recording is in: { g, r, f } how loud, how fast, how dull */
  loop(n, to, f = 16000) { let q = this.L[n]; if (q || !takes.b[n]) return q; const c = this.s.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = takes.b[n]; s.loop = true; const a = min(.1, max(0, s.buffer.duration - LOOP[n])); s.loopStart = a; s.loopEnd = a + LOOP[n]; b.type = 'lowpass'; b.frequency.value = f; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(to); s.start(0, a + random() * LOOP[n] * .9); return this.L[n] = { g: g.gain, r: s.playbackRate, f: b.frequency, v: 0 }; }
  /** how loud a loop is now. It's only made when it's first wanted */
  to(n, v, dest, k = .3) { if (v < .002 && !this.L[n]) return null; const q = this.loop(n, dest); if (!q) return null; if (Math.abs(v - q.v) > .001 || !v && q.v) { q.v = v; q.g.setTargetAtTime(v, this.s.c.currentTime, k); } return q; }
  after(q) {
    const s = this.s, t = s.c.currentTime, set = (p, v, k) => p.setTargetAtTime(v, t, k), Q = q.car?.q, sp = Math.abs(q.v || 0);
    // the engine: a recorded one, turning over as fast as the one in audio.js says. A little of the old one stays under it, for the load
    if (s.ef) { const air = Q?.med === 'air', big = Q && (Q.med === 'water' || Q.eng >= 1.3), n = big ? 'truck' : 'engine', o = big ? 'engine' : 'truck', v = q.quiet || air ? 0 : s.eg * (Q ? 1.5 : 1.15), e = this.to(n, v, s.sfx, .1); this.to(o, 0, s.sfx, .1); if (e && !air) { set(e.r, clamp(s.ef / (big ? 40 : Q ? 60 : 74), .45, 2.4), .08); set(e.f, (Q ? 900 : 1500) + (q.gas > 0 ? 2600 : 0) + sp * 90, .12); set(s.eng.g.gain, v ? s.eg * .3 : 0, .1); } }
    const drift = this.to('squeal', q.drift ? .13 : 0, s.sfx, .05); if (drift) { set(drift.r, .8 + min(1, sp / 25) * .3, .1); set(s.skid.g, 0, .04); }
    // the weather
    const rain = this.to('rain', (q.rain || 0) * (q.cover ? .22 : .42), s.amb); if (rain) { set(rain.f, q.inside ? 900 : q.cover ? 2600 : 12000, .3); set(s.rainN.g, q.rain * .01, .12); set(s.rainL.g, q.rain * .08, .12); }
    const gale = q.quiet && q.menu ? 0 : q.gale || 0, w = this.to('wind', gale ** 1.4 * (q.inside ? .07 : .3), s.amb, .5); if (w) { set(w.f, q.inside ? 420 : 700 + gale * 3200, .5); set(w.r, .85 + gale * .25, .6); }
    if (gale > .45 && !q.inside && (this.gt || 0) < t) { this.gt = t + rnd(7, 20); takes.play('gust', { to: s.pn(rnd(-.8, .8), s.amb), v: gale * rnd(.3, .6), rate: rnd(.8, 1.15) }); }
    // the sea under a ship
    this.to('waves', (q.sea || 0) * (q.inside ? .3 : .55), s.amb, .8);
    // plates and forks, where people are eating
    this.to('diners', q.inside && EAT.test(this.where?.().key || '') ? .5 + min(1, q.market || 0) * .5 : 0, s.amb, .8);
  }
}

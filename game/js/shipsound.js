// What you hear and feel under your feet on the ship, all the time: her engines through the steel, the thrusters when she leaves a quay, the wind and the water when you're outside. It's made up here, from two low notes and some noise.
// Deck 1 is loud, the cabins only hum, and up at the rail the wind takes over.
import { clamp } from './core.js';

const OPEN = /^s_(prom|sun|sky|lido|top|heli|court|pentdeck|pentbow)$/, { min, abs, sin, random } = Math;
/** how much of the engines comes up through the floor, by deck */
const LOUD = [0, 1, .5, .3, .24, .2, .16, .13, .11, .1, .06, .06, .08, .06];

export class ShipSound {
  /** c: { snd, ship, S } */
  constructor(c) { Object.assign(this, c); this.n = null; this.t = 0; this.creak = 12; this.idle = 0; }
  make() {
    const s = this.snd, c = s.c, G = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, noise = (type, f, q, rate) => { const n = c.createBufferSource(); n.buffer = s.nb; n.loop = true; n.playbackRate.value = rate; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = G(0, s.amb); n.connect(b); b.connect(g); n.start(0, random()); return { s: n, b, g }; };
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 130; lp.Q.value = .8; const g = G(0, s.amb); lp.connect(g); const os = [1, 1.013, 1.5].map((k, i) => { const o = c.createOscillator(); o.type = i > 1 ? 'triangle' : 'sawtooth'; o.frequency.value = 36 * k; o.connect(G([.5, .42, .5][i], lp)); o.start(); return [o, k]; });
    return { lp, g, os, hiss: noise('bandpass', 210, .9, .5), roll: noise('lowpass', 105, 1.1, .4), wind: noise('bandpass', 430, .6, .6), wash: noise('bandpass', 980, .4, .8) };
  }
  drop() { const n = this.n; if (!n) return; this.n = null; for (const [o] of n.os) o.stop(); n.g.disconnect(); for (const k of ['hiss', 'roll', 'wind', 'wash']) { n[k].s.stop(); n[k].g.disconnect(); } }
  step(dt) {
    const s = this.snd, R = this.ship.here; if (!s.ok || s.c.state !== 'running') return; if (!R || R.key === 's_term' || R.key === 's_gang' || this.S.mode === 'title') { if (this.n && (this.idle += dt) > .6) this.quiet(); if (this.idle > 5) this.drop(); return; } this.idle = 0; this.t += dt; if ((this.q = (this.q || 0) - dt) > 0) return; this.q = .12;
    const n = this.n ||= this.make(), V = this.ship.voyage, t = s.c.currentTime, f = this.ship.foot, open = OPEN.test(R.key) || !!R.sky, d = clamp(R.deck | 0, 1, 13), v = clamp(abs(V.v) / 15, 0, 1), away = V.at !== 'dock', aft = clamp(1.25 - (-306 - f.z) / 260, .5, 1.25), set = (g, x, k = .5) => g.gain.setTargetAtTime(x, t, k), talk = this.S.mode === 'talk' ? .55 : 1;
    // the propellers turn faster, the note goes up a little and opens
    const w = 32 + v * 11 + (away ? 2 : 0); for (const [o, k] of n.os) o.frequency.setTargetAtTime(w * k, t, 2.5); n.lp.frequency.setTargetAtTime((d < 2 ? 260 : d < 5 ? 150 : 115) + v * 40, t, 1); const L = LOUD[d] * aft * (away ? .6 + .4 * v : .34) * (open ? .7 : 1) * talk; set(n.g, L * .34 * (.92 + .08 * sin(this.t * .9)), .8); set(n.hiss.g, L * (d < 2 ? .5 : .16), .8);
    // alongside, thrusters push her sideways: the whole ship shivers
    const push = V.at === 'cast' ? clamp(V.t / 3, 0, 1) : V.at === 'out' ? clamp((34 - V.t) / 8, 0, 1) : V.at === 'in' && V.t > 118 ? clamp((V.t - 118) / 6, 0, 1) : 0; set(n.roll.g, push * (d < 5 ? .5 : .24) * (.72 + .28 * sin(this.t * 23)) * talk, .06);
    set(n.wind.g, open ? (.012 + .075 * v * v) * (d > 10 ? 1.3 : .8) * (.75 + .25 * sin(this.t * .37) * sin(this.t * .83 + 1)) : 0, .7); set(n.wash.g, open ? v * (d < 5 ? .06 : d < 9 ? .035 : .014) * (.7 + .3 * sin(this.t * .6)) : 0, .9);
    // she gives a little on the swell, and the panels say so
    if (v > .4 && !open && (this.creak -= .12) < 0) { this.creak = 9 + random() * 22; const a = .018 * min(1, 5 / d + .4), k = 95 + random() * 60, to = s.pn(random() * 1.4 - .7, s.sfx); s.osc('sawtooth', k, t, .5 + random() * .6, a, to, { to: k * (.8 + random() * .35), a: .12, d: .5, s: .4, r: .3, cut: 620 }); if (random() < .4) s.noise(t + .3, .16, a * 1.2, 'bandpass', 1500, 6, to); }
  }
  quiet() { const n = this.n, t = this.snd.c.currentTime; for (const g of [n.g, n.hiss.g, n.roll.g, n.wind.g, n.wash.g]) g.gain.setTargetAtTime(0, t, .3); }
}

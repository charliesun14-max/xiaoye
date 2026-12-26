// Races without a picture: node tools/kart.mjs [races]. Somebody at the wheel who never slides, somebody who does, and the five others at each level.
import { SITES } from '../game/js/kartplan.js';
import { Track, Kart, Race, TOP } from '../game/js/kartrace.js';
export function field(T, lvl, spread = .05) { T.karts = Array.from({ length: 6 }, (_, i) => new Kart(i, T)); T.karts.forEach((k, i) => { k.skill = i ? lvl - (5 - i) / 4 * spread : .95; k.bias = i ? (i % 3 - 1) * .5 : 0; const [x, z, h] = T.slot(i ? i - 1 : 5); k.set(x, z, h, T.i0 - 10); }); return T.karts; }
const N = +process.argv[2] || 12, dt = 1 / 60;
for (const [city, site] of Object.entries(SITES)) {
  for (const how of ['plain', 'slides']) { const out = [];
    for (const lvl of [.86, .92, .98, 1.04]) { const P = [], L = [], W = {}, best = []; let len = 0;
      for (let r = 0; r < N; r++) { const ev = {}, T = new Track(site, (k, q) => { if (q.n === 0) ev[k] = (ev[k] || 0) + 1; }), K = field(T, lvl), me = K[0], R = new Race(T, { mode: 'race', laps: site.laps, on: () => { } }); R.start(); me.slack = 0; let n = 0; while (me.mode !== 'cool' && n++ < 60 * 240) { const c = T.think(me, dt, 0); if (how === 'plain') { c.slide = false; } R.step(dt, R.st === 'lights' ? { x: 0, gas: 0, brake: 0 } : c); } P.push(me.place); L.push(me.best || 0); best.push(Math.min(...K.slice(1).map(k => k.best || 99))); len += R.t; for (const k in ev) W[k] = (W[k] || 0) + ev[k] / N; }
      out.push(`${lvl}: place ${(P.reduce((a, b) => a + b) / N).toFixed(1)}  you ${(L.reduce((a, b) => a + b) / N).toFixed(2)}  best of them ${(best.reduce((a, b) => a + b) / N).toFixed(2)}  race ${(len / N).toFixed(0)} s  walls ${(W.wall || 0).toFixed(1)} bumps ${((W.bump || 0) + (W.bumped || 0)).toFixed(1)} boosts ${(W.boost || 0).toFixed(1)} jumps ${(W.land || 0).toFixed(1)}`); }
    console.log(`${city}, ${how}\n  ${out.join('\n  ')}`); } }

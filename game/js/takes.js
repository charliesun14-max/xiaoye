// Real recordings, for the things a computer never gets right: a shoe on a pavement, a door, a cough, a laugh, a dog, a motorbike going by, the river against the wall.
// They're fetched once the sound is on, a few at a time. Until one is here, or if it can't be had, whatever made that sound before still makes it.
//   takes.play('hard', { to, v, rate, at })   plays one of hard1, hard2, hard3... never the same one twice running. False if there isn't one yet
//   takes.cry('cough', voice)                 { d, m, sr } for voices.js, or null
// Who recorded them: snd/CREDITS.txt. How they were made ready: tools/takes/make.py
import { CARE } from './lean.js';
const HAVE = { engine: 0, truck: 0, rain: 0, punch: 3, thunder: 2, crack: 0, hard: 3, wood: 2, metal: 3, grit: 4, wet: 3, door: 2, shopdoor: 2, steeldoor: 2, slam: 0, river: 4, glass: 3, cough_m: 0, cough_f: 0, sneeze_m: 0, sneeze_f: 0, laugh_m: 3, laugh_f: 0, dog: 2, cat: 2, car: 0, bike: 0, drip: 0, tap: 0, sew: 0, typing: 0, slurp: 0, baby: 0, knock: 3, fall: 2, hurt_m: 8, die_m: 6, hurt_f: 3, die_f: 2, crash: 3, honk: 0, squeal: 0, cheer: 0, clap: 0, plunge: 0, blast: 0, wind: 0, gust: 0, waves: 0, diners: 0 };
if (CARE) { HAVE.river = 2; delete HAVE.clap; delete HAVE.gust; } if (CARE > 1) { HAVE.laugh_m = HAVE.thunder = 1; delete HAVE.baby; delete HAVE.diners; } // a phone that's short of memory: a decoded recording is much bigger than its file
const rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
class Takes {
  constructor() { this.b = {}; this.last = {}; this.off = typeof fetch === 'undefined' || typeof document === 'undefined'; }
  /** snd: the game's Sound, once it has started */
  async start(snd) {
    if (this.c || this.off) return; this.c = snd.c; this.snd = snd; // kept at the rate they were recorded at, which is a third smaller than the sound card's
    let C = snd.c; try { C = new (globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext)(1, 1, 32000); } catch { /* the usual one, then */ }
    const L = []; for (const k in HAVE) if (HAVE[k]) for (let i = 1; i <= HAVE[k]; i++) L.push(k + i); else L.push(k); let bad = 0;
    const next = async () => { while (L.length && bad < 6) { const k = L.shift(); try { const r = await fetch(new URL(`../snd/${k}.mp3`, import.meta.url)); if (!r.ok) throw 0; const a = await r.arrayBuffer(); this.b[k] = await new Promise((y, n) => { const p = C.decodeAudioData(a, y, n); p?.then?.(y, n); }); } catch { bad++; } } }; await Promise.all([next(), next(), next()]); this.done = 1;
  }
  pick(k) { const n = HAVE[k]; if (n === undefined) return this.b[k]; if (!n) return this.b[k]; let i = 1 + Math.random() * n | 0; if (n > 1 && i === this.last[k]) i = i % n + 1; this.last[k] = i; return this.b[k + i]; }
  /** v: how loud, 1 is as loud as somebody talking to you. rate: higher and quicker. at: when. loop, for: how long */
  play(k, { to, v = .5, rate = 1, at = 0, cut = 0, long = 0 } = {}) {
    const b = this.pick(k); if (!b) return false; const c = this.c, s = c.createBufferSource(), g = c.createGain(), t = at || c.currentTime; s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; let f = null; if (cut) { f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; s.connect(f); f.connect(g); } else s.connect(g); g.connect(to || this.snd.sfx); s.start(t); if (!long) s.stop(t + b.duration / rate + .05); else { s.stop(t + long); g.gain.setTargetAtTime(0, t + long * .7, long * .1); } s.onended = () => { s.disconnect(); f?.disconnect(); g.disconnect(); }; return true;
  }
  /** somebody's own cough: a big man's is lower than a girl's */
  cry(k, v) {
    const f = /kid|girl|woman|aunt|granny/.test(v.kind) || v.f > 165, ow = k === 'ow' || k === 'uh', n = ow || k === 'die' ? (ow ? 'hurt_' : 'die_') + (f ? 'f' : 'm') : k === 'cough' ? f ? 'cough_f' : 'cough_m' : k === 'sneeze' ? f ? 'sneeze_f' : 'sneeze_m' : k === 'laugh' ? f ? 'laugh_f' : 'laugh_m' : k === 'giggle' && f ? 'laugh_f' : null, b = n && (ow ? this.b[n + (1 + ((v.seed >>> 4) + (Math.random() * 3 | 0)) % HAVE[n])] : this.pick(n)); if (!b) return null; // everybody has three or so of their own to cry out with
   
    const rate = Math.max(.86, Math.min(1.22, (v.f / (f ? 200 : 118)) ** .5 * (k === 'giggle' ? 1.12 : 1) * rnd(.97, 1.03))), a = b.getChannelData(0), N = a.length / rate | 0, d = new Float32Array(N), sr = b.sampleRate; for (let i = 0; i < N; i++) { const x = i * rate, j = x | 0; d[i] = (a[j] + ((a[j + 1] || 0) - a[j]) * (x - j)) * .8; }
    const H = sr / 200, m = new Float32Array(Math.ceil(N / H)); let o = 0; for (let i = 0; i < m.length; i++) { let e = 0; const s = i * H | 0, t = Math.min(N, s + H | 0); for (let j = s; j < t; j++) e += d[j] * d[j]; const x = Math.min(1, Math.sqrt(e / H) / .16); o += (x - o) * .4; m[i] = o; } return { d, m, sr };
  }
}
export const takes = new Takes();

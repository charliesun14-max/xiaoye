// The radio: real songs, and somebody who talks between them. audio.js asks tick() for music forty times a second and only makes its own if this can't.
// A song is one MP3 in snd/radio. The file stays packed, and only the next few seconds are ever unpacked: a whole song is fifty megabytes once it's open, eight seconds are two.
//   set(station, turned)   turned: somebody touched the dial
//   tick()                 true if the radio has this, false if there's nothing to be had and audio.js should play something itself
//   now                    [title, who made it], or null. onSong(title, who) after the dial's been touched
// The songs: songs.js, made by tools/takes/songs.py. What the hosts say: djtext.js
import { CITY } from './where.js';
import { SONGS } from './songs.js';
import { HOSTS, LEAD, SAY, LOCAL, SKY, BULLETIN } from './djtext.js';
import { voiceOf, sentences } from './voices.js';
import { talker } from './talking.js';
export const SPF = 1152, RATE = 32000, N = 240, PRE = 4, POST = 3, MIX = .012; // samples to a frame, frames to a slice, and a few more on each side so the slices meet
const KBPS = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], pick = l => l[Math.random() * l.length | 0];
/** where every frame of an MP3 starts, and where the last one ends */
export function frames(b) { const o = []; let i = 0; while (i + 4 < b.length) { if (b[i] !== 255 || (b[i + 1] & 254) !== 250) { i++; continue; } const k = KBPS[b[i + 2] >> 4], r = [44100, 48000, 32000][b[i + 2] >> 2 & 3]; if (!k || !r) { i++; continue; } const n = (144000 * k / r | 0) + (b[i + 2] >> 1 & 1); if (i + n > b.length) break; o.push(i); i += n; } o.push(i); return o; }
export class Radio {
  constructor(snd) { this.snd = snd; this.st = 9; this.box = new Map(); this.on = []; this.was = {}; this.bad = 0; this.read = new Set(); this.used = {}; this.off = typeof fetch === 'undefined' || typeof document === 'undefined'; this.now = null; this.turn = 0; }
  get c() { return this.snd.c; }
  // ---- the files
  get(name) {
    let p = this.box.get(name); if (p) return p; p = { name }; this.box.set(name, p);
    p.wait = (async () => { try { const r = await fetch(new URL(`../snd/radio/${name}.mp3`, import.meta.url)); if (!r.ok) throw 0; p.b = new Uint8Array(await r.arrayBuffer()); p.f = frames(p.b); p.n = p.f.length - 1; if (p.n < N) throw 0; this.bad = 0; } catch { p.no = 1; this.box.delete(name); if (++this.bad > 2) this.quit(); } return p; })(); return p;
  }
  keep(...names) { for (const k of this.box.keys()) if (!names.includes(k)) this.box.delete(k); }
  /** slice k of a song, unpacked */
  open(p, k) { const a = Math.max(0, k * N - PRE), z = Math.min(p.n, (k + 1) * N + POST), d = p.b.slice(p.f[a], p.f[z]).buffer; let C = this.C; if (!C) { try { C = new (globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext)(2, 1, RATE); } catch { C = this.c; } this.C = C; } return new Promise((y, n) => { const q = C.decodeAudioData(d, y, n); q?.then?.(y, n); }).then(b => ({ b, o: (k * N - a) * SPF / RATE, l: (Math.min(p.n, (k + 1) * N) - k * N) * SPF / RATE })); }
  // ---- the dial
  list(st) { return SONGS.filter(s => s[0] === st); }
  /** the songs can't be had, or can't be unpacked: the game's own tunes play instead. Turning the dial a minute later tries again */
  quit() { this.off = true; this.offAt = Date.now(); this.song = this.now = this.p = null; this.busy = 0; this.box.clear(); this.show(); }
  set(st, turned = 0) {
    if (st === this.st) return; if (this.off && Date.now() - this.offAt > 6e4) { this.off = false; this.bad = this.dud = 0; } const t = this.c.currentTime, W = this.was; if (this.song) W[this.st] = { l: this.l, i: this.i, k: this.k, at: Date.now() }; this.turn++; this.st = st; this.stop(.12); this.song = this.now = this.say = null; this.busy = 0; this.told = turned; this.show(); this.t = t + (turned ? .35 : .1); const L = this.list(st); if (!L.length || this.off) return;
    if (!this.out) { this.out = this.c.createGain(); this.out.connect(this.snd.tone); this.mic = this.c.createGain(); this.mic.gain.value = 1.15; this.mic.connect(this.snd.tone); }
    if (turned) this.snd.noise?.(t + .02, .4, .1, 'bandpass', 1500 + Math.random() * 1500, .5, this.snd.tone); // between two stations
    const w = W[st]; if (w) { this.l = w.l; this.i = w.i; const on = (Date.now() - w.at) / 1000; this.k = w.k + (on / (N * SPF / RATE) | 0); this.cue(this.k); } else { this.l = this.mix(L); this.i = 0; this.cue(-1); }
  }
  mix(L, last) { const l = L.slice(); for (let i = l.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } if (last && l[0] === last) l.push(l.shift()); return l; }
  /** k: which slice to come in on. -1: the station was on before you were, so somewhere in the middle */
  cue(k) { const s = this.song = this.l[this.i], T = this.turn, Q = this.q = (this.q || 0) + 1; this.ended = 0; this.say = null; this.p = null; this.k = Math.max(0, k); const p = this.get(s[1]); p.wait.then(() => { if (T !== this.turn || Q !== this.q) return; if (p.no) { if (!this.off) this.next(0); return; } const K = Math.ceil(p.n / N); if (k < 0) this.k = Math.random() * K * .55 | 0; else if (k >= K) return this.next(0); this.p = p; }); }
  next(k = 0) { this.i++; if (this.i >= this.l.length) { this.l = this.mix(this.l, this.song); this.i = 0; } this.cue(k); }
  /** beside the slider in Settings */
  show() { const e = document.getElementById('songIs'); if (e) e.textContent = this.now ? `(${this.now[0]}, ${this.now[1]})` : ''; }
  stop(d) { const t = this.c.currentTime; for (const q of this.on) { q.g.gain.cancelScheduledValues?.(t); q.g.gain.setTargetAtTime(0, t, d / 3); try { q.s.stop(t + d + .05); } catch { /* it had already stopped */ } } this.on = []; for (const j of this.say?.J || []) talker.drop(j.j); }
  put(b, o, l, t, to, mix) { const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.connect(g); g.connect(to); const q = { s, g }; g.gain.setValueAtTime(mix ? 0 : 1, t); if (mix) { g.gain.linearRampToValueAtTime(1, t + MIX); g.gain.setValueAtTime(1, t + l); g.gain.linearRampToValueAtTime(0, t + l + MIX); } s.start(t, o); s.stop(t + l + (mix ? MIX + .01 : .02)); s.onended = () => { s.disconnect(); g.disconnect(); this.on = this.on.filter(x => x !== q); }; this.on.push(q); return q; }
  tick() {
    if (this.off) return false; if (!this.song) return true; const now = this.c.currentTime; if (this.ended) return this.between(now), true; const p = this.p; if (!p || this.busy || this.t > now + 3) return true;
    const K = Math.ceil(p.n / N), k = this.k, T = this.turn, s = this.song; if (k >= K) { this.ended = Math.max(now, this.t); return true; }
    this.busy = 1; this.open(p, k).then(({ b, o, l }) => { if (T !== this.turn || this.song !== s) return; this.busy = 0; this.dud = 0; const t = Math.max(this.c.currentTime + .03, this.t); this.put(b, o, Math.min(l, b.duration - o - MIX), t, this.out, 1); this.t = t + l; this.k = k + 1; if (!this.now || this.now[0] !== s[2]) { this.now = [s[2], s[3]]; if (this.told) { this.told = 0; this.onSong?.(...this.now); } this.show(); } if (k + 1 >= K - 2 && !this.say) this.ready(); }, () => { if (T !== this.turn) return; this.busy = 0; this.dud = (this.dud || 0) + 1; if (this.dud > 3) this.quit(); else this.next(0); });
    return true;
  }
  // ---- the host
  /** the next song is fetched, and whoever's on tonight works out what to say before it */
  ready() { const n = this.i + 1 < this.l.length ? this.l[this.i + 1] : null; if (!n) { this.l = this.mix(this.l, this.song); this.i = -1; return this.ready(); } this.get(n[1]); this.keep(n[1], this.song[1]); const L = talker.off || !this.host() ? [] : this.words(n), [name, kind, o] = HOSTS[CITY]?.[this.st] || HOSTS.taipei[this.st], v = { ...voiceOf(name), ...o, kind }; this.say = { J: L.flatMap(s => sentences(s, 170)).map(q => ({ j: talker.ask(q.t, v, { mood: 0, up: 0, low: 0, sigh: 0, breath: 0 }, 5), gap: q.gap })) }; }
  host() { return this.talk !== false; }
  fresh(k, l) { const u = this.used[k] ||= []; if (u.length >= l.length) u.length = 0; let i; do i = Math.random() * l.length | 0; while (u.includes(i)); u.push(i); return l[i]; }
  words(n) {
    const T = n[2], A = n[3], st = this.st, out = [], news = this.snd.news?.() || [], key = [...news].reverse().find(k => BULLETIN[k] && !this.read.has(k)), sky = this.snd.sky?.() || {}, r = Math.random();
    if (key) { this.read.add(key); this.snd.aired?.(key); out.push(...BULLETIN[CITY === 'shanghai' && key === 'boat' ? 'boat2' : key]); } else if (r < .42) out.push(...this.fresh('s' + st, SAY[st])); else if (r < .6) out.push(this.fresh('l', LOCAL[CITY] || LOCAL.taipei)); else if (r < .72) { const w = sky.gale > .5 ? 'gale' : sky.rain > .35 ? 'rain' : sky.late ? 'late' : null; if (w) out.push(this.fresh(w, SKY[w])); }
    out.push(this.fresh('d' + st, LEAD[st]).replace(/\b[TA]\b(?!')/g, m => m === 'T' ? T : A)); return out;
  }
  between(now) {
    const S = this.say, J = S?.J || []; if (J.length && !S.set) { const wait = J.some(q => q.j.r === undefined); if (wait && now < this.ended + 5) return; S.set = 1; let t = Math.max(now + .05, this.ended - .6); for (const q of J) { const r = q.j.r; if (!r) { talker.drop(q.j); continue; } const c = this.c, b = c.createBuffer(1, r.d.length, r.sr); b.copyToChannel ? b.copyToChannel(r.d, 0) : b.getChannelData(0).set(r.d); this.put(b, 0, b.duration, t, this.mic, 0); t += b.duration + (q.gap || .2); } this.t = t + .15; }
    else if (!J.length) this.t = Math.max(now + .05, this.ended + .4); this.next(0);
  }
}

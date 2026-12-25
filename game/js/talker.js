// Where the talking is done: a second thread, so the picture never waits for a voice.
// The voices are RHVoice's (vendor/rhvoice), learned from recordings of four real people. Everybody in the game is one of the four with a throat, a pitch, a pace and a breath of their own.
//   in:  { id, t: the words, v: a voice from voices.js, how: { mood, low, up, sigh, breath } }   out: { id, d: samples, m: how far the mouth is open, 200 times a second, sr }
//   { more: 1 } brings in the other two voices. Until then the first two stand in for them.
// Tests use it without a thread: tools/quests/tts.mjs
const V = '../vendor/rhvoice/', clamp = (x, a, b) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2; export const SR = 24000;
const unpack = async t => { const s = atob(t), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); const b = new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = new DataView(b.buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), out = {}; let p = 4 + n;
  for (const [path, size, cut] of head) { if (!cut.length) { out[path] = b.subarray(p, p += size); continue; }
    const d = out[path] = new Uint8Array(size); let at = 0; for (const [s, k] of cut) { d.set(b.subarray(p, p += s - at), at); at = s + k * 4; } d.set(b.subarray(p, p += size - at), at); // what's around the numbers, then the numbers
    for (const [s, k, keep] of cut) for (let j = 3; j > 3 - keep; j--) { for (let i = 0; i < k; i++) d[s + i * 4 + j] = b[p + i]; p += k; } }
  return out; };
let E = null; const have = new Set();
async function add(names) { const got = await Promise.all(names.map(async n => unpack((await import(V + n + '.js')).default))); for (const o of got) for (const p in o) { const i = p.lastIndexOf('/'); E.FS.mkdirTree(p.slice(0, i)); E.FS.writeFile(p, o[p]); } E._xy_open(); names.forEach(n => have.add(n)); }
/** the engine and the first two people */
export async function open(first = ['bdl', 'clb']) { const [{ default: RH }, o] = await Promise.all([import(V + 'rhvoice.js'), import(V + 'english.js').then(q => unpack(q.default))]); E = await RH({ wasmBinary: o.wasm }); E.FS.mkdirTree('/c'); for (const p in o) if (p[0] === '/') { E.FS.mkdirTree(p.slice(0, p.lastIndexOf('/'))); E.FS.writeFile(p, o[p]); } await add(first); }
export const more = () => add(['alan', 'slt']);

// ---- the four: how high each talks (log hz), how big a throat next to a grown man's 1, how far each can be stretched before it stops sounding like anybody
const WHO = { bdl: [Math.log(122), 1, .87, 1.13], alan: [Math.log(118), 1, .97, 1.13], clb: [Math.log(176), 1.12, .87, 1.1], slt: [Math.log(178), 1.14, .85, 1.02] };
const MOOD = [[1, 1, 0, 0, 0], [1.05, 1.3, 1, .06, 0], [1.08, 1.35, 1.6, .3, 0], [.88, .7, -1, -.15, 4], [1.1, 1.5, 2.4, .1, 0]]; // pace, range, half tones, edge, breath
export const base = v => { const f = v.f * (.93 + .07 * (v.k || 1)) > 160 || /kid|girl|woman|aunt|granny/.test(v.kind || ''), h = v.seed >>> 3, k = v.k / (f ? 1.12 : 1), b = v.b || (f ? (h % 2 && k < 1.04 ? 'slt' : 'clb') : h % 2 && k > .965 ? 'alan' : 'bdl'); return have.has(b) ? b : f ? 'clb' : 'bdl'; };
/** what a line looks like on the page, and what somebody says out loud */
const CAPS = /\b[A-Z]{2,}\b/g, VOWEL = /[AEIOUY]/; const words = s => s.replace(/[\u3000-\u9fff\uac00-\ud7a3\uff00-\uffef]+/g, ' ').replace(/\s*[—–]\s*/g, ', ').replace(/(NT)?([$₩¥])\s?(\d[\d,]*(?:\.\d+)?)/g, (_, a, b, n) => `${n.replace(/,/g, '')} ${b === '₩' ? 'won' : b === '¥' ? 'yuan' : 'dollars'}`).replace(/(\d),(?=\d{3})/g, '$1').replace(/\b1 (dollar|yuan)s?\b/g, '1 $1').replace(/&/g, ' and ').replace(CAPS, w => w.length > 3 && VOWEL.test(w) || /^(A|I|NO|YOU|NOT|HIS|HER|MY|HE|SHE|IT|WE|ALL|OUT|AND|THE|ME|WHO|WHY|ONE|TWO|GO|GET|UP|DO|DID|IS|WAS|ARE|THAT|OFF|NOW|ANY|OLD|SAW|HAD|HAS|CAN|SO|IN|ON|OF|TO|HOW|OUR|HIM|LET|YES|ME|BE|BY|MY|AM)$/.test(w) ? w.toLowerCase() : w).replace(/\bms\.? /gi, 'mizz ').replace(/[^\w\s.,;:!?'%/+-]/g, ' ').replace(/\s+/g, ' ').trim();
let seed = 1; const noise = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed / 2147483648; };
/** a gentle hill or valley in the sound: hz, how wide, how many db */
function hill(d, f, q, db, shelf = 0) { if (Math.abs(db) < .4) return; const A = 10 ** (db / 40), w = TAU * Math.min(f, SR * .45) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q); let b0, b1, b2, a0, a1, a2; if (shelf) { const s = 2 * Math.sqrt(A) * al; b0 = A * (A + 1 + (A - 1) * c + s); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - s); a0 = A + 1 - (A - 1) * c + s; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - s; } else { b0 = 1 + al * A; b1 = a1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; } b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const x = d[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = y; } }
/** one sentence, as this person says it */
export function talk(text, v, how = {}) {
  const t = words(text); if (!/[A-Za-z0-9]/.test(t)) return { d: new Float32Array(240), m: new Float32Array(2), sr: SR };
  const n = base(v), [lf, k0, lo, hi] = WHO[n], M = MOOD[how.mood || 0], up = how.up ? 1 : 0, low = how.low ? 1 : 0, sigh = how.sigh ? 1 : 0; seed = (v.seed ^ t.length * 7919) | 1;
  const pace = (v.ra || 5.2) / 5.2, rate = clamp((pace < 1 ? 1 - (1 - pace) * .55 : 1 + (pace - 1) * .8) * M[0] * (sigh ? .88 : 1) * (up ? .96 : 1), .72, 1.4), k = clamp((1 + ((v.k || 1) / k0 - 1) * 1.6) * (1 - M[3] * .02), lo, hi), q = 1.466 / .534 / k, alpha = (q - 1) / (q + 1) - .466; // a smaller throat rings higher
  const shift = clamp(Math.log(v.f) - lf, -.48, .56) + (M[2] + up * 2.4) * .0578, range = clamp((v.mv || 3.6) / 3.8, .4, 1.9) * M[1] * (up ? 1.25 : 1) * (sigh ? .8 : 1);
  E._xy_set(range, shift, alpha, clamp((v.br || 0) - .08, 0, .5) * 16 + M[4] + low * 20, (v.ro || 0) * .9, (v.tr || 0) * 1.4 + (how.mood === 3 ? .4 : 0), low);
  const N = E.ccall('xy_say', 'number', ['string', 'string', 'number', 'number'], [t, n[0].toUpperCase() + n.slice(1), rate, 0]); if (N <= 0) return null; const p = E._xy_pcm() >> 1, a = E.HEAP16.subarray(p, p + N);
  let s = 0, e = N - 1; while (s < e && Math.abs(a[s]) < 90) s++; while (e > s && Math.abs(a[e]) < 90) e--; s = Math.max(0, s - 480); e = Math.min(N, e + 960); const lead = how.breath ? SR * .34 | 0 : 0, d = new Float32Array(lead + e - s); for (let i = s; i < e; i++) d[lead + i - s] = a[i] / 32768;
  // everybody's own color: where their voice rings, how much of it goes through the nose, how hard its edge is
  const ed = clamp((v.sh ?? .5) + M[3] + up * .25, 0, 1.2) - .5; hill(d, v.pk || 1500, 1.1, ((v.pg || .4) - .2) * 13); hill(d, 700 + ((v.seed >>> 7) % 1000) * 2.4, 1.3, ((v.seed >>> 17) % 100) / 9 - 7); hill(d, 950 * k, 1.6, -(v.na || 0) * 12); hill(d, 2300 * k, 2, (v.na || 0) * 9); hill(d, 2600, .7, ed * 12, 1); if (low) hill(d, 700, .7, -6);
  const ro = clamp((v.ro || 0) - .12, 0, .7); if (ro) { let g = 1, y = 0, to = 1, c = 0; for (let i = lead; i < d.length; i++) { if (--c < 0) { c = SR / (v.f * (.5 + .1 * noise())) | 0; to = 1 - ro * (.35 + .65 * Math.abs(noise())); } g += (to - g) * .02; y = d[i] * g; d[i] = y; } } // gravel: every other beat of the voice comes out weaker
  let pk = 0, en = 0, l = 1; for (const x of d) pk = Math.max(pk, Math.abs(x)); for (const x of d) if (Math.abs(x) > pk * .05) { en += x * x; l++; } const g = clamp(.115 * (up ? 1.35 : sigh ? .85 : 1) * (low ? .5 : 1) * (how.mood === 2 ? 1.15 : how.mood === 3 ? .88 : 1) / Math.sqrt(en / l + 1e-9), .01, 60);
  if (lead) { let b = 0, b2 = 0; for (let i = 0; i < lead; i++) { const w = Math.min(1, i / lead * 1.15), en = Math.sin(Math.PI * w) ** 1.5; b += (noise() - b) * .5; b2 += (b - b2) * .12; d[i] = (b - b2) * en * .035 * (how.breath || 1) * 2 / g; } }
  const m = new Float32Array(Math.ceil(d.length / 120)); let mo = 0; for (let i = 0; i < m.length; i++) { let e = 0; const o = i * 120; for (let j = o; j < o + 120 && j < d.length; j++) e += d[j] * d[j]; const x = o < lead ? .3 * Math.sin(Math.PI * o / lead) : clamp(Math.sqrt(e / 120) * g / .17, 0, 1); mo += (x - mo) * (x > mo ? .45 : .22); m[i] = mo; }
  for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * g * 1.05); for (let i = 0; i < 100 && i < d.length; i++) { d[i] *= i / 100; d[d.length - 1 - i] *= i / 100; } return { d, m, sr: SR };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  const up = open().then(() => postMessage({ up: 1 }), e => postMessage({ no: String(e) }));
  onmessage = async ({ data: q }) => { await up; if (q.more) { try { await more(); postMessage({ up: 2 }); } catch { /* two will do */ } return; } let r = null; try { r = talk(q.t, q.v, q.how); } catch { /* nothing comes out */ } r ? postMessage({ id: q.id, ...r }, [r.d.buffer, r.m.buffer]) : postMessage({ id: q.id }); };
}

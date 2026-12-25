// How people sound. Nobody says real words: you hear a voice murmuring through the line on the screen, with that line's own rhythm, pauses and tune.
// Each person has one voice, always the same: how high, how big a throat, how rough, how breathy, how fast, how much it moves up and down.
//   new Voices({ ui, snd, ... })   listens to ui.talk, ui.choose, ui.toast and what's said in the street. Call those with the speaker's name first and this does the rest
//   voiceOf(name, look)            the voice of somebody
//   render(voice, phrase)          one phrase as samples. No browser needed: tools/quests/voices.mjs measures them
//   voices.cry('ow', at, who)      somebody hurt, startled, or putting their back into it
import { clamp } from './core.js';
import { cries } from './acts.js';

export const SR = 16000; const F = 80, PI = Math.PI, TAU = PI * 2;
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 13; return h >>> 0; };

// ================= who sounds like what =================
// f: pitch. k: how small the throat is (a child 1.3, a big man .88). br: breath. ro: gravel. tr: an old person's shake. ra: syllables a second. mv: how far the tune moves, in half tones.
// cl: how clipped, each syllable on its own. fr: how much the ends of sentences crackle. na: through the nose. sh: how sharp the edge of the voice is, 0 soft to 1 hard. li: the tune they fall into. 0 falls, 1 level, 2 lifts at the end, 3 up and down
const KIND = {
  kid: { f: 285, k: 1.3, br: .12, ro: 0, tr: 0, ra: 5.6, mv: 6, na: .1, sh: .5 }, boy: { f: 172, k: 1.1, br: .12, ro: .08, tr: 0, ra: 6, mv: 4.5, na: .15, sh: .55 },
  girl: { f: 238, k: 1.2, br: .16, ro: 0, tr: 0, ra: 6, mv: 5.5, na: .1, sh: .5 }, woman: { f: 200, k: 1.15, br: .16, ro: .05, tr: 0, ra: 5.4, mv: 4.5, na: .1, sh: .5 }, aunt: { f: 186, k: 1.12, br: .1, ro: .2, tr: .06, ra: 5.6, mv: 5, na: .25, sh: .7 }, granny: { f: 178, k: 1.1, br: .26, ro: .32, tr: .5, ra: 4.3, mv: 4, na: .2, sh: .45 },
  lad: { f: 130, k: 1.02, br: .1, ro: .08, tr: 0, ra: 5.8, mv: 3.8, na: .12, sh: .55 }, man: { f: 112, k: .98, br: .1, ro: .16, tr: 0, ra: 5.2, mv: 3.2, na: .12, sh: .55 }, big: { f: 84, k: .885, br: .08, ro: .3, tr: 0, ra: 4.6, mv: 2.6, na: .05, sh: .6 }, old: { f: 124, k: .985, br: .24, ro: .45, tr: .42, ra: 4.3, mv: 3, na: .2, sh: .4 },
};
/** everybody the story leans on, by hand. The rest go by their name, their looks, and a number made from their name */
const CAST = {
  'You': ['lad', { f: 146, k: 1.05, br: .14, ro: .05, mv: 2.8, li: 0 }],
  'Auntie Lan': ['aunt', { f: 176, k: 1.08, br: .08, ro: .28, ra: 5.9, mv: 4.6, na: .2, li: 0 }], 'Grandmother Kuei': ['granny', { f: 158, k: 1.05, br: .3, ro: .5, tr: .55, ra: 3.6, mv: 2.6, li: 1 }], 'Uncle Nine': ['old', { f: 98, k: .95, br: .34, ro: .2, tr: .16, ra: 4, mv: 3.4, sh: .22, li: 2 }], 'Uncle Chief': ['big', { f: 94, k: .91, br: .04, ro: .6, cl: .6, ra: 4.7, mv: 3, sh: .85, li: 0 }], 'Inspector Gao': ['man', { f: 116, k: .96, br: .06, ro: .36, ra: 5.2, mv: 1.6, na: .3, sh: .8, cl: .75, li: 1 }],
  'Ah-Kun': ['boy', { f: 164, k: 1.08, br: .08, ro: .04, ra: 7, mv: 6, na: .22, sh: .6, li: 3 }], 'Swallow': ['woman', { f: 194, k: 1.14, br: .34, ro: .04, ra: 5.2, mv: 1.8, na: 0, sh: .25, cl: .1, fr: .5, li: 1 }], 'Hai': ['big', { f: 74, k: .85, br: .16, ro: .5, ra: 3.9, mv: 1.6, sh: .4, li: 0 }], 'Luo Jing': ['woman', { f: 212, k: 1.17, br: .08, ro: .1, ra: 5.9, mv: 3, na: .16, sh: .75, li: 0 }], 'Noh Mi-kyung': ['aunt', { f: 164, k: 1.06, br: .14, ro: .36, ra: 4.6, mv: 2.4, na: .08, sh: .55, li: 0 }],
  'Ms. Quill': ['woman', { f: 184, k: 1.09, br: .06, ro: .14, ra: 5, mv: 2, na: .08, sh: .8, li: 0 }], 'Mama Lin': ['aunt', { f: 170, k: 1.02, br: .06, ro: .4, ra: 5.2, mv: 5.4, na: .1, sh: .85, li: 0 }], 'Ruby': ['woman', { f: 154, k: 1.04, br: .22, ro: .42, ra: 4.6, mv: 3.8, na: 0, sh: .4, li: 2 }], 'Mrs. Page': ['granny', { f: 210, k: 1.2, br: .1, ro: .16, na: .35, cl: .8, tr: .4, ra: 4.8, mv: 3.2, sh: .5, li: 1 }], 'Boss Tsai': ['big', { f: 82, k: .88, br: .2, ro: .7, ra: 3.7, mv: 2.8, na: .35, sh: .6, cl: .1, li: 2 }],
  'Old Mr. Shen': ['old', { f: 134, k: 1, br: .4, ro: .3, tr: .6, ra: 3.7, mv: 4, sh: .25, li: 2 }], 'Velvet': ['woman', { f: 168, k: 1.08, br: .46, ro: .06, ra: 4.3, mv: 3.6, sh: .15, li: 2 }], 'Coco': ['girl', { f: 226, k: 1.18, br: .12, ra: 6.4, mv: 6.4, na: .3, sh: .6, li: 3 }], 'Poppy': ['kid', { f: 300, k: 1.3, ra: 6.2, mv: 7, li: 3 }], 'Chef Ito': ['man', { f: 96, k: .94, ro: .4, ra: 5, mv: 2.2, sh: .8, li: 0 }], 'Tank': ['big', { f: 70, k: .84, ro: .2, br: .2, ra: 3.8, mv: 2, sh: .3, li: 1 }], 'Hook': ['man', { f: 106, k: .97, br: .3, ro: .6, ra: 4.8, mv: 2.4, sh: .5, li: 1 }], 'The Tea Master': ['old', { f: 110, k: .97, br: .3, ro: .15, tr: .2, ra: 3.7, mv: 2.6, sh: .2, li: 1 }], 'Master Pang': ['big', { f: 88, k: .9, ro: .3, tr: .1, ra: 4, mv: 3.4, li: 0 }],
  'Detective Baek': ['man', { f: 100, k: .94, br: .22, ro: .5, ra: 4.4, mv: 1.8, na: .05, sh: .35, cl: .2, fr: .6, li: 1 }], 'Ma Tae-sik': ['big', { f: 88, k: .9, ro: .15, br: .1, ra: 4.1, mv: 4.2, na: .1, sh: .7, cl: .1, li: 2 }], 'Tao Zhenhai': ['man', { f: 122, k: .97, ro: .05, br: .2, ra: 3.9, mv: 2, sh: .3, cl: .3, li: 1 }], 'Mr. Pan': ['man', { f: 108, k: .93, ro: .1, br: .26, ra: 4, mv: 3.6, na: .3, sh: .5, cl: 0, li: 2 }], 'Choi Eun-bi': ['girl', { f: 222, br: .3, ra: 5, mv: 2.6, sh: .3, li: 1 }], 'Mr. Tang': ['man', { f: 122, na: .45, br: .04, sh: .95, cl: .7, ra: 6, li: 2 }], 'Mr. Pyo': ['man', { ro: .5, f: 100, na: .3 }], 'Old Mo': ['old', { f: 104, ro: .7, k: .95 }], 'Ah-Tung': ['lad', { f: 138, na: .3, ra: 6.4 }], 'Police': ['man', { f: 118, ro: .25, ra: 5.8, mv: 1.6, sh: .8, li: 1 }], 'Unknown number': ['man', { f: 92, k: .92, br: .4, ro: .4, ra: 4.2, mv: 1.4, sh: .25, li: 1 }],
};
const say = (k, s) => { let i = 0; for (const n of s.split('|')) CAST[n] ||= [k, null, i++]; };
say('girl', 'Cousin Hana|Mimi|Little Mimi|Kiki|Coral|Ah-Miu|Xiao-Yu|Mei-Mei|Jia-Jia|Xiao Lan|Ah-Mei|Lili|Soo-ah|Min-seo|Chae Yu-ri|Hsiao-Lan|Little Fang|Ning');
say('woman', 'Miss Chiang|The Younger Miss Chiang|Ah-Juan|Ah-Shan|Madame Violet|Teacher Ning|Nurse Pei|Dr. Suh|Dr. Mei|Dr. Hsing|Hsiu-ling|Captain Joy|Madam Su|Ms. Oh|The woman|A woman|The woman from the noodle shop');
say('aunt', 'Auntie Ping|Auntie Bu|Auntie Ho|Auntie Fang|Fourth Aunt|Auntie Fen|Auntie Bao|Sister Kao|Sister Hong|Mrs. Wu|Mrs. Moon|Mrs. Bang|Mrs. Nam|Mrs. Lu|Mrs. Cui|Mrs. Kao|Mrs. Jang|Mrs. Kuo|Mrs. Chiu|Mrs. Ma');
say('granny', 'Mrs. Bai|Mrs. Gil|Granny Xu|Granny Qian|Mrs. Tang|Nana');
say('boy', 'Young Tsai|Leo|Xiao Ma|Ji-hoon|Yeon-woo|Mango|A-Zhe|Do-yun|Ji-ho');
say('lad', 'Vic|Jun|Wen|Ah-Da|Ah-Shun|Ray|Kai|Ah-Mo|Zed|Ah-Sheng|Ah-Ken|Mo|Ah-Chi|Dax|Night clerk|The Night Clerk|Wei|A-Hao|Dong|Tak|Kang|Peng|Wu Jun|Ding|Ah-Liang|Bayar|Mr. Shi Ah-gen|Ah-Cai|The younger man|The thief|The pickpocket');
say('man', 'Pharmacist Yeh|Mr. Tang|Manager Fong|Fifth Uncle|Painter Lo|Shen|Mr. Shen|Dr. Kao|Coach Bae|Sergeant Pai|Sergeant Pao|Driver Bao|Teacher He|Byung-chul|Deacon Im|Ahn Sang-ho|The driver|The man|A guard|A visitor|The visitor|One of ours|One of them|Somebody|The smuggler|Pan\'s man|The Ferryman|A shopkeeper');
say('big', 'Big Bear|Big Chen from the Stove|Big Wen|Big Hsu|Pan\'s collector');
say('old', 'Fourth Uncle|Sixth Uncle|Grandpa Huang|Old Park|Old Zhou|Lao Ding|Old Fan|Old Tu|Old Ding|Master Kuo|Master Chen|Dr. Yin|The older man|Gong, the taxi driver');
/** names on messages that aren't anybody talking */
const THING = /^(Taxi|Your fare|Your scooter|Dihua Street|Gas tanks|Controller|In the strongbox|There's a note|The garbage truck|The ledger|The container|The helicopter|The ginger cat|The family|Asleep|A temple procession|A candlelight march|A wedding party|)$/;
const FEM = /\b(Mrs|bride|Ms|Miss|Auntie|Aunt|Sister|Granny|Grandma|Grandmother|Madam|Madame|Mama|Nurse|woman|girl|lady|mother|wife|waitress|daughter)\b/i, MASC = /\b(Mr|Master|Uncle|Doorman|foreman|cameraman|subcontractor|go-between|roommate|Grandpa|Grandfather|Brother|Father|Boss|man|boy|guy|husband|son|monk|fisherman|collector|bouncer)\b/i, OLD = /\b(Old|Master|Granny|Grandma|Grandmother|Grandpa|Grandfather|Great-|retired|elderly|older)\b/i, YOUNG = /\b(young|younger|kid|boy|girl|student|teenager|Little|Xiao)\b/i, BIG = /\b(Big|Boss|heavy|bouncer)\b/i;
const PERSON = new RegExp(`${FEM.source}|${MASC.source}|\\b(Dr|Master|Teacher|Coach|Captain|Sergeant|Inspector|Officer|Driver|Deacon|Chef|passer-by|driver|guard|visitor|thief|cop|cook|clerk|barber|student|customer|neighbor|vendor|police|doctor|tourist|runner|rider|courier|owner|shopkeeper|passenger|stranger|somebody|someone|voice|lookout|dispatcher|mechanic|pharmacist|bartender|barista|baker|florist|tailor|painter|librarian|lawyer|swimmer|teenager|worker|caretaker|keeper|cashier|photographer|locksmith|lifeguard|trainer|Detective|subcontractor|foreman|go-between|roommate|bride)\\b`, 'i');
const grey = c => { if (typeof c !== 'string' || c.length < 7) return 0; const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return Math.min(...v) > 105 && Math.max(...v) - Math.min(...v) < 40; };
/** 'The driver', 'Night cook': what somebody does, not what they're called */
const nobody = n => !CAST[n] && !/\s[A-Z]/.test(n) || /^(A|An|The) [a-z]/.test(n);
export const plain = n => String(n || '').replace(/,? on the phone$/, '').replace(/\s*\(.*\)$/, '').trim();

const cache = new Map();
/** the voice of somebody. look: how they're drawn, if they're here. seed: for people without a name */
export function voiceOf(name, look = null, seed = '') {
  const n = plain(name), key = n + '#' + seed; let v = cache.get(key); if (v && (v.fixed || !look || v.look)) return v;
  const C = CAST[n], h = hash(key + 'v'), r = i => ((h >>> i * 5 & 31) / 31 - .5) * 2, at = C?.[2], r2 = i => at === undefined ? ((hash(key + i) & 1023) / 1023 - .5) * 2 : ((at * [0, .618, .7549, .5698, .8192, .6711, .5497, .8567, .7244][i] + i * .13 + .1) % 1 - .5) * 2; // people with a place in the story are spread out evenly, strangers fall where they fall
  let kind = C?.[0];
  if (look && (!C || !C[1]) && !FEM.test(n) && !MASC.test(n)) { const fem = look.f ?? !!(look.long || look.dress || look.bun || look.perm || look.hs > 0 && look.hs < 4), old = look.old ?? grey(look.hair), kid = (look.h || 1) < .8; const was = kind && ['kid', 'girl', 'woman', 'aunt', 'granny'].includes(kind); if (!kind || fem !== was && kind !== 'kid') kind = kid ? 'kid' : fem ? old ? 'granny' : look.perm ? 'aunt' : (h & 1 ? 'girl' : 'woman') : old ? 'old' : (look.wide || 1) > 1.13 ? 'big' : h & 1 ? 'man' : 'lad'; }
  if (!kind) { const f = FEM.test(n) || !MASC.test(n) && !!(h >>> 9 & 1); kind = OLD.test(n) ? f ? 'granny' : 'old' : f ? YOUNG.test(n) ? 'girl' : /\b(Auntie|Aunt|Mrs|Madam|Sister)\b/i.test(n) ? 'aunt' : 'woman' : BIG.test(n) ? 'big' : YOUNG.test(n) ? 'boy' : h & 4 ? 'man' : 'lad'; }
  const K = KIND[kind], o = C?.[1] || {}, w = C?.[1] ? .25 : 1; v = { ...K, li: h >>> 25 & 3, ...o };
  // nobody shares a voice with anybody else of their kind
  if (o.f === undefined) v.f *= 2 ** (r2(1) * 3.9 / 12); if (o.k === undefined) v.k *= 1 + r2(2) * .075; const vary = (k, a, b, d) => { if (o[k] === undefined) v[k] = clamp(v[k] + r2(d) * a * w, 0, b); }; vary('br', .2, .6, 3); vary('ro', .24, .8, 4); vary('na', .3, .6, 5); vary('sh', .4, 1, 6); if (o.ra === undefined) v.ra *= 1 + r2(7) * .2; if (o.mv === undefined) v.mv *= 1 + r2(8) * .4;
  v.cl ??= clamp(.5 + r2(3) * .7, 0, 1) ** 1.6; v.fr ??= Math.max(0, r2(5) * 1.1 - .1) * (v.f < 230 ? 1 : .3); v.pk = 700 * 2 ** ((r(1) + 1) * 1.05); v.pg = .25 + .5 * Math.abs(r(2)); v.sw = r(3); v.kind = kind; v.name = n; v.seed = h; v.look = !!look; v.fixed = !!C?.[1]; v.g = 1; v.g = level(v); cache.set(key, v); return v;
}
/** somebody who talks for a living and somebody who whispers should both be heard */
const level = v => { const { d } = render(v, { s: [{ c: 'd', v: 'a', st: 1 }, { c: 'm', v: 'e', st: 0 }, { c: 'g', v: 'o', st: 1 }, { c: 'l', v: 'i', st: 0 }], end: '.' }); let q = 0; for (const x of d) q += x * x; return clamp(.1 / Math.sqrt(q / d.length + 1e-9), .02, 40); };

/** what somebody's face does with a line: 0 nothing much, 1 glad, 2 angry, 3 sad, 4 surprised. Most lines are nothing much */
export function moodOf(s) {
  const t = s.replace(/\([^)]*\)/g, ' '); if (/\?!|!\?|^(What|Who|Wait|Oh|Hey)\b[^.]{0,14}[?!]|\bYou're (alive|back)\b|I can't believe|How do you know/i.test(t)) return 4;
  if (/\b(damn|hell|bastards?|liar|lied to|shut up|get out|get off|don't you dare|I'll kill|kill you|kill him|drop it|back off|son of a|coward|traitor|thief|thieves|how dare|stay away from|you people)\b/i.test(t) || /!/.test(t) && !/\b(thank|good|great|look|yes|won|happy|welcome|careful)\b/i.test(t)) return 2;
  if (/\b(died|dead|death|funeral|grave|buried|widow|sorry|cry|crying|cried|lonely|alone|never came (back|home)|never (saw|got to)|miss (him|her|them|you|it)|lost (him|her|my|our|the)|gone now|last time|used to be|too late|passed away|hospital|afraid|scared|ashamed|I can't sleep|forgive)\b/i.test(t)) return 3;
  if (/\b(thank you|thanks|laughed|laughing|happy|glad|good (girl|boy|kid|man|job)|beautiful|well done|you did it|it works|worked!|welcome (back|home)|proud|birthday|congratulations|wonderful|delicious|he smiled|she smiled|lucky)\b/i.test(t)) return 1; return 0;
}
// ================= from a line to syllables =================
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], SOFT = new Set('a an the of to in on at and or but is it its was are be been you your i me my he him his she her we us our they them for with that this as so if do did not no can had has have from by up out'.split(' '));
const first = s => { for (const [k, v] of [['sh', 'S'], ['ch', 'C'], ['th', 'T'], ['ph', 'f'], ['wh', 'w'], ['kn', 'n'], ['wr', 'r'], ['ck', 'k'], ['ng', 'n'], ['qu', 'k'], ['gh', 'h']]) if (s.endsWith(k)) return v; return s.slice(-1); };
const vow = (s, magic) => /^(ee|ea|ie|y$)/.test(s) ? 'i' : /^(oo|ew|ue|ui)/.test(s) ? 'u' : /^(ou|ow)/.test(s) ? 'au' : /^(ai|ay|ei|ey)/.test(s) ? 'ei' : /^(oi|oy)/.test(s) ? 'oi' : /^(oa|oe)/.test(s) ? 'ou' : s[0] === 'a' ? magic ? 'ei' : /r$/.test(s) ? 'o' : 'A' : s[0] === 'e' ? /r$/.test(s) ? 'R' : 'e' : s[0] === 'i' ? magic ? 'ai' : 'I' : s[0] === 'o' ? magic ? 'ou' : 'a' : s[0] === 'u' ? magic ? 'u' : 'V' : 'I';
/** phrases of syllables, with how each one ends and how long the silence after it is */
export function phrases(line, most = 60) {
  const t = String(line).replace(/\([^)]*\)/g, ' ').replace(/[$₩¥]/g, ' ').replace(/\d/g, d => ' ' + NUM[d] + ' ').replace(/[“”"]/g, ''), out = []; let left = most;
  for (const m of t.matchAll(/([^.,;:!?…。，！？、\n-]+|[-](?=\w))((?:\.\.\.|…|[.,;:!?。，！？、\n]|-(?!\w))*)/g)) {
    const s = []; for (const w of m[1].trim().split(/\s+/)) { if (!w) continue; const cjk = w.match(/[\u3400-\u9fff\uac00-\ud7a3]/g); if (cjk) { for (const c of cjk) { const h = hash(c); s.push({ c: 'dgmsnlbh'[h & 7], v: ['a', 'i', 'u', 'e', 'ou', 'ai'][(h >>> 4) % 6], st: 1 }); } continue; }
      const L = w.toLowerCase().replace(/[^a-z]/g, ''); if (!L) continue; const loud = w.length > 2 && w === w.toUpperCase(), word = L.length > 3 ? L.replace(/(?<=[^aeiouy])e(?=s?$)/, '-').replace(/(?<=[^aeiouytd])ed$/, '-') : L, soft = SOFT.has(L); let k = 0; for (const q of word.matchAll(/([^aeiouy-]*)([aeiouy]+[wr]?)([^aeiouy-]?-)?/g)) s.push({ c: first(q[1]), v: soft && k === 0 && L.length < 4 ? '@' : vow(q[2], !!q[3]), st: soft ? 0 : k === 0 ? 1 : .15, w: k === 0, loud }), k++; if (!k) s.push({ c: L[0], v: '@', st: .2, w: 1 }); }
    if (!s.length) continue; const e = /\?|？/.test(m[2]) ? '?' : /!|！/.test(m[2]) ? '!' : /\.\.\.|…/.test(m[2]) ? '~' : /[.。\n]/.test(m[2]) ? '.' : ','; const P = { s, end: e, gap: { '?': .3, '!': .26, '~': .62, '.': .34, ',': .13 }[e] };
    while (P.s.length > 16) { const a = P.s.splice(0, 12); out.push({ s: a, end: ',', gap: .05 }); left -= 12; } out.push(P); left -= P.s.length; if (left <= 0) break; }
  if (out.length) out[out.length - 1].last = 1; return out;
}

// ================= from syllables to sound =================
const V = { i: [300, 2200, 2950], I: [410, 1920, 2560], e: [540, 1780, 2480], A: [670, 1640, 2430], a: [720, 1140, 2450], o: [570, 900, 2430], u: [330, 980, 2260], V: [620, 1220, 2420], R: [480, 1330, 1720], '@': [500, 1420, 2450], N: [270, 1100, 2300] }, GLIDE = { ei: ['e', 'i'], ai: ['a', 'i'], au: ['a', 'u'], oi: ['o', 'i'], ou: ['o', 'u'] };
// what comes before the vowel: how long, F2 on the way in, voice, breath, hiss, where the hiss is
const C = { b: [.05, 900, .25, 0, .1, 700], p: [.075, 900, 0, .25, .22, 900], d: [.045, 1750, .25, 0, .14, 3600], t: [.07, 1750, 0, .22, .3, 3900], k: [.075, 1950, 0, .25, .26, 2100], g: [.05, 1950, .25, 0, .12, 1900], c: [.075, 1950, 0, .25, .24, 2100], q: [.07, 1200, 0, .2, .2, 1800], x: [.08, 1700, 0, .1, .3, 4300], C: [.09, 1900, 0, .1, .34, 3000], j: [.07, 1900, .3, 0, .22, 2900], f: [.075, 1000, 0, .05, .16, 4200], v: [.055, 1000, .5, 0, .08, 3800], s: [.09, 1700, 0, 0, .3, 5400], z: [.07, 1700, .45, 0, .18, 5000], S: [.095, 1900, 0, 0, .34, 3100], T: [.055, 1400, .3, 0, .1, 4600], h: [.055, 0, .1, .5, 0, 1500], m: [.06, 950, -.6, 0, 0, 0], n: [.055, 1650, -.6, 0, 0, 0], l: [.05, 1250, .7, 0, 0, 0], r: [.05, 1100, .7, 0, 0, 0], w: [.055, 700, .7, 0, 0, 0], y: [.05, 2150, .7, 0, 0, 0] };
const T = Array.from({ length: 9 }, () => new Float32Array(2400)); // targets, 5 ms at a time: F1 F2 F3 voice breath hiss hissAt pitch nasal
/** one phrase in somebody's voice. returns { d: samples, m: how far the mouth is open, every 5 ms } */
export function render(v, P, mood = 0) {
  let R = (v.seed || 7) ^ P.s.length * 7919 ^ (P.n || 0) * 104729; const rnd = () => (R = Math.imul(R ^ R >>> 15, 0x2c1b3c6d) + 0x297a2d39 | 0, (R >>> 0) / 4294967296), n = P.s.length, loud = P.end === '!' ? 1 : 0, mv = v.mv * (loud ? 1.35 : P.end === '~' ? .7 : 1), rate = v.ra * (P.end === '~' ? .82 : loud ? 1.06 : 1); let q = 0;
  const put = (d, f) => { const m = Math.max(1, Math.round(d * 200)); for (let i = 0; i < m && q < 2399; i++, q++) f((i + .5) / m, q); };
  put(.03, (_, i) => { for (const a of T) a[i] = 0; T[0][i] = 480; T[1][i] = 1400; T[2][i] = 2450; T[6][i] = 3000; T[7][i] = 0; T[4][i] = .1; });
  P.s.forEach((s, j) => {
    const K = C[s.c] || null, last = j === n - 1, x = n > 1 ? j / (n - 1) : .5, G = GLIDE[s.v], A = V[G ? G[0] : s.v] || V['@'], B = V[G ? G[1] : s.v] || A, red = s.st < .3 ? .4 : .1, mix = (a, k) => a + (V['@'][k] - a) * red; let len = (1 / rate) * (s.st > .5 ? 1.14 : .8) * (G ? 1.12 : 1) * (.9 + rnd() * .2); if (last) len *= P.end === '~' ? 2 : P.end === ',' ? 1.25 : 1.5;
    // the tune: down through the phrase, up on the words that matter, and each person's own way with it
    let st = mv * (v.li === 1 ? .15 - .3 * x : .5 - x) + s.st * mv * .42 + (v.li === 3 ? (j % 2 ? -.32 : .32) * mv : 0) + (rnd() - .5) * mv * .34 + (s.loud ? 2.5 : 0) + loud * 2.2 + mood; const fin = last ? P.end === '?' ? 5.5 : P.end === ',' ? 1.4 : v.li === 2 ? 2.6 : -2.6 - mv * .3 : 0, a = (.62 + s.st * .38) * (loud || s.loud ? 1.25 : 1) * (P.end === '~' ? 1 - x * .4 : 1) * (last && fin < 0 ? .85 : 1);
    if (K) put(Math.min(K[0], len * .45), (u, i) => { const nz = K[2] < 0; T[0][i] = nz ? 270 : K[2] > .6 ? 360 : 260; T[1][i] = K[1] || A[1]; T[2][i] = s.c === 'r' ? 1650 : mix(A[2], 2); T[3][i] = Math.abs(K[2]) * a; T[4][i] = K[3] * a; T[5][i] = (K[4] < .15 || 'szSfvTxCj'.includes(s.c) ? 1 : u > .62 ? 1.5 : 0) * K[4] * a; T[6][i] = K[5] || 3000; T[7][i] = st; T[8][i] = nz ? 1 : 0; });
    put(Math.max(.05, len - (K ? Math.min(K[0], len * .45) : 0)), (u, i) => { const g = G ? clamp((u - .3) / .5, 0, 1) : 0, e = Math.min(1, (1 - u) * (last ? 2.2 : 5)) ** .7; for (let k = 0; k < 3; k++) T[k][i] = mix(A[k] + (B[k] - A[k]) * g, k); T[3][i] = a * (.35 + .65 * e) * (1 - (v.cl || 0) * .9 * clamp((u - .55) * 3, 0, 1)) || 0; T[4][i] = last ? .25 * u * a : 0; T[5][i] = 0; T[6][i] = 3000; T[7][i] = st + (last ? fin * u ** 1.4 : s.st * .8 * Math.sin(u * PI)); T[8][i] = 0; });
  });
  put(.09, (u, i) => { for (let k = 0; k < 9; k++) T[k][i] = k === 3 || k === 5 ? 0 : k === 4 ? .22 * (1 - u) * (1 - u) : T[k][i - 1]; });
  const o = synth(v, q); let e = 0, l = 1; for (const x of o.d) { e += x * x; if (Math.abs(x) > .004) l++; } const g = v.g === 1 ? 1 : clamp(.105 * (loud ? 1.35 : P.end === '~' ? .8 : 1) / Math.sqrt(e / l + 1e-9), .4, 2.2); if (g !== 1) for (let i = 0; i < o.d.length; i++) o.d[i] = Math.tanh(o.d[i] * g); return o;
}
const S = new Float32Array(9);
/** a buzz from the throat and some breath, through four moving resonances. Runs on whatever is in T */
function synth(v, q, hard = 0) {
  const N = q * F, d = new Float32Array(N), m = new Float32Array(q); for (let k = 0; k < 9; k++) S[k] = T[k][0]; let ph = 0, pa = 1, pj = 1, flip = 1, tilt = 0; const y = new Float64Array(14), a = new Float64Array(5), b = new Float64Array(5), c = new Float64Array(5), g = v.g || 1, sh = clamp(v.sh + hard, 0, 1.2), tn = .3 - .2 * Math.min(1, sh), tp = .4 + .16 * (1 - sh) + v.br * .1, lp = .2 + .72 * Math.min(1, sh), rate = [.34, .32, .32, .3, .3, .6, .6, .16, .4];
  const res = (i, f, bw) => { f = Math.min(f, SR * .46); c[i] = -Math.exp(-2 * PI * bw / SR); b[i] = 2 * Math.exp(-PI * bw / SR) * Math.cos(TAU * f / SR); a[i] = 1 - b[i] - c[i]; }; let fb = 0, fc = 0, fg = 0, p1 = 0, p2 = 0, ro = 0; const pr = Math.exp(-PI * 240 / SR), pb = 2 * pr * Math.cos(TAU * v.pk / SR), pc = -pr * pr, pg = v.pg * (1 - pr);
  let tw = v.seed % 100, nr = v.seed | 1; const noise = () => { nr ^= nr << 13; nr ^= nr >>> 17; nr ^= nr << 5; return nr / 2147483648; };
  for (let i = 0; i < q; i++) {
    for (let k = 0; k < 9; k++) S[k] += (T[k][i] - S[k]) * rate[k]; const nz = Math.min(.95, S[8] + v.na * .5), t = i * F / SR; tw += .031 + v.tr * .012; const shake = v.tr * (Math.sin(TAU * 5.2 * t + tw) * .5 + Math.sin(TAU * 3.1 * t) * .3), f0 = v.f * 2 ** ((S[7] + shake + Math.sin(TAU * .8 * t + v.sw * 3) * .25) / 12);
    ro = Math.min(.95, v.ro + (v.fr || 0) * clamp((-S[7] - 2.2) / 2.5, 0, 1)); res(0, S[0] * (v.k * .5 + .5), 65 + 70 * nz + 60 * v.br); res(1, S[1] * v.k, 90 + 120 * nz); res(2, S[2] * v.k, 150 + 60 * nz); res(3, 3450 * v.k, 260); const av = S[3] * (1 - .3 * nz) * (1 + shake * .25), ah = (S[4] * .6 + v.br * S[3] * .75) * .5, af = S[5] * .55; { const r = .9, w = TAU * Math.min(7000, S[6] * (.8 + v.k * .2)) / SR; fb = 2 * r * Math.cos(w); fc = -r * r; fg = (1 - r) * 1.6; }
    for (let j = 0; j < F; j++) {
      ph += f0 * pj / SR; if (ph >= 1) { ph -= 1; pj = 1 + (noise() * .012 + noise() * ro * .05); flip = -flip; pa = 1 - ro * (.28 * Math.abs(noise()) + (flip > 0 ? .5 * ro : 0)); }
      let x = ph < tp ? Math.sin(PI * ph / tp) * tn / tp * .9 : ph < tp + tn ? -Math.sin(PI / 2 * (ph - tp) / tn) : 0; tilt += (x - tilt) * lp; const w = noise(); x = tilt * av * pa + w * ah * (ph < tp + tn ? 1 : .35) * 1.1;
      let o = x; for (let k = 0; k < 4; k++) { const z = a[k] * o + b[k] * y[k * 2] + c[k] * y[k * 2 + 1]; y[k * 2 + 1] = y[k * 2]; y[k * 2] = z; o = z; } const p = pg * o * 6 + pb * p1 + pc * p2; p2 = p1; p1 = p; const h = fg * w * af + fb * y[8] + fc * y[9]; y[9] = y[8]; y[8] = h; o = (o + p * .5) * g + h * .5; d[i * F + j] = Math.tanh(o * 1.1) * .9; }
    m[i] = clamp(S[3] * (S[0] - 230) / 440, 0, 1) * (1 - S[8]);
  }
  for (let i = 0; i < 160; i++) { d[i] *= i / 160; d[N - 1 - i] *= i / 160; } return { d, m };
}
// length, pitch from and to in half tones, F1 F2 from, F1 F2 to, voice, breath, roughness added
const CRY = { ow: [.26, 6, 1, 690, 1150, 560, 1000, 1.05, .25, .1], yelp: [.3, 9, 13, 560, 1700, 720, 1300, 1.1, .3, 0], uh: [.17, 2, -2, 560, 1150, 480, 1050, .9, .5, .25], hah: [.15, 4, 0, 700, 1250, 600, 1200, .7, .9, .1], die: [.85, 5, -8, 680, 1150, 420, 1050, .95, .6, .35], gasp: [.32, 3, 6, 500, 1500, 620, 1400, .05, .8, 0], sigh: [.6, -1, -4, 520, 1300, 450, 1250, .12, .55, 0], hm: [.32, 1, -2, 270, 1100, 270, 1100, .7, .05, 0], laugh: [.62, 4, 0, 640, 1250, 580, 1200, .85, .55, 0] };
export function cry(v, k, mood = 0) { const [len, a, b, f1, f2, g1, g2, av, ah, ro] = CRY[k], n = Math.round(len * 200); for (let i = 0; i < n; i++) { const u = i / n, e = k === 'laugh' ? Math.max(0, Math.sin(u * PI * 7)) ** .7 * (1 - u * .5) : Math.min(1, u * 9) * Math.min(1, (1 - u) * 3); T[0][i] = f1 + (g1 - f1) * u; T[1][i] = f2 + (g2 - f2) * u; T[2][i] = 2450; T[3][i] = av * e; T[4][i] = ah * (k === 'laugh' ? .3 + .7 * e : Math.min(1, u * 9) * (1 - u)); T[5][i] = 0; T[6][i] = 3000; T[7][i] = a + (b - a) * u + mood; T[8][i] = k === 'hm' ? 1 : 0; } return synth({ ...v, ro: Math.min(.9, v.ro + ro) }, n, .2); }

// ================= in the game =================
/** nobody reads these: they only give a low conversation its rhythm */
const LOW = ['So what did he say to that?', 'I don\'t know. She never told me.', 'You always say that. Every single time.', 'It was cheaper before. Everything was.', 'And then he just got up and left.', 'No. No, not tonight. Maybe next week.', 'Did you call your mother?', 'I told them already, I can\'t do it on Sunday.', 'Well. That\'s how it goes.', 'Mm. The noodles were better at the old place.'];
const FAR = { die: 40, ow: 30, yelp: 40, uh: 16, hah: 12 };
export class Voices {
  /** named(n): the body of whoever has that name. crowd: people in the street. cam: where you hear from */
  constructor(o) {
    Object.assign(this, o); this.on = []; this.faces = new Set(); this.vol = o.vol ?? .85; this.t = 0; this.seen = new WeakSet(); this.last = {}; this.n = 0; const ui = this.ui;
    // people talking to you: the clicking of letters gives way to their voice
    const talk = ui.talk.bind(ui); ui.talk = (name, zh, lines, done, tick) => talk(name, zh, lines, (...a) => { this.hush('ui'); done?.(...a); }, () => { if (!this.main?.live) tick?.(); });
    const was = ui.onLine; ui.onLine = (n, s) => { was?.(n, s); try { this.line(n, s); } catch (e) { this.err = e; } }; const pick = ui.onPick; ui.onPick = (...a) => { this.hush('ui'); pick?.(...a); };
    const toast = ui.toast; ui.toast = (who, text, ms) => { toast(who, text, ms); try { this.said(who, text, ms); } catch (e) { this.err = e; } };
    this.snd.yelp = () => this.cry('yelp'); cries.f = (m, k) => this.hurt(m, k);
  }
  get ok() { return this.snd.ok && this.vol > .01 && this.snd.c.state !== 'closed'; }
  /** where voices go: straight out with a little of the room in it, or down a phone line */
  wire() {
    if (this.bus) return; const { snd } = this, c = snd.c, G = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, B = (t, f, q, to) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
    this.bus = G(this.vol, snd.master); this.wet = G(.12, snd.rev); const near = B('lowpass', 4300, .5, this.bus); this.near = near; near.connect(this.wet); this.line1 = B('highpass', 480, .8, B('peaking', 1500, 1, B('lowpass', 2700, .9, G(.95, this.bus)))); }
  setVolume(v) { this.vol = v; this.bus?.gain.setTargetAtTime(v, this.snd.c.currentTime, .05); if (v < .02) this.hush(); }
  /** somebody in the conversation box */
  line(name, s) { this.hush('ui'); const m = this.silent(name) ? null : this.named?.(name); if (m) { for (const q of this.faces) if (q !== m) q.feel.t = 0; const k = moodOf(s); this.feel(m, k, k ? 2.5 + s.length * .07 : 0); } if (!this.ok || this.silent(name)) return; const v = this.who(name, m || this.seat && { look: this.seat }), phone = /on the phone$/.test(name); this.main = this.speak(v, s, { k: 'ui', m, phone, most: 62, gain: 1 }); }
  /** two cooks in two kitchens aren't the same cook */
  who(name, m) { const n = plain(name); return voiceOf(name, m?.look, nobody(n) && m?.look && !CAST[n] ? JSON.stringify(m.look).length + (m.look.hair || '') + (m.look.shirt || '') : ''); }
  silent(n) { return !n || THING.test(n); }
  /** is this message somebody speaking? Job titles, station names and dishes aren't */
  person(n) { const p = plain(n); return !this.silent(p) && !!(CAST[p] || this.named?.(p) || this.known?.(p) || PERSON.test(p) && !/['’]s /.test(p)); }
  said(who, s, ms) { if (!this.ok || !who || !s || ms !== undefined && ms < 1200 || !this.person(who)) return; if (/^\(|^\+|^[$₩¥]/.test(s)) return; const n = plain(who); this.hush('t:' + n); if (this.on.filter(u => u.k[1] === ':').length > 1) return; const m = this.named?.(n), v = this.who(n, m), K = moodOf(s), d = m ? this.dist(m) : 0, phone = m ? d > 45 : !(nobody(n) && n !== 'Police') && !this.beside?.(n); if (m && K) this.feel(m, K, 3); this.speak(v, s, { k: 't:' + n, m: phone ? null : m, phone, most: 34, gain: this.main?.live ? .4 : m || phone ? .8 : .65 }); }
  /** in the street: at() is where the words hang */
  street(q) { if (this.seen.has(q)) return; this.seen.add(q); if (!this.ok || this.on.filter(u => u.k === 's').length > 1) return; const P = q.at(), d = this.dist({ position: { x: P[0], y: P[1], z: P[2] } }); if (d > (q.far || 15)) return; let b = 1.2, p = null; for (const w of this.crowd?.p || []) if (w.vis) { const e = Math.hypot(w.x - P[0], w.z - P[2]); if (e < b) { b = e; p = w; } } const look = p && this.lookOf?.(p), v = voiceOf('', look, p ? 'c' + this.crowd.p.indexOf(p) : `${Math.round(P[0] / 2)},${Math.round(P[2] / 2)}`); const u = this.speak(v, q.s, { k: 's', at: q.at, most: 24, gain: q.far ? .95 : .5 }); if (u && p) u.c = p; }
  /** customers talking among themselves, too low to make out. p: who, R: the room */
  murmur(p, R) { if (!this.ok || this.main || this.on.some(u => u.k !== 'c') || Math.random() < .35) return; const l = LOW[Math.random() * LOW.length | 0], u = this.speak(voiceOf('', p.F?.look, `s${Math.round(p.x * 10)},${Math.round(p.z * 10)}`), l, { k: 's', at: () => [p.x, R.fy + p.y, p.z], most: 26, gain: .3 }); if (u) u.quiet = 1; }
  /** the mouth of a customer: whoever you're talking to, or whoever is speaking from that chair */
  mouthAt(p, spk) { if (spk && this.main?.live) return this.mouth(this.main); for (const u of this.on) if (u.at && u.k === 's') { const P = u.at(); if (Math.abs(P[0] - p.x) + Math.abs(P[2] - p.z) < .35) return this.mouth(u); } return 0; }
  dist(m) { const c = this.cam.position, p = m.position; return Math.hypot(p.x - c.x, (p.y ?? c.y) - c.y, p.z - c.z); }
  speak(v, s, { k, m = null, at = null, phone = 0, most = 60, gain = 1 }) {
    this.wire(); let P = phrases(s, most); P.forEach((p, i) => { p.n = i + hash(s) % 97; }); if (!P.length) { if (!/\.\.\.|…/.test(s)) return null; P = [{ cry: v.seed & 1 ? 'sigh' : 'hm', gap: .1 }]; } const c = this.snd.c, g = c.createGain(), p = c.createStereoPanner?.(); g.gain.value = 0; if (p) { g.connect(p); p.connect(phone ? this.line1 : this.near); } else g.connect(phone ? this.line1 : this.near);
    const u = { v, P, i: 0, t: c.currentTime + .06, k, m, at, phone, gain, g, p, src: [], open: [], live: 1 }; this.on.push(u); this.place(u, 1); this.pump(u); return u;
  }
  pump(u) {
    const c = this.snd.c, now = c.currentTime; if (u.i < u.P.length && u.t < now + .3) { const P = u.P[u.i++], { d, m } = P.cry ? cry(u.v, P.cry) : render(u.v, P), b = c.createBuffer(1, d.length, SR), s = c.createBufferSource(); (b.copyToChannel ? b.copyToChannel(d, 0) : b.getChannelData(0).set(d)); s.buffer = b; s.connect(u.g); const t = Math.max(now + .02, u.t); s.start(t); s.onended = () => { s.disconnect(); u.src = u.src.filter(q => q !== s); }; u.src.push(s); u.open.push({ t, m, e: t + d.length / SR }); u.t = t + d.length / SR + (P.gap || .1) * (5.2 / (u.v.ra || 5.2)); this.n++; }
    while (u.open.length && u.open[0].e < now) u.open.shift(); if (u.i >= u.P.length && now > u.t) this.end(u);
  }
  /** how open their mouth is right now */
  mouth(u) { const now = this.snd.c.currentTime; for (const o of u.open) if (now >= o.t && now < o.e) return o.m[Math.min(o.m.length - 1, (now - o.t) * 200 | 0)]; return 0; }
  place(u, snap) { const c = this.snd.c; let v = u.gain, pan = 0; const P = u.at ? u.at() : u.m ? [u.m.position.x, u.m.position.y + 1.5, u.m.position.z] : null; if (P && !u.phone) { const e = this.cam.matrixWorld.elements, o = this.cam.position, x = P[0] - o.x, y = P[1] - o.y, z = P[2] - o.z, d = Math.hypot(x, y, z) || 1; pan = clamp((x * e[0] + y * e[1] + z * e[2]) / d, -1, 1) * Math.min(1, d / 4) * (u.k === 'ui' ? .35 : .8); v *= u.k === 'ui' ? 1 : 1 / (1 + Math.max(0, d - 4) * .16); } if (snap) { u.g.gain.value = v; if (u.p) u.p.pan.value = pan; } else { u.g.gain.setTargetAtTime(v, c.currentTime, .08); u.p?.pan.setTargetAtTime(pan, c.currentTime, .08); } }
  end(u, fade = .05) { if (!u.live) return; u.live = 0; this.on = this.on.filter(q => q !== u); if (this.main === u) this.main = null; const t = this.snd.c.currentTime; if (u.src.length) { u.g.gain.cancelScheduledValues?.(t); u.g.gain.setTargetAtTime(0, t, fade / 3); for (const s of u.src) try { s.stop(t + fade * 2); } catch { /* it had finished */ } } setTimeout(() => { u.g.disconnect(); u.p?.disconnect(); }, 400); if (u.m) this.set(u.m, 0); if (u.c) u.c.mo = 0; }
  hush(k) { for (const u of [...this.on]) if (!k || u.k === k) this.end(u); }
  // ---- without words
  cry(k, at = null, v = null, gain = 1) { if (!this.ok) return; const now = performance.now(); if (now - (this.last[k] || 0) < 130 || this.on.length > 5) return; this.last[k] = now; this.wire(); v ||= voiceOf('', null, 'x' + (Math.random() * 40 | 0)); return this.crying(v, k, null, gain * .9, typeof at === 'function' ? at : at ? () => at : null); }
  hurt(m, k) { if (m?.look) this.feel(m, 5, k === 'die' ? 9 : .5); if (!this.ok || !m) return; const now = performance.now(), L = this.last; if (now - (m.cried || 0) < 420 || now - (L.h || 0) < 90) return; m.cried = L.h = now; const me = m === this.me?.(), v = me ? voiceOf('You') : m.V ||= voiceOf(m.name || '', m.look, m.name ? '' : 'm' + (m.id ?? Math.random())), d = me ? 0 : this.dist(m); if (d > (FAR[k] || 30)) return; if (this.on.filter(u => u.k === 'c').length > 2) return; this.wire(); this.crying(v, k === 'die' ? 'die' : ['ow', 'uh', 'uh'][Math.random() * 3 | 0], m, me ? .75 : .95); }
  crying(v, k, m, gain, at = null) { const c = this.snd.c, g = c.createGain(), p = c.createStereoPanner?.(), u = { v, P: [{ cry: k, gap: .02 }], i: 0, t: c.currentTime, k: 'c', m, at, gain, g, p, src: [], open: [], live: 1 }; if (p) { g.connect(p); p.connect(this.near); } else g.connect(this.near); this.on.push(u); this.place(u, 1); this.pump(u); return u; }
  // ---- faces
  /** open somebody's mouth. The number rides on top of the one that says where they are in their step (render.js, pose.js) */
  set(m, o) { const a = m.geometry?.attributes?.iA; if (!a || a.count > 1) return; const f = m.feel, w = a.array[3] % TAU, n = w + TAU * (Math.round(clamp(o, 0, 1) * 15) + (f?.v > 0 ? 16 * ((f.k - 1) * 4 + f.v) : 0)); if (Math.abs(n - a.array[3]) > .01) { a.array[3] = n; a.needsUpdate = true; } }
  /** the look on somebody's face while they say this, and for a moment after. k: 1 glad, 2 angry, 3 sad, 4 surprised, 5 in pain */
  feel(m, k, T) { if (!m || !m.look) return; const f = m.feel ||= { k: 0, v: 0, w: 0, t: 0, n: 0 }; f.w = k; f.t = T; this.faces.add(m); }
  looks(dt) { for (const m of this.faces) { const f = m.feel; if ((f.t -= dt) < 0) f.w = 0; if ((f.n -= dt) > 0) continue; f.n = f.w === 5 ? .03 : .07; if (f.k === f.w && f.w) f.v = Math.min(4, f.v + 1); else if (f.v > 0) f.v--; else f.k = f.w; if (!f.w && !f.v || !m.parent) { f.v = 0; this.faces.delete(m); } if (!this.on.some(u => u.m === m)) this.set(m, 0); } }
  step(dt, { says = null, room = 0, playing = true } = {}) {
    this.looks(dt); if (!this.snd.ok) return; if (says && playing) for (const q of says) this.street(q); if (this.wet && room !== this.rm) { this.rm = room; this.wet.gain.setTargetAtTime(room ? .3 : .1, this.snd.c.currentTime, .3); }
    for (const u of [...this.on]) { this.pump(u); if (!u.live) continue; this.place(u); if (u.m) this.set(u.m, this.mouth(u)); if (u.c) u.c.mo = TAU * Math.round(this.mouth(u) * 15); }
  }
}

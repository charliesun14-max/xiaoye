/** every movement: joints stay in range, nothing jumps between frames, everything ends, and the game asks for them */
import { ACTS, sample, act, base, tick, idle, say, work, deed, errand, playing, setup, doing, swap, CALM, TENSE, KIDS, OLD, SAD } from '../../game/js/acts.js';
import fs from 'fs';
let ok = 0, bad = 0; const t = (n, v) => { v ? ok++ : (bad++, console.log('FAIL', n)); };
const V = new Array(16), P = new Array(16);
for (const n in ACTS) { const A = ACTS[n]; let mx = 0, nan = 0; const N = Math.round(A.T * 60); for (let i = 0; i <= N; i++) { sample(n, i / N, V); if (V.some(x => !Number.isFinite(x))) nan = 1; if (i) for (let j = 0; j < 16; j++) mx = Math.max(mx, Math.abs(V[j] - P[j])); for (let j = 0; j < 16; j++) P[j] = V[j]; }
  t(n + ' numbers', !nan); t(`${n} smooth ${mx.toFixed(2)}`, mx < .32); if (A.loop) { sample(n, 0, P); const a = [...P]; sample(n, 1, V); t(n + ' loops', V.every((x, j) => Math.abs(x - a[j]) < .02)); } }
for (const l of { CALM, TENSE, KIDS, OLD, SAD } ? [CALM, TENSE, KIDS, OLD, SAD] : []) for (const n of l) t('list ' + n, ACTS[n]);
// every name the game asks for exists
const js = '/../../game/js/', dir = new URL('../../game/js/', import.meta.url).pathname; for (const f of ['quests', 'walk', 'actors', 'sim', 'foot']) { const s = fs.readFileSync(dir + f + '.js', 'utf8'); for (const m of s.matchAll(/(?:\bact|\bbase|\bsnap)\([^,()]*(?:\([^)]*\))?[^,()]*, '([a-z0-9]+)'/g)) t(f + ' ' + m[1], ACTS[m[1]]); for (const m of s.matchAll(/\.body\('([a-z0-9]+)'/g)) t(f + ' body ' + m[1], ACTS[m[1]]); }
const { LIFE } = await import('../../game/js/life.js'); let n = 0, w = 0; for (const k in LIFE) { const a = work(k); n++; if (a) { w++; t('work ' + k, ACTS[a]); } for (const l of [LIFE[k].l, ...(LIFE[k].ls || [])].flat().filter(Boolean)) if (l.do) t('deed ' + l.do, ACTS[deed(l.do)]); }
const { GAMES } = await import('../../game/js/games.js'); for (const g in GAMES) t('playing ' + g, ACTS[playing(g)]);
const F = await import('../../game/js/family.js'); for (const m of F.MEMBERS) for (const d of m.do || []) if (['go', 'hot', 'round'].includes(d[0])) t('errand ' + d[2], ACTS[errand(d[2])]);
// a body that is told to do three things while standing about: joints move without a jump and come to rest
const J = [0, 1, 2, 3].map(() => ({ array: new Float32Array(4), needsUpdate: false })), body = { joints: J, code: .06, visible: true, parent: {}, add() { }, remove() { }, position: { x: 0, y: 0, z: 0 } }; const all = () => J.flatMap(a => [...a.array]);
let last = all(), jump = 0, moved = 0; const run = s => { for (let i = 0; i < s * 60; i++) { tick(1 / 60); const a = all(); a.forEach((x, j) => { jump = Math.max(jump, Math.abs(x - last[j])); moved = Math.max(moved, Math.abs(x)); }); last = a; } };
act(body, 'nothing'); act(body, 'bow'); run(.3); act(body, 'wave'); run(.5); base(body, 'fold'); run(2); say(body, 'No. Never.'); run(4); base(body, null); run(3); t('moved ' + moved.toFixed(2), moved > .5); t('no jumps ' + jump.toFixed(2), jump < .4); t('comes to rest', all().every(x => Math.abs(x) < .02));
console.log(ok, 'ok', bad, 'bad', `${Object.keys(ACTS).length} movements, ${w} of ${n} rooms have a keeper at work`);

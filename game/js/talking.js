// The way to the talker (talker.js) and back: what's waiting to be said, in the order it matters. If the talker can't be had, speech.js does the talking instead, the plain way.
//   talker.ask(words, voice, how, first)  a job. job.r is undefined until it's done, then { d, m, sr }, or null if nothing came of it. first: the lower the sooner
//   talker.drop(job)                       never mind
//   talker.up                              0 not yet, 1 two of the four voices are in, 2 all of them. talker.off: there's no talker here
import { CARE } from './lean.js';
class Talker {
  constructor() { this.jobs = []; this.now = null; this.n = 0; this.up = 0; this.off = typeof Worker === 'undefined' || CARE > 1; /* a phone that has run out of memory once gets the plain voices, 75 MB lighter */ this.then = []; }
  /** beside the slider in Settings */
  tell() { const e = typeof document !== 'undefined' && document.getElementById('voiceIs'); if (e) e.textContent = this.off ? '(simple version)' : this.up ? '' : '(getting ready)'; }
  /** way 0: the file itself. Way 1: a scrap that brings in the file, for a page in a frame that isn't allowed the first way */
  start(way = 0) {
    if (this.w || this.off) return this.tell(); const url = new URL('./talker.js', import.meta.url).href, next = why => { this.w?.terminate(); this.w = null; way ? this.fail(why) : this.start(1); };
    try { this.w = way ? new Worker(URL.createObjectURL(new Blob([`import(${JSON.stringify(url)}).catch(e => postMessage({ no: String(e) }))`], { type: 'text/javascript' }))) : new Worker(url, { type: 'module' }); } catch (e) { return next(String(e)); } this.tell();
    this.w.onerror = e => { if (!this.up) next(e.message || 'no thread'); }; this.w.onmessage = ({ data: q }) => { if (q.no) return this.fail(q.no); if (q.up) { this.up = q.up; this.tell(); if (q.up === 1) { this.then.splice(0).forEach(f => f()); this.next(); if (!CARE) setTimeout(() => this.w?.postMessage({ more: 1 }), 6000); /* a phone keeps to two: the other two are another 17 MB */ } return; } const j = this.now; if (j?.id === q.id) { j.r = q.d ? q : null; this.now = null; j.done?.(j.r); } this.next(); };
  }
  fail(why) { this.off = true; this.why = why; this.tell(); this.w?.terminate(); this.w = null; for (const j of [...this.jobs, this.now]) if (j) j.r = null; this.jobs = []; this.now = null; }
  ask(t, v, how = {}, first = 1) { const j = { id: ++this.n, t, how, first, r: undefined, v: { b: v.b, f: v.f, k: v.k, br: v.br, ro: v.ro, tr: v.tr, ra: v.ra, mv: v.mv, na: v.na, sh: v.sh, pk: v.pk, pg: v.pg, kind: v.kind, seed: v.seed } }; if (this.off) { j.r = null; return j; } let i = this.jobs.length; while (i && this.jobs[i - 1].first > first) i--; this.jobs.splice(i, 0, j); this.next(); return j; }
  next() { if (this.now || !this.up || !this.jobs.length) return; const j = this.now = this.jobs.shift(); this.w.postMessage({ id: j.id, t: j.t, v: j.v, how: j.how }); }
  drop(j) { const i = this.jobs.indexOf(j); if (i >= 0) this.jobs.splice(i, 1); }
}
export const talker = new Talker();
if (typeof document !== 'undefined') setTimeout(() => talker.start(), 400);

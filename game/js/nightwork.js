// How you hear about the work that isn't in the story: the ambulance, the break-ins, the collecting and the boat. A page in the phone, a kind of their own on the map, and a call now and then when nothing else is going on.
// Whoever only works after dark will let you wait with them until it is.
import { CITY } from './where.js';
import { streetAt } from './plan.js';

const { hypot: hyp, round } = Math, $ = id => document.getElementById(id);
/** which of the runs these are, and what each of them pays */
export const NIGHT = { shift: [140, 380, 'a patient'], brk: [520, 0, 'a job, half if you\'re seen'], due: [280, 500, 'a door'], dark: [380, 820, 'a crossing'], tail: [230, 370, 'a walk'], sit: [240, 480, 'an argument'] };
/** what Auntie Lan says about each of them, once */
const WORD = {
  taipei: {
    shift: "There's a paramedic by the hospital with an ambulance and nobody to drive it. She's out there every night, asking people if they can drive. You can drive.",
    brk: "Mrs. Ou cuts keys. She made half of the ones in this family. She's looking for somebody who doesn't need one. I didn't ask her why, and I'm not asking you.",
    due: "Miss Teng's got the account book out again. Some of those people can't pay, and I'd rather it was you at the door than one of the boys. Go and see her.",
    dark: "Skipper Yen's shoulder has gone. He ran boats for us before you were born. If you're by the river after dark, see if he needs a pair of hands. And wear something warm.",
    tail: "Ms. Fang's knees are bad again. She follows people, for other people. She asked me if I know somebody nobody ever looks at twice. I didn't want to say it, but I thought of you.",
    sit: "Two people on every street hate each other, and they all end up at Auntie Sui's little table. She can't hear them properly anymore. You're good at listening, when you want to be.",
  },
  seoul: {
    shift: "My friend's a nurse over there. She says one of their paramedics has lost his driver, and he's standing outside the hospital asking strangers. You're a stranger.",
    brk: "There's a locksmith in Seoul, a Mr. Jeong. He opened a safe for your grandfather once, and he never told anybody. If he wants to talk to you, let him talk.",
    due: "Somebody called Ms. Gil is asking around for a person who'll knock on doors. It's not nice work. But there's nice, and then there's who does it instead of you.",
    dark: "Have you met Captain Cha? She used to have a ferry. She's got something smaller now, and she only takes it out at night. She might like some company.",
    tail: "There's a Mr. Noh in Seoul who used to bring people their court papers. He brought us ours, twice. He was always polite. He needs a person to walk behind somebody.",
    sit: "Grandpa Maeng used to run a school. Now he sits on the street with a kettle, and grown-ups come and tell on each other. He'd like some help. Take a hat, it's cold just sitting there.",
  },
  shanghai: {
    shift: "There's an old doctor in Shanghai whose driver's just had twins. He's got the siren on the roof and nobody at the wheel. I heard it from his sister.",
    brk: "Do you remember Mrs. Wei? No, you were too small. She cleaned for people, forty apartments. She still remembers all the doors. Go and say hello for me.",
    due: "Sister Luo counts everything. She's counting on somebody right now, I think. If she asks you to knock on a door, knock nicely.",
    dark: "Old Ge can't swim, did you know that? Forty years on the river. Somebody ought to go out with him at night. It could be you, if you're up.",
    tail: "My cousin's put an umbrella up for her son at the marriage market. A Miss Qiu checks if it's all true. She's looking for help. Don't let anybody put you on an umbrella.",
    sit: "There's a Madam Rao over there with a red armband who sorts out the neighbors. My aunt used to do that. She said it's never about the chicken. You'll see what I mean.",
  },
}[CITY];
/** steps of the story that can't be left waiting */
const RUSH = new Set(['race', 'fight', 'shoot', 'scene', 'chase', 'hunt', 'lose', 'come', 'end', 'ride', 'run', 'hot']), FIRST = 200, GAP = 420;
export class NightWork {
  /** c: S ui snd env walk rider jobs runs happen world save money */
  constructor(c) {
    Object.assign(this, c); this.quiet = 0; this.wait = FIRST; for (const k of ['shift', 'brk', 'due', 'dark', 'tail', 'sit']) if (this.runs[k]) this.runs[k].night = this; const me = this, R = this.runs, was = R.step.bind(R); R.step = (dt, p) => { was(dt, p); me.step(dt, p); };
  }
  get told() { const r = (this.S.runs ||= {}); return (r.told ||= {})[CITY] ||= []; }
  /** everybody who has work, the nearest first. now: they'd give it to you at this hour */
  list() { const w = this.S.foot ? this.walk.foot : this.rider; return this.runs.list().filter(r => NIGHT[r.id]).map(r => { const k = this.runs[r.id], [a, b, u] = NIGHT[r.id]; return { ...r, now: !k.day, on: !!(k.on || k.live), n0: k.mine.n, d: hyp(r.at[0] - w.x, r.at[1] - w.z), pay: `${this.money(a)}${b ? ` to ${this.money(b)}` : ''} ${u}` }; }).sort((p, q) => q.now - p.now || p.d - q.d); }
  /** their part of the page with your jobs */
  page(b, ph) {
    const h = (n, t) => { const e = document.createElement('h3'); e.textContent = t; b.append(e); return e; }, m = d => d < 995 ? `${Math.max(5, round(d / 5) * 5)} m` : `${(d / 1000).toFixed(1)} km`, J = this.jobs, L = this.list(); if (!L.length) return; h(0, 'People with work for you');
    const row = (r, s) => { const id = 'run:' + r.id, at = J.track === id; ph.row(b, r.n, s, at ? '' : 'Show me', () => { J.follow(id); ph.open('job'); }).classList.toggle('on', at); };
    for (const r of L) row(r, `${r.who}. ${r.where}, ${m(r.d)}. Pays ${r.pay}.`); const w = this.S.foot ? this.walk.foot : this.rider, D = this.runs.list().filter(r => !NIGHT[r.id]).map(r => ({ ...r, d: hyp(r.at[0] - w.x, r.at[1] - w.z) })).sort((p, q) => p.d - q.d).slice(0, 4); if (!D.length) return; h(0, 'Races and driving jobs nearby'); for (const r of D) row(r, `${r.who}. ${streetAt(...r.at).en}, ${m(r.d)}${r.t ? `. Your best: ${r.t}` : ''}.`);
  }
  /** they only work after dark: wait with them, or come back. In the story the hour isn't yours to change */
  dusk(P, line) {
    const J = this.jobs, S = this.S; J.talk(P, [line], () => { if (!S.free) return; J.look?.(P); J.choose(P, 'It\'ll be light for a while yet.', [['Wait here until it\'s dark', () => this.sit()], ['I\'ll come back', null]]); });
  }
  sit() {
    const S = this.S, e = $('black'); if (this.law0?.()) return; S.mode = 'talk'; this.world.frozen = true; document.body.classList.add('talking'); e?.classList.add('on'); this.walk.wait(() => { this.env.hour = 18.6; S.dawn = 0; this.save(); this.walk.wait(() => { e?.classList.remove('on'); S.mode = 'ride'; this.world.frozen = false; document.body.classList.remove('talking'); this.ui.pop('The lamps are on. It\'s evening'); }, 700); }, 900);
  }
  /** a word from Auntie Lan, when you've had nothing on for a while: about somebody you haven't met, who'd have you at this hour */
  step(dt, playing) {
    const S = this.S; if (!playing || S.mode !== 'ride' || this.world.frozen) return; if ((this.tt = (this.tt || 0) - dt) > 0) return; this.tt = 1; const J = this.jobs, busy = !this.happen.clear() || this.runs.shift?.live || this.runs.shift?.want || this.runs.brk?.on || this.runs.due?.on || this.runs.dark?.on || this.runs.tail?.on || this.runs.sit?.on || J.list.some(j => RUSH.has(j.do[j.i]?.[0])) || S.leg > 0 || !S.free && (S.fam.ph || 0) < 2; if (busy) { this.quiet = 0; return; } this.quiet++; this.wait--; if (this.wait > 0 || this.quiet < 25) return;
    const T = this.told, r = this.list().find(q => q.now && !q.n0 && !T.includes(q.id) && WORD[q.id]); if (!r) { this.wait = 60; return; } this.wait = GAP; T.push(r.id); this.snd.msg?.(); this.ui.toast('Auntie Lan', WORD[r.id], 9500); setTimeout(() => S.mode === 'ride' && this.ui.pop('It\'s on your phone, under Jobs'), 5200); this.save();
  }
}

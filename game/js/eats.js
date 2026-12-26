// Eating and drinking: menus at every place that serves food, what each dish does for you and for how long, eating with your crew, and the Food page on the phone.
// The dishes are in dishes.js. What they look like is in plates.js.
import { named } from './markettext.js';
import './lanes.js'; // its people and machines have to be known before the menus are dealt out
import { CITY } from './where.js';
import { MENU, LIKES, FAVE, TREAT, ASK, REG, SHORT } from './dishes.js';
import { plate, howTo } from './plates.js';
import { LIFE } from './life.js';
import { act } from './acts.js';
import { load, store } from './keep.js';
import { money, $ } from './ui.js';

const hyp = Math.hypot, pick = a => a[Math.random() * a.length | 0], M = MENU[CITY] || {}, ALL = Object.entries(M).flatMap(([k, l]) => l.map(d => ({ k, d }))), idOf = (k, d) => `${CITY[0] + CITY[1]}:${k}:${d[0]}`;
/** what a dish can do. t: said when you've eaten it · s: on a list */
export const DOES = {
  f: { n: 'Fed', c: '#ffb35a', t: 'You can take two more hits in a fist fight, and food you deliver stays hot longer.', s: 'Two more hits in a fist fight' },
  h: { n: 'Fired up', c: '#ff5f4a', t: 'Your punches land harder.', s: 'Your punches land harder' },
  a: { n: 'Awake', c: '#8fd8ff', t: 'Everything you ride or drive is a little faster.', s: 'A little faster on the road' },
  r: { n: 'Fresh', c: '#7dffb0', t: 'You run and swim faster.', s: 'You run and swim faster' },
  c: { n: 'Calm', c: '#d8b4ff', t: 'Your ride is smoother, and guards take longer to notice you.', s: 'Smoother rides, and guards notice you later' },
};
const each = (p, n) => n ? `${money(p)} for ${n + 1}` : money(p);
// a place with a menu has one thing to say about it: what would you like?
for (const k in M) if (LIFE[k]) Object.assign(LIFE[k], { do: !LIFE[k].n && k === 'xvend' ? 'Buy a drink' : M[k][0][5] && ['cup', 'can', 'tea', 'glass'].includes(M[k][0][5].split(' ')[0]) ? 'Order something to drink' : 'Order something to eat', p: 0, fx: undefined, menu: 1 });

export class Eats {
  /** c: S ui snd walk rider brawl sneak posse jobs quests atlas inner record() swim */
  constructor(c) { Object.assign(this, c); this.on = {}; this.top = {}; this.ate = new Set(load().ate || []); this.with = 0; this.el = document.createElement('div'); this.el.id = 'fed'; $('where').prepend(this.el); this.walk.eats = this; this.brawl.eats = this; this.sneak.eats = this; }
  has(k) { return this.on[k] > 0; }
  /** what's yours already in this city, and how much there is */
  get got() { let n = 0; for (const { k, d } of ALL) if (this.ate.has(idOf(k, d))) n++; return n; }
  get all() { return ALL.length; }
  menu(k) { return M[k]; }
  /** have you had everything they make here? */
  reg(k) { return M[k].every(d => this.ate.has(idOf(k, d))); }
  give(k, min) { const s = min * 60; this.on[k] = Math.max(this.on[k] || 0, s); this.top[k] = Math.max(this.top[k] || 0, s); if (k === 'f') this.S.buff.full = 1; this.apply(); this.draw(); }
  // ================= at the counter =================
  order(R, L, n, zh, end) {
    const S = this.S, k = this.walk.who(R), l = M[k], reg = this.reg(k), P = this.near(), cost = d => Math.round(d[2] * (reg ? .5 : 1)), opts = l.map(d => `${d[0]}, ${each(cost(d) * (P.length + 1), P.length)}`), text = L.n ? reg ? pick(REG) : pick(ASK) : pick(L.hi) + (reg ? ' You know which button sticks, so it\'s half price.' : ''), a = l.map(d => `${d[0]}: ${DOES[d[3]].n.toLowerCase()} for ${d[4]} min`).join('. ') + '.';
    this.ui.choose(n, zh, `${text} (${a})`, [...opts, 'Nothing, thanks'], i => { const d = l[i]; if (!d) return end(); const c = cost(d) * (P.length + 1); if (S.money < c) { this.ui.talk(n, zh, [L.n ? pick(SHORT) : 'You haven\'t got the coins for it.'], end, () => this.snd.tick()); return; } S.money -= c; if (c) this.snd.cash(); end(); this.eat(R, k, d, P); });
  }
  /** who's eating with you */
  near() { const f = this.walk.foot, p = this.posse; return p ? p.out.filter(q => q.st === 'foot' && q.act !== 'down' && !q.leave && !q.job && (q.R || null) === (f.room || null) && hyp(q.x - f.x, q.z - f.z) < 9) : []; }
  eat(R, k, d, P = []) {
    const id = idOf(k, d), new1 = !this.ate.has(id), W = this.walk, how = howTo(d[5]), prop = plate(d[5]); if (R?.built?.keep?.m) act(R.built.keep.m, 'give'); W.body('take', { wait: .3 }); W.body(how, { after: 1, prop }); P.forEach((q, i) => act(q.m, how, { wait: 1.1 + i * .35, prop })); this.quests?.emit?.('use', k);
    this.give(d[3], d[4]); const E = DOES[d[3]]; W.wait(() => this.ui.toast(`${d[0]} ${d[1]}`, `${d[6]} ${E.n} for ${d[4]} minutes. ${E.t}`, 6500), 900); if (new1) { this.ate.add(id); store({ ate: [...this.ate] }); this.record?.()?.add('dish'); W.wait(() => { const n = this.got; if (n === this.all) { this.S.money += 5000; this.ui.pop(`You've eaten everything there is in ${CITY[0].toUpperCase() + CITY.slice(1)}. +${money(5000)}`); this.snd.stamp?.(); } else if (n % 5 === 0 || this.reg(k)) this.ui.pop(this.reg(k) ? 'You\'ve had the whole menu. It\'s half price here from now on' : `${n} of ${this.all} dishes`); }, 4200); }
    this.meal(d, P);
  }
  /** a meal with somebody is worth more than the food */
  meal(d, P) {
    if (!P.length) return; const p = this.posse, t = performance.now() / 1000, first = t - (this.with || -1e9) > 200; let said = 0; this.with = first ? t : this.with; for (const q of P) { const fav = (LIKES[q.k]?.[CITY] || '').split('|').includes(d[0]), r = p.rec[q.k]; if (fav && !(r.liked || []).includes(d[0])) { (r.liked ||= []).push(d[0]); p.gain(q.k, 45); said = q; this.walk.wait(() => p.say(q, pick(FAVE[q.k])), 4600); } else if (first) p.gain(q.k, fav ? 20 : 10); }
    if (!said && first) { const q = pick(P); if (TREAT[q.k]) this.walk.wait(() => p.say(q, pick(TREAT[q.k])), 4300); } p.keep();
  }
  // ================= while it lasts =================
  apply() { const B = this.S.buff, o = this.on, f = this.walk.foot; B.zip = Math.max(o.a || 0, 0); B.calm = Math.max(o.c || 0, 0); f.perk = o.r > 0 ? 1.12 : 1; if (this.swim) this.swim.perk = f.perk; }
  step(dt) {
    const S = this.S; if (S.mode !== 'ride') { if (S.mode === 'title') this.reset(); return; } let any = 0; for (const k in this.on) if (this.on[k] > 0) { any = 1; if ((this.on[k] -= dt) <= 0) { this.on[k] = 0; this.top[k] = 0; this.ui.pop({ f: 'You could eat again', h: 'You\'ve cooled down', a: 'You\'re getting tired again', r: 'You\'re not so fresh anymore', c: 'It\'s wearing off' }[k]); } } if (any || this.was) this.apply(); this.was = any; if ((this.ht = (this.ht || 0) - dt) < 0) { this.ht = .5; this.draw(); }
  }
  draw() {
    const l = this.S.mode === 'ride' ? Object.keys(DOES).filter(k => this.on[k] > 0) : [], m = k => { const s = Math.ceil(this.on[k] / 5) * 5; return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; }, s = l.map(k => k + m(k)).join(); if (s === this.s) return; this.s = s;
    this.el.innerHTML = l.map(k => `<p style="--c:${DOES[k].c};--h:${Math.round(this.on[k] / this.top[k] * 100)}%"><b>${DOES[k].n}</b><i>${m(k)}</i></p>`).join('');
  }
  reset() { if (!this.was && !this.s) return; this.on = {}; this.top = {}; this.was = 0; this.apply(); this.draw(); }
  // ================= on your phone =================
  /** the nearest place of this kind */
  where(k) { const f = this.S.foot ? this.walk.foot : this.rider; let b = null, D = 1e9; for (const R of this.inner.list) { if (this.walk.who(R) !== k) continue; const p = this.jobs.lx(R); if (!p || p.x === undefined) continue; const d = hyp(p.x - f.x, p.z - f.z); if (d < D) { D = d; b = { R, x: p.x, z: p.z, d }; } } return b; }
  page(b, ph) {
    const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, now = Object.keys(DOES).filter(k => this.on[k] > 0);
    b.append(el('p', 'no', `You've had ${this.got} of the ${this.all} dishes in ${CITY[0].toUpperCase() + CITY.slice(1)}. Everything you eat or drink does something for you for a few minutes. Try a whole menu, and it's half price there from then on.`));
    if (now.length) for (const k of now) { const r = el('div', 'gr fx'); r.style.setProperty('--c', DOES[k].c); const p = el('p'); p.append(el('b', '', DOES[k].n), el('span', '', DOES[k].s)); r.append(p, el('strong', '', `${Math.ceil(this.on[k] / 60)} min left`)); b.append(r); }
    for (const k in M) {
      const at = this.where(k), nm = PLACE[k] || k; if (!at) continue; const r = ph.row(b, nm, `${M[k].filter(d => this.ate.has(idOf(k, d))).length} of ${M[k].length}. ${Math.max(10, Math.round(at.d / 10) * 10)} m away`, 'Take me', () => { ph.close(); this.atlas.set({ x: at.x, z: at.z, name: nm, R: at.R }); this.ui.pop(`Heading for ${nm}`); }); r.classList.add('fd');
      const ul = el('ul', 'dsh'); for (const d of M[k]) { const ok = this.ate.has(idOf(k, d)), li = el('li', ok ? 'ok' : ''); li.style.setProperty('--c', DOES[d[3]].c); li.append(el('b', '', d[0]), el('i', '', d[1]), el('span', '', `${DOES[d[3]].n}, ${d[4]} min`), el('em', '', ok ? '✓' : money(d[2]))); ul.append(li); } b.append(ul);
    }
  }
}
const PLACE = { ...named(K => `${K.en}, night market`), conv: 'The night mart', cues: 'Pool hall', noodle: 'Noodle shop', tea: 'Tea stand', breakfast: 'Breakfast shop', betel: 'Drinks stand', herb: 'Herb shop', hotpot: 'Hotpot restaurant', cafe: 'Coffee shop', fruit: 'Fruit shop', xcart: 'Food cart', xvend: 'Vending machine', bakery: 'Bakery', sushi: 'Sushi belt', icecream: 'Ice cream shop', teahouse: 'Teahouse', sky: 'Sky bar', bar: 'Bar', drumgrill: 'Grill', wonton: 'Wonton shop', cnnoodle: 'Lane noodle shop' };

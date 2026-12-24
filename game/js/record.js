// What you've done, and what it's made you good at. Counts are kept across every night and every city.
// Most counts are read off the rest of the game twice a second. For anything else: record.add('photo').
import { CITY } from './where.js';
import { load, store } from './keep.js';
import { $, money } from './ui.js';

const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const num = n => Math.round(n).toLocaleString('en-US'), km = m => m < 995 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 9950 ? 1 : 0)} km`;
export const TOP = 10;
/** xp: what counts, and how much. does: what a level gives you, none of it in a gunfight */
export const SKILL = {
  drive: { n: 'Driving', xp: { ride: .012, drift: .16, near: 5, air: 9 }, does: l => l ? `Cars hold the road ${l * 4}% better.` : 'Slides, close calls and distance all count.' },
  feet: { n: 'Running', xp: { foot: .03, vault: 4, slide: 6, roll: 2, jump: .5 }, does: l => l ? `You run ${(l * 2.5).toFixed(l % 2 ? 1 : 0)}% faster.` : 'Get around on foot, and go over things instead of round them.' },
  fists: { n: 'Fists', xp: { hits: 1.5, counter: 8, thrown: 8, quiet: 7, jump: 9, dodge: 3, fist: 15 }, does: l => l > 1 ? `You can take ${l >> 1} more ${l >> 1 > 1 ? 'hits' : 'hit'} in a fistfight.` : 'Win fights with your hands.' },
  street: { n: 'Street sense', xp: { help: 25, talk: 4, lost: 20, rooms: 2 }, does: l => l ? `The police lose you ${l * 8}% sooner.` : 'Talk to people, help them, and lose the police.' },
  work: { n: 'Earning', xp: { jobs: 20, orders: 16, taxi: 8, fares: 8, saved: 20 }, does: l => l ? `Jobs pay you ${l * 3}% extra.` : 'Finish what people ask you to do.' },
  games: { n: 'Steady hands', xp: { plays: 5, prizes: 9, races: 18, photo: 2 }, does: l => l ? `Prizes are ${l * 5}% bigger.` : 'Play things, race, and take pictures.' },
};
/** id: [name, what to do, what's counted, how many, what it pays, how to write the count] */
const DEEDS = [
  ['walk1', 'Walk it off', 'Cover 3 km on foot', 'foot', 3000, 200, km], ['walk2', 'Two pairs of shoes', 'Cover 20 km on foot', 'foot', 20000, 800, km], ['vault', 'Over, not around', 'Climb or vault over 25 things', 'vault', 25, 250], ['hood', 'Sorry about the paint', 'Slide across the hoods of 8 cars', 'slide', 8, 300], ['roll', 'Keep your head down', 'Roll 20 times in a gunfight', 'roll', 20, 250],
  ['ride1', 'The last delivery', 'Drive or ride 25 km', 'ride', 25000, 300, km], ['ride2', 'A hundred kilometers', 'Drive or ride 100 km', 'ride', 100000, 1500, km], ['boat', 'River rat', 'Go 5 km by boat', 'sail', 5000, 400, km], ['fly', 'Above all this', 'Fly 10 km', 'fly', 10000, 600, km], ['drift', 'Sideways', 'Slide for 1 km, all told', 'drift', 1000, 500, km], ['near', 'A coat of paint', 'Miss 40 cars by almost nothing', 'near', 40, 400], ['air', 'All four wheels', 'Leave the ground 12 times', 'air', 12, 400], ['style', 'Nobody will believe you', 'Score 2,500 in one unbroken run', 'best', 2500, 700], ['cars1', 'Something of your own', 'Have 2 cars in your garage', 'garage', 2, 300], ['cars5', 'A fleet', 'Own 5 cars at once', 'garage', 5, 1500], ['sold', 'No questions', 'Sell 5 cars for parts', 'sold', 5, 500],
  ['fist1', 'Not the face', 'Win a fistfight', 'fist', 1, 150], ['fist2', 'Ten to nothing', 'Win 10 fistfights', 'fist', 10, 900], ['catch', 'I saw that coming', 'Catch 10 arms in the middle of a swing', 'counter', 10, 500], ['art1', 'Under instruction', 'Learn a move from one of the teachers', 'arts', 1, 200], ['art2', 'Three teachers', 'Learn all nine moves', 'arts', 9, 3000], ['throw', 'Introduce him to his friends', 'Throw 12 people', 'thrown', 12, 500], ['pick', 'Whatever\'s lying around', 'Pick up 10 bottles, pipes or planks in a fight', 'armed', 10, 300], ['fight', 'Still here', 'Win 30 fights of any kind', 'wins', 30, 1500], ['down', 'Get up', 'Lose a fight, and get up again', 'downs', 1, 100],
  ['cop1', 'Wrong turn, officer', 'Lose the police', 'lost', 1, 200], ['cop2', 'They know your back', 'Lose the police 10 times', 'lost', 10, 1200], ['cop3', 'Helping with their questions', 'Get caught', 'busted', 1, 50],
  ['talk1', 'Do you know everybody?', 'Talk to people 25 times', 'talk', 25, 250], ['talk2', 'Everybody knows you', 'Talk to people 150 times', 'talk', 150, 1200], ['help1', 'Somebody stopped', 'Help a stranger when something goes wrong in the street', 'help', 1, 100], ['help2', 'Not from around here?', 'Help 10 strangers', 'help', 10, 700], ['help3', 'The good one', 'Help 30 strangers', 'help', 30, 2000],
  ['job1', 'Reliable', 'Finish 10 jobs', 'jobs', 10, 500], ['job2', 'Very reliable', 'Finish 40 jobs', 'jobs', 40, 2000], ['food', 'Still hot', 'Deliver 10 orders', 'orders', 10, 600], ['rich1', 'Rent money', `Earn ${money(10000)}, all told`, 'earned', 10000, 500, money], ['rich2', 'A lot of cash for one person', `Earn ${money(100000)}, all told`, 'earned', 100000, 5000, money], ['cab', 'Just drive', 'Take 5 taxis', 'taxi', 5, 200],
  ['room1', 'Is this your kitchen?', 'Walk into 25 different rooms', 'rooms', 25, 300], ['room2', 'The door was open', 'Walk into 100 different rooms', 'rooms', 100, 1500], ['stamp', 'A full book', 'Find all 10 stamps', 'stamps', 10, 1500], ['city', 'Three cities', 'See Taipei, Seoul and Shanghai', 'cities', 3, 600], ['storm', 'You\'ll catch your death', 'Stand outside in a thunderstorm for a whole minute', 'storm', 60, 200, n => `${Math.round(n)} s`],
  ['game1', 'One more go', 'Try 5 different activities', 'did', 5, 200], ['game2', 'Regular customer', 'Try 20 different activities', 'did', 20, 1000], ['game3', 'Nothing left to try', 'Try 40 different activities', 'did', 40, 3000], ['race1', 'First across', 'Win a medal in a race or a round', 'medals', 1, 300], ['race2', 'A shelf full', 'Win medals in 8 different races and rounds', 'medals', 8, 2000], ['find1', 'What\'s that sound?', 'Find something hidden', 'found', 1, 200], ['find2', 'Somebody left these', 'Find 24 hidden things', 'found', 24, 3000], ['find3', 'All three stories', 'Find all 72, in all three cities', 'found', 72, 15000], ['swim1', 'Cold water', 'Swim 100 meters', 'swim', 100, 200, km], ['swim2', 'Bank to bank', 'Swim 1 km', 'swim', 1000, 1200, km], ['jump1', 'Mind the gap', 'Jump off something high', 'jumps', 1, 200], ['jump2', 'Leaf on the wind', 'Jump off something high 15 times', 'jumps', 15, 1000], ['bull', 'Dead center', 'Come down right in the middle of 5 rings', 'bulls', 5, 1500], ['paper', 'Front page', 'Sell 8 pictures to the paper', 'sold2', 8, 800], ['photo', 'Look at us', 'Take 15 pictures', 'photo', 15, 300],
  ['shop1', 'Your name on the lease', 'Buy a business', 'shops', 1, 500], ['shop2', 'The street is yours', 'Own every business in a city', 'shops', 5, 5000], ['crew1', 'Company', 'Call somebody to come along', 'called', 1, 300], ['crew2', 'They\'d take a bullet for you', 'Get that close to one of your crew', 'close', 1, 4000], ['jump1', 'Change of vehicle', 'Jump from something that\'s moving onto something else that\'s moving', 'jump', 1, 800], ['jump2', 'Never touches the ground', 'Do it 15 times', 'jump', 15, 3000], ['quiet1', 'Go to sleep', 'Take down 5 people from behind', 'quiet', 5, 400], ['quiet2', 'They never heard you', 'Take down 30 people from behind', 'quiet', 30, 2500], ['yard1', 'What they were keeping', 'Open the strongbox in a yard by the river', 'yard', 1, 500], ['yard2', 'The whole river', 'Clear 9 yards', 'yard', 9, 5000], ['ghost', 'Nobody was here', 'Empty a strongbox without anybody seeing you, or touching anybody', 'ghost', 1, 1500], ['save', 'Not tonight', 'Chase 5 crews out of your businesses', 'saved', 5, 1200],
].map(([id, n, d, k, t, pay, f]) => ({ id, n, d, k, t, pay, f: f || num }));
/** the page of numbers */
const LIST = [['foot', 'On foot', km], ['ride', 'On wheels', km], ['sail', 'On the water', km], ['fly', 'In the air', km], ['earned', 'Money earned', money], ['jobs', 'Jobs finished'], ['orders', 'Orders delivered'], ['wins', 'Fights won'], ['fist', 'With your hands'], ['downs', 'Fights lost'], ['counter', 'Arms caught'], ['thrown', 'People thrown'], ['lost', 'Times you lost the police'], ['busted', 'Times they caught you'], ['help', 'Strangers helped'], ['talk', 'Conversations'], ['rooms', 'Rooms you\'ve been in'], ['did', 'Activities tried'], ['photo', 'Pictures taken'], ['found', 'Hidden things found'], ['swim', 'Swum', km], ['arts', 'Moves learned'], ['jumps', 'Jumps'], ['drop', 'Longest way down', km], ['vault', 'Things climbed over'], ['drift', 'Sideways', km], ['near', 'Near misses'], ['best', 'Best unbroken run'], ['taxi', 'Taxis taken'], ['sold', 'Cars sold for parts']];

export class Record {
  /** c: S ui snd walk rider drive law brawl leap flow jobs quests garage taxi happen turf() weather */
  constructor(c) {
    Object.assign(this, c); const r = load().rec || {}; this.n = r.n || {}; this.got = new Set(r.got || []); this.xp = r.xp || {}; this.last = {}; this.t = 0; this.st = 0; this.q = []; this.box = el('section'); this.box.id = 'award'; this.box.setAttribute('role', 'status'); document.body.append(this.box); this.lv0 = {}; for (const k in SKILL) this.lv0[k] = this.level(k);
    const add = (k, v) => this.add(k, v), after = (o, f, g) => { const was = o[f]; o[f] = (...a) => { const r = was?.apply(o, a); g(...a); return r; }; }; for (const o of [this.garage, this.taxi, this.happen]) o.record = add;
    after(this.brawl, 'onWin', () => { add('wins'); if (!this.brawl.gunfight) add('fist'); }); after(this.brawl, 'onDown', () => add('downs')); after(this.law, 'onLost', () => add('lost')); after(this.law, 'onBust', () => add('busted')); after(this.jobs, 'finish', j => { if (!j.op) { add('jobs'); this.tip(j.pay); } }); after(this.quests, 'chat', o => o && add('talk'));
    this.set(); this.look(1);
  }
  // ================= counting =================
  add(k, v = 1) { this.n[k] = (this.n[k] || 0) + v; this.gain(k, v); this.dirty = 1; }
  most(k, v) { const w = this.n[k] || 0; if (v > w) { this.n[k] = v; this.gain(k, v - w); this.dirty = 1; } }
  gain(k, v) { for (const s in SKILL) { const q = SKILL[s].xp[k]; if (q) this.xp[s] = (this.xp[s] || 0) + q * v; } }
  level(s) { return Math.min(TOP, Math.floor(Math.sqrt((this.xp[s] || 0) / 45))); }
  /** how far to the next, 0 to 1 */
  part(s) { const l = this.level(s), a = l * l * 45, b = (l + 1) ** 2 * 45; return l >= TOP ? 1 : ((this.xp[s] || 0) - a) / (b - a); }
  /** the counters other people keep. first: just remember where they are */
  look(first) {
    const S = this.S, f = this.walk.foot, r = this.rider, L = this.leap.n, M = this.brawl.melee.n, F = this.flow, med = S.foot ? null : r.car?.q.med || 'road', now = { foot: f.odo || 0, vault: L.vault, slide: L.slide, roll: L.roll, jump: L.jump, counter: M.counter, thrown: M.thrown, dodge: M.dodge, armed: M.armed, hits: M.hits || 0, drift: F.sum.drift, near: F.sum.near, air: F.sum.air, orders: S.log?.length || 0, plays: S.plays || 0, prizes: S.prizes || 0 };
    for (const k in now) { const d = now[k] - (this.last[k] ?? now[k]); if (!first && d > 0) this.add(k, d); this.last[k] = now[k]; }
    { const o = r.odo || 0, d = o - (this.odo ?? o); if (!first && d > 0 && d < 60 && med) this.add(med === 'water' ? 'sail' : med === 'air' ? 'fly' : 'ride', d); this.odo = o; }
    { const d = S.money - (this.cash ?? S.money), same = this.purse === (S.free ? 1 : 0) + ':' + CITY; if (!first && d > 0 && same && S.mode !== 'title') this.add('earned', d); this.cash = S.money; this.purse = (S.free ? 1 : 0) + ':' + CITY; }
    this.most('best', F.best || 0); this.most('rooms', S.rooms?.size || 0); this.most('stamps', S.stamps?.size || 0); this.most('did', S.did?.size || 0); this.most('garage', S.cars?.length || 0); this.most('shops', this.turf?.()?.count || 0); this.most('medals', Object.values(S.runs || {}).filter(q => q.m >= 0 && q.m !== undefined).length); const c = this.n.where ||= []; if (S.mode !== 'title' && !c.includes(CITY)) { c.push(CITY); this.most('cities', c.length); }
  }
  // ================= what a level is good for =================
  set() { const l = s => this.level(s); this.walk.foot.fit = 1 + l('feet') * .025; this.rider.know = 1 + l('drive') * .04; this.brawl.tough1 = l('fists') >> 1; this.law.sly = 1 + l('street') * .08; this.S.steady = 1 + l('games') * .05; }
  tip(pay) { const n = Math.round((pay || 0) * this.level('work') * .03 / 5) * 5; if (n > 0) { this.S.money += n; this.ui.pop(`+${money(n)} on top`); } }
  // ================= telling you =================
  show(a, b, c, up) { this.q.push([a, b, c, up]); }
  step(dt) {
    const S = this.S; if (S.mode === 'title' || S.mode === 'load') { this.cash = undefined; return; } if ((this.t += dt) > .5) {
      if (this.weather.k === 'storm' && this.weather.g > .3 && S.mode === 'ride' && !(S.foot && this.walk.foot.room && !this.walk.foot.room.open)) this.add('storm', this.t); this.t = 0; this.look();
      for (const s in SKILL) { const l = this.level(s); if (l > this.lv0[s]) { this.lv0[s] = l; this.set(); this.show(`${SKILL[s].n}, level ${l}`, SKILL[s].does(l), '', 1); this.save(); } }
      for (const d of DEEDS) if (!this.got.has(d.id) && (this.n[d.k] || 0) >= d.t) { this.got.add(d.id); S.money += d.pay; this.cash = S.money; this.show(d.n, d.d, '+' + money(d.pay)); this.save(); }
    }
    if ((this.st += dt) > 15 && this.dirty) this.save(); const B = this.box; if (this.on > 0) { if ((this.on -= dt) <= 0) B.classList.remove('on'); return; } if ((this.gap = (this.gap || 0) - dt) > 0 || !this.q.length || S.mode !== 'ride' || this.jobs.fighting || S.film > 0 || document.body.classList.contains('phoning')) return;
    const [a, b, c, up] = this.q.shift(); B.textContent = ''; const i = el('i'); i.innerHTML = up ? '<svg viewBox="0 0 24 24"><path d="M12 3l8 9h-5v9H9v-9H4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.4-6 3.4 1.3-6.7-5-4.6 6.8-.8z"/></svg>'; const p = el('p'); p.append(el('b', '', a), el('span', '', b)); B.append(i, p); if (c) B.append(el('em', '', c)); B.classList.add('on'); this.on = 5; this.gap = .6; this.snd.note?.(up ? 523 : 659, .14, 0, 'triangle', .26); this.snd.note?.(up ? 784 : 988, .3, .11, 'triangle', .24);
  }
  save() { this.st = 0; this.dirty = 0; store({ rec: { n: this.n, got: [...this.got], xp: this.xp } }); }
  // ================= on the phone =================
  page(b, phone) {
    const tab = this.tab || 0, T = el('div', 'tabs'); ['Skills', 'Done', 'Numbers', 'Found'].forEach((t, i) => { const q = el('button', i === tab ? 'on' : '', t); q.setAttribute('aria-pressed', i === tab); q.onclick = () => { this.tab = i; phone.open('rec'); b.scrollTop = 0; b.querySelectorAll('.tabs button')[i]?.focus(); }; T.append(q); }); b.append(T);
    const bar = (r, k, c) => { const m = el('div', 'mt'), i = el('i'); i.style.width = `${Math.round(Math.min(1, k) * 100)}%`; if (c) i.style.background = c; m.append(i); r.append(m); };
    if (tab === 0) for (const s in SKILL) { const l = this.level(s), r = el('div', 'gr sk'), p = el('p'); p.append(el('b', '', SKILL[s].n), el('span', '', SKILL[s].does(l))); r.append(p, el('strong', '', l >= TOP ? 'Top' : String(l))); bar(r, this.part(s)); b.append(r); } if (tab === 0) this.moves?.()?.page(b, el);
    else if (tab === 1) { b.append(el('p', 'hn', `${this.got.size} of ${DEEDS.length} done.`)); for (const d of [...DEEDS].sort((x, y) => this.got.has(x.id) - this.got.has(y.id) || Math.min(1, (this.n[y.k] || 0) / y.t) - Math.min(1, (this.n[x.k] || 0) / x.t))) { const ok = this.got.has(d.id), v = Math.min(d.t, this.n[d.k] || 0), r = el('div', 'gr sk' + (ok ? ' ok' : '')), p = el('p'); p.append(el('b', '', d.n), el('span', '', d.d)); r.append(p, el('strong', '', ok ? 'Done' : '+' + money(d.pay))); if (!ok) { bar(r, v / d.t, '#46b0d8'); r.append(el('small', '', `${d.f(v)} of ${d.f(d.t)}`)); } b.append(r); } }
    else if (tab === 3) this.hunt?.()?.page(b, el);
    else for (const [k, n, f] of LIST) { const r = el('div', 'gr nu'); r.append(el('p', '', n), el('strong', '', (f || num)(this.n[k] || 0))); b.append(r); }
  }
}

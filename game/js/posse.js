// The people you can call out to come with you: who they are tonight, how close you are, what they can do for you, and orders.
// How they walk, ride and fight is in crew.js. What they say is in possetext.js. In the story, the story decides who comes; how close you get still counts.
import { THREE, GB, col, clamp, damp, angDiff } from './core.js';
import { CITY } from './where.js';
import { CREW } from './crewtext.js';
import { PEOPLE, LV, GIFT, HERE, HOME, CLOSER, OH, SAVE, WALL, TAKE, FOCUS, STAY, FREE } from './possetext.js';
import { act, base, rest } from './acts.js';
import { LIKES } from './dishes.js';
import { clearTo, corner, blocked } from './guns.js';
import { load, store } from './keep.js';
import { money, $ } from './ui.js';

const { sin, cos, hypot: hyp, atan2, min, max, abs } = Math, pick = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a);
const NEED = [0, 80, 220, 460, 820], VEST = 3500, GUN = 9000, STEP = 1.05;

export class Posse {
  /** c: S ui snd scene cam mats walk rider drive brawl sneak yards jobs law weather env help record() */
  constructor(c) {
    Object.assign(this, c); this.crew = this.jobs.crew; const s = this.S.crew = load().crew || {}; s.on ||= {}; for (const k in CREW) s[k] ||= { xp: 0 }; this.due = {}; this.new1 = new Set(); this.t = 0; this.shut = 0; this.fit0 = 0; this.focus = null; this.save1 = null; this.dirty = 0;
    const g = new GB(), C = col('#ffb35a'); g.limb([-.26, .34, 0], [0, 0, 0], .045, .045, C, 3, undefined, 6); g.limb([0, 0, 0], [.26, .34, 0], .045, .045, C, 3, undefined, 6); this.m = new THREE.Mesh(g.build(), this.mats.c); this.m.visible = false; this.scene.add(this.m);
    const B = this.brawl, win = B.onWin, drop = B.drop.bind(B); B.onWin = (...a) => { const r = win?.apply(B, a); for (const q of this.out) this.gain(q.k, 24); return r; }; B.drop = (q, by) => { if (by?.k && this.S.crew[by.k]) this.gain(by.k, 7); return drop(q, by); };
    B.saver = () => this.fall(); B.shield = n => this.wall(n); this.crew.posse = this; this.jobs.posse = this; this.el = document.createElement('div'); this.el.id = 'crew'; $('where').prepend(this.el); this.el.addEventListener('pointerdown', e => { if (e.target.closest('#crO')) { e.preventDefault(); this.give(); } });
  }
  get rec() { return this.S.crew; }
  /** is it up to you who comes? Only once the story has let go */
  get mine() { const V = this.S.fam; return !!V && !!(V.free || V.ph > 4); }
  get names() { const V = this.S.fam || {}; return PEOPLE.filter(k => !(k === 'kun' && !V.free && this.jobs.lostKun)); }
  get out() { return this.crew.on.filter(q => q.shown && this.rec[q.k]); }
  /** jobs.js asks: who comes with you, when nobody else decides */
  list() { const on = this.rec.on[CITY] || []; return this.names.filter(k => on.includes(k) && !this.due[k]); }
  level(k) { const x = this.rec[k]?.xp || 0; let l = 1; while (l < 5 && x >= NEED[l]) l++; return l; }
  part(k) { const x = this.rec[k]?.xp || 0, l = this.level(k); return l > 4 ? 1 : (x - NEED[l - 1]) / (NEED[l] - NEED[l - 1]); }
  has(q, k) { return GIFT[q.k]?.k === k && this.level(q.k) > 1 && q.act !== 'down' && q.shown; }
  gain(k, n) {
    const r = this.rec[k], a = this.level(k); if (!r) return; r.xp += n; this.dirty = 1; const b = this.level(k); if (b <= a) return; const q = this.crew.all[k]; this.fit(q); this.walk.wait(() => { this.ui.toast(q.name, pick(CLOSER[k] || ['...']), 5200); this.ui.pop(`${q.name}: ${LV[b - 1].toLowerCase()}`); this.snd.ding?.(1); if (b === 2 && GIFT[k]) this.help(`${q.name} can do more for you now. ${GIFT[k].n}: ${GIFT[k].t}`); }, 1500); if (b > 3) this.record?.()?.add('close');
  }
  /** how good somebody is by now */
  fit(q) { const r = this.rec[q.k]; if (!r) return; const l = this.level(q.k); q.top = 4 + l + (r.vest ? 3 : 0); q.aim = (l - 1) * .045; q.quick = 1 - (l - 1) * .08; q.sure = GIFT[q.k]?.k === 'sure' && l > 1; if (r.gun && q.gun === 'pistol') { q.gun = 'auto'; if (q.m) q.dress(q.tie || 0); } }
  say(q, t, ms = 4200) { if (t) this.crew.say(q, t, ms); }
  /** a word about what just happened, now and then */
  react(k, p = 1) { if (this.t < this.shut || Math.random() > p || this.S.mode !== 'ride') return; const l = this.out.filter(q => OH[k]?.[q.k] && q.act !== 'down' && !q.wait); if (!l.length) return; const q = pick(l); this.shut = this.t + 22; this.walk.wait(() => this.say(q, pick(OH[k][q.k])), 900); }
  /** crew.js asks for things to say. Nothing in the story: it has its own */
  talk(q) { return this.mine && this.rec[q.k] ? FREE.talk(q.k) : null; }
  along(q) { return this.mine && this.rec[q.k] ? FREE.along(q.k) : null; }
  stay(q) { return this.mine && STAY[q.k] || q.stay; }
  // ================= coming and going =================
  call(k) {
    const l = this.rec.on[CITY] ||= [], q = this.crew.all[k]; if (!l.includes(k)) l.push(k); this.due[k] = rnd(3, 6); this.new1.add(k); this.keep(); this.ui.pop(`${q.name} is on the way`); this.record?.()?.add('called');
  }
  send(k) { const q = this.crew.all[k]; this.rec.on[CITY] = (this.rec.on[CITY] || []).filter(p => p !== k); delete this.due[k]; if (q.shown) this.say(q, pick(HOME[k] || ['See you.'])); this.jobs.pt0 = 0; this.keep(); }
  keep() { store({ crew: this.rec }); this.dirty = 0; }
  // ================= in a fight =================
  /** brawl.js: that was the last of it. Can anybody get to you? true: you're not out yet */
  fall() {
    const B = this.brawl, f = this.walk.foot; if (B.o?.spar || this.saved === B.o) return false; const q = this.out.filter(q => this.has(q, 'up') && !q.wait && q.st === 'foot' && q.R === (B.o?.R || null) && hyp(q.x - f.x, q.z - f.z) < 20).sort((a, b) => hyp(a.x - f.x, a.z - f.z) - hyp(b.x - f.x, b.z - f.z))[0]; if (!q) return false;
    this.saved = B.o; B.hp = 1; B.safe = 1; f.pin = 1; f.v = 0; this.save1 = { q, t: 0, h: 0 }; q.job = { k: 'up' }; q.act = 'move'; if (B.armed) B.duck = 1; else act(f.m, 'beaten', { T: 9 }); B.slow = .9; this.say(q, pick(SAVE[q.k]), 3000); return true;
  }
  /** somebody stands in front of you. true: it hit them */
  wall(n) { const f = this.walk.foot, B = this.brawl; if (B.o?.spar) return false; const q = this.out.find(q => this.has(q, 'wall') && !q.wait && q.st === 'foot' && q.R === (B.o?.R || null) && hyp(q.x - f.x, q.z - f.z) < 7); if (!q || Math.random() > .48) return false; this.crew.hurt(q, n); if (this.t > (this.w0 || 0)) { this.w0 = this.t + 14; this.say(q, pick(WALL[q.k]), 2400); } return true; }
  // ================= orders =================
  /** what an order would do just now: { t, f } */
  order() {
    const S = this.S, f = this.walk.foot, B = this.brawl; if (!S.foot || S.mode !== 'ride' || f.wet) return null; const l = this.out.filter(q => q.st === 'foot' && q.act !== 'down'); if (!l.length) return null;
    if (B.on) { if (B.o?.spar) return null; const T = this.aim(B.up); return T && T !== this.focus ? { t: 'All on him', f: () => { this.focus = T; const q = pick(l); this.say(q, pick(FOCUS[q.k] || ['Got it.']), 2000); this.snd.tick?.(); } } : null; }
    if (f.low) { const q = l.find(q => this.has(q, 'quiet') && !q.job && !q.wait), T = q && this.aim(this.sneak.all().filter(T => !T.boss && !T.held && !T.out && (T.eye || 0) < 1 && !this.out.some(o => o.job?.T === T)), 26); if (T) return { t: `${q.name}, take him`, f: () => { q.job = { k: 'take', T, t: 0, n: 0 }; q.path.length = 0; this.say(q, pick(TAKE.go), 2000); } }; }
    const c = this.wheel?.offer(l); if (c) return c; const w = l.filter(q => !q.job); if (!w.length) return null; return w.some(q => !q.wait) ? { t: 'Wait here', f: () => { for (const q of w) q.wait = true; const q = pick(w); act(f.m, 'point'); this.say(q, this.stay(q), 2600); } } : { t: 'Come on', f: () => { for (const q of w) { q.wait = false; q.path.length = 0; } const q = pick(w); this.say(q, q.yes, 2200); } };
  }
  /** whoever you're looking at */
  aim(l, R = 34) { const f = this.walk.foot; let b = null, bs = 1e9; for (const q of l) { const dx = q.x - f.x, dz = q.z - f.z, d = hyp(dx, dz), a = abs(angDiff(f.yaw, atan2(dx, dz))); if (d > R || a > .7) continue; const s = d * .35 + a * 22 + (blocked(f.x, f.z, 1.5, q.x, q.z, 1.5, q.R || null) ? 12 : 0); if (s < bs) { bs = s; b = q; } } return b; }
  give() { const o = this.order(); if (!o) return false; o.f(); this.hud = 0; return true; }
  /** crew.js: this one has something to do. true: they're busy, leave them alone */
  work(q, dt) {
    const J = q.job, f = this.walk.foot, C = this.crew; if (!J) return false; if (q.act === 'down') { q.job = null; return false; }
    if (J.k === 'up') { const d = hyp(f.x - q.x, f.z - q.z), K = this.save1; if (!K) { q.job = null; return false; } q.arm = false; if (d > .95) this.run(q, f.x, f.z, dt, 6.4); else { q.v = 0; C.face(q, f, dt, 12); if (!K.h) { act(q.m, 'aid', { T: 1.3 }); this.snd.stroke?.(.3); } K.h += dt; } C.pose(q, dt); return true; }
    const T = J.T, K = J.K; if (K) { if (!K.done) { q.v = 0; C.pose(q, dt); return true; } q.job = null; q.dk = 0; this.gain(q.k, 14); this.say(q, pick(TAKE.done), 2200); this.back(q); return false; }
    if (this.brawl.on || T.out || T.held || (T.eye || 0) >= 1 || (J.t += dt) > 28) { q.job = null; if (!this.brawl.on && !T.out) this.say(q, pick(TAKE.no), 2600); this.back(q); return false; }
    const X = T.x - sin(T.yaw) * .62, Z = T.z - cos(T.yaw) * .62, d = hyp(X - q.x, Z - q.z), a = abs(angDiff(T.yaw, atan2(T.x - q.x, T.z - q.z))); if (hyp(T.x - q.x, T.z - q.z) < .95 && a < 1) { J.K = this.sneak.take(q, T); return true; }
    if ((J.n -= dt) < 0) { J.n = .4; J.p = this.way(q, X, Z); } while (J.p?.length > 1 && hyp(J.p[0][0] - q.x, J.p[0][1] - q.z) < .3) J.p.shift(); const g = J.p?.[0] || [X, Z]; C.to(q, g[0], g[1], dt, d > 6 ? 3.6 : 2.5); if (J.p?.length > 1) q.v = max(q.v, 1.6); this.low(q, dt); C.pose(q, dt); return true;
  }
  /** a way there that goes round things */
  way(q, x, z) { const N = this.yards?.nav, Y = this.yards?.Y; if (N && Y && abs(q.x - Y.at[0]) < Y.L.w / 2 + 3 && abs(q.z - Y.at[1]) < Y.L.d / 2 + 3) { const p = N.path(q.x, q.z, x, z).slice(1); if (p.length) return p; } const g = this.drive?.round(q, x, z, q.R); if (g) return [[g[0], g[1]]]; return q.stuck || clearTo(q.x, q.z, x, z, q.R) < 1 ? [corner(q, x, z, q.R) || [x, z]] : [[x, z]]; }
  run(q, x, z, dt, sp) { if ((q.rn = (q.rn || 0) - dt) < 0) { q.rn = .25; q.rp = this.way(q, x, z); } const g = q.rp?.[0] || [x, z], x0 = q.x, z0 = q.z; this.crew.to(q, g[0], g[1], dt, sp); q.jm = q.v > 1 && hyp(q.x - x0, q.z - z0) < q.v * dt * .4 ? (q.jm || 0) + dt : 0; if (q.jm > .2) { q.jm = 0; q.stuck = 1; q.rp = this.way(q, x, z); q.stuck = 0; q.rn = .6; } if (hyp(g[0] - q.x, g[1] - q.z) < .4) q.rn = 0; }
  back(q) { const f = this.walk.foot; q.path = this.way(q, f.x, f.z).map(p => [p[0], p[1], f.y, q.R]); }
  /** down low, when you are */
  low(q, dt) { const go = q.v > .15; base(q.m, go ? 'prowl' : 'crouch'); q.lo = 1; if (go && q.m.A) q.m.A.bt = (q.m.A.bt + q.v * dt / STEP) % 1; }
  // ================= every frame =================
  step(dt) {
    this.t += dt; const S = this.S, B = this.brawl, f = this.walk.foot, w = S.foot ? f : this.rider, live = S.mode === 'ride';
    for (const k in this.due) if ((this.due[k] -= dt) < 0) { delete this.due[k]; this.jobs.pt0 = 0; }
    if ((this.fit0 -= dt) < 0) { this.fit0 = .7; for (const q of this.crew.on) this.fit(q); if (this.dirty && (this.sv = (this.sv || 0) + 1) > 12) { this.sv = 0; this.keep(); } }
    for (const q of this.crew.on) { if (this.new1.has(q.k) && q.shown && live && !B.on && (S.foot ? q.st === 'foot' && hyp(q.x - f.x, q.z - f.z) < 3.4 : q.st !== 'foot' && !q.far)) { this.new1.delete(q.k); this.say(q, pick(HERE[q.k] || q.hi)); } if (f.low && S.foot && q.st === 'foot' && q.shown && !q.wait && !q.job && q.act !== 'down') this.low(q, dt); else if (q.lo && !q.job) { q.lo = 0; if (['prowl', 'crouch'].includes(q.m.A?.base)) base(q.m, null); } if (live && q.shown && abs(w.v) > 1) { q.km = (q.km || 0) + abs(w.v) * dt; if (q.km > 160) { q.km = 0; this.gain(q.k, 1); } } }
    // you're down, and somebody's coming
    const K = this.save1; if (K) { K.t += dt; const ok = B.on && K.q.act !== 'down' && K.t < 7; if (!ok || K.h > 1.2) { this.save1 = null; B.safe = 0; f.pin = 0; K.q.job = null; if (f.m.A?.n === 'beaten') rest(f.m); if (ok) { B.hp = max(3, Math.ceil(B.max() * .5)); act(f.m, 'landed'); this.gain(K.q.k, 10); this.snd.ding?.(1); this.help('You\'re back up. They can only do that once a fight.'); } else if (B.on) { B.hp = 0; B.hit(1); } } }
    if (this.focus && (!B.on || this.focus.hp <= 0)) this.focus = null; this.m.visible = !!this.focus; if (this.focus) { const q = this.focus; this.m.position.set(q.x, (q.y || 0) + 2.12 + sin(this.t * 7) * .05, q.z); this.m.quaternion.copy(this.cam.quaternion); }
    // what they notice
    if (this.law.heat && !this.h0) this.react('law'); this.h0 = this.law.heat; const r = this.env.rain > .3; if (r && this.r0 === false) this.react('rain', .8); this.r0 = r; const sh = S.foot ? 0 : this.rider.shake || 0; if (sh > .55 && !(this.s0 > .55) && this.rider.car) this.react('crash', .5); this.s0 = sh; const jk = S.jacks || 0; if (jk > (this.j0 ?? jk)) this.react('jump'); this.j0 = jk;
    if (this.mine && live && !this.tip && this.t > 75 && !B.on && !(this.rec.on[CITY] || []).length) { this.tip = 1; if (!this.rec.tip) { this.rec.tip = 1; this.keep(); this.help('You don\'t have to go out alone. Your phone has a page for your crew.'); } }
    if ((this.hud = (this.hud || 0) - dt) < 0) { this.hud = .16; this.draw(); }
  }
  /** who's with you, above the small map */
  draw() {
    const l = this.S.mode === 'ride' ? this.out.filter(q => !q.leave) : [], o = l.length ? this.order() : null, s = l.map(q => `${q.name}|${q.act === 'down' ? 'd' : q.wait ? 'w' : q.job ? 'j' : ''}|${Math.round(clamp(q.hp / q.top, 0, 1) * 20)}`).join() + (o?.t || ''); if (s === this.s1) return; this.s1 = s;
    this.el.innerHTML = l.map(q => { const st = q.act === 'down' ? 'dn' : ''; return `<p class="cm ${st}"><b>${q.name.split(' ')[0]}</b><i style="--h:${Math.round(clamp(q.hp / q.top, 0, 1) * 20) * 5}%"></i>${q.act === 'down' ? '<em>Down</em>' : q.wait ? '<em>Waiting</em>' : ''}</p>`; }).join('') + (o ? `<button id="crO" type="button"><kbd>Z</kbd><span>${o.t}</span></button>` : '');
  }
  // ================= on your phone =================
  page(b, ph) {
    const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, S = this.S, mine = this.mine, l = mine ? this.names : this.jobs.mates().filter(k => this.rec[k]); if (!l.length) { b.append(el('p', 'no', 'Nobody\'s working with you yet.')); return; }
    b.append(el('p', 'no', mine ? 'Call somebody, and they\'ll come and find you. The more you do together, the better they get.' : 'For now it depends on the job who comes. The more you do together, the better they get.'));
    for (const k of l) {
      const q = this.crew.all[k], r = this.rec[k], n = this.level(k), on = this.crew.has(k), way = this.due[k] !== undefined, busy = this.brawl.on; const row = ph.row(b, q.name, `${q.what}. ${LV[n - 1]}`, way ? 'Coming' : on ? mine ? 'Send home' : '' : 'Call', () => { if (mine) on ? this.send(k) : this.call(k); else { S.fam.mate = k; this.jobs.pt0 = 0; this.jobs.keepSave(); this.ui.pop(`${q.name} is on the way`); } ph.open('crew'); }, way || busy); if (on) row.classList.add('on');
      const bar = el('i', 'cb'); bar.style.setProperty('--h', `${Math.round((n - 1 + this.part(k)) / (n > 4 ? n : 5) * 100)}%`); bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', `${n} of 5`); row.firstElementChild.append(bar); const G = GIFT[k]; if (G) row.firstElementChild.append(el('span', n > 1 ? 'gift' : 'gift no1', n > 1 ? `${G.n}. ${G.t}` : `${G.n}: when they're used to you.`)); if (LIKES[k]?.[CITY]) row.firstElementChild.append(el('span', '', r.liked?.length ? `Likes: ${r.liked.join(', ').toLowerCase()}` : 'You don\'t know what they like to eat yet.'));
      const buy = (t, s, c, f) => ph.row(b, t, s, money(c), () => { if (S.money < c) { this.ui.pop(`That's ${money(c)}. You can't afford it yet`); this.snd.ding?.(0); return; } S.money -= c; f(); this.gain(k, 15); this.fit(q); this.keep(); this.snd.tick?.(); this.ui.pop('-' + money(c)); ph.open('crew'); }, busy).classList.add('sub');
      if (!r.vest) buy(`A vest for ${q.name}`, 'Takes three more hits', VEST, () => { r.vest = 1; }); if (CREW[k].gun === 'pistol' && !r.gun) buy(`A better gun for ${q.name}`, 'Shoots a lot faster', GUN, () => { r.gun = 1; });
    }
  }
  reset() { this.due = {}; this.focus = null; this.m.visible = false; if (this.save1) { this.save1 = null; this.brawl.safe = 0; this.walk.foot.pin = 0; } for (const k in this.crew.all) this.crew.all[k].job = null; this.s1 = ''; this.new1.clear(); }
}

// Places you own (turftext.js has who and why). You buy one from the person who runs it, and they stay on and run it for you.
// Money builds up in the till while you're out. You fetch it, spend it on making the place better, and turn up when somebody comes to break it.
import { THREE, GB, col } from './core.js';
import { CITY } from './where.js';
import { BIZ, FIT, RAID, HELD, LOST, FETCH } from './turftext.js';
import { heightAt, kerbAt, solid, streetAt } from './plan.js';
import { Actor, Prop, spot } from './actors.js';
import { act, base } from './acts.js';
import { open } from './guns.js';

const hyp = Math.hypot, PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], gy = (x, z) => Math.max(0, heightAt(x, z)) + kerbAt(x, z);
const COLORS = [['Red', '#ff3a3a'], ['Orange', '#ff8a1a'], ['Gold', '#ffc02a'], ['Green', '#3aff8a'], ['Blue', '#2fb8ff'], ['Pink', '#ff3fa8'], ['Violet', '#a45aff']];
const HOLD = [8, 20, 45, 60], SALE = { taipei: ['頂讓', 'FOR SALE'], seoul: ['가게 양도', 'FOR SALE'], shanghai: ['旺铺转让', 'FOR SALE'] }[CITY], MEN = [{ hair: '#17141a', shirt: '#17181d', pants: '#17181d', sleeve: 1, wide: 1.14, grim: 1 }, { hair: '#2a1c18', shirt: '#23252c', pants: '#17181d', sleeve: 1, wide: 1.1, h: 1.03, grim: 1, glasses: 1 }];

/** a sign on its own feet, lit from the inside, both sides */
class Board {
  constructor(scene, x, z, h, mats) {
    const g = new GB(), K = col('#17191e'), y = gy(x, z); g.cube(0, .06, 0, .66, .12, .44, K); g.cube(0, .16, 0, .5, .1, .3, col('#2a2d34')); g.cube(0, 1.02, 0, .62, 1.66, .2, K); this.scene = scene; this.G = new THREE.Group(); this.G.add(new THREE.Mesh(g.build(), mats.c)); this.G.position.set(x, y, z); this.G.rotation.y = h; const cv = this.cv = document.createElement('canvas'); cv.width = 240; cv.height = 660; this.tx = new THREE.CanvasTexture(cv); this.tx.colorSpace = THREE.SRGBColorSpace; this.tx.anisotropy = 8;
    this.face = new THREE.MeshBasicMaterial({ map: this.tx, color: new THREE.Color(1.3, 1.3, 1.3), toneMapped: false }); this.rim = new THREE.MeshBasicMaterial({ toneMapped: false }); const P = new THREE.PlaneGeometry(.54, 1.5); for (const s of [0, 1]) { const m = new THREE.Mesh(P, this.face); m.position.set(0, 1.02, s ? -.106 : .106); m.rotation.y = s * PI; this.G.add(m); }
    { const r = new GB(), W = col('#ffffff'); for (const s of [-1, 1]) { r.cube(s * .325, 1.02, 0, .022, 1.7, .05, W); r.cube(0, 1.02 + s * .845, 0, .66, .022, .05, W); } const m = new THREE.Mesh(r.build(), this.rim); this.G.add(m); } scene.add(this.G);
  }
  draw(zh, en, c, sale, off) {
    const k = [zh, en, c, sale, off].join('|'); if (k === this.k) return; this.k = k; const cv = this.cv, g = cv.getContext('2d'), W = cv.width, H = cv.height; g.fillStyle = sale ? '#ffd31c' : '#0d0b12'; g.fillRect(0, 0, W, H); const ink = sale ? '#b01818' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = sale ? 'transparent' : c; g.shadowBlur = 22; g.fillStyle = ink; const T = CITY === 'seoul' ? zh.split(' ') : [...zh.replace(/[a-z]+/ig, '')], n = T.length, top = 26, h = H - 150;
    if (CITY === 'seoul') { const L = T.flatMap(w => w.length > 3 ? [w.slice(0, Math.ceil(w.length / 2)), w.slice(Math.ceil(w.length / 2))] : [w]), s = Math.min(h / L.length * .9, 100); L.forEach((w, i) => { let q = s; g.font = `900 ${q}px NS, sans-serif`; const m = g.measureText(w).width; if (m > W - 30) g.font = `900 ${q *= (W - 30) / m}px NS, sans-serif`; g.fillText(w, W / 2, top + (i + .5) * h / L.length); }); } else { const s = Math.min(h / n * .94, 128); g.font = `900 ${s}px NS, sans-serif`; T.forEach((w, i) => g.fillText(w, W / 2, top + (i + .5) * h / n)); }
    g.shadowBlur = 0; g.fillStyle = sale ? '#17121c' : c; g.font = '800 26px GR, sans-serif'; const w = en.split(' '), L = ['']; for (const q of w) { const t = L[L.length - 1], u = t ? t + ' ' + q : q; if (g.measureText(u).width > W - 24 && t) L.push(q); else L[L.length - 1] = u; } L.forEach((t, i) => g.fillText(t, W / 2, H - 62 + (i - (L.length - 1) / 2) * 30)); if (off) { g.fillStyle = 'rgba(8,7,11,.72)'; g.fillRect(0, 0, W, H); } this.tx.needsUpdate = true; const q = new THREE.Color(sale ? '#ffd31c' : c).multiplyScalar(off ? .25 : 2.6); this.rim.color.copy(q); this.face.color.setScalar(off ? .8 : 1.3);
  }
  off() { this.scene.remove(this.G); this.G.traverse(m => m.geometry?.dispose()); this.tx.dispose(); this.face.dispose(); this.rim.dispose(); }
}

export class Turf {
  /** c: S ui snd scene cam mats walk rider jobs brawl law happen atlas inner runs save money record() */
  constructor(c) { Object.assign(this, c); this.S.turf ||= {}; this.list = BIZ[CITY]; this.up = new Map(); this.t = 0; this.raidT = rnd(260, 380); this.dead = new Set(); }
  // ================= yours =================
  of(b) { return this.S.turf?.[b.id]; }
  get mine() { return this.list.filter(b => this.of(b)); }
  /** in every city, for the record */
  get count() { return Object.keys(this.S.turf || {}).length; }
  rate(b) { const o = this.of(b) || {}; return b.r * (1 + .4 * (o.up || 0)) * (o.boost > 0 ? 2 : 1) * (1 + .1 * (this.walk.yards?.mine || 0)); }
  cap(b) { return Math.round(b.r * (1 + .4 * (this.of(b)?.up || 0)) * HOLD[this.of(b)?.safe || 0]); }
  cost(b, k) { const l = this.of(b)?.[k] || 0, p = FIT[k][2][l]; return l > 2 ? 0 : Math.round(b.p * p / 50) * 50; }
  fixes(b) { return Math.round(b.p * .1 / 50) * 50; }
  /** the room it's in, and where everybody stands */
  at(b) {
    if (b.P) return b.P; let R = null, bd = 1e9; for (const q of this.inner.list) { if (q.key !== b.key || q.up || q.b?.hub || q.w < 5 || this.list.some(o => o !== b && o.P?.R === q)) continue; const d = hyp(q.cx - b.at[0], q.cz - b.at[1]); if (d < bd) { bd = d; R = q; } } if (!R) return null; const n = [R.nx, R.nz], t = [R.nz, -R.nx], h = Math.atan2(n[0], n[1]), W = Math.max(1.5, R.w / 2 - .7);
    const put = (u, v, m) => { let best = null; for (let i = 0; i < 40; i++) { const a = u + (i % 2 ? 1 : -1) * (i >> 1) * .18, x = R.cx + t[0] * a + n[0] * v, z = R.cz + t[1] * a + n[1] * v; if (Math.abs(a) > .95 && open(x, z, m)) { best = [x, z]; break; } } return best || [R.cx + t[0] * u + n[0] * v, R.cz + t[1] * u + n[1] * v]; }; const s = W > 2.2 ? 1 : .8;
    return b.P = { R, h, n, t, man: put(1.55 * s, 1.15, .3), sign: put(-1.75 * s, 1.0, .36), men: [put(-1.05, .75, .26), put(1.05, .75, .26)] };
  }
  // ================= who's standing there =================
  show(b, on) {
    let q = this.up.get(b.id); if (!on) { if (q) { q.a.off(); for (const m of q.g) m.off(); q.s.off(); this.up.delete(b.id); } return null; } const P = this.at(b); if (!P) return null; const o = this.of(b); if (!q) { const a = new Actor(this.scene, b.look, ...P.man, P.h); q = { a, g: [], s: new Board(this.scene, ...P.sign, P.h, this.mats) }; this.up.set(b.id, q); if (!b.sol) { b.sol = 1; const [x, z] = P.sign; solid(x - .3, z - .24, x + .3, z + .24, gy(x, z) + 1.8); } }
    const n = o ? Math.min(2, o.door || 0) : 0; while (q.g.length < n) q.g.push(new Actor(this.scene, MEN[q.g.length], ...P.men[q.g.length], P.h)); while (q.g.length > n) q.g.pop().off(); if (o) q.s.draw(b.zh, b.n, o.c || b.c, 0, o.hurt); else q.s.draw(...SALE, b.c, 1); return q;
  }
  // ================= what E does =================
  /** the one you're standing next to */
  action() {
    const f = this.walk.foot, S = this.S; if (!S.foot || S.mode !== 'ride' || f.room && !f.room.street || this.jobs.fighting || this.law.heat) return null; if (this.run && !this.run.got) { const p = this.run, d = hyp(p.x - f.x, p.z - f.z); if (d < 2) return { id: 'turf', run: 1, x: p.x, z: p.z, d }; } for (const [id, q] of this.up) { const d = hyp(q.a.x - f.x, q.a.z - f.z); if (d < 2) return { id: 'turf', b: this.list.find(b => b.id === id), x: q.a.x, z: q.a.z, d, wide: .5 }; } return null;
  }
  text(a) { if (a.run) return 'Pick up the boxes'; const o = this.of(a.b); return this.run?.got && this.run.b === a.b ? `Give ${a.b.who} the boxes` : `Talk to ${a.b.who}`; }
  who(b) { const a = this.up.get(b.id)?.a; return { name: b.who, zh: b.wz, x: a.x, z: a.z, y: a.y + 1.5, a }; }
  do(a) {
    if (a.run) return this.load(); const b = a.b, o = this.of(b), P = this.who(b), m = P.a.m, J = this.jobs, S = this.S; P.a.face = Math.atan2(this.walk.foot.x - P.x, this.walk.foot.z - P.z); if (this.run?.got && this.run.b === b) return this.unload(P); J.look?.(P);
    if (!o) { act(m, 'yes'); return J.talk(P, b.met ? [b.why[1]] : b.why, () => { b.met = 1; J.look?.(P); J.choose(P, `${b.n}. It takes in about ${this.money(b.r)} a minute. I want ${this.money(b.p)} for it.`, [[`Buy it, ${this.money(b.p)}`, () => this.buy(b)], ['Let me think about it', null]]); }); }
    act(m, 'wave', { T: 1 }); this.menu(b, P, pick(b.hi));
  }
  menu(b, P, line) {
    const o = this.of(b), J = this.jobs, m = this.money, again = l => { J.look?.(P); this.menu(b, P, l); }; if (o.hurt) return J.choose(P, `We\'re closed. The repairs come to ${m(this.fixes(b))}.`, [[`Pay for the repairs, ${m(this.fixes(b))}`, () => this.fix(b, P)], ['I\'ll be back', null]]); const n = Math.floor(o.till || 0), L = [];
    if (n >= 10) L.push([`Take the money, ${m(n)}`, () => { this.take(b, P); }]); L.push(['Put some money into the place', () => { J.look?.(P); this.improve(b, P); }]); if (!this.run && !(o.boost > 0) && !(o.rest > 0)) L.push(['Do you need anything?', () => this.fetch(b, P)]); L.push(['Keep it up', null]); J.choose(P, line, L);
  }
  improve(b, P) {
    const o = this.of(b), J = this.jobs, m = this.money, L = []; for (const k in FIT) { const l = o[k] || 0; if (l > 2) continue; const n = k === 'up' ? b.up[l] : FIT[k][0][l], c = this.cost(b, k); L.push([`${n}, ${m(c)}`, () => this.buyFit(b, k, P)]); } L.push(['Change the color of the sign', () => { J.look?.(P); J.choose(P, 'What color do you want?', [...COLORS.map(([n, c]) => [n, () => { o.c = c; this.show(b, true); this.snd.tick?.(); this.save(); }]), ['Leave it', null]]); }], ['Not now', null]); J.choose(P, 'What do you want to spend it on?', L);
  }
  buy(b) {
    const S = this.S, P = this.who(b); if (S.money < b.p) { this.ui.toast(b.who, pick(['You don\'t have it yet. That\'s all right. I\'ve been here this long. I can wait.', `Come back when you've got ${this.money(b.p)}. I won't sell it to anybody else tonight.`]), 5200); return; } S.money -= b.p; (S.turf ||= {})[b.id] = { up: 0, door: 0, safe: 0, till: 0 }; this.snd.cash?.(); this.snd.cheer?.(); act(this.walk.foot.m, 'give'); act(P.a.m, 'take'); this.show(b, true); this.ui.card?.(b.zh, b.n, 'It\'s yours'); this.save(); this.raidT = Math.max(this.raidT, 240);
    setTimeout(() => this.ui.toast(b.who, 'Come by when you can, and pick up the money. The till only holds so much. And if there\'s trouble, I\'ll call you.', 7500), 3200);
  }
  buyFit(b, k, P) { const o = this.of(b), S = this.S, l = o[k] || 0, c = this.cost(b, k); if (S.money < c) { this.ui.pop('You don\'t have enough'); return; } S.money -= c; o[k] = l + 1; this.snd.cash?.(); act(P.a.m, 'yes'); this.show(b, true); this.ui.pop(`${k === 'up' ? b.up[l] : FIT[k][0][l]}. ${k === 'up' ? FIT.up[1] : FIT[k][1][l]}`); this.save(); }
  take(b, P) { const o = this.of(b), n = Math.floor(o.till || 0); o.till -= n; this.S.money += n; act(P.a.m, 'give'); act(this.walk.foot.m, 'take'); this.snd.cash?.(); this.ui.pop(`+${this.money(n)}`); this.save(); }
  fix(b, P) { const c = this.fixes(b), S = this.S; if (S.money < c) { this.ui.pop('You don\'t have enough'); return; } S.money -= c; delete this.of(b).hurt; this.snd.cash?.(); act(P.a.m, 'bow'); this.show(b, true); this.ui.toast(b.who, 'Thank you. Give me an hour with a broom, and we\'ll be open again.', 5000); this.save(); }
  // ================= something to fetch =================
  fetch(b, P) {
    const A = this.at(b), [x, z] = spot(A.man[0], A.man[1], 130, 330, Math.random() * 1e6 | 0), s = streetAt(x, z).en; this.run = { b, x, z, got: 0, t: 0, p: [] }; this.jobs.talk(P, [`${pick(FETCH)} ${s}. Could you go and get it? We\'ll sell twice as much tonight if we have something to sell.`], () => this.go(x, z, `Boxes for ${b.n}`));
  }
  /** put it on your map and lead you there */
  go(x, z, name) { this.atlas.set({ x, z, name, free: 1 }); this.pin = this.S.pin; }
  unpin() { if (this.pin && this.S.pin === this.pin) this.atlas.drop(); this.pin = null; }
  load() { const r = this.run, f = this.walk.foot; r.got = 1; for (const p of r.p) p.take?.(); act(f.m, 'take'); this.snd.thud?.(.3); this.hands(1); this.unpin(); const A = this.at(r.b); this.go(...A.man, r.b.n); this.ui.pop(`Take them to ${r.b.who}`); }
  hands(on) { const f = this.walk.foot; if (on && this.S.foot && !f.m.gun) { base(f.m, 'hold'); this.S.phone = 1; this.hd = 1; } else if (this.hd) { this.hd = 0; this.S.phone = 0; if (this.S.foot && !f.m.gun) base(f.m, null); } }
  unload(P) { const r = this.run, o = this.of(r.b); this.hands(0); act(this.walk.foot.m, 'give'); act(P.a.m, 'take'); this.drop(); const n = Math.round(this.rate(r.b) * 1.5 / 10) * 10; if (o) { o.boost = 420; o.rest = 900; } this.S.money += n; this.snd.cash?.(); this.ui.pop(`+${this.money(n)}`); this.ui.toast(r.b.who, pick(['That\'s everything. Take this for the trouble. We\'re going to be busy tonight.', 'You carried all that yourself? You\'re the owner. You know you can send somebody, right? ...Thank you.']), 6000); this.save(); }
  drop() { if (!this.run) return; for (const p of this.run.p) p.off?.(); this.unpin(); this.hands(0); this.run = null; }
  runs1(dt) {
    const r = this.run, f = this.walk.foot, S = this.S, w = S.foot ? f : this.rider; if (!r.got) { const d = hyp(r.x - w.x, r.z - w.z); if (d < 90 && !r.p.length) for (const [a, b] of [[0, 0], [.5, .12], [.2, .46]]) r.p.push(new Prop(this.scene, this.mats.c, 'box', r.x + a, r.z + b)); } for (const p of r.p) if (!p.gone) p.step(dt, f); if (r.got) { const want = S.foot && !f.m.gun && S.mode === 'ride' && !this.jobs.fighting; if (want && !this.hd && !S.phone) this.hands(1); else if (!want && this.hd && !S.foot) this.hd = S.phone = 0; }
    if ((r.t += dt) > 900) { this.ui.pop('Somebody else took the boxes'); this.drop(); }
  }
  // ================= trouble =================
  /** somebody walks in and starts breaking things */
  raid(b) {
    const o = this.of(b), l = o.door || 0; if (Math.random() < [0, .3, .6, .88][l]) { this.ui.toast(b.who, pick(HELD), 6500); this.record?.()?.add('held'); return; } const A = this.at(b), w = this.S.foot ? this.walk.foot : this.rider, d = hyp(A.man[0] - w.x, A.man[1] - w.z); this.hit = { b, x: A.man[0] + A.n[0] * 1.6, z: A.man[1] + A.n[1] * 1.6, t: Math.max(100, 70 + d * .32) + l * 25, on: 0 }; this.ui.toast(b.who, b.hit, 9000); this.snd.msg?.(); if (!this.S.pin) this.go(this.hit.x, this.hit.z, `Trouble at ${b.n}`);
  }
  /** you're close enough for them to be there */
  men(h) { const b = h.b; this.brawl.set({ x: h.x, z: h.z, n: 3 + (b.p > 9000 ? 1 : 0), waves: b.p > 13000 ? [2] : [], guns: 0, knives: b.p > 13000 ? 1 : 0, who: 'One of them', say: pick(RAID), done: () => this.saved() }); this.jobs.riot = this.rt = { x: h.x, z: h.z, name: b.n, t: 1e9, x0: 0, off: () => {} }; }
  /** not while you're in the middle of something that can't wait */
  free() { const J = this.jobs, Q = J.quests; return this.happen.calm() && !this.happen.g && !J.riot && !this.brawl.o && !this.run?.got && !Q?.busy?.() && !J.list.some(j => ['race', 'fight', 'shoot', 'scene', 'chase', 'hunt', 'lose', 'come', 'end'].includes(j.do[j.i]?.[0])); }
  saved() { const h = this.hit; if (!h) return; this.over(); const n = Math.round((h.b.p * .05 + 100) / 10) * 10; this.S.money += n; this.snd.cash?.(); this.ui.pop(`+${this.money(n)}`); this.record?.()?.add('saved'); this.walk.wait(() => this.ui.toast(h.b.who, h.b.ty, 7000), 1500); this.save(); }
  over() { this.hit = null; if (this.jobs.riot === this.rt) this.jobs.riot = null; this.rt = null; this.unpin(); this.raidT = [900, 640, 430][this.jobs.opt?.fights ?? 2] * rnd(.8, 1.3); }
  lost() { const h = this.hit, o = this.of(h.b); this.over(); if (this.brawl.o) this.brawl.end(); if (o) { o.till = 0; o.hurt = 1; } this.show(h.b, this.up.has(h.b.id)); this.ui.toast(h.b.who, pick(LOST), 8000); this.save(); }
  // ================= as time goes by =================
  marks() { const l = []; for (const b of this.list) { const P = b.P || this.at(b); if (!P) continue; const o = this.of(b), w = this.S.foot ? this.walk.foot : this.rider; if (this.hit?.b === b) l.push([this.hit.x, this.hit.z, '#ff4a3a', '!']); else if (hyp(P.man[0] - w.x, P.man[1] - w.z) < (o ? 260 : 110)) l.push([P.man[0], P.man[1], o ? o.hurt ? '#8d8784' : '#5ad08a' : '#ffd31c', '$']); } return l; }
  reset() { for (const b of this.list) { this.show(b, false); b.met = 0; } if (this.hit) this.over(); this.drop(); this.raidT = rnd(260, 380); this.S.turf ||= {}; }
  shade(sh, near) { for (const q of this.up.values()) for (const a of [q.a, ...q.g]) if (near(a.x, a.z)) sh.add(a.x, a.y, a.z, 0, .75, .75); }
  step(dt) {
    const S = this.S, c = this.cam.position, w = S.foot ? this.walk.foot : this.rider; if (S.mode === 'title' || S.mode === 'end') return;
    if ((this.t -= dt) < 0) { this.t = .3; let made = 0; for (const b of this.list) { const P = b.P || !made && this.at(b), on = this.up.has(b.id); if (!P) continue; const d = hyp(P.man[0] - c.x, P.man[1] - c.z); if (on ? d > 92 : d < 82 && !made) { this.show(b, !on); if (!on) made = 1; } } }
    for (const [id, q] of this.up) { const d = hyp(q.a.x - w.x, q.a.z - w.z), hot = this.hit?.b.id === id; if (S.mode === 'ride') q.a.face = d < 4 && S.foot ? Math.atan2(w.x - q.a.x, w.z - q.a.z) : q.a.yaw === undefined ? null : this.list.find(b => b.id === id).P.h; if (hot !== !!q.hot) { q.hot = hot; base(q.a.m, hot ? 'yield' : null); } q.a.step(dt); for (const m of q.g) m.step(dt); }
    for (const b of this.mine) { const o = this.of(b); if (o.boost > 0) o.boost -= dt; if (o.rest > 0) o.rest -= dt; if (o.hurt || this.hit?.b === b) continue; const k = this.cap(b); o.till = Math.min(Math.max(k, o.till || 0), (o.till || 0) + this.rate(b) * dt / 60); if (o.safe > 2 && o.till > Math.max(200, b.r)) { const n = Math.floor(o.till * .9); o.till = 0; S.money += n; this.ui.pop?.(`${b.n}: +${this.money(n)}`); } }
    if (this.run) this.runs1(dt); const h = this.hit; if (h) {
      const d = hyp(h.x - w.x, h.z - w.z), B = this.brawl; if (this.rt && !h.on && d > 72) { if (this.jobs.riot === this.rt) this.jobs.riot = null; this.rt = null; B.end(); } if (this.rt) { this.rt.x0 = d; if (this.jobs.riot !== this.rt || !B.o) { if (h.on) this.lost(); else this.over(); return; } if (B.on) h.on = 1; else if (h.on && d > 75) { this.lost(); return; } if (h.on && B.lost > 0) { h.ko = (h.ko || 0) + dt; if (h.ko > 3 && !h.ran) { h.ran = 1; for (const q of B.up) { q.st = 'flee'; q.t = 9; q.ra = Math.atan2(q.x - w.x, q.z - w.z) + rnd(-.5, .5); } } if (h.ko > 6.4) { this.lost(); return; } } } else if (d < 60 && !B.o && !this.jobs.fighting && S.mode === 'ride') this.men(h); if (!B.on && S.mode === 'ride' && !(S.film > 0) && !this.jobs.job?.('op') && (h.t -= dt) < 0 && d > 26) this.lost(); return;
    }
    if (this.mine.length && this.free() && (this.raidT -= dt) < 0) { const L = this.mine.filter(b => !this.of(b).hurt); this.raidT = 200; if (L.length) { this.raid(pick(L)); if (!this.hit) this.raidT = [900, 640, 430][this.jobs.opt?.fights ?? 2] * rnd(.7, 1.2); } }
  }
  // ================= on your phone =================
  page(p, phone) {
    const m = this.money, M = this.mine; for (const b of [...M, ...this.list.filter(b => !this.of(b))]) { const o = this.of(b), A = this.at(b); if (!A) continue; const hot = this.hit?.b === b, f = () => { phone.close(); this.go(A.man[0], A.man[1], b.n); this.ui.pop(`Heading for ${b.n}`); }, s = !o ? `For sale, ${m(b.p)}. About ${m(b.r)} a minute` : hot ? 'Somebody\'s breaking the place up!' : o.hurt ? `Closed. Repairs cost ${m(this.fixes(b))}` : `${m(Math.floor(o.till || 0))} in the till, of ${m(this.cap(b))}. ${m(Math.round(this.rate(b)))} a minute${o.boost > 0 ? ', and busy' : ''}`; const r = phone.row(p, b.n, s, 'Go', f); r.classList.toggle('on', hot); if (o) { const t = document.createElement('span'); t.className = 'lv'; t.textContent = [`Trade ${o.up || 0}/3`, `Door ${o.door || 0}/3`, `Safe ${o.safe || 0}/3`].join('   '); r.firstChild.append(t); } }
  }
}

// Everybody can be talked to, and everybody has something they need doing.
// This file hangs itself on the outside of Walk, UI, Street and the arcade, so those files barely know it is here. See start() for every place it listens.
import { THREE, M, rng, clamp, angDiff, damp, col } from './core.js';
import { heightAt, kerbAt, route, solidsNear } from './plan.js';
import { PEOPLE } from './story.js';
import { LIFE, KIN, STREET } from './life.js';
import { byKey } from './family.js';
import { HUB, HUBEN } from './hub.js';
import { EN } from './upstairs.js';
import { PLACES } from './places.js';
import { Kit } from './kit.js';
import { Actor, Prop, Runaway, Gate, Signs, spot, openSpot, walkway, along, ground, lookOf, randomLook } from './actors.js';
import { SIG, OFF, AT, errand, TOTAL, HELLO, AGAIN, WAITING } from './tasks.js';
import { ROLE as WHO } from './jobtext.js';
import { TALES, chapter, RESPECT, MURMUR } from './tales.js';
import { TURN, SECOND } from './turns.js';
import { NEWS, NIGHT } from './news.js';
import { Gifts } from './gifts.js';
import { VENUES, gamesIn } from './venues.js';
import { MATES } from './company.js';
import { knowRooms, roomName } from './names.js';
import { GAMES } from './games.js';
import { $, money } from './ui.js';

const PI = Math.PI, KEY = 'xiaoye-quests', pick = a => a[Math.random() * a.length | 0], hyp = Math.hypot, MAX = 6;
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---- remember which way the guests in a room are facing, so you can talk to their front
{ const folk = Kit.prototype.folk, done = Kit.prototype.done; Kit.prototype.folk = function (x, z, yaw, ...a) { const n = this.people.length, r = folk.call(this, x, z, yaw, ...a); for (let i = n; i < this.people.length; i++) if (this.people[i].yaw === undefined) this.people[i].yaw = yaw; return r; }; Kit.prototype.done = function () { this.R.faces = this.people.map(p => (p.yaw || 0) + this.R.yaw); return done.call(this); }; }

// ---- names
const SUR = ['Chen', 'Lin', 'Huang', 'Wu', 'Tsai', 'Yang', 'Hsu', 'Cheng', 'Hsieh', 'Kuo', 'Hung', 'Chiu', 'Tseng', 'Liao', 'Lai', 'Su', 'Chuang', 'Lu', 'Peng', 'Yu', 'Pan', 'Tu', 'Fang', 'Shih', 'Kao', 'Tang', 'Chien', 'Yeh', 'Ko', 'Wen'], TI = ['Mr', 'Mrs', 'Miss', 'Uncle', 'Auntie', 'Old', 'Little', 'Teacher', 'Doctor', 'Cousin'];
const GIV = ['Ah-Ming', 'Yi-Ting', 'Wei-Wei', 'Hsin-Yi', 'Chia-Hao', 'Mei-Ling', 'Ah-Lun', 'Pei-Shan', 'Tzu-Han', 'Kai-Kai', 'Yu-Chen', 'Ah-Hsiang', 'Ting-Ting', 'Jun-Jie', 'Hsiao-Man', 'Bo-Wen', 'Shu-Fen', 'Ah-Hung', 'Ching-Ching', 'Zi-Xuan', 'Ya-Wen', 'Ah-Tu', 'Chun-Hua', 'Li-Li', 'Ping-Ping', 'Hao-Hao', 'Ru-Yi', 'Ah-Fa', 'Yun-Yun', 'Shan-Shan'];
const NAMES = []; { let i = 0; for (const t of TI) for (const s of SUR) { NAMES.push(`${t} ${s}`); if (i % 5 === 0) NAMES.push(`${GIV[(i / 5 | 0) % 30]} ${SUR[(i * 7 / 5 | 0) % 30]}`); i++; } } const NN = NAMES.length; { const r = rng(42); for (let i = NN - 1; i > 0; i--) { const j = r.int(0, i); [NAMES[i], NAMES[j]] = [NAMES[j], NAMES[i]]; } }
const ROLE = { conv: 'Night clerk', xcart: 'Cart boss', xblanket: 'Pavement seller', xfish: 'Angler', xdine: 'Table of regulars', xbus: 'Bus stop regular', xphoto: 'Tourists', xbusker: 'Busker', claw: 'Arcade attendant', roof: 'Neighbour' }, WORD = /^(Boss|Auntie|Pharmacist|Stylist|Mechanic|Uncle|Master|Doctor|Manager|Teller|Doorman|Miss|Barista|Optician|Old|Bartender|Teacher|Painter|Mr|Mrs|Producer|Photographer|Host|Coach|Baker|Clerk|Night porter|Shift manager|DJ)\b/;
/** the second noodle boss is not Boss Tsai */
const another = (key, L, id) => { const h = hash(id), s = SUR[h % 30], r = ROLE[key]; if (r) return `${r} ${GIV[(h >>> 5) % 30]}`; const m = L.n?.match(WORD); return m ? `${m[1]} ${s}` : `${GIV[(h >>> 5) % 30]} ${s}`; };

const HOME = ['door', 'family', 'flat', 'granny', 'student'], RANK = [[0, 'A stranger'], [3, 'Seen before'], [10, 'Trusted'], [25, 'Spoken for'], [50, 'Sat up for'], [104, 'Remembered']];
const NAT = { sing: 1, beat: 1, shrimp: 12, hoops: 6, bowl: 3, quiz: 30 }; // what the older games pay per point, to turn prize money back into a score

export class Quests {
  constructor(c) { Object.assign(this, c); const s = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(); this.sv = { done: {}, act: [], home: {}, seen: [], n: 0, best: {}, met: 0, tale: {}, turn: {}, sec: {}, at: {}, word: [], heard: {}, ...s }; this.act = []; this.leaving = []; this.t = 0; this.tk = 0; this.pt = null; this.actors = []; this.start(); }
  save() { const act = this.act.map(q => ({ id: q.id, code: q.code, seed: q.seed, i: q.i, g: q.g, look: q.look, c: q.c, d: q.keep || {} })); try { localStorage.setItem(KEY, JSON.stringify({ ...this.sv, act, track: this.track?.id })); } catch { /* private window */ } }

  // ================= listening in =================
  start() {
    const { walk: w, ui, S, snd, crowd } = this, self = this; this.signs = new Signs(this.scene); this.mat = this.mats.c;
    // which shop each well-known person belongs to: the one in Yeguang City if there is one, or else the nearest
    const H = this.homes = {}, L = this.inner.list; for (const R of L) { const k = w.who(R); if (!SIG['k:' + k] || HOME.includes(k)) continue; const d = R.b?.hub ? -1 : hyp(R.cx + 42, R.cz - 46); if (!H[k] || d < H[k].d) H[k] = { R, d }; } if (this.live.deck) H.deck = { R: this.live.deck, d: 0 }; const lan = L.find(R => R.key === 'lan' && !R.b?.hub); if (lan) H.lan = { R: lan, d: 0 };
    const nameAt = w.nameAt.bind(w); w.nameAt = R => { const k = w.who(R), l = LIFE[k]; if (!l) return ''; if (HOME.includes(R.key)) return NAMES[(R.seed || 0) % NN]; if (k === 'roof') return R.built?.keep ? NAMES[(R.seed * 3 || 0) % NN] : ''; if (!l.n) return nameAt(R); return this.isHome(R, k) ? l.n : another(k, l, this.rid(R)); };
    const action = w.action.bind(w), text = w.text.bind(w), go = w.do.bind(w); w.action = () => this.action(action()); w.text = a => a.id === 'q' ? a.label : text(a); w.do = a => a.id === 'q' ? a.f() : go(a);
    const offer = w.offer.bind(w), choose = ui.choose.bind(ui); w.offer = (R, l, n, zh, t) => { this.at = { R, l, w: this.whoRoom(R) }; offer(R, l, n, zh, t); this.at = null; };
    ui.choose = (n, zh, t, opts, done) => { const A = this.at; if (!A) return choose(n, zh, t, opts, done); const { R, l, w: who } = A, mine = who ? this.options(who) : [], bye = opts.length - 1, first = mine.filter(o => o.hot), rest = mine.filter(o => !o.hot); const list = [...first.map(o => [o.t, o]), ...opts.slice(0, bye).map((o, i) => [o, i]), ...rest.map(o => [o.t, o]), [opts[bye], bye]]; if (first.length && first[0].hi) t = first[0].hi; choose(n, zh, t, list.map(q => q[0]), i => { const q = list[i][1]; if (typeof q === 'number') { const able = !l.p || S.money >= l.p; done(q); if (q === 0 && able) this.emit('use', w.who(R)); return; } done(bye); q.f(); }); };
    const did = w.did.bind(w); w.did = id => { did(id); this.emit('did', id); };
    const E = w.arc.C, end = E.end, win = E.win; E.end = (t, p = 0, fx, res) => { if (!w.arc.over) { const id = w.arc.id, sc = Math.round(res?.score ?? p / (NAT[id] || 1)); this.score(id, sc); } end(t, p, fx, res); }; E.win = (...a) => { win?.(...a); this.score(w.arc.id, 1); };
    const hoot = snd.horn.bind(snd); snd.horn = (own, d) => { hoot(own, d); if (own && !w.come && S.mode === 'ride') this.emit('horn'); };
    const ev = this.world.event; this.world.event = (k, v) => { ev(k, v); this.emit(k, v); };
    const page = ui.book.bind(ui); ui.book = f => { page(f); this.page(); const w = this.want; this.want = 0; if (w) setTimeout(() => this.tab(true)); };
    const on = this.inp.on; on.KeyJ = () => { if (S.mode === 'ride') { this.want = 1; this.book(true); } else if (S.mode === 'book') this.book(false); }; 
    // what the long stories leave behind, and what people say about you
    this.gifts = new Gifts({ scene: this.scene, mat: this.mat, rider: this.rider, walk: w, S }); const wear = w.wear.bind(w); w.wear = () => { wear(); if (this.gifts.on.coat && !S.look?.jacket) { w.foot.dress({ shirt: '#1b1b20', sleeve: 1, pants: '#23252c' }); this.rider.m.recolor?.({ jacket: '#1b1b20' }); } else if (w.foot.look.sleeve) w.foot.dress({ sleeve: 0, pants: '#2b3040' }); };
    for (const k in TALES) if (this.met('tale:' + k)) this.gifts.give(k, true); this.murmur();
    const lift = ui.lift.bind(ui); ui.lift = (t, l, ...a) => { const g = this.track && this.goal; lift(t, g?.no ? l.map(f => f.no === g.no ? { ...f, what: `${f.what ? f.what + ', ' : ''}your job` } : f) : l, ...a); };
    // on the screen
    knowRooms(this.inner.list); this.odd = document.createElement('p'); this.odd.id = 'odd'; this.odd.innerHTML = '<b></b><span></span>'; $('low').prepend(this.odd); this.told1 = new Set();
    const el = document.createElement('button'); el.id = 'quest'; el.className = 'off'; el.innerHTML = '<b></b><span></span><i></i>'; $('hud').append(el); this.el = el; el.addEventListener('click', e => { e.stopPropagation(); this.want = 1; this.book(true); });
    const tb = document.createElement('button'); tb.id = 'bTab3'; tb.textContent = 'Jobs'; tb.setAttribute('aria-pressed', 'false'); $('bTab2').after(tb); const box = document.createElement('div'); box.id = 'jobs'; box.className = 'off'; $('rooms').after(box); tb.addEventListener('click', () => this.tab(true)); for (const id of ['bTab1', 'bTab2']) $(id).addEventListener('click', () => this.tab(false)); box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const q = this.act.find(q => q.id === b.dataset.q); if (!q) return; if (b.dataset.a === 'follow') { this.follow(q); this.page(); } else if (b.dataset.sure) { this.drop(q); this.page(); } else { b.dataset.sure = 1; b.textContent = 'Really drop it?'; } });
    // pick up where we left off
    for (const a of this.sv.act || []) { try { const def = this.def(a.id, a.code, a.seed, a.g); if (def) { const q = { ...a, def, i: Math.min(a.i, def.steps.length), d: {}, keep: a.d || {} }; this.act.push(q); if (q.c !== undefined && crowd.p[q.c]) this.wait(q, this.fromSave(q)); } } catch { /* the city has changed since */ } } this.track = this.act.find(q => q.id === this.sv.track) || this.act[0] || null; for (const q of this.act) this.enter(q, true);
  }
  def(id, code, seed, g) { return !code ? SIG[id] : code.startsWith('T:') ? chapter(code) : code.startsWith('S:') ? this.second(id) : code.startsWith('N:') ? NIGHT[code.slice(2)]?.q : errand(code, seed, g); }
  /** a named person's other job, which can depend on what you told them the first time */
  second(id) { const d = SECOND[id]; return typeof d === 'function' ? d(this.sv.turn[id]) : d; }
  /** they have it once their first is done and you've been busy elsewhere for a while */
  again(id) { return !!SECOND[id] && !!this.sv.done[id] && !this.sv.sec[id] && this.sv.n - (this.sv.at[id] ?? -9) >= 3 && !this.off(id); }
  /** what the city has heard about the family, newest last. Looked at again every couple of seconds */
  hears(dt) {
    if ((this.nt = (this.nt || 0) - dt) > 0) return; this.nt = 2; const F = this.S.fam || {}, L = this.S.last, on = Object.keys(NEWS).filter(k => { try { return NEWS[k].when(F, L, this.S.free); } catch { return false; } }), key = on.join(); if (key === this.nk) return; this.nk = key; this.news = on;
    if (!this.S.free && !F.ph) { for (const k in this.sv.heard) delete this.sv.heard[k]; for (const k in this.sv.sec) if (k.startsWith('N:')) delete this.sv.sec[k]; } this.murmur();
  }
  /** a job that's only here because of how the night is going */
  night(id) { for (const k in NIGHT) { const n = NIGHT[k]; if (n.who === id && this.news?.includes(n.when) && !this.sv.sec['N:' + k] && !this.off(id)) return 'N:' + k; } return null; }
  /** something for you from this person: how a thing you decided turned out, or what they've heard about the family */
  word(id) { const w = this.wordOf(id); if (w) return w; for (const k of this.news || []) { const l = NEWS[k].who[id]; if (l && !this.sv.heard[k + id]) return { l, k: k + id }; } return null; }
  wordOf(id) { const i = this.sv.word.findIndex(w => TURN[w.id]?.o[w.c]?.[2] === id && this.sv.n >= w.n); return i < 0 ? null : { i, l: TURN[this.sv.word[i].id].o[this.sv.word[i].c][3] }; }
  /** the next chapter this person has for you, if there is one */
  tale(id) { for (const k in TALES) { const T = TALES[k], n = this.sv.tale[k] || 0; if (T.ch[n]?.[0] !== id || OFF.has('tale:' + k)) continue; const c = `T:${k}:${n}`; if (T.need.every(d => this.met(d)) && !this.act.some(q => q.code === c || q.id === id)) return c; } return null; }
  met(d) { return d.startsWith('tale:') ? (this.sv.tale[d.slice(5)] || 0) >= TALES[d.slice(5)].ch.length : !!this.sv.done[d]; }
  /** how well known you are, 0 to 5. The family story can set this itself: quests.renown = () => n */
  renown() { return this.rank(); }
  murmur() { const l = STREET.any, n = MURMUR[Math.min(5, this.renown()) - 1] || []; if (this.mur) for (const m of this.mur) { const i = l.indexOf(m); if (i >= 0) l.splice(i, 1); } const w = (this.news || []).flatMap(k => NEWS[k].say); this.mur = [...n, ...n, ...n, ...w, ...w, ...w.slice(-4)]; l.push(...this.mur); }
  rid(R) { return `${R.key}@${Math.round(R.cx)},${Math.round(R.cz)},${Math.round(R.fy)}`; }
  isHome(R, k) { const h = this.homes[k]; if (h) return h.R === R; const s = this.sv.home[k]; return s ? s === this.rid(R) : !!SIG['k:' + k]; }

  // ================= who is who =================
  /** somebody behind a counter, or at home */
  whoRoom(R) {
    const k = this.walk.who(R), L = LIFE[k], n = this.walk.nameAt(R); if (!L || !n) return null; const sig = !HOME.includes(R.key) && SIG['k:' + k] && this.isHome(R, k), id = sig ? 'k:' + k : 'r:' + this.rid(R); return { id, key: 'k:' + k, n, R, zh: this.zh(R), g: this.locR(R), room: 1 };
  }
  zh(R) { try { return this.zhOf(R) || ''; } catch { return ''; } }
  whoStory(k) { const p = PEOPLE[k], m = this.npcs[k]; return { id: 'p:' + k, key: 'p:' + k, n: p.name, zh: p.zh, g: { x: m.position.x, z: m.position.z, y: m.position.y }, h: p.look.h || 1, story: k }; }
  whoCrowd(i) { const p = this.crowd.p[i]; return { id: 'c:' + i, n: NAMES[(i * 7 + 3) % NN], zh: '', c: i, g: { x: p.x, z: p.z }, h: p.h }; }
  whoFolk(R, i) { const p = R.built.people[i], id = `f:${this.rid(R)}:${i}`; return { id, n: NAMES[hash(id) % NN], zh: '', folk: [R, i], g: { ...this.locR(R), x: p.x, z: p.z }, h: 1 }; }
  /** where a room is and how you get to it */
  locR(R) {
    const K = R.built?.keep, y = R.fy, o = 1.5, L = { ins: [R.cx - R.nx * 1.6, R.cz - R.nz * 1.6], x: K?.x ?? R.cx - R.nx * Math.min(2, R.D / 2), z: K?.z ?? R.cz - R.nz * Math.min(2, R.D / 2), y, key: R.key, in: 1, d: [R.cx + R.nx * o, R.cz + R.nz * o] }; if (R.street) return { ...L, in: 0 }; if (R.b?.hub) return { ...L, hub: 1, lvl: Math.round((y - HUB.y) / HUB.FH), no: R.key === 'sky' ? 'Roof' : `${Math.round((y - HUB.y) / HUB.FH) + 1}F` }; if (R === this.live.deck) { const t = this.inner.list.find(q => q.key === 'tower'); return { ...L, up: 1, no: '89F', d: t ? [t.cx + t.nx * o, t.cz + t.nz * o] : L.d }; } const st = this.live.stations?.find(q => q.up === R); if (st) return { ...L, up: 1, no: '3F', d: [st.street.cx + st.street.nx * o, st.street.cz + st.street.nz * o] };
    if (R.up) { const g = this.walk.ground?.get(R.b) || (R.b?.stair?.key ? R.b.stair : R.b?.rooms?.find(q => ['stair', 'lobby'].includes(q.key))) || R.b?.rooms?.[0]; return { ...L, up: 1, no: R.no, d: g ? [g.cx + g.nx * o, g.cz + g.nz * o] : L.d }; } return L;
  }
  /** a person or a named place, as a spot in the city */
  loc(id, q) { if (id === 'giver') return this.giver(q); if (Array.isArray(id)) return { x: id[0], z: id[1] }; if (AT[id]) return { x: AT[id][0], z: AT[id][AT[id].length - 1] }; if (id.startsWith('p:')) { const m = this.npcs[id.slice(2)]; return { x: m.position.x, z: m.position.z, y: m.position.y, r: 1.8 }; } if (id.startsWith('k:')) { const h = this.homes[id.slice(2)]; return h ? this.locR(h.R) : null; } return null; }
  giver(q) { if (q.id.startsWith('p:') || q.id.startsWith('k:')) { const l = this.loc(q.id, q); if (l) return l; } return q.g; }

  // ================= what E finds =================
  action(a) {
    const { S, walk: w } = this, f = w.foot; if (S.mode !== 'ride' || w.busy || a?.id === 'step' || a?.id === 'punch' || a?.hot) return a; if (!S.foot) return a || this.rideAct(); if (f.auto || f.on2 || f.room?.lift) return a; const R = f.room, yaw = f.fp ? f.yaw : f.h; let b = null, bs = 1e9; const near = (x, z, r, bonus, mk) => { const dx = x - f.x, dz = z - f.z, d = hyp(dx, dz); if (d > r) return; const t = d + Math.abs(d < .35 ? 0 : angDiff(yaw, Math.atan2(dx, dz))) * .3 - bonus; if (t < bs) { bs = t; b = mk; } };
    if (a && a.x !== undefined) { const d = hyp(a.x - f.x, a.z - f.z) - (a.wide || 0); bs = d + Math.abs(d < .35 ? 0 : angDiff(yaw, Math.atan2(a.x - f.x, a.z - f.z))) * .25 - (['wheel', 'train', 'scope', 'lift', 'panel'].includes(a.id) ? 1.5 : .45); b = () => a; } else if (a) { bs = 1.2; b = () => a; }
    for (const q of this.act) for (const o of this.here(q)) near(o.x, o.z, o.r || 1.7, 1.2, () => ({ id: 'q', label: o.label, f: o.f }));
    if (R?.built) { const K = R.built.keep, has = R.built.acts.some(q => ['main', 'home', 'desk'].includes(q.id)); if (K && !has && LIFE[w.who(R)]?.n) near(K.x, K.z, 2.3, .2, () => ({ id: 'q', label: `Talk to ${w.nameAt(R)}`, f: () => this.chat(this.whoRoom(R)) })); (R.built.people || []).forEach((p, i) => near(p.x, p.z, 1.45, .5, () => { const o = this.whoFolk(R, i); return { id: 'q', label: `Talk to ${o.n}`, f: () => this.chat(o) }; })); }
    else if (!R) {
      for (const k in this.npcs) { const m = this.npcs[k]; if (!m.visible || this.tgt()?.who === k) continue; const st = PLACES[PEOPLE[k].at]?.stall; near(m.position.x, m.position.z, st ? 3.3 : 2.5, st ? 1.4 : .5, () => ({ id: 'q', label: `Talk to ${PEOPLE[k].name}`, f: () => this.chat(this.whoStory(k)) })); }
      for (const q of this.act) if (q.a) near(q.a.x, q.a.z, 1.9, .6, () => ({ id: 'q', label: `Talk to ${q.g.n}`, f: () => { q.a.face = Math.atan2(f.x - q.a.x, f.z - q.a.z); this.chat({ id: q.id, n: q.g.n, zh: '', c: q.c, g: { x: q.a.x, z: q.a.z }, h: q.a.h }); } }));
      this.crowd.p.forEach((p, i) => { if (p.vis && !p.jog && Math.abs(p.x - f.x) < 2 && Math.abs(p.z - f.z) < 2) near(p.x, p.z, 1.75, 0, () => ({ id: 'q', label: `Talk to ${NAMES[(i * 7 + 3) % NN]}`, f: () => this.stop(i) })); });
      for (const S2 of this.inner.live) if (S2.street && Math.abs(S2.cx - f.x) + Math.abs(S2.cz - f.z) < 12) (S2.built?.people || []).forEach((p, i) => near(p.x, p.z, 1.45, -.1, () => { const o = this.whoFolk(S2, i); return { id: 'q', label: `Talk to ${o.n}`, f: () => this.chat(o) }; }));
      const c = this.live.cats[0]; if (c) near(c.position.x, c.position.z, 2, .3, () => ({ id: 'q', label: 'Crouch down to the ginger cat', f: () => { this.snd.meow(); w.did('cat'); this.chat({ id: 'cat', key: 'cat', n: 'The ginger cat', zh: '', g: { x: c.position.x, z: c.position.z }, h: .28, cat: 1 }); } }));
    }
    return b ? b() : null;
  }
  rideAct() { const r = this.rider; if (Math.abs(r.v) > 6) return null; for (const q of this.act) { const s = q.def.steps[q.i]; if (s?.k === 'horn' && !this.world.frozen) { const l = this.loc(s.at, q); if (hyp(l.x - r.x, l.z - r.z) < s.rad) return { id: 'q', label: 'Sound the horn', f: () => this.snd.horn(true) }; } } return null; }

  // ================= talking =================
  frame(o) { // put the camera between you and whoever is speaking
    const f = this.walk.foot, g = o.g; let y = (g.y ?? ground(g.x, g.z)), hd = 1.6 * (o.h || 1), a = Math.atan2(f.x - g.x, f.z - g.z), d = clamp(hyp(f.x - g.x, f.z - g.z), 1.25, 2.1); if (o.cat) { this.walk.cine({ pos: new THREE.Vector3(g.x + Math.sin(a) * 1.5 + .3, y + .62, g.z + Math.cos(a) * 1.5), tgt: new THREE.Vector3(g.x, y + .22, g.z), k: 0, fov: 40, t: 0, sway: 1 }); return; }
    let q = null; if (o.folk) { const [R, i] = o.folk, p = R.built.people[i], fc = R.faces?.[i] ?? a; hd = p.y; y = R.fy; const k = angDiff(fc, a); if (Math.abs(k) > .95) a = fc + Math.sign(k) * .95; if (!R.street && !R.open) q = R.rect; d = Math.min(d, 1.7); } const sx = Math.cos(a) * .4, sz = -Math.sin(a) * .4; let px = g.x + Math.sin(a) * d + sx, pz = g.z + Math.cos(a) * d + sz; if (q) { px = clamp(px, q[0] + .15, q[2] - .15); pz = clamp(pz, q[1] + .15, q[3] - .15); }
    this.walk.cine({ pos: new THREE.Vector3(px, y + hd - .02, pz), tgt: new THREE.Vector3(g.x + sx * .45, y + hd - .16, g.z + sz * .45), k: 0, fov: 44, t: 0, sway: 1 }); f.yaw = f.h = Math.atan2(g.x - f.x, g.z - f.z); if (!f.room && o.actor !== 0) this.crowd.clear = { x: (g.x + px) / 2, z: (g.z + pz) / 2, r: 1.6 };
  }
  open(o) { const S = this.S; S.mode = 'talk'; this.world.frozen = true; this.inp.touchReset?.(); document.body.classList.add('talking'); if (o.g) { const K = o.R?.built?.keep; if (o.R) { if (K && hyp(K.x - this.walk.foot.x, K.z - this.walk.foot.z) < 4.4) { this.walk.shot(o.R); } } else this.frame(o); } if (o.story) { const m = this.npcs[o.story], f = this.me(), st = PLACES[PEOPLE[o.story].at]?.stall, face = m.userData.face; const d = Math.atan2(f.x - m.position.x, f.z - m.position.z); m.userData.turn = st ? face + clamp(angDiff(face, d), -.6, .6) : d; } }
  close(o) { const S = this.S; this.walk.cine(null); this.crowd.clear = null; S.mode = 'ride'; this.world.frozen = false; document.body.classList.remove('talking'); if (o.R?.built?.keep) o.R.built.keep.turn = null; if (o.story) this.npcs[o.story].userData.turn = null; if (o.actor?.release) o.actor.release(); }
  /** say some lines, then maybe ask something */
  lines(o, l, then) { this.open(o); this.ui.talk(o.n, o.zh, l, () => { if (then) then(); else this.close(o); }, () => this.snd.tick()); }
  ask(o, t, opts, f) { this.open(o); this.ui.choose(o.n, o.zh, t, opts, f); }
  /** somebody without a shop to run: hello, and whatever they need */
  chat(o) { if (!o) return; const l = this.options(o), q = l.find(a => a.hot), hi = q?.hi || (o.cat ? '(It looks at you, and then behind you.)' : o.R && LIFE[this.walk.who(o.R)]?.hi?.length ? pick(LIFE[this.walk.who(o.R)].hi) : this.sv.done[o.id] ? pick(AGAIN) : (o.c !== undefined || o.folk) && this.news?.length && Math.random() < .4 ? pick(NEWS[Math.random() < .6 ? this.news.at(-1) : pick(this.news)].hear) : (o.c !== undefined || o.folk) && this.renown() && Math.random() < .35 ? pick(RESPECT[Math.min(5, this.renown()) - 1]) : (o.c !== undefined || o.folk) && Math.random() < .7 ? WHO[hash(o.id) % WHO.length] : pick(HELLO)); l.sort((a, b) => (b.hot || 0) - (a.hot || 0)); this.ask(o, hi, [...l.map(a => a.t), 'Goodbye'], i => { this.close(l[i] ? { ...o, actor: null } : o); if (l[i]) l[i].f(); }); }
  /** a passer-by stops, turns round and becomes a person */
  stop(i) {
    const p = this.crowd.p[i], o = this.whoCrowd(i), a = new Actor(this.scene, lookOf(p), p.x, p.z, p.yaw).tint(p.sh, p.pa), on = p.on; const f = this.walk.foot; p.on = 9; a.face = Math.atan2(f.x - p.x, f.z - p.z); this.actors.push(a); a.p = p; a.release = () => { a.release = null; p.on = on; p.yaw = a.yaw; p.vis = 1; a.off(); this.actors.splice(this.actors.indexOf(a), 1); }; o.actor = a; o.on = on; this.chat(o);
  }
  /** someone in the street who has asked for something waits where they are */
  wait(q, a) { q.a = a; a.release = null; a.waiting = 1; if (!this.actors.includes(a)) this.actors.push(a); }
  fromSave(q) { const p = this.crowd.p[q.c], a = new Actor(this.scene, lookOf(p), q.g.x, q.g.z, 0).tint(p.sh, p.pa); a.p = p; q.on = p.on; p.on = 9; return a; }
  letGo(q) { const a = q.a; if (!a) return; q.a = null; a.waiting = 0; const p = a.p, [x, z] = spot(a.x, a.z, 18, 40, hash(q.id)); a.go(walkway(a.x, a.z, x, z, 1), 1.4); a.back = () => { p.on = q.on ?? Math.min(.9, Math.random()); p.ready = 0; }; this.leaving.push(a); }

  /** switched off in tasks.js: they can still be talked to and still help with other people's jobs, but offer none here */
  off(id) { return OFF.has(id) || OFF.has(id.slice(0, 2)); }
  /** everything you could say to this person about work */
  options(o) {
    const out = [], ask = this.act.filter(q => q.def.steps[q.i]?.k === 'ask' && !(q.keep.asked || []).includes(o.id) && q.id !== o.id && !o.cat);
    for (const q of this.act) { const s = q.def.steps[q.i]; if (!s) { if (q.id === o.id) out.push({ hot: 2, t: q.def.back || (o.cat ? 'Report back' : 'It\'s done'), hi: o.cat ? '(It hasn\'t moved.)' : pick(['Well?', 'You\'re back. And?', 'Tell me.']), f: () => this.finish(q, o) }); } else if (s.k === 'talk' && (s.who === o.id || s.who === o.key) && q.id !== o.id && !q.lost) out.push({ hot: 2, t: s.give ? `Hand over: ${s.give.toLowerCase()}` : s.got ? `Ask for: ${s.got.toLowerCase()}` : `About: ${q.def.t.toLowerCase()}`, f: () => this.told(q, s, o) }); }
    for (const q of ask) { const s = q.def.steps[q.i]; out.push({ hot: 1, t: s.q, f: () => { const l = q.keep.asked ||= [], a = s.a[l.length % s.a.length]; l.push(o.id); this.lines(o, [a], () => { this.close(o); this.ui.pop(`${l.length} of ${s.n}`); if (l.length >= s.n) this.advance(q); else this.save(); }); } }); }
    const wd = this.word(o.id) || this.word(o.key); if (wd && (!o.key?.startsWith('k:') || o.id === o.key)) out.push({ hot: .7, t: 'You wanted a word?', hi: pick(['There you are. I\'ve got something to tell you.', 'Have you got a minute? It\'s about something you said.', 'I thought that you ought to know.']), f: () => this.lines(o, wd.l, () => { if (wd.k) this.sv.heard[wd.k] = 1; else this.sv.word.splice(wd.i, 1); this.close(o); this.save(); }) });
    const mine = this.act.find(q => q.id === o.id); if (mine && mine.def.steps[mine.i]) out.push({ t: 'What was it again?', f: () => this.lines(o, [...mine.def.ask.slice(-1), mine.def.steps[mine.i].txt + '.', ...(o.cat ? [] : [pick(WAITING)])]) }); else if (!mine && (this.tale(o.id) || this.night(o.id) || this.again(o.id))) out.push({ hot: .5, t: o.cat ? 'See what it wants now' : 'You were looking for me?', hi: o.cat ? '(It has been waiting for you.)' : pick(['I hoped it\'d be you. Close the door a minute.', 'Sit down. It isn\'t good news, but it isn\'t yours.', 'I didn\'t know who else to ask.']), f: () => this.propose(o) }); else if (!mine && !this.off(o.id)) out.push({ t: o.cat ? 'Ask what it wants' : this.sv.done[o.id] ? 'Anything else I can do?' : 'Can I help with anything?', f: () => this.propose(o) }); out.push(...this.goes(o)); return out;
  }
  /** the newer activities in this person's room, if there is no machine or table for them yet */
  goes(o) {
    const R = o.R; if (!R?.built) return []; const want = new Set(this.act.map(q => q.def.steps[q.i]).filter(s => s?.k === 'play').map(s => s.g));
    return gamesIn(R.key).filter(g => !R.built.acts.some(a => a.id === g)).map(g => { const G = GAMES[g]; return { hot: want.has(g) ? 1 : 0, go: 1, t: `Have a go: ${G.name[0].toLowerCase() + G.name.slice(1)}${G.cost ? `, ${money(G.cost)}` : ''}`, f: () => { this.close(o); this.walk.play(g); } }; });
  }
  told(q, s, o) {
    const go = () => { this.close(o); this.item(q, s); this.advance(q); }, Q = s.q, askit = () => this.ask(o, Q.t, Q.o, i => { if (i === Q.a) { s.after ? this.lines(o, s.after, go) : go(); } else this.lines(o, [Q.no], askit); }); this.lines(o, s.say, Q ? askit : go);
  }
  item(q, s) { if (s.got) { this.snd.ding(1); this.ui.pop(s.got); } else if (s.give) this.snd.ding(1); }
  propose(o) {
    if (this.act.length >= MAX) { this.lines(o, [o.cat ? '(It looks at you for a while. Then it lies down again.)' : 'You\'re carrying enough for other people already. See to one of those, then come back to me.']); return; } let code = this.tale(o.id), seed = 0, def = code && chapter(code); if (def) { } else if (this.night(o.id)) { code = this.night(o.id); def = NIGHT[code.slice(2)].q; } else if (!this.sv.done[o.id] && SIG[o.id]) def = SIG[o.id]; else if (this.again(o.id)) { code = `S:${o.id}`; def = this.second(o.id); } else { [code, seed] = this.deal(o); def = errand(code, seed, o.g); if (o.R && !HOME.includes(o.R.key) || o.cat) { } }
    if (SIG[o.id] === def && !this.homes[this.keyOf(o.id)] && o.id.startsWith('k:') && o.R) { this.sv.home[o.id.slice(2)] = this.rid(o.R); }
    this.lines(o, def.ask, () => this.ask(o, def.t + (def.pay ? `. ${money(def.pay)} when it's done.` : '.'), [o.cat ? 'Accept' : 'I\'ll do it', 'Maybe later'], i => { if (i) { this.close(o); return; } const q = { id: o.id, n: o.n, code, seed, def, g: this.where(o), i: 0, d: {}, keep: {} }; if (o.c !== undefined) { q.c = o.c; q.on = o.on; this.wait(q, o.actor); o = { ...o, actor: null }; } q.name = o.n; q.g.n = o.n; q.g.zh = o.zh; this.close(o); this.act.push(q); if (code && !/^[TSN]:/.test(code)) this.sv.seen.push(code); this.track = q; this.snd.ding(1); this.ui.card('', def.t, o.n); this.enter(q); this.save(); if (!this.sv.told) { this.sv.told = 1; this.help('Follow the blue light. J opens side jobs, T switches between everything you have on.', 'Follow the blue light. Tap the job on the left to see the rest.'); } }));
  }
  keyOf(id) { return id.slice(2); }
  where(o) { const g = { ...(o.R ? this.locR(o.R) : o.g) }; return g; }
  /** the first time you stand in a room, what it's called and the one thing about it */
  detail(dt, R, live) {
    if (R !== this.oddR) { this.oddR = R; this.oddT = 0; } const o = this.odd, was = this.oddT || 0; this.oddT = was + (live ? dt : 0); let on = !!R && live && this.oddT > 1.1 && this.oddT < 9.5;
    if (on && was <= 1.1) { this.oddN = 0; const n = roomName(R); if (!this.told1.has(n.line)) { this.told1.add(n.line); this.oddN = 1; o.firstChild.textContent = R.b?.hub ? '' : n.en; o.lastChild.textContent = n.line; } } on = on && !!this.oddN; if (on !== this.oddOn) { this.oddOn = on; o.classList.toggle('on', on); }
  }
  /** give out every kind of errand once before any comes round again */
  deal(o) { const seen = new Set(this.sv.seen), h = hash(o.id + ':' + (this.sv.done[o.id] || 0)), busy = new Set(this.act.map(q => q.code?.split(':')[0])); let l = TOTAL.filter(c => !seen.has(c)); if (!l.length) { this.sv.seen = []; l = [...TOTAL]; } const n = l.filter(c => { const [k, v] = c.split(':'); if (busy.has(k)) return false; const d = errand(c, h % 99991, o.g); return !d.steps.some(s => s.who && (s.who === o.id || s.who === o.key) || s.k === 'use' && !this.homes[s.key]); }); if (n.length) l = n; const kinds = [...new Set(l.map(c => c.split(':')[0]))].flatMap(k => k === 'guard' ? [k, k, k] : k), k = kinds[h % kinds.length], m = l.filter(c => c.startsWith(k + ':')); return [m[(h >>> 7) % m.length], h % 99991]; }

  finish(q, o) {
    const D = q.def, T = !q.code && this.sv.turn[q.id] === undefined && TURN[q.id], out = () => { this.close(o); this.reward(q); }, end = () => this.lines(o, D.done, !T ? out : () => this.ask(o, T.q, T.o.map(a => a[0]), i => { this.sv.turn[q.id] = i; this.sv.word.push({ id: q.id, c: i, n: this.sv.n + 3 }); this.lines(o, T.o[i][1], out); })); if (D.end) { const Q = D.end, go = () => this.ask(o, Q.t, Q.o, i => i === Q.a ? end() : this.lines(o, [Q.no], go)); go(); } else end();
  }
  reward(q) {
    const S = this.S, D = q.def, r0 = this.rank(), pay = Math.round(D.pay * (1 + r0 * .1) / 5) * 5; this.act.splice(this.act.indexOf(q), 1); this.clear(q); this.company(); const tl = q.code?.startsWith('T:') && q.code.split(':'); if (tl) this.chapterDone(tl[1], +tl[2] + 1); else if (!q.code?.startsWith('N:')) this.sv.done[q.id] = (this.sv.done[q.id] || 0) + 1; this.sv.n++; if (!q.code) this.sv.at[q.id] = this.sv.n; if (q.code?.startsWith('S:')) this.sv.sec[q.id] = 1; if (q.code?.startsWith('N:')) this.sv.sec[q.code] = 1; if (!q.code) this.sv.met++; S.money += pay; if (pay) this.snd.cash(); else this.snd.ding(1); this.ui.pop(`${D.t}: done${pay ? `  +${money(pay)}` : ''}`); this.letGo(q); if (this.track === q) this.track = this.act[0] || null; const r = this.rank(); if (r > r0) { this.murmur(); setTimeout(() => { this.ui.card('', RANK[r][1], `${this.sv.n} jobs done. The scooter feels quicker, and people pay you more`); this.snd.stamp(); }, 1700); } this.saveGame(); this.save();
  }
  chapterDone(k, n) {
    const T = TALES[k]; this.sv.tale[k] = n; const left = T.ch.length - n; if (left) { setTimeout(() => this.ui.pop(`${T.t}: ${left === 1 ? 'one chapter' : left + ' chapters'} to go`), 1200); return; }
    this.gifts.give(k); setTimeout(() => { this.ui.card('', T.gift, `${T.t}: the end. It's there from now on`); this.snd.stamp(); }, 3600);
  }
  rank() { let r = 0; RANK.forEach(([n], i) => { if (this.sv.n >= n) r = i; }); return r; }
  drop(q) { this.act.splice(this.act.indexOf(q), 1); this.clear(q); this.company(); this.letGo(q); if (this.track === q) this.track = this.act[0] || null; this.save(); this.ui.pop('Job dropped'); }
  follow(q) { this.track = q; this.pt = null; this.tk = 0; this.save(); }
  next() { if (!this.act.length) { this.ui.pop('No jobs yet. Ask anybody.'); return; } this.follow(this.act[(this.act.indexOf(this.track) + 1) % this.act.length]); this.snd.tick(); }

  // ================= the steps =================
  advance(q) { this.clear(q); q.keep = {}; q.i++; q.lost = 0; this.enter(q); this.company(); this.snd.ding(1); if (q.def.steps[q.i] === undefined) { if (q.def.remote) { const D = q.def, n = q.g.n || q.name; this.snd.msg(); this.ui.toast(n, D.done.join(' '), 8000); this.reward(q); return; } this.ui.pop(q.id === 'cat' ? 'Go and tell the cat' : `Go back to ${q.g.n || q.name}`); } this.track = q; this.pt = null; this.tk = 0; this.save(); }
  fail(q, why, back = 0) { this.snd.ding(0); this.ui.toast(q.def.t, why, 5200); this.clear(q); q.keep = {}; q.i = Math.max(0, q.i - back); this.enter(q); this.save(); }
  centre(s, q) { return this.loc(s.at, q) || q.g; }
  outside(g) { return g.hub ? { x: -42, z: 13 } : g.d ? { x: g.d[0], z: g.d[1] } : { x: g.x, z: g.z }; }
  enter(q, again) {
    const s = q.def.steps[q.i], sc = this.scene, seed = hash(q.id + q.i + (q.seed || 0)); q.d = {}; if (!s) return; const d = q.d, k = q.keep; if (s.t) d.left = k.left = s.t; if (s.soft) d.cond = 1;
    if (s.k === 'find' || s.k === 'put') { const c0 = this.centre(s, q), c = s.at === 'giver' ? this.outside(q.g) : c0, got = k.got ||= [], taken = []; d.c = c; d.props = []; for (let i = 0; i < s.n; i++) { let p; for (let t = 0; t < 9; t++) { p = s.open || s.at === 'park' ? openSpot(c.x, c.z, s.rad, seed + i * 17 + t * 101) : spot(c.x, c.z, s.n < 2 ? s.rad * .35 : 3, s.rad, seed + i * 17 + t * 101); if (!taken.some(o => hyp(o[0] - p[0], o[1] - p[1]) < Math.min(7, s.rad * .45))) break; } taken.push(p); const o = new Prop(sc, this.mat, s.what, p[0], p[1], s.k === 'put'); if (got.includes(i)) { if (s.k === 'put') o.set(); else { o.off(); continue; } } o.i = i; d.props.push(o); } }
    else if (s.k === 'race') { const a = this.road(s.a, q), b = this.road(s.b, q), { pts, L } = route(a.x, a.z, b.x, b.z), P = [[a.x, a.z], ...pts, [b.x, b.z]], n = clamp(Math.round(L / 62), 3, 9); d.L = L; d.sec = Math.round(L / 9.6 + 9); d.g = []; const len = (() => { let t = 0; for (let i = 1; i < P.length; i++) t += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return t; })(); for (let i = 0; i <= n; i++) { let [x, z, yaw] = along(P, len * i / n); d.g.push(new Gate(sc, this.mat, x, z, yaw, i === n)); } d.n = 0; d.on = 0; }
    else if (s.k === 'dash') { const a = this.loc(s.from, q); d.f = [a.x, a.z]; d.on = 0; }
    else if (s.k === 'lead') { const g = this.outside(this.giver(q)), f = s.from === 'near' || s.from === 'giver' ? spot(g.x, g.z, 14, 34, seed) : s.from === 'park' || AT[s.from] ? this.standing(s.from, seed) : Array.isArray(s.from) ? s.from : [g.x, g.z], p = k.met ? k.met : f, c = [p[0], p[1]]; d.a = new Actor(sc, { ...s.look }, c[0], c[1], seed % 6); d.met = 0; d.to = this.outside(s.at === 'giver' ? q.g : this.centre(s, q)); }
    else if (s.k === 'fight') { const c = Array.isArray(s.at) ? s.at : this.standing(s.at, seed + 5), armed = this.S.fam?.guns?.length; d.o = { x: c[0], z: c[1], n: s.n, guns: armed ? s.guns || 0 : 0, waves: s.waves || [], heavy: armed ? s.heavy : 0, who: s.who, say: s.say }; }
    else if (s.k === 'meet') { d.a = new Actor(sc, { ...s.look }, s.at[0], s.at[1], seed % 6); }
    else if (s.k === 'tail') { const g = s.from === 'giver' ? this.outside(this.giver(q)) : this.loc(s.from, q), f = spot(g.x, g.z, 13, 30, seed), b = this.loc(s.at, q), e = spot(b.x, b.z, 0, 22, seed + 3); d.a = new Actor(sc, { ...s.look }, f[0], f[1], seed % 6); d.path = walkway(f[0], f[1], e[0], e[1], seed % 2 ? 1 : -1); d.on = 0; d.seen = 0; }
    else if (s.k === 'chase') { const a = this.loc(s.from, q), b = this.loc(s.at, q); d.r = new Runaway(sc, this.mat, s.what, walkway(a.x, a.z, b.x, b.z, 1), s.sp); }
    else if (s.k === 'look') { k.v ??= this.S.look?.[s.w] || 0; } else if (['did', 'horn', 'slide', 'stay', 'fast'].includes(s.k)) { k.c ??= 0; }
    if (s.item) this.item(q, s); this.company();
  }
  /** whoever has come along for a job stays until it's handed in */
  company() { const J = this.walk.jobs; if (!J?.bring) return; const want = new Set(this.act.filter(q => q.def.mate && q.def.steps[q.i]).map(q => q.def.mate)), on = this.mates ||= new Set(); for (const k of want) if (!on.has(k)) { on.add(k); J.bring(MATES[k]); } for (const k of [...on]) if (!want.has(k)) { on.delete(k); J.bye(k); } }
  standing(n, seed) { const p = AT[n]; return ['park', 'pier', 'wharf', 'temple', 'cats', 'plaza'].includes(n) ? openSpot(p[0], p[p.length - 1], 12, seed) : spot(p[0], p[p.length - 1], 0, 26, seed); }
  road(n, q) { const l = n === 'giver' ? this.outside(q.g) : this.loc(n, q), r = route(l.x, l.z, l.x + 1, l.z + 1).pts[0]; return { x: r[0], z: r[1] }; }
  clear(q) { const d = q.d; if (!d) return; if (d.o && !d.o.won) this.walk.jobs?.noBattle?.(d.o); d.props?.forEach(p => { if (p.gone) return; if (p.go) (this.loose ||= []).push(p); else if (p.done) (this.stay ||= []).push({ p, t: 90 }); else p.off(); }); d.g?.forEach(g => g.off()); d.r?.off(); if (d.a) { const a = d.a; if (d.keepA) { } else { a.crumbs = []; const [x, z] = spot(a.x, a.z, 16, 36, 7); a.go(walkway(a.x, a.z, x, z, 1), 1.4); this.leaving.push(a); } } q.d = {}; }

  /** things at your feet that belong to a job */
  here(q) {
    const s = q.def.steps[q.i], d = q.d, out = []; if (!s) return out; if (s.k === 'put') for (const p of d.props || []) if (!p.done) out.push({ x: p.x, z: p.z, r: 1.6, label: `Put ${s.what === 'poster' ? 'it up' : 'one down'} here`, f: () => { p.set(); this.snd.tick(); this.snd.thud?.(.12); q.keep.got.push(p.i); this.ui.pop(`${q.keep.got.length} of ${s.n}`); if (q.keep.got.length >= s.n) this.advance(q); else this.save(); } });
    if (s.k === 'meet' && d.a) out.push({ x: d.a.x, z: d.a.z, r: 2.1, label: `Talk to ${s.n}`, f: () => { const o = { id: '-', n: s.n, zh: '', g: { x: d.a.x, z: d.a.z }, h: s.look.h }; d.a.face = Math.atan2(this.walk.foot.x - d.a.x, this.walk.foot.z - d.a.z); this.lines(o, s.say, () => { this.close(o); this.advance(q); }); } });
    if (s.k === 'lead' && d.a && !d.met) out.push({ x: d.a.x, z: d.a.z, r: 2.1, label: `Talk to ${s.n}`, f: () => { const o = { id: '-', n: s.n, zh: '', g: { x: d.a.x, z: d.a.z }, h: s.look.h }; d.a.face = Math.atan2(this.walk.foot.x - d.a.x, this.walk.foot.z - d.a.z); this.lines(o, [s.hi || 'Lead on.'], () => { this.close(o); d.met = 1; q.keep.met = [d.a.x, d.a.z]; d.a.crumbs = []; this.help('They\'re following you. They can keep up with a run, but not with a scooter.', 'They\'re following you. They can keep up with a run, but not with a scooter.'); this.tk = 0; }); } });
    return out;
  }
  score(id, n) { const b = this.sv.best; if (!(b[id] >= n)) { b[id] = n; this.save(); } for (const q of [...this.act]) { const s = q.def.steps[q.i]; if (s?.k === 'play' && (s.g === id || s.g === 'beat' && id === 'dance')) { if (n >= s.min) setTimeout(() => this.act.includes(q) && q.def.steps[q.i] === s && this.advance(q), 300); else setTimeout(() => this.ui.toast(q.def.t, `${n}. You need ${s.min}. Have another go.`, 4000), 400); } } }
  emit(k, v) {
    for (const q of [...this.act]) {
      const s = q.def.steps[q.i], d = q.d, kp = q.keep; if (!s) continue; if (k === 'did' && s.k === 'did' && s.id === v) { kp.c = (kp.c || 0) + 1; if (kp.c >= (s.n || 1)) this.advance(q); else this.ui.pop(`${kp.c} of ${s.n}`); } else if (k === 'use' && s.k === 'use' && s.key === v) this.advance(q);
      else if (k === 'horn' && s.k === 'horn') { const l = this.loc(s.at, q), m = this.me(); if (hyp(l.x - m.x, l.z - m.z) < s.rad) { kp.c = (kp.c || 0) + 1; if (kp.c >= s.n) this.advance(q); else this.ui.pop(`${kp.c} of ${s.n}`); } } else if (k === 'boost' && s.k === 'slide') { kp.c = (kp.c || 0) + 1; if (kp.c >= s.n) this.advance(q); else this.ui.pop(`Slide ${kp.c} of ${s.n}`); }
      else if (k === 'hit' && d.cond !== undefined && !this.S.foot) { d.cond -= v * .022; if (d.cond <= 0) { const prev = q.def.steps[q.i - 1]; if (prev?.got) this.fail(q, 'It\'s spilled. Go back for another, and mind the bumps.', 1); else this.fail(q, 'That one\'s broken. There was a second. There isn\'t a third.'); } }
    }
  }
  /** where the current step wants you: a spot, what to call it, and how close is close enough */
  aim(q) {
    const s = q.def.steps[q.i], d = q.d, m = this.me(); if (!s) { const g = this.giver(q); return { ...g, r: g.r || 1.2 }; } switch (s.k) {
      case 'talk': { const l = this.loc(s.who, q); return l && { ...l, r: l.r || 1.2 }; } case 'find': case 'put': { const l = (d.props || []).filter(p => !p.go && !p.done && !p.gone); if (!l.length) return null; let b = l[0], bd = 1e9; for (const p of l) { const e = hyp(p.x - m.x, p.z - m.z); if (e < bd) { bd = e; b = p; } } return s.hide && bd > 13 ? { x: d.c.x, z: d.c.z, r: s.rad, area: 1 } : { x: b.x, z: b.z, r: 1.1 }; }
      case 'snap': { const l = this.loc(s.at, q); return { x: l.x, z: l.z, r: Math.min(9, s.rad * .5), area: 1 }; } case 'race': { const g = d.g[d.n]; return g && { x: g.x, z: g.z, r: 3 }; } case 'dash': return d.on ? { ...this.centre(s, q), r: 3 } : { x: d.f[0], z: d.f[1], r: 3 };
      case 'fight': return { x: d.o.x, z: d.o.z, r: 9, area: 1 };
      case 'stay': case 'horn': { const l = this.loc(s.at, q); return { ...l, r: Math.min(10, s.rad), area: 1 }; } case 'lead': return d.met && !(hyp(d.a.x - m.x, d.a.z - m.z) > 26) ? { x: d.to.x, z: d.to.z, r: 2.2 } : { x: d.a.x, z: d.a.z, r: 1 }; case 'meet': return { x: d.a.x, z: d.a.z, r: 1 }; case 'tail': return { x: d.a.x, z: d.a.z, r: 1, soft: d.on }; case 'chase': return { x: d.r.x, z: d.r.z, r: 1.3 };
      case 'play': { const k = { sing: 'ktv', beat: 'arcade', shrimp: 'shrimpery', hoops: 'arcade', bowl: 'bowling', claw: 'claw', quiz: null, photo: 'photo' }[s.g] || VENUES[s.g]?.find(k => this.homes[k]); return k && this.homes[k] ? { ...this.locR(this.homes[k].R), r: 1.4 } : null; }
      case 'did': { const k = { wheel: 'sky', gig: 'sky', scope: 'deck', light: 'side', fortune: 'temple', film: 'cinema', train: null, photo: 'photo' }[s.id]; if (s.id === 'cat') { const c = this.live.cats[0].position; return { x: c.x, z: c.z, r: 1.2 }; } if (s.id === 'train') { const st = this.live.stations?.[0]; return st && { ...this.locR(st.up), r: 1.4 }; } return k && this.homes[k] ? { ...this.locR(this.homes[k].R), r: 1.4 } : null; }
      case 'look': return { ...this.locR(this.homes[{ hair: 'salon', jacket: 'cloth', paint: 'moto' }[s.w]].R), r: 1.4 }; case 'use': return this.homes[s.key] ? { ...this.locR(this.homes[s.key].R), r: 1.4 } : null; } return null;
  }
  /** from where you are now, the next thing to walk to on the way to a spot */
  way(l) {
    const S = this.S, f = this.walk.foot, R = S.foot ? f.room : null, m = this.me(), exit = () => { const e = R?.built && this.walk.exit(); return e ? { x: e[0], z: e[1], y: R.fy, r: .8, in: 1 } : null; }; if (R?.lift) return null; if (S.foot && f.on2) { const e = f.on2, u = e.L + .8; return { x: e.x + e.dx * u, z: e.z + e.dz * u, y: e.b.fy, r: .8, in: 1, hint: l.no ? `On the way to ${l.no}` : '' }; }
    if (l.hub) { if (!R?.b?.hub) return R ? exit() : { x: -42, z: 16.6, r: 2, hint: `Yeguang City, ${l.no}` }; const lv = Math.round((R.fy - HUB.y) / HUB.FH); if (lv === l.lvl || l.key === 'sky' && R.key === 'sky') return R.key === 'mall' || R.key === 'sky' ? (l.key === 'sky' ? { x: l.x, z: l.z, y: l.y, r: l.r, in: 1 } : l.key === 'mall' || hyp(l.d[0] - m.x, l.d[1] - m.z) < 2.8 ? { x: l.key === 'mall' || !l.ins ? l.x : l.ins[0], z: l.key === 'mall' || !l.ins ? l.z : l.ins[1], y: l.y, r: .8, in: 1 } : { x: l.d[0], z: l.d[1], y: l.y, r: .9, in: 1 }) : hyp(l.x - m.x, l.z - m.z) < 9 && R.key === l.key ? { x: l.x, z: l.z, y: l.y, r: 1, in: 1 } : exit(); if (R.key !== 'mall') return exit() || this.liftIn(R); const dir = Math.sign(l.lvl - lv), e = (R.esc || []).filter(q => q.a === R && q.b && Math.sign(q.b.fy - R.fy) === dir).sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z))[0]; const side = e ? Math.abs((m.x - e.x) * -e.dz + (m.z - e.z) * e.dx) : 0, u = side < .5 ? 1.1 : -1.1, p = e ? { x: e.x + e.dx * u, z: e.z + e.dz * u } : this.liftIn(R); return p && { ...p, y: R.fy, r: .8, in: 1, hint: `${dir > 0 ? 'Up' : 'Down'} to ${l.no}` }; }
    if (l.up) { if (R && Math.abs(R.fy - l.y) < 1.4 && hyp(l.d[0] - m.x, l.d[1] - m.z) < 60) return R.key === l.key && hyp(l.x - m.x, l.z - m.z) < 10 ? { x: l.x, z: l.z, y: l.y, r: 1, in: 1 } : { x: l.x, z: l.z, y: l.y, r: 1, in: 1 }; if (R && ['stair', 'lobby', 'station', 'tower', 'hallway'].includes(R.key) && (R.up || hyp(l.d[0] - m.x, l.d[1] - m.z) < 16)) { const p = this.liftIn(R); if (p) return { ...p, y: R.fy, r: .8, in: 1, hint: `Take the lift to ${l.no}` }; } return R ? exit() || this.liftIn(R) : { x: l.d[0], z: l.d[1], r: 1.4, hint: `Upstairs, ${l.no}` }; }
    if (R) { const here = l.in && !R.up && R.key === l.key && hyp(l.x - m.x, l.z - m.z) < 14; return here ? { x: l.x, z: l.z, y: R.fy, r: 1, in: 1 } : exit() || this.liftIn(R); } if (l.in && l.d) return { x: l.d[0], z: l.d[1], r: 1.3 }; return l;
  }
  /** upstairs in Yeguang City the middle is open: go round it by its corners, never straight at the railing */
  round(p) {
    const f = this.walk.foot, R = this.S.foot && !f.on2 ? f.room : null; if (!p || !R?.b?.hub || !(R.key === 'sky' || R.key === 'mall' && R.lvl > 0) || hyp(p.x - f.x, p.z - f.z) < 3) return p;
    const X = [-49, -35], Z = [36, 57], g = -.6, o = 1.4, out = q => { const d = [q.x - X[0] - g, X[1] - g - q.x, q.z - Z[0] - g, Z[1] - g - q.z], i = d.indexOf(Math.min(...d)); return d[i] <= 0 ? q : i < 2 ? { x: i ? X[1] - g : X[0] + g, z: q.z } : { x: q.x, z: i > 2 ? Z[1] - g : Z[0] + g }; }, me = out(f), to = out(p), cross = (a, b) => { let t0 = 0, t1 = 1; for (const [s, d, l, h] of [[a.x, b.x - a.x, X[0] + g, X[1] - g], [a.z, b.z - a.z, Z[0] + g, Z[1] - g]]) { if (Math.abs(d) < 1e-6) { if (s <= l || s >= h) return false; continue; } const u = (l - s) / d, v = (h - s) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } return t1 > t0; };
    if (!cross(me, to)) return p; const C = [[X[0] - o, Z[0] - o], [X[1] + o, Z[0] - o], [X[1] + o, Z[1] + o], [X[0] - o, Z[1] + o]].map(([x, z]) => ({ x, z })), len = (a, b) => hyp(a.x - b.x, a.z - b.z); let best = null, bl = 1e9;
    for (let i = 0; i < 4; i++) { if (cross(me, C[i])) continue; for (const s of [1, -1]) { let c = C[i], l = len(f, c), j = i, n = 0; while (cross(c, to) && n++ < 3) { j = (j + s + 4) % 4; l += len(c, C[j]); c = C[j]; } l += len(c, to); if (n < 4 && l < bl) { bl = l; const near = len(f, C[i]) < .8; best = near ? n ? C[(i + s + 4) % 4] : p : C[i]; } } }
    if (!best) return p; let { x, z } = best; const sx = f.x < X[0] || f.x > X[1] ? 0 : 1, gx = Math.abs(x - f.x), gz = Math.abs(z - f.z), st = (d, g) => g < 3 ? 0 : Math.sign(d) * 1.5;
    if (best !== p) { if (sx === 0 && gx > .5 && gx < 1.4) z = f.z + st(z - f.z, gz); else if (sx === 1 && gz > .5 && gz < 1.4) x = f.x + st(x - f.x, gx); } // step away from the rail before the pillar
    return { ...p, x, z, y: R.fy, r: .8 };
  }
  liftIn(R) { const f = this.walk.foot, b = (R.built?.bays || []).slice().sort((a, c) => hyp(a.x - f.x, a.z - f.z) - hyp(c.x - f.x, c.z - f.z))[0]; if (b) { const u = this.walk.lifts?.cars.some(c => c.bay === b && c.o > .6 && !c.ride && !(c.go > 0)) ? -.95 : .7; return { x: b.x + b.nx * u, z: b.z + b.nz * u, y: R.fy, r: .6, in: 1 }; } /* wait at the doors, then step in */ const a = R.built?.acts.find(q => q.id === 'lift'); return a ? { x: a.x, z: a.z, y: R.fy, r: .8, in: 1 } : null; }

  // ================= every frame =================
  step(dt, playing) {
    this.t += dt; const S = this.S, m = this.me(), foot = S.foot; this.gifts.step(dt, m); const live = S.mode === 'ride', my = m.y ?? 0, out = !(foot && m.room); if (!playing || S.mode === 'end') { this.signs.begin(); this.signs.end(); this.signs.hide(); this.arrows(null); this.ui.show('quest', false); return; }
    this.detail(dt, foot && m.room, live); this.hears(dt);
    this.rider.zip += this.rank() * .5; const cam = this.cam.position, to = { x: m.x, y: my, z: m.z };
    for (const a of this.actors) { const d = hyp(a.x - cam.x, a.z - cam.z); a.m.visible = d < 75; if (a.waiting && live && d < 7) a.face = Math.atan2(m.x - a.x, m.z - a.z); if (d < 80) a.step(dt); }
    for (let i = this.leaving.length - 1; i >= 0; i--) { const a = this.leaving[i]; a.step(dt); const d = hyp(a.x - cam.x, a.z - cam.z); if (d > 46 || !a.path && this.behind(a) || d > 9 && this.behind(a)) { a.off(); a.back?.(); this.leaving.splice(i, 1); const j = this.actors.indexOf(a); if (j >= 0) this.actors.splice(j, 1); } }
    if (this.loose) this.loose = this.loose.filter(p => p.step(dt, to)); if (this.stay) this.stay = this.stay.filter(o => { o.p.step(dt, to); if ((o.t -= dt) < 0 && hyp(o.p.x - cam.x, o.p.z - cam.z) > 50) { o.p.off(); return false; } return true; });
    for (const q of [...this.act]) { const s = q.def.steps[q.i]; if (s) this.run(q, s, q.d, dt, m, foot, live, to, out); }
    this.show(dt, m, foot, live);
  }
  behind(a) { const c = this.cam, d = this.v ||= new THREE.Vector3(); c.getWorldDirection(d); return (a.x - c.position.x) * d.x + (a.z - c.position.z) * d.z < -1; }
  run(q, s, d, dt, m, foot, live, to, out) {
    if (d.left !== undefined && live) { d.left -= dt; if (d.left <= 0) { const p = q.def.steps[q.i - 1]; this.fail(q, p?.got ? 'Too slow, it\'s past its best. Go back for a fresh one.' : 'Too slow. Have another go: the clock starts now.', p?.got ? 1 : 0); return; } }
    const far = (x, z) => hyp(x - m.x, z - m.z); switch (s.k) {
      case 'find': case 'put': { for (let i = d.props.length - 1; i >= 0; i--) { const p = d.props[i], e = far(p.x, p.z); p.m.visible = p.put ? !!p.done : e < 80; p.g.visible = e < 60; if (e < 80 || p.go) if (!p.step(dt, to)) { d.props.splice(i, 1); continue; } if (s.k === 'find' && live && out && !p.go && e < (foot ? 1.15 : 2.3) && Math.abs(m.v) < 12) { p.take(); q.keep.got.push(p.i); this.snd.ding(1); if (p.live) this.snd.meow?.(); const n = q.keep.got.length; if (n >= s.n) { this.ui.pop(s.n > 1 ? `All ${s.n}` : 'Got it'); this.advance(q); return; } this.ui.pop(`${n} of ${s.n}`); this.save(); } } break; }
      case 'snap': { if (this.S.mode !== 'photo') { d.t = 0; break; } const l = this.loc(s.at, q); if (far(l.x, l.z) > s.rad) break; const o = Array.isArray(s.of) ? s.of : AT[s.of], c = this.cam, v = this.v2 ||= new THREE.Vector3(), w = this.v3 ||= new THREE.Vector3(); c.getWorldDirection(v); w.set(o[0], o.length > 2 ? o[1] : 3, o[o.length - 1]).sub(c.position).normalize(); if (v.dot(w) > Math.cos(.42 + (c.aspect > 1 ? .12 : 0))) { d.t = (d.t || 0) + dt * 8.3; if (d.t > .7) { this.snd.shutter(); this.ui.pop('Got the picture'); this.advance(q); } } else d.t = 0; break; }
      case 'race': { d.g.forEach((g, i) => g.step(dt, i === d.n || i === d.n + 1 ? 1 : 0)); if (!live) break; if (d.on) { d.time += dt; if (d.time > d.sec) { d.on = 0; d.n = 0; this.snd.ding(0); this.ui.toast(q.def.t, `Out of time at ${d.sec} seconds. Go back to the first gate and try again.`, 5000); break; } } const g = d.g[d.n], a = far(g.x, g.z); if (a < (d.n === 0 ? 4 : 5.5)) { if (d.n === 0) { if (foot) { if (!d.told) { d.told = 1; this.ui.pop('You\'ll want the scooter for this'); } break; } d.on = 1; d.time = 0; this.ui.pop(`Go! ${d.sec} seconds`); this.snd.whoosh(); } else this.snd.note?.(523 * 2 ** (d.n / 12), .14); d.n++; if (d.n >= d.g.length) { const best = this.sv.best, k = `race ${q.def.t}`, t = Math.round(d.time * 10) / 10; if (!(best[k] <= t)) best[k] = t; this.ui.pop(`${t} seconds`); this.advance(q); } } break; }
      case 'dash': { if (!live) break; if (!foot) { if (d.on) { d.on = 0; this.ui.pop('It has to be on foot'); } break; } if (!d.on) { if (out && far(d.f[0], d.f[1]) < 3) { d.on = 1; d.time = 0; this.ui.pop(`Run. ${s.sec} seconds`); } } else { d.time += dt; const c = this.centre(s, q); if (far(c.x, c.z) < 3.4) { this.ui.pop(`${d.time.toFixed(1)} seconds`); this.advance(q); } else if (d.time > s.sec) { d.on = 0; this.snd.ding(0); this.ui.toast(q.def.t, 'Not quite. Start again from the front doors.', 4500); } } break; }
      case 'fight': { if (d.o.won) { this.advance(q); return; } if (live) this.walk.jobs?.battle?.(d.o); break; }
      case 'stay': { const l = this.loc(s.at, q), ok = live && out && far(l.x, l.z) < s.rad && (!s.still || Math.abs(m.v) < .35); d.c = clamp((d.c || 0) + (ok ? dt : -dt * 1.5), 0, s.s); if (ok && !d.on) { d.on = 1; } if (d.c >= s.s) this.advance(q); break; }
      case 'fast': { const v = Math.abs(this.rider.v) * 3.6; if (!foot && live) { d.c = v >= s.v ? (d.c || 0) + dt : Math.max(0, (d.c || 0) - dt * 3); if (d.c >= s.s) this.advance(q); } break; }
      case 'look': if ((this.S.look?.[s.w] || 0) !== q.keep.v) this.advance(q); break;
      case 'meet': { const a = d.a, e = far(a.x, a.z); a.m.visible = hyp(a.x - this.cam.position.x, a.z - this.cam.position.z) < 75; if (e < 80) { if (e < 6 && live) a.face = Math.atan2(m.x - a.x, m.z - a.z); a.step(dt); } break; }
      case 'lead': { const a = d.a, e = far(a.x, a.z), c = hyp(a.x - this.cam.position.x, a.z - this.cam.position.z); a.m.visible = c < 75; if (!d.met) { if (e < 6 && live) a.face = Math.atan2(m.x - a.x, m.z - a.z); if (e < 80) a.step(dt); break; } if (live) { if (out && e < 40) { a.follow(m, dt, foot ? 1.7 : 2.6); if (e > 12 && !d.nag) { d.nag = 6; this.ui.pop('Wait for them'); } } else a.v = damp(a.v, 0, 8, dt); d.nag = Math.max(0, (d.nag || 0) - dt); } a.step(dt); if ((d.sv = (d.sv || 0) + dt) > 4) { d.sv = 0; q.keep.met = [a.x, a.z]; this.save(); } if (hyp(a.x - d.to.x, a.z - d.to.z) < 5.5 && e < 9) { this.ui.pop('Here we are'); this.advance(q); } break; }
      case 'tail': { const a = d.a, e = far(a.x, a.z); a.m.visible = hyp(a.x - this.cam.position.x, a.z - this.cam.position.z) < 80; if (!d.on) { if (e < 85) a.step(dt); if (live && e < 24 && out) { d.on = 1; a.go(d.path, 2.25); this.help('Stay close enough to see them, and far enough not to be noticed.', 'Stay close enough to see them, and far enough not to be noticed.'); } break; } if (!live) break; if (d.look > 0) { d.look -= dt; a.v = damp(a.v, 0, 10, dt); a.turn(Math.atan2(m.x - a.x, m.z - a.z), dt, 6); a.m.walk(.06); a.amp = .06; a.put(); if (d.look <= 0 && e < 6) { this.fail(q, 'You\'ve been seen. Give it a minute, then try again.'); } break; } a.step(dt); d.hot = e < 5 ? (d.hot || 0) + dt : Math.max(0, (d.hot || 0) - dt); if (d.hot > .8) { d.hot = 0; d.look = 2.2; this.ui.pop('They\'re looking round. Fall back.'); this.snd.ding(0); } d.gone = e > 42 ? (d.gone || 0) + dt : 0; if (d.gone > 6) { this.fail(q, 'You\'ve lost them. Start again from where you first saw them.'); break; } if (a.s >= a.len - .3 && e < 45) { d.keepA = 0; this.ui.pop('So that\'s where'); this.advance(q); } break; }
      case 'chase': { const r = d.r, e = r.step(live ? dt : 0, m); r.m.visible = hyp(r.x - this.cam.position.x, r.z - this.cam.position.z) < 95; if (live && out && e < (foot ? 1.7 : 2.7)) { this.ui.pop('Caught!'); if (/dog|cat/.test(s.what)) this.snd.yelp?.(); this.advance(q); } break; }
    }
  }
  /** a short line on how the step is going */
  state(q) {
    const s = q.def.steps[q.i], d = q.d, k = q.keep, m = Math.max(0, Math.ceil(d.left || 0)); if (!s) return ''; const c = s.k === 'find' || s.k === 'put' ? s.n > 1 ? `${k.got?.length || 0} of ${s.n}` : '' : s.k === 'race' || s.k === 'dash' ? d.on ? `${Math.max(0, Math.ceil((d.sec || s.sec) - d.time))} s left` : '' : s.k === 'stay' || s.k === 'fast' ? d.c > 0 ? `${Math.ceil(s.s - d.c)} s` : '' : s.k === 'ask' ? `${k.asked?.length || 0} of ${s.n}` : s.n > 1 && typeof s.n === 'number' ? `${k.c || 0} of ${s.n}` : ''; return [d.left !== undefined ? `${m} s left` : '', d.cond !== undefined && d.cond < .95 ? (d.cond > .5 ? 'a bit shaken' : 'nearly ruined') : '', c].filter(Boolean).join(', ');
  }
  show(dt, m, foot, live) {
    const G = this.signs, t = this.t; G.begin(); if (live && !this.walk.jobs?.fighting) { // who is worth talking to
      const R = foot && m.room, tag = []; const add = (x, y, z, id, key) => { const e = hyp(x - m.x, z - m.z); if (e > 24) return; const q = this.act.find(a => { const s = a.def.steps[a.i]; return !s ? a.id === id : s.k === 'talk' && (s.who === id || s.who === key); }); if (q) tag.push([e - 50, x, y, z, 'to']); else if ((SIG[id] && !this.off(id) && !this.sv.done[id] || this.tale(id) || this.night(id) || this.again(id) || this.word(id)) && !this.act.some(a => a.id === id)) tag.push([e, x, y, z, 'ask']); };
      if ((this.gt = (this.gt || 0) - dt) < 0 || !this.tags) { this.gt = .4; for (const r of this.inner.live) { const K = r.built?.keep; if (!r.street && r !== R && !(R?.key === 'mall' && r.b?.hub) && (R || r.up)) continue; const k = this.walk.who(r), l = LIFE[k]; if (!l?.n || Math.abs(r.fy - (m.y ?? 0)) > 2) continue; const o = K || r.built?.acts?.find(a => a.id === 'main'); const fam = r.mem && this.family?.(r.mem); if (o && fam) { if (fam !== 'none') { const e = hyp(o.x - m.x, o.z - m.z); if (e < 24) tag.push([e - (fam === 'to' ? 50 : 8), o.x, r.fy + (K ? 2.02 * (K.look?.h || 1) : 2.1), o.z, fam]); } } else if (o) add(o.x, r.fy + (K ? 2.02 * (K.look?.h || 1) : 2.1), o.z, this.isHome(r, k) ? 'k:' + k : 'r:' + this.rid(r), 'k:' + k); } if (!R) { for (const k in this.npcs) { const n = this.npcs[k]; if (n.visible) add(n.position.x, n.position.y + 2.05 * (PEOPLE[k].look.h || 1), n.position.z, 'p:' + k, 'p:' + k); } const c = this.live.cats[0].position; add(c.x, c.y + .75, c.z, 'cat', 'cat'); for (const a of this.actors) if (a.waiting) add(a.x, a.y + 2.05 * a.h, a.z, this.act.find(q => q.a === a)?.id, ''); for (const q of this.act) { const s = q.def.steps[q.i]; if ((s?.k === 'meet' || s?.k === 'lead' && !q.d.met) && q.d.a) tag.push([hyp(q.d.a.x - m.x, q.d.a.z - m.z) - 60, q.d.a.x, q.d.a.y + 2.05 * q.d.a.h, q.d.a.z, 'to']); } } this.tags = tag.sort((a, b) => a[0] - b[0]).slice(0, 14); }
      for (const q of this.tags) G.add(q[1], q[2], q[3], q[4], t); } G.end();
    if (this.track && !this.act.includes(this.track)) this.track = this.act[0] || null; const q = this.mute ? null : this.track; if (!q) { G.hide(); this.arrows(null); this.S.marks = null; this.S.qto = null; this.S.qpath = null; this.ui.show('quest', false); this.room(0); return; }
    if ((this.tk -= dt) < 0) { this.tk = .3; const a = this.aim(q); this.goal = a; this.pt = a ? this.round(this.way(a)) : null; const p = this.pt, busy = this.tgt(); this.dist = a ? hyp(a.x - m.x, a.z - m.z) : 0; this.S.qto = p && !p.in ? [p.x, p.z] : null; this.S.qpath = null; if (p && !p.in && !busy && !(foot && m.room) && !a.area && this.dist > 16) { const r = route(m.x, m.z, p.x, p.z); this.S.qpath = [...r.pts, [p.x, p.z]]; } this.S.marks = a && p && !p.in ? [[p.x, p.z, '#46e0ff', '人']] : null; }
    const p = this.pt, a = this.goal; if (p && live && !p.soft) { const y = p.y ?? heightAt(p.x, p.z) + kerbAt(p.x, p.z); G.mark(p.x, y + .04, p.z, Math.max(.8, p.area ? Math.min(p.r, 9) : p.r || 1.2), p.in); } else G.hide(); this.arrows(live && this.S.qpath && !p?.area ? [[m.x, m.z], ...this.S.qpath] : null);
    if ((this.ht = (this.ht || 0) - dt) < 0) { this.ht = .12; const s = q.def.steps[q.i], n = s ? s.txt : q.id === 'cat' ? 'Go back to the ginger cat' : `Go back to ${q.g.n || q.name}`, st = this.state(q), D = this.dist, where = !a ? '' : p?.hint && !(p.in && D < 6) ? p.hint : D > 12 ? `${Math.round(D / 10) * 10} m` : '', wh = [st, where].filter(Boolean).join(', '); const e = this.el.children, set = (i, v) => { if (e[i].textContent !== v) e[i].textContent = v; }; set(0, q.def.t); set(1, s?.k === 'tail' && !q.d.on && s.t0 ? s.t0 : n); set(2, wh + (this.act.length > 1 ? `${wh ? '  ·  ' : ''}${this.act.length} jobs` : '')); this.ui.show('quest', true); this.room(1); }
  }
  /** keep the job under the delivery slip and the messages under both */
  /** the long stories, as a list: how far you've got, who to see next, and what they left behind */
  talePage(nm, esc) {
    const l = Object.entries(TALES).filter(([k]) => !OFF.has('tale:' + k)).map(([k, T]) => { const n = this.sv.tale[k] || 0, N = T.ch.length, miss = T.need.filter(d => !this.met(d)), on = this.act.some(q => q.code === `T:${k}:${n}`), t = n >= N ? T.gift : miss.length ? (k === 'vigil' ? `Finish ${miss.length === 1 ? TALES[miss[0].slice(5)].t : `${miss.length} of the others`} first` : `First, do a job for ${miss.map(nm).join(' and ')}`) : on ? 'Under way' : `${nm(T.ch[n][0])} is looking for you`; return `<li class="${miss.length ? 'no' : n >= N ? 'done' : ''}">${esc(T.t)} <b>${n >= N ? 'Done' : `${n} of ${N}`}</b><i>${esc(t)}</i></li>`; }); return `<h3>Longer stories</h3><ul class="tale">${l.join('')}</ul>`;
  }
  /** what you told people to do, newest last */
  turnPage(nm, esc) { const l = Object.entries(this.sv.turn).filter(([k]) => TURN[k]); return l.length ? `<h3>What you decided</h3><ul class="tale">${l.map(([k, i]) => `<li>${esc(SIG[k].t)}<i>To ${esc(nm(k))}: "${esc(TURN[k].o[i][0])}"</i></li>`).join('')}</ul>` : ''; }
  /** the slip, this job and the messages stack down the left. offsetTop already counts the phone's notch, 16px doesn't */
  room(on) { const sl = $('slip'), H = document.documentElement.style, off = sl.classList.contains('off'), low = sl.offsetTop + sl.offsetHeight + 8, v = `${off}|${on}|${low}|${this.el.offsetHeight}`; if (v === this.rm) return; this.rm = v; const a = off ? 'calc(16px + var(--st))' : low + 'px'; H.setProperty('--q0', a); H.setProperty('--q1', on ? `calc(${a} + ${this.el.offsetHeight + 8}px)` : off ? 'calc(196px + var(--st))' : a); }
  arrows(P) {
    if (!this.ch) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.75, 0, -.5, 0, 0, .35, 0, 0, .85, -.75, 0, 0, .75, 0, -.5, .75, 0, 0]), 3)); g.setIndex([0, 3, 2, 0, 2, 1, 1, 2, 5, 1, 5, 4]); this.ch = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, uniforms: { uTime: { value: 0 } }, vertexShader: 'varying float a;varying vec3 w;void main(){vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;a=float(gl_InstanceID);gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'uniform float uTime;varying float a;varying vec3 w;void main(){float f=.35+.65*pow(.5+.5*sin(uTime*5.-a*.75),2.);float d=length(w-cameraPosition);gl_FragColor=vec4(vec3(.1,.8,1.15)*(.6+f),(.25+.6*f)*smoothstep(75.,45.,d)*smoothstep(2.5,5.,d));}' }), 14); this.ch.frustumCulled = false; this.ch.layers.set(1); this.ch.renderOrder = 5; this.scene.add(this.ch); }
    this.ch.material.uniforms.uTime.value = this.t; if (!P) { this.ch.count = 0; return; } const foot = this.S.foot, mx = foot ? 8 : 12, gap = foot ? 2.4 : 4.2; let n = 0, s = foot ? 2.2 : 5, acc = 0; for (let i = 0; i < P.length - 1 && n < mx; i++) { const a = P[i], b = P[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]); if (L < .01) continue; while (s < acc + L && n < mx) { const t = (s - acc) / L, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, w = Math.atan2(b[0] - a[0], b[1] - a[1]), e = 1.2, pt = -Math.atan2(heightAt(x + Math.sin(w) * e, z + Math.cos(w) * e) - heightAt(x - Math.sin(w) * e, z - Math.cos(w) * e), 2 * e); this.ch.setMatrixAt(n++, M(x, heightAt(x, z) + kerbAt(x, z) + .13, z, pt, w, 0, ...(foot ? [.42, 1, .42] : [1, 1, 1]))); s += gap; } acc += L; } this.ch.count = n; this.ch.instanceMatrix.needsUpdate = true;
  }

  // ================= the page in the book =================
  tab(on) { $('jobs').classList.toggle('off', !on); $('bTab3').setAttribute('aria-pressed', !!on); if (on) { $('stamps').classList.add('off'); $('rooms').classList.add('off'); $('tree')?.classList.add('off'); $('bTab0')?.setAttribute('aria-pressed', 'false'); $('bookH').textContent = 'Side jobs'; $('bTab1').setAttribute('aria-pressed', 'false'); $('bTab2').setAttribute('aria-pressed', 'false'); $('bookN').textContent = `${this.sv.n} done, ${RANK[this.rank()][1].toLowerCase()}`; } }
  page() {
    const K = Object.keys(SIG).filter(k => !this.off(k) || this.sv.done[k]), nm = id => id === 'cat' ? 'The ginger cat' : id.startsWith('p:') ? PEOPLE[id.slice(2)].name : byKey[id.slice(2)]?.n || LIFE[id.slice(2)].n, wh = id => id === 'cat' ? 'Cat lane' : id.startsWith('p:') ? PLACES[PEOPLE[id.slice(2)].at]?.en || 'On the lorry' : (h => { if (!h) return `Upstairs somewhere: ${(EN[id.slice(2)] || '').toLowerCase()}`; const l = this.locR(h.R), k = id.slice(2); return l.hub ? `Yeguang City, ${l.no}` : cap(this.nameOf(h.R)); })(this.homes[id.slice(2)]);
    const cards = this.act.map(q => { const s = q.def.steps[q.i], on = q === this.track; return `<li class="${on ? 'on' : ''}"><b>${esc(q.def.t)}</b><span>${esc(q.g.n || q.name || '')}</span><p>${esc(s ? s.txt : 'Go back and tell them')}${this.state(q) ? ` (${esc(this.state(q))})` : ''}</p><div><button data-q="${esc(q.id)}" data-a="follow">${on ? 'Following' : 'Follow'}</button><button data-q="${esc(q.id)}" data-a="drop">Drop</button></div></li>`; }).join('');
    const nx = RANK[this.rank() + 1], m = K.filter(k => this.sv.done[k]).length; $('jobs').innerHTML = `${cards ? `<ul class="now">${cards}</ul>` : '<p>Nothing on at the moment. Talk to anybody: people behind counters, at tables, waiting for the bus, walking past. They all need something.</p>'}${this.talePage(nm, esc)}${this.turnPage(nm, esc)}<h3>People with a job for you: ${m} of ${K.length}</h3>${nx ? `<p>${nx[0] - this.sv.n} more job${nx[0] - this.sv.n === 1 ? '' : 's'} until you're "${esc(nx[1])}".</p>` : ''}<ul>${K.map(k => `<li class="${this.sv.done[k] ? '' : 'no'}">${esc(nm(k))}<i>${esc(this.sv.done[k] ? SIG[k].t : wh(k))}</i></li>`).join('')}</ul>`;
  }
}

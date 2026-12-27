// Night shifts on the ambulance. A medic stands beside it at the hospital, short of a driver. You go where the dispatcher sends you, they do their work in the back, and how you drive
// and what you say to whoever's lying there decide how it ends. The next time you work, you hear what became of them. Words: shifttext.js. The van: ambul.js.
import { THREE, GB, clamp, damp, angDiff, col } from './core.js';
import { CITY } from './where.js';
import { streetAt, VR, HR, isMarket, heightAt, kerbAt, solidsNear, bars } from './plan.js';
import { Actor } from './actors.js';
import { act, base } from './acts.js';
import { open } from './guns.js';
import { LIVERY } from './ambul.js';
import { SHIFT, DRIVE } from './shifttext.js';
import { note } from './echoes.js';

const { sin, cos, abs, min, max, random, hypot: hyp, atan2 } = Math, PI = Math.PI, pick = a => a[random() * a.length | 0], $ = id => document.getElementById(id);
const gy = (x, z) => max(0, heightAt(x, z)) + kerbAt(x, z), M = SHIFT.medic, N = 4, GOOD = 50, DISP = { taipei: 'Dispatcher Chou', seoul: 'Dispatcher Min', shanghai: 'Dispatcher Jin' }[CITY];
/** where the ambulance stands: [x, z] near which, on a road that runs east and west */
const BAY = { taipei: [50, -176], seoul: [82, -180], shanghai: [54, 13] }[CITY];
/** curbs: [x, z in the road, x, z on the sidewalk, which way the traffic on that side goes] */
const KERB = []; for (const h of HR) for (let i = 0; i < VR.length - 1; i++) for (const s of [-1, 1]) for (const f of [.35, .65]) { const a = VR[i], b = VR[i + 1], x = a.c + (b.c - a.c) * f; if (h.on && !h.on.some(q => x > q[0] + 12 && x < q[1] - 12)) continue; if (VR.some(v => abs(v.c - x) < v.w / 2 + 9)) continue; const z = h.c + s * (h.w / 2 - 1.35); if (!isMarket(x, z)) KERB.push([x, z, x, h.c + s * (h.w / 2 + 1.7), s * PI / 2]); }
const roomy = (x, z, m) => !solidsNear(x, z).some(s => s.h > .1 && bars(s, 0) && x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m);
const fits = k => { for (let o = -3; o <= 3; o += 1) if (!roomy(k[0] + o, k[1], 1)) return false; return roomy(k[2], k[3], .45) && open(k[2], k[3], .4); };

export class Shift {
  /** c: S ui snd scene cam mats walk rider drive jobs traffic law knocks world save money inp pad() voices() record() */
  constructor(c) {
    Object.assign(this, c); this.on = null; this.want = 0; this.t = 0; this.fake = { id: 'shift', D: { med0: 'road' }, G: [], riv: [] }; this.stuff = []; this.hits = 0;
    const L = KERB.filter(k => hyp(k[0] - BAY[0], k[1] - BAY[1]) < 120).sort((a, b) => hyp(a[0] - BAY[0], a[1] - BAY[1]) - hyp(b[0] - BAY[0], b[1] - BAY[1])); this.bay = L.find(k => fits(k) && fits([k[0], k[1], k[2] - 4.2, k[3]])) || L[0] || KERB[0]; const [x, z, mx, mz, h] = this.bay; this.at = [x, z, h]; this.stand = [mx, mz];
    this.runs.shift = this; this.join(this.runs); { const K = this.knocks, calm = K.calm.bind(K), hit = K.hit.bind(K); K.calm = () => !this.on && calm(); K.hit = (p, me, into) => { hit(p, me, into); if (me.me && !me.foot) this.struck(); }; } this.hud(); addEventListener('keydown', e => this.key(e), true);
  }
  get rec() { const r = (this.S.runs ||= {}); return r.shift ||= { n: 0 }; }
  get mine() { const r = this.rec; return (r.c ||= {})[CITY] ||= { n: 0, part: 0, seen: [], old: [] }; }
  get live() { return !!this.on || !!this.want; }
  /** they work nights. By day they'll tell you when to come back */
  get day() { return this.env.hour > 30.6 && this.env.hour < 40.9; }
  /** nobody waits behind a food stall: its umbrella would hide them */
  clear(k) { return !this.street.list.some(R => { const q = R.rect; return q && k[2] > q[0] - 4.5 && k[2] < q[2] + 4.5 && k[3] > q[1] - 4.5 && k[3] < q[3] + 4.5; }); }
  /** somebody in the road. Nobody sends the police after an ambulance, but the medic saw it, and there's only so much of it they'll sit through */
  struck() {
    const o = this.on; if (!o || this.drive.V !== this.V || o.hitT > this.t) return; o.hitT = this.t + 2; o.hits = (o.hits || 0) + 1; if (o.st === 'ride') o.c -= 5 * o.C.c[2]; if (o.hits > 5) { this.over(o.st === 'ride' ? 'Stop. Stop the van. I\'ll get them there myself. I came out here to pick people up, not to make more of them.' : 'No. That\'s enough. You\'re going to kill somebody. Give me the keys.'); return; }
    o.bt = this.t + 6; this.say(pick(['You hit somebody! ...They\'re getting up. Watch the road!', 'There are people out there! Look where you\'re going!', 'Was that a person? ...They\'re moving. Slow down, please.']), 4400);
  }
  /** the same places in the game that ask about races and fares ask about this */
  join(R) {
    const me = this, was = (k, f) => { const o = R[k].bind(R); R[k] = (...a) => f(o, ...a); }; let q = R.on; Object.defineProperty(R, 'on', { configurable: true, get: () => q || (me.on && !me.inn ? me.fake : null), set: v => { q = v; } }); const hue = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(R), 'hue').get; Object.defineProperty(R, 'hue', { configurable: true, get: () => me.live ? LIVERY.broad : hue.call(R) });
    was('action', o => me.live ? me.action() : me.action() || o()); was('text', (o, a) => a.r === 'shift' ? me.text(a) : o(a)); was('do', (o, a) => a.r === 'shift' ? me.do(a) : o(a)); was('goal', o => me.live ? me.goal() : o()); was('card', (o, l) => me.live ? me.card() : o(l)); was('startT', (o, id) => id === 'shift' ? { x: me.stand[0], z: me.stand[1], name: M.n } : o(id)); was('reset', o => { me.reset(); o(); });
    was('list', o => [...o(), { id: 'shift', n: 'The night ambulance', zh: '', c: LIVERY.broad, who: me.day ? `${me.mine.n ? M.n : 'A paramedic'}, after dark` : me.mine.n ? `${M.n}, ${me.mine.n} ${me.mine.n === 1 ? 'shift' : 'shifts'} so far` : 'A paramedic with nobody to drive', at: me.stand, where: streetAt(...me.stand).en, t: '', m: -1, w: !!me.mine.n }]);
    was('step', (o, dt, p) => { me.inn = 1; o(dt, p); me.inn = 0; me.step(dt, p); });
  }
  // ================= the medic at the hospital =================
  busy() { return this.runs.on || this.runs.want || this.jobs.fighting || this.law.heat; }
  medic() { const c = this.cam.position, [x, z] = this.stand, d = hyp(x - c.x, z - c.z), a = this.man; if (a) { if (d > 85 && !this.live) { a.off(); this.man = null; this.lampOff(); } return a; } if (d > 78 && !this.live) return null; const m = this.man = new Actor(this.scene, M.look, x, z, atan2(this.at[0] - x, this.at[1] - z)); m.y0 = m.yaw; m.q = [x, z]; this.lamp(); this.van(); return m; }
  van() { const D = this.drive, V = this.V, [x, z, h] = this.at; if (V && !V.dead && !V.gone && D.list.includes(V)) { if (this.live || V === D.V || hyp(V.x - x, V.z - z) < 14) return V; V.at = null; V.job = 0; } const N1 = this.V = D.add('ambul', '#eef0f0', x, z, h); N1.at = [x, z, h]; N1.mine = 1; N1.px = 1; /* that seat is the medic's */ N1.siren = 0; return N1; }
  /** a lit post, so that you can see it from the end of the street */
  lamp() {
    if (this.post) return; const [x, z] = this.stand, g = new GB(), K = col('#23262c'), R = col(LIVERY.broad), X = x + 1.7; g.cube(0, .1, 0, .7, .2, .34, K); g.cube(0, 1.35, 0, .62, 2.3, .2, col('#e8ecee'), .12); for (const s of [-1, 1]) { g.cube(0, 1.98, s * .105, .56, .56, .012, R, 1.7); g.cube(0, 1.98, s * .113, .4, .12, .01, col('#ffffff'), 2.6); g.cube(0, 1.98, s * .113, .12, .4, .01, col('#ffffff'), 2.6); } this.pg = g.build(); const G = this.post = new THREE.Group(), y = gy(X, z); G.add(new THREE.Mesh(this.pg, this.mats.c)); G.position.set(X, y, z); G.rotation.y = this.at[2] > 0 ? PI : 0;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const k = cv.getContext('2d'); if (k) { k.fillStyle = '#eef2f4'; k.fillRect(0, 0, 256, 512); k.fillStyle = LIVERY.broad; k.textAlign = 'center'; k.textBaseline = 'middle'; const w = [...LIVERY.word.split(' ')[0]], h = w.length > 2 ? 108 : 150; k.font = `900 ${h}px NS, "Noto Sans CJK TC", sans-serif`; w.forEach((c, i) => k.fillText(c, 128, 96 + i * h * 1.06)); k.font = '800 44px GR, sans-serif'; k.fillText('Emergency', 128, 462); } const t = this.ptx = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; for (const s of [0, 1]) { const m = new THREE.Mesh(this.pp ||= new THREE.PlaneGeometry(.56, 1.12), this.pm ||= new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(0, 1.02, s ? .104 : -.104); m.rotation.y = s ? 0 : PI; G.add(m); } this.scene.add(G);
  }
  lampOff() { if (!this.post) return; this.scene.remove(this.post); this.pg.dispose(); this.ptx.dispose(); this.pm.dispose(); this.pm = null; this.post = null; }
  action() {
    if (this.on) return null; const f = this.walk.foot, a = this.man; if (!this.S.foot || !a || f.room && !f.room.street || this.busy()) return null; return hyp(a.x - f.x, a.z - f.z) < 2.2 && abs(a.y - (f.y || 0)) < 1.6 ? { id: 'run', r: 'shift', x: a.x, z: a.z, d: 1 } : null;
  }
  text() { return `Talk to ${this.mine.n ? M.n : M.n.startsWith('Dr.') ? 'the doctor' : 'the paramedic'}`; }
  P(who, a, look) { this.known(who, look || a?.m?.look); return { name: who, zh: '', x: a.x, z: a.z, y: a.y + 1.5 * (a.h || 1), a }; }
  /** their voice goes with their face, and it comes from the back of the van, not down a phone */
  known(n, look) {
    const v = this.voices?.(); if (!v) return; if (look) v.like(n, n, look); if (v.amb) return; v.amb = 1; const b = v.beside, m = v.named, mine = n => { const o = this.on; return n === M.n ? this.man : !o?.C ? null : n === o.C.n ? o.a : n === o.C.by?.[0] ? o.b : null; };
    v.beside = n => b?.(n) || !!this.on && (n === M.n || n === this.on.C?.n || n === this.on.C?.by?.[0]); v.named = n => { const a = this.live || this.man ? mine(n) : null; return a ? a.hid ? null : a.m : m?.(n); };
  }
  do() {
    const a = this.man, J = this.jobs, me = this.mine, P = this.P(me.n ? M.n : M.n.startsWith('Dr.') ? 'The doctor' : 'The paramedic', a, M.look), again = () => { J.look?.(P); J.choose(P, me.n ? M.again : M.hi, [[M.yes, () => this.accept()], ['Not tonight', () => { if (!me.n) this.ui.toast(P.name, M.bye, 4200); }]]); }; act(a.m, 'wave', { T: 1 }); this.known(P.name, M.look); J.look?.(P); if (this.want) { J.choose(P, 'It\'s right behind you. Get in.', [['Okay', null], ['I changed my mind', () => this.cancel()]]); return; } if (this.day) { if (this.night) this.night.dusk(P, M.off); else J.talk(P, [M.off], () => { }); return; }
    const old = me.old.splice(0, 2).map(([i, ok]) => SHIFT.calls[i]?.later[ok ? 0 : 1]).filter(Boolean); if (old.length) { this.save(); J.talk(P, old, again); } else again();
  }
  accept() { this.want = 1; const V = this.van(), D = this.drive, [x, z, h] = this.at; if (V !== D.V && hyp(V.x - x, V.z - z) > 3) V.put(x, z, h); V.hp = V.q.hp; V.job = 1; this.ui.toast(M.n, 'Driver\'s side. It starts when you\'re in.', 4200); }
  cancel(say) { this.want = 0; if (this.V) this.V.job = 0; if (say) this.ui.pop(say); }
  /** in a moment, if the shift is still on: counted in the game's own time, so that it waits while you do */
  soon(t, f) { this.on?.due.push([t, f]); }
  // ================= a shift =================
  say(t, ms = 4600) { this.known(M.n, M.look); this.ui.toast(M.n, t, ms); }
  begin() {
    this.want = 0; const me = this.mine; this.on = { due: [], st: 'in', t: 0, n: 0, sum: 0, good: 0, out: 0, wait: 3 }; this.seat(1); this.show(this.man, 0); this.say(me.n ? pick(DRIVE.got) : M.in, 5600); this.on.wait = me.n ? 4 : 7; this.on.part = SHIFT.story[me.part] || null; document.body.classList.add('amb');
  }
  /** the medic, or whoever gets in the front */
  seat(on, look = M.look) { const V = this.V; if (this.sitter) { V.body.remove(this.sitter); this.sitter.geometry.dispose(); V.men = (V.men || []).filter(q => q !== this.sitter); if (!V.men.length) V.men = null; this.sitter = null; } if (on) this.sitter = this.drive.man(V, look, 1); }
  /** the next call: somebody who hasn't been heard yet, on a curb that isn't too near */
  call() {
    const o = this.on, me = this.mine, all = SHIFT.calls.map((_, i) => i); let L = all.filter(i => !me.seen.includes(i)); if (!L.length) { me.seen = me.seen.slice(-3); L = all.filter(i => !me.seen.includes(i)); } const i = this.only ?? pick(L), C = o.C = SHIFT.calls[i]; me.seen.push(i); o.i = i; o.n++; const [bx, bz] = this.at, w = this.rider, K = KERB.filter(k => { const b = hyp(k[0] - bx, k[1] - bz); return b > 150 && b < 400 && hyp(k[0] - w.x, k[1] - w.z) > 90 && fits(k) && this.clear(k); });
    const k = pick(K.length ? K : KERB.filter(k => hyp(k[0] - bx, k[1] - bz) > 110)); o.k = k; o.to = { x: k[0], z: k[1], name: C.n === C.n.replace(/^An? /, '') ? C.n : 'Your patient' }; const st = streetAt(k[0], k[1]).en; this.snd.msg?.(); this.ui.toast(DISP, C.call.replace('{st}', st), 7600); this.soon(5.2, () => { if (o.st === 'out') this.say(pick(DRIVE.got), 2600); }); this.V.siren = .5; o.st = 'out'; o.t = 0; o.slow = 0;
    // whoever is waiting there
    const a = o.a = new Actor(this.scene, C.look, k[2], k[3], atan2(k[0] - k[2], k[1] - k[3])); a.y0 = a.yaw; if (C.lie) { a.down = 1; a.fixY = true; } else base(a.m, 'thold'); if (C.by) { const s = open(k[2] + 1.5, k[3], .3) ? 1.5 : -1.5, b = o.b = new Actor(this.scene, C.by[1], k[2] + s, k[3] + .2, 0); b.yaw = b.y0 = atan2(-s, -.2); } this.lay();
  }
  /** on the ground, or on the stretcher: on their back, their head away from where they face */
  lay() { const a = this.on?.a; if (!a?.down) return; const m = a.m; m.walk(.02); if (!a.lain) { a.lain = 1; base(m, 'back1'); } const s = this.bed && a.bed ? .74 : .1, f = 1.7 * a.h - .88; /* the head stays on the pillow, however tall they are */ m.position.set(a.x + sin(a.yaw) * f, a.y + s, a.z + cos(a.yaw) * f); m.rotation.set(-1.52, a.yaw, 0, 'YXZ'); }
  show(a, on) { a.hid = on ? 0 : 1; a.m.visible = !!on; }
  goal() {
    if (this.want) { const V = this.V, [x, z] = V.side(1, .7); return { x, z, name: 'The ambulance', tight: 1 }; } const o = this.on; if (!o) return null; const V = this.V; if (this.drive.V !== V) { const [x, z] = V.side(1, .7); return { x, z, name: 'The ambulance', tight: 1 }; } if (o.st === 'out' || o.st === 'scene') return o.to; if (o.st === 'ride' || o.st === 'drop' || o.st === 'back') return { x: this.at[0], z: this.at[1], name: 'The hospital' }; return null;
  }
  card() {
    const o = this.on, T = this.goal(), w = this.S.foot ? this.walk.foot : this.rider, m = T ? Math.round(hyp(T.x - w.x, T.z - w.z) / 5) * 5 : 0, inn = this.drive.V === this.V; let step = 'Get into the ambulance', where = T ? `${m} m` : '', note = this.want ? 'Talk again to call it off' : 'Get out to end the shift'; if (o && inn) { const S = { in: ['Wait for a call', ''], wait: ['Wait for the next call', ''], back: ['Go back to the hospital', `${m} m`], out: [`Get to ${o.C?.n.startsWith('A ') || o.C?.n.startsWith('An ') ? 'the patient' : o.C?.n}`, `Call ${o.n} of ${N}, ${m} m`], scene: ['Stay there', ''], ride: [`Take ${o.C?.n.startsWith('A ') || o.C?.n.startsWith('An ') ? 'the patient' : o.C?.n} to the hospital`, `${m} m`], drop: ['Stay there', ''] }[o.st]; if (S) [step, where] = S; }
    return { c: LIVERY.broad, icon: '+', step, zh: '', dish: 'The night ambulance', where, note };
  }
  // ================= at the curb =================
  arrive() { const o = this.on, V = this.V, D = this.drive; o.st = 'scene'; o.t = 0; o.go = 0; D.lock = true; this.rider.v = 0; V.siren = 0; this.seat(0); const a = this.man, s = this.near(V, o.a), [x, z] = V.side(s, .7); a.path = null; a.x = x; a.z = z; a.y = gy(x, z); a.face = null; this.show(a, 1); act(a.m, 'swing', { T: .3 }); this.snd.thud?.(.35); const e = this.spotBy(o.a, a); a.go([[x, z], e], 2.7); a.onEnd = () => { a.onEnd = null; a.face = atan2(o.a.x - a.x, o.a.z - a.z); if (o.C.lie) base(a.m, 'aid'); else act(a.m, 'yes'); this.soon(o.C.lie ? 1.3 : .5, () => this.meet()); }; }
  near(V, a) { return (a.x - V.x) * cos(V.h) - (a.z - V.z) * sin(V.h) > 0 ? 1 : -1; }
  spotBy(p, a) { const d = hyp(a.x - p.x, a.z - p.z) || 1, r = p.down ? 1 : .9; for (const t of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const h = atan2(a.x - p.x, a.z - p.z) + t, x = p.x + sin(h) * min(r, d), z = p.z + cos(h) * min(r, d); if (open(x, z, .28)) return [x, z]; } return [p.x + (a.x - p.x) / d * r, p.z + (a.z - p.z) / d * r]; }
  who(w) { const o = this.on, C = o.C; return w === 'M' ? [M.n, this.man, M.look] : w === 'B' && C.by ? [C.by[0], o.b, C.by[1]] : [C.n, o.a, C.look]; }
  /** everybody says what they've got to say, and then there's something to settle */
  meet() {
    const o = this.on, C = o.C, J = this.jobs, L = [...C.see], P = n => { const [w, a, l] = n === M.n ? this.who('M') : C.by && n === C.by[0] ? this.who('B') : this.who(); return { ...this.P(w, a, l), ...(a.down ? { y: a.y + .75, x: a.x, z: a.z } : {}) }; }; const next = () => { if (this.on !== o) return; const l = L.shift(); if (l) { const p = P(l[0]); J.look?.(p); J.talk(p, [l[1]], next); return; } const p = P(M.n); J.look?.(p); const [q, ...O] = C.q; J.choose(p, q, O.map((x, i) => [x[0], () => this.settle(i)])); }; next();
  }
  settle(i) { const o = this.on, C = o.C, q = C.q[i + 1]; o.pick = i; o.c = clamp(C.c[0] + q[1], 20, 96); o.with = !!o.b && (C.rides === 'R' || C.rides === 'r' && !i); o.dt = q[1]; o.calm = q[1] > 0 ? 9 : -6; const [n, a, l] = this.who(C.says['q' + i]); this.known(n, l); this.ui.toast(n, q[2], 5600); act(this.walk.foot.m, 'yes'); this.load(); }
  /** the way round to the back doors */
  rear(d = 1.4) { const V = this.V, L = V.l / 2 + d; return [V.x - sin(V.h) * L, V.z - cos(V.h) * L]; }
  load() {
    const o = this.on, a = o.a, m = this.man, V = this.V, r = this.rear(1.7), s = this.near(V, a), c = V.side(s, .9, -V.l / 2 - 1.7); this.doors(1); o.go = 1; o.t = 0; if (a.down) { this.stretcher(a); a.yaw = atan2(a.x - c[0], a.z - c[1]); a.bed = 1; base(m.m, 'push'); m.path = null; o.path = [[a.x, a.z], c, r]; o.s = 0; } else { base(a.m, null); a.go([[a.x, a.z], c, r], 1.5); m.go([[m.x, m.z], [c[0] + .8, c[1]], [r[0] + .8, r[1]]], 1.45); base(m.m, null); }
    if (o.with) { const f = o.b; base(f.m, null); const front = o.pick === 0 && /up front/i.test(o.C.q[1][0]); f.front = front; f.go(front ? [[f.x, f.z], V.side(-1, .6)] : [[f.x, f.z], [c[0] - .7, c[1]], [r[0] - .6, r[1]]], 1.7); }
  }
  /** two doors at the back that stand open, and the light inside */
  doors(on) {
    if (this.bd) { this.bd.parent?.remove(this.bd); if (!on) this.bd = null; } if (!on) return; const V = this.V; this.bg ||= (() => { const g = new GB(), W = col('#eef0f0'); g.cube(0, 1.62, -2.66, 1.5, 1.4, .02, col('#dfeaf0'), .9); g.cube(0, 1.0, -2.7, 1.5, .06, .1, col('#3a3e44')); for (const s of [-1, 1]) { g.cube(s * .62, 1.5, -2.69, .2, .9, .03, col('#8fa0ac'), .3); const h = s * .8; g.geo(new THREE.BoxGeometry(.05, 1.42, .76).translate(0, 0, -.38), new THREE.Matrix4().makeRotationY(-s * .25).setPosition(h, 1.66, -2.68), W); g.geo(new THREE.BoxGeometry(.06, .46, .5).translate(0, .2, -.38), new THREE.Matrix4().makeRotationY(-s * .25).setPosition(h, 1.66, -2.68), col('#0d1218')); g.geo(new THREE.BoxGeometry(.062, .2, .7).translate(0, -.55, -.38), new THREE.Matrix4().makeRotationY(-s * .25).setPosition(h, 1.66, -2.68), col(LIVERY.broad), .2); } return g.build(); })(); const m = this.bd ||= new THREE.Mesh(this.bg, this.mats.c); V.body.add(m); this.snd.thud?.(.3);
  }
  stretcher(a) {
    if (!this.bed) { const g = new GB(), F = col('#b9c0c4'), D = col('#23262c'); g.cube(0, .66, 0, .6, .07, 1.95, D); g.cube(0, .72, 0, .56, .07, 1.9, col('#e8ecee')); g.cube(0, .8, -.72, .44, .09, .34, col('#f4f6f6')); g.cube(0, .87, .42, .6, .3, 1.02, col(LIVERY.broad)); g.cube(0, .93, -.05, .61, .05, .09, col('#f0f2f0')); for (const s of [-1, 1]) { g.limb([s * .3, .8, -.9], [s * .3, .8, .9], .014, .014, F, 0, [0, 1], 5); for (const z of [-.75, .75]) { g.limb([s * .27, .64, z], [s * .24, .1, z * .9], .017, .017, F, 0, [0, 1], 5); g.cube(s * .24, .07, z * .9, .04, .13, .13, D); } g.limb([s * .27, .6, -.7], [s * .24, .14, .62], .012, .012, F, 0, [0, 1], 4); } this.bed = new THREE.Mesh(g.build(), this.mats.c); this.scene.add(this.bed); } this.bed.visible = true; act(this.man.m, 'pick', { T: .7 }); this.snd.thud?.(.25);
  }
  /** a stretcher rolls along o.path with the medic behind it. Returns 1 when it's there */
  roll(dt, v = 1.75) {
    const o = this.on, P = o.path, a = o.a, m = this.man; let i = o.pi || 1; const q = P[i]; if (!q) return 1; const dx = q[0] - a.x, dz = q[1] - a.z, L = hyp(dx, dz), h = atan2(dx, dz); a.yaw += angDiff(a.yaw, h + PI) * min(1, dt * 4); o.v = damp(o.v || 0, v, 3, dt); const k = min(L, o.v * dt); if (L > .01) { a.x += dx / L * k; a.z += dz / L * k; } if (L < .06) o.pi = i + 1; a.y = damp(a.y, gy(a.x, a.z), 10, dt);
    const s = sin(a.yaw), c = cos(a.yaw); this.bed.position.set(a.x, a.y, a.z); this.bed.rotation.y = a.yaw; m.x = damp(m.x, a.x + s * 1.35, 9, dt); m.z = damp(m.z, a.z + c * 1.35, 9, dt); m.yaw += angDiff(m.yaw, a.yaw + PI) * min(1, dt * 8); m.y = gy(m.x, m.z); m.v = 1; m.put(); m.m.walk(.6); this.lay(); return !P[o.pi || 1];
  }
  away() {
    const o = this.on, C = o.C, V = this.V; this.doors(0); this.snd.thud?.(.5); if (this.bed) this.bed.visible = false; this.show(o.a, 0); this.show(this.man, 0); if (o.b && o.with) { this.show(o.b, 0); if (o.b.front) this.seat(1, C.by[1]); } else if (o.b) this.leave(o.b); o.b = o.with ? o.b : null; this.drive.lock = false; V.siren = .5; o.st = 'ride'; o.t = 0; o.ask = 3.6; o.r = 0; o.ou = V.ouch || 0; o.h0 = undefined; o.g = 0; o.sh0 = 1; o.low = 0; o.slow = 0; o.bt = 0; this.say(C.go, 6800); this.bar(1);
  }
  leave(a) { a.path = null; base(a.m, null); this.stuff.push({ a, t: 0 }); act(a.m, 'wave', { T: 1.2 }); }
  // ================= on the way =================
  /** what they say, and what you could say to it */
  prompt() {
    const o = this.on, r = o.C.ride[o.r]; if (!r) { o.ask = 1e9; return; } const [n, , l] = this.who(o.C.says[o.r + 'a']); this.known(n, l); this.ui.toast(n, r[0], 8800); const good = random() < .5 ? 0 : 1; o.q = { r, t: 9.5, good, at: this.t, L: good ? [r[3], r[1]] : [r[1], r[3]] }; this.ask(o.q.L);
  }
  answer(i) {
    const o = this.on, q = o?.q; if (!q || this.world.frozen || this.t - q.at < .35) return; o.q = null; this.ask(null); const ok = i === q.good, k = o.r + (ok ? 'g' : 'p'), [n, , l] = this.who(o.C.says[k]); act(this.walk.foot.m, 'say1'); this.known(n, l); this.soon(.9, () => { if (o.st === 'ride') this.ui.toast(n, q.r[ok ? 2 : 4], 6400); }); o.c = clamp(o.c + (ok ? 7 : -4), 0, 100); o.calm = ok ? 12 : -9; o.r++; o.ask = 7.6; this.snd.tick?.(); this.flash(ok);
  }
  ride(dt) {
    const o = this.on, C = o.C, w = this.rider, V = this.V, D = DRIVE; o.t += dt; const [, rate, soft] = C.c; o.calm = o.calm > 0 ? max(0, o.calm - dt) : min(0, (o.calm || 0) + dt); const k = o.calm > 0 ? .4 : o.calm < 0 ? 1.45 : 1; o.c -= rate * 1.3 * k * dt;
    // the way you drive: into things, round corners too fast, over people's feet
    if ((V.ouch || 0) > (o.ou || 0)) { o.ou = V.ouch; const into = clamp((w.shake || 0) * 16, 3, 12); o.c -= into * .55 * soft; this.rough('bump'); } if (abs(o.sh0 || 0) < .16 && (w.shake || 0) > .2 && !(o.bt > this.t)) { o.c -= 1.8 * soft; this.rough('bump'); } o.sh0 = w.shake || 0; const g = abs(angDiff(o.h0 ?? w.h, w.h)) / max(dt, .004) * abs(w.v); o.h0 = w.h; o.g = damp(o.g || 0, min(g, 24), 6, dt); if (o.g > 11) { o.c -= (o.g - 11) * .28 * soft * dt; if (o.g > 14.5) this.rough('turn'); }
    if (abs(w.v) < 2.5) o.slow = (o.slow || 0) + dt; else o.slow = max(0, (o.slow || 0) - dt * 2); if (o.slow > 7 && !o.q) { o.slow = -8; this.say(pick(D.slow), 3000); }
    if (o.c < 32 && !o.low) { o.low = 1; this.say(pick(D.low), 3400); } o.c = max(4, o.c);
    if (o.q) { if ((o.q.t -= dt) <= 0) { o.q = null; this.ask(null); o.c -= 4; o.calm = -6; o.r++; o.ask = 5.5; this.say(D.quiet, 3600); } else this.fuse?.style.setProperty('--k', (o.q.t / 9.5).toFixed(3)); } else if ((o.ask -= dt) <= 0 && hyp(w.x - this.at[0], w.z - this.at[1]) > 34) this.prompt(); this.bar(1);
  }
  rough(k) { const o = this.on; if (o.bt > this.t) return; o.bt = this.t + 4.2; if (o.q && o.q.t > 6.5) return; this.say(pick(DRIVE[k]), 2400); this.flash(0); }
  // ================= back at the hospital =================
  drop() {
    const o = this.on, V = this.V, a = o.a, m = this.man; o.st = 'drop'; o.t = 0; o.q = null; this.ask(null); this.bar(0); this.drive.lock = true; this.rider.v = 0; V.siren = 0; this.seat(0); this.doors(1); const r = this.rear(1.6), [x, z] = this.stand, e = [x + (r[0] > x ? -1 : 1) * 3.4, z + sin(this.at[2]) * 1.2]; a.x = r[0]; a.z = r[1]; a.y = gy(...r); this.show(a, 1); this.show(m, 1); m.path = null; o.pi = 0; o.v = 0; const over = [r[0], z]; if (a.down) { this.bed.visible = true; a.yaw = atan2(-(over[0] - r[0]), -(over[1] - r[1])); o.path = [r, over, e]; m.x = r[0]; m.z = r[1]; base(m.m, 'push'); this.lay(); } else { a.go([r, over, e], 1.5); m.x = r[0] + .7; m.z = r[1]; base(m.m, null); m.go([[m.x, m.z], [over[0] + .7, over[1]], [e[0] + .7, e[1]]], 1.5); } if (o.b) { this.show(o.b, 1); [o.b.x, o.b.z] = [r[0] - .7, r[1]]; o.b.path = null; o.b.go([[o.b.x, o.b.z], [over[0] - .7, over[1]], [e[0] - .7, e[1]]], 1.6); }
  }
  /** they've been taken in */
  done() {
    const o = this.on, C = o.C, ok = o.c >= GOOD, me = this.mine; if (this.bed) this.bed.visible = false; o.a.off(); o.a = null; if (o.b) { o.b.off(); o.b = null; } this.doors(0); o.good += ok ? 1 : 0; me.old.push([o.i, ok ? 1 : 0]); note(this.S, 'c' + o.i, ok ? 0 : 1); if (me.old.length > 6) me.old.shift(); const p = Math.round((140 + o.c * 2.4) / 10) * 10; o.sum += p; this.S.money += p; this.snd.cash?.(); this.ui.pop(`+${this.money(p)}`); this.say(ok ? C.ok : C.bad, 8200); if (ok && o.c > 72) this.soon(8.6, () => this.say(pick(DRIVE.nice), 3000)); this.record?.()?.add?.('help', 1); const m = this.man; base(m.m, null); m.path = null; m.go([[m.x, m.z], this.V.side(this.near(this.V, m), .65)], 2.1); o.st = 'back2'; o.t = 0; this.save();
  }
  over(why) {
    const o = this.on; if (!o) return; this.on = null; this.drive.lock = false; this.ask(null); this.bar(0); this.doors(0); const V = this.V; if (V) { V.siren = 0; if (this.sitter) this.seat(0); V.job = 0; } if (this.bed) this.bed.visible = false; for (const a of [o.a, o.b]) if (a) a.off(); document.body.classList.remove('amb'); const m = this.man; if (m) { m.path = null; m.onEnd = null; base(m.m, null); [m.x, m.z] = m.q; m.yaw = m.y0; m.y = gy(m.x, m.z); m.face = null; this.show(m, 1); }
    if (why) this.say(why, 6400); else { const me = this.mine; me.n++; this.rec.n++; this.say(M.end, 6400); this.walk.did?.('run:shift'); setTimeout(() => this.ui.pop(`${o.good} of ${o.n} went well. ${this.money(o.sum)} tonight`), 1800); } this.save();
  }
  reset() { if (this.on) { const s = this.say; this.say = () => { }; this.over('x'); this.say = s; } this.want = 0; for (const q of this.stuff) q.a.off(); this.stuff = []; this.man?.off(); this.man = null; this.V = null; this.lampOff(); }
  // ================= each frame =================
  step(dt, playing) {
    this.t += dt; const S = this.S, D = this.drive, live = playing && S.mode === 'ride' && !this.world.frozen; if ((this.tt = (this.tt || 0) - dt) < 0) { this.tt = .4; if (S.mode !== 'title') this.medic(); } const m = this.man, c = this.cam.position, w = S.foot ? this.walk.foot : this.rider; if (S.mode === 'title') { if (this.live) this.reset(); return; }
    if (m && !this.on) { m.m.visible = hyp(m.x - c.x, m.z - c.z) < 70; m.face = hyp(m.x - w.x, m.z - w.z) < 9 && S.foot ? atan2(w.x - m.x, w.z - m.z) : m.y0; if (!this.world.frozen) m.step(dt); if (live && S.foot && !this.hey && !this.want && !this.day && hyp(m.x - w.x, m.z - w.z) < 8 && !this.busy()) { this.hey = 1; act(m.m, 'wave', { T: 1.4 }); const n = this.mine.n ? M.n : M.n.startsWith('Dr.') ? 'The doctor' : 'The paramedic'; this.known(n, M.look); this.ui.toast(n, this.mine.n ? 'Hey. I could use you tonight.' : 'Excuse me! Can you drive?', 3600); } } if (this.post) this.post.visible = hyp(this.post.position.x - c.x, this.post.position.z - c.z) < 90;
    for (const q of [...this.stuff]) { q.t += dt; if (q.t > 1.6 && !q.go) { q.go = 1; const s = random() < .5 ? 1 : -1; q.a.go([[q.a.x, q.a.z], [q.a.x + s * 26, q.a.z]], 1.4); } q.a.step(dt); if (q.t > 6 && hyp(q.a.x - c.x, q.a.z - c.z) > 40 || q.go && !q.a.path) { q.a.off(); this.stuff.splice(this.stuff.indexOf(q), 1); } }
    const V = this.V; if (this.want) { if (!V || V.dead || V.gone) { this.cancel('The ambulance is a wreck'); return; } if (hyp(w.x - V.x, w.z - V.z) > 90) { this.cancel('You left. Come back any time'); return; } if (live && D.V === V && !D.seq && !V.guest) this.begin(); return; }
    const o = this.on; if (!o) return; if (V.dead || V.gone) { this.over('Get out! Everybody out! ...We\'re all right. We\'re all right. They\'re sending another one.'); return; } if (this.law.heat) { this.over('What did you do? No. No, stop. I can\'t have the police behind this van. Get out. I\'ll find somebody else.'); return; } if (this.jobs.fighting) { this.over(o.st === 'ride' ? 'Not here. Not with somebody in the back. I\'ll take the wheel myself.' : 'I\'m not staying for this. Go.'); return; }
    if (!live) { if (o.a?.down) this.lay(); return; } const inn = D.V === V && !D.seq; if (!inn) { o.out += dt; if (o.out > 12) { this.over(o.st === 'ride' ? 'Another crew\'s taken them in. You don\'t walk away with somebody in the back. You just don\'t.' : 'All right. That\'s enough for tonight, then. Thanks for what you did.'); return; } if (o.out > 3 && !o.nag) { o.nag = 1; this.say(o.st === 'ride' ? 'Where are you going? There\'s somebody in here!' : 'Are you coming back?', 3400); } } else { o.out = 0; o.nag = 0; }
    for (const q of [...o.due]) if ((q[0] -= dt) < 0) { o.due.splice(o.due.indexOf(q), 1); q[1](); } o.t += o.st === 'ride' ? 0 : dt; for (const a of [o.a, o.b]) if (a && !a.hid) { a.m.visible = true; if (a.down) this.lay(); else a.step(dt); } const T = this.goal(), sp = abs(this.rider.v), d = T ? hyp(this.rider.x - T.x, this.rider.z - T.z) : 99, wh = o.st === 'out' || o.st === 'ride' || o.st === 'back'; this.runs.show(0, wh && T ? { x: T.x, z: T.z, y: gy(T.x, T.z), W: 6, stop: 1, h: 0 } : null, o.st !== 'out'); if (!inn) return;
    switch (o.st) {
      case 'in': case 'wait': if (o.part) this.tell(dt); else if ((o.wait -= dt) < 0) this.call(); break;
      case 'out': if (sp > 3) o.slow = max(0, o.slow - dt); else if (d > 30) o.slow += dt; if (o.slow > 8) { o.slow = -10; this.say(pick(DRIVE.slow), 3000); } if (d < 34 && !o.wv) { o.wv = 1; if (o.b) act(o.b.m, 'wave', { T: 1.8 }); } if (d < 9 && sp < 1.2) { o.wv = 0; this.arrive(); } break;
      case 'scene': m.step(dt); if (!o.go) { if (m.path && o.t > 8) { m.path = null; const f = m.onEnd; m.onEnd = null; f?.(); } break; } if (o.a.down ? this.roll(dt) : !o.a.path && !m.path || o.t > 14) { if (!o.b?.path || !o.with || o.t > 14) this.away(); } break;
      case 'ride': this.ride(dt); if (d < 9 && sp < 1.2) this.drop(); break;
      case 'drop': m.step(dt); if (o.a.down ? this.roll(dt) : !o.a.path || o.t > 12) this.done(); else if (o.t > 14) this.done(); break;
      case 'back2': m.step(dt); if (!m.path || o.t > 8) { this.show(m, 0); m.path = null; this.seat(1); this.snd.thud?.(.35); this.drive.lock = false; if (o.n >= N) { this.over(); return; } o.st = 'wait'; o.t = 0; o.wait = 10; o.part = o.told ? null : SHIFT.story[this.mine.part] && o.n === 1 ? SHIFT.story[this.mine.part] : null; } break;
    }
  }
  /** between two calls: a bit of the medic's own life. It isn't scored */
  tell(dt) {
    const o = this.on, p = o.part; if (!o.told && o.n < 1) { o.part = null; return; } if ((o.wait -= dt) > 0 && !o.tq) { if (o.wait > 2.5) return; this.say(p[0], 11000); o.told = 1; o.tq = 1; o.q0 = 7.5; return; } if (o.tq === 1) { if ((o.q0 -= dt) < 0) { o.tq = 2; o.q = { story: 1, at: this.t, t: 14 }; this.ask([p[1][0], p[2][0]]); } return; } if (o.tq === 2) { o.q.t -= dt; this.fuse?.style.setProperty('--k', (o.q.t / 14).toFixed(3)); if (o.q.t < 0) this.heard(-1); } else if ((o.q0 -= dt) < 0) { o.part = null; o.tq = 0; o.wait = 2; }
  }
  heard(i) { const o = this.on, p = o.part, me = this.mine; o.q = null; this.ask(null); o.tq = 3; o.q0 = 9; me.part++; this.save(); if (i < 0) { this.say('...Never mind. Watch the road.', 3000); o.q0 = 4; return; } act(this.walk.foot.m, 'say1'); this.soon(.8, () => this.say(p[i + 1][1], 9500)); }
  // ================= on the screen =================
  hud() {
    const e = this.el = document.createElement('div'); e.id = 'amb'; e.className = 'off'; e.innerHTML = '<div class="k"><b></b><u><i></i></u></div><div class="a"><button type="button"><kbd></kbd><span></span></button><button type="button"><kbd></kbd><span></span></button><s></s></div>'; document.body.append(e); this.bn = e.querySelector('.k b'); this.bi = e.querySelector('.k i'); this.bk = e.querySelector('.k'); this.fuse = e.querySelector('s'); this.bt = [...e.querySelectorAll('button')]; this.bt.forEach((b, i) => { b.addEventListener('pointerdown', q => { q.preventDefault(); q.stopPropagation(); this.press(i); }); b.addEventListener('click', q => q.stopPropagation()); });
  }
  bar(on) { const o = this.on; this.bk.classList.toggle('on', !!on); this.look(); if (!on || !o) return; const n = Math.round(o.c); if (n === this.bl) return; this.bl = n; this.bi.style.width = n + '%'; this.bk.classList.toggle('mid', n < GOOD && n >= 28); this.bk.classList.toggle('low', n < 28); this.bn.textContent = o.C.n; }
  ask(L) { this.el.classList.toggle('q', !!L); this.look(); if (!L) return; const p = this.pad?.(), K = this.inp.touch ? ['', ''] : p?.on ? [p.word('{2}'), p.word('{1}')] : ['E', 'H']; this.bt.forEach((b, i) => { b.querySelector('span').textContent = L[i]; const k = b.querySelector('kbd'); k.textContent = K[i]; k.style.display = K[i] ? '' : 'none'; }); this.fuse.style.setProperty('--k', 1); }
  look() { this.el.classList.toggle('off', !this.el.classList.contains('q') && !this.bk.classList.contains('on')); }
  flash(ok) { this.bk.classList.remove('up', 'dn'); void this.bk.offsetWidth; this.bk.classList.add(ok ? 'up' : 'dn'); }
  press(i) { const o = this.on; if (!o?.q) return; if (o.q.story) { if (this.t - o.q.at > .35) this.heard(i); } else this.answer(i); }
  /** E and H, or the same two buttons on a controller, are the answers for as long as there's something to answer */
  key(e) { if (!this.on?.q || this.world.frozen || this.S.mode !== 'ride' || this.S.foot || document.body.classList.contains('phoning')) return; const i = { KeyE: 0, Digit1: 0, KeyH: 1, Digit2: 1 }[e.code]; if (i === undefined) return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) this.press(i); }
}

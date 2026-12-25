// Buying things: cars at Nightroad Motors, clothes wherever clothes are sold, and what's behind the steel door at Steel Crane Models.
// One panel on the right does all three; what you're looking at is the real thing, in the room, with the camera on it. range.js is where you try a gun out.
import { THREE, clamp, damp, angDiff } from './core.js';
import { Machine, SPEC } from './wheels.js';
import { SHOW } from './rooms_row.js';
import { YAW, BAY, STAGE, NAMES, place } from './rowplan.js';
import { GUNS, gunGeo, give, carried } from './guns.js';
import { WEAR, SLOTS, SETS, CUTS, HAIRC, COLORS, RACKS, outfit, riding } from './wardrobe.js';
import { act } from './acts.js';
import { LIFE } from './life.js';
import { Range } from './range.js';

const $ = id => document.getElementById(id), hyp = Math.hypot, PI = Math.PI, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const PAINT = [['Black', '#15171b'], ['White', '#e9ebec'], ['Gray', '#6d7479'], ['Red', '#c81e3a'], ['Orange', '#e8641c'], ['Yellow', '#f0b41a'], ['Green', '#1f7a4a'], ['Teal', '#1f8a94'], ['Blue', '#2a4ac8'], ['Purple', '#5a2a9a'], ['Pink', '#e8609a'], ['Brown', '#5a3a28']];
/** the cars. The one on the platform outside comes first, then the ones in the room, in the order they stand there */
export const CARS = [
  { k: 'ultra', n: 'Thunderhead', p: 240000, c: '#e8641c', s: 'The fastest thing on wheels in this city. The engine\'s behind your head, so nobody has to ask what you do for a living.' },
  { k: 'roadster', n: 'Open Sky', p: 72000, s: 'No roof. Light, quick and very good in a turn. Take somebody with you.' },
  { k: 'mini', n: 'Dumpling', p: 16000, s: 'Three meters long. It turns round in an alley, and it fits where a scooter fits.' },
  { k: 'jeep', n: 'Landslide', p: 64000, s: 'Steel bumpers and big tires. It goes over things the others go round.' },
  { k: 'coupe', n: 'Night Runner', p: 46000, s: 'Low, balanced and fast. Every kid on the riverside road wants one.' },
  { k: 'limo', n: 'Marble', p: 98000, s: 'Five meters of black paint. Heavy doors, quiet inside, and it takes a lot of hits before it stops.' },
].map((q, i) => ({ ...q, c: q.c || SHOW[i - 1].c }));
/** what each gun is good for, and what it costs behind the door */
const ARMS = {
  pistol: [0, 'The one you came with. It\'s never let you down'], shotgun: [0, 'Up close, nothing stands up after it'], auto: [0, 'Hold the trigger down and it empties itself'],
  revolver: [6800, 'Six shots, and each one counts for two'], quiet: [9400, 'The silencer keeps it down to a cough'], heavy: [12500, 'Bigger rounds. It kicks, and they fall'],
  smg: [18500, 'Thirty-two rounds, fast. For a room full of people'], carbine: [26000, 'Short, steady and good at any distance'], rifle: [34000, 'Reaches the end of the street, and doesn\'t get tired'], marksman: [52000, 'Five rounds, a scope, and one is usually enough'],
};
export const FINISH = [['Steel', ''], ['Gold', '#e8b440'], ['Jade', '#3fae86'], ['White', '#e8eaec'], ['Red', '#c8283a'], ['Pink', '#f07ab0']];
const MOST = 5, ONE = new Set(['revolver', 'quiet', 'heavy', 'pistol']);

const MAGS = Object.fromEntries(Object.entries(GUNS).map(([k, g]) => [k, g.mag]));

// the same gun under the lamp on the counter, so you can see what you're buying
const SHOWN = {}, shown = (k, fin) => SHOWN[k + (fin || '')] ||= (() => { const g = gunGeo(k, fin).clone(), a = g.attributes.aCol; for (let i = 0; i < a.count; i++) if (a.getW(i) < 1) { const v = Math.max(a.getX(i), a.getY(i), a.getZ(i)), l = v < .09 ? .09 / (v + .001) : 1; a.setXYZW(i, a.getX(i) * l, a.getY(i) * l, a.getZ(i) * l, .85); } return g; })();
export class Stores {
  constructor(c) {
    Object.assign(this, c); this.on = null; this.cars = []; this.t = 0; this.a = 0; this.try = null; this.pos = new THREE.Vector3(); this.tgt = new THREE.Vector3(); this.range = new Range({ ...c, store: this });
    $('stX').onclick = () => this.close(); addEventListener('keydown', e => { if (this.on && this.key(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    const w = this.walk.wear.bind(this.walk); this.walk.wear = () => { w(); this.wear(); }; this.wear();
  }
  room(k) { return this.live.row.rooms[k]; }
  save() { this.saveGame(); }
  // ================= what E does =================
  /** straight to the thing you're standing at. Everything else goes through whoever is behind the counter */
  text(a) { const k = a.R?.key; return a.id === 'car' ? `Look at the ${CARS[a.i + 1].n}` : a.id === 'mirror' ? 'Step up to the mirror' : a.id === 'rack' ? 'Look at the guns' : a.id === 'range' ? 'Shoot at the targets' : a.id === 'stage' ? `Look at the ${CARS[0].n}` : k && ''; }
  do(a) { if (a.id === 'mirror') { const f = this.walk.foot, [x, z] = this.stepAt(a.R); f.auto = { x, z }; this.soon = { t: 0, R: a.R }; } else if (a.id === 'car') this.open('cars', a.R, a.i + 1); else if (a.id === 'stage') this.open('cars', this.room('motors'), 0); else if (a.id === 'rack') this.open('guns', a.R); else if (a.id === 'range') this.range.open(a.i); }
  /** the round step in front of the mirrors */
  stepAt(R) { return place(R, 7.5, -R.D + 4); }
  sells(R) { return R.key === 'motors' || R.key === 'guns' || R.key in RACKS && !R.safe; }
  /** what they sell, once you've said yes */
  serve(R) { const k = R.key; if (k === 'motors') { this.open('cars', R, 1); return true; } if (k === 'guns') { this.open('guns', R); return true; } if (k in RACKS && !R.safe) { this.open('clothes', R, RACKS[k] || 'sets'); return true; } return false; }
  /** the platform outside */
  action() { const f = this.walk.foot; if (f.room || !this.S.foot) return null; const d = hyp(f.x - STAGE.x, f.z - STAGE.z); return d < STAGE.r + 1.7 ? { id: 'stage', x: STAGE.x, z: STAGE.z, d } : null; }
  // ================= opening and closing =================
  open(what, R, i = 0) {
    const S = this.S, f = this.walk.foot; if (this.on || S.mode !== 'ride') return; this.on = what; this.R = R; this.i = 0; this.a = 0; this.tab = what === 'clothes' ? i || 'sets' : what === 'guns' ? 'one' : 0; if (what === 'cars') this.i = i; S.mode = 'shop'; this.world.frozen = true; this.hud(false); f.auto = null; $('store').classList.remove('off'); this.try = null; this.pick = null; const L = LIFE[R.key]; this.who = L?.n || ''; this.line = what === 'guns' ? 'He puts a mat on the counter and waits.' : what === 'cars' ? 'She stands a little way off and lets you look.' : i === 'hair' ? 'Tell them how you want it.' : 'Put it on and look in the mirror. You only pay for what you keep.';
    if (what === 'clothes') { this.face = this.front(); this.walk.foot.m.visible = true; } if (what === 'guns') { this.table(); this.pick = (S.arms?.own || []).at(-1) || 'revolver'; this.lay(this.pick); } this.cine = { pos: new THREE.Vector3(), tgt: new THREE.Vector3(), k: 0, fov: 40, t: 0, me: 1 }; this.view(0, 1); this.film(this.cine); this.draw(); $('stX').focus({ preventScroll: true }); this.snd.tick?.();
  }
  close() {
    if (!this.on) return; const S = this.S; if (this.on === 'cars') { const q = CARS[this.i], V = this.cars[this.i]?.V; if (V && V.color !== q.c) V.paint(q.c); } this.lay(null); this.on = null; this.try = null; if (this.dirty) this.wear(); this.dirty = 0; $('store').classList.add('off'); this.film(null); this.world.frozen = false; S.mode = 'ride'; this.hud(true); if (S.foot) this.walk.foot.m.visible = true; this.save();
  }
  key(c) { if (['Enter', 'Space', 'Tab'].includes(c)) return false; if (c === 'Escape' || c === 'KeyF') { this.close(); return true; } const B = [...$('store').querySelectorAll('button:not([disabled])')], i = B.indexOf(document.activeElement); if (c === 'ArrowDown' || c === 'ArrowRight') B[(i + 1) % B.length]?.focus(); else if (c === 'ArrowUp' || c === 'ArrowLeft') B[(i - 1 + B.length) % B.length]?.focus(); else if (c === 'KeyE') document.activeElement?.click?.(); return true; }
  pay(n) { const S = this.S; if (S.money < n) { this.ui.pop('You can\'t afford that'); this.snd.tick?.(); return false; } S.money -= n; if (n) this.snd.cash?.(); return true; }
  // ================= the camera =================
  view(dt, cut) {
    this.a += dt; const c = this.cine, P = this.pos, T = this.tgt, f = this.walk.foot, wide = innerWidth > 760, push = (a, off) => { T.x += Math.cos(a) * off; T.z -= Math.sin(a) * off; }; let fov = 40; /* held upright: the page covers the lower part, so what you're looking at goes in the upper part, all of it */ const tall = (y, half, side, up = .66) => { const r = P.distanceTo(T.setY(y)), k = clamp(Math.max(half / .36, side * innerHeight / innerWidth) / r, .3, .92); T.y = y - r * k * up; fov = Math.atan(k) * 2 * 180 / PI; };
    if (this.on === 'cars') { const V = this.cars[this.i], out = !this.i, S = SHOW[this.i - 1], big = V?.V?.l || 4.4, m = this.R.rect; let a, R = big * .62 + 3.1; if (out) a = PI / 2 + .5; else { const [cx, cz] = place(this.R, 11, S.turn ? 0 : -8.8); a = Math.atan2(cx - V.x, cz - V.z) - (S.turn ? .5 : 0); } a += Math.sin(this.a * .2) * .42; let x = V.x + Math.sin(a) * R, z = V.z + Math.cos(a) * R; if (!out) { x = clamp(x, m[0] + .5, m[2] - .5); z = clamp(z, m[1] + .5, m[3] - .5); } a = Math.atan2(x - V.x, z - V.z); P.set(x, V.y + 1.7, z); T.set(V.x, V.y + (wide ? .62 : -.5), V.z); push(a, wide ? big * .3 : 0); fov = 42; if (!wide) tall(V.y + .62, .8, big * .46); }
    else if (this.on === 'guns') { const M = this.mat3, a = M.a + Math.sin(this.a * .35) * .16; P.set(M.x + Math.sin(a) * .62, M.y + (wide ? .74 : .95), M.z + Math.cos(a) * .62); T.set(M.x, M.y - (wide ? 0 : .22), M.z); push(a, wide ? .2 : 0); fov = 44; if (!wide) tall(M.y, .13, .4, 1.05); }
    else { const s = this.tab, Q = { hair: [1.25, 1.62, 1.56], hat: [1.3, 1.62, 1.56], face: [1.1, 1.6, 1.56], scarf: [1.25, 1.5, 1.42], top: [1.9, 1.45, 1.18], shoes: [1.5, .75, .2], legs: [1.9, 1.0, .62], bag: [1.9, 1.5, 1.2] }[s] || [2.7, 1.35, .95], a = this.face + (s === 'bag' ? 2.5 : 0) + Math.sin(this.a * .45) * (s === 'bag' ? .35 : .5), m = this.R.rect; let R = Q[0]; const inR = r => { const x = f.x + Math.sin(a) * r, z = f.z + Math.cos(a) * r; return x > m[0] + .15 && x < m[2] - .15 && z > m[1] + .15 && z < m[3] - .15; }; while (R > .8 && !inR(R)) R -= .1; P.set(f.x + Math.sin(a) * R, f.y + Q[1], f.z + Math.cos(a) * R); T.set(f.x, f.y + Q[2] - (wide ? 0 : R * .26), f.z); push(a, wide ? R * .3 : 0); fov = 40 + (Q[0] - R) * 14; if (!wide) { const h = { hair: .2, hat: .2, face: .2, scarf: .3, top: .5, shoes: .28, legs: .55, bag: .5 }[s] || .95; tall(f.y + (h > .9 ? .9 : Q[2]), h, h * .6); } f.h += angDiff(f.h, this.face) * Math.min(1, dt * 5); f.m.rotation.y = f.h; }
    const k = cut ? 1 : 1 - Math.exp(-dt * 4.2); c.pos.lerp(P, k); c.tgt.lerp(T, k); c.fov = cut ? fov : damp(c.fov, fov, 4, dt); c.push = 0;
  }
  /** the way you can be looked at from: where there's most room */
  front() { const f = this.walk.foot, m = this.R.rect, mir = this.R.key === 'loom' && this.stepAt(this.R), W = this.R.built?.boxes || [], free = a => { let r = .5; for (; r < 3; r += .15) { const x = f.x + Math.sin(a) * r, z = f.z + Math.cos(a) * r; if (x < m[0] + .2 || x > m[2] - .2 || z < m[1] + .2 || z > m[3] - .2 || W.some(b => b.y + b.h > 1.1 && x > b.x0 - .1 && x < b.x1 + .1 && z > b.z0 - .1 && z < b.z1 + .1)) break; } return r; }; if (mir && hyp(mir[0] - f.x, mir[1] - f.z) < 1.6) return Math.atan2(-this.R.nx, -this.R.nz); let b = f.h, bd = 0; for (let i = 0; i < 12; i++) { const a = f.h + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * PI / 6, r = Math.min(2.8, free(a)); if (r > bd + .3) { bd = r; b = a; } } return b; }
  // ================= the page =================
  draw() {
    if (!this.on) return; const old = [...$('store').querySelectorAll('button')].indexOf(document.activeElement), S = this.S, m = this.money, B = $('stB'), T = $('stT'); B.textContent = T.textContent = ''; $('stN').textContent = m(S.money); $('stS').textContent = this.line;
    const row = (t, s, b, f, off) => { const r = el('div', 'gr'), l = el('p'); l.append(el('b', '', t), el('span', '', s || '')); r.append(l); if (b) { const q = el('button', '', b); q.disabled = !!off; q.onclick = f; r.append(q); } B.append(r); return r; };
    const sw = (t, L, cur, f) => { if (t) B.append(el('h4', '', t)); const d = el('div', 'sw'); for (const [n, c] of L) { const b = el('button', c === cur ? 'on' : ''); b.style.setProperty('--c', c || '#7d858c'); b.setAttribute('aria-label', n); b.title = n; b.onclick = () => f(c); d.append(b); } B.append(d); return d; };
    const tabs = (L, cur, f) => { for (const [k, n] of L) { const b = el('button', '', n); b.setAttribute('aria-pressed', k === cur); b.onclick = () => { f(k); this.draw(); }; T.append(b); } }, bar = (n, v) => { const d = el('div', 'br'), i = el('i'); i.style.setProperty('--v', `${Math.round(clamp(v, .06, 1) * 100)}%`); d.append(el('span', '', n), i); B.append(d); };
    this[this.on + 'Page']({ B, row, sw, tabs, bar, m, S }); if (old >= 0) { const L = [...$('store').querySelectorAll('button')]; (L[Math.min(old, L.length - 1)] || $('stX')).focus({ preventScroll: true }); }
  }
  // ---- cars
  carsPage({ B, row, sw, tabs, bar, m, S }) {
    const q = CARS[this.i], s = SPEC[q.k], V = this.cars[this.i]?.V, c = V?.color || q.c, mine = S.cars.filter(r => r.n === q.n).length; tabs(CARS.map((r, i) => [i, r.n]), this.i, i => { const o = this.cars[this.i]?.V; if (o && o.color !== CARS[this.i].c) o.paint(CARS[this.i].c); this.i = i; this.a = 0; });
    B.append(el('h3', '', q.n), el('p', 'no', q.s)); bar('Speed', (s.max - 12) / 30); bar('Pick-up', s.acc / 17.5); bar('Turning', (s.turn * s.grip - 4) / 9.4); bar('Strength', s.hp / 17); sw('Color', PAINT, c, c => { const o = this.cars[this.i]?.V; if (!o) return; o.paint(c); this.snd.hiss?.(); this.draw(); }); const r = row(m(q.p), mine ? 'You already have one of these' : 'With plates, papers and a full tank', 'Buy it', () => this.buyCar(q, c), S.money < q.p); r.classList.add('buy');
  }
  buyCar(q, c) {
    const S = this.S, G = this.garage, D = this.drive; if (S.cars.length >= 8) { this.ui.pop('Your garage is full. Sell one first'); return; } if (!this.pay(q.p)) return; for (const V of [...D.list]) if (hyp(V.x - BAY.x, V.z - BAY.z) < 5.5 && V !== D.V) D.drop(V); // whatever was standing in the way has been put in the garage
    const r = G.own(q.k, c, q.n); r.p = q.p; const V = G.fit(D.add(q.k, c, BAY.x, BAY.z, BAY.h), r); V.at = null; this.save(); G.record?.('bought'); $('store').classList.add('off'); this.bye = { t: 0, V, q }; this.snd.ding?.(1); this.ui.card(NAMES.motors[0], q.n, 'It\'s yours');
  }
  /** outside, with the car you've just bought standing in the light */
  show(dt) { const b = this.bye, V = b.V, a = PI / 2 - .75 + b.t * .13, R = V.l * .5 + 3.9, c = this.cine; if (!b.t) { c.pos.set(V.x + Math.sin(a) * R, V.y + 1.4, V.z + Math.cos(a) * R); c.tgt.set(V.x, V.y + .65, V.z); c.fov = 42; } b.t += dt; c.pos.set(V.x + Math.sin(a) * R, V.y + 1.4, V.z + Math.cos(a) * R); if (b.t > .5 && !b.h) { b.h = 1; this.snd.horn?.(true, 6); } if (b.t > 3.6) { this.bye = null; this.close(); this.ui.toast(this.who, 'It\'s outside, by the gate. The keys are in it. Drive it like it\'s yours, because it is.', 6500); } }
  // ---- clothes
  clothesPage({ B, row, sw, tabs, m, S }) {
    const O = S.outfit ||= {}, C = S.closet ||= [], t = this.tab, has = id => id === 'none' || C.includes(id), set = (o, h) => { this.try = { o, h }; this.dirty = 1; this.wear(o, h); this.snd.body?.(); act(this.walk.foot.m, 'fix', { T: .6 }); this.draw(); };
    if (t === 'hair') { const L = S.look ||= {}, cur = this.try?.h || L.cut || [], mine = L.cut || [], F = cur[2]; tabs([['hair', 'Hair'], ['hat', 'Hats'], ['face', 'Face']], t, k => { this.tab = k; }); B.append(el('h4', '', 'Cut')); const g = el('div', 'pk'); CUTS.forEach(([n], i) => { const b = el('button', (cur[0] ?? -1) === i ? 'on' : '', n); b.onclick = () => set(this.try?.o, [i, cur[1] || '#1d1719', F]); g.append(b); }); B.append(g); sw('Color', Object.entries(HAIRC).map(([c, n]) => [n, c]), cur[1], c => set(this.try?.o, [cur[0] ?? 4, c, F])); B.append(el('h4', '', 'Build')); const h = el('div', 'pk'); [['Broader', 0], ['Slighter', 1]].forEach(([n, v]) => { const b = el('button', F === v ? 'on' : '', n); b.onclick = () => set(this.try?.o, [cur[0] ?? 4, cur[1] || '#1d1719', v]); h.append(b); }); B.append(h); const same = JSON.stringify(cur) === JSON.stringify(mine); const r = row(same ? 'This is how you look now' : m(400), same ? '' : 'Cut, wash and color', same ? '' : 'Do it', () => { if (!this.pay(400)) return; L.cut = [cur[0] ?? 4, cur[1] || '#1d1719', F]; this.try = this.try?.o ? { o: this.try.o } : null; this.save(); this.ui.pop('That\'s you, then'); this.wear(this.try?.o); this.draw(); }, S.money < 400); r.classList.add('buy'); return; }
    tabs([['sets', 'Outfits'], ...Object.entries(SLOTS)], t, k => { this.tab = k; });
    if (t === 'sets') { for (const [i, q] of SETS.entries()) { const need = Object.entries(q.o).filter(([s, [id]]) => !has(id)), p = Math.round(need.reduce((n, [s, [id]]) => n + WEAR[s][id][2], 0) * .8 / 10) * 10, on = this.pick === i, worn = JSON.stringify(O) === JSON.stringify(q.o), r = row(q.n, q.s, worn ? 'Wearing' : on ? p ? `Buy, ${m(p)}` : 'Wear it' : 'Try on', () => { if (!on) { this.pick = i; set({ ...q.o }); return; } if (!this.pay(p)) return; for (const [, [id]] of need) C.push(id); S.outfit = JSON.parse(JSON.stringify(q.o)); this.try = null; this.pick = null; this.wear(); this.save(); this.ui.pop(p ? 'Yours' : 'Good choice'); this.draw(); }, worn || on && S.money < p); if (on) r.classList.add('on'); } if (Object.keys(O).length) row('What you came in', 'Your own blue shirt and the red bag', 'Change back', () => { S.outfit = {}; this.try = null; this.pick = null; this.wear(); this.save(); this.draw(); }); return; }
    const cur = (this.try?.o || O)[t]; for (const [id, W] of Object.entries(WEAR[t])) {
      const on = cur?.[0] === id, worn = O[t]?.[0] === id && O[t]?.[1] === cur?.[1] && on, own = has(id), dye = W[4] || t === 'top', first = { top: '#17181c', legs: '#17181c', shoes: '#e8e6e0', hat: '#23326a', face: '#e8e6e0', scarf: '#c8352c', bag: '#23326a' }[t], o = this.try?.o || O; const wearIt = () => { if (!own) { if (!this.pay(W[2])) return; C.push(id); this.ui.pop('Yours'); } O[t] = cur; if (this.try) { this.try = { o: { ...this.try.o } }; } this.save(); this.wear(this.try?.o || O); this.draw(); };
      const r = row(W[0], W[1], worn ? 'Wearing' : on ? own ? 'Wear it' : `Buy, ${m(W[2])}` : own ? 'Yours' : m(W[2]), () => on ? wearIt() : set({ ...o, [t]: dye ? [id, cur?.[1] || first] : [id] }), worn || on && !own && S.money < W[2]); if (on) { r.classList.add('on'); if (dye) sw('', Object.entries(COLORS).map(([c, n]) => [n, c]), cur[1], c => { set({ ...o, [t]: [id, c] }); }).classList.add('in'); } }
    if (cur && !['top', 'legs', 'shoes', 'bag'].includes(t)) row('Nothing', '', 'Take it off', () => { const o = { ...(this.try?.o || O) }; delete o[t]; delete O[t]; this.try = this.try ? { o } : null; this.wear(o); this.save(); this.draw(); });
  }
  /** put it on: what you own, or what you're trying */
  wear(o, h) { const S = this.S, f = this.walk.foot, L = S.look || {}; const O = outfit(o || S.outfit, h || L.cut); f.outfit = O; f.dress(); f.m.visible = S.foot || f.m.visible; this.rider.m.rewear?.(riding({ ...f.look, ...O })); if (this.on) { f.m.position.set(f.x, f.y, f.z); f.m.rotation.y = f.h; f.m.visible = true; if (f.room) f.m.material = f.ind || f.m.material; } }
  // ---- guns
  table() { const f = this.walk.foot, R = this.R, back = (f.x - R.x) * R.nx + (f.z - R.z) * R.nz < -8.2, [x, z] = place(R, 6.1 + (back ? 0 : .3), back ? -11.4 : -5.55); this.mat3 = { x, z, y: R.fy + (back ? .575 : 1.012), a: YAW }; f.m.visible = true; }
  lay(k) {
    if (this.gun) { this.scene.remove(this.gun); this.gun = null; } if (!k) { if (this.cloth) { this.scene.remove(this.cloth); this.cloth = null; } return; } const M = this.mat3, S = this.S; if (!this.cloth) { const c = this.cloth = new THREE.Mesh(this.cg ||= new THREE.BoxGeometry(1.06, .012, .44).translate(0, .006, 0), this.cm ||= new THREE.MeshBasicMaterial({ color: '#2f6a58' })); c.position.set(M.x, M.y, M.z); c.rotation.y = M.a; this.scene.add(c); }
    const q = this.gun = new THREE.Group(), m = new THREE.Mesh(shown(k, S.arms?.fin?.[k]), this.R.built?.mat || this.mats.v), b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox); m.position.set(0, -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2); const t = new THREE.Group(); t.add(m); t.rotation.set(0, 0, -PI / 2); t.position.y = Math.max(-b.min.x, b.max.x) + .014; const u = new THREE.Group(); u.add(t); u.rotation.y = PI / 2; q.add(u); q.position.set(M.x, M.y, M.z); q.rotation.y = M.a; q.scale.setScalar(Math.min(1.7, .78 / (b.max.z - b.min.z))); this.scene.add(q); this.gt = 0;
  }
  gunsPage({ B, row, sw, tabs, bar, m, S }) {
    const A = S.arms ||= {}, own = A.own ||= [], F = S.fam, had = F.had || (F.had = [...(F.guns || [])]), t = this.tab, on = F.guns || []; tabs([['one', 'Handguns'], ['two', 'Long guns'], ['kit', 'Vests and extras']], t, k => { this.tab = k; if (k !== 'kit') { this.pick = Object.keys(ARMS).find(g => ONE.has(g) === (k === 'one') && !had.includes(g)); this.lay(this.pick); } });
    if (t === 'kit') {
      row('Vest', 'Stops two bullets. If you go down, it\'s finished', F.vest || A.vest ? 'Wearing one' : m(2400), () => { if (this.pay(2400)) { F.vest = 1; this.save(); this.draw(); } }, F.vest || A.vest || S.money < 2400); row('Plate vest', 'Stops the same two, every time, for good', A.vest ? 'Yours' : m(16000), () => { if (this.pay(16000)) { A.vest = 1; this.save(); this.draw(); } }, A.vest || S.money < 16000);
      row('Long magazines', 'A third more rounds in everything you carry', A.mags ? 'Yours' : m(9000), () => { if (this.pay(9000)) { A.mags = 1; this.fit(); this.save(); this.draw(); } }, A.mags || S.money < 9000); B.append(el('p', 'no', `You can carry ${MOST} guns at once. He'll look after the others for you.`)); return;
    }
    for (const k in ARMS) {
      if (ONE.has(k) !== (t === 'one')) continue; const [p, s] = ARMS[k], G = GUNS[k], mine = had.includes(k) || own.includes(k); if (!p && !mine) continue; const sel = this.pick === k, r = row(k === 'pistol' ? 'Your mother\'s pistol' : G.s, s, mine ? on.includes(k) ? on.length > 1 ? 'Leave it here' : 'With you' : 'Take it' : m(p), () => { this.pick = k; this.lay(k); if (!mine) { if (!sel) { this.draw(); return; } if (!this.pay(p)) return; own.push(k); if (on.length >= MOST) { (A.left ||= []).push(k); this.ui.pop('Yours. You\'re carrying five, so he\'ll keep it here'); } else this.ui.pop('Yours'); this.snd.rack?.(); } else if (on.includes(k)) (A.left ||= []).push(k); else if (on.length >= MOST) { this.ui.pop('You\'re carrying five. Leave one here first'); return; } else A.left = (A.left || []).filter(q => q !== k); this.fit(); this.save(); this.draw(); }, mine ? on.includes(k) && on.length < 2 : sel && S.money < p);
      if (!mine && sel) r.querySelector('button').textContent = `Buy, ${m(p)}`; r.firstChild.onclick = () => { this.pick = k; this.lay(k); this.draw(); }; if (sel) { r.classList.add('on'); const d = el('div', 'in'); B.append(d); const b0 = (n, v) => { const q = el('div', 'br'), i = el('i'); i.style.setProperty('--v', `${Math.round(clamp(v, .06, 1) * 100)}%`); q.append(el('span', '', n), i); d.append(q); }; b0('Power', Math.min(1, G.dmg * (k === 'shotgun' ? 1.1 : 1) / 3.6)); b0('Speed', .14 / (G.cd + .06)); b0('Reach', G.far / 90); b0('Rounds', G.mag / 34); if (mine) { d.append(el('h4', '', `Finish, ${m(3000)}`)); const w = sw('', FINISH, A.fin?.[k] || '', c => { if ((A.fin?.[k] || '') === c || c && !this.pay(3000)) return; (A.fin ||= {})[k] = c; this.lay(k); this.fit(); this.save(); this.draw(); }); d.append(w); } const y = el('button', 'tr', 'Try it on the range'); y.onclick = () => { this.close(); this.range.from(k); }; d.append(y); } }
  }
  /** what you carry, after a change */
  fit() { const S = this.S, F = S.fam, A = S.arms || {}; if (!F) return; if (F.had) F.guns = carried(S, F.had); for (const k in MAGS) GUNS[k].mag = Math.round(MAGS[k] * (A.mags ? 1.34 : 1)); const B = this.brawl; if (F.guns?.length && !F.guns.includes(B.kind)) B.kind = F.guns[0]; const m = this.walk.foot.m; if (m.gun && GUNS[m.gun.k]) give(m, m.gun.k, this.mats, A.fin?.[m.gun.k]); }
  // ================= each frame =================
  step(dt) {
    this.t += dt; if (this.soon) { const f = this.walk.foot, q = this.soon; q.t += dt; if (!f.auto || q.t > 3) { this.soon = null; const [x, z] = this.stepAt(q.R); if (hyp(f.x - x, f.z - z) < .7) this.open('clothes', q.R, 'sets'); } } if (this.gun) { this.gt += dt; const k = Math.min(1, this.gt * 3.4), e = 1 - (1 - k) ** 3; this.gun.position.y = this.mat3.y + (1 - e) * .16; }
    if (this.on) this.bye ? this.show(dt) : this.view(dt); this.range.step(dt); this.stock(dt);
  }
  /** the cars that stand there: built one at a time when you get near, and only drawn when you could see them */
  stock(dt) {
    const c = this.cam.position, d = hyp(c.x + 398, c.z + 76), near = d < 105; if (!near && !this.cars.length) return; const R = this.room('motors');
    if (near && this.cars.length < CARS.length && (this.lag = (this.lag || 0) - dt) <= 0) { const i = this.cars.length, q = CARS[i], S = SHOW[i - 1], V = new Machine(this.scene, q.k, q.c); let x, z, y, h; if (!i) { x = STAGE.x; z = STAGE.z; y = this.live.row.stageY; h = PI / 2 + .5; } else { [x, z] = place(R, S.x, S.z); y = R.fy + (S.turn ? .165 : .02); h = YAW + S.a; } V.put(x, z, h, y); this.cars.push({ V, x, z, y, turn: !i || S.turn }); this.lag = .35; }
    const inside = this.S.foot && this.walk.foot.room === R; for (const [i, q] of this.cars.entries()) { const e = i ? hyp(c.x - q.x, c.z - q.z) < (inside ? 40 : 58) && c.x > -412 - (inside ? 20 : 0) : near && hyp(c.x - q.x, c.z - q.z) < 90; if (q.V.root.visible !== e) q.V.root.visible = e; if (e && q.turn) { q.V.h += dt * .22; q.V.root.rotation.y = q.V.h; } }
  }
}

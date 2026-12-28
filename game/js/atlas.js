// The map of the whole city. M opens it. Drag to move, wheel or pinch to zoom, pick anything, and it becomes where you're going.
// North is up in all three cities, which is why it turns them. What's on it comes from the same lists the rest of the game uses.
import { MEALS } from './markettext.js';
import { SHOPS as ROWS, NAMES as ROWN } from './rowplan.js';
import { clamp, TAU } from './core.js';
import { CITY, CITIES } from './where.js';
import { solids, VR, HR, HILL, PROM, MARKET, SINKS, SHORE, BRIDGE, RIVER, PIERS, DECKS, CROWNS, DISTRICTS, slabs, blocks, alleys, hillPath, districtAt, streetAt, route, W0, E0, N0, S0 } from './plan.js';
import { LIFE } from './life.js';
import { PEOPLE } from './story.js';
import { STAMPS } from './places.js';
import { PIER } from './pier.js';
import { NAME, SX, SZ, LEN, beam } from './shipplan.js';
import { SIG } from './tasks.js';
import { HOMES } from './safe.js';
import { GAMES } from './games.js';
import { roomName } from './names.js';
import { SHOP as WORKSHOP } from './garage.js';
import { local } from './tongue.js';
import { MAP } from './maps.js';
import { NAMES } from './arenaplan.js';
import { NAMES as ZAP } from './zaphall.js';
import { SITES as KART } from './kartplan.js';
import { HALLS as POOLS } from './poolplan.js';
import { HALL } from './pooltext.js';
import { $ } from './ui.js';
import { NIGHT } from './nightwork.js';

const hyp = Math.hypot, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// which way is up on the paper, for x and for z
const [XX, XY, ZX, ZY] = { taipei: [1, 0, 0, 1], seoul: [0, -1, 1, 0], shanghai: [-1, 0, 0, -1] }[CITY];
const px = (x, z) => x * XX + z * ZX, py = (x, z) => x * XY + z * ZY, back = (a, b) => [a * XX + b * XY, a * ZX + b * ZY];
const rect = (x0, z0, x1, z1) => { const a = px(x0, z0), b = px(x1, z1), c = py(x0, z0), d = py(x1, z1); return [Math.min(a, b), Math.min(c, d), Math.abs(b - a), Math.abs(d - c)]; };

/** what can be shown: name, colour, picture (24 by 24) */
const KIND = {
  story: ['Story and jobs', '#ffd31c', 'M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.6L12 17.2 6.1 20.4l1.3-6.6L2.5 9.3l6.6-.8z'],
  help: ['People who need help', '#ffb04a', 'M10.2 3.5h3.6l-.6 10.7h-2.4zM10.4 17h3.2v3.4h-3.2z'],
  food: ['Food', '#ff7d5a', 'M3 11h18a9 9 0 0 1-5.4 8.2V21H8.4v-1.8A9 9 0 0 1 3 11zM14 2.6l1.7.7L12.9 10h-1.8zM18.6 3.6l1.4 1L16 10h-2z'],
  shop: ['Shops', '#9fc2ff', 'M4.5 8h15l1 13h-17zM8 8a4 4 0 0 1 8 0h-2a2 2 0 0 0-4 0z'],
  biz: ['Businesses', '#6fe09a', 'M4 4h16l1.5 5a2.7 2.7 0 0 1-2 3v8.500h-6V15H10v5.500H4.500V12a2.700 2.700 0 0 1-2-3z'],
  play: ['Things to do', '#ff6fc8', 'M12 2.6a3.3 3.3 0 0 1 1.2 6.4v5.2H19v6.4H5v-6.4h5.8V9A3.3 3.3 0 0 1 12 2.6z'],
  home: ['Safehouses', '#7fe0a8', 'M12 3.4l9.2 8.4h-2.6V20h-4.8v-5h-3.6v5H5.4v-8.2H2.8z'],
  night: ['People with work', '#6fd0e8', 'M14.6 3.2a9 9 0 1 0 6.2 11.6A7.4 7.4 0 0 1 14.6 3.2z'],
  race: ['Driving jobs', '#c9a0ff', 'M5.5 3h2.1v1.2H19l-2.6 4L19 12.4H7.6V21H5.5z'],
  ride: ['Your vehicles', '#6fdcc8', 'M5 11l1.7-4.6A2 2 0 0 1 8.6 5h6.8a2 2 0 0 1 1.9 1.4L19 11a2 2 0 0 1 2 2v5h-2v2h-3v-2H8v2H5v-2H3v-5a2 2 0 0 1 2-2zm2.2-.2h9.6l-1.3-3.6H8.5z'],
  stamp: ['Stamps', '#ff5a4a', 'M8 3.5h8l-1.2 7.3H19.5V16h-15v-5.2h4.7zM5 18h14v2.6H5z'],
  metro: ['Stations', '#ffe08a', 'M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3l2 3h-2.5l-1.8-3H9.3l-1.8 3H5l2-3a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM6.5 6v5h11V6z'] };
const SHAPE = {}, PIN = 'M12 1.8a7.3 7.3 0 0 1 7.3 7.3C19.3 14.3 12 22.4 12 22.4S4.7 14.3 4.7 9.1A7.3 7.3 0 0 1 12 1.8zm0 4.7a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4z';
const FOOD = new Set(['breakfast noodle tea cafe hotpot fruit drumgrill wonton cnnoodle lanekitchen lan conv betel bar xcart xdine teahouse'.split(' '), ...MEALS.map(k => 'xm' + k)]);
const SHOP = new Set('book salon pharm moto hard cloth incense herb boutique eye phone credit cleaner lathe printshop tattoo pawn tailor clocks keys xblanket xlotto hospital shutter'.split(' '));
const PLAY = { station: 'Ride the MRT', temple: 'Ask Mazu, and light a lamp', side: 'Light a lamp', tower: 'The observatory on 89', xfish: 'Fish off the wharf', xarm: 'Arm wrestle for money', xsky: 'Set off fireworks', xkick: 'Keep the shuttle in the air', xcups: 'Three cups and a ball', xpunch: 'Hit the punching machine', xclimb: 'Climb the tower on the river', xskate: 'Skate the half-pipe', xjets: 'Run through the fountain', xpaint: 'Paint the open wall', xmballoon: 'Shoot balloons at the night market', xkite: 'Fly a kite over the river', xkart: 'Race a kart on the river', xbird: 'Play badminton on the river', xbusker: 'Sit in with a busker', xchess: 'Play a game of chess', xdance: 'Dance', xphoto: 'Photo booth', xbusker: 'Listen to the busker', bathhouse: 'Take a bath' };
const doing = k => LIFE[k]?.game && GAMES[LIFE[k].game]?.name || PLAY[k] || (k === 'claw' ? GAMES.claw.name : '');

export class Atlas {
  /** c: S ui snd me jobs quests safe runs drive inner npcs live rider city tgt */
  constructor(c) {
    Object.assign(this, c, { on: 0, k: 1.6, x: 0, y: 0, tk: 1.6, tx: 0, ty: 0, kind: '', sel: null, hov: null, pts: [] });
    const el = this.el = document.createElement('section'); el.id = 'atlas'; el.className = 'off'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'City map');
    el.innerHTML = `<canvas id="aCv" aria-label="Map of the city"></canvas><div id="aSide"><header><h2>${esc(CITIES[CITY].n)}</h2><button id="aClose">Close</button></header><div id="aKinds" role="group" aria-label="Show on the map"></div><div id="aInfo" aria-live="polite"></div></div><div id="aZoom"><button data-z="1.6" aria-label="Zoom in">+</button><button data-z=".625" aria-label="Zoom out">−</button><button data-z="0">Find me</button></div><p id="aTip"></p>`;
    document.body.append(el); this.cv = $('aCv'); this.g = this.cv.getContext('2d');
    $('aKinds').innerHTML = Object.entries(KIND).filter(([k]) => k !== 'metro' || CITY === 'taipei').map(([k, [n, c, d]]) => `<button data-k="${k}" aria-pressed="false" style="--c:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>${n}</button>`).join('');
    $('aKinds').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; this.show(b.dataset.k === this.kind ? '' : b.dataset.k); });
    $('aClose').addEventListener('click', () => this.close()); $('aZoom').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (+b.dataset.z) this.zoom(+b.dataset.z); else this.centre(); });
    $('aInfo').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.i !== undefined) this.pick(this.near[+d.i], 1); else if (d.a === 'go') this.go(); else if (d.a === 'back') this.pick(null); else if (d.a === 'clear') { this.clear(); this.info(); this.dirty = 1; } });
    this.wire(); addEventListener('resize', () => { if (this.on) this.dirty = 1; });
  }
  // ================= opening and closing =================
  open() {
    if (this.S.mode !== 'ride' || this.S.film > 0) return; this.S.mode = 'map'; this.on = 1; document.exitPointerLock?.(); this.el.classList.remove('off'); document.body.classList.add('mapping'); this.sel = this.hov = null; this.collect(); this.show(this.kind, 1); if (!this.seen) { this.seen = 1; this.tk = this.k = this.fit() * 2.4; } this.centre(1); this.k = this.tk * .82; this.dirty = 1; this.t0 = performance.now();
    $('aTip').textContent = document.body.classList.contains('touch') ? 'Drag to move, pinch to zoom. Tap anywhere to go there.' : 'Drag to move, scroll to zoom. Click anywhere to go there. M closes the map.'; $('aClose').focus({ preventScroll: true }); this.snd.tick?.(); this.loop();
  }
  close() { if (!this.on) return; this.on = 0; this.el.classList.add('off'); document.body.classList.remove('mapping'); if (this.S.mode === 'map') this.S.mode = 'ride'; this.keys = {}; this.pt?.clear(); this.closed?.(); }
  loop() { if (!this.on) return; const now = performance.now(), dt = Math.min(.05, (now - this.t0) / 1000); this.t0 = now; this.step(dt); requestAnimationFrame(() => this.loop()); }
  step(dt) {
    const K = this.keys, v = 620 / this.tk * dt; let a = 0, b = 0; if (K.KeyA || K.ArrowLeft) a--; if (K.KeyD || K.ArrowRight) a++; if (K.KeyW || K.ArrowUp) b--; if (K.KeyS || K.ArrowDown) b++; if (a || b) { this.tx += a * v; this.ty += b * v; this.keep(); }
    const q = 1 - Math.exp(-dt * 14), d = Math.abs(this.tk - this.k) / this.k + (Math.abs(this.tx - this.x) + Math.abs(this.ty - this.y)) * this.k * .01; if (d > .002) { this.k *= (this.tk / this.k) ** q; this.x += (this.tx - this.x) * q; this.y += (this.ty - this.y) * q; this.dirty = 1; } else if (d) { this.k = this.tk; this.x = this.tx; this.y = this.ty; this.dirty = 1; }
    if (this.dirty) { this.dirty = 0; this.draw(); }
  }
  // ================= moving about =================
  box() { return this.bx ||= rect(SHORE ? SHORE.x0 : PROM.x0 - 60, Math.min(N0 - 30, PIER.z0 - 24), HILL.none || HILL.rect ? E0 + 24 : HILL.x + HILL.R, Math.max(S0 + 30, SINKS.reduce((m, s) => Math.max(m, s.z1), 0))); }
  /** the part of the screen that isn't under the list */
  pane() { const W = innerWidth, H = innerHeight, r = $('aSide').getBoundingClientRect(), tall = r.width > W * .7; return tall ? [0, 0, W, Math.max(80, r.top || H)] : [r.right, 0, W - r.right, H]; }
  fit() { const [, , w, h] = this.box(), p = this.pane(); return Math.min(p[2] / w, p[3] / h) * .96; }
  keep() { const [a, b, w, h] = this.box(); this.tx = clamp(this.tx, a, a + w); this.ty = clamp(this.ty, b, b + h); this.tk = clamp(this.tk, this.fit() * .8, 11); }
  centre(now) { const w = this.me(); this.tx = px(w.x, w.z); this.ty = py(w.x, w.z); this.keep(); if (now) { this.x = this.tx; this.y = this.ty; } }
  zoom(f, sx, sy) { const c = this.mid(); sx ??= c[0]; sy ??= c[1]; const k = this.tk; this.tk *= f; this.keep(); const g = 1 / k - 1 / this.tk; this.tx += (sx - c[0]) * g; this.ty += (sy - c[1]) * g; this.keep(); }
  mid() { const p = this.pane(); return [p[0] + p[2] / 2, p[1] + p[3] / 2]; }
  at(sx, sy) { const c = this.mid(); return back(this.x + (sx - c[0]) / this.k, this.y + (sy - c[1]) / this.k); }
  on2(x, z) { const c = this.mid(); return [c[0] + (px(x, z) - this.x) * this.k, c[1] + (py(x, z) - this.y) * this.k]; }
  wire() {
    const cv = this.cv, P = this.pt = new Map(); this.keys = {}; let moved = 0, gap = 0;
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture?.(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) moved = 0; else { const [a, b] = [...P.values()]; gap = hyp(a[0] - b[0], a[1] - b[1]); moved = 99; } });
    cv.addEventListener('pointermove', e => {
      const o = P.get(e.pointerId); if (!o) { if (e.pointerType === 'mouse') { const h = this.hit(e.clientX, e.clientY, 13); if (h !== this.hov) { this.hov = h; cv.style.cursor = h ? 'pointer' : ''; this.dirty = 1; } } return; }
      const dx = e.clientX - o[0], dy = e.clientY - o[1]; P.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); const n = P.size; if (moved > 7) { this.tx -= dx / this.k / n; this.ty -= dy / this.k / n; this.keep(); this.x = this.tx; this.y = this.ty; this.dirty = 1; }
      if (n === 2) { const [a, b] = [...P.values()], g = hyp(a[0] - b[0], a[1] - b[1]); if (gap > 10) { this.zoom(g / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); this.k = this.tk; this.x = this.tx; this.y = this.ty; } gap = g; this.dirty = 1; } });
    const up = e => { if (!P.delete(e.pointerId)) return; if (e.type === 'pointerup' && moved <= 7 && !P.size) this.tap(e.clientX, e.clientY, e.pointerType === 'touch' ? 24 : 14); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('dblclick', () => { if (this.sel) this.go(); }); cv.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 18 : 1), -240, 240) * .0022), e.clientX, e.clientY); }, { passive: false });
    // while it's open the keys belong to the map
    addEventListener('keydown', e => { if (!this.on) return; const b = e.target?.tagName === 'BUTTON', c = e.code; if (c === 'Tab' || b && (c === 'Enter' || c === 'Space')) { e.stopPropagation(); return; } e.stopPropagation(); if (c === 'KeyM' || c === 'Escape') { if (!e.repeat) this.close(); } else if (c === 'KeyE' || c === 'Enter') { if (!e.repeat) { if (this.sel) this.go(); else { const m = this.mid(); this.tap(m[0], m[1], 30); } } } else if (c === 'Equal' || c === 'NumpadAdd') this.zoom(1.35); else if (c === 'Minus' || c === 'NumpadSubtract') this.zoom(1 / 1.35); else if (c === 'KeyC') this.centre(); else { this.keys[c] = 1; if (/^(Arrow|Key[WASD])/.test(c)) this.cross = 1; } if (!e.metaKey && !e.ctrlKey) e.preventDefault(); this.dirty = 1; }, true);
    addEventListener('keyup', e => { if (this.on) { this.keys[e.code] = 0; } }, true);
  }
  // ================= what's on it =================
  add(kind, x, z, name, what, more) { const p = { kind, x, z, name, what, ...more }; this.pts.push(p); return p; }
  collect() {
    this.pts = []; const { jobs: J, quests: Q, S } = this, door = R => J.lx(R), spot = T => T.R ? door(T.R) : { x: T.x, z: T.z };
    if (!this.rooms) { this.rooms = []; for (const R of this.inner.list) { if (R.up || R.b?.hub) continue; const k = R.key, does = doing(k), kind = k === 'station' ? 'metro' : does ? 'play' : FOOD.has(k) ? 'food' : SHOP.has(k) ? 'shop' : ''; if (!kind) continue; const p = door(R); this.rooms.push({ kind, x: p.x, z: p.z, R, small: 1, what: does || LIFE[k]?.n && '' }); } }
    // jobs
    const M = J.main(); if (M?.T && !M.T.who?.includes?.('?')) { const p = spot(M.T); this.add('story', p.x, p.z, M.dish, 'The story', { id: 'main', c: M.c, big: 1 }); }
    const T = this.tgt?.(); if (T && !T.truck) this.add('story', T.x, T.z, `Delivery: ${T.name}`, 'Your delivery', { id: 'order', big: 1 });
    for (const j of J.list) if (j.st.T && (j.st.T.x !== undefined || j.st.T.R)) { const p = spot(j.st.T); this.add('story', p.x, p.z, j.t, j.who?.name ? `For ${j.who.name}` : 'A job', { id: j.id, c: j.c, big: 1 }); }
    for (const q of Q.act) { const a = Q.aim(q); if (!a) continue; const w = a.R ? door(a.R) : Q.way(a) || a, p = this.S.foot && this.me().room ? a.R ? w : a : w; this.add('story', p.x, p.z, q.def.t, `For ${q.g.n || q.name || 'somebody'}`, { id: 'q:' + q.id, q, big: 1 }); }
    // people in the street with something to ask you
    for (const k in this.npcs) { const id = 'p:' + k, m = this.npcs[k]; if (!SIG[id] || Q.sv.done[id] || Q.off(id) || Q.act.some(q => q.id === id) || Math.abs(m.position.x) < .01 && Math.abs(m.position.z) < .01) continue; this.add('help', m.position.x, m.position.z, PEOPLE[k].name, 'Has a job for you'); }
    Q.hearts?.pins(this);
    for (const h of this.safe.list()) { const R = HOMES[h.id].R; if (!R) continue; const p = door(R); this.add('home', p.x, p.z, h.n, h.on ? h.w : 'A safehouse. Not yours yet', { id: h.on ? 'home:' + h.id : null, R, dim: !h.on, big: 1 }); }
    for (const b of this.turf?.list || []) { const P = this.turf.at(b), o = this.turf.of(b); if (P) this.add('biz', P.man[0], P.man[1], b.n, o ? o.hurt ? 'Yours. Closed until it\'s repaired' : `Yours. ${this.turf.money(Math.floor(o.till || 0))} in the till` : `For sale, ${this.turf.money(b.p)}`, { zh: b.zh, big: 1, dim: !o, R: null }); }
    if (this.teach) { const T = this.teach.T, l = Object.keys(T.moves).filter(k => !S.arts[k]).length; this.add('play', T.at[0], T.at[1], T.n, l ? `Teaches you to fight. ${l} to learn` : 'You\'ve learned everything here', { zh: T.zh, big: 1, dim: !l }); }
    for (const Y of this.yards?.list || []) { const o = this.yards.of(Y); this.add('biz', ...Y.at, Y.n, o ? 'Ours now' : `Guarded. ${Y.men} men, and a strongbox`, { zh: Y.zh, big: 1, dim: !!o, c: Y.c }); }
    for (const r of this.runs.list()) this.add(NIGHT[r.id] ? 'night' : 'race', r.at[0], r.at[1], r.n, `${r.who}${r.t ? `. Best: ${r.t}` : ''}`, { id: 'run:' + r.id, c: r.c, big: 1 });
    for (const m of this.drive.list) if (!m.npc && m !== this.drive.V && (m.mine || m.at && m.mine !== 0) && (m.mine || hyp(m.x - this.me().x, m.z - this.me().z) < 260)) this.add('ride', m.x, m.z, m.rec?.n || cap(m.q.n.replace(/^(an?|the) /, '')), m.mine ? 'Yours' : 'Parked, with the keys in it', { big: m.mine, small: !m.mine });
    if (this.ship) this.add('ride', SX + 38, SZ - 60, 'Cruise terminal', `The ${NAME.en} sails for ${Object.values(CITIES).filter(c => c !== CITIES[CITY]).map(c => c.n).join(' and ')}`, { zh: '郵輪碼頭', big: 1, c: '#2fb0ff' });
    if (this.arena) { const r = this.arena.rec.w; this.add('play', -396, 50.2, NAMES[CITY][1], `Basketball, five against five. ${r.hoops > 4 ? 'You\'re the champions' : `You\'ve beaten ${r.hoops || 0} of 5 teams`}`, { zh: NAMES[CITY][0], big: 1 }); this.add('play', -423, 79, 'Five-a-side pitch', `Soccer, with boards all round. ${r.soccer > 4 ? 'You\'ve beaten everybody' : `You\'ve beaten ${r.soccer || 0} of 5 teams`}`, { big: 1 }); this.add('play', -444, 53, 'Batting over the river', this.arena.rec.b.bat ? `Your record: ${this.arena.rec.b.bat} points` : 'Ten balls, and the whole river to hit them into', { big: 1 }); }
    { const r = this.arena?.rec, n = r?.w.laser || 0; if (r) this.add('play', -388, -225.6, 'Blackout Laser Tag', n > 3 ? 'Four against four, in the dark. You\'ve beaten everybody' : n ? `Four against four, in the dark. You've beaten ${n} of 4 teams` : 'Four against four, in the dark', { zh: ZAP[0], big: 1 }); }
    { const r = this.arena?.rec, n = r?.w.cue || 0, H = POOLS[CITY]; if (r) this.add('play', H[0], H[1], HALL.en, n > 3 ? 'Eight-ball and nine-ball. You\'ve beaten everybody in there' : n ? `Pool, for money. You've beaten ${n} of the 4 regulars` : 'Pool, for money. Eight-ball, nine-ball and ten trick shots', { zh: HALL.zh }); }
    { const r = this.arena?.rec, n = r?.w['kart_' + CITY] || 0; if (r) this.add('play', -388.8, KART[CITY].z + 13, { taipei: 'Eel Karts', seoul: 'Moonlight Karts', shanghai: 'Dragonback Karts' }[CITY], n > 3 ? 'You\'ve won every race they\'ve got' : n ? `Kart races on the river. You've won ${n} of 4` : 'Kart races on the river, six at a time', { zh: { taipei: '鰻魚卡丁車', seoul: '달빛 카트', shanghai: '龙背卡丁车' }[CITY], big: 1 }); }
    if (this.mill?.R && this.mill.open) { const r = this.mill.rec, R = this.mill.R; this.add('play', R.x + 29.3, R.z + 1, 'The Iron Cloth', `Boxing in the old cotton mill. ${r.n > 6 ? 'You\'ve got the belt' : r.n ? `You\'ve beaten ${r.n} of 7 fighters` : 'One against one, no weapons'}`, { zh: '铁布衫', big: 1 }); }
    for (const [x, z, n, w, zh] of [...(this.garden?.spots() || []), ...(this.towers?.spots() || [])]) this.add('play', x, z, n, w, { zh, big: 1 });
    if (this.rinkAt) { const r = this.S.deck?.rink || {}; this.add('play', this.rinkAt[0], this.rinkAt[1], 'Silver Hall Ice', `Skating all night${r.wins ? `. You've beaten the speed club ${r.wins === 1 ? 'once' : `${r.wins} times`}` : r.show ? `. Your best program: ${r.show.toFixed(1)}` : ''}`, { zh: '실버홀 아이스', big: 1 }); }
    for (const [k, t, s] of [['motors', 'shop', 'New cars, and a fast one on the platform outside'], ['loom', 'shop', 'Clothes, shoes and hats'], ['guns', 'shop', 'Models in front, real guns in back, and a range'], ['movie', 'play', 'Six films, all night']]) { const Z = ROWS[k], n = ROWN[k]; this.add(t, Z.x + 2, Z.z - Z.w / 2, n[1], s, { zh: n[0], big: 1 }); }
    this.add('ride', WORKSHOP.x, WORKSHOP.z, WORKSHOP.en, 'Repairs, paint, tuning, and cars bought and sold', { zh: WORKSHOP.zh, big: 1, c: WORKSHOP.c });
    if (S.foot || this.rider.car) { const h = S.foot && !this.rider.car ? this.rider : this.drive.home; if (h?.x !== undefined) this.add('ride', h.x, h.z, 'Your scooter', 'F calls it to you', { big: 1 }); }
    for (const s of STAMPS) this.add('stamp', s.x, s.z, s.en, S.stamps.has(s.id) ? 'Stamped' : 'You haven\'t been here yet', { zh: s.zh, dim: S.stamps.has(s.id), small: S.stamps.has(s.id) });
    if (CITY === 'taipei') this.add('play', -42, 16, 'Yeguang City', 'Bowling, an arcade, a cinema, shrimp fishing, a big wheel and fifty shops', { zh: '夜光城', big: 1 });
    this.goal = J.target(); this.cards = null;
  }
  title(p) { if (p.R && !p.name) { const n = roomName(p.R); p.name = n.en; p.zh = n.zh; } return p.name; }
  /** is it on the map now, at this zoom, with this kind chosen */
  seen2(p) { if (this.kind) return p.kind === this.kind; return !p.small || this.k > 2.6; }
  all() { return [...this.rooms.filter(p => this.seen2(p)), ...this.pts.filter(p => this.seen2(p) || p === this.sel)]; }
  hit(sx, sy, r) { let b = null, bd = r * r; for (const p of this.vis || []) { const d = (p.sx - sx) ** 2 + (p.sy - sy) ** 2 - (p.big ? 40 : 0); if (d <= bd) { bd = d; b = p; } } return b; }
  tap(sx, sy, r) { const h = this.hit(sx, sy, r); if (h) { this.pick(h); return; } const [x, z] = this.at(sx, sy), [a, b, w, H] = this.box(), u = px(x, z), v = py(x, z); if (u < a || v < b || u > a + w || v > b + H) { this.pick(null); return; } const s = streetAt(x, z); this.pick({ kind: 'pin', x, z, name: s.en, zh: s.zh, what: districtName(x, z) }); }
  pick(p, move) { this.sel = p; if (p) { this.title(p); const w = this.me(); try { const r = route(w.x, w.z, p.x, p.z); p.path = [[w.x, w.z], ...r.pts, [p.x, p.z]]; p.L = r.L; } catch { p.path = null; } if (move) { this.tx = px(p.x, p.z); this.ty = py(p.x, p.z); if (this.tk < 2.2) this.tk = 2.2; this.keep(); } this.snd.tick?.(); } this.info(); this.dirty = 1; }
  show(k, quiet) { this.kind = k; for (const b of $('aKinds').children) b.setAttribute('aria-pressed', b.dataset.k === k); this.sel = null; this.info(); this.dirty = 1; if (k && !quiet) { const n = this.near[0]; if (n) { const w = this.me(), d = hyp(n.x - w.x, n.z - w.z); this.centre(); this.tk = clamp(Math.min(...this.pane().slice(2)) * .42 / Math.max(60, d), this.fit(), 3.4); this.keep(); } } }
  /** the list, or the thing you picked */
  info() {
    const w = this.me(), D = p => hyp(p.x - w.x, p.z - w.z), m = d => d < 995 ? `${Math.max(5, Math.round(d / 5) * 5)} m` : `${(d / 1000).toFixed(1)} km`, s = this.sel, box = $('aInfo'), P = this.S.pin, pic = p => `<svg viewBox="0 0 24 24" aria-hidden="true" style="--c:${p.c || KIND[p.kind]?.[1] || '#46e0ff'}"><path fill-rule="evenodd" d="${KIND[p.kind]?.[2] || PIN}"/></svg>`; this.el.classList.toggle('one', !!s);
    if (s) { this.near = []; const t = s.id && !/^(home|run):/.test(s.id) ? 'Follow this' : s.id?.startsWith('run:') ? 'Show the way' : 'Go here'; box.innerHTML = `<div class="one">${pic(s)}<div><b>${esc(s.name)}</b>${s.zh ? `<i lang="zh">${esc(local(s.zh))}</i>` : ''}<p>${esc([s.what, s.path ? `${m(Math.max(s.L || 0, D(s)))} away` : ''].filter(Boolean).join('. '))}</p></div></div><div class="acts2"><button class="go" data-a="go">${t}</button><button data-a="back">Back</button></div>`; return; }
    const L = this.near = (this.kind ? [...this.rooms, ...this.pts].filter(p => p.kind === this.kind && !(p.dim && p.kind !== 'stamp')) : this.pts.filter(p => p.kind === 'story')).sort((a, b) => D(a) - D(b)).slice(0, this.kind ? 8 : 6); for (const p of L) this.title(p);
    box.innerHTML = (P ? `<div class="set">${pic({ kind: 'pin' })}<div><b>You're heading for ${esc(P.name)}</b></div><button data-a="clear">Clear</button></div>` : '') + `<h3>${this.kind ? `Nearest: ${KIND[this.kind][0].toLowerCase()}` : L.length ? 'On your list' : 'Nothing on your list'}</h3>` + (L.length ? `<ul>${L.map((p, i) => `<li><button data-i="${i}">${pic(p)}<span><b>${esc(p.name)}</b><i>${esc([p.kind === 'shop' || p.kind === 'food' ? '' : p.what, m(D(p))].filter(Boolean).join(', '))}</i></span></button></li>`).join('')}</ul>` : `<p>${this.kind ? 'There aren\'t any here right now.' : 'Pick any place on the map, and you\'ll get directions to it.'}</p>`);
  }
  // ================= going there =================
  go() {
    const p = this.sel, J = this.jobs; if (!p) return; if (p.id) { if (p.q) { this.quests.follow(p.q); J.track = 'side'; } else J.track = p.id; J.qt = this.quests.track; this.drop(1); } else this.set({ x: p.x, z: p.z, name: p.name, R: p.R, free: p.kind === 'pin' }); this.close(); this.ui.pop(p.id ? `Following: ${p.name}` : `Heading for ${p.name}`);
  }
  set(P) { const J = this.jobs; if (J.track !== 'pin') this.was = J.track; this.S.pin = P; J.track = 'pin'; J.qt = this.quests.track; J.sync(); }
  drop(keep) { if (!this.S.pin) return; this.S.pin = null; if (!keep && this.jobs.track === 'pin') { this.jobs.track = this.was || 'main'; this.jobs.sync(); } }
  clear() { this.drop(); }
  /** have you got there? Called while you're playing */
  watch() { const P = this.S.pin, w = this.me(); if (!P) return; const foot = this.S.foot, d = hyp(P.x - w.x, P.z - w.z); if (P.R && foot ? w.room === P.R : d < (foot ? P.R ? 0 : 5 : this.rider.car?.q.med === 'air' ? 24 : 9)) { const n = P.name, on = this.jobs.track === 'pin'; this.drop(); if (on) { this.snd.stamp?.(); this.ui.pop(`You're here: ${n}`); } } }
  // ================= drawing =================
  /** things that never change: buildings from the back of the paper to the front, and where to write the names */
  still() {
    const seen = {}; const [a, b, w, h] = this.box(); for (let v = b; v < b + h; v += 18) for (let u = a; u < a + w; u += 18) { const [x, z] = back(u, v); if (!DISTRICTS[districtAt(x, z)]) continue; const d = districtAt(x, z); (seen[d] ||= []).push([u, v]); }
    this.names = Object.entries(seen).filter(([d, l]) => l.length > (d === 'food' ? 2 : 5)).map(([d, l]) => { const m = [0, 1].map(i => l.reduce((s, p) => s + p[i], 0) / l.length), c = l.reduce((p, q) => hyp(q[0] - m[0], q[1] - m[1]) < hyp(p[0] - m[0], p[1] - m[1]) ? q : p); return { d: DISTRICTS[d], u: c[0], v: c[1], w: Math.max(d === 'food' ? 60 : 0, Math.sqrt(l.length) * 18) }; }).sort((p, q) => q.w - p.w);
    this.b = this.city.blds.map(B => { const r = rect(B.x0, B.z0, B.x1, B.z1), H = (B.n || 3) * (B.fh || 3.3); return { r, H, s: B.seed || B.i * 977, n: B.n || 3 }; }).concat(this.great()).sort((p, q) => p.r[1] + p.r[3] - q.r[1] - q.r[3]); this.trees = CROWNS.map(c => [px(c[0], c[2]), py(c[0], c[2]), Math.min(3.4, 2.1 * (c[3] || 1))]);
  }
  /** the landmarks aren't in the list of buildings, so they're drawn from what you bump into */
  great() {
    const own = slabs.filter(s => s.sp && !['gap', 'bund', 'creek', 'lane', 'bank', 'park', 'yuyuan'].includes(s.sp)), B = this.city.blds, out = []; for (const o of solids) { const w = o.x1 - o.x0, d = o.z1 - o.z0, x = (o.x0 + o.x1) / 2, z = (o.z0 + o.z1) / 2; if (w < 3 || d < 3 || o.h < 3 || o.y0 > 3 || !own.some(s => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) || B.some(b => x > b.x0 - 1 && x < b.x1 + 1 && z > b.z0 - 1 && z < b.z1 + 1)) continue; const sp = own.find(s => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1).sp; out.push({ r: rect(o.x0, o.z0, o.x1, o.z1), H: sp === 'tower' ? Math.min(150, o.h * 3) : sp === 'temple' || sp === 'gate' ? 6 : Math.min(o.h, 24), s: out.length * 3 + 1, n: 8, c: { hub: '#b8692c', tower: '#3f8a88', temple: '#b8502c', gate: '#5a7a4c' }[sp] || '#7a6f8a' }); } return out;
  }
  draw() {
    if (!this.b) this.still(); const cv = this.cv, g = this.g, D = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, k = this.k; if (cv.width !== W * D | 0 || cv.height !== H * D | 0) { cv.width = W * D | 0; cv.height = H * D | 0; } const c = this.mid(), ox = c[0] - this.x * k, oy = c[1] - this.y * k, X = u => ox + u * k, Y = v => oy + v * k; g.setTransform(D, 0, 0, D, 0, 0);
    const R = (q, f) => { g.fillStyle = f; g.fillRect(X(q[0]), Y(q[1]), q[2] * k, q[3] * k); }, box = (x0, z0, x1, z1, f) => R(rect(x0, z0, x1, z1), f), line = (L, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); L.forEach((p, i) => { const a = X(px(...p)), b = Y(py(...p)); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke(); g.setLineDash([]); };
    // land, water, the hill
    g.fillStyle = '#17141c'; g.fillRect(0, 0, W, H); const wx0 = -2000; box(wx0, -900, PROM.x0, 900, '#0d2b38'); { const s = Math.max(26, 26 * k); g.strokeStyle = 'rgba(120,200,220,.07)'; g.lineWidth = 1; g.beginPath(); const q = rect(RIVER.x0, RIVER.z0, RIVER.x1, RIVER.z1); for (let i = 0; i * s < q[3] * k; i++) { const y = Y(q[1]) + i * s; g.moveTo(X(q[0]), y); g.lineTo(X(q[0] + q[2]), y); } g.stroke(); }
    if (SHORE) box(SHORE.x0, SHORE.z0, SHORE.x1, SHORE.z1, '#241f2b'); else box(-900, -900, -586, 900, '#1a1720'); box(PROM.x0, PROM.z0, PROM.x1, PROM.z1, '#2c2834'); box(W0, N0 - 26, E0 + 26, S0 + 26, '#221e29');
    if (!HILL.none) for (let i = 0; i < 5; i++) { const r = HILL.R * (1 - i * .19); g.fillStyle = ['#17301f', '#1b3824', '#204029', '#25492f', '#2b5335'][i]; g.beginPath(); g.arc(X(px(HILL.x, HILL.z)), Y(py(HILL.x, HILL.z)), r * k, 0, TAU); g.fill(); }
    for (const s of slabs) if (s.sp !== 'gap' || 1) box(s.x0, s.z0, s.x1, s.z1, s.sp === 'park' || s.sp === 'yuyuan' ? '#1f3a26' : s.sp === 'temple' || s.sp === 'gate' ? '#4a2420' : '#2e2935');
    // the rest of the city, where you can't go, and then the roads: the wide ones are lit
    for (const q of MAP.beyond || []) if (q[2] > PROM.x0) { box(q[0], q[1], q[2], q[3], '#1e1a24'); } { const e = 900, dim = '#241f2a'; for (const r of VR) if (r.c >= W0 && !r.far) { box(r.c - r.w / 2, S0, r.c + r.w / 2, S0 + e, dim); box(r.c - r.w / 2, N0 - e, r.c + r.w / 2, N0, dim); } for (const r of HR) if (HILL.none || HILL.rect || Math.abs(r.c - HILL.z) > HILL.R) box(E0, r.c - r.w / 2, E0 + e, r.c + r.w / 2, dim); }
    for (const r of VR) for (const [a, b] of r.on) box(r.c - r.w / 2, a, r.c + r.w / 2, b, r.w >= 18 ? '#6a5c52' : '#4c4550'); for (const r of HR) for (const [a, b] of r.on) box(a, r.c - r.w / 2, b, r.c + r.w / 2, r.w >= 18 ? '#6a5c52' : '#4c4550');
    if (k > 1.1) { for (const a of alleys) a.h ? box(a.a, a.c - a.w / 2, a.b, a.c + a.w / 2, '#3b3542') : box(a.c - a.w / 2, a.a, a.c + a.w / 2, a.b, '#3b3542'); }
    if (k > 1.8) for (const r of VR) for (const [a, b] of r.on) line([[r.c, a], [r.c, b]], 'rgba(255,214,130,.34)', Math.max(.6, k * .16), [k * 3, k * 4]); if (k > 1.8) for (const r of HR) for (const [a, b] of r.on) line([[a, r.c], [b, r.c]], 'rgba(255,214,130,.34)', Math.max(.6, k * .16), [k * 3, k * 4]);
    for (const s of SINKS) box(s.x0, s.z0, s.x1, s.z1, '#10323f'); if (BRIDGE) box(RIVER.x0, BRIDGE.z - BRIDGE.w / 2, RIVER.x1, BRIDGE.z + BRIDGE.w / 2, '#6a5c52'); for (const p of PIERS) box(p.x0, p.z0, p.x1, p.z1, '#4c4550'); if (this.ship) { const P = (a, s) => { const x = SX + a, z = SZ - s; return [X(px(x, z)), Y(py(x, z))]; }, deck = (a0, s0, a1, s1, f) => box(SX + a0, SZ - s1, SX + a1, SZ - s0, f); box(PIER.x0, PIER.z0, PIER.x1, PROM.z0 + 1, '#2c2834'); box(SX + 29, SZ - 92, SX + 47, SZ - 62, '#54606e'); g.beginPath(); for (let i = 0; i <= 50; i++) g.lineTo(...P(beam(i * LEN / 50, 12), i * LEN / 50)); for (let i = 50; i >= 0; i--) g.lineTo(...P(-beam(i * LEN / 50, 12), i * LEN / 50)); g.closePath(); g.fillStyle = '#e4e9f1'; g.fill(); g.strokeStyle = '#2fb0ff'; g.lineWidth = Math.max(1.5, 1.1 * k); g.stroke(); for (const s of [-1, 1]) deck(s > 0 ? 7.5 : -18, 22, s > 0 ? 18 : -7.5, 110, '#a87848'); deck(-18, 110, 18, 176, '#a87848'); deck(-6.5, 22, 6.5, 97, '#5a3f5c'); deck(-6, 112, 6, 132, '#3fd0f0'); for (const s of [-1, 1]) deck(s * 13 - 3, 55, s * 13 + 3, 63, '#3fd0f0'); } if (hillPath.length) line([...(HILL.from ? [[290, 85]] : []), ...hillPath], '#6a5c52', 7 * k);
    if (MARKET.b > 1) { MARKET.h ? box(MARKET.a, MARKET.c - 7, MARKET.b, MARKET.c + 7, '#8a4a26') : box(MARKET.c - 7, MARKET.a, MARKET.c + 7, MARKET.b, '#8a4a26'); }
    // buildings, a little from the south, so that the tall ones stand up
    const up = .17 * k; for (const B of this.b) { const [a, b, w, h] = B.r, x = X(a), y = Y(b), e = Math.min(B.H, 150) * up; if (x > W || y - e > H || x + w * k < 0 || y + h * k < 0) continue; const t = clamp((B.n - 2) / 14, 0, 1), s = B.s % 5; g.fillStyle = '#1a1720'; g.fillRect(x, y + h * k - e, w * k, e); g.fillStyle = B.c || `rgb(${66 + t * 44 + s * 2 | 0},${55 + t * 38 + s | 0},${74 + t * 52 | 0})`; g.fillRect(x, y - e, w * k, h * k); if (k > 1.5) { g.fillStyle = NEON[B.s % NEON.length]; g.globalAlpha = .75; g.fillRect(x, y + h * k - e, w * k, Math.max(1, k * .22)); g.globalAlpha = 1; if (k > 3.2 && e > 5) { g.fillStyle = 'rgba(255,214,150,.4)'; for (let j = 0; j < w / 3.2 - .6; j++) if ((B.s >> j % 13) & 1) g.fillRect(x + (j * 3.2 + 1.2) * k, y + h * k - e * .72, 1.5 * k, e * .4); } } }
    if (k > 1.3) { g.fillStyle = 'rgba(66,128,74,.85)'; for (const t of this.trees) { const x = X(t[0]), y = Y(t[1]); if (x < -9 || y < -9 || x > W + 9 || y > H + 9) continue; g.beginPath(); g.arc(x, y, t[2] * k, 0, TAU); g.fill(); } }
    for (const d of DECKS) { g.fillStyle = 'rgba(190,175,205,.42)'; const q = rect(d.x0, d.z0, d.x1, d.z1); g.fillRect(X(q[0]), Y(q[1]), q[2] * k, q[3] * k); } if (CITY === 'taipei') line([[0, -300], [0, 300]], '#c9a04a', Math.max(2, 2.6 * k));
    this.words(g, X, Y, k, W, H);
    // the way there
    const w = this.me(), way = this.sel?.path || (this.path?.()?.length ? [[w.x, w.z], ...this.path()] : null); if (way) { line(way, 'rgba(10,8,14,.8)', 8); line(way, this.sel ? '#46e0ff' : '#ffd31c', 4.5); }
    // what's there
    const V = this.vis = []; for (const p of this.all()) { [p.sx, p.sy] = this.on2(p.x, p.z); if (p.sx < -20 || p.sy < -20 || p.sx > W + 20 || p.sy > H + 20) continue; V.push(p); } V.sort((a, b) => !!a.big - !!b.big || a.sy - b.sy); const taken = []; for (const p of V) this.icon(g, p, taken, k); this.names2(g, V, k);
    const P = this.S.pin; if (P) this.mark(g, P, '#46e0ff'); if (this.sel?.kind === 'pin') this.mark(g, this.sel, '#46e0ff'); const h = this.sel && this.sel.kind !== 'pin' ? this.sel : this.hov; if (h?.sx !== undefined) { this.title(h); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(h.sx, h.sy, (h.small && !this.kind ? 8 : 13) + 2, 0, TAU); g.stroke(); this.tag(g, h.name, h.sx, h.sy - 21); }
    { const [x, y] = this.on2(w.x, w.z), v = this.S.foot ? w.h ?? w.yaw : this.rider.h, a = Math.atan2(px(Math.sin(v), Math.cos(v)), -py(Math.sin(v), Math.cos(v))); g.save(); g.translate(x, y); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.fill(); g.rotate(a); g.fillStyle = '#fff'; g.strokeStyle = '#17141c'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.stroke(); g.fill(); g.restore(); }
    if (this.cross) { const m = this.mid(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(m[0] + a * 5, m[1] + b * 5); g.lineTo(m[0] + a * 13, m[1] + b * 13); } g.stroke(); }
    { const m = [50, 100, 200, 400, 800].find(q => q * k > 70) || 800, p = this.pane(), x = p[0] + p[2] - 24 - m * k, y = p[1] + p[3] - 26; g.strokeStyle = 'rgba(255,246,226,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y); g.lineTo(x + m * k, y); g.lineTo(x + m * k, y - 6); g.stroke(); g.font = '700 13px NS,sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,246,226,.9)'; g.fillText(`${m} m`, x + m * k / 2, y - 7); }
  }
  /** districts from far away, streets from nearer */
  words(g, X, Y, k, W, H) {
    const Q = this.wb = [], hit = q => Q.some(o => o[0] < q[2] && o[2] > q[0] && o[1] < q[3] && o[3] > q[1]); g.textAlign = 'center'; g.textBaseline = 'middle'; const far = clamp((2.9 - k) / .8, 0, 1); if (far > .02) for (const n of this.names) { const s = clamp(n.w * k * .1, 13, 34), x = X(n.u), y = Y(n.v); if (x < -200 || x > W + 200 || y < -60 || y > H + 60 || hit([x - s * 2, y - s, x + s * 2, y + s * .8])) continue; g.globalAlpha = far * .92; g.lineJoin = 'round'; g.strokeStyle = 'rgba(15,11,20,.72)'; g.lineWidth = s * .26; g.fillStyle = '#fff1d2'; g.font = `900 ${s * 1.1}px GR,NS,sans-serif`; const z = local(n.d.zh); g.strokeText(z, x, y - s * .52); g.fillText(z, x, y - s * .52); g.font = `700 ${Math.max(12, s * .56)}px NS,sans-serif`; g.lineWidth = s * .2; g.strokeText(n.d.en, x, y + s * .42); g.fillText(n.d.en, x, y + s * .42); g.globalAlpha = 1; if (far > .25) { const w = Math.max(g.measureText(n.d.en).width, s * 1.1 * z.length) / 2 + 6; Q.push([x - w, y - s * 1.15, x + w, y + s * .85, n.d.en]); } }
    if (k < 1.15) return; const s = clamp(k * 4.6, 11.5, 17), p = this.pane(); g.font = `700 ${s}px NS,sans-serif`; g.lineJoin = 'round';
    for (const [L, h] of [[VR, 0], [HR, 1]]) for (const r of L) { if (!r.en) continue; const [a, b] = r.on.reduce((m, q) => q[1] - q[0] > m[1] - m[0] ? q : m), t = `${local(r.zh)}  ${r.en}`, across = h ? !!XX : !XX, len = g.measureText(t).width; if ((b - a) * k < len * 1.2) continue; const at = q => h ? [X(px(q, r.c)), Y(py(q, r.c))] : [X(px(r.c, q)), Y(py(r.c, q))]; let A = at(a), B = at(b); const i = across ? 0 : 1, lo = p[i] + 30, hi = p[i] + p[i + 2] - 30; let m = Math.max(Math.min(A[i], B[i]), lo), n = Math.min(Math.max(A[i], B[i]), hi); if (n - m < len) continue; for (let c = 0, N = Math.max(1, Math.floor((n - m) / 760)); c < N; c++) { if (this.wb.some(o => o[4] === r.en)) continue; const v0 = m + (n - m) * (c + .5) / N, lim = (n - m) / N / 2 - len / 2; let x, y, ok = 0; for (let t = 0; t < 9 && !ok; t++) { const d = (t % 2 ? 1 : -1) * (t + 1 >> 1) * Math.min(90, lim / 4), v = v0 + d; if (Math.abs(d) > lim + 1) break; x = across ? v : A[0]; y = across ? A[1] : v; const q = across ? [x - len / 2 - 4, y - s * .6, x + len / 2 + 4, y + s * .6] : [x - s * .6, y - len / 2 - 4, x + s * .6, y + len / 2 + 4]; if (!hit(q)) { ok = 1; Q.push(q); } } if (!ok) continue; g.save(); g.translate(x, y); if (!across) g.rotate(-Math.PI / 2); g.strokeStyle = 'rgba(18,14,24,.85)'; g.lineWidth = s * .28; g.strokeText(t, 0, 0); g.fillStyle = '#e8d9bd'; g.fillText(t, 0, 0); g.restore(); } }
  }
  icon(g, p, k) {
    const c = p.c || KIND[p.kind][1], dot = p.small && !(this.kind && k > 1.5) && k < 4.2; g.globalAlpha = p.dim ? .5 : 1; if (dot) { g.fillStyle = c; g.strokeStyle = 'rgba(15,11,20,.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.sx, p.sy, this.kind ? 4.5 : 3.4, 0, TAU); g.fill(); g.stroke(); g.globalAlpha = 1; return; }
    const r = (p.big ? 13 : 10.5) * clamp(.42 + k * .36, .66, 1); g.fillStyle = c; g.strokeStyle = '#17121b'; g.lineWidth = 2.5; g.beginPath(); g.arc(p.sx, p.sy, r, 0, TAU); g.fill(); g.stroke(); const s = r * 1.42 / 24; g.save(); g.translate(p.sx - 12 * s, p.sy - 12 * s); g.scale(s, s); g.fillStyle = '#17121b'; g.fill(SHAPE[p.kind] ||= new Path2D(KIND[p.kind][2]), 'evenodd'); g.restore(); g.globalAlpha = 1;
  }
  /** shop names, once there's room for them, and the names of the sights a good while before that. Two never sit on top of each other */
  names2(g, V, k) {
    const L = V.filter(p => p.kind === 'stamp' ? k > 1.5 && k < 9 : p.small ? k > 4.6 : p.kind === 'home' || p.kind === 'help' ? k > 3 : p.zh && k > 1.5), B = V.filter(p => !p.small || k > 4.2).map(p => [p.sx - 11, p.sy - 11, p.sx + 11, p.sy + 11, p]).concat(this.wb.map(q => q.slice(0, 4))); g.font = '700 12.5px NS,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(15,11,20,.88)';
    for (const p of L.sort((a, b) => !!a.small - !!b.small)) { this.title(p); const w = g.measureText(p.name).width / 2 + 3, y = p.sy + 20, q = [p.sx - w, y - 8, p.sx + w, y + 8, p]; if (p === this.sel || B.some(o => o[4] !== p && o[0] < q[2] && o[2] > q[0] && o[1] < q[3] && o[3] > q[1])) continue; B.push(q); g.fillStyle = p.small ? '#efe2c8' : '#fff'; g.strokeText(p.name, p.sx, y); g.fillText(p.name, p.sx, y); }
  }
  mark(g, p, c) { const [x, y] = this.on2(p.x, p.z), s = 1.75; g.save(); g.translate(x - 12 * s, y - 22.4 * s); g.scale(s, s); g.fillStyle = c; g.strokeStyle = '#17121b'; g.lineWidth = 1.5; const q = SHAPE.pin ||= new Path2D(PIN); g.stroke(q); g.fill(q, 'evenodd'); g.restore(); }
  tag(g, t, x, y) { g.font = '700 14px NS,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(t).width + 18, p = this.pane(); x = clamp(x, p[0] + w / 2 + 6, p[0] + p[2] - w / 2 - 6); y = Math.max(20, y); g.fillStyle = '#fff6e2'; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - 12, w, 24, 6) : g.rect(x - w / 2, y - 12, w, 24); g.fill(); g.fillStyle = '#1f1613'; g.fillText(t, x, y + 1); }
}
const NEON = ['#ff3a7a', '#2fe0ff', '#ffb347', '#9a6bff', '#3dff9a', '#ff5a3a', '#4b8bff', '#ffe14b'], cap = s => s[0].toUpperCase() + s.slice(1);
const districtName = (x, z) => DISTRICTS[districtAt(x, z)]?.en || '';

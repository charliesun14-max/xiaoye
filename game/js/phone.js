// Your phone. Tab takes it out. The street carries on while you look at it, and you can walk about with it in your hand.
// APPS is what's on it. Each has a picture, and either a page() that fills the screen or a go() that puts the phone away and does something.
import { CITY } from './where.js';
import { SHOP } from './garage.js';
import { STATIONS } from './audio.js';
import { soFar } from './sofar.js';
import { KIND } from './weather.js';
import { act, base } from './acts.js';
import { rng } from './core.js';
import { $ } from './ui.js';

const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const pick = a => a[Math.random() * a.length | 0];
const G = {
  food: 'M3 11h18a9 9 0 0 1-5 8v1.500H8V19a9 9 0 0 1-5-8zM8 3.200c1.400 1.500-1.200 2.600 0 5.300h-1.500C5.400 6 7.800 5 6.700 3.200zm4.500 0c1.400 1.500-1.200 2.600 0 5.300H11C9.900 6 12.300 5 11.200 3.200zm4.500 0c1.400 1.500-1.200 2.600 0 5.300h-1.500c-1.100-2.500 1.300-3.500.2-5.300z',
  heart: 'M12 20.500C5.500 16 2.500 12.700 2.500 8.900A4.900 4.900 0 0 1 12 6.900a4.900 4.900 0 0 1 9.500 2c0 3.800-3 7.100-9.500 11.600z',
  crew: 'M8 4.2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm8 0a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM2.500 19c0-4 2.300-6.800 5.500-6.800 1.600 0 2.900.7 4 1.800 1.100-1.100 2.400-1.800 4-1.800 3.200 0 5.500 2.800 5.500 6.800z',
  biz: 'M4 4h16l1.500 5a2.700 2.700 0 0 1-2 3V20.500h-6V15h-3.500v5.500h-5.500V12a2.700 2.700 0 0 1-2-3zm1.700 2l-.9 3h14.400l-.9-3z',
  rec: 'M7 3h10v2.2h3.2v2.6a4.6 4.6 0 0 1-4.1 4.6 5.2 5.2 0 0 1-3 2.3V17h3.4v3.4H7.5V17h3.4v-2.3a5.2 5.2 0 0 1-3-2.3 4.6 4.6 0 0 1-4.1-4.6V5.2H7zm0 4.2H5.8v.6A2.6 2.6 0 0 0 7.2 10 9 9 0 0 1 7 8.300zm10 0v1.1a9 9 0 0 1-.2 1.7 2.6 2.6 0 0 0 1.4-2.2v-.6z',
  sky: 'M7.5 9.2a4.8 4.8 0 0 1 9.3-1.2 4 4 0 0 1 .9 7.9H6.8a3.4 3.4 0 0 1 .7-6.7zM8.2 17.5h1.9l-1.3 3.7H6.9zm4 0h1.9l-1.3 3.7h-1.9zm4 0h1.9l-1.3 3.7h-1.9z',
  map: 'M12 2.6a6.6 6.6 0 0 1 6.6 6.6c0 4.9-6.6 12-6.6 12s-6.6-7.1-6.6-12A6.6 6.6 0 0 1 12 2.6zm0 4.2a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8z', msg: 'M4 4.5h16a1.5 1.5 0 0 1 1.5 1.5v9.6a1.5 1.5 0 0 1-1.5 1.5h-8.4L7 21v-3.9H4a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 4 4.5z', call: 'M6.7 3.2l3 .5 1 4-2 1.7c1 2.4 3.4 4.8 5.9 5.9l1.7-2 4 1 .5 3c-.4 1.9-1.8 2.9-3.6 2.9C9.6 20.2 3.8 14.4 3.8 6.8c0-1.8 1-3.2 2.9-3.6z', car: 'M5 11l1.7-4.6A2 2 0 0 1 8.6 5h6.8a2 2 0 0 1 1.9 1.4L19 11a2 2 0 0 1 2 2v5h-2v2h-3v-2H8v2H5v-2H3v-5a2 2 0 0 1 2-2zm2.2-.2h9.6l-1.3-3.6H8.5z', job: 'M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.6L12 17.2 6.1 20.4l1.3-6.6L2.5 9.3l6.6-.8z', fam: 'M12 4a3.2 3.2 0 1 1 0 6.4A3.2 3.2 0 0 1 12 4zM5.6 7.4a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm12.8 0a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM12 11.8c3 0 5.2 2 5.2 4.8V20H6.8v-3.4c0-2.8 2.2-4.8 5.2-4.8zM5.2 13.6c-2 .3-3.7 1.7-3.7 3.9V20h3.6v-3.4c0-1.1 0-2.1.1-3zm13.6 0c2 .3 3.7 1.7 3.7 3.9V20h-3.6z',
  places: 'M8 3.5h8l-1.2 7.3h4.7V16h-15v-5.2h4.7zM5 18h14v2.6H5z', radio: 'M9 4l11-2.2v13.4a3 3 0 1 1-2-2.8V6.6l-7 1.4v9.4a3 3 0 1 1-2-2.8z', cam: 'M8.6 5l1.2-1.8h4.4L15.4 5H19a2 2 0 0 1 2 2v10.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM12 8a4.2 4.2 0 1 0 0 8.4A4.2 4.2 0 0 0 12 8z', set: 'M10.3 2.5h3.4l.5 2.6 1.7.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.7 2.6.5v3.4l-2.6.5-.7 1.7 1.5 2.2-2.4 2.4-2.2-1.5-1.7.7-.5 2.6h-3.4l-.5-2.6-1.7-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.7-2.6-.5v-3.4l2.6-.5.7-1.7-1.5-2.2 2.4-2.4 2.2 1.5 1.7-.7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', taxi: 'M9.5 2.5h5V5h1a2 2 0 0 1 1.9 1.4L19 11a2 2 0 0 1 2 2v5h-2v2h-3v-2H8v2H5v-2H3v-5a2 2 0 0 1 2-2l1.6-4.6A2 2 0 0 1 8.5 5h1zM7.2 10.8h9.6l-1.3-3.6h-7z', view: 'M12 5c5 0 8.6 3.7 10 7-1.4 3.3-5 7-10 7s-8.6-3.7-10-7c1.4-3.3 5-7 10-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z' };
/** what she says when there's nothing pressing */
const EASY = ['Nothing\'s on fire. Go and eat something. And don\'t say you already have.', 'You could help somebody. There\'s always somebody. Look on your map for who\'s asking.', 'Go home and sleep. The city will still be a mess in the morning.', 'There are people racing by the river. I didn\'t tell you that.'];

export class Phone {
  /** c: S ui snd env clock money inp walk rider drive garage taxi jobs quests atlas safe brawl do: { book tab photo pause view } */
  constructor(c) {
    Object.assign(this, c, { on: 0, app: null, new: 0, msgs: [], t: 0 }); const s = this.el = el('section'); s.id = 'phone'; s.className = 'off'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Your phone');
    s.innerHTML = '<div class="scr"><div class="phbar"><b id="phT"></b><button id="phX">Put away</button></div><div id="phB"></div><button id="phHome">Home</button></div>'; document.body.append(s); this.wall(); $('phX').onclick = () => this.close(); $('phHome').onclick = () => this.home(); $('hPhone').onclick = () => this.toggle();
    addEventListener('keydown', e => { if (!this.on) return; const c = e.code, B = [...s.querySelectorAll('button:not([disabled])')], a = document.activeElement, i = B.indexOf(a); if (c === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); this.close(); return; } if (c === 'Escape' || c === 'Backspace') { e.stopImmediatePropagation(); this.app ? this.home() : this.close(); return; } if (/^Arrow/.test(c)) { e.preventDefault(); e.stopImmediatePropagation(); this.move(B, i, c); return; } if ((c === 'Enter' || c === 'KeyE') && i >= 0) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) a.click(); } }, true);
    // everything anybody tells you is kept
    // everything anybody says is kept here, but only what really came by phone counts as unread
    const S = this.snd, m0 = S?.msg?.bind(S); let mt = -1e9; if (m0) S.msg = () => { mt = performance.now(); m0(); };
    const t = this.ui.toast.bind(this.ui); this.ui.toast = (who, text, ms) => { t(who, text, ms); if (ms !== undefined && ms < 2000) return; this.msgs.push({ who, text, at: this.clock(this.env.hour) }); if (this.msgs.length > 60) this.msgs.shift(); if ((this.app !== 'msg' || !this.on) && performance.now() - mt < 1500) { mt = -1e9; this.new++; } this.badge(); if (this.on && this.app === 'msg') this.open('msg'); };
    this.apps = this.list();
  }
  list() {
    const go = f => () => { this.close(); f(); }; return [
      { id: 'map', n: 'Map', c: '#2f9a62', go: go(() => this.atlas.open()) },
      { id: 'job', n: 'Jobs', c: '#c98a12', page: b => this.jobsPage(b) },
      { id: 'msg', n: 'Messages', c: '#2a7ac8', page: b => this.messages(b) },
      { id: 'call', n: 'Calls', c: '#2a9a4a', page: b => this.calls(b) },
      { id: 'car', n: 'Garage', c: '#b8442a', page: b => this.cars(b) },
      { id: 'biz', n: 'Business', c: '#2f8a5a', page: b => this.turf.page(b, this) },
      { id: 'rec', n: 'Record', c: '#b88a1a', page: b => this.record.page(b, this) },
      { id: 'food', n: 'Food', c: '#c0503a', page: b => this.eats.page(b, this) },
      { id: 'heart', n: 'People', c: '#b83a62', page: b => this.quests.hearts.page(b, this) },
      { id: 'crew', n: 'Crew', c: '#b86a2a', page: b => this.posse.page(b, this) },
      { id: 'fam', n: 'Family', c: '#8a2a3a', go: go(() => { this.do.book(true); this.do.tab(2); }) },
      { id: 'places', n: 'Places', c: '#7a5a2a', go: go(() => { this.do.book(true); this.do.tab(1); }) },
      { id: 'radio', n: 'Radio', c: '#c0367a', page: b => this.radio(b) },
      { id: 'sky', n: 'Weather', c: '#4a7ab8', page: b => this.weatherPage(b) },
      { id: 'cam', n: 'Camera', c: '#4a5058', page: b => this.photo.page(b, this) },
      { id: 'view', n: 'View', c: '#2a6a7a', go: () => this.do.view() },
      { id: 'set', n: 'Settings', c: '#3a4048', go: go(() => this.do.pause(true)) }];
  }
  // ================= taking it out and putting it away =================
  toggle() { this.on ? this.close() : this.show(); }
  show(app) {
    const S = this.S; if (S.mode !== 'ride' || S.film > 0 || this.jobs.job('op')) return; if (this.jobs.fighting) { this.ui.pop('Not in the middle of this'); return; } this.on = 1; document.exitPointerLock?.(); this.el.classList.remove('off'); requestAnimationFrame(() => this.el.classList.add('up')); document.body.classList.add('phoning'); app ? this.open(app) : this.home(); this.snd.tick?.(); this.hold(1);
  }
  close() { if (!this.on) return; this.on = 0; this.el.classList.remove('up'); document.body.classList.remove('phoning'); clearTimeout(this.ct); this.ct = setTimeout(() => { if (!this.on) this.el.classList.add('off'); }, 230); document.activeElement?.blur?.(); this.hold(0); }
  /** in your hand, if your hand is free */
  hold(on) { const m = this.walk.foot.m, free = this.S.foot && !m.gun && !this.brawl.armed; if (on && free && !this.held) { this.held = this.S.phone = 1; base(m, 'phone'); } else if (!on && this.held) { this.held = this.S.phone = 0; if (this.S.foot && !m.gun) base(m, null); } }
  badge() { const n = $('phNew'); if (n) { n.textContent = this.new > 9 ? '9+' : this.new || ''; n.classList.toggle('off', !this.new); } }
  move(B, i, c) {
    if (i < 0) { B[1]?.focus(); return; } const r = B[i].getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, dx = c === 'ArrowRight' ? 1 : c === 'ArrowLeft' ? -1 : 0, dy = c === 'ArrowDown' ? 1 : c === 'ArrowUp' ? -1 : 0; let b = null, bs = 1e9; for (const q of B) { if (q === B[i]) continue; const k = q.getBoundingClientRect(), a = k.x + k.width / 2 - x, d = k.y + k.height / 2 - y, f = a * dx + d * dy, s = Math.abs(a * dy) + Math.abs(d * dx); if (f < 6) continue; const v = f + s * 2.2; if (v < bs) { bs = v; b = q; } } (b || B[i]).focus(); b?.scrollIntoView?.({ block: 'nearest' }); this.snd.tick?.();
  }
  // ================= its pages =================
  home() {
    this.app = null; $('phT').textContent = ''; const b = $('phB'); b.textContent = ''; b.className = 'h'; const t = el('div', 'big'); t.append(el('b', '', this.clock(this.env.hour)), el('span', '', this.sky())); b.append(t); const g = el('div', 'apps'); for (const a of this.apps) { const q = el('button'), i = el('i'); q.dataset.app = a.id; i.style.background = a.c; i.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${G[a.id]}"/></svg>`; if (a.id === 'msg' && this.new) i.append(el('em', '', this.new > 9 ? '9+' : this.new)); q.append(i, el('span', '', a.n)); q.onclick = () => a.page ? this.open(a.id) : a.go(); g.append(q); } b.append(g); $('phHome').classList.add('off'); if (this.last) b.querySelector(`[data-app=${this.last}]`)?.focus({ preventScroll: true }); else g.firstChild.focus({ preventScroll: true });
  }
  sky() { return `${{ taipei: 'Taipei', seoul: 'Seoul', shanghai: 'Shanghai' }[CITY]}, ${this.weather.name.toLowerCase()}`; }
  weatherPage(b) { const W = this.weather, a = W.ahead(); this.row(b, W.name, 'Right now').classList.add('on'); if (a) this.row(b, a[0], a[1][0].toUpperCase() + a[1].slice(1)); if (!this.S.free) return; b.append(el('h3', '', 'Choose it yourself')); for (const [k, v] of [[null, 'Let it change by itself'], ...Object.entries(KIND).map(([k, q]) => [k, q.n])]) { const on = (this.S.wx || null) === k; this.row(b, v, '', on ? '' : 'Choose', () => { W.set(k); this.open('sky'); }).classList.toggle('on', on); } }
  open(id) { const a = this.apps.find(q => q.id === id), b = $('phB'); if (!a?.page) return; const same = this.app === id, top = same ? b.scrollTop : 0; this.app = this.last = id; $('phT').textContent = this.clock(this.env.hour); b.textContent = ''; b.className = 'p'; b.append(el('h2', '', a.n)); $('phHome').classList.remove('off'); a.page(b); b.scrollTop = top; if (!same) (b.querySelector('button') || $('phHome')).focus({ preventScroll: true }); }
  row(b, t, s, act1, f, off) { const r = el('div', 'gr'), l = el('p'); l.append(el('b', '', t), el('span', '', s || '')); r.append(l); if (act1) { const q = el('button', '', act1); q.disabled = !!off; q.onclick = f; r.append(q); } b.append(r); return r; }
  messages(b) { this.new = 0; this.badge(); if (!this.msgs.length) { b.append(el('p', 'no', 'Nobody\'s written to you yet.')); return; } for (const m of [...this.msgs].reverse()) { const d = el('div', 'ms'); d.append(el('b', '', m.who), el('time', '', m.at), el('p', '', m.text)); b.append(d); } }
  jobsPage(b) {
    const J = this.jobs, L = J.all(), at = J.track === 'side' ? 'q:' + J.quests.track?.id : J.track; if (!L.length) { b.append(el('p', 'no', this.S.free ? 'Nothing on. Anybody in the street with a mark over their head has something for you.' : 'Nothing on right now. Talk to people.')); this.night?.page(b, this); return; }
    for (const k of L) { const j = J.list.find(q => q.id === k), q = J.quests.act.find(q => 'q:' + q.id === k), M = k === 'main' && J.main(), [t, s] = M ? [M.dish, 'The story'] : k === 'order' ? ['Your delivery', 'Before it gets cold'] : k === 'pin' ? [this.S.pin?.name || 'The place you marked', 'On your map'] : j ? [j.t, j.who?.name ? `For ${j.who.name}` : 'The family'] : [q?.def.t || 'A job', `For ${q?.g.n || q?.name || 'somebody'}`]; this.row(b, t, s, k === at ? '' : 'Follow', () => { J.follow(k); this.open('job'); }).classList.toggle('on', k === at); } this.night?.page(b, this);
  }
  calls(b) {
    const S = this.S, ring = f => { this.close(); if (S.foot) act(this.walk.foot.m, 'call'); f(); }, at = this.taxi.V; const at1 = S.foot && this.walk.foot.room, sea = at1 && at1.b?.ship && !at1.land; if (sea) { const out = this.walk.ship.voyage.at !== 'dock'; b.append(el('p', 'no', out ? 'No signal. There\'s nothing but water out here, and nobody who could come for you.' : 'Nobody can drive to you while you\'re on the ship. The gangway is on Deck 2.')); if (out) return; } if (!sea) for (const c of this.quests.cars.calls()) this.row(b, c.n, c.why, 'Call', () => ring(c.f)).classList.add('on'); if (!sea) this.row(b, 'A taxi', this.taxi.on ? 'You\'re sitting in one' : at ? 'On its way to you' : 'Takes you anywhere with a road', at ? '' : 'Call', () => ring(() => this.taxi.call()), !S.foot); if (!sea) this.row(b, SHOP.who, `${SHOP.en}. He\'ll have one of your cars driven over`, 'Call', () => this.open('car'));
    this.row(b, 'Auntie Lan', 'Ask her what to do now', 'Call', () => ring(() => { const n = !S.free && soFar(this.jobs).now; setTimeout(() => this.ui.toast('Auntie Lan', n || pick(EASY), 7500), 1200); })); if (S.foot && !sea) this.row(b, 'Your scooter', 'F does the same', 'Fetch', () => { this.close(); this.walk.call(); });
  }
  cars(b) { const S = this.S; if (!S.cars.length) { b.append(el('p', 'no', `You don\'t own a car yet. ${SHOP.who} sells them, and he\'ll put new plates on anything you drive in. ${SHOP.en} is on your map.`)); return; } for (const q of S.cars) b.append(this.garage.line(q, (t, s, a, f, o) => this.row(b, t, s, a, f, o))); }
  radio(b) { STATIONS.forEach((s, i) => { this.row(b, s.en, s.zh, this.snd.st === i ? '' : 'Play', () => { this.snd.start(); this.snd.setStation(i); this.ui.set('radio', s.en); this.open('radio'); }).classList.toggle('on', this.snd.st === i); }); }
  /** the picture behind it all: this city, tonight */
  wall() {
    const c = document.createElement('canvas'), g = c.getContext('2d'), r = rng({ taipei: 7, seoul: 21, shanghai: 33 }[CITY]), W = c.width = 300, H = c.height = 600; const K = { taipei: ['#071a22', '#0f3a3c', ['#ff8a3a', '#2fe0c8', '#ffd31c']], seoul: ['#0a0f2a', '#1f2f5a', ['#ff4a6a', '#5ad0ff', '#ffd9a0']], shanghai: ['#0a0a1c', '#3a1f3a', ['#ffb02a', '#ff5a8a', '#8ae0ff']] }[CITY], s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, K[0]); s.addColorStop(1, K[1]); g.fillStyle = s; g.fillRect(0, 0, W, H);
    for (let l = 0; l < 3; l++) for (let x = -20; x < W; x += 24 + r() * 26) { const w = 22 + r() * 30, h = 90 + r() * (240 - l * 50), y = H - h; g.fillStyle = ['#12303a', '#0c1f28', '#060d12'][l]; g.globalAlpha = .9; g.fillRect(x, y, w, h); g.globalAlpha = .75; g.fillStyle = K[2][r() * 3 | 0]; if (r() < .5) g.fillRect(x + (r() < .5 ? 0 : w - 2), y, 2, h * .7); else g.fillRect(x, y, w, 2); for (let q = y + 9; q < H; q += 9) for (let p = x + 5; p < x + w - 5; p += 7) if (r() < .24) { g.globalAlpha = .25 + r() * .5; g.fillStyle = r() < .7 ? '#ffd9a0' : K[2][r() * 3 | 0]; g.fillRect(p, q, 3, 4); } } g.globalAlpha = 1;
    if (CITY === 'taipei') { g.fillStyle = '#0b2a30'; for (let i = 0; i < 8; i++) { const w = 34 - i * .8, y = 420 - i * 30; g.beginPath(); g.moveTo(212 - w / 2 + 4, y); g.lineTo(212 - w / 2, y - 28); g.lineTo(212 + w / 2, y - 28); g.lineTo(212 + w / 2 - 4, y); g.fill(); } g.fillRect(210, 130, 4, 60); g.fillStyle = K[2][1]; for (let i = 0; i < 8; i++) g.fillRect(196, 391 - i * 30, 32, 1.5); } this.el.firstChild.style.backgroundImage = `linear-gradient(rgba(4,8,12,.25),rgba(4,8,12,.45)),url(${c.toDataURL('image/png')})`;
  }
  step(dt) { if (!this.on) return; if (this.S.mode !== 'ride' || this.jobs.fighting) { this.close(); return; } this.t += dt; if (this.t > .5) { this.t = 0; const h = this.app ? $('phT') : this.el.querySelector('.big b'); if (h) h.textContent = this.clock(this.env.hour); if (this.app === 'car' || this.app === 'biz') { const i = [...this.el.querySelectorAll('button')].indexOf(document.activeElement); this.open(this.app); [...this.el.querySelectorAll('button')][i]?.focus({ preventScroll: true }); } } if (this.held && (!this.S.foot || this.walk.foot.m.gun)) this.held = this.S.phone = 0; }
}

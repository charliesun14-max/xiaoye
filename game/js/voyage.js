// The crossing: casting off, open water, and coming in to the next city.
// The ship and everybody aboard stay where they are, and the world moves. Each frame is drawn twice over the same depth: first the shore, seen from
// where she would really be (sail.M), and then the ship.
import { THREE, GB, col, clamp, lerp, damp, smooth, rng, UVW } from './core.js';
import { U, COMMON } from './render.js';
import { CITY, CITIES } from './where.js';
import { K } from './hull.js';
import { SX, SZ, LEN, beam, deckY } from './shipplan.js';
import { store, travel } from './keep.js';
import { PIER } from './pier.js';
import { money } from './ui.js';

const PI = Math.PI, CX = SX, CZ = SZ - LEN / 2, Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1), ONE = new THREE.Vector3(1, 1, 1);
const SEA = 200, TOP = 15, DAY = { taipei: 0, seoul: 1, shanghai: 2 };
/** coming in: [seconds, how far from the berth in x and z, which way she is turned]. She comes down from the north, swings round off the quay and goes astern to it */
const IN = [[0, -580, -1450, -2.8], [30, -420, -1020, -2.74], [48, -270, -730, -2.3], [66, -178, -540, -1.1], [84, -135, -430, -.16], [100, -84, -305, 0], [118, -38, -150, 0], [134, -16, -40, 0], [144, -8, 0, 0], [153, 0, 0, 0]];
function track(t) { // a smooth line through all of them
  const n = IN.length; t = clamp(t, 0, IN[n - 1][0]); let i = 0; while (i < n - 2 && IN[i + 1][0] < t) i++; const a = IN[i], b = IN[i + 1], p = IN[i - 1], q = IN[i + 2], h = b[0] - a[0], u = (t - a[0]) / h, m = (c, d, e, j) => c && e ? (e[j] - c[j]) / (e[0] - c[0]) : e ? (e[j] - d[j]) / (e[0] - d[0]) : 0;
  return [1, 2, 3].map(j => { const m0 = m(p, a, b, j), m1 = q ? m(a, b, q, j) : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * m1; });
}
export const FARE = [['A chair on deck', 200, -1], ['Inside cabin', 800, 2], ['Balcony cabin', 1800, 0], ['Stern suite', 5000, 9], ['The penthouse, with two butlers', 25000, 'PH']];

export class Voyage {
  constructor(c) { Object.assign(this, c); this.at = 'dock'; this.x = this.z = this.th = 0; this.v = 0; this.run = 0; this.t = 0; this.M = new THREE.Matrix4(); this.I = new THREE.Matrix4(); this.R = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.eye = null; this.roll = 0; this.wakes(); this.sights(); }
  // ================= tickets =================
  get others() { return Object.keys(CITIES).filter(c => c !== CITY).sort((a, b) => DAY[a] - DAY[b]); }
  /** what the purser and the captain have to say about it */
  offers(R) {
    const w = R.who, W = this.walk; if (w === 's_casino') return [['Deal me in', 'bj'], ['The wheel', 'roul'], ['The machines', 'slot']].map(([t, id]) => [t, () => { this.ship.shut1(); W.play(id); }]);
    if (w === 's_term') return [['Where does she sail?', () => this.tell('Miss Kuo', R, ['Tonight she\'s here. She\'ll go wherever the next ticket says: ' + this.others.map(c => CITIES[c].n).join(' or ') + '.', 'You can walk about for free. Go through the glass bridge on your left. The purser\'s desk is right in front of you when you come aboard, on Deck 2.'])]];
    if (w === 's_atrium') return this.at === 'dock' ? [['I\'d like to sail', () => this.book(R)]] : [['When do we get in?', () => this.tell('Purser Yim', R, [this.when()])], ...(this.tk ? [['Where\'s my cabin?', () => this.tell('Purser Yim', R, [this.cabinWords()])]] : [])];
    if (w === 's_bridge') return this.at === 'sea' || this.at === 'out' ? [['Could you go any faster?', () => this.tell('Captain Shen', R, ['There\'s always a little more. Hold on to something.', 'Engine room, bridge. All four. Yes, now.'], () => this.arrive())], ['Where are we?', () => this.tell('Captain Shen', R, [this.when(), 'That light over there is a man fishing for squid. He\'s been in that spot every night for eleven years.'])]]
      : this.at === 'in' ? [['How do you park this?', () => this.tell('Captain Shen', R, ['Backwards. Two hundred and fifty meters, with about the width of a bus to spare.', 'Don\'t talk to me now.'])]] : [['Where to next?', () => this.tell('Captain Shen', R, ['Ask the purser. She sells the tickets, and I go where the tickets go.', 'It\'s two nights to anywhere worth going.'])]]; return null;
  }
  tell(n, R, l, f) { this.ship.lines(n, R.nzh || '', l, () => { this.ship.shut1(); f?.(); }); }
  when() { const n = CITIES[this.to]?.n; if (this.at === 'dock') return 'We\'re in port. We sail when somebody buys a ticket. Come down to the desk on Deck 2.'; if (this.at === 'in') return `That's ${CITIES[CITY].n} out there. We'll be alongside in ${this.mins(IN.at(-1)[0] - this.t)}. The gangway opens on Deck 2.`; return `We get into ${n} in ${this.mins(this.left)}. If you'd rather sleep through it, any bed will do.`; }
  mins(s) { return s < 50 ? 'less than a minute' : s < 100 ? 'about a minute' : `about ${Math.round(s / 60)} minutes`; }
  get left() { return Math.max(0, (this.at === 'out' ? 95 - this.t : 0) + SEA - (this.at === 'sea' ? this.t : 0)); }
  cabinWords() { const R = this.tk && this.ship.rooms.find(q => q.cn === this.tk.cn); return R?.pent ? 'You\'re in the penthouse, on Deck 10. Take the bow lifts. It\'s the double door on the quay side, and it\'s open. Mr. Cheung is expecting you.' : R ? `You're in ${R.nm}, on Deck ${R.deck}. ${R.fwd || R.s0 > 134 ? 'Take the bow lifts' : 'Take the stern lifts'}, and follow the numbers. It's open.` : 'You\'ve got a deck chair, and the whole of Deck 12 to put it on.'; }
  /** the ship won't go while you're in the middle of something */
  why() { const S = this.S; return this.law?.heat ? 'There\'s a police launch asking me not to let go of the ropes. Whatever that is, go and make it stop, and then come back.' : this.jobs?.fighting ? 'Not while there\'s that going on.' : ''; void S; }
  book(R) {
    const S = this.S, sh = this.ship, no = this.why(), n = 'Purser Yim', zh = R.nzh || ''; if (no) return this.tell(n, R, [no]); const L = this.others, go = () => sh.choose(n, zh, 'Where are you going?', [...L.map(c => CITIES[c].n), 'Nowhere tonight'], i => { if (i >= L.length) return sh.shut1(); const to = L[i]; sh.choose(n, zh, `${CITIES[to].n}. Two nights. How would you like to spend them?`, [...FARE.map(f => `${f[0]}, ${money(f[1])}`), 'I\'ll think about it'], j => { const f = FARE[j]; if (!f) return sh.shut1(); if (S.money < f[1]) return sh.choose(n, zh, 'You\'re short. ...The deck chairs don\'t get counted until morning. I didn\'t say that.', ['Thank you', 'Never mind'], q => { sh.shut1(); if (!q) this.sail(to, FARE[0]); }); S.money -= f[1]; this.snd.cash(); this.sail(to, f); }); });
    if (!S.free) return sh.choose(n, zh, 'If you sail tonight, the family\'s business waits here until you come back to it. Is that all right?', ['Let it wait', 'I\'d better stay'], i => i ? sh.shut1() : go()); go();
  }
  // ================= leaving =================
  sail(to, f, by = ['Purser Yim', '中庭大廳'], say) {
    const l = this.ship.rooms.filter(R => R.leaf && (f[2] === 'PH' ? 0 : f[2] === 9 ? R.aft : R.key === 'cabin' && R.vac && R.kind === f[2])), R = f[2] === 'PH' ? this.ship.pent.lo : l.length ? l[Math.random() * l.length | 0] : null; this.tk = { to, cn: R?.cn || null }; this.ship.tk = this.tk; { const q = this.ship.pent1; if (f[2] !== 'PH') q.pn.stay = 0; else if (by[0] === 'Purser Yim') { q.pn.met = 0; q.fetch('desk'); } } if (R && !R.pent) { R.mine = 1; R.vac = 1; if (R.key === 'suite') { R.pax = -1; R.who = ''; } if (R.built) this.inner.drop(R); } this.to = to; this.at = 'cast'; this.t = 0; this.v = 0; this.lock(1); this.save?.();
    this.ship.lines(by[0], by[1], say || [this.cabinWords(), 'That was the last ticket, so we\'re going. Listen for the horn. Then go up and watch, everybody should see it once.'], () => { this.ship.shut1(); this.ui.card(CITIES[to].zh, CITIES[to].n, 'Two nights at sea'); }); this.sign();
  }
  /** the doors to the shore */
  lock(on) { const s = this.ship; for (const R of [s.atrium, s.gangway]) for (const d of R.built?.doors || []) if (d.out === s.gangway || d.out === s.atrium && R === s.gangway) { d.hw0 ??= d.hw; d.hw = on ? 0 : d.hw0; } }
  horn(n = 1) { const s = this.snd; if (!s.ok) return; for (let i = 0; i < n; i++) { const t = s.c.currentTime + i * 3.4; for (const [f, v] of [[73.4, .2], [110, .15], [146.8, .1], [220.5, .05]]) s.osc('sawtooth', f, t, 2.5, v, s.sfx, { a: .22, d: .8, s: .85, r: .5, cut: 520 }); } }
  /** skip the rest: you slept, or somebody went faster */
  arrive() { if (this.at === 'in') { this.t = Math.max(this.t, 112); this.snap = 1; } else if (this.at !== 'dock' && !this.over) this.night(); }
  /** two nights go by, and the page for the other city opens with you still standing in the same place */
  night() {
    this.over = 1; const f = this.foot, R = this.ship.here || this.ship.lido, to = this.to, e = document.getElementById('black'); this.save?.(); const voy = { room: this.ship.rooms.indexOf(R), x: f.x, z: f.z, h: f.h, from: CITY, cn: this.tk?.cn || null, money: this.S.money }; this.S.mode = 'talk'; this.world.frozen = true; e.classList.add('on'); this.horn(1);
    setTimeout(() => { store({ voy }); this.leaving(to, `Two nights at sea, and then ${CITIES[to].n}`); setTimeout(() => travel(to, 'voy'), 900); }, 1800);
  }
  /** the other end */
  resume(v) {
    const S = this.S, f = this.foot, R0 = this.ship.rooms[v?.room], inn = q => q && v.x > q.rect[0] - .1 && v.x < q.rect[2] + .1 && v.z > q.rect[1] - .1 && v.z < q.rect[3] + .1, R = !v ? this.ship.lido : inn(R0) ? R0 : this.ship.lido; if (v && R !== R0) v = { ...v, x: R.cx + R.nx * -4, z: R.cz + R.nz * -4 }; S.money = v?.money ?? S.money; const [cx, cz] = v ? [v.x, v.z] : this.ship.spot(R, R.w / 2, -2); if (S.foot === false || !f.on) { S.foot = true; f.on = true; } this.off?.(); S.foot = true; f.m.visible = true; f.place(cx, cz, v?.h || 0, R); f.onRoom?.(R, null); if (v?.cn) { this.tk = { cn: v.cn, to: CITY }; const q = this.ship.rooms.find(r => r.cn === v.cn); if (q) { if (!q.pent) q.mine = 1; if (q.key === 'suite') { q.pax = -1; q.who = ''; } } }
    this.to = CITY; this.at = 'in'; this.t = 0; this.env.hour = 19.55; this.pose(track(0)); this.show(0); this.lock(1); setTimeout(() => { this.horn(1); this.ui.card(CITIES[CITY].zh, CITIES[CITY].n, 'Two nights later'); this.ui.toast('Captain Shen, on the speakers', `Good evening. The lights ahead are ${CITIES[CITY].n}. We'll be alongside in a few minutes.`, 7000); }, 1500); this.sign();
  }
  // ================= under way =================
  pose([x, z, th]) { this.x = x; this.z = z; this.th = th; }
  /** ropes, gangway and door. k: 1 tied up, 0 gone */
  show(k) { const P = this.ship.pier, e = smooth(0, 1, clamp(k, 0, 1)); P.bridge.scale.x = lerp(.1, 1, e); P.bridge.position.x = SX + 20.12 + 8.7 * (1 - lerp(.1, 1, e)); P.lines.position.y = -(1 - e) * 7; P.lines.visible = k > .02; P.hatch.visible = k < .99; P.hatch.position.z = SZ - 84 + 3 * e; }
  step(dt) {
    const ox = this.x, oz = this.z; if (this.at === 'dock') { this.eye = null; this.v = damp(this.v, 0, 1, dt); this.wake(dt); return; } this.t += dt; const t = this.t;
    if (this.hold && this.at === 'sea' && this.t > SEA - 60 && this.t < SEA) this.t = SEA - 60; /* no hurry */ if (this.at === 'cast') { if (!this.h1) { this.h1 = 1; this.horn(3); } this.show(1 - clamp((t - 2) / 5, 0, 1)); if (t > 8) { this.at = 'out'; this.t = 0; this.ui.toast('Captain Shen, on the speakers', 'All lines are in. Good evening, everybody. The best view is from Deck 12.', 6000); } }
    else if (this.at === 'out' || this.at === 'sea') { const out = this.at === 'out'; this.sp = Math.min(TOP, (this.sp || 0) + dt * (out && t < 12 ? .05 : .36)); const d = -this.z; this.th = damp(this.th, .1 * smooth(500, 1200, d) + .05 * smooth(1500, 2200, d) * Math.sin(d / 420), .25, dt); this.x += -Math.sin(this.th) * this.sp * dt - (out ? 1.35 * smooth(0, 5, t) * (1 - smooth(12, 22, t)) * dt : 0); this.z -= Math.cos(this.th) * this.sp * dt; if (out && d > 900) { this.at = 'sea'; this.t = 0; } if (!out && t > SEA && !this.over && this.S.mode === 'ride') this.night(); if (!out && !this.saidSea && t > 25) { this.saidSea = 1; this.ui.toast('Purser Yim, on the speakers', 'We\'re past the last buoy. The casino is open, the soup is hot, and nobody can telephone you.', 7000); } if (!out && !this.said2 && t > SEA - 45) { this.said2 = 1; this.ui.toast('Purser Yim, on the speakers', 'If you\'re going to sleep, now\'s the time.', 5200); } }
    else if (this.at === 'in') { const T = IN.at(-1)[0]; this.pose(track(t)); if (t > T - 2 && !this.h2) { this.h2 = 1; this.horn(2); } if (t > T) this.show(clamp((t - T) / 5, 0, 1)); if (t > T + 5.2) { this.at = 'dock'; this.pose([0, 0, 0]); this.show(1); this.lock(0); this.to = null; this.over = 0; this.hold = 0; this.eye = null; if (this.tk?.cn === 'PH') this.ship.pent1.pn.stay = 1; this.tk = this.ship.tk = null; this.record?.()?.add?.('cross', 1); store({ voy: null }); this.ship.keep(); this.ui.card(CITIES[CITY].zh, CITIES[CITY].n, 'The gangway is open, on Deck 2'); this.sign(); } }
    // how fast she goes through the water, which way
    const dx = this.x - ox, dz = this.z - oz, fw = -(dx * Math.sin(this.th) + dz * Math.cos(this.th)) / Math.max(dt, 1e-3); if (this.snap) this.snap = 0; else if (dt > 0) { this.v = damp(this.v, fw, 2, dt); this.run += fw * dt; }
    const S = this.S, k = this.calm?.() ? 0 : clamp(Math.abs(this.v) / TOP, 0, 1), w = U.uTime.value; this.R.makeRotationFromEuler(new THREE.Euler(Math.sin(w * .43) * .0022 * k + Math.sin(w * .29) * .0012 * k, 0, Math.sin(w * .37 + 1) * .0045 * k)); this.q.setFromAxisAngle(Y, this.th); this.M.makeTranslation(CX + this.x, 0, CZ + this.z).multiply(new THREE.Matrix4().makeRotationFromQuaternion(this.q)).multiply(this.R).multiply(new THREE.Matrix4().makeTranslation(-CX, 0, -CZ)); this.I.copy(this.M).invert(); this.eye = (this.eye || new THREE.Vector3()).copy(this.cam.position).applyMatrix4(this.M); void S; this.wake(dt); this.lively(dt); if ((this.st = (this.st || 0) - dt) < 0) { this.st = 1; this.sign(); }
    if (this.snd.ok && Math.abs(this.v) > 1 && (this.sw = (this.sw || 0) - dt) < 0) { this.sw = 1.1 + Math.random() * .9; const R = this.ship.here, o = R?.sky || R?.key === 's_prom'; if (o) { const s = this.snd; s.noise(s.c.currentTime, 2.8, (R.deck > 10 ? .02 : .06) * k, 'lowpass', 420 + Math.random() * 260, .5, s.sfx); } }
  }
  /** a place aboard, as it is on the map right now, and which way it faces */
  chart(p, yaw) { if (!this.eye || !this.foot.room?.b?.ship || !this.S.foot) return [p, yaw]; const v = this.cv ||= new THREE.Vector3(); v.set(p.x, 0, p.z).applyMatrix4(this.M); return [{ ...p, x: v.x, z: v.z }, yaw + this.th]; }
  /** her outline on a map that is already turned the right way: g in world meters */
  draw(g) {
    if (this.eye) { g.fillStyle = '#17333f'; g.fillRect(-9000, -9900, 18000, 9000); g.fillRect(-9000, -900, 8624, 1800); } g.fillStyle = '#2c2834'; g.fillRect(PIER.x0, PIER.z0, PIER.x1 - PIER.x0, -260 - PIER.z0); g.save(); g.translate(CX + this.x, CZ + this.z); g.rotate(-this.th); g.translate(-CX, -CZ); g.beginPath(); for (let i = 0; i <= 50; i++) g.lineTo(SX + beam(i * 5, 12), SZ - i * 5); for (let i = 50; i >= 0; i--) g.lineTo(SX - beam(i * 5, 12), SZ - i * 5); g.closePath(); g.fillStyle = '#e8edf4'; g.fill(); g.strokeStyle = '#2fb0ff'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#c98f55'; g.fillRect(SX - 13, SZ - 176, 26, 150); g.fillStyle = '#3fd0f0'; g.fillRect(SX - 6, SZ - 132, 12, 20); g.fillRect(SX - 5, SZ - 20, 10, 9); g.restore();
  }
  get far() { return this.at !== 'dock' && Math.hypot(this.x, this.z) > 420; }
  /** a line that says how long */
  sign() { let e = this.el; if (!e) { e = this.el = document.createElement('p'); e.id = 'sail'; e.innerHTML = '<b></b><i><u></u></i><span></span>'; document.getElementById('hud').append(e); } const on = this.at !== 'dock' && this.at !== 'cast'; e.classList.toggle('on', on); if (!on) return; const inn = this.at === 'in', T = IN.at(-1)[0], l = inn ? T - this.t : this.left, k = inn ? .72 + .28 * clamp(this.t / T, 0, 1) : .72 * (1 - clamp(this.left / (SEA + 95), 0, 1)); e.children[0].textContent = inn ? `Coming in to ${CITIES[CITY].n}` : `To ${CITIES[this.to].n}`; e.children[1].firstChild.style.width = (k * 100).toFixed(1) + '%'; e.children[2].textContent = l < 45 ? (inn ? 'Almost alongside' : 'Any minute') : `${Math.max(1, Math.round(l / 60))} min`; }
  /** out at sea there's no traffic, no trains and nobody selling anything on a corner */
  quiet(o) { const k = this.at === 'dock' ? 0 : smooth(120, 520, Math.hypot(this.x, this.z)), n = 1 - k; o.sea = k; if (!k) return o; o.cars = o.cars?.map(c => c && { ...c, v: c.v * n }); o.train *= n; o.jet *= n; o.park *= n; o.fur *= n; if (o.siren) o.siren = { ...o.siren, v: o.siren.v * n }; if (!o.inside) o.market *= n; return o; }
  // ================= what belongs to the ship =================
  /** true for whatever stays with her, false for whatever stays ashore */
  aboard(o) { const u = o.userData; return u.sea === 1 || o === this.foot.m || this.with.has(o); }
  get with() { return this._w ||= new Set(this.mine()); }
  // ================= water =================
  wakes() {
    const P = [], T = [], I = [], add = (rows, n) => { const b = P.length / 3; for (const r of rows) for (const [x, z, u, v, k, e] of r) { P.push(x, .14, z); T.push(u, v, k, e); } for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = b + i * (n + 1) + j; I.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); } };
    for (const sd of [1, -1]) { const R = []; for (let s = 252; s >= -4; s -= 4) { const w = 7 + (252 - s) * .05, b = beam(clamp(s, 0, LEN), 0) * (s > LEN - .1 ? 0 : 1), r = []; for (let j = 0; j <= 4; j++) { const v = j / 4; r.push([sd * (b - .6 + w * v), -s, s, v, 0, w * v]); } R.push(r); } add(R, 4); }
    { const R = []; for (let s = 1; s >= -520; s -= 10) { const w = 21 + -Math.min(s, 0) * .07, r = []; for (let j = 0; j <= 10; j++) { const v = j / 10 * 2 - 1; r.push([v * w, -s, s, v, 1, -s]); } R.push(r); } add(R, 10); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 4)); g.setIndex(I); this.uw = { uRun: { value: 0 }, uGo: { value: 0 }, uBk: { value: 0 } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -60, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, ...this.uw }, vertexShader: 'attribute vec4 aT;varying vec4 q;varying vec3 vW;varying float x;void main(){q=aT;x=position.x;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec4 q;varying vec3 vW;varying float x;uniform sampler2D uNoise;uniform float uRun,uGo,uBk;
${COMMON}
void main(){ float s=q.x+uRun,t=uTime,D=distance(cameraPosition,vW),nt=mix(.25,1.,uNight); vec2 p=vec2(x,s); float n=texture2D(uNoise,p*vec2(.045,.021)+t*.004).r*.6+texture2D(uNoise,p*vec2(.13,.07)-t*.01).g*.4,f,gl=0.,a;
 if(q.z<.5){ float e=q.w; f=exp(-e*.34)*(.55+.6*smoothstep(150.,252.,q.x))+.55*smoothstep(1.4,0.,abs(e-2.-(252.-q.x)*.036)); gl=exp(-max(e,0.)*.3)*smoothstep(-3.,8.,q.x)*smoothstep(252.,236.,q.x); a=smoothstep(.62-f*.55,.82-f*.4,n)*clamp(f*1.7,0.,1.)*uGo*(1.-q.y*q.y); }
 else { float k=q.w,v=abs(q.y); f=exp(-k*.0075)*(.42+.42*smoothstep(.9,.3,v))+.35*smoothstep(.1,.0,abs(v-.86)); f*=smoothstep(1.,.93,v)*smoothstep(520.,380.,k); a=smoothstep(.74-f*.6,1.02-f*.5,n)*clamp(f*1.6,0.,1.)*uGo; gl=exp(-k*.09)*smoothstep(1.,.5,v)*1.1; }
 vec3 c=mix(vec3(.5,.62,.86),vec3(.72,.95,1.3),clamp(gl,0.,1.))*(.12+.52*n*n)*mix(2.2,1.,uNight); vec3 g=vec3(.03,.22,.75)*gl*(.7+.6*n)*nt; float fo=exp(-D*uFD*1.4); gl_FragColor=vec4((c*a+g)*fo,a*fo); }` });
    const w = this.wk = new THREE.Mesh(g, m); w.position.set(SX, 0, SZ); w.frustumCulled = false; w.renderOrder = 1; w.name = 'wake'; w.userData.sea = 1; w.layers.set(1); this.scene.add(w);
  }
  wake() { const u = this.uw; u.uRun.value = this.run % 4000; u.uGo.value = clamp((Math.abs(this.v) - .4) / 9, 0, 1) * (this.v < 0 ? .6 : 1); }
  // ================= what there is to see out there =================
  sights() {
    const g = new GB(), r = rng(404), c = (x, y0, y1, z, r0, r1, n, k, em = 0) => g.cyl(x, y0, y1, z, r0, r1, n, col(k), em, K.paint), b = (x, y, z, sx, sy, sz, k, em = 0) => g.cube(x, y + sy / 2, z, sx, sy, sz, col(k), em, K.paint);
    // squid boats, each under its own row of lamps
    for (let i = 0; i < 34; i++) { const sd = r() < .5 ? -1 : 1, x = -430 + sd * (170 + r() * 820), z = -1700 - r() * 5400, h = r() * PI; if (x > -300 && z > -1500) continue; for (let q = -1; q < 2; q++) b(x + Math.sin(h) * q * 4, -.2, z + Math.cos(h) * q * 4, 3.6, 2.2, 5, '#dfe6ee', .05); b(x, 2, z, 3, 2.6, 3, '#e8ecf0', .3); for (let q = -4; q < 5; q++) g.ball(x + Math.sin(h) * q * 1.4, 5.4, z + Math.cos(h) * q * 1.4, .5, col(i % 3 ? '#eafff4' : '#fff0c8'), 5, K.paint, 1, 6); }
    // a wind farm on one side and a gas platform on the other
    this.rot = []; for (let i = 0; i < 12; i++) { const x = 60 + (i % 4) * 230, z = -2500 - (i / 4 | 0) * 300 - (i % 2) * 90; c(x, -1, 96, z, 2.6, 1.5, 12, '#aeb8c8', .05); b(x, 95, z, 4, 4, 9, '#c8d0dc', .08); g.ball(x, 100.4, z, .9, col('#ff2a2a'), 6, K.paint, 1, 8); c(x, .5, 6, z, 3.4, 3.2, 12, '#ffd31c', .3); this.rot.push([x, 97, z + 5.4, r() * 6]); }
    { const x = -1010, z = -3500; for (const a of [-1, 1]) for (const d of [-1, 1]) c(x + a * 22, -2, 30, z + d * 18, 2.4, 2.4, 10, '#d8a13a', .15); for (let i = 0; i < 4; i++) { b(x, 28 + i * 9, z, 54 - i * 7, 1.4, 44 - i * 6, '#c8ccd2', .1); for (let j = 0; j < 12; j++) g.ball(x - 24 + i * 3 + (j % 6) * (48 - i * 6) / 5, 33 + i * 9, z + (j < 6 ? -1 : 1) * (20 - i * 3), .7, col('#ffe0a8'), 5, K.paint, 1, 6); } g.limb([x + 20, 60, z], [x + 62, 96, z - 10], .9, .7, col('#b8bcc4'), .1, K.paint, 6); g.ball(x + 63, 100, z - 10, 3.4, col('#ff8a2a'), 7, K.paint, 1.7, 10); c(x - 10, 56, 92, z, 3, 1, 8, '#c8352c', .2); }
    // a lighthouse on its rock
    { const x = this.lx = -760, z = this.lz = -2350; for (let i = 0; i < 16; i++) { const a = r() * 7, d = r() * 26, h = 5 + r() * 9; g.ball(x + Math.sin(a) * d, -2, z + Math.cos(a) * d, h, col('#2c2f3c'), .03, K.paint, .7, 9); } c(x, 4, 38, z, 4, 2.6, 16, '#e8ecf0', .22); for (const y of [12, 24]) c(x, y, y + 5, z, 3.62 - y * .02, 3.5 - y * .025, 16, '#d8301e', .3); c(x, 38, 39, z, 3.6, 3.6, 16, '#1c2028'); c(x, 39, 42.6, z, 1.6, 1.6, 12, '#fff6d8', 7); c(x, 42.6, 45, z, 2.4, .2, 12, '#d8301e', .2); }
    const m = this.ship.hull.mat, S = new THREE.Mesh(g.build(), m); S.name = 'out at sea'; S.frustumCulled = false; this.scene.add(S); const q = new GB(); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; q.limb([Math.sin(a) * 2, Math.cos(a) * 2, 0], [Math.sin(a) * 46, Math.cos(a) * 46, .4], 1.1, .3, col('#d8dee8'), .08, K.paint, 6); } q.ball(0, 0, 0, 2.2, col('#d8dee8'), .1, K.paint, 1, 8); { const G = q.build(); this.rotors = new THREE.Group(); this.rotors.name = 'rotors'; for (const [x, y, z] of this.rot) { const o = new THREE.Mesh(G, m); o.position.set(x, y, z); this.rotors.add(o); } this.scene.add(this.rotors); }
    const B = new THREE.ConeGeometry(16, 420, 20, 1, true); B.translate(0, -210, 0); B.rotateX(-PI / 2); this.beam = new THREE.Mesh(B, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'varying float k;varying vec3 vN,vW;void main(){k=length(position)/420.;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying float k;varying vec3 vN,vW;uniform float uNight;void main(){float e=abs(dot(normalize(vN),normalize(cameraPosition-vW)));gl_FragColor=vec4(vec3(1.,.93,.74)*e*e*max(1.-k,0.)*max(1.-k,0.)*.5*uNight,1.);}' })); this.beam.position.set(this.lx, 41, this.lz); this.beam.layers.set(1); this.beam.name = 'lighthouse beam'; this.scene.add(this.beam); this.out = [S, this.rotors, this.beam]; for (const o of this.out) o.visible = false; void UVW; void X; void Z; void ONE; void deckY;
  }
  lively() { const on = Math.hypot(this.x, this.z) > 260, t = U.uTime.value; for (const o of this.out) o.visible = on; if (!on) return; this.rot.forEach((r, i) => { this.rotors.children[i].rotation.z = r[3] + t * .9; }); this.beam.rotation.y = t * .7; }
}

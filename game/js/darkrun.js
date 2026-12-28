// The night boat. Somebody by the water lends you a black speedboat with no lights on it. You meet a boat out on the river, you take what they give you across, and two police launches are looking for you with searchlights.
// They sweep; they can hear a fast engine; in the light for too long, and they come after you. You can put the load over the side. And the load is never quite what you were told: out there, in the dark, you decide where it goes. Words: darktext.js.
import { THREE, GB, clamp, damp, angDiff, col } from './core.js';
import { CITY } from './where.js';
import { streetAt, PIERS, RIVER, onPier } from './plan.js';
import { Actor, spot } from './actors.js';
import { act, base } from './acts.js';
import { open } from './guns.js';
import { Machine } from './wheels.js';
import { Crewed, ashore, sail } from './pursue.js';
import { fit } from './dress.js';
import { DARK, PIER, SAID } from './darktext.js';
import { note as noted } from './echoes.js';
import { River, rap, sing } from './nightsound.js';

const { sin, cos, abs, min, max, random, hypot: hyp, atan2, PI } = Math, pick = a => a[random() * a.length | 0], K = { ...DARK.keep, look: fit(DARK.keep.look) }, [HAND, HL] = DARK.hand, HLOOK = fit(HL, 2), LOADS = DARK.loads, HUE = '#6f8fc0', long = s => 1.7 + s.length * .058;
const COP = { hair: '#17141a', shirt: '#2a4a8a', cap: '#1c2a4a', pants: '#1c2434', sleeve: 1 }, REACH = 54, WIDE = .2, SGT = 'The launch sergeant', BLACK = '#101216';
/** the three piers, from north to south, and where somebody waits on each */
const PADP = PIERS.find(p => p.pad), LAND = PIERS.filter(p => !p.pad && !p.deck).sort((a, b) => a.z0 - b.z0).map(p => { const z = (p.z0 + p.z1) / 2; return abs(z) < 3 ? { x: PADP.x0 - 3, z: PADP.z0 + 3.5, s: [PADP.x0 + 1.1, PADP.z0 + 3.5] } : { x: p.x0 - 3.4, z, s: [p.x0 + 1.1, z] }; });
const AT = { N: LAND[0], M: LAND[1], S: LAND[2], W: { x: RIVER.x0 + 20, z: 60, boat: 1 }, X: { x: -508, z: -24, open: 1 } }, MEET = [[-536, -236], [-540, 250], [-544, -250], [-532, 236]], DOCK = [PADP.x0 - 1.7, 6.4, PI];
export class DarkRun {
  /** c: S ui snd scene cam mats env walk rider drive jobs runs law world save money voices() brk */
  constructor(c) {
    Object.assign(this, c); this.on = null; this.t = 0; this.fake = { id: 'dark', D: {}, G: [], riv: [] }; const L = [...Array(18)].map((_, i) => spot(-369, 9, 0, 22, 500 + i)).filter(([x, z]) => open(x, z, .5)); this.stand = L[0] || spot(-369, 9, 0, 60, 7); this.runs.dark = this; this.join(this.runs);
    { const D = this.drive, was = D.theirs.bind(D); D.theirs = () => { const o = this.on; return o?.cops ? [...was(), ...o.cops.map(q => q.C.V)] : was(); }; }
  }
  get mine() { const r = (this.S.runs ||= {}); return (r.dark ||= {})[CITY] ||= { n: 0, part: 0, done: [], old: [] }; }
  /** only after dark */
  get day() { return this.env.hour > 30.6 && this.env.hour < 40.9; }
  get mineV() { const V = this.on?.V; return !!V && this.drive.V === V && !this.drive.seq; }
  /** while there's something aboard, nothing else happens to you */
  get deep() { const o = this.on; return !!o && this.mineV && o.st !== 'back'; }
  join(R) {
    const me = this, was = (k, f) => { const o = R[k].bind(R); R[k] = (...a) => f(o, ...a); }, P = Object.getOwnPropertyDescriptor(R, 'on'), H = Object.getOwnPropertyDescriptor(R, 'hue'); Object.defineProperty(R, 'on', { configurable: true, get: () => P.get() || (me.deep && !me.inn ? me.fake : null), set: P.set }); Object.defineProperty(R, 'hue', { configurable: true, get: () => me.on && !R.shift?.live ? HUE : H.get() });
    was('action', o => me.act0() || o()); was('text', (o, a) => a.r === 'dark' ? a.k === 'dump' ? SAID.dump : me.mine.n ? `Talk to ${K.n}` : `Talk to ${K.was.replace(/^A/, 'the')}` : o(a)); was('do', (o, a) => a.r === 'dark' ? a.k === 'dump' ? me.dump() : me.hello() : o(a)); was('goal', o => o() || me.goal()); was('card', (o, l) => me.on && !R.shift?.live ? me.card() : o(l)); was('startT', (o, id) => id === 'dark' ? { x: me.stand[0], z: me.stand[1], name: K.n } : o(id)); was('reset', o => { me.reset(); o(); });
    was('list', o => [...o(), { id: 'dark', n: 'The night boat', zh: '', c: HUE, who: me.day ? `${me.mine.n ? K.n : 'Somebody by the water'}, after dark` : me.mine.n ? `${K.n}, ${me.mine.n} ${me.mine.n === 1 ? 'crossing' : 'crossings'} so far` : 'Somebody with a boat and no lights', at: me.stand, where: streetAt(...me.stand).en, t: '', m: -1, w: !!me.mine.n }]); was('step', (o, dt, p) => { me.inn = 1; o(dt, p); me.inn = 0; me.step(dt, p); });
  }
  // ================= the skipper =================
  busy() { return this.runs.on || this.runs.shift?.live || this.brk?.on || this.runs.due?.on || this.runs.tail?.on || this.runs.sit?.on || this.jobs.fighting || this.law.heat; }
  host() { const c = this.cam.position, [x, z] = this.stand, d = hyp(x - c.x, z - c.z), a = this.man; if (a) { if (d > 85) { a.off(); this.man = null; } return; } if (d > 78) return; const m = this.man = new Actor(this.scene, K.look, x, z, -PI / 2); m.y0 = -PI / 2; base(m.m, CITY === 'seoul' ? 'smoke' : 'hips'); }
  P(who, a, look) { this.known(who, look); return { name: who, zh: '', x: a.x, z: a.z, y: a.y + 1.5 * (a.h || 1), a }; }
  /** somebody sitting in a boat, to talk to */
  Q(who, V, i, look) { this.known(who, look); const [x, y, z] = V.seat(i); return { name: who, zh: '', x, z, y: y + (V === this.on?.V ? 1.32 : 1.5) }; }
  /** somebody standing up in a boat, turned to you */
  up(C, i, dt) { const p = C.men[i], V = C.V, [x, , z] = V.seat(i), w = this.rider, to = hyp(w.x - x, w.z - z) < 30 ? angDiff(V.h, atan2(w.x - x, w.z - z)) : 0; p.rotation.y += clamp(angDiff(p.rotation.y, to), -3 * dt, 3 * dt); }
  who() { return this.mine.n ? K.n : K.was; }
  known(n, look) { const v = this.voices?.(); if (!v) return; if (look) v.like(n, n === K.was ? K.n : n, look); if (v.dark) return; v.dark = 1; const b = v.beside, m = v.named, body = n => { const o = this.on; return n === K.n || n === K.was ? this.man?.m : !o ? null : n === HAND ? o.hand?.m || o.mate : n === SGT ? o.near1?.C.men[1] : n === o.D.give[0] ? o.give?.C.men[0] : n === o.wn ? o.at?.m || o.far?.C.men[0] : null; }; v.beside = n => b?.(n) || !!body(n); v.named = n => body(n) || m?.(n); }
  act0() {
    const f = this.walk.foot, a = this.man, o = this.on; if (o && this.mineV) return o.has && !this.alive() && o.st !== 'halt' && !this.drive.lock && (o.st === 'chase' || o.seen > .2) ? { id: 'run', r: 'dark', k: 'dump', on: 1 } : null;
    if (!this.S.foot || !a || f.room && !f.room.street || this.busy()) return null; return hyp(a.x - f.x, a.z - f.z) < 2.2 && abs(a.y - (f.y || 0)) < 1.6 ? { id: 'run', r: 'dark', x: a.x, z: a.z, d: 1 } : null;
  }
  hello() {
    const a = this.man, J = this.jobs, me = this.mine, P = this.P(this.who(), a, K.look), o = this.on; J.look?.(P); if (o) { if (o.st === 'back') { this.pay(P); return; } J.choose(P, 'She\'s tied up at the end of the pier. Do you want out of it?', [['I\'m on my way', null], ['Find somebody else', () => { this.end(); this.ui.pop('You called it off'); }]]); return; }
    if (this.day) { act(a.m, 'no'); if (this.night) this.night.dusk(P, K.day); else this.ui.toast(P.name, K.day, 4400); return; }
    const old = me.old.splice(0, 1).map(([i, k]) => LOADS[i]?.o[k]?.[5]).filter(Boolean), go = () => { J.look?.(P); J.choose(P, me.n ? K.again : K.hi, [[K.yes, () => this.brief(P)], [K.no, () => { if (!me.n) this.ui.toast(P.name, K.bye, 4200); }]]); }; if (old.length) { this.save(); J.talk(P, old, go); } else go();
  }
  next() { const me = this.mine; let L = LOADS.map((_, i) => i).filter(i => !me.done.includes(i)); if (!L.length) { me.done = me.done.slice(-1); L = LOADS.map((_, i) => i).filter(i => !me.done.includes(i)); } return this.only ?? (me.n ? pick(L) : L[0]); }
  brief(P) { const i = this.next(), D = LOADS[i]; this.jobs.look?.(P); this.jobs.talk(P, [...D.ask, ...(this.mine.n ? [] : [K.tip])], () => { this.jobs.look?.(P); this.jobs.choose(P, `She's black, and she's tied up at the end of the pier. ${HAND} knows the way.`, [['I\'ll take her out', () => this.take(i, D)], ['On second thought, no', null]]); }); }
  take(i, D) {
    const [x, z, h] = DOCK, V = this.drive.add('speed', BLACK, x, z, h); V.mine = 1; V.px = 1; /* that seat is taken */ V.job = 1; V.moored = 1; V.dim = 1; dull(V); V.lights = function () { Machine.prototype.lights.call(this, 0, 99); }; const o = this.on = { i, D, V, st: 'go', t: 0, seen: 0, has: 0, to: D.to, due: [], k: undefined, m: MEET[i % MEET.length] }; o.hand = new Actor(this.scene, HLOOK, x + 2.7, z - 1.6, PI / 2); base(o.hand.m, 'cold'); this.known(K.n, K.look); this.known(HAND, HLOOK); this.save();
  }
  alive() { const o = this.on; return !!o && (!!o.D.live || !!o.D.found); }
  // ================= where to =================
  goal() {
    const o = this.on; if (!o) return null; const V = o.V, B = { x: V.x, z: V.z, name: 'The black boat', tight: 1 }; if (o.st === 'back') return { x: this.stand[0], z: this.stand[1], name: K.n }; if (!this.mineV) return B; if (o.st === 'go' || o.st === 'out') return { x: o.m[0], z: o.m[1], name: 'The boat out there' }; const T = AT[o.to]; return { x: T.x, z: T.z, name: PIER[o.to] };
  }
  card() {
    const o = this.on, T = this.goal(), w = this.S.foot ? this.walk.foot : this.rider, m = T ? Math.round(hyp(T.x - w.x, T.z - w.z) / 5) * 5 : 0; let step, where = m ? `${m} m` : ''; if (o.st === 'back') step = `Go back to ${K.n}`; else if (!this.mineV) step = 'Get into the black boat'; else if (o.st === 'chase') step = 'Lose the police launch'; else if (o.st === 'halt') { step = 'Stop the engine'; where = ''; } else if (o.st === 'go' || o.st === 'out') step = m < 30 ? 'Come alongside, slowly' : 'Meet the boat on the water'; else step = m < 40 ? T.name === PIER.X ? 'Stop here' : 'Come in slowly' : `Take it to ${T.name.replace(/^The/, 'the')}`;
    return { c: HUE, icon: '~', step, zh: '', dish: o.D.n, where, note: o.has && this.mineV && !this.alive() ? 'If they have you, put it over the side' : `Talk to ${K.n} to call it off` };
  }
  note(t, ms) { this.brk.note(t, ms); }
  soon(t, f) { this.on?.due.push([t, f]); }
  /** something from whoever is next to you */
  hand(t, how = 'say1') { const o = this.on; if (!o) return; this.known(HAND); this.ui.toast(HAND, t, long(t) * 1000 + 500); if (o.mate) act(o.mate, how); }
  /** once in a while, and not twice in a row */
  cry(k, gap = 7) { const o = this.on; if ((o.cried ||= {})[k] > this.t - gap || o.quiet > this.t) return; o.cried[k] = this.t; o.quiet = this.t + 2.4; this.hand(SAID[k], 'point'); }
  // ================= what's in the boat =================
  /** the hand gets in with you, and out with you */
  crew() {
    const o = this.on, V = o.V; if (this.mineV) { if (!o.mate) { o.hand?.off(); o.hand = null; o.mate = this.drive.man(V, HLOOK, 1); o.mate.A.lap = 1; /* he talks with his hands, sitting down */ if (o.st === 'go') { o.st = 'out'; this.launch(); this.hand(SAID.board); this.soon(3.2, () => this.note(SAID.nolight, 6500)); } } if (o.has && !o.pax && o.D.aboard) this.seat(o.D.aboard); }
    else if (o.mate && this.drive.V !== V) this.empty();
  }
  seat(L) { const o = this.on; o.pax = L.map((l, i) => { const p = this.drive.man(o.V, fit(l, 1), 2 + i); p.A.lap = 1; return p; }); }
  empty() { const o = this.on, V = o.V; for (const p of V.men || []) { V.body.remove(p); p.geometry.dispose(); } V.men = null; o.mate = o.pax = null; }
  stow(on) {
    const o = this.on, V = o.V; if (o.box) { V.body.remove(o.box); o.box.geometry.dispose(); o.box = null; } if (!on || !o.D.cargo) return; const [n, c, l] = o.D.cargo, g = new GB(), C = col(c), S = col('#1c1a18'); if (!n) { g.cube(0, .34, -1.9, .62, .4, 1.9, C); for (const z of [-1.3, -2.5]) g.cube(0, .55, z, .66, .02, .05, S); } else for (let i = 0; i < n; i++) { const w = n === 1 ? .9 : .5, x = n === 1 ? 0 : (i % 2 ? .34 : -.34), z = -1.45 - (i >> 1) * .62; g.cube(x, .16 + w * .42, z, w, w * .84, w, C); g.cube(x, .165 + w * .84, z, w + .02, .014, .06, S); } if (l) g.cube(0, .75, -1.75, .5, .34, 1.5, C); o.box = new THREE.Mesh(g.build(), this.mats.c); V.body.add(o.box);
  }
  // ================= the police =================
  launch() {
    const o = this.on, mk = (x, z, d) => { const q = { x, z, y: 0, yaw: d > 0 ? 0 : PI, v: 6, d, lane: x, ph: random() * 6, a: 0 }; q.C = new Crewed(this.scene, 'patrol', '#ffffff', [COP, COP], this.mats); q.C.V.dim = 1; base(q.C.men[0], 'driveup'); base(q.C.men[1], null); q.lamp = this.lamp(); return q; }, s = o.m[1] < 0 ? 1 : -1; o.cops = [mk(-476, s * 90, -s), mk(-548, -s * 20, s)];
    const [x, z] = o.m; o.give = { x, z, y: 0, yaw: PI / 2, v: 0 }; o.give.C = new Crewed(this.scene, 'fish', '#3a3632', [fit(o.D.give[1], 1)], this.mats); o.give.C.V.dim = 1; base(o.give.C.men[0], 'cold'); this.known(o.D.give[0], o.D.give[1]);
  }
  /** a searchlight: a beam, and the patch it makes on the water */
  lamp() {
    const M = (this.lm ||= (f, v = 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}') => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: v, fragmentShader: 'varying vec3 p;uniform float k;' + f }));
    this.lg ||= new THREE.CylinderGeometry(.5, .012, 1, 22, 1, true).translate(0, .5, 0).rotateX(PI / 2); this.pl ||= new THREE.CircleGeometry(1, 30).rotateX(-PI / 2); this.lm1 ||= M('void main(){float h=clamp(p.z,0.,1.);gl_FragColor=vec4(vec3(.92,.96,1.)*(1.-h)*(1.-h*.4)*.2*k,1.);}'); this.lm2 ||= M('void main(){float r=clamp(length(p.xz),0.,1.);gl_FragColor=vec4(vec3(.9,.95,1.)*(1.-r)*(1.-r)*.62*k,1.);}');
    const b = new THREE.Mesh(this.lg, this.lm1), p = new THREE.Mesh(this.pl, this.lm2); b.frustumCulled = p.frustumCulled = false; b.renderOrder = p.renderOrder = 4; this.scene.add(b, p); return { b, p };
  }
  shine(q) { const { b, p } = q.lamp, h = q.yaw + q.a, X = q.x + sin(q.yaw) * 1.6, Z = q.z + cos(q.yaw) * 1.6, r = q.r || REACH * .62, H = 2.7, L = hyp(r, H); b.position.set(X, H, Z); b.rotation.set(atan2(H, r), h, 0, 'YXZ'); b.scale.set(r * WIDE * 2.1, r * WIDE * .9, L); p.position.set(X + sin(h) * r, .16, Z + cos(h) * r); p.rotation.y = h; p.scale.set(r * WIDE * 1.15, 1, r * .42); }
  /** nothing solid in between */
  clear(q, w) { const d = hyp(w.x - q.x, w.z - q.z), n = Math.ceil(d / 4); for (let i = 1; i < n; i++) if (onPier(q.x + (w.x - q.x) * i / n, q.z + (w.z - q.z) * i / n)) return false; return true; }
  patrol(dt) {
    const o = this.on, w = this.rider, aboard = this.mineV, chase = o.st === 'chase', calm = o.calm || o.truce > this.t || o.st === 'back' || !aboard || this.day; let lit = 0, nearest = 1e9; for (const q of o.cops) {
      const dx = w.x - q.x, dz = w.z - q.z, d = hyp(dx, dz), to = atan2(dx, dz); let tx, tz, sp; if (chase) { const n = d < 26 && this.clear(q, w) ? [w.x + sin(w.h) * w.v * .5, w.z + cos(w.h) * w.v * .5] : sail(q.x, q.z, w.x, w.z)[0]; [tx, tz] = n; sp = d < 9 ? max(3, abs(w.v)) : 17; } else if (o.st === 'halt') { [tx, tz] = [w.x, w.z]; sp = q === o.near1 && d > 7 ? min(6, (d - 6) * .9) : 0; } else { if (abs(q.z) > 285 && q.z * q.d > 0 || aboard && (q.z - w.z) * q.d > (q === o.cops[0] ? 70 : 105)) q.d *= -1; tx = q.lane + sin(q.z * .021 + q.ph) * 13; tz = q.z + q.d * 14; sp = 6.5; }
      const e = angDiff(q.yaw, atan2(tx - q.x, tz - q.z)); q.yaw += clamp(e, -1.15 * dt, 1.15 * dt); q.v = damp(q.v, sp * (abs(e) > 1.3 ? .45 : 1), 1.3, dt); q.x += sin(q.yaw) * q.v * dt; q.z += cos(q.yaw) * q.v * dt; if (ashore(q)) q.v *= .97; for (const p of o.cops) if (p !== q) { const ex = q.x - p.x, ez = q.z - p.z, D = hyp(ex, ez) || 1; if (D < 9) { q.x += ex / D * (9 - D) * .5; q.z += ez / D * (9 - D) * .5; } } for (const p of this.drive.npc) if (p.q.med === 'water') { const ex = q.x - p.x, ez = q.z - p.z, D = hyp(ex, ez) || 1; if (D < 11) { q.x += ex / D * (11 - D) * min(1, dt * 3); q.z += ez / D * (11 - D) * min(1, dt * 3); } } if (d < 5.2 && d > .1) { q.x -= dx / d * (5.2 - d); q.z -= dz / d * (5.2 - d); }
      // where the light is pointing
      const loud = !calm && abs(w.v) > 13 && d < 62; if (loud && !chase && d < 50) this.cry('heard', 16); const aim = chase || o.st === 'halt' ? angDiff(q.yaw, to) : loud ? angDiff(q.yaw, to + sin(this.t * .9 + q.ph) * .5) : sin(this.t * .52 + q.ph) * 1.25; q.a += clamp(angDiff(q.a, aim), -(chase ? 1.9 : .85) * dt, (chase ? 1.9 : .85) * dt); q.r = damp(q.r || 28, clamp(chase || loud ? d : 26 + sin(this.t * .31 + q.ph) * 9, 9, REACH), 2, dt);
      const inn = !calm && d < REACH + (chase ? 12 : 0) && abs(angDiff(q.yaw + q.a, to)) < WIDE + 1.3 / max(d, 3) && this.clear(q, w); q.sees = inn; if (inn) lit = max(lit, 1.05 - d / REACH * .55); if (d < nearest) { nearest = d; o.near1 = o.st === 'halt' ? o.near1 : q; } q.C.pose(q, dt, e); q.C.V.siren = chase ? 1 : 0; this.shine(q); this.up(q.C, 1, dt); const c = this.cam.position; if (hyp(q.x - c.x, q.z - c.z) < 150) this.drive.wake?.(q.C.V, dt);
    } this.lit0 = lit; return { lit, d: nearest };
  }
  watch(dt) {
    const o = this.on, { lit, d } = this.patrol(dt), w = this.rider; if (!this.mineV || o.st === 'halt' || o.st === 'back') { this.brk.keep = 0; this.brk.meter(null); return; }
    if (o.st === 'chase') {
      o.lost = lit && d < 58 ? 0 : (o.lost || 0) + dt; o.hold = max(0, (o.hold || 0) + (d < 10 ? abs(w.v) < 6 ? 1 : .42 : -.5) * dt); if (d < 16) this.cry('close', 11); this.brk.keep = 1; this.brk.meter(max(1 - o.lost / 6.5, o.hold / 1.7), 1); if (o.hold > 1.7) { this.halt(); return; } if (o.lost > 6.5) { o.st = o.was1; o.seen = 0; o.hold = 0; this.cry('clear', 1); } return;
    }
    o.seen = clamp(o.seen + (lit ? lit * .85 : -.32) * dt, 0, 1); if (lit && o.seen > .12) this.cry('light', 6); this.brk.keep = o.seen > .02 ? 1 : 0; this.brk.meter(o.seen > .02 ? o.seen : null, o.seen > .55); if (o.seen >= 1) { o.was1 = o.st; o.st = 'chase'; o.lost = o.hold = 0; o.quiet = 0; this.cry('seen', 1); this.snd.drum?.(); this.snd.horn?.(0, 10); }
  }
  dump() { const o = this.on; if (!o?.has) return; o.has = 0; o.gone = 'lost'; this.stow(0); const [x, z] = o.V.side(-1, .6, -1.6); for (let i = 0; i < 3; i++) this.soon(i * .35, () => { this.snd.splash?.(.6); for (let k = 0; k < 8; k++) this.drive.puffs.up.add(x, .2, z, random() - .5, 1.5 + random() * 1.5, random() - .5, .3, .8, .7, .4, WHITE); }); this.soon(1.4, () => this.hand(SAID.dumped)); if (o.mate) act(o.mate, 'point'); if (o.st !== 'chase') this.home(); else o.was1 = 'back'; }
  /** they have you */
  halt() {
    const o = this.on, q = o.near1, J = this.jobs; o.st = 'halt'; o.calm = 1; this.drive.lock = true; for (const p of o.cops) p.C.V.siren = 0; this.brk.keep = 0; this.brk.meter(null); this.soon(2.6, () => {
      this.rider.v = 0; const P = () => this.Q(SGT, q.C.V, 1, COP), a = this.alive(), L = [...SAID.halt, !o.has ? SAID.empty : a ? o.D.took[0] : SAID.loaded]; J.look?.(P()); J.talk(P(), L, () => { this.drive.lock = false; if (!o.has && o.gone === undefined) { o.st = 'out'; o.calm = 0; o.seen = o.hold = 0; o.truce = this.t + 25; this.soon(2, () => this.hand(SAID.again)); return; } if (o.has) { o.gone = a ? 'live' : 'took'; o.has = 0; this.stow(0); if (o.pax) { for (const p of o.pax) { o.V.body.remove(p); o.V.men.splice(o.V.men.indexOf(p), 1); p.geometry.dispose(); } o.pax = null; o.D = { ...o.D, aboard: null }; } } else o.gone ||= 'lost'; this.home(); }); });
  }
  home() { const o = this.on; o.st = 'back'; o.calm = 1; this.soon(3, () => this.hand(SAID.home)); this.save(); }
  // ================= meeting somebody =================
  /** alongside the boat that has it */
  meet() { const o = this.on, J = this.jobs, g = o.give, [n, l, t] = o.D.give, P = this.Q(n, g.C.V, 0, l); o.busy = 1; this.drive.lock = true; this.rider.v = 0; J.look?.(P); J.talk(P, [t], () => { o.busy = 0; this.drive.lock = false; o.has = 1; o.st = 'cross'; o.t = 0; o.d0 = this.far(); this.stow(1); this.snd.thud?.(.4); if (o.mate) act(o.mate, 'take'); this.ui.pop(`${o.D.n.replace(/^(The|Two)/, m => m)}, ${SAID.aboard.toLowerCase()}`); this.soon(4.2, () => this.hand(o.D.talk[0])); this.save(); }); }
  far() { const T = AT[this.on.to], w = this.rider; return hyp(T.x - w.x, T.z - w.z); }
  /** out in the dark, you see what it is */
  find() {
    const o = this.on, J = this.jobs, D = o.D, w = 1.6 + min(8, 2 + D.find.length * .033); o.found = 1; o.calm = 1; o.busy = 1; o.seen = 0; this.drive.lock = true; o.due = []; this.hand(SAID.stop); if (D.sing) for (const t of [2.2, 6]) this.soon(t, () => sing(this.snd)); if (D.rap) for (const t of [1.2, 4.2]) this.soon(t, () => rap(this.snd, 3, .55, .42)); this.soon(1.6, () => this.note(D.find, (w - 1.4) * 1000)); this.soon(w, () => {
      if (!this.mineV) { o.busy = 0; o.calm = 0; return; } this.note(''); this.rider.v = 0; const P = () => this.Q(HAND, o.V, 1, HLOOK); J.look?.(P()); J.choose(P(), D.q, D.o.map((q, i) => [q[0], () => { o.k = i; J.look?.(P()); J.talk(P(), [q[1]], () => { o.to = q[2]; o.busy = 0; this.drive.lock = false; o.calm = 0; o.d0 = this.far(); if (D.found && i === 0) { this.stow(0); this.seat([D.found]); } this.wait(); this.save(); }); }])); });
  }
  /** whoever is waiting there */
  wait() { const o = this.on, W = o.D.o[o.k]?.[3], T = AT[o.to]; if (!W) return; o.wn = W[0]; this.known(W[0], W[1]); const look = fit(W[1], 1); if (T.boat) { const g = o.far = { x: T.x, z: T.z, y: 0, yaw: PI * .5, v: 0 }; g.C = new Crewed(this.scene, 'fish', '#4a4640', [look], this.mats); g.C.V.dim = 1; base(g.C.men[0], 'cold'); } else { const [x, z] = T.s; o.at = new Actor(this.scene, look, x, z, -PI / 2); base(o.at.m, 'cold'); } }
  arrive() {
    const o = this.on, J = this.jobs, D = o.D, q = D.o[o.k], W = q[3]; o.busy = 1; this.drive.lock = true; o.calm = 1; const fin = () => { o.busy = 0; this.drive.lock = false; o.has = 0; o.gone = o.k; this.stow(0); if (o.pax && !(D.live && o.to === 'X')) { this.empty(); o.D = { ...D, aboard: null }; } this.home(); };
    if (!W) { this.note(D.x, 2600 + D.x.length * 48); if (D.birds) this.birds(); else if (!D.live) for (let i = 0; i < 4; i++) this.soon(.6 + i * .7, () => this.snd.splash?.(.5)); this.soon(3 + D.x.length * .046, fin); return; }
    this.rider.v = 0; const P = o.far ? this.Q(W[0], o.far.C.V, 0, W[1]) : this.P(W[0], o.at, W[1]); if (o.at) o.at.face = atan2(o.V.x - o.at.x, o.V.z - o.at.z); J.look?.(P); if (o.at) act(o.at.m, 'take'); J.talk(P, [W[2]], fin);
  }
  birds() { const o = this.on, [x, z] = [o.V.x - sin(o.V.h) * 1.7, o.V.z - cos(o.V.h) * 1.7], B = [.32, .24, .17]; for (let i = 0; i < 16; i++) this.soon(.5 + i * .13, () => { this.snd.whoosh?.(); for (let k = 0; k < 7; k++) { const a = random() * PI * 2, v = 2 + random() * 5; this.drive.puffs.up.add(x, .8, z, sin(a) * v, 5 + random() * 5, cos(a) * v, .12, .2, 2.6, .95, B); } }); }
  // ================= being paid =================
  pay(P) {
    const o = this.on, me = this.mine, J = this.jobs, D = LOADS[o.i], g = o.gone, k = typeof g === 'number' ? g : -1, s = DARK.story[me.part], L = [k >= 0 ? D.o[k][4] : g === 'live' ? D.took[1] : K[g] || K.lost], p = k === 0 ? 380 : k === 1 ? 820 : 60; me.n++; me.done.push(o.i); if (k >= 0) { noted(this.S, 'n' + o.i, k); me.old.push([o.i, k]); if (me.old.length > 4) me.old.shift(); if (s) { L.push(s); me.part++; } } this.end(); this.save(); J.look?.(P); J.talk(P, L, () => { this.S.money += p; this.snd.cash?.(); this.ui.pop(`+${this.money(p)}`); this.walk.did?.('run:dark'); this.save(); });
  }
  end() {
    const o = this.on; if (!o) return; o.river?.off(); if (this.drive.V === o.V && this.drive.lock) this.drive.lock = false; this.drive.aside = 0; if (o.mate) this.empty(); this.stow(0); this.on = null; for (const q of [...(o.cops || []), o.give, o.far]) if (q) { q.C.off(); if (q.lamp) this.scene.remove(q.lamp.b, q.lamp.p); } o.hand?.off(); o.at?.off(); this.brk.keep = 0; this.brk.meter(null); const V = o.V; V.job = 0; V.at = null; if (V !== this.drive.V && !V.gone) { const c = this.cam.position; if (hyp(V.x - c.x, V.z - c.z) > 60) this.drive.drop(V); else (this.left ||= []).push(V); }
  }
  reset() { if (this.on) { this.drive.lock = false; this.end(); } this.man?.off(); this.man = null; }
  // ================= each frame =================
  step(dt, playing) {
    this.t += dt; const S = this.S; if (S.mode === 'title') { if (this.on) this.reset(); return; } const c = this.cam.position; if ((this.tt = (this.tt || 0) - dt) < 0) { this.tt = .4; this.host(); if (this.left?.length) this.left = this.left.filter(V => { if (V.gone || V === this.drive.V) return false; if (hyp(V.x - c.x, V.z - c.z) < 60) return true; this.drive.drop(V); return false; }); } const m = this.man, f = this.walk.foot, w = S.foot ? f : this.rider, live = playing && S.mode === 'ride' && !this.world.frozen;
    if (m) { const d = hyp(m.x - w.x, m.z - w.z); m.m.visible = hyp(m.x - c.x, m.z - c.z) < 70; const near = d < 7 && S.foot; m.face = near ? atan2(w.x - m.x, w.z - m.z) : m.y0; if (!this.world.frozen) m.step(dt); if (live && S.foot && !f.room && d < 6 && !this.hey && !this.on && !this.busy() && !this.day) { this.hey = 1; this.known(this.who(), K.look); this.ui.toast(this.who(), this.mine.n ? 'It\'s a good dark night for it.' : 'You. Have you got good eyes? Come here a minute.', 3800); } }
    const o = this.on; if (!o) return; const V = o.V; if (o.hand) { o.hand.m.visible = hyp(o.hand.x - c.x, o.hand.z - c.z) < 80; if (!this.world.frozen) o.hand.step(dt); } if (o.at) { o.at.m.visible = hyp(o.at.x - c.x, o.at.z - c.z) < 90; if (!this.world.frozen) o.at.step(dt); } if (V.dead || V.gone) { if (o.st !== 'back') { this.drive.lock = false; o.gone = 'hurt'; o.has = 0; o.st = 'back'; o.due = []; o.busy = 0; o.calm = 1; } } else if (live || S.mode === 'ride' && !this.world.frozen) this.crew(); for (const g of [o.give, o.far]) if (g) { g.C.V.root.visible = hyp(g.x - c.x, g.z - c.z) < 160; g.C.pose(g, dt); this.up(g.C, 0, dt); } this.drive.aside = S.mode === 'talk' && this.mineV ? 1 : 0; if (o.cops && !this.world.frozen) this.watch(dt); if (this.mineV && !V.dead && S.mode !== 'end') { if (!this.world.frozen) { const L = o.cops || []; for (const q of L) q.hot = o.st === 'chase'; (o.river ||= new River(this.snd, this.cam)).step(dt, this.rider, L, o.calm ? 0 : this.lit0); } } else o.river?.off(); if (!live) return;
    for (const q of [...o.due]) if ((q[0] -= dt) < 0) { const i = o.due.indexOf(q); if (i < 0) continue; o.due.splice(i, 1); q[1](); if (this.on !== o || S.mode !== 'ride') return; } if (o.st === 'back' || o.st === 'halt') return;
    if (!this.mineV) { if (o.cops) { o.off1 = (o.off1 || 0) + dt; if (o.busy) { o.busy = 0; o.calm = 0; o.due = []; this.drive.lock = false; } if (o.st === 'chase') o.st = o.was1; if (o.off1 > 75 && hyp(V.x - f.x, V.z - f.z) > 60) { o.gone = 'lost'; o.has = 0; o.st = 'back'; } } return; } o.off1 = 0; if (o.busy) return; const r = this.rider, v = abs(r.v);
    if (o.st === 'out') { const d = hyp(r.x - o.m[0], r.z - o.m[1]); if (d < 90 && !o.told) { o.told = 1; this.hand(SAID.out, 'point'); } if (d < 13) { if (v < 3.4) this.meet(); else if (!(o.slow > this.t)) { o.slow = this.t + 5; this.note(SAID.load, 2400); } } return; }
    if (o.st !== 'cross') return; o.t += dt; const d = this.far(); if (!o.found) { if (d < o.d0 * .74 && !o.t2) { o.t2 = 1; this.hand(o.D.talk[1]); } if (o.t > 13 && d < o.d0 * .56 || o.t > 60 || d < 60) if (o.seen < .3) this.find(); return; }
    const T = AT[o.to]; if (d < 70 && !o.near2 && !T.open) { o.near2 = 1; this.hand(SAID.wait, 'point'); } if (d < (T.open ? 24 : 11) && v < (T.open ? 2.4 : 3.2)) this.arrive();
  }
}
/** painted over, all of it, and not a light on her */
function dull(V) { const a = V.own[0]?.attributes.aCol; if (!a) return; for (let i = 0; i < a.count; i++) a.setXYZW(i, a.getX(i) * .16 + .012, a.getY(i) * .16 + .013, a.getZ(i) * .17 + .016, 0); a.needsUpdate = true; }
const WHITE = [.9, .95, 1];

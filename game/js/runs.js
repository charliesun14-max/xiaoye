// Races, rounds, fares and rings: everything you can do at the wheel of something (runtext.js has the words and the places).
// Somebody stands at the start and asks. You get into what they lend you, three lights count down, and the way round is marked with gates of light.
import { THREE, GB, clamp, damp, angDiff, col } from './core.js';
import { route, streetAt, hillPath, heightAt, kerbAt, isMarket, VR, HR, RIVER } from './plan.js';
import { RUNS, FARES } from './runtext.js';
import { Actor, along, lengthOf } from './actors.js';
import { Crewed, ashore } from './pursue.js';
import { under } from './drive.js';
import { open, push } from './guns.js';
import { act, base, rest } from './acts.js';
import { SPEC, the } from './wheels.js';

const hyp = Math.hypot, PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a), $ = id => document.getElementById(id);
const cap = s => s[0].toUpperCase() + s.slice(1), clock = t => { t = Math.max(0, t); const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`; }, MED = ['Gold', 'Silver', 'Bronze'], TH = ['', '1st', '2nd', '3rd'];
const gy = (x, z) => Math.max(0, heightAt(x, z)) + kerbAt(x, z);
// the mountain road, downhill: from the lookout to the foot
{ const n = hillPath.length, P = []; for (let i = n - 14; i >= 3; i--) { const p = hillPath[i]; P.push([p[0], p[1], (n - i) % 14 === 0 ? 1 : 0]); } P.push([hillPath[2][0], hillPath[2][1], 1]); const a = hillPath[n - 12], b = hillPath[n - 14], h = Math.atan2(b[0] - a[0], b[1] - a[1]); Object.assign(RUNS.hill, { P: [[a[0], a[1]], ...P], at: [a[0], a[1], h] }); RUNS.hill.man.at = [a[0] + Math.cos(h) * 3.4, a[1] - Math.sin(h) * 3.4]; }
for (const id in RUNS) { const R = RUNS[id]; R.id = id; R.med0 = R.k ? SPEC[R.k].med : 'road'; }

/** kerbs where somebody could be waiting for a taxi: [x, z in the road, x, z on the pavement] */
const KERB = []; for (const h of HR) for (let i = 0; i < VR.length - 1; i++) for (const s of [-1, 1]) { const x = (VR[i].c + VR[i + 1].c) / 2 + s * 9, z = h.c + s * (h.w / 2 - 1.7); if (!isMarket(x, z)) KERB.push([x, z, x, h.c + s * (h.w / 2 + 1.5)]); }

export class Runs {
  constructor(c) { // S ui snd scene cam mats walk rider drive jobs chase traffic world save help
    Object.assign(this, c); this.on = null; this.men = {}; this.cars = {}; this.want = null; this.walkers = []; this.t = 0; this.gates();
  }
  // ================= what the gates look like =================
  gates() {
    const mk = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), toneMapped: false }), air = c => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Vector3(...c) }, a: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float a;varying vec2 v;void main(){gl_FragColor=vec4(c*pow(max(1.-v.y,0.),1.8)*a,1.);}' });
    const post = new THREE.BoxGeometry(.16, 5.2, .16).translate(0, 2.6, 0), bar = new THREE.BoxGeometry(1, .16, .16), ring = new THREE.TorusGeometry(1, .024, 6, 56), foot = new THREE.CylinderGeometry(.55, .7, .5, 14).translate(0, .12, 0), lamp = new THREE.CylinderGeometry(.09, .09, 2.2, 8).translate(0, 1.4, 0), disc = new THREE.RingGeometry(.9, 1, 48).rotateX(-PI / 2), beam = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true).translate(0, .5, 0);
    this.G = [0, 1].map(i => { const m = mk(i ? [.5, .16, 1.0] : [.25, 2.1, 2.4]), a = air(i ? [.18, .05, .4] : [.1, .8, .95]), g = new THREE.Group(), add = (q, mt, k) => { const o = new THREE.Mesh(q, mt); o.kind = k; g.add(o); return o; }; for (const s of [-1, 1]) { add(post, m, 'road').s = s; add(foot, this.buoy ||= new THREE.MeshBasicMaterial({ color: '#c8501e' }), 'water').s = s; add(lamp, m, 'water').s = s; } add(bar, m, 'road').w = 1; add(ring, m, 'air').r = 1; add(disc, m, 'stop').d = 1; add(beam, a, 'stop').b = 1; g.traverse(o => { if (o.isMesh) { o.layers.set(1); o.renderOrder = 6; } }); g.visible = false; g.m = m; g.a = a; this.scene.add(g); return g; });
  }
  /** put gate mesh i where gate g is */
  show(i, g, last) {
    const G = this.G[i], R = this.on?.D; if (!g || !R) { G.visible = false; return; } const k = g.stop ? 'stop' : R.med0, W = g.W; G.visible = true; G.position.set(g.x, g.y, g.z); G.rotation.y = g.stop ? 0 : g.h; const p = 1 + Math.sin(this.t * 5) * .12; if (!i) G.m.color.setRGB(...(last ? [2.6 * p, 1.7 * p, .3] : [.25, 2.1 * p, 2.4 * p])); G.a.uniforms.a.value = p;
    for (const o of G.children) { o.visible = o.kind === k; if (!o.visible) continue; if (o.s) o.position.set(o.s * W, k === 'water' ? Math.sin(this.t * 1.7 + o.s) * .08 : 0, 0); if (o.w) { o.position.set(0, 5.2, 0); o.scale.set(W * 2 + .16, 1, 1); } if (o.r) { o.scale.setScalar(W); } if (o.d) { o.position.y = .07; o.scale.setScalar(W); } if (o.b) o.scale.set(W, 7, W); }
  }
  // ================= who is standing there =================
  busy() { return this.on || this.jobs.fighting || this.jobs.law.heat; }
  hidden(id) { const X = this.jobs.job('x'), s = X && X.do[X.i]; return id === 'lap' && X && X.do.some(q => q[0] === 'run') || this.on?.id === id && 0; }
  person(id) {
    const R = RUNS[id], c = this.cam.position, [x, z] = R.man.at, d = hyp(x - c.x, z - c.z), a = this.men[id]; if (d > 75 || this.hidden(id)) { if (a && (d > 80 || this.hidden(id))) { a.off(); delete this.men[id]; } return; }
    if (a) return a; let px = x, pz = z; if (!open(x, z, .35)) for (let r = .5; r < 6; r += .5) { let ok = 0; for (let i = 0; i < 12; i++) { const h = i * PI / 6; if (open(x + Math.sin(h) * r, z + Math.cos(h) * r, .35)) { px = x + Math.sin(h) * r; pz = z + Math.cos(h) * r; ok = 1; break; } } if (ok) break; } const m = new Actor(this.scene, R.man.look, px, pz, Math.atan2(R.at[0] - px, R.at[1] - pz), under(px, pz, 200).h); m.id = id; m.y0 = m.yaw; this.car(id); return this.men[id] = m;
  }
  /** what they lend you */
  car(id, fresh) {
    const R = RUNS[id], D = this.drive; if (R.own) return null; let V = this.cars[id]; const [x, z, h] = R.at, ok = V && !V.dead && !V.gone && D.list.includes(V); if (ok && (V === D.V || hyp(V.x - x, V.z - z) < 14 || !fresh)) return V; if (ok) { V.at = null; V.job = 0; } V = D.list.find(m => m.k === R.k && !m.npc && !m.dead && !m.job && hyp(m.x - x, m.z - z) < 4); if (!V) V = D.add(R.k, R.c, x, z, h); V.at ||= [x, z, h]; V.mine = 1; if (V.hp < V.q.hp) V.hp = V.q.hp; return this.cars[id] = V;
  }
  /** the one within reach */
  near() { const f = this.walk.foot; if (!this.S.foot || f.room && !f.room.street) return null; let b = null, bd = 2.2; for (const id in this.men) { const a = this.men[id], d = hyp(a.x - f.x, a.z - f.z); if (d < bd && Math.abs(a.y - (f.y || 0)) < 1.6) { bd = d; b = { id: 'run', r: id, x: a.x, z: a.z, d }; } } return b; }
  action() { if (this.S.foot) return this.busy() ? null : this.near(); const V = this.drive.V; return !this.busy() && !this.want && V?.k === 'taxi' && !V.job && !this.drive.seq && Math.abs(V.v) < 3 ? { id: 'run', r: 'fare', on: 1 } : null; }
  text(a) { return a.on ? 'Turn on the light and take fares' : `Talk to ${RUNS[a.r].man.n}`; }
  do(a) {
    const R = RUNS[a.r]; if (a.on) { this.begin(a.r, { V: this.drive.V }); return; } const m = this.men[a.r], P = { name: R.man.n, zh: R.zh, x: m.x, z: m.z, y: m.y + 1.5, a: m }; act(m.m, 'wave', { T: 1 }); const rec = this.S.runs?.[a.r]; this.jobs.look?.(P); if (this.want === a.r) { this.jobs.choose(P, R.own ? 'Get on your scooter, and stop on the line. I\'m ready when you are.' : `It's right there. Get in when you're ready.`, [['Okay', null], ['I changed my mind', () => this.cancel()]]); return; }
    this.jobs.choose(P, rec ? `${rec.t ? `Your best is ${R.kind === 'fares' ? `${rec.t} fares` : clock(rec.t)}. ` : ''}Do you want to go again?` : R.hi, [[rec ? 'Let\'s go again' : R.yes, () => this.accept(a.r)], ['Not now', null]]);
  }
  accept(id) { const R = RUNS[id], V = this.car(id, 1); this.want = id; this.wt = 0; this.jobs.track0 = this.jobs.track; if (R.kind === 'hunt' && !this.S.fam.guns?.length) { (this.S.fam.guns ||= []).push('pistol'); this.jobs.brawl.give?.('pistol'); } this.ui.toast(R.man.n, R.own ? 'Bring your scooter to the line, and stop there. Then we\'ll start.' : `Get into ${the(R.k)}. It starts when you\'re in.`, 5200); if (V) V.job = 1; }
  cancel(say) { const V = this.cars[this.want]; if (V) V.job = 0; this.want = null; if (say) this.ui.pop(say); }

  // ================= starting =================
  startT(id) { const [x, z] = RUNS[id].at; return { x, z, name: 'The starting line' }; }
  /** from a mission, or when you are sitting where it starts. false: you aren't there yet */
  start(id, o = {}) { const R = RUNS[id], w = this.rider, [x, z] = R.at; if (this.on || hyp(w.x - x, w.z - z) > (R.med0 === 'road' ? 9 : 14) || Math.abs(w.v) > 1.5) return false; this.begin(id, o); return true; }
  begin(id, o = {}) {
    const D = RUNS[id], W = D.W || (D.med0 === 'water' ? 9 : D.med0 === 'air' ? 9 : 7), on = this.on = { id, D, o, V: o.V || null, n: 0, t: -3.4, T: 0, G: [], riv: [], out: 0, line: [], got: 0, money: 0 }; this.want = null; this.wt = 0; if (on.V) on.V.job = 1;
    if (D.P) { const P = D.P, L = on.line = P.map(p => [p[0], p[1]]); let s = 0; P.forEach((p, i) => { if (i) s += hyp(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); if (!p[2]) return; const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], stop = D.kind === 'stops', y = p[3] ?? (D.med0 === 'water' ? 0 : D.med0 === 'air' ? Math.max(0, under(p[0], p[1], 200).h) : gy(p[0], p[1])); on.G.push({ x: p[0], z: p[1], y, s, h: Math.atan2(b[0] - a[0], b[1] - a[1]), W: stop ? D.r - 1.6 : W, stop }); }); on.L = s; }
    if (D.kind === 'race') { const h = D.at[2], c = Math.cos(h), n = Math.sin(h); on.riv = D.riv.map(([k, cl, nm], i) => { const g = D.med0 === 'water' ? 5.4 : 3.1, sd = (i ? 2 : 1) * -g, q = { x: D.at[0] + c * sd * -1 * (D.id === 'lap' ? 1 : 1), z: D.at[1] - n * sd * -1, y: 0, yaw: h, v: 0, s: 0, lat: (i ? 1 : -1) * .8, sk: (1 - i * .035) * (o.story ? .92 : 1), name: nm }; if (D.id === 'lap') { q.x = D.at[0] - 1 + i * -5.6; q.z = D.at[1] - 4.3; } else { q.x = D.at[0] + 2 - i * 1; q.z = D.at[1] - 5.2 - i * 5; } q.C = new Crewed(this.scene, k, cl, [[{ hair: '#2a1c18', long: 1, shirt: '#e8e4da', grim: 1 }], [{ hair: '#5a5450', shirt: '#3a4a5a', grim: 1 }]][i], this.mats); return q; }); }
    if (D.kind === 'fares') { on.left = 95; on.t = 0; this.fare(); } if (D.kind === 'stops' && D.get !== 'net' && D.get !== 'crate') this.queue();
    if (D.kind === 'hunt') { on.t = 0; const at = [-470, -120]; this.chase.set({ n: 2, who: 'Mr. Shih', say: 'That\'s him! The black one, with no lights. Stay on him!', by: 'boat', run: { n: 'The smuggler', hp: 14, at }, j: null, run1: 1, done: () => this.end(1) }); }
    if (D.med0 === 'road' && ['race', 'time', 'stops'].includes(D.kind)) this.clear();
    this.drive.lock = on.t < 0; document.body.classList.add('run'); this.hud(1);
  }
  /** word gets about: most people keep off the road until it's over. The ones you can't see are gone, and the rest thin out by themselves */
  clear() { const T = this.traffic, c = this.cam, d = c.getWorldDirection(new THREE.Vector3()), w = this.rider; T.thin = .3; T.v = T.v.filter(o => { const x = o.x - c.position.x, z = o.z - c.position.z, l = hyp(x, z) || 1; return (x * d.x + z * d.z) / l > .35 && l < 90 && hyp(o.x - w.x, o.z - w.z) > 6; }); }
  /** what the arrows and the pin should point at */
  goal() {
    const on = this.on, D = this.drive; if (on) return this.gateT(); if (!this.want) return null; const R = RUNS[this.want], V = this.cars[this.want]; if (R.own) return { ...this.startT(this.want), tight: 1 }; if (V && D.V !== V) { const [x, z] = V.q.med === 'road' ? V.side(1, .7) : [V.x, V.z]; return { x, z, name: cap(the(V.k)), tight: 1 }; } return this.startT(this.want);
  }
  gateT() { const on = this.on; if (!on) return null; if (on.D.kind === 'fares') return on.f ? { x: on.f.x, z: on.f.z, name: on.f.in ? on.f.name : 'Your next fare' } : null; if (on.D.kind === 'hunt') { const q = this.chase.run; return q ? { x: q.x, z: q.z, name: 'The smuggler' } : null; } const g = on.G[on.n]; return g ? { x: g.x, z: g.z, y: g.y, name: on.n === on.G.length - 1 ? 'The finish' : 'The next gate' } : null; }
  /** for the ticket in the corner */
  card(left) {
    const on = this.on, id = on ? on.id : this.want; if (!id) return null; const R = RUNS[id], T = this.goal(), w = this.S.foot ? this.walk.foot : this.rider, m = T ? Math.round(hyp(T.x - w.x, T.z - w.z) / 5) * 5 : 0; let step = R.own ? 'Stop on the line' : this.drive.V === this.cars[id] ? 'Go to the start' : `Get into ${the(R.k)}`, where = `${m} m`, note = on ? 'Get out to give up' : 'Talk again to call it off';
    if (on) { const k = R.kind; if (k === 'race' || k === 'time') step = k === 'race' ? `You're ${TH[this.place()]}` : 'Through the gates'; if (k === 'stops') step = on.hold ? on.D.get === 'crate' ? 'Hold it there' : 'Wait for them' : R.what; if (k === 'fares') { step = on.f?.in ? `Take them to ${on.f.name}` : 'Pick up your fare'; } if (k === 'hunt') { step = 'Don\'t let him get away'; note = ''; } if (k === 'race' || k === 'time' || k === 'stops') where = `${R.kind === 'stops' ? 'Stop' : 'Gate'} ${Math.min(on.n + 1, on.G.length)} of ${on.G.length}, ${m} m`; }
    return { c: R.c1, icon: R.zh[0], step, zh: R.zh, dish: R.n, where, note };
  }
  get hue() { const id = this.on?.id || this.want; return id ? RUNS[id].c1 : ''; }
  place() { const on = this.on; return 1 + on.riv.filter(q => q.fin || q.s > on.me).length; }

  // ================= each frame =================
  step(dt, playing) {
    this.t += dt; const S = this.S, D = this.drive, live = playing && S.mode === 'ride' && !this.world.frozen; if ((this.tt = (this.tt || 0) - dt) < 0) { this.tt = .3; for (const id in RUNS) this.person(id); }
    const c = this.cam.position; for (const id in this.men) { const a = this.men[id], w = S.foot ? this.walk.foot : this.rider, d = hyp(a.x - w.x, a.z - w.z); a.m.visible = hyp(a.x - c.x, a.z - c.z) < 70; a.face = d < 9 ? Math.atan2(w.x - a.x, w.z - a.z) : a.y0; a.step(dt); } this.people(dt);
    if (!live) { if (!this.on) return; if (S.mode === 'title') this.stop(); return; }
    if (this.want && !this.on) { const R = RUNS[this.want], V = this.cars[this.want], w = S.foot ? this.walk.foot : this.rider; if (!R.own && (!V || V.dead || V.gone)) { this.cancel('That one\'s finished'); return; } if (hyp(w.x - R.at[0], w.z - R.at[1]) > 160) { this.cancel('You left. Come back any time'); return; } const id = this.want; if (R.own ? !S.foot && !D.V && !this.walk.busy : D.V === V && !D.seq) { if (R.own || R.kind !== 'fares') this.start(id, { V: R.own ? null : V }); else this.begin(id, { V }); } }
    const on = this.on; if (!on) { this.G[0].visible = this.G[1].visible = false; if (this.want && RUNS[this.want].own) { this.on = { D: { med0: 'road' } }; const [x, z, h] = RUNS[this.want].at; this.show(0, { x, z, y: gy(x, z), h, W: 2.4, stop: 1 }, 1); this.on = null; } return; }
    const R = on.D, w = this.rider, V = on.V; if (on.done) { if ((on.done -= dt) < 0) this.stop(); this.rivals(dt); return; }
    // out of it, or it's a wreck
    if (V && (V.dead || V.gone)) { this.end(0, 'It\'s wrecked'); return; } const inn = V ? D.V === V : !S.foot && !D.V; if (!inn) { on.out += dt; if (on.out > 9) { this.end(0, 'You gave up'); return; } } else on.out = 0;
    const t0 = on.t; on.t += dt; if (on.t < 0) { const a = Math.ceil(-t0), b = Math.ceil(-on.t); if (a !== b && b < 3 || t0 < -3.3 && on.t >= -3.3) { this.snd.note?.(440, .16, 0, 'square', .5); this.big(String(Math.min(3, b))); } } else if (t0 < 0) { D.lock = false; this.snd.note?.(880, .4, 0, 'square', .6); this.snd.whoosh?.(); this.big('Go'); }
    if (R.kind === 'fares') this.fares(on, dt, inn); else if (R.kind === 'hunt') { if (!this.chase.on && !on.done) { this.end(0); return; } } else if (on.t > 0 && inn) this.gate(on, w, dt);
    this.rivals(dt); if (this.on !== on || on.done) return; if (R.kind === 'fares') { const f = on.f; this.show(0, f && { x: f.x, z: f.z, y: gy(f.x, f.z), W: 5, stop: 1 }, f?.in); this.show(1, null); } else { this.show(0, on.G[on.n], on.n === on.G.length - 1); this.show(1, on.G[on.n + 1]); } this.hud();
    if (R.kind === 'race' && !on.lost) { const q = on.riv.find(p => p.fin); if (q) { on.lost = 1; if (on.o.story) { this.end(0); return; } this.ui.toast(q.name, 'Too slow!', 3000); on.t9 = on.t + 25; } } if (on.t9 && on.t > on.t9) this.end(0);
  }
  gate(on, w, dt) {
    const g = on.G[on.n], R = on.D; if (!g) return; const dx = w.x - g.x, dz = w.z - g.z, d = hyp(dx, dz), y = w.y || 0; on.me = Math.max(on.n ? on.G[on.n - 1].s : 0, g.s - d);
    if (g.stop) { const slow = Math.abs(w.v) < 1.4 && (R.med0 !== 'air' || !on.V.air && Math.abs(y - g.y) < 2.4); if (d < R.r && slow) { if (!on.hold) { on.hold = R.get === 'net' ? 2.6 : R.get === 'crate' ? 2.4 : 9; on.w9 = on.hold; if (R.get === 'board' || R.get === 'bags') this.board(on); else if (R.get === 'net') this.snd.zip?.(); } on.hold -= dt; if (R.get === 'net' && Math.random() < dt * 14) this.drive.puffs.flat.add(g.x + rnd(-1, 1), .06, g.z + rnd(-1, 1), rnd(-.6, .6), 0, rnd(-.6, .6), .5, 1.6, 1.2, .4, this.foam ||= [.8, .9, 1]); const ok = R.get === 'board' || R.get === 'bags' ? !this.walkers.some(a => a.to) || on.hold < 0 : on.hold < 0; if (ok) { on.hold = 0; this.pass(on); } } else if (d > R.r + 2) on.hold = 0; return; }
    const f = dx * Math.sin(g.h) + dz * Math.cos(g.h), l = Math.abs(dx * Math.cos(g.h) - dz * Math.sin(g.h)), was = on.f0; on.f0 = on.k0 === on.n ? f : undefined; on.k0 = on.n; if (was === undefined || on.f0 === undefined || was * f > 0 && was !== 0 || Math.abs(f - was) > 6) return; if (l > g.W + (R.med0 === 'road' ? 1.8 : 1) || R.med0 === 'air' && Math.abs(y + 1 - g.y) > g.W + 1) { if (l < 26 && !(on.miss > this.t)) { on.miss = this.t + 2.5; this.ui.pop('You missed it. Go back through'); } return; } this.pass(on);
  }
  pass(on) { on.n++; on.f0 = undefined; const last = on.n >= on.G.length; this.snd.note?.(last ? 988 : 620 + (on.n % 5) * 60, .18, 0, 'triangle', .7); if (last) { this.end(on.D.kind === 'race' ? this.place() === 1 ? 1 : 0 : 1); return; } if (on.D.kind === 'stops' && on.D.get !== 'net' && on.D.get !== 'crate') this.queue(); }

  // ================= the others =================
  rivals(dt) {
    const on = this.on; if (!on?.riv.length) return; const L = on.L, water = on.D.med0 === 'water', w = this.rider; for (const q of on.riv) {
      let e = 0; if (on.t > 0 && !q.fin) { const la = water ? 13 : 9; while (q.s < L && hyp(along(on.line, q.s + la)[0] - q.x, along(on.line, q.s + la)[1] - q.z) < la) q.s += .5; const A = along(on.line, Math.min(L, q.s + la)), B = along(on.line, Math.min(L, q.s + la + (water ? 20 : 16))), bend = Math.abs(angDiff(A[2], B[2])), lead = q.s - (on.me || 0), top = (water ? 18.2 : 20.6) * q.sk * clamp(1 - lead * .0035, .8, 1.1); let lat = q.lat; for (const o of this.traffic.v) { const dx = o.x - q.x, dz = o.z - q.z, f = dx * Math.sin(q.yaw) + dz * Math.cos(q.yaw), l = dx * Math.cos(q.yaw) - dz * Math.sin(q.yaw); if (!water && f > 0 && f < 17 && Math.abs(l) < 2.6) lat = l > 0 ? q.lat - 3.2 : q.lat + 3.2; }
        q.lt = damp(q.lt ?? 0, lat, 2, dt); const tx = A[0] + Math.cos(A[2]) * q.lt, tz = A[1] - Math.sin(A[2]) * q.lt; e = angDiff(q.yaw, Math.atan2(tx - q.x, tz - q.z)); const vm = top * (1 - .46 * Math.min(1, bend * 1.1)) * (Math.abs(e) > .6 ? .7 : 1); q.v = damp(q.v, vm, vm < q.v ? 2.2 : water ? .7 : .85, dt); q.yaw += clamp(e, -1, 1) * Math.min(1, dt * (water ? 2.6 : 4.6)); if (q.s >= L - la - 1) { q.fin = on.t; } } else if (q.fin) q.v = damp(q.v, 0, .8, dt);
      q.x += Math.sin(q.yaw) * q.v * dt; q.z += Math.cos(q.yaw) * q.v * dt; const ex = q.x - w.x, ez = q.z - w.z, l = hyp(ex, ez), W = water ? 3.4 : 2.3; if (l < W && l > .01) { q.x += ex / l * (W - l) * .6; q.z += ez / l * (W - l) * .6; if (!(q.bump > this.t)) { q.bump = this.t + .7; this.snd.thud?.(.6); w.shake = Math.max(w.shake || 0, .25); } } for (const o of on.riv) if (o !== q) { const ax = q.x - o.x, az = q.z - o.z, m = hyp(ax, az); if (m < W && m > .01) { q.x += ax / m * (W - m) * .5; q.z += az / m * (W - m) * .5; } }
      if (water) { ashore(q); this.drive.wake(q.C.V, dt); q.y = 0; } else { push(q, .95); const s = Math.sin(q.yaw), c = Math.cos(q.yaw), a = gy(q.x + s * 1.3, q.z + c * 1.3), b = gy(q.x - s * 1.3, q.z - c * 1.3); q.y = damp(q.y, (a + b) / 2 + .015, 14, dt); q.slope = damp(q.slope || 0, Math.atan2(a - b, 2.6), 12, dt); } q.C.pose(q, dt, e);
    }
  }

  // ================= people at the kerb =================
  walker(look, x, z, k) { const a = new Actor(this.scene, look, x, z, 0, null); a.k = k; this.walkers.push(a); return a; }
  /** who is waiting at the next stop */
  queue() { const on = this.on, g = on.G[on.n]; if (!g) return; const c = Math.cos(g.h), s = Math.sin(g.h), n = on.D.get === 'bags' ? 3 : 2 + on.n % 2; for (let i = 0; i < n; i++) { const F = FARES[(on.n * 3 + i) % FARES.length].look; for (let o = 1.5; o < 8; o += .5) { const x = g.x - c * (on.D.k === 'bus' ? 1.6 + o : 1.2 + o) + s * (i - 1) * 1.1, z = g.z + s * (on.D.k === 'bus' ? 1.6 + o : 1.2 + o) + c * (i - 1) * 1.1; if (open(x, z, .3) && kerbAt(x, z) > .05) { const a = this.walker(F, x, z, on.n); a.yaw = g.h + PI / 2; a.wait = 1; if (on.D.get === 'bags') { base(a.m, 'carry'); a.bag = new THREE.Mesh(this.bagG ||= (() => { const b = new GB(); b.ball(0, 0, 0, .17, col('#4a7ac8'), .1, undefined, 1, 8); b.cyl(0, .12, .24, 0, .05, .02, 6, col('#4a7ac8')); return b.build(); })(), this.mats.c); this.scene.add(a.bag); } break; } } } }
  /** you've stopped: they come over */
  board(on) { const V = on.V, bus = on.D.k === 'bus'; let i = 0; for (const a of this.walkers) if (a.wait && a.k === on.n) { a.wait = 0; const p = bus ? V.side(-1, .35, 4.2) : [V.x - Math.sin(V.h) * (V.l / 2 + .7) + Math.cos(V.h) * (i - 1) * .7, V.z - Math.cos(V.h) * (V.l / 2 + .7) - Math.sin(V.h) * (i - 1) * .7]; a.go([[a.x, a.z], p], 2.3); a.to = 1; a.dl = i++ * .35; a.home = [a.x, a.z]; if (bus) V.open = 1; } }
  people(dt) {
    const c = this.cam.position; for (const a of [...this.walkers]) {
      if (a.to && a.dl > 0) a.dl -= dt; else a.step(dt); a.m.visible = hyp(a.x - c.x, a.z - c.z) < 75; if (a.bag) { a.bag.visible = a.m.visible && !a.thrown; a.bag.position.set(a.x + Math.sin(a.yaw) * .34, a.y + .72, a.z + Math.cos(a.yaw) * .34); }
      if (a.to && !a.path) { a.to = 0; if (a.bag) { a.thrown = 1; base(a.m, null); act(a.m, 'throw', { T: .6 }); this.snd.thud?.(.25); a.back = .8; } else { this.drop(a); if (this.on?.V?.k === 'bus') this.on.V.shut = 1.2; continue; } }
      if (a.back && (a.back -= dt) <= 0) { a.back = 0; a.go([[a.x, a.z], a.home], 1.5); a.leave = 1; } if (a.leave && !a.path || (!this.on || a.leave) && hyp(a.x - c.x, a.z - c.z) > 40) this.drop(a);
    }
  }
  drop(a) { if (a.bag) this.scene.remove(a.bag); a.off(); const i = this.walkers.indexOf(a); if (i >= 0) this.walkers.splice(i, 1); }

  // ================= the taxi =================
  fare() { const on = this.on, w = this.rider, L = KERB.filter(k => { const d = hyp(k[0] - w.x, k[1] - w.z); return d > 45 && d < 190 && open(k[2], k[3], .3); }), k = L[Math.random() * L.length | 0] || KERB[0], F = FARES[(on.got + (on.i0 ??= Math.random() * FARES.length | 0)) % FARES.length], a = this.walker(F.look, k[2], k[3], -1); a.yaw = Math.atan2(k[0] - k[2], k[1] - k[3]); a.fixed = 1; on.f = { x: k[0], z: k[1], F, a, in: 0 }; base(a.m, null); }
  fares(on, dt, inn) {
    const V = on.V, f = on.f, w = this.rider; on.left -= dt; const beep = Math.ceil(on.left); if (beep < 11 && beep !== on.beep) { on.beep = beep; this.snd.tick?.(); } if (on.left <= 0) { this.end(on.got >= 2 ? 1 : 0, on.got ? '' : 'Nobody got where they were going'); return; } if (!f || !inn) return; const d = hyp(w.x - f.x, w.z - f.z), slow = Math.abs(w.v) < 1.2;
    if (!f.in) { if (!f.wv && d < 34) { f.wv = 1; act(f.a.m, 'wave', { T: 1.6 }); } if (f.a && !f.go && d < 8 && slow) { f.go = 1; const s = (f.a.x - V.x) * Math.cos(V.h) - (f.a.z - V.z) * Math.sin(V.h) > 0 ? 1 : -1; f.s = s; f.a.go([[f.a.x, f.a.z], V.side(s, .5, -.9)], 2.6); f.a.dl = 0; } if (f.go) { on.left += dt; if (d > 11) { f.go = 0; f.a.path = null; } else if (!f.a.path) { this.drop(f.a); f.a = null; f.go = 0; f.in = 1; V.px = 2; f.p = this.drive.man(V, f.F.look, 2); this.snd.thud?.(.35); const L = KERB.filter(k => { const e = hyp(k[0] - V.x, k[1] - V.z); return e > 130 && e < 330; }), k = L[Math.random() * L.length | 0]; f.x = k[0]; f.z = k[1]; f.out = [k[2], k[3]]; f.name = streetAt(k[0], k[1]).en; const R = route(V.x, V.z, k[0], k[1]); f.L = R.L; f.t = 0; on.left += Math.min(46, R.L / 10.5 + 7); this.ui.toast('Your fare', `${f.F.in} ${f.name}.`, 5600); } } }
    else { f.t += dt; if (!f.mid && f.t > 8.5) { f.mid = 1; this.ui.toast('Your fare', f.F.mid, 6500); } if (d < 8 && slow) { const pay = Math.round((85 + f.L * .55) / 5) * 5; on.got++; on.money += pay; this.S.money += pay; V.body.remove(f.p); f.p.geometry.dispose(); V.men = (V.men || []).filter(q => q !== f.p); if (!V.men.length) V.men = null; V.px = 0; const s = (f.out[0] - V.x) * Math.cos(V.h) - (f.out[1] - V.z) * Math.sin(V.h) > 0 ? 1 : -1, [x, z] = V.side(s, .6, -.9), a = this.walker(f.F.look, x, z, -1); act(a.m, 'swing', { T: .3 }); a.go([[x, z], f.out, [f.out[0] + rnd(-9, 9), f.out[1]]], 1.5); a.leave = 1; this.ui.toast('Your fare', f.F.out, 5600); this.ui.pop(`+${this.money(pay)}, ${on.got} ${on.got === 1 ? 'fare' : 'fares'}`); this.snd.stamp?.(); on.left += 6; this.save(); if (on.got >= 10) { this.end(1); return; } this.fare(); } }
  }

  // ================= the end of it =================
  end(win, why) {
    const on = this.on; if (!on || on.done) return; const R = on.D, S = this.S, id = on.id, t = on.t, rec = (S.runs ||= {})[id] ||= { n: 0 }; let m = -1; on.done = .1; this.drive.lock = false; if (R.kind === 'fares') { m = win ? R.med.findIndex(k => on.got >= k) : -1; if (on.got > (rec.t || 0)) rec.t = on.got; } else if (win && !why) { m = R.med ? R.med.findIndex(k => t <= k) : 0; if (R.kind !== 'hunt' && (!rec.t || t < rec.t)) { on.best = rec.t ? 1 : 0; rec.t = Math.round(t * 10) / 10; } }
    if (R.kind === 'hunt' && !win && this.chase.on) this.chase.end(); const good = win && !why, first = good && !rec.w; if (good) { rec.w = 1; rec.n++; if (m >= 0 && (rec.m === undefined || m < rec.m)) rec.m = m; this.walk.did('run:' + id); this.snd.cheer?.(); this.big(R.kind === 'race' ? 'You won' : R.kind === 'hunt' ? 'Got him' : m >= 0 ? MED[m] : 'Finished', 1); }
    if (good && !on.o.story && R.pay) { const p = Math.round(R.pay * (first ? 1 : .5) * (m < 0 ? .5 : 1 - m * .2) / 10) * 10; S.money += p; setTimeout(() => this.ui.pop(`+${this.money(p)}${on.best ? ', new best time' : ''}`), 900); }
    if (R.kind === 'fares' && on.f?.p) { const V = on.V; V.body.remove(on.f.p); on.f.p.geometry.dispose(); V.men = null; V.px = 0; } if (why) this.ui.pop(why); if (!on.o.story && !why && !(R.kind === 'fares' && !on.got)) setTimeout(() => this.ui.toast(R.man.n, good && (m >= 0 || !R.med) ? R.win : R.lose, 7000), 1400); else if (!on.o.story && !why) this.ui.toast(R.man.n, R.lose, 6000);
    this.G[0].visible = this.G[1].visible = false; on.done = on.riv.length ? 5 : .1; if (on.V && !on.o.story) on.V.job = 0; this.hud(0); this.save(); const cb = on.o.done; if (cb) { on.done = .05; cb(!!good); }
  }
  stop() { const on = this.on; if (!on) return; this.drive.lock = false; this.traffic.thin = 0; for (const q of on.riv) q.C.off(); for (const a of [...this.walkers]) if (!a.leave) { a.wait = 0; a.leave = 1; a.home ||= [a.x, a.z]; } this.on = null; this.G[0].visible = this.G[1].visible = false; document.body.classList.remove('run'); $('runh').classList.add('off'); }
  reset() { this.stop(); this.want = null; for (const a of [...this.walkers]) this.drop(a); for (const id in this.men) { this.men[id].off(); delete this.men[id]; } this.cars = {}; }

  // ================= on the screen =================
  big(t, end) { const b = $('runb'); b.textContent = t; b.classList.toggle('win', !!end); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); }
  hud(s) {
    const e = $('runh'), on = this.on; if (s === 0) { setTimeout(() => { if (!this.on || this.on.done) e.classList.add('off'); }, 3200); return; } if (s === 1) { e.classList.remove('off'); e.style.setProperty('--c', on.D.c1); this.last = ''; } if (!on || on.done) return; const R = on.D, k = R.kind, rec = this.S.runs?.[on.id]?.t; if (k === 'hunt') { e.classList.add('off'); return; }
    const a = k === 'fares' ? clock(on.left) : clock(on.t), b = k === 'fares' ? `${on.got} ${on.got === 1 ? 'fare' : 'fares'}, ${this.money(on.money)}` : k === 'race' ? `${TH[this.place()]} of ${on.riv.length + 1}` : (() => { const m = R.med.findIndex(q => on.t <= q); return m < 0 ? 'Finish it anyway' : `${MED[m]} until ${clock(R.med[m])}`; })(), c = rec && k !== 'fares' ? `Best ${clock(rec)}` : ''; if (a + b + c === this.last) return; this.last = a + b + c; $('runT').textContent = a; $('runA').textContent = b; $('runC').textContent = c; e.classList.toggle('low', k === 'fares' && on.left < 10);
  }
  /** for the book */
  list() { return Object.values(RUNS).map(R => { const r = this.S.runs?.[R.id]; return { id: R.id, n: R.n, zh: R.zh, c: R.c1, who: R.man.n, at: R.man.at, where: streetAt(R.man.at[0], R.man.at[1]).en, t: r?.t ? R.kind === 'fares' ? `${r.t} ${r.t === 1 ? 'fare' : 'fares'}` : clock(r.t) : '', m: r?.w ? r.m ?? 0 : -1, w: !!r?.w }; }); }
}

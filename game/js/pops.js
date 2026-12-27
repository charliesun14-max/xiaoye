// The balloon wall at the night market: an air rifle, sixty-five balloons and a bear. Ten shots at whichever one lights up, a minute of rows that won't hold still, or a wall shared with somebody who's better than you.
// Measured from the middle of the stall: the wall is at -Z, the counter's in front of you, and you stand at +Z.
import { THREE, GB, col, clamp, lerp, smooth, damp } from './core.js';
import { CITY } from './where.js';
import { material } from './render.js';
import { CARE } from './lean.js';
import { knock, bell } from './hallkit.js';
import { High, put } from './skykit.js';
import { grab, PI } from './outkit.js';
import { posture } from './patrons.js';
import { person } from './models.js';
import { act, base } from './acts.js';
import { money } from './ui.js';
import { Art, H } from './stallart.js';
import { STAND } from './nightmarket.js';
import { KINDS } from './markettext.js';

const { sin, cos, abs, min, max, hypot: hyp, random, round, ceil, exp, tan, atan } = Math, V3 = THREE.Vector3, A0 = new V3(), A1 = new V3(), D = new THREE.Object3D(), K0 = new THREE.Color(), pick = l => l[random() * l.length | 0];
const NX = 13, NY = 5, N = NX * NY, X = i => -1.62 + i * .27, Y = j => 1.42 + j * .25, ZB = -.47, R0 = .108, LOAD = .34, EYE = [0, 1.6, 1.98], LOOP = 15 * .27, SCRAPS = CARE ? 48 : 90, FEE = 50;
const PLAIN = ['#ff3a5a', '#ff8a1e', '#3ad0ff', '#6af08a', '#ff7ac8', '#a07aff', '#f4f0e8'], GOLD = '#ffd21e', BLACK = '#14151a', MINE = '#ff2f4a', THEIRS = '#2f9aff';
const lower = n => n.replace(/^The |^A /, w => w.toLowerCase()), BOSS = KINDS.balloon.n, ZH = KINDS.balloon.zh;
/** who you can shoot against: name, how long they take over a shot, how often they hit, what they're like, how they look, what it's worth */
const PACK = {
  taipei: [
    ['Little Hao', 1.5, .6, 'He\'s eleven, and he\'s got his own cushion to stand on. "I\'m not allowed to lose," he says. "My sister\'s watching."', { shirt: '#f2c21a', pants: '#2a2d38', hair: '#17141a', h: .82 }, 120],
    ['The night nurse', 1.2, .72, 'She\'s still got her badge on. "I find veins in the dark for a living," she says. "Go ahead."', { f: 1, shirt: '#8ac8d8', pants: '#8ac8d8', hair: '#1a1614', bun: 1 }, 260],
    ['The man from the pawn shop', 1.02, .8, 'He takes his ring off, and his watch, and lays them on the counter in a row. He doesn\'t say anything.', { shirt: '#3a3f4a', pants: '#1f2126', hair: '#6a6660', wear: 'jacket' }, 520],
    [BOSS, .86, .9, '"Nineteen years in the army," he says, and picks up the gun in the middle, the one that isn\'t honest. "Let\'s see what they taught you."', KINDS.balloon.look, 1000]],
  seoul: [
    ['The Friday boy', 1.5, .62, 'He comes every Friday and he always misses the last one. "It\'s not the last one yet," he tells the wall.', { shirt: '#4a6ad8', pants: '#23262c', hair: '#17141a', h: .92 }, 120],
    ['A corporal on leave', 1.2, .72, 'He\'s got until six in the morning. "I do this all day," he says. "For free. In the rain."', { shirt: '#5a6448', pants: '#4a5238', hair: '#1a1614', cap: '#4a5238' }, 260],
    ['The archery coach', 1.02, .81, 'She looks at the gun as if it were a toy. It is a toy. She still breathes out first.', { f: 1, shirt: '#f2f2ee', pants: '#23262c', hair: '#1a1614', long: 1 }, 520],
    [BOSS, .86, .9, '"I came fourth," he says, and rolls his shoulders. "Tonight there are only two of us. So I can\'t come fourth."', KINDS.balloon.look, 1000]],
  shanghai: [
    ['Fatty Zhou\'s nephew', 1.5, .6, 'He\'s got a bag of chestnuts in one hand, and he isn\'t going to put it down.', { shirt: '#d8641b', pants: '#2a2d38', hair: '#17141a', h: .94 }, 120],
    ['The bus driver', 1.2, .72, '"Thirty-one years on the 20 bus," she says. "I\'ve got eyes in the back of my head, and they\'re both better than yours."', { f: 1, shirt: '#3a5a8a', pants: '#23262c', hair: '#6a5a50', perm: 1 }, 260],
    ['The dentist', 1.02, .81, 'He wipes the stock with a handkerchief and folds it up again. "This won\'t hurt," he says.', { shirt: '#e8ecf0', pants: '#3a3f4a', hair: '#2a2624', glasses: 1 }, 520],
    [BOSS, .86, .9, '"WHAT?" he says. "ME? RIGHT!" He puts out two balloons before he\'s finished saying it, only to check the gun.', KINDS.balloon.look, 1000]],
}[CITY];
const SHAPE = () => { const g = new GB(), w = [1, 1, 1]; g.ball(0, 0, 0, 1, w, .16, [1, 0], 1.12, CARE ? 10 : 14); g.geo(new THREE.ConeGeometry(.2, .26, 6), new THREE.Matrix4().makeTranslation(0, -1.2, 0), w, .16, [1, 0]); return g.build(); };
/** thin rubber: it shines, and the light comes through it at the edges */
const RUBBER = () => new THREE.ShaderMaterial({ vertexShader: 'varying vec3 n,p,c;void main(){vec4 q=modelViewMatrix*instanceMatrix*vec4(position,1.);p=q.xyz;n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);c=instanceColor;gl_Position=projectionMatrix*q;}',
  fragmentShader: 'varying vec3 n,p,c;void main(){vec3 m=normalize(n),v=normalize(-p),a=normalize(vec3(-.25,.85,.5)),b=normalize(vec3(.5,.7,.35));float d=max(dot(m,a),0.),f=1.-max(dot(m,v),0.),s=pow(max(dot(m,normalize(a+v)),0.),70.),t=pow(max(dot(m,normalize(b+v)),0.),26.);vec3 l=c*(.3+.62*d+.42*f*f)+mix(vec3(1.),c,.25)*(s*1.5+t*.16);gl_FragColor=vec4(l,1.);}' });
/** the air rifle. It points along +z, and your eye's behind the back of it */
function rifle() {
  const g = new GB(), w = col('#7a4a26'), w2 = col('#5a3318'), s = col('#23272e'), CH = [0, 1], O = [0, 0]; g.limb([0, -.075, -.34], [0, -.03, -.06], .034, .026, w, 0, O, 9); g.cube(0, -.13, -.35, .044, .12, .05, w2, 0, O); g.limb([0, -.035, -.07], [0, -.095, -.02], .02, .022, w, 0, O, 8); g.limb([0, -.022, -.07], [0, -.014, .16], .021, .024, s, 0, CH, 10); g.limb([0, -.012, .16], [0, -.012, .44], .025, .021, w, 0, O, 9); for (let i = 0; i < 5; i++) g.cyl(0, -.0405, -.0385, .24 + i * .035, .012, .012, 6, w2); g.limb([0, .012, .1], [0, .012, .72], .0105, .0095, s, 0, CH, 9); g.limb([0, .012, .7], [0, .012, .735], .014, .014, s, 0, CH, 9); g.cube(0, .03, .705, .003, .02, .008, col('#ff5a3a'), 3, [0, 2]); for (const e of [-1, 1]) g.cube(e * .005, .028, .13, .004, .012, .006, s, 0, CH); g.cube(0, -.074, .02, .008, .034, .008, s, 0, CH); g.cube(0, -.09, .03, .008, .004, .07, s, 0, CH);
  return g.build();
}

/** the hands on it, and what you've got on over your arms */
function hands(look) {
  const g = new GB(), k = col(look.skin || '#f0c8a4'), c = col(look.shirt || '#4a5a6a'), P = [0, 0]; g.ball(.0, -.036, .31, .037, k, .02, P, .82, 9); for (let i = 0; i < 4; i++) g.limb([.03, -.036, .275 + i * .021], [.033, -.004, .28 + i * .021], .0092, .0085, k, .02, P, 6); g.limb([-.02, -.03, .3], [-.032, .004, .325], .011, .009, k, .02, P, 6); g.limb([.012, -.06, .29], [.052, -.15, .18], .029, .032, k, .02, P, 9); g.limb([.04, -.125, .21], [.16, -.34, -.12], .044, .064, c, .02, P, 12); g.limb([.036, -.117, .222], [.05, -.143, .19], .047, .048, c, .02, P, 12); g.ball(-.004, -.082, -.03, .034, k, .02, P, .95, 9); for (let i = 0; i < 3; i++) g.limb([-.022, -.066 - i * .017, -.022], [.014, -.068 - i * .017, -.002], .009, .0085, k, .02, P, 6); g.limb([-.016, -.062, -.02], [-.012, -.066, .022], .009, .008, k, .02, P, 6); g.limb([-.01, -.095, -.05], [-.05, -.2, -.22], .029, .032, k, .02, P, 9); g.limb([-.036, -.165, -.16], [-.12, -.32, -.42], .048, .06, c, .02, P, 10); return g.build();
}

export class Pops extends High {
  constructor(A) {
    super(A, 'pops', { rooms: {} }, 'x'); Object.assign(this, { name: 'the balloon wall', title: 'Ten shots', again: 'Another go', bye: 'Put the gun down', price: FEE, wl: Array.from({ length: N + NY * 2 }, () => ({ s: 0, on: 0, x: 0, y: 9, z: ZB, w: 0, wv: 0, c: '#fff', k: 1 })), S: [] });
    const P = this.P = STAND.balloon; if (!P) return; const G = this.G0 = new THREE.Group(); G.position.set(P.x, P.y, P.z); G.rotation.y = P.yaw; G.updateMatrixWorld(true); G.visible = false; A.scene.add(G);
    addEventListener('pointerdown', e => this.point(e, 1), true); addEventListener('pointermove', e => this.point(e, 0), true); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => this.point(e, -1), true);
  }
  far() { const c = this.A.cam.position; return hyp(c.x - this.P.x, c.z - this.P.z); }
  local(x, z) { A0.set(x, 0, z); this.G0.worldToLocal(A0); return [A0.x, A0.z]; }
  every() { if (!this.P) return; const on = this.far() < 46; if (on) this.build(); if (this.G0.visible !== on) this.G0.visible = on; }
  build() {
    if (this.built) return; this.built = 1; const G = this.G0, c = material({ COLONLY: 1 }), m = this.im = new THREE.InstancedMesh(SHAPE(), RUBBER(), this.wl.length), b = new GB(); m.frustumCulled = false; m.setColorAt(0, new THREE.Color()); G.add(m); b.cube(0, 0, 0, 1, 1, .12, [1, 1, 1], .2, [1, 2]); this.sc = new THREE.InstancedMesh(b.build(), c, SCRAPS); this.sc.frustumCulled = false; this.sc.setColorAt(0, new THREE.Color()); this.sc.visible = false; G.add(this.sc);
    const ring = (a, b, c, o) => { const r = new THREE.Mesh(new THREE.RingGeometry(a, b, 40), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, depthTest: false })); r.renderOrder = 9; return r; }; this.dot = ring(.82, 1, '#fff', .95); this.dot.add(ring(1, 1.13, '#0c0d12', .5), ring(0, .11, '#ff4a3a', 1)); this.dot.visible = false; G.add(this.dot); this.halo = new THREE.Mesh(new THREE.TorusGeometry(.142, .011, 8, 36), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2b0').multiplyScalar(2.2) })); this.halo.visible = false; G.add(this.halo);
    const g = this.gun = new THREE.Mesh(rifle(), this.A.mats.v); g.visible = false; this.A.scene.add(g); const t = this.rest = new THREE.Mesh(g.geometry, this.A.mats.v); t.position.set(0, 1.21, 1.12); t.rotation.set(.02, PI, 0); G.add(t);
    { const a = new Art(5); a.g = a.near; H.plush(a, 0, 0, 0, 1, '#c8986a', 0, .06); this.bear = new THREE.Mesh(a.near.build(), this.A.mats.v); this.bear.visible = false; this.g.add(this.bear); } this.fill(); this.draw();
  }
  /** a wall the way it looks when nobody's shooting at it */
  fill() { this.wl.forEach((b, i) => { const k = i % NX, j = i / NX | 0; if (i >= N) { b.on = b.s = 0; b.t = 0; return; } Object.assign(b, { x: X(k), y: Y(j), z: ZB, c: PLAIN[(k * 2 + j * 3) % 7], on: 1, s: 1, t: 1, w: 0, wv: 0, k: 1, q: '', j, i: k }); }); }
  draw() {
    const m = this.im; this.wl.forEach((b, i) => { const s = R0 * b.s; D.position.set(b.x, b.y + (b.s < 1 ? (b.s - 1) * .06 : 0), b.z); D.rotation.set(b.w * .5, 0, b.w); D.scale.set(s, s, s); if (b.s < .01) D.scale.setScalar(0); D.updateMatrix(); m.setMatrixAt(i, D.matrix); m.setColorAt(i, K0.set(b.c).multiplyScalar(b.k)); }); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
  }

  // ================= asking =================
  room() { return this.A.inner.list.find(r => r.key === 'xmballoon'); }
  rank() { return min(4, this.A.rec.w.pops || 0); }
  offer(R) { return this.P && { t: 'Shoot at the balloons', f: () => this.ask(R) }; }
  ask(R) {
    const A = this.A, n = this.rank(), [who, , , , , pay] = PACK[min(3, n)], b = A.rec.b, T = {
      taipei: b.pops ? `${b.pops} out of ten, last I looked.${b.pops > 9 ? ' I had to order another bear.' : ' The bear\'s still up there.'}` : 'Ten shots. When one lights up, you shoot that one. Not the one beside it. Everybody shoots the one beside it.',
      seoul: b.pops ? `Your best is ${b.pops}. ${b.pops > 9 ? 'I tell people about it.' : 'Mine was 197.4, and it still wasn\'t enough.'}` : 'Ten shots. One of them lights up, you breathe out, and you shoot it. The breathing\'s the part nobody does.',
      shanghai: b.pops ? `${b.pops}! I REMEMBER! ${b.pops > 9 ? 'YOU TOOK MY BEAR!' : 'THE BEAR REMEMBERS, TOO!'}` : 'TEN SHOTS! ONE LIGHTS UP, YOU HIT IT! You don\'t have to shout, I\'m the one who can\'t hear!' }[CITY];
    A.ask(BOSS, ZH, T, [[`Ten shots, for the bear, ${money(FEE)}`, () => this.go(R, { m: 'ten' })], [`One minute, moving rows, ${money(FEE)}`, () => this.go(R, { m: 'min' })], [n > 3 ? `Shoot against ${who} again, ${money(FEE)}` : `Shoot against ${lower(who)}, for ${money(pay)}`, () => this.against(R)], ['How does it work?', () => this.rules()], ['Never mind']]);
  }
  against(R) { const n = min(3, this.rank()), q = PACK[n]; this.A.ask(q[0], '', q[3], [['Let\'s go', () => this.go(R, { m: 'duel', i: n })], ['Not tonight']]); }
  go(R, o) { if (!this.A.walk.pay(FEE)) return; this.A.begin('pops', { R, ...o }); }
  how() { return [`${this.key('Tap a balloon, and you shoot it.', 'The left stick aims, and {7} shoots.', 'The mouse aims, or W A S D. Click or press Space to shoot.')} ${this.key('', 'Hold {6} to hold your breath, and the gun stops moving about.', 'Hold Shift to hold your breath, and the gun stops moving about.')}`.trim(), 'Ten shots: one balloon lights up at a time. Hit that one before the light goes out. The light goes out sooner every time. Ten out of ten wins the bear.', 'One minute: the rows move. Gold ones are worth five. Black ones cost you, and so does missing, because your streak goes back to nothing.', 'Against somebody: yours are red, theirs are blue. Whoever\'s out of balloons first wins. If you hit one of theirs, you\'ve done them a favor.']; }
  hint() { return this.key('Tap a balloon to shoot it', '{7} shoots. Hold {6} to hold your breath', 'Click or press Space to shoot. Hold Shift to hold your breath'); }
  labels() { return [this.A.inp.touch && !this.A.pad()?.on ? null : 'Shoot', null, null]; }

  // ================= playing =================
  begin(o) {
    this.build(); const A = this.A, f = A.walk.foot, c = A.cam, R = o.R ||= this.room(); this.o1 = o; this.mode = o.m || 'ten'; this.eye0 = c.position.clone(); this.q0 = c.quaternion.clone(); this.f0 = c.fov; this.fresh = 1; this.k = 0; this.at(R, R.w / 2, -1.6); this.title = { ten: 'Ten shots', min: 'One minute', duel: 'Red and blue' }[this.mode];
    const m = this.mine(), [x, z] = this.local(f.x, f.z); this.g.add(m); this.from = [clamp(x, -2.4, 2.4), max(1.95, min(4.4, z))]; m.position.set(this.from[0], 0, this.from[1]); m.rotation.y = PI; m.jv = Float32Array.from(posture('stand', undefined, 1, .5)); base(m, null);
    this.L = R.built ? this.wake(R) : null; this.woke = this.up; this.up = new V3(0, 1, 0); /* waking people keeps its notes where the camera keeps which way is up */ const D2 = this.mode === 'duel'; this.L?.forEach((q, i) => { q.position.set([-1.5, 1.45, -2.0][i % 3] * (D2 && i % 2 === 0 ? 1.18 : 1), 0, 2.12 + (i % 2) * .16); q.rotation.y = PI + (i % 2 ? .35 : -.35); }); const h = this.hk0 = R.built ? this.host(R) : null; if (h) { h.position.set(1.74, 0, .3); h.rotation.y = -2.2; }
    { const [x, z] = this.world(0, 2.1); if (A.crowd) A.crowd.clear = { x, z, r: 2.3 }; } this.foe = null; if (D2) { const q = PACK[o.i]; if (q[0] === BOSS && h) h.visible = false; const b = this.foe = person({ pants: '#23262c', ...q[4], detail: 1 }); b.position.set(-.86, 0, 1.95); b.rotation.y = PI; b.walk(.06); b.jv = Float32Array.from(posture('stand', undefined, 1, .5)); this.g.add(b); this.gun2 ||= new THREE.Mesh(this.gun.geometry, A.mats.v); b.add(this.gun2); this.gun2.visible = true; }
    this.gun3 ||= new THREE.Mesh(this.gun.geometry, A.mats.v); m.add(this.gun3); this.gun3.visible = false; const L = f.m.look; if (this.lk !== L) { this.lk = L; if (this.fp) this.fp.hs.geometry.dispose(); else { this.fp = new THREE.Mesh(this.gun.geometry, A.mats.v); this.fp.hs = new THREE.Mesh(undefined, A.mats.c); this.fp.add(this.fp.hs); for (const q of [this.fp, this.fp.hs]) q.frustumCulled = false; A.scene.add(this.fp); } this.fp.hs.geometry = hands(L); } this.fp.visible = false; this.bear.visible = false; this.rest.visible = true;
    Object.assign(this, { a: { x: 0, y: 1.9, vx: 0, vy: 0 }, ptr: null, fire: 0, ld: 0, rk: 0, br: 1, sw: random() * 9, st: 0, over: 0, et: 0, hits: 0, shot: 0, row: 0, best: 0, lit: -1, lt: 0, turn: 0, sum: 0, lk0: undefined, gap: .7, tm: 60, last: 0, said: {}, won1: 0, fT: 1.6, Fr: 0, cont: 0 }); this.S = []; this.set();
    A.canvas0 ||= document.getElementById('gl'); if (A.canvas0) A.canvas0.style.cursor = 'none'; return this.game({ w: this, L: null }, (d, c) => this.play1(d, c));
  }
  tell(k, t, T = 2.2) { if (this.said[k]) return; this.said[k] = 1; this.A.say(null, t, T); }
  /** which balloons are up, and what color */
  set() {
    this.fill(); const B = this.wl; if (this.mode === 'duel') { const I = Array.from({ length: N }, (_, i) => i).sort(() => random() - .5); B.forEach(b => { b.on = b.s = b.t = 0; }); I.slice(0, 28).forEach((k, i) => Object.assign(B[k], { on: 1, s: 1, t: 1, c: i % 2 ? THEIRS : MINE, q: i % 2 ? 'b' : 'r', k: 1.15 })); }
    if (this.mode === 'min') B.forEach((b, n) => { const j = n % NY, i = n / NY | 0; Object.assign(b, { j, x: -LOOP / 2 + (i + .5) * .27, y: Y(j), on: 1, s: 0, t: 1, w: 0, wv: 0, z: ZB }); this.kind(b, i % 4 === 1); }); if (this.mode === 'ten') B.forEach(b => { b.k = .5; });
  }
  kind(b, plain) { const u = plain ? 1 : random(); b.q = u < .07 ? 'g' : u < .17 ? 'x' : ''; b.c = b.q === 'g' ? GOLD : b.q === 'x' ? BLACK : pick(PLAIN); b.k = b.q === 'g' ? 1.7 : 1; }
  /** a finger or the mouse, on the wall itself */
  point(e, k) {
    const A = this.A, o = A.on; if (!o || o.v !== this) { this.ptr = null; return; } if (A.S.mode !== 'sport' || o.st === 'end') { this.ptr = null; return; } const t = e.pointerType === 'touch'; if (e.target?.closest?.('button')) { if (k > 0) A.inp.touch = t || A.inp.touch; return; } if (t) A.inp.touch = true; if (k > 0 && !t && e.button) return; e.stopPropagation(); if (k < 0) { if (t) this.ptr = null; return; }
    if (t && k === 0 && !this.ptr) return; const c = A.cam; A0.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2, .5).unproject(c); const q = this.G0.worldToLocal(A0), v = A1.copy(c.position); this.G0.worldToLocal(v); const u = (v.z - ZB) / (v.z - q.z); if (!(u > 0)) return; this.ptr = { x: v.x + (q.x - v.x) * u, y: v.y + (q.y - v.y) * u, t }; this.gone = 0; if (k > 0 && o.st === 'play') this.fire = t ? 2 : 1;
  }
  intro(dt) {
    const o = this.A.on, t = o.t, m = this.me, u = smooth(0, 1, t), wk = hyp(this.from[0], this.from[1] - 1.95) > .15 && u < 1; m.position.set(lerp(this.from[0], this.home(), u), 0, lerp(this.from[1], 1.95, u)); m.walk(wk ? .62 : .06); this.k = smooth(.45, 1.9, t); if (t > .9 && !this.gun3.visible && this.k < .85) { this.gun3.visible = true; this.rest.visible = false; knock(this.A.snd, 700, .12); knock(this.A.snd, 1900, .06, .05); } if (t > .6) this.tell('hi', { ten: 'Hit the one that lights up', min: 'Sixty seconds. Leave the black ones alone', duel: 'Red\'s yours. Blue\'s theirs' }[this.mode], 2.6); if (t > 2.1) { o.st = 'play'; this.A.locked = 0; bell(this.A.snd, 1047, .12); } this.things(dt);
  }
  home() { return this.mode === 'duel' ? .3 : 0; }
  play1(dt, c) {
    const A = this.A, a = this.a, p = this.ptr; this.st += dt; if (this.over) { this.et += dt; if (this.et > 1.15 && A.on?.st === 'play') A.end(); return; }
    // where it points
    const ax = c?.x || 0, ay = c?.z || 0, keys = hyp(ax, ay) > .12; if (keys && p) this.ptr = null; let near = 9, on = null; for (const b of this.wl) if (b.on && b.s > .5) { const d = hyp(b.x - a.x, b.y - a.y); if (d < near) { near = d; on = b; } } if (this.ptr && !keys) { const e = 1 - exp(-dt * (p.t ? 30 : 17)); a.x += (p.x - a.x) * e; a.y += (p.y - a.y) * e; a.vx = a.vy = 0; } else { const slow = near < R0 && !(this.lit >= 0 && on !== this.wl[this.lit]) ? .5 : 1, v = 2.7 * slow, e = 1 - exp(-dt * 13); a.vx += (ax * v - a.vx) * e; a.vy += (-ay * v - a.vy) * e; a.x += a.vx * dt; a.y += a.vy * dt; if (!keys && on && near < R0 * 1.6 && A.pad()?.on && (this.lit < 0 || on === this.wl[this.lit])) { const e = 1 - exp(-dt * 5); a.x += (on.x - a.x) * e; a.y += (on.y - a.y) * e; } } a.x = clamp(a.x, -1.9, 1.9); a.y = clamp(a.y, 1.15, 2.62);
    // your breath
    const gp = A.pad()?.on && !A.bot ? A.pad().gp?.buttons : null, rt = gp?.[7]?.value > .3; if (rt && !this.rt0) this.fire = 1; this.rt0 = rt; // the triggers: right shoots, as with every other gun, left holds your breath
    const hold = (gp ? gp[6]?.value > .3 : c?.run) && this.br > 0 && !this.puff; if (hold) { this.br -= dt / 3.2; if (this.br <= 0) this.puff = 1; } else { this.br = min(1, this.br + dt / 2.4); if (this.br > .5) this.puff = 0; } this.sa = damp(this.sa ?? 1, hold ? .08 : this.puff ? 1.7 : 1, 7, dt); this.ld -= dt; this.rk = damp(this.rk, 0, 9, dt); if (c?.shootP) this.fire = 1;
    if (this.fire && this.ld <= 0 && (this.fire !== 2 || !this.ptr || hyp(this.ptr.x - a.x, this.ptr.y - a.y) < .03)) { this.fire = 0; this.shoot1(); } else if (this.fire === 1 && this.ld > .16) this.fire = 0;
    this[this.mode](dt); this.G.pts = this.pts1();
  }
  /** where the shot goes: the ring shows it, with the sway already in it */
  spot() { const s = this.A.inp.touch && !this.A.pad()?.on ? .35 : 1, t = this.sw + this.st, k = .021 * (this.sa ?? 1) * s; return [this.a.x + (sin(t * 1.7) + sin(t * 2.9 + 1) * .5) * k, this.a.y + (cos(t * 2.1) + sin(t * 3.7) * .4) * k + this.rk * .05]; }
  shoot1() {
    const A = this.A, s = A.snd, [x, y] = this.spot(), t = s.ok ? s.c.currentTime : 0; this.ld = LOAD; this.rk = 1; this.shot++; A.buzz(.35, .2, 70); if (s.ok) { s.noise(t, .06, .3, 'bandpass', 1900, .8, s.sfx); s.noise(t, .12, .16, 'lowpass', 500, .7, s.sfx); knock(s, 520, .1, .14); knock(s, 760, .08, .21); }
    let b = null, d = 9; for (const q of this.wl) { if (!q.on || q.s < .5) continue; const e = hyp(q.x - x, (q.y - y) / 1.1) / q.s; if (e < R0 * 1.07 && e < d) { d = e; b = q; } } if (b) this.pop(b, 0); else this.thud(x, y); this.hit(b);
  }
  thud(x, y) { knock(this.A.snd, 330, .16, .02); for (let i = 0; i < 4; i++) this.S.push({ x, y, z: ZB - .1, vx: (random() - .5) * 1.4, vy: random() * 1.2, vz: .5 + random(), r: random() * 6, s: .009, c: '#c8b48a', t: 0 }); }
  /** it goes, in about ten pieces, and the ones around it shake */
  pop(b, by) {
    const s = this.A.snd, t = s.ok ? s.c.currentTime : 0; b.on = 0; b.t = 0; b.dead = 0; if (s.ok) { const v = by ? .3 : .55; s.noise(t, .04, v, 'highpass', 900, .5, s.sfx); s.noise(t, .09, v * .7, 'bandpass', 520 + random() * 260, .9, s.sfx); s.kick(t, v * .5, s.sfx, 230); }
    for (let i = 0; i < (CARE ? 6 : 11); i++) { const a = random() * 7, r = random(); this.S.push({ x: b.x + cos(a) * .07 * r, y: b.y + sin(a) * .07 * r, z: b.z + .04, vx: cos(a) * (1 + r * 2), vy: sin(a) * (1 + r * 1.6) + .7, vz: .2 + random() * 1.5, r: random() * 6, s: .012 + random() * .024, c: b.c, t: 0 }); } while (this.S.length > SCRAPS) this.S.shift(); b.s = 0; for (const q of this.wl) if (q.on) { const d = hyp(q.x - b.x, q.y - b.y); if (d < .6) q.wv += Math.sign(q.x - b.x || random() - .5) * (.6 - d) * 13; }
  }
  /** what a shot is worth */
  hit(b) {
    const A = this.A, s = A.snd, N8 = [523, 587, 659, 784, 880, 1047, 1175, 1319], up = () => { this.row++; this.best = max(this.best, this.row); bell(s, N8[min(7, this.row - 1)], .08); };
    if (this.mode === 'ten') { if (this.lit < 0) { if (b) b.back = 1; this.shot--; return; } const ok = b && b === this.wl[this.lit]; if (ok) { this.hits++; up(); if (this.hits === 5 && this.row === 5) A.say(null, 'Five for five', 1.3); if (this.hits === 9 && this.row === 9) A.say(null, 'Nine. One more. Breathe out', 1.8); } else { this.row = 0; if (b) this.tell('beside', 'That was the one beside it', 1.6); } this.next(ok); return; }
    if (this.mode === 'min') { if (!b) { if (this.row > 5) A.say(null, `Missed, after ${this.row}`, 1.2); this.row = 0; return; } if (b.q === 'x') { this.sum = max(0, (this.sum || 0) - 40); this.row = 0; if (s.ok) s.note(150, .22, 0, 'sawtooth', .2); A.say(null, 'Not the black ones', 1.1); return; } up(); this.sum = (this.sum || 0) + round((b.q === 'g' ? 50 : 10) * (1 + min(10, this.row - 1) * .1)); this.hits++; if (this.row % 10 === 0) A.say(null, `${this.row} in a row`, 1.1); return; }
    if (b?.q === 'r') up(); else { this.row = 0; if (b?.q === 'b') A.say(null, `"Thanks," says ${this.foeN()}`, 1.6); } this.count();
  }
  foeN() { return lower(PACK[this.o1.i][0]); }
  // ten of them, one light at a time
  ten(dt) {
    if (this.lit < 0) { if ((this.gap -= dt) > 0) return; if (this.turn >= 10) { this.finish(); return; } let k, n = 0; do k = random() * N | 0; while (n++ < 40 && (!this.wl[k].on || this.lk0 !== undefined && hyp(this.wl[k].x - this.wl[this.lk0].x, this.wl[k].y - this.wl[this.lk0].y) < .7)); this.lit = this.lk0 = k; this.LT = this.lt = lerp(2.5, 1.25, (this.turn || 0) / 9) * (this.A.pad()?.on || this.keys1() ? 1.25 : 1); const b = this.wl[k]; b.k0 = b.c; b.c = '#fff0a0'; b.k = 2.4; knock(this.A.snd, 1700, .1); return; }
    if ((this.lt -= dt) <= 0) { this.shot++; this.row = 0; if (this.A.snd.ok) this.A.snd.note(180, .16, 0, 'square', .12); this.tell('slow', 'Too slow. The light went out', 1.5); this.next(0); }
  }
  keys1() { return !this.ptr && !this.A.inp.touch; }
  next(ok) { const b = this.wl[this.lit]; if (b?.on) { b.c = b.k0; b.k = .5; } this.lit = -1; this.turn = (this.turn || 0) + 1; this.gap = this.turn > 9 ? .7 : ok ? .42 : .62; }
  // a minute, and none of it stands still
  min(dt) {
    this.tm -= dt; const pc = 1 - max(0, this.tm) / 60; for (const b of this.wl) { b.x += (b.j % 2 ? -1 : 1) * (.15 + b.j * .045 + pc * .26) * dt; if (abs(b.x) > LOOP / 2) { b.x -= Math.sign(b.x) * LOOP; this.kind(b); b.on = 1; b.t = 1; b.s = 0; } const e = 1 - smooth(1.56, 1.76, abs(b.x)); if (!b.on && (b.dead += dt) > 2.4 && abs(b.x) < 1.5) { this.kind(b); b.on = 1; b.t = 1; b.s = 0; } if (b.on) b.t = e; }
    const n = ceil(this.tm); if (n < 11 && n !== this.last && n > 0) { this.last = n; this.A.snd.note?.(n < 4 ? 880 : 660, .06, 0, 'square', .09); } if (this.tm <= 0) this.finish();
  }
  // red ones and blue ones
  duel(dt) {
    const q = PACK[this.o1.i]; if ((this.fT -= dt) > 0) return; this.fT = q[1] * (.68 + random() * .64); const L = this.wl.filter(b => b.on && b.q === 'b'), s = this.A.snd; this.Fr = 1; if (s.ok) s.noise(s.c.currentTime, .06, .15, 'bandpass', 1700, .8, s.sfx); if (random() < q[2]) { const b = pick(L); if (b) { this.fa = b; this.pop(b, 1); } } else { const b = pick(L); if (b) { this.fa = b; this.thud(b.x + .15, b.y - .12); } } this.count();
  }
  left(q) { let n = 0; for (const b of this.wl) if (b.on && b.q === q) n++; return n; }
  count() { const r = this.left('r'), b = this.left('b'); if (r === 1 && b > 0) this.tell('one', 'One more', 1.2); if (b === 1 && r > 1) this.tell('oneb', `${PACK[this.o1.i][0]} has one left`, 1.4); if (!r) { this.won1 = 1; this.finish(); } else if (!b) this.finish(); }
  finish() { if (this.over) return; this.over = 1; this.lit = -1; this.fire = 0; const w = this.won(); if (this.A.snd.ok) (w ? [523, 659, 784, 1047] : [392, 330]).forEach((f, i) => this.A.snd.note(f, .15, i * .1, 'triangle', .3)); }
  pts1() { return this.mode === 'ten' ? this.hits : this.mode === 'min' ? this.sum || 0 : 14 - this.left('r'); }

  // ================= what you see =================
  /** a body with a gun at its shoulder, turned toward (x, y) on the wall */
  hold(m, g, x, y, dt, kick) {
    const h = PI - Math.atan2(x - m.position.x, m.position.z - ZB) * .8, s = m.scale.y; m.rotation.y = damp(m.rotation.y, h, 9, dt); const v = m.jv, e = Math.atan2(y - 1.42 * s, m.position.z - ZB), z = -kick * .04, C = cos(e), S = sin(e), at = (a, b) => [-.085, 1.33 + a * C + b * S, .13 + z + b * C - a * S]; for (let i = 0; i < 16; i++) v[i] = damp(v[i], posture('stand', undefined, 1, .5)[i], 6, dt); if (!m.rg) { m.rg = 1; v[0] = -.9; v[1] = -1.6; v[4] = -1.2; v[5] = -.8; v[6] = -.3; } grab(v, 0, at(-.08, .1)); grab(v, 1, at(-.02, .36)); put(m, v); m.walk(.06); g.position.set(-.085, 1.33, .13 + z); g.rotation.set(-e, 0, 0); // the bodies are built facing +z, and so is the gun
  }
  things(dt) {
    if (!this.me || !this.built) return; const o = this.A.on, B = this.wl, st = o?.st; this.st += st === 'play' ? 0 : dt; for (const b of B) { b.wv += (-b.w * 150 - b.wv * 5) * dt; b.w = clamp(b.w + b.wv * dt, -.7, .7); if (b.on) b.s = b.s < b.t ? min(b.t, b.s + dt * 4) : b.t; if (b.back && st === 'play') { b.back = 0; } } if (this.lit >= 0) { const b = B[this.lit], u = clamp(this.lt / this.LT, 0, 1); b.k = 1.5 + .9 * abs(sin(this.st * 9)) * (u < .4 ? 1 : .4); this.halo.visible = true; this.halo.position.set(b.x, b.y, ZB + .06); this.halo.scale.setScalar(.92 + u * .5); } else this.halo.visible = false; this.draw();
    // the pieces
    const S = this.S, m = this.sc; m.visible = S.length > 0; if (m.visible) { S.forEach((q, i) => { q.t += dt; q.vy -= 7.5 * dt; const d = exp(-dt * 2.6); q.vx *= d; q.vz *= d; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += dt * 9; D.position.set(q.x, q.y, q.z); D.rotation.set(q.r, q.r * 1.7, 0); D.scale.setScalar(q.s * (q.t > 1 ? max(0, 1.3 - q.t) / .3 : 1)); D.updateMatrix(); m.setMatrixAt(i, D.matrix); m.setColorAt(i, K0.set(q.c)); }); m.count = S.length; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; this.S = S.filter(q => q.t < 1.3); }
    this.Fr = damp(this.Fr || 0, 0, 9, dt); const [x, y] = this.a ? this.spot() : [0, 1.9], M = this.me, fpv = st !== 'end' && this.k > .8; if (this.foe) this.hold(this.foe, this.gun2, this.fa?.x ?? -.4, this.fa?.y ?? 1.9, dt, this.Fr); if (st !== 'end' && this.gun3.visible) this.hold(M, this.gun3, x, y, dt, 0); M.visible = !fpv; this.fp.visible = fpv; const live = st === 'play' && !this.over; this.dot.visible = live; if (live) { this.dot.position.set(x, y, ZB + .13); const r = .05 + (this.sa ?? 1) * .012 + max(0, this.ld) * .06; this.dot.scale.setScalar(r); this.dot.material.color.set(this.ld > 0 ? '#aab4c0' : '#ffffff'); }
    if (this.hk0 && this.hk0.visible) this.hk0.walk(.06); for (const q of this.L || []) q.walk(.06); if (st === 'end') this.after(dt);
  }
  /** afterward: you turn round, and if it was ten out of ten there's a bear in your arms */
  after(dt) {
    const M = this.me; if (!this.cont) { this.cont = 1; this.gun3.visible = false; this.rest.visible = true; this.halo.visible = false; const w = this.won(), b = this.mode === 'ten' && this.hits > 9; M.rotation.y = PI; this.bear.visible = b; if (w) { if (!b) act(M, pick(['cheer', 'claps'])); for (const q of this.L || []) act(q, 'claps', { wait: random() * .5 }); this.A.snd.cheer?.(); } else act(M, 'shrug'); if (this.foe && !w) act(this.foe, 'cheer'); if (this.gun2) this.gun2.visible = false; }
    if (this.bear.visible) { const v = M.jv, s = M.scale.y; grab(v, 0, [-.1, 1.12, .27]); grab(v, 1, [.1, 1.02, .27]); put(M, v); M.walk(.06); const y = M.rotation.y, up = sin(min(1, this.A.on.t) * 2) * .02; this.bear.position.set(M.position.x + sin(y) * .25, .86 * s + up, M.position.z + cos(y) * .25); this.bear.rotation.set(0, y, 0); this.bear.scale.setScalar(.82); } else M.walk(.06); if (this.foe) this.foe.walk(.06);
  }
  film(cam, dt) {
    if (!this.a) return; const st = this.A.on.st, a = cam.aspect, [x, y] = this.spot(), hx = this.home(); if (st === 'end') { if (!this.ce) { this.ce = 1; this.fresh = 1; this.eye0.copy(cam.position); this.q0.copy(cam.quaternion); this.f0 = cam.fov; this.ek = 0; } this.ek = min(1, this.ek + dt / 1.1); this.k = 1; this.eye.set(hx - .75, 1.72, -.1); this.to.set(hx + .08, 1.33, 1.95); this.G0.localToWorld(this.eye); this.G0.localToWorld(this.to); this.fv = a < 1 ? 46 : 42; this.shoot(cam, dt); return; }
    this.ce = 0; const f = a < 1 ? .8 : .42, w = clamp(atan(tan(.56) / a) * 360 / PI, 34, 74); this.eye.set(hx + EYE[0], EYE[1], EYE[2]); const q = this.fl ||= { x: 0, y: 1.9 }; if (this.fresh) { q.x = hx; q.y = 1.9; } q.x = damp(q.x, hx + (x - hx) * f, 7, dt); q.y = damp(q.y, 1.88 + (this.a.y - 1.88) * f * .8, 7, dt); this.to.set(q.x, q.y, ZB); this.G0.localToWorld(this.eye); this.G0.localToWorld(this.to); this.fv = a < 1 ? w - 16 : w; this.shoot(cam, dt, 22);
    const g = this.fp; if (g.visible) { cam.updateMatrixWorld(); const s = a < 1 ? .7 : 1; A0.set(.115 * s, -.112 - (1 - smooth(.8, 1, this.k)) * .3, -.36 + this.rk * .045).applyMatrix4(cam.matrixWorld); g.position.copy(A0); A1.set(x, y + this.rk * .07, ZB); this.G0.localToWorld(A1); g.lookAt(A1); }
  }
  board() { const b = this.A.rec.b, t = max(0, ceil(this.tm)); if (this.mode === 'ten') return ['Popped', `${this.hits}`, `Shot ${min(10, (this.turn || 0) + 1)} of 10`, this.row > 2 ? `${this.row} in a row` : '', `${b.pops || 0}`, 'Best']; if (this.mode === 'min') return ['Points', `${this.sum || 0}`, `${t} s`, this.row > 1 ? `${this.row} in a row` : '', `${b.popm || 0}`, 'Best']; return ['Yours left', `${this.left('r')}`, 'First to none', '', `${this.left('b')}`, PACK[this.o1.i][0]]; }
  won() { return this.mode === 'ten' ? this.hits > 7 : this.mode === 'min' ? (this.sum || 0) >= 700 : !!this.won1; }
  told(o) {
    const A = this.A, r = A.rec, w = A.walk, q = w.jobs.quests, M = q?.hearts?.mate; w.did('shooting balloons'); let t; o.prize = 0; this.again = 'Another go';
    if (this.mode === 'ten') { const n = this.hits; q?.played?.('pops', n); q?.hearts?.score?.('pops', n); if (n > (r.b.pops || 0)) r.b.pops = n; o.prize = n > 9 ? 300 : n > 8 ? 150 : n > 7 ? 80 : 0; t = `${n} out of 10. `; if (n > 9) { r.w.bears = (r.w.bears || 0) + 1; w.record?.add?.('bears', 1); t += M?.heart ? `The bear's yours. You give it to ${M.heart.n.split(' ').at(-1)}, and it doesn't leave ${M.heart.n.split(' ').at(-1)}'s arms again.` : `${BOSS} climbs up on a crate, takes the bear down off its hook and dusts its ears before he hands it over.`; if (M?.heart) q.hearts.gain(M.heart, 6); } else t += n > 7 ? `"Two more for the bear," says ${BOSS}.`.replace('Two', n > 8 ? 'One' : 'Two') : 'It takes 8 to win something, and 10 to win the bear.'; }
    else if (this.mode === 'min') { const n = this.sum || 0; o.prize = n >= 700 ? min(600, round(n / 50) * 10) : 0; const old = r.b.popm || 0; if (n > old) r.b.popm = n; if (n >= 1500) w.record?.add?.('popm', 1); t = `${n} points, ${this.hits} balloons, and ${this.best} in a row at best. ${n > old && old ? `Your old best was ${old}.` : n >= 700 ? '' : 'It takes 700 to win something.'}`.trim(); }
    else { const n = this.o1.i, p = PACK[n], up = this.won1 && n === (r.w.pops || 0); o.prize = this.won1 ? up ? p[5] : round(p[5] / 40) * 10 : 0; if (up) { r.w.pops = n + 1; w.record?.add?.('pops', 1); this.o1.i = min(3, n + 1); } this.again = up && n < 3 ? `Shoot against ${this.foeN()}` : 'Another go'; t = this.won1 ? `You're out of balloons, and ${lower(p[0])} still ${this.left('b') > 1 ? `has ${this.left('b')}` : 'has one'}.${up ? n < 3 ? ` Next in line: ${lower(PACK[n + 1][0])}.` : ' There\'s nobody left to shoot against.' : ''}` : `${p[0]} got there first. You had ${this.left('r')} left.`; }
    A.keep(); return t;
  }
  leave() { if (this.A.crowd) this.A.crowd.clear = null; if (this.A.canvas0) this.A.canvas0.style.cursor = ''; if (this.foe) { this.foe.remove(this.gun2); this.g.remove(this.foe); this.foe.geometry.dispose(); this.foe = null; } this.unhost(); if (this.L) { this.up = this.woke; this.sleep(this.L); } this.L = null; this.fp.visible = this.gun3.visible = this.dot.visible = this.halo.visible = this.bear.visible = this.sc.visible = false; this.rest.visible = true; this.S = []; this.a = null; this.turn = 0; this.sum = 0; this.fill(); this.draw(); this.ce = 0; this.gauge(null); this.me.visible = false; this.g.visible = false; const w = this.world(this.home(), 2.35); return [w[0], w[1], this.R.yaw + PI]; }
}

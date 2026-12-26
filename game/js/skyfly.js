// Flying in the chimney of air in the Spiral's hall. You lie down on the wind: arms out and you go up, make yourself small and you go down.
// First lights to fly through, then whatever Coach Yao does you do, and then a little time of your own. When it isn't you, it's somebody else in there.
import { THREE, GB, col, clamp, lerp, smooth, damp } from './core.js';
import { material } from './render.js';
import { person } from './models.js';
import { pick } from './outkit.js';
import { knock, bell } from './hallkit.js';
import { High, put } from './skykit.js';
import { money } from './ui.js';

const { sin, cos, abs, min, max, hypot: hyp, random, PI } = Math, TAU = PI * 2, H2 = PI / 2, ON = [2, 0], PRICE = 100, Q = 2.7, ZC = -9, LO = 1.25, HI = 10.6, OUT = Q - .62;
const YAO = { shirt: '#0fa88f', pants: '#16202a', hair: '#17141a', cap: '#a86aff', shoe: '#f4f4f2' }, FOLK = [{ f: 1, shirt: '#ff5a2a', pants: '#a8361a', hair: '#17141a' }, { shirt: '#a86aff', pants: '#5a3a9a', hair: '#2a1c14' }, { f: 1, shirt: '#ffd23a', pants: '#a87a1a', hair: '#3a2a1a', hs: 3 }];
const COLS = ['#ff4aa8', '#35d8ff', '#ffd23a', '#5affa0', '#ff8a3a'], TRICK = { spin: 'Flat spin', roll: 'Barrel roll', front: 'Front flip', back: 'Back flip' }, LASTS = { spin: .85, roll: .7, front: .9, back: .9 };
/** the body you make: spread out to go up, small to go down. k: 1 up, -1 down */
const shape = (k, w, t) => ({ 0: lerp(-.35, .1, max(0, -k)), 1: lerp(-1.15, -.35, abs(k)), 2: k > 0 ? lerp(1.35, 1.6, k) + w : lerp(1.35, .12, -k) + w, 4: lerp(-.35, .1, max(0, -k)), 5: lerp(-1.15, -.35, abs(k)), 6: k > 0 ? lerp(1.35, 1.6, k) - w : lerp(1.35, .12, -k) - w, 8: .2 - max(0, -k) * .1 + sin(t * 9) * .03, 9: k > 0 ? lerp(.7, .1, k) : lerp(.7, 1.5, -k), 10: .2 - max(0, -k) * .1 - sin(t * 9) * .03, 11: k > 0 ? lerp(.7, .1, k) : lerp(.7, 1.5, -k) });

export class SkyFly extends High {
  constructor(A, tw) {
    super(A, 'fly', tw, 'cnspiral'); Object.assign(this, { name: 'the chimney of air', title: 'Flying at the Spiral', again: 'Fly again', bye: 'Climb out', price: PRICE, wt: 3, lights: [], pool: [], fl: [] }); this.keepOn = 1;
    // the air itself, as thin bright lines going up
    const n = 90, p = new Float32Array(n * 12), u = new Float32Array(n * 12), bs = new Float32Array(n * 4), id = []; for (let i = 0; i < n; i++) { const a = i * 2.399, r = Q * (.22 + .72 * ((i * .618) % 1) ** .5), h = (i * .7548) % 1, v = .7 + (i * .5698) % 1 * .6; for (let j = 0; j < 4; j++) { p.set([cos(a) * r, 0, sin(a) * r], (i * 4 + j) * 3); u.set([j % 2 ? 1 : -1, j > 1 ? .055 * v : 0, v], (i * 4 + j) * 3); bs[i * 4 + j] = h; } id.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('u', new THREE.BufferAttribute(u, 3)); g.setAttribute('b', new THREE.BufferAttribute(bs, 1)); g.setIndex(id); this.air = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: 2, vertexShader: 'attribute vec3 u;attribute float b;uniform float t;varying float a;varying vec2 q;void main(){float h=fract(b+t*u.z*.55)+u.y;vec4 m=modelViewMatrix*vec4(position.x,.7+h*12.1,position.z,1.);float w=max(.006,-m.z*.0011);m.x+=u.x*w;a=smoothstep(0.,.12,h)*(1.-smoothstep(.8,.97,h));q=vec2(u.x,h);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float k;varying float a;varying vec2 q;void main(){gl_FragColor=vec4(vec3(.45,1.,.95)*a*k*.34,1.);}' })); this.air.frustumCulled = false; this.g.add(this.air);
  }
  text() { return `Fly in the chimney, ${money(PRICE)}`; }
  go() {
    const A = this.A, b = A.rec.b.fly || 0; A.ask('Coach Yao', '旋塔', `Yao zips you into a suit, puts a helmet on you and knocks on it twice. "Can you hear me? Doesn't matter. In there you can't hear anything."${b ? ` Your best is ${b}.` : ''}`, [[`Fly, ${money(PRICE)}`, () => { if (A.walk.pay(PRICE)) A.begin('fly', { R: this.R }); }], ['How does it work?', () => A.walk.say('Coach Yao', '', this.how())], ['Not now']]);
  }
  how() { return [`${this.key('Push the stick up', 'Push the left stick up', 'W')} and you spread out, and the wind lifts you. ${this.key('Down', 'Down', 'S')} and you make yourself small, and you sink. ${this.key('Left and right', 'Left and right', 'A and D')} take you across. Stay off the glass.`, `${this.key('Trick', '{2}', 'Space')} is a trick. By itself it's a flat spin. With left or right it's a barrel roll. With up it's a front flip, and with down it's a back flip.`, 'First you catch lights. Then you do what I do. Then I go and sit in the corner of the air, and it\'s all yours.', `When I'm close and it's your turn, ${this.key('press Hand', 'press {0}', 'press E')} and take my hand. That's called a carousel.`]; }
  hint() { return this.key('Stick to fly, Trick with a direction for tricks', 'Stick to fly, {2} with a direction for tricks', 'W A S D to fly, Space with a direction for tricks'); }
  labels() { return ['Trick', this.can ? 'Hand' : null, 'Camera']; }
  /** a body lit like the room it's in */
  inner(look) { const m = person({ ...look, detail: 1 }); m.material = person.indoor(this.R.built.mat.uniforms); return m; }
  begin(o) {
    this.off(); this.open(o); this.at(this.R, this.R.w / 2, ZC); const f = this.A.walk.foot, m = this.me = this.inner(f.m.look); m.scale.copy(f.m.scale); this.pv = this.doll(m); this.yo = this.fly(YAO, .9, 7, -.4); this.p = { x: 0, y: .57 + .95, z: Q - .15, vx: 0, vy: 0, vz: 0, k: 0, t: 0, yaw: PI, tr: null, tt: 0, spin: 0, lie: 0 }; Object.assign(this, { part: 0, pt: 0, n: 0, run: 0, seq: [], used: {}, ho: 0, can: 0, bu: 0, cx: 0, cy: 2.4 }); return this.game({ got: 0, all: 0, bumps: 0, copy: 0, tricks: 0 }, (d, c) => this.play(d, c));
  }
  /** somebody else in there */
  fly(look, x, y, z) { const p = this.doll(this.inner(look)); Object.assign(p, { x, y, z, vx: 0, vy: 0, vz: 0, k: 0, t: random() * 9, yaw: random() * 6, tr: null, tt: 0, lie: 1, gx: x, gy: y, gz: z }); return p; }
  /** put a body in the air. b: where it is and what it's doing, v: what you see of it */
  pose(b, v, dt) {
    b.t += dt; if (b.tr) { b.tt += dt / LASTS[b.tr]; if (b.tt >= 1) { b.tr = null; b.tt = 0; } } const e = b.tr ? b.tt * b.tt * (3 - 2 * b.tt) * TAU * (b.sd || 1) : 0, w = clamp(b.vx * .14, -.35, .35), wob = 1 - .4 * abs(b.k); v.position.set(b.x, b.y, b.z); v.rotation.order = 'YXZ'; v.rotation.y = b.yaw + (b.tr === 'spin' ? e : 0) + sin(b.t * .7) * .12; v.rotation.x = H2 * b.lie - b.k * .22 * b.lie + sin(b.t * 2.1) * .05 * wob + (b.tr === 'front' ? abs(e) : b.tr === 'back' ? -abs(e) : 0); v.rotation.z = -w * cos(b.yaw); v.m.rotation.y = (b.tr === 'roll' ? e : 0) + sin(b.t * 2.9) * .07 * wob; const f = b.tr && b.tr !== 'spin'; this.limbs(v.m, b.hand ? { 0: -1.9, 1: -.1, 2: .5, 4: -1.9, 5: -.1, 6: .5, 8: .1, 9: .3, 10: .1, 11: .3 } : f ? { 0: -.7, 1: -1.9, 2: .2, 4: -.7, 5: -1.9, 6: .2, 8: -1.5, 9: 1.9, 10: -1.5, 11: 1.9 } : shape(b.k, w, b.t), 8, dt);
  }
  /** what the air does to a body that wants to go somewhere */
  air1(b, ax, ay, dt) { b.k = damp(b.k, ay, 6, dt); b.vy += (b.k * 7.4 - b.vy * 1.9 + sin(b.t * 1.3) * .35) * dt; b.vx += (ax * 8.4 - b.vx * 2.1) * dt; b.vz += (-b.z * 1.6 - b.vz * 1.6 + sin(b.t * 1.9) * .5) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const r = hyp(b.x, b.z); let hit = 0; if (r > OUT) { const nx = b.x / r, nz = b.z / r, v = b.vx * nx + b.vz * nz; b.x = nx * OUT; b.z = nz * OUT; if (v > 0) { b.vx -= nx * v * 1.5; b.vz -= nz * v * 1.5; if (v > .9) hit = v; } } if (b.y < LO) { b.y = LO; b.vy = max(b.vy, abs(b.vy) * .5); } if (b.y > HI) { b.y = HI; b.vy = min(b.vy, 0); } return hit; }
  // ================= you =================
  intro(dt) { const o = this.A.on, p = this.p, t = o.t; this.k = smooth(0, 1.5, t); p.lie = smooth(.9, 2.2, t); p.z = lerp(Q - .15, 0, smooth(.8, 2.6, t)); p.y = lerp(1.52, 2.9, smooth(1.1, 3, t)); this.pose(p, this.pv, dt); this.others(dt); if (t > .3 && !this.sd) { this.sd = 1; this.A.say(null, 'Yao: "Don\'t sit down. Lie down!"', 3); } if (t > 3.1) { this.sd = 0; o.st = 'play'; this.A.locked = 1; this.stage(0); } }
  stage(i) { this.part = i; this.pt = 0; this.wait = 1.2; this.run = 0; const s = this.A.snd; if (i < 3) bell(s, [523, 659, 784][i], .16); this.A.say(null, ['Fly through the lights', 'Do what Yao does', 'Your turn. Every new trick counts'][i] || '', 3); this.want = null; for (const l of this.lights) this.drop(l); }
  play(dt, c) {
    const G = this.G, p = this.p, s = this.A.snd; this.pt += dt; if (c?.stealP) { this.cam2 ^= 1; this.fresh = 1; } const hand = p.hand; if (!hand) { const hit = this.air1(p, c ? c.x : 0, c ? -c.z : 0, dt); if (hit && (this.bu -= dt) < 0) { this.bu = .5; G.bumps++; this.run = 0; knock(s, 90, .3); this.A.buzz(.7, .3, 140); this.A.say(null, 'Glass!', .9); } } this.bu -= dt; p.yaw = damp(p.yaw, PI - clamp(p.vx * .35, -.8, .8), 3, dt);
    if (c?.shootP && !p.tr && !hand && this.part < 3) this.trick(p, abs(c.x) > .35 && abs(c.x) >= abs(c.z) ? 'roll' : c.z < -.35 ? 'front' : c.z > .35 ? 'back' : 'spin', c.x < 0 ? -1 : 1, 1);
    if (this.part === 0) this.catch1(dt); else if (this.part === 1) this.copy(dt); else if (this.part === 2) this.free(dt, c); else if (this.pt > 2.4 && !this.over) { this.over = 1; this.A.end(); } this.pose(p, this.pv, dt); this.others(dt); this.wind(.42 + .1 * abs(p.vy) / 4, .1);
  }
  trick(p, name, sd, me) { p.tr = name; p.tt = 0; p.sd = sd; this.A.snd.whoosh?.(); if (me) { this.last = name; this.lt = this.pt; if (this.part === 2) { const G = this.G, n = this.used[name] = (this.used[name] || 0) + 1, q = n === 1 ? 50 : n === 2 ? 25 : 10; G.pts += q; G.tricks++; this.A.say(null, `${TRICK[name]}. ${q} points${n > 2 ? '. They\'ve seen that one' : ''}`, 1.4); bell(this.A.snd, 600 + Object.keys(this.used).length * 90, .1); if (Object.keys(this.used).length === 4 && !this.four) { this.four = 1; G.pts += 100; this.A.say(null, 'All four. 100 points more', 2); } } } }
  /** a ring of light somewhere you can get to */
  put1() { const i = this.n++, l = this.pool.find(q => !q.on) || this.make(); const a = i * 1.7 + random() * .6; l.on = 1; l.t = 0; l.m.visible = true; l.x = clamp((this.lx || 0) + (random() < .5 ? -1 : 1) * (.7 + random() * 1.3), -1.65, 1.65); l.y = clamp((this.ly || 3) + (sin(a) > 0 ? 1 : -1) * (.8 + random() * 1.9), LO + .4, 8.6); this.lx = l.x; this.ly = l.y; l.m.position.set(l.x, l.y, .1); if (!this.lights.includes(l)) this.lights.push(l); this.G.all++; }
  make() { const g = new GB(), i = this.pool.length, c = col(COLS[i % 5]); g.geo(new THREE.TorusGeometry(.42, .035, 6, 30), new THREE.Matrix4(), c, 3.2, ON); g.geo(new THREE.TorusGeometry(.3, .012, 5, 26), new THREE.Matrix4(), col('#ffffff'), 2.4, ON); const l = { m: new THREE.Mesh(g.build(), this.lm ||= material({ COLONLY: 1 })), on: 0 }; l.m.visible = false; this.g.add(l.m); this.pool.push(l); return l; }
  drop(l) { l.on = 0; l.m.visible = false; }
  catch1(dt) {
    const G = this.G, p = this.p; if ((this.wait -= dt) < 0 && this.pt < 26) { this.put1(); this.wait = max(1.15, 1.9 - this.n * .045); } let live = 0; for (const l of this.lights) if (l.on) { live++; l.t += dt; const T = 4.2, e = min(1, l.t * 4) * min(1, (T - l.t) * 2); l.m.scale.setScalar(max(.01, e * (1 + .06 * sin(l.t * 8)))); l.m.rotation.y = sin(l.t * 2) * .4; if (hyp(p.x - l.x, (p.y - l.y) * .9) < .62) { this.drop(l); G.got++; this.run++; const n = this.run >= 5 ? 30 : 15; G.pts += n; bell(this.A.snd, 520 * 2 ** (min(12, this.run) / 12), .13); this.A.buzz(.15, .3, 60); if (this.run === 5) this.A.say(null, 'Five in a row. Double points', 1.5); } else if (l.t > T) { this.drop(l); this.run = 0; } } if (this.pt > 26 && !live) this.stage(1);
  }
  /** Yao does it, then you */
  copy(dt) {
    const G = this.G, y = this.yo, W = this.want; if (!W) { if ((this.wait -= dt) < 0) { if (this.seq.length >= 6) { this.stage(2); return; } let n; do n = pick(Object.keys(TRICK)); while (n === this.seq[this.seq.length - 1]); this.seq.push(n); this.want = { n, t: 0 }; this.last = null; this.trick(y, n, 1); this.A.say(null, `Yao: ${TRICK[n].toLowerCase()}!`, 2.4); } return; } W.t += dt; const T = 3.6 - this.seq.length * .22;
    if (this.last && W.t > .15) { const ok = this.last === W.n; if (ok) { const q = 40 + Math.round(40 * clamp(1 - W.t / T, 0, 1)); G.pts += q; G.copy++; this.A.say(null, `${W.t < 1.2 ? 'Like a mirror.' : 'That\'s it.'} ${q} points`, 1.3); bell(this.A.snd, 784, .13); } else { this.A.say(null, `That was a ${TRICK[this.last].toLowerCase()}`, 1.5); knock(this.A.snd, 160, .2); } this.last = null; this.want = null; this.wait = 1.1; } else if (W.t > T) { this.A.say(null, 'Too slow', 1.1); knock(this.A.snd, 160, .2); this.want = null; this.wait = .9; }
  }
  free(dt, c) {
    const p = this.p, y = this.yo; if (p.hand) { p.hand += dt; const u = p.hand / 3.2, a = u * TAU * 1.5 + PI; for (const [b, s] of [[p, 1], [y, -1]]) { const tx = cos(a) * .95 * s, tz = sin(a) * .95 * s; b.x = damp(b.x, tx, 9, dt); b.z = damp(b.z, tz, 9, dt); b.y = damp(b.y, 5.2, 3, dt); b.vx = b.vy = b.vz = 0; b.yaw = Math.atan2(-tx, -tz); b.k = .4; } if (u >= 1) { p.hand = y.hand = 0; this.ho = 1; this.G.pts += 100; this.A.say(null, 'Carousel. 100 points', 1.8); bell(this.A.snd, 1046, .14); } return; }
    this.can = !this.ho && hyp(p.x - y.x, p.y - y.y, p.z - y.z) < 2.3 ? 1 : 0; if (this.can && c?.passP) { p.hand = y.hand = .001; p.tr = y.tr = null; this.can = 0; } if (this.pt > 20) { this.stage(3); this.A.say(null, 'Yao waves you down', 2); }
  }
  others(dt) { const y = this.yo; if (y && !y.hand) { if (this.part === 2 && !this.ho) { y.gx = .9; y.gy = 4.6; } else if (this.part === 1) { y.gx = 1.2; y.gy = clamp(this.p.y + .2, 2, 8); } else { y.gx = 1.2; y.gy = 9.4; } this.drift(y, dt); } if (y) this.pose(y, y, dt); this.air.material.uniforms.t.value += dt; }
  drift(b, dt) { this.air1(b, clamp((b.gx - b.x) * 1.4 - b.vx * .5, -1, 1), clamp((b.gy - b.y) * .9 - b.vy * .45, -1, 1), dt); b.yaw += (b.sw || .25) * dt; }
  film(cam, dt) {
    const p = this.p, E = this.eye, T = this.to; this.cx = damp(this.cx, p.x, 3, dt); this.cy = damp(this.cy, p.y, 5, dt); const top = this.R.H || 13; if (this.cam2) { E.set(this.cx * .4 + 1.0, clamp(this.cy * .8 + .5, 1.3, top - 1.2), 6.4); T.set(this.cx * .5, this.cy * .92 + .2, 0); this.fv = 58; } else { E.set(this.cx * .4, clamp(this.cy + .55, 1.3, top - .7), Q - .22); T.set(this.cx * .75, this.cy + .05, -.4); this.fv = 72; } E.applyMatrix4(this.g.matrixWorld); T.applyMatrix4(this.g.matrixWorld); this.up.set(0, 1, 0); this.shoot(cam, dt, 8);
  }
  board() { const G = this.G; return ['Points', G.pts, ['Lights', 'Copy Yao', 'Your turn', 'Done'][this.part], this.part === 0 ? `${G.got} of ${G.all}` : this.part === 1 ? this.want ? TRICK[this.want.n] : `${G.copy} right` : this.part === 2 ? `${Math.max(0, Math.ceil(20 - this.pt))} s` : '', this.A.rec.b.fly || 0, 'Best']; }
  won(G) { return G.pts >= 700; }
  told(o) {
    const G = o.G, r = this.A.rec, old = r.b.fly || 0, w = this.A.walk; if (G.pts > old) r.b.fly = G.pts; o.prize = G.pts >= 900 ? 250 : 0; if (o.prize) this.tw.record?.()?.add?.('chimney', 1); w.did('flying in the chimney'); w.jobs.quests?.played?.('fly', G.pts);
    return `${G.pts} points: ${G.got} of ${G.all} lights, ${G.copy} of 6 tricks after Yao, and ${G.tricks} of your own. ${G.pts >= 900 ? 'Yao takes the helmet off you and looks at you for a while. "Were you in the army?"' : G.pts >= 700 ? '"You stopped fighting it," says Yao. "Good. Most people take a week."' : G.bumps > 6 ? '"The glass is fine," says Yao. "You asked, in your heart. The glass is fine."' : '"First time, everybody\'s a cat in a bathtub," says Yao. "Second time, you\'ll be a cat on a couch."'}${G.pts > old && old ? ` Your old best was ${old}.` : ''}`;
  }
  leave() { this.over = 0; this.four = 0; for (const l of this.pool) this.drop(l); this.lose(this.pv); this.pv = null; this.lose(this.yo); this.yo = null; this.g.visible = false; this.wt = 6; this.me = null; return this.back(this.R.w / 2, ZC + Q + 1.9, PI); }
  lose(p) { if (!p) return; this.g.remove(p); p.m.geometry.dispose(); p.m.material?.dispose?.(); }
  // ================= everybody else =================
  ambient(dt) {
    const R = this.R; if (this.A.on?.v === this) return; const on = R.built?.done !== 0 && R.built?.g?.visible && R.built.mat && !this.A.on; if (!on || this.bi && this.bi !== R.built) { if (this.bi) this.off(); if (!on) return; } if (!this.bi) { this.bi = R.built; this.at(R, R.w / 2, ZC); this.fl = [this.fly(YAO, .8, 4, 0), this.fly(FOLK[this.fn = ((this.fn || 0) + 1) % 3], -.8, 4.6, 0)]; this.fl[0].sw = .3; this.fl[1].sw = -.2; }
    this.air.material.uniforms.t.value += dt; for (const [i, b] of this.fl.entries()) { if ((b.w = (b.w || 0) - dt) < 0) { b.w = 2 + random() * 3; b.gx = (i ? -1 : 1) * (.5 + random() * .6); b.gy = i ? 2 + random() * 5 : clamp(this.fl[1].y + random() * 2 - .5, 2, 9); if (random() < (i ? .25 : .5) && !b.tr) { b.tr = pick(Object.keys(TRICK)); b.tt = 0; b.sd = 1; } } this.drift(b, dt); this.pose(b, b, dt); }
  }
  off() { for (const b of this.fl) this.lose(b); this.fl = []; this.bi = null; this.g.visible = false; }
}

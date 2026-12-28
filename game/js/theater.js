// The movies: what's on the screens at the theater on Riverside Row, in the mall and on the ship, and the trailers on the big screen outside.
// One program goes round all night, the same in every hall, whether anybody's watching or not. Sit down and you can pick a film and see it from the start.
import { THREE, clamp, damp, lerp } from './core.js';
import { U } from './render.js';
import { Reel, hex, words, box, W, H, ss } from './reel.js';
import { SCREEN, ROWS, WALLZ, POSTERS } from './rooms_movie.js';
import { SHOPS } from './rowplan.js';
import { FONT } from './paint.js';
import { base, snap } from './acts.js';

const PI = Math.PI, hyp = Math.hypot, GAP = 9, PRICE = 80;
const GLYPH = '最後一班船渡輪票終鐵鶴門武館完開往月亮的夜車麵拳這條街是貓的剪髮水果鎖花茶謝今晚下一部AaBb04:';
/** halls: where the screen is, where people sit, and the way to a seat */
const SPOTS = {
  movie: { s: () => ({ ...SCREEN, z: SCREEN.z }), beam: [11, 6.95, WALLZ - .34], cloth: 1, near: 60 },
  cinema: { s: R => { const w = Math.min(R.w - 1.4, 2.46 * W / H); return { x: R.w / 2, z: -R.D + .1, w, h: w * H / W, y: .66 + (2.4 - w * H / W) / 2 }; }, near: 24 },
};
SPOTS.s_cinema = SPOTS.cinema;
/** the penthouse's own: the screen's on the wall behind you as you come in, and it's only a corner of the room */
SPOTS.s_pentup = { turn: 1, near: 0, s: () => ({ x: 2.8, z: -.12, w: 4.36, h: 4.36 * H / W, y: .62 }), deep: (x, z) => x < 5.6 && z > -6 };
/** what you say to yourself on the way out */
const AFTER = { ferry: 'You\'ve got something in your eye. Both of them.', crane: 'You look at every broom differently after that.', moon: 'You ought to call your grandmother.', fist: 'Now you want noodles.', cat: 'You know that cat. Everybody knows that cat.', lift: 'You\'ll take the stairs tonight.' };
const HERS = { ferry: ['Nine years. I\'d have given up after two.', 'I\'m not crying. It\'s the salt on the popcorn.'], crane: ['I want that broom.', 'You see? Nobody ever watches the one who\'s cleaning.'], moon: ['My grandmother had that same thermos. That exact one.', 'Don\'t look at me. Look at the movie.'], fist: ['This is so stupid. I love it.', 'I could eat. Could you eat?'], cat: ['That\'s the cat from my building. I swear it is.', 'He pays on Thursdays! That\'s so good.'], lift: ['Nope. No. Tell me when it\'s over.', 'You\'re walking me to my door tonight. All the way to the door.'] };

export class Theater {
  constructor(c) { Object.assign(this, c); this.films = null; this.clock = Math.random() * 400; this.hall = null; this.v = new THREE.Vector3(); this.k = 0; this.fo = 0; this.house = 1; this.vol = 0; this.lt = 0; }
  /** the films come down the wire the first time you get anywhere near a screen */
  need() {
    if (this.asked) return; this.asked = 1; Promise.all([import('./films_a.js'), import('./films_b.js'), import('./films_c.js'), ...['sans', 'serif', 'kai', 'round'].map(k => document.fonts.load(FONT[k].replace('{}', 40), GLYPH).catch(() => 0))]).then(([a, b, c]) => {
      this.films = [...a.default, ...b.default, ...c.default]; this.total = this.films.reduce((s, f) => s + f.len + GAP, 0); this.reel = new Reel({ w: this.inp.touch ? 768 : 1024, h: this.inp.touch ? 327 : 436, snd: this.snd, voices: this.voices }); const t = this.tex = new THREE.CanvasTexture(this.reel.cv); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; this.mat = new THREE.ShaderMaterial({ uniforms: { t: { value: t } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb;float l=dot(c,vec3(.3,.55,.15));gl_FragColor=vec4(mix(vec3(l),c,.8)*.92,1.);}' }); this.po = 0; });
  }
  /** what's on now, and how far in */
  now(c = this.clock) { let t = c % this.total; for (const f of this.films) { if (t < f.len) return [f, t]; t -= f.len; if (t < GAP) return [null, t, this.films[(this.films.indexOf(f) + 1) % this.films.length]]; t -= GAP; } return [this.films[0], 0]; }
  start(f) { let c = 0; for (const q of this.films) { if (q === f) break; c += q.len + GAP; } this.clock = c - 2.2 < 0 ? c + this.total - 2.2 : c - 2.2; this.cur = null; }
  world(R, x, z) { return [R.x + R.tx * x + R.nx * z, R.z + R.tz * x + R.nz * z]; }
  // ================= the screen in the hall you're near =================
  put(R) {
    if (this.hall === R) return; this.away(); this.hall = R; const P = this.P = SPOTS[R.key], s = this.s = P.s(R), g = this.g = new THREE.Group(); g.position.set(R.x, R.fy, R.z); g.rotation.y = Math.atan2(R.nx, R.nz); g.userData.sea = R.b?.ship ? 1 : 0;
    const m = this.m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), this.mat); m.position.set(s.x, s.y + s.h / 2, s.z + (P.turn ? -.03 : P.cloth ? 0 : .03)); if (P.turn) m.rotation.y = PI; g.add(m);
    if (P.cloth) { // the curtain: two halves, all folds
      const n = 90, G = new THREE.PlaneGeometry(1, 1, n, 1), a = G.attributes.position, C = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { const u = a.getX(i) + .5, q = u * 15 * PI * 2; a.setX(i, u); a.setY(i, a.getY(i) + .5); a.setZ(i, Math.sin(q) * .11 + Math.sin(q * .37 + 1) * .05); const l = .52 + .48 * Math.cos(q + .7), k = .3 + l * .8 + (a.getY(i) > .5 ? .06 : 0); C.set([k, k * .92, k * .9], i * 3); } G.setAttribute('color', new THREE.BufferAttribute(C, 3)); this.cm = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }); this.cl = [-1, 1].map(d => { const c = new THREE.Mesh(G, this.cm); c.position.set(s.x + d * (s.w / 2 + .12), s.y - .3, s.z + .3); c.scale.set(-d, s.h + .55, 1); g.add(c); return c; });
      // the light in the air between the little window and the screen
      const p = [], u = [], N = 9, [bx, by, bz] = P.beam; for (let i = 0; i < N; i++) { const x = s.x - s.w / 2 + s.w * i / (N - 1); p.push(bx + (i - 4) * .02, by, bz, x, s.y, s.z + .05, x, s.y + s.h, s.z + .05); u.push(0, .5, 1, 0, 1, 1); } const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); B.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); this.bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, c: { value: new THREE.Vector3() } }, vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'uniform vec3 c;uniform float uTime;varying vec2 v;varying vec3 w;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){float d=n(w*1.7+vec3(uTime*.12,-uTime*.05,uTime*.07))*.6+n(w*5.+vec3(-uTime*.2,uTime*.06,0.))*.4;float a=(1.-smoothstep(.1,.96,v.x))*(.25+d*1.1);gl_FragColor=vec4(c*a*.075,1.);}' }); this.beam = new THREE.Mesh(B, this.bm); this.beam.frustumCulled = false; this.beam.renderOrder = 6; g.add(this.beam);
      if (this.pt) this.hang(g, POSTERS.map(([x, i]) => [i, x, .8, WALLZ + .2, 1.2, 1.78])); }
    this.scene.add(g); this.cur = null; this.open = 0; this.house = 1;
  }
  away() { const g = this.g; if (!g) return; this.scene.remove(g); g.traverse(o => o.isMesh && o.geometry.dispose()); this.cm?.dispose(); this.bm?.dispose(); this.cm = this.bm = this.beam = this.cl = null; const R = this.hall, u = R?.built?.mat.uniforms; if (u) u.uSg.value.set(0, 0, 0, 0); if (R) R.house = undefined; this.hall = this.g = this.m = null; }
  /** six posters on one sheet, painted one a frame */
  paint() {
    if (this.po > 5 || !this.films) return; if (!this.pc) { const c = this.pc = document.createElement('canvas'); c.width = 1536; c.height = 380; } const i = this.po++, g = this.pc.getContext('2d'); g.save(); g.beginPath(); g.rect(i * 256, 0, 256, 380); g.clip(); g.translate(i * 256, 0); this.films[i].poster(g, 256, 380); g.restore();
    if (i === 5) { const t = this.pt = new THREE.CanvasTexture(this.pc); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.pm = new THREE.MeshBasicMaterial({ map: t, fog: false, color: new THREE.Color(.86, .84, .8) }); if (this.g && this.P.cloth) this.hang(this.g, POSTERS.map(([x, i]) => [i, x, .8, WALLZ + .2, 1.2, 1.78])); const S = SHOPS.movie, o = this.out = new THREE.Group(); o.position.set(S.x, this.live.row.rooms.movie.fy, S.z); o.rotation.y = PI / 2; this.hang(o, [[(this.day = new Date().getDate() % 6), .2, .62, .29, .98, 1.46], [(this.day + 3) % 6, S.w - .2, .62, .29, .98, 1.46]]); this.scene.add(o); }
  }
  hang(g, L) { for (const [i, x, y, z, w, h] of L) { const G = new THREE.PlaneGeometry(w, h), a = G.attributes.uv; for (let j = 0; j < 4; j++) a.setX(j, (i + a.getX(j)) / 6); const m = new THREE.Mesh(G, this.pm); m.position.set(x, y + h / 2, z); g.add(m); } }
  // ================= what E does =================
  title(f) { return `"${f.en}"`; }
  text(a) { if (a.id === 'poster') return this.films ? `Look at the poster for ${this.title(this.films[a.i])}` : 'Look at the poster'; const [f] = this.films ? this.now() : []; return f ? `Sit down. ${this.title(f)} is on` : 'Sit down and watch a movie'; }
  do(a) { if (a.id === 'poster') { if (this.films) this.ask(this.films[a.i], a); return; } this.pick(a.R, 0, a); }
  /** one poster */
  ask(f, a) { const S = this.S; S.mode = 'talk'; this.ui.choose(f.en, f.zh, `${f.kind}, ${Math.round(f.len / 60 * 2) / 2} minutes. ${f.by}.${this.saw.includes(f.id) ? ' You\'ve seen it.' : ''}`, ['Watch it', 'Not now'], i => { S.mode = 'ride'; if (i) return; if (!this.walk.pay(PRICE)) return; this.go(a.R, null, f); }); }
  get saw() { return this.S.saw ||= []; }
  /** which film. paid: you've been charged already. Gives back false if there's no screen here to show it on */
  pick(R, paid, a) {
    if (this.short || !this.films || !R || !SPOTS[R.key]) return false; const S = this.S, [f, t] = this.now(), L = [], F = []; if (f && t < f.len - 25) { L.push(`${f.en}. It's already started`); F.push([f, 1]); } for (const q of this.films) { L.push(`${q.en}. ${q.kind}${this.saw.includes(q.id) ? ', seen' : ''}`); F.push([q, 0]); } if (R.key !== 'movie') { L.push('The Last Delivery. A short film'); F.push([null, 2]); } L.push('Nothing right now'); this.on = 1; S.mode = 'talk'; this.world1.frozen = true;
    this.ui.choose(this.nameIn(R) || 'Tonight\'s movies', '', paid ? 'What do you want to see?' : `What do you want to see? A seat is ${this.money(PRICE)}.`, L, i => { S.mode = 'ride'; this.world1.frozen = false; const q = F[i]; if (!q || !paid && !this.walk.pay(PRICE)) { this.on = 0; if (!q && paid === 1) S.money += PRICE; return; } if (q[1] === 2) { this.last = 'short'; this.on = 0; this.short = 1; this.walk.play('film'); this.short = 0; return; } this.go(R, a, q[1] ? null : q[0]); }); return true;
  }
  // ================= going to your seat, sitting there, and getting up =================
  go(R, a, f) {
    this.on = 1; this.want = f; this.R = R; const W = (x, z) => this.world(R, x, z), p = this.walk.foot, lx = (p.x - R.x) * R.tx + (p.z - R.z) * R.tz, lz = (p.x - R.x) * R.nx + (p.z - R.z) * R.nz, s = SPOTS[R.key].s(R); this.way = []; this.wt = 0;
    if (R.key === 'movie') { const i = a?.row !== undefined ? ROWS.indexOf(a.row) : 1, z = ROWS[Math.max(0, i)], d = lx < s.x ? -1 : 1, x = s.x + d * 1.24, A = s.x + d * 9.35; if (lz > WALLZ + .2) this.way.push(W(A, -7.6), W(A, -10.8)); const mid = Math.abs(lx - s.x) < 1.2 && lz < -20.6; if (!mid) { if (lz > -20.6) this.way.push(W(A, -21.1)); this.way.push(W(s.x + d * 7.4, z - .62)); } else this.way.push(W(s.x, z - .62)); this.way.push(W(x, z - .62)); this.at = [x, z, d, .62]; }
    else if (SPOTS[R.key].turn) { this.way.push(W(5.1, -4.4), W(5.1, -1.7), W(2.8, -1.7)); this.at = [2.8, -3.24, 1, 1.38]; }
    else { const z = -R.D + 3.4 + 1.35, d = lx < s.x ? -1 : 1, x = s.x + d * 1.0; this.way.push(W(s.x, z - .62), W(x, z - .62)); this.at = [x, z, d, .72]; }
    this.lead();
  }
  lead() { const [x, z] = this.way[0]; this.walk.foot.auto = { x, z }; this.wt = 0; }
  sit() {
    const R = this.R, [x, z] = this.at, [wx, wz] = this.world(R, x, z), T = this.inp.touch, P = this.pad?.()?.on; this.eye = [wx, R.fy + 1.2, wz]; this.look = 0; this.k = 0; this.seated = 1; if (this.want) this.start(this.want); this.want = null; const h = Math.atan2(-R.nx, -R.nz) + (SPOTS[R.key].turn ? PI : 0); this.yaw = h;
    this.walk.sit({ glide: 1.4, yaw: h, pitch: .16, fov: 58, len: 1e9, tip: T ? 'Drag to look around. Press the button to get up' : P ? this.pad().word('{1} to get up') : 'Drag to look around. E to get up', view: (dt, c) => this.view(dt, c), pos: v => v.set(wx, R.fy + 1.2, wz), end: () => this.up() }); this.walk.wait(() => { if (this.seated) document.getElementById('help').classList.add('off'); }, 5200); document.body.classList.add('movie'); this.s0 = this.now()[0] || this.now()[2]; this.last = this.s0?.id; this.her(1);
  }
  up() { this.seated = 0; this.on = 0; document.body.classList.remove('movie'); this.her(0); const f = this.walk.foot; f.yaw = f.h = this.yaw; }
  /** whoever came with you sits down next to you */
  her(on) { const M = this.hearts?.()?.mate, R = this.R; if (on) { if (!M || M.R && M.R !== R) return; this.M = M; M.duo = 1; M.path.length = 0; const [x, z] = this.world(R, this.at[0] + this.at[2] * this.at[3], this.at[1]); this.mp = [x, z]; base(M.m, 'chat', { lap: 1 }); snap(M.m, 'chat'); this.hs = 0; } else if (this.M) { const m = this.M; this.M = null; if (!m.duo) return; m.duo = 0; base(m.m, null); const [x, z] = this.world(R, this.at[0] + this.at[2] * this.at[3], this.at[1] - (SPOTS[R.key].turn ? -1.4 : .62)); m.put(x, z, R, R.fy); } }
  /** from the seat, and after a moment the picture is all there is. Look around and you're back in the seat */
  view(dt, c) {
    const s = this.walk.seat, k = this.inp.k, R = this.R, q = this.s, mv = (k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0), mu = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); s.yaw += mv * 1.2 * dt; s.pitch = clamp(s.pitch + mu * .8 * dt, -1, 1.1); const moved = Math.abs(s.yaw - (this.py ?? s.yaw)) + Math.abs(s.pitch - (this.pp ?? s.pitch)) > .0006; this.look = moved ? 0 : this.look + dt;
    const film = this.films && this.now()[0], T = film && this.look > 3.2 ? 1 : 0; this.k = damp(this.k, T, T ? 1.1 : 3.2, dt); if (this.k > .5 && T) { s.yaw = damp(s.yaw, this.yaw, 2, dt); s.pitch = damp(s.pitch, .16, 2, dt); } this.py = s.yaw; this.pp = s.pitch;
    const e = this.k * this.k * (3 - 2 * this.k), A = c.aspect, f1 = lerp(92, 46, clamp((A - .5) / 1, 0, 1)), th = Math.tan(f1 * PI / 360), d = Math.max(q.w / 2 / (th * A), q.h / 2 / th) * 1.035, lim = R.key === 'movie' ? 21 : SPOTS[R.key].turn ? 3.3 : R.D - 1.2, D = Math.min(d, lim), [wx, wz] = this.world(R, q.x, q.z + (SPOTS[R.key].turn ? -D : D)), my = R.fy + q.y + q.h / 2, dx = wx - this.eye[0], dz = wz - this.eye[2]; c.position.set(this.eye[0] + dx * e, lerp(this.eye[1], my, e), this.eye[2] + dz * e); const [sx, sz] = this.world(R, q.x, q.z), h0 = s.yaw, p0 = s.pitch, h1 = this.yaw; void sx; void sz; c.up.set(0, 1, 0); c.rotation.set(lerp(p0, 0, e), lerp(h0, h1, e) + PI, 0, 'YXZ'); const fov = lerp(A < 1 ? 74 : 58, f1, e); if (Math.abs(c.fov - fov) > .02) { c.fov = fov; c.updateProjectionMatrix(); } this.walk.foot.fov = 62;
  }
  // ================= every frame =================
  step(dt) {
    const S = this.S, c = this.cam.position, f = this.walk.foot, R = S.foot ? f.room : null, L = this.live.row, led = L?.led; this.clock += dt; const dl = led ? hyp(c.x - led.position.x, c.z - led.position.z) : 1e9; let hall = null, hd = 1e9; if (R && SPOTS[R.key]) { hall = R; hd = 0; } else for (const q of this.inner.live) if (SPOTS[q.key]) { const d = hyp(q.cx - q.nx * q.D / 2 - c.x, q.cz - q.nz * q.D / 2 - c.z); if (d < hd && d < SPOTS[q.key].near && Math.abs(q.fy - c.y) < 5) { hd = d; hall = q; } }
    if (hall || dl < 150) this.need(); if (!this.films) { this.mute(dt, 0); return; } if (hall || dl < 60) this.paint();
    if (hall) this.put(hall); else if (this.g) this.away(); if (hall) this.play(dt, hall, R === hall, f); else this.mute(dt, 0); if (led && dl < 105 && !(R && R.key === 'movie') && c.x > led.position.x - 2) this.trail(dt, L); this.walkIn(dt, f);
  }
  mute(dt, v) { this.vol = damp(this.vol, v, 3, dt); if (this.vol < .004) this.vol = 0; if (this.reel) this.reel.v = this.vol; this.snd.hush = clamp(this.vol * 1.5, 0, 1); }
  play(dt, H, inside, f) {
    const lz = inside ? (f.x - H.x) * H.nx + (f.z - H.z) * H.nz : 9, [F, t, nx] = this.now(), r = this.reel, big = H.key === 'movie', deep = big ? inside && lz < WALLZ : inside && (!SPOTS[H.key].deep || SPOTS[H.key].deep((f.x - H.x) * H.tx + (f.z - H.z) * H.tz, lz)); this.mute(dt, this.seated ? 1 : deep ? .62 : inside ? .16 : 0); if (this.seated) this.vol = Math.max(this.vol, .3);
    // the program: a film, then the curtain and a card, then the next one
    if (F && this.cur !== F) { this.cur = F; r.load(F, t); this.end1 = 0; } if (F) { if (Math.abs(r.t - t) > .6) r.seek(t); const n = r.step(dt, { fps: this.seated ? 24 : deep ? 15 : 8, heard: this.vol > .03 }); if (n) this.tex.needsUpdate = true; } else if (this.cur) { this.cur = null; this.card(nx); if (this.seated) this.done(); }
    this.open = big ? damp(this.open, F ? 1 : 0, 1.6, dt) : 1; const gl = F ? hex(r.glow).map(v => (v / 255) ** 1.7) : [.05, .04, .03]; this.gl = (this.gl || gl).map((v, i) => damp(v, gl[i], 9, dt)); const lit = !F, hs = deep ? lit ? .5 : .09 : 1; this.house = damp(this.house, hs, deep ? 1.3 : 2.4, dt); H.house = this.house; const u = H.built?.mat.uniforms, s = this.s, G = this.gl, k = big ? 5.2 : 3.4; if (u) { u.uSg.value.set(G[0] * k * this.open, G[1] * k * this.open, G[2] * k * this.open, big ? .05 : .16); u.uSp.value.set(s.x, s.y + s.h / 2, s.w / 2, s.z); }
    if (this.cl) { const w = s.w / 2 + .2, e = lerp(1, .045, this.open * this.open * (3 - 2 * this.open)); for (const [i, m] of this.cl.entries()) { m.scale.x = (i ? -1 : 1) * w * e; m.scale.z = lerp(1, 2.1, this.open); m.visible = this.open < .995 || e > .04; } const q = .22 + this.house * .55; this.cm.color.setRGB((.62 * q + G[0] * .25), (.07 * q + G[1] * .1), (.09 * q + G[2] * .1)); this.beam.visible = !!F && this.k < .6 && deep; this.bm.uniforms.c.value.set(G[0] + .08, G[1] + .08, G[2] + .1).multiplyScalar(this.open * (1 - this.k / .6) * 1.25); }
    if (this.M) { const m = this.M, y = H.fy + (big ? -.02 : -.08); m.m.visible = true; m.m.position.set(this.mp[0], y, this.mp[1]); m.m.rotation.set(0, this.yaw, 0); m.x = this.mp[0]; m.z = this.mp[1]; m.m.walk?.(.05); const X = HERS[F?.id]; if (F && X && this.hs < 2 && t > F.len * [.34, .8][this.hs]) this.crew().say(m, X[this.hs++], 5200); }
  }
  /** between two films: what's next */
  card(n) { const g = this.reel.g; g.setTransform(this.reel.cv.width / W, 0, 0, this.reel.cv.height / H, 0, 0); g.globalAlpha = 1; box(g, 0, 0, W, H, '#0c0608'); words(g, 'NEXT', W / 2, 130, 22, '#c89a4a'); words(g, n.zh, W / 2, 205, 64, '#ffe2b0', 'serif'); words(g, n.en, W / 2, 278, 28, '#ffe2b0'); this.reel.glow = '#1a1210'; this.tex.needsUpdate = true; }
  /** you sat through it */
  done() {
    const f = this.s0, S = this.S; if (!f) return; this.walk.wait(() => { if (!this.seated) return; this.walk.stand(); const first = !this.saw.includes(f.id); if (first) this.saw.push(f.id); this.walk.did('film'); this.record?.()?.add?.('movies'); if (AFTER[f.id]) this.walk.wait(() => this.ui.toast('You', AFTER[f.id], 5200), 900); if (first && this.saw.length === 6) this.walk.wait(() => { this.ui.card('', 'You\'ve seen every film', 'They\'ve put your name on a seat'); S.money += 5000; this.saveGame(); }, 6800); this.saveGame(); }, 1500); this.s0 = null;
  }
  /** step by step to the seat */
  walkIn(dt, f) {
    if (!this.way?.length) return; const S = this.S, k = this.inp.k, T = this.inp; if (S.mode !== 'ride' || !S.foot || f.room !== this.R) { this.way = null; this.on = 0; return; } const [x, z] = this.way[0], d = hyp(x - f.x, z - f.z); this.wt += dt; if (k.KeyW || k.KeyA || k.KeyS || k.KeyD || k.ArrowUp || k.ArrowDown || Math.abs(T.tx || 0) > .4 || Math.abs(T.ty || 0) > .4) { if (this.wt > .6) { this.way = null; this.on = 0; f.auto = null; return; } }
    if (d < .24 || this.wt > 2.4 + d * .2 + 9 || this.way.length === 1 && this.wt > 4 && d < 1) { this.way.shift(); if (this.way.length) this.lead(); else { f.auto = null; this.sit(); } } else if (!f.auto) f.auto = { x, z };
  }
  // ================= the screen outside: bits of all six, one after another, without a sound =================
  trail(dt, L) {
    this.lt -= dt; const c = L.canvas, r = this.lr ||= new Reel({ w: c.width, h: c.height }); if (this.lt <= 0) { const q = this.li = ((this.li ?? -1) + 1) % (this.films.length * 4), f = this.films[q / 4 | 0], j = q % 4; this.lf = f; if (j === 3) { this.lt = 3; this.lc = 1; const g = L.canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; box(g, 0, 0, 560, 224, '#000'); words(g, f.zh, 280, 88, f.zh.length > 6 ? 62 : 78, '#fff', f.id === 'crane' || f.id === 'cat' ? 'kai' : f.id === 'fist' || f.id === 'lift' ? 'sans' : 'serif'); words(g, f.en.toUpperCase(), 280, 156, f.en.length > 20 ? 24 : 32, '#ffd98a'); words(g, 'ALL NIGHT', 280, 196, 17, '#ff5a7a'); L.tex.needsUpdate = true; } else { this.lt = 3.4; this.lc = 0; const n = f.at.length, i = [1, Math.max(2, n >> 1), Math.max(3, n - 4)][j]; r.load(f, f.at[Math.min(n - 2, i)] + .9); } }
    if (!this.lc && r.f && r.step(dt, { fps: 11, heard: false, subs: false })) { L.canvas.getContext('2d').drawImage(r.cv, 0, 0); L.tex.needsUpdate = true; }
  }
}


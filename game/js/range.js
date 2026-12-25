// The shooting range behind Steel Crane Models. Forty seconds, whatever gun you like, and targets that hang, pop up and fly past.
// You stand at the bench and look down the lane; the gun follows the crosshair. Mouse, finger, stick and keys all move the same crosshair.
import { THREE, GB, col, clamp, damp, lerp } from './core.js';
import { LANES } from './rooms_row.js';
import { GUNS, gunGeo } from './guns.js';
import { YAW, place } from './rowplan.js';

const $ = id => document.getElementById(id), PI = Math.PI, LEN = 40, rnd = (a, b) => a + Math.random() * (b - a), SKIN = '#e2ae86';
const GRADE = [[120, "Bronze", 500], [240, "Silver", 1500], [380, "Gold", 4000]];
/** two sheets of paper: a man with a gun and rings on his chest, and somebody with their hands up */
function sheet() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d'), man = (x, co, up) => { g.fillStyle = co; g.beginPath(); g.ellipse(x + 128, 84, 34, 42, 0, 0, 7); g.fill(); g.fillRect(x + 114, 116, 28, 30); g.beginPath(); g.moveTo(x + 50, 384); g.lineTo(x + 54, 210); g.quadraticCurveTo(x + 58, 146, x + 128, 142); g.quadraticCurveTo(x + 198, 146, x + 202, 210); g.lineTo(x + 206, 384); g.fill(); if (up) { g.lineWidth = 30; g.lineCap = 'round'; g.strokeStyle = co; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + 128 + s * 62, 180); g.lineTo(x + 128 + s * 92, 120); g.lineTo(x + 128 + s * 80, 50); g.stroke(); } } };
  g.fillStyle = '#efe8d8'; g.fillRect(0, 0, 256, 384); man(0, '#23262c'); g.strokeStyle = '#efe8d8'; for (const [r, w] of [[64, 3], [44, 3], [24, 3]]) { g.lineWidth = w; g.beginPath(); g.arc(128, 226, r, 0, 7); g.stroke(); } g.fillStyle = '#d8362a'; g.beginPath(); g.arc(128, 226, 12, 0, 7); g.fill(); g.beginPath(); g.arc(128, 80, 9, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#c8bfa8'; g.strokeRect(4, 4, 248, 376);
  g.fillStyle = '#dff0f4'; g.fillRect(256, 0, 256, 384); man(256, '#2f86a8', 1); g.fillStyle = '#dff0f4'; g.font = '800 46px GR, sans-serif'; g.textAlign = 'center'; g.fillText('NO', 384, 260); g.strokeStyle = '#9cc4d0'; g.strokeRect(260, 4, 248, 376); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export class Range {
  constructor(c) { Object.assign(this, c); this.l = []; this.v = new THREE.Vector3(); this.r = new THREE.Vector3(); }
  get arms() { return this.S.arms ||= {}; }
  /** he walks you through to the back, and then you're at the bench */
  from(k) { const R = this.store.room('guns'), f = this.walk.foot; this.kind = k; if (f.room !== R) { this.open(1, k); return; } const W = (x, z) => place(R, x, z), b = (f.x - R.x) * R.nx < -8.2; this.way = [...(b ? [] : [W(3.6, -4.2), W(1.65, -7.2), W(1.65, -9.4)]), W(4.4, -13.4), W(6, -14.95)]; this.wt = 0; }
  open(i, k) {
    const S = this.S, F = S.fam, R = this.store.room('guns'), B = this.brawl; k ||= this.kind || (F?.guns?.includes(B.kind) ? B.kind : F?.guns?.[0]) || 'pistol'; this.kind = k; this.R = R; this.i = i; const L = this.L = LANES[i], G = GUNS[k]; if (!this.g) this.build();
    this.g.position.set(R.x, R.fy, R.z); this.g.rotation.y = YAW; this.g.visible = true; this.scene.add(this.g); this.hand(k); Object.assign(this, { on: 1, t: -3.2, cx: 0, cy: 0, ax: 0, ay: 0, cd: 0, re: 0, mag: G.mag, kick: 0, score: 0, shots: 0, hits: 0, next: 0, down: 0, tr0: 0, heat: 0, said: 0 }); for (const q of [...this.l]) this.drop(q);
    const [x, z] = place(R, L.x, L.z + .32), [tx, tz] = place(R, L.x, -24); this.eye = [x, z, tx, tz]; const T = this.inp.touch, P = this.pad?.()?.on, tip = T ? 'Tap to shoot. Hold and drag to aim' : P ? this.pad().word('The left stick aims. {7} to shoot, {1} to stop') : 'The mouse aims. Click to shoot, R to reload, F to stop'; document.body.classList.add('ranging'); $('range').classList.remove('off');
    this.walk.sit({ glide: 1.1, yaw: 0, pitch: 0, fov: 50, tip, len: 1e9, fire: () => { this.want = 1; }, view: (dt, c) => this.view(dt, c), pos: v => v.set(x, R.fy + 1.56, z), end: () => this.shut() }); this.walk.wait(() => { if (this.on) $('help').classList.add('off'); }, 5200); this.snd.rack?.(); this.dial();
  }
  shut() { if (!this.on) return; this.on = 0; document.body.classList.remove('ranging'); $('range').classList.add('off'); for (const q of [...this.l]) this.drop(q); this.g.visible = false; this.scene.remove(this.g); this.gun.visible = false; const f = this.walk.foot; f.yaw = f.h = Math.atan2(this.eye[2] - this.eye[0], this.eye[3] - this.eye[1]); }
  build() {
    this.g = new THREE.Group(); this.tx = sheet(); this.pm = new THREE.MeshBasicMaterial({ map: this.tx, color: new THREE.Color(.86, .84, .8), side: THREE.DoubleSide }); const pg = u => { const g = new THREE.PlaneGeometry(.66, .99), a = g.attributes.uv; for (let i = 0; i < 4; i++) a.setX(i, a.getX(i) * .5 + u); return g; }; this.pg = [pg(0), pg(.5)]; const mk = f => { const g = new GB(); f(g); return g.build(); }, ST = col('#c8d0d6'), RD = col('#ff3a2a');
    this.geo = { rod: mk(g => { for (const s of [-.26, .26]) g.limb([s, 0, 0], [s, 2.2, 0], .006, .006, col('#59636b'), .05, undefined, 4); g.cube(0, 0, 0, .7, .03, .02, col('#59636b'), .1); }), plate: mk(g => { g.cube(0, .42, 0, .05, .84, .02, col('#59636b'), .05); g.geo(new THREE.CylinderGeometry(.2, .2, .025, 26), new THREE.Matrix4().makeRotationX(PI / 2).setPosition(0, 1.02, 0), ST, .3); g.geo(new THREE.CylinderGeometry(.11, .11, .032, 22), new THREE.Matrix4().makeRotationX(PI / 2).setPosition(0, 1.02, 0), RD, .7); }), crane: mk(g => { const W = [1, .95, .86], w = [.96, .8, .74]; g.quad([0, 0, .02], [.05, .05, 0], [.3, .24, 0], [.12, .0, 0], undefined, W, .5); g.quad([0, 0, .02], [.02, .06, 0], [-.18, .3, 0], [-.1, .02, 0], undefined, w, .5); g.quad([-.12, -.02, .01], [.14, -.03, .01], [.1, .05, .01], [-.08, .05, .01], undefined, [1, .3, .24], .7); g.limb([.12, 0, 0], [.3, .1, 0], .018, .006, W, .5, undefined, 5); g.limb([-.1, .0, 0], [-.3, -.02, 0], .016, .004, w, .5, undefined, 5); }) };
    this.hole = new THREE.CircleGeometry(.013, 10); this.hm = new THREE.MeshBasicMaterial({ color: '#0a0a0c' }); this.gun = new THREE.Group(); this.scene.add(this.gun);
  }
  /** the gun and both hands on it, as you see them */
  hand(k) {
    const G = GUNS[k], o = { ...this.walk.foot.look, ...(this.walk.foot.outfit || {}) }, sl = col(o.sleeve === 0 && !o.dress ? SKIN : o.shirt || '#4f79a8'), sk = col(SKIN), g = new GB(), arm = (a, b) => { g.ball(a[0], a[1], a[2], .036, sk, .08, undefined, .9, 10); g.limb(a, [lerp(a[0], b[0], .2), lerp(a[1], b[1], .2), lerp(a[2], b[2], .2)], .03, .028, sk, .06, undefined, 9); g.limb([lerp(a[0], b[0], .18), lerp(a[1], b[1], .18), lerp(a[2], b[2], .18)], b, .036, .055, sl, .06, undefined, 10); };
    arm([.004, -.075, -.03], [-.1, -.26, -.42]); if (G.long) arm([.01, -.05, k === 'shotgun' ? .22 : .2], [.2, -.3, -.3]); else arm([.02, -.09, -.012], [.2, -.28, -.4]); for (let i = 0; i < 4; i++) g.limb([-.022, -.05 - i * .018, .008], [.024, -.052 - i * .018, .012], .0095, .0095, sk, .07, undefined, 6);
    this.gun.clear(); const h = new THREE.Mesh(g.build(), this.mats.c); for (const q of [new THREE.Mesh(gunGeo(k, this.arms.fin?.[k]), this.mats.v), h]) { q.frustumCulled = false; this.gun.add(q); } this.gun.visible = true;
  }
  // ================= the targets =================
  put(kind) {
    const L = this.L, late = clamp(this.t / LEN, 0, 1), q = { kind, t: 0, T: lerp(3.2, 2.1, late), m: new THREE.Group(), x: L.x + rnd(-1.25, 1.25), z: rnd(-23.4, -18.4), y: 0, holes: 0 };
    if (kind === 'man' || kind === 'no') { const p = new THREE.Mesh(this.pg[kind === 'no' ? 1 : 0], this.pm); q.m.add(p, new THREE.Mesh(this.geo.rod, this.mats.c)); q.m.children[1].position.set(0, .5, -.012); q.y = 1.42; q.vx = late > .3 ? rnd(-.7, .7) : 0; q.T += .8; }
    else if (kind === 'plate') q.m.add(new THREE.Mesh(this.geo.plate, this.mats.c)); else { q.m.add(new THREE.Mesh(this.geo.crane, this.mats.c)); q.s = Math.random() < .5 ? -1 : 1; q.y = rnd(1.75, 2.3); q.z = rnd(-22, -18.5); q.T = 2.5; q.x = L.x - q.s * 1.75; q.m.scale.x = q.s; }
    q.m.position.set(q.x, q.y, q.z); this.g.add(q.m); this.l.push(q); if (kind !== 'crane') this.snd.clack?.(); return q;
  }
  drop(q) { this.g?.remove(q.m); const i = this.l.indexOf(q); if (i >= 0) this.l.splice(i, 1); }
  move(q, dt) {
    q.t += dt; const m = q.m, L = this.L, i = clamp(q.t / .28, 0, 1), o = clamp((q.T - q.t) / .3, 0, 1), e = i * i * (3 - 2 * i); if (q.t > q.T + (q.dead ? .4 : 0)) { this.drop(q); return; }
    if (q.kind === 'crane') { if (q.dead) { q.vy = (q.vy || 0) - 9 * dt; q.y += q.vy * dt; m.rotation.z += dt * 7; } else { q.x += q.s * 1.45 * dt; q.y += Math.sin(q.t * 7) * .012; m.children[0].scale.y = 1 + Math.sin(q.t * 16) * .45; } }
    else if (q.kind === 'plate') m.rotation.x = q.dead ? Math.max(-PI / 2, m.rotation.x - dt * 9) : -PI / 2 * (1 - e * (o < 1 ? o : 1)); else { q.x = clamp(q.x + (q.vx || 0) * dt, L.x - 1.35, L.x + 1.35); q.h = damp(q.h || 0, 0, 2.2, dt); m.rotation.x = q.h * Math.sin(q.t * 14); q.y = 1.42 + (1 - e) * 1.9 + (1 - o) * 1.9; }
    m.position.set(q.x, q.y, q.z);
  }
  /** one round, or one pellet: what it goes through */
  ray(nx, ny) {
    const c = this.cam, p = this.g.worldToLocal(this.v.copy(c.position)), d = this.g.worldToLocal(this.r.set(nx, ny, .5).unproject(c)).sub(p).normalize(); let b = null, bz = -99;
    for (const q of this.l) { if (q.dead || q.t < .12) continue; const k = (q.z - p.z) / d.z, x = p.x + d.x * k - q.x, y = p.y + d.y * k - q.y; let n = 0; if (q.kind === 'plate') n = Math.hypot(x, y - 1.02) < .21 ? 10 : 0; else if (q.kind === 'crane') n = Math.hypot(x, y - .06) < .22 ? 20 : 0; else if (Math.abs(x) < .33 && Math.abs(y) < .495) { const r = Math.hypot(x, y + .088), hd = Math.hypot(x / .085, (y - .278) / .11); n = hd < 1 || r < .035 ? 10 : r < .063 ? 8 : r < .115 ? 6 : r < .17 || Math.abs(x) < .19 && y < .12 ? 4 : 1; } if (n && q.z > bz) { b = { q, n, x, y }; bz = q.z; } }
    const k = b ? (b.q.z - p.z) / d.z : (-24.5 - p.z) / d.z, e = this.g.localToWorld(new THREE.Vector3(p.x + d.x * k, p.y + d.y * k, p.z + d.z * k)); return { ...(b || {}), at: [e.x, e.y, e.z] };
  }
  fire() {
    const k = this.kind, G = GUNS[k], c = this.cam; if (this.t < 0 || this.t > LEN || this.cd > 0 || this.re > 0) return; if (this.mag < 1) { this.load(); return; } this.mag--; this.cd = G.cd; this.kick = 1; this.heat = Math.min(1, this.heat + (G.hold ? .13 : .3)); this.shots++; this.snd.shot?.(k, .8); this.pad?.()?.rumble?.(.3, .5, 60);
    const n = k === 'shotgun' ? 7 : 1, s = n > 1 ? .034 : .003 + this.heat * (k === 'marksman' ? .002 : .013), asp = c.aspect, e = this.gun.localToWorld(this.v.set(0, .014, { shotgun: .52, rifle: .62, marksman: .8, carbine: .48, smg: .34, quiet: .36 }[k] || .22)), a = [e.x, e.y, e.z]; if (k !== 'quiet') this.brawl.air.flash(a, .16 * (G.dmg > 1 ? 1.4 : 1), .05); let got = 0;
    for (let i = 0; i < n; i++) { const h = this.ray(this.ax + rnd(-s, s) / asp * 1.6, this.ay + rnd(-s, s) * 1.6); this.brawl.air.tracer(a, h.at); if (!h.q) { if (!i) this.snd.ping?.(.25); continue; } got = 1; this.hit(h, i); }
    if (got) this.hits++; if (this.mag < 1) this.load(); this.dial();
  }
  hit({ q, n, x, y, at }, i) {
    if (q.kind === 'no') { if (!q.bad) { q.bad = 1; this.add(-20, at); this.snd.ding?.(0); q.T = Math.min(q.T, q.t + .5); } } else if (q.kind === 'plate' || q.kind === 'crane') { q.dead = 1; q.T = q.t + .35; q.vy = 1.4; this.add(n, at); q.kind === 'plate' ? this.snd.ping?.(.9) : this.snd.ding?.(1); } else { if (q.holes < 14) { const m = new THREE.Mesh(this.hole, this.hm); m.position.set(x, y, .006 + q.holes * .0004); q.m.add(m); q.holes++; } q.h = .25; q.sum = (q.sum || 0) + n; if (q.sum <= 24 || !i) this.add(q.sum > 24 ? 1 : n, at); if (q.sum >= 20) q.T = Math.min(q.T, q.t + .35); this.snd.thud?.(.25); }
    this.brawl.air.flash(at, .16, .07);
  }
  add(n, at) { this.score = Math.max(0, this.score + n); const e = document.createElement('i'), p = this.r.set(...at).project(this.cam); e.textContent = n > 0 ? `+${n}` : `${n}`; e.className = n < 0 ? 'bad' : n > 9 ? 'top' : ''; e.style.left = `${(p.x + 1) * 50}%`; e.style.top = `${(1 - p.y) * 50}%`; $('range').append(e); setTimeout(() => e.remove(), 700); }
  load() { const G = GUNS[this.kind]; if (this.re > 0 || this.mag >= G.mag) return; this.re = G.re; this.snd.rack?.(); this.snd.rack?.(G.re - .2); this.dial(); }
  dial() { const s = Math.max(0, Math.ceil(LEN - Math.max(0, this.t))), t = this.t < 0 ? `${Math.ceil(-this.t)}` : ''; $('rgS').textContent = this.score; $('rgT').textContent = `0:${String(s).padStart(2, '0')}`; $('rgM').textContent = this.re > 0 ? 'Reloading' : `${this.mag} / ${GUNS[this.kind].mag}`; $('rgC').textContent = t; }
  // ================= each frame =================
  view(dt, c) {
    const I = this.inp, k = I.k, [x, z, tx, tz] = this.eye, y = this.R.fy; let dx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), dy = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); if (I.pad) { const [a, b, e, f] = I.pad, X = Math.abs(a) > Math.abs(e) ? a : e, Y = Math.abs(b) > Math.abs(f) ? b : f; if (Math.hypot(X, Y) > .12) { dx = X * Math.abs(X) * 1.5; dy = -Y * Math.abs(Y) * 1.5; } } if (dx || dy) { this.cx = clamp(this.cx + dx * dt * 1.05 / Math.max(1, c.aspect * .7), -.92, .92); this.cy = clamp(this.cy + dy * dt * 1.05, -.8, .85); }
    this.ax = damp(this.ax, this.cx, 26, dt); this.ay = damp(this.ay, this.cy, 26, dt); c.position.set(x, y + 1.56, z); const u = this.ax * 1.5, sx = Math.cos(YAW), sz = -Math.sin(YAW); c.up.set(0, 1, 0); c.lookAt(tx + sx * u, y + 1.32 + this.ay * .55 + this.kick * .05, tz + sz * u); const F = this.kind === 'marksman' ? 34 : c.aspect < 1 ? 62 : 46; if (Math.abs(c.fov - F) > .05) { c.fov = F; c.updateProjectionMatrix(); this.walk.foot.fov = F; } c.updateMatrixWorld();
    const e = $('rgX'); e.style.left = `${(this.ax + 1) * 50}%`; e.style.top = `${(1 - this.ay) * 50}%`; e.style.setProperty('--h', `${(1 + this.heat * 1.4 + this.kick * .5).toFixed(2)}`);
    const L = GUNS[this.kind].long, r = this.r.set(1, 0, 0).applyQuaternion(c.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(c.quaternion), f = new THREE.Vector3(0, 0, -1).applyQuaternion(c.quaternion), g = this.gun, low = this.re > 0 ? Math.sin(clamp(this.re / GUNS[this.kind].re, 0, 1) * PI) * .16 : 0, w = c.aspect < 1 ? .05 : .13; g.position.copy(c.position).addScaledVector(r, w + this.ax * .05).addScaledVector(up, -.155 - low + this.ay * .02).addScaledVector(f, (L ? .4 : .5) - this.kick * .045); const T = new THREE.Vector3(this.ax, this.ay, .9).unproject(c).sub(c.position).normalize().multiplyScalar(8).add(c.position); g.lookAt(T); g.rotateX(-this.kick * (L ? .07 : .16) + low * 2.2);
  }
  step(dt) {
    if (this.way) { const f = this.walk.foot, k = this.inp.k; this.wt += dt; if (k.KeyW || k.KeyS || k.KeyA || k.KeyD || this.S.mode !== 'ride' || this.wt > 14 || f.room !== this.store.room('guns')) this.way = null; else if (!f.auto) { const p = this.way.shift(); if (p) f.auto = { x: p[0], z: p[1] }; else { this.way = null; this.open(1, this.kind); } } }
    if (!this.on) return; const s0 = Math.floor(this.t), G = GUNS[this.kind]; this.t += dt; this.cd -= dt; this.kick = damp(this.kick, 0, 13, dt); this.heat = Math.max(0, this.heat - dt * 1.7); if (this.re > 0 && (this.re -= dt) <= 0) this.mag = G.mag; if (Math.floor(this.t) !== s0) { if (this.t < .99) this.snd.tick?.(); if (this.t >= 0 && s0 < 0) this.snd.whistle?.(); } const tr = this.inp.trig || this.inp.k.Space || this.down; if (this.want || tr && (G.hold || !this.tr0)) this.fire(); this.want = 0; this.tr0 = tr;
    if (this.t > 0 && this.t < LEN - .8 && (this.next -= dt) < 0 && this.l.length < 4) { const u = this.t / LEN, r = Math.random(); this.next = lerp(1.15, .62, u) * rnd(.8, 1.2); this.put(this.t < 6 ? 'man' : r < .4 ? 'man' : r < .7 ? 'plate' : r < .87 ? 'crane' : 'no'); } for (const q of [...this.l]) this.move(q, dt); this.dial(); if (this.t > LEN + .5) this.finish();
  }
  finish() {
    const A = this.arms, n = this.score, was = A.best || 0, g = GRADE.filter(q => n >= q[0]).at(-1), got = A.medal || 0, i = g ? GRADE.indexOf(g) + 1 : 0, k = this.kind; this.walk.stand(); this.walk.did('range'); A.best = Math.max(was, n); const pct = this.shots ? Math.round(this.hits / this.shots * 100) : 0, say = [`${n} points. You hit something with ${pct} percent of what you fired.${n > was && was ? ' That\'s your best so far.' : ''}`]; let pay = 0; if (i > got) { for (let j = got; j < i; j++) pay += GRADE[j][2]; A.medal = i; say.push(i === 3 ? 'I haven\'t seen anybody do that since I was the one doing it. Take this. And leave the gun with me for a minute, it deserves some gold.' : `That's ${g[1].toLowerCase()} on my wall, and there's a little money that goes with it.`); if (i === 3) { (A.fin ||= {})[k] = '#e8b440'; this.store.fit(); } } else say.push(n < 80 ? 'Breathe out before you pull. And don\'t shoot the blue ones, they\'ve got their hands up.' : n < 240 ? 'Not bad. You pull to the left when you hurry. So don\'t hurry.' : 'I wouldn\'t want to owe you money.');
    this.S.money += pay; this.store.save(); this.walk.wait(() => { this.walk.say(this.store.nameIn(this.R), '', say); if (pay) { this.snd.cash?.(); this.ui.pop(`+${this.money(pay)}`); } }, 500);
  }
  /** a hand on the glass or the mouse */
  bind(gl) {
    const at = e => { this.cx = clamp(e.clientX / innerWidth * 2 - 1, -.96, .96); this.cy = clamp(1 - e.clientY / innerHeight * 2, -.9, .9); }; gl.addEventListener('pointermove', e => { if (this.on) at(e); }); gl.addEventListener('pointerdown', e => { if (!this.on) return; e.stopImmediatePropagation(); at(e); this.ax = this.cx; this.ay = this.cy; this.down = 1; this.want = 1; }, true); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { this.down = 0; });
    addEventListener('keydown', e => { if (!this.on) return; if (e.code === 'KeyF' || e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); this.walk.stand(); } else if (e.code === 'KeyR') { e.stopImmediatePropagation(); this.load(); } }, true); $('rgQ').onclick = () => this.walk.stand();
  }
}

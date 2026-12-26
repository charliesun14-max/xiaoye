// What moves in the towers across the river, and what you can do there: the restaurant's floor that goes round, the ball that keeps the tower still, telescopes, and the way into each of the big rides.
import { THREE, GB, col, clamp, damp, UVW, TAU } from './core.js';
import { Kit, SHINY, FLOOR } from './kit.js';
import { stuff } from './hallkit.js';
import { TOP, HALL } from './pudongplan.js';
import { Tunnel } from './tunnel.js';
import { CloudRail } from './cloudrail.js';
import { SkyJump } from './skyjump.js';
import { SkyLedge } from './skyledge.js';
import { SkyFly } from './skyfly.js';
import { KIND } from './weather.js';

const PI = Math.PI, { sin, cos, abs, hypot: hyp, atan2, random } = Math, C = c => typeof c === 'string' ? col(c) : c, TURN = TAU / 240;
const KEYS = new Set(['cnpearl', 'cnorbit', 'cnsphere', 'cngold', 'cnledge', 'cngate', 'cnbridge', 'cnspiral', 'cnheart', 'cntubew', 'cntubee', 'cndeckw', 'cndecke']);

export class Towers {
  constructor(c) { Object.assign(this, c); this.rooms = this.live.pudong.rooms; this.tube = new Tunnel({ ...c, rooms: this.rooms }); this.th = 0; this.more = {}; this.kick = 0; this.sw = 0; const A = this.sport; this.more.coaster = A.more.rail = new CloudRail(A, this); this.more.bungee = A.more.jump = new SkyJump(A, this); this.more.ledge = A.more.ledge = new SkyLedge(A, this); this.more.fly = A.more.fly = new SkyFly(A, this); }
  /** the big rides put themselves in here: { act id: { text(), go(a) } } */
  text(a) { const k = a.R?.key; if (!KEYS.has(k)) return null; if (a.id === 'capsule') return this.tube.text(); if (this.more[a.id]) return this.more[a.id].text(a); if (a.id === 'main') return null; return a.label || null; }
  do(a) {
    const W = this.walk, f = W.foot, R = a.R; if (a.id === 'capsule') { this.tube.board(); return; } if (this.more[a.id]) { this.more[a.id].go(a); return; } W.did(a.id === 'spyglass' ? 'telescope over the river' : a.id === 'view' ? R.key === 'cnorbit' ? 'table that turns' : 'glass floor' : a.id);
    switch (a.id) {
      case 'spyglass': W.sitScope(a); return;
      case 'look': W.body?.('look'); this.say(R.key === 'cnpearl' ? ['The tower\'s three meters tall in here, and somebody\'s put a person on the glass floor. You need to bend down to see it.', 'It\'s wearing your jacket. No. It\'s only red.'] : ['The real one\'s a hundred and ninety-three meters over your head. This one\'s got three lights in the hole.', 'Somebody\'s left a coin on the edge of it, standing up.']); return;
      case 'watch': this.say(['A man of sixty goes in like a sack of rice. Ten seconds later he\'s lying on nothing, with his arms out, and his whole face is moving.', 'His wife\'s filming it. She\'s laughing so hard that you\'ll never see him in the picture.']); return;
      case 'well': this.up(R); return;
      case 'jump': this.thump(); return;
      case 'push': this.kick = 1; this.snd.osc && this.snd.ok && this.snd.osc('sine', 38, this.snd.c.currentTime, 2.4, .3, this.snd.sfx, { a: .4, d: 2, s: .2, r: .6 }); this.say(['The rail\'s warm. For a while there\'s nothing. Then the whole room leans, about as much as a person leans to listen, and the ball comes to meet you.', 'It stops, and it thinks about it, and it goes back.']); return;
      case 'view': R.key === 'cnorbit' ? this.table(R) : this.lie(R, a); return;
    }
  }
  say(l, f) { const S = this.S; S.mode = 'talk'; this.world.frozen = true; document.body.classList.add('talking'); this.ui.talk('', '', l, () => { S.mode = 'ride'; this.world.frozen = false; document.body.classList.remove('talking'); f?.(); }, () => this.snd.tick()); }
  /** lie back and look up the well of light */
  up(R) { const [x, z] = this.inner.world(R, R.w / 2, -17.2); this.walk.sit({ yaw: R.yaw + PI, pitch: .3, fov: 70, glide: 1.6, len: 60, tip: 'Drag to look around. E to stand up straight', pos: v => v.set(x, R.fy + 1.5, z), tick: s => { if (s.t < 2.4) s.pitch = damp(s.pitch, 1.42, 1.6, .016); }, end: () => { } }); this.walk.seat.hi = 1.5; }
  thump() { const f = this.walk.foot; f.jump?.(); this.snd.thud?.(.5); this.n = (this.n || 0) + 1; const L = ['Somebody behind you says a word you don\'t say in front of children.', '"It holds four trucks!" shouts Ding. "Please don\'t find out!"', 'The kid on the floor gives you a thumbs up.']; setTimeout(() => this.ui.pop(L[(this.n - 1) % 3]), 700); }
  /** face down on the glass, a hundred and ninety meters up */
  lie(R, a) { const x = a.x, z = a.z; this.walk.sit({ yaw: R.yaw + PI / 2, pitch: -1.15, fov: 72, glide: 1.5, len: 1e9, tip: 'Drag to look around. E to get up', pos: v => v.set(x, R.fy + .34, z), end: () => { } }); }
  // ================= the floor that turns =================
  /** the ring by the window, with everything that stands on it. It's a room of its own kind, laid over the first */
  ring(R) {
    const r0 = TOP.cnorbit.r, k = new Kit({ ...R, fronts: [{ side: 'F' }], keep: null }, this.inner.sheet), c = r0, z0 = -r0, A = '#ff6ab0', B = '#ffc06a', q0 = 7.98, q1 = 10.68; k.plain = 1; k.shelled = 0; k.P = { ...k.P, a: A, b: B }; k.wc = '#33202c'; k.am = '#57434a'; k.light = { nx: 3, nz: 3, k: 2.3, f: .05, c: '#ffe2c4' }; k.open = { F: 1, B: 1, L: 1, R: 1 };
    const n = 72, P = (a, q, y) => [c + cos(a) * q, y, z0 + sin(a) * q]; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; k.quad(P(a, q0, .004), P(b, q0, .004), P(b, q1, .004), P(a, q1, .004), UVW, C(i % 6 < 3 ? '#4a2a34' : '#54303a'), 0, [FLOOR, 0]); if (i % 6 === 0) { const p = P(a, q0 + .1, .012), q = P(a, q1 - .1, .012); k.limb(p, q, .012, .012, C(i % 12 ? A : B), 2.2, [0, 0], 4); } }
    this.tabs = []; for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU, x = c + cos(a) * 9.75, z = z0 + sin(a) * 9.75, me = i === 3; this.tabs.push({ a, r: 9.75 }); k.at(x, 0, z, PI / 2 - a, () => { // z: out toward the window
      k.c(0, .7, 0, .46, .04, '#f4ece4', 0, 24, .46, SHINY); k.c(0, .685, 0, .468, .014, i % 2 ? A : B, 2.4, 24); k.c(0, 0, 0, .05, .7, '#c9a86a', 0, 10, .05, SHINY); k.c(0, 0, 0, .26, .03, '#2a1620', 0, 18, .24, SHINY); k.c(0, .74, 0, .04, .1, '#ffb45a', 3, 12, .05); k.c(0, .74, .16, .06, .012, '#c9a86a', .1, 12); for (const s of [-1, 1]) { k.c(s * .24, .74, 0, .1, .012, '#ffffff', .05, 18, .12, SHINY); if (!me) k.s(s * .24, .765, 0, .05, s > 0 ? '#c8462a' : '#d8a24a', 0, .6, 10); k.c(s * .3, .74, .2, .028, .012, '#dfe8f0', .1, 10); k.c(s * .3, .75, .2, .006, .09, '#dfe8f0', .1, 6); k.c(s * .3, .84, .2, .02, .08, i % 3 ? '#8a1a2a' : '#e8c86a', .15, 12, .034); k.at(s * .84, 0, 0, s > 0 ? -PI / 2 : PI / 2, () => { k.b(0, .4, 0, .5, .08, .5, '#8a2a4a', 0, SHINY); k.b(0, .48, -.22, .5, .5, .07, '#8a2a4a', 0, SHINY); k.b(0, .97, -.22, .5, .025, .075, i % 2 ? B : A, 2.2); k.c(0, 0, 0, .04, .4, '#c9a86a', 0, 8); if (!me && (i * 5 + s) % 7) k.folk(0, .02, 0, i % 3 ? 'eat' : 'sit', { free: 1, seat: .47 }); }); } }); }
    const g = k.done(); g.name = 'the ring that turns'; g.traverse(m => { m.frustumCulled = false; }); R.built.g.add(g); this.rg = g; this.rR = R; const w = (x, z) => this.inner.world(R, x, z), [mx, mz] = w(c, z0); this.mid = [mx, mz]; this.lc = [c, z0]; g.userData.mat = R.built.mat;
    // the people on it can be talked to, wherever they've got to
    const PL = k.people.map(q => { const [x, z] = w(q.x, q.z); if (q.F) Object.assign(q.F, { x: q.x, z: q.z, y: q.y - q.F.hd, yaw: q.yaw || 0 }); return { ...q, x, z, y: q.y, yaw: (q.yaw || 0) + R.yaw, F: undefined, a: atan2(z - mz, x - mx), r: hyp(x - mx, z - mz) }; }); this.rp = PL; this.rb = this.tabs.map(t => { const b = { x0: 0, x1: 0, z0: 0, z1: 0, h: .78, y: 0 }; R.built.boxes.push(b); t.w0 = atan2(sin(t.a), cos(t.a)); { const [x, z] = w(c + cos(t.a) * t.r, z0 + sin(t.a) * t.r); t.w = atan2(z - mz, x - mx); } return b; }); this.va = R.built.acts.find(a => a.id === 'view');
  }
  turn(dt) {
    const R = this.rooms.cnorbit; if (!R.built || !this.inner.live.has(R)) return; if (!this.rg) this.ring(R); if (!R.built.g.children.includes(this.rg)) R.built.g.add(this.rg); const d = TURN * dt, f = this.walk.foot, S = this.S; this.th = (this.th + d) % TAU; const t = this.th, [cx, cz] = this.lc, [mx, mz] = this.mid;
    // turn it about its middle. A turn the way the angles run is a negative one about y
    this.rg.rotation.y = -t; const co = cos(t), si = sin(t); this.rg.position.set(cx - (cx * co - cz * si), 0, cz - (cx * si + cz * co));
    this.rp.forEach(p => { p.x = mx + cos(p.a + t) * p.r; p.z = mz + sin(p.a + t) * p.r; }); this.tabs.forEach((q, i) => { const b = this.rb[i], x = mx + cos(q.w + t) * q.r, z = mz + sin(q.w + t) * q.r; b.x0 = x - .42; b.x1 = x + .42; b.z0 = z - .42; b.z1 = z + .42; }); { const q = this.tabs[3]; this.va.x = mx + cos(q.w + t) * 8.6; this.va.z = mz + sin(q.w + t) * 8.6; }
    if (f.room === R && S.foot && !this.sat) { const x = f.x - mx, z = f.z - mz, r = hyp(x, z); if (r > 7.95 && r < 10.75) { const c = cos(d), s = sin(d); f.x = mx + x * c - z * s; f.z = mz + x * s + z * c; f.h -= d; f.yaw -= d; f.va -= d; } }
  }
  /** a chair at the table that's been kept for you, with the city going past */
  table(R) {
    const q = this.tabs[3], [mx, mz] = this.mid, at = (r, o) => { const a = q.w + this.th; return [mx + cos(a) * r - sin(a) * o, mz + sin(a) * r + cos(a) * o]; }; this.sat = 1; const f = this.walk.foot, a0 = q.w + this.th; let was = this.th;
    this.walk.sit({ yaw: PI / 2 - a0 - .2, pitch: -.12, fov: 66, glide: 1.7, len: 1e9, tip: 'Drag to look around. E to get up', pos: v => { const [x, z] = at(9.55, .84); v.set(x, R.fy + 1.2, z); }, tick: s => { let d = this.th - was; if (d < -3) d += TAU; was = this.th; s.yaw -= d; const p = at(8.5, 0); f.x = p[0]; f.z = p[1]; }, end: () => { this.sat = 0; const p = at(8.5, 0); f.place(p[0], p[1], PI / 2 - (q.w + this.th), R); f.yaw = f.h; } });
  }
  // ================= the ball =================
  ball(R) {
    const g = new GB(), T = TOP.cnheart.H, y0 = 3.1, r = 2.35, A = '#35f0d2', B = '#ffc24a', N = 25; // thick plates, one on another, and light between them
    for (let i = 0; i < N; i++) { const u = (i + .5) / N * 2 - 1, q = Math.sqrt(Math.max(.02, 1 - u * u)) * r, y = y0 + u * r, h = r / N * 2; g.cyl(0, y - h * .42, y + h * .3, 0, q, q, 44, C(i % 2 ? '#c89a4a' : '#d8ac58'), 0, [2, 0]); if (i < N - 1) { const q2 = Math.min(q, Math.sqrt(Math.max(.02, 1 - ((i + 1.5) / N * 2 - 1) ** 2)) * r) - .05; g.cyl(0, y + h * .3, y + h * .58, 0, q2, q2, 44, C(i % 3 ? A : B), i % 3 ? 1.7 : 2.4, [0, 0]); } }
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, x = cos(a), z = sin(a); for (const o of [-.07, .07]) g.limb([x * r * .72 - z * o, y0 + r * .5, z * r * .72 + x * o], [x * 1.9 - z * o, T - .1, z * 1.9 + x * o], .035, .035, C('#c9d2d8'), 0, [2, 0], 7); g.limb([x * r * .6, y0 - r * .62, z * r * .6], [x * r * .78, y0 + r * .55, z * r * .78], .09, .09, C('#4a5a62'), 0, [2, 0], 8); }
    g.cyl(0, y0 - r - .5, y0 - r + .05, 0, .3, .5, 20, C('#4a5a62')); const m = new THREE.Mesh(g.build(), stuff(R.built)), p = this.bg = new THREE.Group(); p.name = 'the heart'; m.position.y = -T; p.position.set(TOP.cnheart.r, T, -TOP.cnheart.r); p.add(m); R.built.g.add(p); m.frustumCulled = false;
    // four arms with oil in them that hold it back
    this.arms = Array.from({ length: 4 }, (_, i) => { const q = new GB(); q.cyl(0, 0, 1.1, 0, .1, .1, 12, C('#59686e'), 0, [2, 0]); q.cyl(0, .55, .6, 0, .105, .105, 12, C(i % 2 ? A : B), 2.6, [0, 0]); q.cyl(0, 1.1, 2, 0, .05, .05, 10, C('#d8e2e8'), 0, [2, 0]); const a = new THREE.Mesh(q.build(), stuff(R.built)); R.built.g.add(a); a.frustumCulled = false; return a; }); this.bR = R;
  }
  swing(dt) {
    const R = this.rooms.cnheart; if (!R.built || !this.inner.live.has(R)) return; if (!this.bg) this.ball(R); this.kick = Math.max(0, this.kick - dt * .05); this.sw += dt; const w = KIND[this.weather()?.k]?.wind || 0, k = .035 + this.kick * .03 + w * .02, a = sin(this.sw * TAU / 9) * k, b = sin(this.sw * TAU / 9.6 + 1.1) * k * .55; this.bg.rotation.set(b, 0, a); const T = TOP.cnheart.H, c = TOP.cnheart.r, L = T - 1.0, bx = c + sin(a) * L, bz = -c - sin(b) * L; this.v0 ||= new THREE.Vector3(); this.v1 ||= new THREE.Vector3(0, 1, 0);
    this.arms.forEach((m, i) => { const t = i * PI / 2, x = c + cos(t) * 3.6, z = -c + sin(t) * 3.6; m.position.set(x, -.35, z); this.v0.set(bx + cos(t) * 1.15 - x, 1.35, bz + sin(t) * 1.15 - z); m.scale.y = this.v0.length() / 2; m.quaternion.setFromUnitVectors(this.v1, this.v0.normalize()); });
  }
  /** what the map says is over here */
  spots() { const n = { cnpearl: 'A restaurant that turns, a glass floor, and the Cloud Rail', cngold: 'Walk round the outside of the 88th floor', cngate: 'Jump off the 100th floor, on a rope', cnspiral: 'Fly in a chimney of air. The ball that holds the tower is at the top' }; return Object.entries(HALL).map(([k, S]) => { const R = this.rooms[k]; return [R.cx, R.cz, S.n, n[k], S.zh]; }).concat([['cntubee', 'Under the river to the four towers, in forty seconds'], ['cntubew', 'Under the river, back to the Bund']].map(([k, w]) => [this.rooms[k].cx, this.rooms[k].cz, 'The Light Tunnel', w, '江底光廊'])); }
  step(dt) { this.tube.step(dt); this.turn(dt); this.swing(dt); for (const k in this.more) this.more[k].ambient?.(dt); }
}

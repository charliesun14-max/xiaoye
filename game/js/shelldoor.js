// The way ashore, from the inside: two bronze doors in the side of the atrium, on Deck 2, where the gangway comes in. They're open in port.
// Before she sails they roll shut and the lamp over them goes red. The plain white one you see from the quay is in pier.js.
import * as THREE from '../vendor/three.module.min.js';
import { GB, col } from './core.js';
import { SHINY } from './kit.js';

const { cos, sin, abs, PI } = Math, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = t => t * t * (3 - 2 * t), S = [SHINY, 0], W = 1.33, H = 2.46, XC = 10;

/** one leaf. x: 0 is the edge where they meet, and it goes out to W on the side sd */
function leaf(sd) {
  const g = new GB(), b = (x, y, z, w, h, d, c, em = 0) => g.cube(sd * x, y, z, w, h, d, col(c), em, S), G = '#b48a48', D = '#33251e', M = '#49342a';
  b(W / 2, H / 2, 0, W, H, .044, D); // the leaf, then two raised panels in a brass frame
  for (const [y, h] of [[.5, .72], [1.95, .66]]) { b(W / 2 + .03, y, .024, W - .3, h, .012, G, .05); b(W / 2 + .03, y, .029, W - .34, h - .04, .014, M); for (let i = 0; i < 7; i++) b(.24 + i * .152, y, .036, .05, h - .1, .01, i % 2 ? '#5c4234' : '#6a4d3c'); }
  b(W / 2, .055, .025, W, .11, .012, G, .05); b(W / 2, H - .05, .025, W, .06, .012, G, .05); b(.012, H / 2, .026, .024, H, .014, G, .05);
  // half a compass star across the seam, laid into a dark band
  b(W / 2, 1.24, .024, W, .62, .01, '#241a17'); for (const y of [.925, 1.555]) b(W / 2, y, .029, W, .016, .012, G, .08); const cy = 1.24, z = .0315, tri = (p, q, r, c) => { const n = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); const L = n > 0 ? [p, q, r] : [p, r, q]; g.tri(...L.map(v => g.vx(v[0], cy + v[1], z, 0, 0, 1, c, .08, S))); };
  for (let i = 0; i <= 8; i++) { const a = i / 8 * PI - PI / 2, R = i % 4 === 0 ? .29 : i % 2 ? .13 : .2, w = .055, P = (r, t) => [sd * cos(t) * r, sin(t) * r], tip = P(R, a), e1 = P(w, a - PI / 8), e2 = P(w, a + PI / 8), o = [0, 0]; if (i) tri(o, e1, tip, col('#e2bd74')); if (i < 8) tri(o, tip, e2, col('#8f6a34')); }
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * PI - PI / 2, m = new THREE.Matrix4().makeRotationZ(sd > 0 ? a : PI - a); m.setPosition(sd * cos(a) * .272, cy + sin(a) * .272, .031); g.geo(new THREE.BoxGeometry(.012, .073, .006), m, col('#c9a45a'), .1, S); }
  // the bar you'd pull, and a line of light down the edge
  g.limb([sd * .5, .98, .085], [sd * .5, 1.5, .085], .014, .014, col('#d8b46a'), .1, S, 10); for (const y of [1.04, 1.44]) g.limb([sd * .5, y, .03], [sd * .5, y, .085], .011, .011, col('#d8b46a'), .1, S, 8);
  b(.036, H / 2, .031, .009, H - .16, .008, '#ffd9a0', 2.2);
  return g.build();
}
/** the lamp over the door */
const lamp = c => { const g = new GB(); g.cube(0, 0, 0, 1.5, .035, .03, col(c), 2.6, S); return g.build(); };

export class ShellDoor {
  constructor(ship, scene, snd) { Object.assign(this, { ship, scene, snd, o: 1, t: 0, n: 0 }); }
  /** 1 open, 0 shut. She shuts them before the gangway is pulled in, and opens them when it's back */
  get want() { const V = this.ship.voyage; return V.at === 'dock' ? 1 : clamp(((V.k ?? 0) - .5) / .5, 0, 1); }
  make(R) { const p = this.ship.pent1; this.L = [-1, 1].map(sd => { const m = p.mesh(leaf(sd), R, XC, 0, .045, PI); m.name = 'shell door'; m.sd = sd; return m; }); this.Q = ['#38ff9a', '#ffb03a', '#ff4a4a'].map(c => p.mesh(lamp(c), R, XC, 2.62, -.03, PI)); }
  step(dt) {
    const s = this.ship, R = s.atrium, B = R.built, V = s.voyage, was = this.o; this.o = this.want; const mv = abs(this.o - was) > 1e-6; if ((this.t -= dt) < 0) { this.t = .3; V.lock(V.at !== 'dock'); } // rooms built after she sailed get their doors shut too
    const on = B && R.shown; if (on && !this.L) this.make(R); if (!this.L) return; const M = on && s.pent1.mat(R), lit = mv ? 1 : this.o > .5 ? 0 : 2; this.bl = (this.bl || 0) + dt;
    for (const m of this.L) { m.visible = !!on && this.o < .995; if (!m.visible) continue; if (m.material !== M) m.material = M; const u = -m.sd * smooth(this.o) * W * .995, [x, z] = s.spot(R, XC + u, .045); m.position.x = x; m.position.z = z; }
    this.Q.forEach((m, i) => { m.visible = !!on && i === lit && (i !== 1 || this.bl % .8 < .5); if (m.visible && m.material !== M) m.material = M; });
    if (on && s.here === R && this.snd?.ok) { if (mv && !this.hum) { this.hum = 1; const c = this.snd.c.currentTime; for (const [f, v] of [[54, .05], [81, .03], [163, .012]]) this.snd.osc('sawtooth', f, c, 2.6, v, this.snd.sfx, { a: .15, d: .3, s: .9, r: .25, cut: 340 }); } if (was > 0 && this.o === 0 || was < 1 && this.o === 1) this.snd.thud?.(.3); } if (!mv) this.hum = 0;
  }
}

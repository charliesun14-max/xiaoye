// What there is to do in the garden's halls, and who asks you to do it.
import { THREE } from './core.js';
import { levelAt } from './plan.js';
import { POND } from './gardenplan.js';
import { act } from './acts.js';
import { Pots } from './pitchpot.js';
import { Crickets } from './cricket.js';
import { Shadows } from './shadow.js';
import { Tales } from './teatales.js';
import { Riddles } from './riddles.js';

const m4 = new THREE.Matrix4();
export class Gardens {
  constructor(c) { Object.assign(this, c); const A = this.sport; this.pots = new Pots(A); this.riddles = new Riddles({ S: this.S, ui: this.ui, snd: this.snd, scene: this.scene, walk: this.walk, world: this.world, pad: this.pad, ask: (...a) => A.ask(...a), say: (n, zh, l, f) => this.say(n, zh, l, f) }); this.bugs = new Crickets(A); this.shades = new Shadows(A, this.voices); this.tales = new Tales(A, this.voices); Object.assign(A.more, { pot: this.pots, cricket: this.bugs, shadow: this.shades, tale: this.tales }); }
  /** a few lines from somebody, and then whatever comes next */
  say(n, zh, l, f) { const S = this.S; S.mode = 'talk'; this.world.frozen = true; document.body.classList.add('talking'); this.ui.talk(n, zh, l, () => { S.mode = 'ride'; this.world.frozen = false; document.body.classList.remove('talking'); f?.(); }, () => this.snd.tick()); }
  text(a) {
    if (a.R.key === 'cnriddle') return this.riddles.text(a); if (a.R.key === 'cncricket') return this.bugs.text(a); if (a.R.key === 'cnshadow') return this.shades.text(a); if (a.R.key === 'cnwater' && a.id === 'tale') return this.tales.text();
    switch (a.R.key + ':' + a.id) { case 'cnpitch:throw': return 'Throw some arrows'; case 'cnpitch:main': return 'Talk to Mr. Bian'; } return null;
  }
  do(a) { const k = a.R.key; if (k === 'cnpitch') this.pots.ask(a.R); else if (k === 'cnriddle') this.riddles.do(a); else if (k === 'cncricket') this.bugs.do(a); else if (k === 'cnshadow') this.shades.do(a); else if (k === 'cnwater') this.tales.do(a); }
  // ================= the fish =================
  /** standing at the edge of the pond and looking at the water */
  action() { const f = this.walk.foot; if (f.room || !this.koi || f.x < POND.x0 - 2 || f.x > POND.x1 + 2 || f.z < POND.z0 - 2 || f.z > POND.z1 + 2 || this.wait > 0) return null; const x = f.x + Math.sin(f.h) * 1.5, z = f.z + Math.cos(f.h) * 1.5; return x > POND.x0 + .3 && x < POND.x1 - .3 && z > POND.z0 + .3 && z < POND.z1 - .3 && levelAt(x, z, f.y) === null && f.y > POND.y + .1 ? { id: 'koi', x, z } : null; }
  feed(a) {
    const f = this.walk.foot, dx = Math.sin(f.h), dz = Math.cos(f.h), x = f.x + dx * 2.3, z = f.z + dz * 2.3; act(f.m, 'throw'); this.wait = 1.5; this.fed = (this.fed || 0) + 1; if (!this.bits) { const m = this.bits = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.022), new THREE.MeshBasicMaterial({ color: '#e8c890' }), 9); m.frustumCulled = false; m.visible = false; this.scene.add(m); }
    this.fly = Array.from({ length: 9 }, () => ({ x: f.x + dx * .5, y: f.y + 1.35, z: f.z + dz * .5, vx: dx * (2.0 + Math.random()) + (Math.random() - .5) * .9, vy: 1.5 + Math.random(), vz: dz * (2.0 + Math.random()) + (Math.random() - .5) * .9, t: -.46 })); this.at = [x, z];
    if (this.fed === 1) this.walk.did('fed the fish'); if (this.fed === 4) { this.ui.toast('Old Ye', "The big white one's older than I am. Give him some, he can't push.", 5200); this.walk.fx?.('luck'); } if (this.fed === 9) this.ui.toast('Old Ye', "You're still here. They'll expect you every night now.", 4800);
  }
  crumbs(dt) { this.wait = Math.max(0, (this.wait || 0) - dt); const L = this.fly; if (!L) return; const m = this.bits; let on = 0; L.forEach((q, i) => { q.t += dt; if (q.t > 0 && q.y > POND.y) { q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vy -= 9.8 * dt; if (q.y <= POND.y) { q.y = POND.y + .03; q.vy = 0; q.end = q.t; if (i % 3 === 0) { this.koi.feed(q.x, q.z); this.snd.ok && this.snd.noise(this.snd.c.currentTime, .05, .05, 'bandpass', 1400, 2, this.snd.sfx); } else this.koi.ring(q.x, q.z, .18); q.y = POND.y + .025; q.vx = q.vz = 0; q.down = 1; } } const s = q.t < 0 ? .001 : q.down ? Math.max(.001, 1 - (q.t - q.end) / 6) : 1; if (s > .01 || q.t < 0) on = 1; m4.makeScale(s, s, s).setPosition(q.x, q.y, q.z); m.setMatrixAt(i, m4); }); m.instanceMatrix.needsUpdate = true; m.visible = !!on; if (!on) this.fly = null; }
  room(k) { return (this.rooms ||= {})[k] ||= this.inner.list.find(R => R.key === k); }
  step(dt) { this.crumbs(dt); this.pots.practice(dt, this.room('cnpitch')); this.riddles.step(dt, this.room('cnriddle')); this.bugs.ambient(dt, this.room('cncricket')); this.shades.ambient(dt, this.room('cnshadow')); this.tales.ambient(dt, this.room('cnwater')); }
}

// What there is to do in the garden's halls, and who asks you to do it.
import { THREE } from './core.js';
import { levelAt } from './plan.js';
import { HALLS, POND } from './gardenplan.js';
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
  do(a) { const k = a.R.key; if (a.id === 'main') this.sport.extra = ['Can we talk?', () => this.walk.talk(a.R, a)]; if (k === 'cnpitch') this.pots.ask(a.R); else if (k === 'cnriddle') this.riddles.do(a); else if (k === 'cncricket') this.bugs.do(a); else if (k === 'cnshadow') this.shades.do(a); else if (k === 'cnwater') this.tales.do(a); this.sport.extra = null; }
  // ================= the fish =================
  /** standing at the edge of the pond and looking at the water */
  action() { const f = this.walk.foot; if (f.room || !this.koi || f.x < POND.x0 - 2 || f.x > POND.x1 + 2 || f.z < POND.z0 - 2 || f.z > POND.z1 + 2 || this.wait > 0) return null; const x = f.x + Math.sin(f.h) * 1.5, z = f.z + Math.cos(f.h) * 1.5; return x > POND.x0 + .3 && x < POND.x1 - .3 && z > POND.z0 + .3 && z < POND.z1 - .3 && levelAt(x, z, f.y) === null && f.y > POND.y + .1 ? { id: 'koi', x, z } : null; }
  feed(a) {
    const f = this.walk.foot, dx = Math.sin(f.h), dz = Math.cos(f.h), x = f.x + dx * 2.3, z = f.z + dz * 2.3; act(f.m, 'throw'); this.wait = 1.5; this.fed = (this.fed || 0) + 1; this.walk.did('fed the fish'); if (!this.bits) { const m = this.bits = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.022), new THREE.MeshBasicMaterial({ color: '#e8c890' }), 9); m.frustumCulled = false; m.visible = false; this.scene.add(m); }
    this.fly = Array.from({ length: 9 }, () => ({ x: f.x + dx * .5, y: f.y + 1.35, z: f.z + dz * .5, vx: dx * (2.0 + Math.random()) + (Math.random() - .5) * .9, vy: 1.5 + Math.random(), vz: dz * (2.0 + Math.random()) + (Math.random() - .5) * .9, t: -.46 })); this.at = [x, z];
    if (this.fed === 1) this.walk.did('fed the fish'); if (this.fed === 4) { this.ui.toast('Old Ye', "The big white one's older than I am. Give him some, he can't push.", 5200); this.walk.fx?.('luck'); } if (this.fed === 9) this.ui.toast('Old Ye', "You're still here. They'll expect you every night now.", 4800);
  }
  crumbs(dt) { this.wait = Math.max(0, (this.wait || 0) - dt); const L = this.fly; if (!L) return; const m = this.bits; let on = 0; L.forEach((q, i) => { q.t += dt; if (q.t > 0 && q.y > POND.y) { q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vy -= 9.8 * dt; if (q.y <= POND.y) { q.y = POND.y + .03; q.vy = 0; q.end = q.t; if (i % 3 === 0) { this.koi.feed(q.x, q.z); this.snd.ok && this.snd.noise(this.snd.c.currentTime, .05, .05, 'bandpass', 1400, 2, this.snd.sfx); } else this.koi.ring(q.x, q.z, .18); q.y = POND.y + .025; q.vx = q.vz = 0; q.down = 1; } } const s = q.t < 0 ? .001 : q.down ? Math.max(.001, 1 - (q.t - q.end) / 6) : 1; if (s > .01 || q.t < 0) on = 1; m4.makeScale(s, s, s).setPosition(q.x, q.y, q.z); m.setMatrixAt(i, m4); }); m.instanceMatrix.needsUpdate = true; m.visible = !!on; if (!on) this.fly = null; }
  room(k) { return (this.rooms ||= {})[k] ||= this.inner.list.find(R => R.key === k); }
  /** what it says about each hall on the map, and what counts for the record */
  tally() { const s = this.shades.rec.best; return { pot: this.sport.rec.w.pot || 0, riddles: this.riddles.n, crickets: this.bugs.rec.rank, shadows: Object.values(s).filter(v => v >= 80).length, tales: this.tales.rec.heard.length }; }
  spots() { const t = this.tally(), at = (k, w, zh) => { const R = this.room(k), h = HALLS[k]; return R && [R.x + R.tx * h.w / 2, R.z + R.tz * h.w / 2, h.n, w, zh]; }; return [at('cnwater', t.tales > 2 ? 'You\'ve heard all three stories' : 'Tea, two storytellers, and fish to feed', '九曲茶楼'), at('cnshadow', t.shadows > 2 ? 'You know all three plays by heart' : 'Watch a play, or work the puppet yourself', '一盏灯皮影'), at('cnriddle', t.riddles > 23 ? 'You\'ve solved every one' : `${t.riddles} of 24 riddles solved`, '灯谜堂'), at('cnpitch', t.pot > 4 ? 'Nobody\'s left to beat' : `Arrows into a bronze pot. You\'ve beaten ${t.pot} of 5`, '投壶馆'), at('cncricket', t.crickets > 4 ? 'You\'ve got the best cricket in the city' : 'Buy a cricket and let him fight', '秋声斋')].filter(Boolean); }
  step(dt) { this.crumbs(dt); if ((this.tt = (this.tt || 0) + dt) > 2) { this.tt = 0; const r = this.record?.(); if (r) { const g = { pot: 'pitch-pot', cricket: 'cricket fight', shadow: 'shadow play', tale: 'teahouse story' }[this.sport.on?.k]; if (g) this.walk.did(g); const t = this.tally(); for (const k in t) if (t[k]) r.most(k, t[k]); } } this.pots.practice(dt, this.room('cnpitch')); this.riddles.step(dt, this.room('cnriddle')); this.bugs.ambient(dt, this.room('cncricket')); this.shades.ambient(dt, this.room('cnshadow')); this.tales.ambient(dt, this.room('cnwater')); }
}

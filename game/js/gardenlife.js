// What there is to do in the garden's halls, and who asks you to do it.
import { money } from './ui.js';
import { Pots } from './pitchpot.js';
import { Crickets } from './cricket.js';
import { Shadows } from './shadow.js';
import { Riddles } from './riddles.js';

export class Gardens {
  constructor(c) { Object.assign(this, c); const A = this.sport; this.pots = new Pots(A); this.riddles = new Riddles({ S: this.S, ui: this.ui, snd: this.snd, scene: this.scene, walk: this.walk, world: this.world, pad: this.pad, ask: (...a) => A.ask(...a), say: (n, zh, l, f) => this.say(n, zh, l, f) }); this.bugs = new Crickets(A); this.shades = new Shadows(A, this.voices); Object.assign(A.more, { pot: this.pots, cricket: this.bugs, shadow: this.shades }); }
  /** a few lines from somebody, and then whatever comes next */
  say(n, zh, l, f) { const S = this.S; S.mode = 'talk'; this.world.frozen = true; document.body.classList.add('talking'); this.ui.talk(n, zh, l, () => { S.mode = 'ride'; this.world.frozen = false; document.body.classList.remove('talking'); f?.(); }, () => this.snd.tick()); }
  text(a) {
    if (a.R.key === 'cnriddle') return this.riddles.text(a); if (a.R.key === 'cncricket') return this.bugs.text(a); if (a.R.key === 'cnshadow') return this.shades.text(a);
    switch (a.R.key + ':' + a.id) { case 'cnpitch:throw': return 'Throw some arrows'; case 'cnpitch:main': return 'Talk to Mr. Bian'; } return null;
  }
  do(a) { const k = a.R.key; if (k === 'cnpitch') this.pots.ask(a.R); else if (k === 'cnriddle') this.riddles.do(a); else if (k === 'cncricket') this.bugs.do(a); else if (k === 'cnshadow') this.shades.do(a); }
  room(k) { return (this.rooms ||= {})[k] ||= this.inner.list.find(R => R.key === k); }
  step(dt) { this.pots.practice(dt, this.room('cnpitch')); this.riddles.step(dt, this.room('cnriddle')); this.bugs.ambient(dt, this.room('cncricket')); this.shades.ambient(dt, this.room('cnshadow')); }
}

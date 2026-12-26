// What there is to do in the garden's halls, and who asks you to do it.
import { money } from './ui.js';
import { Pots } from './pitchpot.js';

export class Gardens {
  constructor(c) { Object.assign(this, c); const A = this.sport; this.pots = new Pots(A); Object.assign(A.more, { pot: this.pots }); }
  text(a) {
    switch (a.R.key + ':' + a.id) { case 'cnpitch:throw': return 'Throw some arrows'; case 'cnpitch:main': return 'Talk to Mr. Bian'; } return null;
  }
  do(a) { const k = a.R.key; if (k === 'cnpitch') this.pots.ask(a.R); }
  room(k) { return (this.rooms ||= {})[k] ||= this.inner.list.find(R => R.key === k); }
  step(dt) { this.pots.practice(dt, this.room('cnpitch')); }
}

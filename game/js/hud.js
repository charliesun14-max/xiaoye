// What is on the screen while you play, and for how long. hud.css hides the small print unless the thing it belongs to is .fresh.
// Fresh means: it has just changed. The street sign, the note under a job and the second job come up for a few seconds and go away again.
const $ = i => document.getElementById(i);
const WATCH = [ // whose words are watched, who gets the mark, for how many ms
  [['stEn'], () => document.querySelector('#where .plate'), 3600],
  [['sDish', 'sStep', 'sNote'], () => $('slip'), 7000],
  [['quest'], () => $('quest'), 6500, e => e.querySelector('span')?.textContent],
  [['crew'], () => $('crO'), 6000, e => $('crO')?.textContent],
];
export class Hud {
  constructor() {
    this.t = new Map(); for (const [ids, who, ms, read] of WATCH) { let was = ''; const look = () => { const e = who(); if (!e) return; const now = ids.map(i => read ? read($(i)) : $(i).textContent).join('|'); if (now === was) return; was = now; this.fresh(e, ms); }; const o = new MutationObserver(look); for (const i of ids) if ($(i)) o.observe($(i), { childList: true, characterData: true, subtree: true }); }
    $('where').addEventListener('pointerdown', e => { if (e.target.closest('#crew .cm') && $('crO')) this.fresh($('crO'), 6000); }); // tap the name of whoever is with you for the order you can give
    $('where').addEventListener('pointerenter', () => this.fresh(document.querySelector('#where .plate'), 1800));
  }
  fresh(e, ms) { e.classList.add('fresh'); clearTimeout(this.t.get(e)); this.t.set(e, setTimeout(() => e.classList.remove('fresh'), ms)); }
  /** which marks the small map needs: what is calling you, your car, and whatever else is close by. The big map has everything */
  static marks(l, w) { const far = m => Math.hypot(m[0] - w.x, m[1] - w.z), must = l.filter(m => '!→?車'.includes(m[3])); return [...l.filter(m => !must.includes(m) && far(m) < 75).sort((a, b) => far(a) - far(b)).slice(0, 3), ...must]; }
}

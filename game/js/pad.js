// A controller. Every button becomes a key the rest of the game already knows, so nothing else has to ask about controllers.
// WORDS and MAP are the whole layout. Menus are walked with the stick or the cross: nearest button in that direction.
import { clamp } from './core.js';

const $ = id => document.getElementById(id);
const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, BACK = 8, START = 9, L3 = 10, R3 = 11, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const EXTRA = { [UP]: 'Tab', [DOWN]: 'KeyP', [LEFT]: 'KeyG', [RIGHT]: 'KeyT', [BACK]: 'KeyM', [START]: 'Escape', [R3]: 'KeyV' }, ARROWS = { [UP]: 'ArrowUp', [DOWN]: 'ArrowDown', [LEFT]: 'ArrowLeft', [RIGHT]: 'ArrowRight' };
const MAP = {
  foot: { [A]: 'Space', [B]: 'KeyC', [X]: 'KeyE', [Y]: 'KeyF', [LB]: 'KeyQ', [RB]: 'KeyR', [L3]: 'KeyH', ...EXTRA },
  ride: { [A]: 'Space', [B]: 'KeyH', [X]: 'KeyE', [Y]: 'KeyF', [LB]: 'KeyQ', [RB]: 'KeyR', ...EXTRA },
  air: { [A]: 'Space', [B]: 'KeyC', [X]: 'KeyE', [Y]: 'KeyF', [LB]: 'KeyQ', [RB]: 'KeyR', ...EXTRA },
  map: { [A]: 'KeyE', [B]: 'Escape', [Y]: 'KeyC', [LB]: 'Minus', [RB]: 'Equal', [BACK]: 'Escape', [START]: 'Escape', ...ARROWS },
  phone: { [A]: 'KeyE', [B]: 'Escape', [BACK]: 'Tab', [START]: 'Tab' },
  photo: { [A]: 'KeyE', [X]: 'KeyX', [Y]: 'KeyF', [B]: 'Escape', [LB]: 'Comma', [RB]: 'Period', [START]: 'Escape', ...ARROWS },
  game: { [A]: 'KeyE', [X]: 'KeyE', [Y]: 'F2', [B]: 'Escape', [LB]: 'BracketLeft', [RB]: 'BracketRight', [START]: 'Escape', ...ARROWS }, // F2: once more, on the score card. The brackets: another chip, in the casino
  sport: { [A]: 'KeyE', [X]: 'Space', [B]: 'KeyF', [Y]: 'Space', [LB]: 'KeyQ', [BACK]: 'Escape', [START]: 'Escape' },
  talk: { [A]: 'KeyE', [X]: 'KeyE', [B]: 'KeyE' }, sit: { [A]: 'KeyE', [B]: 'KeyE', [X]: 'KeyE', [START]: 'Escape' }, menu: { [B]: 'Escape', [START]: 'Escape' }, range: { [A]: 'KeyE', [X]: 'KeyR', [RB]: 'KeyR', [B]: 'KeyF', [START]: 'Escape' },
};
/** what's printed on the buttons */
const WORDS = { xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT'], ps: ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2'] }, MARKS = { xbox: ['A', 'X'], ps: ['✕', '□'] };
let KIND = 'xbox'; /** what's printed on button i of whichever controller this is */ export const named = i => WORDS[KIND][i];
/** what to say in place of the keys, longest first. {0} is the bottom button, {2} the left one, and so on */
const SAY = [['Hold W to swim, A and D to turn', 'Left stick to swim'], ['Lean with A and D', 'Lean with the left stick'], ['Left and right turn the wheel, forward and back work the engines', 'The left stick steers: sideways for the wheel, up and down for the engines'], ['press Space to go over', 'press {0} to go over'], ['so shoot. E or click', 'so shoot. {7} or {2}'], ['F to ride', '{3} to ride'], ['T: other jobs', 'Right on the cross: other jobs'], ['Q throws a bottle. C to stand up', '{4} throws a bottle. {1} to stand up'], ['C to crouch', '{1} to crouch'], ['press F to jump', 'press {3} to jump'], ['W to go, S to brake, A and D to steer', '{7} to go, {6} to brake, left stick to steer'], ['W to go, A and D to steer', '{7} to go, left stick to steer'], ['W for power, A and D to steer', '{7} for power, left stick to steer'], ['Space to climb, Shift or C to come down. W and S for forward and back, A and D to turn', '{0} to climb, {1} to come down. {7} and {6} for forward and back, left stick to turn'], ['W to walk, drag or arrows to look', 'Left stick to walk, right stick to look'], ['W to walk', 'Left stick to walk'], ['Shift to run, drag or arrow keys to look', 'Push the stick all the way to run, right stick to look'],
  ['Click, E or Enter to shoot', '{7} to shoot'], ['E or click to shoot', '{7} or {2} to shoot'], ['The mouse aims. Click or Enter to shoot', 'The right stick aims. {7} to shoot'], ['Click or E to hit', '{7} or {2} to hit'], ['E, E, then R', '{2}, {2}, then {5}'], ['E four times', '{2} four times'], ['Q with something', '{4} with something'], ['run at him, then E', 'run at him, then {2}'], ['Hold Shift, run', 'Run'], ['Space, then E right away', '{0}, then {2} right away'], ['R twice', '{5} twice'], ['his arm, then Q', 'his arm, then {4}'], ['E, click or tap to hit', '{7} or {2} to hit'], ['R or right click catches', '{5} catches'], ['Q grabs and throws', '{4} grabs and throws'], ['Space steps aside', '{0} steps aside'], ['C takes cover', '{1} takes cover'], ['C gets down, R reloads, Q changes gun. G puts it away', '{1} gets down, {5} reloads, {4} changes gun. Left on the cross puts it away'],
  ['W to dive, S to hold yourself up, A and D to turn. Space opens', 'Left stick to steer: up dives, down holds you up. {0} opens'], ['Space is the handbrake', '{0} is the handbrake'], ['F to get out, V to change the view', '{3} to get out, press the right stick to change the view'], ['Tab for your phone. On foot, G takes out your gun', 'Up on the cross for your phone. On foot, left on the cross takes out your gun'], ['F high up', '{3} high up'], ['F to get', '{3} to get'], ['press F to', 'press {3} to'], ['J opens side jobs, T switches', 'Right on the cross switches'], ['T switches', 'Right on the cross switches'], ['Drag or use the arrows', 'Use the right stick'], ['Drag to look', 'Use the right stick to look'], ['E to ', '{2} to '], ['press E or tap', 'press {0}'], ['Tap, or arrows and E', 'Use the cross and {0}'], ['arrows and E', 'the cross and {0}'], ['Hold E', 'Hold {0}'], [' E ', ' {0} ']];
export const GUIDE = [['Left stick', 'walk or steer. All the way to run'], ['Right stick', 'look round. Press it to change the view'], ['{7} and {6}', 'go and brake'], ['{7}, on foot', 'hit or shoot'], ['{0}', 'jump, roll or step aside. In a car, the handbrake. In a helicopter, up'], ['{1}', 'get down or block. In a car, the horn. In a helicopter, down'], ['{2}', 'talk, use things'], ['{3}', 'get in or out'], ['{4}', 'change gun, or grab and throw'], ['{5}', 'reload, or catch a punch. Otherwise the radio'], ['Cross up', 'phone'], ['Cross right', 'switch job'], ['Cross left', 'gun out or away'], ['Cross down', 'camera'], ['Left stick, pressed', 'wave down a taxi'], ['Back or Share', 'map'], ['Start', 'menu']];

/** a key by itself, on foot */
const ONE = { E: '{2}', R: '{5}', Q: '{4}', F: '{3}', C: '{1}', Space: '{0}', T: 'Right on the cross', G: 'Left on the cross' };
export class Pad {
  /** c: S inp ui walk rider chase brawl chaser atlas phone kegs opt */
  constructor(c) {
    Object.assign(this, c); this.on = false; this.b = {}; this.held = {}; this.rep = 0; this.ctx0 = ''; this.kind = 'xbox'; this.was = {}; const off = e => { if (e.isTrusted && this.on) this.active(false); }; addEventListener('keydown', off, true); addEventListener('pointerdown', off, true); let mx = 0; addEventListener('mousemove', e => { if (!this.on) { mx = 0; return; } if ((mx += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0)) > 60) off(e); });
    addEventListener('gamepadconnected', e => { this.name(e.gamepad); if (this.S.mode !== 'load') this.ui.toast('Controller', 'Connected. The buttons are listed in the menu, under Controls.', 5000); }); addEventListener('gamepaddisconnected', () => { this.drop(); this.active(false); if (this.S.mode === 'ride') this.gone?.(); });
  }
  name(g) { const id = g?.id || ''; /* Sony's own pads may only call themselves "Wireless Controller", but so does "Xbox Wireless Controller" */ this.kind = /054c|sony|dual(sense|shock)|playstation|^\s*wireless controller/i.test(id) && !/xbox|045e/i.test(id) ? 'ps' : 'xbox'; KIND = this.kind; const m = MARKS[this.kind]; document.body.style.setProperty('--pa', `'${m[0]}'`); document.body.style.setProperty('--px', `'${m[1]}'`); }
  active(on) { if (this.on === on) return; this.on = on; document.body.classList.toggle('pad', on); if (on) { this.inp.touch = false; document.body.classList.remove('touch'); } else this.drop(); }
  word(s) { return s.replace(/\{(\d)\}/g, (_, i) => WORDS[this.kind][i]); }
  /** a hint written for the keyboard, said for the controller */
  say(s) { if (ONE[s]) return this.word(ONE[s]); let t = ` ${s}`; for (const [a, b] of SAY) t = t.split(a).join(b); t = this.word(t).trim(); return t[0].toUpperCase() + t.slice(1); }
  get ctx() {
    const S = this.S, m = S.mode; if ($('shBig')) return 'menu'; if (this.atlas.on) return 'map'; if (this.phone.on) return 'phone'; if (m === 'ride') return S.foot ? 'foot' : this.rider.car?.q.med === 'air' ? 'air' : 'ride'; if (m === 'sit' && this.walk.seat?.fire) return 'range'; if (m === 'talk') return this.ui.opts ? 'menu' : 'talk'; return MAP[m] ? m : 'menu';
  }
  key(c, down) { const t = this.phone.on && document.activeElement || document.body; t.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: c, key: c === 'Escape' ? 'Escape' : c.replace(/^Key/, '').toLowerCase(), bubbles: true, cancelable: true })); }
  press(c) { if (this.held[c]) return; this.held[c] = 1; this.key(c, 1); }
  let(c) { if (!this.held[c]) return; delete this.held[c]; this.key(c, 0); }
  drop() { for (const c in this.held) this.let(c); }
  /** every frame, before anything reads the keys */
  step(dt) {
    const g = navigator.getGamepads?.() || [], p = [...g].find(q => q && q.connected); if (!p) { if (this.on) this.active(false); return; } this.gp = p; const ax = p.axes, D = {}; p.buttons.forEach((q, i) => { D[i] = q.pressed || q.value > .5; }); if (!this.on) { if (!p.buttons.some(q => q.pressed) && Math.max(...ax.slice(0, 4).map(Math.abs)) < .5) return; this.name(p); this.active(true); this.b = D; for (const i in D) if (D[i]) this.b[i] = 2; }
    const c = this.ctx, M = MAP[c], S = this.S; if (c !== this.ctx0) { this.drop(); this.ctx0 = c; for (const i in D) if (D[i]) this.b[i] = 2; if (c === 'menu') this.first(); }
    for (const i in D) { const was = this.b[i]; if (D[i] && !was) { this.b[i] = 1; if (M[i]) this.press(M[i]); else if (c === 'menu' && +i === A) this.click(); else if (c === 'menu' && (+i === LB || +i === RB)) this.tab(+i === RB ? 1 : -1); if (this.ctx !== c) return; } else if (!D[i] && was) { this.b[i] = 0; if (M[i]) this.let(M[i]); } }
    if (c === 'photo') { const v = (p.buttons[7]?.value || 0) - (p.buttons[6]?.value || 0); if (Math.abs(v) > .08) this.photo.wheel(-v * dt * 900); }
    // the stick as arrows
    if (['menu', 'phone', 'map', 'game'].includes(c)) { const x = ax[0] || 0, y = ax[1] || 0, n = i => D[i] && this.b[i] !== 2, d = { ArrowLeft: x < -.5 || n(LEFT), ArrowRight: x > .5 || n(RIGHT), ArrowUp: y < -.5 || n(UP), ArrowDown: y > .5 || n(DOWN) };
      if (c === 'menu' || c === 'phone') { const k = Object.keys(d).find(q => d[q]); if (!k) this.rep = 0; else if (this.go !== k || !this.rep) { this.rep = .38; this.go = k; this.move(k, c); } else if ((this.rep -= dt) <= 0) { this.rep = .13; this.move(k, c); } } else for (const k in d) d[k] ? this.press(k) : this.let(k); }
    // looking round
    const [X1, Y1] = this.look(ax); if (X1 || Y1) { if (c === 'ride' || c === 'air') this.chase.drag(X1 * 520 * dt, Y1 * 420 * dt); else if (c === 'sit') this.walk.dragSeat(-X1 * 420 * dt, -Y1 * 340 * dt); } this.feel(dt);
  }
  look(a) { const f = v => { const n = Math.abs(v || 0); return n < .14 ? 0 : Math.sign(v) * ((n - .14) / .86) ** 1.5; }, k = this.opt.look ?? 1; return [f(a[2]) * k, f(a[3]) * k * (this.opt.flip ? -1 : 1)]; }
  // ================= shaking =================
  rumble(a, b, ms) { const t = performance.now(); if (!this.on || this.opt.rumble === false || t < (this.rt || 0) && a < .7) return; this.rt = t + Math.max(90, ms * .6); /* never a queue of them */ try { this.gp?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp(a, 0, 1), weakMagnitude: clamp(b, 0, 1) })?.catch?.(() => {}); } catch { /* it doesn't shake */ } }
  feel() { const w = this.was, r = this.rider, b = this.brawl, C = this.chaser, k = this.kegs, now = { sh: r.shake || 0, cd: Math.max(b.armed || b.on ? b.cd || 0 : 0, C.on ? C.cd || 0 : 0), hp: b.on ? b.hp : C.on ? C.hp : 99, bo: k.shk || 0 }; if (now.bo > (w.bo || 0) + .1) this.rumble(1, 1, 420); else if (now.hp < w.hp && w.hp < 99) this.rumble(.8, .5, 220); else if (now.sh > (w.sh || 0) + .12) this.rumble(now.sh, now.sh * .6, 160); else if (now.cd > (w.cd || 0) + .05) this.rumble(.25, .55, 80); this.was = now; }
  // ================= menus =================
  root() { return [...document.querySelectorAll('#shBig,.panel:not(.off),#talk:not(.off),#title:not(.off)')].filter(q => q.getClientRects().length).sort((a, b) => (+getComputedStyle(b).zIndex || 0) - (+getComputedStyle(a).zIndex || 0))[0]; }
  all() { return [...this.root()?.querySelectorAll('button:not([disabled]),select,input,a[href],summary') || []].filter(q => { const r = q.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(q).visibility !== 'hidden'; }); }
  first() { const L = this.all(); if (L.includes(document.activeElement)) return; (L.find(q => q.classList.contains('go')) || L[0])?.focus({ preventScroll: true }); }
  tab(d) { const L = this.all().filter(q => q.closest('.tabs')), i = L.findIndex(q => q.getAttribute('aria-pressed') === 'true' || q.classList.contains('on')); if (L.length) { const q = L[(Math.max(0, i) + d + L.length) % L.length]; q.click(); q.focus(); } }
  move(k, c) {
    if (c === 'phone') { this.key(k, 1); this.key(k, 0); return; } const L = this.all(), a = document.activeElement, i = L.indexOf(a); if (i < 0) { this.first(); return; } const dx = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0, dy = k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? -1 : 0;
    if (dx && a.type === 'range') { const st = (+a.max - +a.min) / 14; a.value = +a.value + dx * Math.max(+a.step || 0, st); a.dispatchEvent(new Event('input', { bubbles: true })); return; } if (dx && a.tagName === 'SELECT') { a.selectedIndex = clamp(a.selectedIndex + dx, 0, a.options.length - 1); a.dispatchEvent(new Event('change', { bubbles: true })); return; }
    const m = q => { const r = q.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width / 2, r.height / 2]; }, [x, y, w, h] = m(a); let b = null, bs = 1e9; for (const q of L) { if (q === a) continue; const [u, v, w1, h1] = m(q), X1 = dx ? (u - x) * dx : Math.max(0, Math.abs(u - x) - w - w1), Y1 = dy ? (v - y) * dy : Math.max(0, Math.abs(v - y) - h - h1), on = dx ? X1 : Y1, off = dx ? Y1 : X1; if (on < 6) continue; const s = on + off * 2.6 + (dx ? 0 : Math.abs(u - x) * .02); if (s < bs) { bs = s; b = q; } } if (b) { b.focus({ preventScroll: true }); b.scrollIntoView?.({ block: 'nearest' }); }
  }
  click() { const a = document.activeElement; if (!this.all().includes(a)) { this.first(); return; } if (a.tagName === 'SELECT') { a.selectedIndex = (a.selectedIndex + 1) % a.options.length; a.dispatchEvent(new Event('change', { bubbles: true })); } else if (a.type !== 'range') a.click(); }
}

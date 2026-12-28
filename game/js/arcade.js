// Runs one small game at a time in the dialog: input, the clock, and the score card at the end.
import { GAMES } from './games.js';
import { HIGH } from './games4.js';
import { how, hand } from './hows.js';
import { named } from './pad.js';
import { price } from './where.js';
import { W, H, NE, text, wrap, rect, neonBox, ease, back, near } from './draw2d.js';

const FWD = new Set(['KeyA', 'KeyS', 'KeyK', 'KeyL', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Digit1', 'Digit2', 'Digit3']); // main.js already passes these on
const HOLD = ['KeyE', 'Space', 'Enter'], BEST = 'xiaoye-best';
const read = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const calm = () => read('xiaoye-1').opt?.calm ?? matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * ctx: pay, win, tone, noise, shutter, done.
 * A game is given C, which is ctx plus:
 *   keys        what is held down          px, py   where the pointer is, or null until one is used
 *   down        the pointer is pressed     held()   E, Space or the pointer is down
 *   ax(), ay()  -1, 0 or 1 from the arrows or WASD      calm   the player asked for less motion
 *   msg(text)   the line under the picture              end(text, prize, fx, { score, stars, unit })
 */
export class Arcade {
  constructor($, ctx) {
    this.$ = $; this.ctx = ctx; this.cv = $('gCv'); this.g = this.cv.getContext('2d'); this.id = null;
    const at = e => { const b = this.cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
    const C = this.C = { ...ctx, px: null, py: null, down: false, keys: {}, msg: t => { $('gMsg').textContent = t; }, end: (t, prize = 0, fx, res) => this.finish(t, prize, fx, res) };
    C.held = () => C.down || HOLD.some(k => C.keys[k]);
    C.ax = () => (C.keys.ArrowRight || C.keys.KeyD ? 1 : 0) - (C.keys.ArrowLeft || C.keys.KeyA ? 1 : 0);
    C.ay = () => (C.keys.ArrowDown || C.keys.KeyS ? 1 : 0) - (C.keys.ArrowUp || C.keys.KeyW ? 1 : 0);
    const up = () => { if (C.down) { C.down = false; this.release(); } };
    this.cv.addEventListener('pointerdown', e => { [C.px, C.py] = at(e); C.down = true; try { this.cv.setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ } this.press(C.px, C.py); });
    this.cv.addEventListener('pointermove', e => { [C.px, C.py] = at(e); });
    this.cv.addEventListener('pointerup', up); this.cv.addEventListener('pointercancel', up);
    addEventListener('keydown', e => { if (!this.id || e.repeat || e.timeStamp <= this.at0) return; C.keys[e.code] = 1; if (/^(Arrow|Key[WASD])/.test(e.code)) C.px = C.py = null; if (!FWD.has(e.code) && !HOLD.includes(e.code)) this.key(e.code); });
    addEventListener('keyup', e => { if (!C.keys[e.code]) return; C.keys[e.code] = 0; if (this.id && HOLD.includes(e.code)) this.release(); });
    addEventListener('blur', () => { C.keys = {}; up(); });
  }
  open(id) {
    const G = GAMES[id], C = this.C, $ = this.$; if (!G) return;
    this.id = id; this.G = G; this.at0 = performance.now(); this.over = 0; this.card = null; C.keys = {}; C.px = C.py = null; C.down = false; C.calm = calm();
    this.s = G.start(C); this.s.calm = C.calm;
    $('gName').textContent = G.name; this.hand(1); $('gMsg').textContent = ''; $('gClose').textContent = 'Leave'; $('game').classList.remove('off');
    this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.globalAlpha = 1; document.activeElement?.blur?.(); this.step(.001);
  }
  press(x, y) {
    if (!this.id) return;
    if (this.over) { if (this.card?.t > .5 && x != null && Math.abs(x - W / 2) < 150 && Math.abs(y - 448) < 38) this.again(); return; }
    this.G.press?.(this.s, this.C, x, y);
  }
  /** the instructions are for whatever you're playing with, and change if you pick up something else */
  hand(now) { const w = hand(); if (w === this.hw && !now) return; this.hw = w; this.$('gHow').textContent = how(this.id, this.G, w); }
  release() { if (this.id && !this.over) this.G.release?.(this.s, this.C); }
  key(k) { if (!this.id) return; if (!this.over) this.G.key?.(this.s, k, this.C); else if ((k === 'KeyA' || k === 'F2') && this.card?.t > .5) this.again(); }
  step(dt) { if (!this.id) return; this.hand(); if (this.over) { const o = this.ot; this.ot += dt; if (o < .9 && this.ot >= .9) this.$('gClose').focus({ preventScroll: true }); /* not before: whoever's still pressing buttons would close it unread */ this.result(dt); return; } this.s.dt = dt; this.G.step(dt, this.s, this.C, this.g); }
  close() { if (this.id && !this.over) this.G.leave?.(this.s, this.C); this.id = null; this.$('game').classList.add('off'); }
  again() {
    const p = (this.G.cost || 0) * (this.G.high ? HIGH.x : 1);
    if (p && !this.ctx.pay(p)) { this.$('gMsg').textContent = `Another go is ${price(p)}. Deliver something first.`; return; }
    this.open(this.id);
  }
  finish(t, prize, fx, res) {
    if (this.over) return; this.over = 1; this.ot = 0; prize = Math.round(prize);
    this.$('gMsg').textContent = t + (prize ? `  You win ${price(prize)}.` : ''); this.ctx.done(this.id, prize, fx);
    this.$('gClose').textContent = 'Done'; if (!res) return;
    const b = read(BEST), was = b[this.id], fresh = was === undefined || res.score > was;
    if (fresh) { b[this.id] = res.score; try { localStorage.setItem(BEST, JSON.stringify(b)); } catch { /* private window */ } }
    const q = document.createElement('canvas'); q.width = W; q.height = H; q.getContext('2d').drawImage(this.cv, 0, 0);
    this.card = { ...res, text: t, t: 0, back: q, best: b[this.id], fresh: fresh && was !== undefined, n: 0 };
  }
  /** the end of a round: the last picture goes dark and the score comes up over it */
  result(dt) {
    const c = this.card, g = this.g; if (!c) return; c.t += dt;
    const k = this.C.calm ? 1 : ease(c.t * 2.6);
    g.globalAlpha = 1; g.drawImage(c.back, 0, 0); rect(g, `rgba(6,4,16,${.72 * k})`, 0, 0, W, H);
    g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 60);
    rect(g, 'rgba(16,12,34,.94)', 230, 84, 500, 412, 26); neonBox(g, c.stars ? NE.ye : NE.vi, 230, 84, 500, 412, 26, 4);
    for (let i = 0; i < 3; i++) {
      const x = 380 + i * 100, y = i === 1 ? 142 : 152, q = back((c.t - .3 - i * .2) * 3);
      text(g, '★', x, y, 74, 'rgba(255,255,255,.13)'); if (i < c.stars && q > 0) text(g, '★', x, y, 74 * q, NE.ye);
    }
    c.n = near(c.n, c.score, 7, dt); text(g, `${Math.round(c.n)}${c.unit || ''}`, W / 2, 228, 62);
    text(g, c.fresh ? 'Your best yet' : `Best ${c.best}${c.unit || ''}`, W / 2, 278, 22, c.fresh ? NE.gn : 'rgba(255,246,226,.7)', 'center', 700);
    wrap(g, c.text, W / 2, 322, 23, 430);
    rect(g, NE.mg, W / 2 - 140, 418, 280, 60, 16); text(g, this.G.cost ? `Again, ${price(this.G.cost * (this.G.high ? HIGH.x : 1))}` : 'Again', W / 2 - 14, 449, 27, '#1a0614');
    if (this.hw !== 'touch') { const q = this.hw === 'pad' ? named(3) : 'A', w = q.length > 1 ? 66 : 30; rect(g, 'rgba(26,6,20,.8)', W / 2 + 126 - w, 434, w, 30, 7); text(g, q, W / 2 + 126 - w / 2, 450, w > 30 ? 14 : 19, '#fff'); }
    g.restore(); g.globalAlpha = 1;
  }
}

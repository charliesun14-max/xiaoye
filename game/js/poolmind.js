// The rules of eight-ball and nine-ball, and how somebody decides what to hit. Only numbers: tools/pool.mjs plays whole matches with it.
import { BR, HX, HZ, HOLES, MOUTH, HEAD, Table, aim } from './poolplan.js';
const { hypot, atan2, sin, cos, abs, min, max, PI, random } = Math, D = BR * 2;
const gauss = (r = random) => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * 1.41; };
/** is the way from one place to another free for a ball? but: balls that don't count */
export function clear(T, x0, z0, x1, z1, but, r = D * .985) { const ex = x1 - x0, ez = z1 - z0, l = ex * ex + ez * ez; for (const b of T.B) { if (!b.on || but.includes(b.n)) continue; const t = max(0, min(1, ((b.x - x0) * ex + (b.z - z0) * ez) / l)); if (hypot(b.x - x0 - ex * t, b.z - z0 - ez * t) < r) return false; } return true; }

export class Match {
  /** kind 8 or 9. first: who breaks, 0 or 1 */
  constructor(kind, first = 0) { this.kind = kind; this.turn = first; this.own = [null, null]; this.open = 1; this.brk = 1; this.hand = 1; this.over = 0; this.win = -1; this.fouls = [0, 0]; this.runs = [0, 0]; this.run = 0; }
  /** which balls this player may hit first */
  legal(T, who = this.turn) {
    const L = T.B.filter(b => b.on && b.n); if (this.kind === 9) { const m = min(...L.map(b => b.n)); return L.filter(b => b.n === m).map(b => b.n); }
    const g = this.own[who]; if (!g) return L.filter(b => b.n !== 8).map(b => b.n); const q = L.filter(b => g === 's' ? b.n < 8 : b.n > 8).map(b => b.n); return q.length ? q : [8];
  }
  /** before the shot: what counts */
  aimed(T) { this.may = this.legal(T); this.left0 = T.B.filter(b => b.on && b.n).length; }
  /** after everything's stopped. Says what happened: {foul, why, down, again, over, win} */
  after(T) {
    const me = this.turn, you = 1 - me, down = T.down.filter(n => n), scr = T.down.includes(0), r = { down, brk: this.brk, me }; let why = scr ? 'scratch' : T.first < 0 ? 'nothing' : !this.may.includes(T.first) && !(this.kind === 8 && this.open && this.brk) ? 'wrong' : !down.length && !T.after ? 'rail' : ''; r.first = T.first; let again = !why && down.length > 0;
    if (this.kind === 9) { if (down.includes(9)) { if (!why) { r.over = 1; r.win = me; } else { T.spot(9); r.spot = 9; } } }
    else {
      if (down.includes(8)) { if (this.brk) { T.spot(8); r.spot = 8; again = !why && (down.length > 1); } else { r.over = 1; r.win = !why && this.may.length === 1 && this.may[0] === 8 ? me : you; r.early = r.win === you && !why; } }
      if (this.open && !this.brk && !why) { const f = down.find(n => n !== 8); if (f) { this.own[me] = f < 8 ? 's' : 't'; this.own[you] = f < 8 ? 't' : 's'; this.open = 0; r.got = this.own[me]; } }
      if (!this.open && again && !r.got) again = down.some(n => n !== 8 && (n < 8) === (this.own[me] === 's'));
    }
    r.foul = why ? 1 : 0; r.why = why; if (r.foul) this.fouls[me]++; const n = why ? 0 : down.length; this.run = again || r.over ? this.run + n : 0; this.runs[me] = max(this.runs[me], this.run || n); this.brk = 0; this.hand = 0;
    if (r.over) { this.over = 1; this.win = r.win; } else if (!again) { this.turn = you; this.run = 0; this.hand = r.foul ? 1 : 0; } r.again = again && !r.over ? 1 : 0; r.hand = this.hand; if (this.hand) { const c = T.ball(0); c.on = 0; c.hole = -1; c.still(); } return r;
  }
}

/** straight pots: which ball, which hole, which way to hit, how hard it is (0 easy, 1 about as hard as it gets) */
export function pots(T, may, c = T.ball(0)) {
  const L = []; for (const n of may) { const b = T.ball(n); if (!b?.on) continue; for (let i = 0; i < 6; i++) {
    const [mx, mz] = MOUTH[i], dx = mx - b.x, dz = mz - b.z, d2 = hypot(dx, dz), ux = dx / d2, uz = dz / d2, side = i === 1 || i === 4, into = side ? abs(uz) : 1; if (side && into < .62) continue; const gx = b.x - ux * D, gz = b.z - uz * D; if (abs(gx) > HX - BR * .9 || abs(gz) > HZ - BR * .9) continue; const cx = gx - c.x, cz = gz - c.z, d1 = hypot(cx, cz); if (d1 < .001) continue; const cu = (cx * ux + cz * uz) / d1; if (cu < .24) continue;
    if (!clear(T, b.x, b.z, mx - ux * .02, mz - uz * .02, [n, 0]) || !clear(T, c.x, c.z, gx, gz, [n, 0])) continue; const hard = min(1, (.10 + .2 * d1 + .3 * d2) * (.45 + .55 / cu) / (side ? .55 + .5 * into : 1.15) * .72); L.push({ n, hole: i, h: atan2(cx, cz), cut: Math.acos(min(1, cu)), d1, d2, hard }); } } return L.sort((a, b) => a.hard - b.hard);
}
/** how good the table looks for whoever's next: 1 is a hanger */
export const sight = (T, may) => { const L = pots(T, may); return L.length ? 1 - L[0].hard + min(.12, (L.length - 1) * .03) : 0; };

/** what to do. A generator: run it a little at a time. skill 0 to 1. Gives back {h, v, a, b, n, hole, kind} */
export function* think(T, M, skill) {
  const c = T.ball(0), may = M.legal(T); if (M.brk) { const k = T.B.filter(b => b.n).reduce((a, b) => b.x < a.x ? b : a); return { h: atan2(k.x - c.x, k.z - c.z), v: 8.8 + 2 * skill, a: 0, b: .05, kind: 'break', n: k.n }; }
  const P = pots(T, may).slice(0, 3 + Math.round(skill * 5)); let best = null; const deep = skill > .55, SP = deep ? [-.3, .12, .42] : [.1];
  for (const p of P) { const v0 = min(5.5, 1.05 + (p.d1 + p.d2 * 1.5 / max(.3, cos(p.cut))) * .72); let h = null; for (const o of [0, .12, -.12, .26, -.26, .45, -.45]) { const q = p.h + o * PI / 180, U = T.copy(); U.strike(q, v0, 0, .1); U.run(); yield; if (U.down.includes(p.n)) { h = q; break; } } if (h === null) continue;
    for (const b of SP) for (const f of deep ? [.85, 1.12, 1.6] : [1]) { const U = T.copy(), v = min(6, v0 * f); U.strike(h, v, 0, b); U.run(); yield; if (!U.down.includes(p.n) || U.down.includes(0) || !may.includes(U.first)) continue; const bad = U.down.includes(8) && M.kind === 8 && may[0] !== 8; if (bad) continue; const won = M.kind === 9 ? U.down.includes(9) : may[0] === 8; const N = Object.assign(new Match(M.kind), { own: M.own, open: M.open }); if (M.kind === 8 && M.open) { N.own = [p.n < 8 ? 's' : 't', null]; N.open = 0; } const next = won ? 1.4 : U.B.some(q => q.on && q.n) ? sight(U, N.legal(U, M.kind === 8 && M.open ? 0 : M.turn)) : 1; const s = (1 - p.hard) * 1.25 + next * (.25 + skill * .6) - (f > 1.3 ? .05 : 0) - abs(b) * .04; if (!best || s > best.s) best = { s, h, v, a: 0, b, n: p.n, hole: p.hole, kind: 'pot', hard: p.hard }; } }
  if (best && best.s > .28 + skill * .1) return best;
  // nothing to pot, or nothing worth it: touch a ball that counts, send something to a cushion, and leave as little as possible
  let safe = null; const him = Object.assign(new Match(M.kind), { own: M.own, open: M.open }); for (const n of may) { const b = T.ball(n), h0 = atan2(b.x - c.x, b.z - c.z), w = Math.asin(min(1, D / max(D, hypot(b.x - c.x, b.z - c.z)))); for (const o of [-.85, -.5, 0, .5, .85]) for (const v of [1.1, 2.1]) { const h = h0 + o * w; if (aim(T, h).ball !== b) continue; const U = T.copy(); U.strike(h, v, 0, 0); U.run(); yield; const foul = U.down.includes(0) || !U.after && !U.down.length; if (M.kind === 8 && U.down.includes(8) && may[0] !== 8) continue; const s = (foul ? -2 : 0) - (U.down.length && !foul ? 0 : sight(U, him.legal(U, 1 - M.turn))) * (.3 + skill); if (!safe || s > safe.s) safe = { s, h, v, a: 0, b: 0, n, kind: 'safe' }; } }
  // it can't be hit straight: off one cushion
  if (!safe) for (let i = 0; i < 90; i++) { const h = i * PI / 45 + .013, U = T.copy(); U.strike(h, 2.6, 0, .2); U.run(); yield; const s = (may.includes(U.first) ? 1 : 0) - (U.down.includes(0) ? .6 : 0) - (U.after ? 0 : .3) + random() * .05; if (!safe || s > safe.s) safe = { s, h, v: 2.6, a: 0, b: .2, n: may[0], kind: 'kick' }; }
  return best && (!safe || safe.s < -.9) ? best : safe || best || { h: random() * 6, v: 2, a: 0, b: 0, n: may[0], kind: 'kick' };
}
/** where to put the cue ball when it's in your hand */
export function place(T, M, skill) { if (M.brk) return [HEAD - .06, (random() - .5) * .3]; const may = M.legal(T); let best = null; for (const n of may) { const b = T.ball(n); for (let i = 0; i < 6; i++) { const [mx, mz] = MOUTH[i], d = hypot(mx - b.x, mz - b.z), a = atan2(mx - b.x, mz - b.z); for (const o of [0, .22, -.22]) for (const r of [.3, .5, .75]) { const x = b.x - sin(a + o) * r, z = b.z - cos(a + o) * r; if (!T.room(x, z)) continue; const q = pots(T, [n], { x, z })[0]; if (!q) continue; const s = 1 - q.hard + (random() - .5) * (1 - skill) * .4; if (!best || s > best.s) best = { s, x, z }; } void d; } } if (best) return [best.x, best.z]; for (let i = 0; i < 200; i++) { const x = (random() * 2 - 1) * 1.1, z = (random() * 2 - 1) * .5; if (T.room(x, z)) return [x, z]; } return [0, 0]; }
/** nobody's hand is perfect. er: how far off, in degrees */
export const shake = (s, er) => ({ ...s, h: s.h + gauss() * er * PI / 180 * (s.kind === 'break' ? .5 : 1), v: s.v * (1 + gauss() * min(.09, er * .08)) });
export { HOLES };

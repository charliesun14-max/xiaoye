// The board game the old men play in the park, with its real rules: xiangqi in Taipei and Shanghai, janggi in Seoul. No pictures in here, only the rules and somebody to play against.
// The board is 90 squares, x from 0 to 8 and y from 0 to 9. You are side 1 at the bottom (y 7 to 9). A piece is its letter's number times its side: K A E H R C P.
export const K = 1, A = 2, E = 3, H = 4, R = 5, C = 6, P = 7, NAME = ['', 'General', 'Guard', 'Elephant', 'Horse', 'Chariot', 'Cannon', 'Soldier'];
const at = (x, y) => y * 9 + x, on = (x, y) => x >= 0 && x < 9 && y >= 0 && y < 10, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], X4 = [[1, 1], [1, -1], [-1, 1], [-1, -1]], pal = (x, y) => x > 2 && x < 6 && (y < 3 || y > 6), home = (y, s) => s > 0 ? y > 6 : y < 3;
/** on a palace's cross: the middle and the four corners */
const cross = (x, y) => pal(x, y) && (x === 4 ? y === 1 || y === 8 : y !== 1 && y !== 8);
const WORTH = [0, 6000, 20, 20, 42, 95, 47, 11], WORTHJ = [0, 6000, 30, 30, 50, 130, 70, 20];

export class Board {
  constructor(jang = 0) { this.j = jang ? 1 : 0; this.b = new Int8Array(90); this.w = jang ? WORTHJ : WORTH; const B = this.b, back = [R, H, E, A, 0, A, E, H, R]; for (let x = 0; x < 9; x++) { B[at(x, 0)] = -back[x]; B[at(x, 9)] = back[x]; } B[at(4, jang ? 1 : 0)] = -K; B[at(4, jang ? 8 : 9)] = K; for (const x of [1, 7]) { B[at(x, 2)] = -C; B[at(x, 7)] = C; } for (const x of [0, 2, 4, 6, 8]) { B[at(x, 3)] = -P; B[at(x, 6)] = P; } }
  copy() { const n = Object.create(Board.prototype); n.j = this.j; n.w = this.w; n.b = this.b.slice(); return n; }
  /** every move a piece can make by its own rules, without asking what happens to the general */
  reach(i, out) {
    const B = this.b, v = B[i], s = v > 0 ? 1 : -1, k = v * s, x = i % 9, y = i / 9 | 0, j = this.j, go = (X, Y) => { if (!on(X, Y)) return 0; const q = B[at(X, Y)]; if (q * s > 0) return 0; out.push(i * 90 + at(X, Y)); return q ? 0 : 1; };
    if (k === K || k === A) { if (j || k === K) for (const [a, b] of D4) if (pal(x + a, y + b) && home(y + b, s)) go(x + a, y + b); if (k === A && !j || j && cross(x, y)) for (const [a, b] of X4) if (pal(x + a, y + b) && home(y + b, s) && cross(x + a, y + b)) go(x + a, y + b); }
    else if (k === E) { if (!j) { for (const [a, b] of X4) { const Y = y + b * 2; if (on(x + a * 2, Y) && (s > 0 ? Y > 4 : Y < 5) && !B[at(x + a, y + b)]) go(x + a * 2, Y); } } else for (const [a, b] of D4) { if (!on(x + a, y + b) || B[at(x + a, y + b)]) continue; for (const t of [-1, 1]) { const p = a || t, q = b || t, X = x + a + p, Y = y + b + q; if (on(X, Y) && !B[at(X, Y)]) go(X + p, Y + q); } } }
    else if (k === H) for (const [a, b] of D4) { if (!on(x + a, y + b) || B[at(x + a, y + b)]) continue; for (const t of [-1, 1]) go(x + a + (a || t), y + b + (b || t)); }
    else if (k === R) { for (const [a, b] of D4) for (let n = 1; go(x + a * n, y + b * n); n++); if (j && cross(x, y)) for (const [a, b] of X4) for (let n = 1; n < 3 && pal(x + a * n, y + b * n) && cross(x + a * n, y + b * n) && Math.abs(y + b * n - y) < 3 && go(x + a * n, y + b * n); n++); }
    else if (k === C) { const line = (a, b, ok) => { let over = 0; for (let n = 1; on(x + a * n, y + b * n) && ok(x + a * n, y + b * n); n++) { const q = B[at(x + a * n, y + b * n)]; if (!over) { if (q) { if (j && Math.abs(q) === C) return; over = 1; } else if (!j) go(x + a * n, y + b * n); } else if (q) { if (q * s < 0 && !(j && Math.abs(q) === C)) go(x + a * n, y + b * n); return; } else if (j) go(x + a * n, y + b * n); } }; for (const [a, b] of D4) line(a, b, () => 1); if (j && cross(x, y) && x !== 4) for (const [a, b] of X4) line(a, b, (X, Y) => cross(X, Y)); }
    else if (k === P) { go(x, y - s); if (j || (s > 0 ? y < 5 : y > 4)) { go(x - 1, y); go(x + 1, y); } if (j && cross(x, y)) for (const a of [-1, 1]) if (cross(x + a, y - s)) go(x + a, y - s); }
    return out;
  }
  king(s) { const B = this.b; for (let i = 0; i < 90; i++) if (B[i] === K * s) return i; return -1; }
  /** the two generals look at each other down an empty file */
  facing() { const a = this.king(1), b = this.king(-1); if (a < 0 || b < 0 || a % 9 !== b % 9) return false; for (let i = b + 9; i < a; i += 9) if (this.b[i]) return false; return true; }
  /** is side s's general under attack? */
  check(s) { const k = this.king(s), l = []; if (k < 0) return true; for (let i = 0; i < 90; i++) if (this.b[i] * s < 0) { l.length = 0; this.reach(i, l); for (const m of l) if (m % 90 === k) return true; } return false; }
  play(m) { const f = m / 90 | 0, t = m % 90, q = this.b[t]; this.b[t] = this.b[f]; this.b[f] = 0; return q; }
  undo(m, q) { const f = m / 90 | 0, t = m % 90; this.b[f] = this.b[t]; this.b[t] = q; }
  /** what side s may really do */
  legal(s, i = -1) { const l = []; for (let k = 0; k < 90; k++) if (this.b[k] * s > 0 && (i < 0 || i === k)) this.reach(k, l); return l.filter(m => { const q = this.play(m), ok = !this.facing() && !this.check(s); this.undo(m, q); return ok; }); }
  /** how good it looks for side 1 */
  value() { const B = this.b, W = this.w; let v = 0; for (let i = 0; i < 90; i++) { const q = B[i]; if (!q) continue; const s = q > 0 ? 1 : -1, k = q * s, y = s > 0 ? 9 - (i / 9 | 0) : i / 9 | 0, c = 4 - Math.abs(i % 9 - 4); let e = W[k]; if (k === P) e += y > 4 ? y < 9 ? 8 + c * 2 : 2 : y - 3; else if (k === H) e += c + Math.min(y, 7) * .9; else if (k === R) e += c * .8 + (y > 3 ? 3 : 0); else if (k === C) e += c * 1.2; else if (k === K) e -= y * 4; else if (k === A) e += c === 4 ? 2 : 0; v += e * s; } return v; }
  /** look n moves ahead for side s */
  deep(s, n, a, b) {
    if (this.king(s) < 0) return -9000 - n; if (n <= 0) return this.value() * s; const l = []; for (let k = 0; k < 90; k++) if (this.b[k] * s > 0) this.reach(k, l); const B = this.b, W = this.w; l.sort((p, q) => W[Math.abs(B[q % 90])] - W[Math.abs(B[p % 90])]); let best = -1e5;
    for (const m of l) { const q = this.play(m); let v; if (Math.abs(q) === K) v = 9000 + n; else if (this.facing()) v = -9000 - n; else v = -this.deep(-s, n - 1, -b, -Math.max(a, best)); this.undo(m, q); if (v > best) best = v; if (best >= b) break; } return best;
  }
}
/** somebody who thinks for a moment: call step() until it gives you a move. n: how far ahead, wild: how often they miss something, seen: positions that came up before */
export function thinker(B, s, n, wild = 0, seen) {
  const l = B.legal(s), W = B.w; l.sort((p, q) => W[Math.abs(B.b[q % 90])] - W[Math.abs(B.b[p % 90])]); let i = 0, best = null, bv = -1e6, top = -1e6; if (!l.length) return () => 0;
  return () => { if (i < l.length) { const m = l[i++], q = B.play(m); let v = -B.deep(-s, n - 1, -1e5, -top + 26); if (seen) v -= 25 * (seen.get(B.b.join()) || 0); B.undo(m, q); top = Math.max(top, v); v += (Math.random() - .5) * (2 + wild * 40); if (v > bv) { bv = v; best = m; } return null; } return best; };
}
/** a game that has been going on for a while, and is still about even */
export function midway(j, tries = 40) { let best = null, bd = 1e9; for (let t = 0; t < tries; t++) { const B = new Board(j); let s = 1, ok = 1; for (let p = 0; p < 32 && ok; p++) { const f = thinker(B, s, 1, .5); let m; while ((m = f()) === null); if (!m) ok = 0; else B.play(m); s = -s; } if (!ok || !B.legal(1).length || B.check(1)) continue; if (Math.abs(B.deep(1, 3, -1e5, 1e5)) > 45 || !B.legal(-1).length) continue; const d = Math.abs(B.value() - 6), left = B.b.reduce((a, q) => a + (q ? 1 : 0), 0); if (d + left * 1.5 < bd) { bd = d + left * 1.5; best = B; } if (d < 25) break; } return best || new Board(j); }

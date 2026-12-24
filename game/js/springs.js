// A body on springs: anything with wheels, or afloat, rocks when it is hit.
import { clamp } from './core.js';

/** a push (lx to its left side, lz forward, in its own directions) and the body rolls and pitches on its springs */
export const jolt = (o, lx, lz, k = .09) => { o.vr = clamp((o.vr || 0) + lx * k, -1.7, 1.7); o.vp = clamp((o.vp || 0) - lz * k, -1.3, 1.3); };
export const settle = (o, dt) => {
  if (!o.vr && !o.vp && !o.jr && !o.jp) return; const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { o.vr = (o.vr || 0) - ((o.jr || 0) * 118 + (o.vr || 0) * 5) * h; o.vp = (o.vp || 0) - ((o.jp || 0) * 96 + (o.vp || 0) * 5) * h; o.jr = clamp((o.jr || 0) + o.vr * h, -.13, .13); o.jp = clamp((o.jp || 0) + o.vp * h, -.09, .09); }
  if (Math.abs(o.jr) + Math.abs(o.jp) < 4e-4 && Math.abs(o.vr) + Math.abs(o.vp) < .004) o.vr = o.vp = o.jr = o.jp = 0;
};

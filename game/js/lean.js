// Keeps the game small enough for a phone. A phone closes a page that takes too much memory, and the page then loads again by itself.
//   settle()  shapes that never change: smaller numbers on the graphics chip, and only the corners kept in the page
//   letGo()   a picture that has reached the graphics chip doesn't need its canvas any more
//   live      notices when the page went away in the middle of play, whatever the reason, and carries on from there by itself. If the phone shut it for taking too much, it takes less from then on
//             The page round an artifact also loads it again as soon as there is a newer version and nobody touches the screen, and somebody with a controller never does
// Measure it: tools/quests/mem.mjs
import { THREE, clamp } from './core.js';

const KEY = 'xiaoye-live', get = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, put = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* private window */ } };
const N0 = globalThis.navigator || {}, UA = N0.userAgent || '';
/** also with a controller or a mouse plugged in */
export const PHONE = !!globalThis.matchMedia?.('(pointer: coarse)').matches || /iPhone|iPad|iPod|Android/.test(UA) || /Macintosh/.test(UA) && N0.maxTouchPoints > 1;
const was = get(), late = Date.now() - was.t, shut = !!was.on && late < 9e5;
/** how many times running it has gone wrong within half a minute of carrying on. At three it stops at the title */
const runs = was.play && was.len < 30 ? (was.k || 0) + 1 : 0;
/** how careful to be. 0 on a computer, 1 on a phone, and one more each time the page was shut in the middle of play */
export const CARE = Math.min(3, (PHONE ? 1 : 0) + Math.min(2, (was.n || 0) + (shut ? 1 : 0)));
/** rooms you've left that stay ready, in case you turn round */
export const SPARE = [50, 14, 8, 4][CARE];
/** the sheet of shop windows seen from further off */
export const SHEET = [4096, 2560, 2048, 2048][CARE];

/** a layer that only the reflection on wet ground sees */
export const MIRROR = 6;
/** in puddles, draw a plainer shape in the same places. Call it once the list has its colors; keep `m.dim.count` in step with `m.count` */
export function dim(m, geo) { const d = new m.constructor(geo, m.material, 1); d.instanceMatrix = m.instanceMatrix; d.instanceColor = m.instanceColor; d.count = 0; d.frustumCulled = false; d.layers.set(MIRROR); m.layers.set(1); m.parent.add(d); return m.dim = d; }

const ONE = new THREE.Matrix4(), gone = function () { if (!globalThis.KEEPGEO) this.array = new this.array.constructor(0); };
/** smaller numbers: directions in bytes, colors in half floats. keep: leave them in the page as well, for what still gets changed */
export function pack(g, keep) {
  const A = g.attributes, n = A.normal, c = A.aCol, x = A.aX; if (!n || !c || n.isLean) return g;
  if (n.array instanceof Float32Array) { const N = n.count, s = n.array, d = new Int8Array(N * 4); for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(clamp(s[i * 3 + k], -1, 1) * 127); g.setAttribute('normal', new THREE.BufferAttribute(d, 4, true)); g.attributes.normal.isLean = true; }
  const half = (k, a) => { const s = a.array, d = new Uint16Array(s.length), H = THREE.DataUtils.toHalfFloat; let l = NaN, h = 0; for (let i = 0; i < s.length; i++) { const v = s[i]; if (v !== l) { if (v > 65000 || v < -65000) return; l = v; h = H(v); } d[i] = h; } const q = new THREE.Float16BufferAttribute([], a.itemSize); q.array = d; q.count = a.count; g.setAttribute(k, q); };
  if (c.array instanceof Float32Array) half('aCol', c); if (x?.array instanceof Float32Array && !x.array.some(v => Math.abs(v) > 1000)) half('aX', x);
  if (!keep) { const u = A.uv; if (u?.array instanceof Float32Array && !u.isInterleavedBufferAttribute) { const s = u.array; let ok = 1; for (let i = 0; i < s.length; i++) if (s[i] < 0 || s[i] > 1) { ok = 0; break; } if (ok) { const d = new Uint16Array(s.length); for (let i = 0; i < s.length; i++) d[i] = Math.round(s[i] * 65535); g.setAttribute('uv', new THREE.BufferAttribute(d, 2, true)); } } }
  if (!keep) for (const k of ['normal', 'uv', 'aCol', 'aX', 'aF', 'aG']) g.attributes[k]?.onUpload?.(gone); return g;
}
/** on a phone, a thing that never changes and that nothing measures needn't be kept in the page at all once the graphics chip has it */
export function hand(g) { if (!CARE) return g; g.computeBoundingSphere(); g.computeBoundingBox(); g.attributes.position.onUpload(gone); g.index?.onUpload(gone); return g; }
/** a big thing that stands still is cut into squares, so that only the part you're looking at gets drawn */
export function cut(root, size = 48, min = 24000) {
  for (const m of [...root.children]) {
    const g = m.geometry, I = g?.index, P = g?.attributes.position; if (!m.isMesh || m.isInstancedMesh || !I || !g.attributes.aCol || g.isInstancedBufferGeometry || P.count < min || m.children.length || m.name || m.material.defines?.REFLECT || !(P.array instanceof Float32Array)) continue;
    m.updateMatrix(); if (!m.matrix.equals(ONE)) continue; g.computeBoundingBox(); const b = g.boundingBox; const W = Math.max(b.max.x - b.min.x, b.max.z - b.min.z), z0 = Math.max(size, W / 10); if (W < size * 1.02) continue;
    const by = new Map(), i = I.array, p = P.array; for (let t = 0; t < i.length; t += 3) { const x = (p[i[t] * 3] + p[i[t + 1] * 3] + p[i[t + 2] * 3]) / 3, z = (p[i[t] * 3 + 2] + p[i[t + 1] * 3 + 2] + p[i[t + 2] * 3 + 2]) / 3, k = Math.floor(x / z0) * 1000 + Math.floor(z / z0); let l = by.get(k); if (!l) by.set(k, l = []); l.push(i[t], i[t + 1], i[t + 2]); }
    if (by.size < 2 || by.size > 130) continue; const to = new Int32Array(P.count);
    for (const l of by.values()) { to.fill(-1); const from = [], q = new (l.length / 3 > 21000 ? Uint32Array : Uint16Array)(l.length); for (let t = 0; t < l.length; t++) { let v = to[l[t]]; if (v < 0) { v = to[l[t]] = from.length; from.push(l[t]); } q[t] = v; } const h = new THREE.BufferGeometry(); for (const k in g.attributes) { const a = g.attributes[k], s = a.itemSize, d = new a.array.constructor(from.length * s); for (let t = 0; t < from.length; t++) for (let e = 0; e < s; e++) d[t * s + e] = a.array[from[t] * s + e]; h.setAttribute(k, new THREE.BufferAttribute(d, s, a.normalized)); } h.setIndex(new THREE.BufferAttribute(q, 1)); const n = new THREE.Mesh(h, m.material); n.renderOrder = m.renderOrder; n.layers.mask = m.layers.mask; n.visible = m.visible; root.add(n); }
    root.remove(m); g.dispose();
  }
}
/** everything standing in the city that doesn't change shape */
export function settle(root, skip) { root.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.geometry.attributes.aCol && !m.geometry.isInstancedBufferGeometry && m.geometry.attributes.position.count > 400 && !skip?.has(m.geometry)) pack(m.geometry); }); }
/** on a phone the big painted sheets are made smaller first: 1 for as they are. A phone's screen can't show the difference */
export const FINE = [1, .75, .6, .5][CARE];
function shrink(t, k) { const c = t.image, w = Math.round(c.width * k), h = Math.round(c.height * k); if (k >= 1 || c.width * c.height < 1.5e6) return; const n = document.createElement('canvas'); n.width = w; n.height = h; const g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); c.width = c.height = 1; t.dispose(); t.image = n; t.needsUpdate = true; }
/** put a picture on the graphics chip now, and give its canvas back. k: how much of its size a phone keeps */
export function letGo(r, ...l) { const k = typeof l.at(-1) === 'number' ? l.pop() : 1; for (const t of l) { if (!t?.image?.getContext) continue; shrink(t, CARE ? FINE * k : 1); const c = t.image; r.initTexture(t); t.px = [c.width, c.height]; c.width = c.height = 1; t.lean = true; } }
/** painted sheets that never change again: whoever paints one puts it here, and main.js lets go of them all when the city stands */
export const sheets = [];
/** the depth of a picture that won't be drawn again */
export function trim(r, rt) {
  if (!r.properties) return; const gl = r.getContext(), p = r.properties.get(rt), d = p.__webglDepthbuffer; if (!d || Array.isArray(d) || !gl.framebufferRenderbuffer) return; r.setRenderTarget(rt);
  for (const a of [gl.DEPTH_ATTACHMENT, gl.DEPTH_STENCIL_ATTACHMENT]) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, null); gl.deleteRenderbuffer(d); p.__webglDepthbuffer = undefined; rt.depthBuffer = false; r.setRenderTarget(null);
}

let t0 = 0, state = null, fine = 0, city = '', lock = null; const mark = on => { if (state) put({ on, play: 1, city, k: runs, len: Math.round(fine), t: Date.now(), n: Math.max(0, (was.n || 0) + (shut ? 1 : 0) - (fine > 1500 ? 1 : 0)), at: state() || was.at }); };
/** keep the screen on. A phone goes dark after a while without a touch, and playing with a controller is a long time without one */
const awake = () => { if (lock || !state || document.hidden || !N0.wakeLock) return; lock = 1; N0.wakeLock.request('screen').then(l => { lock = l; l.addEventListener('release', () => { lock = null; }); if (!state) l.release(); }, () => { lock = null; }); };
export const live = {
  /** the page was shut while you were playing, a short while ago. at: where you were */
  shut, runs, at: late < 9e5 && (was.play || shut) ? was.at : null,
  /** the page went away while you were playing, not long ago: carry on without asking */
  again: !!was.play && late < 9e5 && runs < 3 && !!was.at,
  /** f() says where you are, or null when there's nothing to come back to. lost(): the graphics chip has given up on the page */
  watch(f, canvas, lost, where) {
    city = where; const on = v => { if (state) mark(v); }; addEventListener('pagehide', () => on(0)); document.addEventListener('visibilitychange', () => { on(document.hidden ? 0 : 1); awake(); }); addEventListener('pointerup', awake); addEventListener('keyup', awake);
    canvas?.addEventListener?.('webglcontextlost', e => { e.preventDefault(); on(1); lost(); }); this.f = f;
  },
  start() { state = this.f; mark(1); awake(); }, stop() { if (state) { mark(0); put({ ...get(), play: 0 }); } state = null; lock?.release?.(); },
  step(dt) { if (!state) return; fine += dt; if ((t0 += dt) > 5) { t0 = 0; mark(1); awake(); } },
};

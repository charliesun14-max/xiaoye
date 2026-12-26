// Puts the night market up: which stall stands where, the painted signs, the menus, and how much of it is drawn from how far away.
// What's on the counters is in stallart.js. Who stands behind them, and what they say and sell, is in markettext.js.
import { THREE, GB } from './core.js';
import { material } from './render.js';
import { canvasTex, fit } from './paint.js';
import { sheets, pack, hand, CARE } from './lean.js';
import { stall } from './stallart.js';
import './stallart2.js';
import { KINDS } from './markettext.js';
import { price } from './where.js';

const { sin, cos, ceil, hypot, PI } = Math, ON = [2, 0], tag = p => typeof p === 'number' ? price(p).replace(/[^\d,]/g, '') : p; // what it costs here, without saying in what
/** a name, a front and a price list for each kind of stall, all on one sheet */
function sheet(ids, gate) {
  const n = ids.length, W = 2048, A = ceil(n / 6) * 90, B = ceil(n / 6) * 68, E = A + B + ceil(n / 12) * 106, H = ceil((E + (gate ? 194 : 0)) / 64) * 64, S = CARE ? .75 : 1.5, c = document.createElement('canvas'); c.width = W * S; c.height = H * S; const g = c.getContext('2d'), uv = {}; g.scale(S, S); g.fillStyle = '#0c0e13'; g.fillRect(0, 0, W, H);
  const at = (k, x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(w, h); g.restore(); uv[k] = [(x + .6) / W, 1 - (y + h - .6) / H, (x + w - .6) / W, 1 - (y + .6) / H]; };
  ids.forEach((id, i) => { const K = KINDS[id], [bg, ink, font = 'sans'] = K.sign, [c1, , n1, n2] = K.c, L = K.board?.map(([t, p]) => [t, tag(p)]) || (K.menu || []).map(d => [d[1], tag(d[2])]);
    at('s:' + id, i % 6 * 341, (i / 6 | 0) * 90, 340, 88, (w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.16)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 2.5; g.strokeRect(5, 5, w - 10, h - 10); g.lineWidth = 1; g.strokeRect(10, 10, w - 20, h - 20); fit(g, K.zh, w / 2, h * .43, w - 50, h * .6, font, ink); fit(g, K.en.toUpperCase(), w / 2, h * .82, w - 60, 13, 'sans', ink); });
    at('f:' + id, i % 6 * 341, A + (i / 6 | 0) * 68, 340, 66, (w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, c1); q.addColorStop(1, bg); g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalAlpha = .16; g.fillStyle = '#fff'; for (let k = -2; k < 14; k++) { g.beginPath(); g.moveTo(k * 30, h); g.lineTo(k * 30 + 13, h); g.lineTo(k * 30 + 43, 0); g.lineTo(k * 30 + 30, 0); g.fill(); } g.globalAlpha = 1; g.fillStyle = 'rgba(8,9,14,.82)'; g.fillRect(8, 8, 204, h - 16); fit(g, K.zh, 110, h * .53, 186, 38, 'kai', '#fff'); const p = L[0]?.[1]; g.save(); g.translate(276, h / 2); g.rotate(-.1); g.fillStyle = n1; g.beginPath(); for (let k = 0; k < 28; k++) { const a = k / 28 * PI * 2, r = k % 2 ? 1 : .84; g.lineTo(cos(a) * 54 * r, sin(a) * 29 * r); } g.fill(); fit(g, String(p ?? '★'), 0, 1, 74, 30, 'round', '#10121a'); g.restore(); g.fillStyle = n2; g.fillRect(0, h - 3, w, 3); });
    at('b:' + id, i % 12 * 170, A + B + (i / 12 | 0) * 106, 168, 104, (w, h) => { g.fillStyle = '#10141c'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(0, 0, w, 22); fit(g, K.zh, w / 2, 12, w - 20, 16, 'sans', ink); L.slice(0, 3).forEach(([t, p], j) => { const y = 38 + j * 23; g.font = '900 15px NS'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff4dc'; g.save(); g.translate(9, y); const m = g.measureText(t).width; g.scale(Math.min(1, 108 / m), 1); g.fillText(t, 0, 0); g.restore(); g.textAlign = 'right'; g.fillStyle = n1; g.fillText(String(p), w - 9, y); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(9, y + 11, w - 18, 1); }); }); });
  if (gate) at('gate', 0, E, 1024, 192, (w, h) => { const [bg, ink, n] = gate.c, q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, bg); q.addColorStop(.5, n); q.addColorStop(1, bg); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.globalAlpha = .35; g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.strokeStyle = ink; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20); fit(g, gate.zh, w / 2, h * .43, w - 110, 104, gate.font, ink); fit(g, gate.en, w / 2, h * .83, w - 160, 30, 'sans', ink); });
  const t = canvasTex(c); sheets.push(t); return [t, uv];
}
/** where each kind of stall ended up */
export const STAND = {};
/** list: [kind, x, z, which way it faces]. Returns where the steam comes out */
export function raise(scene, mats, live, list, gate) {
  const ids = [...new Set(list.map(q => q[0]))], [tex, uv] = sheet(ids, gate), P = {}, near = [], puffs = [], chunks = new Map(), M = material({ map: tex });
  ids.forEach((id, i) => { const p = P[id] = stall(id, KINDS[id], 700 + i * 13); hand(pack(p.base)); hand(pack(p.near)); });
  for (const [id, x, z, yaw, y = 0] of list) { STAND[id] ||= { x, y, z, yaw }; const p = P[id], S = sin(yaw), C = cos(yaw), W = v => [x + v[0] * C + v[2] * S, y + v[1], z - v[0] * S + v[2] * C]; for (const k of ['base', 'near']) { const m = new THREE.Mesh(p[k], mats.v); m.position.set(x, y, z); m.rotation.y = yaw; m.updateMatrix(); m.matrixAutoUpdate = false; m.name = 'stall ' + id; scene.add(m); if (k === 'near') { m.visible = false; near.push([m, x, z]); } } const key = (x / 50 | 0) + ',' + (z / 50 | 0); let g = chunks.get(key); if (!g) chunks.set(key, g = new GB()); for (const [n, a, b, c, d, em] of p.pics) g.quad(W(a), W(b), W(c), W(d), uv[n], [1, 1, 1], em, ON); for (const [a, b, c, s] of p.steam) { const w = W([a, b, c]); puffs.push({ x: w[0], y: w[1], z: w[2], s: s * .8 }); } }
  if (gate) { live.gateMade = () => { const G = new GB(); for (const [a, b, c, d] of live.gates || []) G.quad(a, b, c, d, uv.gate, [1, 1, 1], .95, ON); const m = new THREE.Mesh(G.build(), M); pack(m.geometry); m.name = 'market gate'; scene.add(m); }; }
  for (const g of chunks.values()) { const m = new THREE.Mesh(g.build(), M); hand(pack(m.geometry)); m.name = 'stall signs'; scene.add(m); }
  const R = [58, 34, 26, 22][CARE]; let t = 0; live.update.push((dt, T, f) => { if ((t -= dt) > 0) return; t = .2; for (const [m, x, z] of near) m.visible = hypot(f.x - x, f.z - z) < R; });
  return puffs;
}

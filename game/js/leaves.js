// Leaves: trees, hedges and bushes. Every crown is a few dark, solid clumps with sprays of real leaves standing off them.
// One sheet of four pictures: a spray of small leaves, a spray of bigger or fan-shaped ones, a thick wall of leaves, and bark.
import { THREE, GB, M, col, mul, rng, TAU } from './core.js';
import { material } from './render.js';
import { CARE } from './lean.js';
import { CITY } from './where.js';

/** what grows in the street: camphor and banyan in Taipei, ginkgo in Seoul, plane trees in Shanghai */
const KIND = { taipei: { leaf: 'camphor', bark: '#6a5c4e', c: ['#3f6a30', '#335a2e', '#527a38', '#466f36'] }, seoul: { leaf: 'ginkgo', bark: '#6b6056', c: ['#7f8a34', '#8f8a32', '#6f8236', '#a08a30'] }, shanghai: { leaf: 'plane', bark: '#85857f', c: ['#4c7034', '#5c7a38', '#3f642f', '#6a7f3a'] } }[CITY];

/** [u0, v0, u1, v1] of each picture, v from the bottom of a spray to its top */
const T = (i, j, m = .004) => [i * .5 + m, j * .5 + .5 - m, i * .5 + .5 - m, j * .5 + m];
const SPRAY = T(0, 0), BIG = T(1, 0), DENSE = T(0, 1, .02), BARK = T(1, 1, .02), STREET = KIND.leaf === 'camphor' ? SPRAY : BIG;

function sheet() {
  const S = CARE ? 512 : 1024, H = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d', { willReadFrequently: true }), r = rng(41);
  const tone = (k, w = 0) => { const v = Math.round(255 * k); return `rgb(${Math.min(255, v * (1 + w)) | 0},${v},${Math.max(0, v * (.82 - w)) | 0})`; };
  // one leaf, its stalk at 0,0 and its tip up. l: length
  const shapes = {
    camphor: l => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .36, -l * .2, l * .3, -l * .68, 0, -l); g.bezierCurveTo(-l * .3, -l * .68, -l * .36, -l * .2, 0, 0); g.fill(); g.lineWidth = Math.max(.6, l * .03); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * .92); g.stroke(); },
    ginkgo: l => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .2, -l * .42, l * .62, -l * .66); g.quadraticCurveTo(l * .42, -l * .98, l * .05, -l * .9); g.lineTo(0, -l * .66); g.lineTo(-l * .05, -l * .9); g.quadraticCurveTo(-l * .42, -l * .98, -l * .62, -l * .66); g.quadraticCurveTo(-l * .2, -l * .42, 0, 0); g.fill(); g.lineWidth = Math.max(.5, l * .018); for (const a of [-.5, -.25, 0, .25, .5]) { g.beginPath(); g.moveTo(0, -l * .1); g.lineTo(Math.sin(a) * l * .8, -Math.cos(a) * l * .8); g.stroke(); } },
    plane: l => { const P = [[0, 0], [.34, -.06], [.62, -.3], [.4, -.4], [.58, -.72], [.26, -.62], [0, -1], [-.26, -.62], [-.58, -.72], [-.4, -.4], [-.62, -.3], [-.34, -.06]]; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0] * l, p[1] * l) : g.moveTo(0, 0)); g.closePath(); g.fill(); g.lineWidth = Math.max(.5, l * .025); for (const a of [-.85, 0, .85]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * l * .62, -Math.cos(a) * l * .8); g.stroke(); } },
  };
  const leaf = (k, x, y, a, l, t, w) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(.72 + r() * .4, 1); g.fillStyle = tone(t, w); g.strokeStyle = tone(t * 1.22, w); shapes[k](l); g.restore(); };
  // a spray: twigs fanning up from the bottom, dark leaves behind and light ones in front
  const spray = (ox, oy, k, l, n) => { g.save(); g.beginPath(); g.rect(ox, oy, H, H); g.clip(); const B = [ox + H / 2, oy + H * .98], tips = []; g.strokeStyle = '#6b5f45'; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = (i - 3) * .3 + (r() - .5) * .12, L = H * (.86 - Math.abs(i - 3) * .07), e = [B[0] + Math.sin(a) * L, B[1] - Math.cos(a) * L]; g.lineWidth = H * .009; g.beginPath(); g.moveTo(...B); g.quadraticCurveTo((B[0] + e[0]) / 2 + (r() - .5) * H * .08, (B[1] + e[1]) / 2, ...e); g.stroke(); tips.push([a, L]); }
    for (let i = 0; i < n; i++) { const [a, L] = tips[r.int(0, 6)], d = L * (.2 + .78 * Math.sqrt(r())), f = i / n, q = a + (r() - .5) * .3, s = l * H * (.75 + r() * .5); leaf(k, B[0] + Math.sin(q) * d, B[1] - Math.cos(q) * d + H * .03, a + (r() - .5) * 2.1, s, .34 + f * .5 + (r() - .5) * .16, (r() - .35) * .16); } g.restore(); };
  spray(0, 0, 'camphor', .13, 120); spray(H, 0, KIND.leaf === 'camphor' ? 'plane' : KIND.leaf, KIND.leaf === 'ginkgo' ? .12 : .17, KIND.leaf === 'ginkgo' ? 130 : 84);
  g.save(); g.beginPath(); g.rect(0, H, H, H); g.clip(); g.fillStyle = tone(.2); g.fillRect(0, H, H, H); for (let i = 0; i < 620; i++) leaf('camphor', r() * H, H + r() * H * 1.06, r() * TAU, H * (.07 + r() * .05), .24 + i / 620 * .55 + (r() - .5) * .14, (r() - .35) * .16); g.restore();
  // bark: cracks running up it, or the pale patches of a plane tree
  g.save(); g.beginPath(); g.rect(H, H, H, H); g.clip(); g.fillStyle = 'rgb(150,150,150)'; g.fillRect(H, H, H, H); if (KIND.leaf === 'plane') for (let i = 0; i < 90; i++) { const v = 120 + r() * 125 | 0; g.fillStyle = `rgb(${v},${v},${v * .93 | 0})`; g.beginPath(); g.ellipse(H + r() * H, H + r() * H, H * (.02 + r() * .05), H * (.04 + r() * .1), (r() - .5) * .6, 0, TAU); g.fill(); } else for (let i = 0; i < 260; i++) { const v = r() < .55 ? 60 + r() * 50 | 0 : 170 + r() * 60 | 0, x = H + r() * H, y = H + r() * H, L = H * (.08 + r() * .22); g.strokeStyle = `rgba(${v},${v},${v},.55)`; g.lineWidth = H * (.004 + r() * .01); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (r() - .5) * H * .05, y + L * .3, x + (r() - .5) * H * .05, y + L * .6, x + (r() - .5) * H * .03, y + L); g.stroke(); } g.restore();
  // where there is nothing, the colour of a leaf all the same: otherwise the edges go black when the picture shrinks
  const D = g.getImageData(0, 0, S, S).data; for (let i = 0; i < D.length; i += 4) if (D[i + 3] < 250) { const k = D[i + 3] / 255, m = [128, 138, 108]; for (let j = 0; j < 3; j++) D[i + j] = D[i + j] * k + m[j] * (1 - k); }
  const t = new THREE.DataTexture(new Uint8Array(D.buffer), S, S, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
let mat; export const leafMat = () => { if (!mat) { const t = sheet(); mat = material({ map: t, LEAF: 1, side: THREE.DoubleSide }); mat.uniforms.uTS = { value: t.image.width }; t.onUpdate = () => { t.image.data = null; }; } return mat; };

const L = [1, 7], STILL = [1, 0], sub = (t, r, k) => { const u = t[0] + (t[2] - t[0]) * (1 - k) * r(), v = t[3] + (t[1] - t[3]) * (1 - k) * r(); return [u, v + (t[1] - t[3]) * k, u + (t[2] - t[0]) * k, v]; };
/** the last n corners put down get these pictures and face away from a point: soft light all round a clump */
const from = (q, v, x, y, z, up = .25) => { for (let i = v; i < q.v; i++) { let a = q.p[i * 3] - x, b = q.p[i * 3 + 1] - y, c = q.p[i * 3 + 2] - z; const l = Math.hypot(a, b, c) || 1; a /= l; b = b / l + up; c /= l; const m = Math.hypot(a, b, c) || 1; q.n[i * 3] = a / m; q.n[i * 3 + 1] = b / m; q.n[i * 3 + 2] = c / m; } };
const ICO = new THREE.IcosahedronGeometry(1, 0), ICO1 = new THREE.IcosahedronGeometry(1, 1);
/** the core's leaves at their real size: every face is laid flat on its own bit of the picture, turned any way round. W: metres across the picture */
const W = 1.35, skin = (q, v, r) => { const t = DENSE, P = i => [q.p[i * 3], q.p[i * 3 + 1], q.p[i * 3 + 2]], less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; for (let i = v; i < q.v; i += 3) {
  const a = P(i), e = less(P(i + 1), a), f = less(P(i + 2), a), l = Math.hypot(...e) || 1, x = (f[0] * e[0] + f[1] * e[1] + f[2] * e[2]) / l, y = Math.sqrt(Math.max(0, f[0] ** 2 + f[1] ** 2 + f[2] ** 2 - x * x)), g = r() * TAU, co = Math.cos(g), si = Math.sin(g), Q = [[0, 0], [l, 0], [x, y]].map(([m, n]) => [m * co - n * si, m * si + n * co]);
  const lo = [0, 1].map(j => Math.min(Q[0][j], Q[1][j], Q[2][j])), hi = [0, 1].map(j => Math.max(Q[0][j], Q[1][j], Q[2][j])), k = 1 / Math.max(W, hi[0] - lo[0], hi[1] - lo[1]), o = [0, 1].map(j => r() * (1 - (hi[j] - lo[j]) * k)); for (let m = 0; m < 3; m++) { q.u[(i + m) * 2] = t[0] + (t[2] - t[0]) * ((Q[m][0] - lo[0]) * k + o[0]); q.u[(i + m) * 2 + 1] = t[3] + (t[1] - t[3]) * ((Q[m][1] - lo[1]) * k + o[1]); } } };
/** one clump: n sprays round a dark core. s: how big a spray is. Every other spray lies on the clump like a shingle, so the side that faces you is leaves too */
export function clump(q, r, x, y, z, R, sy, c, n, s, tile, ax = L, det = 0, C = [x, y - R * .8, z]) {
  let v = q.v; const k = R * .62; q.geo(det ? ICO1 : ICO, M(x, y, z, r() * 3, r() * 3, 0, k, k * sy, k), mul(c, .74), 0, ax); skin(q, v, r); from(q, v, ...C);
  for (let i = 0; i < n; i++) {
    const h = 1 - 2 * (i + .5) / n * .92, w = Math.sqrt(Math.max(0, 1 - h * h)), a = i * 2.39996 + r() * .5, d = [Math.cos(a) * w, h, Math.sin(a) * w], p = [x + d[0] * R * .52, y + d[1] * R * .52 * sy, z + d[2] * R * .52], S = s * (.8 + r() * .45), flat = i % 2;
    // up the picture is out of the clump, a little lifted; across it is any way round
    let u = [d[0] + (r() - .5) * .7, d[1] * .8 + .3 + (r() - .5) * .5, d[2] + (r() - .5) * .7], m = Math.hypot(...u); u = u.map(e => e / m); let b = [r() - .5, r() - .5, r() - .5]; if (flat) { const g = r() * TAU, T1 = Math.abs(d[1]) > .9 ? [1, 0, 0] : [d[2], 0, -d[0]], n1 = Math.hypot(...T1), T = T1.map(e => e / n1), D = [d[1] * T[2] - d[2] * T[1], d[2] * T[0] - d[0] * T[2], d[0] * T[1] - d[1] * T[0]], A = T.map((e, j) => e * Math.cos(g) + D[j] * Math.sin(g)); u = A.map((e, j) => e * .9 + d[j] * .42); b = [d[1] * A[2] - d[2] * A[1], d[2] * A[0] - d[0] * A[2], d[0] * A[1] - d[1] * A[0]]; for (let j = 0; j < 3; j++) p[j] += d[j] * R * .2 * (j === 1 ? sy : 1) - A[j] * S * .46; } const e = b[0] * u[0] + b[1] * u[1] + b[2] * u[2]; b = b.map((f, j) => f - e * u[j]); m = Math.hypot(...b) || 1; b = b.map(f => f / m * S * .52);
    const f = mul(c, (.8 + .3 * h) * (.85 + r() * .4) * 2.1), P = (o, t) => [p[0] + b[0] * o + u[0] * S * t, p[1] + b[1] * o + u[1] * S * t, p[2] + b[2] * o + u[2] * S * t]; v = q.v; q.quad(P(-1, 0), P(1, 0), P(1, 1), P(-1, 1), r() < .5 ? tile : [tile[2], tile[1], tile[0], tile[3]], f, 0, ax); from(q, v, ...C);
  }
}
/** plain: from further off nobody sees that the joints of a branch have no ball in them */
const wood = (q, a, b, r0, r1, c, seg, plain) => { const v = q.v; if (plain) q.tube(...a, ...b, r0, r1, seg, c, 0, STILL, false); else q.limb(a, b, r0, r1, c, 0, STILL, seg); const t = BARK, l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; for (let i = v; i < q.v; i++) { const o = Math.atan2(q.n[i * 3 + 2], q.n[i * 3]) / TAU + .5, h = Math.min(1, Math.abs(q.p[i * 3 + 1] - a[1]) / l); q.u[i * 2] = t[0] + (t[2] - t[0]) * Math.abs(o * 2 - 1); q.u[i * 2 + 1] = t[3] + (t[1] - t[3]) * h; } };

/** a street tree. near: the one you can walk up to. kind: { leaf, bark, c } for one that isn't what grows in the street */
export function treeGeo(near, seed = 5, hill = 0, kind = null) {
  const q = new GB(), r = rng(seed), K = kind || KIND, bark = mul(col(K.bark), 1.25), seg = near ? 8 : 4, tall = K.leaf === 'ginkgo' && !hill, C = [0, 3.4, 0], tile = hill || kind ? SPRAY : STREET, G = (hill ? KIND.c.slice(0, 2).concat('#2f5230') : K.c).map(col);
  if (near) for (let i = 0; i < 5; i++) { const a = i * 1.26 + .4; wood(q, [Math.cos(a) * .36, -.06, Math.sin(a) * .36], [Math.cos(a) * .1, .42, Math.sin(a) * .1], .05, .13, bark, 5); } // roots
  wood(q, [0, -.1, 0], [.04, .7, .02], .25, .185, bark, seg, !near); wood(q, [.04, .7, .02], tall ? [.05, 3, 0] : [.12, 2.2, .05], .185, .14, bark, seg, !near); const top = tall ? [.05, 3, 0] : [.12, 2.2, .05];
  const B = tall ? [[0, 6.1, 0], [.75, 3.9, .3], [-.7, 4.1, -.3], [.1, 3.7, -.8], [-.15, 3.8, .8]] : [[1.05, 3.6, .4], [-.95, 3.5, -.45], [.15, 3.9, -.95], [-.35, 3.8, .95], [.1, 4.4, .05]];
  for (const b of near ? B : B.slice(0, 3)) { const m = top.map((o, i) => o + (b[i] - o) * .5 + (i === 1 ? -.12 : 0)); wood(q, top, m, near ? .11 : .1, .075, bark, near ? 6 : 3, !near); wood(q, m, b, .075, .03, bark, near ? 5 : 3, !near); }
  const n = hill ? 5 : near ? 9 : 6; for (let i = 0; i < n; i++) { const a = i * 2.4, f = i / (n - 1 || 1), y = tall ? 3.2 + f * 2.9 : 3.35 + (i ? r() * 1.35 : 1.3), d = i ? tall ? (1.05 - f * .75) : .95 + r() * .75 : 0, R = tall ? 1.12 - f * .36 : (near ? 1.05 : 1.2) + r() * .3; clump(q, r, Math.cos(a) * d, y, Math.sin(a) * d, R * (hill ? 1.25 : 1), .82, G[r.int(0, G.length - 1)], near ? hill ? 22 : 26 : hill ? 8 : 9, near ? hill ? 1 : 1.02 : hill ? 1.3 : 1.55, tile, L, near, C); }
  if (near && K.leaf === 'camphor') for (let i = 0; i < 9; i++) { const a = i * 2.1, d = .5 + r() * .9; q.limb([Math.cos(a) * d, 3.2 + r() * .4, Math.sin(a) * d], [Math.cos(a) * d * .92, 2.1 + r() * .7, Math.sin(a) * d * .92], .012, .006, mul(bark, .8), 0, L, 3); }
  return q.build();
}
/** each tree its own shade: some ginkgos have turned, some haven't */
export const shade = (x, z) => { const h = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1, k = .84 + h * .34; return CITY === 'seoul' ? h < .45 ? [k * 1.35, k * 1.16, k * .5] : [k, k * 1.05, k * .85] : [k * (.95 + (h * 7 % 1) * .14), k, k * .95]; };

/** bushes and hedges: collected from all over, then one mesh for each stretch of street */
const beds = new Map(), rb = rng(88);
export function bush(x, y, z, R, c, sy = .85, n = 11) { const k = Math.floor(x / 70) + ',' + Math.floor(z / 70), q = beds.get(k) || beds.set(k, new GB()).get(k); clump(q, rb, x, y, z, R * 1.02, sy, mul(c, 1.15), n, R * 1.0, SPRAY, [1, 0], 0, [x, y - R * .9, z]); }
/** a trunk or a branch anywhere, in the same bark as the street trees */
export function limb(a, b, r0, r1, c, seg = 8) { const k = Math.floor(a[0] / 70) + ',' + Math.floor(a[2] / 70), q = beds.get(k) || beds.set(k, new GB()).get(k); wood(q, a, b, r0, r1, col(c), seg); }
/** a clipped hedge from one point to another along x or z, w wide on either side of the line: real leaves on every face, and shoots that stand out along the edges */
export function hedgerow(x0, z0, x1, z1, y0, y1, w, c) {
  const h = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = h ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(L / 1.5)), H = y1 - y0, wob = i => rng(i * 77 + Math.round(x0 * 3 + z0 * 7))() - .5, D = [[-w, 0], [-w * 1.06, H * .45], [-w, H * .8], [-w * .7, H], [w * .7, H], [w, H * .8], [w * 1.06, H * .45], [w, 0]], S = [0, .5, 1, 0, 1, 0, .5, 1];
  const P = (i, j) => { const t = i * L / n, k = 1 + wob(i * 9 + j) * .11, o = D[j][0] * k, y = y0 + D[j][1] * (D[j][1] ? k : 1); return h ? [x0 + t, y, z0 + o] : [x0 + o, y, z0 + t]; }, T = DENSE;
  for (let i = 0; i < n; i++) { const t = (i + .5) * L / n, X = h ? x0 + t : x0, Z = h ? z0 : z0 + t, k = Math.floor(X / 70) + ',' + Math.floor(Z / 70), q = beds.get(k) || beds.set(k, new GB()).get(k), f = i % 2; const v = q.v; for (let j = 0; j < 7; j++) { const top = j === 3, a = j < 3 ? [0, .4, .78, 1][j] : j > 3 ? [1, .78, .4, 0][j - 4] : 0, b = j < 3 ? [0, .4, .78, 1][j + 1] : j > 3 ? [1, .78, .4, 0][j - 3] : 1, g = f ? [T[2], T[0]] : [T[0], T[2]], V = e => T[1] + (T[3] - T[1]) * e, s = mul(c, (top ? 1.75 : 1.2 + .35 * (a + b) / 2) * (.94 + r2(i * 7 + j) * .14)); const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), E = P(i, j + 1); h ? q.quad(A, B, C, E, [g[0], V(a), g[1], V(b)], s, 0, STILL) : q.quad(B, A, E, C, [g[1], V(a), g[0], V(b)], s, 0, STILL); } from(q, v, X, y0 + H * .35, Z, .1);
    for (let j = 0; j < 4; j++) { const e = j < 2 ? -1 : 1, u = (i + rb()) * L / n, o = e * w * (j % 2 ? 1.02 : .72), y = y0 + H * (j % 2 ? .35 + rb() * .55 : .97), s = .3 + rb() * .16, p = h ? [x0 + u, y, z0 + o] : [x0 + o, y, z0 + u], d = j % 2 ? [e * .75, .66] : [e * .3, .95], a = (rb() - .5) * .9, U = h ? [a, d[1], d[0]] : [d[0], d[1], a], B = h ? [1, 0, 0] : [0, 0, 1], G = (m, t) => [p[0] + B[0] * m * s * .5 + U[0] * s * t, p[1] + U[1] * s * t, p[2] + B[2] * m * s * .5 + U[2] * s * t], v2 = q.v; q.quad(G(-1, -.25), G(1, -.25), G(1, .75), G(-1, .75), SPRAY, mul(c, 1.9 + rb() * .5), 0, L0); from(q, v2, X, y0 + H * .3, Z); } }
}
const r2 = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, L0 = [1, 3];
export function plant(scene, far) { for (const q of beds.values()) { const m = new THREE.Mesh(q.build(), leafMat()); m.name = 'bushes'; scene.add(m); far?.(m); } beds.clear(); }

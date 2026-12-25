// Customers: the same people as everybody else, bent into place once and made part of the room. From far off a few hundred triangles each; the ones near you are swapped for the full thing.
import { THREE, GB, col, clamp, M } from './core.js';
import { personGeo } from './people.js';
import { hand } from './pose.js';
import { pack, CARE } from './lean.js';

const PI = Math.PI, rot = (a, i, j, c, s) => { const p = a[i], q = a[j]; a[i] = p * c - q * s; a[j] = p * s + q * c; };
const o = [0, 0, 0, 0, 0, 0]; /** what the shader does to people with joints (pose.js), for one point */
function bend(part, V) {
  const R = (i, j, a, x = 0, y = 0) => { const c = Math.cos(a), s = Math.sin(a); o[i] -= x; o[j] -= y; rot(o, i, j, c, s); rot(o, i + 3, j + 3, c, s); o[i] += x; o[j] += y; };
  if (part > 2.5) { const L = part > 3.5, i = L ? 4 : 0, g = L ? 1 : -1; if (o[1] < 1.098) R(1, 2, V[i + 1], 1.098); R(0, 1, Math.max(0, V[i + 2]) * g, g * .178, 1.36); R(1, 2, V[i], 1.36); const r = Math.max(0, -V[i + 2]) * 1.6 * g; if (r) R(0, 2, r, g * .178); }
  else if (part > .5) { const i = part > 1.5 ? 10 : 8; if (V[i + 1] > 0 && o[1] < .48) R(1, 2, V[i + 1], .48); R(1, 2, V[i], .86); }
  if (part < .5 || part > 2.5) { if (part < .5 && o[1] > 1.45) { R(1, 2, V[7], 1.46); R(0, 2, -V[14]); } let g = 1; if (part < .5) { g = clamp((o[1] - .84) / .26, 0, 1); g = g * g * (3 - 2 * g); } R(0, 2, -V[13] * g); R(1, 2, V[3] * g, .9); }
  o[1] -= V[12];
}
const A2 = (s, e, u) => [s, e, u], pose = (r, l, b = 0, n = 0, tw = 0, t = 0) => [...r, b, ...l, n, 0, 0, 0, 0, 0, tw, t, 1];
const REST = A2(.02, -.18, .02), POSES = {
  eat: f => pose(A2(-.5, -1.42, -.22), A2(-.58, -1.22, -.24), .14, .2),
  type: f => pose(A2(-.68, -1.02, -.1), A2(-.7, -1.0, -.1), .09, .2),
  sit: f => f < .35 ? pose(A2(-.42, -.75, -.1), A2(-.42, -.78, -.1), -.03) : f < .65 ? pose(A2(-.5, -1.2, -.5), A2(-.5, -1.1, -.45), .06, .1) : pose(A2(-.2, -.95, .25), A2(-.4, -.7, -.05), -.08, -.03, .1),
  stand: f => f < .4 ? pose(REST, A2(-.05, -.2, .03), 0, .02, .05) : f < .6 ? pose(A2(-.3, -1.35, -.8), A2(-.42, -1.3, -.72)) : f < .78 ? pose(A2(-.32, -.75, -.36), A2(-.32, -.75, -.36), 0, .08) : pose(A2(.35, -1.5, .62), REST, 0, 0, -.06),
  phone: f => f < .5 ? pose(A2(-.46, -1.5, -.16), A2(-.38, -1.48, -.34), .04, .4) : pose(A2(-.5, -1.5, -.14), REST, .03, .34),
  cook: f => pose(A2(-.85, -.92, -.12), A2(-.72, -1.02, -.15), .1, .22),
  sing: f => pose(A2(-1.05, -2, -.36), A2(-1.2, -.6, .5), -.04, -.08, .08),
};
/** the sixteen joints of this pose. seat: height of what they're sitting on. s: how big they are */
export function posture(name, seat, s, f) {
  const V = (POSES[name] || POSES.stand)(f), sit = seat !== undefined;
  if (sit) { const hip = clamp((seat + .085 * s) / s, .1, .84), h = Math.acos(clamp((hip - .48) / .38, -.75, 1)), d = .06 + f * .1; V[8] = -h; V[9] = h + d; V[10] = -h + .04; V[11] = h - .04 - .08 * f; V[12] = .86 - hip; }
  else if (f > .5) { V[10] = -.06; V[11] = .13; V[13] += .04; }
  return V;
}
/** put a person into a builder. an: how the body sways, en: how the hand that's busy moves. side: which hand that is (3 right, 4 left, 0 neither) */
export function add(G, geo, V, s, an, en, side) {
  const p = geo.attributes.position.array, n = geo.attributes.normal.array, c = geo.attributes.aCol.array, x = geo.attributes.aX.array, I = geo.index.array, m = p.length / 3, v0 = G.v, kid = s < .82, still = an >= 4; G.need(m, I.length);
  for (let i = 0; i < m; i++) { const a = i * 3, part = x[i * 2 + 1], y0 = p[a + 1], arm = side && part === side && y0 < 1.1, w = arm ? clamp((1.1 - y0) / .3, 0, 1) : 0; o[0] = p[a]; o[1] = y0; o[2] = p[a + 2]; o[3] = n[a]; o[4] = n[a + 1]; o[5] = n[a + 2]; if (kid && part < .5 && y0 > 1.43) { o[0] *= 1.22; o[2] *= 1.22; o[1] = 1.43 + (y0 - 1.43) * 1.22; } if (V[8] < -.6 && part < .5 && y0 < .98 && y0 > .84 && o[2] > 0) o[2] *= 1.3; bend(part, V);
    let fy = 0; if (part < .5 && y0 > 1.468 && y0 < 1.63 && p[a + 2] > 0) { const m = (e0, e1, v) => { const t = clamp((v - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }; if (part < .01) { const d = .0065 * (1 - m(1.505, 1.536, y0)) * m(1.468, 1.49, y0) * m(.03, .085, p[a + 2]); if (d > .0004) fy = .25 + d * 10; } else fy = part < .24 ? .25 + (part - .02) * .6 : .55 + (part - .26) * .775; } // how far this point goes when they talk (.25 up) or blink (.55 up), ten times too big: kit.js
    const j = v0 + i, b = j * 3; G.p[b] = o[0] * s; G.p[b + 1] = o[1] * s; G.p[b + 2] = o[2] * s; G.n[b] = o[3]; G.n[b + 1] = o[4]; G.n[b + 2] = o[5]; for (let k = 0; k < 4; k++) G.cl[j * 4 + k] = c[i * 4 + k]; G.u[j * 2] = arm ? w : .0625; G.u[j * 2 + 1] = .0625; if (fy) G.u[j * 2 + 1] = fy; G.x[j * 2] = 0; G.x[j * 2 + 1] = fy && an ? an + 8 : arm ? en : still && part > .5 && part < 2.5 && y0 < .3 ? 0 : an; }
  for (let i = 0; i < I.length; i++) G.i[G.ni + i] = I[i] + v0; G.v += m; G.ni += I.length;
}
/** sitting at a wheel, beside whoever is, or on a scooter: sixteen joints each */
export const AT = { wheel: [-1.3, -.42, .02, -.02, -1.3, -.42, .02, .04, -1.5, .32, -1.42, .5, 0, 0, 0, 1], seat: [-.42, -.75, -.1, -.03, -.42, -.75, -.1, 0, -1.5, .5, -1.45, .6, 0, 0, 0, 1], bike: [-.87, -.32, .17, .28, -.87, -.32, .17, -.22, -1.17, 1.33, -1.17, 1.33, 0, 0, 0, 1] };
/** somebody who is part of a vehicle */
export function put(G, look, x, y, z, V = AT.wheel) {
  const geo = personGeo({ sleeve: 1, pants: '#2a2d38', hair: '#17141a', ...look }), a = geo.attributes.aX.array, v0 = G.v; add(G, geo, V, 1, 0, 0, 0); for (let i = 0; i < G.v - v0; i++) { const j = (v0 + i) * 3, k = (v0 + i) * 2; G.p[j] += x; G.p[j + 1] += y; G.p[j + 2] += z; G.x[k] = a[i * 2] === 5 ? 1 : 0; G.x[k + 1] = a[i * 2] === 5 ? 0 : 2; }
}
/** how somebody looks, from the few things the room said about them and a number of their own */
export const looks = (q, f) => { const h = f * 7919 % 1, w = q.long || (!q.beard && !q.bald && h < .3), old = /^#[89a-f]./i.test(q.hair || '') && q.hair !== '#c8a25a'; return { ...q, f: w ? 1 : 0, look: f * 9973 | 0, sleeve: f * 131 % 1 < .42 ? 1 : 0, glasses: f * 57 % 1 < .2 ? 1 : 0, beard: !w && !q.beard && f * 83 % 1 < .1 ? q.hair : q.beard, smile: f * 29 % 1 < .3 ? 1 : 0, ...(w && !q.long ? { hs: 3 } : {}), ...(old && w && !q.long ? { perm: 1, hs: undefined } : {}), ...(w && q.long && f * 41 % 1 < .25 ? { bun: 1, long: 0 } : {}) }; };
/** one figure of level l (0 far, 1 near, 2 close by) */
export const model = (F, l) => personGeo({ ...F.look, lod: l ? 0 : 1, detail: l > 1 ? 1 : 0 });
export const headOf = (V, s) => { o[0] = 0; o[1] = 1.605; o[2] = 0; o[3] = o[4] = o[5] = 0; bend(0, V); return [o[1] * s, o[2] * s]; };
export const handOf = (V, s, side = 0) => hand(V, side).map(v => v * s);

/** how many of those stay ready */
const MOST = [140, 56, 44, 36][CARE];
/** the ones near the lens are drawn in full */
export class Near {
  constructor() { this.list = new Set(); this.made = []; this.c = new THREE.Vector3(); }
  set(B, p, l) { // hide the plain one that's part of the room, show the right one
    const F = p.F, ix = B.g.children[0].geometry.index; if (!!l !== !!p.lv) { const a = ix.array; if (l) { F.keep ||= a.slice(F.i0, F.i1); a.fill(0, F.i0, F.i1); } else a.set(F.keep, F.i0); ix.addUpdateRange(F.i0, F.i1 - F.i0); ix.needsUpdate = true; }
    for (const k of [1, 2]) if (p.ms?.[k]) p.ms[k].visible = k === l; p.lv = l; l ? this.list.add(p) : this.list.delete(p); p.B = B;
  }
  make(B, p, l) {
    const F = p.F, G = new GB(); add(G, model(F, l), F.V, F.s, F.an, F.en, F.side); const c = Math.cos(F.yaw), s = Math.sin(F.yaw); for (let i = 0; i < G.v; i++) { const j = i * 3, x = G.p[j], z = G.p[j + 2], a = G.n[j], b = G.n[j + 2]; G.p[j] = F.x + x * c + z * s; G.p[j + 1] += F.y; G.p[j + 2] = F.z - x * s + z * c; G.n[j] = a * c + b * s; G.n[j + 2] = -a * s + b * c; }
    const m = new THREE.Mesh(pack(G.build()), B.mat); m.visible = false; B.g.add(m); (p.ms ||= [])[l] = m; m.geometry.addEventListener('dispose', () => { m.gone = 1; }); this.made.push([p, l, m]);
    for (let i = 0; this.made.length > MOST && i < this.made.length - 4;) { const [q, k, o] = this.made[i]; if (o.visible || q === p) { i++; continue; } if (q.ms[k] === o) q.ms[k] = null; o.parent?.remove(o); o.geometry.dispose(); this.made.splice(i, 1); } // the ones you left longest ago
  }
  step(live, cam) {
    for (const p of this.list) if (!p.B.g.parent) this.set(p.B, p, 0); // you've left that room
    if (this.made.some(q => q[2].gone)) this.made = this.made.filter(q => !q[2].gone); const c = cam.position, z = 40 / cam.fov, C = this.cand ||= []; C.length = 0; for (const R of live) { const B = R.built; if (!R.shown || !B?.people.length || Math.abs(R.fy + 1.5 - c.y) > 7) continue; for (const p of B.people) { if (!p.F) continue; const d = Math.hypot(p.x - c.x, p.z - c.z, R.fy + p.y - c.y) * z; if (d < 15) C.push([d, B, p]); else if (p.lv) this.set(B, p, 0); } }
    C.sort((a, b) => a[0] - b[0]); let make = 2, n1 = 0, n2 = 0; for (const [d, B, p] of C) { let l = d < (p.lv === 2 ? 4.8 : 4.2) && n2 < 6 ? 2 : d < (p.lv ? 14.5 : 13) && n1 < 22 ? 1 : 0; if (l === 2) n2++; else if (l) n1++; if (l && !p.ms?.[l]) { if (make <= 0) { if (l === 2 && p.ms?.[1]) l = 1; else if (!p.ms?.[l]) l = p.lv || 0; } else { make -= l; this.make(B, p, l); } } if (l !== (p.lv || 0)) this.set(B, p, l); }
  }
}

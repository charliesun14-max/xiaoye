// What polished things reflect: a strip of the street all the way round, drawn once, blurred by its own mipmaps.
import { THREE, rng } from './core.js';
/** 1024 x 256: straight ahead is the middle of the height, up is the sky (alpha keeps how bright it is) */
export function makePano() {
  const W = 1024, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(41); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  const NEON = ['#ff2a8a', '#14dcff', '#ffb01c', '#8a4aff', '#ff4a2a', '#2affb0', '#ff66cc', '#4a8aff'], h0 = H / 2; // the horizon
  for (let i = 0; i < 64; i++) { // houses, two rows deep
    const w = r.range(18, 58), a = r() * W, t = r.range(22, i < 26 ? 104 : 66), v = i < 26 ? 10 : 18; x.fillStyle = `rgb(${v},${v + 2},${v + 12})`; for (const o of [0, -W]) x.fillRect(a + o, h0 - t, w, t);
    for (let y = h0 - t + 5; y < h0 - 12; y += 7) for (let q = a + 3; q < a + w - 4; q += 6) if (r() < .4) { x.fillStyle = r() < .7 ? `rgba(255,${200 + r() * 40 | 0},${130 + r() * 60 | 0},${.25 + r() * .5})` : 'rgba(190,225,255,.5)'; for (const o of [0, -W]) x.fillRect(q + o, y, 3.4, 3.4); }
    x.strokeStyle = x.fillStyle = r.pick(NEON); x.lineWidth = 1.8; for (const o of [0, -W]) { x.beginPath(); x.moveTo(a + o, h0 - t); x.lineTo(a + w + o, h0 - t); if (r() < .6) { x.moveTo(a + o, h0 - t); x.lineTo(a + o, h0 - 8); } x.stroke(); }
  }
  for (let i = 0; i < 110; i++) { const a = r() * W, w = r.range(6, 34), y = r.range(5, 17), up = r() < .4; x.globalAlpha = r.range(.55, 1); x.fillStyle = r() < .3 ? '#fff0d0' : r.pick(NEON); for (const o of [0, -W]) up ? x.fillRect(a + o, h0 - 18 - r() * 30, 3.5, 20) : x.fillRect(a + o, h0 - y, w, r.range(3, 7)); } // shopfronts and signs
  x.globalAlpha = 1; for (let i = 0; i < 26; i++) { const a = (i + .3 + r() * .4) / 26 * W; x.fillStyle = '#fff1d6'; x.beginPath(); x.ellipse(a, h0 - 48, 3.4, 2.2, 0, 0, 7); x.fill(); } // street lamps
  { const d = x.getImageData(0, 0, W, h0), o = x.createImageData(W, h0); for (let y = 0; y < h0; y++) for (let q = 0; q < W; q++) { const s = ((h0 - 1 - y) * W + q) * 4, t = (y * W + q) * 4, k = .34 * (1 - y / h0); for (let i = 0; i < 3; i++) o.data[t + i] = d.data[s + i] * k + 5; o.data[t + 3] = 255; } x.putImageData(o, 0, h0); } // the wet road underneath
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 2; return t;
}
/** GLSL: what lies in direction r from place p, blurred by lod. The street slides along as you move */
export const PANO = `uniform sampler2D uPan;
vec3 pano(vec3 r,vec3 p,float lod){float o=dot(p.xz,vec2(.0123,.0171)),a=atan(r.x,r.z)*.15915494+o,y=clamp(.5+r.y*.62,.01,.99);vec2 q=vec2(a,y),d=vec2(length(fwidth(r.xz))*.16+fwidth(o)*.5+.0008,fwidth(y)+.0008);vec3 c=textureGrad(uPan,q,vec2(d.x*exp2(lod),0.),vec2(0.,d.y*exp2(lod))).rgb;return c*c*2.6;}`;

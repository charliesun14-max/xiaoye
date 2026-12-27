// The sun. The whole city is drawn once from above, as heights. Then, a slice at a time, a second picture works out for every half meter of ground how high up you'd have to be to stand in the sun.
// After that a wall, a street or a person only has to look up one number to know whether the sun reaches it. Both pictures are only made when there is a day to see.
import { THREE } from './core.js';
import { U, env } from './render.js';
import { CARE } from './lean.js';

const V = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
/** heights are kept as y/(y+60), so that a curb and a skyscraper both fit in a byte. The highest wins by blending, which saves the memory of a depth buffer */
const HI = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { r: { value: new THREE.Vector4() } }, vertexShader: `varying float y;uniform vec4 r;void main(){vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;y=w.y;gl_Position=vec4((w.xz-r.xy)*r.zw*2.-1.,.9-clamp(w.y,-20.,620.)/400.,1.);}`, fragmentShader: 'varying float y;void main(){float h=max(y-.25,0.);gl_FragColor=vec4(h/(h+60.),0.,0.,1.);}' });
const SH = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, o: { value: null }, f: { value: 0 }, d: { value: new THREE.Vector3() }, m: { value: new THREE.Vector2() } }, vertexShader: V, fragmentShader: `varying vec2 v;uniform sampler2D t,o;uniform vec3 d;uniform vec2 m;uniform float f;
  void main(){float s=0.,k=.4;for(int i=0;i<54;i++){vec2 q=v+d.xz*k*m;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)break;float e=texture2D(t,q).r;s=max(s,60.*e/(1.002-e)-k*d.y);k+=max(.42,k*.115);}s=s/(s+60.);gl_FragColor=vec4(s,mix(s,texture2D(o,v).r,f),0.,1.);}` }); // red: now. Green: the time before, so that one can fade into the other

export class Sun {
  constructor(r, scene) { this.r = r; this.scene = scene; this.n = 0; this.i = 0; this.d = new THREE.Vector3(9, 9, 9); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1400); this.cam.layers.enable(1); }
  make() {
    const R = U.uLMR.value, w = 1 / R.z, h = 1 / R.w, k = (CARE ? 1280 : 2048) / Math.max(w, h), W = Math.round(w * k), H = Math.round(h * k), o = { format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false };
    this.w = w; this.h = h; this.hi = new THREE.WebGLRenderTarget(W, H, { ...o }); o.format = THREE.RGFormat; this.a = new THREE.WebGLRenderTarget(W, H, o); this.b = new THREE.WebGLRenderTarget(W, H, o); HI.uniforms.r.value.copy(R); SH.uniforms.t.value = this.hi.texture; SH.uniforms.m.value.set(R.z, R.w);
    this.fs = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), SH); this.fs.frustumCulled = false; this.s2 = new THREE.Scene(); this.s2.add(this.fs);
    // what stands still: buildings, trees, bridges, stalls. Not people, not cars. The ship comes on top of that, from where she lies at the quay (this.ship)
    this.L = this.scene.children.filter(m => { const d = m.isMesh && m.material.defines; return d && m.material.vertexShader.includes('aCol') && !m.material.transparent && !d.PERSON && !d.SHINE && !d.CAST && !d.INDOOR && !d.GRASS && !d.REFLECT && m.layers.mask & 1 && m.name !== 'marker'; }); for (const m of this.L) if (!m.isInstancedMesh && !m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
  }
  /** a frame's worth of heights: an eighth of the city */
  heights(i, n) {
    const { r, scene, cam } = this, R = U.uLMR.value, on = new Map(), hid = [], k = this.w / n, x = R.x + k * (i + .5), far = this.L; for (const c of scene.children) { hid.push([c, c.visible]); c.visible = false; } for (const m of far) { on.set(m, m.frustumCulled); m.visible = true; } if (this.ship) { this.ship.visible = true; for (const m of this.ship.children) { hid.push([m, m.visible]); m.visible = !!m.isMesh && !m.material.transparent; } }
    cam.left = -k / 2; cam.right = k / 2; cam.top = this.h / 2; cam.bottom = -this.h / 2; cam.updateProjectionMatrix(); cam.position.set(x, 700, R.y + this.h / 2); cam.rotation.set(-Math.PI / 2, 0, 0); cam.updateMatrixWorld();
    const b = scene.onBeforeRender, a = scene.onAfterRender, c0 = r.autoClear, t0 = r.getRenderTarget(), cc = new THREE.Color(), ca = r.getClearAlpha(); r.getClearColor(cc); scene.onBeforeRender = scene.onAfterRender = () => { }; scene.overrideMaterial = HI; r.setRenderTarget(this.hi); r.autoClear = false; if (!i) { r.setClearColor(0, 1); r.clear(); r.setClearColor(cc, ca); } r.render(scene, cam);
    scene.overrideMaterial = null; scene.onBeforeRender = b; scene.onAfterRender = a; r.autoClear = c0; r.setRenderTarget(t0); for (const [c, v] of hid) c.visible = v; for (const [m, f] of on) m.frustumCulled = f;
  }
  /** every frame, outside. One small piece of work, and only by day */
  step() {
    const h = env.hour; if (h < 29.7 && h > 17.8 || h > 41.3) return; if (!this.hi) { this.make(); return; } if (this.n < 10) { this.heights(this.n++, 10); return; } if (h < 30) return;
    const N = 20, d = U.uSD.value, K = U.uSunK; K.value = Math.min(1, K.value + 1 / N); if (!this.i) { const m = this.d.distanceToSquared(d); if (m < 1.2e-6 || K.value < 1) return; this.d.copy(d); SH.uniforms.o.value = this.b.texture; SH.uniforms.f.value = this.ok && m < .01 ? 1 : 0; const l = Math.hypot(d.x, d.z), s = SH.uniforms.d.value; s.set(d.x / l, d.y / l, d.z / l); if (l < .02) s.set(0, 50, 0); }
    const { r, a } = this, c0 = r.autoClear, t0 = r.getRenderTarget(), H = a.height, y0 = Math.floor(H * this.i / N), y1 = Math.floor(H * (this.i + 1) / N); r.autoClear = false; a.scissorTest = true; a.scissor.set(0, y0, a.width, y1 - y0); r.setRenderTarget(a); r.render(this.s2, this.cam); r.autoClear = c0; r.setRenderTarget(t0);
    if (++this.i >= N) { this.i = 0; U.uSunS.value = a.texture; K.value = SH.uniforms.f.value ? 0 : 1; this.a = this.b; this.b = a; this.ok = 1; }
  }
}

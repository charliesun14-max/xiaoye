// What the long stories leave behind: things you can see from then on. Everything here grows in or drifts; nothing pops.
import { THREE, clamp, damp, lerp, rng } from './core.js';
import { U } from './render.js';
import { geoOf, clearAt } from './actors.js';
import { AT } from './tasks.js';

const TAU = Math.PI * 2, ease = t => t * t * (3 - 2 * t);
export class Gifts {
  constructor(c) { Object.assign(this, c); this.on = {}; this.k = {}; this.sh = []; this.pl = null; }
  /** now = false lets it grow in; true for a game picked up again */
  give(k, now) { if (this.on[k]) return; this.on[k] = 1; this.k[k] = now ? 1 : 0; this[k]?.(); }
  take(k) { if (this.on[k]) this.away = k; }
  // a kitten on the delivery box
  cats() { const m = this.kit = new THREE.Mesh(geoOf('cat'), this.mat); m.position.set(0, 1.442, -.83); m.scale.setScalar(.001); this.rider.m.body.add(m); }
  // tubes under the footboard, and their light on the road
  radio() {
    const g = this.glow = new THREE.Group(), tube = new THREE.CylinderGeometry(.014, .014, 1, 6).rotateX(Math.PI / 2); this.tubes = [new THREE.MeshBasicMaterial({ toneMapped: false }), new THREE.MeshBasicMaterial({ toneMapped: false })]; for (const s of [-1, 1]) { const m = new THREE.Mesh(tube, this.tubes[s < 0 ? 0 : 1]); m.position.set(s * .17, .235, -.12); g.add(m); } this.rider.m.body.add(g);
    this.pool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.6).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, k: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uTime,k;varying vec2 v;void main(){float d=1.-smoothstep(.05,1.,length(v));vec3 a=vec3(.05,.75,1.),b=vec3(1.,.12,.6);float s=.5+.5*sin(uTime*.9);gl_FragColor=vec4(mix(mix(a,b,s),mix(b,a,s),smoothstep(-.35,.35,v.x))*d*d*.42*k,1.);}' })); this.pool.position.y = .045; this.pool.renderOrder = 5; this.pool.layers.set(1); this.rider.m.root.add(this.pool);
  }
  // the family jacket, on foot and on the scooter, unless you've bought another colour
  table() { this.walk.wear(); }
  // too many flowers
  garden() {
    const r = rng(808), l = [], [cx, cz] = AT.park; for (let t = 0; t < 900 && l.length < 130; t++) { const a = r() * TAU, d = 6 + Math.sqrt(r()) * 30, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (clearAt(x, z, .35) && this.grass(x, z)) l.push([x, .185, z, r() * TAU, .7 + r() * .7, r()]); }
    this.fl = l; const g = geoOf('flower'); this.beds = new THREE.InstancedMesh(g, this.mat, l.length); this.beds.frustumCulled = false; this.beds.count = l.length; this.scene.add(this.beds); this.grow(this.k.garden);
  }
  grass(x, z) { const dx = x - 53.5, dz = z - 127; return Math.abs(dx) > 3.6 && Math.abs(dz) > 3.6 && Math.hypot(dx, dz) > 9.8 && Math.hypot(dx - 17, dz - 16) > 4.8 && Math.sin(x * .31) + Math.sin(z * .27 + 1.3) > .1; } // off the paths, in drifts, not a grid
  grow(k) { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); this.fl.forEach(([x, y, z, a, s, d], i) => { const e = ease(clamp(k * 1.6 - d * .6, 0, 1)); m.compose(new THREE.Vector3(x, y - .2 * (1 - e), z), q.setFromAxisAngle(Y, a), new THREE.Vector3(1, 1, 1).multiplyScalar(Math.max(.001, s * e))); this.beds.setMatrixAt(i, m); }); this.beds.instanceMatrix.needsUpdate = true; }
  // lanterns on the river; they fade in upstream and out downstream
  river() { const r = rng(515); this.la = Array.from({ length: 46 }, () => [-380 - r() * 34, r() * 220, .35 + r() * .35, r() * TAU, .8 + r() * .5]); this.lan = new THREE.InstancedMesh(geoOf('lantern'), this.mat, 46); this.lan.frustumCulled = false; this.scene.add(this.lan); }
  // fireworks over the river
  sunday() {
    const N = 90, B = 6, p = new Float32Array(N * B * 3), s = new Float32Array(N * B * 2), r = rng(99); for (let i = 0; i < N * B; i++) { const y = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - y * y), v = .8 + r() * .25; p.set([Math.cos(a) * q * v, y * v, Math.sin(a) * q * v], i * 3); s.set([i / N | 0, r()], i * 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 2));
    this.fw = Array.from({ length: B }, (_, i) => new THREE.Vector4(0, -999, 0, 9)); this.fc = Array.from({ length: B }, () => new THREE.Vector4(1, 1, 1, 14)); this.ft = 1; this.fi = 0;
    this.fire = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { b: { value: this.fw }, c: { value: this.fc }, px: { value: 1 } }, vertexShader: `attribute vec2 s;uniform vec4 b[${B}];uniform vec4 c[${B}];uniform float px;varying vec3 k;void main(){vec4 q=b[int(s.x+.5)],o=c[int(s.x+.5)];float t=q.w,u=max(t,0.);vec3 P;float a;
      if(t<0.){P=q.xyz+vec3(0.,t*34.-t*t*6.-s.y*3.,0.);a=smoothstep(-1.6,-1.3,t)*(1.-s.y)*.5;}else{float e=1.-exp(-u*2.4);P=q.xyz+position*o.w*e-vec3(0.,u*u*1.7,0.);a=exp(-u*1.25)*(1.-smoothstep(2.2,3.2,u))*(.7+.3*sin(u*30.+s.y*40.));}
      k=(t<0.?vec3(1.,.75,.4):mix(vec3(1.),o.xyz,smoothstep(0.,.35,u)))*a*1.7;vec4 m=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(px*.55/-m.z,1.5,9.);}`, fragmentShader: 'varying vec3 k;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(k*smoothstep(.5,.0,d),1.);}' })); this.fire.frustumCulled = false; this.fire.layers.set(1); this.fire.renderOrder = 7; this.scene.add(this.fire);
  }
  step(dt, me) {
    const t = this.t = (this.t || 0) + dt, S = this.S; if (this.away) { this.k.cats = Math.max(0, this.k.cats - dt * 2); if (!this.k.cats) { this.kit.removeFromParent(); this.kit = null; this.on.cats = 0; this.away = null; } } for (const k in this.on) if (this.on[k] && this.k[k] < 1 && this.away !== k) { this.k[k] = Math.min(1, this.k[k] + dt * (k === 'garden' ? .16 : .8)); if (k === 'garden') this.grow(this.k[k]); }
    if (this.kit) { const v = Math.abs(this.rider.v); this.kit.scale.setScalar(.62 * ease(this.k.cats)); this.kit.scale.y *= 1 - Math.min(.16, v * .008) + Math.sin(t * 2.1) * .02; this.ky = damp(this.ky || 0, clamp(this.rider.steer * .5, -.5, .5), 4, dt); this.kit.rotation.set(0, this.ky + Math.sin(t * .37) * .35, -this.rider.lean * .45); }
    if (this.glow) { const s = .5 + .5 * Math.sin(U.uTime.value * .9), k = this.k.radio, a = [.05, .75, 1], b = [1, .12, .6], mix = (p, q, u) => p.map((c, i) => lerp(c, q[i], u) * 2.2 * k); this.tubes[0].color.setRGB(...mix(a, b, s)); this.tubes[1].color.setRGB(...mix(b, a, s)); this.pool.material.uniforms.k.value = k; this.pool.visible = !this.rider.m.root.parent || this.rider.m.root.visible; }
    if (this.beds) this.beds.visible = Math.hypot(me.x - AT.park[0], me.z - AT.park[1]) < 160;
    if (this.lan) { const near = me.x < -250; this.lan.visible = near; if (near) { const m = this.lm ||= new THREE.Matrix4(), k = ease(this.k.river); this.la.forEach(([x, z0, v, a, s], i) => { const u = ((z0 + t * v) % 220) / 220, z = -90 + u * 220, e = s * k * ease(clamp(Math.min(u, 1 - u) * 12, 0, 1)); m.makeScale(Math.max(.001, e), Math.max(.001, e), Math.max(.001, e)); m.setPosition(x + Math.sin(t * .22 + a) * 1.1, -.1 + Math.sin(t * 1.1 + a) * .035, z); this.lan.setMatrixAt(i, m); }); this.lan.instanceMatrix.needsUpdate = true; } }
    if (this.fire) { const R = this.fire.material.uniforms; R.px.value = innerHeight * Math.min(2, devicePixelRatio || 1); const near = me.x < -120 && !(S.foot && this.walk.foot.room); let live = 0; this.fw.forEach(q => { q.w += dt; if (q.w < 3.3) live = 1; }); if ((this.ft -= dt) < 0 && near) { this.ft = .7 + Math.random() * 1.7; const i = this.fi = (this.fi + 1) % this.fw.length, c = [[1, .3, .35], [.3, .9, 1], [1, .8, .25], [.8, .4, 1], [.4, 1, .55], [1, .55, .2]][Math.random() * 6 | 0]; if (this.fw[i].w >= 3.3 || this.fw[i].y < -900) { this.fw[i].set(-440 - Math.random() * 60, 42 + Math.random() * 26, clamp(me.z, -200, 200) + (Math.random() - .5) * 120, -1.6); this.fc[i].set(...c, 13 + Math.random() * 9); live = 1; } } this.fire.visible = !!live; }
  }
}

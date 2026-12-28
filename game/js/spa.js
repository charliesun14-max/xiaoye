// What you can do in Slow Tide, the spa on Deck 2 (rooms_spa.js): the pool by the window, the salt room, the showers, ice, tea, warm stone, a robe, and Thida's table. ship.spa1
import { THREE, GB, M, col, clamp, damp, lerp } from './core.js';
import { act, base, ACTS, motion, both } from './acts.js';
import { Actor } from './actors.js';
import { person } from './models.js';
import { money } from './ui.js';
import { SP } from './rooms_spa.js';
import { HotWater } from './hotwater.js';
import { lathe } from './furnish.js';
import { SHINY } from './kit.js';
import { THINGS } from './things.js';
import * as T from './spatext.js';

const { sin, cos, PI, abs, min, max, random, atan2, hypot: hyp, sqrt } = Math, HALF = PI / 2, pick = l => l[random() * l.length | 0], S = [SHINY, 0];
const VS = 'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const N2 = 'float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}';
/** little lamps in a dark ceiling, set like stars: they breathe, and now and then one of them falls. uv is in meters */
const STARS = `precision highp float;varying vec2 vU;varying vec3 vP;uniform float uT;${N2}
void main(){vec2 p=vU;float px=max(length(fwidth(p)),.0004);vec3 c=mix(vec3(.006,.010,.030),vec3(.020,.012,.045),vn(p*.6+3.));c+=vec3(.05,.10,.20)*pow(vn(p*.45+vec2(uT*.012,0.))*vn(p*1.1-vec2(0.,uT*.017)),1.6)*1.1;
for(int k=0;k<2;k++){float g=k==0?.21:.085;vec2 q=p/g+float(k)*17.3,i=floor(q),f=fract(q)-.5;float r=h2(i),b=h2(i+7.7);vec2 o=(vec2(h2(i+1.3),h2(i+2.9))-.5)*.7;float d=length((f-o)*g),R=(k==0?.0052:.0026)*(.6+b),w=max(R,px*.9);float a=smoothstep(w,w*.35,d)*min(1.,(R*R)/(w*w)*1.6);float on=step(k==0?.38:.55,r);vec3 h=mix(vec3(1.,.84,.62),vec3(.68,.84,1.),h2(i+5.1));c+=h*a*on*(1.4+1.5*sin(uT*(.35+b*.9)+r*40.))*(k==0?1.2:.75);}
float t=mod(uT,19.),n=floor(uT/19.);vec2 s=vec2(h2(vec2(n,1.))*3.6+.8,h2(vec2(n,2.))*2.6+2.4),dr=normalize(vec2(.8,-.45-h2(vec2(n,3.))*.4)),v=p-s-dr*t*3.2;float al=dot(v,-dr),ac=abs(dot(v,vec2(-dr.y,dr.x)));c+=vec3(.9,.95,1.)*step(t,1.1)*smoothstep(.0,.05,al)*smoothstep(.85,.0,al)*smoothstep(max(.006,px),0.,ac)*1.6*(1.-t/1.1);
gl_FragColor=vec4(c,1.);}`;
/** water coming down a wall of split slate */
const FALL = `precision highp float;varying vec2 vU;varying vec3 vP;uniform float uT;${N2}
void main(){vec2 p=vU;float row=floor(p.y/.115+vn(vec2(p.x*1.3,floor(p.y/.115)))*.35),j=h2(vec2(row,3.)),cx=floor(p.x/(.35+j*.4)+j*7.);float st=h2(vec2(row,cx)),fy=fract(p.y/.115),px=max(length(fwidth(p)),.0005);
vec3 c=mix(vec3(.045,.058,.060),vec3(.115,.128,.122),st)*(.75+.5*vn(p*vec2(9.,34.)));float lip=smoothstep(.16,.0,fy)*(1.-smoothstep(.01,.05,px));c*=1.-.55*lip;
float w=vn(vec2(p.x*7.+vn(vec2(p.x*3.,p.y*1.5))*1.6,p.y*1.5+uT*1.9))*.6+vn(vec2(p.x*23.,p.y*3.2+uT*3.4))*.4;float th=smoothstep(.42,.78,w),fi=vn(vec2(p.x*70.,p.y*6.+uT*5.2));float top=clamp(p.y/2.62,0.,1.);vec3 li=vec3(1.,.80,.52)*(.10+1.05*pow(top,2.6))+vec3(.16,.42,.52)*pow(1.-top,3.)*.9;
c=c*(.35+li*2.4)+li*(th*.34+pow(th*fi,2.)*1.0*(1.-smoothstep(.004,.02,px)));c+=li*.5*lip*smoothstep(.5,.9,w);gl_FragColor=vec4(c,1.);}`;
/** the bowl under your face: dark water, a flame looking up at you, and a ring that opens and closes */
const BOWL = `precision highp float;varying vec2 vU;varying vec3 vP;uniform float uT,uB,uG;${N2}
void main(){vec2 p=vU*2.-1.;float r=length(p);vec2 q=p+.018*vec2(sin(p.y*17.+uT*1.3),cos(p.x*15.-uT*1.1))+.03*(vec2(vn(p*4.+uT*.3),vn(p*4.-uT*.27))-.5);vec3 c=mix(vec3(.022,.060,.066),vec3(.004,.014,.020),smoothstep(0.,1.,r));
vec2 f=q-vec2(.34,.30);c+=vec3(1.,.62,.24)*exp(-dot(f,f)*46.)*1.5+vec3(1.,.55,.2)*exp(-dot(f,f)*7.)*.20;float R=.16+uB*.60,d=abs(length(q)-R);c+=vec3(.42,.92,.86)*uG*(exp(-d*d*620.)*.95+exp(-d*7.)*.13)*(.55+.45*uB);c+=vec3(.10,.24,.24)*uG*smoothstep(R,0.,length(q))*.35;
c+=vec3(.75,.85,.85)*pow(max(0.,sin(length(q-vec2(-.4,-.2))*30.-uT*2.2))*exp(-length(q-vec2(-.4,-.2))*3.6),6.)*.22;gl_FragColor=vec4(c,1.);}`;
/** rain that falls inside a shower: all of it is done on the graphics card. x,z: where a drop falls, y: which end of it this is */
const RAINV = 'attribute vec4 aD;varying float vA;uniform float uT,uK,uH;void main(){vec3 p=position;float y=mod(aD.x-uT*aD.y,uH),a=y+p.y*aD.z;vec4 w=modelMatrix*vec4(p.x,a,p.z,1.);vA=step(aD.w,uK)*smoothstep(0.,.05,a)*step(a,uH)*smoothstep(.12,.42,length(w.xz-cameraPosition.xz));gl_Position=projectionMatrix*viewMatrix*w;if(vA<=0.)gl_Position=vec4(2.,2.,2.,1.);}', RAINF = 'precision highp float;varying float vA;uniform vec3 uC;void main(){gl_FragColor=vec4(uC,vA*.42);}';
/** cold mist, in sheets one behind the other */
const MIST = `precision highp float;varying vec2 vU;varying vec3 vP;uniform float uT,uK;${N2}
void main(){vec2 p=vU*1.5+vP.xz*3.7;float a=vn(p+vec2(uT*.11,-uT*.23))*.55+vn(p*2.3+vec2(-uT*.19,-uT*.37))*.3+vn(p*5.1-uT*.21)*.15;a=smoothstep(.30,.95,a)*smoothstep(0.,.25,vU.x)*smoothstep(1.4,1.15,vU.x)*smoothstep(2.6,1.9,vU.y);a*=smoothstep(.05,.3,length(vP.xz-cameraPosition.xz));gl_FragColor=vec4(.62,.80,.95,a*uK*.15);}`;

Object.assign(ACTS, {
  szknead: motion(2.6, [[0, both(-1.0, -.62, -.06, { b: .24, n: .22 })], [.3, both(-1.16, -.3, -.02, { b: .38, n: .26 })], [.55, both(-1.08, -.42, -.12, { b: .34, n: .24 })], [1, both(-1.0, -.62, -.06, { b: .24, n: .22 })]], { loop: 1 }),

  szhead: motion(3.2, [[0, both(-.62, -.34, .03, { b: .36, n: .34 })], [.5, both(-.72, -.26, -.03, { b: .40, n: .36 })], [1, both(-.62, -.34, .03, { b: .36, n: .34 })]], { loop: 1 }),
});
/** a big towel, folded over two hands */
THINGS.sztowel = g => { const c = col('#fbf8f2'), d = col('#e4dccb'); for (let i = 0; i < 4; i++) { const h = .034, y = -.02 + i * .036, w = .185 - (i % 2) * .006, z = .125; g.cube(0, y, .02, w * 2, h, z * 2, i % 2 ? d : c, .02); g.geo(new THREE.CylinderGeometry(h / 2, h / 2, w * 2, 10), M(0, y, .02 + z, 0, 0, HALF), i % 2 ? d : c, .02); } };
const NOTES = [196, 220, 261.6, 293.7, 329.6, 392, 440], CRADLE = [SP.table[0], SP.table[1] + 1.07], LEFT = [SP.table[0] - .53, SP.table[1] + .98], RIGHT = [SP.table[0] + .53, SP.table[1] + .98], HEAD = [SP.table[0], -14.16], REST1 = [8.55, -14.35], L4 = ['hot', 'cold', 'rest', 'tea'];
/** a frangipani flower, seen from above */
function flower() {
  const g = new GB(), a0 = col('#f6b63a'), b0 = col('#fff6e6'), c0 = col('#ffe4dc'); for (let p = 0; p < 5; p++) { const a = p * PI * .4, v0 = g.v, n = 5, m = 6; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = j / m, v = i / n * 2 - 1, w = .0225 * sin(PI * (.14 + u * .8)) ** .8, x0 = v * w + u * u * .006, r = .004 + u * .056, y = .006 + .011 * sin(u * 2.3) + v * .0045 * (1 - u * .4) - v * v * .003, C = u < .42 ? a0.map((q, l) => q + (b0[l] - q) * (u / .42) ** 1.3) : b0.map((q, l) => q + (c0[l] - q) * (u - .42) * abs(v) * 1.4); g.vx(cos(a) * r - sin(a) * x0, y, -(sin(a) * r + cos(a) * x0), cos(a) * -.2 - sin(a) * v * .35, .92, sin(a) * .2 - cos(a) * v * .35, C, .16, [0, 0]); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = v0 + j * (n + 1) + i, b = q + 1, c = q + n + 1, d = c + 1; g.tri(q, c, d); g.tri(q, d, b); } } return g.build();
}
const quads = l => { const P = [], V = [], I = []; for (const [p, w, h] of l) { const v = P.length / 3; p.forEach(q => P.push(...q)); V.push(0, 0, w, 0, w, h, 0, h); I.push(v, v + 1, v + 2, v, v + 2, v + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(V), 2)); g.setIndex(I); return g; };

export class Spa {
  constructor(c) { Object.assign(this, c); this.t = 0; this.dt = 0; this.at = null; this.run = null; this.G = null; this.rk = [0, 0]; this.jet = 0; const S1 = this; this.hw = new HotWater({ ship: this.ship, scene: this.scene, foot: this.walk.foot, P: { get spa() { return S1.R; } }, get hour() { return S1.env.hour; }, get at() { return S1.at === 'pool' ? 'bath' : null; } }, [{ key: 'spa', at: [SP.pool.x, SP.pool.y, SP.pool.z], s: [SP.pool.hx, SP.pool.hz, 1.05], b: [.5, .42], li: [[.40, .36, .31], [.82, .86, .88]] }]); }
  get R() { return this.room ||= this.ship.rooms.find(q => q.key === 's_spa'); }
  get p1() { return this.ship.pent1; }
  /** v: visits, r: how far round you are, n: how often you've been all the way, paid: a treatment that's waiting, mine: what you wore before the robe */
  get sv() { return this.p1.pn.spa ||= { v: 0, r: 0, n: 0, paid: null, tale: 0, told: 0, mine: null }; }
  /** in a robe now: not if you've changed somewhere else since */
  get robed() { const o = this.S.outfit; return !!this.sv.mine && o?.top?.[1] === '#f4efe4' && o?.legs?.[1] === '#f4efe4'; }
  get rich() { return !!this.p1.yours; }
  w(x, z) { return this.ship.spot(this.R, x, z); }
  say(who, t, ms) { this.ui.toast(who[0], t, ms || min(9000, 2600 + t.length * 46)); }
  you(t, ms = 6500) { this.ui.toast('You', t, ms); }
  *wait(s) { for (let t = 0; t < s; t += this.dt) yield; }
  // ================= the room comes and goes =================
  come(R, B) {
    this.B = B; const s = R.built.g, G = this.G = new THREE.Group(), H = R.H || 3.4, h = H - .014, P = SP.pool, n = SP.nh; G.position.set(R.x, R.fy, R.z); G.rotation.y = R.yaw; G.userData.sea = 1; void s; void n;
    const q = (x0, x1, z0, z1) => [[[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], x1 - x0, z1 - z0], sm = (f, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: f, uniforms: { uT: { value: 0 }, ...u } });
    this.stars = new THREE.Mesh(quads([q(.2, 4.6, P.z - 2.75, P.z + 2.75), q(.06, SP.salt.x1 - .06, -SP.d + .06, SP.salt.z - .08), q(SP.quiet.x0 + .1, SP.w - .06, -SP.d + .06, SP.quiet.z - .1)]), sm(STARS)); G.add(this.stars);
    { const [x, z, w, y1] = SP.fall; this.fall = new THREE.Mesh(quads([[[[x, .3, z - w / 2], [x, .3, z + w / 2], [x, .3 + y1, z + w / 2], [x, .3 + y1, z - w / 2]], w, y1]]), sm(FALL)); G.add(this.fall); }
    // the bowl under the table
    const g = new GB(); lathe(g, 0, 0, 0, [[.17, 0], [.2, .012], [.245, .07], [.268, .128], [.268, .136], [.25, .136], [.238, .1]], '#6a6a62', 44, .05, S); g.geo(new THREE.CylinderGeometry(.034, .03, .012, 20), M(.08, .108, -.07), col('#c9a86a'), .1, S); g.ball(.08, .121, -.07, .0075, col('#ffd79a'), 4, undefined, 1.8, 10); this.bowl = this.p1.mesh(g.build(), R, ...[CRADLE[0], 0, CRADLE[1]]); const wg = new THREE.CircleGeometry(.246, 48); wg.rotateX(-HALF); this.bw = new THREE.Mesh(wg, sm(BOWL, { uB: { value: 0 }, uG: { value: 0 } })); this.bw.position.set(CRADLE[0], .104, CRADLE[1]); G.add(this.bw);
    const fg = flower(); this.fl = [0, 1, 2, 3, 4].map(i => { const m = new THREE.Mesh(fg, this.p1.mat(R)); m.scale.setScalar(.86 + (i % 3) * .12); m.userData = { a: i * 1.26 + .4, r: .13 + (i % 2) * .05, s: .05 + i * .013 }; G.add(m); return m; });
    // Thida
    const [tx, tz] = this.w(...REST1), a = this.th = new Actor(this.scene, { f: 1, bun: 1, wear: 'polo', shirt: '#2c4a48', pants: '#1c2a2a', shoe: '#e8e2d6', hair: '#14110f', skin: '#c98f62', h: .95, seed: 'thida' }, tx, tz, R.yaw + HALF, R.fy); a.face = R.yaw + HALF; a.m.userData.sea = 1; a.m.material = person.indoor(B.mat.uniforms); base(a.m, 'tend'); this.scene.add(G);
  }
  go() { this.stop(); this.B = null; this.scene.remove(this.G); this.G.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o !== this.fl[0] && !this.fl.includes(o)) o.material.dispose(); } }); this.G = null; this.scene.remove(this.bowl); this.bowl.geometry.dispose(); this.scene.remove(this.th.m); this.th.m.geometry.dispose(); this.th = null; this.wet(null); this.sm = null; }
  stop() { this.run = null; this.way = null; }
  // ================= every frame =================
  step(dt) {
    this.dt = dt; const R = this.R; if (!R) return; const B = R.built, on = B && R.shown; if (on && this.B !== B) { if (this.B) this.go(); this.come(R, B); } else if (!on && this.B) this.go(); this.hw.step(dt); if (!this.B) return; const t = this.t = (this.t + dt) % 3800, f = this.walk.foot, here = f.room === R;
    this.stars.material.uniforms.uT.value = t; this.fall.material.uniforms.uT.value = t; const u = this.bw.material.uniforms; u.uT.value = t; u.uB.value = this.rk[0]; u.uG.value = this.rk[1]; for (const m of this.fl) { const q = m.userData, a = q.a + t * q.s; m.position.set(CRADLE[0] + cos(a) * q.r, .105 + sin(t * 1.3 + q.a) * .0012, CRADLE[1] + sin(a) * q.r * .92); m.rotation.set(sin(t * .9 + q.a) * .05, q.a * 3 + t * q.s * 1.4, cos(t * .8 + q.a) * .05); if (m.material !== this.p1.mat(R)) m.material = this.p1.mat(R); } if (this.bowl.material !== this.p1.mat(R)) this.bowl.material = this.p1.mat(R);
    this.th.step(dt); if (this.rn) { const q = this.rn, v = q.material.uniforms; v.uT.value = t; q.k = clamp(q.k + (q.on ? dt * 1.1 : -dt * 1.5), 0, 1); v.uK.value = q.k; if (this.ms) { const w = this.ms.material.uniforms; w.uT.value = t; w.uK.value = q.k; } if (!q.on && !q.k) this.wet(null); } if (this.run && this.run.next().done) this.run = null; if (here) this.hear(dt, f);
  }
  /** slow notes from nowhere, and water */
  hear(dt, f) {
    const s = this.snd; if (!s.ok) return; const t = s.c.currentTime, [x, z] = [(f.x - this.R.x) * this.R.tx + (f.z - this.R.z) * this.R.tz, (f.x - this.R.x) * this.R.nx + (f.z - this.R.z) * this.R.nz]; if ((this.nq = (this.nq ?? 1) - dt) < 0) { this.nq = 2.6 + random() * 3.4; const n = pick(NOTES) * (random() < .3 ? .5 : 1), v = this.at === 'mass' ? .030 : .020; s.osc('sine', n, t, 4.4, v, s.sfx, { a: .5, d: 3.4, s: .1, r: .5 }); s.osc('sine', n * 2.003, t + .1, 3, v * .28, s.sfx, { a: .4, d: 2.4, s: 0, r: .3 }); }
    if ((this.fq = (this.fq ?? 0) - dt) < 0) { this.fq = .62; const d = hyp(x - SP.fall[0], z - SP.fall[1]), v = .034 / (1 + d * d * .16); if (v > .002) { s.noise(t, 1.1, v, 'bandpass', 2100 + random() * 500, .5, s.sfx); s.noise(t, 1.1, v * .8, 'lowpass', 600, .5, s.sfx); } } if ((this.dq = (this.dq ?? 3) - dt) < 0) { this.dq = 1.6 + random() * 5; const n = 900 + random() * 900; s.osc('sine', n, t, .09, .014, s.sfx, { to: n * 1.7, a: .002, d: .07, s: 0, r: .02 }); }
  }
  // ================= getting there on your own feet =================
  *walkTo(l) {
    const f = this.walk.foot, S1 = this.S, k = this.inp.k, I = this.inp; for (const [i, q] of l.entries()) { const [x, z] = this.w(...q); f.auto = { x, z }; let t = 0; for (;;) { const d = hyp(x - f.x, z - f.z); if (d < (i < l.length - 1 ? .4 : .24) || t > 2.5 + d && t > 5) break; if (S1.mode !== 'ride' || f.room !== this.R || t > .5 && (k.KeyW || k.KeyA || k.KeyS || k.KeyD || k.ArrowUp || k.ArrowDown || abs(I.tx || 0) > .4 || abs(I.ty || 0) > .4)) { f.auto = null; return false; } if (!f.auto) f.auto = { x, z }; t += this.dt; yield; } } f.auto = null; return true;
  }
  /** you did one of the four things. In the right order they add up */
  mark(k) {
    const s = this.sv, i = L4.indexOf(k); if (i !== s.r) { if (k === 'hot') { s.r = 1; this.keep(); } return; } s.r = (i + 1) % 4; if (s.r === 0) { s.n++; this.walk.did('spa round'); this.record?.()?.add?.('spa', 1); this.fin = 1; this.walk.wait(() => { this.walk.fx('zip'); this.say(T.SUNNIVA, T.ROUND.tea); }, 2600); } else if (s.n < 3) this.walk.wait(() => this.say(T.SUNNIVA, T.ROUND[k]), 1800); this.keep();
  }
  keep() { this.ship.keep(); }
  look(at, v, o = {}) { this.at = at; this.ship.look(this.R, v, { fov: 70, ...o, end: () => { this.at = null; o.end?.(); } }); }
  // ================= what E says and does =================
  text(a) {
    const s = this.sv; if (this.at || this.run) return ''; switch (a.id) { case 'szpool': return 'Get into the pool'; case 'szbed': return 'Lie down on the warm stone'; case 'szsalt': return 'Sit down in the salt room'; case 'szstorm': return 'Step into the warm storm'; case 'szfog': return 'Step into the cold fog'; case 'szice': return 'Take a handful of ice'; case 'sztea': return 'Have a cup of tea'; case 'szrobe': return this.robed ? 'Put your own clothes back on' : 'Change into a robe'; case 'szmass': return this.rich || s.paid ? 'Lie down on Thida\'s table' : 'Thida\'s table'; } return '';
  }
  do(a) {
    if (this.at || this.run) return true; const go = g => { this.run = g; }; if (!this.sv.told) { this.sv.told = 1; this.sv.v++; this.keep(); }
    switch (a.id) { case 'szpool': go(this.pool()); break; case 'szbed': go(this.bed()); break; case 'szsalt': go(this.salt()); break; case 'szstorm': go(this.shower(1)); break; case 'szfog': go(this.shower(0)); break; case 'szrobe': this.robe(); break; case 'szmass': this.table(); break;
      case 'szice': this.walk.body('wash', { T: 2.2 }); this.crunch(); this.walk.wait(() => { this.you(pick(T.ICE)); this.walk.fx('zip'); this.mark('cold'); }, 1500); this.walk.did('spa ice'); break; case 'sztea': this.walk.body('drink', { after: 1 }); this.walk.wait(() => { this.you(pick(T.TEA)); this.walk.fx('calm'); this.mark('tea'); }, 1700); this.walk.did('spa tea'); break; } return true;
  }
  crunch() { const s = this.snd; if (!s.ok) return; const t = s.c.currentTime; for (let i = 0; i < 9; i++) s.noise(t + i * .16 + random() * .05, .07, .07, 'highpass', 3000 + random() * 2500, .8, s.sfx); }
  // ---------------- the pool, the stone, the salt
  *pool() {
    if (!(yield* this.walkTo([[4.15, SP.pool.z]]))) return; const V = this.ship.voyage, d = this.env.hour > 30 && this.env.hour < 41 || this.env.hour > 6 && this.env.hour < 17.5, L = V.at === 'dock' ? T.POOLPORT : d ? T.POOLDAY : T.POOL; let n = 0, q = 0; this.snd.splash?.(.3); this.walk.did('spa pool');
    this.look('pool', [2.22, 1.05, SP.pool.z + .1, -HALF], { fov: 74, pitch: -.05, glide: 1.9, tip: 'Drag to look around. E to get out.', end: () => { this.snd.splash?.(.25); }, view: (dt, c) => this.float(dt, c) }); this.lt = 0;
    while (this.at === 'pool') { this.lt += this.dt; if ((q -= this.dt) < 0) { q = 2.4 + random() * 3; this.snd.splash?.(.03 + random() * .04); } if (this.S.mode === 'sit') { if (n < L.length && this.lt > 5 + n * 17) { this.you(L[n++]); if (n === 1) this.walk.fx('calm'); } if (this.lt > 14 && !this.hd) { this.hd = 1; this.mark('hot'); } } yield; } this.hd = 0;
  }
  /** you float a little */
  float(dt, c) { const s = this.walk.seat, t = this.t; c.position.set(...[0, 1, 2].map(i => this.eye0?.[i] ?? 0)); if (!this.eyeOf || this.eyeOf !== s) { this.eyeOf = s; const [x, z] = this.w(2.22, SP.pool.z + .1); this.eye0 = [x, this.R.fy + 1.05, z]; } c.position.set(this.eye0[0], this.eye0[1] + sin(t * .9) * .012 + sin(t * 1.7) * .005, this.eye0[2] + sin(t * .37) * .02); c.up.set(0, 1, 0); c.rotation.set(s.pitch + sin(t * .7) * .004, s.yaw + PI, sin(t * .53) * .006, 'YXZ'); }
  *bed() {
    if (!(yield* this.walkTo([[3.3, SP.bed[1] + .02]]))) return; let n = 0, t = 0; this.walk.body('sit'); this.look('bed', [2.7, 1.17, SP.bed[1], -HALF], { fov: 68, pitch: -.03, glide: 1.7 }); this.walk.did('spa stone'); while (this.at === 'bed') { t += this.dt; this.lb = t; if (n < 3 && t > 5 + n * 15) this.you(T.BED[n++]); if (t > 11 && !this.hd) { this.hd = 1; this.walk.fx('calm'); this.mark('rest'); } yield; } this.hd = 0;
  }
  *salt() {
    if (!(yield* this.walkTo([[3.95, -13.3], [3.9, -14.35], [1.5, -14.75], [1.0, -15.2]]))) return; let n = 0, t = 0; this.walk.body('sit'); this.look('salt', [.62, 1.2, -15.3, HALF - .1], { fov: 76, pitch: -.05, glide: 1.3 }); this.walk.did('spa salt'); const B = this.B, [x, z] = this.w(2.75, -15.6), l = [[0, .5, .4, 1.1], [-.9, .4, .1, 1.0], [.9, .5, -.3, 1.1]].map(([a, y, b, s]) => ({ x: x + a, y: this.R.fy + y, z: z + b, s }));
    while (this.at === 'salt') { const o = t; t += this.dt; if (o < 6 && t >= 6 || o < 32 && t >= 32) { const s = this.snd; if (s.ok) { s.noise(s.c.currentTime, 2.4, .12, 'highpass', 3000, .5, s.sfx); } B.steam.push(...l); } if (o < 18 && t >= 18 || o < 44 && t >= 44) this.unsteam(B, l); if (n < 3 && t > 4 + n * 14) this.you(T.SALT[n++]); if (t > 13 && !this.hd) { this.hd = 1; this.walk.fx('calm'); this.mark('hot'); } yield; } this.hd = 0; this.unsteam(B, l);
  }
  unsteam(B, l) { for (const q of l) { const i = B.steam.indexOf(q); if (i >= 0) B.steam.splice(i, 1); } }
  // ---------------- weather
  /** rain in one of the niches. on: 1 warm and heavy, 0 cold and fine */
  wet(kind) {
    if (kind === null) { if (this.rn) { for (const m of [this.rn, this.ms]) if (m) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } this.rn = this.ms = null; } return; } this.wet(null); const n = kind ? 420 : 520, P = [], D = [], I = [], w = kind ? .0013 : .0007; for (let i = 0; i < n; i++) { const x = (random() - .5) * .76, z = (random() - .5) * .76, d = [random() * 9, kind ? 3.6 + random() * 1.3 : .75 + random() * .5, kind ? .10 + random() * .2 : .012 + random() * .02, random()]; for (const [a, b] of [[w, 0], [0, w]]) { const v = P.length / 3; for (const [s, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(x + a * s, y, z + b * s); D.push(...d); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aD', new THREE.BufferAttribute(new Float32Array(D), 4)); g.setIndex(I); const m = this.rn = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: RAINV, fragmentShader: RAINF, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uK: { value: 0 }, uH: { value: 2.5 }, uC: { value: new THREE.Color(...(kind ? [1.1, .92, .7] : [.8, 1.0, 1.15])) } } })), [X, Z] = this.w(SP.w - .62, (kind ? SP.storm : SP.fog)[1]); m.position.set(X, this.R.fy + .01, Z); m.rotation.y = this.R.yaw; m.frustumCulled = false; m.userData.sea = 1; m.renderOrder = 4; m.layers.set(1); m.k = 0; m.on = 1; this.scene.add(m);
    if (!kind) { const l = [.12, .24, .36, .48, .6, .72].map(d => [[[-d, 0, -.7], [-d, 0, .7], [-d, 2.55, .7], [-d, 2.55, -.7]], 1.4, 2.55]), f = this.ms = new THREE.Mesh(quads(l), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: MIST, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uK: { value: 0 } } })); f.position.copy(m.position); f.rotation.y = m.rotation.y; f.userData.sea = 1; f.renderOrder = 5; f.layers.set(1); this.scene.add(f); }
  }
  *shower(warm) {
    const z = (warm ? SP.storm : SP.fog)[1], s = this.snd; if (!(yield* this.walkTo([[7.75, z]]))) return; this.wet(warm); this.look('shower', [SP.w - .56, 1.58, z, -HALF], { fov: 76, pitch: .04, glide: 1.1, tip: 'Drag to look around. E to step out.', end: () => { if (this.rn) this.rn.on = 0; } }); this.walk.did(warm ? 'spa storm' : 'spa fog'); let t = 0, q = 0, n = 0, th = 4.5; const B = this.B, [x, Z] = this.w(SP.w - .7, z), l = (warm ? [[.2, .3, -.2], [.1, .9, .2]] : [[.35, .5, -.3], [.3, 1.0, .3], [-.2, .2, .1], [.5, 1.3, -.1], [.2, 1.5, .25], [.6, .8, .1]]).map(([a, y, b]) => ({ x: x - a, y: this.R.fy + y, z: Z + b, s: warm ? .5 : 1.25 })); B.steam.push(...l);
    while (this.at === 'shower') { t += this.dt; if (s.ok && (q -= this.dt) < 0) { q = .42; const c = s.c.currentTime; if (warm) { s.noise(c, .8, .11, 'bandpass', 1500 + random() * 700, .4, s.sfx); s.noise(c, .8, .06, 'highpass', 4200, .5, s.sfx); } else s.noise(c, .8, .045, 'highpass', 5200, .5, s.sfx); } if (warm && t > th) { th = t + 9 + random() * 7; s.thunder?.(.4, 160); this.flash = .5; } if (this.flash > 0 && this.rn) { this.flash -= this.dt; const e = 1 + 2.4 * max(0, sin(this.flash * 26)) * this.flash * 2; this.rn.material.uniforms.uC.value.setRGB(1.1 * e, .92 * e, .7 * e); } if (!n && t > 1.8 || n === 1 && t > 12) this.you((warm ? T.STORM : T.FOG)[n++]); if (!this.hd && t > 4) { this.hd = 1; this.walk.fx(warm ? 'calm' : 'zip'); if (!warm) this.mark('cold'); } if (t > 45) this.walk.stand(); yield; } this.hd = 0; this.unsteam(B, l);
  }
  // ---------------- a robe
  robe() {
    const S1 = this.S, s = this.sv, st = this.walk.stores; if (!st) return; this.ship.dark(900, () => { if (this.robed) { S1.outfit = s.mine; s.mine = null; } else { s.mine = { ...(S1.outfit || {}) }; S1.outfit = { top: ['long', '#f4efe4'], legs: ['shorts', '#f4efe4'], shoes: ['shoes', '#f4efe4'], bag: ['none'] }; } st.wear(S1.outfit); this.save?.(); this.keep(); this.walk.wait(() => this.you(s.mine ? T.ROBE.on : T.ROBE.off, 5200), 900); }); this.walk.did('spa robe');
  }
  // ================= Thida's table =================
  table() { const s = this.sv; if (s.paid) { this.run = this.mass(T.LIST.find(q => q.k === s.paid) || T.LIST[0]); return; } if (this.rich) return this.choose(T.THIDA, k => { this.run = this.mass(k); }); this.say(T.THIDA, T.NOTPAID); }
  choose(who, f) { const sh = this.ship; sh.open(); sh.choose(who[0], who[1], T.ASK.pick, [...T.LIST.map(q => this.rich ? q.n : `${q.n}, ${money(q.p)}`), T.ASK.none], i => { sh.shut1(); const q = T.LIST[i]; if (q) f(q); }); }
  /** she walks round the head of the table, never across it */
  *step2(to, yaw) { const a = this.th, l = [to]; base(a.m, null); a.face = null; const cur = this.side1; if (cur && to !== HEAD && cur !== HEAD && cur !== to) l.unshift([cur === LEFT ? LEFT[0] : RIGHT[0], -14.02], [to[0], -14.02]); a.go([[a.x, a.z], ...l.map(q => this.w(...q))], .8); while (a.path) yield; this.side1 = to; a.face = this.R.yaw + yaw; yield* this.wait(.5); }
  gong(f = 220, v = .1) { const s = this.snd; if (!s.ok) return; const t = s.c.currentTime; for (const [r, g, d] of [[1, 1, 7], [2.71, .5, 4.5], [5.12, .22, 2.6], [1.004, .7, 7]]) s.osc('sine', f * r, t, d, v * g, s.sfx, { a: .012, d: d * .9, s: 0, r: .3 }); }
  *mass(q) {
    const s = this.sv, W = this.walk, a = this.th, R = this.R, first = !s.seen, G1 = this.ship.games; if (!(yield* this.walkTo([[6.3, -13.0], [6.4, -14.2], [6.95, -15.2]]))) return; s.paid = null; s.seen = 1; this.keep(); W.body('sit'); W.did('spa massage'); this.side1 = null; this.cam = { p: [CRADLE[0], .84, CRADLE[1] - .01], th: 0, ti: .11, k: 0 }; this.amp = 0; this.br = 0; this.fo = 66; let ask = 0;
    this.look('mass', [CRADLE[0], .84, CRADLE[1], 0], { fov: 66, pitch: -1.3, glide: 2.4, len: 1e9, stick: 1, tip: 'Lie still. E to ask her to stop.', label: () => 'Ask her to stop', fire: () => { ask = 1; }, view: (dt, c) => this.lie(dt, c), end: () => { G1.hud(''); this.rk[1] = 0; this.th && (this.th.back = 1); } }); const me = this;
    const beat = function* (t) { for (let e = 0; e < t; e += me.dt) { if (ask && me.S.mode === 'sit') { ask = 0; const h = G1.last; void h; const i = yield* me.p1.sitAsk(...T.THIDA, 'Shall I stop?', ['No, go on', 'Yes. Thank you']); if (i === 1) { W.stand(); return; } } if (me.at !== 'mass') return; yield; } }, on = () => this.at === 'mass';
    yield* beat(2.6); if (!on()) return this.home(a); this.gong(); yield* beat(1.2); this.say(T.THIDA, first ? T.TABLE.who : q.go); yield* this.step2(LEFT, HALF); yield* beat(first ? 3.6 : 2); if (first && on()) { this.say(T.THIDA, q.go); yield* beat(4.6); }
    base(a.m, 'szknead'); this.amp = 1; this.rub(q); yield* beat(3.4); if (on()) this.say(T.THIDA, pick(T.TABLE.start)); yield* beat(7.5); if (!on()) return this.home(a);
    { const i = yield* this.p1.sitAsk(...T.THIDA, T.TABLE.press, T.TABLE.p); if (i >= 0) { this.amp = [.55, 1, 1.7][i]; this.say(T.THIDA, T.TABLE.pr[i]); } } yield* beat(6); if (!on()) return this.home(a); this.say(T.THIDA, T.TABLE.tales[s.tale++ % T.TABLE.tales.length], 9000); this.keep(); yield* beat(3); if (on()) { this.amp *= .5; yield* this.step2(RIGHT, -HALF); base(a.m, 'szknead'); this.amp *= 2; } yield* beat(7); if (!on()) return this.home(a);
    // breathing with her
    const am = this.amp; this.amp = .35; this.say(T.THIDA, T.TABLE.breath); yield* beat(4.6); const pad = this.pad?.()?.on, H0 = this.inp.touch ? 'Left thumb up to breathe in, let go to breathe out' : pad ? 'Left stick up to breathe in, let go to breathe out' : 'Hold W to breathe in, let go to breathe out'; let sum = 0, cnt = 0; for (let n = 0; n < 5 && on(); n++) for (let t = 0; t < 7.6 && on(); t += this.dt) {
      const v = t < 3.2 ? .5 - .5 * cos(PI * t / 3.2) : t < 3.8 ? 1 : .5 + .5 * cos(PI * min(1, (t - 3.8) / 3.4)), k = this.inp.k, [, sy] = W.stick(), up = k.KeyW || k.ArrowUp || sy > .35; this.br = clamp(this.br + (up ? this.dt / 3.0 : -this.dt / 3.2), 0, 1); const e = 1 - min(1, abs(this.br - v) * 1.7); if (n) { sum += e * this.dt; cnt += this.dt; } this.rk[0] = v; this.rk[1] = damp(this.rk[1], .45 + e * .85, 3, this.dt); const o = t - this.dt; if (o <= 0) { G1.hud(n ? T.TABLE.bi : H0); this.air(1); } if (o < 3.6 && t >= 3.6) { if (n) G1.hud(T.TABLE.bo); this.air(0); } yield; if (ask) { ask = 0; }
    } G1.hud(''); if (!on()) return this.home(a); const sc = cnt ? sum / cnt : 0; this.say(T.THIDA, sc > .72 ? T.TABLE.good : sc > .4 ? T.TABLE.mid : T.TABLE.bad); this.amp = am; for (let t = 0; t < 4 && on(); t += this.dt) { this.rk[1] = damp(this.rk[1], 0, 1.5, this.dt); this.br = damp(this.br, 0, 1, this.dt); yield; } if (!on()) return this.home(a);
    // on your back, looking at the stars
    this.amp = 0; base(a.m, null); this.say(T.THIDA, T.TABLE.turn); yield* beat(1.6); if (!on()) return this.home(a); const c0 = this.cam; for (let t = 0; t < 3.2 && on(); t += this.dt) { const e = min(1, t / 3), k = e * e * (3 - 2 * e); this.cam = { p: [c0.p[0] + sin(k * PI) * .13, lerp(.84, .93, k) + sin(k * PI) * .07, lerp(CRADLE[1], CRADLE[1] - .14, k)], th: -k * PI, ti: lerp(.11, -.12, k), k }; yield; } if (!on()) return this.home(a); yield* this.step2(HEAD, PI); base(a.m, 'szhead'); this.amp = .4; for (let t = 0; t < 1.6 && on(); t += this.dt) { this.cam.ti = damp(this.cam.ti, .2, 1.8, this.dt); yield; } yield* beat(2); if (on()) this.say(T.THIDA, pick(T.TABLE.head)); yield* beat(13); if (!on()) return this.home(a);
    this.amp = 0; base(a.m, null); this.gong(196, .12); this.say(T.THIDA, sc > .72 ? T.TABLE.end[0] : T.TABLE.end[1]); yield* beat(5.5); if (on()) W.stand(); W.fx(q.fx); if (sc > .72) W.wait(() => W.fx(q.fx === 'zip' ? 'calm' : 'zip'), 5200); W.wait(() => this.you(pick(T.TABLE.out)), 1800); this.record?.()?.add?.('massage', 1); this.mark('hot'); void R; yield* this.home(a);
  }
  *home(a) { this.amp = 0; if (!a.m) return; yield* this.wait(1.2); const l = this.side1 === LEFT ? [[LEFT[0], -14.02], [RIGHT[0] + .1, -14.02]] : []; base(a.m, null); a.face = null; a.go([[a.x, a.z], ...[...l, REST1].map(q => this.w(...q))], .8); while (a.path) yield; a.face = this.R.yaw + HALF; this.side1 = null; base(a.m, 'tend'); }
  /** her hands */
  rub(q) { const s = this.snd, me = this; let t = 0; this.ph = 0; void q; const f = () => { if (me.at !== 'mass' || !s.ok) return; if (me.amp > .05) { const c = s.c.currentTime; s.noise(c, 1.1, .018 * me.amp, 'bandpass', 700 + random() * 300, .7, s.sfx); if (++t % 5 === 0) s.noise(c + .3, .05, .03, 'highpass', 2600, .8, s.sfx); } me.walk.wait(f, 1300); }; f(); }
  air(i) { const s = this.snd; if (s.ok) s.osc('sine', i ? 196 : 147, s.c.currentTime, 3.2, .03, s.sfx, { to: i ? 294 : 98, a: 1.2, d: 1.8, s: 0, r: .3 }); }
  /** face down in the ring, and later on your back. Every stroke moves you a little */
  lie(dt, c) {
    const s = this.walk.seat, q = this.cam, t = this.t, k = this.amp || 0, w = 2 * PI / 2.6; this.ap = damp(this.ap || 0, k, 1.6, dt); const a = this.ap, e = max(0, sin(t * w)) ** 2; if (s.y0 === undefined) { s.y0 = 1; s.yaw = this.R.yaw; s.pitch = 0; } s.yaw = clamp(s.yaw, this.R.yaw - .2, this.R.yaw + .2); s.pitch = clamp(s.pitch, -.12, .16); if (abs(s.pitch) + abs(s.yaw - this.R.yaw) > .001 && !this.inp.drag) { s.pitch = damp(s.pitch, 0, .6, dt); s.yaw = damp(s.yaw, this.R.yaw, .6, dt); }
    // th: how far you've rolled over, from looking at the bowl to looking at the ceiling. ti: which way your face tips, + is towards the top of your head
    const [x, z] = this.w(q.p[0] + sin(t * w * .5) * .006 * a, q.p[2] + e * .012 * a), th = q.th || 0, ti = (q.ti ?? .11) + e * .010 * a, st = sin(th), ct = cos(th), sq = sin(ti), cq = cos(ti), R = this.R, f = [st * cq, -ct * cq, sq], u = [-st * sq, ct * sq, cq], r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]], d1 = s.yaw - R.yaw, ro = sin(t * w * .5) * .012 * a, V = (p, k1, k2, m) => { const l = [0, 1, 2].map(i => p[i] + r[i] * k1 + m[i] * k2); return [l[0] * R.tx + l[2] * R.nx, l[1], l[0] * R.tz + l[2] * R.nz]; }, F = V(f, -d1, s.pitch, u), U1 = V(u, ro, 0, u);
    c.position.set(x, R.fy + q.p[1] - e * .010 * a + (this.br || 0) * .014 + sin(t * 1.1) * .0025, z); c.up.set(...U1); c.lookAt(c.position.x + F[0], c.position.y + F[1], c.position.z + F[2]); c.up.set(0, 1, 0); if (abs(c.fov - 66) > .05) { c.fov = 66; c.updateProjectionMatrix(); }
  }
  // ================= Sunniva =================
  talk(a) {
    const sh = this.ship, s = this.sv, R = this.R, [n, zh] = T.SUNNIVA, K = R.built?.keep, f = this.walk.foot, J = sh.job, A1 = T.ASK; sh.open(); this.walk.shot(R, a); if (K) K.turn = atan2(f.x - K.x, f.z - K.z); if (J && J.to === R.who) { sh.talk(R, a); return; } const end = () => sh.shut1(), say = l => sh.lines(n, zh, l, end), t = this.fin ? T.HELLO.done : !s.met ? T.HELLO.first : this.rich && s.met < 2 ? T.HELLO.rich : pick(T.HELLO.again); this.fin = 0; s.met = this.rich ? 2 : max(1, s.met || 0); this.keep();
    const o = [[A1.list, () => { sh.choose(n, zh, A1.pick, [...T.LIST.map(q => this.rich ? q.n : `${q.n}, ${money(q.p)}`), A1.none], i => { const q = T.LIST[i]; if (!q) return end(); if (!this.rich && this.S.money < q.p) return say([A1.short.replace('%', money(q.p))]); if (!this.rich) { this.walk.pay(q.p); } s.paid = q.k; this.keep(); say([A1.ready]); }); }], [A1.how, () => say(A1.how2)], [A1.water, () => { const l = A1.tales[(s.tl = (s.tl ?? -1) + 1) % A1.tales.length]; this.keep(); say(l); }]], job = sh.offer(R); if (job) o.push(['Do you need a hand with anything?', () => sh.propose(R, { n }, job, zh)]); o.push([A1.bye, end]); sh.choose(n, zh, t, o.map(q => q[0]), i => o[i][1]());
  }
}
void sqrt; void act;

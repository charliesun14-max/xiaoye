// Light you can see in the air: under street lamps, in front of headlights, and on the road where they fall.
import { THREE, M, TAU } from './core.js';
import { U } from './render.js';
import { LAMPS } from './city.js';

// Nothing here may take a power of a number under nought: right at the rim of a cone h comes out a hair over 1, and a graphics card is free to draw anything at all for that. It drew green rings on the ground round the lamps.
const add = (vs, fs, u = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true, uniforms: { uNight: U.uNight, uRain: U.uRain, uTime: U.uTime, uNoise: U.uNoise, ...u }, vertexShader: vs, fragmentShader: 'uniform float uNight,uRain,uTime;uniform sampler2D uNoise;' + fs });
const inst = (g, m, n, scene) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.layers.set(1); o.renderOrder = 7; scene.add(o); return o; };
/** open cone, point at the origin, 1 long, lying along -y (or +z when z is set) */
const cone = (r0, r1, seg, z) => { const g = new THREE.CylinderGeometry(r0, r1, 1, seg, 1, true); g.translate(0, -.5, 0); if (z) g.rotateX(-Math.PI / 2); return g; };
const D = new THREE.Object3D();

export class Glow {
  constructor(scene) {
    const L = LAMPS, n = L.length; this.n = n;
    this.cones = inst(cone(.06, .5, 18), add('varying vec3 vW,vN;varying float h,k;void main(){h=-position.y;mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(m)*vec3(normal.x,0.,normal.z));float d=distance(cameraPosition.xz,m[3].xz);k=smoothstep(130.,60.,d);gl_Position=k<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*w;}',
      'varying vec3 vW,vN;varying float h,k;void main(){vec3 v=cameraPosition-vW;float d=length(v);float e=abs(dot(normalize(vN.xz),normalize(v.xz)));float n=texture2D(uNoise,vec2(atan(vN.x,vN.z)*.12,vW.y*.05+uTime*.012)).r;float a=e*e*pow(max(1.-h,0.),1.25)*(.12+.10*n)*(1.+uRain*1.1)*smoothstep(1.,4.,d)*uNight*k;gl_FragColor=vec4(vec3(1.,.84,.6)*a,1.);}'), n, scene);
    this.halo = inst(new THREE.PlaneGeometry(1, 1), add('varying vec2 q;varying float k;void main(){q=position.xy*2.;vec4 c=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float d=distance(cameraPosition,c.xyz);k=smoothstep(240.,90.,d);float s=instanceMatrix[0][0];vec4 e=viewMatrix*c;e.xy+=position.xy*s;e.z+=.4;gl_Position=k<=0.?vec4(2.,2.,2.,1.):projectionMatrix*e;}',
      'varying vec2 q;varying float k;void main(){float r=length(q);float a=max(0.,1.-r);a=a*a*.34+pow(a,7.)*.5;gl_FragColor=vec4(vec3(1.,.86,.64)*a*uNight*k*(1.+uRain*.6),1.);}'), n, scene);
    L.forEach(([x, y, z], i) => { const h = Math.min(7.4, y > 20 ? 3.6 : y - .1); this.cones.setMatrixAt(i, M(x, y - .06, z, 0, 0, 0, h * .92, h, h * .92)); this.halo.setMatrixAt(i, M(x, y - .1, z, 0, 0, 0, 2.6, 2.6, 2.6)); }); this.cones.count = this.halo.count = n;
    this.beams = inst(cone(.12, 1, 14, 1), add('varying vec3 vW,vN;varying float h;void main(){h=position.z;mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
      'varying vec3 vW,vN;varying float h;void main(){vec3 v=cameraPosition-vW;float d=length(v);float e=abs(dot(vN,v/d));float a=e*e*max(1.-h,0.)*max(1.-h,0.)*smoothstep(0.,.11,h)*.18*(1.+uRain*1.4)*smoothstep(1.5,5.,d)*uNight;gl_FragColor=vec4(vec3(1.,.95,.84)*a,1.);}'), 130, scene);
    const pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2); pg.translate(0, 0, .5);
    this.pools = inst(pg, Object.assign(add('attribute vec3 iC;varying vec2 q;varying vec3 c;void main(){q=vec2(position.x*2.,position.z);c=iC;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
      'varying vec2 q;varying vec3 c;void main(){float s=c.b>.35?1.:0.;float x=abs(q.x),y=clamp(q.y,0.,1.),f=(x-.3)/(.16+.34*y);float l=mix(exp(-x*x*3.4),exp(-f*f),s);float t=mix((1.-y)*(1.-y)*smoothstep(0.,.3,y)*1.25,smoothstep(0.,.12,y)*pow(1.-y,1.7),s);vec3 k=s>.5?vec3(.15,.142,.12):c;gl_FragColor=vec4(k*l*t*smoothstep(1.,.45,x)*uNight,1.);}'), { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), 260, scene); this.pools.renderOrder = 2;
    this.iC = new THREE.InstancedBufferAttribute(new Float32Array(260 * 3), 3); pg.setAttribute('iC', this.iC);
  }
  /** one vehicle: where, which way, how long and wide, scooter or not */
  car(x, y, z, yaw, l, w, two, road = 1) {
    if (this.b < 130) { D.position.set(x + Math.sin(yaw) * l / 2, y + (two ? .95 : .62), z + Math.cos(yaw) * l / 2); D.rotation.set(.05, yaw, 0, 'YXZ'); D.scale.set(two ? .8 : w * .95, two ? .6 : .85, two ? 5 : 8); D.updateMatrix(); this.beams.setMatrixAt(this.b++, D.matrix); }
    if (road && this.p < 258) { D.position.set(x + Math.sin(yaw) * (l / 2 - .1), y + .02, z + Math.cos(yaw) * (l / 2 - .1)); D.rotation.set(0, yaw, 0); D.scale.set(two ? 2.4 : w * 2.4, 1, two ? 7 : 12); D.updateMatrix(); this.iC.setXYZ(this.p, .37, .36, .355); this.pools.setMatrixAt(this.p++, D.matrix); D.position.set(x - Math.sin(yaw) * (l / 2 - .1), y + .02, z - Math.cos(yaw) * (l / 2 - .1)); D.rotation.set(0, yaw + Math.PI, 0); D.scale.set(two ? 1.2 : w * 1.3, 1, two ? 1.6 : 2.6); D.updateMatrix(); this.iC.setXYZ(this.p, .3, .02, .01); this.pools.setMatrixAt(this.p++, D.matrix); }
    D.rotation.order = 'XYZ';
  }
  /** a helicopter's lamp, pointing ahead and down, and where it lands */
  down(x, y, z, yaw, h) { if (this.b >= 130) return; const L = Math.max(6, h * 1.25), s = Math.sin(yaw), c = Math.cos(yaw); D.position.set(x + s * 1.4, y, z + c * 1.4); D.rotation.set(.92, yaw, 0, 'YXZ'); D.scale.set(L * .22, L * .22, L * 1.1); D.updateMatrix(); this.beams.setMatrixAt(this.b++, D.matrix); D.rotation.order = 'XYZ'; }
  begin(on) { this.b = this.p = 0; this.beams.visible = this.pools.visible = this.cones.visible = this.halo.visible = on && U.uNight.value > .3; }
  end() { this.beams.count = this.b; this.pools.count = this.p; this.beams.instanceMatrix.needsUpdate = this.pools.instanceMatrix.needsUpdate = this.iC.needsUpdate = true; }
}

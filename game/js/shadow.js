// The One Lamp Shadow Theater. A lamp, a sheet, and two people behind it: Master Feng, who tells the story and has one good hand, and you, who are the other one.
// The show goes on all evening whether anybody asks for it or not. What's said runs along the board under the sheet.
import { THREE, clamp, damp, lerp, smooth } from './core.js';
import { act, strides } from './acts.js';
import { FONT } from './paint.js';
import { load, store } from './keep.js';
import { PLAY } from './reel.js';
import { voiceOf } from './voices.js';
import { CARE } from './lean.js';
import { CAST, REST, draw, drop } from './shadowart.js';
import { Show } from './shadowsheet.js';
import { CROWD, PLAYS, SLIP } from './shadowplays.js';
import { Hall, V, pick, PI } from './hallkit.js';
import { SHOW } from './gardenplan.js';

const { sin, cos, min, max, abs, hypot: hyp, random } = Math, MASTER = { shirt: '#5a1c16', wear: 'jacket', hair: '#8d8784', beard: 1 };
/** what's played under each story: one note every third of a second, 0 is a rest */
const TUNE = [[57, 0, 60, 62, 64, 0, 62, 60, 57, 0, 55, 57, 60, 0, 0, 0, 64, 0, 67, 64, 62, 0, 60, 62, 57, 0, 0, 55, 57, 0, 0, 0], [50, 0, 0, 57, 55, 0, 53, 0, 50, 0, 0, 48, 50, 0, 0, 0, 53, 0, 55, 57, 60, 0, 57, 55, 50, 0, 53, 50, 48, 0, 0, 0], [69, 0, 67, 64, 62, 0, 64, 0, 67, 0, 0, 0, 64, 62, 60, 0, 57, 0, 60, 62, 64, 0, 0, 0, 67, 64, 62, 60, 62, 0, 0, 0]];

export class Shadows extends Hall {
  constructor(A, voices) { super(A, 'shadow'); this.voices = voices; this.title = 'One Lamp'; this.bye = 'Hang him up'; this.name = 'shadow play'; this.inT = 2.6; this.rec = { best: {}, ...load().shadow }; this.next = random() * 3 | 0; this.tick = 0; this.beat = 0; this.ns = 0; this.rest = 0; this.vv = V(0, 0, 0); }
  save() { store({ shadow: this.rec }); }
  text(a) { return a.id === 'main' ? 'Talk to Master Feng' : 'Sit down and watch'; }
  do(a) { this.quiet0(); if (a.id === 'main') this.desk(a.R); else this.sit(a.R); }
  quiet0() { this.voices?.()?.hush?.('film'); }
  sit(R) { const A = this.A; A.ask('One Lamp Shadow Theater', '一盏灯', `The bench is still warm. A ticket's ${A.cash(30)}, and there's no popcorn. Somebody's grandmother has sunflower seeds.`, [...PLAYS.map((p, i) => [p.en, () => { if (A.walk.pay(30)) A.start('shadow', { R, i, watch: 1 }); }]), ['Not tonight']]); }
  desk(R) {
    const A = this.A, r = this.rec, n = PLAYS.filter(p => r.best[p.id]).length;
    A.ask('Master Feng', '冯师傅', n === 0 ? 'I had a stroke in the spring. This hand\'s fine. This one only does old women now. So I need somebody for the hero. You\'ve got two hands. Which story?' : n < 3 ? 'My father said it takes ten years to learn to make them walk. You\'re all right. I didn\'t say good. Which story?' : 'Three stories, and you know all three. I\'ve got forty more in the box, and nobody to give them to. Which one tonight?',
      [...PLAYS.map((p, i) => [`${p.en}${r.best[p.id] ? `, best ${r.best[p.id]}%` : ''}`, () => (r.best[p.id] || 0) >= 70 ? A.ask('Master Feng', '冯师傅', 'You know this one. Do you want me to nod when it\'s time, or do you want to listen for it? If you do it by ear, you get the whole plate.', [['Nod when it\'s time', () => A.start('shadow', { R, i })], ['By ear, for double', () => A.start('shadow', { R, i, blind: 1 })], ['Not now']]) : A.start('shadow', { R, i })]), ['How does it work?', () => this.rules()], ['I just want to watch', () => this.sit(R)], ['Not now']]);
  }
  how() { return ['Master Feng tells the story. You\'ve got the hero.', this.key('When it\'s your moment, a needle comes across. Press the button he needs when it\'s in the green: Jump, Strike, or the third one, which changes with the story.', 'When it\'s your moment, a needle comes across. Press the button when it\'s in the green: {2} to jump, {1} to strike, {0} for the third thing, which changes with the story.', 'When it\'s your moment, a needle comes across. Press the key when it\'s in the green: Space to jump, F to strike, E for the third thing, which changes with the story.'), this.key('When there\'s a red arrow on the sheet, walk him there with the stick.', 'When there\'s a red arrow on the sheet, walk him there with the left stick.', 'When there\'s a red arrow on the sheet, walk him there with A and D.'), 'If you get it wrong, Master Feng puts it right, and everybody laughs. The better your hands, the more they put in the plate.']; }
  hint() { const e = PLAYS[this.G?.pi || 0].e; return this.key(`Listen to the story. Jump, Strike or ${e} in the green`, `Listen to the story. {2} jump, {1} strike, {0} ${e.toLowerCase()}`, `Listen to the story. Space jump, F strike, E ${e.toLowerCase()}`); }
  // ================= the sheet, the board under it, and what hangs on the walls =================
  build(R) {
    if (this.sg) return; const g = this.sg = new THREE.Group(), { x: X, z: Z, w, h, y } = SHOW; g.position.set(R.x, R.fy, R.z); g.rotation.y = R.yaw; this.A.scene.add(g); const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; }, one = document.createElement('canvas'); one.width = one.height = 2;
    this.tex = T(one); this.mat = new THREE.ShaderMaterial({ uniforms: { t: { value: this.tex }, k: { value: 0 }, f: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;uniform float k,f;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb;vec2 p=v-vec2(.5+.012*sin(f*1.7),.52);float l=.60+.46*exp(-dot(p,p)*3.4);l*=1.+.025*sin(f*9.)+.02*sin(f*23.);gl_FragColor=vec4(c*l*(.10+k*.86)*vec3(1.04,1.,.94),1.);}' }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.mat); m.position.set(X, y + h / 2, Z + .06); g.add(m);
    const lc = this.lc = document.createElement('canvas'); lc.width = 1024; lc.height = 96; this.lt = T(lc); const bh = .47; this.led = new THREE.Mesh(new THREE.PlaneGeometry(bh * 1024 / 96, bh), new THREE.MeshBasicMaterial({ map: this.lt, color: new THREE.Color(1.5, 1.5, 1.5) })); this.led.position.set(X, y - .16 - bh / 2, Z + .15); g.add(this.led); this.words('');
    const S = CARE ? 512 : 1024, rc = document.createElement('canvas'); rc.width = rc.height = S; const q = rc.getContext('2d'); q.scale(S / 1024, S / 1024); const hang = { ...REST, a1: .08, a2: -.12, b1: -.12, b2: -.1, l1: -.03, l2: .03, r1: .05, r2: .02, t: 0, w: .2 }; [['monkey', 'monk', 'girl', 'crone', 'elder'], ['bones', 'bai', 'xu', 'abbot', 'wusong', 'keeper']].forEach((L, i) => L.forEach((k, j) => draw(q, k, hang, 110 + j * (L.length > 5 ? 165 : 200), 490 + i * 512, i ? -1 : 1, 1.18, 0))); const rt = T(rc); rt.generateMipmaps = true; rt.minFilter = THREE.LinearMipmapLinearFilter; rt.anisotropy = 4;
    SHOW.racks.forEach(([x, z, a, L], i) => { const G = new THREE.PlaneGeometry(L, L / 2), u = G.attributes.uv; for (let j = 0; j < 4; j++) u.setY(j, u.getY(j) / 2 + (i ? 0 : .5)); const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, color: new THREE.Color(.86, .8, .74) })); m.position.set(x + sin(a) * .13, 2.74 - L / 4, z + cos(a) * .13); m.rotation.y = a; g.add(m); }); g.updateMatrixWorld(true);
  }
  /** what he's saying, in lights */
  /** thumbs are on the right of a phone's screen, so what's said moves over to the left there */
  get slim() { const o = this.A.on; return this.A.inp.touch && o?.v === this && !o.o.watch; }
  words(s) { const sl = this.slim, w0 = sl ? 660 : 986, cx = sl ? 345 : 512, g = this.lc.getContext('2d'); g.fillStyle = '#0c0503'; g.fillRect(0, 0, 1024, 96); g.font = FONT.sans.replace('{}', 34).replace('900', '700'); g.textAlign = 'center'; g.textBaseline = 'middle'; const L = []; let l = ''; for (const w of s.split(' ')) { const n = l ? l + ' ' + w : w; if (g.measureText(n).width > w0 && l) { L.push(l); l = w; } else l = n; } L.push(l); if (L.length > 2) { g.font = g.font.replace(/\d+px/, '27px'); } const p = L.length > 2 ? 30 : 41; L.forEach((t, i) => { g.fillStyle = '#ffb45a'; g.fillText(t, cx, 49 + (i - (L.length - 1) / 2) * p, w0 + 24); }); this.lt.needsUpdate = true; }
  show(i, o) { this.sh?.free0(); const S = this.sh = new Show(PLAYS[i], { w: CARE ? 640 : 1024, level: i, ...o, on: (k, d) => this.hear(k, d) }); S.pi = i; this.pi = i; this.tex.image = S.cv; this.tex.dispose(); this.fresh = 1; this.said(S.line); return S; }
  /** pictures only as often as anybody would notice */
  paint(dt, fps) { const S = this.sh; if (!S) return; this.mat.uniforms.k.value = S.lamp; this.mat.uniforms.f.value += dt; if (this.hold > 0 && (this.hold -= dt) <= 0) this.words(S.line || ''); this.tick += dt * fps; if (this.tick < 1 && !this.fresh) return; this.tick = min(this.tick - 1, 1) || 0; if (this.tick < 0) this.tick = 0; this.fresh = 0; S.picture(); this.tex.needsUpdate = true; }
  // ================= sounds =================
  bus() { const s = this.A.snd; if (!s.ok) return null; if (!this.out) { this.out = s.c.createGain(); this.out.gain.value = 0; this.out.connect(s.sfx); } this.out.gain.setTargetAtTime(this.vol || 0, s.c.currentTime, .15); return this.out; }
  note(i, m, L = .3, v = .5, w = 0) { const b = this.bus(), s = this.A.snd; if (b && this.vol > .02 && s.c.state === 'running') PLAY[i](s, s.c.currentTime + .01 + w, m, L, v, b); }
  music(dt) { const S = this.sh; if (!S || S.phase !== 'live') return; this.beat += dt / .34; const n = this.beat | 0; if (n === this.ns) return; this.ns = n; const T = TUNE[S.pi], m = T[n % 32], hot = S.q && !S.did && S.q.k !== 'go'; if (m) { this.note('pluck', m, .3, hot ? .6 : .42); if (n % 8 === 0) this.note('flute', m + 12, 1.3, .16); } if (n % 4 === 0) this.note('drum', 'w', .1, hot ? .5 : .22); if (hot && n % 2 === 0) this.note('drum', 't', .1, .3); }
  said(l) { this.words(l || ''); this.hold = 0; const v = this.voices?.(), mine = this.A.on?.v === this; if (!v || this.vol < .1 || this.A.S.mode === 'talk') return; const p = this.vv.set(SHOW.x, 1.8, SHOW.z).applyMatrix4(this.sg.matrixWorld); try { this.quiet0(); v.speak(voiceOf('Master Feng', MASTER), l.replace(/["\u201c\u201d]/g, ''), { k: 'film', most: 60, gain: mine ? 1 : .7, ...mine ? {} : { at: () => [p.x, p.y, p.z] } }); } catch { } }
  crowd(l, q = .5) { if (random() > q) return; const P = this.R?.built?.people?.filter(p => p.F && abs(p.F.x - SHOW.x) < 4 && p.F.z > SHOW.z + 1.2 && p.F.z < SHOW.z + 5.6) || [], p = pick(P); if (!p) return; const a = this.A.inner.world(this.R, p.F.x, p.F.z), y = this.R.fy + (p.F.y || 0) + 1.5; this.A.walk.happen?.street?.shout?.(() => [a[0], y, a[1]], l, 14); }
  clap(n = 1) { const s = this.A.snd; if (!s.ok || this.vol < .03) return; const b = this.bus(), t = s.c.currentTime; for (let i = 0; i < 90 * n; i++) { const u = random() ** 1.5 * 3.4 * n; s.noise(t + u, .018, (.05 + random() * .05) * (1 - u / (3.8 * n)), 'bandpass', 1100 + random() * 1500, 1.4, b); } }
  hear(k, d) {
    const A = this.A, mine = A.on?.v === this && !this.G?.auto; switch (k) {
      case 'line': this.said(d); return; case 'step': this.note('drum', 'w', .05, .3); return; case 'thud': this.note('drum', 'T', .3, 1); this.note('drum', 'g', 1, .7); return; case 'puff': this.note('drum', 'b', .3, .9); this.note('drum', 'g', 1, .4); return;
      case 'act': { const n = d[1]; if (n === 'strike' || n === 'claw') { this.note('drum', 'T', .2, .8, .22); this.note('drum', 'b', .2, .6, .24); } else if (n === 'jump' || n === 'pounce') { this.note('drum', 't', .1, .7); this.note('drum', 'b', .3, .4, .1); this.note('drum', 'T', .2, .6, .74); } else if (n === 'bow') this.note('drum', 'g', 1, .35, .3); else if (n === 'cast') [64, 67, 69, 72, 76].forEach((m, i) => this.note('pluck', m, .3, .5, .1 + i * .07)); else if (n === 'drink') { this.note('drum', 'w', .1, .4, .3); this.note('drum', 'w', .1, .4, .45); } else if (n === 'hurt' || n === 'hurt2') this.note('drum', 's', .1, .5); return; }
      case 'fx': if (d[0] === 'water' && d[1] > 0) this.note('drum', 'n', 2.2, .9); if (d[0] === 'wind' && d[1]) this.note('drum', 'n', 2.6, .4); return;
      case 'hit': if (!mine) return; A.buzz(d === 'dead' ? .3 : .15, .4, 90); if (d === 'dead') { this.note('box', 79, .3, .8); this.note('box', 84, .3, .7, .08); } else this.note('box', 76, .3, .5); this.crowd(pick(CROWD.good), this.G.row > 3 ? .5 : .22); return;
      case 'slip': if (!mine) return; A.buzz(.5, .3, 180); this.note('drum', 'w', .1, .8); this.words(pick(SLIP)); this.hold = 2.4; this.crowd(pick(CROWD.bad), .7); return; case 'extra': if (mine) this.crowd(pick(['Ha!', 'What\'s he doing?', 'That\'s not the story!']), .2); return;
      case 'end': this.words(''); this.clap(mine ? .7 + this.G.pct / 100 : .7); if (random() < .8) this.crowd(pick(CROWD.end), 1); return; case 'over': if (A.on?.v === this) A.end(); else this.rest = 7; return;
    }
  }
  /** all evening, by himself */
  ambient(dt, R) {
    const A = this.A, mine = A.on?.v === this, f = A.walk.foot, near = R.shown && !!R.built; if (this.sg) this.sg.visible = near; if (!near) { if (this.sh && !mine && (this.away = (this.away || 0) + dt) > 20) { this.sh.free0(); this.sh = null; drop(); this.away = 0; } this.vol = 0; return; } this.away = 0; this.R = R; const inn = f.room === R || mine, [wx, wz] = A.inner.world(R, SHOW.x, SHOW.z), d = hyp(f.x - wx, f.z - wz); if (!inn && d > 16) { this.vol = 0; return; } this.build(R);
    this.vol = mine ? .75 : inn ? clamp(.62 - d * .03, .12, .5) : 0; this.bus(); if (mine) return; if (!inn && this.sh) { this.paint(dt, 6); return; } if (!this.sh || this.rest > 0 && (this.rest -= dt) <= 0) { this.next = (this.next + 1) % 3; this.show(this.next, { auto: 1 }); } if (A.S.mode === 'talk') { this.paint(dt, 8); return; } this.sh.step(dt); this.music(dt); this.paint(dt, CARE ? 12 : 18);
  }
  // ================= you behind it, or in front of it =================
  begin(o) {
    const R = o.R, X = SHOW.x, Z = SHOW.z; if (o.watch && o.gone) o.i = (o.i + 1) % 3; o.gone = 1; this.at(R); this.build(R); this.vol = .75; const me = this.mine(), G = this.G = this.show(o.i, { auto: o.watch ? 1 : 0, blind: o.blind }); this.o1 = o; if (this.him) this.him.visible = false; G.me.m = me; this.em = 0; this.again = o.watch ? 'Stay for the next one' : 'Do it again'; this.bye = o.watch ? 'Get up' : 'Hang him up'; this.title = PLAYS[o.i].en; this.rest = 0;
    if (o.watch) { this.stand(me, X + 1.0, Z + 3.12, PI); me.position.y = .1; const v = me.jv; v[0] = v[4] = -.5; v[1] = v[5] = -.9; v[8] = v[10] = -1.5; v[9] = v[11] = 1.45; v[12] = .46; this.posed = 1; this.sitDown(me); this.exit = [X, Z + 2.66]; this.exh = PI; } else { this.stand(me, X - .9, Z - 1.0, 0); this.hs = this.him = this.stand(this.one('foe', MASTER), X + .9, Z - 1.0, 0); this.exit = [X - 4.3, Z + .5]; this.exh = .4; }
    this.q1 = { m: me, x: X - .9, z: Z - 1.0, yaw: 0 }; this.q2 = { m: this.him, x: X + .9, z: Z - 1.0, yaw: 0 }; return G;
  }
  sitDown(m) { for (let j = 0; j < 4; j++) { const b = m.joints[j]; for (let i = 0; i < 4; i++) b.array[i] = m.jv[j * 4 + i]; b.needsUpdate = true; } }
  board(o) { const G = o.G; if (o.o.watch) return null; const w = o.o.blind ? null : G.word; return ['Hands', `${G.n ? G.pct : 100}`, G.phase !== 'live' ? 'The end' : w || 'Listen', G.row > 2 ? `${G.row} in a row` : `${G.n} of ${G.cues}`, '', '']; }
  labels() { const G = this.G; return this.o1.watch || G.phase !== 'live' ? [null, null, null] : ['Jump', PLAYS[this.o1.i].e, 'Strike']; }
  things(dt, G) {
    this.t += dt; this.music(dt); this.paint(dt, CARE ? 20 : 30); if (G.auto) { this.gauge(null); return; } const on = G.phase === 'live' && G.k !== null && !G.blind; this.gauge(on ? G.k : null, ...G.zone, on && G.k > G.zone[0] && G.k < G.zone[1]); if (G.phase !== 'live') this.bows(dt);
  }
  /** round the side of the sheet, and into the light, to be clapped at */
  bows(dt) {
    this.em += dt; const X = SHOW.x, Z = SHOW.z; for (const [q, s] of [[this.q1, -1], [this.q2, 1]]) { const P = [[X + s * 2.6, Z - 1.0], [X + s * 3.75, Z - .75], [X + s * 3.75, Z + .62], [X + s * .62, Z + .85]]; q.i ||= 0; const p = P[q.i]; if (p) { const dx = p[0] - q.x, dz = p[1] - q.z, d = hyp(dx, dz), v = 2.5 * dt; if (d < v) q.i++; else { q.x += dx / d * v; q.z += dz / d * v; const y = Math.atan2(dx, dz); q.yaw += Math.atan2(sin(y - q.yaw), cos(y - q.yaw)) * min(1, dt * 10); } } else { q.yaw += Math.atan2(sin(-q.yaw), cos(-q.yaw)) * min(1, dt * 7); if (!q.b) { q.b = 1; act(q.m, 'bow', { wait: .5 }); act(q.m, 'wave', { after: 1 }); this.clap(.6); } } q.m.position.set(q.x, 0, q.z); q.m.rotation.y = q.yaw; q.m.walk(strides(q, 3.2, dt)); }
  }
  view(o, up, dt) {
    const X = SHOW.x, Z = SHOW.z, G = o.G, a = this.A.cam?.aspect || innerWidth / innerHeight, fit = (d, w, h) => clamp(2 * Math.atan(max(h / 2, w / 2 / a) / d) * 180 / PI, 20, 96);
    if (o.o.watch) { const e = V(X + 1.72, 2.35, Z + 4.25), l = V(X + .05, 1.86, Z), f = fit(4.3, 5.7, 3.6); if (o.st === 'in') { const u = smooth(0, 2.4, o.t); return [V(lerp(X + 2.6, e.x, u), lerp(2.3, e.y, u), lerp(Z + 5.4, e.z, u)), l, f]; } return [e, l, f]; }
    const D = up ? 5.9 : 4.3, e = V(X, 2.6, Z + D), l = V(X, 1.88, Z), f = fit(D, 5.35, 3.72); if (o.st === 'in') { const u = smooth(0, 2.5, o.t); return [V(lerp(X + 3, e.x, u), lerp(2.0, e.y, u), lerp(Z + 5.9, e.z, u)), l, lerp(f + 8, f, u)]; } if (G.phase !== 'live') { const u = smooth(.6, 3.2, this.em); return [V(X + u * .9, lerp(2.6, 1.78, u), Z + lerp(D, 4.0, u)), V(X, lerp(1.88, 1.35, u), Z + u * .5), lerp(f, up ? 62 : 44, u)]; } return [e, l, f];
  }
  won(G) { return G.auto || G.pct >= 60; }
  told(o) {
    const G = o.G, A = this.A, p = PLAYS[o.o.i]; o.prize = 0; if (o.o.watch) { A.walk.fx?.('luck'); return pick(['You clap until your hands hurt. The old lady next to you is crying, and she\'s eating sunflower seeds at the same time.', 'The lamp goes down. For a second nobody on the benches says anything at all.', 'A kid in the front row wants to know if the leather hurts. Master Feng tells him it depends who\'s asking.']); }
    const r = this.rec, n = G.pct, old = r.best[p.id] || 0; if (n > old) r.best[p.id] = n; this.save(); A.rec.b.shadow = max(A.rec.b.shadow || 0, n); A.rec.w.shadow = PLAYS.filter(q => (r.best[q.id] || 0) >= 80).length; o.prize = n < 25 ? 0 : Math.round(p.pay * n / 100 * (o.o.blind ? 2 : 1) / 10) * 10; A.walk.jobs.quests?.played?.('shadow', n);
    return `${n >= 92 ? 'Nobody on the benches moves. Then they all do. "That was my father," says Master Feng. "For a minute. That was his hands."' : n >= 75 ? '"Good," says Master Feng. He doesn\'t say it to the hero, he says it to you.' : n >= 45 ? '"You dropped him, and you picked him up again," says Master Feng. "That\'s most of the job."' : '"Well," says Master Feng, "they laughed. Some nights I can\'t get them to laugh at all."'} ${n}% of your moments were right.${n > old && old ? ` Your old best was ${old}%.` : ''}`;
  }
  leave() { this.quiet0(); if (this.him) this.him.visible = false; this.hs = null; this.rest = 5; this.hold = 0; return super.leave(); }
}

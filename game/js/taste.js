// What the butlers remember about you. Every order, bath and late night goes on the glass board in the pantry (suiterooms.js draws the frame), and they act on it:
// sit down for a while at the hour you usually have something, and it comes without you asking.
import { THREE } from './core.js';
import { FONT } from './paint.js';
import { CARE } from './lean.js';
import { BOARD } from './suiterooms.js';
import * as T from './penttext.js';

const pick = a => a[Math.random() * a.length | 0], CODE = { morning: 'a', noon: 'b', night: 'c' }, WHEN = { a: 'Mornings', b: 'Afternoons', c: 'Evenings' }, W = 1024, H = 558;
const NAME = ['champagne', 'old whisky, one ice cube', 'the good oolong', 'coffee, black', 'mango juice and lime', 'surprise them'], AS = ['Champagne.', 'Whisky, one ice cube.', 'Oolong, the good one.', 'Coffee, black.', 'Mango and lime.', 'It\'s a surprise again.'], cap = t => t[0].toUpperCase() + t.slice(1);
const clock = h => { const q = ((Math.round(h * 2) / 2 % 24) + 24) % 24, n = Math.floor(q) % 12 || 12, half = q % 1 ? ' thirty' : ''; return `${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n]}${half}`; };

export class Taste {
  constructor(p) { this.p = p; this.w = 0; this.last = -99; this.seen = 0; }
  get m() { return this.p.pn.lk ||= {}; }
  add(k, v = 1) { const m = this.m; m[k] = (m[k] || 0) + v; this.dirty = 1; this.p.keep(); }
  drink(i) { this.add('d' + CODE[this.p.part] + i); }
  /** you went to bed: when, counted on past midnight */
  bed() { const h = this.p.hour; if (h > 6.5 && h < 17) return; this.add('sn'); this.add('sl', h < 12 ? h + 24 : h); }
  most(c) { let b = -1, n = 0; for (let i = 0; i < 6; i++) { const q = this.m['d' + c + i] || 0; if (q > n) { n = q; b = i; } } return [b, n]; }
  /** what you nearly always have at this hour, or -1 */
  get usual() { const [i, n] = this.most(CODE[this.p.part]); return n > 1 ? i : -1; }
  // ================= the board =================
  /** [who wrote it, what it says]: c is Mr. Cheung, h is Miss Halim */
  notes() {
    const m = this.m, p = this.p.pn, L = [], F = Object.keys(m).filter(k => k.startsWith('f:')).sort((a, b) => m[b] - m[a])[0]; let any = 0;
    for (const c of ['a', 'b', 'c']) { const [i, n] = this.most(c); if (i < 0) continue; any = 1; L.push(n > 1 ? ['c', `${WHEN[c]}: ${NAME[i]}. Don't ask. Bring it.`] : ['c', `${WHEN[c]}: had ${i === 5 ? 'the surprise' : NAME[i]} once. Offer it again.`]); } if (!any) L.push(['h', 'To drink: we don\'t know yet. Ask nicely.']);
    if (F) L.push(m[F] > 1 ? ['c', `${F.slice(2)}: ${m[F]} times. Odile is very pleased with herself.`] : ['h', `Ate: ${F.slice(2).replace(/^./, q => q.toLowerCase())}. The plates came back clean.`]); else L.push(['h', 'Hasn\'t eaten with us yet. Odile is pacing.']);
    if (m.ba) L.push(['h', m.ba > 1 ? `${cap(clock(m.ba))} baths. Towels on the warmer by nine.` : 'One bath. Stayed in until it went cold.']); if (m.sn) L.push(['h', `In bed around ${clock(m.sl / m.sn)}. Let them sleep.`]); if ((m.lo || 0) > (m.hi || 0)) L.push(['h', 'Likes the lights low. Leave them low.']); if (m.q) L.push(['c', 'Turned the piano off. Ask before it plays again.']); if (m.bl) L.push(['h', 'Out on the bow at all hours. Blanket first, then talk.']);
    if (m.dn) L.push(['c', 'When they say no, close the door quietly.']); if (p.car) L.push(['c', 'Mr. Lok waits at the pier. Engine on, radio off.']); if (p.v) L.push(['c', 'One visitor we don\'t discuss. Nobody comes up without a call.']); if (p.ex > 0) L.push(['h', 'Helps me study. Don\'t tell Mr. Cheung.'], ['c', 'Mr. Cheung can read.']); if (m.ty > 2) L.push(['c', 'Says thank you every time. You\'d be surprised how few do.']); return L.slice(-9);
  }
  make(R) {
    const k = CARE ? .625 : 1, c = this.cv ||= document.createElement('canvas'); c.width = W * k; c.height = H * k; this.k = k; const t = this.tx = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const g = new THREE.PlaneGeometry(BOARD.w - .02, BOARD.h - .02), b = this.b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t })); const [x, z] = this.p.ship.spot(R, BOARD.x, BOARD.z + .012); b.position.set(x, R.fy + BOARD.y, z); b.rotation.y = R.yaw || 0; b.userData.sea = 1; b.layers.set(1); b.name = 'notes'; this.p.scene.add(b); this.of = R.built; this.dirty = 1;
    Promise.all(['kai', 'sans'].map(q => document.fonts.load(FONT[q].replace('{}', 40), 'Aa頂層').catch(() => 0))).then(() => { this.dirty = 1; });
  }
  drop() { if (!this.b) return; this.p.scene.remove(this.b); this.b.geometry.dispose(); this.b.material.dispose(); this.tx.dispose(); this.b = this.of = null; }
  draw() {
    const x = this.cv.getContext('2d'), L = this.notes(), C = { c: '#ffce7a', h: '#86e8ff' }, f = (n, s) => { x.font = FONT[n].replace('{}', s); }; x.setTransform(this.k, 0, 0, this.k, 0, 0); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c2f3c'); g.addColorStop(.2, '#101d27'); g.addColorStop(1, '#0c161e'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    x.fillStyle = '#ffffff'; f('kai', 38); x.fillText('Our guest, the penthouse', 44, 58); x.fillStyle = '#ff9ab8'; f('kai', 34); x.textAlign = 'right'; x.fillText('頂層套房', W - 44, 57); x.textAlign = 'left'; x.strokeStyle = '#ff9ab8'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(44 + i * (W - 88) / 40, 76 + Math.sin(i * 1.3) * 1.6); x.stroke();
    const d = Math.min(50, 412 / L.length); L.forEach(([w, t], i) => { let s = Math.min(33, d * .74); f('kai', s); while (x.measureText(t).width > W - 150 && s > 18) f('kai', --s); x.fillStyle = C[w]; x.save(); x.translate(56, 122 + i * d); x.rotate((i * 7 % 5 - 2) * .0022); x.fillText(t, 26, 0); x.beginPath(); x.arc(6, -s * .32, 5, 0, 7); x.fill(); x.restore(); });
    f('kai', 23); x.fillStyle = '#c8d4da'; x.fillText('Wipe this when they go ashore for good. Not before.  C.', 44, H - 20); this.tx.needsUpdate = true;
  }
  /** you stand and read it, and somebody notices */
  read(R) {
    const p = this.p, near = [p.A.h, p.A.c].find(a => a && a.R === R && Math.hypot(a.x - p.foot.x, a.z - p.foot.z) < 7), n = p.pn.nb || 0, k = near?.k || (n % 2 ? 'c' : 'h'), L = T.BOARD; p.at = 'read'; p.ship.look(R, [BOARD.x, 1.72, -4.3, Math.PI], { pitch: .03, fov: 58, end: () => { p.at = null; } }); p.walk.wait(() => { if (p.at !== 'read') return; p.pn.nb = n + 1; p.keep(); near ? p.say(near, n ? pick(L[k]) : L.first[k], 7000) : p.you(n ? pick(L.you) : L.you[0], 6000); }, 3600);
  }
  // ================= without being asked =================
  step(dt) {
    const p = this.p, R = p.P.lo; if (R.built !== this.of) { this.drop(); if (R.built) this.make(R); } if (this.dirty && this.b) { this.dirty = 0; this.draw(); }
    if (p.at !== 'sit' || p.S.mode !== 'sit' || p.bs || !p.on || !p.yours || p.pn.dnd || p.guests || p.capt || p.esc) { this.w = 0; return; } if ((this.w += dt) < 8 || Math.abs(p.env.hour - this.last) < 2.5) return; const i = this.usual; if (i < 0) { this.w = -30; return; }
    const a = [p.A.c, p.A.h].find(q => q?.R?.pent && !q.offer && !q.tk && (!q.job || q.job === 'greet')); if (!a) { this.w = 5; return; } this.last = p.env.hour; this.w = 0; p.job(a, p.pour(a, i, pick(T.USUAL[a.k]).replace('%', AS[i])), 'your drink');
  }
}

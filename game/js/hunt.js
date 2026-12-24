// Small things somebody has left all over the city: on the edges of roofs, on terraces, down back lanes, out on the water and hanging between the towers.
// Lucky cats in Taipei, stone guardians in Seoul, paper cranes in Shanghai. Under every third one there's a note, and together the notes tell you who left them.
import { THREE, GB, col, mul, rng, clamp, damp } from './core.js';
import { heightAt, kerbAt, solidsNear, PROM, RIVER, afoot } from './plan.js';
import { under, dry } from './drive.js';
import { floorsOf } from './upstairs.js';
import { Interiors } from './interiors.js';
import { open } from './guns.js';
import { CITY } from './where.js';
import { load, store } from './keep.js';

const { sin, cos, hypot: hyp, PI, abs, max, min } = Math;
export const HUNT = {
  taipei: { one: 'Lucky cat', many: 'Lucky cats', c: '#ffd25a', who: 'Notes from a sign fitter to her brother', notes: [
    'First roof. You held the ladder and sang, so I\'d know you were still there.',
    'This is where we hung the big red one. You said nobody up here owes anybody anything.',
    'The boss said ropes cost extra. We laughed. We were nineteen and twenty-two.',
    'You taught me to look at the next hold and never at the street.',
    'It rained the night before. I said wait. You said the shop opens in the morning.',
    'They paid us both for the full day. I put your envelope in the river.',
    'I leave one on every roof we worked. People think they\'re for luck. They\'re so I can find my way round again.',
    'That\'s the last one. I\'m too old for ladders now. If you\'ve found them all, you know the way. Wear a rope.'] },
  seoul: { one: 'Stone guardian', many: 'Stone guardians', c: '#5af0dc', who: 'Notes from a retired fireman', notes: [
    'My grandmother said these eat fire. So I put one wherever we were too late.',
    'Third floor. Two children, both out. This one\'s only to say thank you.',
    'The stairs were full of boxes. Nobody had checked them since spring.',
    'I carried a man out of here, and he hit me for leaving his dog. I went back for the dog.',
    'My captain went in here. I was holding the hose.',
    'They\'ve put up a new building with a nicer sign. You\'d never know.',
    'The owner paid a man not to look at the fire doors. He came to the funeral. He sent flowers.',
    'That\'s all of them. Check your doors. Keep your stairs clear.'] },
  shanghai: { one: 'Paper crane', many: 'Paper cranes', c: '#ff6a4a', who: 'Notes from a night nurse', notes: [
    'Bed 4. He asked me what the river looked like tonight. I told him it was busy.',
    'Bed 11. She sold buns on this corner for thirty years, so I put hers here.',
    'Bed 2. The police had three names for him. None of them was his.',
    'Bed 9. He wanted the window open so he could hear the boats.',
    'Bed 7. Twenty years old, shot in the leg over somebody else\'s money. Nobody from his side came.',
    'Bed 1. She taught me this job. She sat up to tell me I\'d made the bed wrong.',
    'They ask why I fold these. Somebody ought to know that they were here.',
    'Bed 12 is empty tonight. So this one\'s for whoever finds it. Go home before it gets light.'] } }[CITY];
const PRIZE = { 6: ['Half a pocketful', 2000, ''], 12: ['Gold cloth', 3000, 'Your parachute is gold from now on.'], 18: ['Most of them', 5000, ''], 24: ['Every one of them', 20000, 'Your wing suit is a better one now. It glides a lot further.'] };

// ================= the things themselves, about knee high =================
const MAKE = {
  taipei(g) {
    const y = col('#f6b93a'), w = col('#fff3dc'), r = col('#e8241c'), k = col('#1b1412'), G = col('#ffe27a'); g.ball(0, .2, 0, .19, y, .5, g.ax, 1.12, 12); g.ball(0, .16, .1, .13, w, .4, g.ax, 1.05, 10); g.ball(0, .49, .02, .165, y, .55, g.ax, .92, 12); g.ball(0, .45, .13, .07, w, .5, g.ax, .8, 8);
    for (const s of [-1, 1]) { g.cyl(s * .1, .59, .72, .01, .062, .004, 5, y, .55); g.cyl(s * .1, .6, .69, .032, .032, .002, 4, r, .7); g.ball(s * .062, .515, .163, .02, k, 0, g.ax, 1.3, 6); g.ball(s * .1, .045, .15, .055, w, .4, g.ax, .8, 7); } g.ball(0, .478, .195, .014, r, .6, g.ax, .8, 5);
    g.limb([-.15, .3, .04], [-.215, .46, .08], .048, .044, y, .55); g.limb([-.215, .46, .08], [-.19, .6, .13], .046, .052, w, .7); g.limb([.13, .26, .1], [.05, .2, .2], .045, .045, y, .5); g.cyl(0, .355, .375, .02, .14, .14, 14, r, .8); g.ball(0, .345, .15, .027, G, 1.6, g.ax, 1, 8); g.cube(.02, .19, .215, .11, .15, .02, G, 1.5);
  },
  seoul(g) {
    const s = col('#8fb8b0'), d = col('#5d8780'), e = col('#5af0dc'), k = col('#0e1a1a'); g.cube(0, .035, 0, .42, .07, .5, d, .15); g.ball(0, .25, -.07, .18, s, .3, g.ax, 1.02, 12); g.ball(0, .28, .06, .14, s, .3, g.ax, 1.1, 10); g.ball(0, .49, .09, .17, s, .32, g.ax, .92, 12); g.cube(0, .44, .23, .17, .09, .09, s, .32); g.cube(0, .405, .235, .14, .022, .1, e, 1.6); g.ball(0, .5, .275, .03, d, .2, g.ax, .8, 6);
    for (const q of [-1, 1]) { g.ball(q * .075, .55, .22, .038, e, 1.8, g.ax, 1, 8); g.ball(q * .078, .553, .247, .017, k, 0, g.ax, 1, 6); g.limb([q * .11, .26, .12], [q * .11, .09, .18], .055, .048, s, .3); g.ball(q * .11, .09, .21, .055, d, .2, g.ax, .7, 7); g.ball(q * .15, .12, -.1, .09, s, .3, g.ax, 1, 8); for (let i = 0; i < 4; i++) g.ball(q * (.1 + .05 * sin(i)), .44 + i * .055, -.03 - .02 * i, .05, d, .25, g.ax, 1, 7); g.ball(q * .13, .62, .06, .035, d, .25, g.ax, 1.4, 6); } g.cyl(0, .63, .74, .09, .035, .008, 6, e, 1.2); g.limb([0, .25, -.23], [0, .47, -.29], .05, .03, d, .3); g.ball(0, .5, -.28, .06, d, .3, g.ax, 1.1, 7);
  },
  shanghai(g) {
    const a = col('#ff4a30'), b = col('#ffb05a'), c = col('#c8261a'), T = (p, q, r, k, e = .75) => { g.quad(p, q, r, r, undefined, k, e); g.quad(r, q, p, p, undefined, mul(k, .7), e); }, f = [0, .34, .16], k = [0, .34, -.16], u = [0, .14, 0]; for (const s of [-1, 1]) { const w = [s * .46, .52, -.06], v = [s * .2, .36, -.12]; T(f, w, u, s > 0 ? a : c); T(u, w, k, b); T(f, v, w, a, .9); T(f, [s * .06, .27, 0], u, c); T(k, [s * .06, .27, 0], u, c); T([0, .32, .1], [s * .025, .56, .36], [0, .24, .14], a); T([0, .32, -.1], [0, .6, -.4], [s * .03, .26, -.12], b); T([0, .6, .35], [0, .5, .5], [s * .025, .54, .34], c, .9); }
  } };

export class Hunt {
  /** c: S ui snd scene mats walk city jobs chute record money atlas */
  constructor(c) { Object.assign(this, c); const h = load().hunt || {}; this.all = h; this.got = new Set(h[CITY] || []); this.t = 0; const g = new GB(); MAKE[CITY](g); const b = new GB(), st = col('#6f675c'); MAKE[CITY](b); b.cube(0, -.54, 0, .15, 1.08, .15, st, .05); this.geo = g.build(); this.geoP = b.build(); this.list = this.lay(); for (const q of this.list) if (!this.got.has(q.i)) { const m = q.m = new THREE.Mesh(q.k === 'roof' ? this.geoP : this.geo, this.mats.c); m.position.set(q.x, q.y, q.z); m.rotation.y = q.h; m.visible = false; m.scale.setScalar(q.k === 'air' ? 2.6 : q.k === 'water' ? 1.9 : 1.15); if (q.k === 'roof') m.scale.y = 1; this.scene.add(m); } this.perks(); }
  get n() { return this.got.size; }
  /** where they are: always the same places */
  lay() {
    const r = rng({ taipei: 88, seoul: 2002, shanghai: 1843 }[CITY]), out = [], far = (x, z, d) => out.every(q => hyp(q.x - x, q.z - z) > d), add = (k, x, y, z, h) => out.push({ i: out.length, k, x, y, z, h }); let bl = this.city.blds.filter(B => !B.hub && !B.pad), t = 0;
    while (out.length < 10 && t++ < 500) { const B = bl[r() * bl.length | 0], f = floorsOf(B, Interiors.rec).at(-1); if (!f?.roof) continue; const F = f.hall, q = [F.x, F.z - F.D, F.x + F.w, F.z], S = [['S', q[3] + .12, 0], ['N', q[1] - .12, PI], ['E', q[2] + .12, PI / 2], ['W', q[0] - .12, -PI / 2]].filter(s => (B.tw || B.faces[s[0]] === 'street')); if (!S.length) continue; const [k, e, h] = S[r() * S.length | 0], u = .25 + r() * .5, ns = k === 'S' || k === 'N', x = ns ? q[0] + (q[2] - q[0]) * u : e, z = ns ? e : q[1] + (q[3] - q[1]) * u; if (!far(x, z, 55)) continue; add('roof', x, f.hall.fy + 1.07, z, h); out.at(-1).R = f.hall; }
    t = 0; const T = bl.filter(B => B.tw && B.n); while (out.length < 13 && T.length && t++ < 300) { const B = T[r() * T.length | 0], q = B.up, w = B.tw.rect, c = [[(q[0] + w[0]) / 2, w[0] - q[0], 1], [(q[2] + w[2]) / 2, q[2] - w[2], 1], [(q[1] + w[1]) / 2, w[1] - q[1], 0], [(q[3] + w[3]) / 2, q[3] - w[3], 0]].filter(s => s[1] > 1.6); if (!c.length) continue; const s = c[r() * c.length | 0], x = s[2] ? s[0] : q[0] + (q[2] - q[0]) * (.2 + r() * .6), z = s[2] ? q[1] + (q[3] - q[1]) * (.2 + r() * .6) : s[0]; if (far(x, z, 40)) add('ledge', x, B.y0 + B.n * B.fh + .02, z, r() * 6); }
    t = 0; const doors = (x, z) => this.jobs.inner.list.some(R => !R.up && abs(R.x - x) + abs(R.z - z) < 14 && R.fronts?.length && (() => { const p = this.jobs.lx(R); return hyp(p.x - x, p.z - z) < 3.4; })()); while (out.length < 19 && t++ < 4000) { const x = PROM.x0 + 6 + r() * 760, z = -290 + r() * 580; if (!afoot(x, z) || !dry(x, z) || !open(x, z, .45)) continue; let wall = 0, h = 0; for (let i = 0; i < 4; i++) { const a = i * PI / 2; if (solidsNear(x + sin(a) * .95, z + cos(a) * .95).some(s => s.b && x + sin(a) * .95 > s.x0 && x + sin(a) * .95 < s.x1 && z + cos(a) * .95 > s.z0 && z + cos(a) * .95 < s.z1)) { wall++; h = a + PI; } } if (!wall || !far(x, z, 60) || doors(x, z)) continue; const y = heightAt(x, z) + kerbAt(x, z); if (y < 2) add('lane', x, y + .01, z, h); }
    t = 0; while (out.length < 21 && t++ < 600) { const x = RIVER.x1 - 30 - r() * 90, z = -230 + r() * 460; if (!dry(x, z) && !dry(x + 14, z) && !dry(x - 14, z) && far(x, z, 120)) add('water', x, .5, z, r() * 6); }
    t = 0; while (out.length < 24 && t++ < 24000) { const B = bl[r() * bl.length | 0], a = r() * 6.28, d = 14 + r() * 16, x = (B.x0 + B.x1) / 2 + sin(a) * d, z = (B.z0 + B.z1) / 2 + cos(a) * d, y = 34 + r() * 30; let ok = 1; for (let i = 0; i < 8 && ok; i++) for (const s of solidsNear(x + sin(i * .785) * 5, z + cos(i * .785) * 5)) if (s.b && s.h > y - 6 && x + sin(i * .785) * 5 > s.x0 - 1 && x + sin(i * .785) * 5 < s.x1 + 1 && z + cos(i * .785) * 5 > s.z0 - 1 && z + cos(i * .785) * 5 < s.z1 + 1) ok = 0; let top = 0; for (const b of bl) if (hyp((b.x0 + b.x1) / 2 - x, (b.z0 + b.z1) / 2 - z) < 45) top = max(top, b.tw ? b.tw.y0 + b.tw.n * b.tw.fh : b.y0 + b.n * b.fh); if (ok && top > y + (t < 6000 ? 4 : -12) && x > PROM.x1 && far(x, z, 60)) add('air', x, y, z, r() * 6); }
    return out;
  }
  perks() { this.chute.better?.(this.n >= 12, this.n >= 24); }
  step(dt) {
    this.t += dt; const S = this.S, f = this.walk.foot, V = this.walk.rider.car, me = S.foot ? f : V || this.walk.rider, x = me.x, y = me.y + (S.foot ? .5 : .8), z = me.z; let near = null, nd = 1e9; for (const q of this.list) { const m = q.m; if (!m) continue; if (q.gone) { q.gone += dt; const k = min(1, q.gone / .7); m.position.y += dt * 1.6; m.rotation.y += dt * (4 + k * 14); m.scale.setScalar(max(.001, q.s * (1 + .25 * sin(k * PI)) * (1 - k * k))); if (k >= 1) { this.scene.remove(m); q.m = null; } continue; }
      const d = hyp(q.x - x, q.z - z), dy = abs(q.y - y); m.visible = d < (q.k === 'air' ? 420 : 190); if (!m.visible) continue; if (q.k === 'air') { m.rotation.y += dt * .9; m.position.y = q.y + sin(this.t * 1.1 + q.i) * .3; } else if (q.k === 'water') { m.position.y = q.y + sin(this.t * 1.3 + q.i) * .09; m.rotation.z = sin(this.t * 1.1) * .06; m.rotation.y += dt * .25; } else if (CITY === 'shanghai') m.rotation.y = q.h + sin(this.t * .7 + q.i) * .25;
      const R = q.k === 'air' ? 5.5 : q.k === 'water' ? 5 : q.k === 'roof' ? 1.9 : 1.5; if (S.mode === 'ride' && (S.foot || q.k === 'water' || q.k === 'air') && d < R && dy < (q.k === 'air' ? 5.5 : 2.2)) { this.find(q); continue; } if (d + dy * .5 < nd) { nd = d + dy * .5; near = q; } }
    this.near = nd < 46 && S.mode === 'ride' ? near : null; if (this.near && (this.bt = (this.bt ?? .5) - dt) < 0) { const k = clamp(1 - nd / 46, 0, 1); this.bt = 3.4 - 2.2 * k; this.snd.ping?.(.25 + .75 * k); if (!S.heard) { S.heard = 1; this.help(`That sound is a ${HUNT.one.toLowerCase()}. There are 24 hidden in this city. The sound comes faster as you get closer.`); } }
  }
  find(q) {
    q.gone = .001; q.s = q.m.scale.x; this.got.add(q.i); store({ hunt: { ...(load().hunt || {}), [CITY]: [...this.got] } }); const n = this.n, P = PRIZE[n]; let pay = 150; this.snd.ding?.(1); this.record?.()?.add('found'); this.ui.pop(`${HUNT.one}. ${n} of 24. +${this.money(pay)}`); if (n % 3 === 0) { const t = HUNT.notes[n / 3 - 1]; setTimeout(() => this.ui.toast('There\'s a note under it', `"${t}"`, 9000), 700); } if (P) { pay += P[1]; setTimeout(() => this.ui.toast(P[0], `${n} of 24 found. ${this.money(P[1])}. ${P[2]}`.trim(), 7000), 1600); } this.S.money += pay; this.perks();
  }
  /** the notes, to read again: a page of the record */
  page(b, el) {
    const d = el('p', 'hn', `${HUNT.many}: ${this.n} of 24 in this city. They're on roof edges and terraces, down back lanes, out on the water, and up between the towers. When you're close, you'll hear one.`); b.append(d); if (this.n >= 3) b.append(el('h4', '', HUNT.who)); HUNT.notes.slice(0, this.n / 3 | 0).forEach(t => b.append(el('p', 'nt', `"${t}"`)));
  }
}

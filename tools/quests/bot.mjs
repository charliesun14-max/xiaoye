// Plays quests through the real game code: walks up, presses the real options, does each step.
export function bot(G, D, W) {
  const Q = G.quests(), w = G.walk(), f = w.foot, S = G.S, inner = G.inner(), rider = G.rider(); w.instant = 1; const hyp = Math.hypot; const o = {};
  o.st = (n = 10, d = 1 / 30) => { for (let i = 0; i < n; i++) G.step(d); };
  o.skip = () => { let i = 0; while (S.mode === 'talk' && !G.ui.opts && i++ < 90) G.ui.next(); };
  o.foot = () => { if (!S.foot) { rider.v = 0; w.dismount(); } };
  o.at = (x, z, R = null, h = 0) => { o.foot(); f.place(x, z, h, R); inner.floor = null; if (R?.up && R !== G.live().deck) { const F = w.floors(R)?.find(q => q.rooms.includes(R)); inner.floor = F || null; } else if (R === G.live().deck) inner.floor = { rooms: [R] }; w.entered(R, null); o.st(3); };
  o.seek = (re, tries) => { for (const [x, z, R, h] of tries) { o.at(x, z, R, h); const a = w.action(); if (a && re(a)) return a; } return null; };
  o.around = (x, z, R, r = [1.1, 1.5, .8, 1.9]) => { const l = []; for (const q of r) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; l.push([x + Math.sin(a) * q, z + Math.cos(a) * q, R, a + Math.PI]); } return l; };
  /** walk up to somebody and open the conversation */
  /** relatives give their family job first; this has them all speak for you already */
  o.family = async () => { const F = await import('../../game/js/family.js'), J = G.jobs?.(); if (J) { J.fam.ph = 9; J.fam.rank = 5; for (const m of F.MEMBERS) J.member(m.k).s = 3; } };
  o.greet = id => {
    let a = null, t; if (id.startsWith('p:')) { const m = G.npcsOf()[id.slice(2)]; m.visible = true; const p = m.position; t = o.around(p.x, p.z, null, [1.5, 2, 2.4, 3]); a = o.seek(q => q.label?.includes(o.name(id)), t); }
    else if (id === 'cat') { const c = G.live().cats[0].position; a = o.seek(q => /cat/.test(q.label || ''), o.around(c.x, c.z, null)); }
    else if (id.startsWith('c:')) { const A = Q.act.find(q => q.id === id)?.a; if (!A) return 0; a = o.seek(q => q.label, o.around(A.x, A.z, null)); }
    else { const R = o.room(id); if (!R) return 0; const B = inner.build(R), m = B.acts.filter(q => ['main', 'home', 'desk'].includes(q.id)), K = B.keep; const T = []; const S2 = R.street ? null : R; for (const q of m) T.push([q.x, q.z, S2, Math.atan2((K?.x ?? R.cx - R.nx) - q.x, (K?.z ?? R.cz - R.nz) - q.z)], ...o.around(q.x, q.z, S2, [.4, .9])); if (K) T.push(...o.around(K.x, K.z, S2, [1.4, 2, 2.3])); a = o.seek(q => m.length ? ['main', 'home', 'desk'].includes(q.id) : q.id === 'who' || q.label && q.label.includes(w.nameAt(R)), T); }
    if (!a) return 0; w.do(a); return S.mode === 'talk'; };
  o.name = id => Q.whoStory(id.slice(2)).n;
  o.room = id => { if (id.startsWith('k:')) { const h = Q.homes[id.slice(2)]; if (h) return h.R; return o.up[id.slice(2)]; } return null; };
  o.up = {}; { const seen = new Set(); for (const R of inner.list) { const b = R.b; if (!b || b.hub || b.land || seen.has(b)) continue; seen.add(b); const fl = w.floors(R); if (!fl) continue; for (const F of fl) for (const r of F.rooms) if (!o.up[r.key]) o.up[r.key] = r; if (seen.size > 400 && o.up.dentist && o.up.school && o.up.study && o.up.capsule || seen.size > 818) break; } }
  o.choose = re => { const O = G.ui.opts; if (!O) return 0; const i = O.findIndex(t => re.test(t)); if (i < 0) return 0; G.ui.pick(i); return 1; };
  o.accept = id => { if (!o.greet(id)) return 'cannot greet'; if (!o.choose(/help with anything|Anything else|anything else|Ask what it wants|looking for me|wants now/)) return 'no offer: ' + G.ui.opts; o.skip(); if (!o.choose(/do it|Accept/)) return 'no accept: ' + G.ui.opts; return ''; };
  o.end = () => { let i = 0; while (S.mode === 'talk' && i++ < 20) { o.skip(); if (G.ui.opts) { const q = Q.act.find(q => q.def.end || q.def.steps[q.i]?.q); G.ui.pick(G.ui.opts.length - 1); } } };
  /** do one step for real */
  o.go = q => {
    const s = q.def.steps[q.i], i = q.i, moved = () => q.i !== i || !Q.act.includes(q); const near = (l, r) => o.at(l.x, l.z);
    if (!s) { if (!o.greet(q.id)) return 'cannot get back to giver'; if (!o.choose(/It's done|Report/)) return 'no report: ' + G.ui.opts; for (let t = 0; t < 8 && S.mode === 'talk'; t++) { o.skip(); if (G.ui.opts) G.ui.pick(q.def.end && !o.ended ? (o.ended = 1, q.def.end.a) : o.turn || 0); } o.ended = 0; return Q.act.includes(q) ? 'did not finish' : ''; }
    if (s.k === 'talk') { if (!o.greet(s.who)) return 'cannot greet ' + s.who; const O = G.ui.opts; if (!o.choose(/^(Hand over|Ask for|About)/)) return 'no option ' + O; for (let t = 0; t < 8 && S.mode === 'talk'; t++) { o.skip(); if (G.ui.opts) G.ui.pick(s.q.a); } }
    else if (s.k === 'find') { for (const p of [...q.d.props]) { if (Q.act.includes(q) && q.i === i) { o.at(p.x, p.z); if (hyp(f.x - p.x, f.z - p.z) > 1.1) return `prop blocked at ${p.x.toFixed(1)},${p.z.toFixed(1)} ended ${f.x.toFixed(1)},${f.z.toFixed(1)}`; o.st(3); } } }
    else if (s.k === 'put') { for (const p of [...q.d.props]) { if (moved()) break; const a = o.seek(a => /^Put/.test(a.label || ''), [[p.x, p.z, null, 0], ...o.around(p.x, p.z, null, [.7])]); if (!a) return 'cannot put'; w.do(a); o.st(2); } }
    else if (s.k === 'snap') { const l = Q.loc(s.at, q), O = Array.isArray(s.of) ? s.of : o.AT[s.of]; near(l); S.mode = 'photo'; const c = G.cam(), y = O.length > 2 ? O[1] : 3; c.position.set(f.x, f.y + 2, f.z); c.lookAt(O[0], y, O[O.length - 1]); c.updateMatrixWorld(); for (let k = 0; k < 40 && !moved(); k++) Q.step(1 / 240, true); S.mode = 'ride'; o.occ = 0; }
    else if (s.k === 'race') { w.mount(true); for (const g of [...q.d.g]) { rider.x = g.x; rider.z = g.z; rider.v = 0; o.st(4); if (hyp(rider.x - g.x, rider.z - g.z) > 5) return 'gate blocked'; } }
    else if (s.k === 'dash') { o.at(...q.d.f); o.st(3); const c = Q.centre(s, q); const L = hyp(c.x - f.x, c.z - f.z); if (L / 7.3 > s.sec * .85) return 'dash too long ' + L; o.at(c.x, c.z); o.st(3); }
    else if (s.k === 'play') Q.score(s.g, s.min), o.pending = 1; else if (s.k === 'did') for (let k = 0; k < (s.n || 1); k++) w.did(s.id); else if (s.k === 'use') Q.emit('use', s.key);
    else if (s.k === 'stay') { near(Q.loc(s.at, q)); f.v = 0; o.st(s.s * 30 + 30); } else if (s.k === 'horn') { near(Q.loc(s.at, q)); for (let k = 0; k < s.n; k++) G.sndOf().horn(true); } else if (s.k === 'slide') for (let k = 0; k < s.n; k++) w.world.event('boost', 1); else if (s.k === 'fast') { w.mount(true); for (let k = 0; k < 400 && !moved(); k++) { rider.v = 17; Q.step(1 / 30, true); } }
    else if (s.k === 'look') { w.fx(s.w); o.st(3); }
    else if (s.k === 'meet') { const a = o.seek(a => a.label === `Talk to ${s.n}`, o.around(q.d.a.x, q.d.a.z, null)); if (!a) return 'cannot meet'; w.do(a); o.skip(); }
    else if (s.k === 'lead') { const A = q.d.a, a = o.seek(a => a.label === `Talk to ${s.n}`, o.around(A.x, A.z, null)); if (!a) return 'cannot meet ' + s.n; w.do(a); o.skip(); const P = Q.walkTest(f.x, f.z, q.d.to.x, q.d.to.z), L = P.L; let maxj = 0; for (let t = 0; t < L / 3.2 + 12 && !moved(); t += 1 / 30) { const [x, z, h] = P.at(Math.min(L, t * 3.2)); f.x = x; f.z = z; f.h = h; f.v = 3.2; f.y = G.hAt(x, z); const ax = A.x, az = A.z; Q.step(1 / 30, true); maxj = Math.max(maxj, hyp(A.x - ax, A.z - az)); } o.jump = Math.max(o.jump || 0, maxj); if (!moved()) return `did not arrive: they are ${hyp(A.x - q.d.to.x, A.z - q.d.to.z).toFixed(0)} m off`; }
    else if (s.k === 'tail') { const A = q.d.a; for (let t = 0; t < 400 && !moved(); t += 1 / 30) { f.x = A.x - Math.sin(A.yaw) * 14; f.z = A.z - Math.cos(A.yaw) * 14; f.room = null; f.v = 2; const ax = A.x, az = A.z; Q.step(1 / 30, true); o.jump = Math.max(o.jump || 0, hyp(A.x - ax, A.z - az)); } if (!moved()) return 'tail never ended'; }
    else if (s.k === 'chase') { const r = q.d.r; o.at(r.x, r.z + 4); let t = 0; const sp = s.sp > 7 ? 16 : 7.35; f.room = null; for (; t < 90 && !moved(); t += 1 / 30) { const dx = r.x - f.x, dz = r.z - f.z, L = hyp(dx, dz) || 1; f.x += dx / L * Math.min(L, sp / 30); f.z += dz / L * Math.min(L, sp / 30); f.v = sp; Q.step(1 / 30, true); } if (!moved()) return 'never caught'; o.last = `caught after ${t.toFixed(0)} s`; }
    else if (s.k === 'fight') { const B = G.brawl(), l = q.d.o; o.at(l.x + 3.4, l.z + 3.4); f.yaw = f.h = Math.atan2(l.x - f.x, l.z - f.z); let up = 0, t = 0; for (; t < 1500 && !moved(); t++) { o.st(1); if (B.on) { up = Math.max(up, B.e.length); B.hp = 8; if (t % 6 === 0) for (const e of B.up) B.land(e, true, 0); } else if (B.o?.j === l && t % 40 === 20) { const e = B.up[0], c = l.guns ? e : l; if (c) o.at(c.x + (t % 80 < 40 ? 2.5 : -2.5), c.z + 2.5); } } o.fights = (o.fights || 0) + 1; if (!moved()) return `fight not finished: on ${B.on}, standing ${B.up.length}, seen ${up}, place ${l.x.toFixed(0)},${l.z.toFixed(0)}`; if (up < l.n) return `only ${up} of ${l.n} came`; o.st(20); }
    else if (s.k === 'ask') { for (let k = 0; k < 40 && !moved(); k++) { const O = { id: 't:' + k, n: 'x', zh: '', g: { x: f.x + 1, z: f.z } }; const l = Q.options(O).find(a => a.t === s.q); if (!l) return 'no question'; l.f(); o.skip(); } }
    return ''; };
  return o;
}

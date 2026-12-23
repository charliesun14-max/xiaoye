// Driving, by itself: gets into one of everything, drives it about for a while, gets out again, and checks that nobody ended up anywhere they shouldn't.
// bash tools/s.sh dr_ "|$(cat tools/drive.js)" "a|driveAll('sedan','bus')"
G.begin(0, true); for (let i = 0; i < 80 && G.S.mode === 'talk'; i++) { if (G.ui.opts) [...document.querySelectorAll('#tOpts button')].at(-1)?.click(); else G.ui.next?.(); } G.env.hour = 20.6; G.S.fam.op = 1;
{ const st = G.stage(); window.blind = f => { const r = st.render; st.render = () => { }; return Promise.resolve(f()).finally(() => { st.render = r; }); }; }
window.driveAll = (...k) => blind(() => driveAll1(...k)); window.others = () => blind(others1);
window.driveAll1 = async (...kinds) => {
  const P = await import('/js/plan.js'), W = await import('/js/wheels.js'), DR = await import('/js/drive.js'), D = G.drive(), F = G.walk().foot, R = G.rider(), K = G.inp.k, w = G.walk(), bad = [], out = [], H = G.S;
  const at = (x, z, h = 0) => { G.inner().floor = null; F.place(x, z, h, null); F.on = true; H.foot = true; F.m.visible = true; w.dressBody(); }, chk = (c, t) => { if (!c) bad.push(t); };
  for (const k of kinds.length ? kinds : Object.keys(W.SPEC).filter(k => k !== 'scoot')) {
    const q = W.SPEC[k], water = q.med === 'water', air = q.med === 'air'; for (const m of [...D.list]) if (m.test) D.drop(m); const V = D.add(k, '#5a7a9a', ...(water ? [-392 - q.w / 2 + 6, -2.2 - q.w / 2, 1.57] : air ? [-425, 0, 1.57] : [-300, 0, 1.57])); V.test = 1; V.mine = 1; V.at = [V.x, V.z, V.h]; if (water || air) for (const m of [...D.list]) if (m !== V && !m.npc && Math.hypot(m.x - V.x, m.z - V.z) < 16) D.drop(m);
    if (water) at(V.x, 0, 0); else { const [x, z] = V.side(1, 1.1); at(x, z, 0); } G.run(20); const n = D.near(); chk(n?.V === V, k + ': not within reach, ' + JSON.stringify(n && Object.keys(n))); if (n?.V !== V) continue; w.toggle(); let i = 0; for (; i < 400 && (D.seq || R.car !== V); i++) G.step(1 / 60); chk(R.car === V && !D.seq, k + ': never sat down'); chk(!H.foot, k + ': still on foot');
    let far = 0, stuck = 0, wall = 0, jump = 0, px = R.x, pz = R.z, py = R.y, still = 0, top = 0, L = null, li = 0, back = 0; const N = 60 * 45, ang = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }, U = await import('/js/pursue.js');
    for (let t = 0; t < N; t++) { // somewhere to go, and a steering wheel
      if (!L || li >= L.length) { const n = P.nodes[Math.random() * P.nodes.length | 0], o = water ? U.offshore(R, 80, 220) : [n.x, n.z]; L = water ? U.sail(R.x, R.z, ...o) : air ? [o] : [...P.route(R.x, R.z, ...o).pts, o]; li = 0; } const g = L[li], d0 = Math.hypot(g[0] - R.x, g[1] - R.z); if (d0 < (water || air ? 14 : 5 + q.l * .45)) { li++; continue; }
      const e = ang(R.h, Math.atan2(g[0] - R.x, g[1] - R.z)), ae = Math.abs(e); if (still > 70 && !back) { back = 90; } if (back) back--; const ste = back ? -e : e; K.KeyA = ste > .06 ? 1 : 0; K.KeyD = ste < -.06 ? 1 : 0; const lim = water || air ? 99 : (ae > .5 ? 5 : d0 < 16 ? 8 : 16) * (q.l > 6 ? .7 : 1); K.KeyW = !back && Math.abs(R.v) < lim ? 1 : 0; K.KeyS = back || R.v > lim + 2 ? 1 : 0; if (air) { K.Space = R.y < 60 ? 1 : 0; K.ShiftLeft = R.y > 100 ? 1 : 0; }
      if (V.hp < 3) V.hp = q.hp; G.step(1 / 60); const d = Math.hypot(R.x - px, R.z - pz, R.y - py); if (d > .95) jump++; far += d; still = Math.abs(R.v) < .4 ? still + 1 : 0; if (still > 500) stuck++; px = R.x; pz = R.z; py = R.y; top = Math.max(top, Math.abs(R.v));
      if (![R.x, R.y, R.z, R.v, R.h].every(Number.isFinite)) { bad.push(k + ': not a number'); break; }
      if (!air) for (const s of P.solidsNear(R.x, R.z)) if (R.x > s.x0 + .05 && R.x < s.x1 - .05 && R.z > s.z0 + .05 && R.z < s.z1 - .05 && s.h > .6) { wall++; break; }
      if (air) { const u = DR.under(R.x, R.z, R.y + 1); if (R.y < u.h - .3) wall++; }
      if (water && (R.x > -376 || R.x < -588)) wall++; if (!water && !air && R.x < -376 && !P.onPier(R.x, R.z)) wall++; if (R.car !== V) { bad.push(k + ': thrown out'); break; }
    }
    for (const c in K) K[c] = 0; chk(!wall, `${k}: ${wall} frames inside something`); chk(!stuck, `${k}: stuck for ${stuck} frames`); chk(!jump, `${k}: ${jump} jumps`); chk(far > (q.max < 13 || q.l > 6 ? 120 : 200), `${k}: only went ${far | 0} m`);
    // and out again
    if (water) { Object.assign(R, { x: V.at[0], z: V.at[1], h: V.at[2], va: V.at[2], v: 0 }); } if (air) { Object.assign(R, { x: -425, z: 0, h: 1.57, va: 1.57, v: 0, y: 6 }); K.ShiftLeft = 1; for (let i = 0; i < 400; i++) G.step(1 / 60); K.ShiftLeft = 0; } K.Space = air ? 0 : 1; for (let i = 0; i < 200; i++) G.step(1 / 60); K.Space = 0; w.toggle(); for (let i = 0; i < 80; i++) G.step(1 / 60); chk(H.foot && !R.car, k + ': could not get out'); if (H.foot) { const { open } = await import('/js/guns.js'); chk(F.room || open(F.x, F.z, .15), k + ': got out into a wall'); /* not P.collide: that is for vehicles, which can't go under the arcades */ chk(F.x > -376 || P.onPier(F.x, F.z), k + ': got out into the river'); chk(!F.m.A?.base || F.m.A.base !== 'drive', k + ': still sitting'); }
    else if (R.car) D.reset(); out.push(`${k} ${far | 0}m ${(top * 3.6) | 0}km/h`);
  }
  return { bad, out };
};
/** the boats and helicopters that other people drive: nowhere they shouldn't be, all the way round */
window.others1 = async () => {
  const P = await import('/js/plan.js'), DR = await import('/js/drive.js'), D = G.drive(), bad = [];
  for (const m of D.npc) { const N = m.npc; for (let s = 0; s < N.L; s += 1.5) { const p = N.c.getPointAt(s / N.L), q = N.c.getPointAt((s / N.L + 3 / N.L) % 1), h = Math.atan2(q.x - p.x, q.z - p.z); if (m.q.med !== 'water') continue; for (const o of [-1, 0, 1]) { const c = { x: p.x + Math.sin(h) * o * (m.l / 2 - m.w / 2), z: p.z + Math.cos(h) * o * (m.l / 2 - m.w / 2) }, a = { ...c }; P.collide(c, m.w / 2); if (Math.hypot(c.x - a.x, c.z - a.z) > .1 || a.x > -377 || a.x < -589) { bad.push(`${m.k} touches something at ${a.x | 0},${a.z | 0}`); break; } } } }
  for (let t = 0; t < 60 * 120; t++) { for (const m of D.npc) { D.drift(m, 1 / 60, t / 60); if (m.q.med === 'air') { const u = DR.under(m.x, m.z); if (m.y < u.h + 1) bad.push(`${m.k} in a roof at ${m.x | 0},${m.z | 0}`); } } if (bad.length > 30) break; }
  return { n: D.npc.length, bad: [...new Set(bad)].slice(0, 12) };
};

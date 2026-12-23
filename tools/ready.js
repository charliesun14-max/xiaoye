// how long rooms take to get ready while you ride and walk past them: the longest pieces of work in any one frame
(() => { G.begin(0, true); K(); const I = G.inner(), r = G.rider(), o = {}, T = []; const s0 = I.step.bind(I); I.step = (...a) => { const t = performance.now(), b = I.list.filter(R => R.built).length; WHO.length = 0; s0(...a); const e = performance.now() - t; T.push(e); if (e > 8) BIG.push([e.toFixed(1), ...WHO].join(' ')); };
  const WHO = [], BIG = [], a0 = I.ahead.bind(I), b0 = I.build.bind(I); I.ahead = R => { WHO.push('ahead ' + R.key + (I.half?.R === R ? I.half.at : 0)); return a0(R); }; I.build = R => { if (!R.built) WHO.push('build ' + R.key); return b0(R); };
  const st = G.stage(), rr = st.render; st.render = () => {}; const go = (name, n, f) => { T.length = 0; for (let i = 0; i < n; i++) { f(i); G.step(1 / 60); } const s = [...T].sort((a, b) => b - a); let bare = 0; o[name] = { worst: s.slice(0, 5).map(v => +v.toFixed(1)), over8: s.filter(v => v > 8).length, frames: n }; };
  for (const R of [...I.list]) if (R.built && !R.shown && R.key !== 'sky' && R.key !== 'mall') I.drop(R);
  G.S.foot = false; G.walk().mount?.(true); r.x = -300; r.z = 0; r.h = r.va = Math.PI / 2; go('ride', 900, i => { r.x = -300 + i * .27; r.z = 0; r.v = 16; });
  const f = G.walk().foot; G.S.foot = true; f.place(-60, 8, 0, null); go('walk', 900, i => { f.x = -60 + i * .055; f.z = 8; });
  f.place(G.hub().spawn.x, G.hub().spawn.z, 0, G.hub().spawn.floor.hall); go('mall', 900, i => { f.x = G.hub().spawn.x + Math.sin(i / 150) * 24; });
  st.render = rr; delete I.step; delete I.ahead; delete I.build; o.big = BIG; return JSON.stringify(o, null, 1); function K() { G.kill?.(); G.ui?.next?.(); } })()

// a picture every three seconds of every fight and chase in the story, on contact sheets of thirty. Run with tools/action.sh. Needs tools/scenes.js first
{ const st = G.stage(), rr = Object.getPrototypeOf(st).render, step = G.step, X = G.brawl(), C = G.chaser(); let t = 1.4, was = 0; window.WANT = 0; const nx = G.jobs().look; G.step = dt => {
  const on = X.on || C.on; if (on && !was) t = 1.4; was = on; if (on && (t += dt) > (window.EVERY || 3) && G.S.mode === 'ride') { t = 0; const no = st.render; st.render = rr; step(dt); SNAP((C.on ? 'chase ' : X.armed ? 'guns ' : 'fists ') + (G.jobs().cur?.id || '') + ' ' + (G.jobs().cur?.i ?? '')); st.render = no; } else step(dt); }; }
1;

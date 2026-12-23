// is the face of whoever is talking ever hidden? Stands you and somebody else in N places round the city, asks the game for its two pictures (both of you, and the speaker), and checks each with a slow, sure ray
window.TALKCAM = async (N = 150, seed = 1) => {
  const J = G.jobs(), W = G.walk(), f = W.foot, S = G.S, { heightAt, kerbAt, solidsNear } = await import('/js/plan.js'), { open, clearTo } = await import('/js/guns.js'); G.stage().render = () => { }; W.instant = 1; G.begin(0, false); for (let i = 0; i < 30; i++) { G.ui.next?.(); G.step(1 / 30); }
  S.foot = true; f.on = true; let s = seed * 7919; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, bad = { wide: [], close: [] }; let n = 0, wides = 0, last = null; const cine = J.cine; J.cine = c => { last = c; };
  const T3 = (x, y, z) => ({ x, y, z, R: null });
  for (let t = 0; t < 60000 && n < N; t++) {
    const x = -240 + r() * 500, z = -240 + r() * 480; if (!open(x, z, .35) || Math.abs(heightAt(x, z)) > 1.2 || !solidsNear(x, z).some(q => q.b || q.h > 2)) continue; const a = r() * 6.283, d = 1.4 + r() * 1.4, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (!open(X, Z, .35) || clearTo(x, z, X, Z) < 1) continue;
    n++; f.place(x, z, a, null); if (Math.hypot(x - (window.PX ?? 1e9), z - (window.PZ ?? 1e9)) > 0) { for (let i = 0; i < 6; i++) G.step(1 / 30); } f.x = x; f.z = z; f.yaw = f.h = a; for (let i = 0; i < 400 && f.lens?.todo.length; i++) f.lens.step(); f.clear(0, 0, 1, 2, f.y + 1.56); for (let i = 0; i < 4000 && f.lens?.todo.length; i++) f.lens.step();
    const y = heightAt(X, Z) + kerbAt(X, Z) + 1.5, P = { name: 'x', x: X, y, z: Z, R: null };
    last = null; J.look({ ...P }, 1); if (last.me) { wides++; const c = last.pos; if (J.walled(c.x, c.y, c.z, T3(X, y, Z)) || J.walled(c.x, c.y, c.z, T3(x, f.y + 1.5, z))) bad.wide.push([x, z, X, Z].map(q => +q.toFixed(2)).join()); }
    last = null; J.look({ ...P }); { const c = last.pos; if (J.walled(c.x, c.y, c.z, T3(X, y, Z))) bad.close.push([x, z, X, Z].map(q => +q.toFixed(2)).join()); }
  }
  J.cine = cine; return { n, wides, badWide: bad.wide.length, badClose: bad.close.length, wide: bad.wide.slice(0, 6), close: bad.close.slice(0, 6) };
};1

// What hangs in front of the camera? Stands the player in rooms, just inside the door and in the middle, looking four ways, and measures
// how much of the picture is taken up by things nearer than half the way to the player.
//   CITY=taipei CUT=3000 bash tools/s.sh nr_ "|$(cat tools/near.js)" 'a|NEAR(0,60)' 'b|NEAR(60,60)'     a list of [share of the picture, room, where, which way]
window.NEAR = (from, n, most = .13) => {
  const T = G.THREE, W = 64, H = 36, rt = new T.WebGLRenderTarget(W, H, { type: T.FloatType }), m = new T.ShaderMaterial({ side: 2, vertexShader: 'varying float d;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelViewMatrix*p;d=length(p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float d;void main(){gl_FragColor=vec4(d,0.,0.,1.);}' });
  const px = new Float32Array(W * H * 4), rr = G.stage().renderer || G.stage().r, S = G.scene(), C = G.cam(), f = G.walk().foot, out = [], seen = window.NEARS ||= new Set();
  const all = []; for (const R of G.inner().list) if (!seen.has(R.key + (R.v % 3))) { seen.add(R.key + (R.v % 3)); all.push(R); } window.NEARL ||= all; const st = G.stage(), rd = st.render.bind(st);
  for (const R of window.NEARL.slice(from, from + n)) for (const [w, u, v] of [['door', .5, .9 / R.D], ['middle', .5, .5]]) for (let q = 0; q < 4; q++) {
    if (R.street || w === 'door' && q) continue; const lx = R.w * u, lz = -R.D * v; st.render = () => {}; f.place(R.x + R.tx * lx + R.nx * lz, R.z + R.tz * lx + R.nz * lz, R.yaw + Math.PI + q * Math.PI / 2, R, R.fy); G.run(q || w === 'middle' ? 14 : 40);
    let k = 0; while (!R.built && k++ < 40) G.run(5); G.run(6); st.render = rd; const me = Math.hypot(C.position.x - f.x, C.position.y - (f.y + 1.2), C.position.z - f.z); if (f.m) f.m.visible = false; const hide = []; S.traverse(o => { if (o.isMesh && o.visible && (o.material?.transparent || o.layers.mask !== 1 || o.isSkinnedMesh)) { o.visible = false; hide.push(o); } });
    S.overrideMaterial = m; const b = S.background; S.background = null; const ob = S.onBeforeRender, oa = S.onAfterRender; S.onBeforeRender = S.onAfterRender = () => {}; const cc = rr.getClearColor(new T.Color()), ca = rr.getClearAlpha(); rr.setClearColor(0x000000, 0); rr.setRenderTarget(rt); rr.clear(); rr.render(S, C); rr.readRenderTargetPixels(rt, 0, 0, W, H, px); rr.setRenderTarget(null); rr.setClearColor(cc, ca); S.overrideMaterial = null; S.background = b; S.onBeforeRender = ob; S.onAfterRender = oa; hide.forEach(o => o.visible = true); if (f.m) f.m.visible = true;
    let c = 0; for (let y = 6; y < H; y++) for (let x = 6; x < W - 6; x++) { const d = px[(y * W + x) * 4]; if (d > 0 && d < Math.min(1.1, me * .5)) c++; } const s = c / ((H - 6) * (W - 12)); if (s > most) out.push([+s.toFixed(2), R.key, w, q, Math.round(R.x), Math.round(R.z), +me.toFixed(1)]);
  }
  return [window.NEARL.length, ...out.sort((a, b) => b[0] - a[0]).slice(0, 40)];
};

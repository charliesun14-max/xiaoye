// renders the game's sound offline, scene by scene, to wav files, and measures it
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../game'), out = path.join(__dirname, 'shots');
(async () => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html>'); } fs.readFile(path.join(root, u), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': 'text/javascript' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.stack)); await p.goto(`http://localhost:${srv.address().port}/`);
  const base = { v: 0, gas: 0, drift: 0, quiet: false, rain: 0, cover: 0, inside: 0, market: 0, late: 1, train: 0, jet: 0, fur: 0, furPan: 0, talk: false, park: 0 };
  const SC = JSON.parse(process.argv[2] || 'null') || [
    ['pop', 0, 24, { quiet: true, v: 0 }], ['rain', 1, 24, { quiet: true, rain: .9 }], ['techno', 2, 24, { quiet: true, market: .7 }],
    ['ride', 0, 14, { v: 12, gas: 1 }], ['ridefast', 3, 10, { v: 20, gas: 1, drift: .6 }], ['mall', 3, 10, { quiet: true, inside: 1, market: .7 }], ['truck', 3, 14, { quiet: true, fur: 1 }], ['trainby', 3, 8, { quiet: true, train: 1 }], ['park', 3, 10, { quiet: true, park: 1 }], ['street', 3, 8, { quiet: true, cars: [{ v: .7, s: 9, p: -.6 }, { v: .2, s: 7, p: .4 }] }], ['worst', 2, 14, { v: 20, gas: 1, drift: 1, rain: 1, market: 1, train: 1, fur: 1 }],
    ['sfx', 3, 26, { quiet: true }, 1]];
  for (const [n, st, len, o, fx] of SC) {
    const r = await p.evaluate(async ([st, len, o, fx]) => {
      const { Sound } = await import('/js/audio.js'); let ctx; const OA = window.OfflineAudioContext; window.AudioContext = function () { ctx = new OA(2, 32000 * len, 32000); ctx.resume0 = ctx.resume.bind(ctx); ctx.resume = () => { }; Object.defineProperty(ctx, 'state', { get: () => 'running' }); return ctx; };
      const s = new Sound(); s.start(); clearInterval(s.timer); s.setStation(st); s.setVolume(.6, .8); const marks = []; const L = fx ? [['ding', () => s.ding(1)], ['cash', () => s.cash()], ['stamp', () => s.stamp()], ['msg', () => s.msg()], ['hit', () => s.hit(8)], ['clack', () => s.clack()], ['whoosh', () => s.whoosh()], ['horn', () => s.horn(1)], ['yelp', () => s.yelp()], ['meow', () => s.meow()], ['shutter', () => s.shutter()], ['step', () => { s.step(1); }], ['step2', () => s.step(2)], ['note', () => s.note(440)], ['thud', () => s.thud()], ['chime', () => s.chime('conv')], ['temple', () => s.chime('temple')], ['lift', () => s.lift()], ['cheer', () => s.cheer()], ['tick', () => s.tick()]] : [];
      let i = 0; const tick = t => { s.sched(); s.frame(o); if (fx) { const k = Math.floor((t - .3) / 1.25); if (k === i && L[k]) { L[k][1](); marks.push([L[k][0], t]); i++; } } }; for (let t = .05; t < len - .05; t += .05) { const T = t; ctx.suspend(T).then(() => { try { tick(T); } catch (e) { window.E = e.stack; } ctx.resume0(); }); }
      const B = await ctx.startRendering(), a = B.getChannelData(0), c = B.getChannelData(1), N = a.length; const pk = (f, t) => { let m = 0, q = 0; for (let i = f; i < t; i++) { const v = Math.max(Math.abs(a[i]), Math.abs(c[i])); if (v > m) m = v; q += a[i] * a[i]; } return [m, Math.sqrt(q / (t - f))]; };
      const [peak, rms] = pk(16000, N); let clip = 0; for (let i = 0; i < N; i++) if (Math.abs(a[i]) >= 1 || Math.abs(c[i]) >= 1) clip++; const pcm = new Int16Array(N * 2); for (let i = 0; i < N; i++) { pcm[i * 2] = Math.max(-1, Math.min(1, a[i])) * 32767; pcm[i * 2 + 1] = Math.max(-1, Math.min(1, c[i])) * 32767; } let str = ''; const u = new Uint8Array(pcm.buffer); for (let i = 0; i < u.length; i += 8192) str += String.fromCharCode(...u.subarray(i, i + 8192));
      return { peak, rms, clip, err: window.E, fx: marks.map(([n, t]) => [n, ...pk(t * 32000 | 0, Math.min(N, (t + 1.2) * 32000 | 0)).map(v => +v.toFixed(3))]), pcm: btoa(str) };
    }, [st, len, { ...base, ...o }, fx]);
    const d = Buffer.from(r.pcm, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(32000, 24); h.writeUInt32LE(128000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(`${out}/a_${n}.wav`, Buffer.concat([h, d]));
    console.log(n.padEnd(9), 'peak', r.peak.toFixed(2), 'rms', (20 * Math.log10(r.rms + 1e-9)).toFixed(1) + 'dB', 'clipped', r.clip, r.err || '', r.fx.length ? '\n  ' + r.fx.map(f => f.join(' ')).join('\n  ') : '');
  }
  await b.close(); srv.close();
})();

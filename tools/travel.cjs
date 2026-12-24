// Going from one city to another, with real page loads and a real save, on a phone-sized screen: free roam in each, the story there and back, and starting again.
// node tools/travel.cjs [menu|free:seoul|free:shanghai|free:taipei|bus|back|again]   Without a word it does them one after another; give a few words to split it over several browsers
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); const root = path.join(__dirname, '../game'), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' }, only = process.argv.slice(2);
(async () => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(root, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), url = `http://localhost:${srv.address().port}/?dev`; let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n, v ? '' : x); };
  const open = async () => { const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true }), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', e => { bad++; console.log('PAGE ERR', e.stack.slice(0, 600)); }); return p; };
  const up = p => p.waitForFunction(() => document.body?.dataset.ready, null, { timeout: 60000, polling: 200 }).then(() => p.evaluate(() => { G.kill(); G.stage().render = () => { }; }));
  const is = p => p.evaluate(async () => { const W = await import('/js/where.js'), f = G.walk().foot, C = await import('/js/chapters.js'); return { city: W.CITY, mode: G.S.mode, free: !!G.S.free, foot: G.S.foot, car: G.rider().car?.k, x: f.x | 0, z: f.z | 0, ph: G.S.fam?.ph, xi: G.S.fam?.xi, at: C.MISSIONS[G.S.fam?.x]?.id, money: G.S.money, card: G.jobs().card()?.dish, note: G.jobs().card()?.note, arrive: C.SPOTS.arrive, title: !document.getElementById('title').classList.contains('off') }; });
  const run = (p, n) => p.evaluate(n => { for (let i = 0; i < n; i++) { if (G.S.mode === 'talk') { if (G.ui.opts) G.ui.pick(0); else G.ui.next?.(); } G.step(1 / 30); } }, n);
  const J = JSON.stringify, saved = (p, city, id) => p.evaluate(async ([city, id]) => { const C = await import('/js/chapters.js'), S = G.S; G.begin(0, true); for (let i = 0; i < 60 && S.mode === 'talk'; i++) G.ui.next?.(); Object.assign(S.fam, { ph: 1, op: 1, lan: 1, rank: 2, x: C.AT[id], xi: 0, gao: 2, xv: 3, city, met: { kun: 1, swallow: 1, hai: 1 } }); S.money = 777; G.jobs().keepSave(); }, [city, id]), cont = p => p.evaluate(() => document.getElementById('bCont').click());
  const T1 = {
    async menu() {
      const p = await open(); await p.goto(url); await up(p); await p.screenshot({ path: 'tools/shots/trav_title.png' }); await p.tap('#bFree'); await p.waitForTimeout(300); await p.screenshot({ path: 'tools/shots/trav_pick.png' });
      const box = await p.evaluate(() => [...document.querySelectorAll('#tCity button')].map(e => { const r = e.getBoundingClientRect(); return [e.textContent.trim().slice(0, 12), r.width | 0, r.height | 0, r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight]; })); ok('every city button is on the screen and big enough to tap', box.length >= 3 && box.every(q => q[3] && q[2] >= 40), J(box)); await p.close();
    },
    async free(c) {
      const p = await open(); await p.goto(url); await up(p); await p.tap('#bFree'); const n = c === 'taipei' ? 0 : p.waitForEvent('load', { timeout: 60000 }); await p.tap(`#tCity [data-c="${c}"]`); await n; await up(p); await run(p, 40); const s = await is(p); ok(`free roam in ${c}, in a car`, s.city === c && s.free && s.car && s.mode === 'ride' && !s.title, J(s)); await p.close();
    },
    /** the last step of the second act: the bus to the airport, and a real page load on the way */
    async bus() {
      const p = await open(); await p.goto(url); await up(p);
      await p.evaluate(async () => { const C = await import('/js/chapters.js'), S = G.S, J = G.jobs(); G.begin(0, true); for (let i = 0; i < 60 && S.mode === 'talk'; i++) G.ui.next?.(); const V = S.fam, x = C.AT.laundry; Object.assign(V, { ph: 1, op: 1, lan: 1, rank: 2, x, xi: 0, gao: 2, xv: 3, city: 'taipei', met: { kun: 1, swallow: 1, hai: 1 } }); S.money = 777; J.arm(); J.list.length = 0; J.mission(x); for (let i = 0; i < 400 && !J.job('x'); i++) G.step(1 / 30); const j = J.job('x'), f = G.walk().foot, T = j.st.T; f.place(T.x + 1, T.z, 0, null); S.foot = true; });
      await Promise.all([p.waitForEvent('load', { timeout: 60000 }), p.evaluate(() => { G.kill(); let i = 0; const t = setInterval(() => { for (let k = 0; k < 10; k++) { if (G.S.mode === 'talk' && !G.ui.opts) G.ui.next?.(); G.step(1 / 30); } if (++i > 400) clearInterval(t); }, 30); })]); await up(p); let s = await is(p); if (s.title) await cont(p);
      await run(p, 300); s = await is(p); ok('the airport bus takes you to Seoul', s.city === 'seoul' && s.ph === 1 && s.money === 777 && s.at === 'laundry', J(s)); ok('and puts you down in the parking lot', s.arrive && Math.hypot(s.x - s.arrive[0], s.z - s.arrive[1]) < 14, J(s)); ok('with something to do', !!s.card, J(s)); await p.close();
    },
    /** shut the page abroad and come back */
    async back() {
      const p = await open(); await p.goto(url + '&city=shanghai'); await up(p); await saved(p, 'shanghai', 'lane'); await p.goto(url); await up(p); let s = await is(p); ok('coming back opens the city you left', s.city === 'shanghai' && s.title, J(s)); await cont(p); await up(p); await run(p, 60); s = await is(p); ok('and carries on there', s.city === 'shanghai' && s.at === 'lane' && s.money === 777 && !s.title, J(s)); await p.close();
    },
    async again() {
      const p = await open(); await p.goto(url + '&city=seoul'); await up(p); await saved(p, 'seoul', 'cold'); await p.goto(url); await up(p); await p.evaluate(() => document.getElementById('bStart').click()); const n = p.waitForEvent('load', { timeout: 60000 }); await p.evaluate(() => document.getElementById('bStart').click()); await n; await up(p); const s = await is(p); ok('starting again starts in Taipei', s.city === 'taipei' && !s.title && s.ph === 0, J(s)); await p.close();
    },
  };
  for (const w of only.length ? only : ['menu', 'free:taipei', 'free:seoul', 'free:shanghai', 'bus', 'back', 'again']) { const [k, c] = w.split(':'); await T1[k](c); }
  console.log(bad ? bad + ' bad' : 'all good'); await b.close(); srv.close();
})().catch(e => { console.log('ERR', e.stack.slice(0, 900)); process.exit(1); });

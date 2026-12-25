// The interface: phone slip, road signs, map, dialogue, stamp book, receipt.
import { local } from './tongue.js';
import { price } from './where.js';
import { soFar } from './sofar.js';
import { CARE } from './lean.js';
import { clamp, TAU } from './core.js';
import { VR, HR, alleys, slabs, hillPath, PROM, HILL, LMRECT, MARKET, streetAt } from './plan.js';
import { STAMPS } from './places.js';

export const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// ---- little pictures of the food
const cup = (liq, extra = '') => `<path d="M16 16h32l-5 42H21z" fill="#fff" opacity=".85"/><path d="M18 25h28l-4 31H22z" fill="${liq}"/>${extra}<path d="M14 12h36v5H14z" fill="#e9e4da"/><path d="M34 2l5 1-3 24h-5z" fill="#0f6a62"/>`;
const bowl = (soup, top) => `<path d="M6 30h52c0 16-11 26-26 26S6 46 6 30z" fill="#c4281c"/><path d="M8 36h48" stroke="#ffd84a" stroke-width="2.5"/><ellipse cx="32" cy="30" rx="26" ry="8" fill="${soup}"/>${top}`;
const steam = '<path d="M24 15q-4-5 0-10M34 14q-4-5 0-10M44 15q-4-5 0-10" stroke="#fff" stroke-width="2.4" fill="none" opacity=".65" stroke-linecap="round"/>';
export const FOOD = {
  tea: cup('#c9925a', [[25, 52], [31, 53], [37, 52], [28, 47], [34, 47], [40, 47], [24, 45]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#2a1510"/>`).join('')),
  melon: cup('#8a4a1c', '<path d="M22 28l8-2 2 7-8 2zM34 34l7-3 3 6-7 3z" fill="#fff" opacity=".5"/>'),
  bun: `${steam}<ellipse cx="32" cy="42" rx="24" ry="16" fill="#c98a3c"/><ellipse cx="32" cy="38" rx="23" ry="14" fill="#e3ad5c"/>${[[22, 34], [30, 30], [40, 33], [27, 40], [36, 41], [45, 39]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.3" fill="#fff3d0"/>`).join('')}`,
  tofu: `<path d="M6 40h52l-6 16H12z" fill="#f3efe4"/>${[[10, 26], [26, 22], [41, 27], [18, 34], [34, 34]].map(([x, y]) => `<rect x="${x}" y="${y}" width="14" height="12" rx="2" fill="#d99a35"/><rect x="${x}" y="${y}" width="14" height="4" rx="2" fill="#f0bd5c"/>`).join('')}<path d="M8 41q8-6 14 0t14-1 20 1l-1 4H9z" fill="#cfe0a0"/>`,
  beef: bowl('#8a3a14', '<path d="M14 29q6-5 11 0t11-1 12 1" stroke="#f6e2a8" stroke-width="3" fill="none"/><rect x="18" y="22" width="12" height="8" rx="2" fill="#6a2f1c"/><rect x="34" y="21" width="12" height="8" rx="2" fill="#7a3a22"/><circle cx="30" cy="33" r="2" fill="#5fae3a"/><circle cx="40" cy="32" r="2" fill="#5fae3a"/>' + '<path d="M50 6L38 28M55 9L41 29" stroke="#c89a5a" stroke-width="2.6"/>'),
  chicken: '<path d="M14 30h36l-4 30H18z" fill="#ffd31c"/><path d="M14 30h36l-.8 6H14.8z" fill="#c4161c"/><path d="M12 30C8 14 20 3 34 6s22 12 17 24z" fill="#b8742a"/><path d="M17 27C14 15 24 8 34 10s15 9 13 17z" fill="#d99a42"/>',
  egg: '<ellipse cx="22" cy="40" rx="13" ry="16" fill="#8a5a30"/><path d="M12 36l8 4-3 8M22 25l4 10 8-1M20 40l10 6" stroke="#5a3216" stroke-width="2" fill="none"/><path d="M36 24h20l-3 32H39z" fill="#fff"/><path d="M37 32h18l-1 8H38z" fill="#0c7a4d"/><path d="M35 20h22v5H35z" fill="#5a3a26"/>',
  oyster: `<ellipse cx="32" cy="40" rx="28" ry="15" fill="#f3efe4"/><ellipse cx="32" cy="37" rx="23" ry="11" fill="#e8b04a"/><path d="M14 36q8-8 18-3t19 0q0 9-19 10T14 36z" fill="#d85a4a"/><circle cx="24" cy="35" r="3.4" fill="#8f9a94"/><circle cx="36" cy="33" r="3.4" fill="#8f9a94"/><circle cx="42" cy="38" r="3" fill="#8f9a94"/><path d="M20 41q5-3 9 0" stroke="#5fae3a" stroke-width="3" fill="none"/>`,
  soy: bowl('#f7efdc', '<circle cx="22" cy="29" r="4" fill="#e0a848"/><circle cx="30" cy="31" r="4" fill="#d99a3a"/><path d="M36 27l4 3-3 3" stroke="#5fae3a" stroke-width="2.4" fill="none"/><path d="M44 28q3 2 0 4" stroke="#c4161c" stroke-width="2.4" fill="none"/>' + steam),
  break: '<path d="M4 34l34-14 8 10-34 18z" fill="#e3b468"/><path d="M4 34l34-14 2 3L7 38z" fill="#f4d498"/><path d="M10 30L46 14q5 1 4 6L16 38z" fill="#c9862f"/><path d="M40 34h18l-3 24H43z" fill="#fff"/><path d="M41.4 40h15.2l-1.6 14H43z" fill="#f7efdc"/><path d="M38 30h22v5H38z" fill="#c4161c"/>',
};
export const foodSvg = k => `<svg viewBox="0 0 64 64" aria-hidden="true">${FOOD[k]}</svg>`;

// ---- stamps, drawn like the ones in station stamp books
const ST = {
  dihua: '<path d="M14 74V44h16V34q10-10 20 0v10h16v30zM30 44h20M22 52h6v12h-6zM37 50h6v14h-6zM52 52h6v12h-6zM36 36h8" />', market: '<path d="M12 40l6-14h44l6 14zM16 40v34M64 40v34M16 58h48M24 26l-3 14M34 26l-1 14M46 26l1 14M56 26l3 14M28 50a4 4 0 108 0M46 50a5 5 0 1010 0"/>', temple: '<path d="M6 34q12 4 14-8 20-10 40 0 2 12 14 8M14 38h52M20 38v34M34 38v34M46 38v34M60 38v34M12 72h56M34 20l6-8 6 8"/>', ximen: '<path d="M10 70l22-40h16l22 40M40 30v40M24 44h32M18 58h44M14 12h20v14H14zM46 12h20v14H46z"/>', mrt: '<path d="M4 50h72M18 50v24M62 50v24M14 26h52q6 0 6 10v8H8v-8q0-10 6-10zM16 32h10v7H16zM32 32h10v7H32zM48 32h10v7H48z"/>', tower: '<path d="M40 4v12M34 16h12l2 8H32zM31 24h18l-3 9H34zM30 33h20l-3 9H33zM29 42h22l-3 9H32zM28 51h24l-4 9H32zM30 60l-6 16h32l-6-16M12 76h56"/>', pier: '<path d="M10 48h60l-8 14H20zM30 48V30h20v18M40 30V14M40 16l12 8-12 5M8 70q8-6 16 0t16 0 16 0 16 0"/>', park: '<path d="M40 74V46M40 58l-12-10M40 54l12-10M18 46a11 11 0 014-20 18 18 0 0136 0 11 11 0 014 20zM10 74h60"/>', cats: '<path d="M20 74q-6-22 10-30l-4-20 12 8h8l12-8-4 20q16 8 8 30zM33 44v3M47 44v3M37 53l3 2 3-2M62 70q12-2 8-18M24 50l-10-3M24 54H13M56 50l10-3"/>', summit: '<path d="M4 72l20-36 10 14 12-26 30 48zM52 18a8 8 0 1116 0 8 8 0 01-16 0M46 24l-5 12 7-3 6 6"/>' };
const stampSvg = (s, on) => `<svg viewBox="-14 -14 108 108" class="stamp ${on ? 'on' : ''}" role="img" aria-label="${esc(s.en)}${on ? '' : ', not found yet'}"><circle cx="40" cy="40" r="50"/><circle cx="40" cy="40" r="45" stroke-width="1.4"/>${on ? `<g transform="translate(12 12) scale(.68)">${ST[s.id] || s.art || ''}</g><text x="40" y="82" text-anchor="middle">${s.zh}</text>` : '<text x="40" y="52" text-anchor="middle" class="q">?</text>'}</svg>`;

// ---- map
let base; const MK = CARE ? 1.5 : 2;
function drawBase() {
  base = document.createElement('canvas'); const X0 = -420, Z0 = -300, W = 1010, H = 600; base.width = W * MK; base.height = H * MK; const g = base.getContext('2d'); g.scale(MK, MK); g.translate(-X0, -Z0);
  g.fillStyle = '#17333f'; g.fillRect(X0, Z0, W, H); g.fillStyle = '#2b2826'; g.fillRect(-376, Z0, W, H); g.fillStyle = '#22382c'; g.beginPath(); g.arc(HILL.x, HILL.z, HILL.R, 0, TAU); g.fill(); g.fillStyle = '#3a4a44'; g.fillRect(PROM.x0, Z0, PROM.x1 - PROM.x0, H);
  for (const s of slabs) { g.fillStyle = s.sp === 'park' ? '#2f5a38' : s.sp === 'temple' ? '#6a3028' : s.sp === 'hub' ? '#a8642a' : s.sp === 'tower' ? '#2f5a5a' : '#45403c'; g.fillRect(s.x0, s.z0, s.x1 - s.x0, s.z1 - s.z0); }
  g.fillStyle = '#7a7470'; for (const r of VR) g.fillRect(r.c - r.w / 2, -266, r.w, 532); for (const r of HR) g.fillRect(-336, r.c - r.w / 2, 632, r.w); g.fillStyle = '#8f5a3a'; g.fillRect(MARKET.x - 7, MARKET.z0, 14, MARKET.z1 - MARKET.z0); g.fillStyle = '#c9a04a'; g.fillRect(-1.6, -300, 3.2, 600);
  g.strokeStyle = '#7a7470'; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); hillPath.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(290, 85)); g.stroke();
}
export function drawMap(cv, p, yaw, route, tgt, stamps, zoom = .62, marks = []) {
  if (!base) drawBase(); const g = cv.getContext('2d'), S = cv.width, k = S / 176 * zoom; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S); g.save(); g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 2, 0, TAU); g.clip(); g.fillStyle = '#2b2826'; g.fillRect(0, 0, S, S);
  g.translate(S / 2, S * .62); g.scale(k, k); g.rotate(yaw + Math.PI); g.translate(-p.x, -p.z); g.fillStyle = '#17333f'; g.fillRect(-900, -900, 524, 1800); g.drawImage(base, -420, -300, 1010, 600); if (p.x < -200) g.over?.();
  if (route) { g.strokeStyle = '#ffd31c'; g.lineWidth = 5 / zoom; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p.x, p.z); route.forEach(q => g.lineTo(...q)); g.stroke(); }
  for (const s of STAMPS) if (!stamps.has(s.id) && Math.hypot(s.x - p.x, s.z - p.z) < 75) { g.fillStyle = '#c4161c'; g.strokeStyle = '#ffe9d8'; g.lineWidth = 1.6 / zoom; g.beginPath(); g.arc(s.x, s.z, 5 / zoom, 0, TAU); g.fill(); g.stroke(); }
  for (const [mx, mz, c, t] of marks) { if (t === '•') { g.fillStyle = c; g.strokeStyle = '#1d1715'; g.lineWidth = 1.2 / zoom; g.beginPath(); g.arc(mx, mz, 3.4 / zoom, 0, TAU); g.fill(); g.stroke(); continue; } g.save(); g.translate(mx, mz); g.rotate(-yaw - Math.PI); g.scale(1.05 / zoom, 1.05 / zoom); g.fillStyle = c; g.strokeStyle = '#1d1715'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1d1715'; g.font = '700 12px NS'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 1); g.restore(); }
  if (tgt) { const c = Math.cos(yaw + Math.PI), s = Math.sin(yaw + Math.PI); let dx = tgt[0] - p.x, dz = tgt[1] - p.z; const d = Math.hypot(dx, dz), m = 118 / zoom * .52; if (d > m) { dx *= m / d; dz *= m / d; } g.fillStyle = '#ffd31c'; g.strokeStyle = '#1d1715'; g.lineWidth = 2.4 / zoom; g.beginPath(); g.arc(p.x + dx, p.z + dz, 9 / zoom, 0, TAU); g.fill(); g.stroke(); }
  g.restore(); g.save(); g.translate(S / 2, S * .62); g.fillStyle = '#fff'; g.strokeStyle = '#1d1715'; g.lineWidth = S * .012; const a = S * .06; g.beginPath(); g.moveTo(0, -a * 1.25); g.lineTo(a * .85, a); g.lineTo(0, a * .55); g.lineTo(-a * .85, a); g.closePath(); g.fill(); g.stroke(); g.restore();
}

export const clock = h => { const m = Math.floor((h % 24) * 60 / 5) * 5, H = Math.floor(m / 60) % 24; return `${H % 12 || 12}:${String(m % 60).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}`; };
export const money = n => price(n);

export class UI {
  constructor() { this.toasts = []; this.typing = null; this.last = {}; }
  set(id, v) { if (this.last[id] !== v) { this.last[id] = v; $(id).textContent = local(v); } }
  html(id, v) { if (this.last[id] !== v) { this.last[id] = v; $(id).innerHTML = v; } }
  show(id, on) { const k = 'v' + id; if (this.last[k] !== on) { this.last[k] = on; $(id).classList.toggle('off', !on); } }
  slip(o) { // the order ticket
    if (!o) { this.show('slip', false); return; } this.show('slip', true); this.html('sIcon', o.icon ? `<b class="seal">${esc(o.icon.slice(0, 2))}</b>` : foodSvg(o.food)); if (this.last.slc !== o.c) { this.last.slc = o.c; $('slip').style.borderTopColor = o.c || ''; $('slip').style.setProperty('--c', o.c || 'var(--red)'); } this.set('sDish', o.dish); this.set('sZh', o.zh); this.set('sStep', o.step); this.set('sWhere', o.where); this.set('sNote', o.note || '');
  }
  heat(v, melt, cond) { const e = $('heat'); if (v == null) { this.show('heat', false); return; } this.show('heat', true); e.style.setProperty('--v', (v * 100).toFixed(1) + '%'); e.classList.toggle('melt', !!melt); e.classList.toggle('low', v < .4); this.set('heatT', melt ? (v > .7 ? 'Ice cold' : v > .4 ? 'Melting' : 'Mostly water') : (v > .7 ? 'Piping hot' : v > .4 ? 'Warm' : 'Going cold')); this.set('condT', cond > .9 ? 'not a drop spilled' : cond > .6 ? 'a bit shaken' : cond > .3 ? 'spilled some' : 'mostly in the bag'); }
  card(zh, en, sub) { clearTimeout(this.cardT); if (document.body.classList.contains('fight')) { this.cardT = setTimeout(() => this.card(zh, en, sub), 700); return; } const e = $('card'); $('cZh').textContent = local(zh); $('cEn').textContent = en; $('cSub').textContent = sub || ''; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
  toast(who, text, ms = 5200) { const d = document.createElement('div'); d.className = 'toast'; const b = document.createElement('b'); b.textContent = who; const p = document.createElement('span'); p.textContent = text; d.append(b, p); $('toasts').append(d); while ($('toasts').children.length > (innerHeight < 700 ? 1 : 2)) $('toasts').firstChild.remove(); setTimeout(() => d.classList.add('bye'), ms); setTimeout(() => d.remove(), ms + 500); }
  pop(t) { const d = document.createElement('div'); d.className = 'pop'; d.textContent = t; $('pops').append(d); while ($('pops').children.length > 3) $('pops').firstChild.remove(); setTimeout(() => d.remove(), 1500); }
  talk(name, zh, lines, done, tick) {
    this.show('talk', true); $('tName').textContent = name; $('tZh').textContent = local(zh || ''); let i = -1; const p = $('tText'); const next = () => { if (this.typing) { p.textContent = lines[i]; clearInterval(this.typing); this.typing = null; return; } $('tOpts').classList.add('off'); if (++i >= lines.length) { this.show('talk', false); this.next = null; done(); return; } const L = lines[i]; this.onLine?.(name, L); let n = 0; p.textContent = ''; this.typing = setInterval(() => { n += 2; p.textContent = L.slice(0, n); if (n % 4 === 0) tick?.(); if (n >= L.length) { clearInterval(this.typing); this.typing = null; } }, 26); }; this.next = next; next();
  }
  /** ask, with buttons. the first one is what E picks */
  choose(name, zh, text, opts, done) { this.show('talk', true); $('tName').textContent = name; $('tZh').textContent = local(zh || ''); $('tText').textContent = text; this.onLine?.(name, text); const o = $('tOpts'); o.textContent = ''; o.classList.remove('off'); const pick = i => { if (!this.opts) return; this.opts = null; o.classList.add('off'); this.next = null; this.show('talk', false); this.onPick?.(opts[i]); done(i); }; this.opts = opts; this.pick = pick; opts.forEach((t, i) => { const b = document.createElement('button'); b.textContent = t; b.onclick = e => { e.stopPropagation(); pick(i); }; o.append(b); }); this.next = () => pick(0); o.firstChild.focus({ preventScroll: true }); }
  lift(title, floors, cur, go) { $('lName').textContent = title; const l = $('lList'); l.textContent = ''; floors.forEach((f, i) => { const li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('b'), s = document.createElement('span'); n.textContent = f.no; s.textContent = f.what; b.append(n, s); if (f.no === cur) b.setAttribute('aria-current', 'true'); b.onclick = () => go(i); li.append(b); l.append(li); }); }
  /** the story so far, in plain words (sofar.js) */
  story(s) { const l = (t, a) => a.length ? `<h3>${t}</h3><ul class="cl">${a.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''; return `<h3>What to do now</h3><p class="ln st">${esc(s.now)}</p>` + l('What you know about your mother\'s death', s.clues) + l('What else is going on', s.danger) + `<details class="who"><summary>Who you are, and why you\'re here</summary><p class="ln st">${esc(s.you)}</p>${s.want ? `<p class="ln st">${esc(s.want)}</p>` : ''}</details>`; }
  /** the acts, and the places you can sleep */
  acts(jobs) { const A = jobs.acts(), H = jobs.safe?.list() || [], n = A.filter(a => a.s === 2).length; return `<h3>The story: ${n} of ${A.length} parts done</h3><ul class="acts">${A.map(a => a.s ? `<li class="s${a.s}" style="--c:${a.c}"><i>${esc(a.en)}</i><b>${esc(a.t)}</b><p>${esc(a.l)}</p>${a.l2.filter(m => m.s).map(m => `<span class="${m.s === 1 ? 'on' : ''}">${esc(m.t)}</span>`).join('')}</li>` : `<li class="s0" style="--c:${a.c}"><i>${esc(a.en)}</i></li>`).join('')}</ul>` + (H.length ? `<h3>Safehouses: ${H.filter(h => h.on).length} of ${H.length}</h3><ul class="homes">${H.map(h => h.on ? `<li><b>${esc(h.n)}</b>${esc(h.w)}${h.here ? '. You slept here last' : ''}<br><button data-go="home:${h.id}">Show the way</button></li>` : '<li class="no"><b>Not yet</b>Somebody has to trust you first</li>').join('')}</ul>` : '') + this.runs(jobs.runs?.list() || []); }
  /** the races and rounds */
  runs(L) { return L.length ? `<h3>At the wheel: ${L.filter(r => r.w).length} of ${L.length} done</h3><ul class="homes rl">${L.map(r => `<li style="--c:${r.c}"${r.m >= 0 ? ` class="m${r.m}"` : ''}><b>${esc(r.n)}</b>${esc(r.who)}, ${esc(r.where)}${r.t ? `<br>Best: ${esc(r.t)}` : ''}<br><button data-go="run:${r.id}">Show the way</button></li>`).join('')}</ul>` : ''; }
  /** the family, floor by floor, and whatever you have promised people */
  tree(t, jobs, S) {
    const st = ['Not met', 'Met', 'Waiting on you', 'Speaks for you', 'Gone'], J = jobs.list; $('tree').innerHTML = (J.length ? `<h3>On your list</h3><ul class="jl">${J.map(j => `<li style="--c:${j.c}"><b>${esc(j.t)}</b><span>${esc(j.who.name)}</span><button data-go="${esc(j.id)}">Follow</button><button data-no="${esc(j.id)}">Drop</button></li>`).join('')}</ul>` : '') + this.story(soFar(jobs)) + this.acts(jobs) + `<p class="ln">${Object.values(S.fam.m).filter(v => v.s === 3).length} relatives speak for you. ${jobs.quests.sv.n} side jobs done.</p>` + t.groups.map(g => `<h3 style="--c:${g.c}">${g.zh ? `<i>${g.zh}</i>` : ''}${esc(g.t)}${g.voted ? ' <em>Votes for you</em>' : ''}</h3>${g.what ? `<p class="ln">${esc(g.what)}</p>` : ''}<ul class="ft">${g.l.map(q => `<li class="s${q.s}${q.cap ? ' cap' : ''}" style="--c:${g.c}"><i>${esc((q.zh || q.n)[0])}</i><div><b>${esc(q.n)}</b><span>${esc(q.rel || '')}</span><em>${st[q.s] || ''}</em></div></li>`).join('')}</ul>`).join('')
    for (const b of $('tree').querySelectorAll('button')) b.onclick = () => { if (b.dataset.go) { jobs.track = b.dataset.go; $('bClose').click(); } else { jobs.drop(b.dataset.no); this.tree(jobs.tree(), jobs, S); } };
  }
  roomsPage(groups) { $('rooms').innerHTML = groups.map(g => `<h3>${esc(g.t)}: ${g.l.filter(x => x[1]).length} of ${g.l.length}</h3><ul>${g.l.map(([n, on, x]) => `<li class="${on ? '' : 'no'}">${esc(n)}${x ? ` <b>${esc(x)}</b>` : ''}</li>`).join('')}</ul>`).join(''); }
  book(found) { $('stamps').innerHTML = STAMPS.map(s => `<li>${stampSvg(s, found.has(s.id))}<b>${found.has(s.id) ? esc(s.en) : 'Not found yet'}</b>${found.has(s.id) ? `<p>${esc(s.fact)}</p>` : `<p>Somewhere near ${esc(streetAt(s.x, s.z).en)}.</p>`}</li>`).join(''); $('bookN').textContent = `${found.size} of ${STAMPS.length} stamps`; }
  stampIn(s) { const e = $('stampIn'); e.innerHTML = stampSvg(s, true) + `<div><b>${esc(s.zh)}  ${esc(s.en)}</b><p>${esc(s.fact)}</p></div>`; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
  /** your page in the ledger */
  page(st, F, jobs) {
    const row = (a, b, c = '') => `<div class="r ${c}"><span>${a}</span><span>${b}</span></div>`, V = st.fam, n = Object.values(V.m).filter(v => v.s === 3).length, E = F.ENDS[V.end || 0];
    $('rBody').innerHTML = row('Mother', 'Kuei Yun') + row('Relatives who spoke for you', `${n} of ${F.MEMBERS.length - 2}`) + row('Strangers helped', jobs.quests?.sv.n || 0) + row('Meals carried for Auntie Lan', st.log.length) + '<hr>' + row('Given to the police', V.sold ? 'The wharf crew' : 'Nothing') + row('Named as the traitor', V.right ? 'Uncle Nine' : 'Not at first') + row('The ledger', ['Kept', 'Handed over', 'Burned'][V.end || 0]) + '<hr>' + row('Owed to you', money(st.money), 'tot');
    $('rLot').innerHTML = `<p>${esc(['Uncle Nine wrote this page. You wrote the last line.', 'Exhibit 1, page 412. The name has been blacked out.', 'You burned this page. You still remember what it said.'][V.end || 0])}</p><p><b>${esc(E.t)}</b></p>`;
  }
}

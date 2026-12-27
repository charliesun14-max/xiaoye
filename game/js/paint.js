// Everything drawn on a 2D canvas: façades, shopfronts, signs, road decals, advertising screens.
import { THREE, rng, col } from './core.js';
import { HERE, shopNames } from './signs.js';
import { CITY } from './where.js';
import { HALL } from './pooltext.js';
import { SKIN } from './skins.js';

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: false })]; };
export function canvasTex(c, { srgb = true, repeat = false, aniso = 8, mip = true, flip = true } = {}) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.flipY = flip;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (!mip) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } return t;
}
export const FONT = { sans: '900 {}px NS', serif: '900 {}px SF', round: '800 {}px GR', kai: '700 {}px WK', lub: '400 {}px LB' };
const setFont = (g, f, px) => { g.font = FONT[f].replace('{}', px); };
export function fit(g, txt, x, y, w, h, f, fill, stroke, sw = 0) {
  let px = h; setFont(g, f, px); const m = g.measureText(txt).width; const sx = m > w ? Math.max(w / m, .62) : 1; if (m * sx > w) { px *= w / (m * sx); setFont(g, f, px); }
  g.save(); g.translate(x, y); g.scale(sx, 1); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(txt, 0, 0); }
  g.fillStyle = fill; g.fillText(txt, 0, 0); g.restore();
}
function vtext(g, txt, x, y0, y1, w, f, fill, stroke, sw) {
  const n = txt.length, step = (y1 - y0) / n, px = Math.min(w, step * 1.02);
  for (let i = 0; i < n; i++) { setFont(g, f, px); g.textAlign = 'center'; g.textBaseline = 'middle'; if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(txt[i], x, y0 + step * (i + .5)); } g.fillStyle = fill; g.fillText(txt[i], x, y0 + step * (i + .5)); }
}
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const lg = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };

// ================= façades: a 4x4 sheet, each cell six bays by six floors =================
export const F = { beige: 0, pink: 1, ribbon: 2, white: 3, brick: 4, fins: 5, glass: 6, dark: 7, tin: 8, dihua: 9, tower: 10, grid: 11, brown: 12, side: 13, hotel: 14, roof: 15 };
export function facadeSheets(seed = 7, which = CITY) {
  const S = 2048, C = 512, B = C / 6, [a, g] = cv(S, S), [b, e] = cv(S, S), r = rng(seed);
  R(e, '#000', 0, 0, S, S);
  const cell = (k, base, fn) => {
    const x = (k % 4) * C, y = (k / 4 | 0) * C;
    for (const c of [g, e]) { c.save(); c.beginPath(); c.rect(x, y, C, C); c.clip(); c.translate(x, y); }
    R(g, base, 0, 0, C, C); fn(); g.restore(); e.restore();
  };
  const bays = fn => { for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { g.save(); e.save(); g.translate(i * B, j * B); e.translate(i * B, j * B); fn(i, j); g.restore(); e.restore(); } };
  const tiles = (dark, light, w, h) => {
    for (let y = 0; y < C; y += h) for (let x = 0; x < C; x += w) { const v = r(); g.fillStyle = v < .5 ? `rgba(0,0,0,${dark * r()})` : `rgba(255,255,255,${light * r()})`; g.fillRect(x, y, w, h); }
    g.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < C; y += h) g.fillRect(0, y, C, 1); for (let x = 0; x < C; x += w) g.fillRect(x, 0, 1, C);
  };
  const stains = n => { for (let i = 0; i < n; i++) { const x = r() * C, y = r() * C, l = 30 + r() * 130, w = 2 + r() * 9; for (let k = 0; k < 4; k++) { const m = l * (1 - k * .16 * r()), q = g.createLinearGradient(0, y, 0, y + m); q.addColorStop(0, 'rgba(30,28,30,0)'); q.addColorStop(.1, 'rgba(30,28,30,.085)'); q.addColorStop(1, 'rgba(30,28,30,0)'); g.fillStyle = q; g.fillRect(x + w * k * .13 * (1 + r() * .4), y, w * (1 - k * .26), m); } } };
  const pane = (x, y, w, h, curtain = true) => {
    g.fillStyle = lg(g, 0, y, 0, y + h, '#2b3440', '#161b24'); g.fillRect(x, y, w, h);
    const v = 150 + r() * 105 | 0; e.fillStyle = lg(e, 0, y, 0, y + h, `rgb(${v},${v},${v})`, `rgb(${v * .62 | 0},${v * .62 | 0},${v * .62 | 0})`); e.fillRect(x, y, w, h);
    if (curtain && r() < .6) { const k = r(); const cw = w * (.2 + r() * .5); e.fillStyle = `rgba(0,0,0,${.25 + r() * .35})`; e.fillRect(k < .5 ? x : x + w - cw, y, cw, h); }
    if (curtain && r() < .25) { e.fillStyle = 'rgba(0,0,0,.6)'; const px = x + w * (.25 + r() * .4); e.beginPath(); e.arc(px, y + h * .5, w * .07, 0, 7); e.fill(); e.fillRect(px - w * .1, y + h * .58, w * .2, h * .5); }
  };
  const frame = (x, y, w, h, c, n = 2) => { for (const q of [g, e]) { q.fillStyle = q === g ? c : '#000'; for (let i = 0; i <= n; i++) q.fillRect(x + (w - 2) * i / n, y, 2, h); q.fillRect(x, y, w, 2); q.fillRect(x, y + h - 2, w, 2); } };
  const grille = (x, y, w, h, c) => { // the iron window cage every older flat has
    for (const q of [g, e]) { q.strokeStyle = q === g ? c : 'rgba(0,0,0,.75)'; q.lineWidth = 1.3; q.beginPath(); for (let i = 0; i <= 8; i++) { q.moveTo(x + w * i / 8, y); q.lineTo(x + w * i / 8, y + h); } for (let i = 0; i <= 3; i++) { q.moveTo(x, y + h * i / 3); q.lineTo(x + w, y + h * i / 3); } q.stroke(); }
    R(g, 'rgba(0,0,0,.35)', x - 1, y + h, w + 2, 3);
    if (r() < .5) for (let i = 0; i < 3; i++) { // pots on the sill, inside the bars
      const px = x + w * (.14 + i * .3 + r() * .12), tall = 5 + r() * 6, hue = r.pick(['#4d6b3a', '#5d7d43', '#3c5730']), bloom = r() < .3 ? r.pick(['#c4553a', '#d8a24a', '#c86a8a']) : 0; R(g, r.pick(['#8a5a42', '#a8a094', '#5f6a70']), px - 2.5, y + h - 4, 5, 4); g.lineWidth = 1.1; for (let j = 0; j < 9; j++) { const q = (j - 4) / 4, l = tall * (.7 + r() * .4) * (1 - q * q * .35); g.strokeStyle = j % 3 ? hue : '#7d9c5a'; g.beginPath(); g.moveTo(px, y + h - 4); g.quadraticCurveTo(px + q * 2, y + h - 4 - l, px + q * 6.5, y + h - 4 - l * .72); g.stroke(); if (bloom && j % 2) { g.fillStyle = bloom; g.fillRect(px + q * 5 - .8, y + h - 5 - l * .8, 1.7, 1.7); } } }
  };
  const ac = (x, y) => { R(g, '#d6d6d0', x, y, 21, 14); R(g, '#9a9c9a', x + 2, y + 2, 12, 10); g.strokeStyle = '#6d6f6e'; g.beginPath(); g.arc(x + 8, y + 7, 4, 0, 7); g.stroke(); R(g, 'rgba(0,0,0,.3)', x, y + 14, 21, 3); };

  const flat = (cageC, frameC) => () => bays(() => { const w = 56, x = 14, y = 20, h = 40; R(g, 'rgba(0,0,0,.18)', x - 3, y - 4, w + 6, 4); pane(x, y, w, h); frame(x, y, w, h, frameC, 2); if (r() < .72) grille(x - 3, y - 2, w + 6, h + 6, cageC); if (r() < .4) ac(r() < .5 ? 3 : 60, 64); });
  const glass = (c1, c2, mull, sp) => () => bays(() => { g.fillStyle = lg(g, 0, 0, B, B, c1, c2); g.fillRect(0, 0, B + 1, B + 1); const v = 120 + r() * 120 | 0; e.fillStyle = lg(e, 0, 14, 0, 74, `rgb(${v},${v},${v})`, `rgb(${v * .45 | 0},${v * .45 | 0},${v * .45 | 0})`); e.fillRect(3, sp, B - 5, B - sp - 5); R(g, 'rgba(8,14,22,.45)', 0, 0, B + 1, sp - 2); for (const q of [g, e]) { q.fillStyle = q === g ? mull : '#000'; q.fillRect(0, 0, 2.5, B + 1); q.fillRect(B / 2, 0, 1.6, B + 1); q.fillRect(0, sp - 2, B + 1, 2.5); } if (r() < .5) { e.fillStyle = 'rgba(255,255,255,.8)'; e.fillRect(10, sp + 4, 24, 3); e.fillRect(48, sp + 4, 24, 3); } });
  const own = SKIN[which]; if (own) { own({ g, e, cell, bays, tiles, stains, pane, frame, grille, ac, R, lg, r, C, B, fit, glass }); return { map: canvasTex(a), emap: canvasTex(b, { srgb: false }) }; }
  cell(F.beige, '#c9b594', () => { tiles(.12, .1, 9, 5); flat('#8d8f8c', '#c9ccca')(); stains(26); });
  cell(F.pink, '#c79c92', () => { tiles(.12, .1, 8, 8); bays(() => { // balcony flats
    pane(10, 14, 64, 48); frame(10, 14, 64, 48, '#e4e1da', 3); R(g, '#e6ddd0', 4, 60, 78, 18); R(g, 'rgba(0,0,0,.25)', 4, 76, 78, 4); g.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 9; i++) g.fillRect(8 + i * 8, 63, 3, 11);
    if (r() < .4) for (let i = 0; i < 5; i++) { g.fillStyle = r.pick(['#d8d4cc', '#7da0bd', '#c96a5c', '#e8c86a', '#55606e']); g.fillRect(16 + i * 11, 22, 8, 14 + r() * 8); }
  }); stains(20); });
  cell(F.ribbon, '#93a295', () => { tiles(.12, .1, 14, 5); bays(() => { pane(0, 24, B + 1, 34, false); frame(0, 24, B, 34, '#cfd4d0', 2); R(g, 'rgba(0,0,0,.2)', 0, 58, B + 1, 4); if (r() < .3) ac(20 + r() * 30, 64); }); stains(16); });
  cell(F.white, '#d3d2cb', () => { tiles(.1, .06, 6, 6); flat('#6f8f86', '#7d8784')(); stains(46); });
  cell(F.brick, '#8e4234', () => { tiles(.2, .12, 12, 5); bays(() => { // Meiji-era red brick, pale stone bands
    for (const q of [g]) { R(q, '#d8c9ab', 0, 6, B + 1, 5); R(q, '#d8c9ab', 0, 72, B + 1, 6); R(q, '#d8c9ab', 18, 18, 50, 52); }
    pane(24, 30, 38, 40); g.fillStyle = '#d8c9ab'; e.fillStyle = '#000'; frame(24, 30, 38, 40, '#4d6a5c', 2); g.beginPath(); g.moveTo(24, 30); g.arc(43, 32, 19, Math.PI, 0); g.fillStyle = '#26303a'; g.fill(); g.strokeStyle = '#efe4cb'; g.lineWidth = 3; g.beginPath(); g.arc(43, 32, 20, Math.PI, 0); g.stroke(); R(g, '#efe4cb', 40, 10, 6, 8);
  }); });
  cell(F.fins, '#a8a49b', () => { tiles(.06, .05, 32, 32); bays(() => { pane(12, 10, B - 24, 60, false); R(g, '#c6c1b5', 0, 0, 9, B + 1); R(g, 'rgba(0,0,0,.3)', 9, 0, 4, B + 1); R(g, '#8d897f', 9, 70, B, 14); for (const q of [g, e]) R(q, q === g ? '#777b80' : '#000', 41, 10, 2, 60); }); stains(20); });
  cell(F.glass, '#3d5a70', glass('#48687f', '#31495c', '#8ea2ae', 16));
  cell(F.dark, '#23303a', glass('#2c3b47', '#1b2630', '#55636c', 24));
  cell(F.tower, '#3f6e68', () => { glass('#4c8078', '#2f5a56', '#a9c4b8', 18)(); g.fillStyle = 'rgba(200,225,205,.35)'; for (let i = 0; i < 6; i++) g.fillRect(i * B, 0, 7, C); });
  cell(F.tin, '#8a9aa0', () => { for (let x = 0; x < C; x += 11) { R(g, 'rgba(255,255,255,.22)', x, 0, 4, C); R(g, 'rgba(0,0,0,.24)', x + 7, 0, 3, C); } stains(60); for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(120,62,34,${.15 + r() * .25})`; g.fillRect(r() * C, r() * C, 8 + r() * 40, 5 + r() * 20); } });
  cell(F.dihua, '#b9aa93', () => { tiles(.08, .06, 40, 16); bays((i, j) => { // carved-stone merchants' houses
    R(g, '#d9ccb4', 0, 0, B + 1, 7); R(g, 'rgba(0,0,0,.28)', 0, 7, B + 1, 3); R(g, '#d6c9b0', 2, 10, 10, B); R(g, 'rgba(0,0,0,.2)', 12, 10, 3, B);
    pane(24, 24, 44, 46); frame(24, 24, 44, 46, '#6b3f2c', 2); g.strokeStyle = '#e9dec8'; g.lineWidth = 3; g.strokeRect(21, 21, 50, 52);
    g.fillStyle = '#cbbd9f'; g.beginPath(); g.arc(46, 16, 7, 0, 7); g.fill(); g.strokeStyle = 'rgba(70,50,35,.6)'; g.lineWidth = 1.2; g.stroke(); g.beginPath(); g.arc(46, 16, 3, 0, 7); g.stroke();
  }); stains(30); });
  cell(F.grid, '#7e8489', () => { tiles(.05, .05, 42, 42); bays(() => { pane(8, 12, B - 16, B - 24, false); R(g, 'rgba(255,255,255,.18)', 8, 12, B - 16, 2); frame(8, 12, B - 16, B - 24, '#aab0b4', 2); }); stains(8); });
  cell(F.brown, '#7d5a48', () => { tiles(.16, .1, 11, 4); bays(() => { pane(8, 16, 70, 44); frame(8, 16, 70, 44, '#b9bdb9', 4); R(g, '#8c6a55', 4, 58, 78, 14); if (r() < .5) grille(6, 14, 74, 46, '#a9aca6'); if (r() < .4) ac(30, 70); }); stains(22); });
  cell(F.side, '#aaa79f', () => { tiles(.05, .04, 64, 64); stains(90); bays(() => { if (r() < .3) { pane(28, 26, 30, 28); frame(28, 26, 30, 28, '#8b908e', 1); grille(26, 24, 34, 32, '#777a78'); } if (r() < .35) ac(r() * 50, 58); if (r() < .12) { R(g, '#8f9390', 74, 0, 5, B); } }); });
  cell(F.hotel, '#d9d6cf', () => { tiles(.05, .05, 20, 10); bays(() => { pane(6, 22, 74, 38); frame(6, 22, 74, 38, '#5b6670', 2); R(g, '#b7b3aa', 0, 74, B + 1, 6); }); });
  cell(F.roof, '#6f7a70', () => { for (let i = 0; i < 260; i++) { g.fillStyle = r() < .5 ? `rgba(0,0,0,${r() * .12})` : `rgba(170,190,165,${r() * .12})`; g.beginPath(); g.ellipse(r() * C, r() * C, 10 + r() * 60, 6 + r() * 30, r() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, i * 110); g.lineTo(C, i * 110); g.stroke(); } });
  return { map: canvasTex(a), emap: canvasTex(b, { srgb: false }) };
}
/** uv for a run of nb bays by nf floors starting at bay i, floor j, of façade sheet k */
export const fuv = (k, i, j, nb, nf) => { const x = (k % 4) * 6 + i, y = (3 - (k / 4 | 0)) * 6 + j; return [x / 24, y / 24, (x + nb) / 24, (y + nf) / 24]; };

// ================= shops: names, signs, light and closing times. what is inside lives in rooms.js =================
export const SHOPS = {
  conv: { zh: ['全日便利商店', '全日 24H'], sg: ['#f7f7f2', '#0c7a4d', 'sans', 1], light: '#e6fff2', late: 2, em: 1.05, d: ['old', 'ximen', 'mid', 'xinyi', 'res'], w: 1.5 },
  noodle: { zh: ['阿財牛肉麵', '正宗滷肉飯', '老張水餃牛肉麵', '金龍小吃店'], sg: ['#d3202a', '#ffe14d', 'sans', 0], light: '#ffdba6', late: .55, d: ['old', 'mid', 'res', 'ximen'], w: 1.6 },
  tea: { zh: ['甘露手搖茶', '月見茶舖', '十八度茶飲', '珍珠本舖'], sg: ['#10595a', '#fff6df', 'round', 1], light: '#fff0cc', late: .5, d: ['ximen', 'old', 'mid', 'res', 'xinyi'], w: 1.3 },
  breakfast: { zh: ['巷口早餐店', '晨光早餐'], sg: ['#f6c21c', '#b3231d', 'round', 0], light: '#fff', late: .12, d: ['res', 'mid', 'old'], w: 1 },
  pharm: { zh: ['健生藥局', '仁濟西藥房'], sg: ['#ffffff', '#0d7a53', 'sans', 1], light: '#eafff6', late: .3, d: ['old', 'mid', 'res', 'ximen'], w: .9 },
  claw: { zh: ['夾娃娃機 24H', '抓抓樂園', '夾到賺到'], sg: ['#ff4f9a', '#fff', 'round', 0], light: '#ff9ad8', late: 2, em: 1.2, d: ['ximen', 'old', 'mid', 'res'], w: 1.2 },
  betel: { zh: ['阿美檳榔', '雙子星檳榔'], sg: ['#0b7d3e', '#fff04a', 'sans', 0], light: '#9affc0', late: .95, em: 1.15, d: ['old', 'res'], w: .6 },
  salon: { zh: ['美美髮廊', '剪刀手髮型'], sg: ['#f4d5df', '#8f2150', 'round', 1], light: '#ffe6ee', late: .35, d: ['ximen', 'mid', 'res', 'old'], w: 1 },
  moto: { zh: ['順利機車行', '合興機車材料'], sg: ['#1550a8', '#fff', 'sans', 0], light: '#f2f6ff', late: .25, d: ['old', 'res', 'mid'], w: 1 },
  hard: { zh: ['大豐五金百貨', '家家生活五金'], sg: ['#e8641b', '#fff', 'sans', 0], light: '#fff6e2', late: .22, d: ['old', 'res'], w: .8 },
  shutter: { zh: ['出租', '龍山刻印', '修改衣服'], sg: ['#b9b7ad', '#5a3a30', 'sans', 1], light: null, late: 0, em: 0, d: ['old', 'mid', 'res', 'ximen'], w: 1.6 },
  shutter2: { zh: ['吉屋出售', '休息中'], sg: ['#d8d4c8', '#335', 'sans', 1], light: null, late: 0, em: 0, d: ['ximen', 'old', 'mid', 'res'], w: .9 },
  cloth: { zh: ['衣帽間', '東區女孩', '古著 二手衣'], sg: ['#17161a', '#fff', 'lub', 1], light: '#fff3e2', late: .35, d: ['ximen', 'xinyi', 'mid'], w: 1.5 },
  incense: { zh: ['福德金香舖', '龍山佛具'], sg: ['#a31318', '#ffd76a', 'serif', 0], light: '#ffb86a', late: .4, d: ['old'], w: 1.2 },
  herb: { zh: ['永發南北貨', '乾元蔘藥行', '泰和茶莊'], sg: ['#5a2c17', '#f2cf7c', 'serif', 0], light: '#ffd99a', late: .28, d: ['old'], w: 2 },
  hotpot: { zh: ['川門麻辣鍋', '老灶火鍋'], sg: ['#14090a', '#ff4a36', 'serif', 0], light: '#ff9a6a', late: .75, d: ['ximen', 'mid', 'xinyi', 'old'], w: 1.1 },
  credit: { zh: ['第七信用合作社', '長安商業銀行'], sg: ['#0c4a6e', '#fff', 'sans', 1], light: '#e8f4ff', late: 2, em: .6, d: ['mid', 'xinyi', 'res'], w: .8 },
  lobby: { zh: ['環球商業大樓', '信義國際中心'], sg: ['#2a3038', '#e8e2d2', 'serif', 1], light: '#fff1d8', late: 2, em: .7, d: ['xinyi'], w: 4 },
  boutique: { zh: ['VERA', 'MAISON 13', '一〇一選物'], sg: ['#f1ece2', '#1a1a1a', 'serif', 1], light: '#fff3da', late: 2, em: .8, d: ['xinyi'], w: 2.5 },
  cafe: { zh: ['好日子咖啡', '貓尾巴咖啡', '豆豆珈琲'], sg: ['#e9dfca', '#3a2a1e', 'kai', 1], light: '#ffd6a0', late: .45, d: ['res', 'mid', 'xinyi', 'old', 'ximen'], w: 1.2 },
  eye: { zh: ['亮晶晶眼鏡', '光明眼鏡行'], sg: ['#1f3f9a', '#fff', 'round', 0], light: '#f4faff', late: .3, d: ['ximen', 'mid', 'res'], w: .8 },
  book: { zh: ['明德書局', '文具 影印 傳真'], sg: ['#f3e6b0', '#1d5c3a', 'kai', 1], light: '#fff6da', late: .33, d: ['res', 'mid', 'old'], w: .9 },
  ktv: { zh: ['星夜KTV', '金嗓門KTV'], sg: ['#3a0f5e', '#ffe14d', 'round', 0], light: '#d79aff', late: 2, em: 1.2, d: ['ximen'], w: 1.1 },
  fruit: { zh: ['阿水鮮果行', '產地直送水果'], sg: ['#f29a18', '#fff', 'sans', 0], light: '#fff0c0', late: .42, d: ['old', 'res', 'mid'], w: .9 },
  phone: { zh: ['訊達通訊行', '手機快修 30分'], sg: ['#1a1a1e', '#46e0ff', 'sans', 0], light: '#c8f2ff', late: .38, d: ['ximen', 'mid'], w: 1 },
  lan: { zh: ['蘭姨豆漿大王'], sg: ['#fff7e2', '#c4161c', 'kai', 1], light: '#ffe2ae', late: 2, em: 1.1, d: [], w: 0 },
  hospital: { zh: ['仁安醫院'], sg: ['#0c8a8a', '#fff', 'sans', 1], light: '#eafcff', late: 2, em: 1, d: [], w: 0 },
  door: { zh: ['12號', '14-1號'], sg: ['#2c6b3f', '#fff', 'sans', 0], light: null, late: 0, em: 0, d: [], w: 0 },
};

/** the kinds of shop that only one city has. The ones with no district stand at one address (maps.js, shops) */
/** the pool hall: one in each city, at an address of its own (see WANT in city.js) */
SHOPS.cues = { zh: [HALL.zh], sg: [{ taipei: '#0c2a3a', seoul: '#1c1640', shanghai: '#2a0c10' }[CITY], { taipei: '#8ff0ff', seoul: '#d8ccff', shanghai: '#ffd98a' }[CITY], 'sans', 1], light: { taipei: '#bfeaff', seoul: '#d2c8ff', shanghai: '#ffd8a0' }[CITY], late: 2, em: .95, d: [], w: 0 };
if (CITY === 'seoul') Object.assign(SHOPS, {
  cleaner: { zh: ['노씨세탁소'], sg: ['#1f3f9a', '#ffffff', 'sans', 1], light: '#fff0d0', late: 2, em: .9, d: [], w: 0 },
  lathe: { zh: ['정밀가공', '대우선반', '삼화정밀'], sg: ['#2a3038', '#e8e2d2', 'sans', 0], light: '#ffdca8', late: .45, d: ['old'], w: 1.6 },
  printshop: { zh: ['당일인쇄', '청첩장 명함', '제본'], sg: ['#e8641b', '#ffffff', 'sans', 0], light: '#f6f8e6', late: .5, d: ['old', 'mid'], w: 1.1 },
  drumgrill: { zh: ['돼지갈비', '숯불구이', '목살 껍데기'], sg: ['#c4161c', '#ffffff', 'sans', 0], light: '#ffc98a', late: .9, d: ['old', 'mid', 'ximen', 'res'], w: 1.4 },
  pcbang: { zh: ['PC방 24시', '왕PC방'], sg: ['#101a3c', '#4be3ff', 'sans', 0], light: '#a8c0ff', late: 2, d: ['ximen', 'mid', 'res'], w: .7 },
});
if (CITY === 'shanghai') Object.assign(SHOPS, {
  cnnoodle: { zh: ['阿婆面馆'], sg: ['#7a1f1a', '#ffe9b0', 'serif', 0], light: '#ffe2ae', late: 2, em: .95, d: [], w: 0 },
  freight: { zh: ['振海货运'], sg: ['#33271e', '#e8d8b0', 'serif', 1], light: '#ffe8c4', late: 2, em: .6, d: [], w: 0 },
  wonton: { zh: ['小馄饨', '姐妹馄饨', '鲜肉大馄饨'], sg: ['#7a3a2a', '#ffe9b0', 'kai', 0], light: '#ffdca0', late: .8, d: ['old', 'res', 'mid', 'ximen'], w: 1.4 },
  lanekitchen: { zh: ['弄内 27号', '弄内 9号'], sg: ['#3a322a', '#ffd39a', 'sans', 0], light: '#ffcf96', late: .6, d: ['old'], w: .9 },
  bathhouse: { zh: ['大众浴室', '清泉浴室'], sg: ['#0c8a8a', '#ffffff', 'round', 1], light: '#e4fbff', late: 2, d: ['old', 'mid'], w: .4 },
});

// lightbox signs that hang over the street: [characters, ground, ink, face, small line]
for (const k in SHOPS) SHOPS[k].zh = shopNames(k, SHOPS[k].zh);
const VSIGN = HERE?.tall || [['牙醫', '#ffffff', '#0b62b0', 'sans', '診所'], ['當舖', '#f7d417', '#c4161c', 'sans', '汽機車借款'], ['火鍋', '#c4161c', '#fff', 'serif', '吃到飽'], ['網咖', '#101a3c', '#4be3ff', 'sans', '24H'], ['旅社', '#7d1220', '#ffd76a', 'serif', '休息 住宿'], ['補習班', '#fff', '#c4161c', 'sans', '數學 理化'], ['檳榔', '#0b7d3e', '#fff04a', 'sans', '冷飲'], ['麵', '#ffcf1c', '#c4161c', 'serif', ''], ['藥', '#fff', '#0d8a56', 'sans', ''], ['豆漿', '#f7f0dc', '#a8201c', 'kai', '燒餅油條'], ['卡拉OK', '#4a1470', '#ff8fd8', 'round', '歡唱'], ['熱炒100', '#d8261c', '#fff24a', 'sans', '生啤酒'], ['當歸鴨', '#a8201c', '#ffe9b0', 'serif', '四神湯'], ['眼鏡', '#1f3f9a', '#fff', 'round', ''], ['推拿', '#f6efe0', '#7a2a1c', 'kai', '腳底按摩'], ['按摩', '#0f5c4a', '#fff4c4', 'round', '養生館'], ['鐘錶', '#1a1a1c', '#f2c65a', 'serif', ''], ['影印', '#ffe03a', '#1b3f8f', 'sans', '彩色輸出'], ['鎖', '#e8261c', '#fff', 'sans', '24H開鎖'], ['印章', '#fff', '#c4161c', 'serif', '刻印'], ['羊肉爐', '#8f1a14', '#fff', 'kai', '岡山'], ['居酒屋', '#141012', '#ff7a4a', 'kai', '營業中'], ['剪髮', '#fff', '#d62e78', 'round', '100元'], ['咖啡', '#3a2418', '#f2dcb4', 'serif', ''], ['書店', '#f2ead4', '#1f4a34', 'kai', '二樓'], ['小兒科', '#ffe9f0', '#c2286a', 'round', '診所'], ['滷味', '#f28a18', '#fff', 'sans', '加熱'], ['鵝肉', '#ffd21c', '#8f1a14', 'serif', '下水湯'], ['海產', '#0a4f8f', '#fff', 'sans', '現撈'], ['電玩', '#0d0d22', '#ff4fd0', 'lub', '遊戲場'], ['素食', '#0f7a3c', '#fff', 'kai', '自助餐'], ['香腸', '#c4161c', '#ffe14d', 'round', '大腸包小腸'], ['算命', '#5a1a5e', '#ffd76a', 'serif', '擇日 命名'], ['鮮魚湯', '#0e6a7a', '#fff', 'sans', ''], ['水餃', '#f6f2e4', '#b81c22', 'kai', '手工'], ['美語', '#1747b5', '#ffe14d', 'round', '兒童'], ['中醫', '#f4efe2', '#0d6a44', 'serif', '針灸'], ['停車', '#1550c8', '#fff', 'sans', 'P'], ['壽司', '#17120f', '#fff', 'serif', '迴轉'], ['青草茶', '#1d6b34', '#fdf6c8', 'kai', '老店'], ['冰', '#dff4ff', '#0b62b0', 'round', '剉冰'], ['酒', '#10110f', '#ffb84a', 'lub', 'BAR']];

/** Shopfronts on the left half, signs on the right half, one 4096x2048 sheet. */
export function shopSheet(seed = 11) {
  const [c, g] = cv(4096, 2048), r = rng(seed); R(g, '#888', 0, 0, 4096, 2048);
  const uv = (x, y, w, h, i = 1) => [(x + i) / 4096, 1 - (y + h - i) / 2048, (x + w - i) / 4096, 1 - (y + i) / 2048];
  Object.entries(SHOPS).forEach(([k, s]) => { s.key = k; s.fascia = []; });
  R(g, '#fff', 0, 1792, 512, 256);
  let X = 2048, Y = 0; const put = (w, h) => { if (X + w > 4096) { X = 2048; Y += h; } const o = [X, Y]; X += w; return o; };
  const board = (x, y, w, h, bg) => { R(g, '#1a1a1a', x, y, w, h); g.fillStyle = bg; g.fillRect(x + 2, y + 2, w - 4, h - 4); };
  for (const s of Object.values(SHOPS)) for (const t of s.zh) {
    const [X0, Y0] = put(408, 64), [bg, ink, f, light] = s.sg, x = 0, y = 0; g.save(); g.translate(X0, Y0); g.scale(408 / 512, .8); board(x, y, 512, 80, bg);
    if (s.key === 'conv') { R(g, '#ef7f1a', x + 2, y + 6, 508, 9); R(g, '#0c7a4d', x + 2, y + 62, 508, 9); }
    if (s.key === 'claw') for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#ffe14d' : '#fff'; g.beginPath(); g.arc(x + 12 + i * 19.5, y + 8, 3.4, 0, 7); g.arc(x + 12 + i * 19.5, y + 72, 3.4, 0, 7); g.fill(); }
    const sm = r() < .55 && t.length < 7;
    fit(g, t, x + (sm ? 206 : 256), y + 42, sm ? 370 : 470, 58, f, ink);
    if (sm) { g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 15px NS'; g.fillText((HERE ? HERE.tel : '02-255-') + String(100 + r.int(0, 99)).padStart(4, '0'), x + 446, y + 54); g.font = '900 20px NS'; g.fillText(r.pick(HERE?.small || ['老店', '外送', '營業中', '歡迎', '三十年', '便宜']), x + 446, y + 28); }
    g.restore(); s.fascia.push(uv(X0, Y0, 408, 64));
  }
  X = 2048; Y += 64;
  const vs = VSIGN.map(([t, bg, ink, f, sub]) => {
    const [X0, Y0] = put(73, 288), x = 0, y = 0; g.save(); g.translate(X0, Y0); g.scale(73 / 96, .75); board(x, y, 96, 384, bg); const st = r();
    if (st < .3) { g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(x + 7, y + 7, 82, 370); } else if (st < .5) { R(g, ink, x + 2, y + 2, 92, 12); R(g, ink, x + 2, y + 370, 92, 12); }
    const y1 = sub ? 306 : 368; vtext(g, t, x + 48, y + 18, y + y1, 78, f, ink);
    if (sub) { R(g, ink, x + 8, y + 316, 80, 52); const a = sub.length > 4 ? [sub.slice(0, sub.length >> 1).trim(), sub.slice(sub.length >> 1).trim()] : [sub]; a.forEach((q, i) => fit(g, q, x + 48, y + 342 + (a.length > 1 ? (i ? 12 : -12) : 0), 74, a.length > 1 ? 22 : 30, 'sans', bg)); }
    g.restore(); return { uv: uv(X0, Y0, 73, 288), c: bg === '#ffffff' || bg === '#fff' ? ink : bg, n: t.length };
  });
  return { tex: canvasTex(c), vs, bottom: Y + 288 };
}

// ================= road decals =================
export function decalSheet() {
  const [c, g] = cv(1024, 512); g.clearRect(0, 0, 1024, 512);
  const w = '#f2f2ea';
  // scooter in its waiting box
  g.strokeStyle = w; g.fillStyle = w; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; g.save(); g.translate(18, 22);
  for (const x of [48, 176]) { g.beginPath(); g.arc(x, 168, 27, 0, 7); g.stroke(); }
  g.beginPath(); g.moveTo(48, 168); g.lineTo(98, 168); g.lineTo(120, 128); g.lineTo(38, 116); g.moveTo(120, 160); g.lineTo(140, 160); g.lineTo(166, 60); g.lineTo(140, 54); g.moveTo(168, 80); g.lineTo(178, 140); g.stroke(); g.restore();
  fit(g, HERE?.road.slow || '慢', 384, 128, 240, 236, 'sans', w); fit(g, HERE?.road.stop || '停', 640, 128, 240, 236, 'sans', w);
  g.lineWidth = 26; g.beginPath(); g.moveTo(896, 236); g.lineTo(896, 70); g.stroke(); g.beginPath(); g.moveTo(896, 14); g.lineTo(846, 100); g.lineTo(946, 100); g.fill(); // arrow
  fit(g, HERE?.road.bus || '公車', 128, 384, 240, 200, 'sans', '#f2c21a'); fit(g, HERE?.road.school || '夜市', 384, 384, 240, 200, 'round', w); fit(g, HERE?.road.people || '禮讓行人', 640, 384, 250, 120, 'sans', w);
  g.beginPath(); g.lineWidth = 12; g.strokeStyle = '#8a8a86'; g.arc(896, 384, 96, 0, 7); g.stroke(); g.fillStyle = '#6a6a68'; g.beginPath(); g.arc(896, 384, 88, 0, 7); g.fill(); g.fillStyle = '#4a4a4a'; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) g.fillRect(836 + i * 27, 324 + j * 27, 14, 14); // manhole
  const t = canvasTex(c); const U = (i, j) => [i * .25 + .004, (1 - j) * .5 + .008, i * .25 + .246, (1 - j) * .5 + .492];
  return { tex: t, scooter: U(0, 0), slow: U(1, 0), stop: U(2, 0), arrow: U(3, 0), bus: U(0, 1), market: U(1, 1), yield: U(2, 1), manhole: U(3, 1) };
}

// ================= big screens: four adverts on one sheet =================
export function adSheet() {
  const [c, g] = cv(2048, 1024), Q = (i, fn) => { g.save(); g.beginPath(); g.rect((i % 2) * 1024, (i >> 1) * 512, 1024, 512); g.clip(); g.translate((i % 2) * 1024, (i >> 1) * 512); fn(); g.restore(); };
  Q(0, () => { g.fillStyle = lg(g, 0, 0, 1024, 512, '#ff3f7f', '#ff9a3c'); g.fillRect(0, 0, 1024, 512); // bubble tea
    g.save(); g.translate(780, 270); g.rotate(.13); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.moveTo(-110, -170); g.lineTo(110, -170); g.lineTo(80, 200); g.lineTo(-80, 200); g.fill(); g.fillStyle = '#d29a63'; g.beginPath(); g.moveTo(-100, -120); g.lineTo(100, -120); g.lineTo(76, 190); g.lineTo(-76, 190); g.fill(); g.fillStyle = '#2a1410'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(-62 + (i % 8) * 18, 176 - (i / 8 | 0) * 19 + (i % 2) * 7, 10, 0, 7); g.fill(); } R(g, '#fff', -122, -186, 244, 24); R(g, '#10595a', 10, -290, 26, 260); g.restore();
    fit(g, '再來一杯', 340, 200, 600, 150, 'round', '#fff'); fit(g, '珍珠奶茶  第二杯半價', 340, 330, 560, 50, 'sans', '#fff3c4'); });
  Q(1, () => { g.fillStyle = lg(g, 0, 0, 0, 512, '#120a3a', '#5a1fa0'); g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(80,220,255,${.05 + i * .02})`; g.beginPath(); g.moveTo(512, -40); g.lineTo(i * 140 - 80, 560); g.lineTo(i * 140 - 10, 560); g.fill(); } fit(g, '台北之夜', 512, 200, 900, 190, 'lub', '#fff'); fit(g, '演唱會  今晚七點  票已售完', 512, 350, 800, 54, 'sans', '#5fe8ff'); });
  Q(2, () => { R(g, '#ffd31c', 0, 0, 1024, 512); g.fillStyle = '#e8321e'; g.beginPath(); g.arc(790, 256, 210, 0, 7); g.fill(); g.fillStyle = '#c98a3c'; g.beginPath(); g.ellipse(790, 256, 150, 176, .3, 0, 7); g.fill(); g.fillStyle = '#e2ac58'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(700 + (i * 47) % 180, 130 + (i * 61) % 250, 15, 0, 7); g.fill(); } fit(g, '大雞排', 320, 190, 580, 190, 'sans', '#b51b12'); fit(g, '比臉還大！', 320, 360, 540, 84, 'round', '#1a1a1a'); });
  Q(3, () => { g.fillStyle = lg(g, 0, 0, 1024, 0, '#0fb8b0', '#0b5fa8'); g.fillRect(0, 0, 1024, 512); g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 420 + i * 18); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, 410 + i * 20 + Math.sin(x * .02 + i) * 22); g.lineTo(1024, 512); g.lineTo(0, 512); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.moveTo(560, 420); g.lineTo(760, 130); g.lineTo(840, 230); g.lineTo(900, 170); g.lineTo(1040, 420); g.fill(); fit(g, '慢慢來', 300, 180, 520, 160, 'kai', '#fff'); fit(g, '比較快', 300, 340, 520, 130, 'kai', '#fff7c4'); });
  return canvasTex(c, { aniso: 4 });
}
export { vtext, lg };

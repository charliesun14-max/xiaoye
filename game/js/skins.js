// What the walls look like in Seoul and Shanghai: the same sixteen cells as facadeSheets() in paint.js, painted again.
// T is everything paint.js uses to paint its own: g and e are the color sheet and the light sheet, C a cell (512), B a bay and a floor (about 85).
// The names stay the ones city.js knows (F.beige ...). What each one is here stands beside it.
import { F } from './paint.js';

const both = (g, e, c, f) => { for (const q of [g, e]) { q.fillStyle = q === g ? c : '#000'; q.strokeStyle = q === g ? c : '#000'; f(q); } };
/** letters stuck to the inside of a window: every rented floor in Seoul has them */
const FILM = ['학원', '당구장', '피부과', '영어', '노무사', '기원', '법률', '헬스', '치과', '보습', '세무', '직업', '요가', '태권도', '산부인과', '부동산'];
const FCOL = ['#e8432e', '#2a62c8', '#f2c21a', '#1f8a55', '#f2f0ea', '#d85a9a'];

export const SKIN = {
  seoul(T) {
    const { g, e, cell, bays, tiles, stains, pane, frame, grille, ac, R, lg, r, C, B, fit, glass } = T;
    /** courses of brick with the odd dark or pale one */
    const brick = (w, h, a = .22, b = .12) => { for (let y = 0, j = 0; y < C; y += h, j++) for (let x = -(j % 2) * w / 2; x < C; x += w) { const v = r(); g.fillStyle = v < .5 ? `rgba(20,6,4,${a * r()})` : `rgba(255,214,190,${b * r()})`; g.fillRect(x, y, w - 1, h - 1); } g.fillStyle = 'rgba(214,196,180,.16)'; for (let y = 0; y < C; y += h) g.fillRect(0, y + h - 1, C, 1); };
    const film = (x, y, w, h) => { const c = r.pick(FCOL), t = r.pick(FILM), n = Math.min(t.length, 2); g.globalAlpha = .9; R(g, c, x, y + h * .5, w, h * .42); g.globalAlpha = 1; fit(g, t, x + w / 2, y + h * .71, w * .86, h * .34, 'sans', c === '#f2f0ea' || c === '#f2c21a' ? '#1a1a1e' : '#fff'); e.fillStyle = 'rgba(0,0,0,.55)'; e.fillRect(x, y + h * .5, w, h * .42); return n; };
    const sash = (x, y, w, h, c) => { pane(x, y, w, h); frame(x, y, w, h, c, 2); both(g, e, c, q => q.fillRect(x, y + h * .32, w, 2)); };
    const bars = (x, y, w, h) => { both(g, e, '#b9bcbc', q => { for (let i = 1; i < 9; i++) q.fillRect(x + w * i / 9, y, 1.6, h); q.fillRect(x, y + h * .3, w, 1.6); q.fillRect(x, y + h * .75, w, 1.6); }); };
    const gas = x => { R(g, '#d9b23a', x, 0, 3, B + 1); R(g, 'rgba(0,0,0,.25)', x + 3, 0, 1.5, B + 1); }; // the yellow gas pipe up the back of everything
    // tan tile, four floors, a stair window up the middle
    cell(F.beige, '#bfa987', () => { tiles(.14, .1, 10, 6); bays(i => { if (i % 3 === 1) { pane(34, 6, 20, 70, false); both(g, e, '#8f9698', q => { for (let k = 0; k < 6; k++) q.fillRect(34, 6 + k * 14, 20, 2); }); } else { sash(10, 20, 62, 40, '#dcdedc'); if (r() < .55) bars(8, 34, 66, 27); if (r() < .35) ac(50, 64); } if (i % 6 === 2) gas(80); }); stains(30); });
    // the red brick villa: thousands of these, all over the city
    cell(F.pink, '#8c4030', () => { brick(13, 5.4); bays(i => { R(g, '#cfc6b6', 0, 78, B + 1, 7); R(g, 'rgba(0,0,0,.3)', 0, 85, B + 1, 2); if (i % 2) { sash(6, 14, 74, 50, '#e4e4de'); R(g, '#a8543e', 2, 58, 82, 20); for (let k = 0; k < 8; k++) R(g, 'rgba(30,8,4,.32)', 7 + k * 10, 62, 5, 12); } else { sash(18, 22, 46, 36, '#e4e4de'); R(g, '#cfc6b6', 14, 58, 54, 4); if (r() < .5) bars(16, 32, 50, 26); } if (i === 3) gas(1); }); stains(18); });
    // offices over shops, tiled in the eighties, with the tenants' names stuck in the windows
    cell(F.ribbon, '#a39f94', () => { tiles(.12, .1, 16, 6); bays(() => { pane(2, 16, B - 4, 46, false); frame(2, 16, B - 4, 46, '#5a6064', 2); if (r() < .6) film(4, 18, B - 8, 42); R(g, 'rgba(0,0,0,.22)', 0, 63, B + 1, 4); if (r() < .3) ac(30, 67); }); stains(24); });
    cell(F.white, '#cfcdc4', () => { tiles(.1, .06, 7, 7); bays(i => { sash(8, 16, 70, 44, '#46505a'); if (r() < .5) film(10, 18, 66, 40); if (i === 5) { R(g, '#9ea2a0', 80, 0, 4, B + 1); } if (r() < .3) ac(4, 65); }); stains(52); });
    // newer brick, with a pattern in it
    cell(F.brick, '#6f3529', () => { brick(14, 6, .25, .1); bays(() => { R(g, '#4d2219', 20, 12, 46, 6); for (let k = 0; k < 7; k++) R(g, '#93503e', 21 + k * 6.5, 12, 4.5, 6); pane(20, 18, 46, 50, false); frame(20, 18, 46, 50, '#1c1e22', 1); both(g, e, '#1c1e22', q => q.fillRect(20, 52, 46, 2)); R(g, '#2c2e32', 16, 68, 54, 3); }); stains(10); });
    // bare concrete frame, sixties
    cell(F.fins, '#8a877e', () => { tiles(.08, .05, 64, 28); bays(() => { R(g, '#6c6961', 0, 0, B + 1, B + 1); sash(6, 26, B - 12, 40, '#a9b0b0'); R(g, '#99968c', 0, 0, 7, B + 1); R(g, 'rgba(0,0,0,.35)', 7, 12, 4, B); R(g, '#a19d92', 0, 0, B + 1, 13); R(g, 'rgba(0,0,0,.35)', 0, 13, B + 1, 4); if (r() < .5) ac(8 + r() * 46, 68); if (r() < .2) { R(g, r.pick(['#3f6a8a', '#7a7a72', '#5f7a5a']), 8, 28, 30, 36); e.fillStyle = 'rgba(0,0,0,.8)'; e.fillRect(8, 28, 30, 36); } }); stains(90); });
    cell(F.glass, '#46606e', glass('#4f6b7a', '#33495a', '#93a5ad', 18)); cell(F.dark, '#262d33', glass('#303a42', '#1c242b', '#525c63', 26)); cell(F.tower, '#5a6a74', () => { glass('#62747f', '#42535f', '#c4cdd2', 14)(); });
    // corrugated walls and patched metal: the workshops
    cell(F.tin, '#76878c', () => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { R(g, r.pick(['#5d7f92', '#76878c', '#8d8f88', '#5f7a66', '#82695a']), i * 128, j * 128, 128, 128); } for (let x = 0; x < C; x += 10) { R(g, 'rgba(255,255,255,.18)', x, 0, 3, C); R(g, 'rgba(0,0,0,.26)', x + 6, 0, 3, C); } stains(70); for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(118,58,28,${.18 + r() * .3})`; g.fillRect(r() * C, r() * C, 6 + r() * 44, 4 + r() * 24); } });
    // the two-storey shops of Eulji-ro: plaster, a timber upstairs, tar paper
    cell(F.dihua, '#9a9080', () => { tiles(.07, .05, 46, 30); bays((i, j) => { R(g, j % 2 ? '#857a68' : '#a89d8a', 0, 0, B + 1, 8); R(g, 'rgba(0,0,0,.32)', 0, 8, B + 1, 3); sash(12, 20, 60, 42, '#5c4632'); both(g, e, '#5c4632', q => { q.fillRect(12, 41, 60, 2); }); if (r() < .4) { R(g, '#8a8f8c', 12, 20, 30, 42); e.fillStyle = 'rgba(0,0,0,.85)'; e.fillRect(12, 20, 30, 42); } for (let k = 0; k < 2; k++) R(g, `rgba(70,60,48,${r() * .4})`, r() * 60, 60 + r() * 14, 10 + r() * 26, 6 + r() * 10); }); stains(56); });
    // one-room flats: a grid of small square windows, all the same
    cell(F.grid, '#8f9496', () => { tiles(.05, .05, 43, 43); bays(() => { pane(20, 18, 46, 44, false); frame(20, 18, 46, 44, '#3a3f44', 1); R(g, '#7c8184', 12, 66, 62, 14); for (let k = 0; k < 9; k++) R(g, 'rgba(0,0,0,.25)', 15 + k * 6.5, 68, 3, 10); }); stains(12); });
    cell(F.brown, '#6d4c3c', () => { tiles(.18, .1, 14, 5); bays(() => { sash(8, 16, 70, 42, '#c4c7c4'); if (r() < .45) film(10, 18, 66, 38); R(g, '#553a2d', 0, 62, B + 1, 5); if (r() < .5) ac(8 + r() * 44, 68); }); stains(26); });
    cell(F.side, '#9c988d', () => { tiles(.06, .04, 86, 86); stains(110); bays(i => { if (i === 1 || i === 4) gas(40); if (r() < .22) { sash(28, 26, 28, 26, '#b9bcba'); bars(27, 26, 30, 26); } if (r() < .3) ac(r() * 50, 56); if (r() < .15) R(g, '#8a8678', 60, 0, 6, B + 1); if (r() < .12) { R(g, 'rgba(206,202,190,.7)', 10, 30, 40, 34); } }); });
    // apartment slabs: balconies glazed from wall to wall
    cell(F.hotel, '#cfcabd', () => { tiles(.04, .04, 85, 85); bays(i => { pane(0, 20, B + 1, 44); both(g, e, '#e8e8e2', q => { for (let k = 0; k <= 3; k++) q.fillRect(k * B / 3 - 1, 20, 3, 44); q.fillRect(0, 20, B + 1, 2); q.fillRect(0, 44, B + 1, 2); }); R(g, '#b7a98e', 0, 64, B + 1, 13); R(g, 'rgba(0,0,0,.22)', 0, 77, B + 1, 4); if (i % 3 === 0) { R(g, '#b0a58f', 0, 0, 12, B + 1); e.fillStyle = '#000'; e.fillRect(0, 0, 12, B + 1); } if (r() < .35) for (let k = 0; k < 4; k++) R(g, r.pick(['#d8d4cc', '#5a6a86', '#a85a4c', '#8a8a82']), 20 + k * 13, 24, 9, 14 + r() * 8); }); stains(16); });
    // every flat roof in Seoul is painted this green
    cell(F.roof, '#4c8a62', () => { for (let i = 0; i < 240; i++) { g.fillStyle = r() < .5 ? `rgba(10,30,18,${r() * .16})` : `rgba(180,214,180,${r() * .14})`; g.beginPath(); g.ellipse(r() * C, r() * C, 8 + r() * 60, 6 + r() * 26, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 26; i++) R(g, 'rgba(96,92,84,.5)', r() * C, r() * C, 10 + r() * 50, 4 + r() * 16); g.strokeStyle = 'rgba(0,0,0,.24)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 96, 0); g.lineTo(i * 96, C); g.stroke(); } });
  },
  shanghai(T) {
    const { g, e, cell, bays, tiles, stains, pane, frame, ac, R, lg, r, C, B, glass } = T;
    const course = (w, h, a = .2, b = .14) => { for (let y = 0, j = 0; y < C; y += h, j++) for (let x = -(j % 2) * w / 2; x < C; x += w) { const v = r(); g.fillStyle = v < .5 ? `rgba(12,10,12,${a * r()})` : `rgba(255,240,224,${b * r()})`; g.fillRect(x, y, w - 1, h - 1); } };
    const wood = (x, y, w, h, c, n = 2) => { pane(x, y, w, h); frame(x, y, w, h, c, n); both(g, e, c, q => q.fillRect(x, y + h * .34, w, 2.4)); };
    /** a pole out of the window with the washing on it */
    const pole = y => { R(g, '#a08a5a', 4, y, 78, 2); for (let k = 0; k < 5; k++) if (r() < .8) R(g, r.pick(['#d8d4cc', '#c04a3e', '#5a7a9c', '#e8c0c8', '#7a8a6a', '#33363e']), 8 + k * 15, y + 2, 11, 12 + r() * 12); };
    const peel = n => { for (let i = 0; i < n; i++) { const c = r() < .6 ? '96,86,74' : '132,74,56', x = r() * C, y = r() * C, R0 = 4 + r() * 11, P = Array.from({ length: 13 }, (_, k) => [Math.cos(k * .4833) * R0 * (.7 + r() * .75), Math.sin(k * .4833) * R0 * (.5 + r() * .45)]); for (const [s, a] of [[1.16, .2], [1, .42]]) { g.fillStyle = s > 1 ? `rgba(228,220,204,${a})` : `rgba(${c},${a})`; g.beginPath(); P.forEach(([u, v], k) => k ? g.lineTo(x + u * s, y + v * s) : g.moveTo(x + u * s, y + v * s)); g.fill(); } g.fillStyle = 'rgba(40,30,26,.16)'; for (let v = -R0 * .5; v < R0 * .5; v += 3) g.fillRect(x - R0 * .6, y + v, R0 * 1.2, .8); } };
    // the workers' estates of the fifties: cream plaster, timber windows, washing
    cell(F.beige, '#c4b28c', () => { tiles(.05, .04, 64, 64); bays(() => { wood(18, 20, 48, 38, '#7a3a2c', 3); R(g, '#a89a7c', 14, 58, 56, 4); if (r() < .5) pole(64); else if (r() < .4) ac(56, 62); }); stains(40); peel(20); });
    // lane houses: grey brick with red bands and timber shutters
    cell(F.pink, '#7a7a78', () => { course(13, 5); bays((i, j) => { R(g, '#8a4232', 0, 4, B + 1, 6); R(g, '#8a4232', 0, 66, B + 1, 6); wood(28, 20, 30, 42, '#5a2c22', 2); for (const x of [14, 60]) { R(g, '#63352a', x, 20, 13, 42); for (let k = 0; k < 8; k++) R(g, 'rgba(0,0,0,.3)', x + 1, 23 + k * 5, 11, 2); } R(g, '#b8ae9c', 24, 14, 38, 6); if (r() < .3) pole(73); }); stains(26); });
    // eighties block: small tiles, and balconies closed in with whatever glass there was
    cell(F.ribbon, '#a9a89e', () => { tiles(.12, .09, 7, 7); bays(() => { pane(4, 14, B - 8, 44); g.fillStyle = 'rgba(58,120,150,.34)'; g.fillRect(4, 14, B - 8, 44); frame(4, 14, B - 8, 44, '#c9cdcc', 4); R(g, '#8f8e84', 2, 58, B - 4, 16); R(g, 'rgba(0,0,0,.25)', 2, 74, B - 4, 3); if (r() < .4) pole(60); if (r() < .4) ac(58, 60); }); stains(44); });
    // nineties: white tile, blue glass
    cell(F.white, '#cdccc6', () => { tiles(.1, .06, 6, 10); bays(() => { pane(12, 16, 62, 44, false); g.fillStyle = 'rgba(40,96,150,.4)'; g.fillRect(12, 16, 62, 44); frame(12, 16, 62, 44, '#e4e6e6', 3); if (r() < .6) ac(r() < .5 ? 6 : 58, 63); }); stains(60); });
    // red brick with stone round the windows
    cell(F.brick, '#85402f', () => { course(12, 5, .24, .14); bays(() => { R(g, '#b9ab92', 0, 0, B + 1, 5); R(g, '#b9ab92', 22, 16, 42, 54); wood(27, 22, 32, 46, '#33443c', 2); R(g, '#cdbfa4', 38, 11, 9, 11); R(g, 'rgba(0,0,0,.3)', 20, 70, 46, 3); }); stains(16); });
    // thirties: tan concrete, fins that run all the way up
    cell(F.fins, '#a5967c', () => { tiles(.05, .05, 42, 24); bays(() => { wood(20, 16, 46, 48, '#39424a', 2); R(g, '#8e8068', 20, 64, 46, 21); for (const x of [2, 12]) { R(g, '#bfb092', x, 0, 7, B + 1); R(g, 'rgba(0,0,0,.28)', x + 7, 0, 2.6, B + 1); } R(g, '#bfb092', 70, 0, 7, B + 1); R(g, 'rgba(0,0,0,.28)', 77, 0, 3, B + 1); for (let k = 0; k < 3; k++) R(g, 'rgba(60,46,30,.35)', 26, 68 + k * 5, 34, 2); }); stains(34); });
    cell(F.glass, '#3f5c74', glass('#4a6b86', '#2f475d', '#8fa6b6', 16)); cell(F.dark, '#28323a', glass('#33424e', '#1d2830', '#5a6872', 22)); cell(F.tower, '#4c6a7c', () => { glass('#58798c', '#36505f', '#b9ccd6', 12)(); });
    // the blue hoarding round everything that's coming down
    cell(F.tin, '#3f7ab0', () => { for (let x = 0; x < C; x += 14) { R(g, 'rgba(255,255,255,.16)', x, 0, 4, C); R(g, 'rgba(0,0,0,.2)', x + 9, 0, 3, C); } for (let i = 0; i < 4; i++) { R(g, '#d8dcdc', 0, i * 128 + 100, C, 6); } stains(50); for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(110,60,34,${.12 + r() * .22})`; g.fillRect(r() * C, r() * C, 6 + r() * 30, 4 + r() * 18); } });
    // the arcades of Jinling Road: plaster, pilasters, rusting balconies
    cell(F.dihua, '#b3a486', () => { tiles(.06, .05, 40, 20); bays((i, j) => { R(g, '#c9ba9a', 0, 0, B + 1, 8); R(g, 'rgba(0,0,0,.28)', 0, 8, B + 1, 3); R(g, '#c4b594', 0, 10, 11, B); R(g, 'rgba(0,0,0,.2)', 11, 10, 3, B); wood(24, 18, 46, 46, '#4f5f54', 2); if (j % 2) { R(g, 'rgba(0,0,0,.35)', 18, 66, 58, 3); both(g, e, '#2c2a28', q => { q.fillRect(18, 48, 58, 2); for (let k = 0; k < 12; k++) q.fillRect(19 + k * 5, 48, 1.4, 18); }); } if (r() < .25) pole(66); }); stains(70); peel(36); });
    // the stone of the old banks
    cell(F.grid, '#968e7e', () => { tiles(.1, .06, 43, 21); g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < C; y += 21) g.fillRect(0, y, C, 1.6); bays(() => { R(g, 'rgba(0,0,0,.4)', 22, 12, 44, 58); wood(26, 16, 38, 52, '#2d3330', 2); R(g, '#b1a894', 18, 68, 52, 6); R(g, '#b1a894', 34, 6, 20, 8); }); stains(30); });
    // brown scratch-faced brick: apartments from 1935
    cell(F.brown, '#74503a', () => { course(16, 5, .26, .12); bays(() => { R(g, '#b5a488', 0, 10, B + 1, 4); R(g, '#b5a488', 0, 60, B + 1, 4); wood(10, 16, 66, 42, '#3d4a44', 4); if (r() < .3) ac(30, 66); }); stains(24); });
    cell(F.side, '#a49c8c', () => { tiles(.05, .04, 90, 60); stains(110); peel(70); bays(() => { if (r() < .2) wood(30, 28, 24, 26, '#6a5a48', 1); if (r() < .3) ac(r() * 50, 56); if (r() < .16) { R(g, '#7f8684', 58, 0, 5, B + 1); } if (r() < .1) { R(g, '#6f7678', 12, 40, 26, 20); R(g, '#4a5052', 14, 42, 22, 16); } }); });
    cell(F.hotel, '#b4aa96', () => { tiles(.06, .05, 32, 16); bays(() => { wood(22, 14, 40, 52, '#4a4438', 2); R(g, '#cabfa8', 0, 74, B + 1, 7); R(g, 'rgba(0,0,0,.25)', 0, 81, B + 1, 3); R(g, '#a89e88', 6, 0, 8, B + 1); }); stains(18); });
    cell(F.roof, '#5d5650', () => { for (let y = 0; y < C; y += 9) { R(g, 'rgba(0,0,0,.3)', 0, y, C, 2); for (let x = (y / 9 % 2) * 6; x < C; x += 12) { g.fillStyle = r() < .5 ? `rgba(0,0,0,${r() * .2})` : `rgba(210,170,140,${r() * .16})`; g.fillRect(x, y + 2, 11, 7); } } for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(70,86,58,${r() * .28})`; g.beginPath(); g.ellipse(r() * C, r() * C, 10 + r() * 40, 6 + r() * 16, r() * 3, 0, 7); g.fill(); } });
  },
};

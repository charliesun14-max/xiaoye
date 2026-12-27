// What people in the street have on. It's the last week of December: Taipei is mild, Seoul is four degrees and Shanghai is ten.
// The crowd (sim.js) takes ten looks and dresses them in one of these colors. winter() dresses anybody else who was written for warmer weather.
import { CITY } from './where.js';

const H = ['#17141a', '#1a1618', '#201a18', '#2a2220'], CROWD = {
  taipei: {
    looks: [{ hair: '#17141a', wear: 'shirt' }, { hair: '#2a1c18', long: 1, dress: 1, pants: '#e2ae86' }, { hair: '#1a1618', pack: '#c8352c', wear: 'hoodie' }, { hair: '#8f8a86', perm: 1, wear: 'polo' }, { hair: '#141216', shorts: 1, cap: '#2f5a8a', wear: 'tee' }, { hair: '#1a1416', f: 1, hs: 3, wear: 'jacket' }, { hair: '#17141a', wear: 'suit', glasses: 1 }, { hair: '#3a2620', bun: 1, wear: 'tee' }, { hair: '#6a3a28', hs: 5, wear: 'jacket' }, { hair: '#d8d4cc', hs: 7, wear: 'shirt', skin: '#d29a70' }],
    shirts: ['#e8e4da', '#33435c', '#b8433a', '#d8a13a', '#5f7f6a', '#1f2126', '#8fb0c8', '#c88a9a', '#6a5a7a', '#dcdcdc', '#3f6f7f', '#a8553a'], pants: ['#2a2d38', '#4a5468', '#1a1b1f', '#8a7d68', '#5a5f66', '#c2b8a4'],
  },
  // long padded coats to the knee, dark, on everybody from students to grandmothers. Masks on the subway and out of it
  seoul: {
    looks: [{ hair: H[0], wear: 'puffer', knee: 1 }, { hair: H[1], long: 1, wear: 'puffer', knee: 1, mask: '#e6eaea' }, { hair: H[2], wear: 'puffer', pack: '#1f2228', mask: '#1c1d21' }, { hair: '#4a4543', perm: 1, f: 1, wear: 'puffer', scarf: '#7a3a4a' }, { hair: H[0], wear: 'puffer', beanie: '#23262c' }, { hair: H[1], f: 1, hs: 3, wear: 'wool', scarf: '#c8bca4' }, { hair: H[0], wear: 'wool', glasses: 1 }, { hair: H[3], bun: 1, wear: 'wool', mask: '#e6eaea' }, { hair: '#5a3a2a', hs: 5, wear: 'hoodie' }, { hair: '#d8d4cc', hs: 7, wear: 'puffer', skin: '#d29a70', cap: '#3a3f46' }],
    shirts: ['#17181c', '#17181c', '#1f2229', '#23262d', '#2c323c', '#3a3f46', '#4a4a48', '#d8d4c8', '#a89a84', '#5a3034', '#34443c', '#6d7176'], pants: ['#1c1d22', '#23262e', '#2f3642', '#3a3a3c', '#4a4640', '#14151a'],
  },
  // shorter padded jackets, wool, quilted cotton on the old; one or two people out in pajamas under a coat
  shanghai: {
    looks: [{ hair: H[0], wear: 'puffer' }, { hair: H[1], long: 1, wear: 'wool', scarf: '#8a8f98' }, { hair: H[2], wear: 'jacket', pack: '#33404f' }, { hair: '#4a4543', perm: 1, f: 1, wear: 'puffer', scarf: '#a83a3a' }, { hair: H[0], wear: 'puffer', beanie: '#2a2f38', glasses: 1 }, { hair: H[1], f: 1, hs: 3, wear: 'puffer', knee: 1, mask: '#a8c4d8' }, { hair: H[0], wear: 'suit', glasses: 1 }, { hair: H[3], bun: 1, wear: 'wool' }, { hair: H[2], hs: 5, wear: 'hoodie', mask: '#e6eaea' }, { hair: '#d8d4cc', hs: 7, wear: 'puffer', skin: '#d29a70', cap: '#3f4a5a' }],
    shirts: ['#17181c', '#23262d', '#2a3342', '#3a4250', '#4f4a42', '#6a5a48', '#c4b8a0', '#7a3034', '#3f5248', '#8a8f94', '#5a4658', '#d8d4c8'], pants: ['#1c1d22', '#23262e', '#2f3642', '#4a4a48', '#5a5248', '#34383f'],
  } };
/** { looks, shirts, pants } for the crowd. lookOf() in actors.js reads the same list, so whoever you stop to talk to keeps their clothes */
export const DRESS = CROWD[CITY];
const h = s => { let v = 7; for (const c of s) v = v * 31 + c.charCodeAt(0) >>> 0; return v; }, dim = c => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .62 + 14).toString(16).padStart(2, '0')).join('');
/** somebody who's going to be out all night, in this city. Their hair and their colors stay theirs */
export const winter = o => { if (CITY === 'taipei' || !o || o.wear || o.apron || o.vest || o.dress || o.lid) return o; const n = h(JSON.stringify(o)), k = n % 5, old = /^#[89a-f]/i.test(o.hair || ''); return { ...o, sleeve: 1, shorts: undefined, shirt: o.shirt && dim(o.shirt), wear: o.grim ? ['wool', 'jacket', 'puffer'][n % 3] : k < 3 ? 'puffer' : k === 3 ? 'wool' : 'jacket', ...(CITY === 'seoul' && k < 2 && !old ? { knee: 1 } : {}), ...(n % 7 < 2 && !o.scarf ? { scarf: ['#7a3a3a', '#8a8f98', '#c4b8a0', '#3f5248'][n % 4] } : {}) }; };
/** you and your crew came from a mild city with nothing warm. What each of them bought at the airport, or borrowed. Their colors stay theirs */
const COAT = {
  you: { seoul: { wear: 'puffer', sleeve: 1, scarf: '#3a3f48' }, shanghai: { wear: 'jacket', sleeve: 1, scarf: '#3a3f48' } },
  kun: { seoul: { wear: 'puffer', beanie: '#2a2f38' }, shanghai: { wear: 'puffer' } },
  swallow: { seoul: { wear: 'puffer', vest: undefined, shirt: '#1b1e24', scarf: '#39485a', shoe: '#2a2c33' }, shanghai: { wear: 'jacket', vest: undefined, scarf: '#39485a' } },
  hai: { seoul: { wear: 'wool', vest: undefined, shirt: '#24211f', scarf: '#4a4644', shoe: '#1c1d21' }, shanghai: { wear: 'wool', vest: undefined, shirt: '#24211f', shoe: '#1c1d21' } },
};
export const coat = (k, look) => CITY === 'taipei' || !COAT[k] ? look : { ...look, ...COAT[k][CITY] };
/** somebody who was only given a hair color and a shirt: what they'd have on at their age, at home or out in the street. Hoodies are for the young, and nobody gets red sneakers by accident */
export const fit = (o, home) => { if (!o || o.wear || o.apron || o.vest || o.dress) return o; const n = h(JSON.stringify(o)), old = /^#[89a-f]/i.test(o.hair || ''), grown = old || /^#[3-7]/.test(o.hair || '') || o.bun || o.perm, shoe = o.shoe || ['#2a2c33', '#c9c4b8', '#1c1d21', '#4a4038'][n % 4]; if (!home && CITY !== 'taipei') return { ...winter(o), shoe }; return { ...o, shoe, sleeve: 1, wear: home ? old ? 'shirt' : grown ? ['shirt', 'jacket'][n % 2] : ['shirt', 'hoodie', 'polo'][n % 3] : grown ? ['jacket', 'shirt'][n % 2] : ['jacket', 'hoodie', 'shirt'][n % 3] }; };

// What you can wear, what it costs, and how it goes on you: walking about, and under the helmet on the scooter.
// S.outfit is what you have on, slot by slot: [what, color]. S.closet is everything you've bought. A slot that isn't there is what you came in.
const K = ['#17181c', '#e8e6e0', '#6d7479', '#c8352c', '#e8641c', '#e0a83a', '#2f8a6a', '#1f8a94', '#4f79a8', '#23326a', '#5a3a8a', '#e07aa0', '#8a5a34', '#c8b896'];
export const COLORS = Object.fromEntries(K.map((c, i) => [c, ['Black', 'White', 'Gray', 'Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Navy', 'Purple', 'Pink', 'Brown', 'Sand'][i]]));
export const HAIRC = { '#1d1719': 'Black', '#4a2f22': 'Brown', '#8a5a34': 'Light brown', '#c8a25a': 'Blond', '#e8e2dc': 'White', '#9aa0a6': 'Silver', '#8f2a4a': 'Dark red', '#e07aa0': 'Pink', '#3f6fae': 'Blue', '#3f8f6a': 'Green', '#6a3a9a': 'Purple', '#e8641c': 'Orange' };
/** id: [name, what it says under it, price, what it does to the look] */
export const WEAR = {
  top: {
    tee: ['T-shirt', 'Thick cotton. Goes under everything', 90, { wear: 'tee', sleeve: 0 }], polo: ['Polo shirt', 'For meeting somebody\'s father', 140, { wear: 'polo', sleeve: 0 }], shirt: ['Shirt', 'Short sleeves, a real collar', 180, { wear: 'shirt', sleeve: 0 }], hoodie: ['Hoodie', 'Heavy, with a deep hood', 320, { wear: 'hoodie', sleeve: 1 }],
    jacket: ['Bomber jacket', 'Zips up to the chin. There\'s a pocket inside', 620, { wear: 'jacket', sleeve: 1 }], puffer: ['Down jacket', 'Weighs nothing. Seoul in January is no problem', 980, { wear: 'puffer', sleeve: 1 }], long: ['Long down coat', 'Down to your knees. Like wearing a bed', 1500, { wear: 'puffer', sleeve: 1, knee: 1 }], wool: ['Wool coat', 'Cut by hand. People get out of your way', 2400, { wear: 'wool', sleeve: 1 }], suit: ['Suit', 'Two buttons, with a tie', 3800, { wear: 'suit', sleeve: 1 }], tux: ['Dinner jacket', 'One button, satin lapels, and a bow tie you tie yourself', 5200, { wear: 'suit', sleeve: 1, tux: 1 }], gown: ['Evening gown', 'Down to the floor, with bare shoulders', 5600, { dress: 1, gown: 1, wear: undefined, sleeve: 0 }], rain: ['Raincoat', 'Long, light and dry inside', 380, { wear: 'coat', sleeve: 1 }], dress: ['Dress', 'It moves when you do', 1200, { dress: 1, wear: undefined, sleeve: 0 }],
  },
  legs: { trousers: ['Trousers', 'Straight, no pleats', 220, {}, 'pants'], shorts: ['Shorts', 'It\'s December. That\'s your business', 130, { shorts: 1 }, 'pants'] },
  shoes: { shoes: ['Shoes', 'Rubber soles, so nobody hears you', 260, {}, 'shoe'] },
  hat: { cap: ['Cap', 'Pull it down when there are cameras', 120, {}, 'cap'], beanie: ['Wool hat', 'Covers the ears', 90, {}, 'beanie'] },
  face: { glasses: ['Glasses', 'Plain lenses, black frames', 180, { glasses: 1 }, 0], shades: ['Dark glasses', 'At night. Yes', 340, { shades: 1 }, 0], mask: ['Face mask', 'Cotton, with a wire over the nose', 30, {}, 'mask'] },
  scarf: { scarf: ['Scarf', 'Long enough to go round twice', 160, {}, 'scarf'] },
  bag: { bag: ['Backpack', 'Your delivery bag, in another color', 240, {}, 'pack'], none: ['No bag', 'Leave the red one at the counter', 0, { pack: undefined }, 0] },
};
export const SLOTS = { top: 'Tops', legs: 'Trousers', shoes: 'Shoes', hat: 'Hats', face: 'Face', scarf: 'Scarf', bag: 'Bag' };
/** whole outfits, picked by somebody who knows how */
export const SETS = [
  { n: 'The black suit', s: 'For funerals, and for the other thing', o: { top: ['suit', '#17181c'], legs: ['trousers', '#17181c'], shoes: ['shoes', '#17181c'], bag: ['none'] } },
  { n: 'Harbor watch', s: 'Navy wool, a gray scarf, a hat over the ears', o: { top: ['wool', '#23326a'], legs: ['trousers', '#17181c'], shoes: ['shoes', '#8a5a34'], hat: ['beanie', '#17181c'], scarf: ['scarf', '#6d7479'], bag: ['none'] } },
  { n: 'Red crane', s: 'A red bomber with everything else black', o: { top: ['jacket', '#c8352c'], legs: ['trousers', '#17181c'], shoes: ['shoes', '#17181c'], face: ['mask', '#17181c'], bag: ['none'] } },
  { n: 'Arcade kid', s: 'Pink hoodie, white shoes, teal cap', o: { top: ['hoodie', '#e07aa0'], legs: ['trousers', '#4f79a8'], shoes: ['shoes', '#e8e6e0'], hat: ['cap', '#1f8a94'], bag: ['bag', '#5a3a8a'] } },
  { n: 'Family money', s: 'A sand-colored coat, white trousers, dark glasses', o: { top: ['wool', '#c8b896'], legs: ['trousers', '#e8e6e0'], shoes: ['shoes', '#8a5a34'], face: ['shades'], bag: ['none'] } },
  { n: 'First snow', s: 'White down to the knee, and a white hat', o: { top: ['long', '#e8e6e0'], legs: ['trousers', '#6d7479'], shoes: ['shoes', '#e8e6e0'], hat: ['beanie', '#e8e6e0'], scarf: ['scarf', '#4f79a8'], bag: ['none'] } },
  { n: 'Roof gardener', s: 'Green, brown and a straw-colored cap', o: { top: ['shirt', '#2f8a6a'], legs: ['shorts', '#c8b896'], shoes: ['shoes', '#8a5a34'], hat: ['cap', '#c8b896'] } },
  { n: 'Opening night', s: 'Purple suit, dark glasses. Somebody has to', o: { top: ['suit', '#5a3a8a'], legs: ['trousers', '#5a3a8a'], shoes: ['shoes', '#e8e6e0'], face: ['shades'], bag: ['none'] } },
  { n: 'Black tie', s: 'For the captain\'s table. You tie it yourself', o: { top: ['tux', '#16171c'], legs: ['trousers', '#16171c'], shoes: ['shoes', '#0c0c0f'], bag: ['none'] } },
  { n: 'Down to the floor', s: 'A wine red gown. Mind the hem on the stairs', o: { top: ['gown', '#7a1f34'], shoes: ['shoes', '#1a1012'], bag: ['none'] } },
];
/** hair, for salons and barbers: [name, what person() needs] */
export const CUTS = [['Messy', { hs: 4 }], ['Straight fringe', { hs: 5 }], ['Swept back', { hs: 6 }], ['Cropped', { hs: 7 }], ['Bob', { hs: 3 }], ['Curls', { hs: 2, perm: 1 }], ['Long', { long: 1 }], ['Tied up', { bun: 1 }]];

const GONE = { hat: ['cap', 'beanie'], face: ['glasses', 'shades', 'mask'], scarf: ['scarf'], legs: ['shorts'] };
/** what S.outfit does to the look in foot.js */
export function outfit(o, hair) {
  const L = {}; for (const s in o || {}) { const [id, c] = o[s] || [], W = WEAR[s]?.[id]; for (const k of GONE[s] || []) L[k] = undefined; if (!W) continue; Object.assign(L, W[3]); if (s === 'top') { L.shirt = c; if (!W[3].knee) L.knee = undefined; if (!W[3].dress) L.dress = undefined; } else if (W[4]) L[W[4]] = c; }
  if (o?.top && !L.scarf) L.scarf = undefined; if (hair || Object.keys(o || {}).length) L.seed = o?.top ? 'c' : '#1d1719#4f79a8#2b3040undefinedundefinedundefined'; if (hair) { const C = CUTS[hair[0]]; Object.assign(L, { hs: undefined, long: undefined, bun: undefined, perm: undefined, ...(C ? C[1] : {}) }); if (hair[1]) L.hair = hair[1]; } if (hair?.[2] !== undefined) L.f = hair[2]; else if (hair || /^(dress|gown)$/.test(o?.top?.[0])) L.f = /^(dress|gown)$/.test(o?.top?.[0]) ? 1 : 0;
  return L;
}
/** the same person with a helmet on */
export const riding = L => { const o = { ...L }; delete o.cap; delete o.beanie; delete o.pack; delete o.knee; delete o.tux; if (o.dress) { delete o.dress; delete o.gown; o.wear = 'jacket'; } return o; };
/** each city's rooms where you can change what you have on, and what you're there for */
export const RACKS = { loom: 0, cloth: 0, boutique: 0, shoes: 'shoes', tailor: 0, cntailor: 0, salon: 'hair', barber: 'hair' };

// Where things happen. Rings sit on the road; people stand on the pavement and look at them.
import { CITY } from './where.js';
const P = (id, zh, en, ring, npc, face, more = {}) => ({ id, zh, en, ring, npc, face, ...more });
const E = -Math.PI / 2, W = Math.PI / 2, S = 0, N = Math.PI; // facing: S looks towards +z
export const PLACES = Object.fromEntries([
  P('lan', '蘭姨豆漿', "Auntie Lan's soy milk", [-112, 173.6], [-112, 179.2], N, { shop: 'lan' }),
  P('tea', '珍珠本舖', 'Bubble tea stall', [-149, 32], [-143.45, 32], E, { stall: 'tea' }),
  P('bun', '福州胡椒餅', 'Pepper bun oven', [-151, 47], [-156.55, 47], W, { stall: 'bun' }),
  P('tofu', '臭豆腐', 'Stinky tofu cart', [-149, 66], [-143.45, 66], E, { stall: 'tofu' }),
  P('ice', '芒果冰', 'Mango ice stall', [-151, 103], [-156.55, 103], W, { stall: 'ice' }),
  P('beef', '阿財牛肉麵', "Ah-Cai's beef noodles", [-149, 119], [-143.45, 119], E, { stall: 'beef' }),
  P('chicken', '大雞排', 'Fried chicken stall', [-151, 135], [-156.55, 135], W, { stall: 'chicken' }),
  P('oyster', '蚵仔煎', 'Oyster omelette griddle', [-149, 151], [-143.45, 151], E, { stall: 'oyster' }),
  P('salon', '美美髮廊', "Mei-Mei's salon", [-71, -42], [-67.2, -42], E, { shop: 'salon' }),
  P('temple', '天后宮', 'Tianhou Temple', [-190, 81.6], [-187, 77], S),
  P('tower', '信義廣場', 'Xinyi Plaza', [242, -9], [242, -14.4], S),
  P('taxi', '捷運橋下', 'Under the MRT', [9.4, 62], [15, 61], E),
  P('ktv', '星夜KTV', 'Starry Night KTV', [-34, -94.6], [-34, -98.8], S, { shop: 'ktv' }),
  P('conv', '全日便利商店', 'All-day convenience store', [103, -130], [107.8, -130], E, { shop: 'conv' }),
  P('pier', '大稻埕碼頭', 'Dadaocheng Wharf', [-364, 40], [-370, 40], W),
  P('hospital', '仁安醫院', "Ren'an Hospital", [50, -172.4], [50, -177.8], S),
  P('claw', '夾到賺到', 'Claw machine arcade', [97, 212], [92.2, 212], W, { shop: 'claw' }),
  P('summit', '象山', 'Elephant Mountain lookout', [436, 88], [436, 82], S),
].map(p => [p.id, p]));

export const STAMPS = [
  { id: 'dihua', x: -230, z: -124, zh: '迪化街', en: 'Dihua Street', fact: 'People here have sold tea, cloth and dried goods since the 1850s. Your family opened its first shop on this street. The door\'s bricked up now.' },
  { id: 'market', x: -150, z: 22, zh: '夜市', en: 'The night market', fact: 'Most of these stalls have sold the same one dish for decades. Every one of them pays a gang to stay open.' },
  { id: 'temple', x: -204, z: 81.5, zh: '天后宮', en: 'Tianhou Temple', fact: 'Mazu is the goddess of the sea. She came over with the first boats from Fujian. Fishermen\'s families still wait here when somebody\'s late coming home.' },
  { id: 'ximen', x: -75, z: -90, zh: '西門町', en: 'Ximending crossing', fact: 'It\'s named for the old west gate of the city, which was torn down in 1905. It\'s always crowded, so it\'s a good place to lose somebody.' },
  { id: 'mrt', x: 7.5, z: 40, zh: '捷運', en: 'The elevated line', fact: 'The first MRT line opened in 1996. The last train leaves around midnight.' },
  { id: 'tower', x: 226, z: -8, zh: '一〇一', en: 'The tower', fact: 'Eight stacked sections, eight floors each, because eight is a lucky number. You can see the whole city from the top.' },
  { id: 'pier', x: -364, z: -30, zh: '碼頭', en: 'The wharf', fact: 'Tea was shipped from here all over the world. Your family brought in other things. The old fish market, where your mother was killed, is right behind you.' },
  { id: 'park', x: 53.5, z: 127, zh: '大安公園', en: 'The park', fact: 'In the daytime people do tai chi here, and kids play. At night there are lamps along the paths, with long dark stretches in between.' },
  { id: 'cats', x: -40, z: 215.5, zh: '貓巷', en: 'Cat lane', fact: 'Nobody owns the cats here, and everybody feeds them. It\'s the one thing on this street the gangs don\'t take a cut of.' },
  { id: 'summit', x: 436, z: 88, zh: '象山', en: 'Elephant Mountain', fact: 'From the city, the ridge looks like an elephant\'s head. Your mother used to bring you up here to watch the sunrise.' },
];
export const nearPlace = (x, z, d = 6) => Object.values(PLACES).some(p => !p.spot === (CITY === 'taipei') && (Math.hypot(p.ring[0] - x, p.ring[1] - z) < d || Math.hypot(p.npc[0] - x, p.npc[1] - z) < d));

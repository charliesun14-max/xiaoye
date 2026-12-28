// Where the streets of each city run. plan.js turns one of these into blocks, lanes, solid walls and a route map.
// All three share one shape, so that traffic, boats and people work the same way: a grid of roads, and a wide river at x below -376.
// Only the compass differs. In Taipei -z is north. In Seoul the river is south of the city, so -x is south and +z is east.
// In Shanghai it's east of the city, so -x is east and +z is north.
//   VR, HR    roads along z and along x: middle, width, names. on: the stretches that exist, if not all of it. shut: stretches without cars. mid: half of what runs down the middle
//   special   blocks that aren't ordinary buildings, 'column,row'. style: which kind of building stands where
//   back      room left free along one side of a block for something that stands in front of the buildings
//   beyond    the city past the edges, only looked at. arcade: which fronts the pavement runs under, if not all. gaps: how far apart the rows of parked scooters are
//             a sixth number means tall towers. clear: room to leave between them, x z radius
//   shops     one shop of one kind at one address, for the story. npc: a point just in front of it
//   lanes     how far from the middle cars drive, if it isn't the usual. truss: its bridge over the creek is the old steel one
//   carve     part of a block given over to a landmark, the rest stays as it is: x0 z0 x1 z1
//   shore     the bank on the other side of the river. bridge: the one that goes there. quayEnd, reach: how far the quay and the river go. landings: gaps in the rail for a ferry
//   sink      ground cut away: a stream or a creek, with its floor. decks: flat things over it or over the river. ramps: the same, but sloping
import { CITY } from './where.js';

const taipei = {
  VR: [
    { c: -330, w: 12, zh: '環河路', en: 'Huanhe Rd' }, { c: -230, w: 12, zh: '迪化街', en: 'Dihua St' },
    { c: -150, w: 14, zh: '饒河街', en: 'Raohe St', shut: [[0, 170]] }, { c: -75, w: 12, zh: '漢中街', en: 'Hanzhong St' },
    { c: 0, w: 26, zh: '復興路', en: 'Fuxing Rd', mid: 5.6, out: 1 }, { c: 100, w: 12, zh: '安和路', en: 'Anhe Rd', trees: 1 },
    { c: 190, w: 20, zh: '基隆路', en: 'Keelung Rd' }, { c: 290, w: 12, zh: '松仁路', en: 'Songren Rd', trees: 1 }],
  HR: [
    { c: -260, w: 12, zh: '民權路', en: 'Minquan Rd' }, { c: -170, w: 12, zh: '民生路', en: 'Minsheng Rd' },
    { c: -90, w: 14, zh: '南京路', en: 'Nanjing Rd', quay: 1 }, { c: 0, w: 24, zh: '忠孝路', en: 'Zhongxiao Rd', quay: 1 },
    { c: 85, w: 12, zh: '仁愛路', en: "Ren'ai Rd", quay: 1, b: 297, trees: 1 }, { c: 170, w: 14, zh: '信義路', en: 'Xinyi Rd' },
    { c: 260, w: 12, zh: '和平路', en: 'Heping Rd' }],
  light: { x0: -620, z0: -610, x1: 580, z1: 300 }, special: { '1,3': 'temple', '6,2': 'tower', '4,4': 'park', '3,3': 'hub' },
  style(c, r) { if (c <= 1) return 'old'; if ((c === 2 || c === 3) && (r === 1 || r === 2)) return 'ximen'; if (c >= 5 && r <= 3) return 'xinyi'; if (r >= 4 && c >= 2) return 'res'; return 'mid'; },
  rims: [[-324, -14, -292, -266, 'S', 'old'], [14, 300, -292, -266, 'S', 'mid'], [-324, -14, 266, 292, 'N', 'res'], [14, 300, 266, 292, 'N', 'res'], [296, 322, -266, 20, 'W', 'xinyi'], [296, 322, 172, 266, 'W', 'res']],
  market: { h: 0, c: -150, a: 14, b: 163 }, hill: { x: 436, z: 88, R: 142, H: 54, from: Math.PI, zh: '象山', en: 'Elephant Mountain' },
  piers: [{ x0: -414, x1: -376, z0: -2, z1: 2 }, { x0: -436, x1: -414, z0: -11, z1: 11, pad: 1 }, { x0: -408, x1: -376, z0: -172, z1: -168 }, { x0: -402, x1: -376, z0: 174, z1: 178 }, { x0: -450, x1: -384, z0: 20, z1: 104, deck: 1 }, { x0: -384, x1: -376, z0: 46.2, z1: 54.2, deck: 2 }, { x0: -384, x1: -376, z0: 88, z1: 93, deck: 2 }, { x0: -440, x1: -384, z0: -152, z1: -62, deck: 1 }, { x0: -384, x1: -376, z0: -116, z1: -108, deck: 2 }, { x0: -384, x1: -376, z0: -70.2, z1: -63.6, deck: 2 }, { x0: -409, x1: -385, z0: 126.4, z1: 145.6, deck: 1 }, { x0: -385, x1: -376, z0: 133.5, z1: 138.5, deck: 2 }, { x0: -434, x1: -384, z0: -256, z1: -213, deck: 1 }, { x0: -384, x1: -376, z0: -218.6, z1: -214.4, deck: 2 }, { x0: -460, x1: -384, z0: 183, z1: 228, deck: 1 }, { x0: -384, x1: -376, z0: 189.5, z1: 194, deck: 2 }],
  pads: [{ id: 'river', x: -425, z: 0, h: Math.PI / 2, k: 'heli', c: '#23262e', name: 'River platform' }, { id: 'pent', x: 121.9, z: 60.8, h: 0, k: 'heli', c: '#8a1f2c', name: 'Ren\'ai Tower' }, { id: 'police', x: 78, z: -276, h: Math.PI, k: 'pheli', c: '#ffffff', name: 'Minquan precinct' }, { id: 'hill', x: 437.5, z: 88, h: -Math.PI / 2, name: 'Elephant Mountain lookout' }],
  beyond: [[-330, -440, 330, -312, 26], [-330, 312, 330, 440, 26], [-760, -330, -590, 330, 24], [-760, -420, -590, -330, 20], [-760, 330, -590, 440, 20], [340, -440, 560, -90, 26], [340, 270, 560, 440, 26], [-330, -560, 330, -450, 34]], open: [[-590, -422, -560, 442]],
  quay: { zh: '大稻埕碼頭', en: 'Dadaocheng Wharf' }, lane: n => [n + '巷', `Lane ${n}`],
  areas: {
    old: { zh: '大稻埕', en: 'Dadaocheng', note: 'the old trading town' }, market: { zh: '夜市', en: 'The night market', note: 'watch the line' },
    ximen: { zh: '西門町', en: 'Ximending', note: 'nobody here is over twenty-five' }, mid: { zh: '中山', en: 'Zhongshan', note: 'offices up top, noodles below' },
    xinyi: { zh: '信義', en: 'Xinyi', note: 'glass, money, and the tower' }, res: { zh: '大安', en: "Da'an", note: 'lanes, balconies, cats' },
    river: { zh: '淡水河', en: 'The river', note: 'everyone ends up here eventually' }, hill: { zh: '象山', en: 'Elephant Mountain', note: 'the whole city, all at once' },
  },
};

// South at the bottom of the river, the hill between the river and the old town, and the stream between Eulji-ro and Jongno, as they really lie
const HILLW = [-110, 290], STREAM = 122, DROP = 5;
const seoul = {
  VR: [
    { c: -640, w: 16, zh: '노량진로', en: 'Noryangjin-ro', far: 1, on: [[-250, 250]] }, { c: -330, w: 12, zh: '강변북로', en: 'Gangbyeonbuk-ro' },
    { c: -230, w: 12, zh: '후암로', en: 'Huam-ro', on: [[-260, -170], [85, 260]] }, { c: -110, w: 20, zh: '퇴계로', en: 'Toegye-ro' },
    { c: -40, w: 12, zh: '마른내로', en: 'Mareunnae-ro' }, { c: 40, w: 22, zh: '을지로', en: 'Eulji-ro' },
    { c: STREAM, w: 36, zh: '청계천로', en: 'Cheonggyecheon-ro', mid: 13, trees: 1 }, { c: 206, w: 26, zh: '종로', en: 'Jongno' },
    { c: 290, w: 14, zh: '율곡로', en: 'Yulgok-ro', trees: 1 }],
  HR: [
    { c: -260, w: 28, zh: '세종대로', en: 'Sejong-daero' }, { c: -170, w: 20, zh: '남대문로', en: 'Namdaemun-ro', a: -640, on: [[-640, 290]] },
    { c: -90, w: 20, zh: '삼일대로', en: 'Samil-daero', on: [HILLW] }, { c: 0, w: 12, zh: '수표로', en: 'Supyo-ro', on: [HILLW] },
    { c: 85, w: 14, zh: '충무로', en: 'Chungmu-ro' }, { c: 170, w: 14, zh: '창경궁로', en: 'Changgyeonggung-ro', quay: 1 },
    { c: 260, w: 20, zh: '동호로', en: 'Dongho-ro' }],
  light: { x0: -720, z0: -610, x1: 340, z1: 310 },
  carve: { '5,4': [51, 108.5, 104, 146.5], '6,4': [140, 108.5, 193, 146.5], '5,3': [51, 34, 95, 52] },
  special: { '1,1': 'hill', '1,2': 'hill', '1,3': 'hill', '2,1': 'hill', '2,2': 'hill', '2,3': 'hill', '2,0': 'gate', '6,4': 'sewoon', '5,4': 'sewoon2', '5,5': 'design' },
  style(c, r) { if (r === 0 && c >= 3) return 'xinyi'; if (c === 3 && r <= 2 || c === 4 && r === 1) return 'ximen'; if (c <= 2) return 'res'; if (c === 7 || r <= 2) return 'mid'; return 'old'; },
  rims: [[-324, -216, -300, -274, 'S', 'res'], [-216, 283, -300, -274, 'S', 'xinyi'], [-324, 283, 270, 296, 'N', 'old'], [297, 323, -150, 270, 'W', 'mid'], [-676, -648, -250, 6, 'E', 'mid'], [-676, -648, 110, 250, 'E', 'old']],
  back: { '7,3': { W: 8.4 } },
  // the fish market and the ironworks stand in yards of their own, off the road on the south bank
  yards: [[30, 104]], fence: [[-712.3, 29.7, -648.3, 29.7], [-712.3, 29.7, -712.3, 84.6], [-712.3, 84.6, -693.4, 84.6], [-693.8, 84.6, -693.8, 103.8]],
  sink: [{ x0: STREAM - 8, x1: STREAM + 8, z0: -238, z1: 244, y: -DROP }],
  decks: [], ramps: [],
  hill: { x: -222, z: -41, R: 108, H: 46, from: 0, rect: [-323.5, -159.5, -120.5, 77.5], up: .14, zh: '남산', en: 'Namsan' },
  piers: [{ x0: -414, x1: -376, z0: -2, z1: 2 }, { x0: -436, x1: -414, z0: -11, z1: 11, pad: 1 }, { x0: -408, x1: -376, z0: 108, z1: 112 }, { x0: -402, x1: -376, z0: 204, z1: 208 }, { x0: -450, x1: -384, z0: 20, z1: 104, deck: 1 }, { x0: -384, x1: -376, z0: 46.2, z1: 54.2, deck: 2 }, { x0: -384, x1: -376, z0: 88, z1: 93, deck: 2 }, { x0: -440, x1: -384, z0: -152, z1: -62, deck: 1 }, { x0: -384, x1: -376, z0: -116, z1: -108, deck: 2 }, { x0: -384, x1: -376, z0: -70.2, z1: -63.6, deck: 2 }, { x0: -409, x1: -385, z0: 126.4, z1: 145.6, deck: 1 }, { x0: -385, x1: -376, z0: 133.5, z1: 138.5, deck: 2 }, { x0: -434, x1: -384, z0: -256, z1: -213, deck: 1 }, { x0: -384, x1: -376, z0: -218.6, z1: -214.4, deck: 2 }, { x0: -460, x1: -384, z0: 216, z1: 261, deck: 1 }, { x0: -384, x1: -376, z0: 222.5, z1: 227, deck: 2 }],
  shore: { x0: -760, x1: -586, z0: -262, z1: 262 }, bridge: { z: -170, w: 20, top: 5.4, a: -376, b: -440, c: -540, d: -604 },
  pads: [{ id: 'river', x: -425, z: 0, h: Math.PI / 2, k: 'heli', c: '#23262e', name: 'River platform' }, { id: 'hill', x: -222, z: -52, h: 0, name: 'Namsan lookout' }],
  shops: [{ id: 'laundry', shop: 'cleaner', npc: [9.9, 40.4] }],
  beyond: [[-330, -450, 330, -322, 26], [-330, 322, 330, 450, 26], [-860, -330, -700, 330, 24], [-740, -430, -600, -290, 22], [-740, 280, -600, 430, 22], [-330, -570, 330, -460, 34], [-330, 460, 330, 560, 34]], open: [[-600, -430, -586, -290], [-600, 280, -586, 430]], arcade: () => false, gaps: 5,
  quay: { zh: '한강공원', en: 'Hangang Park' }, lane: n => [n + '길', `${n}-gil`],
  areas: {
    old: { zh: '을지로', en: 'Euljiro', note: 'metal, lamps and paper, and a letter on every door' }, market: { zh: '포장마차', en: 'The tents', note: '' }, food: { zh: '한강 달빛 야시장', en: 'Han River Moonlight Market', note: 'twenty-two stalls, and the river for a dining room' },
    ximen: { zh: '명동', en: 'Myeong-dong', note: 'all of it lit, all of it for sale' }, mid: { zh: '종로', en: 'Jongno', note: 'cram schools, pawnshops, soup at any hour' },
    xinyi: { zh: '광화문', en: 'Gwanghwamun', note: 'where the money goes to work' }, res: { zh: '후암동', en: 'Huam-dong', note: 'red brick, and stairs everywhere' },
    river: { zh: '한강', en: 'The Han River', note: 'a kilometer wide, and no lights on it' }, hill: { zh: '남산', en: 'Namsan', note: 'you can see everybody from up here' },
    south: { zh: '노량진', en: 'Noryangjin', note: 'fish, and people studying for one exam' },
  },
};

// The Bund faces the river; the Old City is at the south end, the creek at the north, and the warehouses are over the bridge
const CREEK = [298, 356];
const shanghai = {
  VR: [
    { c: -328, w: 16, zh: '中山东一路', en: 'Zhongshan East 1st Road', trees: 1, truss: 1 }, { c: -230, w: 12, zh: '四川中路', en: 'Sichuan Middle Road' },
    { c: -150, w: 12, zh: '江西中路', en: 'Jiangxi Middle Road' }, { c: -75, w: 14, zh: '河南中路', en: 'Henan Middle Road' },
    { c: 6, w: 12, zh: '山东中路', en: 'Shandong Middle Road', trees: 1 }, { c: 100, w: 12, zh: '福建中路', en: 'Fujian Middle Road', trees: 1 },
    { c: 190, w: 14, zh: '浙江中路', en: 'Zhejiang Middle Road' }, { c: 290, w: 20, zh: '西藏中路', en: 'Xizang Middle Road' }],
  HR: [
    { c: -260, w: 20, zh: '复兴东路', en: 'Fuxing East Road' }, { c: -170, w: 12, zh: '方浜中路', en: 'Fangbang Middle Road', quay: 1 },
    { c: -90, w: 14, zh: '金陵东路', en: 'Jinling East Road', quay: 1 }, { c: 0, w: 26, zh: '延安东路', en: "Yan'an East Road", mid: 8, lanes: [7.4, 10.8] },
    { c: 56, w: 12, zh: '福州路', en: 'Fuzhou Road', trees: 1 }, { c: 170, w: 16, zh: '南京东路', en: 'Nanjing East Road', shut: [[-68, 280]] },
    { c: 260, w: 14, zh: '北京东路', en: 'Beijing East Road' }, { c: 368, w: 14, zh: '北苏州路', en: 'North Suzhou Road' }],
  light: { x0: -620, z0: -610, x1: 340, z1: 440 },
  special: { '0,2': 'bund', '0,3': 'bund', '0,4': 'bund', '0,5': 'bund', '5,0': 'lane', '2,1': 'yuyuan', ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(c => [c + ',6', 'creek'])) },
  style(c, r) { if (r >= 6) return 'old'; if (r <= 1) return c >= 5 && r === 1 ? 'res' : 'old'; if (r === 4 && c >= 3 || r === 5 && c >= 3) return 'ximen'; if (c === 6) return 'xinyi'; if (c >= 3 && (r === 2 || r === 3)) return 'res'; return 'mid'; },
  rims: [[-320, 280, -298, -270, 'S', 'old'], [-236, 280, 375, 401, 'N', 'old'], [300, 326, -270, 298, 'W', 'xinyi'], [300, 326, 375, 401, 'W', 'mid']],
  sink: [{ x0: -371, x1: 340, z0: CREEK[0], z1: CREEK[1], y: -2.6, wet: 1 }],
  decks: [], ramps: [],
  market: { h: 1, c: 170, a: -66, b: 278 },
  piers: [{ x0: -414, x1: -376, z0: -2, z1: 2 }, { x0: -436, x1: -414, z0: -11, z1: 11, pad: 1 }, { x0: -408, x1: -376, z0: -206, z1: -202 }, { x0: -402, x1: -376, z0: 118, z1: 122 }, { x0: -450, x1: -384, z0: 20, z1: 104, deck: 1 }, { x0: -384, x1: -376, z0: 46.2, z1: 54.2, deck: 2 }, { x0: -384, x1: -376, z0: 88, z1: 93, deck: 2 }, { x0: -440, x1: -384, z0: -152, z1: -62, deck: 1 }, { x0: -384, x1: -376, z0: -116, z1: -108, deck: 2 }, { x0: -384, x1: -376, z0: -70.2, z1: -63.6, deck: 2 }, { x0: -409, x1: -385, z0: 126.4, z1: 145.6, deck: 1 }, { x0: -385, x1: -376, z0: 133.5, z1: 138.5, deck: 2 }, { x0: -434, x1: -384, z0: -256, z1: -213, deck: 1 }, { x0: -384, x1: -376, z0: -218.6, z1: -214.4, deck: 2 }, { x0: -460, x1: -384, z0: 163, z1: 208, deck: 1 }, { x0: -384, x1: -376, z0: 169.5, z1: 174, deck: 2 }],
  shore: { x0: -842, x1: -590, z0: -168, z1: 220 }, quayEnd: 440, reach: 470, landings: [[401.4, 406.6]], deep: { '0,5': 50 }, carve: { '5,0': [133, -250, 157, -176] },
  pads: [{ id: 'river', x: -425, z: 0, h: Math.PI / 2, k: 'heli', c: '#23262e', name: 'River platform' }],
  shops: [{ id: 'noodle', shop: 'cnnoodle', npc: [162.2, -178.6] }, { id: 'office', shop: 'freight', npc: [-221.6, -62.2] }],
  beyond: [[-320, -450, 330, -322, 26], [-330, 420, 330, 550, 26], [340, -450, 560, 550, 28], [-330, -570, 330, -460, 34], [-698, -420, -652, 430, 23], [-1010, -420, -704, 430, 36, 1]], clear: [[-706, 6, 40], [-768, -78, 34], [-800, -122, 36], [-786, -26, 34]], gone: [[-317, 433]], open: [[-690, -116, -590, 220], [-742, -36, -690, 46], [-842, -168, -736, 4]], arcade: (k, x0, z0, x1, z1) => k === 'S' && Math.abs(z1 + 100.6) < 3 || k === 'N' && Math.abs(z0 + 79.4) < 3, gaps: 1.6,
  quay: { zh: '外滩', en: 'The Bund' }, plaza: { zh: '明珠广场', en: 'Pearl Plaza' }, lane: n => [n + '弄', `Lane ${n}`],
  areas: {
    old: { zh: '老西门', en: 'Laoximen', note: 'half of it bricked up, the other half waiting' }, market: { zh: '南京东路', en: 'Nanjing East Road', note: 'a mile of neon and no cars' }, food: { zh: '南京路美食街', en: 'Nanjing Road Food Street', note: 'eat standing up, and mind the skewers' },
    ximen: { zh: '南京东路', en: 'Nanjing East Road', note: 'a mile of neon and no cars' }, mid: { zh: '外滩', en: 'Behind the Bund', note: 'banks once, offices now' },
    xinyi: { zh: '西藏中路', en: 'Xizang Middle Road', note: 'glass towers and night buses' }, res: { zh: '福州路', en: 'Fuzhou Road', note: 'bookshops, noodles, laundry on poles' },
    river: { zh: '黄浦江', en: 'The Huangpu', note: 'the lights go off at eleven' }, north: { zh: '杨树浦', en: 'Yangshupu', note: 'mills and warehouses, and what goes on in them' }, south: { zh: '浦东', en: 'Pudong', note: 'farmland once, four towers now' },
  },
};
export const MAP = { taipei, seoul, shanghai }[CITY];

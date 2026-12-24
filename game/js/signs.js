// What's written on the walls in Seoul and Shanghai. Shop names are made up; street names are real, in their real order (STORY.md).
//   shops   the same keys as SHOPS in paint.js, instead of its zh
//   tall    the upright signs, in the shape of VSIGN in paint.js: [word, background, ink, font, small line]
//   road    painted on the road: slow, stop, bus, give way to people
//   ads     the big screens and boards: [the big line, the small line]
//   notes   paper on walls and shutters. Most of the old streets are being cleared, and this is how you see it
//   streets [name on the sign, name in Latin letters], west to east and then north to south
import { CITY } from './where.js';

export const SIGNS = {
  seoul: {
    shops: {
      conv: ['24시 편의점', '심야마트 24H'], noodle: ['을지칼국수', '할매손칼국수', '우리분식', '원조국밥'], tea: ['온기찻집', '달빛음료', '보리차방'], breakfast: ['새벽해장국', '콩나물국밥'], pharm: ['새봄약국', '종로큰약국'],
      claw: ['인형뽑기 24H', '뽑기나라'], betel: ['담배', '음료 담배'], salon: ['미소헤어', '정미용실'], moto: ['오토바이수리', '삼일모터스'], hard: ['대성공구', '한일철물', '동아볼트'],
      shutter: ['임대문의', '정밀가공', '선반 밀링'], shutter2: ['폐업', '이전합니다'], cloth: ['옷수선', '동대문의류', '구제옷'], incense: ['불교용품', '제사용품'], herb: ['약초건강원', '제일한약방'],
      hotpot: ['부대찌개', '숯불갈비', '곱창전골'], credit: ['신용금고', '한울은행'], lobby: ['을지빌딩', '중앙타워'], boutique: ['VERA', 'MAISON 13', '맞춤양복'], cafe: ['다방', '골목커피', '커피 한잔'],
      eye: ['밝은안경', '으뜸안경원'], book: ['고시서점', '헌책방', '복사 제본'], ktv: ['노래방', '은하노래연습장'], fruit: ['청과상회', '산지직송과일'], phone: ['중고폰매입', '핸드폰수리 30분'],
      hospital: ['한마음병원'], door: ['고시원', '15-3'], laundry: ['노씨세탁소'], print: ['인쇄', '제본 명함', '청첩장'], fish: ['활어회', '수산'],
    },
    tall: [['치과', '#ffffff', '#0b62b0', 'sans', '3층'], ['전당포', '#f7d417', '#c4161c', 'sans', '금 시계'], ['갈비', '#c4161c', '#fff', 'serif', '24시'], ['PC방', '#101a3c', '#4be3ff', 'sans', '24H'], ['여관', '#7d1230', '#ffd9e2', 'round', '온돌방'], ['고시원', '#1d5c3a', '#fff', 'sans', '월 28만'], ['당구장', '#0b5a3a', '#fff04a', 'sans', '4층'], ['노래방', '#3a0f5e', '#ffe14d', 'round', '지하'], ['한의원', '#5a2c17', '#f2cf7c', 'serif', '침 뜸'], ['인쇄', '#e8641b', '#fff', 'sans', '당일'], ['공업사', '#2a3038', '#e8e2d2', 'sans', '용접'], ['학원', '#1550a8', '#fff', 'sans', '공무원'], ['사우나', '#0c8a8a', '#fff', 'round', '24시'], ['호프', '#d3202a', '#ffe14d', 'round', '생맥주'], ['직업소개소', '#f1ece2', '#1a1a1a', 'sans', '2층'], ['세탁', '#1f3f9a', '#fff', 'sans', '드라이']],
    tel: '02-2255-', small: ['배달', '영업중', '전통', '포장', '3대째', '환영'],
    road: { slow: '천천히', stop: '정지', bus: '버스', school: '어린이보호', people: '보행자 우선' },
    ads: [['오늘도 수고했어요', '심야버스 0시부터'], ['급전 당일대출', '전화 한 통이면 됩니다'], ['공무원 합격', '노량진 1위'], ['새 아파트 분양', '을지로의 내일'], ['따뜻한 한 그릇', '24시간'], ['대리운전', '10분 안에 갑니다']],
    notes: ['철거 예정', '생존권 보장하라', '우리는 여기 산다', '재개발 결사반대', '점포정리', '사람을 찾습니다', '출입금지', '이주 완료'],
    streets: { v: [['세종대로', 'Sejong-daero'], ['남대문로', 'Namdaemun-ro'], ['삼일대로', 'Samil-daero'], ['수표로', 'Supyo-ro'], ['충무로', 'Chungmu-ro'], ['창경궁로', 'Changgyeonggung-ro'], ['동호로', 'Dongho-ro'], ['장충단로', 'Jangchungdan-ro']], h: [['종로', 'Jongno'], ['청계천로', 'Cheonggyecheon-ro'], ['을지로', 'Eulji-ro'], ['마른내로', 'Mareunnae-ro'], ['퇴계로', 'Toegye-ro']] },
    station: [['을지로3가', 'Euljiro 3(sam)-ga'], ['종로3가', 'Jongno 3(sam)-ga'], ['충무로', 'Chungmuro']],
  },
  shanghai: {
    shops: {
      conv: ['24小时便利店', '好邻居便利'], noodle: ['葱油拌面', '阿婆面馆', '老西门馄饨', '兰州拉面'], tea: ['茶饮', '老茶馆', '手作奶茶'], breakfast: ['生煎馒头', '大饼油条'], pharm: ['国泰药房', '夜间药房'],
      claw: ['抓娃娃 24H', '电玩城'], betel: ['烟酒', '烟杂店'], salon: ['理发', '小莉美发'], moto: ['电动车维修', '电瓶更换'], hard: ['五金交电', '老周修车'],
      shutter: ['门面出租', '配钥匙 修锁'], shutter2: ['已搬迁', '停业'], cloth: ['裁缝铺', '旗袍定做', '服装批发'], incense: ['香烛纸品', '寿衣'], herb: ['参茸药材', '中药铺'],
      hotpot: ['火锅', '本帮菜', '羊肉火锅'], credit: ['春江银行', '信用社'], lobby: ['四川中路大楼', '浦江商务楼'], boutique: ['VERA', 'MAISON 13', '钟表行'], cafe: ['弄堂咖啡', '咖啡'],
      eye: ['光明眼镜', '大众眼镜店'], book: ['旧书店', '文具 复印'], ktv: ['金声KTV', '夜明珠KTV'], fruit: ['水果店', '新鲜水果'], phone: ['手机维修', '回收旧手机'],
      hospital: ['仁安医院'], door: ['弄内', '12号'], fish: ['水产', '活鱼现杀'], freight: ['振海货运'],
    },
    tall: [['牙科', '#ffffff', '#0b62b0', 'sans', '诊所'], ['典当', '#f7d417', '#c4161c', 'sans', '黄金回收'], ['旅馆', '#7d1230', '#ffd9e2', 'round', '有空房'], ['网吧', '#101a3c', '#4be3ff', 'sans', '24小时'], ['浴室', '#0c8a8a', '#fff', 'round', '搓背'], ['足浴', '#5a2c17', '#f2cf7c', 'serif', '二楼'], ['饭店', '#c4161c', '#fff', 'serif', '家常菜'], ['棋牌室', '#0b5a3a', '#fff04a', 'sans', '楼上'], ['照相', '#1f3f9a', '#fff', 'sans', '快照'], ['招工', '#e8641b', '#fff', 'sans', '日结'], ['中介', '#1550a8', '#fff', 'sans', '租房'], ['钟表', '#2a3038', '#e8e2d2', 'serif', '修理'], ['推拿', '#1d5c3a', '#fff', 'sans', '正规'], ['生煎', '#d3202a', '#ffe14d', 'round', '现做'], ['搬家', '#f1ece2', '#1a1a1a', 'sans', '随叫随到'], ['修鞋', '#b9b7ad', '#5a3a30', 'sans', '配钥匙']],
    tel: '021-6355-', small: ['老店', '外卖', '营业中', '欢迎', '实惠', '三十年'],
    road: { slow: '慢', stop: '停', bus: '公交', school: '学校', people: '礼让行人' },
    ads: [['外滩夜景', '每晚七点亮灯'], ['诚聘客服', '海外高薪 包机票'], ['新房开盘', '浦江边的家'], ['夜班轮渡', '两元 通宵'], ['快递当日达', '风雨无阻'], ['家的味道', '过年回家']],
    notes: ['拆', '征收工作 请配合', '寻人启事', '还我血汗钱', '此房已封', '高价收购旧家具', '禁止停车', '最后一天'],
    streets: { v: [['西藏中路', 'Xizang Middle Road'], ['浙江中路', 'Zhejiang Middle Road'], ['福建中路', 'Fujian Middle Road'], ['山东中路', 'Shandong Middle Road'], ['河南中路', 'Henan Middle Road'], ['江西中路', 'Jiangxi Middle Road'], ['四川中路', 'Sichuan Middle Road'], ['中山东一路', 'Zhongshan East 1st Road']], h: [['北苏州路', 'North Suzhou Road'], ['北京东路', 'Beijing East Road'], ['南京东路', 'Nanjing East Road'], ['福州路', 'Fuzhou Road'], ['延安东路', "Yan'an East Road"], ['金陵东路', 'Jinling East Road'], ['方浜中路', 'Fangbang Middle Road'], ['复兴东路', 'Fuxing East Road']] },
    station: [['南京东路', 'East Nanjing Road'], ['老西门', 'Laoximen'], ['豫园', 'Yuyuan Garden']],
  },
};
/** this city's, or null in Taipei, where paint.js has its own */
export const HERE = SIGNS[CITY] || null;
/** the name over a shop: signs.js first, paint.js otherwise */
export const shopNames = (key, taipei) => HERE?.shops[key] || taipei;
/** every character the signs and names need, for tools/fonts.sh */
export const letters = c => [...new Set(JSON.stringify(SIGNS[c]).replace(/[\x20-\x7e]/g, ''))].sort().join('');

// Act Six, "Payroll". Shanghai, two nights. The outline and the places are in STORY.md, the new steps in seoul.js. One more here:
//   ['quiet', 1] … ['quiet', 0]     in between, firing a gun sends you back to where it started
//   ['follow', kind, [x, z, heading], where, what to do]    a truck drives from here to there. Stay with it, 15 to 70 m behind
// P: where vehicles wait. SPOTS_SHANGHAI: [x, z, name]. The numbers belong to whoever builds the city.
// A fourth number, 1, means it has to be exactly there. The fifth is how high it is, if it isn't at street level.
// route: the way the blue truck goes from the ferry, along the creek, over it, back along Beijing Road and over the old steel bridge to the warehouse
export const P = { arrive: [62, -251.4, 1.5708], truck: [-300, 373.4, 1.5708], creek: [157, -174.8, -1.5708], dock: [-345, 404, 0], ferry: [-399.2, 404, 3.1416], route: [[-75, 372], [-72, 364], [-72, 264], [-78, 257], [-320, 257], [-325, 264], [-325, 360], [-322, 372]] };
export const SPOTS_SHANGHAI = {
  arrive: [62, -247.6, 'The parking lot'], lane: [145.6, -244.4, 'The last house on the lane'], laneEnd: [145, -175, 'The mouth of the lane'], noodle: [162.2, -177.6, 'The noodle shop'], ferryW: [-354.4, 404, 'The Qinhuangdao Road ferry'], pearl: [-673, 6, 'The Pearl'], plaza: [-756, -44, 'The plaza under the towers'], gate: [-767, -122, 'The Sky Gate'], farwalk: [-604, -62, 'The river walk by the Pearl'], ferryE: [-590, 130, 'The Qichangzhan ferry'],
  creek: [-100, 377.6, 'The warehouses on Suzhou Creek'], whouse: [-312, 380, 'The warehouse on Yangshupu Road'], dock: [-338, 414, 'The loading dock'], bund: [-352, 110, 'The river walk on the Bund'], customs: [-322.4, 82, 'The Customs House'], shiliupu: [-352, -236, 'The old docks at Shiliupu'], renmin: [-20, -246, 'Renmin Road'], office: [-222.6, -62.2, 'The freight company on Sichuan Road'],
};
export const FOLK_SHANGHAI = {
  'Mr. Gu': { hair: '#d4d0c8', shirt: '#4f5a55', sleeve: 1, pants: '#33363a', vest: '#6a5f50', glasses: 1, h: .94 },
  'Luo Jing': { hair: '#191618', shirt: '#2f4a5e', sleeve: 1, pants: '#23262c', vest: '#c65a24', hs: 3, h: .98, grim: 1 },
  'Officer Fang': { hair: '#1c1a1b', shirt: '#6d7278', sleeve: 1, pants: '#24272d', glasses: 1, h: 1.01 },
  'Tao Zhenhai': { hair: '#5b5754', shirt: '#2f3338', sleeve: 1, pants: '#24262a', wide: 1.16, h: 1, grim: 1 },
  'A foreman': { hair: '#201c1a', shirt: '#5a5444', sleeve: 1, pants: '#33342f', cap: '#d8a31c', wide: 1.12, h: 1 },
  'The woman from the noodle shop': { hair: '#3a3432', perm: 1, shirt: '#7a3a3a', pants: '#2c2c30', apron: '#d8d2c4', wide: 1.1, h: .94 },
  'A man with a number on his jacket': { hair: '#1b1817', shirt: '#6c7078', sleeve: 1, pants: '#2f3136', h: .99 },
  'A boy with a school bag': { hair: '#1a1718', shirt: '#2f5a8a', sleeve: 1, pants: '#2a2d33', h: .78, pack: '#8a2a2a' },
};

/** the last house on the lane */
export const lane = {
  t: 'The last house', zh: '最后一户', c: '#ffb36b', cast: ['hai'], pay: 1000,
  call: ['Hai', 'It\'s Hai. Ma said Shanghai, and Ruby\'s just found it in her own files. Every one of those loan contracts was printed on the back of a freight form. "Zhenhai Freight, Sichuan Middle Road." Your mother mailed a parcel to Shanghai too, the same day as the other one. To a Mr. Gu. ...I\'ve never been on a plane. I\'m just telling you now.'],
  do: () => [
    ['city', 'shanghai', 'Shanghai. The sixth night. Fog on the river.'],
    ['scene', 'place:arrive', [['Hai', 'You didn\'t tell me it was going to tilt. ...It\'s fine. I\'m fine. Give me a minute.'], ['Hai', 'I asked a man I used to know about this place. He said, if you fire one shot here, you\'ve got nine minutes. Then it isn\'t police with whistles. It\'s a truck full of men in helmets, and they don\'t shout first.'], ['Hai', 'So we don\'t. Not unless one of us is already dead.']]],
    ['take', 'sedan', P.arrive, 'Get in the car', { c: '#5a4a3a' }],
    ['ride', 'place:laneEnd', 'Drive to Laoximen, in the Old City'],
    ['scene', 'place:laneEnd', [['Hai', 'There must have been sixty families down here. They\'ve bricked up every door. ...One light. At the end.'], ['The woman from the noodle shop', 'You\'re not from the clearance office. They wear better shoes. ...If you\'re going in to see Gu, take him this. Tell him it\'s left over. It isn\'t left over.']]],
    ['scene', 'in:lane', [['Mr. Gu', 'Who is it? If it\'s about the signature, the answer\'s the same as yesterday.'], ['Mr. Gu', '...Come under the light. ...Kuei Yun\'s. Yes. She stood right where you are. She hit her head on that beam. Everybody does.'], ['Mr. Gu', 'I kept Tao Zhenhai\'s books for twenty years. I\'m not going to tell you I didn\'t know. It says "per head" at the top of the column. You can only tell yourself it\'s cattle for so long.']]],
    ['scene', 'here', [['Mr. Gu', 'I made a copy of the payroll. Your mother asked me to, and nobody\'d ever asked me to do anything before. It\'s in there. Behind my wife.'], ['Hai', 'Behind the photo?'], ['Mr. Gu', 'In the wall. I bricked it in. I did it on a Sunday, and I\'m not a builder. It turns out it\'s the wall that holds the stairs up. If you take it out, I haven\'t got a bedroom.'], ['Mr. Gu', 'She died up there. So I\'d like to think about it for a day. I know what that sounds like.']]],
    ['scene', 'here', [['Mr. Gu', 'There go the lights. That\'s them. They do it when I\'ve got the rice on.']]],
    ['shoot', 'place:lane', { now: 1, n: 4, guns: 0, knives: 1, waves: [3] }, 'A foreman', 'Come on, Uncle! Everybody else signed! It\'s twelve degrees out, we\'d all like to go home!'],
    ['ask', 'n:Mr. Gu', 'One of them\'s left a crowbar in the doorway. Mr. Gu\'s picked it up, and he\'s wiping it with a dishcloth.', [
      ['"Come with us. Tonight."', 'gu', 1, [['Mr. Gu', 'Where to? ...No, I\'m asking. I\'m sixty-seven. I\'ve got a rice cooker and a photograph. Where would you put me?']]],
      ['"We\'ll wait until you\'re ready"', 'gu', 2, [['Mr. Gu', 'One day. That\'s all. Then I\'ll hand you the hammer myself. Your mother waited, too. She drank eleven cups of tea.']]],
      ['Fix his fuse', 'gu', 3, [['Mr. Gu', 'Oh. It was only the... Well. Thank you. ...You could have a trade, you know, if you didn\'t do this.']]]]],
    ['scene', 'here', [['Mr. Gu', 'If you want to see where the trucks go, there\'s a girl who pilots the ferry at Qinhuangdao Road. Luo Jing. She does the nights. Tell her I sent you, and don\'t tell her you\'re sorry about her brother.']]],
    ['home', 'lane'],
  ],
  after: ['Hai', 'He\'s got two bowls out. He says it\'s so he doesn\'t have to wash up twice a day. I had the other one.'],
};

/** the ferry that runs all night */
export const ferry = {
  t: 'Two yuan', zh: '两块钱', c: '#ffb36b', cast: ['hai', 'luo'], pay: 900,
  call: ['Luo Jing', 'You\'re the ones Gu called about. It\'s two yuan. Come on foot, stand at the back on the left, and don\'t talk to me while I\'m docking. There\'s a truck that crosses every night at ten past one. I\'ll show you.'],
  do: () => [
    ['scene', 'place:ferryW', [['Luo Jing', 'This one runs twenty-four hours. Cleaners, cooks, people coming off shift. Same faces. So I notice when it isn\'t.'], ['Luo Jing', 'See the blue truck? "Fresh produce." It\'s crossed two hundred times, and I\'ve never once smelled a vegetable.'], ['Luo Jing', 'It rides low going over and high coming back. I started writing down how low. My brother says I should\'ve been a... My brother used to say that.']]],
    ['scene', 'here', [['Hai', 'You don\'t have to come. Tell us which way it turns.'], ['Luo Jing', 'I finish at one. I\'ve sat in this cabin for two years, watching it drive off the ramp. I\'m coming. I\'m not carrying anything, though. I\'ll drive. I\'m a good driver.']]],
    ['quiet', 1],
    ['take', 'van', P.truck, 'Get in Luo Jing\'s van', { c: '#8a8d92' }],
    ['radio', [['Luo Jing', 'Hang back. He stops at every yellow. He\'s careful. You would be, wouldn\'t you, with that in the back.'], ['Luo Jing', 'He signed a contract. My brother. Six months, on a fish farm. He sent a photo of the dormitory. It was a picture off the internet. I found it. It\'s a hotel in Dalian.'], ['Hai', 'How long ago?'], ['Luo Jing', 'Two years in March. I still pay his phone bill.']]],
    ['follow', 'truck', P.truck, 'place:whouse', 'Stay behind the blue truck', P.route],
    ['scene', 'place:whouse', [['Luo Jing', 'That\'s it. It used to be a cotton mill. My grandmother worked there. She lost two fingers in it.'], ['Hai', 'Four on the gate. Cameras on the corners. There\'s washing hanging inside, on the second floor. Forty, fifty shirts.'], ['Hai', 'Nobody hangs up fifty shirts for one night. They\'re living in there.']]],
    ['go', 'here', 'Look through the gap in the gate', 'A yard, two trucks, and a whiteboard with a roster on it. Names down the side, days across the top. Somebody\'s drawn a smiley face beside one of them, for a birthday.'],
    ['scene', 'here', [['Luo Jing', 'I can\'t see his name from here. Can you? It\'d be near the bottom. It\'s "Luo." It\'s the one with the net on top.'], ['Hai', 'It\'s too far, miss. Come on. Come away from the gate.'], ['Luo Jing', 'I know it\'s too far. I just wanted somebody else to look.']]],
    ['quiet', 0],
    ['take', 'van', 0, 'Get back in the van'],
    ['ride', 'place:noodle', 'Drive back to the noodle shop'],
    ['scene', 'in:noodle', [['Officer Fang', 'Don\'t get up. I ordered for you. The pork chop\'s good, the noodles are average. ...Fang. Economic crimes. I\'m not here.'], ['Officer Fang', 'You landed yesterday, two of you, on passports from the same printer. I admired them. I haven\'t told anybody, because then I\'d have to write down why I was looking.'], ['Officer Fang', 'I\'ve had a file on Tao Zhenhai for five years. It\'s this thick, and there\'s nothing in it. He sponsors a school. He\'s had his photo taken with my boss\'s boss. If I go through that gate without paper, I\'m directing traffic in Chongming.'], ['Officer Fang', 'I can\'t help you. I want to be clear about that. But if some paper turned up, I\'d know how to read it.']]],
  ],
  after: ['Luo Jing', 'I looked up what the birthday was. On the board. It\'s the ninth. My brother\'s is in June. I don\'t know why I checked.'],
};

/** the wall that holds the stairs up */
export const payroll = {
  t: 'Load-bearing', zh: '承重墙', c: '#ffb36b', cast: ['hai', 'luo'], pay: 1000,
  call: ['The woman from the noodle shop', 'Are you the two who came to see Gu? You\'d better come. The clearance men were in there all afternoon, with saws. They told him it was a safety inspection. He isn\'t answering, and I can\'t get past the... Just come, please. Come now.'],
  do: () => [
    ['scene', 'in:lane', [['Hai', 'Where\'s the stairs? ...They\'ve taken out the stairs. They\'ve just cut them off.'], ['The woman from the noodle shop', 'He was up there. He was having his nap. They didn\'t even look. He woke up, and he came out in his socks, and he put his foot down where it\'s been for forty years.'], ['Mr. Gu', '...is that them? ...good. Don\'t move me. I heard it go. It doesn\'t hurt, that\'s how I know.']], .9, { pose: { 'Mr. Gu': 'slump' } }],
    ['scene', 'here', [['Mr. Gu', 'It isn\'t holding anything up now. So you may as well. The hammer\'s under the sink.'], ['Hai', 'There\'s an ambulance coming, Mr. Gu.'], ['Mr. Gu', 'You\'re kind. They can\'t get one down the lane, though. They\'ve parked a digger in it. ...I\'d have moved, you know. In the end. I was going to say Thursday.'], ['Mr. Gu', 'Turn her round, would you? The photo. She doesn\'t like a mess.']]],
    ['go', 'here', 'Break the wall', 'One course of bricks, badly laid. Behind it there\'s a cookie tin wrapped in a raincoat. In the tin there are eleven school notebooks, ruled by hand, and every line\'s in the same small writing. When you turn round to tell him, Hai\'s already taken off his jacket and put it over him.'],
    ['scene', 'here', [['Hai', 'He was still holding the banister. A piece of it. ...I\'ve seen a lot of people killed. I\'ve never seen it done with a saw and a form.'], ['Luo Jing', 'It\'s by name. It goes by name. Give me the last one. Give me the last one, please.'], ['Luo Jing', '"Luo Wei. Three months\' wages, less food, less bed." And then it says, "Balance held against return of remains." ...What does that mean? No. I know what it means. I can read.']]],
    ['ask', 'n:Luo Jing', 'She\'s got her finger on the line, and she isn\'t moving it.', [
      ['Say nothing', 'luoB', 1, [['Luo Jing', 'It\'s dated. It\'s the same week I got the photo. ...I\'ve been paying his phone bill. I leave him messages.']]],
      ['"Who signed for it?"', 'luoB', 2, [['Luo Jing', '"Tao." It\'s just "Tao." He didn\'t even press hard.']]],
      ['Close the notebook', 'luoB', 3, [['Luo Jing', 'Don\'t. Don\'t close it. That\'s all there is. That\'s the only place he is.']]]]],
    ['scene', 'here', [['Hai', 'Miss Luo. Miss. Get behind the wall. There\'s men in the lane, and those aren\'t crowbars.']]],
    ['shoot', 'place:lane', { now: 1, n: 4, guns: 4, waves: [3], heavy: 1 }, 'Tao\'s man', 'We just want the notebooks! The old man fell, all right? He fell! Nobody touched him!'],
    ['scene', 'here', [['Hai', 'That\'s it. That\'s the nine minutes started. Leave the guns. In the drain. LEAVE them.'], ['Luo Jing', 'My van\'s on the corner. If we\'re over the creek before they close the bridges, we\'re just three people in a van.']]],
    ['take', 'van', P.creek, 'Get in Luo Jing\'s van', { c: '#8a8d92', heat: 3 }],
    ['ride', 'place:creek', 'Get across Suzhou Creek before they close the bridges', { sec: 125, late: 'They\'ve closed Waibaidu Bridge. They\'ve closed all of them. Try again, and don\'t stop for the lights.' }],
    ['lose'],
    ['scene', 'here', [['Hai', 'I left my jacket on him. My name\'s in the collar. ...It\'s fine. It\'s not the kind of name that\'s written down anywhere.'], ['Luo Jing', 'The noodle lady\'s going to sit with him. She texted. She says she\'s put the light on.']]],
  ],
  after: ['The woman from the noodle shop', 'They came for him at six. I told them I was his sister. Somebody had to sign, and I wasn\'t going to let it be the clearance office.'],
};

/** Yangshupu Road, on a clock */
export const minutes = {
  t: 'Nine minutes', zh: '九分钟', c: '#ffb36b', cast: ['hai', 'luo'], pay: 1100,
  call: ['Luo Jing', 'I\'ve timed it. I drove it twice, with a stopwatch. The special unit\'s on Pingliang Road. From the first shot to the gate is nine minutes, eight if the lights are with them. The ferry\'s four minutes from the loading dock. I\'ve swapped shifts. I\'ll have the boat there with the ramp down and the lights off. I can take sixty people. I\'ve counted the life jackets.'],
  do: () => [
    ['scene', 'place:whouse', [['Hai', 'Four on the gate, six inside, two of them asleep. The ones who live there are on the second floor. There\'s one key, and it\'s on the foreman.'], ['Hai', 'After the first shot I\'m going to call out the minutes. I won\'t say anything else. If I say one, you drop whatever you\'re doing, and you walk.']]],
    ['clock', 540, 'Nine minutes. You can hear the trucks on Yangshupu Road, and nobody\'s going to ask which side you were on. Go again, from the gate.'],
    ['shoot', 'place:whouse', { now: 1, n: 4, guns: 4, waves: [3], heavy: 1 }, 'A man on the gate', 'Is that... Did somebody just... Get the lights! GET THE LIGHTS!'],
    ['radio', [['Hai', 'Eight.']]],
    ['push', 'place:dock', { n: 4, guns: 4, waves: [3, 3] }, 'The foreman', 'Get them back from the windows! Get them all away from the windows!'],
    ['go', 'last', 'Take the key off him', 'It\'s on a chain with a bottle opener. His lunch is on the desk, half eaten, with a clean spoon laid ready beside it.'],
    ['scene', 'here', [['Hai', 'Five. ...Up here! It\'s open! Come on, come on, never mind the bags!'], ['A man with a number on his jacket', 'Are you the night shift?'], ['Hai', 'You\'re going home. Down the ramp, to the water. Hold on to the one in front.'], ['A man with a number on his jacket', 'I\'ve got wages owing. I\'ve got two months owing. If I leave, they won\'t... No. No, all right. All right. I\'m coming.']], .2],
    ['shoot', 'place:dock', { now: 1, n: 5, guns: 5, waves: [3], heavy: 1 }, 'Tao\'s man', 'They\'re taking the whole floor! That\'s four million in contracts! Stop them!'],
    ['scene', 'here', [['Hai', 'Two. Is that everybody?'], ['A man with a number on his jacket', 'Old Bai won\'t come down. He says it\'s a test. They did that once. They left the door open, and they beat everybody who went through it.'], ['Hai', '...Give me one minute. Don\'t argue. You\'ve got one minute, so I\'ve got one minute.']], .2],
    ['take', 'ferry', P.ferry, 'Get on the ferry', { c: '#d8dcd6' }],
    ['clock', 0],
    ['radio', [['Luo Jing', 'Ramp\'s up. Is he on? Is Hai on? Somebody look at the back!'], ['Hai', 'I\'m on. I\'ve got him. He bit me. ...Go, girl. Go.'], ['Luo Jing', 'Fifty-eight. Fifty-nine with him. Sit down, everybody. Please sit down. In the middle, not all on one side.']]],
    ['ride', 'place:ferryE', 'Take them across the river', { r: 27 }],
    ['scene', 'here', [['A man with a number on his jacket', 'What day is it? ...No, the date. ...My daughter\'s seven. She was five.'], ['Luo Jing', 'My cousin\'s got a bus. She drives the early shift. She\'s going to drive it the wrong way today.'], ['Hai', 'Sit down for a second, kid. Over here. You\'re walking on a broken foot. ...You didn\'t notice? No. You don\'t, until it\'s quiet.']]],
  ],
  after: ['Officer Fang', 'I understand there was a gas leak on Yangshupu Road. I went to look, since I was passing. There\'s a room up there with fifty-nine beds, and a roster on the wall. I took a photograph. I\'m allowed to photograph a gas leak.'],
};

/** the Bund, before it's light */
export const clock = {
  t: 'The Customs House', zh: '海关大楼', c: '#ffb36b', cast: ['hai', 'luo'], pay: 1200,
  call: ['Tao Zhenhai', 'This is Tao. You\'ve cost me a building, so I\'m not going to be polite. I\'ve still got something you want. The notebooks only say who got paid. They don\'t say what for. I kept the letters. Come to the Bund, across from the Customs House, before six. After six it fills up with old people exercising, and I don\'t like an audience.'],
  do: () => [
    ['scene', 'place:bund', [['Tao Zhenhai', 'That\'s where I started. Over there, Shiliupu. I was fifteen. A hundred kilos on your neck, up a plank, forty times a day. If you fell in, they docked you for the sack.'], ['Tao Zhenhai', 'Nobody ever gave me a bed. I give them a bed. I give them a phone card at New Year. You think they\'d eat, back where they come from? I\'m not ashamed of it.'], ['Luo Jing', 'Luo Wei. You signed for him. What happened to him?'], ['Tao Zhenhai', '...Which one was he? I\'m not being funny. There\'s a lot of names.']]],
    ['scene', 'here', [['Tao Zhenhai', 'All right. Business. Kuei Yun\'s kid. I\'ve got one letter here, from Taipei. Your side of the water. An inspector. He\'s been on my books four times, and he only ever wrote once, to say the bank had spelled his name wrong.'], ['Tao Zhenhai', '"Gao." That\'s him. First payment, the sixth of November, six years ago. When was it that she died?'], ['Hai', 'The fourteenth.'], ['Tao Zhenhai', 'There you are, then. That\'s what it was for. ...I want the notebooks. All eleven. You get the letter, and I get on a boat, and I\'m an old man, and you never hear of me again.']]],
    ['ask', 'hai', 'The clock on the Customs House says eleven minutes to six. Behind you, somebody\'s put a radio down on the wall, and an old couple has started to dance.', [
      ['Give him the notebooks. Keep the photographs Luo took of every page', 'tao', 1, [['Tao Zhenhai', 'Good. That\'s grown up. ...What are you smiling at, girl?'], ['Luo Jing', 'I\'ve got a good phone.']]],
      ['"No."', 'tao', 2, [['Tao Zhenhai', '"No." Just like that. Your mother said it the same way. I thought she was bargaining. ...All right. All right, then. Take it off them.']]],
      ['Take the letter out of his hand', 'tao', 3, [['Tao Zhenhai', 'You little... I\'m sixty-one! You don\'t snatch from a man of sixty-one! ...Get it back off them! What do I pay you for?']]]]],
    ['shoot', 'place:bund', { now: 1, n: 4, guns: 4, waves: [3], heavy: 1 }, 'Tao\'s man', 'Mr. Tao, there\'s people here! There\'s old people here! ...Do it anyway?'],
    ['hunt', 'Tao Zhenhai', 10, 2, 'Tao\'s driver', 'The docks! Go to the docks! The boat\'s waiting!', { by: 'car' }],
    ['scene', 'place:shiliupu', [['Tao Zhenhai', 'There\'s no boat. ...There\'s always been a boat. I paid for that boat.'], ['Officer Fang', 'It\'s been held for inspection, Mr. Tao. A life jacket was the wrong color. Good morning. My name\'s Fang. I\'ve been trying to get an appointment with you for five years.'], ['Officer Fang', 'I should say that I don\'t have any paper. So unless some turns up in the next minute or so, I\'ll have to wish you a safe trip.']]],
    ['ask', 'n:Officer Fang', 'He\'s holding out a plastic evidence bag, open, and he\'s looking politely at the river.', [
      ['Put in all eleven notebooks, and Gao\'s letter', 'fang', 1, [['Officer Fang', '"Gao." That\'s not my jurisdiction. ...I\'ll make a copy, and lose the original in your direction. You\'ll want it at home.']]],
      ['Put in the notebooks. Keep the letter', 'fang', 2, [['Officer Fang', 'There\'s a page reference to a letter here. I can\'t see a letter. I expect it was never sent.']]],
      ['Let Luo Jing do it', 'fang', 3, [['Luo Jing', 'Page forty. That\'s my brother. Luo Wei. You have to say all of them when you read it out. Not a number. You have to say them.'], ['Officer Fang', '...I will. It\'ll take most of a morning. I will.']]]]],
    ['scene', 'here', [['Luo Jing', 'He was looking at me the whole time they put him in the car. Trying to remember. ...He really couldn\'t.'], ['Luo Jing', 'I\'m on again at eleven tonight. I ought to sleep. ...Go home, will you? Somebody ought to.'], ['Hai', 'There was a line in the last notebook. Every month for six years, the same amount, and no name. Just a nine. ...That one\'s ours. That one\'s somebody at home.']]],
    ['city', 'taipei', 'Taipei. The eighth night. Nobody comes to meet you.'],
  ],
  after: ['Luo Jing', 'I canceled his phone. The girl asked me if there was anything they could do to make him stay. I said no. She said, "Is there anything else I can help you with today?"'],
};

export const CREW_SHANGHAI = {
  luo: { name: 'Luo Jing', zh: '罗静', gun: null, helmet: '#c65a24', paint: '#6d7278', look: FOLK_SHANGHAI['Luo Jing'], what: 'She pilots the night ferry',
    hi: ['What?', 'If it\'s about the van, the second gear sticks.', 'I\'m awake. I\'m always awake at this time.'], idle: ['I\'ve crossed that river nineteen thousand times. I worked it out once. I shouldn\'t have.', 'High tide\'s at four. Not that you asked.', 'I\'m not used to things that don\'t move.'], yes: 'Go on, then.', stay: 'I\'ll keep the engine running.' },
};
export const TALK_SHANGHAI = {
  luo: [
    { ask: '"Do you like it, on the ferry?"', say: ['It goes there, and then it comes back. I like that. There\'s nowhere to go wrong.', 'There\'s a man who rides over and back all night when it\'s cold. I let him. It\'s two yuan.'] },
    { ask: '"What\'s your brother like?"', say: ['He\'s useless. He once put diesel in a moped. He sings all the time, and he doesn\'t know any of the words.', 'He said six months, and then he\'d pay for me to do my captain\'s license. I told him not to. I didn\'t tell him very hard.'] },
    { ask: '"Why won\'t you carry a gun?"', say: ['Because I\'d use it. I\'ve thought about it every night for two years, in quite a lot of detail.', 'Let me drive.'] },
    { ask: '"Is there anyone at home?"', say: ['My mother. She thinks he\'s on a ship, and there\'s no signal. I thought of that. I was pleased with it.', 'It\'s been two years. She\'s not stupid. She just hasn\'t asked me yet.'] },
  ],
  hai: [
    { ask: '"How\'s the city?"', say: ['Big. Quiet. I keep thinking everybody\'s waiting for something.', 'I had a dumpling this morning that burned the roof of my mouth off. It was the best thing I\'ve eaten in a year.'] },
    { ask: '"You were kind to Mr. Gu."', say: ['He had one bed, one chair and one cup, and he gave me the cup.', 'I\'ve worked for rich men all my life. I don\'t think one of them ever noticed I was standing.'] },
  ],
};
export const BANTER_SHANGHAI = {
  luo: ['Keep to the right. Scooters come up here without lights, and they won\'t ring.', 'That tower\'s sinking. They all are, a bit. A centimeter a year.', 'I went to school down there. It\'s a parking garage.', { t: 'They turn the lights off at eleven to save power. That\'s when it\'s nice.', re: ['hai', 'It is nice.'] }, 'My grandmother used to say you could tell the time by the smell of the river. She was right. That\'s four o\'clock.', 'Those arches are for the rain. You can walk all the way to the ferry and not get wet. ...They\'re empty now. It was all wool shops.', 'I don\'t come over to this side much.', 'Two cars back. It\'s the same Santana. It\'s been there since the bridge.'],
  hai: ['A camera on every pole. Look tired. Tired people are invisible.', 'I like the trees. Somebody planted all these so that people could walk in the shade.', { t: 'My daughter\'d like it here. She likes old buildings.', re: ['luo', 'Bring her in October. It smells of osmanthus.'] }, 'I keep going to stand on your left. That\'s where I stood for your mother.', 'Look at that skyline. All that money, and there\'s an old man living with no stairs.'],
};
export const WON_SHANGHAI = { luo: ['Is it over? I had my eyes shut. I\'m not going to pretend I didn\'t.', 'I can still hear it. Is that normal?', 'We need to go. Now, please. We need to go.'], hai: ['Leave the guns. In the drain. We were never here.', 'That\'s it. Start walking. Don\'t run, whatever you hear.', 'Don\'t look at their faces. Look at the exits.'] };
export const DOWN_SHANGHAI = { luo: ['Something hit me. Something\'s hit me. Is it bad? Don\'t tell me.', 'I can\'t get up. My leg\'s not doing it.'] };
export const UP_SHANGHAI = { luo: ['All right. All right. I\'m up. Don\'t let go yet.', 'It\'s just my hand. I steer with the other one.'] };
export const AMBUSH_SHANGHAI = { luo: ['There\'s four men by the bikes, and none of them\'s got a bike.', 'That\'s Tao\'s truck. That\'s the blue truck!'], hai: ['Down that lane. Now. Don\'t look round.', 'They\'re carrying. God help us. Get off the street.'] };
export const ROAD_SHANGHAI = { luo: ['Don\'t go up on the highway, they\'ll box us in. Stay under it.', 'Left! There\'s a gap by the wet market! LEFT!'], hai: ['They\'re behind us. Two cars. Don\'t shoot unless you have to.', 'Keep your speed. We\'re just tourists. We\'re tourists.'] };
export const INTRO_SHANGHAI = { luo: ['Luo Jing. I work on the ferry. I\'d shake hands, but I\'ve got grease on them.', 'I\'ll drive. I know every light between here and the river. And if I say get down, it\'s because I\'ve seen something, not because I\'m scared. I\'m scared the whole time.'] };
export const TAUNT_SHANGHAI = ['Not here! There\'s cameras! ...Oh, forget it!', 'Boss said quietly!', 'You know what you\'ve done? You know how long we\'ve got?', 'Hit them with something! Don\'t shoot, HIT them!', 'I\'ve got a kid in school here! Put that down!'];

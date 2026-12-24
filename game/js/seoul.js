// Act Three, "Borrowed money". Seoul, two nights. The outline and the places are in STORY.md.
// How steps are written: missions.js and acts1.js. New here:
//   ['city', which, line]                       travel. A dark screen, the line, and then you're there
//   ['push', where, {n, guns, waves}, who, taunt]   fight your way to a place. They keep coming until you get there. For shooting on the move
//   {knives: 1} in a shoot                      men with knives and bats. Nobody has a gun
//   ['clock', seconds, late], ['clock', 0]      one clock over several steps, and its end
//   in:laundry                                  the room that belongs to a place, not the street outside (steps.js)
//   { pose: { name: movement } } last in a scene   somebody who isn't standing up
// P: where vehicles wait, [x, z, heading]. SPOTS_SEOUL: [x, z, name]. The numbers belong to whoever builds the city.
// A fourth number, 1, means it has to be exactly there. The fifth is how high it is, if it isn't at street level.
export const P = { arrive: [-103.4, -205, 0], call: [-646.6, -131, 0], cold: [-646.4, 36, 0], mapo: [-474, -165.4, -1.5708] };
export const SPOTS_SEOUL = {
  arrive: [-98.6, -211, 'The parking lot'], laundry: [9.9, 39.4, 'Noh\'s dry cleaner\'s'], sewoon: [57, 127.5, 'Sewoon Sangga'], callout: [-649.8, -141, 'The office block in Yeongdeungpo'], lathe: [64.4, 43.6, 'Master Yang\'s workshop'],
  walk: [86, 140.3, 'The Sewoon walkway', 0, 7.2], fishmkt: [-662, 57, 'Noryangjin fish market'], pocha: [217.4, 42, 'The tents on Jongno 3-ga'], mapo: [-490, -161.3, 'The middle of Mapo Bridge', 0, 5.4], bank: [-598, -146, 'The riverbank under the bridge'], stream: [117, 52, 'The path by the stream', 0, -5], nogari: [-72, 38, 'Nogari Alley'], print: [4, -43, 'The printing alley'], mullae: [-650.5, 94, 'The ironworks in Mullae'],
};
export const FOLK_SEOUL = {
  'Noh Mi-kyung': { hair: '#4a4543', bun: 1, shirt: '#3b4149', sleeve: 1, pants: '#24262b', vest: '#5d5a52', h: .95, glasses: 1, grim: 1 },
  'Detective Baek': { hair: '#1d1a1b', shirt: '#4b4a46', sleeve: 1, pants: '#26282d', vest: '#33352f', h: 1.02, wide: 1.04, grim: 1 },
  'Choi Eun-bi': { hair: '#1a1719', long: 1, shirt: '#8d8f96', sleeve: 1, pants: '#2a2d36', h: .93 },
  'Master Yang': { hair: '#cfcac2', shirt: '#4c5a68', sleeve: 1, pants: '#33373d', apron: '#3a3a36', glasses: 1, h: .92 },
  'A man in a print apron': { hair: '#3a3532', shirt: '#6a6f76', pants: '#2b2d32', apron: '#28425a', glasses: 1, h: .97 },
  'Manager Kwon': { hair: '#17151a', shirt: '#15161a', sleeve: 1, pants: '#17181c', h: 1.02 },
  'Ma Tae-sik': { hair: '#2b2726', shirt: '#d9d4c8', sleeve: 1, vest: '#4a4a52', pants: '#2a2c33', glasses: 1, wide: 1.08, h: .99 },
  'A woman with a clipboard': { hair: '#2a2422', bun: 1, shirt: '#2f5a86', sleeve: 1, pants: '#22252b', cap: '#d8dce0', h: .95 },
  'A man under a blanket': { hair: '#1b1918', shirt: '#8f8a80', sleeve: 1, wide: 1.12, pants: '#2f3138', h: .98 },
};

/** the first of them: a call from Taipei, a plane, and a shop that closes at nine */
export const laundry = {
  t: 'Cash only', zh: '현금만', c: '#6fb7ff', cast: ['swallow'], pay: 700,
  call: ['Swallow', 'I went back up to that roof with a flashlight. Every mattress up there still had a freight sticker on it, and they all say the same thing. Incheon. That\'s where Pan sends them. Ms. Quill\'s got two passports ready and we\'re on the one o\'clock flight. Bring a coat.'],
  do: () => [
    ['city', 'seoul', 'Seoul. The third night. Four degrees, and raining.'],
    ['scene', 'place:arrive', [['Swallow', 'The car\'s rented to a name I\'ve only used once. Leave your gun in the locker with mine. I mean it.'], ['Swallow', 'It isn\'t like home here. Nobody has them. If a cop finds one on us, we\'re on the morning news.'], ['Swallow', 'Your mother mailed a parcel to this address nine days before she died. Ms. Quill kept the receipt. It\'s a dry cleaner\'s. That\'s all I know.']]],
    ['take', 'sedan', P.arrive, 'Get in the car', { c: '#3c4046' }],
    ['radio', [['Swallow', 'It\'s Eulji-ro. Metal shops, mostly. They\'re knocking it all down, so half of it\'s empty.'], ['Swallow', 'You haven\'t slept since the fish market. ...I\'m not nagging. I need to know if you\'re going to fall asleep at the wheel.']]],
    ['ride', 'place:laundry', 'Drive to the dry cleaner\'s on Eulji-ro 15-gil'],
    ['scene', 'in:laundry', [['Noh Mi-kyung', 'We close at nine. If it\'s a suit, come back Thursday.'], ['Swallow', 'You speak Mandarin.'], ['Noh Mi-kyung', 'I worked in Taipei once, for a week and a half. Stand on the other side of me. I can\'t hear out of that ear.'], ['Noh Mi-kyung', '...Take your hood off. Go on. ...Well. I wondered which of you it would be. I thought it\'d be somebody with a gun.']]],
    ['scene', 'here', [['A man in a print apron', 'Ms. Noh! Ms. Noh, they\'re here again, they\'re in my shop. I\'ve only got half of it. I told them Friday!'], ['Noh Mi-kyung', 'He borrowed two million won for a paper cutter. He\'s paid back nine. Now they want the cutter.'], ['Noh Mi-kyung', 'I don\'t get involved. I\'ve been not getting involved for six years. ...You two do what you like.']]],
    ['shoot', 'place:laundry', { n: 3, guns: 0, knives: 1, waves: [3] }, 'A collector', 'Shop\'s closed. We\'re doing inventory. Walk on, or you\'re on the list too.'],
    ['scene', 'in:laundry', [['Noh Mi-kyung', 'When that one dropped the knife, you kicked it away before you hit him again. Nobody does that in a street fight. Somebody taught you to.'], ['Noh Mi-kyung', 'I\'m not asking. Give me the jacket. Cold water first, then the solvent. If you use hot, the blood stays in for good.'], ['Swallow', 'You know a lot about blood, for a dry cleaner.'], ['Noh Mi-kyung', 'It\'s an old neighborhood.']]],
    ['ask', 'n:Noh Mi-kyung', 'There\'s a parcel on the shelf behind her, between two boxes of hangers. Taiwanese stamps. It\'s never been opened.', [
      ['"My mother sent you that."', 'parcel', 1, [['Noh Mi-kyung', 'I know who sent it. I dust it every Sunday.'], ['Noh Mi-kyung', 'I\'m going to open it tonight, by myself. Then I\'ll tell you what\'s in it. That\'s the best I can do.']]],
      ['"How did you know her?"', 'parcel', 2, [['Noh Mi-kyung', 'She bought me lunch. ...That\'s all I\'m going to say about it standing up.']]],
      ['Reach for it', 'parcel', 3, [['Noh Mi-kyung', 'Don\'t. ...I\'m fifty-four and I\'ve got a bad hip, and I\'d still get there first. Leave it.']]]]],
    ['scene', 'here', [['Noh Mi-kyung', 'You need somewhere to sleep that doesn\'t want to see a passport. My sister\'s old room\'s in the Sewoon building, third floor, right off the walkway. There\'s a heater. It smells of solder.'], ['Noh Mi-kyung', 'Those boys work for Mirinae Credit. They\'ll go back and say two foreigners broke somebody\'s wrist. So don\'t stand by the window.']]],
    ['home', 'sewoon'],
  ],
  after: ['Swallow', 'There are eleven locks on her back door. I counted. All on the inside.'],
};

/** the call room */
export const caller = {
  t: 'Two weeks', zh: '2주', c: '#6fb7ff', cast: ['swallow', 'noh'], pay: 800,
  call: ['Noh Mi-kyung', 'I opened it. It\'s one sheet of paper with one line on it. "Yang, Ipjeong-dong. He writes everything down." I\'ve known Yang for thirty years. He won\'t talk to you, because Mirinae\'s got his granddaughter answering phones in Yeongdeungpo. So we get her first. Come and pick me up. I don\'t drive anymore.'],
  do: () => [
    ['scene', 'place:callout', [['Noh Mi-kyung', 'Sixth floor. Eleven kids on headsets, twelve-hour shifts. The door locks from the outside. The man with the key goes down to smoke at ten to eleven, and that\'s him, by the vending machine.'], ['Swallow', 'What do they do up there?'], ['Noh Mi-kyung', 'They call people who are late. Their mothers. Their kids\' schools. They all borrowed money themselves. That\'s how they got the job.']]],
    ['shoot', 'place:callout', { n: 3, guns: 0, knives: 1 }, 'The man with the key', 'Hey. Hey! That elevator\'s for staff!'],
    ['go', 'last', 'Take the key', 'It\'s on a lanyard from an insurance company. There\'s a gym card on it too, and a photo of a dog.'],
    ['shoot', 'callroom:hall', { n: 4, guns: 0, knives: 1, waves: [2] }, 'A supervisor', 'Who let you up here? Get on the phone to Kwon. Tell him somebody\'s up here!'],
    ['scene', 'callroom:room', [['Choi Eun-bi', '...yes, ma\'am, I understand he\'s sick. The payment\'s still due by midnight. If it isn\'t in, we\'ll have to call your daughter\'s school again. ...Please don\'t cry. Please, ma\'am. They can hear if you cry.'], ['Noh Mi-kyung', 'Eun-bi. Take the headset off.'], ['Choi Eun-bi', 'I can\'t. I\'ve got four minutes left on this one, and they time it. ...Auntie Noh? What happened to your sleeve?'], ['Choi Eun-bi', 'I borrowed three hundred thousand won. It was my phone bill. Two weeks, they said. That was in March.']]],
    ['ask', 'n:Choi Eun-bi', 'Ten other people have stopped talking. The phones on the empty desks keep ringing.', [
      ['Prop the door open, and tell them all to go', 'calls', 1, [['Choi Eun-bi', 'They won\'t. They\'ve got pictures of all of us, holding the contract. They\'ve got my mom\'s number. ...Go on! Go! What are you waiting for? He\'s bleeding, he can\'t stop you!']]],
      ['Take the computer with the photos on it', 'calls', 2, [['Swallow', 'It\'s the gray one, with the fan taped on. I\'ve got it. Somebody get the door.'], ['Choi Eun-bi', 'That\'s everybody. That\'s four thousand people. You\'re just going to carry it down the stairs?']]],
      ['Answer the phone that\'s ringing', 'calls', 3, [['A voice on the phone', 'Please. I\'ve got it, I\'ve got all of it, I sold the car. Please don\'t call his school.'], ['Choi Eun-bi', '...Tell her it\'s paid. Just say it. Say, "Your account is closed." ...God. She said thank you. Why did she say thank you?']]]]],
    ['take', 'sedan', P.call, 'Get back in the car', { c: '#3c4046', pax: 'Choi Eun-bi' }],
    ['chase', 5, 'Kwon\'s driver', 'She\'s got nine million on her account! Get her out of that car!', { by: 'car' }],
    ['radio', [['Choi Eun-bi', 'My grandpa thinks I work at a bank. I told him it was a bank.'], ['Noh Mi-kyung', 'He knows, sweetheart. He\'s known since April. Why do you think he\'s been doing what they say?']]],
    ['ride', 'place:sewoon', 'Get her across the river to Sewoon Sangga'],
    ['scene', 'place:sewoon', [['Detective Baek', 'Evening. Don\'t get up. ...One of you dropped a glove in the elevator. I thought you\'d want it back.'], ['Detective Baek', 'Baek, Yeongdeungpo station, violent crimes. There\'s a camera in that elevator. I watched it twice, and then I put my coffee down on the recorder. I\'m very clumsy.'], ['Noh Mi-kyung', 'Your car\'s been outside that building every night for a month, Detective. You never went in.'], ['Detective Baek', '...No. I never did. ...Kwon\'s asking around for guns. In twenty years I\'ve worked one shooting, and that was a farmer. If he finds some, I can\'t spill coffee on that.']]],
  ],
  after: ['Choi Eun-bi', 'I called my mom. She said some man phones her every day at lunch and breathes. It didn\'t ring today. We just sat there on the phone and waited for it not to ring.'],
};

/** the order book */
export const lathe = {
  t: 'Fifteen-gil', zh: '을지로15길', c: '#6fb7ff', cast: ['swallow', 'noh'], pay: 900,
  call: ['Noh Mi-kyung', 'Yang\'s seen the girl. He cried for about a minute, and then he told her she was too thin. He says come tonight, and come the back way. They cut the power to that block at six, but he\'s got a generator. You\'ll hear it.'],
  do: () => [
    ['scene', 'in:lathe', [['Master Yang', 'Mind the step. Mind the cable. ...Forty-four years I\'ve been in this room. They\'re pulling it down on the twentieth. They sent me a calendar.'], ['Master Yang', 'I make valves. Everybody here makes valves. But there\'s no money in valves, so if a man brought me something in a towel, I\'d fix it, and I wouldn\'t ask. I\'m not proud of it. I\'m not going to tell you I lost sleep.'], ['Noh Mi-kyung', 'He did mine. For eighteen years. He does good work.']]],
    ['go', 'here', 'Open the order book', 'Gray cloth covers, black at the edges from his thumbs. Date, item, what was wrong, what he did, what they paid. Six years ago, in October: "Six pistols, police pattern, Taipei. Numbers to be removed." Under it, in pencil, are the six numbers. He wrote them down first.'],
    ['scene', 'here', [['Master Yang', 'My father told me, you write it down before you touch it. Then if it comes back, you know what it was.'], ['Master Yang', 'There was paper in the box with them. Somebody\'d been lazy and used it for packing. It says those six were melted down. It\'s stamped. There\'s a signature. I kept it, because it was a nice clean sheet, and I had a drawing on the back.'], ['Swallow', 'It\'s signed "Gao, Inspector." ...You\'re very quiet.']]],
    ['ask', 'swallow', 'You know the signature. It\'s on your own transfer papers.', [
      ['"I know him."', 'gaoS', 1, [['Swallow', 'I figured. ...One of those six killed her, didn\'t it? He signed for it, and then he let you come home and go looking.']]],
      ['Fold it up, and put it inside your jacket', 'gaoS', 2, [['Swallow', 'Okay. Don\'t tell me. But whatever that is, stop answering your phone like nothing\'s wrong.']]],
      ['"Ask him who picked them up"', 'gaoS', 3, [['Master Yang', 'A tall man. Glasses. Taiwanese. He tried one, over there, into the sandbox. He asked if I\'d ever been a policeman, because of how neat I was. ...I didn\'t care for him.']]]]],
    ['scene', 'here', [['Noh Mi-kyung', 'Somebody turn that generator off. ...Listen. The cats have gone.'], ['Master Yang', 'There\'s two ways out of this alley. That end, and that end.'], ['Noh Mi-kyung', 'Then they\'ll be at both. Here. It was in the drier, with the towels. There\'s one for each of you. I said I\'d never touch them again, so don\'t say anything to me.']]],
    ['shoot', 'place:lathe', { now: 1, n: 4, guns: 3, waves: [3] }, 'Manager Kwon', 'Old man! We only want the book! Slide it out, and you can go home and see your girl!'],
    ['push', 'place:walk', { n: 4, guns: 4, waves: [4, 4, 3] }, 'Kwon\'s man', 'They\'re going through the shops! Go round! Go round by the plating place!'],
    ['scene', 'here', [['Swallow', 'I can\'t hear anything. Say something. ...I can see your mouth moving.'], ['Noh Mi-kyung', 'It comes back. Most of it. Swallow, and hold your nose.'], ['Noh Mi-kyung', 'Eleven shots, in the middle of Seoul. Every phone in Jongno just rang. Give me the guns. All of them. There\'s a furnace on the second floor that he lights at five.'], ['Master Yang', 'I left the lathe on. ...Forty-four years. I never once left it on.']]],
  ],
  after: ['Detective Baek', 'The morning news says it was a gas cylinder. Two people had to agree to say that, and I was one of them. Don\'t thank me. I feel sick.'],
};

/** Noryangjin, three in the morning */
export const cold = {
  t: 'Cold storage', zh: '냉동창고', c: '#6fb7ff', cast: ['swallow', 'noh'], pay: 900,
  call: ['Choi Eun-bi', 'It\'s Eun-bi. There\'s something I should\'ve told you before. When somebody couldn\'t pay at all, Kwon used to say, "Then send them to the fish." I thought it was just something he said. But one night I had to book the trucks. It was Noryangjin, the fish market, cold store number seven. It was for people. I typed "31 units."'],
  do: () => [
    ['scene', 'place:fishmkt', [['Noh Mi-kyung', 'The auction starts at three. There\'ll be four hundred people in here, all shouting. It\'s the best place in the city to move something heavy.'], ['Swallow', 'Which one\'s number seven?'], ['Noh Mi-kyung', 'The one with two men sitting outside it. Nobody guards squid. ...And I lied about the furnace. I burned one gun. Here.']]],
    ['shoot', 'place:fishmkt', { n: 4, guns: 2, waves: [4] }, 'Kwon\'s man', 'Auction\'s that way. This is private stock.'],
    ['go', 'cold', 'Open the cold store', 'The dial on the wall says minus eighteen. Somebody has written "4 degrees, do not change" on a piece of tape beside it. The tape\'s still there. The dial\'s been turned.'],
    ['scene', 'here', [['Swallow', 'Get that door wedged. Get it wedged! Give me your coat. Somebody give me a coat!'], ['A man under a blanket', 'It was all right before. It was cold, but it was all right. Then about an hour ago the fan got louder. We knocked. We knocked for a long time.'], ['A man under a blanket', 'We put the little ones in the middle. That\'s what you\'re supposed to do. My wife read it somewhere. ...She was on the outside.'], ['Swallow', 'Twenty-seven. I\'ve got twenty-seven. How many did the girl say?'], ['Noh Mi-kyung', 'Come out of there now. You\'ve counted. Come out.']], .9, { pose: { 'A man under a blanket': 'slump' } }],
    ['scene', 'here', [['A woman with a clipboard', 'What are you doing? You can\'t have that door open, there\'s... Oh. Oh, no. Oh my God.'], ['A woman with a clipboard', 'I sign for this room. I sign for it every night. They told me it was cuttlefish. ...Hey! HEY! Bring the hot water! Bring all of it! Never mind the auction!']]],
    ['shoot', 'place:fishmkt', { now: 1, n: 4, guns: 4, waves: [4], heavy: 1 }, 'Manager Kwon', 'Shut that door! You think I wanted this? He said clean it up, so I turned a dial! That\'s all I did! I turned a dial!'],
    ['scene', 'here', [['Detective Baek', 'I\'ve got nine ambulances coming. ...I called it in under my own name. I gave them my badge number. They asked me to spell it.'], ['Detective Baek', 'My father\'s been on a ventilator for two years. Ma pays for the room. He\'s never asked me for anything. Not once. He just had me over at New Year, and showed me the receipts.'], ['Noh Mi-kyung', 'Then you\'ve got until breakfast before he stops paying.'], ['Detective Baek', 'Yeah. I did the math in the car.']]],
    ['ask', 'swallow', 'Swallow\'s sitting on an upturned crate, with her hands in a bucket of warm water. They won\'t stop shaking.', [
      ['Sit down next to her', 'four', 1, [['Swallow', 'I kept thinking, count them. If I just count them, it\'ll come out right. ...Four. It\'s four.'], ['Swallow', 'Don\'t talk. Just sit there. Is that okay?']]],
      ['"Twenty-seven people are alive"', 'four', 2, [['Swallow', 'I know. I know that. You\'re right. ...Can you say it to me again tomorrow? I can\'t do anything with it tonight.']]],
      ['"Where does Ma live?"', 'four', 3, [['Swallow', 'Good. ...Good. Help me up.']]]]],
  ],
  after: ['Swallow', 'The man with the blanket wouldn\'t get in the ambulance until they\'d let him carry her out himself. He\'d folded her scarf. I don\'t know why I\'m telling you.'],
};

/** what a man like that does when he's losing: he makes an offer */
export const bridge = {
  t: 'Mapo Bridge', zh: '마포대교', c: '#6fb7ff', cast: ['swallow', 'noh'], pay: 1000,
  call: ['Ma Tae-sik', 'Good evening. My name\'s Ma, I run Mirinae Credit. I believe you met some of my staff. I\'d like to sort this out like adults. I\'ll be on Mapo Bridge at four, on the walkway, by myself. I walk there most nights, my doctor\'s idea. Bring the order book, and I\'ll bring what I\'ve got on the people who hurt your mother.'],
  do: () => [
    ['scene', 'place:mapo', [['Ma Tae-sik', 'You came. Thank you. Watch the railing there, it\'s wet.'], ['Ma Tae-sik', 'I want to say first, what happened at the market was not what I asked for. I asked Kwon to move them. He\'s thirty-five. That generation, you have to write everything down.'], ['Swallow', 'Four people froze to death.'], ['Ma Tae-sik', 'Yes. And I\'ll take care of the families. I always have. I employ four hundred people, miss. I\'ve got people who\'ve been with me since before you were born.']]],
    ['scene', 'here', [['Ma Tae-sik', 'Here\'s what I can do. Pan\'s never paid for his guns on time in his life, so I\'m not sentimental about him. The money comes from Shanghai. A freight company. Tao Zhenhai. Every month, on the fifth. He keeps the payroll, and it\'s all in there. Who, how much, since when.'], ['Ma Tae-sik', 'You give me Yang\'s book, and you go to Shanghai, and we never met. ...Detective. You\'re up late. How\'s your father?'], ['Detective Baek', 'He died at two. They called me from the desk. You\'d stopped the payment at midnight.'], ['Ma Tae-sik', '...That was automatic. That was the system. Jun-ho. I\'d never have...']]],
    ['shoot', 'place:mapo', { now: 1, n: 4, guns: 4, waves: [3], heavy: 1 }, 'Manager Kwon', 'Get behind me, sir! Get in the car!'],
    ['take', 'sedan', P.mapo, 'Go after them', { c: '#3c4046' }],
    ['hunt', 'Ma\'s car', 12, 3, 'Manager Kwon', 'Keep going, keep going! Get us onto the expressway!', { by: 'car' }],
    ['scene', 'last', [['Ma Tae-sik', 'My glasses. I can\'t see without my... Is Kwon all right? Somebody should look at Kwon.'], ['Noh Mi-kyung', 'He\'s dead, Mr. Ma. He went through the windshield.'], ['Ma Tae-sik', 'He\'s got a boy starting school in March. I was going to give him the satchel.']], .9, { pose: { 'Ma Tae-sik': 'slump' } }],
    ['ask', 'n:Ma Tae-sik', 'He\'s sitting on the curb in the rain, feeling around for his glasses. Baek\'s standing over him with his cuffs in one hand. The other hand\'s empty, and he\'s looking at it.', [
      ['"Arrest him, Detective"', 'ma', 1, [['Detective Baek', 'He\'ll be out in eighteen months. He\'s got a better lawyer than the city does. ...I know. I know. Hands, Mr. Ma. Behind your back. ...Eighteen months is a long time to somebody.']]],
      ['"Open the loan system. Close every account"', 'ma', 2, [['Ma Tae-sik', 'All of them? There\'s four thousand... It\'s sixty billion won. It isn\'t even mine.'], ['Detective Baek', 'You\'ve got it on your phone. I\'ve seen you do it at dinner. Start with A.']]],
      ['Give Baek your gun, and walk away', 'ma', 3, [['Detective Baek', 'Don\'t do that. Come back here. Take it back.'], ['Detective Baek', '...I counted to ten. I got to six. I\'ve cuffed him. You can turn around now.']]]]],
    ['scene', 'place:pocha', [['Noh Mi-kyung', 'Two more, and the soup. ...Sit on my right. I want to tell you about lunch.'], ['Noh Mi-kyung', 'Pan\'s people came to me first. Six years ago, in October. Your mother. They gave me a photo and half the money. I flew over, and I followed her for nine days. On the tenth she sat down at my table in a noodle place, and she said, "You must be tired. I\'ve seen you every day this week. Have you eaten?"'], ['Noh Mi-kyung', 'We had lunch. She talked about you. You\'d failed math. I went home, and I sent the money back.'], ['Noh Mi-kyung', 'And I didn\'t warn her that they\'d just get somebody else. I thought about it. I had the phone in my hand. I told myself it wasn\'t my business anymore. ...She mailed me that parcel the next week, so I guess she knew.']]],
    ['ask', 'n:Noh Mi-kyung', 'She\'s turned her good ear toward you. She isn\'t looking at you.', [
      ['Pour her another one', 'noh', 1, [['Noh Mi-kyung', '...With two hands. Somebody brought you up right.']]],
      ['"You could\'ve saved her."', 'noh', 2, [['Noh Mi-kyung', 'Yes.'], ['Noh Mi-kyung', 'I\'ve had six years to come up with something better than that. That\'s it. Yes.']]],
      ['"What did she say about me?"', 'noh', 3, [['Noh Mi-kyung', 'That you\'d take apart anything with a screw in it. That you never put it back together. That you slept with the light on, and you\'d told everybody it was for her.']]]]],
    ['city', 'taipei', 'Taipei. The fifth night. It\'s warm, and somebody\'s frying garlic.'],
  ],
  after: ['Noh Mi-kyung', 'I\'ve put a sign on the shop. "Back next week." I haven\'t closed in six years. Three people have already complained.'],
};

/** who goes with you here. Same shape as CREW in crewtext.js */
export const CREW_SEOUL = {
  noh: { name: 'Noh Mi-kyung', zh: '노미경', gun: 'pistol', helmet: '#3a3d42', paint: '#4a4f55', look: FOLK_SEOUL['Noh Mi-kyung'], what: 'A dry cleaner. She used to kill people for money',
    hi: ['Other side. I can\'t hear you on that one.', 'What?', 'Walk while you talk. My hip gets stiff.'], idle: ['I left the pressing machine on standby. It\'ll be fine.', 'You\'re bleeding through that bandage. It\'s not bad. I\'m just telling you.', 'I\'ve got a wedding dress due on Saturday. Beading all down the front. I should be home.'], yes: 'All right. Not too fast.', stay: 'I\'ll have a cigarette. I quit. I\'ll hold one.' },
};
export const TALK_SEOUL = {
  noh: [
    { ask: '"How long have you had the shop?"', say: ['Nineteen years. It was a front for the first thirteen. Then I stopped the other thing, and it turned out I\'d been running a dry cleaner\'s the whole time.', 'I\'m good at it. Silk especially.'] },
    { ask: '"What happened to your ear?"', say: ['A stairwell, in Busan. Three shots, in a stairwell. You\'re not supposed to. It\'s like being inside a bell.', 'It never stopped ringing. The other one\'s fine. I just turn my head a lot. People think I\'m being polite.'] },
    { ask: '"Why did you do that job?"', say: ['My husband owed money. Then he died, and I owed it. A man said there was a quick way to clear it.', 'It was quick. That\'s the thing nobody tells you. It takes about four seconds, and you\'re home for dinner.'] },
    { ask: '"Do you think about them?"', say: ['Fourteen. I know their shirt sizes. That\'s how I remember people.', 'Not every day. More than I used to. When you\'re busy you don\'t, and I\'m not as busy as I was.'] },
    { ask: '"Did my mother know what you were?"', say: ['She knew before I sat down. She moved the teapot over to her side, so I\'d have a clear table.', 'I\'ve been threatened by professionals. Nothing\'s ever scared me like that teapot.'] },
    { ask: '"What will you do after this?"', say: ['There\'s a man in Taipei who did the job I wouldn\'t do. I\'d like to see what he looks like.', 'Don\'t make that face. I\'m not going to do anything. I\'d just like to see him.'] },
  ],
};
export const BANTER_SEOUL = {
  noh: ['Don\'t run on the metal plates. They ring.', 'That camera\'s a dummy. That one isn\'t.', { t: 'This was all tailors, when I came. Then it was print. Now it\'s coffee.', re: ['swallow', 'I like coffee.'] }, 'Kids sit on the pavement here at night and drink where men lost their fingers. I don\'t mind. It\'s nice to hear somebody laughing.', 'Look at that. Two in the morning, and he\'s still cutting pipe. He\'s got a delivery at six. He\'s always got a delivery at six.', { t: 'If I say sit down, sit down. Don\'t ask me why first.', re: ['swallow', 'I never ask.'] }, 'They\'ve been going to knock this down since 1979. I didn\'t think they\'d really do it.', 'My feet are wet. That\'s all. I just wanted to say it.', 'You check the doors before you check the people. That\'s the right way round.'],
  swallow: ['I can read about a third of these signs. That\'s a pharmacy. That\'s either a law firm or a sauna.', 'Nobody\'s looked at us twice. I\'d forgotten what that\'s like.', { t: 'My sister wanted to come here. She had a list of cafes.', re: ['noh', 'Which ones? ...Tell me later. Some of them are still open.'] }, 'It\'s so clean. Where do they put everything?', 'I keep reaching for my gun, and it\'s in a locker at the airport.'],
};
export const WON_SEOUL = { noh: ['That\'s them. Check their hands, not their faces.', 'Is that everybody? Point. I can\'t tell where the sound\'s coming from.', 'Pick up the shells. Every one. I\'ll wait.', 'I\'m too old to kneel on concrete.'] };
export const DOWN_SEOUL = { noh: ['Hip. It\'s the hip. ...Keep going, I can shoot sitting down.', 'It\'s only the arm. I\'ve got another one.'] };
export const UP_SEOUL = { noh: ['Slowly. Slowly. There.', 'I\'ve ruined this coat. I just got this coat right.'] };
export const AMBUSH_SEOUL = { noh: ['Two behind the van. Sit down. SIT DOWN.', 'That\'s not a delivery. Get off the street.'], swallow: ['Collectors. Four of them. They\'ve got bats.', 'They\'re Kwon\'s. I know the jacket.'] };
export const ROAD_SEOUL = { noh: ['Black car, no plate on the front. It\'s been there since the bridge.', 'Don\'t brake. Let them come alongside.'], swallow: ['They\'re on us. Left lane. LEFT.', 'Take the river road. There\'s nobody on it.'] };
export const INTRO_SEOUL = { noh: ['You came here with a coat like that? In December? ...Never mind. I\'ve got one that nobody picked up.', 'I\'ll come with you as far as Yang. After that I\'ve got customers.'] };
/** what people shout here when it starts. n: who they are */
export const TAUNT_SEOUL = ['You broke Min-su\'s wrist! He\'s nineteen!', 'It\'s just a debt! Why are you making it like this?', 'Get the bat out of the trunk! The other one!', 'Mr. Kwon said no guns, so nobody use a gun!', 'You\'re not even from here!'];

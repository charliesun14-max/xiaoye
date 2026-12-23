// The five nights inside the one night: what happens after each vote. Bigger than a favour, and nobody does them alone.
// After vote n, mission n is waiting, and the next captain won't see you until it's done.
//
//   cast   who comes: kun, swallow, hai. Lines given to somebody who isn't there are left out
//   do(V)  the steps. As well as everything in family.js:
//            ['scene', where, [[who, line], …]]           people talking, when you get there. 'here' for straight away
//            ['ask', who, text, [[what you say, key, value, [[who, line], …]], …]]    kept in S.fam.ch[key]
//            ['shoot', where, {n, guns, waves, heavy, tough, boss, now}, who, taunt]    now: they come to you
//            ['chase', n, who, taunt]                     n of them, on scooters, with guns
//            ['hunt', who, health, n, who else, taunt]    he's getting away. After him
//            ['do', what, where, metres]                  something that just happens (jobs.js staged())
//   where can also be 'hall', the ground floor of the mall, and 'nine:door', the street outside Pan's ninth floor
//   V is S.fam. V.sold: you gave Gao the wharf crew, and Ah-Kun is dead

export const FERRY = { hair: '#8a8680', shirt: '#15171c', pants: '#15171c', sleeve: 1, vest: '#2c3038', h: 1.09, wide: 1.1, grim: 1, glasses: 1 };
/** the ones who turn up for one conversation */
export const FOLK = { 'An old man': { hair: '#d8d4cc', shirt: '#6a6258', pants: '#3a3630', h: .94, beard: '#d8d4cc' }, 'A woman with a green umbrella': { hair: '#4a4240', bun: 1, shirt: '#3f6a4a', pants: '#2a2c30', h: .93 }, 'A woman in a work coat': { hair: '#3a3230', bun: 1, shirt: '#5a6a7a', sleeve: 1, pants: '#2a2c30', h: .95 }, 'The temple keeper': { hair: '#8a8682', shirt: '#a8763a', sleeve: 1, pants: '#3a3230', h: .97, glasses: 1 }, 'A man in a hospital gown': { hair: '#3a322c', shirt: '#c8dcd8', dress: 1, pants: '#c8b8a8', h: 1.0 }, Ruby: { hair: '#1a1416', bun: 1, shirt: '#c21f34', dress: 1, pants: '#1c1418', h: 1.0 } };

/** the one who was inside before you */
export const SHEN = { k: 'shen', name: 'Shen', zh: '沈', gun: 'pistol', look: { hair: '#2a2622', shirt: '#4c5058', pants: '#22252c', sleeve: 1, vest: '#2a2d34', h: 1.03, grim: 1 }, down: ['I\'m all right. I\'m all right. Keep shooting!'], up: ['I\'m up. How many are left?'], won: ['Hold on. Listen. ...Hold on.'] };
/** the first ten minutes. Nobody rings you up to explain it: it's already happening */
export const OPENING = [
  ['do', 'shen'],
  ['scene', 'here', [['Shen', 'You\'re Yun\'s kid, right? You stand just like her. I\'m Shen. I\'m a cop, same as you. I\'ve been undercover in your family for four years.'], ['Shen', 'And now I\'m done, because an hour ago somebody told Pan my real name. There\'s only one place it\'s written down, and that\'s in a locked drawer at our own station. So somebody on our side sold me out.'], ['Shen', 'Take this gun. Nobody can trace it. Your job\'s to go home to your family and get their... Wait. There\'s somebody up on the containers. Get down. GET DOWN!']]],
  ['do', 'gun'],
  ['shoot', 'here', { now: 1, n: 3, guns: 3, waves: [3] }, 'Pan\'s man', 'There\'s two of them! He told us there\'d only be one!'],
  ['scene', 'here', [['Shen', 'Is that all of them? ...Okay. Show me your hands. It\'s all right, that\'s my blood, it isn\'t yours. I\'m hit.'], ['Shen', 'Listen to me. Your grandmother keeps a ledger. It\'s got every bribe the family ever paid. Gao\'s going to ask you to bring it to him. Whatever he tells you, don\'t give it to']]],
  ['do', 'die'],
  ['scene', 'here', [['Shen\'s phone, still ringing', 'Shen? ...Shen, talk to me. ...Who is this?'], ['Inspector Gao, on the phone', 'So he\'s dead. Leave him there. You were never at that wharf, and he never worked for me.'], ['Inspector Gao, on the phone', 'Pan\'s men will be watching the roads. They don\'t want you to reach your grandmother. Get on the scooter and don\'t stop until you\'re at Yeguang City. That\'s your family\'s building.']], 3.2],
  ['chase', 5, 'Pan\'s man', 'There! That\'s the one from the wharf! Don\'t let that one get across town!'],
  ['do', 'kun', 'place:front', 70],
  ['scene', 'place:front', [['Ah-Kun', 'Hey! You can\'t park there! ...You\'re bleeding. Wait, are you Yun\'s kid? They said you were coming in on the train tonight.'], ['Ah-Kun', 'I\'m Ah-Kun. I just work the door. Why are there so many headlights coming?']]],
  ['shoot', 'place:front', { now: 1, n: 4, guns: 4, waves: [3, 3], heavy: 1 }, 'Pan\'s man', 'The Kueis are finished! By morning this building\'s going to belong to Mr. Pan! Come on out!'],
  ['scene', 'here', [['Ah-Kun', 'I\'ve worked this door for a year, and nobody\'s ever even yelled at me. Now they\'re shooting at us.'], ['Ah-Kun', 'Your phone\'s ringing. ...Go ahead and answer it. I\'ll go stand over there.']]],
];

export const MISSIONS = [
  { t: 'Under the lamp', zh: '燈下', c: '#ff5a3a', cast: ['kun'], pay: 500, call: ['Ah-Kun', 'It\'s Ah-Kun. Chief won\'t tell you where your mother was killed, so I will. It was the old fish market, at the south end of the wharf. My mom\'s stall was two rows away. I\'ll take you there.'], do: V => [
    ['scene', 'place:fish', [['Ah-Kun', 'This is it. They closed the market a week after it happened, because nobody would buy fish here anymore.'], ['Ah-Kun', 'They found your mother under that lamp. The city cut the power to this whole row six years ago. So why\'s the light still on? Somebody\'s paying for it.']]],
    ['go', 'place:lamp', 'Look under the lamp', 'There\'s a jar of white lilies, still fresh, with no card. In the drain there\'s an old matchbook, swollen from the rain. Your mother bought matches that night, and she didn\'t smoke.'],
    ['scene', 'here', [['Ah-Kun', 'So somebody comes here and leaves her flowers. Every week, by the look of it. Who\'d do that and not tell anyone?'], ['Ah-Kun', 'Wait. Do you hear that? There\'s an engine running.']]],
    ['shoot', 'place:fish', { n: 4, guns: 4, waves: [3, 3], heavy: 1 }, 'Pan\'s man', 'They told us you\'d come here sooner or later. They even told us it\'d be tonight.'],
    ['go', 'place:lamp', 'Pick up a shell', 'It\'s an old shell casing. Nine millimeter, with a number stamped on the base. Only the police use those. You\'ve got the same ones at home. So the gun that killed your mother was a police gun.'],
    ['scene', 'here', [['Ah-Kun', 'There\'s one left, over by the railing! He\'s on the phone, he\'s telling somebody it\'s us!']]],
    ['hunt', 'The man with the phone', 8, 3, 'Pan\'s man', 'They found the lamp! Go tell him they found the lamp! We\'ll slow them down!'],
    ['scene', 'last', [['Ah-Kun', 'I shot him. He was turning around to run, and I shot him anyway. I didn\'t mean to. Or I did, I don\'t know.'], ['Ah-Kun', 'Look, he\'s still got his phone in his hand.']]],
    ['ask', 'kun', 'He\'s never killed anyone before. He\'s looking at you to tell him what to do.', [
      ['"You kept me alive. That\'s all you did."', 'kun', 1, [['Ah-Kun', '...Right. Okay. That\'s all I did. Can you say that again on the way back?']]],
      ['"It doesn\'t get easier. Go home."', 'kun', 2, [['Ah-Kun', 'If I go home, I\'ll just sit there thinking about it. I\'d rather stay with you.']]],
      ['Take the gun out of his hand', 'kun', 3, [['Ah-Kun', '...No. Give it back. If I put it down now, I\'ll never pick it up again. Give it back.']]]]],
    ['go', 'last', 'Take the phone out of his hand', 'He made eleven calls tonight, all to the same number. You call it. Somebody picks up and takes a breath, like he\'s about to say your name. Then he hangs up.'],
    ['see', 'm:dispatch', 'White lilies, and Pan\'s men waiting there for you. ...That means one of us told them you were going. I only told four people, and they were all sitting at my own table.', 'Ah-Kun\'s asked if he can stay with you. That boy\'s never asked me for anything. Look after him, will you?'],
  ], after: ['Ah-Kun', 'I told my mom I got promoted.'] },

  { t: 'Fourteen padlocks', zh: '十四把鎖', c: '#ff4fb0', cast: ['swallow', 'kun'], pay: 800, call: ['Swallow', 'My name\'s Swallow. I\'m a courier for the Thread. You know that roof with the fourteen locked doors? Pan\'s got people locked up there again tonight. I\'m going to get them out, and Ms. Quill says you can shoot. Are you coming?'], do: V => [
    ['scene', 'here', [['Swallow', 'Pan moves them to a new place every four nights. They\'re waiting for a van right now. I want to get there before it does.'], ['Ah-Kun', 'How many people?'], ['Swallow', 'Fourteen. My sister worked for Pan, and she counted them. She used to bring them breakfast.']]],
    ['hunt', 'The man with the keys', 7, 3, 'Pan\'s driver', 'Get up there and tell them to load the van now! Get everybody out of there!'],
    ['scene', 'last', [['Swallow', 'He\'s got all fourteen keys. Leave him. ...Let\'s get to the roof before somebody wonders why he isn\'t picking up.']]],
    ['shoot', 'cells', { n: 4, guns: 4, waves: [4, 3], heavy: 1 }, 'Pan\'s guard', 'This is a construction site. There\'s nothing up here. Turn around, and I\'ll say I never saw you.'],
    ['go', 'last', 'Cut the padlocks', 'You cut the locks one by one. Nobody comes out, because they\'ve been told what happens to people who do. Then a little girl walks up to you and holds out a drawing of a house.'],
    ['scene', 'here', [['Swallow', '...Thirteen. There should be fourteen. Who\'s missing?'], ['An old man', 'The young woman from Pan\'s front desk. She used to bring us breakfast. Nine days ago she unlocked the doors and tried to get us all out. Four of us made it to the street. She stayed behind to hold the door, and they caught her.'], ['Swallow', '...That was my sister. That was Yi-Chen. ...Take the little girl\'s hand, and don\'t let her look at the stairs. The truck\'s in the lane. Go. We\'ll cover you.']]],
    ['chase', 7, 'Pan\'s man', 'Stop that truck! I want those people back!'],
    ['scene', 'place:temple', [['The temple keeper', 'They\'re safe. They\'re in the back, behind the drums. If anyone comes asking, I\'ll say I haven\'t seen a soul all night.'], ['Swallow', 'Come walk with me for a minute. Just you.'], ['Swallow', 'When you reload, you drop the clip with your thumb and catch it with the same hand, and you never look down. There\'s only one place they teach you to do that.'], ['Swallow', 'It\'s the police academy. You\'re a cop, aren\'t you?']]],
    ['ask', 'swallow', 'She isn\'t holding a gun, and she makes sure you can see that.', [
      ['"I am one."', 'sw', 1, [['Swallow', '...You could\'ve lied to me, and I might\'ve believed it.'], ['Swallow', 'I saw you with that gray-haired inspector, down by the river. So I already knew. I wanted to see if you\'d tell me the truth.'], ['Swallow', 'I won\'t tell the family. I\'m not doing it for you. There are thirteen people in that temple who are free because you came tonight. So you get tonight.']]],
      ['"I was. I don\'t know anymore."', 'sw', 2, [['Swallow', 'That\'s not an answer. ...But it\'s the first honest thing you\'ve said to me.'], ['Swallow', 'So figure it out before we get to the top floor. I want to know whose side the person next to me is on.']]],
      ['"You\'re imagining things."', 'sw', 3, [['Swallow', 'Okay.'], ['Swallow', 'I\'ll still ride with you. But I\'ll be staying behind you, and now you know why.']]]]],
  ], after: ['Swallow', 'The little girl\'s asleep. She drew the house again, and this time she put us in it.'] },

  { t: 'White envelopes', zh: '白包', c: '#ffb01c', cast: ['hai', 'swallow'], pay: 900, call: ['Hai', 'This is Hai. I was your mother\'s bodyguard. You won\'t remember me, but I used to carry you to the car when you fell asleep. Mama Lin says you\'re going to the boy\'s funeral tonight. Let me come with you. I wasn\'t there for your mother, and I\'m not going to make that mistake again.'], do: V => [
    ['scene', 'place:temple', V.sold ? [['Hai', 'This is for Ah-Kun. He was nineteen. They never found his body, only his jacket, so they put the jacket in the coffin.'], ['A woman with a green umbrella', 'Are you from the warehouse? You worked with my son? ...He told me somebody there was looking out for him. He was so happy about it. Was that you?'], ['Hai', 'You don\'t have to answer that. Just hold her hand.']] : [['Hai', 'This is the boy who died at the hospital tonight. He was seventeen. Auntie Ho combed his hair for him.'], ['A woman in a work coat', 'Are you the family he worked for? He told me that if anything ever happened to him, somebody would come. I thought he was just showing off.'], ['Hai', 'Give her the envelope with both hands. Don\'t tell her you\'re sorry. People have been telling her that all night.']]],
    ['go', 'place:temple', 'Light a stick of incense', 'The smoke goes straight up. Behind you, four car doors open, and you don\'t hear any of them close.'],
    ['scene', 'here', [['Hai', 'They came to a funeral. ...I can\'t believe they came to a funeral. Get his mother inside!']]],
    ['shoot', 'place:temple', { now: 1, n: 4, guns: 4, waves: [4, 3], heavy: 1, boss: { n: 'The Ferryman', zh: '擺渡人', hp: 10, gun: 'pistol', flee: 1 } }, 'A man\'s voice', 'Leave the old women alone. I\'m only here for Yun\'s kid. Let me see your face first.'],
    ['scene', 'here', [['The Ferryman', 'So it\'s true. You\'ve got your mother\'s face. I thought that would bother me more.'], ['The Ferryman', 'I\'m the one who shot her. She didn\'t bring a gun, and I always wondered about that. She just stood there smiling at the man behind me.'], ['The Ferryman', 'I\'ll be coming for you too, kid. I\'m not in a hurry.']]],
    ['scene', 'here', [['Hai', 'They call him the Ferryman. He does Pan\'s killing. Before that he was a policeman for twenty years, and people say he was a good one.'], ['Hai', 'He said she was smiling at the man behind him. So there was a second man there, and she knew him. ...I always thought there was somebody else.']]],
    ['ask', 'hai', 'Hai\'s been shot in the arm, and he hasn\'t said anything about it.', [
      ['Tie it up for him', 'hai', 1, [['Hai', 'You\'re good at that. Your mother used to faint when she saw blood. I had to do my own bandages.']]],
      ['"Why weren\'t you with my mother that night?"', 'hai', 2, [['Hai', 'Because somebody I trusted called and told me to go home. ...I\'m not going to tell you who, not yet. If I\'m wrong, you\'d be killing a man because of me. Find out for yourself, and then I\'ll tell you if you\'re right.']]],
      ['"We should\'ve let him talk"', 'hai', 3, [['Hai', 'He told us plenty. He\'s working for somebody he\'s afraid of. Think about what kind of person would scare a man like that.']]]]],
    ['chase', 4, 'Pan\'s man', 'He just wanted to look at you! We\'re the ones who get paid to kill you!'],
    ['scene', 'place:hospital', [['Hai', 'One of the Ferryman\'s men got shot in the leg, and they left him behind. He told the nurse he wants to talk to you, and only you.'], ['Hai', 'But there are four men in the parking lot, and they aren\'t here to visit anybody. ...I\'ll take the ones on the left.']]],
    ['shoot', 'place:hospital', { now: 1, n: 4, guns: 4, waves: [4], heavy: 1 }, 'Pan\'s man', 'We\'re only here for the guy in the hospital bed. Walk away.'],
    ['scene', 'here', [['A man in a hospital gown', 'I drove the Ferryman the night your mother was killed. I waited in the car. She said good evening to me when she walked by. I never forgot that.'], ['A man in a hospital gown', 'He never told us who ordered it. But he made a joke about it. He said the old man who paid for the killing pays for the flowers, too.'], ['Hai', '...Go back to bed, son. Lock the door. ...You heard him. Whoever leaves those lilies is the one who had her killed.']]],
    ['back'],
  ], who: 'cookery', end: ['They attacked you at a funeral, in front of that boy\'s mother? ...Here, take this shotgun. It was my husband\'s. He used it on wild pigs, and it\'s very loud.', 'And eat something. You\'ve got ash in your hair.'], gun: 'shotgun', after: ['Hai', 'I\'m staying with you for the rest of tonight, wherever you go.'] },

  { t: 'Six hundred families', zh: '六百戶', c: '#2fe0ff', cast: ['swallow', 'hai', 'kun'], pay: 1200, call: ['Ruby', 'It\'s Ruby. I\'m up on the roof burning the loan book, and Pan just found out. He\'s sending everyone he\'s got. I need twenty minutes to finish. Some of them are already in the building, so clear them out, and then hold the front doors. There\'s a gun for you in the drawer under the bowling shoes. Take it.'], gun: 'auto', do: V => [
    ['shoot', 'hall', { n: 4, guns: 4, waves: [4], heavy: 1 }, 'Pan\'s man', 'Everybody out! This place belongs to Mr. Pan now!'],
    ['scene', 'here', [['Hai', 'Those were just the first ones. The rest are coming by car.'], ['Ah-Kun', 'There\'s a lady over there who\'s been hiding behind the umbrellas. She wants to know if she still has to pay.']]],
    ['scene', 'place:front', [['Swallow', 'Nine cars. I counted them coming over the bridge.'], ['Hai', 'They\'ll come from the corner and from behind the taxis. Stay behind the planters. Nobody gets through those doors.'], ['Ah-Kun', 'There are still people shopping up there. They\'ve got no idea what\'s going on. Somebody\'s buying socks.']]],
    ['shoot', 'place:front', { now: 1, n: 5, guns: 5, waves: [5, 4], heavy: 1, boss: { n: 'The Ferryman', zh: '擺渡人', hp: 14, gun: 'auto', flee: 1 } }, 'Pan\'s man', 'Mr. Pan wants that book, and he wants this building. Get out of the way or get shot.'],
    ['go', 'last', 'Pick up what he dropped', 'The Ferryman\'s watch. The glass is cracked, but it still runs. On the back it says "Twenty years of service. With respect, Insp. Gao."'],
    ['scene', 'here', [['Hai', 'You know that name. I can see it on your face. You don\'t have to tell me.'], ['Swallow', V.ch?.sw === 1 ? 'So your boss gave a watch to the man who killed your mother.' : 'Inspector Gao\'s a policeman. Why would Pan\'s killer have a watch from a policeman?'], ['Ah-Kun', 'Look up at the roof. She did it. She burned it.']]],
    ['scene', 'here', [['Ruby', 'That\'s the last page. Six hundred families don\'t owe anybody anything now. They\'ll wake up tomorrow and wait for us to come and collect, and nobody\'s going to come.'], ['Ruby', 'I haven\'t done anything good in thirty years. I thought I\'d feel different. I\'ve just got soot all over my hands.']]],
  ], after: ['Ruby', 'Somebody left a bag of oranges outside my door, with no note. How did they know it was me?'] },

  { t: 'The ninth floor', zh: '九樓', c: '#9a6aff', cast: ['hai', 'swallow', 'kun'], pay: 1500, call: ['Mrs. Page', 'This is Mrs. Page. You counted nine windows with bars on Pan\'s ninth floor. He\'s keeping people up there. Your grandmother can wait. Go and get those people out first. Your friends are waiting for you downstairs.'], do: V => [
    ['scene', 'here', [['Swallow', 'This is where my sister worked. I\'ve got her key. It was taped inside the cat\'s collar with the card. I didn\'t tell anyone.'], ['Hai', 'The elevator opens onto a long hallway, and there\'s nowhere to hide. When the doors open, get out fast and get up against the wall.'], ['Ah-Kun', V.ch?.kun === 2 ? 'I\'m coming with you. You told me to go home once. I\'m still coming.' : 'If I freeze up in there, just go on without me. I\'ll catch up.']]],
    ['shoot', 'nine:door', { n: 4, guns: 4, waves: [3], heavy: 1 }, 'Pan\'s guard', 'There\'s nobody up there. It\'s empty offices. Read the sign.'],
    ['shoot', 'nine:hall', { n: 3, guns: 3, waves: [3] }, 'Pan\'s guard', 'This floor\'s closed! How did you get up here?'],
    ['shoot', 'nine:room', { n: 4, guns: 4, waves: [2], heavy: 1, tough: 1 }, 'Pan\'s guard', 'Shoot through the door! Shoot through it!'],
    ['go', 'last', 'Open the inner doors', 'Nine rooms, and nine people, each sitting on the edge of a bed with their shoes on, ready to go. On the desk there\'s a phone off the hook. Somebody\'s on the line.'],
    ['scene', 'here', [['Mr. Pan, on the telephone', 'Is that Yun\'s kid? I thought so. This is Pan. You\'re making a lot of noise on my ninth floor.'], ['Mr. Pan, on the telephone', 'Take those people, I don\'t care. Somebody your grandmother\'s trusted for forty years is selling me the ledger at sunrise. After that I\'ll own everyone in it. And that means everyone you care about.'], ['Mr. Pan, on the telephone', 'I had nothing against your mother, by the way. I wanted to buy your building, and she wouldn\'t sell.'], ['Swallow', 'There\'s a coat on the back of the door. It\'s my sister\'s. ...She told me it was a nice coat. It is.']]],
    ['ask', 'swallow', 'She\'s holding her sister\'s coat. In the corner, one of the guards is hurt but still breathing. She\'s looking at him.', [
      ['"He can\'t hurt anyone now. Leave him."', 'guard', 1, [['Swallow', '...He\'s got a picture of his kid on his key ring. Okay. I\'m leaving him. Okay.']]],
      ['"It\'s up to you. I won\'t tell anyone."', 'guard', 2, [['Swallow', 'Don\'t do that. Don\'t make this my decision.'], ['Swallow', '...No. Yi-Chen would\'ve brought him breakfast.']]],
      ['Stand between them', 'guard', 3, [['Swallow', 'Move. ...You\'re not going to move, are you? ...Good. Somebody should\'ve stood in front of my sister like that.']]]]],
    ['chase', 8, 'Pan\'s man', 'They\'re taking the river road! Cut them off!'],
    ['scene', 'here', [['Hai', 'They made it. All nine of them are safe at the temple.'], ['Hai', 'Now go up to your grandmother and tell her who it was. I\'ll wait at the bottom of the elevator. ...This time I\'m not going home.']]],
  ], after: ['Swallow', 'I went to see my sister\'s apartment, the one she was going to rent. You can see where the sun would come in.'] },
];

/** for the last fight: who says what on the mountain */
export const HILLTOP = {
  road: [6, 'Uncle Nine', 'I asked them to turn you back. I told them not to hurt you. I want you to know that I asked.'],
  way: [['hai', 'I carried your mother up this hill once, when she\'d twisted her ankle. She sang the whole way up. She was terrible.'], ['swallow', V => V.ch?.sw === 1 ? 'Whatever you decide to do with that ledger, make sure you can live with it. You\'re not a cop tonight unless you want to be.' : 'When this is over, I want you to tell me who you really are.'], ['kun', 'I mailed my application on the way here. For the mechanics course. There was a mailbox, and I thought, it\'s now or never.']],
  boss: { n: 'The Ferryman', zh: '擺渡人', hp: 18, gun: 'auto' },
  last: 'That\'s far enough. I made it quick for your mother. Put the gun down, and I\'ll make it quick for you.',
  won: [['The Ferryman', 'I arrested people for twenty years, and every one of them bought their way out. Then somebody asked me how much I\'d charge to work for them.'], ['The Ferryman', 'Your mother said your name, you know. It was the last thing she said. ...I\'ve heard it every night since.']],
};
/** one more line at the end, for each way that it can go */
export const LAST = [
  { swallow: 'I asked Swallow to run a floor, and she said no. She\'ll carry messages for you. But she says if you ever turn into Pan, she\'ll be the one who stops you.', hai: 'Hai\'s sitting outside your door. I told him to go home. He looked at me and pulled up a chair.', kun: 'Ah-Kun came to say goodbye. He got into that mechanics course in Taichung. He was crying. I gave him your mother\'s old watch.' },
  { swallow: 'Swallow testified for eleven hours. When they asked for her sister\'s name, she stood up to say it.', hai: 'Hai walked into the police station by himself. He\'d packed a toothbrush. He looked ten years younger.', kun: 'Ah-Kun got two years, suspended, so he doesn\'t have to go to prison. His mother brought me persimmons.' },
  { swallow: 'Swallow stopped by. She rented her sister\'s apartment. She says it gets the sun in the morning.', hai: 'Hai\'s gone to see his daughter, and meet his grandson. He asked me what he should bring. I told him to bring fruit.', kun: 'Ah-Kun\'s on the early train to Taichung, for his mechanics course. He sent me a picture of an engine.' },
];

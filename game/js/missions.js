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
export const SHEN = { k: 'shen', name: 'Shen', zh: '沈', gun: 'pistol', look: { hair: '#2a2622', shirt: '#4c5058', pants: '#22252c', sleeve: 1, vest: '#2a2d34', h: 1.03, grim: 1 }, down: ['I\'m all right. I\'m all right. Keep shooting!'], up: ['I\'m up. How many are left?'], won: ['Wait. Listen. ...Wait.'] };
/** the first ten minutes. Nobody rings you up to explain it: it's already happening */
export const OPENING = [
  ['do', 'shen'],
  ['scene', 'here', [['Shen', 'You\'re Yun\'s kid. You stand like her. ...I\'m what you\'re going to be. Four years inside your family, with somebody else\'s name.'], ['Shen', 'An hour ago somebody gave Pan my real one. It\'s only written down in one place. That\'s a locked drawer, in our own building.'], ['Shen', 'Take this. It\'s clean. If anybody asks, you never... There\'s somebody on the containers. Get down. GET DOWN!']]],
  ['do', 'gun'],
  ['shoot', 'here', { now: 1, n: 3, guns: 3, waves: [3] }, 'Pan\'s man', 'There\'s two of them! He said there\'d be one!'],
  ['scene', 'here', [['Shen', 'Is that all of them? ...That\'s all of them. Show me your hands. It isn\'t yours. It isn\'t your blood.'], ['Shen', 'Listen to me. There\'s a book. Your grandmother\'s got it, and everybody\'s going to ask you to bring it to them. Whatever happens, whatever he tells you, don\'t ever give it to']]],
  ['do', 'die'],
  ['scene', 'here', [['Shen\'s phone, still ringing', 'Shen? ...Shen, talk to me. ...Who is this?'], ['Inspector Gao, on the phone', 'I see. Then he\'s dead. Leave him where he is. You were never there, and he was never mine.'], ['Inspector Gao, on the phone', 'They\'ll have people on every road between you and your grandmother. Get on the scooter. Don\'t stop until you see the mall.']], 3.2],
  ['chase', 5, 'Pan\'s man', 'There! The one from the wharf! That one doesn\'t get across town!'],
  ['do', 'kun', 'place:front', 70],
  ['scene', 'place:front', [['Ah-Kun', 'Hey! You can\'t leave that there! ...You\'re bleeding. You\'re the one, aren\'t you? You\'re Yun\'s, they said that somebody was coming on the train.'], ['Ah-Kun', 'I\'m only on the door. I only do the door. Why are there so many headlamps?']]],
  ['shoot', 'place:front', { now: 1, n: 4, guns: 4, waves: [3, 3], heavy: 1 }, 'Pan\'s man', 'That\'s Kuei property you\'re standing on. By the morning it\'ll be ours. You might as well come out from behind it.'],
  ['scene', 'here', [['Ah-Kun', 'Nobody\'s ever shot at the door. I\'ve been on this door for a year. Nobody\'s ever even shouted at it.'], ['Ah-Kun', 'Your phone\'s ringing. ...It\'s all right. I\'ll look over there.']]],
];

export const MISSIONS = [
  { t: 'Under the lamp', zh: '燈下', c: '#ff5a3a', cast: ['kun'], pay: 500, call: ['Ah-Kun', 'Chief won\'t tell you where it happened. I will. My mum\'s stall was two rows from it. The old fish market, at the south end of the wharf. I\'ll take you.'], do: V => [
    ['scene', 'place:fish', [['Ah-Kun', 'This is it. They closed it the week after. Nobody would buy fish here any more. They found a man up by the crates tonight, as well. I\'m not asking.'], ['Ah-Kun', 'She was by the lamp. That one. The city cut the power to this whole row, six years ago. So who\'s paying for the bulb?']]],
    ['go', 'place:lamp', 'Look under the lamp', 'A jar of white lilies, fresh today, and no card. In the drain, a matchbook, swollen with six years of rain. She didn\'t smoke.'],
    ['scene', 'here', [['Ah-Kun', 'Somebody comes here. Somebody comes here every week, and does this, and never...'], ['Ah-Kun', 'Wait. There\'s an engine running. I didn\'t hear it stop. Did you hear it stop?']]],
    ['shoot', 'place:fish', { n: 4, guns: 4, waves: [3, 3], heavy: 1 }, 'Pan\'s man', 'You were always going to come and look. We were told that you would. We were told it\'d be tonight.'],
    ['go', 'place:lamp', 'Pick up a shell', 'Nine millimetre, with a number stamped on the base that ordinary people don\'t get. Police issue. You\'ve got eight like it, in a drawer, with your name on.'],
    ['scene', 'here', [['Ah-Kun', 'There\'s one left. There, by the railings, he\'s got to his scooter. He\'s ringing somebody. He\'s telling somebody that it\'s us!']]],
    ['hunt', 'The man with the phone', 8, 3, 'Pan\'s man', 'They\'ve seen the lamp! Tell him that they\'ve seen the lamp! Go, we\'ll slow them down!'],
    ['scene', 'last', [['Ah-Kun', 'I shot him. That one. He was turning round to run, and I\'d already... I didn\'t mean to. I did mean to. I don\'t know.'], ['Ah-Kun', 'He\'s still got his phone in his hand.']]],
    ['ask', 'kun', 'He\'s looking at you as if you\'d know what to do with it.', [
      ['"You kept me alive. That\'s all you did."', 'kun', 1, [['Ah-Kun', '...Right. Right. That\'s all I did. Can you say it again on the way back?']]],
      ['"It doesn\'t get easier. Go home."', 'kun', 2, [['Ah-Kun', 'To what? I\'d only be sitting there thinking about it. I\'d rather be thinking about it with you.']]],
      ['Take the gun from his hand, and say nothing', 'kun', 3, [['Ah-Kun', '...No. Give it back. If I put it down now, I won\'t be able to pick it up. Give it back.']]]]],
    ['go', 'last', 'Take the phone out of his hand', 'Eleven calls tonight, all to one number, and no name beside it. You ring it. Somebody picks up, somewhere quiet. He breathes in, as if he\'s about to say your name. Then he hangs up.'],
    ['see', 'm:dispatch', 'Lilies. And somebody told them that you\'d be there tonight. ...I knew it, only from me. I told four people, at my own table. Four.', 'Leave the boy with you, you say? He\'s asked me already. He\'s never asked me for anything. Look after him.'],
  ], after: ['Ah-Kun', 'I told my mum that I\'d been promoted.'] },

  { t: 'Fourteen padlocks', zh: '十四把鎖', c: '#ff4fb0', cast: ['swallow', 'kun'], pay: 800, call: ['Swallow', 'My name\'s Swallow. I carry for the Thread. There\'s a roof with fourteen doors on it, and tonight they\'re full again. I\'m going in twenty minutes. Ms Quill says that you can shoot.'], do: V => [
    ['scene', 'here', [['Swallow', 'It\'s on a roof. Pan moves them every four nights. They\'re waiting for a van. I want to be there before the van is.'], ['Ah-Kun', 'How many people?'], ['Swallow', 'Fourteen. My sister counted them. She wrote down what each of them liked for breakfast.']]],
    ['hunt', 'The man with the keys', 7, 3, 'Pan\'s driver', 'Get up there and tell them to load up now! All of them, now!'],
    ['scene', 'last', [['Swallow', 'Fourteen keys. He\'d numbered them, with little stickers. Leave him. ...The roof. Quickly, before somebody wonders why he isn\'t answering.']]],
    ['shoot', 'cells', { n: 4, guns: 4, waves: [4, 3], heavy: 1 }, 'Pan\'s guard', 'It\'s a building site. There\'s nothing up here. Go back down, and I\'ll say that I never saw you.'],
    ['go', 'last', 'Cut the padlocks', 'One after another. Nobody comes out. They\'ve been told what happens to people who come out. Then a very small girl walks up to you, and holds out a drawing of a house.'],
    ['scene', 'here', [['Swallow', 'Thirteen. ...There are thirteen. Who\'s missing? Who is it?'], ['An old man', 'The young woman from the front desk. She used to bring the breakfast. She unlocked the stairs for us, nine days ago. Four of us got as far as the street. She stayed behind, to shut the door after us.'], ['Swallow', '...Take the little one\'s hand. Don\'t let her look on the stairs. The truck\'s in the lane. Go. We\'ll be behind you.']]],
    ['chase', 7, 'Pan\'s man', 'Stop the truck! Stop the truck, and leave the rest of them in the road!'],
    ['scene', 'place:temple', [['The temple keeper', 'They\'re in the back, behind the drums. I\'ve told them that nobody\'s knocked on that door in thirty years. It isn\'t true. But it\'s what you say.'], ['Swallow', 'Walk with me a minute. Just you.'], ['Swallow', 'You drop the magazine with your thumb and you catch it with the same hand. You don\'t look down. They teach it in one place. I carried a man out of that place, once, and he did it in his sleep.'], ['Swallow', 'You reload like a policeman.']]],
    ['ask', 'swallow', 'She isn\'t holding a gun. She has made sure that you can see that she isn\'t.', [
      ['"I am one."', 'sw', 1, [['Swallow', '...You could have lied. I\'d have half believed it.'], ['Swallow', 'I saw you with him. The grey one, by the water. I\'ve known for hours. I wanted to see whether you\'d say it.'], ['Swallow', 'I won\'t tell them. Not for you. There are thirteen people behind those drums, and you\'re the reason. That buys you tonight.']]],
      ['"I was. I don\'t know any more."', 'sw', 2, [['Swallow', 'That\'s not an answer. ...It\'s the first thing that you\'ve said that sounded like you.'], ['Swallow', 'Then work it out. Before we get to the roof. I\'d like to know who I\'m standing next to.']]],
      ['"You\'re imagining things."', 'sw', 3, [['Swallow', 'All right.'], ['Swallow', 'I\'ll keep riding with you. I\'ll keep behind you. You understand why it\'ll be behind.']]]]],
  ], after: ['Swallow', 'The little girl\'s asleep. She drew the house again. She\'s put us in it.'] },

  { t: 'White envelopes', zh: '白包', c: '#ffb01c', cast: ['hai', 'swallow'], pay: 900, call: ['Hai', 'You won\'t remember me. I used to carry you to the car when you fell asleep. Mama Lin says you\'re going to the temple tonight, for the boy. Then I\'m coming with you. I missed one. I\'m not going to miss another.'], do: V => [
    ['scene', 'place:temple', V.sold ? [['Hai', 'Nineteen. They only found his jacket. They\'ve put the jacket in the box.'], ['A woman with a green umbrella', 'You\'re from the warehouse? You worked with him? ...He said that somebody there was looking after him. He was so pleased. Was that you?'], ['Hai', 'Don\'t answer that. Just hold her hand. That\'s all there is.']] : [['Hai', 'Seventeen. He was dead before the ambulance turned round. Auntie Ho did his hair.'], ['A woman in a work coat', 'You\'re the family? He said that somebody would come if anything ever happened. I thought that he was showing off.'], ['Hai', 'Take the envelope out with both hands. Lower. Don\'t say that you\'re sorry. She\'s had sorry all night.']]],
    ['go', 'place:temple', 'Light a stick of incense', 'The smoke goes straight up. There\'s no wind at all. Behind you, one after another, four car doors open, and none of them shuts.'],
    ['scene', 'here', [['Hai', 'At a funeral. ...They\'ve come to a funeral. Get the mother inside. Get her inside!']]],
    ['shoot', 'place:temple', { now: 1, n: 4, guns: 4, waves: [4, 3], heavy: 1, boss: { n: 'The Ferryman', zh: '擺渡人', hp: 10, gun: 'pistol', flee: 1 } }, 'A man\'s voice', 'Not the old women. Only that one. I want to see the face first.'],
    ['scene', 'here', [['The Ferryman', 'It\'s true, then. It\'s the same face. I thought that I\'d mind more.'], ['The Ferryman', 'I always wondered why she hadn\'t brought a gun. It bothered me. You turn up for a thing like that, and somebody just stands there and smiles at the man behind you.'], ['The Ferryman', 'I\'ll be seeing you across, child. There\'s no hurry. Everybody pays.']]],
    ['scene', 'here', [['Hai', 'That\'s him. They call him the Ferryman. He takes people over the river. He was a policeman for twenty years. A good one, somebody told me.'], ['Hai', '"The man behind you." She was smiling at the man behind him. There were two of them. ...I\'ve always known that there were two of them.']]],
    ['ask', 'hai', 'He\'s been hit, high in the arm. He hasn\'t mentioned it.', [
      ['Tie it up for him', 'hai', 1, [['Hai', 'You do that well. She couldn\'t. She used to faint. The hardest woman in Taipei, and I had to do my own bandages.']]],
      ['"You went home. Why did you go home?"', 'hai', 2, [['Hai', 'Because I was asked to, by somebody I\'d have walked into the sea for. ...I\'ll tell you the name when you already know it. Not before. I won\'t have you kill a man on my word.']]],
      ['"We should have let him talk"', 'hai', 3, [['Hai', 'He did talk. You weren\'t listening. He\'s frightened of whoever pays him. A man like that. Think about who that would have to be.']]]]],
    ['chase', 4, 'Pan\'s man', 'He only wanted to look at you! We\'re the ones who get paid for the rest!'],
    ['scene', 'place:hospital', [['Hai', 'One of theirs is in there. They left him on the temple steps with a hole in his leg. He told the nurse that he wants to talk to Yun\'s child, and nobody else.'], ['Hai', 'And there are four men in the car park who aren\'t visiting anybody. ...I\'ll take the left.']]],
    ['shoot', 'place:hospital', { now: 1, n: 4, guns: 4, waves: [4], heavy: 1 }, 'Pan\'s man', 'We\'re only here for the one in the bed. You can have what\'s left of the hospital.'],
    ['scene', 'here', [['A man in a hospital gown', 'I drove for him, six years ago. I kept the engine running. She said good evening to me. I\'ve still got the parking ticket.'], ['A man in a hospital gown', 'He never told us who paid. He thought that it was funny. He said, the old gentleman pays for the job, and then he pays for the flowers.'], ['Hai', '...Go back to bed, son. Lock the door.']]],
    ['back'],
  ], who: 'cookery', end: ['In the temple. In front of his mother. ...Take this. It was my husband\'s. It\'s for pigs, and it\'s very loud. I never thought I\'d be glad to see somebody carry it.', 'And eat something. You\'ve got ash in your hair.'], gun: 'shotgun', after: ['Hai', 'I\'ve put my name down for tonight. All of it. Wherever you\'re going.'] },

  { t: 'Six hundred families', zh: '六百戶', c: '#2fe0ff', cast: ['swallow', 'hai', 'kun'], pay: 1200, call: ['Ruby', 'I\'m burning the book on the roof, page by page. It doesn\'t want to burn. Pan\'s just found out, and he\'s sent everybody. I need twenty minutes. Some of them are in the building already. Clear them out, and then hold the front doors. ...Take what\'s in the drawer under the shoes.'], gun: 'auto', do: V => [
    ['shoot', 'hall', { n: 4, guns: 4, waves: [4], heavy: 1 }, 'Pan\'s man', 'Everybody out! The shop\'s closed! The shop\'s under new management!'],
    ['scene', 'here', [['Hai', 'That was only the ones who couldn\'t wait. The rest are coming in by the road.'], ['Ah-Kun', 'There\'s a lady over there who hid behind a rack of umbrellas. She\'s asked me if she still has to pay.']]],
    ['scene', 'place:front', [['Swallow', 'Nine cars. I counted nine, at the bridge.'], ['Hai', 'They\'ll come from the corner, and from behind the taxis. Use the planters. Nobody goes through those doors.'], ['Ah-Kun', 'There are still people in there. On the upper floors they\'re still shopping. They don\'t know. They\'re buying socks.']]],
    ['shoot', 'place:front', { now: 1, n: 5, guns: 5, waves: [5, 4], heavy: 1, boss: { n: 'The Ferryman', zh: '擺渡人', hp: 14, gun: 'auto', flee: 1 } }, 'Pan\'s man', 'Mr Pan wants his property. The book, and the building, and whoever\'s standing in front of it.'],
    ['go', 'last', 'Pick up what he dropped', 'A watch, with a cracked face. On the back: "Twenty years. With respect, from your section. Insp. Gao." It\'s still going.'],
    ['scene', 'here', [['Hai', 'You know that name. ...No. I didn\'t ask. I only saw your face.'], ['Swallow', V.ch?.sw === 1 ? 'So that\'s who you work for. He gave the man who shot your mother a watch.' : 'Inspector Gao. That\'s a policeman. Why would Pan\'s killer have a present from a policeman?'], ['Ah-Kun', 'Look up. Look, she\'s done it.']]],
    ['scene', 'here', [['Ruby', 'That\'s the last of it. Six hundred families. They\'ll never know. They\'ll wake up tomorrow, and wait for somebody to knock, and nobody will.'], ['Ruby', 'I haven\'t done a good thing in thirty years. I\'d forgotten that nothing happens afterwards. You just stand there with soot on your hands.']]],
  ], after: ['Ruby', 'Somebody\'s left a bag of oranges at my door. No note. How do they always know?'] },

  { t: 'The ninth floor', zh: '九樓', c: '#9a6aff', cast: ['hai', 'swallow', 'kun'], pay: 1500, call: ['Mrs Page', 'Nine windows with bars, on a floor that isn\'t on the plans. If you go up to my sister now, you\'ll go with a name. I would like you to go with a clean conscience as well. They\'re all waiting for you downstairs. Bring those people out.'], do: V => [
    ['scene', 'here', [['Swallow', 'Yi-Chen\'s floor. I\'ve got her key. It was in the collar, under the card. I didn\'t tell anybody.'], ['Hai', 'The lift opens on a corridor. No cover at all. When the doors go, get out, and get flat against the wall.'], ['Ah-Kun', V.ch?.kun === 2 ? 'I\'m coming. You told me to go home once. I\'m still coming.' : 'If I\'m no good up there, just walk past me. I\'ll catch up.']]],
    ['shoot', 'nine:door', { n: 4, guns: 4, waves: [3], heavy: 1 }, 'Pan\'s guard', 'Nobody lives here. Nobody works here. Read the sign.'],
    ['shoot', 'nine:hall', { n: 3, guns: 3, waves: [3] }, 'Pan\'s guard', 'This floor\'s closed. This floor doesn\'t exist.'],
    ['shoot', 'nine:room', { n: 4, guns: 4, waves: [2], heavy: 1, tough: 1 }, 'Pan\'s guard', 'Shoot through the door! Shoot through it!'],
    ['go', 'last', 'Open the inner doors', 'Nine rooms. Nine people, sitting on the edges of nine beds, with their shoes on. On the desk there\'s a telephone, off the hook. Somebody\'s breathing, at the other end.'],
    ['scene', 'here', [['Mr Pan, on the telephone', 'Is that Yun\'s child? I thought so. You\'re making a great deal of noise on my floor.'], ['Mr Pan, on the telephone', 'Keep them. I mean it. It\'s a rounding error. At dawn I\'m buying sixty years of names from somebody who sat at your grandmother\'s right hand, and then I\'ll own every person who ever loved you.'], ['Mr Pan, on the telephone', 'I never disliked your mother. She was in the way of a car park.'], ['Swallow', 'There\'s a coat on the back of the door. It\'s hers. ...It\'s a nice coat. She was right about the coat.']]],
    ['ask', 'swallow', 'She\'s holding the coat by the shoulders, the way you\'d hold a child. In the corner, one of the guards is still breathing.', [
      ['"He\'s finished. Leave him."', 'guard', 1, [['Swallow', '...He\'s got a photograph on his key ring. All right. All right. I\'m leaving him.']]],
      ['"It\'s your choice. I won\'t say anything."', 'guard', 2, [['Swallow', 'Don\'t give me that. Don\'t you give me that to carry.'], ['Swallow', '...No. She\'d have brought him his breakfast.']]],
      ['Stand between them', 'guard', 3, [['Swallow', 'Move. ...You\'re not going to move. ...Good. Somebody ought to have stood there. For her.']]]]],
    ['chase', 8, 'Pan\'s man', 'The river road! Cut them off at the river road!'],
    ['scene', 'here', [['Hai', 'They\'re through. All nine. The temple\'s going to need more rice.'], ['Hai', 'Now you go up to her, and say it. I\'ll be at the bottom of the lift. ...This time I\'m not going home.']]],
  ], after: ['Swallow', 'It gets the sun. The flat. I went and looked. Not yet, obviously. But you can see where it\'ll come in.'] },
];

/** for the last fight: who says what on the mountain */
export const HILLTOP = {
  road: [6, 'Uncle Nine', 'I asked them to turn you back. I did ask. I want you to know that I asked them nicely.'],
  way: [['hai', 'I carried her up here once, when she\'d twisted her ankle. She sang the whole way. Badly.'], ['swallow', V => V.ch?.sw === 1 ? 'Whatever you do with that book, do it as whoever you decided to be.' : 'Whatever you do with that book, I\'d like to know your name first. The real one.'], ['kun', 'I posted the forms. On the way here. There was a box. I just thought, now or never.']],
  boss: { n: 'The Ferryman', zh: '擺渡人', hp: 18, gun: 'auto' },
  last: 'That\'s far enough. I took your mother over, and I took her gently. Put it down, and I\'ll be gentle with you.',
  won: [['The Ferryman', 'Twenty years I put them away, and twenty years they walked out. Then somebody asked me what I\'d charge.'], ['The Ferryman', 'She said your name, you know. Not his. Not mine. ...I\'d have liked to stop hearing it.']],
};
/** one more line at the end, for each way that it can go */
export const LAST = [
  { swallow: 'Swallow won\'t take a floor. She says that she\'ll carry for you, and that if you ever become Pan she\'ll be the one behind you.', hai: 'Hai\'s outside your door. I told him to go home. He looked at me, and he pulled up a chair.', kun: 'The boy came to say goodbye. Engines, in Taichung. He cried. I gave him her old watch.' },
  { swallow: 'That tall girl, Swallow, she gave evidence for eleven hours. When they asked for her sister\'s name, she stood up to say it.', hai: 'Hai walked into the station by himself. He\'d brought a toothbrush. He looked ten years younger.', kun: 'That nice boy who drove for them, he got two years, suspended. His mother brought me persimmons.' },
  { swallow: 'The tall girl was here. She\'s taken a flat. She says that it gets the sun.', hai: 'Hai\'s gone to see his grandson. He asked me what one takes. I said, take fruit. Take anything.', kun: 'The boy\'s on the early train to Taichung. He\'s sent me a photograph of an engine.' },
];

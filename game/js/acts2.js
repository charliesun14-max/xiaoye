// The new missions of Acts Four, Five and Seven. How steps are written: missions.js and acts1.js.
const PI = Math.PI;

export const SPOTS2 = { doc: [427.4, 95, 'The doctor\'s hut on Elephant Mountain'], start: [19, 15.6, 'The start of the race'], front2: [-47, 9.6, 'The front of Yeguang City'], pent: [121.9, 60.8, 'The top of Ren\'ai Tower'], lampS: [-363, 229.6, 'The lamp', 1] };
export const FOLK2 = {
  'Mr. Lu': { hair: '#2a2624', shirt: '#d8d4cc', sleeve: 1, vest: '#3a3f4a', pants: '#23262e', glasses: 1, wide: 1.12, h: .97 },
  'Brother Mao': { hair: '#17141a', shirt: '#7a2a8a', sleeve: 1, pants: '#17181c', wide: 1.2, h: 1.02 },
  'A teenager with a helmet': { hair: '#17141a', shirt: '#d8a81c', pants: '#2a2f3a', h: .92 },
  'Uncle Lin': { hair: '#4a4644', shirt: '#8fb0c8', pants: '#3a3f4a', wide: 1.12, cap: '#33435c' },
  'Dr. Kao': { hair: '#d8d8d8', shirt: '#6a5a4a', sleeve: 1, vest: '#4a4038', pants: '#3a3630', glasses: 1, h: .96 },
  'Uncle Chief': { hair: '#5a5654', shirt: '#2a2c33', sleeve: 1, vest: '#1c1e24', pants: '#1c1e24', wide: 1.15, h: 1.03, grim: 1 },
  Kiki: { hair: '#3a1c18', bun: 1, shirt: '#e0508a', pants: '#23262e', h: .97 },
  'A little girl': { hair: '#1a1416', bun: 1, shirt: '#ffd31c', pants: '#4a5a8a', h: .62 }, 'A little boy': { hair: '#1a1416', shirt: '#3f9f6f', pants: '#2a2f3a', h: .58 }, 'Another little boy': { hair: '#2a1c18', shirt: '#d8412c', pants: '#2a2f3a', h: .66 },
  'Mr. Pan': { hair: '#23201f', shirt: '#e8e4da', sleeve: 1, vest: '#23283a', pants: '#1c2030', h: 1.02, wide: 1.05 },
};

/** Act Four, first */
export const banker = {
  t: 'The banker', zh: '銀行家', c: '#2fe0ff', cast: ['hai', 'swallow'], pay: 1000,
  call: ['Velvet', 'It\'s Velvet, from the karaoke place upstairs. Pan\'s banker is singing in my best room, Mr. Lu, and he\'s drunk, and he\'s bragging. He\'s bought up the loans of six hundred families, and he\'s flying out with the contracts tonight. If he gets them to the bank, Pan owns all those people\'s homes by morning. There\'s a helicopter out on the river platform. Can anybody in this family fly?'],
  do: () => [
    ['scene', 'place:pier', [['Hai', 'I called in a favor and got the guard to go home. It\'s fueled up, out at the end of the pier.'], ['Swallow', 'Lu\'s the one who paid eight million for a girl of twenty-two. I\'ve been hoping I\'d get to meet him.']]],
    ['take', 'heli', [-425, 0, PI / 2], 'Get in the helicopter', { c: '#23262e' }],
    ['hunt', 'Mr. Lu\'s helicopter', 10, 2, 'Mr. Lu\'s pilot', 'There\'s a helicopter behind us! Mr. Lu, sir, please sit down!', { by: 'heli' }],
    ['radio', [['Swallow', 'His engine\'s smoking. He\'s going down onto that tower, the one with the pad on the roof. That\'s where he lives.'], ['Hai', 'Set it down gently. I\'ve got a daughter.']]],
    ['ride', 'place:pent', 'Land on top of Ren\'ai Tower', { r: 9 }],
    ['scene', 'here', [['Mr. Lu', 'Stop! Stop. I\'m a banker! I\'ve never even held a gun! I just do the paperwork!'], ['Swallow', 'You did the paperwork for my sister. Lin Yi-Chen. You signed the letter that fired her, and it was dated the day after she died.'], ['Mr. Lu', 'I sign forty of those a week. I don\'t read them. ...I don\'t read them. Oh, God.'], ['Hai', 'The contracts. All six hundred.']]],
    ['go', 'here', 'Take the briefcase', 'The contracts are in order, by street. Somebody\'s written notes in the margins in green ink. "Widow, will sign anything." "Has a kid in the hospital, wait until Friday." It\'s Lu\'s handwriting.'],
    ['ask', 'swallow', 'Mr. Lu\'s sitting on the edge of the pad, crying, with his shoes in his hands. Swallow hasn\'t put her gun away.', [
      ['"He\'s not worth it. Let him go."', 'lu', 1, [['Swallow', 'I know he isn\'t. ...Take the stairs, Mr. Lu. All thirty floors. And when you get to the bottom, don\'t go home. They\'ll be there.']]],
      ['"Make him call the prosecutor"', 'lu', 2, [['Mr. Lu', 'They\'ll kill me. Pan will have me killed.'], ['Swallow', 'Then talk fast. Here, I\'ll dial.']]],
      ['Take the keys to his apartment', 'lu', 3, [['Mr. Lu', 'Take it. Take the apartment. The bank paid for it, it isn\'t even in my name. Please, just let me go home. ...I guess I don\'t have a home.']]]]],
    ['scene', 'here', [['Hai', 'His apartment\'s right under us. It\'s registered to a company that doesn\'t exist, so nobody\'s going to come looking for it. Your mother always said to have a place with two ways out. This one\'s got a helicopter.']]],
    ['home', 'pent'],
  ],
  after: ['Ruby', 'You brought me the contracts? All of them? ...Then I\'ve only got one more book to burn. Let me think about it. I\'ve been writing in that book for thirty years.'],
};

/** Act Four, second */
export const lap = {
  t: 'One lap', zh: '一圈', c: '#2fe0ff', cast: ['swallow', 'hai', 'kun'], pay: 950,
  call: ['Zed', 'It\'s Zed, from the arcade. One of our own lenders, Brother Mao, has started selling people\'s debts to Pan. He\'s got a sixteen-year-old\'s loan, and he wants the kid\'s mom\'s shop for it. I tried to buy it back. He laughed. But he\'ll race you for it, one lap, cars. He\'s never lost. There\'s a car for you at the crossing under the train tracks.'],
  do: V => [
    ['scene', 'place:start', [['Brother Mao', 'You\'re Yun\'s kid? I thought you\'d be taller. Okay, it\'s simple. One lap, back to here. If you win, you get the kid\'s loan. If I win, I get his mom\'s shop, and you tell Ruby to stay out of my business.'], ['A teenager with a helmet', 'I only borrowed it for a scooter. It was for work. It was nine thousand, and now it\'s two hundred thousand. I don\'t understand how it\'s two hundred thousand.'], ['Hai', 'I\'ll stand next to the kid. You drive.']]],
    ['take', 'coupe', [21, 9.6, PI / 2], 'Get in the car', { c: '#e8ecf0' }],
    ['run', 'lap', 'Win the race'],
    ['scene', 'place:start', [['Brother Mao', '...No. No, you cut the corner by the park. I\'m keeping the paper. And I\'m calling Mr. Pan.'], ['Swallow', 'Get down. His hand\'s gone in his jacket.']]],
    ['shoot', 'place:start', { now: 1, n: 5, guns: 5, waves: [3], heavy: 1 }, 'Brother Mao\'s man', 'Boss says nobody leaves! Shoot the tires first!'],
    ['go', 'last', 'Pick up the loan', 'It\'s one sheet of paper. Nine thousand, for a used scooter. The interest is written in by hand, a new number every week, and the last one doesn\'t fit on the line.'],
    ['scene', 'here', [['A teenager with a helmet', 'Can I tear it up? Can I do it? ...I thought it\'d be harder to tear.'], ['A teenager with a helmet', 'There\'s a guy lying over there. He was talking to me a minute ago. He asked me what kind of bike it was.'], ['Hai', 'Don\'t look at him, son. Look at me. Where\'s your mother\'s shop? ...Good. Which way is that? ...Good. We\'ll walk you.']]],
  ],
  after: ['Zed', 'Mao\'s in surgery. They don\'t think he\'ll keep the leg. I grew up with him. He taught me to ride a bike. ...I\'m just telling you. You did right.'],
};

/** Act Five, first: the taxi your mother took */
export const fare = {
  t: 'The last fare', zh: '最後一趟', c: '#9a6aff', cast: ['hai', 'swallow'], pay: 1100,
  call: ['Uncle Lin', 'This is Lin. I drive a taxi. We\'ve met, under the train tracks. ...I never told you that I\'m the one who drove your mother to the fish market that night. I\'ve never told anybody all of it. If you drive, I\'ll sit in the back, and I\'ll tell you while we go. I can\'t do it if I have to look at your face.'],
  do: () => [
    ['scene', 'place:taxi', [['Uncle Lin', 'It\'s the same car. I should\'ve gotten rid of it. I just keep fixing it.'], ['Uncle Lin', 'You take the wheel. Go the same way I took her. I\'ll tell you where to turn, but I think you know.'], ['Hai', 'I\'ll be right behind you. ...I\'d like to hear it too, Mr. Lin. Leave your radio on.']]],
    ['take', 'taxi', [9.6, 47, 0], 'Drive Uncle Lin\'s taxi', { c: '#f5b81a', pax: 'Uncle Lin' }],
    ['radio', [['Uncle Lin', 'She got in at the front of the mall, at ten to two. She was by herself. She said, "The old fish market, please," like it was the airport.'], ['Uncle Lin', 'She had a box of matches in her hand, and she kept turning it over. I asked if she wanted to smoke. She said, "No, they\'re a present."'], ['Uncle Lin', 'She asked if I had kids. I told her I had two. She said, "I\'ve got one. We\'re going on a trip."']]],
    ['chase', 6, 'Pan\'s man', 'That\'s the old man\'s taxi! Pan says he doesn\'t get to tell that story!', { by: 'car' }],
    ['radio', [['Uncle Lin', 'They\'ve followed me before. Six years ago, for about a month. That\'s how I knew that what I saw was worth something.']]],
    ['ride', 'place:fish', 'Take him to the old fish market', { r: 26 }],
    ['scene', 'place:lampS', [['Uncle Lin', 'I parked right there. She paid me, and she told me to keep the change. Then she said, "If I\'m not back in ten minutes, go home, Mr. Lin. Don\'t wait for me." She\'d read my name off the license.'], ['Uncle Lin', 'There was an old man standing under that lamp, with a pipe. He gave me a wave, a friendly one, like you\'d do for a neighbor. Like he was saying, it\'s okay, I\'ve got her from here. So I thought, good, she\'s got family here.'], ['Uncle Lin', 'I waited nine minutes. Then I went home. I was on the bridge when I heard it. ...Nine. I\'ve counted that last minute every single night.'], ['Hai', 'An old man with a pipe, who waves like family. ...I know who that is. You know who it is, too.']]],
    ['ask', 'n:Uncle Lin', 'He\'s holding his cap in both hands. He\'s waited six years for you to say something.', [
      ['"She told you to go home. You did what she asked."', 'lin', 1, [['Uncle Lin', '...I did, didn\'t I? She did say that. ...Nobody ever put it like that. I\'m going to sit here for a while, if that\'s okay.']]],
      ['"You should\'ve told somebody"', 'lin', 2, [['Uncle Lin', 'I know. I did tell somebody. I told an inspector, a man with gray hair. He thanked me, and he gave me his umbrella, because it was raining. And the next day they started following me.']]],
      ['Ask him to drive you home', 'lin', 3, [['Uncle Lin', '...Yes. Yes, I\'d like that. I\'ll take the long way. No charge.']]]]],
  ],
  after: ['Uncle Lin', 'I slept. Four hours, in the car, with the window open. When I woke up I\'d forgotten about it. Just for a second. That hasn\'t happened before.'],
};

/** Act Five, second */
export const doctor = {
  t: 'The doctor on the hill', zh: '山上的醫生', c: '#9a6aff', cast: ['hai'], pay: 1200,
  call: ['Uncle Chief', 'It\'s Chief. Your grandmother collapsed. It\'s her heart. She won\'t go to a hospital, because Pan\'s people run the hospital board, and she\'s right. She wants Dr. Kao. He hasn\'t come down off Elephant Mountain in six years, and he doesn\'t answer his phone. Take her car, it\'s out front. Bring him back. Don\'t ask him nicely.'],
  do: () => [
    ['take', 'sedan', [-47, 10.3, PI / 2], 'Take Grandmother\'s car', { c: '#17191d' }],
    ['radio', [['Hai', 'I used to drive this car. She never said a word in the back seat. But if I took a corner too fast, she\'d tap the window once with her ring.']]],
    ['ride', 'place:doc', 'Drive up Elephant Mountain to the doctor\'s hut', { r: 20 }],
    ['scene', 'place:doc', [['Dr. Kao', 'I\'m retired. Go away. ...You\'re Yun\'s child. I thought you\'d come sooner. Did you bring a gun? ...Of course you did.'], ['Dr. Kao', 'I signed your mother\'s death certificate. A police inspector stood next to me while I did it, and there was one thing he told me to leave out. So I left it out, and I moved up here, and I haven\'t treated anybody since.'], ['Dr. Kao', 'She was shot at twelve minutes past two. The ambulance was called at one minute past. Eleven minutes before she needed it. And the call came from a police radio.'], ['Hai', 'So the police knew. They knew it was going to happen, and all they did was call an ambulance.'], ['Dr. Kao', 'I\'ll get my bag. I drink, by the way. Not today. I just think you should know that before you drive me anywhere.']]],
    ['take', 'sedan', 0, 'Get back in the car', { pax: 'Dr. Kao' }],
    ['ride', 'place:front2', 'Get the doctor to Yeguang City', { sec: 150, r: 14, late: 'It took too long. She\'s still breathing, but only just. Try again, and don\'t stop for anything.', chase: [5, 'Pan\'s man', 'That\'s the old lady\'s car! If the doctor doesn\'t get there, we don\'t have to do anything!'] }],
    ['see', 'm:gran', 'Don\'t hover. I\'m not dead yet. Dr. Kao says I\'ve got until morning if I sit still, and I told him that\'s all I need.', 'Your mother used to sit there on the end of my bed when I was sick. She\'d read me the prices of vegetables out of the newspaper. She said it was the only honest thing in it.', 'I was hard on her. I thought that if I was hard, she\'d be hard too, and then nobody could hurt her. It doesn\'t work that way. ...Go and see Page. Get the last vote. I\'d like to still be here when you come back.'],
    ['scene', 'here', [['Dr. Kao', 'Here, take the key to my hut. I\'m not going back up there. I went there to hide, and it turns out it\'s just a cold room with a good view.'], ['Dr. Kao', 'There\'s a bed, and wood for the stove. If you ever need to be somewhere nobody can find you, I can promise you that it works.']]],
    ['home', 'hut'],
  ],
  after: ['Dr. Kao', 'She\'s asleep. It\'s only holding because she\'s stubborn. I\'ve told her that. She said, "Then keep annoying me." I\'ll stay until morning.'],
};

/** Act Seven. Uncle Nine has given you the ledger, and it's four in the morning */
export const four = {
  t: 'Four o\'clock', zh: '四點', c: '#ff3a4a', cast: ['hai', 'swallow', 'kun'], pay: 0,
  call: ['Uncle Chief', 'They came early! They\'re in the building! They came in through the parking garage, there must be sixty of them. We\'re holding the stairs on five. The kids are still on four, with Kiki. Your grandmother won\'t leave the roof. Where are you?'],
  do: () => [
    ['scene', 'here', [['Hai', 'It\'s twenty minutes by road, and they\'ll be watching the road.'], ['Ah-Kun', 'Um. There\'s a helicopter coming.'], ['Swallow', 'That\'s Pan\'s. That\'s the money, for Nine. ...Let them land.']]],
    ['come', 'heli', [437.5, 88, -PI / 2], 'Pan\'s pilot', 'Whoa, whoa, whoa! I just fly it! I just fly it! You want it? Take it! The key\'s in it!'],
    ['take', 'heli', 0, 'Get in Pan\'s helicopter', { c: '#5a1f6a' }],
    ['radio', [['Hai', 'I can see it from here. The fourth floor\'s burning. ...That\'s where the kids are.'], ['Swallow', 'You\'ve got the ledger inside your jacket. And Yang\'s book. And eleven notebooks. If this thing goes in the river, they all died for nothing. Fly it nicely.'], ['Leo', 'It\'s Leo! I can hear you, I\'ve got you on the radio! Land on our roof, by the lanterns! I\'m turning on every light we\'ve got!']]],
    ['ride', 'sky', 'Land on the roof of Yeguang City', { r: 16 }],
    ['see', 'm:gran', 'You flew here. ...Sit down before you fall down. Whose blood is that? ...The Korean woman\'s. I see.', 'So it was Nine. And you didn\'t kill him. ...No, don\'t explain it to me. I\'m just looking at you.', 'I\'m staying in this chair. I\'ve got a view of the whole city, and a gun under the blanket. Go down and get those children out of my house.'],
    ['shoot', 'hall:5', { n: 5, guns: 5, waves: [4], heavy: 1 }, 'Pan\'s man', 'They\'re on the top floor! Finish it! Mr. Pan wants the old lady alive!'],
    ['scene', 'here', [['Uncle Chief', 'We\'ve lost Ah-Wei. He shouldn\'t even have been here, he had stitches. We\'ve lost both the night porters. Old Hung went down the stairs at them with a mop handle. He was seventy-one.'], ['Uncle Chief', 'I\'m all right. It\'s gone through. ...I drove your mother for eleven years, and the one night it mattered, I stayed home. I\'m not going anywhere. We\'ve got the stairs. You get to the kids.']]],
  ],
};
export const stairs = {
  t: 'The way out', zh: '後門', c: '#ff3a4a', cast: ['hai', 'swallow', 'kun'], pay: 0,
  call: ['Kiki', 'It\'s Kiki. I\'ve got eleven kids under the mirrors in the dance studio on four, and I\'ve told them we\'re rehearsing. I can take them down the fire stairs and out through the park. But somebody\'s got to clear the hallway first. Please hurry. The little one\'s starting to figure it out.'],
  do: () => [
    ['shoot', 'hall:4', { n: 5, guns: 5, waves: [4], heavy: 1 }, 'Pan\'s man', 'Check every room on this floor! There\'s supposed to be kids up here!'],
    ['see', 'm:dance', 'Eleven. I\'ve counted them four times. ...Okay, everybody, shoes on. Like we practiced. Hold on to the one in front. If you see somebody lying down, they\'re asleep. We don\'t wake them.', 'There are men out in the park, by the gate. I saw their cigarettes. If you can get rid of them, I\'ll bring the kids down as soon as it stops.', 'I\'ve taught this dance for five years. I always hoped that nobody would ever have to do it.'],
    ['shoot', 'hall', { n: 5, guns: 5, waves: [4], heavy: 1 }, 'Pan\'s man', 'They\'re coming down! Watch the escalators!'],
    ['shoot', 'stamp:park', { n: 5, guns: 5, waves: [4], heavy: 1 }, 'Pan\'s man', 'Anybody who comes out that back door, you stop them. I don\'t care how small they are.'],
    ['scene', 'here', [['Kiki', 'Last part. Eyes on the back of the head in front. ...That\'s it. Don\'t look over there. Look at me. That\'s it.'], ['A little girl', 'Are you the one who was gone? Auntie Kiki said you\'d be at the gate. ...Why are all those people asleep?'], ['A little boy', 'My ears hurt. Is it going to be loud again?'], ['Kiki', 'Nine, ten, eleven. There\'s a van around the corner. ...Give me a second. I\'m going to throw up, and then I\'ll drive.']]],
    ['ask', 'hai', 'Hai\'s watching the van until its lights are gone.', [
      ['"You did it. They all got out."', 'kids', 1, [['Hai', 'Eleven of them. I\'ve been carrying one night around for six years. ...That helps. I didn\'t think it would, but it helps.']]],
      ['"Go with them, Hai. Keep them safe."', 'kids', 2, [['Hai', 'I promised I\'d stay next to you, wherever you went. ...Don\'t ask me again. Because I\'d say yes.']]],
      ['Say nothing, and stand with him', 'kids', 3, [['Hai', '...Yeah. Me too.']]]]],
  ],
};
export const river = {
  t: 'The river', zh: '江上', c: '#ff3a4a', cast: ['hai', 'swallow', 'kun'], pay: 0,
  call: ['Leo', 'His people are running! They\'re running! We\'re holding the whole building! ...Pan\'s not with them, though. His car just went through the light at the river, doing about a hundred. He\'s got a boat at the middle pier. If he gets under the bridge, he\'s gone. Go! GO!'],
  do: () => [
    ['shoot', 'place:pier', { n: 4, guns: 4, waves: [3], heavy: 1 }, 'Pan\'s man', 'Hold them here! Mr. Pan needs five minutes!'],
    ['take', 'speed', [-396, 3.6, PI / 2], 'Get in the speedboat', { c: '#e8ecf0' }],
    ['hunt', 'Mr. Pan', 14, 4, 'Mr. Pan, on the radio', 'I\'ll give you the building! Do you hear me? You can keep the building! I\'ll give you ten of them!', { by: 'boat' }],
    ['radio', [['Swallow', 'His engine\'s on fire. He\'s gone in. ...He can\'t swim. Look at him. He can\'t swim.'], ['Hai', 'It\'s up to you. Nobody would ever ask.'], ['Swallow', '...Get the hook. Come on. Get the hook, before I think about it.'], ['Hai', 'Got him. He\'s breathing. ...He\'s got hold of my sleeve. He won\'t let go of my sleeve.']]],
    ['ride', 'place:boatS', 'Take him to the south pier', { r: 15 }],
    ['scene', 'place:pierS', [['Mr. Pan', 'You pulled me out. ...You\'re not stupid, so you want something. What do you want? Everybody wants something. I\'ve never met anybody who didn\'t.'], ['Mr. Pan', 'Your mother didn\'t. That was the problem. I offered her nine different things. She made me tea, and she said no nine times.'], ['Swallow', 'Lin Yi-Chen. She worked at your front desk. She had a nice coat. Say her name.'], ['Mr. Pan', 'I don\'t... I had two hundred people working for me. ...Lin Yi-Chen. Okay? Lin Yi-Chen.'], ['Swallow', 'Again. You\'re going to keep saying it until you remember her.']]],
    ['go', 'last', 'Tie him to the pier', 'You tie him to the post that your family\'s boats have used for sixty years. He\'s still talking. He\'s offering you a building now, and he\'s crying, and he doesn\'t seem to notice. A little way down the shore, the lamp at the old fish market is on.'],
  ],
};
export const gao = {
  t: 'The lamp', zh: '燈', c: '#ff3a4a', cast: ['hai', 'swallow', 'kun'], pay: 0,
  call: ['Inspector Gao', 'You\'ve got the ledger. Nine told me before you\'d even left the mountain. I\'m at the lamp. You know which one. Let\'s finish this where it started. ...Just bring me the book, and then you can go home.'],
  do: V => [
    ['scene', 'place:lampS', [['Inspector Gao', 'I\'ve been standing here trying to think of how to say it. I\'ve had six years, and I still haven\'t got a good way.'], ['Inspector Gao', 'Nine called me that night. He said Pan\'s man was going to meet her here. I told myself they\'d just scare her. Then I sent a boat, and I told them to wait. I called an ambulance. And I looked at my watch.'], ['Inspector Gao', 'If I\'d stopped it, I\'d have lost Nine, and nineteen years of arrests. That\'s what I told people. That\'s what I told myself. ...You\'ve been to Shanghai. So you know I\'d already had the money by then. It was in my wife\'s name. We did the kitchen.'], ['Inspector Gao', 'You\'ve got the paper with my signature. You\'ve got the payroll. And I\'m in the ledger, four times. So I can\'t let you walk off this wharf. I\'m sorry. I put you through the academy. I came to your graduation.']]],
    ['shoot', 'place:fish', { now: 1, n: 4, guns: 4, waves: [4], heavy: 1, boss: { n: 'Inspector Gao', zh: '高警官', hp: 12, gun: 'pistol', gao: 1 } }, 'Inspector Gao', 'Get the ledger! I\'ll say Pan\'s people did it! I\'ll write the report myself!'],
    ['scene', 'here', [['Inspector Gao', '...Okay. That\'s it. I\'m empty. ...You still pull to the left. I told you about that.'], ['Inspector Gao', 'She looked at the boat, you know. Right before. She saw it out there in the dark, and she knew what it was. She waved at it.']]],
    ['ask', 'n:Inspector Gao', 'He\'s sitting against the lamp post. He\'s put his badge on the ground in front of him.', [
      ['Handcuff him to the lamp post', 'gao', 1, [['Inspector Gao', '...That\'s fair. They\'re your cuffs, aren\'t they? I gave them to you, on your first day.']]],
      ['Put your own badge next to his', 'gao', 2, [['Inspector Gao', 'You were good at it. You were the best one I ever had. ...I guess that\'s why.']]],
      ['"Say her name"', 'gao', 3, [['Inspector Gao', 'Kuei Yun. She was forty-four. She was wearing a blue coat. ...I closed her eyes. I never told anybody that. I closed her eyes, and I wrote down that I hadn\'t touched anything.']]]]],
    ['scene', 'here', [['Swallow', 'That\'s everybody. ...That\'s really everybody.'], ['Ah-Kun', 'It\'s getting light. ...My hand\'s bleeding again. It\'s fine. I\'m just saying.'], ['Hai', 'We\'ll be over by the wall. There\'s no rush. There\'s nobody left to come.']]],
    ['end'],
  ],
};

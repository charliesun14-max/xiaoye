// The new missions of Acts One, Two and Three. chapters.js puts them in order with the older ones (missions.js).
// How steps are written: see missions.js. On top of those:
//   ['take', kind, [x, z, heading], what to do, {c}]   get into this. It waits there from the moment the mission starts
//   ['ride', where, what to do, {r, sec, late, chase}]  bring it there. sec: against the clock. chase: [n, who, taunt], on the way
//   ['radio', [[who, line], …]]                         said while you keep driving. Nothing stops
//   ['away', metres, seconds]                           get clear of what you were driving. Then it goes up
//   ['come', kind, [x, z, heading], who, line]          it comes down out of the sky, and whoever flew it runs
//   ['home', which]                                     a new safehouse (safe.js)
//   ['run', which, …]                                   a race (runs.js). On when you win it
//   hunt, chase: one more thing at the end, {by: 'car' | 'boat' | 'heli'}
const PI = Math.PI;

export const SPOTS1 = {
  yard: [-347.5, 150, 'The truck yard on the wharf'], pierN: [-371, -170, 'The north pier'], pierS: [-371.5, 176, 'The south pier'], boatN: [-392, -164.8, 'The north pier'], boatS: [-390, 171, 'The south pier'], boatM: [-392, 5, 'The middle pier'],
  gate: [-141, 14.6, 'The night market gate'], wall: [-364, -16, 'The empty river wall'], air: [84, -262, 'The police helicopter pad'], pad: [-425, 0, 'The river platform'],
};
/** who turns up for one conversation */
export const FOLK1 = {
  'A nurse': { hair: '#2a1c18', bun: 1, shirt: '#bfe3e0', pants: '#bfe3e0', h: .95 },
  'Old Tu': { hair: '#d8d4cc', shirt: '#5a6a5a', sleeve: 1, pants: '#3a3630', cap: '#8a7a4a', beard: '#d8d4cc', h: .95 },
  'The bride': { hair: '#1a1416', bun: 1, shirt: '#f4f0ea', dress: 1, pants: '#e8d8cc', h: .97 },
  'A kid in a hoodie': { hair: '#17141a', shirt: '#4a4f5a', sleeve: 1, pants: '#23262e', h: .92 },
  'A young man in a wet blanket': { hair: '#17141a', shirt: '#7a8a96', sleeve: 1, wide: 1.12, pants: '#2a2f3a', h: 1 },
};

/** Act One, first: before you know anybody but Ah-Kun */
export const truck = {
  t: 'The night truck', zh: '夜車', c: '#ff5a3a', cast: ['kun'], pay: 350,
  call: ['Ah-Kun', 'It\'s Ah-Kun, from the front door. I\'ve got to take a truck across town tonight, and Pan\'s guys beat up our last two drivers. One of them has a broken jaw. Chief says you can come with me. I mean, if you want to. It\'s down at the wharf.'],
  do: () => [
    ['scene', 'place:yard', [['Ah-Kun', 'That\'s the truck. It\'s dialysis stuff, for Ren\'an Hospital. Forty people need it by the morning. The hospital\'s broke, so your family pays. Your mom set that up.'], ['Ah-Kun', 'If the truck doesn\'t get there, Pan goes on TV and says the Kueis can\'t even take care of one hospital. So he keeps stopping our trucks.'], ['Ah-Kun', 'Could you drive? I\'ve only had my license for four months, and I already hit a bus.']]],
    ['take', 'truck', [-342.6, 154, PI], 'Drive the truck', { c: '#3f7a6a' }],
    ['chase', 5, 'Pan\'s man', 'There\'s the Kuei truck! Run it off the road!', { by: 'car' }],
    ['radio', [['Ah-Kun', 'They knew which road. I only told the garage. There\'s six people in the garage. I had lunch with them.']]],
    ['ride', 'place:hospital', 'Bring the truck to Ren\'an Hospital'],
    ['scene', 'here', [['A nurse', 'Is that all of it? ...Okay. Okay, good. I\'ve had the phone in my hand for an hour. I was up to the fourth name on the list.'], ['A nurse', 'Don\'t tell me your name. If anybody asks, I\'ll say it was just here when I came on shift.'], ['Ah-Kun', 'There\'s one box in the back that isn\'t on my list. It\'s really light. Come and look.']]],
    ['go', 'last', 'Open the extra box', 'There\'s nothing in it but a phone, taped to the lid, in the middle of a call. Fifty-one minutes. Somebody\'s been listening to you the whole way across town. You can hear a TV on behind him. Then he hangs up.'],
    ['scene', 'here', [['Ah-Kun', 'That box got packed in our garage. In our own building. ...So it\'s one of us?'], ['Ah-Kun', 'Hey, those two cars weren\'t there a minute ago.']]],
    ['shoot', 'place:hospital', { now: 1, n: 4, guns: 4, waves: [3], heavy: 1 }, 'Pan\'s man', 'Burn the truck! And bring me whoever was driving it!'],
    ['scene', 'here', [['Uncle Chief, on the phone', 'The hospital called to say thank you. Then they called to say there\'s three men bleeding on their ramp, and do we want them treated. I said yes. ...The truck got there. That\'s what counts.'], ['Uncle Chief, on the phone', 'Don\'t sleep in the building tonight. If one of us is talking to Pan, then he knows which bed you\'re in. I\'ve got a container on the wharf with a cot and a lock on it. Nobody knows about it except me. Use it whenever you want.']]],
    ['home', 'wharf'],
  ],
  after: ['Ah-Kun', 'I washed the cab out. It took four buckets. I keep finding little cubes of glass in my shoes.'],
};

/** Act One, second */
export const boat = {
  t: 'The old man\'s boat', zh: '老船', c: '#ff5a3a', cast: ['kun'], pay: 400,
  call: ['Ah-Kun', 'You know the old guys who fish off the river wall? One of them\'s called Old Tu. He used to sell fish to my mom. Pan\'s guys took his boat, and he\'s been sitting on the north pier for two hours, just looking at the water. I said you\'d get it back for him. ...I probably should\'ve asked you first.'],
  do: () => [
    ['scene', 'place:pierN', [['Old Tu', 'They say I owe them rent for tying up here. I\'ve been tying up here for fifty years. I poured that concrete.'], ['Old Tu', 'I asked for it back, and one of them pushed me over. He didn\'t even push hard. That\'s what gets me. I just went down.'], ['Ah-Kun', 'We\'ll go get it, Uncle. Right? ...We\'ll go get it.']]],
    ['shoot', 'place:pierS', { n: 4, guns: 4, waves: [3] }, 'Pan\'s man', 'Pier\'s closed. This is private property now. Go fish somewhere else.'],
    ['take', 'fish', [-392, 180.2, PI / 2], 'Get on Old Tu\'s boat', { c: '#c86a2a' }],
    ['radio', [['Ah-Kun', 'Okay. I should\'ve told you before. I can\'t swim.']]],
    ['chase', 4, 'Pan\'s man', 'That\'s our boat now! Bring it back, or we\'ll sink it with you on it!', { by: 'boat' }],
    ['ride', 'place:boatN', 'Take the boat home to the north pier', { r: 13 }],
    ['scene', 'place:pierN', [['Old Tu', 'You\'ve got blood on my deck. It\'ll come off, it\'s only fish blood that doesn\'t. ...Sit down a minute. You\'re Yun\'s kid. I\'ve been trying to decide whether to tell you something.'], ['Old Tu', 'I was out on the water the night your mother was shot. There was a police boat sitting off the fish market with all its lights off. I thought, that\'s funny, what are they waiting for? Then I heard one shot. And then they turned their lights on.'], ['Old Tu', 'So they were there before it happened. I told that to the inspector, a man with gray hair, very polite. He wrote it all down. I never saw a word of it in the paper.'], ['Ah-Kun', 'The police were already there? Then why didn\'t they stop it?']]],
  ],
  after: ['Ah-Kun', 'Old Tu gave me a fish. I took it home. My mom asked me where I got it, and I said work, and she looked at my shirt.'],
};

/** Act Two, first */
export const wedding = {
  t: 'The wedding', zh: '婚禮', c: '#ff4fb0', cast: ['kun'], pay: 600,
  call: ['Coco', 'Hi, it\'s Coco, from the salon on the second floor. There\'s a wedding at Xinyi Plaza tonight, and the bride\'s twenty-two. Her father owes money to Pan\'s banker, a man named Lu, so he\'s giving Lu his daughter instead. She wants out. I made her a passport. I need somebody who can drive fast. There\'s a red car waiting for you out front.'],
  do: V => [
    ['take', 'coupe', [-61, 10.3, PI / 2], 'Get in the red car', { c: '#c81e3a' }],
    ['ride', 'place:tower', 'Drive to the wedding at Xinyi Plaza'],
    ['scene', 'place:tower', [['The bride', 'Did Coco send you? I\'ve got about two minutes. They think I\'m fixing my makeup.'], ['The bride', 'My dad\'s in there. He cried when he signed the papers. But he still signed them.'], ['Ah-Kun', 'She can have my seat. I\'ll follow you on the scooter. ...Go, go, that guy with the earpiece is looking right at us!']]],
    ['take', 'coupe', 0, 'Get back in the car', { pax: 'The bride' }],
    ['chase', 6, 'Mr. Lu\'s driver', 'She\'s in the red car! Mr. Lu paid eight million for her!', { by: 'car' }],
    ['radio', [['The bride', 'I left the ring in the soap dish. I should\'ve kept it. I\'ve got eleven hundred dollars and a pair of flats.'], ['Ah-Kun', 'I called Old Tu. He\'s bringing his boat to the south pier. He says he owes you one.']]],
    ['ride', 'place:pierS', 'Take her to the south pier', { r: 16 }],
    ['scene', 'place:pierS', [['Old Tu', 'Is this her? Mind the rope. It\'s six hours, and it\'ll be rough past the point. There\'s a bucket, and there\'s a coat.'], ['The bride', 'Coco left the name blank on the passport. She told me to pick one. My dad picked my name, and then he picked my husband. I don\'t know how to pick anything.']]],
    ['ask', 'n:The bride', 'She holds the passport out to you, and a pen. "What would you write?"', [
      ['"Yun. It was my mother\'s."', 'bride', 1, [['The bride', 'Yun. ...That\'s pretty. Was she nice? ...I\'ll take care of it. I promise.']]],
      ['"Something nobody will remember"', 'bride', 2, [['The bride', 'Lin Mei. There were three of them in my class. ...Yeah. I couldn\'t tell you a thing about any of them.']]],
      ['Give her back the pen', 'bride', 3, [['The bride', '...Don\'t look. ...I wrote it. I\'m not going to tell you what it is. ...My hand\'s shaking. Look at that handwriting.']]]]],
    ['scene', 'here', [['Ah-Kun', 'Her dad\'s still got to pay that eight million. I keep thinking about that. She\'s out, and he\'s still in there with those people, eating cake.']]],
  ],
  after: V => ['Coco', V.ch?.bride === 1 ? 'She got across. She sent me a picture of the passport. Did you give her that name? ...That was a good thing to do.' : 'She got across. She threw up the whole way, and then she ate two breakfasts. Her father\'s in the hospital. She doesn\'t know. I haven\'t decided.'],
};

/** Act Two, second */
export const names = {
  t: 'Nine hundred names', zh: '九百個名字', c: '#ff4fb0', cast: ['kun'], pay: 700,
  call: ['Ms. Quill', 'This is Ms. Quill, on the second floor. I\'ve given nine hundred people new names, and I kept one list of who they used to be. I know. It was stupid. I was proud of them. The police found it tonight. It\'s in a case, in their helicopter, on the pad behind the Minquan precinct, and it leaves for headquarters within the hour. If they read it, all nine hundred of them will be found.'],
  do: () => [
    ['scene', 'place:air', [['Ah-Kun', 'So it\'s in that helicopter. And that\'s the police station. Right there. With the lights on.'], ['Ah-Kun', 'You can fly one of those? Where did you learn to fly one of those? ...You know what, don\'t tell me.']]],
    ['take', 'pheli', [78, -276, PI], 'Steal the police helicopter', { c: '#ffffff', heat: 3 }],
    ['radio', [['Police radio', 'Air Two, this is dispatch, who\'s flying? Air Two, you aren\'t cleared to leave. ...Who is this?'], ['Ah-Kun', 'Is it supposed to shake like that? Don\'t answer. Watch the... watch the crane. WATCH THE CRANE.'], ['Police radio', 'All units, Air Two\'s been taken. Pilot unknown. Whoever it is, they did the checklist. Somebody trained them.']]],
    ['lose'],
    ['ride', 'place:pad', 'Land on the platform in the river', { r: 9 }],
    ['go', 'here', 'Open the case', 'A school notebook, gone soft at the corners. Nine hundred and two names, all in Ms. Quill\'s small handwriting. The old name on the left, the new one on the right. Some have a line through them. Those ones died.'],
    ['scene', 'here', [['Ah-Kun', 'Look at the last two. "Kuei Yun." That\'s your mom. And under her, that\'s you.'], ['Ah-Kun', 'There\'s a date. It\'s the week she died. She was getting new passports made. One for her, and one for you. ...She was going to leave. She was going to take you with her.']]],
    ['ask', 'kun', 'The notebook\'s open on the last page. Nine hundred people are in it, and two of them never got to go.', [
      ['Burn the whole notebook', 'list', 1, [['Ah-Kun', 'I\'ve got a lighter. ...It doesn\'t burn easy, does it? You have to do it a page at a time.']]],
      ['Tear out the last page, and burn the rest', 'list', 2, [['Ah-Kun', 'Yeah. I\'d keep it, too. Put it somewhere dry.']]],
      ['Give it back to Ms. Quill', 'list', 3, [['Ah-Kun', 'She\'ll just hide it better next time. ...I guess it\'s hers, though. It\'s nine hundred people who only exist because of her.']]]]],
  ],
  after: V => ['Ms. Quill', V.ch?.list === 3 ? 'It\'s back in my hands, and it\'s going in the stove. You could\'ve read it. I\'d like to think you didn\'t. ...But if you got as far as the last page, come and see me.' : 'Then nobody can ever find them, and that includes me. Good. ...If you got as far as the last page, come and see me. There\'s something I should\'ve told you.'],
};

/** Act Three, first: Swallow is with you from here on */
export const gas = {
  t: 'The gas truck', zh: '瓦斯車', c: '#ffb01c', cast: ['swallow', 'kun'], pay: 800,
  call: ['Swallow', 'It\'s Swallow. Get to the front gate of the night market, right now. Somebody parked a truck full of propane across it ten minutes ago and walked away. There\'s a phone wired up under the seat, and it\'s counting down. There are two hundred people eating dinner behind me.'],
  do: () => [
    ['scene', 'place:gate', [['Swallow', 'Mama Lin wouldn\'t pay Pan this month. This is what he does when people don\'t pay.'], ['Swallow', 'I can\'t stop it. I looked, and I don\'t know what I\'m looking at. But it\'s on the truck. If the truck\'s down at the river when it goes, then it\'s only a truck.'], ['Ah-Kun', 'I\'ll get them moving. If I say bomb, they\'ll run, and somebody\'s going to get stepped on. I\'ll say it\'s a health inspection.']]],
    ['take', 'truck', [-150, 9.6, -PI / 2], 'Drive the truck to the river', { c: '#d8b41c', heat: 0 }],
    ['ride', 'place:wall', 'Get the truck to the river wall', { sec: 75, r: 12, late: 'The timer ran out before you got to the river. You were lucky it was only you.' }],
    ['away', 24, 11],
    ['scene', 'here', [['Swallow', 'Can you hear me? Nod if you can hear me. ...Nobody\'s hurt. It took the windows out of six buildings, and nobody\'s hurt. You\'ve got glass in your hair. Don\'t rub it.'], ['Swallow', 'I took a picture of the last number that phone called. It\'s two streets away, and it\'s moving.']]],
    ['hunt', 'The one who parked it', 7, 3, 'Pan\'s man', 'Keep going, kid! We\'ll take care of these people!'],
    ['scene', 'last', [['A kid in a hoodie', 'Don\'t shoot. Please don\'t shoot me. I didn\'t know what was in it! He gave me two thousand dollars to park a truck!'], ['A kid in a hoodie', 'Then I heard it on the scanner, and I tried to call and tell somebody, but I didn\'t know who to call.'], ['Swallow', 'How old are you? ...Never mind. You\'re old enough to know what propane smells like.']]],
    ['ask', 'swallow', 'He\'s about sixteen. He\'s still holding the two thousand dollars.', [
      ['"Go home. Don\'t ever take money from Pan again."', 'boy', 1, [['A kid in a hoodie', 'Okay. Okay. Thank you. I\'m sorry. I\'m really sorry.'], ['Swallow', 'I hope you\'re right about him. I was about to say the same thing, so I hope we\'re both right.']]],
      ['Send him to work for Mama Lin', 'boy', 2, [['A kid in a hoodie', 'The lady with the kitchen? The one the truck was for? ...I can\'t look at her.'], ['Swallow', 'That\'s exactly why you\'re going. She\'ll feed you first. That\'s the worst part.']]],
      ['Take the money, and make him watch the market', 'boy', 3, [['Swallow', 'See the woman with the stroller? She was eight feet from it. Go and stand where she was standing. ...Okay. Now you can go home.']]]]],
  ],
  after: V => ['Mama Lin', V.ch?.boy === 2 ? 'A boy just came in and started washing my pots. He won\'t look at me, and he won\'t stop crying. Is this yours? ...He\'s doing a good job on the pots.' : 'Swallow told me what was in that truck. I\'ve been in this kitchen for forty years, and tonight I had to sit down. Thank you. Come and eat.'],
};

/** Act Three, second */
export const nightboat = {
  t: 'The night boat', zh: '夜航', c: '#ffb01c', cast: ['swallow', 'kun'], pay: 850,
  call: ['Swallow', 'It\'s Swallow. Old Tu just called me from the river. There\'s a boat going downstream with no lights on, and when it passed him he heard people banging on the inside of it. I think Pan\'s shipping them out tonight. Meet me at the middle pier. We need something fast.'],
  do: () => [
    ['scene', 'place:pier', [['Swallow', 'They tell people there\'s a job overseas. They take their passports, and then they own them. My sister used to type up the lists.'], ['Swallow', 'There are three boats with guns around it. Take the red speedboat. I\'ll shoot, you drive.']]],
    ['take', 'speed', [-386, 3.6, PI / 2], 'Get in the speedboat', { c: '#c8352c' }],
    ['hunt', 'The boat with no lights', 9, 3, 'Pan\'s captain', 'Somebody\'s following us! Get rid of them! And turn the radio up, I can still hear those people!', { by: 'boat' }],
    ['radio', [['Swallow', 'He jumped. Let him swim. ...Come up alongside. I can hear them. HEY! We\'re not police! We\'re getting you out!'], ['A voice under the deck', 'There\'s eleven of us! There\'s water coming in!'], ['Swallow', 'I\'ve got the hatch open. They\'re climbing across. Go easy, we\'re really low in the water.']]],
    ['ride', 'place:boatN', 'Take everyone to the north pier', { r: 13 }],
    ['scene', 'place:pierN', [['A young man in a wet blanket', 'They told us it was taking us home. I used to crew on one of these. You can feel it when it turns. It turned the wrong way.'], ['A young man in a wet blanket', 'There was a man in there with us who\'d been trying to get home for four years. He gave me his place by the hatch. He said that somebody still sets the table for him. ...He\'s okay. He\'s over there, with the fisherman.'], ['Swallow', 'Four years? ...Auntie Fang\'s son has been missing for four years. She sells fruit on the third floor. Somebody get me a phone.']]],
    ['scene', 'here', [['Old Tu', 'They can sleep in my brother\'s boathouse, and I\'ll take them up the coast in the morning. My brother\'s dead. He won\'t mind.'], ['Old Tu', 'After that it\'s yours, if you want it. The green one. There\'s a bed and a stove. Nobody goes in there. He died in it, that\'s why.']]],
    ['home', 'boat'],
  ],
  after: ['Auntie Fang', 'He\'s sitting at my table. He\'s eating. He eats with his arm around the bowl. He never used to do that. ...Four years. Thank you.'],
};

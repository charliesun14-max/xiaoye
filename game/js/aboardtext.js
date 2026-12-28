// Who walks about on the ship, and what they say: passengers, the crew while they work, the three musicians, and the voice over the speakers.
// Used by aboard.js. in: where you can meet them: i the halls and shops, c the passages with the cabins, o the open decks, w the crew's own passages.
const man = (shirt, o = {}) => ({ hair: '#1a1618', pants: '#26282d', shirt, ...o }), lady = (shirt, o = {}) => ({ f: 1, hair: '#1a1416', pants: '#dca884', shirt, ...o }), WHITE = '#f4f4f6', NAVY = '#1a2440', BLACK = '#17181c';

export const CAST = [
  { id: 'harrow', in: 'ico', who: [{ n: 'Rosamund Harrow', look: lady('#7a5a8a', { hair: '#c9c4bc', hs: 5, h: .93, wear: 'wool', sleeve: 1, pants: '#4a4650', shoe: '#3a3238', glasses: 1, seed: 'rosamund' }) }, { n: 'Anselm Harrow', look: man('#6a5a40', { hair: '#bdb8b0', h: .97, wear: 'jacket', sleeve: 1, pants: '#4a443a', glasses: 1, seed: 'anselm' }) }],
    hi: ['Fifty-two years today. He remembered at lunch. He\'ll tell you he remembered at breakfast.', 'We\'re not lost. He says we\'re not lost.', 'Are you eating properly? You look like you skip meals.'],
    q: [['What\'s the secret to fifty-two years?', ['There isn\'t one. We had one bad year in every ten, and we were always too busy that year to do anything about it.', 'He makes the tea. Write that down if you like.']], ['Is this your first cruise?', ['Our fourth. The first one was our honeymoon, and it was a cargo ship. He was in the engine room and I was seasick.', 'I still married him. Well, I already had.']]],
    talk: [['It\'s this way.', 'We came from this way.', 'Then we\'ll have seen it twice.'], ['You\'ve got your glasses on.', 'I know I\'ve got my glasses on.', 'You were looking for them.', 'I was looking for yours.'], ['Do you want to sit down?', 'Do you?', 'I asked first.'], ['We should send her a postcard.', 'She\'ll say, who sends postcards?', 'And then she\'ll put it on the fridge.']] },
  { id: 'priya', in: 'ico', who: [{ n: 'Priya', look: lady('#c98a2a', { hair: '#17141a', long: 1, wear: 'jacket', sleeve: 1, pants: '#2f3a52', shoe: '#e4e2dc', skin: '#b98055', seed: 'priya' }) }, { n: 'Kiran', kid: 1, look: { hair: '#17141a', shirt: '#2f8ad0', pants: '#3a3f4a', shoe: '#e4e2dc', h: .7, skin: '#b98055', seed: 'kiran' } }],
    hi: ['He wants to know how many lights there are on this ship. I said ten thousand. He\'s counting.', 'Sorry, was he in your way? He walks like he\'s driving something.', 'If you see a small boy with a cookie in each hand, that\'s mine.'],
    q: [['How many has he counted?', ['Two hundred and eleven. Then he had to pee, and now we\'ve got to start again.']], ['Are you on vacation?', ['We\'re moving. My job\'s in the next city now. His dad\'s staying in this one.', 'I told him it\'s an adventure. He\'s eight. He knows what that means.']]],
    talk: [['Can we go on the slide?', 'We went on the slide.', 'Can we go on it again?', 'After dinner.', 'It\'s after dinner now.'], ['Is the ship heavier than a whale?', 'Much heavier.', 'How many whales?', 'I don\'t know, baby. A lot of whales.'], ['Mom. Mom. That man\'s got a hat.', 'Lots of people have hats.', 'Not like that.'], ['Will Dad know which ship we\'re on?', 'He\'s got the number.', 'It\'s written on the side. In case he forgets.']] },
  { id: 'dimitri', in: 'io', who: [{ n: 'Dimitri', look: man('#e8dcc4', { hair: '#8d8784', h: 1.02, wear: 'shirt', sleeve: 1, pants: '#b8a888', shoe: '#8a6a48', beard: '#8d8784', seed: 'dimitri' }) }],
    hi: ['Good, a new face. I\'ve been on this ship eleven times in a row.', 'If you want the good coffee, it\'s The Long Goodbye, up on Lantern Street. Don\'t tell them I sent you, they already know.', 'You walk like somebody who\'s got somewhere to be. You\'re on a boat. You\'re there.'],
    q: [['Eleven times? Why?', ['I sold my house. Then I worked it out on a napkin, and this costs less than the nursing home my son picked.', 'Here, they know my name, and somebody folds the towel into a swan.']], ['What should I see on board?', ['Go and stand on the promenade at the back, about ten minutes after we sail. Don\'t talk to anybody. Just watch the city get small.', 'I\'ve done it eleven times. It\'s the only part I don\'t get used to.']]] },
  { id: 'delphine', in: 'i', who: [{ n: 'Delphine', look: lady('#0f5a50', { hair: '#6a3a28', bun: 1, dress: 1, shoe: '#1a1c1e', seed: 'delphine' }) }, { n: 'Mr. Farouk', look: man('#1f2a44', { wear: 'suit', sleeve: 1, pants: '#1b2338', beard: '#1a1618', skin: '#c08a5e', seed: 'farouk' }) }],
    hi: ['We\'re late for the show. We\'ve been late for everything since Tuesday.', 'Does this dress look like I tried too hard? He says no, but he says it too fast.'],
    q: [['Which show is it?', ['The one in the Lotus Theater, on Deck 3. Somebody told me she cries real tears on that stage, every night.', 'I want to sit close enough to check.']], ['How long have you two been together?', ['Six days. We met in the line for the buffet.', 'I know how that sounds. I\'m forty-six. I\'ve done it the sensible way twice.']]],
    talk: [['You\'re walking ahead again.', 'I\'m not ahead. You\'re admiring the ceiling.', 'It\'s a good ceiling.'], ['What time is it?', 'Does it matter?', 'It matters if there\'s dinner.'], ['Tell me something you\'ve never told anybody.', 'I don\'t like the sea.', 'You don\'t like the sea.', 'I came for the food.']] },
  { id: 'kwame', in: 'icow', no: 'w', who: [{ n: 'Kwame', look: man('#33435c', { hair: '#14110f', h: 1.03, wear: 'suit', sleeve: 1, pants: '#26304a', skin: '#8a5a3a', seed: 'kwame' }) }], call: 1,
    hi: ['One second. ...No, not you. Go ahead.', 'The signal\'s better by the railing. That\'s the only reason I\'ve seen the sea at all.'],
    q: [['Bad news?', ['I\'m closing a factory. Two hundred people. They want me to do it over the phone, because it\'s cheaper than doing it in person.', 'So I got on a ship to do it in person. I\'ve got two nights to work out what to say.']], ['Who were you talking to?', ['My daughter. She wants to know if I packed the charger. I\'m calling her with it.']]],
    talk: [['Yes. Yes, I hear you.', 'No, all two hundred.', 'I\'ll tell them myself.'], ['It\'s in the blue bag.', 'Then the other blue bag.', 'I love you too. Go to bed.']] },
  { id: 'pilar', in: 'io', who: [{ n: 'Pilar', look: lady('#8a2f3a', { hair: '#2a1c18', hs: 3, wear: 'coat', sleeve: 1, pants: '#2b2c33', shoe: '#1a1a1e', seed: 'pilar' }) }],
    hi: ['Sorry. I was somewhere else.', 'Do you know where the back of the ship is? The very back?', 'It\'s quiet up here. I like that nobody asks.'],
    q: [['Are you traveling on your own?', ['With my mother. She\'s in the bag.', 'She always wanted to see all three cities. She never had the time, and then she had plenty of time, and then she didn\'t.']], ['Can I do anything?', ['Nobody\'s asked me that since the funeral. They all ask how I am.', 'No. But thank you. I think I\'m going to buy her a noodle soup.']]] },
  { id: 'hanne', in: 'ico', who: [{ n: 'Hanne', look: lady('#d8a13a', { hair: '#c9a56a', tail: 1, wear: 'hoodie', sleeve: 1, pants: '#33435c', shoe: '#e4e2dc', seed: 'hanne' }) }, { n: 'Ilse', look: lady('#4f79a8', { hair: '#b8935a', hs: 5, wear: 'puffer', sleeve: 1, pants: '#23252c', shoe: '#7a2a2a', h: .96, seed: 'ilse' }) }],
    hi: ['Is this the front or the back? We\'ve got a bet on.', 'We\'ve been looking for Deck 5 for an hour. We found a chapel. We found a bowling alley.', 'Have you done the slide tower? She screamed the whole way down.'],
    q: [['Where are you trying to go?', ['Anywhere with a chair. She read that you\'re supposed to walk ten thousand steps, and I\'m on fourteen.']], ['Are you sisters?', ['Everybody asks that. We shared a room for nineteen years, and now we\'re sharing one again. It took us eleven minutes to start arguing about the window.', 'I missed it, if you want to know. Don\'t tell her.']]],
    talk: [['This is the front.', 'That\'s a lift. Lifts don\'t have a front.', 'Ships do.'], ['You took my charger.', 'I borrowed your charger.', 'Where is it?', 'Somewhere on this ship.'], ['He smiled at you.', 'He works here. They have to.', 'He didn\'t smile at me.'], ['Do you think Mom would\'ve liked this?', 'She\'d have cleaned it.']] },
  { id: 'leandro2', in: 'co', who: [{ n: 'Leandro', look: man('#c8452c', { hair: '#17141a', wear: 'tee', shorts: 1, shoe: '#e4e2dc', h: 1.0, skin: '#c08a5e', seed: 'leandro' }) }], run: 1,
    hi: ['Four laps is a mile. I\'m on... I\'ve lost count. I\'m on a lot.', 'Can\'t stop. If I stop, I\'ll think about the buffet.'],
    q: [['How far do you run?', ['Six miles. Around and around. It\'s strange, you run for an hour, and you\'re two hundred miles from where you started.']], ['Why are you running?', ['My doctor said to pick something I could do every day. I said, sleeping? He didn\'t laugh.']]] },
];

/** the crew. do: what they're busy with, see aboard.js */
export const CREW = [
  { id: 'tomasz', do: 'maid', in: 'c', who: [{ n: 'Steward Tomasz', look: man(WHITE, { wear: 'vest', sleeve: 1, vest: NAVY, pants: NAVY, hair: '#8a6a48', seed: 'tomasz' }) }],
    hi: ['Good evening. Did you want your room done?', 'Mind the cart, please. It\'s got a mind of its own.', 'I\'m on number nine of thirty-four. Ask me how my back is.'],
    q: [['How do you make the towel animals?', ['The swan\'s easy. Everybody does the swan. I can do a crab, a lobster, and a lawyer.', 'I do the lawyer for people who don\'t tip.']], ['What\'s the strangest thing you\'ve found in a room?', ['A goat. Two years ago. It was a very small goat, and it had a ticket.', 'I\'ve said too much already.']]] },
  { id: 'imani', do: 'tray', in: 'io', who: [{ n: 'Imani', look: lady(WHITE, { hair: '#14110f', bun: 1, wear: 'suit', sleeve: 1, shirt: '#5a1f2e', pants: BLACK, shoe: '#0c0c0f', skin: '#8a5a3a', seed: 'imani' }) }],
    hi: ['Something cold? Take one. It\'s all been paid for by somebody.', 'Careful, the floor\'s just been done. I\'ve seen two people go down already, and one of them was me.'],
    q: [['Do you ever get to sit down?', ['At two in the morning, in the crew bar on Deck 1. It\'s called The Bilge. You\'d be welcome.', 'Don\'t order the soup.']], ['Have you worked here long?', ['Four contracts. Eight months on, six weeks off. My daughter was one when I started. She\'s in school now, and she knows every flag.']]] },
  { id: 'mirela', do: 'wipe', in: 'i', who: [{ n: 'Mirela', look: lady('#3f6f7a', { hair: '#5a3a28', bun: 1, wear: 'polo', pants: '#23303a', shoe: '#e4e2dc', h: .94, seed: 'mirela' }) }],
    hi: ['Fingerprints. Two thousand people, ten fingers each. You do the math.', 'You can touch it. I\'m going to be back here in twenty minutes anyway.'],
    q: [['Do you like it here?', ['I like the hour before everybody wakes up. It\'s all clean, and it\'s only me and the baker who can see it.']], ['Did you see anything unusual tonight?', ['A man in a good coat threw his phone over the side, and then he asked me the way to the casino.', 'So I\'d say no.']]] },
  { id: 'oduya', do: 'rounds', in: 'icow', who: [{ n: 'Second Officer Oduya', look: man(WHITE, { wear: 'shirt', sleeve: 1, pants: WHITE, cap: WHITE, peak: 1, hair: '#14110f', skin: '#7a4e34', h: 1.03, seed: 'oduya' }) }],
    hi: ['Good evening. Everything in order?', 'I walk the whole ship twice a night. It\'s four miles. She\'s never the same ship both times.', 'You\'re fine where you are. It\'s the ones who climb things I\'m looking for.'],
    q: [['What are you looking for?', ['Doors that should be shut. Drunk people who should be in bed. Smoke. In that order, because that\'s the order I find them.']], ['Is it safe out there tonight?', ['It\'s flat as a plate. And if it weren\'t, you\'d know before I did. The chandeliers tell you first.']]] },
  { id: 'rafael', do: 'mop', in: 'o', who: [{ n: 'Deckhand Rafael', look: man('#e07a2a', { wear: 'polo', pants: '#2a2f3a', shoe: '#1c1d21', cap: '#e07a2a', hair: '#17141a', skin: '#c08a5e', seed: 'rafael' }) }],
    hi: ['Salt gets into everything. You wash it off, and it\'s back before the bucket\'s dry.', 'Watch your step there, it\'s wet.'],
    q: [['What do you do when it\'s rough?', ['Tie down the chairs. Then tie down the guy who tied down the chairs.']], ['Do you get to see the cities?', ['Four hours at a time. I\'ve been to Shanghai nineteen times, and I know one street. It\'s a good street.']]] },
  { id: 'beatrix', do: 'bags', in: 'ic', who: [{ n: 'Porter Beatrix', look: lady('#7a1f2e', { hair: '#2a1c18', hs: 3, wear: 'suit', sleeve: 1, pants: BLACK, shoe: '#0c0c0f', h: 1.0, seed: 'beatrix' }) }],
    hi: ['Coming through. If one of these is yours, don\'t tell me it\'s fragile.', 'Somebody packed a bowling ball. There\'s a bowling alley on board. There are bowling balls in it.'],
    q: [['How many bags do you move?', ['Eleven hundred on a sailing day. I can tell who\'s running away from something. They pack shoes and no socks.']], ['Need a hand?', ['With this? No. But if you see a green case with a ribbon on it, I\'ve lost one. Please don\'t tell the purser.']]] },
];

/** the three by the piano */
export const TRIO1 = [
  { id: 'tsui', n: 'Miss Tsui', look: lady('#16171c', { hair: '#17141a', bun: 1, wear: 'shirt', sleeve: 1, pants: '#16171c', shoe: '#0c0c0f', seed: 'tsui' }), hi: ['Any requests? I know everything except the one you\'re about to ask for.'] },
  { id: 'castellan', n: 'Castellan', look: man('#16171c', { hair: '#5a4a40', hs: 2, wear: 'suit', sleeve: 1, pants: '#16171c', shoe: '#0c0c0f', seed: 'castellan' }), hi: ['It\'s older than this ship, older than the country I was born in. I sleep with it under the bed.'] },
  { id: 'okafor', n: 'Okafor', look: lady('#4a1626', { hair: '#14110f', hs: 5, wear: 'shirt', sleeve: 1, pants: '#16171c', skin: '#8a5a3a', shoe: '#0c0c0f', seed: 'okafor' }), hi: ['The cello has its own seat on the plane. It gets the window.'] },
];
export const SONGS = ['The Lantern Waltz', 'Midnight on Deck 2', 'Three Ports'];
export const TRIOTALK = { ask: 'What would you like to hear?', on: ['Good choice. We\'ll finish this one first.', 'Oh, I like that one. Give us a minute.'], q: [['How did you three meet?', ['In an orchestra that ran out of money. There were sixty-two of us. The ship had room for three.', 'We play the same evenings we used to play. The hall just moves now.']]] };

/** said out loud, with nobody asking */
export const SAY = { knock: ['Housekeeping.', 'Housekeeping. Hello?', 'Room service, turning down the bed.'], in: ['Nobody home. Good.', 'I\'ll be quick.'], past: ['Excuse me.', 'Sorry, can I get by?', 'Pardon me.'], cart: ['Mind your feet, please.', 'Excuse the cart.'], tray: ['Something cold?', 'Would you like one? They\'re on the house tonight.'], rounds: ['Good evening.', 'Evening. All quiet?'], guest: ['Good evening. Is everything all right upstairs?', 'Good evening. If you need anything in the penthouse, just tell me.', 'Evening. Mr. Cheung was asking if you\'d had dinner.'], clap: ['Bravo!', 'Oh, that was lovely.', 'One more!'], took: ['There you go. Enjoy it.', 'Cheers. Come back for another.'] };

/** over the speakers: who, what, and when it's true: port, sea (from letting go to coming in), or any. h: from and to, on a 24 hour clock */
export const SPEAK = [
  { at: 'port', n: 'Purser Yim', t: 'Good evening, everyone, and welcome aboard. The gangway\'s open. If you\'re only here to look around, please do, she\'s proud of herself tonight.' },
  { at: 'port', n: 'Purser Yim', t: 'We sail as soon as the last ticket\'s sold. The desk is on Deck 2, right where you came in.' },
  { at: 'port', n: 'Captain Shen', t: 'This is the bridge. We\'re taking on water and noodles. When we\'ve got enough of both, we\'ll go.' },
  { at: 'port', h: [20, 27], n: 'Purser Yim', t: 'A green suitcase with a ribbon on it has been found in the chapel. It is ticking. We think it\'s a clock. Please come and get it.' },
  { at: 'sea', n: 'Captain Shen', t: 'This is the captain. Fourteen knots, flat water, and a clear sky all the way. If you\'re awake, go outside.' },
  { at: 'sea', n: 'Captain Shen', t: 'If you look over the sea side now, those lights on the water are squid boats. They\'ve been up longer than you have.' },
  { at: 'sea', n: 'Purser Yim', t: 'Would whoever has the key to Cabin 811 please bring it back to the desk. The people in Cabin 811 would like to come out.' },
  { at: 'any', h: [18, 22], n: 'Maitre d\' Ouyang', t: 'The Grand Dining Room is serving, on Deck 3. We\'ve kept the tables by the wall for people who don\'t want to talk.' },
  { at: 'any', h: [19, 25], n: 'Stage manager Peng', t: 'Lotus Theater, Deck 3, by the bow lifts. The curtain goes up again in a few minutes. Please bring your own handkerchief.' },
  { at: 'any', h: [19.5, 28], n: 'Lifeguard Kai', t: 'Pool deck, Deck 12. The floor\'s lit, the band\'s awake, and the drum kit\'s empty. Somebody come and fix that.' },
  { at: 'any', h: [21, 29], n: 'Floor boss Ma', t: 'The Red Tide is open on Deck 2. We\'d like to thank last night\'s winner, and to ask him to please come back.' },
  { at: 'any', h: [6, 11], n: 'Baker Noor', t: 'Good morning. First Light Bakery\'s open, on Lantern Street, one flight up from the atrium. The first tray\'s out, and it won\'t last.' },
  { at: 'any', h: [10, 17], n: 'Attendant Xixi', t: 'The slide tower is open, on top of everything. Hold on to your glasses. We\'ve got a drawer full of glasses.' },
  { at: 'any', h: [23, 30], n: 'Captain Shen', t: 'It\'s late. The bridge is awake so that you don\'t have to be. Good night, everybody.' },
];

// ---------------- leaving port (sailaway.js) ----------------
/** the people who came to see somebody off */
export const QUAY = [
  lady('#c8453c', { hair: '#17141a', hs: 5, wear: 'suit', pants: '#2a2c34', seed: 'q1' }), man('#3a5a8a', { wear: 'suit', pants: '#23252c', hair: '#8a8a90', seed: 'q2' }), lady('#e8c86a', { hair: '#3a2418', hs: 3, seed: 'q3' }), man('#f0ece2', { wear: 'polo', pants: '#4a5a6a', seed: 'q4' }),
  lady('#5a8a78', { hair: '#c8c8cc', bun: 1, wear: 'suit', pants: '#3a3630', seed: 'q5' }), man('#2a2c34', { wear: 'hood', pants: '#17181c', seed: 'q6' }), lady('#f0a0c0', { hair: '#17141a', wear: 'hood', pants: '#23303a', seed: 'q7' }), man('#d88a3a', { wear: 'polo', pants: '#2a2f3a', cap: '#d88a3a', seed: 'q8' }),
];
export const LEAVE = {
  all: 'We\'re letting go the lines. There are paper streamers along every rail on the quay side, from Deck 4 up to Deck 12. Throw them at somebody you like.',
  pent: 'They\'re letting go the lines. The terrace is open upstairs, and I\'ve put streamers by the rail. Please, go and throw some. Nobody\'s too important for that.',
};
export const TOSS = ['That one got there! Look, the woman in red has the other end. She won\'t let go until it breaks. That\'s how it\'s done.', 'My mother threw one of those at my father. He was on the ship. He came back, too, so go on, throw another.'];
/** what it says under the old bell on deck 4 */
export const BELL = ['"From the first ship of this name, a coal boat with forty berths. She went down in 1961, a mile from land. Everybody got off."', '"The cook went back for the bell. Nobody ever got him to explain it."', '"Ring it once for luck. Twice is showing off."'];

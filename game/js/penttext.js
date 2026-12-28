// Everything the people in the penthouse say, and everything they can bring you. pent.js does it.
/** the two who walk about. The chef and the masseuse stay where their work is: s_pent and s_pentup in shiptext.js */
export const WHO = { c: ['Mr. Cheung', '張管家'], h: ['Miss Halim', '哈琳'], n: ['Mr. Ngai', '倪先生'] };
export const LOOK = {
  c: { hair: '#b9b4ae', hs: 6, h: 1.02, grim: 1, wear: 'suit', sleeve: 1, shirt: '#16171c', pants: '#16171c', shoe: '#0c0c0f', seed: 'cheung' },
  h: { f: 1, hair: '#17141a', bun: 1, h: .97, wear: 'suit', sleeve: 1, shirt: '#1f3a40', pants: '#17181c', shoe: '#0c0c0f', seed: 'halim' },
  n: { hair: '#4a4644', hs: 4, h: .98, wear: 'suit', sleeve: 1, shirt: '#5a5348', pants: '#3a362f', shoe: '#2a2420', glasses: 1, seed: 'ngai' },
  cap: { shirt: '#f4f4f6', pants: '#f4f4f6', cap: '#f4f4f6', peak: 1, hair: '#d8d6d2', beard: '#d8d6d2', sleeve: 1, h: 1.02, seed: 'shen' },
};
export const HELLO = { morning: 'Good morning.', noon: 'Good afternoon.', night: 'Good evening.' };
/** the first time through the door, when it's yours */
export const WELCOME = [
  ['c', '% My name is Cheung. I look after this suite, and for as long as you\'re aboard, I look after you.'],
  ['h', 'And I\'m Halim. I have the nights. Take one of these, please, they\'re cold.'],
  ['c', 'There\'s a bell by your bed, one by the fire and one on the terrace. Ring, and one of us will come. If you don\'t want us, say so, and you won\'t see us at all.'],
];
/** what's on your back when you walk in */
export const BAG = { ask: { c: ['May I take that for you? You won\'t need to carry anything while you\'re here.', 'Your bag, if I may. It\'ll be right here by the door, and nobody will open it.'], h: ['Let me take that. It\'ll be by the door.'] }, back: 'And your bag. I had the strap mended. It was hanging on by about four threads.', porter: 'This came down from the penthouse for you. They said to tell you nothing\'s been moved.' };
export const BACK = [
  ['c', 'Welcome back. The ice is fresh, and nobody has touched your things.'],
  ['c', 'There you are. Would you like something, or would you like to be left alone? Both are easy.'],
  ['h', 'Welcome home. I turned the lamps down a little. You looked tired when you left.'],
  ['c', 'Good timing. Chef Odile has just asked me what you feel like eating.'],
  ['h', 'You\'re back. Mr. Cheung said ten minutes. I said an hour. I owe him a coffee.'],
];
/** when you only came to look */
export const LOOKING = ['% This is the owner\'s penthouse. Nobody has it tonight, so please, look around. Take your time.', 'If you\'d like to have it, talk to me. It comes with two butlers, a chef, and a very large bath.'];
export const NOTYOURS = 'I\'d be glad to, if the suite were yours. It could be. Shall we talk about it?';
/** walking round with you: [where he goes, which room, what he tells you] */
export const TOUR = [
  ['f5', 'lo', 'We\'ll start here. The compass in the floor is a real one. When she turns, you can watch the star point at where you were going.'],
  ['b1', 'lo', 'The bar. Four hundred bottles, and I\'ve tried all of them, over the years, out of duty. You don\'t pay for anything in here.'],
  ['t1', 'lo', 'The table seats eight. Chef Odile cooks behind that wall. Tell me when you\'re hungry, and what for. She likes it when it\'s difficult.'],
  ['m2', 'hall', 'And this is the hall. That window is two decks high. When we leave port at night, the whole city goes by it, and people stop talking.'],
  ['ff', 'hall', 'The fire is real. The captain hates it. There are eleven sensors in that wall because of him.'],
  ['bs', 'bed', 'Your bedroom. You\'re over the bow here, so there\'s nothing in front of you but water. The glass door goes out to your own balcony. Take a blanket, or let us bring one.'],
  ['ut', 'up', 'Mind the last step. Up here there\'s a cinema, a spa, a library, and a desk where a man once signed away three shipping lines before breakfast.'],
  ['dt', 'deck', 'And the terrace. The water in the tub is thirty-nine degrees, always. I come out here myself, when nobody\'s aboard. Please don\'t tell the purser.'],
];
export const TOUREND = 'That\'s all of it. Is there anything I can bring you?';
/** what he says when you talk to him, by how things are */
export const TALK = {
  c: ['What can I do for you?', 'Yes? Whatever it is, it\'s easier than you think.', 'I\'m here. What do you need?', 'You only have to say it.', 'Please. It\'s a quiet night, and I\'d like something to do.'],
  h: ['Hi. What do you need?', 'Yes? Food, drink, bath, or advice? The advice is the weakest one.', 'I was hoping you\'d ask for something. He\'s made me polish the same spoons twice.', 'What can I get you?'],
  dnd: { c: 'I heard you. I\'ll keep everybody out, me included. Ring when you want us.', h: 'Okay. We were never here.' }, un: { c: 'Good. It was getting dull in there.', h: 'Oh, good. He\'s been alphabetizing the tea.' },
};
/** him, about himself and about your family. One after another, over the crossings */
export const CHEUNG = [
  ['Thirty-one years on ships. Before that, two years in a big house in Taipei, for a family I won\'t name. You learn to walk quietly in a house like that.', 'You learn what a quiet room means, too. When I left, I asked for a job on the water. Fewer doors.'],
  ['Your mother crossed with us once. Kuei Yun. It was twenty years ago, and she took this suite under another name.', 'She made her own bed every morning, before I could get to it. I\'ve looked after ministers. Nobody else has ever done that.'],
  ['She stood at that window the whole first night. In the morning she asked me if I had children. I said no. She said, "Good. They notice everything."', 'I think about that. I don\'t know why I\'m telling you. Yes, I do.'],
  ['A man on Deck 3 asked one of the stewards tonight which rooms were empty. I told Officer Tam, and then I told the steward to say all of them were full.', 'It\'s probably nothing. But I\'ve put the bolt on, and Miss Halim is sleeping by the door. She insisted.'],
  ['People think this job is about champagne. It\'s about noticing. You sit where you can see the door, for example. You did it on your first night.', 'So I moved the good chair. You can see the door from it now, and the sea. I hoped you wouldn\'t have to choose.'],
  ['When I stop working, I\'m going to live somewhere with one room, and no bell. I\'ve been saying that for ten years.', 'If you ever stop doing what you do, come and see me. I\'ll make the tea. You can wash up.'],
];
export const HALIM = [
  ['I\'m from Penang. My father drives the ferry there, back and forth, fifteen minutes each way, thirty years. He\'s crossed the Pacific nine times and never left town.', 'I want to be an officer. The mate\'s exam is next month. Don\'t tell Mr. Cheung, he\'ll pretend to be happy.'],
  ['He knows. He left a book of sea charts on my pillow, with no note. That\'s how he says things.'],
  ['You know what I like about nights? At three in the morning the ship\'s a different place. The baker\'s up, the engine room\'s singing, and somebody rich is crying in a corridor.', 'I bring them tea. It\'s always tea.'],
  ['I looked you up. I\'m not supposed to. You\'ve got an interesting family.', 'I don\'t mind. Mine smuggled cigarettes on a ferry. Only for eleven years, though.'],
];
/** drinks: [name, what it does, what's said when it's handed over, color] */
export const DRINKS = [
  ['Champagne', 'calm', 'It\'s dry, and it\'s cold. The rest of the bottle is on ice for you.', '#f4dc9a'],
  ['Old whisky, one ice cube', 'calm', 'Older than Miss Halim. Please don\'t tell her.', '#c87a1a'],
  ['Oolong, the good one', 'zip', 'From a hill above Pinglin. The farmer sends me one tin a year.', '#c8923a'],
  ['Coffee, black', 'zip', 'Strong. You\'ll hear the engines.', '#3a2010'],
  ['Mango juice and lime', 'full', 'Cut five minutes ago. Chef Odile won\'t do it any other way.', '#ffb02a'],
  ['Surprise me', 'luck', 'Plum, ginger, and something I won\'t tell you. I made it for a film star once, and she asked to marry me.', '#d8486a'],
];
/** meals. what they're called, and what comes, one after the other: [kind, name, what's said when the cover comes off] */
export const MEALS = {
  breakfast: ['Breakfast', [
    ['Rice porridge and eight small dishes', [['congee', 'Rice porridge', 'Rice porridge, cooked all night. Salted egg, bamboo shoots, pork floss, and peanuts that are still warm.'], ['egg', 'Scallion egg roll', 'An egg roll with scallions. She makes it on the back of a pan, like her neighbor taught her.'], ['fruit', 'Fruit', 'Guava, papaya and dragon fruit. The papaya was in Tainan yesterday.']]],
    ['Eggs, toast and strong coffee', [['scram', 'Eggs', 'Eggs, very slowly. Twenty minutes with a wooden spoon. She counted out loud.'], ['croissant', 'Pastries', 'Croissants, from First Light on Deck 5. I ran, so they\'re hot.'], ['fruit', 'Fruit', 'And something fresh, so you can say you had it.']]],
    ['Dim sum', [['basket', 'Shrimp dumplings', 'Shrimp dumplings. Eleven folds. She says ten is lazy, and twelve is showing off.'], ['bbq', 'Barbecue pork buns', 'Pork buns, baked. The top should crack a little. There.'], ['tart', 'Egg tarts', 'Egg tarts. You should be careful, they\'re lava in there.']]]]],
  lunch: ['Lunch', [
    ['Lobster and cold noodles', [['clear', 'Clear soup', 'A clear soup first. It took two days, and it looks like water. That\'s the joke.'], ['lobster', 'Lobster and cold noodles', 'Lobster, with cold noodles and sesame. Mix it all up. Don\'t be polite.'], ['ice', 'Shaved ice', 'Shaved ice with mango. Eat quickly, the sun\'s winning.']]],
    ['A sandwich, but a serious one', [['sandwich', 'Club sandwich', 'Three floors, and a pin to hold up the roof. The fries are cooked twice.'], ['cake', 'Cheesecake', 'Cheesecake. A small one, she says. You can see what she thinks small means.']]]]],
  tea: ['Afternoon tea', [
    ['The whole stand, with everything on it', [['stand', 'Afternoon tea', 'Start at the bottom and work up. Sandwiches, scones, and then cakes. There\'s no other rule, whatever Mr. Cheung tells you.'], ['cake', 'One more cake', 'She sent one more. She\'d been watching through the gap in the door.']]],
    ['Tea, and pineapple cakes', [['pine', 'Pineapple cakes', 'Pineapple cakes from Taipei, warmed up. And Pinglin tea. That\'s all you really need.']]]]],
  dinner: ['Dinner', [
    ['The captain\'s dinner', [['oyster', 'Oysters', 'Oysters, from an hour outside Busan. Lemon first. Then don\'t think about it.'], ['soup', 'Crab soup', 'Crab soup, with a little ginger. Careful, the bowl\'s hot.'], ['fish', 'Sea bass', 'Sea bass, on the bone. Somebody caught it this morning, and he\'s sitting on Deck 3 telling everybody.'], ['choc', 'Chocolate', 'And chocolate. When you put the spoon in, it sighs. I\'m told that\'s physics.']]],
    ['A long Taipei dinner', [['cold', 'Cold plates', 'Cold plates to begin. Drunken chicken, wood ear, cucumber with garlic.'], ['basket', 'Soup dumplings', 'Soup dumplings. Bite the corner, drink, and then eat. In that order, or you\'ll need a new shirt.'], ['duck', 'Smoked duck', 'Duck, smoked over camphor and tea. My mother made this once a year. This is better. Please never repeat that.'], ['almond', 'Almond tea', 'Almond tea, hot, with a cruller to dip. It\'s what you\'d get on a corner at midnight, only in a better cup.']]],
    ['Steak, and nobody talks to me', [['steak', 'Steak', 'Steak, the way you\'d want it. I\'ll be in the pantry. You won\'t hear a thing.'], ['choc', 'Something sweet', 'She couldn\'t help herself. I\'ll leave it here. I was never here.']]]]],
  late: ['Something to eat', [
    ['Beef noodles, whatever time it is', [['noodle', 'Beef noodles', 'Beef noodles. She keeps a pot going until four. She says that\'s when people tell the truth.']]],
    ['Cheese on toast', [['toast', 'Cheese on toast', 'Cheese on toast, cut in triangles. I didn\'t ask why, and I never will.']]],
    ['The captain\'s dinner, however late it is', [['oyster', 'Oysters', 'Oysters. The chef has decided it\'s still evening.'], ['steak', 'Steak', 'Steak, and the red wine I\'d been keeping for somebody nice.'], ['choc', 'Chocolate', 'Chocolate. It sighs when you break it. So will you.']]]]],
};
/** what Mr. Cheung says when he pours: white, red, coffee, tea */
export const WINES = ['The white, from the hills above Taichung. It\'s cold, and a little like green apple. Say when. Most people forget to.', 'The red. I opened it an hour ago, so it could breathe. It\'s older than Miss Halim, and she says that isn\'t hard.', 'It\'s from up near Alishan. Somebody picked it by hand, and I\'m told it knows.', 'High-mountain oolong, and this is the second pour. The first one\'s only to wake up the leaves.'];
export const POT = ['Coffee, or tea?', ['Coffee', 'Tea', 'Only water, thanks']];
export const MEALEND = ['I\'ll take that. Did you like it? I\'ll tell her. She\'ll say she doesn\'t care, and then she\'ll ask me what your face did.', 'Nothing left. That\'s the nicest thing you can say to her.', 'I\'ll clear up. Stay as long as you like. The view\'s included.'];
/** the captain, across the table from you. One after each plate */
export const CAPTAIN = [
  'Thank you for asking me. I eat standing up, mostly. Forty-one years, and I couldn\'t tell you what half of it was.',
  'You see that light, low down, on the left? That\'s a squid boat. There are nine men on it, and the oldest one taught me how to read the swell.',
  'I knew somebody in your line of work. He booked a cabin to Shanghai, one way, and he sat in the lounge every night with his coat on. In the morning the bed was made, and he was gone. We were two hundred miles out.',
  'I\'m not asking you anything. I only want to say this: on my ship, everybody I take out, I bring back. If somebody aboard makes that hard, you come to me first. Not after.',
];
export const ASKCAP = ['The captain says yes. He\'ll be up when your first plate is.', 'He asked if it was "the interesting one in the penthouse." I said I couldn\'t possibly comment. He\'s coming.'];
/** lights at sea: [what you see, the three guesses, which one is right, why] */
export const LIGHTS = [
  ['Two lights, one over the other. Red on top, white underneath. What is it?', ['A boat that\'s fishing', 'A pilot boat', 'A lighthouse'], 0, 'Red over white, fishing tonight. That\'s how you remember it.'],
  ['White on top this time, and red underneath.', ['A boat that\'s fishing', 'A pilot boat', 'A ship on fire'], 1, 'White over red, pilot ahead. They come out and bring you in.'],
  ['Two red lights, one over the other, and nothing else.', ['She\'s parked', 'She\'s in a hurry', 'She can\'t steer'], 2, 'Red over red, the captain is dead. He usually isn\'t. The rudder is. Stay away from her.'],
  ['Green on top, white underneath.', ['Pulling a net along the bottom', 'A police boat', 'Asking for help'], 0, 'Green over white, trawling tonight. There\'s half a kilometer of net behind her, so don\'t cut the corner.'],
  ['You see a red light and a green one side by side, and white above them.', ['She\'s going away', 'She\'s coming straight at us', 'It\'s a buoy'], 1, 'Right. If you can see both sides of her at once, she\'s looking at you. Turn. To the right. Now.'],
  ['One white light, low down. No red, no green. And we\'re getting closer.', ['We\'re catching somebody up', 'She\'s coming to meet us', 'It\'s the moon'], 0, 'That\'s her stern light. We\'re the fast one, so we go around. That\'s manners, and it\'s also the law.'],
];
export const EXAM = { ask: ['Do you want to help me? It\'s for the exam. I say what lights you\'d see in the dark, and you say what it is. If I have to explain it to you, it sticks.'], good: 'Three out of three. You should be on the bridge, and I should be carrying the tray.', ok: 'Not bad. We didn\'t hit anything that matters.', bad: 'We\'ve sunk. It\'s fine. I\'ve explained all three of them now, so I\'ll never forget them.', pass: ['I passed. The letter came this morning. Third Officer Halim. Mr. Cheung read it four times, and then he went into the pantry to look for a spoon. He was in there for ten minutes.', 'I\'m staying until spring, he needs somebody to complain about. This was my grandmother\'s. It\'s for people who get you across. I want you to have it.'] };
/** what the head butler can arrange */
export const ARRANGE = {
  tour: 'Show me around', captain: 'Ask the captain to dinner', party: 'Throw a party', party0: 'Send everybody home', slow: 'Tell the bridge there\'s no hurry', fast: 'Tell the bridge to take us in', seats: 'Get me a seat at the show', car: 'Have a car waiting at the pier',
};
export const SLOW = ['I\'ll ring the bridge. We\'ll go around in a very wide, very pleasant circle until you say otherwise.', 'Of course. I\'ll tell the bridge we\'re ready when they are.'];
export const SEATS = 'It\'s done. Stage manager Peng is holding the front table for you, on Deck 3, all night. You don\'t pay, and you don\'t wait.';
export const PARTY = { go: 'Give me five minutes. I\'ll ask some people who\'ll be glad to come, and I\'ll leave out the ones who\'d be too glad.', on: ['Somebody\'s guest: "Is this yours? All of it?"', 'Somebody\'s guest: "I came for the oysters. I\'m staying for the window."', 'Somebody\'s guest: "Whose party is it?" "I don\'t know. Whose coat is this?"', 'Somebody\'s guest: "Don\'t look now, that\'s a judge."', 'Somebody\'s guest: "I\'ve been on this ship nine times and I didn\'t know there was an upstairs."'], end: ['Thank you, everybody. Good night. Mind the step.', 'That was a nice one. Only two broken glasses, and one of them was the judge.'] };
/** the bed at night, the bath, and the morning */
export const NIGHT = ['There\'s a chocolate on the pillow, and a card. "Sea is calm. Wind from the south. I\'ve locked the terrace. H."', 'There\'s a chocolate on the pillow, and a card. "Breakfast whenever you open your eyes. H."', 'There\'s a chocolate on the pillow, and a card. "He says you like the left side. How does he know that? H."'];
export const MORNING = ['Good morning. It\'s % and the sea\'s flat. I\'ll open the curtains slowly, so you can still change your mind.', 'Good morning. You slept through a whole storm, a small one. Here\'s breakfast. Don\'t get up.', 'Good morning. Nobody rang, nobody knocked, and nobody asked for you. I thought you\'d like to hear that first.'];
/** the tray, going on, going away empty, and going away untouched */
export const SHOWER = ['Hot water straight down, and the sea going past the window. It takes a while before you think of anything at all.', 'The water\'s hot at once. It never is, anywhere else you\'ve lived.', 'You stand there until the glass has gone white and your shoulders have come down from around your ears.'];
export const TRAY = ['Mind your knees. The coffee\'s hot, and the juice was an orange ten minutes ago.', 'All of it. Good. I\'ll take that. Stay there as long as you like.', 'You didn\'t touch it. I\'ll have Odile keep something warm for later.'];
export const BATH = { go: ['I\'ll run it now. Give me a minute. Salt, or bubbles? You look like bubbles.', 'Of course. I\'ll draw it hot, and you can complain.'], ready: 'Your bath\'s ready. There are towels on the warm rail, and nobody will come in.', in: ['The bow goes up a little, and down a little. The water goes with it.', 'Nothing in front of you but dark water and one light. You could stay here until Shanghai.', 'Somewhere under you, a quarter of a million tons of ship pushes the sea out of your way.'] };
/** the balcony over the bow */
export const BOW = {
  dock: ['The bow points at the harbor mouth. She looks like she wants to go.', 'From here you can see the pilot boats come and go. Nobody looks up.'],
  sea: ['There\'s nothing in front of you. No wall, no city, nobody who wants something.', 'The whole ship is behind you. All you can hear is the bow going through the water.', 'You feel her lift a little, and come down again. Slowly, like somebody breathing.'],
  rail: ['The bow points at the harbor mouth, and the ropes are still on. You can read the compass, but she isn\'t going anywhere yet.'],
  run: ['The compass says {h}, and the ship\'s doing {k} knots. You can feel it in your face.', '{k} knots, heading {h}. Far below, the helicopter sits on its circle like a toy.'],
  ask: { c: ['It\'s always colder out here than people expect. I\'ve brought a blanket, and some ginger tea.', 'Chef sent ginger tea up, and I thought you might want the blanket with it.'], h: ['Blanket? And there\'s ginger tea. My mother\'s recipe, so it\'s strong.', 'You\'ll freeze out here. I brought the wool one, and tea.'] },
  pick: ['Yes, please', 'I\'m fine, thank you'],
  yes: { c: ['There. I\'ll leave you to it. The door closes by itself.', 'Tucked in at the feet, or the wind finds its way in. Good. Take your time.'], h: ['There you go. If you fall asleep out here, I\'ll come and get you before the spray does.', 'Careful, the tea\'s hot. I sit out here on my break sometimes. Don\'t tell Mr. Cheung. He knows anyway.'] },
  no: { c: 'Of course. It\'ll be just inside the door.', h: 'Okay. Shout if you change your mind. I mean ring. Ring if you change your mind.' },
  tea: ['Ginger, brown sugar, and something that burns all the way down. Your hands are warm now.', 'It\'s strong enough to stand a spoon in. You drink it anyway.'],
};
export const SAUNA = { in: ['Cedar, and heat, and nobody wants anything from you.', 'Through the glass there\'s the terrace, and past that the sea. The ship tilts a little. The heat doesn\'t.'], ask: ['There\'s a pail of water by your knee, and a stove full of hot stones.', 'The stones have gone quiet again.'], pick: ['Throw water on the stones', 'Just sit here'], pour: ['The stones spit. The heat comes down off the ceiling and sits on your shoulders.', 'Cedar, and something like pepper. Your ears are burning.', 'You can feel every fight you\'ve ever been in, and then, one by one, you can\'t.', 'That\'s hot enough to steam a fish. You\'re not a fish. Time to go.'], out: { c: ['Cold water. All of it, please, before you sit down. We had a senator faint once, and the paperwork was terrible.', 'Water, and a cold towel. You\'re a very good color, if I may say so.'], h: ['Here, drink this. You\'re bright red. In a good way.', 'Cold water. My uncle does the sauna and then jumps in the harbor. Please don\'t jump in the harbor.'] } };
export const TUBS = ['The steam goes over the rail and out to sea.', 'You can hear music from the pool deck, and somebody laughing who isn\'t you. Good.', 'Cold air, hot water. You don\'t think about anybody\'s business for four whole minutes.'];
export const VIEWS = { sea: ['Black water, and the ship\'s own light sliding over it.', 'A boat goes the other way with one lamp on. Whoever it is, they\'re looking up at you.', 'The glass hums, very low. If you put your hand on it you can feel the engines.'], port: ['The whole city, and it doesn\'t make a sound from up here.', 'A scooter goes along the river with a red bag on it. Somebody\'s dinner. That was you, not long ago.', 'All those lit windows, and nobody in any of them knows you\'re watching.'] };
export const FIRE = ['The logs settle. On the screen over them, a wave comes in and goes out.', 'You could count on one hand the evenings you\'ve sat by a fire. Now it\'s one more.', 'It smells of cedar. He said the captain hates it. You can see why he won\'t give it up.'];
/** the shelves: whatever your hand lands on */
export const BOOKS = [
  ['A Pilot\'s Guide to the China Coast', '"The stranger is advised to wait for daylight. The person who knows these waters is advised to wait for daylight also."'],
  ['Letters Home, 1931', '"I have seen the lights of eleven ports, and I would trade all of them for the lamp in your kitchen."'],
  ['The Ship\'s Log, volume nine', '"02:10. Passenger reports man overboard. 02:40. Man found in the wrong cabin, asleep. 02:41. Different kind of report."'],
  ['Poems from the Night Ferry', '"The bridge is behind me. The bridge is ahead of me. I am the only thing here that isn\'t a bridge."'],
  ['How to Lose at Cards', '"Chapter one: Sit down."'],
  ['Tides', 'Four hundred pages of numbers. In the margin, in pencil, somebody\'s written: "She comes back twice a day. Remember that."'],
  ['The Butler\'s Handbook', '"A good servant is never seen. A great one is seen exactly once." There\'s a name inside the cover. Cheung.'],
  ['An Honest Man in Shanghai', 'It\'s a very short book.'],
];
/** a card home, from the desk */
export const CARDS = [
  ['To your mother', 'You write: "The food is good. I\'m warm enough. You were right about the window." You don\'t sign it. She\'ll know.', 'Mr. Cheung holds the card for a moment longer than he has to. "I\'ll see that it goes tonight," he says.'],
  ['To Auntie Lan', 'You write: "There\'s a man here who folds towels into birds. I ate noodles at four in the morning and they weren\'t as good as yours."', 'By the time you get home she\'ll have shown it to the whole street.'],
  ['To nobody', 'You write: "I thought it would be louder up here." You read it twice, and put it in your pocket.', 'You keep it.'],
];
export const PIANO = ['The lid\'s up. It plays by itself in the evenings, quietly, something slow.', 'The keys stop when you sit down. It\'s waiting for you.'];
/** somebody at the door, one night */
export const VISIT = {
  door: 'There\'s a man outside. He\'s got a key card for Deck 3, and it isn\'t his. He asked for you by name.', ask: 'He says he only wants five minutes. What should I tell him?',
  opt: ['Let him in', 'Ask Mr. Cheung to talk to him', 'Tell him nobody\'s home'],
  in: 'All right. But I\'m leaving the door open, and I\'m standing in it.',
  hello: ['My name\'s Ngai. I find people. Twenty years of it, and I\'ve never hurt one of them. I only say where they are.', 'Somebody paid me to say where Kuei Yun\'s kid sleeps. I told them I\'d need two days. That was yesterday.'],
  q: 'So this is the bit where you decide what I tell them.', who: ['Who\'s paying you?', ['It\'s always a phone, and then cash. This time it was in a cookie tin. The voice was old, and polite, and it called you "the child."', 'I\'ve done this a long time. The polite ones are the ones who mean it.']],
  pay: ['You never found me. Here\'s %', ['...That\'s twice what they gave me. All right.', 'You got off in the last port. You had a hat on. I lost you at the ferry. I\'m getting old, everybody knows it.'], 'He left the key card on the counter. I\'ll see it gets back to its owner. She\'s been looking for it since lunch.'],
  tell: ['Tell them. Give them the deck and the door', ['You\'re sure? ...You are.', 'Your mother paid me, you know. Same ship, twenty years ago. She didn\'t want to be found. I think she\'d have liked you to pay me, too.'], 'I\'ve told the bridge, and I\'ve told Officer Tam. If somebody comes up those stairs, he\'ll come up slowly, with his hands where I can see them.'],
  out: ['Mr. Cheung will see you out', ['Oh, I don\'t think that\'s... Mr. Cheung? From the house on the hill?', 'No. No, I can find the lift. Thank you. Good night.']],
  talk: ['Of course. Give me a moment. Miss Halim, would you put the kettle on?', 'Mr. Ngai has decided to get off at the next port. We used to know the same house, in Taipei. He\'d forgotten who opened the door there.', 'I haven\'t. You won\'t hear from him again, and neither will the people who sent him.'],
  no: ['He said thank you, and he went. He didn\'t believe me. I\'m a terrible liar, it\'s why I want to drive ships.', 'I followed him down. He got into the lift, and Officer Tam was in it. So that was nice.'],
};
/** the ship's own car */
export const CAR = { ask: ['I\'ll ring the pier. A black car, by the side door of the terminal. The driver\'s called Mr. Lok. He doesn\'t talk, unless you do.', 'It\'s already there. Black, by the side door of the terminal, with Mr. Lok in it.'], here: 'I\'m outside. Black car, by the side door. Take your time.' };
export const GUARD = ['Officer Tam, from security', 'The man on Deck 3 got off. I watched him go. I thought you\'d sleep better.'];
/** taking it */
export const TAKE = {
  dock: 'It\'s % for the crossing. That\'s everything: the suite, the food, the bar, the clothes in the wardrobe, and the two of us. Where would you like to go?', sea: 'It\'s % for the rest of this crossing, and nobody else is going to use it. I can have it ready in the time it takes you to say yes.', keep: 'The owner would sell you the suite for %. It would be yours every time she sails, wherever she goes, for as long as she floats. He doesn\'t need the money. He says he\'s tired of empty rooms.', kept: ['Then it\'s yours. Congratulations. I\'ll have the brass plate changed tonight.', 'May I say something? I\'ve handed over this key eleven times. This is the first time I\'ve hoped they\'d keep it.'], sold: 'Good. I\'ll tell the purser, and I\'ll tell the bridge. Give me your coat. You won\'t need it until we\'re there.', short: 'It\'s % and I\'m afraid she won\'t take it in pieces. It\'ll still be here.',
};
export const WEARS = ['Pressed this afternoon. It\'ll fit. I\'ve got an eye for these things.', 'That\'s the right one. People will move out of your way, and they won\'t know why.', 'I took the sleeves up a finger\'s width. Turn around. Yes.'];
/** what they say as they pass you */
/** the ship lets go her lines while you're at home. Halim's father drove a ferry */
export const SAIL = {
  come: { c: 'The champagne\'s open. I\'ll carry it up to the terrace for you. You\'ll want to be outside for this.', h: 'I opened the good one. Come up to the terrace, you\'ve got about a minute before we clear the harbor.' },
  glass: { c: 'To a calm sea, and whoever is waiting at the other end.', h: 'Here. You\'re supposed to drink it before the city gets small.' },
  after: { c: ['Thirty-one years, and I still come out for this part. Please don\'t mention it downstairs.', 'Nobody has ever stood on a pier for me. I find I don\'t mind. Somebody has to do the waving from this side.'], h: ['Watch the tug on the left. He always spins her once before he goes home. He thinks nobody up here notices.', 'My dad drove a ferry across a harbor like this one. He never left it. I did, so I wave for both of us.'] },
  rail: { c: ['I don\'t know a soul down there. It seems rude not to.', 'The man in the yellow vest waves at every ship. I always wave at him.'], h: ['The kid in the red jacket is waving with both arms. Go on, wave back.', 'See the man who isn\'t waving? There\'s always one.'] },
};
/** something is swimming beside the ship: pod by day, glow by night, and the whale. come: how they tell you. rail: next to you, looking at it. speaker: the captain, for everybody else */
export const SEA = {
  come: {
    pod: { c: ['There are dolphins on our side of the ship. Thirty-one years, and I still put the tray down for them.', 'If you\'d step outside, there are dolphins just below the terrace. They won\'t wait for me to be more elegant about it.'], h: ['Dolphins! Our side, a little ahead of us. Come out before they get bored.', 'Dolphins, right below the terrace. My dad used to slow the ferry down for them. Nobody ever complained about being late.'] },
    glow: { c: ['Would you come out to the terrace? The water\'s glowing. I\'d rather you saw it than heard me describe it.'], h: ['Come and look at the water. It\'s plankton, it lights up when anything moves through it. And something\'s moving through it.'] },
    whale: { c: ['The bridge just called up. There\'s a whale ahead, on our side. You have the best seat on the ship for it.', 'A whale, a little way ahead, on the right. Watch for the breath. It looks like steam.'], h: ['Whale! Right side, a long way ahead. Look for the steam, that\'s it breathing.', 'There\'s a humpback coming up on our side. The telescope\'s yours. I\'ll be at the rail like a six-year-old.'] },
  },
  rail: {
    pod: { c: ['They ride the push of the water off the bow. It costs them nothing. I\'ve always admired that.', 'Mr. Farouk downstairs is certain they follow the music. I\'ve never corrected him.'], h: ['They do it for fun. There\'s no other reason. Scientists looked.', 'That one on the end always jumps last. There\'s one of those in every family.'] },
    glow: { c: ['The first time I saw that I was twenty-six, and I thought the ship was on fire underneath.'], h: ['Each one of those sparks is alive. You can\'t see them until something bothers them.', 'On the ferry I used to drag my hand in it. My mother said I\'d lose a finger. I still think it was worth it.'] },
    whale: { c: ['Forty tons, and it goes where it likes. I know a few of our guests who would envy that.', 'Quiet, isn\'t it? You expect something that size to make more noise.'], h: ['They come down from the north every winter to have their young. It could be older than Mr. Cheung.', 'If the tail comes right up out of the water, that\'s goodbye. It means it\'s going deep.'] },
  },
  jump: { c: ['Oh. Well. I\'ve seen that four times in thirty-one years. Four times.', 'I should say something professional. I haven\'t got anything.'], h: ['Did you see that? Did you SEE that? Tell me you saw that.', 'All of it! It came all the way out! Nobody at home is going to believe me.'] },
  scope: { pod: 'You can see their eyes from here, if you hold it still. That one\'s looking back at you.', whale: 'It\'s in the middle of the glass, about % meters out. Keep still and let it come up.', boat: 'That\'s a squid boat, about % meters off. Every lamp on it is there to make the squid curious.', mill: 'The wind farm, % meters. I counted the towers once, on a slow night. Twelve.', rig: 'That\'s a gas platform, % meters. Forty people live on it, two weeks at a time.', light: 'The lighthouse, % meters. There hasn\'t been a keeper for years. The lamp runs itself.', none: 'Nothing out there but water just now. Try again in a while. Something always turns up.', dock: 'You can read the clocks across the river with that. Some of our guests read a good deal more. I don\'t ask.' },
  speaker: { pod: ['This is Captain Shen. There are dolphins off the right side of the ship, near the bow. I\'d ask them to wait for you, but they don\'t work for me.'], glow: ['This is Captain Shen. If you\'re near a window on the right side, turn your lamp off and look down. The sea is glowing tonight, and there are dolphins in it.'], whale: ['This is Captain Shen. There\'s a humpback ahead of us on the right side. We\'ll keep our distance from it. Please keep yours from the railing.'] },
};
export const PASS = { c: ['Don\'t get up.', 'I\'m only straightening things.', 'Quiet night.'], h: ['Hi. Just me.', 'Ignore me.', 'I\'m not here.'] };
export const ANSWER = { c: 'You rang?', h: 'You rang?' };

/** the walk up from the pier, or from the purser's desk, with him a step ahead of you */
export const ESC = {
  pier: ['% You\'re the penthouse. My name is Cheung, and I look after it. Let me take you up.', 'We don\'t need the line. Come with me.'],
  pier2: ['% Welcome back. It\'s all ready for you upstairs. Shall we?'],
  desk: ['% I\'m Cheung. I look after the penthouse. The purser rang me before you\'d finished counting. Come, I\'ll take you up.'],
  gang: 'Mind the step. That\'s the tide, not the builder.',
  atrium: 'Everybody else signs in at that desk. You don\'t have to sign anything.',
  casino: 'We\'ll cut through the casino. Some of them will look at you. You don\'t have to look back.',
  credit: 'They\'ll offer you credit in here. Please say no. I\'ve seen what they take instead.',
  hall: 'That\'s security, on the right. If somebody bothers you, tell me, and I\'ll tell them.',
  lift: 'After you.',
  up: ['A man asked for you this afternoon, on Deck 3. He had your name. I told him the penthouse was empty. I hope that was right.', 'Eight decks. I used to take the stairs. Then I turned sixty.', 'Chef Odile knows you\'re coming. She\'s already cross, so it\'ll be good.', 'I\'ve ridden this lift with a president and with a man in handcuffs. Same week. The second one tipped.'],
  out: 'Just around the corner.',
  door: 'This is you. It opens by itself. Go ahead.',
  lag: ['Take your time.', 'This way.', 'I\'m over here.', 'No hurry. They can\'t start without you.'],
};
/** the same door, another trip */
export const AGAIN = ['It\'s good to see you again. We\'ve changed the flowers, and nothing else.', 'You\'re back. Mr. Cheung said you would be. Here, they\'re cold.'];

/** going out with one of them */
export const OUT = {
  ask: 'Where would you like to go? You\'ll be walked there, and you\'ll be walked back.', busy: 'Give us two minutes. We\'re one pair of hands short.',
  list: { ashore: 'I\'m going ashore. Walk me down', gala: 'The captain\'s gala', cabana: 'My cabana on the top deck', bridge: 'Up to the bridge', spa: 'Down to the spa', salon: 'The private room in the casino', show: 'The front row at the theater' },
  other: { gala: 'The gala\'s Mr. Cheung\'s. He\'s been brushing that jacket since four. I\'ll get him.', c: 'Miss Halim will take you. Please act as if it\'s nothing special. She won\'t manage it, so one of you should.', h: 'That\'s Mr. Cheung\'s. Everybody down there owes him a favor. I\'ll get him.' },
  bridge: {
    go: 'The bridge? You can just ask for that? Of course you can, you\'re the penthouse. One second. Is my collar straight?', again: 'Again? Yes. Yes, please. Let me find my good shoes.', port: 'Not while we\'re in port. The captain locks that door himself. Ask me again when we\'re at sea. Please ask me again.',
    mid: 'From here on it\'s officers only. Nobody ever told me to stop. I just always did.', door: 'This is as far as I\'ve ever been. I knock, I hand in the tea, and I go back down.',
    cap: ['Then today you\'ll come in, Miss Halim. Bring your guest.', 'So you\'re the one in the penthouse. And you\'re the one who\'s been reading my charts.', 'Mr. Cheung told me he was wrapping glasses in them. I didn\'t believe that either.'], h: 'Mr. Cheung said they were his.', cap2: 'Miss Halim. And guest. Come in, close the door, touch whatever isn\'t red.',
    wheel: 'The wheel\'s free, if you\'d like to hold her for a while. She\'s heavy, and she answers late. Be patient with her.', now: 'Quiet hands. Good. Now you, Miss Halim. Don\'t look at me. Look out there.',
    h1: 'She moved. I did that. That was me.', c1: 'A little to the left. Now wait for her. There. Do you feel her come round?', h2: 'My father let me hold the ferry\'s wheel once. I was nine. We went in a circle for half an hour, and he never said a word.', c2: 'Steady as she goes. When you sit that exam, write down tonight, and the name of this ship. I\'ll sign it.', thanks: 'I\'m going to be no use to anybody for the rest of the day. Thank you. I mean it.',
  },
  spa: {
    go: 'Slow Tide? Oh, good. You should. I\'ll ring down and tell them to keep the water still. Come on.', again: 'Again? Sunniva\'s going to start charging you rent. Come on, I\'ll walk you down.', way: 'It\'s the door on the left. It smells like oranges before you even get there.',
    sun: 'Deck 10. Good evening, whatever the clock says. The water\'s ready, the salt\'s warm, and Thida\'s free. None of it costs you anything.', sun2: 'Deck 10. Same as last time? Hot, cold, lie down, tea. You know the way.', h: 'The robes are over there. I\'ll be by the pool with a towel. Take as long as you want. I mean it, I like it in here.', h2: 'I\'ll be by the pool. I brought a book this time. It\'s the exam book. It\'s not relaxing.',
    halim: {
      tray: [['Ginger and lime, cold', 'I told them no sugar, and then I put a little in. You looked like you needed it.', 'calm'], ['Melon on ice', 'Chef Odile says melon\'s the only thing you\'re allowed to eat in a bath. She was very serious about it.', 'full'], ['A cold towel', 'For the back of your neck. Trust me.', 'zip']],
      towel: ['Towel. It\'s been on the warm rail. I put it there when you got in.', 'Here. Don\'t drip on the floor. Sunniva can hear it.'], window: 'My father\'s ferry would fit in that window. I think about that whenever I\'m down here.', bed: 'Don\'t get up. I\'m just turning the page.',
    },
  },
  gala: {
    go: 'After you. We\'ll take the lift to Deck 3, and go in from the top.', again: 'Deck 3, then. You know the stairs by now.',
    card: 'There\'s a card from the captain. It\'s the gala tonight, down in the atrium. He\'s asked if Deck 10 will pour.', early: 'It starts at seven. They\'re still stacking the glasses, and it\'s better not to watch.',
    rest: 'It starts at seven, so there\'s time to lie down. I\'ll draw the curtains and wake you at half past six.', nap: 'Wake me at half past six', later: 'Some other night', up: 'It\'s half past six. The shower\'s hot, and your clothes are out.',
    wear: 'It\'s black tie. Miss Halim pressed all four of them, because she couldn\'t decide for you. Which one?', bare: 'I\'ll go like this', bareA: 'Then the captain will pretend he hasn\'t noticed. He\'s very good at it.',
    put: ['Hold still. The left side always sits lower. There. Now you look like trouble.', 'White\'s a risk with red wine about. I admire it.', 'Miss Halim said red. I owe her twenty dollars.', 'That color belongs at sea. Mind the hem on the stairs.'], on: 'You\'re dressed for it already. Good. One less thing.',
    street: 'We could go in through the hall. But you only get to come down those stairs for the first time once.', stairs: 'You go first. I\'ll be a few steps behind. Don\'t look at your feet. Look at the piano.', stairs2: 'After you. Slowly. Let them turn round.',
    here: 'I\'ll be over here, by the wall. The captain\'s the one in white. Go and talk to him.',
    done: ['Not one drop. I\'ve worked thirty-one of these, and I\'ve seen that three times.', 'A few drops. Nobody saw. I saw, but I\'m nobody.', 'I\'ve ordered a new tablecloth. That one was old anyway.'], dance: 'They\'ve turned the lights down for the waltz. Ask somebody. The ones by the column are only pretending to talk.', late: 'They\'re taking the glasses away. Shall we go up?',
    frame: 'The photographer\'s quick. Your picture\'s in a frame, on the table under the moon.',
  },
  salon: {
    go: 'The private room. Give me a moment to ring down, so they can move the people who owe them money.', again: 'Back to the table. Of course. I\'ll hold on to your car keys, so they can\'t.', hall: 'There are nine cameras along here. One of them has been broken for years. I won\'t say which.', rope: 'It\'s over in the corner, behind the rope.',
    ma: 'The penthouse. Good. I\'ve kept this corner empty since we sailed. This is from the house, to get you started.', ma2: 'Welcome back. Same table, same cards. Let\'s see if it\'s the same luck.', take: 'Take it. They\'ve already worked out how they\'ll get it back.', stay: 'I\'ll be here, by the sofa. If you start chasing it, I\'ll cough.', no: 'This one\'s for Deck 10. No offense. The tables out there pay just the same, only slower.',
  },
  cabana: {
    go: 'Good. It\'s been made up since this morning, and nobody\'s used it but the wind.', again: 'I hoped you\'d say that. I\'ve already sent the ice up.', look: 'The first one, with the name on it. There are people on this deck who\'d pay a lot for it, and I enjoy telling them no.', here: 'Lie down. I\'ll be right beside you, and I won\'t hear a thing.',
    no: '"Reserved for the penthouse." Under it, smaller: "Thank you for understanding." There\'s a towel folded into a ship on the bed.',
    ask: ['There. What can I open for you?', 'Another one? Nobody\'s counting. I am, but I\'m not nobody.'],
    d: [['Champagne', 'calm', 'I\'ve opened maybe nine thousand of these. I still like the sound.'], ['Cold beer', 'calm', 'In a glass, please. You can drink it from the bottle when I\'m not looking.'], ['Coconut water and lime', 'full', 'The coconut came on in the last port. It was on a tree on Tuesday.']],
    none: 'Then I\'ll just stand here and enjoy it with you.', nap: 'Close your eyes. I\'ll wake you a few minutes before.', eve: 'It\'s time. Look, just left of the lantern. It goes faster than you think.', dawn: 'It\'s time. I brought a blanket about four, you didn\'t notice. Look at that.',
    more: [['A cold towel', 'It\'s been in the ice since noon. Put it on the back of your neck, that\'s where it counts.', 'zip'], ['Mango and pineapple, on ice', 'From Chef Odile. She cut it into little ships. Please eat them before she comes up to look.', 'full']],
    day: ['The canvas moves, and the light on the bed moves with it.', 'Somebody\'s laughing down by the pool. Up here it\'s only wind.', 'You try to remember the last time you lay down in the daytime. You can\'t.'], night: ['The wake goes back and back, until it\'s just dark.', 'More stars than you\'ve seen in your whole life in the city.', 'One small light, very far out. Somebody\'s fishing.'], port: ['The cranes work all night. From here it\'s almost pretty.', 'You can hear the city, but only just. Like a radio in another room.'],
  },
  ashore: {
    go: 'Of course. Your bags went down an hour ago, so there\'s nothing to carry. I\'ll get my jacket.', again: 'Then I\'ll see you to the car. I always do.', cas: 'Some of them have been in here since the last port. They think it\'s Tuesday.', girl: 'Miss Halim isn\'t supposed to be down here. If anybody asks, I can\'t see her.', gang: 'Mind the step. It\'s higher on the way out.', car: 'That\'s Mr. Lok, outside the side door. He\'s been there since five.',
    h: 'I took the crew stairs. I wanted to say it properly. Thank you for staying with us.', h2: 'I put the chocolates in your bag. All of them. Don\'t tell him, he counts.',
    ask: 'This is as far as I go. I\'ve walked people to this door for thirty-one years, and I still don\'t like the part after.', by: ['That\'s too much. Half of it goes to Miss Halim. She\'ll say no, so I\'ll put it in her shoe.', 'You\'ve got a good handshake. I\'ve had presidents who didn\'t.', 'Don\'t say when. Just come. I make the bed up every morning either way.'],
    dock: 'We\'re alongside. That\'s % out there. There\'s no hurry, but whenever you like, I\'ll walk you down.',
  },
  show: { go: 'The front row. Nobody ahead of you but the cast. Shall we?', again: 'I\'ll ring Peng. He\'ll have dusted the seats before we\'re out of the lift.', peng: 'There you are. These two are yours, and the one beside them is for your coat. What would you like to see?', after: 'I\'ve seen that one sixty times. I still look at the floor for the last minute. Shall we go up?' },
  ride: { c: ['I\'ve asked them to leave this car alone until we\'re back.', 'In the old days there was a boy in here to press the button. I was the boy.', 'If anybody stops you for a photograph, look at me, and I\'ll be rude to them.'], h: ['I know every sound this lift makes. That one\'s normal.', 'I usually take the stairs. You carry a tray up nine decks, you learn who your friends are.', 'My heart\'s going. Is yours going? Mine\'s going.'] },
  there: { c: ['Is there anything you need?', 'I\'m quite comfortable here. Take your time.'], h: ['Yes? I\'m here.', 'We don\'t have to go yet, do we?'] },
  back: { c: 'Home, then. This way.', h: 'Back upstairs. This way.' }, home: { c: 'Here we are. I\'ll see to the lights.', h: 'Home. If you want anything, I can be down in the kitchen and back in six minutes.' }, free: { c: 'Of course. Ring when you want me.', h: 'Okay. Ring if you need me. I\'ll hear it.' },
};

/** the board in the pantry, and what they say when you find it */
export const BOARD = {
  first: { h: 'Oh. You weren\'t meant to see that. Every guest gets a board. When you leave for good he wipes it, and then he writes all of it down in a book.', c: 'Ah. You\'ve found us out. It\'s only so that you never have to ask for the same thing twice.' },
  h: ['The blue is me. If something\'s spelled wrong, that\'s also me.', 'You can tell us if it isn\'t true. People change. He says that\'s the hard part of the job.', 'I read it every morning, like the weather.'],
  c: ['Miss Halim writes too much. She\'s usually right, though.', 'In thirty-one years I\'ve had four guests who read that. Three of them were embarrassed.', 'If you want something taken off, tell me. It was never there.'],
  you: ['It\'s all about you. What you drink, when you sleep. Nobody\'s ever paid this much attention.', 'There\'s more on it than last time.', 'Two kinds of handwriting. One of them is very neat.'],
};
/** when your usual comes and you didn't ring. % is what it is */
export const USUAL = {
  c: ['% You didn\'t ring, I know. It\'s about that time.', '% The way you had it last time.', '% I took the liberty.'],
  h: ['% I had it ready before you sat down. Mr. Cheung says that\'s the whole job.', '% I guessed. I\'m getting good at this.', '% Same as before. Tell me if you ever get tired of it.'],
};

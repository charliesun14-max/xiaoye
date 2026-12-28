// The captain's gala in the atrium: who comes, what they wear, and what everybody says. Used by gala.js. The part with the butlers is in penttext.js, OUT.gala.
import { CAST } from './aboardtext.js';
import { RIVALS } from './saletext.js';

export const CAP = ['Captain Shen', '沈船長'], LIN = ['Photographer Lin', '林攝影師'], CHEUNG = 'Mr. Cheung', BLACK = '#16171c', IVORY = '#efeae0';
const of = n => ({ ...(CAST.flatMap(q => q.who).find(q => q.n === n) || RIVALS.find(q => q.n === n)).look }), zh = n => RIVALS.find(q => q.n === n)?.zh || '';
const tux = (n, o = {}) => ({ ...of(n), wear: 'suit', tux: 1, sleeve: 1, shirt: BLACK, pants: BLACK, shoe: '#0c0c0f', cap: undefined, shorts: undefined, ...o }), gown = (n, c, o = {}) => ({ ...of(n), dress: 1, gown: 1, wear: undefined, sleeve: 0, shirt: c, shoe: '#1a1012', ...o });
/** what you can put on for it: [what the butler calls it, what goes on] */
const T1 = { legs: ['trousers', BLACK], shoes: ['shoes', '#0c0c0f'], bag: ['none'] };
export const CLOTHES = [
  ['The black dinner jacket', { top: ['tux', BLACK], ...T1 }], ['The white dinner jacket', { top: ['tux', IVORY], ...T1 }],
  ['The wine red gown', { top: ['gown', '#7a1f34'], shoes: ['shoes', '#1a1012'], bag: ['none'] }], ['The midnight blue gown', { top: ['gown', '#1d2c5c'], shoes: ['shoes', '#1a1012'], bag: ['none'] }],
];
/** at: where they stand, X and s. w: who they came with. low: there on a phone too. say: while you dance, one after the other */
export const GUESTS = [
  { id: 'rosa', n: 'Rosamund Harrow', zh: '', low: 1, w: 'ans', at: [2.45, 75.7], look: gown('Rosamund Harrow', '#5c3a74'),
    hi: ['Fifty-two years, and he still can\'t tie a bow tie. I did it for him in the lift.', 'It\'s only wine in a pile, when you think about it. So I\'m not thinking about it.'],
    dance: ['Rosamund', 'He\'s sitting this one out. It\'s his knee. Come on, before he changes his mind.'],
    say: ['We had one of those towers at our wedding. Four glasses. Anselm knocked it over.', 'You\'re very careful with me. I\'m not made of sugar.', 'He\'s pretending to look at the piano. Wave at him.', 'Have you got somebody? You don\'t have to say. ...You went quiet, so that\'s a yes.'], bye: 'You\'re a good dancer and a bad liar. Good night, dear.' },
  { id: 'ans', n: 'Anselm Harrow', zh: '', low: 1, w: 'rosa', at: [3.2, 75.95], look: tux('Anselm Harrow'),
    hi: ['I was an engineer. I\'ve been working out the load on the bottom row. It\'s fine. It\'s only just fine.', 'I\'ve got a bad knee and a good view. Go and ask somebody who can stand up.'] },
  { id: 'delph', n: 'Delphine', zh: '', low: 1, w: 'far', at: [-2.4, 75.75], look: gown('Delphine', '#0f5a50'),
    hi: ['I was worried this dress was too much. Then I saw the glasses.', 'He bought me the shoes. They\'re the wrong size. I\'m never telling him.'],
    dance: ['Delphine', 'He says he doesn\'t mind. He\'s lying, but go ahead.'],
    say: ['A week ago I was filing invoices in a room with no window.', 'He\'s watching, isn\'t he? Good.', 'When we get off this ship, we\'ll have to decide what it was. Not tonight.', 'Turn me toward the windows. I want to see the water go by.'], bye: 'I\'m going to go and stand on his feet now. Thank you.' },
  { id: 'far', n: 'Mr. Farouk', zh: '', low: 1, w: 'delph', at: [-3.15, 76.05], look: tux('Mr. Farouk', { shirt: IVORY }),
    hi: ['She looks like that, and she asked me if it was too much.', 'I own three carpet shops. I\'ve argued with ministers. I\'ve never been this nervous.'] },
  { id: 'amory', n: 'Mrs. Amory', zh: zh('Mrs. Amory'), low: 1, w: 'bell', at: [2.35, 78.55], look: gown('Mrs. Amory', '#3a2a3e'),
    hi: ['You\'ve got the green chair, downstairs. Of course I know who you are.', 'They pour it at the top, and it always reaches the bottom. That\'s the only trick there is, dear.'],
    dance: ['Mrs. Amory', 'I\'d like to be asked again, slower. ...Yes. That\'s better. Yes.'],
    say: ['Small steps. I\'ve got one good hip, and it isn\'t this one.', 'My husband danced like a man moving a piano. I miss it every day.', 'You\'re counting. Everybody counts. The trick is to count and talk at the same time.', 'If there\'s a painting you keep going back to look at, buy it. It\'s the ones you leave that you remember.'], bye: 'Thank you. Now go and find somebody your own age, and step on their feet.' },
  { id: 'bell', n: 'Dr. Bellweather', zh: zh('Dr. Bellweather'), w: 'amory', at: [3.0, 78.75], look: tux('Dr. Bellweather'),
    hi: ['The flat glass is called a coupe. People say it was modeled on a queen. It wasn\'t. It\'s older than she was.', 'I\'ve written a book about tide clocks. Nobody here has asked me about it. You could be the first.'] },
  { id: 'vidal', n: 'Paloma Vidal', zh: zh('Paloma Vidal'), low: 1, w: 'rhee', at: [-2.45, 78.6], look: gown('Paloma Vidal', '#a3202c'),
    hi: ['Half the stones in this room are glass. I won\'t say which half.', 'You came down those stairs like you meant it. That\'s most of the work.'],
    dance: ['Paloma Vidal', 'One. I have to be charming at six in the morning.'],
    say: ['You lead the way you drive. I\'ve heard how you drive.', 'That woman by the tree is wearing a real one. The man with her doesn\'t know.', 'I grew up over a dance hall. I learned this through the floor.', 'Don\'t look at the captain. He\'s counting too.'], bye: 'That was better than I expected. I don\'t expect much, so don\'t let it go to your head.' },
  { id: 'rhee', n: 'Mr. Rhee', zh: zh('Mr. Rhee'), w: 'vidal', at: [-3.05, 78.85], look: tux('Mr. Rhee'),
    hi: ['Somebody told me there\'d be a man here tonight who sells ships. It isn\'t you, is it? Pity.', 'I don\'t drink. I come to see who does.'] },
  { id: 'pilar', n: 'Pilar', zh: '', at: [8.3, 78.6], look: gown('Pilar', '#23344e'),
    hi: ['I only packed one good dress. It was hers.', 'I nearly stayed in the cabin. Then I could hear the music through the floor.'],
    dance: ['Pilar', 'I don\'t really... All right. Yes. Before I think about it.'],
    say: ['My mother always said she\'d dance on a ship one day. It was one of those things people say.', 'I\'m not crying. It\'s the lights.', 'I put a glass down for her, over there at the end. Nobody\'s moved it.', 'I think I\'ll do it in the morning. Off the back, when the sun comes up.'], bye: 'Thank you. Everybody asks me how I am. You\'re the first one who asked me for something.' },
  { id: 'kwame', n: 'Kwame', zh: '', at: [-8.3, 78.4], look: tux('Kwame'),
    hi: ['No phone tonight. I left it in the cabin. Look at my hand, it keeps reaching for it.', 'When we get in, I\'ve got two hundred people to talk to. Tonight I\'ve got one glass.'],
    dance: ['Kwame', 'My daughter taught me this in the kitchen. Don\'t expect much.'],
    say: ['She stands on my shoes. It\'s easier that way.', 'I had it all written down, what I\'m going to tell them. I threw it off the back of the ship this morning.', 'You ever have to tell somebody something that ends their year?', 'I\'ll say it to their faces, and then I\'ll stay until the last one\'s done shouting. That\'s the plan.'], bye: 'I\'m going to go and call her. I know. I know I said no phone.' },
];
export const CAPT = {
  look: { shirt: '#f4f4f6', pants: '#f4f4f6', wear: 'suit', tux: 1, shoe: '#f0eee8', cap: '#f4f4f6', peak: 1, hair: '#d8d6d2', beard: '#d8d6d2', sleeve: 1, h: 1.02, seed: 'shen' },
  hail: ['Ladies and gentlemen. Deck 10.', 'Here they are. Deck 10, ladies and gentlemen.'], hail2: 'Somebody knows how to use a staircase. Good evening.',
  ask: ['Good evening. You clean up well. I\'ve seen you come aboard, so I can say that.', 'Whoever has Deck 10 pours the tower. That was the rule before I got here, and I\'ve never asked why. Will you?'], ask2: 'Back again. They\'ve stacked it a little straighter this time. Will you pour?',
  yes: 'I\'d be honored', what: 'What if I spill it?', whatA: 'Then you\'ll be the fourth. The third was a prime minister, and we still talk about the tablecloth. Will you?', no: 'Not yet',
  self: 'Nobody\'s got Deck 10 tonight, so I\'m pouring it myself. My hands aren\'t what they were. That\'s half the fun. Shall we?', selfY: 'Go ahead, Captain', bare: 'It\'s black tie tonight. You don\'t have to. But they\'ll look at you, and then they\'ll look at me. The purser keeps a few things behind the desk.', bareY: ['Borrow a dinner jacket', 'Borrow a gown', 'I\'m fine like this'], bareN: 'Then stand at the back with the photographer. He likes the company.', lent: 'Keep it. It was made for somebody who never came to collect it.',
  who: 'Who\'s driving the ship?', whoA: 'Second Officer Oduya. He asked me for one hour alone with her. I said yes before he could change his mind.',
  after: ['It\'s done, and nobody died. Go and ask somebody to dance.', 'My feet hurt. Don\'t tell the passengers.'], more: 'One more picture', long: 'How long have you done this?', longA: ['Every crossing for twenty-six years. Before that, I was the one who swept up the glass.', 'It\'s the only hour of the week when nobody asks me about the weather.'], bye: 'Good night, Captain',
  wait: 'No hurry. Tell me when.', step: 'Up on the step. Slowly now. She likes it slow.', go: ['One glass. That\'s all you have to look at. The rest of it looks after itself.', 'Tip it until it runs, and then just hold it there.'], quit: 'I\'ll finish it. Mind the step.', mine: 'Stand back a little, everybody. I\'m an old man with a big bottle.',
  best: 'Not a drop. In forty-one years, that\'s the third time.', good: 'A few drops. That\'s for the sea. She always gets some.', bad: 'Well. The tablecloth had a very good evening.', own: 'There. Nobody look at the tablecloth.',
  toast: [
    ['I\'ll keep it short. I\'ve been at sea for forty-one years, and I\'ve never once heard a short one.', 'On my first ship I was nineteen. The cook gave me a glass of something terrible and told me I\'d forget the storms.', 'He was wrong. I remember every one of them. But I remember the glass, too.', 'So. To the people who are awake while you sleep. And to whoever you wish was here.'],
    ['Somebody always asks me if I\'ve ever lost anybody. I have. We don\'t put it in the brochure.', 'That\'s why we do this. For one night, the whole ship\'s in one room, and I can count you.', 'I\'ve counted. You\'re all here.', 'To all of us being here.'],
    ['There are people in this room who won\'t say a word to each other tomorrow. I\'ve read the passenger list.', 'But tonight you\'re all in the same boat. I\'ve waited years to say that, and it still isn\'t funny.', 'To flat water. And to anybody who can\'t sleep.'],
  ], open: 'That\'s the end of the talking. The floor\'s by the windows. Somebody start.',
};
/** what people call out while you pour */
export const POUR = {
  foam: [['Captain Shen', 'Easy. Let it settle.'], ['Dr. Bellweather', 'Too much, too much. Tip it back.'], ['Captain Shen', 'She isn\'t going anywhere. Slower.']],
  miss: [['Mr. Cheung', 'To the left a little. The other left.'], ['Mr. Farouk', 'That\'s the tablecloth!'], ['Rosamund Harrow', 'Oh, the poor cloth.'], ['Captain Shen', 'The ship moves. You have to move with her.']],
  rows: { 2: ['Delphine', 'Oh, look. It\'s starting to run.'], 4: ['Anselm Harrow', 'Look at that. The bottom row\'s holding.'], 5: ['Mrs. Amory', 'It always reaches the bottom, dear.'], 6: ['Rosamund Harrow', 'Nobody breathe.'] },
  next: ['Next one. I\'ve got the empty.', 'Last one. You\'re doing fine.'],
};
export const SHOT = { up: 'Nobody touch a glass! Picture first. You, by the tower. Captain, on the other side. Everybody else, fill in behind.', gone: 'Where did they go? Never mind. Everybody, look at me.', again: 'Everybody back where you were. Yes, again. Somebody blinked.', ready: 'Look at me, and not at the glasses. Three. Two.', done: 'That\'s the one. I\'ll have it framed and sent up to Deck 10.', done2: 'That\'s the one. It\'s on your phone. Somebody had their eyes shut, and it wasn\'t you.', cap: 'The captain\'s gala' };
export const DANCE = { ask: 'May I have this dance?', no: 'Enjoy your evening', date: 'Dance with me', first: ['You start with your left. No. That\'s... yes. That one.', 'Don\'t look down. The floor\'s where you left it.'], turn: ['Oh!', 'Again.', 'You\'ve done this before.'], toe: ['That was my foot.', 'Ow. No, it\'s fine. I\'ve got another one.'], mate: ['I can feel you counting. Keep going, it\'s nice.', 'Everybody\'s looking at us. Let them.', 'If I fall over, we say it was the ship.', 'I\'m going to remember this one.'], mateBye: 'One more? No. Let\'s stop while it\'s perfect.', wait: 'We\'re about to start. Find me after the toast.' };
export const BUSY = 'Shh. The captain\'s talking.';
/** in its frame, on the table under the moon */
export const LOOK1 = ['It\'s you, and the captain, and all those people, and a hundred and forty glasses that nobody\'s touching.', 'Somebody\'s written the date on the back, and "Deck 10". The handwriting\'s very old-fashioned.', 'You look like somebody who does this all the time.'];

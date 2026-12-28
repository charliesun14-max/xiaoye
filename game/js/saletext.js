// The Long Gallery on Deck 2: what's for sale, who wants it, and what the auctioneer says. The paintings themselves are in gallery.js.
import { ART } from './gallery.js';

/** the four things that aren't paintings */
export const THING = {
  jar: { t: 'Moon Jar', by: 'Nobody signed it', y: 'white porcelain, about 1720', p: 220000 },
  vase: { t: 'Oxblood Vase', by: 'Imperial kilns', y: 'copper red glaze', p: 140000 },
  bell: { t: 'Bell from a Drowned Temple', by: 'Cast by the villagers', y: 'bronze', p: 170000 },
  chron: { t: 'Chronometer No. 41', by: 'Works of A. Lindqvist', y: 'brass and glass, in its box', p: 95000 },
};
export const LOT = k => ART[k] ? { ...ART[k], p: ART[k].p * 10, pic: 1 } : THING[k];
export const ALL = [...Object.keys(ART), ...Object.keys(THING)];

export const SORLEY = ['Maren Sorley', '索小姐'];
/** what she says when a lot comes up */
export const INTRO = {
  lanterns: 'This is the one the ship is named for. Teng painted it from a rowboat, on the night they lit ten thousand of them for the people the typhoon took.',
  moon: 'Okabe made this in one winter, by one window. Every fleck of white is ground shell. Every one was put there by hand.',
  cranes: 'Five cranes, going south. There used to be six. The painter gilded over one the week her brother left.',
  koi: 'Lung Piao painted this lying on his stomach on a bridge. He said the fish were the only ones who ever sat still for him.',
  rain: 'Teng again. Eleven at night, in the rain. She said she never found out who the red umbrella was.',
  ring: 'One brush, one breath. Mu An threw away four hundred of these. He kept this one because he sneezed, and it was still good.',
  harbor: 'Red sails on a day with no wind at all. Everyone in it is waiting. That\'s the picture.',
  peony: 'He called it "What My Mother Grew." She had a balcony the size of a door, and it looked like this.',
  jar: 'It isn\'t quite round. Two halves, joined in the middle, and it sagged in the kiln. Three hundred years of people have loved it for that.',
  vase: 'Nobody could control this red. They\'d fire a hundred and break ninety-nine. This is the hundredth.',
  bell: 'A fisherman pulled it up in his net. The temple went under in 1864, and the bell still has its voice.',
  chron: 'It kept time through two wars and one mutiny, and it lost four seconds. Please don\'t wind it. It doesn\'t need you.',
};
/** what you see when you go right up to it */
export const CLOSE = {
  lanterns: 'Up close the lights are only thick dabs of yellow and white. You can see where her thumb went in one of them.',
  moon: 'The white stands up off the paper. If you moved your finger across it, you\'d feel every wave.',
  cranes: 'There\'s a sixth bird. You can only see it from the side, a bump under the gold.',
  koi: 'The black one looks straight at you. The others don\'t bother.',
  rain: 'From here it\'s nothing but strokes. You step back and somebody\'s walking home.',
  ring: 'You can see where the brush ran dry, and that he kept going.',
  harbor: 'There\'s a man on the near boat, one stroke high. He\'s leaning on something, and he\'s been leaning on it for a long time.',
  peony: 'One petal has a bite out of it. He painted the caterpillar too. It\'s under the biggest leaf.',
  jar: 'There\'s a line around the middle where the two halves meet. It leans a little, like somebody listening.',
  vase: 'The red is darkest where it ran and stopped. At the lip it\'s almost white.',
  bell: 'There are names around the rim. You count thirty-one, then the sea has eaten the rest.',
  chron: 'It\'s ticking. Your own watch says the same thing, to the second.',
};
/** a copy is flat: no ridges, no brush. You have to go up to it to see */
export const FLAT = 'The light slides right over it. There are no ridges, no brush marks. It\'s as flat as a photograph.';
export const FLAT2 = 'You look again. It\'s the right picture. It just isn\'t paint. Somebody printed this. Maren Sorley might like to know, before the sale and not after.';

/** the people you bid against. like: how much more (or less) than the estimate it's worth to them */
export const RIVALS = [
  { k: 'amory', n: 'Mrs. Amory', zh: '艾太太', look: { f: 1, dress: 1, long: 0, hair: '#d8d4cc', shirt: '#5a2a5a', shoe: '#2a1c24', h: .95, seed: 'amory' }, like: { peony: 1.75, cranes: 1.3, vase: 1.35, jar: 1.15, ring: .5, rain: .7 }, tell: 'Mrs. Amory has stopped fanning herself.', out: 'Mrs. Amory closes her fan and shakes her head.', win: 'Mrs. Amory smiles at nobody in particular.' },
  { k: 'rhee', n: 'Mr. Rhee', zh: '李先生', look: { wear: 'suit', sleeve: 1, shirt: '#1f2836', pants: '#1f2836', hair: '#17141a', shoe: '#0c0c0f', h: 1.02, seed: 'rhee' }, like: { rain: 1.6, ring: 1.5, lanterns: 1.35, moon: 1.1, jar: 1.3, chron: .7, bell: .6 }, fast: 1, tell: 'Mr. Rhee looks at his phone, then at the picture, then at his phone.', out: 'Mr. Rhee puts his paddle face down on his knee.', win: 'Mr. Rhee is already typing to somebody about it.' },
  { k: 'bell', n: 'Dr. Bellweather', zh: '貝博士', look: { wear: 'jacket', sleeve: 1, shirt: '#6a5238', pants: '#3a3530', hair: '#a8a298', beard: '#a8a298', glasses: 1, shoe: '#3a2418', h: .99, seed: 'bellw' }, like: { harbor: 1.65, chron: 1.9, bell: 1.55, koi: 1.2, moon: 1.15, peony: .6, ring: .5 }, slow: 1, tell: 'Dr. Bellweather takes off his glasses and cleans them.', out: 'Dr. Bellweather writes something down, and underlines it, and stops.', win: 'Dr. Bellweather looks a little frightened of himself.' },
  { k: 'vidal', n: 'Paloma Vidal', zh: '薇小姐', look: { f: 1, long: 1, wear: 'jacket', sleeve: 1, shirt: '#e4e0d6', pants: '#17181c', hair: '#2a1a14', shoe: '#b03a2a', skin: '#c98e62', h: .98, seed: 'vidal' }, like: { koi: 1.55, moon: 1.4, lanterns: 1.3, harbor: 1.2, vase: 1.2 }, eye: 1, tell: 'Paloma Vidal leans back and looks at you instead of the lot.', out: 'Paloma Vidal shrugs. She has a shop to run.', win: 'Paloma Vidal nods, once, like it\'s Tuesday.' },
  { k: 'tel', n: 'The phone', zh: '電話', like: { lanterns: 1.55, cranes: 1.6, bell: 1.5, jar: 1.45, rain: 1.2 }, slow: 1, tell: 'The girl on the phone covers it with her hand, and waits.', out: 'The girl on the phone says something short and hangs up.', win: 'Whoever it was has already hung up.' },
];
/** somebody who deals in the things all day doesn't bid on a copy */
export const SITS = 'Paloma Vidal hasn\'t raised her paddle once. She isn\'t even holding it.';

export const HELLO = {
  first: ['Maren Sorley. I sell the things on these walls. What you\'ve seen by the elevators is prints. These are what they were printed from.', 'Walk around. Go right up to them, I mean it. Then sit down in the green chair, and we\'ll see who wants what.'],
  again: ['Back again. Good. The green chair is yours, it always was. It goes with your key.', 'I\'ve hung them a little lower today. People kept looking at the frames.', 'The sale starts when you sit down. That\'s what a penthouse is for.'],
  plain: ['The green chair is for Deck 10, but nobody\'s in it. Go on. If you bid like you mean it, nobody will ask.'],
  wait: ['The next sale is in a few hours. I need time to hang things, and they need time to miss their money.', 'Not yet. Come back later on. In the meantime they\'re free to look at.'],
  none: ['There\'s nothing left. You bought it all. I\'ve been doing this for nineteen years, and I\'ve never had to say that.'],
};
export const START = ['Good evening. {n} lots tonight. Paddles, please, and phones off, unless you\'re bidding on one.', 'Everybody comfortable? {n} lots. Be brave. I\'m paid by how brave you are.', '{n} lots tonight, and Deck 10 has sat down. So nobody\'s going home cheaply.'];
export const OPEN = ['Who\'ll start me off?', 'Somebody open, please.', 'I\'ll take an opening bid.'];
export const TO = ['With {w}.', '{w}, thank you.', 'It\'s {w}\'s bid.', 'Against you now. It\'s with {w}.', '{w} again.'];
export const ME = ['With Deck 10, in the green chair.', 'Thank you. It\'s with you.', 'Yours, for now.', 'The green chair has it.'];
export const JUMP = ['Well. Somebody\'s in a hurry. It\'s with the green chair.', 'That\'s a jump. Is anybody going to follow that?', 'Goodness. The green chair, by a mile.'];
export const ONCE = ['Going once.', 'I can wait, but not long. Going once.'], TWICE = ['Going twice.', 'Last chance. Going twice.'];
export const SOLD = ['Sold. To {w}.', 'Sold, and well bought. {w}.', 'That\'s it. Sold to {w}.'], MINE = ['Sold, to the green chair.', 'Sold! It\'s yours. Try to look surprised.', 'Sold, to Deck 10. I\'ll have it wrapped.'];
export const PASS = ['Nobody? Then it goes back on the wall, and it\'ll be more expensive tomorrow.'];
export const HURT = { hot: ['Mr. Rhee doesn\'t like being hurried. He sits up.', 'Somebody behind you says "really?" and doesn\'t put their paddle down.'], cold: ['You can hear a paddle being put away.', 'Two people look at each other. One of them shakes her head.'] };
export const END = { some: 'That\'s the sale. Thank you all. Will the green chair stay a minute? I\'d like to shake your hand.', none: 'That\'s the sale. Thank you all for coming. You were very quiet over there.' };
export const TOLD = ['Which one? ...Show me.', 'She puts a glass to her eye and goes along it, one inch at a time. It takes a while.', 'You\'re right. It\'s a print. Somebody has had the real one for a week, and I\'ve been standing next to this.', 'I\'d have sold it. Tonight, with my name on it. Take this, please, and don\'t argue. And don\'t tell the ship until I have.'];
export const BUTLER = {
  got: ['It\'s here. I had it brought up the back way, so nobody touched it. Where would you like it?', 'A crate came up from Deck 2 with your name on it. Where should it go?'],
  done: ['There. A little to the left would be too far to the left.', 'It was in a warehouse for years, you know. It must be glad to be looked at.', 'Yes. That\'s where it wanted to be.'],
  thing: ['I\'ve put it on a stand in the hall, by the glass. Miss Halim has been told not to run.', 'It\'s in the hall. I dusted it myself. I don\'t think I breathed.'],
  fake: 'I should tell you something. I held it up to the light. It\'s a print. A very good one, and I\'m very sorry. I\'ll hang it anyway, if you like. It\'s still a nice picture.',
};
export const HOME = 'They\'ll keep it wrapped for you, down in the vault. It needs a wall, and the penthouse on Deck 10 has walls.';

// Everything anybody says in Slow Tide, the spa on Deck 2.
export const SUNNIVA = ['Sunniva Dahl', '黛小姐'], THIDA = ['Thida', '媞妲'];
/** treatments: name, price, what they do for you afterwards, what she says when you lie down */
export const LIST = [
  { k: 'deep', n: 'Deep tissue, for people who carry things', p: 4800, fx: 'zip', go: 'Face down. Put your face in the ring. If it hurts, say so. I\'ll only believe you the second time.' },
  { k: 'stone', n: 'Warm stones', p: 5600, fx: 'calm', go: 'Face down, please. The stones come from my grandmother\'s river. She said I could take ten. I took eleven.' },
  { k: 'head', n: 'Head, neck and shoulders', p: 3200, fx: 'calm', go: 'Face down first. We start at the shoulders. That\'s where everybody keeps it.' },
];
export const HELLO = {
  first: 'Welcome to Slow Tide. That\'s the sea in the window. The real one. We\'re the only room on board where it\'s at the same height as you.',
  rich: 'Deck 10. I\'ve kept the water warm for you. Everything in here is yours, and nobody will bring you a bill.',
  again: ['You came back. Good. Most people do this once and then talk about it for a year.', 'The water\'s thirty-eight degrees. It\'s always thirty-eight degrees. That\'s the whole secret.', 'Take your time. There\'s no clock in here. I took it down myself.'],
  done: 'You went all the way round. Look at your shoulders. They\'ve come down about two inches.',
};
export const ASK = {
  list: 'I\'d like a treatment', how: 'What should I do first?', water: 'Tell me about this place', bye: 'Goodbye',
  how2: ['Hot, cold, rest, tea. In that order. Go and get warm, in the pool or in the salt. Then go and be sorry for a minute, in the fog shower or with the ice.', 'Then lie down on a warm stone and look at the water, and have something hot to drink. People skip the lying down. The lying down is the point.'],
  pick: 'All right. Which one?', none: 'Not today', ready: 'Thida\'s ready for you. The wooden door, at the back on the right. She\'ll hear you before you hear her.', short: 'That\'s %. You don\'t have it with you. The water and the salt are included, though, and they\'re the best part.',
  tales: [
    ['I\'m from a town with four hundred people and one road. In winter the sea was the only thing that moved. So I watched it.', 'I asked for this room because of the window. The engineers said it couldn\'t be done. I said I\'d wait.'],
    ['My father fished. He came home so cold he couldn\'t undo his own buttons, and my mother had a tub ready. He never said thank you. He just stopped shaking.', 'That\'s what I do for a living. I wait for people to stop shaking.'],
    ['A man came in here once and sat in the pool in his suit. He sat there for two hours. I gave him a towel and asked nothing.', 'He owned a bank in the morning. By the evening he didn\'t. He writes to me at New Year.'],
  ],
};
export const POOL = ['It\'s exactly as warm as you are. After a while you can\'t tell where you stop.', 'The sea goes by at the height of your chin. Out there it\'s black and cold and forty fathoms down. In here somebody\'s folding towels.', 'The jets move from your shoulders to your back. You hadn\'t noticed how hard you were holding on.'];
export const POOLDAY = ['The sun comes in off the waves and moves around on the ceiling.', 'A wave comes up almost to the glass, looks at you, and goes down again.', 'You could fall asleep like this. You\'d wake up in another country.'];
export const POOLPORT = ['Across the water the whole city\'s lit up, and none of it can reach you.', 'Somebody goes by in a small boat, looks up, and waves. You wave back with one foot.', 'All that noise out there, and in here you can hear water drip.'];
export const BED = ['The stone\'s warm all the way through, like a wall that\'s had the sun on it all day.', 'You follow one wave until it\'s gone. Then you pick another one.', 'For the first time in a long while, nobody knows where you are. Nobody who\'d mind.'];
export const SALT = ['The walls glow like the inside of a fire. The air tastes of the sea.', 'You breathe in, and it goes further down than it has in weeks.', 'It\'s so quiet you can hear the salt tick as it warms up.'];
export const STORM = ['Warm rain, a lot of it, all at once. Somewhere behind the tiles it thunders.', 'It smells of leaves and wet earth. You keep looking up for the clouds.'], FOG = ['Oh, that\'s cold. That\'s very, very cold.', 'Your heart kicks twice, and then everything\'s clear. Every light has an edge.'];
export const ICE = ['You rub a handful of it over your arms and the back of your neck. It\'s gone in seconds. You\'re awake.', 'It crunches, it burns, it melts down your sleeve. You\'d do it again.'], TEA = ['Ginger, honey and something bitter. It goes down like a small warm stone.', 'Barley and orange peel. The cup\'s exactly the right size for two hands.'];
/** the way round: what you just did, what's next */
export const ROUND = { hot: 'That\'s the warm part. Now something cold: the fog shower, or the ice.', cold: 'Now lie down. The stone beds, by the window.', rest: 'And a cup of tea, on the right. Then you\'ve been all the way round.', tea: 'All the way round. You feel about ten years younger, and a little stupid, in a good way.' };
export const ROBE = { on: 'It weighs almost nothing, and it\'s warm. Somebody\'s sewn a small wave on the pocket.', off: 'Your own clothes are on the hook. Somebody\'s brushed them.' };
/** on the table */
export const TABLE = {
  who: 'I\'m Thida. You don\'t have to talk. Some people talk. It goes in one ear and out through my hands.',
  start: ['Your left shoulder\'s higher than your right one. That\'s a bag, or it\'s a gun. I don\'t need to know.', 'There. That one\'s old. Two years, maybe three. Does it have a name?', 'You sleep on your right side, and you wake up at four. Am I close?'],
  press: 'How\'s that? Softer, or harder?', p: ['Softer, please', 'That\'s perfect', 'Harder'], pr: ['Softer. Good. Not everybody can say it.', 'Then I\'ll stay right there.', 'Harder. All right. You asked. Think of something nice.'],
  breath: 'Now breathe with me. In while the light in the water gets bigger. Out while it gets smaller.',
  bi: 'Breathe in', bo: 'And out',
  good: 'There it goes. Did you feel that? That was your back, letting go of somebody.', mid: 'Better. You breathe like a person who listens at doors. We\'ll work on it.', bad: 'You\'re holding your breath. Everybody does. It\'s only air. There\'ll be more of it.',
  tales: ['My grandmother did this in Mandalay, under a tree, for a bowl of rice. She was blind. She said faces lie, and backs don\'t know how.', 'I had a famous singer on this table once. She cried from the neck down. Her face never moved.', 'Captain Shen comes on Sundays. Forty-one years at that wheel. His hands are still turning it when he\'s asleep.', 'Mr. Cheung has never booked. I told him he walks like a man with a tray on each shoulder. He said, "I am a man with a tray on each shoulder."'],
  turn: 'Turn over now, slowly. Look at the ceiling. I had them put the stars in, because people were counting the screws.',
  head: ['Close your eyes, or don\'t. The stars go on either way.', 'Everything you were going to say to somebody, you can say it tomorrow.'],
  end: ['Lie there as long as you like. Then get up like an old lady. Side first.', 'That\'s all of it. Drink water. And don\'t carry anything until tomorrow. Yes, I know. Try.'],
  out: ['You sit up. The room\'s in the same place. You\'re not, quite.', 'Your arms feel like somebody else\'s. Somebody who\'s been on vacation.'],
};
export const NOTPAID = 'Sunniva keeps the book. Ask her at the desk, and then come and lie down.';

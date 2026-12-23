// Where each of the newer activities lives. The first room is the one the guide light goes to; the others have one too.
// The main session puts the machine or table in. Until a room has one (an act with the game's id), quests.js lets you ask whoever runs the place.
export const VENUES = {
  // kitchens and counters
  ramen: ['noodle'], boba: ['tea'], fold: ['cookery', 'hotpot'], stack: ['breakfast'], sushi: ['sushi'], pour: ['teahouse'], roast: ['herb', 'teahouse'], bao: ['bakery'], scent: ['boutique', 'incense', 'massage'],
  // fair and arcade
  ringt: ['toys', 'xblanket'], pachi: ['arcade'], puck: ['arcade'], darts: ['bar'], goldf: ['aquarium'], tiles: ['boardgame', 'mahjong'], lantern: ['sky', 'xwish'],
  // things that need fixing, sorting or sending
  wires: ['moto', 'phone'], racks: ['netcafe', 'office'], rails: ['station'], sort: ['cloth', 'laundry'], drone: ['dispatch', 'roof'],
  // hands, eyes and ears
  stars: ['planet'], ink: ['paperie', 'school'], press: ['art'], piano: ['studio', 'ktv'], drum: ['dance', 'temple'], scratch: ['record', 'radio'], pet: ['catcafe'],
  // on your feet
  pong: ['gym', 'yoga'], climb: ['gym'] };
/** the activities a kind of room holds */
export const gamesIn = key => Object.keys(VENUES).filter(g => VENUES[g].includes(key));

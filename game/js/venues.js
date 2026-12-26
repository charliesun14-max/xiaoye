// Where each of the newer activities lives. The first room is the one the guide light goes to; the others have one too.
// The main session puts the machine or table in. Until a room has one (an act with the game's id), quests.js lets you ask whoever runs the place.
export const VENUES = {
  // up in Shanghai's towers
  rail: ['cnpearl'], ledge: ['cnledge'], jump: ['cnbridge'], fly: ['cnspiral'],
  // out in the street, with the people who do it every night (openair.js)
  fish: ['xfish'], aunties: ['xdance'], arm: ['xarm'], chess: ['xchess'], sky: ['xsky'], kick: ['xkick'], cups: ['xcups'], punch: ['xpunch'], busk: ['xbusker'], wall: ['xclimb'], skate: ['xskate'], kite: ['xkite'], kart: ['xkart'], bird: ['xbird'], jets: ['xjets'], mural: ['xpaint'], muralq: ['xpaint'], laser: ['laser'], zaprun: ['laser'], cue: ['cues'], tricks: ['cues'],
  // kitchens and counters
  ramen: ['noodle', 'cnnoodle'], boba: ['tea'], fold: ['cookery', 'hotpot', 'wonton'], stack: ['breakfast', 'drumgrill'], sushi: ['sushi'], pour: ['teahouse'], roast: ['herb', 'teahouse'], bao: ['bakery', 'lanekitchen'], scent: ['boutique', 'incense', 'massage'],
  // fair and arcade
  ringt: ['toys', 'xblanket'], pachi: ['arcade'], puck: ['arcade'], darts: ['bar'], pops: ['xmballoon'], goldf: ['aquarium'], tiles: ['boardgame', 'mahjong', 'bathhouse'], lantern: ['sky', 'xwish'],
  // things that need fixing, sorting or sending
  wires: ['moto', 'phone', 'lathe'], racks: ['netcafe', 'office', 'pcbang', 'krhall'], rails: ['station'], sort: ['cloth', 'laundry', 'cleaner', 'freight'], drone: ['dispatch', 'roof'],
  // hands, eyes and ears
  stars: ['planet'], ink: ['paperie', 'school'], press: ['art', 'printshop'], piano: ['studio', 'ktv'], drum: ['dance', 'temple'], scratch: ['record', 'radio'], pet: ['catcafe'],
  // on your feet
  pong: ['gym', 'yoga'], climb: ['gym'] };
/** the activities a kind of room holds */
export const gamesIn = key => Object.keys(VENUES).filter(g => VENUES[g].includes(key));

// What to do in each small game, for somebody holding a controller and for somebody with a finger on the glass. The keyboard's words are in the games themselves (how).
// {0} is the bottom button, {4} and {5} the two on the shoulders.
import { named } from './pad.js';
import { price } from './where.js';

const H = {
  claw: [`{0} drops the claw. Aim for the middle of a toy. ${price(10)} a try.`, `Tap to drop the claw. Aim for the middle of a toy. ${price(10)} a try.`],
  sing: ['Keep the light on the line. Left stick, up and down.', 'Keep the light on the line. Slide your finger up and down.'],
  beat: ['Hit each arrow as it reaches the line, with the cross or the left stick.', 'Tap each lane as its arrow reaches the line.'],
  shrimp: ['A wobble is a nibble. When the float goes right under, press {0}. One minute.', 'A wobble is a nibble. When the float goes right under, tap. One minute.'],
  hoops: ['Press {0} to shoot when the ring lines up. 40 seconds.', 'Tap to shoot when the ring lines up. 40 seconds.'],
  bowl: ['Press {0} once to set your line and once more to let go. Three frames.', 'Tap once to set your line and once more to let go. Three frames.'],
  fortune: ['Think of your question. {0} throws the moon blocks.', 'Think of your question. Tap to throw the moon blocks.'],
  tarot: ['Press {0} three times to turn your cards.', 'Tap three cards.'],
  quiz: ['Left and right to choose, {0} to answer.', 'Tap an answer.'],
  photo: ['Four flashes. {0} changes your face before each one.', 'Four flashes. Tap to change your face before each one.'],
  ramen: ['Put in what the ticket shows. Left and right to choose, {0} to add it.', 'Put in what the ticket shows. Tap a bin to add it.'],
  boba: ['Left, right, left, right to keep the shake in the green. Then {0} to seal it. Four cups.', 'Drag left and right to keep the shake in the green. Then tap to seal it. Four cups.'],
  fold: ['Press {0} as the light passes each mark. Six dumplings, and they get quicker.', 'Tap as the light passes each mark. Six dumplings, and they get quicker.'],
  stack: ['{0} drops each basket. What hangs over the edge is lost.', 'Tap to drop each basket. What hangs over the edge is lost.'],
  sushi: ['Watch the plate the chef names and follow its lid. Left and right to choose, {0} to lift it.', 'Watch the plate the chef names, follow its lid, and tap it.'],
  pour: ['Hold {0} to pour. Let go so the tea stops on the line. It falls a long way.', 'Hold your finger down to pour. Let go so the tea stops on the line. It falls a long way.'],
  scent: ['Add drops until your bottle matches theirs. Left and right to choose, up to add a drop, {0} to hand it over.', 'Tap the oils until your bottle matches theirs. Then tap your bottle to hand it over.'],
  roast: ['The leaves darken as they turn. Press {0} when they match the card. Six batches.', 'The leaves darken as they turn. Tap when they match the card. Six batches.'],
  ringt: ['Aim with left and right. Hold {0} for distance, and let go. Ten rings.', 'Slide to aim, hold for distance, and let go. Ten rings.'],
  pachi: ['Up and down set the power. Hold {0} to fire. Forty balls.', 'Slide up and down to set the power. Hold to fire. Forty balls.'],
  darts: ['Steer against the sway with the left stick. Hold {0} to hold your breath, let go to throw.', 'Slide to steer against the sway. Holding on holds your breath, letting go throws.'],
  goldf: ['Move the paper net with the left stick. Hold {0} to dip it, and let go under a fish to lift. Go slowly in the water, because the paper tears.', 'Your finger dips the paper net and moves it. Let go under a fish to lift. Go slowly in the water, because the paper tears.'],
  tiles: ['Take away matching tiles. A tile is free if one side is open and nothing sits on it. Left stick to choose, {0} to take. 90 seconds.', 'Tap matching tiles to take them away. A tile is free if one side is open and nothing sits on it. 90 seconds.'],
  wires: ['Turn the pieces until the battery reaches the lamp, the horn and the motor. Left stick to choose, {0} to turn. 80 seconds.', 'Tap the pieces to turn them, until the battery reaches the lamp, the horn and the motor. 80 seconds.'],
  racks: ['Pressing a unit flips it and its neighbors. Turn every light off. Left stick to choose, {0} to press. 80 seconds.', 'Tapping a unit flips it and its neighbors. Turn every light off. 80 seconds.'],
  stars: ['Remember the line, then join the stars in the same order. Left stick to choose, {0} to join. Five skies.', 'Remember the line, then tap the stars in the same order. Five skies.'],
  ink: ['{0} starts the brush and the left stick steers it. Follow each stroke in order, and stay on the line.', 'Draw along each stroke in order, and stay on the line.'],
  rails: ['Send each train to the station of its color. Left stick to choose the points, {0} to switch them. Fifty seconds.', 'Send each train to the station of its color. Tap the points to switch them. Fifty seconds.'],
  press: ['Each plate slides about. Press {0} when it sits on the ghost of the one below. Three posters.', 'Each plate slides about. Tap when it sits on the ghost of the one below. Three posters.'],
  pong: ['Slide the paddle with the left stick. Hitting the ball with the edge sends it wide. First to five.', 'Your finger slides the paddle. Hitting the ball with the edge sends it wide. First to five.'],
  puck: ['Move your mallet with the left stick. First to five, or most after 60 seconds.', 'Drag your mallet. First to five, or most after 60 seconds.'],
  drum: ['Listen, then play it back. Left for the rim, right for the skin. Three slips and it\'s over.', 'Listen, then play it back. Tap the left side for the rim, the right side for the skin. Three slips and it\'s over.'],
  sort: ['Left for whites, down for colors, right for socks. Forty-five seconds.', 'Tap the basket each thing belongs in: whites, colors or socks. Forty-five seconds.'],
  piano: ['Play the lit note on the staff. Left and right to choose a key, {0} to play it. Fifty seconds.', 'Tap the piano key of the lit note on the staff. Fifty seconds.'],
  bao: ['Grab the buns as they pop up, never the cat. Left stick to choose, {0} to grab. Forty seconds.', 'Tap the buns as they pop up, never the cat. Forty seconds.'],
  pet: ['Hold {0} to pet her. Stop as soon as her ears go back. Three swipes and she leaves.', 'Hold your finger down to pet her. Stop as soon as her ears go back. Three swipes and she leaves.'],
  lantern: ['Steer with the left stick. Collect wishes, miss the wires. Three knocks and it burns out.', 'Slide your finger to steer. Collect wishes, miss the wires. Three knocks and it burns out.'],
  scratch: ['Pull with left, push with right, let go for the gaps. Follow the track for forty seconds.', 'Drag the record back and forth, and let go for the gaps. Follow the track for forty seconds.'],
  drone: ['Hold {0} or up to climb, left and right to lean. Ten rings, 50 seconds.', 'Hold your finger where you want to go. Ten rings, 50 seconds.'],
  climb: ['Left hand or right hand? Press left or right to grab the hold of your route\'s color, and watch for the route to change.', 'Left hand or right hand? Tap the side that has your route\'s color, and watch for the route to change.'],
  bj: ['Get closer to 21 than the dealer without going over. She has to draw to 16 and stop on 17. Left and right to choose, {0} to do it. {4} and {5} change your chip.', null],
  roul: ['A number pays 35 to 1, a dozen or a row 2 to 1, and the rest pays even money. Up goes to the cloth. {0} puts a chip down. {4} and {5} change your chip.', null],
  slot: ['Three the same across the middle or corner to corner pays. Two boats in the middle pay a little. {0} pulls the handle.', 'Three the same across the middle or corner to corner pays. Two boats in the middle pay a little. Tap to pull the handle.'],
  morse: ['Tap {0} for a dot, hold it for a dash. Send as much as you can in 60 seconds.', 'Tap for a dot, hold for a dash. Send as much as you can in 60 seconds.'],
  xray: ['Press {0} to pull out the one in the middle if it\'s hiding a gun, a knife, gold, watches or a tusk. Leave the rest alone. 50 seconds.', 'Tap the suitcases that are hiding a gun, a knife, gold, watches or a tusk. Leave the rest alone. 50 seconds.'],
  bids: ['{0} raises your paddle. Buy a thing for less than it\'s worth. The woman in green always knows, so watch where she stops. Six lots.', 'Tap to raise your paddle. Buy a thing for less than it\'s worth. The woman in green always knows, so watch where she stops. Six lots.'],
  lists: ['Find the right name and the right age on the page. Left stick to choose, {0} to mark it. A wrong one costs four seconds. 60 seconds.', 'Find the right name and the right age on the page, and tap it. A wrong one costs four seconds. 60 seconds.'],
  cut: ['Steer the scissors with the left stick, up and down, and stay on the chalk line. 35 seconds.', 'Slide your finger up and down to keep the scissors on the chalk line. 35 seconds.'],
  tune: ['Turn the dial with left and right until the voice comes clear. Then hold still. 60 seconds.', 'Drag the dial until the voice comes clear. Then hold still. 60 seconds.'],
  waltz: ['Three beats to the bar. Step with the cross or the left stick when the ring closes. 45 seconds.', 'Three beats to the bar. Tap that side of the floor when the ring closes. 45 seconds.'],
};
/** 'pad', 'touch' or 'keys': what's being played with right now */
export const hand = () => { const c = document.body.classList; return c.contains('pad') ? 'pad' : c.contains('touch') ? 'touch' : 'keys'; };
/** the same for a few words inside a picture */
export const tip = (keys, pad, touch) => { const w = hand(); return w === 'pad' ? pad.replace(/\{(\d)\}/g, (_, i) => named(+i)) : w === 'touch' ? touch : keys; };
export const how = (id, G, w = hand()) => { const t = H[id]?.[w === 'pad' ? 0 : w === 'touch' ? 1 : 2]; return t ? t.replace(/\{(\d)\}/g, (_, i) => named(+i)) : G.how; };

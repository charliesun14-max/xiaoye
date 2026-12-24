// What the people you call out say on an ordinary night, in each city. How it works is in posse.js.
import { CITY } from './where.js';

/** who there is to call, here */
export const PEOPLE = { taipei: ['kun', 'swallow', 'hai'], seoul: ['noh', 'swallow'], shanghai: ['luo', 'hai'] }[CITY];
/** how well you know each other, 1 to 5 */
export const LV = ['Still finding out who you are', 'Used to you', 'Trusts you', 'Would take a bullet for you', 'Family'];
/** what each of them can do once they're used to you. k: up, quiet, wall or sure */
export const GIFT = {
  kun: { k: 'up', n: 'Gets you up', t: 'If you go down in a fight, he runs over and pulls you back up. Once a fight.' },
  luo: { k: 'up', n: 'Gets you up', t: 'If you go down in a fight, she runs over and patches you up. Once a fight.' },
  swallow: { k: 'quiet', n: 'Quiet hands', t: 'Crouch, look at somebody who hasn\'t seen you, and give the order. She takes him down.' },
  noh: { k: 'sure', n: 'Doesn\'t miss', t: 'Her shots nearly always hit, and they hit twice as hard.' },
  hai: { k: 'wall', n: 'Stands in front', t: 'When he\'s close to you, he takes about half of what\'s meant for you.' },
};
export const HERE = {
  kun: ['I ran the last two blocks. Okay. Where are we going?', 'I\'m here. I was just eating. I\'ve still got half of it.', 'You called, I came. What do we need?'], swallow: ['You called.', 'I was closer than you think.', 'I\'m here. Keep walking, I\'ll keep up.'],
  hai: ['I\'m here, kid.', 'I was awake. What is it?', 'You did right to call.'], noh: ['I put the sign up. "Back in an hour." It\'s always an hour.', 'Well? I\'ve got my good shoes on.'], luo: ['I walked. It\'s nice when the ground stays still.', 'I\'m off until six. Where to?'],
};
export const HOME = {
  kun: ['Okay. Text me when you get in, so I know.'], swallow: ['Fine. Don\'t let anybody follow you.'], hai: ['Lock your door. ...Both locks.'], noh: ['Good. I can still get that dress done.'], luo: ['Right. I\'ll go and see what my cousin\'s done to the boat.'],
};
export const CLOSER = {
  kun: ['I think I\'m getting better at this. Am I getting better at this?', 'I wasn\'t scared that time. ...I was a little scared.'], swallow: ['I don\'t have to check what you\'re doing anymore. That\'s new.', 'I told somebody I work with you. I don\'t usually tell people things.'],
  hai: ['You move, I move. That\'s how it was with your mother.', 'You\'re all right, kid. I should have said it sooner.'], noh: ['I knew which way you\'d go just now. That doesn\'t happen to me often.', 'If you ever need a coat cleaned, no charge.'], luo: ['I know how you steer now.', 'My mother asked who I keep going out with. I said a friend.'],
};
/** something just happened */
export const OH = {
  jump: { kun: ['You jumped. You jumped onto a moving car!', 'Do I have to do that too? Please say no.'], swallow: ['Next time, tell me before you leave the vehicle.'], hai: ['My heart can\'t take that, kid. I mean it. I\'ve had it checked.'], noh: ['I felt that in my hip, and I was sitting down.'], luo: ['Cars stop, you know. You can get on then.'] },
  crash: { kun: ['Ow. ...I bit my tongue.', 'That was a wall. That was definitely a wall.'], swallow: ['I can walk, you know.'], hai: ['I had a coffee. Now I\'m wearing it.'], noh: ['I\'ll get that out with vinegar. Keep driving.'], luo: ['On the river you\'d have sunk us.'] },
  law: { kun: ['Police! Behind us! What do I do with my face?'], swallow: ['Police. Get off the big roads and out of sight.'], hai: ['Don\'t run from them in a straight line.'], noh: ['Go into a shop and look at something. It works.'], luo: ['Police. Get under the highway, they can\'t see us there.'] },
  rain: { kun: ['It\'s raining. It\'s actually raining. I left my laundry out.'], swallow: ['Good. Rain keeps people indoors.'], hai: ['I said it would rain. It\'s the knee. The knee\'s never wrong.'], noh: ['There goes everybody\'s good coat. I\'ll be busy on Monday.'], luo: ['It\'s just rain. You should see it on the water.'] },
  eat: { kun: ['Can I have the last one? You can say no. ...Can I?'], swallow: ['I\'ll stand. I can see the door from here.'], hai: ['Good. You think better when you\'ve eaten.'], noh: ['Too much salt. I\'ll finish it.'], luo: ['That\'s better than anything on the boat.'] },
};
export const SAVE = { kun: ['Get up, get up, get up! I\'ve got you!'], luo: ['Hold still. ...There. Up you come.'] };
export const WALL = { hai: ['Get behind me!', 'I\'ve got this one.', 'That one was mine.'] };
export const TAKE = { go: ['On it.', 'Stay there. Watch him, not me.'], done: ['He\'s asleep.', 'Done. He never turned around.'], no: ['I can\'t get to him from here.', 'He moved. Leave him.'] };
export const FOCUS = { kun: ['I see him!', 'Okay! That one!'], swallow: ['Got him.'], hai: ['That one. Right.'], noh: ['Mm.'], luo: ['I\'m not hitting anybody. I\'ll yell at him.'] };
export const STAY = { hai: 'I\'ll be right here. I don\'t get bored.', kun: 'I\'ll wait here. Don\'t be long, okay?' };

/** longer talks, when you stop and ask. Same shape as TALK in crewtext.js */
const TALKS = {
  taipei: {
    kun: [
      { ask: '"How\'s your mom?"', say: ['She raised the price of persimmons, and three people yelled at her. She yelled back. She had a great day.', 'She asks about you. I told her you\'re my supervisor. So if you ever meet her, we both work in logistics.'] },
      { ask: '"Did you send in that application?"', say: ['Not yet. I filled in my name and my address. Then there\'s a box that says "current employer", and I put the pen down.', 'What would you write? "Family business"? ...Actually, that\'s not bad.'] },
      { ask: '"What\'s the fastest you\'ve ever driven?"', say: ['A hundred and sixty, on the airport road, at four in the morning. There was nobody else out there. I was so scared I forgot to breathe.', 'Then I went back and did it again the next night.'] },
      { ask: '"Do you get scared when we go out?"', say: ['Every time. My hands go cold. Then we get moving and I\'m fine, and then I get home and I can\'t get my key in the lock.', 'Hai says it never goes away. He says if it ever does, that\'s the day to quit.'] },
    ],
    swallow: [
      { ask: '"Do you ever take a night off?"', say: ['I took one in March. I sat in a movie theater and watched the exits for two hours. I couldn\'t tell you what the movie was.', 'So, no.'] },
      { ask: '"How did you get so quiet?"', say: ['We lived above a card room when I was little. My father slept during the day, and if you woke him up, you were sorry.', 'You learn which boards creak. After that it\'s the same thing with people.'] },
      { ask: '"Is Swallow your real name?"', say: ['No. My real one\'s on one piece of paper, and I know where that is.', 'If I ever want you to have it, you\'ll find it in your pocket one day.'] },
      { ask: '"What do you spend your money on?"', say: ['I pay the rent on an apartment that gets the sun in the morning. Nobody lives there.', 'I go and water the plants. Don\'t say anything nice about it.'] },
    ],
    hai: [
      { ask: '"How\'s your daughter?"', say: ['Fourteen. She\'s taller than her mother, and she thinks I\'m in the furniture business. I told her I move heavy things for people who can\'t.', 'I pick her up from math class on Thursdays. She makes me park around the corner.'] },
      { ask: '"What was my mother like to work for?"', say: ['She never raised her voice. When she got angry, she started tidying up. If you saw her straightening pencils, you left the room.', 'She paid on time, and she knew all our kids\' names. You\'d be surprised how rare that is.'] },
      { ask: '"Why do you still do this?"', say: ['I\'m good at standing next to people. It\'s the only thing I was ever good at.', 'I tried growing tomatoes on the roof once. I watered them every day, and they died anyway. I took that harder than I should have.'] },
      { ask: '"Teach me something."', say: ['Don\'t look at the man who\'s shouting. Look at the one next to him who isn\'t.', 'And eat before, not after. After, you won\'t want to.'] },
    ],
  },
  seoul: {
    noh: [
      { ask: '"Busy week?"', say: ['Eleven suits, two wedding dresses and a bear costume. The bear stands outside a phone store. Somebody was sick in it.', 'Don\'t laugh. Fur\'s very hard.'] },
      { ask: '"Does anybody ever recognize you?"', say: ['Once. An old man brought in a coat. He looked at me for a long time, and then he said, "Light starch, please."', 'He comes in every month. We\'ve never talked about it. I don\'t charge him.'] },
      { ask: '"Have you got friends here?"', say: ['The woman who sells fish cake by the station. She thinks I used to be a nurse. She shows me her ankle.', 'I\'ve been reading about ankles.'] },
    ],
    swallow: [
      { ask: '"Do you like it here?"', say: ['Nobody knows what I do. I bought a scarf yesterday, and the woman told me to have a nice evening, and I think she meant it.', 'I could get used to that. That\'s the problem with it.'] },
      { ask: '"What do you think of Noh?"', say: ['She can hear a door open two floors down, and she can\'t hear you say good morning.', 'I asked her how she used to get in without anybody noticing. She said, "I rang the bell." I think about that a lot.'] },
      { ask: '"Are you still carrying papers?"', say: ['One envelope. It\'s for a girl in Incheon who\'s going to be somebody else by Friday.', 'I looked her in the face when I took her picture. I never used to do that.'] },
    ],
  },
  shanghai: {
    luo: [
      { ask: '"Who\'s driving the ferry tonight?"', say: ['My cousin. He hits the dock every time. The regulars hold on to the rail and look at me like it\'s my fault.', 'It is my fault. I trained him.'] },
      { ask: '"Have you ever been anywhere else?"', say: ['I went to Ningbo once, for a wedding. It was fine. They\'ve got a river too.', 'I\'d like to see one that goes somewhere cold, with ice in it. You\'d have to steer completely differently.'] },
      { ask: '"Do you want to learn to shoot?"', say: ['No. If I learn, I\'ll go and do something with it, and I know exactly whose door I\'d go to.', 'I\'ll carry the bandages. Somebody should.'] },
    ],
    hai: [
      { ask: '"Have you called your daughter?"', say: ['I sent her a picture of a bridge. She wrote back "nice bridge". I\'ve looked at that message about thirty times.', 'I\'m going to send her another bridge.'] },
      { ask: '"What do you make of this place?"', say: ['Back home I know who\'s behind every door. Here I don\'t know a single one of them. I haven\'t slept this well in years.', 'Don\'t tell anybody I said that.'] },
    ],
  },
}[CITY];
/** things said along the way. re: who answers, and what */
const ALONG = {
  taipei: {
    kun: ['There\'s a guy on the next block who fixes scooters all night. He let me watch once. I stayed until it got light.', 'If you want to learn to drift, don\'t learn from me. I learned from a video, and I hit a mailbox.', 'I know a place that does beef noodles until five. The cook\'s mean, but he gives you extra if you finish the soup.', { t: 'Hey, do you think I look older than nineteen?', re: ['swallow', 'You look twelve.'] }, 'I started counting vending machines once. I got to forty, and then a guy asked me what I was doing.', 'I like it when it\'s this late. Everybody who\'s still out has a reason.', { t: 'My mom wants to meet you. I keep telling her you\'re busy.', re: ['hai', 'Let her. She knows anyway. They always know.'] }, 'My shoes are soaked. How are your shoes never soaked?'],
    swallow: ['The guy by the phone shop has been reading the same page for ten minutes. He\'s not after us. He\'s just sad.', 'Walk a little slower. People look at anybody who\'s in a hurry.', 'I know four ways out of this street. One of them goes through a kitchen, and the cook hates me.', 'Somebody\'s going to steal that bike.', 'I delivered a letter to that building once. It turned out to be a love letter. It\'s the only time I ever got a tip.', { t: 'People around here pay a lot of money for quiet. We\'re getting it for free.', re: ['hai', 'Then let\'s not talk.'] }, 'You\'re better at this than you were. You still look at the door you\'re about to use, though.'],
    hai: ['Keep your keys in your left pocket. You\'ll want your right hand free.', 'I used to know every doorman on this street. Now it\'s all cameras.', 'That place had the best roast goose in the city. The owner\'s son turned it into a gym.', 'You haven\'t eaten, have you? I can tell. You start walking into things.', { t: 'Kid, your shoelace.', re: ['kun', 'Which kid?'] }, 'I\'ve been shot in four places. When it\'s about to rain, I can feel every one of them.', 'Quiet night. I don\'t trust those, but I\'ll take it.'],
  },
  seoul: {
    noh: ['Stay on my right. On the left I\'ll just nod at you.', 'That awning\'s going to come down this winter. I told him. He said that\'s what winter\'s for.', 'I don\'t like the new lights. You can\'t tell who\'s tired anymore.', 'Somebody should clean that man\'s coat. It\'s a good coat.', 'If we\'re out past four, I have to go back and turn the boiler on.', 'You\'ve got a loose thread on that sleeve. Don\'t pull it. I\'ll do it later.'],
    swallow: ['Everybody walks fast here. I finally fit in.', 'Three people have tried to sell me a phone case tonight. I bought one. I don\'t know why.', { t: 'That store\'s open all night, and nobody\'s watching the back door.', re: ['noh', 'Leave his back door alone. I wash his aprons.'] }, 'I learned how to say "I\'m just looking." It works on everybody.', 'You can feel the subway through the ground here. I like that. It means there\'s a way out.'],
  },
  shanghai: {
    luo: ['The river\'s high tonight. You can smell it from here.', 'Nobody lives in that building. The lights are on a timer, so it looks like somebody bought it.', 'When I\'m on land too long, I start leaning. Don\'t say anything about it.', { t: 'You drive like you\'re angry at the road.', re: ['hai', 'Let the kid drive.'] }, 'Hear that horn? That\'s the two o\'clock barge. He\'s always late, so it\'s probably three.', 'Somebody\'s frying scallions. It\'s the best smell in the world at this time of night.'],
    hai: ['I counted eleven cameras on that corner. Somebody had hung a coat on one of them.', 'An old woman yelled at me for standing on her chessboard. It was chalked on the ground. I apologized twice.', { t: 'I could live somewhere like this. Get a chair and sit outside with it.', re: ['luo', 'You\'d need a permit for the chair.'] }, 'Keep to the wall side. I\'ll take the road.'],
  },
}[CITY];
export const FREE = { talk: k => TALKS[k] || [], along: k => ALONG[k] || [] };

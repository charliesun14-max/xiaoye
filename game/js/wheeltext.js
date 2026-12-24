// What they say when they're driving you. How it works is in wheelman.js.
/** f: how fast they go. h: how fast when somebody's after you, g: and how well they corner then. red: they stop at red lights */
export const SKILL = { kun: { f: 14.5, h: 22, g: 88, red: 1 }, swallow: { f: 17, h: 27, g: 120, red: 0 }, hai: { f: 12.5, h: 20.5, g: 95, red: 1 }, noh: { f: 12, h: 21, g: 92, red: 1 }, luo: { f: 11, h: 20.5, g: 84, red: 1 } };
export const WHEEL = {
  kun: {
    ask: ['Me? Okay. Okay! Where to?', 'I moved the mirror. Is that all right? Where are we going?', 'I\'ve got it. Where do you want to go?'], go: ['Okay. I know that one.', 'Got it. Belt on, please.', 'Going. Tell me if I miss the turn.'], tour: ['No idea where I\'m going. I love this.', 'Okay. I\'ll just drive.'],
    fast: ['Okay! If we hit something, this was your idea!', 'Faster? Okay. Okay, okay, okay.'], slow: ['Thank you. My hands were going numb.'], there: ['We\'re here! And nobody got hurt.', 'This is it. How was that? Be honest.'], stop: ['Okay. Pulling over.'],
    tire: ['You got the tire! You got it!', 'He\'s spinning out! Oh, man!'],
    run: ['They\'re right behind us! Hold on!', 'I see them, I see them! Turning!'], lost: ['Are they gone? I think they\'re gone. ...My leg won\'t stop shaking.'], no: ['I can\'t get out of here. There\'s a wall. Can you do it?'], back: ['Good. Yes. You do it.'],
    talk: ['I learned to drive in my uncle\'s fish truck. I still check behind me for ice.', 'That guy didn\'t signal. Did you see that? Nobody signals.', 'My mom only sits in the back. She says the front seat is for people who want to die first.', 'When I was ten I wanted to drive a bus. You get a hat, and everybody says good morning.', 'It\'s different when you\'re the one driving. I was too busy to be scared.', 'You can put your feet up. Just not on the glass.'],
  },
  swallow: {
    ask: ['Move over. Where?', 'I\'d rather drive anyway. Where to?'], go: ['Eight minutes. Maybe six.', 'Fine. Keep your window up.'], tour: ['No plan. Good. Nobody can follow that.'],
    fast: ['Finally.', 'Hold the handle. Not my arm.'], slow: ['If you say so.'], there: ['We\'re here. Look before you open the door.', 'This is it.'], stop: ['Here? Fine.'],
    tire: ['Good shot. Again.', 'That\'s one.'],
    run: ['I see them. Don\'t talk for a minute.', 'Keep your head down, or make yourself useful.'], lost: ['They\'re gone. They turned left two blocks ago.'], no: ['There\'s no way to turn around in here. You try.'], back: ['All yours.'],
    talk: ['Every fourth camera on this road is broken. I check on Sundays.', 'I learned to drive in an ambulance. Nobody ever stops an ambulance.', 'That white car was here on Tuesday, too. It\'s nothing. I just like to know.', 'You look out the window like a kid on a school trip.', 'I had a car once. I left it somewhere, and I never went back for it.'],
  },
  hai: {
    ask: ['Slide over. Where do you need to be?', 'I drove your mother for eleven years. I think I can manage. Where to?'], go: ['All right. We\'ll get there.', 'I know it. Put your belt on.'], tour: ['She liked that, too. Just driving.', 'Sure. I\'ll take us around.'],
    fast: ['I heard you. I don\'t like it, but I heard you.', 'All right. Hold on to something, kid.'], slow: ['Good. We\'ll live longer.'], there: ['Here you are. Mind the curb.', 'We\'re here, kid.'], stop: ['I\'ll pull in here.'],
    tire: ['Tires only. Good, kid.', 'He\'ll be all right. He\'ll be late home.'],
    run: ['Get down. I\'ll lose them.', 'I\'ve done this before. Stay low.'], lost: ['That\'s them gone. You can sit up.'], no: ['I can\'t get her out of here, kid. You\'ll have to.'], back: ['It\'s your car.'],
    talk: ['Your mother always sat in front. She said the back was for people who didn\'t trust the driver.', 'You check the mirror, then the other mirror, then the first one again. That\'s all there is to this job.', 'I taught my daughter to parallel park with two trash cans. She\'s better at it than I am.', 'I used to know every light on this road. They\'ve changed the timing.', 'She\'d fall asleep right about here. I used to take the long way, so she could.'],
  },
  noh: {
    ask: ['My license ran out nine years ago. I didn\'t. Where to?', 'Let me move this seat up. There. Where are we going?'], go: ['It\'s not far. Nothing\'s far at this hour.', 'I deliver there on Wednesdays. I know the way.'], tour: ['Nowhere? All right. I haven\'t done that since I was twenty.'],
    fast: ['I was wondering when you\'d ask.', 'Take your hand off the dashboard. It won\'t help.'], slow: ['Good. I\'ve got a dress to finish by nine.'], there: ['Here. Get out on the sidewalk side.', 'There you are.'], stop: ['I\'ll stop here, then.'],
    tire: ['Clean. Do the other one.', 'I would have waited a second. But it worked.'],
    run: ['Two of them behind us. Maybe three. Sit still.', 'They drive like boys. Hold on.'], lost: ['They\'ve gone home. So should we, soon.'], no: ['Somebody\'s boxed us in. You do it. I\'d scratch it.'], back: ['Good. My knee was starting.'],
    talk: ['This was all rice fields when I came here. They smelled worse, but you could see farther.', 'A customer left me his car once, instead of paying. I drove it for six years.', 'Look at that. Three in the morning, and they\'re washing the sidewalk.', 'You\'ve got a stain on that collar. Coffee. Don\'t put hot water on it.'],
  },
  luo: {
    ask: ['Which one\'s the brake? I\'m kidding. Where to?', 'It answers so fast. A boat gives you time to think. Where are we going?'], go: ['All right. Casting off.', 'I know it from the river side. I\'ll find it.'], tour: ['No timetable. I don\'t know what to do with myself.'],
    fast: ['That\'s faster than I\'ve ever gone on purpose.', 'All right. Tell me if you\'re going to be sick.'], slow: ['Good. I was about to pray.'], there: ['Tied up. Out you get.', 'We\'re here. I didn\'t hit the dock.'], stop: ['Pulling in.'],
    tire: ['He stopped! You made him stop!', 'Is he okay? ...He\'s getting out. He\'s okay.'],
    run: ['They\'re gaining on us! Which way? Never mind, this way!', 'Stay down! I\'m turning!'], lost: ['I think that\'s all of them. I can\'t feel my fingers.'], no: ['There\'s no room to swing her around. You take her.'], back: ['Here. I like it better with a rail.'],
    talk: ['My brother drove a van for a while. He used to park it by the dock and flash the lights at me.', 'You can\'t smell the water from in here. It\'s like having a cold.', 'On the ferry, two hundred people can see it when I make a mistake. Here it\'s just you.', 'All these lanes, and everybody wants the same one.'],
  },
};
export const ASKS = { drive: 'You drive', let1: n => `Let ${n} drive`, talk1: n => `Tell ${n} where to go`, tour: 'Just drive around for a while', me: 'I\'ll drive', none: 'Stay here for now', fast: 'Step on it', slow: 'Take it easy', other: 'Go somewhere else', pull: 'Pull over here', keep: 'Keep going' };

# Working on Xiaoye

Plain ES modules in `game/js`, Three.js 0.170 in `game/vendor`. No bundler, no image or sound files: pictures are drawn to canvases, sound is synthesised.

## What the player has asked for

1. No flickering floors. Two surfaces must never share a plane, and patterns must fade before they are smaller than a pixel.
2. Escalators you can walk on. Real lifts: doors open, you walk in, the cabin travels, doors open on your floor. **Nobody is ever teleported.**
3. Drive every car, boat and helicopter. Six safehouses. The story is long and told in acts, with companions, fights and gunfights.
4. Everything indoors is futuristic and neon lit. Neon on every floor of every building outside.
5. Every room in every building can be entered, and each is different.
6. Every person can be talked to and has their own job for you.
7. As many things to do as possible.
8. All movement is smooth, including the camera.
9. The story is dark and serious: rising in a crime family of more than fifty. Guns and fights in it, and companions with you on most missions.
10. The story is dark and serious: undercover in your own crime family. Nobody jokes. Never copy a film or game, only the mood. See COORDINATION.md.
11. The screen stays nearly empty. What is on it is small, and goes away when it has been read.

## Files

| File | What it holds |
|---|---|
| `main.js` | the loop, camera modes, deliveries, input, saving and coming back after a reload |
| `plan.js` | roads, blocks, route-finding, collision |
| **Story** | |
| `family.js` `jobs.js` `jobtext.js` | the crime family, everybody's jobs, directions |
| `chapters.js` | the whole story in order: seven acts, 19 missions. `past(V, 'lamp')` says whether one is done |
| `missions.js` `acts1.js` `acts2.js` `saga.js` | the missions themselves, and the steps that need code |
| `sofar.js` | "the story so far" on the family page. A new mission needs a line here |
| `crew.js` `crewtext.js` `company.js` | who comes with you |
| `quests.js` `tasks.js` `beats*.js` `turns.js` `tales.js` `news.js` `trace.js` | everybody else's jobs and what comes of them |
| `hearts.js` `heartstext.js` `hearts7.js` `duo.js` `twos.js` | "Just talk" with anybody, numbers, dates and relationships; the seven women with a story; two bodies together; tables for two and blankets |
| `life.js` `story.js` `ui.js` | what people say, orders, panels |
| `hud.css` `hud.js` | everything on the screen while you play: small and quiet. `.fresh` marks what has just changed |
| `picnic.js` | Seoul: mats, tents and strings of bulbs on the four lawns at the foot of Namsan |
| `riverwalk.js` | the river front: benches to sit on, flower beds, lamps on strings |
| **Driving and fighting** | |
| `drive.js` `wheels.js` `craft.js` `bodywork.js` | getting into cars, boats and helicopters, how they look and handle |
| `runs.js` `runtext.js` | races, rounds, fares and rings: 12 things to do at the wheel |
| `law.js` `pursue.js` `brawl.js` `guns.js` | police, people chasing you in cars, boats and helicopters, fights |
| `knocks.js` `springs.js` | things running into each other: people, traffic, your own vehicle, the driver who gets out |
| `safe.js` | six safehouses: bed, closet, gun locker, wall |
| **Outside** | |
| `city.js` `landmarks.js` `harbour.js` `street.js` `roofs.js` | streets, sights, river, people, rooftops |
| `leaves.js` | trees and hedges |
| `leap.js` `ramps.js` `flow.js` `dents.js` | jumping, vaulting, rolling; ramps; scores for slides, near misses and air; body damage |
| `auto.js` `garage.js` `taxi.js` | cars that drive themselves; workshops and your own cars; taxis |
| `phone.js` | the phone on Tab. An app is one entry in `list()` with a `page(b)` or a `go()`. `tools/ring.js` tries them all |
| `record.js` | skills, things to have done, and counts, on the phone. Count something new with `record.add('name')`, and put it in `DEEDS` |
| `swim.js` | in the water: diving in, swimming, climbing out |
| `trainer.js` `arts.js` | the fight teachers and their practice, and the nine moves they teach |
| `posse.js` `possetext.js` | the crew you call out yourself in free roam and after the story: how close you are, what each of them can do, orders (Z), the Crew page on the phone, and what they say |
| `eats.js` `dishes.js` `plates.js` | food: a menu for every place that serves it in each city, what each dish does for you and for how long, eating with your crew, the Food page on the phone, and what the food looks like. The boards on the walls (pics.js) are drawn from the same menus |
| `wheelman.js` `wheeltext.js` | one of the crew at the wheel and you beside them: changing places, where to, getting away from whoever's after you, and shooting out police tires from the window. `begin()` in auto.js finds the way out into the traffic from wherever a car stands |
| `hijack.js` | jumping from a moving scooter, car or boat onto the one beside it, the driver thrown out, and what you left rolling on by itself |
| `sneak.js` | crouching (C), who can see and hear you, taking somebody down from behind, throwing a bottle |
| `yards.js` `yardtext.js` | three guarded yards by the river in each city: the plans, the guards and their torches, the strongbox. `yardAt(x, z)` says whether a spot is inside one |
| `ship.js` `shipplan.js` | the cruise ship: which rooms are on which deck, doors between them, lifts, and building only what is near you. Every room aboard has `R.b.ship`; the terminal has `R.land`; open decks have `R.sky` |
| `lanes.js` | the back alleys: who works there (`street.add('xwash', ...)` and so on), what stands against the walls, ducts, poles, cables, lanterns and washing overhead. Things that hang use `aX.y` 9 with `aX.x` = meters below the line, so that they sway |
| `hull.js` | the ship from outside: hull, balconies, slides, pools, lifeboats, and glass that shows a lit room behind it until you are close enough for the real one (`K.pane`) |
| `shiprooms.js` `shiptext.js` `shipnotes.js` `shipjobs.js` | what each kind of room aboard looks like, who is in it, one detail to notice in every room, and the 124 errands people have for you |
| `shiplife.js` | what you can do aboard: beds, showers, room service, television, pools, hot tubs, the carousel, the slides, and carrying the errands |
| `voyage.js` | tickets, casting off, the crossing, tying up. The ship never moves in the world: the shore and the sea move round her (`render.js` draws both), so the foot code works aboard as it does on land. `ship.voyage.far` is true out at sea |
| `pier.js` `quay.js` | the quay, the terminal and the gangway; the stalls, lanterns, travelers and waiting taxis on it. The same place in all three cities, x −376 to −336, z −604 to −266 |
| `games4.js` | the casino aboard: twenty-one, the lantern wheel, the slot machine |
| `games5.js` | the riverfront and arcade activities: morse, suitcases, an auction, passenger lists, cutting cloth, a waltz, a radio dial |
| `rooms_bund.js` `rooms_arcade.js` | the nine halls behind the old fronts in Shanghai; the two halls at the ends of the arcade in Seoul. `live.hall` in `cities.js` opens a hall behind a landmark's front |
| `land.js` | parts for landmarks: `pierced` (a wall with holes), `ringstones`, `deepWindow`, `wallLamp`, `circuit` (neon like a circuit board), `vitrines` (lit shop windows) |
| `chute.js` `hunt.js` | off roofs and out of helicopters: wing suit, parachute, landing rings, walking on roofs (`foot.air`, `foot.top`); the 24 hidden things in each city |
| `photo.js` | the camera on P: looks, poses, lens, the album, and `WANT`, the pictures a newspaper pays for |
| `pad.js` | controllers. Every button becomes a key; `SAY` turns keyboard hints into controller ones, so write hints for the keyboard |
| `turf.js` `turftext.js` | the businesses you can own: 5 in each city, with who runs them and what goes wrong |
| `weather.js` `events.js` | storms, fog and wind; things that happen in the street by themselves (each one is a generator) |
| `melee.js` | fist fights: catching an arm, throwing, stepping aside, picking things up |
| `atlas.js` | the city map on M, places by kind, a pin you set yourself |
| `facades.js` `neon.js` | neon on every storey, drawn in the façade shader. It patches exact strings in `render.js` |
| **Inside** | |
| `hub.js` | the mall and its roof |
| `kit.js` `furnish.js` `rooms.js` `upstairs.js` `places.js` `dens.js` `fill.js` | building rooms. `DESIGN[key](k)` furnishes one |
| `interiors.js` | shows and hides rooms round the player |
| `portal.js` | while you're indoors, leaves out everything of the city that no door or window lets you see. The openings are measured from a room's own walls when it's built; a room without straight walls gives them itself (`R.look`, `R.holes3`) |
| `apart.js` | the last step of building a room: flat things that share a plane are moved a hair apart, so they can't flicker |
| `patrons.js` `stations.js` `venues.js` `names.js` | customers, machines, which room has which activity, what each room is called |
| `foot.js` `walk.js` `lifts.js` | walking, escalators, what E does, lifts |
| `games.js` `games2.js` `games3.js` `arcade.js` | the activities |
| `sport.js` `hoops.js` `soccer.js` `batting.js` `pitch.js` `arena.js` | the arena on the river: the matches you play, and the hall and deck they're in |
| `rink.js` `rinkice.js` `rinkplan.js` `rinktext.js` `rooms_rink.js` | Silver Hall Ice in Seoul: skating, jumps, spins, a program with marks, races, the ice machine, the other skaters, a date on the ice. `G.rink()` |
| `gardenplan.js` `garden.js` `rooms_garden.js` `gardenlife.js` | the Shanghai garden: pond, crooked bridge, teahouse and four halls, koi you can feed. `G.gardens()` reaches all of it (`.pots .riddles .bugs .shades .tales`) |
| `pudong.js` `pudongplan.js` `towerlights.js` `rooms_pudong.js` `pudonglife.js` `tunnel.js` | the far bank of Shanghai: the plaza (who walks where: `strolls`, `STANDS`), the light on the towers, the rooms in and on top of them, their lifts, the capsules under the river |
| `skykit.js` (`High`) with `railplan railtrack cloudrail` / `jumpplan skyjump` / `ledgeplan skyledge` / `skyfly` | the four rides in those towers: Cloud Rail, the rope jump, the walk round the 88th floor, the chimney of air. The `*plan.js` files are numbers only and run in Node |
| `pitchpot.js` `riddles.js` `cricket.js` `bug.js` `teatales.js` | arrows into a pot, 24 lantern riddles and a duel, cricket fights with your own crickets, two storytellers with lutes |
| `shadow.js` `shadowplays.js` `shadowsheet.js` `shadowart.js` | the shadow theater: three plays as lists of beats, the engine that runs them, and the leather puppets |
| `millplan.js` `rooms_mill.js` `ringside.js` `ringtext.js` | The Iron Cloth, the boxing club in Shanghai's old cotton mill: bouts to watch and bet on, seven fighters to beat, defending the belt, the count, the camera in the ring. The fight itself is `brawl.js` and `melee.js` with `ring` set. How each fighter fights is `STY` and `CARD` in `ringtext.js`. `G.mill()` |
| `brolly.js` | parasols over tables, anglers and picnics. They go up when it rains |
| `row.js` `rowplan.js` `rooms_row.js` `rooms_movie.js` | Riverside Row on the deck south of the arena, in every city: outside, where everything is, and the four rooms (cars, clothes, guns, movies) |
| `store.js` `wardrobe.js` `range.js` `guns.js` `gunshapes.js` | what you can buy there: cars to drive out, clothes and haircuts you wear, guns with finishes and a range to try them |
| `theater.js` `reel.js` `films_a.js` `films_b.js` `films_c.js` | the movies: one picture shown in the hall you're nearest (`movie`, `cinema`, `s_cinema`), seats, curtain, posters, trailers over the door. A film is `film({...})` with scenes that draw at a time `t`, lines and a score. `node tools/films.cjs films_a.js out.png ferry` makes a sheet of its pictures without the game |
| `playbill.js` `shows.js` | the Lotus Theater on the ship: four stage shows, one after another, with a cast, sets, lights and music. `G.bill()`. A show is `film({...})` with scenes that say where everybody stands (`cast`, `do`, `ask`) |
| `deckgames.js` `dive.js` `deckband.js` `skyshow.js` | on the open decks: mini golf and shuffleboard, the diving show and your own dives, the pool deck band with dancing and drums, the drone and fireworks show. `G.ship()` has them as `.games` `.aqua1` `.party` `.sky`. All of it is built when you come near and given back when you leave. Best scores are in `S.deck` |
| **Picture and sound** | |
| `render.js` `post.js` `cast.js` `glow.js` `pano.js` `puffs.js` | shaders and bloom, corners and edges, lamp shadows, light in the air, reflections, smoke |
| `farlights.js` `grass.js` | the lights of traffic too far away to be real cars, and the city past the edges; blades of grass round the player, read off the ground meshes (kind 4) |
| `core.js` `models.js` `people.js` `moped.js` `pose.js` | geometry builder, people, the scooter, how people move |
| `lean.js` | memory. Still shapes go through `pack`, painted pictures through `letGo` |
| `audio.js` | music and sound |
| `voices.js` `talking.js` `talker.js` `speech.js` `words.js` | who sounds like whom; the way to the talker; the talker itself on a second thread (RHVoice, `vendor/rhvoice`); the plain voices used when a browser or a phone short of memory can't have it; how words are said (made by `tools/quests/words.py`) |
| `air.js` `around.js` `takes.js` `roomtone.js` | the echo of each place, rain and small noises; sounds from streets away; the recordings in `snd/`; what a room hums like |
| `fire.js` `sky.js` | fireworks anywhere (`walk.fire.shell`), and setting them off yourself |
| `climbplan.js` `climbtower.js` `wallclimb.js` `climbdesk.js` | the climbing tower on the river, in every city: where the holds are (runs in Node), how it looks, climbing it and the race, the desk and its job |
| `daylight.js` | the sun by day (free roam only): the city drawn from above as heights, and from that how high you have to be to stand in the sun. `sunny()` in render.js reads it. `env.hour` runs from 17.4 to 41.4 and starts again; `env.eve` is the hour as far as crowds, traffic and lights care. On a phone buildings only live on the graphics chip once drawn, so never `dispose()` them |
| `pipeplan.js` `skatepark.js` `skater.js` `skatedesk.js` | the half-pipe: its shape, how a board moves and what a trick is worth (runs in Node), how it looks and the hall under the ramp in Shanghai, riding it, the stand and its job |
| `openair.js` `outkit.js` `angling.js` `aunties.js` `arms.js` `chess.js` `kick.js` `cups.js` `punch.js` `busk.js` | the street games. `openair.js` knows which spot offers what |
| `moments.js` `onlook.js` `talkers.js` `passing.js` | small encounters, people who stop to watch, and what they say to each other |

## Rules that save time

- Rooms are built in room space: x along the front, z from 0 (front) to -D (back), y up.
- `k.sol` adds something solid, `k.act` something E can use, `k.lift` a lift doorway.
- Raise anything flat on a floor by at least 4 mm and never lay two flat things at one height.
- Floor patterns go through `seam()`, `ln()` and `cel()` (render.js) so they do not shimmer.
- Moving the camera a long way at once? Call `walk.ease()` first.
- Do not write real brands or real people into signs.

- A room is made in several parts, one a frame (`STAGES` in `interiors.js`), so nothing in `DESIGN` may depend on another room.
- Geometry builders (`GB`, `Kit`) use fixed buffers: count with `k.v`, never `k.p.length`.

## Cities

One city is loaded at a time (`?city=seoul`), and going to another is a page load behind the airport bus. `maps.js` has the streets of each, `cities.js` and `land_*.js` what stands on them, `seoul.js` and `shanghai.js` the missions there with their coordinates (`SPOTS`), `people_*.js` who lives there. Abroad there are floors above and below the street (`plan.js`: `LEVELS`, `SINKS`, `DECKS`), so anything that asks for a height should say how high it is now.

## Tests

They need Node and Playwright with Chromium.

| Command | Checks |
|---|---|
| `node tools/moveshoot.cjs` | shooting while moving with real fingers, keys and mouse; the elevator panel; two things with one name in the page |
| `node tools/zf.cjs out hub street rooms up shops tops story` | surfaces fighting for one plane, with pictures in `tools/shots` |
| `tools/near.js` | things that stand between the camera and you: `NEAR(from, n)` goes through the rooms |
| `CITY=shanghai PART=0/8 node tools/zf.cjs out towers` | surfaces fighting for one plane in the towers. `near.js` with `NEARONLY='^cn'` looks at the same rooms, `towers.js` rides their lifts, and `monkey.js` with `MONKEYS=['tower']` plays the four rides at random |
| `CUT=60000 bash tools/s.sh pl_ "\|$(cat tools/planes.js)" 'a\|PLANES(1)'` | the exact list of indoor faces that share a plane and that a player could see, for every kind of room |
| `CITY=seoul bash tools/s.sh mk "a\|$(sed '1,3d' tools/monkey.js);MONKEY(7,70)"` (one `|`, no backslash) | somebody pressing everything at random for 70 seconds: what throws, what gets stuck, whether you can still see yourself. Seed 7; try others |
| `CITY=taipei node tools/hang.cjs 7 45` | the same random player (seed, seconds). If the game locks up it stops the page and prints the function it was stuck in |
| `node tools/clash.cjs` | that nothing stored on the player hides one of the player's own methods. A second, no browser |
| `tools/seen.js` (after `hit.js` and `zf.js`) | `SEEN('up', 0, .2)`: draws every view with and without `portal.js`; the two pictures have to be the same. Also says how much is drawn |
| `MODES=move node tools/flick.cjs out` | shimmer as the camera creeps forward |
| `tools/story.js` (`window.FT_OPEN=1`, `FT_END=0..2`) | the whole family story, from the wharf to an ending |
| `tools/trouble.js` | how often trouble finds you in fifteen minutes, and whether it ends |
| `tools/ready.js` | the longest pieces of room building in any one frame |
| `tools/jumps.js` through `tools/s.sh` | the biggest camera move in one frame whenever the view is handed over |
| `CUT=4500 bash tools/s.sh tc_ "\|$(cat tools/talkcam.js)" 'a\|TALKCAM(500)'` | whether anything ever hides the face of whoever is talking: 500 places, checked with slow, sure rays |
| `tools/keep.js` | `bash tools/s.sh kp_ "\|$(cat tools/keep.js)" "a\|KEEP()"`: nobody on foot is ever left standing inside a parked vehicle |
| `tools/getout.js` | `GETOUT(240,'bus','sedan','truck')`: parks in 240 places, gets out, and checks you can walk away |
| `tools/outtalk.js` | `OUTTALK(40,'truck','heli','sedan')` and `PADTALK(40)`: you and your crew get out and talk, and no vehicle is ever across a face |
| `tools/wedge.js` | `WEDGE(60,'truck')`: rams a big vehicle into things and checks it can always be got out again |
| `node tools/mem.cjs [game folder] [minutes]` | what a real browser uses on a phone-sized screen while you walk about. It should level off, not keep growing |
| `bash tools/scenes.sh` | a picture of every family scene, on contact sheets: faces hidden, dark or out of the frame |
| `bash tools/ride.sh` | lifts and escalators, and the biggest jump in any one frame |
| `node tools/travel.cjs menu` (or `free:seoul` `free:shanghai` `free:taipei` `bus` `back` `again`) | the free roam choice, and going from city to city, with real page loads |
| `CITY=seoul bash tools/s.sh sh_ "\|$(cat tools/ship.js)" "bar\|SH('s_bar')"` | stand in any room aboard: by who is in it, cabin number or `deck/key`; `SH(room, x, z, yaw, {eye, pit, fov, third})` with x and z measured from the front left corner. Leave the vehicle first |
| `tools/aboard.js` | `ALL(0, 4)`: does everything there is to do in every kind of room aboard, one part of four |
| `node tools/voyage.cjs taipei seoul` | buys a ticket, sails, changes pages and arrives, with a real page load |
| `PART=0/9 node tools/zf.cjs out ship` (or `quay`) | surfaces fighting for one plane aboard. `ONLY=regex` does only the views with such a name |
| `CITY=seoul PART=0/3 node tools/zf.cjs out land` | the same check of surfaces abroad (`land` is their streets), one third of it. `flick.cjs`, `mem.cjs` and `s.sh` take `CITY` too |
| `node town.mjs seoul 0/2`, `node talesab.mjs shanghai`, in `tools/quests` | side jobs and long stories in the other cities |
| `tools/missions.js` | one mission at a time: `MS('truck')` |
| `tools/drawn.js`, `node tools/hands.cjs touch` (or `tall`, `keys`) | your gun out when nobody's after you: what it hits, who comes, and with real taps, keys and the mouse |
| `tools/zfboats.js` | surfaces fighting on boats and helicopters, from 9 to 110 m |
| `node tools/frame.cjs seoul shot.jpg` | the city choice inside a frame that isn't allowed to save, which is how the public page runs |
| `node tools/save.cjs` | Continue, Start again and free ride across real reloads |
| `node venues.mjs` and others, in `tools/quests` | everybody else's jobs, without a browser |
| `node acts.mjs`, `node body.mjs steps` or `rooms` | that every action moves somebody's body, smoothly |
| `tools/fam.js` | the family story to each ending |
| `tools/s.sh st '\|window.FT_N=3;1' "\|$(cat tools/story.js)"` | the whole story, start to ending. `FT_GAO=1` tell Gao nothing, `FT_WRONG=1` name the wrong person, `FT_END=0..2`, `FT_N` relatives helped on each floor |
| `tools/storykit.js`, then `tools/fights.js` | how hard the fights are, with and without friends, standing still or shooting |
| `bash tools/action.sh` | contact sheets of every fight and chase in the story |
| `bash tools/faces.sh` | contact sheets of talking to strangers, customers and shopkeepers |
| `tools/story.js` | plays the whole story with fights and driving. `FT_N=3` helps three people a floor, `FT_AT=3` starts on floor 3, `FT_END=1` picks the ending |
| `tools/drive.js` `tools/runs.js` `tools/safe.js` | gets into one of everything; wins every race; uses every safehouse |
| `tools/quests/*.mjs` | everybody else's jobs, wording, memory. No browser needed |
| `bash tools/rooms.sh out key:n …` `bash tools/action.sh` | contact sheets of rooms, and of every fight |
| `tools/play.js` `tools/bot.js` `tools/reach.js` `tools/edges.js` | whole playthroughs, run through `tools/s.sh` |

## Several people at once

Each stream works on its own branch, in its own files, and is merged into `main` by the main stream. If you need a change in somebody else's files, keep it to a few lines and commit it separately.

| Stream | Work | Files it owns |
|---|---|---|
| main | talking to everyone, their jobs, lifts, escalators, floors, smooth movement | `foot walk lifts life story ui main interiors kit render models core audio hub fill street` |
| city | neon on every storey of every building outside | `city neon landmarks` |
| play | more activities, and rooms that are each different | `games rooms upstairs places pics`, and any new file |

Never stop a process you did not start: other streams run browsers on this machine too.

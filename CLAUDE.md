# Working on Xiaoye

Plain ES modules in `game/js`, Three.js 0.170 in `game/vendor`. No bundler, no image or sound files: pictures are drawn to canvases, sound is synthesised.

## What the player has asked for

1. No flickering floors. Two surfaces must never share a plane, and patterns must fade before they are smaller than a pixel.
2. Escalators you can walk on. Real lifts: doors open, you walk in, the cabin travels, doors open on your floor. **Nobody is ever teleported.**
3. Everything indoors is futuristic and neon lit. Neon on every floor of every building outside.
4. Every room in every building can be entered, and each is different.
5. Every person can be talked to and has their own job for you.
6. As many things to do as possible.
7. All movement is smooth, including the camera.
8. The story is dark and serious: rising in a crime family of more than fifty. Guns and fights in it, and companions with you on most missions.
8. The story is dark and serious: undercover in your own crime family. Nobody jokes. Never copy a film or game, only the mood. See COORDINATION.md.

## Files

| File | What it holds |
|---|---|
| `main.js` | the loop, camera modes, deliveries, input |
| `plan.js` | roads, blocks, route-finding, collision |
| `facades.js` | neon on every storey, drawn in the façade shader. It patches exact strings in `render.js` |
| `family.js` `jobs.js` `jobtext.js` | the crime family, everybody's jobs, directions |
| `missions.js` | the five big missions between the votes, the mountain, and what companions say at the end |
| `kegs.js` | gas bottles that go up, petrol bottles, fire on the ground |
| `brawl.js` `chase.js` `guns.js` | fights on foot with fists or guns, gunmen on scooters, and what all of them share: aim, cover, line of sight, muzzle flash |
| `crew.js` `crewtext.js` | the three who come with you (Ah-Kun, Swallow, Hai): how they move and fight, and what they say |
| `fishmarket.js` | the closed market on the wharf where your mother died |
| `law.js` | police chases |
| `city.js` `neon.js` `landmarks.js` `street.js` | outside |
| `hub.js` | the mall and its roof |
| `kit.js` `rooms.js` `upstairs.js` `places.js` `fill.js` | building rooms. `DESIGN[key](k)` furnishes one |
| `interiors.js` | shows and hides rooms round the player |
| `lens.js` | what stops the camera on foot apart from walls: parasols, awnings, crates |
| `foot.js` `walk.js` `lifts.js` | walking, escalators, what E does, lifts |
| `life.js` `story.js` `ui.js` | what people say, orders, panels |
| `quests.js` `tasks.js` `tales.js` `gifts.js` | everybody else's jobs, the long stories, and what they leave behind |
| `pose.js`, `acts.js` | joints for people, and the movements that use them |
| `beats.js` `beats2.js` | what happens on the way back in the first jobs |
| `trace.js` | what small jobs leave behind: lamps, things put down, talk, follow-on jobs |
| `company.js` | people who come with you for one side quest |
| `turns.js` `news.js` | what you decide in a side quest and what comes of it, second jobs, and what the street hears about the family |
| `names.js` `venues.js` | what each room is called, which rooms have which activity |
| `stations.js` | the machines and tables the newer activities are played on |
| `dens.js` | sixteen more kinds of upstairs room |
| `games.js` `games2.js` `games3.js` `arcade.js` | the activities |
| `render.js` `core.js` `models.js` | shaders and bloom, geometry builder, people and vehicles |
| `audio.js` | music and sound |

## Rules that save time

- Rooms are built in room space: x along the front, z from 0 (front) to -D (back), y up.
- `k.sol` adds something solid, `k.act` something E can use, `k.lift` a lift doorway.
- Raise anything flat on a floor by at least 4 mm and never lay two flat things at one height.
- Floor patterns go through `seam()`, `ln()` and `cel()` (render.js) so they do not shimmer.
- Moving the camera a long way at once? Call `walk.ease()` first.
- Do not write real brands or real people into signs.

- A room is made in five parts over several frames (`STAGES` in `interiors.js`), so nothing in `DESIGN` may depend on another room.
- Geometry builders (`GB`, `Kit`) use fixed buffers: count with `k.v`, never `k.p.length`.

## Tests

They need Node and Playwright with Chromium.

| Command | Checks |
|---|---|
| `node tools/zf.cjs out hub street rooms up shops` | surfaces fighting for one plane, with pictures in `tools/shots` |
| `MODES=move node tools/flick.cjs out` | shimmer as the camera creeps forward |
| `tools/story.js` (`window.FT_OPEN=1`, `FT_END=0..2`) | the whole family story, from the wharf to an ending |
| `tools/trouble.js` | how often trouble finds you in fifteen minutes, and whether it ends |
| `tools/ready.js` | the longest pieces of room building in any one frame |
| `tools/jumps.js` through `tools/s.sh` | the biggest camera move in one frame whenever the view is handed over |
| `bash tools/scenes.sh` | a picture of every family scene, on contact sheets: faces hidden, dark or out of the frame |
| `bash tools/ride.sh` | lifts and escalators, and the biggest jump in any one frame |
| `node tools/save.cjs` | Continue, Start again and free ride across real reloads |
| `node venues.mjs` and others, in `tools/quests` | everybody else's jobs, without a browser |
| `node acts.mjs`, `node body.mjs steps` or `rooms` | that every action moves somebody's body, smoothly |
| `tools/fam.js` | the family story to each ending |
| `tools/s.sh st '\|window.FT_N=3;1' "\|$(cat tools/story.js)"` | the whole story, start to ending. `FT_GAO=1` tell Gao nothing, `FT_WRONG=1` name the wrong person, `FT_END=0..2`, `FT_N` relatives helped on each floor |
| `tools/storykit.js`, then `tools/fights.js` | how hard the fights are, with and without friends, standing still or shooting |
| `bash tools/action.sh` | contact sheets of every fight and chase in the story |
| `bash tools/faces.sh` | contact sheets of talking to strangers, customers and shopkeepers |
| `tools/play.js` `tools/bot.js` `tools/reach.js` `tools/edges.js` | whole playthroughs, run through `tools/s.sh` |

## Several people at once

Each stream works on its own branch, in its own files, and is merged into `main` by the main stream. If you need a change in somebody else's files, keep it to a few lines and commit it separately.

| Stream | Work | Files it owns |
|---|---|---|
| main | talking to everyone, their jobs, lifts, escalators, floors, smooth movement | `foot walk lifts life story ui main interiors kit render models core audio hub fill street` |
| city | neon on every storey of every building outside | `city neon landmarks` |
| play | more activities, and rooms that are each different | `games rooms upstairs places pics`, and any new file |

Never stop a process you did not start: other streams run browsers on this machine too.

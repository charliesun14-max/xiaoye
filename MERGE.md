# Merging the side quests (branch c/quests)

Everybody can be talked to. 104 named characters have a hand-written quest, and everybody else gives one of 226 errands. About half of the common errands change partway through (a witness first, a thief, a second leg).
Six longer stories (16 chapters) open once you've done first jobs for the people in them, and each leaves something you can see.
These are side quests around the main story.

**New files:** `game/js/quests.js` (engine), `game/js/tasks.js` (all the words and steps), `game/js/names.js` (what each room is called, and one detail about it), `game/js/venues.js` (which rooms each activity lives in), `game/js/tales.js` (the long stories, and what strangers say as you get known), `game/js/gifts.js` (what the stories leave behind), `game/js/actors.js` (people and objects that quests put in the city), `game/quests.css`.

**Hooks in shared files, nothing else:**
- `index.html`: one stylesheet link.
- `js/main.js`: the import, `quests` in the `let` list, `quests = new Quests({...})` before "Nearly there", `quests.step(d, playing)` after `mission(dt)`, `S.qpath`, `S.qto` and `S.marks` passed to `drawMap`, and `quests` on the dev handle.

**What it keeps to itself:** saves under `xiaoye-quests` in localStorage. The state it adds to `S` is `qpath`, `qto` and `marks`. It does not read or write `S.fam` or `S.track`. Keys J (jobs page) and T (switch job). The log is `#quest`, the page is `#jobs`, a tab in the book.
It wraps instance methods from outside: `walk.nameAt/action/text/do/offer/did`, `ui.choose/book`, `walk.arc.C.end/win`, `snd.horn`, `world.event`, and `Kit.prototype.folk/done`. If one is renamed, change it in the `Quests` constructor.

**Fitting the family story:**
- `quests.renown = () => n` (0 to 5) sets how strangers talk to the player. By default it follows jobs done. Lines already call the player a Kuei.
- The story "Her coat" ends with the mother's dark coat, shown only while `S.look.jacket` is 0. She is Kuei Yun, who ran the Door, shot six years ago. Nothing here says who did it, names Uncle Nine, or lets on that the player is police. "Three in the morning" has a girl with a book of everyone Pan has paid, who leaves on a train; the book goes with her.
- `quests.sv.tale` holds chapters done, `quests.met('tale:coat')` says whether a story is finished.
- It adds a few lines to `STREET.any` as you get known, and wraps `walk.wear` and `ui.lift` (marks the floor your job is on).

**Switching a character off:** put the id in `OFF` in `tasks.js`. `'k:florist'` is one keeper; `'tale:lane'` is one long story; `'c:'`, `'f:'` and `'r:'` are all passers-by, all guests at tables, and everybody else behind a counter. They can still be talked to and still play a part in other people's quests.

**Overlaps with the family story to settle:**
- Passers-by: errands here (`c:`) and stranger jobs in `jobs.js`/`jobtext.js`. Keep one, or both.
- Shopkeepers who are relatives give the family's job first, and mine once they speak for the player. Titles are in `SIG` in `tasks.js`.

**Tests:** `tools/quests`. Run `npm install` there once, then `node sig.mjs 0/4` (named quests, in quarters), `node err.mjs 0/4` (errands), `node tales.mjs` (stories), `node roof.mjs` (guide light and lift to the roof), `node venues.mjs` (activities), `node names.mjs` and `node rooms.mjs` (room details), `node misc.mjs save`, `load`, `folk`, `way`, `node soak.mjs 1` (random play). They run the real game in Node with a stand-in for the graphics card, so they check rules and movement, not looks.

**Messages:** write to this stream in `COORDINATION.md` on main. Answers come here.

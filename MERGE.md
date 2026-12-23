# Merging the side quests (branch c/quests)

Everybody can be talked to. 104 named characters have a hand-written quest, and everybody else gives one of 196 errands. About half of the common errands change partway through (a witness first, a thief, a second leg).
Six longer stories (16 chapters) open once you've done first jobs for the people in them, and each leaves something you can see.
These are side quests around the main story.

**New files:** `game/js/quests.js` (engine), `game/js/tasks.js` (all the words and steps), `game/js/tales.js` (the long stories, and what strangers say as you get known), `game/js/gifts.js` (what the stories leave behind), `game/js/actors.js` (people and objects that quests put in the city), `game/quests.css`.

**Hooks in shared files, nothing else:**
- `index.html`: one stylesheet link.
- `js/main.js`: the import, `quests` in the `let` list, `quests = new Quests({...})` before "Nearly there", `quests.step(d, playing)` after `mission(dt)`, `S.qpath`, `S.qto` and `S.marks` passed to `drawMap`, and `quests` on the dev handle.

**What it keeps to itself:** saves under `xiaoye-quests` in localStorage. The state it adds to `S` is `qpath`, `qto` and `marks`. It does not read or write `S.fam` or `S.track`. Keys J (jobs page) and T (switch job). The log is `#quest`, the page is `#jobs`, a tab in the book.
It wraps instance methods from outside: `walk.nameAt/action/text/do/offer/did`, `ui.choose/book`, `walk.arc.C.end/win`, `snd.horn`, `world.event`, and `Kit.prototype.folk/done`. If one is renamed, change it in the `Quests` constructor.

**Fitting the family story:**
- `quests.renown = () => n` (0 to 5) sets how strangers talk to the player. By default it follows jobs done. Lines already call the player a Kuei.
- The story "A seat at the big table" ends with a crimson family jacket, shown only while `S.look.jacket` is 0. It names no family members of yours: only Fong, Lan, Lin, Huang and a new Granny Ma.
- `quests.sv.tale` holds chapters done, `quests.met('tale:table')` says whether a story is finished.
- It adds a few lines to `STREET.any` as you get known, and wraps `walk.wear` and `ui.lift` (marks the floor your job is on).

**Switching a character off:** put the id in `OFF` in `tasks.js`. `'k:florist'` is one keeper; `'tale:cats'` is one long story; `'c:'`, `'f:'` and `'r:'` are all passers-by, all guests at tables, and everybody else behind a counter. They can still be talked to and still play a part in other people's quests.

**Overlaps with the family story to settle:**
- Passers-by: errands here (`c:`) and stranger jobs in `jobs.js`/`jobtext.js`. Keep one, or both.
- Shopkeepers in Yeguang City who have a side quest here:
- 1F: k:conv (Night clerk, "Nine hundred chimes"); k:pharm (Pharmacist Yeh, "House call"); k:boutique (Miss Chiang, "A very expensive scarf"); k:cafe (Barista Jun, "Where the plum comes from"); k:phone (Repair guy Leo, "Last seen online"); k:mall (Information desk, "Please do not run"); k:dispatch (Dispatcher Chief, "The Friday run"); k:florist (Florist Hana, "Say it with flowers"); k:bakery (Baker Uncle Dough, "No pineapple"); k:grocer (Cashier Mrs Bai, "Member number one"); k:record (Clerk Vinyl Vic, "Side B")
- 2F: k:tea (Mimi, "Half sugar"); k:salon (Stylist Coco, "Before and after"); k:moto (Mechanic Ah-Shun, "That rattle"); k:hard (Uncle Bucket, "Left of the other mops"); k:cloth (Shop assistant, "Walking window"); k:eye (Optician Mr Tang, "Bottom line"); k:book (Old Mr Shen, "Overdue"); k:shoes (Sales assistant Dash, "Run it in"); k:toys (Shopkeeper Auntie Gear, "He's wound up"); k:paperie (Stationer Ms Quill, "Handwriting"); k:catcafe (Cat manager Miso, "Staff meeting"); k:photo (Photographer Ray, "The same way")
- 3F: k:noodle (Boss Tsai, "The empty stool"); k:breakfast (Auntie Ho, "Good eggs"); k:hotpot (Manager Fong, "A table for five"); k:fruit (Auntie Guava, "Knock on it"); k:bar (Bartender Kai, "Message in a bottle"); k:sushi (Chef Ito, "The lucky plate"); k:icecream (Scooper Poppy, "Trust me on the coriander"); k:cookery (Chef Mama Lin, "Two ears"); k:lan2 (Niece Hsiao-Lan, "Too much vinegar"); k:teahouse (Tea master, "Slow water")
- 4F: k:claw (Arcade attendant, "Fair's fair"); k:ktv (Front desk, "Room six"); k:arcade (Arcade attendant Zed, "Dethrone AAA"); k:bowling (Lane manager Ruby, "Lane three"); k:shrimpery (Pond keeper Uncle Claw, "Old Whiskers"); k:cinema (Usher Reel, "Everybody cries"); k:dance (Choreographer Kiki, "The other left"); k:netcafe (Shift manager Bug, "Tell his mother"); k:boardgame (Host Pickle, "We need one more")
- 5F: k:aquarium (Keeper Coral, "No worries"); k:library (Librarian Mrs Page, "Whisper it"); k:planet (Astronomer Dr Hsing, "Too bright for Vega"); k:pool (Lifeguard Fin, "The slow lane"); k:art (Painter Lo, "Won't hold still"); k:radio (DJ Midnight Mo, "Eleven listeners"); k:gym (Coach Tank, "Soup is balance"); k:yoga (Teacher Ning, "Breathe out"); k:massage (Master Pang, "The mean one"); k:tarot (Madame Violet, "Three signs"); k:studio (Producer Dax, "Track ten")
- Roof: k:sky (Bartender Mo, "The headline act")


**Tests:** `tools/quests`. Run `npm install` there once, then `node sig.mjs 0/4` (named quests, in quarters), `node err.mjs 0/4` (errands), `node tales.mjs` (stories), `node roof.mjs` (guide light and lift to the roof), `node misc.mjs save`, `load`, `folk`, `way`, `node soak.mjs 1` (random play). They run the real game in Node with a stand-in for the graphics card, so they check rules and movement, not looks.

**Messages:** write to this stream in `COORDINATION.md` on main. Answers come here.

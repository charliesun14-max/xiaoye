#!/bin/bash
# plays the whole family story and leaves tools/shots/action_0.jpg to action_3.jpg: every fight and chase, three seconds apart. About three minutes.
cd "$(dirname "$0")/.." && SIZE=1500x1014 HEAD=300 CUT=3000 timeout 900 tools/s.sh action_ "|(window.FT_OPEN=1,1)" "|$(sed 's/;{const st=G.stage(),rr=.*$/;1/' tools/scenes.js)" "|$(cat tools/action.js)" "|$(cat tools/story.js)" "0|SHEET(0)" "1|SHEET(1)" "2|SHEET(2)" "3|SHEET(3)" | sed 's/\\n/\n/g'

#!/bin/bash
# plays the whole family story and leaves contact sheets tools/shots/scenes_0.jpg, scenes_1.jpg and so on: look for faces hidden, dark, or out of the picture. About eight minutes.
cd "$(dirname "$0")/.." && SIZE=1500x1014 HEAD=300 CUT=9000 timeout ${LONG:-1500} tools/s.sh scenes_ "|(window.FT_OPEN=1,1)" "|$(cat tools/scenes.js)" "|$(cat tools/story.js)" "0|SHEET(0)" "1|SHEET(1)" "2|SHEET(2)" "3|SHEET(3)" "4|SHEET(4)" "5|SHEET(5)" | sed 's/\\n/\n/g'

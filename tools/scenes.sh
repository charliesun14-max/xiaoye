#!/bin/bash
# plays the whole family story and leaves tools/shots/scenes_0.jpg and scenes_1.jpg: look for faces hidden, dark, or out of the picture. About three minutes.
cd "$(dirname "$0")/.." && SIZE=1500x1014 HEAD=300 CUT=3000 timeout 900 tools/s.sh scenes_ "|(window.FT_OPEN=1,1)" "|$(cat tools/scenes.js)" "|$(cat tools/story.js)" "0|SHEET(0)" "1|SHEET(1)" | sed 's/\\n/\n/g'

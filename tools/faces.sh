#!/bin/bash
# talks to thirty strangers, a customer in each room and every shopkeeper, and leaves tools/shots/fs_0.jpg, fc_0.jpg, fc_1.jpg, fk_0.jpg and fk_1.jpg: look for faces hidden, broken, or out of the picture. About four minutes.
cd "$(dirname "$0")/.." && for t in "fs_ street" "fc_ rooms" "fk_ keepers"; do set -- $t; SIZE=1500x1014 HEAD=300 CUT=2500 timeout 400 tools/s.sh $1 "|(window.FROM=0,1)" "|$(cat tools/scenes.js)" "|$(cat tools/faces_$2.js)" "0|SHEET(0)" "1|SHEET(1)"; done

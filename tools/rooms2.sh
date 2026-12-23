#!/bin/bash
# tools/rooms2.sh out 'label|room expr|z|yaw' ...
cd "$(dirname "$0")/.."; V="$(sed 's://.*$::' tools/view.js | tr '\n' ' ')"; o=$1; shift; a=("i|window.V=$V;1"); f=(); for q in "$@"; do IFS='|' read -r n e z y <<<"$q"; a+=("$n|(()=>{const I=G.inner();const R=$e;R.id??=1;return V(R,0,undefined,undefined,${z:-undefined},${y:-undefined})})()"); f+=("n_$n.jpg"); done
rm -f tools/shots/n_*; CUT=260 HEAD=80 Q=${Q:-1} SIZE=${SIZE:-800x480} bash tools/s.sh n_ "${a[@]}" | grep -v "no room"; cd tools/shots; python3 ../sheet.py $o.jpg "${f[@]}"

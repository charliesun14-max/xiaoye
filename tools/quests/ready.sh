#!/bin/sh
# Is everything from the quests side in one piece? Run it after a merge: sh tools/quests/ready.sh [how many at once, 4]
# About twenty minutes with 4 at once. One line for each check, and what went wrong if something did. Needs Node only, no browser.
cd "$(dirname "$0")" || exit 1; P=${1:-4}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; N=0
add() { N=$((N+1)); printf '%s\0%s\0' "$N" "$1" >> "$T/list"; }
for f in ../../game/js/*.js; do node --check "$f" 2>"$T/err" || { echo "FAILED  $f"; head -5 "$T/err"; }; done
( cd ../.. && cp game/index.html "$T/i" && cp game/js/words.js "$T/w" && python3 tools/preload.py >/dev/null && python3 tools/quests/words.py >/dev/null; cmp -s game/index.html "$T/i" || echo "note    index.html had an old list of modules. It's right now"; cmp -s game/js/words.js "$T/w" || echo "note    words.js was missing words. It's right now" )
echo "files   $(find ../../game -type f | wc -l) (a page holds 512)"
add "node nights.mjs"; add "node foley.mjs"
for c in taipei seoul shanghai; do
  add "node nightwork.mjs $c"; add "node dues.mjs $c 0"; add "node breakins.mjs $c 0"; add "node darkruns.mjs $c 0 slow 0-1"; add "node darkruns.mjs $c 1 caught 2-3"; add "node tails.mjs $c 0 good 0-1"; add "node tails.mjs $c 1 good 2-3"; add "node settles.mjs $c fair"; add "node settles.mjs $c walk"; add "node echoes.mjs $c t"
done
for k in brk due dark; do for i in 1 2 3; do add "node interrupt.mjs taipei $k $i/3"; done; done
for i in 1 2 3 4 5 6 7 8; do add "node interrupt.mjs seoul tail $i/8"; done
for i in 1 2 3 4 5 6 7 8; do add "node interrupt.mjs seoul sit $i/8"; done
for i in 1 2 3; do add "node monkey.mjs taipei $i 100"; add "node monkey.mjs seoul $i 100"; add "node monkey.mjs shanghai $i 100"; done
for c in taipei seoul shanghai; do add "node padplay.mjs $c 1 60"; add "node --expose-gc hour.mjs $c drive 12"; done
for c in taipei seoul shanghai; do add "EARS=1 node monkey.mjs $c 7 90"; add "node reload.mjs $c 1-3 20"; done
xargs -0 -P"$P" -n2 sh -c 'go() { timeout 600 sh -c "$1" > "$2" 2>&1; }; L="'"$T"'/$1.log"; go "$2" "$L"; r=$?; case "$2" in *tails*|*EARS*|*reload*) if grep -q "^BAD" "$L"; then go "$2" "$L"; r=$?; fi;; esac; # people walk where they like, so these get a second try
 if [ $r = 0 ] && ! grep -q "^BAD\|^ *[1-9][0-9]* bad" "'"$T"'/$1.log"; then echo "ok      $2"; else echo "FAILED  $2 (exit $r)"; grep "BAD\|Error" "'"$T"'/$1.log" | head -6; fi' _ < "$T/list" | tee "$T/out"
echo "$(grep -c '^ok' "$T/out") of $N fine"; ! grep -q '^FAILED' "$T/out"

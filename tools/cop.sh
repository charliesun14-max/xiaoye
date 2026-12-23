A="$(sed 's:^//.*$::' tools/coplanar.js | tr '\n' ' ')"; a=("i|$A;1" "b|(G.begin(0,true),[...Array(14)].forEach(()=>G.S.mode==='talk'&&G.ui.next()),1)"); for q in "$@"; do a+=("$q|sweep('$q')"); done
CUT=9000 Q=0 bash tools/s.sh z_ "${a[@]}" | sed 's/","/\n   /g'

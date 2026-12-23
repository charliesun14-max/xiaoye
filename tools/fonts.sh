#!/bin/bash
# subset the five typefaces to just the characters the game uses
cd "$(dirname "$0")/fonts"; python3 - <<'P'
import glob
s=set(''.join(open(f,encoding='utf8').read() for f in glob.glob('../../game/js/*.js')+['../../game/index.html']))|set(map(chr,range(32,127)))|set('’‘“”…★·—ü')
open('/tmp/glyphs.txt','w',encoding='utf8').write(''.join(sorted(c for c in s if c.isprintable()))); print(len(s))
P
sub(){ pyftsubset "$1" --text-file=/tmp/glyphs.txt --flavor=woff2 --layout-features='kern,tnum,palt' --output-file=../../game/fonts/$2.woff2; }
sub NotoSansTC_wght.ttf ns; [ -f sf9.ttf ] || fonttools varLib.instancer NotoSerifTC_wght.ttf wght=900 -o sf9.ttf -q; sub sf9.ttf sf; sub ChironGoRoundTC_wght.ttf gr; sub LXGWWenKaiTC-Bold.ttf wk; sub WDXLLubrifontTC-Regular.ttf lb; ls -la ../../game/fonts

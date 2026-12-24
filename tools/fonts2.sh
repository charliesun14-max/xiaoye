#!/bin/bash
# Hangul and simplified Chinese, for Seoul and Shanghai: small extra files for the same five families, which a browser only fetches when it meets one of their characters.
# Needs in tools/fonts: KR500 KR900 KRS900 SC500 SC900 SCS900 KRB KRG .ttf (Noto Sans and Serif KR and SC, Black Han Sans, Gowun Batang, all OFL, from npm @expo-google-fonts)
cd "$(dirname "$0")/fonts"; python3 - <<'P'
import glob
from fontTools.ttLib import TTFont
s=set(''.join(open(f,encoding='utf8').read() for f in glob.glob('../../game/js/*.js')+['../../game/index.html']))
ko=sorted(c for c in s if '\uac00'<=c<='\ud7a3' or '\u3130'<=c<='\u318f'); have=TTFont('NotoSansTC_wght.ttf',lazy=True).getBestCmap(); sc=sorted(c for c in s if '\u4e00'<=c<='\u9fff' and ord(c) not in have)
open('/tmp/ko.txt','w',encoding='utf8').write(''.join(ko)); open('/tmp/sc.txt','w',encoding='utf8').write(''.join(sc)); print(len(ko),'hangul',len(sc),'simplified')
R='U+AC00-D7A3,U+3130-318F'; C=','.join('U+%X'%ord(c) for c in sc)
face=lambda fam,f,w,r:'@font-face{font-family:%s;src:url(fonts/%s.woff2) format("woff2");font-weight:%s;unicode-range:%s}\n'%(fam,f,w,r)
open('../../game/fonts.css','w').write('/* made by tools/fonts2.sh */\n'+face('NS','ko5','100 600',R)+face('NS','ko9','700 900',R)+face('SF','kos','900',R)+face('WK','kog','700',R)+face('LB','kob','400',R)+face('NS','sc5','100 600',C)+face('NS','sc9','700 900',C)+face('SF','scs','900',C))
P
sub(){ pyftsubset "$1.ttf" --text-file=/tmp/$3.txt --flavor=woff2 --layout-features='kern,palt' --output-file=../../game/fonts/$2.woff2; }
sub KR500 ko5 ko; sub KR900 ko9 ko; sub KRS900 kos ko; sub KRG kog ko; sub KRB kob ko; sub SC500 sc5 sc; sub SC900 sc9 sc; sub SCS900 scs sc

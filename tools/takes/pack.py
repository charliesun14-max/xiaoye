#!/usr/bin/env python3
"""All the short recordings in sounds/ in one file, because a page can hold 512 files and the game was over that. Makes game/snd/takes.mp3 and the PACK line in game/js/takes.js.
   python3 tools/takes/pack.py    after make.py or more.py, or whenever something in sounds/ changes"""
import os, re, json
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../'); S = R + 'sounds/'
at, out, ix = 0, [], []
for f in sorted(os.listdir(S)):
    if not f.endswith('.mp3'): continue
    d = open(S + f, 'rb').read(); ix.append(f"{f[:-4]}: [{at}, {len(d)}]"); out.append(d); at += len(d)
open(R + 'game/snd/takes.mp3', 'wb').write(b''.join(out))
p = R + 'game/js/takes.js'; s = open(p).read(); s, n = re.subn(r'const PACK = \{.*?\};', 'const PACK = { ' + ', '.join(ix) + ' };', s, flags=re.S); assert n == 1
open(p, 'w').write(s); print(len(ix), 'recordings,', at // 1024, 'KB')

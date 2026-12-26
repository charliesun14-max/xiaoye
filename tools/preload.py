#!/usr/bin/env python3
"""Lists every module the game needs at the start in index.html, so that the browser asks for all of them at once
instead of finding each one inside another. Run it after adding or removing a file in game/js:  python3 tools/preload.py
Files only fetched later with import() stay off the list."""
import os, re
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game')
seen, row = ['js/main.js'], ['js/main.js']
while row:
    nxt = []
    for f in row:
        for m in re.findall(r"^\s*(?:import|export)\b[^'\"()]*?(?:from\s*)?['\"](\.{1,2}/[^'\"]+)['\"]", open(os.path.join(G, f)).read(), re.M):
            p = os.path.normpath(os.path.join(os.path.dirname(f), m))
            assert os.path.exists(os.path.join(G, p)), (f, m)
            if p not in seen: seen.append(p); nxt.append(p)
    row = nxt
big = 'vendor/three.module.min.js'
seen.sort(key=lambda p: p != big)
out = '<!--first-->' + ''.join(f'<link rel="preload" as="font" type="font/woff2" href="fonts/{f}.woff2" crossorigin>' for f in ('ns', 'sf', 'gr', 'wk', 'lb')) + ''.join(f'<link rel="modulepreload" href="{p}">' for p in seen) + '<!--/first-->'
i = os.path.join(G, 'index.html'); s = open(i).read()
n = re.sub(r'<!--first-->.*?<!--/first-->', lambda _: out, s, flags=re.S) if '<!--first-->' in s else s.replace('</head>', out + '\n</head>', 1)
if n != s: open(i, 'w').write(n)
print(len(seen), 'modules listed', 'changed' if n != s else 'no change')

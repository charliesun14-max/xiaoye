# The menus that stand highest on a phone held sideways: python3 menus.py file [how many]
import json, sys
L = [json.loads(l) for l in open(sys.argv[1])]; L.sort(key=lambda q: -q[0]); n = int(sys.argv[2]) if len(sys.argv) > 2 else 25
print(len(L), 'menus,', sum(q[0] > 300 for q in L), 'over 300 high,', sum(q[1] > 340 for q in L), 'over 340 with the biggest letters,', sum(q[2] > 5 for q in L), 'with more than five answers'); seen = set()
for h, big, c, who, t, o in L:
    k = (c, o[-1], who.split()[0]);
    if k in seen: continue
    seen.add(k); print(h, big, c, who, '|', t[:90], '|', ' / '.join(o)[:420]); n -= 1
    if not n: break

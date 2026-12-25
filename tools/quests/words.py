#!/usr/bin/env python3
"""Every English word anybody in the game says, and how it's pronounced -> game/js/words.js. Run it again when a lot of new lines have gone in.
   python3 -m pip install cmudict; python3 tools/quests/words.py
Pronunciations: the CMU Pronouncing Dictionary, Carnegie Mellon University (its notice is kept at the top of words.js)."""
import re, glob, os, cmudict
LIC = '// From the CMU Pronouncing Dictionary.\n' + '\n'.join('// ' + l for l in open(os.path.dirname(cmudict.__file__) + '/data/LICENSE').read().strip().split('\n')); D = cmudict.dict(); here = os.path.join(os.path.dirname(__file__), '../../game/js/'); W = set()
for f in glob.glob(here + '*.js'):
    if f.endswith('/words.js'): continue
    s = open(f).read()
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`", s):
        t = (m[1] or m[2] or m[3] or '').replace("\\'", "'").replace('\\"', '"')
        if ' ' not in t.strip() and not re.search(r'[.!?]$', t): continue
        t = re.sub(r'\$\{[^}]*\}', ' ', t)
        if re.search(r'[{};=]|gl_|px\b', t): continue
        W |= {w.lower().strip("'") for w in re.findall(r"[A-Za-z][A-Za-z']*", t)}
W |= set("""zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million point dollars o'clock
 january february march april may june july august september october november december monday tuesday wednesday thursday friday saturday sunday""".split())
P = dict(AA='A', AE='&', AH='^', AX='@', AO='O', AW='W', AY='Y', EH='E', ER='R', EY='e', IH='I', IY='i', OW='o', OY='Q', UH='U', UW='u', B='b', CH='C', D='d', DH='D', F='f', G='g', HH='h', JH='J', K='k', L='l', M='m', N='n', NG='N', P='p', R='r', S='s', SH='S', T='t', TH='T', V='v', W='w', Y='y', Z='z', ZH='Z')
def code(p):
    o = ''
    for x in p:
        b, st = x.rstrip('012'), x[-1] if x[-1] in '012' else ''
        if b == 'AH' and st == '0': b = 'AX'
        o += (st if st in ('1', '2') else '') + P[b]
    return o
out = {}
for w in sorted(W):
    if w not in D: continue
    c = code(D[w][0]); b = w[:-2] if w.endswith("'s") else None
    if b and b in D: continue  # the game adds these itself
    out[w] = c
def drop(w):  # plurals and the like follow from the word they come from
    b = w[:-1]
    if w.endswith('s') and not w.endswith('ss') and b in out and b[-1:] not in "'":
        l = out[b][-1]; e = '@z' if l in 'szSZCJ' else 's' if l in 'ptkfT' else 'z'
        if e != '@z' and out[w] == out[b] + e: return True
    return False
keep = {w: c for w, c in out.items() if not drop(w)}
txt = ' '.join(w + ' ' + c for w, c in keep.items())
assert '`' not in txt and '\\' not in txt and '$' not in txt
open(here + 'words.js', 'w').write("""// How every word in the game is pronounced. Made by tools/quests/words.py: don't edit it by hand.
""" + LIC + """
export const WORDS = `""" + txt + "`;\n")
print(len(W), 'words,', len(out), 'known,', len(keep), 'kept,', len(txt) // 1024, 'KB')

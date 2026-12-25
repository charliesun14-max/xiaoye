#!/usr/bin/env python3
"""Can you make out the words? Nobody here can listen, so a speech recognizer does: how many words it gets wrong, voice by voice, with no text to help it.
   python3 -m pip install pocketsphinx numpy; python3 tools/quests/listen.py "Auntie Lan" "Ah-Kun" "Uncle Nine"
It's a small old recognizer, so half the words is good going. What matters is which way the number moves when speech.js changes."""
import sys, os, re, wave, json, subprocess, tempfile, numpy as np
from multiprocessing import Pool
from pocketsphinx import Decoder
HERE = os.path.dirname(os.path.abspath(__file__)); JS = os.path.join(HERE, '../../game/js')
LINES = """I told him I wanted to be able to eat it at home.|The doctor says I have only got until spring.|There are three sacks of charcoal by the door.|My daughter thinks I quit smoking last year.|Where did you put the money?|She is waiting for you at the station.|Thank you for coming to help me tonight.|They closed our school this morning.|Everybody on this street knows your father.|Do not open the door for anybody.|He drives a white truck and he never sleeps.|Can you take this letter to my brother?|I have worked here for twenty six years.|The noodles were better at the old place.|You should have called the police.|Somebody took my bag from the table.|We need to talk about what happened on the boat.|Give me five minutes and I will be there.|It was raining the night she left.|Nobody is going to hurt you now.""".split('|')
NODE = """import fs from 'fs';const S=await import(process.argv[2]+'/speech.js'),V=await import(process.argv[2]+'/voices.js'),[L,W]=JSON.parse(process.argv[3]);W.forEach((w,a)=>L.forEach((l,b)=>{const v=V.voiceOf(w),o=[];S.sounds(l).forEach((p,j)=>{p.n=j;o.push(...S.speak(v,p).d);for(let k=0;k<p.gap*S.RATE*.7;k++)o.push(0)});fs.writeFileSync(`${process.argv[4]}/${a}_${b}.f32`,Buffer.from(Float32Array.from(o).buffer))}));console.log(S.RATE)"""
norm = lambda s: re.sub(r"[^a-z' ]", '', s.lower()).split()
def wrong(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1]
D = None
def hear(a):
    global D
    D = D or Decoder(samprate=16000, loglevel='FATAL'); f, r, line = a; x = np.fromfile(f, np.float32).astype(float); n = int(len(x) * 16000 / r); X = np.fft.rfft(x); Y = np.zeros(n // 2 + 1, complex); k = min(len(X), len(Y)); Y[:k] = X[:k]; y = np.fft.irfft(Y, n) * n / len(x) * 19000; q = np.random.randn(4000) * 20
    D.start_utt(); D.process_raw(np.concatenate([q, y, q]).clip(-32767, 32767).astype(np.int16).tobytes(), full_utt=True); D.end_utt(); h = D.hyp(); h = h.hypstr if h else ''; return line, h, wrong(norm(line), norm(h))
if __name__ == '__main__':
    who = sys.argv[1:] or ['Auntie Lan', 'Ah-Kun', 'Swallow', 'Inspector Gao']
    with tempfile.TemporaryDirectory() as t:
        open(t + '/r.mjs', 'w').write(NODE); r = int(subprocess.run(['node', t + '/r.mjs', JS, json.dumps([LINES, who]), t], check=True, capture_output=True, text=True).stdout); N = sum(len(norm(l)) for l in LINES)
        with Pool(3) as P:
            for a, w in enumerate(who):
                R = P.map(hear, [(f'{t}/{a}_{b}.f32', r, l) for b, l in enumerate(LINES)]); print(f'{w}: {100 - round(100 * sum(min(e, len(norm(l))) for l, _, e in R) / N)}% of the words')
                if len(who) == 1: print('\n'.join(f'  {l} -> {h}' for l, h, _ in R))

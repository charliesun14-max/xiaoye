#!/usr/bin/env python3
"""Puts the voices where the game can load them: game/vendor/rhvoice/*.js. Each is a compressed file written as text.
   python3 tools/voices/pack.py <folder with rh.js and rh.wasm> [/usr/share/RHVoice]
The numbers inside a voice are cut to 16 or 24 bits, which nobody can hear, and put back in the same places when it's loaded (js/talker.js)."""
import re, sys, os, gzip, json, base64, numpy as np
B = sys.argv[1]; R = sys.argv[2] if len(sys.argv) > 2 else '/usr/share/RHVoice'; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game/vendor/rhvoice/'); os.makedirs(O, exist_ok=True)
def box(files):
    """[[path, size, [[at, count, bytes kept], ...]]] then everything, one after another"""
    head, body = [], b''
    for path, d in files:
        cut = []
        if path.endswith('voice.data'):
            h = d[:d.index(b'[DATA]')].decode('latin1'); o = d.index(b'[DATA]\n') + 7; a = np.frombuffer(d, np.uint8); planes, rest, p = b'', b'', 0
            for k, keep in (('DURATION_PDF', 3), ('STREAM_PDF[MCP]', 2), ('STREAM_PDF[LF0]', 3), ('STREAM_PDF[BAP]', 2)):
                m = re.search(re.escape(k) + r':(\d+)-(\d+)', h); s, n = o + int(m[1]) + 32, (int(m[2]) + 1 - int(m[1])) // 4 - 8; # the first few are counts, and stay as they are
                sh = 8 * (4 - keep)
                f = (np.frombuffer(a[s:s + n * 4].tobytes(), '<u4').astype(np.uint64) + (1 << (sh - 1))) >> sh; planes += b''.join(((f >> (8 * i)) & 255).astype(np.uint8).tobytes() for i in reversed(range(keep))); rest += d[p:s]; p = s + n * 4; cut.append([s, n, keep])
            body += rest + d[p:] + planes
        else: body += d
        head.append([path, len(d), cut])
    h = json.dumps(head).encode(); return len(h).to_bytes(4, 'little') + h + body
def put(name, files, note):
    z = gzip.compress(box(files), 9, mtime=0); t = base64.b64encode(z).decode(); open(O + name + '.js', 'w').write(f'// {note}\nexport default `{t}`;\n'); print(name, sum(len(d) for _, d in files) // 1024, 'KB ->', len(t) // 1024, 'KB')
rd = lambda p: open(p, 'rb').read(); E = R + '/languages/English/'; here = os.path.dirname(os.path.abspath(__file__))
put('english', [('wasm', rd(B + '/rh.wasm')), ('/d/names.txt', rd(here + '/names.txt'))] + [('/d/languages/English/' + f, rd(E + f)) for f in sorted(os.listdir(E))], 'RHVoice 1.8.0 and its English, compiled for the browser. See LICENSE.txt and SOURCE.txt in this folder.')
for v in ('bdl', 'clb', 'alan', 'slt'):
    d = f'{R}/voices/{v}/'; put(v, [(f'/d/voices/{v}/{f}', rd(d + f)) for f in ('voice.info', 'voice.params', '24000/voice.data', '24000/bpf.txt')], f'The RHVoice voice "{v}". See LICENSE.txt and SOURCE.txt in this folder.')
open(O + 'rhvoice.js', 'w').write('// RHVoice 1.8.0, compiled for the browser. See LICENSE.txt and SOURCE.txt in this folder.' + rd(B + '/rh.js').decode())

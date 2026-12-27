#!/usr/bin/env python3
"""The second lot of recordings: engines, weather, water, crowds, blows and the people who take them -> sounds/*.mp3, and then run pack.py. From two more Ubuntu 24.04 packages:
   apt-get download supertuxkart-data 0ad-data; for f in *.deb; do dpkg -x $f x; done; unzip x/usr/share/games/0ad/mods/public/public.zip 'audio/*' -d x/z; python3 tools/takes/more.py x
A loop is cut so that it goes round without a seam: its end is mixed into its beginning, and a little of the beginning is put on again after the end, because MP3 adds silence at both ends.
Who made them: game/snd/CREDITS.txt."""
import sys, os, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
X = sys.argv[1]; K = X + '/usr/share/games/supertuxkart/data/sfx/'; Z = X + '/z/audio/'; A, W, I = Z + 'ambient/', Z + 'ambient/weather/', Z + 'attack/impact/'; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../sounds/'); R = 32000; PAD = .15
# name: (file, from, how long, loudness, kbit)
T = {f'punch{i}': (I + f'fleshimp_1{i - 1}.ogg', 0, .34, .2, 64) for i in (1, 2, 3)} | {f'knock{i}': (I + f'shield_wood_0{j}.ogg', 0, .3, .2, 64) for i, j in ((1, 1), (2, 5), (3, 8))} | {f'fall{i}': (I + f'siegeprojectilehit_0{i}.ogg', 0, 1.6, .2, 64) for i in (1,)} | {'fall2': (I + 'siegeprojectilehit_03.ogg', 0, 1.6, .2, 64)}
T |= {f'crash{i}': (K + f'crash{i if i > 1 else ""}.ogg', 0, .5, .22, 64) for i in (1, 2, 3)} | {'crack': (K + 'thunder.ogg', 0, 2.4, .22, 64), 'thunder1': (W + 'thunder_10.ogg', 0, 9, .2, 56), 'thunder2': (W + 'thunder_11.ogg', 0, 9, .2, 56), 'gust': (W + 'windgust_11.ogg', 0, 4.9, .12, 48)}
T |= {'cheer': (K + 'goal_scored.ogg', 0, 7, .16, 56), 'clap': (K + 'gp_end.ogg', 0, 6, .14, 56), 'plunge': (K + 'splash.ogg', 0, 2, .2, 64), 'blast': (K + 'explosion.ogg', 0, 1.5, .22, 64), 'honk': (K + 'horn.ogg', 0, .5, .16, 64)}
H = Z + 'actor/human/death/'
T |= {f'hurt_m{i + 1}': (H + f + '.ogg', 0, .7, .2, 64) for i, f in enumerate('death_13 death_17 death_18 death_16 male_death_08 male_death_04 male_death_03 male_death_28'.split())} | {f'die_m{i + 1}': (H + f + '.ogg', 0, 1.3, .2, 64) for i, f in enumerate('male_death_56 male_death_27 male_death_59 male_death_35 death_15 male_death_58'.split())}
T |= {f'hurt_f{i + 1}': (H + f'female_death_{f}.ogg', 0, .8, .2, 64) for i, f in enumerate(('10', '02', '08'))} | {f'die_f{i + 1}': (H + f'female_death_{f}.ogg', 0, 1.6, .2, 64) for i, f in enumerate(('01', '12'))}
L = {'engine': (K + 'engine_small.ogg', 0, 4, .16, 64), 'truck': (K + 'engine_large.ogg', 0, 2.92, .16, 64), 'squeal': (K + 'skid.ogg', .2, 2.4, .14, 64), 'rain': (W + 'rain_12.ogg', 20, 9, .12, 64), 'wind': (W + 'windstorm_11.ogg', 36, 9.5, .12, 48), 'waves': (A + 'water/wave_21.ogg', 2, 14, .12, 56), 'diners': (K + 'lenautile_restaurant.ogg', 3, 11, .1, 56)}
def read(p, s, n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(s), '-i', p, '-t', str(n), '-ac', '1', '-ar', str(R), '-af', 'highpass=f=30', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def save(k, x, kb): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', f'{kb}k', '-map_metadata', '-1', O + k + '.mp3'], input=x.astype(np.float32).tobytes(), check=True); return k, len(x) / R, float(np.sqrt((x ** 2).mean())), float(np.abs(x).max())
def level(x, to): w = R // 20; e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same').max()); return x * min(to / e, .92 / np.abs(x).max())
def one(k):
    if k in T:
        p, s, n, v, kb = T[k]; x = read(p, s, n); a = np.abs(x); q = np.nonzero(a > a.max() * .02)[0]; x = level(x[max(0, q[0] - 32):q[-1] + 1600], v); f = min(len(x) // 4, R // (3 if n > 4 else 30)); x[-f:] *= np.linspace(1, 0, f); return save(k, x, kb)
    p, s, n, v, kb = L[k]; f = int(R * (.12 if n < 5 else .8)); x = read(p, s, n + (0 if k in ('engine', 'truck') else 1)); own = k in ('engine', 'truck')
    if not own: N = min(len(x) - f, int(n * R)); g = np.linspace(0, 1, f); h = x[:N].copy(); h[:f] = x[:f] * np.sqrt(g) + x[N:N + f] * np.sqrt(1 - g); x = h # those two go round by themselves already
    x = level(x, v); m = int(PAD * R); r = save(k, np.concatenate([x, x[:m * 2]]), kb); print(f"{k}: {len(x) / R:.5f}", end=', '); return r
if __name__ == '__main__':
    os.makedirs(O, exist_ok=True); r = list(ThreadPoolExecutor(4).map(one, [*T, *L])); print(); print(len(r), 'takes,', sum(os.path.getsize(O + k + '.mp3') for k, *_ in r) // 1024, 'KB'); print(' '.join(f'{k}:{s:.2f}s/{m:.2f}/{p:.2f}' for k, s, m, p in r))

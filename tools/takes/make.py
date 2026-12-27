#!/usr/bin/env python3
"""Real recordings for the game -> sounds/*.mp3, and then run pack.py. All from two Ubuntu 24.04 packages, which come with their licenses:
   apt-get download scratch minetest-data; for f in *.deb; do dpkg -x $f x; done; python3 tools/takes/make.py x
Each is trimmed, brought to the same loudness and saved small. Who made them: game/snd/CREDITS.txt."""
import sys, os, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
X = sys.argv[1] + '/usr/share/'; M = X + 'games/minetest/games/minetest_game/mods/'; S = X + 'scratch/Media/Sounds/'; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../sounds/'); D = M + 'default/sounds/default_'; R = 32000
T = {f'hard{i}': (D + f'hard_footstep.{i}.ogg', .24) for i in (1, 2, 3)} | {f'wood{i}': (D + f'wood_footstep.{i}.ogg', .2) for i in (1, 2)} | {f'metal{i}': (D + f'metal_footstep.{i}.ogg', .25) for i in (1, 2, 3)} | {f'grit{i}': (D + f'gravel_footstep.{i}.ogg', .3) for i in (1, 2, 3, 4)} | {f'wet{i}': (D + f'water_footstep.{i}.ogg', .55) for i in (1, 2, 3)}
T |= {f'river{i}': (M + f'env_sounds/sounds/env_sounds_water.{i}.ogg', 9) for i in (1, 2, 3, 4)} | {f'glass{i}': (D + f'break_glass.{i}.ogg', 1) for i in (1, 2, 3)}
for a, b in (('door', 'doors_door'), ('shopdoor', 'doors_glass_door'), ('steeldoor', 'doors_steel_door')): T |= {a + '1': (M + f'doors/sounds/{b}_open.ogg', .7), a + '2': (M + f'doors/sounds/{b}_close.ogg', .7)}
T |= {k: (S + p, 9) for k, p in dict(cough_m='Human/Cough-male.wav', cough_f='Human/Cough-female.wav', sneeze_m='Human/Sneeze-male.wav', sneeze_f='Human/Sneeze-female.wav', laugh_m1='Human/Laugh-male1.wav', laugh_m2='Human/Laugh-male2.wav', laugh_m3='Human/Laugh-male3.mp3', laugh_f='Human/Laugh-female.wav', baby='Human/BabyCry.mp3', slurp='Human/Slurp.mp3', dog1='Animal/Dog1.wav', dog2='Animal/Dog2.wav', cat1='Animal/Cat.mp3', cat2='Animal/Meow.wav', car='Effects/CarPassing.wav', bike='Effects/MotorcyclePassing.wav', sew='Effects/SewingMachine.mp3', typing='Effects/Typing.mp3', tap='Effects/WaterRunning.mp3', drip='Effects/WaterDrop.mp3', slam='Effects/DoorClose.mp3').items()}
def one(k):
    p, most = T[k]; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(R), '-af', 'highpass=f=50', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
    a = np.abs(x); q = np.nonzero(a > a.max() * .03)[0]; x = x[max(0, q[0] - 32):min(len(x), q[-1] + 1600)][:int(most * R)]; w = R // 20; e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same').max()); x *= min(.22 / e, .92 / np.abs(x).max()); f = min(len(x) // 4, R // (2 if k[:5] in ('river',) else 40)); x[-f:] *= np.linspace(1, 0, f)
    if k[:5] in ('river',) or k in ('car', 'bike'): x[:R // 4] *= np.linspace(0, 1, R // 4)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '64k', '-map_metadata', '-1', O + k + '.mp3'], input=x.astype(np.float32).tobytes(), check=True); return k, len(x) / R, float(np.sqrt((x ** 2).mean())), float(np.abs(x).max())
if __name__ == '__main__':
    os.makedirs(O, exist_ok=True); r = list(ThreadPoolExecutor(4).map(one, T)); print(len(r), 'takes,', sum(os.path.getsize(O + k + '.mp3') for k, *_ in r) // 1024, 'KB'); print(' '.join(f'{k}:{s:.2f}s/{m:.2f}/{p:.2f}' for k, s, m, p in r))

#!/usr/bin/env python3
"""The songs on the radio: real recordings that anybody may use, out of Ubuntu's own packages. Makes game/snd/radio/*.mp3 and game/js/songs.js, and prints the part of CREDITS.txt that names them.
   python3 tools/takes/songs.py <folder>    folder/<package>/ is each package, unpacked (dpkg-deb -x). 0ad-data/mus is audio/music out of its public.zip, ufoai-music/z is its 0music.pk3
Every song is cut to at most two and a half minutes, brought to one loudness, and written so that each little piece of the file can be read by itself (no bit reservoir), because tuner.js reads a few seconds at a time."""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
BYSA3, BY3, PD = 'CC BY-SA 3.0', 'CC BY 3.0', 'public domain'
N, S, U = 'naev-data/usr/share/naev/dat/snd/music/', 'singularity-music/usr/share/', 'supertuxkart-data/usr/share/games/supertuxkart/data/music/'
Z, A, H = 'ufoai-music/z/music/', '0ad-data/mus/', 'unknown-horizons/usr/share/unknown-horizons/content/audio/music/'
WG, SG = 'Wildfire Games', 'Maxstack'
# station, file, title, who, license, where it's from, first second
SONGS = [
 (0, S + 'Deprecation.ogg', 'Deprecation', SG, BYSA3, 'Endgame: Singularity', 0), (0, S + 'Media Threat.ogg', 'Media Threat', SG, BYSA3, 'Endgame: Singularity', 0), (0, S + 'Nebula.ogg', 'Nebula', SG, BYSA3, 'Endgame: Singularity', 20),
 (0, N + 'automat.ogg', 'Automat', 'Nikola Whallon', BY3, 'Naev', 0), (0, U + 'overworld.ogg', 'Overworld', '0zone0ne', BYSA3, 'SuperTuxKart', 0), (0, N + 'void_sensor.ogg', 'Void Sensor', 'Zeropage', BY3, 'Naev', 0),
 (1, H + 'Peer Gynt Suite No. 1, Op. 46 - I. Morning.ogg', 'Morning, by Edvard Grieg', 'Czech National Symphony Orchestra', PD, 'Musopen, by way of Unknown Horizons', 0), (1, A + 'Midwinter.ogg', 'Midwinter', WG, BYSA3, '0 A.D.', 0), (1, A + 'As_Seasons_Change.ogg', 'As Seasons Change', WG, BYSA3, '0 A.D.', 0),
 (1, N + 'dark_city.ogg', 'Dark City', 'Muncheybobo', BY3, 'Naev', 0), (1, S + 'Awakening.ogg', 'Awakening', SG, BYSA3, 'Endgame: Singularity', 0), (1, A + 'Highland_Mist.ogg', 'Highland Mist', WG, BYSA3, '0 A.D.', 0),
 (2, U + 'valley.ogg', 'Valley', 'DJ Helium', BYSA3, 'SuperTuxKart', 0), (2, U + 'garden.ogg', 'Secret Garden', 'DJ Helium', BYSA3, 'SuperTuxKart', 0), (2, U + 'SkyVibe-HighFrequency.ogg', 'High Frequency', 'Speedsound', BYSA3, 'SuperTuxKart', 0),
 (2, U + 'Lava.ogg', 'Lava', 'Kalsan', BYSA3, 'SuperTuxKart', 0), (2, N + 'ambiphonic.ogg', 'Ambiphonic', 'Zeropage', BY3, 'Naev', 0), (2, N + 'zalek2.ogg', 'Za\'lek Two', 'Nikola Whallon', BY3, 'Naev', 0),
 (3, N + 'combat1.ogg', 'Revenger 34', 'Askyel', BYSA3, 'Naev', 0), (3, N + 'combat3.ogg', 'Eridani\'s Rock', 'Askyel', BYSA3, 'Naev', 0), (3, Z + 'MarineUrbanWarfare.ogg', 'Urban Warfare', 'Marine Baklund', BYSA3, 'UFO: Alien Invasion', 0),
 (3, Z + 'TheThings-Slippycurb.ogg', 'The Things', 'Slippycurb', BYSA3, 'UFO: Alien Invasion', 30), (3, U + 'demonhill.ogg', 'Demon Hill', '0zone0ne', BYSA3, 'SuperTuxKart', 0), (3, N + 'heartofmachine.ogg', 'Heart of Machine', 'Alexandr Zhelanov', BY3, 'Naev', 0),
 (4, A + 'Eastern_Dreams.ogg', 'Eastern Dreams', WG, BYSA3, '0 A.D.', 0), (4, A + 'Karmic_Confluence.ogg', 'Karmic Confluence', WG, BYSA3, '0 A.D.', 0), (4, A + 'Beyond_The_Indus.ogg', 'Beyond the Indus', WG, BYSA3, '0 A.D.', 0),
 (4, A + 'Taiko_2.ogg', 'Taiko', WG, BYSA3, '0 A.D.', 0), (4, A + 'Sands_of_Time.ogg', 'Sands of Time', WG, BYSA3, '0 A.D.', 0), (4, A + 'Mirage.ogg', 'Mirage', WG, BYSA3, '0 A.D.', 0)]
MOST = 140
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '../../game/snd/radio')
run = lambda *a: subprocess.run(a, stdin=subprocess.DEVNULL, capture_output=True, text=True)
def find(top, p):
    f = os.path.join(top, p)
    if os.path.exists(f): return f
    for d, _, F in os.walk(os.path.join(top, p.split('/')[0])):
        if os.path.basename(p) in F: return os.path.join(d, os.path.basename(p))
    raise SystemExit('no ' + p)
def one(job):
    top, s = job; st, p, title, who, lic, src, t0 = s; f = find(top, p); name = re.sub(r'[^a-z0-9]+', '', title.split(',')[0].lower())
    cut = 'silenceremove=start_periods=1:start_threshold=-48dB'; e = run('ffmpeg', '-hide_banner', '-ss', str(t0), '-i', f, '-af', f'{cut},atrim=0:{MOST},loudnorm=print_format=json', '-f', 'null', '-').stderr
    m = json.loads(e[e.rindex('{'):]); long = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f).stdout) - t0; fade = long > MOST + 1; aim = -17.5 if st in (1, 4) else -15.5
    gain = min(aim - float(m['input_i']), 14); af = f'{cut},atrim=0:{MOST},' + (f'afade=t=in:d=0.6,' if t0 else '') + (f'afade=t=out:st={MOST - 6}:d=6,' if fade else '') + f'volume={gain:.2f}dB,alimiter=limit=.89:level=0,aresample=32000'
    o = os.path.join(out, name + '.mp3'); r = run('ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-i', f, '-af', af, '-ac', '2', '-ar', '32000', '-c:a', 'libmp3lame', '-abr', '1', '-b:a', '72k', '-cutoff', '13500', '-reservoir', '0', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', o)
    if r.returncode: raise SystemExit(name + r.stderr)
    d = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', o).stdout); return st, name, title, who, lic, src, round(d), os.path.getsize(o), m['input_i'], gain
if __name__ == '__main__':
    os.makedirs(out, exist_ok=True)
    with ThreadPoolExecutor(4) as e: R = list(e.map(one, [(sys.argv[1], s) for s in SONGS]))
    js = '// Made by tools/takes/songs.py. The songs on the radio: station, file in snd/radio, title, who made it. Licenses: snd/CREDITS.txt\nexport const SONGS = [\n' + ''.join(f"  [{r[0]}, '{r[1]}', {json.dumps(r[2])}, {json.dumps(r[3])}],\n" for r in R) + '];\n'
    open(os.path.join(here, '../../game/js/songs.js'), 'w').write(js)
    for r in R: print(f'radio/{r[1]}.mp3: "{r[2]}", {r[3]}, {r[4]}, from {r[5]}')
    for r in R: print(r[0], r[1], r[6], 's', r[7] // 1000, 'KB', r[8], round(r[9], 1), file=sys.stderr)
    print(sum(r[7] for r in R) / 1e6, 'MB', file=sys.stderr)

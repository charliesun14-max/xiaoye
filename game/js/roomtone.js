// What a room sounds like when you're standing in it: the fridge, the wok, somebody's typing, a clock. A few quiet beds that are always there, and small things now and then.
// Made here, like everything in audio.js, or recorded (takes.js). Quieter than anybody talking, and quieter still while they do.
import { takes } from './takes.js';
const rnd = (a, b) => a + Math.random() * (b - a), many = (n, f) => { for (let i = 0; i < n; i++) f(i); };
// ---- small things: (Sound, time, where it goes)
const tick = (S, t, to) => { S.noise(t, .012, .05, 'bandpass', 2600, 3, to); S.noise(t + 1, .012, .035, 'bandpass', 1900, 3, to); };
const clink = (S, t, to) => many(1 + Math.random() * 3 | 0, i => { const f = rnd(2300, 3300), w = t + i * rnd(.09, .24); S.osc('sine', f, w, .02, .028, to, { d: .12, r: .09 }); S.osc('sine', f * 2.31, w, .02, .012, to, { d: .07, r: .05 }); });
const chop = (S, t, to) => { const g = rnd(.13, .19); many(5 + Math.random() * 9 | 0, i => { S.noise(t + i * g, .03, .075, 'bandpass', 1100, 1.4, to); S.osc('triangle', 210, t + i * g, .015, .05, to, { d: .03, r: .02 }); }); };
const wok = (S, t, to) => { many(4 + Math.random() * 4 | 0, i => { const w = t + i * .26 + rnd(0, .04); S.noise(w, .1, .06, 'bandpass', 3300, .9, to); S.osc('triangle', rnd(700, 900), w, .03, .03, to, { d: .08 }); }); S.noise(t, 1.4, .06, 'highpass', 4600, .4, to); };
const slurp = (S, t, to) => takes.play('slurp', { to, v: rnd(.05, .1), rate: rnd(.9, 1.15), at: t });
const typing0 = (S, t, to) => { let w = t; many(7 + Math.random() * 16 | 0, () => { S.noise(w, .014, rnd(.025, .05), 'bandpass', rnd(1700, 3100), 2.2, to); w += rnd(.07, .2); }); S.noise(w + .1, .03, .06, 'bandpass', 1100, 1.6, to); };
const typing = (S, t, to) => takes.play('typing', { to, v: rnd(.08, .14), rate: rnd(.85, 1.1), at: t }) || typing0(S, t, to);
const page = (S, t, to) => S.noise(t, .3, .035, 'highpass', 3300, .5, to);
const beep = f => (S, t, to) => S.osc('sine', f, t, .09, .03, to, { a: .004, d: .3, s: .8, r: .01 });
const monitor = (S, t, to) => many(5, i => S.osc('sine', 960, t + i * .92, .07, .018, to, { a: .004, d: .3, s: .9, r: .01 }));
const drip0 = (S, t, to) => { const q = S.osc('sine', rnd(620, 900), t, .03, .05, to, { d: .05, r: .03 }); q.frequency.exponentialRampToValueAtTime(1700, t + .06); };
const drip = (S, t, to) => takes.play('drip', { to, v: rnd(.05, .1), rate: rnd(.8, 1.5), at: t }) || drip0(S, t, to);
const hiss = (S, t, to) => { S.noise(t, rnd(1.2, 2.2), .07, 'bandpass', 5200, .6, to); S.osc('sawtooth', 118, t, 1.1, .018, to, { a: .1, d: 1, s: .8, r: .2, cut: 500 }); };
const pour0 = (S, t, to) => { const T = rnd(1.1, 1.9); many(T / .06 | 0, i => S.osc('sine', 420 + 520 * i * .06 / T + rnd(-90, 90), t + i * .06, .03, .018, to, { d: .04, r: .03 })); };
const pour = (S, t, to) => takes.play('tap', { to, v: rnd(.05, .09), rate: rnd(.85, 1.15), at: t, cut: 5200 }) || pour0(S, t, to);
const tiles = (S, t, to) => many(10 + Math.random() * 20 | 0, () => { const w = t + rnd(0, 2.2); S.noise(w, .014, rnd(.03, .07), 'bandpass', rnd(2100, 3300), 3, to); S.osc('triangle', rnd(900, 1300), w, .01, .02, to, { d: .02, r: .01 }); });
const bleeps = (S, t, to) => { const f = [330, 392, 494, 587, 659][Math.random() * 5 | 0], up = Math.random() < .6 ? 1 : -1; many(4 + Math.random() * 5 | 0, i => S.osc('square', f * 2 ** (up * i * [2, 3, 5][i % 3] / 12), t + i * .085, .05, .011, to, { d: .05, r: .02, cut: 3000 })); };
const coins = (S, t, to) => many(3 + Math.random() * 5 | 0, i => S.osc('sine', rnd(3400, 5200), t + i * rnd(.04, .1), .012, .02, to, { d: .06, r: .05 }));
const snips = (S, t, to) => many(4 + Math.random() * 6 | 0, i => { S.noise(t + i * .24, .03, .05, 'highpass', 4800, 1, to); S.noise(t + i * .24 + .07, .02, .04, 'highpass', 6400, 1, to); });
const ratchet = (S, t, to) => many(8 + Math.random() * 10 | 0, i => S.noise(t + i * .055, .012, .06, 'bandpass', 2700, 4, to));
const spanner = (S, t, to) => { const f = rnd(1300, 1900); for (const m of [1, 2.76, 5.4]) S.osc('sine', f * m, t, .03, .06 / m, to, { d: .22, r: .16 }); S.noise(t, .03, .08, 'bandpass', 2400, 1, to); };
const bowl = (S, t, to) => { for (const [m, a] of [[1, .05], [2.71, .022], [5.1, .008]]) S.osc('sine', 392 * m, t, .6, a, to, { a: .006, d: 1.8, s: .1, r: 1.3 }); };
const fish = (S, t, to) => many(9, i => { S.osc('triangle', 520, t + i * .44, .02, .07, to, { d: .05, r: .03 }); S.osc('sine', 300, t + i * .44, .02, .05, to, { d: .06, r: .03 }); });
const stamp = (S, t, to) => { S.osc('triangle', 130, t, .03, .1, to, { d: .05 }); S.noise(t, .04, .06, 'bandpass', 800, .9, to); page(S, t + .5, to); };
const ring = (S, t, to) => many(2, r => many(14, i => S.osc('square', i % 2 ? 1180 : 940, t + r * 2 + i * .045, .035, .01, to, { d: .05, s: .6, r: .01, cut: 1500 })));
const pins = (S, t, to) => { S.noise(t, 1.5, .1, 'lowpass', 240, .7, to); many(9, () => { const w = t + 1.5 + rnd(0, .22); S.noise(w, .04, .12, 'bandpass', rnd(900, 1700), 1.6, to); }); };
const bag = (S, t, to) => many(2 + Math.random() * 4 | 0, i => { const w = t + i * rnd(.28, .5); S.osc('triangle', 82, w, .05, .2, to, { d: .08 }); S.noise(w, .06, .12, 'lowpass', 900, .8, to); });
const weights = (S, t, to) => { spanner(S, t, to); S.osc('triangle', 62, t + .05, .08, .2, to, { d: .12 }); };
const chime = (S, t, to) => { S.osc('sine', 1319, t, .3, .025, to, { d: .4, r: .25 }); S.osc('sine', 1047, t + .32, .5, .025, to, { d: .6, r: .4 }); };
const steps0 = (S, t, to) => many(4 + Math.random() * 4 | 0, i => S.noise(t + i * .52, .06, .05, 'lowpass', 340, .9, to));
const steps = (S, t, to) => takes.b.hard1 && !many(4 + Math.random() * 4 | 0, i => takes.play('hard', { to, v: rnd(.04, .07), rate: rnd(.88, 1), at: t + i * .52, cut: 1500 })) || steps0(S, t, to);
const door0 = (S, t, to) => { S.osc('sawtooth', 190, t, .5, .008, to, { a: .1, d: .5, s: .7, r: .1, cut: 1300, q: 6 }).frequency.linearRampToValueAtTime(250, t + .5); S.osc('triangle', 74, t + .75, .05, .16, to, { d: .09 }); S.noise(t + .75, .1, .07, 'lowpass', 600, .8, to); };
const door = (S, t, to) => takes.play(Math.random() < .5 ? 'slam' : 'door', { to, v: rnd(.1, .2), rate: rnd(.85, 1), at: t, cut: 2200 }) || door0(S, t, to);
const sew0 = (S, t, to) => { const n = 14 + Math.random() * 26 | 0; many(n, i => { S.noise(t + i * .062, .02, .05, 'bandpass', 1500, 1.6, to); S.osc('triangle', 150, t + i * .062, .01, .03, to, { d: .02, r: .01 }); }); };
const sew = (S, t, to) => takes.play('sew', { to, v: rnd(.16, .26), rate: rnd(.8, 1.05), at: t }) || sew0(S, t, to);
const printing = (S, t, to) => many(6, i => { S.noise(t + i * .42, .16, .05, 'bandpass', 1300, .8, to); S.noise(t + i * .42 + .2, .08, .04, 'highpass', 3600, .7, to); });
const needle = (S, t, to) => S.osc('sawtooth', 112, t, rnd(1.2, 3), .02, to, { a: .05, d: 3, s: .9, r: .08, cut: 1900, q: 2 });
const bubbles = (S, t, to) => many(8 + Math.random() * 8 | 0, i => drip(S, t + i * rnd(.05, .13), to));
const cat = S => S.meow();
const trainBy = (S, t, to) => { S.osc('sawtooth', 46, t, 3.4, .1, to, { a: 1.4, d: 3, s: .8, r: 1.2, cut: 160 }); many(5, i => { S.noise(t + 1 + i * .4, .05, .08, 'lowpass', 420, 1, to); S.noise(t + 1.12 + i * .4, .05, .07, 'lowpass', 420, 1, to); }); };
const scale = (S, t, to) => many(5, i => S.osc('triangle', 262 * 2 ** ([0, 2, 4, 5, 7][i] / 12), t + i * .3, .24, .016, to, { d: .3, r: .1, cut: 1200 }));

const creak = (S, t, to) => { const f = rnd(95, 170), n = 5 + Math.random() * 6 | 0; many(n, i => { const w = t + i * rnd(.05, .11); S.osc('sawtooth', f * (1 + i * .03), w, .03, .013, to, { a: .006, d: .05, r: .04, cut: 900, q: 5 }); }); };
const chips = (S, t, to) => many(6 + Math.random() * 7 | 0, i => { S.noise(t + i * .045, .012, .045, 'bandpass', rnd(2900, 3600), 5, to); S.osc('triangle', rnd(1500, 1700), t + i * .045, .008, .014, to, { d: .02, r: .01 }); });
const flap = (S, t, to) => many(3 + Math.random() * 5 | 0, i => S.noise(t + i * rnd(.12, .22), .07, rnd(.02, .05), 'lowpass', 700, .8, to));

/** beds: sea (water along the side of a ship), hum (a fridge), fry (oil), drum (a big machine turning), room (people and pipes behind the wall), flow (water), buzz (tubes), wind
 *  then [the gap between, up to, what] */
const KIND = {
  shop: { hum: 1, buzz: .7, now: [[6, 18, beep(1960)], [14, 40, chime], [10, 30, coins], [9, 26, page]] }, kitchen: { hum: .6, fry: 1, now: [[4, 11, wok], [6, 16, chop], [3, 9, clink], [12, 30, pour], [9, 26, slurp]] }, cafe: { hum: .5, room: .5, now: [[5, 14, clink], [13, 34, hiss], [11, 28, pour], [16, 40, page]] }, tea: { hum: .3, room: .3, now: [[9, 24, pour], [8, 20, clink], [1.9, 2.1, tick]] },
  office: { hum: .5, buzz: 1, now: [[3, 10, typing], [18, 50, ring], [8, 22, page], [14, 34, stamp]] }, net: { hum: 1.3, buzz: .4, now: [[2, 6, typing], [3, 9, typing], [9, 24, bleeps]] }, laser: { hum: 1.6, buzz: .3, room: .7, now: [[7, 19, bleeps]] }, arcade: { hum: .7, room: .5, now: [[1.4, 4, bleeps], [2, 7, bleeps], [6, 16, coins]] }, clinic: { hum: .5, buzz: .8, now: [[6, 14, monitor], [10, 30, page], [20, 46, chime], [12, 30, steps]] },
  garage: { hum: .4, drum: .25, now: [[5, 14, spanner], [7, 18, ratchet], [22, 50, steps]] }, press: { drum: .8, buzz: .6, now: [[4, 9, printing], [14, 34, spanner]] }, cloth: { hum: .2, now: [[5, 13, sew], [8, 20, snips], [2, 2.02, tick]] }, hair: { hum: .3, now: [[4, 11, snips], [18, 44, pour]] }, wash: { drum: 1, flow: .3, now: [[13, 30, coins], [16, 40, door]] },
  temple: { room: .4, now: [[12, 30, bowl], [14, 34, fish], [16, 44, coins]] }, quiet: { hum: .15, now: [[1.99, 2.01, tick], [9, 26, page], [20, 60, steps]] }, home: { hum: .8, room: .5, now: [[1.99, 2.01, tick], [14, 40, drip], [22, 60, steps], [30, 80, door]] }, bar: { hum: .5, room: 1, now: [[3, 10, clink], [10, 26, pour], [22, 60, steps]] }, tiles: { room: .5, now: [[3, 9, tiles], [9, 22, clink]] },
  gym: { hum: .3, now: [[3, 9, bag], [8, 20, weights], [10, 24, steps]] }, bowl: { hum: .4, room: .6, now: [[6, 16, pins]] }, water: { hum: .8, flow: 1, now: [[5, 14, bubbles], [4, 12, drip]] }, bath: { flow: .8, room: .3, now: [[3, 9, drip], [10, 26, bubbles]] }, cold: { hum: 2, now: [[9, 24, drip], [20, 50, door]] }, ktv: { room: 1, drum: .15, now: [[8, 20, clink], [14, 34, scale]] },
  ink: { hum: .3, buzz: .4, now: [[3, 9, needle], [9, 24, drip]] }, stairs: { room: .6, wind: .3, now: [[8, 24, door], [7, 20, steps], [12, 34, drip], [26, 70, ring]] }, lobby: { room: .4, buzz: .3, now: [[12, 32, chime], [8, 22, steps], [24, 60, ring]] }, train: { room: .8, buzz: .5, wind: .5, now: [[16, 38, trainBy], [18, 44, chime], [5, 14, steps]] }, cats: { hum: .3, now: [[7, 22, cat], [9, 24, clink]] }, cabin: { hum: .3, sea: .5, now: [[7, 20, creak], [16, 50, steps], [24, 70, door]] }, galley: { hum: .5, fry: 1, drum: .3, now: [[3, 8, wok], [4, 11, chop], [2, 6, clink], [14, 34, creak]] }, engine: { drum: 2.6, hum: 2, buzz: .5, now: [[5, 14, spanner], [6, 17, hiss], [9, 24, ratchet]] }, casino: { room: 1, hum: .4, now: [[1.2, 3.4, bleeps], [2, 6, coins], [4, 11, clink], [3, 9, chips], [5, 14, bleeps]] },
  bridge: { hum: .8, sea: .5, now: [[4, 4.1, beep(880)], [10, 28, typing], [14, 40, creak]] }, deck: { sea: 1, wind: .7, now: [[9, 26, creak], [14, 44, steps], [20, 60, flap]] }, slides: { sea: .4, flow: 1, room: .5, now: [[4, 12, drip], [8, 22, steps]] }, below: { drum: .5, buzz: .4, now: [[8, 24, creak], [12, 34, door], [9, 26, steps]] },
 stage: { hum: .4, room: .5, now: [[10, 26, steps]] }, big: { wind: .5, room: .6, now: [[12, 30, chime], [7, 18, steps]] },
};
const MAP = [['cabin', /^(cabin|suite)$/], ['galley', /^s_(galley|dining|mess)$/], ['engine', /^s_engine$/], ['casino', /^s_casino$/], ['bridge', /^s_bridge$/], ['deck', /^s_(prom|lido|top|sun|heli|sky|court|gang)$/], ['slides', /^s_(plaza|aqua)$/], ['below', /^s_(hall|brig|lobby)$/], ['big', /^s_(atrium|street|term|dome|ball|theater|chapel|kids|ping)$/], ['kitchen', /^(noodle|breakfast|hotpot|lan|lan2|xcart|cnnoodle|lanekitchen|drumgrill|wonton|cookery|sushi|xdine|xfish|xm(squid|balls|sausage|soup|corn|oden|steak|salt|guabao|cake|chestnut|pancake|panbun|tornado|takoyaki|tteok|eomuk|hotteok|sundae|bungeo|hotdog|dakkochi|egg|xlb|jianbing|lamb|crayfish))$/], ['cafe', /^(cafe|icecream|bakery|fruit|xfruit)$/], ['tea', /^(tea|tea2|teahouse)$/], ['net', /^(netcafe|pcbang|callroom|server|watchroom)$/], ['arcade', /^(claw|arcade|toys)$/], ['laser', /^laser$/], ['clinic', /^(hospital|dentist|clinic|vet)$/], ['garage', /^(moto|hard|lathe|millfloor|shutter|scoot)$/], ['press', /^(printshop|printer|paper)$/], ['cloth', /^(cloth|boutique|tailor|shoes)$/], ['hair', /^(salon|barber)$/], ['wash', /^(laundry|cleaner)$/], ['temple', /^(temple|side|shrine|incense|altar)$/], ['bar', /^(bar|lounge|sky)$/], ['tiles', /^(mahjong|boardgame|xchess)$/], ['gym', /^(gym|boxing|school)$/], ['bowl', /^bowling$/], ['water', /^(aquarium|shrimpery|florist)$/], ['bath', /^(pool|bathhouse)$/], ['cold', /^(coldstore|freight)$/], ['ktv', /^ktv$/], ['ink', /^(tattoo|massage)$/], ['stairs', /^(stair|shutter2)$/], ['lobby', /^(lobby|tower|safe)$/], ['train', /^(station|platform)$/], ['cats', /^catcafe$/], ['stage', /^(cinema|studio|radio|planet|dance)$/], ['big', /^(mall|deck|counting)$/], ['home', /^(door|family|flat|granny|student|goshiwon|guhouse|capsule)$/], ['office', /^(office|credit|dispatch|conv2|lawyer)$/], ['quiet', /^(book|library|study|art|photo|darkroom|tarot|clocks|clock|keys|eye|pawn|paperie|phone|herb|record)$/], ['shop', /^(conv|pharm|betel|grocer)$/]];
/** which kind of room this is, by its key */
export const kindOf = k => /^x/.test(k) && !/^(xchess|xdine|xcart|xfruit|xfish|xm(squid|balls|sausage|soup|corn|oden|steak|salt|guabao|cake|chestnut|pancake|panbun|tornado|takoyaki|tteok|eomuk|hotteok|sundae|bungeo|hotdog|dakkochi|egg|xlb|jianbing|lamb|crayfish))$/.test(k) ? null : MAP.find(([, r]) => r.test(k))?.[0] || 'quiet';
const BED = { hum: [120, 'lowpass', 190, 3, .1, .5], fry: [0, 'highpass', 4700, .4, .022, 1], drum: [0, 'lowpass', 150, 2.2, .2, .4], room: [0, 'bandpass', 420, .7, .035, .5], flow: [0, 'bandpass', 900, .5, .045, .7], buzz: [240, 'bandpass', 480, 5, .035, 1], wind: [0, 'bandpass', 300, 1, .05, .5], sea: [0, 'lowpass', 520, .5, .085, .45] };

export class RoomTone {
  constructor(snd) { this.snd = snd; this.k = null; this.at = []; this.t = 0; }
  bed(k) {
    const S = this.snd, c = S.c, [f, type, at, q, , rate] = BED[k], b = c.createBiquadFilter(), g = c.createGain(); let s; if (f) { s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.value = f; } else { s = c.createBufferSource(); s.buffer = S.nb; s.loop = true; s.playbackRate.value = rate; } b.type = type; b.frequency.value = at; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(S.sfx); s.start(c.currentTime); return { s, b, g, off: 0 };
  }
  /** room: the room you're in, or null. talk: somebody's talking to you. side(x, z): left or right of you */
  step(dt, room, talk, side) {
    const S = this.snd; if (!S.ok || S.c.state !== 'running') return; const k = room ? kindOf(room.key) : null, D = KIND[k], t = S.c.currentTime; this.t += dt; this.beds ||= {};
    if (k !== this.k) { this.k = k; this.at = (D?.now || []).map(([a, b]) => rnd(.3, Math.min(b, a + 3))); } const m = talk ? .45 : 1;
    for (const n in BED) { const v = (D?.[n] || 0) * BED[n][4] * m * (n === 'sea' ? .7 + .3 * Math.sin(this.t * .7) * Math.sin(this.t * .31 + 1) : n === 'drum' ? .8 + .2 * Math.sin(this.t * 4.4) : n === 'fry' ? .75 + .25 * Math.sin(this.t * .8) : 1); let b = this.beds[n]; if (v && !b) b = this.beds[n] = this.bed(n); if (!b) continue; b.g.gain.setTargetAtTime(v, t, .25); if (v) b.off = 0; else if ((b.off += dt) > 6) { b.s.stop(t); b.g.disconnect(); delete this.beds[n]; } }
    if (!D) return; const K = room.built?.keep; D.now.forEach(([a, b, f], i) => { if ((this.at[i] -= dt) > 0) return; const late = Math.max(-.1, this.at[i]); this.at[i] = late + rnd(a, b); if (talk && f !== tick) return; const p = K && Math.random() < .6 ? side(K.x, K.z) : rnd(-.7, .7); f(S, t + .12 + late, S.pn(Math.max(-.85, Math.min(.85, p)), S.sfx)); });
  }
}

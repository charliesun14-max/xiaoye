// What people's bodies do: one short movement for every action, and what they do with themselves when nothing's happening.
// Angles are in radians. d de do: right shoulder, elbow, out to the side. o oe oo: the left arm. b back, n nod, t turn of the head, tw twist, h1 k1 h2 k2 hips and knees. Forward is minus for arms and hips.
import { THREE } from './core.js';
import { hand, dropOf } from './pose.js';

const K = ['d', 'de', 'do', 'b', 'o', 'oe', 'oo', 'n', 'h1', 'k1', 'h2', 'k2', '_', 'tw', 't', 'm'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ez = t => t * t * (3 - 2 * t);
const P = o => { const V = K.map(k => o[k] || 0); V[12] = dropOf(V[8], V[9], V[10], V[11]); V[15] = o.bare ? 0 : 1; return V; };
/** T seconds; f: [[when from 0 to 1, pose]]; loop: goes round until told to stop; prop in the hand (side 0 right, 1 left) from..to; feet: 1 if the legs are needed, so that walking off ends it */
const A = (T, f, o = {}) => ({ T, f: f.map(([t, p]) => [t, P(o.bare ? { ...p, bare: 1 } : p)]), ...o });
const REST = { de: -.15, oe: -.15 }, low = { h1: -1.25, k1: 1.75, h2: -.35, k2: 1.55 }, half = { h1: -.7, k1: 1.15, h2: -.7, k2: 1.15 }, both = (s, e, u, x = {}) => ({ d: s, de: e, do: u, o: s, oe: e, oo: u, ...x });
export const ACTS = {
  // ---- things you do
  pick: A(.95, [[0, REST], [.42, { ...low, b: .75, d: -.75, de: -.15, o: -.2, oe: -.7, n: .15 }], [.55, { ...low, b: .75, d: -.8, de: -.2, o: -.2, oe: -.7, n: .15 }], [1, REST]], { feet: 1 }),
  put: A(1.05, [[0, { d: -.9, de: -1, oe: -.15 }], [.42, { ...low, b: .75, d: -.75, de: -.15, o: -.2, oe: -.7, n: .15 }], [.6, { ...low, b: .75, d: -.7, de: -.1, o: -.2, oe: -.7, n: .15 }], [1, REST]], { feet: 1, prop: 'box', size: .45, to: .5 }),
  give: A(1.3, [[0, REST], [.32, { d: -1.15, de: -.5, b: .1, oe: -.15 }], [.66, { d: -1.2, de: -.4, b: .12, oe: -.15, n: .08 }], [1, REST]], { prop: 'bag', size: .55, off: [0, -.2, .05], from: .1, to: .6 }),
  take: A(1.3, [[0, REST], [.34, { d: -1.15, de: -.45, b: .1, oe: -.15 }], [.6, { d: -1.05, de: -.7, oe: -.15 }], [1, REST]], { prop: 'bag', size: .55, off: [0, -.2, .05], from: .42, to: .9 }),
  pay: A(1.1, [[0, REST], [.25, { d: .1, de: -.9, do: .1, oe: -.15, n: .25 }], [.58, { d: -1.1, de: -.5, b: .08, oe: -.15 }], [1, REST]], { prop: 'letter', size: .3, off: [0, -.05, .05], from: .32, to: .66 }),
  press: A(.75, [[0, REST], [.4, { d: -1.35, de: -.3, oe: -.15 }], [.55, { d: -1.4, de: -.2, b: .05, oe: -.15 }], [1, REST]]),
  stick: A(1.4, [[0, REST], [.3, both(-2.1, -.5, .1, { n: -.2 })], [.5, both(-1.7, -.4, .15, { n: -.1 })], [.7, both(-1.4, -.4, .1)], [1, REST]], { prop: 'poster', size: .5, off: [.1, -.35, .06], to: .72 }),
  pet: A(2.2, [[0, REST], [.2, { ...low, b: .7, d: -.7, de: -.2, o: -.3, oe: -1.1, n: .1 }], [.38, { ...low, b: .74, d: -.95, de: -.15, o: -.3, oe: -1.1, n: .1 }], [.54, { ...low, b: .7, d: -.65, de: -.25, o: -.3, oe: -1.1, n: .15 }], [.72, { ...low, b: .74, d: -.95, de: -.15, o: -.3, oe: -1.1, n: .1 }], [1, REST]], { feet: 1 }),
  drink: A(2.8, [[0, REST], [.2, { d: -.75, de: -1.5, do: -.1, oe: -.15 }], [.38, { d: -1.15, de: -2.05, do: -.4, n: -.2, oe: -.15 }], [.62, { d: -1.25, de: -2.05, do: -.4, n: -.28, oe: -.15 }], [.8, { d: -.75, de: -1.5, do: -.1, oe: -.15 }], [1, REST]], { prop: 'jar', size: .42, off: [0, -.05, .04], from: .08, to: .92 }),
  eat: A(3.6, [[0, REST], [.14, { o: -.7, oe: -1.45, oo: -.25, d: -.6, de: -1.6, do: -.2, n: .25 }], [.3, { o: -.8, oe: -1.6, oo: -.25, d: -1.05, de: -2.1, do: -.42, n: .12 }], [.44, { o: -.7, oe: -1.45, oo: -.25, d: -.6, de: -1.5, do: -.2, n: .28 }], [.6, { o: -.8, oe: -1.6, oo: -.25, d: -1.05, de: -2.1, do: -.42, n: .12 }], [.74, { o: -.7, oe: -1.45, oo: -.25, d: -.6, de: -1.5, do: -.2, n: .28 }], [.88, { o: -.8, oe: -1.6, oo: -.25, d: -1.05, de: -2.1, do: -.42, n: .12 }], [1, REST]], { prop: 'bowl', side: 1, size: .5, off: [-.03, 0, .05], from: .06, to: .95 }),
  pray: A(3.4, [[0, REST], [.18, both(-.62, -1.8, -.42)], [.36, both(-.7, -1.8, -.42, { b: .4, n: .3 })], [.52, both(-.62, -1.8, -.42, { n: .15 })], [.7, both(-.7, -1.8, -.42, { b: .4, n: .3 })], [.86, both(-.62, -1.8, -.42)], [1, REST]]),
  light: A(2, [[0, REST], [.3, { d: -1.7, de: -.4, o: -1.1, oe: -1.4, oo: -.2, n: -.15 }], [.62, { d: -1.75, de: -.35, o: -1.15, oe: -1.4, oo: -.2, n: -.15 }], [1, REST]], { prop: 'lamp', size: .45, off: [0, .02, .04], to: .62 }),
  bow: A(1.5, [[0, REST], [.4, { d: .1, de: -.2, o: .1, oe: -.2, b: .5, n: .25 }], [.58, { d: .1, de: -.2, o: .1, oe: -.2, b: .5, n: .25 }], [1, REST]]),
  wear: A(1.7, [[0, REST], [.28, { d: -.4, de: -1.9, do: .9, o: .5, oe: -.4, oo: .4, tw: .25 }], [.55, { o: -.4, oe: -1.9, oo: .9, d: .5, de: -.4, do: .4, tw: -.25 }], [.78, both(-.65, -1.6, -.15, { n: .3 })], [1, REST]]),
  stretch: A(2.6, [[0, REST], [.4, both(-2.8, -.5, .1, { b: -.15, n: -.3 })], [.62, both(-2.85, -.4, .15, { b: -.18, n: -.35 })], [1, REST]]),
  wash: A(2.4, [[0, REST], ...[.2, .4, .6, .8].map((t, i) => [t, both(-.8 - (i % 2) * .12, -1.35 + (i % 2) * .25, -.32, { b: .28, n: .3 })]), [1, REST]]),
  cheer: A(2, [[0, REST], [.2, both(-2.7, -.5, .2, { n: -.15 })], [.35, both(-2.2, -1.1, .3)], [.5, both(-2.8, -.4, .2, { n: -.2 })], [.65, both(-2.2, -1.1, .3)], [.8, both(-2.7, -.5, .2)], [1, REST]]),
  wave: A(1.7, [[0, REST], [.2, { d: -2.5, de: -.5, do: .25, oe: -.15 }], [.36, { d: -2.5, de: -.4, do: .62, oe: -.15 }], [.52, { d: -2.5, de: -.5, do: .15, oe: -.15 }], [.68, { d: -2.5, de: -.4, do: .62, oe: -.15 }], [1, REST]]),
  call: A(2.2, [[0, REST], [.22, { d: -.95, de: -2.35, do: .35, oe: -.15, n: .05, t: -.1 }], [.78, { d: -.98, de: -2.35, do: .38, oe: -.15, n: .1, t: -.12 }], [1, REST]], { prop: 'phone', size: .5, off: [-.02, -.12, .02], from: .12, to: .88 }),
  text: A(2.6, [[0, REST], [.2, { d: -.6, de: -1.55, do: -.12, o: -.45, oe: -1.5, oo: -.3, n: .42 }], [.82, { d: -.62, de: -1.5, do: -.12, o: -.45, oe: -1.55, oo: -.3, n: .45 }], [1, REST]], { prop: 'phone', size: .5, off: [0, -.13, .05], from: .1, to: .9 }),
  phone: A(4, [[0, { d: -.5, de: -1.42, do: -.16, o: -.1, oe: -.25, n: .34 }], [.4, { d: -.52, de: -1.38, do: -.17, o: -.1, oe: -.28, n: .38, t: .04 }], [.7, { d: -.48, de: -1.44, do: -.15, o: -.12, oe: -.25, n: .36, t: -.04 }], [1, { d: -.5, de: -1.42, do: -.16, o: -.1, oe: -.25, n: .34 }]], { loop: 1, prop: 'phone', size: .5, off: [0, -.13, .05], from: 0, to: 1.01 }),
  look: A(2.6, [[0, REST], [.25, { ...REST, t: .6, tw: .15 }], [.45, { ...REST, t: .55, tw: .15 }], [.7, { ...REST, t: -.6, tw: -.15 }], [.85, { ...REST, t: -.55, tw: -.12 }], [1, REST]]),
  read: A(3, [[0, REST], [.2, { d: -1.6, de: -.5, oe: -.15, n: -.15 }], [.45, { d: -1.35, de: -.4, do: .2, oe: -.15, n: -.05 }], [.7, { d: -1.5, de: -.45, do: -.1, oe: -.15, n: -.1 }], [1, REST]]),
  throw: A(1, [[0, REST], [.35, { d: -1.7, de: -1.9, do: .25, o: -.5, oe: -.4, tw: -.25 }], [.52, { d: -1.75, de: -.15, o: -.1, oe: -.4, tw: .2, b: .1 }], [1, REST]]),
  hoop: A(1.1, [[0, both(-1, -1.7, -.2)], [.3, both(-1.7, -1.7, -.15, { h1: -.35, k1: .7, h2: -.35, k2: .7 })], [.5, both(-2.6, -.2, -.05, { n: -.25 })], [.7, both(-2.6, -.1, -.05, { n: -.25 })], [1, both(-1, -1.7, -.2)]], { loop: 1 }),
  bowl: A(1.6, [[0, { d: -.8, de: -1.2, o: -.7, oe: -1.2 }], [.35, { d: .95, de: -.1, b: .35, o: -.6, oe: -.4, oo: .5, h1: -.5, k1: .8, h2: .1, k2: .4 }], [.55, { d: -1.5, de: -.1, b: .45, o: .2, oe: -.3, oo: .7, h1: -.9, k1: 1.2, h2: .35, k2: .5 }], [.75, { d: -1.7, de: -.3, b: .2, o: .1, oe: -.3, oo: .3 }], [1, { d: -.8, de: -1.2, o: -.7, oe: -1.2 }]], { loop: 1, feet: 1 }),
  sing: A(3.4, [[0, { d: -1.05, de: -2, do: -.36, o: -.2, oe: -.6 }], [.3, { d: -1.1, de: -2, do: -.36, o: -1.2, oe: -.6, oo: .5, n: -.12, tw: .1 }], [.6, { d: -1.05, de: -2, do: -.36, o: -.5, oe: -1.2, oo: .1, n: .12, b: .08 }], [1, { d: -1.05, de: -2, do: -.36, o: -.2, oe: -.6 }]], { loop: 1, prop: 'mic', size: 1 }),
  dance: A(1.9, [[0, { d: -1.1, de: -1.4, do: .3, o: -.4, oe: -1.3, oo: .3, tw: .22, h1: -.2, k1: .4 }], [.25, { ...both(-.8, -1.5, .4), h1: -.15, k1: .3, h2: -.15, k2: .3 }], [.5, { o: -1.1, oe: -1.4, oo: .3, d: -.4, de: -1.3, do: .3, tw: -.22, h2: -.2, k2: .4 }], [.75, { ...both(-.8, -1.5, .4), h1: -.15, k1: .3, h2: -.15, k2: .3 }], [1, { d: -1.1, de: -1.4, do: .3, o: -.4, oe: -1.3, oo: .3, tw: .22, h1: -.2, k1: .4 }]], { loop: 1, feet: 1 }),
  fish: A(4.2, [[0, { d: -.95, de: -.8, o: -.8, oe: -1.1, oo: -.25 }], [.6, { d: -1, de: -.75, o: -.82, oe: -1.05, oo: -.25, n: .12 }], [.7, { d: -1.7, de: -.7, o: -1.1, oe: -1.1, oo: -.25, b: -.12 }], [.82, { d: -1.1, de: -.5, o: -.9, oe: -.9, oo: -.25, b: .1 }], [1, { d: -.95, de: -.8, o: -.8, oe: -1.1, oo: -.25 }]], { loop: 1 }),
  use: A(1.5, [[0, { ...both(-.9, -.85, -.1), n: .2 }], [.3, { d: -1, de: -.7, do: -.05, o: -.9, oe: -.85, oo: -.1, n: .22, b: .05 }], [.6, { d: -.85, de: -.9, do: -.12, o: -1, oe: -.7, oo: -.05, n: .18, b: .05 }], [1, { ...both(-.9, -.85, -.1), n: .2 }]], { loop: 1 }),
  photo: A(2, [[0, both(-1.2, -1.65, -.42)], [.5, both(-1.22, -1.65, -.42, { b: .04 })], [1, both(-1.2, -1.65, -.42)]], { loop: 1, prop: 'phone', size: .55, off: [.15, -.12, .08] }),
  still: A(5, [[0, { d: -.32, de: -.75, do: -.36, o: -.32, oe: -.75, oo: -.36, n: .28 }], [.5, { d: -.33, de: -.78, do: -.36, o: -.33, oe: -.78, oo: -.36, n: .34 }], [1, { d: -.32, de: -.75, do: -.36, o: -.32, oe: -.75, oo: -.36, n: .28 }]], { loop: 1 }),
  carry: A(2, [[0, { oe: -1.45, o: -.35, oo: -.05, d: -.1, de: -.2 }], [1, { oe: -1.45, o: -.35, oo: -.05, d: -.1, de: -.2 }]], { loop: 1, prop: 'bag', side: 1, size: .6, off: [0, -.16, .04], over: 'arms' }),
  umb: A(3, [[0, { d: -.75, de: -1.75, do: -.12, oe: -.2 }], [.5, { d: -.78, de: -1.72, do: -.1, oe: -.25 }], [1, { d: -.75, de: -1.75, do: -.12, oe: -.2 }]], { loop: 1 }),
  hold: A(2, [[0, both(-.55, -1.25, -.12)], [1, both(-.55, -1.25, -.12)]], { loop: 1, prop: 'box', size: .75, off: [.16, -.16, .1] }),
  // ---- on and off the scooter
  ride: A(1, [[0, both(-1.05, -.25, .08, { h1: -1.45, k1: 1.35, h2: -1.45, k2: 1.35, b: .1 })], [1, both(-1.05, -.25, .08, { h1: -1.45, k1: 1.35, h2: -1.45, k2: 1.35, b: .1 })]], { loop: 1 }),
  drive: A(2.2, [[0, both(-1.3, -.42, .02, { h1: -1.5, k1: .32, h2: -1.42, k2: .5, b: -.02 })], [.5, both(-1.32, -.4, .03, { h1: -1.5, k1: .32, h2: -1.42, k2: .46, b: -.02, n: .02 })], [1, both(-1.3, -.42, .02, { h1: -1.5, k1: .32, h2: -1.42, k2: .5, b: -.02 })]], { loop: 1 }),
  seat: A(3, [[0, both(-.42, -.75, -.1, { h1: -1.5, k1: .5, h2: -1.45, k2: .6, b: -.03 })], [.5, both(-.42, -.78, -.1, { h1: -1.5, k1: .5, h2: -1.45, k2: .6, b: -.03, t: .25 })], [1, both(-.42, -.75, -.1, { h1: -1.5, k1: .5, h2: -1.45, k2: .6, b: -.03 })]], { loop: 1 }),
  slump: A(3, [[0, both(-.35, -.3, .12, { h1: -1.5, k1: .5, h2: -1.45, k2: .6, b: .62, n: .5, t: .18 })], [1, both(-.35, -.3, .12, { h1: -1.5, k1: .5, h2: -1.45, k2: .6, b: .62, n: .5, t: .18 })]], { loop: 1, war: 1 }),
  wheelgun: A(1, [[0, { d: -1.5, de: -.05, do: .5, o: -1.3, oe: -.42, oo: .02, tw: -.25, h1: -1.5, k1: .32, h2: -1.42, k2: .5 }], [1, { d: -1.5, de: -.05, do: .5, o: -1.3, oe: -.42, oo: .02, tw: -.25, h1: -1.5, k1: .32, h2: -1.42, k2: .5 }]], { loop: 1 }),
  guncar: A(1, [[0, { d: -1.5, de: -.05, do: .5, o: -.5, oe: -1, tw: -.5, h1: -1.5, k1: .5, h2: -1.45, k2: .6 }], [1, { d: -1.5, de: -.05, do: .5, o: -.5, oe: -1, tw: -.5, h1: -1.5, k1: .5, h2: -1.45, k2: .6 }]], { loop: 1 }),
  swing: A(1, [[0, { d: -.8, de: -.3, o: -.8, oe: -.3, oo: .3, b: .3, h1: -.4, k1: .5, h2: .3, k2: 1.2, tw: .2 }], [1, { d: -.8, de: -.3, o: -.8, oe: -.3, oo: .3, b: .3, h1: -.4, k1: .5, h2: .3, k2: 1.2, tw: .2 }]], { loop: 1 }),
  // ---- talking
  say1: A(1.5, [[0, REST], [.25, { d: -.55, de: -1.25, do: .12, oe: -.2 }], [.45, { d: -.7, de: -.95, do: .2, oe: -.2, n: .1 }], [.65, { d: -.55, de: -1.25, do: .1, oe: -.2 }], [1, REST]]),
  say2: A(1.8, [[0, REST], [.25, both(-.45, -1.15, .1)], [.5, both(-.55, -.9, .38, { n: .06 })], [.72, both(-.45, -1.15, .12)], [1, REST]]),
  say3: A(1.7, [[0, REST], [.3, { o: -.6, oe: -1.3, oo: .1, de: -.2, tw: .08 }], [.5, { o: -.75, oe: -.9, oo: .28, de: -.2, tw: .1, n: .08 }], [.7, { o: -.55, oe: -1.3, oo: .1, de: -.2 }], [1, REST]]),
  ask: A(1.6, [[0, REST], [.35, { d: -.55, de: -.95, do: .4, oe: -.2, n: -.08, t: .1 }], [.7, { d: -.58, de: -.9, do: .45, oe: -.2, n: -.1, t: .1 }], [1, REST]]),
  no: A(1.3, [[0, REST], [.18, { ...REST, t: .32 }], [.4, { ...REST, t: -.32 }], [.62, { ...REST, t: .26 }], [.82, { ...REST, t: -.16 }], [1, REST]]),
  yes: A(1.1, [[0, REST], [.22, { ...REST, n: .3 }], [.42, { ...REST, n: .02 }], [.64, { ...REST, n: .24 }], [1, REST]]),
  down: A(2.6, [[0, REST], [.25, { ...REST, n: .24, b: .06 }], [.75, { ...REST, n: .24, t: .12, b: .07 }], [1, REST]]),
  heart: A(1.9, [[0, REST], [.3, { d: -.3, de: -1.75, do: -.6, oe: -.2, n: .1 }], [.7, { d: -.32, de: -1.75, do: -.62, oe: -.2, n: .14 }], [1, REST]]),
  point: A(1.6, [[0, REST], [.28, { d: -1.5, de: -.08, do: .35, oe: -.2, t: -.35 }], [.66, { d: -1.52, de: -.05, do: .38, oe: -.2, t: -.35 }], [1, REST]]),
  shrug: A(1.4, [[0, REST], [.35, both(-.35, -1.35, .55, { n: .05, t: .12 })], [.62, both(-.35, -1.35, .58, { n: .05, t: .12 })], [1, REST]]),
  // ---- waiting
  fold: A(6, [[0, { d: -.3, de: -1.35, do: -.8, o: -.42, oe: -1.3, oo: -.72 }], [.4, { d: -.3, de: -1.35, do: -.8, o: -.42, oe: -1.3, oo: -.72, t: .25 }], [.7, { d: -.3, de: -1.35, do: -.8, o: -.42, oe: -1.3, oo: -.72, t: -.2 }], [1, { d: -.3, de: -1.35, do: -.8, o: -.42, oe: -1.3, oo: -.72 }]], { loop: 1 }),
  // how somebody stands between two lines: looking at you
  tfold: A(5, [[0, { d: -.3, de: -1.35, do: -.8, o: -.42, oe: -1.3, oo: -.72 }], [.5, { d: -.32, de: -1.38, do: -.8, o: -.44, oe: -1.33, oo: -.72, n: .03, tw: .03 }], [1, { d: -.3, de: -1.35, do: -.8, o: -.42, oe: -1.3, oo: -.72 }]], { loop: 1, feet: 1 }),
  thips: A(5, [[0, { ...REST, d: .35, de: -1.5, do: .62 }], [.5, { ...REST, d: .35, de: -1.5, do: .64, tw: .05, oe: -.16 }], [1, { ...REST, d: .35, de: -1.5, do: .62 }]], { loop: 1, feet: 1 }),
  thold: A(5, [[0, { d: -.32, de: -.75, do: -.36, o: -.32, oe: -.75, oo: -.36 }], [.5, { d: -.34, de: -.79, do: -.36, o: -.34, oe: -.79, oo: -.36, n: .03 }], [1, { d: -.32, de: -.75, do: -.36, o: -.32, oe: -.75, oo: -.36 }]], { loop: 1, feet: 1 }),
  hips: A(5, [[0, both(.35, -1.5, .62)], [.5, both(.35, -1.5, .62, { t: .3 })], [1, both(.35, -1.5, .62)]], { loop: 1 }),
  shift: A(4.4, [[0, REST], [.3, { d: .06, de: -.3, do: .06, o: -.08, oe: -.35, tw: .1, h1: -.06, k1: .14, t: .12 }], [.7, { d: -.08, de: -.35, o: .06, oe: -.3, oo: .06, tw: -.1, h2: -.06, k2: .14, t: -.15 }], [1, REST]]),
  neck: A(2.6, [[0, REST], [.25, { d: -2, de: -2.15, do: .35, oe: -.15, n: .22 }], [.45, { d: -2.05, de: -2.05, do: .42, oe: -.15, n: .28, t: .15 }], [.65, { d: -2, de: -2.15, do: .35, oe: -.15, n: .22, t: -.1 }], [1, REST]]),
  smoke: A(4.6, [[0, { d: -.3, de: -.9, do: .1, oe: -.2 }], [.25, { d: -1.05, de: -2.05, do: -.1, oe: -.2 }], [.4, { d: -1.05, de: -2.05, do: -.1, oe: -.2, n: -.05 }], [.6, { d: -.3, de: -.9, do: .15, oe: -.2, n: -.18 }], [1, { d: -.3, de: -.9, do: .1, oe: -.2 }]], { loop: 1 }),
  cold: A(2.2, [[0, both(-.4, -1.75, -.72, { b: .12, n: .15 })], [.5, both(-.45, -1.65, -.68, { b: .14, n: .18 })], [1, both(-.4, -1.75, -.72, { b: .12, n: .15 })]], { loop: 1 }),
  sob: A(3, [[0, both(-1.25, -2.2, -.52, { b: .25, n: .4 })], [.3, both(-1.28, -2.2, -.52, { b: .3, n: .45 })], [.5, both(-1.25, -2.2, -.52, { b: .25, n: .4 })], [.7, both(-1.28, -2.2, -.52, { b: .31, n: .45 })], [1, both(-1.25, -2.2, -.52, { b: .25, n: .4 })]], { loop: 1 }),
  // ---- in a fight. war: goes on while the fight decides about the arms and legs. bare: only the back and head, the arms stay as they are
  reload: A(1.2, [[0, { d: -1.4, de: -.1, o: -1.1, oe: -.6 }], [.16, { d: -1.05, de: -.75, do: -.12, o: -.9, oe: -1.1, oo: -.3, n: .3 }], [.36, { d: -1.05, de: -.75, do: -.12, o: .25, oe: -.7, oo: .15, n: .32, tw: -.1 }], [.62, { d: -1, de: -.8, do: -.15, o: -.85, oe: -1.05, oo: -.42, n: .34 }], [.72, { d: -1.12, de: -.72, do: -.15, o: -1, oe: -1.05, oo: -.42, n: .3 }], [.86, { d: -1.15, de: -.6, do: -.1, o: -1.3, oe: -.8, oo: -.4, n: .1 }], [1, { d: -1.45, de: -.05, o: -1.12, oe: -.3 }]], { war: 1, prop: 'clip', side: 1, size: 1, off: [0, .02, .03], from: .36, to: .7 }),
  shells: A(1.8, [[0, { d: -1.3, de: -.3, o: -1.1, oe: -.6 }], [.14, { d: -.75, de: -.95, do: -.1, o: .1, oe: -.8, n: .35 }], [.28, { d: -.75, de: -.95, do: -.1, o: -.7, oe: -1, oo: -.42, n: .38 }], [.42, { d: -.75, de: -.95, do: -.1, o: .1, oe: -.8, n: .35 }], [.56, { d: -.75, de: -.95, do: -.1, o: -.7, oe: -1, oo: -.42, n: .38 }], [.72, { d: -1.1, de: -.5, o: -1.25, oe: -.5, oo: -.3, n: .1 }], [.8, { d: -1.1, de: -.5, o: -1.05, oe: -1, oo: -.3, n: .05 }], [.88, { d: -1.2, de: -.4, o: -1.3, oe: -.4, oo: -.3 }], [1, { d: -1.45, de: -.05, o: -1.12, oe: -.3 }]], { war: 1 }),
  draw: A(.45, [[0, { d: .35, de: -.9, do: .12, oe: -.3, tw: -.15 }], [.35, { d: .3, de: -1, do: .12, oe: -.4, tw: -.18, n: .1 }], [1, { d: -1.45, de: -.05, o: -1.12, oe: -.3 }]], { war: 1 }),
  lob: A(.75, [[0, { d: -.6, de: -1.2, o: -.6, oe: -1 }], [.45, { o: -1.9, oe: -1.9, oo: .35, d: -.9, de: -.4, tw: .45, b: -.12 }], [.7, { o: -1.95, oe: -.2, oo: .1, d: .2, de: -.6, tw: -.3, b: .25 }], [1, { o: -.5, oe: -.3, d: -.2, de: -.6, tw: -.35, b: .3 }]], { war: 1, prop: 'jar', side: 1, size: .5, off: [0, -.04, .04], to: .68 }),
  // both hands on it: a short one out in front, a long one with the left hand under the barrel
  grip: A(2.4, [0, .5, 1].map((t, i) => [t, { d: -1.44 + (i % 2) * .02, de: -.12, do: -.2, o: -1.4 + (i % 2) * .02, oe: -.2, oo: -.215, n: .05, b: .05 }]), { loop: 1, war: 1 }),
  gripl: A(2.4, [0, .5, 1].map((t, i) => [t, { d: -.04 + (i % 2) * .02, de: -1.88, do: -.37, o: -.93 + (i % 2) * .02, oe: -.79, oo: -.34, n: .1, b: .07, tw: -.22 }]), { loop: 1, war: 1 }),
  gunride: A(1, [[0, { d: -1.5, de: -.05, o: -1.05, oe: -.25, oo: .08, h1: -1.45, k1: 1.35, h2: -1.45, k2: 1.35, b: .06 }], [1, { d: -1.5, de: -.05, o: -1.05, oe: -.25, oo: .08, h1: -1.45, k1: 1.35, h2: -1.45, k2: 1.35, b: .06 }]], { loop: 1 }),
  tumble: A(.7, [[0, both(-1.2, -1, .8, { h1: -1.3, k1: 1.7, h2: -.6, k2: 1.3, b: .5, n: .4 })], [.5, both(-2, -.6, 1, { h1: -.5, k1: 1.2, h2: -1.2, k2: 1.6, b: .3, n: .2 })], [1, both(-1.2, -1, .8, { h1: -1.3, k1: 1.7, h2: -.6, k2: 1.3, b: .5, n: .4 })]], { loop: 1 }),
  // something in the hand: held ready, drawn back, brought down, and a knife from below
  club: A(1.8, [0, .5, 1].map((t, i) => [t, { d: -.95 + (i % 2) * .05, de: -1.75, do: .22, o: -.75, oe: -1.5, oo: -.15, b: .1, tw: .14 }]), { loop: 1, war: 1 }),
  blade: A(1.6, [0, .5, 1].map((t, i) => [t, { d: -.3 + (i % 2) * .06, de: -1.3, do: .12, o: -1, oe: -1.15, oo: -.05, b: .16, tw: .22 }]), { loop: 1, war: 1 }),
  cock: A(.7, [[0, { d: -.95, de: -1.75, do: .22, o: -.75, oe: -1.5, oo: -.15, b: .1, tw: .14 }], [.7, { d: -2.5, de: -1.5, do: .4, o: -.9, oe: -1.1, oo: .1, b: -.12, tw: .5 }], [1, { d: -2.6, de: -1.55, do: .42, o: -.9, oe: -1.1, oo: .1, b: -.14, tw: .55 }]], { war: 1 }),
  swat: A(.42, [[0, { d: -2.6, de: -1.4, do: .4, o: -.8, oe: -1.1, tw: .5, b: -.1 }], [.4, { d: -1.15, de: -.2, do: -.25, o: -.3, oe: -1.2, tw: -.45, b: .34 }], [.65, { d: -.55, de: -.35, do: -.4, o: -.3, oe: -1.2, tw: -.55, b: .36 }], [1, { d: -.95, de: -1.6, do: .15, o: -.75, oe: -1.5, oo: -.15, b: .1 }]], { war: 1 }),
  dirk: A(.5, [[0, { d: -.3, de: -1.3, do: .12, o: -1, oe: -1.15, oo: -.05, b: .16, tw: .22 }], [1, { d: .5, de: -1.7, do: .2, o: -1.1, oe: -.7, oo: .05, b: .2, tw: .5 }]], { war: 1 }),
  stab: A(.36, [[0, { d: .4, de: -1.6, do: .2, o: -1, oe: -.8, b: .2, tw: .45 }], [.42, { d: -1.2, de: -.08, do: -.12, o: -.5, oe: -1.4, b: .32, tw: -.4 }], [1, { d: -.3, de: -1.3, do: .12, o: -1, oe: -1.15, oo: -.05, b: .16, tw: .22 }]], { war: 1 }),
  struck: A(.42, [[0, {}], [.22, { tw: .5, b: -.24, n: -.3 }], [.5, { tw: .3, b: .22, n: .3 }], [1, {}]], { war: 1, bare: 1 }),
  // knocked, jumping clear, seeing it come, thrown, thrown forward in a seat, and a fist shaken at you
  leap: A(.42, [[0, both(-.6, -1.1, .5, { h1: -.5, k1: .9, h2: .1, k2: .8, b: .25 })], [.45, both(-1.5, -.7, 1.05, { h1: -1, k1: 1.1, h2: .55, k2: .5, b: .4, n: -.2 })], [1, both(-.7, -.9, .6, { h1: -.5, k1: .9, h2: -.1, k2: .6, b: .35 })]], { war: 1 }),
  // ---- off the ground
  jump: A(.72, [[0, both(-.3, -.9, .15, { h1: -.5, k1: .9, h2: -.3, k2: .8, b: .3 })], [.22, { d: -1.5, de: -1, do: .3, o: .3, oe: -1, oo: .3, h1: -1.15, k1: 1.25, h2: .25, k2: .7, b: .1 }], [.6, { d: -1.1, de: -.8, do: .5, o: -.2, oe: -.9, oo: .5, h1: -1, k1: .9, h2: .05, k2: .9, b: .12 }], [1, both(-.4, -.7, .4, { h1: -.5, k1: .55, h2: -.15, k2: .4, b: .18 })]], { war: 1 }),
  hopup: A(.72, [[0, both(.3, -.5, .1, { h1: -.7, k1: 1.2, h2: -.7, k2: 1.2, b: .3 })], [.24, both(-1.6, -.7, .25, { h1: .05, k1: .25, h2: .05, k2: .3, n: -.15 })], [.6, both(-.9, -.6, .5, { h1: -.35, k1: .7, h2: -.3, k2: .65 })], [1, both(-.4, -.5, .35, { h1: -.35, k1: .6, h2: -.3, k2: .55, b: .12 })]], { war: 1 }),
  landed: A(.34, [[0, both(-.35, -.7, .4, { h1: -.75, k1: 1.25, h2: -.55, k2: 1.05, b: .3 })], [1, REST]], { feet: 1 }),
  vault: A(.6, [[0, both(-.7, -.6, .2, { h1: -.7, k1: 1.1, h2: -.1, k2: .7, b: .4 })], [.38, { d: -.55, de: -.05, do: .3, o: -1, oe: -.8, oo: .75, h1: -1.75, k1: 1.5, h2: -1.35, k2: 1.65, b: .55, tw: .38, n: -.2 }], [.66, { d: -.1, de: -.1, do: .45, o: -1.1, oe: -.7, oo: .7, h1: -1.5, k1: .9, h2: -1.2, k2: 1.3, b: .3, tw: .3 }], [1, both(-.5, -.7, .35, { h1: -.8, k1: .8, h2: -.25, k2: .5, b: .22 })]], { war: 1 }),
  slide: A(.7, [[0, both(-.7, -.6, .2, { h1: -.8, k1: 1.1, h2: -.1, k2: .7, b: .35 })], [.34, { d: .55, de: -.35, do: .4, o: -.6, oe: -.6, oo: .8, h1: -1.55, k1: .35, h2: -1.35, k2: .95, b: -.22, tw: .3, n: .15 }], [.7, { d: .6, de: -.3, do: .35, o: -.7, oe: -.5, oo: .7, h1: -1.5, k1: .3, h2: -1.4, k2: .8, b: -.16, tw: .2, n: .15 }], [1, both(-.4, -.7, .35, { h1: -.85, k1: .9, h2: -.3, k2: .6, b: .22 })]], { war: 1 }),
  /** lying on the wind with your arms out, and hanging under a parachute */
  glide: A(1.1, [[0, both(-.12, -.1, 1.34, { n: -.62, h1: .12, k1: .22, h2: .1, k2: .26 })], [.5, both(-.18, -.14, 1.28, { n: -.58, h1: .16, k1: .3, h2: .06, k2: .2 })], [1, both(-.12, -.1, 1.34, { n: -.62, h1: .12, k1: .22, h2: .1, k2: .26 })]], { loop: 1, war: 1 }),
  /** in the water: lying down to swim, hurrying, upright and keeping your chin out, and going in head first */
  breast: A(1.35, [[0, both(-2.95, -.1, .08, { n: -.75, h1: .15, k1: .15, h2: .15, k2: .15 })], [.35, both(-2.3, -.25, 1.15, { n: -.85, h1: .08, k1: .5, h2: .08, k2: .5 })], [.55, both(-1.2, -1.9, .5, { n: -1, h1: -.85, k1: 1.9, h2: -.85, k2: 1.9 })], [.76, both(-2.4, -1, .15, { n: -.6, h1: -.2, k1: .4, h2: -.2, k2: .4 })], [1, both(-2.95, -.1, .08, { n: -.75, h1: .15, k1: .15, h2: .15, k2: .15 })]], { loop: 1, war: 1 }),
  crawl: A(1, [[0, { d: -2.95, de: -.1, do: .1, o: -.35, oe: -.3, oo: .15, tw: .22, n: -.6, h1: .3, k1: .1, h2: -.12, k2: .35 }], [.17, { d: -2.4, de: -.2, do: .1, o: -.9, oe: -1.5, oo: .8, tw: .08, n: -.6, h1: -.12, k1: .35, h2: .3, k2: .1 }], [.34, { d: -1.4, de: -.4, do: .12, o: -2.1, oe: -1, oo: .5, tw: -.1, n: -.6, h1: .3, k1: .1, h2: -.12, k2: .35 }], [.5, { d: -.35, de: -.3, do: .15, o: -2.95, oe: -.1, oo: .1, tw: -.22, n: -.6, h1: -.12, k1: .35, h2: .3, k2: .1 }], [.67, { d: -.9, de: -1.5, do: .8, o: -2.4, oe: -.2, oo: .1, tw: -.08, n: -.6, h1: .3, k1: .1, h2: -.12, k2: .35 }], [.84, { d: -2.1, de: -1, do: .5, o: -1.4, oe: -.4, oo: .12, tw: .1, n: -.6, h1: -.12, k1: .35, h2: .3, k2: .1 }], [1, { d: -2.95, de: -.1, do: .1, o: -.35, oe: -.3, oo: .15, tw: .22, n: -.6, h1: .3, k1: .1, h2: -.12, k2: .35 }]], { loop: 1, war: 1 }),
  tread: A(2, [[0, both(-.95, -.7, .75, { h1: -.75, k1: 1.1, h2: -.1, k2: .5, n: -.08 })], [.5, both(-1.1, -.45, 1.2, { h1: -.1, k1: .5, h2: -.75, k2: 1.1, n: -.08 })], [1, both(-.95, -.7, .75, { h1: -.75, k1: 1.1, h2: -.1, k2: .5, n: -.08 })]], { loop: 1, war: 1 }),
  plunge: A(1, [[0, both(-.5, -.5, .2, { h1: -.6, k1: 1.1, h2: -.6, k2: 1.1, b: .25 })], [.24, both(-2.8, -.15, .06, { h1: -.1, k1: .2, h2: -.05, k2: .15, n: .2 })], [1, both(-2.95, -.05, .04, { h1: .1, k1: .05, h2: .12, k2: .05, n: .25 })]], { war: 1 }),
  /** up a wall: reach, pull, a knee over the top */
  clamber: A(1.15, [[0, both(-2.2, -.6, .1, { h1: -.2, k1: .4, h2: -.2, k2: .4 })], [.2, both(-2.95, -.15, .12, { n: -.4, h1: .1, k1: .5, h2: -.35, k2: .8 })], [.45, both(-2.1, -1.5, .3, { n: -.2, b: .1, h1: -.9, k1: 1.5, h2: .1, k2: .7 })], [.68, both(-.5, -.5, .35, { b: .55, h1: -1.5, k1: 1.7, h2: .2, k2: .5 })], [.85, both(-.5, -.6, .2, { b: .45, h1: -1, k1: 1.2, h2: -.5, k2: 1 })], [1, both(-.1, -.2, .1)]], { war: 1 }),
  toggles: A(3.2, [[0, both(-2.75, -.45, .24, { n: .1, h1: -.42, k1: .62, h2: -.3, k2: .5 })], [.5, both(-2.7, -.52, .28, { n: .06, h1: -.34, k1: .66, h2: -.4, k2: .44 })], [1, both(-2.75, -.45, .24, { n: .1, h1: -.42, k1: .62, h2: -.3, k2: .5 })]], { loop: 1, war: 1 }),
  /** hands up in front of the face, an arm caught on its way in, a step aside, two hands on a collar, and what happens next */
  block: A(.4, [[0, both(-1.35, -2.0, -.15, { b: .12, n: .2, h1: -.2, k1: .35 })], [.3, both(-1.5, -2.15, -.22, { b: .2, n: .28, h1: -.25, k1: .5, k2: .4 })], [1, both(-1.2, -1.9, -.1, { b: .1, n: .12, h1: -.2, k1: .35 })]], { war: 1 }),
  parry: A(.42, [[0, both(-1.3, -1.9, -.1, { b: .1 })], [.25, { o: -1.75, oe: -.75, oo: .3, d: -.9, de: -2.1, do: .1, tw: .5, b: .05 }], [.7, { o: -1.35, oe: -.5, oo: .45, d: -1, de: -2.1, do: .2, tw: .35, b: .12 }], [1, both(-1.2, -1.8, -.1)]], { war: 1 }),
  weave: A(.38, [[0, both(-1.1, -1.9, -.1)], [.45, both(-1.2, -2.1, -.15, { b: .55, n: -.1, h1: -.85, k1: 1.25, h2: -.35, k2: 1.1, tw: .3 })], [1, both(-1.1, -1.8, -.1, { b: .1 })]], { war: 1 }),
  grab: A(.5, [[0, both(-1.2, -1.4, 0)], [.3, both(-1.5, -.35, .05, { b: .3, h1: -.35, k1: .5 })], [1, both(-1.35, -.95, -.05, { b: .05, tw: -.35, k1: .35 })]], { war: 1 }),
  hurl: A(.55, [[0, both(-1.35, -.95, -.05, { b: -.05, tw: -.5 })], [.4, both(-1.75, -.15, .15, { b: .5, tw: .45, h1: -.55, k1: .6 })], [1, both(-.7, -.7, .1, { b: .15 })]], { war: 1 }),
  pulled: A(.5, [[0, both(-.6, -1, .3, { b: -.1, n: -.2 })], [.5, both(-1.1, -1.4, .2, { b: .35, n: .3, tw: .2 })], [1, both(-1, -1.2, .5, { b: .1, n: -.2, tw: -.2 })]], { war: 1, loop: 1 }),
  tuck: A(.62, [[0, both(-1.2, -.8, .1, { h1: -.9, k1: 1.4, h2: -.6, k2: 1.4, b: .6 })], [.2, both(-1.1, -1.5, -.1, { h1: -2.1, k1: 2.2, h2: -2, k2: 2.25, b: 1, n: .7 })], [.74, both(-1.1, -1.5, -.1, { h1: -2.1, k1: 2.2, h2: -2, k2: 2.25, b: 1, n: .7 })], [1, both(-1.2, -.9, .05, { h1: -1.1, k1: 1.6, h2: -.4, k2: 1.4, b: .4 })]], { war: 1 }),
  brace: A(1, [[0, both(-1.55, -1.5, -.1, { b: -.2, n: .4, h1: -.35, k1: .7, h2: .05, k2: .5 })], [1, both(-1.55, -1.5, -.1, { b: -.2, n: .4, h1: -.35, k1: .7, h2: .05, k2: .5 })]], { war: 1, loop: 1 }),
  fling: A(1, [[0, both(-1.7, -.5, 1.1, { h1: -.75, k1: .8, h2: .15, k2: .9, b: -.2, n: -.2 })], [1, both(-1.7, -.5, 1.1, { h1: -.75, k1: .8, h2: .15, k2: .9, b: -.2, n: -.2 })]], { war: 1, loop: 1 }),
  brush: A(.5, [[0, {}], [.3, { tw: .42, b: .12, n: .08 }], [.6, { tw: -.1, b: .04 }], [1, {}]], { war: 1, bare: 1 }),
  jolt: A(.62, [[0, {}], [.2, { b: .34, n: .42 }], [.52, { b: -.12, n: -.2 }], [1, {}]], { war: 1, bare: 1 }),
  fist: A(1.3, [[0, { d: -1.7, de: -1.35, do: .3, oe: -.2, b: .1 }], [.2, { d: -2.1, de: -1.1, do: .3, oe: -.2, b: .14, n: .05 }], [.4, { d: -1.7, de: -1.4, do: .3, oe: -.2, b: .1 }], [.6, { d: -2.1, de: -1.1, do: .3, oe: -.2, b: .14, n: .05 }], [.8, { d: -1.7, de: -1.4, do: .3, oe: -.2, b: .1 }], [1, REST]]),
  struck2: A(.42, [[0, {}], [.22, { tw: -.5, b: -.18, n: .25, t: .5 }], [.5, { tw: -.25, b: .3, n: .35 }], [1, {}]], { war: 1, bare: 1 }),
  jabR: A(.25, [[0, {}], [.45, { tw: .42, b: .16 }], [1, {}]], { war: 1, bare: 1 }),
  jabL: A(.25, [[0, {}], [.45, { tw: -.42, b: .16 }], [1, {}]], { war: 1, bare: 1 }),
  boot: A(.36, [[0, {}], [.45, { b: -.38, tw: -.2 }], [1, {}]], { war: 1, bare: 1 }),
  buck: A(.3, [[0, {}], [.2, { b: -.14, tw: .16 }], [1, {}]], { war: 1, bare: 1 }),
  laugh: A(1.1, [[0, { b: -.12, n: -.25, ...both(-.15, -1.1, .3) }], [.5, { b: .06, n: .05, ...both(-.2, -1.25, .3) }], [1, { b: -.12, n: -.25, ...both(-.15, -1.1, .3) }]], { loop: 1 }),
  wound: A(2.4, [[0, { d: -.45, de: -1.5, do: -.55, o: .1, oe: -.3, oo: .25, b: .42, n: .35 }], [.5, { d: -.47, de: -1.5, do: -.55, o: .12, oe: -.3, oo: .25, b: .5, n: .45, t: .1 }], [1, { d: -.45, de: -1.5, do: -.55, o: .1, oe: -.3, oo: .25, b: .42, n: .35 }]], { war: 1, loop: 1 }),
  beaten: A(3, [[0, { ...low, d: -.45, de: -1.5, do: -.55, o: -.3, oe: -.4, oo: .2, b: .5, n: .4 }], [.5, { ...low, d: -.47, de: -1.5, do: -.55, o: -.3, oe: -.4, oo: .2, b: .6, n: .5, t: .1 }], [1, { ...low, d: -.45, de: -1.5, do: -.55, o: -.3, oe: -.4, oo: .2, b: .5, n: .4 }]], { loop: 1, feet: 1 }),
  yield: A(3, [[0, both(-2.75, -2, .6, { n: .3 })], [.5, both(-2.75, -2.05, .62, { n: .38, b: .06 })], [1, both(-2.75, -2, .6, { n: .3 })]], { war: 1, loop: 1 }),
  aid: A(1.6, [[0, { ...low, b: .5, n: .25, ...both(-.95, -.35, -.2) }], [.5, { ...low, b: .56, n: .3, ...both(-1.05, -.25, -.25) }], [1, { ...low, b: .5, n: .25, ...both(-.95, -.35, -.2) }]], { loop: 1, feet: 1 }),
  rise: A(.75, [[0, { ...low, b: .8, d: -.5, de: -.1, o: -.6, oe: -1.2, n: .1 }], [.4, { ...low, b: .75, d: -.6, de: -.1, o: -.7, oe: -1, n: .1 }], [1, REST]], { feet: 1 }),
  // lying where they fell. on the back: arms and legs may only bend up, away from the floor. on the face: only the shins
  back1: A(1, [[0, { d: -.1, de: -.45, do: 1.05, o: -.15, oe: -.25, oo: .5, h1: -.68, k1: 1.25, t: .55 }], [1, { d: -.1, de: -.45, do: 1.05, o: -.15, oe: -.25, oo: .5, h1: -.68, k1: 1.25, t: .55 }]], { loop: 1 }),
  back2: A(1, [[0, { d: -2.75, de: -.35, do: .35, o: -.2, oe: -1.1, oo: .4, h2: -.3, k2: .56, t: -.65 }], [1, { d: -2.75, de: -.35, do: .35, o: -.2, oe: -1.1, oo: .4, h2: -.3, k2: .56, t: -.65 }]], { loop: 1 }),
  back3: A(1, [[0, { o: -.35, oe: -1.7, oo: -.55, d: -.1, de: -.2, do: .75, h1: -.12, k1: .22, h2: -.6, k2: 1.1, t: .3 }], [1, { o: -.35, oe: -1.7, oo: -.55, d: -.1, de: -.2, do: .75, h1: -.12, k1: .22, h2: -.6, k2: 1.1, t: .3 }]], { loop: 1 }),
  face1: A(1, [[0, { d: -3, do: .45, o: .12, oo: .55, k1: .3, t: 1 }], [1, { d: -3, do: .45, o: .12, oo: .55, k1: .3, t: 1 }]], { loop: 1 }),
  face2: A(1, [[0, { o: -3, oo: .8, d: .1, do: .3, k2: .5, t: -1 }], [1, { o: -3, oo: .8, d: .1, do: .3, k2: .5, t: -1 }]], { loop: 1 }),
  // ---- behind a counter
  stir: A(1.5, [[0, { d: -.8, de: -.95, do: .05, o: -.6, oe: -1.1, n: .25, b: .1 }], [.25, { d: -.95, de: -.75, do: -.12, o: -.6, oe: -1.1, n: .25, b: .1 }], [.5, { d: -.85, de: -.85, do: -.28, o: -.6, oe: -1.1, n: .25, b: .1 }], [.75, { d: -.7, de: -1.1, do: -.1, o: -.6, oe: -1.1, n: .25, b: .1 }], [1, { d: -.8, de: -.95, do: .05, o: -.6, oe: -1.1, n: .25, b: .1 }]], { loop: 1 }),
  chop: A(.8, [[0, { d: -.7, de: -1.15, do: -.12, o: -.7, oe: -.95, oo: -.2, n: .32, b: .12 }], [.4, { d: -.85, de: -1.45, do: -.12, o: -.7, oe: -.95, oo: -.2, n: .32, b: .12 }], [1, { d: -.7, de: -1.15, do: -.12, o: -.7, oe: -.95, oo: -.2, n: .32, b: .12 }]], { loop: 1 }),
  wipe: A(1.8, [[0, { d: -.95, de: -.5, do: .3, oe: -.4, b: .2, n: .25 }], [.5, { d: -.95, de: -.5, do: -.35, oe: -.4, b: .22, n: .25, tw: .12 }], [1, { d: -.95, de: -.5, do: .3, oe: -.4, b: .2, n: .25 }]], { loop: 1 }),
  type: A(.9, [[0, { d: -.65, de: -1.05, do: -.1, o: -.7, oe: -1, oo: -.1, n: .25 }], [.5, { d: -.7, de: -1, do: -.1, o: -.65, oe: -1.05, oo: -.1, n: .25 }], [1, { d: -.65, de: -1.05, do: -.1, o: -.7, oe: -1, oo: -.1, n: .25 }]], { loop: 1 }),
  write: A(2.2, [[0, { d: -.7, de: -1.1, do: -.2, o: -.65, oe: -1, oo: -.15, n: .42, b: .12 }], [.4, { d: -.75, de: -1.05, do: -.05, o: -.65, oe: -1, oo: -.15, n: .42, b: .12 }], [.8, { d: -.7, de: -1.1, do: .06, o: -.65, oe: -1, oo: -.15, n: .4, b: .12, t: -.08 }], [1, { d: -.7, de: -1.1, do: -.2, o: -.65, oe: -1, oo: -.15, n: .42, b: .12 }]], { loop: 1 }),
  tend: A(2.4, [[0, { d: -1.1, de: -.9, do: -.05, o: -1, oe: -.9, oo: -.1, n: .18, b: .06 }], [.3, { d: -1.2, de: -.65, do: -.18, o: -1, oe: -.95, oo: -.05, n: .2, b: .08 }], [.6, { d: -1, de: -1, do: .08, o: -1.12, oe: -.7, oo: -.12, n: .15, b: .06, t: .1 }], [1, { d: -1.1, de: -.9, do: -.05, o: -1, oe: -.9, oo: -.1, n: .18, b: .06 }]], { loop: 1 }),
  /** pushing a car, walking behind a lantern or a flag, beating a drum that hangs from the neck, the corner of a shrine on one shoulder. The legs do their own walking */
  push: A(1, [[0, both(-1.42, -.35, .04, { b: .42, n: -.2 })], [.5, both(-1.38, -.42, .04, { b: .46, n: -.16 })], [1, both(-1.42, -.35, .04, { b: .42, n: -.2 })]], { loop: 1 }),
  lantern: A(2, [[0, { d: -.72, de: -.95, do: -.1, o: -.62, oe: -1.15, oo: -.42 }], [.5, { d: -.75, de: -.92, do: -.1, o: -.65, oe: -1.12, oo: -.42, n: .04 }], [1, { d: -.72, de: -.95, do: -.1, o: -.62, oe: -1.15, oo: -.42 }]], { loop: 1 }),
  drum: A(.84, [[0, { d: -.5, de: -1.05, do: -.1, o: -.95, oe: -1.35, oo: -.05, b: -.05 }], [.5, { d: -.95, de: -1.35, do: -.05, o: -.5, oe: -1.05, oo: -.1, b: -.05 }], [1, { d: -.5, de: -1.05, do: -.1, o: -.95, oe: -1.35, oo: -.05, b: -.05 }]], { loop: 1 }),
  bear: A(1.2, [[0, { d: -.5, de: -2.2, do: .25, o: -.2, oe: -.5, oo: .1, b: .1, n: .08 }], [.5, { d: -.5, de: -2.2, do: .25, o: -.25, oe: -.55, oo: .1, b: .13, n: .1 }], [1, { d: -.5, de: -2.2, do: .25, o: -.2, oe: -.5, oo: .1, b: .1, n: .08 }]], { loop: 1 }),
  fix: A(1.3, [[0, { d: -.8, de: -.9, do: .1, o: -.85, oe: -.8, oo: -.2, n: .35, b: .22 }], [.5, { d: -.95, de: -.7, do: -.15, o: -.85, oe: -.8, oo: -.2, n: .35, b: .25 }], [1, { d: -.8, de: -.9, do: .1, o: -.85, oe: -.8, oo: -.2, n: .35, b: .22 }]], { loop: 1 }),
};
/** the same in a low car: the legs go straight out in front, or the feet would come through the floor */
for (const k of ['drive', 'seat', 'guncar', 'wheelgun']) ACTS[k + 'low'] = { ...ACTS[k], f: ACTS[k].f.map(([t, v]) => { const V = v.slice(); V[8] = V[10] = -1.54; V[9] = V[11] = .04; return [t, V]; }) };
for (const k of ['drive', 'seat', 'guncar', 'wheelgun']) ACTS[k + 'up'] = { ...ACTS[k], f: ACTS[k].f.map(([t, v]) => { const V = v.slice(); V[9] = V[11] = 1.36; return [t, V]; }) }; // in a bus the feet are straight down: there's no room in front
export const inCar = (V, k) => k + (V?.q.legs || ''); // low, up, or as they are: see SPEC in wheels.js
/** the sixteen numbers of an act, k of the way through */
export function sample(n, k, out = []) {
  const f = ACTS[n].f; let i = 0; while (i < f.length - 2 && f[i + 1][0] < k) i++; const [t0, a] = f[i], [t1, b] = f[i + 1], e = ez(clamp((k - t0) / Math.max(1e-6, t1 - t0), 0, 1)); for (let j = 0; j < 16; j++) out[j] = a[j] + (b[j] - a[j]) * e; return out;
}

// ---- doing them
const on = new Set(), Z = new Array(16).fill(0), W = [], W2 = []; let geo = () => null, mat = null;
/** what things in people's hands are made of */
export const setup = (geoOf, m) => { geo = geoOf; mat = m; };
/** the tests listen here */
export const heard = { f: null };
/** walking one way with a gun pointed another: the hips turn towards where they are going, the chest stays on the target. vx vz: the way they move. Gives the walk code. Call it after m.rotation is set */
export function stride(m, yaw, vx, vz, top, dt) {
  const a = state(m), v = Math.hypot(vx, vz); let h = 0; if (v > .25) { let g = Math.atan2(vx, vz) - yaw; g = Math.atan2(Math.sin(g), Math.cos(g)); a.bk = Math.abs(g) > (a.bk ? 1.45 : 1.85); if (a.bk) g -= Math.sign(g) * Math.PI; h = Math.max(-1.25, Math.min(1.25, g)); } a.hip = (a.hip || 0) + (h - (a.hip || 0)) * (1 - Math.exp(-9 * dt)); if (Math.abs(a.hip) < .004) a.hip = 0; m.rotation.y += a.hip; a.hz = 1; on.add(m); return (a.bk && v > .25 ? 19 : 16) + Math.min(.98, v / top);
}
/** the same for somebody whose place is kept in q: how fast they are really going, from where they were a frame ago */
export function strides(q, top, dt) { const k = Math.max(dt, .004), x = (q.x - (q.ox ?? q.x)) / k, z = (q.z - (q.oz ?? q.z)) / k, far = Math.hypot(x, z) > 11, e = 1 - Math.exp(-11 * dt); q.ox = q.x; q.oz = q.z; q.sx = (q.sx || 0) + ((far ? 0 : x) - (q.sx || 0)) * e; q.sz = (q.sz || 0) + ((far ? 0 : z) - (q.sz || 0)) * e; return stride(q.m, q.yaw, q.sx, q.sz, top, dt); }
const state = m => m.A ||= { V: new Float32Array(16), n: null, t: 0, base: null, bt: 0, q: [], live: 0 };
/** one movement, now. o: T, prop (null for empty hands), loop, wait (seconds first), then (called at the end). Another one takes its place smoothly */
export function act(m, n, o = {}) { if (!m?.joints || !ACTS[n]) return 0; const a = state(m), A = ACTS[n]; heard.f?.(m, n, 0); if (o.after && (a.n || a.q.length)) { a.q.push([n, { ...o, after: 0 }]); on.add(m); return A.T; } Object.assign(a, { n, t: -(o.wait || 0), T: o.T || A.T, loop: o.loop ?? A.loop, prop: o.prop === undefined ? A.prop : o.prop, then: o.then, until: o.until || (A.loop && o.T ? o.T : 0) }); if (a.until) a.T = A.T; on.add(m); return a.T; }
/** what the body goes back to whenever it isn't doing something in particular. null: nothing */
export function base(m, n, o = {}) { if (!m?.joints) return; const a = state(m); if (a.base === n && a.bp === (o.prop ?? a.bp)) return; a.base = n; if (n) heard.f?.(m, n, 1); a.bt = Math.random() * (n ? ACTS[n].T : 1); a.bp = o.prop; on.add(m); }
/** little things to do while waiting around, picked now and again */
export function idle(m, l = CALM, gap = 7) { if (!m?.joints) return; const a = state(m); if (a.idle !== l) { a.idle = l; a.gap = gap; a.next = 1 + Math.random() * gap; } on.add(m); }
export const doing = m => m?.A?.n || null;
export const rest = m => { const a = m?.A; if (a && !ACTS[a.n]?.war) { a.n = null; a.q.length = 0; a.then = null; } };
export const CALM = ['shift', 'look', 'shift', 'neck', 'fold', 'shift', 'hips', 'text', 'look', 'stretch'], TENSE = ['look', 'fold', 'look', 'shift', 'fold', 'neck'], KIDS = ['shift', 'look', 'shift', 'stretch'], OLD = ['shift', 'look', 'neck', 'shift', 'still'], SAD = ['down', 'shift', 'cold', 'down', 'look'];
const drop = (a, m) => { if (a.pm) { m.remove(a.pm); a.pm = null; a.pk = null; } };
/** every frame, everybody who's doing anything */
export function tick(dt) {
  for (const m of on) {
    const a = m.A, V = a.V; if (!m.parent) { if (!a.n && !a.idle && !a.base) on.delete(m); continue; } if (!m.visible) { a.t += a.n ? dt : 0; if (a.n && !a.loop && a.t > a.T) { const f = a.then; a.n = null; a.then = null; f?.(); } continue; }
    const code = m.code || 0, busy = code >= 10, walk = busy ? 0 : clamp((code - .12) * 4, 0, 1); if (busy && !ACTS[a.n]?.war) { a.n = null; a.q.length = 0; }
    if (a.n) { a.t += dt; if (a.until && (a.until -= dt) <= 0) { a.until = 0; a.loop = 0; a.t = a.T; } if (a.t >= a.T) { if (a.loop) a.t %= a.T; else { const f = a.then; a.n = null; a.then = null; f?.(); } } if (a.n && ACTS[a.n].feet && walk > .5) { a.n = null; } }
    if (!a.n && a.q.length) { const [n, o] = a.q.shift(); act(m, n, o); } if (!a.n && !busy && a.idle && !a.base && walk < .1 && (a.next -= dt) < 0) { const n = a.idle[Math.random() * a.idle.length | 0]; act(m, n, { T: ACTS[n].loop ? 4 + Math.random() * 4 : 0 }); a.next = a.gap * (.6 + Math.random() * .9); }
    let k = 0, n = a.n; if (n && a.t < 0) n = null; if (n) k = clamp(a.t / a.T, 0, 1); else if (a.base && (!busy || ACTS[a.base].war)) { n = a.base; a.bt = (a.bt + dt / ACTS[n].T) % 1; k = a.bt; } const A = n && ACTS[n]; if (A) { sample(n, k, W); if (A.bare && a.base && (!busy || ACTS[a.base].war)) { const U = sample(a.base, a.bt, W2); for (const i of [3, 7, 13, 14]) U[i] += W[i]; for (let i = 0; i < 16; i++) W[i] = U[i]; } } else for (let i = 0; i < 16; i++) W[i] = 0; if (walk) for (let i = 8; i < 12; i++) W[i] *= 1 - walk;
    // everything eases towards where it should be, so that one movement runs into the next
    const e = 1 - Math.exp(-dt * (busy ? 22 : 13)); let still = 1; for (let i = 0; i < 16; i++) if (i !== 12) { const g = A || i === 15 || i === 3 || i > 6 ? W[i] : V[15] > .02 ? V[i] : 0, d = g - V[i]; if (Math.abs(d) > 2e-4) still = 0; V[i] += d * e; } V[12] = Math.max(0, dropOf(V[8], V[9], V[10], V[11]));
    const pk = n && (n === a.n ? a.prop : a.bp || A.prop), show = pk && k >= (A.from || 0) && k <= (A.to ?? 1); if (show) { if (a.pk !== pk) { drop(a, m); const g = geo(pk); if (g && mat) { a.pm = new THREE.Mesh(g, mat); a.pk = pk; a.pm.scale.setScalar(.001); m.add(a.pm); } } if (a.pm) { const h = hand(V, A.side || 0), o = A.off || Z; a.pm.position.set(h[0] + o[0], h[1] + o[1], h[2] + o[2]); a.pm.scale.setScalar(a.pm.scale.x + ((A.size || .5) - a.pm.scale.x) * Math.min(1, dt * 16)); } } else if (a.pm) { a.pm.scale.multiplyScalar(Math.exp(-dt * 18)); if (a.pm.scale.x < .03) drop(a, m); }
    if (a.hz) { a.hz = 0; a.zero = 0; } else if (a.hip) { a.hip = 0; a.zero = 0; } if (still && a.zero) { if (!a.n && !a.base && !a.idle && !a.pm) on.delete(m); continue; } a.zero = still; for (let j = 0; j < 4; j++) { const b = m.joints[j]; for (let i = 0; i < 4; i++) b.array[i] = V[j * 4 + i]; if (j === 3 && a.hip) b.array[1] -= a.hip; b.needsUpdate = true; }
  }
}
/** new clothes are a new body: it carries on with what the old one was doing */
export function swap(m, to) { const a = m?.A; if (!a) return; drop(a, m); on.delete(m); m.A = null; to.A = a; a.zero = 0; on.add(to); }
/** put a body straight into a pose, with no easing */
export function snap(m, n, k = 0) { if (!m?.joints) return; const a = state(m); sample(n, k, W); for (let i = 0; i < 16; i++) a.V[i] = W[i]; a.zero = 0; on.add(m); }

// ---- in a fight
const BACK = ['back1', 'back2', 'back3'], FACE = ['face1', 'face2'], one = l => l[Math.random() * l.length | 0];
/** hit by something, shot or punched */
export const struck = m => act(m, one(['struck', 'struck2']));
/** going down for good, or for a while. dir 1 is on their back, -1 on their face */
export const fall = (m, dir = 1) => { if (!m?.joints) return; const a = state(m); a.n = null; a.q.length = 0; a.idle = null; base(m, one(dir < 0 ? FACE : BACK)); };
/** and getting up again */
export const rise = m => { if (!m?.joints) return; base(m, null); act(m, 'rise'); };

// ---- talking
let turn = 0;
/** which movement goes with a line */
export function gesture(s) {
  if (/^(\.\.\.|\()/.test(s)) return 'down'; if (/^(No\b|Don't|Never|Nobody|Stop|Not )/.test(s)) return 'no'; if (/^(Yes|All right|Good\b|Right\b|Fine|Thank)/.test(s)) return 'yes'; if (/\bI don't know|maybe\b|I suppose|Who knows/i.test(s)) return 'shrug'; if (/\b(over there|that way|across the road|down there|up there|round the corner|by the|near the)\b/i.test(s)) return 'point'; if (/\bmy (mother|father|son|daughter|wife|husband|brother|sister|boy|girl)\b|\bI (miss|loved|remember|promise)/i.test(s)) return 'heart'; if (/\?/.test(s)) return 'ask'; return ['say1', 'say2', 'say3'][turn++ % 3];
}
/** say a line with your hands. Long ones get a second movement */
export function say(m, s) {
  if (!m?.joints) return; if (m.A) m.A.q.length = 0; const g = gesture(s); act(m, g); if (s.length > 95) act(m, ['say2', 'say3', 'say1'][turn % 3], { after: 1 });
  // and then not a pair of arms hanging down: everybody has their own way of standing there, until you've had time to read it
  act(m, g === 'down' || g === 'heart' ? 'thold' : m.stance ||= ['tfold', 'thips', 'thold'][Math.random() * 3 | 0], { after: 1, T: 4 + s.length * .06 });
}

// ---- who does what
const WORK = { cook: ['stir', 'cnnoodle lanekitchen drumgrill noodle breakfast hotpot lan lan2 xcart'], chop: ['chop', 'wonton sushi cookery fruit xfruit bakery icecream'], tend: ['tend', 'tea cafe salon herb teahouse florist bar lounge sky incense shrine aquarium planet betel catcafe boutique toys'], type: ['type', 'pcbang callroom conv lobby credit ktv office netcafe mall dispatch grocer radio server watchroom counting library hospital station cinema bowling studio printer'], write: ['write', 'freight millfloor coldstore school lawyer dentist study pharm clinic book paperie eye pawn xlotto xwish record capsule'], fix: ['fix', 'lathe printshop cleaner moto hard shutter phone clocks keys tailor cloth paper tattoo darkroom shoes photo art massage'], wipe: ['wipe', 'bathhouse goshiwon laundry claw arcade shrimpery pool side temple boardgame mahjong'] }, JOB = {}; for (const k in WORK) for (const r of WORK[k][1].split(' ')) JOB[r] = WORK[k][0];
/** what somebody behind this kind of counter does with their hands, or null */
export const work = key => JOB[key] || null;
/** what your own body does once you've had what a place is for: read from the words on the button */
export const deed = t => { const s = (t || '').toLowerCase(); return /drink|tea\b|coffee|pour-over|soda|milk\b.*hot|oolong|cooler/.test(s) && !/egg/.test(s) ? 'drink' : /bowl of|crepe|egg|share a pot|mango|plates|scoops|bun\b|samples|sweets|have some|dumpling/.test(s) ? 'eat' : /light|incense|fortune/.test(s) ? 'pray' : /jacket|scarf|pair/.test(s) ? 'wear' : /routine|yoga|last ten|heavy|bag\b|bounce/.test(s) ? 'stretch' : /sing/.test(s) ? 'sing' : /paint|pen\b|logs|wind|play|lift|maths|problem/.test(s) ? 'use' : /read|look|watch|see|hear|test|listen|find/.test(s) ? 'look' : /sit|lie|feet|dip/.test(s) ? 'still' : /ask/.test(s) ? 'yes' : 'take'; };
/** and what it does for one step of a relative's job, from the words on that button */
export const errand = t => { const s = (t || '').toLowerCase(); return /photo/.test(s) ? 'photo' : /^(leave|put|set|drop|hide|plant|swap)/.test(s) ? 'put' : /^(take|pick|collect|grab|pull|search)/.test(s) ? 'pick' : /^(light|burn)/.test(s) ? 'light' : /^(look|watch|check|count|read|see)/.test(s) ? 'look' : /^(hang|paste|stick)/.test(s) ? 'stick' : /^tell/.test(s) ? 'say2' : /^(wait|stand)/.test(s) ? 'still' : /^(open|turn|unplug|try|cut|ring|press|knock|switch)/.test(s) ? 'press' : 'use'; };
/** what your body does while an activity is open */
export const playing = id => ({ sing: 'sing', beat: 'dance', dance: 'dance', shrimp: 'fish', fish: 'fish', hoops: 'hoop', bowl: 'bowl', photo: 'photo', film: 'still', fortune: 'pray' }[id] || (/dart|throw|ring|goose|pitch/.test(id) ? 'throw' : 'use'));

// Where the arena on the river lies. The same place in all three cities: a deck moored to the promenade south of the helicopter pier, with a hall and an open pitch on it.
/** the deck itself, and the two walkways to it */
export const DECK = { x0: -450, x1: -384, z0: 20, z1: 104 }, WAYS = [[46.2, 54.2], [88, 93]], DY = .14;
/** the hall from outside: a rounded box (n: how square), middle and half widths, and how high its wall goes */
export const HALL = { x: -417, z: 50.2, a: 22, b: 27, n: 5, h: 14.4, door: 3.2 };
/** the big room inside. Its front looks at the promenade, so x runs north and z runs out to the promenade */
export const ROOM = { x: -398, z: 73.2, yaw: Math.PI / 2, w: 46, D: 37, H: 13.6 };
/** basketball: the middle of the floor in room space, half its length and half its width */
export const COURT = { x: 23, z: -20.4, L: 14, W: 7.5, RIM: 12.425, BOARD: 12.8, R: .225, H: 3.05 };
/** soccer, five a side, under the sky */
export const PITCH = { x: -425, z: 90.6, L: 20, W: 10 };
/** the seats beside the pitch, in the world: three rows with their backs to the river */
export const BENCH = [0, 1, 2].map(i => ({ s: 'P', x0: -443, x1: -407, z0: 101.86 + i * .72, z1: 101.86 + i * .72, y: DY + .06 + i * .34, yaw: Math.PI, i }));
/** the edge of the hall at angle t. o: how far out from it */
export const edge = (t, o = 0) => { const c = Math.cos(t), s = Math.sin(t), p = 2 / HALL.n; return [HALL.x + Math.sign(c) * Math.abs(c) ** p * (HALL.a + o), HALL.z + Math.sign(s) * Math.abs(s) ** p * (HALL.b + o)]; };
/** the same, as pairs that stand at even distances. n of them */
export function outline(n, o = 0) { const P = Array.from({ length: 1440 }, (_, i) => edge(i / 1440 * Math.PI * 2, o)), D = [0]; for (let i = 1; i <= 1440; i++) { const a = P[i - 1], b = P[i % 1440]; D.push(D[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])); } const out = []; let j = 0; for (let i = 0; i < n; i++) { const w = D[1440] * i / n; while (D[j + 1] < w) j++; const k = (w - D[j]) / (D[j + 1] - D[j] || 1), a = P[j], b = P[(j + 1) % 1440]; out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } return out; }
/** how it is called */
export const NAMES = { taipei: ['河光體育館', 'Riverlight Arena'], seoul: ['강빛 아레나', 'Riverlight Arena'], shanghai: ['江光体育馆', 'Riverlight Arena'] };
/** the rows of seats in the hall, in room space: from, to, how high, which way they look. */
export const ROWS = [];
{ const P = Math.PI; for (let i = 0; i < 8; i++) ROWS.push({ s: 'B', x0: 8.2, x1: 37.8, z0: -31.1 - i * .78, z1: -31.1 - i * .78, y: .5 + i * .46, yaw: 0, i }); for (let i = 0; i < 7; i++) { ROWS.push({ s: 'L', x0: 5.75 - i * .78, x1: 5.75 - i * .78, z0: -28.6, z1: -11.6, y: .5 + i * .46, yaw: P / 2, i }, { s: 'R', x0: 40.25 + i * .78, x1: 40.25 + i * .78, z0: -28.6, z1: -11.6, y: .5 + i * .46, yaw: -P / 2, i }); } for (let i = 0; i < 5; i++) ROWS.push({ s: 'M', x0: 3, x1: 43, z0: -5.75 + i * .82, z1: -5.75 + i * .82, y: 4.45 + i * .5, yaw: P, i }); }
/** stairs between the seats: places along a row, from its start, that stay free */
export const AISLE = { B: [4.8, 14.8, 24.8], L: [8.5], R: [8.5], M: [7, 20, 33], P: [12, 24] };
/** numbers made of straight strokes. put(x0, y0, x1, y1) */
export function digits(s, w, h, put) { const G = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' }, t = w * .24, n = s.length, W = n * w + (n - 1) * w * .3; [...s].forEach((ch, i) => { const x = -W / 2 + i * w * 1.3, m = h / 2, S = { a: [0, h - t, w, h], d: [0, 0, w, t], g: [t, m - t / 2, w - t, m + t / 2], f: [0, m, t, h - t], b: [w - t, m, w, h - t], e: [0, t, t, m], c: [w - t, t, w, m] }; for (const q of G[ch]) { const [a, b, c, d] = S[q]; put(x + a, b, x + c, d); } }); }

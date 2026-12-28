// The cruise ship from the inside: which room is where, which of them are furnished right now, the cabin doors, and where her lifts stop.
// The plan is in shipplan.js, the outside in hull.js, the furniture in shiprooms.js, what people say in shiptext.js, and the sailing in voyage.js.
import { THREE, GB, col, clamp, UVW } from './core.js';
import { Interiors } from './interiors.js';
import { solid } from './plan.js';
import { buildHull, K, TOWER } from './hull.js';
import { SX, SZ, LEN, deckY, at, CORE, CAB, RUNS_OUT, RUNS_IN, cells, aft, beam, DOOR, PENT, WELL, penthouse } from './shipplan.js';
import { SHOPS4, SHOPS5, STREET3, INFO, HALLS, PAX, DECKS } from './shiptext.js';
import './shiprooms.js';
import './rooms_pent.js';
import './bow.js';
import './rooms_atrium.js';
import './rooms_lobby.js';
import './rooms_cabin.js';
import { palette } from './neon.js';
import { buildPier } from './pier.js';
import { ShellDoor } from './shelldoor.js';
import { DeckGames } from './deckgames.js';
import { Dive } from './dive.js';
import { DeckBand } from './deckband.js';
import { SkyShow } from './skyshow.js';
import { Voyage } from './voyage.js';
import { Pent } from './pent.js';
import { Flight } from './flight.js';
import { Aboard } from './aboard.js';
import { SailAway } from './sailaway.js';
import { SeaLife } from './sealife.js';
import { ShipSound } from './shipsound.js';
import { Bridge } from './bridge.js';
import { Sale } from './sale.js';
import { Spa } from './spa.js';
import { Gala } from './gala.js';
import './rooms_bridge.js';
import './rooms_grand.js';
import './rooms_gallery.js';
import './rooms_spa.js';
import { DeckFire } from './rooms_sky.js';
import { CARE } from './lean.js';
import { LIFEABOARD, person, settle } from './shiplife.js';

const PI = Math.PI, YAW = { E: PI / 2, W: -PI / 2, A: 0, F: PI }, B = { ship: 1, land: 1 }, HI = 60;
const hash = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; };
/** a room between X0 and X1 and between s0 and s1, with its front towards E (the quay side), W (the sea side), A (the stern) or F (the bow) */
export function room(key, d, X0, X1, s0, s1, face, o = {}) {
  const side = face === 'E' || face === 'W', [x, z] = face === 'E' ? at(X1, s0) : face === 'W' ? at(X0, s1) : face === 'A' ? at(X0, s0) : at(X1, s1);
  const R = Interiors.rec({ key, x, z, yaw: YAW[face], w: side ? s1 - s0 : X1 - X0, D: side ? X1 - X0 : s1 - s0, fy: deckY(d), H: 3.3, b: B, up: 1, deck: d, no: d + '', seed: hash(d * 7 + key.length, s0 * 10 | 0, X0 * 10 | 0) % 9973, X0, X1, s0, s1, face, gates: [], kids: [], see: [], late: 2, ...o }); R.fy = o.fy ?? R.fy; const I = INFO[R.who || key]; if (I && !R.nm) { R.nm = I.n; R.nzh = I.zh; } const H = R.nm ? null : key === 's_hall' ? d === 1 ? ['Crew passage', '船員通道'] : d > 5 ? [`Cabins, Deck ${d}`, '客房走廊'] : ['Passage', '走廊'] : HALLS[key]; if (H) [R.nm, R.nzh] = H; if (R.nm && !R.who) R.who = key; return R;
}
/** where along one of its sides a point is */
const along = (R, side, X, s) => { const [x, z] = at(X, s), dx = x - R.x, dz = z - R.z; return side === 'F' || side === 'B' ? dx * Math.cos(R.yaw) - dz * Math.sin(R.yaw) : -(dx * Math.sin(R.yaw) + dz * Math.cos(R.yaw)); };
/** an open doorway from R into another room, at X, s */
function gate(R, side, X, s, hw, out, o = {}) { R.gates.push({ side, u: along(R, side, X, s), hw, out, ...o }); if (out) { R.see.push(out); out.see.push(R); } }

export class Ship {
  constructor(c) {
    Object.assign(this, c); this.hull = buildHull(c.scene); this.root = this.hull.root; this.rooms = B.rooms = []; this.order = []; this.halls = []; this.lob = [[], []]; this.pier = buildPier(c.scene, this.hull.mat); this.layout(); this.term.shut = this.pier.shut; this.solids(); this.wasOn = 0; this.n = 0; this.doorsMesh(); settle(this.order); this.byWho = new Map(); for (const R of this.rooms) if (R.who && !R.leaf) this.byWho.set(R.who, R); this.round(); this.voyage = new Voyage({ ...c, ship: this }); this.games = new DeckGames({ ...c, ship: this }); this.aqua1 = new Dive({ ...c, ship: this }); this.party = new DeckBand({ ...c, ship: this }); this.sky = new SkyShow({ ...c, ship: this }); this.pent1 = new Pent({ ...c, ship: this }); this.flight1 = new Flight({ ...c, ship: this }); this.sale1 = new Sale({ ...c, ship: this }); this.spa1 = new Spa({ ...c, ship: this }); this.gala1 = new Gala({ ...c, ship: this }); this.shell1 = new ShellDoor(this, c.scene, c.snd); this.sail1 = new SailAway({ ...c, ship: this, voyage: this.voyage }); this.sea1 = new SeaLife({ ...c, ship: this, voyage: this.voyage }); this.sound1 = new ShipSound({ snd: c.snd, ship: this, S: c.S }); this.bridge1 = new Bridge({ ...c, ship: this, voyage: this.voyage }); this.fire1 = new DeckFire(this, c.scene, c.cam); this.aboard1 = new Aboard({ ...c, ship: this }); this.recall(); this.sign();
  }
  add(R) { this.rooms.push(R); return R; }
  /** one deck after the other */
  layout() {
    const A = (...a) => this.add(room(...a)), L = this.lob, two = [-4.85, 4.85], kid = (H, R, o = {}) => { R.out = H; H.kids.push(R); Object.assign(R, o); return R; };
    // ---- lift lobbies
    const lobby = (d, c, X0, X1, o = {}) => { const R = A('s_lobby', d, X0, X1, CORE[c][0] + .06, CORE[c][1] - .06, 'A', { core: c, ...o }); L[c][d] = R; return R; };
    // ---- deck 1: where the crew live and work
    const l1a = lobby(1, 0, -6, 6, { H: 3.08 }), l1f = lobby(1, 1, -6, 6, { H: 3.08 }), c1a = A('s_hall', 1, -1.3, 1.3, 40, 98, 'A', { H: 3.08, crew: 1 }), c1f = A('s_hall', 1, -1.3, 1.3, 110, 158, 'A', { H: 3.08, crew: 1 });
    gate(c1a, 'B', 0, 98, .95, l1a); gate(c1f, 'F', 0, 110, .95, l1a); gate(c1f, 'B', 0, 158, .95, l1f); l1a.gates.push({ side: 'F', u: 6, hw: .95, no: 1 }, { side: 'B', u: 6, hw: .95, no: 1 }); l1f.gates.push({ side: 'F', u: 6, hw: .95, no: 1 });
    const crew = (H, face, X0, X1, l) => { for (const [key, a, b, o] of l) kid(H, A(key, 1, X0, X1, a + .05, b - .05, face, { H: 3.08, ...o })); };
    crew(c1a, 'W', 1.38, 15, [['s_engine', 66, 98], ['coldstore', 54, 66, { who: 's_cold' }], ['lathe', 40, 54, { who: 's_shop' }]]); crew(c1a, 'E', -13, -1.38, [['s_mess', 82, 98], ['laundry', 72, 82, { who: 's_wash' }], ['dorm', 61, 72, { who: 's_dorm1' }], ['dorm', 50, 61, { who: 's_dorm2' }], ['shrine', 40, 50, { who: 's_mazu' }]]);
    crew(c1f, 'W', 1.38, 12, [['s_brig', 110, 122], ['server', 122, 134, { who: 's_server' }], ['boxing', 134, 146, { who: 's_box' }], ['bar', 146, 158, { who: 's_crewbar' }]]); crew(c1f, 'E', -12, -1.38, [['tailor', 110, 122, { who: 's_uniform' }], ['dorm', 122, 134, { who: 's_dorm3' }], ['gym', 134, 146, { who: 's_crewgym' }], ['counting', 146, 158, { who: 's_count' }]]);
    // ---- deck 2: where you come aboard
    const h2 = A('s_hall', 2, -1.6, 1.6, 40, 74, 'A', { H: 3.4 }), at2 = this.atrium = A('s_atrium', 2, -16, 19.92, 74.06, 97.94, 'E', { H: 3.4, big: 1 }), l2a = lobby(2, 0, -12, 12, { H: 3.4 }), cas = A('s_casino', 2, -15, 15, 110.06, 140, 'A', { H: 3.4, big: 1 }), h2f = A('s_hall', 2, -1.6, 1.6, 140.06, 158, 'A', { H: 3.4 }), l2f = lobby(2, 1, -12, 12, { H: 3.4 }), chap = A('s_chapel', 2, -8, 8, 170.06, 188, 'A', { H: 3.4 }), gal = A('s_gallery', 2, 8.1, 17.5, 170.06, 188, 'A', { H: 3.4 }), spa = A('s_spa', 2, -17.5, -8.1, 170.06, 188, 'A', { H: 3.4 });
    gate(h2, 'B', 0, 74, 1.3, at2); gate(at2, 'L', 0, 74, 1.3, null, { no: 1 }); for (const X of two) { gate(l2a, 'F', X, 98, 1.05, at2); gate(at2, 'R', X, 98, 1.05, null, { no: 1 }); gate(cas, 'F', X, 110, 1.05, l2a); l2a.gates.push({ side: 'B', u: X + 12, hw: 1.05, no: 1 }); gate(chap, 'F', X, 170, 1.05, l2f); l2f.gates.push({ side: 'B', u: X + 12, hw: 1.05, no: 1 }); } gate(gal, 'F', 10.3, 170, .9, l2f); l2f.gates.push({ side: 'B', u: 22.3, hw: .9, no: 1 }); gate(spa, 'F', -10.3, 170, .9, l2f); l2f.gates.push({ side: 'B', u: 1.7, hw: .9, no: 1 }); gate(h2f, 'F', 0, 140, 1.3, cas); cas.gates.push({ side: 'B', u: 15, hw: 1.3, no: 1 }); gate(h2f, 'B', 0, 158, 1.3, l2f); l2f.gates.push({ side: 'F', u: 12, hw: 1.3, no: 1 });
    const two2 = (H, face, X0, X1, l) => { for (const [key, a, b, o] of l) kid(H, A(key, 2, X0, X1, a + .05, b - .05, face, { ...o })); }; two2(h2, 'W', 1.68, 13, [['hospital', 60, 74, { who: 's_doctor' }], ['pharm', 50, 60, { who: 's_pharm' }], ['credit', 40, 50, { who: 's_bank' }]]); two2(h2, 'E', -15, -1.68, [['s_galley', 52, 74], ['florist', 40, 52, { who: 's_florist' }]]); two2(h2f, 'W', 1.68, 12, [['pawn', 140, 149, { who: 's_pawn' }], ['watchroom', 149, 158, { who: 's_guard' }]]); two2(h2f, 'E', -12, -1.68, [['mahjong', 140, 149, { who: 's_mahjong' }], ['lounge', 149, 158, { who: 's_vip' }]]);
    // ---- deck 3: Lantern Street, two storeys high, with the dining room behind it and the theatre in front
    const din = A('s_dining', 3, -6.9, 6.9, 26, 59.94, 'A', { H: 6.9, big: 1 }), str = this.street = A('s_street', 3, -7, 7, 60, 157.94, 'A', { H: 6.9, big: 1, core: 0, reach: 26, holes: [] }), l3f = lobby(3, 1, -12, 12), the = A('s_theater', 3, -15.4, 15.4, 170.06, 197.6, 'A', { H: 6.9, big: 1 }); L[0][3] = str;
    gate(str, 'F', 0, 60, 2.2, din); din.gates.push({ side: 'B', u: 6.9, hw: 2.2, no: 1 }); for (const X of two) { gate(l3f, 'F', X, 158, 1.05, str); str.gates.push({ side: 'B', u: X + 7, hw: 1.05, no: 1 }); gate(the, 'F', X, 170, 1.05, l3f); l3f.gates.push({ side: 'B', u: X + 12, hw: 1.05, no: 1 }); }
    for (const [key, sd, a, b, who] of [['sushi', 1, 27, 42, 's_sushi'], ['hotpot', 1, 43, 58, 's_hotpot'], ['drumgrill', -1, 27, 42, 's_grill'], ['cnnoodle', -1, 43, 58, 's_lamian']]) kid(din, A(key, 3, sd > 0 ? 6.98 : -16.4, sd > 0 ? 16.4 : -6.98, a, b, sd > 0 ? 'W' : 'E', { who }));
    for (const sd of [1, -1]) STREET3[sd > 0 ? 0 : 1].forEach(([key, who], i) => kid(str, A(key, 3, sd > 0 ? 7.06 : -16.4, sd > 0 ? 16.4 : -7.06, 62 + i * 8 + .12, 70 + i * 8 - .12, sd > 0 ? 'W' : 'E', { who, v: i % 4 })));
    // the stairs up from where you come aboard
    this.stairs = []; for (const sd of [1, -1]) { const X = sd * 5, a = at(X, 77.2), e = { x: a[0], z: a[1], dx: 0, dz: -1, L: 11, a: at2, b: str, y0: deckY(2), y1: deckY(3), still: 1, w: 1.05 }; (at2.esc ||= []).push(e); (str.esc ||= []).push(e); str.holes.push([X - 1.5, X + 1.5, 77.9, 87.6]); } str.holes.push([-WELL.X, WELL.X, WELL.s0, WELL.s1]); at2.see.push(str); str.see.push(at2); at2.holes = str.holes;
    // ---- deck 4: the promenade, right round under the lifeboats
    const l4a = lobby(4, 0, -16.5, 16.5), l4f = lobby(4, 1, -16.5, 16.5), pr = {}; for (const sd of [1, -1]) { const P = pr[sd] = A('s_prom', 4, sd > 0 ? 16.58 : -20.02, sd > 0 ? 20.02 : -16.58, 26.2, 199.6, 'A', { H: 7.0, big: 1, out4: 1, reach: 22, air: sd > 0 ? [99, 1, 3.4] : [1, 99, 3.4] }); for (const l of [l4a, l4f]) { const m = (l.s0 + l.s1) / 2; gate(l, sd > 0 ? 'R' : 'L', sd * 16.5, m, 1.6, P); } SHOPS4[sd > 0 ? 0 : 1].forEach(([key, who], i) => { const a = i < 9 ? 26 + i * 8 : 110 + (i - 9) * 8, c = Math.round((a - 26) / 4); const R = kid(P, A(key, 4, sd > 0 ? 7.1 : -16.5, sd > 0 ? 16.5 : -7.1, a + .1, a + 7.9, sd > 0 ? 'E' : 'W', { who, v: i % 4 })); this.paint(R, [`4:${sd}:${c}`, `4:${sd}:${c + 1}`]); }); this.paint(l4a, [`4:${sd}:19`]); this.paint(l4f, [`4:${sd}:34`]); }
    // ---- deck 5: the open-air court between the towers, the plaza, the ballroom, and the way out to the bow
    const aq = this.aqua = A('s_aqua', 5, -18.2, 18.2, .9, 19.84, 'A', { H: HI - 11.3, big: 1, sky: 1 }), ct = A('s_court', 5, -6.95, 6.95, 19.9, 97.94, 'A', { H: HI - 11.3, big: 1, sky: 1, reach: 24, air: [HI - 11.3, HI - 11.3, 0] }), l5a = lobby(5, 0, -12, 12), pz = A('s_plaza', 5, -6, 6, 110.06, 157.94, 'A', { reach: 26 }), l5f = lobby(5, 1, -12, 12), ball = A('s_ball', 5, -14.5, 14.5, 170.06, 207, 'A', { big: 1 }), foy = A('s_hall', 5, -1.6, 1.6, 207.08, 213.2, 'A', {}), hel = A('s_heli', 5, -12, 12, 213.7, 241, 'A', { H: 40, big: 1, sky: 1 });
    gate(ct, 'F', 0, 19.9, 6.4, aq); aq.gates.push({ side: 'B', u: 18.2, hw: 6.4, no: 1 }); for (const X of two) { gate(l5a, 'F', X, 98, 1.05, ct); ct.gates.push({ side: 'B', u: X + 6.95, hw: 1.05, no: 1 }); gate(pz, 'F', X, 110, 1.0, l5a); l5a.gates.push({ side: 'B', u: X + 12, hw: 1.0, no: 1 }); gate(l5f, 'F', X, 158, 1.0, pz); pz.gates.push({ side: 'B', u: X + 6, hw: 1.0, no: 1 }); gate(ball, 'F', X, 170, 1.05, l5f); l5f.gates.push({ side: 'B', u: X + 12, hw: 1.05, no: 1 }); } gate(foy, 'F', 0, 207, 1.0, ball); ball.gates.push({ side: 'B', u: 14.5, hw: 1.0, no: 1 }); gate(foy, 'B', 0, 213.3, 1.0, hel); hel.gates.push({ side: 'F', u: 12, hw: 1.0, no: 1 });
    for (const sd of [1, -1]) { SHOPS5[sd > 0 ? 0 : 1].forEach(([key, who], i) => { const c = i < 9, a = c ? 26 + i * 8 : 110 + (i - 9) * 8; const R = kid(c ? ct : pz, A(key, 5, sd > 0 ? c ? 7.02 : 6.08 : -16.4, sd > 0 ? 16.4 : c ? -7.02 : -6.08, a + .1, a + 7.9, sd > 0 ? 'W' : 'E', { who, v: i % 4 })); if (c) this.paint(R, [`5:${sd}:c${i * 2}`, `5:${sd}:c${i * 2 + 1}`]); }); const [key, who] = sd > 0 ? ['bar', 's_aftbar'] : ['noodle', 's_swimnoodle'], R = kid(aq, A(key, 5, sd > 0 ? 7.2 : -18.4, sd > 0 ? 18.4 : -7.2, 20.02, 25.9, 'A', { who })); this.paint(R, [0, 1, 2].map(q => `5:${sd}:a${q}`)); }
    // ---- decks 6 to 11: cabins
    for (let d = CAB.d0; d <= CAB.d1; d++) {
      const la = lobby(d, 0, -12.9, 12.9), lf = lobby(d, 1, -12.9, 12.9); for (const sd of [1, -1]) {
        const cor = (a, b) => A('s_hall', d, sd > 0 ? 11 : -12.9, sd > 0 ? 12.9 : -11, a, b, 'A', { cab: 1, sd }), own = penthouse(d, sd), H = [cor(26, 97.98), la, cor(110.02, 157.98), lf, own ? null : cor(170.02, 198)], X = sd * 11.95, u = X + 12.9;
        gate(H[0], 'B', X, 98, .85, la); la.gates.push({ side: 'F', u, hw: .85, no: 1 }); gate(H[2], 'F', X, 110, .85, la); la.gates.push({ side: 'B', u, hw: .85, no: 1 }); gate(H[2], 'B', X, 158, .85, lf); lf.gates.push({ side: 'F', u, hw: .85, no: 1 }); if (!own) { gate(H[4], 'F', X, 170, .85, lf); lf.gates.push({ side: 'B', u, hw: .85, no: 1 }); } else if (d === PENT.d) this.owner(A, lf);
        const cabin = (P, a, b, X0, X1, face, no, o) => { const R = room('cabin', d, X0, X1, a + .06, b - .06, face, { no: d + '', cn: no, leaf: 1, ...o }), p = R.seed % 100; R.nm = `Cabin ${no}`; R.nzh = '客房'; R.ds = face === 'W' ? b - .06 - .85 : a + .06 + .85; R.pax = p < 64 ? R.seed % PAX.length : -1; if (R.pax < 0) R.vac = 1; R.who = 's_pax'; this.order.push(R); if (!P) { R.ghost = 1; return R; } /* the penthouse is there now. It keeps its place in the list, so that everybody else stays in the cabin they were in */ R.out = P; P.kids.push(R); this.rooms.push(R); return R; };
        let i = 0; RUNS_OUT.forEach((run, h) => { for (const [a, b] of cells(run)) { const R = cabin(H[h], a, b, sd > 0 ? 12.98 : -19.93, sd > 0 ? 19.93 : -12.98, sd > 0 ? 'W' : 'E', `${d}${String(i * 2 + (sd > 0 ? 2 : 1)).padStart(2, '0')}`, { kind: 0 }); if (!R.ghost) this.paint(R, [`${d}:${sd}:${i}`]); i++; } });
        i = 0; RUNS_IN.forEach((run, h) => { for (const [a, b] of cells(run)) { const c = h === 0, R = cabin(H[h * 2], a, b, sd > 0 ? 7.04 : -10.92, sd > 0 ? 10.92 : -7.04, sd > 0 ? 'E' : 'W', `${d}${String(100 + i * 2 + (sd > 0 ? 2 : 1))}`, { kind: c ? 1 : 2 }); if (c) this.paint(R, [`${d}:${sd}:i${i}`]); i++; } });
        // the suites at both ends
        const suite = (P, R, no, X2, s) => { R.cn = no; R.leaf = 1; R.nm = `${R.fwd ? 'Bow' : 'Stern'} suite ${no}`; R.nzh = '套房'; R.ds = s; R.doorX = X2; R.who = 's_suite'; R.pax = R.seed % 7; R.out = P; P.kids.push(R); return R; };
        const S = suite(H[0], A('suite', d, sd > 0 ? 8.1 : -18.1, sd > 0 ? 18.1 : -8.1, aft(d) + .3, 25.92, 'F', { aft: 1 }), `${d}00${sd > 0 ? 2 : 1}`, X, 25.92); this.paint(S, [`${d}:${sd}:aft`]);
        if (own && d < 11) { /* her bedroom */ } else if (d < 11) { const s1 = 198 + (d - 5) * -.5 + .68 * (15 - (d - 5) * .9); suite(H[4], A('suite', d, sd > 0 ? .3 : -13.4, sd > 0 ? 13.4 : -.3, 198.08, s1, 'A', { fwd: 1 }), `${d}20${sd > 0 ? 2 : 1}`, X, 198.08); }
        else { const br = this.bridge ||= A('s_bridge', 11, -23.2, 23.2, 198.08, 203.8, 'A', {}); if (sd > 0) this.paint(br, Array.from({ length: 24 }, (_, q) => `11:f:${q}`)); if (!own) { gate(br, 'F', X, 198, .8, H[4]); H[4].gates.push({ side: 'B', u: X - H[4].X0, hw: .8, no: 1 }); } }
      }
    }
    // ---- deck 12: under the sky
    const l12a = lobby(12, 0, -8.9, 8.9, { H: 3.3 }), l12f = lobby(12, 1, -8.9, 8.9, { H: 3.3 }), lido = this.lido = A('s_lido', 12, -19.6, 19.6, 110.06, 157.9, 'A', { H: 20, big: 1, sky: 1 }), dome = A('s_dome', 12, -14.2, 14.2, 170.2, 199.3, 'A', { H: 12, big: 1 }), top = this.top = A('s_top', 12, -3.7, 3.7, 86.9, 93.9, 'A', { fy: TOWER.y, no: '16', H: 9, sky: 1, big: 1 });
    gate(l12a, 'B', 4.85, 110, 1.05, lido); gate(l12a, 'B', -4.85, 110, 1.05, lido); lido.gates.push({ side: 'F', u: 14.75, hw: 1.05, no: 1 }, { side: 'F', u: 24.45, hw: 1.05, no: 1 }); for (const X of two) { gate(dome, 'F', X, 170.1, 1.05, l12f); l12f.gates.push({ side: 'B', u: X + 8.9, hw: 1.05, no: 1 }); }
    for (const sd of [1, -1]) { const S = A('s_sun', 12, sd > 0 ? 7.3 : -19.6, sd > 0 ? 19.6 : -7.3, 20, 110, 'A', { H: 20, big: 1, sky: 1, sd }), Y = A('s_sky', 12, sd > 0 ? 9.3 : -19.6, sd > 0 ? 19.6 : -9.3, 157.96, 199.4, 'A', { H: 20, big: 1, sky: 1, sd }); gate(S, 'B', sd * 14.4, 110, 4.9, lido); lido.gates.push({ side: 'F', u: sd * 14.4 + 19.6, hw: 4.9, no: 1 }); gate(Y, 'F', sd * 14.4, 158, 4.9, lido); lido.gates.push({ side: 'B', u: sd * 14.4 + 19.6, hw: 4.9, no: 1 }); gate(l12a, sd > 0 ? 'R' : 'L', sd * 8.9, 104, 1.1, S); S.gates.push({ side: sd > 0 ? 'L' : 'R', u: 84, hw: 1.1, no: 1, at: 1 }); gate(l12f, sd > 0 ? 'R' : 'L', sd * 8.9, 164, 1.1, Y); Y.gates.push({ side: sd > 0 ? 'L' : 'R', u: 6.04, hw: 1.1, no: 1 }); this[sd > 0 ? 'sunE' : 'sunW'] = S; for (const q of ['s', 'b']) { this.paint(l12a, [`12:98:${q}${sd}`]); this.paint(l12f, [`12:158:${q}${sd}`]); } }
    top.core = 0; L[0][16] = top;
    // ---- the way on: a glass bridge from the terminal on the quay
    const gw = this.gangway = A('s_gang', 2, 20.06, 28.94, DOOR.s - 1.5, DOOR.s + 1.5, 'E', { H: 3.0, no: '2' }), tm = this.term = A('s_term', 2, 29, 47, 62, 92, 'A', { fy: .16, H: 5.4, big: 1, up: 0, no: '1', land: 1 }); gate(at2, 'F', 20, DOOR.s, 1.3, gw); gw.gates.push({ side: 'B', u: 1.5, hw: 1.3, no: 1 }); gate(tm, 'L', 29, DOOR.s, 1.3, gw); gw.gates.push({ side: 'F', u: 1.5, hw: 1.3, no: 1 }); tm.gates.push({ side: 'F', u: 9, hw: 1.6, out: null }, { side: 'R', u: 8, hw: 1.6, out: null }); this.inner.list.push(tm); this.inner.index(tm);
    for (const R of this.rooms) if (R.kids.length || R.gates.length) this.halls.push(R);
    this.shut();
  }
  /** the penthouse: the front rooms, the hall that's two decks high, the bedroom over the bow, the floor upstairs and the terrace */
  owner(A, lf) {
    const P = PENT, d = P.d, m = P.mid - .06, lo = A('s_pent', d, P.X0, P.X1, P.s0, m, 'A', { cn: 'PH' }), hall = A('s_penthall', d, P.X0, P.X1, P.mid, P.s1, 'A', { H: 6.9 }), bed = A('s_pentbed', d, .3, 13.4, 198.08, 202.64, 'A', {}), up = A('s_pentup', d + 1, P.X0, P.up, P.s0, m, 'A', {}), ter = A('s_pentdeck', d + 1, P.up + .1, P.X1 + .04, P.s0, m, 'A', { air: [99, 1, 2.4] }), bow = A('s_pentbow', d, .04, 14.24, 202.68, 206.1, 'A', { air: [99, 99, 2.8] });
    gate(lo, 'F', P.door, P.s0, .85, lf); lf.gates.push({ side: 'B', u: P.door + 12.9, hw: .85, no: 1 }); gate(hall, 'F', P.door, P.mid, 2.1, lo, { h: 2.9 }); lo.gates.push({ side: 'B', u: P.door - P.X0, hw: 2.1, h: 2.9, no: 1 }); gate(bed, 'F', P.door, 198, .8, hall); hall.gates.push({ side: 'B', u: P.door - P.X0, hw: .8, no: 1 }); gate(ter, 'L', P.up + .05, 177, 1.5, up); up.gates.push({ side: 'R', u: 177 - P.s0, hw: 1.5, no: 1 }); gate(bow, 'F', 8.55, 202.66, .6, bed); bed.gates.push({ side: 'B', u: 8.25, hw: .6, no: 1 });
    const [x, z] = at(P.st, 194.6), e = { x, z, dx: 0, dz: 1, L: 11, a: hall, b: up, y0: deckY(d), y1: deckY(d + 1), still: 1, w: .8 }; hall.esc = [e]; up.esc = [e]; hall.see.push(up); up.see.push(hall); for (const R of [lo, hall, bed, up, ter, bow]) { R.pent = 1; R.late = 0; } this.pent = { lo, hall, bed, up, ter, bow, all: [lo, hall, bed, up, ter, bow] };
    this.paint(lo, ['pent:0']); this.paint(hall, ['pent:1']); this.paint(up, ['pent:2']); this.paint(bow, Array.from({ length: 5 }, (_, k) => `10:f:${k + 5}`));
  }
  /** the painted windows that stand for this room as long as nobody has furnished it */
  paint(R, keys) { const H = this.hull; if (R.shut) { R.shut.k.push(...keys); return; } R.shut = { k: keys, set visible(v) { for (const k of this.k) H.show(k, v); } }; }
  /** indoors, a shop that isn't furnished yet is a painted window too */
  shut() { this.fronts = []; for (const R of this.rooms) { const P = R.out; if (!P || R.leaf || R.shut) continue; const g = new GB(), v = (x, y, z) => [R.x + R.tx * x + R.nx * z, y, R.z + R.tz * x + R.nz * z], a = .02, b = R.w - .02, y1 = R.fy + 3.31; g.quad(v(a, R.fy + .02, -.04), v(b, R.fy + .02, -.04), v(b, y1, -.04), v(a, y1, -.04), [0, 0, 1, 1], col(palette(R).a), 1, [K.pane, 2.02 + R.seed % 95 / 100]); const m = new THREE.Mesh(g.build(), this.hull.mat); m.visible = false; m.name = 'shut'; m.userData.sea = 1; this.scene.add(m); this.fronts.push([m, R, P]); } }
  /** boats and swimmers go round her, and the terminal has walls */
  solids() { for (let s = 0; s < LEN; s += 25) { const w = Math.max(beam(s + 6, 3), beam(s + 19, 3)), [x0, z0] = at(-w, Math.min(LEN, s + 25)), [x1, z1] = at(w, s); solid(x0, z0, x1, z1, 62); } }
  // ---- cabin doors that open when you come near
  doorsMesh() {
    const g = new GB(), b = (x, y, z, sx, sy, sz, c, em = 0) => g.cube(x, y, z, sx, sy, sz, col(c), em); b(0, 1.06, 0, 1.06, 2.12, .034, '#6a4630', .03); for (const s of [-1, 1]) { for (const [y, h] of [[.62, .86], [1.56, .8]]) { b(0, y, s * .0195, .74, h, .008, '#4f3222', .03); b(0, y, s * .0235, .68, h - .06, .012, '#7a5236', .04); } b(.41, 1.02, s * .022, .05, .2, .01, '#d8b46a', .3); b(.36, 1.02, s * .042, .15, .022, .022, '#e8c88a', .3); b(0, 1.56, s * .031, .03, .03, .01, '#f4e2b0', .5); b(-.47, 1.06, s * .02, .012, 2.0, .009, '#2fd0ff', 1.1); }
    const j = new GB(), J = (x, y, z, sx, sy, sz, c, em = 0) => j.cube(x, y, z, sx, sy, sz, col(c), em); for (const s of [-1, 1]) J(s * .555, 1.075, 0, .05, 2.15, .13, '#5a3a26', .03); J(0, 2.15, 0, 1.16, .05, .13, '#5a3a26', .03); J(0, .006, 0, 1.06, .008, .12, '#b89a5a', .1);
    this.jambs = new THREE.InstancedMesh(j.build(), this.hull.mat, 260); this.jambs.name = 'cabin door frames'; for (const m of [this.jambs]) { m.frustumCulled = false; m.count = 0; m.visible = false; m.userData.sea = 1; this.scene.add(m); }
    this.leafs = new THREE.InstancedMesh(g.build(), this.hull.mat, 260); this.leafs.frustumCulled = false; this.leafs.count = 0; this.leafs.visible = false; this.leafs.name = 'cabin doors'; this.leafs.userData.sea = 1; this.root.userData.sea = 1; this.scene.add(this.leafs); this.M = new THREE.Matrix4();
  }
  stepDoors(dt) {
    const f = this.foot, M = this.M; let n = 0; for (const H of this.inner.live) { if (!H.b?.ship || !H.kids?.length) continue; for (const R of H.kids) {
      if (!R.leaf || n > 258) continue; const D = R.dw ||= this.doorway(R), d = Math.hypot(f.x - D.x, f.z - D.z), on = d < 1.75 && Math.abs(f.y - R.fy) < 1 && R.built && R.shown && this.S.foot || d < .75 && Math.abs(f.y - R.fy) < 1 || !!R.gst; R.o = R.o || 0; const o0 = R.o; R.ov = clamp((R.ov || 0) + (on ? 1 : -1) * dt * 9, R.o <= 0 && !on ? 0 : -1, 1); R.o = clamp(R.o + (on ? Math.max(0, R.ov) : Math.min(0, R.ov)) * dt * 2.6, 0, 1); if (o0 === 0 && R.o > 0) { this.snd.tick?.(); this.snd.swing?.(); } else if (o0 > 0 && R.o === 0) this.snd.thud?.(.09); const q = R.built?.doors[0]; if (q) q.hw = R.o > .6 ? .5 : 0;
      const e = R.o * R.o * (3 - 2 * R.o) * 1.46, c = Math.cos(e), s = Math.sin(e), ax = c * D.tx - s * D.nx, az = c * D.tz - s * D.nz; /* hinged on the side of the wall, and swings into the cabin */ M.set(ax, 0, s * D.tx + c * D.nx, D.x + (ax - D.tx) * .53, 0, 1, 0, R.fy + .012, az, 0, s * D.tz + c * D.nz, D.z + (az - D.tz) * .53, 0, 0, 0, 1); this.leafs.setMatrixAt(n, M); M.set(D.tx, 0, D.nx, D.x, 0, 1, 0, R.fy, D.tz, 0, D.nz, D.z, 0, 0, 0, 1); this.jambs.setMatrixAt(n++, M); } }
    this.leafs.count = this.jambs.count = n; this.leafs.instanceMatrix.needsUpdate = this.jambs.instanceMatrix.needsUpdate = true; const q = this.foot.room, H = q?.kids?.some?.(r => r.leaf) ? q : q?.leaf ? q.out : [...this.inner.live].find(r => r.cab && r.built), m = H?.built && this.aboard1?.mat(H); if (m) this.leafs.material = this.jambs.material = m; this.leafs.visible = this.jambs.visible = !!m && n > 0;
  }
  /** the middle of a cabin's doorway, and which way the door slides */
  doorway(R) { const H = R.out, side = R.face === 'E' ? 1 : -1; if (R.face === 'E' || R.face === 'W') { const X = R.face === 'E' ? R.X1 + .04 : R.X0 - .04, [x, z] = at(X, R.ds); return { x, z, tx: 0, tz: R.face === 'E' ? -1 : 1, nx: side, nz: 0 }; } const [x, z] = at(R.doorX, R.ds + (R.face === 'F' ? .04 : -.04)); return { x, z, tx: 1, tz: 0, nx: 0, nz: 1 }; }
  // ---- what has to be there right now
  want(R) {
    if (R.leaf && R.who === 's_pax' || R.who === 's_suite') person(R); const f = this.foot, o = new Set([R]), kids = H => { if (!H.kids.length) return; const c = H.reach || 9, l = H.kids.map(q => { const D = q.leaf ? q.dw ||= this.doorway(q) : null, dx = D ? D.x - f.x : Math.max(q.rect[0] - f.x, 0, f.x - q.rect[2]), dz = D ? D.z - f.z : Math.max(q.rect[1] - f.z, 0, f.z - q.rect[3]); return [Math.hypot(dx, dz), q]; }).filter(q => q[0] < c).sort((a, b) => a[0] - b[0]); for (const q of l.slice(0, H.reach ? 8 : 4)) o.add(q[1]); };
    const near = (q, d) => { const r = q.rect; return Math.hypot(Math.max(r[0] - f.x, 0, f.x - r[2]), Math.max(r[1] - f.z, 0, f.z - r[3])) < d; }; if (R.out) o.add(R.out); const H = R.kids.length ? R : R.out; if (H) kids(H); for (const q of R.see) { o.add(q); if (near(q, 12)) for (const p of q.see) if (p !== R && (p.sky || near(p, 16))) o.add(p); } if (R.out) for (const q of R.out.see) if (near(q, 30)) o.add(q); if (this.flight1?.on) for (const q of CARE ? [this.pent.hall] : [this.pent.lo, this.pent.hall, this.pent.up, this.pent.ter]) o.add(q); if (this.voyage?.at !== 'dock') { o.delete(this.gangway); o.delete(this.term); } return [...o];
  }
  /** the room you are in, or the one the lift you are in is standing at */
  get here() { const R = this.foot.room, q = R?.lift ? R.car.bay?.R : R; return this.S.foot && q?.b?.ship ? q : null; }
  /** before the rooms are shown and hidden */
  step(dt) {
    const R = this.here, I = this.inner; if (R) { I.floor = { rooms: this.want(R) }; this.wasOn = 1; } else if (this.wasOn) { this.wasOn = 0; I.floor = null; } for (const [m, q, H] of this.fronts) m.visible = !!H.shown && !q.shown; this.stepDoors(dt); this.voyage.step(dt); this.live(dt); this.games.step(dt); this.aqua1.step(dt); this.party.step(dt); this.sky.step(dt); this.pent1.step(dt); this.flight1.step(dt); this.sale1.step(dt); this.spa1.step(dt); this.aboard1.step(dt); this.gala1.step(dt); this.shell1.step(dt); this.sail1.step(dt); this.sea1.step(dt); this.sound1.step(dt); this.bridge1.step(dt); this.fire1.step(dt); this.pier.port.step(dt, this.cam.position);
    if ((this.n = (this.n + 1) % 45) === 0) { const l = this.rooms.filter(q => q.built && !q.shown && q !== this.term); if (l.length > 14) l.sort((a, b) => (a.used || 0) - (b.used || 0)).slice(0, l.length - 14).forEach(q => I.drop(q)); } if (R) for (const q of I.floor.rooms) q.used = performance.now();
  }
  /** where the lift you are standing in can go */
  stops(R) { const c = R.core ?? 0; return this.lob[c].map((q, d) => q && { no: (d === 16 ? 16 : d) + '', what: DECKS[d][c] || DECKS[d][0], room: q, floor: { rooms: this.want(q) } }).filter(Boolean); }
}
Object.assign(Ship.prototype, LIFEABOARD);

// What's on the road in each city: colors, plates, taxi lamps, the stripes on buses and police cars, and how much there is of each.
// wheels.js and scooter.js build from it. sim.js can take c and p for its table: Object.assign(this.T[k], { c: FLEET.c[k], p: FLEET.p[k] }).
import { CITY } from './where.js';

/** c: paint, one picked at random. p: how likely. plate: [plate, letters] by kind, or '*' for the rest. taxi: roof lamp, the word behind the windscreen, a line along the doors or null
 *  bus: the broad band, the thin one, the sign in front. police: the broad band, the thin one. box: the box on the back of a delivery scooter, and the rider's jacket */
const FLEETS = {
  taipei: {
    c: { taxi: ['#f5b81a'], sedan: ['#e6e8ea', '#17191d', '#8d959c', '#3a4d66', '#7a2226', '#c9ccd0'], van: ['#3f6f9f', '#e9ebea', '#5f7f6a'], bus: ['#eef0ee', '#c9dbe6'], scoot: ['#c8352c', '#e8e6df', '#2a2c33', '#5b7fa3', '#7fb2a0', '#e0a83a'], coupe: ['#c81e3a', '#23262e', '#e8ecf0', '#e0a83a', '#2a4ac8'], police: ['#c9ced6'] },
    p: { taxi: .27, sedan: .2, van: .1, bus: .05, scoot: .3, coupe: .05, police: .03 },
    plate: { '*': ['#f4f4f0', '#17181c'] }, taxi: { lamp: '#fff3c4', sign: '#ff3a1a', line: '#23252a' }, bus: { band: '#2a8a5a', thin: '#ffd31c', sign: '#ff9a1a' }, police: { band: '#2456c8', thin: '#ffffff' }, box: null },
  // orange taxis and the silver ones they're replacing. Blue buses for the long roads, green for the hills. The one-ton truck is always blue or white
  seoul: {
    c: { taxi: ['#c96a24', '#c96a24', '#c96a24', '#b9bec2', '#e4e6e6', '#1d1f23'], sedan: ['#e8eaea', '#e8eaea', '#17191d', '#17191d', '#6d7479', '#9aa1a6', '#2f3c50'], van: ['#2c5596', '#2c5596', '#e6e8e6'], bus: ['#2a5cab', '#2a5cab', '#3c8a3c', '#3c8a3c', '#c0322c'], scoot: ['#24262b', '#24262b', '#e4e4de', '#a82c26', '#3a4a5c'], coupe: ['#23262e', '#e8ecf0', '#7d8388', '#8a1f28'], police: ['#e6e9ec'] },
    p: { taxi: .2, sedan: .38, van: .13, bus: .09, scoot: .12, coupe: .04, police: .04 },
    plate: { '*': ['#f4f4f0', '#17181c'], taxi: ['#e8b820', '#17181c'], bus: ['#e8b820', '#17181c'], van: ['#f4f4f0', '#17181c'] }, taxi: { lamp: '#ffe2a0', sign: '#ff2a1a', line: null }, bus: { band: '#f0f2f0', thin: '#f0f2f0', sign: '#ffb03a' }, police: { band: '#1d4a9c', thin: '#f2c21a' }, box: ['#2ab8b0', '#23272c'] },
  // one color to a taxi company. Blue plates, and green ones for anything electric. Half the couriers are in yellow
  shanghai: {
    c: { taxi: ['#4fb4bc', '#4fb4bc', '#4fb4bc', '#d9a62c', '#d9a62c', '#e6e8e6', '#1f4a94', '#a82c2a'], sedan: ['#e8eaea', '#e8eaea', '#17191d', '#17191d', '#8d959c', '#4a4f56', '#6a2a2c', '#c8b896'], van: ['#2f5088', '#e6e8e6', '#e6e8e6'], bus: ['#e6ebec', '#e6ebec', '#cfdfe8'], scoot: ['#24262b', '#e4e4de', '#a83430', '#3a6a9c', '#8a8f94'], coupe: ['#23262e', '#e8ecf0', '#b03030', '#5a7a9a'], police: ['#e6e9ec'] },
    p: { taxi: .17, sedan: .38, van: .08, bus: .07, scoot: .24, coupe: .04, police: .02 },
    plate: { '*': ['#1f4ea6', '#f4f4f0'], taxi: ['#8fd0a0', '#17181c'], bus: ['#8fd0a0', '#17181c'], van: ['#e8b820', '#17181c'], police: ['#f4f4f0', '#17181c'] }, taxi: { lamp: '#f4f8ff', sign: '#2aff6a', line: null }, bus: { band: '#1f5fb0', thin: '#4fa84a', sign: '#ff5a2a' }, police: { band: '#1f3f9a', thin: '#1f3f9a' }, box: ['#f2bc12', '#f2bc12'] },
};
export const FLEET = FLEETS[CITY];
export const plateOf = k => FLEET.plate[k] || FLEET.plate['*'];

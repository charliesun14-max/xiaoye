// Stand-in coordinates for Seoul and Shanghai on the Taipei map, for as long as a city has none of its own.
const H = Math.PI / 2, R = [[53, 127], [-362, -30], [-364, 40], [-40, 215], [-190, 84], [-75, -90], [-230, -124], [-150, 90], [242, -9], [8, 40], [50, -170], [-34, -94], [104, -130], [96, 212], [-72, -40]];
const PLACE = { arrive: [21, 14], laundry: [-75, -90], sewoon: [-190, 84], callout: [96, 212], lathe: [8, 40], walk: [-72, -40], fishmkt: [-362, -30], pocha: [-40, 215], mapo: [53, 127], lane: [-75, -90], laneEnd: [-34, -94], noodle: [-150, 90], ferryW: [-190, 14], ferryE: [-392, -164.8], creek: [104, -130], whouse: [-362, -30], dock: [-364, 40], bund: [8, 40], customs: [-72, -40], shiliupu: [96, 212], office: [-230, -124] };
const CARS = { arrive: [21, 9.6, H], call: [-61, 10.3, H], cold: [-150, 9.6, -H], mapo: [9.6, 47, 0], truck: [-190.5, 9.7, H], creek: [-47, 10.3, H], dock: [-47, 10.3, H], ferry: [-386, 3.6, H] };
export async function stand(city) {
  const M = await import(`../../game/js/${city}.js`), S = M[`SPOTS_${city.toUpperCase()}`]; let made = 0; Object.entries(S).forEach(([k, p], i) => { if (p[0] || p[1]) return; [p[0], p[1]] = PLACE[k] || R[i % R.length]; made++; }); for (const k in M.P) { const p = M.P[k]; if (p[0] || p[1]) continue; const c = CARS[k] || CARS.arrive; for (let i = 0; i < 3; i++) p[i] = c[i]; made++; } return made;
}

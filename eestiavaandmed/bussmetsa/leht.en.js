// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Bussiga metsa: RMK jalgsirajad, mille lähedal on bussi- või rongipeatus. Kaardi ja otsingu teeb yhis/kohad.js, andmed ja kirjeldused yhis/rmk.js
let paev = 0; const PAEVAL = ['on a weekday', 'on a Saturday', 'on a Sunday'];
/** Lähim peatus, kust valitud päeval midagi väljub. */
const peatus = r => r[5].o.b?.find(b => b[2 + paev] > 0), jaota = r => { const d = peatus(r)?.[1] ?? 9e9; r[2] = d <= 500 ? 0 : d <= 1000 ? 1 : d <= 2000 ? 2 : -1; };
const LEHT = {
  markus: rmkMarkus, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'buss', varv: '#2e7d32', nimetus: ['trail', 'trails'], raadius: 25, siia: ['bussiga', 'matk', 'loomad'], lood: true, juhu: 'Random trail', yhes: true, ryhmad: [['Stop within 500 m', 'Stop within 500 m', '#1b7a3d'], ['Stop 500 m to 1 km away', 'Stop 500 m to 1 km away', '#7fa51c'], ['Stop 1 to 2 km away', 'Stop 1 to 2 km away', '#d9730d']], kaardile: rmkKaart, valitud: rmkJoon,
  valikuNimi: 'Day', valikud: [['0', 'Weekday'], ['1', 'Saturday'], ['2', 'Sunday']], vali: (v, K) => { paev = +v; K.forEach(jaota); }, filtrid: [['lyhi', 'Up to 5 km', r => r[5].o.k <= 5], ['ring', 'Loop', r => r[5].o.f.includes('r')], ['tihe', 'At least 5 buses', r => peatus(r)?.[2 + paev] >= 5]],
  andmed: async () => { const d = await rmkKohad((l, o) => l < 2 && o.b ? 0 : -1); d.k.forEach(jaota); return d; },
  pea: K => ['Which trails can you reach by bus?', `${PAEVAL[paev][0].toUpperCase() + PAEVAL[paev].slice(1)}, ${nf(K.filter(r => r[2] >= 0).length)} trails have a stop within 2 km.`],
  algus: () => 'Pick a day and see which trails you can reach by bus or train. The distance from the stop is a straight line; along the road it is longer.',
  algusLisa: K => { const L = K.map((r, i) => [i, r]).filter(([, r]) => sobib(r)).sort((a, b) => peatus(a[1])[1] - peatus(b[1])[1]).slice(0, 12); return L.length ? `<h2>Trails with the nearest stops</h2><ul class="kohad">${L.map(([i, r]) => { const b = peatus(r); return rida(i, nimi(r), `Stop ${b[0]}, ${reisi(b[2 + paev])}`, vm(b[1])); }).join('')}</ul>` : '<p class="suur">There is no such trail.<small>Remove some of the filters.</small></p>'; },
  koht: (r, { o }) => rmkArvud([['Trail length', o.k && rmkKm(o.k)], ['Phase', o.f.includes('r') && 'loop']]) + `<h2>Stops near the trail <small>Departures per day</small></h2><table class="hinnad"><thead><tr><th scope="col">Stop</th><th scope="col">Weekday</th><th scope="col">Saturday</th><th scope="col">Sunday</th></tr></thead><tbody>${o.b.map(b => `<tr><th scope="row">${esc(b[0])}${b[5] ? ' (train)' : ''}<small>${vm(b[1])}</small></th><td>${nf(b[2])}</td><td>${nf(b[3])}</td><td>${nf(b[4])}</td></tr>`).join('')}</tbody></table>` + rmkInfo(o, [], 'Stop'),
};

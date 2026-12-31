// Bussiga metsa: RMK jalgsirajad, mille lähedal on bussi- või rongipeatus. Kaardi ja otsingu teeb yhis/kohad.js, andmed ja kirjeldused yhis/rmk.js
let paev = 0; const PAEVAL = ['tööpäeval', 'laupäeval', 'pühapäeval'];
/** Lähim peatus, kust valitud päeval midagi väljub. */
const peatus = r => r[5].o.b?.find(b => b[2 + paev] > 0), jaota = r => { const d = peatus(r)?.[1] ?? 9e9; r[2] = d <= 500 ? 0 : d <= 1000 ? 1 : d <= 2000 ? 2 : -1; };
const LEHT = {
  markus: rmkMarkus, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'buss', varv: '#2e7d32', nimetus: ['rada', 'rada'], raadius: 25, siia: ['bussiga', 'matk', 'loomad'], lood: true, juhu: 'Juhuslik rada', yhes: true, ryhmad: [['Peatus kuni 500 m', 'Peatus kuni 500 m', '#1b7a3d'], ['Peatus 500 m kuni 1 km', 'Peatus 500 m kuni 1 km', '#7fa51c'], ['Peatus 1 kuni 2 km', 'Peatus 1 kuni 2 km', '#d9730d']], kaardile: rmkKaart, valitud: rmkJoon,
  valikuNimi: 'Päev', valikud: [['0', 'Tööpäev'], ['1', 'Laupäev'], ['2', 'Pühapäev']], vali: (v, K) => { paev = +v; K.forEach(jaota); }, filtrid: [['lyhi', 'Kuni 5 km', r => r[5].o.k <= 5], ['ring', 'Ringrada', r => r[5].o.f.includes('r')], ['tihe', 'Vähemalt 5 bussi', r => peatus(r)?.[2 + paev] >= 5]],
  andmed: async () => { const d = await rmkKohad((l, o) => l < 2 && o.b ? 0 : -1); d.k.forEach(jaota); return d; },
  pea: K => ['Millise rajani pääseb bussiga?', `${nf(K.filter(r => r[2] >= 0).length)} raja lähedal peatub ${PAEVAL[paev]} buss või rong: peatus on linnulennult kuni 2 km kaugusel.`],
  algus: () => 'Vali päev ja vaata, millise matka- või õpperaja algusesse pääseb bussi või rongiga. Kaugus peatusest on linnulennult, mööda teed on see pikem.',
  algusLisa: K => { const L = K.map((r, i) => [i, r]).filter(([, r]) => sobib(r)).sort((a, b) => peatus(a[1])[1] - peatus(b[1])[1]).slice(0, 12); return L.length ? `<h2>Rajad, mille peatus on kõige lähemal</h2><ul class="kohad">${L.map(([i, r]) => { const b = peatus(r); return rida(i, nimi(r), `Peatus ${b[0]}, ${reisi(b[2 + paev])}`, vm(b[1])); }).join('')}</ul>` : '<p class="suur">Sellist rada ei ole.<small>Võta mõni valik maha.</small></p>'; },
  koht: (r, { o }) => rmkArvud([['Raja pikkus', o.k && rmkKm(o.k)], ['Kuju', o.f.includes('r') && 'ringrada']]) + `<h2>Peatused raja lähedal <small>Väljumisi päevas</small></h2><table class="hinnad"><thead><tr><th scope="col">Peatus</th><th scope="col">Tööpäev</th><th scope="col">Laupäev</th><th scope="col">Pühapäev</th></tr></thead><tbody>${o.b.map(b => `<tr><th scope="row">${esc(b[0])}${b[5] ? ' (rong)' : ''}<small>${vm(b[1])}</small></th><td>${nf(b[2])}</td><td>${nf(b[3])}</td><td>${nf(b[4])}</td></tr>`).join('')}</tbody></table>` + rmkInfo(o, [], 'Peatus'),
};

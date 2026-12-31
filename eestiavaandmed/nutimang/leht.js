// RMK nutimängud: rajad ja külastuskeskused, kus saab telefoniga mängida. Kaardi ja otsingu teeb yhis/kohad.js, andmed ja kirjeldused yhis/rmk.js
const LEHT = {
  markus: rmkMarkus, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'telefon', varv: '#6a4fc0', nimetus: ['nutimäng', 'nutimängu'], raadius: 40, siia: ['matk', 'loomad', 'bussiga', 'muistne'], lood: true, juhu: 'Juhuslik mäng', yhes: true, ryhmad: [['Õpperajad', 'Õpperada', '#6a4fc0'], ['Matkarajad', 'Matkarada', '#2e7d32'], ['Muud kohad', 'Muu koht', '#c2581a']], kaardile: rmkKaart, valitud: rmkJoon,
  andmed: () => rmkKohad((l, o) => !o.N ? -1 : l === 1 ? 0 : l === 0 ? 1 : 2), filtrid: [['lyhi', 'Kuni 3 km', r => r[5].o.k <= 3], ['buss', 'Bussiga kohale', r => r[5].o.b?.[0]?.[1] <= 2000]],
  pea: K => ['Kus saab metsas telefoniga mängida?', `Nutimäng on ${nf(K.length)} raja, külastuskeskuse ja lõkkekoha juures.`],
  algus: () => 'Nutimängus viib telefon sind mööda rada ja küsib igas punktis midagi looduse kohta. Enamik mänge töötab rakenduses Loquiz, mille saab telefoni rakenduste poest. Mängu parooli või ruutkoodi leiad kohapealt infotahvlilt.',
  algusLisa: K => { const L = K.map((r, i) => [i, r]).filter(([, r]) => sobib(r) && r[5].o.k).sort((a, b) => a[1][5].o.k - b[1][5].o.k); return L.length ? `<h2>Lühemad rajad eespool</h2><ul class="kohad">${L.map(([i, r]) => rida(i, nimi(r), asukoht(r[4]), rmkKm(r[5].o.k))).join('')}</ul>` : ''; },
  koht: (r, { o }) => rmkArvud([['Raja pikkus', o.k && rmkKm(o.k)]]) + `<dl class="selgitus rmk"><div><dt>Milline mäng see on?</dt><dd>${rmkTekst(o, 'N')}</dd></div></dl>` + rmkInfo(o, [], 'Nutimäng'),
};

// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// RMK nutimängud: rajad ja külastuskeskused, kus saab telefoniga mängida. Kaardi ja otsingu teeb yhis/kohad.js, andmed ja kirjeldused yhis/rmk.js
const LEHT = {
  markus: rmkMarkus, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'telefon', varv: '#6a4fc0', nimetus: ['phone game', 'phone games'], raadius: 40, siia: ['matk', 'loomad', 'bussiga', 'muistne'], lood: true, juhu: 'Random game', yhes: true, ryhmad: [['Nature trails', 'Nature trail', '#6a4fc0'], ['Hiking trails', 'Hiking trail', '#2e7d32'], ['Other places', 'Other place', '#c2581a']], kaardile: rmkKaart, valitud: rmkJoon,
  andmed: () => rmkKohad((l, o) => !o.N ? -1 : l === 1 ? 0 : l === 0 ? 1 : 2), filtrid: [['lyhi', 'Up to 3 km', r => r[5].o.k <= 3], ['buss', 'By bus and train', r => r[5].o.b?.[0]?.[1] <= 2000]],
  pea: K => ['Where can you play a phone game in the forest?', `There is a phone game at ${nf(K.length)} trails, visitor centres and campfire sites.`],
  algus: () => 'In a phone game, your phone leads you along the trail and asks a question about nature at every point. Most games run in the Loquiz app, which you can get from your phone’s app store. The game password or QR code is on the information board at the site.',
  algusLisa: K => { const L = K.map((r, i) => [i, r]).filter(([, r]) => sobib(r) && r[5].o.k).sort((a, b) => a[1][5].o.k - b[1][5].o.k); return L.length ? `<h2>Shorter trails first</h2><ul class="kohad">${L.map(([i, r]) => rida(i, nimi(r), asukoht(r[4]), rmkKm(r[5].o.k))).join('')}</ul>` : ''; },
  koht: (r, { o }) => rmkArvud([['Trail length', o.k && rmkKm(o.k)]]) + `<dl class="selgitus rmk"><div><dt>What kind of game is it?</dt><dd>${rmkTekst(o, 'N')}</dd></div></dl>` + rmkInfo(o, [], 'Phone game'),
};

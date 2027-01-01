// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kuhu metsa pääseb ratastooliga: kohad, mille kohta RMK on selle märkinud. Kaardi ja otsingu teeb yhis/kohad.js, andmed ja kirjeldused yhis/rmk.js
const LEHT = {
  markus: rmkMarkus, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'ratastool', varv: '#1766c2', nimetus: ['place', 'places'], raadius: 40, siia: ['matk', 'bussiga', 'suplus', 'loomad'], lood: true, juhu: 'Random place', ryhmad: [['Trails', 'Trail', '#1766c2'], ['Campfire sites and campsites', 'Campfire site or campsite', '#c0392b'], ['Visitor centres', 'Visitor centre', '#7a4fb0'], ['Other places', 'Other place', '#2e7d32']], kaardile: rmkKaart, valitud: rmkJoon,
  andmed: () => rmkKohad((l, o) => !o.f.includes('L') ? -1 : l < 4 ? 0 : l === 4 || l === 5 ? 1 : l === 10 ? 2 : 3), filtrid: [['kirj', 'A detailed description', r => !!r[5].o.L]],
  pea: K => ['Where can you go in the forest by wheelchair?', `RMK, the State Forest Management Centre, lists ${nf(K.length)} such places.`],
  algus: () => 'RMK has marked these places as wheelchair accessible. Always read the description too: in some places only part of the trail is good, in others you need a helper, and in winter the trail may be impassable.',
  algusLisa: K => { const L = K.map((r, i) => [i, r]).filter(([, r]) => sobib(r) && r[2] === (ryhm === '' ? 0 : +ryhm)).sort((a, b) => a[1][3].localeCompare(b[1][3], 'et')); return `<h2>${LEHT.ryhmad[ryhm === '' ? 0 : +ryhm][0]}</h2><ul class="kohad">${L.map(([i, r]) => rida(i, nimi(r), asukoht(r[4]), '')).join('')}</ul>`; },
  koht: (r, { o }) => `<dl class="selgitus rmk"><div><dt>How accessible is it?</dt><dd>${rmkTekst(o, 'L') || 'RMK has marked this place as wheelchair accessible, but there is no detailed description. Ask an RMK visitor centre before you go.'}</dd></div></dl>` + rmkInfo(o, [], 'By wheelchair'),
};

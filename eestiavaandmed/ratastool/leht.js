// Kuhu metsa pääseb ratastooliga: kohad, mille kohta RMK on selle märkinud. Kaardi ja otsingu teeb yhis/kohad.js, andmed ja kirjeldused yhis/rmk.js
const LEHT = {
  markus: rmkMarkus, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'ratastool', varv: '#1766c2', nimetus: ['koht', 'kohta'], raadius: 40, siia: ['matk', 'bussiga', 'suplus', 'loomad'], lood: true, juhu: 'Juhuslik koht', ryhmad: [['Rajad', 'Rada', '#1766c2'], ['Lõkkekohad ja telkimisalad', 'Lõkkekoht või telkimisala', '#c0392b'], ['Külastuskeskused', 'Külastuskeskus', '#7a4fb0'], ['Muud kohad', 'Muu koht', '#2e7d32']], kaardile: rmkKaart, valitud: rmkJoon,
  andmed: () => rmkKohad((l, o) => !o.f.includes('L') ? -1 : l < 4 ? 0 : l === 4 || l === 5 ? 1 : l === 10 ? 2 : 3), filtrid: [['kirj', 'Täpsema kirjeldusega', r => !!r[5].o.L]],
  pea: K => ['Kuhu metsa pääseb ratastooliga?', `RMK kaardil on ${nf(K.length)} sellist kohta.`],
  algus: () => 'Need kohad on RMK märkinud ratastooliga ligipääsetavaks. Loe alati ka kirjeldust: mõnes kohas on hea rada ainult osal teest, mõnes on vaja abilist ja talvel võib rada olla läbimatu.',
  algusLisa: K => { const L = K.map((r, i) => [i, r]).filter(([, r]) => sobib(r) && r[2] === (ryhm === '' ? 0 : +ryhm)).sort((a, b) => a[1][3].localeCompare(b[1][3], 'et')); return `<h2>${LEHT.ryhmad[ryhm === '' ? 0 : +ryhm][0]}</h2><ul class="kohad">${L.map(([i, r]) => rida(i, nimi(r), asukoht(r[4]), '')).join('')}</ul>`; },
  koht: (r, { o }) => `<dl class="selgitus rmk"><div><dt>Kuidas ratastooliga pääseb?</dt><dd>${rmkTekst(o, 'L') || 'RMK on märkinud, et siia pääseb ratastooliga, aga täpsemat kirjeldust ei ole. Küsi enne minekut RMK külastuskeskusest üle.'}</dd></div></dl>` + rmkInfo(o, [], 'Ratastooliga'),
};

// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Öö metsas: RMK metsaonnid, metsamajad ja telkimiskohad. Kaardi ja otsingu teeb yhis/kohad.js, andmed ja kirjeldused yhis/rmk.js
const RYHMAD = [['Forest cabins', 'Forest cabin', '#2e7d32'], ['Forest houses', 'Forest house', '#1766c2'], ['Campsites', 'Campsite', '#7a4fb0'], ['Other places to camp', 'Camping site', '#c2581a']], lipp = (r, t) => [...t].some(c => r[5].o.f.includes(c));
const HIND = ['Free', 'Paid', 'Free', 'Free'], KORD = ['The cabin is open to everyone and cannot be booked. RMK asks you to stay one night and make room for others.', 'The house is locked. You need to book it with RMK first.', '', ''];
const LEHT = {
  markus: rmkMarkus, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'telk', varv: '#2e7d32', nimetus: ['place to stay', 'places to stay'], raadius: 25, siia: ['matk', 'loomad', 'oo', 'bussiga'], lood: true, juhu: 'Random place', ryhmad: RYHMAD, margid: ['kula', 'kodu', 'telk', 'telk'], kaardile: rmkKaart,
  andmed: () => rmkKohad((l, o) => l === 6 ? 0 : l === 7 ? 1 : l === 5 ? 2 : o.t || o.f.includes('O') ? 3 : -1), filtrid: [['ahi', 'Stove or fireplace', r => lipp(r, 'h')], ['kat', 'Shelter', r => lipp(r, 'a') || r[2] < 2], ['vesi', 'Water nearby', r => lipp(r, 'W')], ['wc', 'Toilet', r => lipp(r, 'q')]],
  pea: K => { const n = i => K.filter(r => r[2] === i).length; return ['Where can you spend a night in the forest?', `${n(0)} free forest cabins, ${n(1)} forest houses and ${n(2) + n(3)} places to camp.`]; },
  algus: () => 'A forest cabin is free to stay in. The door is open and you cannot book it, so someone may already be there. A forest house costs money and must be booked first.',
  algusLisa: K => `<h2>Forest cabins</h2><ul class="kohad">${K.map((r, i) => [i, r]).filter(([, r]) => r[2] === (ryhm === '' ? 0 : +ryhm) && sobib(r)).sort((a, b) => a[1][3].localeCompare(b[1][3], 'et')).slice(0, 30).map(([i, r]) => rida(i, nimi(r), asukoht(r[4]), lipp(r, 'h') ? 'stove or fireplace' : '')).join('')}</ul>`.replace('Forest cabins', RYHMAD[ryhm === '' ? 0 : +ryhm][0]),
  koht: (r, { o }) => rmkArvud([['Price', HIND[r[2]]], ['Sleeps', o.i], ['Tents', o.t && `up to ${o.t}`], ['Camping', !o.t && r[2] > 1 && 'Allowed']]) + (KORD[r[2]] ? `<p>${KORD[r[2]]}</p>` : '') + rmkInfo(o),
};

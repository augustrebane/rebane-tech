// Öö metsas: RMK metsaonnid, metsamajad ja telkimiskohad. Kaardi ja otsingu teeb yhis/kohad.js, andmed ja kirjeldused yhis/rmk.js
const RYHMAD = [['Metsaonnid', 'Metsaonn', '#2e7d32'], ['Metsamajad', 'Metsamaja', '#1766c2'], ['Telkimisalad', 'Telkimisala', '#7a4fb0'], ['Muud telkimiskohad', 'Telkimiskoht', '#c2581a']], lipp = (r, t) => [...t].some(c => r[5].o.f.includes(c));
const HIND = ['Tasuta', 'Tasuline', 'Tasuta', 'Tasuta'], KORD = ['Onn on kõigile avatud ja kohta kinni panna ei saa. RMK palub jääda üheks ööks ja teha ruumi ka teistele.', 'Majal on uks lukus. Maja tuleb enne RMK juures broneerida.', '', ''];
const LEHT = {
  markus: rmkMarkus, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'telk', varv: '#2e7d32', nimetus: ['ööbimiskoht', 'ööbimiskohta'], raadius: 25, siia: ['matk', 'loomad', 'oo', 'bussiga'], lood: true, juhu: 'Juhuslik koht', ryhmad: RYHMAD, margid: ['kula', 'kodu', 'telk', 'telk'], kaardile: rmkKaart,
  andmed: () => rmkKohad((l, o) => l === 6 ? 0 : l === 7 ? 1 : l === 5 ? 2 : o.t || o.f.includes('O') ? 3 : -1), filtrid: [['ahi', 'Ahi või kamin', r => lipp(r, 'h')], ['kat', 'Varjualune', r => lipp(r, 'a') || r[2] < 2], ['vesi', 'Vesi lähedal', r => lipp(r, 'W')], ['wc', 'Käimla', r => lipp(r, 'q')]],
  pea: K => { const n = i => K.filter(r => r[2] === i).length; return ['Kus saab metsas ööbida?', `${n(0)} tasuta metsaonni, ${n(1)} metsamaja ja ${n(2) + n(3)} telkimiskohta.`]; },
  algus: () => 'Metsaonnis võib ööbida tasuta. Uks on lahti ja kohta kinni panna ei saa, seega võib keegi juba ees olla. Metsamaja on tasuline ja tuleb enne broneerida.',
  algusLisa: K => `<h2>Metsaonnid</h2><ul class="kohad">${K.map((r, i) => [i, r]).filter(([, r]) => r[2] === (ryhm === '' ? 0 : +ryhm) && sobib(r)).sort((a, b) => a[1][3].localeCompare(b[1][3], 'et')).slice(0, 30).map(([i, r]) => rida(i, nimi(r), asukoht(r[4]), lipp(r, 'h') ? 'ahi või kamin' : '')).join('')}</ul>`.replace('Metsaonnid', RYHMAD[ryhm === '' ? 0 : +ryhm][0]),
  koht: (r, { o }) => rmkArvud([['Hind', HIND[r[2]]], ['Magamiskohti', o.i], ['Telke', o.t && `kuni ${o.t}`], ['Telkimine', !o.t && r[2] > 1 && 'Lubatud']]) + (KORD[r[2]] ? `<p>${KORD[r[2]]}</p>` : '') + rmkInfo(o),
};

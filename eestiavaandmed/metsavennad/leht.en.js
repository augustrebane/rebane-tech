// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Metsavendade punkrid ja lahingud (kohad.json teeb tooriistad/avaandmed/sojajaljed.py; kaart ja otsing yhis/kohad.js)
const LEHT = {
  ikoon: 'punker', margid: ['moogad', 'punker'], varv: '#3d5a3a', nimetus: ['place', 'places'], raadius: 20, siia: ['parand', 'vanad:1935', 'fotod'], juhu: 'Random story', lood: true, omalugu: true,
  ryhmad: [['Battles', 'Battle', '#b3261e'], ['Bunkers', 'Bunker', '#3d5a3a']],
  andmed: async () => { const d = await kakskeelsed(); d.k.forEach(r => { if (r[5].j) r[5].l = r[2] ? 'Bunker with a story' : ''; }); return d; },
  koht: (r, d) => lahinguLugu(d) + parandiKoht(d), avanes: (r, d, kehtib) => parandiLugu(d, kehtib), markus: r => meie(r[5].a),
  algus: K => `After the war about 15,000 forest brothers hid in Estonia’s forests. The map shows ${nf(K.filter(r => r[2]).length)} bunker sites and ten well-known battles.`,
  algusLisa: () => faktiread([['Forest brothers killed 1944–1953', '1495'], ['People arrested 1944–1953', '9870'], ['Killed on the Soviet side 1946–1956', '891'], ['The last forest brother died', '1978']]) + '<p class="mut">The numbers come from Soviet security reports.</p>',
};

// Metsavendade punkrid ja lahingud (kohad.json teeb tooriistad/avaandmed/sojajaljed.py; kaart ja otsing yhis/kohad.js)
const LEHT = {
  ikoon: 'punker', margid: ['moogad', 'punker'], varv: '#3d5a3a', nimetus: ['koht', 'kohta'], raadius: 20, siia: ['parand', 'vanad:1935', 'fotod'], juhu: 'Juhuslik lugu', lood: true, omalugu: true,
  ryhmad: [['Lahingud', 'Lahing', '#b3261e'], ['Punkrid', 'Punker', '#3d5a3a']],
  andmed: async () => { const d = await kakskeelsed(); d.k.forEach(r => { if (r[5].j) r[5].l = r[2] ? 'Punker, lugu olemas' : ''; }); return d; },
  koht: (r, d) => lahinguLugu(d) + parandiKoht(d), avanes: (r, d, kehtib) => parandiLugu(d, kehtib), markus: r => meie(r[5].a),
  algus: K => `Pärast sõda varjas end Eesti metsades umbes 15 000 metsavenda. Kaardil on ${nf(K.filter(r => r[2]).length)} punkri koht ja kümme tuntud lahingut.`,
  algusLisa: () => faktiread([['Tapetud metsavendi 1944–1953', '1495'], ['Vangistatud inimesi 1944–1953', '9870'], ['Hukkunuid Nõukogude poolel 1946–1956', '891'], ['Viimane metsavend suri', '1978']]) + '<p class="mut">Arvud on Nõukogude julgeoleku aruannetest.</p>',
};

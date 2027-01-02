// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Lahingud, piiramised ja ülestõusud Eestis (kohad.json teeb tooriistad/avaandmed/lahingud.py; kaart ja otsing yhis/kohad.js)
const LEHT = {
  ikoon: 'moogad', varv: '#84303f', nimetus: ['war event', 'war events'], raadius: 30, siia: ['vanad:1900', 'parand', 'moisad'], juhu: 'Random battle', lood: true, omalugu: true, liigiti: 'Nearest from each war',
  ryhmad: [['Ancient times and Middle Ages', 'Ancient times and Middle Ages', '#8a6200'], ['St George’s Night Uprising 1343–1345', 'St George’s Night Uprising', '#c8324a'], ['Livonian War 1558–1583', 'Livonian War', '#7b4bb3'], ['Swedish era and Great Northern War', 'Swedish era and Great Northern War', '#1f6fb2'], ['War of Independence 1918–1920', 'War of Independence', '#17181a'], ['Second World War', 'Second World War', '#3d7a45'], ['Other events', 'Other event', '#7a7f88']],
  andmed: kakskeelsed, koht: (r, d) => lahinguLugu(d), markus: r => meie(r[5].a), leid: r => [asukoht(r[4], 1), meie(r[5].a)].filter(Boolean).join(', '),
  algus: K => { const A = K.flatMap(r => meie(r[5].a).match(/\d{4}/g) || []); return `The map shows ${nf(K.length)} battles, sieges and other events. The oldest is from ${Math.min(...A)} and the newest from ${Math.max(...A)}. Choose a war or tap a mark.`; },
};

// Lahingud, piiramised ja ülestõusud Eestis (kohad.json teeb tooriistad/avaandmed/lahingud.py; kaart ja otsing yhis/kohad.js)
const LEHT = {
  ikoon: 'moogad', varv: '#84303f', nimetus: ['sõjasündmus', 'sõjasündmust'], raadius: 30, siia: ['vanad:1900', 'parand', 'moisad'], juhu: 'Juhuslik lahing', lood: true, omalugu: true, liigiti: 'Lähim igast sõjast',
  ryhmad: [['Muistne aeg ja keskaeg', 'Muistne aeg ja keskaeg', '#8a6200'], ['Jüriöö ülestõus 1343–1345', 'Jüriöö ülestõus', '#c8324a'], ['Liivi sõda 1558–1583', 'Liivi sõda', '#7b4bb3'], ['Rootsi aeg ja Põhjasõda', 'Rootsi aeg ja Põhjasõda', '#1f6fb2'], ['Vabadussõda 1918–1920', 'Vabadussõda', '#17181a'], ['Teine maailmasõda', 'Teine maailmasõda', '#3d7a45'], ['Muud sündmused', 'Muu sündmus', '#7a7f88']],
  andmed: kakskeelsed, koht: (r, d) => lahinguLugu(d), markus: r => meie(r[5].a), leid: r => [asukoht(r[4], 1), meie(r[5].a)].filter(Boolean).join(', '),
  algus: K => { const A = K.flatMap(r => meie(r[5].a).match(/\d{4}/g) || []); return `Kaardil on ${nf(K.length)} lahingut, piiramist ja muud sündmust. Vanim on aastast ${Math.min(...A)} ja hiliseim aastast ${Math.max(...A)}. Vali sõda või vajuta märgile.`; },
};

'use strict';
/* Taevaraud, 13. peatüki leiud (rpg/MAAILM7.md, „Esemed"): neli nimega eset ja see, kes neid pillab. Laetakse enne faili loot.js. Eriväed on failis loot7-eri.js, lood failis lugu7.js.
   Paariline on loot-nimega.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid. Väljad on samad mis failis loot5.js, aga
     saar: 7   kirje kuulub 13. peatüki paikadesse (Pealtkuulaja küla, Kuhjamaa, Seitsme tuuliku mägi, Suur tuulik). Mujal neid ei kuku, kaevus ainult siis, kui on juba leitud: ütleb L.saareKaal (loot.js) */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, S = { saar: 7, kood: 9 };      // kood 9: leht 1.51 (kood 8) ei tunne neid, varu on väljal seaded.varu9
const lisa = (tabel, uued) => { for (const id in uued) { if (tabel[id]) throw new Error('loot7 ' + id); tabel[id] = Object.assign({ id }, uued[id], S); } };

/* p: väe arvud kolme mälestuse kaupa, umbes 60%, 80% ja 100% */
lisa(L.nimega, {
  koodivars: { n: 'Koodivars', b: 'koot5', al: 59, m: [['kahjup', .8], ['joud', 1], ['uim', .6]], p: [[36], [48], [60]],
    teod: [{ k: 'pihta', n: 180 }, { k: 'tapa', t: ['koodimees'], n: 15 }], osad: [[['krit', .8]], [['elup', .8]]], kust: ['koodimees', 'molder', 'tiivajyri'],
    omanik: 'Laenati üheks päevaks. Peksti kaheksa talu vili ja üks naabrimees.', pilt: 'pikk kasepuust koodivars ja jäme tume varb nahkrihma otsas, varrel kulunud käekohad ja seitse sälku' },
  tuulelipp: { n: 'Tuulelipp', b: 'voo5', al: 59, w: 1.6, m: [['osav', .6], ['vaist', .8], ['liik', .5]], p: [[15], [20], [25]],
    teod: [{ k: 'poige', n: 120 }, { k: 'boss', id: 'molder', n: 1 }], osad: [[['kritk', .5]], [['elup', .7]]], kust: ['labahull', 'molder'],
    omanik: 'Istus katuseharjal. Vaatas alati sinna, kuhu teised ei tahtnud vaadata.', pilt: 'nahkvöö nooletupega, mille küljes on halliks pleekinud puust kala: lai saba, üks silmaauk ja raudvarras' },
  aganapeotais: { n: 'Aganapeotäis', b: 'raamat4', al: 59, m: [['tark', 1], ['loitsuk', 1], ['vagiT', .7]], p: [[72], [96], [120]],
    teod: [{ k: 'tapa', t: ['jutukott'], n: 40 }, { k: 'boss', id: 'molder', n: 1 }], osad: [[['taast', .8]], [['vagi', .8]]], kust: ['jutukott', 'suursuu'],
    omanik: 'Vili viidi ära. Aganad jäeti, sest keegi pidi ju jääma.', pilt: 'lapiline linane kott avatud suuga, täis kuldseid aganaid, mõni kõrs tõuseb õhku' },
  moldripoll: { n: 'Möldri põll', b: 'ryy9', raskus: 1, al: 59, m: [['elu', 1], ['visa', 1], ['vkoik', .8]], p: [[12], [16], [20]],
    teod: [{ k: 'pihta', n: 150 }, { k: 'boss', id: 'molder', n: 1 }], osad: [[['elup', .8]], [['vahem', .7]]], kust: ['molder', 'tiivajyri', 'labahull'],
    omanik: 'Seisis tormis nagu post. Mölder rippus selle küljes.', pilt: 'jahune linane põll üle halli särgi, rinnal suur tasku seitsme nööriotsaga, paelad seljal risti' }
});

/* Kes mida sagedamini pillab. L.tuuleKohad: mäletusraamat näitab neid alles siis, kui 13. peatüki paikades on käidud */
L.bossid.molder = 'Mölder'; L.nimegaSaak.suursuu = ['aganapeotais']; L.nimegaSaak.tiivajyri = ['koodivars', 'moldripoll'];
L.tuuleKohad = { molder: 1, suursuu: 1, tiivajyri: 1 };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

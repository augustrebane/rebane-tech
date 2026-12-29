/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot3.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 9. peatüki leiud (rpg/MAAILM3.md): neli nimega eset ja see, kes neid pillab. Laetakse enne faili loot.js. Eriväed on failis loot3-eri.js, lood failis lugu3.js.
   Paariline on loot-nimega.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid. Väljad on samad mis failis loot2.js, juures on:
     saar: 3   kirje kuulub lumistele aladele (9. peatükk). Need asuvad Loojasaarel, aga mujal saarel neid ei kuku: ütleb L.saareKaal (loot.js) */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, S = { saar: 3, kood: 5 };      // kood 5: leht 1.35–1.37 (kood 4) ei tunne neid, varu on väljal seaded.varu5
const lisa = (tabel, uued) => { for (const id in uued) { if (tabel[id]) throw new Error('loot3 ' + id); tabel[id] = Object.assign({ id }, uued[id], S); } };

/* p: väe arvud kolme mälestuse kaupa, umbes 60%, 80% ja 100% */
lisa(L.nimega, {
  uksepuu: { n: 'Door Bar', b: 'koot5', al: 48, m: [['kahjup', .7], ['kaitse', .8], ['elu', .8]], p: [[24, 130], [32, 175], [40, 220]],
    teod: [{ k: 'pihta', n: 150 }, { k: 'tapa', t: ['harmatanu'], n: 12 }], osad: [[['vahem', .8]], [['elup', .8]]], kust: ['ukselukk', 'harmatanu'],
    omanik: 'It went across the door from the inside, to keep the cold out. The cold knocked three times.', pilt: 'jäme tammepuust ukseriiv, mis on rauast keti otsas koodiks tehtud, üks külg paksus valges härmas' },
  rajalopp: { n: 'Trail’s End', b: 'vibu5', al: 48, m: [['kahjup', .6], ['osav', .9], ['vaist', .8]], p: [[4, 65], [4, 88], [4, 110]],
    teod: [{ k: 'poige', n: 120 }, { k: 'tapa', t: ['kannulkaija'], n: 20 }], osad: [[['krit', 1]], [['liik', .5]]], kust: ['viimanereis', 'kannulkaija'],
    omanik: 'The tracks ended in the middle of the open. The hunter stepped into the last one and waited.', pilt: 'hele saarepuust vibu, mille kaarel jookseb rida põletatud saapajälgi ja katkeb poole peal' },
  salgukepp: { n: 'Notched Staff', b: 'sau5', al: 48, m: [['kylmK', 1], ['loitsuk', .8], ['vagi', .8]], p: [[95], [125], [155]],
    teod: [{ k: 'st', st: 'jaat', n: 80 }, { k: 'boss', id: 'ukseta', n: 1 }], osad: [[['kylmp', 1]], [['vagiT', 1]]], kust: ['ukseta'],
    omanik: 'Seventeen notches. Where the last one is, waiting has rubbed the wood smooth.', pilt: 'pikk jääkepp, raudnael otsas, varrel seitseteist sälku, viimane teistest eraldi, sälkudes on jää' },
  ellisall: { n: 'Ell’s Shawl', b: 'pea6', raskus: 1, al: 48, m: [['elu', 1], ['vkoik', 1], ['eluT', .8]], p: [[24, 3], [32, 4], [40, 5]],
    teod: [{ k: 'samm', n: 8000 }, { k: 'boss', id: 'ukseta', n: 1 }], osad: [[['vahem', .7]], [['elup', .8]]], kust: ['lumi', 'ukseta'],
    omanik: 'It hung on an empty hook for three winters. Anyone who asked was told it was drying.', pilt: 'paks hall villane sall, mässitud ümber pea ja kaela, ühes otsas konksust veninud silmus' }
});

/* Kes mida sagedamini pillab. L.lumeKohad: mäletusraamat näitab neid alles siis, kui lumistel aladel on käidud */
L.bossid.ukseta = 'The One Left Outside'; L.nimegaSaak.viimanereis = ['rajalopp']; L.nimegaSaak.ukselukk = ['uksepuu'];
L.lumeKohad = { ukseta: 1, viimanereis: 1, ukselukk: 1 };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

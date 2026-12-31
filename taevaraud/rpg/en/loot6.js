/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot6.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 12. peatüki leiud (rpg/MAAILM6.md, „Esemed"): neli nimega eset ja see, kes neid pillab. Laetakse enne faili loot.js. Eriväed on failis loot6-eri.js, lood failis lugu6.js.
   Paariline on loot-nimega.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid. Väljad on samad mis failis loot5.js, aga
     saar: 6   kirje kuulub 12. peatüki paikadesse (Eikellegi kõrts, Tühi mõis, Kirjutuskambrid, Raamatukelder). Mujal neid ei kuku, kaevus ainult siis, kui on juba leitud: ütleb L.saareKaal (loot.js) */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, S = { saar: 6, kood: 8 };      // kood 8: leht 1.49–1.50 (kood 7) ei tunne neid, varu on väljal seaded.varu8
const lisa = (tabel, uued) => { for (const id in uued) { if (tabel[id]) throw new Error('loot6 ' + id); tabel[id] = Object.assign({ id }, uued[id], S); } };

/* p: väe arvud kolme mälestuse kaupa, umbes 60%, 80% ja 100% */
lisa(L.nimega, {
  kubjakepp: { n: 'Overseer’s Stick', b: 'nui4', al: 58, m: [['kahjup', .7], ['joud', 1], ['visa', .7]], p: [[24], [32], [40]],
    teod: [{ k: 'pihta', n: 180 }, { k: 'tapa', t: ['pitser'], n: 12 }], osad: [[['krit', .8]], [['elup', .8]]], kust: ['kolmepitseri', 'pitser', 'revident'],
    omanik: 'The overseer only struck those who stood still. Those who worked he could never catch.', pilt: 'jäme sarapuust kepp, koor peal, ülemine ots hammastega ära näritud, all raudvits' },
  tagauksekampsun: { n: 'Back-Door Jersey', b: 'ryy9', raskus: 1, al: 58, m: [['osav', 1], ['liik', .4], ['vkoik', .8]], p: [[.9], [1.2], [1.5]],
    teod: [{ k: 'poige', n: 120 }, { k: 'tapa', t: ['tindiplekk'], n: 25 }], osad: [[['kritk', .8]], [['elup', .8]]], kust: ['poolpertel', 'tindiplekk'],
    omanik: 'A visitor came in at the front, a jersey went out at the back. The two were never seen together.', pilt: 'hall silmkoeline kampsun valge ja tumesinise aiakirjaga, selg kulunud ja läikiv' },
  mustandinurk: { n: 'Draft Corner', b: 'raamat4', al: 58, m: [['tark', 1], ['loitsuk', 1], ['vagi', .8]], p: [[90], [120], [150]],
    teod: [{ k: 'st', st: 'uim', n: 80 }, { k: 'boss', id: 'revident', n: 1 }], osad: [[['taast', .8]], [['vagiT', .8]]], kust: ['kirjutaja', 'poolpertel', 'revident'],
    omanik: 'The sentence stopped at the words DO NOT. Everything else was copied out again.', pilt: 'rebitud paberinurk kahe papist kaane vahel, tindiplekk, üks suur sõna ja mahatõmmatud read' },
  liivatoos: { n: 'Sand Box', b: 'voo5', al: 58, w: 1.6, m: [['kahjup', .5], ['krit', .8], ['elu', .7]], p: [[30], [40], [50]],
    teod: [{ k: 'pihta', n: 150 }, { k: 'boss', id: 'revident', n: 1 }], osad: [[['kritk', .8]], [['vahem', .7]]], kust: ['revident', 'kolmepitseri', 'pitser'],
    omanik: 'Every empty line got a handful. The box was emptied twice a day.', pilt: 'must nahkvöö, küljes väike tinast toos, kaanes seitse auku, põhja all peotäis heledat liiva' }
});

/* Kes mida sagedamini pillab. L.liivaKohad: mäletusraamat näitab neid alles siis, kui 12. peatüki paikades on käidud */
L.bossid.revident = 'The Assessor'; L.nimegaSaak.poolpertel = ['tagauksekampsun', 'mustandinurk']; L.nimegaSaak.kolmepitseri = ['kubjakepp', 'liivatoos'];
L.liivaKohad = { revident: 1, poolpertel: 1, kolmepitseri: 1 };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

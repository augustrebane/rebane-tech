/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot5.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 11. peatüki leiud (rpg/MAAILM5.md, „Esemed"): neli nimega eset ja see, kes neid pillab. Laetakse enne faili loot.js. Eriväed on failis loot5-eri.js, lood failis lugu5.js.
   Paariline on loot-nimega.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid. Väljad on samad mis failis loot4.js, aga
     saar: 5   kirje kuulub 11. peatüki paikadesse (Kellata küla, Kellaaugud, tapul, Valukoda). Mujal neid ei kuku, kaevus ainult siis, kui on juba leitud: ütleb L.saareKaal (loot.js) */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, S = { saar: 5, kood: 7 };      // kood 7: leht 1.47–1.48 (kood 6) ei tunne neid, varu on väljal seaded.varu7
const lisa = (tabel, uued) => { for (const id in uued) { if (tabel[id]) throw new Error('loot5 ' + id); tabel[id] = Object.assign({ id }, uued[id], S); } };

/* p: väe arvud kolme mälestuse kaupa, umbes 60%, 80% ja 100% */
lisa(L.nimega, {
  vanaematila: { n: 'Grandmother\'s Clapper', b: 'nui4', al: 56, m: [['kahjup', .7], ['visa', .9], ['elu', .7]], p: [[75], [100], [125]],
    teod: [{ k: 'pihta', n: 180 }, { k: 'st', st: 'uim', n: 150 }], osad: [[['kaitse', .8]], [['elup', .8]]], kust: ['kolmeaugu', 'savivorm', 'kellavalaja'],
    omanik: 'Grandmother needed it twice a day. The rest of the time it just hung there and thought.', pilt: 'suure kirikukella raudne tila nuiana: jäme pirnikujuline ots, üks külg siledaks löödud, peenem ots nööriga üle mähitud' },
  korvatagusemyts: { n: 'Ears-Behind Cap', b: 'pea2', raskus: 1, al: 56, w: 1.8, m: [['osav', 1], ['krit', .8], ['vaist', .8]], p: [[60], [80], [100]],
    teod: [{ k: 'kaugel', m: 8, n: 60 }, { k: 'puutumatu', n: 20 }], osad: [[['kritk', .8]], [['liik', .5]]], kust: ['maaalune', 'hilineja'],
    omanik: 'The wearer always heard what was said about them. So people only ever said good things.', pilt: 'hall karvamüts, mille kõrvalapid on kuklasse kinni seotud, servas savi' },
  kostrikell: { n: 'The Sexton\'s Handbell', b: 'sarv4', al: 56, m: [['tark', 1], ['kaaslK', 1], ['loitsuk', .8]], p: [[60], [80], [100]],
    teod: [{ k: 'loits', osk: ['hingekutse'], n: 60 }, { k: 'st', st: 'uim', n: 80 }], osad: [[['kaaslE', .8]], [['vagiT', .8]]], kust: ['hilineja', 'kellalooja'],
    omanik: 'Hinrik got everywhere with this bell. Just never on time.', pilt: 'väike vaskne käsikell kulunud puust käepidemega, tila on natuke lühike' },
  kaheleivapoll: { n: 'Two-Loaf Apron', b: 'ryy9', raskus: 1, al: 56, m: [['jook', 1], ['elu', 1], ['vkoik', .7]], p: [[60], [80], [100]],
    teod: [{ k: 'jook', n: 25 }, { k: 'boss', id: 'kellavalaja', n: 1 }], osad: [[['elup', .8]], [['vahem', .7]]], kust: ['kellavalaja', 'savivorm'],
    omanik: 'Two loaves to a house. The Bell-founder lived alone and still got two.', pilt: 'pikk paksust pruunist nahast valaja põll, ees kaks suurt taskut, kummaski leib, allääres põletusjäljed' }
});

/* Kes mida sagedamini pillab. L.kellaKohad: mäletusraamat näitab neid alles siis, kui 11. peatüki paikades on käidud */
L.bossid.kellavalaja = 'The Bell-founder'; L.nimegaSaak.kolmeaugu = ['vanaematila']; L.nimegaSaak.hilineja = ['kostrikell', 'korvatagusemyts'];
L.kellaKohad = { kellavalaja: 1, kolmeaugu: 1, hilineja: 1 };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

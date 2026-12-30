/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot4.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 10. peatüki leiud (rpg/MAAILM4.md): neli nimega eset ja see, kes neid pillab. Laetakse enne faili loot.js. Eriväed on failis loot4-eri.js, lood failis lugu4.js.
   Paariline on loot-nimega.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid. Väljad on samad mis failis loot3.js, juures on:
     saar: 4   kirje kuulub mandrile (10. peatükk). Mujal neid ei kuku, kaevus ainult siis, kui on juba leitud: ütleb L.saareKaal (loot.js) */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, S = { saar: 4, kood: 6 };      // kood 6: leht 1.38–1.46 (kood 5) ei tunne neid, varu on väljal seaded.varu6
const lisa = (tabel, uued) => { for (const id in uued) { if (tabel[id]) throw new Error('loot4 ' + id); tabel[id] = Object.assign({ id }, uued[id], S); } };

/* p: väe arvud kolme mälestuse kaupa, umbes 60%, 80% ja 100% */
lisa(L.nimega, {
  piirikivi: { n: 'Boundary Stone', b: 'koot5', al: 52, m: [['kahjup', .7], ['visa', .9], ['elu', .8]], p: [[27], [36], [45]],
    teod: [{ k: 'pihta', n: 180 }, { k: 'tapa', t: ['piirihoidja'], n: 12 }], osad: [[['kaitse', .8]], [['elup', .8]]], kust: ['kivinihutaja', 'piirihoidja'],
    omanik: 'Two men from two villages carried it out together. They went home by different roads.', pilt: 'raske viljakoot, mille varva asemel on raudketi otsas kahe küljega hall piirikivi, kummalgi küljel isesugune raiutud märk' },
  hyybihuige: { n: 'Bittern’s Boom', b: 'vibu5', al: 52, m: [['kahjup', .6], ['osav', .9], ['kiirus', .6]], p: [[80], [108], [135]],
    teod: [{ k: 'poige', n: 150 }, { k: 'tapa', t: ['hyyp'], n: 12 }], osad: [[['krit', 1]], [['liik', .5]]], kust: ['hyyp', 'maakuningas'],
    omanik: 'The one who shot heard the sound before the arrow. The one who was hit heard only the sound.', pilt: 'pilliroogudest kokku köidetud vibu, nöör linnusoonest, käepidemel pruunivöödilised hüübi suled' },
  oleparg: { n: 'Straw Wreath', b: 'pea3', raskus: 1, al: 52, m: [['tark', 1], ['loitsuk', .8], ['vagi', .8]], p: [[24], [32], [40]],
    teod: [{ k: 'kaugel', m: 6, n: 60 }, { k: 'boss', id: 'maakuningas', n: 1 }], osad: [[['vagiT', 1]], [['loitsuk', .5]]], kust: ['maakuningas'],
    omanik: 'Krõõt plaited it with pride. It was set on someone else’s head.', pilt: 'kuldsetest õlgedest tihedalt punutud pärg, vahel mõni kuivanud viljapea ja punane lõng' },
  seitsmeskuub: { n: 'The Seventh Coat', b: 'ryy9', raskus: 1, al: 52, m: [['elu', 1], ['vkoik', .8], ['liik', .4]], p: [[42], [56], [70]],
    teod: [{ k: 'pihta', n: 150 }, { k: 'tapa', t: ['olesant'], n: 30 }], osad: [[['elup', .8]], [['vahem', .7]]], kust: ['seitsekuube', 'olesant'],
    omanik: 'Six were worn out. The seventh stayed on, because no one was coming the other way any more.', pilt: 'väga lai pikk hall kuub, mille hõlmade vahelt paistavad teiste kuubede servad, igal hõlmal erinevad nööbid' }
});

/* Kes mida sagedamini pillab. L.mandriKohad: mäletusraamat näitab neid alles siis, kui mandril on käidud */
L.bossid.maakuningas = 'The Land King'; L.nimegaSaak.kivinihutaja = ['piirikivi']; L.nimegaSaak.seitsekuube = ['seitsmeskuub'];
L.mandriKohad = { maakuningas: 1, kivinihutaja: 1, seitsekuube: 1 };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

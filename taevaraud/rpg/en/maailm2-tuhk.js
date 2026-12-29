/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm2-tuhk.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare 8. peatüki alad: Seisjate tee, Laternakoda ja Lävi. Kavand: rpg/MAAILM2.md, „Järk 3“.
   Paariline on maailm-valjas.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid. Ühised võtted (V2) on failis maailm2.js.
   Tähised nagu seal: (x, y) meetrites, ekraanil üles (−x, +y), alla (+x, −y). Valgus tuleb suure y poolt ja Lävel on seal päriselt see, kust ta tuleb: talumaja lahtine uks.
   Lävi annab ala andmetesse kaks uut välja: ala.varnad = [{ x, y }, …] (kolm varna, kuhu Koit laterna riputab) ja ala.uksel = { x, y } (lävepakk). */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {}, X = M.EHITA = M.EHITA || {}, H = Math.hypot;
const lipud = o => (o.K && o.K.edu && o.K.edu.lipud) || {};
/* Lage maa: siin ei kasva midagi, mis valgust varjaks */
const LAGE = { korge: [[2, 'rahn', .7, 1], [2, 'kadakas', .6, .9], [1, 'paevirn', .9, 1.1]], kesk: [[2, 'kadakas', .5, .8], [1.6, 'rahn', .5, .8], [1.4, 'kivi', .9, 1.3]], madal: [[3, 'kivi', .7, 1.2], [1, 'paevirn', .7, .9]], alus: [[4, 'rohi', .7, 1.1], [1, 'kivi', .5, .8]], pind: 'leitsemaa' };

/* ===================================================================== Seisjate tee =====================================================================
   Tee tuleb Valvemäelt vasakult ja läheb valgusele vastu. Selle ääres seisavad seitse inimest, igaüks natuke kaugemal kui eelmine: kõik läksid ust kinni panema. Nende vahel seisavad kullatud, kes veel ei tea, et sa tuled.
   Rohi kaotab tee peal värvi: loopealne, siis kahvatu maa, lõpus õhuke kuld. Valgel maal läheb kõrvale tee Laternakotta; Sõrmuste kivi on leivaga mehe selja taga kadakate vahel. */
const SEISAB = [['seisja1', 'esimene', 1, 0, .6], ['seisja2', 'esimene', 2, 3.2, 1.8], ['seisja3', 'leib', 4, .4, .6], ['seisja4', 'valge', 3, -3.4, 1], ['seisja6', 'valge', 2, 2.6, 2.2], ['seisja5', 'koer', 1, .4, .8], ['seisja7', 'isa', 1, .2, .6]];
X.seisjad = (rnd, o) => {
  const S = M.S, V2 = M._v2, W = 118, HH = 96, E = V2.alusta('seisjad', W, HH, rnd, o, 'valgerohi', [['kulu', .07, .60, 2], ['paas', .10, .66, 5]]), j = E.j; let T;
  // värv jääb maha: kaugus päikesest kahaneb tee suunas
  { const l = E.P('leitsemaa'), k = E.P('kuldpind'); E.kast(0, 0, W, HH, (i, x, y) => { const t = x * .78 + y * .62 + (E.myra(x, y, .13, 7) - .5) * 26; if (t > 118) E.pind[i] = k; else if (t > 74) E.pind[i] = l; }); }
  const f = rnd() * 6, c = x => 90 + 1.1 * Math.sin(x * .12 + f) + .6 * Math.sin(x * .33 + f * 2); { const meri = E.P('meri'), paas = E.P('paas'); E.kallas = paas; E.kast(0, 80, W, HH, (i, x, y) => { const d = c(x) - y - .5 + (E.myra(x, y, .3, 1) - .5) * 1.1; if (d < 0) { E.vesi[i] = 1; E.pind[i] = meri; } else if (d < 2.4 + (E.myra(x, y, .16, 6) - .5) * 3) E.pind[i] = paas; }); }
  const TE = { laius: 2.2, lahti: 8.5, pind: 'tee', serv: 'kulu', looge: .6, kare: 1.6 }, RA = { laius: 1.3, lahti: 6.5, pind: 'kulu', serv: null, looge: .9, kare: 1.5 }, K = { esimene: [27, 21], leib: [45, rnd.v(26.5, 27.5)], valge: [62, rnd.v(42.5, 43.5)], koer: [80, 53], isa: [97, 71] };
  const A = E.rada([[0, 13], [9, 14], [18, 17], [K.esimene[0], 17.4], [36, 21], [45, 22.4], [54, 29], [58.6, 37.6], [68, 41], [77, 47.6], [87, 54], [92, 62], [99, 67], [108, 75], [118, 77]], Object.assign({ pea: 1 }, TE)), B = E.rada([[58.6, 37.6], j(50, 47, 1), [42, 55], [36, 63], [31, 71.4]], Object.assign({ nimi: 'sepatee' }, RA)), C = E.rada([[87, 54], j(97, 46, 1), j(100, 34, 1), j(86, 24, 1), j(70, 19, 1), [54, 20], [45, 22.4]], Object.assign({ nimi: 'karjatee' }, RA));
  M._v.varav(E, 'valvemagi', A, 1); E.algus = { x: E.kohad.valvemagi.x, y: E.kohad.valvemagi.y };
  // Lävele pääseb alles siis, kui on teada, kelle oma see uks on (samm lavi). Kui lugu on kaugemal, on tee lahti
  const lahti = !o.K || M.alad.lavi.lahti(o.K); M._v.varav(E, 'lavi', A, 0, 5, lahti ? null : { silt: 'The Threshold', lukus: 'There is only a door there. Better to find out first whose door it is.' }); const ots = E.kohad.lavi; if (!lahti) { E.kohad.uks_lavi = ots; delete E.kohad.lavi; }
  // Teeviit kohe alguses; teekivi järgmise käänaku juures
  T = E.raam(12, 18, 0); E.lagend(12, 18, 5.5, 4, { hoia: 1 }); T.koht('viit', .4, -.4, 4); T.asi('viitkinni', .4, 1.2, { otsi: .6 }); T.asi('kivi', 1.9, 1.7, { m: .8 }); T.asi('kivi', -1.2, 1.9, { m: .65 }); S.teekivi(E, 20, 11, 0); E.lagend(20, 11, 5.5, 3.6);
  // Seitse seisjat. Valguse pool (üleval) peab olema ruumi, sest kangelane peab seisma seisja ja valguse vahel
  for (const k in K) { E.lagend(K[k][0], K[k][1] + 1, k === 'valge' ? 14 : 8, k === 'valge' ? 8.5 : 6.6, { hoia: 1, kare: .1 }); E.koht(k, K[k][0], K[k][1] - .6, k === 'valge' ? 6.5 : 4.5); }
  for (const [id, k, v, u, w] of SEISAB) E.asi('seisja', K[k][0] + u, K[k][1] + w, { v, tapne: 1, otsi: 0, jouga: 1, teel: 1, tunnus: id, olek: 'kuld' }); if (!lipud(o).seisja5_koju) E.asi('koer', K.koer[0] + 1.7, K.koer[1] + .3, { tapne: 1, teel: 1, jouga: 1 });
  T = E.raam(Math.round(K.leib[0]), Math.round(K.leib[1]), 0); T.asi('kivi', 2.6, -.8, { m: .7 }); T = E.raam(Math.round(K.isa[0]), Math.round(K.isa[1]), 0); T.asi('kivi', -3, .6, { m: .7 }); T.asi('kivi', 4, 1.4, { m: .6 });
  // Sõrmuste kivi: rada läheb kadakate vahelt
  { const x = 30, y = 40; E.lagend(x, y, 5.4, 4.6, { hoia: 1 }); E.rada([[36, 21], j(33, 29, .6), [28, 34], [x - .4, y - 2]], { laius: 0, lahti: 2.4, pind: null, serv: null, pehme: 1, kare: .7, looge: .5 }); T = E.raam(x, y, 0); T.koht('sormused', 0, 0, 3.6); T.asi('sormusekivi', .3, 1.2, { otsi: 0, tapne: 1, tunnus: 'sormuseleht' }); T.asi('kadakas', -2.6, 2.4, { m: 1.1 }); T.asi('kadakas', 3.2, 2.6, { m: 1.2 }); S.peidik(E, x + 2, y - 1, 0, { v: [1, .84, .46] }); E.kohad.saladus = { x, y, r: 4 }; }
  // Laternakoda: kullatahmane müür, ukseava trepiga alla ja laternad, mida keegi ei kustutanud
  { const x = 30, y = 74; E.lagend(x, y - 2, 11, 6.4, { hoia: 1, kare: .1 }); V2.sein(E, x - 7, y + 1, x + 8, y + 3, 'kuldsein'); V2.sein(E, x - 7, y - 2, x - 5, y + 1, 'kuldsein'); V2.sein(E, x + 6, y - 2, x + 8, y + 1, 'kuldsein'); E.varvi(x + .5, y - .6, 5.4, 1.6, 'tuhk', { kare: .12, teel: 1 });
    E.asi('trepp_alla', x + .5, y - .4, { peal: 1, teel: 1, jouga: 1, tapne: 1 }); const v = E.valja('laternakoda', x + .5, y - .6, { r: .95 }); v.tulek = { x: x + .5, y: y - 3.4 }; E.kohad.laternakoda = { x: x + .5, y: y - 3.4, r: 1.6 }; E.kast(x - 1, y - 4, x + 2, y + 1, i => { E.tee[i] = 1; }); E.valgus(x + .5, y - .4, { r: 4, v: [1, .74, .34], h: .5, vir: .08 });
    T = E.raam(x, y, 0); T.asi('hiigellatern', -3.4, -.6, { v: 2, otsi: 0, tapne: 1 }); T.asi('hiigellatern', 4.4, -.4, { v: 1, m: .8, otsi: 0, tapne: 1 }); T.asi('laternakonks', -6.2, -3.4); T.asi('laternakonks', 7, -3.8); T.asi('kast', -8.2, -1.2); T.asi('tynn', 9, -1.4); T.asi('kast', 9.2, -.2, { m: .9 }); }
  // Kambad: kullatud seisavad nagu teised, ainult lähemal teele
  for (const [x, y, liik, kaal] of [[37, 14, 'kullatu', 2.6], [54, 37, 'kullatu', 3], [70, 32, ['laternakratt', 'kullatu'], 2.6], [73, 55, 'kullatu', 2.6], [88, 44, 'kullatu', 3], [86, 64, ['laternakratt', 'peremeheta'], 2.8], [105, 64, 'kullatu', 3], [48, 60, ['peremeheta', 'kullatu'], 2.6], [92, 29, ['peremeheta', 'unetu'], 2.2], [64, 12, 'unetu', 2.2], [58, 70, 'laternakratt', 2.2], [104, 40, 'laternakratt', 2], [16, 34, 'unetu', 1.8]]) { E.lagend(x, y, 7, 5, { kare: .22 }); E.kambakoht(x, y, { liik, meel: 'seisab', kaal }); }
  E.kirst(66, 9.6, { otsi: 2.4 }); E.kirst(106, 41, { otsi: 2.4 }); E.kirst(60, 73, { otsi: 2.4 }); E.kirst(84, 67, { otsi: 2.4 }); E.kirst(14, 37, { otsi: 2.4 }); E.kraam(101, 57, ['kotid', 'korv'], 1.1); S.laternad(E, A, 18, { p: 'paevirn', algus: 26, laius: 3 }); E.kohad.lopp = { x: ots.x, y: ots.y, r: 4 };
  E.lagend(66, 84, 44, 3.4, { kare: .12 }); E.kast(0, 84, W, HH, (i, x, y) => { if (!E.vesi[i] && y + .5 > c(x) - .6) E.lahti[i] = 0; }); for (let x = 2; x < W - 2; x += rnd.v(1.6, 2.8)) E.asi(rnd() < .2 ? 'paevirn' : 'kivi', x, c(x) - rnd.v(.7, 1.5), { metsa: 1, m: rnd.v(.6, 1) }); for (let k = 0; k < 26; k++) { const x = rnd.v(2, W - 2); E.asi('rannakivi', x, c(x) + rnd.v(1, 5), { vette: 1, m: rnd.v(.6, 1.1) }); }
  const lage = (x, y) => x * .78 + y * .62 > 70; V2.aar(E, { vaba: (x, y) => lage(x, y) || E.sein[E.i(x, y)] > 0, kesk: [[4, 'kadakas', .8, 1.2]], korge: [[4, 'kadakas', .9, 1.3], [1.4, 'mand', .8, 1]] }); E.aar(Object.assign({ vaba: (x, y) => !lage(x, y) || E.sein[E.i(x, y)] > 0, tihedus: .55 }, LAGE));
  V2.hajuta(E, [[2, 'kadakas'], [2.4, 'paas'], [1.4, 'rahn'], [2.4, 'kivid'], [2, 'rohi']], 22, { vahe: 6 }); M._v.rohi(E, 80); V2.valgeks(E, Object.values(K).map(z => [z[0], z[1], 9])); V2.vaade(E, 'seisjad', ['teekivi', 'laternakoda']); V2.varjudeta(E, 9, { kast: { x0: 8, y0: 8, x1: 80, y1: 60 }, vahe: 6 });
  E.asusta(); const ala = V2.valmis(E, E.lopeta({ kambad: { arv: [12, 14] }, seinaH: 3 })); V2.objektiks(ala, 'koer');
  ala.lavastus = (S, dt) => { V2.tegelased(S, ala); if (S.samme % 6) return; laksid(S); if (S.samme % 60 === 0) V2.tekstid(ala.id, ala.kohad, S.K); }; laksid({ K: o.K, obj: ala.obj, avaRuudud: q => { for (const i of q.ruudud || []) ala.tokk[i] = 0; } }); return ala;
};
/* Kes üles ärkas, läks koju: tema kohal on rohi maas ja läbi saab käia. Koer läheb koos oma mehega */
const laksid = S => {
  const e = S.K && S.K.edu, l = e && e.lipud; if (!l) return; for (const q of S.obj || []) {
    if (q.p === 'seisja' && q.olek !== 'tyhi' && l[q.id + '_koju']) { q.olek = 'tyhi'; q.v = 1; if (S.avaRuudud) S.avaRuudud(q); if (S.fx) { S.fx({ k: 'laine', x: q.x, y: q.y, r: 1.6, t: .5, varv: '#ffd97a' }); S.fx({ k: 'udu', x: q.x, y: q.y, r: 1.2, t: 2, varv: '#e8cf8a' }); } }
    if (q.p === 'koer' && !q.peidus && l.seisja5_koju) { q.peidus = 1; if (S.avaRuudud) S.avaRuudud(q); }
  }
};

/* ===================================================================== Laternakoda =====================================================================
   Sepikoda maa all. Trepp tuleb eesruumi, sealt läheb käik suurde saali, mille tagaseina ääres on vorm, milles päike jahtus. Vasakul on konksude tuba, kust kõik laternad on ära viidud; saali taga nurga tagant pääseb Praaginurka.
   Valgus tuleb siin trepi poolt (väike y) ja su vari langeb ette, vormi poole. */
X.laternakoda = (rnd, o) => {
  const { sees, tuba, uks, seinad, seinal, kyynlad, trepp, rada, hajus } = M._v, V2 = M._v2, E = sees('laternakoda', 62, 60, rnd, Object.assign({}, o, { peegel: 0 }), 'tellis', 'kuldsein'); let T;
  const A = tuba(E, 6, 5, 18, 15), V = tuba(E, 24, 6, 50, 32), K = tuba(E, 6, 21, 18, 36), P = tuba(E, 28, 39, 46, 52), L = tuba(E, 6, 42, 20, 52); uks(E, 18, 9, 24, 12); uks(E, 10, 15, 13, 21); uks(E, 18, 27, 24, 30); uks(E, 44, 32, 47, 39); uks(E, 20, 45, 28, 48); uks(E, 10, 36, 13, 42); seinad(E, 2);
  const kuld = (x, y, rx, ry) => E.varvi(x, y, rx, ry, 'kuldpind', { kare: .16, teel: 1 });
  // Eesruum: trepp üles, valgus tuleb sealt
  trepp(E, 'seisjad', 8.4, A.y1 - .6, 1, 0, -1, { v: [1, .86, .5] }); E.algus = { x: E.kohad.seisjad.x, y: E.kohad.seisjad.y }; rada(E, 8.4, 11, 18, 10.5, 1.8); rada(E, 9, 11, 11.5, 15, 1.6); E.asi('hiigellatern', 15.6, 13, { v: 1, m: .75, otsi: .6 }); E.asi('kast', 7, 6.4); E.kraam(15.6, 6.6, ['kast', 'tynn'], 1); seinal(E, A, 'n', 'seinakyynal', 6.6);
  // Suur saal: vorm tagaseina ääres, enne seda jahutusrennid ja peeglid, mis valgust edasi andsid
  T = E.raam(37, 25, 0); { const z = T.koht('vorm', 0, -.6, 6.5); z._vaht = [37, 18.6]; } E.asi('suurvorm', 37, 29, { otsi: 0, tapne: 1, jouga: 1, tunnus: 'tellimus' }); kuld(37, 25, 4.6, 1.6); rada(E, 24, 10.5, 37, 13, 2.2); rada(E, 37, 13, 37, 24, 2.4); rada(E, 24, 28.5, 32, 24, 1.8); rada(E, 40, 24, 45.5, 32, 1.8);
  for (const x of [28.4, 33, 41, 45.6]) kuld(x, 20.6, .55, 5.4); for (const [x, y] of [[27, 15], [47.4, 15], [27, 23.4], [47.6, 23]]) E.asi('peegel_suur', x, y, { otsi: .8 }); for (const [x, y] of [[31, 29.8], [43.4, 30]]) E.asi('loots', x, y, { otsi: 1 }); for (const x of [30.6, 43.4]) E.asi('valuvorm', x, 16, { otsi: 1 }); E.asi('kett', 33.6, 12); E.asi('kett', 41, 10); E.asi('kraana', 48, 9); E.asi('soehunnik', 26, 30); E.asi('soehunnik', 48.6, 29); kyynlad(E, V, 7); E.valgus(37, 14, { r: 9, v: [1, .74, .36], h: 3, vir: .03 }); E.kirst(48.4, 11.4, { otsi: 2 });
  E.kambakoht(31, 11.4, { liik: 'raudkratt', meel: 'valvab', kaal: 2.8 }); E.kambakoht(43, 18, { liik: 'laternakratt', kaal: 3 }); E.kambakoht(33, 22.6, { liik: ['raudkratt', 'laternakratt'], kaal: 2.4 });
  // Konksude tuba: iga konks on tühi
  for (let x = 8; x <= 16; x += 2.6) for (const y of [23.6, 27.6, 31.6]) if (!(x > 9.6 && x < 13.6 && y < 24)) E.asi('laternakonks', x, y + (x > 12 ? .5 : 0), { otsi: .4 }); rada(E, 11.5, 21, 11.5, 36, 1.8); rada(E, 11.5, 28.6, 18, 28.6, 1.6); kyynlad(E, K, 8); E.kambakoht(14, 33.6, { liik: 'laternakratt', kaal: 2.4 }); E.valgus(12, 29, { r: 6, v: [1, .74, .38], h: 2.6, vir: .02 });
  // Ladu: kast kõige peidetumas nurgas
  rada(E, 11.5, 42, 12, 47, 1.6); rada(E, 12, 47, 20, 46.6, 1.6); for (const [x, y, m] of [[7.4, 50.4, 1], [8.8, 50.8, .9], [7.2, 48.8, .8]]) E.asi('kangid', x, y, { m }); E.kraam(17.6, 50.4, ['kast', 'kast', 'tynn'], 1.2); E.kirst(14, 50.6, { otsi: 2 }); E.asi('soehunnik', 18.4, 43.4); E.kambakoht(14, 46, { liik: 'raudkratt', meel: 'seisab', kaal: 2.4 }); kyynlad(E, L, 6);
  // Praaginurk: laternad, mis ei tulnud välja, ja mees, kes neid ootab
  T = E.raam(37, 46, 0); { const z = T.koht('praak', 0, -1, 5); z._vaht = [36.4, 44.4]; } rada(E, 45.5, 39, 44, 44, 1.8); rada(E, 44, 44, 37, 45, 1.8); rada(E, 28, 46.6, 37, 45, 1.8); for (const [u, v, n, m] of [[-6.6, 3.8, 2, .95], [-3.4, 4.4, 1, .9], [.2, 4.6, 2, 1.05], [3.8, 4.2, 1, .85], [7, 3.4, 2, .9]]) T.asi('hiigellatern', u, v, { v: n, m, otsi: 0, tapne: 1, tunnus: u === .2 ? 'praagid_latern' : undefined }); T.asi('laternakonks', -2, 1.4, { otsi: .4 }); T.asi('kast', -8, -5.4); T.asi('tynn', 7.8, -5.6);
  hajus(E, 'soehunnik', 2); E.kohad.lopp = { x: 37, y: 45, r: 5 };
  return V2.valmisSees(E, E.lopeta({ kambad: { arv: [6, 8], vahe: 8, eliite: [1, 2] }, seinaH: 3 }));
};

/* ===================================================================== Lävi =====================================================================
   Maa ots: poolsaar, mille lõpus on üks tavaline talumaja. Tee tuleb alt (väike y) ja läheb otse valgusele vastu: maa ots, rada mereni, puuriidad kuni veeni, siis kitsas kael ja väljak läve ees (26 × 22 m, vesi ümber).
   Maja on väljaku kaugemas otsas. Uks (koduuks) on kinni, kuni Koit magab; toas on kaks voodit, pink kausiga ja kolle. Kolm varna seisavad väljaku kolmes küljes. */
const VALJAK = { x: 32, y: 66, rx: 13, y0: 55, y1: 77 }, TUBA = { x0: 25, y0: 79, x1: 39, y1: 87 }, UKS = { x: 32, y: 78.5 };
const kaugel = o => !!o.K && (M.kehtib({ yl: 'tuhk', etapp: ['tuba', 'vastus'] }, o.K) || !!lipud(o).lopp2);      // Koit magab: uks on lahti
X.lavi = (rnd, o) => {
  const S = M.S, V2 = M._v2, W = 64, HH = 98, E = V2.alusta('lavi', W, HH, rnd, o, 'leitsemaa', [['paas', .11, .66, 3], ['kuldpind', .08, .60, 5]]), j = E.j, magab = kaugel(o); let T, q;
  // Poolsaar: laius kahaneb, väljak on ümar, maja taga on kitsas riba
  const f = rnd() * 6, laius = y => (y < 40 ? 25 - y * .12 : y < 50 ? 20.2 - (y - 40) * .95 : y < 54 ? 10.7 + (y - 50) * 1.1 : y < 90 ? 15.2 : 15.2 - (y - 90) * 2.4) + 1.1 * Math.sin(y * .23 + f) * (y < 50 ? 1 : .25), serv = (x, y) => laius(y) - Math.abs(x - 32); { const meri = E.P('meri'), paas = E.P('paas'); E.kallas = paas; E.kast(0, 0, W, HH, (i, x, y) => { const d = serv(x + .5, y + .5) + (E.myra(x, y, .3, 1) - .5) * 1.1; if (d < 0) { E.vesi[i] = 1; E.pind[i] = meri; } else if (d < 1.7 + (E.myra(x, y, .16, 6) - .5) * 2) E.pind[i] = paas; }); }
  const TE = { laius: 1.7, lahti: 8.5, pind: 'tee', serv: 'kuldpind', looge: .5, kare: 1.5 }, A = E.rada([[29, 0], [29.6, 8], j(34, 16, 1), j(36, 25, 1), j(31, 34, 1), [30, 42], [32, 50], [32, 58], [32, 66]], Object.assign({ pea: 1 }, TE)); M._v.varav(E, 'seisjad', A, 1); E.algus = { x: E.kohad.seisjad.x, y: E.kohad.seisjad.y };
  E.lagend(32, 18, 17, 9, { kare: .16 }); E.lagend(32, 33, 15, 8, { kare: .16 }); E.lagend(32, 45, 8, 6, { kare: .1 });
  // Maa ots: teekivi ja lage plats, kus su vari ulatub kõige kaugemale
  T = E.raam(33, 16, 0); T.koht('ots', 0, 0, 5); S.teekivi(E, 22.5, 16.5, 0); E.lagend(22.5, 16.5, 5, 4);      /* väljapääsust nii kaugel, et kivi ei jää selle taha */
   T.asi('kivi', 4.4, 2, { m: .8 }); T.asi('rahn', -6.6, 5, { m: .8, otsi: 1 });
  // Puuriit: read rajalt kuni veeni kahel pool
  { const y = 29; E.koht('riit', 41, y - 1, 4.5); for (let x = 39.6; x < 32 + laius(y) + 1; x += 2.7) E.asi('mereriit', x, y + .8, { v: rnd.t(1, 2), otsi: 0, metsa: 1 }); for (let x = 25.4; x > 32 - laius(y + 5) - 1; x -= 2.7) E.asi('mereriit', x, y + 6, { v: rnd.t(1, 2), otsi: 0, metsa: 1 }); E.asi('puunott', 37.4, y - 1.8, { otsi: 1, m: .8 }); }
  E.koht('rada', 30.4, 43, 4.5); E.asi('kivi', 25.6, 45, { m: .8 }); E.asi('kivi', 37.4, 47, { m: .7 });
  for (const [x, y, liik, kaal] of [[42, 20, 'kullatu', 2.8], [21, 24, ['laternakratt', 'kullatu'], 2.6], [43, 36, 'laternakratt', 2.6], [23, 41, 'kullatu', 2.8], [39, 42, 'kullatu', 2.4], [18, 34, 'kullatu', 2.4]]) E.kambakoht(x, y, { liik, meel: 'seisab', kaal }); E.kirst(49, 24, { otsi: 2.4 }); E.kirst(16, 30, { otsi: 2.4 });
  // Väljak: tühi, põrand on tallatud. Kolm varna: vasakul, paremal ja all tee kõrval
  E.nelinurk(VALJAK.x - VALJAK.rx, VALJAK.y0, VALJAK.x + VALJAK.rx, VALJAK.y1, { hoia: 1, teel: 1 }); E.varvi(32, 67, 8.4, 8.4, 'kuldpind', { kare: .14, teel: 1 }); E.varvi(32, 74.6, 2.4, 3.4, 'tee', { kare: .16, teel: 1 }); const varnad = [{ x: 21.5, y: 69 }, { x: 42.5, y: 69 }, { x: 37.5, y: 57 }]; varnad.forEach((v, n) => E.asi('varn', v.x, v.y, { tapne: 1, jouga: 1, teel: 1, otsi: 0, olek: 'tyhi' }));
  // Maja: palkseinad, üks uks, üks tuba
  const Q = TUBA; E.nelinurk(Q.x0, Q.y0, Q.x1, Q.y1, { pind: 'savi', hoia: 1, teel: 1 }); V2.sein(E, Q.x0 - 1, Q.y0 - 1, Q.x1 + 1, Q.y0, 'taresein'); V2.sein(E, Q.x0 - 1, Q.y1, Q.x1 + 1, Q.y1 + 1, 'taresein'); V2.sein(E, Q.x0 - 1, Q.y0, Q.x0, Q.y1, 'taresein'); V2.sein(E, Q.x1, Q.y0, Q.x1 + 1, Q.y1, 'taresein'); V2.ava(E, 31, Q.y0 - 1, 33, Q.y0, 'savi');
  q = E.asi('koduuks', UKS.x, UKS.y, { olek: magab ? 'lahti' : 'kinni', tapne: 1, jouga: 1, teel: 1, otsi: 0, tunnus: 'ukse_kiri' }); for (const x of [31, 32]) { const i = E.i(x, Q.y0 - 1); E.tokk[i] = E.uks[i] = 1; } E.koht('lavi', 32, 75.6, 3.4); E.kast(Q.x0, Q.y0, Q.x1, Q.y1, i => { E.tee[i] = 1; }); E.valgus(32, 77, { r: 11, v: [1.3, 1.02, .58], h: 1.6, vir: .02 });
  E.asi('mereriit', 27.6, 76.9, { v: 1, tapne: 1, jouga: 1, teel: 1, otsi: 0, m: .85 }); E.asi('pink', 36.6, 77.2, { tapne: 1, jouga: 1, teel: 1, otsi: 0 });
  // Tuba: kolle vasakul, voodid tagaseina ääres, nende vahel pink; varnas võõras kuub
  const v = { tapne: 1, jouga: 1, teel: 1, otsi: 0 }, l = lipud(o); E.asi('voodi_koit', 31.2, 85.7, Object.assign({ v: l.lopp2_mata ? 3 : 1, tunnus: 'voodi_oma' }, v)); E.asi('voodi_koit', 36.4, 85.7, Object.assign({ v: l.lopp2_kutsu ? 1 : 2, tunnus: 'voodi_teine' }, v)); E.asi('supilaud', 33.8, 85.4, Object.assign({ tunnus: 'kaks_voodit' }, v)); E.koht('voodid', 33.8, 83.4, 2.4);
  E.asi('toakolle', 27, 86.3, Object.assign({ olek: l.lopp2_mata || l.lopp2_kutsu ? 'tuhk' : 'tyhi', tunnus: 'kolde_kiri' }, v)); E.koht('kolle', 27.4, 84.4, 2); E.asi('varn', 25.7, 81.6, Object.assign({ olek: l.lopp2_kutsu ? 'tyhi' : 'kuuega' }, v)); E.koht('kuub', 27, 81.6, 1.6); E.kohad.saladus = { x: 27, y: 81.6, r: 2 }; E.asi('korv', 38.2, 80, v); E.asi('puuriit', 29, 86.6, Object.assign({ m: .5 }, v)); E.valgus(32, 83, { r: 7, v: [1.2, .92, .52], h: 1.8, vir: .02 });
  V2.tegelane(E, 'koit', 33.9, 77.2, 7, { kunst: 'koit', ootab: S => bossina(S) });
  E.kohad.boss = E.kohad.lopp = { x: 32, y: 66, r: 8 }; for (let k = 0; k < 40; k++) { const y = rnd.v(3, 92), s = rnd() < .5 ? -1 : 1; E.asi('rannakivi', 32 + s * (laius(y) + rnd.v(.8, 5)), y, { vette: 1, m: rnd.v(.5, 1.05) }); } for (let y = 4; y < 54; y += rnd.v(2, 3.4)) for (const s of [-1, 1]) E.asi(rnd() < .2 ? 'paevirn' : 'kivi', 32 + s * (laius(y) - rnd.v(.8, 1.6)), y, { metsa: 1, m: rnd.v(.5, .95) });
  E.aar(Object.assign({ vaba: (x, y) => y > 50 || E.sein[E.i(x, y)] > 0, tihedus: .45 }, LAGE)); V2.hajuta(E, [[1.6, 'kadakas'], [2, 'paas'], [2.4, 'kivid'], [2, 'rohi']], 9, { vahe: 6 }); M._v.rohi(E, 34); for (const a of E.asjad.filter(a => a.p === 'rohi' && a.y > 54)) E.eemalda(a); V2.vaade(E, 'lavi', ['teekivi']);
  // Koit on siin bossina, kui kangelane Lävele jõuab, ja jälle siis, kui lugu on läbi
  const boss = !o.K || M.kehtib({ yl: 'tuhk', etapp: ['lavi', 'koit'] }, o.K) || !!l.lopp2;
  E.asusta(); const ala = V2.valmis(E, E.lopeta({ kambad: { arv: [6, 7], eliite: [1, 1], vahe: 7.4 }, boss: () => { if (boss) E.olend('koit', 32, 72, { boss: 1, suund: 6, grupp: 900 }); }, rahu: { x0: 17, y0: 50, x1: 47, y1: 98 }, seinaH: 2.8 }), { varnad, uksel: { x: UKS.x, y: UKS.y - 1.4 } });
  for (const p of ['varn', 'voodi_koit', 'toakolle', 'koduuks']) V2.objektiks(ala, p); const u = ala.obj.find(z => z.p === 'koduuks'); if (u) { u.ruudud = []; for (const x of [31, 32]) for (const y of [Q.y0 - 1]) { const i = y * ala.w + x; u.ruudud.push(i); ala.tokk[i] = magab ? 0 : 1; } }
  ala.lavastus = (S, dt) => { V2.tegelased(S, ala); uksel(S); if (S.samme % 10) return; toas(S); V2.tekstid(ala.id, ala.kohad, S.K); }; return ala;
};
/* Kas Koit on praegu alles vastane: siis tegelast kõrval ei ole */
const bossina = S => { const b = S.olendid.find(k => k.t === 'koit' && k.kes === 'kuri' && !k.peidus); return !!b && !(b.surnud > 1.8); };
/* Pärast võitu võtab tegelane bossi koha ja asendi üle (sama pilt): ta istub, selg vastu piita. Räägib alles siis, kui toas on ringi vaadatud (samm vastus) või kui lugu on läbi */
const uksel = S => {
  const E = S.K && S.K.edu; if (!E || !E.lipud) return; const a = S._koitNpc === undefined ? (S._koitNpc = S.olendid.find(o => o.npc === 'koit') || null) : S._koitNpc; if (!a) return; const lahti = kaugel(S), b = S.olendid.find(k => k.t === 'koit' && k.kes === 'kuri' && k.surnud > 0 && !k.peidus);
  if (b && b.surnud > 1.8 && lahti) { a.x = b.x; a.y = b.y; a.suund = b.suund; a.peidus = 0; b.peidus = 1; }
  const vastab = !!E.lipud.lopp2 || M.kehtib({ yl: 'tuhk', etapp: 'vastus' }, S.K); if (!a.peidus) { a.paigal = 1; a.vait = vastab ? 0 : 1; if (a.anim && a.anim.n !== 'surm') { S._anim(a, 'surm'); a.anim.t = 9; } }
  const u = S._koduuks || (S._koduuks = S.obj.find(o => o.p === 'koduuks')); if (u && lahti && u.olek === 'kinni') { u.olek = 'lahti'; if (S.avaRuudud) S.avaRuudud(u); S.fx({ k: 'raputus', v: .3 }); S.fx({ k: 'laine', x: u.x, y: u.y - 1, r: 6, t: .8, varv: '#fff2c4' }); }
};
/* Mida lõpp toas muutis: kes magab, kas koldes on tuhk ja kas kuub on varnas */
const toas = S => { const l = S.K && S.K.edu && S.K.edu.lipud; if (!l || !l.lopp2) return; for (const q of S.obj) { if (q.p === 'toakolle' && (l.lopp2_mata || l.lopp2_kutsu)) q.olek = 'tuhk'; if (q.p === 'varn' && q.y > TUBA.y0 && l.lopp2_kutsu) q.olek = 'tyhi'; } };
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

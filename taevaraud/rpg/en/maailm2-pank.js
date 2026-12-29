/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm2-pank.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare 7. peatüki välialad: Linnupank, Valvemägi ja laev Lubadus. Kavand: rpg/MAAILM2.md, „Järk 2“.
   Paariline on maailm-valjas.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid. Ühised võtted (V2) on failis maailm2.js.
   Tähised nagu seal: (x, y) meetrites, ekraanil üles (−x, +y), alla (+x, −y). Valgus tuleb ülalt paremalt, meri on kõigil kolmel valguse pool (suur y). */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {}, X = M.EHITA = M.EHITA || {}, H = Math.hypot;
/* Punkt teel, kus x (või y) jõuab antud väärtuseni */
const teel = (P, f) => P.find(f) || P[P.length >> 1];
/* Lage paepealne: siin ei kasva midagi kõrget, müür ja meri peavad näha olema */
const LAGE = { korge: [[3, 'kadakas', .7, 1.05], [2, 'rahn', .7, 1], [1.4, 'paevirn', .9, 1.1]], kesk: [[3, 'kadakas', .6, .95], [1.4, 'rahn', .6, .9]], madal: [[3, 'kivi', .7, 1.3], [2.4, 'kadakas', .45, .75], [1, 'paevirn', .7, .9]], alus: [[4, 'rohi', .8, 1.2], [1, 'kivi', .5, .8]], pind: 'valgerohi' };
/* Mere kohal lõppev maa: x → serva y. Vesi algab kohe paest, klibu ei ole. Tagastab kauguse servast (meri miinus) */
const kallas = (E, c, y0) => { const meri = E.P('meri'), paas = E.P('paas'); E.kallas = paas; E.kast(0, y0, E.w, E.h, (i, x, y) => { const d = c(x) - y - .5 + (E.myra(x, y, .3, 1) - .5) * 1.1; if (d < 0) { E.vesi[i] = 1; E.pind[i] = meri; } else if (d < 2.6 + (E.myra(x, y, .16, 6) - .5) * 3) E.pind[i] = paas; }); };
/* Kivid piki serva: üle serva ei astu keegi. vahed = [[x, laius], …] jäävad lahti */
const servakivid = (E, c, x0, x1, vahed) => { const r = E.rnd; for (let x = x0; x < x1; x += r.v(1.5, 2.6)) if (!vahed.some(v => Math.abs(x - v[0]) < v[1])) E.asi(r() < .16 ? 'paevirn' : r() < .12 ? 'rahn' : 'kivi', x, c(x) - r.v(.7, 1.5), { metsa: 1, m: r.v(.6, 1) }); for (let k = 0; k < E.w / 4; k++) { const x = r.v(2, E.w - 2); E.asi('rannakivi', x, c(x) + r.v(1, 7), { vette: 1, m: r.v(.6, 1.15) }); } };

/* ===================================================================== Linnupank =====================================================================
   Kolm paeastangut (y 22, 42, 60), nende vahel kitsad trepid, kõige üleval mereserv. Tee tuleb alt vasakult ja käib siksakis: esimene trepp vasakul, teine keskel, kolmas paremal.
   Teise astangu jalamil läheb kõrvale kingarida: ninad väljapoole, jälg ise viib koopa suule. Suleväli on teisel ja kolmandal astangul vahel lage maa, Pesitsuskalju all seisab ümmargune vari (r 9), kus oma varju ei ole.
   Mereserval on kolm kotti valgust ja köisredel laevale. Esimese astangu paremas otsas on kaljus Salakauba auk. */
X.linnupank = (rnd, o) => {
  const S = M.S, V2 = M._v2, W = 124, HH = 92, E = V2.alusta('linnupank', W, HH, rnd, o, 'valgerohi', [['kulu', .07, .60, 2], ['paas', .10, .60, 5]]), j = E.j, L = (o.K && o.K.edu && o.K.edu.lipud) || {}; let T, k, p;
  const f = rnd() * 6, c = x => 81.4 + 1.1 * Math.sin(x * .11 + f) + .6 * Math.sin(x * .31 + f * 2); kallas(E, c, 72);
  const KALJU = [54, 70], KOOBAS = 98, AUK = 108, TE = { laius: 2.2, lahti: 8.5, pind: 'tee', serv: 'klibu', looge: .55, kare: 1.6 }, RA = { laius: 1.3, lahti: 6.5, pind: 'kulu', serv: null, looge: .7, kare: 1.6 };
  const A = E.rada([[22, 0], [22.6, 9], [25, 16], [29.4, 21], [30.2, 26], [38, 31.4], [51, 34], [62.6, 35.6], [68, 39.6], [69.4, 47], [78, 51.4], [91, 53], [101, 56.6], [102.6, 64], [110, 69], [124, 70]], Object.assign({ pea: 1 }, TE));
  const K = E.rada([[62.6, 35.6], j(74, 36.6, .8), j(86, 35.8, .8), [95, 37.4], [KOOBAS, 40]], Object.assign({ nimi: 'kingarada' }, RA)), B = E.rada([[78, 51.4], [61, 53], [41, 52.4], [29, 54], [23.6, 59], [23.6, 64.4], [29, 71], [40, 74.6], [54, 76.2], [70, 74.6], [86, 73], [102, 71], [110, 69]], Object.assign({ nimi: 'servarada' }, RA));
  const C = E.rada([[22.6, 9], j(42, 11, 1), j(62, 13, 1), j(77, 15), [83, 20], [84, 27], [86, 35.8]], Object.assign({ nimi: 'lower path' }, RA));
  E.lagend(46, 12, 15, 6.4, { kare: .25 }); E.lagend(70, 11, 12, 6, { kare: .25 }); E.lagend(48, 33, 18, 6.6, { kare: .16 }); E.lagend(80, 34, 16, 5.6, { kare: .18 }); E.lagend(108, 34, 10, 5.6, { kare: .2 }); E.lagend(88, 53, 15, 5.4, { kare: .18 }); E.lagend(112, 53, 8, 5, { kare: .2 }); E.lagend(26, 72, 14, 6.6, { kare: .16 }); E.lagend(80, 72, 18, 6.4, { kare: .16 }); E.lagend(106, 71, 13, 6.4, { kare: .16 });
  M._v.varav(E, 'kadakavali', A, 1); M._v.varav(E, 'valvemagi', A, 0); E.algus = { x: E.kohad.kadakavali.x, y: E.kohad.kadakavali.y };
  // Astangud: augud koopa ja salakauba jaoks on paksemas seinas
  V2.astang(E, 22, 2, 0, W, [A, C], { sirge: [[AUK - 5, AUK + 5]] }); V2.sein(E, AUK - 5, 24, AUK + 5, 29, 'paesein'); V2.astang(E, 42, 2, 0, W, [A], { sirge: [[KOOBAS - 6, KOOBAS + 6]] }); V2.sein(E, KOOBAS - 5, 44, KOOBAS + 5, 47, 'paesein'); V2.astang(E, 60, 2, 0, W, [A, B]);
  // Esimese astangu jalam: kihid on näha
  T = E.raam(35, 18, 0); E.lagend(35, 17.6, 6.5, 4, { hoia: 1 }); E.varvi(35.4, 18.4, 4.6, 2.6, 'paas', { kare: .2 }); T.koht('astang', 0, -.6, 4.5); T.asi('paevirn', -2.6, 1.6); T.asi('paevirn', 3.4, 1.8); T.asi('paeplaat', .6, 1); T.asi('silt', -4.6, -1); T.kraam(5, -.6, ['korv', 'kotid'], 1);
  // Matuserong: kirst on tee peal maas, kandjad ootavad üksteise järel
  p = teel(A, q => q[0] > 45); k = p.map(Math.round); E.lagend(k[0], k[1], 8, 6, { hoia: 1, kare: .16 }); T = E.raam(k[0], k[1], 0); T.koht('rong', .4, -.4, 4.5); T.asi('puusark', .4, .6, { teel: 1, tapne: 1, otsi: 0, olek: 'kinni' }); T.asi('surnukaru', -4.4, 3.6); T.asi('kivi', 5, 4); T.asi('paevirn', 6, 2.6);
  for (const [q, u, v, s] of [[1, -1.6, 1.8, 7], [2, 2.4, 2.1, 5], [3, -1.7, -.9, 1], [4, 2.5, -.8, 3]]) { const x = k[0] + u, y = k[1] + v, b = E.i(x, y); E.npc.push({ id: 'kandja' + q, x, y, suund: s, nimi: 'Coffin bearer', kunst: 'unetu', vait: 1 }); E.omanik[b] = E.omanik[b] || -1; }
  T.kamp(6.4, -5, { liik: 'kirstuvalvaja', meel: 'valvab', valve: [.4, .6], kaal: 3 });
  // Teerist: tee läheb trepist üles, kingad otse edasi
  T = E.raam(63, 36, 0); T.asi('silt', -1.6, 3); S.teekivi(E, 56, 39, 0); E.lagend(56, 38.6, 6, 3.4);
  // Kingarida viib koopa suule; seal istub Ebba ja seab kingi ritta
  { const n = Math.floor(K.length / 9); for (let q = 1; q < n; q++) { const a = K[q * 9], b = K[q * 9 + 2]; if (!b || a[0] > KOOBAS - 5) continue; const l = H(b[0] - a[0], b[1] - a[1]) || 1; E.asi('kingarida', a[0] - (b[1] - a[1]) / l * 1.5, a[1] + (b[0] - a[0]) / l * 1.5, { v: 1, teel: 1, tapne: 1 }); } }
  V2.ava(E, KOOBAS - 2, 41, KOOBAS + 2, 44, 'koobas'); M._v.trepp(E, 'ookoobas', KOOBAS, 43, 0, 0, -1, { v: [.34, .46, .8], r: .95 }); E.lagend(KOOBAS, 37.6, 8, 4.4, { hoia: 1, kare: .12 }); E.varvi(KOOBAS, 39, 5, 2.4, 'paas', { kare: .2, teel: 1 }); T = E.raam(KOOBAS, 39, 0); T.koht('kingad', 0, -.8, 4.5);
  for (const [u, v, q] of [[-3.4, 1.2, 2], [-4.6, 1.3, 1], [-3.3, .1, 1], [-4.5, .1, 1], [-3.5, -1, 1], [3, 1.2, 1], [4.3, 1.2, 1], [5.4, .4, 1]]) T.asi('kingarida', u, v, { v: q, otsi: 0, teel: 1, tapne: 1 }); T.asi('kivi', 4.4, -1.6, { m: .8 }); T.asi('korv', 5.6, -1.2); T.asi('paevirn', -6.6, 1); V2.tegelane(E, 'ebba', KOOBAS + 3.4, 39.2, 7);
  // Suleväli: lage. Neli suurt kivi, mille varju mahub üks inimene
  E.lagend(41, 53, 20, 6, { hoia: 1, kare: .1 }); T = E.raam(41, 53, 0); T.koht('suled', 0, 0, 6); T.hajuta('rohi', 0, 0, 9, 14); for (const [u, v, m] of [[-11, 2.4, 1.1], [-3.6, 3, 1], [4.4, -2.8, 1.15], [12, 2.4, 1]]) T.asi('rahn', u, v, { m, otsi: .6 }); T.kamp(-1, .4, { liik: 'linnuparv', kaal: 4 });
  // Pesitsuskalju: linnud istuvad riiulitel, suur parv keerleb kohal ja selle ümmargune vari ei liigu
  E.lagend(KALJU[0], KALJU[1], 10.5, 7.6, { hoia: 1, kare: .1 }); E.varvi(KALJU[0], KALJU[1], 8, 6, 'paas', { kare: .2 }); T = E.raam(KALJU[0], KALJU[1], 0); { const q = T.koht('pesad', 0, -3.4, 5.5); q._vaht = [KALJU[0] + .6, KALJU[1] - 4]; } for (const [u, v, q] of [[-4.6, 2.4, 1], [-1.6, 3, 2], [1.6, 2.8, 1], [4.8, 2, 2], [-3, .6, 2], [2.4, .4, 1]]) T.asi('linnukalju', u, v, { v: q, otsi: 0, tapne: 1 }); T.asi('rahn', -.4, .8, { m: 1.1, otsi: .4 }); T.asi('kivi', -6.6, 1); T.asi('kivi', 6.8, .6, { m: .8 });
  V2.vari(E, (x, y) => H(x - KALJU[0], y - KALJU[1]) < 9); T.kamp(9, -3, { liik: 'linnuparv', kaal: 2 });
  // Mereserv: kolm kotti valgust, mida keegi ei julge tühjendada
  [[36, 1], [73, 2], [91, 3]].forEach(([x, q]) => { const y = c(x) - 2.6; E.lagend(x, y - 1.4, 4, 2.6, { hoia: 1, kare: .1 }); /* hele kott paistab välja tumedamal kulul */ E.asi('valguskott', x, y, { tapne: 1, jouga: 1, tunnus: 'valguskott' + q, m: 1.1 }); E.varvi(x, y, 2.6, 1.8, 'kulu', { kare: .25, teel: 1 }); E.kohad['kott' + q] = { x, y: y - 1.2, r: 3 }; });
  // Köisredel laevale
  k = 17; p = c(k) - 1.5; E.lagend(k, p - 3, 6, 4.4, { hoia: 1, kare: .12 }); E.asjad.push({ p: 'koisredel', s: 'x', x: k, y: Math.round((p + .2) * 100) / 100 });      // ainult pilt: nii õhuke asi ei kata alati ühegi ruudu keskkohta ja jäi 12 kaardil 40-st ära
  { const v = E.valja('lubadus', k, p - .4, { r: .95 }); v.tulek = { x: k + .6, y: p - 3.1 }; E.kohad.lubadus = { x: k + .6, y: p - 3.1, r: 1.8 }; E.kast(k - 2, p - 4, k + 2, p, i => { E.tee[i] = 1; }); } T = E.raam(k, Math.round(p) - 3, 0); T.asi('silt', 3, 1.6); T.kraam(-3.6, .4, ['tynn', 'kast', 'kotid'], 1.1); T.asi('ankur', 4.4, .2, { m: .8 });
  E.kast(0, 78, W, HH, (i, x, y) => { if (E.vesi[i] || y + .5 < c(x) - .6) return; E.lahti[i] = 0; });
  // Salakauba auk: kitsas rada kadakate vahel ja nišš kaljus
  E.rada([[77, 15], j(88, 8, 1), j(98, 9.6, .8), [104.6, 16], [AUK, 20]], { laius: 0, lahti: 2.4, pind: null, serv: null, pehme: 1, kare: .7, looge: .5 }); E.lagend(AUK, 19, 4.4, 2.6, { kare: .1 }); V2.ava(E, AUK - 2, 21, AUK + 2, 26, 'paas'); E.kast(AUK - 2, 23, AUK + 2, 26, i => { E.tee[i] = 0; }); { const q = E.koht('auk', AUK, 20.6, 3.6); q._vaht = [AUK, 19]; } for (const [x, y] of [[AUK - 1.5, 25.5], [AUK - .5, 25.5], [AUK - 1.5, 24.4], [AUK - 1.5, 23.3]]) E.asi('tynn', x, y, { jouga: 1, tapne: 1, metsa: 1, tunnus: y < 24 ? 'naeris' : undefined }); E.asi('kotid', AUK + 3.2, 20.6, { m: .9 }); S.peidik(E, AUK + 1.5, 24.5, 0, { v: [1, .8, .46] }); E.kohad.saladus = { x: AUK, y: 20.6, r: 3 };
  // Kambad, kirstud
  E.kambakoht(48, 12, { liik: 'unetu', kaal: 2.6 }); E.kambakoht(70, 10, { liik: 'peremeheta', kaal: 2.4 }); E.kambakoht(80, 33, { liik: 'unetu', n: [4, 6], kaal: 2.8 }); E.kambakoht(109, 34, { liik: ['linnuparv', 'unetu'], kaal: 2.4 }); E.kambakoht(88, 51.6, { liik: 'linnuparv', kaal: 3 }); E.kambakoht(112, 52.6, { liik: 'kirstuvalvaja', kaal: 3 }); E.kambakoht(28, 71, { liik: 'unetu', kaal: 2.6 }); E.kambakoht(82, 70, { liik: ['unetu', 'peremeheta'], kaal: 2.6 }); E.kambakoht(22, 53, { liik: 'peremeheta', kaal: 1.8 });
  E.kirst(56, 8, { otsi: 2.4 }); E.kirst(113, 37, { otsi: 2.4 }); E.kirst(116, 54, { otsi: 2.4 }); E.kirst(19, 70, { otsi: 2.4 }); E.kraam(98, 74, ['kotid', 'korv', 'tynn'], 1.2); E.kraam(60, 30, ['kotid', 'korv'], 1.1); E.proovi('puusark', 107, 53, { olek: 'kinni' }, 1.5, 8);
  for (const [z, a] of [[A, 24]]) S.laternad(E, z, 18, { p: 'paevirn', algus: a, laius: 3 }); E.kohad.lopp = { x: E.kohad.valvemagi.x, y: E.kohad.valvemagi.y, r: 4 };
  servakivid(E, c, 6, W - 3, [[17, 3.4], [36, 2.6], [73, 2.6], [91, 2.6]]);
  const all = (x, y) => y < 15, sein = (x, y) => { const i = E.i(x, y); return E.sein[i] > 0; }; V2.aar(E, { vaba: (x, y) => !all(x, y) || sein(x, y) }); E.aar(Object.assign({ vaba: (x, y) => all(x, y) || sein(x, y), tihedus: .8 }, LAGE));
  V2.hajuta(E, [[3, 'kadakas'], [2, 'kadakad'], [3, 'paas'], [1.6, 'virn'], [1.4, 'rahn'], [2, 'kivid'], [2, 'rohi']], 34, { vahe: 5 }); M._v.rohi(E, 100); { const z = E.kohad; V2.valgeks(E, [[z.astang.x, z.astang.y, 5], [z.kadakavali.x, z.kadakavali.y, 5]]); } V2.vaade(E, 'linnupank', ['teekivi', 'ookoobas', 'kott1', 'kott2', 'kott3']); V2.varjudeta(E, 14, { kast: { x0: 8, y0: 6, x1: 116, y1: 78 }, vahe: 5 });
  for (const n of E.npc) { const b = E.i(n.x, n.y); if (E.omanik[b] === -1) E.omanik[b] = 0; }
  E.asusta(); const ala = V2.valmis(E, E.lopeta({ kambad: { arv: [12, 15] }, seinaH: 2 }), { linnud: { x: KALJU[0], y: KALJU[1], r: 9, n: 140 } });
  V2.objektiks(ala, 'valguskott'); const kotid = (l, k) => ({ valguskott1: k.valguskott1 && 'kustus', valguskott2: k.valguskott2 && 'kustus', valguskott3: k.valguskott3 && 'kustus' }); V2.olekud(ala.obj, o.K, kotid);
  const parv = pyhib({ x0: 22, x1: 60, y0: 48, y1: 58 }); ala.lavastus = (S, dt) => { V2.tegelased(S, ala); parv(S, dt); if (S.samme % 10 === 0) V2.olekud(S.obj, S.K, kotid); }; return ala;
};
/* Suur parv pühib iga 14 s üle Sulevälja: 3 m riba läbi kangelase koha, hoiatus 1,6 s, kahju 8% elust ja tõuge. Kes seisab kohe suure kivi taga (kivi on tema ja parve vahel), jääb puutumata. Kell käib ainult siis, kui kangelane on väljal,
   ja jutuajamise ajal see seisab (üksi seisab siis kogu maailm, koos mängides loeb see, et kangelane ei liigu). Koos mängides pühib parv ainult juhtiva seadme kangelast: teine hoiatust ei näeks. */
const PARV = { vahe: 14, hoiatus: 1.6, w: 3, osa: .08, touge: 9 }, pyhib = V => (S, dt) => {
  const q = S._parv || (S._parv = { t: 6, h: null }), me = S.me, jutt = S.koos && S.paigal > 1; if (S.koos && S.koos.mina !== undefined && S.koos.mina !== 'v') return;
  if (q.h) { const h = q.h; if ((h.t2 -= dt) > 0) return; q.h = null; for (let x = h.x + 3; x < h.x + h.l; x += 7) S.fx({ k: 'parv', x, y: h.y, r: 1.8 }); if (!me.surnud && S.sees(h, me.x, me.y, me.r) && S.ruum.naeb(me.x - 2.6, me.y, me.x, me.y)) { S.kahjusta(null, me, { raud: me.eluMax * PARV.osa }, { torjumatu: 1 }); S.touka(me, 1, 0, PARV.touge); } return; }
  if (me.surnud || jutt || me.x < V.x0 || me.x > V.x1 || me.y < V.y0 || me.y > V.y1 || (q.t -= dt) > 0) return; q.t = PARV.vahe - PARV.hoiatus; q.h = S.oht({ kuju: 'riba', x: V.x0 - 3, y: me.y, suund: 0, l: V.x1 - V.x0 + 6, w: PARV.w, t: PARV.hoiatus, varv: '#f0e6c4', kes: null }); q.h.t2 = PARV.hoiatus;
};

/* ===================================================================== Valvemägi =====================================================================
   Nõlv täis kirste, igaühe juures istub keegi, selg valguse poole. Tee käändub kaks korda kirsturidade vahelt läbi ja jõuab mäe otsa. Seal on Villu lahtine haud, selle ümber tühi ringtee (Kirstukandja väljak, raadius 12 m),
   ümber kirstud ja valguse pool mäe serv ja meri. Teine tee läheb paremalt kohtupuu alt läbi. Seisjate tee algab väljaku tagant ja on selle peatüki ajal kinni. */
const HAUD = { x: 58, y: 78, r: 12 };
/* Vana Aadam mäe otsas. Enne võitlust: kirst seljas. Pärast võitu istub ta kirstu kõrval, käsi kaanel. Kui boss langes sellel külastusel, võtab tegelane tema koha ja asendi üle, kui ta on istuma jõudnud (sama pilt, nii et midagi ei hüppa;
   laip ise kaoks poole minuti pärast ja kuni selleni oleks Aadamaid kaks). Kui Villu on mullas, seisab ta haua ääres ilma kirstuta, kübar käes, ja proovib vahel selga sirgu ajada. */
const KIRSTUTA = 'n_aadam', AARES = { x: HAUD.x + 1.4, y: HAUD.y - 2.7, suund: 7 }, SIRGU = 2.4;
const kandjad = S => S.olendid.find(k => k.t === 'kandja' && k.kes === 'kuri' && !k.peidus);
const abiline = S => S.olendid.find(o => o.npc === 'ott' && o.ilmus && !o.peidus);      // Ott, kes tuli võitluse ajal kirstu teise otsa alla: tema jääb sinna kuni matuseni ja matuselise Oti koht on seni tühi
const leinab = (S, dt) => {
  const E = S.K && S.K.edu; if (!E || !E.lipud) return; const q = S._leinab || (S._leinab = { a: S.olendid.find(o => o.npc === 'aadam') || null, k: '', t: 5 }), a = q.a; if (!a) return;
  const maetud = !!E.lipud.villu_maetud, haud = !maetud && M.kehtib({ yl: 'muld', etapp: 'haud' }, S.K), v = kandjad(S), b = haud && v && v.surnud ? v : null, k = maetud ? 'seisab' : haud ? 'istub' : 'kannab', udu = o => { if (!o.peidus) S.fx({ k: 'udu', x: o.x, y: o.y, r: 1.3, t: 2.2, varv: '#b9c4cc' }); };
  if (b) { a.x = b.x; a.y = b.y; a.suund = b.suund; if (b.surnud < 1.8) return; } else if (v && !maetud) { a.peidus = 1; return; }      // külaline, kelle oma lugu ei ole nii kaugel, näeb võõrustaja bossi, mitte kahte Aadamat
  if (k !== q.k) {
    const oli = q.k; q.k = k; a.vait = a.paigal = k === 'istub' ? 1 : 0; if (k === 'seisab' && oli) { udu(a); a.x = AARES.x; a.y = AARES.y; a.suund = AARES.suund * Math.PI / 4; udu(a); const h = abiline(S), ott = h && S.olendid.find(o => o.npc === 'ott' && !o.ilmus); if (ott) { udu(h); h.peidus = 1; ott.peidus = 0; udu(ott); } }
    a.kunst = k === 'seisab' ? KIRSTUTA : 'kandja'; S._anim(a, k === 'istub' ? 'surm' : 'seis'); if (k === 'istub') a.anim.t = 9; if (b) { a.peidus = 0; b.peidus = 1; }
  }
  if (k !== 'seisab' || a.peidus || (q.t -= dt) > 0) return; const too = a.anim.n === 'too'; q.t = too ? 6 + S.rnd() * 5 : SIRGU; if (too || a.anim.n === 'seis') S._anim(a, too ? 'seis' : 'too', 0, too ? 0 : SIRGU);
};
X.valvemagi = (rnd, o) => {
  const S = M.S, V2 = M._v2, W = 104, HH = 100, E = V2.alusta('valvemagi', W, HH, rnd, o, 'valgerohi', [['kulu', .07, .54, 2], ['paas', .10, .68, 5]]), j = E.j, lip = (o.K && o.K.edu && o.K.edu.lipud) || {}, maetud = !!lip.villu_maetud; let T, k, p;
  const f = rnd() * 6, c = x => 94 + 1.1 * Math.sin(x * .12 + f) + .6 * Math.sin(x * .37 + f * 2); kallas(E, c, 84);
  const TE = { laius: 2.2, lahti: 8.5, pind: 'tee', serv: 'kulu', looge: .7, kare: 1.6 }, RA = { laius: 1.4, lahti: 7.5, pind: 'kulu', serv: null, looge: .9 }, jx = j(82, 34, 1);
  const A = E.rada([[0, 14], [10, 15], [24, 19], j(41, 17, 1), j(58, 20, 1), [74, 25], jx, [73, 42], j(54, 43, 1), j(36, 43, 1), [22, 49], [19.6, 59], [31, 66], [45, 66], [54, 69]], Object.assign({ pea: 1 }, TE)), B = E.rada([jx, j(90, 45, 1), j(88, 59, 1), [77, 67], [67, 71]], Object.assign({ nimi: 'kohtutee' }, RA)), D = E.rada([[68, 76], [78, 78], [90, 77], [104, 79]], Object.assign({ nimi: 'the Standers’ Road' }, TE, { laius: 1.8, lahti: 7 }));
  M._v.varav(E, 'linnupank', A, 1); E.algus = { x: E.kohad.linnupank.x, y: E.kohad.linnupank.y }; const edasi = !!(o.K && M.nahtav(o.K, 'seisjad')); M._v.varav(E, 'seisjad', D, 0, 5, edasi ? null : { silt: 'The Standers’ Road', lukus: 'Beyond this it is so bright that the road cannot be seen.' }); if (!edasi) delete E.kohad.seisjad;      // 8. peatükis on tee lahti
  // Kirsturead: rida = [y, x0, x1]. Istuja on kirstust valguse pool, näoga kirstu poole
  E.lagend(46, 31, 24, 8, { hoia: 1, kare: .12 }); E.lagend(62, 53, 14, 6.4, { hoia: 1, kare: .12 });
  const kirst = (x, y, istub) => { const a = E.asi('mytsikirst', x, y, { v: rnd.t(1, 3), otsi: 0 }); if (a && istub) E.asi('istuja', a.x + rnd.v(-.4, .4), a.y + 1.3, { v: rnd.t(1, 2) }); return a; };
  const rida = (y, x0, x1, vahe) => { for (let x = x0; x <= x1; x += vahe) { const a = rnd(); if (a < .12) continue; if (a < .3) E.asi('puusark', x, y, { olek: 'kinni' }); else kirst(x, y, a > .42); } };
  rida(27, 31, 62, 4); rida(31, 29, 65, 4); rida(35, 31, 62, 4); rida(50, 54, 74, 4); rida(54, 52, 73, 4); rida(58, 56, 72, 4); T = E.raam(46, 31, 0); T.koht('read', 0, -2, 6);
  // Teel üles seisab kirste ka tee ääres
  for (const q of [.2, .29, .52, .6, .68, .83, .9]) { const z = A[Math.round(A.length * q)], y = A[Math.round(A.length * q) + 3], l = H(y[0] - z[0], y[1] - z[1]) || 1, s = rnd() < .5 ? 1 : -1; E.proovi('mytsikirst', z[0] - (y[1] - z[1]) / l * 3.2 * s, z[1] + (y[0] - z[0]) / l * 3.2 * s, { v: rnd.t(1, 3) }, 1.2, 6); }
  // Puhkekivi mäe jalamil
  k = [Math.round(rnd.v(17, 19)), 23]; E.lagend(k[0], k[1], 6, 4.6, { hoia: 1 }); T = E.raam(k[0], k[1], 0); T.koht('jalam', 0, -1.6, 4.5); T.asi('rahn', .4, 1, { m: 1.15, otsi: .4 }); T.asi('puusark', -2.8, .4, { olek: 'kinni' }); T.asi('pink', 3.4, .4); T.asi('kivi', 2, 2, { m: .8 }); T.asi('silt', 4.6, -2.4);
  // Valvajate pingid
  k = [33, 55]; E.lagend(k[0], k[1], 10.5, 6.6, { hoia: 1, kare: .12 }); T = E.raam(k[0], k[1], 0); { const q = T.koht('pingid', 0, -1, 5.5); q._vaht = [k[0] + .5, k[1] - .6]; } for (const [u, v, q] of [[-5.4, 2.4, 1], [-2.6, 3, 0], [.4, 3.2, 2], [3.4, 3, 1], [6.2, 2.2, 0]]) if (q) T.asi('istuja', u, v, { v: q }); else T.asi('pink', u, v); T.asi('pink', -6.4, -1.4, { peegel: 1 }); T.asi('pink', 7, -1.2, { peegel: 1 }); T.asi('kyynlajalg', -.9, 1.2, { m: .9 }); T.asi('mytsikirst', 4.4, .4, { v: 1 }); T.asi('korv', -4, 1.2); T.kraam(-7.6, 1.2, ['kotid', 'korv'], 1);
  // Kohtupuu: ainus suur puu mäel. Köis on kokku keeratud
  k = [Math.round(rnd.v(87, 89)), 53]; E.lagend(k[0], k[1], 9, 7.4, { hoia: 1, kare: .12 }); T = E.raam(k[0], k[1], 0); T.koht('kohtupuu', -.4, -2, 5); T.asi('kohtupuu', .5, 1.5, { otsi: 0, tapne: 1, jouga: 1, olek: maetud ? 'koieta' : 'koiega', tunnus: 'kohtuotsus' }); T.asi('laud', -4, 1.6, { otsi: .8 }); T.asi('pink', -4, .2, { otsi: .8 }); T.asi('pink', 4.4, .8); T.asi('pink', 4.6, -1); T.asi('kast', -1.6, 1.4, { m: 1.1 }); T.kamp(-2, -4.6, { liik: 'kaaren', meel: 'seisab', kaal: 3 });
  // Teekivi väljaku all, ruumi hingata
  S.teekivi(E, 49, 61, 0); E.lagend(49, 61, 6, 4);
  // Mäe ots: haud keskel, ring ümber tühi; kirstud ümber väljaku, ainult mitte valguse pool
  E.lagend(HAUD.x, HAUD.y, HAUD.r + 1.6, HAUD.r + .6, { hoia: 1, kare: .04 }); E.varvi(HAUD.x, HAUD.y, 7.4, 6.8, 'kulu', { kare: .16, teel: 1 }); E.varvi(HAUD.x + .6, HAUD.y, 2.6, 1.7, 'muld', { kare: .2, teel: 1 }); T = E.raam(HAUD.x, HAUD.y, 0); T.koht('haud', 0, 0, 5); T.asi('villuhaud', 0, 0, { otsi: 0, tapne: 1, jouga: 1, teel: 1, olek: maetud ? 'kinni' : 'lahti', tunnus: 'villu_haud' });
  for (let q = 0; q < 24; q++) { const w = q / 24 * R.TAU, u = Math.cos(w), v = Math.sin(w), x = HAUD.x + u * (HAUD.r + 2.6), y = HAUD.y + v * (HAUD.r + 1.8); if (v > .35 || (u > .82 && v > -.5)) continue; E.lagend(x, y, 1.6, 1.2, { kare: .1 }); if (rnd() < .82) kirst(x, y, 0); }
  E.kast(HAUD.x - HAUD.r, HAUD.y - HAUD.r, HAUD.x + HAUD.r, HAUD.y + HAUD.r, (i, x, y) => { if (H(x + .5 - HAUD.x, y + .5 - HAUD.y) < HAUD.r && !E.vesi[i]) E.tee[i] = 1; });
  // Haua ääres: Aadam, matuse ajal ka Kreet ja Ott kahel pool. Valguse pool jääb vabaks, sealt langeb kangelase vari hauale
  V2.tegelane(E, 'aadam', AARES.x, AARES.y, AARES.suund, { kunst: maetud ? KIRSTUTA : 'kandja', kunst2: KIRSTUTA, ootab: S => !(S.K.edu.lipud || {}).villu_maetud && !!kandjad(S) }); V2.tegelane(E, 'kreet', HAUD.x - 2.8, HAUD.y - .9, 7); V2.tegelane(E, 'ott', HAUD.x + 3.4, HAUD.y - .6, 5, { ootab: S => !!abiline(S) });
  // Ette tehtud kirst: rada läheb kõrvale kadakate taha
  k = [12, Math.round(rnd.v(81, 83))]; E.lagend(k[0], k[1], 6, 5, { hoia: 1 }); E.rada([[19.6, 59], j(11, 65, .8), [8.6, 73], [k[0] - 1, k[1] - 3]], { laius: 0, lahti: 2.4, pind: null, serv: null, pehme: 1, kare: .7, looge: .5 }); T = E.raam(k[0], k[1], 0); T.koht('oma', 0, 0, 4); T.asi('tyhikirst', .4, 1.4, { otsi: .4 }); T.asi('labidas', 2.6, 1.8); T.asi('kast', -2, 1.8); T.asi('pink', -.4, -2.4); S.peidik(E, k[0] + 3, k[1] - 1, 0, { v: [1, .82, .46] }); E.kohad.saladus = { x: k[0], y: k[1], r: 4 };
  // Kambad ja kirstud
  E.kambakoht(46, 24, { liik: 'kirstuvalvaja', kaal: 3 }); E.kambakoht(66, 31, { liik: 'kirstuvalvaja', kaal: 2.6 }); E.kambakoht(62, 47, { liik: 'kirstuvalvaja', kaal: 3 }); E.kambakoht(66, 62, { liik: ['kaaren', 'unetu'], kaal: 2.2 }); E.kambakoht(28, 34, { liik: ['kaaren', 'unetu'], kaal: 2.4 }); E.kambakoht(80, 42, { liik: 'unetu', kaal: 2.4 }); E.kambakoht(82, 64, { liik: 'kuldkagu', kaal: 2.6 }); E.kambakoht(26, 72, { liik: 'kaaren', kaal: 2.2 }); E.kambakoht(66, 14, { liik: ['unetu', 'kaaren'], kaal: 2.4 }); E.kambakoht(92, 38, { liik: 'kirstuvalvaja', kaal: 2.4 });
  E.lagend(28, 33, 8, 6); E.lagend(26, 72, 8, 5, { kare: .2 }); E.lagend(66, 13, 9, 5, { kare: .2 }); E.lagend(92, 38, 6.4, 5, { kare: .2 }); E.kirst(69, 11, { otsi: 2.4 }); E.kirst(96, 40, { otsi: 2.4 }); E.kirst(22, 74, { otsi: 2.4 }); E.kirst(26, 32, { otsi: 2.4 }); E.kraam(94, 58, ['kotid', 'tynn', 'korv'], 1.2); E.kraam(40, 71, ['korv', 'kotid'], 1.1);
  S.laternad(E, A, 18, { p: 'paevirn', algus: 26, laius: 3 }); E.kohad.lopp = E.kohad.boss = { x: HAUD.x, y: HAUD.y - 4, r: 8 };
  E.lagend(HAUD.x, 91.4, 22, 2.4, { kare: .1 }); E.kast(0, 88, W, HH, (i, x, y) => { if (!E.vesi[i] && y + .5 > c(x) - .6) E.lahti[i] = 0; }); servakivid(E, c, 14, W - 3, []);
  V2.aar(E, { vaba: (x, y) => y > 62 || x > 78 }); E.aar(Object.assign({ vaba: (x, y) => !(y > 62 || x > 78), tihedus: .85 }, LAGE));      // mäe ots on lage ja kohtupuu üksi
  V2.hajuta(E, [[3, 'kadakas'], [2, 'kadakad'], [2, 'paas'], [1.6, 'rahn'], [2, 'kivid'], [2.4, 'rohi']], 26, { vahe: 5 }); M._v.rohi(E, 110); V2.valgeks(E, [[HAUD.x, HAUD.y, 15], [46, 31, 20], [33, 55, 8], [18, 23, 5]]); V2.vaade(E, 'valvemagi', ['teekivi']); V2.varjudeta(E, 12, { kast: { x0: 8, y0: 10, x1: 96, y1: 66 }, vahe: 5 }); for (const n of E.npc) { const b = E.i(n.x, n.y); if (E.omanik[b] === -1) E.omanik[b] = 0; }
  // Kirstukandja on siin bossina, kui Kreedaga on räägitud, ja mitte siis, kui haua ääres seisavad Aadam, Kreet ja Ott (matus ja peielaud).
  // Pärast matust saab temaga uuesti võidelda alles siis, kui Seisjate teel on käidud: tee sinna läheb üle väljaku ja võidetud boss oleks 8. peatüki alguses mööda pääsmatult ees
  const kaidud = (o.K && o.K.edu && o.K.edu.kaidud) || {}, kandja = !!lip.villu_sonad && (!maetud || !!kaidud.seisjad) && !M.kehtib({ yl: 'muld', etapp: ['haud', 'peied'] }, o.K);
  E.asusta(); const ala = V2.valmis(E, E.lopeta({ kambad: { arv: [12, 14] }, boss: () => { if (kandja) E.olend('kandja', HAUD.x + 4.6, HAUD.y - .6, { boss: 1, suund: 7, grupp: 900 }); }, rahu: { x0: HAUD.x - HAUD.r, y0: HAUD.y - HAUD.r, x1: HAUD.x + HAUD.r, y1: 96 }, seinaH: 3 }));
  V2.objektiks(ala, 'kohtupuu'); V2.objektiks(ala, 'villuhaud'); const seis = l => ({ villuhaud: l.villu_maetud ? 'kinni' : 'lahti', kohtupuu: l.villu_maetud ? 'koieta' : 'koiega' });
  ala.lavastus = (S, dt) => { V2.tegelased(S, ala); leinab(S, dt); if (S.samme % 10) return; V2.olekud(S.obj, S.K, seis); V2.tekstid(ala.id, ala.kohad, S.K); }; return ala;
};

/* ===================================================================== Laev Lubadus =====================================================================
   Täies purjes laev klaassiledal merel: tekk 26 × 8 m, keskel mast, paremal otsas kapteni laud, vasakul rool ja köisredel tagasi. Tekk on tühi, kuni kangelane sealt üle läheb: iga paari sammu järel ronivad uppunud üle parda. */
const LAEV = { x0: 9, y0: 11, x1: 35, y1: 19 }, OOTAB = { x: 35.5, y: 1.2 };      // simulatsioon tõstab koletise lähimale vabale ruudule kuni 8 m kauguselt: ootajad peavad tekist kaugemal olema
/* Uppunute kolm lainet: kui kangelane jõuab x-ini, tulevad kolm: [x, y vees, hüppe suund] */
const LAINED = [{ x: 15, L: [[17.5, 20, -Math.PI / 2], [20, 10, Math.PI / 2], [14.4, 10, Math.PI / 2]] }, { x: 20.5, L: [[25, 20, -Math.PI / 2], [18, 10, Math.PI / 2], [26, 10, Math.PI / 2]] }, { x: 26, L: [[36.3, 12.1, 2.8], [22, 20, -Math.PI / 2], [29.6, 10, Math.PI / 2]] }];
X.lubadus = (rnd, o) => {
  const V2 = M._v2, W = 44, HH = 30, E = V2.alusta('lubadus', W, HH, rnd, o, 'meri'), D = LAEV, p = E.P('laudtee'); let q; E.vesi.fill(1); E.kast(D.x0, D.y0, D.x1, D.y1, (i, x, y) => { if ((x === D.x0 || x === D.x1 - 1) && (y === D.y0 || y === D.y1 - 1)) return; E.vesi[i] = 0; E.lahti[i] = E.hoitud[i] = 1; E.pind[i] = p; }); E.kast(D.x1, D.y0 + 2, D.x1 + 2, D.y1 - 2, i => { E.pind[i] = p; E.vesi[i] = 0; E.tokk[i] = 2; });
  // Reeling ümber teki on ainult pilt: selle taga on vesi
  const reeling = (x, y, s) => E.asjad.push({ p: 'reeling', x, y, s }); for (let x = D.x0 + 2; x < D.x1 - 1; x += 2) { reeling(x, D.y0, 'x'); reeling(x, D.y1, 'x'); } for (let y = D.y0 + 2; y < D.y1 - 1; y += 2) { reeling(D.x0, y, 'y'); reeling(D.x1, y, 'y'); }
  const asi = (n, x, y, v) => E.asi(n, x, y, Object.assign({ tapne: 1, jouga: 1 }, v)); asi('mast', 22.5, 15.5); asi('rool', 11.5, 16.5); asi('kaptenilaud', 32.5, 16.5, { tunnus: 'laevapaevik' }); asi('pink', 32.5, 15.3); asi('tynn', 10.5, 17.5); asi('tynn', 24.6, 17.6); asi('tynn', 25.6, 17.9); asi('kast', 27.6, 17.6); asi('kotid', 19.4, 11.6); asi('ankur', 33.6, 12.4, { m: .9 }); asi('korv', 14.6, 17.7); E.kraam(17.6, 17.7, ['tynn', 'kast'], 1); E.kirst(33.4, 17.6, { otsi: 1 });
  asi('koisredel', 11.4, D.y0 + .25, { s: 'x', labi: 1 }); { const v = E.valja('linnupank', 11.5, D.y0 + .8, { r: .95 }); v.tulek = { x: 12.4, y: 14 }; E.kohad.linnupank = { x: 12.4, y: 14, r: 1.5 }; } E.algus = { x: 12.4, y: 14 }; E.koht('tekk', 19.6, 14.4, 4); q = E.koht('kajut', 31.4, 14.6, 3.6); q._vaht = [30.4, 14.4]; E.kohad.lopp = { x: 31.4, y: 14.6, r: 4 }; E.kohad.saladus = { x: 31.4, y: 14.6, r: 3 };
  E.kast(D.x0, 13, D.x1 - 4, 15, i => { E.tee[i] = 1; }); for (let k = 0; k < 9; k++) { const x = rnd.v(3, W - 3), y = rnd() < .5 ? rnd.v(2, 7) : rnd.v(23, 28); E.asi(rnd() < .6 ? 'rannakivi' : 'puunott', x, y, { vette: 1, m: rnd.v(.6, 1) }); }
  E.asusta(); const boss = () => { const g = ++E.grupp; for (let k = 0; k < 2; k++) E.olend('linnuparv', 25.4 + k * 1.6, 13 + k * 1.4, { grupp: g, meel: 'seisab', suund: 4 }); LAINED.forEach((z, n) => { const g = ++E.grupp; z.L.forEach((_, k) => E.olend('uppunu', OOTAB.x + (n * 3 + k) * .8, OOTAB.y, { grupp: g, meel: 'varitseb', suund: 4 })); }); };
  const ala = V2.valmis(E, E.lopeta({ kambad: { arv: [0, 0], eliite: [0, 0] }, boss })); ala.lavastus = ronivad(ala); return ala;
};
/* Lained: kui keegi kangelastest jõuab tekil kaugemale, keeb vesi parda taga ja 0,9 s pärast ronivad uppunud üle. Koos mängides liigutab koletist see seade, kelle oma ta on (o.nukk = võõras) */
/* Efekt parda taga vees, piisad lendavad laevast eemale */
const vees = (mis, k, v) => Object.assign({ k: mis, x: k[0] - Math.cos(k[2]) * .3, y: k[1] - Math.sin(k[2]) * .3, suund: k[2] + Math.PI }, v);
const ronivad = ala => (S, dt) => {
  M._v2.tegelased(S, ala); const q = S._lained || (S._lained = { t: LAINED.map(() => 0), U: S.kurjad.filter(z => z.t === 'uppunu' && z.y < 3) }); if (q.labi) return; let x = S.me.surnud ? 0 : S.me.x; for (const s of S.teised) if (!s.surnud && !s.eemal) x = Math.max(x, s.x);
  LAINED.forEach((z, n) => {
    const t0 = q.t[n]; if (t0 < 0 || (!t0 && x < z.x)) return; q.t[n] += dt; if (!t0) for (const k of z.L) S.fx(vees('keeb', k, { r: .95, t: 1.5 }));
    if (q.t[n] < .9) return; q.t[n] = -1; if (q.t.every(v => v < 0)) q.labi = 1; z.L.forEach((k, v) => { const o = q.U[n * 3 + v]; if (!o || o.surnud) return; S.fx(vees('sulps', k, { r: .85 })); if (o.nukk) return; o.x = k[0]; o.y = k[1]; o.kodu = { x: k[0] + Math.cos(k[2]) * 2.4, y: k[1] + Math.sin(k[2]) * 2.4 }; o.suund = k[2]; o.vx = o.vy = 0; o.tegu = null; o.labip = .3; S.syst(o, { suund: k[2], kiirus: 3.8, t: .6, z: .8, labi: 1, lend: 1 }); S.arata(o); });
  });
};

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

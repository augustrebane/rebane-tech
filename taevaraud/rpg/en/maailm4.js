/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm4.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 10. peatüki viis ala: Jäätee, Rannaküla, Roostik, Piirivainu ja Maakuninga küün (rpg/MAAILM4.md, osa 3).
   Paariline on maailm.js: see fail lisab kirjeid tema tabelitesse ega muuda olemasolevaid. Laetakse pärast faili maailm3.js (sealt on ilm, jäljed ja rüsijää); lõpus avatakse 10. peatükk (L.peatykk10, lugu4.js).

   MANDER on kolmas maa: SAARED[3], kodu Rannaküla. Jäätee ise on veel saare poolel (saar 1): kes seal sureb, ärkab Koidu külas.
     Alad tõusevad kangelasega kaasa oma arvuga E.saabus4; raskus hakkab kehtima, kui peatükk on läbi (alade väljad saabus ja labi).
   LAPID (sim-piir.js): iga ala peale küla on jagatud lappideks, ala.lapid.ruut annab igale ruudule numbri. Piiri näitavad põhutriip ja kivid (piirid()), joont ekraanil ei ole.
     Õlgkuju väli kodu on loos koha nimi, siin saab sellest selle koha lapi number (valmis()). Koju viidud kuju seisab omal maal ka järgmisel korral.
   KÜLA: kuju nurk rehe all on Koidu külas, talveKyla konksu küljes. */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {}, X = M.EHITA = M.EHITA || {}, H = Math.hypot, F = Math.floor, V3 = M._v3, V2 = M._v2;
const lisa = (T, uued) => { for (const k in uued) if (!(k in T)) T[k] = uued[k]; return T; };

/* ---------- Alad ---------- */
const PTK = { peatykk: [10, 99] }, OMA = { peatykk: 10, sees: 0, teekivi: 1, talv: 1, kui: PTK, saabus: 'saabus4', labi: 'peatykk10_labi' };
const A = (nimi, lyhi, tase, kaart, naabrid, v) => Object.assign({ nimi, lyhi, tase, naabrid, kaart, saar: 3 }, OMA, v);
lisa(M.alad, {
  jaatee:       A('Ice Road', 'Branches show the way. One standing figure shows nothing.', [53, 53], [70.5, 39.3], ['lumerand', 'rannakyla'], { saar: 1, leht: 3 }),
  rannakyla:    A('Shore Village', 'Every window faces the sea. Nobody looks the other way.', [53, 53], [76, 40.5], ['jaatee', 'roostik', 'piirivainu'], { rahulik: 1 }),
  roostik:      A('Reedbeds', 'There are many paths. Most of them end in water.', [53, 54], [83.5, 26.6], ['rannakyla', 'piirivainu']),
  piirivainu:   A('Boundary Meadow', 'Six lands, three empty farms and one row, waiting.', [54, 55], [84.1, 37.3], ['rannakyla', 'roostik', 'kuningakyyn']),
  kuningakyyn:  A('The Land King’s Barn', 'The straw is knee-deep. Someone has arranged it for sleeping.', [56, 56], [90.4, 43.7], ['piirivainu'], { boss: R.koletised && R.koletised.maakuningas ? 'maakuningas' : undefined })
});
lisa(M.kohad, {
  jaatee: {
    tee: { n: 'Branches in the Ice', t: 'Juniper branches line the road in two rows. They are just as straight for anyone coming back.' }, seisja: { n: 'The Standing Figure', t: 'It stands in the middle of the sea, its back to the island. The wind does not move it.' },
    saarepool: { n: 'The Island Side', t: 'From here on the ice belongs to Koidu village. You fish on your own side.' }, laager: { n: 'A Night on the Ice', t: 'A sledge, a fire pit and two seats. Nobody wanted to go on in the dark.' }, auk: { n: 'Fishing Hole', t: 'Thin ice has closed the hole. The line is still down there.' }
  },
  rannakyla: {
    rand: { n: 'Shore Village Landing', t: 'The elder stands where a newcomer can be seen soonest.' }, pood: { n: 'The Straw Plaiter’s Shelter', t: 'The baskets stand in order of size. At the end is an empty space, as tall as a man.' }, sepikoda: { n: 'Aadu’s Smithy', t: 'The anvil stands out in the wind. An open door would face the neighbours.' },
    kaev: { n: 'The Village Well', t: 'Iron from seven houses holds the well frame together.' }
  },
  roostik: {
    rannamaa: { n: 'Shore Village Hayfield', t: 'Shore Village land ends where the reeds begin. The stone says the same.' }, kuju: { n: 'The Figure in the Reeds', t: 'The reeds around it are trampled flat. The tracks only lead in.' }, saar: { n: 'The Dry Island', t: 'Six beds lie side by side here, and a seventh apart.' },
    huik: { n: 'The Long Path', t: 'Nobody cuts reeds here. Whoever came to cut them listened, and left.' }, vesi: { n: 'The End of the Path', t: 'The path ends in open water. The tracks go on for two more steps.' }
  },
  piirivainu: {
    suur_kivi: { n: 'The Great Boundary Stone', t: 'The stone stands between two villages. Each side keeps its own count.' }, luhamaa: { n: 'Luha', t: 'Two bowls were left on the table. The door is ajar.' }, konnumaa: { n: 'Kõnnu', t: 'The window facing Luha is boarded up. The boards are older than the roof.' },
    kuju_luha: { n: 'Luha’s figure', t: 'It was brought here at night and set down facing home.' }, kuju_konnu: { n: 'Kõnnu’s figure', t: 'The hat is newer than the coat. The hat was given for the journey.' }, rida: { n: 'The Row of Figures', t: 'Five figures stand in a row. No stone says whose land this is.' }, vaike_kivi: { n: 'The Small Boundary Stone', t: 'The ground around the stone is trodden hard from both sides.' }, tyhi: { n: 'The Third Farm', t: 'Most of the figures were brought here. There was nobody left to carry them on.' }
  },
  kuningakyyn: { uks: { n: 'The Barn Mouth', t: 'There are no doors. The clothes lie on the ground by the entrance, each on its own.' }, pohk: { n: 'The Straw', t: 'The straw is raked into four parts, with a bed in the middle of each.' }, pold: { n: 'The Unploughed Field', t: 'A plough stands here. The horse went home, the man stayed.' } }
});
M.SAARED[3] = M.SAARED[3] || { nimi: 'Mainland', kodu: 'rannakyla', kohas: 'in Shore Village', kohta: 'to Shore Village' };
M.TEENIJAD[3] = M.TEENIJAD[3] || { sepp: 'aadu', pood: 'kroot', mall: 'ell', ravi: 'kroot', aidakast: 'priidik', pors: 'rein' };

/* ---------- Ilm, heli, koletised, pakid ---------- */
const ilm = (id, taust, varv, tugevus, uduV, uduT, v) => { M.ILM[id] = Object.assign({ taust, suund: [-.52, -.52, .58], varv, tugevus, udu: { v: uduV, tihedus: uduT }, sadu: 'lumi', toon: 'talv', talv: .8, lumi: {} }, v); };      // veebruar: valgust on rohkem ja lumi on õhem kui 9. peatükis
ilm('jaatee', [.170, .200, .255], [.72, .84, 1], .88, [.52, .60, .70], .085, { talv: .95 });
ilm('rannakyla', [.180, .185, .225], [.96, .84, .74], .86, [.54, .55, .62], .055, { talv: .75 });
ilm('roostik', [.165, .165, .185], [.98, .82, .60], .80, [.52, .50, .50], .110, { talv: .55 });
ilm('piirivainu', [.170, .175, .215], [.92, .84, .78], .84, [.52, .53, .59], .075, { talv: .72 });
ilm('kuningakyyn', [.150, .150, .185], [.90, .74, .58], .76, [.44, .43, .47], .090, { talv: .62 });
lisa(M.HELI, { jaatee: { muusika: 'rand', taust: 'jaatee' }, rannakyla: { muusika: 'kyla', taust: 'talvekyla' }, roostik: { muusika: 'raba', taust: 'jaaroostik' }, piirivainu: { muusika: 'talud', taust: 'vainu' }, kuningakyyn: { muusika: 'katku', taust: 'kyyn' } });
lisa(M.LIIGID, {
  jaatee: [[3, 'olesant'], [2.5, 'harmatanu'], [2, 'marukoer']],
  roostik: [[3.5, 'olesant'], [2.5, 'harmatanu'], [1.6, 'marukoer']].concat(R.koletised && R.koletised.hyyp ? [[2.2, 'hyyp']] : []),
  piirivainu: [[3, 'olesant'], [2.6, 'piirihoidja'], [2, 'marukoer'], [2, 'peremeheta']],
  kuningakyyn: [[3, 'olesant'], [2, 'piirihoidja'], [2, 'peremeheta'], [1.5, 'harmatanu']]
});
lisa(M.KAMBAD, { olesant: { n: [3, 4], meel: ['rändab', 'seisab'] }, piirihoidja: { n: [1, 1], kaasa: [['olesant', .6, [1, 2]]], meel: ['valvab'] }, peremeheta: { n: [2, 3], meel: ['seisab', 'rändab'] }, hyyp: { n: [1, 1], meel: ['seisab'] } });
lisa(M.KAMBA_SUURUS, { jaatee: .85, roostik: .9, piirivainu: .9, kuningakyyn: .9 });
lisa(M.PAKID, { jaatee: ['yhis', 'talv', 'oled', 'rand'], roostik: ['yhis', 'talv', 'oled', 'rand', 'raba', 'kyla', 'talud'], piirivainu: ['yhis', 'talv', 'oled', 'kyla', 'talud', 'raba'], kuningakyyn: ['yhis', 'talv', 'oled', 'kyla', 'talud', 'raba'], rannakyla: ['yhis', 'talv', 'oled', 'kyla', 'rand', 'talud', 'raba'] });

/* Saare kaardi pilt (plaadi pikslites: x, tee ots y, märgi y). Kaar: kui palju tee kõrvale kaldub */
const KAARDIL = { jaatee: [1672, 588, 574], rannakyla: [1762, 606, 592], roostik: [1880, 430, 416], piirivainu: [1890, 566, 552], kuningakyyn: [1992, 648, 634] }, KAARDITEED = { 'jaatee-rannakyla': 8, 'rannakyla-roostik': -14, 'rannakyla-piirivainu': 10, 'roostik-piirivainu': 12, 'piirivainu-kuningakyyn': 10 };
{ const enne = M.kaardile, JAALE = [[779, 1266], [930, 1262], [1130, 1175], [1340, 1015], [1520, 835], [1625, 690], [1672, 588]], kaar = P => { const T = [], n = P.length - 1; for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { const t = k / 6, [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n, i + 2)]]; T.push([0, 1].map(z => Math.round((2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * t * t + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * t * t * t) * 5) / 10)); } T.push(P[n]); return T; };      // Jäätee läheb Hülgerannast üle mere ümber saare lõunaotsa
  M.kaardile = p => { enne(p); if (!p.kohad || p.kohad.jaatee) return; Object.assign(p.kohad, KAARDIL); if (p.z) p.z[3] = .5; if (p.teed) p.teed['lumerand-jaatee'] = kaar(JAALE); if (p.teed) for (const v in KAARDITEED) { const [a, b] = v.split('-').map(k => p.kohad[k]), l = H(b[0] - a[0], b[1] - a[1]), T = []; for (let i = 0; i <= 16; i++) { const t = i / 16, k = Math.sin(t * Math.PI) * KAARDITEED[v]; T.push([Math.round((a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * k) * 10) / 10, Math.round((a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * k) * 10) / 10]); } p.teed[v] = T; } }; }

/* Teede pikkused juhatusele (yl.js, Y.TEED; trükib f6-ylesanded.js teed) */
M.TEED4 = {
  lumerand: { 'kyla jaalaev': 79, 'kyla jaatee': 86, 'kyla *': 37, 'jaalaev jaatee': 20, 'jaalaev *': 44, 'jaatee *': 53 },
  jaatee: { 'lumerand rannakyla': 96, 'lumerand *': 79, 'rannakyla *': 23 },
  rannakyla: { 'jaatee roostik': 59, 'jaatee piirivainu': 59, 'jaatee *': 21, 'jaatee @': 24, 'roostik piirivainu': 64, 'roostik *': 38, 'roostik @': 39, 'piirivainu *': 46, 'piirivainu @': 37, '* @': 10 },
  roostik: { 'rannakyla piirivainu': 68, 'rannakyla *': 73, 'piirivainu *': 29 },
  piirivainu: { 'rannakyla kuningakyyn': 105, 'rannakyla roostik': 80, 'rannakyla *': 49, 'kuningakyyn roostik': 108, 'kuningakyyn *': 57, 'roostik *': 63 },
  kuningakyyn: { 'piirivainu *': 25 }
};

/* ---------- Lapid ja piirid ---------- */
const lapid = (E, f) => { const L = E._lapid = new Uint8Array(E.n); for (let i = 0; i < E.n; i++) { const x = i % E.w, y = (i - x) / E.w; L[i] = f(x + .5 + (E.myra(x, y, .09, 61) - .5) * 7, y + .5 + (E.myra(x, y, .09, 62) - .5) * 7); } return L; };
/* Põhutriip ja kivid seal, kus kaks lappi kokku saavad */
const piirid = (E, o) => {
  o = Object.assign({ kivi: 7, samm: .82 }, o); const L = E._lapid, r = E.rnd, T = [], K = []; for (let i = 0; i < E.n; i++) {
    const x = i % E.w, y = (i - x) / E.w, a = x < E.w - 1 ? i + 1 : i, b = y < E.h - 1 ? i + E.w : i; if (!(E.lahti[i] || E.lahti[a] || E.lahti[b]) || E.vesi[i] || (o.jata && o.jata(x, y)) || (L[a] === L[i] && L[b] === L[i])) continue; const px = x + (L[a] !== L[i] ? 1 : .5), py = y + (L[b] !== L[i] ? 1 : .5);
    if (T.every(q => H(q[0] - px, q[1] - py) > o.samm)) { T.push([px, py]); E.asi('pohk', px + r.v(-.15, .15), py + r.v(-.15, .15), { jouga: 1, tapne: 1, m: r.v(.44, .74), peegel: r() < .5 }); }
    if (E.teeK[i] > 1.7 && !E.omanik[i] && K.every(q => H(q[0] - px, q[1] - py) > o.kivi) && E.asi('piirikivi', px, py, { m: r.v(.6, .8), v: r.t(1, 2) })) K.push([px, py]);
  } return T.length;
};
/* Ala andmetele lapid; kujudele nende maa number; koju viidud kuju seisab omal maal */
const valmis = (E, ala) => {
  const L = E._lapid, K = E.o.K, tehtud = (K && K.edu && K.edu.kasutatud) || {}, l = (K && K.edu && K.edu.lipud) || {}; ala.lapid = { ruut: L };
  for (const o of ala.obj) { if (!o.kuju) continue; const k = ala.kohad[o.kodu]; o.kodu = k ? L[F(k.y) * ala.w + F(k.x)] : 0; const q = R.lugu.paigutus.find(z => z.id === o.id) || {}; if (k && tehtud[o.id] && !l[q.kadub]) { o.x = k.x + 1.2; o.y = k.y + 1; o.kodus = 1; o.tegu = o.silt = ''; delete o.peidus; } }
  return ala;
};
const S = () => M.S, OKSAD = (E, P, o) => { o = Object.assign({ vahe: 6.4, laius: 2.6 }, o); for (let k = 8; k < P.length - 8; k += Math.round(o.vahe * 2)) { const a = P[k - 2], b = P[k + 2], l = H(b[0] - a[0], b[1] - a[1]) || 1; for (const s of [-1, 1]) E.asi('jaaoks', P[k][0] - (b[1] - a[1]) / l * o.laius * s, P[k][1] + (b[0] - a[0]) / l * o.laius * s, { m: E.rnd.v(.85, 1.15), v: E.rnd.t(1, 2) }); } };
const hanged = (E, n, L) => { const r = E.rnd; for (let q = 0; q < n * 16 && n; q++) { const i = F(r() * E.n), x = i % E.w, y = (i - x) / E.w; if (!E.lahti[i] || E.tee[i] || E.hoitud[i] || E.teeK[i] < 2.4) continue; if (E.asi(r.vali(L || ['hang']), x + .5, y + .5, { m: r.v(.7, 1.35), peegel: r() < .5 })) n--; } };
const MADAL = [[3, 'hang', .7, 1.2], [2, 'kadakas', .45, .75], [1.6, 'kivi', .8, 1.3]], ALUS = [[4, 'rohi', .8, 1.25], [1, 'kivi', .5, .8]];
/* Puud talvel: raagus ja mustad, tee poolt madal */
const mets = (E, o) => E.aar(Object.assign({ korge: [[3, 'kuusk', .8, 1.15], [2.4, 'kuivpuu', 1.05, 1.4], [1.4, 'kadakas', .9, 1.2]], kesk: [[2, 'kadakas', .7, 1], [2, 'hang', .9, 1.4], [1, 'kuusk', .4, .6]], madal: MADAL, alus: ALUS, pind: 'kulu' }, o));

/* ===================================================================== Jäätee =====================================================================
   Lai jää kahe maa vahel. Saar on vasakul, mander paremal; kadakaoksad kahel pool teed. Keset merd seisab üks, kes teed ei näita. */
X.jaatee = (rnd, o) => {
  const W = 104, HH = 78, E = M._v.alusta('jaatee', W, HH, rnd, o, 'jaa', [['hall', .085, .60, 3]]), j = E.j; E.peegelda = 0; let T, k;
  const P = E.rada([[14, 0], [18, 12], j(30, 20), [47, 32], j(62, 42), j(78, 54), [88, 66], [92, 78]], { pea: 1, laius: 2.4, lahti: 13, pind: null, serv: null, looge: 1 });
  M._v.varav(E, 'lumerand', P, 1, 5, { kus: 8 }); M._v.varav(E, 'rannakyla', P, 0, 5, { kus: 8 }); E.algus = { x: E.kohad.lumerand.x, y: E.kohad.lumerand.y };
  E.lagend(46, 33, 17, 13, { kare: .2 }); E.lagend(26, 18, 12, 10, { kare: .22 }); E.lagend(74, 50, 15, 11, { kare: .22 }); E.lagend(60, 24, 11, 8, { kare: .25 }); E.lagend(38, 50, 11, 8, { kare: .25 }); E.lagend(86, 38, 9, 8, { kare: .25 }); E.varvi(47, 33, 6.5, 5, 'hall', { kare: .3 });
  lapid(E, (x, y) => (x + y < 58 ? 2 : x + y > 128 ? 3 : 1));
  // Seisja: ta on teest paar sammu kõrval, lage ümber
  E.koht('seisja', 46.5, 35.5, 5); E.kast(43, 32, 50, 39, i => { E.hoitud[i] = 1; }); for (const q of [[44.2, 37.2], [48.8, 36.6]]) E.asi('hang', q[0], q[1], { m: .6 });
  E.koht('saarepool', 25, 19.5, 5); E.koht('tee', 33, 24, 4); E.kohad.lopp = { x: 78, y: 54, r: 4 };
  // Öömaja jääl: regi, lõkkease, kaks istet
  k = [66, 26]; T = E.raam(k[0], k[1], 0); T.koht('laager', 0, 0, 5); T.laik(.5, .5, 1.8, 1.5, 'tuhk', { kare: .25 }); T.asi('lokkease', .5, .5, { sirge: 1 }); T.asi('puunott', -2.2, 1.8); T.asi('puunott', 2.6, 2.2); T.asi('vanker', -3.6, 4.2); T.asi('pohk', -1, 3, { m: .9 }); T.kraam(3.4, -1.4, ['kotid', 'kast']); T.kirst(-4.6, 1.2, { suur: rnd() < .35 }); T.valgus(.5, .5, { r: 4, v: [1, .52, .2], h: .4, vir: .22 }); T.kamp(0, -2, { liik: 'olesant', kaal: 2.4 });
  // Kalaauk: vesi on alles lahti, ümber jäätükid
  k = [34, 53]; E.veega(k[0], k[1] + 1, 2.4, 1.9, 'meri', { kare: .2 }); T = E.raam(k[0], k[1], 0); T.koht('auk', 0, -2.6, 4); for (const q of [[-3.4, 1], [-1.8, 3.6], [2.6, 3.2], [3.6, .4]]) T.asi('jaapank', q[0], q[1], { m: rnd.v(.6, .9) }); T.asi('korv', -2.2, -2.4); T.asi('paat', 6, -1.5, { otsi: 1 }); E.kohad.saladus = { x: k[0], y: k[1] - 2.6, r: 4 }; S().peidik(E, k[0] - 5, k[1] - 4, 0); T.kamp(3, -4, { liik: 'harmatanu', kaal: 2 });
  S().teekivi(E, 82, 50, 0); T = E.raam(88, 36, 0); T.asi('puunott', 0, 0); T.asi('ankur', 1.8, 1.4); T.kraam(-2, 1.4, ['tynn', 'tynn']); T.kirst(2.8, -1); E.kambakoht(86, 40, { liik: 'marukoer', kaal: 1.6 }); E.kambakoht(56, 44, { kaal: 1.4 }); E.kambakoht(62, 24, { kaal: 1.2 }); E.kambakoht(26, 12, { kaal: .8 });
  OKSAD(E, P); piirid(E, { kivi: 60 }); hanged(E, 34, ['hang', 'jaapank', 'hang']);
  const kaugel = E.kaugus(i => E.lahti[i] === 1, 7); V3.rysi(E, (x, y) => kaugel[E.i(x, y)] > 0 && !E.omanik[E.i(x, y)] && !E.vesi[E.i(x, y)] && E.obj.every(q => H(q.x - x, q.y - y) > 2), { tihe: .5 });
  // üks rada läheb saarelt seisjani, vaatab ja tuleb tagasi: Ell
  const v = E.kohad.lumerand; for (const n of [-.5, .5]) V3.jaljed(E, V3.teekond(E, [v.x, v.y], [44.6, 33.6]), { nihe: [n, -n], tugevus: .75, hajub: .04, tagasi: n > 0 });
  E.asusta(); return valmis(E, E.lopeta({ kambad: { arv: [7, 9], eliite: [1, 2] }, rahu: { x0: 41, y0: 30, x1: 52, y1: 41 } }));
};

/* ===================================================================== Rannaküla =====================================================================
   Rand on all vasakul, meri jääs. Seitse maja, ukselatern igal ühel; keskel kaev. Kõigil sama: puud ja rohi on alati ühest seemnest. */
X.rannakyla = (rnd0, o) => {
  const rnd = R.juhus('rannakyla'), W = 74, HH = 68, E = M._v.alusta('rannakyla', W, HH, rnd, Object.assign({}, o, { peegel: 0 }), 'kulu', [['muru', .08, .60, 2]]); E.peegelda = 0; let T, q; const c = x => 15 + 1.1 * Math.sin(x * .17 + .8) + Math.max(0, x - 50) * .2, jaa = E.P('jaa'), kruus = E.P('kruus');
  for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = y + .5 - c(x) + (E.myra(x, y, .3, 1) - .5) * 1.3; if (d < 0) { E.pind[i] = jaa; if (d > -7 && x > 7 && x < 58) E.lahti[i] = 1; } else if (d < 3 + (E.myra(x, y, .16, 6) - .5) * 3) { E.pind[i] = kruus; if (x > 7 && x < 60) E.lahti[i] = 1; } }
  E.lagend(34, 28, 15, 11, { kare: .1 }); E.lagend(20, 30, 10, 9, { kare: .12 }); E.lagend(50, 30, 10, 9, { kare: .12 }); E.lagend(28, 44, 12, 8, { kare: .12 }); E.lagend(48, 43, 11, 8, { kare: .12 });
  const TE = { laius: 2.5, lahti: 7, pind: 'tee', serv: 'kruus', looge: .4, kare: 1.3 }, RA = { laius: 1.4, lahti: 5, pind: 'tee', serv: null, looge: .4, kare: 1 };
  const P = E.rada([[26, 0], [27, 8], [29, 16], [33, 25], [34, 30]], Object.assign({ pea: 1 }, TE)), B = E.rada([[34, 30], [30, 38], [24, 48], [20, 58], [18, 68]], Object.assign({ pea: 1 }, TE)), D = E.rada([[34, 30], [46, 34], [56, 42], [64, 46], [74, 49]], Object.assign({ pea: 1 }, TE)); E.rada([[33, 26], [22, 27], [16, 29]], RA); E.rada([[36, 29], [46, 25], [51, 25]], RA); E.rada([[46, 34], [44, 41]], RA);
  E.kast(22, 0, 32, 14, i => { if (E.lahti[i]) E.pind[i] = jaa; }); M._v.varav(E, 'jaatee', P, 1, 5, { kus: 6 }); M._v.varav(E, 'roostik', B, 0, 5, { kus: 6 }); M._v.varav(E, 'piirivainu', D, 0, 5, { kus: 6 }); E.varvi(34, 29, 5, 3.6, 'munakivi', { kare: .2 });
  OKSAD(E, P.slice(0, 26), { vahe: 4 });
  // Rand: vanem Priidik, paadid kummuli, võrgud
  T = E.raam(31, 18, 0); T.koht('rand', 1.4, 1, 3.4); T.asi('pink', 3.4, 2.4); T.asi('latern', -1.8, 1.6); E.asi('paat', 41, 17.4, { peegel: 1 }); E.asi('paat', 15.5, 17.6); E.asi('paat', 46.4, 18.8); for (const [x, y] of [[19.6, 19.4], [51.6, 20.4]]) E.asi('vorgud', x, y); E.asi('puunott', 37.4, 15.8); E.asi('ankur', 13.4, 19.6);
  // Seitse maja: uksed mere poole
  const maja = (x, y, v, l) => { E.asi('rehielamu', x, y, { v, tapne: 1, metsa: 1 }); if (l !== 0) { E.asi('latern', x + 3.4, y - 3.9); } }; maja(14, 33, 1); maja(17.5, 46, 2); maja(33, 46.5, 1); maja(46.5, 49, 2); maja(60, 34, 1); maja(35, 38.6, 2, 0); E.asi('saun', 9.5, 25, { tapne: 1, metsa: 1 });
  E.asi('ait', 25, 36.4, { tapne: 1 }); E.asi('ait', 54.6, 50, { metsa: 1 }); E.asi('puuriit', 20, 38.4); E.asi('puuriit', 40.6, 47); E.asi('puuriit', 53, 45.6, { peegel: 1 }); E.kraam(22, 33.6, ['tynn', 'kast'], 1); E.kraam(41.6, 38.4, ['tynn', 'korv'], 1); E.kraam(55.6, 37.4, ['kotid', 'korv'], 1); E.asi('heinakuhi', 62, 27.5); E.asi('heinakuhi', 8.6, 40, { metsa: 1 }); E.aed(41, 52, 41, 45, { p: 'aed', lagu: .05 }); E.aed(24, 53, 24, 50, { p: 'aed', lagu: 0 });
  // Krõõda varjualune: õlgedest korvid suuruse järgi reas, viimane koht on tühi
  T = E.raam(51, 28, 0); T.asi('varjualune', .5, 2, { otsi: 0 }); T.koht('pood', -.4, -1.4, 3.4); for (let z = 0; z < 4; z++) T.asi('korv', -3.4 - z * .2 + z * .1, 2.8 - z * 1.1, { m: 1.25 - z * .16 }); T.asi('pohk', 1.8, -.6, { m: .8 }); T.asi('pohk', 3.6, 1.4, { m: 1.1 }); T.asi('heinakuhi', 5.4, 3.4, { m: .8 }); T.asi('latern', 3.2, .3);
  // Aadu sepikoda, alasi väljas
  T = E.raam(17, 25, 0); T.asi('sepikoda', 0, 1, { otsi: 0 }); T.koht('sepikoda', .6, -2.8, 4); T.asi('alasi', 2.4, -2.2); T.asi('puuriit', -4, .4); T.kraam(3.9, -.4, ['tynn', 'kast'], 1); T.asi('ratas', -3.4, -1.4); T.valgus(-.2, -1, { r: 5.4, v: [1, .48, .16], h: 1, vir: .3 });
  // Kaev, teekivi, aidakast, koju jõudmise koht
  T = E.raam(38, 32, 0); T.koht('kaev', 0, -1.4, 3); T.asi('kaev', 0, 0, { otsi: 0 }); T.asi('korv', 1.7, -.4); T.asi('pink', 2.6, 1.4); S().teekivi(E, 27, 27, 0);
  q = E.kasutatav('kirst_suur', 41.5, 29.6, { id: 'aidakast', tegu: 'kasuta', silt: 'Stash', olek: 'kinni', otsi: 0 }); if (q) { q.andmed = { ava: 'aidakast' }; E.kohad.aidakast = { x: q.x - .2, y: q.y - 1.2, r: 1.5 }; } E.kohad.koju = { x: 37, y: 27, r: 2 };
  for (const [x, y] of [[30.6, 33.4], [44.6, 31.4], [23, 24.4]]) E.asi('latern', x, y); hanged(E, 16);
  // Rahvas
  const npc = (id, x, y, suund, v) => { const b = E.i(x, y); E.npc.push(Object.assign({ id, x, y, suund }, v)); E.omanik[b] = E.omanik[b] || -1; }; npc('priidik', 32.6, 19.4, 7); npc('kroot', 50.4, 27.2, 7); npc('aadu', 18.2, 22.4, 7); for (const z of E.npc) E.kohad['npc_' + z.id] = { x: z.x, y: z.y, r: 2 };
  E.algus = { x: E.kohad.jaatee.x, y: E.kohad.jaatee.y }; E.kohad.algus = { x: E.algus.x, y: E.algus.y, r: 3 }; E.kohad.lopp = { x: 56, y: 42, r: 3 }; E.kohad.saladus = { x: 45, y: 43, r: 3 };
  const vee = (x, y) => y < c(x) + 3; mets(E, { vaba: vee }); { const D2 = E.kaugus(i => E.lahti[i] === 1, 4); V3.rysi(E, (x, y) => vee(x, y) && D2[E.i(x, y)] > 0 && !E.omanik[E.i(x, y)], { tihe: .55 }); } M._v.rohi(E, 50); for (const n of E.npc) { const b = E.i(n.x, n.y); if (E.omanik[b] === -1) E.omanik[b] = 0; }
  for (const b of E.obj) if (['tynn', 'kast', 'kotid', 'korv'].includes(b.p)) b.tyhi = 1; E.obj = E.obj.filter(b => { if (!b.tyhi) return true; const a = { p: b.p, x: b.x, y: b.y }; for (const v of ['v', 's', 'm', 'peegel']) if (b[v]) a[v] = b[v]; E.asjad.push(a); return false; });
  return E.lopeta({ kambad: 0 });
};

/* ===================================================================== Roostik =====================================================================
   Pilliroog üle pea. Pearada läheb otse läbi, kõrvalkäigud lähevad ringi või lõpevad lahtise veega. */
X.roostik = (rnd, o) => {
  const W = 108, HH = 94, E = M._v.alusta('roostik', W, HH, rnd, o, 'kulu', [['muda', .10, .66, 4]]), j = E.j; E.peegelda = 0; let T, k;
  const KA = { laius: 1.5, lahti: 5.2, pind: 'muda', serv: null, looge: 1.4, kare: 1.3 }, a1 = j(62, 30, 1.5), a2 = j(54, 42, 1.5), a3 = j(72, 63, 1.5), b1 = j(42, 45, 1), b2 = j(31, 62, 1.5), c1 = j(58, 68, 1);
  const P = E.rada([[86, 0], [85, 12], [74, 22], a1, a2, [58, 54], a3, [90, 66], [108, 70]], { pea: 1, laius: 2.2, lahti: 6.6, pind: 'tee', serv: 'muda', looge: 1.3 });
  E.rada([a2, b1, [34, 52], b2], KA); E.rada([[34, 52], [44, 62], c1, a3], KA); E.rada([a1, [48, 21], [34, 20], [25, 27]], KA); E.rada([[34, 20], [31, 34], b1], KA); E.rada([b2, [25, 74], [36, 82]], KA); E.rada([c1, [62, 80], [66, 86]], KA); E.rada([[85, 12], [97, 24], [94, 40], [90, 66]], KA); E.rada([[94, 40], [82, 44]], KA);
  M._v.varav(E, 'rannakyla', P, 1, 5, { kus: 7 }); M._v.varav(E, 'piirivainu', P, 0, 5, { kus: 7 }); E.algus = { x: E.kohad.rannakyla.x, y: E.kohad.rannakyla.y }; lapid(E, (x, y) => (x - y > 50 ? 1 : x < 57 ? 2 : 3));
  // Rannaküla heinamaa: lage, kuhjad ja kivi
  E.lagend(82, 13, 13, 9, { kare: .2 }); T = E.raam(80, 14, 0); T.koht('rannamaa', 0, 0, 5); T.asi('heinakuhi', -4, 5); T.asi('heinakuhi', 6, 6, { m: .85 }); T.asi('silt', 3.6, 2.6); T.asi('puunott', -5, .6); T.asi('pohk', -2.6, 3.4, { m: 1 }); T.kraam(8, 1.4, ['kotid', 'korv']);
  // Kuju: roog on tema ümber maha tallatud
  E.lagend(b1[0], b1[1], 6.6, 5.6, { kare: .2 }); T = E.raam(b1[0], b1[1], 0); T.koht('kuju', 0, .6, 5); T.asi('pohk', 0, .6, { m: 1.2 }); T.kamp(1, -3, { liik: 'olesant', kaal: 3, r: 3.4 });
  // Kuiv saar: Seitsme kuue sandi asemed
  E.lagend(38, 83, 8, 6.4, { kare: .18 }); T = E.raam(38, 83, 0); T.koht('saar', 0, 0, 5); for (let z = 0; z < 6; z++) T.asi('pohk', -4 + z * 1.5, 3, { m: .55 }); T.asi('pohk', 4.6, -1.6, { m: .8 }); T.asi('lokkease', -.5, .8, { sirge: 1 }); T.valgus(-.5, .8, { r: 3.6, v: [1, .5, .2], h: .4, vir: .2 }); T.asi('kask', -5, 5); T.asi('kuivpuu', 5, 4.6); S().peidik(E, 43.5, 85.5, 0); E.kohad.saladus = { x: 38, y: 83, r: 4 };
  // Pikk käik ja lõpud, kus on vesi
  E.koht('huik', 31, 28, 4); E.koht('vesi', 26.5, 26.4, 4); for (const [x, y, rx, ry] of [[20.4, 28.6, 5, 4], [68.5, 89, 4.6, 3.6], [78, 44.6, 4.4, 3.4], [19, 58, 5, 6], [50, 75, 4, 3.4], [66, 44, 3.6, 3], [98, 52, 3.4, 3.6]]) { E.varvi(x, y, rx + 2, ry + 2, 'jaa', { kare: .25 }); E.veega(x, y, rx, ry, 'rabavesi', { kare: .3 }); }
  for (const [x, y] of [[24.6, 24.2], [64, 83.4], [84, 41.6]]) E.kirst(x, y, { otsi: 2.6, suur: rnd() < .25 }); E.asi('paat', 27, 23.4, { peegel: 1 }); E.asi('laudtee_ots', 66.4, 85.6, { v: 1 }); E.lagend(a3[0], a3[1] + 2, 6, 5, { kare: .2 }); S().teekivi(E, a3[0] + 1, a3[1] + 4.5, 0);
  E.kambakoht(33, 21, { kaal: 1.6, liik: 'harmatanu' }); E.kambakoht(95, 30, { kaal: 1.6 }); E.kambakoht(c1[0], c1[1], { kaal: 1.8 }); E.kambakoht(b2[0], b2[1], { kaal: 1.4 }); E.kambakoht(58, 52, { kaal: 1.2 }); E.kambakoht(90, 58, { kaal: 1.2, liik: 'marukoer' });
  piirid(E, { kivi: 5 }); hanged(E, 12); E.kohad.lopp = { x: a3[0], y: a3[1], r: 4 };
  const R1 = [[1, 'pilliroog', 1.25, 1.6]], R2 = [[1, 'pilliroog', 1.0, 1.3]], heinamaa = (x, y) => x - y > 55; E.aar({ vaba: heinamaa, tihedus: 2.1, korge: R1, kesk: R2, madal: [[5, 'pilliroog', .62, .85], [1, 'rohi', 1, 1.4]], alus: [[3, 'pilliroog', .5, .7], [1, 'rohi', .9, 1.3]], alusTihe: .7 }); mets(E, { vaba: (x, y) => !heinamaa(x, y), korge: [[2, 'kuivpuu', 1, 1.3], [2, 'kadakas', .8, 1.1]] }); M._v.rohi(E, 60);
  E.asusta(); return valmis(E, E.lopeta({ kambad: { arv: [9, 12], eliite: [1, 2] } }));
};

/* ===================================================================== Piirivainu =====================================================================
   Kuus maad kahes reas: 1 Rannaküla hein, 2 Luha, 3 küüni pool, 4 roostiku äär, 5 Kõnnu, 6 kellegi oma ei ole. Suur kivi seisab Luha ja Kõnnu vahel. */
X.piirivainu = (rnd, o) => {
  const W = 118, HH = 100, E = M._v.alusta('piirivainu', W, HH, rnd, o, 'kulu', [['muru', .07, .60, 2], ['muld', .10, .72, 5]]), j = E.j; E.peegelda = 0; let T;
  const TE = { laius: 2.3, lahti: 8.5, pind: 'tee', serv: 'kulu', looge: 1.1 }, RA = { laius: 1.4, lahti: 7, pind: 'muld', serv: null, looge: 1.3 }, r1 = [58, 45], r2 = j(58, 59, 1), i1 = j(92, 32), n1 = j(36, 80), l1 = j(33, 32);
  const P = E.rada([[0, 20], [16, 23], l1, [49, 43], r1, j(75, 39), i1, [106, 30], [118, 29]], Object.assign({ pea: 1 }, TE)), B = E.rada([r1, r2, [50, 71], n1, [25, 90], [21, 100]], Object.assign({ pea: 1 }, TE)); E.rada([r2, [76, 64], [92, 63], [98, 48], i1], RA); E.rada([l1, [22, 48], [25, 65], n1], RA); E.rada([r1, [50, 32], [50, 20], [62, 14], [78, 17], i1], RA); if (M.kiriktee) M.kiriktee(E, o);      // 11. peatükk (maailm5.js)
  M._v.varav(E, 'rannakyla', P, 1); M._v.varav(E, 'kuningakyyn', P, 0); M._v.varav(E, 'roostik', B, 0); E.algus = { x: E.kohad.rannakyla.x, y: E.kohad.rannakyla.y };
  for (const [x, y, a, b] of [[24, 30, 14, 11], [58, 27, 15, 12], [96, 28, 13, 12], [26, 66, 12, 14], [58, 68, 15, 12], [96, 66, 13, 13], [58, 47, 13, 8], [78, 44, 11, 9], [40, 50, 9, 9]]) E.lagend(x, y, a, b, { kare: .2 });
  lapid(E, (x, y) => (x < 39 ? 1 : x < 78 ? 2 : 3) + (y < 49 ? 0 : 3));
  // Suur piirikivi: kivil on kaks külge
  T = E.raam(61, 49, 0); T.koht('suur_kivi', 0, 0, 5); T.asi('rahn', 3.4, 3, { m: .8 }); T.asi('kivi', -2.6, 2); T.asi('pohk', 0, 1.4, { m: 1 }); T.kamp(-3, 4, { liik: 'piirihoidja', kaal: 3 });
  const talu = (x, y, v, koht) => { const Q = E.raam(x, y, 0); E.lagend(x, y + 4, 10, 8.5, { kare: .16, hoia: 1 }); Q.laik(0, 1.5, 4.4, 2.6, 'muld', { kare: .3 }); Q.koht(koht, 0, 0, 5); Q.asi('rehielamu', -.5, 6.5, { v, otsi: 0 }); Q.aed(-8, 1, -8, 10, { p: 'aed', lagu: .16 }); Q.aed(6, 9, 9, 9, { p: 'aed', lagu: .2 }); Q.asi('ounapuu', 6.4, 5.4); Q.asi('puuriit', -6, 2.4); Q.kraam(5.2, 1.8, ['tynn', 'korv']); return Q; };
  // Luha: laud ja kaks pinki; Kõnnu: vanker ja kapsamaa; kolmas talu kujude rea taga
  T = talu(60, 24, 1, 'luhamaa'); T.asi('laud', -3.4, 1.2); T.asi('pink', -3.4, .1); T.asi('pink', -3.4, 2.3); T.kirst(4, 3.4); T.kamp(5, -2, { liik: 'peremeheta', kaal: 1.6 }); T = talu(56, 74, 2, 'konnumaa'); T.asi('vanker', 4.4, -1.4); T.asi('kaev', -5, -1); T.kirst(3.2, 3.8, { suur: rnd() < .4 }); T.kamp(-4, -4, { liik: ['peremeheta', 'marukoer'], kaal: 1.6 }); T = talu(100, 74, 1, 'tyhi'); T.asi('koerakuut', 5, -.6); T.asi('ratas', -4, -.4); T.kirst(-2.6, 2.4); T.kamp(3, -2, { liik: 'marukoer', kaal: 1.4 });
  // Kaks kuju võõral maal
  for (const [id, x, y] of [['kuju_luha', 47, 62.5], ['kuju_konnu', 70, 33.5]]) { E.lagend(x, y, 5, 4.5, { hoia: 1 }); E.koht(id, x, y, 4.5); E.asi('pohk', x, y, { m: 1.1, jouga: 1 }); E.kambakoht(x + 2, y - 3, { liik: 'olesant', kaal: 3, r: 3 }); }
  // Kujude rida: viis kuuba, keegi neist ei vaata teist. Kolmas on hall
  E.lagend(94, 58, 8, 5, { hoia: 1 }); E.koht('rida', 94, 59, 5); [[1, 2], [2, 1], [3, 3], [4, 2], [5, 1]].forEach(([n, v]) => { E.asi('olgkuju', 94 + (n - 3) * 2.1, 59 + (n - 3) * .35, { v, tapne: 1, jouga: 1, peegel: n > 3 }); E.asi('pohk', 94 + (n - 3) * 2.1, 58.6 + (n - 3) * .35, { m: .6, jouga: 1 }); });
  // Väike kivi, mis liigub: Kivinihutaja rada on mõlemal pool sama kõvaks tallatud
  E.lagend(78, 25, 6.5, 6, { kare: .2 }); E.varvi(78, 25, 3.4, 2.2, 'muld', { kare: .2 }); E.koht('vaike_kivi', 78, 25, 5); E.kohad.saladus = { x: 107, y: 77, r: 4 }; S().peidik(E, 107, 78, 0);
  // Kivid ja kuhjad heinamaal, ader
  for (const [x, y] of [[20, 35], [28, 24], [22, 72], [30, 60], [104, 22]]) E.proovi('heinakuhi', x, y, {}, 3, 10); E.asi('ader', 88, 45); M._v.pold(E, 95, 36, 105, 46, { pind: 'pold', lagu: .2, augud: [[95, 41, 1.8], [100, 36, 1.8]] }); S().teekivi(E, 53, 40, 0); E.kambakoht(24, 62, { kaal: 1.4 }); E.kambakoht(104, 30, { kaal: 1.4 }); E.kambakoht(24, 38, { kaal: 1 }); E.kambakoht(92, 44, { liik: 'piirihoidja', kaal: 2 }); E.kambakoht(33, 72, { liik: 'piirihoidja', kaal: 1.6 });
  piirid(E, { kivi: 8 }); hanged(E, 30); E.kohad.lopp = { x: i1[0], y: i1[1], r: 4 }; mets(E); M._v.rohi(E, 110); E.asusta(); return valmis(E, E.lopeta({ kambad: { arv: [10, 13], eliite: [1, 3] } }));
};

/* ===================================================================== Maakuninga küün =====================================================================
   Suur lagunenud küün keset põldu, katus on ammu kadunud. Põrand on neljaks lapiks aetud; tagumised seinad seisavad, eest saab igalt poolt sisse. */
const KYYN = { x0: 34, y0: 32, x1: 62, y1: 52 };
X.kuningakyyn = (rnd, o) => {
  const W = 92, HH = 80, E = M._v.alusta('kuningakyyn', W, HH, rnd, o, 'kulu', [['pold', .06, .56, 2], ['muld', .12, .70, 5]]), j = E.j, K = KYYN, mx = (K.x0 + K.x1) / 2, my = (K.y0 + K.y1) / 2; E.peegelda = 0; let T;
  const P = E.rada([[0, 28], [13, 24], j(28, 18, 1), [44, 21], [mx, 27]], { pea: 1, laius: 2.2, lahti: 9, looge: 1 }); E.rada([[44, 21], [62, 23], [72, 34], [73, 50], [64, 61], [46, 62], [29, 58], [24, 42], [28, 18]], { laius: 1.4, lahti: 8, pind: 'muld', serv: null, looge: 1.2 });
  E.lagend(mx, 24, 17, 8, { kare: .18 }); E.lagend(20, 32, 9, 9, { kare: .22 }); E.lagend(74, 40, 9, 13, { kare: .2 }); E.lagend(48, 63, 17, 7, { kare: .2 }); E.lagend(25, 51, 8, 8, { kare: .2 }); E.lagend(62, 15, 12, 7, { kare: .2 }); M._v.varav(E, 'piirivainu', P, 1); E.algus = { x: E.kohad.piirivainu.x, y: E.kohad.piirivainu.y };
  // Küün: põrand, siis seinad. Taga (−x ja +y) terved, ees tükid
  E.nelinurk(K.x0 - 2, K.y0 - 2, K.x1 + 2, K.y1 + 2, { pind: 'muld', hoia: 1 }); E.nelinurk(K.x0, K.y0, K.x1, K.y1, { pind: 'kulu', hoia: 1, teel: 1 }); const s = (a, b, c, d) => V2.sein(E, a, b, c, d, 'palk');
  s(K.x0 - 1, K.y0 + 1, K.x0, K.y0 + 9); s(K.x0 - 1, K.y0 + 12, K.x0, K.y1 + 1); s(K.x0 - 1, K.y1, K.x0 + 10, K.y1 + 1); s(K.x0 + 13, K.y1, K.x1 + 1, K.y1 + 1); for (const [x, y] of [[K.x0 + 2, K.y0 - .4], [K.x0 + 7.6, K.y0 - .6], [K.x1 - 7, K.y0 - .4], [K.x1 - 2, K.y0 - .5]]) E.asi('puunott', x, y, { jouga: 1, tapne: 1, m: rnd.v(1, 1.25) }); for (const y of [K.y0 + 3, K.y0 + 9, K.y1 - 3]) E.asi('puunott', K.x1 + .4, y, { jouga: 1, tapne: 1, peegel: 1, m: rnd.v(1, 1.25) });      // eest on palgid maha vajunud: küün on lahti
  lapid(E, () => 5); for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) if (x >= K.x0 - 1 && x <= K.x1 && y >= K.y0 - 1 && y <= K.y1) E._lapid[y * W + x] = (x < mx ? 1 : 2) + (y < my ? 0 : 2);
  E.koht('uks', mx, K.y0 - 4, 4.5); E.koht('pohk', mx, my, 6); for (const [u, v] of [[-7, -5], [7, -5], [-7, 5], [7, 5]]) { E.asi('pohk', mx + u, my + v, { m: 1.7, jouga: 1 }); for (let z = 0; z < 9; z++) { const a = rnd() * R.TAU, d = 2 + rnd() * 4; E.asi('pohk', mx + u + Math.cos(a) * d * 1.1, my + v + Math.sin(a) * d * .8, { m: rnd.v(.8, 1.4), jouga: 1, peegel: rnd() < .5 }); } }
  for (const [x, y, m] of [[K.x0 + 1.6, K.y1 - 1.6, 1.1], [K.x0 + 4.2, K.y1 - 1.4, .85], [K.x1 - 1.8, K.y1 - 1.6, 1], [K.x0 + 1.4, K.y0 + 3.4, .8]]) E.asi('heinakuhi', x, y, { m, tapne: 1, jouga: 1 }); E.valgus(mx, my, { r: 7, v: [1, .74, .40], h: 1.6, vir: .06 }); for (const [x, y] of [[mx - 3, K.y0 - 2.4], [mx + 3.4, K.y0 - 2.4]]) E.asi('latern', x, y, { otsi: 0 });
  T = E.raam(mx, K.y0 - 4, 0); T.kraam(5.6, .4, ['kotid', 'kotid']); T.asi('pohk', 2, 1, { m: .9 });
  // Põld küüni kõrval, ader ja kuhjad
  M._v.pold(E, 69, 40, 80, 51, { lagu: .22, augud: [[69, 46, 2.2], [75, 40, 2]] }); T = E.raam(74, 46, 0); T.koht('pold', 0, 0, 5); T.asi('ader', .5, .5, { sirge: 1 }); T.kirst(3, 2.6); T.kamp(-2, -2, { liik: 'peremeheta', kaal: 1.8 }); for (const [x, y] of [[17, 36], [56, 65], [68, 26]]) E.proovi('heinakuhi', x, y, {}, 2.5, 10); T = E.raam(38, 64, 0); T.asi('katus', 0, 1, { v: 1 }); T.kirst(3.6, 1.4, { suur: rnd() < .35 }); T.kraam(-4, 1, ['tynn', 'kast']); T.kamp(1, -2.4, { liik: 'olesant', kaal: 1.8 }); S().teekivi(E, 33, 23, 0); E.kambakoht(20, 40, { liik: 'piirihoidja', kaal: 1.6 }); E.kambakoht(70, 28, { kaal: 1.4 }); E.kambakoht(62, 62, { kaal: 1.4 }); E.kambakoht(76, 50, { kaal: 1.2 }); E.kambakoht(28, 56, { kaal: 1.4 }); E.kambakoht(17, 30, { kaal: 1 }); E.kambakoht(64, 14, { kaal: 1.4 });
  piirid(E, { kivi: 9, jata: (x, y) => x >= K.x0 && x < K.x1 && y >= K.y0 && y < K.y1 }); hanged(E, 16); E.kohad.lopp = E.kohad.boss = { x: mx, y: my + 3, r: 6 }; E.kohad.saladus = { x: 38, y: 63, r: 4 }; mets(E); M._v.rohi(E, 70); E.asusta();
  const l = (o.K && o.K.edu && o.K.edu.lipud) || {}, boss = M.alad.kuningakyyn.boss, bossiga = boss && (!o.K || M.kehtib({ yl: 'oled', etapp: 'kuningas' }, o.K) || !!l.peatykk10_labi);
  const ala = valmis(E, E.lopeta({ kambad: { arv: [8, 10], vahe: 8, eliite: [1, 1] }, seinaH: 3, boss: () => { if (bossiga) E.olend(boss, mx, my + 4, { boss: 1, suund: 7, grupp: 900 }); }, rahu: { x0: K.x0 - 6, y0: K.y0 - 8, x1: K.x1 + 6, y1: K.y1 + 6 } }));
  // Rist küüni põrandal liigub (koletised4.js, Maakuningas): need õled on ala.obj hulgas
  ala.lapid.rist = { x0: K.x0, y0: K.y0, x1: K.x1, y1: K.y1, cx: mx, cy: my }; let nr = 0; for (const [t, a, b, c] of [['x', K.y0, K.y1, mx], ['y', K.x0, K.x1, my]]) for (let u = a + .3; u < b; u += .8) { const tj = rnd.v(-.15, .15), tu = u + rnd.v(-.15, .15); ala.obj.push({ id: 'triip' + nr++, p: 'pohk', v: rnd.t(1, 3), m: Math.round(rnd.v(.48, .76) * 100) / 100, peegel: nr & 1, r: .1, triip: t, tj, libiseb: 1, x: t === 'x' ? c + tj : tu, y: t === 'x' ? tu : c + tj }); }
  return ala;
};

/* ===================================================================== Koidu küla: vaba nurk rehe all ===================================================================== */
{ const enne = M.talveKyla; M.talveKyla = (E, o) => { if (enne) enne(E, o); if (M.nahtav(o && o.K, 'jaatee') && R.lugu && R.lugu.ylesanded && R.lugu.ylesanded.oled) E.kohad.rehenurk = { x: 50.6, y: 53.4, r: 1.6 }; }; }

{ const seo0 = M.seo; M.seo = () => { if (seo0) seo0(); const T = R.yl && R.yl.TEED; if (T) for (const a in M.TEED4) T[a] = Object.assign({}, M.TEED4[a], T[a]); }; }
if (M.seo) M.seo();
if (R.lugu && R.lugu.peatykk10) R.lugu.peatykk10();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

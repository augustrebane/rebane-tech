/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm7.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 13. peatüki neli ala: Pealtkuulaja küla, Kuhjamaa, Seitsme tuuliku mägi ja Suur tuulik (rpg/MAAILM7.md, osa 3).
   Paariline on maailm-valjas.js: see fail lisab kirjeid tabelitesse ja muudab vanadest aladest ainult üht: Eikellegi kõrtsist läheb rada Pealtkuulaja külla (enne 13. peatükki lukus). Laetakse pärast faili maailm6.js; lõpus avatakse 13. peatükk (L.peatykk13, lugu7.js).

   AUGUST 1712: rukis on lõigatud ja hakkides, osa veel püsti.
   TUUL: ala väli tuul paneb kehtima iili reegli (sim-tuul.js). Külas on tuul ainult näha, lükata ta seal ei tohi.
   TUULEVARI: ala.varjud = [{ x, y, r }] on hakid ja kuhjad (madalad, nool lendab üle); tõke, tuulik ja maja on kõrged ja varjavad ise. */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {}, X = M.EHITA = M.EHITA || {}, H = Math.hypot, F = Math.floor, S = () => M.S;
const lisa = (T, uued) => { for (const k in uued) if (!(k in T)) T[k] = uued[k]; return T; };

/* ---------- Alad ---------- */
const A = (nimi, lyhi, tase, kaart, naabrid, v) => Object.assign({ nimi, lyhi, tase, naabrid, kaart, saar: 3, peatykk: 13, sees: 0, teekivi: 1, kui: { peatykk: [13, 99] }, saabus: 'saabus7', labi: 'peatykk13_labi' }, v);
lisa(M.alad, {
  tuulekyla: A('Eavesdrop Village', 'Every window is ajar. The fish on the roof watches where you go.', [58, 58], [105.7, 42.5], ['eikorts', 'kuhjamaa'], { rahulik: 1 }),
  kuhjamaa: A('Stackland', 'Stook after stook. When the rye bows, take shelter.', [58, 59], [102.9, 34.9], ['tuulekyla', 'veskimagi']),
  veskimagi: A('Seven Mills Hill', 'Six mills stand still. You can hear the seventh from here.', [59, 60], [107.9, 29], ['kuhjamaa', 'suurtuulik']),
  suurtuulik: A('The Great Mill', 'It always blows here. There is no higher to go.', [60, 60], [112.9, 24.2], ['veskimagi'], { boss: R.koletised && R.koletised.molder ? 'molder' : undefined })
});
lisa(M.kohad, {
  tuulekyla: { kaevuplats: { n: 'The Well', t: 'Water and news are to be had here. The water is clean.' }, pood: { n: 'Reet’s Shop', t: 'The buttons are sorted by colour, the news by size.' }, sepikoda: { n: 'Kustas’s Smithy', t: 'The hammer is going. Half of every story is lost.' }, aed: { n: 'Tiit’s Garden', t: 'Somebody else’s apples hang over the fence. Tiit says they are his.' } },
  kuhjamaa: { hirmutis1: { n: 'The Scarecrow in the Red Scarf', t: 'The scarf is clean. So is the sack it wears.' }, hirmutis2: { n: 'The Scarecrow in the Hat', t: 'Something chirps under the hat.' }, hirmutis3: { n: 'The Scarecrow with the Pot', t: 'A pot on its head and a sack on its back. No supper comes of it.' }, suurkuhi: { n: 'The Big Stack', t: 'The stack has sunk in. Somebody was breathing inside it.' }, kiviaiad: { n: 'Where the Walls Meet', t: 'Four walls run together. The wind cannot tell which way to jump.' }, rukkiserv: { n: 'The Uncut Rye', t: 'The last corner was left standing. Somebody heard that is how it is done.' } },
  veskimagi: { majauks: { n: 'The Miller’s House', t: 'The door is open. There are more letters than there are boards in it.' }, ladu: { n: 'The Miller’s Store', t: 'The sacks are empty and folded.' }, murdtiib: { n: 'The Broken Sails', t: 'The sails lie scattered. The mill stands beside them and pretends not to know them.' }, vaade: { n: 'The Edge of the Hill', t: 'From here you can see the whole village, and the village can see you.' }, kivid: { n: 'Old Millstones', t: 'A stone wears away. The flour never says how many there have been.' } },
  suurtuulik: { trepp: { n: 'The Mill Steps', t: 'Seven steps. The lowest one is floury.' }, tee: { n: 'The Hilltop', t: 'The walls are laid so that the steps can be reached in a storm.' } }
});

/* ---------- Ilm, heli, koletised, pakid ---------- */
const ilm = (id, taust, varv, tugevus, uduV, uduT, toon, v) => { M.ILM[id] = M.ILM[id] || Object.assign({ taust, suund: [-.55, -.46, .62], varv, tugevus, udu: { v: uduV, tihedus: uduT }, sadu: null, toon }, v); };
ilm('tuulekyla', [.178, .186, .200], [1, .88, .66], 1.02, [.60, .57, .47], .038, 'kyla');
ilm('kuhjamaa', [.168, .172, .182], [1, .86, .60], 1.0, [.58, .53, .40], .050, 'talud', { sadu: 'tolm' });
ilm('veskimagi', [.158, .172, .196], [.96, .86, .68], .92, [.50, .53, .54], .058, 'talud', { sadu: 'tolm' });
ilm('suurtuulik', [.146, .162, .192], [.92, .84, .70], .84, [.44, .48, .52], .070, 'talud', { sadu: 'tolm' });
lisa(M.HELI, { tuulekyla: { muusika: 'kyla', taust: 'tuulekyla' }, kuhjamaa: { muusika: 'talud', taust: 'kuhjamaa' }, veskimagi: { muusika: 'talud', taust: 'veskimagi' }, suurtuulik: { muusika: 'talud', taust: 'suurtuulik' } });
const OMA = !!(R.koletised && R.koletised.labahull);
lisa(M.LIIGID, {
  kuhjamaa: [[3.4, 'jutukott'], [2.6, 'koodimees'], [1.4, 'piirihoidja'], [1, 'kellalooja']],
  veskimagi: [[2.6, 'jutukott'], [2.2, 'koodimees'], [1, 'kirjutaja']].concat(OMA ? [[2.4, 'labahull']] : []),
  suurtuulik: [[2, 'jutukott'], [1, 'koodimees']]
});
lisa(M.KAMBAD, { jutukott: { n: [4, 7], kaasa: [['koodimees', .3, [1, 1]]], meel: ['seisab', 'varitseb'] }, koodimees: { n: [1, 2], kaasa: [['jutukott', .75, [2, 4]]], meel: ['valvab'] }, labahull: { n: [1, 1], kaasa: [['jutukott', .5, [2, 4]], ['koodimees', .4, [1, 1]]], meel: ['valvab'] } });
lisa(M.KAMBA_SUURUS, { kuhjamaa: 1.15, veskimagi: 1.05, suurtuulik: .9 });
lisa(M.PAKID, { tuulekyla: ['yhis', 'tuuled', 'kirjad', 'kyla', 'kodu', 'raba', 'talud', 'krypt'], kuhjamaa: ['yhis', 'tuuled', 'kirjad', 'kyla', 'talud', 'mets'], veskimagi: ['yhis', 'tuuled', 'kirjad', 'kyla', 'talud', 'mets'], suurtuulik: ['yhis', 'tuuled', 'kirjad', 'kyla', 'talud'] });

/* ---------- Kaart ---------- */
const KAARDIL = { tuulekyla: [2235, 625, 611], kuhjamaa: [2190, 530, 516], veskimagi: [2270, 455, 441], suurtuulik: [2350, 395, 381] }, TEED = { 'eikorts-tuulekyla': 10, 'tuulekyla-kuhjamaa': -10, 'kuhjamaa-veskimagi': 14, 'veskimagi-suurtuulik': -8 };
{ const enne = M.kaardile; M.kaardile = p => { enne(p); if (!p.kohad || p.kohad.tuulekyla || !p.kohad.eikorts) return; Object.assign(p.kohad, KAARDIL); if (p.teed) for (const v in TEED) { const [a, b] = v.split('-').map(k => p.kohad[k]), l = H(b[0] - a[0], b[1] - a[1]), T = []; for (let i = 0; i <= 16; i++) { const t = i / 16, k = Math.sin(t * Math.PI) * TEED[v]; T.push([Math.round((a[0] + (b[0] - a[0]) * t + (b[1] - a[1]) / l * k) * 10) / 10, Math.round((a[1] + (b[1] - a[1]) * t - (b[0] - a[0]) / l * k) * 10) / 10]); } p.teed[v] = T; } }; }
/* Teede pikkused juhatusele (yl.js, Y.TEED; trükib f6-ylesanded.js teed) */
M.TEED7 = {
  eikorts: { 'kellakyla tuulekyla': 79, 'tyhimois tuulekyla': 38, 'tuulekyla *': 37 },
  tuulekyla: { 'eikorts kuhjamaa': 72, 'eikorts *': 28, 'kuhjamaa *': 45 },
  kuhjamaa: { 'tuulekyla veskimagi': 99, 'tuulekyla *': 9, 'veskimagi *': 91 },
  veskimagi: { 'kuhjamaa suurtuulik': 103, 'kuhjamaa *': 7, 'suurtuulik *': 99 },
  suurtuulik: { 'veskimagi *': 7 }
};

/* ---------- Ühine ---------- */
const VARJAB = { hakk: .8, heinakuhi: 1.25 };                                  // tuulevari hakkide ja kuhjade taga: raadius
const kylva = (E, n, d, sobib, f) => { const T = [], r = E.rnd; for (let q = 0; q < n * 40 && T.length < n; q++) { const i = F(r() * E.n), x = i % E.w + .5, y = F(i / E.w) + .5; if (!E.lahti[i] || E.tee[i] || E.hoitud[i] || E.vesi[i] || E.omanik[i] || (sobib && !sobib(x, y, i)) || T.some(t => H(t[0] - x, t[1] - y) < d)) continue; if (f(x, y)) T.push([x, y]); } return T; };
const rohi = (E, n, sobib) => kylva(E, n, .8, (x, y, i) => E.teeK[i] > 1.2 && (!sobib || sobib(x, y)), (x, y) => E.asi(E.rnd() < .22 ? 'karikakar' : 'pikkhein', x, y, { v: E.rnd.t(1, 2), m: E.rnd.v(.6, 1), peegel: E.rnd() < .5 }));
const mets = (E, o) => E.aar(Object.assign({ korge: [[3, 'juunikask', .8, 1.1], [1.4, 'kuusk', .85, 1.1], [1, 'rahn', .8, 1.1]], kesk: [[1.6, 'juunikask', .5, .7], [1.6, 'kadakas', .9, 1.2], [1, 'kivi', 1.2, 1.7]], madal: [[2, 'pikkhein', .9, 1.2], [1.6, 'kivi', .8, 1.3], [1, 'kadakas', .5, .8]], alus: [[4, 'pikkhein', .7, 1], [1, 'karikakar', .8, 1.2], [1.4, 'kivi', .5, .8]], pind: 'kulu' }, o));
/* Mäe serv: puid ei ole, ainult rahnud ja kadakad */
const maeserv = E => mets(E, { korge: [[2.4, 'rahn', .85, 1.2], [1.6, 'kadakas', 1.1, 1.5]], kesk: [[2, 'kadakas', .8, 1.2], [2, 'kivi', 1.3, 1.9]] });
/* Hakirida: sirge rida, vahe d; tagastab pandud arvu */
const hakid = (E, x0, y0, x1, y1, d) => { const l = H(x1 - x0, y1 - y0), n = Math.max(1, Math.round(l / d)); let k = 0; for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t + E.rnd.v(-.3, .3), y = y0 + (y1 - y0) * t + E.rnd.v(-.25, .25); if (E.asi('hakk', x, y, { v: E.rnd() < .25 ? 2 : 1, m: E.rnd.v(.95, 1.1), peegel: E.rnd() < .5 })) k++; } return k; };
/* Üksikud hakid lagedatel kohtadel: varjuni jõuab hoiatuse ajal alati */
const SUURED = ['ait', 'moldrimaja', 'sepikoda', 'tuuletalu', 'vanker'], varjuks = (E, n) => kylva(E, n, 4.6, (x, y, i) => E.teeK[i] > 1.6 && !E.asjad.concat(E.obj).some(a => H(a.x - x, a.y - y) < (VARJAB[a.p] || a.p === 'tuuletoke' ? 4.4 : SUURED.includes(a.p) ? 3.6 : 2.4)), (x, y) => E.asi('hakk', x, y, { v: E.rnd() < .2 ? 2 : 1, m: E.rnd.v(.95, 1.1), peegel: E.rnd() < .5 }));
const poldlapp = (E, x, y, a, b) => { E.varvi(x, y, a, b, 'kulu', { kare: .12 }); kylva(E, F(a * b * .55), 1.05, (u, w) => H((u - x) / a, (w - y) / b) < .95, (u, w) => E.asi('korred', u, w, { v: E.rnd.t(1, 2), m: E.rnd.v(.9, 1.2), peegel: E.rnd() < .5 })); };
const tuulik = (E, x, y, nurk, id) => { const q = id ? E.kasutatav('tuulik', x, y, { id, tegu: 'saba', silt: 'Turn the mill by its tail', olek: 's' + nurk, otsi: 3, kordub: 1 }) : E.asi('tuulik', x, y, { olek: 's' + nurk, metsa: 1 }); if (q && id) { q.nurk = nurk; q.pysiv = 1; } return q; };
/* Lõpus: tuulevari hakkide ja kuhjade taga, iili reegel */
const tuulne = (ala, o) => { ala.tuul = o || 1; ala.varjud = ala.asjad.concat(ala.obj).filter(a => VARJAB[a.p]).map(a => ({ x: a.x, y: a.y, r: Math.round(VARJAB[a.p] * (a.m || 1) * 100) / 100 })); return ala; };

/* ===================================================================== Pealtkuulaja küla =====================================================================
   Viis talu künkal ringis ümber kaevu, igal katusel puust tuulelipp. Kõik uksed on kaevu poole. Kõigil sama: alati ühest seemnest. */
X.tuulekyla = (rnd0, o) => {
  const rnd = R.juhus('tuulekyla'), W = 84, HH = 76, E = M._v.alusta('tuulekyla', W, HH, rnd, Object.assign({}, o, { peegel: 0 }), 'muru', [['kulu', .08, .56, 2], ['liiv', .11, .74, 5]]); E.peegelda = 0; let q;
  E.lagend(42, 36, 19, 13, { kare: .1 }); E.lagend(20, 46, 11, 9, { kare: .12 }); E.lagend(64, 45, 11, 9, { kare: .12 }); E.lagend(21, 22, 12, 8, { kare: .14 }); E.lagend(62, 22, 12, 8, { kare: .14 });
  const TE = { laius: 2.4, lahti: 7, pind: 'tee', serv: 'liiv', looge: .5, kare: 1.3 }, RA = { laius: 1.4, lahti: 5, pind: 'tee', serv: null, looge: .4, kare: 1 };
  const P = E.rada([[0, 31], [12, 32], [26, 34], [40, 32], [54, 33], [70, 34], [84, 33]], Object.assign({ pea: 1 }, TE)); E.rada([[28, 34], [23, 40]], RA); E.rada([[41, 34], [42, 44]], RA); E.rada([[56, 34], [61, 40]], RA); E.rada([[30, 33], [24, 21]], RA); E.rada([[52, 32], [58, 20]], RA);
  M._v.varav(E, 'eikorts', P, 1, 5, { kus: 6 }); M._v.varav(E, 'kuhjamaa', P, 0, 5, { kus: 6 });
  E.koht('kaevuplats', 41, 34.6, 4.4); E.varvi(41, 34, 6.4, 4.4, 'munakivi', { kare: .16, teel: 1 }); E.asi('kaev', 41, 37.4, { tapne: 1 }); E.asi('silt', 36.4, 30.2);
  // Reeda talu ja pood: varikatus tee ääres, uks selle kõrval
  const talu = (x, y, v) => E.asi('tuuletalu', x, y, { v, tapne: 1, metsa: 1 });
  talu(43, 50, 1); E.asi('nooplett', 47.4, 43.4, { tapne: 1 }); E.koht('pood', 46.4, 41.6, 2.2); E.koht('reedauks', 42.3, 45.4, 1.4); E.kast(40.6, 44.2, 44, 46.4, i => { E.hoitud[i] = 1; }); E.koht('redel', 38.2, 45.6, 1.4); E.kast(37, 44.4, 39.6, 46.6, i => { E.hoitud[i] = 1; });
  // Kustase sepikoda, Tiidu talu ja aed, Mai talu ja pink
  talu(18, 51, 2); E.asi('sepikoda', 25.4, 45, { tapne: 1, metsa: 1 }); E.asi('alasi', 25, 41.4, { tapne: 1 }); E.koht('sepikoda', 23.4, 40.6, 2.2); E.kraam(29.4, 42.4, ['tynn', 'kast'], 1); E.asi('ratas', 21, 42.4);
  talu(66, 51, 1); E.aed(58, 42, 64, 42, { p: 'aed', lagu: 0 }); E.aed(67, 42, 73, 42, { p: 'aed', lagu: 0 }); E.koht('aed', 62.6, 40.4, 2.2); E.asi('ounapuu', 72.4, 45, { metsa: 1 }); E.asi('taru', 57.4, 45); E.asi('taru', 57.6, 47); M._v.kapsad(E, 66, 36.6, 72, 40, .8);
  talu(20, 27, 1); E.asi('pink', 26.6, 21, { tapne: 1 }); E.koht('pink', 25.4, 19.8, 2.2); E.asi('linad', 14, 18.6, { s: 'x' }); E.asi('taru', 12.4, 21.4); E.asi('saun', 32, 18.6, { metsa: 1, tapne: 1 });
  talu(64, 27, 2); E.asi('heinakuhi', 71, 21, { metsa: 1 }); E.asi('vanker', 57, 17.6); E.asi('puuriit', 58.6, 24.4); E.asi('kiik', 46, 18.6, { otsi: 1 }); E.aed(50, 14.6, 60, 14.6, { p: 'aed', lagu: .1 });
  E.koht('tahvel', 35.4, 36.8, 1.6); E.kast(34, 35.4, 37, 38.4, i => { E.hoitud[i] = 1; });
  S().teekivi(E, 33, 29.4, 0); E.kohad.koju = { x: 36, y: 31.6, r: 2 }; q = E.kasutatav('kirst_suur', 57.4, 38, { id: 'aidakast', tegu: 'kasuta', silt: 'Storehouse chest', olek: 'kinni', otsi: 0 }); if (q) { q.andmed = { ava: 'aidakast' }; E.kohad.aidakast = { x: q.x - .2, y: q.y - 1.2, r: 1.5 }; }
  for (const [x, y] of [[36, 40], [50.6, 36.4], [30, 30.6], [65, 36]]) E.asi('latern', x, y);
  const npc = (id, x, y, suund) => { const b = E.i(x, y); E.npc.push({ id, x, y, suund }); E.omanik[b] = E.omanik[b] || -1; }; npc('reet', 47.4, 44.8, 7); npc('kustas', 26.6, 41.4, 7); npc('tiit', 65.4, 40.6, 7); npc('mai', 27.6, 20, 7); for (const z of E.npc) E.kohad['npc_' + z.id] = { x: z.x, y: z.y, r: 2 };
  E.algus = { x: E.kohad.eikorts.x, y: E.kohad.eikorts.y }; E.kohad.algus = { x: E.algus.x, y: E.algus.y, r: 3 }; E.kohad.lopp = { x: 73, y: 34, r: 3 }; E.kohad.saladus = { x: 47, y: 20, r: 3 };
  rohi(E, 80, (x, y) => H(x - 41, y - 35) > 8); mets(E); M._v.rohi(E, 50); for (const n of E.npc) { const b = E.i(n.x, n.y); if (E.omanik[b] === -1) E.omanik[b] = 0; }
  for (const b of E.obj) if (['tynn', 'kast', 'kotid', 'korv'].includes(b.p)) b.tyhi = 1; E.obj = E.obj.filter(b => { if (!b.tyhi) return true; const a = { p: b.p, x: b.x, y: b.y }; for (const v of ['v', 's', 'm', 'peegel']) if (b[v]) a[v] = b[v]; E.asjad.push(a); return false; });
  return E.lopeta({ kambad: 0 });
};

/* ===================================================================== Kuhjamaa =====================================================================
   Lõigatud rukkipõllud, hakid ridades. Read jooksevad kord piki, kord risti: kust iganes puhub, mõni hakk on kahe sammu kaugusel. */
X.kuhjamaa = (rnd, o) => {
  const W = 116, HH = 104, E = M._v.alusta('kuhjamaa', W, HH, rnd, o, 'muru', [['kulu', .08, .50, 2], ['liiv', .11, .78, 5]]), j = E.j; E.peegelda = 0; let T;
  const TE = { laius: 2.1, lahti: 9, pind: 'tee', serv: 'kulu', looge: 1.2, kare: 1.6 }, RA = { laius: 1.2, lahti: 7, pind: 'tee', serv: null, looge: 1.4, kare: 1.4 }, h1 = j(30, 30, 1.5), h2 = j(38, 76, 1.5), h3 = j(86, 40, 1.5), ku = j(82, 78, 1.5), ri = [58, 53];
  const P = E.rada([[0, 48], [14, 49], [34, 51], ri, [76, 58], [94, 62], [116, 60]], Object.assign({ pea: 1 }, TE)); E.rada([[24, 50], [26, 40], h1, [46, 32], [56, 42], ri], RA); E.rada([[34, 51], [34, 64], h2, [56, 74], [60, 62], ri], RA); E.rada([ri, [70, 44], h3, [94, 52], [94, 62]], RA); E.rada([[56, 74], [70, 76], ku, [94, 72], [94, 62]], RA);
  M._v.varav(E, 'tuulekyla', P, 1); M._v.varav(E, 'veskimagi', P, 0); E.algus = { x: E.kohad.tuulekyla.x, y: E.kohad.tuulekyla.y };
  for (const [x, y, a, b] of [[h1[0], h1[1], 14, 11], [h2[0], h2[1], 14, 11], [h3[0], h3[1], 14, 11], [ku[0], ku[1], 14, 11], [ri[0], ri[1], 13, 10], [24, 50, 9, 7], [94, 62, 10, 8], [56, 76, 9, 8], [46, 33, 9, 7]]) E.lagend(x, y, a, b, { kare: .18 });
  // Kiviaedade rist teel: neli lühikest tõket
  E.koht('kiviaiad', ri[0], ri[1], 5); for (const [u, w, s] of [[-7, 4.4, 'x'], [7, 5, 'x'], [-6.6, -5, 'y'], [6.4, -5.4, 'y']]) E.asi('tuuletoke', ri[0] + u, ri[1] + w, { s, tapne: 1, jouga: 1 }); E.asi('silt', ri[0] + 2.6, ri[1] + 2.4); E.kambakoht(ri[0], ri[1], { liik: 'koodimees', kaal: 2.4, r: 3 });
  // Kolm hirmutist, igaühel oma põld
  const hirm = (nr, k, piki) => { poldlapp(E, k[0], k[1], 11, 8.4); E.koht('hirmutis' + nr, k[0], k[1] + .6, 2); E.kast(k[0] - 1.6, k[1] - 1.4, k[0] + 1.6, k[1] + 2, i => { E.hoitud[i] = 1; }); for (const d of [-5.4, 5.6]) piki ? hakid(E, k[0] - 8, k[1] + d, k[0] + 8, k[1] + d, 4) : (hakid(E, k[0] + d * 1.2, k[1] - 6.4, k[0] + d * 1.2, k[1] + 6.4, 3.6)); };
  hirm(1, h1, 1); E.kambakoht(h1[0] + 4, h1[1] - 1, { liik: 'jutukott', kaal: 3, r: 3.6 }); E.kirst(h1[0] - 9, h1[1] + 4, { otsi: 3 });
  hirm(2, h2, 0); E.kambakoht(h2[0] - 3, h2[1] + 2, { liik: 'jutukott', kaal: 2.6, r: 3.6 }); E.kambakoht(h2[0] + 5, h2[1] - 4, { liik: 'koodimees', kaal: 1.8 }); E.kirst(h2[0] + 9, h2[1] + 5, { otsi: 3, suur: rnd() < .4 });
  hirm(3, h3, 1); E.kambakoht(h3[0] - 4, h3[1] + 1, { liik: ['koodimees', 'jutukott'], kaal: 2.8, r: 3.4 }); E.kirst(h3[0] + 9, h3[1] - 4, { otsi: 3 });
  // Suur kuhi: kokku vajunud, ümber väiksemad
  poldlapp(E, ku[0], ku[1], 11, 8.6); T = E.raam(ku[0], ku[1], 0); T.koht('suurkuhi', 0, -.6, 5); T.asi('heinakuhi', 0, 4.6, { m: 1.45, metsa: 1, tapne: 1 }); T.asi('heinakuhi', -6.4, 1.6, { metsa: 1 }); T.asi('heinakuhi', 6.6, 2.4, { metsa: 1 }); T.kirst(3.2, 4.6, { suur: 1 }); E.kambakoht(ku[0], ku[1] - 1, { liik: 'jutukott', kaal: 3, r: 4 }); hakid(E, ku[0] - 7, ku[1] - 6, ku[0] + 7, ku[1] - 6, 4.4);
  // Lõikamata nurk, rehealune ja teeäärsed read
  const rk = [57, 80]; E.koht('rukkiserv', rk[0], rk[1] - 3, 4); for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) E.asi('rukis', rk[0] - 4.4 + x * 1.05 + rnd.v(-.15, .15), rk[1] + y * .95, { v: rnd.t(1, 2), m: rnd.v(.95, 1.1), tapne: 1, jouga: 1 }); hakid(E, 14, 45, 26, 45.6, 4); hakid(E, 72, 63, 86, 66.4, 4.2); E.asi('vanker', 47, 47.4); E.asi('ait', 100, 68, { metsa: 1 }); E.asi('latern', 97, 65);
  for (const [x, y, s] of [[20, 57, 'x'], [66, 66, 'y'], [48, 38, 'x'], [92, 55, 'x']]) E.asi('tuuletoke', x, y, { s, otsi: 2 }); E.kambakoht(24, 49, { liik: 'piirihoidja', kaal: 1.4 }); E.kambakoht(94, 61, { kaal: 2 }); E.kambakoht(47, 33, { liik: 'kellalooja', kaal: 1.4 }); E.kambakoht(58, 73, { liik: ['jutukott', 'koodimees'], kaal: 1.8 });
  S().teekivi(E, 17, 53, 0); S().peidik(E, 103, 84, 0); E.lagend(102, 83, 6, 5, { kare: .2 }); E.rada([ku, [92, 80], [101, 83]], { laius: 0, lahti: 2.6, pind: null, serv: null, pehme: 1, kare: .7 }); E.kohad.saladus = { x: 102, y: 83, r: 4 }; E.kohad.lopp = { x: 100, y: 61, r: 5 };
  varjuks(E, 22); rohi(E, 130); mets(E, { tihedus: 1 }); M._v.rohi(E, 40); E.asusta(); return tuulne(E.lopeta({ kambad: { arv: [11, 14], eliite: [1, 3] } }));
};

/* ===================================================================== Seitsme tuuliku mägi =====================================================================
   Puudeta mägi, tee tõuseb serpentiinina kuue tuuliku vahel. Igaüks on ise suunda vaatama jäänud; igaühel saab sabast keerata. Möldri maja on poolel teel. */
X.veskimagi = (rnd, o) => {
  const W = 112, HH = 112, E = M._v.alusta('veskimagi', W, HH, rnd, o, 'kulu', [['muru', .08, .52, 2], ['liiv', .11, .74, 5]]), j = E.j; E.peegelda = 0; let T;
  const TE = { laius: 2.2, lahti: 9, pind: 'tee', serv: 'liiv', looge: 1.2, kare: 1.6 }, RA = { laius: 1.3, lahti: 7, pind: 'tee', serv: null, looge: 1.4, kare: 1.4 }, t1 = [30, 24], t2 = [78, 26], t3 = [92, 52], t4 = [52, 48], t5 = [22, 60], t6 = [66, 84], ma = [36, 84], mu = j(90, 78, 1.2);
  const P = E.rada([[56, 0], [56, 12], [54, 22], [66, 32], [76, 42], [66, 50], [50, 56], [38, 64], [48, 74], [56, 88], [56, 112]], Object.assign({ pea: 1 }, TE)); E.rada([[54, 22], [42, 26], [34, 30], [26, 40], [28, 54], [38, 64]], RA); E.rada([[76, 42], [86, 46], [94, 58], mu, [74, 78], [54, 80]], RA); E.rada([[38, 64], [32, 72], [36, 79], [48, 78]], RA); E.rada([[66, 32], [74, 30]], RA);
  M._v.varav(E, 'kuhjamaa', P, 1); M._v.varav(E, 'suurtuulik', P, 0); E.algus = { x: E.kohad.kuhjamaa.x, y: E.kohad.kuhjamaa.y };
  for (const [x, y, a, b] of [[56, 18, 11, 8], [t1[0], t1[1], 13, 10], [t2[0], t2[1], 13, 10], [t3[0], t3[1], 12, 11], [t4[0], t4[1], 13, 11], [t5[0], t5[1], 12, 11], [t6[0], t6[1], 12, 10], [ma[0], ma[1] - 6, 14, 10], [ma[0] - 5, ma[1] + 4, 10, 7], [mu[0], mu[1], 12, 10], [38, 64, 9, 8], [70, 42, 10, 8], [56, 96, 9, 8]]) E.lagend(x, y, a, b, { kare: .18 });
  // Kuus seisvat tuulikut, saba on kasutatav
  [[t1, 1], [t2, 2], [t3, 3], [t4, 0], [t5, 2], [t6, 1]].forEach(([t, n], i) => { if (!tuulik(E, t[0], t[1], n, 'saba' + (i + 1))) tuulik(E, t[0] + 2, t[1] + 1.5, n, 'saba' + (i + 1)); E.kohad['tuulik' + (i + 1)] = { x: t[0], y: t[1], r: 3 }; });
  // Tuulevari: tõkked ja mõni hakk iga tuuliku lähedal
  for (const [x, y, s] of [[36, 33, 'x'], [70, 36, 'y'], [84, 40, 'x'], [58, 42, 'y'], [44, 58, 'x'], [29, 66, 'y'], [60, 70, 'x'], [82, 72, 'x'], [61, 92, 'y'], [50, 16, 'x']]) E.asi('tuuletoke', x, y, { s, otsi: 2 }); hakid(E, 20, 32, 28, 34, 4); hakid(E, 84, 31, 92, 34, 4); hakid(E, 44, 40, 56, 38, 5);
  // Möldri maja ja ladu
  T = E.raam(ma[0], ma[1], 0); T.asi('moldrimaja', 0, 4.4, { tapne: 1, jouga: 1, metsa: 1 }); T.koht('majauks', -2.2, .6, 1.4); E.kast(ma[0] - 3.6, ma[1] - 1, ma[0] - .8, ma[1] + 1.6, i => { E.hoitud[i] = 1; }); T.asi('ait', -7.6, 5, { tapne: 1, jouga: 1, metsa: 1 }); T.koht('ladu', -7.4, 1, 1.6); E.kast(ma[0] - 9, ma[1] - .8, ma[0] - 5.8, ma[1] + 2, i => { E.hoitud[i] = 1; }); T.kraam(4, 2, ['kotid', 'tynn', 'kotid']); T.asi('latern', 1.6, .8); T.asi('vanker', 5.4, -2.6); T.kirst(-11, 1.6, { suur: rnd() < .4 }); T.kamp(0, -6, { liik: 'koodimees', kaal: 1.8, r: 3 });
  // Vanad veskikivid ja murtud labad
  E.koht('kivid', 72, 78, 4); for (const [x, y] of [[70, 76], [73, 75.4], [75, 77.6], [71.6, 79.6]]) E.asi('veskikivi', x, y, { m: rnd.v(.9, 1.15), otsi: 1 });
  T = E.raam(mu[0], mu[1], 0); T.koht('murdtiib', 0, 0, 5); T.asi('murdlaba', -3.6, 3, { v: 1 }); T.asi('murdlaba', 3.4, 3.6, { v: 2 }); T.asi('murdlaba', 5, -2.6, { v: 1, peegel: 1 }); T.asi('murdlaba', -5, -2.4, { v: 2, peegel: 1 }); T.kirst(6.6, 2, { suur: 1 }); T.kamp(0, 0, { liik: OMA ? 'labahull' : 'koodimees', kaal: 2.4, r: 3 });
  E.koht('vaade', 24, 42, 4); E.asi('kivipink', 21, 42); E.kirst(18, 56, { otsi: 3 }); E.kirst(94, 46, { otsi: 3 });
  E.kambakoht(t1[0] + 3, t1[1] + 7, { liik: 'jutukott', kaal: 2.4, r: 3.4 }); E.kambakoht(t2[0] - 5, t2[1] + 5, { liik: OMA ? 'labahull' : 'koodimees', kaal: 2.2 }); E.kambakoht(t4[0] + 4, t4[1] + 7, { liik: ['jutukott', 'koodimees'], kaal: 2.8, r: 3.4 }); E.kambakoht(t5[0] + 6, t5[1] - 5, { kaal: 2 }); E.kambakoht(t3[0] - 6, t3[1] - 4, { liik: 'jutukott', kaal: 2.4, r: 3.4 }); E.kambakoht(t6[0] - 7, t6[1] + 6, { liik: OMA ? ['labahull', 'koodimees'] : 'koodimees', kaal: 2.8, r: 3 });
  S().teekivi(E, 61, 14, 0); S().peidik(E, 98, 92, 0); E.lagend(97, 91, 6, 5, { kare: .2 }); E.rada([mu, [94, 86], [97, 91]], { laius: 0, lahti: 2.6, pind: null, serv: null, pehme: 1, kare: .7 }); E.kohad.saladus = { x: 97, y: 91, r: 4 }; E.kohad.lopp = { x: 56, y: 100, r: 5 };
  varjuks(E, 60); rohi(E, 130); maeserv(E); M._v.rohi(E, 60); E.asusta(); return tuulne(E.lopeta({ kambad: { arv: [11, 14], eliite: [1, 3] } }));
};

/* ===================================================================== Suur tuulik =====================================================================
   Mäe tipp. Keskel on tallatud plats, ümber kaheksa tõket; trepini viivad kolm, vahed alla nelja meetri. Tuulik seisab taga ja käib. Kaks väikest tuulikut servades keeravad tuult. */
const PLATS = { x: 32, y: 27, a: 13, b: 10 };
X.suurtuulik = (rnd, o) => {
  const W = 64, HH = 68, E = M._v.alusta('suurtuulik', W, HH, rnd, Object.assign({}, o, { peegel: 0 }), 'kulu', [['muru', .08, .56, 2], ['liiv', .11, .74, 5]]), { x: mx, y: my } = PLATS; E.peegelda = 0;
  const l = (o.K && o.K.edu && o.K.edu.lipud) || {}, boss = M.alad.suurtuulik.boss, bossiga = boss && (!o.K || M.kehtib({ yl: 'tuul', etapp: 'molder' }, o.K) || !!l.peatykk13_labi);
  E.lagend(mx, my, 20, 15, { kare: .08 }); E.lagend(mx, 44, 14, 12, { kare: .1 }); E.lagend(mx, 12, 9, 8, { kare: .16 });
  const P = E.rada([[mx, 0], [mx, 10], [mx, my], [mx, 49]], { pea: 1, laius: 2.2, lahti: 7, pind: 'tee', serv: 'liiv', looge: 0 }); M._v.varav(E, 'veskimagi', P, 1); E.algus = { x: E.kohad.veskimagi.x, y: E.kohad.veskimagi.y }; E.varvi(mx, my, 11, 8.4, 'liiv', { kare: .14, teel: 1 });
  E.asi('suurtuulik', mx, 54.6, { olek: 'k0', tapne: 1, jouga: 1, metsa: 1, teel: 1 }); E.koht('trepp', mx, 49.4, 1.6); E.kast(mx - 2, 47.6, mx + 2, 51, i => { E.hoitud[i] = 1; });
  // Kolm tõket trepi teel (vaheldumisi vasakul ja paremal) ning kümme platsil: kuhu iganes puhub, seitsme sammu kaugusel on vari
  for (const [x, y] of [[mx - 1.5, 45.8], [mx + 1.5, 41.4], [mx - 1.5, 37]]) E.asi('tuuletoke', x, y, { s: 'x', tapne: 1, jouga: 1, teel: 1 });
  for (const [x, y, s] of [[mx - 6.4, my, 'y'], [mx + 6.4, my, 'y'], [mx - 3.4, my - 5.6, 'x'], [mx + 3.4, my - 5.6, 'x'], [mx - 3.4, my + 5.6, 'x'], [mx + 3.4, my + 5.6, 'x'], [mx - 12, my + 5, 'y'], [mx + 12, my + 5, 'y'], [mx - 12, my - 5, 'y'], [mx + 12, my - 5, 'y'], [mx - 8, 42.6, 'x'], [mx + 8, 42.6, 'x']]) E.asi('tuuletoke', x, y, { s, tapne: 1, jouga: 1 });
  tuulik(E, mx - 18, my + 1, 0, 'saba1'); tuulik(E, mx + 18, my + 1, 2, 'saba2'); for (const [x, y] of [[mx - 9, 48], [mx + 9, 47.4]]) E.kraam(x, y, ['kotid', 'kotid'], 1); E.asi('veskikivi', mx + 6.4, 47.6); E.asi('latern', mx + 3.6, 47); S().teekivi(E, mx + 6, 13, 0); E.kirst(mx - 6, 12.4); 
  E.koht('tee', mx, 16, 4); E.kohad.lopp = E.kohad.boss = { x: mx, y: my, r: 6 }; E.kohad.saladus = { x: mx + 14, y: 46, r: 3 }; E.kambakoht(mx - 1, 13, { liik: 'jutukott', kaal: 2, r: 2.4 }); E.kambakoht(mx + 12, 15, { kaal: 2, r: 2 }); E.lagend(mx + 11, 15, 6, 5, { kare: .16 }); if (!bossiga) E.kambakoht(mx, my, { liik: 'koodimees', kaal: 2 });
  rohi(E, 50, (x, y) => H((x - mx) / 12, (y - my) / 10) > 1); maeserv(E); M._v.rohi(E, 30); E.asusta();
  // Jahu-Jaak istub trepil pärast võitlust; yl.js toob ta nähtavale, kui tema aeg on käes
  { const kui = ((R.lugu && R.lugu.tegelased) || {}).jaak; E.npc.push({ id: 'jaak', x: mx, y: 49.2, suund: 6, poos: 'istub', kui: kui && kui.kui, peidus: kui && M.kehtib(kui.kui, o.K) ? 0 : 1 }); E.kohad.npc_jaak = { x: mx, y: 49.2, r: 2 }; }
  return tuulne(E.lopeta({ kambad: { arv: [2, 3], vahe: 6, eliite: [0, 0] }, boss: () => { if (bossiga) E.olend(boss, mx, my + 2, { boss: 1, suund: 7, grupp: 900 }); }, rahu: { x0: mx - 14, y0: my - 11, x1: mx + 14, y1: 51 } }), { vahe: [9, 11], joud: 7, kruus: .8 });
};

/* ===================================================================== Eikellegi kõrts: rada tuulte külla ===================================================================== */
/* 12. peatükk lõpeb kõrtsis ja kõrtsi ei laadita siis uuesti, seepärast on rada alati olemas ja lukku vaadatakse vajutuse hetkel (sama lahendus nagu M.kortsirada). */
M.tuulerada = (E, o) => { const lahti = M.nahtav(o && o.K, 'tuulekyla'), P = E.rada([[56, 32], [62, 25], [66, 14], [68, 0]], { laius: 1.6, lahti: 6, pind: 'tee', serv: 'liiv', looge: .5 }); M._v.varav(E, 'tuulekyla', P, 0, 4, lahti ? { kus: 5 } : { kus: 5, silt: 'The Road of Winds', lukus: 'The horse stands in the road and listens. I will finish here first.' }); };

{ const seo0 = M.seo; M.seo = () => { if (seo0) seo0(); const T = R.yl && R.yl.TEED; if (T) for (const a in M.TEED7) T[a] = Object.assign({}, M.TEED7[a], T[a]); }; }
if (M.seo) M.seo();
if (R.lugu && R.lugu.peatykk13) R.lugu.peatykk13();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

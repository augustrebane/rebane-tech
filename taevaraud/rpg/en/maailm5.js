/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm5.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 11. peatüki neli ala: Kellata küla, Kellaaugud, Vaikne tapul ja Valukoda (rpg/MAAILM5.md, osa 3).
   Paariline on maailm-valjas.js: see fail lisab kirjeid tabelitesse ja muudab vanadest aladest ainult üht: Piirivainult läheb kiriktee, kui Kellata küla on kangelasele näha. Laetakse pärast faili maailm4.js; lõpus avatakse 11. peatükk (L.peatykk11, lugu5.js).

   KEVAD: aprill 1712. Lumi on läinud, maa on must ja märg. Kui 10. peatükk on läbi, sulab lumi ka mandri vanadel aladel (Jäätee jääb jäässe).
   KELLAD: ala väli helid: 1 paneb kehtima heli reegli (sim-kell.js). Kell on ala.obj asi väljaga kell: 1 (kell()); neid on paarikaupa, et üksi mängija jõuaks lüüa mõlemat.
   AUGUD: Kellaaukudel (augud()) on auke kõikjal, ainult Vanaema koha ümber mitte ühtegi. See on vihje, mitte juhus: M.AUGUTA meetrit. */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {}, X = M.EHITA = M.EHITA || {}, H = Math.hypot, F = Math.floor, V2 = M._v2, S = () => M.S;
const lisa = (T, uued) => { for (const k in uued) if (!(k in T)) T[k] = uued[k]; return T; };

/* ---------- Alad ---------- */
const A = (nimi, lyhi, tase, kaart, naabrid, v) => Object.assign({ nimi, lyhi, tase, naabrid, kaart, saar: 3, peatykk: 11, sees: 0, teekivi: 1, kui: { peatykk: [11, 99] }, saabus: 'saabus5', labi: 'peatykk11_labi' }, v);
lisa(M.alad, {
  kellakyla: A('No-Bell Village', 'In one window it is morning, in the next it is night. No use asking what time it is.', [56, 56], [89, 54], ['piirivainu', 'kellamets', 'tapul'], { rahulik: 1 }),
  kellamets: A('The Bell Pits', 'There are hundreds of pits. There is no bell at the bottom of any of them.', [55, 56], [96.6, 56.8], ['kellakyla', 'valukoda']),
  tapul:     A('The Silent Belfry', 'Three ropes hang down. Up above there are pigeons.', [56, 57], [85.1, 58.7], ['kellakyla', 'valukoda']),
  valukoda:  A('The Foundry', 'Shards glint on the ground. The furnace is still warm.', [57, 57], [101.6, 64.3], ['kellamets', 'tapul'], { boss: R.koletised && R.koletised.kellavalaja ? 'kellavalaja' : undefined })
});
lisa(M.kohad, {
  kellakyla: { kiik: { n: 'The Great Swing', t: 'The swing holds eight. One place is always left empty.' }, els: { n: 'Morning Els’s Yard', t: 'The washing is already on the line. The rooster is asleep.' }, madle: { n: 'Bedtime Madle’s Yard', t: 'The shutters are closed. A lantern burns by the door so that somebody can find the way home.' }, kersti: { n: 'Sunday Kersti’s Yard', t: 'The yard has been swept into stripes. Yours are the only footprints on it.' } },
  kellamets: {
    laager: { n: 'Diggers’ Camp', t: 'The pot is upside down and the spoons are in a row. Everybody has gone digging.' }, vanaema: { n: 'Undug Ground', t: 'Hepaticas are in bloom here. Not one spade has been driven in among them.' }, kolmauku: { n: 'Three Pits', t: 'The pits are so close together that their earth heaps have merged. Somebody has been knocking at the bottom.' },
    pikk_rida: { n: 'Pits in a Row', t: 'One person dug these. Each is deeper than the last, and the final one is unfinished.' }, lomp: { n: 'Flooded Pits', t: 'The spring water got here before the diggers did.' }
  },
  tapul: {
    raamat: { n: 'Chest by the Belfry Wall', t: 'There is candle wax on the lid, and the print of one hand.' }, koster: { n: 'Lifted Floorboards', t: 'The nails are neatly in a bowl. Nobody ever hammered them back in.' }, trepp: { n: 'Belfry Steps', t: 'The stone is worn hollow in the middle. Somebody climbed up here three times a day.' },
    pukk: { n: 'The Bell Frame', t: 'There are three yokes. The smallest is the most worn.' }, myyr: { n: 'The Burnt Church', t: 'The roof went in the war. The pews were moved to the wall, out of the rain.' }
  },
  valukoda: { ahi: { n: 'The Furnace', t: 'Two blocks stand in front of the furnace. Nobody has ever sat on one of them.' }, sein: { n: 'Wall Written in Charcoal', t: 'There are only numbers on the wall, and the same word after each of them.' }, vormid: { n: 'Clay Moulds', t: 'The moulds stand in rows like beehives. A few are still warm.' }, praagid: { n: 'Bells That Would Not Ring True', t: 'Each has a single hammer mark on its side. No more were needed.' } }
});

/* ---------- Ilm, heli, koletised, pakid ---------- */
const ilm = (id, taust, varv, tugevus, uduV, uduT, toon, v) => { M.ILM[id] = M.ILM[id] || Object.assign({ taust, suund: [-.52, -.50, .60], varv, tugevus, udu: { v: uduV, tihedus: uduT }, sadu: null, toon }, v); };
ilm('kellakyla', [.180, .190, .210], [1, .90, .74], .96, [.54, .56, .56], .050, 'kyla');
ilm('kellamets', [.120, .140, .165], [.74, .84, .92], .78, [.36, .42, .46], .110, 'mets');
ilm('tapul', [.145, .155, .185], [.86, .84, .86], .84, [.46, .48, .52], .090, 'talud', { sadu: 'vihm' });
ilm('valukoda', [.115, .108, .125], [.88, .70, .58], .66, [.36, .31, .30], .100, 'mets', { sadu: 'sademed' });
lisa(M.HELI, { kellakyla: { muusika: 'kyla', taust: 'kellakyla' }, kellamets: { muusika: 'mets', taust: 'kellamets' }, tapul: { muusika: 'kirik', taust: 'tapul' }, valukoda: { muusika: 'rauakoda', taust: 'valukoda' } });
const SAVI = R.koletised && R.koletised.savivorm ? [[2.6, 'savivorm']] : [];
lisa(M.LIIGID, {
  kellamets: [[4, 'maaalune'], [1.6, 'kellalooja'], [1.6, 'marukoer'], [1.2, 'olesant']],
  tapul: [[3, 'maaalune'], [2.4, 'kellalooja'], [1.8, 'piirihoidja'], [1.4, 'marukoer']],
  valukoda: [[3, 'maaalune'], [2, 'kellalooja'], [1.6, 'piirihoidja']].concat(SAVI)
});
lisa(M.KAMBAD, { maaalune: { n: [3, 4], kaasa: [['kellalooja', .3, [1, 1]]], meel: ['seisab', 'varitseb'] }, kellalooja: { n: [1, 1], kaasa: [['maaalune', 1, [2, 4]]], meel: ['valvab'] }, savivorm: { n: [1, 2], kaasa: [['maaalune', .4, [1, 2]]], meel: ['seisab'] } });
lisa(M.KAMBA_SUURUS, { kellamets: .9, tapul: .9, valukoda: .9 });
lisa(M.PAKID, { kellakyla: ['yhis', 'kellad', 'kyla', 'talud', 'raba'], kellamets: ['yhis', 'kellad', 'mets', 'raba'], tapul: ['yhis', 'kellad', 'talud', 'raba', 'krypt'], valukoda: ['yhis', 'kellad', 'kyla', 'talud', 'raba'] });
/* Mandri lumi sulab, kui 10. peatükk on läbi */
{ const enne = M.ilm; M.ilm = (id, o) => { const q = enne(id, o), D = M.alad[id]; if (!D || !D.talv || M.saar(id) !== 3 || !M.nahtav(o && o.K, 'kellakyla') || !(o && o.K)) return q; q.talv = Math.round(q.talv * .38 * 100) / 100; q.sadu = null; q.udu.tihedus *= .8; q.varv = q.varv.map((v, i) => v * .7 + [1, .90, .74][i] * .3); return q; }; }

/* ---------- Kaart ---------- */
const KAARDIL = { kellakyla: [1968, 770, 756], kellamets: [2090, 806, 792], tapul: [1905, 830, 816], valukoda: [2170, 900, 886] }, TEED = { 'piirivainu-kellakyla': 16, 'kellakyla-kellamets': -8, 'kellakyla-tapul': 8, 'kellamets-valukoda': -10, 'tapul-valukoda': 18 };
{ const enne = M.kaardile; M.kaardile = p => { enne(p); if (!p.kohad || p.kohad.kellakyla || !p.kohad.piirivainu) return; Object.assign(p.kohad, KAARDIL); if (p.teed) for (const v in TEED) { const [a, b] = v.split('-').map(k => p.kohad[k]), l = H(b[0] - a[0], b[1] - a[1]), T = []; for (let i = 0; i <= 16; i++) { const t = i / 16, k = Math.sin(t * Math.PI) * TEED[v]; T.push([Math.round((a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * k) * 10) / 10, Math.round((a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * k) * 10) / 10]); } p.teed[v] = T; } }; }
/* Teede pikkused juhatusele (yl.js, Y.TEED; trükib f6-ylesanded.js teed) */
M.TEED5 = {
  piirivainu: { 'kellakyla rannakyla': 97, 'kellakyla kuningakyyn': 45, 'kellakyla roostik': 110, 'kellakyla *': 51 },
  kellakyla: { 'piirivainu kellamets': 70, 'piirivainu tapul': 47, 'piirivainu *': 28, 'kellamets tapul': 56, 'kellamets *': 44, 'tapul *': 25 },
  kellamets: { 'kellakyla valukoda': 106, 'kellakyla *': 60, 'valukoda *': 49 },
  tapul: { 'kellakyla valukoda': 62, 'kellakyla *': 25, 'valukoda *': 51 },
  valukoda: { 'kellamets tapul': 49, 'kellamets *': 41, 'tapul *': 12 }
};

/* ---------- Ühine ---------- */
/* Kell: asi, mida saab lüüa. Tavaline asi tõstetakse ala.obj hulka, sest sealt leiab ta simulatsioon. */
const kell = (E, p, x, y, o) => { const a = E.proovi(p, x, y, Object.assign({}, o), 1.4, 10); if (!a) return null; E.asjad.splice(E.asjad.indexOf(a), 1); const n = (E._kelli = (E._kelli || 0) + 1), q = E.objekt({ id: 'kell' + n, p, x: a.x, y: a.y, olek: '', tegu: '', silt: '', kell: 1 }); for (const k of ['v', 's', 'm', 'peegel']) if (a[k]) q[k] = a[k]; if (a._r) q.ruudud = a._r.slice(); q._nr = a._nr; return q; };
/* Kaks kella ligistikku; d on teise kella nihe */
const paar = (E, p, x, y, d, o) => [kell(E, p, x, y, Object.assign({ v: 1 }, o)), kell(E, p, x + d[0], y + d[1], Object.assign({ v: 2 }, o))];
/* Juhuslikud vabad ruudud: n tükki, vahe d, sobib(i, x, y) */
const kylva = (E, n, d, sobib, f) => { const T = [], r = E.rnd; for (let q = 0; q < n * 40 && T.length < n; q++) { const i = F(r() * E.n), x = i % E.w + .5, y = F(i / E.w) + .5; if (!E.lahti[i] || E.tee[i] || E.hoitud[i] || E.vesi[i] || E.omanik[i] || !sobib(i, x, y) || T.some(t => H(t[0] - x, t[1] - y) < d)) continue; if (f(x, y)) T.push([x, y]); } return T; };
const lilled = (E, n, sobib) => kylva(E, n, 1.1, (i, x, y) => E.teeK[i] > .8 && (!sobib || sobib(x, y)), (x, y) => E.asi('sinilill', x, y, { v: E.rnd.t(1, 3), m: E.rnd.v(.85, 1.25), peegel: E.rnd() < .5 }));
const lombid = (E, L) => { for (const [x, y, a, b] of L) { E.varvi(x, y, a + 1.4, b + 1.2, 'muda', { kare: .3 }); E.veega(x, y, a, b, 'rabavesi', { kare: .3 }); } };
/* Kevadine mets: raagus, must ja märg */
const mets = (E, o) => E.aar(Object.assign({ korge: [[3, 'kuusk', .85, 1.15], [3, 'lepp', .95, 1.25], [1.4, 'kuivpuu', 1, 1.3]], kesk: [[2, 'lepp', .6, .8], [2, 'kuusk', .4, .6], [1, 'kadakas', .8, 1.1]], madal: [[2, 'kivi', .8, 1.4], [1.6, 'kadakas', .5, .8], [1, 'rohi', 1, 1.4]], alus: [[5, 'rohi', .8, 1.25], [1, 'kivi', .5, .8]], pind: 'mets' }, o));
const valmis = (E, ala) => { ala.helid = 1; return ala; };

/* ===================================================================== Kellata küla =====================================================================
   Suur kiik keskel künkal. Kolm õue ümber selle, igaühel oma kellaaeg: Els (hommik), Madle (öö), Kersti (pühapäev). Kõigil sama: alati ühest seemnest. */
X.kellakyla = (rnd0, o) => {
  const rnd = R.juhus('kellakyla'), W = 82, HH = 76, E = M._v.alusta('kellakyla', W, HH, rnd, Object.assign({}, o, { peegel: 0 }), 'muru', [['kulu', .08, .55, 2], ['muld', .11, .70, 5]]); E.peegelda = 0; let T, q;
  E.lagend(42, 36, 14, 12, { kare: .1 }); E.lagend(23, 46, 13, 10, { kare: .12 }); E.lagend(59, 45, 13, 10, { kare: .12 }); E.lagend(20, 22, 13, 10, { kare: .12 }); E.lagend(58, 22, 11, 8, { kare: .14 });
  const TE = { laius: 2.4, lahti: 7, pind: 'tee', serv: 'muda', looge: .5, kare: 1.3 }, RA = { laius: 1.4, lahti: 5, pind: 'tee', serv: null, looge: .4, kare: 1 };
  const P = E.rada([[0, 38], [12, 37], [26, 35], [38, 31], [46, 29], [62, 31], [74, 34], [82, 36]], Object.assign({ pea: 1 }, TE)), B = E.rada([[40, 30], [38, 20], [36, 10], [35, 0]], Object.assign({ pea: 1 }, TE));
  E.rada([[26, 35], [24, 41]], RA); E.rada([[56, 31], [58, 39]], RA); E.rada([[38, 18], [28, 17], [20, 17.4]], RA); E.rada([[42, 30], [42, 34]], RA);
  M._v.varav(E, 'piirivainu', P, 1, 5, { kus: 6 }); M._v.varav(E, 'kellamets', P, 0, 5, { kus: 6 }); M._v.varav(E, 'tapul', B, 0, 5, { kus: 6 });
  // Kiige küngas: kiviring, tallatud maa, pingid ja lõkkease
  E.varvi(42, 36.5, 8.5, 6.4, 'muru', { kare: .15 }); E.varvi(42, 35.4, 3.6, 2.2, 'muld', { kare: .2 }); T = E.raam(42, 37, 0); T.asi('kiik', 0, 1, { otsi: 0 }); T.koht('kiik', 0, -2.2, 4); for (let z = 0; z < 13; z++) { const a = z / 13 * R.TAU; if (Math.sin(a) < -.72) continue; T.asi('kivi', Math.cos(a) * 7.6, .4 + Math.sin(a) * 5.4, { m: rnd.v(.7, 1.1), otsi: 0 }); } T.asi('pink', -4.4, -1.2); T.asi('pink', 4.6, -1); T.asi('lokkease', 5, 2.6, { sirge: 1 }); T.valgus(5, 2.6, { r: 4, v: [1, .52, .2], h: .4, vir: .2 });
  // Õu: maja, aken selle ees, ukseesine
  const ou = (x, y, v, nimi, a) => { E.asi('rehielamu', x, y, { v, tapne: 1, metsa: 1 }); E.asi('aken', x + a.u, y - 3.3, { v: a.v, tapne: 1, jouga: 1 }); E.valgus(x + a.u, y - 5, { r: a.r, v: a.varv, h: 1.1, vir: a.vir || 0 }); E.koht(nimi, x + a.kx, y - 7.4, 3.4); E.koht(nimi + '_aken', x + a.u, y - 4.6, 1.6); E.koht(nimi + '_laud', x + a.l, y - 6.6, 1.6); };
  ou(21, 50, 1, 'els', { u: 2.4, kx: 3.4, l: 6, v: 1, r: 6.5, varv: [1, .86, .56] }); ou(61, 50, 2, 'madle', { u: -2.4, kx: -3.6, l: -6.2, v: 2, r: 3.4, varv: [1, .42, .14], vir: .25 }); ou(18, 26, 1, 'kersti', { u: 2.4, kx: 3.4, l: 6, v: 3, r: 5.5, varv: [.78, .86, .96] });
  // Els: pesu kuivab, kaev, puud lõhutud. Madle: latern ja haud vaikne õu. Kersti: pühitud õu ja kolm pinki
  E.asi('linad', 13.6, 42.6, { s: 'x' }); E.asi('linad', 13.8, 40.4, { s: 'x' }); E.asi('puuriit', 29.4, 48); E.asi('kaev', 30.6, 42.4); E.kraam(16.4, 44.6, ['tynn', 'korv'], 1); E.asi('ait', 30, 54.4, { metsa: 1 });
  E.asi('latern', 62.4, 45.6); E.asi('puuriit', 69, 46.6); E.asi('koerakuut', 53, 48); E.kraam(66.6, 44.4, ['tynn', 'kotid'], 1); E.asi('saun', 71.6, 41, { metsa: 1, tapne: 1 }); E.asi('heinakuhi', 51.4, 53, { metsa: 1 });
  E.varvi(21, 19, 6.4, 3.4, 'liiv', { kare: .06, teel: 1 }); for (const x of [13.4, 15.6, 17.8]) E.asi('pink', x, 18.4, { tapne: 1 }); E.aed(9, 15, 9, 24, { p: 'aed', lagu: 0 }); E.aed(27, 25, 30, 25, { p: 'aed', lagu: 0 }); E.asi('ounapuu', 28.4, 28, { metsa: 1 }); E.kraam(26.6, 23.4, ['korv'], 1); E.asi('saun', 9.4, 31.4, { metsa: 1, tapne: 1 });
  // Alumine serv: kolmas saun, kapsamaa ja aidakast
  E.asi('saun', 64, 24.4, { tapne: 1 }); E.asi('puuriit', 59.6, 25); M._v.pold(E, 50, 15, 60, 21, { pind: 'pold', lagu: .1 }); E.asi('ader', 62, 18); E.aed(49, 13, 61, 13, { p: 'aed', lagu: .12 }); E.asi('vanker', 46, 23);
  S().teekivi(E, 32, 30, 0); q = E.kasutatav('kirst_suur', 24.8, 19.4, { id: 'aidakast', tegu: 'kasuta', silt: 'Stash', olek: 'kinni', otsi: 0 }); if (q) { q.andmed = { ava: 'aidakast' }; E.kohad.aidakast = { x: q.x - .2, y: q.y - 1.2, r: 1.5 }; } E.kohad.koju = { x: 36, y: 29, r: 2 };
  for (const [x, y] of [[30, 38], [48.4, 32], [35, 22.6], [66, 35.4]]) E.asi('latern', x, y); E.asi('silt', 37.4, 27.4); if (M.kortsirada) M.kortsirada(E, o); lombid(E, [[51, 25.6, 1.7, 1.1], [31.4, 24.6, 1.4, 1], [69, 29, 1.5, 1]]);
  // Rahvas
  const npc = (id, x, y, suund) => { const b = E.i(x, y); E.npc.push({ id, x, y, suund }); E.omanik[b] = E.omanik[b] || -1; }; npc('els', 24.6, 43.6, 7); npc('madle', 57.2, 43.6, 7); npc('kersti', 21.6, 19.6, 7); npc('joosep', 39.4, 34.4, 7); for (const z of E.npc) E.kohad['npc_' + z.id] = { x: z.x, y: z.y, r: 2 };
  E.algus = { x: E.kohad.piirivainu.x, y: E.kohad.piirivainu.y }; E.kohad.algus = { x: E.algus.x, y: E.algus.y, r: 3 }; E.kohad.lopp = { x: 70, y: 33, r: 3 }; E.kohad.saladus = { x: 58, y: 21, r: 3 };
  E.asi('tuvid', 45, 26.6, { v: 1 }); lilled(E, 16, (x, y) => H(x - 42, y - 37) > 8 && H(x - 21, y - 19) > 9); mets(E, { pind: 'kulu' }); M._v.rohi(E, 80); for (const n of E.npc) { const b = E.i(n.x, n.y); if (E.omanik[b] === -1) E.omanik[b] = 0; }
  for (const b of E.obj) if (['tynn', 'kast', 'kotid', 'korv'].includes(b.p)) b.tyhi = 1; E.obj = E.obj.filter(b => { if (!b.tyhi) return true; const a = { p: b.p, x: b.x, y: b.y }; for (const v of ['v', 's', 'm', 'peegel']) if (b[v]) a[v] = b[v]; E.asjad.push(a); return false; });
  return E.lopeta({ kambad: 0 });
};

/* ===================================================================== Kellaaugud =====================================================================
   Must kevadmets, kus maa on pahupidi pööratud. Tee looklev aukude vahelt; laager on alguses, kolm auku üleval, vett täis augud all. Vanaema koht on teest kõrval ja terve. */
M.AUGUTA = 13;
X.kellamets = (rnd, o) => {
  const W = 118, HH = 104, E = M._v.alusta('kellamets', W, HH, rnd, o, 'mets', [['muld', .09, .50, 2], ['sammal', .10, .66, 5]]), j = E.j; E.peegelda = 0; let T;
  const TE = { laius: 2, lahti: 9, pind: 'tee', serv: 'muda', looge: 1.6, kare: 1.8 }, RA = { laius: 1.1, lahti: 7, pind: 'muld', serv: null, looge: 1.8, kare: 1.8 }, la = [29, 53], a1 = j(48, 47, 1.5), a2 = j(66, 53, 1.5), a3 = j(84, 42, 1.5), ko = [57, 23], va = [84, 76], lo = j(47, 79, 1.5), pr = j(97, 60, 1);
  const P = E.rada([[0, 60], [13, 58], la, a1, a2, a3, [103, 33], [118, 31]], Object.assign({ pea: 1 }, TE)); E.rada([la, [35, 36], [44, 26], ko, [72, 28], a3], RA); E.rada([la, [32, 68], lo, [66, 80], va], RA); E.rada([va, pr, a3], RA); E.rada([a2, [66, 66], [66, 80]], RA);
  M._v.varav(E, 'kellakyla', P, 1); M._v.varav(E, 'valukoda', P, 0); E.algus = { x: E.kohad.kellakyla.x, y: E.kohad.kellakyla.y };
  for (const [x, y, a, b] of [[29, 55, 11, 9], [48, 46, 13, 10], [66, 54, 13, 10], [85, 43, 13, 10], [57, 24, 13, 9], [46, 78, 13, 9], [84, 76, 13, 11], [98, 60, 10, 10], [34, 36, 9, 9], [72, 30, 9, 8], [64, 68, 9, 8]]) E.lagend(x, y, a, b, { kare: .22 });
  // Kaevajate laager: söögikell, kaks lõket, pada kummuli, labidad
  E.varvi(la[0], la[1] + 3, 7, 5, 'muda', { kare: .2 }); T = E.raam(la[0], la[1] + 4, 0); T.koht('laager', 0, 0, 5.5); T.asi('puukell', -1.6, 3, { v: 1 }); T.asi('lokkease', 1.5, 1.5, { sirge: 1 }); T.valgus(1.5, 1.5, { r: 5, v: [1, .52, .2], h: .5, vir: .24 }); T.asi('tyvi', 4.6, 3.4); T.asi('tyvi', -4.6, .6); T.asi('labidad', -5.4, 4.2); T.asi('vanker', 5.6, -1.4); T.kraam(3.4, 4.8, ['kotid', 'kast', 'tynn']); T.kirst(-7, 1.2); T.asi('latern', 1.6, 5); T.kamp(1, -6, { liik: 'marukoer', kaal: 1.2 });
  // Kolm auku: mullahunnikud on ühes
  T = E.raam(ko[0], ko[1], 0); T.koht('kolmauku', 0, -1.6, 5.5); T.laik(0, 1.6, 6.4, 4, 'muld', { kare: .2 }); for (const [u, w, v] of [[-3.8, 1.2, 1], [0, 3.8, 3], [4, 1.4, 2]]) T.asi('kellaauk', u, w, { v, otsi: 0, jouga: 1 }); T.kirst(-7.4, 4.4, { suur: rnd() < .4 }); T.kraam(7.6, 3.6, ['kast', 'kotid']); paar(E, 'puukell', ko[0] - 5, ko[1] - 4.6, [6.4, -1.6]);
  // Vanaema koht: terve maa, sinililled; siia kogunevad maa-alused
  E.varvi(va[0], va[1], 11, 9, 'sammal', { kare: .2 }); E.koht('vanaema', va[0], va[1], 5.5); E.kast(va[0] - 3, va[1] - 3, va[0] + 3, va[1] + 3, i => { E.hoitud[i] = 1; }); E.kambakoht(va[0] + 1, va[1] + 5, { liik: 'maaalune', kaal: 3.4, r: 4 }); E.kambakoht(va[0] - 6, va[1] - 3, { liik: 'maaalune', kaal: 2.4, r: 3 }); paar(E, 'puukell', va[0] - 9.4, va[1] + 1.4, [2.4, 5.6]); E.valgus(va[0], va[1], { r: 8, v: [.62, .72, 1], h: 2.4 });
  // Augud reas ja vett täis augud
  E.koht('pikk_rida', 73, 29, 5); for (let z = 0; z < 5; z++) E.asi('kellaauk', 67 + z * 3.2, 33.4 - z * .5, { v: 1 + z % 3, m: .74 + z * .08, tapne: 1, jouga: 1 });
  E.koht('lomp', lo[0], lo[1], 5); lombid(E, [[lo[0] - 6, lo[1] + 3.6, 2.1, 1.7], [lo[0] - 1, lo[1] + 5.6, 1.8, 1.5], [lo[0] + 5, lo[1] + 4, 2.2, 1.6], [lo[0] - 7, lo[1] - 3.4, 1.7, 1.4], [71, 74, 1.8, 1.4], [104, 52, 2, 1.7], [36, 30, 1.8, 1.5]]); E.kirst(lo[0] + 1, lo[1] + 9, { otsi: 3, suur: rnd() < .3 });
  // Kellad tee ääres, paarikaupa
  paar(E, 'puukell', a1[0] - 3, a1[1] - 4.4, [6.6, -.8]); paar(E, 'puukell', a3[0] - 4, a3[1] + 5, [6.4, 1.2]); paar(E, 'puukell', pr[0] + 3, pr[1] - 2, [-1.2, 6.4]); paar(E, 'puukell', 60, 69, [6.2, 2.2]);
  S().teekivi(E, a2[0] + 1, a2[1] + 5, 0); S().peidik(E, 20, 38, 0); E.lagend(20, 37, 6, 5, { kare: .2 }); E.rada([[35, 36], [27, 35], [21, 36]], { laius: 0, lahti: 2.6, pind: null, serv: null, pehme: 1, kare: .7 }); E.kohad.saladus = { x: 20, y: 37, r: 4 };
  E.kambakoht(a1[0], a1[1] + 5, { liik: 'maaalune', kaal: 2 }); E.kambakoht(a3[0] + 2, a3[1], { liik: 'kellalooja', kaal: 2.6 }); E.kambakoht(a2[0] - 3, a2[1] - 5, { liik: 'kellalooja', kaal: 2 }); E.kambakoht(lo[0], lo[1] - 2, { liik: 'maaalune', kaal: 2 }); E.kambakoht(35, 37, { kaal: 1.4 }); E.kambakoht(pr[0], pr[1] + 3, { kaal: 1.6 }); E.kambakoht(72, 26, { liik: 'maaalune', kaal: 1.6 }); E.kambakoht(103, 38, { liik: 'olesant', kaal: 1.2 });
  // Augud kõikjal: vabal maal ja puude all, ainult Vanaema ümber mitte
  const kaugel = (x, y) => H(x - va[0], (y - va[1]) * 1.1) > M.AUGUTA, vabad = Object.values(E.kohad); kylva(E, 74, 4.1, (i, x, y) => E.teeK[i] > 2.3 && kaugel(x, y) && vabad.every(k => H(k.x - x, k.y - y) > 4.4) && E.obj.every(q => H(q.x - x, q.y - y) > 2.4) && E.asjad.every(q => { const d = R.ASJAD[q.p] || {}; return d.m || H(q.x - x, q.y - y) > 1.5 + (d.a ? Math.max(d.a[0], d.a[1]) * .6 : d.r || .3) * (q.m || 1); }), (x, y) => E.asi('kellaauk', x, y, { v: rnd.t(1, 3), m: rnd.v(.8, 1.12), peegel: rnd() < .5 }));
  lilled(E, 34, (x, y) => H(x - va[0], y - va[1]) < 11); lilled(E, 26, kaugel); E.kohad.lopp = { x: a3[0], y: a3[1], r: 4 };
  mets(E, { tihedus: 1.15, alus: [[5, 'rohi', .8, 1.2], [1.4, 'sonajalg', .7, .9], [1, 'kivi', .5, .8]] }); S().hajuta(E, [[2, 'kannud'], [2, 'tyvi'], [1.4, 'rahn']], 14, { vahe: 6 }); M._v.rohi(E, 60); E.asusta(); return valmis(E, E.lopeta({ kambad: { arv: [10, 13], eliite: [1, 3] } }));
};

/* ===================================================================== Vaikne tapul =====================================================================
   Puust kellatorn seisab kirikust eraldi, tee läheb nende vahelt. Kirik on katuseta. Kellade asemel on lokulauad: neid löödi siis, kui kella ei olnud. */
X.tapul = (rnd, o) => {
  const W = 106, HH = 96, E = M._v.alusta('tapul', W, HH, rnd, o, 'kulu', [['muru', .08, .52, 2], ['muda', .11, .72, 5]]), j = E.j; E.peegelda = 0; let T; const t = [50, 53], k = [30, 60], n1 = j(74, 40, 1.5), h1 = j(26, 33, 1.5), l1 = j(52, 22, 1.5), r1 = j(82, 66, 1.5);
  const TE = { laius: 2.3, lahti: 9, pind: 'tee', serv: 'muda', looge: 1.1 }, RA = { laius: 1.3, lahti: 7, pind: 'muld', serv: null, looge: 1.3 };
  const P = E.rada([[66, 96], [64, 84], [62, 72], [58, 60], [57, 46], n1, [90, 36], [106, 35]], Object.assign({ pea: 1 }, TE)); E.rada([[57, 46], [44, 43], h1, [36, 24], l1, [66, 28], n1], RA); E.rada([[62, 72], r1, [88, 52], [90, 36]], RA);
  M._v.varav(E, 'kellakyla', P, 1); M._v.varav(E, 'valukoda', P, 0); E.algus = { x: E.kohad.kellakyla.x, y: E.kohad.kellakyla.y };
  for (const [x, y, a, b] of [[50, 50, 15, 13], [28, 54, 13, 12], [28, 34, 13, 10], [52, 23, 13, 9], [75, 40, 12, 10], [82, 66, 11, 10], [62, 74, 9, 8]]) E.lagend(x, y, a, b, { kare: .2 });
  // Tapul: trepp ees, kirst seina ääres, tõstetud lauad kõrval
  E.varvi(t[0], t[1] - 1.5, 6.4, 5.4, 'muld', { kare: .15 }); E.nelinurk(t[0] - 2, t[1] - 5, t[0] + 2, t[1] - 2, { pind: 'munakivi', hoia: 1 }); { const a = E.asi('tapul', t[0], t[1], { tapne: 1, metsa: 1, jouga: 1 }); if (a) a._kindel = 1; } T = E.raam(t[0], t[1], 0); T.koht('trepp', 0, -5, 4); T.asi('kast', 3.6, -1.4, { v: 1, otsi: 0, tapne: 1 }); T.koht('raamat', 4.2, -2.8, 2.4); T.asi('lahtine_muld', -5.4, -1.4, { otsi: 0, tapne: 1 }); T.koht('koster', -5.2, -3.2, 3.4); T.asi('latern', 2.6, -3.4); T.asi('tuvid', -1.6, -6.4, { v: 1 }); T.asi('tuvid', 5.4, -5, { v: 2 }); T.kamp(3, -9, { liik: 'kellalooja', kaal: 3, r: 3.4 });
  paar(E, 'lokulaud', t[0] - 6.4, t[1] - 9.6, [6.6, -2]); paar(E, 'puukell', t[0] + 9, t[1] + 3, [-.6, 6.4]);
  // Kellapukk: kolm iket, kolm sirget nööri
  T = E.raam(h1[0], h1[1] + 2, 0); E.lagend(h1[0], h1[1] + 2, 8, 6, { hoia: 1, kare: .15 }); T.laik(0, .6, 4.4, 2.4, 'muld', { kare: .2 }); T.asi('kellapukk', 0, 1.4, { otsi: 0, tapne: 1 }); T.koht('pukk', 0, -1.6, 4.5); T.asi('tuvid', 3.4, -.8, { v: 2 }); T.kirst(-5.4, 2.6); T.kamp(1, -3.6, { liik: 'maaalune', kaal: 2.4 }); paar(E, 'lokulaud', h1[0] + 7.4, h1[1] - 1, [1.4, -6.2]);
  // Kirik: paekivist müür ilma katuseta, uks lõuna pool lahti, altar ja pingid
  { const [x, y] = k, s = (a, b, c, d) => V2.sein(E, a, b, c, d, 'paesein'); E.nelinurk(x - 6, y - 7, x + 6, y + 9, { pind: 'kiriku', hoia: 1 }); s(x - 7, y - 8, x - 6, y + 10); s(x - 7, y + 9, x + 7, y + 10); s(x + 6, y + 2, x + 7, y + 10); s(x + 6, y - 8, x + 7, y - 3); s(x - 7, y - 8, x - 2, y - 7); s(x + 2, y - 8, x + 7, y - 7);
    T = E.raam(x, y, 0); T.koht('myyr', 0, 0, 5); T.asi('altar', 0, 7.2, { otsi: 0, tapne: 1 }); for (const [u, w] of [[-3.6, 3], [-3.6, .6], [-3.6, -1.8], [3.4, 3.2]]) T.asi('kirikupink', u, w, { v: rnd.t(1, 2), otsi: 0 }); T.asi('kyynlajalg', 2.4, 7.4, { otsi: 0 }); T.kirst(-4.6, 7.2, { suur: rnd() < .5 }); T.kamp(.5, -1, { liik: ['maaalune', 'piirihoidja'], kaal: 2.4 }); E.valgus(x + 2.4, y + 6.4, { r: 4.6, v: [1, .66, .34], h: 1.4, vir: .14 }); lombid(E, [[x + 3, y - 4, 1.3, 1]]); }
  // Kirikuaed: ristid ja raagus kased lintidega
  for (const [x, y] of [[43, 62], [40, 66], [45, 67], [48, 64], [52, 66], [41, 71], [47, 71], [17, 47], [15, 51]]) E.proovi('ratasrist', x, y, { v: rnd.t(1, 2), m: rnd.v(.85, 1.1) }, 1.6, 8); for (const [x, y] of [[38, 63], [50, 69], [44, 65], [13, 47], [19, 44]]) E.proovi('rist', x, y, {}, 1.6, 8); for (const [x, y] of [[54, 63], [38, 70], [20, 50]]) E.proovi('leinakask', x, y, {}, 2, 8); E.aed(38, 74, 56, 74, { lagu: .1 }); E.aed(12, 42, 22, 42, { lagu: .14 });
  // Alumine rada, köstri maja, vanker, mis jäi teele
  T = E.raam(l1[0], l1[1], 0); T.asi('vanker', -2.4, 3.4); T.asi('ratas', 1, 2.2); T.asi('kellaauk', 5.4, 3, { v: 2 }); T.kraam(-5.2, 1.8, ['kotid', 'kast', 'tynn']); T.kirst(-6.4, 4.4); T.kamp(0, -2, { liik: 'maaalune', kaal: 2 }); paar(E, 'puukell', l1[0] + 8, l1[1] + 1, [1, 6.4]); T = E.raam(r1[0], r1[1], 0); T.asi('tyvi', -3, 4); T.asi('rahn', 4.6, 4.4); T.kirst(1.4, 5.6); T.kamp(0, 0, { liik: ['piirihoidja', 'marukoer'], kaal: 1.8 }); paar(E, 'lokulaud', n1[0] - 1, n1[1] + 5.2, [6.6, .6]);
  S().teekivi(E, 60, 63, 0); S().peidik(E, 90, 74, 0); E.lagend(89, 73, 6, 5, { kare: .2 }); E.kohad.saladus = { x: 89, y: 73, r: 4 }; E.kambakoht(n1[0] + 2, n1[1] - 3, { liik: 'kellalooja', kaal: 2 }); E.kambakoht(88, 52, { liik: 'marukoer', kaal: 1.2 }); E.kambakoht(62, 76, { kaal: 1.2 }); E.kambakoht(38, 26, { kaal: 1.4 }); lombid(E, [[70, 30, 2, 1.5], [44, 34, 1.7, 1.3], [80, 52, 1.8, 1.4]]);
  lilled(E, 22); E.kohad.lopp = { x: n1[0], y: n1[1], r: 4 }; mets(E, { pind: 'kulu' }); M._v.rohi(E, 110); E.asusta(); return valmis(E, E.lopeta({ kambad: { arv: [9, 12], eliite: [1, 3] }, seinaH: 3 }));
};

/* ===================================================================== Valukoda =====================================================================
   Lahtine õu metsa sees: taga müür ja ahi, kahel pool savivormid ridades. Maas on nii palju kellakilde, et õu läigib. */
const KODA = { x0: 34, y0: 30, x1: 64, y1: 54 };
X.valukoda = (rnd, o) => {
  const W = 96, HH = 86, E = M._v.alusta('valukoda', W, HH, rnd, o, 'mets', [['muld', .09, .50, 2], ['tuhk', .12, .72, 5]]), K = KODA, mx = (K.x0 + K.x1) / 2, my = (K.y0 + K.y1) / 2; E.peegelda = 0; let T;
  const l = (o.K && o.K.edu && o.K.edu.lipud) || {}, boss = M.alad.valukoda.boss, bossiga = boss && (!o.K || M.kehtib({ yl: 'vask', etapp: 'valaja' }, o.K) || !!l.peatykk11_labi);
  const TE = { laius: 2.2, lahti: 8.5, pind: 'tee', serv: 'tuhk', looge: 1 }, RA = { laius: 1.3, lahti: 7.5, pind: 'muld', serv: null, looge: 1.2 }, a1 = [27, 30], a2 = [mx, 24];
  const P = E.rada([[0, 52], [10, 48], [18, 38], a1, [37, 24], a2], Object.assign({ pea: 1 }, TE)), B = E.rada([[24, 0], [25, 10], [29, 18], [37, 24]], Object.assign({ pea: 1 }, TE)); E.rada([a2, [66, 24], [75, 34], [76, 50], [66, 64], [46, 65], [27, 60], [18, 48], [18, 38]], RA);
  M._v.varav(E, 'kellamets', P, 1); M._v.varav(E, 'tapul', B, 1); { const v = E.kohad.kellamets; E.algus = { x: v.x, y: v.y }; }
  for (const [x, y, a, b] of [[mx, 24, 16, 8], [20, 40, 10, 11], [76, 42, 10, 13], [48, 66, 17, 7], [27, 57, 8, 8], [66, 18, 10, 7]]) E.lagend(x, y, a, b, { kare: .2 });
  // Õu: tuhk ja savi, taga müür (−x ja +y), ees lahti
  E.nelinurk(K.x0 - 2, K.y0 - 2, K.x1 + 2, K.y1 + 2, { pind: 'muld', hoia: 1 }); E.nelinurk(K.x0, K.y0, K.x1, K.y1, { pind: 'savi', hoia: 1, teel: 1 }); E.varvi(mx, K.y1 - 6, 7, 4.6, 'tuhk', { kare: .2, teel: 1 }); const s = (a, b, c, d) => V2.sein(E, a, b, c, d, 'kryptsein'); s(K.x0 - 1, K.y0 + 2, K.x0, K.y0 + 10); s(K.x0 - 1, K.y0 + 14, K.x0, K.y1 + 1); s(K.x0 - 1, K.y1, K.x1 - 7, K.y1 + 1); s(K.x1 - 3, K.y1, K.x1 + 1, K.y1 + 1);
  E.asi('valuahi', mx, K.y1 - 2.2, { tapne: 1, jouga: 1 }); E.koht('ahi', mx, K.y1 - 6.4, 4); E.koht('sein', K.x0 + 3, K.y1 - 3.4, 3); E.asi('puuriit', K.x0 + 8.4, K.y1 - .9, { tapne: 1, jouga: 1 }); E.asi('alasi', mx + 5, K.y1 - 5); E.asi('tynn', mx - 4.6, K.y1 - 2); E.asi('latern', K.x0 + 5.4, K.y1 - 1.6);
  // Vormid kahel pool, viimane rida katki; killud kõikjal
  E.koht('vormid', K.x1 - 5, K.y0 + 9, 4); for (const [x, y, v] of [[K.x1 - 2, K.y1 - 3, 1], [K.x1 - 5, K.y1 - 2.4, 2], [K.x1 - 2, K.y1 - 6.4, 1], [K.x1 - 1.6, K.y1 - 10, 3], [K.x1 - 1.8, K.y0 + 6, 1], [K.x1 - 1.6, K.y0 + 2.4, 3], [K.x0 + 2, K.y0 + 4, 3], [K.x0 + 1.8, K.y0 + 8, 1], [K.x0 + 1.8, K.y0 + 16.6, 2]]) E.asi('kellavorm', x, y, { v, tapne: 1, jouga: 1, m: rnd.v(.92, 1.08) }); for (const [x, y] of [[K.x1 - 5, K.y1 - 2.4], [K.x0 + 1.8, K.y0 + 16.6]]) E.valgus(x, y - 1, { r: 3, v: [1, .42, .12], h: .8, vir: .2 });
  for (let z = 0; z < 26; z++) E.asi('killud', rnd.v(K.x0 + 1, K.x1 - 1), rnd.v(K.y0 + .5, K.y1 - 4), { v: rnd.t(1, 2), m: rnd.v(.7, 1.2), peegel: rnd() < .5, jouga: 1 }); if (!bossiga) { kell(E, 'valukell', mx - 7, my - 2, { v: 1, tapne: 1 }); kell(E, 'valukell', mx - 1.4, my - 5.4, { v: 1, tapne: 1 }); }      // võitluse ajal on õuel ainult need kellad, mis ta ise valab
  // Õue ees ja taga: praakkellad, kaev, savihunnik, saviaugud
  T = E.raam(77, 44, 0); E.lagend(77, 44, 8, 7, { hoia: 1, kare: .2 }); T.koht('praagid', -1, 0, 5); for (const [u, w] of [[-3, 4], [0, 5.4], [3.4, 4.6], [4.6, 1.4]]) T.asi('valukell', u, w, { v: 2, otsi: .8 }); T.hajuta('killud', 0, 1, 4, 5, { v: 1 }); T.kirst(-4.6, .6, { suur: rnd() < .4 }); T.kamp(0, -2, { liik: ['savivorm', 'maaalune'], kaal: 2.4 }); paar(E, 'valukell', 72.6, 36, [6.4, -1.4], { v: 1 });
  T = E.raam(20, 43, 0); T.asi('vanker', -3, 3); T.kraam(3.4, 3.6, ['kotid', 'tynn', 'kast']); T.asi('kellaauk', -4.4, -2.4, { v: 1 }); T.asi('kellaauk', 5, -.4, { v: 3 }); T.kamp(0, 0, { liik: 'maaalune', kaal: 2 }); paar(E, 'puukell', 12.6, 40, [1.8, -6.2]); T = E.raam(46, 66, 0); T.asi('kellavorm', -5, 2.6, { v: 3 }); T.asi('kellavorm', 5, 2.8, { v: 1 }); T.kirst(.6, 3); T.kamp(0, 0, { liik: 'kellalooja', kaal: 2.4 }); paar(E, 'valukell', 37, 66, [-1.6, -6], { v: 1 }); paar(E, 'puukell', 56, 21, [6.4, 1]);
  S().teekivi(E, 33, 19, 0); S().peidik(E, 70, 16, 0); E.kohad.saladus = { x: 70, y: 16, r: 4 }; E.kohad.lopp = E.kohad.boss = { x: mx, y: my, r: 6 }; E.kambakoht(mx + 4, 23, { liik: 'kellalooja', kaal: 2 }); E.kambakoht(74, 32, { kaal: 1.4 }); E.kambakoht(66, 62, { liik: 'maaalune', kaal: 1.6 }); E.kambakoht(26, 56, { kaal: 1.4 }); E.kambakoht(28, 16, { liik: 'piirihoidja', kaal: 1.4 });
  lombid(E, [[15, 33, 1.7, 1.3], [70, 57, 1.8, 1.4]]); lilled(E, 10, (x, y) => x < K.x0 - 3 || y < K.y0 - 4); mets(E, { tihedus: 1.1 }); M._v.rohi(E, 60); E.asusta();
  return valmis(E, E.lopeta({ kambad: { arv: [7, 9], vahe: 8, eliite: [1, 1] }, seinaH: 3, boss: () => { if (bossiga) E.olend(boss, mx, my + 3, { boss: 1, suund: 7, grupp: 900 }); }, rahu: { x0: K.x0, y0: K.y0 - 4, x1: K.x1, y1: K.y1 } }));
};

/* ===================================================================== Piirivainu: kiriktee ===================================================================== */
M.kiriktee = (E, o) => { if (!M.nahtav(o && o.K, 'kellakyla')) return; const P = E.rada([[78, 17], [85, 11], [89, 5], [90, 0]], { laius: 1.6, lahti: 7, pind: 'tee', serv: 'muda', looge: .8 }); M._v.varav(E, 'kellakyla', P, 0, 4, { kus: 5 }); E.asi('silt', 82, 16.4); };

{ const seo0 = M.seo; M.seo = () => { if (seo0) seo0(); const T = R.yl && R.yl.TEED; if (T) for (const a in M.TEED5) T[a] = Object.assign({}, M.TEED5[a], T[a]); }; }
if (M.seo) M.seo();
if (R.lugu && R.lugu.peatykk11) R.lugu.peatykk11();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

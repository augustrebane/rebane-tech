/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm6.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 12. peatüki neli ala: Eikellegi kõrts, Tühi mõis, Kirjutuskambrid ja Raamatukelder (rpg/MAAILM6.md, osa 3).
   Paariline on maailm-valjas.js: see fail lisab kirjeid tabelitesse ja muudab vanadest aladest ainult üht: Kellata külast läheb rada kõrtsi, kui kõrts on kangelasele näha. Laetakse pärast faili maailm5.js; lõpus avatakse 12. peatükk (L.peatykk12, lugu6.js).

   SUVI: juuni 1712. Puud on lehes ja hein niitmata, sest niitjaid ei ole kirjas.
   KÄSUD: ala väli kasud: 1 paneb kehtima käsu reegli (sim-kask.js).
   PABER: mida lähemal Raamatukeldrile, seda rohkem lehti maas. Kõrtsis ei ole ühtegi. */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {}, X = M.EHITA = M.EHITA || {}, H = Math.hypot, F = Math.floor, V2 = M._v2, S = () => M.S;
const lisa = (T, uued) => { for (const k in uued) if (!(k in T)) T[k] = uued[k]; return T; };

/* ---------- Alad ---------- */
const A = (nimi, lyhi, tase, kaart, naabrid, v) => Object.assign({ nimi, lyhi, tase, naabrid, kaart, saar: 3, peatykk: 12, sees: 0, teekivi: 1, kui: { peatykk: [12, 99] }, saabus: 'saabus6', labi: 'peatykk12_labi' }, v);
lisa(M.alad, {
  eikorts: A('Nobody\'s Tavern', 'The soup is steaming, the candle is lit. There is nobody here.', [57, 57], [106, 50.8], ['kellakyla', 'tyhimois'], { rahulik: 1 }),
  tyhimois: A('The Empty Manor', 'The hay is uncut and there are letters in the trees.', [57, 58], [111.6, 44.4], ['eikorts', 'kirjakoda']),
  kirjakoda: A('The Writing Rooms', 'Quills are scratching. No writers to be seen.', [58, 59], [116.6, 51.6], ['tyhimois', 'raamatukelder'], { sees: 1 }),
  raamatukelder: A('The Book Cellar', 'The shelves go up to the ceiling. The ceiling can\'t be seen.', [60, 60], [122.25, 56.3], ['kirjakoda'], { sees: 1, boss: R.koletised && R.koletised.revident ? 'revident' : undefined })
});
lisa(M.kohad, {
  eikorts: { ouekoht: { n: 'The Tavern Yard', t: 'A well, a cart and not a single horse. The oats are fresh.' }, tuli: { n: 'The Ground Behind the Tavern', t: 'There are more stumps than people to sit on them. Somebody counted.' }, rist: { n: 'The Crossroads', t: 'The fourth road was struck off the list and grew over.' } },
  tyhimois: {
    varav: { n: 'The Manor Gate', t: 'A paper is nailed to the gate. There are holes where the names were.' }, allee: { n: 'The Birch Avenue', t: 'The wind turns the leaves. Half of them have writing on.' }, kaev: { n: 'The Manor Well', t: 'The bucket is wet. Nobody lives at the manor.' }, ait: { n: 'The Halved Storehouse', t: 'One half is on the list and locked. The other half is open.' },
    heinamaa: { n: 'The Uncut Meadow', t: 'The haystacks are from last summer. No mowers are listed.' }, mois: { n: 'The Manor Steps', t: 'The door is boarded shut. The little door between the boards is not.' }
  },
  kirjakoda: {
    eeskoda: { n: 'The Waiting Hall', t: 'Whoever comes, waits. The dust on the bench is two fingers deep.' }, pult: { n: 'The Great Writing Hall', t: 'Twenty desks and twenty quills. The ink is wet.' }, liiv: { n: 'The Sand Room', t: 'Drying sand for letters. Enough here for a whole beach.' }, tint: { n: 'The Ink Room', t: 'The cauldrons are full to the brim. Somebody stirred them just now.' },
    pitsrid: { n: 'The Seal Room', t: 'The pages are stacked. Each has three seals and not one name.' }, tagauks: { n: 'The Door in the Wall', t: 'The threshold is worn on the inside.' }
  },
  raamatukelder: { riiulid: { n: 'Between the Covers', t: 'Each cover bears a village\'s name. Some are so thin you\'d miss them.' }, raamat: { n: 'The Open Book', t: 'One page is empty. The quill is bigger than you.' } }
});

/* ---------- Ilm, heli, koletised, pakid ---------- */
const ilm = (id, taust, varv, tugevus, uduV, uduT, toon, v) => { M.ILM[id] = M.ILM[id] || Object.assign({ taust, suund: [-.52, -.50, .60], varv, tugevus, udu: { v: uduV, tihedus: uduT }, sadu: null, toon }, v); };
ilm('eikorts', [.175, .190, .205], [1, .88, .68], 1.0, [.56, .56, .50], .040, 'kyla');
ilm('tyhimois', [.140, .155, .175], [.98, .84, .64], .88, [.44, .46, .42], .080, 'talud', { sadu: 'tolm' });
ilm('kirjakoda', [.092, .080, .072], [.78, .64, .44], .22, [.20, .17, .13], .050, 'mois', { suund: [.5, -.5, .8], sadu: 'tolm' });
ilm('raamatukelder', [.070, .064, .066], [.70, .56, .40], .18, [.15, .13, .12], .070, 'krypt', { suund: [.4, -.6, .7], sadu: 'tolm' });
lisa(M.HELI, { eikorts: { muusika: 'kyla', taust: 'eikorts' }, tyhimois: { muusika: 'mois', taust: 'tyhimois' }, kirjakoda: { muusika: 'mois', taust: 'kirjakoda' }, raamatukelder: { muusika: 'krypt', taust: 'raamatukelder' } });
lisa(M.LIIGID, {
  tyhimois: [[3.4, 'tindiplekk'], [2.2, 'kirjutaja'], [1.8, 'piirihoidja'], [1.2, 'kellalooja']],
  kirjakoda: [[3, 'tindiplekk'], [2.6, 'kirjutaja'], [1.6, 'pitser'], [1, 'savivorm']],
  raamatukelder: [[3, 'tindiplekk'], [2, 'kirjutaja'], [1.4, 'pitser']]
});
lisa(M.KAMBAD, { tindiplekk: { n: [4, 6], kaasa: [['kirjutaja', .35, [1, 1]]], meel: ['seisab', 'varitseb'] }, kirjutaja: { n: [1, 2], kaasa: [['tindiplekk', .8, [2, 4]]], meel: ['valvab'] }, pitser: { n: [1, 1], kaasa: [['tindiplekk', .7, [2, 3]], ['kirjutaja', .3, [1, 1]]], meel: ['seisab'] } });
lisa(M.KAMBA_SUURUS, { tyhimois: 1.15, kirjakoda: .9, raamatukelder: .9 });
lisa(M.PAKID, { eikorts: ['yhis', 'kirjad', 'kyla', 'kodu', 'raba'], tyhimois: ['yhis', 'kirjad', 'kyla', 'park', 'mets'], kirjakoda: ['yhis', 'kirjad', 'mois'], raamatukelder: ['yhis', 'kirjad', 'mois', 'krypt'] });

/* ---------- Kaart ---------- */
const KAARDIL = { eikorts: [2240, 730, 716], tyhimois: [2330, 650, 636], kirjakoda: [2410, 740, 726], raamatukelder: [2500, 800, 786] }, TEED = { 'kellakyla-eikorts': 34, 'eikorts-tyhimois': 10, 'tyhimois-kirjakoda': 12, 'kirjakoda-raamatukelder': -8 };
{ const enne = M.kaardile; M.kaardile = p => { enne(p); if (!p.kohad || p.kohad.eikorts || !p.kohad.kellakyla) return; Object.assign(p.kohad, KAARDIL); if (p.teed) for (const v in TEED) { const [a, b] = v.split('-').map(k => p.kohad[k]), l = H(b[0] - a[0], b[1] - a[1]), T = []; for (let i = 0; i <= 16; i++) { const t = i / 16, k = Math.sin(t * Math.PI) * TEED[v]; T.push([Math.round((a[0] + (b[0] - a[0]) * t + (b[1] - a[1]) / l * k) * 10) / 10, Math.round((a[1] + (b[1] - a[1]) * t - (b[0] - a[0]) / l * k) * 10) / 10]); } p.teed[v] = T; } }; }
/* Teede pikkused juhatusele (yl.js, Y.TEED; trükib f6-ylesanded.js teed) */
M.TEED6 = {
  kellakyla: { 'piirivainu eikorts': 78, 'kellamets eikorts': 15, 'tapul eikorts': 61, 'eikorts *': 51 },
  eikorts: { 'kellakyla tyhimois': 71, 'kellakyla *': 41, 'tyhimois *': 32 },
  tyhimois: { 'eikorts kirjakoda': 78, 'eikorts *': 12, 'kirjakoda *': 71 },
  kirjakoda: { 'tyhimois raamatukelder': 64, 'tyhimois *': 7, 'raamatukelder *': 61 },
  raamatukelder: { 'kirjakoda *': 16 }
};

/* ---------- Ühine ---------- */
/* Juhuslikud vabad ruudud: n tükki, vahe d, sobib(x, y) */
const kylva = (E, n, d, sobib, f) => { const T = [], r = E.rnd; for (let q = 0; q < n * 40 && T.length < n; q++) { const i = F(r() * E.n), x = i % E.w + .5, y = F(i / E.w) + .5; if (!E.lahti[i] || E.tee[i] || E.hoitud[i] || E.vesi[i] || E.omanik[i] || (sobib && !sobib(x, y, i)) || T.some(t => H(t[0] - x, t[1] - y) < d)) continue; if (f(x, y)) T.push([x, y]); } return T; };
const paberid = (E, n, sobib) => kylva(E, n, 2.2, sobib, (x, y) => E.asi('paberid', x, y, { v: E.rnd.t(1, 3), m: E.rnd.v(.8, 1.1), peegel: E.rnd() < .5 }));
const hein = (E, n, sobib) => kylva(E, n, .75, (x, y, i) => E.teeK[i] > 1.2 && (!sobib || sobib(x, y)), (x, y) => E.asi(E.rnd() < .3 ? 'karikakar' : 'pikkhein', x, y, { v: E.rnd.t(1, 2), m: E.rnd.v(.8, 1.25), peegel: E.rnd() < .5 }));
/* Suvine mets: kased lehes, kuused ja kadakad */
const mets = (E, o) => E.aar(Object.assign({ korge: [[3.4, 'juunikask', .85, 1.15], [2, 'kuusk', .85, 1.15]], kesk: [[2, 'juunikask', .55, .75], [1.4, 'kuusk', .4, .6], [1, 'kadakas', .8, 1.1]], madal: [[2, 'pikkhein', 1, 1.4], [1.4, 'kivi', .8, 1.3], [1, 'kadakas', .5, .8]], alus: [[4, 'pikkhein', .8, 1.2], [2, 'karikakar', .8, 1.2], [1, 'kivi', .5, .8]], pind: 'mets' }, o));
const valmis = ala => { ala.kasud = 1; return ala; };

/* ===================================================================== Eikellegi kõrts =====================================================================
   Pikk rookatus kahe tee ristis. Sees on kõik pooleli: supp aurab, kolm lauda on kaetud. Neljas tee on rohtu kasvanud. Kõigil sama: alati ühest seemnest. */
X.eikorts = (rnd0, o) => {
  const rnd = R.juhus('eikorts'), W = 82, HH = 74, E = M._v.alusta('eikorts', W, HH, rnd, Object.assign({}, o, { peegel: 0 }), 'muru', [['kulu', .08, .62, 2], ['liiv', .11, .76, 5]]); E.peegelda = 0; let T, q;
  E.lagend(40, 34, 17, 11, { kare: .1 }); E.lagend(57, 45, 10, 9, { kare: .12 }); E.lagend(24, 43, 9, 8, { kare: .14 }); E.lagend(62, 26, 9, 7, { kare: .16 }); E.lagend(20, 22, 9, 7, { kare: .16 });
  const TE = { laius: 2.4, lahti: 7, pind: 'tee', serv: 'liiv', looge: .5, kare: 1.3 }, RA = { laius: 1.4, lahti: 5, pind: 'tee', serv: null, looge: .4, kare: 1 };
  const P = E.rada([[0, 27], [12, 28], [26, 30], [38, 30], [50, 31], [64, 34], [82, 37]], Object.assign({ pea: 1 }, TE)); E.rada([[38, 30], [38, 22], [36, 14], [35, 7]], TE); E.rada([[39.5, 30], [39.5, 35]], RA); E.rada([[50, 31], [54, 38], [56, 42]], RA); E.rada([[30, 31], [26, 37], [24, 41]], RA);
  M._v.varav(E, 'kellakyla', P, 1, 5, { kus: 6 }); M._v.varav(E, 'tyhimois', P, 0, 5, { kus: 6 });
  // Neljas tee: rohtu kasvanud, puu risti ees
  E.koht('rist', 38, 26, 4); E.varvi(35.6, 10, 5, 5, 'muru', { kare: .4, teel: 1 }); E.asi('tyvi', 35.6, 12.6, { v: 1, teel: 1, jouga: 1, tapne: 1 }); E.asi('silt', 41, 26.6); kylva(E, 26, .8, (x, y) => H(x - 35.6, y - 9) < 6, (x, y) => E.asi('pikkhein', x, y, { v: rnd.t(1, 2) })); for (const [x, y] of [[34.4, 9.4], [36.6, 8.4], [35.2, 14.4], [36.8, 10.8], [34, 7.4]]) E.asi('pikkhein', x, y, { v: 1, teel: 1, jouga: 1 });
  // Kõrts: kolm lauda, igaühel keegi, keda justkui ei ole
  const kx = 40, ky = 39; E.nelinurk(kx - 6, ky - 6, kx + 6, ky - 3, { pind: 'munakivi', hoia: 1 }); const M1 = E.maja('eikorts', kx, ky, { kate: 'eikorts', sees: ['eikorts_taga', 'eikorts_ees'], X: 6, Y: 3, uks: -.5, lavi: 'munakivi', teel: 1 }), koht = (id, u, v, r) => { E.kohad[id] = { x: kx + u, y: ky + v, r: r || 1.4 }; };
  if (M1) {
    M1.asi('kortsilaud', -4.7, 1.3, { v: 1 }); M1.asi('koldeahi', -1.9, 2.46); M1.asi('kortsilaud', -4.1, -1.7, { v: 2 }); M1.asi('kortsilaud', 3, -1.6, { v: 3 }); M1.asi('lett', 2, 1.3); M1.asi('vaadid', 5.1, 1.2); M1.asi('kann', 4.6, 2.5, { v: 1 }); M1.asi('kann', 5.3, -2.3, { v: 3 }); M1.asi('kriidipakk', -5.5, -.15); M1.asi('vaip', .1, -1.1, { v: 2, s: 'y' }); M1.valgus(-1.9, .6, { r: 6.5, v: [1, .70, .36], h: 1.5, vir: .14 }); M1.valgus(3, .2, { r: 4.5, v: [1, .74, .42], h: 1.6, vir: .06 });
  }
  koht('laud1', -4.7, 1.3); koht('laud2', -4.1, -1.7); koht('laud3', 3, -1.6); koht('lett', 2, .5); koht('aken', 4.6, 2.5); koht('luuk', 5.3, -2.3); koht('sein', -5.5, -.15);
  // Õu: kaev, hobuselatter kaerakastiga, pesu, puud
  E.koht('ouekoht', 26, 41, 4); E.asi('kaev', 29.4, 38.4); E.asi('ait', 22, 47, { metsa: 1, tapne: 1 }); E.asi('kann', 25.6, 44.2, { v: 2, tapne: 1 }); koht('kast', 25.6 - kx, 44.2 - ky, 1.4); E.asi('vanker', 19, 41.4); E.asi('heinakuhi', 17, 45.6, { metsa: 1 }); E.aed(27.4, 47, 32, 47, { p: 'aed', lagu: 0 }); E.kraam(24, 38.4, ['tynn', 'korv'], 1); E.asi('puuriit', 49, 38.6);
  // Kõrtsitagune: jaanitule plats ja pakud ringis, tuli tehakse lõpus
  E.varvi(57, 45.5, 4.2, 3.2, 'tuhk', { kare: .2 }); E.koht('tuli', 57, 45.5, 3); E.kast(55, 44, 59, 48, i => { E.hoitud[i] = 1; }); for (let z = 0; z < 22; z++) { const a = z / 22 * R.TAU, d = z % 2 ? 1 : 1.22; if (Math.abs(a - 4.0) < .22) continue; E.asi('istepakk', 57 + Math.cos(a) * 5 * d, 45.5 + Math.sin(a) * 4 * d, { v: 1 + z % 2, tapne: 1, jouga: 1 }); } E.asi('puuriit', 64.4, 48.6);
  if (M.tuulerada) M.tuulerada(E, o); E.asi('pink', 52, 28); E.aed(52, 25, 62, 25, { p: 'aed', lagu: .1 }); E.asi('heinakuhi', 64, 28, { metsa: 1 }); E.asi('ounapuu', 60, 22, { metsa: 1 }); E.asi('kiik', 19, 21, { otsi: 1 });
  S().teekivi(E, 46.6, 26.6, 0); E.kohad.koju = { x: 44, y: 29, r: 2 }; q = E.kasutatav('kirst_suur', 32.2, 36.4, { id: 'aidakast', tegu: 'kasuta', silt: 'Stash', olek: 'kinni', otsi: 0 }); if (q) { q.andmed = { ava: 'aidakast' }; E.kohad.aidakast = { x: q.x - .2, y: q.y - 1.2, r: 1.5 }; }
  for (const [x, y] of [[33, 27], [45.4, 34.4], [52.6, 36.4], [66, 37.4], [15, 30.6]]) E.asi('latern', x, y);
  const npc = (id, x, y, suund) => { const b = E.i(x, y); E.npc.push({ id, x, y, suund }); E.omanik[b] = E.omanik[b] || -1; }; npc('toomas', kx + 2, ky + 2.3, 7); npc('polemari', kx - 3, ky + .8, 7); npc('kaarel', kx - 2.4, ky - 1.5, 7); npc('eianna', kx + 4.7, ky - .8, 7); for (const z of E.npc) E.kohad['npc_' + z.id] = { x: z.x, y: z.y, r: 2 };
  E.algus = { x: E.kohad.kellakyla.x, y: E.kohad.kellakyla.y }; E.kohad.algus = { x: E.algus.x, y: E.algus.y, r: 3 }; E.kohad.lopp = { x: 70, y: 35, r: 3 }; E.kohad.saladus = { x: 20, y: 24, r: 3 };
  hein(E, 90, (x, y) => H(x - 57, y - 45.5) > 7.5 && (H(x - 62, y - 26) < 9 || H(x - 20, y - 22) < 9 || y < 24 || y > 46)); mets(E); M._v.rohi(E, 50); for (const n of E.npc) { const b = E.i(n.x, n.y); if (E.omanik[b] === -1) E.omanik[b] = 0; }
  for (const b of E.obj) if (['tynn', 'kast', 'kotid', 'korv'].includes(b.p)) b.tyhi = 1; E.obj = E.obj.filter(b => { if (!b.tyhi) return true; const a = { p: b.p, x: b.x, y: b.y }; for (const v of ['v', 's', 'm', 'peegel']) if (b[v]) a[v] = b[v]; E.asjad.push(a); return false; });
  return E.lopeta({ kambad: 0 });
};

/* ===================================================================== Tühi mõis =====================================================================
   Sirge kaseallee väravast trepini. Vasakul pooleks jagatud ait, paremal niitmata heinamaa ja kaev. Tuul on kirjad puudesse kandnud. */
X.tyhimois = (rnd, o) => {
  const W = 112, HH = 108, E = M._v.alusta('tyhimois', W, HH, rnd, o, 'muru', [['kulu', .08, .58, 2], ['liiv', .11, .78, 5]]), j = E.j; E.peegelda = 0; let T; const cx = 56, my = 88, a1 = j(24, 58, 1.5), h1 = j(88, 44, 1.5), k1 = [82, 70], p1 = j(30, 30, 1.5);
  const TE = { laius: 2.6, lahti: 8, pind: 'liiv', serv: null, looge: 0 }, RA = { laius: 1.3, lahti: 7, pind: 'tee', serv: null, looge: 1.4 };
  const P = E.rada([[cx, 0], [cx, 14], [cx, 40], [cx, 76]], Object.assign({ pea: 1 }, TE)); E.rada([[cx, 24], [44, 26], p1, [22, 44], a1, [32, 70], [cx - 6, 76]], RA); E.rada([[cx, 34], [70, 32], h1, [92, 58], k1, [72, 77], [cx + 6, 77]], RA); E.rada([[cx, 54], [40, 56], a1], RA); E.rada([[cx, 56], [70, 58], k1], RA);
  M._v.varav(E, 'eikorts', P, 1); E.algus = { x: E.kohad.eikorts.x, y: E.kohad.eikorts.y };
  for (const [x, y, a, b] of [[cx, 78, 22, 9], [a1[0], a1[1], 13, 11], [h1[0], h1[1], 15, 12], [k1[0], k1[1], 11, 9], [p1[0], p1[1], 11, 9], [cx, 20, 11, 7], [40, 56, 9, 6], [70, 58, 9, 6], [32, 72, 9, 7]]) E.lagend(x, y, a, b, { kare: .18 });
  // Esikülg: uksed ja aknad laudadega kinni, sisse saab kõrvalt trepi alt
  E.nelinurk(cx - 9, my - 8, cx + 9, my - 1, { pind: 'munakivi', teel: 1 }); { const a = E.asi('moisafassaad', cx, my, { metsa: 1, jouga: 1, tapne: 1 }); if (a) a._kindel = 1; const v = E.valja('kirjakoda', cx, my - 1.4, { r: 1.3 }); v.tulek = { x: cx, y: my - 4.8 }; E.kohad.kirjakoda = { x: cx, y: my - 4.8, r: 1.5 }; } E.koht('mois', cx, my - 7, 6); for (const u of [-4.6, 4.6]) E.asi('lauduks', cx + u, my - 1.5, { tapne: 1, jouga: 1 });
  T = E.raam(cx, my - 9, 0); for (const [u, w] of [[-8, 1], [8, 1]]) T.asi('latern', u, w); T.asi('told', 12.6, 2.4); T.kraam(-12, 3, ['kast', 'kotid', 'kast']); T.kirst(-13.6, .6, { suur: rnd() < .4 }); T.kamp(0, 0, { liik: 'kirjutaja', kaal: 3, r: 3.6 }); T.kamp(-10, -1, { liik: 'tindiplekk', kaal: 2 });
  // Värav ja allee: kased kahel pool ühtlase vahega
  E.koht('varav', cx + 3, 13.4, 4); for (const u of [-3.6, 3.6]) E.asi('vaas', cx + u, 11, { tapne: 1, jouga: 1, m: 1.15 }); E.asi('silt', cx + 4.4, 14.6, { tapne: 1, jouga: 1 }); E.asi('hekk', cx - 5, 11, { tapne: 1 }); E.asi('hekk', cx - 6, 11, { tapne: 1 }); E.asi('hekk', cx + 5, 11, { tapne: 1 }); E.asi('hekk', cx + 6, 11, { tapne: 1 });
  E.koht('allee', cx, 46, 6); for (let y = 17; y < 74; y += 4.6) for (const u of [-4.4, 4.4]) { const e = Math.abs(y - 24) < 1.9 && u < 0 || Math.abs(y - 34) < 1.9 && u > 0 || Math.abs(y - 55) < 2.2; if (!e) E.asi(rnd() < .24 ? 'paberipuu' : 'alleekask', cx + u, y, { v: rnd.t(1, 2), m: rnd.v(.92, 1.06), tapne: 1, jouga: 1, metsa: 1 }); }
  // Ait: üks pool lukus, teine lahti
  T = E.raam(a1[0], a1[1], 0); E.varvi(a1[0], a1[1] - 1, 6, 4, 'liiv', { kare: .2 }); T.koht('ait', 0, -1, 5.5); T.asi('ait', -2.6, 5, { tapne: 1, jouga: 1 }); T.asi('ait', 3.6, 5, { tapne: 1, jouga: 1 }); T.kraam(6.4, .8, ['tynn', 'kotid', 'korv']); T.asi('vanker', -7.4, .6); T.kirst(7.4, 3.6, { suur: rnd() < .4 }); T.asi('kirjapult', 0, .8, { v: 1 }); T.asi('latern', 1.2, 3.8);
  // Heinamaa: hein vööni, vikatid ja kuhjad
  E.koht('heinamaa', h1[0], h1[1], 6); for (const [u, w] of [[-7, 5], [6, 6.6], [9, -3]]) E.asi('heinakuhi', h1[0] + u, h1[1] + w, { metsa: 1 }); E.kirst(h1[0] + 4, h1[1] + 8, { otsi: 3 }); E.kambakoht(h1[0], h1[1], { liik: 'tindiplekk', kaal: 2.8, r: 4 }); E.kambakoht(h1[0] - 8, h1[1] - 5, { liik: 'piirihoidja', kaal: 1.6 });
  // Kaev, millest veel vett võetakse
  T = E.raam(k1[0], k1[1], 0); T.koht('kaev', 0, .4, 4); T.asi('kaev', 0, 1.6, { tapne: 1, jouga: 1 }); T.laik(0, 1.2, 2.6, 1.8, 'muda', { kare: .2 }); T.asi('kivipink', -4, 2.4); T.asi('hekk', 4, 4); T.asi('hekk', 5, 4); T.asi('paberipuu', 6, 1.6, { v: 1 }); T.kamp(-3, -3, { liik: 'kirjutaja', kaal: 1.8 });
  // Kirjade puu ja kuivanud tiik
  T = E.raam(p1[0], p1[1], 0); T.asi('paberipuu', 0, 1.6, { v: 1, m: 1.12, metsa: 1 }); T.asi('paberipuu', -4.6, -1, { v: 2, metsa: 1 }); T.asi('paberipuu', 4.4, 3.6, { v: 2, metsa: 1 }); T.kirst(-5.8, 3.4); T.kamp(1, -2, { liik: 'tindiplekk', kaal: 2.4, r: 3.4 }); E.asi('rahn', 34, 74); E.kambakoht(32, 71, { liik: 'kellalooja', kaal: 1.4 }); E.kambakoht(40, 56, { kaal: 1.4 }); E.kambakoht(71, 58, { liik: 'piirihoidja', kaal: 1.6 }); E.kambakoht(cx, 62, { liik: ['kirjutaja', 'piirihoidja'], kaal: 1.8 }); E.kambakoht(cx, 34, { liik: 'tindiplekk', kaal: 1.8 });
  S().teekivi(E, cx - 8, 19, 0); S().peidik(E, 98, 66, 0); E.lagend(97, 65, 6, 5, { kare: .2 }); E.rada([k1, [90, 66], [96, 65]], { laius: 0, lahti: 2.6, pind: null, serv: null, pehme: 1, kare: .7 }); E.kohad.saladus = { x: 97, y: 65, r: 4 }; E.kohad.lopp = { x: cx, y: 78, r: 5 };
  hein(E, 130, (x, y) => H(x - h1[0], y - h1[1]) < 14); hein(E, 110, (x, y) => H(x - h1[0], y - h1[1]) > 14 && y < 78); paberid(E, 34, (x, y) => y > 30 || H(x - p1[0], y - p1[1]) < 9); mets(E, { tihedus: 1.05 }); M._v.rohi(E, 40); E.asusta(); return valmis(E.lopeta({ kambad: { arv: [11, 14], eliite: [1, 3] } }));
};

/* ===================================================================== Kirjutuskambrid =====================================================================
   Eeskojast saab suurde saali kahte pidi. Pulte on kolm rida; kes nende vahel võitleb, sellel on käsuringi eest kitsas põigelda. Pitserikambris on ruumi rohkem. */
X.kirjakoda = (rnd, o) => {
  const { sees, tuba, uks, seinad, seinal, seinarida, kyynlad, nurka, trepp, rada } = M._v, E = sees('kirjakoda', 82, 68, rnd, Object.assign({}, o, { peegel: 0 }), 'parkett', 'tapeet'); let a;
  const Q = { ees: tuba(E, 30, 6, 48, 18, { pind: 'ruudud' }), saal: tuba(E, 8, 23, 50, 38), liiv: tuba(E, 56, 7, 74, 23, { pind: 'tellis' }), tint: tuba(E, 56, 29, 74, 43, { pind: 'tellis', sein: 'tellissein' }), pits: tuba(E, 29, 44, 50, 61), taga: tuba(E, 8, 44, 23, 60, { pind: 'paas', sein: 'paesein' }), trepp: tuba(E, 56, 49, 74, 61, { pind: 'krypt', sein: 'kryptsein' }) };
  for (const u of [[36, 18, 41, 23], [48, 10, 56, 13, 'tellis'], [63, 23, 67, 29, 'tellis'], [50, 32, 56, 35], [14, 38, 18, 44, 'paas'], [37, 38, 41, 44], [23, 50, 29, 53], [63, 43, 67, 49, 'tellis'], [50, 54, 56, 57]]) uks(E, ...u); seinad(E, 2);
  const varvi = (x, y, r, s, p) => E.varvi(x, y, r, s, p, { kare: .3, teel: 1 });
  // Eeskoda: tulek fassaadi uksest, ootajate pink
  a = Q.ees; E.algus = { x: 39, y: 10 }; { const v = E.valja('tyhimois', 39, 6.9, { r: 1 }); v.tulek = { x: 39, y: 10 }; E.kohad.tyhimois = { x: 39, y: 10, r: 1.5 }; } E.valgus(39, 6.6, { r: 5, v: [.62, .66, .74], h: 1.8, vir: 0 }); rada(E, 39, 6, 38.5, 23, 2.6); rada(E, 39, 11.5, 48, 11.5, 1.8); E.koht('eeskoda', 39, 13, 5); for (const x of [33, 45]) E.asi('sambad', x, 14.6, { sirge: 1 }); seinal(E, a, 'n', 'kapp', 2.6); for (const y of [9.5, 11.4, 13.3]) E.asi('tool', 31.2, y, { v: 3, tapne: 1 }); seinarida(E, a, [[2, 'maal'], [2, 'seinakyynal'], [1, 'peegel']], 2.8); S().teekivi(E, 45, 9.4, 0);
  // Suur kirjutussaal: kolm rida pulte
  a = Q.saal; E.koht('pult', 22, 30.4, 6); for (const y of [25.4, 29.4, 33.4]) for (let x = 11; x < 48; x += 4.3) { if (Math.abs(x - 38.5) < 2.8 || (Math.abs(x - 16) < 2 && y > 32) || (x > 44 && y > 31) || rnd() < .12) continue; E.asi('kirjapult', x + rnd.v(-.2, .2), y + rnd.v(-.15, .15), { v: rnd() < .4 ? 2 : 1, tapne: 1 }); } rada(E, 38.5, 23, 39, 38, 2.4); rada(E, 9, 31.4, 50, 31.8, 1.6); rada(E, 16, 31.6, 16, 38, 1.6); for (let t = 2; t < 41; t += 1.75) if (rnd() < .5) seinal(E, a, 'n', 'riiul', t); kyynlad(E, a, 4.6); for (const x of [13, 25, 45]) E.valgus(x, 30, { r: 5, v: [1, .74, .42], h: 1.6, vir: .08 }); E.kambakoht(24, 31, { liik: 'kirjutaja', kaal: 3, r: 3 }); E.kambakoht(12, 27.4, { liik: 'tindiplekk', kaal: 2.2, r: 2.4 }); E.kambakoht(44, 27.4, { liik: ['kirjutaja', 'tindiplekk'], kaal: 1.8, r: 2.4 });
  // Liivakamber: kuivatusliiv nurkades ja keskel
  a = Q.liiv; E.koht('liiv', a.cx, a.cy, 5); varvi(a.cx + 1, a.cy + 1, 7, 5.4, 'liiv'); rada(E, 56, 11.5, 65, 14, 1.8); rada(E, 65, 14, 65, 23, 1.8); for (const [x, y, v, m] of [[59, 20.6, 1, 1.3], [71, 20.4, 1, 1.5], [70.6, 12, 2, 1.3], [60.4, 16.6, 2, 1], [71.6, 16.4, 1, 1], [58.6, 8.8, 2, 1.1]]) E.asi('liivahunnik', x, y, { v, m, otsi: 1 }); kyynlad(E, a, 5); E.kirst(72.4, 9, { suur: rnd() < .4 }); E.kambakoht(a.cx + 2, a.cy - 1, { liik: ['savivorm', 'pitser'], kaal: 2.6 });
  // Tindikamber: katlad ja must põrand
  a = Q.tint; E.koht('tint', a.cx, a.cy, 5); varvi(a.cx, a.cy + 1, 5, 3.6, 'tuhk'); rada(E, 65, 29, 65, 43, 2); rada(E, 56, 33.5, 65, 34, 1.6); for (const [x, y] of [[59.4, 39.6], [61.8, 40.8], [69.6, 40.6], [71.8, 38.8], [70.6, 32], [59, 30.8]]) E.asi('tindikatel', x, y, { m: rnd.v(.95, 1.2), otsi: 1 }); seinal(E, a, 'n', 'riiul', 15); kyynlad(E, a, 5); nurka(E, a, ['tynn', 'tynn', 'kast'], 'e'); E.kambakoht(a.cx + 1, a.cy, { liik: 'tindiplekk', kaal: 3.2, r: 3.6 });
  // Pitserikamber: keskpaik tühi, lehed virnas seinte ääres
  a = Q.pits; E.koht('pitsrid', a.cx, a.cy + .6, 6); rada(E, 39, 44, 39.5, 55, 2); rada(E, 29, 51.5, 50, 55.5, 1.6); for (let t = 1.6; t < 20; t += 1.8) if (rnd() < .6) seinal(E, a, 'n', 'riiul', t); kyynlad(E, a, 4); for (const [x, y] of [[31, 58.6], [32.8, 59.6], [47.8, 59], [48.6, 46], [31, 46]]) E.asi('raamatuvirn', x, y, { v: rnd.t(1, 2), m: rnd.v(1, 1.3) }); E.asi('kirjapult', 45, 59, { v: 2 }); E.kirst(35.4, 59.6, { suur: 1 }); E.kambakoht(a.cx, a.cy, { liik: 'pitser', kaal: 3, r: 3.4 });
  // Tagumine kamber: uks, mille taga on ainult müür
  a = Q.taga; E.asi('yksikuks', 15.5, 59.2, { tapne: 1, jouga: 1 }); E.koht('tagauks', 15.5, 57.6, 3.2); rada(E, 16, 44, 15.5, 57.6, 2); rada(E, 16, 51.5, 23, 51.5, 1.6); E.valgus(15.5, 57, { r: 5, v: [.80, .84, .78], h: 1.6, vir: 0 }); E.kohad.saladus = { x: 20, y: 57, r: 3 }; S().peidik(E, 20.8, 57.6, 0); E.asi('raamatuvirn', 9.6, 58.4, { v: 1, m: 1.3 }); E.asi('raamatuvirn', 11, 58.8, { v: 2, m: 1.2 }); E.asi('kapp', 9, 50, { s: 'y' }); E.kambakoht(15, 49, { liik: 'tindiplekk', kaal: 1.8 });
  // Trepp alla
  a = Q.trepp; trepp(E, 'raamatukelder', 69.6, 56.6, 0, -1, -.4, { v: [1, .74, .40] }); rada(E, 65, 49, 65, 55, 2); rada(E, 50, 55.5, 67, 56, 1.8); E.koht('lopp', 65, 55, 4); for (let t = 1.6; t < 17; t += 1.8) if (rnd() < .5) seinal(E, a, 'n', 'riiul', t); kyynlad(E, a, 4); E.kambakoht(61, 53.6, { liik: ['kirjutaja', 'pitser'], kaal: 2.2 });
  kylva(E, 46, 1.7, null, (x, y) => E.asi('paberid', x, y, { v: rnd.t(1, 3), m: rnd.v(.75, 1.05), peegel: rnd() < .5 }));
  return valmis(E.lopeta({ kambad: { arv: [9, 11], vahe: 7, eliite: [1, 3] }, seinaH: 3 }));
};

/* ===================================================================== Raamatukelder =====================================================================
   Kitsas eeskelder riiulite vahel, siis üks suur saal. Keskel on tühi maa, sest käsk vajab ruumi. Lahtine raamat on tagaseina ees; peale võib astuda. */
const SAAL = { x0: 24, y0: 6, x1: 56, y1: 36 };
X.raamatukelder = (rnd, o) => {
  const { sees, tuba, uks, seinad, seinal, kyynlad, trepp, rada } = M._v, E = sees('raamatukelder', 64, 44, rnd, Object.assign({}, o, { peegel: 0 }), 'krypt', 'kryptsein'), K = SAAL, A1 = tuba(E, 5, 14, 18, 30), L = tuba(E, K.x0, K.y0, K.x1, K.y1), mx = 40, my = 20;
  const l = (o.K && o.K.edu && o.K.edu.lipud) || {}, boss = M.alad.raamatukelder.boss, bossiga = boss && (!o.K || M.kehtib({ yl: 'liiv', etapp: 'revident' }, o.K) || !!l.peatykk12_labi);
  uks(E, 18, 19, 24, 24, 'krypt'); seinad(E, 2); E.varvi(mx, my + 1, 13, 10, 'paas', { kare: .12, teel: 1 });
  // Eeskelder: trepp üles, riiulid kahel pool käiku
  trepp(E, 'kirjakoda', 7.4, A1.y1 - 1.2, 1, .2, -1, { v: [.95, .78, .50] }); E.algus = { x: E.kohad.kirjakoda.x, y: E.kohad.kirjakoda.y }; rada(E, 7.6, 27, 9.5, 21.5, 1.8); rada(E, 9.5, 21.5, 24, 21.5, 2.2); E.koht('riiulid', 12, 21, 5); for (let t = 5.4; t < 13; t += 1.75) seinal(E, A1, 'n', 'riiul', t); for (let t = 1.4; t < 11; t += 1.75) seinal(E, A1, 'l', 'riiul', t); for (const x of [12.4, 14.2, 16]) { E.asi('riiul', x, 25.8, { s: 'x', tapne: 1 }); E.asi('riiul', x, 17.4, { s: 'x', tapne: 1 }); } E.kirst(16.4, 28.4); S().teekivi(E, 15, 15.6, 0); E.valgus(10, 21, { r: 6, v: [1, .74, .42], h: 1.6, vir: .08 });
  // Saal: riiulid laeni, sambad nurkades, keskpaik vaba
  for (let t = 1.2; t < 31.4; t += 1.7) if (t < 11 || t > 21) seinal(E, L, 'n', 'riiul', t); for (let t = 1.2; t < 29; t += 1.7) if (t < 11.6 || t > 19.6) seinal(E, L, 'l', 'riiul', t); for (const [x, y] of [[28.6, 10.6], [51.4, 10.6], [28.6, 31], [51.4, 31]]) { E.asi('sambad', x, y, { sirge: 1, tapne: 1 }); E.valgus(x + .8, y - .8, { r: 5.4, v: [1, .72, .38], h: 1.6, vir: .1 }); }
  E.asi('suurraamat', mx, K.y1 - 4.6, { tapne: 1, jouga: 1, teel: 1 }); E.koht('raamat', mx, K.y1 - 6.6, 4); E.asi('kyynlajalg', mx - 4.4, K.y1 - 3.4, { otsi: 0 }); E.asi('kyynlajalg', mx + 4.4, K.y1 - 3.4, { otsi: 0 }); E.valgus(mx, K.y1 - 5, { r: 7.5, v: [1, .80, .50], h: 2, vir: .06 });
  for (const [x, y, v] of [[26, 34.4, 1], [27.4, 34.8, 2], [54.4, 34.2, 1], [53, 34.9, 1], [54.6, 8, 2], [26, 8, 1]]) E.asi('raamatuvirn', x, y, { v, m: rnd.v(1.05, 1.35), tapne: 1 }); for (const [x, y, v] of [[33, 25, 1], [46.6, 24, 2], [35, 14, 3], [45, 12.6, 1], [40, 26.4, 2]]) E.asi('kirjarida', x, y, { v, teel: 1, jouga: 1, tapne: 1, m: 1.2 });
  rada(E, 24, 21.5, mx, my, 2.4); rada(E, mx, my, mx, K.y1 - 6.6, 2.4); kylva(E, 18, 2, (x, y) => H(x - mx, y - my) > 9 || x < K.x0, (x, y) => E.asi('paberid', x, y, { v: rnd.t(1, 3), m: rnd.v(.75, 1.05), peegel: rnd() < .5 }));
  E.kohad.lopp = E.kohad.boss = { x: mx, y: my, r: 6 }; E.kohad.saladus = { x: 54, y: 32, r: 3 }; E.kambakoht(13, 20, { liik: 'tindiplekk', kaal: 2, r: 2.6 }); if (!bossiga) E.kambakoht(mx, my, { liik: 'kirjutaja', kaal: 2 });
  return valmis(E.lopeta({ kambad: { arv: [1, 2], vahe: 6, eliite: [0, 0] }, seinaH: 3, boss: () => { if (bossiga) E.olend(boss, mx, my + 4, { boss: 1, suund: 7, grupp: 900 }); }, rahu: K }));
};

/* ===================================================================== Kellata küla: rada kõrtsi ===================================================================== */
/* Rada on olemas juba 11. peatükis: peatükk lõpeb siinsamas külas ja küla ei laadita siis uuesti. Lukku vaadatakse vajutuse hetkel (mang.js eiLahku). */
M.kortsirada = (E, o) => { const lahti = M.nahtav(o && o.K, 'eikorts'), P = E.rada([[70, 33], [75, 26], [79, 20], [82, 17]], { laius: 1.6, lahti: 6, pind: 'tee', serv: 'muda', looge: .5 }); M._v.varav(E, 'eikorts', P, 0, 4, lahti ? { kus: 5 } : { kus: 5, silt: 'Tavern track', lukus: 'The tavern is up there. Everyone says nobody goes to it.' }); E.asi('silt', 73.4, 30.6); };

{ const seo0 = M.seo; M.seo = () => { if (seo0) seo0(); const T = R.yl && R.yl.TEED; if (T) for (const a in M.TEED6) T[a] = Object.assign({}, M.TEED6[a], T[a]); }; }
if (M.seo) M.seo();
if (R.lugu && R.lugu.peatykk12) R.lugu.peatykk12();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

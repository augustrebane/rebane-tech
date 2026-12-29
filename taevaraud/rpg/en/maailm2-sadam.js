/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm2-sadam.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, Õhtu sadam ja ülesõit (käsitsi ehitatud alad).
   Paariline on maailm-kyla.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Sadam on kõigil sama (nagu Koidu küla): ainult puud ja rohi tulevad seemnest, mis on samuti alati üks. Ekraanil: all vasakul meri ja kai, keskel väljak, üleval paremal
   suur paepank, mille varjus kogu küla seisab. Kai ots ulatub varjust välja, teine valge koht on panga lõhes, kust tee läheb Kadakaväljale. */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {}, X = M.EHITA = M.EHITA || {};

/* ===================================================================== Õhtu sadam ===================================================================== */
X.sadam = (rnd0, o) => {
  const S = M.S, V2 = M._v2, rnd = R.juhus('ohtu sadam'), W = 78, H = 74, VALGE = 12.5, PANK = 57, LOHE = [50, 56], E = V2.alusta('sadam', W, H, rnd, o, 'valgerohi', [['kulu', .08, .60, 2], ['paas', .11, .64, 5]]); let T, q;
  // meri all vasakul; paremal läheb kallas kiviseks neemeks
  const c = x => 16.3 + .9 * Math.sin(x * .19 + .5) - Math.max(0, x - 44) * .42 + Math.max(0, 9 - x) * .25, meri = E.P('meri'), klibu = E.P('klibu'); E.kallas = klibu;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = y + .5 - c(x) + (E.myra(x, y, .3, 1) - .5) * 1.3; if (d < 0) { E.vesi[i] = 1; E.pind[i] = meri; } else if (d < 3.6 + (E.myra(x, y, .16, 6) - .5) * 3.4) { E.pind[i] = klibu; if (x > 8 && x < 56) E.lahti[i] = 1; } }
  // väljak, õued ja tee läbi panga lõhe
  E.lagend(33, 26, 14, 9.5, { kare: .1 }); E.lagend(20, 29, 10, 8.5, { kare: .12 }); E.lagend(47, 24, 10, 7.5, { kare: .12 }); E.lagend(50, 41, 9, 9, { kare: .12 }); E.lagend(33, 40, 11, 7, { kare: .1 }); E.lagend(14, 40, 8, 7, { kare: .14 }); E.lagend(62, 36, 7, 7, { kare: .14 });
  const TE = { laius: 2.6, lahti: 7, pind: 'tee', serv: 'klibu', looge: .4, kare: 1.3 }, RA = { laius: 1.4, lahti: 5, pind: 'tee', serv: null, looge: .4, kare: 1 };
  V2.sein(E, 0, PANK, W, PANK + 3, 'paesein'); for (let x = 0; x < W;) { const n = rnd.t(4, 7), a = rnd(); if (a < .34) V2.sein(E, x, PANK - 1, Math.min(W, x + n), PANK, 'paesein'); else if (a > .74 && (x + n < LOHE[0] - 1 || x > LOHE[1] + 1)) E.kast(x, PANK, x + n, PANK + 1, i => { E.sein[i] = E.tokk[i] = 0; }); x += n; }      // pank ei ole müür: astangud käivad sisse ja välja
  V2.ava(E, LOHE[0], PANK - 1, LOHE[1], PANK + 3, 'klibu'); for (let x = LOHE[0]; x < LOHE[1]; x++) for (let y = PANK - 1; y < PANK + 3; y++) E.hoitud[E.i(x, y)] = 0;
  const A = E.rada([[30.5, 16], [30.7, 21], [33, 27], [38, 32.4], [45, 38], [50, 45.4], [52.6, 51.6], [53, 58], [54, 65], [56, 74]], Object.assign({ pea: 1 }, TE));
  E.rada([[33, 27], [28, 27.4], [22, 27.6]], RA); E.rada([[33, 27], [40, 24], [46, 23]], RA); E.rada([[34, 28], [34, 34]], RA); E.rada([[22, 27.6], [16.2, 28.8], [14.4, 32.6], [13, 37]], RA); E.rada([[45, 38], [54, 36], [60, 34]], RA);
  E.varvi(33.4, 26.6, 8.6, 6, 'munakivi', { kare: .16 }); E.varvi(34, 32.6, 5.6, 2.4, 'munakivi', { kare: .16 }); E.varvi(46.6, 23.2, 4.4, 2, 'tee', { kare: .2 });
  // Tee Kadakaväljale: väljapääs on lõhe taga, juba valges
  { const z = A.slice().reverse(), a = z[17], b = z[30], v = E.valja('kadakavali', a[0], a[1], { r: 2.2, teel: 1 }); v.tulek = { x: b[0], y: b[1] }; E.kohad.kadakavali = { x: b[0], y: b[1], r: 2 }; for (const p of z.slice(0, 18)) for (let u = -2; u <= 2; u++) for (let w = -2; w <= 2; w++) { const i = E.i(p[0] + u, p[1] + w); if (i >= 0 && !E.sein[i]) E.tee[i] = 1; } }
  // Kai: tekk ulatub varjust välja, otsas on ruumi järjekorra jaoks. Paat on valges kai kõrval, maabumislauast läheb tee koju
  E.laudtee([[30, 18], [30, 4]], { enne: 'y', lai: 4, nimi: 'kai' }); E.laudtee([[28, 4], [34, 4]], { enne: 'x', lai: 3, nimi: 'kai' }); { const p = E.P('laudtee'); E.kast(32, 8, 34, 10, i => { E.lahti[i] = E.tee[i] = 1; E.vesi[i] = 0; E.pind[i] = p; }); }
  if (o.K && o.K.edu && o.K.edu.lipud && o.K.edu.lipud.peatykk6_labi) E.asi('reinuvari', REINU_VARI.x, REINU_VARI.y, { tapne: 1, teel: 1, jouga: 1, peal: 1, tunnus: 'reinu_vari' });      // siit saab varjuga rääkida (kõrvallugu varjukaup)
  E.asi('pulmapaat', 35, 8.6, { vette: 1, peegel: 1, tapne: 1, jouga: 1 }); { const v = E.valja('kyla', 33.5, 9, { r: .95 }); v.tulek = { x: 30.2, y: 10.2 }; E.kohad.kyla = { x: 30.2, y: 10.2, r: 2 }; } E.koht('kai', 30.6, 8.4, 4); E.koht('paat', 32.4, 9, 2.6);
  for (const [x, y] of [[27.6, 7.4], [27.6, 12.4], [27.6, 16.6], [32.5, 6.6], [32.5, 11.6], [32.5, 15.6], [26.6, 2.6], [35.4, 2.6]]) E.asi('kaipost', x, y, { vette: 1, tapne: 1 }); E.asi('jarjekorratahvel', 28.75, 6.2, { s: 'x', teel: 1, tapne: 1, jouga: 1, tunnus: 'jarjekord' }); E.asi('korv', 34.4, 4.4, { teel: 1 }); E.asi('tynn', 31.6, 14.6, { teel: 1, tapne: 1 });
  // Kai suu: Rein vasakul oma kraami ja sildiga, Hilja veimekirst paremal
  T = E.raam(25, 21, 0); T.asi('silt', -2.6, -1.4); T.kraam(-2.4, 1.4, ['kast', 'tynn', 'kotid'], 1.2); T.asi('kast', 1.6, 1.4); T.asi('tynn', .6, 2.2); E.kohad.reinu_kraam = { x: 25, y: 20, r: 3 };
  T = E.raam(37, 21, 0); T.koht('kirst', -1, -1.4, 3.2); T.asi('kirst_suur', 0, .6, { olek: 'lahti', otsi: 0, sirge: 1 }); T.asi('korv', 1.4, .2); T.asi('korv', 1.8, 1.2); T.asi('pink', -.4, 2.2); T.asi('linad', 3.4, 2.4, { s: 'y', otsi: 0 });
  // Proua kõrts: laud ja pingid on ukse ees, puuriit, mis ei lähe väiksemaks
  // Sisse saab minna: uksest paremal lett, selle taga proua Charlotte ja vaadid, vasakul kolle ja pikk laud; akna ees on lina ja lina ees kapp
  T = E.raam(33, 39, 0); { const M1 = E.maja('korts', 33.5, 39, { kate: 'korts', sees: ['paetuba_taga', 'paetuba_ees'], v: 1, X: 3.5, Y: 2, uks: 1 }), J = { jouga: 1, labi: 1 }; M1.kinni(-3.5, 1, -.5, 2); M1.asi('koldeahi', -1.12, 1.5, J); M1.asi('lett', 1.95, .46); M1.asi('vaadid', 2.55, 1.5); M1.asi('laud', -2.2, -.86); M1.asi('pink', -2.2, -.16, J); M1.asi('pink', -2.2, -1.62, J); M1.laual('kyynal', -2.55, -.86, .80, { v: 2 }); M1.asi('vaip', 1.7, -.95, { v: 1, s: 'x' }); }
  T.koht('korts', .6, -4.8, 4); T.asi('puuriit', 5.5, -.7, { peegel: 1, tapne: 1 }); T.asi('puuriit', 5.5, 2.3, { peegel: 1, tapne: 1 }); T.asi('laud', -5.6, -3.4); T.asi('pink', -5.6, -2.4); T.asi('pink', -5.6, -4.6); T.asi('tynn', 4.8, -3.2); T.asi('korv', -3.6, -3.4);
  q = T.kasutatav('kirst_suur', 4.4, -5, { id: 'aidakast', tegu: 'kasuta', silt: 'Stash', olek: 'kinni', otsi: 0 }); if (q) { q.andmed = { ava: 'aidakast' }; E.kohad.aidakast = { x: q.x - .4, y: q.y - 1.2, r: 1.5 }; }
  // Oti sepikoda: ümber pööratud laev sammastel, alasi laeva ees pimedas
  T = E.raam(47, 27, 0); T.asi('laevasepp', 0, .5, { otsi: 0, tapne: 1 }); T.koht('sepikoda', -.6, -3.8, 4); T.asi('alasi', 1.6, -3); T.asi('tynn', 4.4, -1.6); T.kraam(4.8, 1, ['kast', 'tynn'], 1); T.asi('ankur', -4.6, -.8); T.asi('ankur', -5.2, 1.4, { m: .8 }); T.asi('ratas', 3.6, -2.6); T.valgus(-.4, -1.6, { r: 5.4, v: [1, .48, .16], h: 1, vir: .3 });
  // Ingeli maja: vasakul kolle ja rohulaud, paremal linade taga Truuta voodi akna all (aken on linaga kinni), voodi ees põrandal kriidijoon
  T = E.raam(20, 32, 0); { const M1 = E.maja('ravimaja', 21.5, 32, { kate: 'ravimaja', sees: ['paetuba_taga', 'paetuba_ees'], v: 2, X: 3.5, Y: 2, uks: 1, teel: 1 }), J = { jouga: 1, labi: 1 }; M1.asi('koldeahi', -2.45, 1.5); M1.asi('laud', -2.3, -.95); M1.asi('pink', -2.3, -1.66, J); M1.laual('kyynal', -2.0, -.95, .80, { v: 2 }); M1.asi('linad', .22, .74, { s: 'y' }); M1.kinni(.5, 1, 1.5, 2); M1.kinni(2.5, 1, 3.5, 2); M1.asi('vaip', 2.05, .30, { v: 2, s: 'x' }); M1.asi('kriidijoon', 2.0, -.42); M1.asi('kyynal', 3.2, .35, { v: 1 }); }
  T.koht('ravi', 3.6, -4, 4); T.asi('kuivatus', -5, -1.4); T.asi('tynn', -3.9, -2.4); T.asi('puuriit', -5.0, 2.2);
  // Kaev väljaku servas ja teekivi
  T = E.raam(41, 28, 0); T.asi('kaev', 0, 0, { otsi: 0 }); T.asi('korv', 1.6, -.6); T.asi('pink', -.2, -2.2); S.teekivi(E, 25, 25, 0);
  // Teised majad: aknad linaga kinni, nööridel veel linu
  E.asi('paemaja', 12, 41, { v: 2, tapne: 1 }); E.asi('paemaja', 22, 46, { v: 1, tapne: 1 }); E.asi('paemaja', 63, 39, { v: 2, tapne: 1 }); E.asi('paemaja', 42.6, 45.6, { v: 1, tapne: 1 }); for (const [x, y, s] of [[17.4, 38, 'x'], [28, 45.6, 'x'], [58.4, 34.6, 'x'], [66.6, 33.6, 'y'], [8.4, 34.6, 'y'], [38.4, 47.4, 'y']]) E.proovi('linad', x, y, { s }, 1, 6);
  E.asi('puuriit', 15.6, 43.6); E.asi('puuriit', 47.6, 43.6, { peegel: 1 }); E.asi('laud', 61, 35.4); E.asi('pink', 61, 34.4); E.kraam(65.6, 36, ['tynn', 'korv'], 1); E.kraam(9.6, 38, ['tynn', 'kast'], 1.1); E.kraam(26, 43, ['kotid', 'korv'], 1);
  // Kalurite kallas: paadid on kummuli, võrgud kuivad juba neljandat aastat
  E.asi('paat', 17.5, 19.6, {}); E.asi('paat', 12.6, 21.4, {}); E.asi('paat', 43.5, 15.8, { peegel: 1 }); for (const [x, y] of [[20.4, 21.6], [14.4, 24.6], [48.4, 16.6]]) E.asi('vorgud', x, y, {}); E.asi('kuivatus', 10.6, 27.4); E.asi('puunott', 39.8, 17.4); E.asi('ankur', 22.4, 18.8); E.asi('ankur', 46.4, 13.4);
  for (let z = 0; z < 16; z++) { const x = rnd.v(2, 74); if (x > 24 && x < 38) continue; E.asi('rannakivi', x, c(x) - rnd.v(.6, 6), { vette: 1, m: rnd.v(.6, 1.1) }); } for (let z = 0; z < 26; z++) { const x = rnd.v(2, 72); if ((x < 24 || x > 39) && E.myra(x, 3, .2, 17) > .5) E.asi('korkjad', x, c(x) - rnd.v(.1, 1.4), { vette: 1 }); }
  // Varju serv panga lõhes: tee läheb valgesse, mõlemal pool viimased paevirnad
  E.koht('serv', 55, 50.6, 4); for (const [x, y] of [[49.4, 52.6], [57.6, 52.4]]) E.asi('paevirn', x, y, {}); E.asi('silt', 56.6, 48.4); E.asi('rahn', 47.6, 54.4, { m: .9 }); E.asi('rahn', 59.4, 54.6, { m: 1.05 });
  for (let z = 0; z < 34; z++) { const x = rnd.v(2, W - 2), y = PANK - 1.6 - rnd() * rnd() * 5; if (x > 48 && x < 60) continue; E.asi(rnd() < .22 ? 'rahn' : rnd() < .4 ? 'paevirn' : 'kivi', x, y, { metsa: 1, m: rnd.v(.7, 1.15) }); }      // rusu panga all
  for (let z = 0; z < 12; z++) E.asi('paeplaat', rnd.v(10, 68), rnd.v(20, 54), { m: rnd.v(.8, 1.1) });
  // Koju jõudmise koht: väljaku keskel, aidakast ja kõik teenused silma all
  E.kohad.koju = { x: 34, y: 30.4, r: 2 };
  // rahvas. Köiemees jääb kail seistes magama; Uku seisab täpselt varju serval ega astu üle
  const npc = (id, x, y, suund, v) => { const b = E.i(x, y); E.npc.push(Object.assign({ id, x, y, suund }, v)); E.omanik[b] = E.omanik[b] || -1; };
  npc('koiemees', 28.45, 9.4, 7, { kunst: 'unetu' }); npc('uku', 28.5, 12.75, 7); npc('rein', 24.6, 19.6, 7); npc('hilja', 35.4, 20.2, 6); npc('charlotte', 34.45, 40.32, 7); npc('kreet', 32.6, 35.3, 7); npc('ott', 46, 23.6, 7); npc('ingel', 20.45, 32.45, 7); npc('truuta', 23.55, 33.28, 7); V2.tegelane(E, 'jupp', 20.4, 26.4, 7); V2.tegelane(E, 'jaagup', 31.6, 12.9, 7, { kunst: 'unetu' });      // Jupp Ingeli maja ees, lävest eemal, et teised uksest läbi pääseksid
  // Peielaud (7. peatükk): kuni proua Charlotte'iga on rääkimata, seisavad kõik, kelle uksele koputati, tema kõrtsis laua ümber
  if (M.kehtib({ yl: 'muld', etapp: 'peied' }, o.K)) for (const [id, x, y, s] of [['kreet', 30.6, 39.3, 6], ['ott', 31.5, 39.35, 6], ['ingel', 32.4, 39.3, 6], ['hilja', 32.95, 38.1, 4], ['uku', 31.8, 37.42, 2]]) { const n = E.npc.find(q => q.id === id); if (n) { n.x = x; n.y = y; n.suund = s; } }
  // järjekord kai otsas: seisjad, kellega juttu ei ole
  for (const [k, x, y, s] of [[1, 28.4, 3.6, 7], [2, 29.6, 3.4, 7], [3, 33.4, 3.6, 6]]) npc('ootaja' + k, x, y, s, { nimi: 'Someone waiting', kunst: 'unetu', vait: 1 });
  { const T0 = (R.lugu && R.lugu.tegelased) || {}; for (const z of E.npc) { const kui = T0[z.id] && T0[z.id].kui; if (kui && !z.kui) { z.kui = kui; if (!M.kehtib(kui, o.K)) z.peidus = 1; } } }
  E.algus = { x: 30.2, y: 10.2 }; E.kohad.algus = { x: 30.2, y: 10.2, r: 3 }; E.kohad.lopp = { x: 53, y: 50, r: 3 }; E.kohad.saladus = { x: 14, y: 45, r: 3 }; for (const z of E.npc) if (!z.vait) E.kohad['npc_' + z.id] = { x: z.x, y: z.y, r: 2 };
  // piirid: kivine kallas, panga all kadakad, panga peal loopealne
  const vee = (x, y) => y < c(x) + 5; E.aar({ vaba: (x, y) => !vee(x, y), korge: [[1, 'rannakivi', .9, 1.3]], kesk: [[2, 'kadakas', .8, 1.1], [1, 'rannakivi', .8, 1.2]], madal: [[2, 'rannakivi', .6, 1], [1, 'kadakas', .5, .8], [1, 'kivi', .8, 1.2]], alus: [[1, 'rohi', .8, 1.2]], pind: 'klibu' });
  const jalam = (x, y) => !vee(x, y) && y > 42; V2.aar(E, { vaba: (x, y) => vee(x, y) || jalam(x, y) });      // panga ees ja peal ei kasva midagi kõrget: müür peab igalt poolt näha olema ja lõhest langev valgus jääb terveks
  E.aar({ vaba: (x, y) => !jalam(x, y), tihedus: .7, korge: [[3, 'kadakas', .7, 1], [2, 'rahn', .7, 1], [1.4, 'paevirn', .9, 1.1]], kesk: [[3, 'kadakas', .6, .95], [1.4, 'rahn', .6, .9]], madal: [[3, 'kivi', .7, 1.3], [2, 'kadakas', .45, .7]], alus: [[4, 'rohi', .8, 1.2], [1, 'kivi', .5, .8]], pind: 'klibu' }); M._v.rohi(E, 60); for (const n of E.npc) { const b = E.i(n.x, n.y); if (E.omanik[b] === -1) E.omanik[b] = 0; }
  for (const b of E.obj) if (['tynn', 'kast', 'kotid', 'korv'].includes(b.p)) { b.tegu = ''; b.tyhi = 1; }      // siin ei lõhuta midagi, nagu külaski
  E.obj = E.obj.filter(b => { if (!b.tyhi) return true; const a = { p: b.p, x: b.x, y: b.y }; for (const v of ['v', 's', 'm', 'peegel']) if (b[v]) a[v] = b[v]; E.asjad.push(a); return false; });
  // panga suur vari: kogu küla kai valge otsani; lõhest tuleb teele valguslaik
  V2.vari(E, (x, y) => y > VALGE && y < PANK + 1.5 && !V2.laigus(x, y, LOHE[0], LOHE[1], PANK + .2, 7) && !(x > LOHE[0] && x < LOHE[1] && y > PANK - .2));
  const ala = V2.valmis(E, E.lopeta({ kambad: 0, seinaH: 5.2 })); if (o.K && o.K.edu && o.K.edu.lipud && o.K.edu.lipud.peatykk6_labi && !o.K.edu.lipud.varjukaup_labi) ala.varjud = (ala.varjud || []).concat(REINU_VARI); ala.lavastus = jaljed(ala); return ala;
};
/* Loost jääb kaile kaks jälge. Köiemees magab pärast esimest juttu püsti (pakk unetu, animatsioon uni). Pärast 6. peatükki on Reinu vari kai valges otsas ja kaupleb, Rein ise käib ilma (jutt uku_uks).
   Mõlemad ilmuvad ka siis, kui jutt käib samal ajal siinsamas: suurvari[0] on nurk keset merd ja selle muutus ütleb mootorile, et varjukaart tuleb uuesti teha. */
const REINU_VARI = { kunst: 'n_rein', x: 30.2, y: 12.2, suund: -Math.PI / 4, m: 1 };      // kohe varju serva taga: sealt lähevad kõik mööda ja kangelase enda vari jääb temast eemale
const jaljed = ala => S => {
  M._v2.tegelased(S, ala); if (S.samme % 20) return; const L = S.K && S.K.edu && S.K.edu.lipud; if (!L) return;
  if (L.kai_tuttav) { const k = S.olendid.find(q => q.npc === 'koiemees'); if (k && k.anim.n !== 'uni') k.anim.n = 'uni'; }
  const seal = (ala.varjud || []).includes(REINU_VARI), peab = !!L.peatykk6_labi && !L.varjukaup_labi;      // 8. peatükis saavad nad poole peale kokku ja vari läheb tagasi
  if (seal !== peab) { ala.varjud = peab ? (ala.varjud || []).concat(REINU_VARI) : ala.varjud.filter(v => v !== REINU_VARI); ala.suurvari[0] = ala.suurvari[0] ? 0 : 1; }
};

/* ===================================================================== Ülesõit =====================================================================
   Paat seisab maailmas paigal (vöör +y poole, valgusele vastu), mööda ujub kõik muu: nii töötab tavaline võitlus. Ajakava (ala.lavastus) käib simulatsiooni ajast: kui mäng seisab, seisab ka paat.
   0 s öö; 25 s ronivad neli uppunut üle parda; 45 s libiseb päeva serv vöörist üle paadi (ilm.serv), kuue sekundiga on päev ja kangelasest kukub maha vari (ilm.vari); 70 s kai.
   Ütlused ja ajad on loos (R.lugu.ylesoit): { kestus, uppunud, serv, read: [[s, kes, tekst], …], touseb: [kes, tekst] }. */
const TEKK = { x0: 18, y0: 14, x1: 22, y1: 23 }, KESTUS = 70, UPPUNUD = 25, SERV = 45, PAEVAKS = 6, VOOL = 1.6;
/* Kust uppunud tulevad: koht parda ääres, kummale poole hüpe viib ja kus vesi parda taga keeb (x). Kaugema parda taga peab see koht kaugemal olema: parras ise katab sealt meetri jagu vett */
const PARDAD = [[16.6, 21.2, 1, 15.8], [23.4, 18.8, -1, 23.7], [16.6, 17.2, 1, 15.8], [23.4, 21.8, -1, 23.5]];
/* Mis mööda ujub: öösel jää, päeval õunaõied ja pulmast üle parda läinud kraam, lõpus sadama kivid. Asja pakk peab olema see, mis siin niikuinii laetakse (soit, rand, paev, yhis) */
const UJUB = { oo: ['jaatykk', 'jaatykk', 'jaatykk', 'puunott'], paev: ['oielaik', 'korv', 'oielaik', 'oielaik'], rand: ['rannakivi', 'rannakivi', 'korkjad', 'puunott'] };
const variant = (p, n) => (R.ASJAD[p].v > 1 ? 1 + n % R.ASJAD[p].v : undefined);      // olematu variandi asemel joonistaks mootor asenduse
X.ylesoit = (rnd0, o) => {
  const V2 = M._v2, rnd = R.juhus('ylesoit'), W = 40, E = V2.alusta('ylesoit', W, W, rnd, o, 'meri'), D = TEKK, p = E.P('laudtee'), laud = i => { E.vesi[i] = 0; E.lahti[i] = E.hoitud[i] = 1; E.pind[i] = p; };
  E.vesi.fill(1); E.kast(D.x0, D.y0, D.x1, D.y1, laud); E.kast(D.x0 + 1, D.y1, D.x1 - 1, D.y1 + 1, laud);      // kus saab käia: 4 × 9 m ja vööri pool kaks meetrit laiust; paat ise on suurem
  // Paat on kaks pilti: terve paat maapinna kihis (tekk on maapinnaga ühetasa, veepind pool meetrit madalamal) ja vaatajapoolne parras, mis katab seisjate jalgu. Vöör on +y pool, keskkoht (20, 19)
  E.asjad.push({ p: 'soidupaat', x: 20, y: 19, z: -.5 }, { p: 'soidupaat_ees', x: 20, y: 19, z: -.5 }); E.asi('latern', 21.3, 14.4, { tapne: 1, jouga: 1 });
  E.objekt({ id: 'aer', p: 'tyyriaer', v: 1, x: 20, y: 11.3, z: -.5, olek: '', tegu: '', silt: '', vesi: 1 });
  E.algus = { x: 20, y: 18.4 }; E.kohad.algus = { x: 20, y: 18.4, r: 2 }; E.koht('serv', 20, 22, 2.6); E.kohad.lopp = E.kohad.saladus = { x: 20, y: 22, r: 2 };
  // Sõuab Rein; kui kangelane andis mündi ära, on aerude taga Jaen ja Rein istub kaasas
  const jaen = M.kehtib({ on: ['lopp_anna'] }, o.K) && !!(o.K && o.K.edu && o.K.edu.lipud && o.K.edu.lipud.lopp_anna); if (jaen) E.npc.push({ id: 'jaen', x: 20, y: 14.9, suund: 2, vait: 1 }, { id: 'rein', x: 18.7, y: 16.2, suund: 0, vait: 1 }); else E.npc.push({ id: 'rein', x: 20, y: 14.9, suund: 2, vait: 1 });
  for (let k = 0; k < 11; k++) { const vasak = k % 2; E.objekt({ id: 'ujub_' + k, p: UJUB.oo[k % 4], v: variant(UJUB.oo[k % 4], k), x: Math.round((vasak ? rnd.v(7, 15) : rnd.v(25, 33)) * 100) / 100, y: Math.round((3 + k * 3.2 + rnd.v(-.6, .6)) * 100) / 100, olek: '', tegu: '', silt: '', vesi: 1, ujub: 1, peegel: k % 3 ? undefined : 1 }); }
  PARDAD.forEach((q, k) => E.olend('uppunu', 2.5 + k, 2.5, { grupp: 1, meel: 'varitseb', suund: 1 }));      // ootavad kaugel vee all, kuni kell on 25
  const ala = V2.valmis(E, E.lopeta({ kambad: 0 })), I = ala.ilm, P = M.PAEV2; Object.assign(I, { varv: P.varv.slice(), tugevus: P.tugevus, toon: ['oo', 'paev', 0], leitse: 0, vari: 0, serv: { x: 20, y: 31, suund: Math.PI / 2 } });      // öö on servast siinpool: seal päikest ei ole
  ala.lavastus = lavastus(ala, { taust: I.taust.slice(), udu: { v: I.udu.v.slice(), tihedus: I.udu.tihedus } }); return ala;
};
const sega = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k), sile = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };
/* Vesi keeb, sulpsatab ja aer lööb ainult vees (efektid keeb, sulps ja aerujalg): vaht on osa veest, nii et paat katab selle ise. l = kui pikalt vool vahtu ahtri poole veab */
const VEDU = 1.1, valja = k => (k[2] > 0 ? Math.PI : 0);
/* Koos mängides viib edasi võõrustaja; kaaslase seade ainult näitab */
const kylaline = S => !!(S.koos && S.koos.mina !== undefined && S.koos.mina !== 'v');
const lavastus = (ala, OO) => (S, dt) => {
  const L = (R.lugu && R.lugu.ylesoit) || {}, me = S.me, I = ala.ilm, P = M.PAEV2, kestus = L.kestus || KESTUS, tU = L.uppunud || UPPUNUD, tS = L.serv || SERV, t0 = Math.min(kestus, S._soitAlgus || 0), q = S._soit || (S._soit = { t: t0, nr: Math.max(0, (L.read || []).filter(z => z[0] <= t0).length - 1), tulid: 0, touseb: 0, labi: 0, U: S.kurjad.filter(z => z.t === 'uppunu') });
  M._v2.tegelased(S, ala); if (me.surnud && !(S.teine && S.teine())) return;      // langenu ärkab kail: sõit jääb siia
  const t = q.t += dt, utle = (kes, tekst) => { const n = S.olendid.find(z => z.npc === kes); S.teata({ k: 'utlus', oid: n ? n.id : null, kes, nimi: kes === 'jutustaja' ? '' : ((R.lugu && R.lugu.tegelased && R.lugu.tegelased[kes]) || {}).nimi || '', tekst, laad: 'jutt' }); };
  const read = L.read || []; while (q.nr < read.length && t >= read[q.nr][0]) { const z = read[q.nr++]; utle(z[1], z[2]); }
  // ahtriaer käib edasi-tagasi (kaheksa asendit, tõmme 2,4 s) ja paneb laba juures vee vahutama; paat seisab, meri läheb mööda
  { const n = Math.floor(t / .3) % 8, a = S.obj.find(b => b.id === 'aer'); if (a && a.v !== n + 1) { a.v = n + 1; if (n % 4 === 1) S.fx({ k: 'aerujalg', x: 20 + (n === 1 ? .55 : -.55), y: 9.2, r: .5, t: 1.4, l: VEDU }); } }
  const L3 = t > kestus - 14 ? UJUB.rand : t > tS + 1 ? UJUB.paev : UJUB.oo; for (const b of S.obj) if (b.ujub) { b.y -= VOOL * dt; if (b.y < 1) { b.y += 37.5; b.p = L3[(S.samme + b.x * 7 | 0) % L3.length]; b.v = variant(b.p, S.samme); } }
  // uppunud: enne keeb vesi parda taga, siis ronivad nad üle
  PARDAD.forEach((k, nr) => {
    const o = q.U[nr], tuleb = tU + nr * .7, bitt = 1 << nr;
    if (t > tuleb - 1.3 && !(q.tulid & (16 << nr))) { q.tulid |= 16 << nr; S.fx({ k: 'keeb', x: k[3], y: k[1], r: .95, t: 1.9, l: VEDU, suund: valja(k) }); }
    if (t < tuleb || q.tulid & bitt) return; q.tulid |= bitt; if (!o || o.surnud) return; S.fx({ k: 'sulps', x: k[3], y: k[1], r: .85, l: VEDU, suund: valja(k) }); if (o.nukk) return; o.x = k[0]; o.y = k[1]; o.kodu = { x: k[0] + k[2] * 2, y: k[1] }; o.suund = k[2] > 0 ? 0 : Math.PI; o.vx = o.vy = 0; o.tegu = null; o.labip = .3; S.syst(o, { suund: o.suund, kiirus: 3.6, t: .56, z: .8, labi: 1, lend: 1 }); S.arata(o);
  });
  // päeva serv: ootab ees, 45. sekundil libiseb üle vööri, Reinu ja sinu; siis läheb see ahtri taha
  const k = sile((t - tS) / PAEVAKS), y = t < tS ? 31 - t / tS * 6.6 : 24.4 - 30 * Math.pow((t - tS) / 7.5, 1.45); if (I.serv) { I.serv.y = y; if (y < -2) delete I.serv; }
  if (t < tS + PAEVAKS + .5) { I.taust = sega(OO.taust, P.taust, k); I.udu.v = sega(OO.udu.v, P.udu.v, k); I.udu.tihedus = sega(OO.udu.tihedus, P.udu.tihedus, k); I.leitse = k; I.toon = ['oo', 'paev', k]; } else if (I.leitse !== undefined) { delete I.leitse; I.toon = P.toon; }
  if (t >= tS && !I.sadu) I.sadu = P.sadu; if (!I.vari && t >= tS && y < me.y) { I.vari = 1; S.fx({ k: 'laine', x: me.x, y: me.y, r: 3.2, t: .8, varv: '#ffe2a6', valgus: 1 });      // vari kukub maha
  }
  // esimene, kes päevas uuesti tõusis
  if (!q.touseb && I.vari && L.touseb && S.kurjad.some(z => z.langenud && !z.surnud)) { q.touseb = t + .9; } if (q.touseb > 0 && t > q.touseb) { q.touseb = -1; utle(L.touseb[0], L.touseb[1]); }
  if (t >= kestus && t > q.labi && !me.surnud) { q.labi = t + 5; if (!kylaline(S)) S.teata({ k: 'ala', valja: { ala: 'sadam', koht: 'kai' } }); }
};

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

'use strict';
/* Taevaraud, 9. peatükk „Peotäis lund“ (rpg/MAAILM3.md): sammud, jutud, kirjad, asjad, boss, nimega koletised, koodeks ja ütlused. Tegevus on Loojasaarel detsembris 1711.
   Kuju ja reeglid on failis lugu.js. Tekstid on ainult siin, kavandis neid ei korrata.
   LUKK. Kõik on funktsiooni L.peatykk9() sees ja lisandub tabelitesse alles siis, kui see kutsutakse: alade fail (osa 3) kutsub selle laadimisel. Kuni kutsujat ei ole, lõpeb lugu 8. peatükiga nagu enne.
   (Kui peatükk oleks loendis enne alade valmimist, paneks yl.js selle pärast 8. peatükki ise käima ja mängija jääks seisma.) Teine kutse ei tee midagi.
   KEEL. Viimast sõna („Tule sisse“) ütleb ainult boss.sona. „Ukse taha jäänu“ nime ei tea keegi, sest seda ei küsitud: ükski tekst ei tohi öelda, et see ununes. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.lugu = R.lugu || {};
L.peatykk9 = () => {
if (L.ylesanded.lumi) return false;
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), D = L.dialoogid, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };
const PEA9 = L.PEA[9] = 72000, KORV9 = L.KORV[9] = 23000, C = L.koodeks;

/* ---------- Tiitelkaart ---------- */
L.peatykid.push({ nr: 9, yl: 'lumi', nimi: 'Peotäis lund',
  tekst: 'Loojasaarel sajab lund. Vanad inimesed vaatavad seda toast. Lumi katab kõik kinni, ütlevad nad, ja see ei kõla nagu kaebus.',
  kokkuvote: 'Kuusteist sai sisse ja seda arvu mäletati. Seitsmeteistkümnendat ei unustanud keegi. Teda lihtsalt ei loetud kokku.' });

/* ---------- Ülesanded ---------- */
lisa('ylesanded', {
  lumi: { nimi: 'Peotäis lund', peatykk: 9, pea: 1, etapid: [
    { id: 'viiu', tekst: 'Räägi Viiuga. Lumes on jäljed.', siht: { k: 'raagi', npc: 'viiu' } },
    { id: 'rada', tekst: 'Mine jälgede järel randa.', siht: { k: 'joua', ala: 'lumerand' } },
    { id: 'kepp', tekst: 'Vaata, mis on jää serva püsti jäetud.', siht: { k: 'loe', kiri: 'jaakepp' } },
    { id: 'raamat', tekst: 'Küsi õpetaja Holstilt kolme talve taguse külma kohta.', siht: { k: 'raagi', npc: 'holst' } },
    { id: 'talu', tekst: 'Leia Lumistes taludes uks, mida keegi seestpoolt kinni hoiab.', lyhi: 'Leia Lumistes taludes kinni hoitud uks.', siht: { k: 'kasuta', obj: 'uks_kinni' } },
    { id: 'kirst', tekst: 'Otsi Kinnikülmunud soost laevarahva kirst ja loe nimekirja.', lyhi: 'Otsi soost laevarahva kirst.', siht: { k: 'loe', kiri: 'laevaraamat' } },
    { id: 'ell', tekst: 'Küsi Ellilt, kes jäi üle.', siht: { k: 'raagi', npc: 'ell' } },
    { id: 'uksed', tekst: 'Palu külas kolm ust lahti teha ja pane lävele latern.', siht: { k: 'leia', asi: 'lahtine_uks', n: 3 } },
    { id: 'laev', tekst: 'Mine üle jää laevani.', siht: { k: 'joua', ala: 'jaalaev' } },
    { id: 'ukseta', tekst: 'Pea laeva juures vastu. Kui ta enam ei löö, juhi ta oma jälgedega lahtise ukseni.', lyhi: 'Juhi Ukse taha jäänu lahtise ukseni.', siht: { k: 'tapa', t: 'ukseta', n: 1 } },
    { id: 'tagasi', tekst: 'Räägi Elliga.', siht: { k: 'raagi', npc: 'ell' } } ],
    tasu: { xp: PEA9, taaler: 7000, ese: 'u:ellisall' } },
  unerada: { nimi: 'Varas, kes midagi ei võta', peatykk: 9, andja: 'rein', etapid: [
    { id: 'rada', tekst: 'Vaata paadisillal, kuhu Reinu varjualuse jäljed viivad.', lyhi: 'Vaata paadisillal jälgi.', siht: { k: 'kasuta', obj: 'reinu_rada' } },
    { id: 'rein', tekst: 'Räägi Reinuga.', siht: { k: 'raagi', npc: 'rein' } } ],
    tasu: { xp: KORV9, taaler: 2500 } },
  lumeema: { nimi: 'Lumest naine', peatykk: 9, andja: 'miina', etapid: [
    { id: 'noop', tekst: 'Küsi Ellilt teist nööpi.', siht: { k: 'raagi', npc: 'ell' } },
    { id: 'miina', tekst: 'Vii nööp Miinale.', siht: { k: 'raagi', npc: 'miina' } } ],
    tasu: { xp: KORV9, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Nime ei saa hüüda: seda ei ole keegi küsinud. Viimase sõna ütleb kangelane ise, kui kolm ust on lahti ---------- */
lisa('bossid', {
  ukseta: { nimi: 'Ukse taha jäänu', ala: 'jaalaev', kutsutakse: 'Ukse taha jäänu', toeline: null, vihjed: [], kordus: 'peatykk9_labi',
    tekstEnne: '„Ma ootan. Öeldi, et kohe tuleb keegi.“',
    tekstHyyd: 'Ta ei vaata ümber. Ta ei tea, et see käib tema kohta.',
    tekstParast: 'Ta jääb künnisele seisma ja kopsib saabastelt lume maha, enne kui sisse astub. Jäljed lähevad uksest sisse. Välja ei tule neid ühtegi.',
    opetus: { kes: 'mina', tekst: 'Ta käib minu jälgedes. Seisan lahtise ukse alla.' },
    sona: { kes: 'mina', kui: { on: ['uks_ell_lahti', 'uks_laas_lahti', 'uks_holst_lahti'] }, tekst: '„Tule sisse,“ ütled sa.' },
    jargud: [
      { nimi: 'Rada', tekst: '„Siit on just käidud. Kas sina oled see keegi?“' },
      { nimi: 'Tuisk', tekst: '„Varsti ei ole näha, et ma siin käisin. Nii on kõigil kergem.“' },
      { nimi: 'Vana rada', tekst: '„Ma lähen veel ühe ukse juurde. Ainult ühe.“' } ],
    voitluses: ['„Ära minu pärast tuld üles tee.“', '„Ma ei koputanud. Te olite juba magama läinud.“', '„Jää kannab. Ma proovisin järele.“', '„Kuusteist sai sisse. See on ilus arv.“'],
    tekstEnne2: '„Uks on lahti. Ma vaatan ainult, kas jää kannab.“',
    voitluses2: ['„Käi minu järel. Siin on õhuke koht.“', '„Supp jääb sooja. Seda ei ole mulle enne öeldud.“', '„Ma tulen kohe. Seekord tean ma, kuhu.“'],
    tekstParast2: 'Ta lööb kepiga kolm korda vastu jääd, noogutab ja läheb sisse.' }
});
lisa('nimegaKoletised', {
  viimanereis: { nimi: 'Kolmekordne', t: 'kannulkaija', ala: 'lumerand', koht: 'vrakk', lause: 'Lumes on kolm rada kõrvuti. Kõik kolm on sama inimese omad.', tekst: 'Ta läks paadi juurde, unustas mõla koju ja läks tagasi. Siis unustas ta, kumba teed ta parajasti käis. Lumi jättis alles kõik kolm.' },
  ukselukk: { nimi: 'Talu ukselukk', t: 'harmatanu', ala: 'lumetalud', koht: 'rehi', lause: 'Mees seisab, selg vastu ust. Hall on ta ukse külge õmmelnud.', tekst: 'Ta pani end ise ukse ette, et külm sisse ei saaks. Külm ei saanud. Pere ei saanud ka välja.' }
});

/* ---------- Nimega esemete lood (esemed: loot3.js). 1. osa saab leides, 2. ja 3. osa avab tegu ---------- */
lisa('esemed', {
  uksepuu: ['Tammepuust riiv. Õhtul pandi see ukse ette ja hommikul võeti ära.',
    'Suure külma ajal seda hommikul ära ei võetud. Keegi koputas ja peremees ütles, et see on tuul.',
    'Tuul ei koputa kolm korda. Peremees teadis seda ja sidus riivi keti otsa, et seda enam ukse ette panna ei saaks.'],
  rajalopp: ['Kütt luges jälgi nagu teised kirja: algusest lõpuni, ilma et midagi vahele jääks.',
    'Suurel külmal leidis ta raja, mis läks ümber küla ja iga ukse eest läbi. Looma rada see ei olnud.',
    'Ta läks seda mööda lõpuni. Seal ei olnud kedagi. Siis nägi ta, et rada tuleb ka tema selja tagant.'],
  salgukepp: ['Kõige ees käib see, kellel on kepp. Kolm koputust vastu jääd, siis üks samm.',
    'Kuusteist korda ütles ta: siit kannab. Kuusteist korda usuti teda.',
    'Kaldal lõi ta kepi jää serva püsti, et käed oleksid koputamiseks vabad. Sinna see jäi.'],
  ellisall: ['Elli seinal on iga kinda jaoks konks. Ühe konksu otsas rippus sall.',
    'Sall ei olnud märg. Ell ei tahtnud, et keegi konksud üle loeks.',
    'Nüüd on konksu otsas kinnas. Rohkem ei ole seal midagi varjata ja sall käib jälle õues.'] });

/* ---------- Kirjad ja asjad ---------- */
const kiri = (id, nimi, o, read) => { L.kirjad[id] = { nimi, tekst: read.join('\n') }; L.paigutus.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('jaakepp', 'Jääkepp', { ala: 'lumerand', koht: 'paadid', p: 'jaakepp' }, [
  'Pikk kepp, raudnael otsas. Sellega koputatakse jääd enne, kui sinna astutakse.',
  'Varrel on seitseteist sälku. Kuusteist on lõigatud järjest, sama noaga. Iga sälk on üks inimene, kes kaldale jõudis.',
  'Seitsmeteistkümnes on tehtud hiljem ja natuke kõrvale.']);
kiri('laevaraamat', 'Laevarahva nimekiri', { ala: 'lumesoo', koht: 'laudtee', p: 'kirst', silt: 'Laevarahva kirst' }, [
  'KUUSTEIST NIME. IGA NIME TAGA ON MAJA, KUHU TA VÕETI.',
  'VIIMANE RIDA: JA SEE, KES EES KÄIB. MAJA: VIST ELLI JUURES.',
  'TEISE KÄEGA: ELL ARVAB, ET NURMEL.',
  'KOLMANDAGA: NURME VILLEM ARVAB, ET ÕPETAJA JUURES.',
  'KAANE SEES: KEVADEL LÄHEME ÜLE SOO TEISE SADAMASSE. KIRST JÄÄB, JÄÄ EI KANNA ENAM.']);
kiri('vahikorrad', 'Vahikordade tahvel', { ala: 'jaalaev', koht: 'laev', p: 'silt', silt: 'Tahvel laevauksel' }, [
  'ESIMENE ÖÖ JÄÄS. VAHIS: SEE, KES EES KÄIB.',
  'TEINE ÖÖ. VAHIS: SAMA. TEISED ON VÄSINUD.',
  'KOLMAS ÖÖ. VAHIS: SAMA. TA ÜTLES, ET EI OLE ÜLDSE KÜLM.']);
const LAHTI = { yl: 'lumi', etapp: 'uksed' };
L.paigutus.push(
  { ala: 'lumetalud', id: 'uks_kinni', koht: 'teerist', p: 'koduuks', tegu: 'kasuta', silt: 'Kinni hoitud uks', dialoog: 'uks_kinni', kui: { yl: 'lumi', etapp: 'talu' } },
  { ala: 'kyla', id: 'uks_ell', lipp: 'uks_ell_lahti', koht: 'elli_lavi', tapselt: 1, p: 'lavelatern', asi: 'lahtine_uks', tegu: 'kasuta', silt: 'Elli uks', kui: LAHTI, tekst: 'Ell on ukse ise lahti teinud ja kivi ette pannud. „Et ma ümber ei mõtleks,“ ütleb ta.' },
  { ala: 'kyla', id: 'uks_laas', lipp: 'uks_laas_lahti', koht: 'sepa_lavi', tapselt: 1, p: 'lavelatern', asi: 'lahtine_uks', tegu: 'kasuta', silt: 'Sepikoja uks', kui: LAHTI, tekst: '„Külm tuleb sisse,“ ütleb Laas ja kuulatab. „Las tuleb. Raud kannatab.“' },
  { ala: 'kyla', id: 'uks_holst', lipp: 'uks_holst_lahti', koht: 'mardi_lavi', tapselt: 1, p: 'lavelatern', asi: 'lahtine_uks', tegu: 'kasuta', silt: 'Õpetaja uks', kui: LAHTI, tekst: 'Holst nimetab kolm põhjust, miks ust ei saa lahti teha. Neljandat tal ei ole. Ta teeb ukse lahti.' },
  { ala: 'kyla', id: 'reinu_rada', koht: 'sild', p: 'jaljerida', tegu: 'kasuta', silt: 'Jäljed paadisillal', kui: { yl: 'unerada', etapp: 'rada' }, dialoog: 'reinu_rada' }
);

/* ################# Jutud ################# */
d('viiu_jaljed', 'viiu', { kui: { yl: 'lumi', etapp: 'viiu' }, tahtsus: 100 }, [
  ['viiu', 'Lugesin rahva üle. Kaks korda. Keegi ei ole puudu.'],
  ['viiu', 'Aga iga ukse eest läheb üks rada mere poole. Ainult ära, tagasi mitte ühtegi.'],
  ['mina', 'Kes seal käis?'],
  ['viiu', 'Vaata varbaid. Ta seisis näoga ukse poole, tükk aega, lumi on läbi sulanud. Siis läks minema.'],
  ['viiu', 'Koputanud ta ei ole. Seda oleksin ma kuulnud.'] ]);
d('holst_kylm', 'holst', { kui: { yl: 'lumi', etapp: 'raamat' }, tahtsus: 100 }, [
  ['mina', 'Mis on kirjas kolme talve taguse külma kohta?'],
  ['holst', 'Külm oli. Linnud kukkusid lennult alla. Ma mõtlesin, et sellest saab jutluse, aga tint oli jääs.'],
  ['jutustaja', 'Ta otsib lehe üles ja jätab käe selle peale.'],
  ['mina', 'Võta käsi ära.'],
  ['holst', 'Seal on üks sõna. Külm. Siis kaks tühja lehte ja kevad.'] ],
  [{ t: 'Mis neil kahel lehel olema peaks?', viib: 'holst_kylm_2' }]);
d('holst_kylm_2', 'holst', { alam: 1 }, [
  ['holst', 'Laev. Meri oli kinni ja see jäi sinna sisse. Rahvas tuli jala üle jää siia ja igasse majja võeti üks.'],
  ['holst', 'Mina sain kapteni. Ta norskas ladina keeles.'],
  ['mina', 'Mitu neid oli?'],
  ['holst', 'Kõik said koha. Seda mäletan ma väga täpselt. Väga täpselt. Mispärast sa niimoodi vaatad?'],
  ['holst', 'Küsi taludest. Seal võeti ka.'] ]);
d('uks_kinni', 'jutustaja', { kui: { yl: 'lumi', etapp: 'talu' }, tahtsus: 100 }, [
  ['jutustaja', 'Uks ei ole lukus, aga ei liigu. Keegi hoiab seda seestpoolt kahe käega.'],
  ['mina', 'Kas siin võeti laevarahvast sisse?'],
  ['jutustaja', '„Meil juba on üks,“ ütleb hääl ukse taga. „Küsi naabrite käest.“'],
  ['mina', 'Naabrid ütlesid sama.'],
  ['jutustaja', 'Ukse taga jäädakse vait. Siis lastakse lahti. Tuba on tühi, põrandal on lumi. Ukse küljes, seespool, on kümne sõrme jäljed.'] ]);
d('ell_konks', 'ell', { kui: { yl: 'lumi', etapp: 'ell' }, tahtsus: 100 }, [
  ['jutustaja', 'Elli seinal on kinnaste vahel üks konks ilma kindata. Ell on sellele oma salli riputanud.'],
  ['mina', 'Kelle konks see on?'],
  ['ell', 'Ma ei mäleta.'],
  ['ell', 'See oli vale. Ma mäletan küll. Mäletan, kuidas ma otsustasin, et ma sellest ei räägi.'] ],
  [{ t: 'Räägi nüüd.', viib: 'ell_konks_2' }]);
d('ell_konks_2', 'ell', { alam: 1 }, [
  ['ell', 'Seisin platsil ja jagasin nad majadesse. Kuusteist maja, kuusteist inimest. Tema oli jääl kõige ees käinud ja jäi ukse ees viimaseks.'],
  ['ell', 'Ütlesin talle: oota natuke, kohe tuleb keegi. Ja läksin tuppa, sest mul olid käed külmad.'],
  ['mina', 'Kes pidi tulema?'],
  ['ell', 'Keegi. Igaüks arvas, et ta on teise juures. Hommikul olid jäljed veel näha. Lõunaks olid need kinni tuisanud ja ma mäletan, et mul oli hea meel.'] ],
  [{ t: 'Mis ta nimi oli?', viib: 'ell_konks_3' }]);
d('ell_konks_3', 'ell', { alam: 1 }, [
  ['ell', 'Ma ei küsinud.'],
  ['ell', 'Kui nimi ununeb, siis on see kusagil alles ja ma otsin ta üles. Aga küsimata nime ei ole kusagil.'],
  ['ell', 'Hüüda teda ei saa. Ütle talle seda, mida mina oleksin pidanud ütlema. Ainult et seda ei saa öelda, kui uks on kinni.'],
  ['ell', 'Kolm lahtist ust paistavad jää peale ära. Minu oma on neist esimene.'] ]);
d('ell_kinnas', 'ell', { kui: { yl: 'lumi', etapp: 'tagasi' }, tahtsus: 100, tegu: { lipp: 'peatykk9_labi' } }, [
  ['mina', 'Ta astus sisse. Kopsis enne saapad puhtaks.'],
  ['ell', 'Kas sa nime küsisid?'],
  ['mina', 'Küsisin. Ta mõtles kaua. Siis ütles, et on hea, kui küsitakse.'],
  ['jutustaja', 'Ell võtab salli konksu otsast. Sinna läheb üks kinnas, ilma kirjata, ja selle alla rida: „Tuli üle jää. Ootas.“'],
  ['ell', 'Kui lund sajab, jätan ma nüüd ukse praokile. Tuba läheb külmaks. See on minu tuba, las läheb.'],
  ['ell', 'Sall jäi üle. Võta see endale. Lahtise ukse juures tõmbab.'] ]);

/* Kõrvallood */
d('rein_varas', 'rein', { kui: { on: ['lopp2'], saar: 1 }, tahtsus: 42, yks: 1, tegu: { alusta: 'unerada' } }, [
  ['rein', 'Mul käib öösel varas. Igal hommikul on jäljed ukse ees.'],
  ['mina', 'Mis ta viib?'],
  ['rein', 'Mitte midagi! Seitse ööd järjest. Lugesin kauba üle, kõik on alles. Nii solvavat varast ei ole mul veel olnud.'],
  ['rein', 'Jäljed lähevad silla peale. Vaata, kes see on. Kui ta raha tahab, ütle, et mul ei ole.'] ]);
d('reinu_rada', 'jutustaja', { kui: { yl: 'unerada', etapp: 'rada' }, tahtsus: 60 }, [
  ['jutustaja', 'Jäljed algavad Reinu voodi juurest. Need lähevad silla otsa ja lõpevad seal, varbad Hiiumaa poole.'],
  ['jutustaja', 'Lumi on selle koha peal kõvaks tallatud. Siin on seistud igal ööl ja kaua. Siis on mindud tagasi, iga kord sama rada pidi.'],
  ['jutustaja', 'Varas käib villastes sokkides. Vasaku kanna sees on auk.'] ]);
d('rein_varas_lopp', 'rein', { kui: { yl: 'unerada', etapp: 'rein' }, tahtsus: 60 }, [
  ['mina', 'Näita vasakut sokki.'],
  ['jutustaja', 'Rein näitab. Rein vaatab auku. Rein ei ütle tükk aega ühtegi nalja.'],
  ['rein', 'Kas ma läksin jää peale?'],
  ['mina', 'Ei. Silla otsani.'],
  ['rein', 'Hea. Päeval mõtlen ma ka, et jää kannab ja kodu on üle mere. Siis mõtlen, et kes siis siin poodi peab.'],
  ['rein', 'Võta see raha. Varas jättis alles.'] ]);
d('miina_lumi', 'miina', { kui: { on: ['lopp2'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'lumeema' } }, [
  ['jutustaja', 'Miina on kaevu juurde lumest naise teinud. Põll on ees, juuksed on õlgedest. Näos on ainult üks silm.'],
  ['jutustaja', 'Miina teeb peo lahti ja näitab, et rohkem nööpe ei ole. Siis näitab ta Elli poole.'] ]);
d('ell_noop', 'ell', { kui: { yl: 'lumeema', etapp: 'noop' }, tahtsus: 60 }, [
  ['mina', 'Miinal on vaja teist nööpi.'],
  ['ell', 'Sinist?'],
  ['mina', 'Jah. Kust sa tead?'],
  ['ell', 'Ma koon ta emale kinnast. Küsisin, mis värvi silmad olid. Ta näitas taeva peale.'],
  ['jutustaja', 'Ta lõikab nööbi oma kampsuni küljest ära, kõige ülemise.'] ]);
d('miina_lumi_lopp', 'miina', { kui: { yl: 'lumeema', etapp: 'miina' }, tahtsus: 60 }, [
  ['jutustaja', 'Miina surub nööbi lume sisse ja astub kolm sammu tagasi. Vaatab. Astub ligi ja nihutab seda natuke.'],
  ['jutustaja', 'Siis võtab ta kaelast kindapaela. Ühe kinda paneb ta endale kätte ja teise lumest naisele. Pael nende vahel on lühike.'],
  ['jutustaja', 'Taskust annab ta sulle kolm kivi. Need on alt sulanud: kukkusid öösel lume sisse.'] ]);

/* ---------- Ütlused: 9 peatüki ajal, 10 pärast seda ---------- */
{ const T = L.jutudPeatykis = L.jutudPeatykis || {}, U = {
  ell: { 9: ['Lumes lähevad silmad segi. Nii valgel ei näe, kust kinnas algab.', 'Ära sellele sallile silma peale pane. See ripub niisama.'], 10: ['Öösel tuli uksest lund sisse. Pühkisin kokku ja jätsin ukse lahti.', 'Üks kinnas on ilma kirjata. Selle tunnen ma pimedas ka ära.'] },
  laas: { 9: ['Lumega on küla vait. Kuulen, kuidas ahjus tuhk vajub.', 'Kolm talve tagasi läks raud nii külmaks, et ta ei tahtnud käest lahti lasta.'], 10: ['Uks on praokil. Kuulen nüüd ka neid, kes mööda lähevad.'] },
  viiu: { 9: ['Külmunud varbaid ei hõõruta lumega. Kes seda soovitab, sellel on varbad alles.', 'Lumega on haigeid vähem. Libedaga tulevad kõik korraga.'], 10: ['Hommikul oli lumi ukse ees sile. Vaatasin ikka järele.'] },
  holst: { 9: ['Tint jäätus jälle. See on väga hea põhjus.', 'Lumi on ilus. Lumest võib rääkida, kui palju tahes.'], 10: ['Kirjutasin tühjad lehed täis. Seal on, mida ma tegin. Ja mida ma ei teinud. Teine leht sai tihedam.'] },
  rein: { 9: ['Lumi on Hiiumaal parem. Seda on rohkem ja see on tasuta.', 'Talvel müün ma sooja. Tule lähemale, see on ka juba kaup.'], 10: ['Tead, mis on lahtise ukse juures hea? Sisse saab ka see, kes midagi ei osta. Mis selle juures halba on? Sama.'] },
  kylanaine: { 9: ['Ämbris oli hommikul jää. Pesin sellega, mis alla jäi.'], 10: ['Panin leti peale leiva, juhuks kui keegi öösel tuleb. Hommikul oli see alles. Panen täna uuesti.'] }
}; for (const id in U) T[id] = Object.assign(T[id] || {}, U[id]); }

/* ---------- Koodeks ---------- */
const T3 = [1, 25, 75], T2 = [1, 12, 40], o = (id, nimi, tapmisi, a, b, c) => { C.olendid[id] = { nimi, tekst: [a, b, c], tapmisi }; };
o('kannulkaija', 'Kannulkäija', T3,
  'Lumisel õhtul ei vaadatud selja taha. Kui taga oli kaks rada, siis tuli koju minna mööda kolmandat.',
  'Nad ei näe. Nad astuvad sinna, kuhu enne on astutud, sest sealt on keegi eluga läbi saanud. Nii läksid ka laevamehed üle jää.',
  'Ta tuleb alati mööda sinu rada. Põige jälge ei jäta: rada katkeb ja ta jääb nähtavale. Siis löö.');
o('harmatanu', 'Härmatanu', T3,
  'Kes suures külmas püsti magama jäi, seda ei tohtinud raputada. Pidi ootama, kuni ta ise ära sulab.',
  'Hall kasvab ilusasti sinna, kus keegi veel hingab. Härmatanu kasuka all on soe. Sellepärast ei saa ta aru, et ta on surnud.',
  'Seisab, kuni tema ümber käiakse. Iga samm murrab jääd ja kolmas äratab. Hoia eemale või sulata ta tulega, siis on ta nõrgem.');
o('ukseta', 'Ukse taha jäänu', [0, 1, 1],
  'Ta käib ukselt uksele ega koputa. Kes hommikul lävel sulanud kohta näeb, pühib selle ruttu üle.',
  'Ta käis jääl kõige ees, kepiga. Kui tema koht kandis, siis kandis see kõiki. Ukse juures lasi ta teised ette, nagu alati, ja jäi seekord viimaseks.',
  'Ta ei näe sind, ta loeb jälgi. Katkesta rada põikega. Hiljem vii ta tema enda vanale rajale: seal jääb ta seisma. Lõpus seisa lahtise ukse all.');
Object.assign(C.paigad, {
  lumerand: { nimi: 'Hülgerand lumes', tekst: 'Talvel ei saa aru, kus rand lõpeb. Vanasti pandi jää servale kuused, et teel oleks äär. Seekord ei pannud neid keegi.' },
  lumetalud: { nimi: 'Lumised talud', tekst: 'Hanged ulatuvad räästani. Lumi on taludele peale läinud nagu tekk, mille keegi üle tõmbas, et mitte vaadata.' },
  lumesoo: { nimi: 'Kinnikülmunud soo', tekst: 'Üks kord paarikümne aasta jooksul saab soost otse üle. Siis toodi heinad ära ja öeldi, et soo on hea naaber.' },
  jaalaev: { nimi: 'Laev jääs', tekst: 'Kaubalaev tuli soolaga. Jää hoidis teda neli kuud ja lasi kevadel lahti. Siis ei hoidnud teda enam miski.' }
});
Object.assign(C.sundmused, {
  suurkylm: { nimi: 'Suur külm', aeg: 'Jaanuar 1709', alates: 8, kui: { voi: [{ yl: 'lumi', etapp: ['ell', 'uksed', 'laev', 'ukseta', 'tagasi'] }, { on: ['peatykk9_labi'] }] }, tekst: 'Meri külmus kinni. Laevarahvas tuli jala üle jää ja sai öömaja, igaüks eri majas. Järgmisel suvel tuli katk ja sellest külmast ei rääkinud enam keegi. Põhjuseks öeldi katku.' },
  lahtiuks: { nimi: 'Kolm ust tehakse lahti', aeg: 'Detsember 1711', alates: 9, tekst: 'Pärast seda jääb külas iga lumesajuga üks uks praokile. Kelle kord on, seda ei räägita kokku. Mõnel ööl on lahti kõik.' }
});
C.inimesed.ukseta = { nimi: 'See, kes ees käis', lood: [{ alates: 9, tekst: 'Laeva raamatus on tema koha peal amet, mitte nimi. Ta lõikas kepi sisse sälgu iga inimese eest, kes jääst üle jõudis. Enda sälgu tegi ta alles siis, kui oli tükk aega oodanud, et keegi teine selle teeks.' }] };
return true;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

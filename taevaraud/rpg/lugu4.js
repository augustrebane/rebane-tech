'use strict';
/* Taevaraud, 10. peatükk „Peotäis õlgi“ (rpg/MAAILM4.md): sammud, jutud, kirjad, asjad, boss, nimega koletised, koodeks ja ütlused. Tegevus on mandril ja Koidu külas vastlapäeval 1712.
   Kuju ja reeglid on failis lugu.js. Tekstid on ainult siin, kavandis neid ei korrata.
   LUKK. Kõik on funktsiooni L.peatykk10() sees ja lisandub tabelitesse alles siis, kui see kutsutakse: alade fail (osa 3) kutsub selle laadimisel. Kuni kutsujat ei ole, lõpeb lugu 9. peatükiga nagu enne. Teine kutse ei tee midagi.
   ÕLGKUJU on paigutuse kirje väljaga kuju: 1 ja kodu: 'koha nimi': selle koha lapp on tema oma maa. Kui ta seal maha pannakse, saadab simulatsioon sündmuse { k: 'kuju', id } ja see loeb nagu asja kasutamine
   (siht { k: 'leia', asi, n } või { k: 'kasuta', obj }). Omal maal kuju enam õnnetust ei tee ja teda sealt ära ei tõsteta.
   KEEL. Viimase sõna ütleb ainult boss.sona. Ell räägib saarerahva kujust alles siis, kui kangelane on paika näinud; enne seda tohib teda reeta ainult see, et ta teab liiga palju. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.lugu = R.lugu || {};
L.peatykk10 = () => {
if (L.ylesanded.oled) return false;
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), D = L.dialoogid, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };
if (R.reeglid) R.reeglid.MAX_TASE = 60;      // mandril tõuseb kõrgeim tase (omanik 30.12.2026)
const PEA10 = L.PEA[10] = 92000, KORV10 = L.KORV[10] = 28000, C = L.koodeks;

/* ---------- Tiitelkaart ---------- */
L.peatykid.push({ nr: 10, yl: 'oled', nimi: 'Peotäis õlgi',
  tekst: 'Vastlapäeval viiakse halb majast välja. Kuhu see viiakse, seda ei ole kombeks küsida.',
  kokkuvote: 'Õnnetus käis külast külla, kuni ei olnud enam külasid. Nüüd seisab see rehe nurgas, Miina müts peas.' });

/* ---------- Rannaküla rahvas ---------- */
lisa('tegelased', {
  priidik: { nimi: 'Vanem Priidik', amet: 'külavanem', vanus: 58, ala: 'rannakyla', koht: 'rand', teenused: ['aidakast'],
    kirjeldus: 'Vaatab igal tulijal kõigepealt käsi. Alles siis nägu.' },
  kroot: { nimi: 'Õlesiduja Krõõt', amet: 'õlesiduja', vanus: 64, ala: 'rannakyla', koht: 'pood', teenused: ['pood', 'ravi'],
    kirjeldus: 'Seob õlgedest korve, mütse ja katuseid. Varem sidus muud ka.' },
  aadu: { nimi: 'Sepp Aadu', amet: 'sepp', vanus: 31, ala: 'rannakyla', koht: 'sepikoda', teenused: ['sepp'],
    kirjeldus: 'Taob nööpe, kui muud tööd ei ole. Kannab talvel kaht särki.' }
});

/* ---------- Ülesanded ---------- */
lisa('ylesanded', {
  oled: { nimi: 'Peotäis õlgi', peatykk: 10, pea: 1, etapid: [
    { id: 'ell', tekst: 'Räägi Elliga. Ta on jää peal kedagi näinud.', siht: { k: 'raagi', npc: 'ell' } },
    { id: 'jaatee', tekst: 'Vaata, kes seisab keset Jääteed.', siht: { k: 'kasuta', obj: 'jaa_seisja' } },
    { id: 'randa', tekst: 'Mine mandrile ja räägi Rannaküla vanema Priidikuga.', siht: { k: 'raagi', npc: 'priidik' } },
    { id: 'kroot', tekst: 'Küsi Krõõdalt, kuidas kuju kantakse.', siht: { k: 'raagi', npc: 'kroot' } },
    { id: 'roostik', tekst: 'Otsi roostikust Rannaküla kuju, võta ta sülle ja vii Rannaküla maale.', lyhi: 'Vii roostiku kuju Rannaküla maale.', siht: { k: 'leia', asi: 'kuju_roostikust', n: 1 } },
    { id: 'piirid', tekst: 'Vii Piirivainul kaks kuju üle piiri, kumbki oma küla maale.', siht: { k: 'leia', asi: 'kuju_vainult', n: 2 } },
    { id: 'kivi', tekst: 'Loe, mis on suurele piirikivile raiutud.', siht: { k: 'loe', kiri: 'viimisekivi' } },
    { id: 'kuningas', tekst: 'Leia küünist Maakuningas. Pea vastu ja pane tema kuju siis küüni keskele maha.', lyhi: 'Leia küünist Maakuningas.', siht: { k: 'tapa', t: 'maakuningas', n: 1 } },
    { id: 'paik', tekst: 'Mine Jääteele tagasi ja vaata kuju selga.', siht: { k: 'kasuta', obj: 'jaa_paik' } },
    { id: 'koju', tekst: 'Vii kuju üle jää saare poole.', siht: { k: 'leia', asi: 'kuju_jaalt', n: 1 } },
    { id: 'tagasi', tekst: 'Räägi Elliga paigast.', siht: { k: 'raagi', npc: 'ell' } },
    { id: 'rehi', tekst: 'Pane kuju Koidu külas rehe alla.', siht: { k: 'kasuta', obj: 'rehe_nurk' } } ],
    tasu: { xp: PEA10, taaler: 9000, ese: 'relv' } },
  kuub: { nimi: 'Kelle kuub', peatykk: 10, andja: 'aadu', etapid: [
    { id: 'noop', tekst: 'Otsi Piirivainu kujude reast hall kuub, millel on raudnööp.', lyhi: 'Otsi kujude reast raudnööbiga kuub.', siht: { k: 'kasuta', obj: 'hall_kuub' } },
    { id: 'aadu', tekst: 'Räägi sepp Aaduga.', siht: { k: 'raagi', npc: 'aadu' } } ],
    tasu: { xp: KORV10, taaler: 3000 } },
  randkivi: { nimi: 'Rändav kivi', peatykk: 10, andja: 'priidik', etapid: [
    { id: 'jaljed', tekst: 'Vaata Piirivainul väikest piirikivi, mis öösiti liigub.', lyhi: 'Vaata Piirivainul väikest piirikivi.', siht: { k: 'kasuta', obj: 'vaike_kivi' } },
    { id: 'nihutaja', tekst: 'Leia see, kes kivi nihutab.', siht: { k: 'tapa', t: 'kivinihutaja', n: 1 } },
    { id: 'priidik', tekst: 'Räägi Priidikuga.', siht: { k: 'raagi', npc: 'priidik' } } ],
    tasu: { xp: KORV10, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Ta ei ole kuri: igalt poolt on ta ära saadetud, alati viisakalt ja alati õhtul ---------- */
lisa('bossid', {
  maakuningas: { nimi: 'Maakuningas', ala: 'kuningakyyn', kutsutakse: 'Maakuningas', toeline: null, vihjed: [], kordus: 'peatykk10_labi',
    tekstEnne: '„Ma ei jää kauaks. Nii on mulle igal pool öeldud.“',
    tekstHyyd: 'Kübar pöördub sinu poole. Selle all on ainult õled.',
    tekstParast: 'Ta jääb seisma ja hakkab kuubi seljast võtma, ühe teise järel. Hunnik kasvab temast kõrgemaks. Kõige alumise kuue all on peotäis õlgi.',
    opetus: { kes: 'mina', tekst: 'Ta otsib, kuhu jääda. Panen kuju küüni keskele ja ootan tema juures.' },
    sona: { kes: 'mina', tekst: '„Jääb siia,“ ütled sa.' },
    jargud: [
      { nimi: 'Rida', tekst: '„Siin on neli maad. Kelle maale sina mu viid?“' },
      { nimi: 'Riided', tekst: '„See kuub on Luhalt. See on Kõnnult. Enda oma ma ei ole saanudki.“' },
      { nimi: 'Kõik on piir', tekst: '„Naabreid enam ei ole. Kuhu minust nüüd lahti saadakse?“' } ],
    voitluses: ['„Mind saadeti ilusasti. Pillimees tuli väravani kaasa.“', '„Minuga läheb kõik halb ära. Küsi ka, kuhu.“', '„Kuningaks hüüti mind sellepärast, et mul oli igal maal üks öö.“', '„Hommikul ei tule keegi vaatama. Sellest saan ma aru, et olen kohal.“'],
    tekstEnne2: '„Sina jälle. Täna ei kanna mind keegi kuhugi.“',
    voitluses2: ['„Mul on nüüd nurk. Ma hoian seda pühituna.“', '„Eile käis naaber. Tuli tühjade kätega ja istus niisama.“', '„Kuube on mul üle. Võta, kui külm on.“'],
    tekstParast2: 'Ta pühib põhu enda ümbert kokku ja jääb sinna seisma, kus ta enne seisis.' }
});
lisa('nimegaKoletised', {
  seitsekuube: { nimi: 'Seitsme kuue sant', t: 'olesant', ala: 'roostik', koht: 'saar', lause: 'Ta on lai nagu uks, aga samm on kerge. Seljas on seitse kuube, igaüks ise mehe oma.', tekst: 'Seitse korda käis ta kuju ära viimas ja iga kord anti talle teele kaasa vana kuub. Kaheksandal korral ei olnud enam kedagi, kes annaks.' },
  kivinihutaja: { nimi: 'Kivinihutaja', t: 'piirihoidja', ala: 'piirivainu', koht: 'vaike_kivi', lause: 'Ta kannab kivi süles. Kaks sammu ühele poole, siis kaks teisele.', tekst: 'Eluajal nihutas ta piiri igal ööl ühe sammu võrra enda kasuks. Naaber tegi sama. Kivi on kogu aeg umbes õiges kohas olnud.' }
});

/* ---------- Nimega esemete lood (esemed ise tulevad osas 5: loot4.js). 1. osa saab leides, 2. ja 3. osa avab tegu ---------- */
lisa('esemed', {
  piirikivi: ['Raske kivi varre otsas. Ühel küljel on Luha märk ja teisel Kõnnu oma.',
    'Naabrid tõid selle kahekesi välja ja olid sel päeval sõbrad. Rohkem neil ühist tööd ei olnud.',
    'Kumbki raius hiljem oma märgi teise omast natuke sügavamaks. Vastaspoolelt on kivi seetõttu peaaegu läbi.'],
  seitsmeskuub: ['Kuub, mis on tehtud kandmiseks kuue teise peal.',
    'Igal hõlmal on ise nööbid ja ükski ei ole kaotsi läinud. Kes kuue ära andis, see õmbles nööbid enne kinni.',
    'Taskud on kõik tühjad. Üks sant käis need läbi ja otsis mitte raha, vaid nime.'],
  hyybihuige: ['Vibu, mille kaar on pilliroost ja nöör linnusoonest. Tõmmates on kuulda madalat häält.',
    'Rannarahvas arvas, et hüüp huikab vihma ette. Hüüp huikas, et keegi tema kohale ei astuks.',
    'Kes roostikus ära eksis, läks huike poole, sest see kõlas nagu keegi. Lind lendas ära ja huige jäi.'],
  oleparg: ['Õlgedest punutud pärg. Nii kerge, et ta ununeb pähe.',
    'Krõõt punus selle ühe õhtuga. Kuningale, öeldi talle, ja ta oli uhke.',
    'Hommikul nägi ta pärga kuju peas, üle piiri. Uhke oli ta veel mõni aasta.'] });

/* ---------- Kirjad ja asjad ---------- */
const kiri = (id, nimi, o, read) => { L.kirjad[id] = { nimi, tekst: read.join('\n') }; L.paigutus.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('viimisekivi', 'Suur piirikivi', { ala: 'piirivainu', koht: 'suur_kivi', p: 'piirikivi' }, [
  'LUHA KÜLG: VIIDUD KÕNNULE. KAKSKÜMMEND RIDA, IGAL AASTAL ÜKS.',
  'KÕNNU KÜLG: VIIDUD LUHALE. KAKSKÜMMEND RIDA, SAMAD AASTAD.',
  'VIIMANE RIDA LUHA KÜLJEL, 1711: VIIDUD KÕNNULE. KEEGI EI OLNUD KODUS.',
  'KÕNNU KÜLJEL ON 1711 ALUSTATUD JA POOLELI JÄETUD.',
  'ALL, VÄGA VÄIKSELT: MAAKUNINGAS JÄI KÜÜNI. EDASI EI OLNUD KELLELEGI ANDA.']);
kiri('kyyniriided', 'Kiri küüni seinal', { ala: 'kuningakyyn', koht: 'uks', p: 'silt' }, [
  'IGA KÜLA PANGU ÜKS RIIE JUURDE, ET TAL OLEKS SOE MINNA.',
  'RANNAKÜLA: KÜBAR. LUHA: KUUB. KÕNNU: KUUB SELLE PEALE.',
  'VIIMANE RIDA ON: TEMA ENDA OMA. SELLE TAGA EI OLE MIDAGI.']);
kiri('jaatulp', 'Kuuseoks teepostil', { ala: 'jaatee', koht: 'tee', p: 'silt', silt: 'Teepost jääl' }, [
  'TEE MANDRILE. HOIA OKSTE VAHELE.',
  'NOAGA JUURDE LÕIGATUD: KES MIDAGI TOOB, SEE VIIB SELLE KA TAGASI.',
  'TEISE NOAGA: ISE VIIGE.']);
const ETAPP = (...e) => ({ yl: 'oled', etapp: e });
L.paigutus.push(
  { ala: 'jaatee', id: 'jaa_seisja', koht: 'seisja', p: 'olgkuju', v: 1, tegu: 'kasuta', silt: 'Seisja', dialoog: 'jaa_seisja', kui: ETAPP('ell', 'jaatee', 'randa', 'kroot', 'roostik', 'piirid', 'kivi', 'kuningas') },
  { ala: 'jaatee', id: 'jaa_paik', koht: 'seisja', p: 'olgkuju', tegu: 'kasuta', silt: 'Kuju selg', dialoog: 'jaa_paik', kui: ETAPP('paik') },
  { ala: 'jaatee', id: 'kuju_koidu', koht: 'seisja', p: 'olgkuju', kuju: 1, kodu: 'saarepool', kadub: 'peatykk10_labi', asi: 'kuju_jaalt', tegu: 'kasuta', silt: 'Koidu küla kuju', kui: ETAPP('koju'), tekst: 'Kuju on saare pool. Esimest korda ei ole ta küla poole seljaga.' },
  { ala: 'roostik', id: 'kuju_ranna', koht: 'kuju', p: 'olgkuju', v: 2, kuju: 1, kodu: 'rannamaa', asi: 'kuju_roostikust', tegu: 'kasuta', silt: 'Rannaküla kuju', kui: ETAPP('roostik'), tekst: 'Rannaküla maa. Tuul läheb üle roostiku ja seekord painduvad kõik kõrred ühtepidi.' },
  { ala: 'piirivainu', id: 'kuju_luha', koht: 'kuju_luha', p: 'olgkuju', v: 3, kuju: 1, kodu: 'luhamaa', asi: 'kuju_vainult', tegu: 'kasuta', silt: 'Luha kuju', kui: ETAPP('piirid'), tekst: 'Luha maa. Kuju vajub natuke kokku nagu inimene, kes kodus vöö lahti laseb.' },
  { ala: 'piirivainu', id: 'kuju_konnu', koht: 'kuju_konnu', p: 'olgkuju', v: 2, kuju: 1, kodu: 'konnumaa', asi: 'kuju_vainult', tegu: 'kasuta', silt: 'Kõnnu kuju', kui: ETAPP('piirid'), tekst: 'Kõnnu maa. Tühjas talus vajub uks vaikselt kinni. Terve talve oli see lahti.' },
  { ala: 'piirivainu', id: 'hall_kuub', koht: 'rida', p: 'olgkuju', tegu: 'kasuta', silt: 'Kuju hallis kuues', dialoog: 'hall_kuub', kui: { yl: 'kuub', etapp: 'noop' } },
  { ala: 'piirivainu', id: 'vaike_kivi', koht: 'vaike_kivi', p: 'piirikivi', tegu: 'kasuta', silt: 'Väike piirikivi', dialoog: 'vaike_kivi', kui: { yl: 'randkivi', etapp: 'jaljed' } },
  { ala: 'kyla', id: 'rehe_nurk', koht: 'rehenurk', p: 'pohk', tapselt: 1, tegu: 'kasuta', silt: 'Vaba nurk rehe all', dialoog: 'rehe_nurk', kui: ETAPP('rehi') },
  { ala: 'kyla', id: 'rehe_kuju', koht: 'rehenurk', p: 'olgkuju', v: 4, tapselt: 1, tegu: 'kasuta', kordub: 1, silt: 'Õlgedest mees', kui: { on: ['peatykk10_labi'] }, tekst: 'Ta seisab nurgas. Miina müts on tal üle kõrvade ja keegi on jalgade ette värsket põhku toonud.' }
);

/* ################# Jutud ################# */
d('ell_seisja', 'ell', { kui: { yl: 'oled', etapp: 'ell' }, tahtsus: 100 }, [
  ['ell', 'Jää peal seisab keegi. Kolmandat päeva.'],
  ['ell', 'Seekord ma ei oota, et keegi teine vaatama läheks. Sellepärast ma sulle ütlengi.'],
  ['mina', 'Kas ta tuleb siiapoole?'],
  ['ell', 'Ei. Ta seisab meie poole seljaga.'],
  ['mina', 'Nii kaugelt seda ei näe.'],
  ['ell', 'Ei näe jah. Pane kindad kätte.'] ]);
d('jaa_seisja', 'jutustaja', { kui: { yl: 'oled', etapp: 'jaatee' }, tahtsus: 100 }, [
  ['jutustaja', 'Ta on õlgedest. Vana kuub on seljas, krae üles tõmmatud ja müts sügavale vajutatud. Nende vahel ei ole nägu.'],
  ['jutustaja', 'Jalad on jääs kinni. Nii sügavale ei külmu keegi kolme päevaga.'],
  ['mina', 'Kes su siia pani?'],
  ['jutustaja', 'Võtad tal seljast kinni ja tõmbad. Ta ei tule lahti. Õled kahisevad, kuigi tuult ei ole.'],
  ['jutustaja', 'Mandri rannas läheb põlema tuli. Seal on sind nähtud.'] ]);
d('priidik_kaed', 'priidik', { kui: { yl: 'oled', etapp: 'randa' }, tahtsus: 100 }, [
  ['priidik', 'Kas sul on midagi süles?'],
  ['mina', 'Ei.'],
  ['priidik', 'Näita käsi. Pööra ümber ka.'],
  ['jutustaja', 'Priidik käib sinust ringi ümber ja vaatab siis kaua jää poole, kas keegi tuleb veel.'],
  ['priidik', 'Hea. Üle jää tuldi vanasti alati millegagi. Tagasi mindi ilma.'] ],
  [{ t: 'Jää peal seisab õlgedest mees.', viib: 'priidik_kaed_2' }]);
d('priidik_kaed_2', 'priidik', { alam: 1 }, [
  ['priidik', 'Meie oma see ei ole. Igal külal oli üks. Vastlapäeval tehti, pandi kellegi vana kuub selga ja viidi naabri maale.'],
  ['mina', 'Milleks?'],
  ['priidik', 'Kõik halb, mis aasta jooksul kogunes, läks temaga kaasa. Pärast oli külas kerge olla.'],
  ['mina', 'Ja naabril?'],
  ['priidik', 'Naaber tõi samal ööl oma. Kedagi ei petetud. Hommikul seisid nad piiril, seljad vastamisi, ja kõik olid rahul.'],
  ['priidik', 'Räägi Krõõdaga, tema sidus neid. Mina käisin ainult ees ja näitasin tuld.'] ]);
d('kroot_syli', 'kroot', { kui: { yl: 'oled', etapp: 'kroot' }, tahtsus: 100 }, [
  ['kroot', 'Sul on varrukas õlgi. Sa oled kedagi seljast tõstnud.'],
  ['mina', 'Ta ei tulnud lahti.'],
  ['kroot', 'Seljast ei tulegi. Teda kantakse süles, üks käsi põlvede alt, nagu last, kes jäi külas magama.'],
  ['kroot', 'Lüüa sa siis ei saa. Kui keegi kallale tuleb, hüppa kõrvale ja lase kujul lennata. Pahaks ta ei pane.'] ],
  [{ t: 'Kuhu ma ta viin?', viib: 'kroot_syli_2' }]);
d('kroot_syli_2', 'kroot', { alam: 1, tegu: { lipp: 'kuju_opitud' } }, [
  ['kroot', 'Sinna, kust ta tuli. Ära on neid viidud kogu mu elu. Koju ei ole veel ühtegi toodud.'],
  ['mina', 'Aga see halb, mis temaga kaasas on?'],
  ['kroot', 'Kus ta võõral maal seisab, seal on paha olla. Omal maal … ei tea. Keegi ei ole proovinud.'],
  ['kroot', 'Tuld ära tee. Üks kord prooviti ja siis oli paha olla igal pool korraga.'],
  ['kroot', 'Alusta roostikust. Seal on meie enda oma. Priidik ütles rahvale, et viis ta naabri juurde. Roostikus ei ela kedagi.'] ]);
d('jaa_paik', 'jutustaja', { kui: { yl: 'oled', etapp: 'paik' }, tahtsus: 100 }, [
  ['jutustaja', 'Jää on kuju jalgade ümbert ära sulanud. Kui ta sülle võtta, tuleb ta nüüd kaasa.'],
  ['jutustaja', 'Kuue seljal on kootud paik. Sinine lõng, tihe silm, ja viimane rida on lõpetatud tagurpidi, et miski ei hargneks.'],
  ['mina', 'Nii lõpetab rea ainult üks inimene.'],
  ['jutustaja', 'Paik on õmmeldud hoolega, väikeste pistetega. Nii õmmeldakse siis, kui keegi läheb kauaks ära.'] ]);
d('ell_paik', 'ell', { kui: { yl: 'oled', etapp: 'tagasi' }, tahtsus: 100 }, [
  ['mina', 'Paik kuju seljal on sinu tehtud.'],
  ['ell', 'On jah. See on hea paik.'],
  ['ell', 'Ütlesin sulle, et kolmandat päeva. Kolmandat talve. Kevadel läheb ta jääga ära ja talvel on ta tagasi, iga kord natuke lähemal.'],
  ['mina', 'Miks sa seda kohe ei öelnud?'],
  ['ell', 'Lootsin, et sa ei vaata talle selja taha. Kõik teised ei vaadanud.'] ],
  [{ t: 'Mis te temaga kaasa saatsite?', viib: 'ell_paik_2' }]);
d('ell_paik_2', 'ell', { alam: 1 }, [
  ['ell', 'Selle, kes ukse taha jäi. Et meil oli hea meel, kui jäljed kinni tuiskasid. Igaüks ütles oma asja kuju krae sisse, sosinal.'],
  ['ell', 'Kolm meest viisid ta jää peale, mandri poole. Pärast sõime kaalikaid ja kõigil oli kerge.'],
  ['ell', 'Suvel tuli katk. Enne mandrile, siis meile. Ma mõtlesin tükk aega selle järjekorra peale.'],
  ['mina', 'Katku ei teinud õled.'],
  ['ell', 'Ei teinud. Aga meie ju saatsime. Too ta rehe alla, seal on nurk vaba.'] ]);
d('rehe_nurk', 'jutustaja', { kui: { yl: 'oled', etapp: 'rehi' }, tahtsus: 100, tegu: { lipp: 'peatykk10_labi' } }, [
  ['jutustaja', 'Paned kuju rehe alla nurka. Ta jääb ise püsti. Kogu küla seisab ukse juures ja ootab, et midagi juhtuks.'],
  ['laas', 'Õled. Rohkem ei kuule midagi.'],
  ['viiu', 'Mina ütlesin sinna krae sisse ühe nime. Nüüd ma tean, kus see on. Hea.'],
  ['ell', 'Kes tahab oma tagasi võtta, see teab, kus ta seisab. Kiiret ei ole.'],
  ['jutustaja', 'Miina tuleb viimasena. Ta võtab oma mütsi peast, vaatab seda ja paneb kujule pähe. Siis tõmbab ta selle üle kõrvade, sest rehe all on külm.'] ]);

/* Kõrvallood */
d('aadu_kuub', 'aadu', { kui: { on: ['kuju_opitud'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'kuub' } }, [
  ['aadu', 'Sa käid vainul. Vaata seal kujude kuubi.'],
  ['mina', 'Mis kuub see on?'],
  ['aadu', 'Hall, vasakul hõlmal raudnööp. Selle tagusin mina, kui olin üheteistkümnene. Tuli viltu.'],
  ['aadu', 'Isa kuub. Ema ütles, et see läks isaga kaasa. Mulle on hakanud tunduma, et isa läks ilma.'] ]);
d('hall_kuub', 'jutustaja', { kui: { yl: 'kuub', etapp: 'noop' }, tahtsus: 60 }, [
  ['jutustaja', 'Reas kolmandal kujul on seljas hall kuub. Vasakul hõlmal on raudnööp, natuke viltu.'],
  ['jutustaja', 'Taskus on lapi sisse keeratud leib. Keegi on arvanud, et tal on pikk tee ees.'] ]);
d('aadu_kuub_lopp', 'aadu', { kui: { yl: 'kuub', etapp: 'aadu' }, tahtsus: 60 }, [
  ['mina', 'Kuub on kolmanda kuju seljas. Taskus oli leib.'],
  ['aadu', 'Siis läks kuub enne isa. Isa oli haige ja ema andis kuue kujule, et haigus läheks kaasa.'],
  ['aadu', 'Isa istus särgi väel akna all ja ütles, et juba on parem. Oli veebruar.'],
  ['mina', 'Kas ema sai aru?'],
  ['aadu', 'Ta küsis surmani igal hommikul, kas mul on soe.'],
  ['jutustaja', 'Aadu läheb vainule ja tuleb tagasi hallis kuues. Enda oma jättis ta kujule. Isa kuub on talle paras. Ta oli arvanud, et isa oli suurem mees.'] ]);
d('priidik_kivi', 'priidik', { kui: { on: ['kuju_opitud'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'randkivi' } }, [
  ['priidik', 'Luha ja Kõnnu vahel on väike piirikivi. Õhtul panen ma selle õigesse kohta. Hommikul on ta kaks sammu mujal.'],
  ['mina', 'Kes seda nihutab?'],
  ['priidik', 'Luha Mats või Kõnnu Jaak. Nad on selle kivi pärast kolmkümmend aastat riius.'],
  ['mina', 'Räägi nendega.'],
  ['priidik', 'Räägiksin. Mõlemad on teist aastat surnud.'] ]);
d('vaike_kivi', 'jutustaja', { kui: { yl: 'randkivi', etapp: 'jaljed' }, tahtsus: 60 }, [
  ['jutustaja', 'Kivi ümber on muld siledaks tallatud. Ühed jäljed tulevad Luha poolt ja teised Kõnnu poolt.'],
  ['jutustaja', 'Kivi juures saavad jäljed kokku. Edasi lähevad ainult ühed ja need on sügavad: keegi kannab midagi rasket.'] ]);
d('priidik_kivi_lopp', 'priidik', { kui: { yl: 'randkivi', etapp: 'priidik' }, tahtsus: 60 }, [
  ['mina', 'Kivi enam ei nihutata.'],
  ['priidik', 'Kumb see oli?'],
  ['mina', 'Ta ei öelnud. Küsis, kas nüüd on õiges kohas.'],
  ['priidik', 'Eluajal nad ei küsinud. Kelle maa see siis nüüd on?'],
  ['mina', 'Mõlemad on seal sees. Kivi võib olla, kus tahab.'],
  ['jutustaja', 'Priidik mõtleb. Siis annab ta sulle kolm taevaraua kildu, mis on aastaid tema aknal seisnud. Ta ei teadnud, kelle maalt ta need leidis.'] ]);

/* ---------- Ütlused: 10 on ka 9. peatüki järel kehtiv number (lugu3.js), read lisanduvad sinna; 11 pärast seda ---------- */
{ const T = L.jutudPeatykis = L.jutudPeatykis || {}, U = {
  ell: { 10: ['Vastlapäeval lastakse mäest alla, et lina kasvaks pikk. Meil ei ole mäge ega lina. Laseme ikka.'], 11: ['Käin rehe all kudumas. Seal on keegi, kes ei sega vahele.', 'Harutasin paiga üles ja tegin uue. Eelmine oli ärasaatmise paik.'] },
  laas: { 10: ['Jää on täna paks. Kuulen, et ta ei räägi, ta ainult hingab.'], 11: ['Rehe all on üks, kes ei tee häält. Nüüd ma tean, kuidas vaikus kõlab, kui see ei varja midagi.'] },
  viiu: { 10: ['Vastlatoit on rammus. Paastuma ei hakka siin keegi, seda oleme juba teinud.'], 11: ['Inimesed käivad rehe all ja tulevad välja sirgema seljaga. Mina kirjutan selle ravimite alla.'] },
  holst: { 10: ['Õpetajana pean ma ütlema, et õlgkujud on ebausk. Ütlesin. Nüüd on see tehtud.'], 11: ['Sosistasin kunagi ka midagi sinna krae sisse. Võtsin tagasi. See oli lühem, kui ma mäletasin.'] },
  rein: { 10: ['Mandril on kõik odavam. Sellepärast ei saa seal keegi rikkaks ega siin keegi sinna.'], 11: ['Pakkusin kujule kübarat, poole hinnaga. Ta ei kaubelnud vastu. Hirmus klient.'] },
  kylanaine: { 10: ['Eks õlgi ole igas majas. Kõigist ei tehta meest.'], 11: ['Pühin rehe alt ja tema ümbert ka. Jalgu ta ei tõsta, aga seda ei tee teised samuti.'] },
  miina: { 11: ['Miina on kuju kõrvale istunud. Tema müts on kuju peas ja kuju müts on tema peas.', 'Miina teeb ukse külge joone, kui pikk kuju on. Siis seisab ta ise joone alla ja mõõdab käega, palju puudu jääb.'] },
  priidik: { 10: ['Kui keegi toob midagi üle jää, siis hüüan. Kui hüüan, siis on hilja.', 'Meie aknad on kõik ühel pool. Teisel pool on naabrid. Olid.'], 11: ['Lasin ühe akna teise seina ka teha. Tõmbab. Aga näeb.', 'Enne küsisin, mis sul süles on. Nüüd küsin, kas on raske.'] },
  kroot: { 10: ['Õlg on hea. Ta on seest tühi ja selle pärast soe.', 'Mütsi pead teistpidi panema. Või ei, jäta. Nii näed välja, nagu oleksid kiirustanud.'], 11: ['Sel aastal tegin ühe kuju. Panin ta enda õue. Naaber küsis, kas tohib vaadata.'] },
  aadu: { 10: ['Nööp on väike töö. Kui nööp on viltu, on terve mees viltu.', 'Siin taon ma tuule käes. Sepikoja uks on naabri poole ja seda ei avatud.'], 11: ['Ei ole külm. Aitäh, et küsid.'] }
}; for (const id in U) { const q = T[id] = T[id] || {}; for (const p in U[id]) q[p] = (q[p] || []).concat(U[id][p]); } }

/* ---------- Koodeks ---------- */
const T3 = [1, 25, 75], o = (id, nimi, tapmisi, a, b, c) => { C.olendid[id] = { nimi, tekst: [a, b, c], tapmisi }; };
o('olesant', 'Õlesant', T3,
  'Käivad salgas, nagu käidi vastlapäeval. Kui üks koputab, seisavad teised pimedas ja hoiavad midagi süles.',
  'Nad läksid kuju ära viima ja leidsid naabri maja tühja. Tagasi ei tohtinud kujuga minna. Nad otsivad siiani ust, mis avaneks.',
  'Löö seda, kes kannab: ta komistab ja kuju kukub sinna, kus ta seisis. Tükk aega ei võta salk seda uuesti üles.');
o('piirihoidja', 'Piirihoidja', T3,
  'Talumees, kes seisab oma maa serval. Võõrast ta ei karda, ta ainult ei lase teda sisse.',
  'Kui katk tuli, seisis ta piiril teibaga ja keegi läbi ei saanud. Katk tuli kaevust.',
  'Omal maal on ta kõva. Löö ta üle piiri või viska kuju tema maale: võõrsil ei oska ta seista.');
o('hyyp', 'Hüüp', T3,
  'Roostikus huikab keegi, nagu puhutaks tühja pudelisse. Näha teda ei ole, sest ta seisab sinu ees.',
  'Hüübiks jäi see, kes roostikus kadunuid hüüdis ja ise ka tee kaotas. Ta hüüab edasi. Vastu ei hüüa keegi.',
  'Tule tema selja tagant. Kui ta huikab, siis hoia kuju süles: kaks inimest ei lähe tuulega kaasa nii kergelt kui üks.');
o('maakuningas', 'Maakuningas', [0, 1, 1],
  'Kuju, mida iga küla andis järgmisele edasi ja igaüks pani ühe riide juurde. Keegi teine ei ole käinud igal maal.',
  'Teda ei visatud kunagi välja. Teda saadeti, lauluga. Ta sai aru alles siis, kui enam ei olnud, kes laulaks.',
  'Too tema kuju sinna, kus ta ise seisab: siis on ta raske. Lõpus ei ole vaja lüüa. Pane kuju keskele ja jää juurde.');
Object.assign(C.paigad, {
  jaatee: { nimi: 'Jäätee', tekst: 'Oksad on jäässe torgatud iga kümne sammu järel. Pimedas käidi käega ühelt oksalt teisele. Keset teed on okste vahe pikem kui mujal.' },
  rannakyla: { nimi: 'Rannaküla', tekst: 'Seitse maja ja kõigil on aknad mere poole. Teises seinas on iga maja küljes üks koht, mis on heledam. Seal oli kunagi aken.' },
  roostik: { nimi: 'Roostik', tekst: 'Pilliroog on üle pea ja kõik käigud lõpevad veega. Siia toodi seda, mida ei tahetud leida.' },
  piirivainu: { nimi: 'Piirivainu', tekst: 'Kahe küla vahel on lai rohumaa. Seda ei niida keegi, sest siis peaks kokku leppima, kelle hein see on.' },
  kuningakyyn: { nimi: 'Maakuninga küün', tekst: 'Küün seisab nelja küla nurgas. Igaüks pidas seda teiste omaks ja katust ei parandanud keegi.' }
});
Object.assign(C.sundmused, {
  kujuviimine: { nimi: 'Kuju viiakse üle piiri', aeg: 'Vastlapäev, kuni 1711', alates: 9, kui: { voi: [{ yl: 'oled', etapp: ['kroot', 'roostik', 'piirid', 'kivi', 'kuningas', 'paik', 'koju', 'tagasi', 'rehi'] }, { on: ['peatykk10_labi'] }] }, tekst: 'Igal vastlapäeval tegi iga küla õlgedest mehe ja viis ta naabri maale. Nii tegid kõik ja õnnetus oli alati kusagil mujal. Kui naabrid otsa said, jäid kujud piiridele seisma.' },
  kujukoju: { nimi: 'Kuju tuleb koju', aeg: 'Veebruar 1712', alates: 10, tekst: 'Koidu küla võttis oma kuju jää pealt tagasi. Teda ei põletatud ega viidud edasi. Rehe all on ta nüüd lihtsalt üks õlgedest mees, kellel on lapse müts.' }
});
C.inimesed.maakuningas = { nimi: 'Kuju, kes käis kõige kaugemal', lood: [{ alates: 10, tekst: 'Esimest küla, kus ta tehti, ei mäleta keegi. Küüni jäi ta katku ajal, kui neljast külast ei tulnud ükski järele. Kuubi oli tal kaheteistkümne küla omi.' }] };
C.inimesed.priidik = { nimi: 'Vanem Priidik', lood: [{ alates: 9, kui: { on: ['kuju_opitud'] }, tekst: 'Käis iga kord kuju ees ja kandis tuld. Rahvale ütles ta alati, et naabrid võtsid hästi vastu.' }] };
C.inimesed.kroot = { nimi: 'Õlesiduja Krõõt', lood: [{ alates: 9, kui: { on: ['kuju_opitud'] }, tekst: 'Sidus kolmkümmend kuju ja andis igaühele salaja nime. Äraviimise õhtul oli tal alati pea haige.' }] };
C.inimesed.aadu = { nimi: 'Sepp Aadu', lood: [{ alates: 9, kui: { on: ['kuub_labi'] }, tekst: 'Tema esimene töö oli nööp isa kuuele. Selle järgi tundis ta kuue ära kakskümmend aastat hiljem.' }] };
return true;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

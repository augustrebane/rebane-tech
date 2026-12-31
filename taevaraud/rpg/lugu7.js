'use strict';
/* Taevaraud, 13. peatükk „Peotäis tuult“ (rpg/MAAILM7.md): sammud, jutud, kirjad, asjad, boss, nimega koletised, koodeks ja ütlused. Tegevus on mandril, Pealtkuulaja külas ja tuulikute mäel augustis 1712.
   Kuju ja reeglid on failis lugu.js. Tekstid on ainult siin, kavandis neid ei korrata.
   LUKK. Kõik on funktsiooni L.peatykk13() sees ja lisandub tabelitesse alles siis, kui see kutsutakse: alade fail (osa 3) kutsub selle laadimisel. Kuni kutsujat ei ole, lõpeb lugu 12. peatükiga nagu enne. Teine kutse ei tee midagi.
   KEEL. Viimase sõna ütleb ainult boss.sona. Enne raamatu sammu tohib seda, et mölder jahvatas öösel haigetele, ainult aimata (tühjad kotid, igal ühe talu märk); otse ei ütle seda keegi. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.lugu = R.lugu || {};
L.peatykk13 = () => {
if (L.ylesanded.tuul || !L.ylesanded.liiv) return false;      // 13. peatükk algab sealt, kus 12. lõpeb
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), D = L.dialoogid, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };
const PEA13 = L.PEA[13] = 140000, KORV13 = L.KORV[13] = 41000, C = L.koodeks;

/* ---------- Tiitelkaart ---------- */
L.peatykid.push({ nr: 13, yl: 'tuul', nimi: 'Peotäis tuult',
  tekst: 'Mäe peal seisab tuulik, kuhu keegi vilja ei vii. Miks, seda on kõik kuulnud. Öelnud ei ole seda keegi.',
  kokkuvote: 'Tuulik käib päeval ja järjekord ulatub mäest alla. Järjekorras räägitakse ikka, aga nüüd vaadatakse enne, kelle suu see on.' });

/* ---------- Pealtkuulaja küla rahvas ---------- */
lisa('tegelased', {
  reet: { nimi: 'Räägitakse-Reet', amet: 'poepidaja', vanus: 44, ala: 'tuulekyla', koht: 'pood', teenused: ['pood'],
    kirjeldus: 'Müüb nööpe, naelu ja uudiseid. Uudised annab ta kaubale tasuta kaasa.' },
  kustas: { nimi: 'Kuulsin-Kustas', amet: 'sepp', vanus: 51, ala: 'tuulekyla', koht: 'sepikoda', teenused: ['sepp'],
    kirjeldus: 'Kuuleb vasara kõrval ainult poolt juttu. Teise poole teeb ta ise juurde, sest pooleli tööd ta ei salli.' },
  tiit: { nimi: 'Naabri-Tiit', amet: 'talumees', vanus: 37, ala: 'tuulekyla', koht: 'aed', teenused: ['aidakast'],
    kirjeldus: 'Kõik, mida ta teab, ütles naaber. Naabril on Tiidu kohta sama jutt.' },
  mai: { nimi: 'Kuuldavasti-Mai', amet: 'ravitseja', vanus: 63, ala: 'tuulekyla', koht: 'pink', teenused: ['ravi'],
    kirjeldus: 'Teab iga tõve vastu rohtu ja iga rohu kohta kolme juttu. Üks neist mõjub.' },
  jaak: { nimi: 'Jahu-Jaak', amet: 'mölder', vanus: 0, ala: 'suurtuulik', koht: 'trepp', teenused: [], kunst: 'molder', kui: { voi: [{ yl: 'tuul', etapp: ['trepp', 'tagasi', 'kott'] }, { on: ['peatykk13_labi'] }] },
    kirjeldus: 'Istub tuuliku trepil ja sõelub midagi läbi sõrmede. Kõrvade taga on tal kaheaastane jahu.' }
});

/* ---------- Ülesanded ---------- */
lisa('ylesanded', {
  tuul: { nimi: 'Peotäis tuult', peatykk: 13, pea: 1, etapid: [
    { id: 'kaarel', tekst: 'Räägi Eikellegi kõrtsis Keegi Kaareliga.', siht: { k: 'raagi', npc: 'kaarel' } },
    { id: 'reet', tekst: 'Mine Pealtkuulaja külla ja räägi Räägitakse-Reedaga.', lyhi: 'Räägi Pealtkuulaja külas Räägitakse-Reedaga.', siht: { k: 'raagi', npc: 'reet' } },
    { id: 'kustas', tekst: 'Ütle Reeda jutt sepikojas Kuulsin-Kustale edasi.', siht: { k: 'raagi', npc: 'kustas' } },
    { id: 'tiit', tekst: 'Räägi Naabri-Tiiduga. Ta vehib sulle juba.', siht: { k: 'raagi', npc: 'tiit' } },
    { id: 'kotid', tekst: 'Vaata Kuhjamaal kolme hernehirmutist. Neil on seljas kotid.', lyhi: 'Vaata Kuhjamaal kolme hernehirmutist.', siht: { k: 'leia', asi: 'hirmutis', n: 3 } },
    { id: 'uks', tekst: 'Loe Seitsme tuuliku mäel kirja möldri uksel.', siht: { k: 'loe', kiri: 'moldriuks' } },
    { id: 'raamat', tekst: 'Leia möldri laost tema raamat ja loe see läbi.', siht: { k: 'loe', kiri: 'moldriraamat' } },
    { id: 'molder', tekst: 'Mine Suure tuuliku juurde. Pea vastu, ja kui ta küsib, siis mine tuulevarjust tuulevarju tema juurde ja vasta.', lyhi: 'Mine Suure tuuliku juurde.', siht: { k: 'tapa', t: 'molder', n: 1 } },
    { id: 'trepp', tekst: 'Räägi tuuliku trepil Jahu-Jaaguga.', siht: { k: 'raagi', npc: 'jaak' } },
    { id: 'tagasi', tekst: 'Mine tagasi Räägitakse-Reeda juurde.', siht: { k: 'raagi', npc: 'reet' } },
    { id: 'kott', tekst: 'Vaata, mis on Reeda ukse taga.', siht: { k: 'kasuta', obj: 'jahukott_uksel' } } ],
    tasu: { xp: PEA13, taaler: 13500, ese: 'relv' } },
  karu: { nimi: 'Karu kiriku katusel', peatykk: 13, andja: 'tiit', etapid: [
    { id: 'kustas', tekst: 'Küsi Kuulsin-Kustalt, kust ta karu võttis.', siht: { k: 'raagi', npc: 'kustas' } },
    { id: 'mai', tekst: 'Küsi Kuuldavasti-Mailt, kust ta mägra võttis.', siht: { k: 'raagi', npc: 'mai' } },
    { id: 'katus', tekst: 'Vaata ise Reeda katusele.', siht: { k: 'kasuta', obj: 'katusekass' } } ],
    tasu: { xp: KORV13, taaler: 4400 } },
  siim: { nimi: 'Suur suu', peatykk: 13, andja: 'mai', etapid: [
    { id: 'siim', tekst: 'Leia Kuhjamaalt Suure Suu Siim.', siht: { k: 'tapa', t: 'suursuu', n: 1 } },
    { id: 'mai', tekst: 'Räägi Kuuldavasti-Maiga.', siht: { k: 'raagi', npc: 'mai' } } ],
    tasu: { xp: KORV13, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Ta ei ole kuri, ta otsib esimest suud ---------- */
lisa('bossid', {
  molder: { nimi: 'Mölder', ala: 'suurtuulik', kutsutakse: 'Mölder', toeline: null, vihjed: [], kordus: 'peatykk13_labi',
    tekstEnne: '„Vilja ei ole. Jahvatan, mida tuuakse.“',
    tekstHyyd: 'Ta kuulab, kuidas nimi tuulega mööda läheb, ja raputab pead: see tuli ka kelleltki teiselt.',
    tekstParast: 'Tuul jääb seisma. Ta võtab koti pealt sildi, loeb seda ja keerab teistpidi. Teine pool on puhas.',
    opetus: { kes: 'mina', tekst: 'Ta küsib, kes ütles. Lähen tema juurde, tuulevarjust tuulevarju, ja vastan.' },
    sona: { kes: 'mina', tekst: '„Mina ütlesin,“ ütled sa. „Kassist. Edasi läks see juba minu käest.“' },
    jargud: [
      { nimi: 'Veskikivi', tekst: '„Kivi käib ringi. Jutt ka.“' },
      { nimi: 'Pöörab tuulikut', tekst: '„Igast suunast tuuakse. Ja keegi ei ole algus.“' },
      { nimi: 'Kõik tuuled', tekst: '„Kes ütles? Kes ütles? Kes?“' } ],
    voitluses: ['„Seitsesada kotti juttu. Igal silt peal: räägitakse.“', '„Sõelusin läbi kõik. Kõik on aganad.“', '„Öösel on tuul parem. Öösel ei vaata ka keegi.“', '„Üks ütleb sosinal ja mina pean selle peeneks jahvatama.“'],
    tekstEnne2: '„Järjekord on seal all. Või tuled jõudu katsuma?“',
    voitluses2: ['„Rukis on tänavu hea. Ettevaatust, kivi!“', '„Räägitakse, et sa lööd kõvasti. Kontrollin järele.“', '„Kiiremini, mul on kell kolm Tiidu kaer!“'],
    tekstParast2: 'Ta klopib jahu käistelt ja annab sulle kaasa kuuma karaski. Silti peal ei ole, kõik teavad niigi, kust see on.' }
});
lisa('nimegaKoletised', {
  suursuu: { nimi: 'Suure Suu Siim', t: 'jutukott', ala: 'kuhjamaa', koht: 'suurkuhi', kaasa: 'jutukott', kaaslased: [4, 6], lause: 'Ta neelab teiste kotid alla ja läheb iga jutuga suuremaks.', tekst: 'Oli tavaline kott, kuni keegi talle esimese saladuse usaldas. Kinni teda siduda ei saanud: nöör oli lühem kui jutt.' },
  tiivajyri: { nimi: 'Tiiva-Jüri', t: 'labahull', ala: 'veskimagi', koht: 'murdtiib', kaasa: 'koodimees', kaaslased: [1, 2], lause: 'Tal on üks laba ees ja teine taga. Küljed on lahti.', tekst: 'Lubas kevadel kõrtsis, et lendab mäe pealt alla. Labad võttis ta lahti, mäe pealt alla on ta siiani minemata.' }
});

/* ---------- Nimega esemete lood (esemed ise tulevad osas 5: loot7.js). 1. osa saab leides, 2. ja 3. osa avab tegu ---------- */
lisa('esemed', {
  koodivars: ['Kaks puud ja nahkrihm. Lühemat otsa kutsutakse kiusajaks, pikemat sõbraks.',
    'Peksja lõi kolm lööki rukkile ja neljanda õhku, et selg sirgeks saaks. Neljandaga lendas aganatest puhas rida.',
    'Kes seda laenas, tõi tagasi ja küsis, kas selle ees seista ka tohib. Ei tohi.'],
  tuulelipp: ['Puust kala, mis istus viiskümmend aastat katuseharjal ja vaatas alati sinna, kust tuleb halb ilm.',
    'Peremees vaatas hommikul enne kala ja siis naist. Kala eksis harvemini.',
    'Nüüd istub ta noolte juures ja keerab iga noole nina natuke õigemaks.'],
  aganapeotais: ['Peotäis aganaid, mis ei lõpe otsa.',
    'Tuulaja viskas vilja õhku ja püüdis kinni ainult selle, mis oli raske. Kerge läks naabri õue.',
    'Kerge on ka see, kes sulle liiga lähedale tuleb. Viska õhku ja vaata, kuhu ta jääb.'],
  moldripoll: ['Linane põll, nii jahune, et seisab ise püsti.',
    'Mölder pani selle ette ka tormiga. Ta ütles, et põll hoiab teda kinni ja mitte vastupidi.',
    'Taskus on seitse nööri ja iga nööri otsas ühe ukse kriuks.'] });

/* ---------- Kirjad ja asjad ---------- */
const kiri = (id, nimi, o, read) => { L.kirjad[id] = { nimi, tekst: read.join('\n') }; L.paigutus.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('moldriuks', 'Kiri möldri uksel', { ala: 'veskimagi', koht: 'majauks', p: 'silt', silt: 'Kiri uksel' }, [
  'JAHVATAN KA SIIS, KUI TASUDA EI OLE. JAAK.',
  'ALL TEISE KÄEGA: ÄRGE SIIA TULGE. RÄÄGITAKSE.',
  'KOLMANDAGA: MIS RÄÄGITAKSE?',
  'NELJANDAGA: SEDASAMA.',
  'VIIENDAGA: AHSOO.']);
kiri('moldriraamat', 'Möldri raamat', { ala: 'veskimagi', koht: 'ladu', p: 'kirjapult', silt: 'Möldri raamat' }, [
  'PÄEVAL: TIIT, KAKS KOTTI, MAKSTUD MUNADEGA.',
  'ÖÖSEL: PUNASE LUUGIGA TALU. KÕIK HAIGED. ÜKS KOTT UKSE TAHA. TASU: KRIIPS.',
  'ÖÖSEL: KAHE KASEGA TALU. ÜKS KOTT. KRIIPS.',
  'ÖÖSEL: KRIIPS. KRIIPS. KRIIPS.',
  'EI KOPUTANUD. MUIDU PEAKSID NAD TÄNAMA JA PÜSTI TÕUSMA.',
  'VIIMANE RIDA: TÄNA EI TOODUD ENAM MIDAGI. KÜSISIN, MIKS. ÖELDI, ET RÄÄGITAKSE.']);
kiri('tuuletahvel', 'Uudiste tahvel', { ala: 'tuulekyla', koht: 'tahvel', p: 'kriidipakk', silt: 'Tahvel kaevu juures' }, [
  'KADUNUD: ÜKS KINNAS. LEITUD: ÜKS KINNAS. EI OLE SAMA.',
  'KES MINU KAEVUST VETT VÕTAB, SEE TEAB ISE. TEAVAD KA TEISED.',
  'KÕIK, MIS SIIA KIRJUTATAKSE, ON TÕSI. ALLA KIRJUTANUD: KEEGI.']);
const ETAPP = (...e) => ({ yl: 'tuul', etapp: e });
L.paigutus.push(
  { ala: 'kuhjamaa', id: 'hirmutis_luuk', koht: 'hirmutis1', p: 'kotihirmutis', v: 1, asi: 'hirmutis', tegu: 'kasuta', silt: 'Hernehirmutis punase salliga', dialoog: 'hirmutis_luuk', kui: ETAPP('kotid') },
  { ala: 'kuhjamaa', id: 'hirmutis_kask', koht: 'hirmutis2', p: 'kotihirmutis', v: 2, asi: 'hirmutis', tegu: 'kasuta', silt: 'Hernehirmutis kübaraga', dialoog: 'hirmutis_kask', kui: ETAPP('kotid') },
  { ala: 'kuhjamaa', id: 'hirmutis_pott', koht: 'hirmutis3', p: 'kotihirmutis', v: 3, asi: 'hirmutis', tegu: 'kasuta', silt: 'Hernehirmutis, pott peas', dialoog: 'hirmutis_pott', kui: ETAPP('kotid') },
  { ala: 'tuulekyla', id: 'katusekass', koht: 'redel', p: 'redel', tegu: 'kasuta', silt: 'Redel Reeda katuse ääres', dialoog: 'katusekass', kui: { yl: 'karu', etapp: 'katus' } },
  { ala: 'tuulekyla', id: 'jahukott_uksel', koht: 'reedauks', p: 'jahukott', tegu: 'kasuta', silt: 'Kott ukse taga', dialoog: 'jahukott_uksel', kui: ETAPP('kott') },
  { ala: 'tuulekyla', id: 'jahukott_parast', koht: 'reedauks', p: 'jahukott', tegu: 'kasuta', kordub: 1, silt: 'Jahukott', kui: { on: ['peatykk13_labi'] }, tekst: 'Koti küljes on silt: „Tiidule. Reedalt.“ Tiidu ukse taga on teine ja sellel on sildid vahetatud.' }
);

/* ################# Jutud ################# */
d('kaarel_tuul', 'kaarel', { kui: { yl: 'tuul', etapp: 'kaarel' }, tahtsus: 100 }, [
  ['kaarel', 'Käisin mäe taga kaeru toomas. Tuul puhub seal igalt poolt korraga. Vanker sõitis minust kaks korda mööda.'],
  ['mina', 'Tühi vanker?'],
  ['kaarel', 'Hobune oli ees ja vaatas üle õla. Ta ei öelnud midagi, ja see on temast väga halb märk.'],
  ['mina', 'Mida sealt külast öeldakse?'],
  ['kaarel', 'Kõike. Aga küsi, kes ütles, siis on äkki vaikus. Räägitakse, et mäe peal ei tohi käia. Rohkem ma ei tea, ma ainult kordan.'] ]);
d('reet_kass', 'reet', { kui: { yl: 'tuul', etapp: 'reet' }, tahtsus: 100 }, [
  ['reet', 'Uus nägu! Räägitakse, et sa tulid kõrtsi poolt, jõid ühe piima ja maksid kohe. Meeldiv inimene.'],
  ['mina', 'Kes seda räägib?'],
  ['reet', 'Räägitakse. Kuule, mul on leti taga kinni. Astu sepa juurest läbi ja ütle, et mu kass istub katusel. Kustasel on redel.'],
  ['mina', 'Kass on katusel. See on kõik?'],
  ['reet', 'Mis seal juurde panna on? Kass ja katus. Minu poolest võid muidugi öelda, et ta on ilus.'] ]);
d('kustas_kass', 'kustas', { kui: { yl: 'tuul', etapp: 'kustas' }, tahtsus: 100 }, [
  ['mina', 'Reeda kass istub katusel.'],
  ['kustas', 'Mis istub katusel?'],
  ['jutustaja', 'Vasar käib. Karjud uuesti. Ta noogutab, nagu oleks ammu sellist asja oodanud.'],
  ['kustas', 'Suur?'],
  ['mina', 'Tavaline.'],
  ['kustas', 'Suur siis. Ma ütlen Maile ka, tema peab teadma. Redelit ma täna ei anna. Kui ta juba katusel on, siis kes teab, mis tal veel plaanis on.'] ]);
d('tiit_karu', 'tiit', { kui: { yl: 'tuul', etapp: 'tiit' }, tahtsus: 100 }, [
  ['tiit', 'Kuulsid juba? Karu istub kiriku katusel! Sõi kellalööja saapad ära.'],
  ['mina', 'Kes ütles?'],
  ['tiit', 'Naaber. Naabrile ütles keegi. Mina ei ütle midagi, mina ainult räägin.'],
  ['mina', 'Meil siin kirikut ei olegi.'],
  ['tiit', 'No näed, siis on asi veel hullem. Samamoodi oli möldriga. Räägitakse, et ta jahvatas katku. Kes sealt jahu tõi, seda ma ei tea, aga kotte on meil mitu. Panime need hernehirmutistele selga. Linnud neid ei karda, inimesed küll.'] ]);
d('hirmutis_luuk', 'jutustaja', { kui: { yl: 'tuul', etapp: 'kotid' }, tahtsus: 100 }, [
  ['jutustaja', 'Koti rinnale on õmmeldud punane luuk. Sellise luugiga maja seisab küla serval ja seal elab kaks last.'],
  ['mina', 'Kahe aasta eest olid nad kõik haiged. Kes neile leiba tegi?'],
  ['jutustaja', 'Hirmutis kehitab õlgu. See on tuul.'] ]);
d('hirmutis_kask', 'jutustaja', { kui: { yl: 'tuul', etapp: 'kotid' }, tahtsus: 100 }, [
  ['jutustaja', 'Sellel kotil on kaks väikest kaske. Kaela ümber on nöör, sõlm on tehtud pimedas ja kiiruga.'],
  ['mina', 'Kott on puhas. See visati ära nii, et enne pesti läbi.'],
  ['jutustaja', 'Kübara all pesitseb varblane. Tema teab, mis selles kotis oli, ja on sellega väga rahul.'] ]);
d('hirmutis_pott', 'jutustaja', { kui: { yl: 'tuul', etapp: 'kotid' }, tahtsus: 100 }, [
  ['jutustaja', 'Kolmanda koti märk on katki lõigatud, aga nööpnõelaga uuesti kokku pandud.'],
  ['mina', 'Keegi häbenes ja mõtles siis ümber.'],
  ['jutustaja', 'Koti põhjas on veel peotäis jahu. Mäe pealt käib üks tuulik, kuigi teised seisavad.'] ]);
d('jaak_trepp', 'jaak', { kui: { yl: 'tuul', etapp: 'trepp' }, tahtsus: 100 }, [
  ['jaak', 'Kassist, ütled. Kaks aastat sõelusin ja otsisin kedagi, kes oleks algus. Kõik olid jätk.'],
  ['mina', 'Katku jutu algust sa ei leidnudki.'],
  ['jaak', 'Leidsin. Kõige alumine kott. „Tuulik käib öösel.“ Rohkem seal ei olnud. See oli ju tõsi, keegi ainult nägi seda.'],
  ['mina', 'Miks sa neile ei öelnud, kellele sa jahvatad?'],
  ['jaak', 'Ei tahtnud, et räägitaks.'],
  ['jutustaja', 'Ta mõtleb selle peale natuke aega ja hakkab siis nii naerma, et habemest lendab jahu.'] ]);
d('reet_tagasi', 'reet', { kui: { yl: 'tuul', etapp: 'tagasi' }, tahtsus: 100 }, [
  ['mina', 'Kahe aasta eest oli sinu ukse taga hommikul kott jahu.'],
  ['reet', 'Räägitakse, et … Ei. Minu ukse taga oli. Mina nägin. Mõtlesin, et ainult minul, ja hoidsin suu kinni.'],
  ['mina', 'Kott oli igaühe ukse taga.'],
  ['reet', 'Ja igaüks hoidis suu kinni! Kõige suurema asja kohta terves külas ja keegi ei öelnud sõnagi.'],
  ['jutustaja', 'Ta paneb poe kinni ja läheb kojast läbi. Varsti kostab õuelt, kuidas ta kellelegi midagi ütleb, valju häälega ja oma nime all.'],
  ['reet', 'Tiit läks juba koormaga mäkke. Kustas viis redeli. Vaata, mis mul täna ukse taga on!'] ]);
d('jahukott_uksel', 'jutustaja', { kui: { yl: 'tuul', etapp: 'kott' }, tahtsus: 100, tegu: { lipp: 'peatykk13_labi' } }, [
  ['jutustaja', 'Ukse taga on kott, veel soe. Seekord seisab möldri märk peal ja kott toodi keset päeva.'],
  ['mai', 'Kuuldavasti sain mina ka. Mitte kuuldavasti. Sain! Kaks tükki.'],
  ['kustas', 'Kuulsin, et saiad on ahjus.'],
  ['tiit', 'Naaber ütles, et … Mina ütlen. Saiad on ahjus. Tulge kõik.'],
  ['jutustaja', 'Mäe peal käib tuulik. Kõik vaatavad sinna ja keegi ei räägi hetkeks midagi. See on selle küla kohta väga pikk aeg.'] ]);

/* Kõrvallood */
d('tiit_karujutt', 'tiit', { kui: { voi: [{ yl: 'tuul', etapp: ['uks', 'raamat', 'molder'] }, { on: ['peatykk13_labi'] }] }, tahtsus: 42, yks: 1, tegu: { alusta: 'karu' } }, [
  ['tiit', 'Karu asi ei anna mulle rahu. Kui ta saapad juba sõi, siis on meie omad järgmised.'],
  ['mina', 'Ma lähen juttu mööda tagasi ja vaatan, kust ta tuli.'],
  ['tiit', 'Tagasi? Jutt käib ju ainult edasipidi. Aga proovi. Minuni tõi selle naaber ja naaber ostis Kustaselt hobuserauda.'] ]);
d('kustas_karu', 'kustas', { kui: { yl: 'karu', etapp: 'kustas' }, tahtsus: 60 }, [
  ['mina', 'Kas sina ütlesid, et karu on kiriku katusel?'],
  ['kustas', 'Karu? Mina kuulsin mäkra. Mai rääkis mägrast. Karu tegin mina juurde, sest mäger ei ole nii raske, et katus naguiseks.'],
  ['mina', 'Katus nagises ka?'],
  ['kustas', 'Pidi ju nagisema, kui karu peal on.'] ]);
d('mai_mager', 'mai', { kui: { yl: 'karu', etapp: 'mai' }, tahtsus: 60 }, [
  ['mina', 'Kust sina mägra võtsid?'],
  ['mai', 'Kuuldavasti istus kellegi katusel midagi suurt ja karvast. Kustas karjus seda üle tee. Nii suur ja karvane saab olla ainult mäger.'],
  ['mina', 'Või kass.'],
  ['mai', 'Kass! Kes siis kassist räägib? Mine vaata ise. Kui sealt mäger vastu vaatab, siis küüsi ta ei lõika, ma olen proovinud.'] ]);
d('katusekass', 'jutustaja', { kui: { yl: 'karu', etapp: 'katus' }, tahtsus: 60 }, [
  ['jutustaja', 'Ronid redelist üles. Katuseharjal istub kass. Ta on tavalise suurusega ja vaatab tuult.'],
  ['mina', 'Sinust räägitakse.'],
  ['jutustaja', 'Kass haigutab. Siis tuleb ta sulle õlale, nagu oleks ta seda kogu aeg oodanud.'],
  ['reet', 'Ongi tavaline! Ja mina juba panin poe akna luugi ette. Võta raha, ma sain kolme karulõksu eest kohe ettemaksu.'] ]);
d('mai_siim', 'mai', { kui: { voi: [{ yl: 'tuul', etapp: ['kotid', 'uks', 'raamat', 'molder'] }, { on: ['peatykk13_labi'] }] }, tahtsus: 42, yks: 1, tegu: { alusta: 'siim' } }, [
  ['mai', 'Mul oli üks saladus. Ainult üks. Rääkisin selle koti sisse, et kergem hakkaks.'],
  ['mina', 'Ja kott?'],
  ['mai', 'Kott sai suu. Nüüd käib ta Kuhjamaal ringi ja neelab teised kotid alla. Kuuldavasti on ta juba vasika suurune.'],
  ['mina', 'Mis saladus see oli?'],
  ['mai', 'Too tagasi, siis näed, kas ma sulle ütlen. Ei ütle.'] ]);
d('mai_siim_lopp', 'mai', { kui: { yl: 'siim', etapp: 'mai' }, tahtsus: 60 }, [
  ['mina', 'Siim on vait. Seest tuli kolmkümmend juttu ja üks väike paber.'],
  ['mai', 'Lugesid?'],
  ['mina', 'Seal on ainult ravisalvi retsept. Pool sellest on seapekk.'],
  ['mai', 'Kuus krossi purk! Ja sina ütled seda nii valju häälega.'],
  ['jutustaja', 'Ta annab sulle kolm taevaraua kildu. Need hoidsid seni salvipurkide kaasi kinni, et lõhn välja ei tuleks.'] ]);

/* ---------- Ütlused: 13 on ka 12. peatüki järel kehtiv number (lugu6.js), read lisanduvad sinna; 14 pärast seda ---------- */
{ const T = L.jutudPeatykis = L.jutudPeatykis || {}, U = {
  ell: { 14: ['Mandrilt tuli jutt, et saarel elab karu, kes koob kindaid. Ma ei parandanud. Tellimusi tuli juurde.'] },
  laas: { 14: ['Veskikivi raiuda on lihtne. Raske on aru saada, millal ta valmis on.'] },
  viiu: { 14: ['Pool seapekki. Teadsin! Nüüd maksab ta mulle kaks plaastrit, et ma edasi ei ütleks.'] },
  holst: { 14: ['Minu jutluse kohta tuli mandrilt kiri. Selles oli kolm mõtet, mis ei olnud minu omad. Head mõtted.'] },
  rein: { 14: ['Räägitakse, et ma lähen homme kalale. Nüüd pean vist minema.'] },
  kylanaine: { 14: ['Ma ei räägi teistest. Ma räägin ainult nende naabritest.'] },
  miina: { 14: ['Miina ütles Tiiale saladuse. Tiia ütles, et see oli tema oma.'] },
  priidik: { 14: ['Kakskümmend seitse suud ja üks kass. Jutt kasvas igas suus kolm kilo. Arvutasin karu välja.'] },
  kroot: { 14: ['Tuul keerutas mind tantsus kolm korda. Paaril ei jäänud muud teha kui kiita.'] },
  aadu: { 14: ['Tuulikul on uks kõrgel ja trepp ees. Trepi saab ära tõmmata. Mõistlik mees.'] },
  els: { 14: ['Tere hommikust! Karask tuli mäe pealt juba enne kukke.'] },
  madle: { 14: ['Tuulik kohiseb nii, et uni tuleb kaugelt vastu.'] },
  kersti: { 14: ['Uudis kõnnib nüüd jalgsi ja maksab poole vähem. Pühapäeval on tasuta.'] },
  joosep: { 14: ['Lugesin labad üle. Neli. Siis tuul puhus ja ma ei saanud enam kunagi lõpuni.'] },
  toomas: { 14: ['Esimest korda on päriselt tuul. Kahju kohe pahandada.'] },
  polemari: { 14: ['Üks ravitseja mäe tagant müüb salvi. Pool sellest on seapekk, nii et pool mõjub.'] },
  kaarel: { 14: ['Hobune käis mäe taga ja rääkis nüüd kõik ära. Ma ei korda, keegi ei usuks.'] },
  eianna: { 14: ['Pertel kuulis kõrtsis, et ta on kadunud. Ta läks ennast kohe otsima.'] },
  reet: { 13: ['Räägitakse, et nööbid lähevad kalliks. Ma alles mõtlen, kelle käest.', 'Mina ei ütle kellegi kohta midagi. Küsi, kelle kohta.'], 14: ['Nööbid on sama hinnaga. Seda ütlen ma ise ja pangu keegi vastu.', 'Uudiseid on vähem, aga need kaaluvad rohkem.'] },
  kustas: { 13: ['Kuulsin, et sul on hea relv. Või hea laud. Üks neist.', 'Räägi valjemini! Või ära räägi, ma mõtlen ise.'], 14: ['Panen vasara käest, kui keegi räägib. Töö venib, aga karusid on vähem.', 'Laenasin redeli välja. Kassile.'] },
  tiit: { 13: ['Naaber ütles, et sa tuled. Naaber ütles ka, et sa ei tule. Üks kord oli tal õigus.', 'Aidakast on seal. Naabri kast on parem, aga tema ütleb seda minu oma kohta.'], 14: ['Kaks kotti rukist, makstud munadega. Nagu vanasti.', 'Küsisin naabrilt, mis tema ise arvab. Ta istus maha.'] },
  mai: { 13: ['Kuuldavasti see mõjub. Kelle kuuldavasti, seda purgi peal ei ole.', 'Näita keelt. Kuuldavasti oled terve.'], 14: ['Salv maksab nüüd viis krossi. Üks kross läks seapekile.', 'Kaks kotti ukse taga ja mina ei ole kellelegi öelnud! Ainult sulle. Ja kaevu juures.'] }
}; for (const id in U) { const q = T[id] = T[id] || {}; for (const p in U[id]) q[p] = (q[p] || []).concat(U[id][p]); } }

/* ---------- Koodeks ---------- */
const T3 = [1, 25, 75], o = (id, nimi, tapmisi, a, b, c) => { C.olendid[id] = { nimi, tekst: [a, b, c], tapmisi }; };
o('jutukott', 'Jutukott', T3,
  'Väike kott kahel lühikesel jalal. Suu ei ole kinni ja kinni ta seda ei pane.',
  'Igas kotis oli kunagi üks lause. Tee peal pandi sinna juurde, mis parajasti käes oli.',
  'Iil puhub nad täis. Seisa ise tuulevarjus ja lase neil vastu kuhja lennata, siis lõhkevad nad üksteise sülle.');
o('koodimees', 'Koodimees', T3,
  'Peksab pika koodiga vilja, mida ammu enam ei ole. Rütm on hea.',
  'Vilja viia ei olnud kuhugi, sest mäe peale ei tohtinud minna. Peksma harjunud käsi seda ei teadnud.',
  'Tema löök viib sind allatuult. Vaata enne, mis sul selja taga on.');
o('labahull', 'Labahull', T3,
  'Kannab katkist tuulikulaba nagu kilpi ja vaatab selle võre vahelt.',
  'Külas otsustati tuulik ära lõhkuda, et sealt midagi halba ei tuleks. Igaüks jõudis ühe labani ja läks siis häbi pärast mööda.',
  'Eest teda ei löö. Oota iili: tuul keerab laba kaasa ja selg jääb lahti.');
o('molder', 'Mölder', [0, 1, 1],
  'Jahune pealaest saabasteni. Kivi veereb tema järel nagu koer.',
  'Ta jahvatas öösel nendele, kes ei jõudnud ise tulla, ja viis koti ukse taha. Keegi nägi tuulikut käimas.',
  'Seisa kivitõkke taga, kui puhub. Kui ta lõpuks küsib, kes ütles, siis ära löö. Mine vastu tuult tema juurde.');
Object.assign(C.paigad, {
  tuulekyla: { nimi: 'Pealtkuulaja küla', tekst: 'Viis talu künkal, igal katusel puust tuulelipp ja iga aken paokil. Külas teatakse sinust kõike enne, kui sa kohale jõuad.' },
  kuhjamaa: { nimi: 'Kuhjamaa', tekst: 'Rukkihakid seisavad ridades nagu rahvas kirikus. Nende vahel on hea tuult oodata.' },
  veskimagi: { nimi: 'Seitsme tuuliku mägi', tekst: 'Kuus tuulikut seisab ja üks käib. Kes tuulikut sabast keerab, sellele tuleb tuul järele.' },
  suurtuulik: { nimi: 'Suur tuulik', tekst: 'Mäe tipp, kus puhub alati. Kivist tõkked laoti kunagi selleks, et mölder trepist alla saaks.' }
});
Object.assign(C.sundmused, {
  oojahu: { nimi: 'Tuulik käib öösel', aeg: 'Sügis 1710', alates: 12, kui: { voi: [{ yl: 'tuul', etapp: ['molder', 'trepp', 'tagasi', 'kott'] }, { on: ['peatykk13_labi'] }] }, tekst: 'Haigetes taludes ei jaksanud keegi veskile minna. Igal hommikul oli mõne ukse taga kott jahu. Keegi ei koputanud ja keegi ei küsinud.' },
  karujutt: { nimi: 'Kuidas kassist karu sai', aeg: 'August 1712', alates: 13, tekst: 'Kass istus katusel. Kolmandas suus oli ta juba mäger ja viiendas karu. Kirikut selles külas ei ole.' }
});
C.inimesed.jaak = { nimi: 'Jahu-Jaak', lood: [{ alates: 13, tekst: 'Mölder, kes tahtis, et temast ei räägitaks, ja sai selle eest kaks aastat juttu. Jahvatab nüüd päeval.' }] };
C.inimesed.reet = { nimi: 'Räägitakse-Reet', lood: [{ alates: 13, tekst: 'Teadis kõigi kohta kõike ja enda ukse taha jäetud kotist ei rääkinud kellelegi. Siis rääkis ja oma nime all.' }] };
C.inimesed.kustas = { nimi: 'Kuulsin-Kustas', lood: [{ alates: 13, tekst: 'Kuulis poolt ja sepistas teise poole ise. Tegi kassist mägra kaaluga karu, sest katus pidi nagisema.' }] };
C.inimesed.tiit = { nimi: 'Naabri-Tiit', lood: [{ alates: 13, tekst: 'Ütles elus esimest korda lause, mida naaber ei olnud enne öelnud. See käis saiade kohta.' }] };
C.inimesed.mai = { nimi: 'Kuuldavasti-Mai', lood: [{ alates: 12, kui: { on: ['siim_labi'] }, tekst: 'Usaldas oma ainsa saladuse kotile. Retsept on nüüd teada ja salvi ostetakse rohkem kui enne.' }] };
return true;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

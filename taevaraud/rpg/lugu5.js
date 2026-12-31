'use strict';
/* Taevaraud, 11. peatükk „Peotäis vaske“ (rpg/MAAILM5.md): sammud, jutud, kirjad, asjad, boss, nimega koletised, koodeks ja ütlused. Tegevus on mandril, Kellata külas ja selle ümber aprillis 1712.
   Kuju ja reeglid on failis lugu.js. Tekstid on ainult siin, kavandis neid ei korrata.
   LUKK. Kõik on funktsiooni L.peatykk11() sees ja lisandub tabelitesse alles siis, kui see kutsutakse: alade fail (osa 3) kutsub selle laadimisel. Kuni kutsujat ei ole, lõpeb lugu 10. peatükiga nagu enne. Teine kutse ei tee midagi.
   KELL on paigutuse kirje väljaga kell: 1. Teda lüüakse nagu vaenlast (sim-kell.js) ja sündmus { k: 'kell', id } loeb nagu asja kasutamine; vaenlase helin ei loe.
   KEEL. Viimase sõna ütleb ainult boss.sona. Enne seda tohib seda, et Pisikest ei maetud, ainult aimata (leib samal hommikul, arveraamat); otse ei ütle seda keegi. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.lugu = R.lugu || {};
L.peatykk11 = () => {
if (L.ylesanded.vask || !L.ylesanded.oled) return false;      // 11. peatükk algab sealt, kus 10. lõpeb
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), D = L.dialoogid, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };
const PEA11 = L.PEA[11] = 115000, KORV11 = L.KORV[11] = 34000, C = L.koodeks;

/* ---------- Tiitelkaart ---------- */
L.peatykid.push({ nr: 11, yl: 'vask', nimi: 'Peotäis vaske',
  tekst: 'Kolm kella maeti sõja eest maha. Sellest ajast ei tea keegi, mis kell on.',
  kokkuvote: 'Vanaema ja Köster on tornis tagasi. Pisikesest räägitakse nüüd valju häälega ja ka sellest, kui hea see leib oli.' });

/* ---------- Kellata küla rahvas ---------- */
lisa('tegelased', {
  els: { nimi: 'Hommiku-Els', amet: 'perenaine', vanus: 36, ala: 'kellakyla', koht: 'els', teenused: ['pood'],
    kirjeldus: 'Ütleb igal ajal tere hommikust. Puder on tal alati soe.' },
  madle: { nimi: 'Magama-Madle', amet: 'perenaine', vanus: 52, ala: 'kellakyla', koht: 'madle', teenused: ['ravi'],
    kirjeldus: 'Räägib sosinal, et keegi üles ei ärkaks. Peale tema ei maga seal kedagi.' },
  kersti: { nimi: 'Pühapäeva-Kersti', amet: 'perenaine', vanus: 41, ala: 'kellakyla', koht: 'kersti', teenused: ['aidakast'],
    kirjeldus: 'Kannab juba teist nädalat kirikukleiti ja istub ainult tooli serval.' },
  joosep: { nimi: 'Kiige-Joosep', amet: 'kiigevanem', vanus: 9, ala: 'kellakyla', koht: 'kiik', teenused: [],
    kirjeldus: 'Otsustab, kes kiigele saab. Alla ei tule ta ise peaaegu kunagi.' },
  valaja: { nimi: 'Kellavalaja', amet: '', vanus: 0, ala: 'valukoda', koht: 'ahi', teenused: [], kunst: 'kellavalaja', kui: { voi: [{ yl: 'vask', etapp: ['leib', 'tagasi', 'kiigele'] }, { on: ['peatykk11_labi'] }] },
    kirjeldus: 'Tunneb iga kella hääle järgi. Inimeste nimesid ta ei mäleta.' }
});

/* ---------- Ülesanded ---------- */
lisa('ylesanded', {
  vask: { nimi: 'Peotäis vaske', peatykk: 11, pea: 1, etapid: [
    { id: 'priidik', tekst: 'Räägi Rannaküla vanema Priidikuga.', siht: { k: 'raagi', npc: 'priidik' } },
    { id: 'kellakyla', tekst: 'Koputa Kellata külas kolme talu aknale ja küsi, mis kell on.', lyhi: 'Küsi kolmest talust, mis kell on.', siht: { k: 'leia', asi: 'mis_kell', n: 3 } },
    { id: 'kiik', tekst: 'Räägi suure kiige juures Kiige-Joosepiga.', siht: { k: 'raagi', npc: 'joosep' } },
    { id: 'augud', tekst: 'Mine kellaaukude juurde ja löö kaevajate söögikella.', lyhi: 'Löö kellaaukude juures söögikella.', siht: { k: 'kasuta', obj: 'soogikell' } },
    { id: 'vanaema', tekst: 'Leia metsast Vanaema. Maa-alused kogunevad sinna, kus ta on.', lyhi: 'Leia metsast Vanaema.', siht: { k: 'kasuta', obj: 'vanaema_koht' } },
    { id: 'koster', tekst: 'Otsi Köstrit vaiksest tapulist.', siht: { k: 'kasuta', obj: 'kostri_koht' } },
    { id: 'raamat', tekst: 'Loe tapulis kiriku arveraamatut.', siht: { k: 'loe', kiri: 'arveraamat' } },
    { id: 'valaja', tekst: 'Leia valukojast Kellavalaja. Pea vastu, pane leib ahju ette ja jää tema kõrvale.', lyhi: 'Leia valukojast Kellavalaja.', siht: { k: 'tapa', t: 'kellavalaja', n: 1 } },
    { id: 'leib', tekst: 'Istu Kellavalajaga ahju ette.', siht: { k: 'kasuta', obj: 'ahju_ees' } },
    { id: 'tagasi', tekst: 'Räägi Kellata külas Pühapäeva-Kerstiga.', siht: { k: 'raagi', npc: 'kersti' } },
    { id: 'kiigele', tekst: 'Mine suure kiige juurde.', siht: { k: 'kasuta', obj: 'kiige_ees' } } ],
    tasu: { xp: PEA11, taaler: 11000, ese: 'relv' } },
  pyhapaev: { nimi: 'Kolm pühapäeva', peatykk: 11, andja: 'kersti', etapid: [
    { id: 'leivad', tekst: 'Söö igas talus tükk pühadeleiba.', siht: { k: 'leia', asi: 'pyhaleib', n: 3 } },
    { id: 'kersti', tekst: 'Räägi Pühapäeva-Kerstiga.', siht: { k: 'raagi', npc: 'kersti' } } ],
    tasu: { xp: KORV11, taaler: 3600 } },
  vaikne: { nimi: 'Pool lööki hiljem', peatykk: 11, andja: 'madle', etapid: [
    { id: 'hinrik', tekst: 'Leia tapulist see, kelle käsikell jääb alati hiljaks.', siht: { k: 'tapa', t: 'hilineja', n: 1 } },
    { id: 'madle', tekst: 'Räägi Magama-Madlega.', siht: { k: 'raagi', npc: 'madle' } } ],
    tasu: { xp: KORV11, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Ta ei ole kuri, ta teeb tööd. Talle öeldi sama, mis lastele, ja tema jäi seda uskuma ---------- */
lisa('bossid', {
  kellavalaja: { nimi: 'Kellavalaja', ala: 'valukoda', kutsutakse: 'Kellavalaja', toeline: null, vihjed: [], kordus: 'peatykk11_labi',
    tekstEnne: '„Tasa. Ta on kohe valmis.“',
    tekstHyyd: 'Ta ei tõsta silmi. Kõrv on tal vormi vastas.',
    tekstParast: 'Haamer jääb maha. Ta istub ahju ette ja vormid jahtuvad ükshaaval. Esimest korda ei löö ta neid katki.',
    opetus: { kes: 'mina', tekst: 'Ta ootab vastust. Panen leiva ahju ette ja jään tema kõrvale.' },
    sona: { kes: 'mina', tekst: '„Sõime ära,“ ütled sa.' },
    jargud: [
      { nimi: 'Valab', tekst: '„Vaske on mul peotäis. Igal ööl sama peotäis.“' },
      { nimi: 'Kumb enne', tekst: '„Kuula nüüd! Kui ta on maa sees, siis ta vastab.“' },
      { nimi: 'Hääl ei ole õige', tekst: '„See ei ole tema. See ei ole ka tema.“' } ],
    voitluses: ['„Vanaema vastab mulle maa seest. Köster ka, natuke hiljem. Pisike ei vasta.“', '„Mulle öeldi, et maeti. Ma küsisin, kui sügavale.“', '„Ta oli nii kerge, et teda kanti kaenla all.“', '„Hommikul on hääl alati vale. Siis teen uue.“'],
    tekstEnne2: '„Täna valan ma lehmakella. Võid kuulata.“',
    voitluses2: ['„Lehmale sobib iga hääl. Hea klient.“', '„Leib on riiulil. Kõva, aga aus.“', '„Kuulsid Köstrit? Ikka hiljaks.“'],
    tekstParast2: 'Ta riputab uue kella ukse kohale. Hääl on vale. Seekord jätab ta kella rippuma.' }
});
lisa('nimegaKoletised', {
  kolmeaugu: { nimi: 'Kolme augu peremees', t: 'maaalune', ala: 'kellamets', koht: 'kolmauku', lause: 'Kopsimist on kuulda kolmest august korraga. Kahes on ainult kaja.', tekst: 'Ta kolis iga kord, kui keegi tema katusesse augu kaevas. Nüüd on tal kolm maja ja ühelgi ei ole lage.' },
  hilineja: { nimi: 'Poollöögi Hinrik', t: 'kellalooja', ala: 'tapul', koht: 'trepp', kaasa: 'maaalune', kaaslased: [2, 4], lause: 'Käsi tõuseb õigel ajal. Kell tuleb natuke hiljem.', tekst: 'Köster, kelle järgi kell nime sai. Sel ööl peatas ta vankri, et kella veel viimast korda lüüa. Nii läkski valgeks.' }
});

/* ---------- Nimega esemete lood (esemed ise tulevad osas 5: loot5.js). 1. osa saab leides, 2. ja 3. osa avab tegu ---------- */
lisa('esemed', {
  vanaematila: ['Suure kella tila. Peenem ots on nööriga üle mähitud, et käsi ei libiseks.',
    'Üks külg on siledaks löödud ja teine nagu uus. Vanaema lõi alati ühelt poolt.',
    'Kui sellega vastu maad lüüa, vastab maa. Siis on kõik natuke aega vait nagu kirikus.'],
  korvatagusemyts: ['Müts, mille kõrvalapid on kuklasse seotud, et kõik oleks kuulda.',
    'Kandja kaevas öösel. Päeval kaevasid samas kohas naabrid ja kõik imestasid, kes seda auku suuremaks teeb.',
    'Voodri sees on tükk savi. Kõrva ääres on sellest kuulda, kes maa all parajasti kõnnib.'],
  kostrikell: ['Käsikell, mille tila on natuke lühem, kui peaks.',
    'Hinrik tegi selle ise. Kellasid, mis tema järele ootaksid, valmis kujul ei müüdud.',
    'Madle teadis selle järgi, millal suppi tõsta: kuulis kella, luges kolmeni ja uks käis.'],
  kaheleivapoll: ['Nahkpõll kahe taskuga. Kumbki tasku on täpselt leiva suurune.',
    'Valaja sai ka oma kaks leiba. Ta küsis, mille eest, ja kõik hakkasid rääkima ilmast.',
    'Ühes taskus on raasud. Teine on puhtaks pühitud, nagu oleks seda kellelegi hoitud.'] });

/* ---------- Kirjad ja asjad ---------- */
const kiri = (id, nimi, o, read) => { L.kirjad[id] = { nimi, tekst: read.join('\n') }; L.paigutus.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('arveraamat', 'Kiriku arveraamat', { ala: 'tapul', koht: 'raamat', p: 'kast' }, [
  'NOVEMBER 1708. ÖÖSEL METSA VIIDUD: VANAEMA. MEHI KUUS.',
  'ÖÖSEL METSA VIIDUD: KÖSTER. KOHALE EI JÕUTUD.',
  'SAADUD KAHEKSA KOTTI RUKIST. MILLE EEST, EI OLE KIRJAS.',
  'JAGATUD KAKS LEIBA MAJALE. LASTELE ÖELDUD: KÕIK KOLM ON MAETUD.',
  'LEHTEDE VAHEL ON KUIVANUD LEIVAKANNIKAS. SERVALE KIRJUTATUD: MINU OMA JÄI SÖÖMATA. HINRIK, KÖSTER.']);
kiri('augulaud', 'Kaevajate laud', { ala: 'kellamets', koht: 'laager', p: 'silt' }, [
  'SIIN ON JUBA KAEVATUD.',
  'TEISE NOAGA: SIIN KA.',
  'KOLMANDAGA: LEIDSIN RAUDA! SEE OLI LABIDAS.',
  'KÕIGE ALL: SÖÖME SEAL, KUS AUKE EI OLE.']);
kiri('valuseinal', 'Valaja märkmed seinal', { ala: 'valukoda', koht: 'sein', p: 'silt', silt: 'Söega täis kirjutatud sein' }, [
  'VANAEMA: HÄÄL NAGU KEEGI KUTSUKS SÖÖMA.',
  'KÖSTER: HÄÄL NAGU VASTUS TEISEST TOAST.',
  'PISIKE: HÄÄL NAGU LAPS, KES LOEB KOLMENI JA JÄTAB KAHE VAHELE.',
  'SELLE ALL ON KRIIPSUD, VIIEKAUPA, PÕRANDANI VÄLJA.']);
const ETAPP = (...e) => ({ yl: 'vask', etapp: e });
L.paigutus.push(
  { ala: 'kellakyla', id: 'aken_els', koht: 'els_aken', p: 'aken', v: 1, asi: 'mis_kell', tegu: 'kasuta', silt: 'Hele aken', dialoog: 'aken_els', kui: ETAPP('kellakyla') },
  { ala: 'kellakyla', id: 'aken_madle', koht: 'madle_aken', p: 'aken', v: 2, asi: 'mis_kell', tegu: 'kasuta', silt: 'Pime aken', dialoog: 'aken_madle', kui: ETAPP('kellakyla') },
  { ala: 'kellakyla', id: 'aken_kersti', koht: 'kersti_aken', p: 'aken', v: 3, asi: 'mis_kell', tegu: 'kasuta', silt: 'Pühitud aken', dialoog: 'aken_kersti', kui: ETAPP('kellakyla') },
  { ala: 'kellamets', id: 'soogikell', koht: 'laager', p: 'puukell', kell: 1, tegu: 'kasuta', silt: 'Söögikell', kui: ETAPP('augud'), tekst: 'Metsast ei vasta keegi. Vastab maa. Löö kella ja astu eemale.' },
  { ala: 'kellamets', id: 'vanaema_koht', koht: 'vanaema', p: 'labidad', tegu: 'kasuta', silt: 'Labidad püsti maas', dialoog: 'vanaema_koht', kui: ETAPP('vanaema') },
  { ala: 'tapul', id: 'kostri_koht', koht: 'koster', p: 'lahtine_muld', tegu: 'kasuta', silt: 'Lahtine muld põranda all', dialoog: 'kostri_koht', kui: ETAPP('koster') },
  { ala: 'valukoda', id: 'ahju_ees', koht: 'ahi', p: 'valuahi', tegu: 'kasuta', silt: 'Koht ahju ees', dialoog: 'ahju_ees', kui: ETAPP('leib') },
  { ala: 'kellakyla', id: 'kiige_ees', koht: 'kiik', p: 'kiik', tegu: 'kasuta', silt: 'Suur kiik', dialoog: 'kiige_ees', kui: ETAPP('kiigele') },
  { ala: 'kellakyla', id: 'kiik_parast', koht: 'kiik', p: 'kiik', tegu: 'kasuta', kordub: 1, silt: 'Suur kiik', kui: { on: ['peatykk11_labi'] }, tekst: 'Kiigel tehakse sulle ruumi. Loetakse ikka kolmeni ja kolmas on leib.' },
  { ala: 'kellakyla', id: 'leib_els', koht: 'els_laud', p: 'pyhaleib', v: 1, asi: 'pyhaleib', tegu: 'kasuta', silt: 'Elsi pühadeleib', kui: { yl: 'pyhapaev', etapp: 'leivad' }, tekst: 'Köömnetega. Els vaatab mujale ja loeb samal ajal, mitu viilu sa võtad.' },
  { ala: 'kellakyla', id: 'leib_madle', koht: 'madle_laud', p: 'pyhaleib', v: 2, asi: 'pyhaleib', tegu: 'kasuta', silt: 'Madle pühadeleib', kui: { yl: 'pyhapaev', etapp: 'leivad' }, tekst: 'Koorik on kõva. Kõrval on teine taldrik, kellelegi, kes hiljaks jääb.' },
  { ala: 'kellakyla', id: 'leib_kersti', koht: 'kersti_laud', p: 'pyhaleib', v: 3, asi: 'pyhaleib', tegu: 'kasuta', silt: 'Kersti pühadeleib', kui: { yl: 'pyhapaev', etapp: 'leivad' }, tekst: 'Kõige ilusam. Kersti pani sulle noa valmis ja läks ise igaks juhuks välja.' }
);

/* ################# Jutud ################# */
d('priidik_pyhapaev', 'priidik', { kui: { yl: 'vask', etapp: 'priidik' }, tahtsus: 100 }, [
  ['priidik', 'Kellata külas on juba teist nädalat pühapäev.'],
  ['mina', 'Kuidas see käib?'],
  ['priidik', 'Viisin neile lamba tagasi. Ühes talus sooviti mulle head ööd ja teises tere hommikust. Kolmandas kästi kiirustada, muidu jääme kirikusse hiljaks.'],
  ['mina', 'Mida sa siis tegid?'],
  ['priidik', 'Panin lamba kolmanda talu õue ja tulin kiiresti ära. Koju jõudes oli mul tükk aega endal ka segane.'],
  ['priidik', 'Nende kellad maeti sõja eest maha, kõik kolm. Kui sa leiad kasvõi ühe, siis on neil jälle esmaspäev.'] ]);
d('aken_els', 'jutustaja', { kui: { yl: 'vask', etapp: 'kellakyla' }, tahtsus: 100 }, [
  ['jutustaja', 'Toas on hele. Laud on kaetud ja pudrust tõuseb auru.'],
  ['els', 'Tere hommikust! Varakult liikvel.'],
  ['mina', 'Mis kell teil on?'],
  ['els', 'Hommik. Meil on kogu aeg hommik. Siis ei pea keegi eelmisele õhtule mõtlema.'] ]);
d('aken_madle', 'jutustaja', { kui: { yl: 'vask', etapp: 'kellakyla' }, tahtsus: 100 }, [
  ['jutustaja', 'Luugid on kinni. Prao vahelt paistab üks küünal ja kaks taldrikut.'],
  ['madle', 'Tasem. Siin magatakse.'],
  ['mina', 'Mis kell teil on?'],
  ['madle', 'Hiline. Mees läks välja ja jõuab kohe tagasi. Nii kaua ma küünalt ära ei kustuta.'],
  ['mina', 'Millal ta läks?'],
  ['madle', 'Täna õhtul. See on üks pikk õhtu.'] ]);
d('aken_kersti', 'jutustaja', { kui: { yl: 'vask', etapp: 'kellakyla' }, tahtsus: 100 }, [
  ['jutustaja', 'Aknalaual on kolm paari kirikukingi reas, läikima löödud ja kandmata.'],
  ['kersti', 'Tööriietes! Pühapäeval!'],
  ['mina', 'Eile oli teil ka pühapäev.'],
  ['kersti', 'Oli jah. Pühapäeva lõpetab kell. Meil ei ole kell löönud.'],
  ['kersti', 'Mina arvestan nii: kuni ta ei löö, tööd teha ei tohi. Küürida tahaks küll juba.'] ]);
d('joosep_kiik', 'joosep', { kui: { yl: 'vask', etapp: 'kiik' }, tahtsus: 100 }, [
  ['joosep', 'Vanaema! Köster! Pisike!'],
  ['jutustaja', 'Kolmanda nime peal tõstavad kõik lapsed kiigel jalad üles.'],
  ['mina', 'Keda te loete?'],
  ['joosep', 'Kellasid. Vanaema on kõige suurem. Köster hüüab alati natuke hiljem. Pisike on väike.'],
  ['mina', 'Ja miks jalad üles?'],
  ['joosep', 'Pisike on ju maa sees. Et talle pähe ei astuks.'] ],
  [{ t: 'Kes ta sinna pani?', viib: 'joosep_kiik_2' }]);
d('joosep_kiik_2', 'joosep', { alam: 1, tegu: { lipp: 'kellad_teada' } }, [
  ['joosep', 'Suured. Öösel. Hommikul öeldi, et kõik kolm on metsa maetud, ja siis sai leiba. Nii palju ei ole enne ega pärast saanud.'],
  ['mina', 'Kas keegi on neid otsinud?'],
  ['joosep', 'Kõik on. Isa on käinud üheksa korda. Meil on metsas üheksa auku ja kodus ei ole ühtegi labidat.'],
  ['joosep', 'Seal on puu küljes söögikell. Löö seda, siis tulevad kaevajad sööma. Kui seal veel keegi on.'] ]);
d('vanaema_koht', 'jutustaja', { kui: { yl: 'vask', etapp: 'vanaema' }, tahtsus: 100 }, [
  ['jutustaja', 'Siin ei ole ühtegi auku. Rohi on lapikuks istutud ja täis leivaraasukesi. Kõik on siin puhkamas käinud.'],
  ['jutustaja', 'Koputad labidaga maa peale kolm korda. Maa alt koputatakse kolm korda vastu.'],
  ['mina', 'Kas ta on siin?'],
  ['jutustaja', 'Üks koputus. Siis tõuseb mullast suur vasest serv. Altpoolt lükatakse, paljude väikeste kätega.'],
  ['mina', 'Te teadsite kogu aeg.'],
  ['jutustaja', 'Maa alt kostab midagi, mis võib olla naer. Keegi ei olnud ju küsinud.'] ]);
d('kostri_koht', 'jutustaja', { kui: { yl: 'vask', etapp: 'koster' }, tahtsus: 100 }, [
  ['jutustaja', 'Torni põrandalauad on lahti ja nende all on pehme muld. Kell on otse selle koha all, kus ta enne rippus.'],
  ['mina', 'Ta ei jõudnudki metsa.'],
  ['jutustaja', 'Lauale on noaga lõigatud: LÄHEB VALGEKS. KÖSTER JÄI HILJAKS. MATAME SIIA.'],
  ['jutustaja', 'Koputad sõrmega vastu vaske. Kell vastab, aga natuke hiljem, kui peaks.'],
  ['mina', 'Ja kus on Pisike?'],
  ['jutustaja', 'Kolmandat auku siin ei ole. Seina ääres on kirstu peal kiriku arveraamat. Midagi on selle vahel, nii et kaaned ei lähe kinni.'] ]);
d('ahju_ees', 'jutustaja', { kui: { yl: 'vask', etapp: 'leib' }, tahtsus: 100 }, [
  ['valaja', 'Mitu leiba tema eest saadi?'],
  ['mina', 'Kaks majale.'],
  ['valaja', 'Kas kõigile jätkus?'],
  ['mina', 'Kõigile.'],
  ['jutustaja', 'Ta murrab kannika pooleks, annab suurema poole sulle ja närib enda oma kaua.'],
  ['valaja', 'Siis kostis ta üle terve küla. Rohkem ei saa ühelt kellalt tahta.'] ]);
d('kersti_esmaspaev', 'kersti', { kui: { yl: 'vask', etapp: 'tagasi' }, tahtsus: 100 }, [
  ['kersti', 'Kaks kella on tornis tagasi. Meie tõmbasime nöörist ja keegi lükkas maa alt. Ma ei vaadanud, kes.'],
  ['kersti', 'Vanaema lõi ja natuke hiljem Köster. Võtsin kohe harja kätte, sest nüüd on esmaspäev.'],
  ['mina', 'Kolmandat ei tule.'],
  ['kersti', 'Ma tean. Mina lõikasin selle leiva lahti. Lugesin viilud üle, et kõik saaksid ühepalju.'],
  ['mina', 'Lapsed tõstavad kiigel ikka veel jalad üles.'],
  ['kersti', 'Ma näen seda aknast iga päev. Kutsun Elsi ja Madle ka. Seda peab ütlema mitmekesi.'] ]);
d('kiige_ees', 'jutustaja', { kui: { yl: 'vask', etapp: 'kiigele' }, tahtsus: 100, tegu: { lipp: 'peatykk11_labi' } }, [
  ['jutustaja', 'Kolm perenaist seisavad kiige ees. Kersti räägib kõik ära, ka selle, et leib oli soe ja väga hea.'],
  ['joosep', 'Kas kõigil sai kõht täis?'],
  ['els', 'Sai. Sel hommikul sai.'],
  ['joosep', 'Siis on ta meil kõigil sees.'],
  ['jutustaja', 'Kiik läheb uuesti hoogu. Vanaema, Köster, leib. Kolmanda peal ei tõsta enam keegi jalgu.'],
  ['jutustaja', 'Õhtul lööb kaks kella ja nende järel on vaikus, mis on täpselt ühe väikese kella pikkune. Siis läheb terve küla korraga magama.'] ]);

/* Kõrvallood */
d('kersti_leivad', 'kersti', { kui: { on: ['kellad_teada'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'pyhapaev' } }, [
  ['kersti', 'Meil on kolmes talus pühadeleib laual. Minul on pühad täna, Elsil olid eile ja Madlel tulevad siis, kui mees koju jõuab.'],
  ['mina', 'Millal te siis sööte?'],
  ['kersti', 'Ei söögi. Üksi pühi pidada ei sobi ja koos ei saa me päeva kokku.'],
  ['kersti', 'Söö sina igast leivast tükk. Kui kõik kolm on alustatud, siis on pühad käes. Tagasi neid enam ei liimi.'] ]);
d('kersti_leivad_lopp', 'kersti', { kui: { yl: 'pyhapaev', etapp: 'kersti' }, tahtsus: 60 }, [
  ['kersti', 'Kelle oma oli kõige parem?'],
  ['mina', 'Maitse oli kõigil sama.'],
  ['kersti', 'Juuretis on meil ühine. See on ühest vanast leivast, mille me kolmekesi pooleli jätsime.'],
  ['jutustaja', 'Kolm lauda tõstetakse õuele kokku. Üks sööb hommikust, teine õhtust ja kolmas kirikukleidis. Süüakse kõik ära.'] ]);
d('madle_mees', 'madle', { kui: { on: ['kellad_teada'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'vaikne' } }, [
  ['madle', 'Minu Hinrik oli köster. Ta jäi kõigega pool lööki hiljaks. Sellepärast pandi keskmisele kellale ka nimeks Köster.'],
  ['mina', 'Kas ta läks kelli matma?'],
  ['madle', 'Läks ja lubas supiks tagasi olla. Küünal põleb. Kui ma selle ära puhun, siis on ta päriselt hiljaks jäänud.'],
  ['madle', 'Tapulis käib öösiti käsikell, iga löök natuke liiga hilja. Kui sa teda näed, siis ütle, et supp on soe.'] ]);
d('madle_mees_lopp', 'madle', { kui: { yl: 'vaikne', etapp: 'madle' }, tahtsus: 60 }, [
  ['mina', 'Ütlesin talle, et supp on soe.'],
  ['madle', 'Mis ta vastas?'],
  ['mina', 'Alguses mitte midagi. Natukese aja pärast noogutas.'],
  ['madle', 'Siis oli see tema.'],
  ['jutustaja', 'Madle tõstab mõlemasse taldrikusse suppi ja sööb enda oma ära. Siis loeb ta kolmeni ja puhub küünla ära. Sulle annab ta kolm taevaraua kildu. Need hoidsid seni Hinriku tooli sirgelt.'] ]);

/* ---------- Ütlused: 11 on ka 10. peatüki järel kehtiv number (lugu4.js), read lisanduvad sinna; 12 pärast seda ---------- */
{ const T = L.jutudPeatykis = L.jutudPeatykis || {}, U = {
  ell: { 12: ['Öösel kostis üle vee kaks kella. Kolmanda koha peal lugesin silmuseid.', 'Kolmest kellast kaks. Meie arvestuse järgi on see palju.'] },
  laas: { 12: ['Vask ja natuke tina. Kuulen siia, kui valaja kopsib. Ta ei vihasta enam metalli peale.'] },
  viiu: { 12: ['Näljatalvel ei ole häid otsuseid. On need, mille järel keegi hommikul üles tõuseb.'] },
  holst: { 12: ['Kirikukell leiva vastu. Õpetajana peaksin ma selle kohta midagi ütlema. Mõtlen kolmandat päeva ja ikka tuleb pähe ainult aamen.'] },
  rein: { 12: ['Kaheksa kotti rukist kella eest! Mina oleksin saanud kümme. Ja siis ei oleks ma enam öösiti maganud.'] },
  kylanaine: { 12: ['Neil seal on nüüd esmaspäev. Võtsin igaks juhuks pesu ette, et mitte maha jääda.'] },
  miina: { 12: ['Miina loeb sõrmedel kolmeni ja pistab kolmanda sõrme suhu.'] },
  priidik: { 12: ['Kellata külas on nüüd neljapäev. Meil ka. Nii hästi ei ole me naabritega kunagi läbi saanud.', 'Lammas tuli tagasi. Ta käib nüüd kella järgi.'] },
  kroot: { 12: ['Käisin nende kiigel. Kuuskümmend neli aastat vana, seelik lehvis ja karjusin kolmanda peal, et leib!'] },
  aadu: { 12: ['Tegin torni kaks uut konksu. Kolmas vana konks jäi alles. Keegi ei palunud, ma lihtsalt ei võtnud seda ära.'] },
  els: { 11: ['Tere hommikust!', 'Puder on soe. Meil on alati just hommikusöök.'], 12: ['Käisin eile õhtul magamas. Olin unustanud, kui hea see on.', 'Tere hommikust! Seekord on päriselt ka.'] },
  madle: { 11: ['Tasem. Astu varvastel.', 'Head ööd. Uks on lahti, aga see ei ole sinu jaoks.'], 12: ['Magasin välja. Kass ka.', 'Els käib nüüd õhtuti siin istumas. Varem ei sattunud meil õhtu ühele ajale.'] },
  kersti: { 11: ['Pühapäeval nõeluda ei tohi. Sukkadel on augud ja mul on käed süles.', 'Istu, aga ära midagi kasulikku tee.'], 12: ['Esmaspäev oli väga hea päev. Teisipäev ka. Reedet ma alles ootan.', 'Nõelusin üheksa paari sukki. See oli pikk pühapäev.'] },
  joosep: { 11: ['Suured kaevavad ja meie loeme. Leidnud ei ole veel kumbki.', 'Sina võid ka kiigele tulla. Aga jalad üles, kui ma ütlen!'], 12: ['Vanaema, Köster, leib!', 'Küsisin, kas Köster oleks ka hea olnud. Öeldi, et teda ei proovitud.'] }
}; for (const id in U) { const q = T[id] = T[id] || {}; for (const p in U[id]) q[p] = (q[p] || []).concat(U[id][p]); } }

/* ---------- Koodeks ---------- */
const T3 = [1, 25, 75], o = (id, nimi, tapmisi, a, b, c) => { C.olendid[id] = { nimi, tekst: [a, b, c], tapmisi }; };
o('maaalune', 'Maa-alune', T3,
  'Elavad meie all, jalad vastu meie jalgu. Meie põrand on neile lagi.',
  'Nad kuulevad kõike, mida maa peal tehakse, ka seda, mida tehakse öösel ja salaja. Küsida tasub viisakalt.',
  'Löö kella ja astu eemale: nad kogunevad kella juurde. Kui sa hetke vaikselt seisad, ei tea nad enam, kus sa oled.');
o('kellalooja', 'Kellalööja', T3,
  'Külamees käsikellaga. Ta käib pimedate järel ja ütleb neile, kus keegi on.',
  'Kui kirikukellad ära viidi, käis igal õhtul keegi käsikellaga majast majja. Mõni neist on siiani teel.',
  'Löö teda siis, kui ta käe tõstab: kell kukub talle endale jalge ette. Kui sa nii kaugele ei ulatu, põika ringist läbi.');
o('savivorm', 'Savivorm', T3,
  'Kella vorm, mis on ahju äärest minema kõndinud. Seest on ta soe ja tühi.',
  'Vorm teab täpselt, milline kell temast tulema pidi. Nüüd otsib ta midagi, mida endasse valada.',
  'Savist läheb löök vaevalt läbi. Löö tema juures kella: esimene ring teeb savile prao ja teine võtab selle maha.');
o('kellavalaja', 'Kellavalaja', [0, 1, 1],
  'Valas kolm kella ja teab neid hääle järgi. Kahte kuuleb ta maa seest siiani.',
  'Talle öeldi sama, mis lastele. Ta läks metsa ja pani kõrva vastu maad, igal õhtul, terve talve.',
  'Jõua uue kella juurde enne teda. Kaks ringi korraga panevad ta seisma. Lõpus ei ole vaja lüüa: pane leib ahju ette ja jää kõrvale.');
Object.assign(C.paigad, {
  kellakyla: { nimi: 'Kellata küla', tekst: 'Ühes aknas on hommik, teises öö ja kolmandas pühapäev. Keegi ei eksi. Nad ei ole lihtsalt kokku leppinud.' },
  kellamets: { nimi: 'Kellaaugud', tekst: 'Sajad augud ja iga augu serval labidas. Kellad maeti nii salaja, et matjad ise otsivad neid kõige usinamalt.' },
  tapul: { nimi: 'Vaikne tapul', tekst: 'Puust kellatorn seisab kirikust eemal. Kellade asemel on tuvid. Iga täistunni ajal lendavad nad välja, vanast harjumusest.' },
  valukoda: { nimi: 'Valukoda', tekst: 'Ahi ei ole siin kustunud ühelgi ööl. Põrand läikib kildudest ja iga kild on olnud peaaegu õige.' }
});
Object.assign(C.sundmused, {
  kelladmetsa: { nimi: 'Kellad viiakse ära', aeg: 'November 1708', alates: 10, kui: { voi: [{ yl: 'vask', etapp: ['augud', 'vanaema', 'koster', 'raamat', 'valaja', 'leib', 'tagasi', 'kiigele'] }, { on: ['peatykk11_labi'] }] }, tekst: 'Sõjavägi valas kirikukelladest suurtükke. Kellata küla võttis enda omad ühel ööl tornist maha. Hommikul öeldi kõigile, et need on metsas ja maa sees.' },
  kaksleiba: { nimi: 'Kaks leiba majale', aeg: 'November 1708', alates: 11, tekst: 'Kõige väiksem kell anti ära kaheksa koti rukki eest. Igasse majja sai kaks leiba. Kõik arvasid, mille eest, ja keegi ei öelnud seda teisele.' }
});
C.inimesed.valaja = { nimi: 'Kellavalaja', lood: [{ alates: 11, tekst: 'Valas igal ööl Pisikest uuesti ja ootas, et maa vastaks. Nüüd valab ta lehmakelli. Need ei pea kellegi moodi kõlama.' }] };
C.inimesed.els = { nimi: 'Hommiku-Els', lood: [{ alates: 10, kui: { on: ['kellad_teada'] }, tekst: 'Jäi sellesse hommikusse, kui majas oli kaks leiba. Seda ta kellelegi ei rääkinud. Ta ainult kattis iga päev laua.' }] };
C.inimesed.madle = { nimi: 'Magama-Madle', lood: [{ alates: 10, kui: { on: ['vaikne_labi'] }, tekst: 'Ootas meest supiga nii kaua, et õhtu ei saanudki läbi. Hinrik jõudis lõpuks kohale, nagu alati, pool lööki hiljem.' }] };
C.inimesed.kersti = { nimi: 'Pühapäeva-Kersti', lood: [{ alates: 11, tekst: 'Lõikas mõlemad leivad lahti ja luges viilud üle. Sellepärast mäletas tema kõige paremini, mitu neid oli.' }] };
C.inimesed.joosep = { nimi: 'Kiige-Joosep', lood: [{ alates: 10, kui: { on: ['kellad_teada'] }, tekst: 'Pani kiigel lugemise käima, et väiksemad ei unustaks kellade nimesid. Ta oli siis kuueaastane ja ise kõige väiksem.' }] };
return true;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

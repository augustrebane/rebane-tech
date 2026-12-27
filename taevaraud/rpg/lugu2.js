'use strict';
/* Taevaraud, teise saare tegelased, ülesanded, kirjad, paigutus ja tiitelkaardid.
   Paariline on lugu.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).

   Kirjade ja paigutuse kuju on sama mis failis lugu-koodeks.js. Lisaks:
     { ala, id, koht, ise: 1, dialoog, kui }        jutt avaneb ise, kui kangelane kohta jõuab
     { ala, id, valja: 'sadam', ise: 1, dialoog, kui }   jutt avaneb väljapääsu sadam juures minemise asemel (R.yl.lahkub), kuni sihtpaigas on käidud
     { …, tegu: 'kasuta', vari: 'lause' }           asi loeb ainult siis, kui kangelase vari on selle peal; muidu ütleb see lause
     { …, tegu: 'kasuta', tekst: 'lause' }          jutu asemel lühike teade
     { …, tegu: 'kasuta', lipp: 'lapsed_koju' }     kasutamine paneb lipu: õpilased (failis maailm2-valjas.js) on koolis ainult kuni selleni
     { …, asi: 'valguskott' }                       üks mitmest: loeb sihti { k: 'leia', asi, n }
     { …, hiljem: 1 }                               kuni tingimus ei kehti, ei panda asja kaardile üldse (Loojasaare paigad jäävad enne lõppu täpselt samaks ja teise saare pilte ei laeta)
   Selle saare keel: „homme“ ütlevad ainult Rein ja Uku; nime {nimi} ei kasutata; sõna, mille ütleb Hilja rehe uksel, on ainult bossi kirjes ja Oti oma ainult Kirstukandja kirjes ning jutus kandja_hiljem. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q);

/* Aadam on Valvemäel inimene kuni Kreeda vastuseni (lipp villu_sonad tuleb sammu sonad lõpus) ja jälle siis, kui kirst on maas; sammu kandja ajal on ta boss */
const HAUAL = ['haud', 'peied'], AADAM = ['ott', 'kreet', 'aadam', 'koobas', 'sonad'].concat(HAUAL);

/* ---------- Tegelased. kunst: kunstipakk, kui see ei ole n_<id> ---------- */
lisa('tegelased', {
  charlotte: { nimi: 'Proua Charlotte', amet: 'kõrtsiproua', vanus: 52, ala: 'sadam', koht: 'korts', teenused: ['aidakast'],
    kirjeldus: 'Peab kõrtsi ja sinu varju järjekorda. Ütleb kõigile „teie“, ka kaladele.' },
  ott: { nimi: 'Sepp Ott', amet: 'sepp', vanus: 44, ala: 'sadam', koht: 'sepikoda', teenused: ['sepp'],
    kirjeldus: 'Taob ümber pööratud laeva all. Räägib tööst, mitte endast.' },
  hilja: { nimi: 'Hilja', amet: 'pruut', vanus: 19, ala: 'sadam', koht: 'kirst', teenused: ['pood'],
    kirjeldus: 'Müüb oma veimekirstu tühjaks. Räägib kiiresti ja jääb ühe sõna ees alati vait.' },
  kreet: { nimi: 'Harutaja Kreet', amet: 'harutaja', vanus: 39, ala: 'sadam', koht: 'korts', teenused: ['mall'],
    kirjeldus: 'Harutab kõrtsi trepil sõlmi, needusi ja üht kampsunit. Vasak käsi on rusikas.' },
  ingel: { nimi: 'Ravitseja Ingel', amet: 'ravitseja', vanus: 33, ala: 'sadam', koht: 'ravi', teenused: ['ravi'],
    kirjeldus: 'Sosistab ja käsib. Kuulab kogu aeg kõrvaltuba.' },
  truuta: { nimi: 'Vana Truuta', amet: 'vanaema', vanus: 78, ala: 'sadam', koht: 'ravi', teenused: [],
    kirjeldus: 'Lamab voodis ja räägib unejuttu, mille lõppu keegi ei ole kuulnud.' },
  uku: { nimi: 'Uku', amet: 'laps', vanus: 6, ala: 'sadam', koht: 'kai', teenused: [],
    kirjeldus: 'Võtab kõike sõna-sõnalt. Kõik parandavad teda.' },
  koiemees: { nimi: 'Köiemees', amet: 'köiemees', vanus: 58, ala: 'sadam', koht: 'kai', teenused: [], kunst: 'unetu', kui: { ei: ['peatykk6_labi'] },
    kirjeldus: 'Võtab laevadelt köie vastu. Laevu ei ole, köis on peos.' },
  koolmeister: { nimi: 'Koolmeister', amet: 'koolmeister', vanus: 61, ala: 'kadakavali', koht: 'kool', teenused: [], kunst: 'unetu',
    kirjeldus: 'Peab lageda taeva all tundi, mis algas 12. mail 1708 kell kaheksa.' },
  tanel: { nimi: 'Peigmees Tanel', amet: 'peigmees', vanus: 24, ala: 'uustalu', koht: 'plats', teenused: [], kunst: 'pulmaline',
    kirjeldus: 'Tantsib üksi, käsi ümber tühja koha.' },
  pillimees: { nimi: 'Pillimees', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  /* 7. peatükk. Aadam: enne võitlust ja matuse ajal inimene, vahepeal boss (tingimus on paigutuses, sest boss räägib pärast võitu nimega kandja) */
  aadam: { nimi: 'Vana Aadam', amet: 'Villu isa', vanus: 71, ala: 'valvemagi', koht: 'haud', teenused: [], kunst: 'kandja', kui: { yl: 'muld', etapp: AADAM },
    kirjeldus: 'Kannab poega seljas ümber lahtise haua. Räägib tasa, et poeg ei ärkaks.' },
  ebba: { nimi: 'Ebba', amet: 'kingavaht', vanus: 36, ala: 'linnupank', koht: 'kingad', teenused: [], kui: { ei: ['uni_labi'] },
    kirjeldus: 'Istub koopa suul ja hoiab magajate kingi reas. Alla ei lähe.' },
  kandja: { nimi: 'Vana Aadam', amet: '', vanus: 0, teenused: [], kirjeldus: '', byst: 'aadam' }
});

/* ---------- Tiitelkaart. kaart: 'sadam' = tuleb sinna jõudes, mitte kohe pärast esimese saare lõppu ---------- */
(L.peatykid = L.peatykid || []).push(
  { nr: 6, yl: 'pulm', nimi: 'Natuke veel', kaart: 'sadam',
    tekst: 'Mais 1708 peeti Päevasaarel pulmi. Lepiti kokku, et tantsitakse õhtuni. Õhtut ei ole sellest ajast tulnud.',
    kokkuvote: 'Pill on vait. Õhtut ei tulnud ikka. Aga nüüd on näha, et valgusel on nurgad.' },
  { nr: 7, yl: 'muld', nimi: 'Peotäis mulda',
    tekst: 'Surnu läheb loojuva päikesega kaasa, sellepärast maetakse Päevasaarel õhtul. Kirstud seisavad mäel reas ja ootavad neljandat aastat.',
    kokkuvote: 'Villu on maetud ja köis on lahti harutatud. Peielauas selgus, et tol õhtul koputati igale uksele ja küsiti, ega valgus sega. Kõik vastasid ühtemoodi.' });

/* ---------- Ülesanded ---------- */
const PEA6 = (L.PEA || [])[6] || 30000, KORV6 = (L.KORV || [])[6] || 10000, PEA7 = (L.PEA || [])[7] || 41000, KORV7 = (L.KORV || [])[7] || 14000;
lisa('ylesanded', {
  pulm: { nimi: 'Natuke veel', peatykk: 6, pea: 1, etapid: [
    { id: 'kutse', tekst: 'Loe Koidu küla paadisillal kirja, mis tuli idast.', siht: { k: 'loe', kiri: 'pulmakutse' } },
    { id: 'charlotte', tekst: 'Sõida Päevasaarele ja räägi sadamas proua Charlotte\'iga.', siht: { k: 'raagi', npc: 'charlotte' } },
    { id: 'hilja', tekst: 'Küsi Hiljalt, kelle pulm see on.', siht: { k: 'raagi', npc: 'hilja' } },
    { id: 'tanel', tekst: 'Mine läbi Kadakavälja Uustallu ja räägi peigmees Taneliga.', siht: { k: 'raagi', npc: 'tanel' } },
    { id: 'uudis', tekst: 'Räägi sadamas Hiljale, mis sai Kadaka tütardest.', siht: { k: 'raagi', npc: 'hilja' } },
    { id: 'pillimees', tekst: 'Võida Uustalu rehes Pillimees. Kui pill hingab, hoia teda oma varjus ja seisa paigal.', lyhi: 'Võida Uustalu rehes Pillimees.', siht: { k: 'tapa', t: 'pillimees', n: 1 } },
    { id: 'varav', tekst: 'Vaata rehe idaväravast välja.', siht: { k: 'kasuta', obj: 'idavarav' } },
    { id: 'uku', tekst: 'Räägi sadamas Ukule, mida sa nägid.', siht: { k: 'raagi', npc: 'uku' } } ],
    tasu: { xp: PEA6, taaler: 4000, ese: 'u:panematatanu' } },
  tund: { nimi: 'Tund ei ole veel läbi', peatykk: 6, andja: 'koolmeister', etapid: [
    { id: 'plaan', tekst: 'Loe koolis tunniplaani.', siht: { k: 'loe', kiri: 'tunniplaan' } },
    { id: 'kell', tekst: 'Seisa päikesekella ees nii, et su vari langeb kuue peale.', siht: { k: 'kasuta', obj: 'paikesekell' } },
    { id: 'koolmeister', tekst: 'Räägi koolmeistriga.', siht: { k: 'raagi', npc: 'koolmeister' } } ],
    tasu: { xp: KORV6, mark: 'lepa' } },
  halg: { nimi: 'Aus kaup', peatykk: 6, andja: 'rein', etapid: [
    { id: 'tiiu', tekst: 'Müü Koidu Tiiule halg, mis kunagi ära ei põle.', siht: { k: 'raagi', npc: 'kylanaine' } },
    { id: 'rein', tekst: 'Vii Reinule Tiiu sõnad.', siht: { k: 'raagi', npc: 'rein' } } ],
    tasu: { xp: KORV6, ese: 'u:kaosolg' } },
  seespool: { nimi: 'Seespool', peatykk: 6, andja: 'charlotte', etapid: [
    { id: 'plaat', tekst: 'Loe Rauakojas paruni rinnaplaati seestpoolt.', siht: { k: 'loe', kiri: 'rinnaplaat' } },
    { id: 'charlotte', tekst: 'Räägi Charlotte\'ile, mis seal kirjas oli.', siht: { k: 'raagi', npc: 'charlotte' } } ],
    tasu: { xp: KORV6, tooraine: { taevas: 3 } } },
  /* 7. peatükk */
  muld: { nimi: 'Peotäis mulda', peatykk: 7, pea: 1, etapid: [
    { id: 'ott', tekst: 'Küsi sepp Otilt, miks tal on puhas särk seljas.', siht: { k: 'raagi', npc: 'ott' } },
    { id: 'kreet', tekst: 'Küsi harutaja Kreedalt, mida ta peos hoiab.', siht: { k: 'raagi', npc: 'kreet' } },
    { id: 'aadam', tekst: 'Mine läbi Linnupanga Valvemäele ja räägi vanamehega, kes kannab kirstu.', lyhi: 'Räägi Valvemäel vanamehega, kes kannab kirstu.', siht: { k: 'raagi', npc: 'aadam' } },
    { id: 'koobas', tekst: 'Leia Öökoopast köiemees ja kuula, mida ta unes räägib.', siht: { k: 'raagi', npc: 'koiemees' } },
    { id: 'sonad', tekst: 'Vii köiemehe jutt sadamasse Kreedale.', siht: { k: 'raagi', npc: 'kreet' } },
    { id: 'kandja', tekst: 'Võida Valvemäel Kirstukandja. Kui ta kirstu maha paneb, hoia teda oma varjus ja seisa paigal.', lyhi: 'Võida Valvemäel Kirstukandja.', siht: { k: 'tapa', t: 'kandja', n: 1 } },
    { id: 'haud', tekst: 'Seisa Villu haua juures nii, et haud jääb su varju.', siht: { k: 'kasuta', obj: 'villu_haud' } },
    { id: 'peied', tekst: 'Istu proua Charlotte\'i kõrtsis peielauda.', siht: { k: 'raagi', npc: 'charlotte' } } ],
    tasu: { xp: PEA7, taaler: 5000, ese: 'u:rusikas' } },
  kott: { nimi: 'Kott valgust', peatykk: 7, andja: 'jupp', etapid: [
    { id: 'ingel', tekst: 'Küsi Ingelilt, kuhu Jupp valguse panna võib.', siht: { k: 'raagi', npc: 'ingel' } },
    { id: 'kotid', tekst: 'Tühjenda Linnupanga serval kolm kotti valgust merre.', siht: { k: 'leia', asi: 'valguskott', n: 3 } },
    { id: 'jupp', tekst: 'Räägi sadamas Jupiga.', siht: { k: 'raagi', npc: 'jupp' } } ],
    tasu: { xp: KORV7, tooraine: { taevas: 3 } } },
  uni: { nimi: 'Mis ta unes näeb', peatykk: 7, andja: 'ebba', etapid: [
    { id: 'kuula', tekst: 'Kuula Öökoopas, mida Ebba mees unes räägib.', siht: { k: 'kasuta', obj: 'ebba_mees' } },
    { id: 'ebba', tekst: 'Räägi koopa suul Ebbaga.', siht: { k: 'raagi', npc: 'ebba' } } ],
    tasu: { xp: KORV7, ese: 'u:unesirp' } }
});

/* ---------- Boss. Nimi (kutsutakse) on kõigile teada ega murra midagi. sona: viimane sõna, kes selle ütleb ja millal see tulla saab; opetus: hüüe iga teise hingamise alguses, kuni sõna on võimalik ---------- */
lisa('bossid', {
  pillimees: { nimi: 'Pillimees', kutsutakse: 'Taavet', toeline: null, vihjed: [], lippVaba: 'myndi_merre', lippRaud: 'myndi_endale',
    tekstEnne: '„Tule sisse! Jalad teavad ise. Mina ei saa praegu katkestada.“',
    tekstHyyd: '„Jah, kohe,“ ütleb Pillimees ja mängib edasi.',
    tekstParast: 'Pillimees istub maha. Pill vajub ta sülle kokku nagu väsinud loom.',
    opetus: { kes: 'hilja', tekst: '„Nüüd! Lase oma vari talle peale ja seisa paigal,“ hüüab Hilja õuest.' },
    sona: { kes: 'hilja', kui: { on: ['hilja_teab'] }, lipp: 'hilja_ytles', tekst: '„Aitab,“ ütleb Hilja rehe uksel. Pill teeb poole noodi ja jääb vait.' },
    jargud: [
      { nimi: 'Üks lugu veel', tekst: '„See on lühike.“' },
      { nimi: 'Külalised', tekst: '„Kõik ringi! Keegi ei seisa!“' },
      { nimi: 'Pill mängib ise', tekst: '„Kott hingab ise. Mina hoian ainult kinni.“' } ],
    voitluses: ['„Maksti ette. Kullas.“', '„Kes seisab, see ajab takti sassi.“', '„Käed magavad ammu. Sõrmed ei maga.“', '„Pruut ütles: mängi, kuni ma ütlen. Ta ei ole öelnud.“'] },
  /* Kordusvõitluses, kui Villu on maetud (lipp villu_maetud), on kirst tühi: väli kordus on lipp, mille järel R.yl võtab tekstid tekstEnne2, voitluses2 ja tekstParast2. Mäletusraamat näitab alati esimesi */
  kandja: { nimi: 'Kirstukandja', kutsutakse: 'Aadam', toeline: null, vihjed: [], lippVaba: 'nael_merre', lippRaud: 'nael_endale', kordus: 'villu_maetud',
    tekstEnne: '„Ma kandsin teda siis, kui ta käia ei osanud. Kannan nüüd ka.“',
    tekstHyyd: '„Jah, kohe,“ ütleb Kirstukandja ja astub edasi.',
    tekstParast: 'Kirst on maas. Aadam hoiab kätt kaanel, nagu hoitakse last, kes tahab liiga vara üles tõusta.',
    opetus: { kes: 'ott', tekst: '„Nüüd! Hoia teda varjus ja seisa paigal,“ hüüab Ott kirstude vahelt.' },
    sona: { kes: 'ott', kui: { on: ['kreet_teab'] }, lipp: 'ott_tuli', tekst: 'Ott läheb kirstu teise otsa alla. „Ma aitan,“ ütleb ta. Vanamees ei vaata ümber. Ta tunneb, et läks kergemaks.' },
    jargud: [
      { nimi: 'Kolm sammu', tekst: '„Kolm sammu. Kolm sammu jaksab alati.“' },
      { nimi: 'Valvajad', tekst: '„Valvake! Keegi tahab ta minult ära võtta.“' },
      { nimi: 'Köis', tekst: '„See köis ei ole sulle. Tule eest ära.“' } ],
    voitluses: ['„Enne õhtut ei maeta.“', '„Räägi tasa. Ta ärkab kergesti.“', '„Kandjaid pidi olema kuus. Viis läksid õhtut ootama.“', '„Selg ei valuta. Selg on ainus koht, kus ta on.“'],
    tekstEnne2: '„Kirst on tühi. Käed ei tea seda veel.“',
    voitluses2: ['„Kolm sammu. Ikka veel kolm sammu.“', '„Selg ei usu enne, kui proovib.“', '„Kerge on. See on kõige raskem.“'],
    tekstParast2: 'Kirst on maas. Aadam istub kaanele ja puhkab jalgu.' }
});

/* ---------- Nimega koletised. lause: kohtudes; tekst: Mäletusraamatusse pärast võitu. kaasa: kes temaga koos seisab (muidu sama liik); kägu ja tuhahoidja on omasuguste seas alati üksi ---------- */
lisa('nimegaKoletised', {
  andrus: { nimi: 'Niitja Andrus', t: 'unetu', ala: 'kadakavali', koht: 'niitja', lause: '„Veel üks kaar,“ ütleb ta. Sama ütles ta eelmise kohta.', tekst: 'Andrus lubas pulma tulla kohe, kui kaar on lõpuni niidetud. Kutse on tal kübarapaela vahel. Rohi tema külje all on esimest korda maas.' },
  kolmkymmendyks: { nimi: 'Kolmekümne esimene', t: 'peremeheta', ala: 'kadakavali', koht: 'varjud', lause: 'Sa lugesid varjud üle. See üks ei tahtnud, et teda loetakse.', tekst: 'Teiste varjude kohta teatakse sadamas, kelle omad need on. Selle kohta ei öelnud keegi midagi. Kõik vaatasid ainult, kas nende enda oma on ikka küljes.' },
  pesatu: { nimi: 'Pesatu', t: 'kuldkagu', kaasa: 'unetu', kaaslased: [3, 6], ala: 'kadakavali', koht: 'pesa', lause: 'Üks muna pesas on teistest suurem. Selle omanik istub kõrval ja loeb sulle aastaid ette.', tekst: 'Kägu muneb võõrasse pessa ja lendab edasi. See üks jäi vaatama, kes tema lapse üles kasvatab.' },
  evert: { nimi: 'Tulevaht Evert', t: 'tuhahoidja', kaasa: 'unetu', kaaslased: [2, 4], ala: 'tuletorn', koht: 'torn', lause: '„Süütan kohe, kui pimedaks läheb,“ ütleb ta. Tuleraud on juba käes.', tekst: 'Evert süütas tornis tuld kolmkümmend aastat ega jäänud kordagi hiljaks. Nüüd on ta kolm aastat liiga vara kohal.' },
  isamees: { nimi: 'Isamees', t: 'pulmaline', ala: 'ollekelder', koht: 'laud', lause: '„Ja lõpetuseks …“ ütleb ta. Neliteist kruusi tõuseb jälle.', tekst: 'Neliteist meest oskab seda kõnet peast. Kui isamees magama jäi, ütlesid nad lõpu ise ära: „Terviseks.“ Siis joodi ja pandi kruusid käest.' },
  /* 7. peatükk */
  eeslendaja: { nimi: 'Eeslendaja', t: 'linnuparv', ala: 'linnupank', koht: 'pesad', lause: 'Teised lendavad tema järel. Tema lendab, sest teised tulevad järele.', tekst: 'Kui tema maha istus, istusid kõik. Pangal läks nii vaikseks, et oli kuulda, kuidas suled ei lange.' },
  valvaja_kustas: { nimi: 'Valvaja Kustas', t: 'kirstuvalvaja', ala: 'valvemagi', koht: 'pingid', lause: '„Tulin tunniks,“ ütleb ta. Küünal kaanel ei ole sellest ajast lühemaks jäänud.', tekst: 'Ta lubas naabri juures istuda ühe tunni. Vahetust ei tulnud ja ära minna oleks olnud inetu. Naaber oleks teinud sama. Naaber oligi kirstus.' },
  kohe: { nimi: 'Kapten Kohe', t: 'uppunu', ala: 'lubadus', koht: 'kajut', lause: '„Kohe läheme. Kohe,“ ütleb ta. Purjed on üleval. Ankur on all.', tekst: 'Väljasõidu käsk anti 12. mail 1708 ja seda ei ole tagasi võetud. Laevas on nüüd vait. Purjed on ikka üleval, igaks juhuks.' },
  kasukaema: { nimi: 'Kasukaema', t: 'kasukakoi', ala: 'ookoobas', koht: 'kasukad', lause: 'Kõik kasukad on söödud. Sinu kuub on veel alles.', tekst: 'Ta munes esimesel ööl kasuka taskusse ja jäi kevadet ootama. Kevad jäi üles, öö jäi alla. Nööpe ta ei puutunud, need pandi lastele ritta.' }
});
{ const H = L.hyydnimed; if (H && H.inimesemoodi) for (const t of ['unetu', 'pulmaline', 'tuhahoidja', 'kirstuvalvaja', 'uneskondija']) if (!H.inimesemoodi.includes(t)) H.inimesemoodi.push(t); }

/* ---------- Ülesõit (ala ylesoit), ütlused ilma aknata. read: [sekund, kes, tekst]; touseb: siis, kui päevas langenu esimest korda uuesti tõuseb ---------- */
L.ylesoit = { kestus: 70, uppunud: 25, serv: 45,
  read: [
    [0, 'jutustaja', 'Öö ja vesi. Ees on valge triip üle terve mere. Serv on sirge nagu laual.'],
    [8, 'rein', 'Mulle ei meeldi, kui meres on sirgeid asju.'],
    [45, 'jutustaja', 'Vöör on juba päevas, sina seisad veel öös. Siis enam mitte. Kusagil kukub kägu.'],
    [62, 'rein', 'Mitu korda kukub, nii mitu aastat elad. Üks, kaks, kolm …'],
    [67, 'jutustaja', 'Saja juures jääb Rein vait. Kägu ei jää.'] ],
  touseb: ['rein', 'See üks oli surnud. Mina nägin. Tema vist ei näinud.'] };
/* Hilisemad sõidud: üks lause laadimise ajal */
L.paadisRead = [
  'Rein loeb käo kukkumisi. Ta on jõudnud neljasajani.', 'Sina sõuad ja Rein räägib. Kui ta vait jääb, on serv lähedal.', 'Rein küsib, kas serva saaks jupikaupa müüa.',
  'Rein ütleb, et siin on meri odavam: ühe hinna eest saab öö ja päeva.', 'Rein vahetab poole peal mütsi. Öö jaoks on tal soojem.' ];
/* Surma järel teisel saarel */
(L.surmaread2 = L.surmaread2 && L.surmaread2.length ? L.surmaread2 : ['Sa jäid korraks magama. Terve sadam oli kade.']).push(
  'Kreet tõmbas. Lõng pidas.', 'Ingel ütleb: „Tõuse vaikselt. Kõrvaltoas ei magata.“', 'Uku vaatas, kuidas sa magasid. Ta ütleb, et tegid seda õigesti.', 'Järjekord ootas su ümber ja keegi ei trüginud.',
  'Köiemees magas selle maha.', 'Rein hoidis sinu kohta. Raha ta selle eest ei küsinud. Veel.', 'Truuta tahtis teada, kuidas oli. Sa ei osanud öelda.', 'Kägu luges sind kolm korda üle ja kukkus siis edasi.');

/* ############################## Kirjad ja paigutus ############################## */
const K = L.kirjad = L.kirjad || {}, P = L.paigutus = L.paigutus || [];
const kiri = (id, nimi, o, read) => { K[id] = { nimi, tekst: read.join('\n') }; const p = { ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }; for (const v of ['kui', 'hiljem']) if (o[v]) p[v] = o[v]; P.push(p); };

/* ---------- Loojasaar ---------- */
kiri('pulmakutse', 'Pulmakutse', { ala: 'kyla', koht: 'sild', p: 'pulmapaat', silt: 'Kiri paadi ninas', kui: { on: ['lopp'] }, hiljem: 1 }, [
  'KADAKA TÜTARDELE, KÕIGILE SEITSMELE.',
  'TULGE PULMA. TÄNA. PILLI MÄNGIB TAAVET. TANTSIME, KUNI PÄIKE LOOJUB.',
  'ILMA TEIETA EI LÕPETA.',
  'HILJA. MAIS 1708.']);
kiri('reinu_silt2', 'Silt poe karbi küljes', { ala: 'kyla', koht: 'pood', p: 'kast', silt: 'Silt karbi küljes', kui: { on: ['kai_tuttav'] }, hiljem: 1 }, [
  'OLEN PULMAS. RAHA PANE KARPI. MA TEAN HINDU.',
  'Silt ripub ka siis, kui Rein ise selle kõrval seisab.']);
kiri('rinnaplaat', 'Paruni rinnaplaat', { ala: 'rauakoda', koht: 'nimesaal', p: 'raudmees', silt: 'Paruni rinnaplaat', kui: { yl: 'seespool' }, hiljem: 1 }, [
  'Rinnaplaat ripub lahti nagu kapiuks. Väljaspool on suurelt REINHOLD.',
  'Seestpoolt on südame kohale, kui raud oli veel pehme, näpuga vajutatud üks nimi: CHARLOTTE.',
  'Kiri on väike ja kiire. Nii kirjutab see, kes kardab, et ei jõua.']);

/* ---------- Päevasaar ---------- */
kiri('jarjekord', 'Õhtu järjekord', { ala: 'sadam', koht: 'kai', p: 'jarjekorratahvel', silt: 'Tahvel kail', kui: { on: ['kai_tuttav'] } }, [
  'ÕHTU JÄRJEKORD. IGAÜHELE KOLM HINGETÕMMET.',
  'ENNE LAPSED, SIIS HAIGED, SIIS NEED, KES ÜTLEVAD, ET NEIL EI OLE VAJA.',
  'KES TRÜGIB, SEE ON TERVE JA LÄHEB LÕPPU.',
  'KÖIEMEES SAI JUBA.']);
kiri('vahiraamat', 'Tuletorni vahiraamat', { ala: 'tuletorn', koht: 'torn', p: 'kast', silt: 'Vahiraamat' }, [
  '12. MAI 1708. TUULT EI OLE. PAATE EI OLE.',
  'KELL KUUS LÄKS IDAS VALGEKS. ENNE KITSAS TRIIP, SIIS LAIEM. SERV ON SIRGE.',
  'TULD EI SÜÜDANUD. EI LÄINUD PIMEDAKS.',
  'Edasi on igal real sama kuupäev.']);
kiri('tunniplaan', 'Tunniplaan', { ala: 'kadakavali', koht: 'kool', p: 'tahvel' }, [
  'TUND ALGAB, KUI VARI ON KAHEKSA PEAL.',
  'TUND LÕPEB, KUI VARI ON KUUE PEAL.',
  'VAHEPEAL EI KÜSITA, KAUA VEEL.']);

/* 7. peatükk */
kiri('kohtuotsus', 'Kohtuotsus', { ala: 'valvemagi', koht: 'kohtupuu', p: 'silt', silt: 'Kiri kohtupuu all' }, [
  'KOHUS PANGA VILLU SURMA ASJAS. PEETI KÕRTSIS, SEST SEAL ON PINGID.',
  'OTT ÜTLES: MINA LÜKKASIN. TUNNISTAJAID EI KUULATUD, SEST OTT OLI NÕUS.',
  'PANNAKSE RIPPUMA TÄNA ÕHTUL.',
  'KÖIE ANNAB KOHUS. KONKSU TEEB SEPP, SEST TEIST SEPPA EI OLE.']);
kiri('valvaja', 'Valvaja kord', { ala: 'valvemagi', koht: 'pingid', p: 'silt', silt: 'Silt pinkide juures' }, [
  'KIRSTU EI JÄETA ÜKSI. KES VÄSIB, KUTSUB TEISE.',
  'KIRSTU JUURES EI NAERDA, EI KAKELDA EGA ÖELDA, ET ELU LÄHEB EDASI.',
  'SURNU KOHTA EI ÖELDA, ET TA MAGAB. VALVAJA KUULEB KA.']);
kiri('laevapaevik', 'Lubaduse laevapäevik', { ala: 'lubadus', koht: 'kajut', p: 'kaptenilaud', silt: 'Laevapäevik' }, [
  '12. MAI 1708. PARDAL NELITEIST MEEST, SOOL JA ÜKS KIRIKUKELL. VÄLJUME ÕHTUSE TUULEGA.',
  'TUULT EI OLE. OOTAME ÕHTUNI.',
  'MEHED KÜSISID, MITU ÕHTUT. ÜTLESIN: ÜHE.',
  'MEHED LÄKSID UJUMA JA JÄID KAUAKS. TULID TAGASI MÄRJAD. TÖÖLE KÕLBAVAD.']);
kiri('seinapilt', 'Pilt seinal', { ala: 'ookoobas', koht: 'pilt', p: 'seinapilt', silt: 'Pilt seinal' }, [
  'Seinale on söega joonistatud uks ja lävel kaks kuju. Üks läheb sisse, teine tuleb välja.',
  'Rahva jutus on üks neist pruut. Siin pärga ei ole, kummalgi.',
  'All on kirjas: NII OLI IGAL ÕHTUL. MA NÄGIN.']);
kiri('naeris', 'Kiri Reinule', { ala: 'linnupank', koht: 'auk', p: 'tynn', silt: 'Kiri vaadi peal' }, [
  'REINULE. ÖÖD EI OLE. KÜSISIN IGALT POOLT.',
  'SAADAN PATJU. KUI NEED TAGASI TUUAKSE, ÜTLE, ET RAHA EI OLE.',
  'NELJAS TEMPEL ON NAERISEST. ÄRA SEDA ÄRA SÖÖ NAGU EELMIST.']);

/* ---------- Asjad, jutud kohtades ja tegelased ---------- */
P.push(
  { ala: 'kyla', id: 'paadi_jutt', valja: 'sadam', ise: 1, dialoog: 'paat_1', kui: { on: ['lopp'], ei: ['kai_tuttav'] } },
  { ala: 'sadam', id: 'kai_jutt', koht: 'kai', ise: 1, dialoog: 'kai_1', kui: { yl: 'pulm', etapp: 'charlotte', ei: ['kai_tuttav'] } },
  { ala: 'uustalu', id: 'idavarav', koht: 'rehi', p: 'rehevarav', tegu: 'kasuta', silt: 'Rehe idavärav', dialoog: 'idavarav', kui: { yl: 'pulm', etapp: 'varav' } },
  { ala: 'kadakavali', id: 'paikesekell', koht: 'kell', p: 'paikesekell', tegu: 'kasuta', silt: 'Päikesekell', dialoog: 'paikesekell', lipp: 'lapsed_koju', vari: 'Vari langeb mööda. Astu valguse poole.', kui: { yl: 'tund', etapp: ['plaan', 'kell'] } },
  { ala: 'kadakavali', id: 'tyhi_kivi', koht: 'kool', p: 'kivi', tegu: 'kasuta', silt: 'Viieteistkümnes kivi', tekst: 'Sa istud. Kivi on täpselt paras. Neliteist last vaatab tahvlit, et mitte sind vaadata.', kordub: 1, kui: { ei: ['lapsed_koju'] } },
  /* Kus tegelased seisavad. Rein on alati samal saarel kui kangelane: Koidu külas oma koha peal, siin kail. Kreet istub kõrtsi trepil, köiemees magab püsti kai otsas. */
  { ala: 'sadam', npc: 'koiemees', koht: 'kai', kui: { ei: ['peatykk6_labi'] } }, { ala: 'sadam', npc: 'uku', koht: 'kai' }, { ala: 'sadam', npc: 'rein', koht: 'kai' }, { ala: 'sadam', npc: 'hilja', koht: 'kirst' },
  { ala: 'sadam', npc: 'charlotte', koht: 'korts' }, { ala: 'sadam', npc: 'kreet', koht: 'korts' }, { ala: 'sadam', npc: 'ott', koht: 'sepikoda' }, { ala: 'sadam', npc: 'ingel', koht: 'ravi' }, { ala: 'sadam', npc: 'truuta', koht: 'ravi' },
  { ala: 'kadakavali', npc: 'koolmeister', koht: 'kool' }, { ala: 'uustalu', npc: 'tanel', koht: 'plats' },
  /* 7. peatükk. Haud loeb ainult varjus nagu päikesekell; kumb matus tuleb, otsustab valik jutu matus lõpus. Kotti saab tühjendada alles siis, kui Ingel on öelnud, kuhu */
  { ala: 'valvemagi', id: 'villu_haud', koht: 'haud', p: 'villuhaud', tegu: 'kasuta', silt: 'Villu haud', dialoog: 'matus', vari: 'Haud on valges. Astu valguse poole, siis langeb su vari peale.', kui: { yl: 'muld', etapp: 'haud' } },
  { ala: 'ookoobas', id: 'ebba_mees', koht: 'read', p: 'magaja', v: 1, tegu: 'kasuta', silt: 'Ebba mees', dialoog: 'ebba_mees', kui: { yl: 'uni', etapp: 'kuula' } },
  { ala: 'ookoobas', id: 'ebba_magab', koht: 'read', p: 'magaja', v: 2, tegu: 'kasuta', silt: 'Ebba ja tema mees', tekst: 'Ebba magab mehe kõrval. Vahe on jäetud nii lai, et keegi väike mahub vahele.', kordub: 1, kui: { on: ['uni_labi'] }, hiljem: 1 },
  ...['Sa teed koti lahti ja raputad üle serva. Midagi ei kuku. Kott on kergem.', 'Lind vaatab kotti sisse, pilgutab silma ja lendab edasi.', 'Meri läheb korraks heledamaks. Või tundus.'].map((tekst, i) => (
    { ala: 'linnupank', id: 'valguskott' + (i + 1), koht: 'kott' + (i + 1), p: 'valguskott', asi: 'valguskott', tegu: 'kasuta', silt: 'Kott valgust', tekst, kui: { yl: 'kott', etapp: 'kotid' } })),
  /* Köiemees kõndis pärast 6. peatükki maa alla. Kreet ja Ott on matuse ajal korraga haua ääres ja sadamas, sest nende teenused peavad töötama. Jupp on Ingeli juures, Koidu külas jääb ta ka alles */
  { ala: 'ookoobas', npc: 'koiemees', koht: 'koiemees', kui: { on: ['peatykk6_labi'] } }, { ala: 'sadam', npc: 'jupp', koht: 'ravi', kui: { on: ['jupp_kaasas', 'peatykk6_labi'] } },
  { ala: 'linnupank', npc: 'ebba', koht: 'kingad', kui: { ei: ['uni_labi'] } }, { ala: 'valvemagi', npc: 'aadam', koht: 'haud', kui: { yl: 'muld', etapp: AADAM } },
  { ala: 'valvemagi', npc: 'kreet', koht: 'haud', kui: { yl: 'muld', etapp: HAUAL } }, { ala: 'valvemagi', npc: 'ott', koht: 'haud', kui: { yl: 'muld', etapp: HAUAL } }
);
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

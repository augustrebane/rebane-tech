'use strict';
/* Taevaraud: maailm. Siin on alade nimekiri (nimed, tasemed, naabrid, kohad ja nende ühelauselised lood), koletiste ja ilma loend
   ning uks teistele: R.maailm.tee(alaId, { seeme, raskus, K }) → ala, R.maailm.pakid(alaId) → kunstipakid.
   Ehitaja on failis maailm-ehitaja.js, seadeldised maailm-seaded.js, alad maailm-valjas.js, maailm-sees.js ja maailm-kyla.js. Leping: rpg/LEPING.md */
(function (G) {
const R = G.RPG = G.RPG || {};
const M = R.maailm = R.maailm || {};
/* Laadimise järjekord lehel ja testides */
M.failid = ['rpg/maailm.js', 'rpg/maailm-ehitaja.js', 'rpg/maailm-asustus.js', 'rpg/maailm-seaded.js', 'rpg/maailm-valjas.js', 'rpg/maailm-sees.js', 'rpg/maailm-kyla.js', 'rpg/yl.js'];

/* ---------- Alad ----------
   nimi, lyhi (laadimise ajal), peatykk 0–6, tase [vähim, suurim] raskusel 0, sees 0|1, teekivi 0|1, naabrid, lisa 1 = väike lisakoht,
   kaart [x, y] asukoht saare kaardil (0–100, x paremale, y alla; puudub = paik, kust ainult läbi sõidetakse: teda ei ole kaardil ega loendites, sealt koju ei saa), rahulik 1 = siin ei võidelda, boss = bossi id,
   saar 2 = teine saar (puudub = 1), kui { on: [lipp] } = millal paik mängus on (teisel saarel vaikimisi { on: ['lopp'] }) */
M.alad = {
  kyla:      { nimi: 'Koidu küla', lyhi: 'Viimane küla, kus tuli põleb.', peatykk: 0, tase: [1, 1], sees: 0, teekivi: 1, rahulik: 1, naabrid: ['rand', 'talud', 'raba'], kaart: [13.2, 85.5] },
  rand:      { nimi: 'Hülgerand', lyhi: 'Meri toob kõik tagasi, mis sinna jäi.', peatykk: 1, tase: [1, 2], sees: 0, teekivi: 1, naabrid: ['kyla', 'laev'], kaart: [9.7, 93] },
  talud:     { nimi: 'Tühjad talud', lyhi: 'Uksed on lahti. Kedagi ei ole kodus.', peatykk: 1, tase: [2, 4], sees: 0, teekivi: 1, naabrid: ['kyla', 'katkumagi', 'mets', 'kelder'], kaart: [19.6, 67.2] },
  katkumagi: { nimi: 'Katkumägi', lyhi: 'Siia toodi rohkem inimesi, kui jõuti nimetada.', peatykk: 1, tase: [4, 6], sees: 0, teekivi: 1, naabrid: ['talud', 'krypt'], kaart: [13.2, 61.9] },
  krypt:     { nimi: 'Püha Mardi kirik', lyhi: 'Uks oli kinni. Väljastpoolt.', peatykk: 1, tase: [6, 7], sees: 1, teekivi: 1, naabrid: ['katkumagi', 'krypt2'], kaart: [8.9, 57] },
  krypt2:    { nimi: 'Püha Mardi krüpt', lyhi: 'All on keegi, kes ei ole veel kaevamist lõpetanud.', peatykk: 1, tase: [7, 8], sees: 1, teekivi: 0, naabrid: ['krypt'], kaart: [6.5, 49.9], boss: 'labidamees' },
  raba:      { nimi: 'Udusoo', lyhi: 'Astu ainult laudadele. Laudu ei ole igal pool.', peatykk: 2, tase: [8, 11], sees: 0, teekivi: 1, naabrid: ['kyla', 'uppunud', 'roosaar'], kaart: [26.3, 67.5] },
  uppunud:   { nimi: 'Uppunud küla', lyhi: 'Katused paistavad veel välja.', peatykk: 2, tase: [11, 13], sees: 0, teekivi: 1, naabrid: ['raba', 'ussipesa', 'veski'], kaart: [33.8, 66.6] },
  ussipesa:  { nimi: 'Ussikuninga pesa', lyhi: 'Raba kõht. Siin on soe.', peatykk: 2, tase: [13, 15], sees: 1, teekivi: 1, naabrid: ['uppunud'], kaart: [38.3, 69.8], boss: 'ussikuningas' },
  mets:      { nimi: 'Varesemets', lyhi: 'Hundirajad on siin laiemad kui inimeste omad.', peatykk: 3, tase: [15, 18], sees: 0, teekivi: 1, naabrid: ['talud', 'hiis', 'park', 'hundikoobas'], kaart: [27.1, 55.2] },
  hiis:      { nimi: 'Vaikne hiis', lyhi: 'Linnud istuvad okstel ega laula.', peatykk: 3, tase: [18, 20], sees: 0, teekivi: 1, naabrid: ['mets', 'juured', 'kabel'], kaart: [24.5, 48] },
  juured:    { nimi: 'Tamme juured', lyhi: 'Maa all on rohkem puud kui maa peal.', peatykk: 3, tase: [20, 22], sees: 1, teekivi: 1, naabrid: ['hiis'], kaart: [21.2, 42.8], boss: 'suurtamm' },
  park:      { nimi: 'Mõisapark', lyhi: 'Hekid kasvavad ise. Keegi pügab neid öösiti.', peatykk: 4, tase: [22, 25], sees: 0, teekivi: 1, naabrid: ['mets', 'mois', 'rauakoda', 'viinakook'], kaart: [36.1, 48.8] },
  mois:      { nimi: 'Tuhamõis', lyhi: 'Igas aknas on tuli. Ükski vari ei liigu.', peatykk: 4, tase: [25, 27], sees: 1, teekivi: 1, naabrid: ['park', 'rauakoda'], kaart: [42.1, 44.7] },
  rauakoda:  { nimi: 'Rauakoda', lyhi: 'Ahjud ei ole kolm aastat kustunud.', peatykk: 4, tase: [27, 30], sees: 1, teekivi: 1, naabrid: ['park', 'mois', 'kaevandus'], kaart: [48.5, 42], boss: 'tuhaparun' },
  kaevandus: { nimi: 'Kaevandus', lyhi: 'Alla läks sada meest. Üles tulid lambid.', peatykk: 5, tase: [30, 33], sees: 1, teekivi: 1, naabrid: ['rauakoda', 'sulg', 'saht'], kaart: [53.3, 48.4] },
  sulg:      { nimi: 'Seitsme pitser', lyhi: 'Uks suleti seestpoolt.', peatykk: 5, tase: [33, 36], sees: 1, teekivi: 1, naabrid: ['kaevandus', 'haud'], kaart: [51.5, 54.8] },
  haud:      { nimi: 'Päikesehaud', lyhi: 'Siin on keegi, kes ei tea, kes ta on.', peatykk: 5, tase: [36, 38], sees: 1, teekivi: 1, naabrid: ['sulg'], kaart: [44.9, 57.8], boss: 'vanapaike' },
  kaev:      { nimi: 'Põhjatu kaev', lyhi: 'Iga korrus mäletab mõnda teist kohta.', peatykk: 6, tase: [38, 60], sees: 1, teekivi: 0, naabrid: ['kyla'], kaart: [13.2, 72.8] },
  // väikesed lisakohad, igaühes nimega koletis
  laev:        { nimi: 'Hukkunud laev', lyhi: 'Lastiruumis on vesi ja vaikus.', peatykk: 1, tase: [2, 3], sees: 1, teekivi: 0, lisa: 1, naabrid: ['rand'], kaart: [4.2, 91.5] },
  kelder:      { nimi: 'Talukelder', lyhi: 'Luuk oli kinni naelutatud. Seestpoolt.', peatykk: 1, tase: [3, 4], sees: 1, teekivi: 0, lisa: 1, naabrid: ['talud'], kaart: [24.5, 62.7] },
  roosaar:     { nimi: 'Pilliroosaar', lyhi: 'Pilliroog kahiseb ka tuuleta.', peatykk: 2, tase: [10, 11], sees: 0, teekivi: 0, lisa: 1, naabrid: ['raba'], kaart: [29.6, 76.5] },
  veski:       { nimi: 'Vesiveski', lyhi: 'Mölder kaalus kaua. Kaalus valesti.', peatykk: 2, tase: [12, 13], sees: 1, teekivi: 0, lisa: 1, naabrid: ['uppunud'], kaart: [41.3, 64.4] },
  hundikoobas: { nimi: 'Hundikoobas', lyhi: 'Luudel ei ole hambajälgi.', peatykk: 3, tase: [17, 18], sees: 1, teekivi: 0, lisa: 1, naabrid: ['mets'], kaart: [32, 59.3] },
  kabel:       { nimi: 'Kabel', lyhi: 'Ehitatud hiie kividest.', peatykk: 3, tase: [19, 20], sees: 1, teekivi: 0, lisa: 1, naabrid: ['hiis'], kaart: [30.5, 42.8] },
  viinakook:   { nimi: 'Viinaköök', lyhi: 'Siin aeti viina ka näljaajal.', peatykk: 4, tase: [24, 25], sees: 1, teekivi: 0, lisa: 1, naabrid: ['park'], kaart: [36.8, 54.8] },
  saht:        { nimi: 'Varisenud šaht', lyhi: 'Siit kukkus läbi terve vahetus.', peatykk: 5, tase: [32, 33], sees: 1, teekivi: 0, lisa: 1, naabrid: ['kaevandus'], kaart: [62.3, 37.9] }
};

/* ---------- Kohad ----------
   Iga nimega koht alal: n nimi, t mis siin juhtus (üks või kaks lauset, näidatakse siis, kui kangelane esimest korda kohale jõuab; R.yl.koht).
   Samad võtmed on ala väljal `kohad` (seal lisaks x, y, r) ja need sobivad lugu-failide väljale `koht` (paigutus, siht).
   Üldised kohad igal alal: algus, tee (juhuslik koht tee ääres), saladus, lopp, teekivi. */
M.kohad = {
  kyla: {
    kiik: { n: 'Kiigeplats', t: 'Kiik on õlitatud, kuigi keegi ei kiigu.' },
    sein: { n: 'Mälestussein', t: 'Iga kinnas on üks nimi. Alumised read on veel tühjad.' },
    sepikoda: { n: 'Laasi sepikoda', t: 'Ääs ei ole katkust saadik kustunud. Laas ütleb, et muidu läheks liiga vaikseks.' },
    saun: { n: 'Külasaun', t: 'Laupäeval köetakse. Esimesse leili ei lähe keegi: see on lahkunute oma.' },
    kaev: { n: 'Külakaev', t: 'Kaevul on kaks ämbrit. Teine on võõrale.' },
    pood: { n: 'Reinu varjualune', t: 'Tünnidel on kolme riigi templid. Rein ütleb, et õiged on kõik.' },
    sild: { n: 'Paadisild', t: 'Jaeni paat on alati märg ja alati tühi.' },
    aed: { n: 'Õunaaed', t: 'Õunad korjati kõigilt puudelt, ka nendelt, mille peremeest enam ei ole.' },
    mardituba: { n: 'Õpetaja kambriuks', t: 'Lävel on virn puhast paberit. Seda ei ole puudutatud.' }
  },
  rand: {
    algus: { n: 'Randumiskoht', t: 'Paat läks tagasi, enne kui jõudsid ümber vaadata. Liival on ainult sinu jäljed.' },
    marutuli: { n: 'Märgutuli', t: 'Siin hoiti laevade jaoks tuld. Viimasel ööl põles see heledalt, aga laeval ei olnud kedagi, kes oleks vaadanud.' },
    vrakk: { n: 'Laev Lootus', t: 'Laev läks siit rahvast täis. Tagasi tuli see tühjalt, purjed üleval.' },
    adruvall: { n: 'Adruvall', t: 'Adru sees on kingad. Kõik on vasaku jala omad.' },
    vorgud: { n: 'Võrguplats', t: 'Võrgud on kuivad ja terved. Kalad ripuvad nööril teist sügist.' },
    onn: { n: 'Kaluri onn', t: 'Uks on väljastpoolt kinni naelutatud. Aken on seestpoolt välja löödud.' },
    paadid: { n: 'Mere talu paadid', t: 'Vaiad on kolme paadi jaoks. Kaks tulid tagasi tühjalt, kolmas ei tulnud.' },
    hylgekivid: { n: 'Hülgekivid', t: 'Hülged läksid ära esimestena. Enne seda vahtisid nad kolm päeva maa poole.' },
    laid: { n: 'Laid', t: 'Siia ei vii ühtegi jälge. Siit ära viib üks.', saladus: 1 }
  },
  talud: {
    teerist: { n: 'Teerist', t: 'Viidal on kolm talunime. Kaks on maha kraabitud, kolmandat ei loe enam välja.' },
    rehi: { n: 'Põlenud rehi', t: 'Rehi põles seestpoolt. Õunakorv ukse ees jäi terveks.' },
    kaev: { n: 'Piirikaev', t: 'Kaks talu vaidlesid selle kaevu pärast kuuskümmend viis aastat. Nüüd on mõlemal pool aeda ühtemoodi vaikne.' },
    korsten: { n: 'Korsten ilma majata', t: 'Maja veeti palkhaaval minema. Korstnat ei võetud, sest see oli veel soe.' },
    hirmutis: { n: 'Hernehirmutis', t: 'Hirmutisel on peremehe pühapäevakuub. Kaarnad teda ei karda. Nad ootavad.' },
    vagu: { n: 'Pooleli vagu', t: 'Vagu lõpeb keset põldu. Ader on püsti, nagu oleks kündja korraks kõrvale astunud.' },
    pulmalaud: { n: 'Pulmalaud', t: 'Laud kaeti kahekümnele. Kohale tuli viis ja needki istusid üksteisest kaugele.' },
    koorem: { n: 'Teele jäänud koorem', t: 'Kogu majapidamine mahtus peale. Siis murdus ratas ja abi ei olnud kelleltki küsida.' },
    kuut: { n: 'Koerakuut', t: 'Kett on maa kuudi ümber paljaks käinud. Koer ootas kolm kuud. Siis lõpetas ta ootamise.' },
    lagendik: { n: 'Peidetud lagendik', t: 'Sõja eest peideti siia vili ja hobune. Hobust ei ole, nöör on ikka sõlmes.', saladus: 1 }
  },
  katkumagi: {
    varav: { n: 'Kalmuvärav', t: 'Väravapostil on kriipsud, viie kaupa. Viimane viisik jäi poolikuks.' },
    karu: { n: 'Surnukäru', t: 'Käru jäi poolele teele. Vedamisnöör on hoolikalt kokku keritud.' },
    esimesed: { n: 'Esimesed read', t: 'Esimestel ristidel on nimi ja aasta. Järgmistel on ainult talu. Viimastel ei ole midagi.' },
    auk: { n: 'Kolmas auk', t: 'Kaks auku on täis. Kolmas jäi lahti, sest matjaid ei olnud enam.' },
    lubi: { n: 'Lubjaplats', t: 'Lupja toodi kakskümmend tünni. Kirstulaudu ei toodud, sest tisler oli esimeste seas.' },
    nukk: { n: 'Väike haud', t: 'See küngas on teistest väiksem ja hoolikamalt tehtud. Nuku kleit on puhas.' },
    leinakask: { n: 'Leinakask', t: 'Igal lindil oli nimi. Vihm pesi need välja.' },
    vanad: { n: 'Vana katku ristid', t: 'Eelmise katku surnutele raiuti kivist ristid. Siis oli veel raiujaid.' },
    labidad: { n: 'Labidarida', t: 'Üksteist labidat seisab reas. Kaheteistkümnes on kirikus.' },
    kirik: { n: 'Püha Mardi kiriku esine', t: 'Seinas on seitse nišši. Kujusid ei ole varastatud, neid ei ole kunagi olnud.' },
    kongas: { n: 'Küngas metsa ääres', t: 'Siia mattis keegi oma varanduse ja pani risti peale, et keegi ei kaevaks.', saladus: 1 }
  },
  krypt: {
    eeskoda: { n: 'Eeskoda', t: 'Uks pandi kinni väljastpoolt. Küünejäljed on seespool.' },
    loov: { n: 'Pikihoone', t: 'Igal talul oli oma pink. Viimasel jumalateenistusel mahtusid kõik ühte.' },
    kell: { n: 'Tornialune', t: 'Kell kukkus öösel. Nöör ei katkenud, see on läbi lõigatud.' },
    ristimine: { n: 'Ristimiskivi', t: 'Vee peal on õhuke jää. Jää sees on väikese käe jälg.' },
    kaarkamber: { n: 'Käärkamber', t: 'Kirikuraamatu viimane rida lõpeb poole nime pealt. Sulg on murdunud.' },
    kantsel: { n: 'Kantsel', t: 'Kantslis on viimase jutluse leht. Seal on üks sõna ja see on maha tõmmatud.' },
    altar: { n: 'Altar', t: 'Altarilina on harutatud lõngaks. Keegi vajas seda sidumiseks.' }
  },
  krypt2: {
    vaesed: { n: 'Vaeste nurk', t: 'Siin lamavad need, kelle eest maksis kogudus. Arved on alles, nimesid ei ole.' },
    luukamber: { n: 'Luukamber', t: 'Luud on laotud liigi järgi. Nii mahtus rohkem.' },
    aadlikud: { n: 'Aschenfeldtide hauakamber', t: 'Kirstudel on üks ja sama nimi. Viimase kaas on lahti ja sees ei ole keegi lamanud.' },
    vara: { n: 'Kirikuvara', t: 'Hõbe peideti siia katku eest. Katk hõbedat ei otsinud.', saladus: 1 },
    aed: { n: 'Labidamehe aed', t: 'Muld on toodud ülevalt, labidatäie kaupa. Read on sirged. Ristid on tühjad.' }
  },
  raba: {
    laudtee: { n: 'Laudtee algus', t: 'Esimesse lauda on lõigatud kolme ehitaja nimed. Kolmas on pooleli.' },
    turbaaugud: { n: 'Turbaaugud', t: 'Augud on mehepikkused. Turvast nii ei lõigata.' },
    kell: { n: 'Vajunud kell', t: 'Kell vajus rappa koos reega, mis seda vedas. Tuulega see liigub, aga häält ei tee.' },
    vanker: { n: 'Vanker laukas', t: 'Kutsar sõitis tulede järgi. Tuled põlevad ikka veel.' },
    ussikivi: { n: 'Ussikivi', t: 'Kivil on puust kauss. Kivi ümber on maa siledaks lamatud, nagu oleks keegi kaua oodanud.' },
    kuivmets: { n: 'Surnud männid', t: 'Männid surid püsti ja kõik samal sügisel.' },
    onn: { n: 'Rabavahi onn', t: 'Rabavaht teadis iga mätast nimepidi. Tema jäljed lähevad üle vee ega vaju.' },
    otsas: { n: 'Laudtee lõpp', t: 'Siit edasi ei ole laudu kunagi olnud. Jäljed lähevad ikka edasi.' },
    saar: { n: 'Kuiv saar', t: 'Mänd, kivi ja kirst. Keegi oskas siia tulla ja tagasi ei läinud.', saladus: 1 }
  },
  uppunud: {
    teevette: { n: 'Tee vette', t: 'Külatee läheb järve ja tuleb teiselt poolt välja. Rattajäljed on värsked.' },
    katused: { n: 'Katused', t: 'Õlgede sisse on istutud lohk. Siin oodati paati kaua.' },
    torn: { n: 'Kellatorn', t: 'Tornis on koht kahele kellale. Õhtukella koht on tühi.' },
    kook: { n: 'Kaevukook', t: 'Kaev on järve põhjas. Kook käib ikka üles ja alla.' },
    hall: { n: 'Häll', t: 'Häll seisab kaldal puu all. See kiigub, kuigi tuult ei ole.' },
    ou: { n: 'Õu ilma majata', t: 'Maja on vee all, värav mitte. Värav on korralikult kinni pandud.' },
    tamm: { n: 'Paisutamm', t: 'Pais tehti mõisa rauakoja jaoks. Külale öeldi sellest järgmisel hommikul.' },
    auk: { n: 'Ussiauk', t: 'Auk kaldas on sile nagu kõri. Siit on käidud tuhat aastat.' },
    katuseots: { n: 'Kõrge katus', t: 'Siia katusele tassiti kõik, mis oli kallis. Inimesi siin ei ole.', saladus: 1 }
  },
  ussipesa: {
    nahk: { n: 'Nahk', t: 'Nahk on nelikümmend sammu pikk. See aeti maha kiirustades.' },
    munad: { n: 'Munakamber', t: 'Munad on külmad. Nende juures ei ole käidud sellest ajast, kui kroon ära viidi.' },
    kuld: { n: 'Rabakuld', t: 'Sõled, mündid ja sõrmused. Raba ei võtnud midagi. Kõik see toodi ise.', saladus: 1 },
    kauss: { n: 'Piimakauss', t: 'Väike kauss, paras lapse kätele. Põhjas on kuivanud piima ring.' },
    kroon: { n: 'Krooni koht', t: 'Kivis on rõngakujuline lohk. Kroon lamas siin nii kaua, et kivi andis järele.' }
  },
  mets: {
    laager: { n: 'Küti laager', t: 'Lõkkease on veel soe. Kõik püünised on seatud laagri poole.' },
    manni: { n: 'Männi pere puud', t: 'Männi pere kolis katku eest puu otsa. Redel tõmmati üles ja sinna see jäi.' },
    varesed: { n: 'Vareste tamm', t: 'Linnud istuvad ringis ja vahivad keskele. Keskel ei ole midagi.' },
    roovlid: { n: 'Röövlilaager', t: 'Vankrid on neljast talust. Midagi ei ole puudu. Asju ei olnudki neile vaja.' },
    tormimurd: { n: 'Tormimurd', t: 'Torm murdis puud ühel ööl ja ainult siin. Kõik tüved näitavad mõisa poole.' },
    miil: { n: 'Söepõletaja ase', t: 'Miil tahab valvajat seitse ööd. Kuuendast ööst on pink tühi.' },
    koobas: { n: 'Hundikoopa suu', t: 'Siia on tassitud luid kolme talve jagu. Ühelgi ei ole hambajälgi.' },
    ring: { n: 'Nõiaring', t: 'Ring on täiuslik. Rohtu selle sees ei ole kunagi tallatud.', saladus: 1 }
  },
  hiis: {
    linditee: { n: 'Linditee', t: 'Iga lint on üks palve. Vanad on sõlmega kinni, uued on ainult üle oksa visatud.' },
    ohvrikivi: { n: 'Ohvrikivi', t: 'Lohkudes on vesi ja vees mündid. Kõige uuemal on paruni vapp.' },
    riit: { n: 'Tuleriida ase', t: 'Siin põletati hiiehoidja. Rohi ei ole sellest kohast üle kasvanud.' },
    seitse: { n: 'Seitse kivi', t: 'Kuus kivi on vajunud ringi sisse. Seitsmes seisab sirgelt.' },
    kalme: { n: 'Kivikalme', t: 'Esivanemad lamavad peaga põhja poole. Viimane neist on end ümber pööranud.' },
    vaikus: { n: 'Vaikne puu', t: 'Oksad on linde täis. Nokad on lahti. Häält ei ole.' },
    raiesmik: { n: 'Raiesmik', t: 'Kolm kändu. Neljanda puuni jõuti, aga tagasi ei tuldud.' },
    tamm: { n: 'Suur Tamm', t: 'Tüves on sada kirvest. Puu on neist üle kasvanud.' },
    allikas: { n: 'Silmaallikas', t: 'Vesi on nii selge, et põhjas on näha sinu nägu. See ei ole peegeldus, see on põhjas.', saladus: 1 }
  },
  juured: {
    vaik: { n: 'Vaigukamber', t: 'Vaigu sees on kärbes, leht ja sõrmus. Sõrmus on sõrmes.' },
    kookonid: { n: 'Kookonid', t: 'Nad on hoolikalt juurtesse mähitud. Mõni neist hingab.' },
    kirved: { n: 'Kirveste sein', t: 'Kirved läksid tüvest läbi ja jõudsid siia. Varred on kasvama läinud.' },
    pesa: { n: 'Kuivanud pesa', t: 'Pesas on luud ja luude vahel hõbesõled. Kõik on ühe naise omad.', saladus: 1 },
    tuhk: { n: 'Tuhk juurte all', t: 'Juurte vahel on peotäis tuhka. Kõik juured kasvavad selle ümber, mitte läbi.' }
  },
  park: {
    varav: { n: 'Raudvärav', t: 'Lukk on väljaspool. Seda väravat ei pandud kinni tulijate eest.' },
    told: { n: 'Ümber läinud tõld', t: 'Tõllas oli koht neljale. Viies jooksis kõrval, kuni jaksas.' },
    kujud: { n: 'Esivanemate rida', t: 'Paruni esivanemad. Näod raiuti maha, et meelde jääks ainult üks.' },
    purskkaev: { n: 'Purskkaev', t: 'Vesi kadus samal päeval, kui mõisa all hakati kaevama.' },
    labyrint: { n: 'Hekilabürint', t: 'Aednik pügas teed iga nädal ümber. Teda ennast otsiti kaks päeva.' },
    lehtla: { n: 'Lehtla', t: 'Siin mängiti tantsuks ka sel ööl, kui küla uppus.' },
    duell: { n: 'Duelliplats', t: 'Kakskümmend sammu. Üks jäljerida pöördub ümber kümnendal.' },
    roosid: { n: 'Roosiaed', t: 'Roosid mähiti talveks lina sisse. Samal talvel maeti külas ilma linata.' },
    mois: { n: 'Mõisaesine', t: 'Igas aknas on tuli. Ükski vari ei liigu.' },
    salaaed: { n: 'Heki taga', t: 'Pink kahele. Ühele poole on lõigatud nimi, teiselt poolt on see välja lõigatud.', saladus: 1 }
  },
  mois: {
    hall: { n: 'Eeshall', t: 'Lühter kukkus keset külalisi. Muusika ei jäänud seisma.' },
    soogisaal: { n: 'Söögisaal', t: 'Laud on kaetud kaheteistkümnele. Kolmeteistkümnes tool seisab näoga seina poole.' },
    raamatukogu: { n: 'Raamatukogu', t: 'Kõigist raamatutest on välja lõigatud üks ja sama sõna.' },
    peeglisaal: { n: 'Peeglisaal', t: 'Peeglites on kõik nii nagu eile. Sind seal ei ole.' },
    muusika: { n: 'Muusikatuba', t: 'Klahvidel on tolm. Ühel klahvil ei ole.' },
    magamistuba: { n: 'Paruni magamistuba', t: 'Voodis ei ole kolm aastat magatud. Tool peegli ees on läbi istutud.' },
    maalid: { n: 'Portreekoridor', t: 'Näod on portreedelt välja põletatud. Põletaja hoidis küünalt väga rahulikult.' },
    kook: { n: 'Köök', t: 'Kokk pani paja tulele ja läks vaatama, kes hüüab.' },
    kabinet: { n: 'Lukus kabinet', t: 'Uks oli lukus. Võti oli teisel pool vaiba all, nagu oleks kedagi oodatud.', saladus: 1 }
  },
  rauakoda: {
    ahjud: { n: 'Suured ahjud', t: 'Ahje ei ole kolm aastat kustutatud. Kütjaid on vahetatud tihti.' },
    valu: { n: 'Valukoda', t: 'Liivas on käe vorm ja jala vorm. Näo vorme on üheksa ja ükski ei kõlvanud.' },
    vasar: { n: 'Vesivasar', t: 'Vesi on kuivanud. Vasar lööb ikka.' },
    ladu: { n: 'Taevaraua ladu', t: 'Kui panna kõrv kangi vastu, on kuulda, kuidas keegi loeb nimesid.', saladus: 1 },
    toolised: { n: 'Tööliste nurk', t: 'Nimi tuli väravas ära anda. Vastu sai numbri.' },
    nimesaal: { n: 'Nimesaal', t: 'Kolmel tahvlil on sama nimi. Ühest talle ei piisanud.' }
  },
  kaevandus: {
    suu: { n: 'Kaevanduse suu', t: 'Postil on kirjas, mitu meest alla läks. Arvu on iga päev väiksemaks parandatud.' },
    vagonetid: { n: 'Viimane vagonett', t: 'Vagonett tuli üles ilma meesteta. Lambid olid kõik sees ja põlesid.' },
    varing: { n: 'Varing', t: 'Varingu taga koputatakse. Kolm korda, siis on vaikus, siis jälle.' },
    kristallid: { n: 'Esimesed kristallid', t: 'Kristallid kasvavad sinnapoole, kus räägitakse.' },
    redelid: { n: 'Redelid', t: 'Redelid on läbi saetud. Ülaltpoolt.' },
    lambid: { n: 'Lambituba', t: 'Igal lambil on number. Numbri all on kriimustus, kus oli nimi.' },
    tasku: { n: 'Kinni müüritud õõs', t: 'Sein laoti üles kiirustades. Mört on pandud seestpoolt.', saladus: 1 }
  },
  sulg: {
    eesvolv: { n: 'Eesvõlv', t: 'Seintesse on raiutud inimesed ilma nägudeta. Raiuja ei eksinud.' },
    kujud: { n: 'Kujude rida', t: 'Seitse kuju. Kuus vaatab alla, seitsmes ukse poole.' },
    valve: { n: 'Valvekamber', t: 'Valvurid seisavad ikka veel. Neile ei öelnud keegi, et aeg on täis.' },
    kivid: { n: 'Kuus nimekivi', t: 'Kuus kivi hõõgub. Seitsmes koht on tühi ja puhas.' },
    uks: { n: 'Viimane uks', t: 'Uks suleti seestpoolt.' },
    annid: { n: 'Andide kamber', t: 'Siia toodi seitse eset. Jäljed tolmus on alles, igaüks oma kujuga.', saladus: 1 }
  },
  haud: {
    ribid: { n: 'Ribid', t: 'Need ei ole sambad.' },
    nimepuu: { n: 'Nimepuu', t: 'Igal sildil on nimi, mida prooviti. Ükski ei sobinud.' },
    kaed: { n: 'Klaasist käed', t: 'Nad ei püüdnud põgeneda. Nad püüdsid kinni hoida.' },
    syda: { n: 'Vana Päike', t: 'Ta on suur ja külm. Ta kuulab.' },
    kild: { n: 'Esimene kild', t: 'See tükk murdus küljest enne kukkumist. See mäletab veel, kuidas oli ülal.', saladus: 1 }
  },
  kaev: {
    algus: { n: 'Kaevu serv', t: 'Kivi kukub ja kukub. Häält ei tulegi.' }
  },
  laev: {
    lastiruum: { n: 'Lastiruum', t: 'Tünnid on kinni ja kuivad. Siin ei surnud keegi janusse.' },
    kajutid: { n: 'Kajutid', t: 'Ustele on kriidiga rist tõmmatud. Viimane rist on tehtud seestpoolt.' },
    kapten: { n: 'Kapteni kajut', t: 'Logiraamatu järgi sõidab laev ikka veel.' }
  },
  kelder: {
    varud: { n: 'Talvevarud', t: 'Toitu oleks jätkunud kevadeni. Inimesi ei jätkunud.' },
    asemed: { n: 'Asemed', t: 'Viis aset. Kuuendat ei tehtudki.' },
    tagakelder: { n: 'Tagumine kelder', t: 'Vahesein on tehtud hiljem ja kiiresti.' }
  },
  roosaar: {
    maabumine: { n: 'Rada pilliroos', t: 'Roog on pooleks murtud. Murdekohad on alles rohelised.' },
    mets: { n: 'Kalmistusaar', t: 'Siia toodi need, keda kiriku juurde ei lubatud.' },
    laulukivi: { n: 'Laulukivi', t: 'Kivi on istumisest sile. Vee pool on see alati märg.' }
  },
  veski: {
    jahuruum: { n: 'Jahuruum', t: 'Jahus on jäljed. Need lähevad kaaluni ja tagasi, kaaluni ja tagasi.' },
    kivid: { n: 'Veskikivide ruum', t: 'Kivid käivad tühjalt. Kellelgi ei ole südant neid peatada.' },
    luus: { n: 'Lüüsikamber', t: 'Lüüsi pani kinni mölder ise. Uus veski lubati talle suusõnal.' }
  },
  hundikoobas: {
    luuaed: { n: 'Luuaed', t: 'Luud on laotud ritta, suuremad ees. Nii teeb inimene.' },
    asemed: { n: 'Hundiasemed', t: 'Asemetel on särgid. Kõik on terved ja kokku volditud.' },
    sygavik: { n: 'Koopa põhi', t: 'Seinal on Hundi talu märk. See on tehtud küünega.' }
  },
  kabel: {
    saal: { n: 'Kabelisaal', t: 'Kivid seinas on lohkudega. Need olid kunagi hiies.' },
    kong: { n: 'Kong', t: 'Siin hoiti hiiehoidjat kolm ööd. Seinal on kolm kriipsu ja üks lind.' }
  },
  viinakook: {
    kelder: { n: 'Vaadikelder', t: 'Iga vaat on ühe küla vili. Külade nimed on vaatidel, külasid enam ei ole.' },
    ahi: { n: 'Viinaahi', t: 'Ahi on kuum. Ajaja jäi sinnasamasse magama ja tööd tegi edasi keegi teine.' }
  },
  saht: {
    kukkumine: { n: 'Kukkumiskoht', t: 'Siit kukkus läbi terve vahetus. Järgmine saadeti neid otsima.' },
    pohi: { n: 'Šahti põhi', t: 'Kiivrid on reas. Keegi loeb neid iga päev üle.' }
  }
};
for (const a in M.kohad) for (const k in M.kohad[a]) M.kohad[a][k].id = k;

/* ---------- Ilm: iga ala oma meeleolu ----------
   taust = ümbritsev valgus, suund = kust taevavalgus tuleb (maailma teljed, z üles), varv × tugevus = taevavalgus (mootor korrutab taust × 1,5 ja taevavalgus × 1,9),
   udu { v, tihedus }, sadu null|'vihm'|'lehed'|'tuhk'|'lumi'|'sademed'|'tolm', toon = värvitoon (mootor) */
const I = (taust, suund, varv, tugevus, uv, ut, sadu, toon) => ({ taust, suund, varv, tugevus, udu: { v: uv, tihedus: ut }, sadu, toon });
M.ILM = {
  kyla:      I([.14, .135, .20], [-.55, -.45, .5], [1.05, .66, .42], .85, [.34, .34, .42], .08, 'lehed', 'kyla'),        // viimane soe valgus mere poolt
  rand:      I([.13, .17, .23], [-.45, -.7, .55], [.60, .80, 1.05], .85, [.34, .42, .50], .17, null, 'rand'),
  talud:     I([.12, .15, .24], [-.6, -.4, .6], [.58, .72, 1.08], 1.0, [.32, .33, .36], .10, 'lehed', 'talud'),
  katkumagi: I([.11, .14, .165], [-.3, -.75, .6], [.60, .76, .86], .75, [.33, .37, .38], .18, 'vihm', 'katkumagi'),
  krypt:     I([.075, .08, .10], [.5, -.5, .7], [.50, .62, .82], .20, [.20, .22, .27], .05, 'tolm', 'krypt'),
  krypt2:    I([.062, .072, .092], [.4, -.5, .8], [.42, .54, .74], .16, [.14, .17, .21], .10, null, 'krypt'),
  raba:      I([.10, .145, .15], [-.4, -.5, .75], [.52, .80, .78], .75, [.34, .42, .39], .30, null, 'raba'),
  uppunud:   I([.10, .15, .20], [-.6, -.3, .7], [.50, .75, .95], .80, [.28, .38, .43], .24, 'vihm', 'uppunud'),
  ussipesa:  I([.075, .095, .08], [.3, -.6, .8], [.44, .62, .46], .18, [.16, .23, .17], .12, 'tolm', 'ussipesa'),
  mets:      I([.10, .11, .15], [.55, -.55, .62], [1.0, .76, .48], .75, [.25, .25, .24], .15, 'lehed', 'mets'),
  hiis:      I([.11, .13, .15], [-.35, -.6, .75], [.95, .86, .55], .85, [.32, .34, .29], .20, 'tolm', 'hiis'),
  juured:    I([.08, .074, .064], [.3, -.6, .8], [.62, .50, .32], .18, [.22, .16, .09], .10, 'tolm', 'juured'),
  park:      I([.10, .12, .19], [.6, -.45, .6], [.55, .68, 1.08], .95, [.27, .30, .38], .14, 'lehed', 'park'),
  mois:      I([.085, .075, .085], [.5, -.5, .8], [.66, .60, .74], .16, [.20, .17, .20], .04, 'tolm', 'mois'),
  rauakoda:  I([.075, .055, .05], [.4, -.6, .7], [.92, .50, .30], .15, [.26, .14, .09], .10, 'sademed', 'rauakoda'),
  kaevandus: I([.068, .066, .078], [.3, -.6, .8], [.52, .50, .58], .15, [.17, .14, .14], .10, 'tolm', 'kaevandus'),
  sulg:      I([.072, .072, .086], [-.4, -.6, .8], [.60, .58, .64], .19, [.17, .16, .19], .08, 'tolm', 'sulg'),
  haud:      I([.072, .058, .084], [.2, -.7, .7], [.62, .40, .56], .22, [.20, .08, .08], .12, 'tuhk', 'haud'),
  kaev:      I([.066, .068, .088], [.3, -.6, .8], [.46, .50, .70], .16, [.14, .15, .20], .12, null, 'krypt'),
  laev:      I([.068, .084, .10], [-.4, -.6, .7], [.44, .60, .72], .20, [.17, .24, .28], .10, null, 'uppunud'),
  kelder:    I([.068, .065, .066], [.3, -.6, .8], [.56, .50, .44], .14, [.15, .13, .11], .05, 'tolm', 'krypt'),
  roosaar:   I([.105, .145, .14], [-.4, -.5, .7], [.60, .82, .66], .75, [.33, .39, .33], .28, null, 'raba'),
  veski:     I([.080, .086, .096], [-.4, -.6, .7], [.54, .62, .70], .22, [.20, .23, .25], .06, 'tolm', 'uppunud'),
  hundikoobas: I([.074, .074, .088], [.3, -.6, .8], [.50, .54, .66], .17, [.15, .15, .18], .08, null, 'mets'),
  kabel:     I([.070, .074, .082], [.5, -.5, .7], [.62, .68, .76], .20, [.19, .20, .22], .06, 'tolm', 'krypt'),
  viinakook: I([.085, .070, .062], [.4, -.6, .7], [.86, .56, .34], .19, [.23, .16, .11], .08, 'tolm', 'rauakoda'),
  saht:      I([.062, .060, .072], [.3, -.6, .8], [.48, .44, .54], .13, [.16, .10, .10], .12, 'tolm', 'kaevandus')
};
/* Küla pärast lõppu: 'ytle' punane õhtu, rahvas rannas; 'anna' kuldne hommik; 'sulge' hall hommik */
M.HOMMIK = {
  ytle:  { taust: [.27, .19, .22], suund: [-.72, -.42, .34], varv: [1, .40, .24], tugevus: 1.15, udu: { v: [.62, .32, .30], tihedus: .07 }, sadu: null, toon: 'hommik' },
  anna:  { taust: [.29, .27, .27], suund: [-.60, -.45, .55], varv: [1, .76, .46], tugevus: 1.10, udu: { v: [.66, .54, .42], tihedus: .06 }, sadu: null, toon: 'hommik' },
  sulge: { taust: [.25, .27, .31], suund: [-.55, -.50, .66], varv: [.86, .88, .92], tugevus: .78, udu: { v: [.55, .58, .64], tihedus: .10 }, sadu: null, toon: 'rand' }
};
/* Teisel saarel on oma valgus: seda esimese saare lõpp ei muuda */
M.ilm = (id, o) => {
  if (M.alad[id] && M.alad[id].talv) return R.koopia(M.ILM[id]); if (id === 'kyla' && M.talvel && M.talvel(o && o.K)) return R.koopia(M.ILM.kylatalv);      // 9. peatükk: talve ei soojenda ükski lõpp
  const q = R.koopia(M.ILM[(o && o.ilme) || id] || M.ILM.kelder), l = o && o.K && M.saar(id) === 1 ? M.hommik(o.K) : ''; if (!l) return q; const h = R.koopia(M.HOMMIK[l]); if (id === 'kyla') return Object.assign(q, h);
  // päike on tagasi ka mujal: välialad jäävad oma nägu, aga valgus on soojem ja udu hõredam (vanadel aegadel, raskusel 1–2, on jälle hämar)
  if (M.alad[id] && !M.alad[id].sees && !o.raskus) { const s = (a, b, k) => a.map((v, i) => v * (1 - k) + b[i] * k); q.taust = s(q.taust, h.taust, .45); q.varv = s(q.varv, h.varv, .55); q.tugevus = q.tugevus * .5 + h.tugevus * .65; q.suund = h.suund; q.udu.tihedus *= .6; q.udu.v = s(q.udu.v, h.udu.v, .4); if (q.sadu === 'vihm') q.sadu = null; } return q;
};
/* Milline lõpp on kangelasel tehtud: 'ytle' | 'anna' | 'sulge' | '' (lipu lopp paneb juhtkood) */
M.hommik = K => { const l = (K && K.edu && K.edu.lipud) || {}; for (const k in M.HOMMIK) if (l.lopp === k || l['lopp_' + k]) return k; return ''; };
M.HELI = {
  kyla: { muusika: 'kyla', taust: 'kyla' }, rand: { muusika: 'rand', taust: 'meri' }, talud: { muusika: 'talud', taust: 'tuul' }, katkumagi: { muusika: 'katku', taust: 'vihm' }, krypt: { muusika: 'kirik', taust: 'kirik' }, krypt2: { muusika: 'krypt', taust: 'krypt' },
  raba: { muusika: 'raba', taust: 'raba' }, uppunud: { muusika: 'uppunud', taust: 'vesi' }, ussipesa: { muusika: 'ussipesa', taust: 'koobas' }, mets: { muusika: 'mets', taust: 'mets' }, hiis: { muusika: 'hiis', taust: 'vaikus' }, juured: { muusika: 'juured', taust: 'koobas' },
  park: { muusika: 'mois', taust: 'park' }, mois: { muusika: 'mois', taust: 'maja' }, rauakoda: { muusika: 'rauakoda', taust: 'ahjud' }, kaevandus: { muusika: 'kaevandus', taust: 'kaevandus' }, sulg: { muusika: 'sulg', taust: 'sulg' }, haud: { muusika: 'haud', taust: 'haud' }, kaev: { muusika: 'krypt', taust: 'koobas' },
  laev: { muusika: 'rand', taust: 'vesi' }, kelder: { muusika: 'talud', taust: 'koobas' }, roosaar: { muusika: 'raba', taust: 'raba' }, veski: { muusika: 'uppunud', taust: 'vesi' }, hundikoobas: { muusika: 'mets', taust: 'koobas' }, kabel: { muusika: 'kirik', taust: 'kirik' }, viinakook: { muusika: 'rauakoda', taust: 'ahjud' }, saht: { muusika: 'kaevandus', taust: 'kaevandus' }
};

/* ---------- Kaks saart ----------
   Kodu on küla, kuhu lõng koju toob ja kus kangelane pärast surma ärkab. Käändes nimed on siin valmis, lõppu juurde ei liideta (inglise keeles on väljend teistsugune). */
M.SAARED = {
  1: { nimi: 'Loojasaar', kodu: 'kyla', kohas: 'Koidu külas', kohta: 'Koidu külla' },
  2: { nimi: 'Päevasaar', kodu: 'sadam', kohas: 'Õhtu sadamas', kohta: 'Õhtu sadamasse' }
};
M.saar = id => (M.alad[id] && M.alad[id].saar) || 1;
/* Selle saare kodu, kus on ala id: { id, kohas, kohta }. Kuni teise saare kodu ei ole tehtud, on kodu Koidu küla. */
M.kodu = id => { const s = M.SAARED[M.saar(id)] || M.SAARED[1], q = M.alad[s.kodu] ? s : M.SAARED[1]; return { id: q.kodu, kohas: q.kohas, kohta: q.kohta }; };
/* Kes mida teeb: sama töö, igal saarel oma inimene. roll: sepp | pood | mall (laud, kus asju ära tuntakse) | ravi | aidakast | pors; '' = seda ei paku siin keegi */
M.TEENIJAD = {
  1: { sepp: 'laas', pood: 'rein', mall: 'ell', ravi: 'viiu', pors: 'rein' },
  2: { sepp: 'ott', pood: 'hilja', mall: 'kreet', ravi: 'ingel', aidakast: 'charlotte', pors: 'rein' }
};
M.teenija = (roll, saar) => (M.TEENIJAD[saar] || M.TEENIJAD[1])[roll] || '';
/* Kas see paik on selle kangelase mängus olemas (kaart, loendid, teejuht, väljapääs) */
const tingimus = (K, kui) => { if (R.lugu && R.lugu.sobib) return !!R.lugu.sobib(K, kui); const l = (K && K.edu && K.edu.lipud) || {}; return [].concat(kui.on || []).every(f => l[f]) && ![].concat(kui.ei || []).some(f => l[f]); };
/* Paiga laadimislause: teisel saarel võib see looga muutuda (M.LYHI_HILJEM, maailm2.js) */
M.lyhi = (A, K) => { const T = M.LYHI_HILJEM, l = K && K.edu && K.edu.lipud; if (T && l) for (const id in T) if (M.alad[id] === A && [].concat(T[id][0]).every(n => l[n])) return T[id][1]; return (A && A.lyhi) || ''; };
M.nahtav = (K, id) => { const A = M.alad[id], kui = A && (A.kui || (A.saar > 1 ? { on: ['lopp'] } : null)); return !!A && (!kui || tingimus(K, kui)); };
/* Kas kangelane tohib sinna minna. Teisele saarele saab siis, kui pulmakutse on loetud; kes on seal juba käinud, pääseb alati tagasi */
M.lahti = (K, id) => { if (M.saar(id) === 1) return !!M.alad[id]; if (!M.nahtav(K, id)) return false; if (M.saar(id) === 3) return true; const E = (K && K.edu) || {}; if (M.alad[id].lahti && !M.alad[id].lahti(K)) return false; return !(R.lugu && R.lugu.kirjad && R.lugu.kirjad.pulmakutse) || !!(E.kaidud && E.kaidud[M.SAARED[2].kodu]) || (Array.isArray(E.loetud) && E.loetud.includes('pulmakutse')); };
/* Raskus kehtib seal, mille lugu on läbi: teisel saarel on see 0, kuni lipp lopp2 puudub */
/* Kas ala tõuseb kangelasega kaasa: teine saar ja 9. peatüki talv */
/* Mis lehel paik kaardil ja raamatus on: Jäätee kuulub kaardil mandri juurde (väli leht), ehkki kodu on tal veel saarel */
M.leht = id => (M.alad[id] && M.alad[id].leht) || M.saar(id);
M.touseb = id => M.saar(id) > 1 || !!(M.alad[id] && M.alad[id].talv);
const saabusVali = id => (M.alad[id] && M.alad[id].saabus) || (M.saar(id) > 1 ? 'saabus2' : 'saabus3');      // 10. peatüki aladel on oma arv: saabus4 (maailm4.js)
M.raskus = (K, id) => (M.alad[id] && (M.alad[id].talv || M.alad[id].labi) ? (K && K.edu && K.edu.lipud && K.edu.lipud[M.alad[id].labi || 'peatykk9_labi'] && K.raskus) || 0 : M.saar(id) === 1 || (K && K.edu && K.edu.lipud && K.edu.lipud.lopp2) ? (K && K.raskus) || 0 : 0);
/* Ala tasemed [algus, lõpp] nii, nagu neid näitavad kaart ja sildid. Teine saar tõuseb kangelasega kaasa: E.saabus2 on tase, millega ta sinna esimest korda jõudis,
   ja ükski paik ei ole sellest rohkem kui ühe võrra madalam. raskus: kui see on juba teada (koos mängides ütleb selle võõrustaja). Bossi tase on ala ülemine. */
M.saabub = K => { const V = Object.values((K && K.varustus) || {}).filter(e => e && e.t > 0); return Math.max((K && K.tase) || 1, V.length ? Math.round(V.reduce((s, e) => s + e.t, 0) / V.length) : 0); };      // tase või seljas olevate asjade keskmine tase (Põhjatust kaevust saab asju kuni 60. tasemeni)
M.saabus = (K, id) => { if (K && K.edu && M.touseb(id)) { const v = saabusVali(id); if (!K.edu[v]) K.edu[v] = M.saabub(K); } };      // esimene kord üle mere: tase jääb meelde
M.tasemed = (K, id, raskus) => {
  const t = (M.alad[id] || {}).tase || [1, 1]; if (!M.touseb(id)) return t.slice(); const r = raskus === undefined || raskus === null ? M.raskus(K, id) : raskus, s = Math.floor(((K && K.edu && K.edu[saabusVali(id)]) || M.saabub(K)) - 1);
  return t.map(a => (r ? Math.round((r > 1 ? 56 : 50) + (a - 38) / 2) : Math.max(a, s)));
};
/* Kus kangelane seisab, kui mäng avatakse: välialal sealsamas, koopas ja majas selle saare kodus. Pooleli jäänud ülesõit algab otsast. */
M.jatkab = K => { const E = (K && K.edu) || {}, id = E.ala, A = M.alad[id]; return A && !A.sees ? id : M.saar(id) === 1 && E.kaidud && !E.kaidud[M.SAARED[1].kodu] ? 'rand' : M.kodu(id).id; };

if (M.seo) M.seo();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

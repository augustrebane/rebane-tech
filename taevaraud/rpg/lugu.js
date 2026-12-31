'use strict';
/* Taevaraud: lugu. Tegelased, ülesanded, bossid, proloog, lõpud, nimega koletised, vihjed ja lühikesed read.
   Dialoogid: lugu-dialoogid.js. Kirjad, nende kohad ja koodeks: lugu-koodeks.js. Esemete ja talude lood: lugu-esemed.js.
   Failide järjekord ei ole tähtis. Leping: rpg/LEPING.md, jaotis 11. Maailm: rpg/MAAILM.md.

   TEKSTID. {nimi} on kangelase nimi, alati nimetavas käändes; asendab R.lugu.tekst(K, s). Rea (repliigi) kuju on kõikjal [rääkija, tekst].
   Rääkija 'mina' on kangelane, 'jutustaja' on kirjeldus ilma rääkijata (kaldkirjas, nimeta).

   TINGIMUS (kui). { yl, etapp, on, ei } nagu lepingus; etapp võib olla loend. Lisaks nimi: 'Liisu' (K.edu.nimed sisaldab), eiNimi, peatykk: [vähim, suurim],
   ese: 'paariline' (nimega ese on seljas), saar: 1 | 2 (kummal saarel kangelane praegu on), vanaRelv: 10 (relv on kangelase tasemest vähemalt nii palju maha jäänud või puudub). Kontrollib R.lugu.sobib(K, kui). Alamdialoogid (väli alam: 1) avanevad ainult valiku kaudu.

   SIHT. 'raagi' täitub, kui näidati dialoogi, mille kui.yl ja kui.etapp on sama ülesande sama etapp. 'tapa' t on koletise, bossi või nimega koletise id.
   'loe' ja 'kasuta' täituvad kohe ka siis, kui kiri on juba loetud või objekt juba kasutatud. 'leia' loeb paigutuse kirjeid, millel on sama asi (kasutatud või loetud).
   'joua' ilma kohata täitub alale jõudmisel.

   TEGU. { lipp, alusta, lopeta, anna, ava, nimi, lopp: 'sulge'|'anna'|'ytle', mine: 'ala' või 'ala:koht' }. ava, lopp ja mine täidab vestluse aken, muu R.yl.tee. Ühes teos võib olla mitu võtit. anna on sama kujuga nagu tasu:
   { xp, taaler, ese: 'u:id', mark: 'id', tooraine: { taevas: 1 }, joogid: 1 (mõlemad joogid täis) }. Ese 'relv' on sama liiki haruldane relv, mis tal käes on, kangelase tasemel. Viimase etapi täitumine lõpetab ülesande ise ja annab tasu.

   BOSSI NIMI. Kirjad annavad nime tükke (nimeOsa: { boss, osa: 'Lii··' }). R.lugu.nimeSeis(K, boss) → { mask, valmis, nimi }. Kui valmis, lisa nimi K.edu.nimed hulka
   ja luba võitluses hüüda. Pärast võitu ava R.yl.dialoog(K, bossi id): need dialoogid on kirjas nagu külarahval (npc = bossi id). */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};

/* ---------- Tegelased. ala ja koht: kus seisab; teenused: mida L.ava() avab; kui: millal seal on ---------- */
L.tegelased = {
  ell: { nimi: 'Mäletaja Ell', amet: 'mäletaja', vanus: 71, ala: 'kyla', koht: 'sein', teenused: ['mall'],
    kirjeldus: 'Koob iga surnu nime kindakirjaks. Tunneb ära asju, mida keegi teine ei tunne, ja võtab needusi maha.' },
  laas: { nimi: 'Pime sepp Laas', amet: 'sepp', vanus: 52, ala: 'kyla', koht: 'sepikoda', teenused: ['sepp'],
    kirjeldus: 'Ei näe, aga kuuleb rauast, kelle käes see on olnud. Taob, sulatab ja parandab.' },
  rein: { nimi: 'Hiiu Rein', amet: 'kaupmees', vanus: 38, ala: 'kyla', koht: 'pood', teenused: ['pood', 'pors'],
    kirjeldus: 'Hiidlane, kes tuli saarele kauplema ega saa enam ära. Teeb nalja, kui hakkab kartma.' },
  holst: { nimi: 'Õpetaja Holst', amet: 'kirikuõpetaja', vanus: 63, ala: 'kyla', koht: 'mardituba', teenused: [],
    kirjeldus: 'Kirikuõpetaja ilma kirikuta. Vastab igale küsimusele peale selle, mida küsiti.' },
  viiu: { nimi: 'Ravitseja Viiu', amet: 'ravitseja', vanus: 29, ala: 'kyla', koht: 'saun', teenused: ['ravi'],
    kirjeldus: 'Keedab jooke ega raiska sõnu. Mattis oma mehe ise ja nimepidi, viimasena kogu saarel.' },
  tonis: { nimi: 'Tõnis', amet: 'mõisasulane', vanus: 24, ala: 'kyla', koht: 'saun', teenused: [], kui: { on: ['peatykk1_labi'] },
    kirjeldus: 'Põgenes mõisast. Vaatab maha, kui talle otsa vaadata.' },
  miina: { nimi: 'Miina', amet: 'laps', vanus: 8, ala: 'kyla', koht: 'kaev', teenused: [],
    kirjeldus: 'Ei räägi. Joonistab söega ühte ja sama punast joont mere kohale.' },
  jupp: { nimi: 'Jupp', amet: 'kratt', vanus: 0, ala: 'kyla', koht: 'kaev', teenused: [],
    kirjeldus: 'Luud, pada ja vankriratas. Nõuab tööd. Korjab taalreid ja viib kraami külla.' },
  jaen: { nimi: 'Paadimees Jaen', amet: 'paadimees', vanus: 0, ala: 'kyla', koht: 'sild', teenused: [], kui: { ei: ['jaen_laks'] },
    kirjeldus: 'Toob inimesi saarele. Ei lähe kunagi kaldast kaugemale. Keegi ei mäleta teda nooremana.' },
  kylamees: { nimi: 'Koidu Mihkel', amet: 'peremees', vanus: 47, ala: 'kyla', koht: 'kaev', teenused: [], kirjeldus: 'Ütleb, et küla on väike, aga terve. Ütleb seda iga päev.' },
  kylanaine: { nimi: 'Koidu Tiiu', amet: 'perenaine', vanus: 44, ala: 'kyla', koht: 'elli_maja', teenused: [], kirjeldus: 'Allikalt tulnud perenaine. Kaasavaraks oli ämber.' },
  kylamees2: { nimi: 'Vana Siim', amet: 'kalur', vanus: 66, ala: 'kyla', koht: 'sild', teenused: [], kirjeldus: 'Käis enne katku iga päev merel. Nüüd parandab terveid võrke.' },
  mina: { nimi: '{nimi}', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  jutustaja: { nimi: '', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  labidamees: { nimi: 'Labidamees', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  ussikuningas: { nimi: 'Ussikuningas', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  suurtamm: { nimi: 'Suur Tamm', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  tuhaparun: { nimi: 'Tuhaparun', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  vanapaike: { nimi: 'Vana Päike', amet: '', vanus: 0, teenused: [], kirjeldus: '' }
};

/* ---------- Peatükid: tiitelkaart alguses ja kokkuvõte pärast lõppu ---------- */
L.peatykid = [
  { nr: 1, yl: 'nimeta', nimi: 'Nimeta hauad',
    tekst: 'Suvel 1710 kaevas üks mees kolmsada kaksteist hauda. Viimase juures hakkas õpetaja nime kirja panema. Kolmanda tähe järel oli see neil mõlemal meelest läinud.',
    kokkuvote: 'Surnud tulevad koju, sest keegi ei tea nende nimesid ega oska neid tagasi saata. Kirikuraamatu esimesel lehel on seitse rida, mis on noaga maha kraabitud.' },
  { nr: 2, yl: 'kroon', nimi: 'Varastatud kroon',
    tekst: 'Raba andis alati kõik tagasi: labida, saapa, eksinud lehma. Siis võeti rabalt midagi, ja nüüd ei anna ta enam midagi.',
    kokkuvote: 'Kraabitud lehel olid seitsme inimese nimed. Kui need üles kirjutati, liigutas keegi end maa all. Kui need maha kraabiti, jäi ta vait. Mida need seitse tegid, seda teavad kivid hiies.' },
  { nr: 3, yl: 'hiis', nimi: 'Vaikne hiis',
    tekst: 'Hiies ei laula linnud. Vanad inimesed ütlevad, et linnud kuulavad. Mida nad kuulavad, seda ei ütle keegi.',
    kokkuvote: 'Seitse inimest andsid ära oma nimed, et panna magama see, kes lebab kraatri all. Kuus läksid alla. Seitsmes ei tulnud.' },
  { nr: 4, yl: 'parun', nimi: 'Mees, kes tahtis meelde jääda',
    tekst: 'Mõisas on härra nimi igal lusikal. Ka kahvlitel. Ka koera kaelarihmal. Koera nime ei ole kusagil.',
    kokkuvote: 'Parun avas haua, et sealt taevarauda kaevata. Sellest peale hüüab keegi öösiti nimesid. Parun kirjutas need üles. Viimane nimi raamatus on sinu oma.' },
  { nr: 5, yl: 'paike', nimi: 'Päikesehaud',
    tekst: 'Kraatri põhjas ei püsinud lumi kunagi maas. Seda teadsid kõik. Keegi ei küsinud, kes seal all nii soe on.',
    kokkuvote: 'Ta ei olnud kuri. Ta oli hüüdnud kõiki ja keegi ei olnud hüüdnud teda.' }
];

/* ---------- Ülesanded. alguses: 1 = käsil kohe mängu algusest. Kogemuse suurus: põhilugu umbes terve tase, kõrvallugu umbes kolmandik ---------- */
const PEA = L.PEA = [0, 500, 1700, 4000, 8500, 20000, 30000, 41000, 55000], KORV = L.KORV = [0, 140, 500, 1200, 2600, 5000, 10000, 14000, 18000];      // indeks on peatüki number
const yl = L.ylesanded = {};
yl.nimeta = { nimi: 'Nimeta hauad', peatykk: 1, pea: 1, alguses: 1, etapid: [
  { id: 'kylla', tekst: 'Mine rannalt üles Koidu külla.', siht: { k: 'joua', ala: 'kyla' } },
  { id: 'ell', tekst: 'Räägi Mäletaja Elliga. Ta istub mälestusseina all.', siht: { k: 'raagi', npc: 'ell' } },
  { id: 'holst', tekst: 'Küsi õpetaja Holstilt, kus on kirikuraamat.', siht: { k: 'raagi', npc: 'holst' } },
  { id: 'magi', tekst: 'Mine läbi Tühjade talude Katkumäele.', siht: { k: 'joua', ala: 'katkumagi' } },
  { id: 'haud', tekst: 'Leia Katkumäelt väike haud, mille peal on nukk.', siht: { k: 'loe', kiri: 'nukk' } },
  { id: 'raamat', tekst: 'Leia Püha Mardi kirikust kirikuraamat ja loe seda.', siht: { k: 'loe', kiri: 'kirikuraamat' } },
  { id: 'labidamees', tekst: 'Võida Labidamees kiriku all krüptis. Ta otsib oma tütre nime. Kui sa seda tead, hüüa see võitluse ajal välja.', lyhi: 'Võida Labidamees kiriku all krüptis.', siht: { k: 'tapa', t: 'labidamees', n: 1 } },
  { id: 'tagasi', tekst: 'Vii kirikuraamat õpetaja Holstile.', siht: { k: 'raagi', npc: 'holst' } } ],
  tasu: { xp: PEA[1], taaler: 120, ese: 'u:meelitu_solg' } };
yl.kroon = { nimi: 'Varastatud kroon', peatykk: 2, pea: 1, etapid: [
  { id: 'viiu', tekst: 'Räägi ravitseja Viiuga. Külakaevus on ussid.', siht: { k: 'raagi', npc: 'viiu' } },
  { id: 'tonis', tekst: 'Räägi haige Tõnisega. Ta lamab sauna juures.', siht: { k: 'raagi', npc: 'tonis' } },
  { id: 'kyla', tekst: 'Mine läbi Udusoo Uppunud külla.', siht: { k: 'joua', ala: 'uppunud' } },
  { id: 'torn', tekst: 'Leia Uppunud küla kellatorni juurest kirst, kuhu Tõnis krooni peitis.', lyhi: 'Leia Uppunud küla kellatorni juurest kirst krooniga.', siht: { k: 'loe', kiri: 'krooni_varrukas' } },
  { id: 'pesa', tekst: 'Vii kroon Ussikuninga pessa.', siht: { k: 'joua', ala: 'ussipesa' } },
  { id: 'ussikuningas', tekst: 'Võida Ussikuningas. Kunagi andis üks laps talle nime. Otsi seda hällilaulust ja vanast piimakausist.', lyhi: 'Võida Ussikuningas.', siht: { k: 'tapa', t: 'ussikuningas', n: 1 } },
  { id: 'tagasi', tekst: 'Mine krooniga õpetaja Holsti juurde ja loe kraabitud lehte.', siht: { k: 'raagi', npc: 'holst' } } ],
  tasu: { xp: PEA[2], taaler: 300, ese: 'u:ussikroon' } };
yl.hiis = { nimi: 'Vaikne hiis', peatykk: 3, pea: 1, etapid: [
  { id: 'laas', tekst: 'Räägi sepp Laasiga. Ta teab, kuidas hiide saab.', siht: { k: 'raagi', npc: 'laas' } },
  { id: 'mets', tekst: 'Mine läbi Varesemetsa Vaiksesse hiide.', siht: { k: 'joua', ala: 'hiis' } },
  { id: 'kohus', tekst: 'Loe kohtupaberit tuleriida aseme juures.', siht: { k: 'loe', kiri: 'kohtuprotokoll' } },
  { id: 'kivi', tekst: 'Loe seitsmendat kivi. Ussikuninga kroon aitab vana kirja lugeda.', lyhi: 'Loe seitsmendat kivi.', siht: { k: 'loe', kiri: 'kivi_7' } },
  { id: 'juured', tekst: 'Mine Suure Tamme juurte alla.', siht: { k: 'joua', ala: 'juured' } },
  { id: 'suurtamm', tekst: 'Võida Suur Tamm. Tema all on hiiehoidja tuhk. Naise nimi on jäänud lindile ja kännu laulusse.', lyhi: 'Võida Suur Tamm.', siht: { k: 'tapa', t: 'suurtamm', n: 1 } },
  { id: 'tagasi', tekst: 'Räägi Elliga.', siht: { k: 'raagi', npc: 'ell' } } ],
  tasu: { xp: PEA[3], taaler: 700, ese: 'u:himot_myts' } };
yl.parun = { nimi: 'Mees, kes tahtis meelde jääda', peatykk: 4, pea: 1, etapid: [
  { id: 'tonis', tekst: 'Räägi Tõnisega. Ta teenis mõisas ja tunneb maja.', siht: { k: 'raagi', npc: 'tonis' } },
  { id: 'mois', tekst: 'Mine läbi Mõisapargi Tuhamõisa.', siht: { k: 'joua', ala: 'mois' } },
  { id: 'markmik', tekst: 'Leia mõisa raamatukogust paruni märkmik ja loe seda.', siht: { k: 'loe', kiri: 'paruni_markmik' } },
  { id: 'rauakoda', tekst: 'Mine Rauakotta.', siht: { k: 'joua', ala: 'rauakoda' } },
  { id: 'tuhaparun', tekst: 'Võida Tuhaparun. Ära hüüa tema nime, see teeb ta tugevamaks. Purusta kolm nimetahvlit.', lyhi: 'Võida Tuhaparun. Purusta kolm nimetahvlit, ära hüüa tema nime.', siht: { k: 'tapa', t: 'tuhaparun', n: 1 } },
  { id: 'raamat', tekst: 'Loe nimesaalis paruni nimede raamatut.', siht: { k: 'loe', kiri: 'nimede_raamat' } },
  { id: 'tagasi', tekst: 'Vii nimede raamat õpetaja Holstile.', siht: { k: 'raagi', npc: 'holst' } } ],
  tasu: { xp: PEA[4], taaler: 1500, ese: 'u:ihalemb_kindad' } };
yl.paike = { nimi: 'Päikesehaud', peatykk: 5, pea: 1, etapid: [
  { id: 'jaen', tekst: 'Räägi paadimees Jaeniga küla paadisillal. Küsi, kes oli seitsmes.', lyhi: 'Küsi paadimees Jaenilt, kes oli seitsmes.', siht: { k: 'raagi', npc: 'jaen' } },
  { id: 'sulg', tekst: 'Mine läbi Rauakoja ja Kaevanduse Seitsme pitseri juurde.', siht: { k: 'joua', ala: 'sulg' } },
  { id: 'kivid', tekst: 'Loe, mis on kirjas kuue nimekivi juures.', siht: { k: 'loe', kiri: 'sule_kiri' } },
  { id: 'tyhi', tekst: 'Vaata tühja kohta, kus pidi seisma seitsmes.', siht: { k: 'loe', kiri: 'tyhi_koht' } },
  { id: 'haud', tekst: 'Mine Päikesehauda.', siht: { k: 'joua', ala: 'haud' } },
  { id: 'vanapaike', tekst: 'Pea vastu, kuni Vana Päike jääb vait. Kui tead Seitsme nimesid, hüüa neid: iga nimi vaigistab teda korraks.', lyhi: 'Pea vastu, kuni Vana Päike jääb vait.', siht: { k: 'tapa', t: 'vanapaike', n: 1 } },
  { id: 'otsus', tekst: 'Räägi Vana Päikesega ja otsusta.', siht: { k: 'lipp', lipp: 'lopp' } } ],
  tasu: { xp: PEA[5], taaler: 3000 } };

/* Kõrvalülesanded. andja: kellelt algab */
yl.volg = { nimi: 'Paadimehe võlg', peatykk: 1, andja: 'jaen', alguses: 1, etapid: [
  { id: 'alla', tekst: 'Jaen andis sulle ühe tüdruku mündi. Tüdruk seisab sügaval maa all, kivist kujude reas, ja on neist kõige väiksem. Tee sinna on pikk.', lyhi: 'Vii münt sügavale maa alla kivist tüdrukule.', siht: { k: 'kasuta', obj: 'unne_kuju' } },
  { id: 'tagasi', tekst: 'Räägi Jaenile, mis väikese kuju pihus juba oli.', siht: { k: 'raagi', npc: 'jaen' } } ],
  tasu: { xp: KORV[5], ese: 'u:paadimeheraha' } };
yl.sona = { nimi: 'Kadunud sõna', peatykk: 1, andja: 'miina', etapid: [
  { id: 'j1', tekst: 'Miina jättis kaevu äärde söejoonistuse. Vaata seda.', siht: { k: 'loe', kiri: 'joonis_1' } },
  { id: 'j2', tekst: 'Teise pildi viis Jupp Tühjadesse taludesse ja naelutas koerakuudi külge.', lyhi: 'Teine pilt on Tühjades taludes koerakuudi küljes.', siht: { k: 'loe', kiri: 'joonis_2' } },
  { id: 'j3', tekst: 'Kolmas pilt on Uppunud külas, seal, kus katused veest välja ulatuvad.', lyhi: 'Kolmas pilt on Uppunud külas katuste juures.', siht: { k: 'loe', kiri: 'joonis_3' } },
  { id: 'j4', tekst: 'Neljas pilt on Vaikses hiies, vaikse puu juures.', siht: { k: 'loe', kiri: 'joonis_4' } },
  { id: 'j5', tekst: 'Viies pilt on Tuhamõisa muusikatoas.', siht: { k: 'loe', kiri: 'joonis_5' } },
  { id: 'miina', tekst: 'Vii viis pilti Miinale ja lao need tema ette ritta.', siht: { k: 'raagi', npc: 'miina' } } ],
  tasu: { xp: KORV[4], ese: 'u:unne_sormus' } };
yl.koputaja = { nimi: 'Kes koputab', peatykk: 1, andja: 'viiu', etapid: [
  { id: 'haud', tekst: 'Leia Katkumäelt Andrese haud. See on ainus värske haud, mille ristil on nimi.', lyhi: 'Leia Katkumäelt Andrese värske haud.', siht: { k: 'loe', kiri: 'andrese_haud' } },
  { id: 'viiu', tekst: 'Räägi Viiule, mida sa haua juures nägid.', siht: { k: 'raagi', npc: 'viiu' } },
  { id: 'kindad', tekst: 'Vii Andrese kindad tema ristile.', siht: { k: 'kasuta', obj: 'andrese_rist' } },
  { id: 'ohtu', tekst: 'Küsi Viiult, kas keegi veel koputas.', siht: { k: 'raagi', npc: 'viiu' } } ],
  tasu: { xp: KORV[1], ese: 'u:koidusolg' } };
yl.nali = { nimi: 'Hiidlane läheb taevasse', peatykk: 1, andja: 'rein', etapid: [
  { id: 'tynn', tekst: 'Otsi Hülgeranna laevavraki juurest, mis jäi järele Priidust, Reinu sõbrast.', lyhi: 'Otsi Hülgeranna vraki juurest, mis Priidust järele jäi.', siht: { k: 'loe', kiri: 'priidu_tynn' } },
  { id: 'rein', tekst: 'Räägi Reinule nalja lõpp ära.', siht: { k: 'raagi', npc: 'rein' } } ],
  tasu: { xp: KORV[1], ese: 'u:verevend' } };
yl.mesi = { nimi: 'Mesilastele öeldakse', peatykk: 1, andja: 'viiu', etapid: [
  { id: 'taru', tekst: 'Leia Tühjadest taludest Männi Kaarli taru ja ütle mesilastele, et nende peremees on surnud.', lyhi: 'Leia Tühjadest taludest Männi Kaarli taru.', siht: { k: 'kasuta', obj: 'manni_taru' } },
  { id: 'haud', tekst: 'Mesilased lendasid Katkumäele. Vaata, millisele hauale nad laskusid.', lyhi: 'Vaata, millisele hauale mesilased Katkumäel laskusid.', siht: { k: 'loe', kiri: 'kaarli_haud' } },
  { id: 'viiu', tekst: 'Räägi Viiule, mida mesilased tegid.', siht: { k: 'raagi', npc: 'viiu' } } ],
  tasu: { xp: KORV[1], taaler: 60, mark: 'manni' } };
yl.leib = { nimi: 'Leivajuur', peatykk: 1, andja: 'rein', etapid: [
  { id: 'astja', tekst: 'Otsi Tühjadest taludest Allika talu leivaastja. Selles võib veel olla elus juuretist.', lyhi: 'Otsi Tühjadest taludest Allika talu leivaastja.', siht: { k: 'kasuta', obj: 'leivaastja' } },
  { id: 'rein', tekst: 'Vii juuretis Reinule.', siht: { k: 'raagi', npc: 'rein' } } ],
  tasu: { xp: KORV[1], taaler: 40, mark: 'allika' } };
yl.vaen = { nimi: 'Ühe lehma pärast', peatykk: 1, andja: 'laas', etapid: [
  { id: 'piirikivi', tekst: 'Leia Tühjadest taludest piirikaev. Selle juures vaidlevad Karja ja Hundi peremees.', lyhi: 'Leia Tühjadest taludest piirikaev.', siht: { k: 'loe', kiri: 'piirikivi' } },
  { id: 'laut', tekst: 'Otsi Karja talu laudast, kuhu piim kadus.', siht: { k: 'loe', kiri: 'karja_laut' } },
  { id: 'kauss', tekst: 'Laudast viis lapse rada rappa. Leia Ussikuninga pesast kauss, millesse piim kallati.', lyhi: 'Leia Ussikuninga pesast piimakauss.', siht: { k: 'loe', kiri: 'piimakauss' } },
  { id: 'lepitus', tekst: 'Mine kausiga piirikaevu juurde ja ütle mõlemale mehele, kes piima jõi.', lyhi: 'Mine kausiga piirikaevu juurde ja ütle, kes piima jõi.', siht: { k: 'kasuta', obj: 'piirikivi_kauss' } },
  { id: 'laas', tekst: 'Räägi Laasiga.', siht: { k: 'raagi', npc: 'laas' } } ],
  tasu: { xp: KORV[2], taaler: 120, mark: 'karja' } };
yl.mardid = { nimi: 'Mardid värava taga', peatykk: 2, andja: 'ell', etapid: [
  { id: 'mask', tekst: 'Otsi Tühjadest taludest Nurme Märdi mardimask. Selle sees on laulu esimene rida.', lyhi: 'Otsi Tühjadest taludest Nurme Märdi mardimask.', siht: { k: 'loe', kiri: 'mardilaul' } },
  { id: 'varav', tekst: 'Mine Koidu küla värava juurde ja laula mardid sisse.', siht: { k: 'kasuta', obj: 'mardivarav' } },
  { id: 'ell', tekst: 'Räägi Elliga.', siht: { k: 'raagi', npc: 'ell' } } ],
  tasu: { xp: KORV[2], ese: 'u:mardimask' } };
yl.pruut = { nimi: 'Kolmas hõikamine', peatykk: 2, andja: 'holst', etapid: [
  { id: 'teade', tekst: 'Loe Püha Mardi kirikus, kelle pulm jäi pidamata.', siht: { k: 'loe', kiri: 'pruudi_teade' } },
  { id: 'kantsel', tekst: 'Astu kantslisse ja hõika pruutpaar kolmandat korda maha.', siht: { k: 'kasuta', obj: 'kantsli_hoige' } },
  { id: 'holst', tekst: 'Räägi õpetaja Holstiga.', siht: { k: 'raagi', npc: 'holst' } } ],
  tasu: { xp: KORV[2], ese: 'u:pruudikroon' } };
yl.kaksikud = { nimi: 'Kaks kinnast, üks kiri', peatykk: 2, andja: 'ell', etapid: [
  { id: 'kiri', tekst: 'Otsi Tühjadest taludest Saare talu kirst ja loe kaksikute kirja.', lyhi: 'Leia Saare talu kirst ja loe kaksikute kirja.', siht: { k: 'loe', kiri: 'saare_kiri' } },
  { id: 'haud', tekst: 'Mine Katkumäele ja ütle Saare kaksiku haual tema õige nimi.', siht: { k: 'kasuta', obj: 'saare_haud' } },
  { id: 'ell', tekst: 'Räägi Elliga.', siht: { k: 'raagi', npc: 'ell' } } ],
  tasu: { xp: KORV[2], taaler: 100, mark: 'saare' } };
yl.syda = { nimi: 'Kratile süda', peatykk: 2, andja: 'jupp', etapid: [
  { id: 'oun', tekst: 'Jupp ütleb, et õunal on süda. Võta küla õunaaiast õun.', siht: { k: 'kasuta', obj: 'oun' } },
  { id: 'kyynal', tekst: 'Jupp ütleb, et küünlal on süda. Võta Püha Mardi kiriku altarilt küünal.', lyhi: 'Võta Püha Mardi kiriku altarilt küünal.', siht: { k: 'kasuta', obj: 'kyynal' } },
  { id: 'tamm', tekst: 'Jupp ütleb, et puul on süda. Võta Tamme juurtest, kirveste seina juurest, tükk südamepuitu.', lyhi: 'Võta Tamme juurtest tükk südamepuitu.', siht: { k: 'kasuta', obj: 'tammesyda' } },
  { id: 'villem', tekst: 'Jupp ootab ikka veel oma peremeest Nurme Villemit. Otsi Tühjadest taludest, kuhu ta jäi.', lyhi: 'Otsi Tühjadest taludest, kuhu Nurme Villem jäi.', siht: { k: 'loe', kiri: 'nurme_villem' } },
  { id: 'jupp', tekst: 'Vii Jupile ämber.', siht: { k: 'raagi', npc: 'jupp' } } ],
  tasu: { xp: KORV[3], ese: 'u:hobunael' } };
yl.solg = { nimi: 'Nimetu sõlg', peatykk: 2, andja: 'laas', etapid: [
  { id: 'nutt', tekst: 'Võta sõlg kaasa ja vaigista kümme leinajat. Neid on Katkumäel ja kirikus.', lyhi: 'Vaigista kümme leinajat Katkumäel või kirikus.', siht: { k: 'tapa', t: 'leinaja', n: 10 } },
  { id: 'laas', tekst: 'Lase Laasil sõlge uuesti kuulata.', siht: { k: 'raagi', npc: 'laas' } } ],
  tasu: { xp: KORV[2], taaler: 80, mark: 'luige' } };
yl.kell = { nimi: 'Raba kell', peatykk: 2, andja: 'holst', etapid: [
  { id: 'paevik', tekst: 'Leia Uppunud külast kellatorn ja loe kellamehe märkmeid.', siht: { k: 'loe', kiri: 'kellamehe_paevik' } },
  { id: 'kell', tekst: 'Leia Udusoost sinna vajunud kell ja loe selle kirja.', siht: { k: 'loe', kiri: 'raba_kell' } },
  { id: 'loo', tekst: 'Löö raba kella.', siht: { k: 'kasuta', obj: 'raba_kella_loo' } },
  { id: 'holst', tekst: 'Räägi Holstile, mida kell ütles.', siht: { k: 'raagi', npc: 'holst' } } ],
  tasu: { xp: KORV[2], ese: 'u:kellanoor' } };
yl.arst = { nimi: 'Katkuarsti retsept', peatykk: 2, andja: 'viiu', etapid: [
  { id: 'leht1', tekst: 'Leia Katkumäe lubjaplatsilt arsti märkmete esimene leht.', siht: { k: 'loe', kiri: 'arst_1' } },
  { id: 'leht2', tekst: 'Leia Udusoost rabavahi onni juurest arsti teine leht.', siht: { k: 'loe', kiri: 'arst_2' } },
  { id: 'leht3', tekst: 'Viimaks kutsuti arst mõisa. Leia Tuhamõisa köögist tema kolmas leht.', lyhi: 'Leia Tuhamõisa köögist arsti kolmas leht.', siht: { k: 'loe', kiri: 'arst_3' } },
  { id: 'viiu', tekst: 'Vii retsept Viiule.', siht: { k: 'raagi', npc: 'viiu' } } ],
  tasu: { xp: KORV[4], ese: 'u:katkunokk' } };
yl.karjus = { nimi: 'Üksteist talle', peatykk: 3, andja: 'laas', etapid: [
  { id: 'pulk', tekst: 'Otsi Varesemetsast vana karjuse sälgupulk. Sinna on lõigatud tallede nimed.', lyhi: 'Otsi Varesemetsast vana karjuse sälgupulk.', siht: { k: 'loe', kiri: 'karjuse_pulk' } },
  { id: 'hyya', tekst: 'Mine Varesemetsas karjuse kivi juurde ja hüüa talled nimepidi koju.', lyhi: 'Hüüa karjuse kivi juures talled nimepidi koju.', siht: { k: 'kasuta', obj: 'karjakivi' } },
  { id: 'laas', tekst: 'Räägi Laasiga.', siht: { k: 'raagi', npc: 'laas' } } ],
  tasu: { xp: KORV[3], ese: 'u:toivelemb_voo' } };
yl.kivid = { nimi: 'Seitsme kivid', peatykk: 3, andja: 'laas', etapid: [
  { id: 'kivid', tekst: 'Loe hiies läbi kõik seitse püstist kivi.', siht: { k: 'leia', asi: 'kivikiri', n: 7 } },
  { id: 'ohver', tekst: 'Loe, mis on kirjas ohvrikivil.', siht: { k: 'loe', kiri: 'ohvrikivi' } },
  { id: 'ell', tekst: 'Küsi Ellilt, kuidas vanasti pikk lugu lühikeseks kooti.', siht: { k: 'raagi', npc: 'ell' } } ],
  tasu: { xp: KORV[3], ese: 'u:silmakivi' } };
yl.myts = { nimi: 'Nimetu müts', peatykk: 4, andja: 'laas', etapid: [
  { id: 'hundid', tekst: 'Aja mütsiga hundi jälge: võida viisteist libahunti. Neid on Varesemetsas.', lyhi: 'Võida Varesemetsas viisteist libahunti.', siht: { k: 'tapa', t: 'libahunt', n: 15 } },
  { id: 'pilt', tekst: 'Leia Varesemetsast hundikoopa suu juurest rahn, millel on vana pilt.', lyhi: 'Leia Varesemetsast hundikoopa juurest pildiga rahn.', siht: { k: 'loe', kiri: 'kaljupilt' } },
  { id: 'laas', tekst: 'Räägi Laasile, mis pildil oli.', siht: { k: 'raagi', npc: 'laas' } } ],
  tasu: { xp: KORV[3], taaler: 300, mark: 'kivi' } };
yl.vend = { nimi: 'Tõnise vend', peatykk: 4, andja: 'tonis', etapid: [
  { id: 'nimekiri', tekst: 'Leia Rauakojast valunimekiri ja vaata, mis Juhanist sai.', siht: { k: 'loe', kiri: 'valunimekiri' } },
  { id: 'juhan', tekst: 'Leia Rauakojast number 31, Raudne Juhan, ja lõpeta tema töö.', lyhi: 'Leia Rauakojast Raudne Juhan ja lõpeta tema töö.', siht: { k: 'tapa', t: 'raudjuhan', n: 1 } },
  { id: 'katel', tekst: 'Vaata katlakaant, mis jäi suurte ahjude juurde.', siht: { k: 'loe', kiri: 'juhani_kaas' } },
  { id: 'tonis', tekst: 'Vii Juhani sõnad Tõnisele.', siht: { k: 'raagi', npc: 'tonis' } } ],
  tasu: { xp: KORV[4], ese: 'u:vargakapp' } };
yl.vaht = { nimi: 'Viimane vahtmees', peatykk: 4, andja: 'rein', etapid: [
  { id: 'kask', tekst: 'Loe Mõisapargi raudväraval vahi käsku.', siht: { k: 'loe', kiri: 'vahi_kask' } },
  { id: 'kell', tekst: 'Vahtmees ootab hommikukella. Löö Püha Mardi kirikus maha kukkunud kella.', lyhi: 'Löö Püha Mardi kirikus maha kukkunud kella.', siht: { k: 'kasuta', obj: 'koidukella_loo' } },
  { id: 'ryy', tekst: 'Mine tagasi Mõisapargi raudvärava juurde.', siht: { k: 'kasuta', obj: 'vahi_ryy' } },
  { id: 'rein', tekst: 'Vii Reinule kolm taalrit.', siht: { k: 'raagi', npc: 'rein' } } ],
  tasu: { xp: KORV[4], taaler: 1, ese: 'u:manivald_ryy' } };
yl.alasi = { nimi: 'Nimetud kindad', peatykk: 5, andja: 'laas', etapid: [
  { id: 'raud', tekst: 'Mine Rauakotta suurte ahjude juurde, tõmba kindad kätte ja pane käsi valgesse rauda.', lyhi: 'Pane kindas käsi Rauakojas valgesse rauda.', siht: { k: 'kasuta', obj: 'valge_raud' } },
  { id: 'laas', tekst: 'Räägi Laasile, mida raud ütles.', siht: { k: 'raagi', npc: 'laas' } } ],
  tasu: { xp: KORV[4], tooraine: { taevas: 2 } } };
/* Bossi nime otsimine: hakkab ise, kui esimene nimetükk on loetud, ja juhatab järgmise kirja juurde (siht 'nimi', vt yl.js). Kelle nimi see on, öeldakse alles siis, kui tähed on koos */
const nimeYl = (boss, ptk, nimi, tekst, lopp, tasu) => { yl['nimi_' + boss] = { nimi, peatykk: ptk, etapid: [
  { id: 'otsi', tekst, lyhi: 'Teada on {tahed:' + boss + '}. Otsi ülejäänud tähed.', siht: { k: 'nimi', boss } }, { id: 'hyya', tekst: lopp, lyhi: 'Hüüa võitluses: {tahed:' + boss + '}!', siht: { k: 'tapa', t: boss, n: 1 } } ], tasu: Object.assign({ xp: Math.round(KORV[ptk] / 2), ese: 'h2' }, tasu) }; };
nimeYl('labidamees', 1, 'Kelle nimi see on?', 'Punase lõngaga õmmeldud nimest on loetav {tahed:labidamees}. Otsi ülejäänud tähed.', 'Nimi on {tahed:labidamees}. Seda otsib Labidamees: hüüa see võitluse ajal välja.', { taaler: 40 });
nimeYl('ussikuningas', 2, 'Nimi laulu lõpus', 'Kellegi nimest on loetav {tahed:ussikuningas}. Otsi ülejäänud tähed.', 'Nimi on {tahed:ussikuningas}. Laps kutsus nii Ussikuningat: hüüa see võitluse ajal välja.', { taaler: 80 });
nimeYl('suurtamm', 3, 'Maha kriipsutatud nimi', 'Hiiehoidja nimest on loetav {tahed:suurtamm}. Otsi ülejäänud tähed.', 'Nimi on {tahed:suurtamm}. Suur Tamm mäletab teda: hüüa see võitluse ajal välja.', { taaler: 120 });

/* ---------- Seitse: kust tuleb eseme omaniku nimi. Kuni nimi puudub K.edu.nimed hulgast, on ese „Nimetu …" ---------- */
L.seitse = {
  himot_myts: { nimi: 'Himot', amet: 'kütt', kivi: 'kivi_1', yl: 'myts' },
  manivald_ryy: { nimi: 'Manivald', amet: 'võitleja', kivi: 'kivi_2', yl: 'vaht' },
  toivelemb_voo: { nimi: 'Toivelemb', amet: 'karjus', kivi: 'kivi_3', yl: 'karjus' },
  ihalemb_kindad: { nimi: 'Ihalemb', amet: 'sepp', kivi: 'kivi_4', yl: 'alasi' },
  meelitu_solg: { nimi: 'Meelitu', amet: 'leinaja', kivi: 'kivi_5', yl: 'solg' },
  unne_sormus: { nimi: 'Unne', amet: 'tüdruk', kivi: 'kivi_6', yl: 'sona' },
  kaukomeel_saapad: { nimi: 'Kaukomeel', amet: 'paadimees', kivi: 'kivi_7', yl: 'paike' }
};

/* ---------- Bossid. tekst… on üks lühike lõik; voitluses: read, mida ta võitluse ajal ütleb (juhuslikult, umbes iga 12 s järel) ---------- */
L.bossid = {
  labidamees: { nimi: 'Labidamees', toeline: 'Liisu', kelle: 'tema tütre nimi', vihjed: ['kirikuraamat', 'nukk', 'kellamehe_kiri', 'koidukell'], lippVaba: 'liisu_vaba', lippRaud: 'liisu_raud',
    tekstEnne: '„Kolmsada kaksteist hauda. Üks mahub veel. Aga ütle enne, kuidas teda kutsuti.“',
    tekstHyyd: 'Labidas jääb õhku seisma. „Liisu,“ ütleb ta. „Nii ma teda sööma hüüdsin.“',
    tekstParast: 'Ta istub haua servale ja hõõrub ristluid. Tööpäev on läbi. Labidas jääb püsti mulda.',
    voitluses: ['„Seisa paigal. Mõõdan.“', '„Sügavalt. Kõik tahavad sügavalt.“', '„Nurme perenaine. Nurme Mihkel. Nurme Triin.“', '„Tal oli nukk. Tal oli … tal oli nimi.“', '„Muld on märg. Hea kaevata.“', '„Ära sina ka ilma nimeta lama.“'] },
  ussikuningas: { nimi: 'Ussikuningas', toeline: 'Piimasuu', kelle: 'nimi, mille andis talle laps', vihjed: ['hallilaul', 'krooni_varrukas', 'piimakauss'], lippVaba: 'piimasuu_vaba', lippRaud: 'piimasuu_raud',
    tekstEnne: '„Kausi äär oli tuttav. Ma jõin ega vaadanud üles. Enam ma nii ei tee.“',
    tekstHyyd: 'Suur pea vajub madalale. Keel käib korra õhus, nagu otsiks ta piima lõhna.',
    tekstParast: 'Uss laseb pea kausi kõrvale. Krooni ta ei vaata.',
    voitluses: ['„Su saapad lõhnavad mõisa järele.“', '„Käsi, mis andis, oli väike. Käsi, mis võttis, oli suur.“', '„Raba ei karju. Raba ootab.“', '„Kõik ussid kuulevad mind. Mina kuulan ühte last.“', '„Kuuskümmend viis aastat hoidsin ma kausi puhtana.“'] },
  suurtamm: { nimi: 'Suur Tamm', toeline: 'Maret', kelle: 'hiiehoidja nimi', vihjed: ['kohtuprotokoll', 'lint', 'kannulaul', 'kongi_sein'], lippVaba: 'maret_vaba', lippRaud: 'maret_raud',
    tekstEnne: 'Kõik lehed pöörduvad korraga sinu poole. Puu sees ütleb naine: „Jälle keegi kirvega.“',
    tekstHyyd: 'Oksad jäävad õhku seisma. „Kes seda ütles?“ küsib puu. „Kes seda ütles?“',
    tekstParast: 'Juured lasevad maast lahti. Puu sees hingab keegi välja, esimest korda viiekümne üheksa aasta jooksul.',
    voitluses: ['„Sada kirvest. Mitte ühtegi labidat.“', '„Mida ma tegin? Ma kastsin.“', '„Tuhk on hea väetis. Tänan.“', '„Nad kirjutasid: nõid. Rohkem nad ei kirjutanud.“', '„Seisa vagusi. Puu seisab ka.“'] },
  tuhaparun: { nimi: 'Tuhaparun', taisnimi: 'Reinhold von Aschenfeldt', toeline: 'Reinhold', kelle: 'nimi, mis on siin igal pool', vihjed: ['purskkaev', 'paruni_markmik'], poorab: 1, lippVaba: 'reinhold_vaba', lippRaud: 'reinhold_raud',
    tekstEnne: '„Ärge tutvustage end, see ei ole tähtis. Kes mina olen, seda lugege seina pealt.“',
    tekstHyyd: '„Jah,“ ütleb parun. „Veel. Valjemini.“ Raud tema rinnal läheb valgeks.',
    tekstParast: 'Raud jahtub. Nägu selle sees vaatab ringi, nagu oleks ta ärganud võõras majas.',
    tahvlid: ['„Üks tahvel võib ikka maha kukkuda. Kõik teavad, kes ma olen.“', '„Reinhold von … Reinhold von … Lugege ette. Keegi, lugege ette!“', '„Kelle saal see on? Kes laskis mu siia?“'],
    voitluses: ['„Mina jään. Teie olete läbisõidul.“', '„Rauda ei maeta.“', '„Öelge mu nimi. Ükskõik kuidas. Kas või vihaga.“', '„Mu isa portree põles ära. Nüüd ei ole mul isa.“', '„Kuuluge kellelegi, kes jääb meelde. See on suur au.“'] },
  vanapaike: { nimi: 'Vana Päike', toeline: null, kelle: 'nimi, mida keegi ei ütle', vihjed: [], lippVaba: null, lippRaud: null,
    tekstEnne: 'Maa all on keegi suur. Ta ei ole kuri. Ta kobab pimedas, ja sina oled see, kes talle kätte jäi.',
    tekstHyyd: '„Ei. Seda ma juba proovisin.“',
    tekstParast: 'Ta jääb vait. Praod temas hõõguvad nagu söed, millele keegi ei ole kaua puid pannud.',
    jargud: [
      { nimi: 'Koorik', tekst: '„… Mihkel? … Ann? Kas seal on keegi?“' },
      { nimi: 'Hüüdja', tekst: '„KIVI! JÕGI! LAPS! TULGE KÕIK! KES TEIST OLEN MINA?“' },
      { nimi: 'Tühi koht', tekst: '„{nimi},“ ütleb ta. „{nimi}. {nimi}.“ Kolm korda, nii nagu tookord öösel.' } ],
    voitluses: ['„Liisu? Ei. Liisu oli väike.“', '„Kas mina olen see, kes sind lööb?“', '„Ma hüüdsin kivi kiviks ja kivi jäi rahule.“', '„Nad kõik jooksid. Sina seisad.“', '„Reinhold? Ei. Kaks korda ei.“', '„Siin on üks koht tühi. Ma ei mahu sinna.“', '„Üks sõna on teistest soojem. Ma hoian seda peos.“'] },
  /* Põhjatu kaevu boss. Tema nimi on kangelase enda nimi (omaNimi: 1), seda ei ole vaja otsida */
  vari: { nimi: 'Sinu vari', toeline: null, omaNimi: 1, kelle: 'nimi, mida sa tead kõige paremini', vihjed: [], lippVaba: null, lippRaud: null,
    tekstEnne: 'See oled sina. Täpsemalt see, kes jäi tol ööl koju, kui sind hüüti.',
    tekstHyyd: '„Jah?“ ütleb vari sinu häälega ja laseb käe alla.',
    tekstParast: 'Ta istub maha, nii nagu sina istud, kui oled väsinud. Siis on sul jälle üks vari.',
    voitluses: ['„Sa oleksid võinud edasi magada.“', '„Kodus on puder soe. Jätsin sulle ka.“', '„Kolmanda hüüdmise ajal keerasin mina teise külje.“', '„Kas keegi on seal sulle aitäh öelnud?“', '„Ühel meist oli õigus. Ma ei tea veel, kummal.“'] }
};

/* ---------- Proloog: paat. Mängitakse pärast kangelase loomist ---------- */
L.proloog = [
  ['jutustaja', 'Öösel hüüdis keegi sind nimepidi. Kolm korda. Sa tõusid, panid saapad jalga ja läksid randa.'],
  ['jutustaja', 'Rannas ootas paat. Mees paadis ei küsinud, kuhu sa sõita tahad.'],
  ['jaen', 'Istu keskele. Alguses istuvad kõik äärele.'],
  ['jaen', 'Loojasaar. Oleme tunni pärast kohal. Või homme. Seal ei ole sel enam vahet.'],
  ['jaen', 'Kuidas sind hüütakse?'],
  ['mina', '{nimi}.'],
  ['jaen', '{nimi}. Hoia seda peos nagu münti. Siin läheb nimesid kaduma.'],
  ['jaen', 'Ja kui sind öösel hüütakse, siis ära vasta enne kolmandat korda. Surnu hüüab kaks korda. Kolmandaks ei ole tal hinge.'],
  ['mina', 'Mind hüüti kolm korda.'],
  ['jutustaja', 'Paadimees tõmbab aere mitu korda, enne kui vastab.'],
  ['jaen', 'Jah. Ma tean.'],
  ['jaen', 'Sõiduraha ma ei võta. Võta hoopis sina see münt. See on ühe tüdruku oma. Kui temani jõuad, anna tagasi.'],
  ['mina', 'Kust ma ta leian?'],
  ['jaen', 'Alt. Teised seisavad seal reas, tema on kõige väiksem. Sinna jõuavad lõpuks kõik.'],
  ['jutustaja', 'Taevas on hall. See ei lähe pimedaks ega valgeks. Siis käib paadi põhi vastu kive.']
];
/* Kangelase loomise kaardid Jaeni silmade läbi */
L.loomine = {
  klassi_kysimus: 'Paadimees vaatab su käsi.',
  klass: {
    sulane: { lause: '„Need käed on teiste vilja peksnud. Siin on ka vili seismas. Ainult pererahvast ei ole.“', lugu: 'Kakskümmend aastat võõrast rehte. Oma maad sa ei saanud, oma kange selja küll.' },
    kytt: { lause: '„Sa vaatad kallast, mitte mind. Kütt. Hea. Siin on jälgi rohkem kui neid, kes need tegid.“', lugu: 'Sa tunned jälge ka pimedas ja tead, millal metsas on liiga vaikne. Siin on liiga vaikne.' },
    noid: { lause: '„Sa pomised omaette. Kui see on mere pärast, siis aitäh. Kui minu pärast, siis on hilja.“', lugu: 'Kodukandis kardeti su sõnu ja käidi ikka abi küsimas, õhtul, tagaukse kaudu.' }
  },
  nime_kysimus: '„Kuidas sind hüütakse?“',
  karm: { nimi: 'Üks elu', tekst: 'Kui sured, siis tagasi ei tule. Nimi läheb Elli mälestusseinale.' }
};
/* Raskused avanevad pärast lõppu */
L.raskused = [
  { nimi: 'Hingedeaeg', tekst: 'Surnud tulevad koju ja ootavad, et neid nimepidi tagasi saadetaks.' },
  { nimi: 'Näljaaeg', tekst: 'Aasta 1696 tuleb tagasi. Sel aastal peksti tühje õlgi ja kõik, kes liikusid, liikusid toidu poole.' },
  { nimi: 'Katkuaeg', tekst: 'Suvi 1710. Hauad on lahti ja keegi ei jõua enam küsida, kes sa oled.' }
];

/* ---------- Lõpud. enne: jutt enne valikut; read: kohe pärast valikut; epiloog: külas ja mujal (võta R.lugu.epiloog(K, id), see lisab valikute jäljed).
   Lipud pärast valikut: lopp (väärtus on lõpu id) ja lopp_<id>. Lõpus „anna" on {nimi} kangelase endine nimi (K.edu.antudNimi). ---------- */
L.lopud = {
  sulge: {
    nimi: 'Sulge haud', valik: 'Ütle välja seitse nime.', selgitus: 'Vaja on kõiki seitset nime. Vana Päike magab edasi.',
    vaja: ['Himot', 'Manivald', 'Toivelemb', 'Ihalemb', 'Meelitu', 'Unne', 'Kaukomeel'], puudu: 'Kõiki seitset nime sa veel ei tea.',
    read: [
      ['mina', 'Himot. Manivald. Toivelemb. Ihalemb. Meelitu. Unne.'],
      ['jutustaja', 'Iga nime peale kustub üks kivi. Kuues on kõige väiksem ja kustub viimasena.'],
      ['jaen', 'Üks on veel.'],
      ['jutustaja', 'Paadimees seisab su kõrval, paljajalu. Ta ei ole kunagi varem kaldast nii kaugel olnud.'],
      ['mina', 'Kaukomeel.'],
      ['jaen', 'Siin. Nad vastasid „siin“, kui nime hüüti. Ma harjutasin seda kogu tee.'],
      ['jutustaja', 'Ta astub tühjale kohale ja pöörab varbad sissepoole. Uks läheb kinni nii vaikselt, nagu suletakse magaja ust.'],
      ['vanapaike', 'Kas nüüd on öö?'],
      ['mina', 'On.'],
      ['jutustaja', 'Ta jääb magama. Trepist üles minnes kuuled sa veel kaua tema hingamist.']
    ],
    epiloog: [
      ['jutustaja', 'Hommik tuleb. See on hall, aga see on hommik.'],
      ['jutustaja', 'Kuldne päike tõuseb üle mere, ilus ja soe ja tumm. Surnud jäävad mäele.'],
      ['jutustaja', 'Paat seisab silla ääres, köis kinni kolme sõlmega. Keegi oli tahtnud kindel olla.'],
      ['jutustaja', 'Õhtuti läheb taevas hallist mustaks. Ell vaatab seda ja tal on tunne, et midagi on puudu. Siis tuleb uni.']
    ],
    pealkiri: 'Hall hommik' },
  anna: {
    nimi: 'Anna oma nimi', valik: 'Anna talle oma nimi.', selgitus: 'Sinust saab nimetu. Su nime ei ole enam üheski raamatus.',
    vaja: [], hoiatus: 'Kangelase nimi kaob. Mängida saad edasi, aga keegi ei tea enam, kuidas sind hüüti.',
    read: [
      ['mina', '{nimi}. Võta see. Sa oled seda juba proovinud, aga siis sa võtsid. Nüüd ma annan.'],
      ['vanapaike', 'Kas sellel on vahe?'],
      ['mina', 'Võetud nimi ei istu. Antud nimi istub.'],
      ['jutustaja', 'Ta proovib nime vaikselt. Siis natuke valjemini. Praod temas lähevad ükshaaval kinni.'],
      ['vanapaike', 'Nii soe. Kas sina kandsid seda kogu aeg?'],
      ['jutustaja', 'Sa tahad vastata, aga ei tea enam, kes küsis ja kelle käest.'],
      ['jutustaja', 'Ta tõuseb. Trepil teeb ta sulle ruumi, viisakalt, nagu võõrale.']
    ],
    epiloog: [
      ['jutustaja', 'Hommikul tõuseb üle mere {nimi}. Madalalt, nagu vanasti.'],
      ['jutustaja', 'Ta hüüab kivi kiviks ja jõge jõeks. Külas hüüab ta igaühte nimepidi ja igaüks tõstab pea.'],
      ['jutustaja', 'Sinu kohal jääb ta peatuma. Ta otsib sõna, ei leia ja läheb edasi.'],
      ['jutustaja', '„{nimi} tõusis täna vara,“ ütlevad inimesed kaevu juures. Ilus nimi päikesele. Keegi ei tea, kust see tuli.'],
      ['jutustaja', 'Paadimees on ainus, kes sulle noogutab. Tema teab, mida tähendab nimi ära anda.'],
      ['ell', 'Leidsin selle kinda varraste otsast. Ma ei mäleta, kellele ma seda kudusin. Proovi. Näed, see on sinu käe järgi.']
    ],
    pealkiri: '———' },
  ytle: {
    nimi: 'Ütle talle tema nimi', valik: 'Ütle talle tema nimi.', selgitus: 'Sa pead nime ise teadma. Keegi saarel ei saa sulle seda öelda.',
    vaja: [], kysimus: '„Kuidas mind hüüti?“', vale: '„Ei. Seda ma juba proovisin.“', tyhi: 'Ta ootab. Ta on harjunud ootama.',
    abi: [ // pärast 3., 6. ja 9. valet vastust
      '„Üks sõna on teistest soojem,“ ütleb ta. „Ma võtsin selle kõige esimesena. Lühike sõna. Inimesed ütlesid seda igal õhtul.“',
      '„Kivid teadsid,“ ütleb ta. „Iga kivi ühe tähe. Kell teadis lõppu. Laul teadis algust.“',
      '„Hommikul on Koit,“ ütleb ta. „Kes on õhtul?“' ],
    /* AINUS koht kogu mängus, kus see sõna võib olla: õige vastus ja sellele järgnev tekst. */
    oige: ['eha'],
    read: [
      ['mina', 'Eha.'],
      ['jutustaja', 'Ta ei liigu. Kusagil väga sügaval lakkab miski, mis on kogu aeg kõlanud.'],
      ['vanapaike', 'Eha.'],
      ['vanapaike', 'Nad ütlesid seda igal õhtul. Seisid ukse ees, käed põlle all, ja ütlesid. Ma mõtlesin, et nad räägivad ilmast.'],
      ['mina', 'Nad vaatasid sind.'],
      ['vanapaike', 'Kogu aeg?'],
      ['mina', 'Igal õhtul.'],
      ['jutustaja', 'Ta tõuseb aeglaselt, nagu tõuseb voodist vana inimene. Siis enam mitte nagu vana inimene.']
    ],
    epiloog: [
      ['jutustaja', 'Ta läheb üle mere madalalt. Ta ei hiilga. Ta läheb lihtsalt koju, ja tema järel muutub kõik punaseks: vesi, kivid, Viiu põll, Laasi pimedad silmad.'],
      ['jutustaja', 'Rannas seisab kogu küla. Nende taga tulevad teised, kaevandusest ja metsast. Neil on näod. Üks mees katsub oma nina ja hakkab naerma.'],
      ['laas', 'Punane. Enne musta. See ongi see.'],
      ['holst', 'Koit ja … Koit ja Eha.'],
      ['jutustaja', 'Paat lükatakse vette. Selles istub kuus inimest, kes ei ole kaua istunud. Kõige väiksem annab paadimehele mündi.'],
      ['jaen', 'Siis on tasutud.'],
      ['jutustaja', 'Miina seisab kõige ees, jalad vees. Ta tõstab käe ja lehvitab.'],
      ['miina', 'Eha!'],
      ['jutustaja', 'Hommikul tõuseb kuldne päike nagu alati. Aga õhtul seisavad kõik ukse ees ja ootavad. Nad teavad, keda.']
    ],
    pealkiri: 'Punane õhtu' }
};
/* Epiloogi lisaread valikute järgi */
L.epiloogiRead = [
  { kui: { on: ['liisu_vaba'] }, rida: ['jutustaja', 'Väiksel haual on rist: LIISU, KUUS AASTAT. Nukk istub selle najal ja hauakaevaja labidas on puhtaks pestud.'] },
  { kui: { on: ['liisu_raud'] }, rida: ['jutustaja', 'Väike haud on ikka ristita. Vahel, kui sa raua välja võtad, naerab selle sees keegi, kes on kuueaastane.'] },
  { kui: { on: ['piimasuu_vaba'] }, rida: ['jutustaja', 'Raba ääres on iga õhtu keegi kausi tühjaks joonud. Tõnis viib uue. Ta jääb natukeseks kõrvale istuma ega võta midagi.'] },
  { kui: { on: ['piimasuu_raud'] }, rida: ['jutustaja', 'Raba on vaikne. Ussid tulevad kevadel välja ja lebavad kaua ühe koha ümber ringis, nagu ootaksid kedagi.'] },
  { kui: { on: ['maret_vaba'] }, rida: ['jutustaja', 'Hiies laulab rästas. Ell kõndis sinna kepi najal kolm tundi ja sidus tamme külge uue lindi. Seekord sõlmega.'] },
  { kui: { on: ['maret_raud'] }, rida: ['jutustaja', 'Hiis on ikka vaikne. Ell ei küsi, miks. Ta on kudunud ühe kinda ja hoiab seda taskus.'] },
  { kui: { on: ['reinhold_vaba'] }, rida: ['jutustaja', 'Tuhamõisast viiakse uksi ja aknaraame. Ühel uksel on nimi alles, sest keegi ei viitsinud seda maha kraapida.'] },
  { kui: { on: ['reinhold_raud'] }, rida: ['jutustaja', 'Rauakojas istub raudne mees ja ootab, et teda tutvustataks.'] },
  { kui: { on: ['nali_labi'] }, rida: ['rein', 'Läheb hiidlane taevasse ja koputab … Ei. Seda räägin ma hiljem.'] },
  { kui: { on: ['koputaja_labi'] }, rida: ['jutustaja', 'Viiu uksele koputatakse kolm korda. Seekord on see Tõnis ja tal on kala kaasas.'] },
  { kui: { on: ['alasi_labi'] }, rida: ['jutustaja', 'Laas paneb õhtul haamri käest, enne kui söök jahtub.'] },
  { kui: { on: ['syda_labi'] }, rida: ['jutustaja', 'Jupp istub kaevu serval ega tee midagi. Kolks, teeb tema pada. Kolks. Kolks.'] },
  { kui: { on: ['pruut_labi'] }, rida: ['jutustaja', 'Holst kirjutab Elli kinnaste järgi, iga õhtu kümme nime. Ta alustas realt kakssada üheksakümmend.'] }
];

/* ---------- Põhjatu kaev (pärast lõppu) ---------- */
L.kaev = {
  nimi: 'Põhjatu kaev',
  tekst: 'Koidu kaevul ei ole põhja. Seda teadsid kõik, ämbri jaoks ei olnud sel vahet. Sinna on vajunud kõik, mille inimesed on ära unustanud, kihiti nagu turvas.',
  korrused: [
    'Siin on need, kelle nime mäletas ainult üks inimene.', 'Siin on asjad, mille kohta küsiti: kuhu ma selle panin?', 'Siin on teed, mida keegi enam ei käi.',
    'Siin on laulude viimased salmid.', 'Siin on lubadused, mis anti õhtul.', 'Siin on koerad, kellele öeldi, et peremees tuleb kohe.',
    'Siin on sõnad, mida vanaemad ütlesid ja mille kohta keegi ei küsinud.', 'Siin on esimesed päevad, mida laps ei mäleta.', 'Siin on viimased päevad, mida keegi ei tahtnud meelde jätta.',
    'Siit altpoolt ei ole keegi tulnud rääkima.' ]
};
/* Kellegi mantel: pärandus järgmistele kangelastele pärast lõppu „anna" */
L.kellegiMantel = { nimi: 'Kellegi mantel', osad: [
  'Keegi kandis seda. Külas mäletatakse mantlit, aga mitte inimest.',
  'Taskus on leivakoorik ja münt. Kes seda kandis, see kavatses tagasi tulla.',
  'Voodri sees on koht, kuhu käib nimi. Niit on alles, nimi on ära antud. Igal hommikul läheb see koht soojaks.' ] };

/* Maailma kohtade tekstid, mis kehtivad failis maailm.js kirjutatu asemel (ainult need, mida lugu muudab) */
L.kohad = {
  rand: { paadid: { n: 'Mere talu paadid', t: 'Vaiad on kolme paadi jaoks. Kahe paadi köied on alles. Kolmandaga läksid kõik kolm meest.' } },
  talud: { kaev: { n: 'Piirikaev', t: 'Karja ja Hundi on siin vaielnud kuuskümmend viis aastat. Nüüd on nad surnud ega ole ikka valmis saanud.' } },
  krypt: { kaarkamber: { n: 'Käärkamber', t: 'Kirikuraamat on lahti. Viimane rida lõpeb poole nime pealt ja sulg on murdunud.' } }
};

/* ---------- Nimega koletised: iga liigi kohta vähemalt üks. lause: kohtudes; tekst: Mäletusraamatusse pärast võitu ---------- */
L.nimegaKoletised = {
  kuues: { nimi: 'Kuues', t: 'kodukaija', ala: 'kelder', koht: 'asemed', lause: '„Viis aset tehti,“ ütleb ta. „Mina lugesin ka. Meid oli kuus.“', tekst: 'Viis inimest peitis end keldrisse ja naelutas luugi seestpoolt kinni. Vanaisa jäi üles. Ta oli köhinud.' },
  hangumees: { nimi: 'Hangumees Siim', t: 'kondine', ala: 'katkumagi', koht: 'vanad', lause: 'Ta tõstab ikka veel heinu. Heinu ei ole, seega tõstab ta seda, mis ette tuleb.', tekst: 'Siim suri näljaaja viimasel suvel, päev enne esimest leiba. Hang jäi käest võtmata.' },
  salveisand: { nimi: 'Salveisand', t: 'rott', ala: 'talud', koht: 'rehi', lause: 'Ta on söönud ära kolme talu seemnevilja ja vaatab sind nagu neljandat.', tekst: 'Seemnevili oli see, mida ka näljaajal ei puututud. Rott seda reeglit ei teadnud.' },
  kett: { nimi: 'Kett', t: 'marukoer', ala: 'talud', koht: 'koorem', lause: 'Nurme talu valvekoer. Talu ei ole, kett on katki, aga ta valvab ikka.', tekst: 'Kett oli tema nimi enne, kui see oli tema häda. Kolm kuud ootas ta, et keegi teda kutsuks.' },
  hallnokk: { nimi: 'Hallnokk', t: 'kaaren', ala: 'katkumagi', koht: 'auk', lause: 'Katku ajal läks ta nii paksuks, et ei lennanud. Nüüd lendab jälle.', tekst: 'Rahvas ütles, et kaaren elab sada aastat. Seda siin mäletati juba eelmisest katkust.' },
  mustloor: { nimi: 'Must Loor', t: 'leinaja', ala: 'kabel', koht: 'kong', lause: 'Ta nutab kellegi pärast, kelle nime ta ei ütle. Ta teab seda. Ta ei ütle.', tekst: 'Mareti ema tuli kongi ukse taha kolmel ööl. Sisse ei lastud. Ta ei ole sealt ära läinud.' },
  tyyrimees: { nimi: 'Tüürimees Harm', t: 'uppunu', ala: 'laev', koht: 'kapten', lause: '„Pööran lõunasse. Pööran lõunasse. Ja jälle see rand.“', tekst: 'Harm hoidis kurssi kolm nädalat. Kompassil ei olnud viga. Maailmal oli.' },
  roomari: { nimi: 'Pilliroo Mari', t: 'nakk', ala: 'roosaar', koht: 'laulukivi', lause: '„Tule lähemale. Ma laulan vaikselt, sest sõnu on vähe alles.“', tekst: 'Näkid laulavad neid laule, mille inimesed unustavad. Seepärast on neil viimasel ajal palju tööd.' },
  eksitaja: { nimi: 'Eksitaja', t: 'virvatuli', ala: 'raba', koht: 'vanker', lause: '„Siitkaudu,“ ütleb tuluke. Hääl on su enda oma.', tekst: 'Kutsar sõitis tulukese järel, sest see rääkis tema enda häälega. Iseennast ta uskus.' },
  sadanahka: { nimi: 'Sada Nahka', t: 'rastik', ala: 'ussipesa', koht: 'nahk', lause: 'Ta on ajanud nahka sada korda ja kõik need nahad on alles, reas.', tekst: 'Ussikuninga vanim sugulane. Ta mäletab last, kes tuli kausiga, ega hammustanud kunagi kedagi, kes oli väike.' },
  turbaisa: { nimi: 'Turbaisa', t: 'mudakoll', ala: 'raba', koht: 'turbaaugud', lause: 'Temast lõigati kakskümmend aastat kütet. Ta tuli tükke tagasi küsima.', tekst: 'Turbaaugud on mehepikkused. Rahvas arvas, et need kaevati. Need on jäljed.' },
  halltobi: { nimi: 'Halltõbi', t: 'luupainaja', ala: 'uppunud', koht: 'katused', lause: 'Ta istus kellegi rinnal, kui vesi tuli. Nüüd otsib ta uut kohta.', tekst: 'Mees katusel nägi unes, et ei saa õhku. Kui ta ärkas, oli see tõsi.' },
  jahune: { nimi: 'Veski Madis', t: 'mudakoll', ala: 'veski', koht: 'luus', lause: '„Pane käsi kaalule,“ ütleb mölder. „Ära vaata näitu. Mina ütlen sulle näidu.“', tekst: 'Madis pani lüüsi kinni ja läks magama. Talle oli lubatud uus veski. Külale ta ei öelnud, sest ei tahtnud riielda.' },
  vosavillem: { nimi: 'Võsavillem', t: 'libahunt', ala: 'hundikoobas', koht: 'sygavik', lause: 'Tal on seitse hüüdnime. Inimesed mõtlesid need välja, et mitte öelda õiget.', tekst: 'Hallivatimees, metsaonu, võsavillem. Õige nimi oli tal ka, inimese oma. Selle ütles viimati tema naine.' },
  kolmsadaringi: { nimi: 'Kolmsada Ringi', t: 'kannukoll', ala: 'hiis', koht: 'raiesmik', lause: 'Loe ringe, kui jõuad. Ühe ringi kohal on kirvejälg ja sealt peale on ta kuri.', tekst: 'Puu suri ühe löögi läbi, aga känd ei saanud sellest aru.' },
  pulmatuul: { nimi: 'Pulmatuul', t: 'tuulispask', ala: 'mets', koht: 'tormimurd', lause: 'Keerise sees tantsib pruudilint. Seda, kes linti kandis, enam ei ole.', tekst: 'Pulmarong sõitis otse keerisest läbi, et kirikusse mitte hilineda. Teiselt poolt tulid välja hobused, pillimees ja peigmees.' },
  sammalselg: { nimi: 'Sammalselg', t: 'mesikapp', ala: 'mets', koht: 'ring', lause: 'Ta magas kolm talve järjest. Keegi äratas ta nimepidi, aga see ei olnud tema nimi.', tekst: 'Karu hüüti otiks, mesikäpaks ja laijalaks. Maa alt hüüti teda kord Kustaseks. Ta tuli vaatama, kes julgeb.' },
  rittmeister: { nimi: 'Rittmeister Koon', t: 'koerakoon', ala: 'park', koht: 'duell', lause: '„Nuusutage, mehed. Uus nimi. Värske.“', tekst: 'Koerakoonlased käisid sõja kannul ja otsisid peidus inimesi lõhna järgi. Parun palkas nad, et leida üks kindel nimi.' },
  kapral: { nimi: 'Kapral Lind', t: 'laskur', ala: 'park', koht: 'kujud', lause: '„Taganeda ei ole kästud. Oodata on kästud.“', tekst: 'Käsu andnud ohvitser langes esimesel minutil. Kapral ootab temalt järgmist käsku kümnendat aastat.' },
  kustas: { nimi: 'Kubjas Kustas', t: 'kubjas', ala: 'viinakook', koht: 'ahi', lause: '„Kes küsib, millal tööpäev läbi saab, see töötab edasi.“', tekst: 'Kustas pidas meeles, kes tööle hiljaks jäi. Nimesid ta ei mäletanud, ainult selgi.' },
  proua: { nimi: 'Peegliproua', t: 'peegelneid', ala: 'mois', koht: 'peeglisaal', lause: 'Proua sõitis ära. Peegel ei lasknud teda tervenisti minna.', tekst: 'Proua Charlotte vaatas enne lahkumist peeglisse, et näha, kas ta on veel olemas. Peegel jättis selle pilgu endale.' },
  raudjuhan: { nimi: 'Raudne Juhan, number 31', t: 'raudkratt', ala: 'rauakoda', koht: 'valu', lause: 'Katla põhjast hüüab keegi: „Tõnis. Tõnis. Tõnis.“', tekst: 'Valunimekirjas seisab: hääl jäi sisse. Haamer ei aidanud.' },
  ahjualune: { nimi: 'Ahjualune', t: 'soekoll', ala: 'rauakoda', koht: 'ahjud', lause: 'Kui ahjust tuhka välja ei viida, hakkab see ühel päeval ise liikuma.', tekst: 'Kolm aastat ei olnud kellelgi aega ahju puhastada. Tuhk võttis seda kui luba jääda.' },
  esimene: { nimi: 'Esimene kaevur', t: 'nimetu', ala: 'kaevandus', koht: 'kristallid', lause: 'Ta kaevas kõige ees ja kuulis kõige enne. Kirka on ikka käes.', tekst: 'Teda hüüti kolm ööd järjest. Kolmandal ööl läks ta vaatama, kes nii ilusti hüüab.' },
  puurija: { nimi: 'Vana Puurija', t: 'rauauss', ala: 'saht', koht: 'pohi', lause: 'Kaevurid kuulsid teda juba enne, kui rauausse tegema hakati.', tekst: 'Valunimekirjas on üksteist rauaussi. Kaevurid lugesid maa sees kaksteist.' },
  asemik: { nimi: 'Seitsmenda asemik', t: 'sulevaht', ala: 'sulg', koht: 'valve', lause: 'Kui seitsmes ei tulnud, raiuti kivist kaheksas. Ta teab, et ta ei ole õige.', tekst: 'Ta seisis tühjal kohal kolmsada aastat. Siis astus ta kõrvale, sest see koht oli kellegi oma.' },
  silmatera: { nimi: 'Silmatera', t: 'kild', ala: 'haud', koht: 'kild', lause: 'See kild kukkus silma juurest. Ta vaatab.', tekst: 'Enne kukkumist nägi ta tervet saart. Ta otsib ikka veel seda maja, kus hommikuti lehvitati.' }
};
/* Eliitide hüüdnimed: inimesemoodi koletistel eesnimi + hüüdnimi, teistel ainult hüüdnimi. Iga esi + järel annab liitsõna */
L.hyydnimed = {
  esi: ['Mulla', 'Luu', 'Tuha', 'Külma', 'Raud', 'Kivi', 'Udu', 'Vere', 'Öö', 'Rooste', 'Pori', 'Halla', 'Tahma', 'Soola', 'Hall', 'Must'],
  jarel: ['suu', 'küüs', 'hammas', 'silm', 'käpp', 'kõht', 'kael', 'rind', 'nina', 'kõrv', 'selg', 'põlv', 'kuub', 'nui', 'juur', 'keel'],
  eesnimi: ['Jaan', 'Mats', 'Hindrik', 'Ado', 'Peep', 'Kaarel', 'Märt', 'Toomas', 'Laur', 'Pärtel', 'Krõõt', 'Leenu', 'Riste', 'Epp', 'Madli', 'Tiiu', 'Hedu', 'Kadri'],
  inimesemoodi: ['kodukaija', 'kondine', 'leinaja', 'uppunu', 'laskur', 'kubjas', 'koerakoon']
};

/* ---------- Surma järel näidatav rida ---------- */
L.surmaread = [
  'Muld on kannatlik. Tõuse.', 'Keegi ütles su nime. Vaikselt, aga ütles.', 'Ell võttis vardad kätte. Siis pani ta need jälle käest.', 'Holst avas raamatu, vaatas tühja rida ja pani raamatu kinni.',
  'Viiu ütleb: „Uuesti. Seekord vaata, kuhu astud.“', 'Jupp ootab. Jupp oskab.', 'Sind hüüti kaks korda. Ära vasta.', 'Rein pani su asjad müüki ja võttis need kohe tagasi. Häbi hakkas.',
  'Laas ütleb: „Vasak saabas naksub jälle. Elus.“', 'Haud oli sulle liiga lühike.', 'Paadimees vaatas sinu poole ja raputas pead: ei, veel mitte.', 'Miina tõmbas söega joone. Joon läks edasi.',
  'Sa ei jäänud mulda. Muld ei tundnud sind veel ära.', 'Keegi hoidis sinu kohta soojas.' ];
/* Teisel saarel: read surma ekraanil ja laused, mida näeb paadis (laadimise ajal, L.paadiLause: iga sõit järgmine lause). Vihjed teisele saarele lähevad loendisse L.laadimisvihjed2: neid näeb ainult sinna minnes */
L.surmaread2 = ['Sa jäid korraks magama. Terve sadam oli kade.'];
L.paadisRead = L.paadisRead || ['Rein loeb käo kukkumisi. Ta on jõudnud neljasajani.'];
L.paadiLause = (K, kuhu) => { const P = L.paadisRead || [], k = K && K.edu && K.edu.kord ? K.edu.kord.sadam : 0; return P.length ? P[Math.max(0, 2 * (k || 1) - (R.maailm && R.maailm.saar && R.maailm.saar(kuhu) > 1 ? 1 : 2)) % P.length] : null; };
L.laadimisvihjed2 = L.laadimisvihjed2 || [];

/* ---------- Laadimisvihjed: osa aitab mängus, osa on vana tarkus ---------- */
L.laadimisvihjed = [
  'Leinaja ulg tõstab koolnud uuesti üles. Vaigista leinaja kõige enne.',
  'Virvatuli plahvatab, kui ta kustub. Ära jää tema kõrvale.',
  'Pitserivahi kilp on ees. Selg on tal paljas.',
  'Koolnud musketär laeb kaua. See on sinu aeg.',
  'Nimetu võtab ära su ajutise jõu. Löö ta maha enne, kui kasutad oma parimaid võtteid.',
  'Peegelneid saadab laske tagasi. Mine lähedale või oota, kuni ta selja pöörab.',
  'Rauauss tõuseb sealt, kus sa seisad. Liigu, kui maa väriseb.',
  'Näki kannel tõmbab ligi. Põige katkestab laulu.',
  'Koerakoonlane haistab ka seda, kes varjub.',
  'Kubjas ergutab teisi. Ilma kupjata teevad kõik vähem tööd.',
  'Kondise hang ulatub kaugemale kui käsi. Astu kõrvale, mitte tagasi.',
  'Söekoll jätab enda järele tule. Vaata, kuhu taganed.',
  'Luupainaja ilmub selja taha. Kui ta kaob, pööra ringi.',
  'Bossi õige nimi murrab tema kaitse. Nimed on saarel kirjas: haudadel, lintidel, kellal ja kausis.',
  'Tuhaparuni nime ei tasu hüüda. Tema tahabki seda.',
  'Loe, mis on seintel, kirstudes ja kividel. Nimi tuleb sageli tükkhaaval.',
  'Nimega ese räägib oma loo kolmes osas. Osad avanevad, kui teed sama, mida selle endine omanik.',
  'Iga avanenud mälestus teeb eseme tugevamaks.',
  'Peremärk mõjub igas pesas isemoodi. Proovi sama märki relvas ja rüüs.',
  'Kaks märki ühes esemes võivad olla abielus. Või vaenujalal. Loe talude lugusid.',
  'Vaenus märgid annavad palju jõudu ja küsivad selle eest midagi.',
  'Neetud ese on tugev ja küsib oma hinda. Ell võtab needuse maha, aga siis kaob ka osa jõust.',
  'Harilik asi sobib sepale tooraineks. Laas ei viska midagi ära.',
  'Karastada saab eset taevarauas ühe korra. Õnnestub või ei õnnestu, aga tagasi ei võta seda keegi.',
  'Põrsas kotis: sisse vaadata ei saa. Rein ütleb, et see ongi kõige põnevam.',
  'Jupp korjab taalreid ja viib kraami külla müüa. Anna talle tööd, siis on tal rahu.',
  'Teekivi mäletab sind. Puuduta seda, ja sa saad siia tagasi.',
  'Aidakast on ühine kõigile su kangelastele. Pane sinna see, mis ootab õiget kätt.',
  'Katku ajal ei maksnud raha midagi. Leib maksis.',
  'Kui rästikuid on palju, on kuningas lähedal.',
  'Kui sind öösel hüütakse, ära vasta enne kolmandat korda. Surnu hüüab kaks korda.',
  'Kui eksid metsas, pööra kasukas pahupidi.',
  'Hingedeajal ei kedrata. Lõng läheb surnule jalgu.',
  'Hingedeajal jäetakse toit ööseks lauale. Hommikul ei küsita, kes sõi.',
  'Kui peremees sureb, tuleb mesilastele öelda.',
  'Kui majas on surnu, kaetakse peegel kinni.',
  'Tuulispasasse visatakse nuga. Pärast tasub vaadata, kas teral on verd.',
  'Luupainaja vastu tõmmatakse uksele viisnurk ühe joonega, kätt tõstmata.',
  'Hunti ei nimetata õhtul hundiks. Öeldakse „hallivatimees“ ja vaadatakse ukse poole.',
  'Kus soos põleb sinine tuluke, seal kuivatab keegi raha. Või sind.',
  'Näkile ei öelda oma nime.',
  'Leivale tehakse rist peale, enne kui see lahti lõigatakse.',
  'Vanas laulus käivad sõnad paarikaupa: koit kutsub, kari kõnnib. Kui üks on puudu, siis ütleb paariline, mis tähega see algab.',
  'Vanad kivid on kitsid. Igaüks annab ühe tähe.',
  'Kellasid valati kaks: üks hommikuks, teine õhtuks.',
  'Laas ütleb: raud on enne musta punane.',
  'Saarel on üks tavaline sõna puudu. Kõik räägivad sellest mööda.',
  'Iseendale ei saa keegi nime öelda. Seda peab ütlema teine.',
  'Raud mäletab, mille inimene unustab.',
  'Igaühel külas on üks nimi, mida ta välja ei ütle.'
];

/* ---------- Kohad, kus üks sõna on puudu: Mäletusraamat kogub need kokku (näita ainult loetuid) ---------- */
L.puuduvSona = {
  pealkiri: 'Üks sõna on puudu',
  tekst: 'Kirjades ja lauludes on kohti, kus peaks olema üks sõna. Inimesed jäävad selle koha peal vait. Siin on need kohad, mille sa oled leidnud.',
  kirjad: ['malestussein', 'ilmatahvel', 'toome_kiri', 'aabits', 'koidukell', 'raba_kell', 'kellamehe_paevik', 'hallilaul', 'ohvrikivi', 'markmiku_leht', 'noodileht', 'kupja_kask', 'joonis_2', 'joonis_5', 'proovitud']
};

/* ---------- Abilised ---------- */
const loend = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
/* {nimi} → kangelase nimi */
/* {nimi} = kangelase nimi · {tahed:boss} = mis bossi nimest on teada, näiteks ···su */
L.tekst = (K, s) => String(s).replace(/\{nimi\}/g, (K && K.nimi) || '———').replace(/\{tahed:([a-z]+)\}/g, (q, b) => (L.nimeSeis ? L.nimeSeis(K, b).mask : '···'));
/* Mitmes peatükk on käsil: 1–5, pärast esimese saare lõppu 6, teise saare peatükkide järel 7 ja 8 ning pärast selle lõppu 9 (lugu3.js), 10 (lugu4.js), 11 (lugu5.js), 12 (lugu6.js), 13 (lugu7.js) ja 14.
   Mitte rohkem kui üks üle viimase peatüki, mis loendis on: kuni järgmist kirjutatud ei ole, jääb „pärast lõppu" kestma */
L.peatykk = K => {
  const l = (K && K.edu && K.edu.lipud) || {};
  if (l.lopp) return Math.min(l.peatykk13_labi ? 14 : l.peatykk12_labi ? 13 : l.peatykk11_labi ? 12 : l.peatykk10_labi ? 11 : l.peatykk9_labi ? 10 : l.lopp2 ? 9 : l.peatykk7_labi ? 8 : l.peatykk6_labi ? 7 : 6, Math.max(...L.peatykid.map(p => p.nr)) + 1);
  for (let i = 4; i >= 1; i--) if (l['peatykk' + i + '_labi']) return i + 1;
  return 1;
};
/* Millisel etapil ülesanne on: etapi id või null, kui ei ole käsil. K.edu.yl[id].etapp on etapi id või järjenumber */
L.etapp = (K, id) => {
  const q = K && K.edu && K.edu.yl && K.edu.yl[id], y = L.ylesanded[id]; if (!q || !y || q.valmis) return null;
  const e = typeof q.etapp === 'number' ? y.etapid[q.etapp] : y.etapid.find(z => z.id === q.etapp); return e ? e.id : null;
};
/* Kummal saarel kangelane praegu on (külalise enda loos loeb see paik, kus ta päriselt seisab) */
const saar = K => { const M = R.maailm, e = (K && K.edu) || {}; return M && M.saar ? M.saar(M.teeb || (R.yl && R.yl.siin ? R.yl.siin(K) : e.ala)) : 1; };
/* Kas tingimus kehtib */
L.sobib = (K, kui) => {
  if (!kui) return true;
  const e = (K && K.edu) || {}, l = e.lipud || {}, n = e.nimed || [];
  if (kui.saar && kui.saar !== saar(K)) return false; if (kui.voi && !kui.voi.some(k => L.sobib(K, k))) return false;      // voi: vähemalt üks neist tingimustest
  if (kui.yl) { const id = L.etapp(K, kui.yl); if (!id || (kui.etapp != null && !loend(kui.etapp).includes(id))) return false; }
  for (const f of loend(kui.on)) if (!l[f]) return false;
  for (const f of loend(kui.ei)) if (l[f]) return false;
  for (const f of loend(kui.nimi)) if (!n.includes(f)) return false;
  for (const f of loend(kui.eiNimi)) if (n.includes(f)) return false;
  if (kui.peatykk) { const p = L.peatykk(K); if (p < kui.peatykk[0] || p > kui.peatykk[1]) return false; }
  if (kui.vanaRelv) { const r = K && K.varustus && K.varustus.relv; if (r && !((K.tase || 1) - (r.t || 1) >= kui.vanaRelv)) return false; }
  if (kui.ese) { const v = (K && K.varustus) || {}; if (!Object.keys(v).some(p => v[p] && loend(kui.ese).includes(v[p].u))) return false; }
  return true;
};
/* Kes teeb seda tööd sellel saarel, kus kangelane on: { id, n nimetav, o omastav, os osastav, le alaleütlev, tais täisnimi, taiso täisnimi omastavas }. roll nagu R.maailm.teenija ('sepp', 'pood', 'mall', 'ravi', 'pors');
   vaikimisi loeb kangelase koht, s = 1 | 2 annab kindla saare. Lause, milles on teenija nimi, võtab käände siit: nime külge lõppu ei liideta. */
L.NIMED = {
  ell: { n: 'Ell', o: 'Elli', os: 'Elli', le: 'Ellile', tais: 'Mäletaja Ell', taiso: 'Mäletaja Elli' }, laas: { n: 'Laas', o: 'Laasi', os: 'Laasi', le: 'Laasile', tais: 'Sepp Laas', taiso: 'Sepp Laasi' },
  rein: { n: 'Rein', o: 'Reinu', os: 'Reinu', le: 'Reinule', tais: 'Hiiu Rein', taiso: 'Hiiu Reinu' }, viiu: { n: 'Viiu', o: 'Viiu', os: 'Viiut', le: 'Viiule', tais: 'Ravitseja Viiu', taiso: 'Ravitseja Viiu' },
  kreet: { n: 'Kreet', o: 'Kreeda', os: 'Kreeta', le: 'Kreedale', tais: 'Harutaja Kreet', taiso: 'Harutaja Kreeda' }, ott: { n: 'Ott', o: 'Oti', os: 'Otti', le: 'Otile', tais: 'Sepp Ott', taiso: 'Sepp Oti' },
  hilja: { n: 'Hilja', o: 'Hilja', os: 'Hiljat', le: 'Hiljale', tais: 'Hilja', taiso: 'Hilja' }, ingel: { n: 'Ingel', o: 'Ingeli', os: 'Ingelit', le: 'Ingelile', tais: 'Ravitseja Ingel', taiso: 'Ravitseja Ingeli' }
};
L.kes = (K, roll, s) => { const M = R.maailm, id = (M && M.teenija && M.teenija(roll, s || saar(K))) || { sepp: 'laas', pood: 'rein', mall: 'ell', ravi: 'viiu', pors: 'rein' }[roll] || ''; return Object.assign({ id }, L.NIMED[id] || { n: '', o: '', os: '', le: '', tais: '', taiso: '' }); };
/* Bossi viimane sõna: L.bossid[boss].sona = { kes: tegelase id, tekst, kui }. Tagastab selle, kui sõna sellel kangelasel tulla saab, muidu null (ringi ei teki) */
L.sona = (K, boss) => { const b = L.bossid[boss], q = b && b.sona; return q && L.sobib(K, q.kui) ? q : null; };
/* Bossi nime tükid kokku: { mask: 'Lii··', valmis, nimi } */
L.nimeSeis = (K, boss) => {
  const b = L.bossid[boss], t = b && b.toeline; if (!t) return { mask: '', valmis: false, nimi: null };
  const e = (K && K.edu) || {}, loetud = e.loetud || []; let m = Array.from(t, () => '·');
  if ((e.nimed || []).includes(t)) m = Array.from(t);
  for (const id of loetud) { const o = L.kirjad && L.kirjad[id] && L.kirjad[id].nimeOsa; if (o && o.boss === boss) Array.from(o.osa).forEach((c, i) => { if (c !== '·' && i < m.length) m[i] = c; }); }
  const mask = m.join(''); return { mask, valmis: mask === t, nimi: mask === t ? t : null };
};
/* Viimane küsimus: kas mängija kirjutas õige nime. Suur- ja väiketähed, tühikud ja kirjavahemärgid ei loe */
L.nimeKontroll = s => L.lopud.ytle.oige.includes(String(s == null ? '' : s).toLowerCase().replace(/[^\p{L}]/gu, ''));
/* Lühike ütlus, kui muud rääkida ei ole (peatüki ja lõpu järgi). n: juhuarv 0–1. Peatüki jutud on suurima numbri alt, mis käsiloleval ega varasemal peatükil olemas on.
   Kes seisab mõlemal saarel (Rein, Jupp), räägib teisel saarel ainult neid, mis on loendis L.jutudSaarel[2][npc], ja teise saare peatükkide omi (7 ja edasi); kui seda loendit ei ole, siis samu mis kodus.
   L.jutudAsemel[npc][number] asendab alates sellest peatükist kõik vanad jutud, ka üldised (sepp Ott ei räägi enam rippumisest); number 8 loeb juba siis, kui Villu on maetud, sest peielauani on veel tükk teed. */
L.jutudSaarel = L.jutudSaarel || {}; L.jutudAsemel = L.jutudAsemel || {};
L.jutt = (K, npc, n) => {
  const p = L.peatykk(K), v = (q, k) => (q && q[k]) || [], lipud = (K && K.edu && K.edu.lipud) || {}, l = lipud.lopp, oma = v(L.jutudSaarel[saar(K)], npc), P = (L.jutudPeatykis && L.jutudPeatykis[npc]) || {}, A = L.jutudAsemel[npc] || {};
  const suurim = (q, kuni) => Math.max(0, ...Object.keys(q).map(Number).filter(k => k <= kuni)), vali = m => (m.length ? m[Math.min(m.length - 1, Math.floor((n == null ? Math.random() : n) * m.length))] : ''), nr = suurim(P, p), uus = suurim(A, lipud.villu_maetud ? Math.max(p, 8) : p);
  /* Teine saar on läbi: seal räägivad kõik ainult uut juttu; Loojasaarel tuleb juurde rida selle lõpu järgi ja „kutsu“ järel kaovad laused, mille esimene lõpp jättis */
  const l2 = L.jutudLopp2 && lipud.lopp2, T2 = l2 ? v(saar(K) === 2 ? L.jutudLopp2[l2 === 'jata' ? 'jata' : 'ohtu'] : v(L.jutudLopp2.kyla, l2), npc) : []; if (T2.length && saar(K) === 2) return vali(T2);
  if (oma.length) { const u = nr > 6 ? v(P, nr) : []; return vali(u.concat(u, oma)); }
  if (uus) { const u = nr > uus ? v(P, nr) : []; return vali(u.concat(u, v(A, uus))); }
  const a = v(L.jutud, npc).filter(q => l !== 'anna' || lipud.nimi_tagasi || !/\{nimi\}|su nime/.test(q)), b = v(P, nr).concat(T2, T2, l && !(l2 === 'kutsu' && l !== 'ytle') ? v(v(L.jutudLopp, l), npc) : []);
  return vali(l === 'ytle' && npc === 'miina' ? v(v(L.jutudLopp, l), npc) : b.concat(b, a));
};
/* Eliidi hüüdnimi: hyydnimi('kondine', rnd) → „Mats Luukõht", hyydnimi('rott', rnd) → „Tuhahammas". rnd annab juhuarvu 0–1 */
L.hyydnimi = (t, rnd) => {
  const H = L.hyydnimed, r = rnd || Math.random, vota = v => v[Math.min(v.length - 1, Math.floor(r() * v.length))], n = vota(H.esi) + vota(H.jarel);
  return H.inimesemoodi.includes(t) ? vota(H.eesnimi) + ' ' + n : n;
};
/* Epiloog: lõpu read koos valikute jälgedega (enne viimast rida) */
L.epiloog = (K, lopp) => {
  const e = L.lopud[lopp].epiloog, lisa = L.epiloogiRead.filter(q => L.sobib(K, q.kui)).map(q => q.rida), n = (K && K.edu && K.edu.antudNimi) || (K && K.nimi) || '———';
  return e.slice(0, -1).concat(lisa, e.slice(-1)).map(q => [q[0], q[1].replace(/\{nimi\}/g, n)]);
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

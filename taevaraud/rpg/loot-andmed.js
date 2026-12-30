'use strict';
/* Taevaraud: loodi andmed – skaala, baasid, kirjad, peremärgid, sidemed, needused ja nimede varu.
   Leping: rpg/LEPING.md, jaotised 6, 7 ja 10. Nimega esemed, Seitse ja pärandid on failis loot-nimega.js.
   Kõik arvud tulevad ühest tabelist (L.SKAALA): siin on ainult kordajad (1 = tavaline kiri sellel tasemel). */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {};

/* ---------- Skaala: mod → [väärtus tasemel 1, väärtus tasemel 40, kõvera aste] ---------- */
L.SKAALA = {
  joud: [2.5, 20, 1.1], osav: [2.5, 20, 1.1], tark: [2.5, 20, 1.1], visa: [2.5, 20, 1.1], omad: [1, 8, 1.1],
  elu: [7, 95, 1.35], elup: [4, 9, 1], vagi: [5, 48, 1.2], vagip: [5, 12, 1], eluT: [.6, 10, 1.4], vagiT: [.3, 2.4, 1.1],
  raudK: [1.5, 17, 1.5], tuliK: [1.6, 18, 1.5], kylmK: [1.4, 15.5, 1.5], pikneK: [1.7, 19, 1.5], myrkK: [1.4, 16, 1.5], hingK: [1.4, 16, 1.5],
  kahjup: [14, 45, 1], raudp: [7, 22, 1], tulip: [7, 22, 1], kylmp: [7, 22, 1], piknep: [7, 22, 1], myrkp: [7, 22, 1], hingp: [7, 22, 1],
  kiirus: [6, 14, 1], loitsuk: [6, 14, 1], liik: [6, 16, 1], taast: [5, 12, 1], krit: [2, 5.5, 1], kritk: [12, 42, 1],
  kaitse: [4, 46, 1.25], kaitsep: [5, 14, 1], blokk: [3, 8, 1], vaist: [2, 6, 1],
  vtuli: [9, 28, 1], vkylm: [9, 28, 1], vpikne: [9, 28, 1], vmyrk: [9, 28, 1], vhing: [9, 28, 1], vkoik: [4, 12, 1],
  eluL: [1, 9, 1.4], eluI: [1.2, 3.2, 1], eluTap: [2, 26, 1.4], vagiL: [.5, 1.8, 1], vagiTap: [1, 5, 1],
  okas: [3, 60, 1.5], vahem: [2, 5, 1], leid: [8, 24, 1], raha: [12, 45, 1], xp: [2, 6, 1], valgus: [1, 2, 1], korje: [1, 2.5, 1], jook: [10, 28, 1],
  ala: [6, 16, 1], lask: [1, 1, 1], labi: [1, 2, 1], kestus: [8, 22, 1], kaaslK: [10, 34, 1], kaaslE: [12, 40, 1],
  vsKoolnu: [12, 38, 1], vsLoom: [12, 38, 1], vsOlend: [12, 38, 1], vsRaud: [12, 38, 1], vsNimetu: [12, 38, 1], vsBoss: [7, 22, 1], vsEliit: [8, 24, 1],
  uim: [3, 8, 1], aegl: [5, 13, 1], jaat: [2, 5.5, 1], polet: [4, 11, 1], veri: [4, 11, 1], myrgi: [4, 11, 1],
  osk: [1, 3, 1], haru: [1, 2.4, 1], oskK: [1, 1, 1], vesi: [1, 1, 1]
};
/* Oskuse muutjad (oskm): mis → [t1, t40, kõver] */
L.SKAALA_OSKM = { kahju: [12, 34, 1], ala: [10, 26, 1], lask: [1, 1, 1], korda: [1, 1, 1], hind: [-10, -24, 1], taast: [9, 22, 1], kestus: [14, 38, 1] };
/* Vahemikuga kahju: [vähim, suurim] kordaja keskmisest */
/* Lame lisakahju („Lisab 3–6 tulekahju") loeb kiirel ja väikese löögiga relval palju rohkem kui raskel. Kordajaga annab üks kiri igal relval umbes viiendiku kuni neljandiku kahju juurde. */
L.LISAKAHJU = { kirves: .65, nui: .66, mook: .56, vibu: .6, amb: .74, nuga: .45, sau: .64, sirp: .5 };
L.VAHEMIK = { raudK: [.7, 1.3], tuliK: [.6, 1.4], kylmK: [.7, 1.3], pikneK: [.1, 1.9], myrkK: [.8, 1.2], hingK: [.6, 1.4] };
/* Ühe kümnendkohaga näidatavad omadused */
L.KYMNENDIK = { eluT: 1, vagiT: 1, vagiL: 1, eluI: 1, krit: 1, vaist: 1, vahem: 1, valgus: 1, korje: 1 };
L.T_MAX = 60;

/* ---------- Liigid ----------
   n nimetav, m = 1 mitmus, s suurus kotis, pesa, klass, kaks (kahe käe), om suurim peremärgi pesade arv, r märgi rühm (relv, ryy, ehe)
   kk kahju kordaja, ki lööki sekundis, ul ulatus m, lai kahju hajuvus; k kaitse osa tervest varustusest */
L.LIIGID = {
  koot:   { n: 'koot',   om: 3, s: [2, 3], pesa: 'relv', klass: 'sulane', kaks: 1, r: 'relv', kk: 1.45, ki: 1, ul: 2.5, lai: .25 },
  vikat:  { n: 'vikat',  om: 3, s: [2, 4], pesa: 'relv', klass: 'sulane', kaks: 1, r: 'relv', kk: 1.42, ki: .9, ul: 2.9, lai: .2 },
  oda:    { n: 'oda',    om: 3, s: [2, 4], pesa: 'relv', klass: 'sulane', kaks: 1, r: 'relv', kk: 1.45, ki: .85, ul: 3.5, lai: .2 },
  kirves: { n: 'kirves', om: 2, s: [2, 3], pesa: 'relv', klass: 'sulane', r: 'relv', kk: 1.04, ki: 1.2, ul: 2, lai: .3 },
  nui:    { n: 'nui',    om: 2, s: [1, 3], pesa: 'relv', klass: 'sulane', r: 'relv', kk: 1.03, ki: 1.1, ul: 2.1, lai: .25 },
  mook:   { n: 'mõõk',   om: 2, s: [1, 3], pesa: 'relv', klass: 'sulane', r: 'relv', kk: 1, ki: 1.45, ul: 2.2, lai: .15 },
  kilp:   { n: 'kilp',   om: 3, s: [2, 3], pesa: 'vasak', klass: 'sulane', r: 'ryy', k: .3 },
  vibu:   { n: 'vibu',   om: 3, s: [2, 3], pesa: 'relv', klass: 'kytt', r: 'relv', kk: 1, ki: 1.3, ul: 14, lai: .22 },
  amb:    { n: 'amb',    om: 3, s: [2, 3], pesa: 'relv', klass: 'kytt', r: 'relv', kk: 1.04, ki: .95, ul: 15, lai: .15 },
  pyss:   { n: 'püss',   om: 3, s: [1, 4], pesa: 'relv', klass: 'kytt', r: 'relv', kk: 1.1, ki: .5, ul: 18, lai: .38 },
  nuga:   { n: 'nuga',   om: 2, s: [1, 2], pesa: 'relv', klass: 'kytt', r: 'relv', kk: .98, ki: 2, ul: 1.8, lai: .12 },
  sau:    { n: 'sau',    om: 3, s: [1, 4], pesa: 'relv', klass: 'noid', r: 'relv', kk: 1.04, ki: 1.25, ul: 11, lai: .2 },
  sirp:   { n: 'sirp',   om: 2, s: [2, 2], pesa: 'relv', klass: 'noid', r: 'relv', kk: .94, ki: 1.6, ul: 1.9, lai: .15 },
  raamat: { n: 'raamat', om: 2, s: [2, 2], pesa: 'vasak', klass: 'noid', r: 'ehe' },
  latern: { n: 'latern', om: 2, s: [1, 2], pesa: 'vasak', klass: 'noid', r: 'ehe' },
  sarv:   { n: 'sarv',   om: 2, s: [2, 2], pesa: 'vasak', klass: 'noid', r: 'ehe' },
  pea:    { n: 'peakate', om: 2, s: [2, 2], pesa: 'pea', r: 'ryy', k: .15 },
  ryy:    { n: 'rüü',    om: 3, s: [2, 3], pesa: 'keha', r: 'ryy', k: .32 },
  kindad: { n: 'kindad', m: 1, om: 2, s: [2, 2], pesa: 'kasi', r: 'ryy', k: .12 },
  saapad: { n: 'saapad', m: 1, om: 2, s: [2, 2], pesa: 'jalg', r: 'ryy', k: .12 },
  voo:    { n: 'vöö',    om: 2, s: [2, 1], pesa: 'voo', r: 'ryy', k: .09 },
  solg:   { n: 'sõlg',   om: 2, s: [1, 1], pesa: 'solg', r: 'ehe' },
  sormus: { n: 'sõrmus', om: 1, s: [1, 1], pesa: 'sorm', r: 'ehe' },
  long:   { n: 'lõngakera', om: 0, s: [1, 1], pesa: null, r: null }
};
/* Relva keskmine kahju sekundis (kordaja 1) ja terve varustuse kaitse tasemel t */
L.RELVAJOUD = t => 5.5 * Math.pow(1.068, Math.min(t, L.T_MAX) - 1);
L.KAITSEJOUD = t => { t = Math.min(t, L.T_MAX); return 12 + 6.5 * t + .14 * t * t; };

/* ---------- Baasid ----------
   n nimi, liik, al vähim eseme tase, kuni suurim tase (muidu lõputu), x tugevuse kordaja, imp alati olemas mõjud (kordajad),
   raskus rüü raskus 1–3 (kangelase keha pilt), lause, pilt (kunstnikule) */
L.baasid = {
  koot1: { n: 'Rehekoot', liik: 'koot', al: 1, x: 1, imp: [['uim', .8]], lause: 'Kolm põlve on sellega vilja peksnud. Varb on kulunud, vili läinud.', pilt: 'lihtne viljakoot: pikk kasepuust vars ja lühem jäme varb, mida hoiab koos nahkrihm; puit kulunud heledaks' },
  koot2: { n: 'Tammekoot', liik: 'koot', al: 10, x: 1.02, imp: [['uim', 1]], lause: 'Raske pool on tammest. Kerget poolt sellel ei ole.', pilt: 'raske viljakoot tumedast tammest, varb kuuetahuline ja jäme, rihm topelt' },
  koot3: { n: 'Rautatud koot', liik: 'koot', al: 20, x: 1.04, imp: [['uim', 1.15]], lause: 'Naelad löödi sisse siis, kui vilja enam ei olnud.', pilt: 'viljakoot, mille varb on rautatud vitstega ja täis löödud sepanaelu, roostes' },
  koot4: { n: 'Kettkoot', liik: 'koot', al: 30, x: 1.06, imp: [['uim', 1.3]], lause: 'Kett kõliseb enne, kui hoop tuleb. Vahel piisab sellest.', pilt: 'sõjakoot: pikk vars, kolm lüli raudketti ja raudvitstega nuiapea' },
  vikat1: { n: 'Heinavikat', liik: 'vikat', al: 1, x: 1, imp: [['veri', .9]], lause: 'Käepide on kulunud kahe käe järgi. Need käed ei olnud sinu.', pilt: 'tavaline heinavikat: pikk kõver löe, kaks käepidet, kitsas kaarjas tera' },
  vikat2: { n: 'Rukkivikat', liik: 'vikat', al: 10, x: 1.02, imp: [['veri', 1]], lause: 'Rukis jäi sel suvel lõikamata.', pilt: 'rukkivikat vitstest rehaga löe küljes, tera laiem' },
  vikat3: { n: 'Sõjavikat', liik: 'vikat', al: 20, x: 1.04, imp: [['veri', 1.1], ['ala', .4]], lause: 'Tera on pööratud püsti. Heina sellega enam ei tehta.', pilt: 'sõjavikat: tera on needitud varre otsa püsti nagu odal, hambuline selg' },
  vikat4: { n: 'Kalmuvikat', liik: 'vikat', al: 30, x: 1.06, imp: [['veri', 1.2], ['ala', .6]], lause: 'Niidab seda, mis haual kasvab. Ja seda, mis sealt tõuseb.', pilt: 'must vikat: tõrvatud vars mähitud linaribaga, suur sünge tera kriibitud ristidega' },
  oda1: { n: 'Heinahang', liik: 'oda', al: 1, x: 1, imp: [['visa', .7]], lause: 'Hein on üleval lakas. Hang on all ja vaba.', pilt: 'heinahang: pikk hele vars, otsas kolm puust piid, varrel punane mähis' },
  oda2: { n: 'Ahing', liik: 'oda', al: 10, x: 1.02, imp: [['visa', .8], ['krit', .3]], lause: 'Öösel tõrvikuga vette vaadates tundub iga kala haug.', pilt: 'kalaahing: pikk vars, viis kitsast kisadega raudpiid' },
  oda3: { n: 'Tuuraoda', liik: 'oda', al: 20, x: 1.04, imp: [['visa', .9], ['krit', .45]], lause: 'Tuur oli kaks meest pikk. Lugu oli kolm.', pilt: 'pikk tuuraoda: rautatud vars ja neljakandiline kitsas terav leht' },
  oda4: { n: 'Karuoda', liik: 'oda', al: 30, x: 1.06, imp: [['visa', 1], ['krit', .6]], lause: 'Pannakse kannaga vastu maad. Ülejäänu teeb karu ise.', pilt: 'karuoda: jäme tume vars, lai leht ja ristpulk, mis hoiab karu kaugel' },
  kirves1: { n: 'Halukirves', liik: 'kirves', al: 1, x: 1, imp: [['kritk', .7]], lause: 'Pakk on alles, maja mitte.', pilt: 'väike halukirves, lühike vars, tera täkkes' },
  kirves2: { n: 'Tahukirves', liik: 'kirves', al: 10, x: 1.02, imp: [['kritk', .9]], lause: 'Sellega tahuti palke majale, mis jäi katuseta.', pilt: 'laia teraga tahukirves, vars kõver, teral sepamärk' },
  kirves3: { n: 'Sõjakirves', liik: 'kirves', al: 20, x: 1.04, imp: [['kritk', 1.05]], lause: 'Vanaisa ütles, et see on puude jaoks. Puud teadsid paremini.', pilt: 'habemega sõjakirves, pikk vars rautatud, teral hõbedane lookjoon' },
  kirves4: { n: 'Timukakirves', liik: 'kirves', al: 30, x: 1.06, imp: [['kritk', 1.25]], lause: 'Timukas jättis selle paku külge. Talle oli palk maksmata.', pilt: 'väga lai poolkuukujuline timukakirves, must raud, nahaga mähitud vars' },
  /* muster: 1 = kolm pilti: harilik ilma mustrita, kirjatud ühe reaga (…_s), haruldasem üleni mustris (…_k) */
  leivalabidas: { n: 'Leivalabidas', liik: 'oda', al: 5, x: 1.01, muster: 1, imp: [['vtuli', .9], ['visa', .7]], lause: 'Leib sisse, leib välja. Tontidega käib sama võte.', pilt: 'pika varrega puust leivalabidas, laba servad ahjus tumedaks tõmmanud' },
  nui1: { n: 'Pesukurikas', liik: 'nui', al: 1, x: 1, muster: 1, imp: [['uim', .7]], lause: 'Sellega sai puhtaks kõik, mis paigal püsis.', pilt: 'lai nikerdatud puust pesukurikas ümara käepidemega' },
  nui2: { n: 'Linakolgits', liik: 'nui', al: 12, x: 1.03, muster: 1, imp: [['uim', .85]], lause: 'Lina kolgiti, kuni ta järele andis.', pilt: 'kitsas pikk puust kolgits lina pehmeks löömiseks, käepidemel nöör' },
  nui3: { n: 'Vaalikurikas', liik: 'nui', al: 25, x: 1.06, muster: 1, imp: [['uim', 1], ['kaitse', .4]], lause: 'Peigmees nikerdas selle pruudile. Pruut leidis sellele parema kasutuse.', pilt: 'tamme kurikas pesu rullimiseks, üleni nikerdatud, käepideme otsas nupp' },
  mook1: { n: 'Lühimõõk', liik: 'mook', al: 1, x: 1, imp: [['krit', .7]], lause: 'Kroonu märk on maha viilitud. Kiiruga.', pilt: 'lühike sirge mõõk, lihtne ristkaitse, nahkne käepide, tera roostetäpiline' },
  mook2: { n: 'Kroonumõõk', liik: 'mook', al: 10, x: 1.02, imp: [['krit', .9]], lause: 'Igal sõduril oli selline. Igal haual ei ole.', pilt: 'Rootsi sõduri sirge mõõk vasest korvkaitsega' },
  mook3: { n: 'Ratsamõõk', liik: 'mook', al: 20, x: 1.04, imp: [['krit', 1], ['kiirus', .3]], lause: 'Hobust enam ei ole. Kõrgust mäletab mõõk ise.', pilt: 'pikk kergelt kaardus ratsamõõk, messingist kaitse, punane tutt' },
  mook4: { n: 'Rüütlimõõk', liik: 'mook', al: 30, x: 1.06, imp: [['krit', 1.25]], lause: 'Vanem kui mõis. Keegi on seda kogu aeg teritanud.', pilt: 'keskaegne lai rüütlimõõk, sirge ristkaitse, ümar nupp, verevagu teral' },
  kilp1: { n: 'Laudkilp', liik: 'kilp', al: 1, x: .95, blokk: 14, imp: [], lause: 'Pool aidaust. Teine pool jäi ukse ette.', pilt: 'laudadest naelutatud kilp, üks uksehing on küljes' },
  kilp2: { n: 'Nahkkilp', liik: 'kilp', al: 10, x: 1, blokk: 16, imp: [], lause: 'Härg, kelle nahk see on, elas kauem kui peremees.', pilt: 'ümar puukilp härjanahaga kaetud, naastud äärel' },
  vaadipohi: { n: 'Vaadipõhi', liik: 'kilp', al: 15, x: 1.03, blokk: 17, muster: 1, imp: [['vkylm', .5]], lause: 'Õlu sai otsa. Põhi jäi.', pilt: 'ümar õllevaadi põhi raudvitsaga, keskele lõigatud kaheksakand' },
  kilp3: { n: 'Rautatud kilp', liik: 'kilp', al: 20, x: 1.05, blokk: 18, imp: [], lause: 'Mõlkidest on näha, kust poolt tuldi.', pilt: 'raudvitstega puukilp, keskel raudkumerus, mõlgid' },
  kilp4: { n: 'Väravakilp', liik: 'kilp', al: 30, x: 1.25, blokk: 21, imp: [['liik', -.3]], lause: 'Seda ei kanta. Sellega seistakse.', pilt: 'kõrge kandiline raudplaatidest kilp nagu väravapool, needid ja lukuauk' },
  vibu1: { n: 'Kadakavibu', liik: 'vibu', al: 1, x: 1, imp: [['kiirus', .5]], lause: 'Kadakas ei murdu. Ta jätab meelde.', pilt: 'lihtne kadakapuust vibu, koor on veel küljes, linane nöör' },
  vibu2: { n: 'Jahivibu', liik: 'vibu', al: 10, x: 1.02, imp: [['kiirus', .6]], lause: 'Nöör on uus, vibu vana ja kütt kadunud.', pilt: 'siledaks kulunud jahivibu, käepide mähitud põdranahaga' },
  vibu3: { n: 'Pikkvibu', liik: 'vibu', al: 20, x: 1.04, imp: [['kiirus', .6], ['krit', .4]], lause: 'Pikem kui mees, kes selle tegi.', pilt: 'väga pikk jugapuust vibu, otstes sarvest otsikud' },
  vibu4: { n: 'Sarvvibu', liik: 'vibu', al: 30, x: 1.06, imp: [['kiirus', .9], ['krit', .4]], lause: 'Kolm sarve, kaks talve liimi ja üks lask, mida ei kuule.', pilt: 'liitvibu sarvest, puust ja kõõlusest, tagasi painutatud otstega' },
  amb1: { n: 'Jahiamb', liik: 'amb', al: 1, x: 1, imp: [['labi', 1]], lause: 'Paruni jahimehed lasid sellega metskitsi. Ja vahel põgenikke.', pilt: 'lihtne jahiamb: puust pära, raudne vibukaar, jalus ees' },
  amb2: { n: 'Vintsamb', liik: 'amb', al: 13, x: 1.03, imp: [['labi', 1]], lause: 'Vinnastada saab rahulikult. Kui aega on.', pilt: 'raske amb vändaga vintsi ja nööridega' },
  amb3: { n: 'Müüriamb', liik: 'amb', al: 26, x: 1.06, imp: [['labi', 2]], lause: 'Tehtud müüril seisma. Müüri enam ei ole.', pilt: 'suur kindluseamb, paks teraskaar, rautatud pära, polt peal' },
  pyss1: { n: 'Tahtpüss', liik: 'pyss', al: 3, x: 1, imp: [['kritk', 1]], lause: 'Vihmaga ei tasu sellega kedagi ähvardada.', pilt: 'pikk tahtlukuga püss, hõõguv nöör luku küljes, kulunud pära' },
  pyss2: { n: 'Musket', liik: 'pyss', al: 14, x: 1.03, imp: [['kritk', 1.25]], lause: 'Kolm käsku laadimiseks, üks laskmiseks.', pilt: 'sõjaväe musket ränilukuga, vasest detailid, kanderihm' },
  pyss3: { n: 'Vintpüss', liik: 'pyss', al: 27, x: 1.06, imp: [['kritk', 1.5]], lause: 'Raua sees käib keerd. Jahimees ütles, et see on patt, ja lasi edasi.', pilt: 'lühem kaheksakandilise rauaga vintpüss, pära nikerdatud põdraga' },
  nuga1: { n: 'Puss', liik: 'nuga', al: 1, x: 1, imp: [['krit', .7]], lause: 'Leiva lõikamiseks. Leib on otsas.', pilt: 'väike kasekäepidemega puss, tera õhukeseks ihutud' },
  nuga2: { n: 'Vöönuga', liik: 'nuga', al: 10, x: 1.02, imp: [['krit', .85]], lause: 'Igal mehel oli selline. Naistel oli teravam.', pilt: 'vöönuga vasest otsikuga nahktupes' },
  nuga3: { n: 'Jahinuga', liik: 'nuga', al: 20, x: 1.04, imp: [['krit', 1]], lause: 'Tupp on vanem kui tera ja tera vanem kui sina.', pilt: 'lai jahinuga sarvest käepidemega, tera seljal hambad' },
  nuga4: { n: 'Nülginuga', liik: 'nuga', al: 30, x: 1.06, imp: [['krit', 1.1], ['veri', .8]], lause: 'Nahk tuleb ära ühe tõmbega. Küsimus on, kelle.', pilt: 'kõver nülginuga musta luust käepidemega, teral konks' },
  sau1: { n: 'Kasekepp', liik: 'sau', al: 1, x: 1, imp: [['loitsuk', .5]], lause: 'Koores on tähed. Need ei ole tähestikust.', pilt: 'kõver kasest kepp, valgesse koorde on lõigatud märgid' },
  sau2: { n: 'Pihlakasau', liik: 'sau', al: 10, x: 1.02, imp: [['loitsuk', .6], ['vhing', .5]], lause: 'Pihlakas peab kurja eemal. Oleneb, kumb pool on kuri.', pilt: 'pihlakane sau, otsas kuivanud marjakobar ja punane lõng' },
  sau3: { n: 'Juursau', liik: 'sau', al: 20, x: 1.04, imp: [['loitsuk', .7], ['kestus', .5]], lause: 'See kasvas allapoole.', pilt: 'keerdunud juurest sau, otsas haarab juur kivi' },
  sau4: { n: 'Tammesau', liik: 'sau', al: 30, x: 1.06, imp: [['loitsuk', .9], ['vagi', .5]], lause: 'Tamm andis oksa ise. Nii vähemalt räägitakse.', pilt: 'jäme tume tammesau, ülemine ots nagu hargnev sarv, raudvits all' },
  sirp1: { n: 'Viljasirp', liik: 'sirp', al: 1, x: 1, imp: [['eluL', .6]], lause: 'Viljapäid on veel hammaste vahel.', pilt: 'väike hambuline viljasirp puust käepidemega' },
  sirp2: { n: 'Rohusirp', liik: 'sirp', al: 13, x: 1.03, imp: [['eluL', .8]], lause: 'Lõikab ainult seda, mille nime tead.', pilt: 'peenike terav rohusirp, käepideme küljes kuivatatud rohukimp' },
  sirp3: { n: 'Hõbesirp', liik: 'sirp', al: 26, x: 1.06, imp: [['eluI', .5]], lause: 'Kirikuhõbedast. Kes sulatas, see ei ütle.', pilt: 'hõbedane sirp, teral hääbunud ladinakeelne kiri' },
  raamat1: { n: 'Aabits', liik: 'raamat', al: 1, x: 1, imp: [['vagi', .8]], lause: 'Esimesel lehel on kukk. Keegi on tal silmad välja torganud.', pilt: 'õhuke kulunud aabits, kaanel kukk' },
  raamat2: { n: 'Lauluraamat', liik: 'raamat', al: 13, x: 1, imp: [['vagi', .9], ['loitsuk', .4]], lause: 'Viisid on alles. Ühest laulust on üks sõna välja lõigatud.', pilt: 'paks nahkköites lauluraamat, vasest klambrid, üks leht lõigatud' },
  raamat3: { n: 'Nõiaraamat', liik: 'raamat', al: 26, x: 1, imp: [['vagi', 1.1], ['loitsuk', .6]], lause: 'Viimane lehekülg on tühi ja alati soe.', pilt: 'tume käsitsi õmmeldud raamat, kaanel joonitud silmad ja sõlmed' },
  sarv1: { n: 'Karjasarv', liik: 'sarv', al: 1, x: 1, muster: 1, imp: [['kaaslK', .6]], lause: 'Lehmad tulid koju. Muud tulid ka.', pilt: 'kõver karjasarv tohust võrudega, punase paelaga kaela riputamiseks' },
  sarv2: { n: 'Sokusarv', liik: 'sarv', al: 13, x: 1, muster: 1, imp: [['kaaslK', .7], ['vagi', .4]], lause: 'Sokk andis selle ise. Nii ta vähemalt vaatas.', pilt: 'tume rõngaline sokusarv, otsas puust huulik' },
  sarv3: { n: 'Härjasarv', liik: 'sarv', al: 26, x: 1, muster: 1, imp: [['kaaslK', .9], ['kaaslE', .5]], lause: 'Kui seda puhuti, tõstis pea iga koer kihelkonnas.', pilt: 'suur hele härjasarv musta otsaga, vaskne serv' },
  latern1: { n: 'Tallilatern', liik: 'latern', al: 1, x: 1, imp: [['valgus', 1]], lause: 'Rippus tallis seitse talve ega süüdanud kordagi põhku.', pilt: 'plekist tallilatern sarvplaatidega, tuhm küünal sees' },
  latern2: { n: 'Vahilatern', liik: 'latern', al: 13, x: 1, imp: [['valgus', 1], ['vhing', .6]], lause: 'Vahimees jäi magama. Latern ei jäänud.', pilt: 'kandiline raudlatern klaasidega, rõngas peal, ere leek' },
  latern3: { n: 'Hingelatern', liik: 'latern', al: 26, x: 1, imp: [['valgus', 1.2], ['kaaslK', .6]], lause: 'Põleb ainult siis, kui keegi seda vaatab.', pilt: 'mustaks tõmbunud vasklatern, sees sinakas leek näoga' },
  pea1: { n: 'Villamüts', liik: 'pea', al: 1, x: .8, raskus: 1, imp: [['vkylm', .5]], lause: 'Kootud kiiruga. Kõrvad jäid välja.', pilt: 'hall kootud villamüts punase äärega' },
  pea2: { n: 'Läkiläki', liik: 'pea', al: 7, x: .9, raskus: 1, imp: [['vkylm', .7]], lause: 'Rebane, jänes ja üks, keda müüja ei nimetanud.', pilt: 'karvamüts kõrvaklappidega, mitut värvi karusnahk' },
  pea3: { n: 'Viltkaabu', liik: 'pea', al: 15, x: .9, raskus: 1, imp: [['leid', .4], ['vagi', .4]], lause: 'Äär on allapoole painutatud, et nägu ei oleks näha.', pilt: 'must laia äärega viltkaabu, ühel küljel kuivanud oks' },
  pea4: { n: 'Raudkübar', liik: 'pea', al: 21, x: 1.1, raskus: 2, imp: [['elu', .4]], lause: 'Mõlk on taga. Omanik jooksis.', pilt: 'lihtne raudne äärega kiiver, mõlk taga, nahkrihm' },
  pea5: { n: 'Visiirkiiver', liik: 'pea', al: 31, x: 1.3, raskus: 3, imp: [['vahem', .5]], lause: 'Seestpoolt on silmade kõrgusele kriibitud kaks risti.', pilt: 'vana rüütlikiiver liikuva visiiriga, roostejooned' },
  ryy1: { n: 'Takusärk', liik: 'ryy', al: 1, kuni: 12, x: .75, raskus: 1, imp: [['vaist', .6]], lause: 'Kare nagu sõna, mida ei oleks pidanud ütlema.', pilt: 'kare takune särk nööriga kaelas, õmblused jämedad' },
  ryy2: { n: 'Vammus', liik: 'ryy', al: 5, kuni: 22, x: .85, raskus: 1, imp: [['elu', .4]], lause: 'Hõlma all on tasku. Taskus on kuivanud leib.', pilt: 'hall villane vammus, punased paelad, kõrge krae' },
  ryy3: { n: 'Kasukas', liik: 'ryy', al: 10, kuni: 30, x: 1, raskus: 2, imp: [['vkylm', .9]], lause: 'Seitse lammast ja üks kuri talv.', pilt: 'lambanahkne kasukas, karv sees, seljas tikitud kiri' },
  ryy4: { n: 'Nahkkoller', liik: 'ryy', al: 16, x: 1.12, raskus: 2, imp: [['elu', .5]], lause: 'Auk on paigatud. Mees jäi paikamata.', pilt: 'paksust härjanahast koller, rihmad ja vaskpandlad, paik südame kõrval' },
  ryy5: { n: 'Rinnaraud', liik: 'ryy', al: 22, x: 1.28, raskus: 3, imp: [['vahem', .6]], lause: 'Südame kohal on mõlk, mitte auk.', pilt: 'mustaks värvitud rinnaraud nahkrihmadega, keskel mõlk' },
  ryy6: { n: 'Soomusrüü', liik: 'ryy', al: 31, x: 1.45, raskus: 3, imp: [['vahem', .9], ['liik', -.25]], lause: 'Iga soomus on needitud üksi. Kõik koos peavad.', pilt: 'raudsoomustega rüü, soomused nagu kalal, õlaplaadid' },
  ryy7: { n: 'Kirikukuub', liik: 'ryy', al: 24, x: .85, raskus: 1, imp: [['vagi', .9], ['loitsuk', .5]], lause: 'Must, puhas ja liiga suur. Kuulus kellelegi, keda usuti.', pilt: 'pikk must kirikukuub, valge krae, rida väikesi nööpe' },
  kindad1: { n: 'Villakindad', liik: 'kindad', al: 1, x: .8, imp: [['vkylm', .3]], lause: 'Kiri lõpeb pöidla juures. Kudujal sai aeg otsa.', pilt: 'kootud kirikindad, tähemuster, pöial poolik' },
  kindad2: { n: 'Nahkkindad', liik: 'kindad', al: 10, x: .95, imp: [['krit', .35]], lause: 'Parem kinnas on rohkem kulunud. Vasakul ei olnud midagi hoida.', pilt: 'pruunid nahkkindad, parem kulunud läikima' },
  kindad3: { n: 'Rautatud kindad', liik: 'kindad', al: 20, x: 1.15, imp: [['raudK', .35]], lause: 'Käsi tõmbub ise rusikasse.', pilt: 'nahkkindad raudliistudega sõrmenukkidel' },
  kindad4: { n: 'Soomuskindad', liik: 'kindad', al: 30, x: 1.35, imp: [['kritk', .4]], lause: 'Loe sõrmed üle. Enne ja pärast.', pilt: 'raudsed soomuskindad, liigendatud sõrmed' },
  saapad1: { n: 'Pastlad', liik: 'saapad', al: 1, x: .75, imp: [['liik', .5]], lause: 'Üks nahk, üks pael ja kogu ilm ees.', pilt: 'pehmest nahast pastlad pika paelaga' },
  saapad2: { n: 'Säärikud', liik: 'saapad', al: 10, x: .95, imp: [['liik', .6]], lause: 'Tallas on augud, aga need on ausalt käidud.', pilt: 'kõrged määritud säärikud, tald paigatud' },
  saapad3: { n: 'Ratsasaapad', liik: 'saapad', al: 20, x: 1.1, imp: [['liik', .75]], lause: 'Kannused on ära võetud. Hobune oli nõus.', pilt: 'üle põlve ratsasaapad, lai tagasi pööratud säär' },
  saapad4: { n: 'Raudsaapad', liik: 'saapad', al: 30, x: 1.4, imp: [['liik', .4], ['vahem', .4]], lause: 'Nendega ei hiilita. Nendega tullakse.', pilt: 'raudplaatidega saapad, teravad ninad' },
  voo1: { n: 'Nöörvöö', liik: 'voo', al: 1, x: .8, imp: [['elu', .35]], lause: 'Hoiab püksid üleval ja kurja eemal. Pükstega saab paremini hakkama.', pilt: 'punutud kanepinöörist vöö, sõlm ees' },
  voo2: { n: 'Kirivöö', liik: 'voo', al: 9, x: .9, imp: [['omad', .5]], lause: 'Iga rida tähendab midagi. Lugeda oskab veel üks inimene.', pilt: 'kootud punavalge kirivöö tuttidega' },
  voo3: { n: 'Rihmvöö', liik: 'voo', al: 19, x: 1.1, imp: [['elu', .55]], lause: 'Auke on rohkem kui aastaid.', pilt: 'lai nahkrihm raudpandlaga, palju lisaauke' },
  voo4: { n: 'Vaskvöö', liik: 'voo', al: 29, x: 1.35, imp: [['elu', .5], ['jook', .6]], lause: 'Kõliseb tantsides. Ammu ei ole kõlisenud.', pilt: 'vaskplaatidest vöö rippuvate kettidega' },
  solg1: { n: 'Vitssõlg', liik: 'solg', al: 1, x: 1, imp: [['vagi', .4]], lause: 'Hoiab särgi kinni ja halva pilgu väljas.', pilt: 'lihtne ümar hõbedane vitssõlg nõelaga' },
  solg2: { n: 'Prees', liik: 'solg', al: 13, x: 1, imp: [['elu', .4], ['vagi', .4]], lause: 'Punane kivi on klaasist. Seda ei öeldud ka kinkides.', pilt: 'hõbedane prees kuue punase klaaskiviga' },
  solg3: { n: 'Kuhiksõlg', liik: 'solg', al: 26, x: 1, imp: [['elu', .5], ['vkoik', .5]], lause: 'Mida suurem sõlg, seda kaugemalt paistab, et talus on tütar.', pilt: 'suur kooniline hõbedast kuhiksõlg graveeritud lehtedega' },
  sormus1: { n: 'Vasksõrmus', liik: 'sormus', al: 1, x: 1, imp: [['raha', .3]], lause: 'Teeb sõrme roheliseks. Lubadus kehtib ikka.', pilt: 'lihtne vaskne sõrmus, roheline kiht' },
  sormus2: { n: 'Hõbesõrmus', liik: 'sormus', al: 10, x: 1, imp: [['vhing', .5]], lause: 'Sees on kaks tähte. Üks on maha viilitud.', pilt: 'hõbedane sõrmus, seespool kriibitud tähed' },
  sormus3: { n: 'Kivisõrmus', liik: 'sormus', al: 20, x: 1, imp: [['vkoik', .4]], lause: 'Kivi on rannast. Merelt ei tohi midagi ilma küsimata võtta.', pilt: 'raudsõrmus halli rannakiviga' },
  sormus4: { n: 'Kuldsõrmus', liik: 'sormus', al: 30, x: 1, imp: [['leid', .5]], lause: 'Kulla all on vask. Vase all on kellegi sõrme jälg.', pilt: 'kitsas kulunud kuldsõrmus' },
  long: { n: 'Lõngakera', liik: 'long', al: 1, x: 0, imp: [], lause: 'Kiri on lõnga sees. Laas ja Ell teavad mõlemad, kuidas see sinna sai.', pilt: 'punasest villasest lõngast kera, mille sees kumab õrn muster' }
};

/* ---------- Kirjad (omadused) ----------
   Nimi: o [ainsus, mitmus] omadussõna ees, g omastav ees (ei käändu), j järel. m: [[mod, kordaja]]; l liigid; e kordaja, kui ese ei ole relv;
   w kaal; al vähim eseme tase; r rühm (samast rühmast üks eseme kohta); klass: ainult sellele klassile */
const RELV = 'koot vikat oda kirves nui mook vibu amb pyss nuga sau sirp', KAUG = 'vibu amb pyss', TEINE = 'raamat latern sarv', RYY = 'pea ryy kindad saapad voo kilp', EHE = 'solg sormus', NOID = 'sau sirp raamat latern sarv', KOIK = [RELV, TEINE, RYY, EHE].join(' ');
const kirjad = L.kirjad = {};
const K = (id, v) => { v.id = id; v.l = v.l.split(' '); v.w = v.w || 10; v.al = v.al || 1; v.r = v.r || v.m[0][0]; kirjad[id] = v; };
// löögi kahju
K('terav', { m: [['kahjup', 1]], l: RELV, w: 16 });
K('vihane', { m: [['kahjup', .28]], l: 'kindad solg sormus pea', w: 9 });
K('kuri', { m: [['kahjup', .6], ['kiirus', .6]], l: RELV, w: 8, al: 6 });
K('sakiline', { m: [['raudK', 1]], e: .45, l: RELV + ' kindad sormus', w: 11 });
K('tuline', { m: [['tuliK', 1]], e: .45, l: RELV + ' ' + TEINE + ' kindad ' + EHE, w: 9, r: 'elemK' });
K('hallane', { m: [['kylmK', 1]], e: .45, l: RELV + ' ' + TEINE + ' kindad ' + EHE, w: 9, r: 'elemK' });
K('pikse', { m: [['pikneK', 1]], e: .45, l: RELV + ' ' + TEINE + ' kindad ' + EHE, w: 9, r: 'elemK' });
K('myrgine', { m: [['myrkK', 1]], e: .45, l: RELV + ' ' + TEINE + ' kindad ' + EHE, w: 8, r: 'elemK' });
K('hingede', { m: [['hingK', 1]], e: .45, l: RELV + ' ' + TEINE + ' ' + EHE, w: 7, r: 'elemK' });
K('raudkasi', { m: [['raudp', 1]], l: 'koot vikat oda kirves nui mook vibu amb pyss nuga kindad ' + EHE, e: .7, w: 8, r: 'elemp' });
K('rehetuli', { m: [['tulip', 1]], l: 'amb pyss nuga ' + NOID + ' pea ' + EHE, w: 6, r: 'elemp' });
K('talvesyda', { m: [['kylmp', 1]], l: NOID + ' pea ' + EHE, w: 6, r: 'elemp' });
K('kouehaal', { m: [['piknep', 1]], l: NOID + ' pea ' + EHE, w: 6, r: 'elemp' });
K('ussikeel', { m: [['myrkp', 1]], l: 'nuga vibu ' + NOID + ' ' + EHE, w: 5, r: 'elemp' });
K('surnutesona', { m: [['hingp', 1]], l: NOID + ' pea ' + EHE, w: 6, r: 'elemp' });
// kiirus ja täppislöök
K('nobe', { m: [['kiirus', 1]], e: .7, l: RELV + ' kindad sormus', w: 11 });
K('sosistav', { m: [['loitsuk', 1]], l: NOID + ' kindad pea solg', w: 9 });
K('kullisilm', { m: [['krit', 1]], l: RELV + ' kindad pea ' + EHE, w: 11 });
K('halastamatu', { m: [['kritk', 1]], e: .75, l: RELV + ' kindad ' + EHE, w: 10 });
K('kerge', { m: [['liik', 1]], l: 'saapad', w: 26 });
K('karsitu', { m: [['taast', 1]], l: 'pea solg voo ' + TEINE + ' saapad', w: 8 });
// põhiomadused
K('karu', { m: [['joud', 1]], l: KOIK, w: 11, r: 'om1' });
K('ilvese', { m: [['osav', 1]], l: KOIK, w: 11, r: 'om1' });
K('targa', { m: [['tark', 1]], l: KOIK, w: 11, r: 'om1' });
K('harja', { m: [['visa', 1]], l: KOIK, w: 10, r: 'visa' });
K('peremehe', { m: [['omad', 1]], l: 'pea ryy voo ' + EHE, w: 6, al: 5, r: 'om1' });
K('sulase', { m: [['joud', .7], ['visa', .7]], l: 'koot vikat oda kirves nui mook kilp ' + RYY, w: 6, al: 4, r: 'om1' });
K('kyti', { m: [['osav', .7], ['krit', .5]], l: KAUG + ' nuga pea kindad saapad ryy', w: 6, al: 4, r: 'om1' });
K('noia', { m: [['tark', .7], ['vagi', .6]], l: NOID + ' pea ryy voo solg', w: 6, al: 4, r: 'om1' });
// elu ja vägi
K('tugev', { m: [['elu', 1]], l: RYY + ' ' + EHE, w: 15 });
K('karusyda', { m: [['elup', 1]], l: 'ryy voo solg pea', w: 5, al: 8 });
K('loitsitud', { m: [['vagi', 1]], l: 'pea ryy voo sau ' + TEINE + ' ' + EHE, w: 9 });
K('sonavagi', { m: [['vagip', 1]], l: 'pea solg raamat', w: 5, al: 8 });
K('kasemahl', { m: [['eluT', 1]], l: 'pea ryy voo kilp ' + EHE, w: 8 });
K('allikavesi', { m: [['vagiT', 1]], l: 'pea sau ' + TEINE + ' ' + EHE, w: 8 });
K('kaanisuu', { m: [['eluL', 1]], e: .55, l: RELV + ' kindad sormus', w: 8, r: 'imu' });
K('vereahne', { m: [['eluI', 1]], e: .55, l: RELV + ' sormus', w: 7, al: 6, r: 'imu' });
K('lihunik', { m: [['eluTap', 1]], l: RELV + ' voo ' + EHE, w: 8 });
K('virvatuli', { m: [['vagiL', 1]], l: RELV + ' sormus', w: 6 });
K('hingetomme', { m: [['vagiTap', 1]], l: RELV + ' latern sormus', w: 6 });
// kaitse
K('paks', { m: [['kaitse', 1]], l: RYY, w: 12, r: 'kaitse' });
K('kindel', { m: [['kaitsep', 1]], l: RYY + ' solg', w: 8, al: 5, r: 'kaitsep' });
K('pysiv', { m: [['kaitse', .7], ['elu', .6]], l: RYY, w: 8, al: 6, r: 'kaitse' });
K('kivimyyr', { m: [['blokk', 1]], l: 'kilp', w: 22 });
K('janesejalg', { m: [['vaist', 1]], l: 'saapad ryy kindad solg', w: 8 });
K('tulevastu', { m: [['vtuli', 1]], l: RYY + ' ' + TEINE + ' ' + EHE, w: 7 });
K('pakasevastu', { m: [['vkylm', 1]], l: RYY + ' ' + TEINE + ' ' + EHE, w: 7 });
K('piksevastu', { m: [['vpikne', 1]], l: RYY + ' ' + TEINE + ' ' + EHE, w: 7 });
K('ussivastu', { m: [['vmyrk', 1]], l: RYY + ' ' + TEINE + ' ' + EHE, w: 7 });
K('kaijavastu', { m: [['vhing', 1]], l: RYY + ' ' + TEINE + ' ' + EHE, w: 7 });
K('kurjavastu', { m: [['vkoik', 1]], l: 'ryy kilp pea ' + EHE, w: 5, al: 8 });
K('okkaline', { m: [['okas', 1]], l: 'ryy kilp voo kindad pea', w: 7 });
K('hoidja', { m: [['vahem', 1]], l: 'ryy kilp pea voo', w: 6, al: 6 });
// kasu
K('harakasilm', { m: [['leid', 1]], l: 'pea saapad kindad latern ' + EHE, w: 7 });
K('krationn', { m: [['raha', 1]], l: 'pea saapad kindad voo ' + EHE, w: 6 });
K('opetlik', { m: [['xp', 1]], l: 'pea solg raamat', w: 5 });
K('kumav', { m: [['valgus', 1]], l: 'pea sormus latern sau', w: 5 });
K('kratikasi', { m: [['korje', 1]], l: 'kindad voo sormus', w: 5 });
K('kortsmik', { m: [['jook', 1]], l: 'voo solg ryy', w: 7 });
K('lai', { m: [['ala', 1]], l: 'koot vikat oda pyss sau pea ' + TEINE, w: 7 });
K('teinenool', { m: [['lask', 1]], l: 'vibu amb', w: 4, al: 14 });
K('labiv', { m: [['labi', 1]], l: 'vibu amb pyss', w: 7, al: 6 });
K('kestev', { m: [['kestus', 1]], l: 'voo sau ' + TEINE, w: 7 });
K('koeravile', { m: [['kaaslK', 1]], l: 'vibu nuga sau pea voo solg ' + TEINE, w: 6, r: 'kaasl' });
K('karjasehool', { m: [['kaaslE', 1], ['kaaslK', .4]], l: 'vibu nuga sau voo solg ' + TEINE, w: 5, r: 'kaasl' });
// kelle vastu
K('koolnutevastu', { m: [['vsKoolnu', 1]], l: RELV + ' latern ' + EHE, w: 5, r: 'vs' });
K('kiskjatevastu', { m: [['vsLoom', 1]], l: RELV + ' kindad ' + EHE, w: 5, r: 'vs' });
K('kollidevastu', { m: [['vsOlend', 1]], l: RELV + ' raamat ' + EHE, w: 5, r: 'vs' });
K('krattidevastu', { m: [['vsRaud', 1]], l: RELV + ' kindad ' + EHE, w: 4, al: 16, r: 'vs' });
K('nimetutevastu', { m: [['vsNimetu', 1]], l: RELV + ' latern ' + EHE, w: 4, al: 16, r: 'vs' });
K('isandatevastu', { m: [['vsBoss', 1]], l: RELV + ' pea ' + EHE, w: 5, al: 5, r: 'vsb' });
K('parimatevastu', { m: [['vsEliit', 1]], l: RELV + ' kindad ' + EHE, w: 5, al: 5, r: 'vsb' });
// halvad mõjud vastasele
K('kumisev', { m: [['uim', 1]], e: .6, l: 'koot kirves pyss sau kilp kindad', w: 6, r: 'st1' });
K('kammitsev', { m: [['aegl', 1]], e: .6, l: RELV + ' kindad latern', w: 6, r: 'st2' });
K('pakase', { m: [['jaat', 1]], e: .6, l: RELV + ' kindad raamat', w: 5, al: 8, r: 'st2' });
K('hooguv', { m: [['polet', 1]], e: .6, l: RELV + ' kindad latern', w: 6, r: 'st3' });
K('rebiv', { m: [['veri', 1]], e: .6, l: 'vikat oda kirves mook vibu amb nuga sirp kindad', w: 6, r: 'st3' });
K('rastiku', { m: [['myrgi', 1]], e: .6, l: RELV + ' kindad raamat', w: 6, r: 'st3' });
// kahe otsaga kirjad: palju üht, natuke teist ära
K('raevukas', { m: [['kiirus', 1.6], ['vahem', -1.1]], e: .75, l: RELV + ' kindad', w: 4, al: 8, r: 'kiirus' });
K('kiuslik', { m: [['kahjup', 1.55], ['elup', -.7]], e: .35, l: RELV + ' kindad sormus', w: 4, al: 8, r: 'kahjup' });
K('kangekaelne', { m: [['kaitsep', 2], ['kiirus', -.4]], l: RYY, w: 4, al: 8, r: 'kaitsep' });
K('tormakas', { m: [['liik', 1.5], ['kaitsep', -.8]], l: 'saapad', w: 7, al: 6, r: 'liik' });
K('naljane', { m: [['eluI', 1.6], ['jook', -1]], e: .6, l: RELV + ' sormus', w: 3, al: 10, r: 'imu' });
K('ahne', { m: [['leid', 1.6], ['elup', -.6]], l: 'pea kindad saapad ' + EHE, w: 3, al: 8, r: 'leid' });

/* Oskuste nimede omastav (kirjade nimede jaoks) ja see, milliseid muutjaid oskus toetab */
L.OSKUSED = {
  sulane: {
    rehepeks: { o: { koodilook: ['Koodilöögi', 'kahju ala lask'], rehering: ['Reheringi', 'kahju ala hind'], viljapeks: ['Viljapeksu', 'kahju ala lask'], tuulamine: ['Tuulamise', 'ala taast kestus'], raskekasi: ['Raske käe'], kuhilas: ['Kuhila'] } },
    kivimyyr: { o: { kilbilook: ['Kilbilöögi', 'kahju ala taast'], okastara: ['Okastara', 'kahju kestus taast'], kivinahk: ['Kivinaha', 'kestus taast hind'], karjatus: ['Karjatuse', 'ala kestus taast'], vanaraud: ['Vana raua'], kitsasvarav: ['Kitsa värava'] } },
    raev: { o: { soost: ['Sööstu', 'kahju ala taast'], harjahype: ['Härjahüppe', 'kahju ala taast'], verevihm: ['Verevihma', 'kahju ala hind'], viha: ['Viha', 'kestus taast hind'], verejanu: ['Verejanu'], viimnejoud: ['Viimse jõu'] } }
  },
  kytt: {
    vibu: { o: { kaksiknool: ['Kaksiknoole', 'kahju lask hind'], noolevihm: ['Noolevihma', 'kahju ala kestus'], labinool: ['Läbinoole', 'kahju taast hind'], tulinool: ['Tulinoole', 'kahju ala lask'], teravsilm: ['Terava silma'], tuulejalg: ['Tuulejala'] } },
    pyynised: { o: { hundirauad: ['Hundiraudade', 'kahju lask kestus'], vorguheide: ['Võrguheite', 'ala kestus taast'], torvapada: ['Tõrvapaja', 'ala kestus taast'], pyssirohi: ['Püssirohutünni', 'kahju ala lask'], kannatlik: ['Kannatliku'], rebasekaval: ['Rebasekavaluse'] } },
    jalitus: { o: { jahikoer: ['Jahikoera', 'kahju lask taast'], jaljemark: ['Jäljemärgi', 'kahju kestus hind'], varjumine: ['Varjumise', 'kahju kestus taast'], tagasihype: ['Tagasihüppe', 'kahju lask taast'], karjavaist: ['Karjavaistu'], jaljekytt: ['Jäljeküti'] } }
  },
  noid: {
    tulepikne: { o: { tulekera: ['Tulekera', 'kahju ala lask'], piksenool: ['Piksenoole', 'kahju lask hind'], tulering: ['Tuleringi', 'kahju ala kestus'], kouehaal: ['Kõuehääle', 'kahju ala kestus'], hooguvsyda: ['Hõõguva südame'], pinge: ['Pinge'] } },
    vesiudu: { o: { jaanool: ['Jäänoole', 'kahju lask hind'], halla: ['Hallahoo', 'kahju ala taast'], udukate: ['Udukatte', 'ala kestus taast'], veepeegel: ['Veepeegli', 'kahju kestus taast'], kylmveri: ['Külma vere'], allikas: ['Allika'] } },
    hinged: { o: { hingekutse: ['Hingekutse', 'kahju lask kestus'], eluimu: ['Eluimu', 'kahju lask hind'], needmine: ['Needmise', 'kahju ala kestus'], esivanemad: ['Esivanemate ringi', 'kahju lask kestus'], surnutetark: ['Surnute targa'], hingehind: ['Hinge hinna'] } }
  }
};
/* kaitseesemed ja ehted võivad kanda iga klassi oskusi, relvad ainult oma klassi omi */
const OSKL = { sulane: 'koot vikat oda kirves nui mook kilp', kytt: 'vibu amb pyss nuga', noid: 'sau sirp raamat latern sarv' };
L.oskuseKlass = {}; L.oskuseGen = {};
for (const kl in L.OSKUSED) for (const h in L.OSKUSED[kl]) {
  const H = L.OSKUSED[kl][h];
  K('haru_' + h, { m: [['haru', 1, h]], l: OSKL[kl] + ' pea solg', w: 3, al: 8, r: 'haru', klass: kl });
  for (const o in H.o) {
    const [gen, muud] = H.o[o]; L.oskuseKlass[o] = kl; L.oskuseGen[o] = gen;
    K('osk_' + o, { m: [['osk', 1, o]], l: OSKL[kl] + ' pea kindad solg sormus', w: 1.1, r: 'osk', klass: kl });
    if (muud) for (const x of muud.split(' ')) K('om_' + o + '_' + x, { m: [['oskm', 1, o, x]], l: OSKL[kl] + ' pea ryy kindad saapad voo', w: x === 'lask' ? .35 : .7, al: x === 'lask' ? 12 : 3, r: 'oskm', klass: kl });
  }
}

/* ---------- Haruldaste („Vägev") nimed: esimene pool on omastav, teine sobib liigiga ---------- */
/* Paarid [eesti, inglise]: vägeva eseme nimi on salvestuses kirjas sõnadena, seega peab ta keelt vahetades ümber tulema (L.nimeKeel). Tõlketööriist neid tabeleid ei puutu. */
const N1 = /* mõlemas keeles */ [['Näljatalve', 'Hunger-winter'], ['Hallaöö', 'Frost-night'], ['Kolmanda kuke', 'Third cock’s'], ['Vana võla', 'Old debt’s'], ['Viimase vihu', 'Last sheaf’s'], ['Musta vee', 'Black water’s'], ['Tuhkapäeva', 'Ash Wednesday'], ['Hingedekuu', 'Soul-month'], ['Soosilla', 'Marsh-bridge'], ['Tormikella', 'Storm bell’s'], ['Kadunud karja', 'Lost herd’s'], ['Varesepere', 'Crows’'], ['Pimeda toa', 'Dark room’s'], ['Külma ahju', 'Cold oven’s'], ['Lese', 'Widow’s'], ['Orvu', 'Orphan’s'], ['Võõra leiva', 'Strange bread’s'], ['Põlenud rehe', 'Burnt barn’s'], ['Kõrtsi', 'Tavern'], ['Rändaja', 'Wanderer’s'], ['Sandi', 'Vagrant’s'], ['Kerjuse', 'Beggar’s'], ['Tühja kirstu', 'Empty coffin’s'], ['Vaikse laupäeva', 'Holy Saturday'], ['Mardiöö', 'Martinmas'], ['Kadripäeva', 'St Catherine’s'], ['Jõuluöö', 'Christmas-night'], ['Küünlapäeva', 'Candlemas'], ['Suure lume', 'Great snow’s'], ['Põuasuve', 'Drought-summer'], ['Risttee', 'Crossroads'], ['Surnuaia', 'Graveyard'], ['Kirikuvare', 'Church-ruin'], ['Paadisilla', 'Jetty’s'], ['Hülgekalda', 'Seal-shore'], ['Kivirahnu', 'Boulder’s'], ['Maaaluse', 'Underearth'], ['Kuivanud kaevu', 'Dry well’s'], ['Hundikuu', 'Wolf-moon'], ['Murtud aeru', 'Broken oar’s'], ['Viimase vankri', 'Last cart’s'], ['Lahtise ukse', 'Open door’s'], ['Suletud luugi', 'Shut hatch’s'], ['Ringmängu', 'Ring-dance'], ['Lubatud pruudi', 'Promised bride’s'], ['Vaikinud kella', 'Silent bell’s'], ['Unustatud raja', 'Forgotten path’s'], ['Kolme venna', 'Three brothers’'], ['Halli hommiku', 'Grey morning’s'], ['Kivise põllu', 'Stony field’s'], ['Pika tee', 'Long road’s'], ['Võlgniku', 'Debtor’s'], ['Metskitse', 'Roe deer’s'], ['Valge hobuse', 'White horse’s'], ['Viinaköögi', 'Still-house'], ['Kohtupäeva', 'Judgement-day'], ['Mõisaaida', 'Manor-barn'], ['Rukkiahju', 'Rye-oven'], ['Leinakase', 'Weeping birch’s'], ['Sügistormi', 'Autumn storm’s']];
const N2 = /* mõlemas keeles */ {
  loh: [['hammas', 'tooth'], ['lõige', 'cut'], ['hoop', 'blow'], ['kohus', 'judgement'], ['palk', 'wage'], ['vastus', 'answer'], ['vanne', 'oath'], ['viha', 'wrath'], ['küüs', 'claw'], ['nuhtlus', 'scourge'], ['võlg', 'debt'], ['tänu', 'thanks']],            // koot, vikat, kirves, mõõk, nuga, sirp
  kaug: [['pilk', 'glance'], ['vile', 'whistle'], ['nõel', 'needle'], ['sõnum', 'message'], ['hüüd', 'call'], ['nokk', 'beak'], ['tervitus', 'greeting'], ['lend', 'flight'], ['vastus', 'answer'], ['okas', 'thorn']],
  sau: [['sõrm', 'finger'], ['sõna', 'word'], ['juur', 'root'], ['haru', 'branch'], ['tugi', 'prop'], ['needus', 'curse'], ['hääl', 'voice'], ['vits', 'rod'], ['manitsus', 'warning']],
  kilp: [['uks', 'door'], ['müür', 'rampart'], ['luuk', 'hatch'], ['värav', 'gate'], ['sein', 'wall'], ['laud', 'board'], ['kants', 'stronghold']],
  raamat: [['kiri', 'writing'], ['salm', 'verse'], ['palve', 'prayer'], ['lehekülg', 'page'], ['pihtimus', 'confession'], ['nimekiri', 'list'], ['saladus', 'secret']],
  latern: [['tuli', 'fire'], ['säde', 'spark'], ['silm', 'eye'], ['valgus', 'light'], ['küünal', 'candle'], ['vaht', 'watchman']],
  sarv: [['hüüd', 'call'], ['kaja', 'echo'], ['kutse', 'summons'], ['hääl', 'voice'], ['tuututus', 'toot'], ['karje', 'cry'], ['hingus', 'breath']],
  pea: [['vari', 'shadow'], ['mõte', 'thought'], ['uni', 'dream'], ['mure', 'worry'], ['kroon', 'crown'], ['katus', 'roof'], ['tarkus', 'wisdom']],
  ryy: [['nahk', 'skin'], ['kest', 'shell'], ['koorem', 'burden'], ['soojus', 'warmth'], ['loor', 'veil'], ['süli', 'embrace'], ['kaitse', 'shelter'], ['saatus', 'fate']],
  kindad: [['küüned', 'claws'], ['sõrmed', 'fingers'], ['pihud', 'palms'], ['käed', 'hands'], ['haarded', 'grips'], ['silitused', 'caresses']],
  saapad: [['sammud', 'steps'], ['jäljed', 'footprints'], ['kannad', 'heels'], ['teed', 'roads'], ['tantsud', 'dances'], ['tallad', 'soles']],
  voo: [['side', 'bond'], ['köis', 'rope'], ['ring', 'circle'], ['sõlm', 'knot'], ['pael', 'ribbon'], ['lubadus', 'promise'], ['piir', 'border']],
  solg: [['silm', 'eye'], ['täht', 'star'], ['pisar', 'tear'], ['mälestus', 'memory'], ['süda', 'heart'], ['kilp', 'shield'], ['õnn', 'luck']],
  sormus: [['silm', 'eye'], ['lubadus', 'promise'], ['vanne', 'oath'], ['ring', 'ring'], ['säde', 'spark'], ['saladus', 'secret'], ['truudus', 'loyalty'], ['võlg', 'debt']]
};
/* ---------- Sinise leiu nimi: kelle oma see oli või mis sellega juhtus ----------
   Võti on kirja (omaduse) id; '~klass' on oskuste kirjadele ja '~muu' kõigele, mida siin ei ole. Eesti lisand ei käändu, seega sobib nii ainsusele kui mitmusele; kõige rohkem 21 tähemärki, muidu ei mahu silt telefoni.
   Omadused on kaardil sees ja nimi neid ei loetle. */
const NALI = /* mõlemas keeles */ {
  terav: [['Habemeajaja', 'Barber’s'], ['Ihuja pojapoja', 'Whetstone boy’s'], ['Vorstivarga', 'Sausage thief’s']],
  vihane: [['Ämma', 'Mother-in-law’s'], ['Äratatud karu', 'Woken bear’s'], ['Kitsa kinga', 'Tight shoe’s']],
  kuri: [['Naabri kuke', 'Neighbour’s rooster’s'], ['Kurja koka', 'Cross cook’s'], ['Tigeda hane', 'Angry goose’s']],
  sakiline: [['Hambutu sepa', 'Toothless smith’s'], ['Vana sae', 'Old saw’s'], ['Kivile löödud', 'Stone-struck']],
  tuline: [['Ahju unustatud', 'Left-in-the-oven'], ['Kuuma pudru', 'Hot porridge'], ['Saunalava', 'Sauna-bench']],
  hallane: [['Lahtise akna', 'Open window’s'], ['Jäise kempsu', 'Icy outhouse'], ['Külmunud saba', 'Frozen-tail']],
  pikse: [['Kõrvetatud katuse', 'Scorched roof’s'], ['Püstise juukse', 'Hair-on-end'], ['Äikest kartva', 'Thunder-shy']],
  myrgine: [['Kahtlase seene', 'Dubious mushroom’s'], ['Hapuks läinud', 'Gone-sour'], ['Vana räime', 'Old herring’s']],
  hingede: [['Vanaema kummituse', 'Granny’s ghost’s'], ['Tühja maja', 'Empty house'], ['Öise ohkaja', 'Night-sigher’s']],
  raudkasi: [['Raske käe', 'Heavy-handed'], ['Hobuserautaja', 'Horseshoer’s'], ['Naelaneelaja', 'Nail-swallower’s']],
  rehetuli: [['Kõrbenud kulmu', 'Singed eyebrow'], ['Rehepapi', 'Barn keeper’s'], ['Suitsusilmse', 'Smoke-eyed']],
  talvesyda: [['Külmade jalgade', 'Cold-feet'], ['Lumme eksinud', 'Lost-in-snow'], ['Jääpurika', 'Icicle']],
  kouehaal: [['Norskava vanaisa', 'Snoring grandpa’s'], ['Kõva häälega', 'Loud-voiced'], ['Trummilööja', 'Drummer’s']],
  ussikeel: [['Keelepeksja', 'Gossip’s'], ['Kaevu solvaja', 'Well-insulter’s'], ['Ussi hammustaja', 'Snake-biter’s']],
  surnutesona: [['Matuselise', 'Funeral guest’s'], ['Haudadel laulja', 'Grave-singer’s'], ['Surnuaiavahi', 'Sexton’s']],
  nobe: [['Näpuka', 'Light-fingered'], ['Võlgniku', 'Runaway debtor’s'], ['Pudrule ruttava', 'Late-for-porridge']],
  sosistav: [['Seinaga rääkija', 'Wall-talker’s'], ['Omaette pomiseja', 'Mumbler’s'], ['Kuulujutu', 'Rumour’s']],
  kullisilm: [['Uudishimuliku naabri', 'Nosy neighbour’s'], ['Võtmeauku piiluja', 'Keyhole peeper’s'], ['Nõela leidnud', 'Needle-finder’s']],
  halastamatu: [['Maksukoguja', 'Tax collector’s'], ['Kubja', 'Overseer’s'], ['Leeriõpetaja', 'Catechist’s']],
  kerge: [['Kõrtsist põgeneja', 'Tavern dodger’s'], ['Tuulest viidud', 'Wind-blown'], ['Jänest taga ajava', 'Hare-chaser’s']],
  karsitu: [['Ootamatu külalise', 'Early guest’s'], ['Seitsme lapse isa', 'Father-of-seven’s'], ['Paigal püsimatu', 'Fidgety']],
  karu: [['Karuga maadleja', 'Bear wrestler’s'], ['Kivitõstja', 'Stone lifter’s'], ['Vankri kergitaja', 'Cart-heaver’s']],
  ilvese: [['Õunavarga', 'Apple thief’s'], ['Aia taha jääja', 'Fence-hopper’s'], ['Sääsepüüdja', 'Mosquito-catcher’s']],
  targa: [['Kõike teadja', 'Know-it-all’s'], ['Kolm raamatut lugenu', 'Three-book scholar’s'], ['Köstri', 'Parish clerk’s']],
  harja: [['Kolme venna', 'Three brothers’'], ['Pudrupoti', 'Porridge pot'], ['Uksest mitte mahtuja', 'Too-wide-for-doors']],
  peremehe: [['Peremehe hoitud', 'Master’s treasured'], ['Kihnus kiidetud', 'Kihnu-praised'], ['Pühapäevane', 'Sunday-best']],
  sulase: [['Söömata sulase', 'Unfed farmhand’s'], ['Palgata jäetu', 'Unpaid farmhand’s'], ['Heinakuu', 'Haymaking']],
  kyti: [['Põdrast mööda lasknu', 'Moose-missing'], ['Salaküti', 'Poacher’s'], ['Valetava küti', 'Fibbing hunter’s']],
  noia: [['Nõia õpipoisi', 'Witch’s apprentice’s'], ['Soolapuhuja', 'Salt-blower’s'], ['Loitsu unustaja', 'Spell-forgetter’s']],
  tugev: [['Kolm korda sööja', 'Thrice-fed'], ['Leivakannika', 'Bread-heel'], ['Raudse tervise', 'Iron-health']],
  karusyda: [['Karu tädipoja', 'Bear’s cousin’s'], ['Talveunest tõusnu', 'Winter-sleeper’s'], ['Suure südame', 'Big-hearted']],
  loitsitud: [['Kogemata loitsitud', 'Spelled-by-mistake'], ['Kuuvalgel leitud', 'Moonlight-found'], ['Kolm korda sülitatud', 'Thrice-spat-upon']],
  sonavagi: [['Pika jutu', 'Long story’s'], ['Viimase sõna', 'Last word’s'], ['Mõistatuse', 'Riddle']],
  kasemahl: [['Kasemahla joonu', 'Birch-sap drinker’s'], ['Haava lakkuja', 'Wound-licker’s'], ['Naabri kase', 'Neighbour’s birch']],
  allikavesi: [['Allikasse kukkunu', 'Fell-in-the-spring'], ['Janu unustanu', 'Never-thirsty'], ['Allika leidja', 'Spring finder’s']],
  kaanisuu: [['Kaanipüüdja', 'Leech catcher’s'], ['Külakupja', 'Village cupper’s'], ['Sääseema', 'Mother mosquito’s']],
  vereahne: [['Verivorsti', 'Blood sausage'], ['Talvekirbu', 'Winter flea’s'], ['Näljase kaani', 'Hungry leech’s']],
  lihunik: [['Külalihuniku', 'Village butcher’s'], ['Jõululaupäeva', 'Christmas Eve'], ['Supikondi', 'Soup-bone']],
  virvatuli: [['Soos eksinu', 'Bog wanderer’s'], ['Virvatule näpatud', 'Wisp-stolen'], ['Soosilla tagune', 'Beyond-the-bog']],
  hingetomme: [['Trepil hingeldaja', 'Stair-wheezer’s'], ['Viimase ohke', 'Last sigh’s'], ['Pillipuhuja', 'Piper’s']],
  paks: [['Paksu naha', 'Thick-skinned'], ['Üheksa kasuka', 'Nine-coat'], ['Talvekapsa', 'Winter cabbage']],
  kindel: [['Lukus aida', 'Locked barn'], ['Kahe vöörihma', 'Belt-and-braces'], ['Seitsme luku', 'Seven-lock']],
  pysiv: [['Kolm põlve kantud', 'Three-generation'], ['Igaveseks tehtud', 'Built-to-last'], ['Vanaisalt saadud', 'Grandpa’s old']],
  kivimyyr: [['Kirikumüüri', 'Church wall'], ['Ukse ees seisja', 'Doorstopper’s'], ['Kellegi saunaukse', 'Someone’s sauna door']],
  janesejalg: [['Argliku jänese', 'Timid hare’s'], ['Koera eest põgenenu', 'Dog-dodger’s'], ['Peret vältija', 'Chore-dodger’s']],
  tulevastu: [['Pritsimehe', 'Fire warden’s'], ['Märja teki', 'Wet blanket'], ['Pudrupõletaja', 'Porridge-burner’s']],
  pakasevastu: [['Villase vanaema', 'Woolly granny’s'], ['Ahjupealse', 'Stove-sleeper’s'], ['Karvase naabri', 'Hairy neighbour’s']],
  piksevastu: [['Laua all istuja', 'Under-the-table'], ['Kõuega leppinu', 'Thunder-friendly'], ['Pilve pahandaja', 'Cloud-scolder’s']],
  ussivastu: [['Ussisõnade õppija', 'Snake-word pupil’s'], ['Kõike söönu', 'Eat-anything'], ['Kapsasupi', 'Cabbage soup']],
  kaijavastu: [['Kodukäija hirmutaja', 'Ghost-scarer’s'], ['Pihlakase', 'Rowanwood'], ['Surnule võlgu jäänu', 'Dead man’s debtor’s']],
  kurjavastu: [['Kolme risti', 'Three-cross'], ['Lävepaku', 'Threshold'], ['Kurja silma', 'Evil-eye-proof']],
  okkaline: [['Siilipüüdja', 'Hedgehog catcher’s'], ['Kibuvitsa', 'Dog-rose'], ['Näppu torkava', 'Finger-pricking']],
  hoidja: [['Lapsehoidja', 'Nursemaid’s'], ['Munakandja', 'Egg-carrier’s'], ['Kanaema', 'Mother hen’s']],
  harakasilm: [['Harakapesa', 'Magpie nest'], ['Sahtlis sobraja', 'Drawer-rummager’s'], ['Läikivat armastava', 'Shiny-lover’s']],
  krationn: [['Pangata pankuri', 'Bankless banker’s'], ['Ahju tagant leitud', 'Found-behind-the-stove'], ['Ihnuri', 'Miser’s']],
  opetlik: [['Koolipoisi', 'Schoolboy’s'], ['Üle õla lugeja', 'Shoulder-reader’s'], ['Nurgas seisnu', 'Stood-in-the-corner']],
  kumav: [['Öösel sahvris käija', 'Midnight snacker’s'], ['Jaaniussi', 'Glow-worm’s'], ['Küünla neelanud', 'Candle-swallower’s']],
  kratikasi: [['Pikkade näppude', 'Long-fingered'], ['Krati õpipoisi', 'Kratt’s apprentice’s'], ['Kõike omaks pidava', 'All-mine']],
  kortsmik: [['Kõrtsmiku', 'Innkeeper’s'], ['Õllevaadi põhja', 'Barrel-bottom'], ['Viimase kruusi', 'Last mug’s']],
  lai: [['Laia žesti', 'Grand-gesture'], ['Kõiki kutsuja', 'Everyone-invited'], ['Laua hõivaja', 'Table-hogger’s']],
  teinenool: [['Kahtleja', 'Second-guesser’s'], ['Ühega mitte leppiva', 'One’s-not-enough'], ['Kaksikute', 'Twins’']],
  labiv: [['Kolme jänese', 'Three-hare'], ['Seina läbistaja', 'Wall-piercer’s'], ['Tuuletõmbe', 'Draughty']],
  kestev: [['Pika jutluse', 'Long sermon'], ['Vihmase suve', 'Rainy summer'], ['Lõpuks jääja', 'Last-to-leave']],
  koeravile: [['Koerakutsuja', 'Dog-whistler’s'], ['Hundi lellepoja', 'Wolf’s cousin’s'], ['Kuuletumata koera', 'Bad dog’s']],
  karjasehool: [['Karjapoisi', 'Herd boy’s'], ['Lambaid lugeja', 'Sheep counter’s'], ['Lehma sõbra', 'Cow’s best friend’s']],
  koolnutevastu: [['Hauakaevaja', 'Gravedigger’s'], ['Pealuu koputaja', 'Skull-knocker’s'], ['Uuesti matja', 'Second-burial']],
  kiskjatevastu: [['Hundi solvaja', 'Wolf-insulter’s'], ['Karjakoera', 'Sheepdog’s'], ['Hammustada saanu', 'Once-bitten']],
  kollidevastu: [['Voodialuse vahi', 'Under-bed guard’s'], ['Kolli kõdistaja', 'Bogey-tickler’s'], ['Pimedat kartva', 'Afraid-of-the-dark']],
  krattidevastu: [['Kratipetja', 'Kratt-cheater’s'], ['Vanaraua korjaja', 'Scrap dealer’s'], ['Kruvikeeraja', 'Bolt-loosener’s']],
  nimetutevastu: [['Nimepanija', 'Name-giver’s'], ['Ristimisvee', 'Christening'], ['Mis-ta-nimi-oligi', 'What’s-his-name’s']],
  unetutevastu: [['Hällilaulja', 'Lullaby singer’s'], ['Kella tagasi keeranu', 'Clock-turner’s'], ['Päevaunele jäänu', 'Afternoon napper’s']],
  isandatevastu: [['Mõisa vihkaja', 'Manor-hater’s'], ['Parunit narrinud', 'Baron-teaser’s'], ['Kummardamata', 'Never-bowed']],
  parimatevastu: [['Uhkuse murdja', 'Pride-breaker’s'], ['Kubjast kiusanud', 'Overseer-teaser’s'], ['Nina püsti ajaja', 'Nose-in-the-air']],
  kumisev: [['Kõrvus kumiseva', 'Ear-ringing'], ['Kellalööja', 'Bell-ringer’s'], ['Uksega pihta saanu', 'Door-in-the-face']],
  kammitsev: [['Paelte sõlmija', 'Shoelace-tier’s'], ['Porise tee', 'Muddy road'], ['Lahkuda ei lubanud', 'Won’t-let-you-go']],
  pakase: [['Posti külge külmunu', 'Tongue-on-the-pole'], ['Näärikuu', 'January'], ['Jääauku kukkunu', 'Fell-through-the-ice']],
  hooguv: [['Sütel kõndija', 'Ember-walker’s'], ['Kõrvetaja koka', 'Burnt-supper'], ['Triikraua', 'Flat-iron']],
  rebiv: [['Kassi küünte', 'Cat-claw'], ['Püksid lõhki teinud', 'Trouser-ripping'], ['Pahura kassi', 'Grumpy cat’s']],
  rastiku: [['Marjulise ehmataja', 'Berry-picker’s fright'], ['Rästikut paitanu', 'Adder-petter’s'], ['Mätta all elaja', 'Tussock-dweller’s']],
  raevukas: [['Purjus pulmalise', 'Drunk wedding guest’s'], ['Herilase', 'Wasp’s'], ['Rahu tahtva', 'Leave-me-alone']],
  kiuslik: [['Kiusliku kitse', 'Spiteful goat’s'], ['Kratti kiusanud', 'Kratt-teaser’s'], ['Väikevenna', 'Little brother’s']],
  kangekaelne: [['Kangekaelse eesli', 'Mule-headed'], ['Hiidlase', 'Hiiu-stubborn'], ['Alati õiguse saanu', 'Always-right']],
  tormakas: [['Pea ees jooksja', 'Headfirst'], ['Trepist kukkunu', 'Fell-downstairs'], ['Aeda tormanud pulli', 'Bull-in-the-garden']],
  naljane: [['Hommikusöögita', 'Breakfastless'], ['Peolt lahkuja', 'Snack-pocketer’s'], ['Tühja kõhu', 'Empty-belly']],
  ahne: [['Kahe suupoole', 'Two-mouthfuls'], ['Pillaja poja', 'Spendthrift son’s'], ['Viimase tüki võtja', 'Last-piece-taker’s']],
  '~sulane': [['Söögivahe', 'Between-meals'], ['Tugeva Tõnise', 'Strong Tõnis’s'], ['Laisa sulase', 'Lazy farmhand’s'], ['Kolmanda katse', 'Third-try'], ['Kartulikoorija', 'Potato peeler’s'], ['Heinaküüni', 'Hayloft'], ['Mõisast laenatud', 'Borrowed-from-the-manor']],
  '~kytt': [['Pardist mööda lasknu', 'Duck-missing'], ['Puu otsas istuja', 'Tree-sitter’s'], ['Vaikse astuja', 'Tiptoer’s'], ['Rebase petnud', 'Fox-fooler’s'], ['Metsavahi', 'Forester’s'], ['Jälje kaotanu', 'Lost-the-trail'], ['Kõrvalt vaataja', 'Onlooker’s']],
  '~noid': [['Kuu peale haukuja', 'Moon-barker’s'], ['Pööningult leitud', 'Attic-found'], ['Kolme kassi', 'Three-cat'], ['Ilma valesti arvaja', 'Bad forecaster’s'], ['Teelehe', 'Plantain-leaf'], ['Põhja kõrbenud paja', 'Burnt-cauldron'], ['Posija', 'Hedge-healer’s']],
  '~muu': [['Kellegi teise', 'Somebody else’s'], ['Naabrile lubatud', 'Promised-to-the-neighbour'], ['Laadalt ostetud', 'Fair-bought'], ['Heinast leitud', 'Haystack-found'], ['Võlgu võetud', 'Bought-on-credit']]
};
{ const k = R.keel === 'en' ? 1 : 0; L.NIMI1 = N1.map(q => q[k]); L.NIMI2 = {}; for (const r in N2) L.NIMI2[r] = N2[r].map(q => q[k]); L.NALI = {}; for (const r in NALI) L.NALI[r] = NALI[r].map(q => q[k]);
  /* salvestatud nimi ükskõik kummas keeles → sama nimi selles keeles, mida praegu mängitakse; null, kui see ei ole niisugune nimi */
  L.nimeKeel = (nimi, liik) => { if (typeof nimi !== 'string') return null; const V = N2[L.NIMERYHM[liik] || liik] || N2.loh; for (const p of N1) for (const s of p) if (nimi.startsWith(s + ' ')) { const o = nimi.slice(s.length + 1), q = V.find(z => z[0] === o || z[1] === o); if (q) return p[k] + ' ' + q[k]; } return null; }; }
L.NIMERYHM = { koot: 'loh', vikat: 'loh', oda: 'loh', kirves: 'loh', nui: 'loh', mook: 'loh', nuga: 'loh', sirp: 'loh', vibu: 'kaug', amb: 'kaug', pyss: 'kaug' };
/* Kes vägevat eset kandis. Peremärk oma talu esemel on tugevam. (Bosside tõelisi nimesid siin ei ole.) */
L.KANDJAD = ['Mart', 'Jaak', 'Hans', 'Toomas', 'Mihkel', 'Jüri', 'Peet', 'Andres', 'Villem', 'Kustas', 'Siim', 'Ado', 'Juhan', 'Kaarel', 'Matis', 'Laur', 'Hindrek', 'Tõnu', 'Leenu', 'Mall', 'Kadri', 'Anu', 'Epp', 'Triinu', 'Mai', 'Kai', 'Madli', 'Eeva', 'Ann', 'Krõõt', 'Tiiu', 'Leelo', 'Hedvig', 'Kersti', 'Mari', 'Elts'];

/* ---------- Peremärgid ----------
   mark: joonis; w kui tihti kukub; relv, ryy ja ehe: mõju selle rühma esemes (kordajad) */
L.margid = {
  tammiku: { n: 'Tammiku', mark: 'kolmhark üles', w: 10, relv: [['kahjup', .5]], ryy: [['kaitsep', .8]], ehe: [['joud', .7]] },
  rebase:  { n: 'Rebase', mark: 'konks', w: 10, relv: [['krit', .7]], ryy: [['vaist', .7]], ehe: [['osav', .7]] },
  allika:  { n: 'Allika', mark: 'kaks lainet', w: 9, relv: [['vagiL', .7]], ryy: [['vagi', .7]], ehe: [['vagiT', .7]] },
  sepa:    { n: 'Sepa', mark: 'vasar', w: 9, relv: [['raudK', .7]], ryy: [['kaitse', .8]], ehe: [['raudp', .7]] },
  karja:   { n: 'Karja', mark: 'kaldrist', w: 10, relv: [['vsLoom', .8]], ryy: [['elu', .7]], ehe: [['kaaslE', .8]] },
  hundi:   { n: 'Hundi', mark: 'siksak', w: 10, relv: [['kiirus', .6]], ryy: [['liik', .45]], ehe: [['eluI', .5]] },
  nurme:   { n: 'Nurme', mark: 'ruut ristiga', w: 7, relv: [['vsEliit', .8]], ryy: [['raha', .8]], ehe: [['leid', .7]] },
  kadaka:  { n: 'Kadaka', mark: 'reha', w: 9, relv: [['kritk', .7]], ryy: [['vkoik', .7]], ehe: [['kiirus', .5]] },
  mere:    { n: 'Mere', mark: 'ankur', w: 9, relv: [['kylmK', .7]], ryy: [['vkylm', .8]], ehe: [['kylmp', .7]] },
  veski:   { n: 'Veski', mark: 'kaldrist risttiibadega', w: 8, relv: [['uim', .7]], ryy: [['okas', .8]], ehe: [['visa', .7]] },
  kivi:    { n: 'Kivi', mark: 'kolmnurk', w: 9, relv: [['vsRaud', .8]], ryy: [['vahem', .7]], ehe: [['elup', .7]] },
  pihlaka: { n: 'Pihlaka', mark: 'ring täpiga', w: 8, relv: [['tuliK', .7]], ryy: [['vtuli', .8]], ehe: [['tulip', .7]] },
  toome:   { n: 'Toome', mark: 'kaks nurka paremale', w: 8, relv: [['vsBoss', .8]], ryy: [['taast', .7]], ehe: [['xp', .8]] },
  saare:   { n: 'Saare', mark: 'kaks püstkriipsu', w: 8, relv: [['pikneK', .7]], ryy: [['vpikne', .8]], ehe: [['piknep', .7]] },
  luige:   { n: 'Luige', mark: 'ess', w: 6, relv: [['loitsuk', .8]], ryy: [['eluT', .7]], ehe: [['tark', .7]] },
  koidu:   { n: 'Koidu', mark: 'poolring kiirtega', w: 5, relv: [['vsKoolnu', .8]], ryy: [['jook', .8]], ehe: [['valgus', .8], ['elu', .4]] },
  manni:   { n: 'Männi', mark: 'redel', w: 7, relv: [['myrkK', .7]], ryy: [['vmyrk', .8]], ehe: [['eluTap', .7]] },
  tuhja:   { n: 'Tühja', mark: 'tühi ruut', w: 3, relv: [['vsNimetu', 1]], ryy: [['vhing', .9]], ehe: [['omad', .8]] }
};
for (const id in L.margid) { const m = L.margid[id]; m.id = id; m.talu = m.n + ' talu'; m.pilt = 'väike kasetohust ketas, millesse on põletatud peremärk: ' + m.mark; }

/* ---------- Sidemed ----------
   liik: abielu (tasakaalus ja tugev), vaen (väga tugev, aga hinnaga), võlg (maksab hiljem), sõprus (jagab kaaslasega), sugulus.
   talud: millised märgid peavad ühes esemes olema (kordused loevad); m kordajad (negatiivne = hind); eri erivägi; miks: talude lugu, millest side selgub */
L.SIDELIIGID = { abielu: 'Abielu', vaen: 'Vaen', volg: 'Võlg', soprus: 'Sõprus', sugulus: 'Sugulus' };
L.sidemed = {
  kolmpaeva:    { n: 'Kolm päeva abielu', liik: 'abielu', talud: ['tammiku', 'rebase'], m: [['kahjup', .5], ['krit', .6], ['elup', .6]], miks: 'Rebase Leenu läks Tammikule mehele, noorimale vennale Hansule. Kolmandal päeval tuli nekrutivanker.' },
  pulmakindad:  { n: 'Pulmakindad', liik: 'abielu', talud: ['kadaka', 'mere'], m: [['vkylm', 1.2], ['elu', .8], ['kiirus', .6]], miks: 'Kadaka Mari kudus Mere Toomasele pulmakindad. Pärast tormi leiti need aeru küljest, sõrmed ümber puu.' },
  kaasavara:    { n: 'Ämber kaasavaraks', liik: 'abielu', talud: ['koidu', 'allika'], m: [['eluT', .9], ['vagiT', .8], ['jook', .8]], miks: 'Koidu peremees tõi naise Allikalt. Kaasavaraks anti ämber vett kaevust, mis ei kuivanud ka näljaajal.' },
  seppjanoid:   { n: 'Sepp ei karda tuld', liik: 'abielu', talud: ['sepa', 'pihlaka'], m: [['tulip', 1], ['vtuli', 1], ['kahjup', .4]], miks: 'Sepa noorem poeg võttis naise Pihlakalt, kui teised juba nõidadest rääkisid. Sepp ei karda tuld.' },
  ykskiri:      { n: 'Üks kiri', liik: 'abielu', talud: ['toome', 'luige'], m: [['taast', .8], ['loitsuk', .8], ['xp', .8]], miks: 'Toome poja ainus kiri tuli Luigele. Laulja lugeda ei osanud, aga laulis selle ette, nagu oleks osanud.' },
  mesipuu:      { n: 'Kinnastega mesilaste juures', liik: 'abielu', talud: ['manni', 'kadaka'], m: [['myrkp', .8], ['vmyrk', 1], ['eluTap', .9]], miks: 'Kadaka vanim tütar läks Männile mehele. Taru juures käis ta alati kinnastega, sest kindaid oli tal seitsme õe jagu.' },
  yhelehmaparast:{ n: 'Ühe lehma pärast', liik: 'vaen', talud: ['karja', 'hundi'], m: [['kahjup', 1.1], ['eluI', .9], ['elup', -1.6]], miks: 'Karja talu lehm kadus ja Hundi trepil oli verd. Rohkem tõendeid ei küsitud. Lehm tuli kahe päeva pärast ise koju.' },
  valekaal:     { n: 'Vale kaal', liik: 'vaen', talud: ['veski', 'nurme'], m: [['kritk', 1.6], ['raha', 1.4], ['kaitsep', -1.8]], miks: 'Mölder kaalus Nurme vilja kolm aastat enda kasuks. Nurme peremees oskas arvutada ja ootas kolm aastat, enne kui seda ütles.' },
  kolmristi:    { n: 'Kolm risti kaebekirjal', liik: 'vaen', talud: ['nurme', 'pihlaka'], m: [['tuliK', 1.7], ['tulip', 1], ['vtuli', -1.6]], miks: 'Kaebekirjal Pihlaka pere peale oli kolm risti. Kõik kolm tõmbas Nurme peremees, sest Pihlaka põld oli tema põllu kõrval.' },
  aedvahel:     { n: 'Aed läbi õue', liik: 'vaen', talud: ['kivi', 'saare'], m: [['kaitsep', 2], ['vahem', 1.1], ['liik', -.7]], miks: 'Saare kaksikud läksid tülli ja lasid Kivi vanamehel aia läbi õue laduda. Söömas käisid mõlemad ikka ühes köögis.' },
  hundijaht:    { n: 'Rebasel olid koerad', liik: 'vaen', talud: ['hundi', 'rebase'], m: [['liik', .8], ['vaist', 1.3], ['kiirus', .8], ['kaitsep', -1.5]], miks: 'Kui Hundi peremeest metsa aeti, olid koerad ees ja koerad olid Rebase omad.' },
  veevolg:      { n: 'Veevõlg', liik: 'volg', talud: ['nurme', 'allika'], m: [['vagi', .9]], eri: ['side_vesi', 100, 50], miks: 'Näljaajal viis Nurme talu Allika kaevust vett voorimehega. Maksmine jäi sügiseks ja sügist Nurmel enam ei olnud.' },
  jahuvolg:     { n: 'Jahuvõlg', liik: 'volg', talud: ['veski', 'tammiku'], m: [['joud', .7]], eri: ['side_jahu', 45, 15], miks: 'Tammiku vennad läksid nekrutiks ja jahu jäi maksmata. Mölder kirjutas võla nende nimede alla, sest nimed olid alles.' },
  ankruvolg:    { n: 'Võlgu võetud ankur', liik: 'volg', talud: ['sepa', 'mere'], m: [['kaitse', .8]], eri: ['side_ankur', 35, 5], miks: 'Mere mehed võtsid Sepalt ankru võlgu. Ankur tuli randa tagasi, mehed mitte, ja sepp ei võtnud seda vastu.' },
  reisiraha:    { n: 'Reisiraha', liik: 'volg', talud: ['kivi', 'toome'], m: [['liik', .7], ['taast', .8]], eri: ['side_reis', 2], miks: 'Kivi vanamees andis Toome poisile reisiraha. „Tagasi tood siis, kui tuled,“ ütles ta ja ladus edasi.' },
  nimevolg:     { n: 'Nimevõlg', liik: 'volg', talud: ['koidu', 'tuhja'], m: [['vhing', 1]], eri: ['side_nimi', 180, 40], miks: 'Tühja talu rahvas maeti Koidu mulda. Kelle kõrvale, seda enam ei teata, ja vabandust ei ole keegi palunud.' },
  yhespingis:   { n: 'Kirikus ühes pingis', liik: 'soprus', talud: ['hundi', 'pihlaka'], m: [['kahjup', .4], ['kaaslK', 1.4], ['hingp', .6]], miks: 'Üht peeti libahundiks, teist nõiaks. Kirikus istusid nad ühes pingis, sest teistesse pinkidesse neid ei lastud.' },
  laulkaldal:   { n: 'Laul kaldal', liik: 'soprus', talud: ['luige', 'mere'], m: [['eluT', 1.2], ['kaaslE', 1.4], ['vkylm', .6]], miks: 'Luige laulja laulis kaldal, kuni paadid koju tulid. Tormiööl laulis ta hommikuni.' },
  mesivesi:     { n: 'Mesi vee vastu', liik: 'soprus', talud: ['manni', 'allika'], m: [['jook', 1.4], ['eluTap', 1], ['kaaslE', .9]], miks: 'Männi viis Allikale mett ja sai vastu vett. Kumbki pool arvet ei pidanud.' },
  aedkarjale:   { n: 'Aed karjale', liik: 'soprus', talud: ['kivi', 'karja'], m: [['kaitse', 1.2], ['kaaslE', 1.5], ['elu', .6]], miks: 'Kivi ladus Karja loomadele aia. Kivid andis Karja põld, neid jagus.' },
  poidlakiri:   { n: 'Pöidla kiri', liik: 'soprus', talud: ['kadaka', 'rebase'], m: [['krit', .8], ['kiirus', .7], ['kaaslK', .8]], miks: 'Kadaka tütred õpetasid Rebase Leenut kuduma. Pöidla juures läks tal kiri alati sassi ja nii jäigi.' },
  kaksikud:     { n: 'Kaksikud', liik: 'sugulus', talud: ['saare', 'saare'], m: [['pikneK', .5]], eri: ['side_kaksik', 12], miks: 'Saare kaksikud olid nii ühte nägu, et ema tegi ühele söega täpi ninale. Pärast unustas ta, kummale.' },
  kolmvenda:    { n: 'Kolm venda', liik: 'sugulus', talud: ['tammiku', 'tammiku', 'tammiku'], m: [['joud', 1.4], ['kahjup', .8], ['visa', 1]], miks: 'Tammiku kolm venda võeti nekrutiks ühel hommikul: Mart, Jaak ja Hans. Ema pani kõigile ühesuguse leiva kaasa.' },
  kolmpaadis:   { n: 'Kolm meest ühes paadis', liik: 'sugulus', talud: ['mere', 'mere', 'mere'], m: [['kylmp', 1.4], ['vkylm', 1.4], ['jaat', 1]], miks: 'Mere isa ja kaks poega läksid ühe paadiga, sest kolmest paadist oli terve ainult üks.' },
  seitseode:    { n: 'Seitse õde', liik: 'sugulus', talud: ['kadaka', 'kadaka', 'kadaka'], m: [['vkoik', 1.6], ['omad', 1], ['kiirus', .8]], miks: 'Kadaka peres oli seitse tütart ja neliteist kinnast. Üle ei jäänud kunagi ühtegi.' },
  vanaisavasar: { n: 'Vanaisa vasar', liik: 'sugulus', talud: ['sepa', 'koidu'], m: [['raudp', 1], ['kaitse', 1], ['vahem', .6]], miks: 'Sepp Laasi vanaisa oli Sepa talust. Laas elab Koidus, aga vasar tuli kaasa ja kõlab siiani teisiti kui teised.' },
  kumbneist:    { n: 'Kumb neist', liik: 'abielu', talud: ['tammiku', 'rebase', 'toome'], m: [['kahjup', .8], ['krit', 1], ['taast', 1], ['elup', .8]], miks: 'Toome poeg ja Tammiku Hans läksid ühe vankriga. Kirjas seisis, et üks neist on surnud. Kumb, seda Rebase Leenu ei saanud teada: tint oli laiali.' },
  kolmruutu:    { n: '———', liik: 'sugulus', talud: ['tuhja', 'tuhja', 'tuhja'], m: [['oskK', 1], ['vsNimetu', 1.5], ['omad', 1.4]], miks: 'Kolm tühja ruutu kõrvuti. Keegi lõikas need aidaukse sisse ega öelnud, miks. Tühja talu lugu ongi see, et lugu ei ole.' }
};
for (const id in L.sidemed) L.sidemed[id].id = id;

/* ---------- Needused ----------
   hea: tugev külg, hind: päris puudus (kordajad; oskus: juhuslik oskus). Elli käe all kaob hind ja kaob ka pool tugevusest. */
L.needused = {
  pime:     { n: 'Pimeduse needus', o: 'pime', hea: [['kahjup', 1.5]], hind: [['valgus', -2]], tekst: 'Valgus väsib selle juures ära.' },
  nalg:     { n: 'Nälja needus', o: 'näljane', hea: [['eluTap', 2.2], ['kiirus', .8]], hind: [['jook', -2]], tekst: 'Ta sööb enne sind.' },
  klaas:    { n: 'Klaasi needus', o: 'habras', hea: [['kritk', 2], ['krit', 1]], hind: [['elup', -2.2]], tekst: 'Kõik, mis on terav, on ka habras.' },
  raskus:   { n: 'Koorma needus', o: 'raske', hea: [['kaitsep', 2.4], ['elup', 1.2]], hind: [['liik', -.9]], tekst: 'Kannad kedagi, keda sa ei näe.' },
  kiire:    { n: 'Kiirustaja needus', o: 'kiire', hea: [['kiirus', 1.7], ['liik', .5]], hind: [['vahem', -2.2]], tekst: 'Kes kiirustab, see ei kata ennast.' },
  janu:     { n: 'Janu needus', o: 'janune', hea: [['eluI', 1.9], ['kahjup', .5]], hind: [['eluT', -.9]], tekst: 'Kui sina ei löö, joob ta sinust.' },
  vaikus:   { n: 'Vaikuse needus', o: 'vaikne', hea: [['taast', 1.8], ['kahjup', .7]], hind: [['vagiT', -.9]], tekst: 'Vägi läheb välja ega tule tagasi.' },
  ahnus:    { n: 'Ahnuse needus', o: 'ahne', hea: [['leid', 2.2], ['raha', 2]], hind: [['kahjup', -.35], ['vahem', -1]], tekst: 'Käed on kogu aeg täis. Löömiseks jääb vähe.' },
  uni:      { n: 'Une needus', o: 'unine', hea: [['elup', 2], ['vahem', 1.4]], hind: [['kiirus', -.9], ['loitsuk', -.9]], tekst: 'Ta on väsinud. Nüüd oled sina ka.' },
  kadedus:  { n: 'Kadeduse needus', o: 'kade', hea: [['kahjup', 1.2], ['krit', .8]], hind: [['kaaslK', -1.6], ['kaaslE', -1.4]], tekst: 'Ta ei salli kedagi sinu kõrval.' },
  korbemine:{ n: 'Kõrbemise needus', o: 'kõrbenud', hea: [['tuliK', 1.8], ['tulip', 1]], hind: [['vtuli', -1.6]], tekst: 'Mis põleb, see põleb ka käes.' },
  hall:     { n: 'Halla needus', o: 'külmunud', hea: [['kylmK', 1.8], ['kylmp', 1]], hind: [['vkylm', -1.6]], tekst: 'Sõrmed jäävad kinni. Lahti võttes jääb midagi alles.' },
  ussipiim: { n: 'Ussipiima needus', o: 'mürgitatud', hea: [['myrkK', 1.8], ['myrkp', 1]], hind: [['vmyrk', -1.6]], tekst: 'Magus lõhn ei kao pestes.' },
  kaibja:   { n: 'Nõudja needus', o: 'nõudev', hea: [['oskK', 1], ['vagi', 1]], hind: [], eri: ['needus_kaibaja', 45], tekst: 'Keegi käib su järel ja küsib oma asja tagasi.' },
  yksiopetus: { n: 'Ühe õpetuse needus', o: 'kangekaelne', hea: [['osk', 1.6, '?']], hind: [['kahjup', -.3]], tekst: 'Üht asja oskab ta väga hästi. Muust ei taha kuuldagi.' },
  isandaviha: { n: 'Isandaviha needus', o: 'vihkav', hea: [['vsBoss', 2.6], ['vsEliit', 1.8]], hind: [['kahjup', -.4]], tekst: 'Väikestega ta ei tegele.' },
  tyhikaivus: { n: 'Kaotaja needus', o: 'kaotav', hea: [['omad', 2.6]], hind: [['xp', -3], ['raha', -1.4]], tekst: 'Mis sa saad, seda sa kaotad. Mitte kõike.' }
};
for (const id in L.needused) L.needused[id].id = id;

/* ---------- Tooraine ja muud asjad, mis võivad maha kukkuda ---------- */
L.tooraine = {
  raud:   { n: 'Raud', os: 'rauda', kirjeldus: 'Sulatatud harilikest ja kirjatud esemetest. Laas saab sellest teha kõike, mis ei pea midagi mäletama.', pilt: 'väike must rauakang, sepahaamri jäljed' },
  kiri:   { n: 'Kirilõng', os: 'kirilõnga', kirjeldus: 'Kirjatud ja vägevatest esemetest lahti harutatud muster.', pilt: 'punasest ja sinisest lõngast viht' },
  hing:   { n: 'Hingeraud', os: 'hingerauda', kirjeldus: 'Jääb järele, kui sulatada ese, millel oli nimi. Soe ka talvel.', pilt: 'kahvatult helendav metallitilk peopesasuurusel kivil' },
  taevas: { n: 'Taevaraud', os: 'taevarauda', kirjeldus: 'Külm must kild, mille praod hõõguvad. Mäletab kõike, mis talle öeldakse.', pilt: 'must sakiline metallikild hõõguvpunaste pragudega' }
};
L.muudikoonid = [
  { id: 'jook_elu', nimi: 'Elujook', liik: 'jook', suurus: [1, 1], kirjeldus: 'väike puukorgiga klaaspudel tumepunase jõhvikajoogiga' },
  { id: 'jook_vagi', nimi: 'Väejook', liik: 'jook', suurus: [1, 1], kirjeldus: 'väike puukorgiga klaaspudel sinaka mustikajoogiga' },
  { id: 'taaler', nimi: 'Taalrid', liik: 'raha', suurus: [1, 1], kirjeldus: 'viis kulunud hõbetaalrit hunnikus' },
  { id: 'kott', nimi: 'Põrsas kotis', liik: 'pood', suurus: [2, 2], kirjeldus: 'nööriga kinni seotud takune kott, mille sees on midagi nurgelist' }
];

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

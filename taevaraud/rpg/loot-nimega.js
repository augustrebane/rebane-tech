'use strict';
/* Taevaraud: loodi andmed – 64 nimega eset, Seitse, kaheksa pärandit ja taevaväed.
   Väljad: n nimi, b baas (loot-andmed.js), al vähim tase, m omadused [[mod, kordaja]] (kordaja 1 = tavaline kiri sellel tasemel; { f: [mod…] } = kindel arv),
   p eriväe arvud kolme mälestuse kaupa (eriväe kood on failis loot-eri.js sama id-ga), teod: millega avaneb 2. ja 3. osa,
   osad: mida 2. ja 3. osa juurde annab (lisaks eriväe kasvule), kust: bossid, lisakohad (nimega koletis) ja liigid, kes seda sagedamini pillavad,
   omanik: üks lause sellest, kelle oma see oli (kolmeosaline lugu tuleb failist lugu-*.js, R.lugu.esemed), pilt: kunstnikule. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {};
const E = L.nimega = {};
const N = (id, v) => { v.id = id; E[id] = v; };

/* ================= Koodid ================= */
N('viimanerehi', { n: 'Viimane rehi', b: 'koot3', al: 14, m: [['kahjup', 1], ['ala', .8], ['joud', 1]], p: [[5, 15], [6, 25], [7, 40]],
  teod: [{ k: 'loits', osk: ['rehering'], n: 60 }, { k: 'kiire', n: 12, s: 10 }], osad: [[['visa', 1]], [['oskm', 1, 'rehering', 'kahju']]], kust: ['suurtamm', 'veski', 'kondine'],
  omanik: 'Rehepapp peksis vilja omaenda surmaööl. Hommikuks oli vili puhas.', pilt: 'tahmane viljakoot, mille varva pragudest kumab rehetuli, varre ümber põletatud õled' });
N('naljakoot', { n: 'Näljakoot', b: 'koot1', al: 3, m: [['eluTap', 1], ['kahjup', .9], { f: ['jook', -50] }], p: [[80], [105], [130]],
  teod: [{ k: 'joogita', n: 60 }, { k: 'bossmadal', n: 1 }], osad: [[['eluTap', .7]], [['kiirus', .6]]], kust: ['kelder', 'labidamees', 'kondine'],
  omanik: '1696. aasta näljas peksti sellega tühje õlgi, et naabrid kuuleksid.', pilt: 'kõhn hambajälgedega viljakoot, varb näritud peenikeseks, rihma asemel nöör' });
N('varavakang', { n: 'Väravakang', b: 'koot4', al: 22, m: [['kahjup', 1.25], ['uim', 1], ['visa', 1]], p: [[3, 130, 3.2], [2.6, 165, 3.6], [2.2, 210, 4]],
  teod: [{ k: 'ala', ala: ['krypt', 'krypt2'], n: 60 }, { k: 'puutumatu', n: 25 }], osad: [[['kaitsep', .8]], [['vahem', .8]]], kust: ['saht', 'tuhaparun', 'rauauss'],
  omanik: 'Mees hoidis sellega kirikuust kinni kolm ööd. Neljandal ei olnud enam kedagi, kelle eest hoida.', pilt: 'jäme raudvitstega tammest väravakang, keskel käte kulutatud lohud, otsas kett ja nupp' });
/* ================= Vikatid ================= */
N('kuuniitja', { n: 'Kuu niitja', b: 'vikat1', al: 6, m: [['kahjup', .9], ['kiirus', .8], ['valgus', 1]], p: [[3, 50], [3, 80], [3, 120]],
  teod: [{ k: 'tapa', t: ['kubjas'], n: 25 }, { k: 'kiire', n: 15, s: 8 }], osad: [[['veri', 1]], [['eluL', .8]]], kust: ['kelder', 'tuhaparun', 'kubjas'],
  omanik: 'Niitis öösiti, sest päevad kuulusid mõisale.', pilt: 'vikat, mille tera on õhuke kahvatult helendav kuusirp, vars kuuvalgusest hall' });
N('naabrivikat', { n: 'Naabri vikat', b: 'vikat2', al: 9, m: [['kahjup', 1.2], ['kaaslK', 1], ['joud', .8]], p: [[25, 10, 3], [33, 11, 4], [42, 12, 5]],
  teod: [{ k: 'kulu', n: 800 }, { k: 'tapa', eliit: 1, n: 12 }], osad: [[['eluTap', 1]], [['kaaslE', 1]]], kust: ['veski', 'labidamees', 'kodukaija'],
  omanik: 'Laenatud heinaajaks. Heinaaeg on ammu läbi.', pilt: 'kulunud vikat, varrele on lõigatud kaks erinevat peremärki, üks teise peale' });
/* ================= Kirved ================= */
N('esimenekirves', { n: 'Esimene kirves', b: 'kirves2', al: 16, m: [['kahjup', 1.2], ['krit', 1], ['vsOlend', 1]], p: [[2, 90, 2], [2.5, 130, 2.3], [3, 180, 2.6]],
  teod: [{ k: 'krit', n: 150 }, { k: 'boss', id: 'suurtamm', n: 1 }], osad: [[['joud', 1]], [['kritk', 1]]], kust: ['suurtamm', 'kannukoll'],
  omanik: 'Esimene löök pühasse tamme tehti sellega. Teist ei tahtnud keegi teha.', pilt: 'vana kirves, mille varrest ajab välja rohelist võsu ja teral on tardunud vaik' });
N('joululihunik', { n: 'Jõululihunik', b: 'kirves1', al: 4, m: [['kahjup', 1], ['vsLoom', 1], ['eluTap', 1]], p: [[160, 0], [210, 3], [270, 5]],
  teod: [{ k: 'tapa', liik: 'loom', n: 80 }, { k: 'tapa', t: ['mesikapp'], n: 8 }], osad: [[['visa', 1]], [['kritk', 1]]], kust: ['kelder', 'viinakook', 'mesikapp'],
  omanik: 'Küla lihunik, kellel jäid jõulud vahele. Siga elas temast kauem.', pilt: 'lai lihunikukirves, käepide seotud punase jõulupaelaga, teral kuivanud rasv' });
/* ================= Mõõgad ================= */
N('nekrutimook', { n: 'Nekruti mõõk', b: 'mook2', al: 10, m: [['kahjup', .8], ['visa', 1], ['eluL', .8]], p: [[7, 5], [9, 6], [11, 7]], pesi: 1,
  teod: [{ k: 'tapa', t: ['laskur'], n: 25 }, { k: 'mark', id: 'rebase', n: 1 }], osad: [[['kiirus', .7]], [['vahem', .9]]], kust: ['tuhaparun', 'labidamees', 'laskur'],
  omanik: 'Tammiku vanem vend tuli koju ilma nimeta. Mõõk oli kaasas.', pilt: 'sirge sõdurimõõk, käepidemel tühi nimesilt, teral kolm sälku' });
N('auvolg', { n: 'Aschenfeldti auvõlg', b: 'mook3', al: 24, m: [['kahjup', 1], ['vaist', 1], ['blokk', .8]], p: [[80], [120], [175]],
  teod: [{ k: 'poige', n: 100 }, { k: 'boss', id: 'tuhaparun', n: 1 }], osad: [[['kritk', 1]], [['pikneK', 1]]], kust: ['tuhaparun', 'peegelneid'],
  omanik: 'Paruni duellimõõk. Kõik võidud on ostetud, üks on maksmata.', pilt: 'peenike kuldkaitsega duellimõõk, vapil tuhkpuu, teral jookseb õhuke välk' });
/* ================= Kilbid ================= */
N('kirikulaud', { n: 'Kirikuukse laud', b: 'kilp1', al: 5, m: [['blokk', 1], ['elu', 1], ['vhing', 1]], p: [[4, 130, 8], [4, 180, 10], [3, 240, 12]],
  teod: [{ k: 'torje', n: 120 }, { k: 'loe', n: 12 }], osad: [[['kaitse', 1]], [['vkoik', .9]]], kust: ['kelder', 'labidamees', 'sulevaht'],
  omanik: 'Tükk kirikuuksest. Küünejäljed on seestpoolt.', pilt: 'vana kirikuukse tahvlist kilp, sepahinged küljes, sees sügavad küünekriimud' });
N('pajakaas', { n: 'Suure paja kaas', b: 'kilp2', al: 7, m: [['kaitse', 1], ['jook', 1], ['eluT', .8]], p: [[3.5, 1.5, 120], [4, 2, 180], [5, 2.5, 260]],
  teod: [{ k: 'jook', n: 25 }, { k: 'tapa', t: ['raudkratt'], n: 20 }], osad: [[['elu', 1]], [['uim', 1]]], kust: ['veski', 'viinakook', 'raudkratt'],
  omanik: 'Kaas on terve. Pada, mille peal see käis, oli küla viimane.', pilt: 'suur must malmist pajakaas sangaga, serv tahmane, keskel mõlk' });
N('paadipohi', { n: 'Kolmanda paadi põhi', b: 'kilp2', al: 9, m: [['kaitse', 1], ['vkylm', 1.2], ['elu', .8]], p: [[20, 1.2], [28, 1.5], [38, 1.8]], pesi: 1,
  teod: [{ k: 'pihta', liik: 'kylm', n: 40 }, { k: 'mark', id: 'mere', n: 1 }], osad: [[['blokk', .8]], [['kylmp', 1]]], kust: ['laev', 'ussikuningas', 'uppunu'],
  omanik: 'Selle peal lebas Mere talu kolmas mees. Ta ei uppunud, ta jäi ootama.', pilt: 'tõrvatud paadipõhja laudadest kilp, serval jää ja adru, naelapead rohekad' });
/* ================= Vibud ================= */
N('hundiema', { n: 'Hundi ema', b: 'vibu1', al: 4, m: [['kahjup', 1], ['kiirus', .8], ['osav', .8]], p: [[10], [25], [45]],
  teod: [{ k: 'loits', osk: ['kaksiknool'], n: 150 }, { k: 'tapa', t: ['libahunt'], n: 30 }], osad: [[['vsLoom', 1]], [['oskm', 1, 'kaksiknool', 'lask']]], kust: ['hundikoobas', 'suurtamm', 'libahunt'],
  omanik: 'Nöör on hundikõõlusest. Hunt oli emane ja pesa oli soe.', pilt: 'tume vibu, kaared mähitud halli hundikarvaga, nööri küljes hundihammas' });
N('leinavibu', { n: 'Leinavibu', b: 'vibu2', al: 6, m: [['kahjup', .9], ['hingK', 1], ['vsKoolnu', 1]], p: [[24, 1], [34, 1], [34, 2]],
  teod: [{ k: 'tapa', liik: 'koolnu', n: 100 }, { k: 'hyya', n: 1 }], osad: [[['kritk', 1]], [['vagiTap', 1]]], kust: ['labidamees', 'leinaja', 'kodukaija'],
  omanik: 'Sellest lasti üle iga haua üks nool, et hing teaks suunda.', pilt: 'must vibu, mille kaarel ripuvad mustad leinalindid, nöör hõbehall' });
N('tuulekasi', { n: 'Tuule käsi', b: 'vibu3', al: 15, m: [['kahjup', .9], ['krit', .9], ['osav', 1]], p: [[4, 45], [4.5, 50], [5, 58]],
  teod: [{ k: 'kaugel', m: 9, n: 60 }, { k: 'tapa', t: ['tuulispask'], n: 15 }], osad: [[['labi', 1]], [['liik', .4]]], kust: ['hundikoobas', 'suurtamm', 'tuulispask'],
  omanik: 'Kütt läks lagedale. Tagasi tuli ainult vibu.', pilt: 'pikk hele vibu nagu painutatud tuulemurd, otstes suled, puidul keerised' });
/* ================= Ammud ja püssid ================= */
N('kellameheamb', { n: 'Kellamehe amb', b: 'amb2', al: 10, m: [['kahjup', 1], ['vsKoolnu', .8], ['kritk', .8]], p: [[4, 1.5, 2.5, 60], [4, 1.8, 3, 80], [3, 2, 3.2, 100]],
  teod: [{ k: 'st', st: 'uim', n: 80 }, { k: 'ala', ala: ['uppunud'], n: 50 }], osad: [[['uim', 1]], [['ala', 1]]], kust: ['kabel', 'labidamees', 'uppunu'],
  omanik: 'Nooled valati kirikukella killust. Igaüks neist mäletab, kuidas kutsuda.', pilt: 'pronksist kaarega amb, kaare all ripub väike kirikukell, nooleots pronksist' });
N('kolmemehe', { n: 'Kolme mehe amb', b: 'amb3', al: 22, m: [['kahjup', 2.6], ['kritk', 1], { f: ['kiirus', -40] }, { f: ['labi', 50] }], p: [[15], [22], [32]],
  teod: [{ k: 'tapa', eliit: 1, n: 15 }, { k: 'tapa', boss: 1, n: 3 }], osad: [[['joud', 1]], [['krit', 1.2]]], kust: ['tuhaparun', 'saht'],
  omanik: 'Vinnastamiseks oli vaja kolme meest. Kaks surid ja kolmas õppis.', pilt: 'hiiglaslik kindluseamb kolme paari käepidemetega, neist kaks räbalaga kinni mähitud' });
N('viimanerootslane', { n: 'Viimane rootslane', b: 'pyss1', al: 8, m: [['kahjup', 1], ['vaist', .8], ['kritk', 1]], p: [[60], [95], [140]],
  teod: [{ k: 'poige', n: 120 }, { k: 'loe', n: 20 }], osad: [[['osav', 1]], [['liik', .4]]], kust: ['viinakook', 'laev', 'laskur', 'koerakoon'],
  omanik: 'Sõdur jäi maha ja õppis keele ära. Esimene sõna oli „leib".', pilt: 'kulunud sõdurimusket sinikollase räbala ja puust ristiga päral' });
N('hobenoobi', { n: 'Hõbenööbi püss', b: 'pyss2', al: 23, m: [['kahjup', .9], ['raha', 1], ['vsEliit', 1]], p: [[50, 1], [65, 1], [85, 1]],
  teod: [{ k: 'raha', n: 1500 }, { k: 'tapa', t: ['peegelneid'], n: 15 }], osad: [[['vsLoom', 1]], [['krit', 1]]], kust: ['tuhaparun', 'laev', 'laskur'],
  omanik: 'Kui kuulid said otsa, lasti kuuenööpe. Kuub on siiani lahti.', pilt: 'püss, mille pära on ääristatud hõbenööpidega, kaks nööpi puudu' });
/* ================= Nuga ================= */
N('rebasehammas', { n: 'Rebase hammas', b: 'nuga1', al: 5, m: [['osav', 1], ['krit', 1], ['taast', .8]], p: [[1, -35], [1, -30], [1, -25]], pesi: 1,
  teod: [{ k: 'loits', osk: ['hundirauad', 'vorguheide', 'torvapada', 'pyssirohi'], n: 80 }, { k: 'mark', id: 'tammiku', n: 1 }], osad: [[['kestus', .8]], [['krit', .8]]], kust: ['labidamees', 'kelder', 'marukoer'],
  omanik: 'Rebase Leenu pulmanuga. Lõikas leiba kolm päeva.', pilt: 'väike kõver nuga nagu rebasehammas, luust käepidemel punane pulmapael ja konksu kujuline märk' });
/* ================= Saud ================= */
N('pihlakakepp', { n: 'Pihlaka pere kepp', b: 'sau2', al: 8, m: [['pikneK', 1], ['piknep', .8], ['vagi', 1]], p: [[3], [4.5], [6.5]],
  teod: [{ k: 'loits', osk: ['piksenool'], n: 120 }, { k: 'ala', ala: ['hiis'], n: 50 }], osad: [[['tark', 1]], [['krit', 1]]], kust: ['suurtamm', 'kabel', 'tuulispask'],
  omanik: 'Viimane asi, mis süüdistatud perest alles jäi. Kohus unustas selle nurka.', pilt: 'pihlakane kepp punaste marjadega, kooresse lõigatud pereliikmete kriipsud, otsas väike välk' });
N('rehetuli', { n: 'Rehetuli', b: 'sau1', al: 4, m: [['tuliK', 1], ['tulip', 1], ['polet', 1]], p: [[3, 45], [3, 60], [4, 75]],
  teod: [{ k: 'st', st: 'polet', n: 150 }, { k: 'kiire', n: 15, s: 10 }], osad: [[['ala', 1]], [['loitsuk', .9]]], kust: ['kelder', 'vanapaike', 'virvatuli'],
  omanik: 'Sellest sädemest põles terve talu. Säde jäi ellu.', pilt: 'söestunud pirruhoidja kujuline sau, hargis põleb väike rahulik säde' });
N('raastaalune', { n: 'Räästaalune', b: 'sau1', al: 8, m: [['kylmK', 1], ['kylmp', 1], ['vagiT', .8]], p: [[2.5, 28], [3, 38], [3.5, 50]],
  teod: [{ k: 'st', st: 'jaat', n: 60 }, { k: 'puutumatu', n: 30 }], osad: [[['jaat', 1]], [['oskm', 1, 'jaanool', 'lask']]], kust: ['roosaar', 'ussikuningas', 'nakk'],
  omanik: 'Keegi ootas terve talve räästa all. Jääpurikatel on tema nägu.', pilt: 'kepp nagu räästa serv, küljes rida rippuvaid jääpurikaid' });
N('karjusekepp', { n: 'Vana karjuse kepp', b: 'sau3', al: 14, m: [['kaaslK', 1], ['kaaslE', 1], ['hingp', .8]], p: [[2, 12], [2, 17], [3, 24]], pesi: 1,
  teod: [{ k: 'tapa', t: ['marukoer', 'libahunt'], n: 40 }, { k: 'mark', id: 'karja', n: 1 }], osad: [[['vagi', 1]], [['elu', 1]]], kust: ['hundikoobas', 'suurtamm', 'marukoer'],
  omanik: 'Karjus teadis iga lamba nime. Lambad teadsid tema oma.', pilt: 'pikk konksotsaga karjusekepp, küljes väikesed vasest lambakellad ja villatutid' });
N('kolmussi', { n: 'Kolme ussi sau', b: 'sau2', al: 12, m: [['myrkK', 1], ['myrkp', 1], ['taast', .6]], p: [[3, 42, 0], [3.5, 48, 0], [4, 50, 6]],
  teod: [{ k: 'tapa', t: ['rastik'], n: 40 }, { k: 'boss', id: 'ussikuningas', n: 1 }], osad: [[['myrgi', 1]], [['kestus', .7]]], kust: ['ussikuningas', 'rastik'],
  omanik: 'Keedeti kolmest rästikust. Neljas tuli vaatama.', pilt: 'sau, mille ümber keerduvad kolm kuivatatud rästikut, pead üleval koos' });
/* ================= Sirbid ================= */
N('kuusirp', { n: 'Kuusirp', b: 'sirp1', al: 5, m: [['eluT', 1], ['kahjup', 1], ['vagiTap', .8]], p: [[25, 5], [30, 7], [36, 9]],
  teod: [{ k: 'ravi', n: 2000 }, { k: 'tapa', t: ['virvatuli'], n: 40 }], osad: [[['loitsuk', .8]], [['elu', 1]]], kust: ['labidamees', 'suurtamm', 'kannukoll'],
  omanik: 'Ravitseja korjas rohtu ainult öösel, et haiged ei näeks, mida ta korjab.', pilt: 'hõbedane sirp nagu noorkuu, tera küljes värsked rohelised ürdid' });
N('ammaemand', { n: 'Ämmaemanda sirp', b: 'sirp2', al: 16, m: [['elup', 1], ['loitsuk', 1], ['eluTap', .9], ['kahjup', .7]], p: [[120, 35], [105, 45], [90, 60]],
  teod: [{ k: 'tase', n: 2 }, { k: 'tapa', n: 400, tekst: 'Saada teele 400 hinge' }], osad: [[['tark', 1]], [['vkoik', 1]]], kust: ['kabel', 'vanapaike', 'nimetu'],
  omanik: 'Lõikas nelisada nabanööri ja ütles igale lapsele nime. Ühegagi ei eksinud.', pilt: 'väike puhas terassirp, käepide mähitud valge linase ribaga, nööril nimekriipsud' });
/* ================= Raamatud ja laternad ================= */
N('veeraamat', { n: 'Vees loetud raamat', b: 'raamat1', al: 10, m: [['vagi', 1], ['loitsuk', .8], ['kylmp', .7]], p: [[4, 15], [4, 35], [3, 50]],
  teod: [{ k: 'tapa', t: ['uppunu'], n: 40 }, { k: 'loits', n: 500 }], osad: [[['vagiT', 1]], [['tark', 1]]], kust: ['ussikuningas', 'veski', 'uppunu'],
  omanik: 'Palveraamat, mis uppus koos kogudusega. Tint jooksis laiali ja leidis uued sõnad.', pilt: 'veest paisunud raamat, lehed lainelised, tint voolab üle serva sinise joana' });
N('mustraamat', { n: 'Must raamat', b: 'raamat3', al: 22, m: [['hingp', 1], ['vagi', 1], ['ala', .8]], p: [[30, 4], [42, 4], [55, 4]],
  teod: [{ k: 'loits', osk: ['needmine'], n: 80 }, { k: 'tapa', eliit: 1, n: 20 }], osad: [[['oskm', 1, 'needmine', 'ala']], [['taast', 1]]], kust: ['tuhaparun', 'kabel', 'peegelneid'],
  omanik: 'Kirjutaja nimi on maha kraabitud. Kraapija nimi on kirjas.', pilt: 'must raamat ahelaga, kaanel maha kraabitud nime koht, lehtede vahelt tuleb suitsu' });
N('laevalatern', { n: 'Kadunud laeva latern', b: 'latern1', al: 3, m: [{ f: ['valgus', 3] }, ['vkylm', 1], ['vagiT', .8]], p: [[25], [33], [42]],
  teod: [{ k: 'kirst', n: 20 }, { k: 'tapa', t: ['nakk'], n: 30 }], osad: [[['vagi', 1]], [['krit', 1]]], kust: ['laev', 'ussikuningas', 'uppunu'],
  omanik: 'Laev läks põhja põleva laternaga. See kustus viimasena.', pilt: 'suur roheliseks tõmbunud laevalatern, klaasis merevesi ja selle sees põleb leek' });
N('virvalatern', { n: 'Virvalatern', b: 'latern2', al: 8, m: [['tuliK', 1], ['kaaslK', 1], ['vagi', .8]], p: [[1, 60], [1, 85], [2, 75]],
  teod: [{ k: 'tapa', t: ['virvatuli'], n: 25 }, { k: 'samm', n: 4000, tekst: 'Kõnni laternaga 4000 sammu' }], osad: [[['valgus', 1]], [['loitsuk', 1]]], kust: ['roosaar', 'ussikuningas', 'virvatuli'],
  omanik: 'Laps püüdis virvatule kinni ja lubas ta lahti lasta, kui emale on näidatud.', pilt: 'väike klaaspurk-latern nööriga, sees sinine virvatuli, millel on nägu' });
/* ================= Peakatted ================= */
N('pruudikroon', { n: 'Andmata pruudikroon', b: 'pea2', raskus: 1, al: 10, m: [['elu', 1], ['vkoik', 1], ['omad', .8]], p: [[15], [12], [9]], pesi: 2,
  teod: [{ k: 'puutumatu', n: 20 }, { k: 'side', liik: 'abielu', n: 1 }], osad: [[['eluT', 1]], [['kaitsep', 1]]], kust: ['kabel', 'labidamees', 'leinaja'],
  omanik: 'Pruut jõudis kirikuukseni. Sealt edasi läks kroon üksi.', pilt: 'kõrge pärlite ja paeltega pruudikroon, paelad pleekinud, üks pärlirida katki' });
N('kolmetalve', { n: 'Kolme talve müts', b: 'pea2', raskus: 1, al: 10, m: [['vkylm', 1.3], ['elu', 1], ['visa', .8]], p: [[6, 20], [9, 30], [13, 40]],
  teod: [{ k: 'pihta', liik: 'kylm', n: 50 }, { k: 'tase', n: 3 }], osad: [[['kaitse', 1]], [['taast', 1]]], kust: ['ussikuningas', 'vanapaike', 'nakk'],
  omanik: 'Kolm talve ei tulnud see kordagi peast. Neljandal talvel ei olnud enam kedagi, kelle peast võtta.', pilt: 'härmas karvamüts, kõrvaklapid jääs kinni, kolm kihti villa' });
N('katkunokk', { n: 'Katkuarsti nokk', b: 'pea3', raskus: 1, al: 5, m: [{ f: ['vmyrk', 75] }, ['myrkp', .8], ['xp', .7]], p: [[3, 60], [4, 85], [5, 115]],
  teod: [{ k: 'tapa', t: ['rott'], n: 60 }, { k: 'st', st: 'myrk', n: 150 }], osad: [[['myrgi', 1]], [['elu', 1]]], kust: ['laev', 'labidamees', 'rott'],
  omanik: 'Arst tuli viimase laevaga ja jäi. Nokk on täis rohte, mis ei aidanud.', pilt: 'nahast katkuarsti mask pika nokaga, klaasist silmad, ninasõõrmetest paistab kuivanud ürte' });
N('mardimask', { n: 'Mardisandi mask', b: 'pea1', raskus: 1, al: 6, m: [['raha', 1], ['krit', .8], ['elu', .7]], p: [[30, 3, 1, 35], [40, 3.5, 1.5, 50], [50, 4, 2, 70]],
  teod: [{ k: 'raha', n: 1200 }, { k: 'st', st: 'hirm', n: 100 }], osad: [[['liik', .4]], [['leid', 1]]], kust: ['viinakook', 'labidamees', 'kondine'],
  omanik: 'Mardipäeval 1709 naeris terve küla. Järgmisel mardipäeval ei käinud keegi.', pilt: 'tohust mardisandi mask, takune habe, suu naerab liiga laialt, põskedel tahm' });
N('hundinahk', { n: 'Hundi nahk', b: 'pea2', raskus: 2, al: 17, m: [['eluI', .8], ['kiirus', .6], ['elu', .8]], p: [[25, 10], [21, 12], [17, 14]],
  teod: [{ k: 'tapa', liik: 'loom', n: 100 }, { k: 'vagi', n: 10, tekst: 'Muutu 10 korda hundiks' }], osad: [[['joud', .7], ['osav', .7], ['tark', .7]], [['liik', .5]]], kust: ['hundikoobas', 'suurtamm', 'libahunt'],
  omanik: 'Hundi talu peremees pani selle pähe üks kord, nalja pärast.', pilt: 'hundinahast peakate koos hundi pea ja hammastega, silmaaugud tühjad' });
N('ussikroon', { n: 'Ussikuninga kroon', b: 'pea4', raskus: 1, al: 13, m: [['vmyrk', 1], ['myrkK', 1], ['omad', 1]], p: [[1, 60], [2, 65], [2, 100]],
  teod: [{ k: 'loe', n: 15 }, { k: 'hyya', id: 'ussikuningas', n: 1, tekst: 'Hüüa Ussikuningat tema õige nimega' }], osad: [[['kaaslK', 1]], [['vkoik', 1]]], kust: ['ussikuningas', 'rastik'],
  omanik: 'Varastatud rabast. Raba ei ole seda unustanud.', pilt: 'kuldne kroon kokku põimunud rästikutest, silmadeks väikesed granaadid, raba patina' });
/* ================= Rüüd ================= */
N('surisark', { n: 'Kellegi surisärk', b: 'ryy1', raskus: 1, al: 5, m: [['vsKoolnu', 1], ['vhing', 1], ['elu', 1]], p: [[50], [80], [120]],
  teod: [{ k: 'tapa', liik: 'koolnu', n: 120 }, { k: 'surm', n: 1 }], osad: [[['vaist', 1]], [['elup', 1]]], kust: ['labidamees', 'kodukaija', 'leinaja'],
  omanik: 'Särk õmmeldi valmis, nimi jäi õmblemata. Surnud peavad kandjat omaks.', pilt: 'pikk valge linane surisärk, rinnal pooleli tikitud nimi, nõel rippumas' });
N('vahtmeister', { n: 'Vahtmeistri turvis', b: 'ryy5', raskus: 3, al: 24, m: [['kaitsep', 1], ['vahem', .8], ['visa', 1]], p: [[5], [7], [9.5]],
  teod: [{ k: 'pihta', n: 300 }, { k: 'tapa', t: ['laskur'], n: 40 }], osad: [[['okas', 1]], [['joud', 1]]], kust: ['tuhaparun', 'laskur', 'sulevaht'],
  omanik: 'Vahtkonnast jäi üks. Tema seisis edasi, sest keegi ei käskinud lõpetada.', pilt: 'must rinnaturvis kollase lindiga, täis kuulimõlke, ükski neist ei lähe läbi' });
N('pahupidi', { n: 'Pahupidi kasukas', b: 'ryy3', raskus: 2, al: 15, m: [['vkoik', 1], ['elu', 1], ['eluT', .7]], p: [[20, 5, 8], [28, 5, 6], [38, 6, 5]],
  teod: [{ k: 'ala', ala: ['mets'], n: 60 }, { k: 'vagi', n: 60, tekst: 'Pööra 60 halba mõju heaks' }], osad: [[['taast', 1]], [['kaitsep', 1]]], kust: ['suurtamm', 'luupainaja'],
  omanik: 'Kes metsas eksib, pööraku kasukas pahupidi. See mees pööras ja leidis teise metsa.', pilt: 'pahupidi keeratud lambanahkne kasukas, karv väljas, õmblused ja paigad nähtaval' });
N('hirmutis', { n: 'Hernehirmutise kuub', b: 'ryy2', raskus: 1, al: 4, m: [['elu', 1], ['vkylm', .7], ['kritk', .8]], p: [[1.5, 80], [1.3, 115], [1, 160]],
  teod: [{ k: 'tapa', t: ['kaaren'], n: 60 }, { k: 'vagi', n: 40, tekst: 'Löö 40 korda paigalt' }], osad: [[['krit', 1]], [['vaist', 1]]], kust: ['labidamees', 'roosaar', 'kaaren'],
  omanik: 'Seisis põllul kauem kui peremees. Kaarnad harjusid mõlemaga.', pilt: 'räbaldunud must kuub ristpuu otsas, varrukatest tuleb õlgi, nööbiaugus kaarnasulg' });
N('tuhakuub', { n: 'Tuhakuub', b: 'ryy4', raskus: 2, al: 25, m: [['vtuli', 1.2], ['tulip', 1], ['elu', .8]], p: [[40, 60], [60, 85], [80, 115]],
  teod: [{ k: 'pihta', liik: 'tuli', n: 60, tekst: 'Seisa tules, kuni oled 60 korda kõrvetada saanud' }, { k: 'ala', ala: ['rauakoda'], n: 60 }], osad: [[['tuliK', 1]], [['liik', .5]]], kust: ['tuhaparun', 'soekoll'],
  omanik: 'Rauakoja poiss magas selles ahju ees. Kuub õppis tulega läbi saama.', pilt: 'tuhahall nahast kuub, serv hõõgub ja pudeneb tuhaks, aga ei saa otsa' });
/* ================= Kindad (mitmus) ================= */
N('paariline', { n: 'Paariline kadunud', b: 'kindad1', al: 11, m: [['omad', 1], ['vkoik', .6], ['elu', .6]], p: [[60], [80], [100]],
  teod: [{ k: 'raagi', npc: 'ell', n: 1, tekst: 'Räägi Elliga, kui kinnas on käes' }, { k: 'leid', h: 2, liik: 'sormus', n: 3 }], osad: [[['krit', .8]], [['kiirus', .7]]], kust: ['vanapaike', 'veski', 'nimetu'],
  omanik: 'Üks kinnas on siin. Teine ripub Elli seinal ja sellel on nimi.', pilt: 'üksainus kootud kirikinnas, punavalge tähekiri, paarilise koht tühi' });
N('seitsmestytar', { n: 'Seitsmenda tütre kindad', b: 'kindad1', al: 5, m: [['kiirus', .7], ['krit', .8], ['elu', .6]], p: [[5, 7], [6.5, 7], [8, 7]], pesi: 1,
  teod: [{ k: 'kiire', n: 7, s: 7 }, { k: 'mark', id: 'kadaka', n: 1 }], osad: [[['vkoik', .9]], [['eluL', 1]]], kust: ['suurtamm', 'labidamees', 'marukoer'],
  omanik: 'Kadaka talu noorim tütar sai kindad alati viimasena ja kudus need lõpuks ise.', pilt: 'väikesed peened kirikindad, seitse eri värvi triipu, sõrmeotsad kulunud' });
N('vargakapp', { n: 'Vargakäpp', b: 'kindad2', al: 20, m: [['krit', 1], ['raha', 1], ['osav', .8]], p: [[25, 4], [33, 5], [42, 7]],
  teod: [{ k: 'kirst', n: 25 }, { k: 'krit', n: 250 }], osad: [[['kritk', 1]], [['kiirus', .8]]], kust: ['tuhaparun', 'viinakook', 'koerakoon'],
  omanik: 'Tõnise vend tahtis end mõisast vabaks osta. Raha oli mõisa oma.', pilt: 'must õhukesest nahast kinnas, sõrmeotsad lõigatud, peo sees hõbetaaler' });
N('jaasormed', { n: 'Jääkaluri kindad', b: 'kindad1', al: 9, m: [['kylmK', 1], ['vkylm', 1], ['elu', .6]], p: [[10, 1.5], [8, 1.7], [6, 2]],
  teod: [{ k: 'st', st: 'jaat', n: 80 }, { k: 'tapa', t: ['nakk'], n: 30 }], osad: [[['kylmp', 1]], [['kiirus', .8]]], kust: ['roosaar', 'ussikuningas', 'nakk'],
  omanik: 'Mees istus jääaugu juures edasi ka siis, kui õng oli ammu kinni külmunud.', pilt: 'labakindad, mis on üleni jäätunud, sõrmede vahel õngenöör' });
/* ================= Saapad (mitmus) ================= */
N('viimanesonum', { n: 'Viimase sõnumi saapad', b: 'saapad1', al: 4, m: [['liik', 1.3], ['vaist', .8], ['elu', .6]], p: [[60], [80], [105]],
  teod: [{ k: 'samm', n: 5000, tekst: 'Jookse nende saabastega 5000 sammu' }, { k: 'alad', n: 8 }], osad: [[['taast', 1]], [['krit', .8]]], kust: ['labidamees', 'laev', 'marukoer'],
  omanik: 'Poiss jooksis katku ees ja hüüdis. Uksed pandi kinni, tema ees ka.', pilt: 'väikesed läbi kulunud tallaga saapad, sääre vahel kokku volditud kiri' });
N('yleveekaija', { n: 'Üle vee käija', b: 'saapad2', al: 9, m: [['liik', 1], ['vkylm', 1], ['eluT', .7], { f: ['vesi', 1] }], p: [[2.5, 32], [3, 44], [4, 58]],
  teod: [{ k: 'samm', pind: 'vesi', n: 300, tekst: 'Kõnni 300 sammu vee peal' }, { k: 'tapa', t: ['mudakoll'], n: 15 }], osad: [[['elu', 1]], [['kylmp', 1]]], kust: ['roosaar', 'ussikuningas', 'mudakoll'],
  omanik: 'Rabavaht käis üle vee nagu üle õue. Kord ei viitsinud ta laudteed otsida ja nii see jäi.', pilt: 'laiad kasetohust ja nahast rabasaapad, talla all õhuke jää' });
N('kolmood', { n: 'Kolm ööd tantsitud kingad', b: 'saapad2', al: 16, m: [['liik', 1], ['vaist', 1], ['taast', .5]], p: [[3, 150, 3], [3, 215, 3.4], [3, 300, 3.8]],
  teod: [{ k: 'poige', n: 150 }, { k: 'vagi', n: 30, tekst: 'Tee 30 keerist' }], osad: [[['kahjup', .3]], [['kiirus', .6]]], kust: ['viinakook', 'vanapaike', 'peegelneid'],
  omanik: 'Kiigeplatsi viimane tantsija. Esimesel ööl oli pillimees, teisel ööl kuulajaid, kolmandal ainult kingad.', pilt: 'punased tantsukingad hõbedaste pannaldega, tallad täiesti läbi' });
N('raudkannad', { n: 'Raudkannad', b: 'saapad3', al: 7, m: [['kaitse', 1.2], ['elu', .8], ['liik', .6]], p: [[4, 65, 2.4], [4, 90, 2.6], [3.5, 120, 2.8]],
  teod: [{ k: 'samm', n: 4000 }, { k: 'sulata', n: 15 }], osad: [[['vahem', .8]], [['aegl', 1]]], kust: ['saht', 'veski', 'raudkratt'],
  omanik: 'Sepa esimene töö. Liiga rasked, et kanda, ja liiga head, et ära visata.', pilt: 'kohmakad raudtaldadega saapad, needid viltu, all pragunenud maa' });
/* ================= Vööd ================= */
N('naljavoo', { n: 'Näljavöö', b: 'voo1', al: 4, m: [['eluTap', .9], ['joud', .5], ['osav', .5], ['tark', .5]], p: [[2], [2.6], [3.4]],
  teod: [{ k: 'joogita', n: 99 }, { k: 'bossjoogita', n: 1 }], osad: [[['elu', 1]], [['eluT', 1]]], kust: ['kelder', 'labidamees', 'kondine'],
  omanik: 'Vöösse on tehtud üheksa lisaauku. Viimane on naelaga.', pilt: 'kitsas nahkvöö, mille otsas on üheksa ebaühtlast lisaauku, pannal lõtv' });
N('poolikvoo', { n: 'Pooleli jäänud kirivöö', b: 'voo2', al: 10, m: [['omad', .8], ['elu', .8]], p: [[1], [1.4], [2]],
  teod: [{ k: 'alad', n: 7 }, { k: 'koo', n: 3 }], osad: [[['vkoik', .8]], [['vagi', .8]]], kust: ['veski', 'suurtamm', 'leinaja'],
  omanik: 'Kuduja läks vaatama, kes koputab. Lõng jookseb ikka veel.', pilt: 'pooleldi kootud kirivöö, lahtine ots lõngadega, muster muutub otsa poole' });
N('kellanoor', { n: 'Kellanöör', b: 'voo1', al: 7, m: [['uim', .8], ['elu', 1], ['kahjup', .3]], p: [[1, 4], [2, 5], [3, 6]],
  teod: [{ k: 'st', st: 'uim', n: 100 }, { k: 'tapa', liik: 'nimetu', n: 60 }], osad: [[['kaitsep', .9]], [['ala', .9]]], kust: ['kabel', 'labidamees', 'kondine'],
  omanik: 'Kellamees tõmbas seda, kuni kedagi enam ei tulnud. Siis tõmbas ta veel natuke.', pilt: 'jäme kanepist kellanöör vööks seotud, otsas tutt ja vasest rõngas' });
N('ussinahkne', { n: 'Ussinahkne vöö', b: 'voo3', al: 12, m: [['vmyrk', 1], ['elu', 1], ['vaist', .7]], p: [[60, 1.5], [50, 2], [38, 2.5]],
  teod: [{ k: 'vagi', n: 10, tekst: 'Aja 10 korda nahka' }, { k: 'tapa', t: ['rastik'], n: 50 }], osad: [[['eluT', 1]], [['vkoik', 1]]], kust: ['ussikuningas', 'rastik'],
  omanik: 'Raba kingitus. Raba ei kingi, raba vahetab.', pilt: 'siksakmustriga rästikunahast vöö, pandlaks kullatud ussipea' });
/* ================= Sõled ================= */
N('koidusolg', { n: 'Koidu kuhiksõlg', b: 'solg3', al: 3, m: [['vagi', 1], ['eluT', .7], ['vkoik', .5]], p: [[16, 7, 8], [22, 6, 12], [28, 5, 18]], pesi: 1,
  teod: [{ k: 'loits', n: 300 }, { k: 'mark', id: 'koidu', n: 1 }], osad: [[['vagiT', 1]], [['elu', 1]]], kust: ['veski', 'labidamees', 'leinaja'],
  omanik: 'Küla viimane pulm peeti selle sõle all. Pruut andis selle hoiule, kuni tuleb järgmine.', pilt: 'suur hõbedane kuhiksõlg päikesekiirte ja lehtedega, keskel soe kuma' });
N('pisarasolg', { n: 'Pisarasõlg', b: 'solg1', al: 6, m: [['eluT', 1], ['jook', 1], ['elu', .6]], p: [[120, 250], [170, 350], [240, 500]],
  teod: [{ k: 'ravi', n: 3000 }, { k: 'tapa', t: ['leinaja'], n: 30 }], osad: [[['eluTap', 1]], [['kritk', .9]]], kust: ['labidamees', 'leinaja'],
  omanik: 'Sulatatud leinahõbedast. Igaüks andis, mis tal oli: sõrmuse, lusika, nööbi.', pilt: 'pisarakujuline hõbesõlg, pind ebaühtlane, sees paistab sulamata nööbi serv' });
N('paadimeheraha', { n: 'Paadimehe münt', b: 'solg2', al: 20, m: [['raha', 1.4], ['vkylm', .8], ['elup', .8]], p: [[500, 40], [400, 50], [300, 60]],
  teod: [{ k: 'raha', n: 3000 }, { k: 'vagi', n: 1, tekst: 'Osta end üks kord surmast välja' }], osad: [[['vhing', 1]], [['leid', 1]]], kust: ['laev', 'vanapaike', 'uppunu'],
  omanik: 'Kes ei maksnud, see jäi kaldale. Kes maksis, sellest ei ole midagi kuulda.', pilt: 'auguga must münt nahkpaelal, ühel poolel paat, teine pool sile' });
N('silmakivi', { n: 'Silmakivi', b: 'solg2', al: 15, m: [['krit', 1], ['leid', .7], ['valgus', 1]], p: [[8, 1, 25], [7, 1, 35], [6, 2, 45]],
  teod: [{ k: 'krit', n: 200 }, { k: 'tapa', t: ['luupainaja'], n: 30 }], osad: [[['vaist', .8]], [['kritk', 1]]], kust: ['kabel', 'suurtamm', 'luupainaja'],
  omanik: 'Läbi augu näeb seda, mida ei ole. Või seda, mis on.', pilt: 'sile hall rannakivi loomuliku auguga, nööriga kaelas, august paistab teine valgus' });
/* ================= Sõrmused ================= */
N('kaksantud', { n: 'Kaks korda antud sõrmus', b: 'sormus1', al: 4, w: 2.2, m: [['kahjup', .3], ['elu', .8], ['krit', .6]], p: [[100], [100], [100]],
  teod: [{ k: 'raagi', npc: 'viiu', n: 1, tekst: 'Räägi Viiuga, kui sõrmus on sõrmes' }, { k: 'paar', n: 100 }], osad: [[['eluT', .8]], [['kiirus', .7]]], kust: ['labidamees', 'veski', 'leinaja'],
  omanik: 'Esimene pruut andis sõrmuse tagasi. Teine ei küsinud, miks see nii soe on.', pilt: 'lihtne laulatussõrmus, sees kaks nime, esimene läbi kriipsutatud' });
N('hobunael', { n: 'Hobuserauanael', b: 'sormus1', al: 5, m: [['leid', .9], ['raudK', .5], ['raha', .6]], p: [[100], [88], [70]],
  teod: [{ k: 'leid', h: 2, n: 15 }, { k: 'kirst', n: 30 }], osad: [[['elu', .8]], [['krit', .9]]], kust: ['viinakook', 'vanapaike', 'koerakoon'],
  omanik: 'Taotud ühest naelast. Hobune ei saanudki teada, et ta õnne tõi.', pilt: 'hobuserauanaelast painutatud sõrmus, naelapea peal väike rist' });
N('jarvejaa', { n: 'Järvejää sõrmus', b: 'sormus2', al: 11, m: [['kylmK', .55], ['jaat', .7], ['vkylm', 1]], p: [[38, 2.5], [50, 2.8], [64, 3.2]],
  teod: [{ k: 'st', st: 'jaat', n: 80 }, { k: 'pihta', liik: 'kylm', n: 60 }], osad: [[['kylmp', .9]], [['kritk', .9]]], kust: ['ussikuningas', 'veski', 'nakk'],
  omanik: 'Leiti järvejää seest. Sõrm oli veel sees.', pilt: 'hõbesõrmus läbipaistvas jäätükis, jää sees õhumullid' });
N('verevend', { n: 'Verevenna sõrmus', b: 'sormus2', al: 15, m: [['kaaslK', 1], ['kaaslE', .8], ['elu', .7]], p: [[8, 20], [11, 28], [15, 40]],
  teod: [{ k: 'tapa', eliit: 1, n: 12 }, { k: 'tapa', boss: 1, n: 2 }], osad: [[['eluI', .5]], [['kahjup', .3]]], kust: ['tuhaparun', 'hundikoobas', 'laskur'],
  omanik: 'Kaks sõpra lõikasid peopessa ühesuguse haava. Üks tuli tagasi, mõlemad haavad küljes.', pilt: 'kahest põimunud ribast sõrmus, üks hõbe, teine tumepunane vask' });
N('tuhasormus', { n: 'Tuhast leitud sõrmus', b: 'sormus2', al: 9, m: [['polet', 1], ['tuliK', .55], ['vtuli', .8]], p: [[55, 2.5], [75, 2.7], [100, 3]],
  teod: [{ k: 'st', st: 'polet', n: 200 }, { k: 'ala', ala: ['talud'], n: 80 }], osad: [[['tulip', .9]], [['ala', .9]]], kust: ['saht', 'tuhaparun', 'soekoll', 'virvatuli'],
  omanik: 'Ainus, mis talust alles jäi. Soe on see siiani.', pilt: 'mustaks tõmbunud sõrmus tuhahunnikul, sees hõõgub peenike joon' });
N('tyhinimi', { n: 'Tühja nimega sõrmus', b: 'sormus3', al: 28, m: [['vsEliit', 1], ['vhing', 1], ['omad', .7]], p: [[60], [80], [110]], pesi: 1,
  teod: [{ k: 'tapa', eliit: 1, n: 15 }, { k: 'mark', id: 'tuhja', n: 1 }], osad: [[['krit', .8]], [['oskK', 1]]], kust: ['vanapaike', 'saht', 'nimetu'],
  omanik: 'Tühja talu sõrmus. Seespool on koht nimele. See on tühi ja näljane.', pilt: 'must taevarauast sõrmus, millel on tühi neljakandiline plaat nime jaoks' });

/* ================= Seitse =================
   Kasvavad koos kangelasega (tase on alati kangelase oma). Osa 1: nimetu, osa 2: vägi ärkab, osa 3: nimi. nimetu: nimi enne väljateenimist. */
L.seitse = {
  himot_myts: { n: 'Himoti müts', nimetu: 'Nimetu müts', b: 'pea3', raskus: 1, kelle: 'Himot, kütt', m: [['krit', .7], ['leid', .6], ['elu', .6]], p: [[0], [40], [90]],
    teod: [{ k: 'tapa', liik: 'loom', n: 120 }, { k: 'loe', n: 20 }], osad: [[['valgus', 1]], [['kritk', .9]]],
    omanik: 'Keegi Seitsmest kandis seda metsas. Müts teab jälge, aga ei ütle, kelle jälg see on.', pilt: 'väga vana ilvesenahkne kütimüts, ääres luust nööbid, üks nöör tähtede jaoks tühi' },
  manivald_ryy: { n: 'Manivaldi rüü', nimetu: 'Nimetu rüü', b: 'ryy5', raskus: 3, kelle: 'Manivald, võitleja', m: [['elu', .9], ['kaitsep', .8], ['visa', .7]], p: [[0, 0], [90, 3], [60, 4]],
    teod: [{ k: 'pihta', n: 400 }, { k: 'bossmadal', n: 1 }], osad: [[['vahem', .7]], [['joud', .7], ['osav', .7], ['tark', .7]]],
    omanik: 'Keegi Seitsmest seisis selles ees ja ei astunud sammugi tagasi.', pilt: 'muinasaegne rõngassärk pronksist õlakettidega, rinnal seitsmest kohast üks tühi' },
  ihalemb_kindad: { n: 'Ihalembi kindad', nimetu: 'Nimetud kindad', b: 'kindad3', kelle: 'Ihalemb, sepp', m: [['raudp', .8], ['kaitse', .7], ['elu', .6]], p: [[0], [8], [15]],
    teod: [{ k: 'sulata', n: 30 }, { k: 'karasta', n: 1 }], osad: [[['kiirus', .6]], [['kahjup', .3]]],
    omanik: 'Keegi Seitsmest tagus neis seitse eset. Kaheksandat ei tahtnud ta teha.', pilt: 'paksud põlenud nahast sepakindad, peopesas hõõguvpunase raua jälg' },
  kaukomeel_saapad: { n: 'Kaukomeele saapad', nimetu: 'Nimetud saapad', b: 'saapad2', kelle: 'Kaukomeel, paadimees', m: [['liik', 1], ['vkylm', .8], ['vaist', .6]], p: [[0, 0], [15, 4], [30, 3]],
    teod: [{ k: 'alad', n: 12 }, { k: 'samm', n: 8000 }], osad: [[{ f: ['vesi', 1] }], [['taast', .9]]],
    omanik: 'Keegi Seitsmest käis nendega kaugel. Üks kord oleks pidanud ta alla minema.', pilt: 'pehmed hülgenahast meresaapad, tald kulumata, sääres soolaviirud' },
  toivelemb_voo: { n: 'Toivelembi vöö', nimetu: 'Nimetu vöö', b: 'voo2', kelle: 'Toivelemb, lambur', m: [['elu', .8], ['kaaslE', .9], ['kaaslK', .6]], p: [[0, 0], [15, 0], [25, 1]],
    teod: [{ k: 'tase', n: 3 }, { k: 'tapa', liik: 'nimetu', n: 80 }], osad: [[['eluT', .9]], [['vkoik', .8]]],
    omanik: 'Keegi Seitsmest luges selle vöö sõlmede järgi oma karja. Üks sõlm on üle.', pilt: 'hallist lambavillast punutud vöö, küljes seitse sõlme ja väike luust vile' },
  meelitu_solg: { n: 'Meelitu sõlg', nimetu: 'Nimetu sõlg', b: 'solg1', kelle: 'Meelitu, leinaja', m: [['vagi', .8], ['eluTap', .8], ['vhing', .8]], p: [[0, 0], [6, 5], [8, 7]],
    teod: [{ k: 'tapa', t: ['leinaja'], n: 40 }, { k: 'mark', n: 10 }], osad: [[['taast', .7]], [['elu', .8]]],
    omanik: 'Keegi Seitsmest leinas kõiki enne, kui nad läksid. Pärast poleks olnud kedagi, kes seda teeb.', pilt: 'väike muinasaegne hoburaudsõlg, otstes küünlaleegi kujud, must patina' },
  unne_sormus: { n: 'Unne sõrmus', nimetu: 'Nimetu sõrmus', b: 'sormus2', kelle: 'Unne, tüdruk', m: [['vkoik', .8], ['leid', .7], ['omad', .9]], p: [[0, 0, 0], [35, 3, 24], [45, 4, 16]],
    teod: [{ k: 'tapa', t: ['luupainaja'], n: 40 }, { k: 'hyya', n: 2 }], osad: [[['eluT', .8]], [['vaist', .8]]],
    omanik: 'Keegi Seitsmest oli nii väike, et sõrmus käis talle pöidla otsa.', pilt: 'väga väike spiraalne pronkssõrmus, sees kuivanud õis' }
};
for (const id in L.seitse) { L.seitse[id].id = id; L.seitse[id].seitse = 1; L.seitse[id].al = 1; }

/* ================= Kellegi mantel =================
   Kui kangelane andis lõpus oma nime ära, pärivad selle järgmised kangelased. Kasvab koos kandjaga nagu Seitse. */
L.eriesemed = {
  kellegimantel: { id: 'kellegimantel', n: 'Kellegi mantel', b: 'ryy2', raskus: 1, al: 1, kasvab: 1, m: [['omad', 1], ['xp', 1.6], ['elu', 1], ['vkoik', .9]], p: [[.4, 20], [.5, 25], [.6, 30]],
    teod: [{ k: 'tapa', liik: 'nimetu', n: 60 }, { k: 'hyya', n: 3 }], osad: [[['eluT', 1]], [['taast', 1]]], kust: [],
    omanik: 'Sees on silt ja sildil on kolm kriipsu. Keegi kandis seda enne sind ja andis ära kõik, mis tal oli.', pilt: 'pikk hall kulunud mantel, krae sees nimesilt, millel on nime asemel kolm kriipsu' }
};

/* ================= Pärandid =================
   osad: mitu tükki → [[mod, kordaja]…], eri: täiskomplekti vägi. tykid: id → { n, b, m, lause, pilt } */
L.komplektid = {
  seitse: { n: 'Seitse', klass: null, lugu: 'Seitse saarlast andsid oma nimed seitsmesse esemesse.', osad: { 2: [['elup', .8]], 3: [['omad', .8]], 5: [['oskK', 1]] }, taisosa: 7, eri: ['par_seitsmesulg', 7], tykid: L.seitse },
  tammikuvennad: { n: 'Tammiku vennad', klass: 'sulane', al: 6, lugu: 'Kolm venda võeti nekrutiks ühel hommikul.', osad: { 2: [['kahjup', .5], ['elup', .8]] }, taisosa: 3, eri: ['par_vennad', 50, 12, 40, 110], tykid: {
    tammiku_kirves: { n: 'Mardi kirves', b: 'kirves2', m: [['kahjup', 1], ['joud', 1], ['kiirus', .6]], lause: 'Mart jättis kirve pakule. Tagasi tulles ei tundnud ta seda ära.', pilt: 'tubli raiekirves pakul, varrel kolmhargi kujuline peremärk' },
    tammiku_myts: { n: 'Jaagu müts', b: 'pea2', m: [['elu', 1], ['visa', .8], ['vkylm', .8]], lause: 'Jaak viskas mütsi vankrilt tagasi, et emal oleks, mida pesta.', pilt: 'sinine kootud talumehe müts tutiga, puhas ja tühi' },
    tammiku_pastlad: { n: 'Hansu pastlad', b: 'saapad1', m: [['liik', 1], ['elu', .7], ['joud', .7]], lause: 'Hansul olid jalas pulmapastlad. Kulunud need ei jõudnud saada.', pilt: 'uued valged pulmapastlad punaste paeltega, serval tee muda' } } },
  kadakatytred: { n: 'Kadaka tütred', klass: null, al: 9, lugu: 'Seitse õde ja mitte ühtegi kinnast üle.', osad: { 2: [['kiirus', .8], ['loitsuk', .8]], 3: [['krit', 1], ['vkoik', .8]] }, taisosa: 4, eri: ['par_seitse', 7, 7, 40], tykid: {
    kadaka_kindad: { n: 'Seitsme paari kindad', b: 'kindad1', m: [['kiirus', .8], ['krit', .8], ['vkylm', .8]], lause: 'Neliteist kinnast, seitse paari. Siin on üks.', pilt: 'paar kirikindaid reha-mustriga, eri värvi pöidlad' },
    kadaka_voo: { n: 'Õdede vöö', b: 'voo2', m: [['elu', 1], ['omad', .8]], lause: 'Igaüks kudus ühe rea ja andis edasi.', pilt: 'pikk kirivöö, mille iga lõik on eri käega kootud' },
    kadaka_solg: { n: 'Vanema õe sõlg', b: 'solg2', m: [['elu', .7], ['vagi', .7], ['vkoik', .8]], lause: 'Vanem õde andis selle edasi, kui läks Männile. Sõlg tuli ringiga tagasi.', pilt: 'hõbesõlg seitsme väikese kiviga ringis' },
    kadaka_saapad: { n: 'Noorema õe kingad', b: 'saapad2', m: [['liik', 1], ['vaist', .8]], lause: 'Kuue õe käidud. Tald on seitsmenda oma.', pilt: 'mitu korda paigatud nahkkingad, iga paik eri värvi' } } },
  meremehed: { n: 'Mere mehed', klass: null, al: 8, lugu: 'Kolm meest jäi ühte tormi.', osad: { 2: [['vkylm', 1], ['kylmp', 1], ['elup', .5]] }, taisosa: 3, eri: ['par_torm', 12, 160, 5], tykid: {
    mere_kuub: { n: 'Tormikuub', b: 'ryy3', m: [['vkylm', 1.2], ['elu', 1], ['kaitse', .8]], lause: 'Tõrvatud, et vesi sisse ei tuleks. Välja ei tulnud see ka.', pilt: 'tõrvatud purjeriidest kuub kapuutsiga, nööpideks puupulgad' },
    mere_saapad: { n: 'Paadimehe säärikud', b: 'saapad2', m: [['liik', .9], ['vkylm', .8], ['eluT', .8]], lause: 'Leiti rannast kõrvuti, ninad mere poole.', pilt: 'kõrged vettinud kalamehesäärikud, sees liiv' },
    mere_sormus: { n: 'Ankrusõrmus', b: 'sormus1', m: [['kylmK', .55], ['elu', .8], ['visa', .8]], lause: 'Kolm sõrmust tehti ühest ankrulülist. Kaks on põhjas.', pilt: 'raske raudsõrmus ankru kujutisega' } } },
  veskimolder: { n: 'Veski mölder', klass: 'sulane', al: 11, lugu: 'Mölder kaalus valesti ja teadis seda.', osad: { 2: [['kaitsep', 1]], 3: [['elup', 1], ['vahem', .8]] }, taisosa: 4, eri: ['par_veskikivid', 2, 45, 12], tykid: {
    veski_koot: { n: 'Kaalukang', b: 'koot2', m: [['kahjup', 1], ['uim', 1], ['visa', .8]], lause: 'Kang on õige. Kaal oli vale.', pilt: 'pikk puust kaalukang, otsas ketiga raske kaaluviht' },
    veski_myts: { n: 'Jahune müts', b: 'pea1', m: [['elu', 1], ['eluT', .8]], lause: 'Jahu ei tule välja. Süü ka mitte.', pilt: 'kokku vajunud valge möldrimüts, millest tolmab jahu' },
    veski_kindad: { n: 'Kotimehe kindad', b: 'kindad2', m: [['okas', .8], ['joud', .8], ['kaitse', .8]], lause: 'Nendega tõsteti kott kaalule ja üks sõrm jäi alati kotile.', pilt: 'rasked nahast labakindad jahuste peopesadega' },
    veski_voo: { n: 'Kotinöör', b: 'voo1', m: [['elu', .8], ['kaitse', .8], ['raha', .8]], lause: 'Seob kinni kõik, mis üle jäi.', pilt: 'jäme kotinöör pliist plommiga' } } },
  luigelaulja: { n: 'Luige laulja', klass: 'noid', al: 10, lugu: 'Laulja, kes lugeda ei osanud.', osad: { 2: [['vagiT', 1], ['vagi', .6]], 3: [['loitsuk', 1]] }, taisosa: 4, eri: ['par_laul', 3, 6, 35], tykid: {
    luige_laulik: { n: 'Luige laulik', b: 'raamat2', m: [['vagi', 1], ['loitsuk', 1]], lause: 'Lugeda laulja ei osanud. Raamatu juures oli tal kergem hingata.', pilt: 'väike valge kaanega laulik, kaanel ess-kujuline luik' },
    luige_tanu: { n: 'Laulja tanu', b: 'pea1', m: [['tark', 1], ['vagiT', .8], ['elu', .6]], lause: 'Lõua alt seotud. Nii ei värise hääl.', pilt: 'valge pitsäärega linane tanu paeltega' },
    luige_solg: { n: 'Luigesõlg', b: 'solg2', m: [['vagi', .7], ['taast', .8], ['eluT', .7]], lause: 'Luik vaatab tagasi.', pilt: 'hõbesõlg, mille kaar on painutatud luigekael' },
    luige_kuub: { n: 'Valge kuub', b: 'ryy2', m: [['vkoik', .8], ['elu', .8], ['vagi', .6]], lause: 'Kanti pulmades ja matustel. Lõpus ei jõutud seda vahepeal seljast võtta.', pilt: 'pikk valge villane kuub siniste paeltega' } } },
  hundiperemees: { n: 'Hundi peremees', klass: 'kytt', al: 12, lugu: 'Teda peeti libahundiks. Lõpuks hakkas ta ise ka uskuma.', osad: { 2: [['liik', .6], ['kaaslE', 1]], 3: [['kaaslK', 1], ['kiirus', .6]] }, taisosa: 4, eri: ['par_kari', 2, 45], tykid: {
    hundi_kasukas: { n: 'Hundi kasukas', b: 'ryy3', m: [['elu', 1], ['vkylm', 1], ['eluI', .5]], lause: 'Karv on väljaspool. Nii kandis seda ainult peremees.', pilt: 'hallist hundinahast kasukas, karv väljas, siksakiga äär' },
    hundi_kindad: { n: 'Peremehe käpad', b: 'kindad2', m: [['kiirus', .8], ['veri', 1], ['osav', .8]], lause: 'Sõrmeotsad on läbi. Seestpoolt.', pilt: 'karusnahast kindad, sõrmeotstest küünised välja' },
    hundi_saapad: { n: 'Vaiksed pastlad', b: 'saapad1', m: [['liik', 1.2], ['vaist', .8]], lause: 'Jälg jääb maha, aga mitte inimese oma.', pilt: 'pastlad, mille talla alla on õmmeldud hundikäpad' },
    hundi_voo: { n: 'Koerarihm', b: 'voo3', m: [['kaaslK', 1], ['kaaslE', 1], ['elu', .7]], lause: 'Rihm on terve. Koer läks ise.', pilt: 'lai koerakaelarihm naastudega, vööks pikendatud' } } },
  kirikuteener: { n: 'Kirikuteener', klass: 'noid', al: 13, lugu: 'Köster lubas, et tuli ei kustu.', osad: { 2: [['vsKoolnu', 1], ['eluT', .8], ['kestus', .8]] }, taisosa: 3, eri: ['par_hingepalve', 3, 90, 5], tykid: {
    kiriku_latern: { n: 'Igavene tuli', b: 'latern2', m: [['valgus', 1], ['vsKoolnu', 1], ['vagi', .8]], lause: 'Köster lubas, et see ei kustu. Lubadus on ikka veel soe.', pilt: 'rippuv punasest klaasist kirikulamp vaskketiga' },
    kiriku_kuub: { n: 'Köstri kuub', b: 'ryy2', m: [['vhing', 1], ['elu', 1], ['tark', .8]], lause: 'Ühes taskus on armulauakarp, teises tubakas. Kumbki ei ole tühi.', pilt: 'must lihtne kirikuteenri kuub valge kaelusega, võtmekimp küljes' },
    kiriku_sau: { n: 'Küünlakustutaja', b: 'sau2', m: [['hingp', 1], ['vagiTap', 1], ['taast', .6]], lause: 'Vars on pikk, et ulatuda kõrgeimate küünaldeni. Nüüd kustutab see madalamal.', pilt: 'pikk vars, otsas messingist kellukese kujuline küünlakustutaja' } } },
  jahiselts: { n: 'Paruni jahiselts', klass: 'kytt', al: 22, lugu: 'Seltsil oli kolmteist liiget ja üks saak, millest ei räägitud.', osad: { 2: [['krit', .8]], 3: [['kritk', 1]], 4: [['vsEliit', 1], ['vsBoss', 1]] }, taisosa: 5, eri: ['par_trofee', 3, 30], tykid: {
    jahi_pyss: { n: 'Seltsi vintpüss', b: 'pyss3', m: [['kahjup', 1], ['kritk', 1], ['vsEliit', .8]], lause: 'Pärale on lõigatud kolmkümmend sälku. Kolm neist ei ole põdrad.', pilt: 'uhke vintpüss hõbeinkrustatsiooniga, päral read sälkudega' },
    jahi_kaabu: { n: 'Sulega kaabu', b: 'pea3', m: [['krit', .8], ['leid', .7], ['osav', .8]], lause: 'Sulg on kotka oma. Kotkas oli viimane.', pilt: 'roheline jahikaabu suure kotkasulega ja hõbeprossiga' },
    jahi_kuub: { n: 'Roheline jahikuub', b: 'ryy4', m: [['elu', 1], ['vaist', .8], ['vkoik', .6]], lause: 'Metsas ei paista kandja välja. Mõisas ei paista keegi teine.', pilt: 'tumeroheline kalevist jahikuub kuldnööpide ja nahkvööga' },
    jahi_kindad: { n: 'Põdranahkkindad', b: 'kindad2', m: [['kiirus', .8], ['kritk', .7], ['elu', .5]], lause: 'Päästikusõrm on välja lõigatud.', pilt: 'pehmed pruunid põdranahkkindad, parema nimetissõrme ots lõigatud' },
    jahi_saapad: { n: 'Jahisäärikud', b: 'saapad3', m: [['liik', 1], ['elu', .7], ['osav', .6]], lause: 'Muda pesi maha sulane. Ka siis, kui jahiti sulast.', pilt: 'läikima viksitud kõrged jahisäärikud, talla vahel muda' } } }
};
L.tykid = {};
for (const k in L.komplektid) { const q = L.komplektid[k]; q.id = k; for (const id in q.tykid) { const e = q.tykid[id]; e.id = id; e.kp = k; if (k !== 'seitse') L.tykid[id] = e; if (e.al === undefined) e.al = q.al; } }

/* ================= Taevaraua väed =================
   Ese aste 5: nimega või vägev ese taevarauast, millel on lisaks üks nendest. p: eriväe arvud. */
L.taevavaed = {
  tv_langev:    { n: 'Langev täht', p: [20, 220, 2.4] },
  tv_kest:      { n: 'Hõõguv kest', p: [3, 130, 3] },
  tv_nimi:      { n: 'Hüütud nimi', p: [35, 2.5, 30, 45] },
  tv_malu:      { n: 'Raud mäletab', p: [1, 40] },
  tv_kiired:    { n: 'Seitse kiirt', p: [7, 60] },
  tv_tuum:      { n: 'Tuum', p: [60, 170, 4.5] },
  tv_tomme:     { n: 'Tõmme', p: [7, 7, 25] },
  tv_sulam:     { n: 'Sulam', p: [22] },
  tv_kustumatu: { n: 'Kustumatu', p: [180, 45, 300] },
  tv_valgus:    { n: 'Kõrvetav valgus', p: [22] },
  tv_kaja:      { n: 'Kaja', p: [15, 80] },
  tv_killud:    { n: 'Tiirlevad killud', p: [3, 45] },
  tv_vaikus:    { n: 'Suur vaikus', p: [5] },
  tv_kasv:      { n: 'Kasvav raud', p: [1, 45] },
  tv_ark:       { n: 'Teine süda', p: [12, 25] }
};
for (const id in L.taevavaed) L.taevavaed[id].id = id;

/* ---------- Kes ja mida pillab: bosside ja lisakohtade nimed Mäletusraamatu jaoks ---------- */
/* Nimega koletised (id-d failist lugu.js, R.lugu.nimegaKoletised). Lisakohtade omad kasutavad koha nimekirja, teistel on oma. */
L.NIMEGA_KOHT = { kuues: 'kelder', mustloor: 'kabel', tyyrimees: 'laev', roomari: 'roosaar', jahune: 'veski', vosavillem: 'hundikoobas', kustas: 'viinakook', puurija: 'saht' };
L.nimegaSaak = {
  hangumees: ['viimanerehi', 'naljakoot', 'naljavoo', 'kellanoor', 'mardimask'], salveisand: ['katkunokk', 'hobunael', 'rebasehammas', 'viimanesonum'], kett: ['rebasehammas', 'seitsmestytar', 'viimanesonum', 'karjusekepp'], hallnokk: ['hirmutis', 'katkunokk', 'surisark', 'leinavibu'],
  eksitaja: ['virvalatern', 'rehetuli', 'laevalatern', 'tuhasormus'], sadanahka: ['ussinahkne', 'kolmussi', 'ussikroon', 'jarvejaa'], turbaisa: ['yleveekaija', 'raudkannad', 'pajakaas', 'paadipohi'], halltobi: ['silmakivi', 'pahupidi', 'raastaalune', 'kolmetalve'],
  kolmsadaringi: ['esimenekirves', 'kuusirp', 'pihlakakepp', 'seitsmestytar'], pulmatuul: ['tuulekasi', 'pruudikroon', 'kaksantud', 'kolmood'], sammalselg: ['joululihunik', 'kolmetalve', 'hundinahk', 'koidusolg'], rittmeister: ['viimanerootslane', 'vargakapp', 'auvolg', 'hobunael'], kapral: ['nekrutimook', 'hobenoobi', 'vahtmeister', 'verevend'],
  proua: ['auvolg', 'mustraamat', 'kolmood', 'paariline'], raudjuhan: ['raudkannad', 'pajakaas', 'varavakang', 'hobunael'], ahjualune: ['tuhakuub', 'tuhasormus', 'rehetuli', 'kolmemehe'], esimene: ['ammaemand', 'tyhinimi', 'paariline', 'kellameheamb'], asemik: ['kirikulaud', 'vahtmeister', 'tyhinimi', 'ammaemand'], silmatera: ['silmakivi', 'hobunael', 'paadimeheraha', 'laevalatern']
};
for (const id in L.nimegaSaak) for (const u of L.nimegaSaak[id]) if (E[u] && !E[u].kust.includes(id)) E[u].kust.push(id);
L.bossid = { labidamees: 'Labidamees', ussikuningas: 'Ussikuningas', suurtamm: 'Suur Tamm', tuhaparun: 'Tuhaparun', vanapaike: 'Vana Päike' };
L.lisakohad = { laev: 'Hukkunud laev', kelder: 'Talukelder', roosaar: 'Pilliroosaar', veski: 'Vesiveski', hundikoobas: 'Hundikoobas', kabel: 'Kabel', viinakook: 'Viinaköök', saht: 'Murdunud šaht' };

/* ---------- Ikoonide nimekiri kunstnikule ---------- */
L.ikoonid = () => {
  const v = [], sNimi = l => L.LIIGID[l].n;
  for (const id in L.baasid) { const b = L.baasid[id]; v.push({ id, nimi: b.n, liik: sNimi(b.liik), suurus: L.LIIGID[b.liik].s, kirjeldus: b.pilt }); }
  const pane = (id, u, ryhm) => { const b = L.baasid[u.b]; v.push({ id, nimi: u.n, liik: sNimi(b.liik), suurus: L.LIIGID[b.liik].s, kirjeldus: u.pilt, ryhm }); };
  for (const id in E) pane(id, E[id], 'nimega');
  for (const id in L.seitse) pane(id, L.seitse[id], 'seitse'); for (const id in L.eriesemed) pane(id, L.eriesemed[id], 'nimega');
  for (const id in L.tykid) pane(id, L.tykid[id], 'pärand');
  for (const id in L.margid) v.push({ id: 'mark_' + id, nimi: L.margid[id].n + ' märk', liik: 'peremärk', suurus: [1, 1], kirjeldus: L.margid[id].pilt, ryhm: 'märk' });
  for (const id in L.tooraine) v.push({ id: 'too_' + id, nimi: L.tooraine[id].n, liik: 'tooraine', suurus: [1, 1], kirjeldus: L.tooraine[id].pilt, ryhm: 'tooraine' });
  for (const q of L.muudikoonid) v.push(Object.assign({ ryhm: 'muu' }, q));
  return v;
};

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

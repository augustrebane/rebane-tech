/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot-nimega.js. Ära muuda käsitsi. */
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
N('viimanerehi', { n: 'The Last Threshing', b: 'koot3', al: 14, m: [['kahjup', 1], ['ala', .8], ['joud', 1]], p: [[5, 15], [6, 25], [7, 40]],
  teod: [{ k: 'loits', osk: ['rehering'], n: 60 }, { k: 'kiire', n: 12, s: 10 }], osad: [[['visa', 1]], [['oskm', 1, 'rehering', 'kahju']]], kust: ['suurtamm', 'veski', 'kondine'],
  omanik: 'The barn-man threshed grain on the night of his own death. By morning the grain was clean.', pilt: 'tahmane viljakoot, mille varva pragudest kumab rehetuli, varre ümber põletatud õled' });
N('naljakoot', { n: 'Hunger Flail', b: 'koot1', al: 3, m: [['eluTap', 1], ['kahjup', .9], { f: ['jook', -50] }], p: [[80], [105], [130]],
  teod: [{ k: 'joogita', n: 60 }, { k: 'bossmadal', n: 1 }], osad: [[['eluTap', .7]], [['kiirus', .6]]], kust: ['kelder', 'labidamees', 'kondine'],
  omanik: 'In the famine of 1696 it was used to thresh empty straw, so that the neighbours would hear.', pilt: 'kõhn hambajälgedega viljakoot, varb näritud peenikeseks, rihma asemel nöör' });
N('varavakang', { n: 'Gate Bar', b: 'koot4', al: 22, m: [['kahjup', 1.25], ['uim', 1], ['visa', 1]], p: [[3, 130, 3.2], [2.6, 165, 3.6], [2.2, 210, 4]],
  teod: [{ k: 'ala', ala: ['krypt', 'krypt2'], n: 60 }, { k: 'puutumatu', n: 25 }], osad: [[['kaitsep', .8]], [['vahem', .8]]], kust: ['saht', 'tuhaparun', 'rauauss'],
  omanik: 'A man held the church door shut with it for three nights. On the fourth there was no one left to hold it for.', pilt: 'jäme raudvitstega tammest väravakang, keskel käte kulutatud lohud, otsas kett ja nupp' });
/* ================= Vikatid ================= */
N('kuuniitja', { n: 'Moon Mower', b: 'vikat1', al: 6, m: [['kahjup', .9], ['kiirus', .8], ['valgus', 1]], p: [[3, 50], [3, 80], [3, 120]],
  teod: [{ k: 'tapa', t: ['kubjas'], n: 25 }, { k: 'kiire', n: 15, s: 8 }], osad: [[['veri', 1]], [['eluL', .8]]], kust: ['kelder', 'tuhaparun', 'kubjas'],
  omanik: 'He mowed at night, because the days belonged to the manor.', pilt: 'vikat, mille tera on õhuke kahvatult helendav kuusirp, vars kuuvalgusest hall' });
N('naabrivikat', { n: 'The Neighbour’s Scythe', b: 'vikat2', al: 9, m: [['kahjup', 1.2], ['kaaslK', 1], ['joud', .8]], p: [[25, 10, 3], [33, 11, 4], [42, 12, 5]],
  teod: [{ k: 'kulu', n: 800 }, { k: 'tapa', eliit: 1, n: 12 }], osad: [[['eluTap', 1]], [['kaaslE', 1]]], kust: ['veski', 'labidamees', 'kodukaija'],
  omanik: 'Borrowed for haymaking. Haymaking is long over.', pilt: 'kulunud vikat, varrele on lõigatud kaks erinevat peremärki, üks teise peale' });
/* ================= Kirved ================= */
N('esimenekirves', { n: 'The First Axe', b: 'kirves2', al: 16, m: [['kahjup', 1.2], ['krit', 1], ['vsOlend', 1]], p: [[2, 90, 2], [2.5, 130, 2.3], [3, 180, 2.6]],
  teod: [{ k: 'krit', n: 150 }, { k: 'boss', id: 'suurtamm', n: 1 }], osad: [[['joud', 1]], [['kritk', 1]]], kust: ['suurtamm', 'kannukoll'],
  omanik: 'The first blow at the holy oak was struck with it. No one wanted to strike the second.', pilt: 'vana kirves, mille varrest ajab välja rohelist võsu ja teral on tardunud vaik' });
N('joululihunik', { n: 'Christmas Butcher', b: 'kirves1', al: 4, m: [['kahjup', 1], ['vsLoom', 1], ['eluTap', 1]], p: [[160, 0], [210, 3], [270, 5]],
  teod: [{ k: 'tapa', liik: 'loom', n: 80 }, { k: 'tapa', t: ['mesikapp'], n: 8 }], osad: [[['visa', 1]], [['kritk', 1]]], kust: ['kelder', 'viinakook', 'mesikapp'],
  omanik: 'The village butcher who never made it to Christmas. The pig outlived him.', pilt: 'lai lihunikukirves, käepide seotud punase jõulupaelaga, teral kuivanud rasv' });
/* ================= Mõõgad ================= */
N('nekrutimook', { n: 'The Conscript’s Sword', b: 'mook2', al: 10, m: [['kahjup', .8], ['visa', 1], ['eluL', .8]], p: [[7, 5], [9, 6], [11, 7]], pesi: 1,
  teod: [{ k: 'tapa', t: ['laskur'], n: 25 }, { k: 'mark', id: 'rebase', n: 1 }], osad: [[['kiirus', .7]], [['vahem', .9]]], kust: ['tuhaparun', 'labidamees', 'laskur'],
  omanik: 'The eldest brother of Tammiku came home without a name. He had the sword with him.', pilt: 'sirge sõdurimõõk, käepidemel tühi nimesilt, teral kolm sälku' });
N('auvolg', { n: 'Aschenfeldt’s Debt of Honour', b: 'mook3', al: 24, m: [['kahjup', 1], ['vaist', 1], ['blokk', .8]], p: [[80], [120], [175]],
  teod: [{ k: 'poige', n: 100 }, { k: 'boss', id: 'tuhaparun', n: 1 }], osad: [[['kritk', 1]], [['pikneK', 1]]], kust: ['tuhaparun', 'peegelneid'],
  omanik: 'The Baron’s duelling sword. Every victory was bought, and one is still unpaid.', pilt: 'peenike kuldkaitsega duellimõõk, vapil tuhkpuu, teral jookseb õhuke välk' });
/* ================= Kilbid ================= */
N('kirikulaud', { n: 'Church Door Plank', b: 'kilp1', al: 5, m: [['blokk', 1], ['elu', 1], ['vhing', 1]], p: [[4, 130, 8], [4, 180, 10], [3, 240, 12]],
  teod: [{ k: 'torje', n: 120 }, { k: 'loe', n: 12 }], osad: [[['kaitse', 1]], [['vkoik', .9]]], kust: ['kelder', 'labidamees', 'sulevaht'],
  omanik: 'A piece of the church door. The claw marks are on the inside.', pilt: 'vana kirikuukse tahvlist kilp, sepahinged küljes, sees sügavad küünekriimud' });
N('pajakaas', { n: 'The Great Pot’s Lid', b: 'kilp2', al: 7, m: [['kaitse', 1], ['jook', 1], ['eluT', .8]], p: [[3.5, 1.5, 120], [4, 2, 180], [5, 2.5, 260]],
  teod: [{ k: 'jook', n: 25 }, { k: 'tapa', t: ['raudkratt'], n: 20 }], osad: [[['elu', 1]], [['uim', 1]]], kust: ['veski', 'viinakook', 'raudkratt'],
  omanik: 'The lid is whole. The pot it belonged to was the last one in the village.', pilt: 'suur must malmist pajakaas sangaga, serv tahmane, keskel mõlk' });
N('paadipohi', { n: 'Bottom of the Third Boat', b: 'kilp2', al: 9, m: [['kaitse', 1], ['vkylm', 1.2], ['elu', .8]], p: [[20, 1.2], [28, 1.5], [38, 1.8]], pesi: 1,
  teod: [{ k: 'pihta', liik: 'kylm', n: 40 }, { k: 'mark', id: 'mere', n: 1 }], osad: [[['blokk', .8]], [['kylmp', 1]]], kust: ['laev', 'ussikuningas', 'uppunu'],
  omanik: 'The third man of Mere farm lay on it. He did not drown, he stayed to wait.', pilt: 'tõrvatud paadipõhja laudadest kilp, serval jää ja adru, naelapead rohekad' });
/* ================= Vibud ================= */
N('hundiema', { n: 'Mother of Wolves', b: 'vibu1', al: 4, m: [['kahjup', 1], ['kiirus', .8], ['osav', .8]], p: [[10], [25], [45]],
  teod: [{ k: 'loits', osk: ['kaksiknool'], n: 150 }, { k: 'tapa', t: ['libahunt'], n: 30 }], osad: [[['vsLoom', 1]], [['oskm', 1, 'kaksiknool', 'lask']]], kust: ['hundikoobas', 'suurtamm', 'libahunt'],
  omanik: 'The string is wolf sinew. The wolf was a female and the den was warm.', pilt: 'tume vibu, kaared mähitud halli hundikarvaga, nööri küljes hundihammas' });
N('leinavibu', { n: 'Bow of Mourning', b: 'vibu2', al: 6, m: [['kahjup', .9], ['hingK', 1], ['vsKoolnu', 1]], p: [[24, 1], [34, 1], [34, 2]],
  teod: [{ k: 'tapa', liik: 'koolnu', n: 100 }, { k: 'hyya', n: 1 }], osad: [[['kritk', 1]], [['vagiTap', 1]]], kust: ['labidamees', 'leinaja', 'kodukaija'],
  omanik: 'One arrow was shot from it over every grave, so that the soul would know which way to go.', pilt: 'must vibu, mille kaarel ripuvad mustad leinalindid, nöör hõbehall' });
N('tuulekasi', { n: 'Hand of the Wind', b: 'vibu3', al: 15, m: [['kahjup', .9], ['krit', .9], ['osav', 1]], p: [[4, 45], [4.5, 50], [5, 58]],
  teod: [{ k: 'kaugel', m: 9, n: 60 }, { k: 'tapa', t: ['tuulispask'], n: 15 }], osad: [[['labi', 1]], [['liik', .4]]], kust: ['hundikoobas', 'suurtamm', 'tuulispask'],
  omanik: 'The hunter walked out into the open. Only the bow came back.', pilt: 'pikk hele vibu nagu painutatud tuulemurd, otstes suled, puidul keerised' });
/* ================= Ammud ja püssid ================= */
N('kellameheamb', { n: 'The Bell-ringer’s Crossbow', b: 'amb2', al: 10, m: [['kahjup', 1], ['vsKoolnu', .8], ['kritk', .8]], p: [[4, 1.5, 2.5, 60], [4, 1.8, 3, 80], [3, 2, 3.2, 100]],
  teod: [{ k: 'st', st: 'uim', n: 80 }, { k: 'ala', ala: ['uppunud'], n: 50 }], osad: [[['uim', 1]], [['ala', 1]]], kust: ['kabel', 'labidamees', 'uppunu'],
  omanik: 'The bolts were cast from a shard of the church bell. Every one of them remembers how to call.', pilt: 'pronksist kaarega amb, kaare all ripub väike kirikukell, nooleots pronksist' });
N('kolmemehe', { n: 'Three-Man Crossbow', b: 'amb3', al: 22, m: [['kahjup', 2.6], ['kritk', 1], { f: ['kiirus', -40] }, { f: ['labi', 50] }], p: [[15], [22], [32]],
  teod: [{ k: 'tapa', eliit: 1, n: 15 }, { k: 'tapa', boss: 1, n: 3 }], osad: [[['joud', 1]], [['krit', 1.2]]], kust: ['tuhaparun', 'saht'],
  omanik: 'It took three men to draw it. Two died and the third learned.', pilt: 'hiiglaslik kindluseamb kolme paari käepidemetega, neist kaks räbalaga kinni mähitud' });
N('viimanerootslane', { n: 'The Last Swede', b: 'pyss1', al: 8, m: [['kahjup', 1], ['vaist', .8], ['kritk', 1]], p: [[60], [95], [140]],
  teod: [{ k: 'poige', n: 120 }, { k: 'loe', n: 20 }], osad: [[['osav', 1]], [['liik', .4]]], kust: ['viinakook', 'laev', 'laskur', 'koerakoon'],
  omanik: 'The soldier stayed behind and learned the language. His first word was “bread”.', pilt: 'kulunud sõdurimusket sinikollase räbala ja puust ristiga päral' });
N('hobenoobi', { n: 'Silver Button Gun', b: 'pyss2', al: 23, m: [['kahjup', .9], ['raha', 1], ['vsEliit', 1]], p: [[50, 1], [65, 1], [85, 1]],
  teod: [{ k: 'raha', n: 1500 }, { k: 'tapa', t: ['peegelneid'], n: 15 }], osad: [[['vsLoom', 1]], [['krit', 1]]], kust: ['tuhaparun', 'laev', 'laskur'],
  omanik: 'When the bullets ran out, they fired coat buttons. The coat still hangs open.', pilt: 'püss, mille pära on ääristatud hõbenööpidega, kaks nööpi puudu' });
/* ================= Nuga ================= */
N('rebasehammas', { n: 'Rebase’s Fang', b: 'nuga1', al: 5, m: [['osav', 1], ['krit', 1], ['taast', .8]], p: [[1, -35], [1, -30], [1, -25]], pesi: 1,
  teod: [{ k: 'loits', osk: ['hundirauad', 'vorguheide', 'torvapada', 'pyssirohi'], n: 80 }, { k: 'mark', id: 'tammiku', n: 1 }], osad: [[['kestus', .8]], [['krit', .8]]], kust: ['labidamees', 'kelder', 'marukoer'],
  omanik: 'The wedding knife of Leenu of Rebase. It cut bread for three days.', pilt: 'väike kõver nuga nagu rebasehammas, luust käepidemel punane pulmapael ja konksu kujuline märk' });
/* ================= Saud ================= */
N('pihlakakepp', { n: 'Staff of the Pihlaka Family', b: 'sau2', al: 8, m: [['pikneK', 1], ['piknep', .8], ['vagi', 1]], p: [[3], [4.5], [6.5]],
  teod: [{ k: 'loits', osk: ['piksenool'], n: 120 }, { k: 'ala', ala: ['hiis'], n: 50 }], osad: [[['tark', 1]], [['krit', 1]]], kust: ['suurtamm', 'kabel', 'tuulispask'],
  omanik: 'The last thing left of the accused family. The court forgot it in the corner.', pilt: 'pihlakane kepp punaste marjadega, kooresse lõigatud pereliikmete kriipsud, otsas väike välk' });
N('rehetuli', { n: 'Barn Fire', b: 'sau1', al: 4, m: [['tuliK', 1], ['tulip', 1], ['polet', 1]], p: [[3, 45], [3, 60], [4, 75]],
  teod: [{ k: 'st', st: 'polet', n: 150 }, { k: 'kiire', n: 15, s: 10 }], osad: [[['ala', 1]], [['loitsuk', .9]]], kust: ['kelder', 'vanapaike', 'virvatuli'],
  omanik: 'One spark of this burned down a whole farm. The spark survived.', pilt: 'söestunud pirruhoidja kujuline sau, hargis põleb väike rahulik säde' });
N('raastaalune', { n: 'Under the Eaves', b: 'sau1', al: 8, m: [['kylmK', 1], ['kylmp', 1], ['vagiT', .8]], p: [[2.5, 28], [3, 38], [3.5, 50]],
  teod: [{ k: 'st', st: 'jaat', n: 60 }, { k: 'puutumatu', n: 30 }], osad: [[['jaat', 1]], [['oskm', 1, 'jaanool', 'lask']]], kust: ['roosaar', 'ussikuningas', 'nakk'],
  omanik: 'Someone waited under the eaves all winter. The icicles have his face.', pilt: 'kepp nagu räästa serv, küljes rida rippuvaid jääpurikaid' });
N('karjusekepp', { n: 'The Old Shepherd’s Staff', b: 'sau3', al: 14, m: [['kaaslK', 1], ['kaaslE', 1], ['hingp', .8]], p: [[2, 12], [2, 17], [3, 24]], pesi: 1,
  teod: [{ k: 'tapa', t: ['marukoer', 'libahunt'], n: 40 }, { k: 'mark', id: 'karja', n: 1 }], osad: [[['vagi', 1]], [['elu', 1]]], kust: ['hundikoobas', 'suurtamm', 'marukoer'],
  omanik: 'The shepherd knew every sheep by name. The sheep knew his.', pilt: 'pikk konksotsaga karjusekepp, küljes väikesed vasest lambakellad ja villatutid' });
N('kolmussi', { n: 'Staff of Three Snakes', b: 'sau2', al: 12, m: [['myrkK', 1], ['myrkp', 1], ['taast', .6]], p: [[3, 42, 0], [3.5, 48, 0], [4, 50, 6]],
  teod: [{ k: 'tapa', t: ['rastik'], n: 40 }, { k: 'boss', id: 'ussikuningas', n: 1 }], osad: [[['myrgi', 1]], [['kestus', .7]]], kust: ['ussikuningas', 'rastik'],
  omanik: 'Boiled from three vipers. A fourth came to watch.', pilt: 'sau, mille ümber keerduvad kolm kuivatatud rästikut, pead üleval koos' });
/* ================= Sirbid ================= */
N('kuusirp', { n: 'Moon Sickle', b: 'sirp1', al: 5, m: [['eluT', 1], ['kahjup', 1], ['vagiTap', .8]], p: [[25, 5], [30, 7], [36, 9]],
  teod: [{ k: 'ravi', n: 2000 }, { k: 'tapa', t: ['virvatuli'], n: 40 }], osad: [[['loitsuk', .8]], [['elu', 1]]], kust: ['labidamees', 'suurtamm', 'kannukoll'],
  omanik: 'The healer gathered herbs only at night, so that the sick would not see what she was picking.', pilt: 'hõbedane sirp nagu noorkuu, tera küljes värsked rohelised ürdid' });
N('ammaemand', { n: 'The Midwife’s Sickle', b: 'sirp2', al: 16, m: [['elup', 1], ['loitsuk', 1], ['eluTap', .9], ['kahjup', .7]], p: [[120, 35], [105, 45], [90, 60]],
  teod: [{ k: 'tase', n: 2 }, { k: 'tapa', n: 400, tekst: 'Send 400 souls on their way' }], osad: [[['tark', 1]], [['vkoik', 1]]], kust: ['kabel', 'vanapaike', 'nimetu'],
  omanik: 'It cut four hundred navel cords and told every child its name. It never got one wrong.', pilt: 'väike puhas terassirp, käepide mähitud valge linase ribaga, nööril nimekriipsud' });
/* ================= Raamatud ja laternad ================= */
N('veeraamat', { n: 'The Book Read Underwater', b: 'raamat1', al: 10, m: [['vagi', 1], ['loitsuk', .8], ['kylmp', .7]], p: [[4, 15], [4, 35], [3, 50]],
  teod: [{ k: 'tapa', t: ['uppunu'], n: 40 }, { k: 'loits', n: 500 }], osad: [[['vagiT', 1]], [['tark', 1]]], kust: ['ussikuningas', 'veski', 'uppunu'],
  omanik: 'A prayer book that drowned with its congregation. The ink ran and found new words.', pilt: 'veest paisunud raamat, lehed lainelised, tint voolab üle serva sinise joana' });
N('mustraamat', { n: 'The Black Book', b: 'raamat3', al: 22, m: [['hingp', 1], ['vagi', 1], ['ala', .8]], p: [[30, 4], [42, 4], [55, 4]],
  teod: [{ k: 'loits', osk: ['needmine'], n: 80 }, { k: 'tapa', eliit: 1, n: 20 }], osad: [[['oskm', 1, 'needmine', 'ala']], [['taast', 1]]], kust: ['tuhaparun', 'kabel', 'peegelneid'],
  omanik: 'The writer’s name has been scratched out. The scratcher’s name is written down.', pilt: 'must raamat ahelaga, kaanel maha kraabitud nime koht, lehtede vahelt tuleb suitsu' });
N('laevalatern', { n: 'Lantern of the Lost Ship', b: 'latern1', al: 3, m: [{ f: ['valgus', 3] }, ['vkylm', 1], ['vagiT', .8]], p: [[25], [33], [42]],
  teod: [{ k: 'kirst', n: 20 }, { k: 'tapa', t: ['nakk'], n: 30 }], osad: [[['vagi', 1]], [['krit', 1]]], kust: ['laev', 'ussikuningas', 'uppunu'],
  omanik: 'The ship went down with its lantern burning. The lantern was the last to go out.', pilt: 'suur roheliseks tõmbunud laevalatern, klaasis merevesi ja selle sees põleb leek' });
N('virvalatern', { n: 'Will-o’-the-Wisp Lantern', b: 'latern2', al: 8, m: [['tuliK', 1], ['kaaslK', 1], ['vagi', .8]], p: [[1, 60], [1, 85], [2, 75]],
  teod: [{ k: 'tapa', t: ['virvatuli'], n: 25 }, { k: 'samm', n: 4000, tekst: 'Walk 4000 steps with the lantern' }], osad: [[['valgus', 1]], [['loitsuk', 1]]], kust: ['roosaar', 'ussikuningas', 'virvatuli'],
  omanik: 'A child caught a will-o’-the-wisp and promised to let it go after showing it to Mother.', pilt: 'väike klaaspurk-latern nööriga, sees sinine virvatuli, millel on nägu' });
/* ================= Peakatted ================= */
N('pruudikroon', { n: 'The Bridal Crown Never Given', b: 'pea2', raskus: 1, al: 10, m: [['elu', 1], ['vkoik', 1], ['omad', .8]], p: [[15], [12], [9]], pesi: 2,
  teod: [{ k: 'puutumatu', n: 20 }, { k: 'side', liik: 'abielu', n: 1 }], osad: [[['eluT', 1]], [['kaitsep', 1]]], kust: ['kabel', 'labidamees', 'leinaja'],
  omanik: 'The bride got as far as the church door. From there the crown went on alone.', pilt: 'kõrge pärlite ja paeltega pruudikroon, paelad pleekinud, üks pärlirida katki' });
N('kolmetalve', { n: 'Cap of Three Winters', b: 'pea2', raskus: 1, al: 10, m: [['vkylm', 1.3], ['elu', 1], ['visa', .8]], p: [[6, 20], [9, 30], [13, 40]],
  teod: [{ k: 'pihta', liik: 'kylm', n: 50 }, { k: 'tase', n: 3 }], osad: [[['kaitse', 1]], [['taast', 1]]], kust: ['ussikuningas', 'vanapaike', 'nakk'],
  omanik: 'For three winters it never came off. By the fourth there was no one left to take it off.', pilt: 'härmas karvamüts, kõrvaklapid jääs kinni, kolm kihti villa' });
N('katkunokk', { n: 'The Plague Doctor’s Beak', b: 'pea3', raskus: 1, al: 5, m: [{ f: ['vmyrk', 75] }, ['myrkp', .8], ['xp', .7]], p: [[3, 60], [4, 85], [5, 115]],
  teod: [{ k: 'tapa', t: ['rott'], n: 60 }, { k: 'st', st: 'myrk', n: 150 }], osad: [[['myrgi', 1]], [['elu', 1]]], kust: ['laev', 'labidamees', 'rott'],
  omanik: 'The doctor came on the last ship and stayed. The beak is full of herbs that did not help.', pilt: 'nahast katkuarsti mask pika nokaga, klaasist silmad, ninasõõrmetest paistab kuivanud ürte' });
N('mardimask', { n: 'Mummer’s Mask', b: 'pea1', raskus: 1, al: 6, m: [['raha', 1], ['krit', .8], ['elu', .7]], p: [[30, 3, 1, 35], [40, 3.5, 1.5, 50], [50, 4, 2, 70]],
  teod: [{ k: 'raha', n: 1200 }, { k: 'st', st: 'hirm', n: 100 }], osad: [[['liik', .4]], [['leid', 1]]], kust: ['viinakook', 'labidamees', 'kondine'],
  omanik: 'On St Martin’s Day 1709 the whole village laughed. On the next one, no one came round.', pilt: 'tohust mardisandi mask, takune habe, suu naerab liiga laialt, põskedel tahm' });
N('hundinahk', { n: 'Wolfskin', b: 'pea2', raskus: 2, al: 17, m: [['eluI', .8], ['kiirus', .6], ['elu', .8]], p: [[25, 10], [21, 12], [17, 14]],
  teod: [{ k: 'tapa', liik: 'loom', n: 100 }, { k: 'vagi', n: 10, tekst: 'Turn into a wolf 10 times' }], osad: [[['joud', .7], ['osav', .7], ['tark', .7]], [['liik', .5]]], kust: ['hundikoobas', 'suurtamm', 'libahunt'],
  omanik: 'The master of Hundi farm put it on once, as a joke.', pilt: 'hundinahast peakate koos hundi pea ja hammastega, silmaaugud tühjad' });
N('ussikroon', { n: 'The Serpent King’s Crown', b: 'pea4', raskus: 1, al: 13, m: [['vmyrk', 1], ['myrkK', 1], ['omad', 1]], p: [[1, 60], [2, 65], [2, 100]],
  teod: [{ k: 'loe', n: 15 }, { k: 'hyya', id: 'ussikuningas', n: 1, tekst: 'Call the Serpent King by his right name' }], osad: [[['kaaslK', 1]], [['vkoik', 1]]], kust: ['ussikuningas', 'rastik'],
  omanik: 'Stolen from the bog. The bog has not forgotten.', pilt: 'kuldne kroon kokku põimunud rästikutest, silmadeks väikesed granaadid, raba patina' });
/* ================= Rüüd ================= */
N('surisark', { n: 'Someone’s Burial Shirt', b: 'ryy1', raskus: 1, al: 5, m: [['vsKoolnu', 1], ['vhing', 1], ['elu', 1]], p: [[50], [80], [120]],
  teod: [{ k: 'tapa', liik: 'koolnu', n: 120 }, { k: 'surm', n: 1 }], osad: [[['vaist', 1]], [['elup', 1]]], kust: ['labidamees', 'kodukaija', 'leinaja'],
  omanik: 'The shirt was finished, the name was never sewn on. The dead take its wearer for one of their own.', pilt: 'pikk valge linane surisärk, rinnal pooleli tikitud nimi, nõel rippumas' });
N('vahtmeister', { n: 'The Watch Sergeant’s Armour', b: 'ryy5', raskus: 3, al: 24, m: [['kaitsep', 1], ['vahem', .8], ['visa', 1]], p: [[5], [7], [9.5]],
  teod: [{ k: 'pihta', n: 300 }, { k: 'tapa', t: ['laskur'], n: 40 }], osad: [[['okas', 1]], [['joud', 1]]], kust: ['tuhaparun', 'laskur', 'sulevaht'],
  omanik: 'One man was left of the watch. He stood on, because no one told him to stop.', pilt: 'must rinnaturvis kollase lindiga, täis kuulimõlke, ükski neist ei lähe läbi' });
N('pahupidi', { n: 'Inside-Out Fur Coat', b: 'ryy3', raskus: 2, al: 15, m: [['vkoik', 1], ['elu', 1], ['eluT', .7]], p: [[20, 5, 8], [28, 5, 6], [38, 6, 5]],
  teod: [{ k: 'ala', ala: ['mets'], n: 60 }, { k: 'vagi', n: 60, tekst: 'Turn 60 bad effects into good ones' }], osad: [[['taast', 1]], [['kaitsep', 1]]], kust: ['suurtamm', 'luupainaja'],
  omanik: 'If you lose your way in the forest, turn your coat inside out. This man did, and found another forest.', pilt: 'pahupidi keeratud lambanahkne kasukas, karv väljas, õmblused ja paigad nähtaval' });
N('hirmutis', { n: 'The Scarecrow’s Coat', b: 'ryy2', raskus: 1, al: 4, m: [['elu', 1], ['vkylm', .7], ['kritk', .8]], p: [[1.5, 80], [1.3, 115], [1, 160]],
  teod: [{ k: 'tapa', t: ['kaaren'], n: 60 }, { k: 'vagi', n: 40, tekst: 'Strike 40 times without moving' }], osad: [[['krit', 1]], [['vaist', 1]]], kust: ['labidamees', 'roosaar', 'kaaren'],
  omanik: 'It stood in the field longer than the farmer did. The ravens got used to both.', pilt: 'räbaldunud must kuub ristpuu otsas, varrukatest tuleb õlgi, nööbiaugus kaarnasulg' });
N('tuhakuub', { n: 'Coat of Ash', b: 'ryy4', raskus: 2, al: 25, m: [['vtuli', 1.2], ['tulip', 1], ['elu', .8]], p: [[40, 60], [60, 85], [80, 115]],
  teod: [{ k: 'pihta', liik: 'tuli', n: 60, tekst: 'Stand in fire until you have been burned 60 times' }, { k: 'ala', ala: ['rauakoda'], n: 60 }], osad: [[['tuliK', 1]], [['liik', .5]]], kust: ['tuhaparun', 'soekoll'],
  omanik: 'The ironworks boy slept in it in front of the furnace. The coat learned to get along with fire.', pilt: 'tuhahall nahast kuub, serv hõõgub ja pudeneb tuhaks, aga ei saa otsa' });
/* ================= Kindad (mitmus) ================= */
N('paariline', { n: 'Its Pair Is Lost', b: 'kindad1', al: 11, m: [['omad', 1], ['vkoik', .6], ['elu', .6]], p: [[60], [80], [100]],
  teod: [{ k: 'raagi', npc: 'ell', n: 1, tekst: 'Talk to Ell while wearing the glove' }, { k: 'leid', h: 2, liik: 'sormus', n: 3 }], osad: [[['krit', .8]], [['kiirus', .7]]], kust: ['vanapaike', 'veski', 'nimetu'],
  omanik: 'One glove is here. The other hangs on Ell’s wall, and that one has a name.', pilt: 'üksainus kootud kirikinnas, punavalge tähekiri, paarilise koht tühi' });
N('seitsmestytar', { n: 'The Seventh Daughter’s Gloves', b: 'kindad1', al: 5, m: [['kiirus', .7], ['krit', .8], ['elu', .6]], p: [[5, 7], [6.5, 7], [8, 7]], pesi: 1,
  teod: [{ k: 'kiire', n: 7, s: 7 }, { k: 'mark', id: 'kadaka', n: 1 }], osad: [[['vkoik', .9]], [['eluL', 1]]], kust: ['suurtamm', 'labidamees', 'marukoer'],
  omanik: 'The youngest daughter of Kadaka farm was always the last to get gloves, and in the end she knitted her own.', pilt: 'väikesed peened kirikindad, seitse eri värvi triipu, sõrmeotsad kulunud' });
N('vargakapp', { n: 'Thief’s Paw', b: 'kindad2', al: 20, m: [['krit', 1], ['raha', 1], ['osav', .8]], p: [[25, 4], [33, 5], [42, 7]],
  teod: [{ k: 'kirst', n: 25 }, { k: 'krit', n: 250 }], osad: [[['kritk', 1]], [['kiirus', .8]]], kust: ['tuhaparun', 'viinakook', 'koerakoon'],
  omanik: 'Tõnis’s brother wanted to buy himself free from the manor. The money was the manor’s.', pilt: 'must õhukesest nahast kinnas, sõrmeotsad lõigatud, peo sees hõbetaaler' });
N('jaasormed', { n: 'The Ice Fisherman’s Gloves', b: 'kindad1', al: 9, m: [['kylmK', 1], ['vkylm', 1], ['elu', .6]], p: [[10, 1.5], [8, 1.7], [6, 2]],
  teod: [{ k: 'st', st: 'jaat', n: 80 }, { k: 'tapa', t: ['nakk'], n: 30 }], osad: [[['kylmp', 1]], [['kiirus', .8]]], kust: ['roosaar', 'ussikuningas', 'nakk'],
  omanik: 'He went on sitting at the hole even when the line had long since frozen in.', pilt: 'labakindad, mis on üleni jäätunud, sõrmede vahel õngenöör' });
/* ================= Saapad (mitmus) ================= */
N('viimanesonum', { n: 'Boots of the Last Message', b: 'saapad1', al: 4, m: [['liik', 1.3], ['vaist', .8], ['elu', .6]], p: [[60], [80], [105]],
  teod: [{ k: 'samm', n: 5000, tekst: 'Run 5000 steps in these boots' }, { k: 'alad', n: 8 }], osad: [[['taast', 1]], [['krit', .8]]], kust: ['labidamees', 'laev', 'marukoer'],
  omanik: 'The boy ran ahead of the plague, shouting. Doors were shut, on him too.', pilt: 'väikesed läbi kulunud tallaga saapad, sääre vahel kokku volditud kiri' });
N('yleveekaija', { n: 'Water-Walker', b: 'saapad2', al: 9, m: [['liik', 1], ['vkylm', 1], ['eluT', .7], { f: ['vesi', 1] }], p: [[2.5, 32], [3, 44], [4, 58]],
  teod: [{ k: 'samm', pind: 'vesi', n: 300, tekst: 'Walk 300 steps on water' }, { k: 'tapa', t: ['mudakoll'], n: 15 }], osad: [[['elu', 1]], [['kylmp', 1]]], kust: ['roosaar', 'ussikuningas', 'mudakoll'],
  omanik: 'The bog-keeper crossed water as if it were his own yard. Once he could not be bothered to look for the boardwalk, and it stayed that way.', pilt: 'laiad kasetohust ja nahast rabasaapad, talla all õhuke jää' });
N('kolmood', { n: 'Shoes Danced for Three Nights', b: 'saapad2', al: 16, m: [['liik', 1], ['vaist', 1], ['taast', .5]], p: [[3, 150, 3], [3, 215, 3.4], [3, 300, 3.8]],
  teod: [{ k: 'poige', n: 150 }, { k: 'vagi', n: 30, tekst: 'Whirl 30 times' }], osad: [[['kahjup', .3]], [['kiirus', .6]]], kust: ['viinakook', 'vanapaike', 'peegelneid'],
  omanik: 'The last dancer at the swing. The first night there was a fiddler, the second night there were listeners, the third night only the shoes.', pilt: 'punased tantsukingad hõbedaste pannaldega, tallad täiesti läbi' });
N('raudkannad', { n: 'Iron Heels', b: 'saapad3', al: 7, m: [['kaitse', 1.2], ['elu', .8], ['liik', .6]], p: [[4, 65, 2.4], [4, 90, 2.6], [3.5, 120, 2.8]],
  teod: [{ k: 'samm', n: 4000 }, { k: 'sulata', n: 15 }], osad: [[['vahem', .8]], [['aegl', 1]]], kust: ['saht', 'veski', 'raudkratt'],
  omanik: 'The smith’s first piece of work. Too heavy to wear and too good to throw away.', pilt: 'kohmakad raudtaldadega saapad, needid viltu, all pragunenud maa' });
/* ================= Vööd ================= */
N('naljavoo', { n: 'Hunger Belt', b: 'voo1', al: 4, m: [['eluTap', .9], ['joud', .5], ['osav', .5], ['tark', .5]], p: [[2], [2.6], [3.4]],
  teod: [{ k: 'joogita', n: 99 }, { k: 'bossjoogita', n: 1 }], osad: [[['elu', 1]], [['eluT', 1]]], kust: ['kelder', 'labidamees', 'kondine'],
  omanik: 'Nine extra holes have been made in the belt. The last one with a nail.', pilt: 'kitsas nahkvöö, mille otsas on üheksa ebaühtlast lisaauku, pannal lõtv' });
N('poolikvoo', { n: 'The Unfinished Patterned Belt', b: 'voo2', al: 10, m: [['omad', .8], ['elu', .8]], p: [[1], [1.4], [2]],
  teod: [{ k: 'alad', n: 7 }, { k: 'koo', n: 3 }], osad: [[['vkoik', .8]], [['vagi', .8]]], kust: ['veski', 'suurtamm', 'leinaja'],
  omanik: 'The weaver went to see who was knocking. The yarn is still running.', pilt: 'pooleldi kootud kirivöö, lahtine ots lõngadega, muster muutub otsa poole' });
N('kellanoor', { n: 'Bell Rope', b: 'voo1', al: 7, m: [['uim', .8], ['elu', 1], ['kahjup', .3]], p: [[1, 4], [2, 5], [3, 6]],
  teod: [{ k: 'st', st: 'uim', n: 100 }, { k: 'tapa', liik: 'nimetu', n: 60 }], osad: [[['kaitsep', .9]], [['ala', .9]]], kust: ['kabel', 'labidamees', 'kondine'],
  omanik: 'The bell-ringer pulled it until no one came any more. Then he pulled it a little longer.', pilt: 'jäme kanepist kellanöör vööks seotud, otsas tutt ja vasest rõngas' });
N('ussinahkne', { n: 'Snakeskin Belt', b: 'voo3', al: 12, m: [['vmyrk', 1], ['elu', 1], ['vaist', .7]], p: [[60, 1.5], [50, 2], [38, 2.5]],
  teod: [{ k: 'vagi', n: 10, tekst: 'Shed your skin 10 times' }, { k: 'tapa', t: ['rastik'], n: 50 }], osad: [[['eluT', 1]], [['vkoik', 1]]], kust: ['ussikuningas', 'rastik'],
  omanik: 'A gift from the bog. The bog does not give, it trades.', pilt: 'siksakmustriga rästikunahast vöö, pandlaks kullatud ussipea' });
/* ================= Sõled ================= */
N('koidusolg', { n: 'The Great Brooch of Koidu', b: 'solg3', al: 3, m: [['vagi', 1], ['eluT', .7], ['vkoik', .5]], p: [[16, 7, 8], [22, 6, 12], [28, 5, 18]], pesi: 1,
  teod: [{ k: 'loits', n: 300 }, { k: 'mark', id: 'koidu', n: 1 }], osad: [[['vagiT', 1]], [['elu', 1]]], kust: ['veski', 'labidamees', 'leinaja'],
  omanik: 'The village’s last wedding was held under this brooch. The bride left it for safekeeping, until the next one comes.', pilt: 'suur hõbedane kuhiksõlg päikesekiirte ja lehtedega, keskel soe kuma' });
N('pisarasolg', { n: 'Brooch of Tears', b: 'solg1', al: 6, m: [['eluT', 1], ['jook', 1], ['elu', .6]], p: [[120, 250], [170, 350], [240, 500]],
  teod: [{ k: 'ravi', n: 3000 }, { k: 'tapa', t: ['leinaja'], n: 30 }], osad: [[['eluTap', 1]], [['kritk', .9]]], kust: ['labidamees', 'leinaja'],
  omanik: 'Melted from mourning silver. Everyone gave what they had: a ring, a spoon, a button.', pilt: 'pisarakujuline hõbesõlg, pind ebaühtlane, sees paistab sulamata nööbi serv' });
N('paadimeheraha', { n: 'The Boatman’s Coin', b: 'solg2', al: 20, m: [['raha', 1.4], ['vkylm', .8], ['elup', .8]], p: [[500, 40], [400, 50], [300, 60]],
  teod: [{ k: 'raha', n: 3000 }, { k: 'vagi', n: 1, tekst: 'Buy yourself out of death once' }], osad: [[['vhing', 1]], [['leid', 1]]], kust: ['laev', 'vanapaike', 'uppunu'],
  omanik: 'Those who did not pay were left on the shore. Of those who paid, nothing has been heard.', pilt: 'auguga must münt nahkpaelal, ühel poolel paat, teine pool sile' });
N('silmakivi', { n: 'Eye Stone', b: 'solg2', al: 15, m: [['krit', 1], ['leid', .7], ['valgus', 1]], p: [[8, 1, 25], [7, 1, 35], [6, 2, 45]],
  teod: [{ k: 'krit', n: 200 }, { k: 'tapa', t: ['luupainaja'], n: 30 }], osad: [[['vaist', .8]], [['kritk', 1]]], kust: ['kabel', 'suurtamm', 'luupainaja'],
  omanik: 'Through the hole you can see what is not there. Or what is.', pilt: 'sile hall rannakivi loomuliku auguga, nööriga kaelas, august paistab teine valgus' });
/* ================= Sõrmused ================= */
N('kaksantud', { n: 'The Ring Given Twice', b: 'sormus1', al: 4, w: 2.2, m: [['kahjup', .3], ['elu', .8], ['krit', .6]], p: [[100], [100], [100]],
  teod: [{ k: 'raagi', npc: 'viiu', n: 1, tekst: 'Talk to Viiu while wearing the ring' }, { k: 'paar', n: 100 }], osad: [[['eluT', .8]], [['kiirus', .7]]], kust: ['labidamees', 'veski', 'leinaja'],
  omanik: 'The first bride gave the ring back. The second never asked why it was so warm.', pilt: 'lihtne laulatussõrmus, sees kaks nime, esimene läbi kriipsutatud' });
N('hobunael', { n: 'Horseshoe Nail', b: 'sormus1', al: 5, m: [['leid', .9], ['raudK', .5], ['raha', .6]], p: [[100], [88], [70]],
  teod: [{ k: 'leid', h: 2, n: 15 }, { k: 'kirst', n: 30 }], osad: [[['elu', .8]], [['krit', .9]]], kust: ['viinakook', 'vanapaike', 'koerakoon'],
  omanik: 'Forged from a single nail. The horse never knew that it had brought luck.', pilt: 'hobuserauanaelast painutatud sõrmus, naelapea peal väike rist' });
N('jarvejaa', { n: 'Ring from the Lake Ice', b: 'sormus2', al: 11, m: [['kylmK', .55], ['jaat', .7], ['vkylm', 1]], p: [[38, 2.5], [50, 2.8], [64, 3.2]],
  teod: [{ k: 'st', st: 'jaat', n: 80 }, { k: 'pihta', liik: 'kylm', n: 60 }], osad: [[['kylmp', .9]], [['kritk', .9]]], kust: ['ussikuningas', 'veski', 'nakk'],
  omanik: 'Found inside the lake ice. The finger was still in it.', pilt: 'hõbesõrmus läbipaistvas jäätükis, jää sees õhumullid' });
N('verevend', { n: 'Blood Brother’s Ring', b: 'sormus2', al: 15, m: [['kaaslK', 1], ['kaaslE', .8], ['elu', .7]], p: [[8, 20], [11, 28], [15, 40]],
  teod: [{ k: 'tapa', eliit: 1, n: 12 }, { k: 'tapa', boss: 1, n: 2 }], osad: [[['eluI', .5]], [['kahjup', .3]]], kust: ['tuhaparun', 'hundikoobas', 'laskur'],
  omanik: 'Two friends cut the same wound into their palms. One came back, with both wounds on him.', pilt: 'kahest põimunud ribast sõrmus, üks hõbe, teine tumepunane vask' });
N('tuhasormus', { n: 'Ring Found in the Ashes', b: 'sormus2', al: 9, m: [['polet', 1], ['tuliK', .55], ['vtuli', .8]], p: [[55, 2.5], [75, 2.7], [100, 3]],
  teod: [{ k: 'st', st: 'polet', n: 200 }, { k: 'ala', ala: ['talud'], n: 80 }], osad: [[['tulip', .9]], [['ala', .9]]], kust: ['saht', 'tuhaparun', 'soekoll', 'virvatuli'],
  omanik: 'The only thing left of the farm. It is still warm.', pilt: 'mustaks tõmbunud sõrmus tuhahunnikul, sees hõõgub peenike joon' });
N('tyhinimi', { n: 'Ring of the Empty Name', b: 'sormus3', al: 28, m: [['vsEliit', 1], ['vhing', 1], ['omad', .7]], p: [[60], [80], [110]], pesi: 1,
  teod: [{ k: 'tapa', eliit: 1, n: 15 }, { k: 'mark', id: 'tuhja', n: 1 }], osad: [[['krit', .8]], [['oskK', 1]]], kust: ['vanapaike', 'saht', 'nimetu'],
  omanik: 'The ring of Tühja farm. Inside there is a place for a name. It is empty and hungry.', pilt: 'must taevarauast sõrmus, millel on tühi neljakandiline plaat nime jaoks' });

/* ================= Seitse =================
   Kasvavad koos kangelasega (tase on alati kangelase oma). Osa 1: nimetu, osa 2: vägi ärkab, osa 3: nimi. nimetu: nimi enne väljateenimist. */
L.seitse = {
  himot_myts: { n: 'Himot’s Cap', nimetu: 'Nameless Cap', b: 'pea3', raskus: 1, kelle: 'Himot, the hunter', m: [['krit', .7], ['leid', .6], ['elu', .6]], p: [[0], [40], [90]],
    teod: [{ k: 'tapa', liik: 'loom', n: 120 }, { k: 'loe', n: 20 }], osad: [[['valgus', 1]], [['kritk', .9]]],
    omanik: 'One of the Seven wore it in the forest. The cap knows the trail, but will not say whose trail it is.', pilt: 'väga vana ilvesenahkne kütimüts, ääres luust nööbid, üks nöör tähtede jaoks tühi' },
  manivald_ryy: { n: 'Manivald’s Armour', nimetu: 'Nameless Armour', b: 'ryy5', raskus: 3, kelle: 'Manivald, the fighter', m: [['elu', .9], ['kaitsep', .8], ['visa', .7]], p: [[0, 0], [90, 3], [60, 4]],
    teod: [{ k: 'pihta', n: 400 }, { k: 'bossmadal', n: 1 }], osad: [[['vahem', .7]], [['joud', .7], ['osav', .7], ['tark', .7]]],
    omanik: 'One of the Seven stood in front of others in it and did not take one step back.', pilt: 'muinasaegne rõngassärk pronksist õlakettidega, rinnal seitsmest kohast üks tühi' },
  ihalemb_kindad: { n: 'Ihalemb’s Gloves', nimetu: 'Nameless Gloves', b: 'kindad3', kelle: 'Ihalemb, the smith', m: [['raudp', .8], ['kaitse', .7], ['elu', .6]], p: [[0], [8], [15]],
    teod: [{ k: 'sulata', n: 30 }, { k: 'karasta', n: 1 }], osad: [[['kiirus', .6]], [['kahjup', .3]]],
    omanik: 'One of the Seven forged seven things in them. He did not want to make an eighth.', pilt: 'paksud põlenud nahast sepakindad, peopesas hõõguvpunase raua jälg' },
  kaukomeel_saapad: { n: 'Kaukomeel’s Boots', nimetu: 'Nameless Boots', b: 'saapad2', kelle: 'Kaukomeel, the boatman', m: [['liik', 1], ['vkylm', .8], ['vaist', .6]], p: [[0, 0], [15, 4], [30, 3]],
    teod: [{ k: 'alad', n: 12 }, { k: 'samm', n: 8000 }], osad: [[{ f: ['vesi', 1] }], [['taast', .9]]],
    omanik: 'One of the Seven went far in them. One time he should have gone under.', pilt: 'pehmed hülgenahast meresaapad, tald kulumata, sääres soolaviirud' },
  toivelemb_voo: { n: 'Toivelemb’s Belt', nimetu: 'Nameless Belt', b: 'voo2', kelle: 'Toivelemb, the shepherd', m: [['elu', .8], ['kaaslE', .9], ['kaaslK', .6]], p: [[0, 0], [15, 0], [25, 1]],
    teod: [{ k: 'tase', n: 3 }, { k: 'tapa', liik: 'nimetu', n: 80 }], osad: [[['eluT', .9]], [['vkoik', .8]]],
    omanik: 'One of the Seven counted the flock by the knots of this belt. There is one knot too many.', pilt: 'hallist lambavillast punutud vöö, küljes seitse sõlme ja väike luust vile' },
  meelitu_solg: { n: 'Meelitu’s Brooch', nimetu: 'Nameless Brooch', b: 'solg1', kelle: 'Meelitu, the mourner', m: [['vagi', .8], ['eluTap', .8], ['vhing', .8]], p: [[0, 0], [6, 5], [8, 7]],
    teod: [{ k: 'tapa', t: ['leinaja'], n: 40 }, { k: 'mark', n: 10 }], osad: [[['taast', .7]], [['elu', .8]]],
    omanik: 'One of the Seven mourned everyone before they went. Afterwards there would have been no one left to do it.', pilt: 'väike muinasaegne hoburaudsõlg, otstes küünlaleegi kujud, must patina' },
  unne_sormus: { n: 'Unne’s Ring', nimetu: 'Nameless Ring', b: 'sormus2', kelle: 'Unne, the girl', m: [['vkoik', .8], ['leid', .7], ['omad', .9]], p: [[0, 0, 0], [35, 3, 24], [45, 4, 16]],
    teod: [{ k: 'tapa', t: ['luupainaja'], n: 40 }, { k: 'hyya', n: 2 }], osad: [[['eluT', .8]], [['vaist', .8]]],
    omanik: 'One of the Seven was so small that the ring fitted her thumb.', pilt: 'väga väike spiraalne pronkssõrmus, sees kuivanud õis' }
};
for (const id in L.seitse) { L.seitse[id].id = id; L.seitse[id].seitse = 1; L.seitse[id].al = 1; }

/* ================= Kellegi mantel =================
   Kui kangelane andis lõpus oma nime ära, pärivad selle järgmised kangelased. Kasvab koos kandjaga nagu Seitse. */
L.eriesemed = {
  kellegimantel: { id: 'kellegimantel', n: 'Someone’s Cloak', b: 'ryy2', raskus: 1, al: 1, kasvab: 1, m: [['omad', 1], ['xp', 1.6], ['elu', 1], ['vkoik', .9]], p: [[.4, 20], [.5, 25], [.6, 30]],
    teod: [{ k: 'tapa', liik: 'nimetu', n: 60 }, { k: 'hyya', n: 3 }], osad: [[['eluT', 1]], [['taast', 1]]], kust: [],
    omanik: 'There is a name tag inside, and on the tag there are three dashes. Someone wore it before you and gave away everything they had.', pilt: 'pikk hall kulunud mantel, krae sees nimesilt, millel on nime asemel kolm kriipsu' }
};

/* ================= Pärandid =================
   osad: mitu tükki → [[mod, kordaja]…], eri: täiskomplekti vägi. tykid: id → { n, b, m, lause, pilt } */
L.komplektid = {
  seitse: { n: 'The Seven', klass: null, lugu: 'Seven islanders gave their names to seven things.', osad: { 2: [['elup', .8]], 3: [['omad', .8]], 5: [['oskK', 1]] }, taisosa: 7, eri: ['par_seitsmesulg', 7], tykid: L.seitse },
  tammikuvennad: { n: 'The Tammiku Brothers', klass: 'sulane', al: 6, lugu: 'Three brothers were conscripted on the same morning.', osad: { 2: [['kahjup', .5], ['elup', .8]] }, taisosa: 3, eri: ['par_vennad', 50, 12, 40, 110], tykid: {
    tammiku_kirves: { n: 'Mart’s Axe', b: 'kirves2', m: [['kahjup', 1], ['joud', 1], ['kiirus', .6]], lause: 'Mart left the axe on the block. When he came back, he did not recognise it.', pilt: 'tubli raiekirves pakul, varrel kolmhargi kujuline peremärk' },
    tammiku_myts: { n: 'Jaak’s Cap', b: 'pea2', m: [['elu', 1], ['visa', .8], ['vkylm', .8]], lause: 'Jaak threw his cap back from the cart, so that his mother would have something to wash.', pilt: 'sinine kootud talumehe müts tutiga, puhas ja tühi' },
    tammiku_pastlad: { n: 'Hans’s Shoes', b: 'saapad1', m: [['liik', 1], ['elu', .7], ['joud', .7]], lause: 'Hans was wearing his wedding shoes. They never had time to wear out.', pilt: 'uued valged pulmapastlad punaste paeltega, serval tee muda' } } },
  kadakatytred: { n: 'The Kadaka Daughters', klass: null, al: 9, lugu: 'Seven sisters and not one glove to spare.', osad: { 2: [['kiirus', .8], ['loitsuk', .8]], 3: [['krit', 1], ['vkoik', .8]] }, taisosa: 4, eri: ['par_seitse', 7, 7, 40], tykid: {
    kadaka_kindad: { n: 'Gloves of the Seven Pairs', b: 'kindad1', m: [['kiirus', .8], ['krit', .8], ['vkylm', .8]], lause: 'Fourteen gloves, seven pairs. Here is one of them.', pilt: 'paar kirikindaid reha-mustriga, eri värvi pöidlad' },
    kadaka_voo: { n: 'The Sisters’ Belt', b: 'voo2', m: [['elu', 1], ['omad', .8]], lause: 'Each of them wove one row and passed it on.', pilt: 'pikk kirivöö, mille iga lõik on eri käega kootud' },
    kadaka_solg: { n: 'The Eldest Sister’s Brooch', b: 'solg2', m: [['elu', .7], ['vagi', .7], ['vkoik', .8]], lause: 'The eldest sister passed it on when she went to Männi. The brooch came back the long way round.', pilt: 'hõbesõlg seitsme väikese kiviga ringis' },
    kadaka_saapad: { n: 'The Youngest Sister’s Shoes', b: 'saapad2', m: [['liik', 1], ['vaist', .8]], lause: 'Worn by six sisters. The sole is the seventh’s.', pilt: 'mitu korda paigatud nahkkingad, iga paik eri värvi' } } },
  meremehed: { n: 'The Men of Mere', klass: null, al: 8, lugu: 'Three men were lost in one storm.', osad: { 2: [['vkylm', 1], ['kylmp', 1], ['elup', .5]] }, taisosa: 3, eri: ['par_torm', 12, 160, 5], tykid: {
    mere_kuub: { n: 'Storm Coat', b: 'ryy3', m: [['vkylm', 1.2], ['elu', 1], ['kaitse', .8]], lause: 'Tarred so that the water would not get in. It never got out either.', pilt: 'tõrvatud purjeriidest kuub kapuutsiga, nööpideks puupulgad' },
    mere_saapad: { n: 'The Boatman’s Boots', b: 'saapad2', m: [['liik', .9], ['vkylm', .8], ['eluT', .8]], lause: 'Found on the shore side by side, toes towards the sea.', pilt: 'kõrged vettinud kalamehesäärikud, sees liiv' },
    mere_sormus: { n: 'Anchor Ring', b: 'sormus1', m: [['kylmK', .55], ['elu', .8], ['visa', .8]], lause: 'Three rings were made from one link of an anchor chain. Two are at the bottom.', pilt: 'raske raudsõrmus ankru kujutisega' } } },
  veskimolder: { n: 'The Veski Miller', klass: 'sulane', al: 11, lugu: 'The miller weighed it wrong, and he knew it.', osad: { 2: [['kaitsep', 1]], 3: [['elup', 1], ['vahem', .8]] }, taisosa: 4, eri: ['par_veskikivid', 2, 45, 12], tykid: {
    veski_koot: { n: 'Scale Beam', b: 'koot2', m: [['kahjup', 1], ['uim', 1], ['visa', .8]], lause: 'The beam is true. The weight was wrong.', pilt: 'pikk puust kaalukang, otsas ketiga raske kaaluviht' },
    veski_myts: { n: 'Floury Cap', b: 'pea1', m: [['elu', 1], ['eluT', .8]], lause: 'The flour will not come out. Neither will the guilt.', pilt: 'kokku vajunud valge möldrimüts, millest tolmab jahu' },
    veski_kindad: { n: 'Sack-Carrier’s Gloves', b: 'kindad2', m: [['okas', .8], ['joud', .8], ['kaitse', .8]], lause: 'They lifted the sack onto the scales, and one finger always stayed on the sack.', pilt: 'rasked nahast labakindad jahuste peopesadega' },
    veski_voo: { n: 'Sack String', b: 'voo1', m: [['elu', .8], ['kaitse', .8], ['raha', .8]], lause: 'It ties up whatever was left over.', pilt: 'jäme kotinöör pliist plommiga' } } },
  luigelaulja: { n: 'The Luige Singer', klass: 'noid', al: 10, lugu: 'The singer who could not read.', osad: { 2: [['vagiT', 1], ['vagi', .6]], 3: [['loitsuk', 1]] }, taisosa: 4, eri: ['par_laul', 3, 6, 35], tykid: {
    luige_laulik: { n: 'The Luige Songbook', b: 'raamat2', m: [['vagi', 1], ['loitsuk', 1]], lause: 'The singer could not read. It was easier to breathe with the book there.', pilt: 'väike valge kaanega laulik, kaanel ess-kujuline luik' },
    luige_tanu: { n: 'The Singer’s Bonnet', b: 'pea1', m: [['tark', 1], ['vagiT', .8], ['elu', .6]], lause: 'Tied under the chin. That way the voice does not tremble.', pilt: 'valge pitsäärega linane tanu paeltega' },
    luige_solg: { n: 'Swan Brooch', b: 'solg2', m: [['vagi', .7], ['taast', .8], ['eluT', .7]], lause: 'The swan is looking back.', pilt: 'hõbesõlg, mille kaar on painutatud luigekael' },
    luige_kuub: { n: 'White Coat', b: 'ryy2', m: [['vkoik', .8], ['elu', .8], ['vagi', .6]], lause: 'Worn at weddings and funerals. By the end there was no time to take it off in between.', pilt: 'pikk valge villane kuub siniste paeltega' } } },
  hundiperemees: { n: 'The Master of Hundi', klass: 'kytt', al: 12, lugu: 'They took him for a werewolf. In the end he began to believe it himself.', osad: { 2: [['liik', .6], ['kaaslE', 1]], 3: [['kaaslK', 1], ['kiirus', .6]] }, taisosa: 4, eri: ['par_kari', 2, 45], tykid: {
    hundi_kasukas: { n: 'The Hundi Fur Coat', b: 'ryy3', m: [['elu', 1], ['vkylm', 1], ['eluI', .5]], lause: 'The fur is on the outside. Only the master wore it like that.', pilt: 'hallist hundinahast kasukas, karv väljas, siksakiga äär' },
    hundi_kindad: { n: 'The Master’s Paws', b: 'kindad2', m: [['kiirus', .8], ['veri', 1], ['osav', .8]], lause: 'The fingertips are worn through. From the inside.', pilt: 'karusnahast kindad, sõrmeotstest küünised välja' },
    hundi_saapad: { n: 'Quiet Shoes', b: 'saapad1', m: [['liik', 1.2], ['vaist', .8]], lause: 'They leave a track, but not a human one.', pilt: 'pastlad, mille talla alla on õmmeldud hundikäpad' },
    hundi_voo: { n: 'Dog Leash', b: 'voo3', m: [['kaaslK', 1], ['kaaslE', 1], ['elu', .7]], lause: 'The leash is whole. The dog left by itself.', pilt: 'lai koerakaelarihm naastudega, vööks pikendatud' } } },
  kirikuteener: { n: 'The Servant of the Church', klass: 'noid', al: 13, lugu: 'The sexton promised that the fire would not go out.', osad: { 2: [['vsKoolnu', 1], ['eluT', .8], ['kestus', .8]] }, taisosa: 3, eri: ['par_hingepalve', 3, 90, 5], tykid: {
    kiriku_latern: { n: 'Eternal Flame', b: 'latern2', m: [['valgus', 1], ['vsKoolnu', 1], ['vagi', .8]], lause: 'The sexton promised it would not go out. The promise is still warm.', pilt: 'rippuv punasest klaasist kirikulamp vaskketiga' },
    kiriku_kuub: { n: 'The Sexton’s Coat', b: 'ryy2', m: [['vhing', 1], ['elu', 1], ['tark', .8]], lause: 'In one pocket there is a communion wafer box, in the other tobacco. Neither is empty.', pilt: 'must lihtne kirikuteenri kuub valge kaelusega, võtmekimp küljes' },
    kiriku_sau: { n: 'Candle Snuffer', b: 'sau2', m: [['hingp', 1], ['vagiTap', 1], ['taast', .6]], lause: 'The handle is long, to reach the highest candles. Now it snuffs things lower down.', pilt: 'pikk vars, otsas messingist kellukese kujuline küünlakustutaja' } } },
  jahiselts: { n: 'The Baron’s Hunting Club', klass: 'kytt', al: 22, lugu: 'The club had thirteen members and one quarry they did not speak of.', osad: { 2: [['krit', .8]], 3: [['kritk', 1]], 4: [['vsEliit', 1], ['vsBoss', 1]] }, taisosa: 5, eri: ['par_trofee', 3, 30], tykid: {
    jahi_pyss: { n: 'The Club’s Rifle', b: 'pyss3', m: [['kahjup', 1], ['kritk', 1], ['vsEliit', .8]], lause: 'Thirty notches are cut into the butt. Three of them are not elk.', pilt: 'uhke vintpüss hõbeinkrustatsiooniga, päral read sälkudega' },
    jahi_kaabu: { n: 'Feathered Hat', b: 'pea3', m: [['krit', .8], ['leid', .7], ['osav', .8]], lause: 'The feather is an eagle’s. The eagle was the last one.', pilt: 'roheline jahikaabu suure kotkasulega ja hõbeprossiga' },
    jahi_kuub: { n: 'Green Hunting Coat', b: 'ryy4', m: [['elu', 1], ['vaist', .8], ['vkoik', .6]], lause: 'In the forest it hides the wearer. At the manor it hides everyone else.', pilt: 'tumeroheline kalevist jahikuub kuldnööpide ja nahkvööga' },
    jahi_kindad: { n: 'Elkskin Gloves', b: 'kindad2', m: [['kiirus', .8], ['kritk', .7], ['elu', .5]], lause: 'The trigger finger has been cut away.', pilt: 'pehmed pruunid põdranahkkindad, parema nimetissõrme ots lõigatud' },
    jahi_saapad: { n: 'Hunting Boots', b: 'saapad3', m: [['liik', 1], ['elu', .7], ['osav', .6]], lause: 'A servant washed off the mud. Even when it was the servant who had been hunted.', pilt: 'läikima viksitud kõrged jahisäärikud, talla vahel muda' } } }
};
L.tykid = {};
for (const k in L.komplektid) { const q = L.komplektid[k]; q.id = k; for (const id in q.tykid) { const e = q.tykid[id]; e.id = id; e.kp = k; if (k !== 'seitse') L.tykid[id] = e; if (e.al === undefined) e.al = q.al; } }

/* ================= Taevaraua väed =================
   Ese aste 5: nimega või vägev ese taevarauast, millel on lisaks üks nendest. p: eriväe arvud. */
L.taevavaed = {
  tv_langev:    { n: 'Falling Star', p: [20, 220, 2.4] },
  tv_kest:      { n: 'Glowing Shell', p: [3, 130, 3] },
  tv_nimi:      { n: 'Called Name', p: [35, 2.5, 30, 45] },
  tv_malu:      { n: 'Iron Remembers', p: [1, 40] },
  tv_kiired:    { n: 'Seven Rays', p: [7, 60] },
  tv_tuum:      { n: 'Core', p: [60, 170, 4.5] },
  tv_tomme:     { n: 'Pull', p: [7, 7, 25] },
  tv_sulam:     { n: 'Alloy', p: [22] },
  tv_kustumatu: { n: 'Unquenchable', p: [180, 45, 300] },
  tv_valgus:    { n: 'Searing Light', p: [22] },
  tv_kaja:      { n: 'Echo', p: [15, 80] },
  tv_killud:    { n: 'Circling Shards', p: [3, 45] },
  tv_vaikus:    { n: 'The Great Silence', p: [5] },
  tv_kasv:      { n: 'Growing Iron', p: [1, 45] },
  tv_ark:       { n: 'Second Heart', p: [12, 25] }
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
L.bossid = { labidamees: 'Spademan', ussikuningas: 'Serpent King', suurtamm: 'Great Oak', tuhaparun: 'Ash Baron', vanapaike: 'Old Sun' };
L.lisakohad = { laev: 'Wrecked Ship', kelder: 'Farm Cellar', roosaar: 'Reed Island', veski: 'Watermill', hundikoobas: 'Wolf Cave', kabel: 'Chapel', viinakook: 'Distillery', saht: 'Collapsed Shaft' };

/* ---------- Ikoonide nimekiri kunstnikule ---------- */
L.ikoonid = () => {
  const v = [], sNimi = l => L.LIIGID[l].n;
  for (const id in L.baasid) { const b = L.baasid[id]; v.push({ id, nimi: b.n, liik: sNimi(b.liik), suurus: L.LIIGID[b.liik].s, kirjeldus: b.pilt }); }
  const pane = (id, u, ryhm) => { const b = L.baasid[u.b]; v.push({ id, nimi: u.n, liik: sNimi(b.liik), suurus: L.LIIGID[b.liik].s, kirjeldus: u.pilt, ryhm }); };
  for (const id in E) pane(id, E[id], 'nimega');
  for (const id in L.seitse) pane(id, L.seitse[id], 'seitse'); for (const id in L.eriesemed) pane(id, L.eriesemed[id], 'nimega');
  for (const id in L.tykid) pane(id, L.tykid[id], 'heirloom');
  for (const id in L.margid) v.push({ id: 'mark_' + id, nimi: '' + L.margid[id].n + ' mark', liik: 'house mark', suurus: [1, 1], kirjeldus: L.margid[id].pilt, ryhm: 'mark' });
  for (const id in L.tooraine) v.push({ id: 'too_' + id, nimi: L.tooraine[id].n, liik: 'tooraine', suurus: [1, 1], kirjeldus: L.tooraine[id].pilt, ryhm: 'tooraine' });
  for (const q of L.muudikoonid) v.push(Object.assign({ ryhm: 'muu' }, q));
  return v;
};

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

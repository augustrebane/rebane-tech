/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot2.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare (Päevasaar) leiud: viies rida eseme baase, 20 nimega eset (10 + 6 + 4), pärandid „Uustalu pulmarong“ ja „Õhtu toojad“, peremärgid Uustalu, Lepa ja Panga, sidemed „Pooleli kihlus“ ja „Andeks antud süü“,
   omadus vsUnetu ja see, mis kus kukub. Laetakse enne faili loot.js. Eriväed on failis loot2-eri.js, lood failis lugu2-esemed.js (R.lugu.esemed).
   Paariline on loot-nimega.js: see fail ainult lisab kirjeid tema ja faili loot-andmed.js tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Väljad on samad mis seal, juures on:
     saar: 2   kirje kuulub Päevasaarele (puudub = Loojasaar). Kust ja kui tihti see kukub, ütlevad L.saareKaal ja L.baasLahti
     kuld: 1   ese on alati kullatud (Pillimehe münt)
     valik: 1  ese ei kuku kunagi: selle annab ainult lugu */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, S = { saar: 2 };
const lisa = (tabel, uued) => { for (const id in uued) { if (tabel[id]) throw new Error('loot2 ' + id); tabel[id] = Object.assign({ id }, uued[id], S); } };

/* ================= Kus mis kukub =================
   Loojasaarel kukub täpselt see, mis enne teist saart: uued kirjed jäävad valikust välja ja vanade kaal ei muutu (f6-loot.js, osa „vana“, võrdleb bait-baidilt). */
L.paevasaarel = K => { const M = R.maailm; return !!(K && K.edu && M && M.saar) && M.saar(K.edu.ala) === 2; };
/* L.saareKaal(kirje, K, id): kordaja nimega eseme, pärandi tüki, kirja või märgi kaalule selles paigas (Päevasaarel saare asjad ×3 ja vanad pärandid ×0,4; põhjatus kaevus ainult see, mis on juba leitud; mujal 0).
   L.baasLahti(K): viies rida baase tuleb Päevasaarel ja pärast esimest sõitu sinna igal pool, ka kaevus. Mõlemad on failis loot.js. Kes merele ei ole läinud, selle leiud on samad mis enne. */

/* ================= Omadus vsUnetu =================
   Liik „unetu“ on ainult Päevasaarel, seega kukub ka omadus ainult seal (tekst on failis alus.js, R.MOD). */
L.SKAALA.vsUnetu = [12, 38, 1];
/* 7. peatüki valvaja Kustas: id „kustas“ on Loojasaarel juba Kubjas Kustase oma (viinaköök), seega on tema id teine. Saagi nimekiri leitakse ka liigi järgi (nimegaKoht, loot.js) */
const KUSTAS = L.VALVAJA_KUSTAS = 'valvaja_kustas';
const RELV = 'koot vikat oda kirves mook vibu amb pyss nuga sau sirp';
lisa(L.kirjad, { unetutevastu: { j: 'against the sleepless', m: [['vsUnetu', 1]], l: RELV.split(' ').concat('latern', 'solg', 'sormus'), w: 5, al: 36, r: 'vs' } });

/* ================= Baasid =================
   Alates tasemest 40, umbes 10% tugevamad kui sama liigi eelmine: nii x (kahju, kaitse) kui ka põhiomadus. Rüüd: Purjekuub on kerge (nagu Kirikukuub), Vahimantel keskmine (nagu Nahkkoller),
   raskeks rüüks jääb Soomusrüü, sest rüü valitakse kolme uusima baasi seast. */
lisa(L.baasid, {
  koot5: { n: 'Iron flail', liik: 'koot', al: 40, x: 1.17, imp: [['uim', 1.43]], lause: 'It turns the grain to flour right there in the barn.', pilt: 'üleni raudne koot: rautatud vars, lühike kett ja jäme kandiline raudvarb, servad viljapeksust siledad' },
  vikat5: { n: 'Long scythe', liik: 'vikat', al: 40, x: 1.17, imp: [['veri', 1.32], ['ala', .66]], lause: 'It reaches across the ditch. On the other side they thought it was not their turn yet.', pilt: 'väga pika sirge löega vikat, tera pikk ja kitsas nagu haugi selg' },
  oda5: { n: 'Seal harpoon', liik: 'oda', al: 40, x: 1.17, imp: [['visa', 1.1], ['krit', .66]], lause: 'It went along on the ice. The seal always saw it before the man did.', pilt: 'hülgeraud: pikk hall vars, ühe kisaga terav raudots ja keerutatud köis' },
  kirves5: { n: 'Broadaxe', liik: 'kirves', al: 40, x: 1.17, imp: [['kritk', 1.38]], lause: 'It hews a log smooth. The axe does not ask which log.', pilt: 'väga laia sirge teraga piilukirves, lühike kõrvale painutatud vars, tera läikima ihutud' },
  nui4: { n: 'Caulking mallet', liik: 'nui', al: 40, x: 1.17, muster: 1, imp: [['uim', 1.1], ['kaitse', .44]], lause: 'Tow was hammered into the cracks. The water found another place.', pilt: 'tõrvane lai puukurikas kahe raudvitsaga, paadipragude täis löömiseks' },
  mook5: { n: 'Watchman’s sword', liik: 'mook', al: 40, x: 1.17, imp: [['krit', 1.38]], lause: 'Worn by a man whose watch never ended.', pilt: 'tornivahi pikk sirge mõõk, lihtne sõõrikujuline kaitse, käepide higist tume, teral sada väikest sälku ühes reas' },
  kilp5: { n: 'Hull shield', liik: 'kilp', al: 40, x: 1.38, blokk: 23, imp: [['liik', -.3]], lause: 'A ship’s plank that floated home. The ship did not.', pilt: 'kõrge kilp kolmest tõrvatud laevaplangust, soolaviirud, rauast naelapead ja jupp pardarauda serval' },
  vibu5: { n: 'Storm bow', liik: 'vibu', al: 40, x: 1.17, imp: [['kiirus', 1], ['krit', .44]], lause: 'Taut even when there is no wind.', pilt: 'pikk hall ajupuust vibu, otsad tagasi paindes, nöör tõrvatud purjenöörist' },
  amb4: { n: 'Ship’s crossbow', liik: 'amb', al: 40, x: 1.17, imp: [['labi', 2.2]], lause: 'It was bolted to the ship’s side. Then the side was taken away.', pilt: 'raske laevaamb rauast hargil, millel on küljes tükk pardapuud, teraskaar soolast rohekas' },
  pyss4: { n: 'Swan gun', liik: 'pyss', al: 40, x: 1.17, imp: [['kritk', 1.65]], lause: 'Long as a swan’s neck. You can hear it across the bay.', pilt: 'väga pika rauaga linnupüss, pära heledast kasest, lukul graveeritud luik' },
  nuga5: { n: 'Fish knife', liik: 'nuga', al: 40, x: 1.17, imp: [['krit', 1.21], ['veri', .88]], lause: 'It smells of fish. The fish no longer mind.', pilt: 'pikk kitsas kalanuga, kadakane käepide, teral kuivanud soomused' },
  sau5: { n: 'Juniper staff', liik: 'sau', al: 40, x: 1.17, imp: [['loitsuk', 1], ['vagi', .55]], lause: 'It grew for a hundred years and bent for no one.', pilt: 'vana keerdus kadakatüvest sau, hall ja hõbedane, ülemises otsas elav roheline oks marjadega' },
  sirp4: { n: 'Seaweed sickle', liik: 'sirp', al: 40, x: 1.17, imp: [['eluI', .55]], lause: 'The sea is harvested too. It grows over faster than a field.', pilt: 'laia teraga sirp, soolast rohekas, käepideme ümber keeratud kuivanud adru' },
  raamat4: { n: 'Almanac', liik: 'raamat', al: 40, x: 1, imp: [['vagi', 1.21], ['loitsuk', .66]], lause: 'An old calendar. All the days are printed in advance.', pilt: 'väike paks tähtraamat, kaanel kuu ja päikese puulõige, lehtede vahel nöörist järjehoidjad' },
  sarv4: { n: 'Fog horn', liik: 'sarv', al: 40, x: 1, muster: 1, imp: [['kaaslK', .99], ['kaaslE', .55]], lause: 'Blown in fog. Sometimes someone blows back.', pilt: 'sirge rohekaks tõmmanud udusarv metallvõrudega, köis küljes' },
  latern4: { n: 'Tower lantern', liik: 'latern', al: 40, x: 1, imp: [['valgus', 1.32], ['kaaslK', .66]], lause: 'It could be seen two leagues away. Someone must have seen it.', pilt: 'kuuekandiline vasest tornilatern läätsklaasidega, peal rõngas ja väike katus' },
  pea6: { n: 'Watchman’s helm', liik: 'pea', al: 42, x: 1.43, raskus: 3, imp: [['vahem', .55]], lause: 'Soft inside, for dozing on watch.', pilt: 'kõrge harjaga vahimehe raudkiiver, laiad põseraud, seest paistab lambanahkne vooder' },
  ryy8: { n: 'Sailcloth coat', liik: 'ryy', al: 40, x: .94, raskus: 1, imp: [['vagi', 1], ['loitsuk', .55]], lause: 'Sewn from a sail that was no longer needed.', pilt: 'pikk hele purjeriidest kuub, jämedad õmblused, õlal purje tugevdusrõngas' },
  ryy9: { n: 'Watch cloak', liik: 'ryy', al: 42, x: 1.23, raskus: 2, imp: [['elu', .55]], lause: 'Long and woollen. The watch was longer.', pilt: 'raske hall villane vahimantel, kahekordne õlakeep, kõrge krae, vaskhaagid' },
  kindad5: { n: 'Rope gloves', liik: 'kindad', al: 40, x: 1.49, imp: [['kritk', .44]], lause: 'The palms are worn through. The rope is whole.', pilt: 'paksust nahast meremehekindad, peopesad köiest läbi kulunud, randmel vaskneedid' },
  saapad5: { n: 'Sea boots', liik: 'saapad', al: 40, x: 1.54, imp: [['liik', .44], ['vahem', .44]], lause: 'Water does not get in. Nor does it get out.', pilt: 'kõrged tõrvatud meresaapad raudninadega, sääre ülemine serv alla keeratud' },
  voo5: { n: 'Key belt', liik: 'voo', al: 40, x: 1.49, imp: [['elu', .55], ['jook', .66]], lause: 'Seven keys and not a single door.', pilt: 'lai nahkvöö raudpandlaga, küljes rõngas seitsme eri suuruses võtmega' },
  solg4: { n: 'Heart brooch', liik: 'solg', al: 40, x: 1, imp: [['elu', .55], ['vkoik', .55]], lause: 'It is given once. It is also asked back once.', pilt: 'hõbedane kahe ühte kasvanud südamega sõlg, peal väike kroon' },
  sormus5: { n: 'Signet ring', liik: 'sormus', al: 40, x: 1, imp: [['leid', .55]], lause: 'The wax is still on it. No one remembers what the letter said.', pilt: 'raske pitsersõrmus tühja vapikilbiga, sooneis punane vaha' }
});

/* ================= Nimega esemed =================
   p: väe arvud kolme mälestuse kaupa (umbes 60%, 80% ja 100%), omanik: lause kaardil (rpg/MAAILM2.md). kust: liik, nimega koletis, paik (iga leid selles paigas), boss või ülesanne, mis selle tasuks annab.
   „Uinuta“: unetud on elavad inimesed, neid ei tapeta. */
lisa(L.nimega, {
  isamehemook: { n: 'The Wedding Master’s Sword', b: 'mook5', al: 39, m: [['kahjup', .8], ['visa', 1], ['vsUnetu', .8]], p: [[11], [14], [18]],
    teod: [{ k: 'tapa', t: ['pulmaline'], n: 40, tekst: 'Put 40 wedding guests to sleep' }, { k: 'boss', id: 'pillimees', n: 1 }], osad: [[['vahem', .8]], [['kritk', 1]]], kust: ['ollekelder', 'pulmaline'],
    omanik: 'The wedding master cut a cross above the door with it, to keep evil from getting in. He had no words for getting out.', pilt: 'pidulik sirge mõõk, käepidemel punane ja roheline pulmalint, tera otsas värskelt lõigatud puidu laast' },
  tuhakirves: { n: 'The Ash Keeper’s Axe', b: 'kirves5', al: 39, m: [['kahjup', 1], ['polet', 1], ['joud', .8]], p: [[100, 3], [135, 3], [170, 3]],
    teod: [{ k: 'st', st: 'polet', n: 150 }, { k: 'tapa', t: ['tuhahoidja'], n: 6, tekst: 'Put 6 ash keepers to sleep' }], osad: [[['eluTap', 1]], [['tulip', 1.2]]], kust: ['tuhahoidja', 'andrus'],
    omanik: 'It guarded the hearth on the wedding night. The ash was not stolen, because no ash came.', pilt: 'lai tahmane kirves, vars söestunud, tera serv hõõgub nagu süsi' },
  randlind: { n: 'Bird of Passage', b: 'vibu5', al: 38, m: [['kahjup', .6], ['osav', .9], ['liik', .4]], p: [[36], [48], [60]],
    teod: [{ k: 'kaugel', m: 9, n: 60 }, { k: 'tapa', t: ['kuldkagu'], n: 6 }], osad: [[['krit', 1]], [['kiirus', .8]]], kust: ['tuletorn', 'kuldkagu'],
    omanik: 'Birds of passage cannot land here. Nor can the arrow.', pilt: 'kerge hall vibu, mille kaared on kujult nagu sirutatud linnutiivad, otstes haned tiivasuled' },
  varjunuga: { n: 'Shadow-Cutter', b: 'nuga5', al: 40, m: [['krit', 1], ['hingK', .8], ['vaist', .8]], p: [[3, 27], [3, 36], [3, 45]],
    teod: [{ k: 'poige', n: 120 }, { k: 'tapa', t: ['peremeheta'], n: 30 }], osad: [[['hingp', 1]], [['kahjup', .8]]], kust: ['pillimees', 'peremeheta'],
    omanik: 'Someone tried to cut their own shadow off at the heel. The shadow is still there.', pilt: 'must nuga ilma läiketa, tera läheb ühest servast üle siniseks varjuks' },
  sirvilaud: { n: 'The Tally Board', b: 'raamat4', al: 38, m: [['vagi', 1], ['taast', 1], ['tark', 1]], p: [[10, 12], [8, 16], [7, 20]],
    teod: [{ k: 'loits', n: 400 }, { k: 'tase', n: 2 }], osad: [[['vagiT', 1]], [['loitsuk', 1]]], kust: ['tuletorn', 'unetu'],
    omanik: 'A notch for every day. The board filled up, and it was still the same day.', pilt: 'nööriga kokku seotud puulaudadest sirvilauad, täis sisse lõigatud ühesuguseid kriipse' },
  igihalg: { n: 'The Everlasting Log', b: 'sau5', al: 39, m: [['tuliK', 1], ['polet', 1], ['vagi', .8]], p: [[8, 5], [6, 6], [5, 8]],
    teod: [{ k: 'st', st: 'polet', n: 200 }, { k: 'kiire', n: 15, s: 10 }], osad: [[['tulip', 1]], [['loitsuk', 1]]], kust: ['ollekelder', 'tuhahoidja'],
    omanik: 'It burned in the stove for over three years and was still not done.', pilt: 'pikk kasehalg sauaks, tohune koor terve, ülemine ots põleb rahuliku kollase leegiga ega söestu' },
  panematatanu: { n: 'The Bonnet Never Worn', b: 'pea1', raskus: 1, al: 40, m: [['elu', 1], ['vkoik', 1], ['vaist', .8]], p: [[1.2, 30, 33], [1.6, 40, 25], [2, 50, 20]],
    teod: [{ k: 'puutumatu', n: 25 }, { k: 'boss', id: 'pillimees', n: 1 }], osad: [[['eluT', 1]], [['elup', 1]]], kust: ['pulm', 'pillimees'],
    omanik: 'It waited on its peg. The bride looked at the bonnet, then at the door, then at the bonnet again.', pilt: 'valge linane pruuditanu punase tikandi ja pikkade paeltega, nõel on veel sees' },
  kaosolg: { n: 'The Cuckoo Brooch', b: 'solg4', al: 38, m: [['jook', 1], ['elu', .8], ['eluTap', .8]], p: [[12, .3], [12, .4], [12, .5]],
    teod: [{ k: 'jook', n: 25 }, { k: 'tapa', t: ['kuldkagu'], n: 8 }], osad: [[['eluT', .8]], [['vahem', .7]]], kust: ['halg', 'kuldkagu'],
    omanik: 'However many times it calls, that is how many years you will live. Someone counted past a hundred and then fell silent.', pilt: 'ümar hõbesõlg, millel istub kullatud kägu, serval pikk rida väikesi sälke' },
  peiukuub: { n: 'The Bridegroom’s Coat', b: 'ryy8', raskus: 1, al: 40, m: [['elu', 1], ['liik', .4], ['vkoik', .6]], p: [[5, 5], [6, 5], [8, 5]],
    teod: [{ k: 'samm', n: 4000 }, { k: 'boss', id: 'pillimees', n: 1 }], osad: [[['kiirus', .5], ['loitsuk', .5]], [['elup', .8]]], kust: ['pillimees', 'pulmaline'],
    omanik: 'Tanel danced in it, his arm around an empty space. The coat still keeps that place.', pilt: 'sinine pidulik villane kuub hõbenööpidega, rinnas kaseoks, üks varrukas kõverdunud nagu kellegi ümber' },
  pillimehemynt: { n: 'The Piper’s Coin', b: 'sormus5', al: 40, kuld: 1, valik: 1, m: [['kiirus', .6], ['loitsuk', .6], ['raha', 1]], p: [[3, 60], [3, 60], [3, 60]],
    teod: [], osad: [], kust: ['pillimees'],
    omanik: 'Paid in advance, so that he would play until the bride was done. Whoever takes the coin takes the job as well.', pilt: 'pehme kuldmünt, mis on ise sõrme ümber paindunud, peal torupill' },
  /* 7. peatükk */
  lopetamatakaar: { n: 'Unfinished Swath', b: 'vikat5', al: 42, m: [['kahjup', .6], ['joud', .9], ['veri', .8]], p: [[1.2, 4, 8], [1.2, 5, 8], [1.2, 6, 8]],
    teod: [{ k: 'tapa', liik: 'unetu', n: 60, tekst: 'Put 60 of the sleepless to sleep' }, { k: 'boss', id: 'kandja', n: 1 }], osad: [[['eluTap', 1]], [['ala', .9]]], kust: ['kandja', KUSTAS],
    omanik: 'The haymaker promised to mow until evening. In the fourth year his swath only grows wider.', pilt: 'väga pika heleda varrega vikat, tera on kõverdunud peaaegu täisringiks, tera küljes üks värske rohukõrs' },
  koiemeheamb: { n: 'The Rope Man’s Crossbow', b: 'amb4', al: 42, m: [['kahjup', .5], ['osav', .9], ['kritk', .5]], p: [[5, 27], [5, 36], [5, 45]],
    teod: [{ k: 'kaugel', m: 9, n: 80 }, { k: 'tapa', t: ['uppunu'], n: 30 }], osad: [[['krit', .9]], [['kahjup', .5]]], kust: ['lubadus'],
    omanik: 'The first arrow took the rope across the water, the second tied the knot. No ship has come for a long time, but there is still rope.', pilt: 'raske laevaamb, millel on peal nool, noole küljest jookseb jäme kanepiköis, köis on korralikult kokku keeratud ja rippub amba küljes kerana' },
  unesirp: { n: 'Sleep Sickle', b: 'sirp4', al: 42, m: [['kahjup', .8], ['aegl', 1.3], ['loitsuk', .8]], p: [[5, 2], [5, 2.5], [5, 3]],
    teod: [{ k: 'st', st: 'aegl', n: 120 }, { k: 'tapa', t: ['uneskondija'], n: 12, tekst: 'Put 12 sleepwalkers to sleep' }], osad: [[['kylmp', 1]], [['vagiT', .9]]], kust: ['uni', 'ookoobas'],
    omanik: 'It was used to cut sleeping herbs. They have been boiled for three years and no one has yawned.', pilt: 'kitsas hõbedane sirp, tera küljes kuivanud unerohu vars tupedega, käepidemel istub kahvatu liblikas, tiivad kinni' },
  rusikas: { n: 'Closed Fist', b: 'kindad5', al: 42, m: [['elu', 1], ['kaitse', .8], ['loitsuk', .6]], p: [[8, 5.5, .6], [8, 7, .8], [8, 9, 1]],
    teod: [{ k: 'pihta', n: 150 }, { k: 'tapa', t: ['kirstuvalvaja'], n: 15, tekst: 'Put 15 coffin watchers to sleep' }], osad: [[['vahem', .8]], [['elup', .8]]], kust: ['muld', 'kandja'],
    omanik: 'The glove won’t straighten any more. Someone has held on to something in it for three years.', pilt: 'hall kootud naisterahva kinnas, mis on tugevasti rusikas, sõrmede vahelt pudeneb musta mulda, randmel sinine kiri' },
  lopmatulong: { n: 'Endless Thread', b: 'voo5', al: 42, m: [['liik', .6], ['elu', 1], ['vahem', .8]], p: [[2.5, 18], [2.5, 24], [2.5, 30]],
    teod: [{ k: 'samm', n: 6000 }, { k: 'tapa', t: ['linnuparv'], n: 30 }], osad: [[['vaist', .8]], [['kiirus', .6]]], kust: ['lubadus', 'linnuparv'],
    omanik: 'A jumper that is being unravelled for the fourth year. There is still thread left.', pilt: 'lai kootud vöö poolikust kampsunist, punase ja halli kirjaga, üks ots hargneb lahti ja lõng jookseb pildilt välja' },
  kirstunael: { n: 'Coffin Nail', b: 'sormus5', al: 42, kuld: 1, valik: 1, m: [['kahjup', .3], ['elu', .8], ['visa', 1]], p: [[1, 4, 10], [1, 4, 10], [1, 4, 10]],
    teod: [], osad: [], kust: ['kandja'],
    omanik: 'Driven in, pulled out and driven in again. The hole is bigger than the nail now.', pilt: 'jäme sepistatud kirstunael, kullatud ja sõrmuseks painutatud, lapik pea on kivi asemel' },
  /* 8. peatükk */
  aknaluuk: { n: 'Nailed-Up Shutter', b: 'kilp5', al: 44, m: [['elu', 1], ['kaitse', .8], ['vkoik', .8]], p: [[30, 9], [40, 12], [50, 15]],
    teod: [{ k: 'torje', n: 100 }, { k: 'boss', id: 'koit', n: 1 }], osad: [[['vahem', .8]], [['elup', .8]]], kust: ['koit'],
    omanik: 'Nailed up so that people could sleep. The light came in through the nail holes.', pilt: 'laudadest aknaluuk kilbina, tihedalt suuri sepanaelu täis, naelaaukudest paistab kitsaid kuldseid valguskiiri' },
  ohtupauk: { n: 'Evening Gun', b: 'pyss4', al: 44, m: [['kahjup', .6], ['osav', .9], ['kritk', .6]], p: [[2, 1], [2.5, 1.3], [3, 1.6]],
    teod: [{ k: 'kaugel', m: 9, n: 80 }, { k: 'tapa', t: ['kullatu'], n: 20 }], osad: [[['krit', .9]], [['kahjup', .5]]], kust: ['laternakoda', 'laternakratt'],
    omanik: 'Fired once every evening so that everyone would come home. Loaded for the fourth year now.', pilt: 'vana lühike lai sadamapüss, suu nagu kellal, päral sälkude rida, kukk on üleval ja selle küljes ripub väike kellanöör' },
  pimelatern: { n: 'Dark Lantern', b: 'latern4', al: 44, m: [['vagi', 1], ['loitsuk', .8], ['taast', .8]], p: [[24, 42], [32, 56], [40, 70]],
    teod: [{ k: 'loits', n: 400 }, { k: 'tapa', t: ['laternakratt'], n: 12 }], osad: [[['vagiT', 1]], [['loitsuk', .8]]], kust: ['laternakoda', 'joon'],
    omanik: 'A lantern with a shutter. No fire is kept in it. A little dark is.', pilt: 'must plekist luugiga latern, luuk natuke praokil, seest valgub välja tumesinist pimedust väikeste tähtedega' },
  seisjasaapad: { n: 'Stander’s Boots', b: 'saapad5', al: 44, m: [['elu', 1], ['liik', .4], ['kaitse', .8]], p: [[12, 15, 15], [16, 20, 15], [20, 25, 15]],
    teod: [{ k: 'samm', n: 8000 }, { k: 'boss', id: 'koit', n: 1 }], osad: [[['vaist', .8]], [['vahem', .7]]], kust: ['koit', 'kullatu', 'tuhk'],
    omanik: 'They set out to close the door. Each step was half the one before.', pilt: 'rasked nahksaapad, ninad ja tallad on paksu kullakorraga kaetud, tagant tavaline kulunud nahk, üks saabas pool sammu teisest ees' }
});

/* Kes mida sagedamini pillab: bossid, lisapaigad koos oma nimega koletisega ja need nimega koletised, kellel on oma nimekiri.
   L.nimegaVanad: esimese saare nimega koletised. Tundmatu nimega koletise saak valitakse nende seast räsiga, seega ei tohi see nimekiri kasvada. */
L.nimegaVanad = Object.keys(L.nimegaSaak);
L.bossid.pillimees = 'Piper'; L.lisakohad.tuletorn = 'Lighthouse'; L.lisakohad.ollekelder = 'Ale Cellar'; L.NIMEGA_KOHT.evert = 'tuletorn'; L.NIMEGA_KOHT.isamees = 'ollekelder';
L.bossid.kandja = 'The Coffin Bearer'; L.lisakohad.lubadus = 'The Promise'; L.lisakohad.ookoobas = 'Night Cave'; L.NIMEGA_KOHT.kohe = 'lubadus'; L.NIMEGA_KOHT.kasukaema = 'ookoobas';
L.bossid.koit = 'Koit'; L.lisakohad.laternakoda = 'Lantern Foundry'; L.NIMEGA_KOHT.viimanesell = 'laternakoda';
const SAAK = { andrus: ['tuhakirves', 'sirvilaud'], kolmkymmendyks: ['varjunuga'], pesatu: ['kaosolg', 'randlind'], eeslendaja: ['lopmatulong', 'randlind'], [KUSTAS]: ['lopetamatakaar'], kaheksas: ['aknaluuk'] };
L.paevaKohad = { pillimees: 1, tuletorn: 1, ollekelder: 1, andrus: 1, kolmkymmendyks: 1, pesatu: 1, kandja: 1, lubadus: 1, ookoobas: 1, eeslendaja: 1, [KUSTAS]: 1, koit: 1, laternakoda: 1, kaheksas: 1 };                  // Mäletusraamat näitab neid alles siis, kui saarel on käidud
for (const id in SAAK) { L.nimegaSaak[id] = SAAK[id]; for (const u of SAAK[id]) if (!L.nimega[u].kust.includes(id)) L.nimega[u].kust.push(id); }

/* ================= Pärand ================= */
lisa(L.komplektid, { pulmarong: { n: 'The Uustalu Wedding Party', klass: null, al: 38, lugu: 'Everyone danced. No one counted which day it was.', osad: { 2: [['elup', .8], ['liik', .6]], 3: [['kiirus', .8], ['loitsuk', .8]] }, taisosa: 4, eri: ['par_tants', 3, 1, 12], tykid: {
  pulma_kaabu: { n: 'The Bridegroom’s Hat', b: 'pea3', m: [['elu', 1], ['omad', .6], ['vkoik', .6]], lause: 'The ribbons flutter even when the man stands still.', pilt: 'must viltkaabu, ümber värvilised pulmapaelad, mille otsad lehvivad' },
  pulma_voo: { n: 'The Bride’s Belt', b: 'voo2', m: [['elu', 1], ['omad', .8]], lause: 'There were thirty belts in the chest. This one was never given away.', pilt: 'uus eredates värvides kirivöö, korralikult rulli keeratud, tutid kammitud' },
  pulma_kingad: { n: 'Wedding Shoes', b: 'saapad2', m: [['liik', 1], ['vaist', .8], ['elu', .6]], lause: 'The soles are not worn out. Neither is the dance.', pilt: 'punaste paeltega mustad pulmakingad, täiesti uued, ainult ninad tolmused' },
  pulma_solg: { n: 'The Borrowed Brooch', b: 'solg4', m: [['krit', .8], ['elu', .7], ['vagi', .7]], lause: 'Borrowed for one day. The owner is waiting for evening.', pilt: 'suur vana hõbesõlg, mis on rinnas natuke viltu, nõela küljes laenaja seotud punane lõngasõlm' } } },
  ohtutoojad: { n: 'Bringers of Evening', klass: null, al: 44, lugu: 'They put out the lights in the evening. No one thanked them for the dark.', osad: { 2: [['vkoik', .8], ['elup', .8]] }, taisosa: 3, eri: ['par_vari', 50, 25], tykid: {
  ohtu_kuub: { n: 'Long Coat', b: 'ryy9', m: [['elu', 1], ['vkoik', .6], ['vaist', .7]], lause: 'You can’t see the feet. The children thought he floated.', pilt: 'väga pikk tumesinine kuub, mis ulatub maani ja läheb alt üle varjuks, kõrge krae, sarvnööbid' },
  ohtu_kindad: { n: 'Candle Snuffer’s Gloves', b: 'kindad5', m: [['krit', .8], ['elu', .7], ['vkoik', .5]], lause: 'With two fingers. Only the first time hurt.', pilt: 'õhukesed mustad kindad, pöial ja nimetissõrm on otsast kõrbenud, sõrmede vahel väike suitsujuga' },
  ohtu_sormus: { n: 'Ring of the Last Light', b: 'sormus5', m: [['kahjup', .4], ['elu', .8], ['taast', .8]], lause: 'Whoever put out the last light got it. In the dark no one saw who that was.', pilt: 'must raudsõrmus, kivi asemel kustunud tahi ots ühe punase sädemega' } } } });
for (const k of ['pulmarong', 'ohtutoojad']) { const q = L.komplektid[k]; for (const id in q.tykid) { L.tykid[id] = Object.assign(q.tykid[id], { id, kp: k, al: q.al }, S); } }

/* ================= Peremärgid ja side ================= */
lisa(L.margid, {
  uustalu: { n: 'Uustalu', mark: 'uks ilma läveta', w: 9, relv: [['vsUnetu', .8]], ryy: [['elup', .8]], ehe: [['liik', .4]] },
  lepa: { n: 'Lepa', mark: 'kolm täppi', w: 9, relv: [['veri', .7]], ryy: [['kiirus', .5]], ehe: [['loitsuk', .6]] },
  panga: { n: 'Panga', mark: 'kolm trepiastet', w: 9, relv: [['aegl', .7]], ryy: [['visa', .8]], ehe: [['vahem', .6]] }
});
for (const id of ['uustalu', 'lepa', 'panga']) { const m = L.margid[id]; m.talu = '' + m.n + ' farm'; m.pilt = 'väike kasetohust ketas, millesse on põletatud peremärk: ' + m.mark; }
lisa(L.sidemed, { kihlus: { n: 'Unfinished Betrothal', liik: 'abielu', talud: ['uustalu', 'lepa'], m: [['kiirus', .9], ['elu', 1.2]], miks: 'At the wedding of Hilja of Lepa and Tanel of Uustalu they have danced for three and a half years. The betrothal is still unfinished.' },
  andeksantud: { n: 'Forgiven Guilt', liik: 'soprus', talud: ['panga', 'sepa'], m: [['vahem', 1], ['eluT', 1.1], ['kaaslE', 1]], miks: 'Villu of Panga and Ott of Sepa laughed together as they looked down from the quay. The dead man forgave at once; the living took three years.' } });

/* 7. peatüki (järk 2) esemed: leht 1.29 ja 1.30 (salvestuse kood 2) ei tunne neid, nende varu on väljal seaded.varu3 (loot.js, L.varu) */
for (const id of ['lopetamatakaar', 'koiemeheamb', 'unesirp', 'rusikas', 'lopmatulong', 'kirstunael']) L.nimega[id].kood = 3; L.margid.panga.kood = 3;
/* 8. peatüki (järk 3) esemed: leht 1.31–1.34 (kood 3) ei tunne neid, varu on väljal seaded.varu4 */
for (const id of ['aknaluuk', 'ohtupauk', 'pimelatern', 'seisjasaapad']) L.nimega[id].kood = 4; for (const id in L.komplektid.ohtutoojad.tykid) L.tykid[id].kood = 4;

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

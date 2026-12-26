'use strict';
/* Taevaraud, teise saare (Päevasaar) leiud: viies rida eseme baase, 10 nimega eset, pärand „Uustalu pulmarong“, peremärgid Uustalu ja Lepa, side „Pooleli kihlus“,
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
const RELV = 'koot vikat kirves mook vibu amb pyss nuga sau sirp';
lisa(L.kirjad, { unetutevastu: { j: 'unetute vastu', m: [['vsUnetu', 1]], l: RELV.split(' ').concat('latern', 'solg', 'sormus'), w: 5, al: 36, r: 'vs' } });

/* ================= Baasid =================
   Alates tasemest 40, umbes 10% tugevamad kui sama liigi eelmine: nii x (kahju, kaitse) kui ka põhiomadus. Rüüd: Purjekuub on kerge (nagu Kirikukuub), Vahimantel keskmine (nagu Nahkkoller),
   raskeks rüüks jääb Soomusrüü, sest rüü valitakse kolme uusima baasi seast. */
lisa(L.baasid, {
  koot5: { n: 'Raudkoot', liik: 'koot', al: 40, x: 1.17, imp: [['uim', 1.43]], lause: 'Vili läheb sellega jahuks juba rehes.', pilt: 'üleni raudne koot: rautatud vars, lühike kett ja jäme kandiline raudvarb, servad viljapeksust siledad' },
  vikat5: { n: 'Pikkvikat', liik: 'vikat', al: 40, x: 1.17, imp: [['veri', 1.32], ['ala', .66]], lause: 'Ulatub üle kraavi. Teisel pool arvati, et nende kord ei ole veel käes.', pilt: 'väga pika sirge löega vikat, tera pikk ja kitsas nagu haugi selg' },
  kirves5: { n: 'Piilukirves', liik: 'kirves', al: 40, x: 1.17, imp: [['kritk', 1.38]], lause: 'Palgi tahub sellega siledaks. Kirves ei küsi, mis palk see on.', pilt: 'väga laia sirge teraga piilukirves, lühike kõrvale painutatud vars, tera läikima ihutud' },
  mook5: { n: 'Vahimõõk', liik: 'mook', al: 40, x: 1.17, imp: [['krit', 1.38]], lause: 'Kandis mees, kelle vahikord ei lõppenud.', pilt: 'tornivahi pikk sirge mõõk, lihtne sõõrikujuline kaitse, käepide higist tume, teral sada väikest sälku ühes reas' },
  kilp5: { n: 'Plankkilp', liik: 'kilp', al: 40, x: 1.38, blokk: 23, imp: [['liik', -.3]], lause: 'Laevalaud, mis ujus koju. Laev ei ujunud.', pilt: 'kõrge kilp kolmest tõrvatud laevaplangust, soolaviirud, rauast naelapead ja jupp pardarauda serval' },
  vibu5: { n: 'Tormivibu', liik: 'vibu', al: 40, x: 1.17, imp: [['kiirus', 1], ['krit', .44]], lause: 'Pingul ka siis, kui tuult ei ole.', pilt: 'pikk hall ajupuust vibu, otsad tagasi paindes, nöör tõrvatud purjenöörist' },
  amb4: { n: 'Laevaamb', liik: 'amb', al: 40, x: 1.17, imp: [['labi', 2.2]], lause: 'Kinnitati pardale. Siis võeti parras ära.', pilt: 'raske laevaamb rauast hargil, millel on küljes tükk pardapuud, teraskaar soolast rohekas' },
  pyss4: { n: 'Luigepüss', liik: 'pyss', al: 40, x: 1.17, imp: [['kritk', 1.65]], lause: 'Pikk nagu luige kael. Kostab üle lahe.', pilt: 'väga pika rauaga linnupüss, pära heledast kasest, lukul graveeritud luik' },
  nuga5: { n: 'Kalanuga', liik: 'nuga', al: 40, x: 1.17, imp: [['krit', 1.21], ['veri', .88]], lause: 'Haiseb kala järele. Kala ei pane seda enam pahaks.', pilt: 'pikk kitsas kalanuga, kadakane käepide, teral kuivanud soomused' },
  sau5: { n: 'Kadakasau', liik: 'sau', al: 40, x: 1.17, imp: [['loitsuk', 1], ['vagi', .55]], lause: 'Kasvas sada aastat ega paindunud kellegi ees.', pilt: 'vana keerdus kadakatüvest sau, hall ja hõbedane, ülemises otsas elav roheline oks marjadega' },
  sirp4: { n: 'Adrusirp', liik: 'sirp', al: 40, x: 1.17, imp: [['eluI', .55]], lause: 'Merest lõigatakse ka. Meri kasvab kiiremini kinni kui põld.', pilt: 'laia teraga sirp, soolast rohekas, käepideme ümber keeratud kuivanud adru' },
  raamat4: { n: 'Tähtraamat', liik: 'raamat', al: 40, x: 1, imp: [['vagi', 1.21], ['loitsuk', .66]], lause: 'Vana kalender. Kõik päevad on ette trükitud.', pilt: 'väike paks tähtraamat, kaanel kuu ja päikese puulõige, lehtede vahel nöörist järjehoidjad' },
  latern4: { n: 'Tornilatern', liik: 'latern', al: 40, x: 1, imp: [['valgus', 1.32], ['kaaslK', .66]], lause: 'Paistis kahe penikoorma taha. Keegi pidi ju nägema.', pilt: 'kuuekandiline vasest tornilatern läätsklaasidega, peal rõngas ja väike katus' },
  pea6: { n: 'Vahikiiver', liik: 'pea', al: 42, x: 1.43, raskus: 3, imp: [['vahem', .55]], lause: 'Seest pehme, et vahis tukkuda.', pilt: 'kõrge harjaga vahimehe raudkiiver, laiad põseraud, seest paistab lambanahkne vooder' },
  ryy8: { n: 'Purjekuub', liik: 'ryy', al: 40, x: .94, raskus: 1, imp: [['vagi', 1], ['loitsuk', .55]], lause: 'Õmmeldud purjest, mida enam vaja ei läinud.', pilt: 'pikk hele purjeriidest kuub, jämedad õmblused, õlal purje tugevdusrõngas' },
  ryy9: { n: 'Vahimantel', liik: 'ryy', al: 42, x: 1.23, raskus: 2, imp: [['elu', .55]], lause: 'Pikk ja villane. Vahikord oli pikem.', pilt: 'raske hall villane vahimantel, kahekordne õlakeep, kõrge krae, vaskhaagid' },
  kindad5: { n: 'Köiekindad', liik: 'kindad', al: 40, x: 1.49, imp: [['kritk', .44]], lause: 'Peopesad on läbi. Köis on terve.', pilt: 'paksust nahast meremehekindad, peopesad köiest läbi kulunud, randmel vaskneedid' },
  saapad5: { n: 'Meresaapad', liik: 'saapad', al: 40, x: 1.54, imp: [['liik', .44], ['vahem', .44]], lause: 'Vesi sisse ei tule. Välja ka mitte.', pilt: 'kõrged tõrvatud meresaapad raudninadega, sääre ülemine serv alla keeratud' },
  voo5: { n: 'Võtmevöö', liik: 'voo', al: 40, x: 1.49, imp: [['elu', .55], ['jook', .66]], lause: 'Seitse võtit ja mitte ühtegi ust.', pilt: 'lai nahkvöö raudpandlaga, küljes rõngas seitsme eri suuruses võtmega' },
  solg4: { n: 'Südamesõlg', liik: 'solg', al: 40, x: 1, imp: [['elu', .55], ['vkoik', .55]], lause: 'Kingitakse üks kord. Tagasi küsitakse ka üks kord.', pilt: 'hõbedane kahe ühte kasvanud südamega sõlg, peal väike kroon' },
  sormus5: { n: 'Pitsersõrmus', liik: 'sormus', al: 40, x: 1, imp: [['leid', .55]], lause: 'Vaha jäi külge. Kirja sisu ei mäleta keegi.', pilt: 'raske pitsersõrmus tühja vapikilbiga, sooneis punane vaha' }
});

/* ================= Nimega esemed =================
   p: väe arvud kolme mälestuse kaupa (umbes 60%, 80% ja 100%), omanik: lause kaardil (rpg/MAAILM2.md). kust: liik, nimega koletis, paik (iga leid selles paigas), boss või ülesanne, mis selle tasuks annab.
   „Uinuta“: unetud on elavad inimesed, neid ei tapeta. */
lisa(L.nimega, {
  isamehemook: { n: 'Isamehe mõõk', b: 'mook5', al: 39, m: [['kahjup', .8], ['visa', 1], ['vsUnetu', .8]], p: [[11], [14], [18]],
    teod: [{ k: 'tapa', t: ['pulmaline'], n: 40, tekst: 'Uinuta 40 pulmalist' }, { k: 'boss', id: 'pillimees', n: 1 }], osad: [[['vahem', .8]], [['kritk', 1]]], kust: ['ollekelder', 'pulmaline'],
    omanik: 'Isamees lõi sellega ukse kohale risti, et halb sisse ei tuleks. Väljasaamise kohta tal sõnu ei olnud.', pilt: 'pidulik sirge mõõk, käepidemel punane ja roheline pulmalint, tera otsas värskelt lõigatud puidu laast' },
  tuhakirves: { n: 'Tuhahoidja kirves', b: 'kirves5', al: 39, m: [['kahjup', 1], ['polet', 1], ['joud', .8]], p: [[100, 3], [135, 3], [170, 3]],
    teod: [{ k: 'st', st: 'polet', n: 150 }, { k: 'tapa', t: ['tuhahoidja'], n: 6, tekst: 'Uinuta 6 tuhahoidjat' }], osad: [[['eluTap', 1]], [['tulip', 1.2]]], kust: ['tuhahoidja', 'andrus'],
    omanik: 'Valvas pulmaööl kollet. Tuhka ei varastatud, sest tuhka ei tulnud.', pilt: 'lai tahmane kirves, vars söestunud, tera serv hõõgub nagu süsi' },
  randlind: { n: 'Rändlinnu vibu', b: 'vibu5', al: 38, m: [['kahjup', .6], ['osav', .9], ['liik', .4]], p: [[36], [48], [60]],
    teod: [{ k: 'kaugel', m: 9, n: 60 }, { k: 'tapa', t: ['kuldkagu'], n: 6 }], osad: [[['krit', 1]], [['kiirus', .8]]], kust: ['tuletorn', 'kuldkagu'],
    omanik: 'Rändlinnud ei saa siin maha istuda. Nool ka mitte.', pilt: 'kerge hall vibu, mille kaared on kujult nagu sirutatud linnutiivad, otstes haned tiivasuled' },
  varjunuga: { n: 'Varjulõikaja', b: 'nuga5', al: 40, m: [['krit', 1], ['hingK', .8], ['vaist', .8]], p: [[3, 27], [3, 36], [3, 45]],
    teod: [{ k: 'poige', n: 120 }, { k: 'tapa', t: ['peremeheta'], n: 30 }], osad: [[['hingp', 1]], [['kahjup', .8]]], kust: ['pillimees', 'peremeheta'],
    omanik: 'Keegi üritas oma varju kanna küljest lahti lõigata. Vari on alles.', pilt: 'must nuga ilma läiketa, tera läheb ühest servast üle siniseks varjuks' },
  sirvilaud: { n: 'Sirvilaud', b: 'raamat4', al: 38, m: [['vagi', 1], ['taast', 1], ['tark', 1]], p: [[10, 12], [8, 16], [7, 20]],
    teod: [{ k: 'loits', n: 400 }, { k: 'tase', n: 2 }], osad: [[['vagiT', 1]], [['loitsuk', 1]]], kust: ['tuletorn', 'unetu'],
    omanik: 'Kriips iga päeva kohta. Laud sai täis ja ikka oli sama päev.', pilt: 'nööriga kokku seotud puulaudadest sirvilauad, täis sisse lõigatud ühesuguseid kriipse' },
  igihalg: { n: 'Igavene halg', b: 'sau5', al: 39, m: [['tuliK', 1], ['polet', 1], ['vagi', .8]], p: [[8, 5], [6, 6], [5, 8]],
    teod: [{ k: 'st', st: 'polet', n: 200 }, { k: 'kiire', n: 15, s: 10 }], osad: [[['tulip', 1]], [['loitsuk', 1]]], kust: ['ollekelder', 'tuhahoidja'],
    omanik: 'Põles ahjus neljandat aastat ega saanud valmis.', pilt: 'pikk kasehalg sauaks, tohune koor terve, ülemine ots põleb rahuliku kollase leegiga ega söestu' },
  panematatanu: { n: 'Panemata tanu', b: 'pea1', raskus: 1, al: 40, m: [['elu', 1], ['vkoik', 1], ['vaist', .8]], p: [[1.2, 30, 33], [1.6, 40, 25], [2, 50, 20]],
    teod: [{ k: 'puutumatu', n: 25 }, { k: 'boss', id: 'pillimees', n: 1 }], osad: [[['eluT', 1]], [['elup', 1]]], kust: ['pulm', 'pillimees'],
    omanik: 'Ootas varnas. Pruut vaatas tanu, siis ust, siis jälle tanu.', pilt: 'valge linane pruuditanu punase tikandi ja pikkade paeltega, nõel on veel sees' },
  kaosolg: { n: 'Käosõlg', b: 'solg4', al: 38, m: [['jook', 1], ['elu', .8], ['eluTap', .8]], p: [[12, .3], [12, .4], [12, .5]],
    teod: [{ k: 'jook', n: 25 }, { k: 'tapa', t: ['kuldkagu'], n: 8 }], osad: [[['eluT', .8]], [['vahem', .7]]], kust: ['halg', 'kuldkagu'],
    omanik: 'Mitu korda kukub, nii mitu aastat elad. Keegi luges üle saja ja jäi siis vait.', pilt: 'ümar hõbesõlg, millel istub kullatud kägu, serval pikk rida väikesi sälke' },
  peiukuub: { n: 'Peigmehe kuub', b: 'ryy8', raskus: 1, al: 40, m: [['elu', 1], ['liik', .4], ['vkoik', .6]], p: [[5, 5], [6, 5], [8, 5]],
    teod: [{ k: 'samm', n: 4000 }, { k: 'boss', id: 'pillimees', n: 1 }], osad: [[['kiirus', .5], ['loitsuk', .5]], [['elup', .8]]], kust: ['pillimees', 'pulmaline'],
    omanik: 'Tanel tantsis selles, käsi ümber tühja koha. Kuub hoiab seda kohta edasi.', pilt: 'sinine pidulik villane kuub hõbenööpidega, rinnas kaseoks, üks varrukas kõverdunud nagu kellegi ümber' },
  pillimehemynt: { n: 'Pillimehe münt', b: 'sormus5', al: 40, kuld: 1, valik: 1, m: [['kiirus', .6], ['loitsuk', .6], ['raha', 1]], p: [[3, 60], [3, 60], [3, 60]],
    teod: [], osad: [], kust: ['pillimees'],
    omanik: 'Maksti ette, et ta mängiks, kuni pruut lõpetab. Kes võtab mündi, võtab ka töö.', pilt: 'pehme kuldmünt, mis on ise sõrme ümber paindunud, peal torupill' }
});

/* Kes mida sagedamini pillab: boss, kaks lisapaika koos oma nimega koletisega ja kolm nimega koletist, kellel on oma nimekiri.
   L.nimegaVanad: esimese saare nimega koletised. Tundmatu nimega koletise saak valitakse nende seast räsiga, seega ei tohi see nimekiri kasvada. */
L.nimegaVanad = Object.keys(L.nimegaSaak);
L.bossid.pillimees = 'Pillimees'; L.lisakohad.tuletorn = 'Tuletorn'; L.lisakohad.ollekelder = 'Õllekelder'; L.NIMEGA_KOHT.evert = 'tuletorn'; L.NIMEGA_KOHT.isamees = 'ollekelder';
const SAAK = { andrus: ['tuhakirves', 'sirvilaud'], kolmkymmendyks: ['varjunuga'], pesatu: ['kaosolg', 'randlind'] };
L.paevaKohad = { pillimees: 1, tuletorn: 1, ollekelder: 1, andrus: 1, kolmkymmendyks: 1, pesatu: 1 };                  // Mäletusraamat näitab neid alles siis, kui saarel on käidud
for (const id in SAAK) { L.nimegaSaak[id] = SAAK[id]; for (const u of SAAK[id]) if (!L.nimega[u].kust.includes(id)) L.nimega[u].kust.push(id); }

/* ================= Pärand ================= */
lisa(L.komplektid, { pulmarong: { n: 'Uustalu pulmarong', klass: null, al: 38, lugu: 'Kõik tantsisid. Keegi ei lugenud, mitmendat päeva.', osad: { 2: [['elup', .8], ['liik', .6]], 3: [['kiirus', .8], ['loitsuk', .8]] }, taisosa: 4, eri: ['par_tants', 3, 1, 12], tykid: {
  pulma_kaabu: { n: 'Peigmehe kaabu', b: 'pea3', m: [['elu', 1], ['omad', .6], ['vkoik', .6]], lause: 'Paelad lehvivad ka siis, kui mees seisab.', pilt: 'must viltkaabu, ümber värvilised pulmapaelad, mille otsad lehvivad' },
  pulma_voo: { n: 'Pruudi vöö', b: 'voo2', m: [['elu', 1], ['omad', .8]], lause: 'Kirstus oli kolmkümmend vööd. See üks jäi kinkimata.', pilt: 'uus eredates värvides kirivöö, korralikult rulli keeratud, tutid kammitud' },
  pulma_kingad: { n: 'Pulmakingad', b: 'saapad2', m: [['liik', 1], ['vaist', .8], ['elu', .6]], lause: 'Tallad on terved. Tants ei ole läbi.', pilt: 'punaste paeltega mustad pulmakingad, täiesti uued, ainult ninad tolmused' },
  pulma_solg: { n: 'Laenatud sõlg', b: 'solg4', m: [['krit', .8], ['elu', .7], ['vagi', .7]], lause: 'Laenati üheks päevaks. Omanik ootab õhtut.', pilt: 'suur vana hõbesõlg, mis on rinnas natuke viltu, nõela küljes laenaja seotud punane lõngasõlm' } } } });
for (const k of ['pulmarong']) { const q = L.komplektid[k]; for (const id in q.tykid) { L.tykid[id] = Object.assign(q.tykid[id], { id, kp: k, al: q.al }, S); } }

/* ================= Peremärgid ja side ================= */
lisa(L.margid, {
  uustalu: { n: 'Uustalu', mark: 'uks ilma läveta', w: 9, relv: [['vsUnetu', .8]], ryy: [['elup', .8]], ehe: [['liik', .4]] },
  lepa: { n: 'Lepa', mark: 'kolm täppi', w: 9, relv: [['veri', .7]], ryy: [['kiirus', .5]], ehe: [['loitsuk', .6]] }
});
for (const id of ['uustalu', 'lepa']) { const m = L.margid[id]; m.talu = m.n + ' talu'; m.pilt = 'väike kasetohust ketas, millesse on põletatud peremärk: ' + m.mark; }
lisa(L.sidemed, { kihlus: { n: 'Pooleli kihlus', liik: 'abielu', talud: ['uustalu', 'lepa'], m: [['kiirus', .9], ['elu', 1.2]], miks: 'Lepa Hilja ja Uustalu Taneli pulmas on tantsitud kolm ja pool aastat. Kihlus on ikka pooleli.' } });

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

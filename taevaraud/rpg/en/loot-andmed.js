/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot-andmed.js. Ära muuda käsitsi. */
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
  koot:   { n: 'flail',   om: 3, s: [2, 3], pesa: 'relv', klass: 'sulane', kaks: 1, r: 'relv', kk: 1.45, ki: 1, ul: 2.5, lai: .25 },
  vikat:  { n: 'scythe',  om: 3, s: [2, 4], pesa: 'relv', klass: 'sulane', kaks: 1, r: 'relv', kk: 1.42, ki: .9, ul: 2.9, lai: .2 },
  oda:    { n: 'spear',    om: 3, s: [2, 4], pesa: 'relv', klass: 'sulane', kaks: 1, r: 'relv', kk: 1.45, ki: .85, ul: 3.5, lai: .2 },
  kirves: { n: 'axe', om: 2, s: [2, 3], pesa: 'relv', klass: 'sulane', r: 'relv', kk: 1.04, ki: 1.2, ul: 2, lai: .3 },
  nui:    { n: 'club',    om: 2, s: [1, 3], pesa: 'relv', klass: 'sulane', r: 'relv', kk: 1.03, ki: 1.1, ul: 2.1, lai: .25 },
  mook:   { n: 'sword',   om: 2, s: [1, 3], pesa: 'relv', klass: 'sulane', r: 'relv', kk: 1, ki: 1.45, ul: 2.2, lai: .15 },
  kilp:   { n: 'shield',   om: 3, s: [2, 3], pesa: 'vasak', klass: 'sulane', r: 'ryy', k: .3 },
  vibu:   { n: 'bow',   om: 3, s: [2, 3], pesa: 'relv', klass: 'kytt', r: 'relv', kk: 1, ki: 1.3, ul: 14, lai: .22 },
  amb:    { n: 'crossbow',    om: 3, s: [2, 3], pesa: 'relv', klass: 'kytt', r: 'relv', kk: 1.04, ki: .95, ul: 15, lai: .15 },
  pyss:   { n: 'musket',   om: 3, s: [1, 4], pesa: 'relv', klass: 'kytt', r: 'relv', kk: 1.1, ki: .5, ul: 18, lai: .38 },
  nuga:   { n: 'knife',   om: 2, s: [1, 2], pesa: 'relv', klass: 'kytt', r: 'relv', kk: .98, ki: 2, ul: 1.8, lai: .12 },
  sau:    { n: 'staff',    om: 3, s: [1, 4], pesa: 'relv', klass: 'noid', r: 'relv', kk: 1.04, ki: 1.25, ul: 11, lai: .2 },
  sirp:   { n: 'sickle',   om: 2, s: [2, 2], pesa: 'relv', klass: 'noid', r: 'relv', kk: .94, ki: 1.6, ul: 1.9, lai: .15 },
  raamat: { n: 'book', om: 2, s: [2, 2], pesa: 'vasak', klass: 'noid', r: 'ehe' },
  latern: { n: 'lantern', om: 2, s: [1, 2], pesa: 'vasak', klass: 'noid', r: 'ehe' },
  sarv:   { n: 'horn',   om: 2, s: [2, 2], pesa: 'vasak', klass: 'noid', r: 'ehe' },
  pea:    { n: 'headgear', om: 2, s: [2, 2], pesa: 'pea', r: 'ryy', k: .15 },
  ryy:    { n: 'armour',    om: 3, s: [2, 3], pesa: 'keha', r: 'ryy', k: .32 },
  kindad: { n: 'gloves', m: 1, om: 2, s: [2, 2], pesa: 'kasi', r: 'ryy', k: .12 },
  saapad: { n: 'boots', m: 1, om: 2, s: [2, 2], pesa: 'jalg', r: 'ryy', k: .12 },
  voo:    { n: 'belt',    om: 2, s: [2, 1], pesa: 'voo', r: 'ryy', k: .09 },
  solg:   { n: 'brooch',   om: 2, s: [1, 1], pesa: 'solg', r: 'ehe' },
  sormus: { n: 'ring', om: 1, s: [1, 1], pesa: 'sorm', r: 'ehe' },
  long:   { n: 'ball of yarn', om: 0, s: [1, 1], pesa: null, r: null }
};
/* Relva keskmine kahju sekundis (kordaja 1) ja terve varustuse kaitse tasemel t */
L.RELVAJOUD = t => 5.5 * Math.pow(1.068, Math.min(t, L.T_MAX) - 1);
L.KAITSEJOUD = t => { t = Math.min(t, L.T_MAX); return 12 + 6.5 * t + .14 * t * t; };

/* ---------- Baasid ----------
   n nimi, liik, al vähim eseme tase, kuni suurim tase (muidu lõputu), x tugevuse kordaja, imp alati olemas mõjud (kordajad),
   raskus rüü raskus 1–3 (kangelase keha pilt), lause, pilt (kunstnikule) */
L.baasid = {
  koot1: { n: 'Threshing flail', liik: 'koot', al: 1, x: 1, imp: [['uim', .8]], lause: 'Three generations threshed grain with this. The swipple is worn, the grain is gone.', pilt: 'lihtne viljakoot: pikk kasepuust vars ja lühem jäme varb, mida hoiab koos nahkrihm; puit kulunud heledaks' },
  koot2: { n: 'Oak flail', liik: 'koot', al: 10, x: 1.02, imp: [['uim', 1]], lause: 'The heavy half is oak. It has no light half.', pilt: 'raske viljakoot tumedast tammest, varb kuuetahuline ja jäme, rihm topelt' },
  koot3: { n: 'Ironclad flail', liik: 'koot', al: 20, x: 1.04, imp: [['uim', 1.15]], lause: 'The nails were driven in when there was no more grain.', pilt: 'viljakoot, mille varb on rautatud vitstega ja täis löödud sepanaelu, roostes' },
  koot4: { n: 'Chain flail', liik: 'koot', al: 30, x: 1.06, imp: [['uim', 1.3]], lause: 'You hear the chain before the blow comes. Sometimes that is enough.', pilt: 'sõjakoot: pikk vars, kolm lüli raudketti ja raudvitstega nuiapea' },
  vikat1: { n: 'Hay scythe', liik: 'vikat', al: 1, x: 1, imp: [['veri', .9]], lause: 'The grips are worn to fit two hands. Those hands were not yours.', pilt: 'tavaline heinavikat: pikk kõver löe, kaks käepidet, kitsas kaarjas tera' },
  vikat2: { n: 'Rye scythe', liik: 'vikat', al: 10, x: 1.02, imp: [['veri', 1]], lause: 'The rye was left uncut that summer.', pilt: 'rukkivikat vitstest rehaga löe küljes, tera laiem' },
  vikat3: { n: 'War scythe', liik: 'vikat', al: 20, x: 1.04, imp: [['veri', 1.1], ['ala', .4]], lause: 'The blade is turned upright. No one makes hay with it any more.', pilt: 'sõjavikat: tera on needitud varre otsa püsti nagu odal, hambuline selg' },
  vikat4: { n: 'Grave scythe', liik: 'vikat', al: 30, x: 1.06, imp: [['veri', 1.2], ['ala', .6]], lause: 'It mows what grows on graves. And what rises from them.', pilt: 'must vikat: tõrvatud vars mähitud linaribaga, suur sünge tera kriibitud ristidega' },
  oda1: { n: 'Hay fork', liik: 'oda', al: 1, x: 1, imp: [['visa', .7]], lause: 'The hay is up in the loft. The fork is down here, with nothing to do.', pilt: 'heinahang: pikk hele vars, otsas kolm puust piid, varrel punane mähis' },
  oda2: { n: 'Fish spear', liik: 'oda', al: 10, x: 1.02, imp: [['visa', .8], ['krit', .3]], lause: 'At night, by torchlight, every fish looks like a pike.', pilt: 'kalaahing: pikk vars, viis kitsast kisadega raudpiid' },
  oda3: { n: 'Sturgeon spear', liik: 'oda', al: 20, x: 1.04, imp: [['visa', .9], ['krit', .45]], lause: 'The sturgeon was two men long. The story was three.', pilt: 'pikk tuuraoda: rautatud vars ja neljakandiline kitsas terav leht' },
  oda4: { n: 'Bear spear', liik: 'oda', al: 30, x: 1.06, imp: [['visa', 1], ['krit', .6]], lause: 'Set the butt against the ground. The bear does the rest itself.', pilt: 'karuoda: jäme tume vars, lai leht ja ristpulk, mis hoiab karu kaugel' },
  kirves1: { n: 'Splitting axe', liik: 'kirves', al: 1, x: 1, imp: [['kritk', .7]], lause: 'The chopping block is still there, the house is not.', pilt: 'väike halukirves, lühike vars, tera täkkes' },
  kirves2: { n: 'Hewing axe', liik: 'kirves', al: 10, x: 1.02, imp: [['kritk', .9]], lause: 'It hewed logs for a house that never got its roof.', pilt: 'laia teraga tahukirves, vars kõver, teral sepamärk' },
  kirves3: { n: 'War axe', liik: 'kirves', al: 20, x: 1.04, imp: [['kritk', 1.05]], lause: 'Grandfather said it was for trees. The trees knew better.', pilt: 'habemega sõjakirves, pikk vars rautatud, teral hõbedane lookjoon' },
  kirves4: { n: 'Headsman’s axe', liik: 'kirves', al: 30, x: 1.06, imp: [['kritk', 1.25]], lause: 'The headsman left it in the block. He had not been paid.', pilt: 'väga lai poolkuukujuline timukakirves, must raud, nahaga mähitud vars' },
  /* muster: 1 = kolm pilti: harilik ilma mustrita, kirjatud ühe reaga (…_s), haruldasem üleni mustris (…_k) */
  leivalabidas: { n: 'Bread peel', liik: 'oda', al: 5, x: 1.01, muster: 1, imp: [['vtuli', .9], ['visa', .7]], lause: 'Bread in, bread out. Ghosts are handled the same way.', pilt: 'pika varrega puust leivalabidas, laba servad ahjus tumedaks tõmmanud' },
  nui1: { n: 'Laundry bat', liik: 'nui', al: 1, x: 1, muster: 1, imp: [['uim', .7]], lause: 'It got everything clean, if it held still.', pilt: 'lai nikerdatud puust pesukurikas ümara käepidemega' },
  nui2: { n: 'Flax beater', liik: 'nui', al: 12, x: 1.03, muster: 1, imp: [['uim', .85]], lause: 'The flax was beaten until it gave in.', pilt: 'kitsas pikk puust kolgits lina pehmeks löömiseks, käepidemel nöör' },
  nui3: { n: 'Mangle board', liik: 'nui', al: 25, x: 1.06, muster: 1, imp: [['uim', 1], ['kaitse', .4]], lause: 'The groom carved it for his bride. She found a better use for it.', pilt: 'tamme kurikas pesu rullimiseks, üleni nikerdatud, käepideme otsas nupp' },
  mook1: { n: 'Short sword', liik: 'mook', al: 1, x: 1, imp: [['krit', .7]], lause: 'The Crown’s mark has been filed off. In a hurry.', pilt: 'lühike sirge mõõk, lihtne ristkaitse, nahkne käepide, tera roostetäpiline' },
  mook2: { n: 'Crown sword', liik: 'mook', al: 10, x: 1.02, imp: [['krit', .9]], lause: 'Every soldier had one. Not every grave does.', pilt: 'Rootsi sõduri sirge mõõk vasest korvkaitsega' },
  mook3: { n: 'Cavalry sword', liik: 'mook', al: 20, x: 1.04, imp: [['krit', 1], ['kiirus', .3]], lause: 'The horse is gone. The sword itself remembers the height.', pilt: 'pikk kergelt kaardus ratsamõõk, messingist kaitse, punane tutt' },
  mook4: { n: 'Knight’s sword', liik: 'mook', al: 30, x: 1.06, imp: [['krit', 1.25]], lause: 'Older than the manor. Someone has kept it sharp all this time.', pilt: 'keskaegne lai rüütlimõõk, sirge ristkaitse, ümar nupp, verevagu teral' },
  kilp1: { n: 'Plank shield', liik: 'kilp', al: 1, x: .95, blokk: 14, imp: [], lause: 'Half a granary door. The other half stayed in the doorway.', pilt: 'laudadest naelutatud kilp, üks uksehing on küljes' },
  kilp2: { n: 'Hide shield', liik: 'kilp', al: 10, x: 1, blokk: 16, imp: [], lause: 'The ox whose hide this is lived longer than its master.', pilt: 'ümar puukilp härjanahaga kaetud, naastud äärel' },
  vaadipohi: { n: 'Barrel head', liik: 'kilp', al: 15, x: 1.03, blokk: 17, muster: 1, imp: [['vkylm', .5]], lause: 'The beer ran out. The bottom stayed.', pilt: 'ümar õllevaadi põhi raudvitsaga, keskele lõigatud kaheksakand' },
  kilp3: { n: 'Ironclad shield', liik: 'kilp', al: 20, x: 1.05, blokk: 18, imp: [], lause: 'The dents show which way they came from.', pilt: 'raudvitstega puukilp, keskel raudkumerus, mõlgid' },
  kilp4: { n: 'Gate shield', liik: 'kilp', al: 30, x: 1.25, blokk: 21, imp: [['liik', -.3]], lause: 'You do not carry it. You stand with it.', pilt: 'kõrge kandiline raudplaatidest kilp nagu väravapool, needid ja lukuauk' },
  vibu1: { n: 'Juniper bow', liik: 'vibu', al: 1, x: 1, imp: [['kiirus', .5]], lause: 'Juniper does not break. It remembers.', pilt: 'lihtne kadakapuust vibu, koor on veel küljes, linane nöör' },
  vibu2: { n: 'Hunting bow', liik: 'vibu', al: 10, x: 1.02, imp: [['kiirus', .6]], lause: 'The string is new, the bow is old and the hunter is missing.', pilt: 'siledaks kulunud jahivibu, käepide mähitud põdranahaga' },
  vibu3: { n: 'Longbow', liik: 'vibu', al: 20, x: 1.04, imp: [['kiirus', .6], ['krit', .4]], lause: 'Taller than the man who made it.', pilt: 'väga pikk jugapuust vibu, otstes sarvest otsikud' },
  vibu4: { n: 'Horn bow', liik: 'vibu', al: 30, x: 1.06, imp: [['kiirus', .9], ['krit', .4]], lause: 'Three horns, two winters of glue and one shot no one hears.', pilt: 'liitvibu sarvest, puust ja kõõlusest, tagasi painutatud otstega' },
  amb1: { n: 'Hunting crossbow', liik: 'amb', al: 1, x: 1, imp: [['labi', 1]], lause: 'The baron’s huntsmen shot roe deer with it. And sometimes runaways.', pilt: 'lihtne jahiamb: puust pära, raudne vibukaar, jalus ees' },
  amb2: { n: 'Windlass crossbow', liik: 'amb', al: 13, x: 1.03, imp: [['labi', 1]], lause: 'You can wind it in peace. If there is time.', pilt: 'raske amb vändaga vintsi ja nööridega' },
  amb3: { n: 'Wall crossbow', liik: 'amb', al: 26, x: 1.06, imp: [['labi', 2]], lause: 'Made to stand on a wall. The wall is gone.', pilt: 'suur kindluseamb, paks teraskaar, rautatud pära, polt peal' },
  pyss1: { n: 'Matchlock', liik: 'pyss', al: 3, x: 1, imp: [['kritk', 1]], lause: 'No use threatening anyone with it in the rain.', pilt: 'pikk tahtlukuga püss, hõõguv nöör luku küljes, kulunud pära' },
  pyss2: { n: 'Musket', liik: 'pyss', al: 14, x: 1.03, imp: [['kritk', 1.25]], lause: 'Three orders to load, one to fire.', pilt: 'sõjaväe musket ränilukuga, vasest detailid, kanderihm' },
  pyss3: { n: 'Rifle', liik: 'pyss', al: 27, x: 1.06, imp: [['kritk', 1.5]], lause: 'There is a twist inside the barrel. The huntsman called it a sin and went on shooting.', pilt: 'lühem kaheksakandilise rauaga vintpüss, pära nikerdatud põdraga' },
  nuga1: { n: 'Sheath knife', liik: 'nuga', al: 1, x: 1, imp: [['krit', .7]], lause: 'For cutting bread. The bread has run out.', pilt: 'väike kasekäepidemega puss, tera õhukeseks ihutud' },
  nuga2: { n: 'Belt knife', liik: 'nuga', al: 10, x: 1.02, imp: [['krit', .85]], lause: 'Every man had one. The women had a sharper one.', pilt: 'vöönuga vasest otsikuga nahktupes' },
  nuga3: { n: 'Hunting knife', liik: 'nuga', al: 20, x: 1.04, imp: [['krit', 1]], lause: 'The sheath is older than the blade, and the blade is older than you.', pilt: 'lai jahinuga sarvest käepidemega, tera seljal hambad' },
  nuga4: { n: 'Skinning knife', liik: 'nuga', al: 30, x: 1.06, imp: [['krit', 1.1], ['veri', .8]], lause: 'The skin comes off in one pull. The question is whose.', pilt: 'kõver nülginuga musta luust käepidemega, teral konks' },
  sau1: { n: 'Birch stick', liik: 'sau', al: 1, x: 1, imp: [['loitsuk', .5]], lause: 'There are letters in the bark. They are not from any alphabet.', pilt: 'kõver kasest kepp, valgesse koorde on lõigatud märgid' },
  sau2: { n: 'Rowan staff', liik: 'sau', al: 10, x: 1.02, imp: [['loitsuk', .6], ['vhing', .5]], lause: 'Rowan keeps evil away. It depends which side is evil.', pilt: 'pihlakane sau, otsas kuivanud marjakobar ja punane lõng' },
  sau3: { n: 'Root staff', liik: 'sau', al: 20, x: 1.04, imp: [['loitsuk', .7], ['kestus', .5]], lause: 'It grew downwards.', pilt: 'keerdunud juurest sau, otsas haarab juur kivi' },
  sau4: { n: 'Oak staff', liik: 'sau', al: 30, x: 1.06, imp: [['loitsuk', .9], ['vagi', .5]], lause: 'The oak gave the branch itself. At least so they say.', pilt: 'jäme tume tammesau, ülemine ots nagu hargnev sarv, raudvits all' },
  sirp1: { n: 'Grain sickle', liik: 'sirp', al: 1, x: 1, imp: [['eluL', .6]], lause: 'There are still ears of grain between its teeth.', pilt: 'väike hambuline viljasirp puust käepidemega' },
  sirp2: { n: 'Herb sickle', liik: 'sirp', al: 13, x: 1.03, imp: [['eluL', .8]], lause: 'It cuts only what you can name.', pilt: 'peenike terav rohusirp, käepideme küljes kuivatatud rohukimp' },
  sirp3: { n: 'Silver sickle', liik: 'sirp', al: 26, x: 1.06, imp: [['eluI', .5]], lause: 'Made of church silver. Whoever melted it isn’t saying.', pilt: 'hõbedane sirp, teral hääbunud ladinakeelne kiri' },
  raamat1: { n: 'ABC book', liik: 'raamat', al: 1, x: 1, imp: [['vagi', .8]], lause: 'There is a cockerel on the first page. Someone has poked out its eyes.', pilt: 'õhuke kulunud aabits, kaanel kukk' },
  raamat2: { n: 'Hymn book', liik: 'raamat', al: 13, x: 1, imp: [['vagi', .9], ['loitsuk', .4]], lause: 'The tunes are all there. One word has been cut out of one hymn.', pilt: 'paks nahkköites lauluraamat, vasest klambrid, üks leht lõigatud' },
  raamat3: { n: 'Witch’s book', liik: 'raamat', al: 26, x: 1, imp: [['vagi', 1.1], ['loitsuk', .6]], lause: 'The last page is empty and always warm.', pilt: 'tume käsitsi õmmeldud raamat, kaanel joonitud silmad ja sõlmed' },
  sarv1: { n: 'Herding horn', liik: 'sarv', al: 1, x: 1, muster: 1, imp: [['kaaslK', .6]], lause: 'The cows came home. So did other things.', pilt: 'kõver karjasarv tohust võrudega, punase paelaga kaela riputamiseks' },
  sarv2: { n: 'Billy-goat horn', liik: 'sarv', al: 13, x: 1, muster: 1, imp: [['kaaslK', .7], ['vagi', .4]], lause: 'The goat gave it willingly. At least it looked that way.', pilt: 'tume rõngaline sokusarv, otsas puust huulik' },
  sarv3: { n: 'Ox horn', liik: 'sarv', al: 26, x: 1, muster: 1, imp: [['kaaslK', .9], ['kaaslE', .5]], lause: 'When it was blown, every dog in the parish raised its head.', pilt: 'suur hele härjasarv musta otsaga, vaskne serv' },
  latern1: { n: 'Stable lantern', liik: 'latern', al: 1, x: 1, imp: [['valgus', 1]], lause: 'It hung in the stable for seven winters and never once set the straw on fire.', pilt: 'plekist tallilatern sarvplaatidega, tuhm küünal sees' },
  latern2: { n: 'Watch lantern', liik: 'latern', al: 13, x: 1, imp: [['valgus', 1], ['vhing', .6]], lause: 'The watchman fell asleep. The lantern did not.', pilt: 'kandiline raudlatern klaasidega, rõngas peal, ere leek' },
  latern3: { n: 'Soul lantern', liik: 'latern', al: 26, x: 1, imp: [['valgus', 1.2], ['kaaslK', .6]], lause: 'It burns only while someone is looking at it.', pilt: 'mustaks tõmbunud vasklatern, sees sinakas leek näoga' },
  pea1: { n: 'Woollen cap', liik: 'pea', al: 1, x: .8, raskus: 1, imp: [['vkylm', .5]], lause: 'Knitted in a hurry. The ears were left out.', pilt: 'hall kootud villamüts punase äärega' },
  pea2: { n: 'Fur hat', liik: 'pea', al: 7, x: .9, raskus: 1, imp: [['vkylm', .7]], lause: 'Fox, hare and one the seller did not name.', pilt: 'karvamüts kõrvaklappidega, mitut värvi karusnahk' },
  pea3: { n: 'Felt hat', liik: 'pea', al: 15, x: .9, raskus: 1, imp: [['leid', .4], ['vagi', .4]], lause: 'The brim is bent down so the face can’t be seen.', pilt: 'must laia äärega viltkaabu, ühel küljel kuivanud oks' },
  pea4: { n: 'Iron hat', liik: 'pea', al: 21, x: 1.1, raskus: 2, imp: [['elu', .4]], lause: 'The dent is at the back. Its owner was running.', pilt: 'lihtne raudne äärega kiiver, mõlk taga, nahkrihm' },
  pea5: { n: 'Visored helm', liik: 'pea', al: 31, x: 1.3, raskus: 3, imp: [['vahem', .5]], lause: 'Inside, at eye level, two crosses are scratched.', pilt: 'vana rüütlikiiver liikuva visiiriga, roostejooned' },
  ryy1: { n: 'Tow shirt', liik: 'ryy', al: 1, kuni: 12, x: .75, raskus: 1, imp: [['vaist', .6]], lause: 'Rough as a word that should not have been said.', pilt: 'kare takune särk nööriga kaelas, õmblused jämedad' },
  ryy2: { n: 'Homespun coat', liik: 'ryy', al: 5, kuni: 22, x: .85, raskus: 1, imp: [['elu', .4]], lause: 'There is a pocket under the flap. In the pocket is dry bread.', pilt: 'hall villane vammus, punased paelad, kõrge krae' },
  ryy3: { n: 'Sheepskin coat', liik: 'ryy', al: 10, kuni: 30, x: 1, raskus: 2, imp: [['vkylm', .9]], lause: 'Seven sheep and one cruel winter.', pilt: 'lambanahkne kasukas, karv sees, seljas tikitud kiri' },
  ryy4: { n: 'Buff coat', liik: 'ryy', al: 16, x: 1.12, raskus: 2, imp: [['elu', .5]], lause: 'The hole was patched. The man was not.', pilt: 'paksust härjanahast koller, rihmad ja vaskpandlad, paik südame kõrval' },
  ryy5: { n: 'Breastplate', liik: 'ryy', al: 22, x: 1.28, raskus: 3, imp: [['vahem', .6]], lause: 'Over the heart there is a dent, not a hole.', pilt: 'mustaks värvitud rinnaraud nahkrihmadega, keskel mõlk' },
  ryy6: { n: 'Scale armour', liik: 'ryy', al: 31, x: 1.45, raskus: 3, imp: [['vahem', .9], ['liik', -.25]], lause: 'Each scale is riveted on its own. Together they hold.', pilt: 'raudsoomustega rüü, soomused nagu kalal, õlaplaadid' },
  ryy7: { n: 'Church coat', liik: 'ryy', al: 24, x: .85, raskus: 1, imp: [['vagi', .9], ['loitsuk', .5]], lause: 'Black, clean and too big. It belonged to someone people believed.', pilt: 'pikk must kirikukuub, valge krae, rida väikesi nööpe' },
  kindad1: { n: 'Woollen gloves', liik: 'kindad', al: 1, x: .8, imp: [['vkylm', .3]], lause: 'The pattern stops at the thumb. The knitter ran out of time.', pilt: 'kootud kirikindad, tähemuster, pöial poolik' },
  kindad2: { n: 'Leather gloves', liik: 'kindad', al: 10, x: .95, imp: [['krit', .35]], lause: 'The right glove is more worn. The left had nothing to hold.', pilt: 'pruunid nahkkindad, parem kulunud läikima' },
  kindad3: { n: 'Ironclad gloves', liik: 'kindad', al: 20, x: 1.15, imp: [['raudK', .35]], lause: 'The fist closes by itself.', pilt: 'nahkkindad raudliistudega sõrmenukkidel' },
  kindad4: { n: 'Gauntlets', liik: 'kindad', al: 30, x: 1.35, imp: [['kritk', .4]], lause: 'Count your fingers. Before and after.', pilt: 'raudsed soomuskindad, liigendatud sõrmed' },
  saapad1: { n: 'Rawhide shoes', liik: 'saapad', al: 1, x: .75, imp: [['liik', .5]], lause: 'One hide, one lace and the whole world ahead.', pilt: 'pehmest nahast pastlad pika paelaga' },
  saapad2: { n: 'High boots', liik: 'saapad', al: 10, x: .95, imp: [['liik', .6]], lause: 'There are holes in the soles, but they were honestly walked.', pilt: 'kõrged määritud säärikud, tald paigatud' },
  saapad3: { n: 'Riding boots', liik: 'saapad', al: 20, x: 1.1, imp: [['liik', .75]], lause: 'The spurs have been taken off. The horse agreed.', pilt: 'üle põlve ratsasaapad, lai tagasi pööratud säär' },
  saapad4: { n: 'Iron boots', liik: 'saapad', al: 30, x: 1.4, imp: [['liik', .4], ['vahem', .4]], lause: 'You do not sneak in these. You arrive.', pilt: 'raudplaatidega saapad, teravad ninad' },
  voo1: { n: 'Rope belt', liik: 'voo', al: 1, x: .8, imp: [['elu', .35]], lause: 'Holds trousers up and evil off. It does better with the trousers.', pilt: 'punutud kanepinöörist vöö, sõlm ees' },
  voo2: { n: 'Woven belt', liik: 'voo', al: 9, x: .9, imp: [['omad', .5]], lause: 'Every row means something. One other person can still read it.', pilt: 'kootud punavalge kirivöö tuttidega' },
  voo3: { n: 'Leather belt', liik: 'voo', al: 19, x: 1.1, imp: [['elu', .55]], lause: 'It has more holes than years.', pilt: 'lai nahkrihm raudpandlaga, palju lisaauke' },
  voo4: { n: 'Copper belt', liik: 'voo', al: 29, x: 1.35, imp: [['elu', .5], ['jook', .6]], lause: 'It chimes when you dance. It has not chimed for a long time.', pilt: 'vaskplaatidest vöö rippuvate kettidega' },
  solg1: { n: 'Ring brooch', liik: 'solg', al: 1, x: 1, imp: [['vagi', .4]], lause: 'Keeps the shirt closed and the evil eye out.', pilt: 'lihtne ümar hõbedane vitssõlg nõelaga' },
  solg2: { n: 'Red-stone brooch', liik: 'solg', al: 13, x: 1, imp: [['elu', .4], ['vagi', .4]], lause: 'The red stones are glass. No one said so, not even when giving it away.', pilt: 'hõbedane prees kuue punase klaaskiviga' },
  solg3: { n: 'Cone brooch', liik: 'solg', al: 26, x: 1, imp: [['elu', .5], ['vkoik', .5]], lause: 'The bigger the brooch, the further it shows that the farm has a daughter.', pilt: 'suur kooniline hõbedast kuhiksõlg graveeritud lehtedega' },
  sormus1: { n: 'Copper ring', liik: 'sormus', al: 1, x: 1, imp: [['raha', .3]], lause: 'Turns your finger green. The promise still holds.', pilt: 'lihtne vaskne sõrmus, roheline kiht' },
  sormus2: { n: 'Silver ring', liik: 'sormus', al: 10, x: 1, imp: [['vhing', .5]], lause: 'There are two letters inside. One has been filed off.', pilt: 'hõbedane sõrmus, seespool kriibitud tähed' },
  sormus3: { n: 'Stone ring', liik: 'sormus', al: 20, x: 1, imp: [['vkoik', .4]], lause: 'The stone is from the shore. Never take anything from the sea without asking.', pilt: 'raudsõrmus halli rannakiviga' },
  sormus4: { n: 'Gold ring', liik: 'sormus', al: 30, x: 1, imp: [['leid', .5]], lause: 'Under the gold is copper. Under the copper is the mark of someone’s finger.', pilt: 'kitsas kulunud kuldsõrmus' },
  long: { n: 'Ball of yarn', liik: 'long', al: 1, x: 0, imp: [], lause: 'The pattern is inside the yarn. Laas and Ell both know how it got there.', pilt: 'punasest villasest lõngast kera, mille sees kumab õrn muster' }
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
    rehepeks: { o: { koodilook: ['Flail strike', 'kahju ala lask'], rehering: ['Threshing ring', 'kahju ala hind'], viljapeks: ['Pounding', 'kahju ala lask'], tuulamine: ['Winnowing', 'ala taast kestus'], raskekasi: ['Heavy hand'], kuhilas: ['Stook'] } },
    kivimyyr: { o: { kilbilook: ['Shield bash', 'kahju ala taast'], okastara: ['Thorn fence', 'kahju kestus taast'], kivinahk: ['Stone skin', 'kestus taast hind'], karjatus: ['Bellow', 'ala kestus taast'], vanaraud: ['Old iron'], kitsasvarav: ['Narrow gate'] } },
    raev: { o: { soost: ['Charge', 'kahju ala taast'], harjahype: ['Ox leap', 'kahju ala taast'], verevihm: ['Blood rain', 'kahju ala hind'], viha: ['Rage', 'kestus taast hind'], verejanu: ['Bloodthirst'], viimnejoud: ['Last strength'] } }
  },
  kytt: {
    vibu: { o: { kaksiknool: ['Twin arrow', 'kahju lask hind'], noolevihm: ['Rain of arrows', 'kahju ala kestus'], labinool: ['Piercing arrow', 'kahju taast hind'], tulinool: ['Fire arrow', 'kahju ala lask'], teravsilm: ['Keen eye'], tuulejalg: ['Windfoot'] } },
    pyynised: { o: { hundirauad: ['Wolf trap', 'kahju lask kestus'], vorguheide: ['Net throw', 'ala kestus taast'], torvapada: ['Tar pot', 'ala kestus taast'], pyssirohi: ['Powder keg', 'kahju ala lask'], kannatlik: ['Patient'], rebasekaval: ['Fox’s cunning'] } },
    jalitus: { o: { jahikoer: ['Hound', 'kahju lask taast'], jaljemark: ['Hunter’s mark', 'kahju kestus hind'], varjumine: ['Hide', 'kahju kestus taast'], tagasihype: ['Leap back', 'kahju lask taast'], karjavaist: ['Pack sense'], jaljekytt: ['Tracker'] } }
  },
  noid: {
    tulepikne: { o: { tulekera: ['Fireball', 'kahju ala lask'], piksenool: ['Lightning bolt', 'kahju lask hind'], tulering: ['Ring of fire', 'kahju ala kestus'], kouehaal: ['Voice of thunder', 'kahju ala kestus'], hooguvsyda: ['Glowing heart'], pinge: ['Tension'] } },
    vesiudu: { o: { jaanool: ['Ice bolt', 'kahju lask hind'], halla: ['Hoarfrost', 'kahju ala taast'], udukate: ['Shroud of mist', 'ala kestus taast'], veepeegel: ['Water mirror', 'kahju kestus taast'], kylmveri: ['Cold blood'], allikas: ['Spring'] } },
    hinged: { o: { hingekutse: ['Call of souls', 'kahju lask kestus'], eluimu: ['Life drain', 'kahju lask hind'], needmine: ['Cursing', 'kahju ala kestus'], esivanemad: ['Ring of ancestors', 'kahju lask kestus'], surnutetark: ['Sage of the dead'], hingehind: ['Price of the soul'] } }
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
for (const id in L.margid) { const m = L.margid[id]; m.id = id; m.talu = '' + m.n + ' farm'; m.pilt = 'väike kasetohust ketas, millesse on põletatud peremärk: ' + m.mark; }

/* ---------- Sidemed ----------
   liik: abielu (tasakaalus ja tugev), vaen (väga tugev, aga hinnaga), võlg (maksab hiljem), sõprus (jagab kaaslasega), sugulus.
   talud: millised märgid peavad ühes esemes olema (kordused loevad); m kordajad (negatiivne = hind); eri erivägi; miks: talude lugu, millest side selgub */
L.SIDELIIGID = { abielu: 'Marriage', vaen: 'Feud', volg: 'Debt', soprus: 'Friendship', sugulus: 'Kinship' };
L.sidemed = {
  kolmpaeva:    { n: 'Three days of marriage', liik: 'abielu', talud: ['tammiku', 'rebase'], m: [['kahjup', .5], ['krit', .6], ['elup', .6]], miks: 'Leenu of Rebase married into Tammiku, to Hans, the younger brother. On the third day the conscripts’ cart came.' },
  pulmakindad:  { n: 'Wedding gloves', liik: 'abielu', talud: ['kadaka', 'mere'], m: [['vkylm', 1.2], ['elu', .8], ['kiirus', .6]], miks: 'Mari of Kadaka knitted wedding gloves for Toomas of Mere. After the storm they were found on an oar, the fingers around the wood.' },
  kaasavara:    { n: 'A bucket for a dowry', liik: 'abielu', talud: ['koidu', 'allika'], m: [['eluT', .9], ['vagiT', .8], ['jook', .8]], miks: 'The master of Koidu took a wife from Allika. Her dowry was a bucket of water from a well that did not run dry even in the famine.' },
  seppjanoid:   { n: 'A smith fears no fire', liik: 'abielu', talud: ['sepa', 'pihlaka'], m: [['tulip', 1], ['vtuli', 1], ['kahjup', .4]], miks: 'The younger son of Sepa took a wife from Pihlaka when others were already whispering of witches. A smith fears no fire.' },
  ykskiri:      { n: 'One letter', liik: 'abielu', talud: ['toome', 'luige'], m: [['taast', .8], ['loitsuk', .8], ['xp', .8]], miks: 'The only letter from Toome’s son came to Luige. The singer could not read, but she sang it out as if she could.' },
  mesipuu:      { n: 'To the bees in gloves', liik: 'abielu', talud: ['manni', 'kadaka'], m: [['myrkp', .8], ['vmyrk', 1], ['eluTap', .9]], miks: 'The eldest daughter of Kadaka married into Männi. She always wore gloves at the hives, for she had seven sisters’ worth of them.' },
  yhelehmaparast:{ n: 'Over one cow', liik: 'vaen', talud: ['karja', 'hundi'], m: [['kahjup', 1.1], ['eluI', .9], ['elup', -1.6]], miks: 'The Karja farm’s cow went missing and there was blood on Hundi’s doorstep. No more proof was asked for. Two days later the cow came home by itself.' },
  valekaal:     { n: 'False weight', liik: 'vaen', talud: ['veski', 'nurme'], m: [['kritk', 1.6], ['raha', 1.4], ['kaitsep', -1.8]], miks: 'For three years the miller weighed Nurme’s grain in his own favour. The master of Nurme could count, and waited three years before he said so.' },
  kolmristi:    { n: 'Three crosses on the complaint', liik: 'vaen', talud: ['nurme', 'pihlaka'], m: [['tuliK', 1.7], ['tulip', 1], ['vtuli', -1.6]], miks: 'On the complaint against the Pihlaka family there were three crosses. All three were drawn by the master of Nurme, because the Pihlaka field lay next to his own.' },
  aedvahel:     { n: 'A wall through the yard', liik: 'vaen', talud: ['kivi', 'saare'], m: [['kaitsep', 2], ['vahem', 1.1], ['liik', -.7]], miks: 'The twins of Saare fell out and had the old man of Kivi build a wall through the yard. They both still went to eat in the same kitchen.' },
  hundijaht:    { n: 'Rebase had the dogs', liik: 'vaen', talud: ['hundi', 'rebase'], m: [['liik', .8], ['vaist', 1.3], ['kiirus', .8], ['kaitsep', -1.5]], miks: 'When the master of Hundi was driven into the forest, dogs ran ahead, and the dogs were Rebase’s.' },
  veevolg:      { n: 'Water debt', liik: 'volg', talud: ['nurme', 'allika'], m: [['vagi', .9]], eri: ['side_vesi', 100, 50], miks: 'During the famine the Nurme farm carted water from Allika’s well. Payment was left for autumn, and for Nurme no autumn came.' },
  jahuvolg:     { n: 'Flour debt', liik: 'volg', talud: ['veski', 'tammiku'], m: [['joud', .7]], eri: ['side_jahu', 45, 15], miks: 'The Tammiku brothers were conscripted and the flour was never paid for. The miller wrote the debt under their names, because the names were still there.' },
  ankruvolg:    { n: 'A borrowed anchor', liik: 'volg', talud: ['sepa', 'mere'], m: [['kaitse', .8]], eri: ['side_ankur', 35, 5], miks: 'The men of Mere took an anchor from Sepa on credit. The anchor washed back ashore, the men did not, and the smith would not take it back.' },
  reisiraha:    { n: 'Travel money', liik: 'volg', talud: ['kivi', 'toome'], m: [['liik', .7], ['taast', .8]], eri: ['side_reis', 2], miks: 'The old man of Kivi gave Toome’s boy money for the journey. “Pay it back when you come,” he said, and went on laying stones.' },
  nimevolg:     { n: 'A debt of names', liik: 'volg', talud: ['koidu', 'tuhja'], m: [['vhing', 1]], eri: ['side_nimi', 180, 40], miks: 'The people of the Tühja farm were buried in Koidu’s soil. Beside whom, no one knows any more, and no one has said sorry.' },
  yhespingis:   { n: 'In the same church pew', liik: 'soprus', talud: ['hundi', 'pihlaka'], m: [['kahjup', .4], ['kaaslK', 1.4], ['hingp', .6]], miks: 'One was taken for a werewolf, the other for a witch. In church they sat in the same pew, because no one let them into the others.' },
  laulkaldal:   { n: 'A song on the shore', liik: 'soprus', talud: ['luige', 'mere'], m: [['eluT', 1.2], ['kaaslE', 1.4], ['vkylm', .6]], miks: 'Luige’s singer sang on the shore until the boats came home. On the night of the storm she sang till morning.' },
  mesivesi:     { n: 'Honey for water', liik: 'soprus', talud: ['manni', 'allika'], m: [['jook', 1.4], ['eluTap', 1], ['kaaslE', .9]], miks: 'Männi took honey to Allika and got water in return. Neither side kept accounts.' },
  aedkarjale:   { n: 'A wall for the herd', liik: 'soprus', talud: ['kivi', 'karja'], m: [['kaitse', 1.2], ['kaaslE', 1.5], ['elu', .6]], miks: 'Kivi built a wall for Karja’s animals. The stones came from Karja’s field, there were plenty of them.' },
  poidlakiri:   { n: 'The thumb pattern', liik: 'soprus', talud: ['kadaka', 'rebase'], m: [['krit', .8], ['kiirus', .7], ['kaaslK', .8]], miks: 'The daughters of Kadaka taught Leenu of Rebase to knit. At the thumb her pattern always got muddled, and so it stayed.' },
  kaksikud:     { n: 'Twins', liik: 'sugulus', talud: ['saare', 'saare'], m: [['pikneK', .5]], eri: ['side_kaksik', 12], miks: 'The twins of Saare were so alike that their mother put a dot of soot on one’s nose. Afterwards she forgot whose.' },
  kolmvenda:    { n: 'Three brothers', liik: 'sugulus', talud: ['tammiku', 'tammiku', 'tammiku'], m: [['joud', 1.4], ['kahjup', .8], ['visa', 1]], miks: 'The three brothers of Tammiku were conscripted on one morning: Mart, Jaak and Hans. Their mother packed the same loaf for each.' },
  kolmpaadis:   { n: 'Three men in one boat', liik: 'sugulus', talud: ['mere', 'mere', 'mere'], m: [['kylmp', 1.4], ['vkylm', 1.4], ['jaat', 1]], miks: 'The father of Mere and his two sons went out in one boat, because of three boats only one was sound.' },
  seitseode:    { n: 'Seven sisters', liik: 'sugulus', talud: ['kadaka', 'kadaka', 'kadaka'], m: [['vkoik', 1.6], ['omad', 1], ['kiirus', .8]], miks: 'The Kadaka family had seven daughters and fourteen gloves. There was never one left over.' },
  vanaisavasar: { n: 'Grandfather’s hammer', liik: 'sugulus', talud: ['sepa', 'koidu'], m: [['raudp', 1], ['kaitse', 1], ['vahem', .6]], miks: 'Smith Laas’s grandfather was from the Sepa farm. Laas lives in Koidu, but the hammer came along and still rings differently from the others.' },
  kumbneist:    { n: 'Which of them', liik: 'abielu', talud: ['tammiku', 'rebase', 'toome'], m: [['kahjup', .8], ['krit', 1], ['taast', 1], ['elup', .8]], miks: 'Toome’s son and Hans of Tammiku left on the same cart. The letter said one of them was dead. Which one, Leenu of Rebase never learned: the ink had run.' },
  kolmruutu:    { n: '———', liik: 'sugulus', talud: ['tuhja', 'tuhja', 'tuhja'], m: [['oskK', 1], ['vsNimetu', 1.5], ['omad', 1.4]], miks: 'Three empty squares side by side. Someone carved them into the granary door and did not say why. That is the story of the Tühja farm: that there is no story.' }
};
for (const id in L.sidemed) L.sidemed[id].id = id;

/* ---------- Needused ----------
   hea: tugev külg, hind: päris puudus (kordajad; oskus: juhuslik oskus). Elli käe all kaob hind ja kaob ka pool tugevusest. */
L.needused = {
  pime:     { n: 'Curse of darkness', o: 'dark', hea: [['kahjup', 1.5]], hind: [['valgus', -2]], tekst: 'Light grows tired beside it.' },
  nalg:     { n: 'Curse of hunger', o: 'hungry', hea: [['eluTap', 2.2], ['kiirus', .8]], hind: [['jook', -2]], tekst: 'It eats before you do.' },
  klaas:    { n: 'Curse of glass', o: 'brittle', hea: [['kritk', 2], ['krit', 1]], hind: [['elup', -2.2]], tekst: 'Everything sharp is also brittle.' },
  raskus:   { n: 'Curse of the burden', o: 'heavy', hea: [['kaitsep', 2.4], ['elup', 1.2]], hind: [['liik', -.9]], tekst: 'You are carrying someone you cannot see.' },
  kiire:    { n: 'Curse of haste', o: 'hasty', hea: [['kiirus', 1.7], ['liik', .5]], hind: [['vahem', -2.2]], tekst: 'Whoever hurries leaves themselves open.' },
  janu:     { n: 'Curse of thirst', o: 'thirsty', hea: [['eluI', 1.9], ['kahjup', .5]], hind: [['eluT', -.9]], tekst: 'If you do not strike, it drinks from you.' },
  vaikus:   { n: 'Curse of silence', o: 'silent', hea: [['taast', 1.8], ['kahjup', .7]], hind: [['vagiT', -.9]], tekst: 'Power goes out and does not come back.' },
  ahnus:    { n: 'Curse of greed', o: 'greedy', hea: [['leid', 2.2], ['raha', 2]], hind: [['kahjup', -.35], ['vahem', -1]], tekst: 'Your hands are always full. Little is left for striking.' },
  uni:      { n: 'Curse of sleep', o: 'sleepy', hea: [['elup', 2], ['vahem', 1.4]], hind: [['kiirus', -.9], ['loitsuk', -.9]], tekst: 'It is tired. Now you are too.' },
  kadedus:  { n: 'Curse of envy', o: 'envious', hea: [['kahjup', 1.2], ['krit', .8]], hind: [['kaaslK', -1.6], ['kaaslE', -1.4]], tekst: 'It cannot stand anyone at your side.' },
  korbemine:{ n: 'Curse of burning', o: 'scorched', hea: [['tuliK', 1.8], ['tulip', 1]], hind: [['vtuli', -1.6]], tekst: 'What burns also burns in the hand.' },
  hall:     { n: 'Curse of hoarfrost', o: 'frozen', hea: [['kylmK', 1.8], ['kylmp', 1]], hind: [['vkylm', -1.6]], tekst: 'Your fingers stick. When you pull them off, something stays behind.' },
  ussipiim: { n: 'Curse of snake’s milk', o: 'poisoned', hea: [['myrkK', 1.8], ['myrkp', 1]], hind: [['vmyrk', -1.6]], tekst: 'The sweet smell does not wash off.' },
  kaibja:   { n: 'Curse of the claimant', o: 'demanding', hea: [['oskK', 1], ['vagi', 1]], hind: [], eri: ['needus_kaibaja', 45], tekst: 'Someone follows you and asks for their thing back.' },
  yksiopetus: { n: 'Curse of one lesson', o: 'stubborn', hea: [['osk', 1.6, '?']], hind: [['kahjup', -.3]], tekst: 'It knows one thing very well. It will not hear of anything else.' },
  isandaviha: { n: 'Curse of the master’s wrath', o: 'hating', hea: [['vsBoss', 2.6], ['vsEliit', 1.8]], hind: [['kahjup', -.4]], tekst: 'It does not bother with the small.' },
  tyhikaivus: { n: 'Curse of the loser', o: 'losing', hea: [['omad', 2.6]], hind: [['xp', -3], ['raha', -1.4]], tekst: 'What you get, you lose. Not all of it.' }
};
for (const id in L.needused) L.needused[id].id = id;

/* ---------- Tooraine ja muud asjad, mis võivad maha kukkuda ---------- */
L.tooraine = {
  raud:   { n: 'Iron', os: 'iron', kirjeldus: 'Melted from common and patterned items. With it Laas can do everything that does not have to remember anything.', pilt: 'väike must rauakang, sepahaamri jäljed' },
  kiri:   { n: 'Pattern yarn', os: 'pattern yarn', kirjeldus: 'A pattern unravelled from patterned and mighty items.', pilt: 'punasest ja sinisest lõngast viht' },
  hing:   { n: 'Soul iron', os: 'soul iron', kirjeldus: 'It is left when you melt an item that had a name. Warm even in winter.', pilt: 'kahvatult helendav metallitilk peopesasuurusel kivil' },
  taevas: { n: 'Sky-iron', os: 'sky-iron', kirjeldus: 'A cold black shard with glowing cracks. It remembers everything it is told.', pilt: 'must sakiline metallikild hõõguvpunaste pragudega' }
};
L.muudikoonid = [
  { id: 'jook_elu', nimi: 'Life draught', liik: 'jook', suurus: [1, 1], kirjeldus: 'väike puukorgiga klaaspudel tumepunase jõhvikajoogiga' },
  { id: 'jook_vagi', nimi: 'Power draught', liik: 'jook', suurus: [1, 1], kirjeldus: 'väike puukorgiga klaaspudel sinaka mustikajoogiga' },
  { id: 'taaler', nimi: 'Thalers', liik: 'raha', suurus: [1, 1], kirjeldus: 'viis kulunud hõbetaalrit hunnikus' },
  { id: 'kott', nimi: 'Pig in a poke', liik: 'pood', suurus: [2, 2], kirjeldus: 'nööriga kinni seotud takune kott, mille sees on midagi nurgelist' }
];

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

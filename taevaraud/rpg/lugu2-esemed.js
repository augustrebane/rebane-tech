'use strict';
/* Taevaraud, teise saare nimega esemete lood, pärandi ja talude lood.
   Paariline on lugu-esemed.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Iga nimega ese räägib kolmes osas. Esimese osa saab leides, 2. ja 3. osa avab tegu (väli teod failis loot2.js; numbreid võrdleb kavandiga f6-lugu.js).
   Pillimehe münt ja Kirstunael on alati kullatud: raud mäletab, kuld mitte. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const E = L.esemed = L.esemed || {}, e = (id, ...osad) => { E[id] = osad; };

e('isamehemook',
  'Üle läve läks kõigepealt mõõk, siis pruutpaar, siis kõik teised. Nii on kindel.',
  'Rist jäi alles. Halba sisse ei tulnud. Külalised ei saanud ka välja.',
  'Kõnes oli kolm lauset. Kolmas algas sõnaga „lõpetuseks“. See kõlas nii kurvalt, et ta hakkas uuesti otsast peale.');
e('tuhakirves',
  'Pulmaööl valvab keegi koldet, et halb naaber tuhka ei viiks. Tuhaga läheb ka õnn.',
  'Valvur ootas varast, kirves põlvedel. Varast ei tulnud. Tuhka ka mitte.',
  'Viimaks tuli naaber ise. Ta tõi valvurile suppi, istus kõrvale ja nüüd valvavad nad kahekesi.');
e('randlind',
  'Rändlinnud lendavad öösel. Siin ei ole ööd, seega lendavad nad ringi ega jõua kuhugi.',
  'Kütt lasi ühe noole parvele ette, et näidata teed. Nool tuli tagasi.',
  'Linnu pihta ei lasknud ta kordagi. Ta oli ise ka kaugelt tulnud.');
e('varjunuga',
  'Nuga ihuti kolm korda üle. Vari ei andnud järele.',
  'Kodu oli näha, kolmsada sammu. Vari lasi teda kakssada üheksakümmend.',
  'Naine tõstis laua õue, üle vahe. Nüüd söövad nad iga päev koos, tema ühel ja naine teisel pool joont.');
e('sirvilaud',
  'Vahimees lõikas igal hommikul ühe kriipsu. Siis ei teadnud ta enam, millal on hommik.',
  'Ta hakkas lugema magamisi. Neid ei tulnud. Siis luges ta kordi, mil ta oleks tahtnud magada.',
  'Laua tagaküljel on koht ühe kriipsu jaoks siledaks hööveldatud. Kõrval seisab: SIIS, KUI ÕHTU TULEB.');
e('igihalg',
  'Halg läks ahju pulmahommikul. Leib sai valmis. Halg mitte.',
  'Käed olid ammu soojad, aga keegi ei läinud ahju eest ära: midagi oli ju veel põlemas.',
  'Kes halu viimaks ahjust välja võttis, ootas, et see kõrvetab. Halg oli soe nagu käsi.');
e('panematatanu',
  'Tanu pannakse pruudile pähe ja siis on pulm läbi. Kuus korda võeti see varnast ja pandi tagasi.',
  'Pruut ütles, et läheb korraks õue hingama. Keegi ei imestanud. Seal hingasid kõik raskelt.',
  'Tanu sisse on pruudi ema õmmelnud kolm sõna. Neid näeb alles see, kes tanu pähe paneb: KUI ISE TAHAD.');
e('kaosolg',
  'Sõle saab see, kes jõuab kukkumised lõpuni lugeda.',
  'Üks lõpetas saja peal, sest rohkem ta arve ei osanud. Teine kolmesaja peal, sest rohkem ta ei tahtnud.',
  'Kolmas ootas, kuni kägu korraks hinge tõmbas, ja ütles siis: aitäh, sellest mulle jätkub.');
e('peiukuub',
  'Kuub õmmeldi üheks õhtuks. Üks varrukas on kõverdunud ümber kellegi, keda ei ole.',
  'Peigmees tundis tühja koha järgi ära, kui pikk pruut on, kus on ta käsi ja millal ta naerab.',
  'Kui pill vait jäi, kummardas peigmees tühjale kohale, nagu pärast tantsu ikka. Käsi jäi veel natukeseks üles.');
e('pillimehemynt', 'Kuld ei mäleta kedagi.');
/* 7. peatükk */
e('lopetamatakaar',
  'Naine pani supi tulele, kui mees niitma läks. Supp on ikka tulel.',
  'Iga kaarega läks ta natuke kaugemale. Kodu paistab kätte, supi lõhn enam mitte.',
  'Viimaks tuli naine ise, kauss käes. Nad sõid püsti. Siis ütles naine: anna siia, nüüd niidan mina.');
e('koiemeheamb',
  'Köis lasti kailt laevale noole otsas. Nii ei pidanud keegi hüppama.',
  'Viimane laev võttis köie vastu ja lasi siis lahti. Köiemees hoiab oma otsa edasi.',
  'Unes tõmbab ta köit enda poole. Teises otsas tõmbab keegi vastu. Kumbki ei lase lahti ja mõlemad naeratavad.');
e('unesirp',
  'Unerohtu lõigatakse öösel, muidu see ei mõju. Ööd ei olnud. Lõigati ikka.',
  'Kolme aasta jooksul haigutas unerohu peale siiski üks inimene. Selgus, et tal oli igav.',
  'Viimane kimp ripub koopa suul. Kes sealt mööda läheb, räägib vaiksemalt ega tea ise, miks.');
e('rusikas',
  'Kinnas kooti paarina. Teine on alles sirge ja päris nagu uus.',
  'Kolm aastat käis see käsi kõikjal kaasas ega teinud midagi. Nii väsib käsi kõige rohkem.',
  'Kui rusikas lahti läks, jäi kinnas kinni. Las olla, ütles Kreet, keegi peab ju edasi hoidma.');
e('lopmatulong',
  'Kampsuni kudus Kreet Villule kolme talvega. Lahti pidi see tulema ühe õhtuga.',
  'Lõnga tuli rohkem, kui kampsunis oli. Kreet ei imestanud. Villut oli ka alati rohkem, kui paistis.',
  'Lõnga teises otsas on sõlm. Kreet teab seda ja harutab igaks juhuks aeglaselt.');
e('kirstunael', 'Kuld ei mäleta kedagi.');
/* 8. peatükk */
e('aknaluuk',
  'Naelu kulus nelikümmend. Toas läks pimedaks, aga ainult luugi taga.',
  'Läbi naelaaukude paistis seinale nelikümmend täppi. Laps luges need iga kord üle, enne kui silmad kinni pani.',
  'Viimaks kisti luuk eest ära. Valgus tuli sisse nagu ennegi. Laps küsis, kuhu tähed jäid.');
e('ohtupauk',
  'Iga õhtu üks pauk kailt. Selle peale pandi pliidile vesi ja hüüti lapsi.',
  'Viimasel korral jäi laskja ootama, kuni pimedaks läheb. Sõrm on päästikul. Sõrm on kange.',
  'Lõpuks läks püss lahti kogemata. Terve küla vaatas korraga ukse poole ja keegi pani vee tulele.');
e('pimelatern',
  'Sellega käis Truuta lapsi magama panemas. Tegi luugi lahti ja tuba läks vait.',
  'Kolm aastat hoidis ta laternat voodi all ega rääkinud sellest kellelegi. Varastatakse ju seda, millest puudu on.',
  'Seal sees ei ole midagi. Truuta teadis seda. Laste ees tegi ta luugi ikka väga ettevaatlikult lahti.');
e('seisjasaapad',
  'Saapad tehti pika tee jaoks. Tee lõppes poole sammu pealt.',
  'Tallad on ees kulunud, taga uued. Kand ei ole kolm aastat maad puudutanud.',
  'Omanik tuli neile järele, vaatas neid ja läks paljajalu koju. Paljajalu tunneb kodutee ära.');

/* ================= Pärand ================= */
L.komplektid = Object.assign(L.komplektid || {}, {
  pulmarong: { nimi: 'Uustalu pulmarong', lugu: 'Kõige ees käis pillimees, siis pruutpaar, siis kõik, kellel olid terved kingad. Esimesel ringil lauldi, teisel loeti samme. Siis läks pruut korraks õue ja keegi ütles: käime seni veel ühe ringi.' },
  ohtutoojad: { nimi: 'Õhtu toojad', lugu: 'Nemad kustutasid õhtul tuled. Keegi ei tänanud neid selle eest, et pime oli.' }
});

/* ================= Talud ja peremärgid ================= */
L.talud = Object.assign(L.talud || {}, {
  uustalu: { lugu: 'Esimene peremees ehitas maja ja unustas lävepaku. Kui seda märgati, oli pere juba sees ja keegi ei tahtnud selle pärast välja minna. Nii sai märgiks uks ilma läveta. Sisse on sealt alati hästi saadud.',
    vihje: 'Lepa Hilja pidi siia mehele tulema ja tema talu märgile jäeti ukse kohale koht. Koht on ikka tühi.' },
  lepa: { lugu: 'Märgis on kolm täppi. Vanaisa ütles, et need on kolm leppa oja ääres. Vanaema ütles, et nii lõpevad selle talu rahval laused: räägivad kiiresti ja viimane sõna jääb tulemata.',
    vihje: 'Uustaluga seob Lepat pulm, mis algas mais 1708. Jah on öeldud. Muu on ütlemata.' },
  panga: { lugu: 'Talu seisab paekalda serval ja alla viib trepp. Esimese astme raius vanaisa, teise isa, kolmanda Aadam. Igaüks jättis ühe astme järgmisele.',
    vihje: 'Sepa taluga seob Pangat kai ots, kus kaks poissi teineteist vette lükkasid. Kordamööda, kolmkümmend aastat.' }
});
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

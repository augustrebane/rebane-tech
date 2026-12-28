'use strict';
/* Taevaraud, teise saare (Päevasaar) alad, nimega kohad, ilm, heli, koletised alade kaupa ja teede pikkused.
   Paariline on maailm.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Laetakse pärast faile maailm-asustus.js ja maailm-kyla.js; ehitajad on failides maailm2-sadam.js, maailm2-valjas.js, maailm2-pank.js, maailm2-tuhk.js ja maailm2-sees.js.

   Uued väljad ala andmetes (M.tee tulemus), mida teised loevad:
     ala.suurvari   Uint8Array(w · h), 1 = panga, torni või rehe suur vari: seal sul oma varju ei ole (mootor teeb maa tumedaks, R.vari.on loeb reeglit)
     ala.riba       { x, y, suund, l, w } rehealuse valgusriba: algab idaväravast (x, y), suund on see, kuhu valgus langeb. Pillimees ribast ei lahku
     ala.varjud     [{ x, y, kunst, suund, m }] varjud ilma omanikuta (suund radiaanides): keegi seisis siin esimesel õhtul. Ainult pilt
     ala.tornid     [{ x0, y0, x1, y1 }] müürist kokku pandud torn: mootor laseb ta madalaks korraga ja ainult siis, kui kangelane on ise tema taga (muidu läheksid nurgad tükkhaaval, nagu toa seinad)
     ala.lavastus   (S, dt) => {}: väike ajakava alal (ülesõit, hanerida, loo jäljed kail); sim.js kutsub seda igal sammul
     ala.linnud     { x, y, r, n } linnuparv Pesitsuskalju kohal; selle all on ümmargune suur vari
     ala.tahed      { x, y, rx, ry, n } Tähejärv: n = magama pandud inimesi, kuni 300
     ala.asjad[].vari 1 = sama pildi teine eksemplar loo asja all, ainult varju pärast (V2.valmis) */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {};
const lisa = (T, uued) => { for (const k in uued) if (!(k in T)) T[k] = uued[k]; return T; };      // olemasolevat kirjet ei muudeta kunagi

/* ---------- Alad ----------
   Väljad on kirjas failis maailm.js. Ülesõidul välja kaart ei ole: seda paika kaardil ega loendites ei näidata ja tagasi sinna ei saa.
   Tee läheb valgusele vastu: kaardil itta, ekraanil üles paremale. Linnupank, Kadakavälja neljas naaber, ja kõik tema taga ilmuvad kaardile lipuga peatykk6_labi; seni on pangatee kinni. */
const A = (nimi, lyhi, tase, kaart, naabrid, v) => Object.assign({ nimi, lyhi, saar: 2, peatykk: 6, tase, sees: 0, teekivi: 1, naabrid, kui: { on: ['lopp'] } }, kaart ? { kaart } : null, v);
const J2 = v => Object.assign({ peatykk: 7, kui: { on: ['lopp', 'peatykk6_labi'] } }, v);
const J3 = v => Object.assign({ peatykk: 8, kui: { on: ['lopp', 'peatykk7_labi'] } }, v);
lisa(M.alad = M.alad || {}, {
  ylesoit:    A('Öö ja päeva vahel', 'Siin on meres sirge joon.', [38, 38], null, [], { teekivi: 0 }),
  sadam:      A('Õhtu sadam', 'Saarel on ainult üks õhtu ja see on sadama nimi.', [38, 38], [11.2, 11.6], ['kyla', 'kadakavali'], { rahulik: 1 }),
  kadakavali: A('Kadakaväli', 'Siin on rohkem varje kui kadakaid.', [38, 39], [27.9, 13.8], ['sadam', 'uustalu', 'tuletorn', 'linnupank']),
  tuletorn:   A('Tuletorn', 'Tuli süüdatakse siis, kui pimedaks läheb.', [39, 40], [18.2, 11.9], ['kadakavali'], { teekivi: 0, lisa: 1 }),
  uustalu:    A('Uustalu', 'Kõik on kutsutud. Keegi ei taha esimesena koju minna.', [40, 42], [34.4, 23.1], ['kadakavali', 'ollekelder'], { boss: 'pillimees' }),
  ollekelder: A('Õllekelder', 'Kõnest on jäänud ainult lõpusõnad.', [40, 41], [31.4, 28.8], ['uustalu'], { teekivi: 0, lisa: 1, sees: 1 }),
  linnupank:  A('Linnupank', 'Linnud ei saa ööseks maha istuda.', [42, 43], [34.9, 10.8], ['kadakavali', 'ookoobas', 'valvemagi', 'lubadus'], J2()),
  ookoobas:   A('Öökoobas', 'Laes on tähed. Need liiguvad.', [43, 45], [35.3, 1.6], ['linnupank'], J2({ sees: 1 })),
  valvemagi:  A('Valvemägi', 'Siia ei ole kedagi maetud. Veel.', [45, 46], [40.7, 14.8], ['linnupank', 'seisjad'], J2({ boss: 'kandja' })),
  lubadus:    A('Laev Lubadus', 'Laev väljub õhtuse tuulega.', [43, 44], [42.2, 1.6], ['linnupank'], J2({ teekivi: 0, lisa: 1 })),
  seisjad:    A('Seisjate tee', 'Iga järgmine on jõudnud natuke kaugemale.', [46, 48], [45.9, 14.6], ['valvemagi', 'laternakoda', 'lavi'], J3()),
  laternakoda: A('Laternakoda', 'Siin tehti päike. Praak on alles.', [47, 48], [43.9, 21.2], ['seisjad'], J3({ teekivi: 0, lisa: 1, sees: 1 })),
  lavi:       A('Lävi', 'Üle läve ei teretata.', [49, 50], [50.4, 13.3], ['seisjad'], J3({ boss: 'koit', lahti: K => M.kehtib({ yl: 'tuhk', etapp: ['lavi', 'koit', 'tuba', 'vastus'] }, K) || !!(K && K.edu && K.edu.lipud && K.edu.lipud.lopp2) }))      // lahti: enne seda sammu on väljapääs kinni, kuigi paik on kaardil näha

});

/* ---------- Kohad ---------- */
lisa(M.kohad = M.kohad || {}, {
  ylesoit: {
    serv: { n: 'Päeva serv', t: 'Vesi on siin kahte värvi. Vahe on sirge.' }
  },
  sadam: {
    kai: { n: 'Kai', t: 'Kai ots ulatub varjust välja. Seal seistakse järjekorras ja vaadatakse maha.' },
    paat: { n: 'Pulmapaat', t: 'Aerud tilguvad. Nii tilkusid need ka siis, kui paat maikuus teele läks.' },
    korts: { n: 'Proua kõrts', t: 'Akna ees on lina ja lina ees on kapp. Kõik istuvad seljaga kapi poole.' },
    sepikoda: { n: 'Oti sepikoda', t: 'Ott taob ümber pööratud laeva all. Kõige suurema konksu küljes ei ripu midagi.' },
    kirst: { n: 'Hilja veimekirst', t: 'Kui siit vöö ära võtta, on kirst ikka ääreni täis.' },
    ravi: { n: 'Ingeli maja', t: 'Põrandal on kriidijoon. Võõras vari ei tohi sellest üle minna.' },
    serv: { n: 'Varju serv', t: 'Paekalda vari lõpeb siin. Serv on sirge ja lapsed sellest üle ei astu.' }
  },
  kadakavali: {
    algus: { n: 'Päeva algus', t: 'Siit algab valgus. Ühel jalal on veel jahe, teisel juba palav.' },
    varjud: { n: 'Peremeheta varjud', t: 'Kadakaid on siin kakskümmend. Varje on kolmkümmend üks.' },
    kell: { n: 'Päikesekell', t: 'Vari on peaaegu kuue peal. Peaaegu on see olnud neljandat aastat.' },
    kool: { n: 'Kool lageda taeva all', t: 'Tahvlil on kodutöö. Koju ei ole veel kedagi lubatud.' },
    karjus: { n: 'Lambatara', t: 'Karjus hakkas lambaid lugema, et uni tuleks. Ta loeb ikka veel.' },
    niitja: { n: 'Pooleli kaar', t: 'Vikat käib. Rohi niitja selja taga on jälle püsti.' },
    pesa: { n: 'Pesa kadakas', t: 'Lind istub munade peal neljandat kevadet. Ta ei tea, mida ta valesti teeb.', saladus: 1 }
  },
  tuletorn: {
    torn: { n: 'Tuletorn', t: 'Torn on seest täis kivi. Vahil ei ole mujale minna kui üles.' },
    vari: { n: 'Torni vari', t: 'Saare kõige pikem vari. Siin istuvad need, kellel oma vari on mujal.' }
  },
  uustalu: {
    varav: { n: 'Kaskedega värav', t: 'Kased toodi metsast kolm aastat tagasi. Lehed on värsked.' },
    vankrid: { n: 'Külaliste vankrid', t: 'Hobused on rakkes. Iga külaline lubas minna pärast järgmist lugu.' },
    laud: { n: 'Pikk laud', t: 'Iga taldriku kõrval on müts. Nii hoitakse kohta, kui minnakse korraks tantsima.' },
    plats: { n: 'Tantsuplats', t: 'Kõigi kingad on nagu uued. Keegi ei taha neid jalast võtta ja vaadata.' },
    ait: { n: 'Pruudi ait', t: 'Tanu on varnas ja nõel on sees. Pruut läks korraks õue hingama.' },
    kolle: { n: 'Rehe kolle', t: 'Tuhahoidja istub, kirves põlvedel, ja valvab tuhka. Tuhka ei ole.' },
    rehi: { n: 'Rehealune', t: 'Väravast langeb põrandale valgus. Keegi ei tantsi selle serva peal.' },
    kamber: { n: 'Kinkide kamber', t: 'Seitse paari kindaid, igal paaril nimi. Kõik on ühe talu tütarde omad.', saladus: 1 }
  },
  ollekelder: {
    vaadid: { n: 'Õllevaadid', t: 'Vaadid ei saa tühjaks. Esimesel nädalal peeti seda õnneks.' },
    laud: { n: 'Isamehe laud', t: 'Isamees tõusis lõpusõnu ütlema. Viisakas inimene ei lähe kõne ajal ära.' }
  },
  linnupank: {
    astang: { n: 'Paeastang', t: 'Iga kiht on üks vana merepõhi. Kõige pealmine on tänane.' },
    pesad: { n: 'Pesitsuskalju', t: 'Linnud tiirlevad kalju kohal. Nende varjud kalju peal ei liigu.' },
    suled: { n: 'Suleväli', t: 'Suled langevad. Maani ei ole neist jõudnud ükski.' },
    rong: { n: 'Matuserong', t: 'Kirst on tee peal maas. Iga kandja arvab, et ootab teiste järel.' },
    kingad: { n: 'Kingad koopa suul', t: 'Kingad on reas, ninad väljapoole. Nii on hea minna, kui ärkad.' },
    auk: { n: 'Salakauba auk', t: 'Vaatidel on kolme riigi templid. Neljas on lõigatud naerist.', saladus: 1 }
  },
  ookoobas: {
    read: { n: 'Magajate read', t: 'Nad lamavad selles järjekorras, milles tulid. Viimane ei võtnud mütsigi peast.' },
    jarv: { n: 'Tähejärv', t: 'Järves on tähed. Üleval ei ole taevast, seal on liblikad.' },
    hallid: { n: 'Hällid', t: 'Lapsed toodi siia kõige enne. Hällid kiiguvad veel natuke.' },
    koiemees: { n: 'Köiemehe ase', t: 'Köiemees magab püsti, nagu kail. Köis on ikka peos.' },
    pilt: { n: 'Pilt seinal', t: 'Kaks kuju seisab lävel. Kummalgi ei ole pärga.' },
    kasukad: { n: 'Kasukate nurk', t: 'Koi on kasukad ära söönud. Nööbid on ritta pandud.', saladus: 1 }
  },
  valvemagi: {
    jalam: { n: 'Puhkekivi', t: 'Siin pannakse kirst korraks maha. Mõni on puhanud kolm aastat.' },
    read: { n: 'Kirsturead', t: 'Igal kirstul on kaanel müts. Nii teab valvaja, kelle juurde ta istus.' },
    pingid: { n: 'Valvajate pingid', t: 'Enne matust ei tohi valvaja magama jääda. Keegi ei ole eksinud.' },
    kohtupuu: { n: 'Kohtupuu', t: 'Oks valiti välja ja köis toodi kohale. Siis jäädi õhtut ootama.' },
    haud: { n: 'Villu haud', t: 'Vana mees käib ümber haua. Rohi tema jälgedes on ikka püsti.' },
    oma: { n: 'Ette tehtud kirst', t: 'Kirst on tühi ja tehtud mõõdu järgi. Omanik käib seda vahel vaatamas.', saladus: 1 }
  },
  lubadus: {
    tekk: { n: 'Tekk', t: 'Purjed on üleval. Tuul lubas tulla õhtul.' },
    kajut: { n: 'Kapteni laud', t: 'Kaardil on kaks risti: kust ja kuhu. Need on ühes ja samas kohas.' }
  },
  seisjad: {
    viit: { n: 'Teeviit', t: 'Viit näitab valguse poole. Peal on üks sõna: KINNI.' },
    esimene: { n: 'Esimene seisja', t: 'Ta jõudis kuus sammu. Käsi on silmade ees, nagu läheks see kohe üle.' },
    leib: { n: 'Kolmas seisja', t: 'Tal on leib kaenlas. Ta arvestas, et on lõunaks tagasi.' },
    valge: { n: 'Valge maa', t: 'Siit edasi ei ole rohul värvi. Värv jäi sinna, kuhu paistis vähem.' },
    koer: { n: 'Koer', t: 'Koer istub kullatud mehe kõrval. Teda ei ole keegi kullanud. Ta lihtsalt ei lähe ära.' },
    isa: { n: 'Kõige kaugem seisja', t: 'Ühes peos on pajupill. Teine käsi on juba ukse poole.' },
    sormused: { n: 'Sõrmuste kivi', t: 'Siin võeti sõrmused sõrmest. Loodeti, et kuld ei tunne neid siis ära.', saladus: 1 }
  },
  laternakoda: {
    vorm: { n: 'Suur vorm', t: 'Vormi mahuks terve maja. Selles jahtus päike.' },
    praak: { n: 'Praaginurk', t: 'Siin on laternad, mis ei tulnud välja. Kõik nad põlevad.' }
  },
  lavi: {
    ots: { n: 'Maa ots', t: 'Sinu vari on siin pikem kui tee, mida mööda sa tulid.' },
    riit: { n: 'Puuriit', t: 'Halud on laotud mereni. Kõik on lõhkunud üks mees.' },
    rada: { n: 'Rada mereni', t: 'Siin käidi igal õhtul kellelegi vastu. Jäljed on ühe inimese omad.' },
    lavi: { n: 'Lävi', t: 'Uks on tavaline, nagu igal talul. Kogu valgus tuleb sealt.' },
    voodid: { n: 'Kaks voodit', t: 'Tuba on väike. Kahe voodi vahele mahub pink ja pingile supikauss.' },
    kolle: { n: 'Kolle', t: 'Kolle on puhtaks pühitud. Tuhka siin ei ole.' },
    kuub: { n: 'Võõras kuub', t: 'Kuub ripub varnas. Seda on igal kevadel tuulutatud.', saladus: 1 }
  }
});
/* Kohad, mille tekst looga muutub: { ala: { koht: [lipp, tekst] või loend selliseid paare, kehtib viimane sobiv } }. Paneb paika V2.valmis; Valvemäel kehtib uus tekst kohe pärast matust */
/* Paiga laadimislause pärast lippu: ala → [lipp või loend lippe, mis peavad kõik olemas olema, lause]. M.lyhi(id, K) annab õige lause (laadimine, paiga kaart, saare kaart) */
M.LYHI_HILJEM = { valvemagi: ['villu_maetud', 'Siia on maetud üks mees. Muld jäi niiskeks.'], seisjad: [[1, 2, 3, 4, 5, 6, 7].map(n => 'seisja' + n + '_koju'), 'Tee on tühi. Rohi on veel kaheksas kohas maas.'] };
M.KOHT_HILJEM = {
  sadam: { sepikoda: ['peatykk7_labi', 'Ott taob ümber pööratud laeva all. Kõige suurem konks on nüüd kõrtsis ja selle küljes on supipada.'] },
  linnupank: { kingad: ['uni_labi', 'Kingad on reas, ninad väljapoole. Ühed on ninaga koopa poole.'] },
  valvemagi: { haud: ['villu_maetud', 'Muld on niiske ja jääb niiskeks. Siia ei ole vaja kedagi valvama panna.'], kohtupuu: ['villu_maetud', 'Oks on alles. Köis on lahti harutatud ja läks takuks.'] },
  seisjad: { esimene: ['seisja1_koju', 'Siit läks keegi koju. Kuus sammu.'], leib: ['seisja3_koju', 'Maas on leivapuru. Linnud ei usu seda veel.'], koer: ['seisja5_koju', 'Maas on kaks lohku. Väiksem on sügavam.'], isa: ['seisja7_koju', 'Jäljed lähevad siit kodu poole. Vahed nende vahel on väga pikad.'] },
  lavi: {
    voodid: [['lopp2_mata', 'Ühes voodis magatakse. Teisel on tekk ikka nurgast tagasi pööratud.'], ['lopp2_kutsu', 'Mõlemad voodid on tegemata.']],
    kolle: [['lopp2_mata', 'Tuhk on tasaseks silutud. All hõõgub veel.'], ['lopp2_kutsu', 'Tuhk on tasaseks silutud. All hõõgub veel.']], kuub: ['lopp2_kutsu', 'Varn on tühi.']
  }
};
for (const a in M.kohad) for (const k in M.kohad[a]) M.kohad[a][k].id = k;

/* ---------- Ilm ----------
   Valgus tuleb kogu saarel ühest suunast, ülalt paremalt (V). ilm.vari = 1: selles alas on kangelasel õhtu, vari 8 × 2 m valgusest eemale.
   Ülesõit algab ööga ja läheb päevaks (M.ILM2.paev), ajakava on failis maailm2-sadam.js. */
const V = [-.38, .92, .45], P = [1.06, .80, .42], I = (taust, suund, varv, tugevus, uv, ut, sadu, toon, v) => Object.assign({ taust, suund, varv, tugevus, udu: { v: uv, tihedus: ut }, sadu, toon }, v);
M.VALGUS2 = V;
lisa(M.ILM = M.ILM || {}, {
  ylesoit:    I([.10, .12, .20], V, [.50, .60, .95], .60, [.20, .24, .34], .16, null, 'paev'),
  sadam:      I([.21, .21, .24], V, P, 1.35, [.56, .54, .52], .07, null, 'sadam', { vari: 1 }),
  kadakavali: I([.30, .27, .20], V, P, 1.35, [.76, .62, .40], .07, 'tolm', 'paev', { vari: 1 }),
  uustalu:    I([.30, .26, .18], V, [1.10, .80, .40], 1.40, [.78, .62, .38], .05, 'oied', 'paev', { vari: 1 }),
  tuletorn:   I([.30, .28, .23], V, P, 1.40, [.76, .66, .48], .12, null, 'paev', { vari: 1 }),
  ollekelder: I([.080, .064, .050], [.4, -.6, .7], [.80, .54, .30], .18, [.20, .15, .10], .06, 'tolm', 'rauakoda'),
  linnupank:  I([.32, .30, .25], V, [1.04, .84, .50], 1.45, [.80, .70, .52], .10, 'suled', 'paev', { vari: 1 }),
  valvemagi:  I([.28, .26, .21], V, [1.02, .82, .50], 1.30, [.74, .64, .46], .13, null, 'paev', { vari: 1 }),
  lubadus:    I([.31, .29, .24], V, [1.04, .84, .52], 1.30, [.80, .72, .56], .18, null, 'paev', { vari: 1 }),
  ookoobas:   I([.052, .064, .104], [.3, -.6, .8], [.34, .44, .78], .16, [.09, .12, .22], .08, null, 'oo'),
  seisjad:    I([.34, .30, .20], V, [1.14, .84, .40], 1.65, [.90, .74, .44], .15, 'tolm', 'leitse', { vari: 1 }),
  laternakoda: I([.10, .085, .055], [.38, -.92, .45], [1.05, .74, .32], .60, [.34, .25, .12], .08, 'sademed', 'leitse', { vari: 1 }),
  lavi:       I([.36, .32, .22], V, [1.20, .90, .46], 1.90, [.95, .82, .52], .10, null, 'leitse', { vari: 1 })
});
/* Alad, mille maa ja seinad on pakkides pinnad4 ja seinad4 (kuld, leitsemaa, taresein) */
M.TUHK4 = ['seisjad', 'laternakoda', 'lavi'];
/* Kuhu ülesõidu ilm jõuab, kui päeva serv on üle paadi libisenud */
M.PAEV2 = I([.30, .29, .24], V, P, 1.30, [.72, .68, .56], .08, 'oied', 'paev', { vari: 1 });
lisa(M.HELI = M.HELI || {}, {
  ylesoit: { muusika: 'rand', taust: 'meri' }, sadam: { muusika: 'sadam', taust: 'meri' }, kadakavali: { muusika: 'paev', taust: 'tuul_ohuke' }, tuletorn: { muusika: 'paev', taust: 'meri' }, uustalu: { muusika: 'pulm', taust: 'tuul_ohuke' }, ollekelder: { muusika: 'pulm', taust: 'maja' },
  linnupank: { muusika: 'paev', taust: 'meri' }, valvemagi: { muusika: 'katku', taust: 'tuul_ohuke' }, lubadus: { muusika: 'rand', taust: 'meri' }, ookoobas: { muusika: 'ookoobas', taust: 'koobas' },
  seisjad: { muusika: 'leitse', taust: 'tuul_ohuke' }, laternakoda: { muusika: 'leitse', taust: 'koobas' }, lavi: { muusika: 'leitse', taust: 'meri' }
});

/* ---------- Koletised alade kaupa ja nende kambad (kujud nagu failis maailm-asustus.js) ---------- */
lisa(M.LIIGID = M.LIIGID || {}, {
  ylesoit: [[1, 'uppunu']],
  kadakavali: [[4, 'unetu'], [2.5, 'peremeheta'], [2, 'rastik'], [1.5, 'marukoer'], [1, 'kuldkagu']],
  tuletorn: [[3, 'unetu'], [3, 'peremeheta']],
  uustalu: [[4, 'pulmaline'], [2.5, 'unetu'], [1.5, 'tuhahoidja'], [1.5, 'kuldkagu']],
  ollekelder: [[3, 'pulmaline'], [3, 'rott']],
  linnupank: [[4, 'linnuparv'], [3, 'unetu'], [1.5, 'kirstuvalvaja'], [1, 'peremeheta']],
  ookoobas: [[3, 'kasukakoi'], [3, 'luupainaja'], [2.5, 'uneskondija']],
  valvemagi: [[3.5, 'kirstuvalvaja'], [3, 'kaaren'], [2, 'unetu'], [1, 'kuldkagu']],
  lubadus: [[3, 'uppunu'], [2, 'linnuparv']],
  seisjad: [[4, 'kullatu'], [2, 'peremeheta'], [1.5, 'laternakratt'], [1, 'unetu']], laternakoda: [[3, 'laternakratt'], [3, 'raudkratt']], lavi: [[3, 'kullatu'], [2, 'laternakratt']]
});
lisa(M.KAMBAD = M.KAMBAD || {}, {
  unetu: { n: [4, 7], meel: ['seisab', 'seisab', 'rändab'] },
  pulmaline: { n: [5, 7], meel: ['seisab', 'rändab'] },
  tuhahoidja: { n: [1, 1], kaasa: [['unetu', .6, [2, 3]]], meel: ['valvab'] },
  kuldkagu: { n: [1, 1], kaasa: [['unetu', 1, [3, 5]]], meel: ['seisab'] },      // kägu üksi ei tee midagi: tema „kuku" paneb võru kellelegi teisele
  peremeheta: { n: [2, 4], meel: ['varitseb'] },
  linnuparv: { n: [2, 3], meel: ['rändab', 'seisab'] }, kirstuvalvaja: { n: [2, 3], meel: ['valvab'] }, kasukakoi: { n: [3, 5], meel: ['rändab', 'seisab'] }, uneskondija: { n: [2, 3], meel: ['rändab'] },
  kullatu: { n: [2, 4], meel: ['seisab'] }, laternakratt: { n: [1, 1], meel: ['rändab', 'valvab'] }
});
lisa(M.KAMBA_SUURUS = M.KAMBA_SUURUS || {}, { ylesoit: 1, kadakavali: .95, tuletorn: .95, uustalu: .9, ollekelder: .9, linnupank: .95, ookoobas: .9, valvemagi: .95, lubadus: .9, seisjad: .95, laternakoda: .9, lavi: .9 });
/* Varuks nimega koletised, kuni R.lugu.nimegaKoletised neid ei anna */
lisa(M.NIMEGA = M.NIMEGA || {}, {
  kadakavali: { nimi: 'Niitja Andrus', t: 'unetu', koht: 'niitja' }, tuletorn: { nimi: 'Tulevaht Evert', t: 'tuhahoidja', kaasa: 'unetu', kaaslased: [2, 4], koht: 'torn' }, ollekelder: { nimi: 'Isamees', t: 'pulmaline', koht: 'laud' },
  linnupank: { nimi: 'Eeslendaja', t: 'linnuparv', koht: 'pesad' }, valvemagi: { nimi: 'Valvaja Kustas', t: 'kirstuvalvaja', koht: 'pingid' }, lubadus: { nimi: 'Kapten Kohe', t: 'uppunu', koht: 'kajut' }, ookoobas: { nimi: 'Kasukaema', t: 'kasukakoi', koht: 'kasukad' },
  seisjad: { nimi: 'Kaheksas seisja', t: 'kullatu', koht: 'valge' }, laternakoda: { nimi: 'Viimane sell', t: 'laternakratt', koht: 'praak' }
});
/* Ülempiir pakkidest, kui ala ise ei ole veel teada (valmis ala puhul loetakse asjad ükshaaval) */
lisa(M.PAKID = M.PAKID || {}, {
  ylesoit: ['yhis', 'soit', 'paev', 'rand'], sadam: ['yhis', 'sadam', 'paemajad', 'kodu', 'paev', 'rand', 'kyla', 'talud'], kadakavali: ['yhis', 'paev', 'talud', 'mets', 'kyla', 'kirik', 'katku'],
  tuletorn: ['yhis', 'paev', 'rand', 'talud', 'kyla'], uustalu: ['yhis', 'uustalu', 'paev', 'kyla', 'talud', 'mets'], ollekelder: ['yhis', 'uustalu', 'kyla', 'kirik'],
  linnupank: ['yhis', 'pank', 'paev', 'talud', 'rand', 'kirik', 'katku', 'kyla'], ookoobas: ['yhis', 'pank', 'ussi', 'rand'], valvemagi: ['yhis', 'valvemagi', 'kirik', 'katku', 'paev', 'talud', 'kyla', 'rand'], lubadus: ['yhis', 'lubadus', 'pank', 'rand', 'sadam'],
  seisjad: ['yhis', 'seisjad', 'laternakoda', 'paev', 'talud', 'rand', 'kyla'], laternakoda: ['yhis', 'laternakoda', 'rauakoda', 'kirik'], lavi: ['yhis', 'lavi', 'seisjad', 'paev', 'rand', 'kodu', 'talud', 'kyla']
});

/* ---------- Ühised ehitusvõtted (neid kasutavad maailm2-*.js) ----------
   Peegeldust teisel saarel ei ole: valgus peab alati tulema ülalt paremalt ja tee minema valgusele vastu. */
const V2 = M._v2 = M._v2 || {}, F = Math.floor;
V2.VS = [.3818, -.9243];                                                // kuhu varjud langevad (V vastassuund maapinnal, pikkus 1)
V2.alusta = (id, w, h, rnd, o, pind, laigud) => { const E = M._v.alusta(id, w, h, rnd, Object.assign({}, o, { peegel: 0 }), pind, laigud); E.peegelda = 0; E.suurvari = new Uint8Array(E.n); E.varjud = []; return E; };
/* Müür, palksein või kaljusein: ruudud [x0, x1) × [y0, y1). V2.ava teeb sinna läbipääsu */
V2.sein = (E, x0, y0, x1, y1, nimi) => { const s = E.S(nimi); E.kast(x0, y0, x1, y1, i => { E.sein[i] = s; E.tokk[i] = 1; E.lahti[i] = E.vesi[i] = E.tee[i] = 0; E.hoitud[i] = 1; }); };
V2.ava = (E, x0, y0, x1, y1, pind) => { const p = pind ? E.P(pind) : -1; E.kast(x0, y0, x1, y1, i => { E.sein[i] = E.tokk[i] = E.vesi[i] = 0; E.lahti[i] = E.tee[i] = E.hoitud[i] = 1; if (p >= 0) E.pind[i] = p; }); };
/* Suur vari kõikjal, kus f(x, y) on tõsi (ruudu keskpunkt); k = 0 kustutab */
V2.vari = (E, f, k) => { for (let i = 0; i < E.n; i++) { const x = i % E.w; if (f(x + .5, (i - x) / E.w + .5)) E.suurvari[i] = k === 0 ? 0 : 1; } };
/* Kas punkt on ribas, mis algab lõigust (x0 … x1, y) ja läheb valguse suunas l meetrit: värava või ava valguslaik */
V2.laigus = (x, y, x0, x1, ya, l) => { const d = (ya - y) / -V2.VS[1]; return d >= 0 && d <= l && x >= x0 + d * V2.VS[0] && x <= x1 + d * V2.VS[0]; };
/* Varjud ilma omanikuta: n tükki lahtisele maale, kus parajasti midagi ei ole. o: kast { x0, y0, x1, y1 }, vahe, peale(x, y) = siia mitte */
V2.varjudeta = (E, n, o) => {
  o = o || {}; const r = E.rnd, B = o.kast || { x0: 6, y0: 6, x1: E.w - 6, y1: E.h - 6 }; for (let k = 0; k < n * 30 && n > 0; k++) {
    const x = r.v(B.x0, B.x1), y = r.v(B.y0, B.y1), i = E.i(x, y); if (i < 0 || !E.lahti[i] || E.omanik[i] || E.sein[i] || E.vesi[i] || E.suurvari[i] || (E.tee[i] && r() < .7) || (o.peale && o.peale(x, y))) continue;
    if (E.varjud.some(q => Math.hypot(q.x - x, q.y - y) < (o.vahe || 3.2))) continue; E.varjud.push(V2.vaimuvari(x, y, r)); n--;
  }
};
V2.vaimuvari = (x, y, r) => ({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, kunst: 'unetu', suund: Math.round(r.t(0, 7) * R.TAU / 8 * 1000) / 1000, m: Math.round(r.v(.92, 1.08) * 100) / 100 });
/* Koht, mis peab päikese käes olema: männid ja kuused, mille vari sinna ulatuks, muutuvad kadakateks. kohad: [[x, y, raadius], …]. Vari on 2,2 korda puust pikem */
V2.valgeks = (E, kohad) => {
  for (const a of E.asjad.filter(q => q.p === 'mand' || q.p === 'kuusk')) {
    const l = R.ASJAD[a.p].h * (a.m || 1) * 2.2; if (!kohad.some(([x, y, r]) => { const t = Math.max(0, Math.min(l, (x - a.x) * V2.VS[0] + (y - a.y) * V2.VS[1])); return Math.hypot(a.x + V2.VS[0] * t - x, a.y + V2.VS[1] * t - y) < r; })) continue;
    const m = .75 + (a.m || 1) * E.rnd.v(.2, .5); E.eemalda(a); E.asi('kadakas', a.x, a.y, { metsa: 1, tapne: 1, m, peegel: E.rnd() < .5 ? 1 : 0 });
  }
};
/* Nimega koht peab näha olema: puu, mis seisab ekraanil tema ees ja katab ta kinni, läheb maha (peale pesa: see on meelega tihnikus). Kutsutakse pärast kõiki puid */
V2.vaade = (E, id, lisaks) => {
  for (const n of Object.keys(M.kohad[id]).concat(lisaks || [])) {
    const q = E.kohad[n]; if (!q || n === 'pesa') continue; for (const a of E.asjad.filter(z => z.p === 'mand' || z.p === 'kuusk' || z.p === 'oisounapuu')) {
      const h = R.ASJAD[a.p].h * (a.m || 1), d = (a.x - a.y) - (q.x - q.y); if (d < .3 || d > h * 2.45 + .4 || Math.abs(a.x + a.y - q.x - q.y) > (a.p === 'oisounapuu' ? 3.6 : 1.8 + h * .18)) continue; E.eemalda(a); if (a.p !== 'oisounapuu') E.asi('kadakas', a.x, a.y, { metsa: 1, tapne: 1, m: E.rnd.v(.6, .85) });
    }
  }
};
/* Väikesed rühmad lahtisele maale: siin ei ole sügist, seega ainult see, mis mais õitseb või alati sama nägu on */
V2.salk = (E, liik, x, y) => {
  const r = E.rnd, T = E.raam(F(x), F(y), 0); switch (liik) {
    case 'kadakad': T.asi('kadakas', .5, .5, { m: r.v(.95, 1.2) }); T.asi('kadakas', 2.1, 1.3, { m: r.v(.7, .95) }); T.asi('kadakas', -.9, 1.8, { m: r.v(.8, 1.05) }); T.hajuta('rohi', .6, -.4, 1.6, 3); break;
    case 'kadakas': T.asi('kadakas', .5, .5, { m: r.v(1, 1.3) }); T.asi('kivi', 1.5, -.4, { m: .75 }); T.hajuta('rohi', .4, -.4, 1.4, 2); break;
    case 'paas': T.laik(.5, .5, 2.6, 2.2, 'paas', { kare: .3 }); T.asi('paeplaat', .5, .5); T.asi('paeplaat', 2.4, 1.1, { m: .8 }); T.asi('kivi', -1.2, 1, { m: .7 }); T.hajuta('rohi', .4, .2, 2, 3); break;
    case 'virn': T.asi('paevirn', .5, .5); T.asi('paeplaat', 1.9, -.5, { m: .8 }); T.asi('kivi', -.9, -.3, { m: .7 }); T.hajuta('rohi', .5, -.5, 1.5, 2); break;
    case 'rahn': T.asi('rahn', .5, .5, { m: r.v(.85, 1.1) }); T.asi('kivi', 2.2, -.6); T.asi('kivi', -1.4, -1.3, { m: .8 }); T.hajuta('rohi', .4, -1.4, 1.8, 3); break;
    case 'kivid': T.asi('kivi', .5, .5, { m: 1.2 }); T.asi('kivi', 1.6, .3); T.asi('kivi', .4, -.8, { m: .75 }); T.hajuta('rohi', .6, 0, 1.5, 2); break;
    case 'mannid': T.asi('mand', .5, .5); T.asi('mand', 2.3, 1.6, { m: .9 }); T.asi('kadakas', -1.2, .4, { m: .7 }); T.hajuta('rohi', .6, -.4, 1.8, 3); break;
    case 'kuused': T.asi('kuusk', .5, .5); T.asi('kuusk', 2.4, 1.5, { m: .75 }); T.asi('kivi', 1.2, -.7, { m: .7 }); break;
    case 'oied': T.asi('oisounapuu', .5, .5, { m: r.v(.9, 1.1) }); T.hajuta('rohi', .5, -.5, 1.7, 3); break;
    case 'rannakivid': T.asi('rannakivi', .5, .5, { m: 1.1 }); T.asi('rannakivi', 2.1, .9, { m: .8 }); T.asi('kivi', .9, -.9, { m: .8 }); break;
    case 'rohi': T.hajuta('rohi', 0, 0, 2.2, 5); break;
  }
};
/* Hajutab rühmi nagu S.hajuta; o.serv = kui tihti jäetakse vahele koht, mis on äärest kaugel */
V2.hajuta = (E, L, arv, o) => {
  o = o || {}; const P = [], D = E.kaugus(i => !E.lahti[i], 12); for (let k = 0; k < arv * 16 && P.length < arv; k++) {
    const i = F(E.rnd() * E.n), x = i % E.w, y = (i - x) / E.w; if (!E.lahti[i] || E.hoitud[i] || E.omanik[i] || E.tee[i] || E.teeK[i] < (o.tee || 2.6)) continue; if (D[i] > 3 && E.rnd() < (o.serv === undefined ? .45 : o.serv)) continue; if (E.myra(x, y, .06, 31) < .34) continue;
    if (P.some(q => Math.hypot(q[0] - x, q[1] - y) < (o.vahe || 4.5))) continue; V2.salk(E, E.rnd.kaal(L), x, y); P.push([x, y]);
  }
};
/* Loopealse serv: kadakad ees, männid ja kuused taga */
V2.aar = (E, o) => E.aar(Object.assign({ korge: [[4, 'mand', .85, 1.15], [3, 'kuusk', .75, 1.1]], kesk: [[4, 'kadakas', .9, 1.3], [1, 'kuusk', .42, .6]], madal: [[4, 'kadakas', .5, .95], [1.6, 'kivi', .8, 1.4]], alus: [[5, 'rohi', .9, 1.35]], pind: 'valgerohi' }, o || {}));
/* Hanerida (ala.lavastus): rühmad käivad ringi ilma peatusteta. Rännaku kood (sim-meel.js, _randab) laseb juhil igas punktis hinge tõmmata; tantsijad seda ei tee.
   Koos mängides tuleb rada igale olendile eraldi koopiana: sama rühm saab siin jälle ühe raja, muidu oleks igaüks ise juht. */
V2.hanerida = grupid => (S, dt) => {
  if (!S._haned) { S._haned = 1; const J = {}; for (const o of S.kurjad) if (grupid.includes(o.grupp) && o.rada) { const j = J[o.grupp] || (J[o.grupp] = o.rada); o.rada = j; } }
  for (const o of S.kurjad) if (o.rada && !o.arkvel && o.ai.rp > 0 && grupid.includes(o.grupp)) o.ai.rp = 0;
};
/* Valmis ala: teise saare väljad juurde */
V2.valmis = (E, ala, lisad) => {
  V2.tekstid(ala.id, ala.kohad, E.o.K);
  if (E.suurvari.some(Boolean)) ala.suurvari = E.suurvari; if (E.varjud.length) ala.varjud = E.varjud;
  // Mootor paneb varjukaardile asjad (ala.asjad), aga mitte seda, mida saab kasutada (ala.obj). Päikesekell ilma varjuta ei ole kell: kõrged loo asjad saavad enda alla sama pildi teise eksemplari (väli vari)
  for (const b of ala.obj) if (HEIDAB.includes(b.p) && !b.peidus) { const a = { p: b.p, x: Math.round((b.x - .01) * 100) / 100, y: Math.round((b.y + .01) * 100) / 100, vari: 1 }; for (const v of ['v', 's', 'm', 'peegel']) if (b[v]) a[v] = b[v]; ala.asjad.push(a); }
  return Object.assign(ala, lisad);
};
V2.valmisSees = (E, ala) => { V2.tekstid(ala.id, ala.kohad, E.o.K); return ala; };      // maa all: suurt varju ega varjude heitjaid ei ole
const HEIDAB = ['paikesekell', 'tahvel', 'jarjekorratahvel', 'teekivi', 'kohtupuu', 'villuhaud', 'valguskott', 'seisja', 'varn', 'koer'];
/* Koha tekst pärast lippu (M.KOHT_HILJEM). kohad = E.kohad või ala.kohad */
V2.tekstid = (id, kohad, K) => { const T = M.KOHT_HILJEM[id], l = K && K.edu && K.edu.lipud; if (T && l) for (const k in T) if (kohad[k]) for (const [lipp, tekst] of Array.isArray(T[k][0]) ? T[k] : [T[k]]) if (l[lipp]) kohad[k].t = tekst; };
/* Tegelase täpne koht: ainult siis, kui lugu ta siia toob (R.lugu.paigutus). Kas ta praegu näha on, otsustab loo tingimus */
V2.tegelane = (E, id, x, y, suund, v) => { const q = ((R.lugu && R.lugu.paigutus) || []).find(z => z.ala === E.id && z.npc === id); if (!q || (q.hiljem && !M.kehtib(q.kui, E.o.K))) return null; const n = Object.assign({ id, x, y, suund }, v), b = E.i(x, y); E.npc.push(n); E.omanik[b] = E.omanik[b] || -1; return n; };
/* Olekud, mis tulevad loost (hauaküngas, köieta puu, tühjad kotid): f(lipud, kasutatud) → { asja id või p: olek }. Kehtib kohe, sest objekti pildi vahetab mootor ise */
V2.olekud = (obj, K, f) => { const e = K && K.edu; if (!e) return; const T = f(e.lipud || {}, e.kasutatud || {}); for (const o of obj) { const v = T[o.id] || T[o.p]; if (v && o.olek !== v) o.olek = v; } };
/* Asi, mida lugu ei võtnud endale (R.lugu.paigutus), saab ikka oleku vahetada: loendist asjad loendisse obj */
V2.objektiks = (ala, p) => { for (const a of ala.asjad.filter(z => z.p === p && !z.vari)) { ala.asjad.splice(ala.asjad.indexOf(a), 1); ala.obj.push(Object.assign({ id: p + '_' + (ala.obj.length + 1), tegu: '', silt: '' }, a)); } };
/* Paeastang: kaljusein üle ala (x0 … x1), alumine serv y, paksus d, servad käivad sisse ja välja. avad: teed, mis läbivad seina; igaüks saab kitsa trepi. Tagastab treppide keskkohad */
V2.astang = (E, y, d, x0, x1, avad, o) => {
  o = o || {}; const r = E.rnd, T = [], rusu = [];
  for (const P of avad) { const q = P.filter(p => p[1] > y - 1.6 && p[1] < y + d + 1.2); if (!q.length) continue; const a = F(Math.min(...q.map(p => p[0])) - .9), b = Math.ceil(Math.max(...q.map(p => p[0])) + .9); T.push({ x0: a, x1: b, x: (a + b) / 2, y: y + d / 2 }); }
  const trepil = (a, b) => T.some(t => b > t.x0 - 2 && a < t.x1 + 2) || (o.sirge && o.sirge.some(s => b > s[0] && a < s[1]));
  V2.sein(E, x0, y, x1, y + d, 'paesein'); for (let x = x0; x < x1;) { const n = Math.min(x1 - x, r.t(4, 8)), a = r(); if (!trepil(x, x + n)) { if (a < .38) V2.sein(E, x, y - 1, x + n, y, 'paesein'); else if (a > .74) E.kast(x, y, x + n, y + 1, i => { E.sein[i] = E.tokk[i] = 0; }); if (a > .3 && a < .8) rusu.push([x + n / 2, y - (a < .38 ? 1.8 : .9)]); } x += n; }
  for (const t of T) { V2.ava(E, t.x0, y - 1, t.x1, y + d, 'klibu'); E.kast(t.x0, y - 1, t.x1, y + d, i => { E.hoitud[i] = 0; }); for (const x of [t.x0 - .8, t.x1 + .8]) E.asi('paevirn', x, y - 1.6, { metsa: 1, m: r.v(.8, 1) }); }
  for (const [x, z] of rusu) E.asi(r() < .3 ? 'paevirn' : 'kivi', x, z, { metsa: 1, m: r.v(.7, 1.1) }); return T;
};
/* Tegelase kirje väljad, mida sim.js olendile ei anna: varv (õpilased on kolme värvi) ja vait (ei räägi: järjekord, õpilased, kirstukandjad). Kutsub ala ajakava, teeb töö üks kord */
V2.tegelased = (S, ala) => { if (S._npcVali) return; S._npcVali = 1; for (const n of ala.npc) if (n.varv || n.vait) { const o = S.olendid.find(z => z.npc === n.id); if (o) { if (n.varv) o.varv = n.varv; if (n.vait) o.vait = 1; } } };

/* ---------- Otseteede read ja tabelite sidumine ----------
   M.TEED: samad arvud, mis Y.TEED tabelis (yl.js): tee pikkus paiga kaupa ühe naabri juurest teise juurde, * teekivi, @ koht, kuhu koju tulles jõutakse. Kümne kaardi keskmine; uue tabeli trükib f6-ylesanded.js teed.
   yl.js laetakse pärast seda faili ja kutsub lõpus M.seo(): siis lähevad read tema tabelisse. Sama kutse toob kampade kuju failist koletised2.js, kui see seal kirjas on. */
M.TEED = lisa(M.TEED || {}, {
  sadam: { 'kadakavali kyla': 65, 'kadakavali *': 53, 'kadakavali @': 42, 'kyla *': 19, 'kyla @': 23, '* @': 11 },
  kadakavali: { 'sadam uustalu': 88, 'sadam tuletorn': 73, 'sadam linnupank': 106, 'sadam *': 16, 'uustalu tuletorn': 98, 'uustalu linnupank': 80, 'uustalu *': 74, 'tuletorn linnupank': 79, 'tuletorn *': 64, 'linnupank *': 92 },
  uustalu: { 'kadakavali ollekelder': 66, 'kadakavali *': 16, 'ollekelder *': 55 },
  linnupank: { 'kadakavali valvemagi': 115, 'kadakavali ookoobas': 89, 'kadakavali lubadus': 134, 'kadakavali *': 47, 'valvemagi ookoobas': 89, 'valvemagi lubadus': 100, 'valvemagi *': 70, 'ookoobas lubadus': 108, 'ookoobas *': 44, 'lubadus *': 88 },
  ookoobas: { 'linnupank *': 7 },
  valvemagi: { 'linnupank seisjad': 125, 'linnupank *': 76, 'seisjad *': 51 },
  seisjad: { 'valvemagi lavi': 120, 'valvemagi laternakoda': 91, 'valvemagi *': 12, 'lavi laternakoda': 99, 'lavi *': 111, 'laternakoda *': 82 },
  lavi: { 'seisjad *': 6 }
});
const seo0 = M.seo; M.seo = () => {
  if (seo0) seo0(); const K = R.koletised2 && R.koletised2.KAMBAD; if (K) Object.assign(M.KAMBAD, K);
  const T = R.yl && R.yl.TEED; if (T) for (const a in M.TEED) T[a] = Object.assign({}, M.TEED[a], T[a]);
};
M.seo();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

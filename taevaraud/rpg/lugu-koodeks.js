'use strict';
/* Taevaraud: Mäletusraamat. Kaks osa: 1) kirjad maailmas ja loo asjade kohad (R.lugu.kirjad, R.lugu.paigutus), 2) koodeks (R.lugu.koodeks).

   1. KIRJAD. Kiri: { nimi, tekst (read on eraldatud \n-iga), nimeOsa: { boss, osa: 'Lii··' }, puudub: 1 = selles kirjas on üks sõna puudu }.
   Paigutus: { ala, koht, id, p (asi failist asjad.js), tegu: 'loe'|'kasuta', silt, kiri | dialoog, asi (loeb sihi 'leia' jaoks), kui (sama kuju mis dialoogil), kordub: 1 }.
   'kasuta' avab dialoogi (failist lugu-dialoogid.js) ja täidab selle teo. Rea { ala, npc, koht, kui } järgi seisab tegelane siin.
   Kohtade nimed on failis maailm.js (M.kohad). Kirjas, kus on puudu üks tavaline sõna, ei tohi seda sõna kunagi kirjutada (vt MAAILM.md).

   2. KOODEKS. olendid: 26 koletist ja 6 bossi; tekst on kolmes jaos (rahvajutt, mis temast sai, nõks võitluseks), jagu i avaneb, kui tapetuid on vähemalt tapmisi[i]
   (0 = kohe, kui temast on kuuldud). Nõksud vastavad failidele koletised.js ja koletised-bossid.js.
   paigad: avaneb, kui seal on käidud. sundmused ja inimesed: alates = mitmes peatükk peab olema lõpetatud (0 = kohe); kui = lisatingimus nagu dialoogil. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};

/* ############################## 1. KIRJAD ############################## */
const K = L.kirjad = {}, P = L.paigutus = [];
/* kiri(id, pealkiri, { ala, koht, p, silt, asi, kui }, [read], { nimeOsa: [boss, osa], puudub }) */
const kiri = (id, nimi, o, read, lisa) => {
  const k = K[id] = { nimi, tekst: read.join('\n') };
  if (lisa && lisa.nimeOsa) k.nimeOsa = { boss: lisa.nimeOsa[0], osa: lisa.nimeOsa[1] };
  if (lisa && lisa.puudub) k.puudub = 1;
  const p = { ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }; if (o.asi) p.asi = o.asi; if (o.kui) p.kui = o.kui; P.push(p);
};
const asi = (id, o) => P.push(Object.assign({ id, tegu: 'kasuta' }, o));

/* ================= Koidu küla ================= */
kiri('joonis_1', 'Söejoonistus: joon', { ala: 'kyla', koht: 'kaev', p: 'pink', silt: 'Söejoonistus', kui: { on: ['ell_tuttav'] } }, [
  'Sile paekivitükk. All on laineline joon: meri. Selle kohal on teine joon, sirge ja paks.',
  'Söe peale on hõõrutud pihlakamarja, nii et joon on punane. Rohkem ei ole pildil midagi.',
  'Miina vaatab sulle otsa, kuni sa noogutad.']);
kiri('malestussein', 'Kindad Elli seinal', { ala: 'kyla', koht: 'sein', p: 'korv', silt: 'Elli kindad' }, [
  'Viis rida kindaid, igal oma kiri. Randme juures on iga tähe kohta üks silm: ANN on kolm silma, MIHKEL kuus. Osast kinnastest on järel ainult lõngahunnik ja nael.',
  'Servas ripub kinnas ilma sildita. Must põhi, hall laine, laine kohal punane triip. Randme juures on kolm silma.',
  '„Selle kudusin ma ühel õhtul valmis,“ ütleb Ell. „Näpud teadsid. Suu ei tea.“'], { puudub: 1 });
kiri('reinu_silt', 'Reinu hinnasilt', { ala: 'kyla', koht: 'pood', p: 'silt', silt: 'Hinnasilt' }, [
  'HIIU REIN. SOOL, RAUD, RIIE, SIIDI NATUKE.',
  'KÕIK KAUP ON AUS. KUI EI OLE AUS, ON ODAVAM.',
  'VÕLGU EI ANNA. KÜSI HOMME.',
  'Homme ripub siin sama silt.']);
kiri('kiigepost', 'Kiigeposti sälgud', { ala: 'kyla', koht: 'kiik', p: 'silt', silt: 'Kiigepost' }, [
  'Posti sisse on lõigatud, kes kui kaua tantsis.',
  'MÄNNI KAAREL: POOL ÖÖD, SIIS LÄKS SÖÖMA.',
  'TAMMIKU HANS: ÜKS ÖÖ JA PULM.',
  'KADAKA ELTS: KOLM ÖÖD.',
  'Viimase rea alla on keegi teine lõiganud: PILLI MÄNGITI AINULT ESIMESEL.']);
kiri('paadi_parras', 'Sälgud aeruvarrel', { ala: 'kyla', koht: 'sild', p: 'puunott', silt: 'Vana aer', kui: { ei: ['lopp_sulge', 'lopp_ytle'] } }, [
  'Aer on nii vana, et käepide on kulunud peenikeseks nagu ranne. Kogu varre pikkuses on sälgud, kakssada neliteist.',
  'Kõige esimesed on peaaegu siledad. Viimane on värske. See on sinu oma.']);

/* ================= Hülgerand ja laev ================= */
kiri('ilmatahvel', 'Kalurite ilmatahvel', { ala: 'rand', koht: 'onn', p: 'silt', silt: 'Ilmatahvel' }, [
  'Laudadele on maalitud kaks päikest: üks tõuseb, teine läheb.',
  'PUNANE KOIT: JÄTA PAAT KALDALE.',
  'PUNANE … : VÕRGUD MERRE, HOMME ON ILUS.',
  'Teises reas on puu ühe sõna jagu läbi mädanenud. Ülejäänud laud on terve.'], { puudub: 1 });
kiri('priidu_tynn', 'Tünnikaas', { ala: 'rand', koht: 'vrakk', p: 'tynn', silt: 'Priidu tünn' }, [
  'Kaane siseküljele on noaga kraabitud:',
  'REIN. VESI TULEB VAIKSELT. MUL ON SIIN NATUKE ÕHKU JA TERVE TÜNN VIINA, NII ET KURTA EI SAA.',
  'SINA UNUSTAD LÕPU NIIKUINII ÄRA. KIRJUTAN ÜLES.',
  'PEETRUS ÜTLEB: SINU AEG EI OLE VEEL KÄES. HIIDLANE ÜTLEB: MA TEAN. MA TULIN KOHTA KINNI PANEMA. REIN TULEB HILJEM.',
  'TULE HILJEM, REIN.',
  'Kaane külge on traadiga seotud sõrmus.']);
kiri('kaubaarve', 'Kaubaarve', { ala: 'rand', koht: 'laid', p: 'kotid', silt: 'Peidetud kaup' }, [
  'SOOLA 12 VAKKA. TUBAKAT 3 PUNDART. SIIDI 1 TÜKK, NATUKE MÄRG.',
  'PRIIDULE POOL. REINULE POOL.',
  'VÄRAVAVAHT SIIM SAI TUBAKA. 3 TAALRIT ON VÕLGU.',
  'ÕPETAJALE KÜÜNLAID. MAKSIS JUTLUSEGA. JUTLUS OLI PIKK, NÜÜD OLEME MEIE TALLE VÕLGU.']);
kiri('mere_vaiad', 'Kolm paadivaia', { ala: 'rand', koht: 'paadid', p: 'puunott', silt: 'Paadivaiad' }, [
  'Igal vaial on Mere talu ankrumärk ja puust silt.',
  'ESIMENE PAAT: LAENATUD TAMMIKULE.',
  'TEINE PAAT: LEKIB. PARANDA PÜHAPÄEVAKS.',
  'KOLMAS PAAT:',
  'Kolmandal sildil on kolm eri käekirja. TOOMAS. ADO. ISA.']);
kiri('logiraamat', 'Laeva Lootus logiraamat', { ala: 'laev', koht: 'kapten', p: 'kast', silt: 'Logiraamat' }, [
  '24. juuni 1710. Loojasaar. Kaldal põlevad tuled, rahvas laulab. Tekil on kuus haiget. Kapten käskis öelda, et merehaigus.',
  '26. juuni. Doktor Weiss suri öösel. Tema maski võttis kokk enda kätte.',
  '2. juuli. Kuuskümmend inimest tahab saarelt ära. Maksavad hõbedas. Võtsime kõik peale.',
  '9. juuli. Kurss lõunasse. Rand.',
  '12. juuli. Kurss lõunasse. Sama rand.',
  'Kuupäeva ei tea. Reisijad ei vasta enam, kui neid nimepidi hüüda. Kurss lõunasse.']);

/* ================= Tühjad talud ja kelder ================= */
kiri('joonis_2', 'Söejoonistus: rahvas kaldal', { ala: 'talud', koht: 'kuut', p: 'koerakuut', silt: 'Söejoonistus' }, [
  'Lauajupp, kuudi külge naelutatud. Naelu on seitseteist. Jupp on hoolas.',
  'Sama meri, sama punane joon. Kaldal seisavad inimesed ja kõik vaatavad joont.',
  'Kõigil on suu ühtemoodi lahti. Nad ütlevad kõik ühte ja sama sõna.'], { puudub: 1 });
kiri('nurme_uks', 'Uksele kraabitud read', { ala: 'talud', koht: 'teerist', p: 'silt', silt: 'Nurme talu uks' }, [
  'Naelaga kraabitud, iga rida eelmisest madalamal:',
  'ISA LÄKS KÜLLA VETT TOOMA. ESMASPÄEV.',
  'EMA. KOLMAPÄEV.',
  'MIHKEL. KOLMAPÄEV.',
  'TRIIN. NELJAPÄEV.',
  'KUI SEDA LOED, HÜÜA MEID NIMEPIDI. MA EI JÕUA ENAM PÜSTI TÕUSTA.',
  'Kirjutaja oma nime ei kirjutanud.']);
kiri('piirikivi', 'Piirikivi', { ala: 'talud', koht: 'kaev', p: 'kivi' }, [
  'Karja poole peal: SIIT EDASI HUNTI EI LASTA.',
  'Hundi poole peal: LEHM TULI ISE KOJU.',
  'Allpool, kumbki omas nurgas:',
  'VALETAD.',
  'ISE VALETAD.']);
kiri('karja_laut', 'Sälgud lauda palgil', { ala: 'talud', koht: 'tee', p: 'kast', silt: 'Karja talu laut' }, [
  'Sõim on tühi. Palgi sees on peremehe sälgud, üks iga õhtu kohta, mil lehm Punik ei andnud piima. Üheksakümmend üks sälku. Kaks neist on sügavamad: siis oli kadunud ka lehm.',
  'Samal palgil, lapse õla kõrgusel, on teine rida. Iga sälgu kohta üks väike ring, ringi sees täpp. Kahe sügava sälgu all on ringi kõrval nelja jalaga elukas.',
  'Keegi pidas sama arvet teiselt poolt. Viimase ringi all on M, A ja I.']);
kiri('toome_kiri', 'Toome poja kiri', { ala: 'talud', koht: 'lagendik', p: 'kirst', silt: 'Luige talu kirst' }, [
  'Mall. Olen terve. Linn on suur ja haiseb.',
  'Õhtuti lähen valli peale ja vaatan mere poole. Kui tuleb … , siis tean, et sina vaatad sama.',
  'Kivi vanamehele ütle, et reisiraha on alles. Toon ise tagasi.',
  'Ma tean, et sa ei oska lugeda. Siis laula. Peep.',
  'Ühe sõna koht on paberil puhas, nagu ei oleks sinna kunagi midagi kirjutatud. Kiri on voltimisest läbi kulunud.'], { puudub: 1 });
kiri('leenu_teade', 'Teade Tammiku tallu', { ala: 'talud', koht: 'tee', p: 'kast', silt: 'Tammiku talu laegas' }, [
  '1700. aasta sügisel võeti Loojasaarelt ühe vankriga kaks meest, Hans ja Peep. Üks neist on surnud, teine elab. Surnu nimi:',
  'Tint on laiali läinud.',
  'Paberi tagaküljele on nõelaga torgitud üks ja sama sõna, ikka uuesti: KUMB. KUMB. KUMB.']);
kiri('tammiku_kiri', 'Mardi kiri emale', { ala: 'talud', koht: 'koorem', p: 'kast', silt: 'Sõduri kiri' }, [
  'Ema. Olen elus. Siin hüütakse meid numbriga, minu oma on kaheksateist.',
  'Jaak oli seitseteist. Nüüd on seitseteist keegi teine.',
  'Öösel loen ma vaikselt üles kogu meie pere, et keegi ära ei ununeks. Enda juures jään vahel toppama.',
  'Kui ma koju tulen ja ukse taha seisma jään, siis hüüa mind nimepidi. Siis ma tulen sisse.']);
kiri('saare_kiri', 'Kaksikute kiri', { ala: 'talud', koht: 'tee', p: 'kirst', silt: 'Saare talu kirst' }, [
  'Vend Jaan. Alla kirjutan ma sinu nime, sest teist mul siin ei ole.',
  'Rivis hüütakse: Jaan! Alguses jäin vastamisega hiljaks. Nüüd enam ei jää.',
  'Loosi tõmbasid sina, aga sind ootas Leena. Mind ei oodanud keegi peale supi. Nii on õige, ära vaidle.',
  'Üks asi vaevab. Kui mina siin suren, maetakse Jaan. Kui sina seal sured, maetakse Jüri. Siis ei leia meid pärast keegi üles.',
  'Aed õue peal jäta alles. Süüa tulime ikka ühte kööki.']);
kiri('hirmutise_tasku', 'Paber hirmutise taskus', { ala: 'talud', koht: 'hirmutis', p: 'hernehirmutis', silt: 'Hirmutise tasku' }, [
  'Valva mu põldu. Ma lähen ainult tohtri järele.',
  'Kui keegi küsib, siis sina oled mina. Kuub on sul juba seljas.',
  'Vareseid ära usu.']);
kiri('nalja_rehi', 'Numbrid reheseinal', { ala: 'talud', koht: 'rehi', p: 'kast', silt: 'Söega kirjutatud numbrid' }, [
  '1694: RUKIST 40 VAKKA.',
  '1695: RUKIST 11 VAKKA. VIHM.',
  '1696: RUKIST 2 VAKKA. PEKSIME KA ÕLGI.',
  '1697: ELAME.',
  '1698: ELAME KAHEKESI.']);
kiri('kivi_aed', 'Kiviaia viimane kivi', { ala: 'talud', koht: 'vagu', p: 'kivi', silt: 'Valge kivi' }, [
  'Kivi vanamees pani iga aasta lõpus aia sisse ühe valge kivi. Valgeid kive on viiskümmend.',
  'Viimasel on kiri: VALMIS.',
  'Aed algab ukse juurest ja lõpeb sama ukse juures. Väravat ei ole.']);
kiri('mardilaul', 'Nurme Märdi mardimask', { ala: 'talud', koht: 'korsten', p: 'korv', silt: 'Mardimask' }, [
  'Kasetohust nägu, takust habe. Nurme Märt oli mardiisa, aga sõnad ei püsinud tal peas. Seepärast on need maski sisse kraabitud:',
  'LASKE SISSE MARDISANDID,',
  'MARDI KÜÜNED KÜLMETAVAD.',
  'Rohkem tal vaja ei olnud. Edasi laulsid juba kõik.']);
kiri('nurme_villem', 'Luukere tee ääres', { ala: 'talud', koht: 'tee', p: 'luud' }, [
  'Mees on kukkunud näoga küla poole. Käes on ämber ja sangast ei ole ta lahti lasknud. Ämbri põhja on põletatud: NURME VILLEM.',
  'Ta ei läinud ära. Ta oli juba tagasiteel.']);
kiri('keldri_sein', 'Kiri keldri seinal', { ala: 'kelder', koht: 'asemed', p: 'kast', silt: 'Söega kirjutatud read' }, [
  '1. ÖÖ. MEID ON VIIS. VANAISA JÄI ÜLES, SEST TA KÖHIS.',
  '2. ÖÖ. VANAISA KOPUTAB LUUGILE. KÜSIB, KAS MEIL ON SOE.',
  '3. ÖÖ. KOPUTAB.',
  '4. ÖÖ. EI KOPUTA.',
  '5. ÖÖ. KÖHIN.']);

/* ================= Katkumägi ================= */
kiri('nukk', 'Nukk väiksel haual', { ala: 'katkumagi', koht: 'nukk', p: 'nukk', silt: 'Väike haud' }, [
  'Kaltsunukk, silmade asemel kaks nööpi. Üks on mundrinööp.',
  'Risti haual ei ole. Muld on värskelt silutud, kuigi keegi ei ole siin käinud.',
  'Nuku põlle äärde on punase lõngaga õmmeldud omaniku nimi. Algus on lahti harunenud. Alles on kaks viimast tähte: S ja U.'], { nimeOsa: ['labidamees', '···su'] });
kiri('surnukaru', 'Kriidiga kirjutatud read', { ala: 'katkumagi', koht: 'karu', p: 'surnukaru', silt: 'Surnukäru' }, [
  'Käru küljel on neli rida, iga rida ise käega:',
  'KUTSAR HAIGE. HOBUNE TEAB TEED ISE.',
  'HOBUNE SURNUD. VEDASIME NELJAKESI.',
  'VEDASIME KAHEKESI.',
  'VEAN ISE. PEETER.']);
kiri('andrese_haud', 'Andrese haud', { ala: 'katkumagi', koht: 'esimesed', p: 'haud' }, [
  'Ristil on kiri: ANDRES. VIIU MEES. MAETUD 3. MÄRTSIL 1711.',
  'Rohi haua ümber on kitkutud. Risti juurest viib rada otse küla poole, nii sügavale tallatud, nagu oleks seda käidud kakskümmend aastat.',
  'Jäljed on ühe mehe omad. Sinna ja tagasi.']);
kiri('kaarli_haud', 'Mesilased haual', { ala: 'katkumagi', koht: 'auk', p: 'haud', silt: 'Must küngas', kui: { yl: 'mesi', etapp: 'haud' } }, [
  'Nimeta küngas. Muld on mesilastest must. Nad istuvad vaikselt, tiivad koos, nagu kirikus.',
  'Nüüd on teada, kelle haud see on.']);
kiri('itk', 'Itk kaselintidel', { ala: 'katkumagi', koht: 'leinakask', p: 'leinakask', silt: 'Lintidega kask' }, [
  'Igal lindil on üks rida:',
  'KELLE SAAPAD SEISAVAD UKSE TAGA?',
  'KELLE LUSIKAS ON SEINAPRAOS?',
  'KEDA MA LÕUNALE HÜÜAN?',
  'Viimane lint on tühi. Itkeja jättis koha, kuhu igaüks paneb nime ise.']);
kiri('nissid', 'Seitse tühja nišši', { ala: 'katkumagi', koht: 'kirik', p: 'kivi', silt: 'Nišid kirikuseinas' }, [
  'Nišid ei ole pühakute jaoks. Iga niši põhjas on kivi sees süvend, igaüks ise kujuga: müts, rüü, kindad, saapad, vöö, sõlg, sõrmus.',
  'Kuus süvendit on puudutustest siledad. Saabaste oma on terav, nagu oleks see eile raiutud.']);
kiri('arst_1', 'Arsti märkmed, esimene leht', { ala: 'katkumagi', koht: 'lubi', p: 'lubi', silt: 'Lubjatünn' }, [
  'Retsept. Äädikas, küüslauk, kadakasuits. Haigele mitte minna ligemale kui kolm sammu. Mask ees.',
  'Täna on haigeid neliteist.',
  'Retsept. Äädikas on otsas. Kolme sammu pealt ei kuule nad mind läbi maski. Kaks sammu.']);

/* ================= Püha Mardi kirik ja krüpt ================= */
kiri('kirikuraamat', 'Kirikuraamat', { ala: 'krypt', koht: 'kaarkamber', p: 'kirikupink' }, [
  'LOOJASAARE KIHELKOND. MAETUD 1710.',
  'Real 207 on tint teistest tumedam: Dorothea Holst. Reani 289 on igal real nimi. Siis lähevad read lühemaks. Mees. Naine. Naine. Laps.',
  'Viimane rida: 312. HAUAKAEVAJA TÜTAR, 6 AASTAT. LII',
  'Nime järel on tindiplekk. Sulg on murdunud.',
  'Raamatu esimesel lehel on seitse rida, kõik noaga maha kraabitud.'], { nimeOsa: ['labidamees', 'Lii··'] });
kiri('kellamehe_kiri', 'Kiri järgmisele kellamehele', { ala: 'krypt', koht: 'loov', p: 'kirikupink', silt: 'Kiri pingi all' }, [
  'Järgmisele kellamehele. Nöör on uus. Kell on hea, ainult külmaga on esimene löök kähe.',
  'Hauakaevaja väike tüdruk käib siin tihti. Ta on nii kerge, et nöör tõstab ta põrandalt üles. Ära keela.',
  'Õpetasin talle tähti. Kõige esimesena kraapis ta naelaga kella serva oma nime. Tahtsin selle maha lihvida, aga ei raatsinud. Kellas on natuke taevarauda. See ei unusta niipea.']);
kiri('koidukell', 'Maha kukkunud kirikukell', { ala: 'krypt', koht: 'kell', p: 'kell', silt: 'Hommikukell' }, [
  'Serval on valatud kiri:',
  'MINU NIMI ON KOIT. MA HÜÜAN HOMMIKUL. ÕHTUL HÜÜAB MINU ÕDE.',
  'All ääres, kuhu ulatub ka laps, on naelaga kraabitud viis vildakat tähte: LIISU.'], { nimeOsa: ['labidamees', 'Liisu'], puudub: 1 });
kiri('pruudi_teade', 'Mahahõigatud paarid', { ala: 'krypt', koht: 'eeskoda', p: 'kirikupink', silt: 'Teade ukse kõrval' }, [
  'KOIDU MART JA ALLIKA KAI.',
  'ESIMEST KORDA HÕIGATUD PÜHAPÄEVAL PÄRAST JAANIPÄEVA.',
  'TEIST KORDA HÕIGATUD JÄRGMISEL PÜHAPÄEVAL.',
  'KOLMANDAT KORDA:',
  'Edasi on tühi. Kolmandal pühapäeval oli uks juba kinni.']);
kiri('knorri_plaat', 'Õpetaja Knorri hauaplaat', { ala: 'krypt', koht: 'loov', p: 'hauaplaat', silt: 'Hauaplaat' }, [
  'SIIN PUHKAB EBERHARD KNORR, SELLE KIHELKONNA ÕPETAJA.',
  'TA KIRJUTAS SEITSE NIME ÜLES, JA ALL LIIGUTATI.',
  'TA KRAAPIS SEITSE NIME MAHA, JA ALL JÄI VAIKSEKS.',
  'JUMAL ANDKU MÕLEMAD ANDEKS.']);
kiri('holsti_kiri', 'Saatmata kiri', { ala: 'krypt', koht: 'altar', p: 'kast', silt: 'Laegas altari taga' }, [
  'Kirikuvalitsusele. Palun mind ametist vabastada. Ma ei ole haige.',
  'Olen matnud kakssada kaheksakümmend üheksa inimest nimepidi ja kakskümmend kolm ilma. Oma naise kirjutasin reale 207 ja läksin edasi, sest rida 208 ootas ukse taga.',
  'Viimane oli laps, kelle ma ise ristisin. Ta karjus, ma ütlesin tema nime ja ta jäi vait.',
  'Ma ei mäleta, mida ma ütlesin.']);
kiri('aabits', 'Kooliaabits', { ala: 'krypt', koht: 'ristimine', p: 'kirikupink', silt: 'Aabits' }, [
  'A NAGU ADER.',
  'E NAGU',
  'H NAGU HOBUNE.',
  'I NAGU IVA.',
  'Iga tähe kõrval on lapse joonistus. E kõrval on meri ja punane kriips. Sõna on leheküljelt kadunud, paber on sealt õhem.'], { puudub: 1 });
kiri('labida_vars', 'Labida vars', { ala: 'krypt2', koht: 'aed', p: 'labidas', silt: 'Labidas' }, [
  'Varre sees on sälgud, viie kaupa. Kolmsada üksteist.',
  'Kolmesaja kaheteistkümnes ei ole sälk. See on hambajälg.']);
kiri('vaeste_arve', 'Vaeste matmise arve', { ala: 'krypt2', koht: 'vaesed', p: 'puusark', silt: 'Arve puusärgi kaanel' }, [
  'KIRST: LAENATUD, TUUA TAGASI.',
  'LINA: POOL.',
  'LABIDATÄISI: KAKSTEIST.',
  'NIMI: EI KÜSITUD.']);

/* ================= Udusoo ja Pilliroosaar ================= */
kiri('rabavahi_silt', 'Rabavahi silt', { ala: 'raba', koht: 'laudtee', p: 'silt' }, [
  'ASTU SINNA, KUHU MINA ASTUSIN.',
  'TULUKESE JÄREL ÄRA KÄI. KA SIIS MITTE, KUI TA SIND TUNNEB.',
  'KUI VAJUD, LASE SAAPAD LAHTI. SAAPAD ON ODAVAMAD KUI SINA.',
  'KUI LEIAD MINU SAAPAD, PANE JALGA. MUL NEID ENAM VAJA EI LÄHE.']);
kiri('turbaloikaja', 'Turbalõikaja märkmed', { ala: 'raba', koht: 'turbaaugud', p: 'turbahunnik', silt: 'Turbavirn' }, [
  'Leidsime turbast mehe. Turvas hoiab hästi, isegi ripsmed on alles.',
  'Ta naeratab. Käed on ees koos, nagu kannaks ta kaussi, aga kaussi ei ole.',
  'Matsime ta tagasi. Nii rahulikku inimest ei ole meil siin ammu olnud.']);
kiri('raba_kell', 'Vajunud kell', { ala: 'raba', koht: 'kell', p: 'vaikell' }, [
  'Kell lamab külili, pooleldi turbas. Regi, mis seda vedas, on kella all.',
  'Kiri serval on sulanud, nagu oleks keegi seda kaua näpuga silunud:',
  'MINU NIMI ON …HA. MA HÜÜAN ÕHTUL. HOMMIKUL HÜÜAB MINU ÕDE.'], { puudub: 1 });
kiri('arst_2', 'Arsti märkmed, teine leht', { ala: 'raba', koht: 'onn', p: 'kast', silt: 'Kast onni nurgas' }, [
  'Retsept. Suits ei aita. Küüslauk ei aita, aga nad naeratavad, kui ma selle järele haisen. Üks samm.',
  'Pean üles tunnistama. Ma ei ole arst. Doktor Weiss suri laeval. Mina olen Klaus, laevakokk. Panin maski ette, sest keegi pidi.',
  'Nad näevad nokka ja jäävad rahulikuks. Ma ei raatsi seda ära võtta.']);
kiri('naki_kivi', 'Kriimud laulukivil', { ala: 'roosaar', koht: 'laulukivi', p: 'kivi', silt: 'Laulukivi' }, [
  'Kivisse on kraabitud kolm rida:',
  'LAULU EEST ANDSIN SÕNA.',
  'SÕNA EEST ANDSIN NIME.',
  'NÜÜD EI MÄLETA MA, MIKS MA LAULU TAHTSIN.']);

/* ================= Uppunud küla ja veski ================= */
kiri('paisu_kask', 'Paisu käsk', { ala: 'uppunud', koht: 'tamm', p: 'silt' }, [
  'HÄRRA REINHOLD VON ASCHENFELDTI KÄSUL SULETAKSE JÕGI 14. OKTOOBRI ÕHTUL. RAUAKOJA VASAR VAJAB VETT.',
  'KÜLALE ON TEATATUD.',
  'All on noaga lõigatud: KELLELE?']);
kiri('kellamehe_paevik', 'Kellamehe märkmed', { ala: 'uppunud', koht: 'torn', p: 'kast', silt: 'Laegas torni all' }, [
  'Õhtukella löön siis, kui taevas läheb … . Nii tegi isa ja nii tegi vanaisa.',
  'Mai 1708. Kell ei tee häält. Tila käib vastu serva, ma näen seda. Vaikus.',
  'September. Isa ütles kord, et kell kuulab oma nime peale. Tahtsin teda nimepidi paluda. Ei tulnud meelde.',
  '14. oktoober. Vesi tuleb. Ma tõmban. Ma tõmban. Keegi ei ärka.'], { puudub: 1 });
kiri('hallilaul', 'Hällilaul', { ala: 'uppunud', koht: 'hall', p: 'korv', silt: 'Häll' }, [
  'Hälli küljele on lõigatud laul:',
  'Äiu-äiu, hällikene,', 'ära karda, kullakene.',
  'Koit see kutsub karja metsa,', '…… ehib taeva ääre.',
  'Uss see uinub uksekivil,', 'kroon tal peas ja pea tal valge.',
  'Laps see lausus: mul on piima,', 'tule jooma, …suuke.',
  'Kaks sõna on puudu. Esimesest ei ole midagi alles, teisest on alles lõpp.'], { nimeOsa: ['ussikuningas', '·····suu'], puudub: 1 });
kiri('krooni_varrukas', 'Kroon särgivarrukas', { ala: 'uppunud', koht: 'torn', p: 'kirst', silt: 'Peidetud kirst' }, [
  'Kirstus on särgivarrukas ja varruka sees kroon. See on soe. Kusagil vee all tõstab keegi pea.',
  'Varrukale on söega kirjutatud:',
  'ANNA ANDEKS, …SUU. VANAEMA MAI ÜTLES, ET SINU JUURDE VÕIB ALATI TAGASI TULLA.'], { nimeOsa: ['ussikuningas', '·····suu'] });
kiri('joonis_3', 'Söejoonistus: kaks päikest', { ala: 'uppunud', koht: 'katused', p: 'kast', silt: 'Söejoonistus' }, [
  'Kasetoht, niiskusest kõver. Ühes servas on kuldne päike. Sellel on silmad, aga suu asemel on kriips.',
  'Teises servas, madalal vee kohal, on punane joon. Nende vahele on Miina tõmmanud paksu juti, et keegi neid segi ei ajaks.',
  'Joon ei ole kuldse päikese oma. See on jäänud kellestki teisest.']);
kiri('moldri_arve', 'Möldri arveraamat', { ala: 'veski', koht: 'jahuruum', p: 'kotid', silt: 'Arveraamat' }, [
  'NURME: 10 KOTTI. KIRJUTASIN 9.',
  'NURME: 12 KOTTI. KIRJUTASIN 11.',
  'TAMMIKU: JAHU VÕLGU. MAKSAVAD, KUI VENNAD TAGASI TULEVAD.',
  'HÄRRA: LÜÜS KINNI 14. OKTOOBRIL, VASTU UUS VESKI. KIRJUTASIN: ÜKS VESKI.',
  'KÜLA JÄTSIN KIRJUTAMATA.']);

/* ================= Ussikuninga pesa ================= */
kiri('piimakauss', 'Piimakauss', { ala: 'ussipesa', koht: 'kauss', p: 'piimakauss' }, [
  'Väike puust kauss, tehtud lapse käe järgi. Äär on ühest kohast siledaks kulunud. Sealt joodi.',
  'Kuuskümmend viis aastat ei ole keegi siia piima toonud, aga kauss on puhas.',
  'Põhja alla on põletatud: PIIMA. Edasi läheb pragu.'], { nimeOsa: ['ussikuningas', 'Piima···'] });
kiri('rabakuld', 'Soovid rabakullal', { ala: 'ussipesa', koht: 'kuld', p: 'kuldhunnik', silt: 'Rabakuld' }, [
  'Iga asja sisse on kraabitud soov, mis sellega kaasa anti:',
  'ET LEHM TERVEKS SAAKS.',
  'ET VIHMA TULEKS.',
  'ET VIHM JÄRELE JÄÄKS.',
  'ET TA MIND MÄRKAKS.',
  'ET TA MIND ENAM EI MÄRKAKS.',
  'Kõige all on puulusikas, lapse kiri: ET SUL ÜKSI IGAV EI OLEKS.']);

/* ================= Varesemets ja hundikoobas ================= */
kiri('soepoletaja', 'Söepõletaja märkmed', { ala: 'mets', koht: 'miil', p: 'kand', silt: 'Söepõletaja pakk' }, [
  'Miil tahab valvajat seitse ööd. Magada ei tohi.',
  'Esimene öö. Vaikne.',
  'Teine öö. Linnud läksid ära, kõik korraga.',
  'Neljas öö. Lugesin puid. Neliteist. Siis kuusteist. Siis kolmteist.',
  'Viies öö. Puud hüüavad kedagi. Naise nimi. Lõpust ma aru ei saa.',
  'Kuues öö. Nüüd hüüavad nad mind.']);
kiri('karjuse_pulk', 'Karjuse sälgupulk', { ala: 'mets', koht: 'tee', p: 'tyvi', silt: 'Sälgupulk' }, [
  'KEVAD 1697. Üksteist sälku ja iga sälgu järel nimi:',
  'KAI. MIHKEL. ANN. VÄIKE ANN. JUKU. EPP. TIIT. MADLI. SIIM. REET. NIMETA POISS.',
  'Need ei ole lammaste nimed.',
  'Pulga teisel küljel on samad üksteist nime. Nende ees on rist ja aasta 1696.']);
kiri('kaljupilt', 'Vana pilt rahnul', { ala: 'mets', koht: 'koobas', p: 'rahn', silt: 'Pildiga rahn' }, [
  'Punamullaga joonistatud mees ja hunt. Vanad inimesed räägivad, et see on kütt, kes ajab hundi jälge.',
  'Aga hunt ei põgene ja mees ei jookse. Nad lähevad kõrvuti. Mehe käsi on hundi seljal.']);
kiri('kasuka_opetus', 'Kiri kasetohul', { ala: 'mets', koht: 'tormimurd', p: 'kand', silt: 'Kiri kännul' }, [
  'Kui eksid, pööra kasukas pahupidi. Siis ei tunne mets sind ära ja laseb minna.',
  'Pöörasin. Mets lasi minna.',
  'Kodus ei tundnud mind ka keegi ära.']);
kiri('hundi_sark', 'Kiri särgi vahel', { ala: 'hundikoobas', koht: 'asemed', p: 'kivi', silt: 'Kokku pandud särgid' }, [
  'PESIN PUHTAKS. KUI SA OLED INIMENE, PANE SELGA.',
  'KUI EI OLE, JÄTA SIIA. TOON LAUPÄEVAL UUE.',
  'Särke on kakskümmend üks. Kõik on puhtad.']);

/* ================= Vaikne hiis, kabel ja juured ================= */
kiri('kohtuprotokoll', 'Kohtupaber', { ala: 'hiis', koht: 'riit', p: 'silt' }, [
  '14. august 1652. Süüdistatav: naine, hiiehoidja. Nime ei kirjutata, et see raamatut ei määriks. Kaebekirjal on kolm risti, ühe käega tõmmatud.',
  'Tunnistaja: Ell, 12 aastat. Küsiti, kas naine räägib puudega. Vastas: jah. Küsiti, kas puud vastavad. Vastas: ei, nad kuulavad.',
  'Süüdistatav palus luba lapsele üks sõna öelda. Ei lubatud.',
  'Otsus: tuli. Tuhk kaevata puu alla, kus ta patustas.',
  'Allkirja asemel kirjutas süüdistatav ühe tähe, M. See kriipsutati maha.'], { nimeOsa: ['suurtamm', 'M····'] });
const kivi = (n, jarg, read) => kiri('kivi_' + n, jarg + ' kivi', { ala: 'hiis', koht: 'seitse', p: 'nimekivi', asi: 'kivikiri' }, read);
kivi(1, 'Esimene', ['HUNDI JÄLGE AJAS TA KA PIMEDAS. ALLA LÄKS TA ESIMESENA.', 'Kivi on sile. Kiri tuleb nähtavale alles siis, kui Ussikuninga kroon on ligidal.']);
kivi(2, 'Teine', ['ÜKS VÄRAV JA ÜKS MEES. VÄRAV JÄI KINNI. ALLA LÄKS TA TEISENA.']);
kivi(3, 'Kolmas', ['ÜHTEGI TALLE EI JÄTNUD TA MAHA. ALLA LÄKS TA KOLMANDANA JA LUGES MEID ÜLE.']);
kivi(4, 'Neljas', ['ALASI JÄI SOOJAKS. ALLA LÄKS TA NELJANDANA, VASAR KAASAS.']);
kivi(5, 'Viies', ['ENNE TEDA EI OSANUD MEIST KEEGI NUTTA. ALLA LÄKS TA VIIENDANA. MEID OLI TA JUBA LEINANUD.']);
kivi(6, 'Kuues', ['HIRM OLI MEIL KÕIGIL. KÕIGE VÄIKSEM HOIDIS TEISTEL KÄEST. ALLA LÄKS TA KUUENDANA.']);
kivi(7, 'Seitsmes', ['ANDIS NIME. ALLA EI TULNUD.']);
kiri('ohvrikivi', 'Kiri ohvrikivil', { ala: 'hiis', koht: 'ohvrikivi', p: 'ohvrikivi', silt: 'Ohvrikivi' }, [
  'Lohkudes on vesi ja vees mündid. Serval on kiri, seitsme kivi omast uuem, aga sama käega raiutud:',
  'KIVI ON KITSI. IGAÜKS ANNAB ÜHE.',
  'PANE RITTA.'], { puudub: 1 });
kiri('lint', 'Lapse kootud lint', { ala: 'hiis', koht: 'linditee', p: 'lindipuu', silt: 'Pleekinud lint' }, [
  'Pooled silmad on pahupidi: lapse töö. Kõik teised lindid on sõlmega kinni, see siin on lipsuga, nagu laps oma kingapaela seob.',
  'Linti on kootud nimi. Vihm on sellest alles jätnud M, A ja R.'], { nimeOsa: ['suurtamm', 'Mar··'] });
kiri('kannulaul', 'Kännu laul', { ala: 'hiis', koht: 'raiesmik', p: 'kand', silt: 'Ümisev känd' }, [
  'Kui käsi kännule panna, hakkab see ümisema, nagu naised töö juures ümisevad. Kolm rida kostab selgelt välja:',
  'kes mind istutas, see tuhaks sai,',
  'kes mind kastis, see tuhaks sai,',
  'kutsu teda, kutsu …ret.',
  'Nime algus jääb kännu sisse.'], { nimeOsa: ['suurtamm', '··ret'] });
kiri('joonis_4', 'Söejoonistus: seitse', { ala: 'hiis', koht: 'vaikus', p: 'lindipuu', silt: 'Söejoonistus' }, [
  'Lauluraamatu leht, selle tühi külg. Seitse kriipsujukut hoiavad üksteisel käest kinni. Kuus on mere all. Seitsmes istub paadis ja tema käsi ei ulatu.',
  'Kõige väiksem on kolm korda üle joonistatud, et ta ära ei kaoks.',
  'Punane joon on nende kõigi kohal.']);
kiri('kongi_sein', 'Kongi sein', { ala: 'kabel', koht: 'kong', p: 'kivi', silt: 'Kriimustused seinal' }, [
  'Kolm kriipsu ja üks lind. Iga kriips on üks öö.',
  'Lind on tehtud ühe joonega. Kui pead viltu hoida, saab tiivast lugeda: MARET.',
  'Selle kõrval on teine lind, väike ja kohmakas. Keegi laps on siin hiljem käinud.'], { nimeOsa: ['suurtamm', 'Maret'] });
kiri('kirve_vars', 'Esimese kirve vars', { ala: 'juured', koht: 'kirved', p: 'juurikas', silt: 'Kirjaga kirvevars' }, [
  'Kõik varred on kasvama läinud, aga ühel on kiri veel näha:',
  'MA PIDIN LÖÖMA ESIMESENA. MUIDU OLEKS NAD ARVANUD, ET MA OLEN TEMA POOLT.',
  'MA OLIN TEMA POOLT. TA OLI MU ÕDE.']);

/* ================= Mõisapark, viinaköök, Tuhamõis ================= */
kiri('vahi_kask', 'Käsk vahile', { ala: 'park', koht: 'varav', p: 'silt' }, [
  'VÄRAVAVAHT: REBASE SIIM. RÜÜ ON HÄRRA KINGITUS. ÄRA VÕTA SELJAST.',
  'VAHETUS TULEB HOMMIKUL, KUI KIRIKUS LÜÜAKSE HOMMIKUKELLA.',
  'ENNE EI LAHKU KEEGI.',
  'Sildi ees mullas on kaks saapajälge, pahkluuni sisse vajunud.']);
kiri('purskkaev', 'Kiri purskkaevul', { ala: 'park', koht: 'purskkaev', p: 'kivi', silt: 'Mälestuskiri' }, [
  'REINHOLD VON ASCHENFELDT LASKIS SELLE EHITADA 1707.',
  'REINHOLD VON ASCHENFELDT LASKIS SELLE PARANDADA 1708.',
  'REINHOLD VON ASCHENFELDT VAATAS SEDA 1709.',
  'Vett siin ei ole. Jõgi läks vasara alla.'], { nimeOsa: ['tuhaparun', 'Reinhold'] });
kiri('proua_kiri', 'Proua kiri', { ala: 'park', koht: 'told', p: 'told', silt: 'Ümber läinud tõld' }, [
  'Reinhold. Hommikul küsisid sa minult, kuidas ma magasin. Lõunal küsisid, kelle külaline ma olen.',
  'Sinu nimi on taldrikutel, ustel ja minu öösärgil. Minu nime ei ole majas kusagil. Ma otsisin kõik toad läbi.',
  'Sõidan ära, kuni ma seda ise veel mäletan.',
  'Charlotte']);
kiri('viina_arve', 'Viinaköögi arve', { ala: 'viinakook', koht: 'kelder', p: 'tynn', silt: 'Arve vaadi küljes' }, [
  '1696. VILJA KÖÖKI 400 VAKKA. VIINA 900 TOOPI. HÄRRA ON RAHUL.',
  'Teise käega, väga väikeselt: rehes oli sel aastal kaks vakka.']);
kiri('paruni_markmik', 'Reinhold von Aschenfeldti märkmik', { ala: 'mois', koht: 'raamatukogu', p: 'tugitool', silt: 'Paruni märkmik' }, [
  '1708, mai. Auk on avatud. Raud tuleb ise ülespoole nagu hammas.',
  'Juuni. Öösel hüüab all keegi nimesid. Lasen kõik üles kirjutada.',
  'August. Kaevurid, keda hüüti, tulevad tagasi ilma näota. Töötavad hästi. Ei küsi palka. Ei küsi midagi.',
  '1709. Täna ei tulnud mulle meelde mu enda isa nimi. Lugesin selle portree raamilt. Raamidest on abi.',
  '1711. Inimene unustatakse. Rauda ei unustata. Sepp seletas mulle kord, kuidas raud nime hoiab.'], { nimeOsa: ['tuhaparun', 'Reinhold'] });
kiri('markmiku_leht', 'Märkmikust välja rebitud leht', { ala: 'mois', koht: 'kabinet', p: 'tool', silt: 'Rebitud leht' }, [
  'Esimesel ööl hüüdis see ainult ühte sõna. Kolm korda, nagu küsiks. Kirjutasin sõna siia:',
  'Paberis on auk, kolme tähe laiune. Servad on pruunid.',
  'Imelik. Kirjutades ma teadsin seda sõna. Seda teab igaüks. Lapsed teavad.',
  'Hommikul küsisin köögist. Keegi ei saanud aru, mida ma küsin.'], { puudub: 1 });
kiri('sulguse_nimekiri', 'Haualt võetud asjad', { ala: 'mois', koht: 'kabinet', p: 'kast', silt: 'Lahtine laegas' }, [
  '1. Müts. Kinkisin jahimehele.',
  '2. Rüü. Väravavahile. Sobib igaühele, imelik.',
  '3. Vöö. Karjusele palga asemel.',
  '4. Kindad. Rauakotta. Kuuma ei karda.',
  '5. Sõlg. Kirikule, õpetaja lahkuse eest.',
  '6. Sõrmus, lapse mõõtu. Väärtuseta. Viskasin aknast välja.',
  '7. Koht on tühi. Tolmus on saapajäljed, ninad ukse poole. Keegi on enne mind varastanud.']);
kiri('portree_arve', 'Maalija arve', { ala: 'mois', koht: 'maalid', p: 'tool', silt: 'Arve tooli peal' }, [
  'Portree, nägu ja käed: 40 taalrit.',
  'Nägu uuesti: 10. Härra ütles, et see ei ole tema.',
  'Nägu uuesti: 10. Härra ütles, et see on tema isa.',
  'Nägu uuesti, peegli kõrval: 10. Härra vaatas peeglisse ja ütles, et ka seal ei ole tema.',
  'Palun maksta enne, kui mina ka segadusse lähen.']);
kiri('noodileht', 'Õhtulaul', { ala: 'mois', koht: 'muusika', p: 'tool', silt: 'Noodileht' }, [
  'Laul lastele õpetamiseks. Kolmandas reas on üks sõna välja põlenud. Selle koha peal on kaks nooti.',
  'Õpetaja on servale kirjutanud: siin vaadata aknast välja.'], { puudub: 1 });
kiri('joonis_5', 'Söejoonistus: nägu', { ala: 'mois', koht: 'muusika', p: 'klavessiin', silt: 'Söejoonistus' }, [
  'Paks paber, nurgas paruni vapp. Meres on suur ümmargune nägu, lõuani vees. Silmad on kinni, suu on lahti. Punane joon ei ole enam joon, see on tema põsk.',
  'Kaldal seisab väike tüdruk ja lehvitab.',
  'All on kolm tühja ruutu. Nii jätab laps koha sõnale, mida ta ei oska kirjutada.'], { puudub: 1 });
kiri('arst_3', 'Arsti märkmed, kolmas leht', { ala: 'mois', koht: 'kook', p: 'pikklaud', silt: 'Köögilaud' }, [
  'Parun küsis, kas ma oskan surma ära hoida. Ütlesin, et oskan suppi keeta.',
  'Retsept. See, mis alles jäi:',
  'Ütle nimi.',
  'Sellest ei saa keegi terveks. Aga ainult selle pärast on mind tagasi kutsutud.']);

/* ================= Rauakoda ================= */
kiri('kupja_kask', 'Töökäsk', { ala: 'rauakoda', koht: 'toolised', p: 'silt' }, [
  'TÖÖ KESTAB KOIDUST …NI.',
  'KES KÜSIB, MILLAL SEE ON, TÖÖTAB EDASI.',
  'KUBJAS KUSTAS',
  'Ühe sõna koht on laual siledaks kulunud. Mehed on seda sõrmega katsunud.'], { puudub: 1 });
kiri('valunimekiri', 'Valunimekiri', { ala: 'rauakoda', koht: 'valu', p: 'kangid' }, [
  'Nr 29. Kubjas, omal soovil. Kõht ei mahtunud vormi.',
  'Nr 30. Sulane, nimi kadunud.',
  'Nr 31. Juhan, leivavaras. Kaal enne 4 puuda, pärast 19. Hääl jäi sisse. Hüüab kedagi. Haamer ei aidanud.',
  'Nr 32. Jätta vabaks. Härra jaoks.']);
kiri('juhani_kaas', 'Katlakaas', { ala: 'rauakoda', koht: 'ahjud', p: 'soehunnik', silt: 'Katlakaas', kui: { yl: 'vend', etapp: ['katel', 'tonis'] } }, [
  'Siseküljele on kuuma sõrmega kirjutatud:',
  'LEIVA VÕTTIS TÕNIS. MA ÜTLESIN, ET MINA.',
  'TA OLI NÄLJANE. MINA OLIN VANEM.',
  'TÕNIS. KUI SA SEDA LOED, SIIS SÖÖ.',
  'Sanga külge on seotud paar nahkkindaid.']);
kiri('nimede_raamat', 'Paruni nimede raamat', { ala: 'rauakoda', koht: 'nimesaal', p: 'pikklaud', silt: 'Nimede raamat' }, [
  'Raamat on lahti, järjehoidjaks paar põlenud sepakindaid. Sees on nimed, mida auk on hüüdnud. Tuhanded, peene käekirjaga. Iga nime järel on rist ja päev, mil inimene alla läks.',
  'Viimase nime järel risti ei ole. See nimi on:',
  '{nimi}',
  'Kõrval seisab: ei ole siit. Tuleb üle mere. Ootame.']);
kiri('sepa_kiri', 'Kiri lõõtsa vahel', { ala: 'rauakoda', koht: 'ladu', p: 'loots', silt: 'Vana lõõts' }, [
  'Reet. Ma tean, et sa ei oska lugeda ja et sind ei ole enam. Kirjutan ikka.',
  'Täna läks raud valgeks ja seest ütles keegi: Laas, söök jahtub.',
  'Nii ei ütle seda keegi peale sinu. Homme vaatan järele.']);

/* ================= Kaevandus, šaht, sulg, haud ================= */
kiri('kaevuri_arve', 'Arve kaevanduse suu juures', { ala: 'kaevandus', koht: 'suu', p: 'silt', silt: 'Söega peetud arve' }, [
  'ALLA LÄKS 100. ÜLES TULI 100.',
  'ALLA LÄKS 100. ÜLES TULI 97.',
  'ALLA LÄKS 97. ÜLES TULI 97. ÜKS EI ÖELNUD TERE.',
  'ALLA LÄKS 97. ÜLES TULI 40. KEEGI EI ÖELNUD TERE.',
  'LUGEJA LÄHEB KA.']);
kiri('kaevuri_kiri', 'Kiri vagonetis', { ala: 'kaevandus', koht: 'vagonetid', p: 'vagonett', silt: 'Vagonett' }, [
  'Naine. Siin all on soe, talvel ka.',
  'Ma ei tule sel pühapäeval üles. Siin hüütakse mind nimepidi. Mitte nii nagu kubjas. Nii nagu sina alguses.',
  'Ainult et ma ei ole enam kindel, kas see on minu nimi või ma lihtsalt tahan, et oleks.',
  'Kirjuta mulle, kuidas mu nimi oli.']);
kiri('lohkeplaan', 'Lõhkeplaan', { ala: 'kaevandus', koht: 'varing', p: 'lohkeaine', silt: 'Püssirohutünnid' }, [
  '1. TÜNNID POSTI ALLA. TEHTUD.',
  '2. SÜÜTENÖÖR KAKSKÜMMEND SAMMU. TEHTUD.',
  '3. SÜÜDATA JA JOOSTA.',
  'Kolmanda rea all, sama käega: MIKS ME SIIN ISTUME? KELLE TÜNNID NEED ON?']);
kiri('sahti_redel', 'Redeli viimane pulk', { ala: 'saht', koht: 'kukkumine', p: 'maak', silt: 'Redelitükk' }, [
  'REDEL LÕPPES. ALL HÜÜTI MIND NII ILUSTI, ET MA EI VAADANUD, KUI SÜGAV ON.']);
kiri('sule_sein', 'Neli pilti kivis', { ala: 'sulg', koht: 'eesvolv', p: 'murtudsammas', silt: 'Raiutud pildid' }, [
  'Suur ümmargune nägu kõnnib üle maa. Kivid, jõed ja lapsed tõstavad pea, kui ta neid hüüab.',
  'Nägu lamab maas, suu lahti. Inimesed hoiavad kõrvu kinni.',
  'Seitse inimest hoiavad käes seitset asja.',
  'Nägu magab. Keegi istub väljaspool ust, selg sissepoole.']);
kiri('sule_kiri', 'Kuus nimekivi', { ala: 'sulg', koht: 'kivid', p: 'suletykk', silt: 'Kiri nimekivide ees' }, [
  'Kuus kivi hõõgub. Igaühe sees on joon, nagu oleks nimi seal, aga vaataks eemale. Põrandas on kiri:',
  'ME ANDSIME OMA NIMED, ET TA MAGAKS.',
  'ME EI TEADNUD, KUIDAS TEDA ENNAST HÜÜDA.',
  'KES TEAB, SEE ÄRGU SULGEGU.']);
kiri('tyhi_koht', 'Tühi koht', { ala: 'sulg', koht: 'uks', p: 'tulekauss', silt: 'Seitsmes koht' }, [
  'Seitsmes alus on tühi ja puhas. Tolmus selle ees on kaks saapajälge.',
  'Kannad on seina poole, varbad ukse poole. Keegi seisis siin ja pööras ümber.']);
kiri('proovitud', 'Proovitud nimed', { ala: 'haud', koht: 'ribid', p: 'tykk', silt: 'Sulanud kiri' }, [
  'Raua sisse on sõrmega sulatatud nimed. Iga nime järel on kriips: ei sobinud.',
  'MIHKEL. ANN. KIVI. LEPP. LIISU. PIIMASUU. LOOTUS. KIRVES. REINHOLD.',
  'Reinholdi järel on kaks kriipsu.',
  'Kõige esimese nime koht on siledaks hõõrutud. Selle järel kriipsu ei ole.'], { puudub: 1 });
kiri('nimepuu', 'Nimepuu', { ala: 'haud', koht: 'nimepuu', p: 'nimepuu' }, [
  'Mustast rauast puu. Lehtede asemel on nimesildid ja need kõlisevad, kuigi tuult ei ole. REET. PRIIT. JUHAN. VILLEM. DOROTHEA.',
  'Kõige madalamal oksal on {nimi}. Kiri on veel pehme.',
  'Üks leht on tühi ja soe. Kui sa lähemale astud, pöörab see end sinu poole.']);

/* ================= Asjad, mida saab kasutada (avavad dialoogi) ================= */
asi('manni_taru', { ala: 'talud', koht: 'tee', p: 'taru', silt: 'Männi Kaarli taru', dialoog: 'manni_taru', kui: { yl: 'mesi', etapp: 'taru' } });
asi('leivaastja', { ala: 'talud', koht: 'pulmalaud', p: 'tynn', silt: 'Leivaastja', dialoog: 'leivaastja', kui: { yl: 'leib', etapp: 'astja' } });
asi('piirikivi_kauss', { ala: 'talud', koht: 'kaev', p: 'kivi', silt: 'Piirikivi', dialoog: 'piirikivi_kauss', kui: { yl: 'vaen', etapp: 'lepitus' } });
asi('andrese_rist', { ala: 'katkumagi', koht: 'esimesed', p: 'rist', silt: 'Andrese rist', dialoog: 'andrese_rist', kui: { yl: 'koputaja', etapp: 'kindad' } });
asi('saare_haud', { ala: 'katkumagi', koht: 'esimesed', p: 'rist', silt: 'Viltune rist', dialoog: 'saare_haud', kui: { yl: 'kaksikud', etapp: 'haud' } });
asi('mardivarav', { ala: 'kyla', koht: 'talud', p: 'varav', silt: 'Küla värav', dialoog: 'mardivarav', kui: { yl: 'mardid', etapp: 'varav' } });
asi('oun', { ala: 'kyla', koht: 'aed', p: 'korv', silt: 'Õunakorv', dialoog: 'oun', kui: { yl: 'syda', etapp: 'oun' } });
asi('kyynal', { ala: 'krypt', koht: 'altar', p: 'kyynlajalg', silt: 'Küünal', dialoog: 'kyynal', kui: { yl: 'syda', etapp: 'kyynal' } });
asi('tammesyda', { ala: 'juured', koht: 'kirved', p: 'juuresammas', silt: 'Lõhestatud tüvi', dialoog: 'tammesyda', kui: { yl: 'syda', etapp: 'tamm' } });
asi('kantsli_hoige', { ala: 'krypt', koht: 'kantsel', p: 'kantsel', silt: 'Kantsel', dialoog: 'kantsli_hoige', kui: { yl: 'pruut', etapp: 'kantsel' } });
asi('raba_kella_loo', { ala: 'raba', koht: 'kell', p: 'puunott', silt: 'Löö kella', dialoog: 'raba_kella_loo', kui: { yl: 'kell', etapp: 'loo' } });
asi('karjakivi', { ala: 'mets', koht: 'laager', p: 'kivi', silt: 'Karjuse kivi', dialoog: 'karjakivi', kui: { yl: 'karjus', etapp: 'hyya' } });
asi('vahtmees', { ala: 'park', koht: 'varav', p: 'raudmees', silt: 'Vahtmees', dialoog: 'vahtmees', kordub: 1, kui: { ei: ['vaht_vaba'] } });
asi('koidukella_loo', { ala: 'krypt', koht: 'kell', p: 'puunott', silt: 'Löö hommikukella', dialoog: 'koidukella_loo', kui: { yl: 'vaht', etapp: 'kell' } });
asi('vahi_ryy', { ala: 'park', koht: 'varav', p: 'raudmees', silt: 'Tühi rüü', dialoog: 'vahi_ryy', kui: { yl: 'vaht', etapp: 'ryy' } });
asi('valge_raud', { ala: 'rauakoda', koht: 'ahjud', p: 'valuvorm', silt: 'Valge raud', dialoog: 'valge_raud', kui: { yl: 'alasi', etapp: 'raud' } });
asi('unne_kuju', { ala: 'sulg', koht: 'kujud', p: 'seitsekuju', silt: 'Kõige väiksem kuju', dialoog: 'unne_kuju', kui: { yl: 'volg', etapp: 'alla' } });
asi('vana_paike', { ala: 'haud', koht: 'syda', p: 'tykk', silt: 'Vana Päike', dialoog: 'paike_lopp', kordub: 1, kui: { yl: 'paike', etapp: 'otsus' } });

/* ================= Kus tegelased seisavad ================= */
P.push(
  { ala: 'kyla', npc: 'jupp', koht: 'kaev', kui: { ei: ['lopp_ytle'] } },
  { ala: 'kyla', npc: 'miina', koht: 'kaev', kui: { ei: ['lopp_ytle'] } },
  { ala: 'kyla', npc: 'tonis', koht: 'saun', kui: { on: ['peatykk1_labi'], ei: ['lopp_ytle'] } },
  { ala: 'sulg', npc: 'jaen', koht: 'uks', nihe: [4.2, .8], kui: { on: ['jaen_laks'], ei: ['lopp'] } }
);

/* ############################## 2. KOODEKS ############################## */
const T = [1, 25, 75], T2 = [1, 12, 40], B = [0, 1, 1];
const O = {};
const o = (id, nimi, tapmisi, a, b, c) => { O[id] = { nimi, tekst: [a, b, c], tapmisi }; };

/* ================= Koolnud ================= */
o('kodukaija', 'Kodukäija', T,
  'Kodukäija tuleb siis, kui surnule on midagi võlgu jäädud: lina, laud või hea sõna. Ta käib õhtuti ukse taga ega ütle, mida tahab.',
  'Siin on neid palju, sest keegi ei saatnud neid nimepidi ära. Enamik läheb ikka veel oma talu poole ja ehmub, kui sind seal näeb.',
  'Aeglane, aga harva üksi. Kui tapad ta tule või täppislöögiga, ei tõuse ta uuesti. Külma ja mürki ta peaaegu ei märka.');
o('kondine', 'Kondine', T,
  'Luud ei puhka, kui töö on pooleli. Nii öeldi heinalistele, kes hangu püsti jätsid.',
  'Need on näljaaja surnud. Nad maeti madalale, sest kaevajatel ei olnud jõudu, ja nad tulid kergesti välja.',
  'Hang ulatub kaugele otse ette. Astu kõrvale ja mine ligi. Mürk luudele ei hakka.');
o('leinaja', 'Leinaja', T,
  'Itkunaine kutsuti majja enne kirstu. Kui ei itketud, ei saanud hing aru, et ta on surnud.',
  'Katku suvel kutsuti neid igasse tallu korraga. Itk jäi pooleli ja nad alustavad ikka jälle algusest.',
  'Tema hääl tõstab koolnud üles. Tapa ta esimesena või katkesta laul raske löögiga. Hingekahju mõjub talle vähe, tuli hästi.');
o('uppunu', 'Uppunu', T,
  'Uppunut otsiti leivaga: pandi päts vette, ja kus see seisma jäi, seal ta oli. Kui ei otsitud, tuli ta ise.',
  'Uppunud küla rahvas magas, kui vesi tuli. Mõni arvab siiani, et see on unenägu, ja püüab kellestki kinni võtta, et üles ärgata.',
  'Kui ta kinni haarab, põikle: siis laseb ta lahti. Pikne läheb märjast läbi, külma ta ei karda.');
o('laskur', 'Koolnud musketär', T,
  'Sõduri kohta öeldi, et ta ei sure enne, kui käsk tuleb. Need siin ootavad käsku.',
  'Nad jäid maha, kui laevad ära läksid. Püssirohi on kuiv, sest nad on seda kümme aastat kuuehõlma all hoidnud.',
  'Kui sihtimisjoon paigale jääb, astu kõrvale. Laadimise ajal on ta abitu.');
o('kubjas', 'Kubjas', T2,
  'Kupja piitsal oli nimi, sulasel ei olnud. Nii räägiti ja keegi ei naernud.',
  'Tuhk näos on Rauakojast. Ta ei saanud aru, et on surnud, sest töö läks edasi.',
  'Ta ajab teisi takka: nad löövad ja liiguvad kiiremini. Ise hoiab ta teiste taha. Murra neist läbi või lase neist üle.');

/* ================= Loomad ================= */
o('rott', 'Katkurott', T,
  'Kui rotid majast lahkusid, mindi kähku nende järel. Kui nad tagasi tulid, siis enam ei jõutud.',
  'Nad on ära söönud kõik, mis katkust laudadele jäi. Nüüd on nad suured nagu koerad ja söövad ikka laualt.',
  'Üks hammustus ei ole midagi, kümme on katk. Ära lase end ümber piirata. Tuli ajab parve laiali.');
o('kaaren', 'Raisakaaren', T,
  'Kaaren teab kolm päeva ette, kuhu ta läheb. Seepärast ei öeldud valjusti, kelle katusel ta istub.',
  'Katku suvel ei pidanud ta kuhugi lendama.',
  'Ta tiirleb ja sööstab. Hoia löök valmis selleks hetkeks, kui ta alla tuleb.');
o('marukoer', 'Marukoer', T,
  'Koerale öeldi ukse pealt: oota. See on koera jaoks kõige pikem sõna.',
  'Nad ootasid nii kaua, kuni ootamine läks vahule. Mõnel on kaelas kett ja keti otsas tükk seina.',
  'Kari piirab sisse ja ründab selja tagant. Hoia selg vastu seina ja löö esimest.');
o('rastik', 'Rästik', T,
  'Kui nägid kevadel esimest rästikut enne, kui tema sind, tuli hea aasta. Kui tema nägi enne, siis tuli ka aasta.',
  'Nad ei ole kurjad, nad on ärevil. Kui kuningal ei ole krooni, ei tea uss, keda kuulata.',
  'Varjub rohus ja sülitab mürki. Astu lombist välja. Kõige rohkem kardab ta külma, mürk ei tee talle midagi.');
o('libahunt', 'Libahunt', T,
  'Libahundiks sai see, kes puges kolm korda kaardus kase ladva alt läbi. Või see, kellest nii räägiti.',
  'Särgiräbalad ta seljas on päris. Keegi õmbles need ja pesi puhtaks.',
  'Ta hüppab sinna, kuhu sa lähed, mitte sinna, kus sa oled. Kui ta ulub, löö kohe: muidu ravib ta end iga hammustusega.');
o('mesikapp', 'Mesikäpp', T2,
  'Metsas ei öelda karule karu. Öeldakse ott või mesikäpp ja võetakse müts maha.',
  'Sügis kestab liiga kaua. Ta sõi end täis, ootas lund ja ootab siiani. Magamata karu ei mõista nalja.',
  'Kuhu sööst või püstilöök tuleb, on maas näha. Põikle ja löö külje pealt. Külm mõjub talle vähe.');

/* ================= Olendid ================= */
o('nakk', 'Näkk', T2,
  'Näkk vahetab laulu nime vastu. Seepärast ei öelda vee ääres kunagi oma nime.',
  'Nende laulud lühenevad, sest sõnu on vähemaks jäänud. Üht õhtulaulu alustavad nad iga päev ja ükski ei jõua teise reani.',
  'Kannel tõmbab sind ligi. Mine millegi taha või jookse ise vastu ja löö. Pikne teeb talle kõige rohkem viga.');
o('virvatuli', 'Virvatuli', T,
  'Öeldi, et tuluke põleb seal, kus raha end kuivatab. Öeldi ka, et see on laps, kes läks tuld tooma. Mõlemat öeldi vaikselt.',
  'Ta ei taha sind eksitada. Ta tahab, et keegi temaga kaasa tuleks.',
  'Kustudes ta plahvatab. Lase kaugelt või astu kohe eemale. Tuli talle ei mõju, külm mõjub hästi.');
o('mudakoll', 'Mudakoll', T2,
  'Lastele räägiti rabakollist, et nad laudteelt maha ei läheks. Siis jäid ka suured laudteele.',
  'Raba andis vanasti kõik tagasi. Nüüd tuleb ta ise järele: turvas, juured ja kõik, mis sinna jäi.',
  'Kui maas on ring, mine tema selja taha. Külm teeb ta rabedaks. Mürki ja tuld ta eriti ei karda.');
o('luupainaja', 'Luupainaja', T,
  'Luupainaja tuleb lukuaugust ja istub magaja rinnale. Uksele tõmmati viisnurk ühe joonega, kätt tõstmata.',
  'Nüüd ei maga saarel keegi sügavalt ja luupainajal on külm.',
  'Ta kaob ja ilmub selja taha. Kui ta kaob, põikle ja pööra ringi. Tuli hoiab ta eemal.');
o('kannukoll', 'Kännukoll', T,
  'Enne raiumist koputati puule kolm korda, et see, kes seal elab, jõuaks välja kolida.',
  'Mõisa mehed ei koputanud. Kes sisse jäi, see elab nüüd kännus.',
  'Juured hoiavad kinni, okkad tulevad kaugelt. Tuli sööb teda kõige kiiremini.');
o('tuulispask', 'Tuulispask', T2,
  'Keerise sees käib nõid. Kui sinna visata nuga ja pärast on teral verd, siis tasub vaadata, kes külas lonkab.',
  'Need nõiad ei lähe kuhugi. Nad käivad ringi, sest koht, kuhu tagasi minna, on meelest läinud.',
  'Keeris lükkab sind ja põrgatab lasud tagasi. Oota, kuni see vaibub. Pikset ära tema peale raiska.');
o('koerakoon', 'Koerakoonlane', T,
  'Koerakoonlased käisid sõja järel ja otsisid inimesi lõhna järgi. Peitu poeti heintesse, aga kõht koriseb ka heintes.',
  'Nad kannavad kolme riigi mundreid ega mäleta, kelle poolel nad on. Nina mäletab.',
  'Kui ta tõstab mõõga kaitseks, ära löö eest. Mine kõrvale, oota või murra kaitse raske löögiga. Peidus olijat ta haistab.');
o('peegelneid', 'Peegelneid', T2,
  'Kui majas suri inimene, kaeti peeglid kinni. Muidu jäi hing sinna sisse vaatama.',
  'Mõisas peegleid ei kaetud. Parun tahtis, et teda oleks rohkem.',
  'Päris neiul on vari sees, koopia puruneb ühest löögist. Kui neiu seisab liikumatult, põrkavad lasud tagasi. Raud teeb talle viga.');

/* ================= Raudsed ja nimetud ================= */
o('raudkratt', 'Raudkratt', T2,
  'Kratt tehti vanast kraamist neljapäeva öösel ristteel ja talle anti kolm tilka verd. Siis tegi ta tööd, kuni tööd jätkus.',
  'Rauakojas jäeti kolm tilka vahele. Võeti terve mees.',
  'Kaitse on tugev. Pärast aurupahvakut jahtub ta kaks sekundit: siis on ta pehme. Pikne läheb rauast läbi.');
o('soekoll', 'Söekoll', T,
  'Tulele ei öeldud halba sõna ja sütele ei sülitatud. Muidu ronis tuli öösel ise koldest välja vaatama.',
  'Rauakoja ahjudele öeldi kolm aastat ainult ühte sõna: rohkem.',
  'Ta jätab enda järele tule. Külm teeb ta hapraks ja kustutab jälje.');
o('rauauss', 'Rauauss', T2,
  'Vanad ütlesid, et maa sees käib uss ja tema käikudest tulevad allikad.',
  'Kaevurid kuulsid teda ja parun laskis ta rauast järele teha. Nüüd on neid maa sees mitu ja keegi ei tea, milline on esimene.',
  'Maa väriseb seal, kust ta tõuseb. Astu ringist välja ja löö, kuni ta on üleval.');
o('kild', 'Päikesekild', T,
  'Kui päike kukkus, jäi igale poole kilde. Neid ei tohtinud korjata, sest mõni vaatas vastu.',
  'See on tükk temast. Ta vaatab sulle otsa ega tunne sind ära. Siis vaatab ta kuumemalt.',
  'Kiir käib sirgelt ja aeglaselt. Liigu kiirega risti. Külm teeb talle kõige rohkem viga.');
o('nimetu', 'Nimetu', T,
  'Nimetute kohta vanu jutte ei ole. See on uus asi. Keegi ei ole neist veel laulu teinud.',
  'Ta ei ole surnud. Tema nime prooviti, see ei sobinud ja keegi ei pannud seda tagasi. Ta tuleb sulle ligi, sest sul on see, mis temal oli.',
  'Puudutus võtab su ajutise jõu või väe. Ära lase end ümber piirata ja löö nad maha, enne kui oma parima jõu käiku lased.');
o('sulevaht', 'Pitserivaht', T2,
  'Seitsme valvurid olid kivist, et nad ei väsiks. Nägu neile ei raiutud, et nad kellegi pärast kahtlema ei hakkaks.',
  'Neile öeldi: ärge laske kedagi sisse. Ei öeldud, millal lõpetada.',
  'Kilp peab eest kõik kinni, aga ta pöörab aeglaselt. Mine selja taha või uimasta ta.');

/* ================= Bossid ================= */
o('labidamees', 'Labidamees', B,
  'Mäel kaevatakse öösiti. Inimesed räägivad, et hauakaevaja ei ole surnud, ta lihtsalt ei ole veel valmis saanud.',
  'Peeter mattis ühe suvega kolmsada kaksteist inimest. Viimane oli tema kuueaastane tütar. Isa ütles õpetajale lapse nime ja sellega see kadus, mõlemal korraga.',
  'Lahtised hauad löö kinni, muidu tuleb neist ikka uusi kodukäijaid. Lubjaringi ajal on ohutu ainult tema kõrval. Õige nimi sulgeb kõik hauad korraga.');
o('ussikuningas', 'Ussikuningas', B,
  'Ussikuningal on kuldne kroon ja piima juues paneb ta selle kausi kõrvale. Kes krooni saab, see saab targaks. Mis siis uss saab, seda ei räägita.',
  'Seitsmeaastane Karja Mai viis talle igal õhtul piima ja pani talle nime. Kuuskümmend viis aastat hiljem kasutas Mai tütrepoeg sedasama lugu, et kroon ära võtta.',
  'Mürgiringis on alati üks vahe. Pärast kolmandat sukeldumist lamab ta hetke: siis löö. Õige nimi kustutab mürgi ja saadab noored ussid minema.');
o('suurtamm', 'Suur Tamm', B,
  'Hiies ei murtud oksi ega räägitud valjusti. Kes tahtis midagi paluda, sidus lindi ja läks vaikselt koju.',
  'Hiiehoidja tuhk kaevati tema oma puu alla, sest kohus arvas, et see on karistus. Puu tegi sellest südame.',
  'Vaigusüdamed ravivad ja kaitsevad teda: lõhu need kõigepealt. Leekide vahel on tühi koht, käi sellega koos ringi. Õige nimi lõhub kõik vaigusüdamed korraga.');
o('tuhaparun', 'Tuhaparun', B,
  'Räägitakse, et parun suri jaanipäeval. Räägitakse ka, et sellest ajast on mõisa akendes rohkem tuld kui enne.',
  'Reinhold von Aschenfeldt avas haua, võttis sealt raua ja valas iseenda selle sisse. Raud mäletas kõike. Tema ise enam mitte.',
  'Kolm nimetahvlit hoiavad teda koos: purusta need. Nime ära hüüa. Kui ta hoiab mõõka püsti ja ootab, siis oota sina ka.');
o('vanapaike', 'Vana Päike', B,
  'Vanasti käis päike madalalt ja hüüdis kõike nimepidi. Siis ta väsis ja kukkus meie saarele. Uus päike on kullast ja vait.',
  'Ta ei surnud. Ta unustas oma nime ja otsib seda, proovides teiste omi nagu võtmeid lukus. Ta ei ole kuri. Ta on üksi.',
  'Koorik on kõva: löö siis, kui praod on pärast suurt rünnakut lahti. Kui ta hüüab nimetuid, ära lase neid temani. Seitsme nimed vaigistavad teda, igaüks ühe korra.');
o('vari', 'Sinu vari', B,
  'Kaevu vaadates tuleb varjud vee peal üle lugeda. Kui neid on üks rohkem kui inimesi, siis minnakse koju ega räägita sellest.',
  'See on see sina, kes tol ööl koju jäi. Ta kuulis samuti kolme hüüdmist ja keeras teise külje. Kõik, mis sina oled teinud, on tema jaoks uni.',
  'Ta põikleb, joob ja lööb nagu sina. Katkesta joomine raske löögiga. Hüüa teda nimega, mida tead kõige paremini.');

/* ================= Paigad ================= */
const paigad = {
  kyla: { nimi: 'Koidu küla', tekst: 'Saare viimane elav küla: paarkümmend inimest, saun, sepikoda, kiik ja kaev. Kui õhtul tuli üles tehakse, vaatab igaüks kõigepealt, kas naabri korsten ka suitseb.' },
  rand: { nimi: 'Hülgerand', tekst: 'Kes saarelt ära sõidab, jõuab siia tagasi. Hülged said sellest aru esimesena ja läksid enne.' },
  talud: { nimi: 'Tühjad talud', tekst: 'Kaheksateist talu, seitseteist neist on tühjad. Uksed on lahti, sest viimane väljamineja ei teadnud, et ta on viimane.' },
  katkumagi: { nimi: 'Katkumägi', tekst: 'Enne oli see küngas. Suvel 1710 toodi siia kolmsada kaksteist inimest ja künkast sai mägi. Esimestel ristidel on nimed, viimastel ei ole midagi.' },
  krypt: { nimi: 'Püha Mardi kirik', tekst: 'Esiseinas on seitse tühja nišši ja keegi ei ole kunagi öelnud, kelle jaoks. Katku ajal pandi haiged siia ja uks väljastpoolt kinni.' },
  krypt2: { nimi: 'Püha Mardi krüpt', tekst: 'Kiriku all on kolme sajandi luud. Hauakaevaja on teinud siia ka värske rea. Mulla tõi ta ülevalt, labidatäie kaupa, sest kivi sisse ta kedagi ei mata.' },
  raba: { nimi: 'Udusoo', tekst: 'Siin oli järv enne, kui siin oli raba, ja laht enne, kui siin oli järv. Raba mäletab vett. Kes laudteelt maha astub, seda peab ta kalaks.' },
  uppunud: { nimi: 'Uppunud küla', tekst: 'Üheksateist maja ja üks kellatorn. 14. oktoobri õhtul 1708 suleti jõgi, sest mõisa vasar vajas vett. Kell ei äratanud kedagi, sest keegi ei mäletanud enam kella nime.' },
  ussipesa: { nimi: 'Ussikuninga pesa', tekst: 'Raba all on koobas, kus on ka talvel soe. Vanasti toodi siia ande. Kõige väiksem neist oli kausitäis piima ja seda hoiti kõige kauem.' },
  mets: { nimi: 'Varesemets', tekst: 'Vanasti käidi siin pähklil. Nüüd käiakse ainult siis, kui on vaja teisele poole jõuda. Kes puid loeb, see saab iga kord eri arvu.' },
  hiis: { nimi: 'Vaikne hiis', tekst: 'Seitse kivi, üks tamm ja palju linte. Linnud istuvad okstel, nokad lahti. Nad jäid vait samal kevadel, kui parun kaevama hakkas.' },
  juured: { nimi: 'Tamme juured', tekst: 'Puu all on saal, mille seinad on juurtest. Kirved, millega teda raiuti, on tüvest läbi kasvanud ja ripuvad siin, varred allapoole.' },
  park: { nimi: 'Mõisapark', tekst: 'Kujudel raiuti näod maha, et külaline jätaks meelde ainult ühe. Aednikku ei ole, aga hekid on pügatud.' },
  mois: { nimi: 'Tuhamõis', tekst: 'Kakskümmend kaks tuba ja igaühes sama nimi. Teenijad läksid ära üksteise järel. Viimane neist ei teadnud minnes, kelle nime peale ta kuulama peab.' },
  rauakoda: { nimi: 'Rauakoda', tekst: 'Siin valati taevarauda sõja jaoks. Kui sõda läks mujale, valati edasi, sest ahjud olid juba kuumad.' },
  kaevandus: { nimi: 'Kaevandus', tekst: 'Kaevurid rääkisid, et all hüütakse neid ilusamini kui kodus. Kes nii rääkis, see läks järgmisel päeval uuesti alla.' },
  sulg: { nimi: 'Seitsme pitser', tekst: 'Kuus inimest läks siia sisse ja pani ukse seestpoolt kinni. Seitsmes pidi kohe järele tulema.' },
  haud: { nimi: 'Päikesehaud', tekst: 'Kõik siin on temast. Põrand on tema külg, postid on ribid ja tuul on hingamine. Räägi vaikselt.' },
  kaev: { nimi: 'Põhjatu kaev', tekst: 'Koidu kaev, altpoolt vaadates. Siia vajub kõik, mille inimesed unustavad: teed, laulud, näod ja iga jutluse teine pool.' },
  laev: { nimi: 'Hukkunud laev', tekst: 'Lootus viis kuuskümmend inimest katku eest minema ja tuli kolme nädala pärast ise tagasi. Köied olid terved ja laud kaetud.' },
  kelder: { nimi: 'Talukelder', tekst: 'Viis inimest peitis end siia ja naelutas luugi seestpoolt kinni. Kuues jäi üles, sest ta köhis.' },
  roosaar: { nimi: 'Pilliroosaar', tekst: 'Siia maeti need, keda kiriku juurde ei lubatud: võõrad, uppunud ja üks köster. Näkk laulab neile, sest kirik ei laulnud.' },
  veski: { nimi: 'Vesiveski', tekst: 'Veski seisis kõige kõrgemal ja jäi kuivaks. Mölder kuulis öösel vett, keeras teise külje ja mõtles, et küll ta hommikul räägib.' },
  hundikoobas: { nimi: 'Hundikoobas', tekst: 'Kivi peal on kakskümmend üks puhast särki. Naine tõi igal laupäeval uue. Kahekümne teist ei ole, sest siis oli külas juba katk.' },
  kabel: { nimi: 'Kabel', tekst: 'Ehitatud hiie kividest, et kabelit oleks rohkem ja hiit vähem. Kongis hoiti 1652. aastal kolm ööd ühte naist.' },
  viinakook: { nimi: 'Viinaköök', tekst: 'Nälja-aastal läks siia nelisada vakka vilja. Küla reheseinal on samast aastast number kaks.' },
  saht: { nimi: 'Varisenud šaht', tekst: 'Siit tuli esimene taevaraud ja siit hüüti esimest korda. Redel saeti ülaltpoolt läbi, et keegi enam alla ei läheks. Mindi ikka.' }
};

/* ================= Sündmused, aja järgi ================= */
const sundmused = {
  kukkumine: { nimi: 'Päike kukub', aeg: 'Enne kõike muud', alates: 0, tekst: 'Vana Päike kõndis igal hommikul üle maa ja hüüdis kõike nimepidi: kivi kiviks, jõge jõeks, last lapseks. Keda hüüti, see elas. Siis ta väsis ja kukkus meie saarele. Sepad tagusid uue päikese kullast. See on ilus ja soe, aga tumm.' },
  seitse: { nimi: 'Seitse sulevad haua', aeg: 'Enne kirikut', alates: 3, tekst: 'Vana Päike ärkas ja hakkas nimesid enda juurde tõmbama. Seitse inimest tagusid oma nimed seitsmesse asja, et tal oleks, mida käes hoida, kuni ta magama jääb. Kuus läksid alla. Seitsmes ei tulnud.' },
  kirik: { nimi: 'Seitse tühja nišši', aeg: 'Kui kirikut ehitati', alates: 1, tekst: 'Meister küsis, kelle kujud niššidesse tulevad. Külavanem vastas, et seda ei tea keegi, aga neid olgu seitse.' },
  lehm: { nimi: 'Lehm Punik on kaks päeva kadunud', aeg: '1646', alates: 0, kui: { on: ['vaen_labi'] }, tekst: 'Karja Mai, seitse aastat vana, viis ussile piima ja võttis kord lehma ka kaasa, et uss näeks, kust piim tuleb. Kriimustatud jalaga istus ta tagasiteel Hundi trepile puhkama. Sellest tuli kuuskümmend viis aastat vaidlust.' },
  knorr: { nimi: 'Õpetaja Knorr kirjutab ja kraabib', aeg: '1640ndad', alates: 2, tekst: 'Üks sepp kuulis rauast seitse nime ja ütles need õpetajale. Õpetaja kirjutas need kirikuraamatusse. Samal ööl liigutas keegi maa all. Hommikul kraapis õpetaja kõik seitse maha.' },
  kohus: { nimi: 'Hiiehoidja kohus', aeg: 'August 1652', alates: 3, tekst: 'Kaebekirjal oli kolm risti, ühe käega tõmmatud. Tunnistaja oli kaksteist aastat vana ja rääkis õigust. Otsust see ei muutnud.' },
  torm: { nimi: 'Mere talu torm', aeg: '1689', alates: 0, tekst: 'Isa ja kaks poega läksid ühe paadiga. Luige laulja laulis kaldal, et nad häält mööda koju leiaksid. Hommikuks oli tal hääl ära ja meri vait.' },
  nalg: { nimi: 'Suur nälg', aeg: '1695–1697', alates: 0, tekst: 'Vihm tuli jaanipäeval ja läks ära mihklipäeval. Teisel aastal peksti õlgi. Kolmandal aastal ei kirjutatud reheseinale enam numbreid, ainult: elame.' },
  nekrutid: { nimi: 'Nekrutivanker', aeg: 'Sügis 1700', alates: 0, tekst: 'Igast talust võeti üks mees, Tammikult kolm. Loosi tõmmati kübarast. Räägiti, et viimane lipik on tühi. Viimasele mehele lipikut ei jätkunud ja ta võeti ka.' },
  haud_lahti: { nimi: 'Parun avab haua', aeg: 'Kevad 1708', alates: 4, tekst: 'Parun teadis kohta vanast kroonikast. Ta võttis haualt kuus asja ja jagas need laiali: mütsi jahimehele, rüü väravavahile, sõrmuse viskas ta aknast välja. Raud hakkas ise ülespoole tulema.' },
  sona: { nimi: 'Üks sõna kaob', aeg: 'Kevad 1708', alates: 2, tekst: 'Samal kevadel hakkasid inimesed õhtuti ukse ees vait jääma. Nad olid harjunud midagi ütlema, kui päike läinud oli. Nüüd seisid nad natuke aega, suu lahti, ja läksid siis tuppa.' },
  pais: { nimi: 'Jõgi suletakse', aeg: '14. oktoober 1708', alates: 2, tekst: 'Mölder pani lüüsi kinni ja läks koju. Kellamees tõmbas nööri, kuni vesi ulatus rinnani. Kell liikus, aga häält ei teinud. Üheksateist maja läks vee alla enne keskööd.' },
  mardipaev: { nimi: 'Viimased mardid', aeg: 'November 1709', alates: 1, tekst: 'Üksteist marti käis läbi kõik kaheksateist talu. Nurme Märt unustas laulusõnad ja luges need maski seest. Ell ütleb, et nii ei ole pärast seda enam naerdud.' },
  laev: { nimi: 'Laev Lootus', aeg: 'Suvi 1710', alates: 0, tekst: 'Laev tuli jaanipäeval, kuus haiget tekil. Nädala pärast läks see minema, kuuskümmend põgenikku peal. Juuli lõpus oli see jälle rannas. Tekil seisti, aga keegi ei viibanud.' },
  katk: { nimi: 'Katk', aeg: 'Suvi ja sügis 1710', alates: 0, tekst: 'See oli päris haigus, mitte nõidus. Ühe suvega maeti kolmsada kaksteist inimest. Neist kahekümne kolme kohta ei teadnud enam keegi, kes nad on.' },
  uks: { nimi: 'Kirikuuks', aeg: 'Juuli 1710', alates: 1, tekst: 'Haiged pandi kirikusse ja uks väljastpoolt kinni. Kangi hoidis Koidu vanaperemees. Kolm ööd ei lasknud ta end välja vahetada. Neljandal hommikul läks ta koju ega rääkinud enam kellegagi.' },
  andres: { nimi: 'Viimane matus', aeg: '3. märts 1711', alates: 1, tekst: 'Viiu kaevas haua ise ja ütles mehe nime valjusti välja. Lund sadas. See oli viimane kord, kui saarel kedagi nimepidi maeti.' },
  kroon: { nimi: 'Kroon varastatakse', aeg: 'Jaanipäev 1711', alates: 2, tekst: 'Tõnis viis rappa vanaema kausi. Uss pani krooni kõrvale, nagu vanaema oli rääkinud. Lugu oli täpne. Sellepärast oligi ussi kerge petta.' },
  valu: { nimi: 'Parun valab end rauda', aeg: 'Sügis 1711', alates: 4, tekst: 'Vormi number oli kolmkümmend kaks. Parun seisis selles ise ja käskis valada. Viimaseks sõnaks jättis ta oma nime, aga raud jõudis enne.' },
  hingedeaeg: { nimi: 'Hingedeaeg jääb seisma', aeg: 'November 1711', alates: 0, tekst: 'Surnud tulid koju nagu igal sügisel. Neid ei hüütud lauda ega saadetud tagasi, sest keegi ei teadnud nende nimesid. Kuldne päike ei ole sellest ajast üle mere tõusnud.' }
};

/* ================= Inimesed. Iga lõik avaneb oma peatükiga ================= */
const inimesed = {
  ell: { nimi: 'Mäletaja Ell', lood: [
    { alates: 0, tekst: 'Seitsekümmend üks aastat vana. Koob iga surnu nime kindakirjaks. Ütleb, et kivi ei saa taskusse panna.' },
    { alates: 3, tekst: 'Kaheteistkümneaastaselt tunnistas ta kohtus hiiehoidja vastu. Ta rääkis õigust. Lint hiiepuul on tema seotud, lipsuga, sest sõlme ta siis veel ei osanud.' }] },
  laas: { nimi: 'Pime sepp Laas', lood: [
    { alates: 0, tekst: 'Vaatas kord valgesse taevarauda. Sellest ajast kuuleb ta rauast, kelle käes see on olnud. Viimasest asjast, mida ta nägi, ta ei räägi.' },
    { alates: 4, tekst: 'Ta tegi parunile esimesed vormid. Raud ütles tema surnud naise häälega: „Laas, söök jahtub.“ Ta vaatas, kust see tuleb.' }] },
  rein: { nimi: 'Hiiu Rein', lood: [
    { alates: 0, tekst: 'Salakaubitseja, kes jäi saarele lõksu. Teeb nalja iseäranis siis, kui on vaikne.' },
    { alates: 0, kui: { on: ['nali_labi'] }, tekst: 'Priit läks vraki trümmi ja Rein rääkis tekilt nalja. Priit hüüdis lõppu vastu, laev nihkus, ja lõpp jäi kuulmata. Aasta aega teadis Rein ainult poolt nalja.' }] },
  holst: { nimi: 'Õpetaja Holst', lood: [
    { alates: 0, tekst: 'Kirikuõpetaja, kes ei lähe kirikusse. Kui küsida, miks, siis on tal valida paljude põhjuste vahel.' },
    { alates: 1, tekst: 'Ta mattis nimepidi kakssada kaheksakümmend üheksa inimest, nende hulgas oma naise. Kolmesaja kaheteistkümnenda juures kadus nimi sule alt ära. Rohkem ta ei kirjutanud.' },
    { alates: 4, tekst: 'Parunile andis ta vana kroonika, kus oli kirjas haua koht. Vastu sai kirik uue katuse. See peab vett väga hästi.' }] },
  viiu: { nimi: 'Ravitseja Viiu', lood: [
    { alates: 0, tekst: 'Lesk, kakskümmend üheksa. Mattis oma mehe ise ja nimepidi, viimasena kogu saarel.' },
    { alates: 0, kui: { on: ['koputaja_labi'] }, tekst: 'Kaheksa kuud ütles ta mehele igal õhtul head ööd ja mees tuli iga õhtu ukse taha. Ta lõpetas. Ta ei ole kellelegi öelnud, et see oli raskem kui matus.' }] },
  tonis: { nimi: 'Tõnis', lood: [
    { alates: 1, tekst: 'Mõisast põgenenud sulane. Rästik hammustas teda kätte, millega ta krooni võttis.' },
    { alates: 4, kui: { on: ['vend_labi'] }, tekst: 'Leiva, mille eest vend Rauakotta pandi, võttis tema. Krooniga tahtis ta venna tagasi osta. Nüüd sööb ta iga suutäie lõpuni.' }] },
  miina: { nimi: 'Miina', lood: [
    { alates: 0, tekst: 'Kaheksane. Katkust saadik ei räägi. Joonistab söe ja pihlakamarjaga mere kohale punast joont ja ootab, et keegi midagi ütleks.' },
    { alates: 0, kui: { on: ['sona_labi'] }, tekst: 'Sõrmuse leidis ta mõisa akna alt rohust, kui emaga marju viis. Ema käskis alles hoida. Keegi otsib seda ükskord, ütles ema.' },
    { alates: 3, tekst: 'Viiu ja Andres leidsid ta talust, mille nime keegi ei teadnud. Ta istus ema kõrval kolmandat päeva ja oli hüüdmisest kähe.' }] },
  jupp: { nimi: 'Jupp', lood: [
    { alates: 0, tekst: 'Vana kratt: luud, pada, vankriratas. Peremees Nurme Villem käskis tal kaevu juures oodata ja läks ämbrit tooma.' },
    { alates: 0, kui: { on: ['syda_labi'] }, tekst: 'Villem leiti tee äärest, ämber käes, näoga küla poole. Ämber on nüüd Jupi paja sees ja kolksub, kui Jupp käib.' }] },
  jaen: { nimi: 'Paadimees Jaen', lood: [
    { alates: 0, tekst: 'Toob inimesi saarele ega lähe kunagi kaldast kaugemale. Kui vana Siimu isa oli poisike, oli Jaen juba samasugune.' },
    { alates: 4, kui: { on: ['jaen_laks'] }, tekst: 'Tema on seitsmes. Ta andis nime, aga ei läinud alla. Hiljem raius ta hiide seitse kivi ja peitis nendesse selle, millest ta liiga hilja aru sai.' }] },
  labidamees: { nimi: 'Hauakaevaja Peeter', lood: [{ alates: 1, tekst: 'Küsis iga surnu juures, kui pikk, ja tegi haua natuke pikema, et oleks mugavam. Omaenda nime peale ta ei kuula. Ta küsib tütre oma.' }] },
  liisu: { nimi: 'Liisu', lood: [{ alates: 1, kui: { nimi: 'Liisu' }, tekst: 'Kuueaastane. Kellamehe jutu järgi oli ta nii kerge, et kellanöör tõstis ta põrandalt üles. Oma nime kraapis ta kella serva, sest see oli esimene sõna, mida ta kirjutada oskas.' }] },
  mai: { nimi: 'Karja Mai', lood: [{ alates: 2, tekst: 'Viis lapsena ussile piima ja rääkis sellest vanaemana. Ta suri enne katku. Tõnis ütleb, et see on ainus asi, mille pärast tal kergem on.' }] },
  maret: { nimi: 'Pihlaka Maret', lood: [{ alates: 3, kui: { nimi: 'Maret' }, tekst: 'Hiiehoidja. Istutas puid, kastis neid ja vahel rääkis nendega, sest nad ei seganud vahele. Kohtupaberis on temast üks täht, seegi maha tõmmatud.' }] },
  reinhold: { nimi: 'Reinhold von Aschenfeldt', lood: [{ alates: 4, tekst: 'Kartis unustust rohkem kui surma. Laskis oma nime kirjutada igale poole ja unustas ise ära kõik teised: isa, naise, koera. Viimaks ka enda.' }] },
  charlotte: { nimi: 'Proua Charlotte', lood: [{ alates: 4, tekst: 'Sõitis mõisast ära 1709. aasta sügisel, kuni ta oma nime veel mäletas. Tõld läks pargis ümber. Edasi läks ta jala ja jälgi on näha kuni metsani.' }] },
  klaus: { nimi: 'Laevakokk Klaus', lood: [{ alates: 0, kui: { on: ['arst_labi'] }, tekst: 'Pani surnud doktori maski ette, sest keegi pidi. Ravida ta ei osanud. Haiged küsisid teda ikka tagasi.' }] },
  priit: { nimi: 'Priit', lood: [{ alates: 0, kui: { on: ['nali_labi'] }, tekst: 'Reinu sõber ja poole äri omanik. Istus uppuva laeva trümmis, viinatünn kõrval, ja kirjutas kaanele nalja lõpu üles, et sõber seda ära ei unustaks.' }] },
  villem: { nimi: 'Nurme Villem', lood: [{ alates: 0, kui: { on: ['syda_labi'] }, tekst: 'Saare rikkaima talu peremees. Läks katku ajal külla vett tooma, unustas ämbri koju ja läks tagasi. Kratile ütles ta, et tuleb kohe. Ta oli sõnapidaja mees.' }] },
  kaimart: { nimi: 'Koidu Mart ja Allika Kai', lood: [{ alates: 1, kui: { on: ['pruut_labi'] }, tekst: 'Kaks korda maha hõigatud. Kolmandaks pühapäevaks oli Mart haigena kirikus ja Kai ukse taga. Laulatatud: täna. Nii seisab kirikuraamatus.' }] }
};

L.koodeks = { peatykid: L.peatykid || [], olendid: O, paigad, sundmused, inimesed };
/* Kui see fail laeti enne faili lugu.js, võetakse peatükid hiljem sealt */
if (!L.peatykid) Object.defineProperty(L.koodeks, 'peatykid', { get: () => L.peatykid || [], enumerable: true });
/* Mitu jagu olendi kirjest on lahti: K.edu.tapetud ja K.edu.bossid järgi */
L.avatudJaod = (K, id) => { const q = O[id], e = (K && K.edu) || {}; if (!q) return 0; const n = Math.max((e.tapetud && e.tapetud[id]) || 0, Number((e.bossid && e.bossid[id]) || 0)); return q.tapmisi.filter(t => n >= t).length; };
/* Kas sündmus või lõik inimese loost on teada */
L.teada = (K, q) => (L.peatykk ? L.peatykk(K) : 1) > (q.alates || 0) && (!q.kui || !L.sobib || L.sobib(K, q.kui));
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

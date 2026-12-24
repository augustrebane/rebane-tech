'use strict';
/* Taevaraud: esemete lood (R.lugu.esemed, .komplektid, .talud).
   Iga nimega ese räägib kolmes osas: esimene uudistab, teine süveneb, kolmas murrab südame või üllatab.
   Teise ja kolmanda osa avab tegu failist loot-nimega.js (teod); siin on see iga eseme kommentaaris, sest kolmas osa vastab teole.
   Osa lugusid jätkub mitmes esemes: väravakang, kirikuukse laud ja andmata pruudikroon räägivad ühest ja samast uksest.
   Talude vihjed vastavad sidemetele failis loot-andmed.js (väli miks). */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const E = L.esemed = {};

/* ================= Koodid ja vikatid ================= */
E.viimanerehi = [ // rehering · kaksteist vastast kümne sekundiga
  'Kui perenaine hommikul rehte tuli, oli vili pekstud ja tuulatud. Rehepapp istus, koot põlvedel, ja oli külm.',
  'Surnupesija ütles, et mees oli surnud õhtust saati.',
  'Naabrid kuulsid terve öö ühtlast kolinat. Talveks jätkus leiba kõigile peale selle, kes peksis.'];
E.naljakoot = [ // ilma joogita · boss viimase eluga
  'Näljatalvel peksti selle koodiga tühje õlgi. Naabrid pidid kuulma, et siin on veel, mida peksta.',
  'Naabrid kuulsid. Nad tegid oma rehes sama häält.',
  'Kevadel läksid mõlemad korraga teineteisele appi ja said kokku keset teed. Kummalgi oli kaenlas viimane kannikas.'];
E.varavakang = [ // krüptis · pihta saamata
  'Selle kangiga hoiti kirikuust kinni. Haiged olid sees, küla oli väljas.',
  'Kolm ööd seisis üks mees, selg vastu ust. Ta ei lasknud end kellelgi välja vahetada.',
  'Kolmandal ööl toksiti seestpoolt tasa, kaks korda ja siis veel üks kord. Nii toksis alati tema poeg.'];
E.kuuniitja = [ // kupjad · viisteist vastast kaheksa sekundiga
  'Kuus päeva nädalas niitis ta mõisa heina. Oma heina niitis ta siis, kui kuu tõusis.',
  'Kubjas nägi hommikul kastes jälgi ja küsis, kes öösel magamata oli. Terve küla haigutas.',
  'Viimasel suvel niitis küla tema heina ära ühe ööga. Ise lamas ta siis juba palavikus ja arvas, et see on vihm.'];
E.naabrivikat = [ // kuluta taalreid · eliidid
  'Laenatud üheks päevaks. See päev ei ole veel lõppenud.',
  'Varrel on kaks peremärki, teine esimese peale lõigatud. Kes selle lõikas, see ei maganud pärast enam hästi.',
  'Kui ta vikati viimaks tagasi viis, ei olnud seal enam kedagi, kellele anda. Ta niitis õue ära ja pani vikati ukse kõrvale.'];

/* ================= Kirved ja mõõgad ================= */
E.esimenekirves = [ // täppislöögid · Suur Tamm võidetud
  'Sada meest seisis hiies ja vaatas maha. Siis anti kirves ühele ja öeldi: sina esimesena.',
  'Ta lõi kogu jõust, et keegi ei näeks, kui väga ta ei taha.',
  'Puu all oli tema õe tuhk. Löök läks nii sügavale, et ta sai suu prao ligi panna ja vabandust paluda.'];
E.joululihunik = [ // loomad · mesikäpad
  'Küla lihunik teritas kirvest terve advendi. Jõuluks olid valmis kirves ja siga, ainult lihunikku enam ei olnud.',
  'Sea nimi oli Jõulud. Nii sai iga päev küsida, kas Jõulud on juba söönud.',
  'Siga elab siiani metsas. Karud hoiavad temast eemale, sest ta läheb igaühe juurde ja ootab, et teda kõrva tagant kratsitaks.'];
E.nekrutimook = [ // koolnud musketärid · Rebase märk
  'Sõjas ei olnud mehel nime, oli number. Kaheksateist. See on löödud käepideme sisse.',
  'Kui Tammiku Mart koju jõudis, seisis ta kaks päeva ukse taga. Ta ootas, et ema hüüaks teda nimepidi. Ema oli augustis surnud.',
  'Kolmandal päeval leidis vennanaine, Rebase Leenu, ta sealt. „Mart, tule sööma,“ ütles Leenu. Siis ta tuli.'];
E.auvolg = [ // põiked · Tuhaparun võidetud
  'Parun võitis selle mõõgaga üksteist duelli. Vastased said enne kümme taalrit ja hiljem sideme.',
  'Kaheteistkümnes mees raha ei võtnud. Kümnendal sammul pööras ta ümber ja läks koju, sest nädal varem oli tal sündinud poeg.',
  'Parun unustas oma isa ja oma naise. Seda meest, kes ümber pööras, mäletas ta lõpuni.'];

/* ================= Kilbid ================= */
E.kirikulaud = [ // tõrjed · kaksteist kirja loetud
  'Tükk kirikuuksest. Väljastpoolt on see sile. Seestpoolt ei ole.',
  'Esimesel ööl kraabiti. Teisel ööl taoti. Kolmandal ööl kirjutati.',
  'Kes on palju kirju lugenud, see loeb ka kriime. Siin seisab: ISA, ÄRA TEE LAHTI.'];
E.pajakaas = [ // joogid · raudkratid
  'Külas oli üks terve pada ja kakskümmend peret. Kaas käis ees ja kolises: nii teati, et supp tuleb.',
  'Igaüks pani patta, mis tal oli. Viimasel nädalal oli selleks vesi ja üks kaalikas, mida keedeti viis päeva.',
  'Pada viidi Rauakotta ja valati kratiks. Õhtuti kolksutab see kratt endale vastu rinda ja ootab, et keegi tuleks kausiga.'];
E.paadipohi = [ // külm · Mere märk
  'Kolm meest läks merele kolmanda paadiga. Tagasi tuli paadi põhi ja selle peal üks mees.',
  'See oli isa. Ta oli pojad nööriga enda külge sidunud. Sõlmed olid terved.',
  'Nöör oli läbi lõigatud, poegadepoolsest otsast. Toomasel oli kaasas laenatud nuga.'];

/* ================= Vibud, ammud, püssid, nuga ================= */
E.hundiema = [ // kaksiknool · libahundid
  'Nöör on hundikõõlusest. Pesas oli kolm poega ja need jättis kütt sinna, sest rohkem ta võtta ei raatsinud.',
  'Öösiti hakkas nöör ise helisema. Siis tulid pojad akna alla ja istusid vaikselt.',
  'Kütt viis neile kolm talve liha. Kui ta ise haigeks jäi, tassisid nemad talle.'];
E.leinavibu = [ // koolnud · hüüa bossi nimepidi
  'Üle iga värske haua lasti üks nool, et hing teaks, kuhu poole minna.',
  'Katku suvel said nooled otsa kolmandal nädalal. Siis tõmmati ainult nööri.',
  'Laskja ütles iga kord surnu nime. Nool on puust ja võib mööda minna. Nimi ei lähe.'];
E.tuulekasi = [ // kaugelt · tuulispasad
  'Kütt läks lagedale tuult küsima. Vibu leiti aia pealt, nöör värises veel.',
  'Ta oskas lasta nii kaugele, et pidi noolele hobusega järele sõitma. Viimasele noolele läks ta järele jala.',
  'Kui keerist tabada, kukub sellest vahel välja vana kinnas. Kõik on sama mehe omad ja kõik on soojad.'];
E.kellameheamb = [ // uimastus · uppunud külas
  'Nooled on valatud kirikukella killust. Igaüks neist mäletab, kuidas rahvast kokku kutsuda.',
  'Selle ammu tegi kellamees siis, kui kell vait jäi. Kellelegi tahtis ta ikka midagi öelda.',
  'Ühe noole lasi ta uppunud küla kohal vette. All helises korra, väga selgelt, ja kõik aknad läksid hetkeks valgeks.'];
E.kolmemehe = [ // eliidid · bossid
  'Ammul on kolm paari käepidemeid. Kaks paari on räbalaga kinni seotud.',
  'Kolmas mees õppis üksi vinnastama. Selleks kulus terve talv ja üks õlg.',
  'Enne igat lasku küsis ta ikka: „Valmis, Peet? Valmis, Laur?“ Ja ootas, enne kui lasi.'];
E.viimanerootslane = [ // põiked · kakskümmend kirja loetud
  'Sõdur jäi oma rügemendist maha. Esimene sõna, mille ta siin õppis, oli „leib“.',
  'Teine oli „aitäh“. Kolmas oli „ära lase“.',
  'Kui omad talle lõpuks järele tulid ja küsisid, kust ta pärit on, vastas ta meie keeles: „Siit.“'];
E.hobenoobi = [ // taalrid · peegelneiud
  'Kui kuulid otsa said, lasti kuuenööpe. Neid oli kuusteist, kõik hõbedast.',
  'Omanik oli täpne mees ja arvutas iga lasu hinna välja. Viimaks oli odavam joosta.',
  'Kuueteistkümnendat nööpi ta ei lasknud. Selle oli ette õmmelnud tema naine, valge niidiga ja natuke viltu.'];
E.rebasehammas = [ // püünised · Tammiku märk
  'Rebase Leenu pulmanuga. Sellega lõigati pulmaleiba kolm päeva.',
  'Kui nekrutivanker tuli, kaevas Leenu öösel tee peale kolm auku ja lõikas hobuserihmad läbi. Vanker hilines pool päeva.',
  'Selle poole päevaga jõudis Hans noapeale lõigata Tammiku märgi. Leenu ei öelnud talle, et see sai tagurpidi.'];

/* ================= Saud ja sirbid ================= */
E.pihlakakepp = [ // piksenool · hiies
  'Kohus võttis perelt kõik: lehma, adra, lusikad. Kepp jäi nurka, sest kohtunik pidas seda luuavarreks.',
  'Kepis on kriips iga pereliikme kohta. Kõige tumedam on tütre oma. Sinna lõi kord välk ja tütar ainult naeris.',
  'Hiies läheb kuiv kepp marju täis. Mõni lind võtab ühe ega laula. Aga võtab.'];
E.rehetuli = [ // süüta · viisteist vastast kümne sekundiga
  'Üks säde läks pirru otsast õlgedesse. Hommikuks oli talust järel ahi ja seesama säde.',
  'Perenaine viis sädeme potiga naabri juurde. Naaber küsis, kas ta tõesti tahab seda uuesti koldesse. „Kust ma mujalt tuld saan?“ ütles perenaine.',
  'Sellest sädemest on süüdatud kõik ahjud, mis Koidu külas praegu põlevad.'];
E.raastaalune = [ // jääta · pihta saamata
  'Keegi seisis terve talve räästa all ega koputanud. Jääpurikatesse jäi tema nägu.',
  'Perenaine nägi teda iga päev aknast. Ta mõtles, et mees ootab kedagi teist.',
  'Kevadel, kui purikad sulasid, kuuldi räästa alt vaikset häält. Ta oli terve talve harjutanud, kuidas öelda „tere“.'];
E.karjusekepp = [ // koerad ja hundid · Karja märk
  'Karjus teadis iga lamba nime. Kui ta mõne valesti ütles, siis ei tulnud keegi.',
  'Hunti ta ei löönud. Ta luges talle lammaste nimed ette, ja hunt ei saanud süüa kedagi, keda ta juba tundis.',
  'Näljatalvel suri külas üksteist last. Kevadel sündis üksteist talle ja karjus ei pidanud uusi nimesid välja mõtlema.'];
E.kolmussi = [ // rästikud · Ussikuningas võidetud
  'Nõid keetis keppi koos kolme rästikuga, et kepp saaks targaks. Rästikud said kepi.',
  'Neljas rästik tuli vaatama, mis teistest sai. Ta istus paja kõrval hommikuni.',
  'Neljas oli kõige väiksem. Temast sai kuningas, sest kedagi teist ei olnud enam järel.'];
E.kuusirp = [ // ravi · virvatuled
  'Ravitseja korjas rohtu ainult öösel. Päeval oleksid haiged näinud, et see on harilik nõges.',
  'Nõges aitas. Aitas ka see, et keegi oli nende pärast terve öö üleval.',
  'Kord eksis ta soos ära. Virvatuled tõid ta koju, sest nende seas oli kolm, keda ta ei olnud suutnud ravida.'];
E.ammaemand = [ // tasemed · nelisada hinge teele
  'Selle sirbiga lõigati nelisada nabanööri. Ämmaemand ütles lapsele nime enne, kui laps jõudis karjuda.',
  'Kes suurena segadusse läks, see tuli tema juurde ja küsis, kes ta on. Ämmaemand ei pidanud kunagi mõtlema.',
  'Katku suvel käis ta need nelisada teed uuesti läbi. Ta ütles igaühele nime ka teele kaasa.'];

/* ================= Raamatud ja laternad ================= */
E.veeraamat = [ // uppunud · viissada oskust
  'Palveraamat oli vee all üheksa nädalat. Tint jooksis laiali ja pani end uutmoodi ritta.',
  'Vanad palved algasid sõnaga „anna“. Uued algavad sõnaga „võta“.',
  'Üks leht jäi kuivaks. Seal on lapse käekiri: palun tee, et õpetaja räägiks täna lühidalt.'];
E.mustraamat = [ // needmine · eliidid
  'Kirjutaja nimi on kaanelt maha kraabitud. Kraapija jättis enda nime alles.',
  'Raamatus on seitsekümmend needust ja igaühe juures on kirjas, mis see kirjutajale maksis. Esimese hind oli hammas.',
  'Viimase hind oli nimi. Kraapija ja kirjutaja olid sama mees.'];
E.laevalatern = [ // kirstud · näkid
  'Laev läks põhja põleva laternaga. Kolm ööd nägid kalurid merepõhjas valgust.',
  'Laternahoidja jäi laeva. Keegi pidi tuld hoidma, kuni teised paatidesse said.',
  'Neljandal ööl puhus ta laterna ise kustu. Kaldal seisis tema naine ega oleks muidu koju läinud.'];
E.virvalatern = [ // virvatuled · neli tuhat sammu
  'Laps püüdis virvatule laternasse ja lubas selle lahti lasta kohe, kui emale on näidatud.',
  'Kodutee oli pikk. Laps küsis, kust tuluke pärit on. Tuluke ütles, et ta läks kord emale tuld tooma ja eksis ära.',
  'Ema vaatas tulukest kaua. „Näe, Juku,“ ütles ta siis, „sa tõidki tule ära.“'];

/* ================= Peakatted ================= */
E.pruudikroon = [ // pihta saamata · abielu side
  'Pruut jõudis kirikuukseni. Uks oli kinni ja selle ees seisis mees kangiga.',
  'Nad seisid seal kõrvuti kolm päeva. Mees ei öelnud midagi ja pruut ei küsinud. Mõlemal oli ukse taga keegi.',
  'See oli sama inimene. Mehel poeg, pruudil peigmees.'];
E.kolmetalve = [ // külm · kolm taset
  'Kolm talve ei tulnud see müts peast. Esimesel talvel ei saanud, teisel ei julgenud, kolmandal ei mäletanud mees enam, et see seal on.',
  'Mütsi all oli soe. Seal elas kolm hiirt ja mees rääkis nendega.',
  'Kevadel leiti müts pajupõõsast, heinu täis. Mees oli läinud, aga hiirtele oli ta aseme valmis teinud.'];
E.katkunokk = [ // rotid · mürgita
  'Nokk on täis rohte, mis ei aidanud. Kõige põhjas on pipar ja loorber.',
  'Haiged ütlesid, et doktor lõhnab sibula järele. Nii teadsid nad, et ta on tulnud, ka siis, kui silmad enam ei näinud.',
  'Ta ei teadnud ühegi haiguse nime. Haigete nimed teadis ta kõik.'];
E.mardimask = [ // taalrid · ehmata
  'Mask naerab. Kandjad vahetusid, aga naer oli selle all igal aastal sama.',
  'Igast talust saadi midagi: õunu, vorsti, kopikas. Viimane kott jäi jagamata ja seisab siiani täis.',
  'Mardisant peab ehmatama, et kuri majast välja läheks. Tol aastal naersid kõik nii kõvasti, et keegi ei märganud, kas see läks.'];
E.hundinahk = [ // loomad · muutu hundiks
  'Hundi talu peremees pani selle pähe nalja pärast. Keegi ei naernud.',
  'Naabrid kuulsid öösel ulgumist ja lugesid hommikul lambaid üle. Lambad olid alati kõik alles.',
  'Ta jooksis küla vahelt läbi, et näha, kas keegi tunneb ta ära. Ära tundis ainult tema koer.'];
E.ussikroon = [ // viisteist kirja loetud · hüüa Ussikuningat nimepidi
  'Kes krooni kannab, loeb vana kirja ja kuuleb, mida ussid temast arvavad.',
  'Vanas kirjas ei ole sõna „kuningas“. Seal on „see, kes ootab kausi juures“.',
  'Krooni sisse on kraabitud lapse käega: PIIMASUU OMA. KUI LEIAD, TOO TAGASI.'];

/* ================= Rüüd ================= */
E.surisark = [ // koolnud · sure selles
  'Surisärk õmmeldi aegsasti ja ise. Sellele jäi nimi õmblemata, nõel on veel küljes.',
  'Surnud vaatavad nime asemel tühja kohta ja noogutavad. Nad arvavad, et sa lihtsalt ei jõudnud.',
  'Nüüd sa tead. Õmbleja jättis nime meelega panemata: kui see on valmis, siis ongi kõik.'];
E.vahtmeister = [ // kolmsada hoopi · neljakümnes musketär
  'Vahtkonnas oli nelikümmend meest. Vahtmeister seisis edasi, kui neid oli kolmkümmend, kui neid oli kümme ja kui neid oli üks.',
  'Turvisel on kolmsada mõlki. Selja peal ei ole ühtegi.',
  'Igal õhtul tegi ta loendust. Hüüdis kõik nelikümmend nime ette ja vastas iga kord ise: „Kohal.“'];
E.pahupidi = [ // metsas · halvad mõjud heaks
  'Kes metsas eksib, pööraku kasukas pahupidi. Siis ei tunne mets teda ära ja laseb minna. See mees pööras.',
  'Mets lasi ta minna. Kodus pani naine ukse kinni: võõraid ta sisse ei lase.',
  'Ta istus trepile, pööras kasuka õigetpidi ja koputas uuesti. Naine oli ta kohe ära tundnud. Ta tahtis ainult, et mees seda ise märkaks.'];
E.hirmutis = [ // kaarnad · löö paigalt
  'Peremees andis hernehirmutisele oma pühapäevakuue ja läks tohtri järele.',
  'Kaarnad istusid hirmutise õlgadel ja vaatasid tee poole. Nemad ootasid ka.',
  'Sügisel oli põld koristatud ja vili redelil. Hirmutis seisis samas kohas. Kuue selg oli higist märg.'];
E.tuhakuub = [ // põlemine · Rauakojas
  'Rauakoja poiss magas ahju ees, sest mujal oli külm. Kuub õppis tuld taluma enne kui tema.',
  'Tuli ei puudutanud teda. Ta andis sellele igal õhtul tüki oma leivast.',
  'Kui oli tema kord vormi minna, kustusid kõik ahjud korraga. Pimedas jõudis ta aknast välja.'];

/* ================= Kindad ================= */
E.paariline = [ // räägi Elliga · kolm vägevat sõrmust
  'Üks kinnas, vasaku käe oma. Parem ripub Elli seinal ja kiri on sama.',
  'Randme juures seisab: ELL. Ta kudus enda kindad ise ette valmis, sest pärast teda ei oska seda enam keegi.',
  'Sõrmusesõrme juurde on jäetud laiem koht. Ell ootas seda sõrmust kolmkümmend aastat ja kudus siis koha kinni.'];
E.seitsmestytar = [ // seitse vastast seitsme sekundiga · Kadaka märk
  'Kuus õde said kindad enne teda. Tema kudus enda omad kõigi teiste lõngaotstest.',
  'Seepärast on igal sõrmel ise värv. Kui ta tantsis, oli kaugelt näha, kelle käsi see on.',
  'Katku suvel panid õed oma kindad kätte neile, kellele lina ei jätkunud. Noorima paar jäi üle. Ei olnud enam kedagi, kes oleks need temale kätte pannud.'];
E.vargakapp = [ // kirstud · täppislöögid
  'Mõisa raamatus seisab: Juhan, varas. Kindad on tõendiks.',
  'Kinda peos on hõbetaaler. Juhan kogus neid, et end ja venda vabaks osta. Mõisas öeldi, et raha on niikuinii mõisa oma.',
  'Kindad leiti leivakirstu juurest. Leiva võttis vend. Tal oli külm ja Juhan oli oma kindad talle laenanud.'];
E.jaasormed = [ // jääta · näkid
  'Mees istus jääaugu juures edasi ka siis, kui auk oli kinni külmunud. Õng oli ikka käes.',
  'Kodus oli neli sööjat ja ta ei olnud saanud ühtegi kala. Ta ei tahtnud minna seda ütlema.',
  'Kevadel, kui jää läks, oli õnge otsas haug, pikem kui mees. Näkk oli selle sinna riputanud.'];

/* ================= Saapad ================= */
E.viimanesonum = [ // viis tuhat sammu · kaheksa paika
  'Poiss jooksis talust tallu ja hüüdis, et katk tuleb. Uksed pandi kinni. Tema ees ka.',
  'Saapa sääres on kiri, mis talle esimeses talus kaasa anti. Ta ei lugenud seda, sest see ei olnud temale.',
  'Kirjas seisab: „Kes selle poisi sisse laseb, see saab minu hobuse.“'];
E.yleveekaija = [ // kolmsada sammu vee peal · mudakollid
  'Rabavaht käis üle vee nagu üle õue. Kui küsiti, kuidas, vastas ta: „Kiiresti.“',
  'Raba oli talle võlgu. Ta oli sealt kord välja tõmmanud ühe lehma, keda raba ise ka ei tahtnud.',
  'Ühel õhtul jäi ta keset vett seisma ja vaatas taevast. Rohkem ei olnudki vaja.'];
E.kolmood = [ // põiked · keerised
  'Räägiti, et kes tantsib, selle juurde katk ei tule. Kiigeplatsil tantsiti kolm ööd. Kolmandal ööl tantsis ainult üks.',
  'Pillimees läks ära juba esimesel ööl. Tantsija kuulis viisi edasi.',
  'Haigeks ta ei jäänudki. Ta lihtsalt ei teadnud, kuidas lõpetada, kui keegi enam ei plaksuta.'];
E.raudkannad = [ // neli tuhat sammu · sulata viisteist eset
  'Sepa esimene töö. Üks on teisest raskem. Kumb, seda ütleb õhtul selg.',
  'Meister ütles, et nendega ei jõua keegi kaugele. Poiss kandis neid kolm aastat, et meistril ei oleks õigus.',
  'Laas on kõik oma noorpõlvetööd üles sulatanud. Nende saabaste ees seisis ta kolm korda, tangid käes, ja pani need tagasi.'];

/* ================= Vööd ================= */
E.naljavoo = [ // ilma joogita · boss ilma joogita
  'Vöös on üheksa lisaauku. Esimesed on tehtud naaskliga, ilusasti reas. Viimane on tehtud naelaga.',
  'Iga auk on üks kuu. Üheksas oli august.',
  'Kui uus leib tuli, lasti vööd jälle järele. Iga õhtu ühe augu võrra, pidulikult, ja terve pere vaatas pealt.'];
E.poolikvoo = [ // seitse paika · koo kolm kirja ümber
  'Kuduja pani vöö käest ja läks vaatama, kes koputab. Lõng jooksis tema järel uksest välja.',
  'Kes lõnga mööda läheb, jõuab rappa, hiide ja mäele. Kuduja käis külas neil, kelle ta oli unustanud.',
  'Kolm viimast rida ei ole enam tema käega kootud. Need on sinu omad ja vöö võtab need vastu.'];
E.kellanoor = [ // uimastus · nimetud
  'Kellamees tõmbas nööri, kuni vesi tuli põlvini. Siis kuni vööni. Siis sidus ta nööri enda ümber, et mitte lahti lasta.',
  'Kell ei teinud häält. Mees arvas, et on ise kurdiks jäänud, ja tõmbas kõvemini.',
  'Kaks last ärkasid siiski. Nad rääkisid pärast, et keegi sikutas neid varbast.'];
E.ussinahkne = [ // aja nahka · rästikud
  'Naine leidis rabast ussinaha ja jättis asemele oma pulmaräti. Raba ei kingi, raba vahetab.',
  'Igal kevadel ootas teda uus nahk, ilusasti kokku keeratud. Igal kevadel jättis ta sinna midagi oma.',
  'Viimaks ei olnud tal enam midagi anda. Sel kevadel oli naha sees tema pulmarätt, puhas ja kokku pandud.'];

/* ================= Sõled ================= */
E.koidusolg = [ // oskused · Koidu märk
  'Küla viimases pulmas käis see pruudi rinnas. Kolm päeva tantsiti ja keegi ei teadnud, et see on viimane.',
  'Sõlg on käinud kahekümne kolme pruudi rinnas. Iga kord öeldi: kanna kergelt.',
  'Sõle taha on kraabitud pruutide nimed. Viimane on Viiu. Tema järele on jäetud ruumi.'];
E.pisarasolg = [ // ravi · leinajad
  'Igaüks andis leinahõbedat, mis tal oli: sõrmuse, lusika, nööbi. Sepp sulatas need kokku üheks pisaraks.',
  'Üks naine tõi tina. Sepp ei öelnud midagi ja pani selle ka sulama.',
  'Tinast jäi hõbeda sisse tume täpp. Leinajad otsivad selle alati üles ja jäävad siis vait.'];
E.paadimeheraha = [ // taalrid · osta end surmast välja
  'Ühel poolel on paat. Teine pool on sile, nagu oleks seda liiga palju kordi peos hoitud.',
  'Kes ei maksnud, see jäi kaldale. Kõik elavad on võlglased.',
  'Sa maksid ja jäid ikkagi siia. Paadimees vaatas münti, siis sind, ja ütles, et täna on paat täis.'];
E.silmakivi = [ // täppislöögid · luupainajad
  'Auguga kivi rippus ukse kohal. Luupainaja pidi august välja minema ja mitte tagasi tulema.',
  'Vanaema vaatas igaühele läbi kivi otsa, enne kui sisse lasi. Mõnele ütles ta: tule homme, kui sa oled sina ise.',
  'Läbi kivi paistab, et luupainaja on väike. Ta istub rinnal sellepärast, et seal on soe.'];

/* ================= Sõrmused ================= */
E.kaksantud = [ // räägi Viiuga · kaks sellist sõrmust
  'Sõrmuses on kaks nime. Esimene on läbi kriipsutatud, väga sirgelt.',
  'Esimene oli Viiu õde. Ta köhis juba, andis sõrmuse tagasi ja ütles peigmehele, et ei armasta teda.',
  'Viiu rääkis mehele tõe alles pulmaööl. Andres teadis seda juba. Ta oli näinud taskurätti.'];
E.hobunael = [ // head leiud · kirstud
  'Taotud ühest hobuserauanaelast. Nael tuli raua küljest ära ja sellepärast hakkas hobune lonkama.',
  'Sellepärast jäi mees laadalt tulles hiljaks. Sellepärast ei saanud ta paati, mis sel õhtul põhja läks.',
  'Hobune sai kodus kaks leiba ega saanud aru, mille eest.'];
E.jarvejaa = [ // jääta · külm
  'Sõrmus leiti järvejää seest. Sõrm oli veel sees.',
  'Jääl olid kahe inimese jäljed. Ühed tulid siit kaldalt, teised sealt. Järve keskel said need kokku.',
  'Jää oli veel õhuke. Nad ei olnud kokku leppinud, kumb kumma juurde tuleb, ja läksid mõlemad.'];
E.verevend = [ // eliidid · bossid
  'Kaks sõpra ostsid sõrmuse kahe peale. Kanda tuli kordamööda: üks paarispäevadel, teine paaritutel.',
  'Mõlemal oli peopesas ühesugune haav. Kui üks jäi vee alla, läks teisel vana haav lahti.',
  'Üks tuli tagasi. Paaritutel päevadel ei pannud ta sõrmust kunagi sõrme.'];
E.tuhasormus = [ // süüta · Tühjades taludes
  'Talu põles kolm tundi ja jahtus kolm päeva. Sõrmus ei ole siiani jahtunud.',
  'Perenaine sõelus tuhka ja leidis selle esimesel päeval. Siis sõelus ta edasi. Ta ei öelnud, mida ta veel otsib.',
  'Neljandal päeval leidis ta puuhobuse rattad. Need pani ta sõrmuse kõrvale aknalauale, mida enam ei olnud.'];
E.tyhinimi = [ // eliidid · Tühja märk
  'Sõrmuse sees on koht nimele. See on tühi ja natuke külm.',
  'Iga nimi, mille sinna lõikad, on hommikuks kadunud. Sõrmus ei ole kuri. Ta lihtsalt ei saa kõhtu täis.',
  'Tühja talul oli kord nimi. Kui viimane inimene seda ütles, kuulis seda ainult üks laps. Laps ei räägi.'];

/* ================= Seitse: esimene osa nimeta, teises ärkab vägi, kolmandas on nimi ================= */
E.himot_myts = [ // loomad · kakskümmend kirja loetud
  'Vana kütimüts. Kui kusagil ulub hunt, läheb see soojaks.',
  'Metsas teab müts alati teed, aga viib sind ringiga. Enne tahab ta vaadata, kas teistega on kõik korras.',
  'Kütt läks alla esimesena ja palja peaga. Mütsi jättis ta hundile hoida. Himot.'];
E.manivald_ryy = [ // nelisada hoopi · boss viimase eluga
  'Rüü sobib igaühele. Istuda ei lase see kellelgi.',
  'Rinna ees on seitse kohta seitsme märgi jaoks. Üks on tühi. Keegi lubas selle hiljem juurde tuua.',
  'Ta hoidis väravat nii kaua, et pidi viimaks valima, kummale poole jääda. Ta läks sissepoole, sest seal oli pime ja teised kartsid. Manivald.'];
E.ihalemb_kindad = [ // sulata · karasta
  'Peopesas on hõõguva raua jälg. Need kindad on hoidnud midagi, millest inimesed ei räägi.',
  'Seitse eset tagus ta ühe ööga. Iga eseme juures palus ta omanikul oma nime öelda ja lõi siis peale.',
  'Enda nime tagus ta viimasena. Pärast seda ei teadnud ta enam, kelle kindad need on, ja pani need ikka kätte. Ihalemb.'];
E.kaukomeel_saapad = [ // kaksteist paika · kaheksa tuhat sammu
  'Tallad on kulumata. Need saapad on tuhat aastat paadis istunud.',
  'Kui seisma jääd, pöörduvad ninad ise mere poole. Kannad mäletavad üht ust.',
  'Ema hüüdis teda sööma üle terve ranna. Ta ei kuulnud kunagi, sest mõttes oli ta juba teisel kaldal. Kaukomeel.'];
E.toivelemb_voo = [ // kolm taset · nimetud
  'Vöös on seitse sõlme. Karjus luges nende järgi, kas kõik on koos.',
  'Kuus sõlme on kõvad. Seitsmes on lõtv, nagu oleks sidujal selle koha peal käsi peatunud.',
  'All pimedas luges ta kuus. Siis tõmbas ta seitsmenda sõlme ka kinni ja ütles: „Küll ta tuleb.“ Toivelemb.'];
E.meelitu_solg = [ // leinajad · kümme peremärki
  'Kui keegi nutab, hakkab sõlg ümisema. Mitte kaasa, vaid ette.',
  'Enne teda istusid inimesed surnu juures vait ega teadnud, mida teha. Tema tegi suu lahti ja näitas.',
  'Enne alla minekut leinas ta kõik ära, ka iseenda. Pärast ei oleks olnud kedagi. Ainult paadimehe juures jäi ta vait. Meelitu.'];
E.unne_sormus = [ // luupainajad · hüüa kaks bossi nimepidi
  'Nii väike, et läheb ainult väikse sõrme otsa. Paruni nimekirjas seisab: väärtuseta.',
  'Sõrmuse sees on kuivanud õis. Keegi pani selle sinna, et all oleks ka suvi.',
  'Vanad vaidlesid, kas last tohib kaasa võtta. „Kes teile siis nimed meelde tuletab, kui te kartma hakkate?“ küsis tüdruk. Unne.'];
/* Pärandus järgmistele kangelastele pärast lõppu „anna" */
E.kellegi_mantel = E.kellegimantel = [
  'Keegi kandis seda. Külas mäletatakse mantlit, aga mitte inimest.',
  'Taskus on leivakoorik ja münt. Kes seda kandis, see kavatses tagasi tulla.',
  'Voodri sees on koht, kuhu käib nimi. Niit on alles, nimi on ära antud. Igal hommikul läheb see koht soojaks.'];

/* ================= Pärandid ================= */
L.komplektid = {
  seitse: { nimi: 'Seitse', lugu: 'Seitse inimest ütlesid oma nime raua sisse ja andsid raua ära. Pärast seda teati ainult, et neid oli seitse. Iga ese ootab, et keegi küsiks.' },
  tammikuvennad: { nimi: 'Tammiku vennad', lugu: 'Mart, Jaak ja Hans võeti ühel hommikul nekrutiks. Ema andis igaühele ühesuguse leiva ja seisis teel, kuni vankrit enam ei paistnud. Siis läks ta tuppa ja pani lauale neli kaussi, nagu ikka.' },
  kadakatytred: { nimi: 'Kadaka tütred', lugu: 'Seitse õde kudusid ühe laua ümber ja viskasid kera käest kätte. Kui keegi mehele läks, visati kera üle tühja koha. Kõige lõpus viskas noorim seda iseendale.' },
  meremehed: { nimi: 'Mere mehed', lugu: 'Isa ja kaks poega läksid ühe paadiga, sest kolmest paadist oli ainult üks kodus ja terve. Kaldal ootasid ema, Kadaka Mari ja Luige laulja. Laulu oli kuulda hommikuni.' },
  veskimolder: { nimi: 'Veski mölder', lugu: 'Mölder võttis igast kotist peotäie ja ütles, et see on tolm. Kui küla vee alla jäi, pani ta ühele kaalukausile kogu oma raha ja teisele ühe lapse kinga. King oli raskem.' },
  luigelaulja: { nimi: 'Luige laulja', lugu: 'Luige Mall ei osanud lugeda. Keegi ei teadnud seda, sest ta laulis iga raamatu ette. Toome Peebu ainsat kirja laulis ta kolm talve ja iga kord oli see natuke pikem.' },
  hundiperemees: { nimi: 'Hundi peremees', lugu: 'Teda kutsuti hundiks kümme aastat ja siis läks ta metsa vaatama, kas see on tõsi. Naine viis talle igal laupäeval puhta särgi. Ühtegi ta selga ei pannud. Ühtegi ta ära ei visanud.' },
  kirikuteener: { nimi: 'Kirikuteener', lugu: 'Köster lubas, et igavene tuli ei kustu. Kui uks väljastpoolt kinni pandi, jäi ta haigete juurde. Õli sai otsa viiendal päeval. Tuli põleb siiani.' },
  jahiselts: { nimi: 'Paruni jahiselts', lugu: 'Seltsil oli kolmteist liiget ja iga jaht on raamatus kirjas: põder, metssiga, kotkas. Ühe jahi kohta seisab seal ainult: „Jooksis kahel jalal.“' }
};

/* ================= Talud ja peremärgid ================= */
L.talud = {
  tammiku: { lugu: 'Kolm venda, Mart, Jaak ja Hans, võeti nekrutiks ühel hommikul. Hans oli siis kolm päeva abielus Rebase Leenuga. Jahu jäi veskis maksmata.',
    vihje: 'Rebasega seob Tammikut pulm, mis kestis kolm päeva. Veski raamatus on Tammiku nimede all võlg. Ja kolm Tammiku märki koos on kolm venda.' },
  rebase: { lugu: 'Leenu läks Tammikule mehele ja jäi sinna üksi. Kuduma õpetasid teda Kadaka tütred, aga pöidla juures läks tal kiri alati sassi. Rebase koerad olid saare parimad ja ükskord oli sellest häbi.',
    vihje: 'Tammiku on Leenu teine kodu. Kadaka on vana sõprus. Hundi ei andesta Rebasele koeri.' },
  allika: { lugu: 'Kaev ei kuivanud ka näljaajal ja vett sai igaüks, kes ämbriga tuli. Nurme tuli voorimehega ja lubas maksta sügisel. Perenaine hoidis juuretist tütre pulmaleiva jaoks.',
    vihje: 'Koidu peremees võttis Allikalt naise ja sai ämbri kaasavaraks. Männiga vahetati vett mee vastu ja arvet ei peetud. Nurme on siiani võlgu.' },
  sepa: { lugu: 'Laasi vanaisa talu. Siin kuuldi esimest korda, kuidas raud nime ütleb. Noorem poeg tõi naise Pihlakalt, kui teised juba kõrvale vaatasid.',
    vihje: 'Sepp ei karda tuld ja võttis Pihlaka tütre naiseks. Mere mehed on Sepale ankru võlgu. Koidus kõlab siiani Sepa vasar, seal elab sama suguvõsa.' },
  karja: { lugu: 'Lehm Punik oli kaks päeva kadunud ja selle üle vaieldi kuuskümmend viis aastat. Lehm ise vaidlusest osa ei võtnud. Loomadele ladus aia Kivi vanamees, Karja oma põllukividest.',
    vihje: 'Hundi märgi kõrval läheb Karja märk tuliseks: seal on veel üks lehm klaarimata. Kivi ladus Karjale aia sõpruse poolest.' },
  hundi: { lugu: 'Trepil oli verd ja rohkem tõendeid ei küsitud. Peremeest kutsuti hundiks nii kaua, et ta läks metsa järele vaatama. Kirikus istus ta ühes pingis Pihlaka rahvaga, sest mujale neid ei lastud.',
    vihje: 'Karjaga on Hundil vaen ühe lehma pärast, Rebasega koerte pärast. Pihlaka kõrval hoitakse talle kohta.' },
  nurme: { lugu: 'Saare rikkaim talu. Peremees oskas arvutada ja arvutas kõike, ka naabrite põlde. Katku ajal jäi tühjaks esimesena.',
    vihje: 'Veski kaalus Nurme vilja valesti ja Nurme teadis seda. Kaebekirjale Pihlaka peale tõmbas Nurme kolm risti. Allikale jäi Nurme vee eest võlgu.' },
  kadaka: { lugu: 'Seitse tütart ja neliteist kinnast. Vanim läks Männile, Mari oli kihlatud Mere Toomasega, Elts tantsis kiigeplatsil kolm ööd. Üle ei jäänud ühtegi.',
    vihje: 'Mere Toomasele kudus Mari pulmakindad. Männile läks vanim õde ja võttis kindad kaasa. Rebase Leenu õppis siin kuduma. Kolm Kadaka märki koos on õed ühe laua ümber.' },
  mere: { lugu: 'Isa, Toomas ja Ado läksid tormi eel välja kolmanda paadiga. Ankur oli Sepalt võlgu võetud. Ankur tuli tagasi.',
    vihje: 'Kadaka pulmakindad jäid aeru külge, sõrmed ümber puu. Sepale on Mere ankru võlgu. Luige laulis neile kaldal. Kolm Mere märki koos on kolm meest ühes paadis.' },
  veski: { lugu: 'Mölder Madis eksis kaaluga kolmkümmend aastat ja alati ühele poole. Jõe pani ta kinni mõisa käsul ja läks siis magama.',
    vihje: 'Nurme peremees luges kotid üle ega andesta. Tammiku vendade nimed on siiani võlaraamatus.' },
  kivi: { lugu: 'Vanamees ladus aeda viiskümmend aastat: karjale, kaksikutele läbi õue ja viimaks ümber iseenda. Väravat ei teinud.',
    vihje: 'Karja loomadele ladus Kivi aia sõbra poolest. Saare kaksikud on ta peale pahased aia pärast, mida nad ise palusid. Toome poiss viis kaasa Kivi reisiraha.' },
  pihlaka: { lugu: 'Siit oli pärit hiiehoidja, kes 1652. aastal põletati. Kaebekirjal oli kolm risti, ühe käega tõmmatud. Pihlaka põld oli Nurme põllu kõrval.',
    vihje: 'Sepa noorem poeg võttis siit naise ega küsinud teistelt. Hundi istus Pihlakaga kirikus ühes pingis. Nurme märgi kõrval läheb Pihlaka märk põlema.' },
  toome: { lugu: 'Peep läks nekrutivankriga koos Tammiku Hansuga ja kirjutas ühe kirja. Kivi vanamees oli andnud talle reisiraha. Hiljem tuli teade, et üks kahest mehest on surnud, aga tint oli laiali.',
    vihje: 'Peebu kiri tuli Luigele ja seal lauldakse seda siiani. Kivile on Toome reisiraha võlgu. Kui kokku saavad Tammiku, Rebase ja Toome, küsitakse alati üht: kumb neist?' },
  saare: { lugu: 'Jüri ja Jaan olid nii ühte nägu, et ema tegi ühele söega täpi ninale. Pärast unustas ta, kummale. Kui nad tülli läksid, jaotati õu aiaga pooleks, aga söömas käisid mõlemad ühes köögis.',
    vihje: 'Kaks Saare märki kõrvuti on kaksikud ja neil ei ole vaja kedagi teist. Kivi aia üle nurisevad nad siiani.' },
  luige: { lugu: 'Luige Mall laulis pulmas, matusel ja kaldal, kui paadid väljas olid. Lugeda ta ei osanud. Toome poja kirja teadis ta peast.',
    vihje: 'Toome kiri ja Luige hääl käivad kokku. Mere mehi laulis Luige koju, ka tol ööl, kui nad enam ei tulnud.' },
  koidu: { lugu: 'Ainus talu, kus õhtul tuli üles tehakse. Sellest on saanud terve küla. Perenaine tuli Allikalt, sepp tuli Sepalt ja Koidu mulda on maetud ka Tühja talu rahvas.',
    vihje: 'Allikaga seob Koidut pulm ja ämber. Sepa vasar on siin kodus. Tühja ees on Koidul vabandus ütlemata.' },
  manni: { lugu: 'Männi pere elas katku ajal puu otsas. Tarud jäid alla ja mesilased ootasid. Sügisel tuli Kaarel alla leiba küsima.',
    vihje: 'Kadaka vanim tütar tuli Männile mehele ja käis taru juures alati kinnastega. Allikaga vahetati mett vee vastu.' },
  tuhja: { lugu: 'Märk on tühi ruut. Vanasti oli selle sees midagi, aga keegi ei mäleta, mis. Kaevu ääres joonistab üks laps vahel tühja ruudu ja vaatab seda kaua.',
    vihje: 'Koidu on Tühjale võlgu, aga ei tea enam, mille eest. Kolm tühja ruutu kõrvuti ütlevad rohkem kui üks. Sõnadeta.' }
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

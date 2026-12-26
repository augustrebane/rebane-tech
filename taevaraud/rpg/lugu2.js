'use strict';
/* Taevaraud, teise saare tegelased, ülesanded, kirjad, paigutus ja tiitelkaardid.
   Paariline on lugu.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).

   Kirjade ja paigutuse kuju on sama mis failis lugu-koodeks.js. Lisaks:
     { ala, id, koht, ise: 1, dialoog, kui }        jutt avaneb ise, kui kangelane kohta jõuab
     { ala, id, valja: 'sadam', ise: 1, dialoog, kui }   jutt avaneb väljapääsu sadam juures minemise asemel (R.yl.lahkub), kuni sihtpaigas on käidud
     { …, tegu: 'kasuta', vari: 'lause' }           asi loeb ainult siis, kui kangelase vari on selle peal; muidu ütleb see lause
     { …, tegu: 'kasuta', tekst: 'lause' }          jutu asemel lühike teade
     { …, tegu: 'kasuta', lipp: 'lapsed_koju' }     kasutamine paneb lipu: õpilased (failis maailm2-valjas.js) on koolis ainult kuni selleni
     { …, hiljem: 1 }                               kuni tingimus ei kehti, ei panda asja kaardile üldse (Loojasaare paigad jäävad enne lõppu täpselt samaks ja teise saare pilte ei laeta)
   Selle saare keel: „homme“ ütlevad ainult Rein ja Uku; nime {nimi} ei kasutata; sõna, mille ütleb Hilja rehe uksel, on ainult bossi kirjes. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q);

/* ---------- Tegelased. kunst: kunstipakk, kui see ei ole n_<id> ---------- */
lisa('tegelased', {
  charlotte: { nimi: 'Proua Charlotte', amet: 'kõrtsiproua', vanus: 52, ala: 'sadam', koht: 'korts', teenused: ['aidakast'],
    kirjeldus: 'Peab kõrtsi ja sinu varju järjekorda. Ütleb kõigile „teie“, ka kaladele.' },
  ott: { nimi: 'Sepp Ott', amet: 'sepp', vanus: 44, ala: 'sadam', koht: 'sepikoda', teenused: ['sepp'],
    kirjeldus: 'Taob ümber pööratud laeva all. Räägib tööst, mitte endast.' },
  hilja: { nimi: 'Hilja', amet: 'pruut', vanus: 19, ala: 'sadam', koht: 'kirst', teenused: ['pood'],
    kirjeldus: 'Müüb oma veimekirstu tühjaks. Räägib kiiresti ja jääb ühe sõna ees alati vait.' },
  kreet: { nimi: 'Harutaja Kreet', amet: 'harutaja', vanus: 39, ala: 'sadam', koht: 'korts', teenused: ['mall'],
    kirjeldus: 'Harutab kõrtsi trepil sõlmi, needusi ja üht kampsunit. Vasak käsi on rusikas.' },
  ingel: { nimi: 'Ravitseja Ingel', amet: 'ravitseja', vanus: 33, ala: 'sadam', koht: 'ravi', teenused: ['ravi'],
    kirjeldus: 'Sosistab ja käsib. Kuulab kogu aeg kõrvaltuba.' },
  truuta: { nimi: 'Vana Truuta', amet: 'vanaema', vanus: 78, ala: 'sadam', koht: 'ravi', teenused: [],
    kirjeldus: 'Lamab voodis ja räägib unejuttu, mille lõppu keegi ei ole kuulnud.' },
  uku: { nimi: 'Uku', amet: 'laps', vanus: 6, ala: 'sadam', koht: 'kai', teenused: [],
    kirjeldus: 'Võtab kõike sõna-sõnalt. Kõik parandavad teda.' },
  koiemees: { nimi: 'Köiemees', amet: 'köiemees', vanus: 58, ala: 'sadam', koht: 'kai', teenused: [], kunst: 'unetu',
    kirjeldus: 'Võtab laevadelt köie vastu. Laevu ei ole, köis on peos.' },
  koolmeister: { nimi: 'Koolmeister', amet: 'koolmeister', vanus: 61, ala: 'kadakavali', koht: 'kool', teenused: [], kunst: 'unetu',
    kirjeldus: 'Peab lageda taeva all tundi, mis algas 12. mail 1708 kell kaheksa.' },
  tanel: { nimi: 'Peigmees Tanel', amet: 'peigmees', vanus: 24, ala: 'uustalu', koht: 'plats', teenused: [], kunst: 'pulmaline',
    kirjeldus: 'Tantsib üksi, käsi ümber tühja koha.' },
  pillimees: { nimi: 'Pillimees', amet: '', vanus: 0, teenused: [], kirjeldus: '' }
});

/* ---------- Tiitelkaart. kaart: 'sadam' = tuleb sinna jõudes, mitte kohe pärast esimese saare lõppu ---------- */
(L.peatykid = L.peatykid || []).push(
  { nr: 6, yl: 'pulm', nimi: 'Natuke veel', kaart: 'sadam',
    tekst: 'Mais 1708 peeti Päevasaarel pulmi. Lepiti kokku, et tantsitakse õhtuni. Õhtut ei ole sellest ajast tulnud.',
    kokkuvote: 'Pill on vait. Õhtut ei tulnud ikka. Aga nüüd on näha, et valgusel on nurgad.' });

/* ---------- Ülesanded ---------- */
const PEA6 = (L.PEA || [])[6] || 30000, KORV6 = (L.KORV || [])[6] || 10000;
lisa('ylesanded', {
  pulm: { nimi: 'Natuke veel', peatykk: 6, pea: 1, etapid: [
    { id: 'kutse', tekst: 'Loe Koidu küla paadisillal kirja, mis tuli idast.', siht: { k: 'loe', kiri: 'pulmakutse' } },
    { id: 'charlotte', tekst: 'Sõida Päevasaarele ja räägi sadamas proua Charlotte\'iga.', siht: { k: 'raagi', npc: 'charlotte' } },
    { id: 'hilja', tekst: 'Küsi Hiljalt, kelle pulm see on.', siht: { k: 'raagi', npc: 'hilja' } },
    { id: 'tanel', tekst: 'Mine läbi Kadakavälja Uustallu ja räägi peigmees Taneliga.', siht: { k: 'raagi', npc: 'tanel' } },
    { id: 'uudis', tekst: 'Räägi sadamas Hiljale, mis sai Kadaka tütardest.', siht: { k: 'raagi', npc: 'hilja' } },
    { id: 'pillimees', tekst: 'Võida Uustalu rehes Pillimees. Kui pill hingab, hoia teda oma varjus ja seisa paigal.', lyhi: 'Võida Uustalu rehes Pillimees.', siht: { k: 'tapa', t: 'pillimees', n: 1 } },
    { id: 'varav', tekst: 'Vaata rehe idaväravast välja.', siht: { k: 'kasuta', obj: 'idavarav' } },
    { id: 'uku', tekst: 'Räägi sadamas Ukule, mida sa nägid.', siht: { k: 'raagi', npc: 'uku' } } ],
    tasu: { xp: PEA6, taaler: 4000, ese: 'u:panematatanu' } },
  tund: { nimi: 'Tund ei ole veel läbi', peatykk: 6, andja: 'koolmeister', etapid: [
    { id: 'plaan', tekst: 'Loe koolis tunniplaani.', siht: { k: 'loe', kiri: 'tunniplaan' } },
    { id: 'kell', tekst: 'Seisa päikesekella ees nii, et su vari langeb kuue peale.', siht: { k: 'kasuta', obj: 'paikesekell' } },
    { id: 'koolmeister', tekst: 'Räägi koolmeistriga.', siht: { k: 'raagi', npc: 'koolmeister' } } ],
    tasu: { xp: KORV6, mark: 'lepa' } },
  halg: { nimi: 'Aus kaup', peatykk: 6, andja: 'rein', etapid: [
    { id: 'tiiu', tekst: 'Müü Koidu Tiiule halg, mis kunagi ära ei põle.', siht: { k: 'raagi', npc: 'kylanaine' } },
    { id: 'rein', tekst: 'Vii Reinule Tiiu sõnad.', siht: { k: 'raagi', npc: 'rein' } } ],
    tasu: { xp: KORV6, ese: 'u:kaosolg' } },
  seespool: { nimi: 'Seespool', peatykk: 6, andja: 'charlotte', etapid: [
    { id: 'plaat', tekst: 'Loe Rauakojas paruni rinnaplaati seestpoolt.', siht: { k: 'loe', kiri: 'rinnaplaat' } },
    { id: 'charlotte', tekst: 'Räägi Charlotte\'ile, mis seal kirjas oli.', siht: { k: 'raagi', npc: 'charlotte' } } ],
    tasu: { xp: KORV6, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Nimi (kutsutakse) on kõigile teada ega murra midagi. sona: viimane sõna, kes selle ütleb ja millal see tulla saab; opetus: hüüe iga teise hingamise alguses, kuni sõna on võimalik ---------- */
lisa('bossid', {
  pillimees: { nimi: 'Pillimees', kutsutakse: 'Taavet', toeline: null, vihjed: [], lippVaba: 'myndi_merre', lippRaud: 'myndi_endale',
    tekstEnne: '„Tule sisse! Jalad teavad ise. Mina ei saa praegu katkestada.“',
    tekstHyyd: '„Jah, kohe,“ ütleb Pillimees ja mängib edasi.',
    tekstParast: 'Pillimees istub maha. Pill vajub ta sülle kokku nagu väsinud loom.',
    opetus: { kes: 'hilja', tekst: '„Nüüd! Lase oma vari talle peale ja seisa paigal,“ hüüab Hilja õuest.' },
    sona: { kes: 'hilja', kui: { on: ['hilja_teab'] }, lipp: 'hilja_ytles', tekst: '„Aitab,“ ütleb Hilja rehe uksel. Pill teeb poole noodi ja jääb vait.' },
    jargud: [
      { nimi: 'Üks lugu veel', tekst: '„See on lühike.“' },
      { nimi: 'Külalised', tekst: '„Kõik ringi! Keegi ei seisa!“' },
      { nimi: 'Pill mängib ise', tekst: '„Kott hingab ise. Mina hoian ainult kinni.“' } ],
    voitluses: ['„Maksti ette. Kullas.“', '„Kes seisab, see ajab takti sassi.“', '„Käed magavad ammu. Sõrmed ei maga.“', '„Pruut ütles: mängi, kuni ma ütlen. Ta ei ole öelnud.“'] }
});

/* ---------- Nimega koletised. lause: kohtudes; tekst: Mäletusraamatusse pärast võitu. kaasa: kes temaga koos seisab (muidu sama liik); kägu ja tuhahoidja on omasuguste seas alati üksi ---------- */
lisa('nimegaKoletised', {
  andrus: { nimi: 'Niitja Andrus', t: 'unetu', ala: 'kadakavali', koht: 'niitja', lause: '„Veel üks kaar,“ ütleb ta. Sama ütles ta eelmise kohta.', tekst: 'Andrus lubas pulma tulla kohe, kui kaar on lõpuni niidetud. Kutse on tal kübarapaela vahel. Rohi tema külje all on esimest korda maas.' },
  kolmkymmendyks: { nimi: 'Kolmekümne esimene', t: 'peremeheta', ala: 'kadakavali', koht: 'varjud', lause: 'Sa lugesid varjud üle. See üks ei tahtnud, et teda loetakse.', tekst: 'Teiste varjude kohta teatakse sadamas, kelle omad need on. Selle kohta ei öelnud keegi midagi. Kõik vaatasid ainult, kas nende enda oma on ikka küljes.' },
  pesatu: { nimi: 'Pesatu', t: 'kuldkagu', kaasa: 'unetu', kaaslased: [3, 6], ala: 'kadakavali', koht: 'pesa', lause: 'Üks muna pesas on teistest suurem. Selle omanik istub kõrval ja loeb sulle aastaid ette.', tekst: 'Kägu muneb võõrasse pessa ja lendab edasi. See üks jäi vaatama, kes tema lapse üles kasvatab.' },
  evert: { nimi: 'Tulevaht Evert', t: 'tuhahoidja', kaasa: 'unetu', kaaslased: [2, 4], ala: 'tuletorn', koht: 'torn', lause: '„Süütan kohe, kui pimedaks läheb,“ ütleb ta. Tuleraud on juba käes.', tekst: 'Evert süütas tornis tuld kolmkümmend aastat ega jäänud kordagi hiljaks. Nüüd on ta kolm aastat liiga vara kohal.' },
  isamees: { nimi: 'Isamees', t: 'pulmaline', ala: 'ollekelder', koht: 'laud', lause: '„Ja lõpetuseks …“ ütleb ta. Neliteist kruusi tõuseb jälle.', tekst: 'Neliteist meest oskab seda kõnet peast. Kui isamees magama jäi, ütlesid nad lõpu ise ära: „Terviseks.“ Siis joodi ja pandi kruusid käest.' }
});
{ const H = L.hyydnimed; if (H && H.inimesemoodi) for (const t of ['unetu', 'pulmaline', 'tuhahoidja']) if (!H.inimesemoodi.includes(t)) H.inimesemoodi.push(t); }

/* ---------- Ülesõit (ala ylesoit), ütlused ilma aknata. read: [sekund, kes, tekst]; touseb: siis, kui päevas langenu esimest korda uuesti tõuseb ---------- */
L.ylesoit = { kestus: 70, uppunud: 25, serv: 45,
  read: [
    [0, 'jutustaja', 'Öö ja vesi. Ees on valge triip üle terve mere. Serv on sirge nagu laual.'],
    [8, 'rein', 'Mulle ei meeldi, kui meres on sirgeid asju.'],
    [45, 'jutustaja', 'Vöör on juba päevas, sina seisad veel öös. Siis enam mitte. Kusagil kukub kägu.'],
    [62, 'rein', 'Mitu korda kukub, nii mitu aastat elad. Üks, kaks, kolm …'],
    [67, 'jutustaja', 'Saja juures jääb Rein vait. Kägu ei jää.'] ],
  touseb: ['rein', 'See üks oli surnud. Mina nägin. Tema vist ei näinud.'] };
/* Hilisemad sõidud: üks lause laadimise ajal */
L.paadisRead = [
  'Rein loeb käo kukkumisi. Ta on jõudnud neljasajani.', 'Sina sõuad ja Rein räägib. Kui ta vait jääb, on serv lähedal.', 'Rein küsib, kas serva saaks jupikaupa müüa.',
  'Rein ütleb, et siin on meri odavam: ühe hinna eest saab öö ja päeva.', 'Rein vahetab poole peal mütsi. Öö jaoks on tal soojem.' ];
/* Surma järel teisel saarel */
(L.surmaread2 = L.surmaread2 && L.surmaread2.length ? L.surmaread2 : ['Sa jäid korraks magama. Terve sadam oli kade.']).push(
  'Kreet tõmbas. Lõng pidas.', 'Ingel ütleb: „Tõuse vaikselt. Kõrvaltoas ei magata.“', 'Uku vaatas, kuidas sa magasid. Ta ütleb, et tegid seda õigesti.', 'Järjekord ootas su ümber ja keegi ei trüginud.',
  'Köiemees magas selle maha.', 'Rein hoidis sinu kohta. Raha ta selle eest ei küsinud. Veel.', 'Truuta tahtis teada, kuidas oli. Sa ei osanud öelda.', 'Kägu luges sind kolm korda üle ja kukkus siis edasi.');

/* ############################## Kirjad ja paigutus ############################## */
const K = L.kirjad = L.kirjad || {}, P = L.paigutus = L.paigutus || [];
const kiri = (id, nimi, o, read) => { K[id] = { nimi, tekst: read.join('\n') }; const p = { ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }; for (const v of ['kui', 'hiljem']) if (o[v]) p[v] = o[v]; P.push(p); };

/* ---------- Loojasaar ---------- */
kiri('pulmakutse', 'Pulmakutse', { ala: 'kyla', koht: 'sild', p: 'pulmapaat', silt: 'Kiri paadi ninas', kui: { on: ['lopp'] }, hiljem: 1 }, [
  'KADAKA TÜTARDELE, KÕIGILE SEITSMELE.',
  'TULGE PULMA. TÄNA. PILLI MÄNGIB TAAVET. TANTSIME, KUNI PÄIKE LOOJUB.',
  'ILMA TEIETA EI LÕPETA.',
  'HILJA. MAIS 1708.']);
kiri('reinu_silt2', 'Silt poe karbi küljes', { ala: 'kyla', koht: 'pood', p: 'kast', silt: 'Silt karbi küljes', kui: { on: ['kai_tuttav'] }, hiljem: 1 }, [
  'OLEN PULMAS. RAHA PANE KARPI. MA TEAN HINDU.',
  'Silt ripub ka siis, kui Rein ise selle kõrval seisab.']);
kiri('rinnaplaat', 'Paruni rinnaplaat', { ala: 'rauakoda', koht: 'nimesaal', p: 'raudmees', silt: 'Paruni rinnaplaat', kui: { yl: 'seespool' }, hiljem: 1 }, [
  'Rinnaplaat ripub lahti nagu kapiuks. Väljaspool on suurelt REINHOLD.',
  'Seestpoolt on südame kohale, kui raud oli veel pehme, näpuga vajutatud üks nimi: CHARLOTTE.',
  'Kiri on väike ja kiire. Nii kirjutab see, kes kardab, et ei jõua.']);

/* ---------- Päevasaar ---------- */
kiri('jarjekord', 'Õhtu järjekord', { ala: 'sadam', koht: 'kai', p: 'jarjekorratahvel', silt: 'Tahvel kail', kui: { on: ['kai_tuttav'] } }, [
  'ÕHTU JÄRJEKORD. IGAÜHELE KOLM HINGETÕMMET.',
  'ENNE LAPSED, SIIS HAIGED, SIIS NEED, KES ÜTLEVAD, ET NEIL EI OLE VAJA.',
  'KES TRÜGIB, SEE ON TERVE JA LÄHEB LÕPPU.',
  'KÖIEMEES SAI JUBA.']);
kiri('vahiraamat', 'Tuletorni vahiraamat', { ala: 'tuletorn', koht: 'torn', p: 'kast', silt: 'Vahiraamat' }, [
  '12. MAI 1708. TUULT EI OLE. PAATE EI OLE.',
  'KELL KUUS LÄKS IDAS VALGEKS. ENNE KITSAS TRIIP, SIIS LAIEM. SERV ON SIRGE.',
  'TULD EI SÜÜDANUD. EI LÄINUD PIMEDAKS.',
  'Edasi on igal real sama kuupäev.']);
kiri('tunniplaan', 'Tunniplaan', { ala: 'kadakavali', koht: 'kool', p: 'tahvel' }, [
  'TUND ALGAB, KUI VARI ON KAHEKSA PEAL.',
  'TUND LÕPEB, KUI VARI ON KUUE PEAL.',
  'VAHEPEAL EI KÜSITA, KAUA VEEL.']);

/* ---------- Asjad, jutud kohtades ja tegelased ---------- */
P.push(
  { ala: 'kyla', id: 'paadi_jutt', valja: 'sadam', ise: 1, dialoog: 'paat_1', kui: { on: ['lopp'], ei: ['kai_tuttav'] } },
  { ala: 'sadam', id: 'kai_jutt', koht: 'kai', ise: 1, dialoog: 'kai_1', kui: { yl: 'pulm', etapp: 'charlotte', ei: ['kai_tuttav'] } },
  { ala: 'uustalu', id: 'idavarav', koht: 'rehi', p: 'rehevarav', tegu: 'kasuta', silt: 'Rehe idavärav', dialoog: 'idavarav', kui: { yl: 'pulm', etapp: 'varav' } },
  { ala: 'kadakavali', id: 'paikesekell', koht: 'kell', p: 'paikesekell', tegu: 'kasuta', silt: 'Päikesekell', dialoog: 'paikesekell', lipp: 'lapsed_koju', vari: 'Vari langeb mööda. Astu valguse poole.', kui: { yl: 'tund', etapp: ['plaan', 'kell'] } },
  { ala: 'kadakavali', id: 'tyhi_kivi', koht: 'kool', p: 'kivi', tegu: 'kasuta', silt: 'Viieteistkümnes kivi', tekst: 'Sa istud. Kivi on täpselt paras. Neliteist last vaatab tahvlit, et mitte sind vaadata.', kordub: 1, kui: { ei: ['lapsed_koju'] } },
  /* Kus tegelased seisavad. Rein on alati samal saarel kui kangelane: Koidu külas oma koha peal, siin kail. Kreet istub kõrtsi trepil, köiemees magab püsti kai otsas. */
  { ala: 'sadam', npc: 'koiemees', koht: 'kai' }, { ala: 'sadam', npc: 'uku', koht: 'kai' }, { ala: 'sadam', npc: 'rein', koht: 'kai' }, { ala: 'sadam', npc: 'hilja', koht: 'kirst' },
  { ala: 'sadam', npc: 'charlotte', koht: 'korts' }, { ala: 'sadam', npc: 'kreet', koht: 'korts' }, { ala: 'sadam', npc: 'ott', koht: 'sepikoda' }, { ala: 'sadam', npc: 'ingel', koht: 'ravi' }, { ala: 'sadam', npc: 'truuta', koht: 'ravi' },
  { ala: 'kadakavali', npc: 'koolmeister', koht: 'kool' }, { ala: 'uustalu', npc: 'tanel', koht: 'plats' }
);
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

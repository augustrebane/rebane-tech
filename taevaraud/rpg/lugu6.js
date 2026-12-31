'use strict';
/* Taevaraud, 12. peatükk „Peotäis liiva“ (rpg/MAAILM6.md): sammud, jutud, kirjad, asjad, boss, nimega koletised, koodeks ja ütlused. Tegevus on mandril, Eikellegi kõrtsis ja selle ümber juunis 1712.
   Kuju ja reeglid on failis lugu.js. Tekstid on ainult siin, kavandis neid ei korrata.
   LUKK. Kõik on funktsiooni L.peatykk12() sees ja lisandub tabelitesse alles siis, kui see kutsutakse: alade fail (osa 3) kutsub selle laadimisel. Kuni kutsujat ei ole, lõpeb lugu 11. peatükiga nagu enne. Teine kutse ei tee midagi.
   KEEL. Viimase sõna ütleb ainult boss.sona. Enne seda tohib seda, et inimesed ütlesid ennast ise maha, ainult aimata (hääl ukse taga, täpid mustandis); otse ei ütle seda keegi. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.lugu = R.lugu || {};
L.peatykk12 = () => {
if (L.ylesanded.liiv || !L.ylesanded.vask) return false;      // 12. peatükk algab sealt, kus 11. lõpeb
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), D = L.dialoogid, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };
const PEA12 = L.PEA[12] = 130000, KORV12 = L.KORV[12] = 38000, C = L.koodeks;

/* ---------- Tiitelkaart ---------- */
L.peatykid.push({ nr: 12, yl: 'liiv', nimi: 'Peotäis liiva',
  tekst: 'Ametnik luges kokku, kes katkust alles jäi. Raamatus on iga talu järel sama sõna.',
  kokkuvote: 'Kõik on raamatus sees ja kõik maksavad sügisel. Kõrtsis ei leia enam vaba kohta ja selle üle nuriseb igaüks suure mõnuga.' });

/* ---------- Eikellegi kõrtsi rahvas ---------- */
lisa('tegelased', {
  toomas: { nimi: 'Tühja-Toomas', amet: 'kõrtsmik', vanus: 48, ala: 'eikorts', koht: 'lett', teenused: ['pood'],
    kirjeldus: 'Peab tühja kõrtsi ja pühib iga päev põrandalt leivapuru. Ta arvab, et neid pudistab tuul.' },
  polemari: { nimi: 'Pole-Mari', amet: 'ravitseja', vanus: 57, ala: 'eikorts', koht: 'laud1', teenused: ['ravi'],
    kirjeldus: 'Paneb iga päev plaastri lauale, igaks juhuks. Hommikuks on see alati võetud.' },
  kaarel: { nimi: 'Keegi Kaarel', amet: 'voorimees', vanus: 39, ala: 'eikorts', koht: 'laud2', teenused: ['aidakast'],
    kirjeldus: 'Hoiab aidakasti võtit ja räägib hobusega. Hobune on ainus, kes vastab.' },
  eianna: { nimi: 'Ei-Anna', amet: 'pesunaine', vanus: 34, ala: 'eikorts', koht: 'laud3', teenused: [],
    kirjeldus: 'Istub kahe inimese laua ühes otsas ja hoiab teist otsa kinni.' },
  kirjamees: { nimi: 'Revident', amet: '', vanus: 0, ala: 'raamatukelder', koht: 'raamat', teenused: [], kunst: 'revident', kui: { voi: [{ yl: 'liiv', etapp: ['raamat', 'tagasi', 'jaanituli'] }, { on: ['peatykk12_labi'] }] },
    kirjeldus: 'Kirjutab ilusti ja aeglaselt. Klaasid kukkusid prillidel ammu eest, aga lugeda ta oskab.' }
});

/* ---------- Ülesanded ---------- */
lisa('ylesanded', {
  liiv: { nimi: 'Peotäis liiva', peatykk: 12, pea: 1, etapid: [
    { id: 'kersti', tekst: 'Räägi Kellata külas Pühapäeva-Kerstiga.', siht: { k: 'raagi', npc: 'kersti' } },
    { id: 'toomas', tekst: 'Mine Eikellegi kõrtsi ja räägi Tühja-Toomasega.', siht: { k: 'raagi', npc: 'toomas' } },
    { id: 'lauad', tekst: 'Vaata kõrtsis kolme lauda. Keegi seal ju sööb.', lyhi: 'Vaata kõrtsis kolme lauda.', siht: { k: 'leia', asi: 'yksik_laud', n: 3 } },
    { id: 'varav', tekst: 'Loe Tühja mõisa väravalt talude nimekirja.', siht: { k: 'loe', kiri: 'taludekiri' } },
    { id: 'kaev', tekst: 'Vaata mõisa õuel kaevu.', siht: { k: 'kasuta', obj: 'mark_kois' } },
    { id: 'mustand', tekst: 'Otsi kirjutuskambritest Revidendi mustand ja loe see läbi.', lyhi: 'Loe kirjutuskambris Revidendi mustandit.', siht: { k: 'loe', kiri: 'mustand' } },
    { id: 'uks', tekst: 'Koputa kirjutuskambri tagumisele uksele.', siht: { k: 'kasuta', obj: 'tagauks' } },
    { id: 'revident', tekst: 'Leia raamatukeldrist Revident. Pea vastu, ja kui ta küsib, siis mine tema kõrvale ja vasta.', lyhi: 'Leia raamatukeldrist Revident.', siht: { k: 'tapa', t: 'revident', n: 1 } },
    { id: 'raamat', tekst: 'Hoia Revidendile küünalt, kuni ta kirjutab.', siht: { k: 'kasuta', obj: 'suur_raamat' } },
    { id: 'tagasi', tekst: 'Räägi Eikellegi kõrtsis Tühja-Toomasega.', siht: { k: 'raagi', npc: 'toomas' } },
    { id: 'jaanituli', tekst: 'Mine kõrtsi taha jaanitule juurde.', siht: { k: 'kasuta', obj: 'jaanitule_aares' } } ],
    tasu: { xp: PEA12, taaler: 12500, ese: 'relv' } },
  kannud: { nimi: 'Kes jõi ära kaheksa kannu', peatykk: 12, andja: 'toomas', etapid: [
    { id: 'jaljed', tekst: 'Otsi kõrtsist kolm jälge, kuhu õlu kadus.', siht: { k: 'leia', asi: 'olle_jalg', n: 3 } },
    { id: 'toomas', tekst: 'Räägi Tühja-Toomasega.', siht: { k: 'raagi', npc: 'toomas' } } ],
    tasu: { xp: KORV12, taaler: 4000 } },
  pool: { nimi: 'Pool meest', peatykk: 12, andja: 'eianna', etapid: [
    { id: 'pertel', tekst: 'Leia Tühjast mõisast Pool-Pertel.', siht: { k: 'tapa', t: 'poolpertel', n: 1 } },
    { id: 'anna', tekst: 'Räägi Ei-Annaga.', siht: { k: 'raagi', npc: 'eianna' } } ],
    tasu: { xp: KORV12, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Ta ei ole kuri, ta tahab, et summa klapiks. Ta kirjutas üles täpselt seda, mida talle öeldi ---------- */
lisa('bossid', {
  revident: { nimi: 'Revident', ala: 'raamatukelder', kutsutakse: 'Revident', toeline: null, vihjed: [], kordus: 'peatykk12_labi',
    tekstEnne: '„Nimi. Talu. Mitu hinge.“',
    tekstHyyd: 'Ta kirjutab nime üles, vaatab seda valguse poole ja tõmbab maha.',
    tekstParast: 'Sulg jääb tindipotti. Ta tõmbab käega üle lehe ja vana liiv jookseb põrandale. Selle all on kõik read alles.',
    opetus: { kes: 'mina', tekst: 'Ta küsib, kas siin elab keegi. Lähen tema kõrvale ja vastan.' },
    sona: { kes: 'mina', tekst: '„Elame küll,“ ütled sa.' },
    jargud: [
      { nimi: 'Kirjutab', tekst: '„Kirjutan ainult seda, mida mulle öeldakse.“' },
      { nimi: 'Kaks rida', tekst: '„Üks rida on tühi ja teine ka. Kokku kaks tühja.“' },
      { nimi: 'Terve raamat', tekst: '„Uuesti. Algusest. Summa ei klapi.“' } ],
    voitluses: ['„Koputasin neljakümne kolmele uksele. Kolmkümmend kaheksa neist vastas.“', '„Aur käis korstnast. Seda ma juurde kirjutada ei tohi.“', '„Rukis on niidetud. Kelle poolt? Tühi rida.“', '„Mulle maksti ka rea pealt. Tühi rida maksab poole vähem.“'],
    tekstEnne2: '„Tuled maksma või vaidlema?“',
    voitluses2: ['„Kõrtsis on nüüd liiga palju rahvast. Pidin õues kirjutama.“', '„Kaks last on juurde sündinud! Mul sai leht otsa.“', '„Summa klapib. Kontrollin ikka.“'],
    tekstParast2: 'Ta kirjutab su päeva külaliseks ja paneb kuupäeva juurde. Liiva ta enam peale ei puista. Ootab, kuni kuivab.' }
});
lisa('nimegaKoletised', {
  poolpertel: { nimi: 'Pool-Pertel', t: 'kirjutaja', ala: 'tyhimois', koht: 'ait', kaasa: 'tindiplekk', kaaslased: [3, 5], lause: 'Ta kirjutab kahe käega kahte käsku. Parem käsi ei tea, mida vasak teeb.', tekst: 'Talu kirjutati üles poole adramaana ja peremees läks samasse ritta. Sellest ajast teeb ta kõike poolikult, ainult kirjutab topelt.' },
  kolmepitseri: { nimi: 'Kolme Pitseri Karel', t: 'pitser', ala: 'kirjakoda', koht: 'pitsrid', kaasa: 'tindiplekk', kaaslased: [2, 4], lause: 'Üks pitser kinnitab, teine kinnitab esimest ja kolmas on igaks juhuks.', tekst: 'Ametipoiss, kes pidi iga lehe kolm korda kinni lööma. Ühel õhtul jäi ta lehtede vahele ja keegi ei märganud vahet.' }
});

/* ---------- Nimega esemete lood (esemed ise tulevad osas 5: loot6.js). 1. osa saab leides, 2. ja 3. osa avab tegu ---------- */
lisa('esemed', {
  kubjakepp: ['Jäme sarapuust kepp. Ülemises otsas on hambajäljed.',
    'Kubjas näris seda siis, kui mõisnik rääkis. Välja ta midagi ei öelnud.',
    'Kes selle ees paigale jääb, saab valusamini. Kubjas ise nimetas seda järjekorra pidamiseks.'],
  tagauksekampsun: ['Hall kampsun, selja pealt kulunud, nagu oleks sellega palju vastu ust seistud.',
    'Tagauksest käis kolmkümmend aastat noori mehi, kes kedagi näha ei tahtnud. Kampsun oli kogu aeg üks ja sama.',
    'Kirja on kootud neli aeda ja kõigil on üks lipp puudu. Sealt sai läbi.'],
  mustandinurk: ['Paberinurk, millel on pool lauset: ÄRA.',
    'Ülejäänud leht kirjutati ilusti ümber. Nurk jäi kirjutaja tasku ja jätkas ise.',
    'Kui see kellegi ette maha panna, jääb ta mõtlema, mida ta parajasti ei tohi.'],
  liivatoos: ['Väike tinast toos, kaanes seitse auku. Raputades sahiseb.',
    'Liiv on pärit Eikellegi kõrtsi õuelt. Revident võttis peotäie, kui keegi ust lahti ei teinud.',
    'Enne kirja lõppu tuleb hetk paigal olla ja oodata. Siis on järgmine rida kõige kindlam.'] });

/* ---------- Kirjad ja asjad ---------- */
const kiri = (id, nimi, o, read) => { L.kirjad[id] = { nimi, tekst: read.join('\n') }; L.paigutus.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('taludekiri', 'Talude nimekiri', { ala: 'tyhimois', koht: 'varav', p: 'silt', silt: 'Nimekiri väraval' }, [
  'KÕRTS. TÜHI.',
  'KAEVU TALU. TÜHI.',
  'PERTLI TALU, POOL ADRAMAAD. TÜHI. PEREMEES: POOL.',
  'AIDAMEHE, PÄRNA JA TAGA-PÄRNA. TÜHI, TÜHI, TÜHI.',
  'ALL TEISE KÄEGA: KES SELLE PESU NÖÖRILE PANI?']);
kiri('mustand', 'Revidendi mustand', { ala: 'kirjakoda', koht: 'pult', p: 'kirjapult', silt: 'Mustand' }, [
  'KOPUTASIN. VASTATI. PANIN KIRJA, MIS VASTATI.',
  'IGA RIDA LÕPEB SÕNAGA TÜHI. IGA SELLISE SÕNA JÄREL ON VÄIKE TÄPP.',
  'LEHE SERVAL: TÄPP TÄHENDAB, ET UKSE TAGA HINGATI.',
  'TÄPPE KOKKU SADA KAKSTEIST.',
  'KÕIGE ALL: MIDA MA PEAN TEGEMA NENDEGA, KES HINGAVAD?']);
kiri('kortsiseinal', 'Kiri kõrtsi seinal', { ala: 'eikorts', koht: 'sein', p: 'kriidipakk', silt: 'Kriidiga kirjutatud sein' }, [
  'KES SIIN ISTUB, MAKSKU ÄRA.',
  'TEISE KÄEGA: SIIN EI ISTU KEEGI.',
  'KOLMANDAGA: KÜLL AGA ON SUPP HEA.',
  'NELJANDAGA: MULLE EI MAITSENUD.']);
const ETAPP = (...e) => ({ yl: 'liiv', etapp: e }), KANN = { yl: 'kannud', etapp: 'jaljed' };
L.paigutus.push(
  { ala: 'eikorts', id: 'laud_mari', koht: 'laud1', p: 'kortsilaud', v: 1, asi: 'yksik_laud', tegu: 'kasuta', silt: 'Laud akna all', dialoog: 'laud_mari', kui: ETAPP('lauad') },
  { ala: 'eikorts', id: 'laud_kaarel', koht: 'laud2', p: 'kortsilaud', v: 2, asi: 'yksik_laud', tegu: 'kasuta', silt: 'Laud ahju kõrval', dialoog: 'laud_kaarel', kui: ETAPP('lauad') },
  { ala: 'eikorts', id: 'laud_anna', koht: 'laud3', p: 'kortsilaud', v: 3, asi: 'yksik_laud', tegu: 'kasuta', silt: 'Laud ukse taga', dialoog: 'laud_anna', kui: ETAPP('lauad') },
  { ala: 'tyhimois', id: 'mark_kois', koht: 'kaev', p: 'kaev', tegu: 'kasuta', silt: 'Kaev', dialoog: 'mark_kois', kui: ETAPP('kaev') },
  { ala: 'kirjakoda', id: 'tagauks', koht: 'tagauks', p: 'yksikuks', tegu: 'kasuta', silt: 'Uks', dialoog: 'tagauks', kui: ETAPP('uks') },
  { ala: 'raamatukelder', id: 'suur_raamat', koht: 'raamat', p: 'suurraamat', tegu: 'kasuta', silt: 'Lahtine raamat', dialoog: 'suur_raamat', kui: ETAPP('raamat') },
  { ala: 'eikorts', id: 'jaanitule_aares', koht: 'tuli', p: 'jaanituli', tegu: 'kasuta', silt: 'Jaanituli', dialoog: 'jaanitule_aares', kui: ETAPP('jaanituli') },
  { ala: 'eikorts', id: 'jaanituli_parast', koht: 'tuli', p: 'jaanituli', tegu: 'kasuta', kordub: 1, silt: 'Jaanituli', kui: { on: ['peatykk12_labi'] }, tekst: 'Keegi lükkab sulle puupaku. Pakke on rohkem kui istujaid, aga neid tuleb juurde.' },
  { ala: 'eikorts', id: 'kann_aken', koht: 'aken', p: 'kann', v: 1, asi: 'olle_jalg', tegu: 'kasuta', silt: 'Kannud aknalaual', kui: KANN, tekst: 'Kolm tühja kannu, serval kolm eri suud. Üks on huulehabemega.' },
  { ala: 'eikorts', id: 'kann_kast', koht: 'kast', p: 'kann', v: 2, asi: 'olle_jalg', tegu: 'kasuta', silt: 'Kann hobusekaera sees', kui: KANN, tekst: 'Kaks kannu kaera sees peidus. Hobune vaatab mujale.' },
  { ala: 'eikorts', id: 'kann_kelder', koht: 'luuk', p: 'kann', v: 3, asi: 'olle_jalg', tegu: 'kasuta', silt: 'Kannud keldriluugil', kui: KANN, tekst: 'Kolm kannu ja põrandal kriidiga: „proovisin, ei ole veel valmis“. See on Toomase enda käekiri.' }
);

/* ################# Jutud ################# */
d('kersti_korv', 'kersti', { kui: { yl: 'liiv', etapp: 'kersti' }, tahtsus: 100 }, [
  ['kersti', 'Saatsin Eikellegi kõrtsi viis leiba. Korv tuli tagasi tühjalt ja poiss vandus, et seal ei ela kedagi.'],
  ['mina', 'Kes siis leivad võttis?'],
  ['kersti', 'Seda küsisin mina ka. Ta pani need lauale, keeras selja, ja kui ta ümber vaatas, oli üks juba lahti lõigatud.'],
  ['mina', 'Nägi ta nuga?'],
  ['kersti', 'Nuga nägi. Kätt ei näinud.'],
  ['kersti', 'Sealt käis kevadel läbi üks ametnik, suur raamat kaenlas. Pärast seda ei ole meile keegi sealt külla tulnud. Mine vaata. Leib ei ole minu mure, aga korvi põhi oli puhtaks lakutud.'] ]);
d('toomas_tuul', 'toomas', { kui: { yl: 'liiv', etapp: 'toomas' }, tahtsus: 100 }, [
  ['jutustaja', 'Kõrtsis lõhnab kapsasupp. Kõrtsmik pühib põrandat ja pühib ka sinu jalgade pealt.'],
  ['mina', 'Tere.'],
  ['toomas', 'Uks käis. Tuul.'],
  ['mina', 'Ma seisan sinu ees.'],
  ['toomas', 'Ja räägib ka. Juuni kohta kange tuul.'],
  ['toomas', 'Kevadest saadik ei käi siin kedagi. Keedan ikka terve paja suppi. Õhtuks on see läbi, sest supp aurab ära.'] ]);
d('laud_mari', 'jutustaja', { kui: { yl: 'liiv', etapp: 'lauad' }, tahtsus: 100 }, [
  ['jutustaja', 'Akna all sööb vana naine suppi. Tema kõrval pingil on kellegi teise labakindad.'],
  ['polemari', 'Vaikne siin. Ainult mina ja see sahin.'],
  ['mina', 'Mis sahin?'],
  ['polemari', 'Nagu keegi keeraks lehti. Siin ju ei ole kedagi, kes lugeda oskaks. Siin ei ole üldse kedagi.'] ]);
d('laud_kaarel', 'jutustaja', { kui: { yl: 'liiv', etapp: 'lauad' }, tahtsus: 100 }, [
  ['jutustaja', 'Ahju kõrval istub voorimees. Ta on seljaga Mari poole. Nende seljad peaaegu puutuvad kokku.'],
  ['kaarel', 'Hea koht. Selg on siin alati soe, ma ei teagi, millest.'],
  ['mina', 'Sinu taga istub inimene.'],
  ['kaarel', 'Hobune ütles sama. Aga hobune on rumal, ta tõmbab vankrit.'] ]);
d('laud_anna', 'jutustaja', { kui: { yl: 'liiv', etapp: 'lauad' }, tahtsus: 100 }, [
  ['jutustaja', 'Ukse taga on lauas kaks taldrikut. Ühes on supp. Teine on täpselt pooleni täis ja selle taga ei istu kedagi.'],
  ['eianna', 'Mees tuleb kohe. Pool on temast juba käinud.'],
  ['mina', 'Milline pool?'],
  ['eianna', 'See, kes sööb. Rääkiv pool jäi mõisa, sinna, kuhu nimekiri pandi. Vaata väravalt, kui sa lugeda oskad ja kui sind olemas on.'] ]);
d('mark_kois', 'jutustaja', { kui: { yl: 'liiv', etapp: 'kaev' }, tahtsus: 100 }, [
  ['jutustaja', 'Nimekirjas on Kaevu talu tühi. Köis on märg. Ämber on äsja üles vinnatud ja selle küljes on kuus eri suurusega sõrmejälge.'],
  ['mina', 'Kes siin vett käib võtmas?'],
  ['jutustaja', 'Kaevust vastab ainult su enda hääl, aga natuke liiga mitu korda.'],
  ['jutustaja', 'Tolmu sees on jäljed. Paljajalu, puukingad, üks kepp. Kõik lähevad üksteisest ümber, nagu teaksid jalad rohkem kui silmad.'],
  ['mina', 'Kellegi raamatus on siin viga.'] ]);
d('tagauks', 'jutustaja', { kui: { yl: 'liiv', etapp: 'uks' }, tahtsus: 100 }, [
  ['jutustaja', 'Uks seisab keset seina ja selle taga on ainult müür. Koputad kolm korda.'],
  ['toomas', 'Siin ei ole kedagi!'],
  ['jutustaja', 'See on Toomase hääl. Tema järel kostab veel üks ja siis terve rida, noori ja vanu, kõik läbi puu. Kõik ütlevad sama lause.'],
  ['mina', 'Need on alles. Ta võttis need kaasa.'],
  ['jutustaja', 'Siis jääb vaikseks. Kõige lõpuks sosistab keegi väike: „Kas ta läks ära?“'],
  ['jutustaja', 'Müüris ukse kõrval on trepp alla. Sealt kostab sule kraapimist.'] ]);
d('suur_raamat', 'jutustaja', { kui: { yl: 'liiv', etapp: 'raamat' }, tahtsus: 100 }, [
  ['kirjamees', 'Kõrts. Mitu hinge?'],
  ['mina', 'Neli. Ja hobune.'],
  ['kirjamees', 'Hobune läheb teise raamatusse. Ma tean ta nime, ta tutvustas ennast.'],
  ['jutustaja', 'Hoiad küünalt. Ta kirjutab, kuni küünal on sõrme pikkune, ja iga nime järel ootab ta, kuni tint ise kuivab.'],
  ['kirjamees', 'Sada kaksteist täppi. Sada kaksteist nime. Esimest korda jäi mul nullist midagi üle.'],
  ['jutustaja', 'Kõige alla kirjutab ta sinu. Ta ei küsi, kuidas seda kirjutatakse, ja sina ei paranda.'] ]);
d('toomas_tais', 'toomas', { kui: { yl: 'liiv', etapp: 'tagasi' }, tahtsus: 100 }, [
  ['toomas', 'Tere, tere! Oota, ma ei saa läbi. Mari, võta jalad vahekäigust ära!'],
  ['mina', 'Sa näed teda.'],
  ['toomas', 'Näen, ja ta võlgneb mulle neljakümne supi eest. Kaarel ka. Kolm kuud istusid nad siin ja mina kiitsin tuult.'],
  ['toomas', 'Ametnik koputas ja mina hüüdsin läbi ukse, et siin ei ole kedagi. Mari hüüdis ka. Kes kirjas on, see maksab. Mõtlesime, et oleme kavalad.'],
  ['mina', 'Sügisel tuleb nüüd maksta.'],
  ['toomas', 'Tuleb. Aga maksta on kergem, kui on, kellega koos kiruda. Mine taha õue, seal pannakse tuld üles.'] ]);
d('jaanitule_aares', 'jutustaja', { kui: { yl: 'liiv', etapp: 'jaanituli' }, tahtsus: 100, tegu: { lipp: 'peatykk12_labi' } }, [
  ['jutustaja', 'Tuld on näha kolme talu taha ja kolmest talust tullakse. Kõigil on kaasas midagi, mis sobib hästi õlle kõrvale.'],
  ['polemari', 'Kas sina istusidki kogu aeg minu selja taga?'],
  ['kaarel', 'Istusin. Sa norskad.'],
  ['eianna', 'Pertel, ulata kruus. Teise käega ka, sul on neid nüüd jälle kaks.'],
  ['jutustaja', 'Revident tuleb kõige hiljem ja jääb valguse serva seisma. Toomas vaatab teda natuke aega ja lükkab talle paku.'],
  ['jutustaja', 'Kõrtsi ukse taha kirjutab keegi kriidiga suure numbri. Väikesed poisid loevad öö otsa üle ja iga kord tuleb rohkem.'] ]);

/* Kõrvallood */
d('toomas_kannud', 'toomas', { kui: { on: ['peatykk11_labi'], yl: 'liiv', etapp: ['varav', 'kaev', 'mustand', 'uks', 'revident'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'kannud' } }, [
  ['toomas', 'Kaheksa kannu õlut kadus ühe õhtuga. Tühjast majast!'],
  ['mina', 'Võib-olla jõi keegi ära.'],
  ['toomas', 'Tuul jälle. Tuul, kui sa juba siin puhud, siis vaata üle, kuhu mu kannud said. Mina siit leti tagant ära ei lähe, muidu varastab keegi leti ka.'] ]);
d('toomas_kannud_lopp', 'toomas', { kui: { yl: 'kannud', etapp: 'toomas' }, tahtsus: 60 }, [
  ['mina', 'Kolm kannu jõid külalised. Kaks peitis hobune.'],
  ['toomas', 'Ja ülejäänud kolm?'],
  ['mina', 'Need olid sinu enda proovid.'],
  ['toomas', 'Tuul teab liiga palju.'],
  ['jutustaja', 'Ta paneb letile raha, keerab selja ja ootab. Kui raha on kadunud, noogutab ta rahulolevalt.'] ]);
d('anna_pool', 'eianna', { kui: { yl: 'liiv', etapp: ['varav', 'kaev', 'mustand', 'uks', 'revident'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'pool' } }, [
  ['eianna', 'Meie talu on pool adramaad. Ametnik kirjutas samasse ritta ka mehe. Nüüd käib kodus pool Pertelit, sööb poole supist ja läheb poole jutu pealt ära.'],
  ['mina', 'Ja teine pool?'],
  ['eianna', 'See kirjutab mõisas. Kahe käega korraga, sest töö tuleb ju tervelt ära teha.'],
  ['eianna', 'Too ta koju. Ma ei taha paremat meest. Ma tahan tervet.'] ]);
d('anna_pool_lopp', 'eianna', { kui: { yl: 'pool', etapp: 'anna' }, tahtsus: 60 }, [
  ['mina', 'Ta pani mõlemad suled käest.'],
  ['eianna', 'Ma tean. Taldrik sai tühjaks. Terve taldrik!'],
  ['jutustaja', 'Pingi teises otsas kriuksub laud ja keegi ütleb lause lõpu, mille ta kevadel pooleli jättis.'],
  ['eianna', 'Nii et tema arust oli kapsas soolane. Kolm kuud ootasin ma seda kuulda.'],
  ['jutustaja', 'Ta annab sulle kolm taevaraua kildu. Nende peal seisis seni pool sängi, et see viltu ei vajuks.'] ]);

/* ---------- Ütlused: 12 on ka 11. peatüki järel kehtiv number (lugu5.js), read lisanduvad sinna; 13 pärast seda ---------- */
{ const T = L.jutudPeatykis = L.jutudPeatykis || {}, U = {
  ell: { 13: ['Mandril loeti inimesed üle. Mina loen silmuseid. Mõlemal juhul tuleb lõpuks üks puudu ja siis leiad selle varrukast.'] },
  laas: { 13: ['Tinast toos, seitse auku. Kena töö. Mina oleksin teinud kuus, siis jätkub liiva kauemaks.'] },
  viiu: { 13: ['Pole-Mari saatis mulle plaastreid. Vastu tahab ta teada, kas neid ka keegi näeb.'] },
  holst: { 13: ['Kirikuraamatus on neil kõik nimed ilusti sees. Keegi ei tulnud minu käest küsima. Olen natuke solvunud.'] },
  rein: { 13: ['Kui ametnik siia tuleb, siis mind ei ole. Mind ei ole ka homme. Kaupa võib uksest sisse anda.'] },
  kylanaine: { 13: ['Meil on ka üks laud, kus supp ise ära kaob. Aga ma tean, kelle laps see on.'] },
  miina: { 13: ['Miina on peidus. Ta hüüab laua alt, et siin ei ole Miinat.'] },
  priidik: { 13: ['Sada kaksteist inimest tuli tagasi, ilma et keegi oleks ära käinud. Rehkendan seda veel.'] },
  kroot: { 13: ['Tantsisin jaanitule ümber kellegagi, keda kevadel ei olnud. Tantsib hästi, astub ainult varvastele.'] },
  aadu: { 13: ['Üks uks keset seina, taga müür. Hinged olid head. Tegin talle toa ka taha.'] },
  els: { 13: ['Tere hommikust! Kõrtsist tuli viis korvi tagasi, kõik täis.'] },
  madle: { 13: ['Magasin jaaniööl. Teised lubasid minu eest üleval olla.'] },
  kersti: { 12: ['Ma ei maini seda korvi rohkem. Aga see oli hea korv.'], 13: ['Kõrtsist tuldi tänama. Neli inimest, üks hobune ja minu korv.', 'Jaanipäev on ainus püha, millel sobib tolmune olla.'] },
  joosep: { 13: ['Kõrtsi poisid tahtsid kiigele. Lugesin nad enne üle. Üheksa. Siis veel ühe.'] },
  toomas: { 12: ['Kummaline tuul. Paneb raha letile ja võtab kauba ära. Las puhub.', 'Pühin ja pühin. Tühjas majas tekib puru kõige rohkem.'], 13: ['Istu, kui kohta leiad. Ma ütlen seda esimest korda elus tõsiselt.', 'Jagasin supi täpselt ära. Aurab palju vähem, kui ma arvasin.'] },
  polemari: { 12: ['Panen plaastri siia. Tühja see ei lähe, siin ei lähe midagi tühja.', 'Tahaks kellegagi rääkida. Kahju, et kedagi ei ole.'], 13: ['Neljakümne supi võlg. Maksan plaastrites.', 'Ma ei norska. Küsi kelle käest tahad. Kaareli käest ära küsi.'] },
  kaarel: { 12: ['Aidakast on lahti. Võta ja pane, mina ei näe.', 'Hobune ütleb, et sul on sõbralik nägu. Millega ta seda ütleb, seda ma ei tea.'], 13: ['Vedasin mõisast ära terve koorma tühje lehti. Raske koorem.', 'Hobune sai ka raamatusse. Nüüd ootab ta, et teda nimepidi kutsutaks.'] },
  eianna: { 12: ['See koht on kinni. Pool kohast.', 'Pese kahe eest ja kuiva saab pool. Nii see on.'], 13: ['Ta räägib nüüd terve õhtu. Terve! Ma ei teadnudki, et tal nii palju öelda on.', 'Kudusin talle teise kinda ka juurde.'] }
}; for (const id in U) { const q = T[id] = T[id] || {}; for (const p in U[id]) q[p] = (q[p] || []).concat(U[id][p]); } }

/* ---------- Koodeks ---------- */
const T3 = [1, 25, 75], o = (id, nimi, tapmisi, a, b, c) => { C.olendid[id] = { nimi, tekst: [a, b, c], tapmisi }; };
o('kirjutaja', 'Kirjutaja', T3,
  'Kõhn mees, pult seljas. Kirjutab püsti seistes, kõndides ja vahel ka magades.',
  'Neile maksti rea pealt. Mida lühem sõna, seda rohkem ridu päevas. Kõige lühem sõna oli „tühi“.',
  'Astu ringist välja, enne kui liiv peale läheb, ja jäta teised sisse. Kui sa teda kirjutamise ajal lööd, jääb käsk tema enda alla.');
o('tindiplekk', 'Tindiplekk', T3,
  'Hüppab lehelt lehele. Pärast ei saa keegi aru, mis seal enne kirjas oli.',
  'Iga plekk oli kunagi mõni nimi, mille peal sulg liiga kauaks seisma jäi.',
  'Ükski käsk ei jää neile pähe. Meelita nad ringi ja nad eksivad ise ära.');
o('pitser', 'Pitser', T3,
  'Suur vahapitser kahel jalal. Kuhu ta hüppab, seal on asi otsustatud.',
  'Jäljes on kiri, mida saab lugeda ainult peegelpildis: „Nii jääb“.',
  'Tema jälg käsib paigal seista. Seisa siis vagusi ja löö. Tema peab edasi hüppama ja eksib.');
o('revident', 'Revident', [0, 1, 1],
  'Käis talust tallu ja luges elavaid. Seltsiks oli tal ainult raamat.',
  'Ta kuulis iga ukse taga hingamist. Raamatus oli lahter surnutele ja lahter elavatele. Hingajatele lahtrit ei olnud.',
  'Käsk, mille ta kirjutab, kehtib ka talle. Kui ta küsib, kas siin elab keegi, siis ära löö. Mine kõrvale ja vasta.');
Object.assign(C.paigad, {
  eikorts: { nimi: 'Eikellegi kõrts', tekst: 'Kahe tee ristis. Pajas keeb supp, pingid on soojad ja kõrtsmik on kindel, et kedagi ei ole.' },
  tyhimois: { nimi: 'Tühi mõis', tekst: 'Uksed on laudadega kinni ja okstel ripuvad paberid. Aknast vaadates on toad tolmused, aga tooliistmed mitte.' },
  kirjakoda: { nimi: 'Kirjutuskambrid', tekst: 'Pikad puldid, tindikatlad ja nurkades liivahunnikud. Siin sai kõik ilusasti ümber kirjutatud ja sellega oligi asi tehtud.' },
  raamatukelder: { nimi: 'Raamatukelder', tekst: 'Riiulid laeni ja põrandal üks lahtine raamat. Selle lehte pööratakse kahe käega ja joostes.' }
});
Object.assign(C.sundmused, {
  hingeloendus: { nimi: 'Elavad loetakse üle', aeg: 'Kevad 1712', alates: 11, kui: { voi: [{ yl: 'liiv', etapp: ['kaev', 'mustand', 'uks', 'revident', 'raamat', 'tagasi', 'jaanituli'] }, { on: ['peatykk12_labi'] }] }, tekst: 'Pärast katku saadeti ametnik talust tallu kirja panema, kes on alles ja kui palju neilt maksu saab. Raamatusse sai elavaid palju vähem, kui neid oli.' },
  ukselause: { nimi: 'Neljakümne kolme ukse lause', aeg: 'Kevad 1712', alates: 12, tekst: 'Kõik ütlesid sama lause läbi kinnise ukse, igaüks iseenda pärast. Kõik arvasid, et ainult nemad on nii kavalad.' }
});
C.inimesed.kirjamees = { nimi: 'Revident', lood: [{ alates: 12, tekst: 'Kirjutas üles täpselt seda, mida talle öeldi, ja täpiga seda, mida ta kuulis. Täpid päästsid kõik ära.' }] };
C.inimesed.toomas = { nimi: 'Tühja-Toomas', lood: [{ alates: 12, tekst: 'Pidas kolm kuud täis kõrtsi ja kurtis tuulele, et kedagi ei käi. Tuul maksis talle selle aja jooksul ausalt kõige eest.' }] };
C.inimesed.polemari = { nimi: 'Pole-Mari', lood: [{ alates: 12, tekst: 'Ravis inimesi, keda ta ei näinud. Plaastrid kadusid laualt ja selle järgi teadis ta, et kuskil läheb kellelgi paremini.' }] };
C.inimesed.kaarel = { nimi: 'Keegi Kaarel', lood: [{ alates: 12, tekst: 'Hoidis kolm kuud selga soojas võõra inimese vastas. Nüüd istub ta samas kohas ja nägu on teisel pool.' }] };
C.inimesed.eianna = { nimi: 'Ei-Anna', lood: [{ alates: 11, kui: { on: ['pool_labi'] }, tekst: 'Kattis laua kahele ka siis, kui teisest oli alles ainult pool. Nuriseb nüüd, et mees räägib liiga palju, ja laseb tal rääkida.' }] };
return true;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

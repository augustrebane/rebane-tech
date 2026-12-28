'use strict';
/* Taevaraud, teise saare 8. peatükk „Peotäis tuhka“ ja lõpp: tegelased, sammud, boss, kirjad, paigutus, jutud, kolm lõppu ja ütlused pärast lõppu.
   Paarilised on lugu2.js ja lugu2-dialoogid.js (kuju ja reeglid on seal kirjas): see fail ainult lisab kirjeid nende tabelitesse. Olendid, paigad ja sündmused on failis lugu2-koodeks.js, esemete lood failis lugu2-esemed.js.
   Kõik laused on failis rpg/MAAILM2.md („Järk 3“) sõna-sõnalt samad (võrdleb f6-lugu.js): muuda alati mõlemat. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), loend = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const D = L.dialoogid = L.dialoogid || {}, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };

/* ---------- Tegelased. Koit on boss; sammude tuba (magab) ja vastus (küsib) ajal ning pärast lõppu võidetuna istub ta lävel tegelasena. Jaagup jõuab kaile, kui ta on Seisjate teel üles äratatud ---------- */
const KOIT = { voi: [{ yl: 'tuhk', etapp: ['tuba', 'vastus'] }, { on: ['lopp2'], ei: ['lopp2_kutsu'] }] };      // pärast lõppu nii kaua, kui teda ei ole veel nimepidi hüütud (boss peab enne magama jääma: maailm2-tuhk.js, bossina)
lisa('tegelased', {
  koit: { nimi: 'Koit', amet: '', vanus: 0, ala: 'lavi', koht: 'lavi', teenused: [], kui: KOIT, kirjeldus: '' },
  jaagup: { nimi: 'Jaagup', amet: 'Uku isa', vanus: 34, ala: 'sadam', koht: 'kai', teenused: [], kunst: 'unetu', kui: { on: ['seisja7_koju'] },
    kirjeldus: 'Läks ust kinni panema ja jõudis kõige kaugemale. Puhub pajupilli.' }
});

/* ---------- Tiitelkaart ---------- */
(L.peatykid = L.peatykid || []).push(
  { nr: 8, yl: 'tuhk', nimi: 'Peotäis tuhka',
    tekst: 'Õhtul matab perenaine söed tuha alla, et hommikul oleks, mida puhuda. Päevasaarel tuhka ei ole. Siin ei ole miski lõpuni põlenud.',
    kokkuvote: 'Ta ei tahtnud kellelegi kurja. Ta jättis tule põlema sellele, kes ei olnud veel koju jõudnud.' });

/* ---------- Ülesanded ---------- */
const PEA8 = (L.PEA || [])[8] || 55000, KORV8 = (L.KORV || [])[8] || 18000;
lisa('ylesanded', {
  tuhk: { nimi: 'Peotäis tuhka', peatykk: 8, pea: 1, etapid: [
    { id: 'truuta', tekst: 'Palu Truutal unejutt lõpuni rääkida.', siht: { k: 'raagi', npc: 'truuta' } },
    { id: 'tuhk', tekst: 'Küsi Koidu Tiiult potitäis tuhka.', siht: { k: 'raagi', npc: 'kylanaine' } },
    { id: 'seisjad', tekst: 'Ärata Seisjate teel oma varjuga seitse kullatud inimest.', siht: { k: 'leia', asi: 'seisja', n: 7 } },
    { id: 'tellimus', tekst: 'Loe Laternakojas seppade tellimust.', siht: { k: 'loe', kiri: 'tellimus' } },
    { id: 'lavi', tekst: 'Mine Lävele.', siht: { k: 'joua', ala: 'lavi' } },
    { id: 'koit', tekst: 'Pea Lävel vastu, kuni Koit jääb sinu varjus magama. Kui ta silmad vajuvad kinni, seisa tema ja ukse vahel paigal.', lyhi: 'Pea Lävel vastu, kuni Koit jääb sinu varjus magama.', siht: { k: 'tapa', t: 'koit', n: 1 } },
    { id: 'tuba', tekst: 'Astu üle läve ja vaata tuppa.', siht: { k: 'loe', kiri: 'kaks_voodit' } },
    { id: 'vastus', tekst: 'Vasta tema küsimusele.', siht: { k: 'lipp', lipp: 'lopp2' } } ],
    tasu: { xp: PEA8, taaler: 6000, ese: 'u:seisjasaapad' } },
  homme: { nimi: 'Homme on sünnipäev', peatykk: 8, andja: 'uku', etapid: [
    { id: 'isa', tekst: 'Ärata Seisjate teel kõige kaugem seisja, Uku isa.', siht: { k: 'kasuta', obj: 'seisja7' } },
    { id: 'uku', tekst: 'Räägi sadamas Ukuga.', siht: { k: 'raagi', npc: 'uku' } } ],
    tasu: { xp: KORV8, tooraine: { taevas: 3 } } },
  joon: { nimi: 'Kriidijoon', peatykk: 8, andja: 'truuta', etapid: [
    { id: 'ingel', tekst: 'Küsi Ingelilt, miks Truuta voodi ümber on kriidijoon.', siht: { k: 'raagi', npc: 'ingel' } },
    { id: 'kreet', tekst: 'Räägi Kreedaga.', siht: { k: 'raagi', npc: 'kreet' } },
    { id: 'tagasi', tekst: 'Räägi Ingeliga uuesti.', siht: { k: 'raagi', npc: 'ingel' } } ],
    tasu: { xp: KORV8, ese: 'u:pimelatern' } },
  varjukaup: { nimi: 'Vari müüb paremini', peatykk: 8, andja: 'rein', etapid: [
    { id: 'vari', tekst: 'Räägi kail Reinu varjuga.', siht: { k: 'kasuta', obj: 'reinu_vari' } },
    { id: 'rein', tekst: 'Räägi Reinuga.', siht: { k: 'raagi', npc: 'rein' } } ],
    tasu: { xp: KORV8, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Viimase sõna ütleb kangelane ise (kes: 'mina'); selleks on vaja ainult tuhka potis, ja selleta Lävele ei jõua ---------- */
lisa('bossid', {
  koit: { nimi: 'Koit', kutsutakse: 'Koit', toeline: null, vihjed: [], kordus: 'lopp2',
    tekstEnne: '„Astu eest, palun. Sa seisad valguse ees. Ta ei näe teed.“',
    tekstHyyd: '„Jah, kohe,“ ütleb Koit ja vaatab sinust mööda, mere poole.',
    tekstParast: 'Ta magab istudes, selg vastu uksepiita. Käsi on ikka ukse peal, nagu hoitakse seda kellegi jaoks lahti.',
    opetus: { kes: 'mina', tekst: 'Ta silmad vajuvad kinni. Seisa tema ja ukse vahel ja ära liigu.' },
    sona: { kes: 'mina', kui: { on: ['tuhk_potis'] }, tekst: '„Aitab,“ ütled sa. „Ma aitan.“' },
    jargud: [
      { nimi: 'Koputaja', tekst: '„Ma koputan enne. Nii on viisakas.“' },
      { nimi: 'Laternamees', tekst: '„Heledamaks. Kui ta on kaugel, peab olema heledam.“' },
      { nimi: 'Magamata', tekst: '„Ma ei maga. Ma ei maga. Ma ainult …“' } ],
    voitluses: ['„Sa tõid pimedust sisse. Pühi jalad.“', '„Kuula. … Ei, see oli tuul.“', '„Supp on soe. Ta jõuab sooja supi peale.“', '„Ma küsisin igalt uksest. Kõik ütlesid, et ei sega.“'],
    tekstEnne2: '„Ma nägin unes, et ma ei maganud.“',
    voitluses2: ['„Kas see oli uks? … Ei, see oli tuul.“', '„Pühi jalad. Põrand on pestud.“', '„Natuke veel.“'],
    tekstParast2: 'Ta keerab teise külje ja magab edasi.' }
});

lisa('nimegaKoletised', {
  viimanesell: { nimi: 'Viimane sell', t: 'laternakratt', ala: 'laternakoda', koht: 'praak', lause: '„Meister ütles, et ma ootaksin, kuni jahtub,“ ütleb ta. Vorm on ikka tuline.', tekst: 'Ta oli kolmandat päeva õpipoiss. Meister läks vormi vaatama ja ütles: oota, kuni jahtub. Päike ei jahtunud. Ta ootas ausalt.' },
  kaheksas: { nimi: 'Kaheksas seisja', t: 'kullatu', ala: 'seisjad', koht: 'valge', lause: 'Seitse läksid ust kinni panema. Tema läks vaatama, miks seitse tagasi ei tulnud.', tekst: 'Taskus oli tal nimekiri: seitse nime ja iga nime taga küsimärk. Enda nime ta sinna ei kirjutanud. Ta arvas, et läheb ainult korraks.' }
});
{ const H = L.hyydnimed; if (H && H.inimesemoodi && !H.inimesemoodi.includes('kullatu')) H.inimesemoodi.push('kullatu'); }

/* ############################## Kirjad ja paigutus ############################## */
const K = L.kirjad = L.kirjad || {}, P = L.paigutus = L.paigutus || [];
const kiri = (id, nimi, o, read) => { K[id] = { nimi, tekst: read.join('\n') }; P.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('tellimus', 'Tellimus', { ala: 'laternakoda', koht: 'vorm', p: 'suurvorm', silt: 'Tellimus vormi küljes' }, [
  'TELLIMUS LATERNAKOJALE.',
  'ÜKS LATERN. SUUR. KULLAST, ET EI VÄSIKS.',
  'NIME EI OLE VAJA, SEE EI OLE TEMA.',
  'SAATA IGAL HOMMIKUL ÜLE MERE. KUI KEEGI TULEB VASTU, ÖELDA, ET SUPP ON SOE.']);
kiri('praagid', 'Praakide leht', { ala: 'laternakoda', koht: 'praak', p: 'silt', silt: 'Silt praakide juures' }, [
  'ESIMENE: LIIGA TASANE.',
  'TEINE: TULI NÄGU PEALE. NII EI TOHI, TA EHMUB.',
  'KOLMAS: LÄKS ISE MINEMA JA TULI ÜKSI TAGASI.',
  'NELJAS: TUMM, AGA TEAB TEED. SOBIB.',
  'VIIS JA KUUS JÄÄVAD IGAKS JUHUKS.']);
kiri('sormuseleht', 'Leht kivi all', { ala: 'seisjad', koht: 'sormused', p: 'sormusekivi' }, [
  'JAAK LÄKS. SÕRMUS ON SIIN.',
  'MARI LÄKS VAATAMA, KUHU JAAK JÄI.',
  'PEETER LÄKS MARI JÄREL, VÕTTIS LEIVA KAASA.',
  'EDASI ON IGAÜKS KIRJUTANUD ENNAST ISE. VIIMANE RIDA: LÄHEN KORRAKS. JAAGUP.']);
kiri('kaks_voodit', 'Kaks voodit', { ala: 'lavi', koht: 'voodid', p: 'supilaud' }, [
  'Üks voodi on tegemata. Teine on tehtud ja tekk on nurgast tagasi pööratud, nagu tehakse siis, kui keegi jõuab hilja.',
  'Voodite vahel on pink ja pingil kaks kaussi. Ühel on taldrik peal, et supp ära ei jahtuks.']);
kiri('ukse_kiri', 'Kiri ukse kohal', { ala: 'lavi', koht: 'lavi', p: 'koduuks' }, [
  'Ukse kohale on lõigatud kaks nime.',
  'Üks on KOIT.',
  'Teine on käega siledaks kulunud. Koht on kolme tähe laiune.']);
kiri('kolde_kiri', 'Kiri kolde kohal', { ala: 'lavi', koht: 'kolle', p: 'toakolle' }, [
  'UNUSTA UNI, TULETA TULI.',
  'Nii öeldi pulmas noorikule, kui talle koldevalve üle anti. Kauaks, seda ei öeldud.']);

/* Seisjad ärkavad ainult varjus nagu päikesekell; iga asi kannab ka oma lippu (kohtade laused failis maailm2-tuhk.js). Koit küsib ise, kui toas on ringi vaadatud. Reinu vari seisab kail algusest peale, jutt tuleb kõrvallooga */
const SEISAB = 'Kuld on soe ega kuule. Astu valguse poole, siis langeb su vari peale.';
P.push(
  { ala: 'seisjad', id: 'seisja1', koht: 'esimene', p: 'seisja', v: 1, asi: 'seisja', tegu: 'kasuta', silt: 'Seisja', lipp: 'seisja1_koju', vari: SEISAB, tekst: 'Käsi vajub silmade eest alla. „Kuus sammu,“ ütleb mees ja vaatab koju tagasi. „Jõudsin ma vähe.“' },
  { ala: 'seisjad', id: 'seisja2', koht: 'esimene', p: 'seisja', v: 2, asi: 'seisja', tegu: 'kasuta', silt: 'Seisja', lipp: 'seisja2_koju', vari: SEISAB, tekst: '„Uks on ikka lahti,“ ütleb naine. „Las keegi teine nüüd.“ Ta läheb poole kiiremini, kui tuli.' },
  { ala: 'seisjad', id: 'seisja3', koht: 'leib', p: 'seisja', v: 4, asi: 'seisja', tegu: 'kasuta', silt: 'Seisja', lipp: 'seisja3_koju', vari: SEISAB, tekst: 'Mees katsub leiba. See on pehme. „Lõunaks jõuan,“ ütleb ta.' },
  { ala: 'seisjad', id: 'seisja4', koht: 'valge', p: 'seisja', v: 3, asi: 'seisja', tegu: 'kasuta', silt: 'Seisja', lipp: 'seisja4_koju', vari: SEISAB, tekst: 'Kuld läheb kortsu nagu paber. Vanamees haigutab, tükk aega, ja seab siis sammud koju.' },
  { ala: 'seisjad', id: 'seisja5', koht: 'koer', p: 'seisja', v: 1, asi: 'seisja', tegu: 'kasuta', silt: 'Mees ja koer', lipp: 'seisja5_koju', vari: SEISAB, dialoog: 'seisja_koer' },
  { ala: 'seisjad', id: 'seisja6', koht: 'valge', p: 'seisja', v: 2, asi: 'seisja', tegu: 'kasuta', silt: 'Seisja', lipp: 'seisja6_koju', vari: SEISAB, tekst: '„Ma ainult puhkasin silmi,“ ütleb naine. Rätik on tal silmade ees ja ta ei võta seda enne ära, kui seljaga valguse poole on.' },
  { ala: 'seisjad', id: 'seisja7', koht: 'isa', p: 'seisja', v: 1, asi: 'seisja', tegu: 'kasuta', silt: 'Kõige kaugem seisja', lipp: 'seisja7_koju', vari: SEISAB, tekst: 'Mees vaatab pajupilli oma peos. „Kas Uku juba magab?“ küsib ta ja hakkab enne vastust minema.' },
  { ala: 'sadam', id: 'reinu_vari', koht: 'kai', p: 'reinuvari', tegu: 'kasuta', silt: 'Reinu vari', dialoog: 'rein_vari', kui: { yl: 'varjukaup', etapp: 'vari' } },
  ...['sulge', 'anna'].map(v => ({ ala: 'lavi', id: 'koit_kysib_' + v, koht: 'voodid', ise: 1, dialoog: 'koit_' + v, kui: { yl: 'tuhk', etapp: 'vastus', on: ['lopp_' + v] } })),
  { ala: 'lavi', id: 'koit_kysib_ytle', koht: 'voodid', ise: 1, dialoog: 'koit_punane', kui: { yl: 'tuhk', etapp: 'vastus', on: ['lopp_ytle'] } },
  { ala: 'lavi', npc: 'koit', koht: 'lavi', kui: KOIT }, { ala: 'sadam', npc: 'jaagup', koht: 'kai', kui: { on: ['seisja7_koju'] } }
);

/* ################# 8. peatükk: Peotäis tuhka ja teise saare lõpp #################
   Valiku tegu lopp2 avab lõpu vaate (liides-ekraanid.js) nagu esimese saare tegu lopp. koit_ytle on AINUS koht teisel saarel, kus keelatud sõna olla võib: selle jutuni jõuab ainult see, kes on seda juba ise öelnud (lipp lopp_ytle).
   Kui tuli on maha maetud, on Truuta läinud: pooleli jäänud kriidijoone ja sünnipäeva lõpetavad jutud ingel_latern ja uku_hiljem. */
d('truuta_lopuni', 'truuta', { kui: { yl: 'tuhk', etapp: 'truuta', on: ['truuta_tuttav'] }, tahtsus: 100 }, [
  ['mina', 'Räägi unejutt lõpuni.'],
  ['truuta', 'Ükskord ei tulnud ta koju. Tuli jäeti põlema, et ta tee leiaks. Ja siis …'],
  ['jutustaja', 'Truuta vaatab lakke. Kõrvaltoas jääb sosin vait.'],
  ['truuta', 'Sina räägi edasi. Mina olen väsinud.'],
  ['mina', 'Siis maeti tuli ikkagi tuha alla.'],
  ['truuta', 'Millise tuha? Meil põleb kolm aastat ja pange põhi on puhas. Küsi sealt, kus midagi on lõpuni põlenud.'] ]);
d('tiiu_tuhk', 'kylanaine', { kui: { yl: 'tuhk', etapp: 'tuhk', ei: ['halg_labi'] }, tahtsus: 100, tegu: { lipp: 'tuhk_potis' } }, [
  ['mina', 'Mul on vaja potitäit tuhka.'],
  ['kylanaine', 'Süte matmiseks? Võta pealt, see on peenem.'],
  ['mina', 'Seal ei ole kolm aastat tuld maha pandud.'],
  ['kylanaine', 'Siis on nad väga väsinud. Mata madalalt. Hommikul on hea, kui on, mida puhuda.'] ]);
d('tiiu_pott', 'kylanaine', { kui: { yl: 'tuhk', etapp: 'tuhk', on: ['halg_labi'] }, tahtsus: 100, tegu: { lipp: 'tuhk_potis' } }, [
  ['mina', 'Mul on vaja potitäit tuhka.'],
  ['kylanaine', 'Süte matmiseks? Võta see. Reinu halust, seesama pott. Ta käis seda tagasi küsimas, ma ei andnud.'],
  ['mina', 'Neli aastat ta seal põles. Siin sai tunniga valmis.'],
  ['kylanaine', 'Nojah. Siin oli tal ju, millal lõpetada. Võta pealt, see on peenem.'] ]);
d('koit_sulge', 'koit', { kui: { yl: 'tuhk', etapp: 'vastus', on: ['lopp_sulge'], ei: ['lopp2'] }, tahtsus: 100 }, [
  ['jutustaja', 'Sa vaatad tuppa. Selja taga küsitakse: „Kas ta tuli?“'],
  ['koit', 'Kolm aastat ta hüüdis. Nüüd on vait. Siis on ta juba teel.'],
  ['koit', 'Supp on soe. Ma ei söönud enne, muidu peab tema üksi sööma.'],
  ['jutustaja', 'Ta vaatab sulle otsa ja ootab. Sina pead vastama.'] ],
  [{ t: 'Ei. Matame tule tuha alla.', tegu: { lopp2: 'mata' } }, { t: 'Veel mitte.', tegu: { lopp2: 'jata' } }, { t: 'Hüüa teda nimepidi.', tegu: { lopp2: 'kutsu' } }, { t: 'Ma mõtlen veel.' }]);
d('koit_anna', 'koit', { kui: { yl: 'tuhk', etapp: 'vastus', on: ['lopp_anna'], ei: ['lopp2'] }, tahtsus: 100 }, [
  ['jutustaja', 'Sa vaatad tuppa. Selja taga küsitakse: „Kas ta tuli?“'],
  ['koit', 'Igal hommikul läheb siit mööda üks vana. Hüüab mind nimepidi. Küsisin temalt ka. Ta ei olnud kedagi näinud.'],
  ['koit', 'Pakkusin talle suppi. Ta vaatas kaua seda teist kaussi ja läks siis edasi.'],
  ['jutustaja', 'Ta vaatab sulle otsa ja ootab. Sina pead vastama.'] ],
  [{ t: 'Ei. Matame tule tuha alla.', tegu: { lopp2: 'mata' } }, { t: 'Veel mitte.', tegu: { lopp2: 'jata' } }, { t: 'Hüüa teda nimepidi.', tegu: { lopp2: 'kutsu' } }, { t: 'Ma mõtlen veel.' }]);
d('koit_punane', 'koit', { kui: { yl: 'tuhk', etapp: 'vastus', on: ['lopp_ytle'], ei: ['lopp2'] }, tahtsus: 100 }, [
  ['jutustaja', 'Sa vaatad tuppa. Selja taga küsitakse: „Kas ta tuli?“'],
  ['koit', 'Igal õhtul läheb seal taga midagi punast mööda. See teeb tule tuhmiks. Panin puid juurde.'],
  ['mina', 'Sa vaatasid talle otsa.'],
  ['koit', 'Kellele?'],
  ['jutustaja', 'Ta vaatab sulle otsa ja ootab. Sina pead vastama.'] ],
  [{ t: 'Ei. Matame tule tuha alla.', tegu: { lopp2: 'mata' } }, { t: 'Veel mitte.', tegu: { lopp2: 'jata' } }, { t: 'Hüüa teda nimepidi.', viib: 'koit_ytle' }, { t: 'Ma mõtlen veel.' }]);
d('koit_ytle', 'koit', { alam: 1 }, [
  ['mina', 'Eha.'],
  ['koit', 'Eha. … Nii lühike. Selle oleks võinud ka üle läve öelda.'] ],
  [{ t: 'Hüüa teda.', tegu: { lopp2: 'kutsu' } }]);
d('koit_veel', 'koit', { kui: { on: ['lopp2'], ei: ['lopp2_kutsu', 'lopp_ytle'] }, tahtsus: 100 }, [
  ['jutustaja', 'Koit istub lävel, selg vastu piita. Silmad on kinni, aga ta kuulab.'],
  ['koit', 'Sa tulid tagasi. Kas sa tead nüüd, kuidas teda hüüti?'] ],
  [{ t: 'Hüüa teda nimepidi.', tegu: { lopp2: 'kutsu' } }, { t: 'Veel mitte.' }]);
d('koit_veel_punane', 'koit', { kui: { on: ['lopp2', 'lopp_ytle'], ei: ['lopp2_kutsu'] }, tahtsus: 100 }, [
  ['jutustaja', 'Koit istub lävel, selg vastu piita. Silmad on kinni, aga ta kuulab.'],
  ['koit', 'Sa tulid tagasi. Sa teadsid juba siis midagi. Ma nägin.'] ],
  [{ t: 'Hüüa teda nimepidi.', viib: 'koit_ytle' }, { t: 'Veel mitte.' }]);
d('charlotte_8', 'charlotte', { kui: { on: ['peatykk7_labi', 'charlotte_tuttav'], ei: ['lopp2'] }, tahtsus: 40, yks: 1 }, [
  ['charlotte', 'Mais 1708 läks mu mees öösel välja, labidas õlal. Küsisin, kuhu. Ta ütles: kulla järele.'],
  ['mina', 'Ja teie?'],
  ['charlotte', 'Mina andsin talle kindad, et käed ära ei külmetaks. Hommikuks oli idas valge triip.'],
  ['charlotte', 'Kolm aastat olen ma arvanud, et neil kahel asjal ei ole omavahel midagi tegemist.'],
  ['jutustaja', 'Ta kustutab tahvlilt ühe rea ja kirjutab sama rea uuesti.'] ]);
d('uku_8', 'uku', { kui: { on: ['peatykk7_labi', 'uku_tuttav'], ei: ['lopp2'] }, tahtsus: 39, yks: 1 }, [
  ['uku', 'Kui uks kinni läheb, siis on pime.'],
  ['mina', 'Kas sa kardad pimedat?'],
  ['uku', 'Ma ei mäleta. Ma olin siis veel laps.'] ]);
d('hilja_8', 'hilja', { kui: { on: ['peatykk7_labi'], ei: ['lopp2'] }, tahtsus: 40, yks: 1 }, [
  ['hilja', 'Ma kuulsin, et sa lähed sinna. Ukse juurde. Ära räägi kohe, seisa enne natuke, siis ta näeb, et sa ei kiirusta.'],
  ['hilja', 'Minul oleks siis kergem olnud.'] ]);
d('seisja_koer', 'jutustaja', { tahtsus: 60 }, [
  ['jutustaja', 'Koer haistab sinu varju ja tõuseb. Siis tõuseb mees.'],
  ['jutustaja', '„Ma läksin ainult vaatama,“ ütleb mees. Koer on teda kolm aastat kodu poole vaadanud.'],
  ['jutustaja', 'Nad lähevad. Koer ees, mees järel, ja kumbki ei jookse.'] ]);
d('uku_homme', 'uku', { kui: { on: ['peatykk7_labi', 'uku_tuttav'], ei: ['lopp2'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'homme' } }, [
  ['uku', 'Homme on mul sünnipäev. Saan seitse. Isa läks enne ust kinni panema ja lubas pajupilli kaasa tuua.'],
  ['mina', 'Millal ta läks?'],
  ['uku', 'Täna. Kõik ütlevad, et ammu. Aga täna on ju ikka täna.'],
  ['uku', 'Ta on kõige kaugemal. Ta käib väga suurte sammudega.'] ]);
d('uku_homme_lopp', 'uku', { kui: { yl: 'homme', etapp: 'uku', ei: ['lopp2'] }, tahtsus: 60 }, [
  ['jutustaja', 'Kai serval istub mees ja puhub pajupilli. Hääl on nagu pardil.'],
  ['uku', 'Ta ütles, et hakkas kohe tagasi tulema.'],
  ['jaagup', 'Ma pidin ukse kinni panema. Ei jõudnud. Selle asemel tulin koju.'],
  ['jutustaja', 'Uku mõtleb järele.'],
  ['uku', 'Ust saab teine ka panna. Isa ei saa.'],
  ['uku', 'Näe, võta. Need kivid leidsin ma siis, kui sind ootasin. Kolm tükki, taevast.'] ]);
d('uku_hiljem', 'uku', { kui: { on: ['lopp2', 'uku_tuttav'], ei: ['homme_labi'] }, tahtsus: 60, tegu: { lopeta: 'homme' } }, [
  ['uku', 'Ma sain seitse. Isa tegi pilli ka, see häälitseb nagu part. Sina ta üles äratasid.'],
  ['uku', 'Need kivid on sulle. Kolm tükki, taevast. Ma hoidsin neid sünnipäevani.'] ]);
d('truuta_joon', 'truuta', { kui: { on: ['peatykk7_labi', 'truuta_tuttav'], ei: ['lopp2'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'joon' } }, [
  ['truuta', 'Ingel tõmbas mu voodi ümber kriidijoone. Võõras vari ei tohi üle minna.'],
  ['mina', 'Mispärast?'],
  ['truuta', 'Et õhtu siia ei jõuaks. Mul endal on ammu õhtu. Ma olen seitsekümmend kaheksa.'],
  ['truuta', 'Räägi sina temaga. Mind ta ei kuula. Mina olen ainult ema.'] ]);
d('ingel_joon', 'ingel', { kui: { yl: 'joon', etapp: 'ingel', ei: ['lopp2'] }, tahtsus: 60 }, [
  ['mina', 'Miks voodi ümber on kriidijoon?'],
  ['ingel', 'Kui õhtu tuleb, siis ta läheb. Ma ütlesin selle ise välja: õhtuni ta ei ela.'],
  ['ingel', 'Siis koputati ja küsiti, ega valgus sega. Mis sina oleksid öelnud?'],
  ['mina', 'Tema on valmis.'],
  ['ingel', 'Mina ei ole. Mina istun siin üksi, kui ta läheb.'] ]);
d('kreet_joon', 'kreet', { kui: { yl: 'joon', etapp: 'kreet', ei: ['lopp2'] }, tahtsus: 60 }, [
  ['mina', 'Ingel ei saa emast lahti lasta. Ta kardab, et jääb üksi istuma.'],
  ['jutustaja', 'Kreet vaatab oma lahtist kätt.'],
  ['kreet', 'Ma tulen kaasa. Mul on nüüd käed vabad.'] ]);
d('ingel_joon_lopp', 'ingel', { kui: { yl: 'joon', etapp: 'tagasi', ei: ['lopp2'] }, tahtsus: 60 }, [
  ['jutustaja', 'Kreet istub juba voodi kõrval ja koob sukka. Truuta vaatab, kuidas see kasvab.'],
  ['mina', 'Kreet jääb siia.'],
  ['jutustaja', 'Ingel vaatab ema, siis Kreeta. Siis pühib ta kriidijoone jalaga laiali ega ütle midagi.'],
  ['truuta', 'Nii. Nüüd on toas ruumi.'],
  ['truuta', 'Voodi all on latern. Seal hoian ma natuke pimedat. Võta kaasa, mul seda varsti enam vaja ei ole.'] ]);
d('ingel_latern', 'ingel', { kui: { on: ['lopp2', 'ingel_tuttav'], ei: ['joon_labi'] }, tahtsus: 60, tegu: { lopeta: 'joon' } }, [
  ['jutustaja', 'Voodi on tehtud. Põrandal on kriidijoon ja Ingel seisab selle peal.'],
  ['ingel', 'Voodi all oli latern. Ta ütles, et see on sulle. Seal sees on natuke pimedat.'],
  ['ingel', 'Mul on seda nüüd endal ka.'] ]);
d('rein_kaup', 'rein', { kui: { saar: 2, on: ['peatykk7_labi'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'varjukaup' } }, [
  ['rein', 'Ta ei ole kinni. Ta kaupleb.'],
  ['mina', 'Kes?'],
  ['rein', 'Minu vari. Seisab kail ja on vait. Täna on ta müünud kolm asja, mina ühe, ja see toodi tagasi.'],
  ['rein', 'Mine küsi, mida ta tahab. Minuga ta ei räägi. Vanasti ei rääkinud ka, aga siis ma ei pannud seda tähele.'] ]);
d('rein_vari', 'jutustaja', { kui: { yl: 'varjukaup', etapp: 'vari' }, tahtsus: 60 }, [
  ['jutustaja', 'Vari seisab kail, kast süles. Ta ei ütle midagi. Ta hoiab kätt ees.'],
  ['jutustaja', 'Sa paned pihku ühe taalri. Käsi jääb lahti.'],
  ['jutustaja', 'Vari lööb õhus midagi pooleks, nagu leiba, ja näitab kai poole. Seal seisab Rein ja teeb näo, et vaatab merd.'] ]);
d('rein_kaup_lopp', 'rein', { kui: { saar: 2, yl: 'varjukaup', etapp: 'rein' }, tahtsus: 60 }, [
  ['mina', 'Ta tahab poolt.'],
  ['rein', 'Poolt! Mille eest? … Ta müüs kolm.'],
  ['jutustaja', 'Rein laob raha kahte hunnikusse. Ühe paneb ta tasku, teise maha oma jalgade ette.'],
  ['rein', 'Pooleks. Nagu Priiduga.'],
  ['jutustaja', 'Vari tuleb tagasi. Ta käib nüüd Reinust pool sammu eespool.'],
  ['rein', 'Võta kolm kivi ka. Tema müüs. Mina kingin, muidu läheb jälle arvutamiseks.'] ]);

/* ---------- Teise saare lõpud: valik jutust koit_sulge, koit_anna, koit_punane (või hiljem koit_veel). Rida: [kes, tekst, tingimus]. Lipud pärast valikut: lopp2 (väärtus on lõpu id) ja lopp2_<id>.
   Read valib R.lugu.lopuRead(K, id, osa), epiloogi R.lugu.epiloog2(K, id). „kutsu“ küsib sõna, kui lipp lopp_ytle puudub; vale on tavaline vastus, parast tuleb ainult ühe sõna peale. {nimi} on lõpus „anna“ kangelase endine nimi. ---------- */
L.lopud2 = {
  mata: {
    nimi: 'Matame tule tuha alla', valik: 'Räägi talle tõtt.', selgitus: 'Õhtu tuleb kõigile korraga. Kelleltki enam ei küsita.',
    read: [
      ['mina', 'Ei. Ta ei tulnud.'],
      ['mina', 'Ta magab. Ma panin ukse ise kinni.', { on: ['lopp_sulge'] }],
      ['koit', 'Kas tal on seal soe?', { on: ['lopp_sulge'] }],
      ['mina', 'On.', { on: ['lopp_sulge'] }],
      ['mina', 'See vana, kes hommikuti mööda läheb, on tema. Ta ei mäleta.', { on: ['lopp_anna'] }],
      ['koit', 'Ta ütles mulle tere.', { on: ['lopp_anna'] }],
      ['mina', 'See punane on tema. Sinu tuli paistab talle silma ja ta ei leia ust.', { on: ['lopp_ytle'] }],
      ['koit', 'Ja mina panin iga kord puid juurde.', { on: ['lopp_ytle'] }],
      ['koit', 'Aga kui ta ükskord tuleb ja siin on pime?'],
      ['mina', 'Siis ta koputab.'],
      ['jutustaja', 'Sa annad talle poti. Ta matab söed ise, peotäie kaupa. Viimase söe kohal jääb käsi natukeseks seisma.'],
      ['koit', 'Ma panen ainult korraks silmad kinni.'],
      ['jutustaja', 'Kägu jääb poole hüüde pealt vait. Siis hakkab laulma ööbik.'] ],
    epiloog: [
      ['jutustaja', 'Õhtu tuleb kogu saarele korraga. Uustalus võetakse kingad jalast. Valvemäel lastakse alla kakskümmend kirstu ja Aadam näitab, kust kinni võtta.'],
      ['jutustaja', 'Truuta räägib unejutu lõpuni. Uku juba magab.'],
      ['jutustaja', 'Hommikul ei ärka neliteist inimest ja Truuta on nende seas. Kõik teised ärkavad, ka need, kelle sina magama panid.'],
      ['jutustaja', 'Koitu ei ärata keegi. Tuld puhuvad nüüd inimesed, kordamööda, proua Charlotte\'i nimekirja järgi.'],
      ['jutustaja', 'Loojasaarel tuleb esimene lumi. Vahel jääb hommik hiljaks. „Täna oli Reinu kord,“ ütlevad inimesed kaevu juures.'],
      ['jutustaja', 'Üks magab seal, teine siin. Vahepeal on meri.', { on: ['lopp_sulge'] }],
      ['jutustaja', 'Igal hommikul läheb {nimi} sellest uksest mööda, kikivarvul, sest sees magatakse.', { on: ['lopp_anna'] }],
      ['jutustaja', 'Igal õhtul istub keegi trepil ega koputa. Ta on harjunud ootama.', { on: ['lopp_ytle'] }],
      ['jutustaja', 'Uku hammas tuleb ära. Ta viskab selle ahju taha. „Hiir, hiir, säh sulle luuhammas, anna mulle raudhammas.“ Kulda ta ei küsi.'] ],
    pealkiri: 'Esimene lumi' },
  jata: {
    nimi: 'Veel mitte', valik: 'Ära ütle talle midagi.', selgitus: 'Tuli jääb põlema. Kes tahab õhtut, sellel on sinu vari ja paat.',
    read: [
      ['jutustaja', 'Sa avad suu ja paned selle jälle kinni.'],
      ['mina', 'Veel mitte.'],
      ['koit', 'Noh. Tee on pikk.'],
      ['jutustaja', 'Ta paneb puid juurde ja pöörab teises voodis teki nurga uuesti tagasi.'],
      ['koit', 'Ega valgus sind ei sega?'],
      ['mina', 'Ei sega.'],
      ['jutustaja', 'Alles siis kuuled sa, mida sa ütlesid.'] ],
    epiloog: [
      ['jutustaja', 'Kes tahab õhtut, astub läbi sinu varju ja istub paati. Koit seisab lävel ja tõstab tule kõrgemale, et nad teed näeksid.'],
      ['jutustaja', 'Loojasaarel tõuseb Tühjades taludes kolmest korstnast suits.'],
      ['jutustaja', 'Truuta istub Koidu küla õunapuu all ja vaatab, kuidas pimedaks läheb. Hommikul on Elli seinal üks kinnas rohkem.'],
      ['uku', 'Ta ootab ikka veel.'],
      ['jutustaja', 'Öösiti on idas sirge valge triip. See ei lähe laiemaks ega kitsamaks.'] ],
    pealkiri: 'Veel mitte' },
  kutsu: {
    nimi: 'Hüüa teda nimepidi', valik: 'Hüüa teda nimepidi.', selgitus: 'Koit ei mäleta, kuidas teda hüüti. Sina pead seda ise teadma.',
    kysimus: '„Ma ei hüüdnud teda kunagi nimepidi. Nüüd ei mäleta ma seda isegi. Kuidas teda hüüti?“', vale: '„Ei. See ei olnud tema.“', parast: '„Ei. See tuleb pärast teda.“', tyhi: 'Ta ootab. Tee on pikk.',
    abi: [ // pärast 3. ja 6. valet vastust
      '„See oli ukse kohal, minu nime kõrval,“ ütleb ta. „Kolm tähte. Ma silusin neid iga kord, kui mööda läksin, ja nüüd on koht sile.“',
      '„Hommikul olen mina,“ ütleb ta. „Õhtul oli tema. Inimesed teavad seda sõna. Nad seisid sellega ukse ees.“' ],
    read: [
      ['jutustaja', 'Sa ütled selle. Koit kordab.', { ei: ['lopp_ytle'] }],
      ['koit', 'Nii lühike. Selle oleks võinud ka üle läve öelda.', { ei: ['lopp_ytle'] }],
      ['jutustaja', 'Ta matab söed ise tuha alla ja hüüab üle mere, nagu hüütakse kedagi sööma.'],
      ['jutustaja', 'Idas läheb pimedaks. Kägu jääb poole hüüde pealt vait.'],
      ['jutustaja', 'Siis tuleb läänest teine valgus, punane, ja see kõnnib. Lävel jääb ta seisma.'],
      ['koit', 'Astu edasi. Üle läve ei teretata.'],
      ['jutustaja', 'Supp on veel soe.'] ],
    epiloog: [
      ['jutustaja', 'Haud läheb lahti seestpoolt. Vana Päikesega tuleb kaasa seitse inimest, kõige väiksem hoiab tal käest. Paadisillal seob Jaen paadi kinni. Ühe sõlmega.', { on: ['lopp_sulge'] }],
      ['vanapaike', 'Hoidsin seda puhtana.', { on: ['lopp_anna'] }],
      ['jutustaja', 'Ta annab su nime tagasi. See on veel soe.', { on: ['lopp_anna'] }],
      ['ell', 'Nii. Seal sa oledki.', { on: ['lopp_anna'] }],
      ['jutustaja', 'Õhtu tuleb kogu saarele korraga. Uustalus võetakse kingad jalast. Valvemäel lastakse alla kakskümmend kirstu ja Aadam näitab, kust kinni võtta.'],
      ['jutustaja', 'Truuta räägib unejutu lõpuni ja jääb magama. Hommikul ta ei ärka.'],
      ['jutustaja', 'Hommikul äratatakse Koitu. Esimest korda. Nimepidi.'],
      ['jutustaja', 'Vana Päike käib jälle ise madalalt üle maa ja hüüab kõiki nimepidi. Kuldne latern jääb varna.'],
      ['jutustaja', 'Kõige lühemal ööl on taevas hommikuni punane. Siis seisavad nad lävel mõlemad korraga.'],
      ['jutustaja', 'Uku hammas tuleb ära. Ta viskab selle ahju taha. „Hiir, hiir, säh sulle luuhammas, anna mulle raudhammas.“ Kulda ta ei küsi.'] ],
    pealkiri: 'Kaks voodit' }
};
/* Epiloogi lisaread: kõrvalloo lipp ja lause; ainult lõppudes, kus õhtu tuleb */
L.epiloogiRead2 = [
  { kui: { on: ['joon_labi'] }, rida: ['jutustaja', 'Ingel hoidis ühest käest ja Kreet teisest. Kriiti ei ole põrandal enam näha.'] },
  { kui: { on: ['homme_labi'] }, rida: ['jutustaja', 'Uku saab seitse. Isa puhub pajupilli ja kõik ütlevad, et väga ilus. Uku ei paranda neid.'] },
  { kui: { on: ['varjukaup_labi'] }, rida: ['jutustaja', 'Reinu vari kaupleb nüüd ka öösel. Rein magab ja saab poole.'] },
  { kui: { on: ['kott_labi'] }, rida: ['jutustaja', 'Jupp istub Ingeli ukse ees, tühi kott põlvedel. Ta ootab hommikut, et sellesse valgust panna.'] },
  { kui: { on: ['uni_labi'] }, rida: ['jutustaja', 'Öökoopa suul on hommikul ainult kolm paari kingi. Nende ninad on koopa poole ja keegi ei tõsta neid ümber.'] },
  { kui: { on: ['tund_labi'] }, rida: ['jutustaja', 'Neliteist last läheb kella peale kooli. Tahvlil on uus peatükk.'] } ];

/* Rea tingimus */
const kehtib = (K, r) => { const l = (K && K.edu && K.edu.lipud) || {}, k = r[2]; return !k || (loend(k.on).every(f => l[f]) && !loend(k.ei).some(f => l[f])); };
const nimega = (K, r) => [r[0], r[1].replace(/\{nimi\}/g, (K && K.edu && K.edu.antudNimi) || (K && K.nimi) || '———')];
/* Read kohe pärast valikut (osa 'read') või epiloog koos kõrvallugude jälgedega (enne viimast rida; lõpus „jata“ neid ei ole) */
L.lopuRead2 = (K, id) => L.lopud2[id].read.filter(r => kehtib(K, r)).map(r => nimega(K, r));
L.epiloog2 = (K, id) => { const e = L.lopud2[id].epiloog.filter(r => kehtib(K, r)), lisa = id === 'jata' ? [] : L.epiloogiRead2.filter(q => L.sobib(K, q.kui)).map(q => q.rida); return e.slice(0, -1).concat(lisa, e.slice(-1)).map(r => nimega(K, r)); };
/* Mida Koit vastab sõnale, mille mängija kirjutas: 'oige', 'parast' (sõna, mis tuleb pärast teda) või 'vale' */
const PARAST = ['hämarik'];
L.nimeVastus2 = s => (L.nimeKontroll(s) ? 'oige' : PARAST.includes(String(s == null ? '' : s).toLowerCase().replace(/[^\p{L}]/gu, '')) ? 'parast' : 'vale');

/* ---------- Ütlused ---------- */
/* Kuni lõpuni: Jaagup on kail kohe, kui ta on üles äratatud */
lisa('jutud', { jaagup: ['Kolm aastat olin ühel jalal. Jalad arvavad ikka, et ma lähen.', 'Uku küsis, kas uks oli ilus. Ma ei jõudnud nii lähedale.'] });
/* Pärast teise saare lõppu. ohtu: lõpud mata ja kutsu; jata: tuli jäi põlema; kyla: Loojasaarel lõpu id järgi. Päevasaarel asendavad need kõik varasemad jutud */
L.jutudLopp2 = {
  ohtu: {
    charlotte: ['Järjekorda enam ei ole. Kirjutasin tahvlile hinnad.', 'Lükkasin kapi akna eest ära. Selgus, et seal on aken.'],
    ott: ['Õhtul panen haamri käest. Esimesel õhtul ei uskunud käsi seda.', 'Laev on hea katus. Nüüd on näha ka, kust tähed läbi paistavad.'],
    hilja: ['Kirstus on viis vööd alles. Neid ma ei müü.', 'Tanu ma pähe ei pannud. Tanel ütles, et juuksed on ka ilusad. Aeglaselt ütles.'],
    kreet: ['Kampsun sai valmis. Otil on nüüd kaks sooja asja.', 'Truuta sukk jäi ühe silma pealt pooleli. Las jääb.'],
    ingel: ['Kõrvaltuba on vait. Ma kuulan ikka.', 'Laps magab, haiged magavad. Ma ei tea, mida ravitseja öösel teeb.'],
    uku: ['Pime on suurem, kui ma mäletasin.', 'Ma sain eile seitse. Hambaid on üks vähem, nii et kokku on sama palju.'],
    jaagup: ['Panen õhtul ukse kinni. Ainult enda oma.', 'Uku ütleb, et pill häälitseb nagu part. Part ei ole veel midagi öelnud.'],
    rein: ['Müün nüüd küünlaid. Õhtul on hind teine.', 'Padjad toodi kõik tagasi. Nüüd küsitakse tekki.'],
    koolmeister: ['Tund lõpeb nüüd kell kuus. Hommikul tulevad nad ise tagasi. Seda ma plaani ei pannud.', 'Koduseks tööks jäi magada. Kõik said hakkama.'],
    tanel: ['Pühkisin rehe ära. Tolmu oli ühe öö jagu.', 'Tantsin vahel. Vähem kui enne ja mitte üksi.'],
    ebba: ['Hommikul otsib igaüks oma kingi. Selline müra. Kuulan seda hea meelega.'],
    jupp: ['Töö sai otsa. Jupp istub. Istumine on ka töö.', 'Kotis on nüüd pime. Jupp hoiab selle alles, kui kellelgi hommikul vaja.'],
    koiemees: ['… las ta tuleb … ma püüan kinni …', 'Köiemees magab pikali. Köis on kõrval keras.'] },
  jata: {
    charlotte: ['Järjekord käib edasi. Kes teie varju ei jõua, läheb paati.', 'Kes ei taha minna, sellele ma ei ütle midagi. Ma tean, kuidas see on.'],
    ott: ['Paat viib õhtuks üle mere ja toob hommikuks tagasi. Magan Laasi juures. Norskame ühes taktis.', 'Taon naelu mõlemale poole. Seal pool kuluvad nad ära.'],
    hilja: ['Käisime Taneliga Loojasaarel pimedas. Istusime poe ees. Midagi ei juhtunud. Väga ilus oli.'],
    kreet: ['Koon tekki. Pool on valge jaoks, pool pimeda jaoks. Keskel on kõige soojem.'],
    ingel: ['Ta läks paati ise. Pani käe vette ja ütles, et see on jahe.'],
    uku: ['Ta ootab ikka veel. Ma viisin talle kausi tagasi.', 'Homme saan ma seitse. Isa ütles, et sõidame selleks üle mere, seal tuleb homme kohale.'],
    jaagup: ['Vaatan vahel ida poole. Tema tõstab tuld, mina tõstan mütsi.'],
    rein: ['Sinna on pilet odav. Tagasi on kallis. Nii läheb igal pool.'],
    koolmeister: ['Tund lõpeb siis, kui paat läheb. Keegi ei jää hiljaks.'],
    tanel: ['Rehi on tühi ja valge. Käin vahel seal seismas. Tantsima ei hakka.'],
    ebba: ['Mõni läheb nüüd paati, kingad käes. Ma ütlen, et pangu jalga.'],
    jupp: ['Valgust on ikka veel. Töö, mis ei lõpe! Jupp on rahul.'],
    koiemees: ['… kas keegi tuleb … tuleb küll …'] },
  kyla: {
    mata: {
      ell: ['Hommik jäi hiljaks. Siim ütles, et oli Reinu kord. Rein ütles, et oli Siimu kord.'],
      laas: ['Tuli esimene lumi. Ääsi ees sulab see enne, kui maha jõuab.'],
      viiu: ['Lumi on puhas töö. Kõik jäljed on näha.'],
      holst: ['Kirjutasin: esimene lumi. Mullu ma seda rida ei leidnud.'],
      kylanaine: ['Kui neil seal tuli ükskord ära kustub, siis meil süsi on. Potti tagasi ma ei küsi.'] },
    jata: {
      ell: ['Truuta istus siin ühe õhtu. Kudusin talle kinda. Teist ta ei tahtnud.'],
      laas: ['Ott käib siin magamas. Hommikul on kaks haamrit ja üks takt.'],
      viiu: ['Võõraid on palju ja kõik tahavad ainult magada. Nii lihtsaid haigeid ei ole mul olnud.'],
      holst: ['Kirjutan üles, kes paadist tulid. Ja kes tagasi läksid. Teine rida on lühem.'],
      kylanaine: ['Kolmel korstnal Tühjades taludes on suits. Viisin neile ämbri ja panin leiva peale.'] },
    kutsu: {
      ell: ['Ta läks mööda ja ütles mulle tere. Nimepidi.'],
      laas: ['Soe tuli näkku ja läks üle mere. Ütlesin head õhtut. Vist vastati.'],
      viiu: ['Õhtul ei koputanud keegi. Kõik seisid õues.'],
      holst: ['Kirjutasin üles, mis kell pimedaks läks. Nii ilusat rida ei ole mul ammu olnud.'],
      kylanaine: ['Katan ikka kolm taldrikut rohkem. Eile tuli kaks.'] } }
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

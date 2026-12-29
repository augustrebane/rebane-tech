'use strict';
/* Taevaraud, teise saare dialoogid ja lühikesed jutud.
   Paariline on lugu-dialoogid.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Jutud on failis MAAILM2.md sõna-sõnalt samad (võrdleb f6-lugu.js kavand): muuda alati mõlemat.
   Tähtsus: 100 põhilugu, 70 esimene kohtumine, 60 kõrvallugu jätkub, 42 kõrvallugu algab, 40 muu.
   Tegu mine: 'ylesoit' viib paigast paika (täidab vestluse aken). Tingimus saar: 1 | 2 ütleb, kummal saarel see jutt käib: Rein on mõlemal. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const D = L.dialoogid = L.dialoogid || {};
const d = (id, npc, o, read, valikud) => {
  const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud;
  if (q.alam && !q.kui) q.kui = { on: ['_alam'] };                       // seda lippu ei panda kunagi: alamdialoog ei tule ise ette
};
/* Rein ja Jupp on mõlemal saarel. Nende vanadel juttudel saart ei ole ja need tuleksid ette ka Päevasaarel (kõrvallugu lõpeks Viiu sauna kõrval), seega käivad need siit alates ainult Loojasaarel. */
for (const id in D) if ((D[id].npc === 'rein' || D[id].npc === 'jupp') && !D[id].alam && !(D[id].kui && D[id].kui.saar)) D[id].kui = Object.assign({ saar: 1 }, D[id].kui);
const EI_VEEL = [{ t: 'Sõuame.', tegu: { mine: 'ylesoit' } }, { t: 'Ma ei ole veel valmis.' }];

/* ================= Koidu küla paadisild: esimene minek (paigutus paadi_jutt) ================= */
d('paat_1', 'jutustaja', { kui: { on: ['lopp'], ei: ['kai_tuttav'] }, tahtsus: 100 }, [
  ['jutustaja', 'Silla ääres on võõras paat. Vööris on kaks kaske, lehed küljes. Väljas on november.'],
  ['rein', 'Tuli ise, idast. Õlu vahutab ja leib on soe. Ma katsusin.'],
  ['rein', '„Hilja.“ Seda ma näen ise ka. Kiri on kolm ja pool aastat vana, aga leib on tänane. Sellele ei oska ma hinda panna.'],
  ['ell', 'Kadaka tüdrukuid ei ole enam. Aga kui kutsutakse, siis keegi läheb.'] ],
  [{ t: 'Astu paadi juurde.', viib: 'paat_ytle', kui: { on: ['lopp_ytle'] } }, { t: 'Astu paadi juurde.', viib: 'paat_pilt', kui: { ei: ['lopp_ytle'] } }]);
d('paat_pilt', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Miina pistab sulle pihku kivitüki. Punast joont ei ole. Mere kohal on kollane laik ja see on kandiline.'],
  ['rein', 'Päike on ümmargune, lapsuke.'],
  ['jutustaja', 'Miina raputab pead.'] ],
  [{ t: 'Istu paati.', viib: 'paat_sulge', kui: { on: ['lopp_sulge'], ei: ['lopp_anna'] } }, { t: 'Istu paati.', viib: 'paat_anna', kui: { on: ['lopp_anna'] } }]);
d('paat_sulge', 'jutustaja', { alam: 1 }, [
  ['rein', 'Jaeni paati ma ei puutu. Kolm sõlme. Läheme sellega, mis tuli.'],
  ['jutustaja', 'Kui te mööda sõidate, koputab Jaeni paat vastu silda. Kolm korda. Lainet ei ole.'] ], EI_VEEL);
d('paat_anna', 'jutustaja', { alam: 1 }, [
  ['rein', 'Näe, võõras! Sul on tuttav kõnnak. Tule kaasa, üksi on pulmas igav.'],
  ['jaen', 'Mina viin. Teistpidi ei ole ma veel kunagi kohale jõudnud.'],
  ['jaen', 'Istu keskele. Nime seal ei küsita. Seal vaadatakse, kas sul vari on. Sul on.'] ], EI_VEEL);
d('paat_ytle', 'jutustaja', { alam: 1 }, [
  ['miina', 'Öösel oli idas valge. Ma joonistasin nii, nagu oli.'],
  ['mina', 'Miks päike kandiline on?'],
  ['miina', 'Ma ei tea. Oli.'],
  ['rein', 'Ma lubasin, et lähen homme koju. Siis tuli see paat. Noh, homme ei jookse ära.'] ], EI_VEEL);

/* ================= Kai: avaneb ise, üks kord (paigutus kai_jutt) ================= */
d('kai_1', 'jutustaja', { kui: { yl: 'pulm', etapp: 'charlotte', ei: ['kai_tuttav'] }, tahtsus: 100 }, [
  ['koiemees', 'Kas teil on seal õhtu?'],
  ['mina', 'Oli küll.'],
  ['jutustaja', 'Sa astud temast mööda ja su vari langeb talle peale. Ta jääb magama. Püsti, köis käes.'],
  ['jutustaja', 'Ta suust tuleb väike valge liblikas, teeb ühe ringi ja läheb tagasi.'],
  ['koiemees', '… ütle Kreedale, et ma libisesin …'],
  ['jutustaja', 'Kail jääb kõik vait. Siis tulevad inimesed. Nad ei vaata sulle otsa. Nad vaatavad maha, sinu varju.'] ],
  [{ t: 'Seisa paigal.', viib: 'kai_2' }]);
d('koiemees_arkvel', 'koiemees', { kui: { ei: ['kai_tuttav'] }, tahtsus: 40 }, [
  ['koiemees', 'Kas teil on seal õhtu?'] ]);
d('kai_2', 'jutustaja', { alam: 1, tegu: { lipp: 'kai_tuttav' } }, [
  ['jutustaja', '„Ära liigu,“ ütleb keegi. „Palun. Ära liigu.“'],
  ['charlotte', 'Järjekorda, palun. Lapsed enne. Igaühele kolm hingetõmmet.'],
  ['mina', 'Mis siin lahti on?'],
  ['charlotte', 'Hommik. Neljandat aastat.'],
  ['uku', 'Mul on homme sünnipäev.'],
  ['jutustaja', 'Keegi ei naera.'] ],
  [{ t: 'Kummarda.', viib: 'kai_3', kui: { on: ['lopp_anna'] } }]);
d('kai_3', 'jutustaja', { alam: 1 }, [
  ['uku', 'Kuidas sind hüütakse?'],
  ['mina', '———.'],
  ['uku', 'Mul oli kass, kellel ka nime ei olnud. Ta oli hea kass.'] ]);

/* ================= 6. peatükk: Natuke veel ================= */
/* kai_tuttav ka siin: kes kail jutu kinni paneb ja kohe kõrtsi läheb, jääks muidu järjekorratahvlist ja viiest raamatu kirjest ilma */
d('charlotte_tere', 'charlotte', { kui: { yl: 'pulm', etapp: 'charlotte' }, tahtsus: 100, tegu: { lipp: ['charlotte_tuttav', 'kai_tuttav'] } }, [
  ['charlotte', 'Astuge sisse või jääge välja. Üle läve ei teretata.'],
  ['charlotte', 'Uni tuleb ainult varjus, mis liigub. Paekalda vari ei liigu. Teie oma liigub. Sellepärast nad teid nii vaatavad.'],
  ['mina', 'Miks siin õhtut ei tule?'],
  ['charlotte', 'Uustalus peetakse pulma. Lepiti kokku, et tantsitakse õhtuni, ja pill mängib siiani. Rahvas ütleb, et enne ei saa päev otsa, kui pulm otsa saab.'],
  ['charlotte', 'Mina ei ütle midagi. Mina pean järjekorda. Pruut müüb kail vöid, küsige temalt.'] ]);
/* Kelle relv on tasemest kõvasti maha jäänud, sureks Kadakaväljal ikka ja jälle: ta saab uue ja joogid täis. Teised seda juttu ei näe. */
d('charlotte_relv', 'charlotte', { kui: { on: ['charlotte_tuttav'], ei: ['charlotte_relv', 'peatykk6_labi'], vanaRelv: 10 }, tahtsus: 100, tegu: { lipp: 'charlotte_relv', anna: { ese: 'relv', joogid: 1 } } }, [
  ['charlotte', 'Selle relvaga te Kadakaväljast läbi ei lähe.'],
  ['charlotte', 'Üks mees jättis oma siia ukse kõrvale ja läks vöid vaatama. See oli kolm aastat tagasi.'],
  ['charlotte', 'Võtke see. Joogid on leti all, võtke need ka.'] ]);
d('hilja_tere', 'hilja', { kui: { yl: 'pulm', etapp: 'hilja' }, tahtsus: 100, tegu: { ava: 'pood' } }, [
  ['hilja', 'Tere, võta vöö, võta kaks, nimi on Hilja, siin ei ole kunagi hilja, ainult mina olen.'],
  ['mina', 'Kelle pulm Uustalus on?'],
  ['hilja', 'Minu. … Peaaegu minu. Tanu pidi pähe pandama ja mul hakkas palav. Ma läksin korraks õue.'],
  ['hilja', 'Pillimehele ütlesin, et mängi, kuni ma ise ütlen …'],
  ['jutustaja', 'Ühe sõna ees jääb ta vait. Ta paneb vööd kirstu tagasi ja võtab need jälle välja.'],
  ['hilja', 'Mine vaata, kas Tanel on pahane. Ja kas Kadaka tüdrukud on tulnud. Ilma nendeta ma ei lõpeta.'] ]);
d('tanel_tants', 'tanel', { kui: { yl: 'pulm', etapp: 'tanel' }, tahtsus: 100 }, [
  ['jutustaja', 'Peigmees tantsib üksi. Käsi on ümber tühja koha ja ta vaatab seda, nagu seal oleks keegi.'],
  ['tanel', 'Tasa, sa ajad sammu sassi. Ta läks korraks Kadaka tüdrukutele vastu. Ma hoian talle kohta.'],
  ['mina', 'Kadaka tüdrukuid ei ole enam.'],
  ['jutustaja', 'Tanel astub kolm sammu edasi ja ühe kõrvale. Käsi ei vaju.'],
  ['tanel', 'Siis ütle seda Hiljale. Mina oskan ainult kohta hoida.'] ]);
/* kui: pooleli jäänud küsimus ei tohi tagasi tulla siis, kui Pillimees on juba võidetud */
const vastus = kui => [{ t: 'Ei. Neid ei ole enam.', viib: 'hilja_teab', kui }, { t: 'Veel mitte.', viib: 'hilja_ootab', kui }];
d('hilja_uudis', 'hilja', { kui: { yl: 'pulm', etapp: 'uudis' }, tahtsus: 100 }, [
  ['hilja', 'Kas ta on pahane? Ära ütle. Ütle. Kas Kadaka tüdrukud tulevad?'] ], vastus({ yl: 'pulm', etapp: 'uudis' }));
d('hilja_teab', 'hilja', { alam: 1, tegu: { lipp: ['hilja_teab', 'rehi_lahti'] } }, [
  ['jutustaja', 'Hilja voldib vöö kokku. Väga väikseks.'],
  ['hilja', 'Kõik seitse?'],
  ['mina', 'Kõik seitse.'],
  ['hilja', 'Siis pean ma selle sõna ise ära ütlema. Ma tulen sulle järele, aga pill ei lase mind rehte. Tee nii, et ta oleks su varjus ja vait. Ja seisa siis paigal.'] ]);
/* Kes nii vastas, selle võitluses sõna ei tule: Hiljalt küsitakse uuesti (hilja_kysib), kuni Pillimees on võitmata */
d('hilja_ootab', 'hilja', { alam: 1, tegu: { lipp: ['hilja_ootab', 'rehi_lahti'] } }, [
  ['hilja', 'Hea. Siis on aega.'],
  ['jutustaja', 'Ta naeratab nii kergendatult, et sa vaatad kõrvale.'] ]);
d('hilja_kysib', 'hilja', { kui: { yl: 'pulm', etapp: 'pillimees', on: ['hilja_ootab'], ei: ['hilja_teab'] }, tahtsus: 61, teine: 1 }, [      // teine: samas aknas pärast teist juttu ta ei küsi, vaid järgmisel korral
  ['hilja', 'Kas nad nüüd tulevad?'] ], vastus({ yl: 'pulm', etapp: 'pillimees' }));

/* ---------- Pillimees pärast võitu ---------- */
const MYNT = [{ t: 'Viska münt merre.', viib: 'pillimees_merre' }, { t: 'Võta münt endale.', viib: 'pillimees_endale' }];
const VAIKUS = [
  ['pillimees', 'Selline see vaikus siis on.'],
  ['tanel', 'Ma oleksin seda juba esimesel õhtul öelnud. Aga sa naersid nii ilusti.'],
  ['hilja', 'Ma ei naernud. Ma hingeldasin.'],
  ['pillimees', 'Maksti ette. Kullas. See on mul siiani peos ega lase lahti.'] ];
d('pillimees_teab', 'pillimees', { kui: { on: ['hilja_teab'], ei: ['myndi_merre', 'myndi_endale'] }, tahtsus: 100 }, [
  ['jutustaja', 'Pillimees paneb pilli põlvedele ja kuulab.'],
  ...VAIKUS ], MYNT);
/* Hilja sai vastuse, aga Pillimees võideti enne, kui ta oma sõna öelda jõudis */
d('pillimees_hiljem', 'pillimees', { kui: { on: ['hilja_teab'], ei: ['hilja_ytles', 'myndi_merre', 'myndi_endale'] }, tahtsus: 101 }, [
  ['jutustaja', 'Pill on juba vait, kui Hilja rehe uksele jõuab. Ta ütleb selle sõna ikkagi. Vaikselt.'],
  ...VAIKUS ], MYNT);
d('pillimees_eitea', 'pillimees', { kui: { ei: ['hilja_teab', 'myndi_merre', 'myndi_endale'] }, tahtsus: 90 }, [
  ['pillimees', 'Pill jäi vait. Aga seda sõna ei öelnud keegi.'],
  ['tanel', 'Natuke veel. Ta tuleb kohe.'],
  ['jutustaja', 'Pillimees sirutab sulle peopesa. Selle peal on üks münt.'] ], MYNT);
d('pillimees_merre', 'pillimees', { alam: 1, tegu: { lipp: 'myndi_merre', anna: { mark: 'uustalu' } } }, [
  ['jutustaja', 'Sa viskad mündi merre. Natuke aega helgib see vee peal, nagu mõtleks veel.'],
  ['pillimees', 'Nüüd ei ole ma kellelegi ühtegi lugu võlgu.'],
  ['jutustaja', 'Ta annab sulle vöölt kasetohust märgi, millel on uks ilma läveta. „Uustalu oma,“ ütleb ta. „Nemad andsid süüa.“'] ]);
d('pillimees_endale', 'pillimees', { alam: 1, tegu: { lipp: 'myndi_endale', anna: { ese: 'u:pillimehemynt' } } }, [
  ['jutustaja', 'Münt on pehme nagu vaha. See paindub ise ümber su sõrme.'],
  ['pillimees', 'Siis on töö nüüd sinu käes.'],
  ['jutustaja', 'Kusagil väga tasa hingab pill. Teised ei kuule.'] ]);

/* ---------- Pööre ---------- */
d('idavarav', 'jutustaja', { kui: { yl: 'pulm', etapp: 'varav' }, tahtsus: 100 }, [
  ['jutustaja', 'Rehe idavärav on lahti. Esimest korda ei vaata keegi jalgu. Kõik vaatavad mere poole.'],
  ['tanel', 'Miks sellel nurgad on?'],
  ['jutustaja', 'Valgus mere kohal on kandiline. Kolm aastat on nad seisnud seljaga selle poole.'] ]);
d('uku_uks', 'uku', { kui: { yl: 'pulm', etapp: 'uku' }, tahtsus: 100, tegu: { lipp: 'peatykk6_labi' } }, [
  ['mina', 'Valgusel on nurgad.'],
  ['uku', 'Ma tean. Sa küsisid, mis siin lahti on. Uks on.'],
  ['uku', 'Hilja saatis sulle mütsi. Ta ütles, et see ei ole müts.'],
  ['ott', 'Pill jäi vait. Siis tuleb õhtu. Ma panin puhta särgi selga.'],
  ['rein', 'Hakkasin koju minema. Vari ei tulnud kaasa.'],
  ['jutustaja', 'Reinu vari seisab kail, kast süles. Rein seisab sinu kõrval ja tal ei ole midagi öelda.'] ]);
d('hilja_parast', 'hilja', { kui: { on: ['peatykk6_labi', 'hilja_teab'] }, tahtsus: 40, yks: 1 }, [
  ['hilja', 'Ma ei läinud mehele. Ma jõudsin lõpuni. Tanu jäta endale. Kui mul seda vaja on, ütlen ise.'] ]);
d('hilja_ootas', 'hilja', { kui: { on: ['peatykk6_labi', 'hilja_ootab'], ei: ['hilja_teab'] }, tahtsus: 40, yks: 1 }, [
  ['hilja', 'Pill jäi ise vait. See ei loe, kui keegi midagi ei ütle. Ega ju? Tanu hoia enda käes. Siis ei saa keegi seda mulle pähe panna.'] ]);

/* ================= Esimesed kohtumised ================= */
const tere = (id, npc, tegu, read, kui) => d(id, npc, { kui: Object.assign({ on: ['charlotte_tuttav'] }, kui), tahtsus: 70, yks: 1, tegu }, read);
tere('ott_tere', 'ott', { lipp: 'ott_tuttav', ava: 'sepp' }, [
  ['ott', 'Astu alla, siin on pime. Valges ei näe raua värvi. Too mulle kõik, mida kanda ei raatsi.'],
  ['ott', 'Ainult kulda ära too. Kuld on pehme, aga lahti ei lase.'],
  ['mina', 'Loojasaarel taob üks pime sepp.'],
  ['ott', 'Siis ei ole see minu vend. Laasil on head silmad. … Kas ta lööb ühe hoobi rohkem kui vaja?'],
  ['mina', 'Lööb.'],
  ['jutustaja', 'Ott paneb haamri käest ja vaatab laeva all pimedas ringi, nagu prooviks, kuidas see on.'] ]);
tere('kreet_tere', 'kreet', { lipp: 'kreet_tuttav', ava: 'mall' }, [
  ['jutustaja', 'Kreet katsub parema käega su varrukat. Vasak on rusikas ja jääb rusikasse.'],
  ['kreet', 'Siin ei hargne miski ise, keegi peab harutama. Tundmatu asi, needus, sõlm. Otsast kinni ja tõmba.'],
  ['kreet', 'Võta see lõngaots ja seo oma naela külge. Kui tagasi tahad, löö nael maasse. Mina tõmban.'],
  ['mina', 'Mis sul peos on?'],
  ['kreet', 'Käe kohta ära küsi.'] ]);
tere('ingel_tere', 'ingel', { lipp: 'ingel_tuttav', ava: 'ravi' }, [
  ['ingel', 'Räägi tasa. Kõrvaltoas ei magata.'],
  ['ingel', 'Haav siin ise ei parane. Mina õmblen ja sina usu.'],
  ['mina', 'Kes kõrvaltoas on?'],
  ['ingel', 'Ema. Näed kriidijoont? Su vari ei tohi sellest üle minna.'],
  ['mina', 'Miks?'],
  ['ingel', 'Sest siis jääb ta magama.'] ]);
tere('truuta_6', 'truuta', { lipp: 'truuta_tuttav' }, [
  ['truuta', 'Sinu vari on nagu vana kasukas. Tahaks alla pugeda. Ära muretse, Ingel ei luba.'],
  ['truuta', 'Räägin sulle unejuttu. Kord oli päikesel kodu. Tuba oli väike, ega ta seal palju ei olnud. Ja siis …'],
  ['jutustaja', 'Ta vaatab aknale. Aken on linaga kinni.'],
  ['truuta', 'Ei. Edasi läheb jutt pimedaks.'] ]);
tere('uku_tere', 'uku', { lipp: 'uku_tuttav' }, [
  ['uku', 'Mul on hammas lahti. Kolm aastat.'],
  ['uku', 'Isa läks ust kinni panema. Lubas õhtuks tagasi olla.'],
  ['ingel', 'Valgust vaatama. Isa läks valgust vaatama.'],
  ['uku', 'Ust kinni panema.'] ]);
tere('rein_saar', 'rein', { lipp: 'rein_saarel', ava: 'pors' }, [
  ['rein', 'Inimene, kes kolm aastat ei ole maganud, ostab kõike. Ma müüsin just ühele mehele tema enda mütsi.'],
  ['rein', 'Panin sildi ka välja: võlgu ei anna, küsi homme.'],
  ['jutustaja', 'Sõna „homme“ peale jäävad kail kõik vait.'] ], { saar: 2 });

/* ================= Kõrvallood ================= */
d('kool_tere', 'koolmeister', { kui: { on: ['charlotte_tuttav'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'tund' } }, [
  ['koolmeister', 'Istuge. Hilinejad istuvad ette.'],
  ['jutustaja', 'Neliteist last istub kividel. Viieteistkümnes kivi on tühi ja täpselt sulle paras.'],
  ['mina', 'Kaua see tund kestab?'],
  ['koolmeister', 'Kuni vari on kuue peal. Nii on plaanis. Kui mina plaanist üle astun, õpivad nad seda minult.'] ]);
d('paikesekell', 'jutustaja', { kui: { yl: 'tund', etapp: 'kell' }, tahtsus: 60 }, [
  ['jutustaja', 'Sa astud kella ette. Su vari katab viie, siis natuke veel, siis kuue.'],
  ['jutustaja', 'Neliteist last tõuseb korraga. Keegi ei jookse. Siis jookseb üks. Siis kõik.'] ]);
d('kool_lopp', 'koolmeister', { kui: { yl: 'tund', etapp: 'koolmeister' }, tahtsus: 60 }, [
  ['koolmeister', 'Nad teadsid kõike ammu. Viimased kaks aastat küsisid nemad ja vastasin mina.'],
  ['mina', 'Mida nad küsisid?'],
  ['koolmeister', 'Millal tund läbi saab.'],
  ['koolmeister', 'Tahvli taha pani Hilja oma talu märgi. Selle eest seisis ta nurgas. Nurgast lasti ta välja alles pulma. Võtke see ära.'] ]);
d('rein_halg', 'rein', { kui: { saar: 2, on: ['rein_saarel'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'halg' } }, [
  ['rein', 'Vaata kõrtsi ahju. Neljandat aastat samad halud. Põlevad ega põle ära.'],
  ['rein', 'Vii üks Koidu Tiiule. Minult ta enam midagi ei osta, sinult ostab ja räägib teistele. Homme olen ma rikas.'] ]);
d('tiiu_halg', 'kylanaine', { kui: { yl: 'halg', etapp: 'tiiu' }, tahtsus: 60 }, [
  ['kylanaine', 'Halg, mis ära ei põle? Nojah. Pane ahju, vaatame.'],
  ['jutustaja', 'Te vaatate. Tuli on ilus ja soe. Tunni pärast on ahjus tuhk.'],
  ['kylanaine', 'Väga ilusti põles. Tuhka sain terve poti. Ütle Reinule aitäh.'] ]);
d('rein_halg_lopp', 'rein', { kui: { yl: 'halg', etapp: 'rein' }, tahtsus: 60 }, [
  ['mina', 'Põles tunni. Väga ilusti. Tuhka sai terve poti.'],
  ['jutustaja', 'Rein on nii kaua vait, et sa hakkad muretsema.'],
  ['rein', 'Siis müüme tuhka.'],
  ['rein', 'Võta see sõlg. Kägu pillas selle mulle pähe, kui ma lugesin. Ma ei taha teada, kui kaugele ma oleksin jõudnud.'] ]);
d('charlotte_nimi', 'charlotte', { kui: { on: ['charlotte_tuttav'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'seespool' } }, [
  ['charlotte', 'Te tulete Loojasaarelt. Kas Tuhamõis seisab veel?'],
  ['mina', 'Seisab. Parun enam mitte.'],
  ['charlotte', 'Reinholdi nimi oli seal igal lusikal. Minu nime ei olnud majas kusagil. Ma otsisin kõik toad läbi.'],
  ['charlotte', 'Kui te sinna veel satute, siis vaadake tema rüüd. Seda ei lubanud ta mul kunagi puhastada.'] ]);
d('charlotte_nimi_lopp', 'charlotte', { kui: { yl: 'seespool', etapp: 'charlotte' }, tahtsus: 60 }, [
  ['mina', 'Paruni rinnaplaadil on seestpoolt üks nimi. Südame kohal, näpuga vajutatud.'],
  ['charlotte', 'Tema enda oma.'],
  ['mina', 'Teie oma.'],
  ['charlotte', 'Seestpoolt ma ei vaadanud.'],
  ['jutustaja', 'Ta võtab kaelast lusika, millel on Reinholdi nimi, ja paneb selle sahtlisse teiste lusikate juurde.'],
  ['charlotte', 'Rauda ma ei taha. Nime ma juba sain.'] ]);

/* ################# 7. peatükk: Peotäis mulda #################
   Ott ja Kreet räägivad oma loo alles siis, kui nad on tuttavad: muidu tuleks esimene kohtumine („Käe kohta ära küsi.“) pärast seda, kui käsi on juba seletatud. */
d('ott_sark', 'ott', { kui: { yl: 'muld', etapp: 'ott', on: ['ott_tuttav'] }, tahtsus: 100 }, [
  ['mina', 'Miks sul puhas särk seljas on?'],
  ['ott', 'Õhtul pannakse mind rippuma. Kohus otsustas nii ja mina olin nõus. Musta särgiga sinna ei minda.'],
  ['mina', 'Mille eest?'],
  ['ott', 'Panga Villu eest. Me lükkasime teineteist kailt vette, poisist saati, kordamööda. Seekord oli all paat.'],
  ['jutustaja', 'Ta võtab haamri kätte ja paneb selle täpselt samasse kohta tagasi.'],
  ['ott', 'Kreet on tema lesk. Küsi temalt, mis tal peos on. Mina ei ole julgenud.'] ]);
d('kreet_rusikas', 'kreet', { kui: { yl: 'muld', etapp: 'kreet', on: ['kreet_tuttav'] }, tahtsus: 100 }, [
  ['mina', 'Mis sul peos on?'],
  ['jutustaja', 'Kreet vaatab rusikat, nagu oleks see kellegi teise oma.'],
  ['kreet', 'Muld. Peotäis. Selle viskab lesk hauda, kui päike loojub. Siis on maetud.'],
  ['mina', 'Päike ei loojunud.'],
  ['kreet', 'Ei. Vanamees kannab teda Valvemäel seljas ringi. Maha ei pane. Ütleb, et paneb siis, kui Ott ripub.'],
  ['kreet', 'Mine vaata, kas ta on söönud.'] ]);
d('aadam_tere', 'aadam', { kui: { yl: 'muld', etapp: 'aadam' }, tahtsus: 100 }, [
  ['jutustaja', 'Vana mees käib ümber lahtise haua, kirst seljas. Kolm sammu, siis puhkab. Kolm sammu, siis puhkab.'],
  ['mina', 'Kreet küsib, kas sa oled söönud.'],
  ['aadam', 'Ütle talle, et Villu ei ole ka.'],
  ['mina', 'Miks sa teda maha ei pane?'],
  ['aadam', 'Panen siis, kui Ott ripub. Köiemees hoidis köit ja nägi kõike pealt. Kohtus temalt ei küsitud.'],
  ['aadam', 'Nüüd magab ta Öökoopas, Linnupanga all. Mine kingade järgi.'] ]);
d('koiemees_unes', 'koiemees', { kui: { yl: 'muld', etapp: 'koobas' }, tahtsus: 100 }, [
  ['jutustaja', 'Köiemees magab püsti, köis peos. Kui sa kõrvale jääd, hakkab ta rääkima. Silmi ta lahti ei tee.'],
  ['koiemees', '… Ott lükkas. Nalja pärast. Järgmisel korral oleks lükanud Villu …'],
  ['koiemees', '… paat oli all. Vett nad vaatasid, paati ei vaadanud keegi …'],
  ['koiemees', '… Villu naeris veel. „Ütle Kreedale, et ma libisesin,“ ütles ta Otile. Siis ta enam ei naernud …'],
  ['mina', 'Miks sa seda kohtus ei öelnud?'],
  ['koiemees', '… ei küsitud …'] ]);
const villu = kui => [{ t: 'Villu palus Otil öelda, et ta libises.', viib: 'kreet_teab', kui }, { t: 'Villu libises ise.', viib: 'kreet_ei_usu', kui }];
d('kreet_sonad', 'kreet', { kui: { yl: 'muld', etapp: 'sonad' }, tahtsus: 100 }, [
  ['mina', 'Köiemees räägib unes. Ta oli siis kail.'],
  ['jutustaja', 'Kreet ei tõsta pead. Lõng jookseb edasi.'],
  ['kreet', 'Ja mida ta räägib?'] ], villu({ yl: 'muld', etapp: 'sonad' }));
d('kreet_teab', 'kreet', { alam: 1, tegu: { lipp: ['kreet_teab', 'villu_sonad'] } }, [
  ['jutustaja', 'Lõng jääb seisma.'],
  ['kreet', 'Villu ei libisenud elu sees kordagi.'],
  ['jutustaja', 'Ta ütleb seda üle õla, sepikoja poole. Haamer on vait.'],
  ['kreet', 'Ott. Mine isa juurde.'],
  ['ott', 'Valges ta kirstu maha ei pane. Su varjus paneb võib-olla. Seisa siis paigal, küll ma tulen.'] ]);
/* Kes nii vastas, selle võitluses Ott ei tule: Kreet küsib uuesti (kreet_kysib), kuni Kirstukandja on võitmata */
d('kreet_ei_usu', 'kreet', { alam: 1, tegu: { lipp: ['kreet_ei_usu', 'villu_sonad'] } }, [
  ['kreet', 'Villu ei libisenud elu sees kordagi.'],
  ['jutustaja', 'Rusikas läheb kõvemini kinni. Ta harutab edasi, ühe käega.'],
  ['kreet', 'Mine siis. Vaata, et vanamees ei kukuks.'] ]);
d('kreet_kysib', 'kreet', { kui: { yl: 'muld', etapp: 'kandja', on: ['kreet_ei_usu'], ei: ['kreet_teab'] }, tahtsus: 61, teine: 1 }, [
  ['kreet', 'Kes sulle ütles, et ta libises?'] ], villu({ yl: 'muld', etapp: 'kandja' }));

/* ---------- Kirstukandja pärast võitu. „Ma aitan“ ütleb Ott võitluse ajal; kui ta jäi hiljaks, siis siin ---------- */
const NAEL = [{ t: 'Viska nael merre.', viib: 'kandja_merre' }, { t: 'Võta nael endale.', viib: 'kandja_endale' }];
const LASE = [
  ['kandja', 'Lase lahti. Ta ei kuku enam.'],
  ['ott', 'Ta palus öelda, et ta libises. Ma ei öelnud seda kellelegi.'],
  ['kandja', 'Raudnaelad tulid kaanest kõik välja. Raud saab aru, kui keegi tahab minna. Siis lõin ühe kuldse.'],
  ['jutustaja', 'Aadam tõmbab naela kaanest välja ja ulatab sulle. Nael on soe.'] ];
d('kandja_teab', 'kandja', { kui: { on: ['kreet_teab'], ei: ['nael_merre', 'nael_endale'] }, tahtsus: 100 }, [
  ['jutustaja', 'Kirst on maas. Ott hoiab teisest otsast veel kinni, nagu ei teaks, kas tohib lahti lasta.'],
  ...LASE ], NAEL);
d('kandja_hiljem', 'kandja', { kui: { on: ['kreet_teab'], ei: ['ott_tuli', 'nael_merre', 'nael_endale'] }, tahtsus: 101 }, [
  ['jutustaja', 'Kirst on juba maas, kui Ott mäele jõuab. „Ma aitan,“ ütleb ta ikkagi ja võtab teisest otsast kinni.'],
  ...LASE ], NAEL);
d('kandja_eitea', 'kandja', { kui: { ei: ['kreet_teab', 'nael_merre', 'nael_endale'] }, tahtsus: 90 }, [
  ['jutustaja', 'Vanamees istub kirstu kõrval ja vaatab oma jalgu.'],
  ['kandja', 'Maha panin. Keegi ei öelnud midagi. Jalad ütlesid ise.'],
  ['kandja', 'Raudnaelad tulid kaanest kõik välja. Raud saab aru, kui keegi tahab minna. Siis lõin ühe kuldse.'],
  ['jutustaja', 'Ta tõmbab naela kaanest välja ja ulatab sulle. Nael on soe.'] ], NAEL);
d('kandja_merre', 'kandja', { alam: 1, tegu: { lipp: 'nael_merre', anna: { mark: 'panga' } } }, [
  ['jutustaja', 'Sa viskad naela üle mäe serva. All käib üks väike plärts.'],
  ['kandja', 'Nüüd ei hoia teda enam miski. Ainult mina natuke.'],
  ['jutustaja', 'Ta annab sulle kasetohust märgi, millel on kolm trepiastet. „Panga oma,“ ütleb ta. „Neljanda lubas Villu raiuda kevadel.“'] ]);
d('kandja_endale', 'kandja', { alam: 1, tegu: { lipp: 'nael_endale', anna: { ese: 'u:kirstunael' } } }, [
  ['jutustaja', 'Sa keerad naela ümber sõrme. See läheb kergesti, nagu oleks oodanud.'],
  ['kandja', 'Siis hoia sina. Kellelgi peab midagi peos olema.'],
  ['jutustaja', 'Kui sa paigal seisad, kisub nael natuke maa poole.'] ]);

/* ---------- Matus ja peielaud. Teod on viimasel lehel: kes akna enne kinni paneb, saab jutu uuesti ---------- */
d('matus', 'jutustaja', { kui: { yl: 'muld', etapp: 'haud' }, tahtsus: 100 }, [
  ['jutustaja', 'Haud on su varjus. Muud õhtut saarel ei ole.'] ],
  [{ t: 'Seisa paigal.', viib: 'matus_teab', kui: { on: ['kreet_teab'] } }, { t: 'Seisa paigal.', viib: 'matus_eitea', kui: { ei: ['kreet_teab'] } }]);
d('matus_teab', 'jutustaja', { alam: 1, tegu: { lipp: 'villu_maetud' } }, [
  ['jutustaja', 'Ott võtab kinni kirstu ühest otsast ja Aadam teisest. Kuut kandjat ei olnudki vaja.'],
  ['jutustaja', 'Kreet teeb rusika lahti. Muld on veel niiske.'],
  ['ott', 'Nüüd on õhtu. Siin on köis.'],
  ['jutustaja', 'Kreet võtab köie sülle, otsib otsa üles ja hakkab harutama. Kahe käega.'],
  ['kreet', 'Takku läheb alati vaja.'] ]);
d('matus_eitea', 'jutustaja', { alam: 1, tegu: { lipp: 'villu_maetud' } }, [
  ['jutustaja', 'Ühel pool hauda seisab Kreet, rusikas kinni, teisel pool Ott, köis käes.'],
  ['ott', 'Mina lükkasin. Ta palus sulle öelda, et ta libises.'],
  ['kreet', 'Villu ei libisenud elu sees kordagi. … Kolm aastat ootasin, kes selle ütleb.'],
  ['jutustaja', 'Ta teeb rusika lahti. Muld on veel niiske.'],
  ['ott', 'Nüüd on õhtu. Siin on köis.'],
  ['jutustaja', 'Kreet võtab köie sülle ja hakkab harutama. Kahe käega. „Takku läheb alati vaja,“ ütleb ta.'] ]);
d('peied', 'charlotte', { kui: { yl: 'muld', etapp: 'peied' }, tahtsus: 100 }, [
  ['charlotte', 'Istuge. Täna järjekorda ei ole.'],
  ['kreet', 'Võta see kinnas. Mina seda enam sirgeks ei saa.'],
  ['ott', 'Villu on maetud ja valge on ikka. Siis ei olnud see minu pärast.'],
  ['ingel', 'Minu pärast on. Koputati ja küsiti, ega valgus sega. Ma ütlesin, et ei sega.'],
  ['ott', 'Minu uksele koputati ka.'],
  ['hilja', 'Minult küsiti läbi rehe seina.'] ],
  [{ t: 'Kes veel?', viib: 'peied_veel' }]);
d('peied_veel', 'charlotte', { alam: 1, tegu: { lipp: 'peatykk7_labi' } }, [
  ['kreet', 'Kolm korda. Väga viisakalt.'],
  ['uku', 'Minult ka. Ta ootab ühte inimest. Ma ütlesin, et siis peab ju tuli põlema.'],
  ['jutustaja', 'Keegi ei vaata kellelegi otsa. Igaüks arvas kolm aastat, et küsiti ainult temalt.'],
  ['mina', 'Keda ta ootab?'],
  ['uku', 'Ta ei öelnud. Ta ütles ainult, et tee on pikk.'],
  ['jutustaja', 'Sa tead ühte, kes ei ole veel koju jõudnud. Sa vaatad kaussi ega ütle midagi.'] ]);

/* ---------- Muud jutud, üks kord ---------- */
d('truuta_7', 'truuta', { kui: { on: ['peatykk6_labi', 'truuta_tuttav'] }, tahtsus: 40, yks: 1 }, [
  ['truuta', 'Kuhu me jäime? Päikesel oli kodu. Igal õhtul maeti seal tuli tuha alla, et hommikul oleks, mida puhuda.'],
  ['mina', 'Kes mattis?'],
  ['truuta', 'See, kes viimasena voodi läks. Nii on igas majas.'],
  ['ingel', 'Ema. Ära räägi lõpuni.'],
  ['truuta', 'Näed. Ta arvab, et kui jutt otsa saab, saan mina ka.'] ]);
d('uku_7', 'uku', { kui: { on: ['peatykk6_labi', 'uku_tuttav'], ei: ['peatykk7_labi'] }, tahtsus: 40, yks: 1 }, [
  ['uku', 'Köiemees läks ära. Ma küsisin, kuhu. Ta ütles, et õhtusse.'],
  ['mina', 'Õhtut ju ei ole.'],
  ['uku', 'Maa all on. Seda hoitakse seal, et see valge kätte ei läheks.'] ]);
d('ott_parast', 'ott', { kui: { on: ['peatykk7_labi'] }, tahtsus: 40, yks: 1 }, [
  ['ott', 'Konksu võtsin maha. Proua riputas selle otsa supipaja. Ütles, et korralik töö.'],
  ['mina', 'Ja särk?'],
  ['ott', 'Särk jäi selga. Harjusin ära.'] ]);
d('kreet_parast', 'kreet', { kui: { on: ['peatykk7_labi'] }, tahtsus: 40, yks: 1 }, [
  ['kreet', 'Kampsunit ma enam ei haruta. Koon. Lõnga on ikka veel.'],
  ['mina', 'Kellele?'],
  ['kreet', 'Otile. Tal on ainult üks puhas särk.'] ]);

/* ---------- Kõrvallood ---------- */
d('jupp_saarel', 'jupp', { kui: { saar: 2, on: ['jupp_kaasas', 'peatykk6_labi'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'kott' } }, [
  ['jutustaja', 'Ingeli maja ees seisab Jupp. Pajast tilgub merevett ja luua küljes on adru.'],
  ['jupp', 'Jupp tuli põhja mööda. Paat võtab raha. Põhi ei võta.'],
  ['jupp', 'Majas on liiga valge. Jupp kannab valguse kotiga välja. Kott täis, uksest välja, tagasi. Töö!'],
  ['mina', 'Kas toas on pimedam?'],
  ['jupp', 'Ei ole! Sada kaheksakümmend kotti ja ikka valge. Hea töö. Ei lõpe.'],
  ['jupp', 'Aga kuhu kotid tühjendada? Ukse ette ei tohi, läheb tuppa tagasi. Küsi Ingelilt.'] ]);
d('ingel_kott', 'ingel', { kui: { yl: 'kott', etapp: 'ingel' }, tahtsus: 60 }, [
  ['ingel', 'Ta käib siin kotiga edasi ja tagasi. Vähemalt teeb ta seda vaikselt.'],
  ['mina', 'Kuhu ta valguse panna võib?'],
  ['ingel', 'Linnupangalt merre. Kolm kotti seisavad juba serva peal. Tühjendada ta ei julge. Serv on kõrge ja ratas veereb.'] ]);
d('jupp_kott_lopp', 'jupp', { kui: { saar: 2, yl: 'kott', etapp: 'jupp' }, tahtsus: 60 }, [
  ['jupp', 'Tühjad? Hea. Majas on ikka valge. Töö, mis ei lõpe! Jupp leidis!'],
  ['jutustaja', 'Ta võtab koti üles, paneb maha ja jääb seda vaatama.'],
  ['jupp', 'Jupp tahab istuda.'],
  ['mina', 'Kes käskis?'],
  ['jupp', 'Keegi ei käskinud. Jupp ise tahab.'],
  ['jupp', 'Raud on põhjast. Kolm tükki. Ei tohi üksi vees olla. Võta.'] ]);
d('ebba_tere', 'ebba', { kui: { on: ['peatykk6_labi'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'uni' } }, [
  ['jutustaja', 'Naine istub koopa suul ja seab kingi ritta. Ninad jäävad väljapoole.'],
  ['ebba', 'All on päris öö. Kes alla läheb, jääb magama ega ärka, sest hommikut seal ei ole. Keegi peab kingi vaatama.'],
  ['mina', 'Kes sul seal on?'],
  ['ebba', 'Mees. Ta räägib unes. Siia kostab hääl, sõnu ei kosta.'],
  ['ebba', 'Kolm aastat räägib. Ja naerab. Kodus ta enam ei naernud.'],
  ['ebba', 'Mine kuula, kellega.'] ]);
d('ebba_mees', 'jutustaja', { kui: { yl: 'uni', etapp: 'kuula' }, tahtsus: 60 }, [
  ['jutustaja', 'Mees magab külili. Üks käsi on välja sirutatud, nagu hoiaks ta kedagi käekõrval.'],
  ['jutustaja', '„Ära seal serva peal käi,“ ütleb ta läbi une. „Anna käsi.“'],
  ['jutustaja', 'Ta kuulab kedagi, keda sina ei kuule. Siis naerab.'],
  ['jutustaja', '„Ema tuleb ka. Ta paneb ainult kingad enne ritta.“'],
  ['jutustaja', 'Natuke aega on vait. „Mina ka ei tea, miks tal nii kaua läheb.“'] ]);
d('ebba_lopp', 'ebba', { kui: { yl: 'uni', etapp: 'ebba' }, tahtsus: 60 }, [
  ['ebba', 'Noh? Kellega?'],
  ['mina', 'Lapsega. Ta hoiab teda käekõrval.'],
  ['jutustaja', 'Ebba on natuke aega vait. Siis keerab ta ühed kingad ninaga koopa poole.'],
  ['ebba', 'Meil oli tütar. Enne seda valget.'],
  ['mina', 'Ta küsib, miks sul nii kaua läheb.'],
  ['jutustaja', 'Ebba paneb oma kingad teiste kõrvale. „Sirpi mul enam vaja ei ole,“ ütleb ta. „Magama jään ma nüüd ilma.“'] ]);

/* ================= Lühikesed ütlused =================
   jutud: sobivad igal ajal. jutudPeatykis: 6 on 6. peatükk, 7 pärast seda, 8 pärast 7. peatükki; kellel on number 6, sellel peab olema ka 7, ja kellel 7, sellel ka 8 (kas siin või loendis jutudAsemel, mis asendab kõik vanad jutud). Pilli vaikimise ja Uku jutu vahel on ikka 6: ükski ütlus (ka loendis jutud) ei tohi väita, et pill praegu mängib või keegi praegu tantsib.
   jutudSaarel[2]: kes seisab mõlemal saarel (Rein, Jupp). Valib R.lugu.jutt(K, npc). „Homme“ ütlevad ainult Rein ja Uku. */
const juurde = (t, q) => { const T = L[t] = L[t] || {}; for (const id in q) T[id] = t === 'jutudPeatykis' ? Object.assign(T[id] || {}, q[id]) : q[id]; };
juurde('jutud', {
  charlotte: ['Mets sai otsa ja algas meri. Kalurid ei küsinud, kelle proua ma olen.', 'Rookisin täna kala noaga, millel ei ole kellegi nime. Te ei kujuta ette, kui hea see on.', 'Siin ei unune midagi. Ma mäletan ka seda, mida tahaksin unustada.',
    'Mõisas oli mul kaksteist teenijat ja mitte ühtegi põlle. Siin on vastupidi.', 'See leib on kolm aastat vana ja täiesti värske. Palun ärge kiitke.', 'Ma loen hingetõmbeid valjusti. Muidu ütleb igaüks pärast, et tema sai ainult kaks.', 'Akna ees on kapp. Külalistele ütlen, et mõisates on see praegu moes.'],
  ott: ['Õhtul pannakse mind rippuma. Konksu tegin ise. Tegin korraliku.', 'Laas lõi alati ühe hoobi rohkem. Mina lõin ühe vähem. Isa pani meid ühe alasi taha ja sai täpse töö.', 'Kui midagi kriuksub, too siia. Kui keegi kriuksub, vii Ingeli juurde.',
    'Maksa siis, kui tahad. Ainult mitte õhtul. Õhtul on mul minek.', 'Laev on hea katus. Peab vett ja nina on ikka mere poole.', 'Laps tõi naela ja küsis, kas see on valmis. Ütlesin, et nael on valmis siis, kui see midagi kinni hoiab.', 'Taon naelu ette. Järgmine sepp ei pea siis otsast alustama.'],
  hilja: ['Kui kirst on tühi, ei saa mind mehele panna. Müün ja müün ja alati on põhjas veel üks.', 'Kaks kinnast on neli taalrit, üks kinnas on ka neli, ühte ma ei müü, üks jääks ju üksi.', 'Ema ütles, et pruut nutab enne pulma ja naerab pärast, mina naersin enne ja siis läks kõik segi.',
    'Ma räägin kiiresti ainult sellepärast, et keegi vahele ei jõuaks küsida.', 'Kolmkümmend vööd kudusin ma valmis ja iga vöö juures mõtlesin, et järgmise ajal mõtlen järele.'],
  kreet: ['Kudumiseks on vaja kahte kätt. Harutamiseks piisab ühest.', 'Lõng ei valeta. Tõmba ja näed.', 'Sa seisad lõnga peal.', 'Sõlm ei ole kuri. Keegi lihtsalt kiirustas.', 'Harutan kampsunit. Neljandat aastat. Käis on ikka käis.',
    'Kui lõng pingule läheb, siis tõmban mina. Kui ei lähe, siis sa ei tahtnudki tulla.'],
  ingel: ['Tss. … Ei, ta hingab.', 'Istu. Mitte sinna, see tool nagiseb.', 'Haav jääb siin täpselt selliseks, nagu ta oli. Sellepärast ära lase end üldse lüüa.', 'Vett võid juua. Kruus pane lauale vaikselt. Veel vaiksemalt.', 'Uku küsib sada asja järjest. Kahele oskan ma vastata.',
    'Unerohtu keedan ma kannude kaupa. Kõik joovad ära, tänavad ja vaatavad mulle silmad pärani otsa.'],
  truuta: ['Ma olen kolm aastat suremas. Esimesel päeval käidi hüvasti jätmas. Nüüd käiakse soola laenamas.', 'Ingel arvab, et ma ei kuule. Kuulen küll. Ta sosistab väga valjusti.', 'Surisärk on mul valmis, kolm aastat kapis. Moest on see vist juba läinud.',
    'Unejutt on lihtne asi. Räägid, kuni laps magab. Keegi ei öelnud, mis siis teha, kui ta ei maga.', 'Ingel ütleb, et lina on akna ees, sest aknast tõmbab. Kolm aastat tõmbab ja lina ei ole kordagi liikunud.', 'Vanasti jäi laps magama selle koha peal, kus päike koju jõuab. Sinna ma enam ei jõua.'],
  uku: ['Kägu hüüab mind. Ainult ühe tähe paneb ette juurde.', 'Homme saan ma seitsmeseks. Täna olen ma seda juba palju kordi öelnud.', 'Su vari on sinust pikem. Siis oled sa ise ka nii pikk, ainult pikali.', 'Hiir ootab ahju taga mu hammast. Ma käin talle ütlemas, et veel ei tule.',
    'Isa lubas mulle pajupilli teha. Seda on lihtsam teha kui ust kinni panna.', 'Ma lugesin lained üle. Sada tuli. Rohkem ma arve ei oska, siis alustasin uuesti.'],
  koiemees: ['… hoia otsa … hoia …', '… kas tõmban … või lasen …', '… ütle Kreedale …', 'Köiemees magab püsti. Köis on peos ja peab.', 'Köiemees norskab. Kail seisavad inimesed ja kuulavad seda nagu laulu.', 'Köiemees naeratab unes. Järjekorras vaieldakse, mida ta seal näeb.',
    'Liblikas istub köiemehe mütsi peal. Kui mees hinge tõmbab, tõstab liblikas tiibu.'],
  koolmeister: ['Küsimus esitatakse püsti seistes. Vastus samuti.', 'Kriit ei saa otsa. Alguses ma rõõmustasin.', 'Korrutustabel on neil selge. Kuni kolmesaja korda kolmesajani.', 'Arvutasin välja, mitu tundi selles tunnis on. Lastele ma vastust ei öelnud.',
    'Enne kojuminekut uut peatükki ei alustata. Nii sai see peatükk neile väga selgeks.', 'Viieteistkümnes kivi on hilinejale. Plaanis hilinejat ei ole, aga kivi on.'],
  tanel: ['Kingad on terved. Ma vaatasin. Jalgu ma ei vaata.', 'Õppisin kaks nädalat tantsima. Ema ütles, et üheks õhtuks ei ole vaja nii põhjalikult.', 'Minul on samm üks, kaks, kolm. Temal oli üks, kaks ja uks.',
    'Ta ütles: korraks. Ma arvasin, et tean, kui pikk korraks on.', 'Ta on minust poole pead lühem. Seda tean ma käe järgi.'],
  aadam: ['Tasa. Siin valvatakse.', 'Kreet kudus talle kampsuni. Mulle ütles Villu, et see torgib. Kandis ikka.', 'Tema puhkab rohkem kui mina. Nii oli kodus ka.'],
  ebba: ['Väikesed kingad on kõige ees. Nii leiavad lapsed need kohe.', 'Kivimurdja kingad on siin, kivimurdja ise on all. Vastupidi oleks hullem.', 'Ma ei maga. Ma ainult panen vahel silmad kinni, et kingi peast lugeda.']
});
juurde('jutudPeatykis', {
  charlotte: { 6: ['Rahvas ütleb, et süüdi on pulm. Mina pean järjekorda ja vaatan, kes seda kõige valjemini ütleb.', 'Uustalu lugu tean ma peast. Tean ka seda kohta, kus pill hinge tõmbab.'],
    7: ['Pill jäi vait ja järjekord läks kaks korda pikemaks. Nüüd usuvad nad, et midagi võib lõppeda.', 'Täna küsiti minult, mis kell on. Esimest korda. Ma ei osanud vastata.'],
    8: ['Pean nüüd kahte järjekorda. Teine on Valvemäel ja seal ei trügi keegi.', 'Konks on hea. Pada ka. Konksu ajaloost ma külalistele ei räägi.'] },
  ott: { 7: ['Särk on puhas ja õhtut ei ole. Seisan nüüd ääsist natuke kaugemal.', 'Kõik on minuga nüüd väga lahked. Varem olid ka, aga siis vaatasid nad otsa.'] },
  hilja: { 6: ['Kui pill mängib, läheb jalg ise. Ära siis vaata.', 'Pilli kuuleb ka siis, kui sõrmed on kõrvas. Ma proovisin.', 'Kui sa Tanelit näed, ära ütle, et ma küsisin. Ütle, et ma müüsin. … Ära üldse midagi ütle.'],
    7: ['Nüüd võib vööd ka niisama osta. Enne ostsid kõik kaastundest, ma ju nägin.', 'Läks nii vaikseks. Räägin nüüd aeglasemalt, et juttu kauemaks jaguks.'],
    8: ['Kreet kinkis mulle takku. Terve köie jagu. Ütles, et tule süütamiseks, kui kunagi vaja on.'] },
  kreet: { 6: ['Laeva alt kostab haamer. Ma ei kuula.'], 7: ['Pill jäi vait. Nüüd on haamrit rohkem kuulda.'] },
  ingel: { 7: ['Kõik räägivad nüüd õhtust. Minu majas sellest ei räägita.'], 8: ['Kolm aastat arvasin ma, et küsiti ainult minult. Nüüd olen ma pahane, et mitte.'] },
  truuta: { 7: ['Pill jäi vait, jah? Ma kuulsin. Vanad inimesed kuulevad vaikust kõige paremini.'], 8: ['Villu maeti ära, jah? Näed. Saab küll.'] },
  uku: { 6: ['Köiemees magab silmad kinni. Ma vaatasin lähedalt. Nii tehaksegi.'], 7: ['Nüüd ütlevad kõik, et uks. Aga keegi ei küsi, kelle oma.'], 8: ['Nüüd nad ei paranda mind enam. Ma ootasin natuke ja ütlesin siis ise, et vist eksisin.'] },
  tanel: { 7: ['Käsi ripub nüüd küljel. Imelik. See ei tea, mida seal teha.', 'Ma ei tea, kumma jalaga vaikuses alustatakse.', 'Istusin esimest korda. Pink oli kogu aeg sealsamas.'], 8: ['Kandsin eile leiva Valvemäele. Eile on siin ka täna, aga leib oli raske.'] },
  rein: { 7: ['Ära vaata maha. Ma tean.', 'Ilma varjuta on kergem käia. Mulle meeldis raskem.'], 8: ['Minult ei küsitud. Mina oleksin raha küsinud.', 'Ära vaata maha. Ma tean.', 'Ilma varjuta on kergem käia. Mulle meeldis raskem.'] }      // tema vari seisab ikka kail
});
/* Kelle vanad jutud (rippumine, rusikas, harutamine, magamine kail) ühel hetkel enam ei kehti: number asendab alates sellest peatükist kõik eelmised. Valib L.jutt */
juurde('jutudAsemel', {
  aadam: { 8: ['Käed on tühjad. Panin kübara nende vahele, siis nad ei otsi.', 'Selg ajab ennast ise sirgu. Ma ei ole seda palunud.'] },
  ott: { 8: ['Taon naelu. Raudseid.', 'Laev on hea katus. Kui õhtu tuleb, lähen ma nüüd magama, mitte sinna mäele.', 'Aadam käis. Istus tund aega vait ja ütles siis, et trepi neljas aste ootab.', 'Laas lõi alati ühe hoobi rohkem. Mina lõin ühe vähem. Nüüd löön täpselt.'] },
  kreet: { 8: ['Mul on nüüd kaks kätt. Teine on veel kange.', 'Needus tuleb kahe käega kiiremini lahti. Raha võtan sama palju.', 'Otil on lai selg. Lõnga läheb.', 'Lõngal on kusagil teine ots. Ma ei kiirusta.'] },
  koiemees: { 7: ['… hoia otsa … hoia …', 'Köiemees magab püsti. All on ruumi küll, aga siis läheks köis lõdvaks.', '… kas keegi tuleb … tuleb küll …'] }
});
{ const S = L.jutudSaarel = L.jutudSaarel || {}; S[2] = Object.assign(S[2] || {}, {
  rein: ['Siin tahavad kõik osta ööd. Kolme riigi kaupa olen ma vedanud, aga ööd ei ole üheski tünnis olnud.', 'Müüsin mehele padja. Ta tõi selle tagasi ja ütles, et padi ei tööta.', 'Siin tingitakse kaua. Kellelgi ei ole kiiret koju magama.', 'Homme lähen koju. Näed, kuidas kõik vait jäid? Iga kord töötab.',
    'Õhtu sadamas õhtut ei ole ja Päevasaarel on päevi üks. Need nimed pani küll mõni hiidlane.', 'Kägu ma enam ei loe. Ainult natuke. Üheksasada kaksteist.', 'Põrsas kotis läheb siin hästi. Kotis on vähemalt pime.'],
  jupp: ['Valgus ei kaalu midagi. Jupp kannab ikka kahe käega.', 'Merepõhjas on kord. Ankrud on reas. Jupp pani.', 'Uppunud küsisid, kas on juba õhtu. Jupp ütles: töö.', 'Siin on varjud kinni. Jupi vari ei ole. Jupi varjul on tööd.'] }); }
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

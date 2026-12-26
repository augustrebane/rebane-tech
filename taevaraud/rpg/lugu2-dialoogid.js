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
/* Rein on mõlemal saarel. Tema vanadel juttudel saart ei ole ja need tuleksid ette ka Päevasaare kail (kõrvallugu lõpeks Viiu sauna kõrval), seega käivad need siit alates ainult Loojasaarel. */
for (const id in D) if (D[id].npc === 'rein' && !D[id].alam && !(D[id].kui && D[id].kui.saar)) D[id].kui = Object.assign({ saar: 1 }, D[id].kui);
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

/* ================= Lühikesed ütlused =================
   jutud: sobivad igal ajal. jutudPeatykis: 6 on 6. peatükk, 7 pärast seda; kellel on number 6, sellel peab olema ka 7. Pilli vaikimise ja Uku jutu vahel on ikka 6: ükski ütlus (ka loendis jutud) ei tohi väita, et pill praegu mängib või keegi praegu tantsib.
   jutudSaarel[2]: kes seisab mõlemal saarel (Rein). Valib R.lugu.jutt(K, npc). „Homme“ ütlevad ainult Rein ja Uku. */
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
    'Isa lubas mulle pajupilli teha. Seda on lihtsam teha kui ust kinni panna.', 'Köiemees magab silmad kinni. Ma vaatasin lähedalt. Nii tehaksegi.', 'Ma lugesin lained üle. Sada tuli. Rohkem ma arve ei oska, siis alustasin uuesti.'],
  koiemees: ['… hoia otsa … hoia …', '… kas tõmban … või lasen …', '… ütle Kreedale …', 'Köiemees magab püsti. Köis on peos ja peab.', 'Köiemees norskab. Kail seisavad inimesed ja kuulavad seda nagu laulu.', 'Köiemees naeratab unes. Järjekorras vaieldakse, mida ta seal näeb.',
    'Liblikas istub köiemehe mütsi peal. Kui mees hinge tõmbab, tõstab liblikas tiibu.'],
  koolmeister: ['Küsimus esitatakse püsti seistes. Vastus samuti.', 'Kriit ei saa otsa. Alguses ma rõõmustasin.', 'Korrutustabel on neil selge. Kuni kolmesaja korda kolmesajani.', 'Arvutasin välja, mitu tundi selles tunnis on. Lastele ma vastust ei öelnud.',
    'Enne kojuminekut uut peatükki ei alustata. Nii sai see peatükk neile väga selgeks.', 'Viieteistkümnes kivi on hilinejale. Plaanis hilinejat ei ole, aga kivi on.'],
  tanel: ['Kingad on terved. Ma vaatasin. Jalgu ma ei vaata.', 'Õppisin kaks nädalat tantsima. Ema ütles, et üheks õhtuks ei ole vaja nii põhjalikult.', 'Minul on samm üks, kaks, kolm. Temal oli üks, kaks ja uks.',
    'Ta ütles: korraks. Ma arvasin, et tean, kui pikk korraks on.', 'Ta on minust poole pead lühem. Seda tean ma käe järgi.']
});
juurde('jutudPeatykis', {
  charlotte: { 6: ['Rahvas ütleb, et süüdi on pulm. Mina pean järjekorda ja vaatan, kes seda kõige valjemini ütleb.', 'Uustalu lugu tean ma peast. Tean ka seda kohta, kus pill hinge tõmbab.'],
    7: ['Pill jäi vait ja järjekord läks kaks korda pikemaks. Nüüd usuvad nad, et midagi võib lõppeda.', 'Täna küsiti minult, mis kell on. Esimest korda. Ma ei osanud vastata.'] },
  ott: { 7: ['Särk on puhas ja õhtut ei ole. Seisan nüüd ääsist natuke kaugemal.', 'Kõik on minuga nüüd väga lahked. Varem olid ka, aga siis vaatasid nad otsa.'] },
  hilja: { 6: ['Kui pill mängib, läheb jalg ise. Ära siis vaata.', 'Pilli kuuleb ka siis, kui sõrmed on kõrvas. Ma proovisin.', 'Kui sa Tanelit näed, ära ütle, et ma küsisin. Ütle, et ma müüsin. … Ära üldse midagi ütle.'],
    7: ['Nüüd võib vööd ka niisama osta. Enne ostsid kõik kaastundest, ma ju nägin.', 'Läks nii vaikseks. Räägin nüüd aeglasemalt, et juttu kauemaks jaguks.'] },
  kreet: { 6: ['Laeva alt kostab haamer. Ma ei kuula.'], 7: ['Pill jäi vait. Nüüd on haamrit rohkem kuulda.'] },
  ingel: { 7: ['Kõik räägivad nüüd õhtust. Minu majas sellest ei räägita.'] },
  truuta: { 7: ['Pill jäi vait, jah? Ma kuulsin. Vanad inimesed kuulevad vaikust kõige paremini.'] },
  uku: { 7: ['Nüüd ütlevad kõik, et uks. Aga keegi ei küsi, kelle oma.'] },
  tanel: { 7: ['Käsi ripub nüüd küljel. Imelik. See ei tea, mida seal teha.', 'Ma ei tea, kumma jalaga vaikuses alustatakse.', 'Istusin esimest korda. Pink oli kogu aeg sealsamas.'] },
  rein: { 7: ['Ära vaata maha. Ma tean.', 'Ilma varjuta on kergem käia. Mulle meeldis raskem.'] }
});
{ const S = L.jutudSaarel = L.jutudSaarel || {}; S[2] = Object.assign(S[2] || {}, {
  rein: ['Siin tahavad kõik osta ööd. Kolme riigi kaupa olen ma vedanud, aga ööd ei ole üheski tünnis olnud.', 'Müüsin mehele padja. Ta tõi selle tagasi ja ütles, et padi ei tööta.', 'Siin tingitakse kaua. Kellelgi ei ole kiiret koju magama.', 'Homme lähen koju. Näed, kuidas kõik vait jäid? Iga kord töötab.',
    'Õhtu sadamas õhtut ei ole ja Päevasaarel on päevi üks. Need nimed pani küll mõni hiidlane.', 'Kägu ma enam ei loe. Ainult natuke. Üheksasada kaksteist.', 'Põrsas kotis läheb siin hästi. Kotis on vähemalt pime.'] }); }
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

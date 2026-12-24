'use strict';
/* Taevaraud: dialoogid ja külarahva lühikesed ütlused (R.lugu.dialoogid, .jutud, .jutudPeatykis, .jutudLopp).
   Dialoog: { npc, kui, tahtsus, yks, alam, read: [[rääkija, tekst]…] (kuni 6), valikud: [{ t, viib, tegu }], tegu }.
   Näita selle tegelase dialoogidest seda, mille tingimus kehtib ja tähtsus on suurim; yks: 1 näidatakse üks kord. Tegu tehakse jutu lõpus.
   alam: 1 avaneb ainult valiku kaudu. npc: 'jutustaja' avaneb objektist (paigutuse väli dialoog).
   Id lõpuga _ytle: sama lugu siis, kui Vana Päike sai oma nime juba tagasi (lõpp „ytle"): Miina räägib ja sõna on kõigil meeles, aga seda siin ei kirjutata.
   Tähtsus: 100 põhilugu, 70 esimene kohtumine, 60 kõrvallugu jätkub, 50 ese, 40 kõrvallugu algab, 30 muu, 20 meeldetuletus. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const D = L.dialoogid = {};
const d = (id, npc, o, read, valikud) => {
  const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud;
  if (q.alam && !q.kui) q.kui = { on: ['_alam'] };                       // seda lippu ei panda kunagi: alamdialoog ei tule ise ette
};

/* ================= 1. peatükk: Nimeta hauad ================= */
d('ell_tere', 'ell', { kui: { yl: 'nimeta', etapp: 'ell' }, tahtsus: 100, tegu: { lipp: 'ell_tuttav' } }, [
  ['ell', 'Astu valguse kätte. Ütle oma nimi.'],
  ['mina', '{nimi}.'],
  ['ell', 'Hea. Siin käib neid, kes ei oska seda enam öelda.'],
  ['ell', 'Praegu on hingedeaeg. Vanasti hüüti surnud nimepidi lauda ja saadeti nimepidi tagasi. Nüüd nad tulevad, aga keegi ei tea, keda ära saata.'],
  ['ell', 'Mina koon nende nimesid kindakirjaks. Öösel harutavad kirjad end lahti. Ma ei jõua järele.'],
  ['ell', 'Nimed on kirikuraamatus. Küsi õpetajalt, kus see raamat on. Ma tahan teada, mida ta sulle vastab.'] ]);
d('ell_asjad', 'ell', { kui: { on: ['ell_tuttav'] }, tahtsus: 32, yks: 1, tegu: { ava: 'mall' } }, [
  ['ell', 'Kui leiad asja ega tea, mis see on, too see minu kätte. Küll ma ära tunnen.'],
  ['ell', 'Kui asi on neetud, võtan needuse maha. Siis läheb ka osa väest. Needus ja vägi on kedratud ühest villast.'],
  ['mina', 'Mis see maksab?'],
  ['ell', 'Lõng maksab. Mina mitte.'] ]);
d('ell_koju', 'ell', { kui: { on: ['ell_tuttav'], ei: ['lopp_anna'] }, tahtsus: 31, yks: 1 }, [
  ['ell', 'Võta see nael. Kui koju tahad, löö ta maasse ja ole tasa.'],
  ['ell', 'Mina hüüan sind õhtul niikuinii. Keda nimepidi koju hüütakse, see jõuab koju.'],
  ['mina', 'Ja tagasi?'],
  ['ell', 'Raud mäletab, kuhu ta löödi. Naelast naelani on lühike maa.'],
  ['ell', 'Kui sind lüüakse, siis sa mind ei kuule. Mine enne kõrvale.'] ]);
d('holst_tere', 'holst', { kui: { yl: 'nimeta', etapp: 'holst' }, tahtsus: 100 }, [
  ['holst', 'Ah. Uus nägu. See on hea. Nägu on hea asi.'],
  ['mina', 'Kus on kirikuraamat?'],
  ['holst', 'Raamat. Jah. Raamatud on üldiselt kirikus.'],
  ['mina', 'Miks sa seda ära ei too?'],
  ['holst', 'Mäel on libe. Ja tuul. Ja keegi peab valvama küünalt.'],
  ['jutustaja', 'Laual on küünal. See ei põle.'] ],
  [{ t: 'Ma toon raamatu ära.', viib: 'holst_tere_2' }]);
d('holst_tere_2', 'holst', { alam: 1 }, [
  ['holst', 'See on käärkambris. Kiriku all krüptis on … seal on veel hauakaevaja. Ta ei ole tööd lõpetanud.'],
  ['holst', 'Kui ta sinult midagi küsib, siis ära valeta talle. Mina valetasin. Ütlesin, et kirjutan nime hiljem juurde.'] ]);
d('holst_ootab', 'holst', { kui: { yl: 'nimeta', etapp: ['magi', 'haud', 'raamat', 'labidamees'] }, tahtsus: 20, yks: 1 }, [
  ['holst', 'Sa oled veel siin. Mina ka. See on meil ühine.'],
  ['mina', 'Kirik on mäel?'],
  ['holst', 'Oli küll. Talude taga. Raamat on käärkambris. Kõigest muust räägime teinekord.'] ]);
const RAAMAT = [['jutustaja', 'Holst võtab raamatu vastu kahe käega, ettevaatlikult, nagu lapse.'],
  ['holst', 'Peeter ütles nime ja mina hakkasin kirjutama. Kolm tähte. Siis ei teadnud neljandat enam mina ega tema. Me seisime haua ääres ja vaatasime teineteisele otsa.']];
const EDASI = [{ t: 'Raamatu esimesel lehel on veel midagi.', viib: 'holst_esileht' }];
d('holst_raamat_vaba', 'holst', { kui: { yl: 'nimeta', etapp: 'tagasi', on: ['liisu_vaba'] }, tahtsus: 102 }, RAAMAT.concat([
  ['mina', 'Liisu.'],
  ['holst', 'Liisu. Ma ristisin ta ise. Ta karjus nii, et küünlad värisesid.'],
  ['jutustaja', 'Ta võtab sule kätte. Siis paneb ta sule käest. „Ma kirjutan homme,“ ütleb ta.'] ]), EDASI);
d('holst_raamat_raud', 'holst', { kui: { yl: 'nimeta', etapp: 'tagasi', on: ['liisu_raud'] }, tahtsus: 101 }, RAAMAT.concat([
  ['holst', 'Kas sa said teada, kuidas teda kutsuti?'],
  ['mina', 'Nimi jäi hauakaevaja labida rauda.'],
  ['holst', 'Siis on see vähemalt kusagil alles. Minu käes ei olnud.'] ]), EDASI);
d('holst_raamat_eitea', 'holst', { kui: { yl: 'nimeta', etapp: 'tagasi', ei: ['liisu_vaba', 'liisu_raud'] }, tahtsus: 100 }, RAAMAT.concat([
  ['holst', 'Kas ta ütles sulle selle nime?'],
  ['mina', 'Ta küsis seda minult.'],
  ['holst', 'Jah. Minult ka.'] ]), EDASI);
d('holst_esileht', 'holst', { alam: 1, tegu: { lipp: 'peatykk1_labi', alusta: 'kroon' } }, [
  ['holst', 'Seitse rida, kõik noaga maha kraabitud. Nende all on veel kiri. See on vanas keeles ja mina seda lugeda ei oska.'],
  ['mina', 'Kes oskab?'],
  ['holst', 'Ell räägib Ussikuninga kroonist. Kellel see peas on, see loeb vana kirja. Mina olen õpetaja. Mina niisuguseid asju ei usu.'],
  ['jutustaja', 'Siis surub ta sulle pihku vana sõle. „See kingiti kirikule. Võta ära,“ ütleb ta. „Öösiti see nutab.“'],
  ['jutustaja', 'Ta vaatab kaevu poole. „Muide, Viiu otsis sind,“ ütleb ta. „Kaevus on ussid. Palju usse.“'] ]);

/* ---------- Esimesed kohtumised ---------- */
d('laas_tere', 'laas', { kui: { on: ['ell_tuttav'] }, tahtsus: 70, yks: 1, tegu: { lipp: 'laas_tuttav', ava: 'sepp' } }, [
  ['laas', 'Seisa. Vasak saabas naksub. Tulid mere poolt.'],
  ['mina', 'Kust sa tead?'],
  ['laas', 'Liiv krigiseb.'],
  ['laas', 'Ma ei näe, aga raud räägib. Iga raud ütleb, kelle käes ta on olnud. Mõni ei jäta jutustamist järele.'],
  ['laas', 'Too mulle kõik, mida ise ei kanna. Sulatan, parandan, koon kirja ümber. Ainult ära küsi, mida ma viimati nägin.'] ]);
d('rein_tere', 'rein', { kui: { on: ['ell_tuttav'] }, tahtsus: 70, yks: 1, tegu: { lipp: 'rein_tuttav', ava: 'pood' } }, [
  ['rein', 'Tere-tere! Elus? Väga hea. Elusatele müün kallimalt.'],
  ['rein', 'Hiiu Rein. Sool, raud, riie. Nalja saad kauba peale. Nalja eest raha võtta oleks pettus.'],
  ['mina', 'Mida üks hiidlane siin teeb?'],
  ['rein', 'Lahkub. Juba terve aasta. Sõuad otse merele ja jõuad samasse randa. Meri on vist ka hiidlane, midagi ta käest ära ei anna.'],
  ['rein', 'Kui julgust on, siis kotis on põrsas. Sisse vaadata ei saa, aga ära viia võib.'] ]);
d('viiu_tere', 'viiu', { kui: { on: ['ell_tuttav'] }, tahtsus: 70, yks: 1, tegu: { lipp: 'viiu_tuttav', ava: 'ravi' } }, [
  ['viiu', 'Näita käsi. Teine pool ka. Keel. Hea.'],
  ['viiu', 'Ravin kõike peale surma ja kangekaelsuse. Esimese vastu ei ole rohtu, teise vastu ei võeta.'],
  ['viiu', 'Elujook on punases pudelis, väejook sinises. Ära aja segi. Rein ajas.'],
  ['mina', 'Mis temaga juhtus?'],
  ['viiu', 'Oli kaks tundi vait. Kõigil oli väga rahulik.'] ]);
d('jaen_tere', 'jaen', { kui: { on: ['ell_tuttav'], ei: ['jaen_laks'] }, tahtsus: 70, yks: 1 }, [
  ['jaen', 'Jõudsid siis üles. Enamik jõuab.'],
  ['mina', 'Kas sa viid mu tagasi ka?'],
  ['jaen', 'Ma võin sõuda. Jõuame siiasamasse.'],
  ['jaen', 'Mullu tahtis tagasi üks lambakaupmees. Sõudsime kolm päeva. Ta maksis iga päeva eest eraldi.'],
  ['mina', 'Kus ta nüüd on?'],
  ['jaen', 'Mäel.'] ]);
d('miina_tere', 'miina', { kui: { on: ['ell_tuttav'], ei: ['lopp_ytle'] }, tahtsus: 70, yks: 1, tegu: { lipp: 'miina_tuttav', alusta: 'sona' } }, [
  ['jutustaja', 'Kaevu juures istub tüdruk, sõrmed söega koos. Ta vaatab su saapaid, siis nägu, siis noogutab.'],
  ['mina', 'Kuidas sind hüütakse?'],
  ['jupp', 'Miina. Miina ei räägi. Jupp räägib.'],
  ['jupp', 'Miina andis tööd: vii pildid pimedasse, neile, kes ei näe. Jupp viis. Viis viis.'],
  ['jupp', 'Miina istus seni Jupi koha peal. Ootamine ei jäänud seisma.'],
  ['jutustaja', 'Miina lükkab sinu poole sileda kivi. Sellel on punane joon.'] ]);
d('jupp_tere', 'jupp', { kui: { on: ['ell_tuttav'], ei: ['jupp_kaasas'] }, tahtsus: 70 }, [
  ['jupp', 'Töö. Anna tööd. Jupp seisab. Jupp ei taha seista.'],
  ['mina', 'Kelle oma sa oled?'],
  ['jupp', 'Nurme Villemi. Peremees läks ämbrit tooma. Ütles: oota siin. See on töö. Jupp ootab.'],
  ['mina', 'Kaua juba?'],
  ['jupp', 'Aasta. Neli kuud. Kolm päeva. Ootamine on kõige raskem töö. Luud tahab pühkida. Ratas tahab veereda.'] ],
  [{ t: 'Tule kaasa. Korja raha ja kanna kraami.', viib: 'jupp_tuleb' }, { t: 'Oota siis edasi.', viib: 'jupp_ootab' }]);
d('jupp_tuleb', 'jupp', { alam: 1, tegu: { lipp: 'jupp_kaasas' } }, [
  ['jupp', 'Raha! Kraam! See on töö! Jupp teeb!'],
  ['jutustaja', 'Ta veereb kolm sammu, peatub ja pöörab paja tagasi kaevu poole.'],
  ['jupp', 'Miina. Kui peremees tuleb, siis näita talle: Jupp tuleb kohe.'] ]);
d('jupp_ootab', 'jupp', { alam: 1 }, [
  ['jupp', 'Jupp ootab. Jupp oskab. Jupp ainult ei taha.'] ]);

/* ---------- Kõrvallood, mis algavad 1. peatükis ---------- */
d('viiu_koputaja', 'viiu', { kui: { on: ['viiu_tuttav'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'koputaja' } }, [
  ['viiu', 'Sa lähed mäele. Siis vaata üks haud üle.'],
  ['viiu', 'Igal õhtul koputab keegi mu uksele. Kaks korda, vaikselt. Teised kraabivad. See koputab nagu inimene, kes teab, kus lävepakk on.'],
  ['mina', 'Kas sa oled lahti teinud?'],
  ['viiu', 'Ei. Ma matsin oma mehe ise. Andrese. Nimepidi, rist peal. Ta peaks olema sellel mäel ainus, kes magab.'],
  ['viiu', 'Vaata, kas haud on terve. Rohkem ei ole vaja.'] ]);
d('viiu_rada', 'viiu', { kui: { yl: 'koputaja', etapp: 'viiu' }, tahtsus: 60 }, [
  ['mina', 'Haud on terve. Aga sealt tuleb rada otse sinu ukse taha.'],
  ['viiu', 'Palju kordi käidud?'],
  ['mina', 'Iga õhtu.'],
  ['jutustaja', 'Viiu laob pudeleid ritta. Siis laob ta need uuesti.'],
  ['viiu', 'Ma ütlen talle enne magamaminekut head ööd. Nimepidi. Harjumus. Teised eksivad ära, sest keegi ei hüüa neid. Tema tuleb, sest mina hüüan.'],
  ['viiu', 'Vii talle kindad, need jäid minu kätte. Muu ütlen ma ise. See tähendab, ei ütle.'] ]);
d('andrese_rist', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Sa paned kindad ristipuu otsa, ühe kummalegi poole. Nüüd on ristil käed.'],
  ['jutustaja', 'Kindad on seestpoolt soojad.'] ]);
d('viiu_vaikus', 'viiu', { kui: { yl: 'koputaja', etapp: 'ohtu' }, tahtsus: 60, tegu: { lipp: 'koputaja_labi' } }, [
  ['viiu', 'Eile ma ei öelnud.'],
  ['mina', 'Kas keegi koputas?'],
  ['viiu', 'Ei.'],
  ['jutustaja', 'Ta paneb ühe pudeli vale koha peale ega paranda seda.'],
  ['viiu', 'Nii peabki olema. Ma ainult ei teadnud, et siis nii vaikne on.'],
  ['viiu', 'Võta see sõlg. Küla viimane pulm oli minu oma. Kirstu põhjas ei soojenda see kedagi.'] ]);

d('viiu_mesi', 'viiu', { kui: { on: ['viiu_tuttav'] }, tahtsus: 41, yks: 1, tegu: { alusta: 'mesi' } }, [
  ['viiu', 'Mul on haavadele mett vaja. Männi Kaarlil olid tarud. Katku eest kolis ta perega puu otsa ja elas seal terve suve.'],
  ['viiu', 'Sügisel tuli ta alla leiba küsima. Rohkem ta üles ei läinud.'],
  ['viiu', 'Kui peremees sureb, tuleb mesilastele öelda. Koputad tarule ja ütled, kes suri. Muidu jäävad nad ootama.'],
  ['mina', 'Ja keegi ei ole öelnud?'],
  ['viiu', 'Siis ei öelnud enam keegi kellelegi midagi. Mine ja ütle. Viisakalt.'] ]);
d('manni_taru', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Sa koputad tarule kolm korda. Sumin jääb vait.'],
  ['mina', 'Männi Kaarel on surnud.'],
  ['jutustaja', 'Tükk aega ei juhtu midagi. Siis tulevad nad välja, ükshaaval, keset sügist, ja lendavad ühes reas Katkumäe poole.'] ]);
d('viiu_mesi_lopp', 'viiu', { kui: { yl: 'mesi', etapp: 'viiu' }, tahtsus: 60, tegu: { lipp: 'mesi_labi' } }, [
  ['mina', 'Nad lendasid mäele ja laskusid ühele nimeta hauale.'],
  ['viiu', 'Siis on see Kaarli oma. Üks on jälle teada.'],
  ['jutustaja', 'Viiu kirjutab nime söega sauna seinale. Seal on neid juba kolm.'],
  ['jutustaja', 'Aknalaual on tükk kärge, värske ja soe, ja selle peal Männi talu märk. Keegi ei ole neid toonud.'] ]);

d('rein_nali', 'rein', { kui: { on: ['rein_tuttav'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'nali' } }, [
  ['rein', 'Kuula nüüd. Läheb hiidlane taevasse ja koputab. „Kes seal?“ küsib Peetrus. „Priit Hiiumaalt.“'],
  ['rein', 'Peetrus vaatab raamatusse ja ütleb: sinu aeg ei ole veel käes. Ja hiidlane vastab …'],
  ['jutustaja', 'Rein jääb vait. Sa ei ole teda enne vait näinud.'],
  ['rein', 'Lõpu rääkis alati Priit. Meil oli nii jagatud: mina algus, tema lõpp. Raha ka pooleks.'],
  ['rein', 'Ta jäi mullu novembris Lootuse trümmi. Mina seisin tekil ja rääkisin nalja. Ma ei ole seal pärast käinud. Mul on kaup.'],
  ['rein', 'Kui sa sinnakanti satud, siis vaata, kas … Noh. Vaata.'] ]);
d('rein_nali_lopp', 'rein', { kui: { yl: 'nali', etapp: 'rein' }, tahtsus: 60, tegu: { lipp: 'nali_labi' } }, [
  ['mina', 'Peetrus ütleb: sinu aeg ei ole veel käes. Hiidlane ütleb: ma tean. Ma tulin kohta kinni panema. Rein tuleb hiljem.'],
  ['jutustaja', 'Rein ei naera.'],
  ['jutustaja', 'Siis naerab. Nii kaua, et Viiu tuleb saunast vaatama ja läheb vaikselt tagasi.'],
  ['rein', '„Rein tuleb hiljem.“ Igavene Priit. Nii halb nali.'],
  ['rein', 'See sõrmus oli meil kahe peale. Võta sina. Mulle jääb nali.'] ]);
d('rein_leib', 'rein', { kui: { on: ['rein_tuttav'] }, tahtsus: 41, yks: 1, tegu: { alusta: 'leib' } }, [
  ['rein', 'Mul on jahu. Kolm kotti. Mul on soola. Mul on isegi võid, ära küsi, kust. Ja leiba ei ole.'],
  ['mina', 'Miks?'],
  ['rein', 'Juuretis suri ära. Ilma juureta ei tule leiba, tuleb kivi. Sain kolm kivi. Ühe müüsin Holstile.'],
  ['rein', 'Allika perenaise leivaastja oli vanem kui kirik. Seal ei läinud leib hallitama ja kaev ei kuivanud. Kui juurt kusagil veel on, siis seal.'] ]);
d('leivaastja', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Astja seisab pulmalaua otsas, kaetud puhta rätiga. Juuretis selle sees kerkib. Keegi on seda eile söötnud.'],
  ['jutustaja', 'Su selja taga seisab perenaine, käed jahused. Ta ei tule lähemale. „Kellele?“ küsib ta.'],
  ['mina', 'Ellile. Laasile. Viiule. Reinule. Holstile. Miinale.'],
  ['jutustaja', 'Ta noogutab iga nime juures, nagu loeks lauale lusikaid. Siis murrab ta tüki juuretist ja paneb selle sulle pihku.'],
  ['jutustaja', '„Iga päev tuleb sööta,“ ütleb perenaine. Ta on juba mullu augustist saadik surnud.'] ]);
d('rein_leib_lopp', 'rein', { kui: { yl: 'leib', etapp: 'rein' }, tahtsus: 60, tegu: { lipp: 'leib_labi' } }, [
  ['jutustaja', 'Pool küla seisab ahju ümber ja hingab sisse. Siis tuleb välja esimene leib.'],
  ['rein', 'Esimene viil on selle oma, kes juure tõi. Nii on õige. Hiiumaal oleks see maha müüdud.'],
  ['jutustaja', 'Viiu paneb teise viilu aknalauale, väljapoole. Keegi ei küsi, kellele.'],
  ['rein', 'Juuretise seest tuli välja puust märk, kaks lainet. Allika oma. Võta ära, enne kui ma selle maha müün.'],
  ['rein', 'Ma tahtsin nalja teha, aga suu on leiba täis.'] ]);

d('laas_vaen', 'laas', { kui: { on: ['laas_tuttav'] }, tahtsus: 41, yks: 1, tegu: { alusta: 'vaen' } }, [
  ['laas', 'Õhtuti vaidlevad taludes kaks meest, üks ühel ja teine teisel pool aeda. Kuulen iga sõna.'],
  ['laas', 'Karja mees ütleb, et Hundi varastas lehma piima ja viimaks lehma. Hundi mees ütleb, et lehm tuli ise koju. Siis hakatakse otsast peale.'],
  ['mina', 'Kaua nad on vaielnud?'],
  ['laas', 'Kuuskümmend viis aastat. Enne isad, siis pojad. Nüüd on pojad surnud ja vaidlevad edasi. Hääle järgi ei tee vahet.'],
  ['laas', 'Keegi jõi selle piima ära. Saa teada, kes. Ma tahan ükskord magada.'] ]);
d('piirikivi_kauss', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Sa paned kausi kivile. Kahelt poolt aeda tulevad kaks meest ja vaatavad kaussi.'],
  ['mina', 'Piima viis Karja Mai. Igal õhtul, ussile. Lehma võttis ta kord kaheks päevaks kaasa.'],
  ['jutustaja', '„Meie Mai?“ küsib üks. „Teie Mai,“ ütleb teine.'],
  ['jutustaja', '„Siis oli Punik aus lehm,“ ütleb esimene. „Paremat lehma sul ei olnudki,“ ütleb teine. „Ma oleksin võinud seda varem öelda.“'],
  ['jutustaja', 'Nad istuvad kõrvuti aia peale. Natukese aja pärast ütleb üks: „Aed on ikkagi minu maa peal.“'] ]);
d('laas_vaen_lopp', 'laas', { kui: { yl: 'vaen', etapp: 'laas' }, tahtsus: 60, tegu: { lipp: 'vaen_labi', anna: { mark: 'hundi' } } }, [
  ['laas', 'Jäid vait. Siis kuulsin, kuidas nad naersid. Siis jäid jälle vait.'],
  ['laas', 'Kummaline. Ma kuulan iga õhtu ja nüüd on selle koha peal auk.'],
  ['laas', 'Mõlemad jätsid oma märgi. Kui paned need ühte rauda, hakkavad nad seal uuesti vaidlema. Raud läheb sellest vihaseks ja tugevaks. Kandjal läheb raskemaks.'] ]);

/* ================= 2. peatükk: Varastatud kroon ================= */
d('viiu_kaev', 'viiu', { kui: { yl: 'kroon', etapp: 'viiu' }, tahtsus: 100 }, [
  ['viiu', 'Vaata kaevu. Esimese ussi viskasin välja. Teise ka. Kümnenda juures sain aru, et nad ei tule niisama. Nad tulevad kellegi järele.'],
  ['viiu', 'Kaks päeva tagasi roomas mõisa poolt siia üks sulane. Rästik oli hammustanud. Käsi on must küünarnukini.'],
  ['viiu', 'Katku ma tunnen. Seda mürki mitte. See ei taha teda tappa. See ootab.'],
  ['mina', 'Mida?'],
  ['viiu', 'Küsi temalt endalt. Minule ütles ta, et ei tea midagi. Ta valetab halvasti. See on hea märk.'] ]);
d('tonis_palavik', 'tonis', { kui: { yl: 'kroon', etapp: 'tonis' }, tahtsus: 100, tegu: { lipp: 'tonis_raakis' } }, [
  ['jutustaja', 'Tõnis lamab näoga seina poole. Parem käsi on linaga kinni mähitud.'],
  ['tonis', 'Ära vaata kätt. … Vaata siis. See käsi võttis.'],
  ['tonis', 'Vanaema Mai rääkis mulle Ussikuningast. Et piima juues paneb ta krooni kausi kõrvale. Vanaema rääkis seda ilusa loona. Mina kuulasin nagu varas.'],
  ['tonis', 'Viisin piima. Ta jõi. Ta usaldas kaussi.'],
  ['mina', 'Kus kroon on?'],
  ['tonis', 'Uppunud külas, kellatorni juures kirstus. Vii see talle tagasi. Vanaema pani talle nime ka. Midagi piimaga.'] ]);
d('tonis_ootab', 'tonis', { kui: { yl: 'kroon', etapp: ['kyla', 'torn', 'pesa', 'ussikuningas'] }, tahtsus: 20, yks: 1 }, [
  ['tonis', 'Kas sa oled seal juba käinud? … Ära vasta.'],
  ['tonis', 'Uppunud külas teadis iga häll seda laulu, kus uss joob piima. Vanaema laulis seda meile ka.'],
  ['tonis', 'Ta ütles, et kui hüüda ussi õige nimega, jääb ta kuulama. Mina hüüdsin teda ainult ussiks.'] ]);
d('holst_kell', 'holst', { kui: { on: ['tonis_raakis'], ei: ['lopp_ytle'] }, tahtsus: 45, yks: 1, tegu: { lipp: 'kell_algas', alusta: 'kell' } }, [
  ['holst', 'Kas sa Uppunud külla lähed? Seal oli õhtukell.'],
  ['holst', 'Kui seda löödi, pani rahvas töö käest. Mina istusin kirikutrepil ja vaatasin, kuidas taevas läks …'],
  ['mina', 'Milliseks?'],
  ['holst', 'Selliseks. Sa tead küll. Selle kohta on sõna, ma olen seda kantslist öelnud.'],
  ['jutustaja', 'Ta nipsutab sõrmi. Üks kord, teine kord. Siis vaatab oma kätt.'],
  ['holst', 'Kui kell kusagil alles on, siis löö seda. Võib-olla tuleb meelde.'] ]);
d('raba_kella_loo', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Sa lööd. Kell võpatab ja laugastel jooksevad ringid. Häält ei ole.'],
  ['jutustaja', 'Kell teeb kõike, mida kell tegema peab. Puudu on ainult see, mida ta ütleks.'] ]);
d('holst_kell_lopp', 'holst', { kui: { yl: 'kell', etapp: 'holst', ei: ['lopp_ytle'] }, tahtsus: 60, tegu: { lipp: 'kell_labi' } }, [
  ['mina', 'Kell ei tee häält. Nimi on ära sulanud, alles on kaks viimast tähte: H ja A.'],
  ['holst', 'Need valati paarina. Hommikune on Koit. Me ütlesime neid alati koos: Koit ja …'],
  ['jutustaja', 'Ta suu jääb lahti. Siis paneb ta selle kinni nagu raamatu.'],
  ['holst', 'Kolm aastat tagasi ma seda veel ütlesin. Ma mäletan, et ütlesin. Rohkem ei mäleta.'],
  ['holst', 'Võta kellanöör. Kellamees tõmbas seda, kuni vesi tuli. Keegi ei ärganud ja see ei olnud tema süü. Keegi peab seda ükskord valjusti ütlema.'] ]);
/* Sama lugu pärast lõppu „ytle": sõna on tagasi ja kell saab hääle */
d('holst_kell_ytle', 'holst', { kui: { on: ['lopp_ytle'], ei: ['kell_algas'] }, tahtsus: 45, yks: 1, tegu: { lipp: 'kell_algas', alusta: 'kell' } }, [
  ['holst', 'Rabas on üks kell, mida keegi ei ole kolm aastat kuulnud. Uppunud küla õhtukell. Vanasti istusin ma kirikutrepil ja ootasin seda.'],
  ['holst', 'Sõna on meil nüüd olemas. Nüüd tahaksin ma kella ka. Otsi see üles ja löö seda.'] ]);
d('holst_kell_lopp_ytle', 'holst', { kui: { yl: 'kell', etapp: 'holst', on: ['lopp_ytle'] }, tahtsus: 61, tegu: { lipp: 'kell_labi' } }, [
  ['mina', 'Ma lõin kella. Häält ei tulnud.'],
  ['holst', 'Sa lõid päeval. See on õhtukell. Oota natuke.'],
  ['jutustaja', 'Taevas läheb punaseks. Raba poolt tuleb hääl, madal ja soe, ja terve küla paneb töö käest.'],
  ['holst', 'Kellamehe isa ütles alati, et kell kuulab oma nime peale. Nüüd on teda jälle hüütud.'],
  ['holst', 'Võta kellanöör. Kellamees tõmbas seda, kuni vesi tuli. See ei olnud tema süü. Nüüd on see valjusti öeldud.'] ]);
d('holst_kroon', 'holst', { kui: { yl: 'kroon', etapp: 'tagasi' }, tahtsus: 100, tegu: { lipp: 'peatykk2_labi', alusta: 'hiis' } }, [
  ['holst', 'Pane kroon pähe. Loe. Kiiresti, enne kui ma ümber mõtlen.'],
  ['jutustaja', 'Kraabitud leht hakkab hõõguma. Nimesid enam ei ole. Nende all on neli rida.'],
  ['mina', '„Siin oli seitse nime. Kirjutasin need üles ja all liigutati. Kraapisin need maha. Mida nad tegid, seda küsi kividelt hiies.“'],
  ['holst', 'Õpetaja Knorr. Minu eelkäija eelkäija. Ta kirjutas kõik üles, ka koha, kus … Ei. See ei puutu asjasse.'],
  ['mina', 'Mis koha?'],
  ['holst', 'Näe, küünal kustus ära. Mine Laasi juurde, tema teab teed hiide.'] ]);

/* ---------- Bossid: pärast võitu ---------- */
d('labidamees_teab', 'labidamees', { kui: { nimi: 'Liisu', ei: ['liisu_vaba', 'liisu_raud'] }, tahtsus: 100 }, [
  ['labidamees', 'Kõiki teisi ma mäletan. Nurme rahvas tahtis kõrvuti. Õpetaja proua sai kuivema koha.'],
  ['labidamees', 'Ainult tema … Ma ütlesin õpetajale tema nime. Pärast ei olnud seda enam mul ega õpetajal.'] ],
  [{ t: 'Ütle talle nimi: „Liisu.“', viib: 'labidamees_vaba' }, { t: 'Jäta nimi labida rauda ja võta raud endale.', viib: 'labidamees_raud' }]);
d('labidamees_vaba', 'labidamees', { alam: 1, tegu: { lipp: 'liisu_vaba', anna: { mark: 'koidu' } } }, [
  ['mina', 'Liisu.'],
  ['labidamees', 'Liisu. Jah. Esimese hüüdmise peale ei tulnud ta kunagi.'],
  ['jutustaja', 'Ta läheb trepist üles. Labida jätab ta maha, varre küljes Koidu talu märk. Väikse haua juures silub keegi veel korra mulda ja jääb siis vait.'] ]);
d('labidamees_raud', 'labidamees', { alam: 1, tegu: { lipp: 'liisu_raud', anna: { tooraine: { taevas: 1 } } } }, [
  ['jutustaja', 'Sa ütled nime labidale. Raud läheb korraks soojaks ja jääb siis raskemaks, kui ta enne oli.'],
  ['labidamees', 'Kas ta on nüüd seal sees?'],
  ['mina', 'Nimi on.'],
  ['labidamees', 'Siis kanna seda ettevaatlikult. Ta on kuuene.'] ]);
d('labidamees_eitea', 'labidamees', { kui: { eiNimi: 'Liisu' }, tahtsus: 90 }, [
  ['labidamees', 'Sina ka ei tea.'],
  ['mina', 'Ei.'],
  ['labidamees', 'Ei ole midagi. Õpetaja ka ei tea. Ma kaevan edasi, kuni tuleb keegi, kes teab.'] ]);
d('ussikuningas_teab', 'ussikuningas', { kui: { nimi: 'Piimasuu', ei: ['piimasuu_vaba', 'piimasuu_raud'] }, tahtsus: 100 }, [
  ['ussikuningas', 'Mai tuli igal õhtul. Siis kasvas ta suureks ja enam ei tulnud. Ma pesin kaussi ise.'],
  ['jutustaja', 'Kroon on sinu käes. Uss ei vaata seda. Ta vaatab kaussi.'] ],
  [{ t: 'Anna nimi tagasi: „Piimasuu. Maga nüüd.“', viib: 'ussikuningas_vaba' }, { t: 'Jäta nimi krooni sisse ja võta selle vägi endale.', viib: 'ussikuningas_raud' }]);
d('ussikuningas_vaba', 'ussikuningas', { alam: 1, tegu: { lipp: 'piimasuu_vaba', anna: { mark: 'karja' } } }, [
  ['mina', 'Piimasuu. Maga nüüd.'],
  ['ussikuningas', 'Kroon jäta endale. See on raske ja ma ei ole kunagi aru saanud, milleks see hea on. Kauss jäta siia.'],
  ['jutustaja', 'Ta lükkab ninaga su ette puust kaldristi, Karja talu märgi. Siis tõmbub ta kerra nagu väike uss kivi all. Kaugel külas lakkab Tõnis värisemast.'] ]);
d('ussikuningas_raud', 'ussikuningas', { alam: 1, tegu: { lipp: 'piimasuu_raud', anna: { tooraine: { taevas: 1 } } } }, [
  ['jutustaja', 'Sa ütled nime kroonile. Kroon läheb soojaks. Selle sees liigub miski pikk ja aeglane.'],
  ['ussikuningas', 'Siin on kitsas.'],
  ['jutustaja', 'Nahk on alles, aga selle sees ei ole enam kedagi. Kaugel külas lakkab Tõnis värisemast.'] ]);
d('ussikuningas_eitea', 'ussikuningas', { kui: { eiNimi: 'Piimasuu' }, tahtsus: 90 }, [
  ['ussikuningas', 'Kuidas Mai mind hüüdis?'],
  ['mina', 'Ma ei tea.'],
  ['ussikuningas', 'Siis on ta nüüd päriselt läinud. Võta kroon. Mul ei ole kedagi, kelle jaoks seda kanda.'],
  ['jutustaja', 'Mürk läheb maa sisse tagasi. Kaugel külas lakkab Tõnis värisemast.'] ]);
d('suurtamm_teab', 'suurtamm', { kui: { nimi: 'Maret', ei: ['maret_vaba', 'maret_raud'] }, tahtsus: 100 }, [
  ['suurtamm', 'Nad kirjutasid mu kohta: nõid. Ma istutasin puid ja kastsin neid.'],
  ['suurtamm', 'Kohtus seisis üks laps. Ta vaatas mulle otsa ja rääkis õigust. Ma tahtsin talle öelda, et ta ei kardaks. Ei lubatud.'] ],
  [{ t: 'Anna nimi tagasi: „Maret. Ma viin lapsele su sõna.“', viib: 'suurtamm_vaba' }, { t: 'Jäta nimi kirve sisse ja võta raud endale.', viib: 'suurtamm_raud' }]);
d('suurtamm_vaba', 'suurtamm', { alam: 1, tegu: { lipp: 'maret_vaba', anna: { mark: 'pihlaka' } } }, [
  ['mina', 'Maret. Ma viin lapsele su sõna.'],
  ['suurtamm', 'Ütle talle, et ta rääkis õigust. Puud kuulasid tõesti. Nad kuulavad siiani.'],
  ['jutustaja', 'Kirved kukuvad ükshaaval tüvest välja, kõik sada. Viimase varrel on Pihlaka talu märk. Siis laulab hiies üks lind. Natukese aja pärast teine.'] ]);
d('suurtamm_raud', 'suurtamm', { alam: 1, tegu: { lipp: 'maret_raud', anna: { tooraine: { taevas: 2 } } } }, [
  ['jutustaja', 'Sa ütled nime kirvele. Tera tumeneb ja läheb raskeks.'],
  ['suurtamm', 'Jälle raud. Ikka raud.'],
  ['jutustaja', 'Lehed langevad kõik korraga. Hiies on vaikne.'] ]);
d('suurtamm_eitea', 'suurtamm', { kui: { eiNimi: 'Maret' }, tahtsus: 90 }, [
  ['suurtamm', 'Ka sina ei tea, kuidas mind hüüti.'],
  ['mina', 'Kohtupaberis seda ei ole.'],
  ['suurtamm', 'Siis on läinud nii, nagu nad tahtsid.'] ]);
d('tuhaparun_lopp', 'tuhaparun', { kui: { ei: ['reinhold_vaba', 'reinhold_raud'] }, tahtsus: 100 }, [
  ['tuhaparun', 'Vabandage. Kas te oskate öelda, kelle maja see on?'],
  ['tuhaparun', 'Siin on külm. Kas mind on kutsutud? Ma ei taha kellelegi tüli teha.'] ],
  [{ t: 'Ütle talle, kes ta on.', viib: 'tuhaparun_vaba' }, { t: 'Ära ütle midagi ja võta raud.', viib: 'tuhaparun_raud' }]);
d('tuhaparun_vaba', 'tuhaparun', { alam: 1, tegu: { lipp: 'reinhold_vaba', anna: { mark: 'tuhja' } } }, [
  ['mina', 'Sa oled Reinhold. See on sinu maja.'],
  ['tuhaparun', 'Reinhold. See on ju täiesti tavaline nimi.'],
  ['mina', 'On.'],
  ['tuhaparun', 'Kui kahju. Ma arvasin kogu aeg, et see on suurem.'],
  ['jutustaja', 'Raud kustub. Korraks on selle sees ühe vana mehe nägu. Siis ei ole seal enam kedagi ja maha kukub üks talumärk, tühi ruut.'] ]);
d('tuhaparun_raud', 'tuhaparun', { alam: 1, tegu: { lipp: 'reinhold_raud', anna: { tooraine: { taevas: 2 } } } }, [
  ['jutustaja', 'Sa ei ütle midagi. Ta noogutab viisakalt, nagu oleksid sa teenija.'],
  ['tuhaparun', 'Ma ootan siin. Keegi tuleb kindlasti ja ütleb, kes ma olen.'],
  ['jutustaja', 'Keegi ei tule.'] ]);

/* ---------- Kõrvallood pärast 1. peatükki ---------- */
d('laas_solg', 'laas', { kui: { on: ['peatykk1_labi', 'laas_tuttav'] }, tahtsus: 46, yks: 1, tegu: { alusta: 'solg' } }, [
  ['laas', 'Mis sul seal kotis nutab? Anna siia. Ära hinga.'],
  ['jutustaja', 'Ta hoiab nimetut sõlge kõrva juures nagu merekarpi.'],
  ['laas', 'Nutab küll. Aga ilusti, laulu moodi. Mitte nagu need seal mäel.'],
  ['mina', 'Kelle oma see on olnud?'],
  ['laas', 'Nime ei ütle. Vii ta sinna, kus nutetakse valesti. Las ta kuuleb ja parandab. Siis too tagasi.'] ]);
d('laas_solg_lopp', 'laas', { kui: { yl: 'solg', etapp: 'laas' }, tahtsus: 60, tegu: { nimi: 'Meelitu', lipp: 'solg_labi' } }, [
  ['mina', 'Leinajad jäid vait. Nii, nagu oleks keegi laulnud nende laulu lõpuni.'],
  ['jutustaja', 'Laas paneb sõle kõrva juurde ja naeratab. Seda juhtub harva.'],
  ['laas', 'Meelitu. Ta õpetas teisi nutma. Enne teda ei osanud siin keegi.'],
  ['laas', 'Nutuga on nagu rauaga. Kui pooleli jätad, läheb hapraks.'],
  ['laas', 'Sõle taga on Luige talu märk. Sina seda sinna ei pannud. Leinajad maksavad, kui laul on õige.'] ]);
d('laas_punane', 'laas', { kui: { on: ['peatykk1_labi', 'laas_tuttav'], ei: ['lopp_ytle'] }, tahtsus: 36, yks: 1 }, [
  ['laas', 'Isa õpetas mulle raua värvid selgeks, enne kui lubas haamrit tõsta. Valge, kollane, punane, must.'],
  ['laas', 'Aga musta ees on veel üks punane. Viimane ja kõige vaiksem. Sellel oli oma nimi.'],
  ['mina', 'Mis nimi?'],
  ['laas', 'Sama, mis taeval siis, kui päike on juba läinud. Isa ütles: oota, kuni raud on nagu … ja näitas uksest välja.'],
  ['jutustaja', 'Ta näitab uksest välja. Väljas on hall.'],
  ['laas', 'Kolm aastat olen seda sõna otsinud. Iga õhtu löön selle pärast ühe hoobi mööda.'] ]);
d('rein_sona', 'rein', { kui: { on: ['peatykk1_labi', 'rein_tuttav'], ei: ['lopp_ytle'] }, tahtsus: 36, yks: 1 }, [
  ['rein', 'Mu ema ütles ikka: hiidlane teeb tööd koidust …'],
  ['mina', 'Koidust?'],
  ['rein', 'Koidust, noh, selle teiseni. Mis õhtul on. Need käisid koos nagu kirves ja vars.'],
  ['rein', 'Nüüd on vars alles ja kirvest ei ole. Või vastupidi.'],
  ['rein', 'Ütlen siis, et hiidlane teeb tööd kogu aeg. See on vale, aga vähemalt on kõik sõnad olemas.'] ]);
d('ell_punane', 'ell', { kui: { on: ['peatykk2_labi'], ei: ['lopp_ytle'] }, tahtsus: 28, yks: 1 }, [
  ['ell', 'Kui ma väike olin, hüüti meid õhtul tuppa nii: tulge sisse, taevas on juba …'],
  ['ell', 'Ja me tulime. Me teadsime, mida see tähendab. Külmaks läheb ja putru saab.'],
  ['mina', 'Taevas on juba mis?'],
  ['ell', 'No punane. Aga sellel punasel oli nimi, nii nagu lehmal on nimi. Ilusam kui lehmal.'],
  ['ell', 'Kindas tean ma teda veel. Kolm silma laiuse peale ja kõik.'] ]);
d('jaen_sona', 'jaen', { kui: { on: ['peatykk1_labi'], ei: ['jaen_laks'] }, tahtsus: 36, yks: 1 }, [
  ['jaen', 'Õhtuti sidusin ma paadi kinni ja ütlesin ühe sõna. Nii on ikka tehtud. Kes merelt tuli, see ütles.'],
  ['mina', 'Mis sõna?'],
  ['jaen', 'Ütlesin seda tuhat aastat. Nüüd seon vaikides.'],
  ['jaen', 'Vaatasid lääne poole, ütlesid selle ära ja läksid tuppa. See oli nagu head ööd. Ainult et mitte inimesele.'] ]);

d('ell_mardid', 'ell', { kui: { on: ['peatykk1_labi'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'mardid' } }, [
  ['ell', 'Kuuled? Värava taga. Kella ei ole, laulu ei ole. Nad ainult seisavad.'],
  ['mina', 'Kes?'],
  ['ell', 'Mardid. Viimati käisid nad sügisel enne katku ja terve küla naeris. Suvel surid kõik üksteist. Nüüd tulevad nad igal õhtul.'],
  ['ell', 'Mart ei tohi sisse astuda enne, kui esimene rida on lauldud. Nad on selle unustanud. Mina ka, ja see teeb mulle muret.'],
  ['ell', 'Nurme Märt oli mardiisa. Tal olid sõnad maski sisse kraabitud. Otsi see mask üles.'] ]);
d('mardivarav', 'jutustaja', { alam: 1 }, [
  ['mina', '„Laske sisse mardisandid, mardi küüned külmetavad.“'],
  ['jutustaja', 'Värava taga liigutatakse. Siis tulevad nad sisse, tantsivad ümber kaevu ja puistavad maha vilja, mida neil ei ole.'],
  ['jutustaja', 'Ell naerab. Rein naerab. Isegi Holst, natuke. See kestab kolm hingetõmmet ja keegi ei ole seda kaks aastat kuulnud.'],
  ['jutustaja', 'Siis võtavad mardid maskid eest ja panevad need värava äärde ritta. Maskide taga ei ole kedagi.'] ]);
d('ell_mardid_lopp', 'ell', { kui: { yl: 'mardid', etapp: 'ell' }, tahtsus: 60, tegu: { lipp: 'mardid_labi' } }, [
  ['ell', 'Üksteist tuli sisse. Mina lugesin värava taga kaksteist.'],
  ['mina', 'Kes oli kaheteistkümnes?'],
  ['ell', 'Keegi, kes sõnu ei teadnud. Ta seisis ja kuulas, kuidas teisi sisse kutsutakse. Rohi tema jälgedes on põlenud.'],
  ['ell', 'Võta see mask. Kui sa ise kunagi värava taga seisad, siis laula valjusti.'] ]);
d('ell_kaksikud', 'ell', { kui: { on: ['peatykk1_labi'] }, tahtsus: 44, yks: 1, tegu: { alusta: 'kaksikud' } }, [
  ['ell', 'Vaata neid kahte kinnast. Sama kiri. Saare kaksikud, Jüri ja Jaan.'],
  ['ell', 'Jaan jäi sõtta. Jüri maeti siia mäele. Mõlema nimi on raamatus ja ikka harunevad need kindad igal ööl.'],
  ['mina', 'Võib-olla on nimi vale.'],
  ['ell', 'Nimi ei saa olla vale. Nimi on … Oota. Nad istusid mul kord siin mõlemad ja ma pidin arvama, kumb on kumb. Naersid kõhu kõveraks.'],
  ['ell', 'Otsi Saare talust, kas neist jäi midagi kirjalikku.'] ]);
d('saare_haud', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Ristil on kiri: JÜRI. Rist on viltu. Seda on palju kordi püsti aetud ja iga kord on see jälle viltu vajunud.'],
  ['mina', 'Jaan. Sina oled Jaan.'],
  ['jutustaja', 'Rist ajab end ise sirgu. Mullas ohkab keegi, nagu saaks ta lõpuks saapa jalast.'] ]);
d('ell_kaksikud_lopp', 'ell', { kui: { yl: 'kaksikud', etapp: 'ell' }, tahtsus: 60, tegu: { lipp: 'kaksikud_labi' } }, [
  ['mina', 'Loosi tõmbas Jaan. Sõtta läks Jüri, venna nime all. Mäel lamab Jaan.'],
  ['ell', 'Kümme aastat hüüdsin ma teda valesti. Ta tuli iga kord ega öelnud midagi.'],
  ['jutustaja', 'Ell vahetab seinal kindad ära, vasaku paremale ja parema vasakule. Kui sa järgmine kord vaatad, on mõlemad terved.'],
  ['ell', 'Kumbki suri teise nime all. Selle jaoks ei ole mul kirja. Nende märk on kaks kriipsu. Võta see ja ära neid enam lahuta.'] ]);
d('holst_pruut', 'holst', { kui: { on: ['peatykk1_labi'] }, tahtsus: 40, yks: 1, tegu: { alusta: 'pruut' } }, [
  ['holst', 'Kiriku ees seisab õhtuti pruut, kroon peas. Sa oled teda vist näinud. Kõik on, ainult keegi ei räägi sellest.'],
  ['holst', 'Kaks korda hõikasin ma nad maha. Kolmandaks pühapäevaks oli uks kinni.'],
  ['mina', 'Kus peigmees on?'],
  ['holst', 'Kirikus on teade, seal on kõik kirjas. Sel suvel oli palju teateid.'],
  ['holst', 'Kantsel on terve. Kui keegi hõikaks nad kolmandat korda maha. Mina ei saa. Mul on hääl ära.'],
  ['jutustaja', 'Tema häälel ei ole midagi viga.'] ]);
d('kantsli_hoige', 'jutustaja', { alam: 1 }, [
  ['mina', 'Kolmandat korda: Koidu Mart ja Allika Kai. Kas kellelgi on midagi selle vastu?'],
  ['jutustaja', 'Kirik on tühi. Keegi ei ole vastu.'],
  ['jutustaja', 'Ukse juurest tõuseb üks vari. Ta on kogu aeg siin sees oodanud, kõrv vastu puud.'],
  ['jutustaja', 'Tema ootas seespool ja pruut väljas. Nende vahel oli ainult uks.'],
  ['jutustaja', 'Uks läheb lahti, kuigi keegi seda ei puuduta. Krooni jätab pruut lävele.'] ]);
d('holst_pruut_lopp', 'holst', { kui: { yl: 'pruut', etapp: 'holst' }, tahtsus: 60, tegu: { lipp: 'pruut_labi' } }, [
  ['jutustaja', 'Holst istub laua taga. Raamat on lahti ja sulg on uus.'],
  ['holst', 'Koidu Mart ja Allika Kai. Laulatatud. Mis päev täna on?'],
  ['mina', 'Seda ei tea enam keegi.'],
  ['holst', 'Siis kirjutan: täna.'],
  ['jutustaja', 'Ta kirjutab kaua. Need on esimesed nimed üle pika aja.'],
  ['holst', 'Ära Ellile ütle, et ma jälle kirjutan. Ta hakkab mulle nimesid tooma. … Või olgu. Ütle.'] ]);
d('viiu_arst', 'viiu', { kui: { on: ['peatykk1_labi', 'viiu_tuttav'] }, tahtsus: 40, yks: 1, tegu: { alusta: 'arst' } }, [
  ['viiu', 'Katku ajal käis siin arst, nokk ees. Kolm kuud, vist magamata.'],
  ['viiu', 'Ta kirjutas kõik üles. Osa tema haigetest suri naeratades. Ma tahan teada, mis rohi see oli.'],
  ['mina', 'Kus ta nüüd on?'],
  ['viiu', 'Ta kutsuti mõisa. Sealt ei tulnud siis enam keegi tagasi. Alusta mäelt, lubjatünnide juurest.'] ]);
d('viiu_arst_lopp', 'viiu', { kui: { yl: 'arst', etapp: 'viiu' }, tahtsus: 60, tegu: { lipp: 'arst_labi' } }, [
  ['mina', 'Ta ei olnud arst. Ta oli laevakokk.'],
  ['viiu', 'Ma tean. Ta hoidis nuga nagu kokk.'],
  ['mina', 'Retsept on selline: istu juurde, võta käest kinni, ütle nimi.'],
  ['jutustaja', 'Viiu kirjutab selle sildile ja seob sildi tühja pudeli külge. Pudeli paneb ta riiulile, teiste vahele.'],
  ['viiu', 'Nii. Nüüd on olemas. Tema nokk jäta endale. Mina oleksin ta ka ilma selleta ära tundnud.'] ]);
d('jupp_syda', 'jupp', { kui: { on: ['jupp_kaasas', 'peatykk1_labi'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'syda' } }, [
  ['jupp', 'Jupil on küsimus. Küsimus ei ole töö. Jupp vabandab.'],
  ['jupp', 'Holst ütles: kratil ei ole südant. Jupp vaatas järele. Pajas on vihmavesi ja konn.'],
  ['mina', 'Milleks sulle süda?'],
  ['jupp', 'Südamega oodatakse paremini. Ell ootab. Viiu ootab. Nad ei loe päevi.'],
  ['jupp', 'Õunal on süda. Jupp nägi. Küünlal on süda. Puul on süda. Too Jupile üks.'] ]);
d('oun', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Jupp paneb õuna patta ja kuulab.'],
  ['jupp', 'Hapu. Viis seemet. Ei löö.'],
  ['jupp', 'Konn sõi ära. Järgmine. Küünal.'] ]);
d('kyynal', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Küünal põleb paja põhjas. Valgus paistab üle ääre.'],
  ['jupp', 'Soe! Süda on soe! Jupp tunneb!'],
  ['jutustaja', 'Küünal põleb lõpuni. Pajas on jälle pime.'],
  ['jupp', 'Süda sai otsa. Kas nii tohib?'] ]);
d('tammesyda', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Tamme südamepuit on must ja raske nagu raud. Kui Jupp selle patta paneb, vajub ta viltu.'],
  ['jupp', 'Raske süda. Seisis puus kolmsada aastat. See oskab oodata.'],
  ['jupp', 'Aga ei tea, keda.'],
  ['mina', 'Keda sina ootad, Jupp?'],
  ['jupp', 'Villemit. Nurme Villemit. Jupp ütles juba.'] ]);
d('jupp_amber', 'jupp', { kui: { yl: 'syda', etapp: 'jupp' }, tahtsus: 60, tegu: { lipp: 'syda_labi' } }, [
  ['mina', 'Ta oli juba tagasiteel.'],
  ['jutustaja', 'Jupp võtab ämbri. Keerab ümber. Vaatab põhja alla. Keerab tagasi.'],
  ['jupp', 'Peremees ütles: toon ämbri. Tõi. Jupp ootas õigesti.'],
  ['jutustaja', 'Ta paneb ämbri patta, konna kõrvale. Kui ta edasi veereb, käib ämber vastu paja külge: kolks. Kolks. Kolks.'],
  ['jupp', 'Kuuled? Lööb.'],
  ['jupp', 'Sangas oli hobuserauanael. Jupp tegi sellest sõrmuse. See ei olnud töö.'] ]);

/* ================= 3. peatükk: Vaikne hiis ================= */
d('laas_hiis', 'laas', { kui: { yl: 'hiis', etapp: 'laas' }, tahtsus: 100, tegu: { alusta: 'kivid' } }, [
  ['laas', 'Hiis. Kuula. … Ei kuule midagi? See ongi hiis.'],
  ['laas', 'Enne oli sealtpoolt kuulda kägu, kahte rästast ja tuult. Nüüd on nii vaikne, et ma kuulen, kus ta seisab.'],
  ['mina', 'Kes?'],
  ['laas', 'Puu. Sada meest käis teda raiumas. Kirved tegi mu isa. Ühtegi ei toodud tagasi.'],
  ['laas', 'Seal on ringis seitse kivi. Loe kõik läbi, mitte ainult viimane. Kivi räägib poole suuga.'],
  ['laas', 'Ja ära räägi sellest Elli kuuldes.'] ]);
d('ell_vaikib', 'ell', { kui: { yl: 'hiis', etapp: ['laas', 'mets', 'kohus', 'kivi', 'juured', 'suurtamm'] }, tahtsus: 30, yks: 1 }, [
  ['ell', 'Hiide? Sinna ma ei tule. Mul on kinnas pooleli.'],
  ['mina', 'Sul ei ole vardaid käes.'],
  ['ell', 'Siis on pooleli see, mida ma ei koo.'] ]);
const KIVID = [{ t: 'Kivid ütlesid veel midagi.', viib: 'ell_seitsmes' }];
d('ell_maret_vaba', 'ell', { kui: { yl: 'hiis', etapp: 'tagasi', on: ['maret_vaba'] }, tahtsus: 102 }, [
  ['ell', 'Sa käisid seal.'],
  ['mina', 'Naise nimi oli Maret.'],
  ['ell', 'Ma tean. Ma olin kaheteistkümnene. Nad küsisid, kas ta räägib puudega. Ma ütlesin, et jah. Ma ei valetanud. See ongi kõige hullem.'],
  ['mina', 'Ta palus sulle edasi öelda: sa rääkisid õigust. Puud kuulasid.'],
  ['jutustaja', 'Ell paneb vardad käest. Sinu nähes ei ole ta seda varem teinud.'],
  ['ell', 'Viiskümmend üheksa aastat. … Anna mulle punast lõnga.'] ], KIVID);
d('ell_maret_raud', 'ell', { kui: { yl: 'hiis', etapp: 'tagasi', on: ['maret_raud'] }, tahtsus: 101 }, [
  ['ell', 'Sa käisid seal.'],
  ['mina', 'Naise nimi oli Maret.'],
  ['ell', 'Ma tean. Ma olin kaheteistkümnene ja tunnistasin tema vastu. Ma ei valetanud. See ongi kõige hullem.'],
  ['ell', 'Kus ta nimi nüüd on?'],
  ['mina', 'Kirve sees.'],
  ['ell', 'Siis on see vähemalt kusagil. Minu juures oli see viiskümmend üheksa aastat vaiki.'] ], KIVID);
d('ell_maret_eitea', 'ell', { kui: { yl: 'hiis', etapp: 'tagasi', ei: ['maret_vaba', 'maret_raud'] }, tahtsus: 100, tegu: { nimi: 'Maret' } }, [
  ['ell', 'Sa käisid seal.'],
  ['mina', 'Puu küsis, kuidas teda hüüti. Ma ei teadnud.'],
  ['ell', 'Mina teadsin. Olin kaheteistkümnene ja tunnistasin tema vastu. Kõik need aastad olen ma teadnud.'],
  ['ell', 'Maret. Nüüd oled sa seda kuulnud. Kui sa sinna tagasi lähed, siis ütle talle. Minu jalad nii kaugele ei vii.'] ], KIVID);
d('ell_seitsmes', 'ell', { alam: 1, tegu: { lipp: 'peatykk3_labi', alusta: 'parun' } }, [
  ['mina', 'Kuus läks alla. Seitsmes ei tulnud.'],
  ['ell', 'Mina teadsin ainult, et neid oli seitse. Rohkem ei teadnud keegi, nad andsid ju nimed ära.'],
  ['ell', 'Nad panid kellegi magama. Kolm aastat tagasi hakkas mul esimene kinnas lahti harunema. Samal kevadel hakkas parun kaevama.'],
  ['mina', 'Parun on surnud.'],
  ['ell', 'Nii öeldi. Ma kudusin talle kinda. See ei harune. Tema nime loeb ikka keegi, see on ju igal pool.'],
  ['ell', 'Küsi Tõniselt, kuidas sinna majja saab. Ja võta see müts. Mõisa jahimees jättis selle mulle parandada ega tulnud järele. Ütles, et selle all hakkas tal huntidest kahju.'] ]);
d('ell_kivid', 'ell', { kui: { yl: 'kivid', etapp: 'ell', ei: ['lopp_ytle'] }, tahtsus: 60, tegu: { lipp: 'kivid_labi' } }, [
  ['mina', 'Ohvrikivil on kirjas, et iga kivi annab ühe.'],
  ['ell', 'Ühe mille? … Oota. Vaata seda vööd. Kui lugu on pikk ja vöö on lühike, siis võtad igast reast ainult esimese märgi.'],
  ['mina', 'Ja siis loed need järjest.'],
  ['ell', 'Nii mahtus terve jutt kahe vaksa peale. Aga mulle ära loe. Ma olen vana ja räägin kõik välja. Loe sellele, kellele see mõeldud on.'],
  ['ell', 'See auguga kivi rippus mu ema ukse kohal. Vaata läbi augu, kui tundub, et midagi on puudu.'] ]);
d('ell_kivid_ytle', 'ell', { kui: { yl: 'kivid', etapp: 'ell', on: ['lopp_ytle'] }, tahtsus: 61, tegu: { lipp: 'kivid_labi' } }, [
  ['mina', 'Iga kivi andis ühe tähe. Esimese.'],
  ['ell', 'Muidugi. Nii kooti vanasti pikk lugu lühikese vöö peale: igast reast esimene märk. Ma oleksin võinud sulle seda öelda, aga sa said ise hakkama.'],
  ['ell', 'See auguga kivi rippus mu ema ukse kohal. Läbi augu nägi, mis on puudu. Võta endale. Viimasel ajal ei ole midagi puudu.'] ]);
d('laas_karjus', 'laas', { kui: { on: ['peatykk2_labi', 'laas_tuttav'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'karjus' } }, [
  ['laas', 'Öösiti käib küla tagant läbi kari. Kellad helisevad. Samme ei ole.'],
  ['laas', 'Vana karjus hüüdis oma tallesid nimepidi. Nüüd ei hüüa neid keegi koju ja nad käivad ringi.'],
  ['mina', 'Mis nimed need olid?'],
  ['laas', 'Inimeste nimed. Mulle tundus see juba siis imelik.'],
  ['laas', 'Tal oli pulk, kuhu kõik oli sisse lõigatud. Otsi Varesemetsast.'] ]);
d('karjakivi', 'jutustaja', { alam: 1 }, [
  ['mina', 'Kai. Mihkel. Ann. Väike Ann. Juku. Epp. Tiit. Madli. Siim. Reet.'],
  ['jutustaja', 'Udust tulevad talled, kümme tükki. Vill on märg ja hingeõhk soe.'],
  ['jutustaja', 'Üheteistkümnes seisab metsa ääres. Teda ei hüütud. Pulgal on tema koha peal: nimeta poiss.'] ],
  [{ t: '„Jaagup!“', viib: 'karjakivi_lopp' }, { t: '„Laur!“', viib: 'karjakivi_lopp' }, { t: '„Tule sina ka!“', viib: 'karjakivi_lopp' }]);
d('karjakivi_lopp', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Ta kuulatab. Siis tuleb ta joostes. Nii jookseb see, keda on elus esimest korda hüütud.'],
  ['jutustaja', 'Kari läheb metsa ja kellad jäävad vait. Kivi peal on vöö, mida seal enne ei olnud.'] ]);
d('laas_karjus_lopp', 'laas', { kui: { yl: 'karjus', etapp: 'laas' }, tahtsus: 60, tegu: { nimi: 'Toivelemb', lipp: 'karjus_labi' } }, [
  ['laas', 'Täna ei helise. Kuhu sa nad viisid?'],
  ['mina', 'Koju. Need olid nende laste nimed, kes näljatalvel surid.'],
  ['jutustaja', 'Laas ei ütle midagi. Ta pühib käsi põlle sisse, kuigi need on puhtad.'],
  ['laas', 'Anna see vöö siia. … Toivelemb. Esimene karjus. Tema ei jätnud ka kedagi maha.'] ]);

/* ================= 4. peatükk: Mees, kes tahtis meelde jääda ================= */
d('tonis_mois', 'tonis', { kui: { yl: 'parun', etapp: 'tonis' }, tahtsus: 100, tegu: { lipp: 'tonis_moisast' } }, [
  ['tonis', 'Sa ei rääkinud kellelegi, mida ma tegin. Aitäh.'],
  ['tonis', 'Mõisa saab pargi kaudu. Majas on peeglid. Kui oled üksi, ära vaata neisse kaua.'],
  ['tonis', 'Härra nimi on igal uksel. Ära loe seda valjusti. Ta tahab, et teda hüütaks. Mida rohkem hüüad, seda rohkem teda on.'],
  ['mina', 'Kuidas siis temast jagu saab?'],
  ['tonis', 'Rauakojas on saal ja saalis kolm tahvlit tema nimega. Ilma nendeta peab ta ise meeles pidama, kes ta on.'] ]);
d('tonis_vend', 'tonis', { kui: { on: ['tonis_moisast'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'vend' } }, [
  ['tonis', 'Mul on veel üks asi. Sellest oleksin ma pidanud alustama.'],
  ['tonis', 'Mul on vend. Juhan. Ta pandi leivavarguse pärast Rauakotta. Krooniga tahtsin ma teda tagasi osta.'],
  ['mina', 'Ja mis sai?'],
  ['tonis', 'Nad tõid ta välja. Ta ütles mu nime. Aga hääl tuli katla põhjast.'],
  ['tonis', 'Ma jooksin ära. Ta hüüdis mulle järele. Vaata, kas ta … Vaata, kas ta veel hüüab.'] ]);
d('tonis_vend_lopp', 'tonis', { kui: { yl: 'vend', etapp: 'tonis' }, tahtsus: 60, tegu: { lipp: 'vend_labi' } }, [
  ['jutustaja', 'Tõnis loeb katlakaant. Huuled liiguvad kaasa. Viimasel real jäävad need seisma.'],
  ['tonis', 'Leiva võtsin mina. Juhani kindad olid mul käes ja jäid leivakirstu juurde. Ta ütles: minu kindad, mina võtsin.'],
  ['jutustaja', 'Rein tuleb, paneb Tõnise kõrvale ühe kuiviku ja läheb sõna lausumata ära.'],
  ['jutustaja', 'Tõnis sööb. Kaua, iga suutäit.'],
  ['tonis', 'Need kindad võta endale. Mõisa raamatus on need varga kindad. Tegelikult on need lihtsalt Juhani omad.'] ]);
d('rein_vaht', 'rein', { kui: { on: ['peatykk3_labi', 'rein_tuttav'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'vaht' } }, [
  ['rein', 'Mõisa väraval seisab Rebase Siim. Võttis minult tubakat ja jäi kolm taalrit võlgu. „Homme,“ ütles ta.'],
  ['rein', 'Sellest on pool aastat. Kui sa sealt läbi lähed, siis ütle, et Hiiu Rein ei ole unustanud.'],
  ['mina', 'Võib-olla on ta surnud.'],
  ['rein', 'See ei ole vabandus. Siin on pooled surnud ja käivad ikka tööl.'] ]);
d('vahtmees', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Vahtmees ei pööra pead. Rüü sees hingab keegi, väga väsinult. „Vahetus tuleb hommikul,“ ütleb ta.'],
  ['mina', 'Hommikut ei tule enam.'],
  ['jutustaja', '„Siis ma ootan.“'] ]);
d('koidukella_loo', 'jutustaja', { alam: 1, tegu: { lipp: 'vaht_vaba' } }, [
  ['jutustaja', 'Kell on maas ja viltu, aga hääl on puhas. See läheb üle mäe, üle talude ja üle pargi.'],
  ['jutustaja', 'Natukeseks ajaks on saarel hommik.'] ]);
d('vahi_ryy', 'jutustaja', { alam: 1, tegu: { nimi: 'Manivald' } }, [
  ['jutustaja', 'Väraval seisab rüü ja selle sees ei ole enam kedagi. Oda on pandud vastu posti: vahetus on käes.'],
  ['jutustaja', 'Vöö vahel on paberi sees kolm taalrit. Paberil on kirjas: REINULE.'],
  ['jutustaja', 'Rinna kohal on rüül raud, mis on teistest vanem. See ütleb: „Manivald.“'],
  ['mina', 'Üks värav ja üks mees.'] ]);
d('rein_vaht_lopp', 'rein', { kui: { yl: 'vaht', etapp: 'rein' }, tahtsus: 60, tegu: { lipp: 'vaht_labi' } }, [
  ['jutustaja', 'Rein loeb raha üle. Üks, kaks, kolm. Siis loeb ta uuesti, aeglasemalt.'],
  ['rein', 'Täpselt. Paberi sisse pandud ja puha.'],
  ['rein', 'Nii aus mees. Ma oleksin pidanud talle seda tubakat niisama andma. Rüü jäta endale. Mina seda selga ei pane, selles ei saa istuda.'],
  ['jutustaja', 'Ühe taalri lükkab ta sinu poole. „Priidu osa,“ ütleb ta. „Tema oleks tahtnud kahte.“'] ]);
d('laas_myts', 'laas', { kui: { on: ['peatykk3_labi', 'laas_tuttav'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'myts' } }, [
  ['laas', 'Sul on uus müts. See ümiseb.'],
  ['laas', 'Kui hunt ulub, läheb ümin valjemaks. Mitte hirmust. Nii ümiseb inimene, kui ta sõpra näeb.'],
  ['mina', 'Kivil oli kirjas: hundi jälge ajas ta ka pimedas.'],
  ['laas', 'Siis aja sina ka. Ja otsi Varesemetsast hundikoopa juurest üles suur rahn. Isa rääkis, et selle peal on pilt.'] ]);
d('laas_myts_lopp', 'laas', { kui: { yl: 'myts', etapp: 'laas' }, tahtsus: 60, tegu: { nimi: 'Himot', lipp: 'myts_labi' } }, [
  ['mina', 'Pildil lähevad nad kõrvuti. Mehe käsi on hundi seljal.'],
  ['laas', 'Siis on seda lugu valepidi räägitud. Nii läheb ikka, kui jutustajaid on palju ja nimesid ei ole.'],
  ['jutustaja', 'Müts ütleb ühe sõna. Vaikselt, nagu kutsutakse sõpra.'],
  ['laas', 'Himot. Kas kuulsid? Nii ei ütle inimene. Nii kutsus teda hunt.'],
  ['laas', 'Su saapa küljes on kivitükk Kivi talu märgiga. Vanamees tahtis vist sellest rahnust ka aeda teha.'] ]);
d('holst_parun', 'holst', { kui: { yl: 'parun', etapp: 'tagasi' }, tahtsus: 100 }, [
  ['jutustaja', 'Holst avab raamatu viimase lehe. Loeb. Siis vaatab sulle otsa.'],
  ['holst', 'See on sinu nimi.'],
  ['mina', 'Kes mind hüüdis?'],
  ['holst', 'Seesama, kes hüüab kõiki. Kolm aastat juba. Sellest ajast, kui parun haua avas.'] ],
  [{ t: 'Kust parun teadis, kus see haud on?', viib: 'holst_syy' }]);
d('holst_syy', 'holst', { alam: 1, tegu: { lipp: 'peatykk4_labi', alusta: 'paike' } }, [
  ['holst', 'Kirikul oli vana kroonika. Õpetaja Knorr kirjutas sinna ka koha: seal, kus lumi maha ei jää. Parun küsis seda vaadata.'],
  ['holst', 'Mina andsin. Ta tegi kirikule uue katuse ja kinkis sõle. Ma teadsin, mida ta otsib. Ma vaatasin katust.'],
  ['jutustaja', 'Holst ei vaata seekord kõrvale. Ta võtab raamatu vahelt põlenud kindad ja annab need sulle.'],
  ['holst', 'Kivi ütles, et seitsmes ei tulnud. Siin on üks mees, kes ei lähe kunagi kaldast kaugemale. Küsi temalt.'] ]);
d('miina_pildid', 'miina', { kui: { yl: 'sona', etapp: 'miina', ei: ['lopp_ytle'] }, tahtsus: 60 }, [
  ['jutustaja', 'Miina laob pildid ritta. Punane joon läheb pildist pilti madalamale. Viimasel on see poolenisti vee all.'],
  ['ell', 'See ei ole päike, mis tõuseb. See on see, mis ära läheb.'],
  ['mina', 'Kuidas seda kutsutakse?'],
  ['jutustaja', 'Miina avab suu. Kõik jäävad vait. Siis paneb ta suu kinni ja raputab pead.'],
  ['ell', 'Ta hüüdis kolm päeva oma ema, nimepidi. Keegi ei vastanud. Sellest peale hoiab ta sõnu kinni.'],
  ['jutustaja', 'Miina võtab kaelast nööri. Selle otsas on sõrmus, lapse mõõtu. Ta paneb selle sulle pihku ja näitab näpuga maa sisse.'] ],
  [{ t: 'Võta sõrmus.', viib: 'miina_sormus' }]);
d('miina_sormus', 'miina', { alam: 1, tegu: { nimi: 'Unne', lipp: 'sona_labi' } }, [
  ['jutustaja', 'Sõrmus ütleb vaikselt: „Unne.“ Nii ütleb laps oma nime, kui võõras uksele tuleb.'],
  ['ell', 'Kui sa selle teise sõna leiad, siis ära ütle seda meile. Ütle sellele, kelle oma see on. Iseendale ei saa keegi nime öelda.'],
  ['jutustaja', 'Miina noogutab kolm korda.'] ]);
/* Kui see lugu jäi pooleli ja Vana Päike sai oma nime tagasi, siis Miina juba räägib */
d('miina_tere_ytle', 'miina', { kui: { on: ['lopp_ytle'], ei: ['miina_tuttav'] }, tahtsus: 70, yks: 1, tegu: { lipp: 'miina_tuttav', alusta: 'sona' } }, [
  ['miina', 'Tere. Mina olen Miina. Sina oled {nimi}. Ma tean, ma kuulasin kogu aeg.'],
  ['miina', 'Kui ma veel ei rääkinud, joonistasin ma viis pilti ja Jupp viis need laiali. Too need tagasi. Siis annan sulle midagi.'] ]);
d('miina_pildid_ytle', 'miina', { kui: { yl: 'sona', etapp: 'miina', on: ['lopp_ytle'] }, tahtsus: 61 }, [
  ['jutustaja', 'Miina laob pildid ritta. Punane joon läheb pildist pilti madalamale. Viimasel on see poolenisti vee all.'],
  ['miina', 'See on tema. Ma joonistasin teda kogu aeg, aga keegi ei saanud aru. Sina said.'],
  ['jutustaja', 'Ta võtab kaelast nööri. Selle otsas on sõrmus, lapse mõõtu.'] ],
  [{ t: 'Võta sõrmus.', viib: 'miina_sormus_ytle' }]);
d('miina_sormus_ytle', 'miina', { alam: 1, tegu: { nimi: 'Unne', lipp: 'sona_labi' } }, [
  ['jutustaja', 'Sõrmus ütleb vaikselt: „Unne.“ Nii ütleb laps oma nime, kui võõras uksele tuleb.'],
  ['miina', 'Tere, Unne.'] ]);

/* ================= 5. peatükk: Päikesehaud ================= */
d('jaen_seitsmes', 'jaen', { kui: { yl: 'paike', etapp: 'jaen' }, tahtsus: 100 }, [
  ['jaen', 'Jah.'],
  ['mina', 'Ma ei ole veel midagi küsinud.'],
  ['jaen', 'Ma tean seda küsimust juba ammu. Vastus on jah.'],
  ['jaen', 'Nad läksid kuuekesi. Mina pidin paadi kinni siduma. Sidusin. Sidusin uuesti. Siis oli uks kinni.'],
  ['jaen', 'Sellest ajast ma ei sure. See ei ole kingitus. See on järjekord.'] ],
  [{ t: 'Miks sa mind siia tõid?', viib: 'jaen_kivid' }]);
d('jaen_kivid', 'jaen', { alam: 1 }, [
  ['jaen', 'Mina ei too kedagi. Tema hüüab ja mina sõuan. Sina oled kahesaja neljateistkümnes.'],
  ['jaen', 'Kivid hiies raiusin mina. Pidin ju midagi tegema. Ja panin sinna ühe asja sisse.'],
  ['mina', 'Mis asja?'],
  ['jaen', 'Ühel õhtul istusin rannas ja sain aru, kuidas teda hüüda. Kõik ütlesid seda sõna iga päev. Aga uks oli juba kinni.'],
  ['jaen', 'Raiusin selle kividesse, ühe tähe korraga, et mitte unustada. Nüüd ei mäleta ma enam, kuidas neid lugeda.'],
  ['jutustaja', 'Ta võtab saapad jalast. Varbad on valged nagu küünlad.'] ],
  [{ t: 'Võta saapad.', viib: 'jaen_nimi' }]);
d('jaen_nimi', 'jaen', { alam: 1, tegu: { nimi: 'Kaukomeel', lipp: 'jaen_laks', anna: { ese: 'u:kaukomeel_saapad' } } }, [
  ['jutustaja', 'Saapanaelad on taevarauast ja soojad. Kui sa saapad kätte võtad, ütlevad need ühe sõna.'],
  ['mina', 'Kaukomeel.'],
  ['jaen', 'Nii. Nii see oli. Ema hüüdis seda vihaselt. Ma olin alati kusagil mujal.'],
  ['jaen', 'Saapad jäta endale. Minu jalas ei ole need veel kuhugi jõudnud.'],
  ['jaen', 'Ma tulen sulle järele. Seekord ma tulen. Oota mind tühja koha juures.'] ]);
d('jaen_sulg', 'jaen', { kui: { on: ['jaen_laks'], ei: ['lopp'] }, tahtsus: 30, yks: 1 }, [
  ['jutustaja', 'Jaen seisab tühja koha kõrval, paljajalu, ega astu selle peale.'],
  ['jaen', 'Kõige väiksem küsis, kas seal all on pime. Ma ütlesin, et tulen kohe ja toon tule.'],
  ['mina', 'Ja?'],
  ['jaen', 'Tuli on mul kaasas. Kogu aeg on olnud.'] ]);
d('unne_kuju', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Kõige väiksem kuju hoiab kätt õieli. Pihus on lohk, paras ühe mündi jaoks.'],
  ['jutustaja', 'Lohk on münte täis. Taani penn, ordu raha, Rootsi öör, Vene kopikas. Iga sajand on siin oma mündiga käinud.'],
  ['jutustaja', 'Sa ei ole esimene, kelle siia saatis paadimees.'],
  ['jutustaja', 'Sa paned oma mündi teiste peale. Kivist käsi on soe.'] ]);
d('jaen_volg', 'jaen', { kui: { yl: 'volg', etapp: 'tagasi' }, tahtsus: 60, tegu: { lipp: 'volg_labi' } }, [
  ['mina', 'Tema pihus oli juba münte. Palju.'],
  ['jaen', 'Kakssada kolmteist. Igaühele, kelle ma üle tõin, andsin mündi kaasa. Kõik jõudsid temani.'],
  ['jaen', 'Keegi ei ole tagasi tulnud mulle seda ütlema.'],
  ['mina', 'Mina tulin.'],
  ['jutustaja', 'Paadimees keerab ühte münti kaua sõrmede vahel, enne kui selle sulle annab.'],
  ['jaen', 'Tagasisõidu raha. Ma ei ole seda veel kellelegi andnud. Ei ole vaja läinud.'] ]);
d('laas_alasi', 'laas', { kui: { on: ['peatykk4_labi', 'laas_tuttav'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'alasi' } }, [
  ['jutustaja', 'Laas võtab nimetud kindad pihku ega pane neid kõrva juurde. Ta tunneb need sõrmedega ära.'],
  ['laas', 'Need olid mul käes. Sel päeval. Ma tagusin parunile rauda. Esimese vormi tegin mina. Ütlesin endale, et raud on raud.'],
  ['laas', 'Kui taevaraud läheb valgeks, on selle sees hääl. Iga mees kuuleb ise häält. Mina kuulsin oma naist. Reet oli siis kaks talve surnud.'],
  ['laas', 'Ma vaatasin, kust see tuleb. Kes ei oleks vaadanud.'],
  ['laas', 'Mine sinna ja küsi, kelle kindad need enne mind olid. Ja kui ta veel räägib, siis … Küsi ainult seda.'] ]);
d('valge_raud', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Raud on valge. Sa paned käe sisse. Kindad ei põle. Raud hoiab käest kinni nagu inimene.'],
  ['jutustaja', '„Ihalemb,“ ütleb raud.'],
  ['jutustaja', 'Siis tuleb teine hääl, väsinud ja tavaline. Nii hüütakse kedagi üle õue: „Laas, söök jahtub.“'] ]);
d('laas_alasi_lopp', 'laas', { kui: { yl: 'alasi', etapp: 'laas' }, tahtsus: 60, tegu: { nimi: 'Ihalemb', lipp: 'alasi_labi' } }, [
  ['mina', 'Ihalemb. Esimene sepp.'],
  ['laas', 'Hea nimi. … Muud ta ei öelnud?'],
  ['mina', '„Laas, söök jahtub.“'],
  ['jutustaja', 'Laas seisab kaua. Siis kustutab ta ääsi, esimest korda sellest ajast, kui sa siia tulid.'],
  ['laas', 'Ma lähen sööma.'] ]);

/* ---------- Enne viimast minekut: igaühelt paar sõna ---------- */
const ENNE = { yl: 'paike', etapp: ['sulg', 'kivid', 'tyhi', 'haud', 'vanapaike'] };
d('ell_viimane', 'ell', { kui: ENNE, tahtsus: 55, yks: 1 }, [
  ['ell', 'Oota. Ütle mulle oma nimi.'],
  ['mina', '{nimi}.'],
  ['ell', 'Ma teadsin. … Ütle veel kord.'],
  ['mina', '{nimi}.'],
  ['jutustaja', 'Ell kirjutab nime söega oma peopessa ja paneb käe rusikasse.'] ]);
d('laas_viimane', 'laas', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['laas', 'Su vasak saabas ei naksu enam.'],
  ['mina', 'Need on Jaeni saapad.'],
  ['laas', 'Siis ei kuule ma, kui sa tagasi tuled. Tule valjusti.'] ]);
d('rein_viimane', 'rein', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['rein', 'Ma tahtsin sulle teele kaasa öelda midagi naljakat.'],
  ['mina', 'Noh?'],
  ['rein', 'Ei tule meelde. Tule tagasi, küll siis tuleb.'] ]);
d('viiu_viimane', 'viiu', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['viiu', 'Kolm pudelit. Üks minnes, üks seal ja üks tagasi tulles.'],
  ['mina', 'Aga kui ma ei …'],
  ['viiu', 'Kolm pudelit. Ma lugesin need üle.'] ]);
d('holst_viimane', 'holst', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['jutustaja', 'Holst näitab sulle raamatut. Rida kolmsada kolmteist on tühi.'],
  ['holst', 'Ma jätan selle tühjaks. Ära sunni mind seda täitma.'] ]);
d('tonis_viimane', 'tonis', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['tonis', 'Ma tulen kaasa.'],
  ['mina', 'Ei.'],
  ['tonis', 'Hea. Ma lootsin, et sa ütled ei. Ma oleksin tulnud.'] ]);
d('miina_viimane', 'miina', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['jutustaja', 'Miina võtab su käe, pöörab peopesa üles ja tõmbab sellele söega joone. Siis paneb ta su käe rusikasse.'] ]);
d('jupp_viimane', 'jupp', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['jupp', 'Kui sina lähed kõige alla, siis kes ootab? Keegi peab ootama.'],
  ['jupp', 'Jupp ootab. Jupp oskab. Jupp on harjutanud.'] ]);

/* ---------- Viimane jutt. Kui valikuks on liideses oma vaade, võta siit read (R.lugu.lopuJutt) ---------- */
d('paike_lopp', 'vanapaike', { kui: { yl: 'paike', etapp: 'otsus' }, tahtsus: 100 }, [
  ['vanapaike', 'Sa tulid. Ma hüüdsin paljusid. Teised jooksid ära.'],
  ['mina', 'Miks sa mind hüüdsid?'],
  ['vanapaike', 'Ma otsisin oma nime. Proovisin kõiki, mis kätte sain. Sinu oma oli soe, aga see ei sobinud mulle. See on sinu.'],
  ['vanapaike', 'Ma hüüdsin kivi kiviks ja jõge jõeks. Igal hommikul. Mind ei hüüdnud keegi ja ma ei märganud seda enne, kui kukkusin.'],
  ['vanapaike', 'Üks sõna on teistest soojem. Ma hoian seda peos. Ma ei tea, kelle oma see on.'],
  ['jutustaja', 'Ta vaatab sulle otsa ja ootab. Sina pead otsustama.'] ],
  [{ t: 'Ütle välja seitse nime ja sulge haud.', tegu: { lopp: 'sulge' } }, { t: 'Anna talle oma nimi.', tegu: { lopp: 'anna' } }, { t: 'Ütle talle tema nimi.', tegu: { lopp: 'ytle' } }, { t: 'Ma ei ole veel valmis.' }]);
L.lopuJutt = D.paike_lopp.read;

/* ================= Esemed, mille mälestus avaneb jutuga ================= */
d('ell_paariline', 'ell', { kui: { ese: 'paariline', on: ['ell_tuttav'] }, tahtsus: 50, yks: 1 }, [
  ['ell', 'Näita. Kust sa selle kinda said?'],
  ['mina', 'Kelle oma see on? Teine ripub sinu seinal.'],
  ['ell', 'Minu oma. Keegi peab ju minu oma ka kuduma ja pärast mind ei oska seda enam keegi. Tegin ette valmis.'],
  ['ell', 'Siis kadus üks ära. Ma mõtlesin: noh, ühe kindaga ei saa ju minna.'],
  ['ell', 'Kanna seda. Kuni see sinu käes on, on mul aega.'] ]);
d('viiu_sormus', 'viiu', { kui: { ese: 'kaksantud', on: ['viiu_tuttav'] }, tahtsus: 50, yks: 1 }, [
  ['viiu', 'Kust sa selle sõrmuse said? Näita seestpoolt.'],
  ['jutustaja', 'Sõrmuses on kaks nime. Esimene on läbi kriipsutatud.'],
  ['viiu', 'Teine on minu oma. Esimene oli mu õde.'],
  ['mina', 'Kas Andres kriipsutas ta läbi?'],
  ['viiu', 'Õde ise. Ta köhis juba ja andis sõrmuse tagasi. Andresele ta põhjust ei öelnud. Mulle ütles.'],
  ['viiu', 'Kanna seda. See on harjunud, et teda edasi antakse.'] ]);

/* ================= Lühikesed ütlused =================
   jutud: sobivad igal ajal. jutudPeatykis: 1–5 peatükk, 6 pärast lõppu. jutudLopp: lõpu järgi (ytle, sulge, anna). Valib R.lugu.jutt(K, npc). */
L.jutud = {
  ell: ['Lõng on nagu jutt. Kui otsast kinni ei hoia, ei tea, kuhu see läheb.', 'Parem käsi koob, vasak käsi mäletab.', 'Kinnas on väiksem kui hauakivi, aga seda saab taskusse panna.',
    'Kes oma vanaema nime teab, see ei ole vaene.', 'Istu, kui tahad. Ainult ära istu lõngakera peale.', '{nimi}. Nii. Täna on see veel alles.', 'Kui ma su nime iga kord ütlen, siis ära pane pahaks. See on kulumise vastu.'],
  laas: ['Hea raud on vait. Halb raud vabandab.', 'Ära seisa ukse peal. Tuul läheb siis teistmoodi ja ma löön mööda.', 'Haamril on kaks häält. Üks on löök, teine on see, mis järele jääb.',
    'Nuga kuuleb, kui teda leiva jaoks tehakse. Siis tuleb ta rahulik.', 'Kust sa selle said? Ei, ära ütle. Las ta räägib ise.', 'Rein astub vaikselt siis, kui tahab midagi laenata.'],
  rein: ['Hiiumaal on tuul nii tugev, et koera haukumine jõuab kohale enne koera.', 'Võta midagi. Kui sa ei võta, siis ma hakkan arvama, et sul on raha.', 'Kaks hiidlast said kokku. Kumbki ei öelnud midagi, sest sõna maksab. Väga hea jutuajamine oli.',
    'Räägi midagi. Ükskõik mida. Kui on vaikne, hakkan ma kuulama.', 'See asi on vähe kasutatud. Eelmisel omanikul ei olnud aega.', 'Põrsas kotis on ausam kui paljas kaup. Paljas kaup valetab näoga.'],
  holst: ['Ilm on tavaline. Seda võin ma kindlalt öelda.', 'Sa tahtsid midagi küsida. Ma vastasin juba eelmisele küsimusele.', 'Küünlaid on kolm. Enne oli neid rohkem. Enne oli kõike rohkem.',
    'Ma pidasin kolmkümmend aastat jutlusi. Kõige paremini kuulati siis, kui ma vait jäin.', 'Kui sa mäele lähed, siis … ei. Või siis küll. Ei.', 'Inimesed arvavad, et õpetaja teab. Õpetaja arvab, et raamat teab. Raamat on aga tühi.'],
  viiu: ['Joo vett. Enne kui küsid, joo vett.', 'Kui valutab, siis on alles.', 'Mul on sulle kolm rohtu. Kaks on kibedad. Kolmas on uni.', 'Ära hinga nii. Hinga nagu inimene.', 'Haav on puhas. Sina mitte.', 'Tühja kõhuga ei ole keegi vapper. Ainult rumal.'],
  jaen: ['Sina jälle. Sama ütlesin ma ka eelmisele.', 'Meri on alati samasugune. Rand liigub.', 'Kõik küsivad, kui vana ma olen. Küsi parem, kui vana on paat. Paat on noorem.', 'Ma sõudsin kord ühe kuninga üle. Ta oigas kogu tee.',
    'Kolmandal päeval küsivad kõik, kus nad õieti on. Sa oled täpselt õigel ajal.', 'Köis on kinni. Ma vaatasin. Vaatan veel.'],
  miina: ['Miina näitab sulle sütt. Siis näitab, et see on otsas. Siis võtab teise.', 'Miina joonistab su saapad. Vasaku juurde teeb ta väikesed kriipsud: naksub.', 'Miina paneb käed sinu kõrvadele ja võtab siis ära. Ta tahab teada, kas sa kuuled.',
    'Miina loeb sõrmedel: Ell, Laas, Viiu, Rein, Holst, Jupp. Siis näitab sinu peale ja tõstab veel ühe sõrme.', 'Miina jookseb ümber kaevu ja jääb seisma täpselt sinna, kust alustas.', 'Miina kustutab joone varrukaga ära ja teeb uue. Täpselt samasuguse.'],
  tonis: ['Ma … ei midagi. Mine ees.', 'Kas on midagi tassida? Ma võin tassida.', 'Mõisas öeldi mulle „sina seal“. Külas öeldakse Tõnis. Ma ei ole veel harjunud.', 'Ära mind kiida. Ma ei tea siis, kuhu vaadata.',
    'Vanaema ütles, et häbi on nagu kasukas. Alguses raske, pärast ei oska enam ilma olla.', 'Ma lõhkusin Viiu puud ära. Siis lõhkusin Elli puud. Nüüd on puud otsas.'],
  jupp: ['Töö?', 'Jupp luges kivid üle. Kõik on alles. Töö on tehtud. Uus töö?', 'Luud pühib. Pada keeb. Ratas veereb. Jupp on kolm meest.', 'Konn on pajas. Konn ei tee tööd. Jupp räägib temaga.',
    'Jupp korjas raha. Raha ei anna tööd. Raha ainult läigib.', 'Rein ütles: puhka. Jupp puhkas. Kaua puhkamine kestab? Jupp on valmis.'],
  kylamees: ['Kolmteist õuna jätsin puu otsa. Need on lindudele. Kui linnud tagasi tulevad.', 'Küla on väike, aga terve. Nii ütlesin ma ka Nurme kohta.', 'Minu kord on öösel tuld valvata. Tuli valvab vastu.', 'Adra viisin kuuri alla. Kes see ilma hommikuta kündma läheb.',
    'Kui sa mõnest talust midagi leiad, siis võta. Ainult lävepakku ära puutu. Lävepakk on kodu.', 'Tühja talu? Ei mäleta. Meie mulda nad maeti, seda ma mäletan. Vabandust ei ole keegi palunud.'],
  kylanaine: ['Kaevul on kaks ämbrit. Üks on minu kaasavara, Allikalt. Sealne kaev ei kuivanud ka näljaajal.', 'Panen lauale ikka kolm taldrikut rohkem. Hommikuks on toit külm ja see on hea märk.', 'Ell kudus mulle kindad. Küsisin, miks nii vara. Ta ütles, et need on ainult käte jaoks.', 'Ära vilista. Hingedeajal tuleb siis keegi, kes viisi ära tunneb.',
    'Minu õetütar pidi mehele minema. Leib oli juba kerkimas.', 'Miina sööb hästi. Tänab kummardusega nagu suur inimene.'],
  kylamees2: ['Kala ei ole. Võrk on terve. Meri on vait.', 'Vanasti vaatasid õhtul lääne poole ja teadsid, kas homme merele minna. Nüüd ei ole seal midagi vaadata.', 'Mere Toomas laenas mult noa. „Selle toon tagasi,“ ütles ta. Tubli poiss.', 'Hülged lähevad ära esimesena. Siis kajakad. Siis need, kellel on mõistust.',
    'Jaen tõi mu isa üle, kui isa oli poisike. Jaen oli siis samasugune.', 'Kui paat ise randa tagasi tuleb, siis ära lange selle ette põlvili. Küsi, kes selle lahti laskis.']
};
L.jutudPeatykis = {
  ell: { 1: ['Öösel haruneb kindaid rohkem, kui ma päeval kududa jõuan.', 'Nurme rahva kindaid kudusin ma kolm päeva. Siis lõppes sinine lõng.'], 2: ['Ussid ei tule lõnga ligi. Nad arvavad, et see on sugulane.', 'Kaevust tuleb täna pruuni vett. Lõnga värvimiseks hea, joomiseks mitte.'],
    3: ['Hiiest ma ei räägi. Räägime kapsastest.', 'Mul oli väiksena palju linte. Kõik sidusin ära.'], 4: ['Paruni kinnas ei harune. Kõige halvem lõng ja püsib kõige paremini.', 'Punast lõnga läheb mul nüüd palju. Ära küsi, milleks.'],
    5: ['Ma panin täna kolm korda vee tulele. Pada oli juba täis.', 'Kuidas sind nüüd … ei, ära ütle. Ma tean küll. Ma tean.'], 6: ['Lõnga on ja aega on. Nüüd ei tea ma, mida kududa.'] },
  laas: { 1: ['Mäe poolt on kuulda labidat. Iga öö, ühtlaselt. Ta on hea töömees.', 'Su relv on noor. Ta ei ole veel kedagi kaotanud.'], 2: ['Kaevus sahiseb. Neid on seal rohkem kui meid siin.', 'Raba hingab täna raskelt.'],
    3: ['Metsa poolt ei kuule ma midagi. See on halvem kui miski.', 'Mu isa tegi need sada kirvest. Pärast seda tegi ta ainult lusikaid.'], 4: ['Mõisa poolt lööb vasar. Vesi on ammu otsas, aga lööb.', 'Kui sa Rauakotta lähed, siis ära valgesse rauda vaata. Mina vaatasin.'],
    5: ['All hüütakse täna mind ka. Ma löön valjemini, siis ei kuule.', 'Kas sul söödud on? … Ei midagi. Ma lihtsalt küsisin.'], 6: ['Kuula. Tuul. Lihtsalt tuul.', 'Haamer on täna kerge.'] },
  rein: { 1: ['Kui sa mäelt tagasi tuled, siis koputa kolm korda. Kahe peale ma lahti ei tee.', 'Täna oli väga vaikne öö. Ma rääkisin iseendaga ja isegi mina ei vastanud.'], 2: ['Ussid lähevad mu kaubast suure kaarega mööda. Ma ei tea, kas solvuda.', 'Täna müün kõrge säärega saapaid. Kaevu juures eriti kallilt.'],
    3: ['Metsas on häid puid. Keegi ainult ei lähe neid tooma.', 'Kui linnud vait jäävad, siis räägib hiidlane. Keegi peab ju.'], 4: ['Parunile müüsin kord peegli. Ta tõi selle tagasi ja ütles, et see on vale.', 'Mõisas maksti hõbedas. Hõbeda peal oli alati üks ja sama nägu.'],
    5: ['Kui sa seal all midagi head näed, siis küsi hinda.', 'Öösel hüüti mind. Kolm korda. Ma vastasin, et mind ei ole kodus.'], 6: ['Paat läks välja ja ei tulnud tagasi! Saad aru? Ei tulnud tagasi!', 'Homme lähen koju. Homme! Selline sõna on nüüd jälle olemas.'] },
  holst: { 1: ['Hauakaevaja oli hea mees. Ta küsis alati, kui pikk.', 'Kirik on vist ikka mäel. Ma ei ole viimasel ajal vaadanud.'], 2: ['Ma loen esimest lehte. Kraabitud kohti saab väga kaua lugeda.', 'Ussid on ka Jumala loomad. Ütlen seda siit, ukse vahelt.'],
    3: ['Hiis on paganate asi. Ma käisin seal kord. Seal oli ilus.', 'Knorr kirjutas kõik üles. Vahel on ka see patt.'], 4: ['Kiriku katus peab vett. Väga hea katus.', 'Parun käis jõulude ajal kirikus. Ta luges hauaplaate, mitte raamatut.'],
    5: ['Ma vaatan seda tühja rida ja see vaatab mind.', 'Kui sa temaga räägid, siis küsi … küsi, kas ta meid kuulis.'], 6: ['Kirjutasin täna kümme nime. Käsi valutab. See on hea valu.', 'Raamat on jälle kirikus. Või õigemini on kirik jälle raamatu ümber.'] },
  viiu: { 1: ['Rein käis. Tal ei ole midagi viga. Ta tahtis rääkida.', 'Paistetus läheb alla, kui sa temaga ei vaidle.'], 2: ['Kaevuvesi keeda läbi. Kaks korda. Ussid noppisin välja.', 'Tõnis magab. Tema käsi ei maga.'],
    3: ['Tõnis sööb juba ise. Vabandab enne iga lusikatäit.', 'Hiiest korjasin vanasti rohtu. Nüüd ei ole seal midagi, mis tahaks aidata.'], 4: ['Mõisa rahval ei ole pulssi. Raual ei ole seda vaja.', 'Kui sulle seal süüa pakutakse, siis ära võta. Taldrikult jääb nimi keele peale.'],
    5: ['Öösel hüüti Holsti. Ma hoidsin tal käest, kuni üle läks.', 'Seal all olevat soe. Palavik on ka soe.'], 6: ['Täna ei ole kedagi ravida. Ma ei tea, mida kätega teha.', 'Magasin terve öö. Ma olin unustanud, kui pikk üks öö on.'] },
  jaen: { 1: ['Rada läks külla varem teisest kohast. Enne seda kolmandast.', 'Kas münt on alles? Hea. Mõni on mündi leiva vastu vahetanud.'], 2: ['Selle kella valamist ma mäletan. Vask oli punane ja kõik jäid vait.', 'Raba oli enne järv. Enne järve oli laht. Ma sõudsin sealt otse läbi.'],
    3: ['Hiide ma ei lähe. Seal on kivid. Ma tean, mitu.', 'Seitse on halb arv. Kuuega saab ka.'], 4: ['Parun ei olnud esimene, kes kaevas. Ta oli esimene, kes ei jätnud järele.', 'Küsi siis, kui küsid. Vastus on mul ammu valmis.'],
    5: ['Varbad on külmad. Nii see ongi, kui kuhugi päriselt lähed.', 'Ma seisan siin. Ma ei lähe enam kuhugi. Sa võid seda vaatama tulla.'], 6: ['Mina tean, kes sa oled. Nime ma ei mäleta, aga sind mäletan.', 'Nüüd on meid kaks, kes nime ära andsid. Istu keskele.'] },
  miina: { 1: ['Miina teeb Elli järele: pea viltu, sõrmed koovad. Väga täpselt.', 'Miina näitab mäe poole ja raputab pead.'], 2: ['Miina joonistab kaevu äärde ussi. Ussile joonistab ta naeratuse.', 'Miina viib Tõnisele vett. Paneb kruusi maha ja astub kolm sammu tagasi.'],
    3: ['Miina joonistab linnu, nokk lahti. Siis tõmbab nokale kriipsu peale.', 'Miina seob su varruka külge lindi. Lipsuga.'], 4: ['Miina joonistab maja, kus on palju aknaid. Ühte aknasse teeb ta mehe ja kustutab siis näo ära.', 'Miina hoiab rusikat kõvasti kinni. Kui ta selle lahti teeb, ei ole seal midagi. Ta noogutab tähtsalt.'],
    5: ['Miina võtab su käest kinni ega lase tükk aega lahti.', 'Miina vaatab merele. Siis vaatab ta sind, nagu oleksid sina hiljaks jäänud.'], 6: ['Miina joonistab. Joon on ikka punane.', 'Miina annab sulle söetüki. Nüüd on sinu kord.'] },
  tonis: { 1: ['Ma ei tea midagi. Küsi kellegi teise käest.'], 2: ['Käsi sügeleb. Viiu ütleb, et see on hea. Mina ütlen, et see on karistus.', 'Ussid ei vaata mulle otsa. Mina neile ka mitte.'],
    3: ['Ma viisin raba äärde kausi piima. Ootama ei jäänud.', 'Nüüd on kaev puhas. Mina jõin viimasena.'], 4: ['Mõisas puhastasin ma lusikaid. Igal lusikal oli härra nimi. Mu enda nägu paistis sealt tagurpidi.', 'Öösel kuulen ma vasarat. See lööb nii, nagu hüüaks kedagi kahe silbiga.'],
    5: ['Kas seal all on keegi üksi? Siis ma saan aru.', 'Viiu õpetab mulle rohtusid. Ma panen igale sildi külge, et mitte eksida.'], 6: ['Tõin kala. Kellel vaja on? Kõigil on?', 'Koputasin eile kolm korda. Nagu elus inimene.'] },
  jupp: { 1: ['Mägi on auke täis. Jupp võib need kinni ajada. Ei tohi? Jupp ei aja.', 'Miina ootas Jupi eest. Miina ootas hästi.'], 2: ['Kaevus on ussid. Jupp tõstis ühe välja. Uss tõstis Jupi sisse.', 'Raba sööb rattaid. Jupil on üks ratas. Jupp on ettevaatlik.'],
    3: ['Metsas on palju puid. Jupp võib kõik riita laduda. Ei? Ühe?', 'Puu vaatas Jupi luuda. Luud on ka puust. Luud jäi vait.'], 4: ['Rauakojas on Jupi sugulased. Nad ei tervita.', 'Raudkratil on tuli sees. Temale ei öeldud, milleks.'],
    5: ['All on soe. Konnale meeldib. Jupile ei meeldi.', 'Jupp ei karda. Pada väriseb ise.'], 6: ['Täna ei ole tööd. Jupp istub. Jupp proovib. … Kaua veel?', 'Konn läks pajast ära. Jupp jättis kaane lahti. Äkki tuleb tagasi.'] },
  kylamees: { 1: ['Kui koer öösel haugub, on kõik korras. Kui koer vait jääb, paneme riivi ette.'], 2: ['Lehm ei tule kaevule. Seisab ja vaatab, nagu oleksin mina need ussid sinna pannud.'],
    3: ['Puid tõin ainult metsa äärest. Kännule ütlesin aitäh. Igaks juhuks.'], 4: ['Mu vend läks parunile kaevama. Ta tuli tagasi ja küsis viisakalt, kelle maja see on.'], 5: ['Lugesin täna pere üle. Kõik olid kodus. Siis lugesin uuesti ja ütlesin nimed ka juurde.'], 6: ['Panin seemnevilja päikese kätte. Lihtsalt vaatasin, kuidas ta seal on.'] },
  kylanaine: { 1: ['Pese käed, kui mäelt tuled. Ja saapad. Ja ära räägi söögi ajal, mida nägid.'], 2: ['Uss tuli ämbriga üles ja vaatas mulle otsa. Mina karjusin, tema mitte.'],
    3: ['Mu vanaema viis hiide iga kevad paela. Õpetajale ütles, et läheb seenele. Kevadel!'], 4: ['Kui mõisa voor mööda sõidab, panen luugi kinni. Hobuseid ees ei ole. Sõidab ikka.'],
    5: ['Küpsetasin täna rohkem leiba. Sulle teele kaasa ja neile sinna alla ka. Keegi peab ju neid ka söötma.'], 6: ['Kolm taldrikut panen ikka. Harjumus. Aga nüüd panen neljanda ka, sinule.'] },
  kylamees2: { 1: ['Lootus tuli ise randa, purjed üleval. Ma hõikasin. Tekilt vaadati vastu, aga keegi ei viibanud.'], 2: ['Õhtukella järgi pandi paadid kinni. Nüüd pannakse siis, kui meelde tuleb.'],
    3: ['Metsa ma ei kipu. Merel näed vähemalt, kust laine tuleb.'], 4: ['Parun käskis oma nime mu paadi külge maalida. Maalisin. Paat läks järgmisel nädalal põhja.'],
    5: ['Meri on täna täiesti sile. Nii sile on ta siis, kui ta kuulab.'], 6: ['Käisin merel. Sain kolm lesta ja tagasi tulin siis, kui ise tahtsin.'] }
};
L.jutudLopp = {
  ytle: {
    miina: ['„Tere,“ ütleb Miina. „Tere. Tere. Tere.“ Talle meeldib see sõna.', '„Täna oli ta teistsugune,“ ütleb Miina. „Eile oli ta roosam.“', '„Ema nimi oli Ann,“ ütleb Miina. „Ma ütlen seda igal õhtul. Valjusti.“',
      '„Meil oli Linnu talu,“ ütleb Miina. „Ruudu sees oli lind. Nüüd on ta tagasi.“', '„Miks on kivi kivi? Miks on Rein Rein?“ Miinal on terve aasta jagu küsimusi kogunenud.'],
    ell: ['Täna harunes ainult üks kinnas, see ilma sildita. Ma ei kudunud seda uuesti. Seda ei ole enam vaja.', 'Sa oled ikka siin. See on hea. Istu.'], laas: ['Miina kirjeldab mulle õhtuti taevast. Ma tean seda värvi. See on see, mida ma otsisin.'],
    rein: ['Kirves ja vars on jälle koos. Ütlen seda sõna iga päev mitu korda ja raha ei võta.'], holst: ['Kirjutasin selle sõna raamatusse. Esimesele lehele, seitsme rea alla.'],
    viiu: ['Eile õhtul oli mu põll punane. Ma ei pesnud seda välja.'], tonis: ['Seisin õhtul tund aega ja vaatasin taevast. Keegi ei saatnud mind tööle. Ma ise ka mitte.'], jupp: ['Õhtul on töö: vaadata. Jupp vaatab. Homme teeb jälle.'],
    kylamees: ['Õhtul läksime kõik ukse ette. Keegi ei öelnud, et lähme. Kõik lihtsalt läksid.'], kylanaine: ['Kolm taldrikut jäid täna puhtaks, esimest korda. Pesin need ikka ära.'], kylamees2: ['Vaatasin õhtul lääne poole ja teadsin, et homme on ilus. Nii lihtne see ongi.'] },
  sulge: {
    ell: ['Üks kinnas jäi nimeta. Kolm silma. Ma ei viska seda ära.', 'Täna öösel ei harunenud ükski. Ma ärkasin ikka ja lugesin üle.'], kylamees2: ['Köis oli kolme sõlmega kinni. Kes nii seob, see ei kavatse tagasi tulla.'], miina: ['Miina joonistab joone. Siis jääb ta ootama, nagu peaks joon midagi ütlema.'],
    holst: ['Hommikukell lööb jälle. Õhtul seisan nööri all ega tea, mida ma ootan.'], laas: ['Raud on enne musta ikka punane ja ikka ilma nimeta. Olgu siis. Löön ühe hoobi mööda ja lähen magama.'], viiu: ['Öösel hüüab nüüd ainult tuul. Kõik magavad. See on ka rohi.'] },
  anna: {
    ell: ['Istu, võõras. Sul on tuttavad käed.', 'Üks kinnas jäi mul üle. Ei tea, kelle oma. Hoian alles.'], viiu: ['Näita käsi. Need haavad on minu seotud. Kummaline. Mina sind ei mäleta.'], rein: ['Sul jäi kauba peale nali saamata. Või said? Mul on tunne, et said.'],
    laas: ['Vasak saabas naksub. … Ma teadsin kedagi, kellel naksus.'], jupp: ['Jupp mäletab. Jupil on kõik kirjas: kellel on jälg, sellel on nimi. Nime ei leia. Jälg on.'], holst: ['Ah. Uus nägu. See on hea. … Kas ma olen sulle seda juba öelnud?'],
    tonis: ['Kas me oleme … Ei. Vabandust. Mul on tunne, et olen sulle midagi võlgu.'], miina: ['Miina vaatab sind kaua. Siis tõmbab ta su peopessa söega joone, täpselt samasse kohta, kus see enne oli.'], kylanaine: ['Istu lauda. Meil on alati üks taldrik rohkem. See on sellele, kes tuleb.'] }
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

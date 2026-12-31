'use strict';
/* Taevaraud: maailma asjade nimekiri. Kunst renderdab siit (kirjeldus k), maailmaehitaja paigutab siit, mootor loeb siit mõõdud.
   Väljad: k kirjeldus; v variante (vaikimisi 1; pildi nimi on siis nimi + number: kask1, kask2 …); h kõrgus meetrites;
   r põrkeringi raadius (0 = saab läbi käia); a põrkekast [x-mõõt, y-mõõt] keskpunkti ümber; b varjab vaadet ja valgust;
   l valgus { r raadius m, v [r, g, b], h kõrgus m, vir virvendus 0–1 }; t kõigub tuules; m lebab maas (joonistatakse kõige alla);
   kuiv: 1 = m-asja pildi all vett ei ole (paat vee peal); s käib seina külge: 'x' = seina ees, mis vaatab −y poole, 'y' = +x poole, 'xy' = mõlemas suunas (pildid nimi_x ja nimi_y);
   o olekud (pildid nimi_olek); joon [[dx, dy], …] vaatajapoolne jalg murdjoonena (muidu kasti a serv): selle järgi käib sügavus ja peegeldus;
   veest: veepind on nii mitu meetrit asja jalast madalamal; taga: 1 = seisab kõige taga (toa kaugemad seinad). Võti = pakk. */
(function (G) {
const R = G.RPG = G.RPG || {};
const tuli = { r: 6, v: [1, .56, .2], h: 1.2, vir: .25 }, kyynal = { r: 4, v: [1, .66, .32], h: 1.3, vir: .15 }, sini = { r: 4, v: [.35, .75, 1], h: .8, vir: .3 }, tr = { r: 4.5, v: [1, .28, .12], h: .6, vir: .1 };
R.PAKIASJAD = {
  /* 9. peatükk (rpg/kunst/talv.py). lumeta: pildil on lumi juba peal, mootor seda juurde ei lisa */
  talv: {
    talvelaev: { k: 'jäässe külmunud kolmemastiline laev, purjed kokku keeratud, küljes lahtine valgustatud uks', a: [17.4, 5.4], h: 10.4, b: 1 },
    jaapank: { k: 'üksteise peale surutud jääpangad', v: 3, r: .72, h: .7, lumeta: 1 },
    hang: { k: 'tuule kokku aetud hang', v: 3, r: .75, h: .5, lumeta: 1 },
    jaakepp: { k: 'jäässe löödud kepp, raudnael otsas, varrel seitseteist sälku', r: .14, h: 1.7, lumeta: 1 },
    lavelatern: { k: 'madal raudlatern lävekivil, põleb', r: .3, h: .55, l: { r: 5.5, v: [1, .62, .28], h: .5, vir: .12 }, lumeta: 1 },
    jaljerida: { k: 'lumelaik kolme jäljega, kõik ühele poole', m: 1, h: .05 }
  },
  /* 10. peatükk (rpg/kunst/oled.py). Õlgkuju seisab või on süles; nägu tal ei ole */
  oled: {
    olgkuju: { k: 'õlgedest mees vanas kuues, krae üles tõmmatud. 1 Koidu küla (seljaga, seljal kootud paik), 2 kübaraga, 3 hall kuub raudnööbiga, 4 Miina mütsiga', v: 4, r: .34, h: 1.75, o: ['seisab', 'syles'], lumeta: 1 },
    piirikivi: { k: 'kahe küljega piirikivi, kummalgi küljel oma küla märk', v: 2, r: .32, h: 1.1, lumeta: 1 }, jaaoks: { k: 'jäässe torgatud kadakaoks, tee märk', v: 2, r: .1, h: 1.4, lumeta: 1 },
    pohk: { k: 'põhk maas', v: 3, m: 1, h: .05, lumeta: 1 }
  },
  /* 11. peatükk (rpg/kunst/saar5_maa.py). Kell on asi väljaga kell: 1 ala.obj-is (sim-kell.js). Nöörid on sirged, otsas on sõlm */
  kellad: {
    aken: { k: 'tükk palkseina aknaga, käib maja ette. 1 Els: hele hommik, 2 Madle: luugid praokil ja küünal, 3 Kersti: pühitud ruudud, laual kolm paari kindaid', v: 3, a: [1.5, .4], h: 2 },
    puukell: { k: 'kännust tehtud kellapost, küljes pronkskell ja nui; 2 kell kahe jala vahel', v: 2, r: .42, h: 2.1 }, lokulaud: { k: 'kahe posti vahel rippuv löögilaud nuiaga', v: 2, a: [1.7, .5], h: 1.9 },
    valukell: { k: 'uus kell, mille hääl ei olnud õige: 1 pukis, 2 maas palkidel, pragunenud', v: 2, a: [1.6, .8], h: 1.4 }, labidad: { k: 'viis labidat püsti maas ringis, vahel leivapuru', r: .62, h: 1.2 },
    kellaauk: { k: 'kaevatud auk, taga mullahunnik, serval labidas', v: 3, a: [1.7, 1.4], h: .3 }, lahtine_muld: { k: 'üles võetud põrandalauad ja nende all lahtine muld sõrmejälgedega', m: 1, h: .1 },
    tapul: { k: 'puust kellatorn lahtise kellakojaga: kellasid ei ole, kolm nööri ripuvad, uks praokil, tuvid', a: [4.3, 4.3], h: 10.4, b: 1 }, kellapukk: { k: 'tühi kellapukk kolme ikkega, igast ripub sirge nöör', a: [4.6, 1.2], h: 3 },
    valuahi: { k: 'maakividest valuahi, suu hõõgub, kaks pakku ees', a: [2.9, 2.6], h: 2.9, b: 1, l: { r: 8, v: [1, .44, .14], h: 1, vir: .16 } }, kellavorm: { k: 'savivorm nagu suur mesitaru: 1 terve, 2 pragu hõõgub, 3 katki', v: 3, r: .66, h: 1.6 },
    killud: { k: 'kella killud maas', v: 2, m: 1, h: .05 }, pyhaleib: { k: 'pühadeleib linaga kaetud järil: 1 köömnetega, 2 kõva koorikuga ja teine taldrik, 3 punutud servaga ja nuga', v: 3, r: .45, h: .8 },
    tuvid: { k: 'metstuvid maas', v: 2, r: 0, h: .2 }, sinilill: { k: 'sinilillepuhmas', v: 3, m: 1, h: .1 }
  },
  /* 12. peatükk (rpg/kunst/saar6_maa.py). Eikellegi kõrts on maja, kuhu saab sisse: eikorts on väljast, eikorts_taga ja eikorts_ees on seinad seest */
  kirjad: {
    eikorts: { k: 'Eikellegi kõrts väljast: pikk palkmaja rookatusega, aknad valged, uks lahti', a: [13, 7], h: 6.4, b: 1, l: { r: 5, v: [1, .66, .30], h: 1.1, vir: .12 } },
    eikorts_taga: { k: 'kõrtsi tagaseinad seest: kaks akent, kannuriiulid, kriiditahvel, varnas kaks kasukat', a: [13, 7], h: 2.6, taga: 1, joon: [[-6.02, -3.12], [-6.02, 2.92], [6.30, 2.92]] }, eikorts_ees: { k: 'kõrtsi esiseinad kahe palgi kõrguselt, lävi, pingid, puuriit ja tünn', a: [13, 7], h: .7, joon: [[-6.36, -3.22], [6.36, -3.22], [6.36, 3.20]] },
    kortsilaud: { k: 'kõrtsilaud kahe pingiga: 1 supp, plaastrid ja võõrad kindad, 2 piits ja leib, 3 kaks taldrikut', v: 3, a: [1.9, 1.7], h: .95 }, kann: { k: 'tühjad õllekannud: 1 kolm reas, 2 kaks kaerakoti kõrval, 3 kolm keldriluugil', v: 3, r: .32, h: .5 },
    yksikuks: { k: 'uks müürijupis, taga ei ole midagi', a: [2.4, .6], h: 2.9 }, lauduks: { k: 'laudadega kinni löödud mõisauks, peal paber punase pitseriga', a: [1.6, .4], h: 2.5 },
    jaanituli: { k: 'suur jaanituli püsti laotud puudest, kivid ümber', r: 1.1, h: 2.6, l: { r: 11, v: [1.3, .66, .24], h: 1.4, vir: .26 } }, istepakk: { k: 'puupakk istumiseks', v: 2, r: .25, h: .42 }, kriidipakk: { k: 'pakk kriiditükkide ja lapiga', r: .25, h: .45 },
    kirjapult: { k: 'seistes kirjutamise pult: 1 ühele, 2 pikk kahele, lehed üle serva', v: 2, a: [1.3, .7], h: 1.25 }, tindikatel: { k: 'malmkatel ääreni tinti täis, maas loik', r: .5, h: .85 }, liivahunnik: { k: 'kuivatusliiva hunnik: 1 kühvliga, 2 paberinurk paistab', v: 2, r: .62, h: .6 },
    paberid: { k: 'maha pillatud lehed', v: 3, m: 1, h: .05 }, raamatuvirn: { k: 'arveraamatud virnas: 1 kõrge küünlaga, 2 madal sulega', v: 2, r: .34, h: .8 }, paberipuu: { k: 'kask, mille okste küljes on kirjad', v: 2, r: .22, h: 5.6, t: 1 },
    alleekask: { k: 'allee vana jäme kask suvises lehes', v: 2, r: .32, h: 7.6, t: 1 }, juunikask: { k: 'kask suvises lehes', v: 3, r: .2, h: 7, t: 1 }, pikkhein: { k: 'niitmata hein', v: 2, m: 1, t: 1, h: .75 }, karikakar: { k: 'karikakrapuhmas', v: 3, m: 1, h: .4 },
    suurraamat: { k: 'avatud raamat, mis on suurem kui voodi; peale võib astuda, sulg nagu oda', r: 0, h: .3, l: { r: 4, v: [1, .80, .5], h: 1.2, vir: .04 } }, kirjarida: { k: 'põrandale kirjutatud rida', v: 3, r: 0, m: 1, h: .02 }
  },
  /* 13. peatükk (rpg/kunst/saar7_maa.py). tuulik: olek s0–s3 ütleb, kuhu tuul puhub (0 +x, 1 +y, 2 −x, 3 −y); labad vaatavad vastutuult. suurtuulik: olekud k0–k7 on labade asendid, 11,25 kraadi haaval (pöörab mootor.js, kui kirjel on `labad`) */
  tuuled: {
    tuulik: { k: 'seisev pukktuulik, neli laba X-asendis, saba vastasküljel', r: 1.35, h: 6, b: 1, o: ['s0', 's1', 's2', 's3'] }, suurtuulik: { k: 'möldri suur tuulik, labad purjedega', r: 2.2, h: 9.6, b: 1, labad: 8, o: ['k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7'] }, veerekivi: { k: 'veerev veskikivi, püsti (Möldri lask)', r: .5, h: 1.3, b: 1, o: ['k0', 'k1', 'k2', 'k3'] },
    hakk: { k: 'rukkihakk: kaheksa vihku püsti ja üks kübaraks; hakk2 kõrval lamav vihk', v: 2, r: .66, h: 1.75 }, tuuletoke: { k: 'maakividest laotud kõrge tõke, mätas harjal', s: 'xy', a: [3.3, .95], h: 1.9, b: 1 },
    tuuletalu: { k: 'rehielamu, harjal puust tuulelipp: 1 kala, 2 lind', v: 2, a: [9, 6], h: 7.2, b: 1, l: kyynal }, moldrimaja: { k: 'möldri ait tuulelipuga, seina ääres jahukotid ja veskikivi', a: [4, 3], h: 4.6, b: 1 },
    murdlaba: { k: 'maas lamav tuulikulaba, võres lüngad', v: 2, r: 0, h: .3 }, jahukott: { k: 'jahukott puust sildiga', r: .3, h: .75 }, kotihirmutis: { k: 'hernehirmutis möldri kotiga seljas: 1 punane sall ja luuk, 2 kübar ja kased, 3 pada peas ja pott', v: 3, r: .2, h: 1.9 }, veskikivi: { k: 'vana veskikivi rohu sees', r: .6, h: .3 },
    rukis: { k: 'lõikamata rukis, rinnuni', v: 2, m: 1, t: 1, h: 1.15 }, korred: { k: 'lõigatud põllu tüükad', v: 2, m: 1, h: .1 }, nooplett: { k: 'poelett õues, punane varikatus, nööbid ja naelad', a: [2, .7], h: 2 }
  },
  yhis: {
    kirst: { k: 'rautatud puukirst', a: [.9, .6], h: .7, o: ['kinni', 'lahti'] }, kirst_suur: { k: 'suur kirjatud pruudikirst, kuldne kiri', a: [1.2, .7], h: .9, o: ['kinni', 'lahti'] },
    tynn: { k: 'tammevaat', v: 2, r: .35, h: .9 }, kast: { k: 'laudadest kast', v: 2, a: [.7, .7], h: .7 }, kotid: { k: 'viljakotid hunnikus', r: .45, h: .6 }, korv: { k: 'vitstest korv', r: .25, h: .35 },
    lokkease: { k: 'kividest ring, söed ja halud (leek on eraldi efekt)', r: .5, h: .3, l: tuli }, torvik: { k: 'maasse löödud tõrvik (leek eraldi)', r: .12, h: 1.6, l: tuli }, latern: { k: 'post, mille küljes ripub raudlatern', r: .15, h: 2.1, l: kyynal },
    teekivi: { k: 'püstine kivi raiutud ringidega, mille sees kumab soe valgus: kiirrändamise koht', r: .5, h: 1.9, b: 0, l: { r: 5, v: [1, .7, .35], h: 1, vir: .05 }, o: ['kustus', 'sees'] },
    trepp_alla: { k: 'kivitrepp auku', m: 1, h: 0 }, trepp_yles: { k: 'kivitrepp üles, valgus ülevalt', a: [1.6, 1], h: 1.6 }, luugike: { k: 'puust luuk maas', m: 1, h: .1, o: ['kinni', 'lahti'] },
    kivi: { k: 'sammaldunud maakivi', v: 4, r: .4, h: .6 }, rahn: { k: 'suur rändrahn', v: 3, r: 1.1, h: 1.7, b: 1 }, poosas: { k: 'sügisene põõsas', v: 3, r: .35, h: 1, t: 1 }, luud: { k: 'luuhunnik', v: 2, r: 0, h: .2, m: 1 }, kolju: { k: 'kolju ja paar konti', r: 0, h: .15, m: 1 },
    silt: { k: 'puust teeviit', r: .12, h: 1.7 }, vanker: { k: 'vana puuvanker', a: [2.6, 1.3], h: 1.4 }, ratas: { k: 'murdunud vankriratas', r: .3, h: .8 }, rohi: { k: 'kõrge kuivanud rohututt', v: 4, r: 0, h: .5, t: 1 }, seened: { k: 'seenepere', v: 2, r: 0, h: .2 }
  },
  kyla: {
    rehielamu: { k: 'suur palkidest rehielamu kõrge õlgkatusega, uks ja kaks väikest akent, millest paistab tuli', v: 2, a: [9, 6], h: 6.5, b: 1, l: kyynal }, ait: { k: 'väike palkait räästaalusega', a: [4, 3], h: 3.8, b: 1 }, saun: { k: 'suitsusaun mättakatusega', a: [4, 3.4], h: 3.2, b: 1 },
    sepikoda: { k: 'lahtise esiküljega sepikoda, ääs hõõgub', a: [5, 4], h: 4, b: 1, l: tuli }, varjualune: { k: 'kaubitseja varjualune riidest katusega, kaubad riputatud', a: [3, 2.2], h: 2.6, l: kyynal }, kiik: { k: 'suur puust külakiik', a: [4, 1.6], h: 4 }, kaev: { k: 'kooguga kaev, kivist rake', r: .8, h: 3.6 },
    alasi: { k: 'alasi pakul', r: .4, h: .9 }, laud: { k: 'pikk puulaud kruusidega', a: [2, .9], h: .8, l: kyynal }, pink: { k: 'puupink', a: [1.6, .4], h: .5 }, puuriit: { k: 'korralik puuriit', a: [2.4, .8], h: 1.3 }, heinakuhi: { k: 'heinakuhi varda ümber', r: 1.1, h: 2.4 },
    aed: { k: 'vitsaed, üks meeter', v: 2, s: 'xy', a: [1, .2], h: 1.1 }, varav: { k: 'puust jalgvärav', s: 'xy', a: [1.2, .2], h: 1.2 }, ounapuu: { k: 'raagus õunapuu paari õunaga', v: 2, r: .3, h: 3.4, t: 1 }, malestussein: { k: 'puust sein täis kootud kindaid, iga kinnas üks nimi', a: [3, .4], h: 2.2, l: kyynal }, kuivatus: { k: 'nöör rippuvate võrkude ja kaladega', a: [2.4, .3], h: 1.8 }, taru: { k: 'õõnestatud pakktaru', r: .3, h: 1.2 }
  },
  rand: {
    paat: { k: 'kaldale tõmmatud puupaat', a: [3.4, 1.3], h: .9 }, vrakk: { k: 'liiva vajunud laeva ribid', a: [5, 2.4], h: 2.4 }, vorgud: { k: 'võrgud vaiadel', a: [2.6, .4], h: 1.7 }, ankur: { k: 'roostes ankur', r: .4, h: 1.45 }, puunott: { k: 'mere uhutud valge puutüvi', a: [2.4, .5], h: .5 },
    rannakivi: { k: 'märg hall rannakivi', v: 3, r: .7, h: .8 }, korkjad: { k: 'kõrkjatutt', v: 3, r: 0, h: 1.4, t: 1 }, onn: { k: 'kaluri laudonn', a: [3.4, 2.8], h: 3, b: 1 }
  },
  talud: {
    rehi_vare: { k: 'sissevajunud katusega põlenud rehi', v: 2, a: [8, 5.5], h: 4.5, b: 1 }, korsten: { k: 'üksik mantelkorsten, maja ümber ei ole', a: [1.4, 1.4], h: 3.6, b: 1 }, ader: { k: 'puuader mullas', r: .4, h: .8 }, hernehirmutis: { k: 'räbaldunud hernehirmutis', r: .15, h: 1.9 },
    kiviaed: { k: 'laotud kiviaed, üks meeter', v: 3, s: 'xy', a: [1, .6], h: .9 }, kapsad: { k: 'mädanenud kapsad reas', v: 2, r: 0, h: .3 }, kask: { k: 'kask kollaste lehtedega', v: 3, r: .22, h: 7, t: 1 }, kuusk: { k: 'tihe kuusk', v: 3, r: .3, h: 8, t: 1, b: 1 }, kadakas: { k: 'sambakujuline kadakas', v: 2, r: .4, h: 2.4 }, koerakuut: { k: 'tühi koerakuut ketiga', a: [1, .8], h: .9 }
  },
  katku: {
    haud: { k: 'värske mullahunnik', v: 3, r: 0, h: .35 }, rist: { k: 'puust hauarist', v: 4, r: .12, h: 1.3 }, ratasrist: { k: 'vana kivist ratasrist, sammaldunud', v: 2, r: .3, h: 1.4 }, yhishaud: { k: 'pikk avatud haud, lubjatud, linades kogud', m: 1, a: [5, 2], h: .1 }, surilina: { k: 'linasse mähitud kogu', v: 2, r: 0, h: .3 }, surnukaru: { k: 'surnukäru ühe rattaga, tühi', a: [2, 1.1], h: 1.2 }, labidas: { k: 'mulda löödud labidas', r: .1, h: 1.2 }, lubi: { k: 'lubjatünn ja kühvel', r: .4, h: .9 }, nukk: { k: 'väike kaltsunukk hauakünkal', r: 0, h: .25 }, leinakask: { k: 'raagus kask lintidega', v: 2, r: .22, h: 6, t: 1 }
  },
  kirik: {
    kirikuuks: { k: 'kiriku lubjatud esisein kaarukse ja seitsme tühja nišiga', a: [7, 1.2], h: 6.5, b: 1 }, sammas: { k: 'jäme kivisammas', v: 2, r: .45, h: 3, b: 1 }, sammas_murd: { k: 'murdunud sammas', r: .5, h: 1.2 }, kirikupink: { k: 'puust kirikupink', v: 2, a: [2.2, .6], h: 1 }, altar: { k: 'altar lõhkise linaga', a: [2.2, 1], h: 1.2 }, kantsel: { k: 'puust kantsel', a: [1.3, 1.3], h: 3.4 }, ristimiskivi: { k: 'kivist ristimiskivi', r: .45, h: 1 }, kell: { k: 'maha kukkunud kirikukell', r: .7, h: 1.2 },
    kyynlajalg: { k: 'rauast mitmeharuline küünlajalg', r: .2, h: 1.5, l: Object.assign({}, kyynal, { h: 1.5 }) }, sarkofaag: { k: 'kivist sarkofaag', v: 2, a: [2.2, 1], h: 1 }, puusark: { k: 'puusärk', a: [2, .8], h: .6, o: ['kinni', 'lahti'] }, hauaplaat: { k: 'raiutud hauaplaat põrandas', v: 3, m: 1, h: 0 }, nissluud: { k: 'nišš koljudega', s: 'xy', h: 1.6 }, seinakyynal: { k: 'seinaküünal', s: 'xy', h: 1.7, l: Object.assign({}, kyynal, { h: 1.63 }) }, ahelad: { k: 'seinast rippuvad ahelad', s: 'xy', h: 1.8 }, amblikuvork: { k: 'nurga ämblikuvõrk', s: 'xy', h: 2.2 }, urnid: { k: 'savist urnid', v: 2, r: .3, h: .6 }
  },
  raba: {
    kuivpuu: { k: 'surnud hall mänd', v: 3, r: .2, h: 4.5 }, rabamand: { k: 'kidur rabamänd', v: 3, r: .2, h: 2.6, t: 1 }, matas: { k: 'puhmastega mätas', v: 4, r: 0, h: .4 }, turbahunnik: { k: 'laotud turbapätsid', a: [1.6, 1], h: 1.1 }, katus: { k: 'vee alt paistev õlgkatus', v: 2, a: [6, 4], h: 2.4, b: 1 }, kaevukook: { k: 'viltu vajunud kaevukook', r: .3, h: 4 }, kellatorn: { k: 'poolenisti uppunud puust kellatorn', a: [3, 3], h: 7, b: 1 }, vaikell: { k: 'rabasse vajunud kirikukell, serval kirjajäänus', r: .8, h: .9 }, pilliroog: { k: 'tihe pilliroog', v: 3, r: 0, h: 2, t: 1 }, laudtee_ots: { k: 'murdunud laudtee ots', v: 2, m: 1, h: .15 }, virvakas: { k: 'sinakas leek kõrre otsas', r: 0, h: .7, l: sini }
  },
  ussi: {
    tilgakivi: { k: 'tilkekivi maast', v: 3, r: .4, h: 1.8, b: 1 }, munad: { k: 'nahkjad ussimunad pesas', v: 2, r: .5, h: .6 }, ussinahk: { k: 'maha aetud hiiglaslik ussinahk', m: 1, h: .3 }, piimakauss: { k: 'väike puust piimakauss', r: 0, h: .15 }, kuldhunnik: { k: 'rabast leitud ohvrikuld ja sõled', r: .7, h: .5, l: { r: 3, v: [1, .8, .35], h: .4, vir: .05 } }, kuma_seen: { k: 'helendavad seened', v: 3, r: 0, h: .4, l: { r: 3, v: [.3, .9, .7], h: .3, vir: .05 } }, juurikas: { k: 'laest rippuvad ja maast tõusvad juured', v: 3, r: .35, h: 2.2 }
  },
  mets: {
    mand: { k: 'kõrge mänd', v: 3, r: .28, h: 9, t: 1 }, tamm: { k: 'vana tamm pruunide lehtedega', v: 2, r: .6, h: 8, t: 1, b: 1 }, lepp: { k: 'raagus lepp', v: 2, r: .2, h: 5.5, t: 1 }, kand: { k: 'sammaldunud känd', v: 3, r: .4, h: .7 }, tyvi: { k: 'langenud puutüvi', v: 2, a: [3.4, .8], h: .8 }, sonajalg: { k: 'pruunistunud sõnajalad', v: 3, r: 0, h: .6, t: 1 }, sipelgapesa: { k: 'sipelgapesa', r: .6, h: .9 }, hiietamm: { k: 'hiiglaslik püha tamm, okstel sajad riideribad', r: 1.3, h: 10, t: 1, b: 1, l: kyynal }, ohvrikivi: { k: 'lohkudega ohvrikivi, lohkudes vesi ja mündid', r: .9, h: .8 }, nimekivi: { k: 'püstine kivi, millelt on nimi maha kraabitud', v: 3, r: .45, h: 1.8 }, lindipuu: { k: 'noor kask lintidega', v: 2, r: .15, h: 3.6, t: 1 }, kalme: { k: 'kivikirstkalme ring', a: [4, 4], h: .7 }, luukell: { k: 'okste küljes rippuvad luud', r: 0, h: 2.4, t: 1 }, seenering: { k: 'nõiaring kärbseseentest', m: 1, h: .2 }
  },
  juured: {
    juuresammas: { k: 'maast lakke keerduv jäme juur', v: 3, r: .6, h: 3, b: 1 }, vaik: { k: 'hõõguv merevaigukarva vaigutilk', v: 3, r: .35, h: .8, l: { r: 4, v: [1, .62, .18], h: .5, vir: .05 } }, kirves: { k: 'tüvesse löödud kirves', s: 'xy', h: 1.5 }, pesa: { k: 'juurtest pesa luudega', r: .7, h: .6 }, kookon: { k: 'juurtesse mässitud kogu', v: 2, r: .35, h: 1.9 }
  },
  park: {
    hekk: { k: 'pügatud, nüüd metsistunud hekk, üks meeter', v: 2, a: [1, 1], h: 2, b: 1 }, hekk_madal: { k: 'madalaks pügatud hekk, üks meeter', a: [1, 1], h: 1.1 }, kuju: { k: 'marmorkuju alusel, nägu maha raiutud', v: 3, a: [.9, .9], h: 2.5 }, purskkaev: { k: 'kuiv purskkaev kala kujuga', r: 1.8, h: 2 }, kivipink: { k: 'kivist pink', a: [1.6, .5], h: .5 }, vaas: { k: 'kivivaas kuivanud roosidega', r: .35, h: 1.3 }, raudvarav: { k: 'kõrge sepistatud raudvärav', a: [3.2, .3], h: 3.2, o: ['kinni', 'lahti'] }, lehtla: { k: 'valge lehtla, värv koorub', a: [3.4, 3.4], h: 4 }, parklatern: { k: 'malmist laternapost', r: .15, h: 2.8, l: Object.assign({}, kyynal, { h: 2.4 }) }, told: { k: 'ümberläinud tõld', a: [3.2, 1.7], h: 1.8 }, moisafassaad: { k: 'härrastemaja esikülg sammaste ja trepiga', a: [14, 2], h: 8, b: 1, l: kyynal }
  },
  mois: {
    pikklaud: { k: 'pikk kaetud söögilaud, toit hallitanud', a: [4, 1.3], h: .9 }, tool: { k: 'kõrge seljatoega tool', v: 3, r: .28, h: 1.2 }, tugitool: { k: 'lõhkine sametist tugitool', v: 2, r: .4, h: 1.1 }, riiul: { k: 'raamaturiiul', v: 2, s: 'xy', a: [1.6, .5], h: 2.3, b: 1 }, kamin: { k: 'marmorkamin tulega', s: 'xy', a: [2, .7], h: 2, l: tuli }, maal: { k: 'õlimaal raamis, nägu on maha põletatud', v: 3, s: 'xy', h: 2.1 }, peegel: { k: 'kõrge kuldraamis peegel', s: 'xy', h: 2.2 }, klavessiin: { k: 'klavessiin', a: [1.7, 1], h: 1.6 }, kapp: { k: 'sahtlitega kapp', s: 'xy', a: [1.3, .5], h: 1.4 }, voodi: { k: 'baldahhiiniga voodi', a: [2.2, 1.7], h: 2.45 }, lyhter: { k: 'alla kukkunud kroonlühter', r: .8, h: .8, l: kyynal }, raudmees: { k: 'tühi turvis alusel', r: .35, h: 1.9 }, kapikell: { k: 'seisev kapikell', s: 'xy', a: [.6, .4], h: 2.2 }, nimetahvel: { k: 'suur vasest tahvel nimega ASCHENFELDT', a: [1.6, .4], h: 2, o: ['terve', 'katki'] }, sambad: { k: 'marmorsammas', r: .4, h: 3, b: 1 }
  },
  rauakoda: {
    sulatusahi: { k: 'suur telliskivist sulatusahi, suu hõõgub', a: [3, 2.4], h: 3.4, b: 1, l: { r: 8, v: [1, .42, .12], h: 1, vir: .15 } }, haamer: { k: 'vesirattaga suur sepavasar', a: [2.6, 1.4], h: 2.4 }, loots: { k: 'nahast lõõts', a: [1.6, .9], h: 1.2 }, valuvorm: { k: 'liivavormid hõõguva rauaga', v: 2, a: [1.6, .9], h: .4, l: { r: 3, v: [1, .4, .1], h: .3, vir: .1 } }, kangid: { k: 'taevaraua kangid virnas', a: [1.2, .8], h: .6, l: tr }, kett: { k: 'laest rippuv kett konksuga', r: 0, h: 3 }, kraana: { k: 'puust kraana', a: [1.4, 1.4], h: 3.4 }, soehunnik: { k: 'sütehunnik', r: .8, h: .7 }
  },
  kaevandus: {
    tugipost: { k: 'kaevanduse tugipostid ja tala', s: 'xy', h: 2.6 }, vagonett: { k: 'maagivagonett', a: [1.4, .9], h: 1 }, roobas: { k: 'rööpad, üks meeter', s: 'xy', m: 1, h: .08 }, kaevurilamp: { k: 'post õlilambiga', r: .12, h: 1.7, l: Object.assign({}, kyynal, { h: 1.52 }) }, maak: { k: 'maagihunnik kirkaga', r: .6, h: .7 }, kristall: { k: 'hõõguvpunane taevaraua kristallikobar', v: 4, r: .45, h: 1.3, l: tr }, redel: { k: 'redel üles pimedusse', s: 'xy', h: 2.8 }, lohkeaine: { k: 'püssirohutünnid', r: .45, h: .9 }
  },
  sulg: {
    seitsekuju: { k: 'muistne kivist kogu, nägu sile', v: 3, a: [1, 1], h: 2.8, b: 1 }, suletykk: { k: 'nimekivi, mille sees hõõgub joon', r: .5, h: 1.6, o: ['kustus', 'sees'], l: tr }, suleuks: { k: 'ümmargune kivist uks seitsme süvendiga', a: [4, .8], h: 3.8, b: 1, o: ['kinni', 'lahti'] }, tulekauss: { k: 'kivist tulekauss (leek eraldi)', r: .5, h: 1.1, l: tuli }, murtudsammas: { k: 'muistne murtud sammas', v: 2, r: .5, h: 1.8 }
  },
  haud: {
    ribi: { k: 'taevarauast hiigelribi, praod hõõguvad', v: 3, r: .7, h: 5, b: 1, l: tr }, tykk: { k: 'maast turritav taevaraua kamakas', v: 3, r: .6, h: 1.2, l: tr }, nimepuu: { k: 'mustast rauast puu, lehtede asemel nimesildid', v: 2, r: .4, h: 4 }, kaed: { k: 'liivaklaasist tõusvad käed', v: 2, r: 0, h: .8 }, syda: { k: 'maast poolenisti paistev kustunud päike: hiiglaslik rauakera pragudega', r: 3, h: 4.5, b: 1, l: { r: 12, v: [1, .25, .1], h: 2, vir: .1 } }
  },
  /* teine saar (rpg/MAAILM2.md) */
  paev: {
    oisounapuu: { k: 'vana madal õunapuu täies õies: valged ja kahvaturoosad õied, all murul õielehed', v: 2, r: .35, h: 3.4, t: 1 }, paevirn: { k: 'laotud paekiviplaatide virn, üks plaat viltu', v: 2, a: [1.3, .9], h: .9 }, paeplaat: { k: 'maas paljanduv suur paeplaat, praos hein', v: 3, m: 1, h: .05 },
    linad: { k: 'nööril kuivavad valged linad kahe posti vahel', s: 'xy', a: [2.6, .3], h: 1.9, t: 1 }, kaskpost: { k: 'väravapost, külge seotud noored kased, lehed värsked', r: .3, h: 3.2, t: 1 }, paikesekell: { k: 'päikesekella osuti: madal nelinurkne paekivist sammas (numbritega ketas on eraldi asi kellaketas samas kohas)', r: .2, h: .75 }, kellaketas: { k: 'päikesekella ketas maas, läbimõõt 2,6 m: kaksteist paekivi rooma numbritega, osuti vari langeb kuue kõrvale', m: 1, h: .05 },
    tahvel: { k: 'puust koolitahvel jalgadel, kriidikiri', s: 'xy', a: [1.6, .4], h: 1.7 }, lammas: { k: 'seisev lammas, silmad lahti', v: 2, r: .4, h: .9 }
  },
  sadam: {
    korts: { k: 'madal paekivist kõrts roostikatusega, aknad seest linaga kinni, uks lahti', a: [8, 5.5], h: 5.7, b: 1, l: kyynal }, laevasepp: { k: 'ümber pööratud suur paat sammastel, selle all sepikoda, ääs hõõgub', a: [7, 4.4], h: 4.5, b: 1, l: tuli }, paemaja: { k: 'väike paekivist elumaja roostikatusega, aken linaga kinni', v: 2, a: [5.5, 4.5], h: 4.7, b: 1 },
    pulmapaat: { k: 'pulmapaat vee peal, vööris kaks noort kaske, pingil õlletünn', a: [4.4, 1.6], h: 2.6 }, kaipost: { k: 'jäme kaipost köiega (sobib kaile ja vette)', r: .24, h: 1.2 }, jarjekorratahvel: { k: 'puust teadetetahvel kahe posti vahel, kriidiga kirjutatud järjekord', s: 'xy', a: [1.5, .35], h: 2.2 }
  },
  uustalu: {
    rehevarav: { k: 'rehealuse kahe poolega laudvärav, ava 3,1 m; lahti on pooled vaataja poole pööratud', s: 'xy', a: [3.6, .4], h: 2.9, b: 1, o: ['kinni', 'lahti'] }, pulmalaud: { k: 'pikk kaetud pulmalaud: leivad, õllekannud, iga taldriku kõrval müts', v: 2, a: [4, 1.3], h: 1 }, rakend: { k: 'rakkes hobune vankriga, vankris heinad, kirju vaip ja kast või kaks õllevaati', v: 2, a: [4.6, 1.5], h: 2.1 },
    rehekolle: { k: 'suur kividest kolle, tühi ja puhtaks pühitud', a: [1.9, 1.4], h: 1.5 }, tanuvarn: { k: 'post varnaga, varnas valge pruuditanu, nõel sees', r: .15, h: 1.8 }, pillipink: { k: 'pink, millel on torupilli varukott, burdoontoru pingi najal', a: [1.6, .6], h: .95 }
  },
  /* 7. peatükk */
  pank: {
    magaja: { k: 'kasuka all külili magav inimene, käsi põse all, rahulik nägu (1 mees, 2 naine, 3 laps, 4 vanamees, müts peas); keha on piki x-telge, pea −x pool', v: 4, r: .35, h: .5 }, kingarida: { k: 'rida kulunud kingi ja pastlaid, ninad vaataja poole (2: kõige ees kahed väikesed)', v: 2, r: 0, h: .15 }, lapsehall: { k: 'puust häll jalastel, sees tekk (2: punutud peatsivari)', v: 2, a: [.95, .6], h: .6 },
    valguskott: { k: 'suur linane kott; täis paistab seest soojalt läbi ja suust tuleb valgust, tühi (kustus) lamab kokku vajunud', r: .4, h: .9, l: { r: 4, v: [1, .86, .55], h: .6, vir: .05 }, o: ['tais', 'kustus'] }, koisredel: { k: 'paekalda serva külge seotud köisredeli ülemine ots, kaks posti ja köied üle serva vaataja poole', s: 'xy', a: [1, .3], h: .75 },
    linnukalju: { k: 'madal paeriiul pesadega, peal istuvad valged tiirud, pead püsti', v: 2, a: [2.3, 1], h: 1.2 }, kasukakuhi: { k: 'koitanud lambanahksete kasukate hunnik, ees ritta laotud nööbid', v: 2, a: [1.4, 1], h: .55 }, seinapilt: { k: 'söejoonis heledal kiviplaadil: uks ja lävel kaks kuju', s: 'xy', a: [1.4, .3], h: 1.55 },
    koopalatern: { k: 'maasse löödud kepp, otsas sarvest klaasidega latern (leek ainult olekus sees)', r: .15, h: 1.6, l: { r: 6, v: [1, .74, .4], h: 1.4, vir: .12 }, o: ['kustus', 'sees'] }
  },
  valvemagi: {
    kohtupuu: { k: 'suur üksik lehtes tamm, jämeda oksa peal kokku keeratud köis (silmust ei ole); koieta: sama puu ilma köieta', r: .6, h: 6.5, b: 1, t: 1, o: ['koiega', 'koieta'] }, villuhaud: { k: 'lahtine kaevatud haud, kõrval mullahunnik ja labidas; kinni: värske tume mullaküngas puust ristiga', a: [2.2, 1.1], h: .5, o: ['lahti', 'kinni'] },
    mytsikirst: { k: 'lihtne puusärk kahel pakul, kaanel müts (1), rätik (2) või kaabu (3) ja põlev küünal', v: 3, a: [2, .8], h: .9, l: { r: 2.5, v: [1, .66, .32], h: 1, vir: .15 } }, istuja: { k: 'pingil istuv valvaja, selg valguse poole, käed süles, silmad lahti (1 mees, 2 naine)', v: 2, a: [.9, .6], h: 1.25 },
    tyhikirst: { k: 'mõõdu järgi ette tehtud tühi puusärk kahel pakul, kaas taga najal, põhjas laastud, üle serva mõõdulatt', a: [2, .9], h: .6 }
  },
  /* 8. peatükk */
  seisjad: {
    seisja: { k: 'inimene üleni kullalehes, poolel sammul, käsi silmade ees, praos villane riie (1 mees, 2 naine, 3 vanamees kepiga, 4 mees leivaga); tyhi: kaks tallatud jälge rohus', v: 4, r: .34, h: 1.8, o: ['kuld', 'tyhi'] }, viitkinni: { k: 'puust teeviit, laud valguse poole, peal üks sõna: KINNI', r: .12, h: 1.8 },
    koer: { k: 'istuv must-pruun talukoer, pea viltu', r: .3, h: .75 }, sormusekivi: { k: 'madal paekivi, peal reas kuldsed sõrmused ja kivi all kokku murtud leht', a: [1.3, .9], h: .7 }
  },
  laternakoda: {
    hiigellatern: { k: 'mehekõrgune kuldlatern, klaasid heledad (2: viltu, üks klaas katki)', v: 2, a: [1.5, 1.5], h: 3, b: 1, l: { r: 7, v: [1, .80, .42], h: 1.7, vir: .06 } }, suurvorm: { k: 'maja suurune lahtine savist valuvorm, mille põhjas on ümmargune hõõguv õõs; raudvitsad ümber', a: [7, 4.6], h: 3.2, b: 1, l: { r: 11, v: [1, .62, .24], h: 1.4, vir: .08 } },
    peegel_suur: { k: 'jalgadel seisev ümmargune lihvitud kuldpeegel', v: 1, a: [1.4, .7], h: 2.2, l: { r: 3, v: [1, .84, .5], h: 1.3, vir: .02 } }, laternakonks: { k: 'raudpost, mille konksu küljes ei ripu midagi', r: .14, h: 2.3 }
  },
  lavi: {
    koduuks: { k: 'talumaja laudadest uks lävepaku ja piitadega, ülal kaks lõigatud nime; kinni: praost tuleb valgust, lahti: uks on seestpoolt valge', a: [3.4, .5], h: 2.9, b: 1, l: { r: 9, v: [1.3, 1.02, .58], h: 1.4, vir: .03 }, o: ['kinni', 'lahti'] },
    voodi_koit: { k: 'puust talvoodi (1 tegemata, 2 tehtud ja tekk nurgast tagasi pööratud, 3 selles magab noor mees)', v: 3, a: [1.1, 2.1], h: .95 }, toakolle: { k: 'väike paest kolle müüriga, tyhi: puhtaks pühitud, tuhk: tasaseks silutud tuhk, all hõõgub', a: [1.7, 1], h: 2.1, l: { r: 2.4, v: [1, .6, .3], h: .5, vir: .15 }, o: ['tyhi', 'tuhk'] },
    supilaud: { k: 'pikk pink kahe kausiga, ühel taldrik peal', a: [1.5, .5], h: .75 }, varn: { k: 'sõrestikust post varnaga: tyhi, kuuega (hall villane kuub) või laternaga (põlev kuldlatern)', r: .15, h: 2, o: ['tyhi', 'kuuega', 'laternaga'] }, mereriit: { k: 'pikk kõrge riit lõhutud halgudest', v: 2, a: [2.6, .9], h: 1.5 }
  },
  reinuvari: { reinuvari: { k: 'maas lamav mehe vari ilma omanikuta, kübar peas', m: 1, h: .05 } },
  lubadus: {
    mast: { k: 'laeva mast täies purjes, purjed liikumatud, raad piki x-telge (laev seisab piki y-telge)', r: .35, h: 9, b: 1 }, reeling: { k: 'laeva reeling, 2 m', s: 'xy', a: [2, .2], h: .9 }, rool: { k: 'laeva puust rool postil', r: .4, h: 1.4 }, kaptenilaud: { k: 'laud merekaardiga, peal kaks risti, sirkel ja küünal', a: [1.6, .9], h: .95 }
  },
  soit: {
    soidupaat: { k: 'suur pulmapaat, 15 × 5,8 m, vöör +y pool: kere, tekk, vööris õlletünn, leivad ja kaks kaske, kere ümber vaht (maapinna kihis; asja z on -.5, siis on tekk maapinnal)', m: 1, kuiv: 1, h: .05 }, soidupaat_ees: { k: 'sama paadi vaatajapoolne parras: katab teki peal seisjate jalgu', a: [5.6, 14.6], h: 1.6, joon: [[0.41,-7.39], [0.71,-7.12], [1.09,-6.67], [1.48,-6.06], [1.94,-5.15], [2.36,-3.94], [2.66,-2.42], [2.78,-0.76], [2.76,0.91], [2.55,2.42], [2.18,3.79], [1.69,5.0], [1.13,6.06], [0.6,6.89], [0.26,7.35]], veest: .5 },
    tyyriaer: { k: 'ahtriaer kaheksas asendis, laba vees', v: 8, r: 0, h: 1.8 }, jaatykk: { k: 'ujuv lumine jäätükk', v: 3, r: 0, h: .2 }, oielaik: { k: 'õunaõite kroonlehed vee peal', v: 2, r: 0, h: .05 }
  },
  /* Majad, kuhu saab sisse (ehitaja maja()): sama jalgealusega kolm pilti. _taga = kaugemad seinad seest (taga: 1, joon käib seina jalal), _ees = vaatajapoolsed seinad jala kõrguselt, ukse kohal vahe */
  palkmaja: {
    elamu: { k: 'Elli maja väljast: palkidest rehielamu, uks lahti ja toas tuli', a: [9, 6], h: 6.5, b: 1, l: { r: 4.5, v: [1, .62, .28], h: 1.1, vir: .18 } },
    elamu_taga: { k: 'palkmaja tagaseinad seest: aken, kindad nööril, riiul, Miina joonis', a: [9, 6], h: 2.7, taga: 1, joon: [[-4.02, -2.62], [-4.02, 2.42], [4.30, 2.42]] }, elamu_ees: { k: 'palkmaja esiseinad kahe palgi kõrguselt, lävi, pink ja puuriit', a: [9, 6], h: .7, joon: [[-4.36, -2.72], [4.36, -2.72], [4.36, 2.70]] }
  },
  paemajad: {
    ravimaja: { k: 'Ingeli maja väljast: paekivi ja roostik, uks lahti, räästa all rohud', a: [8, 5.5], h: 5.3, b: 1, l: { r: 4, v: [1, .66, .32], h: 1.1, vir: .15 } },
    paetuba_taga: { k: 'paemaja tagaseinad seest. 1 kõrts: linaga aken, selle ees kapp, kannud riiulil; 2 Ingeli maja: rohud nööril, pudelid', v: 2, a: [8, 5.5], h: 2.5, taga: 1, joon: [[-3.52, -2.32], [-3.52, 2.06], [3.90, 2.06]] }, paetuba_ees: { k: 'paemaja esiseinad jala kõrguselt, lävi ja see, mis seisab maja ees', v: 2, a: [8, 5.5], h: .6, joon: [[-3.92, -2.50], [3.93, -2.50], [3.93, 2.46]] }
  },
  kodu: {
    koldeahi: { k: 'paest kolle: lahtine tuli, pada konksu otsas, ahenev müts', a: [1.9, 1], h: 2.3, l: { r: 8, v: [1.35, .80, .35], h: 1.0, vir: .28 } }, lett: { k: 'kõrtsilett kannude, kausi ja küünlaga', a: [2.7, .62], h: 1.05, l: { r: 3, v: [1, .70, .36], h: 1.5, vir: .15 } }, vaadid: { k: 'kaks õllevaati pukil', a: [1.65, .8], h: 1.1 },
    talukapp: { k: 'kahe uksega talukapp', a: [1.15, .5], h: 1.8 }, teljed: { k: 'kangasteljed pooleli triibulise kangaga', a: [1.7, 1.7], h: 1.65 }, voodi_tare: { k: 'lihtne puust voodi triibulise tekiga', a: [2.1, 1.1], h: .95 },
    vaip: { k: 'kaltsuvaip', v: 2, s: 'xy', m: 1, h: 0 }, kyynal: { k: '1: küünlajalg põrandal; 2: küünal laual', v: 2, r: 0, h: .8, l: { r: 3.4, v: [1, .72, .38], h: 1.0, vir: .15 } }, kriidijoon: { k: 'kriidijoon põrandal, 2 m', m: 1, h: 0 }
  }
};
R.ASJAD = {};
for (const pk in R.PAKIASJAD) for (const n in R.PAKIASJAD[pk]) R.ASJAD[n] = Object.assign({ pakk: pk, v: 1, r: 0, h: 1 }, R.PAKIASJAD[pk][n]);

/* Maapinnad: tasase ülaltvaate õmbluseta tekstuur 512 × 512 pikslit, katab 4 × 4 m. vesi: 1 = mootor joonistab veena (tekstuur on põhi). */
R.PINNAD = {
  muru: 'sügisene muru, kohati pruun', kulu: 'kahvatu kulu', muda: 'märg muda jälgedega', tee: 'pinnastee vankrirööbastega', munakivi: 'munakivisillutis', pold: 'küntud põld vagudega', liiv: 'rannaliiv kivikestega', adru: 'adru ja klibu', meri: { k: 'tume merevesi', vesi: 1 },
  sammal: 'paks sammal', turvas: 'must turvas', rabavesi: { k: 'pruun rabavesi', vesi: 1 }, laudtee: 'niisked lauad', mets: 'okkad, oksad ja muld', lehed: 'langenud kaselehed', muld: 'kaevatud hauamuld', kiriku: 'kiriku kivipõrand', krypt: 'tumedad krüptiplaadid', koobas: 'niiske koopapõrand', juurepind: 'mulla sees põimuvad juured',
  parkett: 'kalasabaparkett, kriimuline', vaip: 'tume punane vaip mustriga', ruudud: 'must-valged kiviplaadid', tellis: 'tellispõrand', raudplaat: 'needitud raudplaadid', tuhk: 'tuhk ja söed', kruus: 'kaevanduse killustik', taevapind: 'must rauakoorik hõõguvate pragudega', klaas: 'sulanud ja tardunud liivaklaas', jaa: 'mere ja soo jää pragude ja õhumullidega', hall: 'härmatanud rohi',
  paas: 'hele paeplaat, pragudes sammal', valgerohi: 'valgeks pleekinud madal rohi', klibu: 'hele paeklibu', savi: 'tallatud savipõrand',
  leitsemaa: 'rohi ilma värvita, tippudes kuld', kuldpind: 'sile maapind, millel on õhuke kulunud kullakiht'
};
/* Seinad: õmbluseta tekstuur 512 × 333 pikslit, katab 4 m laiust ja 2,6 m kõrgust. Mootor joonistab seina kastina (kaks külge ja pealt). */
R.SEINAD = {
  kirikusein: 'lubjatud paekivi, krohv koorub', kryptsein: 'suured tumedad kiviplokid', palk: 'tahutud palkide sein, takku vahel', koopasein: 'märg kaljusein', turbasein: 'kihiline turbasein juurtega', juuresein: 'põimunud jämedad juured', tapeet: 'tumeroheline mustriga tapeet, all puitpaneel', tellissein: 'tahmane tellissein', raudsein: 'needitud raudplaadid', kaevur: 'kaljusein puutugedega', sulesein: 'raiutud paekivi, reljeefis näota inimesed', taevasein: 'must taevaraud hõõguvate pragudega', paesein: 'laotud paekivimüür, hele',
  kuldsein: 'tahmane müür, kivide vahel tardunud kuld', taresein: 'talutoa palksein seestpoolt, lubjatud'
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

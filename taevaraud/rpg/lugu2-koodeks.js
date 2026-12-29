'use strict';
/* Taevaraud, teise saare koodeks: olendid, paigad, sündmused, inimesed ja laadimisvihjed.
   Paariline on lugu-koodeks.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Olendil on kolm jagu: rahvajutt, mis temast sai, nõks võitluseks. Iga kirje ütleb midagi, mida mujal (dialoogis, kohas, esemel) ei öelda.
   alates: 5 = pärast esimese saare lõppu, 6 = pärast 6. peatükki, 7 = pärast 7. peatükki, 8 = pärast 8. peatükki; kui = lisatingimus: inimese kirje avaneb, kui temaga on räägitud. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const C = L.koodeks = L.koodeks || {}, O = C.olendid = C.olendid || {}, PG = C.paigad = C.paigad || {}, SU = C.sundmused = C.sundmused || {}, IN = C.inimesed = C.inimesed || {};
const T = [1, 25, 75], T2 = [1, 12, 40], B = [0, 1, 1];
const o = (id, nimi, tapmisi, a, b, c) => { O[id] = { nimi, tekst: [a, b, c], tapmisi }; };

/* ================= Olendid ================= */
o('unetu', 'Unetu', T,
  'Vanasti öeldi, et uni käib talust tallu ja astub sisse sinna, kus tuli on kustutatud. Päevasaarel käis ta viimati mais 1708. Igal uksel pani ta käe silmade ette ja läks edasi.',
  'Loojasaare nimetutel on puudu nimi. Unetul on nimi olemas, pere ja pooleli jäänud töö ka. Puudu on uni. Kaugele ta ei lähe: tema vari jäi esimesel õhtul maa külge kinni.',
  'Kuni kolm: seisa paigal. Nad astuvad su varju ja jäävad ise magama. Neljas haarab kinni, siis löö. Kes langeb, see kata kohe oma varjuga.');
o('pulmaline', 'Pulmaline', T,
  'Pulmaringist ei tohtinud lahti lasta enne, kui pill lõpetab. Muidu läks õnn vahelt välja.',
  'Igaüks neist on kellegi sugulane. Kodus on lehm lüpsmata ja leib ahjus. Kolm ja pool aastat on nad iga loo järel öelnud, et see oli nüüd viimane.',
  'Nad võtavad kätest kinni, tõmbavad ringi koomale ja keerutavad sind kaasa. Löö ringist üks välja: teised istuvad hetkeks maha.');
o('tuhahoidja', 'Tuhahoidja', T2,
  'Tuhaga pesti pesu ja väetati põldu ning uude majja mindi oma tuhapotiga. Sellepärast varastati seda rohkem kui raha.',
  'Kollet pandi valvama see, kes ei joo ega tantsi. Teda pidi pärast esimest tantsu keegi välja vahetama. Kõik lubasid ja kõik mäletavad seda siiani.',
  'Koldest ta kaugele ei lähe. Meelita ta lööma ja astu ringist välja: kirves jääb maasse kinni ja sel ajal teeb iga sinu löök talle rohkem kahju.');
o('kuldkagu', 'Kuldkägu', T2,
  'Kevadel tuli enne esimest käokukkumist midagi suhu pista. Kes kuulis kägu tühja kõhuga, selle pettis kägu ära ja terve aasta läks viltu.',
  'Kägu annab aastaid ega küsi, kas neid tahetakse. Vanad inimesed panevad siin tema kukkumise ajaks käed kõrvadele.',
  'Iga kukkumine paneb ühele vastasele kuldse võru ja sellist su vari magama ei pane. Tapa kägu kõige enne. Kui ta lendab teise puu otsa, mine järele.');
o('peremeheta', 'Peremeheta vari', T,
  'Lastele öeldi: ära astu teise inimese varju peale, see on tal kõige hellem koht.',
  'Mõni läks esimesel päeval valguse eest maa alla. Varju ei saanud keegi kaasa võtta. Need ootavad ikka veel ja võtavad kinni igaühe, kes omaniku moodi kõnnib.',
  'Kuni ta maas libiseb, ei saa teda lüüa. Keera ennast nii, et sinu vari langeb tema peale, siis kaob ta ise. Kui ta on juba püsti, tagane käte eest ja löö.');
o('pillimees', 'Pillimees', B,
  'Uustalu pilli on kuulda üle kogu saare. Alguses tantsiti selle järgi, siis tehti selle järgi tööd. Nüüd öeldakse, et päev seisab püsti ainult selle pilli najal.',
  'Taavet mängis pulmades kolmkümmend aastat ja lõpetas alati ise, sest tema teadis, millal jalad väsivad. Üks kord lubas ta oodata, kuni keegi teine seda ütleb.',
  'Kui pill mängib, ära seisa, muidu tantsid. Kui pill hingab, on aeg lüüa. Jõua tema ja värava vahele, siis langeb su vari tema peale. Seisa siis kaks sekundit paigal: sõna kostab ainult vaikuses.');

/* 7. peatükk */
o('linnuparv', 'Linnuparv', T,
  'Rändlinde ei tohtinud üle lugeda. Öeldi, et parvega lendab alati kaasa mõni hing, ja siis oleks arv vale tulnud.',
  'Parv jõudis saare kohale 12. mail 1708 ja jäi ootama, et pimedaks läheks. Öömajale laskub lind alles siis, kui päike on läinud. Tiivad on väsinud, aga kord on kord.',
  'Kes seisab, selle peale laskutakse. Liigu ja löö laialt: üksik löök tabab ainult ühte lindu. Kui nad juba su küljes on, jookse paar sammu, siis tõusevad nad jälle lendu.');
o('kirstuvalvaja', 'Kirstuvalvaja', T2,
  'Surnut ei jäetud ööseks üksi. Tema juures söödi, lauldi ja aeti juttu, et kuri ei pääseks ligi ja et surnul ei oleks igav.',
  'Valvatakse öösel ja maetakse päeval. Siin jäi öö vahele. Valvajad ei tea, kas nende töö on läbi või ei ole see veel alanud, ja küsida on neil piinlik.',
  'Kirstukaas on tema kilp ja pöörab aeglaselt: käi külje pealt. Kui ta kaane maha lööb, jääb see korraks kinni, siis löö. Tema kirstule ära lähedale astu, sellest vihastavad kõik valvajad korraga.');
o('kasukakoi', 'Kasukakoi', T,
  'Koi ei puutu riiet, mida kantakse. Sellepärast tuulutati kasukaid ja vanu mehi vähemalt kord aastas.',
  'Maa all on öö ja soe vill, rohkemat koi elult ei oota. Kasukad said otsa teisel aastal. Nüüd istub ta magajate kõrval ja ootab, kuni keegi seal midagi sooja unes näeb.',
  'Ta lendab sinna, kus on kõige heledam. Süüta koopalatern ja astu ise kõrvale: siis tiirleb ta seal ega vaata sinu poole. Tiivatolmu sees ära seisa, see teeb uniseks.');
o('uneskondija', 'Uneskõndija', T2,
  'Unes kõndijat ei tohtinud nimepidi hüüda. Hing oli parajasti mujal ja oleks ehmatusega võinud vale tee koju valida.',
  'Nad jäid Öökoopas magama, aga töö jäi pooleli. Üks otsib vikatit. Teine lüpsab. Kolmas käib uksest sisse, ukseks on üks kindel kivi.',
  'Ta ei näe, ta kuuleb. Ära löö ega jookse. Jää tema kõrvale vaikselt seisma ja kolme sekundi pärast heidab ta ise pikali. Saak tuleb sama.');
o('kandja', 'Kirstukandja', B,
  'Sadamas öeldakse, et kes kirstukandjale vastu tuleb, see peab teisest otsast kinni võtma. Sellepärast ei lähe talle keegi vastu.',
  'Aadam on seitsekümmend üks ja murdis eluaeg paasi. Ta teab täpselt, kui palju üks selg kannab. Kirst on sellest natuke raskem. Sellepärast on samme kolm, mitte neli.',
  'Kirst katab selja, seega löö eest, kui ta pärast kolmandat sammu puhkab. Jõua tema ja valguse vahele: sinu varjus paneb ta kirstu maha. Seisa siis kaks sekundit paigal. Teisest otsast võtab kinni see, kes teab, mida Villu palus.');

/* 8. peatükk */
o('kullatu', 'Kullatu', T,
  'Rikka mehe surnukeha pandi vanasti kullaga üle, et ta ei muutuks. Omaksed käisid vaatamas ja ütlesid, et on küll tema nägu. Nad ei jäänud kauaks.',
  'Kuld ei tulnud pintsliga. Kes liiga kaua valguse poole kõndis, selle peale see lihtsalt jäi. All on villane kuub, taskus leib, ja jalg on ikka astumas.',
  'Valguse käes käib löök kullast üle nagu kellast. Seisa valguse pool: sinu varjus kuld praguneb ja siis löö. Iga kolmas löök kukub ettepoole, astu kõrvale.');
o('laternakratt', 'Laternakratt', T2,
  'Kratt tegi kõike, mida kästi, ja küsis siis kohe uut tööd. Tark peremees mõtles uue töö enne välja, kui vana andis.',
  'Tema tööks anti teed valgustada. Kelle teed, seda ei öeldud. Nüüd valgustab ta igaühe teed, ka siis, kui see viib temast eemale.',
  'Tema vihu sees sul varju ei ole ja kes seal langeb, see tõuseb uuesti. Astu vihust välja või võta ta kõige esimesena ette. Ligi ta ei lase, aga nurga taha ta ei näe.');
o('koit', 'Koit', B,
  'Lastele räägiti, et kaks armastajat hoiavad taevatuld. Üks süütab selle hommikul, teine kustutab õhtul. Kokku saavad nad korraks suvel, kui ööd on kõige lühemad.',
  'Ta pani ukse lahti, et valgus kaugemale paistaks. Siis käis ta küla läbi, koputas igale uksele ja küsis, ega see sega. Ta uskus vastust.',
  'Kolmas koputus lööb, seega astu ukse kujulisest valgusest välja. Kui latern ripub varnas, seisa varna ja tema vahele. Kui ta silmad vajuvad kinni, seisa tema ja ukse vahel ja ära liigu. Joosta ei ole vaja. Tema on juba kõik joostud.');

/* ================= Paigad ================= */
Object.assign(PG, {
  ylesoit: { nimi: 'Öö ja päeva vahel', tekst: 'Kalad ujuvad sellest joonest läbi ega pane midagi tähele. Inimesed sõidavad korra tagasi ja vaatavad uuesti.' },
  sadam: { nimi: 'Õhtu sadam', tekst: 'Paekallas seisab küla ja hommiku vahel. Vanasti paistis päike siia alles õhtul, sellest ka nimi. Nüüd ei paista ta siia üldse ja see on küla kõige suurem õnn.' },
  kadakavali: { nimi: 'Kadakaväli', tekst: 'Vanasti öeldi, et siin ei tasu lambaid lugeda, sest pooled on kadakad. Nüüd ei tasu lugeda ka kadakaid.' },
  uustalu: { nimi: 'Uustalu', tekst: 'Talu on sada viiskümmend aastat vana. Nimi jäi, sest pärast seda ei ehitanud saarel keegi uuemat.' },
  tuletorn: { nimi: 'Tuletorn', tekst: 'Torn ehitati siis, kui kolm laeva olid sõitnud sama kivi otsa. Kivi jäeti alles, et vaht ei hakkaks oma töös kahtlema.' },
  ollekelder: { nimi: 'Õllekelder', tekst: 'Neliteist meest saadeti alla üht vaati tooma. Isamees läks kaasa, et nad seal kauaks ei jääks.' },
  linnupank: { nimi: 'Linnupank', tekst: 'Pangal on kaja, aga see vastab ainult lindudele. Inimesele jääb ta vastuse võlgu. Kalurid hõikavad ikka, viisakusest.' },
  ookoobas: { nimi: 'Öökoobas', tekst: 'Vanasti hoiti siin talvel kaalikaid. Need tõsteti välja, et inimestele ruumi teha. Kaalikad seisavad nüüd päeva käes ega kurda.' },
  valvemagi: { nimi: 'Valvemägi', tekst: 'Surnud toodi siia, sest siit on kõige paremini näha, kuhu päike läheb. Nüüd on siit kõige paremini näha, et ta ei lähe.' },
  lubadus: { nimi: 'Laev Lubadus', tekst: 'Kapten lubas naisele, et see on viimane sõit. Naine palus lubaduse kirja panna. Kapten kirjutas selle ahtrisse, suurte tähtedega.' },
  seisjad: { nimi: 'Seisjate tee', tekst: 'Seda teed ei ehitanud keegi. Siit mindi lihtsalt nii palju kordi valguse poole, et rohi õppis ära. Tagasi viivaid jälgi hakkas tekkima alles nüüd.' },
  laternakoda: { nimi: 'Laternakoda', tekst: 'Siia koguti kokku sõrmused, lusikad ja kellad. Omanikele anti kviitung. Kviitungil oli kirjas, et kõik saavad selle asemel päeva.' },
  lavi: { nimi: 'Lävi', tekst: 'Saar lõpeb talumajaga. Kalurid teadsid seda maja kogu aeg. Hommikul oli seal aknas esimene tuli ja selle järgi tõsteti ankur.' }
});

/* ================= Sündmused ================= */
Object.assign(SU, {
  uustalu_pulm: { nimi: 'Uustalu pulm', aeg: '12. mai 1708', alates: 5, kui: { on: ['charlotte_tuttav'] }, tekst: 'Kutsuti terve saar, seitse tüdrukut üle mere ja pillimees, kellele maksti ette. Lusikaid laenati kolmest talust. Külalised lubasid koju minna enne õhtust lüpsi.' },
  idas_valgeks: { nimi: 'Idas läheb valgeks', aeg: '12. mai 1708, kell kuus õhtul', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'Esimesel nädalal öeldi, et see on ilus. Teisel nädalal pandi akendele linad ette. Kolmandal nädalal pani keegi lina ette ka lambale.' },
  pulmapaat: { nimi: 'Pulmapaat jõuab kohale', aeg: 'November 1711', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'Paat saadeti Kadaka tütarde järele üle mere, sõita on üks päev. Jõudis see kohale kolme ja poole aasta pärast. Õlu oli alles ja vahutas.' },
  koiemees_magab: { nimi: 'Köiemees jääb magama', aeg: 'November 1711', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'Ta oli esimene pärast 1708. aasta maikuud. Kogu sadam käis vaatamas. Kõik mäletasid, kuidas magatakse, aga keegi ei olnud enne tähele pannud, kui ilus see väljast on.' },
  pill_vait: { nimi: 'Pill jääb vait', aeg: 'November 1711', alates: 6, tekst: 'Pooled külalised läksid koju, kingad käes. Teised jäid platsile, sest nende kodutee läheb valgusele vastu. Õhtut oodati igal lävel. Õhtut ei tulnud.' },
  /* 7. peatükk */
  kohus: { nimi: 'Kohus kõrtsis', aeg: '12. mai 1708, pärast lõunat', alates: 6, kui: { on: ['villu_sonad'] }, tekst: 'Kohtulauda istus kõige vanem mees, kellel olid prillid kaasas. Ott vastas enne, kui küsimus lõpuni jõudis. Köiemees ootas ukse taga, et temalt ka küsitaks. Siis tuli laev ja ta pidi kaile minema.' },
  koputus: { nimi: 'Kolm koputust', aeg: '12. mai 1708, õhtul', alates: 7, tekst: 'Koputati igas majas samal ajal. Koerad ei haukunud. Pärast rääkis igaüks kojas ringi vaadates, et tema uks olevat vist tuule käes kolksunud. Tuult ei olnud.' },
  koobas: { nimi: 'Lapsed viiakse maa alla', aeg: 'Mai 1708', alates: 6, kui: { on: ['villu_sonad'] }, tekst: 'Kui ööd ka kolmandal korral ei tulnud, viidi lapsed koopasse. Vanemad lubasid jääda ainult seniks, kuni laps magab. Lapsed jäid kohe magama. Vanemad natukese aja pärast ka.' },
  matus: { nimi: 'Villu maetakse', aeg: 'November 1711', alates: 7, tekst: 'Saare esimene matus pärast 1708. aasta maikuud. Kella ei löödud, sest kirikukell on laeva pardal ja laev ootab tuult. Lauldi üks salm. Rohkem ei mahtunud ühe varju sisse.' },
  /* 8. peatükk */
  seisjad: { nimi: 'Seitse läheb ust kinni panema', aeg: 'Mai kuni juuni 1708', alates: 7, tekst: 'Nad läksid ühekaupa, igaüks eelmist otsima. Iga kord öeldi kodus, et see võtab ainult natuke aega. Kaheksandat enam ei saadetud. Ta läks ise.' },
  latern: { nimi: 'Latern saadetakse üle mere', aeg: 'Mai 1708', alates: 7, kui: { on: ['peatykk7_labi'] }, tekst: 'Laternakojas valati terve nädal, kuigi nädalaid enam ei olnud. Valmis sai see hommikul. Kõik hommikud olid siis juba ühesugused.' },
  tuhk_maetakse: { nimi: 'Tuli maetakse tuha alla', aeg: 'November 1711', alates: 8, kui: { ei: ['lopp2_jata'] }, tekst: 'Mida esimese õhtuga peale hakata, seda enam ei mäletatud. Söödi kaks korda õhtust, kustutati tuli ja süüdati uuesti, et veel kord kustutada. Siis jäädi magama.' }
});

/* ================= Inimesed. Charlotte ja Rein on raamatus juba olemas, siin tuleb nende loole jätk ================= */
const isik = (id, nimi, lood) => { const q = IN[id]; if (q) q.lood = q.lood.concat(lood); else IN[id] = { nimi, lood }; };
isik('charlotte', 'Proua Charlotte', [
  { alates: 5, kui: { on: ['charlotte_tuttav'] }, tekst: 'Ta küsis kaluritelt, kas on olemas saart, kus midagi ei unune. Kalurid vaatasid teineteisele otsa. „On,“ ütles üks viimaks, „aga seda me naljalt ei soovita.“' },
  { alates: 5, kui: { on: ['seespool_labi'] }, tekst: 'Reinholdi lusikas on nüüd kõrtsi sahtlis. Vahel satub see mõne kaluri kätte. Keegi ei loe, mis seal peal on.' }]);
isik('rein', 'Hiiu Rein', [
  { alates: 5, kui: { on: ['rein_saarel'] }, tekst: 'Ta ütleb, et sõitis üle mere kauba pärast. Kaasa võttis ta kolm kotti soola ja ühe tooli. Soola ei ole ta müünud. Toolil istub ta ise ja räägib möödujatega.' },
  { alates: 6, tekst: 'Tema vari jäi Päevasaare kaile seisma ega astu eest ka siis, kui palutakse. Rein käib sellest ringiga mööda ja ütleb iga kord „vabandust“.' }]);
isik('ott', 'Sepp Ott', [
  { alates: 5, kui: { on: ['ott_tuttav'] }, tekst: 'Laasi noorem vend. Kohut tema üle peeti kõrtsis ja pinki jäi puudu. Ott tõi pingi ise.' },
  { alates: 7, tekst: 'Kolm ja pool aastat ei võtnud ta vastu ühtegi tööd, mille valmimiseks kulub üle päeva. Nüüd tahab ta õppida kella tegema. Selleks kulub aasta. Ta küsis kaks korda üle, kas tohib.' }]);
isik('hilja', 'Lepa Hilja', [
  { alates: 5, kui: { on: ['charlotte_tuttav'] }, tekst: 'Üheksateist aastat vana. Lapsena rääkis ta nii kiiresti, et ema laskis tal kõike kaks korda öelda. Teisel korral tuli välja hoopis teine jutt.' },
  { alates: 6, kui: { on: ['hilja_teab'] }, tekst: 'Seda sõna oli ta kolm ja pool aastat harjutanud, kirstu põhja, vööde alla. Rehe uksel tuli see välja vaiksemalt kui kirstus.' },
  { alates: 6, kui: { on: ['hilja_ootab'], ei: ['hilja_teab'] }, tekst: 'Kui keegi küsib, kas pulm on läbi, hakkab ta vöid lugema. Kolmekümneni jõuab ta alati. Siis alustab uuesti.' }]);
isik('kreet', 'Harutaja Kreet', [
  { alates: 5, kui: { on: ['kreet_tuttav'] }, tekst: 'Lesk. Parema käega harutab, sööb, koputab ja keerab võtit. Kui on vaja kahte kätt, siis teeb ta seda hammastega või jätab tegemata.' },
  { alates: 7, tekst: 'Vasak käsi on lahti ja õpib kõike uuesti. Ust avab see juba, lusikat veel pillab. Nööbi kinnipanemiseks kulus terve päev, aga päevad on siin pikad.' }]);
isik('ingel', 'Ravitseja Ingel', [
  { alates: 5, kui: { on: ['ingel_tuttav'] }, tekst: 'Kriidijoon põrandal ei kulu. Ingel tõmbab selle ikka jälle ja jälle üle, alati samast otsast, ja vaatab siis, kas ema hingab.' },
  { alates: 7, tekst: 'Peielauas sõi ta esimest korda kolme aasta jooksul istudes. Kaks korda käis ta vahepeal kodus kuulamas, kas ema hingab. Supp oli ikka soe.' }]);
isik('truuta', 'Vana Truuta', [
  { alates: 5, kui: { on: ['truuta_tuttav'] }, tekst: 'Sama unejuttu rääkis ta tütrele, siis tütrepojale ja nüüd laele. Lõppu teab ta peast. Küsimus on ainult selles, et keegi peab enne magama jääma.' }]);
isik('uku', 'Uku', [
  { alates: 5, kui: { on: ['uku_tuttav'] }, tekst: 'Kuueaastane, neljandat aastat järjest. Räägib tõtt ja teda parandatakse. Raskemate asjade puhul parandatakse teda kahekesi.' },
  { alates: 6, tekst: 'Kõige rohkem on teda parandatud ühe sõna pärast. See sõna on „uks“. Keegi ei ole käinud temalt vabandust palumas. Ta ei oska seda oodata ka.' },
  { alates: 7, tekst: 'Koputajale vastas ta läbi lukuaugu. Ukse taga oli nii valge, et ta nägi ainult põlvi. Need olid väsinud põlved, ütleb Uku, nagu isal pärast heinaaega.' }]);
isik('koiemees', 'Köiemees', [
  { alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'Kolme aasta eest päästis ta lahti viimase laeva ja jäi ootama, et järgmise köis vastu võtta. Kai otsast on kõike näha. Kohtus temalt midagi ei küsitud.' },
  { alates: 6, kui: { on: ['villu_sonad'] }, tekst: 'Öökoopasse kõndis ta ise, silmad kinni, köis järel lohisemas. Inimesed astusid teelt kõrvale ja tõstsid köit üle kivide. Koopa suul võttis ta kingad jalast. Ka seda tegi ta unes.' }]);
isik('koolmeister', 'Koolmeister', [
  { alates: 5, kui: { on: ['tund_labi'] }, tekst: 'Kui viimane laps oli läinud, istus ta ise viieteistkümnendale kivile ja vaatas tahvlit. Siis tõstis ta käe. Luba ei andnud keegi.' }]);
isik('tanel', 'Uustalu Tanel', [
  { alates: 5, kui: { on: ['rehi_lahti'] }, tekst: 'Tantsima õppis ta aidas, luuaga. Sellepärast oskabki ta nii hästi tühja kohta hoida.' }]);
isik('taavet', 'Pillimees Taavet', [
  { alates: 6, kui: { on: ['myndi_merre'] }, tekst: 'Ta läks rehest välja, pill kaenlas, ja küsis esimeselt vastutulijalt, mis see kohin on. „Meri,“ öeldi talle. See oli kogu aeg pilli all olnud.' },
  { alates: 6, kui: { on: ['myndi_endale'] }, tekst: 'Ta istub rehe lävel ega tea, kuhu käed panna. Kusagil kaugel mängib keegi sama lugu. Vahel parandab Taavet sõrmedega õhus mõne vea.' }]);
isik('aadam', 'Vana Aadam', [
  { alates: 6, kui: { on: ['villu_sonad'] }, tekst: 'Panga peremees. Kui küsiti, kuidas pojal läheb, vastas ta alati: „Naerab.“ Rohkem ta ei öelnud. Kõik said aru, et see on kiitus.' },
  { alates: 7, tekst: 'Selg on vaba, aga käib ta ikka kummargil ja puhkab iga kolme sammu järel. Neljanda trepiastme jaoks on kivi välja valitud. Ta käib seda katsumas ja ütleb: kevadel.' }]);
isik('ebba', 'Kingavaht Ebba', [
  { alates: 6, kui: { on: ['uni_labi'] }, tekst: 'Kingade järgi tundis ta tervet saart. Kes jättis paelad kinni, lubas ruttu tagasi tulla. Kes pühkis kingad enne puhtaks, see teadis. Nüüd valvab kingi see, kes parajasti mööda läheb. Kõik on alles.' }]);
isik('jupp', 'Jupp', [
  { alates: 6, kui: { on: ['kott_labi'] }, tekst: 'Istumist harjutas ta kolm korda. Esimesel korral kukkus pada ümber, teisel korral ratas veeres ära. Kolmandal korral jäi ta istuma ja küsis Ingelilt, kas nüüd on puhkus või on see ka töö.' }]);
/* 8. peatükk */
isik('jaagup', 'Jaagup', [
  { alates: 7, kui: { on: ['seisja7_koju'] }, tekst: 'Pajupilli lõikas ta valmis juba teel. Kodus märkas ta, et poiss on endiselt sama pikk. Seda rõõmu ei osanud ta kellelegi seletada.' }]);
isik('truuta', 'Vana Truuta', [
  { alates: 7, kui: { on: ['joon_labi'] }, tekst: 'Laterna andis ta ära samal päeval, kui kriidijoon kadus. Voodi all on nüüd tühi koht. Ta ütleb, et sealt tõmbab mõnusalt jahedat.' }]);
isik('rein', 'Hiiu Rein', [
  { alates: 7, kui: { on: ['varjukaup_labi'] }, tekst: 'Neid on nüüd kaks osanikku. Raamatut peab vari, sest tema ei räägi summasid valjusti. Rein kontrollib arved üle ja leiab iga kord, et need on õiged.' }]);

/* ================= Laadimisvihjed: näha ainult siis, kui sõit läheb teisele saarele ================= */
(L.laadimisvihjed2 = L.laadimisvihjed2 || []).push(
  'Valgus tuleb siin alati ülalt paremalt. Seisa langenust valguse pool, siis langeb su vari tema peale.',
  'Kes langeb valguse käes, tõuseb kolme sekundi pärast uuesti. Kata ta oma varjuga. Teist korda ei tõuse keegi.',
  'Sinine vari on siin ainult tulijal. Pruunid varjud on teiste omad ja need ei liigu.',
  'Kuni kolm unetut: seisa paigal ja nad jäävad su varjus ise magama. Neljas haarab kinni.',
  'Paekalda, torni ja rehe varjus sul oma varju ei ole. Meelita vastane valge kätte.',
  'Kes jääb su varjus magama, see annab sulle natuke elu ja väge.',
  'Kuldne võru ei lase magama jääda. Võru paneb kägu, nii et kõigepealt kägu.',
  'Pulmalised tulevad ringis. Kui ühe välja lööd, istuvad teised hetkeks maha.',
  'Tuhahoidja kirves jääb pärast lööki maasse kinni. Siis on sinu kord.',
  'Vari, mis maas libiseb, ei karda relva. Ta kardab sinu varju.',
  'Maa all on öö. Kes langeb seal, see jääb lamama ka ilma sinu varjuta.',
  'Sõbra vari loeb sama palju kui sinu oma.',
  'Pillimees ei lõpeta enne, kui pruut lõpetab. Räägi Hiljaga, enne kui rehte lähed.',
  'Kullatud ese on kohe valmis ja selliseks jääb. Raud kasvab koos sinuga.',
  'Teekivid tunnevad üksteist ka üle mere.',
  'Koju toob siin Kreeda lõng. Tõmbab tema, mitte sina.',
  'Üle läve ei teretata ega anta kätt. Kõigepealt astutakse sisse.',
  'Pulmas ei istuta selle koha peale, kus on müts.',
  'Kui kägu kukub, siis ära loe. Kui juba lugesid, ära ütle, kui kaugele jõudsid.',
  'Raud mäletab, mis on möödas. Kuld ei lase millelgi mööda minna.',
  /* 7. peatükk */
  'Linnuparv laskub selle peale, kes seisab. Liigu ja löö laialt.',
  'Kirstuvalvaja kaas on kilp. Käi külje pealt ja meelita ta oma kirstust eemale.',
  'Kasukakoi lendab sinna, kus on kõige heledam. Süüta latern ja astu ise kõrvale.',
  'Uneskõndija ei näe, ta kuuleb. Jää tema kõrvale vaikselt seisma.',
  'Kirstukandjat ei tasu lüüa selja tagant. Seal on kirst.',
  'Ott tuleb Valvemäele ainult siis, kui Kreet ta saadab. Räägi Kreedale kõik, mida köiemees unes ütles.',
  'Kirstu juures ei naerda ega kakelda. Esimesest on kergem kinni pidada.',
  'Kingad jäetakse ninaga väljapoole. Nii on näha, kes kavatses tagasi tulla.',
  /* 8. peatükk */
  'Kullatut löö ainult siis, kui su vari on tema peal. Muidu kõliseb.',
  'Laternakrati vihu sees sul varju ei ole. Astu välja või murra latern.',
  'Laternakratt ei lase ligi. Löö kaugelt või aja ta nurka.',
  'Vastu valgust ei jookse keegi kaugele. Käi rahulikult ja hoia vari enda ees.',
  'Kolmas koputus lööb. Kahe esimese ajal jõuab kõrvale astuda.',
  'Kui latern riputatakse varna, vaheta poolt. Vari langeb siis mujale.',
  'Kelle silmad vajuvad kinni, selle kõrval ei joosta.',
  'Tuhk ei kustuta tuld. Tuhk hoiab seda hommikuni.');
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

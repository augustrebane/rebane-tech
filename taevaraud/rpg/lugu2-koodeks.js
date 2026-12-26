'use strict';
/* Taevaraud, teise saare koodeks: olendid, paigad, sündmused, inimesed ja laadimisvihjed.
   Paariline on lugu-koodeks.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Olendil on kolm jagu: rahvajutt, mis temast sai, nõks võitluseks. Iga kirje ütleb midagi, mida mujal (dialoogis, kohas, esemel) ei öelda.
   alates: 5 = pärast esimese saare lõppu, 6 = pärast 6. peatükki; kui = lisatingimus: inimese kirje avaneb, kui temaga on räägitud. */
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

/* ================= Paigad ================= */
Object.assign(PG, {
  ylesoit: { nimi: 'Öö ja päeva vahel', tekst: 'Kalad ujuvad sellest joonest läbi ega pane midagi tähele. Inimesed sõidavad korra tagasi ja vaatavad uuesti.' },
  sadam: { nimi: 'Õhtu sadam', tekst: 'Paekallas seisab küla ja hommiku vahel. Vanasti paistis päike siia alles õhtul, sellest ka nimi. Nüüd ei paista ta siia üldse ja see on küla kõige suurem õnn.' },
  kadakavali: { nimi: 'Kadakaväli', tekst: 'Vanasti öeldi, et siin ei tasu lambaid lugeda, sest pooled on kadakad. Nüüd ei tasu lugeda ka kadakaid.' },
  uustalu: { nimi: 'Uustalu', tekst: 'Talu on sada viiskümmend aastat vana. Nimi jäi, sest pärast seda ei ehitanud saarel keegi uuemat.' },
  tuletorn: { nimi: 'Tuletorn', tekst: 'Torn ehitati siis, kui kolm laeva olid sõitnud sama kivi otsa. Kivi jäeti alles, et vaht ei hakkaks oma töös kahtlema.' },
  ollekelder: { nimi: 'Õllekelder', tekst: 'Neliteist meest saadeti alla üht vaati tooma. Isamees läks kaasa, et nad seal kauaks ei jääks.' }
});

/* ================= Sündmused ================= */
Object.assign(SU, {
  uustalu_pulm: { nimi: 'Uustalu pulm', aeg: '12. mai 1708', alates: 5, kui: { on: ['charlotte_tuttav'] }, tekst: 'Kutsuti terve saar, seitse tüdrukut üle mere ja pillimees, kellele maksti ette. Lusikaid laenati kolmest talust. Külalised lubasid koju minna enne õhtust lüpsi.' },
  idas_valgeks: { nimi: 'Idas läheb valgeks', aeg: '12. mai 1708, kell kuus õhtul', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'Esimesel nädalal öeldi, et see on ilus. Teisel nädalal pandi akendele linad ette. Kolmandal nädalal pani keegi lina ette ka lambale.' },
  pulmapaat: { nimi: 'Pulmapaat jõuab kohale', aeg: 'November 1711', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'Paat saadeti Kadaka tütarde järele üle mere, sõita on üks päev. Jõudis see kohale kolme ja poole aasta pärast. Õlu oli alles ja vahutas.' },
  koiemees_magab: { nimi: 'Köiemees jääb magama', aeg: 'November 1711', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'Ta oli esimene pärast 1708. aasta maikuud. Kogu sadam käis vaatamas. Kõik mäletasid, kuidas magatakse, aga keegi ei olnud enne tähele pannud, kui ilus see väljast on.' },
  pill_vait: { nimi: 'Pill jääb vait', aeg: 'November 1711', alates: 6, tekst: 'Pooled külalised läksid koju, kingad käes. Teised jäid platsile, sest nende kodutee läheb valgusele vastu. Õhtut oodati igal lävel. Õhtut ei tulnud.' }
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
  { alates: 5, kui: { on: ['ott_tuttav'] }, tekst: 'Laasi noorem vend. Kohut tema üle peeti kõrtsis ja pinki jäi puudu. Ott tõi pingi ise.' }]);
isik('hilja', 'Lepa Hilja', [
  { alates: 5, kui: { on: ['charlotte_tuttav'] }, tekst: 'Üheksateist aastat vana. Lapsena rääkis ta nii kiiresti, et ema laskis tal kõike kaks korda öelda. Teisel korral tuli välja hoopis teine jutt.' },
  { alates: 6, kui: { on: ['hilja_teab'] }, tekst: 'Seda sõna oli ta kolm ja pool aastat harjutanud, kirstu põhja, vööde alla. Rehe uksel tuli see välja vaiksemalt kui kirstus.' },
  { alates: 6, kui: { on: ['hilja_ootab'], ei: ['hilja_teab'] }, tekst: 'Kui keegi küsib, kas pulm on läbi, hakkab ta vöid lugema. Kolmekümneni jõuab ta alati. Siis alustab uuesti.' }]);
isik('kreet', 'Harutaja Kreet', [
  { alates: 5, kui: { on: ['kreet_tuttav'] }, tekst: 'Lesk. Parema käega harutab, sööb, koputab ja keerab võtit. Kui on vaja kahte kätt, siis teeb ta seda hammastega või jätab tegemata.' }]);
isik('ingel', 'Ravitseja Ingel', [
  { alates: 5, kui: { on: ['ingel_tuttav'] }, tekst: 'Kriidijoon põrandal ei kulu. Ingel tõmbab selle ikka jälle ja jälle üle, alati samast otsast, ja vaatab siis, kas ema hingab.' }]);
isik('truuta', 'Vana Truuta', [
  { alates: 5, kui: { on: ['truuta_tuttav'] }, tekst: 'Sama unejuttu rääkis ta tütrele, siis tütrepojale ja nüüd laele. Lõppu teab ta peast. Küsimus on ainult selles, et keegi peab enne magama jääma.' }]);
isik('uku', 'Uku', [
  { alates: 5, kui: { on: ['uku_tuttav'] }, tekst: 'Kuueaastane, neljandat aastat järjest. Räägib tõtt ja teda parandatakse. Raskemate asjade puhul parandatakse teda kahekesi.' },
  { alates: 6, tekst: 'Kõige rohkem on teda parandatud ühe sõna pärast. See sõna on „uks“. Keegi ei ole käinud temalt vabandust palumas. Ta ei oska seda oodata ka.' }]);
isik('koiemees', 'Köiemees', [
  { alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'Kolme aasta eest päästis ta lahti viimase laeva ja jäi ootama, et järgmise köis vastu võtta. Kai otsast on kõike näha. Kohtus temalt midagi ei küsitud.' }]);
isik('koolmeister', 'Koolmeister', [
  { alates: 5, kui: { on: ['tund_labi'] }, tekst: 'Kui viimane laps oli läinud, istus ta ise viieteistkümnendale kivile ja vaatas tahvlit. Siis tõstis ta käe. Luba ei andnud keegi.' }]);
isik('tanel', 'Uustalu Tanel', [
  { alates: 5, kui: { on: ['rehi_lahti'] }, tekst: 'Tantsima õppis ta aidas, luuaga. Sellepärast oskabki ta nii hästi tühja kohta hoida.' }]);
isik('taavet', 'Pillimees Taavet', [
  { alates: 6, kui: { on: ['myndi_merre'] }, tekst: 'Ta läks rehest välja, pill kaenlas, ja küsis esimeselt vastutulijalt, mis see kohin on. „Meri,“ öeldi talle. See oli kogu aeg pilli all olnud.' },
  { alates: 6, kui: { on: ['myndi_endale'] }, tekst: 'Ta istub rehe lävel ega tea, kuhu käed panna. Kusagil kaugel mängib keegi sama lugu. Vahel parandab Taavet sõrmedega õhus mõne vea.' }]);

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
  'Raud mäletab, mis on möödas. Kuld ei lase millelgi mööda minna.');
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

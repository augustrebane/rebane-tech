/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/versioon.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: mängu versioon. Näha avalehel, seadetes, abiekraanil ja mängus kaardi nurgas (siis on ka pildilt näha, mis versiooniga keegi mängib). Tõsta numbrit iga avaldamise eel; f6-versioon.js annab vea, kui kood on muutunud, aga number mitte.
   1.0 esimene avaldamine · 1.1 salvestus kontole · 1.2 sujuv vesi, uus kaart, selgem sepikoda, rida „Seljas", välimus esemete järgi · 1.3 Windowsi brauseri parandus ja abiekraan
   1.4 heli kohe mängu avamisel, koju teleportimine, versiooninumber · 1.5 inglise keel: lüliti menüüs, avalehel ja seadetes (failid kaustas en/)
   1.6 saare kaart kogu aknas ja uue pildiga, kangelane kotis terav ja lohistades pööratav, loomulikum vihm
   1.7 päris salvestustest pillid, löögid ja taustahelid (rpg/heli/), muusika uues seades
   1.8 paiga nimel klõpsates läheb kangelane ise teise paika ja maailm vahetub kogu tee laiuses, vestluse aken uus, vihmas on lombid ja peegeldused
   1.9 keele valik keset avalehte ja menüüs mängu kaardi all, versiooni number ka menüüs, hoiatus, kui kontole enam ei salvestu
   1.10 arvuti alumine riba on jälle terve (1.6–1.9 oli joon üle riba ning põike laengud ja uue asja märgid katki)
   1.11 ülesannete jälgimine (valitav ülesanne, nool ja tulukesed maas, kaugus ekraanil, tee kaartidel, klahv N), Mäletusraamat uue kujundusega: loend ja ülesande leht, sulejoonistused
   1.12 raamat ja kaart ütlevad õigesti ka siis, kui otsitavad vastased on siinsamas; jälgija tekst vahetub uude paika jõudes kohe
   1.13 kahekesi koos mängimine (proov): kutse kood, ühine maailm ja vastased, kummalgi oma saak; kes ühenduse kaotab, saab sama koodiga tagasi
   1.14 koos mängimine sobib ka oma kontodega lehele: kutse link, sisselogimine kutse aknast, telefonis linki jagada
   1.15 eseme vaatel on alati sulgemise rist ja kaardi kohal vaba riba (pikk ese täitis telefonis terve ekraani ja sealt ei pääsenud välja)
   1.16 eesti keele toimetus: üle 800 parandatud lause (vestlused, raamat, esemed, oskused, liides); arvu 1 järel on õige sõnavorm (+1 löök)
   1.17 selgemad nimed: Seitsme pitser ja Pitserivaht (enne Seitsme sulg, Suluvaht), oskus Hallahoog (enne Halla), pealik (enne eliit), mölder Madis; väikeses telefonis on oskuste nimed üleni näha
   1.18 uus ülesannete jälgija: iga ülesanne on tahvel raudse sihikuga (oma nool ja kaugus), tehtud samm saab linnukese, loendur on täppidena, laused on lühemad; telefonis saab tahvlit libistada ja sihikust kokku panna; sama raam on teadetel ja kaardi loendil
   1.19 jälgija seisab paigal ja muutub sujuvalt (telefonis ei kao ta enam võitluse ajaks), maas on noole ja täppide asemel õrnalt helendav joon, keelevalik on ainult kaks lipuga nuppu;
        koju teleportimise nupp on tegevusnuppude juures (arvutis alumisel ribal põike kõrval, telefonis jookide reas) ja külla jõutakse poe ja sepikoja vahele, kus on ka teine aidakast
   1.20 koos saab mängida kuni neljakesi: igal sõbral on ekraanil oma värv, pilt ja elurõngas, vastased on mitmele tugevamad ja sinu enda lugu läheb edasi, kui teete koos sammu, mis on ka sinul käsil; surmaekraani nupp on kohe näha ja sealt pääseb alati edasi;
        kaetud aken või teine kaart ei katkesta enam ühendust ega ärata magavaid koletisi
   1.21 kõik aknad on uues ühes kujunduses: sama raam, sakid ja sulgemise rist alati samas kohas, igas aknas üks peamine nupp ja suurem kiri; uued on kott, kangelase leht, eseme kaart, pood, aidakast, sepikoda, oskused,
        kaart, raamat, menüü, seaded, avaleht, koos mängimise aken, surmaekraan, küsimused ja teated; kõik mahub ära ka väikeses külili telefonis (568 × 320) ja suurema tekstiga
   1.22 sepikojas saab sulatada mitu eset korraga (rühmad, „Sulata kõik") ja poes müüa mitu korraga („Müü kõik"); mida võib veel vaja minna, küsitakse eraldi ja jääb vaikimisi alles; sepikoda ütleb enne maksmist, mida saad,
        ja kannatamatu teine koputus ei maksa enam midagi; koju teleportimise valgus jookseb mööda maapinda, mitte sellest läbi
   1.23 efektid on sujuvamad ja ilusamad: teed näitab ühtlase joone asemel tuuleiil, mis jookseb mööda maad sihi poole; ohu hoiatused, löögilained, leegid, hinged, löögikaared, kiired ja leidude kuma valgustavad maad ennast;
        Ussikuninga krooni rästikud on uued: suuremad, kuldse sakilise mustriga, looklevad sujuvalt, tõusevad kuldsest udust ja vajuvad sinna tagasi; lendavate noolte sabad on ka kiire ekraaniga õige pikkusega
   1.24 vaenlased liiguvad ja mõtlevad paremini: igaüks läheb hoogu ja pidurdab oma kaalu järgi, pöörab end sujuvalt ega libise küljega; kari piirab su sisse ja lööb kordamööda, laskjad otsivad vaba joone;
        kes su silmist kaotas, tuleb sinna, kus sind viimati nähti, ja läheb siis jala koju; raskus on sätitud samaks mis enne; Ussikuninga krooni rästikud pöörduvad pidevalt; telefonis ei kata bossi lause enam teateid
   1.25 pikk löögihoiatus on ka kitsas käigus täie heledusega (1.23 ja 1.24 jätsid ta avastamata pimeduse kõrval peaaegu nähtamatuks) ega paista enam seina taga tühjuses
   1.26 kohalik kaart: mäng maalib iga paiga ise pildiks (majad, puud, teed, vesi, toad), peal on avastatud osa hõõguv serv, väljapääsud, külarahvas, kirstud ja leitud kohad oma looga; sama pilt on ka nurgakaardil;
        jälgija ütleb, kui teekivi, koju minek või nael viib sihini kiiremini kui jalad, ja teekivi juures on õige paik kaardil juba valitud;
        vaenlane on alati näha, kui temani on vaba vaatejoon (seina ääres ja nurgal jäi ta mõnikord valgel põrandal nähtamatuks või vilkus), ja tema elu riba ega nimi ei paista enam läbi seina;
        plahvatused, löögilained, puhangud, kiired ja maas põlevad alad lõpevad seina ees, ka kahju; viimase bossi tume hoiatus on selgelt näha ja tema pöörlev kiir on pildil täpselt seal, kus ta lööb; välgatus on valgus, mitte hall loor
   1.27 koos mängides ei hakki mäng aeglases seadmes, kui kott või mõni muu aken on lahti: paiga kaarti maalitakse siis ainult kaardi aknas
   1.28 telefonis ei kata ükski kiri enam kangelast: teated, kohtade lood, paiga nimi ja bossi sõnad on tema jalgade all või vabas nurgas, vastus sinu enda vajutusele tuleb kohe; ülesande tahvel ei lõika enam viimast rida pooleks;
        oskusi saab lohistada nupule ja nupult nupule, parema hiirenupu oskus on eraldi valitav (klõps ribal või paremklõps oskusel), telefonis on nuppude paigutamiseks sama kaar mis mängus ja ka suurele nupule saab panna oskuse
   1.29 teine saar: kui esimese saare lugu on läbi, tuleb Koidu küla paadisillale võõras paat ja viib Päevasaarele, kus päike ei ole kolm aastat loojunud. Uued on Õhtu sadam, Kadakaväli, Uustalu, Tuletorn ja Õllekelder,
        6. peatükk kolme kõrvallooga, viis vastast ja Pillimees; sinu enda pikk vari paneb langenud magama; kümme nimega eset, Uustalu pulmarong, kullatud esemed; saarel on oma kaart, muusika, pood ja sepikoda;
        link #paevasaar annab valmis kangelase, kellega saab saart kohe proovida; kes andis esimese saare lõpus oma nime ära, jääb nimeta ka pärast lehe avamist; eelmise paiga kohalugu ei tule enam järgmisse paika kaasa;
        poe kaup läheb keelt vahetades kaasa; vana leht samas seadmes ei viska saare esemeid ära
   1.30 esimestesse majadesse saab sisse minna: Elli maja (Koidu küla), Ingeli maja ja Proua kõrts (Õhtu sadam); lävele astudes kaob katus eest, toas on tuli, inimesed ja mööbel, laadimist ei ole;
        ühest paigast teise viib ainult vajutus (koha nimi, helendav lävi, klahv F või telefoni suur nupp), kõndides ei juhtu midagi; koha nimi hõljub kastita kuldse pealkirjana tee kohal;
        ülesõidu paat on päris pulmapaat: kere, parras, ahtriaer ja vaht vees; kangelase vari päikese käes on pehmem ja hajub kaugemal; Õhtu sadamas on kõik viis maja (üks jäi 1.29-s vaikselt ära)
   1.31 Päevasaare 7. peatükk „Peotäis mulda“: paigad Linnupank, Öökoobas, Valvemägi ja laev Lubadus, neli uut vastast ja boss Kirstukandja (tema paneb kirstu maha varjus), kaks kõrvallugu, uued nimega leiud, matus haua ääres ja peielaud kõrtsis;
        klõps vaiksel tegelasel (järjekord kail, õpilased) ei ava enam tühja jutuakent; madalad müürid on päeval heledad ka suures varjus; teises aknas lahti olev vana leht ei kaota 7. peatüki leide ega peremärki
   1.32 ülesõidul ja laeval Lubadus keeb vesi ainult vees: vaht ja ringid on osa veest, nii et paat ja parras katavad need ise, tekil ei ole enam rõngaid ega tolmu;
        uppunu on haarates täielikult näha (varem jäi ta löögi ajal peaaegu läbipaistvaks) ja tuleb madalast veest välja pritsmetega; laeva ninas ronib ta veest, mitte laudadest;
        koos mängides ei jää kord tõusnud ja siis langenud vastane sõbra ekraanil magajaks
   1.33 jälgija ei saada enam puudutamata teekivi juurde ega soovita kodust teekiviga edasi minna, kui kodu kivi on külm; abiekraan ütleb, kuidas Chrome ja Edge korraga taaskäivitada (chrome://restart, edge://restart)
   1.34 avaleht elab: pilved ja udu liiguvad, praos voolab kuumus, latern väreleb, kuub ja rohi käivad tuules, silmapiiri taha kukub vahel tähelend ja nimi hõõgub; nõrgal seadmel ja rahuliku liikumise seadega jääb pilt paigale; konto rida ei nihuta nuppe;
        kes mängib ilma kontota, näeb avalehel ja enne esimest kangelast, et seis on ainult selles brauseris, ei tule teise seadmesse kaasa ja võib kustuda
   1.35 8. peatükk „Peotäis tuhka": Seisjate tee, Laternakoda ja Lävi, kullatu ja laternakratt, boss Koit, uued leiud ning teise saare kolm lõppu
   1.36 uus merekaart: mõlemad saared on ühel raudplaadist kaardil, Loojasaar Saaremaa ja Muhu, Päevasaar Hiiumaa kujuga, idas on mandri rannik; sakk „Meri" näitab kogu merd ja saarte vahel on laevatee, telefonis mahub kogu meri korraga ekraanile;
        võidetud Kirstukandja ei seisa enam teel, kui 8. peatükis tuleb Valvemäelt esimest korda edasi minna (temaga saab uuesti võidelda pärast Seisjate teed); 8. peatükis on kullatute kambad väiksemad (2–4) ja löök nõrgem, valguses teeb neile viiendiku asemel kolmandiku kahjust, Koidu löök on viiendiku võrra nõrgem
   1.37 kelle relv on teisele saarele jõudes tasemest vähemalt 10 maha jäänud, saab proua Charlotte'ilt haruldase relva ja joogid täis (nõrga ambuga kütt suri Kadakaväljal ikka ja jälle)
   1.38 9. peatükk „Peotäis lund“ (Suur külm): esimesel saarel on talv, meri kannab. Uued paigad on Hülgerand lumes, Lumised talud, Kinnikülmunud soo ja Laev jääs; igaüks jätab lumme jäljed ja kannulkäija tuleb nende järgi (põige katkestab raja);
        uued on ka härmatanu, kes seisab lumekujuna, kaks nimega vastast, boss Ukse taha jäänu, kaks kõrvallugu, neli nimega eset, bossi oma muusika ja lume, jää ning tuisu helid; Päevasaare nimega esemed on kangelase seljas oma värvi;
        koos mängides näeb ja kuuleb ka sõber, et Koit või Ukse taha jäänu jäi tukkuma, vaatama või lakkas löömast; ülesande asja saab puudutada ka siis, kui inimene seisab selle ees, ja ülesandel „leia mitu“ samuti
   1.39 härmatanu tuleb ärganuna sinu juurde (enne jäi ta mõne meetri kaugusele seisma ega löönud)
   1.40 veebis on DEMO: mängida saab esimest saart (peatükid 1–5); lõpus tuleb teade „Peatselt saadavalt Steamis“. Varasemate kangelaste seis jääb alles
   1.41 koos mängides saab esemeid sõpradele anda („Pane sõbrale maha“) ja lõpu näeb ka külaline; kangelane pöördub sujuvamalt; esemete värvidel on selge järjekord ja astmemärgid; DEMO avalehel ja lõpus on teise saare teeser
   1.42 kes mängis enne DEMO-t, saab mõlemat saart edasi mängida (leht annab DEMO alguse aja: window.RPG_VANAD); DEMO mängija kuuleb põhjust, kui sõber on teisel saarel; avaleht mahub kitsasse vaatesse ka siis, kui lehel on oma kontonupp; kontolt tulnud vana kangelane avab täisversiooni kohe; lehe enda lisatud failid (kontonupp) tulevad ka vanale mängijale
   1.43 müts ei värele enam seisva kangelase peas (kõige rohkem paistis see nõial); kütt seisab avalehel ja kangelast valides nii, et vibu on näha, ja kirjeldus ütleb seda ka; koos mängimise aken ütleb kohe, et teed ja lugu juhib see, kes kutsus
   1.44 koos mängides võib igaüks olla oma kaardil: sõber läheb kaasa ainult siis, kui tahab, oma maailmas reisib ja teeb ülesandeid ise ning aknast saab iga sõbra juurde minna; kogemust ja saaki saab ainult see, kes on võitluse lähedal
   1.45 uus avaleht: taustaks on saare kaart, millel on näha, kus iga kangelane parasjagu on; valitud kangelase juurde sõidab vaade ja viib helendav rada; DEMO teade on arvutis kaardi peal; kangelast lohistades ei teki tema ümber enam kuldset raami; versiooni number on loetav ka kangelase peal; klaviatuuriga valituna on ta jalgade all helendav ring; koos mängides kordab otsija oma teadet, kuni võõrustaja vastab (vales järjekorras saabunud teade jättis sõbra leidmata); puudutus ülesande asjal läheb asjale ka siis, kui maas oleva eseme nimi seda katab; telefonis jõuab nupu puudutus pärast kirjutamist kohale (sõbra kood, bossi nimi)
   1.46 löögi mõju on näha: hästi mõjuva löögi arv on suur ja noolega, halvasti mõjuva oma väike, tuhm ja kilbiga; vastase nime all on pildid, mis talle hästi ja mis halvasti mõjub, sama märk on oskuse nupul; tuttav sepp, poepidaja, ravitseja ja mäletaja näitavad kohe oma teenuseid, juttu ei pea enam läbi klõpsima; lähirelva kaardil on ulatus ja see, kas kilp käib juurde; hingekutse nupul on, mitu hinge on väljas ja mitu mahub; nõia tavalöök saadab hinged kohe tabatu kallale; sinistel leidudel on uued naljakad nimed (281 lisandit, kelle oma see oli või mis sellega juhtus); bossi nime esimene leitud tükk avab ülesande, mis juhatab järgmise tüki juurde, ja poolikut nime saab võitluses ise ära arvata (vihje eraldi nupuga); sulasel on uus relvaliik oda (pikk ulatus, torge) ning kilbi kõrvale puust nui: pesukurikas, linakolgits, vaalikurikas; nõial on sarv, mis aitab kutsutud hingi; vaadipõhi on kilp, leivalabidas on oda ja elujook on õllekapas; esemete muster kasvab haruldusega ja eseme kaardil on kirivöö; koos mängides otsivad bossi nime mõlemad; ala peamine koletis on alati olemas (vahel ei olnud Varesemetsas ühtegi hunti); kaart ei vilgu: sõrmega lohistades ja suumides püsib iga nimi oma märgi küljes, paigal seistes ei tuksu midagi, kaart libiseb lahti lastes pehmelt seisma, meri täidab telefonis kogu ekraani ja kaugelt vaadates on väikesed kõrvalpaigad tahaplaanil; kes mängis enne DEMO-t, näeb avalehel, et tal on avatud esimesed 2 saart
   1.47 10. peatükk „Peotäis õlgi“: üle jää mandrile. Uued paigad on Jäätee, Rannaküla, Roostik, Piirivainu ja Maakuninga küün; õlgkuju kantakse süles üle piiri, sest kus ta seisab, seal on õnnetus; uued vastased õlesant, piirihoidja ja hüüp, kaks nimega vastast, boss Maakuningas, kaks kõrvallugu, neli nimega eset; kõrgeim tase on 60; mander on kaardil oma lehel; koos mängides on kuju kõigil sama koha peal ja koju viimine loeb kõigile, kellel see samm käsil on; kui kuju on süles, ütleb suur nupp „Maha“
   1.48 tempo: karjad on suuremad, aga iga vastane on nõrgem ja annab vähem kogemust; iga uue taseme järel annab esimene vastane kindla leiu, mis sobib kangelase klassile; pärast taseme tõusu avab üks vajutus oskused või omadused; koos mängides on kambad suuremad, osa vastaseid läheb tagumise sõbra kallale ja maha jäänu saab rohkem kogemust;
        langemine maksab koos mängides iga korraga rohkem (4, 8, 12 s), aga sõber langenu kõrval aitab ta kiiremini üles
   1.49 testija link: kellele omanik lingi annab, sellel on veebis avatud kõik lehel olevad peatükid, ka hiljem lisatud
   1.50 11. peatükk „Peotäis vaske“: Kellata küla, neli uut ala, kellad, mida kuulevad ka vastased (kõlavad koos mängides kõigil), boss Kellavalaja ja neli uut nimega eset;
        Maakuningas ei ole enam nii visa ja küüni ümber on rahulikum
   1.51 12. ja 13. peatükk: „Peotäis liiva“ (Eikellegi kõrts, tühi mõis, käsud maas, boss Revident) ja „Peotäis tuult“ (Pealtkuulaja küla, tuuleiilid ja tuulevari, seitse tuulikut, boss Mölder); kaheksa uut nimega eset
   1.52 testija link on ühekordne: selle saab endale esimene konto, mis lingi avab, ja teistele see enam ei tööta
   1.53 külaelanikud teevad tööd: sepad taovad alasi juures, Kreet harutab, Ebba seab kingi;
        viimased neli paika jäävad meelde, Alt näitab ka taalreid ja jooke, Tab avab kaardi, võru põike ümber, võtme kandja ja lukus uks kaardil */
(function (G) {
const R = G.RPG = G.RPG || {};
R.versioon = { nr: '1.53', aeg: '31.12.2026' };
R.versioon.tekst = 'Version ' + R.versioon.nr + ' (' + R.versioon.aeg + ')';
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

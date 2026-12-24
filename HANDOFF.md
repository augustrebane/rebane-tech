# HANDOFF

See vestlus: REBANE.TECH OPT 1
Järgmine vestlus: REBANE.TECH OPT 2

## Seis 23.12.2026

- Repo loodi 23.12 (avalik). Harus `main` on ajutine avaleht, `CNAME` (rebane.tech) ja `.nojekyll`; töö käib harul `arendus`.
- Domeen on registreeritud Zone.ee-s. Omanik muudab DNS-i: neli A-kirjet (185.199.108.153, .109.153, .110.153, .111.153) ja CNAME `www` → `augustrebane.github.io`. NS-kirjeid ei muudeta.
- 23.12: rebane.tech ja HTTPS töötavad.
- GitHub Pages: allikas `main` / juurkaust. Kui kohandatud domeen ja HTTPS pole veel sees, peab omanik need repo seadetes (Settings → Pages) sisse lülitama.

## Avaleht (23.12.2026)

- Omaniku soov: rebaseteemaline avaleht, millel praegu mänge ega muud ei mainita (see kaalub üles CLAUDE.md lause lingi kohta avalehel, kuni omanik ütleb teisiti). Mõte: soome keeles on virmalised „rebasetuled"; virmalised algavad rebase saba otsast.
- 23.12 lisas omanik soovi: paremal üleval menüü (kolm kriipsu), seal link Taevarauale. Uus leht lisandub menüüsse ühe `<li>` reana (`#lingid`). Mujal avalehel mänge endiselt ei mainita.
- Menüü link on kast mängu märgi ja nimega. Taevaraua märk (`taevaraud/favicon.svg`, `.ico`, `apple-touch-icon.png`): goti T mängu pealkirjast (Grenze Gotisch, OFL), tahutud raud, hõõguv pragu; nimi eraldi `taevaraud/nimi.svg`. Pealkiri mängu sees tuleb mängu repost ja jäi samaks.
- Alla tõmmates värskendamine (ainult puuteekraan, `#varske`): 120 px tõmmet täidab ringi, lahti lastes kontrollitakse võrku ja siis `location.reload()`; virmaliste aeg läheb `sessionStorage` kaudu uude laadimisse kaasa. Saba tõstab ümbris `.tous` (`transform`, mitte `rotate`, sest `getScreenCTM` seda ei arvesta).
- Rebase ikoonid: `favicon.svg`, `.ico` ja `ikoon-192.png` on läbipaistvad (brauser), `apple-touch-icon.png` on öötaevaga (iPhone'i avakuva; läbipaistev läheks seal mustaks). Avalehel ei ole `apple-touch-icon` linki meelega: Chrome iPhone'is võttis selle aadressiribale.
- Valgus, ilm ja aastaaeg (`index.html`, plokk „Tallinna taevas"): päike ja kuu arvutatakse kellaajast, ilm tuleb brauserist otse Open-Meteost (võtmeta, tasuta mitteäriliseks kasutuseks, link peab litsentsi järgi olema ilmaandmete kõrval; mõlemad on omaniku soovil menüü lõpus, mitte avalehel), aastaaeg kuupäevast (talv = detsember–veebruar, siis on maa alati lumine; muul ajal ainult siis, kui lund on ≥ 2 cm). Külastaja asukohta ei küsita. Vastus on 15 min `localStorage`-is. Proovivaade: `?aeg=2026-07-10T12:00&ilm=vihm` (selge, vahelduv, pilves, udu, vihm, hoovihm, lumi, aike).
- Puudutamine (`index.html`, plokk „Puudutamine"): taevas külgsuunas = aeg liigub kuni ±24 h ja läheb 3,5 s pärast tagasi (ka nooleklahvid); maa = jälg, lendav lumi või lehed, saba käib kaasas ja virmalised süttivad; rebane = hüpe, pea kallutus, saba liputus; vajutus öötaevas = langev täht. Alla tõmme taevas värskendab lehte, maalt mitte. Vihje näidatakse esimese korrani (`localStorage` „proovitud").
- Menüü: Taevaraud, KäpaKohting (`https://dogdates.app/`) ja bESTway (`https://bestway.web.app/`); logod kaustas `logod/` on koopiad nende hoidlatest.
- Kõik on failis `index.html` (WebGL-taevas, SVG-rebane, sädemed), kirjatüüp `font/bricolage.woff2` (OFL). Vaadatud neljas mõõdus Chromiumis.

## Taevaraud (23.12.2026)

- **Avaldatud** 23.12 omaniku kinnitusel: `00102c4` (mäng ja faviconid), siis `5be834b` (uus avaleht, mängu uus versioon, kangelase toomine; kontode kood on kaasas, tollal välja lülitatud).
- Mäng siin on koopia, ise ei uuene. Uus versioon: `tooriistad/too-taevaraud.sh /tee/Gaming`, testid, commit, omaniku „Kinnitan". Lehel on versioon 1.4 (Gaming `3aaa95c`), avaldatud 23.12.
- Avaekraani kujundus: `taevaraud/avaleht.css` (kangelane peamine nupp, muud nupud vaikne rida, sisselogimata mängijal kuldne konto nupp). Ainult CSS mängu klasside `.tr-kangelased`, `.tr-reake`, `.tr-nupp`, `.tr-kontonupp`, `.tr-konto`, `.tr-versioon` peal; pärast mängu uut versiooni vaata avaekraan üle (telefon, külili, arvuti; sees ja väljas). `localStorage` `taevaraud-sees` hoiab nupu koha laadimise ajal paigal.
- Selle lehe oma failid: `taevaraud/index.html`, `kest.js` (demo mootori asendus), `konto/`, `privaatsus/`, `kaas.jpg`, ikoonid. Kausta `rpg/` ja `js/` ei muudeta siin; skript vahetab ainult kolm konto lauset.
- Seis on seadmes (`localStorage`, võti `taevaraud-v1`). Demolehe kangelased ise siia üle ei tule; omaniku kangelane toodi 23.12 ajutise lingiga tema kontole ja toomise kood eemaldati (vajadusel commitis `bfa6578`). Salvestusfaili reposse ei panda.
- Brauser võib lehte 10 minutit meeles hoida (GitHub Pages, `max-age=600`): kui omanik uut asja ei näe, anna link lisaga `?u=<number>`.
- Mängu testid (Gaming, `demo/test/suur/`) käivad siin, kui testi koopias vahetada lehe aadress ja võti ning jätta ära klõps `#bGo`. Testi `f6.js seis` viimane kontroll ootab demolehe hindamiskaarti, mida siin ei ole.

## Kontod (Firebase; avatud 23.12.2026)

- Omaniku otsus 23.12: Firebase, Google'i või e-posti ja parooliga. Avatud omaniku kinnitusel. Väljalülitamiseks pane `taevaraud/konto/seaded.js` väärtuseks `null`: nupp kaob, mäng salvestab seadmesse.
- `konto/konto.js`: sisselogimine ja Firestore'i ühendus, mille mäng saab liidesest `window.claude`. `konto/liides.js`: kaardid mängu sees. Reeglid: `firebase/firestore.rules`; seis on dokumendis `kasutajad/<uid>/mangud/taevaraud`, kustutatud kontost jääb märge `kasutajad/<uid>`.
- Test `firebase/konto-test.js` (emulaator, käivitamine faili alguses): kõik neli osa 0 veaga.
- Sammud ja see, mis tohib avalik olla: `firebase/JUHEND.md`.
- **Seis 23.12:** Firebase'i projekt `taevaraud` on olemas; domeen, Firestore, reeglid ja e-posti tee on päris projektiga proovitud (testkontod kustutatud); Google'i viis on lubatud ja suunab Google'i sisselogimislehele.
- **Puudu omanikult:** privaatsusteate kontaktaadress (`privaatsus/index.html`, `#kontakt`), enne kui mängu teistega jagatakse.
- Päris lehel proovitud 23.12: konto tegemine, teine seade, kustutamine; Google'i nupp avab Google'i sisselogimislehe. Proovimata: Google'iga lõpuni sisselogimine, kinnitus- ja paroolikiri, päris telefon.

## Inglise keel (tuleb mängu repost)

- Omanik laseb ingliskeelse versiooni teha mängu vestluses; 23.12 oli see pooleli (Gaming `0e1635c`). Mäng teeb kausta `demo/rpg/en/` tööriistaga `rpg/inglise/tolge.js`, keel on `R.keel`. **Poolelioleva tõlkega versiooni siia ei too.**
- Siin vaja: `too-taevaraud.sh` vahetab konto laused ka `en/` kaustas; `konto/liides.js`, `konto/konto.js` (veateated), `kest.js`, lehe pealkiri ja `privaatsus/` inglise keelde; kest laeb õige keele failid. Kontrolli, et sama kangelane avaneb mõlemas keeles ja konto on ühine.

## Ootab omaniku otsust

- „Kinnitan": rebase luustik ja sujuv horisont harule `main`. (Eelmine liikumine ja ilmapäringu ajapiir on avaldatud, 1732c1f.)
  - `index.html`, skript `REBANE`: rebase asendid (`A`: istub, seisab, luurab, kykk, touge, tous, tipp, alla, nool, lumes, tirib, kummar, maha, kera), `kover` (sujuv kõver läbi asendite), `samm` (sörk), `joonista` (kere ja neli liigendjalga). Istudes on ekraanil algne joonistus (`#istuv`), liikudes `#luu`; pea ja saba on ühised.
  - Plokk „Tegevused": `alusta` (hiirehüpe: kuulatab, hiilib, tõukab, sukeldub, sipleb, raputab, sörgib tagasi), `hyppa` (hüpe paigal, viies on salto), `kummarda` (ringutus), `omapead` (umbes 11 s vaikuse järel). Vähendatud liikumise korral rebane istub.
  - Horisont: `udusta` annab taeva alaäärele, künkale ja puude jalgadele sama värvi; `taevasus(y)` ütleb, kui palju on punkt taevas. Sõrme jälg on maas vagu ja taevas virmalisekardin (lõuend `#jalg` rebase taga).
  - `moota`: aeglases seadmes joonistatakse taevas väiksema teravusega.
- Avalehe alla tõmmates värskendamine on avaldatud; päris iPhone'is proovimata (kas brauseri enda värskendusmärk tuleb kaasa?).
- Kirjade linkide leht `taevaraud/kiri/` (uus parool, e-posti kinnitamine, aadressi vahetus) on avaldatud 24.12. Omanik paneb Firebase'i kirjamallides „Customize action URL" väärtuseks `https://rebane.tech/taevaraud/kiri/` ja parooli kirja sisuks `firebase/kirjad/parool.html` (teema „Taevaraud: vali uus parool"); siis proovikiri. Teiste kirjade sisu Firebase muuta ei luba. Kui eesti keel kaob, vaata malli keelt.
- 24.12: Firebase ei luba selle projekti kirjamalle muuta („Email template updates are currently unavailable for this project", teistel sama viga `EMAIL_TEMPLATE_UPDATE_NOT_ALLOWED`). Firebase'i abileht ütleb otse „Email templates cannot be changed. Google Cloud Support may be able to help in some cases" (support/troubleshooter/auth/templates), seega toe abi on ebakindel; omanik saatis päringu toele 24.12, vastust oodatakse tema e-postile. Varuvariant, omanikuga otsustamata: saata kirjad ise (väike server, mis teeb Firebase'i lingi ja saadab kirja oma teenusega), leht `taevaraud/kiri/` sobib selleks; seni saadetakse tavaline eestikeelne kiri ja link avab Firebase'i lehe. Kontod töötavad.
- Mängijate kirjad tulevad aadressilt `noreply@rebane.tech` ja jõudsid 24.12 Gmailis postkasti (SPF, DKIM, DMARC on Zone'i DNS-is).
- Omaniku postkast: iCloud+ (soovitatud) või Zone, valimata. SPF-kirje tohib olla üks: postkasti oma liidetakse Firebase'i omaga. A-kirjeid ei muudeta.
- Privaatsusteate kontaktaadress.
- Kas mängu uued versioonid tulevad siia ainult omaniku palvel või automaatselt.

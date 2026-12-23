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
- Kõik on failis `index.html` (WebGL-taevas, SVG-rebane, sädemed), kirjatüüp `font/bricolage.woff2` (OFL). Vaadatud neljas mõõdus Chromiumis.

## Taevaraud (23.12.2026)

- **Avaldatud** 23.12 omaniku kinnitusel: `00102c4` (mäng ja faviconid), siis `5be834b` (uus avaleht, mängu uus versioon, kangelase toomine; kontode kood on kaasas, aga välja lülitatud).
- Mäng siin on koopia, ise ei uuene. Uus versioon: `tooriistad/too-taevaraud.sh /tee/Gaming`, testid, commit, omaniku „Kinnitan". Lehel on Gaming `49e18c2` („koju Koidu külla").
- Selle lehe oma failid: `taevaraud/index.html`, `kest.js` (demo mootori asendus), `konto/`, `privaatsus/`, `kaas.jpg`, ikoonid. Kausta `rpg/` ja `js/` ei muudeta siin; skript vahetab ainult kolm konto lauset.
- Seis on seadmes (`localStorage`, võti `taevaraud-v1`). Demolehe kangelased ise siia üle ei tule; faili saab tuua aadressilt `/taevaraud/#too` (`konto/too.js`, liidab mängu enda reeglitega). Salvestusfaili reposse ei panda.
- Mängu testid (Gaming, `demo/test/suur/`) käivad siin, kui testi koopias vahetada lehe aadress ja võti ning jätta ära klõps `#bGo`. Testi `f6.js seis` viimane kontroll ootab demolehe hindamiskaarti, mida siin ei ole.

## Kontod (Firebase; valmis, välja lülitatud)

- Omaniku otsus 23.12: Firebase, Google'i või e-posti ja parooliga. Kood on ka lehel; nuppu ei näidata, kuni `taevaraud/konto/seaded.js` on `null` (nii on see harul `main`).
- `konto/konto.js`: sisselogimine ja Firestore'i ühendus, mille mäng saab liidesest `window.claude`. `konto/liides.js`: kaardid mängu sees. Reeglid: `firebase/firestore.rules`; seis on dokumendis `kasutajad/<uid>/mangud/taevaraud`, kustutatud kontost jääb märge `kasutajad/<uid>`.
- Test `firebase/konto-test.js` (emulaator, käivitamine faili alguses): kõik neli osa 0 veaga. Päris projektiga, päris Google'i aknaga, päris kirjadega ja päris telefonis on proovimata.
- Sammud ja see, mis tohib avalik olla: `firebase/JUHEND.md`.
- **Seis 23.12:** Firebase'i projekt `taevaraud` on olemas; domeen, Firestore, reeglid ja e-posti tee on päris projektiga proovitud (testkontod kustutatud). Harul `arendus` on `seaded.js` täidetud, harul `main` on see `null`.
- **Puudu omanikult:** Google'i sisselogimisviis (Authentication → Sign-in method; 23.12 vastas projekt OPERATION_NOT_ALLOWED), privaatsusteate kontaktaadress (`privaatsus/index.html`, `#kontakt`), siis „Kinnitan". **Ära vii `arendus`-t enne `main`-i: see avaks kontod.**
- Proovimata: päris Google'i aken, kinnitus- ja paroolikiri, päris telefon.

## Ootab omaniku otsust

- Kontode avamine: Google'i sisselogimine, kontaktaadress ja „Kinnitan" (eelmine jaotis).
- Kas mängu uued versioonid tulevad siia ainult omaniku palvel või automaatselt.

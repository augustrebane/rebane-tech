# HANDOFF

See vestlus: REBANE.TECH OPT 1
Järgmine vestlus: REBANE.TECH OPT 2

## Seis 23.12.2026

- Repo loodi 23.12 (avalik). Harus `main` on ajutine avaleht, `CNAME` (rebane.tech) ja `.nojekyll`; töö käib harul `arendus`.
- Domeen on registreeritud Zone.ee-s. Omanik muudab DNS-i: neli A-kirjet (185.199.108.153, .109.153, .110.153, .111.153) ja CNAME `www` → `augustrebane.github.io`. NS-kirjeid ei muudeta.
- GitHub Pages: allikas `main` / juurkaust. Kui kohandatud domeen ja HTTPS pole veel sees, peab omanik need repo seadetes (Settings → Pages) sisse lülitama.

## Taevaraud (23.12.2026)

- Omaniku soov: mäng aadressil `rebane.tech/taevaraud`, faviconid avalehele ja mängule, mängule kontode loomine.
- Harul `arendus` on valmis kaust `taevaraud/`, avalehe kaart ja ikoonid. **Avaldamata**, kuni omanik kirjutab „Kinnitan".
- `taevaraud/js/` ja `taevaraud/rpg/` on muutmata koopia repost `Gaming` (commit `e5e467d`, kaust `demo/`, ilma failita `rpg/liides-naidis.js`). Mängu muudetakse seal ja kopeeritakse siia. Selle lehe oma on ainult `index.html`, `kest.js` (demo mootori asendus), `kaas.jpg` ja ikoonid.
- Seis salvestub seadmesse (`localStorage`, võti `taevaraud-v1`). Demolehe kangelased siia üle ei tule.
- Kontrollitud Chromiumis telefoni ja arvuti laiusel: mängu testid `f6.js` osad `seis`, `kaev` ja `alad` (rand, kyla, mets), nupp „Lahku" ja brauseri „Tagasi". Testi `seis` viimane kontroll ootab demolehe hindamiskaarti, mida siin ei ole. Kontrollimata: päris telefon, iPhone, heli.
- Ikoonid: `favicon.svg`, `favicon.ico` (16, 32, 48) ja `apple-touch-icon.png` juurkaustas (rebane) ja kaustas `taevaraud/` (mõõk).

## Ootab omaniku otsust

- „Kinnitan": kas viia `arendus` harule `main`.
- Kontod: milline sisselogimine ja teenus. GitHub Pages ise kontosid hoida ei saa. Mängu `rpg/konto.js` oskab juba seadet ja kontot kooskõlastada; ta ootab objekti `window.claude` moodi liidest (`use('db')`, `use('user')`), mille kuju sarnaneb Firestore'iga.

## Järgmine samm

Pärast otsust: avaldamine ja siis kontod. Uue lehe või mängu juures küsi: eesmärk, kes kasutab, mis on valmis tulemus.

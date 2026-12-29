# rebane.tech

- Suhtle eesti keeles.
- Push harule `main` avaldab muudatuse kohe rebane.tech-is ja vajab omaniku kirjalikku „Kinnitan". Töö käib harul `arendus`.
- See repo on avalik: siia ei panda saladusi, võtmeid, isikuandmeid ega töömärkmeid.
- Töökorraldus, märkmed ja `HANDOFF.md` on privaatses repos Gaming, harul `rebane-tech`, kaustas `rebane-tech/`. Loe need enne tööd läbi ja uuenda ainult seal.

## Kujundus

Iga uus leht peab nägema välja nagu rebane.tech-i avaleht. Eeskuju on `index.html` (menüü ja „Minust") ja `eestiavaandmed/`. Mängul on oma kujundus.

- **Kiri:** Bricolage (`/font/bricolage.woff2`), pealkirjad paksud (800) ja tihedad.
- **Taust:** öötaevas: `#0b0f2d` → `#232356` → `#51407a`, lehe põhi `#151a3f`, tekst `#f3f6ff`, vaiksem tekst `#c3cdea`.
- **Kastid ja menüü:** `rgba(16,22,58,.86)` + hägu, serv `rgba(223,230,245,.16)`, nurk 22 px. Läbipaistvus on igal pool sama.
- **Rõhuvärv:** rebaseoranž `#e0621c`, tumedal taustal `#ff9a5c`. Leht võib kasutada ka oma teemavärvi.
- **Märk:** igal lehel on nähtav rebane.tech-i rebane, mis viib avalehele (`.kodumark` lehe lõpus). Otsinguriba algab tagasinupuga, millel on selle teema märk, kuhu see viib (`.teemale`, kirjutab `menyy.py`); paremal on ainult tühjendamise rist. Uus leht läheb ka avalehe menüüsse (ikoon kaustas `logod/`) ja faili `sitemap.xml`.
- **Kaardid:** hele aluskaart ka tumedas vaates, kohanimed eesti keeles, allikate riba kohe paneeli kohal. Ühine kood on `eestiavaandmed/yhis/`, ära tee sellest koopiat.
- **Liikumine:** pehme ja sujuv; arvesta seadet `prefers-reduced-motion`.
- **Tekst:** lihtne ja lühike eesti keel, ilma ingliskeelsete sõnadeta.
- **Jagamine:** oma pealkiri, kirjeldus ja jagamispilt 1200 × 630.

Enne avaldamise küsimist:

- Proovi laiustel 320, 390 ja 1280, heledas ja tumedas vaates. Midagi ei tohi servast üle minna ega teineteist katta.
- Proovi nii, nagu inimene telefonis teeb: puudutus, klaviatuuri „Valmis" ja „Otsi", tühi ja vigane sisestus. Nupud on vähemalt 44 px kõrged.
- Näita omanikule ekraanipilti telefoni ja arvuti laiusel.

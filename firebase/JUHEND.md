# Taevaraua kontode avamine

Seis 23.12.2026: sammud 1–6 on tehtud ja kontod on avatud; puudu on samm 7. Nuppude nimed võivad Firebase'i konsoolis veidi erineda.

## Omaniku sammud

1. Ava https://console.firebase.google.com ja loo projekt „Taevaraud". Google Analyticsit ei ole vaja; jäta tasuta pakett Spark.
2. **Authentication → Sign-in method:** lülita sisse Email/Password ja Google. Google küsib toe e-posti aadressi (support email), mida mängijad võivad sisselogimisel näha.
3. **Authentication → Settings → Authorized domains:** lisa `rebane.tech`.
4. **Firestore Database → Create database:** asukoht `eur3`, režiim „production". Asukohta hiljem muuta ei saa.
5. **Firestore → Rules:** asenda olev tekst faili `firebase/firestore.rules` sisuga ja vajuta Publish.
6. **Project settings → Your apps → Web (`</>`):** nimi „Taevaraud", Firebase Hostingut ei ole vaja. Kopeeri `firebaseConfig`.
7. Vali e-posti aadress, mis läheb avalikult privaatsusteatesse (soovitavalt mitte isiklik).

## Seejärel (Claude)

1. `firebaseConfig` faili `taevaraud/konto/seaded.js`, kontaktaadress faili `taevaraud/privaatsus/index.html` (`#kontakt`).
2. `firebase/konto-test.js` emulaatoris, siis käsitsi proov päris projektiga: Google'i aken, kinnituskiri, parooli taastamine, konto kustutamine.
3. Ekraanipildid omanikule; harule `main` alles pärast sõna „Kinnitan".

## Kirjad

- Saatja `noreply@rebane.tech` (Authentication → Templates → Customize domain).
- Kirjade lingid avab `taevaraud/kiri/index.html` (Customize action URL). Test: `emulators:start` ja lehe avamine emulaatori koodiga (`/emulator/v1/projects/demo-taevaraud/oobCodes`).
- Parooli kirja sisu on `firebase/kirjad/parool.html`; muudatus tuleb ise Firebase'i kopeerida.

## Mis on avalik

- `firebaseConfig` on avalik: iga lehe külastaja brauser saab selle niikuinii. Andmeid kaitsevad reeglid, mitte see võti.
- Reposse ei panda kunagi teenusekonto võtit (service account, `.json` privaatvõtmega), paroole ega mängijate andmeid. Mängijate kontod ja seisud on ainult Firebase'is.

"""Kui tihti iga avaandmete leht uueneb. menyy.py kirjutab märgi lehele, yhis/uueneb.js lisab viimase ja järgmise aja.

Rida: sagedus, siis iga kogumise osa (uuenda.py funktsiooni nimi) lehed. Osa on „-“, kui arvud lisame käsitsi.
Sagedus ütleb, kui tihti tulevad uued arvud: meie küsime neid osa järgi iga tund, iga päev või igal esmaspäeval.
  avades   leht küsib andmed allikast siis, kui see avatakse      pidev    leht küsib uuesti ka siis, kui see on lahti
  arvutus  arvutame iga päeva jaoks uuesti, andmeid ei küsita      iga_tund paev borss nadal kuu kvartal aasta      harva_uus: harvem kui kord aastas
  valimised  pärast valimisi                                      ei       ajaloo, looduse või valmis uuringu andmed, mis ei muutu
Teemal „Mängud“ märki ei ole: nad kasutavad teiste lehtede andmeid."""
import re

TABEL = '''
pidev     | -          | laevad
avades    | -          | aike virmalised loomad maasees kellemaa
arvutus   | -          | tahed oo paike valimiskalender kosmos vabadpaevad
iga_tund  | rannailm   | suplus
iga_tund  | veri       | veri
iga_tund  | ohk        | ohk
iga_tund  | teater     | teater
borss     | elekter    | elekter
paev      | gripp      | gripp
paev      | tolm       | tolm
paev      | hanked     | hanked
paev      | meretase   | meri
paev      | valimine   | erakonnad erakonnaraha haaletusaeg haaletuskoht kandidaadid kohahind kohajagamine valimisohtu valimisosalus valismaal valimisekraan minuvalimised
paev      | metsateated | suletud
nadal     | nimistud   | nimistud
nadal     | liinid     | bussiga oopaev
nadal     | rmk        | bussmetsa keeluaeg kuhutana laudtee lokkekohad magirada metsaoo metsavesi mitutelki nutimang pikkmatk pimedat rahvuspargid rajaaares ratastool telgitahed vaatetornid yksilone
nadal     | kodu       | kodu
nadal     | toompea    | algatajad eelnoutee istungid kohalolek koned koosseisud kysimused lahetused
nadal     | riik       | riigikogu saadik fraktsioonid rahvaalgatus seadused
nadal     | tervishoid | apteegid
nadal     | liiklus    | autod
nadal     | energia    | kaitseala
nadal     | talu       | mesilased
nadal     | raha       | kytus
nadal     | turva      | kodutuli kulutuli uppumine vabatahtlikud valjakutsed
nadal     | onnetus    | koolitee
nadal     | laadimine  | laadimine
nadal     | tulevik    | tulevik
nadal     | varju      | varjumiskoht
nadal     | vesi       | vesi
nadal     | rahvastik  | vordle
nadal     | poed       | poekett
kuu       | eksam      | eksam
kuu       | riik       | eresidendid xtee
kuu       | raha       | hinnad kodulaen
kuu       | liiklus    | kiirus maanteed lennud
kuu       | maailm     | turistid
kuu       | energia    | ulepiiri
kuu       | rahvastik  | palgakodu rahvastik
kuu       | -          | kyber
kvartal   | raha       | maksud
kvartal   | -          | internet
aasta     | tervishoid | arstid eluiga emad emo nakkus opid puugid ravimid soeluuring synnikaal synnitus vigastused
aasta     | toimib     | imikud vaktsiin
aasta     | maailm     | esimene euroopahinnad euroopapalk kaubad rahulolu
aasta     | kooliaeg   | eurovisioon keeled trenn
aasta     | kultuur    | kino koolid muuseumid raamatukogud
aasta     | joulud     | joulud
aasta     | pold       | kala piim
aasta     | talu       | kari omatoit
aasta     | rahvas     | kolimine pulmad sinuvanused synnikuu yksi
aasta     | loodus     | mets ookylm triibud tuul
aasta     | energia    | ohusaaste prygi toasoe veekulu vool
aasta     | liiklus    | onnetused
aasta     | raha       | riigiraha toiduhinnad
aasta     | pood       | hooajakaup kodumasinad kohv netiost puuviljad rahakott riided tehased vahuvein
aasta     | riik       | vallaraha
aasta     | turva      | torm vargus
aasta     | -          | aastaidtagasi hinnakiri tallinnatransport ajatelg seenekaart linnuteed rohelus merejaa linnakasv eestisuurus muusikud laulud heliplaadid aastahitid eestilaul laulukirjutajad bandiahel muusikakant muusikastiilid pillid laulukeel linnud matk muna nimed pettus pollud riigieksam seadusesona seened
harva_uus | raha       | ametid
harva_uus | tervishoid | helkur suits uni
harva_uus | talu       | talud
harva_uus | loodus     | jarved
harva_uus | energia    | polevkivi
harva_uus | pood       | kodusuurus
harva_uus | -          | rahvamaed veeaares samallaiusel merepohi emakeel fotod kodanikud koduvaru kylarahvas laulupeod linnarahvas maapind majad marjad paevakava paikesepaneel saared tuulikud usk
valimised | riik       | ehaal
valimised | -          | osalus valimised
ei        | -          | joelooked ajaleht autism kohanimed kula lahjendus lastevahk moisad muistne murded otse parand pikkus raudteed synnipaev tuletornid vaade vabadussoda sojadkodus kelleall vabadusvoitlus jyrioo liivisoda pohjasoda rinne1918 rinne1941 rinne1944 metsavennad martsirongid laulevrevolutsioon baltikett lahingud sojajaljed vanad vanapilt varinad vihmapiisk vrakid
'''
UUENEB = {k: (kui, '' if osa == '-' else osa) for kui, osa, L in ([x.strip() for x in r.split('|')] for r in TABEL.strip().splitlines()) for k in L.split()}
SILT = dict(pidev='Uueneb kogu aeg', avades='Alati värske', arvutus='Uueneb iga päev', iga_tund='Uueneb iga tund', borss='Uueneb iga päev', paev='Uueneb iga päev', nadal='Uueneb iga nädal', kuu='Uueneb iga kuu',
            kvartal='Uueneb iga kvartal', aasta='Uueneb kord aastas', harva_uus='Uueneb harva', valimised='Uueneb valimistel', ei='Andmed ei muutu')


VALIMISTE = set('erakonnad erakonnaraha haaletusaeg haaletuskoht kandidaadid kohahind kohajagamine valimisohtu valimisosalus valismaal valimisekraan minuvalimised'.split())


# Mis failist tuleb andmete kuupäev (väli kuni või seis), kui faili nimi ei ole sama mis lehel
ANDMED = dict(poekett='poed', suplus='rannailm', hinnad='tarbijahind', palgakodu='rahvastik', vordle='rahvastik', fraktsioonid='riigikogu', saadik='riigikogu', koolitee='onnetus', varjumiskoht='varju', meri='meretase',
              kohajagamine='kohahind', valimisekraan='erakonnad', minuvalimised='erakonnad', suletud='metsateated', bussiga='', oopaev='', tulevik='', **{k: 'rmk' for k in 'bussmetsa lokkekohad metsaoo nutimang pimedat ratastool'.split()}, yksilone='metsalokked', magirada='rajakorgus', kuhutana='metsarajad', **{k: 'metsafaktid' for k in 'laudtee metsavesi mitutelki rahvuspargid rajaaares telgitahed vaatetornid'.split()})
# Kuupäev lehtedel, mille andmetel oma faili kaustas andmed/ ei ole
KUNI = dict(ajatelg='2027-01-02', aastaidtagasi='2027-01-02', hinnakiri='2027-01', tallinnatransport='2027-01', seenekaart='2027-01', linnuteed='2026', rohelus='2026', merejaa='2026', linnakasv='2027-01', rahvamaed='2021', veeaares='2021', samallaiusel='2026', merepohi='2024', joelooked='2021–2024', **{k: '2027-01' for k in 'muusikud laulud heliplaadid aastahitid eestilaul laulukirjutajad bandiahel muusikakant muusikastiilid pillid laulukeel'.split()}, koduvaru='2026-12', majad='2026-12', fotod='2026-12', saared='2026-12', maapind='2021–2024', linnud='2026', nimed='2026-01', riigieksam='2026', matk='2026-12-01', seadusesona='2026-12-30')


def mark(k):
    """Nupp lehe päisesse. Valimiste lehtedel (data-leht) kirjutab teksti yhis/otse.js."""
    kui, osa = UUENEB[k]
    klass = {'ei': ' ei', 'harva_uus': ' ei'}.get(kui, '')
    silt = re.sub(r'^(Uueneb|Andmed) ', r'<i>\1 </i>', SILT[kui])  # kitsal telefonil jääb ainult „Iga päev“
    lisa = f' data-andmed="{ANDMED.get(k, k)}"' + (f' data-kuni="{KUNI[k]}"' if k in KUNI else '')
    if k in VALIMISTE:
        return f'<button type="button" id="uueneb" class="otseseis ootab" data-leht="{k}" data-kui="{kui}" data-osa="{osa}"{lisa} aria-haspopup="dialog"><s></s><span>{silt}</span></button>'
    return f'<button type="button" id="uueneb" class="otseseis{klass}" data-kui="{kui}" data-osa="{osa}"{lisa} aria-haspopup="dialog"><s></s><span>{silt}</span></button>'

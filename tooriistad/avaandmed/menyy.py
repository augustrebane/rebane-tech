"""Kirjutab avaandmete lehtede ühise menüü („Vaata ka" ja keelenupp) kõigile lehtedele ühest nimekirjast.

Kasutus: python3 tooriistad/avaandmed/menyy.py   (pärast uue lehe lisamist siia nimekirja)
Pärast seda: node tooriistad/inglise/tee.mjs     (ingliskeelsed lehed)
"""
import os, re

SIIN = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed')
# sama järjekord mis loendi lehel
LEHED = [
    ('kodu', 'Kodu ümbrus', '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
    ('vanad', 'Vanad kaardid', '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM10.9 6.5h2.2v5l3.7 2.2-1.1 1.9-4.8-2.9z"/>'),
    ('tulevik', 'Mis tulevik toob', '<path fill-rule="evenodd" d="M10 2h2v3h9v3h-3v4h-2V8h-4v11h2v3H6v-3h4V8H7v2H3V5h7zM10 8v1h2V8z"/>'),
    ('majad', 'Majade vanus', '<path fill-rule="evenodd" d="M3 21V10l5-3.500 5 3.500v2h8v9zm3-9v2.500h2.200V12zm0 4.500V19h2.200v-2.500zm8-2V17h1.800v-2.500zm3.200 0V17H19v-2.500z"/>'),
    ('paike', 'Päike ja varjud', '<circle cx="12" cy="12" r="4.600"/><path d="M11 1.500h2V5h-2zm0 17.500h2v3.500h-2zM1.500 11H5v2H1.500zM19 11h3.500v2H19zM4 5.400 5.400 4l2.500 2.500-1.400 1.400zm12.100 12.100 1.400-1.400L20 18.600 18.600 20zM4 18.600l2.500-2.500 1.400 1.400L5.400 20zM16.100 6.500 18.600 4 20 5.400l-2.500 2.500z"/>'),
    ('fotod', 'Fotod õhust', '<path fill-rule="evenodd" d="M9 4h6l1.700 2.5H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2h3.300zm3 4.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 2.200a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z"/>'),
    ('maasees', 'Mis on maa all', '<path d="M2 3h20v3.500H2zm0 5.500c3.300-1.500 6.700 1.500 10 0s6.700-1.500 10 0V13c-3.300-1.500-6.700-1.500-10 0s-6.700 1.500-10 0zM2 15c3.300 1.500 6.700 1.500 10 0s6.700-1.500 10 0v6H2z"/>'),
    ('maapind', 'Maapind', '<path fill-rule="evenodd" d="M1.500 17.500 9 5l4.200 7 2.300-3.500 7 9zM2 19.500h20V22H2zM9 9.200l-2.700 4.500 1.700-.7 1.300 1.300 1.700-1.700z"/>'),
    ('vaade', 'Kui kaugele näeb', '<path fill-rule="evenodd" d="M12 5C6.500 5 2.700 9 1.500 12c1.200 3 5 7 10.500 7s9.300-4 10.500-7C21.300 9 17.500 5 12 5zm0 2.800a4.200 4.200 0 1 1 0 8.400 4.200 4.200 0 0 1 0-8.400zm0 2.200a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>'),
    ('koolitee', 'Koolitee', '<path d="M12 4 1.5 9.5 12 15l8-4.2V17h2V9.5zM6 13.6V17c0 1.5 3 3 6 3s6-1.5 6-3v-3.4l-6 3.1z"/>'),
    ('loomad', 'Loomad', '<path d="M12 11.5c-3 0-6 3.200-6 6 0 1.900 1.300 3 3 3 1.200 0 1.900-.5 3-.5s1.800.5 3 .5c1.700 0 3-1.100 3-3 0-2.800-3-6-6-6z"/><ellipse cx="4.5" cy="11.5" rx="2" ry="2.700"/><ellipse cx="8.800" cy="6.5" rx="2.100" ry="2.900"/><ellipse cx="15.200" cy="6.5" rx="2.100" ry="2.900"/><ellipse cx="19.5" cy="11.5" rx="2" ry="2.700"/>'),
    ('vesi', 'Kraanivesi', '<path d="M12 2.5s7 7.7 7 12.2a7 7 0 0 1-14 0C5 10.2 12 2.5 12 2.5z"/>'),
    ('kula', 'Küla lugu', '<path d="M11 6C9 4.5 6 4 2.5 4v14c3.5 0 6.5.5 8.5 2zm2 0c2-1.5 5-2 8.5-2v14c-3.5 0-6.5.5-8.5 2z"/>'),
    ('virmalised', 'Virmalised', '<path d="M3 4c2 0 2 2 4 2s2-3 4.500-3S14 6 16.500 6 19 4 21 4v9c-1.500 0-1.500 3-3 3s-1.500-2-3-2-1.500 4-3 4-1.500-3-3-3-1.500 2-3 2-1.500-3-3-3zM3 20h18v2H3z"/>'),
    ('kosmos', 'Eesti kosmosest', '<path d="M9.300 3.200 5.500 7l3 3 1.500-1.500 1.400 1.400-2 2 2.700 2.700 2-2 1.400 1.400L14 15.500l3 3 3.800-3.800-3-3-1.500 1.500-1.400-1.400L18.800 8l-2.800-2.800-3.900 3.900-1.400-1.400L12.300 6.200zM5 13a6 6 0 0 0 6 6v2a8 8 0 0 1-8-8z"/>'),
    ('oo', 'Öötaeva pimedus', '<path d="M14.500 2.500A9.500 9.500 0 1 0 21.500 15 8 8 0 0 1 14.500 2.500zM19 3l.900 2.100L22 6l-2.100.900L19 9l-.900-2.100L16 6l2.100-.900z"/>'),
    ('aike', 'Äike', '<path d="M7 14a5 5 0 0 1-.500-10A6 6 0 0 1 18 5.500 4.300 4.300 0 0 1 18 14h-2l1.500-3H12l-2.500 3zm5.500-1.500H16L13.500 17H17l-6.500 6 1.500-4.500H8.500z"/>'),
    ('synnipaev', 'Sünnipäeva ilm', '<path d="M11 2h2v3h-2zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4zM2 11h3v2H2zm14.3-4.7 2.1-2.1 1.4 1.4-2.1 2.1zM12 7a5 5 0 0 0-4.9 4H7a4.5 4.5 0 0 0 0 9h10a4 4 0 0 0 .8-7.9A5 5 0 0 0 12 7z"/>'),
    ('meri', 'Keera merd', '<path d="M12 2.500l4.200 4.700h-2.700v4h-3v-4H7.800zM2 13.500c2.500 0 2.500-1.500 5-1.500s2.500 1.500 5 1.500 2.500-1.500 5-1.500 2.500 1.500 5 1.500V16c-2.500 0-2.500-1.500-5-1.500S14.500 16 12 16s-2.500-1.500-5-1.500S4.500 16 2 16zM2 18.500c2.500 0 2.500-1.500 5-1.500s2.500 1.500 5 1.500 2.500-1.500 5-1.500 2.500 1.500 5 1.500V21c-2.500 0-2.500-1.500-5-1.500S14.500 21 12 21s-2.500-1.500-5-1.500S4.500 21 2 21z"/>'),
    ('matk', 'Matkarajad', '<path d="M12 2l6 8h-3l4.500 6H13v6h-2v-6H4.500L9 10H6z"/>'),
    ('laevad', 'Laevad', '<path d="M11 2h2v3h4v5l4 1.500-2 6.500c-1.500 0-2-1-3.500-1s-2 1-3.500 1-2-1-3.500-1-2 1-3.500 1L3 11.500 7 10V5h4zM9 7v2.300l3-1.100 3 1.100V7zM2 20c2.500 0 2.500-1 5-1s2.500 1 5 1 2.500-1 5-1 2.500 1 5 1v2c-2.500 0-2.500-1-5-1s-2.500 1-5 1-2.500-1-5-1-2.500 1-5 1z"/>'),
    ('linnud', 'Linnud', '<path d="M2 7c4-1 7 .500 9 3 1.500-3.500 5-6 11-5.500-3 1-4.500 2.500-5.500 5C15.500 13.500 13 17 7 17l-4 2.500 1.500-3.800C8 15 8.500 13.500 8 12 6.800 9 5 7.500 2 7z"/>'),
    ('suplus', 'Supluskohad', '<path d="M2 15.5c2.5 0 2.5-1.5 5-1.5s2.5 1.5 5 1.5 2.5-1.5 5-1.5 2.5 1.5 5 1.5V18c-2.5 0-2.5-1.5-5-1.5S14.5 18 12 18s-2.5-1.5-5-1.5S4.5 18 2 18zM2 20c2.5 0 2.5-1.5 5-1.5S9.5 20 12 20s2.5-1.5 5-1.5 2.5 1.5 5 1.5v2.3c-2.5 0-2.5-1.5-5-1.5s-2.5 1.5-5 1.5-2.5-1.5-5-1.5-2.5 1.5-5 1.5zM4.5 12.6l5-3.6-2.4-2.3 5-3 1.2 2-2.4 1.4 5.3 5.3c-1.7 0-2.3 1-4.2 1-2.2 0-2.6-1.5-5-1.5-1.1 0-1.8.3-2.5.7z"/><circle cx="17.5" cy="7.8" r="2.4"/>'),
    ('saared', 'Saared', '<path d="M2 19c2.5 0 2.5-1.5 5-1.5s2.5 1.5 5 1.5 2.5-1.5 5-1.5 2.5 1.5 5 1.5v2.5c-2.5 0-2.5-1.5-5-1.5s-2.5 1.5-5 1.5-2.5-1.5-5-1.5-2.5 1.5-5 1.5zM3.5 16.200C5.5 12.600 8.300 11 11 10.700L11 7.5H6.800L12 1.5l5.200 6H13v3.200c2.900.3 5.600 2 7.5 5.5-1.200-.3-1.900-.9-3.5-.9-2.5 0-2.5 1.5-5 1.5S9.5 15.300 7 15.300c-1.600 0-2.300.6-3.5.9z"/>'),
    ('parand', 'Pärand', '<path d="M4.3 5.7 5.9 4.1 12 10.2l6.1-6.1 1.6 1.6-6 6h-3.4zM9.7 13h4.6l2.2 9h-9z"/>'),
    ('rahvastik', 'Eesti arvudes', '<path d="M7.500 3.500a3.200 3.200 0 1 1 0 6.400 3.200 3.200 0 0 1 0-6.400zm9 0a3.200 3.200 0 1 1 0 6.400 3.200 3.200 0 0 1 0-6.400zM2 20v-3.800a4.700 4.700 0 0 1 4.700-4.700h1.600a4.700 4.700 0 0 1 3 1.100V20zm10.700 0v-7.400a4.700 4.700 0 0 1 3-1.100h1.600a4.700 4.700 0 0 1 4.700 4.700V20z"/>'),
    ('laadimine', 'Auto laadimine', '<path fill-rule="evenodd" d="M5 3h8a2 2 0 0 1 2 2v7h1a2 2 0 0 1 2 2v3.5a1 1 0 0 0 2 0V10.300l-2.700-2.700 1.300-1.300 2.900 2.900A1.700 1.700 0 0 1 22 10.400v7.100a3 3 0 0 1-6 0V14h-1v7H3V5a2 2 0 0 1 2-2zm5.300 3L5.700 12.300h2.700L7.600 17l4.700-6.300H9.600z"/>'),
    ('elekter', 'Elektri hind', '<path d="M13.5 2 4 13.8h6.2L9 22l10-12.3h-6.7z"/>'),
    ('eksam', 'Sõidueksam', '<path fill-rule="evenodd" d="M4 11l2-5a2 2 0 0 1 2-1h8a2 2 0 0 1 2 1l2 5a2 2 0 0 1 1 2v5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-1H7v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a2 2 0 0 1 1-2zm2 0h12l-1-4H7z"/>'),
    ('hanked', 'Hankeradar', '<path fill-rule="evenodd" d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2h4a1 1 0 0 1 1 1v4H3V8a1 1 0 0 1 1-1zm2 0h4V5h-4zM3 14h7v2h4v-2h7v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>'),
    ('muistne', 'Muistsed kohad', '<path d="M3 20c.6-5 2.600-8.500 5-9.500V6h2v2h1V6h2v2h1V6h2v4.500c2.400 1 4.400 4.500 5 9.500zm8-6v4h2v-4z"/>'),
    ('moisad', 'Mõisad', '<path fill-rule="evenodd" d="M12 3 3 8v2h18V8zM5 11h2.500v7H5zm5.750 0h2.500v7h-2.500zm5.750 0H19v7h-2.500zM3 19h18v2H3z"/>'),
    ('raudteed', 'Kadunud raudteed', '<path fill-rule="evenodd" d="M8 3h8a3 3 0 0 1 3 3v8.500a3 3 0 0 1-2.600 3L18.500 21H16l-1.300-2H9.300L8 21H5.500l2.100-3.500a3 3 0 0 1-2.600-3V6a3 3 0 0 1 3-3zm-.5 3.500V11h9V6.500zm1 6.500a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zm7 0a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z"/>'),
    ('vabadussoda', 'Vabadussõda', '<path d="M9.800 2h4.400l-.9 6.700L20 7.800v4.400l-6.700-.9.900 10.700H9.800l.9-10.700-6.700.9V7.800l6.700.9z"/>'),
    ('vrakid', 'Laevavrakid', '<path d="M10.500 2 12.400 1.500 14 7.500l4.500 2-5.800 1.200.9 3.300 7.400-2-2.500 6.500c-1.500 0-2-.7-3.500-.7s-2 .7-3.500.7-2-.7-3.500-.7-2 .7-3.500.7L3.500 16l7.200-1.700zM2 20c2.500 0 2.500-1 5-1s2.500 1 5 1 2.500-1 5-1 2.500 1 5 1v2.300c-2.500 0-2.500-1-5-1s-2.500 1-5 1-2.500-1-5-1-2.500 1-5 1z"/>'),
    ('tuletornid', 'Tuletornid', '<path fill-rule="evenodd" d="M9.500 6.500 12 3l2.500 3.500v2h1v2h-.8L16 20h1.500v2h-11v-2H8l1.300-9.500h-.8v-2h1zm1.300 7-.3 2.300h3l-.3-2.300zM2 5l5 1.500v1.500L2 8zm20 0-5 1.500v1.500l5 0z"/>'),
    ('varinad', 'Maavärinad', '<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M2.500 12.500h3L8 6l4 13 3.500-15 2.800 8.500h3.200"/>'),
    ('vanapilt', 'Vana pilt', '<path fill-rule="evenodd" d="M4 4h16a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 20 20H4a1.500 1.500 0 0 1-1.500-1.500v-13A1.500 1.500 0 0 1 4 4zm.700 2.200v11.600H11V6.200zm8.300 0v7.600l2-2.600 4.300 5.300V6.200z"/>'),
    ('nimed', 'Nime lugu', '<path fill-rule="evenodd" d="M4 4.500h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2zm4.500 3.300a2.400 2.400 0 1 0 0 4.800 2.400 2.400 0 0 0 0-4.800zM4.500 16.700h8c0-2-1.600-3.200-4-3.200s-4 1.200-4 3.200zM14.500 8.500V10H20V8.500zm0 3.500v1.500H20V12z"/>'),
    ('ajaleht', 'Päev ajalehes', '<path fill-rule="evenodd" d="M3 4h14v3h4v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm14 5v9h2V9zM5.500 6.500V9.500h9v-3zm0 5v1.500h4V11.500zm0 3v1.500h4V14.500zm5.500-3V16h3.500v-4.500z"/>'),
]
# „Vaata ka": iga lehe juures kuus kõige lähedasemat lehte, ülejäänud leiab lingist „Kõik lehed"
SEOTUD = {k: v.split() for k, v in {
    'kodu': 'vanad majad rahvastik tulevik kula koolitee', 'vanad': 'vanapilt fotod kula majad raudteed kodu',
    'tulevik': 'kodu majad hanked koolitee vaade vanad', 'majad': 'kodu vanad paike parand kula vanapilt',
    'paike': 'kodu majad vaade oo tulevik elekter', 'fotod': 'vanad vanapilt kosmos maapind kodu muistne',
    'maasees': 'maapind vesi varinad kodu muistne vaade', 'maapind': 'maasees vaade matk muistne fotod varinad',
    'vaade': 'maapind tuletornid matk paike oo kodu', 'koolitee': 'kodu tulevik eksam loomad laadimine suplus',
    'loomad': 'linnud matk koolitee saared eksam kodu', 'vesi': 'suplus maasees kodu elekter meri linnud',
    'kula': 'nimed moisad muistne vanad ajaleht parand', 'virmalised': 'oo kosmos aike synnipaev paike vaade',
    'kosmos': 'virmalised fotod oo aike laevad saared', 'oo': 'virmalised kosmos paike vaade linnud matk',
    'aike': 'synnipaev virmalised varinad kosmos elekter meri', 'synnipaev': 'ajaleht nimed aike virmalised vanapilt varinad',
    'meri': 'laevad suplus saared vrakid tuletornid aike', 'matk': 'loomad linnud muistne moisad suplus maapind',
    'laevad': 'meri vrakid tuletornid saared kosmos linnud', 'linnud': 'loomad matk saared oo laevad suplus',
    'suplus': 'vesi meri saared matk laevad koolitee', 'saared': 'tuletornid meri laevad vrakid suplus linnud',
    'parand': 'moisad muistne kula majad tuletornid vabadussoda', 'rahvastik': 'kodu nimed majad tulevik koolitee hanked', 'laadimine': 'elekter eksam hanked koolitee kodu matk',
    'elekter': 'laadimine hanked paike aike vesi kodu', 'eksam': 'laadimine koolitee loomad hanked elekter kodu',
    'hanked': 'tulevik elekter eksam laadimine rahvastik parand', 'muistne': 'parand moisad kula vabadussoda maapind matk',
    'moisad': 'parand kula muistne vanapilt raudteed nimed', 'raudteed': 'vanad vanapilt vabadussoda moisad ajaleht kula',
    'vabadussoda': 'ajaleht raudteed vrakid muistne parand nimed', 'vrakid': 'tuletornid laevad meri vabadussoda saared varinad',
    'tuletornid': 'vrakid saared laevad meri vaade parand', 'varinad': 'maasees maapind aike ajaleht vrakid synnipaev',
    'vanapilt': 'vanad fotod ajaleht majad raudteed moisad', 'nimed': 'kula synnipaev ajaleht rahvastik moisad vanapilt',
    'ajaleht': 'synnipaev vanapilt nimed vabadussoda raudteed varinad',
}.items()}
KORD = {k: (k, n, p) for k, n, p in LEHED}
for k in KORD:
    L = SEOTUD.get(k, [])
    assert len(L) == len(set(L)) == 6 and k not in L and set(L) <= set(KORD), f'SEOTUD: {k} vajab kuut teist lehte'
    assert sum(k in v for v in SEOTUD.values()) >= 2, f'SEOTUD: lehele {k} viitab liiga vähe lehti'
svg = lambda p: f'<svg viewBox="0 0 24 24" aria-hidden="true">{p}</svg>'
KOIK = '<a href="../" class="koik"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/></svg></i>Kõik lehed</a>'

KEEL = '<a class="keel" data-keel href="en.html" hreflang="en" lang="en" title="In English">EN</a>'
for k, nimi, _ in LEHED:
    tee = os.path.join(SIIN, k, 'index.html')
    if not os.path.exists(tee):
        print('puudub', k)
        continue
    s = vana = open(tee, encoding='utf-8').read()
    teised = ''.join(f'<a href="../{a}/" class="{a}"><i>{svg(p)}</i>{n}</a>' for a, n, p in (KORD[x] for x in SEOTUD[k])) + KOIK
    s = re.sub(r'(<nav class="teised"[^>]*><h2>[^<]*</h2><div>).*?(</div>)', lambda m: m[1] + teised + m[2], s, flags=re.S)
    s = re.sub(r'(<div id="lehepea" class="lehepea">)(<a class="keel".*?</a>)?', lambda m: m[1] + KEEL, s)
    if s != vana:
        open(tee, 'w', encoding='utf-8').write(s)
        print('uuendatud', k)

# Nupud „Sama koht teistel kaartidel" (funktsioon siia): iga nupp saab märgi siit, muidu jääks mõni nupp märgita
tee = os.path.join(SIIN, 'yhis/kaart.js')
s = vana = open(tee, encoding='utf-8').read()
nupud = re.findall(r"(\w+): '", re.search(r'^const SIIA = \{(.*)\};$', s, re.M)[1])
assert set(nupud) <= set(KORD), f'SIIA: märk puudub: {set(nupud) - set(KORD)}'
s = re.sub(r'^const SIIA_MARK = .*$', lambda m: 'const SIIA_MARK = { ' + ', '.join(f"{k}: '{KORD[k][2]}'" for k in nupud) + ' };', s, flags=re.M)
if s != vana:
    open(tee, 'w', encoding='utf-8').write(s)
    print('uuendatud kaart.js märgid', len(nupud))

# sitemap.xml: iga lehe viimase muutmise päev. Andmefailid ei loe, muidu muutuks kuupäev iga päev ka siis, kui leht on sama
import datetime, subprocess
JUUR = os.path.join(SIIN, '..')
git = lambda *a: subprocess.run(['git', '-C', JUUR, *a], capture_output=True, text=True).stdout.strip()


def muudetud(tee):
    kaust, en = os.path.split(tee)
    F = [os.path.join(kaust, f) for f in (['en.html'] if en == 'en.html' else ['index.html'])] + ([os.path.join(kaust, 'leht.js')] if os.path.exists(os.path.join(JUUR, kaust, 'leht.js')) else [])
    return datetime.date.today().isoformat() if git('status', '--porcelain', '--', *F) else git('log', '-1', '--format=%cs', '--', *F)


kaart = os.path.join(JUUR, 'sitemap.xml')
s = vana = open(kaart, encoding='utf-8').read()
s = re.sub(r'<loc>https://rebane\.tech/([^<]*)</loc>(?:<lastmod>[^<]*</lastmod>)?', lambda m: m[0].split('</loc>')[0] + '</loc>' + (lambda k: f'<lastmod>{k}</lastmod>' if k else '')(muudetud(m[1])), s)
if s != vana:
    open(kaart, 'w', encoding='utf-8').write(s)
    print('uuendatud sitemap.xml')

# Halduse SEO graafikud: iga lehe märk samast nimekirjast
MUUD = {'avaleht': '<path d="M4 4l5 4h6l5-4v9l-8 8-8-8z"/>', 'avaandmed': '<path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/>', 'taevaraud': '<path d="M12 2l2.600 6.600L21 9l-5 4.500L17.500 21 12 17l-5.500 4L8 13.500 3 9l6.400-.400z"/>', 'muu': '<path fill-rule="evenodd" d="M6 3h9l4 4v14H6zM9 11h7v2H9zm0 4h7v2H9z"/>'}
tee = os.path.join(SIIN, '../haldus/margid.js')
s = "'use strict';\n/* Lehtede märgid halduse SEO graafikutele. Kirjutab tooriistad/avaandmed/menyy.py */\nconst MARGID = { " + ', '.join(f"{k}: '{p}'" for k, p in [*((k, p) for k, _, p in LEHED), *MUUD.items()]) + ' };\n'
if not os.path.exists(tee) or open(tee, encoding='utf-8').read() != s:
    open(tee, 'w', encoding='utf-8').write(s)
    print('uuendatud haldus/margid.js')

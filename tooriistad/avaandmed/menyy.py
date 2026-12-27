"""Kirjutab avaandmete lehtede ühise menüü („Vaata ka" ja ülariba) kõigile lehtedele ühest nimekirjast.

Kasutus: python3 tooriistad/avaandmed/menyy.py   (pärast uue lehe lisamist siia nimekirja)
Pärast seda: node tooriistad/inglise/tee.mjs     (ingliskeelsed lehed)
"""
import os, re

SIIN = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed')
# kaardid ees, muud lehed järel
LEHED = [
    ('kodu', 'Kodu ümbrus', '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
    ('vanad', 'Vanad kaardid', '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM10.9 6.5h2.2v5l3.7 2.2-1.1 1.9-4.8-2.9z"/>'),
    ('fotod', 'Fotod õhust', '<path fill-rule="evenodd" d="M9 4h6l1.700 2.5H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2h3.300zm3 4.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 2.200a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z"/>'),
    ('maapind', 'Maapind', '<path fill-rule="evenodd" d="M1.500 17.500 9 5l4.200 7 2.300-3.500 7 9zM2 19.500h20V22H2zM9 9.200l-2.700 4.500 1.700-.7 1.300 1.300 1.700-1.700z"/>'),
    ('loomad', 'Loomad', '<path d="M12 11.5c-3 0-6 3.200-6 6 0 1.900 1.300 3 3 3 1.200 0 1.900-.5 3-.5s1.800.5 3 .5c1.700 0 3-1.100 3-3 0-2.800-3-6-6-6z"/><ellipse cx="4.5" cy="11.5" rx="2" ry="2.700"/><ellipse cx="8.800" cy="6.5" rx="2.100" ry="2.900"/><ellipse cx="15.200" cy="6.5" rx="2.100" ry="2.900"/><ellipse cx="19.5" cy="11.5" rx="2" ry="2.700"/>'),
    ('koolitee', 'Koolitee', '<path d="M12 4 1.5 9.5 12 15l8-4.2V17h2V9.5zM6 13.6V17c0 1.5 3 3 6 3s6-1.5 6-3v-3.4l-6 3.1z"/>'),
    ('meri', 'Keera merd', '<path d="M12 2.500l4.200 4.700h-2.700v4h-3v-4H7.800zM2 13.500c2.500 0 2.500-1.500 5-1.500s2.500 1.500 5 1.500 2.500-1.500 5-1.500 2.500 1.500 5 1.500V16c-2.500 0-2.500-1.500-5-1.500S14.500 16 12 16s-2.500-1.500-5-1.500S4.500 16 2 16zM2 18.500c2.500 0 2.500-1.500 5-1.500s2.500 1.500 5 1.500 2.500-1.500 5-1.500 2.500 1.500 5 1.500V21c-2.500 0-2.500-1.500-5-1.500S14.500 21 12 21s-2.500-1.500-5-1.500S4.500 21 2 21z"/>'),
    ('laadimine', 'Auto laadimine', '<path fill-rule="evenodd" d="M5 3h8a2 2 0 0 1 2 2v7h1a2 2 0 0 1 2 2v3.5a1 1 0 0 0 2 0V10.300l-2.700-2.700 1.300-1.300 2.900 2.900A1.700 1.700 0 0 1 22 10.400v7.100a3 3 0 0 1-6 0V14h-1v7H3V5a2 2 0 0 1 2-2zm5.300 3L5.700 12.300h2.700L7.600 17l4.700-6.300H9.600z"/>'),
    ('vesi', 'Kraanivesi', '<path d="M12 2.5s7 7.7 7 12.2a7 7 0 0 1-14 0C5 10.2 12 2.5 12 2.5z"/>'),
    ('suplus', 'Supluskohad', '<path d="M2 15.5c2.5 0 2.5-1.5 5-1.5s2.5 1.5 5 1.5 2.5-1.5 5-1.5 2.5 1.5 5 1.5V18c-2.5 0-2.5-1.5-5-1.5S14.5 18 12 18s-2.5-1.5-5-1.5S4.5 18 2 18zM2 20c2.5 0 2.5-1.5 5-1.5S9.5 20 12 20s2.5-1.5 5-1.5 2.5 1.5 5 1.5v2.3c-2.5 0-2.5-1.5-5-1.5s-2.5 1.5-5 1.5-2.5-1.5-5-1.5-2.5 1.5-5 1.5zM4.5 12.6l5-3.6-2.4-2.3 5-3 1.2 2-2.4 1.4 5.3 5.3c-1.7 0-2.3 1-4.2 1-2.2 0-2.6-1.5-5-1.5-1.1 0-1.8.3-2.5.7z"/><circle cx="17.5" cy="7.8" r="2.4"/>'),
    ('saared', 'Saared', '<path d="M2 19c2.5 0 2.5-1.5 5-1.5s2.5 1.5 5 1.5 2.5-1.5 5-1.5 2.5 1.5 5 1.5v2.5c-2.5 0-2.5-1.5-5-1.5s-2.5 1.5-5 1.5-2.5-1.5-5-1.5-2.5 1.5-5 1.5zM3.5 16.200C5.5 12.600 8.300 11 11 10.700L11 7.5H6.800L12 1.5l5.200 6H13v3.200c2.900.3 5.600 2 7.5 5.5-1.200-.3-1.900-.9-3.5-.9-2.5 0-2.5 1.5-5 1.5S9.5 15.300 7 15.300c-1.600 0-2.300.6-3.5.9z"/>'),
    ('parand', 'Pärand', '<path d="M4.3 5.7 5.9 4.1 12 10.2l6.1-6.1 1.6 1.6-6 6h-3.4zM9.7 13h4.6l2.2 9h-9z"/>'),
    ('kula', 'Küla lugu', '<path d="M11 6C9 4.5 6 4 2.5 4v14c3.5 0 6.5.5 8.5 2zm2 0c2-1.5 5-2 8.5-2v14c-3.5 0-6.5.5-8.5 2z"/>'),
    ('synnipaev', 'Sünnipäeva ilm', '<path d="M11 2h2v3h-2zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4zM2 11h3v2H2zm14.3-4.7 2.1-2.1 1.4 1.4-2.1 2.1zM12 7a5 5 0 0 0-4.9 4H7a4.5 4.5 0 0 0 0 9h10a4 4 0 0 0 .8-7.9A5 5 0 0 0 12 7z"/>'),
    ('elekter', 'Elektri hind', '<path d="M13.5 2 4 13.8h6.2L9 22l10-12.3h-6.7z"/>'),
    ('eksam', 'Sõidueksam', '<path fill-rule="evenodd" d="M4 11l2-5a2 2 0 0 1 2-1h8a2 2 0 0 1 2 1l2 5a2 2 0 0 1 1 2v5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-1H7v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a2 2 0 0 1 1-2zm2 0h12l-1-4H7z"/>'),
    ('hanked', 'Hankeradar', '<path fill-rule="evenodd" d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2h4a1 1 0 0 1 1 1v4H3V8a1 1 0 0 1 1-1zm2 0h4V5h-4zM3 14h7v2h4v-2h7v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>'),
]
svg = lambda p: f'<svg viewBox="0 0 24 24" aria-hidden="true">{p}</svg>'
KOIK = '<a href="../"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/></svg></i>Kõik lehed</a>'

KEEL = '<a class="keel" data-keel href="en.html" hreflang="en" lang="en" title="In English">EN</a>'
for k, nimi, _ in LEHED:
    tee = os.path.join(SIIN, k, 'index.html')
    if not os.path.exists(tee):
        print('puudub', k)
        continue
    s = vana = open(tee, encoding='utf-8').read()
    teised = ''.join(f'<a href="../{a}/" class="{a}"><i>{svg(p)}</i>{n}</a>' for a, n, p in LEHED if a != k) + KOIK
    s = re.sub(r'(<nav class="teised"[^>]*><h2>[^<]*</h2><div>).*?(</div>)', lambda m: m[1] + teised + m[2], s, flags=re.S)
    riba = '<a href="../">Avaandmed</a>' + ''.join(f'<a href="../{a}/"{" aria-current=page" if a == k else ""}>{n}</a>' for a, n, _ in LEHED) + KEEL
    s = re.sub(r'(<nav class="tee".*?</b></a>).*?(</nav>)', lambda m: m[1] + riba + m[2], s, flags=re.S)
    s = re.sub(r'(<div id="lehepea" class="lehepea">)(<a class="keel".*?</a>)?', lambda m: m[1] + KEEL, s)
    if s != vana:
        open(tee, 'w', encoding='utf-8').write(s)
        print('uuendatud', k)

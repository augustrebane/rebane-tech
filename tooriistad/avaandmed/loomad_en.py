"""Loomade ingliskeelsed nimed iNaturalistist: eestiavaandmed/loomad/nimed.en.json (GBIF-i number: nimi).

Kasutus: python3 tooriistad/avaandmed/loomad_en.py   (pärast loomad.py-d, umbes pool minutit)
"""
import json, os, time, urllib.error, urllib.parse, urllib.request

SIIN = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/loomad/')
L = {r[1]: k for k, r in json.load(open(SIIN + 'liigid.json', encoding='utf8')).items()}
N, p, kokku = {}, 0, 1
while p * 200 < kokku:
    p += 1
    q = urllib.parse.urlencode(dict(place_id=8265, taxon_id=1, locale='en', per_page=200, verifiable='true', page=p))
    for ootan in (20, 40, 60, 0):  # iNaturalist piirab päringute arvu
        try:
            with urllib.request.urlopen('https://api.inaturalist.org/v1/observations/species_counts?' + q, timeout=40) as r:
                j = json.load(r)
            break
        except urllib.error.HTTPError as e:
            if e.code != 429 or not ootan:
                raise
            time.sleep(ootan)
    kokku = j['total_results']
    for t in (r['taxon'] for r in j['results']):
        e = t.get('preferred_common_name') or t.get('english_common_name')
        if e and t['name'] in L:
            N[L[t['name']]] = e
    time.sleep(1.5)
BRITI = {'Moose': 'Elk', 'Harbor Seal': 'Common Seal', 'Arctic Loon': 'Black-throated Diver', 'Red-throated Loon': 'Red-throated Diver', 'Parasitic Jaeger': 'Arctic Skua', 'Common Merganser': 'Goosander', 'Horned Grebe': 'Slavonian Grebe'}  # briti nimed
json.dump({k: BRITI.get(v, v) for k, v in N.items()}, open(SIIN + 'nimed.en.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(N), 'nime,', len(L), 'liiki')

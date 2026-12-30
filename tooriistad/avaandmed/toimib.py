"""Kaks tervise lehte, mis näitavad pikka muutust: vaktsiin.json ja imikud.json. uuenda.py kutsub `statistika` kord nädalas.

Arvud annavad välja Tervise Arengu Instituut (NH01, NH11) ja Statistikaamet (RV043, RV106). Kõik on koondarvud, ühegi inimese andmeid siin ei ole.
"""
import json, os

from tervishoid import kirjuta, kysi, tabel

NAKKUS = '02Haigestumus/02Nakkushaigused/'
STAT = 'https://andmed.stat.ee/api/v1/et/stat/'
# Enne vaktsiini: registreeritud haiged kokku, ajavahemik ja vaktsineerimise algus. A. Jõgiste, A. Tamm, „Nakkushaiguste tõrje tulemusi Eestis" (Tallinn 2014), Terviseameti kodulehel. Lastehalvatus 1945–1957 aastate kaupa: Tervisekaitseinspektsioon, „Nakkus- ja parasiithaigused Eestis, 4. osa" (1998); 1958. aasta jääb välja, sest siis juba vaktsineeriti.
# Nimi, tabeli NH01 haiguse kood, tabeli NH11 haigus, haigeid kokku, esimene aasta, viimane aasta, laste vaktsineerimise algus.
ENNE = [('Leetrid', '(B05)', 'Leetrid, mumps, punetised', 196510, 1945, 1966, 1967), ('Mumps', '(B26)', 'Leetrid, mumps, punetised', 182138, 1953, 1980, 1981),
        ('Difteeria', '(A36)', 'Difteeria ja teetanus', 14974, 1919, 1939, 1945), ('Lastehalvatus', '(A80)', 'Poliomüeliit', 1555, 1945, 1957, 1958), ('Läkaköha', '(A37.0)', 'Läkaköha', 21932, 1945, 1956, 1957)]


def alles(kaust, nimi, votmed):
    """Vana faili read võrdluseks: uues ei tohi ükski vana rida puudu olla."""
    try:
        return {votmed(r) for r in json.load(open(os.path.join(kaust, nimi + '.json'), encoding='utf-8'))['read']}
    except (OSError, ValueError, KeyError):
        return set()


def vaktsiin(kaust):
    """Rida: [haigus, haigeid kokku enne vaktsiini, esimene aasta, viimane aasta, vaktsineerimise algus, [registreeritud juhte aastate kaupa alates `algus`], vaktsineeritud 2-aastaseid %]; holm: hõlmatuse aasta."""
    N = {n: {} for n, *_ in ENNE}
    for q, v in tabel(NAKKUS + 'NH01.px', Sugu=['Mehed ja naised'], Näitaja=['Absoluutarv'], Maakond=['Eesti kokku'], Nakkushaigus__RHK_10_=lambda t: t.endswith(tuple(k for _, k, *_ in ENNE))):
        N[next(n for n, k, *_ in ENNE if q[1].endswith(k))][int(q[0])] = v
    a, b = 2000, max(y for y, v in N['Läkaköha'].items() if v is not None)
    for n, d in N.items():
        if any(d.get(y) is None for y in range(a, b + 1)):      # null juhtu on tabelis kirjas arvuna 0
            raise RuntimeError(f'vaktsiin: {n} on mõne aasta kohta puudu')
    if min(N['Läkaköha'][y] for y in range(a, b + 1)) < 1 or sum(N['Leetrid'][y] for y in range(a, b + 1)) < 50:
        raise RuntimeError('vaktsiin: haigeid on kahtlaselt vähe')
    H, aasta = {}, ''
    for (y, _, h), v in tabel(NAKKUS + 'NH11.px', Aasta='viimane', Maakond=['Eesti kokku'], Haigus=lambda t: t in {r[2] for r in ENNE}):
        H[h] = v; aasta = y
    if len(H) < 4 or any(v is None or not 50 < v <= 100 for v in H.values()):
        raise RuntimeError(f'vaktsiin: hõlmatus ei klapi: {H}')
    kirjuta(kaust, 'vaktsiin', dict(kuni=str(b), algus=a, holm=aasta, read=[[n, kokku, y0, y1, alg, [round(N[n][y]) for y in range(a, b + 1)], H[h]] for n, _, h, kokku, y0, y1, alg in ENNE]), 5)


def stat(tabelinimi, **valik):
    """Statistikaameti tabel: {(koodid muutujate järjekorras): arv või None}. valik: muutuja -> koodid; ülejäänutest võtame kõik."""
    q = []
    for v in json.loads(kysi(STAT + tabelinimi))['variables']:
        w = valik.pop(v['code'], v['values'])
        if set(w) - set(v['values']):
            raise RuntimeError(f"{tabelinimi}: muutujal {v['code']} ei ole enam otsitud väärtust")
        q.append({'code': v['code'], 'selection': {'filter': 'item', 'values': list(w)}})
    if valik:
        raise RuntimeError(f'{tabelinimi}: muutujat {", ".join(valik)} ei ole')
    d = json.loads(kysi(STAT + tabelinimi, {'query': q, 'response': {'format': 'json'}}, 90))
    return {tuple(r['key']): None if r['values'][0] in ('..', '.', '-', '') else float(r['values'][0]) for r in d['data']}


def imikud(kaust):
    """Rida: [aasta, enne esimest sünnipäeva surnuid 1000 elussünni kohta, surnuid, sünde]. Aastaid, mille kohta andmeid ei ole, reas ei ole. maaratlus: aasta, millest alates on sünni määratlus teine."""
    S = stat('RV043.PX', Näitaja=['1', '2'], Sugu=['1']); E = stat('RV106.PX', Rahvus=['1'], Sugu=['1'])
    L = []
    for y in sorted({k[0] for k in S}):
        surnud, tuh, synnid = S[y, '1', '1'], S[y, '2', '1'], E.get((y, '1', '1'))
        if None in (surnud, tuh, synnid):
            continue
        if abs(surnud / synnid * 1000 - tuh) > .15:
            raise RuntimeError(f'imikud: {y}. aasta arvud ei klapi')
        L.append([int(y), round(tuh, 1), round(surnud), round(synnid)])
    if puudu := alles(kaust, 'imikud', lambda r: r[0]) - {r[0] for r in L}:
        raise RuntimeError(f'imikud: puuduvad aastad {sorted(puudu)}')
    kirjuta(kaust, 'imikud', dict(kuni=str(L[-1][0]), maaratlus=1992, read=L), 98)


def statistika(kaust):
    vead = []
    for f in (vaktsiin, imikud):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))

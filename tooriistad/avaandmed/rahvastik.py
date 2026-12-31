"""Omavalitsuste võrdlus lehele eestiavaandmed/rahvastik: tihedus, palk, töötus, haridus, vanus, korteri hind ja elamine.

Kasutus: python3 rahvastik.py arvud <andmete kaust>   (sama teeb uuenda.py kord nädalas; korterite hinnad loeb sama kausta failist hinnad.json)
         python3 rahvastik.py piirid                  (omavalitsuste piirid kausta eestiavaandmed/rahvastik, vaja ainult siis, kui piirid muutuvad; vajab shapely teeki)
Kuju: {seis, kuni, aeg: {...}, ov: [nimed], mk: [maakonna number], in: [elanikke], t: {teema: {v: [väärtus omavalitsuste kaupa], h: Harjumaa, m: mujal Eestis, e: Eesti, k: [maakonnad]}}, km: [pindala omavalitsuste kaupa, km²], maak: {in: [elanikke maakondade kaupa], km: [pindala]}}. Maakonnad on järjekorras MK, nende arvud on samadest tabelitest (korteri hinda maakonna kohta seal ei ole)
Osakaalud ja kahe rühma keskmised on meie arvutus: iga omavalitsus loeb nii palju, kui palju inimesi, maad või tehinguid arvu taga on.
"""
import datetime, json, os, re, sys, time, urllib.parse, urllib.request

U, SIIN = 'https://andmed.stat.ee/api/v1/et/stat/', os.path.dirname(os.path.abspath(__file__))
MK = ['Harju', 'Hiiu', 'Ida-Viru', 'Jõgeva', 'Järva', 'Lääne', 'Lääne-Viru', 'Põlva', 'Pärnu', 'Rapla', 'Saare', 'Tartu', 'Valga', 'Viljandi', 'Võru']


def kysi(url, keha=None):
    for k in range(4):
        try:
            p = {'User-Agent': 'avaandmete-uuendaja', **({'Content-Type': 'application/json'} if keha else {})}
            return json.load(urllib.request.urlopen(urllib.request.Request(url, json.dumps(keha).encode() if keha else None, p), timeout=90))
        except Exception:
            if k == 3: raise
            time.sleep(5 * 2**k)


class Tabel:
    """Statistikaameti tabel. valik: {tunnus: [koodid] või funktsioon(tabeli kirjeldus)}; nimetamata tunnusest võtame kõik."""
    def __init__(s, kood, **valik):
        s.kirjeldus = {v['code'].replace(' ', '_'): v for v in kysi(U + kood)['variables']}
        q = [{'code': v['code'], 'selection': {'filter': 'item', 'values': (f(v['values']) if callable(f := valik.get(k, list)) else f)}} for k, v in s.kirjeldus.items()]
        d = kysi(U + kood, {'query': q, 'response': {'format': 'json-stat2'}})
        s.id, s.n, s.w = [k.replace(' ', '_') for k in d['id']], d['size'], d['value']
        s.ix, s.silt = {}, {}
        for k in d['id']:
            c = d['dimension'][k]['category']; i = c['index']
            s.ix[k.replace(' ', '_')] = i if isinstance(i, dict) else {v: j for j, v in enumerate(i)}; s.silt[k.replace(' ', '_')] = c['label']
        s.koht = next(k for k in s.id if k == 'Elukoht' or 'aldusüksus' in k); s.kohad = {}
        nimed = [(re.sub(r'\s+', ' ', n.strip('. ')), c) for c, n in s.silt[s.koht].items()]      # terve omavalitsus on tabelis ees, sama nimega linn asustusüksusena loeb ainult siis, kui omavalitsust ei ole
        for n, c in nimed + [(n.replace(' asustusüksusena', ''), c) for n, c in nimed]: s.kohad.setdefault(n, c)

    def v(s, koht, **f):
        """Üks arv. Kui tabelis seda kohta ei ole, tuleb KeyError."""
        i, f = 0, {**f, s.koht: s.kohad[koht]}
        for k, n in zip(s.id, s.n): i = i * n + (s.ix[k][f[k]] if k in f else 0 if n == 1 else 1 / 0)
        return s.w[i] if isinstance(s.w, list) else s.w.get(str(i))


# Liitunud vallad: vanemates tabelites on nad eraldi, siis loeme nad kokku. Muidu paistaks Jõhvi vald 2025. aasta sügisel hüppeliselt kasvanud
LIITUNUD = {'Jõhvi vald': ['Toila vald']}


def arvud(kaust):
    # Aastast 2022 loeb Statistikaamet elanikke uue metoodika järgi, varasemaga võrreldes kahaneksid väikesed saared näiliselt kolmandiku võrra
    rahvas = Tabel('RV0291U', Aasta=lambda v: ['2022', v[-1]]); algus, nyyd = rahvas.silt['Aasta']
    piir = json.load(open(os.path.join(SIIN, '../../eestiavaandmed/rahvastik/piirid.json'), encoding='utf-8'))['mk']; ov, mk = sorted(piir), [piir[n] for n in sorted(piir)]
    if puudu := [n for n in ov if n not in rahvas.kohad]: raise RuntimeError('omavalitsuste nimed on muutunud, tee piirid uuesti: ' + ', '.join(puudu))
    EE, W, V, MAAK = 'Kogu Eesti', {}, {}, [f'{n.upper()} MAAKOND' for n in MK]
    if puudu := [n for n in MAAK if n not in rahvas.kohad]: raise RuntimeError('maakondade nimed on muutunud: ' + ', '.join(puudu))

    def lisa(teema, f):
        """f(koht) annab (lugeja, nimetaja, kordaja)."""
        r = {}
        for n in ov + [EE] + MAAK:
            osad = []
            for q in [n] + LIITUNUD.get(n, []):
                try: a, b, k = f(q)
                except KeyError: continue
                except TypeError:      # liitunud vallal uuemaid arve enam ei ole
                    if q == n: raise
                    continue
                if a is not None and b: osad.append((a, b, k))
            r[n] = (sum(o[0] for o in osad), sum(o[1] for o in osad), osad[0][2]) if osad else None
        V[teema] = r

    lisa('tihedus', lambda n: (rahvas.v(n, Aasta=nyyd, Näitaja='1'), rahvas.v(n, Aasta=nyyd, Näitaja='2'), 1))
    lisa('muutus', lambda n: ((rahvas.v(n, Aasta=nyyd, Näitaja='1') or 0) - rahvas.v(n, Aasta=algus, Näitaja='1'), rahvas.v(n, Aasta=algus, Näitaja='1'), 100))
    vanus = Tabel('RV0282U', Aasta=lambda v: v[-1:], Sugu=['1']); VR = vanus.silt['Vanuserühm']
    ryhm = lambda muster: [c for c, n in VR.items() if re.match(muster, n)]
    laps, eakas, too = ryhm(r'(0-4|5-9|10-14)$'), ryhm(r'(65-|7\d-|80-84|85 ja)'), ryhm(r'(1[5-9]|[2-5]\d|6[0-4])-'); assert (len(laps), len(eakas), len(too)) == (3, 5, 10), VR
    mitu = lambda n, L: sum(vanus.v(n, Vanuserühm=q) or 0 for q in L)
    lisa('lapsed', lambda n: (mitu(n, laps), vanus.v(n, Vanuserühm='1'), 100))
    lisa('eakad', lambda n: (mitu(n, eakas), vanus.v(n, Vanuserühm='1'), 100))
    tulu = Tabel('UA15', Aasta=lambda v: v[-1:], Sissetuleku_liik=['8'], Vanuserühm=['6'])
    lisa('tulu', lambda n: (tulu.v(n, Näitaja='2') / 12, tulu.v(n, Näitaja='1'), 1))
    toota = Tabel('TT065', Aasta=lambda v: v[-2:], Sugu=['1'], Vanuserühm=['1'])
    kuud = [(a, str(k)) for a in toota.silt['Aasta'] for k in range(1, 13) if toota.v(EE, Aasta=a, Kuu=str(k)) is not None][-12:]; assert len(kuud) == 12
    lisa('tootus', lambda n: (sum(toota.v(n, Aasta=a, Kuu=k) for a, k in kuud) / 12, mitu(n, too), 100))
    haridus = Tabel('RL21302', Sugu=['0'], Haridustase=['1', '13', '14', '15']); HV = [c for c, n in haridus.silt['Vanuserühm'].items() if re.match(r'(2[5-9]|[3-5]\d|6[0-4])-', n)]; assert len(HV) == 8
    lisa('haridus', lambda n: (sum(haridus.v(n, Vanuserühm=q, Haridustase=h) for q in HV for h in ('13', '14', '15')), sum(haridus.v(n, Vanuserühm=q, Haridustase='1') for q in HV), 100))
    kodu = Tabel('RL21803', Sugu=['1'], Vanuserühm=['1'], Eluruumi_tüüp_ja_kasutamise_alus=['1', '3'])
    lisa('eramu', lambda n: (kodu.v(n, Eluruumi_tüüp_ja_kasutamise_alus='3'), kodu.v(n, Eluruumi_tüüp_ja_kasutamise_alus='1'), 100))
    S = 'Isiku_seisund_leibkonnas_ja_perekonnas'; yksi = Tabel('RL21703', Sugu=['1'], Vanuserühm=['1', '2', '3', '4'], **{S: ['1', '10']})
    lisa('yksi', lambda n: (yksi.v(n, Vanuserühm='1', **{S: '10'}), yksi.v(n, Vanuserühm='1', **{S: '1'}) - sum(yksi.v(n, Vanuserühm=q, **{S: '1'}) for q in '234'), 100))
    hinnad = json.load(open(os.path.join(kaust, 'hinnad.json'), encoding='utf-8')); hk = hinnad['kov']      # rida: [tehinguid, mediaan €/m², …]; alla kümne tehinguga aastat ei näita
    lisa('hind', lambda n: (hk[n][0] * hk[n][1], hk[n][0], 1) if n in hk and hk[n][0] >= 10 else (None, 0, 1))

    if uued := [n for n, c in rahvas.kohad.items() if re.search(r' vald$', n) and rahvas.v(n, Aasta=algus, Näitaja='1') and not rahvas.v(n, Aasta=nyyd, Näitaja='1') and n not in sum(LIITUNUD.values(), [])]: raise RuntimeError('vallad on liitunud, täienda LIITUNUD: ' + ', '.join(uued))
    T = {}
    for t, r in V.items():
        koma = 0 if t in ('tulu', 'hind') else 1; puudu = [n for n in ov if not r[n]]
        if len(puudu) > (12 if t == 'hind' else 0): raise RuntimeError(f'{t}: arv puudub: {", ".join(puudu)}')
        kesk = lambda L: round(sum(r[n][0] for n in L if r[n]) / sum(r[n][1] for n in L if r[n]) * next(r[n][2] for n in L if r[n]), koma)
        T[t] = {'v': [round(r[n][0] / r[n][1] * r[n][2], koma) if r[n] else None for n in ov], 'h': kesk([n for n, k in zip(ov, mk) if k == 0]), 'm': kesk([n for n, k in zip(ov, mk) if k]), 'e': round(r[EE][0] / r[EE][1] * r[EE][2], koma) if r[EE] else kesk(ov)}
        if abs(kesk(ov) - T[t]['e']) > max(.4, abs(T[t]['e']) * .03): raise RuntimeError(f'{t}: omavalitsused kokku {kesk(ov)}, Eesti {T[t]["e"]}')
        T[t]['k'] = [round(r[n][0] / r[n][1] * r[n][2], koma) if r[n] else None for n in MAAK]
        if t != 'hind' and None in T[t]['k']: raise RuntimeError(f'{t}: maakonna arv puudub')
        if t == 'tulu': T[t]['aastas'] = [round(tulu.v(n, Näitaja='2') / tulu.v(n, Näitaja='1')) for n in [EE, *ov]]      # [Eesti, omavalitsused …], eurot aastas
        print(t.ljust(8), 'Harju', T[t]['h'], 'mujal', T[t]['m'], 'Eesti', T[t]['e'], 'puudu', puudu)
    kuu, arv = lambda q: f'{q[0]}-{int(q[1]):02d}', lambda n, q: rahvas.v(n, Aasta=nyyd, Näitaja=q)
    return dict(seis=datetime.date.today().isoformat(), kuni=kuu(kuud[-1]), aeg=dict(algus=int(algus), rahvas=int(nyyd), tulu=int(next(iter(tulu.silt['Aasta']))), tootus=[kuu(kuud[0]), kuu(kuud[-1])], hind=[hinnad['alates'], hinnad['kuni']]),
                ov=ov, mk=mk, **{'in': [arv(n, '1') for n in ov]}, km=[arv(n, '2') for n in ov], maak={'in': [arv(n, '1') for n in MAAK], 'km': [arv(n, '2') for n in MAAK]}, t=T)


def rahvastik(kaust):
    d = arvud(kaust)
    json.dump(d, open(os.path.join(kaust, 'rahvastik.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return len(d['ov'])


def piirid(siia):
    """Lihtsustatud piirid 100 meetri täpsusega (EPSG:3301, nullpunkt 360000, 6370000): esimene punkt ja edasi vahed. Naabrite ühine piir jääb ühine."""
    from shapely import coverage_simplify, unary_union
    from shapely.geometry import shape, MultiPolygon
    d = kysi('https://gsavalik.envir.ee/geoserver/ehak/ows?' + urllib.parse.urlencode({'service': 'WFS', 'version': '2.0.0', 'request': 'GetFeature', 'typeNames': 'ehak:omavalitsuste_piirid', 'outputFormat': 'application/json'}))
    K = sorted(((f['properties']['omavalitsus'], MK.index(f['properties']['maakond'].replace(' maakond', '')), shape(f['geometry'])) for f in d['features']), key=lambda k: k[0])
    osad = lambda g: sorted(getattr(g, 'geoms', [g]), key=lambda p: -p.area)
    G = coverage_simplify([MultiPolygon([p for i, p in enumerate(osad(g)) if not i or p.area > 3e6]) for _, _, g in K], 420)

    def joon(g):
        V = []
        for p in osad(g):
            P = [(round((x - 360000) / 100), round((y - 6370000) / 100)) for x, y in p.exterior.coords[:-1]]; P = [q for i, q in enumerate(P) if q != P[i - 1]]
            if len(P) > 2: V.append([v for i, q in enumerate(P) for v in ((q[0] - P[i - 1][0], q[1] - P[i - 1][1]) if i else q)])
        return V
    o = dict(mk={n: k for n, k, _ in K}, k={n: joon(g) for (n, _, _), g in zip(K, G)}, harju=joon(unary_union([g for (_, k, _), g in zip(K, G) if k == 0])))
    os.makedirs(os.path.dirname(siia), exist_ok=True); json.dump(o, open(siia, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(len(K), 'omavalitsust', sum(len(p) // 2 for q in o['k'].values() for p in q), 'punkti', os.path.getsize(siia) // 1024, 'KB')


if __name__ == '__main__':
    if sys.argv[1] == 'piirid': piirid(os.path.join(SIIN, '../../eestiavaandmed/rahvastik/piirid.json'))
    else: print(rahvastik(sys.argv[2]), 'omavalitsust')

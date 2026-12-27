"""Eluruumide ruutmeetrihinnad asustusüksuste ja Tallinna asumite kaupa: Maa- ja Ruumiamet, tehingute andmebaas.

Viimased 12 täiskuud. Amet näitab hinda ainult siis, kui tehinguid oli vähemalt viis; muidu jääb see ka siin tühjaks.
Kuju: {seis, alates, kuni, ajad, kov: {vald: rida}, koht: {"asula|vald": rida}, asum: {Tallinna asumi kood: rida}}, rida = [tehinguid, mediaan €/m², [mediaan maja ehitusaja järgi], majade mediaanhind €, majatehinguid, ajalugu, prognoos]
ajalugu = korteri mediaan €/m² igal aastal alates `lugu_alates`; prognoos = [[alumine, keskmine, ülemine] aasta, kahe ja kolme pärast], kui andmeid on piisavalt
"""
import concurrent.futures as C, datetime, json, math, os, urllib.parse, urllib.request

Q = 'https://statistika.kataster.ee/api/tehingud/'
AJAD = ['<1939', '1940-1970', '1971-1990', '1991-2000', '2001-2010', '2011-2015', '2016-2020', '2021-2025']  # sama jaotus mis ametil


def kysi(tee, **p):
    u = Q + tee + ('?' + urllib.parse.urlencode(p) if p else ''); viga = None
    for _ in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'avaandmed'}), timeout=60))
        except Exception as e: viga = e
    raise viga


def prognoosid(W, t):
    """W: kood -> {aasta: (tehinguid, mediaan)}, t: viimane aasta. Hind = silutud praegune tase + Eesti hinnatõus, mis läheb viimase kolme aasta omast pikaajalise juurde.

    Vahemik tuleb sellest, kui palju sama arvutus oleks alates 2010. aastast eksinud: 80% vigade laius, võrdselt üles ja alla.
    Alates 2010. aastast on hind peamiselt tõusnud; võrdne vahemik jätab ausalt alles ka languse.
    2008.–2009. aasta kriis (hind kukkus umbes poole võrra) on sellest väljas ja leht ütleb seda eraldi.
    """
    def riik(y):
        L = sorted((math.log(r[y][1] / r[y - 1][1]), min(r[y][0], r[y - 1][0])) for r in W.values() if y in r and y - 1 in r and min(r[y][0], r[y - 1][0]) >= 20); s = sum(w for _, w in L); c = 0
        for g, w in L:
            c += w
            if c >= s / 2: return g
        return 0
    G = {y: riik(y) for y in range(2005, t + 1)}

    def ette(r, a, h):
        x = math.log(r[a][1])
        if a - 1 in r and a - 2 in r:      # üksik aasta kõigub, eriti kui tehinguid on vähe
            w = r[a][0] / (r[a][0] + 30); x = w * x + (1 - w) * ((math.log(r[a - 1][1]) + math.log(r[a - 2][1]) + G[a - 1]) / 2 + G[a])
        K = [G[y] for y in range(max(2005, a - 2), a + 1)]; hiljuti = sum(K) / len(K); P = [G[y] for y in G if y <= a]; pikk = (5 * .05 + sum(P)) / (5 + len(P))
        return x + sum(.3 * .6 ** i * hiljuti + (1 - .3 * .6 ** i) * pikk for i in range(h))
    klass = lambda n: 0 if n < 60 else 1 if n < 200 else 2; V = {}
    for h in (1, 2, 3):
        for r in W.values():
            for a in range(2010, t + 1 - h):
                if a in r and a + h in r and r[a][0] >= 20 and r[a + h][0] >= 20: V.setdefault((h, klass(r[a][0])), []).append(math.log(r[a + h][1]) - ette(r, a, h))
    for v in V.values(): v.sort()
    q = lambda v, p: v[int(p * (len(v) - 1))]; O = {}
    for k, r in W.items():
        if t in r and t - 1 in r and t - 2 in r and r[t][0] >= 20: O[k] = [[round(math.exp(ette(r, t, h) + e)) for v in [V[h, klass(r[t][0])]] for e in ((q(v, .1) - q(v, .9)) / 2, 0, (q(v, .9) - q(v, .1)) / 2)] for h in (1, 2, 3)]
    return O, G, V


def hinnad():
    lopp = datetime.date.today().replace(day=1) - datetime.timedelta(days=20); lopp = lopp.replace(day=1)
    algus = (lopp.replace(day=1) - datetime.timedelta(days=330)).replace(day=1)
    aeg = dict(aastast=algus.year, kuust=algus.month, aastani=lopp.year, kuuni=lopp.month, piirkondId=0, tehinguLiik='', loikeAlt=0, loikeYlevalt=0, grupeeri='false')
    OV = {}
    for mk in kysi('filter/maakonnad'):
        for o in kysi('filter/omavalitsused', mkKood=mk['mkKood']): OV[o['ovKood']] = (o['ovNimi'], mk['mkKood'], o['ovTyyp'], o['parentOvKood'])
    with C.ThreadPoolExecutor(4) as P:
        A = {}  # asustusüksuse kood -> (nimi, vald, liik)
        for ov, L in P.map(lambda o: (o, kysi('filter/asumid', ovKood=o)), [k for k, v in OV.items() if v[2] != 'linnaosa']):
            for a in L: A[a['asumKood']] = (a['asumNimi'], ov, a['asumTyyp'])
        T = []
        for mk in {v[1] for v in OV.values()}:
            ovd = [k for k, v in OV.items() if v[1] == mk]; ko = [k for k, v in A.items() if v[1] in ovd]
            for liik in ('korteriomand', 'korterid_ehitusaasta', 'ehitise_liik'):
                T += [(liik, dict(aeg, mkKood=mk, ovKood=o, asumKood='')) for o in ovd]
                T += [(liik, dict(aeg, mkKood=mk, ovKood=','.join(sorted({A[k][1] for k in ko[i:i + 120]})), asumKood=','.join(ko[i:i + 120]))) for i in range(0, len(ko), 120)]
        R = {}
        def yks(t):
            liik, p = t; read = kysi('hinnad', statistikaLiik=liik, **p); return liik, p, read
        for liik, p, read in P.map(yks, T):
            uks = p['asumKood'] or p['ovKood']
            for r in read:
                k = r['geoKood'] or (uks if ',' not in uks else None)
                if k: R.setdefault(k, {}).setdefault(liik, {})[r['nimi'].strip()] = (r['arv'], float(r['yhikuHindMed'] or 0), float(r['hindMed'] or 0))
    # Ajalugu on failis; kui vahepeal on aasta täis saanud, küsime selle juurde
    F = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hinnalugu.json'))); Y = F['aastad']; W = {k: {y: (n, m) for y, n, m in zip(Y, *v) if m} for k, v in F['read'].items()}
    for y in range(Y[-1] + 1, lopp.year):
        U = [dict(p, asumKood=','.join(k for k in p['asumKood'].split(',') if k in W)) for l, p in T if l == 'korteriomand']; U = [p for p in U if p['asumKood'] or p['ovKood'] in OV]
        with C.ThreadPoolExecutor(4) as P:
            for p, read in P.map(lambda p: (p, kysi('hinnad', statistikaLiik='korteriomand', **dict(p, aastast=y, kuust=1, aastani=y, kuuni=12))), U):
                for r in read:
                    k = r['geoKood'] or p['asumKood'] or p['ovKood']
                    if r['nimi'].strip().upper() == 'KOKKU' and r['yhikuHindMed'] and k in W: W[k][y] = (r['arv'], float(r['yhikuHindMed']))
        Y.append(y)
    nyyd = lopp.year      # viimased 12 kuud loeme selle aasta hinnaks, mille sees nad lõpevad
    for k, v in R.items():
        y = next((q for n, q in v.get('korteriomand', {}).items() if n.upper() == 'KOKKU'), None)
        if k in W and y and y[1]: W[k][nyyd] = (y[0], y[1])
    ETTE, KASV, _ = prognoosid(W, nyyd)

    def rida(k):
        r = R.get(k, {}); K = r.get('korteriomand', {}); y = next((v for n, v in K.items() if n.lower().startswith(('kokku', 'kõik'))), (0, 0, 0)); E = r.get('korterid_ehitusaasta', {}); L = r.get('ehitise_liik', {}).get('Elamu', (0, 0, 0))
        z = [y[0], round(y[1]), [round(E.get(a, (0, 0))[1]) for a in AJAD], round(L[2]), L[0]] + ([[round(W[k].get(y, (0, 0))[1]) for y in Y], ETTE[k]] if k in ETTE else []); return z if z[1] or z[3] or any(z[2]) else None
    kov = {OV[k][0]: rida(k) for k in OV}; koht = {f"{n.split(',')[0]}|{OV[o][0]}": rida(k) for k, (n, o, l) in A.items() if l != 'asum'}; asum = {k.lstrip('A'): rida(k) for k, (n, o, l) in A.items() if l == 'asum'}
    puhas = lambda d: {k: v for k, v in sorted(d.items()) if v}
    if len(puhas(koht)) < 50 or not asum: raise RuntimeError('hinnad: andmeid on liiga vähe')
    return {'seis': datetime.date.today().isoformat(), 'alates': algus.strftime('%Y-%m'), 'kuni': lopp.strftime('%Y-%m'), 'ajad': AJAD, 'lugu_alates': Y[0], 'kov': puhas(kov), 'koht': puhas(koht), 'asum': puhas(asum)}


if __name__ == '__main__':
    import sys; d = hinnad(); json.dump(d, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print(len(d['kov']), len(d['koht']), len(d['asum']), d['alates'], d['kuni']); print(d['asum'].get('801'), d['kov'].get('Tartu linn'), list(d['koht'].items())[:6])

"""Eluruumide ruutmeetrihinnad asustusüksuste ja Tallinna asumite kaupa: Maa- ja Ruumiamet, tehingute andmebaas.

Viimased 12 täiskuud. Amet näitab hinda ainult siis, kui tehinguid oli vähemalt viis; muidu jääb see ka siin tühjaks.
Maja hind: kui külas või asumis oli aastas alla viie tehingu, võtame sama koha viimased kolm aastat (`maja3`). Terve valla hind ei sobi küla hinnaks, sest need erinevad kuni mitu korda.
Kuju: {seis, alates, kuni, ajad, maja3: {koht: {"asula|vald": [majade mediaanhind €, tehinguid]}, asum: {kood: sama}}, kov: {vald: rida}, koht: {"asula|vald": rida}, asum: {Tallinna asumi kood: rida}}, rida = [tehinguid, mediaan €/m², [mediaan maja ehitusaja järgi], majade mediaanhind €, majatehinguid, ajalugu]
ajalugu = korteri mediaan €/m² igal aastal alates `lugu_alates`; aasta, kus tehinguid oli alla LUGU_VAHIM, on 0, sest nii väheste tehingute mediaan kõigub juhuslikult
"""
import concurrent.futures as C, datetime, json, os, urllib.parse, urllib.request

Q = 'https://statistika.kataster.ee/api/tehingud/'
AJAD = ['<1939', '1940-1970', '1971-1990', '1991-2000', '2001-2010', '2011-2015', '2016-2020', '2021-2025', '2026 ...']  # sama jaotus mis ametil
LUGU_VAHIM = 20


def kysi(tee, **p):
    u = Q + tee + ('?' + urllib.parse.urlencode(p) if p else ''); viga = None
    for _ in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'avaandmed'}), timeout=60))
        except Exception as e: viga = e
    raise viga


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
        # majad kolme aasta kohta, ainult külad ja asumid; väiksemad kogused, sest pikema aja päring on ametil aeglasem
        for mk in {v[1] for v in OV.values()}:
            ko = [k for k, v in A.items() if OV[v[1]][1] == mk]
            T += [('maja3', dict(aeg, aastast=algus.year - 2, mkKood=mk, ovKood=','.join(sorted({A[k][1] for k in ko[i:i + 60]})), asumKood=','.join(ko[i:i + 60]))) for i in range(0, len(ko), 60)]
        R = {}
        def yks(t):
            liik, p = t; read = kysi('hinnad', statistikaLiik='ehitise_liik' if liik == 'maja3' else liik, **p); return liik, p, read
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
    def lugu(k, y):
        if k not in W or y[0] < LUGU_VAHIM: return None
        L = [round(m) if n >= LUGU_VAHIM else 0 for n, m in (W[k].get(a, (0, 0)) for a in Y)]; return L if sum(map(bool, L)) >= 3 else None

    def rida(k):
        r = R.get(k, {}); K = r.get('korteriomand', {}); y = next((v for n, v in K.items() if n.lower().startswith(('kokku', 'kõik'))), (0, 0, 0)); E = r.get('korterid_ehitusaasta', {}); L = r.get('ehitise_liik', {}).get('Elamu', (0, 0, 0))
        z = [y[0], round(y[1]), [round(E.get(a, (0, 0))[1]) for a in AJAD], round(L[2]), L[0]] + ([L] if (L := lugu(k, y)) else []); return z if z[1] or z[3] or any(z[2]) else None
    kov = {OV[k][0]: rida(k) for k in OV}; koht = {f"{n.split(',')[0]}|{OV[o][0]}": rida(k) for k, (n, o, l) in A.items() if l != 'asum'}; asum = {k.lstrip('A'): rida(k) for k, (n, o, l) in A.items() if l == 'asum'}
    def maja3(k):
        n, _, h = R.get(k, {}).get('maja3', {}).get('Elamu', (0, 0, 0)); return [round(h), n] if h and not (rida(k) or [0] * 4)[3] else None
    puhas = lambda d: {k: v for k, v in sorted(d.items()) if v}
    if len(puhas(koht)) < 50 or not asum: raise RuntimeError('hinnad: andmeid on liiga vähe')
    return {'seis': datetime.date.today().isoformat(), 'alates': algus.strftime('%Y-%m'), 'kuni': lopp.strftime('%Y-%m'), 'ajad': AJAD, 'lugu_alates': Y[0], 'maja3': {'koht': puhas({f"{n.split(',')[0]}|{OV[o][0]}": maja3(k) for k, (n, o, l) in A.items() if l != 'asum'}), 'asum': puhas({k.lstrip('A'): maja3(k) for k, (n, o, l) in A.items() if l == 'asum'})}, 'kov': puhas(kov), 'koht': puhas(koht), 'asum': puhas(asum)}


if __name__ == '__main__':
    import sys; d = hinnad(); json.dump(d, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print(len(d['kov']), len(d['koht']), len(d['asum']), d['alates'], d['kuni']); print(d['asum'].get('801'), d['kov'].get('Tartu linn'), list(d['koht'].items())[:6])

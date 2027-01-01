"""Raha lehtede andmed. uuenda.py kutsub kord nädalas funktsiooni `koik`; iga lehe kohta on oma funktsioon.

Allikad ja kasutustingimused: Statistikaamet (CC BY-SA 4.0), Euroopa Keskpanga intressistatistika, mille andmed annab Eesti Pank (vaba kasutus, allikas nimetada, arve mitte muuta),
Euroopa Komisjoni nafta nädalaülevaade (CC BY 4.0), Maksu- ja Tolliamet (CC BY-SA 3.0). Üksikisikuid ega füüsilisest isikust ettevõtjaid siin ei ole.
Kui allikas ei vasta või tulemus on liiga väike, tuleb viga ja vana fail jääb alles.
"""
import collections, csv, datetime, html, io, json, os, re, sys, urllib.request, zipfile

from tervishoid import TANA, kirjuta, kysi

PX = 'https://andmed.stat.ee/api/v1/et/stat/'
EKP = 'https://data-api.ecb.europa.eu/service/data/MIR/M.EE.B.A2C.A.R.A.2250.EUR.N?format=csvdata'      # uute eluasemelaenude keskmine intress Eestis, eurodes antud laenud
NAFTA = 'https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en'
EMTA = 'https://www.emta.ee/eraklient/amet-uudised-ja-kontakt/uudised-pressiinfo-statistika/statistika-ja-avaandmed'


def tabel(nimi, **valik):
    """Statistikaameti tabel: [({muutuja: tekst}, väärtus)]. valik: muutuja nimi (tühiku asemel alakriips) -> loend tekste või kontroll."""
    q, tekst = [], {}
    for v in json.loads(kysi(PX + nimi))['variables']:
        w = valik.pop(re.sub(r'\W', '_', v['code']), None)
        L = [(t, x) for t, x in zip(v['valueTexts'], v['values']) if w is None or (w(t) if callable(w) else t in w)]
        if not L:
            raise RuntimeError(f"{nimi}: muutujal {v['code']} ei ole enam otsitud väärtust")
        q.append({'code': v['code'], 'selection': {'filter': 'item', 'values': [x for _, x in L]}}); tekst[v['code']] = {x: t for t, x in L}
    if valik:
        raise RuntimeError(f'{nimi}: muutujat {", ".join(valik)} ei ole')
    r = json.loads(kysi(PX + nimi, {'query': q, 'response': {'format': 'json'}}, 120)); K = [c['code'] for c in r['columns'] if c['type'] != 'c']
    return [({c: tekst[c][x] for c, x in zip(K, d['key'])}, None if d['values'][0] in ('..', '-', '.', '...') else float(d['values'][0])) for d in r['data']]


def vana(kaust, nimi):
    try:
        return json.load(open(os.path.join(kaust, nimi + '.json'), encoding='utf-8'))
    except (OSError, ValueError):
        return {}


KUUD = ['Jaanuar', 'Veebruar', 'Märts', 'Aprill', 'Mai', 'Juuni', 'Juuli', 'August', 'September', 'Oktoober', 'November', 'Detsember']


def hinnad(kaust):
    """Tarbijahinnaindeks (IA002, 1997 = 100). Võrdleme igal aastal sama kuud: see on kõige uuem kuu, mille arv on olemas. Rida: [kaubagrupp, [indeks aastate kaupa]]."""
    H = {(q['Kaubagrupp'], int(q['Aasta']), KUUD.index(q['Kuu']) + 1): v for q, v in tabel('IA002') if v is not None}
    b, kuu = max((a, k) for g, a, k in H if g == 'Kokku'); A = range(min(a for _, a, _ in H), b + 1); L = [[g, [H.get((g, y, kuu)) for y in A]] for g in dict.fromkeys(g for g, _, _ in H)]
    if any(v is None for _, r in L for v in r):
        raise RuntimeError('tarbijahind: mõni aasta on puudu')
    kirjuta(kaust, 'tarbijahind', dict(kuni=f'{b}-{kuu:02d}', algus=A[0], kuu=kuu, read=L), 10)


# Toidu hinnaindeks Eurostatis (ECOICOP 2): mille järgi viimasest päris hinnast edasi arvutada
TOIDU_INDEKS = dict(leib='CP01113', sai='CP01113', piim='CP01142', voi='CP01152', juust='CP01145', munad='CP01148', kana='CP011224', siga='CP011222', kartul='CP01175', oun='CP01163', jahu='CP01112', suhkur='CP01181')


def toiduhinnad(kaust):
    """Kaheteistkümne toidu hind aastate kaupa. 1996–2007: LE13 (perede ostuhind), 2016–2025: Eesti Konjunktuuriinstituut (kauplused.xlsx), 2008–2015 nende vahele arvutatud hinnaindeksiga prc_hicp_aind.
    Need read on failis juba olemas ja ei muutu. Siin lisandub kord aastas uus aasta: viimane hind korda hinnaindeksi muutus (arvutatud), palk tabelist PA103."""
    d = vana(kaust, 'toiduhinnad'); y = d['algus'] + len(d['palk'])
    if y < TANA.year:
        palk = [v for q, v in tabel('PA103', Näitaja=['Keskmine brutokuupalk, eurot'], Tegevusala=['Kokku – kõik tegevusalad']) if q['Vaatlusperiood'] == str(y)]
        j = json.loads(kysi('https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_ainr?geo=EE&unit=INX_A_AVG&lang=EN' + ''.join(f'&time={t}' for t in (y - 1, y)) + ''.join(f'&coicop18={k}' for k in sorted(set(TOIDU_INDEKS.values())))))
        aeg, kood = (j['dimension'][k]['category']['index'] for k in ('time', 'coicop18')); I = {(k, t): j['value'].get(str(i * len(aeg) + n)) for k, i in kood.items() for t, n in aeg.items()}
        if palk and palk[0] and all(I.get((k, str(t))) for k in TOIDU_INDEKS.values() for t in (y - 1, y)):
            for k, L in d['read']:
                L.append(round(L[-1] * I[TOIDU_INDEKS[k], str(y)] / I[TOIDU_INDEKS[k], str(y - 1)], 2))
            d['palk'].append(round(palk[0])); d['arvutatud'].append(y); d['kuni'] = str(y)
    d.pop('seis', None); kirjuta(kaust, 'toiduhinnad', d, 12)


def riigiraha(kaust):
    """Valitsemissektori kulud (RR056), miljonit eurot. Rida: [valdkonna number, [kulu aastate kaupa]]; „07“ on valdkond ja „07.3“ selle osa. kokku: kõik kulud."""
    T = collections.defaultdict(dict)
    for q, v in tabel('RR056', Sektor=lambda t: t.startswith('S.13 '), Näitaja=['Kulud kokku']):
        T[q['Valitsemisfunktsioon'].split(' ')[0]][int(q['Aasta'])] = v
    A = sorted(y for y, v in T['Kokku'].items() if v); rida = lambda d: [None if d.get(y) is None else round(d[y], 1) for y in A]; K = rida(T.pop('Kokku'))
    if A != list(range(A[0], A[-1] + 1)) or any(T[f'{i:02d}'].get(y) is None for i in range(1, 11) for y in A):
        raise RuntimeError('riigiraha: mõni aasta või valdkond on puudu')
    kirjuta(kaust, 'riigiraha', dict(kuni=str(A[-1]), algus=A[0], kokku=K, read=[[f, rida(d)] for f, d in sorted(T.items())]), 60)


def briti(t):
    """Ameti nimi Briti kirjapildis: ingliskeelne leht on terves ulatuses Briti inglise keeles."""
    return re.sub(r'(?<=rgan)iz(?=ation)', 'is', re.sub(r'\bprogram\b', 'programme', t)).replace("'", '’')


def ametid(kaust):
    """Keskmine brutotunnitasu ameti järgi (PA633, oktoober iga nelja aasta järel), kõige uuem uuring. Rida: [amet, kõik, mehed, naised, töötajaid täistööajale taandatult, ameti ingliskeelne nimi]. Pearühmi („Juhid“) ei võta, ainult täpsed ametid."""
    m, en = ({v['code']: v for v in json.loads(kysi(u + 'PA633'))['variables']} for u in (PX, PX.replace('/et/', '/en/'))); m, en = m['Ametiala'], next(v for v in en.values() if 'OC1' in v['values'])
    PEA = {t for x, t in zip(m['values'], m['valueTexts']) if re.fullmatch(r'OC\d', x)}; EN = dict(zip(en['values'], en['valueTexts'])); EN = {t: EN[x] for x, t in zip(m['values'], m['valueTexts'])}
    T = collections.defaultdict(lambda: collections.defaultdict(dict))
    for q, v in tabel('PA633', Näitaja=lambda t: t.startswith(('Keskmine bruto', 'Töötajate'))):
        if v is not None and q['Ametiala'] not in PEA:
            T[q['Vaatlusperiood']][q['Ametiala']][q['Näitaja'][0], q['Sugu']] = v
    aasta = max(a for a, d in T.items() if len(d) >= 250); KOIK = 'Mehed ja naised'
    L = [[n, d['K', KOIK], d.get(('K', 'Mehed')), d.get(('K', 'Naised')), round(d['T', KOIK]) if ('T', KOIK) in d else None, briti(EN[n])] for n, d in T[aasta].items() if ('K', KOIK) in d]
    kirjuta(kaust, 'ametid', dict(kuni=aasta, read=sorted(L, key=lambda r: r[1])), 250)


def kodulaen(kaust):
    """Eestis sõlmitud uute eluasemelaenude keskmine intress kuude kaupa, protsenti aastas. Võtame viimase osa, kus ükski kuu ei ole puudu, alates jaanuarist."""
    V = {r['TIME_PERIOD']: r['OBS_VALUE'] for r in csv.DictReader(io.StringIO(kysi(EKP)))}; b = max(k for k, v in V.items() if v); K, k = [], b
    while V.get(k):
        K.append(k); y, m = map(int, k.split('-')); k = f'{y - (m == 1)}-{m - 1 or 12:02d}'
    a = min(k for k in K if k.endswith('-01')); K = sorted(k for k in K if k >= a)
    kirjuta(kaust, 'kodulaen', dict(kuni=b, algus=a, read=[float(V[k]) for k in K]), 200)


def leht_xlsx(z, nimi):
    """Tabeli lehe read: {veerg: väärtus}. Ilma lisapaketita, sest GitHubi töös neid ei ole."""
    wb = z.read('xl/workbook.xml').decode(); rid = re.search(rf'<sheet name="{re.escape(nimi)}"[^>]*r:id="(\w+)"', wb)[1]; tee = re.search(rf'<Relationship [^>]*?Id="{rid}"[^>]*>', z.read('xl/_rels/workbook.xml.rels').decode())[0]
    S = [html.unescape(''.join(re.findall(r'<t[^>]*>([^<]*)</t>', x))) for x in re.findall(r'<si>(.*?)</si>', z.read('xl/sharedStrings.xml').decode(), re.S)]
    for r in re.finditer(r'<row [^>]*>(.*?)</row>', z.read('xl/' + re.search(r'Target="([^"]+)"', tee)[1]).decode(), re.S):
        yield {v: S[int(x)] if 't="s"' in a else x for v, a, x in re.findall(r'<c r="([A-Z]+)\d+"([^>]*)>(?:<f[^>]*?(?:/>|>.*?</f>))?<v>([^<]*)</v>', r[1])}


def kytus(kaust):
    """Bensiini 95 ja diislikütuse keskmine hind Eestis nädalate kaupa, eurot 1000 liitri kohta. Rida: [kuupäev, bensiin, diislikütus, bensiin ilma maksudeta, diislikütus ilma maksudeta]."""
    if (TANA - datetime.date.fromisoformat(vana(kaust, 'kytus').get('kuni', '2000-01-01'))).days < 7:
        return print('kytus: uut nädalat veel ei ole')
    m = re.search(r'href="(/document/download/[^"]*Prices_History[^"]*\.xlsx)"', html.unescape(kysi(NAFTA)))
    if not m:
        raise RuntimeError('kytus: hindade ajaloo faili linki ei leidnud')
    z = zipfile.ZipFile(io.BytesIO(lae('https://energy.ec.europa.eu' + m[1]))); F = collections.defaultdict(lambda: [None] * 4)
    for j, (leht, on) in enumerate((('Prices with taxes', 'with_tax'), ('Prices wo taxes', 'wo_tax'))):
        veerg = {}
        for r in leht_xlsx(z, leht):
            for v, x in r.items():
                n = re.fullmatch(rf'EE_price_{on}_(euro95|diesel)', x)
                if n: veerg[n[1]] = v
            if len(veerg) == 2 and re.fullmatch(r'\d{5}', r.get('A', '')):
                k = (datetime.date(1899, 12, 30) + datetime.timedelta(int(r['A']))).isoformat()
                for i, n in enumerate(('euro95', 'diesel')):
                    if re.fullmatch(r'[\d.]+(E\+?\d+)?', r.get(veerg[n], '')): F[k][j * 2 + i] = round(float(r[veerg[n]]))
    L = [[k, *v] for k, v in sorted(F.items()) if v[0] and v[1]]
    if any(not 300 < x < 4000 for r in L for x in r[1:3]):
        raise RuntimeError('kytus: hind ei ole usutav')
    kirjuta(kaust, 'kytus', dict(kuni=L[-1][0], read=L), 1000)


def lae(url, aeg=180):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'avaandmete-uuendaja'}), timeout=aeg) as v:
        return v.read()


# Ettevõtete tuttavamad nimed; ülejäänud nimed teeme reegli järgi (ilma „AS“ ja „OÜ“, sõnad suure algustähega)
FIRMA = {'PHILIP MORRIS EESTI OÜ': 'Philip Morris', 'AKTSIASELTS A. LE COQ': 'A. Le Coq', 'PETROIL PVTK, OÜ': 'Petroil PVTK', 'WISE PAYMENTS LIMITED EESTI FILIAAL': 'Wise', 'AMAZON WEB SERVICES EMEA SARL EESTI FILIAAL': 'Amazon Web Services', 'COOP EESTI KESKÜHISTU': 'Coop Eesti',
         'SAKU ÕLLETEHASE AS': 'Saku Õlletehas', 'KÜHNE + NAGEL IT SERVICE CENTRE AS': 'Kühne + Nagel IT', 'SWEDBANK AB EESTI FILIAAL': 'Swedbank AB filiaal', 'NORDEA BANK ABP EESTI FILIAAL': 'Nordea filiaal', 'MICROSOFT DEVELOPMENT CENTER ESTONIA OÜ': 'Microsoft', 'VKG OIL AS': 'VKG Oil',
         'HT LAEVATEENINDUS, OÜ': 'HT Laevateenindus', 'RIMI EESTI FOOD AS': 'Rimi', 'OÜ VIA 3L': 'Via 3L', 'AKTSIASELTS IDA-TALLINNA KESKHAIGLA': 'Ida-Tallinna Keskhaigla'}


def firma(n):
    if n in FIRMA:
        return FIRMA[n]
    n = re.sub(r' (EESTI|ESTONIA)$', '', re.sub(r'\s+', ' ', re.sub(r'\b(AS|OÜ|AKTSIASELTS|OSAÜHING)\b', '', n).replace(',', ' ')).strip())
    return re.sub(r'[^\W\d_]{4,}', lambda m: m[0].title(), n)


def maksud(kaust):
    """Suurimad maksumaksjad, ainult äriühingud. Summeerime uusima aasta kvartalid, mille arvud on olemas. Rida: [ettevõte, riiklikud maksud, tööjõumaksud ja käive (miljonit eurot), tegevusala, töötajaid viimases kvartalis].
    Fail on 65 MB, seepärast loeme enne ainult esimese rea: kui andmete seis on sama mis meil, siis jätame ülejäänu laadimata."""
    m = re.search(r'href="([^"]*tasutud_maksud_kaesolev_aasta\.csv)"', html.unescape(kysi(EMTA)))
    if not m:
        raise RuntimeError('maksud: faili linki ei leidnud')
    kv = ('I', 'II', 'III', 'IV'); arv = lambda v: float((v or '0').replace(' ', '').replace(',', '.') or 0); Q, S, on = collections.defaultdict(list), collections.defaultdict(lambda: [0] * 4), None
    with urllib.request.urlopen(urllib.request.Request(m[1], headers={'User-Agent': 'avaandmete-uuendaja'}), timeout=180) as v:
        for x in csv.DictReader(io.TextIOWrapper(v, 'utf-8-sig')):
            if on is None:
                on = '-'.join(reversed(x['Andmete seis'].split('.')))
                if on == vana(kaust, 'maksud').get('kuupaev'):
                    return print('maksud: allikas ei ole muutunud')
            if x['Liik'] == 'Äriühing':
                R = [[arv(x[f'{n} {k} kv']) for k in kv] for n in ('Riiklikud maksud', 'Tööjõumaksud', 'Käive', 'Töötajate arv')]; s = S[x['Aasta']]
                for i in range(4): s[i] += R[0][i]
                if sum(R[0]) > 2e6 or sum(R[1]) > 1e6 or x['Aasta'] not in Q: Q[x['Aasta']].append((x['Nimi'], x['Tegevusala'], R))
    aasta = max(a for a, s in S.items() if s[0] > 1e8); n = max(i for i in range(4) if S[aasta][i] > 1e8) + 1; mln = lambda v: round(sum(v[:n]) / 1e6, 1)
    P = [(sum(R[0][:n]), sum(R[1][:n]), nimi, ala, R) for nimi, ala, R in Q[aasta]]; top = {q[2]: q for i in (0, 1) for q in sorted(P, key=lambda q: -q[i])[:48]}
    L = [[firma(nimi), mln(R[0]), mln(R[1]), mln(R[2]), ala.split(';')[0].capitalize(), round(R[3][n - 1])] for _, _, nimi, ala, R in sorted(top.values(), key=lambda q: -q[0])]
    if len({r[0] for r in L}) < len(L):
        raise RuntimeError('maksud: kahel ettevõttel on sama lühike nimi')
    kirjuta(kaust, 'maksud', dict(kuni=f'{aasta}-{n * 3:02d}', kuupaev=on, kvartaleid=n, read=L), 50)


def koik(kaust):
    """Kõik raha lehed; ühe allika viga ei peata teisi."""
    vead = []
    for f in (hinnad, toiduhinnad, riigiraha, ametid, kodulaen, kytus, maksud):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('; '.join(vead))


if __name__ == '__main__':
    # python3 raha.py <kaust> [funktsioon]
    (globals()[sys.argv[2]] if len(sys.argv) > 2 else koik)(sys.argv[1])

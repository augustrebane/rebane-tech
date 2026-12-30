"""Pärandkultuuri kaardi andmed: eestiavaandmed/parand/{kaart,nimed}.json ja lood/<ruut>.json.

Kasutus: python3 tooriistad/avaandmed/parand.py [vahemälu kaust]
Allikas: EELIS (Eesti looduse infosüsteem), Keskkonnaagentuur, CC BY 4.0. Andmed muutuvad harva, seega käivitatakse käsitsi.
Inventeerija nime ei võeta ja jutustajate nimed („(A. Tamm, 74)") jäetakse lugudest välja.
"""
import collections, datetime, json, os, re, shutil, sys, urllib.request

WFS = 'https://gsavalik.envir.ee/geoserver/eelis/ows?service=WFS&version=2.0.0&request=GetFeature&outputFormat=application/json&typeNames=eelis:'
SIIA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/parand')
MALU = sys.argv[1] if len(sys.argv) > 1 else ''
RUUT = 20000
# Rühm: liigi nime järgi, esimene sobiv loeb
RYHMAD = [
    ('Sõda ja nõukogude aeg', r'sõjal|okupatsioon|metsaven|kaitselii|pelgupai|nl ajast'),
    ('Pärimus ja pühapaigad', r'pärimus|hiie-|hiied|ristipuu|kultuse|kalme|haua|hauad|kabeli|tsässon|surnuai|rituaal|ristimä|essütaja|linnuse|muinas|kivirist|kalmist|mälestuskivi|traditsioon|ajaloosündm|lokulaua'),
    ('Mõisate hooned ja pargid', r'mõis|moonaka'),
    ('Kool, kõrts ja pood', r'kool(?!me)|poed|vallamaj|kõrts|rahvamaj|seltsimaj|pritsi|laada|ravits|spordi|vaeste|köstri|kiige|ühistegev|posti'),
    ('Veskid ja töökojad', r'veski|ahjud|tööst|meierei|sepi|turba|karjäär|paemur|piirituse|tõrva|miili|põlevkivi|klaasik|käbi|kuivatid|magasi|elektri|laevae|kiviraid|raua-|vaigu|linaleo|jahi|määratlemata tootmis'),
    ('Teed, sillad ja piirid', r'tee(d|täh|raj)|jalgraja|sil(d|la)|raudtee|piirimär|geodeet|meremär|ülekäi|tulevalve|koolme|parve|lautri'),
    ('Mets', r'mets|puist|põlispuu|vahtkon|taimla|kultuurid|kollekts|laudsipuu|pargid|kvartal'),
    ('Talud ja külad', r'talu|maaparand|asund|autasu|rehiela|sauna|vabadiku|küün|kivi?aia|tarad|keld|kaevu|laudad|küla|maja|õuepuu|korst|värava|viljapuu|köö[kg]|püstko|maakoj|paadikuur|karjamets|asulakoh|aleviljel|kiviragu|aidad'),
    ('Vanad nimed ja muu', r''),
]
LOODUS = {'üksikpuu': 'Kaitsealune puu', 'rändrahn': 'Kaitsealune rändrahn', 'puuderühm, salu': 'Kaitsealune puuderühm', 'allee': 'Kaitsealune allee'}
SEISUND = [('hästi või väga', 1), ('50-90', 2), ('20-50', 3), ('alla 20', 4), ('märgid', 5), ('Hävinud', 6)]


def lae(kiht, nimi):
    tee = os.path.join(MALU, nimi) if MALU else ''
    if not tee or not os.path.exists(tee):
        with urllib.request.urlopen(WFS + kiht, timeout=300) as v:
            b = v.read()
        if not tee:
            return json.loads(b)['features']
        open(tee, 'wb').write(b)
    return json.load(open(tee, encoding='utf-8'))['features']


def keskkoht(g):
    """Punkt ise, joone keskmine tipp või pinna raskuskeskme lähend."""
    c = g['coordinates']
    if g['type'] == 'Point':
        return c[:2]
    while isinstance(c[0][0], list):
        c = max(c, key=len)
    if g['type'].endswith('LineString'):
        return c[len(c) // 2][:2]
    return [sum(p[i] for p in c) / len(c) for i in (0, 1)]


N = r'[A-ZÕÄÖÜŠŽ]'
S = r'[A-ZÕÄÖÜŠŽ][a-zõäöüšž]+(?:-[A-ZÕÄÖÜŠŽ][a-zõäöüšž]+)?'
JUTUSTAJA = re.compile('|'.join([
    rf'\s*\(\s*{N}[^()]*,\s*\d\d\b(?![.\d])[^()]*\)',                      # (A. Tamm, 74)
    rf'\s*\(\s*(?:{N}[-.,]*\s*){{1,3}}{S}[^(),;\d]{{0,40}}(?:\([^()]*)?\)',      # (A. Tamm)
    rf'\s*\(\s*{S}\s+{S}(?:[^(),;\d]{{0,30}}talust|,? \d\d a[^()]*|, endine[^()]*|\s*\([^()]*)?\)']))   # (Anne Tamm)
TEATAJA = re.compile(rf'\s*(?:Teataja\w*(?: ja foto)?|Foto:?|Info(?:rmant)?|Andmed|Jutustaja\w*|Rääki(?:s|nud))\s*:?\s+(?:andis\s+)?(?:(?:{N}\.\s*)+{S}|{S}\s+{S})(?:,\s*\d+)?\.?')
KAARDISTAJA = re.compile(rf'\b(Kaardista|Avasta)(?:nud|tud)\s+(?:{N}\.\s*)+{S}(?:\s+ja\s+(?:{N}\.\s*)+{S})*(?:\s+poolt)?')      # „Kaardistanud A. Tamm 2025.“ → „Kaardistatud 2025.“
MARK = re.compile(r'\+?\d{7,8}\b(?=.*tel)|[\w.]+@[\w.]+|tel(?:efon)?\.?:?\s*\+?[\d ]{6,}', re.I)


def puhas(s):
    s = re.sub(r'\s+', ' ', (s or '').replace('_x000D_', ' ')).strip(); suur = s[:1].isupper()
    s = MARK.sub('', TEATAJA.sub('', JUTUSTAJA.sub('', KAARDISTAJA.sub(r'\1tud', s))))
    s = re.sub(r'\s+([.,;])', r'\1', s).replace('..', '.').strip(' ;,')
    s = s[:1].upper() + s[1:] if suur else s
    return s if re.search(r'\w{2}', s) and not re.fullmatch(r'(?i)vt\.? ?(foto|pilt)\w*\.?', s) else ''      # „Vt. foto“: fotot meil ei ole


def nimeks(s):
    s = re.sub(r'\s+', ' ', s or '').strip(' ;,')
    return re.sub(r'(?<=\w) e\. ', ' ehk ', re.sub(r'[;,]\s*\(', ' (', s))


def main():
    tyybid, ruudud, liik = {}, collections.defaultdict(list), collections.Counter()
    R = [r[0] for r in RYHMAD] + ['Kaitse all puud ja kivid']

    def tyyp(t, r=None):
        if t not in tyybid:
            if r is None:
                r = next(i for i, (_, m) in enumerate(RYHMAD) if re.search(m, t.lower()))
            tyybid[t] = len(tyybid), r
        return tyybid[t][0]

    def lisa(f, t, nimi, kus, seis, lugu, mark):
        if not f['geometry'] or not nimi:
            return
        x, y = map(round, keskkoht(f['geometry']))
        if not (360000 < x < 745000 and 6370000 < y < 6640000):
            return
        ruudud[f'{x // RUUT}-{y // RUUT}'].append((x % RUUT, y % RUUT, t, (1 if lugu else 0) + (2 if seis == 6 else 0), f['properties']['id'], nimi, kus, seis, lugu, mark))
    for f in lae('pk_objekt_metsas', 'pk.json'):
        p = f['properties']
        seis = next((n for s, n in SEISUND if s in (p['seisund'] or '')), 0)
        t = re.sub(r'\s*\((võimalike)\)\s*', ' ', p['tyyp'] or 'Määratlemata objekt').replace(' e. ', ' ehk ')
        lisa(f, tyyp(t), nimeks(p['nimi']), ', '.join(x for x in (p['kyla'], p['vald']) if x), seis, puhas(p['parimused']), puhas(p['markused']))
    for f in lae('kr_yksikobjektid', 'yo.json'):
        p = f['properties']
        t = re.sub(r'\s*\(.*', '', p['tyyp'] or '')
        lisa(f, tyyp(LOODUS.get(t, 'Kaitsealune loodusobjekt'), len(RYHMAD)), nimeks(p['nimi']), '', 0, '', '')

    j = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    shutil.rmtree(os.path.join(SIIA, 'lood'), ignore_errors=True)
    os.makedirs(os.path.join(SIIA, 'lood'))
    kaart, nimed = {}, []
    for k in sorted(ruudud):
        L = sorted(ruudud[k], key=lambda r: (r[0] // 2000, r[1], r[4]))
        kaart[k] = [v for r in L for v in r[:4]]
        nimed += [r[5] for r in L]
        with open(os.path.join(SIIA, 'lood', k + '.json'), 'w', encoding='utf-8') as v:
            v.write('[' + ',\n'.join(j(list(r[4:])) for r in L) + ']\n')
    T = [[t, r] for t, (_, r) in sorted(tyybid.items(), key=lambda q: q[1][0])]
    open(os.path.join(SIIA, 'kaart.json'), 'w', encoding='utf-8').write('{"seis":"%s","ruut":%d,"liigid":%s,"ryhmad":%s,"p":{\n%s\n}}\n' % (datetime.date.today(), RUUT, j(T), j(R), ',\n'.join(f'"{k}":{j(v)}' for k, v in kaart.items())))
    open(os.path.join(SIIA, 'nimed.json'), 'w', encoding='utf-8').write(j(nimed) + '\n')
    for i, r in enumerate(R):
        print(r, sum(len([1 for q in L if T[q[2]][1] == i]) for L in ruudud.values()), '|', '; '.join(t for t, g in T if g == i))
    print(len(nimed), 'objekti,', sum(1 for L in ruudud.values() for q in L if q[8]), 'looga,', len(ruudud), 'ruutu')


if __name__ == '__main__':
    main()

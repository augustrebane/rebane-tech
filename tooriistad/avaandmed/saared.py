"""Eesti saared Keskkonnaagentuuri registrist lehele „Saared": eestiavaandmed/saared/saared.json

Kasutus: python3 tooriistad/avaandmed/saared.py
Rida: [kood, x, y, pindala hektarites, nimi, rühm, muud nimed, kõrgus, asukoht, kirjeldus, seis]; seis: 0 olemas, 1 kadunud, 2 teise saarega liitunud, 3 mandriga liitunud.
"""
import collections, json, os, re, urllib.request

API = 'https://keskkonnaandmed.envir.ee/f_saared?limit=5000&keht_staatus=eq.'
SIIA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/saared/saared.json')
SEIS = {None: 0, 'Kadunud': 1, 'Teise saarega liitunud': 2, 'Mandriga liitunud': 3}
SUUND = {'N': 'põhja', 'S': 'lõuna', 'E': 'ida', 'W': 'lääne', 'NE': 'kirde', 'NW': 'loode', 'SE': 'kagu', 'SW': 'edela'}


def hangi(s):
    with urllib.request.urlopen(API + s, timeout=60) as r:
        return json.load(r)


def lugu(t):
    """Registri lühendid lahti, viited paberkaardile maha."""
    t = re.sub(r'\s*Kaardil:\s*[IVX]+[a-z]?(?:,\s*[IVX]+[a-z]?)*\.?', '', t or '')
    t = re.sub(r'\b([NS][EW]?|[EW])\s*-{1,2}\s*([NS][EW]?|[EW])\b', lambda m: f'\x01{SUUND[m[1]]}-{SUUND[m[2]]}', t)  # \x01: siin asendasime suuna, lause alguses läheb see suure tähega
    t = re.sub(r'\bNr\.\s*', 'nr ', t.replace('km2', 'km²').replace('m3', 'm³').replace('--', '–'))
    t = re.sub(r';?\s*\(?\bLK\b\)?', lambda m: ')' if m[0].endswith(')') and '(' not in m[0] else '', t)
    t = re.sub(r'^Uus saar 2009\. aasta põhikaardilt.*', '', t)
    t = re.sub(r'(?<=\.)[a-z]$', '', re.sub(r'\s+', ' ', t).strip())
    return re.sub(r'(^\x01?|\. \x01)(\w)', lambda m: m[1] + m[2].upper(), t).replace('\x01', '').replace('end. ', 'endise ')


R = []
for s in hangi('Kehtiv') + hangi('Kehtetu'):
    if s['kesk_x'] is None or s['staatus_selg'] not in SEIS:
        continue
    n = '' if s['nimi'] in (None, 'nimetu') else re.sub(r'\s+', ' ', s['nimi']).strip()
    kohad = [e.split(', ')[1:] for e in (s['ehak_tekst'] or '').split(';')]  # „Saare maakond, Saaremaa vald, Kakuna küla;…"
    koht = ', '.join(reversed(kohad[0])) if len(kohad) == 1 else collections.Counter(k[0] for k in kohad).most_common(1)[0][0]      # mitme asula saar: vald, kus neid on kõige rohkem
    muu = '' if re.match(r'.*[I()]', s['nimi_muud'] or '(') else s['nimi_muud']
    ha = s['yld_pindala_poh']
    R.append([int(s['kkr_kood'][3:]), round(s['kesk_x']), round(s['kesk_y']), ha and round(ha, 3 if ha < 1 else 1), n, s['nimi_grupp'] or '', muu, round(s['max_korgus'], 1) if s['max_korgus'] else None, koht, lugu(s['tx_info']), SEIS[s['staatus_selg']]])
R.sort(key=lambda r: (r[10], -(r[3] or 0)))
os.makedirs(os.path.dirname(SIIA), exist_ok=True)
with open(SIIA, 'w', encoding='utf8') as f:
    f.write('[' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in R) + ']\n')
print(len(R), 'saart,', sum(1 for r in R if r[10] == 0), 'olemas', os.path.getsize(SIIA) // 1024, 'KB')

"""Aerofotode loendid Maa- ja Ruumiameti Fotolaost lehele „Fotod õhust": eestiavaandmed/fotod/vanad.json ja fotod/uued/

Kasutus: python3 tooriistad/avaandmed/fotod.py
Pilte me ei kopeeri, leht näitab neid otse Fotolaost. Loendid on siin, sest Fotoladu ei luba teistel lehtedel neid brauserist küsida.
vanad.json (kaardile pandud vanad kaadrid): {k: [kaust], a: [allikas], f: [[id, lon, lat, aasta, kausta nr, faili nimi, allika nr]]}
uued/<lon>-<lat>.json (värvilised fotod, Fotolao enda valik, umbes üks ruutkilomeetri kohta) ruutude kaupa, ruut on 0,4° × 0,2° ehk umbes 23 × 22 km:
  {k: [kaamera, lõpus / kui kaustad on päeva kaupa], f: [[id, lon, lat, kuupäev, kaamera nr, kellaaeg ja nimi]]}; uued/ruudud.json on olemasolevate ruutude loend
"""
import json, os, re, subprocess

SIIA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/fotod/')
EESTI = 'a_lat=57.4&a_lng=21.5&u_lat=59.9&u_lng=28.3&m='


def kysi(tee):  # Fotoladu ei vasta Pythoni enda päringule
    t = subprocess.run(['curl', '-sf', '-m', '90', 'https://fotoladu.maaruum.ee/' + tee], capture_output=True, check=True).stdout.decode('utf-8-sig').strip()
    return [(f['properties'], *(round(float(v), 5) for v in f['geometry']['coordinates'])) for f in json.loads(t)['features']]


def kirjuta(nimi, muu, F, vahemalt):
    if len(F) < vahemalt:
        raise SystemExit(f'{nimi}: ainult {len(F)} fotot, faili ei muuda')
    F.sort(key=lambda r: str(r[3]))
    pakk = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    with open(SIIA + nimi, 'w', encoding='utf8') as f:
        f.write(pakk(muu)[:-1] + ',"f":[' + ',\n'.join(map(pakk, F)) + ']}\n')
    print(nimi, len(F), 'fotot', F[0][3], '–', F[-1][3], os.path.getsize(SIIA + nimi) // 1024, 'KB')


def ruutudeks(muu, F, vahemalt):
    if len(F) < vahemalt:
        raise SystemExit(f'uued: ainult {len(F)} fotot, faile ei muuda')
    R = {}
    for r in sorted(F, key=lambda r: str(r[3])):
        R.setdefault(f'{int(r[1] / .4 + 1e-9)}-{int(r[2] / .2 + 1e-9)}', []).append(r)
    kaust = SIIA + 'uued/'
    os.makedirs(kaust, exist_ok=True)
    for n in os.listdir(kaust):
        os.remove(kaust + n)
    for n, L in {**{k: {**muu, 'f': v} for k, v in R.items()}, 'ruudud': sorted(R)}.items():
        with open(kaust + n + '.json', 'w', encoding='utf8') as f:
            json.dump(L, f, ensure_ascii=False, separators=(',', ':'))
    print('uued', len(F), 'fotot', len(R), 'ruutu')


K, A, F = {}, {}, []
for p, lon, lat in kysi('paring_db_arhiiv.php?aasta=&' + EESTI + '15&arhiiv'):
    if p['aasta'].isdigit():
        F.append([int(p['idnr']), lon, lat, int(p['aasta']), K.setdefault(p['peakaust'] + '/' + p['kaust'], len(K)), p['fail'], A.setdefault(p['allikas'], len(A))])
kirjuta('vanad.json', {'k': list(K), 'a': list(A)}, F, 5000)
K, F, vale = {}, [], 0
for p, lon, lat in kysi('paring_db_cluster.php?l=avaleht&' + EESTI + '10'):
    d, k = p['date'], re.fullmatch(r'(.+)/(\d{4}-\d\d)(/\d\d)?', p['dir'])
    if k and d == k[2] + (k[3] or d[7:]).replace('/', '-') and p['file'].startswith(d + '-') and p['file'].endswith('.jpg'):
        F.append([int(p['id']), round(lon, 4), round(lat, 4), d, K.setdefault(k[1] + ('/' if k[3] else ''), len(K)), p['file'][len(d) + 1:-4]])
    else:
        vale += 1
print('teistsuguse nimega, välja jäetud', vale)
ruutudeks({'k': list(K)}, F, 20000)

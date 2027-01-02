"""Muusika võistlused eestikeelse Vikipeedia artiklitest: Raadio 2 aastahitid, Eurolaul ja Eesti Laul.

Kasutus: python3 -B tooriistad/avaandmed/muusikavoistlus.py <kaust>
Kaustas on Vikipeedia koopiast (dumps.wikimedia.org, etwiki pages-articles) välja võetud artiklid {pealkiri: tekst}:
muusik.json (muusika kategooriad) ja euro.json (Eurolaul, Eurovisioon, auhinnad).
Kirjutab failid aastahitid/hitid.json ja eestilaul/laulud.json. Korda kord aastas.
"""
import json, os, re, sys
from vikitabel import puhas, tabelid, pealkiri

JUUR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'eestiavaandmed')
T = sys.argv[1]
M = json.load(open(f'{T}/muusik.json')); E = json.load(open(f'{T}/euro.json'))


def arv(s):
    m = re.search(r'\d[\d ,]*', (s or '').replace('\xa0', ' ')); v = re.sub(r'\D', '', m[0]) if m else ''
    return int(v) if v else None


def kirjuta(tee, d):
    os.makedirs(os.path.dirname(f'{JUUR}/{tee}'), exist_ok=True)
    with open(f'{JUUR}/{tee}', 'w') as f: json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
    print(tee, os.path.getsize(f'{JUUR}/{tee}'))


# ---------- Raadio 2 aastahitt ----------
def lugu(r):
    r = puhas(re.sub(r'<ref.*?</ref>|<ref[^>]*/>|<!--.*?-->|\{\{[Vv]eerud[^}]*\}\}', '', r).replace('"', '§').replace('“', '§').replace('”', '§').replace('„', '§')).replace('§', '"').strip()
    r = re.sub(r'^\d+\.\s+', '', re.sub(r'\s*[–-]?\s*\(\?\)', '', r))
    h = re.search(r'\((\d[\d ]*)\)\s*$', r); n = arv(h[1]) if h else None
    if h: r = r[:h.start()].strip()
    q = re.search(r'["“”„]([^"“”„]+)["“”„]', r)
    if q: l = q[1]; k = (r[:q.start()] + ' ' + r[q.end():])
    elif re.search(r'\s[–-]\s', r): k, l = re.split(r'\s[–-]\s', r, maxsplit=1)
    else: return None
    if m := re.search(r'\s*[–-]?\s*\(([^)]*\b(?:remix|edit|mix))\)\s*', k, re.I): k, l = k[:m.start()] + ' ' + k[m.end():], f'{l.strip()} ({m[1]})'   # töötluse nimi kuulub loo, mitte esitaja juurde
    k = re.sub(r'\s+', ' ', re.sub(r'^\s*[–-]\s*|\s*[–-]\s*$', '', k.strip())).strip(' "“”„'); l = l.strip(' "“”„')
    return [k, l, n] if k and l else None


x = M['Raadio 2 Aastahitt']; H = {}
for y, osa in re.findall(r'===\s*(\d{4})\s*===(.*?)(?=\n==)', x, re.S):
    a, _, b = re.sub(r'\{\{[Vv]eerud\|[^}]*\}\}', '', osa).partition('{{' + ('Veerud-piir' if 'Veerud-piir' in osa else 'veerud-piir'))
    H[y] = [[q for l in t.split('\n') if l.startswith('#') and (q := lugu(l.lstrip('#')))] for t in (a, b)]
for y in H:
    R, rida = [], []
    for l in M.get(f'{y}. aasta Raadio 2 Aastahitt', '').split('\n') + ['']:
        if re.match(r'^#[^#*]', l): rida.append(lugu(l.lstrip('#')))
        else:
            if len(rida) >= 15: R.append([q for q in rida if q])
            rida = []
    for i, V in enumerate(R[:2]):
        if V[0][1].lower()[:6] != H[y][i][0][1].lower()[:6]: print('  ei klapi:', y, i, V[0], H[y][i][0]); continue
        H[y][i] = H[y][i][:5] + V[5:20]
OIGE = {'Maarja-Liis': 'Maarja-Liis Ilus', 'Villemdrillem': 'villemdrillem', 'Triibupasta': 'triibupasta', '5miinust': '5MIINUST', '5Miinust': '5MIINUST', 'Nublu': 'nublu', 'Säm': 'säm'}   # nii kirjutavad esitajad ise
for y, (a, b) in H.items():
    for q in a + b:
        if m := re.match(r'^\(?feat\. ([^)]*?)\)?\s*[–-]\s*(.*)$', q[0]): q[0] = f'{m[2]} ja {m[1]}'
        q[0] = re.sub(r'\s*[–-]?\s*\(?\b(?:kaastegev|ft|feat)\b\.?\s+([^)]*)\)?', r' ja \1', q[0])
        E_ = [OIGE.get(e, e) for e in re.split(r' & | x | ja |, ' if q in a else r' & | x | ja ', q[0])]; q[0] = f"{', '.join(E_[:-1])} ja {E_[-1]}" if len(E_) > 1 else E_[0]
    print(y, len(a), len(b), a[0], b[0][:2])
assert '<' not in json.dumps([H], ensure_ascii=False)   # leht paneb nimed otse HTML-i
kirjuta('aastahitid/hitid.json', H)

# ---------- Eurolaul 1993–2008 ja Eesti Laul alates 2009 ----------
def veerud(T):
    """Leiab tabelist veerud: esitaja, laul, autorid, žürii punktid, telehääled, punktid kokku, koht."""
    k = 2 if len(T) > 2 and len(T[1]) == len(T[0]) and re.search('sitaja|aulja|Artist|Laul|Jrk', T[1][0] + T[1][1]) else 1
    P = [' '.join(dict.fromkeys(T[i][c] for i in range(k) if c < len(T[i]))).lower() for c in range(len(T[k - 1]))]
    V = {}
    for c, p in enumerate(P):
        if re.search('^esitaja|artist|^laulja', p): V.setdefault('e', c)
        elif re.search('autor|kirjuta|sõnad|viis', p): V.setdefault('a', []).append(c)
        elif re.search('laul|pealkiri', p): V.setdefault('l', c)
        elif 'koht' in p or p == 'tulemus': V['k'] = c
        elif 'kokku' in p or p in ('punktid', 'punkte'): V['p'] = c
        elif 'žürii' in p: V.setdefault('z', []).append(c)
        elif re.search(r'hääl|telef|^tel\b', p): V.setdefault('h', []).append(c)
    return V, T[k:]


L = {}
A12 = json.load(open(f'{T}/el12.json')) if os.path.exists(f'{T}/el12.json') else {}
for y in range(1993, 2027):
    x = E.get(f'Eurolaul {y}', '') if y < 2009 else max((d.get(f'Eesti {n} {y}', '') for d in (M, A12) for n in ('Laul', 'laul')), key=len)
    if len(x) < 100: x = A12.get(f'Eesti laul {y}', '')
    if not x: print(y, 'artikkel puudub'); continue
    F, S, AU = None, None, {}
    for p, t in tabelid(x):
        V, R = veerud(t)
        if 'a' in V and 'l' in V:
            for r in R:
                if len(r) > max(V['a']): AU[re.sub(r'\W', '', r[V['l']].lower())] = ', '.join(dict.fromkeys(r[c] for c in V['a']))
        if 'k' not in V or 'l' not in V: continue
        if len(R) >= 7 and 'p' in V or (y < 2009 and len(R) >= 7) or (len(R) >= 7 and len(V.get('z', [])) and len(V.get('h', []))): F = (V, R, pealkiri(x, p)); S = None
        elif 2 <= len(R) <= 3: S = (V, R)
    if not F: print(y, 'finaali ei leidnud'); continue
    V, R, kus = F; o = []
    for r in R:
        g = lambda k: r[V[k]] if k in V and not isinstance(V[k], list) and V[k] < len(r) else ''
        gl = lambda k: [r[c] for c in V.get(k, []) if c < len(r)]
        l = g('l'); z = [arv(v) for v in gl('z')]; h = [arv(v) for v in gl('h')]
        o.append(dict(e=g('e'), l=l, a=', '.join(dict.fromkeys(gl('a'))) or AU.get(re.sub(r'\W', '', l.lower()), ''), z=z, h=h, p=arv(g('p')), k=arv(g('k'))))
    sf = [(r[S[0]['l']], [arv(re.sub(r'\(.*', '', r[c])) for c in S[0].get('h', []) if c < len(r)], arv(r[S[0]['k']])) for r in S[1]] if S else []
    N = lambda t: re.sub(r'\W', '', t.lower()); AUT = {}
    for _, t in tabelid(x):
        P = [c.lower() for c in t[0]]; l, a = next((i for i, c in enumerate(P) if c.startswith('laul') and 'autor' not in c and 'kirjut' not in c), None), next((i for i, c in enumerate(P) if 'autor' in c or 'kirjut' in c), None)
        if l is not None and a is not None:
            for r in t[1:]:
                if len(r) > max(l, a): AUT.setdefault(N(r[l]), r[a])
    SF = {N(l): (h[0] if h else None, k) for l, h, k in sf}; V = []
    for q in sorted(o, key=lambda q: (SF.get(N(q['l']), (0, 9))[1], q['k'] or 99)):
        if y == 2006: q['z'], q['p'] = [], q['p'] or sum(q['z'])
        z = sorted((v for v in q['z'] if v is not None), reverse=True); h = sorted((v for v in q['h'] if v is not None), reverse=True)
        a = re.sub(r', (ERR.*kutsutud|[Aa]valik.*)$', '', q['a']) or AUT.get(N(q['l']), ''); ja = lambda t: re.sub(r'\s+(feat\.|ft\.|&|x)\s+', ' ja ', t)
        V.append([ja(q['e']) or 'Janika Sillamaa', q['l'], a, z[-1] if z else None, z[0] if len(z) > 1 else None, h[0] if h else None, h[-1] if len(h) > 1 else None, q['p'], SF.get(N(q['l']), (None,))[0]])
    L[y] = V
    if sf and len(SF) != sum(v[8] is not None for v in V): print('  superfinaal ei klapi', y, sf)
    print(y, kus, len(V), V[0])
for y, V in L.items():
    for v in V: v[1] = v[1].replace('street', 'Street') if 'Rockefeller' in v[1] else v[1]
assert '<' not in json.dumps([L], ensure_ascii=False)
kirjuta('eestilaul/laulud.json', L)

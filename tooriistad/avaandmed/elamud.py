#!/usr/bin/env python3
"""Elamuruudud (500 m, vähemalt 10 elamut) omavalitsuse kaupa: python3 elamud.py <eluhooned CSV-de kaust>. Kirjutab elamuruudud.json."""
import collections, csv, glob, json, os, re, sys
csv.field_size_limit(10**9)
C, n = collections.defaultdict(collections.Counter), 0
nahtud = set()
for f in glob.glob(sys.argv[1] + '/*.csv'):
    for r in csv.DictReader(open(f, encoding='utf-8')):
        m = re.search(r'([\d.]{6,}) ([\d.]{6,})', r['shape'] or ''); a = (r['taisaadress'] or '').split(', ')
        if m and len(a) > 1 and r['FID'] not in nahtud:
            nahtud.add(r['FID']); C[(int(float(m[2])) // 500, int(float(m[1])) // 500)][a[1]] += 1; n += 1
V = collections.defaultdict(list)
for k, c in sorted(C.items()):
    if sum(c.values()) >= 10:
        V[c.most_common(1)[0][0]].append(k)
s = '{\n' + ',\n'.join(f'{json.dumps(k, ensure_ascii=False)}:{json.dumps(v, separators=(",", ":"))}' for k, v in sorted(V.items())) + '\n}\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'elamuruudud.json'), 'w', encoding='utf-8').write(s)
print(n, 'elamut', len(V), 'omavalitsust', sum(map(len, V.values())), 'ruutu', len(s) // 1024, 'KB')

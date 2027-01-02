"""Vikipeedia artikli tabelid ja märgistusest puhas tekst. Kasutab muusikavoistlus.py."""
import re


def puhas(s):
    s = re.sub(r'<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'\{\{(?:abbr|nowrap|small|elv|pisi ?lipp|riigi ikoon|lipp|riik|lang\|[a-z]+)\|([^{}|]*)[^{}]*\}\}', r'\1', s, flags=re.I)
    s = re.sub(r'\[\[(?:Pilt|Fail|File|Image):[^\]]*\]\]', '', s)
    s = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', s)
    s = re.sub(r'\[https?:\S+ ([^\]]*)\]', r'\1', s)
    s = re.sub(r'\{\{hlist\|([^{}]*)\}\}', lambda m: m[1].replace('|', ', '), s)
    s = re.sub(r'\{\{[^{}]*\}\}', '', s)
    s = re.sub(r"'{2,}|<[^>]+>|&nbsp;", ' ', s)
    return re.sub(r'\s+', ' ', s).strip(' "“”„|')


def _lahter(c):
    a = re.match(r'^\s*((?:[a-z-]+\s*=\s*(?:"[^"]*"|[^\s|"\[]+)\s*;?\s*)+)\|(?!\|)', c, re.I)
    n = lambda w: int(m[1]) if a and (m := re.search(w + r'\s*=\s*"?(\d+)', a[1])) else 1
    return puhas(c[a.end():] if a else c), n('rowspan'), n('colspan')


def tabelid(x):
    """Annab (koht tekstis, read) iga tabeli kohta; ühendatud lahtrid on lahti kirjutatud."""
    for m in re.finditer(r'\{\|.*?\n\|\}', x, re.S):
        T, rida = [], []
        for l in re.sub(r'<ref.*?</ref>|<ref[^>]*/>', '', m[0], flags=re.S).split('\n')[1:]:
            l = l.strip()
            if l.startswith('|-') or l.startswith('|}'):
                if rida: T.append(rida)
                rida = []
            elif l.startswith('|+') or not l: continue
            elif l[0] in '|!': rida += [_lahter(c) for c in re.split(r'\|\||!!' if l[0] == '!' else r'\|\|', l[1:])]
            elif rida: rida[-1] = (rida[-1][0] + ' ' + puhas(l),) + rida[-1][1:]
        V, rip = [], {}
        for r in T:
            o, it, k = [], iter(r), 0
            while True:
                if k in rip:
                    t, n = rip.pop(k); o.append(t)
                    if n > 1: rip[k] = (t, n - 1)
                    k += 1; continue
                try: t, rs, cs = next(it)
                except StopIteration: break
                for _ in range(cs):
                    o.append(t)
                    if rs > 1: rip[k] = (t, rs - 1)
                    k += 1
            V.append(o)
        yield m.start(), V


def pealkiri(x, p):
    H = re.findall(r'^=+\s*([^=\n]+?)\s*=+', x[:p], re.M)
    return puhas(H[-1]) if H else ''

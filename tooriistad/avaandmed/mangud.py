"""Teema „Mängud" küsimused: andmed/mangud.json. uuenda.py kutsub kord nädalas pärast teisi osi funktsiooni `koik`.

Uusi andmeid siit ei küsita: kõik arvud on samadest failidest, mida näitavad lehe teised lehed. Siin on ainult arvud ja nimed, küsimuste tekstid on lehtede leht.js failides.
Kui mõni fail on puudu või teise kujuga, tuleb viga ja vana küsimuste fail jääb alles.
"""
import json, os

from tervishoid import kirjuta

JUUR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'eestiavaandmed')
ALATES = 1996      # „Mis aasta see oli?" ja toidu hinnad
# Mängu „Pane kaardile" väiksemad kohad: tuntud alevid, alevikud ja külad
VAIKSED = ['Käsmu küla', 'Võsu alevik', 'Rõuge alevik', 'Värska alevik', 'Iisaku alevik', 'Alatskivi alevik', 'Virtsu alevik', 'Orissaare alevik', 'Käina alevik', 'Häädemeeste alevik', 'Mooste alevik', 'Puhja alevik', 'Aegviidu alev', 'Vändra alev', 'Märjamaa alev',
           'Järva-Jaani alev', 'Kohila alev', 'Kehra linn', 'Nuia alevik', 'Vastseliina alevik', 'Koeru alevik', 'Avinurme alevik', 'Haljala alevik', 'Kihelkonna alevik', 'Nõva küla', 'Kanepi alevik', 'Kilingi-Nõmme linn', 'Suure-Jaani linn', 'Risti alevik', 'Viinistu küla', 'Kolga alevik', 'Palamuse alevik']
SAARED = ['Saaremaa', 'Hiiumaa', 'Muhu', 'Vormsi', 'Kassari', 'Naissaar', 'Kihnu', 'Väike-Pakri', 'Suur-Pakri', 'Ruhnu', 'Vilsandi', 'Abruka', 'Prangli', 'Osmussaar', 'Vohilaid', 'Aegna', 'Manõja', 'Kesselaid', 'Mohni']


def loe(kaust, nimi, vaja=()):
    """Värske fail kogumise kaustast; kui seda seal ei ole või sel puudub vajalik väli (kogutud enne välja lisamist), siis lehe enda fail."""
    for tee in (os.path.join(kaust, f'{nimi}.json'), os.path.join(JUUR, 'andmed', f'{nimi}.json'), os.path.join(JUUR, f'{nimi}.json')):
        if not os.path.exists(tee): continue
        d = json.load(open(tee, encoding='utf-8'))
        if all(k in d for k in vaja): return d
    raise RuntimeError(f'mängud: faili {nimi}.json ei ole')


def rida(L):
    """[[aasta, arv], …] → [esimene aasta, [arvud]]; aastad peavad olema järjest ja arvud olemas."""
    L = [(a, v) for a, v in L if v is not None]
    if len(L) < 15 or [a for a, _ in L] != list(range(L[0][0], L[-1][0] + 1)): raise RuntimeError(f'mängud: aastate rida {L[:2]} on auguga')
    return [L[0][0], [round(v, 2) for _, v in L]]


def koik(kaust):
    l = lambda n, *vaja: loe(kaust, n, vaja)
    R = l('rahvastik', 'km'); rahvas = dict(zip(R['ov'], R['in'])); km = dict(zip(R['ov'], R['km']))
    # Kohad kaardil: [nimi, x, y]
    kylad = {f'{k[1]} {k[2]}': k for k in l('kula/kylad')['read']}; ilma = lambda n: n.split(' / ')[0].replace(' saar', '')
    saared = {}
    for s in sorted(l('saared/saared'), key=lambda s: -(s[3] or 0)): saared.setdefault(ilma(s[4]), s)
    LN = l('linnarahvas'); linnad = [q for q in LN['read'] if f'{q[0]} linn' in kylad]
    kohad = dict(linnad=[[q[0], *kylad[f'{q[0]} linn'][4:6]] for q in linnad if q[0] != 'Tallinn'],
                 saared=[[n, *saared[n][1:3], round((saared[n][3] / 100 / 3.1416) ** .5, 1)] for n in SAARED], vaiksed=[[n.rsplit(' ', 1)[0], *kylad[n][4:6]] for n in VAIKSED if n in kylad])
    # Aastate read
    syn = [(a, sum(k)) for a, k in l('synnikuu')['read'] if k and None not in k]; P = l('pulmad')['read']; veis = next(q for q in l('kari')['read'] if q[0] == 'veis')
    tur = [(a, v['*']) for a, v in l('turistid')['read'] if None not in v['*']]; T = l('toiduhinnad'); H = dict(T['read']); A0 = T['algus']; EL = l('eluiga'); K = l('kohv'); PV = l('puuviljad'); M = l('muuseumid'); RK = l('raamatukogud'); KO = l('koolid')['read']
    read = dict(synnid=rida([q for q in syn if q[0] >= 1970]), koolid=rida(KO), veised=rida([(veis[1] + i, v) for i, v in enumerate(veis[2])]), pulmad=rida([(p[0], p[1]) for p in P]), lahutused=rida([(p[0], p[2]) for p in P]),
                turistid=rida([(a, sum(v)) for a, v in tur]), raamatukogud=rida(RK['aastad']), vesi=rida(l('veekulu')['read']), palk=rida([(A0 + i, v) for i, v in enumerate(T['palk'])]), voi=rida([(A0 + i, v) for i, v in enumerate(H['voi'])]),
                eluiga=rida(list(zip(EL['aastad'], EL['synnil']['m']))), banaan=rida([(PV['algus'] + i, v) for i, v in enumerate(dict((q[0], q[1]) for q in PV['read'])['banaan'])]), muuseum=rida([(M['algus'] + i, round(q[0][2] * 1000)) for i, q in enumerate(M['read'])]), prygi=rida([(q[0], q[1]) for q in l('prygi')['read']]))
    # Mitu sajast: [aasta, arv]
    hk = {q[0]: q[1][-1] for q in l('helkur')['read']}; su = {q[0]: q[1][-1] for q in l('suits')['read']}; yk = l('yksi')['read']; eh = l('ehaal')['read'][-1]; US = l('usk'); MU = l('muna'); KE = l('keeled'); N = l('netiost'); KS = l('kodusuurus'); V = l('sinuvanused')
    ee = next(q for q in KE['read'] if q[0] == 'EE')[1]; keel = lambda k: [int(KE['kuni']), ee[k][-1]]; net = {k: [int(N['kuni']), v[-1]] for k, v in N['read']}; toad = next(q for q in KS['read'] if q[0] == 'Eesti')[3]; koikv = sum(a + b for _, a, b in V['read']); vanus = lambda a, b: [int(V['kuni']), sum(x + y for i, x, y in V['read'] if a <= i <= b) / koikv * 100]
    au = next(q for q in reversed(l('autod')['read']) if not q[1] or q[1][5:] >= '12-15'); km_ = R['t']  # autode viimane täis aasta
    sada = dict(helkur=[hk['Mehed ja naised'][0], hk['Mehed ja naised'][1]], helkurnoor=[hk['16-24'][0], hk['16-24'][1]], yksi=[yk[-1][0], yk[-1][1][0]], yksi2000=[yk[0][0], yk[0][1][0]], ehaal=[eh[1], eh[2] / eh[3] * 100], usk=[int(US['kuni']), US['read'][0][3] / US['read'][0][0] * 100],
                puur=[int(MU['kuni']), dict(map(tuple, MU['read']))[3]], vene=keel('RUS'), saksa=keel('GER'), suits=[su['Mehed ja naised'][0], su['Mehed ja naised'][1]], suitsm=[su['Mehed'][0], su['Mehed'][1]], suits1990=[dict((q[0], q[1]) for q in l('suits')['read'])['Mehed'][0][0], dict((q[0], q[1]) for q in l('suits')['read'])['Mehed'][0][1]],
                riided=net['riided'], ravim=net['ravim'], toit=net['toit'], kuni2tuba=[int(KS['kuni']), toad[0] + toad[1]], lapsed=vanus(0, 14), eakad=vanus(65, 200), tallinn=[R['aeg']['rahvas'], rahvas['Tallinn'] / sum(rahvas.values()) * 100], netiost=[int(N['kuni']), N['ostjaid'][-1]])
    sada = {k: [a, round(v, 1)] for k, (a, v) in sada.items()}
    if not all(0 < v < 100 for _, v in sada.values()): raise RuntimeError('mängud: protsent ei ole 0 ja 100 vahel')
    # Kuude read: [jaanuar … detsember]
    kul = l('kulutuli'); se = {k: v for k, v in l('seened')['read']}; up = l('uppumine'); ha = {k: v for k, v in l('hooajakaup')['read']}; ty = tur[-1][1] if len(tur[-1][1]) == 12 else tur[-2][1]; turA = tur[-1][0]
    LE = l('lennud'); y0, k0 = map(int, LE['algus'].split('-')); lk = [LE['kokku'][i:i + 12] for i in range((1 - k0) % 12, len(LE['kokku']) - 11, 12)][-1]; lkA = y0 + ((1 - k0) % 12 + k0 - 1) // 12 + len([i for i in range((1 - k0) % 12, len(LE['kokku']) - 11, 12)]) - 1
    TO = l('torm'); SK = l('synnikuu')['read']; sk = next(q for q in reversed(SK) if q[1] and None not in q[1])
    kuud = dict(kulu=[sum(a[i] or 0 for a in kul['aastad']) for i in range(12)], torm=TO['kuud'], synd=sk[1], pulm=P[-1][5], turist=ty, lennud=lk, uppunud=[sum(x[i] for x in up['read']) for i in range(12)], **{k: se[k] for k in ('kukeseen', 'kivipuravik', 'karbseseen', 'kogrits') if k in se}, **{k: ha[k] for k in ('arbuus', 'mandariin', 'jaatis', 'niiduk', 'vihik', 'rehv', 'ilutulestik', 'lilled', 'grill') if k in ha})
    if any(len(v) != 12 or None in v for v in kuud.values()): raise RuntimeError('mängud: kuude rida ei ole täis')
    kuuaeg = dict(kulu=[kul['algus'], int(kul['kuni'][:4])], synd=[sk[0]] * 2, pulm=[P[-1][0]] * 2, turist=[turA] * 2, lennud=[lkA] * 2, uppunud=[up['algus'], int(up['kuni'][:4])], torm=[TO['algus'], int(TO['kuni'][:4])])
    # Vihjed aasta kohta
    LP = {q[0]: q[3] for q in l('laulupeod')['read']}; KI = l('kino'); film = {}
    for n, a, v in KI['read']:
        if not n.isdigit(): film.setdefault(a, n)
    ev = {}
    for a, _, q in l('eurovisioon')['read']:      # kellele Eesti kõige rohkem punkte andis
        q = q or {}; kaks = [k for k, v in q.items() if v == max(q.values())] if q else []
        if len(kaks) == 1: ev[a] = kaks[0]
    J = l('joulud'); lumi = dict(zip(range(J['aastad'][0], J['aastad'][1] + 1), next(q for q in J['read'] if q[0] == 'Tallinn-Harku')[3])); S = dict(syn); PA = {p[0]: p[1] for p in P}
    aastad = [[a, S[a], PA[a], lumi.get(a), ev.get(a), LP.get(a), film.get(a)] for a in range(ALATES, min(int(T['kuni']), syn[-1][0], P[-1][0]) + 1)]
    # Järjekorrad: [nimi, arv]
    TR = l('trenn'); KA = l('kala')['read']; meri = next(q for q in reversed(KA) if q[0] == 'meri')
    jarjed = dict(linn=[[q[0], q[3][-1]] for q in LN['read']], saar=[[n, round(saared[n][3] / 100, 1)] for n in SAARED if saared[n][3] >= 300], jarv=[[q[0], q[2]] for q in l('jarved')['read'] if q[0] != 'Rummu karjäär'], film=[[q[0], q[2]] for q in KI['read']], vald=[[n, v] for n, v in rahvas.items()], valdkm=[[n, v] for n, v in km.items()],
                  trenn=[[q[0], q[1]['k'][-1]] for q in TR['read'] if 'Muud' not in q[0]], kala=[['Nurg ja särg' if k == 'Nurg / Särg' else k, v] for k, v in meri[3].items() if v >= 1 and k not in ('Muu kala',)], auto=[[b[0], sum(b[1:])] for b in au[3]], riik=[[k, sum(x or 0 for x in v)] for k, v in l('turistid')['read'][-2 if None in l('turistid')['read'][-1][1]['*'] or len(l('turistid')['read'][-1][1]['*']) < 12 else -1][1].items() if k != '*'])
    jaeg = dict(linn=int(LN['kuni']), vald=R['aeg']['rahvas'], trenn=int(TR['kuni']), kala=meri[1], auto=au[0], riik=turA)
    h = [v for v in lumi.values()]; kirjuta(kaust, 'mangud', dict(kuni=str(aastad[-1][0]), rahvas=rahvas, km=km, kohad=kohad, aastaread=read, sada=sada, ehaal=eh[0], kuud=kuud, kuuaeg=kuuaeg, aastad=aastad, hinnad=dict(algus=A0, palk=T['palk'], arvutatud=T['arvutatud'], read=T['read']), jarjed=jarjed, jaeg=jaeg,
            lumi=[J['aastad'][0], J['aastad'][1], sum(1 for v in h if v and v >= 1), len(h)], read=list(read)), 10)


if __name__ == '__main__':
    import sys
    koik(sys.argv[1])

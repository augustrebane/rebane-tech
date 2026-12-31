"""Riigikogu avaandmete (api.riigikogu.ee) päring: üks korraga, paus vahel. Ühendus jääb päringute vahel lahti: iga päringu jaoks uut ühendust server ei talu. Kui on antud keskkonnamuutuja RK_VARU (kaust), jäävad vastused sinna ja teist korda ei küsita."""
import base64, fcntl, hashlib, http.client, json, os, ssl, time, urllib.parse, urllib.request

RK = 'https://api.riigikogu.ee/api/'
SERVER, yhendus, viimane = 'api.riigikogu.ee', None, 0


def yhenda():
    p = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy'); x = ssl.create_default_context()
    if not p: return http.client.HTTPSConnection(SERVER, timeout=60, context=x)
    q = urllib.parse.urlparse(p); c = http.client.HTTPSConnection(q.hostname, q.port, timeout=60, context=x)
    luba = q.username and base64.b64encode(f'{urllib.parse.unquote(q.username)}:{urllib.parse.unquote(q.password or "")}'.encode()).decode()
    c.set_tunnel(SERVER, 443, {'Proxy-Authorization': 'Basic ' + luba} if luba else {}); return c


def kysi(u):
    global yhendus, viimane
    v = os.environ.get('RK_VAHENDAJA')  # kohalik vahendaja, kui mitu kogujat töötab korraga
    if v:
        with urllib.request.urlopen(v + u[len('https://' + SERVER):], timeout=900) as r: return r.read().decode('utf-8-sig')
    if yhendus and time.time() - viimane > 4: yhendus.close(); yhendus = None  # seisva ühenduse sulgeb server ise
    viga = ''
    for _ in range(8):
        try:
            yhendus = yhendus or yhenda(); yhendus.request('GET', u[len('https://' + SERVER):], headers={'User-Agent': 'avaandmete-uuendaja', 'Accept': 'application/json'}); r = yhendus.getresponse(); s = r.read(); viimane = time.time()
            if r.will_close: yhendus = None
            if r.status == 200: return s.decode('utf-8-sig')
            viga = str(r.status)
            if r.status in (400, 404): break
            time.sleep(min(60, float(r.getheader('Retry-After') or 12)))
        except (OSError, http.client.HTTPException) as e: viga, yhendus = repr(e)[:120], None; time.sleep(4)
    raise RuntimeError(f'{u}: {viga}')


def rk(tee, **valik):
    u = RK + tee + ('?' + urllib.parse.urlencode(valik) if valik else ''); K = os.environ.get('RK_VARU'); f = K and os.path.join(K, hashlib.sha1(u.encode()).hexdigest() + '.json')
    if f and os.path.exists(f):
        return json.load(open(f, encoding='utf-8'))
    with open(os.path.join(K or '/tmp', 'rk.lukk'), 'w') as l:
        if not os.environ.get('RK_VAHENDAJA'): fcntl.flock(l, fcntl.LOCK_EX)
        d = json.loads(kysi(u))
        if not os.environ.get('RK_VAHENDAJA'): time.sleep(1.2)
    if f:
        with open(f + '.pooleli', 'w', encoding='utf-8') as v: json.dump(d, v, ensure_ascii=False)
        os.replace(f + '.pooleli', f)
    return d


def lehed(tee, **valik):
    """Kõik leheküljed järjest (vastuses _embedded.content)."""
    n = 0
    while True:
        d = rk(tee, page=n, size=100, **valik); L = (d.get('_embedded') or {}).get('content') or []
        yield from L
        n += 1
        if n >= (d.get('page') or {}).get('totalPages', 0): return

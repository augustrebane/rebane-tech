"""Lehe „Mis tulevik toob?“ andmed: planeeringud.json ja raie.json (Maa- ja Ruumiamet, metsaregister). Ehitusi küsib leht ise otse ehitisregistrist.

Kasutus: python3 tooriistad/avaandmed/tulevik.py <väljundkaust>   (uuenda.py teeb seda kord nädalas)
"""
import json,sys,datetime,urllib.request,urllib.parse,gzip,time,collections
C=collections.Counter; TANA=datetime.date.today().isoformat()
W='https://gsavalik.envir.ee/geoserver/ows?'
def g(**k):
    q=dict(service='WFS',version='2.0.0',request='GetFeature',outputFormat='application/json',srsName='EPSG:3301',**k)
    for i in range(4):
        try:
            r=urllib.request.urlopen(urllib.request.Request(W+urllib.parse.urlencode(q),headers={'User-Agent':'curl/8','Accept-Encoding':'gzip'}),timeout=100); b=r.read()
            return json.loads(gzip.decompress(b) if r.headers.get('Content-Encoding')=='gzip' else b)['features']
        except Exception as e: err=e; time.sleep(3)
    raise err
def koik(kiht,jarg,valjad,**k):
    i=0
    while True:
        F=g(typeNames=kiht,count=5000,startIndex=i,sortBy=jarg,propertyName=valjad,**k); yield from F; i+=5000
        if len(F)<5000: return
def kese(m):
    if m['type']=='GeometryCollection': m=m['geometries'][0]
    K=m['coordinates']
    while isinstance(K[0][0],list): K=K[0]
    return sum(c[0] for c in K)/len(K),sum(c[1] for c in K)/len(K)
def tasane(L):
    X=[];p=0
    for a in sorted(L): X+=[a[0]-p,a[1]-6370000,*a[2:]];p=a[0]
    return X
def tulevik(kaust):
    def kirjuta(n,d,v):
        if v<500: raise RuntimeError(f'{n}: andmeid on liiga vähe')      # vana fail jääb alles
        s=json.dumps(d,ensure_ascii=False,separators=(',',':')); open(f'{kaust}/{n}','w',encoding='utf-8').write(s); print(n,v,f'{len(s)//1000} KB')
    # Kehtivad detailplaneeringud alates 2015: ainult asukoht ja aasta
    P=[]
    for f in koik('planeeringud:detail_plan_ala','sys_id','sys_id,kehtestkp,planseis_vaste,shape'):
        a=(f['properties']['kehtestkp'] or '')[:4]
        if a>='2015' and f['geometry'] and 'kehtetuks tunnistatud; osaliselt' not in (f['properties']['planseis_vaste'] or ''): P.append((*map(round,kese(f['geometry'])),int(a)-2000))
    kirjuta('planeeringud.json',tasane(P),len(P))
    # Raieload 2,5 km ruutude kaupa: ainult raied, mille järel mets kaob või noorendatakse (hektarid)
    Q=C();H=C();n=0
    for f in koik('metsaregister:teatis','sys_id','sys_id,pindala,too_kood,kehtiv_kuni,shape',cql_filter="too_kood IN ('LR','AR','HL','VE','RD')"):
        p=f['properties']
        if not f['geometry'] or (p['kehtiv_kuni'] or '9')[:10]<TANA: continue
        x,y=kese(f['geometry']); Q[(int(x//2500)*2500+1250,int(y//2500)*2500+1250)]+=p['pindala'] or 0; H[p['too_kood']]+=p['pindala'] or 0; n+=1
    kirjuta('raie.json',{'seis':TANA,'lube':n,'ha':round(sum(Q.values())),'read':tasane((*k,round(v)) for k,v in Q.items() if v>=1)},n)


if __name__=='__main__': tulevik(sys.argv[1])

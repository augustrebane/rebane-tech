"""Lehe „Mis tulevik toob?“ andmed: tulemas.json, planeeringud.json ja raie.json (Maa- ja Ruumiamet, metsaregister).

Kasutus: python3 tooriistad/avaandmed/tulevik.py <väljundkaust>   (uuenda.py teeb seda kord nädalas)
"""
import json,sys,datetime,urllib.request,urllib.parse,gzip,time,collections,re
from concurrent.futures import ThreadPoolExecutor
C=collections.Counter; PIIR=121300000; TANA=datetime.date.today().isoformat()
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
EHR='https://livekluster.ehr.ee/api/'
def ehr(tee):
    for i in range(3):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(EHR+tee,headers={'User-Agent':'avaandmed/1'}),timeout=30))
        except Exception as e: err=e; time.sleep(2+3*i)
    raise err
def enne(n):
    t=datetime.date.today(); return (t.replace(year=t.year-n) if (t.month,t.day)!=(2,29) else t.replace(year=t.year-n,day=28)).isoformat()
def kinnitus(k):
    """1 = pooleli, 0 = plaanis, None = kinnitust ei ole. Sama reegel mis `ehrKinnitus` failis yhis/ehitus.js: registris peab olema värske dokument ja kasutusluba ei tohi veel olla."""
    E=ehr(f'building/v3/buildingData?ehr_code={k}')['ehitis']; seis=E['ehitiseAndmed'].get('seisund') or ''
    if not re.search('_(PYSTI|KAVAN)$',seis): return None
    L=sorted((d['date'],d.get('documentType') or '',d.get('documentStateText') or '') for d in ehr(f'document/v1/document/building/{k}') if d.get('date')); S=lambda t,s='':[p[:10] for p,a,b in L if re.match(t,a) and b.startswith(s)]
    if S('Kasutusluba$','Antud'): return None
    if seis.endswith('PYSTI'):
        a=(E['ehitisePohiandmed'].get('ehAlustKp') or '')[:10] or (S('Ehitamise alustamise teatis') or [''])[0]
        return 0 if a>TANA else 1 if a>=enne(3) else None
    a=(S('Ehitusluba$','Antud') or S('Ehitusteatis') or S('Ehitusloa taotlus') or [''])[0]; return 0 if a>=enne(2) else None
def kinnitused(koodid):
    vead=[]
    def f(k):
        try: return k,kinnitus(k)
        except Exception as e: vead.append((k,str(e))); return k,None
    with ThreadPoolExecutor(6) as P: R=dict(P.map(f,koodid))
    print('ehitisregister: küsitud',len(koodid),'kinnitatud',sum(v is not None for v in R.values()),'vastuseta',len(vead),vead[:2])
    if len(vead)>len(koodid)*.03: raise RuntimeError('ehitisregister vastab liiga harva')      # vana fail jääb alles
    return R
kood=lambda s:int((s or '0').split('-')[0] or 0)
def tasane(L):
    X=[];p=0
    for a in sorted(L): X+=[a[0]-p,a[1]-6370000,*a[2:]];p=a[0]
    return X
def tulevik(kaust):
    def kirjuta(n,d,v):
        if v<500: raise RuntimeError(f'{n}: andmeid on liiga vähe')      # vana fail jääb alles
        s=json.dumps(d,ensure_ascii=False,separators=(',',':')); open(f'{kaust}/{n}','w',encoding='utf-8').write(s); print(n,v,f'{len(s)//1000} KB')
    # Hooned: lõpetamata ja registrisse kantud umbes 2021 või hiljem (kood ≥ 121300000)
    E={};S={};K=collections.defaultdict(list); H=[f for f in koik('etak_tuletis:etak_ehr_hooned','etak_id','etak_id,ehr_gid,seisund,suletud_netopind,kaos_kood_peamine,kaos_nimetus_peamine,nimetus,taisaadress,max_korruste_arv,shape',cql_filter="seisund IN ('Püstitamisel','Kavandatav')") if kood(f['properties']['ehr_gid'])>=PIIR]
    KINNI=kinnitused(sorted({kood(f['properties']['ehr_gid']) for f in H}))
    for f in H:
        p=f['properties']
        pool=KINNI[kood(p['ehr_gid'])]
        if pool is None: continue
        x,y=map(round,kese(f['geometry'])); k=p['kaos_kood_peamine'] or ''; m=round(p['suletud_netopind'] or 0)
        E[p['ehr_gid']]=(x,y,pool*4+(1 if k[:3]=='111' else 2 if k[:3] in('112','113') else 3 if k[:2]=='12' and k[:5]!='12744' else 0),min(99999,m)); a=(p['taisaadress'] or '').split(', ')
        if len(a)>1: K[a[1]].append((x,y,pool))
        if m>=1500 and len(a)>2 and 'erihoone' not in (p['kaos_nimetus_peamine'] or ''): S.setdefault(kood(p['ehr_gid']),[p,x,y,[],m,pool])[3].append(a) # riigikaitse ja muud erihooned loendisse ei lähe
    R=[]
    for k,(p,x,y,A,m,pool) in sorted(S.items(),key=lambda q:-q[1][4])[:20]: R.append({'n':p['kaos_nimetus_peamine'],'a':A[0][-1],'o':A[0][1] if A[0][1] in('Tallinn','Narva linn') else A[0][2],'m':m,'k':p['max_korruste_arv'],'p':pool,'x':x,'y':y,'e':p['ehr_gid'],'t':len(A)})
    med=lambda L:sorted(L)[len(L)//2]
    kirjuta('tulemas.json',{'seis':TANA,'read':tasane(E.values()),'majad':R,'kov':[[k,sum(q[2] for q in L),len(L),med([q[0] for q in L]),med([q[1] for q in L])] for k,L in sorted(K.items(),key=lambda q:-sum(z[2] for z in q[1]))[:6]]},len(E))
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

"""Leht „Kui vana on su kodukant?“: aastad, mis on hooneregistris ilmselt ainult täiteks (majad/taide.json).

Kasutus: tühjas kaustas  python3 …/tooriistad/avaandmed/taide.py   (kestab mitu minutit, piisab kord aastas)
"""
# kõigi aastaga hoonete aadress ja aasta, 5000 kaupa
import csv,io,gzip,urllib.request,urllib.parse,time
W='https://gsavalik.envir.ee/geoserver/ows?'; last=0; n=0; out=open('koik.tsv','w')
while True:
    q=dict(service='WFS',version='2.0.0',request='GetFeature',outputFormat='csv',typeNames='etak_tuletis:etak_ehr_hooned',cql_filter=f'esmane_kasutus>0 AND fid>{last}',sortBy='fid',count=5000,propertyName='fid,esmane_kasutus,taisaadress')
    for i in range(4):
        try:
            r=urllib.request.urlopen(urllib.request.Request(W+urllib.parse.urlencode(q),headers={'User-Agent':'curl/8','Accept-Encoding':'gzip'}),timeout=100); b=r.read(); b=gzip.decompress(b) if r.headers.get('Content-Encoding')=='gzip' else b; break
        except Exception as e: print('viga',e,flush=True); time.sleep(3)
    R=list(csv.DictReader(io.StringIO(b.decode())))
    if not R: print(b[:300]); break
    for x in R: out.write(f"{x['fid']}\t{x['esmane_kasutus']}\t{x['taisaadress']}\n")
    last=max(int(x['fid']) for x in R); n+=len(R)
    if n%50000<5000: print(n,last,flush=True)
    if len(R)<5000: break
print('valmis',n)
out.close()

# Aastad, mis on registris täiteks: ühes kohas on äkki palju kordi rohkem maju kui naaberaastatel
import collections,json,sys
A=collections.defaultdict(collections.Counter);K=collections.defaultdict(collections.Counter)
for r in open('koik.tsv'):
    f,y,a=r.rstrip('\n').split('\t');y=int(y);o=a.split(', ')
    if not 1200<=y<=2026 or len(o)<3: continue
    A[o[1]+'|'+o[2]][y]+=1;K[o[1]][y]+=1
def q(C,y): return C[y]/max(1,sum(C.get(y+d,0) for d in range(-7,8) if d)/14)
ymar=lambda y:y%10==0 and y<=1930
S={k:sorted(y for y,v in C.items() if not ymar(y) and v>=40 and q(C,y)>=8) for k,C in K.items()}
V={}
for k,Y in S.items():
    if Y: V[k]=Y
for k,C in A.items():
    kov=k.split('|')[0]; Y=sorted(y for y,v in C.items() if not ymar(y) and v>=15 and q(C,y)>=6 and y not in S[kov])
    if Y: V[k]=Y
json.dump(V,open('taide.json','w'),ensure_ascii=False,separators=(',',':'))
tot=sum(sum(C.values()) for C in A.values()); fl=0; per={}
for k,C in A.items():
    kov=k.split('|')[0]; F=set(V.get(kov,[]))|set(V.get(k,[])); x=sum(C[y] for y in F); fl+=x; per[k]=(x,sum(C.values()),sorted(F),collections.Counter({y:v for y,v in C.items() if y not in F}).most_common(3))
print('võtmeid',len(V),'baite',len(open('taide.json').read()),'täiteks',fl,tot,round(fl/tot,3))
for k in per:
    if any(s in k for s in('Tartu linn|Tartu','Tallinn|','Narva linn|Narva','Viljandi linn','Pärnu linn|Pärnu','Käsmu','|Otepää','Võru linn','Rakvere linn','Haapsalu linn|Haapsalu','Kuressaare','Sillamäe linn','|Mustvee')): print(k,per[k])
Y=collections.Counter()
for v in V.values(): Y.update(v)
print(Y.most_common(30))

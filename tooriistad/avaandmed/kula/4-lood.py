# python3 4-lood.py <töökaust> <eestiavaandmed/kula>: paneb külade failid kokku.
# Töökaustas: knr/, ay2.json, khk.json, pp_punkt.xml ja pp_pind.xml (pühapaigad, Maa- ja Ruumiameti WFS), kylad12.json
import json,re,glob,html,collections,os,shutil
import sys
S,X=sys.argv[1]+'/',sys.argv[2]+'/'
KHK=dict(x.split() for x in '''Amb Ambla|Ann Anna|Ans Anseküla|Aud Audru|Emm Emmaste|Hag Hageri|Hlj Haljala|Hls Halliste|Han Hanila|Har Hargla|HJn Harju-Jaani|HMd Harju-Madise|Hel Helme|Hää Häädemeeste|Iis Iisaku|Jaa Jaani|Juu Juuru|Jõe Jõelähtme|Jõh Jõhvi|Jäm Jämaja|JJn Järva-Jaani|JMd Järva-Madise|Jür Jüri|Kaa Kaarma|Kad Kadrina|Kam Kambja|Kan Kanepi|Krj Karja|Krk Karksi|Krl Karula|Kse Karuse|Kei Keila|Khk Kihelkonna|Khn Kihnu|Kir Kirbla|Kod Kodavere|Koe Koeru|KJn Kolga-Jaani|Kos Kose|Kul Kullamaa|Ksi Kursi|Kuu Kuusalu|Kõp Kõpu|Käi Käina|Kär Kärla|Lai Laiuse|Lih Lihula|LNg Lääne-Nigula|Lüg Lüganuse|MMg Maarja-Magdaleena|Mar Martna|Mih Mihkli|Muh Muhu|Mus Mustjala|Mär Märjamaa|Nis Nissi|Noa Noarootsi|Nõo Nõo|Ote Otepää|Pai Paide|Pst Paistu|Pal Palamuse|Pee Peetri|Pil Pilistvere|Puh Puhja|Plt Põltsamaa|Plv Põlva|Pär Pärnu|PJg Pärnu-Jaagupi|Pöi Pöide|Pha Püha|Phl Pühalepa|Rak Rakvere|Ran Rannu|Rap Rapla|Rei Reigi|Rid Ridala|Ris Risti|Rõn Rõngu|Rõu Rõuge|Räp Räpina|Saa Saarde|San Sangaste|Se Setomaa|Sim Simuna|SJn Suure-Jaani|TMr Tartu-Maarja|Trv Tarvastu|Tor Tori|Trm Torma|Tõs Tõstamaa|Tür Türi|Urv Urvaste|Vai Vaivara|Val Valga|Vll Valjala|Var Varbla|Vas Vastseliina|Vig Vigala|Vil Viljandi|VJg Viru-Jaagupi|VNg Viru-Nigula|Vor Vormsi|Võn Võnnu|VMr Väike-Maarja|Vän Vändra|Äks Äksi|Ruh Ruhnu'''.split('|'))
ARV=json.load(open(S+'khk.json'))
t=lambda s:html.unescape(re.sub(r'\s+',' ',re.sub('<[^>]+>','',s))).strip()
sp=lambda x,c:re.findall(r'CLASS="'+c+r'"[^>]*>(.*?)</span>',x,re.S)
rooma={}
for n,r in enumerate('I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(),1):rooma[r]=n
def lahti(s):
    s=re.sub(r'<a [^>]*>|</a>|<span[^>]*>|</span>|↑','',s);s=re.sub(r'<(?!/?i>)[^>]+>',' ',s);s=html.unescape(s).replace('\xa0',' ')
    s=re.sub(r'\b([IVX]+)(?=[–-][IVX]+ saj| saj\b| ja [IVX]+ saj)',lambda m:f'{rooma[m[1]]}.' if m[1] in rooma else m[1],s)
    s=re.sub(r'(?<=[–-])([IVX]+)(?= saj)',lambda m:f'{rooma[m[1]]}.' if m[1] in rooma else m[1],s)
    for a,b in ((r'\ba-(st|tel|test|teks|teni|tesse|ks|l|ni|te)\b',lambda m:{'st':'aastast','tel':'aastatel','test':'aastatest','ks':'aastaks','l':'aastal','ni':'aastani','te':'aastate','teks':'aastateks','teni':'aastateni','tesse':'aastatesse'}[m[1]]),(r'\bal (?=\d|u )','alates '),(r'(?<=\d\. )a\b\.?','aasta'),(r'\bu(?= \d)','umbes'),(r'\bnt\b','näiteks'),(r'\bmh\b','muu hulgas'),(r'\bvrd\b','võrdle'),(r'\bVrd\b','Võrdle'),*[(rf'\b{l}(?= [„"]?\*?<i>)',k+' keeles') for l,k in (('sks','saksa'),('sm','soome'),('vn','vene'),('rts','rootsi'),('erts','eestirootsi'),('lt','läti'))],*[(rf'\b{l}\b',k) for l,k in (('sks','saksa'),('sm','soome'),('vn','vene'),('rts','rootsi'),('erts','eestirootsi'))],(r'\bvt ka\b','vaata ka'),(r'\bvt\b','vaata'),(r'\bnn\b','niinimetatud'),(r'\ba-t\b','aastat'),(r'\bkhk-s\b','kihelkonnas'),(r'\bkhk-st\b','kihelkonnast'),(r'\bkhk-ga\b','kihelkonnaga'),(r'\bkhk-sse\b','kihelkonda'),(r'\bkhk\b','kihelkonna'),(r'(\d\.) saj (?=alg|lõp|kesk|teis|esim|I |II |poo|vii|materj|kirjap|dok|kaar)',lambda m:m[1]+' sajandi '),(r'\bv\.a\b','välja arvatud'),(r'\bjt\b','ja teised'),(r'\bsh\b','sealhulgas')):s=re.sub(a,b,s)
    return re.sub(r'\s+',' ',s.replace('›','→').replace('‹','←')).strip()
A={}
for f in glob.glob(S+'knr/*.html'):
    for x in open(f,encoding='utf-8').read().split('<div class="tervikart">')[1:]:
        m=re.search(r'ID="(n\d+)_1_m"',x);A[m[1] if m else x[:200]]=x
print('artikleid',len(A))
I=collections.defaultdict(list);KE=collections.Counter();KEEL={'sks':'saksa keeles','vn':'vene keeles','läti':'läti keeles','rts':'rootsi keeles','erts':'eestirootsi keeles','alamsaksa':'alamsaksa keeles','ladina':'ladina keeles','poola':'poola keeles','liivi':'liivi keeles','sm':'soome keeles','vadja':'vadja keeles','latgali':'latgali keeles','võru':'võru keeles'}
for aid,x in A.items():
    nimed=[re.sub(r'\d+$|[¹²³⁴-⁹]+$','',t(n)) for n in re.findall(r'CLASS="m[ "][^>]*>(.*?)</span>',x,re.S)]
    koht=' '.join(t(k) for k in sp(x,'koht')) or ''
    e=dict(aid=aid,nimi=nimed[0] if nimed else '',koht=koht,kh=t((sp(x,'khk') or [''])[0]),t=[lahti(z) for c in('ety1','ety2') for z in re.findall(r'CLASS="'+c+r'"[^>]*>((?:(?!</span> <span|</span> –|</span>\.? Vrd|</span>$).)*)',x,re.S)])
    nm=[];a='';
    pea=x.split('●')[0]
    for c,v in re.findall(r'CLASS="(a|nmk|k|a_n_ca|ety1)"[^>]*>(.*?)</span>',pea,re.S):
        v=t(v)
        if c=='a':a=v
        elif c=='k':a=KEEL.get(v,'');KE[v]+=1
        elif c=='nmk' and a:
            if not any(v.lower()==q[1].lower() for q in nm) and not any(a==q[0] for q in nm):nm.append([a,v])
    e['nm']=nm
    for n in dict.fromkeys(n.lower() for n in nimed if n):I[n].append(e)
asul=[x for x in json.load(open(S+'ay2.json')) if x['TYYP'] in '34578' and x['TYYP']!='6']
for x in asul:
    if x['ONIMI']=='Toila vald':x['ONIMI'],x['OKOOD']='Jõhvi vald','0251'      # liitusid 2025
    if x['ANIMI']=='Kiltsi alevik':x['TYYP'],x['ANIMI']='8','Kiltsi küla'
T={'3':'alev','4':'linn','5':'linn','7':'alevik','8':'küla'}
omas=lambda o:o.replace(' vald',' vallas') if ' vald' in o else o.replace(' linn','')+' linna halduspiirkonnas'
def on(ov,k):return omas(ov).lower() in k.lower() or 'a-ni 2025 Toila' in k and ov=='Jõhvi vald'
stat=collections.Counter();L=[];lood=collections.defaultdict(dict)
vanad={(k['n'],k['m'].split(', ')[1]):k for k in json.load(open(S+'kylad12.json'))}
if not os.path.exists(S+'kylad12.json'):raise SystemExit('kylad12 puudub')
kasut=set()
for v in sorted(asul,key=lambda v:v['ANIMI']):
    p=v['ANIMI'].split(' / ')[0];n=re.sub(r' (küla|alevik|alev|linn)$','',p);mk=v['MNIMI'];ov=v['ONIMI']
    K=I.get(n.lower(),[]) or I.get(p.lower(),[]) or I.get(re.sub('küla$','',n).lower(),[])*(n.endswith('küla'))
    mkn=mk.replace(' maakond','');sob=[e for e in K if on(ov,e['koht'])] ;vii='kov'
    if not sob:sob=[e for e in K if mkn in e['koht'] and re.match('küla|alev|linn|asula|mõis',e['koht'])];vii='mk'
    if len(sob)>1:
        s2=[e for e in sob if re.match(T[v['TYYP']]+r'\b',e['koht'])] or [e for e in sob if re.match(r'(paik \(küla|küla|alev|linn|asula)',e['koht'])];sob=s2 or sob
    if len(sob)>1 and vii=='mk':sob=[]
    e=sob[0] if sob else None;stat[(vii if e else 'pole')+('+' if len(sob)>1 else '')]+=1
    r=[v['AKOOD'],n if T[v['TYYP']]!='küla' or n.endswith('küla') else n,T[v['TYYP']],v['OKOOD'],round(v['c'][0]),round(v['c'][1]),1 if e and e['t'] else 0]
    L.append(r+([v['ANIMI'].split(' / ')[1]] if ' / ' in v['ANIMI'] else []))
    d={}
    if e:
        kasut.add(e['aid']);kh=KHK.get(e['kh'],'')
        d=dict(a=e['nimi'],kh=kh,nm=e['nm'],t=e['t']);
        if len(sob)>1:d.update(nm=[],kh='',t=['<i>'+q['koht']+'.</i> '+' '.join(q['t']) for q in sob if q['t']],m=1);kh=''
        if ARV.get(kh):d['arv']=ARV[kh]
    w=vanad.get((n,ov))
    if w:d.update(s=w['s'],l=w['l'],ref=w['ref'],koht=w['koht'],kh=w['kh'],arv=w['arv'],nm=w['nm']);stat['vana']+=1
    if d:lood[v['OKOOD']][v['AKOOD']]=d
P=[]
for q in('punkt','pind'):
    for m in open(S+f'pp_{q}.xml',encoding='utf-8').read().split('<wfs:member>')[1:]:
        g=lambda k:html.unescape((re.search(f'<ms:{k}>([^<]*)',m) or ['',''])[1])
        try:z=(g('NIMI'),float(g('POINT_X')),float(g('POINT_Y')))
        except ValueError:continue
        if not any(z[0]==o[0] and abs(z[1]-o[1])<300 and abs(z[2]-o[2])<300 for o in P):P.append(z)
def W(f,o):open(X+f,'w',encoding='utf-8').write(o if isinstance(o,str) else json.dumps(o,ensure_ascii=False,separators=(',',':')))
os.makedirs(X+'lood',exist_ok=True)
W('kylad.json',{'ov':{v['OKOOD']:[v['ONIMI'],v['MNIMI']] for v in asul},'read':L});W('pyhad.json',[[a,round(b),round(c)] for a,b,c in P])
for k,o in lood.items():W(f'lood/{k}.json',o)
print(KE);print(stat,'asulaid',len(L),'looga',sum(r[6] for r in L),'nimekujudega',sum(1 for o in lood.values() for d in o.values() if d.get('nm')),'pühapaiku',len(P),'ov',len(lood),'kihelkonnata',sum(1 for o in lood.values() for d in o.values() if not d.get('kh')))
pole=[r for r in L if not r[6]];print('looata',len(pole),[(r[1],r[2]) for r in pole][::max(1,len(pole)//40)])


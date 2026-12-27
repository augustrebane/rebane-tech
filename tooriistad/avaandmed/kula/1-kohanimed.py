# Kohanimeraamatu artiklid (EKI, CC BY 4.0) kausta knr/. Käivita töökaustas.
import subprocess,re,urllib.parse,time,os
from concurrent.futures import ThreadPoolExecutor
os.makedirs('knr',exist_ok=True)
def q(p):
    f='knr/'+p+'.html'
    if not os.path.exists(f):
        for k in range(4):
            r=subprocess.run(['curl','-sL','-m','60','https://arhiiv.eki.ee/dict/knr/index.cgi?Q='+urllib.parse.quote(p+'*')+'&F=M'],capture_output=True).stdout.decode('utf-8','replace')
            if 'Leitud' in r or 'ei leitud' in r.lower():break
            time.sleep(4)
        open(f,'w').write(r);time.sleep(.5)
    r=open(f).read();m=re.search(r'Leitud (\d+) artikl\w*(, väljastan (\d+))?',r);return p,int(m[1]) if m else 0,bool(m and m[2])
T='ABCDEFGHIJKLMNOPRSŠZŽTUVWÕÄÖÜ';tot=0;big=[]
with ThreadPoolExecutor(3) as ex:
    for p,n,l in ex.map(q,T):
        print(p,n,l,flush=True)
        if l:big.append(p)
        else:tot+=n
    P=[b+c for b in big for c in 'abdefghijklmnoprsštuvõäöü']
    s={}
    for p,n,l in ex.map(q,P):
        s[p[0]]=s.get(p[0],0)+n;tot+=n
        if l:print('IKKA LIIGA PALJU',p,n)
print(s,'kokku',tot)

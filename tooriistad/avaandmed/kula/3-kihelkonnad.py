# Regilaulude arv kihelkonna kaupa. regi.html on andmebaasi otsinguleht.
import json,re,subprocess,tempfile
from concurrent.futures import ThreadPoolExecutor
B="https://www.folklore.ee/regilaul/andmebaas/"
h=open('regi.html',encoding='utf-8',errors='replace').read()
s=h[h.index("id='kihelkond'"):];s=s[:s.index('</select>')]
K={n.strip():i for i,n in re.findall(r'<option[^>]*value="?([^">]*)"?[^>]*>\s*([^<]*)',s) if i}
def c(*a):return subprocess.run(['curl','-s','-m','25',*a],capture_output=True).stdout.decode('utf-8','replace')
def par(q):
    n,k=q;J=tempfile.mktemp()
    for _ in range(2):
        c('-c',J,B+'?ln=ee');c('-b',J,'-c',J,'-d',f'otsing=1&kihelkond[]={k}&laulu_tingimus=0&otsi_laulu_text=',B+'?op=2&oid=1')
        r=c('-b',J,B+'?lauluid=&oid=1&kaustaId=&op=4&sEcho=1&iColumns=12&iDisplayStart=0&iDisplayLength=1')
        try:return n,int(json.loads(r)['iTotalRecords'])
        except Exception:pass
    return n,None
with ThreadPoolExecutor(6) as ex:R=dict(ex.map(par,K.items()))
json.dump(R,open('khk.json','w'),ensure_ascii=False);print(len(R),R)

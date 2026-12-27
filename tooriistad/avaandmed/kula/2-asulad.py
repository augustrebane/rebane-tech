# Asustusüksused: https://geoportaal.maaamet.ee/docs/haldus_asustus/asustusyksus_shp.zip -> ay2.zip -> ay2.json
import zipfile,struct,json,collections
z=zipfile.ZipFile('ay2.zip');n=[i for i in z.namelist()];print([(i.filename,i.date_time) for i in z.infolist()])
dbf=z.read(next(i for i in n if i.endswith('.dbf')));shp=z.read(next(i for i in n if i.endswith('.shp')))
N,hl,rl=struct.unpack('<IHH',dbf[4:12]);F=[]
o=32
while dbf[o]!=13:F.append((dbf[o:o+11].split(b'\0')[0].decode(),dbf[o+16]));o+=32
A=[];o=100
for i in range(N):
    rec=dbf[hl+i*rl+1:hl+(i+1)*rl];d={};q=0
    for nm,l in F:d[nm]=rec[q:q+l].decode('cp1257','replace').strip();q+=l
    L=struct.unpack('>I',shp[o+4:o+8])[0]*2;b=shp[o+8:o+8+L];o+=8+L
    np,nt=struct.unpack('<2I',b[36:44]);st=list(struct.unpack(f'<{np}I',b[44:44+4*np]))+[nt];P=struct.unpack(f'<{2*nt}d',b[44+4*np:44+4*np+16*nt]);best=(0,0,0)
    for a,e in zip(st,st[1:]):
        X=P[2*a:2*e:2];Y=P[2*a+1:2*e:2];x0,y0=X[0],Y[0];S=cx=cy=0
        for j in range(len(X)-1):
            u=(X[j]-x0)*(Y[j+1]-y0)-(X[j+1]-x0)*(Y[j]-y0);S+=u;cx+=(X[j]+X[j+1]-2*x0)*u;cy+=(Y[j]+Y[j+1]-2*y0)*u
        if S and abs(S)>best[0]:best=(abs(S),x0+cx/3/S,y0+cy/3/S)
    d['c']=best[1:];A.append(d)
json.dump(A,open('ay2.json','w'),ensure_ascii=False);print(len(A),F,A[0]);print(collections.Counter(a['EKSPORT'] for a in A),sorted({a['ONIMI'] for a in A if a['MNIMI'].startswith('Ida')}))

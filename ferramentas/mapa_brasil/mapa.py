import json,math,heapq
from PIL import Image,ImageDraw,ImageFont
import os; S=os.environ['PASTA'].rstrip('/')+'/'
G,M,P,V='Nível 5','Nível 3','Nível 2','Nível 1'; N4='Nível 4'; Q={G:(14,14),N4:(9,9),M:(8,8),P:(5,5),V:(5,5)}
C={'Fortaleza':(-38.5,-3.7,N4),'Sobral':(-41.2,-3.7,V),'Iguatu':(-38.5,-5.9,V),'Juazeiro do Norte':(-38.5,-7.5,V),'Mossoró':(-35.3,-3.6,P),'Natal':(-32.2,-3.4,M),'João Pessoa':(-32.2,-6.2,P),'Campina Grande':(-35.3,-6.2,P),'Sousa':(-37.0,-6.4,V),
'Recife':(-32.5,-9.1,N4),'Caruaru':(-35.2,-9.1,V),'Santa Cruz do Capibaribe':(-36.85,-9.1,V),'Salgueiro':(-38.5,-9.1,V),'Maceió':(-32.9,-12.2,M),'Arapiraca':(-34.9,-11.6,V),'Aracaju':(-34.2,-15.2,M),'Itabaiana':(-36.3,-13.4,V),'Salvador':(-36.4,-17.0,N4),'Feira de Santana':(-38.4,-15.2,V),
'São Luís':(-44.3,-2.6,M),'Imperatriz':(-47.3,-5.6,V),'Teresina':(-42.9,-4.9,V),'Belém':(-48.3,-1.8,M),'Marabá':(-49.3,-5.0,V),'Manaus':(-57.0,-3.2,M),
'Taguatinga':(-48.0,-14.9,V),'Ceilândia':(-49.5,-14.9,V),'Gama':(-48,-16,V),'Goiânia':(-50.6,-16.6,M),'Anápolis':(-49.1,-15.9,V),'Cuiabá':(-56.0,-15.4,P),'Rondonópolis':(-54.0,-16.5,V),'Belo Horizonte':(-43.4,-18.6,N4),'São João del-Rei':(-43.4,-20.5,V),'Patos de Minas':(-46.5,-17.6,P),
'Rio de Janeiro':(-38.4,-23.6,G),'Madureira':(-42.9,-23.1,V),'Bangu':(-42.9,-23.4,V),'Mesquita':(-42.4,-22.6,V),'Niterói':(-40.6,-23.4,V),'Campos':(-37.0,-20.6,P),'Volta Redonda':(-43.4,-22.3,V),'São Paulo':(-45.9,-24.6,G),'São Caetano':(-44.9,-24.6,V),'Santo André':(-44.9,-25.1,V),'São Bernardo':(-45.6,-25.9,V),'Osasco':(-47.0,-24.5,V),'Guarulhos':(-45.5,-23.5,V),'Santos':(-45.2,-30.0,M),
'Campinas':(-47.6,-22.6,M),'Bragança Paulista':(-46.0,-22.4,V),'Jundiaí':(-47.6,-24.1,V),'Limeira':(-48.6,-21.4,V),'Ribeirão Preto':(-48.3,-19.9,V),'Mirassol':(-51.3,-19.9,V),'Novo Horizonte':(-50.8,-21.2,V),'Bauru':(-51.9,-22.4,V),'Piracicaba':(-49.2,-22.7,V),'Itu':(-49.0,-24.0,V),
'Curitiba':(-48.6,-27.4,M),'Londrina':(-52.3,-23.9,V),'Maringá':(-53.8,-23.9,V),'Ponta Grossa':(-51.0,-25.8,V),'Joinville':(-48.2,-29.2,V),'Balneário Camboriú':(-48.2,-30.5,V),'Florianópolis':(-48.1,-32.2,P),'Criciúma':(-49.4,-32.3,V),'Chapecó':(-53.0,-28.0,V),'Erechim':(-52.9,-29.6,V),'Caxias do Sul':(-51.9,-31.2,P),'Porto Alegre':(-51.4,-32.9,M),'Pelotas':(-51.6,-35.9,P)}
E='''Manaus-Belém Manaus-Cuiabá Belém-Marabá Marabá-Imperatriz Belém-São Luís São Luís-Teresina Imperatriz-Teresina Imperatriz-Taguatinga Teresina-Sobral Sobral-Fortaleza Fortaleza-Mossoró Mossoró-Natal Natal-João Pessoa João Pessoa-Recife João Pessoa-Campina Grande Campina Grande-Sousa Sousa-Juazeiro do Norte Fortaleza-Iguatu Iguatu-Juazeiro do Norte Juazeiro do Norte-Salgueiro Salgueiro-Santa Cruz do Capibaribe Santa Cruz do Capibaribe-Caruaru Caruaru-Recife Recife-Maceió Maceió-Arapiraca Maceió-Aracaju Arapiraca-Itabaiana Aracaju-Itabaiana Aracaju-Salvador Itabaiana-Feira de Santana Feira de Santana-Salvador Salgueiro-Feira de Santana Feira de Santana-Belo Horizonte Salvador-Campos Campos-Niterói Belo Horizonte-São João del_Rei São João del_Rei-Volta Redonda Volta Redonda-Mesquita Mesquita-Rio de Janeiro Madureira-Rio de Janeiro Bangu-Rio de Janeiro Niterói-Rio de Janeiro Volta Redonda-Guarulhos Guarulhos-São Paulo Guarulhos-Bragança Paulista Osasco-São Paulo Belo Horizonte-Patos de Minas Patos de Minas-Gama Taguatinga-Ceilândia Taguatinga-Gama Gama-Anápolis Anápolis-Goiânia Goiânia-Rondonópolis Rondonópolis-Cuiabá Goiânia-Mirassol Patos de Minas-Ribeirão Preto Ribeirão Preto-Limeira Limeira-Campinas Limeira-Piracicaba Campinas-Bragança Paulista Bragança Paulista-Belo Horizonte Campinas-Jundiaí Jundiaí-Osasco Jundiaí-Itu Itu-Piracicaba São Paulo-São Caetano São Paulo-Santo André São Paulo-São Bernardo São Bernardo-Santos Itu-Bauru Bauru-Novo Horizonte Novo Horizonte-Mirassol Bauru-Londrina Londrina-Maringá Londrina-Ponta Grossa Ponta Grossa-Curitiba São Paulo-Curitiba Curitiba-Joinville Joinville-Balneário Camboriú Balneário Camboriú-Florianópolis Florianópolis-Criciúma Criciúma-Porto Alegre Ponta Grossa-Chapecó Chapecó-Erechim Erechim-Caxias do Sul Caxias do Sul-Porto Alegre Porto Alegre-Pelotas'''
ns=sorted(C,key=len,reverse=True); L=[]; r=E.replace('del_Rei','del-Rei').replace('\n',' ')
while r.strip():
    r=r.strip(); a=next(n for n in ns if r.startswith(n+'-')); r=r[len(a)+1:]; b=next(n for n in ns if r.startswith(n) and (len(r)==len(n) or r[len(n)]==' ')); r=r[len(b):]; L.append((a,b))
esc=272; MOD=60; R={'Belém':(-48.5,-1.45),'São Luís':(-44.3,-2.55),'Manaus':(-60.0,-3.0),'Natal':(-35.25,-5.8),'Fortaleza':(-38.55,-3.8),'Sobral':(-40.35,-3.7),'Mossoró':(-37.35,-5.2),'Teresina':(-42.75,-5.1),'Marabá':(-49.1,-5.45),'Imperatriz':(-47.4,-5.5),'Iguatu':(-39.3,-6.45),'João Pessoa':(-34.9,-7.1),'Campina Grande':(-35.9,-7.2),'Sousa':(-38.2,-6.75),'Juazeiro do Norte':(-39.3,-7.2),'Recife':(-34.95,-8.05),'Caruaru':(-35.97,-8.28),'Santa Cruz do Capibaribe':(-36.5,-8.1),'Salgueiro':(-39.1,-8.07),'Arapiraca':(-36.66,-9.75),'Maceió':(-35.75,-9.62),'Itabaiana':(-37.43,-10.68),'Taguatinga':(-48.0,-15.7),'Ceilândia':(-48.3,-15.7),'Gama':(-47.9,-16.0),'Aracaju':(-37.1,-10.92),'Feira de Santana':(-38.97,-12.25),'Cuiabá':(-56.1,-15.55),'Anápolis':(-48.95,-16.33),'Rondonópolis':(-54.6,-16.47),'Goiânia':(-49.3,-16.7),'Salvador':(-38.45,-12.9),'Patos de Minas':(-46.5,-18.6),'Belo Horizonte':(-43.95,-19.9),'Ribeirão Preto':(-47.8,-21.2),'Mirassol':(-49.5,-20.8),'São João del-Rei':(-44.25,-21.1),'Campos':(-41.35,-21.7),'Limeira':(-47.4,-22.55),'Novo Horizonte':(-49.2,-21.45),'Volta Redonda':(-44.1,-22.45),'Bauru':(-49.07,-22.3),'Bragança Paulista':(-46.55,-22.95),'Campinas':(-47.05,-22.85),'Piracicaba':(-47.65,-22.72),'Rio de Janeiro':(-43.35,-22.85),'Maringá':(-51.95,-23.4),'Londrina':(-51.15,-23.3),'Jundiaí':(-46.9,-23.2),'Itu':(-47.3,-23.25),'São Paulo':(-46.65,-23.55),'Ponta Grossa':(-50.15,-25.1),'Curitiba':(-49.3,-25.4),'Chapecó':(-52.6,-27.05),'Joinville':(-48.95,-26.3),'Erechim':(-52.3,-27.65),'Santos':(-46.35,-23.9),'Balneário Camboriú':(-48.7,-27.0),'Caxias do Sul':(-51.2,-29.15),'Criciúma':(-49.45,-28.7),'Florianópolis':(-48.6,-27.6),'Porto Alegre':(-51.15,-30.0),'Pelotas':(-52.35,-31.7)}
ESC=315; proj=lambda lo,la:[(lo+74)*.966*ESC,(5.3-la)*ESC]
R.update({'Guarulhos':(-46.5,-23.3),'Osasco':(-46.9,-23.5),'São Caetano':(-46.5,-23.7),'Santo André':(-46.4,-23.7),'São Bernardo':(-46.6,-23.8),'Mesquita':(-43.5,-22.7),'Madureira':(-43.6,-22.9),'Bangu':(-43.6,-23.0),'Niterói':(-42.9,-22.9)})
R['Santa Cruz do Capibaribe']=(-37.1,-8.1)
X={k:proj(*R[k]) for k in C}
SPX,SPY=proj(*R['São Paulo']); SPY+=300
for k,(dx,dy) in {'São Paulo':(0,0),'Jundiaí':(-470,-620),'Campinas':(-480,-1090),'Bragança Paulista':(150,-1000),'Itu':(-930,-430),'Piracicaba':(-930,-880),'Limeira':(-930,-1330),'Ribeirão Preto':(-560,-1620),'Bauru':(-1380,-520),'Novo Horizonte':(-1380,-970),'Mirassol':(-1380,-1420),'Londrina':(-1480,20),'Maringá':(-1930,0),'Santos':(30,1150),'Curitiba':(-900,640),'Ponta Grossa':(-1400,480),'Joinville':(-640,1150),'Balneário Camboriú':(-600,1600),'Florianópolis':(-470,2050),'Criciúma':(-850,2200),'Chapecó':(-1850,900),'Erechim':(-1800,1350),'Caxias do Sul':(-1450,1800),'Porto Alegre':(-1400,2330),'Pelotas':(-1650,2900),'Rio de Janeiro':(1500,-60),'Volta Redonda':(640,-800),'São João del-Rei':(740,-1250),'Belo Horizonte':(800,-1800),'Campos':(2030,-950),'Patos de Minas':(170,-2030),'Taguatinga':(20,-3000),'Goiânia':(-1020,-2430),'Anápolis':(-560,-2480)}.items(): X[k]=[SPX+dx,SPY+dy]
for k,p in {'Maceió':(-35.6,-10.0),'Arapiraca':(-37.1,-10.1),'Itabaiana':(-37.9,-10.9),'Aracaju':(-36.7,-11.7),'Salvador':(-38.2,-13.5),'Feira de Santana':(-39.3,-12.3),'Natal':(-35.0,-5.3),'João Pessoa':(-34.6,-6.8),'Mossoró':(-37.0,-4.9),'Campina Grande':(-36.1,-7.0),'Sobral':(-41.0,-3.7)}.items(): X[k]=proj(*p)
X['Cuiabá'][1]-=150; X['Rondonópolis'][1]-=150; O={k:v[:] for k,v in X.items()}; R={k:max(Q[v[2]])*MOD/2 for k,v in C.items()}; ks=list(C); GRUDA={'Guarulhos':('São Paulo',210,-510),'Osasco':('São Paulo',-510,-210),'São Bernardo':('São Paulo',-30,510),'São Caetano':('São Paulo',150,510),'Santo André':('São Paulo',330,510),'Mesquita':('Rio de Janeiro',-330,-510),'Madureira':('Rio de Janeiro',-510,-150),'Bangu':('Rio de Janeiro',-510,30),'Niterói':('Rio de Janeiro',630,-60),'Ceilândia':('Taguatinga',-430,0),'Gama':('Taguatinga',240,330)}
raiz=lambda k:GRUDA[k][0] if k in GRUDA else k
cola={frozenset((a,b)) for a in C for b in C if a!=b and raiz(a)==raiz(b)}
FOLGA=150; HX={k:Q[v[2]][0]*MOD/2 for k,v in C.items()}; HY={k:Q[v[2]][1]*MOD/2 for k,v in C.items()}

for k,v in C.items():
    if v[2]==P: HX[k]=HY[k]=215
HX.update({'Madureira':340,'Bangu':340,'Guarulhos':290,'Mesquita':290}); HY.update({'São Bernardo':290,'São Caetano':290,'Santo André':290})
def vao(a,b): return max(abs(X[b][0]-X[a][0])-HX[a]-HX[b],abs(X[b][1]-X[a][1])-HY[a]-HY[b])
def igual(l,z):
    m=sum(X[k][z] for k in l)/len(l)
    for k in l: X[k][z]=m
N=4000
def prende():
    for k,(c,dx,dy) in GRUDA.items(): X[k]=[X[c][0]+dx,X[c][1]+dy]
prende()
for it in range(N):
    forca=.02 if it<N*.85 else 0
    for i,a in enumerate(ks):
        for b in ks[i+1:]:
            if frozenset((a,b)) in cola: continue
            f=FOLGA; v=vao(a,b)
            if v<f-.01:
                dx=X[b][0]-X[a][0]; dy=X[b][1]-X[a][1]; px=abs(dx)-HX[a]-HX[b]; py=abs(dy)-HY[a]-HY[b]; z=0 if px>=py else 1; e=(f-v)/2*.6; s=1 if (dx,dy)[z]>=0 else -1; X[raiz(a)][z]-=s*e; X[raiz(b)][z]+=s*e; prende()
    for k in ks:
        for z in (0,1): X[k][z]+=(O[k][z]-X[k][z])*forca
    prende()
    igual(['Recife','Caruaru','Santa Cruz do Capibaribe','Salgueiro'],1); igual(['Fortaleza','Iguatu','Juazeiro do Norte','Salgueiro'],0); igual(['Fortaleza','Sobral'],1)
vs=sorted((vao(a,b),a,b) for i,a in enumerate(ks) for b in ks[i+1:] if frozenset((a,b)) not in cola); print('menor vão',[(round(v),a,b) for v,a,b in vs[:5]])
VEL=25; W={k:[] for k in C}; SIN=lambda a,b:1.0 if math.dist(X[a],X[b])<900 else 1.1
for a,b in L: d=math.dist(X[a],X[b])*SIN(a,b); W[a].append((b,d)); W[b].append((a,d))
def rota(o):
    d={o:0}; q=[(0,o)]; pai={}
    while q:
        x,u=heapq.heappop(q)
        if x>d[u]: continue
        for v,w in W[u]:
            if x+w<d.get(v,1e18): d[v]=x+w; pai[v]=u; heapq.heappush(q,(x+w,v))
    return d,pai
D={k:rota(k)[0] for k in C}; t=lambda a,b:D[a][b]/VEL/60
print('núcleos',len(C),{z:sum(1 for v in C.values() if v[2]==z) for z in Q},'trechos',len(L)); assert all(len(D[k])==len(C) for k in C)
for a,b in [('Fortaleza','Juazeiro do Norte'),('Salgueiro','Recife'),('Fortaleza','Recife'),('Fortaleza','Porto Alegre'),('São Paulo','Rio de Janeiro'),('Campina Grande','João Pessoa')]: print('%s → %s %.1f min'%(a,b,t(a,b)))
al=sorted((t(a,b),a,b) for a in C for b in C if a<b); print('mediana %.1f maior %.1f %s'%(al[len(al)//2][0],al[-1][0],al[-1][1:])); tr=sorted(math.dist(X[a],X[b])*SIN(a,b)/VEL for a,b in L if frozenset((a,b)) not in cola); print('trecho mediano %.0f s, menor %.0f, maior %.0f'%(tr[len(tr)//2],tr[0],tr[-1]))
p,c=rota('Fortaleza')[1],'Porto Alegre'; cam=[c]
while c!='Fortaleza': c=p[c]; cam.append(c)
print(' > '.join(cam[::-1]))


for k,v in C.items():
    if v[2]==P: HX[k]=HY[k]=150
PEQ={k for k,v in C.items() if v[2]==V}; SEM={'Guarulhos','Osasco','Niterói'}; DOIS=set(); h=90; E_=120; VIA=118
TRACO={'Guarulhos':('h',-1),'Osasco':('v',-1),'São Bernardo':('v',-1),'Mesquita':('h',-1),'Niterói':('v',1),'Taguatinga':('h',-1),'Ceilândia':('h',-1),'Gama':('v',-1)}; SO_AV={'São Caetano','Santo André','Madureira','Bangu'}
viz={k:[] for k in C}
for a,b in L: viz[a].append(b); viz[b].append(a)
for k in PEQ:
    if k in TRACO or k in SO_AV: continue
    D_=[(X[b][0]-X[k][0],X[b][1]-X[k][1]) for b in viz[k]]; D_=[(x/math.hypot(x,y),y/math.hypot(x,y)) for x,y in D_]; o='h' if sum(abs(x) for x,y in D_)>sum(abs(y) for x,y in D_) else 'v'; z=1 if o=='h' else 0
    lado_=[d[z] for d in D_ if abs(d[z])>.75]; TRACO[k]=(o,(1 if sum(lado_)>0 else -1) if lado_ else (-1 if o=='h' else 1))
for k in ('Santa Cruz do Capibaribe','Caruaru','Arapiraca','Sobral','Londrina','Ponta Grossa'): TRACO[k]=('h',-1)
for k in ('Iguatu','Juazeiro do Norte','Salgueiro'): TRACO[k]=('v',1)
def pontas(k):
    o,s=TRACO[k]; x,y=X[k]; return [(x-h-14,y+s*VIA),(x+h+14,y+s*VIA)] if o=='h' else [(x+s*VIA,y-h-14),(x+s*VIA,y+h+14)]
def borda(k,p):
    hx,hy=(HX[k],HY[k]) if k not in PEQ else (h,h); x,y=X[k]; px=min(max(p[0],x-hx+30),x+hx-30); py=min(max(p[1],y-hy+30),y+hy-30)
    if abs(p[0]-x)-hx>abs(p[1]-y)-hy: return (x+math.copysign(hx,p[0]-x),py)
    return (px,y+math.copysign(hy,p[1]-y))
def liga(a,b):
    A=pontas(a) if a in TRACO else None; B=pontas(b) if b in TRACO else None
    if A and B: return min(((p,q) for p in A for q in B),key=lambda s:math.dist(*s))
    if A: p=min(A,key=lambda p:math.dist(p,borda(b,p))); return p,borda(b,p)
    if B: q=min(B,key=lambda q:math.dist(q,borda(a,q))); return borda(a,q),q
    p=borda(a,X[b]); q=borda(b,p); return borda(a,q),q
def quadras(k):
    o,s=TRACO.get(k,('v',1)); x,y=X[k]; cap=raiz(k)
    if k in SEM and k!='Guarulhos': return []
    cand=[(0,-s),(-1,0),(1,0)] if o=='h' else [(-s,0),(0,1),(0,-1)]
    if k in('São Bernardo','São Caetano','Santo André'): cand=[(0,1)]
    elif k in SO_AV: cand=[(1 if x>X[cap][0] else -1,0)]
    for dx,dy in cand:
        c=(x+dx*(h+12+E_/2),y+dy*(h+12+E_/2))
        if cap==k or not(abs(c[0]-X[cap][0])<HX[cap]+E_/2 and abs(c[1]-X[cap][1])<HY[cap]+E_/2): break
    if k in DOIS: return [(c[0]+(64*i if dy else 0),c[1]+(64*i if dx else 0)) for i in (-1,1)]
    return [c]
mx,my=-250,-420; Lx=max(v[0] for v in X.values())+700-mx; Ly=max(v[1] for v in X.values())+620-my; Kk=3000/Ly; I=Image.new('RGB',(int(Lx*Kk)+20,int(Ly*Kk)+120),(24,40,30)); d=ImageDraw.Draw(I); F=lambda n,b='-Bold':ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%b,n); T=lambda v:((v[0]-mx)*Kk+10,(v[1]-my)*Kk+110)
def cxa(c,a,b,cor,borda_=(15,20,15),w=2): p=T((c[0]-a,c[1]-b)); q=T((c[0]+a,c[1]+b)); d.rectangle([*p,*q],fill=cor,outline=borda_,width=w)
rj=X['Rio de Janeiro']; p=T((rj[0]+HX['Rio de Janeiro'],rj[1]-420)); q=T((X['Niterói'][0]-h,rj[1]+420)); d.rectangle([*p,*q],fill=(60,110,160))
FD=Image.open(S+'geo/fundo.png'); fx0,fy0,fP=json.load(open(S+'geo/fundo.json')); z=fP*Kk; FD=FD.resize((int(FD.width*z),int(FD.height*z)),Image.LANCZOS); px,py=T((fx0,fy0)); I.paste(FD,(int(px),int(py))); d=ImageDraw.Draw(I)
RIOS=json.load(open(S+'geo/rios.json'))
for nome,w,pts in RIOS:
    q=[T(p) for p in pts]; r=max(3,w*Kk); d.line(q,fill=(38,84,128),width=int(r+3),joint='curve'); d.line(q,fill=(92,160,205),width=int(r),joint='curve')
d.rectangle([0,0,I.width,104],fill=(24,40,30))
p=T((rj[0]+HX['Rio de Janeiro'],rj[1]-420)); q=T((X['Niterói'][0]-h,rj[1]+470)); d.rectangle([*p,*q],fill=(86,158,196))
VIAC=(60,60,64)
for k in TRACO: d.line([T(p) for p in pontas(k)],fill=VIAC,width=10)
SEG={}
for a,b in L:
    if (a in SO_AV or b in SO_AV): continue
    if frozenset((a,b)) in cola and raiz(a)!='Taguatinga': 
        if 'Niterói' in (a,b): d.line([T((rj[0]+400,X['Niterói'][1])),T(X['Niterói'])],fill=(220,220,210),width=5)
        else: c=a if a in TRACO else b; [d.line([T(p),T(borda(raiz(c),p))],fill=VIAC,width=10) for p in pontas(c)[1:]]
        continue
    s=liga(a,b); SEG[a,b]=s; d.line([T(s[0]),T(s[1])],fill=VIAC,width=10)
ESTR=[]
for k in TRACO: ESTR.append(pontas(k))
for s in SEG.values(): ESTR.append(list(s))
for p,q in ESTR: d.line([T(p),T(q)],fill=(250,214,90),width=2)
def cruza(a,b,c,e):
    r=(b[0]-a[0],b[1]-a[1]); s=(e[0]-c[0],e[1]-c[1]); D=r[0]*s[1]-r[1]*s[0]
    if abs(D)<1e-9: return None
    t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/D; u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/D
    return (a[0]+r[0]*t,a[1]+r[1]*t) if 0<=t<=1 and 0<=u<=1 else None
PONTES=[]
for p,q in ESTR:
    L0=math.dist(p,q) or 1; ux,uy=(q[0]-p[0])/L0,(q[1]-p[1])/L0
    for nome,w,pts in RIOS:
        for c,e in zip(pts,pts[1:]):
            x=cruza(p,q,c,e)
            if x and all(math.dist(x,o[1])>120 for o in PONTES):
                PONTES.append((nome,x)); m=w/2+26; a1=T((x[0]-ux*m,x[1]-uy*m)); b1=T((x[0]+ux*m,x[1]+uy*m)); d.line([a1,b1],fill=(40,32,26),width=17); d.line([a1,b1],fill=(236,226,204),width=13); d.line([a1,b1],fill=(70,70,74),width=6)
from collections import Counter; print('pontes',len(PONTES),dict(Counter(n for n,_ in PONTES)))
cor={G:(222,72,52),N4:(240,140,60),M:(242,200,80),P:(125,190,235)}; VERDE=(160,220,140); EST=(245,245,245)
for k,v in C.items():
    if k in PEQ:
        cxa(X[k],h,h,VERDE,(15,20,15) if raiz(k)==k or raiz(k)=='Taguatinga' or k=='Niterói' else VERDE,2)
        for i in (-1,1): d.line([T((X[k][0]+30*i,X[k][1]-h)),T((X[k][0]+30*i,X[k][1]+h))],fill=(110,160,95)); d.line([T((X[k][0]-h,X[k][1]+30*i)),T((X[k][0]+h,X[k][1]+30*i))],fill=(110,160,95))
        for c in quadras(k):
            cxa(c,58,58,(170,190,215) if k=='Guarulhos' else EST)
            if k!='Guarulhos': p=T((c[0]-30,c[1]-38)); q=T((c[0]+30,c[1]+38)); d.ellipse([*p,*q],fill=(70,150,70))
    else:
        cxa(X[k],HX[k],HY[k],cor[v[2]]); esc_=tuple(int(c*.84) for c in cor[v[2]])
        for n in range(1,Q[v[2]][0]): q=X[k][0]-HX[k]+60*n; d.line([T((q,X[k][1]-HY[k]+6)),T((q,X[k][1]+HY[k]-6))],fill=esc_)
        for n in range(1,Q[v[2]][1]): q=X[k][1]-HY[k]+60*n; d.line([T((X[k][0]-HX[k]+6,q)),T((X[k][0]+HX[k]-6,q))],fill=esc_)
UM={'João Pessoa','Mossoró','Campina Grande'}; EX={}
for k,v in C.items():
    if v[2]!=P: continue
    mel=None
    for dx,dy in ((0,1),(-1,0),(1,0),(0,-1)):
        c=(X[k][0]+dx*(150+12+60),X[k][1]+dy*(150+12+60)); la,lb=(60,60) if k in UM else ((124,60) if dy else (60,124))
        f=min(max(abs(X[b][0]-c[0])-HX[b]*(.6 if b in PEQ else 1)-la,abs(X[b][1]-c[1])-HY[b]*(.6 if b in PEQ else 1)-lb) for b in ks if b!=k)
        for s in SEG.values():
            for q in range(21): p=(s[0][0]+(s[1][0]-s[0][0])*q/20,s[0][1]+(s[1][1]-s[0][1])*q/20); f=min(f,max(abs(p[0]-c[0])-la,abs(p[1]-c[1])-lb))
        if mel is None or f>mel[0]: mel=(f,c,dy)
    f,c,dy=mel; EX[k]=round(f)
    for c in ([c] if k in UM else [(c[0]+(64*i if dy else 0),c[1]+(0 if dy else 64*i)) for i in (-1,1)]): cxa(c,58,58,EST); p=T((c[0]-30,c[1]-38)); q=T((c[0]+30,c[1]+38)); d.ellipse([*p,*q],fill=(70,150,70))
print('folga dos estádios do nível 2',EX)
def nome_solto(txt,x,y,n,cor_,ang=0,esp=0,it=True):
    global I,d
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if it else '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n); w=int(sum(d.textlength(c,font=f)+esp for c in txt))+20; L_=Image.new('RGBA',(w,n*2),(0,0,0,0)); dl=ImageDraw.Draw(L_); px=10
    for c in txt: dl.text((px,n*.3),c,font=f,fill=cor_,stroke_width=max(2,n//14),stroke_fill=(20,30,24,150)); px+=dl.textlength(c,font=f)+esp
    L_=L_.rotate(ang,expand=True,resample=Image.BICUBIC); u=T((x,y)); I.paste(L_,(int(u[0]-L_.width/2),int(u[1]-L_.height/2)),L_); d=ImageDraw.Draw(I)
BR=(255,255,255,225)
try: nome_solto
except NameError: pass
for txt,x,y,n in [('AMAZÔNIA',285,655,96),('CERRADO',852,1290,50),('CAATINGA',1408,690,36),('MATA',1462,1112,36),('ATLÂNTICA',1462,1142,36),('PANTANAL',808,1205,30),('PAMPA',852,1745,52)]: nome_solto(txt,(x*1.5696-10)/Kk+mx,(y*1.5696-110)/Kk+my,n,BR,0,n*.14,False)
AZ=(214,238,255,255)
for nome,w,pts in RIOS:
    if nome in ('Cuiabá','Jacuí','Jaguaribe','Tietê','Paranaíba'): continue
    fr={'Solimões e Amazonas':.27,'Paraíba do Sul':.5,'São Francisco':.3,'Tietê':.86,'Doce':.3,'Tocantins':.2,'Paranaíba':.3,'Parnaíba':.2,'Iguaçu':.84,'Uruguai':.66,'Paraguai':.72,'Grande':.52}.get(nome,.5)
    i_=int(len(pts)*fr); a_,b_=pts[max(0,i_-6)],pts[min(len(pts)-1,i_+6)]; ang=-math.degrees(math.atan2(b_[1]-a_[1],b_[0]-a_[0])); ang=(ang+90)%180-90; nx,ny=-(b_[1]-a_[1]),(b_[0]-a_[0]); k_=math.hypot(nx,ny) or 1; s_=(1 if ny/k_<0 else -1)*(-1 if nome in('Tapajós','Grande','Paraguai','Parnaíba','Iguaçu') else 1)
    nome_solto('Rio '+nome if nome!='Solimões e Amazonas' else 'Rio Amazonas',pts[i_][0]+s_*nx/k_*(w/2+62),pts[i_][1]+s_*ny/k_*(w/2+62),24 if w>40 else 19,AZ,ang)
for (a,b),s in SEG.items():
    m=('%.1f'%(math.dist(X[a],X[b])*SIN(a,b)/VEL/60)).replace('.',','); x,y=T(((s[0][0]+s[1][0])/2,(s[0][1]+s[1][1])/2)); w=d.textlength(m,font=F(17)); d.rectangle([x-w/2-3,y-10,x+w/2+3,y+11],fill=(24,40,30)); d.text((x-w/2,y-10),m,font=F(17),fill=(255,255,255))
for k,v in C.items():
    if k not in PEQ:
        n={G:27,N4:24,M:20,P:16}[v[2]]
        while True:
            f=F(n); ls=[]
            for w in k.split():
                if ls and d.textlength(ls[-1]+' '+w,font=f)<=HX[k]*2*Kk-10: ls[-1]+=' '+w
                else: ls.append(w)
            if max(d.textlength(s,font=f) for s in ls)<=HX[k]*2*Kk-10: break
            n-=1
        x,y=T(X[k])
        for q,s in enumerate(ls): d.text((x-d.textlength(s,font=f)/2,y-n*1.15*len(ls)/2+q*n*1.15),s,font=f,fill=(20,20,20))
        continue
    f=F(18); o,s=TRACO.get(k,('v',-1)); qs=quadras(k); ps=k.split(); ls=[k]
    if d.textlength(k,font=f)>118 and len(ps)>1: c_=min(range(1,len(ps)),key=lambda c:max(d.textlength(' '.join(ps[:c]),font=f),d.textlength(' '.join(ps[c:]),font=f))); ls=[' '.join(ps[:c_]),' '.join(ps[c_:])]
    w=max(d.textlength(l,font=f) for l in ls); x0,x1=T((X[k][0]-h,0))[0],T((X[k][0]+h,0))[0]
    def poe(px,py,al):
        for q,l in enumerate(ls): z=d.textlength(l,font=f); d.text((px+(0 if al=='e' else w-z if al=='d' else (w-z)/2),py+q*20),l,font=f,fill=(255,255,255),stroke_width=3,stroke_fill=(20,28,22))
    meio=len(ls)*20/2
    if k=='Santo André': px,py=T((X[k][0]+h+12,X[k][1])); poe(px,py-meio,'e')
    elif k=='São Caetano': px,py=T((qs[0][0],qs[0][1]+64)); poe(px-w/2,py,'c')
    elif k in('Madureira','Bangu'): px,py=T((qs[0][0]-66,qs[0][1])); poe(px-w,py-meio,'d')
    elif k in('Feira de Santana','Bragança Paulista'): px,py=T((qs[0][0]-66 if k[0]=='F' else X[k][0]-h-10,X[k][1]+20)); poe(px-w,py-meio,'d')
    elif k=='Osasco': px,py=T((X[k][0]-VIA-14,X[k][1]+30)); poe(px-w,py-meio,'d')
    elif k in('Guarulhos','Mesquita'): px,py=T((X[k][0]-h-142,X[k][1]+10)); poe(px-w,py-meio,'d')
    elif k=='São Bernardo': px,py=T((X[k][0]-VIA-12,X[k][1]+10)); poe(px-w,py-meio,'d')
    elif k=='Niterói': px,py=T((X[k][0]+VIA+14,X[k][1]+20)); poe(px,py-meio,'e')
    elif (o,s)==('h',1): px,py=T((qs[0][0]+66,qs[0][1])); poe(px,py-meio,'e')
    else:
        y=T((0,max([X[k][1]+h]+[c[1]+58 for c in qs if c[1]>X[k][1]+h or len(qs)>1])))[1]+3
        if o=='v': poe(x1-w-12 if s>0 else x0+12,y,'d' if s>0 else 'e')
        else: poe((x0+x1)/2-w/2,y,'c')
for i,(c,s) in enumerate([(cor[G],'Nível 5: 14×14'),(cor[N4],'Nível 4: 9×9'),(cor[M],'Nível 3: 8×8'),(cor[P],'Nível 2: 5×5'),(VERDE,'Nível 1: 3×3'),(EST,'Estádio, fora da grade'),((170,190,215),'Aeroporto de Guarulhos')]): yy=I.height-310+40*i; lx=I.width-420; d.rectangle([lx,yy,lx+28,yy+28],fill=c); d.text((lx+40,yy),s,font=F(21),fill=(255,255,255))
ImageDraw.Draw(I); d=ImageDraw.Draw(I); d.text((20,14),'O Brasil do jogo: %d cidades, biomas e rios'%len(C),font=F(38),fill=(255,255,255)); d.text((20,64),'Cada quadradinho é um quarteirão. Os números são minutos de ônibus. A faixa clara na estrada é ponte.',font=F(22,''),fill=(210,220,210))
I.save(S+'brasil9.png'); print(I.size,'cidades',len(C),'pequenas',len(PEQ)); json.dump({'X':X,'L':L,'T':{k:('Pequena' if k in PEQ else v[2]) for k,v in C.items()},'via':TRACO},open(S+'brasil9.json','w'))
tp=sorted(math.dist(X[a],X[b])*SIN(a,b)/VEL/60 for a,b in L if a in PEQ and b in PEQ and raiz(a)!=raiz(b)); print('entre pequenas: %.2f a %.2f, mediana %.2f'%(tp[0],tp[-1],tp[len(tp)//2]))

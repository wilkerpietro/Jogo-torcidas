import json,math,heapq
from PIL import Image,ImageDraw,ImageFont
import os; S=os.environ['PASTA'].rstrip('/')+'/'
G,M,P,V='Nível 5','Nível 3','Nível 2','Nível 1'; N4='Nível 4'; Q={G:(11,11),N4:(9,9),M:(6,6),P:(5,5),V:(5,5)}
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
for k,(dx,dy) in {'São Paulo':(0,0),'Jundiaí':(-470,-620),'Campinas':(-480,-1090),'Bragança Paulista':(150,-1000),'Itu':(-930,-430),'Piracicaba':(-930,-880),'Limeira':(-930,-1330),'Ribeirão Preto':(-560,-1620),'Bauru':(-1380,-520),'Novo Horizonte':(-1380,-970),'Mirassol':(-1380,-1420),'Londrina':(-1480,20),'Maringá':(-1930,0),'Santos':(30,1150),'Curitiba':(-900,640),'Ponta Grossa':(-1400,480),'Joinville':(-640,1150),'Balneário Camboriú':(-600,1600),'Florianópolis':(-470,2050),'Criciúma':(-850,2200),'Chapecó':(-1850,900),'Erechim':(-1800,1350),'Caxias do Sul':(-1450,1800),'Porto Alegre':(-1400,2330),'Pelotas':(-1650,2900),'Rio de Janeiro':(1500,-60),'Volta Redonda':(640,-800),'São João del-Rei':(740,-1250),'Belo Horizonte':(800,-1800),'Campos':(2030,-950),'Patos de Minas':(170,-2030),'Taguatinga':(20,-3000),'Goiânia':(-1020,-2430),'Anápolis':(-560,-2480)}.items(): X[k]=[SPX+dx*.9,SPY+dy*.9]
for k,p in {'Maceió':(-35.6,-10.0),'Arapiraca':(-37.1,-10.1),'Itabaiana':(-37.9,-10.9),'Aracaju':(-36.7,-11.7),'Salvador':(-38.2,-13.5),'Feira de Santana':(-39.3,-12.3),'Natal':(-35.0,-5.3),'João Pessoa':(-34.6,-6.8),'Mossoró':(-37.0,-4.9),'Campina Grande':(-36.1,-7.0),'Sobral':(-41.0,-3.7)}.items(): X[k]=proj(*p)
X['Cuiabá'][1]-=150; X['Rondonópolis'][1]-=150; O={k:v[:] for k,v in X.items()}; R={k:max(Q[v[2]])*MOD/2 for k,v in C.items()}; ks=list(C); GRUDA={'Guarulhos':('São Paulo',180,-420),'Osasco':('São Paulo',-420,-180),'São Bernardo':('São Paulo',-180,420),'São Caetano':('São Paulo',0,420),'Santo André':('São Paulo',180,420),'Mesquita':('Rio de Janeiro',-240,-420),'Madureira':('Rio de Janeiro',-420,-120),'Bangu':('Rio de Janeiro',-420,60),'Niterói':('Rio de Janeiro',540,-60),'Ceilândia':('Taguatinga',-430,0),'Gama':('Taguatinga',240,330)}
raiz=lambda k:GRUDA[k][0] if k in GRUDA else k
cola={frozenset((a,b)) for a in C for b in C if a!=b and raiz(a)==raiz(b)}
FOLGA=150; HX={k:Q[v[2]][0]*MOD/2 for k,v in C.items()}; HY={k:Q[v[2]][1]*MOD/2 for k,v in C.items()}

for k,v in C.items():
    if v[2]==P: HX[k]=HY[k]=228
    elif v[2]==M: HX[k]=HY[k]=258
    elif v[2] in(G,N4): HX[k]+=25; HY[k]+=25
HX.update({'Madureira':340,'Bangu':340,'Guarulhos':290,'Mesquita':290,'Niterói':170}); HY.update({'São Bernardo':290,'São Caetano':290,'Santo André':290})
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
    else: HX[k]=Q[v[2]][0]*30; HY[k]=Q[v[2]][1]*30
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
        c=(x+dx*(h+22+E_/2),y+dy*(h+22+E_/2))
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
# ---- o dono, 02/01: "no encontro entre duas estradas ou mais, faça uma rotatória conectando-as"
ROT=[]; ESTICA={}; LIG={}
def normais(): return [(a,b) for a,b in L if a not in SO_AV and b not in SO_AV and not (frozenset((a,b)) in cola and raiz(a)!='Taguatinga')]
for a,b in normais(): LIG[a,b]=[tuple(p) for p in liga(a,b)]
_ch=lambda p:(round(p[0]),round(p[1])); _pt={}
for ab,s in LIG.items():
    for z in (0,1): _pt.setdefault(_ch(s[z]),[]).append((ab,z))
def faz_rot(c,lst,extra,cid):
    for ab,z in lst: LIG[ab][z]=c
    br=[]
    for ab,z in lst: o=LIG[ab][1-z]; br.append([ab[1] if ab[0]==cid else ab[0],o])
    br.append([cid,extra]); ROT.append({'p':c,'cidade':cid,'saidas':br})
for ch,lst in _pt.items():
    if len(lst)<2: continue
    k=min(TRACO,key=lambda k:min(math.dist(ch,p) for p in pontas(k))); ps=pontas(k); i=0 if math.dist(ps[0],ch)<math.dist(ps[1],ch) else 1; p,q=ps[i],ps[1-i]; L0=math.dist(p,q); c=(p[0]+(p[0]-q[0])/L0*46,p[1]+(p[1]-q[1])/L0*46); ESTICA[k,i]=c; faz_rot(c,lst,q,k)
_k=list(_pt)
for i,a in enumerate(_k):
    for b in _k[i+1:]:
        if 1<math.dist(a,b)<70:
            lst=_pt[a]+_pt[b]; cid=set(lst[0][0])&set(lst[1][0])
            if len(lst)==2 and cid: cid=cid.pop(); m=((a[0]+b[0])/2,(a[1]+b[1])/2); u_=(m[0]-X[cid][0],m[1]-X[cid][1]); n_=math.hypot(*u_); c=(m[0]+u_[0]/n_*62,m[1]+u_[1]/n_*62); faz_rot(c,lst,m,cid); LIG['acesso',cid]=[c,m]
_pontas=pontas
def pontas(k): r=list(_pontas(k)); return [ESTICA.get((k,i),r[i]) for i in (0,1)]
for r in ROT:
    a=sorted(math.degrees(math.atan2(-(o[1]-r['p'][1]),o[0]-r['p'][0]))%360 for _,o in r['saidas']); r['graus']=[round(math.degrees(math.atan2(-(o[1]-r['p'][1]),o[0]-r['p'][0])))%360 for _,o in r['saidas']]; r['aperto']=min((a[(i+1)%len(a)]-a[i])%360 for i in range(len(a)))
print('rotatórias',len(ROT),'menor ângulo entre duas saídas %.0f'%min(r['aperto'] for r in ROT),[r['cidade'] for r in ROT])
for k in TRACO: d.line([T(p) for p in pontas(k)],fill=VIAC,width=10)
SEG={}
for a,b in L:
    if (a in SO_AV or b in SO_AV): continue
    if frozenset((a,b)) in cola and raiz(a)!='Taguatinga': 
        if 'Niterói' in (a,b): d.line([T((rj[0]+400,X['Niterói'][1])),T(X['Niterói'])],fill=(220,220,210),width=5)
        else: c=a if a in TRACO else b; [d.line([T(p),T(borda(raiz(c),p))],fill=VIAC,width=10) for p in pontas(c)[1:]]
        continue
    s=LIG[a,b]; SEG[a,b]=s; d.line([T(s[0]),T(s[1])],fill=VIAC,width=10)
ESTR=[]
for k_,s_ in LIG.items():
    if k_[0]=='acesso': d.line([T(s_[0]),T(s_[1])],fill=VIAC,width=10); ESTR.append(list(s_))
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
def desenha_rot():
    for r in ROT: x,y=T(r['p']); d.ellipse([x-15,y-15,x+15,y+15],fill=VIAC,outline=(250,214,90),width=2); d.ellipse([x-7,y-7,x+7,y+7],fill=(92,170,84),outline=(240,240,230),width=2)
desenha_rot()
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
        cxa(X[k],HX[k]+25,HY[k]+25,tuple(int(c*.72) for c in cor[v[2]])); cxa(X[k],HX[k],HY[k],cor[v[2]]); esc_=tuple(int(c*.84) for c in cor[v[2]])
        for n in range(1,Q[v[2]][0]): q=X[k][0]-HX[k]+60*n; d.line([T((q,X[k][1]-HY[k]+6)),T((q,X[k][1]+HY[k]-6))],fill=esc_)
        for n in range(1,Q[v[2]][1]): q=X[k][1]-HY[k]+60*n; d.line([T((X[k][0]-HX[k]+6,q)),T((X[k][0]+HX[k]-6,q))],fill=esc_)
import sys; sys.path.insert(0,S); import plantas as PL, itertools as IT
EX={}; FORA={}
def bola(c,r=58): cxa(c,r,r,EST); p=T((c[0]-r*.52,c[1]-r*.66)); q=T((c[0]+r*.52,c[1]+r*.66)); d.ellipse([*p,*q],fill=(70,150,70))
for k,v in C.items():
    if v[2] in(G,N4):
        n_=Q[v[2]][0]; L_=PL.dentroDaGrade(k,n_)
        for e in L_: q_=e['k']*30; bola((X[k][0]-HX[k]+e['cel'][0]*60+q_,X[k][1]+HY[k]-e['cel'][1]*60-q_),q_-5)
        continue
    if v[2] not in(P,M): continue
    ne=len(PL.EST[k]); hh=HX[k]+37+60; S4={'S':(0,1),'O':(-1,0),'L':(1,0),'N':(0,-1)}; fo={}
    for l,(dx,dy) in S4.items():
        c=(X[k][0]+dx*hh,X[k][1]+dy*hh); f=min(max(abs(X[b][0]-c[0])-HX[b]*(.6 if b in PEQ else 1)-60,abs(X[b][1]-c[1])-HY[b]*(.6 if b in PEQ else 1)-60) for b in ks if b!=k)
        for s in SEG.values():
            for q in range(31): p=(s[0][0]+(s[1][0]-s[0][0])*q/30,s[0][1]+(s[1][1]-s[0][1])*q/30); f=min(f,max(abs(p[0]-c[0])-60,abs(p[1]-c[1])-60)+25)
        if PL.MAR.get(k)==l or {'Natal':'L','João Pessoa':'L','Santos':'S','Florianópolis':'L','Maceió':'L','Aracaju':'L','São Luís':'N','Belém':'N'}.get(k)==l: f-=60
        fo[l]=(f,c)
    op={frozenset('NS'),frozenset('LO')}; mel=max(IT.permutations(S4,ne),key=lambda cb:sum(min(fo[l][0],120)-(400 if fo[l][0]<5 else 0) for l in cb)+(140 if ne>1 and any(frozenset(z) in op for z in IT.combinations(cb,2)) else 0)); FORA[k]=list(mel); EX[k]=[round(fo[l][0]) for l in mel]
    for l in mel: bola(fo[l][1])
print('folga dos estádios de fora',EX)
def nome_solto(txt,x,y,n,cor_,ang=0,esp=0,it=True):
    global I,d
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if it else '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n); w=int(sum(d.textlength(c,font=f)+esp for c in txt))+20; L_=Image.new('RGBA',(w,n*2),(0,0,0,0)); dl=ImageDraw.Draw(L_); px=10
    for c in txt: dl.text((px,n*.3),c,font=f,fill=cor_,stroke_width=max(2,n//14),stroke_fill=(20,30,24,150)); px+=dl.textlength(c,font=f)+esp
    L_=L_.rotate(ang,expand=True,resample=Image.BICUBIC); u=T((x,y)); I.paste(L_,(int(u[0]-L_.width/2),int(u[1]-L_.height/2)),L_); d=ImageDraw.Draw(I)
BR=(255,255,255,225)
try: nome_solto
except NameError: pass
for txt,x,y,n in [('AMAZÔNIA',225,520,96),('CERRADO',705,1040,48),('CAATINGA',1112,548,38),('MATA',1148,868,36),('ATLÂNTICA',1148,893,36),('PANTANAL',640,950,30),('PAMPA',700,1372,46)]: nome_solto(txt,(x*2-10)/Kk+mx,(y*2-110)/Kk+my,n,BR,0,n*.14,False)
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
        n={G:25,N4:22,M:18,P:16}[v[2]]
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
for i,(c,s) in enumerate([(cor[G],'Nível 5: 11×11'),(cor[N4],'Nível 4: 9×9'),(cor[M],'Nível 3: 6×6'),(cor[P],'Nível 2: 5×5'),(VERDE,'Nível 1: 3×3'),(EST,'Estádio'),((170,190,215),'Aeroporto de Guarulhos')]): yy=I.height-310+40*i; lx=I.width-420; d.rectangle([lx,yy,lx+28,yy+28],fill=c); d.text((lx+40,yy),s,font=F(21),fill=(255,255,255))
ImageDraw.Draw(I); d=ImageDraw.Draw(I); d.text((20,14),'O Brasil do jogo: %d cidades, biomas e rios'%len(C),font=F(38),fill=(255,255,255)); d.text((20,64),'Cada quadradinho é um quarteirão. Os números são minutos de ônibus. A faixa clara na estrada é ponte.',font=F(22,''),fill=(210,220,210))
I.save(S+'brasil10.png')
# ---- o que aparece em cada estrada, conforme o bioma e a distância das cidades
import random as RN, numpy as np
bz=np.load(S+'geo/bio.npz'); bM,bla,blo=bz['M'],bz['lat'],bz['lon']; rn=RN.Random(11)
def onde(p): i,j=int((p[0]-fx0)/fP),int((p[1]-fy0)/fP); j=min(max(j,0),bM.shape[0]-1); i=min(max(i,0),bM.shape[1]-1); return int(bM[j,i]),float(bla[j,i]),float(blo[j,i])
TIPOS={'posto':('P',(30,122,70)),'borracharia':('B',(40,40,44)),'restaurante':('R',(150,60,35)),'policia':('PR',(29,63,120)),'pedagio':('$',(200,150,20)),'casa_abandonada':('A',(120,100,80)),'posto_abandonado':('X',(95,80,70)),'barraca':('F',(210,90,40)),'capela':('+',(70,120,170)),'hotel':('H',(120,60,140)),'trem':('T',(160,45,40)),'silos':('S',(150,150,90)),'eolica':('E',(80,160,190)),'taipa':('C',(160,120,60)),'balsa':('~',(20,90,140)),'obra':('O',(217,116,26))}
PESO={1:{'posto':3,'borracharia':2,'casa_abandonada':3,'posto_abandonado':2,'barraca':2,'taipa':3,'policia':1,'obra':3},2:{'posto':3,'borracharia':2,'silos':4,'restaurante':2,'casa_abandonada':2,'posto_abandonado':1,'policia':1,'trem':2,'obra':2,'capela':1},3:{'posto':3,'borracharia':2,'taipa':3,'capela':2,'casa_abandonada':3,'barraca':3,'eolica':3,'posto_abandonado':1,'policia':1,'obra':1},4:{'posto':3,'borracharia':1,'restaurante':4,'hotel':2,'pedagio':3,'policia':2,'barraca':2,'capela':1,'casa_abandonada':1,'obra':2,'trem':1},5:{'posto':2,'taipa':2,'balsa':1,'casa_abandonada':1},6:{'posto':3,'restaurante':3,'silos':2,'policia':1,'casa_abandonada':1,'pedagio':1}}
# o dono, 02/01: "as estradas devem ser 3x menos densas": 53 paradas no Brasil (eram 160); quase sempre pista vazia
EOL={('Fortaleza','Mossoró'),('Sobral','Fortaleza'),('Mossoró','Natal')}; ALVO=52; tot=sum(math.dist(*s) for s in SEG.values()); CAND=[]
for (a,b),s in SEG.items():
    Lx_=math.dist(*s); n=max(1,int(Lx_//40))
    for z in range(n):
        f=(z+.5)/n; p=(s[0][0]+(s[1][0]-s[0][0])*f,s[0][1]+(s[1][1]-s[0][1])*f)
        if Lx_<110 or any(math.dist(p,r['p'])<95 for r in ROT) or any(math.dist(p,x)<w/2+80 for nn,x in PONTES for w in [60]) or any(abs(p[0]-X[k][0])<HX[k]+(55 if Lx_>200 else 40) and abs(p[1]-X[k][1])<HY[k]+(55 if Lx_>200 else 40) for k in C if k not in PEQ): continue
        CAND.append((p,(a,b),onde(p)))
def espalhar(D):
    rn.seed(11); ok=[]; ordem=CAND[:]; rn.shuffle(ordem); ordem.sort(key=lambda c: 0 if c[1] in EOL or c[1][::-1] in EOL else 1)
    for p,ab,(bi,la,lo) in ordem:
        if all(math.dist(p,q)>D*(1.5 if bi==1 else 1) for q,_,_ in ok): ok.append((p,ab,(bi,la,lo)))
    return ok
D_=900
while len(espalhar(D_))<ALVO: D_-=6
LUG=espalhar(D_)[:ALVO]; IT=[]; rn.seed(5); cn=Counter()
LUG.sort(key=lambda c:(c[0][1],c[0][0]))
for p,(a,b),(bi,la,lo) in LUG:
    op=dict(PESO.get(bi) or PESO[4]); op.pop('eolica',None); op.pop('balsa',None)
    if la>-19 or lo<-54: op.pop('pedagio',None)
    longe=lambda t_,d_: all(math.dist(p,i['p'])>d_ for i in IT if i['t']==t_)
    if ((a,b) in EOL or (b,a) in EOL) and cn['eolica']<2: op={'eolica':1}
    elif longe('posto',1250): op={'posto':1}
    else:
        op.pop('posto',None); op={k:v/(1+cn[k])**1.6 for k,v in op.items() if longe(k,900)} or {'casa_abandonada':1}
    t_=rn.choices(list(op),list(op.values()))[0]; cn[t_]+=1; IT.append({'t':t_,'p':[round(p[0]),round(p[1])],'entre':[a,b],'bioma':bi,'lado':rn.choice([-1,1])})
print('uma parada a cada %d m de estrada, no mínimo %d m entre duas'%(tot/len(IT),D_))
am=[x for nn,x in PONTES if nn=='Solimões e Amazonas']
if am: IT.append({'t':'balsa','p':[round(am[0][0]+150),round(am[0][1]+70)],'entre':['Manaus','rio Amazonas'],'bioma':1,'lado':1})
cont=Counter(i['t'] for i in IT); print('estrada: %.1f km,'%(tot/1000),len(IT),'paradas',dict(cont)); json.dump({'paradas':IT,'pontes':[[n_,[round(x[0]),round(x[1])]] for n_,x in PONTES]},open(S+'paradas.json','w'),ensure_ascii=False)
for i in IT:
    x,y=T(i['p']); l,c_=TIPOS[i['t']]; d.ellipse([x-15,y-15,x+15,y+15],fill=c_,outline=(255,255,255),width=2); f=F(19 if len(l)==1 else 14); w=d.textlength(l,font=f); d.text((x-w/2,y-(12 if len(l)==1 else 9)),l,font=f,fill=(255,255,255))
NM={'posto':'Posto de gasolina','borracharia':'Borracharia','restaurante':'Churrascaria / restaurante','policia':'Polícia rodoviária','pedagio':'Pedágio','casa_abandonada':'Casa abandonada','posto_abandonado':'Posto abandonado','barraca':'Barraca de fruta e coco','capela':'Capela de beira de estrada','hotel':'Hotel','trem':'Passagem de nível','silos':'Silos e lavoura','eolica':'Parque eólico','taipa':'Casa de taipa','balsa':'Balsa','obra':'Obra na pista'}
x0=40; y0=I.height-1010; d.rectangle([20,y0-60,620,I.height-30],fill=(20,30,26),outline=(200,210,200),width=2); d.text((40,y0-46),'O que tem na estrada',font=F(30),fill=(255,255,255))
for n_,(k,(l,c_)) in enumerate(TIPOS.items()): y=y0+26+n_*53; d.ellipse([x0,y-18,x0+36,y+18],fill=c_,outline=(255,255,255),width=2); f=F(21 if len(l)==1 else 16); w=d.textlength(l,font=f); d.text((x0+18-w/2,y-13 if len(l)==1 else y-10),l,font=f,fill=(255,255,255)); d.text((x0+54,y-14),'%s (%d)'%(NM[k],cont.get(k,0)),font=F(23),fill=(235,240,235))
d.rectangle([x0,y0+26+16*53-9,x0+36,y0+26+16*53+9],fill=(236,226,204),outline=(40,32,26),width=3); d.text((x0+54,y0+26+16*53-14),'Ponte (%d)'%len(PONTES),font=F(23),fill=(235,240,235)); desenha_rot(); _y=y0+26+17*53; d.ellipse([x0+3,_y-15,x0+33,_y+15],fill=VIAC,outline=(250,214,90),width=2); d.ellipse([x0+11,_y-7,x0+25,_y+7],fill=(92,170,84),outline=(240,240,230),width=2); d.text((x0+54,_y-14),'Rotatória (%d)'%len(ROT),font=F(23),fill=(235,240,235)); I.save(S+'brasil-estradas.png'); estradas_=I.copy(); print(I.size,'cidades',len(C),'pequenas',len(PEQ)); json.dump({'X':X,'L':L,'T':{k:('Pequena' if k in PEQ else v[2]) for k,v in C.items()},'via':TRACO,'fora':FORA,'rotatorias':[{'p':[round(v) for v in r['p']],'cidade':r['cidade'],'saidas':[[n_,g_] for (n_,_),g_ in zip(r['saidas'],r['graus'])]} for r in ROT]},open(S+'brasil10.json','w'))
tp=sorted(math.dist(X[a],X[b])*SIN(a,b)/VEL/60 for a,b in L if a in PEQ and b in PEQ and raiz(a)!=raiz(b)); print('entre pequenas: %.2f a %.2f, mediana %.2f'%(tp[0],tp[-1],tp[len(tp)//2]))
# ---- o dono, 02/01: "acidente ou obra pode fechar a pista e gera aviso no mapa dizendo que aquela estrada está interditada"
def sem(ab,o,f):
    d_={o:0}; q_=[(0,o)]; pai={}
    while q_:
        x,u=heapq.heappop(q_)
        if u==f: break
        if x>d_[u]: continue
        for v_,w in W[u]:
            if {u,v_}==set(ab): continue
            if x+w<d_.get(v_,1e18): d_[v_]=x+w; pai[v_]=u; heapq.heappush(q_,(x+w,v_))
    if f not in d_: return None,[]
    c_=[f]
    while c_[-1]!=o: c_.append(pai[c_[-1]])
    return d_[f],c_[::-1]
DESV=[]
for a,b in SEG:
    dr=dict(W[a])[b]; x,cam_=sem((a,b),a,b); DESV.append({'estrada':[a,b],'fecha':bool(x) and (x-dr)/VEL/60<=3.5,'desvio':cam_,'mais_min':round((x-dr)/VEL/60,1) if x else None})
fe=[z for z in DESV if z['fecha']]; print('interdição: %d estradas têm desvio e podem fechar; %d ficam em pare e siga'%(len(fe),len(DESV)-len(fe))); J_=json.load(open(S+'paradas.json')); J_['interdicao']=DESV; json.dump(J_,open(S+'paradas.json','w'),ensure_ascii=False)
ex=next(z for z in DESV if set(z['estrada'])=={'Maceió','Aracaju'}); I=estradas_; d=ImageDraw.Draw(I)
def traco(a,b,cor_,w):
    s=SEG.get((a,b)) or SEG.get((b,a)); d.line([T(s[0]),T(s[1])],fill=cor_,width=w)
for a,b in zip(ex['desvio'],ex['desvio'][1:]): traco(a,b,(255,170,30),16)
for k_ in ex['desvio'][1:-1]:
    if k_ in TRACO: q_=pontas(k_); d.line([T(q_[0]),T(q_[1])],fill=(255,170,30),width=16)
desenha_rot(); traco(*ex['estrada'],(214,40,40),16); s=SEG.get(tuple(ex['estrada'])) or SEG[tuple(ex['estrada'][::-1])]; mx_,my_=T(((s[0][0]+s[1][0])/2,(s[0][1]+s[1][1])/2)); d.ellipse([mx_-30,my_-30,mx_+30,my_+30],fill=(214,40,40),outline='white',width=4); d.rectangle([mx_-18,my_-6,mx_+18,my_+6],fill='white')
x0_,y0_=min(int(mx_)-700,I.width-1262),int(my_)-470; I=I.crop((x0_,y0_,x0_+1260,y0_+1120)); d=ImageDraw.Draw(I); X0,Y0=24,I.height-318; d.rounded_rectangle([X0,Y0,X0+640,Y0+300],26,fill=(18,22,26),outline=(90,98,104),width=3); d.ellipse([X0+26,Y0+26,X0+74,Y0+74],fill=(214,40,40)); d.rectangle([X0+36,Y0+46,X0+64,Y0+54],fill='white')
for i_,(tx,fz,co) in enumerate([('ESTRADA INTERDITADA',26,(255,255,255)),('%s – %s'%tuple(ex['estrada']),24,(255,210,90)),('Carreta tombou e fechou as duas pistas.',21,(220,226,228)),('Desvio por '+' e '.join(ex['desvio'][1:-1]),21,(255,170,30)),('Fica %s min mais longo'%str(ex['mais_min']).replace('.',','),21,(255,170,30)),('Libera amanhã às 8h',21,(220,226,228))]): d.text((X0+(90 if i_==0 else 30),Y0+(34 if i_==0 else 56+i_*40)),tx,font=F(fz),fill=co)
I.save(S+'brasil-interdicao.png'); print('exemplo',ex)

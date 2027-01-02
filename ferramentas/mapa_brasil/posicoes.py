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


json.dump({'X':X,'L':L,'T':{k:v[2] for k,v in C.items()}},open(S+'brasil10.json','w'))

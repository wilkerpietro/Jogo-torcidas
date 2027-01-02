# a planta de cada cidade: estádios o mais longe possível um do outro, e a sede do rival no lado oposto
import json,math,random,itertools
import os; S=os.environ['PASTA'].rstrip('/')+'/'
RV=json.load(open(S+'rivais.json')); LADO={'Nível 5':11,'Nível 4':9,'Nível 3':6,'Nível 2':5,'Nível 1':3,'Pequena':3}
CID={'São Caetano':'São Caetano','Santo André':'Santo André','São Bernardo':'São Bernardo','ASA':'Arapiraca','CRB':'Maceió','CSA':'Maceió','Fluminense de Feira':'Feira de Santana','Águia de Marabá':'Marabá','Ceilândia':'Ceilândia','Brasiliense':'Taguatinga','Gama':'Gama','Anápolis':'Anápolis','Athletic':'São João del-Rei','Mamoré':'Patos de Minas','URT':'Patos de Minas','Central':'Caruaru','Ypiranga/PE':'Santa Cruz do Capibaribe','Salgueiro':'Salgueiro','Criciúma':'Criciúma','Chapecoense':'Chapecó','Joinville':'Joinville','Botafogo/SP':'Ribeirão Preto','Mirassol':'Mirassol','Ituano':'Itu','Novorizontino':'Novo Horizonte','Inter de Limeira':'Limeira','Noroeste':'Bauru','XV de Piracicaba':'Piracicaba','Guarany de Sobral':'Sobral','Iguatu':'Iguatu','Icasa':'Juazeiro do Norte','Londrina':'Londrina','Maringá':'Maringá','Operário/PR':'Ponta Grossa','Brasil de Pelotas':'Pelotas','Pelotas':'Pelotas','Caxias':'Caxias do Sul','Juventude':'Caxias do Sul','Ypiranga/RS':'Erechim','Figueirense':'Florianópolis','Avaí':'Florianópolis','Barra':'Balneário Camboriú','Moto Club':'São Luís','Sampaio Correa':'São Luís','Ríver':'Teresina','Imperatriz':'Imperatriz','Mixto':'Cuiabá','Cuiabá':'Cuiabá','União Rondonópolis':'Rondonópolis','Campinense':'Campina Grande','Treze':'Campina Grande','Sousa':'Sousa','Botafogo/PB':'João Pessoa','Guarani':'Campinas','Ponte Preta':'Campinas','Bragantino':'Bragança Paulista','Paulista de Jundiaí':'Jundiaí','Baraúnas':'Mossoró','Potiguar':'Mossoró','ABC':'Natal','América/RN':'Natal','Sergipe':'Aracaju','Confiança':'Aracaju','Itabaiana':'Itabaiana','Americano':'Campos','Goytacaz':'Campos','Volta Redonda':'Volta Redonda','America':'Mesquita','Bangu':'Bangu','Madureira':'Madureira'}
MAPA={'belem':'Belém','belo-horizonte':'Belo Horizonte','curitiba':'Curitiba','fortaleza':'Fortaleza','goiania':'Goiânia','manaus':'Manaus','porto-alegre':'Porto Alegre','recife':'Recife','rio-de-janeiro':'Rio de Janeiro','santos':'Santos','sao-paulo':'São Paulo','bahia':'Salvador'}
# de que lado da cidade o estádio fica de verdade (leste, norte)
REAL={'Castelão':(.6,-1),'Presidente Vargas':(-.6,.6),'Arruda':(-.2,1),'Ilha do Retiro':(-.8,-.8),'Aflitos':(.8,.2),'Mineirão':(-.3,1),'Independência':(1,.1),'MRV':(-1,-.6),'Fonte Nova':(-.5,-.8),'Barradão':(.5,.9),'Morumbi':(-.7,-.8),'Neo Química':(1,-.1),'Allianz':(-.7,.5),'Canindé':(.3,.9),'Maracanã':(.3,-.5),'São Januário':(.9,.6),'Nilton Santos':(-.7,.7)}
# a sede puxa de leve pro lado do bairro de verdade; quem manda é a distância do rival
JEITO={'MOFI':(1,-.6),'Cearamor':(1,-.2),'Aliança':(1,.6),'Leões da TUF':(-1,-1),'Jovem Garra Tricolor':(-1,-.5),'Falange Coral':(-.5,1)}
PROPRIO={'Iguatu','Santa Cruz do Capibaribe','Rondonópolis','Balneário Camboriú','Ceilândia'}
GRANDE=('Castelão','Arruda','Mineirão','MRV','Fonte Nova','Morumbi','Neo Química','Allianz','Maracanã','Nilton Santos'); MAR={'Fortaleza':'N','Recife':'L','Salvador':'L','Rio de Janeiro':'S'}
cidade=lambda t:CID.get(t['clube']) or MAPA[t['mapa']]
def estadios():
    E={}
    for t in RV:
        c=cidade(t); nome=t['est'] if c not in PROPRIO else 'Estádio de '+c; e=E.setdefault(c,{}).setdefault(nome,{'nome':nome,'id':None if c in PROPRIO else t['estId'],'clubes':[]})
        if t['clube'] not in e['clubes']: e['clubes'].append(t['clube'])
    return {c:list(v.values()) for c,v in E.items()}
EST=estadios()
def dentroDaGrade(c,n):
    """os estádios dos níveis 4 e 5: as casas da grade que cada um ocupa"""
    L=EST[c]; ks=[3 if any(g in e['nome'] for g in GRANDE) else 2 for e in L]; m=MAR.get(c); i1=n-(1 if m=='L' else 0); j0=1 if m=='S' else 0; j1=n-(1 if m=='N' else 0); best=None
    op=[[(i,j) for i in range(0,i1-k+1) for j in range(j0,j1-k+1)] for k in ks]; rnd=random.Random(5); hs=[next((v for g,v in REAL.items() if g in e['nome']),(0,0)) for e in L]
    for tent in range(60):
        p=[rnd.choice(o) for o in op]
        def nota(p):
            ce=[(a+k/2,b+k/2) for (a,b),k in zip(p,ks)]; d=[math.dist(x,y) for x,y in itertools.combinations(ce,2)] or [0]
            folga=min((max(abs(x[0]-y[0])-(k+q)/2,abs(x[1]-y[1])-(k+q)/2) for (x,k),(y,q) in itertools.combinations(list(zip(ce,ks)),2)),default=9)
            return (min(d)*3+sum(d)/len(d)-(20 if folga<1 else 0)+.01*sum(abs(x[0]-n/2)+abs(x[1]-n/2) for x in ce)+sum(1.5*(h[0]*(x[0]-n/2)+h[1]*(x[1]-n/2))/n*2 for x,h in zip(ce,hs)))
        v=nota(p); mudou=True
        while mudou:
            mudou=False
            for z in range(len(p)):
                for o in op[z]:
                    q=p[:]; q[z]=o; w=nota(q)
                    if w>v+1e-9: p,v,mudou=q,w,True
        if best is None or v>best[0]: best=(v,p)
    return [dict(e,cel=list(p),k=k) for e,p,k in zip(L,best[1],ks)]
def sedes(c,n,ests,rnd):
    T=[t for t in RV if cidade(t)==c]
    if not T: return []
    oc={(e['cel'][0]+a,e['cel'][1]+b) for e in ests if 'cel' in e for a in range(e['k']) for b in range(e['k'])}; m=MAR.get(c); livre=[(i,j) for i in range(n) for j in range(n) if (i,j) not in oc and not(n>=9 and ((m=='N' and j==n-1) or (m=='L' and i==n-1) or (m=='S' and j==0)))]
    js=[JEITO.get(t['nome'],(0,0)) for t in T]; borda=lambda p:min(p[0],p[1],n-1-p[0],n-1-p[1])
    def nota(P):
        rv=[math.dist(P[a],P[b]) for a in range(len(T)) for b in range(a) if T[a]['clube']!=T[b]['clube']]; ig=[math.dist(P[a],P[b]) for a in range(len(T)) for b in range(a) if T[a]['clube']==T[b]['clube']]
        # os dois maiores clubes: o mais oposto possível
        W={}
        for t in T: W[t['clube']]=W.get(t['clube'],0)+(t['membros'] or 30)
        top=sorted(W,key=W.get,reverse=True)[:2]; op=[math.dist(P[a],P[b]) for a in range(len(T)) for b in range(len(T)) if len(top)>1 and T[a]['clube']==top[0] and T[b]['clube']==top[1]]
        per=min(ig) if ig else 9
        return (min(rv)*2.2 if rv else 0)+(min(op)*3 if op else 0)-(sum(ig)/len(ig)*.9 if ig else 0)-(8*(1.9-per) if per<1.9 else 0)-.35*sum(borda(p) for p in P)+.5*sum(h[0]*(p[0]-n/2)/n+h[1]*(p[1]-n/2)/n for p,h in zip(P,js))
    best=None
    for tent in range(14 if len(T)>1 else 3):
        P=rnd.sample(livre,min(len(livre),len(T))); v=nota(P); mud=True
        while mud:
            mud=False
            for z in range(len(P)):
                for o in livre:
                    if o in P: continue
                    q=P[:]; q[z]=o; w=nota(q)
                    if w>v+1e-9: P,v,mud=q,w,True
        if best is None or v>best[0]: best=(v,P)
    return [{'id':t['id'],'nome':t['nome'],'clube':t['clube'],'cel':list(p),'cores':t['cores']} for t,p in zip(T,best[1])]
def tudo(T_,fora=None):
    out={}
    for c,niv in T_.items():
        n=LADO[niv]; E=[dict(e) for e in EST.get(c,[])]
        if n>=9: E=dentroDaGrade(c,n)
        elif fora:
            for e,l in zip(E,fora.get(c,[])): e['lado']=l
        out[c]={'n':n,'estadios':E,'sedes':sedes(c,n,E,random.Random(len(c)))}
    return out
if __name__=='__main__':
    J=json.load(open(S+'brasil10.json')); P=tudo(J['T'],J.get('fora')); json.dump(P,open(S+'plantas.json','w'),ensure_ascii=False)
    for c in ('Fortaleza','São Paulo','Rio de Janeiro','Belo Horizonte','Recife','Salvador'):
        p=P[c]; ce=[(e['cel'][0]+e['k']/2,e['cel'][1]+e['k']/2) for e in p['estadios']]; d=min(math.dist(a,b) for a,b in itertools.combinations(ce,2))*60; r=min((math.dist(a['cel'],b['cel'])*60 for a,b in itertools.combinations(p['sedes'],2) if a['clube']!=b['clube']),default=0); print(c,'estádios a',round(d),'m;',[(e['nome'],e['cel']) for e in p['estadios']],'rivais a pelo menos',round(r),'m',[(s['nome'],s['cel']) for s in p['sedes']])
    print(len(P),'cidades,',sum(len(p['sedes']) for p in P.values()),'sedes,',sum(len(p['estadios']) for p in P.values()),'estádios')

# AS RUAS DUPLICADAS de cada cidade (dono, 02/01/2027: "Deixe duas ruas duplicadas na cidade nível 4, 4 duplicadas na cidade nível 5 e uma nos
# níveis 2 e 3. Isso serve pra deixar a cidade com menos cara de quadrada"). Nível 1 não tem.
# Lê o mapa.json (por onde as estradas chegam) e o plantas.json (estádios) desta pasta e escreve `avenidas` em cada planta:
# `ns` de norte a sul, `lo` de leste a oeste; o número k é a rua entre o quarteirão k − 1 e o k. Nenhuma corta quarteirão de estádio.
#     python3 avenidas.py            (rodar depois do plantas.py)
import json,math,os
A=os.path.dirname(os.path.abspath(__file__))+'/'; M=json.load(open(A+'mapa.json')); P=json.load(open(A+'plantas.json')); QUANTAS={11:(2,2),9:(1,1),6:1,5:1,3:0}
def eixo(c):
    """a avenida única acompanha a estrada: de norte a sul se elas chegam mais por aí"""
    x=y=0
    for a,b in M['L']:
        if c in (a,b): p,q=M['X'][a],M['X'][b]; d=math.dist(p,q) or 1; x+=abs(p[0]-q[0])/d; y+=abs(p[1]-q[1])/d
    return 'ns' if y>x else 'lo'
def linhas(p,n,eixo_,quantas):
    i=0 if eixo_=='ns' else 1; livre=[k for k in range(2,n-1) if not any('cel' in e and e['cel'][i]<k<e['cel'][i]+e['k'] for e in p['estadios'])]; alvo=[n/2+.3] if quantas==1 else [n*.3,n*.7]; out=[]
    for a in alvo:
        op=[k for k in livre if all(abs(k-o)>=3 for o in out)]
        if op: out.append(min(op,key=lambda k:abs(k-a)))
    return sorted(out)
falta=[]
for c,p in P.items():
    n=p['n']; q=QUANTAS[n]; av={'ns':[],'lo':[]}
    if isinstance(q,tuple): av={'ns':linhas(p,n,'ns',q[0]),'lo':linhas(p,n,'lo',q[1])}
    elif q: e=eixo(c); av[e]=linhas(p,n,e,1)
    p['avenidas']=av; t=len(av['ns'])+len(av['lo']); quer=sum(q) if isinstance(q,tuple) else q
    if t!=quer: falta.append((c,n,t,quer))
open(A+'plantas.json','w').write(json.dumps(P,ensure_ascii=False))
R={}
for c,p in P.items(): R.setdefault(p['n'],[]).append(len(p['avenidas']['ns'])+len(p['avenidas']['lo']))
print({n:(len(v),sorted(set(v))) for n,v in sorted(R.items())},'Fortaleza',P['Fortaleza']['avenidas'],'faltou',falta)

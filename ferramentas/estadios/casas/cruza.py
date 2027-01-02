"""cruza.py <id>: as casas que entram uma na outra (m², o retângulo u,v) e as que passam por cima da calçada. Zerar as de mais de uns 5 m²: o
telhado duplo aparece na vista de cima. (precisa do shapely)"""
import json, math, os, sys
try: from shapely.geometry import Polygon
except Exception as e: print('sem shapely', e); sys.exit(1)
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','arredores',sys.argv[1]+'.')
C=json.load(open(R+'casa_a_casa.json')); C=C.get('casas',C); H=json.load(open(R+'chao.json')); B={}
for n,c in C.items():
    if not isinstance(c,dict) or c.get('fora') or 'contorno' not in c: continue
    a,b=c['frente']; l=math.dist(a,b) or 1; t=((b[0]-a[0])/l,(b[1]-a[1])/l); q=lambda x,y:(a[0]+t[0]*x-t[1]*y,a[1]+t[1]*x+t[0]*y); f=c.get('formato',{})
    if f.get('vazio'): continue
    L=[]
    for r in f.get('corpo',[]):
        if isinstance(r,dict): r=[r['x0'],r['x1'],r['y0'],r['y1']]
        L.append(Polygon([q(r[0],r[2]),q(r[1],r[2]),q(r[1],r[3]),q(r[0],r[3])]))
    if f.get('contorno_xy'): L.append(Polygon([q(*p) for p in f['contorno_xy']]).buffer(0))
    for v in f.get('volumes',[]):
        if v.get('t')=='caixa' and not v.get('z0'): L.append(Polygon([q(v['x0'],v['y0']),q(v['x1'],v['y0']),q(v['x1'],v['y1']),q(v['x0'],v['y1'])]))
    B[n]=L
ks=list(B); out=[]
for i,a in enumerate(ks):
    for b in ks[i+1:]:
        s=sum(p.intersection(r).area for p in B[a] for r in B[b])
        if s>1.2:
            g=[p.intersection(r) for p in B[a] for r in B[b]]; g=max(g,key=lambda x:x.area); out.append((round(s,1),a,b,[round(x,1) for x in g.bounds]))
for o in sorted(out,reverse=True): print(o)
# casas em cima de calçada ou de rua
for c in H['calcadas']:
    if not c.get('muro'): continue      # (a calçada de largura só, sem a linha do muro)
    f=c['fio']; m=c['muro']; p=Polygon(f+m[::-1]).buffer(0)
    for n,L in B.items():
        s=sum(x.intersection(p).area for x in L)
        if s>2: print('calçada', c['nome'][:44], n, round(s,1))

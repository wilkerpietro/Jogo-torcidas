"""sobre.py <id> MOSAICO.jpg u0,v0,u1,v1 px SAIDA.jpg: o meio-fio (vermelho), o pé do muro (verde), as casas (ciano), portões (amarelo) e itens (magenta) da ficha em cima
do mosaico do casas_fotos.py (o mesmo --quadro e o mesmo --px). O meio-fio desenhado tem de cair em cima do da foto."""
import json, sys, math, os
from PIL import Image, ImageDraw, ImageFont
ID=sys.argv.pop(1); R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','arredores',ID+'.')
C=json.load(open(R+'casa_a_casa.json')); H=json.load(open(R+'chao.json')); C=C.get('casas',C)
arq,qd,px,sai=sys.argv[1:5]; u0,v0,u1,v1=map(float,qd.split(',')); px=float(px); im=Image.open(arq).convert('RGB'); D=ImageDraw.Draw(im); P=lambda p:((p[0]-u0)*px,(v1-p[1])*px)
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
except Exception: F=None
for n,c in C.items():
    if not isinstance(c,dict) or c.get('fora') or 'contorno' not in c: continue
    a,b=c['frente']; l=math.dist(a,b) or 1; t=((b[0]-a[0])/l,(b[1]-a[1])/l); q=lambda x,y:(a[0]+t[0]*x-t[1]*y,a[1]+t[1]*x+t[0]*y)
    f=c.get('formato',{}); co=f.get('corpo',[]); pols=[]
    for r in co:
        if isinstance(r,dict): r=[r['x0'],r['x1'],r['y0'],r['y1']]
        pols.append([q(r[0],r[2]),q(r[1],r[2]),q(r[1],r[3]),q(r[0],r[3])])
    if f.get('contorno_xy'): pols.append([q(*p) for p in f['contorno_xy']])
    for p in pols: D.line([P(i) for i in p+[p[0]]],fill=(60,230,240) if not f.get('vazio') else (60,130,140),width=2)
    m=q(l/2,1.6); x,y=P(m); D.text((x-10,y-7),str(n),fill=(255,255,255),font=F,stroke_width=2,stroke_fill=(0,60,70))
    A=c.get('acabamento',{})
    for k,w,cor in (('muro',3,(120,230,90)),('portoes',3,(255,214,40))):
        for g in A.get(k,[]):
            if 'x0' in g and g.get('x1') is not None: D.line([P(q(g['x0'],g.get('y',0))),P(q(g['x1'],g.get('y',0)))],fill=cor,width=w)
for c in H['calcadas']:
    D.line([P(p) for p in c['fio']],fill=(255,50,50),width=2); D.line([P(p) for p in c['muro']],fill=(30,190,60),width=1)
    for tr in c['trechos']:
        if tr.get('ate'): x,y=P(tr['ate']); D.ellipse([x-3,y-3,x+3,y+3],outline=(255,140,0),width=2)
    for r in c.get('rebaixos',[]): D.line([P(p) for p in r],fill=(255,170,170),width=5)
for o in H['itens']: x,y=P((o['u'],o['v'])); D.ellipse([x-4,y-4,x+4,y+4],outline=(255,60,255),width=2); D.text((x+5,y-6),(o.get('de') or o['t'])[:9],fill=(255,150,255),font=F)
for r,l in H['ruas'].items():
    for e in l: D.line([P(p) for p in e['eixo']],fill=(90,120,255),width=1)
g=5 if px>9 else 10
for u in range(int(math.ceil(u0/g)*g),int(u1)+1,g): D.line([P((u,v0)),P((u,v1))],fill=(255,255,0) if u%10==0 else (150,150,60),width=1); D.text((P((u,v1))[0]+2,1),str(u),fill=(255,255,0),font=F)
for v in range(int(math.ceil(v0/g)*g),int(v1)+1,g): D.line([P((u0,v)),P((u1,v))],fill=(255,255,0) if v%10==0 else (150,150,60),width=1); D.text((2,P((u0,v))[1]+1),str(v),fill=(255,255,0),font=F)
im.save(sai,quality=90); print(sai,im.size)

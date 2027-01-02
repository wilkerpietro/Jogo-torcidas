import json,math
from PIL import Image,ImageDraw,ImageFont
import os; S=os.environ['PASTA'].rstrip('/')+'/'; P=json.load(open(S+'plantas.json')); F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
import importlib.util,sys; sys.path.insert(0,S); import plantas as PL
ord_=sorted([c for c in P if P[c]['n']>3],key=lambda c:(-P[c]['n'],c)); CORES=['#e0483e','#2f6fd0','#f0b323','#2fa05a','#9a55c8','#e07a2f']; W=440; cols=6; lin=math.ceil(len(ord_)/cols); CEL=lambda n:{11:22,9:25,6:30,5:32}[n]; ncl=lambda c:len({s['clube'] for s in P[c]['sedes']}); ALT=[max((P[c]['n']*CEL(P[c]['n'])+(234 if P[c]['n']<9 else 138)+21*ncl(c)) for c in ord_[l*cols:(l+1)*cols]) for l in range(lin)]; I=Image.new('RGB',(cols*W+20,sum(ALT)+100),(24,34,28)); d=ImageDraw.Draw(I); d.text((20,16),'As plantas: estádios afastados e sedes de rivais em lados opostos',font=F(36),fill='white'); d.text((20,60),'branco = estádio; bolinha = sede, uma cor por clube; risco verde = rua duplicada',font=F(20),fill=(200,214,204))
for z,c in enumerate(ord_):
    p=P[c]; n=p['n']; x0=20+(z%cols)*W; y0=100+sum(ALT[:z//cols]); d.text((x0+6,y0),'%s  %d×%d'%(c,n,n),font=F(24),fill='white'); cel=CEL(n); L=n*cel; ox=x0+(W-20-L)/2; oy=y0+112 if n<9 else y0+76; d.rectangle([ox-10,oy-10,ox+L+10,oy+L+10],fill=(150,106,70)); d.rectangle([ox,oy,ox+L,oy+L],fill=(214,190,140)); m=PL.MAR.get(c)
    if m: q={'N':[ox-10,oy-34,ox+L+10,oy-4],'L':[ox+L+4,oy-10,ox+L+34,oy+L+10],'S':[ox-10,oy+L+4,ox+L+10,oy+L+34]}[m]; d.rectangle(q,fill=(70,150,190))
    for k in range(n+1): d.line([ox+k*cel,oy,ox+k*cel,oy+L],fill=(120,110,90)); d.line([ox,oy+k*cel,ox+L,oy+k*cel],fill=(120,110,90))
    for k in p.get('avenidas',{}).get('ns',[]): d.line([ox+k*cel,oy,ox+k*cel,oy+L],fill=(70,72,76),width=9); d.line([ox+k*cel,oy,ox+k*cel,oy+L],fill=(110,170,80),width=3)
    for k in p.get('avenidas',{}).get('lo',[]): d.line([ox,oy+L-k*cel,ox+L,oy+L-k*cel],fill=(70,72,76),width=9); d.line([ox,oy+L-k*cel,ox+L,oy+L-k*cel],fill=(110,170,80),width=3)
    for e in p['estadios']:
        if 'cel' in e: a=[ox+e['cel'][0]*cel+2,oy+L-(e['cel'][1]+e['k'])*cel+2,ox+(e['cel'][0]+e['k'])*cel-2,oy+L-e['cel'][1]*cel-2]
        else: r=26; cx,cy={'N':(ox+L/2,oy-44),'S':(ox+L/2,oy+L+44),'L':(ox+L+44,oy+L/2),'O':(ox-44,oy+L/2)}[e.get('lado','S')]; a=[cx-r,cy-r,cx+r,cy+r]
        d.rectangle(a,fill='white',outline='black'); mx,my=(a[0]+a[2])/2,(a[1]+a[3])/2; w,h=(a[2]-a[0])*.27,(a[3]-a[1])*.34; d.ellipse([mx-w,my-h,mx+w,my+h],fill=(70,150,70))
    cl=[]; 
    for s in p['sedes']: cl.append(s['clube']) if s['clube'] not in cl else None
    for s in p['sedes']: x=ox+(s['cel'][0]+.5)*cel; y=oy+L-(s['cel'][1]+.5)*cel; d.ellipse([x-10,y-10,x+10,y+10],fill=CORES[cl.index(s['clube'])%6],outline='black',width=2)
    y=oy+L+(88 if n<9 else 46)
    for k in cl: t=k+': '+', '.join(s['nome'] for s in p['sedes'] if s['clube']==k); f=F(15); t=t if d.textlength(t,font=f)<W-50 else t[:42]+'…'; d.ellipse([x0+8,y+3,x0+20,y+15],fill=CORES[cl.index(k)%6]); d.text((x0+26,y),t,font=f,fill=(230,236,230)); y+=21
I.save(S+'plantas-cidades.png'); print(I.size)

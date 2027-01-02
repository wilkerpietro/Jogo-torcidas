import json,math,numpy as np
from PIL import Image,ImageDraw
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import uniform_filter,gaussian_filter,distance_transform_edt
from scipy.spatial import cKDTree
import os; S=os.environ['PASTA'].rstrip('/')+'/'; J=json.load(open(S+'brasil10.json')); X=J['X']; T=J['T']; exec(open(S+'reais.py').read()); R['Santa Cruz do Capibaribe']=(-37.1,-8.1); ESC=315; proj=lambda lo,la:np.array([(lo+74)*.966*ESC,(5.3-la)*ESC])
H=lambda k:{'Nível 5':330,'Nível 4':270,'Nível 3':180,'Nível 2':150}.get(T[k],90)
C={'Fortaleza':('N',(-38.5,-3.71),(-38.3,-2.6)),'Natal':('L',(-35.17,-5.8),(-34.0,-5.7)),'João Pessoa':('L',(-34.8,-7.1),(-33.6,-7.1)),'Recife':('L',(-34.86,-8.05),(-33.6,-8.05)),'Maceió':('L',(-35.68,-9.68),(-34.5,-10.2)),'Aracaju':('L',(-37.02,-10.98),(-35.9,-11.5)),'Salvador':('L',(-38.33,-13.0),(-37.2,-13.2)),'Campos':('L',(-41.0,-21.75),(-39.8,-21.9)),'Rio de Janeiro':('S',(-43.3,-23.02),(-43.2,-24.2)),'Santos':('S',(-46.35,-24.03),(-46.0,-25.1)),'Florianópolis':('L',(-48.42,-27.6),(-47.3,-27.7)),'Balneário Camboriú':('L',(-48.55,-27.0),(-47.4,-26.9)),'Joinville':('L',(-48.55,-26.25),(-47.4,-26.1)),'Criciúma':('L',(-49.15,-28.85),(-48.0,-29.1)),'Porto Alegre':('L',(-50.15,-29.9),(-49.0,-30.2)),'Pelotas':('L',(-52.0,-32.0),(-50.6,-32.3)),'São Luís':('N',(-44.25,-2.4),(-44.0,-1.2)),'Belém':('N',(-48.3,-0.6),(-47.8,0.9))}
A=[X[k] for k in R]; B=[R[k] for k in R]; off={'João Pessoa':310,'Joinville':330,'Balneário Camboriú':330,'Criciúma':380,'Porto Alegre':520,'Pelotas':430,'Campos':420,'São Luís':330,'Belém':470,'Florianópolis':330}
for k,(l,c,m) in C.items():
    o=off.get(k,H(k)+45); dx,dy={'N':(0,-1),'L':(1,0),'S':(0,1)}[l]; x,y=X[k]
    for e,p in ((o,c),(o+500,m)): A.append([x+dx*e,y+dy*e]); B.append(p)
ks=list(R); P0=np.array([R[k] for k in ks]); DS=np.array([np.array(X[k])-proj(*R[k]) for k in ks])
def desl(lo,la,sg=2.6): w=np.exp(-((P0-[lo,la])**2).sum(1)/2/sg**2)+1e-9*1/(1+((P0-[lo,la])**2).sum(1)); return (w[:,None]*DS).sum(0)/w.sum()
for p in [(-51.6,4.3),(-60.7,4.6),(-69.9,1.7),(-69.9,-4.2),(-73.7,-7.4),(-70.0,-11.0),(-65.3,-10.0),(-60.5,-13.7),(-58.4,-17.2),(-57.7,-20.0),(-57.9,-22.2),(-55.6,-23.9),(-54.4,-25.6),(-53.8,-27.1),(-57.5,-30.2),(-55.6,-30.9),(-53.4,-33.75),(-50.0,-10.0),(-54.0,-8.0),(-58.0,-8.0),(-64,-6),(-43.0,-9.5),(-44.5,-14.5),(-41.0,-16.0),(-39.2,-17.6),(-39.7,-19.7),(-46.0,-9.0),(-53.0,-3.0),(-55.5,-20.5),(-52.3,-21.0),(-45.5,-1.2),(-42.0,-2.7),(-40.3,-2.8),(-37.3,-4.6),(-36.2,-5.05),(-50.0,0.4),(-36.0,-3.0),(-42,-1),(-33,-4),(-51.0,-33.5),(-48.0,-24.9),(-47.3,-26.0),(-45.2,-23.75),(-44.5,-23.05),(-44.0,-24.3),(-62,-12),(-66,-3),(-63,2)]: A.append(proj(*p)+desl(*p)); B.append(p)
n=X['Niterói']; rj=X['Rio de Janeiro']
for a,p in {(n[0],n[1]):(-42.95,-22.83),(n[0],n[1]+190):(-43.0,-23.0),(n[0]+420,n[1]-60):(-42.05,-22.95),(n[0]+250,n[1]-380):(-42.1,-22.3),(n[0]+450,n[1]+500):(-42.0,-24.0)}.items(): A.append(a); B.append(p)
sp=X['São Paulo']; st=X['Santos']
for a,p in {(sp[0]+260,sp[1]+600):(-46.1,-23.72),(sp[0]-30,sp[1]+620):(-46.5,-23.75),(st[0]+290,st[1]):(-46.1,-23.95),(st[0]-300,st[1]+40):(-46.75,-24.1),(sp[0]+620,sp[1]+700):(-45.5,-23.75),(sp[0]+520,sp[1]+250):(-45.6,-23.35),(rj[0]-800,rj[1]+300):(-44.4,-22.95)}.items(): A.append(a); B.append(p)
A=np.array(A,float); B=np.array(B,float); inv=RBFInterpolator(A/1000,B,kernel='thin_plate_spline',smoothing=0.003)
x0,y0,x1,y1=-300,-480,13200,13400; P=6; W=int((x1-x0)/P); HH=int((y1-y0)/P); q=6; gx,gy=np.meshgrid(np.arange(0,W+q,q)*P+x0,np.arange(0,HH+q,q)*P+y0); L=inv(np.stack([gx.ravel(),gy.ravel()],1)/1000).reshape(gx.shape+(2,))
amp=lambda a:np.array(Image.fromarray(a.astype('f4')).resize((gx.shape[1]*q,gx.shape[0]*q),Image.BICUBIC))[:HH,:W]; lon,lat=amp(L[...,0]),amp(L[...,1])
r=np.array(Image.open(S+'geo/bioma250.png').convert('RGBA')).astype(int); cod=np.zeros(r.shape[:2],'u1')
for k,c in {1:(168,255,0),2:(255,192,168),3:(255,255,168),4:(214,255,168),5:(255,229,255),6:(255,240,213)}.items(): cod[(np.abs(r[...,:3]-np.array(c)).sum(2)<12)&(r[...,3]>200)]=k
fora=r[...,3]<100; _,ix=distance_transform_edt((cod==0)&~fora,return_indices=True); cod=np.where((cod==0)&~fora,cod[ix[0],ix[1]],cod)
iu=((lon+75)/42*2000).astype(int); iv=((7-lat)/42*2000).astype(int); ok=(iu>=0)&(iu<2000)&(iv>=0)&(iv<2000); M=np.where(ok,cod[iv.clip(0,1999),iu.clip(0,1999)],0).astype('u1')
# a terra firme entre as cidades do litoral, pro mar não entrar onde elas se afastaram
im=Image.new('L',(W,HH),0); di=ImageDraw.Draw(im); g=lambda k,dx,dy:((X[k][0]+dx-x0)/P,(X[k][1]+dy-y0)/P)
for bio,pol in [(4,[g('São Paulo',300,-550),g('Rio de Janeiro',-330,-550),g('Rio de Janeiro',-300,340),g('Rio de Janeiro',-700,440),g('São Paulo',520,690),g('São Paulo',230,690)]),(4,[g('Curitiba',0,-150),g('São Paulo',-300,380),g('São Paulo',600,700),g('Santos',330,-200),g('Santos',300,290),g('Santos',-330,330),g('Joinville',360,-60),g('Joinville',340,200),g('Joinville',-100,100)]),(3,[g('Fortaleza',250,-120),g('Mossoró',-120,-330),g('Mossoró',300,-330),g('Natal',-200,-330),g('Natal',100,300),g('Fortaleza',200,420)]),(4,[g('Campos',-900,-700),g('Campos',200,-520),g('Campos',420,-100),g('Campos',520,500),g('Campos',-700,500)]),(4,[g('Maceió',-500,-300),g('Maceió',300,-250),g('Aracaju',300,0),g('Salvador',420,-300),g('Salvador',-200,300),g('Aracaju',-500,0)]),(4,[g('Salvador',-400,200),g('Salvador',330,250),g('Salvador',100,900),g('Salvador',-500,900)])]:
    di.polygon(pol,fill=bio)
fo=np.array(im); M[(M==0)&(fo>0)]=fo[(M==0)&(fo>0)]
def firme(f0,f1):
    for k,p in X.items():
        f=f1 if k in C else f0; s=C[k][0] if k in C else ''; h=H(k); e=h+f; z=M[int((p[1]-(h+40 if s=='N' else e)-y0)/P):int((p[1]+(h+40 if s=='S' else e)-y0)/P),int((p[0]-e-x0)/P):int((p[0]+(h+40 if s=='L' else e)-x0)/P)]; nb=np.bincount(z[z>0],minlength=7).argmax() if (z>0).any() else 4; z[z==0]=nb
firme(170,150)
for raio in (31,21): M=np.stack([uniform_filter((M==k).astype('f4'),raio) for k in range(7)]).argmax(0).astype('u1')
firme(100,22)
from scipy.ndimage import label
lb,nl=label(M==0); tm=np.bincount(lb.ravel()); M[(M==0)&(tm[lb]<30000)]=4
terra=M>0; xs=np.arange(W)*P+x0; ys=(np.arange(HH)*P+y0)[:,None]; oi=proj(-51.6,4.3)+desl(-51.6,4.3); chu=proj(-53.4,-33.75)+desl(-53.4,-33.75); esq=np.cumsum(terra,1)>0; dire=np.cumsum(terra[:,::-1],1)[:,::-1]>0; embaixo=np.cumsum(terra[::-1],0)[::-1]>0
mar_g=ys<oi[1]-120-(oi[0]-xs)*.42+60*np.sin(xs/210)+35*np.sin(xs/77); viz=~terra&(((xs<oi[0]+40)&(embaixo|(xs<3000))&(ys<4200)&~mar_g)|((~esq&dire|(esq&dire&(lon<-56)))&(ys>1500))|(~esq&~dire&(xs<chu[0]-20)&(ys>9000)))
rng=np.random.default_rng(3); ru=lambda s:(lambda a:(a-a.mean())/a.std())(gaussian_filter(rng.standard_normal(M.shape).astype('f4'),s)); N=ru(40)*.5+ru(12)*.35+ru(3)*.3
pal=np.array([(0,0,0),(38,92,48),(172,150,84),(204,178,122),(66,128,66),(108,150,110),(146,178,96)],'f4'); pe=np.stack([gaussian_filter((M==k).astype('f4'),7) for k in range(1,7)]); pe/=pe.sum(0)+1e-6; img=np.tensordot(pe.transpose(1,2,0),pal[1:],1); img*=(1+.085*N)[...,None]
dm=distance_transform_edt(~terra)*P; f=np.exp(-dm/170)[...,None]; mar=np.array((34,86,130),'f4')*(1-f)+np.array((110,186,204),'f4')*f; mar*=(1+.02*N)[...,None]; img=np.where(terra[...,None],img,mar); img=np.where(viz[...,None],np.array((118,124,112),'f4')*(1+.05*N)[...,None],img)
praia=terra&(distance_transform_edt(~(~terra&~viz))*P<26); img[praia]=(232,214,160); I=Image.fromarray(img.clip(0,255).astype('u1')); d=ImageDraw.Draw(I)
div=viz^(distance_transform_edt(~viz)*P<10); a=np.array(I); a[div&terra]=(70,74,66); I=Image.fromarray(a); d=ImageDraw.Draw(I)
# as plantas de cada bioma
R2=np.random.default_rng(7); ocup=[(p[0],p[1],H(k)+(180 if H(k)<200 else 40)) for k,p in X.items()]; passo={1:62,2:120,3:104,4:84,5:120,6:170}
for k,ps in passo.items():
    for gy_ in np.arange(y0,y1,ps):
        for gx_ in np.arange(x0,x1,ps):
            x=gx_+R2.uniform(-.45,.45)*ps; y=gy_+R2.uniform(-.45,.45)*ps; i,j=int((x-x0)/P),int((y-y0)/P)
            if not(0<=i<W and 0<=j<HH) or M[j,i]!=k or praia[j,i] or any(abs(x-a)<h and abs(y-b)<h for a,b,h in ocup): continue
            lo,la=lon[j,i],lat[j,i]; c=R2.uniform(.82,1.15); tom=lambda q:tuple(int(min(255,v*c)) for v in q)
            if k==4 and la<-24.6 and lo<-49.2: d.line([(i,j),(i,j-7)],fill=(74,54,38),width=2); d.ellipse([i-6,j-11,i+6,j-6],fill=tom((34,84,50)))
            elif k in(1,4): s=5 if k==1 else 4; d.ellipse([i-s+1,j-s+2,i+s+1,j+s+2],fill=(24,54,30)); d.ellipse([i-s,j-s,i+s,j+s],fill=tom((40,112,54) if k==1 else (58,132,62)))
            elif k==2: d.line([(i,j),(i+1,j-3),(i-1,j-6)],fill=(84,60,40),width=2); d.ellipse([i-5,j-10,i+4,j-5],fill=tom((112,128,58)))
            elif k==3:
                if R2.random()<.5: d.line([(i,j),(i,j-9)],fill=tom((66,112,70)),width=2); d.line([(i-4,j-6),(i-4,j-3),(i,j-3)],fill=tom((66,112,70)),width=2); d.line([(i,j-4),(i+4,j-4),(i+4,j-8)],fill=tom((66,112,70)),width=2)
                else: d.ellipse([i-4,j-3,i+4,j+1],fill=tom((150,140,84)))
            elif k==5: d.ellipse([i-9,j-4,i+9,j+4],fill=(96,160,190)) if R2.random()<.55 else d.ellipse([i-4,j-4,i+4,j+4],fill=tom((60,120,80)))
            else: d.line([(i-4,j-3),(i-2,j),(i,j-4),(i+2,j),(i+4,j-3)],fill=tom((96,136,60)),width=1)
# a Lagoa dos Patos
pa,pe2=np.array(X['Porto Alegre']),np.array(X['Pelotas']); 

q_=lambda k,dx,dy:((X[k][0]+dx-x0)/P,(X[k][1]+dy-y0)/P); lag=[q_('Porto Alegre',290,330),q_('Porto Alegre',400,300),q_('Porto Alegre',420,420),q_('Pelotas',330,-190),q_('Pelotas',250,40),q_('Pelotas',200,130),q_('Pelotas',185,-60),q_('Pelotas',230,-230)]
if True: im=Image.new('L',(W,HH),0); ImageDraw.Draw(im).polygon(lag,fill=255); lm=gaussian_filter(np.array(im).astype('f4'),9)>110; a=np.array(I); bd=lm^(distance_transform_edt(lm)*P>16); a[lm]=(104,170,200); a[lm&bd]=(60,104,120); I=Image.fromarray(a)
np.savez_compressed(S+'geo/bio.npz',M=M,lat=lat.astype('f2'),lon=lon.astype('f2')); I.save(S+'geo/fundo.png'); json.dump([x0,y0,P],open(S+'geo/fundo.json','w'))
# os rios: do lugar de verdade pro mapa, desviando das cidades
g=8; LL=np.stack([lon[::g,::g].ravel(),lat[::g,::g].ravel()],1); XY=np.stack([(np.arange(0,W,g)[None].repeat(len(range(0,HH,g)),0)*P+x0).ravel(),(np.arange(0,HH,g)[:,None].repeat(len(range(0,W,g)),1)*P+y0).ravel()],1); arv=cKDTree(LL)
RI={'Solimões e Amazonas':(95,[(-73.5,-4.0),(-69.9,-4.2),(-67,-3.0),(-64.7,-3.35),(-62.2,-3.9),(-60.0,-3.3),(-58.4,-3.15),(-56.7,-2.6),(-54.7,-2.4),(-52.6,-1.6),(-51.2,-.6),(-50.6,.2),(-49.8,.9)]),'Negro':(60,[(-67.1,.3),(-64.8,-.4),(-62.9,-1.0),(-61.4,-2.1),(-60.3,-3.0),(-59.9,-3.25)]),'Madeira':(55,[(-65.3,-10.3),(-63.9,-8.75),(-63.0,-7.5),(-61.3,-5.8),(-59.8,-4.5),(-58.8,-3.3)]),'Tapajós':(50,[(-55.5,-12.5),(-57.0,-9.5),(-58.1,-7.3),(-56.0,-4.3),(-55.1,-3.0),(-54.75,-2.45)]),'Xingu':(50,[(-53.3,-13.0),(-52.6,-9.5),(-52.0,-6.6),(-52.2,-3.2),(-52.0,-1.6)]),'Araguaia':(46,[(-53.0,-17.6),(-52.0,-15.9),(-50.8,-13.2),(-50.5,-11.0),(-49.3,-8.2),(-48.6,-6.2),(-48.7,-5.35)]),'Tocantins':(56,[(-48.6,-14.2),(-48.3,-12.5),(-48.4,-10.2),(-47.6,-7.5),(-47.65,-5.9),(-47.9,-5.2),(-48.7,-5.3),(-49.4,-5.2),(-49.7,-3.8),(-49.4,-2.2),(-49.1,-1.3),(-48.9,-.4),(-48.5,.9)]),'Parnaíba':(36,[(-45.9,-10.0),(-44.6,-7.6),(-43.1,-6.6),(-43.0,-5.0),(-42.6,-3.9),(-41.85,-2.7)]),'Jaguaribe':(26,[(-40.3,-6.5),(-39.6,-6.2),(-38.7,-5.9),(-38.1,-5.1),(-37.75,-4.3)]),'São Francisco':(54,[(-45.9,-19.3),(-45.3,-18.9),(-45.1,-18.0),(-44.9,-17.0),(-44.3,-15.2),(-43.5,-13.3),(-43.0,-11.0),(-41.5,-9.6),(-40.4,-9.3),(-39.2,-8.75),(-38.2,-9.5),(-37.2,-10.05),(-36.3,-10.5)]),'Doce':(28,[(-43.0,-20.4),(-42.3,-19.5),(-41.5,-18.9),(-40.6,-19.5),(-39.6,-19.7)]),'Paraíba do Sul':(26,[(-45.4,-23.1),(-44.6,-22.65),(-44.0,-22.2),(-42.9,-21.95),(-41.7,-21.5),(-40.8,-21.55)]),'Tietê':(28,[(-46.9,-23.4),(-47.5,-23.05),(-48.4,-22.55),(-49.3,-21.9),(-50.3,-21.1),(-51.5,-20.7)]),'Paranaíba':(36,[(-47.3,-18.0),(-48.6,-18.5),(-49.8,-18.6),(-51.1,-19.9)]),'Grande':(36,[(-45.2,-21.3),(-46.5,-20.5),(-48.4,-20.15),(-51.1,-19.95)]),'Paraná':(62,[(-51.1,-19.9),(-51.6,-20.9),(-52.9,-22.5),(-54.0,-23.9),(-54.6,-25.5),(-54.9,-26.4)]),'Paraguai':(40,[(-56.9,-14.6),(-57.7,-16.0),(-57.6,-18.0),(-57.7,-20.0),(-57.9,-22.3)]),'Cuiabá':(24,[(-56.0,-13.9),(-56.5,-14.8),(-56.5,-15.8),(-56.4,-17.0),(-57.5,-17.9)]),'Iguaçu':(30,[(-49.7,-25.75),(-51.1,-26.1),(-52.5,-25.75),(-54.5,-25.6)]),'Uruguai':(40,[(-50.6,-27.75),(-51.6,-27.5),(-52.45,-27.33),(-53.9,-27.1),(-55.9,-28.5),(-57.3,-30.0)]),'Jacuí':(30,[(-53.6,-29.2),(-52.6,-29.9),(-51.7,-29.95),(-51.3,-30.5),(-50.95,-30.75)])}
def suave(p,n): 
    for _ in range(n): p[1:-1]=(p[:-2]+2*p[1:-1]+p[2:])/4
    return p
out=[]; cx=[(np.array(p),H(k)+(215 if H(k)<200 else 85)) for k,p in X.items()]
for nome,(w,ll) in RI.items():
    ll=np.array(ll,float); dens=[]; 
    for a,b in zip(ll,ll[1:]): dens+= [a+(b-a)*t for t in np.linspace(0,1,24,endpoint=False)]
    dens.append(ll[-1]); _,i=arv.query(np.array(dens)); p=XY[i].astype(float); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; u=np.r_[True,np.diff(s)>0]; s,p=s[u],p[u]; n=max(8,int(s[-1]/35)); p=np.stack([np.interp(np.linspace(0,s[-1],n),s,p[:,z]) for z in(0,1)],1); p=suave(p,40)
    t=np.linspace(0,s[-1],n); rr=np.random.default_rng(len(nome)*7+int(w)); ond=sum(rr.uniform(.6,1)*np.sin(t/l+rr.uniform(0,6.3))*a for l,a in((95,26),(150,38),(320,50))); tg=np.gradient(p,axis=0); tg/=np.hypot(*tg.T)[:,None]+1e-9; fim=np.minimum(1,np.minimum(t,s[-1]-t)/250); p+=np.stack([-tg[:,1],tg[:,0]],1)*(ond*fim)[:,None]
    for _ in range(60):
        for c,h in cx:
            e=p-c; m=(np.abs(e)<h).all(1)
            if m.any():
                k=np.abs(e[m]).argmax(1); v=e[m]; v[np.arange(len(v)),k]=np.sign(v[np.arange(len(v)),k]+1e-9)*h; p[m]=c+v
        p=suave(p,2)
    def noMar(q_): i,j=int((q_[0]-x0)/P),int((q_[1]-y0)/P); return 0<=i<W and 0<=j<HH and not terra[j,i] and not viz[j,i]
    c=[noMar(q_) for q_ in p]; a_=0; z_=len(p)
    while z_>10 and c[z_-1] and c[z_-2]: z_-=1
    p=p[a_:z_]
    out.append([nome,w,[[round(float(a)),round(float(b))] for a,b in p]])
json.dump(out,open(S+'geo/rios.json','w')); print('rios',len(out),'fundo',I.size)

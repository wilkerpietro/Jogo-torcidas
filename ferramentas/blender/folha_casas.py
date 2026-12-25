"""folha_casas.py ARQUIVO_DE_FOTOS PASTA_DO_JOGO SAIDA.jpg casa casa ...: a foto de frente × a mesma vista no jogo (casas_fotos.py jogo), duas casas
por linha. A folha fica FORA do repositório (tem foto do Google)."""
import sys
from PIL import Image, ImageDraw
AF,PJ,OUT=sys.argv[1:4]; ks=sys.argv[4:]; w,h=480,360
o=Image.new('RGB',(2*(2*w+6)+12,((len(ks)+1)//2)*(h+6)),(18,18,21)); g=ImageDraw.Draw(o)
for i,k in enumerate(ks):
    x=(i%2)*(2*w+18); y=(i//2)*(h+6)
    for d,p in ((0,AF+'/%s/frente.jpg'%k),(w+4,PJ+'/%s_frente.jpg'%k)):
        im=Image.open(p).convert('RGB'); r=min(w/im.width,h/im.height); im=im.resize((int(im.width*r),int(im.height*r)),Image.LANCZOS); o.paste(im,(x+d,y))
    g.text((x+6,y+4),k,fill=(255,240,90),stroke_width=2,stroke_fill=(0,0,0),font_size=22)
o.save(OUT,quality=86); print(o.size)

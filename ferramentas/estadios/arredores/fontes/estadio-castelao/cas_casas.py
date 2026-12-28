"""O outro lado das avenidas do Castelão: a primeira fileira da Paulino Rocha (do terreno das palmeiras à esquina da Pedro Sampaio), o terreno baldio, o
CFO só com o ginásio (decisão do dono, 22/12/2026) e os guarda-corpos da trincheira. O telhado e o lugar, do satélite; as cores e as alturas são
estimadas até as fotos da rua."""
from cas_lib import *
FB = lambda cai='frente', c=8, **k: dict(forma='uma', telha='fibro', caimento=c, beiral=.1, cai=cai, **k)
muro = lambda pts, h=2.6, cor='branco sujo', **k: beira('liso', h, cor, pts, manchas=k.pop('manchas', 'media'), **k)
# ---- a Paulino Rocha, do norte pro sul ----
muro("277.5,205 273.8,176 270,146 268.6,140.6"); muro("268.6,140.6 303,132.4", 2.4)
muro("303,121.6 288,124.4 272.6,127.6 264.4,124.2 262.4,104.2", 2.5, '#d9d4c6')
predio(2002, "a casa de telha do lote de esquina, no fundo da grama", "284,117.6 284.6,105.2 302,103 305,121 297,122.4 296,115.6 289,118", quatro(24, .4), dict(parede='#d8cbb2', telha='barro', manchas='media'))
muro("262.4,104.2 259.4,90", 2.6, '#c9bfae'); muro("262.4,104.2 284,102", 2.4)
beira('alambrado', 2.2, '#8c8f90', "259.4,90 258.6,85")
predio(2003, "as duas cobertas claras da beira da avenida, com a árvore na ponta", "257.4,84.6 255.6,73 266,71 267.4,82.6", FB(), dict(parede='#cfc8ba', telha='amianto', manchas='media'), h=3.4)
muro("255.4,72.6 253.8,58", 2.3, '#c4b9a6')
muro("258.4,60 258.2,41.4 268,40.4 270.6,37 300,31.6", 2.6, '#cfc7b6'); muro("253.6,58 258.4,60", 2.3, '#c4b9a6')
muro("303,14.6 260.4,22.6 252,22.8 247.6,19.4 245.2,8 243.4,-4", 3.0, '#e2e0d8')
predio(2004, "o depósito comprido das placas solares", "260.6,22.6 257.4,.6 303,-11 306,12.6", duas(7, .2, 'sanduiche', cum='paralela', vezes=2), dict(parede='#dfe0dc', telha='amianto', manchas='leve'), h=7.6)
CASAS['2004']['acabamento'] = {'itens': [dict(t='placas_solares', no='telhado', x=4 + 0 * i, y=5 + 9 * i, w=11, h=3.4, b=0) for i in range(4)]}
predio(2005, "os escritórios baixos da frente do depósito", "252.4,18.4 251,1.4 257.4,1 258.8,18", FB('esq'), dict(parede='#e6e4dc', telha='amianto', manchas='leve'), h=3.4)
predio(2006, "a coberta parda do lado do depósito", "249.6,-.4 249,-6.6 271.4,-9.4 271.8,-5", FB(), dict(parede='#cbb89c', telha='galvanizada', manchas='media'), h=3.6)
predio(2007, "a coberta azul da ponta", "242.4,-7 238,-18.6 243.4,-20.6 247.6,-10.6", FB(), dict(parede='#3f6f9f', telha='metalica azul', manchas='leve'), h=4)
predio(2008, "o galpão grande da esquina da Trajano de Morais, com a faixa clara no telhado e a frente de cimento", "247,-11.4 238.6,-33 241.4,-38.4 264.6,-46.4 269.6,-43.8 277.6,-22.4", duas(6, .1, 'fibro', cum='paralela', vezes=2), dict(parede='#d9d4c8', telha='amianto encardido', manchas='media'), h=7)
muro("243,-60.4 268,-64.6 303,-69.6", 2.2, '#cfc7b6')
predio(2009, "a casa da esquina de baixo da Trajano, de cobertas azul e branca", "219.6,-71.4 212,-87.4 222.6,-101.6 234.4,-82.6 229.8,-72.4", FB(), dict(parede='#c9d3d9', telha='sanduiche branca', manchas='media'), h=5.4)
predio(2010, "o anexo cinza de laje", "211.6,-88 206.6,-97.6 213,-105.6 220.6,-100.6", laje(.4), dict(parede='#b9b6ad', telha='laje', manchas='media'), h=3.6)
muro("303,-79.6 270,-77.4 240,-73.6 234,-74", 2.4, '#c4cdd2'); muro("213,-105.8 250,-128", 2.3, '#cfc7b6')
predio(2011, "o galpão cinza grande da esquina da Regina de Fátima", "197.6,-112.6 185.4,-135.4 217.4,-156 226,-150 237.6,-136", duas(8, .1, 'fibro', cum='travessa', giro=-12), dict(parede='#a9aaa6', telha='amianto encardido', manchas='forte'), h=7.4)
muro("184.8,-135.6 176,-143.8 161,-157.4 153.6,-163.4", 2.4, '#c9beac'); muro("153.6,-163.4 167,-171 200,-190.4", 2.2, '#bfb39e')
predio(2012, "a casinha de telhado claro da esquina da Pedro Sampaio", "161.4,-157.6 154.6,-163.2 160.4,-167.4 166.8,-161.6", FB(), dict(parede='#d3cdbf', telha='amianto', manchas='media'), h=3.2)
predio(2013, "as casas de telha da Pedro Sampaio", "201.6,-190.6 211,-199.4 221,-187.6 211,-179.4", duas(26, .3, cum='travessa'), dict(parede='#d9c7a4', telha='barro'), h=3.4)
predio(2014, "a segunda casa de telha", "211.4,-199.6 224.6,-206.4 232,-191.6 222,-187", duas(26, .3, cum='travessa'), dict(parede='#c9b0a0', telha='barro envelhecido'), h=3.4)
# ---- o terreno baldio: o guarda-corpo de tubo na beira da calçada e o outdoor (decisões do dono, 22/12/2026) ----
BALDIO = "146,-177 125,-201.6 113.4,-215.6 105,-232 101,-246 100.4,-262 103,-278 109,-292.6 118.6,-306 130,-317"
beira('grade_tubular', 1.2, '#8f9294', BALDIO, passo=.4)
casa(2020, 'PR', 0, 1, "o outdoor do terreno baldio: a cara de 12 m virada pra rotatória, em pernas de ferro", dict(corpo=[[0, 1, 0, 1]], vazio=True, telhado=laje(0)), {}, auto=False); CASAS.pop('2020')
_o, _t = (113.2, -257.6), (.43, -.9); LINHAS['od'] = [(_o[0] - _t[0] * 6, _o[1] - _t[1] * 6), (_o[0] + _t[0] * 6, _o[1] + _t[1] * 6)]
casa(2020, 'od', 0, 12, "o outdoor do terreno baldio: a cara de 12 m virada pra rotatória, em pernas de ferro", dict(corpo=[[0, 12, 0, .3]], andares=1, h=.1, telhado=laje(0), volumes=[dict(t='caixa', x0=0, x1=12, y0=0, y1=.3, z0=3.2, h=3.6, telhado=laje(0))] + [dict(t='caixa', x0=x, x1=x + .3, y0=.3, y1=.6, h=6.6, telhado=laje(0)) for x in (1.4, 5.8, 10.2)]), dict(parede='#7d8184', telha='laje', volumes={'0': '#e9e6dc', '1': '#6f7376', '2': '#6f7376', '3': '#6f7376'}, manchas='limpa'),
  itens=[dict(t='letreiro', no='casa', x=6, z=4.2, w=8, h=1.6, cor=False, texto='#2f5fa0')])
# ---- o CFO: só o ginásio, o anexo e o pátio vazio atrás do gradil verde ----
predio(2030, "o ginásio do Centro de Formação Olímpica: o prédio branco de quina redonda, com a fachada em mosaico", "-94,-240 -112,-213 -174.6,-175.8 -230,-257 -224,-272 -174,-309 -155,-315.6 -133,-309 -106,-280 -97,-263", laje(.6), dict(parede='pastilha #cfd6d6', telha='laje limpa', laje='#dfe9ea', rufo='branco', manchas='limpa', faixas=[FX(0, 32, 0, 4, '#8f999c', relevo=.05), FX(0, 32, 9, 10, '#6fa3b8', relevo=.05), FX(0, 32, 15, 16, '#6fa3b8', relevo=.05)]), h=23.3)
predio(2031, "o anexo do CFO, de cobertura branca", "-180,-171 -253,-125 -276,-159 -280,-188 -218,-230", laje(.5), dict(parede='#cfd3d1', telha='laje limpa', laje='#dfe9ea', manchas='limpa'), h=16)
VERDE = '#5f7f4a'
_g = lambda v0, u: round(v0 - .64 * (u + 250), 1)
beira('grade_malha', 2.0, VERDE, "-60,-332 -71,-316 -62,-300 -57,-284 -55,-266 -56.6,-250 -62,-238 -71.4,-225.6 -90,-213 -130,-181.6 -170,-153.4 -210,-126 -250,-99.4 -302,-64.6")
# ---- a trincheira: o guarda-corpo de barras em cima das duas paredes, fora e dentro da ilha, e a mureta branca das pontes ----
GC = '#6f7478'
W1N, W1I = "57,-199.4 92,-160.4 130,-118.6 160,-84.4 180,-60 196,-32", "-21,-281 0,-261.6 25,-236 45,-215.4"
W2N, W2I = "214.6,-58 200,-87 185,-111 170,-129.6 140,-161.6 100,-204.6 84,-221.4", "68.6,-236.6 48,-258.4 30,-277.6 6,-306.6"
for w in (W1N, W1I, W2N, W2I): beira('grade_barras', 1.2, GC, w, passo=.3)
_mur = lambda a: [tuple(p) for p in a]
beira('mureta_grade', 1.5, '#c9ccce', _mur(arco(69.9, 63, 33)), base={'h': 1.0, 'cor': 'branco'}, grade='grade_tubular'); beira('mureta_grade', 1.5, '#4f7fb5', _mur(arco(51.4, 28, 66)), base={'h': 1.0, 'cor': 'branco'}, grade='grade_tubular')
beira('mureta_grade', 1.5, '#c9ccce', _mur(arco(69.9, 243, 213)), base={'h': 1.0, 'cor': 'branco'}, grade='grade_tubular'); beira('mureta_grade', 1.5, '#4f7fb5', _mur(arco(51.4, 202, 248)), base={'h': 1.0, 'cor': 'branco'}, grade='grade_tubular')
beira('liso', 1.0, 'branco', "83.6,-223 88.4,-231.6")

"""O outro lado das avenidas do Castelão: a primeira fileira da Paulino Rocha (do terreno das palmeiras à esquina da Pedro Sampaio), o terreno baldio, o
CFO só com o ginásio (decisão do dono, 22/12/2026) e os guarda-corpos da trincheira. O telhado e o lugar, do satélite; as cores e as alturas são das fotos da rua de 2024."""
from cas_lib import *
FB = lambda cai='frente', c=8, telha='fibro', **k: dict(forma='uma', telha=telha, caimento=c, beiral=.1, cai=cai, **k)
muro = lambda pts, h=2.6, cor='branco sujo', **k: beira('liso', h, cor, pts, manchas=k.pop('manchas', 'media'), **k)
# ---- a Paulino Rocha, do norte pro sul: `s` na linha PR, lido nas fotos da rua de novembro e dezembro de 2024. O letreiro sai genérico e o mural, com desenho nosso ----
def frente(n, s0, s1, nota, **k): casa(n, 'PR', s0, s1, nota, dict(corpo=[[s0, s1, 0, 6]], vazio=True, telhado=laje(0)), {}, auto=False, **k)
def lote(n, nota, pts, telhado, cores, h, janelas=(), andares=1, s=None, **k):
    q = P(pts); a, b = min(p[0] for p in q), max(p[0] for p in q); a, b = (min(a, s[0]), max(b, s[1])) if s else (a, b)
    F = dict(contorno_xy=[list(p) for p in q], andares=andares, telhado=telhado); F.update({'niveis': N(*h)} if isinstance(h, (list, tuple)) else {'h': h}); F.update(k.pop('formato', {})); casa(n, 'PR', a, b, nota, F, cores, janelas, **k)
LT = lambda x, z, w, h, cor='#f1efe6', **k: NM('letreiro', x, z, w=w, h=h, cor=False, texto=cor, y=k.pop('y', -.03), **k)
PX = lambda x, w=2.4, z=.4, h=1.3, **k: NM('grafite', x, z, w=w, h=h, y=k.pop('y', -.03), **k)
PG = lambda x, w=4, z=.3, h=1.6, **k: NM('painel_grafite', x, z, w=w, h=h, y=k.pop('y', -.03), **k)
FT = lambda x, y=1.6, h=3.3, w=3, **k: V('ficus', x, y, h, w, **k)      # (o fícus podado em mesa)
frente(2050, 0, 66, "o terreno de terra das palmeiras: o muro de painéis pintados, um de cada cor, a boca de terra e o outdoor",
  muro=[M('liso', 0, 7.3, 2.5, '#dd7780', manchas='leve'), M('liso', 7.3, 15, 2.45, '#2f7ba3', manchas='leve'), M('liso', 15, 18, 3.0, '#2f7ba3', manchas='leve'), M('liso', 18, 25.3, 2.45, '#232225', manchas='leve'), M('liso', 25.3, 34, 2.9, '#2d5fab', manchas='leve'),
        M('liso', 40.8, 44.7, 2.5, 'branco sujo'), M('liso', 44.7, 48.2, 2.9, '#25272a', manchas='leve'), M('liso', 48.6, 55, 2.75, '#2f7f4c', manchas='leve'), M('liso', 55, 65.8, 2.85, '#1f2023', manchas='leve')],
  itens=[LT(3.6, .5, 5.6, 1.4), LT(12.2, .4, 8.6, 1.7, '#e6b43c'), LT(21.6, .4, 6, 1.5, '#c9a878'), LT(29.7, .4, 7.6, 1.9), LT(42.8, .8, 2.8, 1.1, '#2b2d30'), LT(46.4, .5, 2.6, 1.8), LT(51.8, .8, 4.6, 1.2, '#e9e4c8'), LT(60.2, .5, 9, 1.7, '#d8606a'),
         NM('placa', 30.4, 3.2, w=7.4, h=1.8, cor='#2f8b9d', texto='#e8efe9', y=.5)],
  verde=[V('coqueiro', 52.5, 5.5, 13, 5), V('coqueiro', 57.2, 7.5, 11, 5), V('coqueiro', 63, 6, 6, 4.5), V('coqueiro', 43.6, 9, 5, 4)])
muro("279,205 303,199", 2.4); muro("268.6,140.6 303,132.4", 2.6, '#cfc8ba')
VELHO = '#6d675d'
beira('reboco_gasto', 3.1, VELHO, "303,121.6 288,124.4 272.6,127.6 264.4,124.2", manchas='forte', descasca=.08, topo_t='cacos')
frente(2051, 82, 117.9, "o muro alto e escuro de cacos de vidro, com a faixa branca pintada, os grafites e o abrigo de ônibus na frente", muro=[M('reboco_gasto', 82, 100, 3.1, VELHO, manchas='forte', descasca=.08, topo_t='cacos'), M('reboco_gasto', 100, 117.9, 3.2, '#79736a', manchas='forte', descasca=.12, topo_t='cacos')],
  itens=[NM('placa', 88.4, .15, w=11.4, h=1.6, cor='#d9d6cc', texto='#3a4a5c', y=-.04), PG(96.6, 3.6, .2, 1.4), PX(111.6, 5, .5, 1.6), PX(116.4, 2.4, .3, 1.4)])
muro("262.4,104.2 284,102", 2.4, VELHO, manchas='forte'); predio(2002, "a casa de telha do lote de esquina, no fundo da grama", "284,117.6 284.6,105.2 302,103 305,121 297,122.4 296,115.6 289,118", quatro(24, .4), dict(parede='#d8cbb2', telha='barro', manchas='media'))
AM = '#dcb64a'
lote(2003, "a lanchonete de testa amarela, aberta pra calçada, com o balcão no fundo", "125,1 134.6,1 134.6,6.3 125,6.3", FB('fundo', 6), dict(parede='#e3dcc6', telha='amianto', manchas='media', faixas=[FX(126, 134.6, 2.35, 3.2, AM, relevo=.12)]), 3.2, [J('vao', 126.6, 129.6, .0, 2.3, fundo=2.6), J('vao', 130.4, 134, .0, 2.3, fundo=2.6)],
  itens=[NC('letreiro', 130.6, 2.5, w=5.4, h=.55, cor=False, texto='#7a2f22')], s=(117.9, 135),
  muro=[M('liso', 117.9, 118.7, 3.1, '#e6e2d6'), M('mureta_grade', 121, 125, 1.2, '#eceae2', base={'h': .5, 'cor': 'branco'}, grade='grade_tubular'), M('mureta_grade', 125, 130, 1.2, '#eceae2', y=-.4, base={'h': .5, 'cor': 'branco'}, grade='grade_tubular')], portoes=[G('barras', 118.8, 120.9, 1.2, AM)], verde=[FT(121.8, 2, 3.4, 3.2), FT(124, 2.2, 3.3, 3), FT(127, .9, 2.8, 2.4)])
lote(2016, "a coberta clara dos fundos da lanchonete", "126.4,6.5 134.4,6.5 134.4,9.5 126.4,9.5", FB('fundo', 6), dict(parede='#d8d2c4', telha='amianto', manchas='media'), 3.0)
frente(2052, 135, 163, "o muro amarelo do espetinho atrás da mureta branca e dos fícus podados, o portão escuro e o muro salmão do terreno", muro=[M('mureta_grade', 135, 144.8, 1.1, '#eceae2', base={'h': .5, 'cor': 'branco'}, grade='grade_tubular'), M('liso', 135, 144.8, 2.2, '#dccb83', y=5.6, manchas='media'), M('liso', 145.6, 147.8, 2.1, '#34363a', y=4.8), M('reboco_gasto', 147.8, 162.8, 2.0, '#dca57a', y=4.6, manchas='media', descasca=.08)],
  itens=[LT(139.8, 1.2, 7, .7, '#c0605a', y=5.55), PX(146.7, 1.9, .3, 1.5, y=4.76), NM('placa', 153.6, .3, w=4, h=1.4, cor='#dca57a', texto='#b03a2c', y=4.56), PX(159.6, 3, .4, 1, y=4.56)], verde=[FT(136.6, 1.8, 2.8, 2.2), FT(139.4, 1.4, 3.4, 3.2), FT(142.8, 1.6, 3.4, 3.2)])
muro("256.4,59 262,58 303,49", 2.4, '#8f6a52'); beira('bloco', 2.6, '#9b948a', "258.2,41.4 268,40.4 270.6,37 300,31.6", manchas='forte')
predio(2021, "a casa de tijolo dos fundos do terreno salmão, com a beira azul", "268.6,57 266,42.6 284,39.4 286.6,53.8", laje(.7), dict(parede='tijolo', telha='laje', borda='#2f5fa0', manchas='forte'), h=3.6)
CASAS['2021']['acabamento'] = {'itens': [dict(t='caixa_dagua', no='telhado', x=4, y=4), dict(t='caixa_dagua', no='telhado', x=11, y=5)]}
# ---- da boca da Amâncio Pereira à Trajano de Morais ----
BR = 'branco sujo'
muro("303,14.6 260.4,22.6 252,22.8", 3.5, BR); frente(2053, 183, 214.8, "o muro branco alto do depósito, com os desenhos a traço preto", muro=[M('liso', 187, 191, 4.8, BR, y=1.4, manchas='media'), M('liso', 191, 200, 4.4, BR, y=1.7, manchas='media'), M('liso', 200, 213.2, 3.8, BR, y=2.8, manchas='media')],
  itens=[PX(194.6, 2.6, 1.6, 1.5, y=1.66), PX(198, 3, 1.4, 1.7, y=1.66), PX(203.4, 4, 1.2, 1.6, y=2.76), PX(207.6, 3, 1.4, 1.6, y=2.76), PX(211.4, 1.8, 2, .8, y=2.76)])
muro("252,22.8 247.4,18.8", 4.6, BR)
predio(2004, "o depósito comprido das placas solares", "260.6,22.6 257.4,.6 303,-11 306,12.6", duas(7, .2, 'sanduiche', cum='paralela', vezes=2), dict(parede='#dfe0dc', telha='amianto', manchas='leve'), h=7.6)
CASAS['2004']['acabamento'] = {'itens': [dict(t='placas_solares', no='telhado', x=4 + 0 * i, y=5 + 9 * i, w=11, h=3.4, b=0) for i in range(4)]}
predio(2005, "as cobertas de arco da frente do depósito", "252.4,18.4 251,1.4 257.4,1 258.8,18", dict(forma='arco', telha='fibro', cumeeira='travessa', flecha=.9, beiral=.1), dict(parede='#e6e4dc', telha='amianto encardido', manchas='leve'), h=4.1)
predio(2006, "a coberta parda do lado do depósito", "249.6,-.4 249,-6.6 271.4,-9.4 271.8,-5", FB(), dict(parede='#cbb89c', telha='galvanizada', manchas='media'), h=3.6)
VD = '#2f8f4a'
lote(2007, "a loja da ponta do posto: a testa verde de chapa ondulada, o vidro escuro e o totem branco", "215,2.4 224,1.7 226.4,4.6 226.4,6 215,6", laje(.1), dict(parede='#33352f', telha='laje', manchas='limpa', faixas=[FX(215, 224, 3.2, 4.6, VD, relevo=.25)]), 4.6, [J('vitrine', 216.2, 219.2, .3, 2.9), J('vidro_temperado', 219.8, 221.6, 0, 2.5), J('vitrine', 222, 223.8, .8, 2.9)],
  itens=[NC('letreiro', 218.6, 3.5, w=2.6, h=.8, cor=False, texto='#f1efe6')], muro=[M('mureta_grade', 215.2, 223.6, 1.1, '#e8e6de', y=.2, base={'h': .35, 'cor': '#4b5a45'}, grade='grade_barras')])
# O POSTO: a cobertura alta e aberta, de testa amarela, sobre colunas; embaixo, as ilhas das bombas (sem marca)
_v = lambda x0, x1, y0, y1, z0, h, t=None: dict(t='caixa', x0=x0, x1=x1, y0=y0, y1=y1, z0=z0, h=h, telhado=t or laje(0))
def solto(n, nota, l, w, d, cores, vols): casa(n, l, 0, w, nota, dict(corpo=[[0, w, 0, d]], vazio=True, andares=1, h=.1, telhado=laje(0), volumes=vols), cores, auto=False)
LINHAS['posto'] = Q("247,-11.4 236.9,-37.4")
solto(2008, "a cobertura do posto de combustível, de testa amarela, aberta embaixo", 'posto', 27.4, 31, dict(parede='#dca548', telha='amianto encardido', manchas='limpa'), [_v(0, 27.4, .4, 31, 6.35, .85, dict(forma='embutido', peitoril=.3))])
solto(2018, "as colunas e a faixa azul da cobertura do posto", 'posto', 27.4, 31, dict(parede='#dcdcd6', telha='laje', manchas='limpa'), [_v(x, x + .5, y, y + .5, 0, 6.35) for x in (3.6, 13.4, 23.2) for y in (5, 15.6, 26)])
solto(2019, "as ilhas das bombas", 'posto', 27.4, 31, dict(parede='#2f4f86', telha='laje', manchas='limpa'), [_v(x - .35, x + .85, y + 1.2, y + 1.9, 0, 2.0) for x in (3.6, 13.4, 23.2) for y in (5, 15.6)] + [_v(0, 27.4, .34, .4, 6.3, .24)])
frente(2054, 256, 268, "o caixa eletrônico vermelho e as placas da saída do posto", itens=[NM('totem', 263.6, 0, w=1.0, h=2.9, cor='#b3262b', y=7), NM('placa', 261.6, .1, w=1.2, h=1.9, cor='#2a2c2f', y=7)])
muro("243,-60.4 268,-64.6 303,-69.6", 2.2, '#c9d2cf')
# ---- a esquina de baixo da Trajano: o restaurante e a pizzaria ----
MR = '#7a5140'
lote(2009, "o restaurante marrom de dois andares: o terraço de grade branca em cima, as janelas de moldura branca, o toldo verde e a grade branca com o bambuzal", "283.2,3.4 303.7,3.0 303.7,10.4 283.2,11.4", dict(forma='terraco', guarda='grade', peitoril=1.3, cor_guarda='branco'), dict(parede=MR, telha='laje', manchas='leve', faixas=[FX(283.2, 303.6, 3.1, 3.6, '#2f7a4a', relevo=1.5)]), 4.7, [J('grade_porta', 297.6, 303.2, 0, 3.0, cor='branco'), J('vao', 284, 296.4, .4, 2.9, fundo=1.4)],
  formato=dict(volumes=[dict(t='caixa', x0=293.2, x1=303.7, y0=3.4, y1=10.4, z0=4.7, h=2.9, telhado=dict(forma='embutido', peitoril=.3))]), s=(283, 303.7),
  itens=[NC('ar_split', 298.6, 4.0), NC('ar_split', 302.4, 3.9)], muro=[M('grade_ripas', 283.4, 303.4, 1.7, 'branco', y=.4)], verde=[V('areca', x, .9, 3.4, 2) for x in (286.6, 288.6, 290.6, 292.6, 294.6)])
for x in (293.5, 296.2, 298.8, 301.3): CASAS['2009']['janelas'].append(J('fixa', x - 283, x - 283 + 2.0, 5.2, 6.4, volume=0, moldura={'t': 'grossa', 'cor': 'branco'}, vidro='escuro'))
lote(2017, "a pizzaria baixa de telha e portas escuras", "303.7,3 309.5,2.6 309.5,9 303.7,9.6", FB('fundo', 14, telha='ceramica'), dict(parede='#8a5239', telha='barro envelhecido', manchas='media'), 4.0, [J('enrolar', 304.6, 308.4, 0, 3.0, cor='#2e2d2c')], itens=[NC('letreiro', 306.4, 3.3, w=2.6, h=.5, cor=False, texto='#caa15a'), NC('grafite', 306.4, .5, w=3, h=1.6)])
lote(2010, "a loja bege da esquina, de testa escura e porta de enrolar preta", "309.5,2.2 316.6,1.6 316.6,9 309.5,9", laje(.4), dict(parede='#cdc1ad', telha='laje', manchas='leve', faixas=[FX(310.6, 314.4, 3.0, 4.0, '#2b2a2d', relevo=.14)]), 4.1, [J('enrolar', 311.4, 313.8, 0, 2.4, cor='#232427')],
  itens=[NC('letreiro', 312.5, 3.25, w=2.2, h=.5, cor=False, texto='#e6dfe6'), NC('grafite', 312.6, .4, w=2, h=1.5), NC('grafite', 315.6, 2.9, w=1.8, h=.6)])
muro("303,-79.6 270,-77.4 240,-73.6 234,-74", 2.4, '#c4cdd2'); muro("213,-105.8 250,-128", 2.6, '#c98a6c')
# ---- da Regina de Fátima à Pedro Sampaio: o armazém velho de arco ----
_arm = ' '.join('%s,%s' % tuple(p) for p in (em('PR', 330.8, 1.3), em('PR', 356.8, 2.1), (217.4, -155.2), (237.6, -135.2)))
predio(2011, "o armazém velho de telhado em arco, com a parede branca descascada e toda grafitada e a porta de grade", _arm, dict(forma='arco', telha='fibro', cumeeira='travessa', flecha=2.9, beiral=.1), dict(parede='#6a5d50', telha='amianto encardido', manchas='forte', faixas=[FX(0, 26.5, .45, 4.1, 'reboco #b8b0a2', relevo=.04), FX(0, 26.5, 0, .45, 'tijolo', relevo=.07)]), h=4.8,
  janelas=[J('grade_porta', 15.6, 16.6, 0, 2.1, cor='#1f2023')])
casa(2024, 'p2011', 0, 26, 'os grafites do armazém', dict(corpo=[[0, 26, 0, 1]], vazio=True, telhado=laje(0)), {}, auto=False, itens=[NM('painel_grafite', 3.4, .5, w=5, h=1.4, y=-.12), NM('painel_grafite', 11, .8, w=4, h=1.2, y=-.12), NM('painel_grafite', 19.6, .4, w=5, h=1.9, y=-.12), NM('grafite', 12, 3.0, w=7, h=1, y=-.12), NM('painel_grafite', 20, 3.0, w=5, h=1.2, y=-.12)])
MU = [em('PR', x, y) for x, y in ((358.4, 1.6), (369.6, 1.2), (384.4, .6), (394.2, .3), (398.4, .2))]
beira('bloco', 3.0, '#857f77', MU[0:2], manchas='forte', itens=[PX(3.4, 2.4, .3, 1.9), PX(7.6, 2, .4, 1.6)])
beira('reboco_gasto', 2.9, '#b8a494', MU[1:3], manchas='forte', descasca=.14, itens=[PX(2.6, 4, .4, 1.8), PX(6.4, 2.6, .4, 1.8), LT(11, .6, 6.4, 1.6), NM('placa', 5.2, 3.4, w=9.4, h=3.2, cor='#4a2327', texto='#dcc6a0', y=.3), NM('placa', 12.6, 3.2, w=4.6, h=2.6, cor='#3f8f86', texto='#eef2ea', y=.3)])
beira('liso', 2.6, '#2f6f9c', MU[2:4], manchas='media', itens=[LT(4.8, .6, 8.2, 1.4)]); beira('liso', 2.6, '#d6cab2', MU[3:5], manchas='media', itens=[PX(2, 3, .4, 1.8)])
# ---- a boca da Pedro Sampaio, `s` na linha PS (fotos de maio de 2023): o muro da locadora de máquinas e os três sobrados ----
LINHAS['PS'] = Q("154,-163.4 168,-172 200,-190.6 213,-198 234,-209.6")
def ps(n, nota, pts, telhado, cores, h, janelas=(), **k):
    q = P(pts); casa(n, 'PS', min(p[0] for p in q), max(p[0] for p in q), nota, dict(contorno_xy=[list(p) for p in q], andares=len(h), telhado=telhado, niveis=N(*h)), cores, janelas, **k)
casa(2055, 'PS', 1.6, 55, "o muro velho da locadora de máquinas: a ponta pintada, os dois portões e o mato na beira", dict(corpo=[[1.6, 55, .6, 6]], vazio=True, telhado=laje(0)), {}, auto=False,
  muro=[M('liso', 1.6, 9.8, 2.6, '#e4e2dc', y=.6, manchas='leve'), M('reboco_gasto', 11.9, 20, 2.3, '#b9c2a4', y=.6, manchas='forte', descasca=.1), M('reboco_gasto', 20, 30.6, 1.8, '#c4c1b6', y=.6, manchas='forte', descasca=.08), M('reboco_gasto', 35.2, 55, 2.1, '#c0bdb2', y=.6, manchas='forte', descasca=.1)],
  portoes=[G('chapa', 9.9, 11.8, 2.6, '#8f9ba3', y=.6), G('tela', 30.7, 35.1, 1.6, '#8d9296', y=.6)], itens=[LT(5.6, .4, 7, 1.8, '#4a4a48', y=.56), PX(16, 5, .4, 1.4, y=.56), PX(38, 2, .3, 1.4, y=.56), PX(47, 4, .4, 1.2, y=.56)])
ps(2012, "a casinha de telhado claro da esquina, atrás do muro pintado", "2.4,1.8 8.2,1.4 9.6,8.6 4,9.4", FB(), dict(parede='#d3cdbf', telha='amianto', manchas='media'), [2.5])
ps(2022, "a guarita de dois andares da locadora, branca e pichada", "36.6,.9 39,.9 39,3.4 36.6,3.4", laje(.15), dict(parede='branco sujo', telha='laje', manchas='forte'), [2.2, 2.0], [J('correr2', 37, 37.5, 3.0, 3.7), J('correr2', 38, 38.5, 3.0, 3.7)], itens=[NC('grafite', 37.8, .8, w=1.8, h=1.6)])
ps(2013, "o sobrado amarelo estreito, de pé de pedra e janelas de grade", "55.3,-1 60.4,-1.4 60.4,15 57,15 55.6,8", duas(24, .3, cum='paralela'), dict(parede='#d8a03a', telha='barro', manchas='media', faixas=[FX(55.3, 60.4, 0, 2.0, 'pedra #c9bb9c', relevo=.03)]), [2.9, 2.9], [J('grade_porta', 56, 57, 0, 1.9, cor='#2c3f63'), J('grade_porta', 58.3, 59.3, 0, 1.9, cor='#2c3f63'), J('vao', 56, 57.7, 3.1, 4.8, fundo=1, grade='barriga', cor_grade='preto'), J('vao', 58.2, 59.8, 3.1, 4.8, fundo=1, grade='barriga', cor_grade='preto')])
ps(2014, "o sobrado branco comprido, de varandas de grade em cima e portões brancos de ripa", "60.4,-1.4 75.2,-2.4 75.2,14 60.4,15", duas(22, .4, cum='paralela'), dict(parede='#dbd9d2', telha='barro envelhecido', manchas='media'), [3.3, 3.4], [J('garagem_ripada', 62.8, 66.4, 0, 2.1, cor='#e9e9e6'), J('garagem_ripada', 67, 71.6, 0, 2.0, cor='#e9e9e6'), J('chapa', 73, 74, 0, 2.1, cor='#d9d9d4')] + [J('vao', a, b, 3.9, 5.9, fundo=1.2, grade='reta', cor_grade='#4a4a48') for a, b in ((61, 64), (65, 68.6), (69.6, 74.6))],
  verde=[V('azaleia', 61.6, -2.2, 2.4, 2)])
ps(2023, "o sobrado rosa", "75.4,-2.4 87,-3 87,11 75.4,11", duas(22, .4, cum='paralela'), dict(parede='#cc7e88', telha='barro', manchas='media'), [3.4, 3.4], [J('correr2', 78, 80, 4.4, 6.2, esquadria='branca'), J('correr2', 82, 84, 4.4, 6.2, esquadria='branca'), J('grade_porta', 80.4, 81.6, 0, 2.3, cor='#3a3d40')], verde=[V('azaleia', 77.4, -3.2, 2.2, 2.4)])
# ---- a mureta de mourões e canos entre a pista de dentro e a marginal, na frente do restaurante ----
beira('grade_tubular', 1.3, '#a09c92', [em('PR', x, -2.9) for x in (276, 284, 296, 308, 314)], passo=.45)
# ---- o terreno baldio: o guarda-corpo de tubo na beira da calçada e o outdoor (decisões do dono, 22/12/2026) ----
BALDIO = "146,-177 125,-201.6 113.4,-215.6 105,-232 101,-246 100.4,-262 103,-278 109,-292.6 118.6,-306 130,-317"
beira('grade_tubular', 1.1, '#d9dad5', BALDIO, passo=.4)   # (nas fotos: mourão e três réguas de concreto, caiados)
casa(2020, 'PR', 0, 1, "o outdoor do terreno baldio: a cara de 12 m virada pra rotatória, em pernas de ferro", dict(corpo=[[0, 1, 0, 1]], vazio=True, telhado=laje(0)), {}, auto=False); CASAS.pop('2020')
_o, _t = (113.2, -257.6), (.43, -.9); LINHAS['od'] = [(_o[0] - _t[0] * 6, _o[1] - _t[1] * 6), (_o[0] + _t[0] * 6, _o[1] + _t[1] * 6)]
casa(2020, 'od', 0, 12, "o outdoor do terreno baldio: a cara de 12 m virada pra rotatória, em pernas de ferro", dict(corpo=[[0, 12, 0, .3]], andares=1, h=.1, telhado=laje(0), volumes=[dict(t='caixa', x0=0, x1=12, y0=0, y1=.3, z0=3.2, h=3.6, telhado=laje(0))] + [dict(t='caixa', x0=x, x1=x + .3, y0=.3, y1=.6, h=6.6, telhado=laje(0)) for x in (1.4, 5.8, 10.2)]), dict(parede='#7d8184', telha='laje', volumes={'0': '#e9e6dc', '1': '#6f7376', '2': '#6f7376', '3': '#6f7376'}, manchas='limpa'),
  itens=[dict(t='letreiro', no='casa', x=6, z=4.2, w=8, h=1.6, cor=False, texto='#2f5fa0')])
# ---- o CFO: só o ginásio, o anexo e o pátio vazio atrás do gradil verde ----
import random as _r
_q = _r.Random(7); MOSAICO = [FX(0, 32, 20.4, 23.3, '#f0f0ec', relevo=.06)] + [FX(x * 4 + (z % 2) * 2, min(32, x * 4 + (z % 2) * 2 + _q.choice((3, 4, 6))), 4 + z * 1.6, 5.5 + z * 1.6, _q.choice(('#4f8a5a', '#3f7a4c', '#e2dcc8', '#7c7a72', '#cfc7b0')), relevo=.05) for z in range(10) for x in range(8) if _q.random() < .62]
predio(2030, "o ginásio do Centro de Formação Olímpica: o prédio de quina redonda, com a fachada em mosaico de placas verdes, bege e cinza e o topo branco", "-94,-240 -112,-213 -174.6,-175.8 -230,-257 -224,-272 -174,-309 -155,-315.6 -133,-309 -106,-280 -97,-263", laje(.6), dict(parede='pastilha #a9ab96', telha='laje limpa', laje='#dfe9ea', rufo='branco', manchas='limpa', faixas=MOSAICO), h=23.3)
predio(2031, "o anexo do CFO, de cobertura branca", "-180,-171 -253,-125 -276,-159 -280,-188 -218,-230", laje(.5), dict(parede='#cfd3d1', telha='laje limpa', laje='#dfe9ea', manchas='limpa'), h=16)
VERDE = '#5f7f4a'
_g = lambda v0, u: round(v0 - .64 * (u + 250), 1)
beira('grade_malha', 2.0, VERDE, "-60,-332 -71,-316 -62,-300 -57,-284 -55,-266 -56.6,-250 -62,-238 -71.4,-225.6 -90,-213 -130,-181.6 -170,-153.4 -210,-126 -250,-99.4 -302,-64.6")
# ---- a trincheira: o guarda-corpo de barras em cima das duas paredes, fora e dentro da ilha, e a mureta branca das pontes ----
GC = '#a5a298'
W1N, W1I = "57,-199.4 92,-160.4 130,-118.6 160,-84.4 180,-60 196,-32", "-21,-281 0,-261.6 25,-236 45,-215.4"
W2N, W2I = "214.6,-58 200,-87 185,-111 170,-129.6 140,-161.6 100,-204.6 84,-221.4", "68.6,-236.6 48,-258.4 30,-277.6 6,-306.6"
for w in (W1N, W1I, W2N, W2I): beira('grade_tubular', 1.2, GC, w, passo=.45)
_mur = lambda a: [tuple(p) for p in a]
beira('mureta_grade', 1.5, '#c9ccce', _mur(arco(69.9, 63, 33)), base={'h': 1.0, 'cor': 'branco'}, grade='grade_tubular'); beira('mureta_grade', 1.5, '#4f7fb5', _mur(arco(51.4, 28, 66)), base={'h': 1.0, 'cor': 'branco'}, grade='grade_tubular')
beira('mureta_grade', 1.5, '#c9ccce', _mur(arco(69.9, 243, 213)), base={'h': 1.0, 'cor': 'branco'}, grade='grade_tubular'); beira('mureta_grade', 1.5, '#4f7fb5', _mur(arco(51.4, 202, 248)), base={'h': 1.0, 'cor': 'branco'}, grade='grade_tubular')
beira('liso', 1.0, 'branco', "83.6,-223 88.4,-231.6")

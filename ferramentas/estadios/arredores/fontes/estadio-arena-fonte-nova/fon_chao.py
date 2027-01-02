"""O chão da Fonte Nova pelo satélite de 7 cm: a Ladeira da Fonte das Pedras (embaixo do metrô), a Avenida Presidente Costa e Silva e a Rua Anfrísia Santiago. O
quarteirão do estádio (com o edifício-garagem e a esplanada do sul) é da sessão dos estádios: a calçada de dentro só fecha a rua."""
import json, math, sys
P = lambda t: [[float(x) for x in p.split(',')] for p in t.split()]
def liso(pts, k=1):
    pts = P(pts) if isinstance(pts, str) else pts
    for _ in range(k):
        n = [pts[0]]
        for a, b in zip(pts, pts[1:]): n += [[a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]]
        pts = n + [pts[-1]]
    return [[round(x, 1), round(y, 1)] for x, y in pts]
def desl(pts, d): return [[round(p[0] - d * (b[1] - a[1]) / (math.dist(a, b) or 1), 2), round(p[1] + d * (b[0] - a[0]) / (math.dist(a, b) or 1), 2)] for i, p in enumerate(pts) for a, b in [(pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)])]]
T = lambda piso, ate=None, **k: dict({'piso': piso}, **({'ate': ate} if ate is not None else {}), **k)
I = lambda t, p, **k: dict(t=t, u=p[0], v=p[1], **k)
CC, CL = '#a59f94', '#b7b0a4'
c = lambda nome, fio, tr=None, **k: dict({'nome': nome, 'fio': fio, 'trechos': tr or [T('cimento_velho', cor=CC, mato=.3)]}, **k)
# ---- as beiras ----
LO = liso('-190,240 -194,200 -198,160 -200,130 -200,110 -198.6,85 -193,60 -186.6,40 -181.4,20 -176,0 -170.6,-20 -163,-40 -156.4,-60 -149.6,-80 -143.4,-100 -137.2,-120 -130.6,-140 -124.4,-160 -117.6,-180 -112,-196')
LL = liso('-172,240 -177,200 -181.6,160 -183.4,130 -183.4,110 -182.6,85 -179.6,62 -175,52')
LL2 = liso('-170,41 -168,28 -164,14 -159.6,0 -155.4,-20 -148.6,-36 -145.6,-46 -143.4,-60 -140.6,-68')
LL3 = liso('-134.4,-84 -131,-94 -126,-112 -121.6,-130 -117.6,-146 -112,-164 -105.4,-182 -99,-197 -94,-206')
CS = liso('-60,206 -30,186 0,166 20,151 40,136 60,121.6 80,107.4 100,92.6 130,69.4 160,46.6 180,31 200,11.4 220,-10.6 240,-32 256,-48 290,-76')
CN = liso('-40,222 -10,200 20,176 40,159 60,142 80,128.6 100,116 120,101.4 140,88.4 160,75 175,63 190,50 204,36 216,22 230,3 243,-14 256,-28 290,-56')
fora = [c('Ladeira da Fonte das Pedras, embaixo do metrô e as casas', LO, [T('cimento_velho', [-163, -40], cor=CC, mato=.6), T('cimento', [-137.2, -120], cor=CC, mato=.15), T('portuguesa', cor='#9d958a', mato=.15)], larg=2.6),
 c('Costa e Silva, do lado do canteiro do Dique', CN, larg=1.6, fundo=9, piso_fundo='grama', cor_fundo='#5f7f45'), c('Rua Anfrísia Santiago, do lado das casas', liso('-85.4,-206 -84,-190 -80,-170 -77,-165.6 -70,-164.6 -20,-165 20,-165.6 26,-168 28,-176 28.6,-205'), larg=2)]
dentro = [c('Ladeira, do edifício-garagem (provisória)', LL, larg=2.4, fundo=0), c('Ladeira, entre as duas entradas (provisória)', LL2, [T('cimento', cor=CL, mato=.1)], larg=3, fundo=0), c('Ladeira, abaixo da entrada da casa (provisória)', LL3, [T('cimento', cor=CL, mato=.2)], larg=2.6, fundo=0),
 c('Costa e Silva, do lado do estádio (provisória)', CS, [T('cimento', cor=CL, mato=.1)], larg=2.6, fundo=0), c('Rua Anfrísia Santiago, do lado do estádio (provisória)', liso('-91,-203 -90.6,-188 -87,-162 -82,-157.4 -70,-156.4 -20,-157 24,-157.6 33,-160 36.4,-170 37,-205'), larg=1.8, fundo=0)]
# ---- as pistas ----
R = lambda e, w, **k: dict({'eixo': e, 'larg': w}, **k)
lad = liso('-181,240 -185.6,200 -190,160 -191.8,130 -191.8,110 -190.6,85 -186.4,60 -178.6,40 -174,20 -168,0 -163,-20 -155.6,-38 -149.8,-60 -142.6,-80 -137,-100 -131.4,-120 -125,-140 -118.6,-160 -111.8,-180 -105.4,-198 -98,-214')
cos_ = liso('-50,214 -20,193 10,171.6 40,147.6 60,131.8 80,118 100,104.4 130,82 160,60.8 180,45 200,25.6 218,5 235,-14.6 256,-38 290,-66')
ruas = {'Ladeira da Fonte das Pedras': [R(lad, 14.2), R(liso('-172,47 -164,50 -156,56'), 8), R(liso('-142,-76 -132,-76 -120,-81 -100,-92'), 9)], 'Avenida Presidente Costa e Silva': [R(cos_, 19)],
 'Rua Anfrisia Santiago': [R(liso('-87.6,-214 -87.4,-190 -83.6,-164 -78,-160.8 -20,-161 24,-161.6 31,-165 32.6,-175 33,-234 44,-277'), 7.4)]}
# ---- a tinta ----
tr = lambda pts, cor=None: dict({'t': 'tracejada_branca', 'pts': pts, 'w': .13, 'traco': 3, 'vao': 5}, **({'cor': cor} if cor else {}))
ln = lambda pts, w=.13, cor=None: dict({'t': 'branca', 'pts': pts, 'w': w}, **({'cor': cor} if cor else {}))
def fx(a, b, n, larg):
    p, q = P(a)[0], P(b)[0]; d = math.dist(p, q); return {'t': 'faixa_pedestre', 'de': p, 'ate': q, 'n': n, 'larg': larg, 'w': .42, 'barra': [round((q[1] - p[1]) / d, 3), round(-(q[0] - p[0]) / d, 3)]}
pintura = [tr(desl(lad, k)) for k in (-2.3, 2.3)] + [tr(desl(cos_, k)) for k in (-5.4, -1.8, 1.8, 5.4)] + [ln(desl(cos_, 9)), ln(desl(cos_, -9)), fx('-150.4,-74', '-138.6,-70', 12, 3.6), fx('229,-22', '243.6,-12', 16, 5), ln(P('225,-17.6 240,-6.6'), .45),
 {'t': 'zebrado', 'pol': P('76,121 82,119.4 99,106.6 98,105.6'), 'giro': 80, 'passo': 1.8, 'w': .35}, {'t': 'zebrado', 'pol': P('152,73.6 154,74.4 165,66.6 164,65.8'), 'giro': 80, 'passo': 1.6, 'w': .35}]
# ---- as árvores e os postes ----
itens = []
def arv(t, de='oiti', h=8, w=8):
    for i, p in enumerate(P(t) if isinstance(t, str) else t): itens.append(I('planta', p, de=de, h=round(h * (.84 + .08 * ((i * 7) % 5)), 1), w=round(w * (.84 + .08 * ((i * 3) % 5)), 1), na_rua=True))
arv('-196,48 -192,34 -190,22 -182,-6 -168,-36 -166,-48 -164,-57 -186,-32 -178,-34', h=6, w=6.6); arv('-137,-67 -131,-82 -124,-86 -119,-89 -121,-126 -116,-133 -112,-141 -109,-147 -105,-160', h=8, w=8.6); arv('-116,-201 -120,-198', h=8, w=9)
arv(desl(CN, 5)[4:-4:2], h=6, w=6.4); arv('118,58 128,50 138,46 150,40 160,34 48,120 62,111 76,101 90,92', h=6, w=7); arv('-40,-161.6 -30,-167', h=6, w=7)
for i, p in enumerate(desl(LO, 0.9)):
    if i % 3 == 1 and p[1] < 120: itens.append(I('poste_luz', p, h=9))
for i, p in enumerate(desl(CS, -1)):
    if i % 3 == 1 and 0 < p[0] < 250: itens.append(I('poste_metal', p, h=12, na_rua=True))
S = {'sobre': 'O chão das ruas da Fonte Nova, lido no satélite de perto (28/12/2026); no quadro da ficha.', 'cor_quintal': '#8f897c', 'so_medidas': True, 'ruas': ruas, 'calcadas': fora + dentro, 'canteiros': [], 'pintura': pintura, 'itens': itens, 'fios': []}
json.dump(S, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print(len(S['calcadas']), 'calçadas,', len(pintura), 'pinturas,', len(itens), 'itens')

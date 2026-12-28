"""O chão do Beira-Rio pelo satélite de 7 cm: a Avenida Padre Cacique com o corredor de ônibus no meio e a Rua Nestor Ludwig. Cada rua foi lida numa faixa
desenrolada: `s` metros ao longo do eixo e `y` metros pro lado (à esquerda de quem anda no sentido da lista). O quarteirão do estádio é da sessão dos estádios: a calçada
de dentro só fecha a rua."""
import json, math, sys
P = lambda t: [[float(x) for x in p.split(',')] for p in t.split()]
EIXO = dict(pc=P('-330,-100 -200,-103 -100,-106 0,-122 100,-142 200,-162 300,-178 400,-184 520,-190'), nl=P('172,300 172,250 163,200 160,150 172,110 200,72 250,8 300,-55 345,-115 372,-150 390,-172'))
def f(l, t):
    """os pontos `s,y` da faixa da rua `l`"""
    e = EIXO[l]; L = [0.0]
    for p, q in zip(e, e[1:]): L.append(L[-1] + math.dist(p, q))
    out = []
    for s, y in (P(t) if isinstance(t, str) else t):
        i = max(0, min(len(e) - 2, next((k for k in range(len(e) - 1) if s <= L[k + 1]), len(e) - 2))); T = [(e[i + 1][k] - e[i][k]) / (L[i + 1] - L[i]) for k in (0, 1)]; r = s - L[i]
        out.append([round(e[i][0] + T[0] * r - T[1] * y, 1), round(e[i][1] + T[1] * r + T[0] * y, 1)])
    return out
def liso(pts, k=2):
    for _ in range(k):
        n = [pts[0]]
        for a, b in zip(pts, pts[1:]): n += [[a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]]
        pts = n + [pts[-1]]
    return [[round(x, 1), round(y, 1)] for x, y in pts]
T = lambda piso, ate=None, **k: dict({'piso': piso}, **({'ate': ate} if ate is not None else {}), **k)
I = lambda t, p, **k: dict(t=t, u=p[0], v=p[1], **k)
CC, BL = '#a8a298', '#9d968c'
c = lambda nome, fio, tr=None, **k: dict({'nome': nome, 'fio': fio, 'trechos': tr or [T('cimento_velho', cor=CC, mato=.2)]}, **k)
# ---- as beiras das pistas da Padre Cacique, da ponta de cima pra de baixo (s, y) ----
A = '-40,15 0,15 35,13.8 75,13 130,12 160,10 200,8 240,5.4 280,4 310,4.4 340,6 365,7.8 400,8.6 450,8.6 510,8.4 550,7.2 600,5.8 640,5.4 700,5.4'
B = '-40,3.8 0,3.8 35,4 75,3.8 130,2.8 160,.8 200,-1.2 240,-4 280,-5.4 310,-5 340,-3.2 365,-1.2 400,-.6 450,-.6 510,-1 550,-1.8 600,-3.2 640,-3.8 700,-3.8'
C = '-40,-7.6 0,-7.6 35,-8 75,-8.6 100,-9 160,-11 200,-12.4 240,-14.6 280,-14.8 310,-14 340,-12.6 365,-11.6 400,-11 450,-10.6 510,-10.6 550,-10.8 600,-11.6 640,-12.2 700,-12.2'
E_ = '-40,-17.6 0,-17.6 35,-18.2 75,-19 100,-19.6 160,-20.8 200,-22 240,-24.4 280,-24.6 310,-24 340,-22.6 365,-21.6 400,-21 450,-20.6 510,-20.6 550,-20.8 600,-21.4 640,-22 700,-22'
def y(l, s):
    q = P(l)
    for a, b in zip(q, q[1:]):
        if a[0] <= s <= b[0]: return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0])
def meio(a, b, k=.5, lo=-40, hi=700, passo=20): return [[s, y(a, s) + (y(b, s) - y(a, s)) * k] for s in range(lo, hi + 1, passo)]
faixa = lambda a, b, lo, hi, passo=15: (lambda S: f('pc', [[s, a(s)] for s in S]) + f('pc', [[s, b(s)] for s in S])[::-1])(list(range(lo, hi, passo)) + [hi])
sul = c('Padre Cacique, a primeira fileira', liso(f('pc', E_), 1), [T('cimento_velho', f('pc', '215,-22')[0], cor=CC, mato=.3), T('pedra', f('pc', '330,-23')[0], cor=BL, mato=.1), T('cimento_placas', f('pc', '470,-20.6')[0], cor='#aaa59b', mato=.1), T('cimento_velho', cor=CC, mato=.2)], larg=3)
norte = c('Padre Cacique, do lado do estádio (provisória)', liso(f('pc', '-40,15 0,15 35,13.8 75,13 130,12 160,10 200,8 240,5.4 280,4 310,4.4 340,6 365,7.8 400,8.6 450,8.6 510,8.4 550,7.2 600,5.8 640,5.4 676,5.4'), 1), larg=2.4, fundo=0)
nl_o = c('Nestor Ludwig, do lado do estádio (provisória)', liso(f('nl', '240,-20 242,-13 247,-9.4 260,-9 300,-9.2 350,-9.4 424,-9.8'), 1), [T('cimento_velho', cor=CC, mato=.4)], larg=3.4, fundo=0)
nl_m = c('Nestor Ludwig, entre as duas entradas do pátio (provisória)', liso(f('nl', '146,-20 148,-13 151,-10.4 160,-12 178,-12.4 190,-9.8 208,-9.4 215,-12 217,-20'), 1), [T('cimento_velho', cor=CC, mato=.4)], larg=2.4, fundo=0)
nl_n = c('Nestor Ludwig, acima do pátio (provisória)', liso(f('nl', '14,-13 26,-8 35,-7.6 50,-9.4 94,-9.4 102,-11.6 106,-20'), 1), [T('cimento_velho', cor=CC, mato=.4)], larg=3, fundo=0)
parque = c('Nestor Ludwig, a beira do parque', liso(f('nl', '30,16 42,11.4 52,9 70,8.6 96,8.4 118,6 140,2.6 158,.6 175,.6 190,3 210,3.4 245,3.6 300,3.2 350,2.6 424,2.6 440,3.4 456,8 462,18'), 1), [T('terra', cor='#8c8066', mato=.8)], larg=2.6, fundo=3, piso_fundo='grama', cor_fundo='#62804f')
# ---- as pistas ----
R = lambda e, w, **k: dict({'eixo': e, 'larg': w}, **k)
nor_e, sul_e, bus_e = liso(f('pc', meio(A, B)), 1), liso(f('pc', meio(C, E_)), 1), liso(f('pc', meio(B, C)), 1)
nl_e = liso(f('nl', '-10,1 20,.6 45,.4 70,-.4 100,-.6 130,-3 158,-5 178,-5.4 192,-3.2 215,-3 250,-2.8 300,-3 350,-3.4 424,-3.6 452,-4'), 1)
ruas = {'Avenida Padre Cacique': [R(nor_e, 11), R(sul_e, 10.8), R(bus_e, 7.2, cor='#a5a198')], 'Rua Nestor Ludwig': [R(nl_e, 13)]}
CB = '#b9b4a8'
canteiros = [{'pol': faixa(lambda s: y(B, s), lambda s: y(B, s) - 1.5, a, b), 'piso': 'cimento', 'cor': CB, 'cor_fio': 'cimento'} for a, b in ((-40, 33), (40, 166), (172, 240), (247, 626), (634, 700))]
canteiros += [{'pol': faixa(lambda s: y(C, s) + 1.6, lambda s: y(C, s), a, b), 'piso': p, 'cor': k, 'cor_fio': 'cimento'} for a, b, p, k in ((-40, 52, 'cimento', CB), (58, 74, 'cimento', CB), (78, 148, 'grama', '#77805a'), (154, 247, 'cimento', CB), (292, 632, 'cimento', CB), (638, 700, 'cimento', CB))]
# (as plataformas dos pontos do corredor)
canteiros += [{'pol': f('pc', '596,-7 612,-7.4 612,-9.2 596,-8.8'), 'piso': 'cimento_placas', 'cor': '#b1aca1', 'cor_fio': 'branco'}]
# ---- a tinta ----
desl = lambda pts, d: [[round(p[0] - d * (b[1] - a[1]) / (math.dist(a, b) or 1), 2), round(p[1] + d * (b[0] - a[0]) / (math.dist(a, b) or 1), 2)] for i, p in enumerate(pts) for a, b in [(pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)])]]
tr = lambda pts: {'t': 'tracejada_branca', 'pts': pts, 'w': .13, 'traco': 3, 'vao': 5}
ln = lambda pts, w=.13, cor=None: dict({'t': 'branca', 'pts': pts, 'w': w}, **({'cor': cor} if cor else {}))
def fx(l, a, b, n, larg):
    p, q = f(l, a)[0], f(l, b)[0]; d = math.dist(p, q); return {'t': 'faixa_pedestre', 'de': p, 'ate': q, 'n': n, 'larg': larg, 'w': .42, 'barra': [round((q[1] - p[1]) / d, 3), round(-(q[0] - p[0]) / d, 3)]}
pintura = [tr(desl(e, k)) for e in (nor_e, sul_e) for k in (-1.7, 1.7)] + [ln(desl(nor_e, 4.8)), ln(desl(sul_e, -4.8)), ln(desl(bus_e, 0), .12, '#c9a24a'), tr(nl_e[3:-2])]
pintura += [fx('pc', '36.6,13.4', '36.6,4.4', 11, 4), fx('pc', '55,-8.4', '55,-18.2', 11, 4), fx('pc', '169,9', '169,.6', 10, 4), fx('pc', '151,-11.2', '151,-20.4', 11, 4), fx('pc', '243.6,5', '243.6,-4', 10, 4), fx('pc', '250,-15.2', '250,-24', 10, 4), fx('pc', '630,5', '630,-3.4', 10, 4), fx('pc', '635,-12.4', '635,-21.6', 11, 4)]
pintura += [ln(f('pc', p), .4) for p in ('43.4,13.2 43.4,4.4', '50.4,-8.6 50.4,-18', '175.4,8.6 175.4,.4', '144.6,-10.8 144.6,-20', '249.6,4.6 249.6,-4.2', '244.4,-15 244.4,-24', '637,5 637,-3.4', '608,-12 608,-21')]
pintura += [{'t': 'zebrado', 'pol': f('nl', '268,-1.6 274,-.4 300,-2.6 300,-3.2 272,-3.2'), 'giro': 20, 'passo': 1.8, 'w': .3}, {'t': 'zebrado', 'pol': f('pc', '252,-13 288,-13.6 288,-14.6 252,-14.4'), 'giro': 50, 'passo': 1.6, 'w': .3}]
# ---- as árvores e os postes ----
itens = []
def arv(l, t, de='oiti', h=7, w=6.4):
    for i, p in enumerate(f(l, t)): itens.append(I('planta', p, de=de, h=round(h * (.86 + .07 * ((i * 7) % 5)), 1), w=round(w * (.84 + .08 * ((i * 3) % 5)), 1), na_rua=True))
arv('pc', '105,-27 112,-26 119,-28 126,-26', h=11, w=12); arv('pc', '137,-23 146,-23.4 156,-23.6 166,-24 176,-24.4 186,-25', h=5, w=6); arv('pc', '71,16 79,17 87,16 50,18', h=9, w=9)
arv('pc', '437,14 466,14 476,14 499,14 526,14 543,14.6 546,14', h=4.6, w=3.4); arv('pc', '488,-23.4 512,-23 590,-24 602,-24.6 612,-25', h=6, w=5)
arv('nl', '58,-13 64,-13 40,-14 30,-13', h=8, w=8); arv('nl', '78,10 88,11 104,10 112,9 122,8 132,7 142,6.4 150,6 160,5.6 170,6 180,7 190,8 200,8.4 210,9 220,9 230,9 240,9.4 272,9 282,9 292,9.6 302,9 312,9 322,9 332,9 342,9 352,9.4 362,9 372,9.4', h=10, w=11)
arv('nl', '252,-14 262,-14.4 270,-14 277,-14.6 284,-14 298,-14.4 304,-14 312,-14.4 322,-14 340,-14.4 352,-14 362,-14.4 371,-14 381,-14.4 389,-14 394,-14.4', h=5, w=5)
for s in range(20, 660, 38): itens.append(I('poste_metal', f('pc', [[s, y(B, s) - .8]])[0], h=11, na_rua=True))
for s in (56, 88, 256, 286, 316, 346, 376, 406): itens.append(I('poste_metal', f('nl', [[s, 4.4 if s > 200 else 9.2]])[0], h=10, na_rua=True))
for s in range(30, 660, 34): itens.append(I('poste_luz', f('pc', [[s, y(E_, s) - .7]])[0], h=8.6))
S = {'sobre': 'O chão das ruas do Beira-Rio, lido no satélite de perto (28/12/2026); no quadro da ficha (rumo 37,7).', 'cor_quintal': '#9a9384', 'so_medidas': True, 'ruas': ruas, 'calcadas': [sul, norte, nl_o, nl_m, nl_n, parque], 'canteiros': canteiros, 'remendos': [{'pol': f('nl', p), 'piso': 'asfalto', 'cor': '#5f5c58'} for p in ('100,-6 104,-14 106,-24 146,-24 148,-13 152,-8', '213,-8 216,-14 217,-24 240,-24 242,-13 248,-8')], 'pintura': pintura, 'itens': itens, 'fios': []}
json.dump(S, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print(len(S['calcadas']), 'calçadas,', len(pintura), 'pinturas,', len(itens), 'itens')

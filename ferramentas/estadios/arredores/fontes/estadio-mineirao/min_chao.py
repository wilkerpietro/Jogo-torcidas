"""O chão do Mineirão pelo satélite de 7 cm. Cada avenida foi lida numa faixa desenrolada: `s` metros ao longo do eixo dela e `y` metros pro lado (à esquerda de quem anda
no sentido da lista). A esplanada encolhida (dono, 24/12/2026) entra pelos `d` de estadio-mineirao.perto.mjs: cada avenida anda inteira com o lado dela, e cada
esquina com o canto dela. O quarteirão do estádio é da sessão dos estádios: a calçada de dentro só fecha a rua."""
import json, math, sys
P = lambda t: [[float(x) for x in p.split(',')] for p in t.split()]
D = dict(sul=(-10.33, 19.44), norte=(11.81, -22.21), leste=(-81.48, -43.32), oeste=(135.53, 97.0), cn=(-69.67, -65.53), cl=(-91.81, -23.89), co=(152.06, 52.36), nada=(0, 0))
EIXO = dict(op=P('-396,8 -383,15 12,224 157,302 290,372'), ac=P('166,297 244,145 334,-35 380,-125 450,-262'), rp=P('330,-40 216,-94 117,-145 20,-200 -65,-244'), cl=P('-65,-244 -95,-256 -156,-260 -230,-231 -308,-180 -345,-115 -385,-35 -400,8'))
def f(l, d, t):
    """os pontos `s,y` da faixa da avenida `l`, andados com o pedaço `d`"""
    e = EIXO[l]; L = [0.0]
    for p, q in zip(e, e[1:]): L.append(L[-1] + math.dist(p, q))
    out = []
    for s, y in (P(t) if isinstance(t, str) else t):
        i = max(0, min(len(e) - 2, next((k for k in range(len(e) - 1) if s <= L[k + 1]), len(e) - 2))); T = [(e[i + 1][k] - e[i][k]) / (L[i + 1] - L[i]) for k in (0, 1)]; r = s - L[i]
        out.append([round(e[i][0] + T[0] * r - T[1] * y + D[d][0], 1), round(e[i][1] + T[1] * r + T[0] * y + D[d][1], 1)])
    return out
def liso(pts, k=2):
    """arredonda os cantos da linha (Chaikin), sem mexer nas pontas"""
    for _ in range(k):
        n = [pts[0]]
        for a, b in zip(pts, pts[1:]): n += [[a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]]
        pts = n + [pts[-1]]
    return [[round(x, 1), round(y, 1)] for x, y in pts]
T = lambda piso, ate=None, **k: dict({'piso': piso}, **({'ate': ate} if ate is not None else {}), **k)
I = lambda t, p, **k: dict(t=t, u=p[0], v=p[1], **k)
CC, CL, PE = '#b0a99b', '#bcb4a5', '#a89c8b'
c = lambda nome, fio, tr=None, **k: dict({'nome': nome, 'fio': fio, 'trechos': tr or [T('cimento_velho', cor=CC, mato=.25)]}, **k)
# ---- do lado de fora ----
fora = [
 c('Oscar Paschoal, do lado da UFMG', f('op', 'co', '18,40 20,26 24,19 30,16.6') + f('op', 'norte', '200,16.6 300,16.8 400,16.6 500,16.6') + f('op', 'cn', '595,16.8 612,16.2 624,14 660,14 720,14'), larg=3.8, fundo=5, piso_fundo='terra', cor_fundo='#8d7a5c'),
 c('Abrahão Caram, do lado do Mineirinho', f('ac', 'cn', '-70,13 -30,12 0,11 10,10.6') + f('ac', 'leste', '60,10.6 100,10.6 130,11 160,12.4 180,13.4 215,14.6 232,15.4 243,16.4 246,19 247,26 247.6,46'), larg=3, fundo=4, piso_fundo='terra', cor_fundo='#8a7f5c'),
 c('Abrahão Caram, a primeira fileira do São José', f('ac', 'leste', '260,46 260.4,26 261.4,20 265,17.4 290,17.8 312,18.4') + f('ac', 'cl', '334,18.8 350,19 380,18 408,17.2 414,18.6 417,23 420,48'), larg=4.2, fundo=1.5),
 c('Abrahão Caram, abaixo da Rebelo Horta', f('ac', 'cl', '430,48 432,24 435,18.6 440,17.2 470,16.8 520,16.6'), larg=4, fundo=2),
 c('Rei Pelé e Carlos Luz, do lado da mata', f('ac', 'cl', '520,-8 440,-7.4 400,-6.8 384,-6.8') + f('rp', 'cl', '4,6 10,6.4 20,6.9') + f('rp', 'sul', '112,9.6 140,9.8 200,9.8 260,10 285,10.4') + liso(f('cl', 'oeste', '35,13 60,12.5 91,10 110,13.5 130,15 170,12.5 200,15.6 225,18 265,14.6 300,18 330,17 360,13 395,11.6')) + f('cl', 'co', '446,12.6 456,16 462,24 466,44'), [T('cimento_velho', cor=CC, mato=.5)], larg=3, fundo=5, piso_fundo='terra', cor_fundo='#80714f')]
# ---- do lado de dentro (provisórias) ----
dentro = [
 c('Oscar Paschoal, do lado do estádio (provisória)', f('op', 'co', '6,-26 8,-19 13,-15 20,-13.6') + f('op', 'norte', '190,-13.6 300,-13 400,-12.8 500,-13') + f('op', 'cn', '590,-12.8 604,-14 612,-17') + f('ac', 'leste', '30,-14.6 60,-14.4'), [T('cimento', cor=CL, mato=.08)], larg=5.4, fundo=0),
 c('Abrahão Caram, do lado do estádio (provisória)', f('ac', 'leste', '60,-14.4 140,-14 200,-13 225,-12 280,-10.6 312,-8.6') + f('ac', 'cl', '334,-7.2 343,-7.4 349,-9.4 352,-14') + f('rp', 'cl', '14,-18.4'), [T('cimento', cor=CL, mato=.08)], larg=5, fundo=0),
 c('Rei Pelé e Carlos Luz, do lado do estádio (provisória)', f('rp', 'cl', '14,-18.4 24,-17.6') + f('rp', 'sul', '116,-14.6 150,-15.6 200,-16.2 240,-17 285,-17') + liso(f('cl', 'oeste', '35,-16.4 60,-13.6 91,-15.6 110,-12 135,-10.4 170,-11.6 200,-8 230,-7 265,-11.2 300,-7.2 320,-8 340,-10 370,-12 395,-13.6')) + f('cl', 'co', '440,-13.8 452,-14.4 459,-17'), [T('cimento_velho', cor=CC, mato=.2)], larg=3.4, fundo=0)]
# ---- as pistas ----
R = lambda e, w, **k: dict({'eixo': e, 'larg': w}, **k)
op_f = f('op', 'co', '-20,10 18,10') + f('op', 'norte', '200,10.1 400,10.1') + f('op', 'cn', '590,10 640,9.6 720,9')
op_d = f('op', 'co', '-20,-6.6 18,-6.6') + f('op', 'norte', '200,-6.7 400,-6.4') + f('op', 'cn', '590,-6.4 640,-6')
ac_f = f('ac', 'cn', '-80,6 -10,6 10,6.4') + f('ac', 'leste', '60,6.6 130,6.8 170,7.4 215,9.4 250,11.4 300,12') + f('ac', 'cl', '340,12.6 380,12 430,11 520,10.6')
ac_d = f('ac', 'cn', '-10,-8 10,-8') + f('ac', 'leste', '60,-8.2 140,-7.8 200,-6 240,-4 290,-3.6') + f('ac', 'cl', '340,-2.4 380,-1.4 430,-1 520,-1')
rp_f = f('rp', 'cl', '-26,-1.4 4,-.8 20,.6') + f('rp', 'sul', '112,3.2 200,3.2 285,3.4') + liso(f('cl', 'oeste', '35,6.4 60,6.2 91,4 110,7 130,9.6 170,7.4 200,10.8 225,13 265,9 300,13.2 330,10 360,5.4 395,5')) + f('cl', 'co', '440,4.8 475,4.6 520,4')
rp_d = f('rp', 'cl', '-26,-13.4 4,-13.6 20,-13') + f('rp', 'sul', '112,-10 200,-10.8 285,-11') + liso(f('cl', 'oeste', '35,-10.4 60,-7.6 91,-9.8 110,-6.4 135,-4.6 170,-6 200,-2.8 230,-1 265,-5.4 300,-1.2 330,-3.6 360,-7.6 395,-9')) + f('cl', 'co', '440,-9.2 475,-9.4 520,-9.6')
ruas = {'Avenida Coronel Oscar Paschoal': [R(op_f, 13), R(op_d, 13)], 'Avenida Antônio Abrahão Caram': [R(ac_f, 9.6), R(ac_d, 12), R(f('ac', 'cl', '340,13.6 380,13 430,12'), 11)], 'Avenida Rei Pelé': [R(rp_f, 12.6), R(rp_d, 11.6)], 'Avenida Presidente Carlos Luz': [R(f('cl', 'co', '470,4.4 500,4 620,2'), 13), R(f('cl', 'co', '470,-9.4 500,-9.8 620,-11'), 12)],
 'Avenida das Palmeiras': [R(f('ac', 'leste', '253.6,14 253.8,40 262,120'), 11)], 'Rua Rebelo Horta': [R(f('ac', 'cl', '424.6,14 424.8,60 424,160'), 8.4)]}
# ---- os canteiros do meio ----
def med(l, d, cima, baixo, piso='cimento_velho', cor='#b2a893'): return {'pol': f(l, d, cima) + f(l, d, baixo)[::-1], 'piso': piso, 'cor': cor, 'cor_fio': 'cimento'}
def curva(l, d, cima, baixo, piso='terra', cor='#8f7c58'): return {'pol': liso(f(l, d, cima)) + liso(f(l, d, baixo))[::-1], 'piso': piso, 'cor': cor, 'cor_fio': 'cimento'}
canteiros = [med('op', 'norte', '188,3.6 239,3.6', '184,0 238,0'), med('op', 'norte', '262,3.6 371,3.6', '262,0 371,0'), med('op', 'norte', '378,3.6 440,3.6 462,3.4 480,3.6 512,3.6', '378,0 512,0'), med('op', 'cn', '592,3.4 608,3.2', '592,0 608,0'), med('op', 'co', '22,3.6 51,3.6', '22,-4 51,-4'),
 med('ac', 'leste', '48,2.6 138,2.2', '48,-1.4 138,-1.4', 'grama', '#7d7a50'), med('ac', 'leste', '143,1.4 178,1.8', '143,-1.6 178,-1.4'), med('ac', 'leste', '190,3.4 215,4.4 240,5.6 296,6', '190,1 215,1.2 240,2 290,2.2'), med('ac', 'cl', '330,6.8 350,6.8 352,4.6', '330,3.2 350,3.2 352,4.4'), med('ac', 'cl', '362,7.4 396,7.6', '362,4 396,4.6'),
 med('rp', 'cl', '4,-7.6 20,-6.4', '4,-9.8 20,-9'), med('rp', 'sul', '118,-3.4 160,-3.2 228,-3.2', '118,-4.9 160,-4.8 228,-5'), med('rp', 'sul', '254,-1.6 285,-3', '254,-5 285,-5'),
 curva('cl', 'oeste', '35,0 60,0 91,-2.4 110,1.6 130,5 170,2.6 200,6 225,8.2 265,3.8 300,8.4 330,4 344,1', '35,-4.4 60,-1.6 91,-3.8 110,-.6 130,1.4 170,-.4 200,2.6 225,5 265,.6 300,5 330,2.4 344,.6'), curva('cl', 'oeste', '350,0 370,-1.6 394,-1.4', '350,-1 370,-5 394,-3.6')]
# ---- a tinta ----
desl = lambda pts, d: [[round(p[0] - d * (b[1] - a[1]) / (math.dist(a, b) or 1), 2), round(p[1] + d * (b[0] - a[0]) / (math.dist(a, b) or 1), 2)] for i, p in enumerate(pts) for a, b in [(pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)])]]
tr = lambda pts: {'t': 'tracejada_branca', 'pts': pts, 'w': .13, 'traco': 3.2, 'vao': 5.6}
ln = lambda pts, w=.13: {'t': 'branca', 'pts': pts, 'w': w}
fx = lambda l, d, a, b, n, larg: {'t': 'faixa_pedestre', 'de': f(l, d, a)[0], 'ate': f(l, d, b)[0], 'n': n, 'larg': larg, 'w': .45, 'barra': [round(x, 3) for x in (lambda p, q: ((q[0] - p[0]) / math.dist(p, q), (q[1] - p[1]) / math.dist(p, q)))(*f(l, d, '100,0 110,0'))]}
pintura = [tr(desl(e, k)) for e, ks in ((op_f[1:4], (-3, 3)), (op_d[1:4], (-3, 3)), (ac_f[2:8], (0,)), (ac_d[1:7], (-3, 1)), (rp_f[2:-1], (-2.2, 2.2)), (rp_d[2:-1], (-2, 2))) for k in ks]
pintura += [ln(f('op', 'norte', '190,13.4 500,13.4'), .16), fx('op', 'co', '40,4', '40,16', 14, 14), fx('op', 'co', '40,-4', '40,-13', 11, 14), ln(f('op', 'co', '49.4,4 49.4,16'), .45), ln(f('op', 'co', '49.4,-4 49.4,-13'), .45),
 fx('op', 'norte', '374.6,3.8', '374.6,16', 14, 5), fx('op', 'norte', '374.6,-.4', '374.6,-12.6', 14, 5), ln(f('op', 'norte', '379,4 379,16'), .45), ln(f('op', 'norte', '369.4,-.4 369.4,-12.6'), .45), fx('ac', 'cn', '16,-13.6', '16,-3', 12, 6), fx('ac', 'cn', '16,1', '16,10', 10, 6),
 fx('ac', 'cl', '331.6,-6', '331.6,2.6', 11, 7), fx('ac', 'cl', '331.6,7', '331.6,17.6', 13, 7), ln(f('ac', 'cl', '338,7 338,18'), .45), ln(f('ac', 'cl', '325.6,-7 325.6,2.6'), .45), fx('rp', 'cl', '12,-8', '12,6', 16, 8), fx('rp', 'cl', '12,-17.6', '12,-10', 9, 8)]
zb = lambda l, d, pol, g: {'t': 'zebrado', 'pol': f(l, d, pol), 'giro': g, 'passo': 1.7, 'w': .35}
pintura += [zb('op', 'norte', '228,5.4 250,5.8 246,3.8 236,3.6', 70), zb('rp', 'sul', '120,-5 136,-9 118,-9', 10), zb('cl', 'oeste', '350,-1 372,-2 356,-4.6 342,-5', 20)]
# ---- as árvores e os postes ----
itens = []
def arv(l, d, t, de='oiti', h=7, w=6.4):
    for i, p in enumerate(f(l, d, t)): itens.append(I('planta', p, de=de, h=round(h * (.86 + .07 * ((i * 7) % 5)), 1), w=round(w * (.84 + .08 * ((i * 3) % 5)), 1), na_rua=True))
arv('op', 'norte', '213,2 232,1.8 288,1.4 298,2 312,1.8 325,2 335,1.8 350,1.8 366,1.6 392,1.6 401,2 424,1.8 433,2 447,2 465,1.8 478,2 494,2 505,1.8', h=5, w=4.6)
arv('op', 'norte', '195,-16 205,-15.6 226,-16 312,-15.4 320,-15.4 331,-15.4 338,-15.6 351,-15.4 364,-15.2 378,-15.2 390,-15.2 400,-15 410,-15.4 419,-15 430,-15.4 439,-15 446,-15.2 456,-15 466,-15.2 482,-15.4 492,-15.2', h=5.4, w=5)
arv('op', 'norte', '188,22 196,24 206,22 240,22 275,22 299,19 310,20 330,21 341,20 356,22 366,23 395,22 430,23 460,20 476,22 505,21', h=8, w=8)
arv('ac', 'leste', '52,.4 62,.4 106,.4 112,.6 121,.4 130,.2 138,.4', h=8, w=9); arv('ac', 'leste', '56,16 68,17 112,17 122,18 134,17 148,17 160,18 170,20 182,18 196,20 206,20 233,17', h=9, w=10); arv('ac', 'leste', '224,3 230,3 238,3.4 258,4 266,4 282,4', h=4, w=4)
arv('ac', 'leste', '136,-19 144,-18 154,-19 188,-19 204,-20 228,-15 236,-15 244,-15 260,-15 268,-20', h=7, w=7); arv('ac', 'cl', '386,18 392,20 410,14.6 412,5', h=6, w=6)
arv('rp', 'sul', '120,-19 130,-17 138,-19 152,-3.8 162,-3.8 180,-3.8 188,-3.8 196,-3.8 206,-3.8 214,-3.8 224,-3.8 258,-13.6 268,-2.4 272,-19 282,-20', h=6, w=5.6)
arv('rp', 'sul', [[s, 14.4 + 2.6 * ((s // 9) % 3)] for s in range(112, 284, 9)], h=10, w=10)
arv('cl', 'oeste', '30,15.6 44,17 58,18 68,19 80,19 30,-2.6 44,-3 50,-2.4 62,-1.4 96,-1.4 100,.6 121,3.4 128,3.4 192,4 254,3 325,5 340,3 372,-3 105,-15 122,-14.4 152,-13.6 192,-12.4 225,-12 240,-13 285,-12 302,-10 318,-12 330,-14 352,-15 380,-17', h=6, w=6)
arv('cl', 'oeste', '205,22 260,20 310,23 320,24 335,22 350,20 362,17 376,17 390,16', h=8, w=9)
for l, d, t in (('op', 'norte', '200,1.8 235,1.8 270,1.8 305,1.8 340,1.8 385,1.8 420,1.8 455,1.8 490,1.8'), ('ac', 'leste', '70,.6 105,.6 146,0 174,0 208,3 246,4 290,4'), ('rp', 'sul', '125,-4 158,-4 192,-4 226,-4 260,-3.6'), ('cl', 'oeste', '50,-1.2 88,-2.8 124,3.2 160,2 196,3.8 230,6 268,2.6 304,6 340,.8')):
    for p in f(l, d, t): itens.append(I('poste_metal', p, h=12, na_rua=True))
for l, d, t in (('ac', 'leste', '270,19 296,19.4'), ('ac', 'cl', '346,20.4 374,19.6 400,18.8')):
    for p in f(l, d, t): itens.append(I('poste_luz', p, h=8.6))
S = {'sobre': 'O chão das ruas do Mineirão, lido no satélite de perto (28/12/2026); no quadro da ficha, com a esplanada encolhida.', 'cor_quintal': '#a0957f', 'so_medidas': True, 'ruas': ruas, 'calcadas': fora + dentro, 'canteiros': canteiros, 'pintura': pintura, 'itens': itens, 'fios': []}
json.dump(S, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print(len(S['calcadas']), 'calçadas,', len(pintura), 'pinturas,', len(itens), 'itens')

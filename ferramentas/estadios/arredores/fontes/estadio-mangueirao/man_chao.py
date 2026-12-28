"""O chão do Mangueirão pelo satélite de 7 cm, no quadro do levantamento: a rua em anel que dá a volta no estádio, o passeio largo de dentro, o de fora com as aberturas dos
estacionamentos, e as avenidas do norte e do sul. O anel foi desenrolado: o centro dele é (0,8; 3,7), a pista vai de 185,2 a 192,6 m."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from ruas import *
def arco(r, a0, a1, passo=4): n = max(2, round(abs(a1 - a0) / passo) + 1); return [[round(.8 + r * math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))), 1), round(3.7 + r * math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1))), 1)] for i in range(n)]
BG = [T('cimento_placas', cor='#c2b69c', mato=.05)]; ri, re = 185.2, 192.6
dentro = [dict(calcada('O passeio de dentro do anel', arco(ri, a0, a1), BG, fundo=0), muro=arco(170.4, a0, a1)) for a0, a1 in ((5.5, 86.8), (93.2, 173.6), (182.6, 265.4), (274.6, 357.6))]
ab = lambda a0, a1: calcada('O passeio de fora do anel', arco(re, a0, a1), BG, larg=3, fundo=0)
fora = [ab(-49.6, 6.4), ab(9.8, 63.6), ab(75, 95.4), ab(112, 131), ab(141, 161.8), ab(164.6, 205), ab(208, 233.6), ab(236.4, 264.4), ab(274, 306.8),
 calcada('A avenida do norte, a oeste', liso('-59,300 -59,230 -60,212 -66,196'), BG, larg=2.4, fundo=0), calcada('A avenida do norte, a leste', liso('-47,300 -47,226 -45.6,214 -40,204 -30,197.6'), BG, larg=3, fundo=0), calcada('A avenida dupla do norte, a oeste', liso('59.6,300 57.4,216 54,203 46,196'), BG, larg=3, fundo=0), calcada('A avenida dupla do norte, a leste', liso('85.4,300 81.4,206 82,194 86,187'), BG, larg=3, fundo=0),
 calcada('A avenida do sul, a oeste', liso('-20,-290 -16.6,-212 -16.4,-198 -20,-190'), BG, larg=3, fundo=0), calcada('A avenida do sul, o passeio largo do leste', liso('5.4,-290 7.6,-240 8.8,-204 11,-195 16,-189'), BG, larg=10, fundo=0)]
AN = arco((ri + re) / 2, 0, 360, 4)
ruas = {'Via Transmangueirão': [R(AN, 7.6), R(liso('-53,300 -53,226 -54.6,208 -64,192 -78,176'), 11.6), R(liso('-53,226 -50,208 -42,196 -28,190'), 8), R('0,-290 1.4,-240 3,-196 3.6,-186', 9.2), R('-13.4,-290 -10.6,-240 -9,-196 -8.4,-186', 11.4)], 'A avenida dupla do norte': [R('78.8,300 75.2,206 73.6,176', 12.4), R('66.6,300 63.4,206 62,180', 9.8)]}
CT = dict(piso='cimento_placas', cor='#c2b69c', fio='cimento')
canteiros = [canteiro('-6.6,-198 -3.6,-198 -4,-226 -7,-226', k=1, **CT), canteiro('-7.6,-238 -4.6,-238 -5.8,-284 -8.8,-284', k=1, **CT), canteiro('-58,194 -50,197 -44,193 -52,190', k=1, piso='grama', cor='#74814f'), {'pol': fita('72.4,300 69.2,212', .8), 'piso': 'cimento', 'cor': CL, 'cor_fio': 'cimento'}]
def rad(g, n_=7, larg=3.6): return fx(arco(ri + .4, g, g, 1)[:1], arco(re - .4, g, g, 1)[:1], n_, larg)
pintura = [tr(AN), tr('-53,300 -53,226'), tr('75.6,214 78.8,300'), tr('63.6,214 66.6,300'), tr('0,-290 2.6,-204'), tr('-13.4,-290 -9.4,-204'), rad(86.6), rad(262), rad(279), rad(357), fx('-58.6,224', '-47.4,224', 9, 3.6), fx('58,200.6', '81,200.6', 18, 3.4), fx('-16,-201', '8,-201', 19, 3.4)]
itens = []
arvores(itens, '-52,193 -47,195 -68,203 -78,196 -90,186 -84,192', h=7, w=8); arvores(itens, arco(197, 108, 114, 3), h=6, w=7)
for g in range(6, 360, 9): itens.append(I('poste_metal', arco(ri - 1.2, g, g, 1)[0], h=12, na_rua=True))
grava('O chão das ruas do Mangueirão, lido no satélite de perto (28/12/2026); no quadro do levantamento.', ruas, dentro + fora, canteiros, pintura, itens, quintal='#8b8780', tirar=P('117,-148 139,-204 -221.4,439.3 -156.4,206.9 -254.7,123.5 -166,135.3'))

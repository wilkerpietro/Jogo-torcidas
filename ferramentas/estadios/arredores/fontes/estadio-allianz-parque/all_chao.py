"""O chão do Allianz Parque pelo satélite de 7 cm: a Rua Palestra Itália (norte), a Padre Antônio Tomás (sul, com a cauda da visitante) e a Avenida Francisco Matarazzo
(leste). Lidas na faixa desenrolada; metade delas está na sombra dos prédios, e as beiras da Matarazzo ali são estimadas. O quarteirão é da sessão dos estádios."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from ruas import *
p = faixa('-227,17 -210,32 -138,88 -46,146 51,197 121,237'); t = faixa('-226,-117 -82,-120 34,-124 100,-126'); m = faixa('61,-240 113,-152 160,-84 205,-10 249,68')
CI = [T('cimento_velho', cor=CC, mato=.12)]; PL = [T('cimento_placas', cor=CL, mato=.05)]; PO = [T('portuguesa', cor='#a0978a', mato=.08)]
c = lambda nome, fio, tr_=CI, **k: calcada(nome, fio, tr_, **dict({'larg': 2.4}, **k))
fora = [c('Palestra Itália, as casas do norte, a oeste', p('30,7.2 60,6.6 90,5.8 106,5.8 110,7 112,16'), PO), c('Palestra Itália, da Diana à Caraíbas', p('122,18 123,8 127,6 160,5.8 200,5.8 208,7 211,18'), PO), c('Palestra Itália, da Caraíbas pro leste', p('221,20 222,8 226,6.2 250,6.4 280,6.2 330,6.4 412,6.4'), PO),
 c('Padre Antônio Tomás, as casas do sul, a oeste', t('0,-5.2 40,-5.2 62,-5.2 65,-6.6 66,-18')), c('Padre Antônio Tomás, da Leão Veloso à Teixeira e Souza', t('75,-18 76,-6.6 79,-5.2 110,-5.2 135,-5.2 138,-6.6 139,-18')), c('Padre Antônio Tomás, da Teixeira e Souza à Higino Pellegrini', t('148,-18 149,-6.6 152,-5.2 185,-5.2 211,-5.2 214,-6.6 214,-18') + P('-14,-160 -8,-206')), c('Padre Antônio Tomás, a praça das árvores', P('2,-206 -5,-160') + t('225,-18 226,-6.6 229,-5 270,-5 316,-5 324,-7') + m('97,7.6 60,7.2 20,8')),
 c('Matarazzo, o lado do parque', m('0,-15 60,-16 95,-17 150,-17.2 200,-16.6 280,-16.4 361,-16.4'), larg=2.8)]
dentro = [c('Palestra Itália, do lado do estádio (provisória)', p('30,-5.8 80,-6 120,-6 200,-6 270,-6.2 310,-8.4 412,-8.6'), PL, fundo=0), c('Padre Antônio Tomás, as casas do quarteirão (provisória)', t('0,5.4 60,5.2 150,5.4 250,5.6 300,5.4 322,7') + m('132,12 140,9 160,8.4'), PO, fundo=0), c('Matarazzo, do lado do estádio (provisória)', m('160,8.4 200,8.2 300,8.4 361,8.4'), PL, larg=2.8, fundo=0)]
EP, ET = liso(p('0,.4 60,.4 120,0 250,0 290,-.6 330,-1 430,-1.1'), 1), t('0,.1 330,.1')
MN, MS = m('0,2 60,1.4 120,1.8 200,1.8 361,1.8'), m('0,-10.6 60,-11.4 120,-12 200,-11.8 361,-11.6')
ruas = {'Rua Palestra Itália': [R(EP[:-4], 12.4), R(EP[-6:], 15)], 'Rua Padre Antônio Tomás': [R(ET, 10.8), R(liso(t('318,.4 326,1') + m('112,6 124,4'), 1), 11)], 'Avenida Francisco Matarazzo': [R(MN, 13), R(MS, 10)], 'Rua Turiassu': []}
med = lambda a, b, k='grama', cor='#74805a': {'pol': m(f'{a},-5.2 {b},-5') + m(f'{b},-6.7 {a},-6.6'), 'piso': k, 'cor': cor, 'cor_fio': 'cimento'}
canteiros = [med(0, 70), med(84, 250), med(262, 361)]
def tv(f, s, a, b, n_, larg=3.8): return fx(f(f'{s},{a}'), f(f'{s},{b}'), n_, larg)
ciclo = lambda a, b: {'t': 'ciclofaixa', 'pts': p(f'{a},4.6 {(a + b) / 2},4.6 {b},4.6'), 'larg': 1.7}
pintura = [ciclo(30, 108), ciclo(124, 206), ciclo(224, 330)] + [tr(EP), tr(ET)] + [tr(desl(MN, k)) for k in (-2, 2)] + [tr(MS), tv(p, 114.5, -5.6, 5.4, 11), tv(p, 204, -5.8, 5.4, 11), tv(p, 220, -5.8, 5.4, 11), tv(t, 156, -5, 5.2, 10), tv(t, 232, -5, 5.4, 10), tv(m, 77, -4.8, 7, 12, 4), tv(m, 77, -16, -6.8, 9, 4), tv(m, 256, -4.8, 8, 12, 4), tv(m, 256, -16, -6.8, 9, 4), ln(m('83,-4.6 83,7'), .4),
 zebra(m('106,8 128,7.6 126,15 116,16'), 40), fx(t('66.6,-9'), t('74.6,-9'), 7, 3.4), fx(t('139.6,-9'), t('147.6,-9'), 7, 3.4), fx(t('214.6,-9'), t('225,-9'), 8, 3.4)]
itens = []
arvores(itens, p('8,-8 20,-9 32,-8 44,-9 56,-8 68,-9 80,-8 92,-9 104,-8 116,-9 262,-8 274,-9 286,-9 350,8 358,9'), h=9, w=10); arvores(itens, t('40,-7.6 50,-7.6 92,-7.4 100,-7.4 158,-7.4 166,-7.4 174,-7.4 236,-8 248,-9 260,-8 272,-9 284,-8 296,-9 306,-8'), h=9, w=10)
arvores(itens, m('32,10 44,11 56,10 68,11 80,10 92,9 100,2 270,11 282,11 292,10 152,-6 170,-6 196,-6 220,-6 240,-6 280,-6 300,-6 320,-6'), h=8, w=9); arvores(itens, '8,-138 24,-138 40,-139 58,-138 74,-139 88,-140 0,-150 2,-166 -1,-182', h=11, w=12)
postes(itens, desl(EP, 7.2), 32); postes(itens, desl(ET, -6), 32); postes(itens, m('10,-5.9 200,-5.9 350,-5.9'), 34, 'poste_metal', 12)
grava('O chão das ruas do Allianz Parque, lido no satélite de perto (28/12/2026); no quadro da ficha.', ruas, fora + dentro, canteiros, pintura, itens)

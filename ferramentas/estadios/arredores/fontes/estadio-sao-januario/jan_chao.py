"""O chão de São Januário pelo satélite de 7 cm, no quadro do levantamento: a Avenida Roberto Dinamite com o pátio de carros no meio (sul), a Rua Ricardo Machado
(oeste), a Francisco Palheta (norte) e a boca da São Januário (nordeste). Lidas na faixa desenrolada. O quarteirão, com o campo e as piscinas, é da sessão dos estádios."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from ruas import *
n = faixa('-168,72 -150,84 -90,96 -12,113 16,130 36,165 50,220'); g = faixa('-140,-86 50,-86 100,-85 140,-87 200,-92 300,-104'); w = faixa('-169,60 -169,42 -157,-16 -135,-94 -125,-169 -128,-214'); z = faixa('36,165 60,150 133,98 189,56'); x = faixa('50,-88 39,-138 17,-197 -10,-290')
CI = [T('cimento_velho', cor=CC, mato=.25)]; PO = [T('portuguesa', cor='#a0978a', mato=.15)]
c = lambda nome, fio, t=CI, **k: calcada(nome, fio, t, **dict({'larg': 2.2}, **k))
fora = [c('Francisco Palheta, os galpões do norte', n('14,5.6 30,5.8 80,5.8 130,6 170,6.2 190,6 235,5.8 246,5.8 285,5.8')), c('Rua do Bonfim, do leste', n('284,-4.4 256,-4.4') + z('12,4.6 24,4.6 60,4.8 100,5 190,5')), c('Ricardo Machado, as casas do oeste', w('-16,-4.8 10,-4.2 60,-3.8 120,-3.8 135,-5 150,-8 160,-14')),
 c('Avenida Roberto Dinamite, as árvores e o campinho', g('17,-34 18,-22 22,-19 36,-18.6 90,-18.6 130,-18.6 170,-18.4 178,-20 182,-26') + x('40,-4 60,-3.8 100,-3.8'), PO, larg=2.6), c('Avenida Roberto Dinamite, do leste', x('100,5 60,5 40,5 26,5.4') + g('192,-12 196,-7 202,-5.4 250,-5.4 290,-5.4 294,-7 296,-20')), c('Avenida Roberto Dinamite, depois da Rua Amazonas', g('307,-20 308,-7 312,-5.4 360,-5.4 420,-5.4'))]
dentro = [c('Francisco Palheta, do lado do estádio (provisória)', n('8,-4 20,-5.2 80,-5.4 130,-5.2 165,-5 180,-4.4 192,-3 210,-2.8 236,-3'), fundo=0, larg=2), c('São Januário, o muro do campo (provisória)', z('4,-2 30,-3 80,-5 120,-5.4 190,-5.4'), fundo=0, larg=2),
 c('Ricardo Machado, o lado do estádio (provisória)', w('6,6 20,5.6 60,5.4 115,5.4 122,7 130,10') + g('22,8.6 26,6.6'), fundo=0, larg=2), c('Avenida Roberto Dinamite, a fachada (provisória)', g('26,6.6 60,6.6 180,6.6 240,6.4 300,6.2 420,6.2'), [T('portuguesa_branca', cor='#b5ada0', mato=.05)], larg=2.8, fundo=0)]
EN, EG, EW = liso(n('-12,.6 20,.4 130,.4 170,.6 195,1.4 240,1.2 300,.8'), 1), g('4,1.2 60,1.2 180,1.2 240,.5 340,.4 440,.4'), liso(w('-20,.6 60,.8 120,.9 150,1 175,2 240,2 300,2'), 1)
ruas = {'Rua Francisco Palheta': [R(EN, 10.4)], 'Rua do Bonfim': [R('44,205 51,224 59,254 83,346', 10)], 'Avenida Roberto Dinamite': [R(EG, 11.6), R(g('10,-15.4 60,-15.2 130,-15.2 186,-15'), 7.6)], 'Rua Ricardo Machado': [R(EW, 9.6)], 'Rua São Januário': [R(liso(z('0,1.4 30,.8 80,0 130,-.2 192,-.2'), 1), 9.8)],
 'Rua Ferreira de Araújo': [R(liso(x('0,1 30,.8 60,.6 114,.6 200,.6'), 1), 9.4)], 'Rua Henrique Chaves': [], 'Rua Amazonas': [R('158,-88 152,-108 148,-140 142,-167 119,-278', 8)], 'Praça Carmela Dutra': [R('-137,-72 -150,-72 -169,-70', 6), R('-133,-104 -146,-108 -157,-106 -167,-99', 6)]}
def tv(f, s, a, b, n_, larg=3.6): return fx(f(f'{s},{a}'), f(f'{s},{b}'), n_, larg)
pintura = [tr(EN), tr(EG), tr(EW), tv(n, 94, -4.6, 5.4, 10, 12), tv(n, 262, -4, 5.6, 9, 4), zebra(n('238,-2 246,2 244,-4'), 30), tv(g, 190, -4.6, 6, 10, 4)]
# o pátio de carros no meio da avenida
patio = dict(pol=g('14,-4.6 184,-4.6 180,-11.4 14,-11.4'), piso='asfalto', cor='#6a6762')
for s in range(20, 176, 3): pintura.append(ln(g(f'{s},-5.6 {s},-10.6'), .1))
itens = []
arvores(itens, g('112,5.6 150,4.6 156,3 162,4 171,-8 176,-9 178,-6 96,-21.6 104,-22 114,-22 124,-21.6 134,-22 144,-22 154,-21.6 166,-22 176,-23 56,-21 204,-10 214,-10 208,-16 262,-7.6 274,-8 284,-8.6 258,5.4 274,5.4 306,5 324,5'), h=9, w=10)
arvores(itens, n('42,4.6 49,4.4 12,5 60,-5 75,-5.6 98,-5.4 130,-5.6 144,-5.6 134,4.4 186,-6'), h=8, w=8); arvores(itens, w('104,4 112,3 120,3.4 126,8 132,9 134,-6 142,-5 172,-5 190,-6 200,6 214,6 226,-5 236,5'), h=9, w=10); arvores(itens, z('4,7 14,6 22,6 32,6 42,5.6 62,5 92,4.6 114,2 126,6 24,.4 82,-6'), h=9, w=10); arvores(itens, x('24,-4.6 28,8 36,7'), h=8, w=9)
postes(itens, n('16,6.6 130,7 240,6.8'), 30); postes(itens, g('30,7.6 180,7.6 330,7.2'), 32); postes(itens, w('4,-5 60,-4.6 118,-4.6'), 30); postes(itens, x('30,5.8 100,5.8'), 30)
grava('O chão das ruas de São Januário, lido no satélite de perto (28/12/2026); no quadro do levantamento.', ruas, fora + dentro, pintura=pintura, itens=itens, remendos=[patio, dict(pol=P('-99,-112.4 -27,-113 -30,-122 -45,-158 -100,-157'), piso='grama', cor='#7d8a50', alto=True)])

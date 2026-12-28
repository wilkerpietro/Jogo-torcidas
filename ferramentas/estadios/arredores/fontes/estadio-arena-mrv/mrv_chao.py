"""O chão da Arena MRV pelo satélite de 7 cm: a Rua Evangelina Prates (sul), a Margarida Assis Fonseca (leste), a via marginal (oeste) e a Walfrido Mendes, que é a
cauda da visitante. Lidas na faixa desenrolada. O quarteirão, com o deque e a esplanada, é da sessão dos estádios."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from ruas import *
e = faixa('-158,-128 -54,-128 -12,-130 52,-131 144,-125 205,-136 300,-184'); m = faixa('182,-205 160,-164 152,-125 144,-34 185,159 203,224'); w = faixa('-94,-245 -54,-128'); v = faixa('-160,-165 -158,-148 -162,26 -147,79 -170,130')
CI = [T('cimento_velho', cor=CC, mato=.2)]; PL = [T('cimento_placas', cor='#b9b2a5', mato=.05)]
c = lambda nome, fio, t=CI, **k: calcada(nome, fio, t, **dict({'larg': 2}, **k))
fora = [c('Evangelina Prates, o terreno do sul', e('6,-16 7,-8 11,-5 40,-4.6 88,-4.6 93,-7 95,-14') + w('70,6 40,6 0,6'), PL, larg=2.4), c('Evangelina Prates, o comércio do sul', w('0,-3.6 60,-3.6 105,-3.4') + e('106,-12 107,-6.6 110,-5 180,-4.8 250,-4.8 296,-4.4 301,-7 303,-12') + m('62,7 40,7 10,7')),
 c('Margarida, as casas do leste, abaixo da Nevada', m('6,-3.6 40,-3.6 76,-3.8 82,-7') + e('330,-5 350,-5 400,-5'), larg=1.8), c('Margarida, as casas do leste', e('400,5 350,5 326,7') + m('98,-10 101,-6 106,-5 140,-5 175,-4.6 200,-3 235,-1 260,-.6 298,-1.4 302,-4 304,-14')), c('Margarida, acima da Sebastião Brandão', m('316,-14 317,-4 320,-1.6 345,-2.4 372,-3.4 420,-4'))]
dentro = [c('Evangelina Prates, do lado do estádio (provisória)', e('14,12 15,7.4 19,6.2 100,6.2 200,6.4 290,6.6 298,9 300,13'), PL, larg=3.2, fundo=0), c('Margarida, do lado do estádio (provisória)', m('91,14 93,7.6 97,5.4 140,5.2 170,5.4 200,7 235,8.4 270,7.8 320,7.6 372,7.4 420,7'), PL, larg=2.4, fundo=0),
 c('Via marginal, do lado do estádio (provisória)', v('49,-16 46,-11 50,-9.4 80,-9.6 100,-8.4 120,-7.4 150,-7 180,-6.4 200,-5 245,-4'), larg=2.4, fundo=0), c('Via marginal, a mureta da avenida', v('-20,9.6 0,9.4 20,7.6 40,4 60,1.8 90,.8 125,1.2 150,3 175,7 195,8.6 215,7 240,5 300,5'), larg=.9, fundo=0), c('Via marginal, abaixo da Evangelina', v('-20,-3 0,-3.2 14,-4 26,-7.6 30,-12'), fundo=1)]
EE, EM, EW, EV = liso(e('0,1 90,.8 200,.8 296,1 322,0 340,-.2 420,0'), 1), liso(m('-20,2 40,1.8 90,.4 140,0 175,.4 205,2 240,3.8 270,3.6 320,3 372,2 440,1.6'), 1), w('-60,1.2 60,1.2 118,1.2'), liso(v('-60,3 0,3 20,.8 45,-2.6 80,-4.4 120,-3 150,-1.8 180,.4 200,2 245,.6 300,.4'), 1)
ruas = {'Rua Evangelina Prates': [R(EE, 11.4)], 'Rua Margarida Assis Fonseca': [R(EM, 9.8)], 'Rua Walfrido Mendes': [R(EW, 9.6)], 'Via Marginal da Avenida Presidente Juscelino Kubitschek': [R(EV, 10.6)], 'Rua Sebastião Fernandes Brandão': [R(m('310,3 310,-30 312,-70'), 8.6)], 'Rua Nevada': []}
def tv(f, s, a, b, n_, larg=3.4): return fx(f(f'{s},{a}'), f(f'{s},{b}'), n_, larg)
AM = '#c9a24a'
pintura = [tr(EE, AM), tr(EM[4:], AM), tr(EV), tv(e, 11, -4.6, 6, 10), tv(e, 113, -4.8, 6.2, 10, 4), tv(e, 303, -5, 6.4, 10, 4), tv(m, 78, -3.6, 5.6, 9, 4), tv(m, 108, -4.8, 5, 9, 4), tv(m, 307, -1, 7.4, 8, 4), tv(v, 38, -9, 3.6, 11, 4), tv(w, 114, -3.4, 5.6, 9, 3), ln(e('118,-4.6 118,.6'), .4), ln(e('297,.8 297,6.2'), .4)]
itens = []
arvores(itens, [e(f'{s},8')[0] for s in list(range(24, 92, 9)) + list(range(108, 294, 8))], 'coqueiro', 5, 3.4)
arvores(itens, m('110,6.4 140,6.4 152,6.6 188,8 230,9.6 258,9 340,9'), h=5, w=4.6); arvores(itens, e('58,-9 66,-10 72,-8 80,-10 47,-10 260,-9 280,-7 288,-8 296,-8'), h=6, w=7); arvores(itens, w('8,9 24,9.6 40,9 54,9.4 70,9 88,9.4 102,9 10,-7 22,-8'), h=5, w=6)
postes(itens, desl(EE, -6.6), 32); postes(itens, desl(EM, -5.6), 32); postes(itens, desl(EV, -6.4), 34)
grava('O chão das ruas da Arena MRV, lido no satélite de perto (28/12/2026); no quadro da ficha.', ruas, fora + dentro, pintura=pintura, itens=itens)

"""O chão da Ilha do Retiro pelo satélite de 7 cm, no quadro do levantamento (a ficha está girada 180 graus): a Avenida Sport Club do Recife (oeste) com as duas pistas, a
Prefeito Lima Castro (norte e leste) e a José Múcio Monteiro. Lidas na faixa desenrolada. O quarteirão, com o clube e as piscinas, é da sessão dos estádios."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from ruas import *
a = faixa('-249,-90 -181,2 -144,55 -115,100 -75,155 -31,215'); l = faixa('-90,142 -50,140 -27,138 -21,126 77,58 163,-1 242,-50'); j = faixa('-280,90 -181,92 -140,92')
CI = [T('cimento_velho', cor=CC, mato=.25)]; PL = [T('cimento_placas', cor=CL, mato=.1)]
c = lambda nome, fio, t=CI, **k: calcada(nome, fio, t, **dict({'larg': 2.4}, **k))
fora = [c('Avenida Sport, o lado de fora, ao sul', a('-20,27.6 60,27.6 114,27.6 150,27.4 176,27.4 183,30 187,36') + j('60,-5.4 0,-5.4')), c('Avenida Sport, o lado de fora, ao norte', j('0,5.4 60,5.4 110,5.4 118,7') + a('222,27 240,24.4 270,22.6 300,22 375,22')),
 c('Lima Castro, os prédios', liso('-10,141 -14,134 -13.6,128 -10,124.6') + l('90,4.8 130,4.8 195,4.8 250,4.8 300,4.8 393,4.8')), c('Avenida Sport e Lima Castro, a praça das árvores', a('375,4.6 330,4.6 300,4.6 290,3 286,-2') + P('-70,147 -50,146.4 -34,145.4 -26,150 -18,158'), larg=2)]
dentro = [c('Avenida Sport, o lado do clube (provisória)', a('-20,1.6 60,1.8 114,2 180,2 232,2.4 262,3 270,1 276,-5') + P('-84,136 -60,134.6 -40,133.6'), PL, fundo=0), c('Lima Castro, o muro do estádio (provisória)', P('-40,133.6 -34,130 -29,124') + l('84,-7 120,-7 195,-7 250,-7 300,-7.2 393,-7.2'), CI, larg=2, fundo=0)]
A1, A2, LI, MU = liso(a('-40,7.7 60,7.7 180,7.8 240,8.4 300,9 420,9')), liso(a('-40,21.6 60,21.6 180,21.6 240,19.6 300,17.6 420,17.6')), liso(P('-96,141 -60,140.6 -38,139.4 -27,133 -18,121.6') + l('100,-1.1 195,-1.1 300,-1.2 420,-1.2')), j('-60,0 60,0 142,0')
ruas = {'Avenida Sport Club do Recife': [R(A1, 11.8), R(A2, 11.6)], 'Avenida Prefeito Lima Castro': [R(LI, 11.8)], 'Rua José Múcio Monteiro': [R(MU, 10.8)], 'Rua Benfica': [R(liso('-24,134 -16,142 -4,152 12,162 26,169'), 9)]}
def med(s0, s1): return {'pol': a(f'{s0},13.8 {(s0 + s1) / 2},13.8 {s1},13.8') + a(f'{s1},15.6 {(s0 + s1) / 2},15.6 {s0},15.6'), 'piso': 'grama', 'cor': '#7a8154', 'cor_fio': 'cimento'}
canteiros = [med(-20, 70), med(80, 200), med(214, 236)]
def tv(f, s, x, y, n_, larg=3.8): return fx(f(f'{s},{x}'), f(f'{s},{y}'), n_, larg)
pintura = [tr(desl(A1, k)) for k in (-1.9, 1.9)] + [tr(desl(A2, k)) for k in (-1.9, 1.9)] + [tr(LI), tr(MU, '#c9a24a'), tv(a, 75, 2.2, 13.4, 12), tv(a, 75, 16, 27, 12), tv(a, 207, 2.6, 13.4, 12, 4.4), tv(a, 207, 16, 27, 12, 4.4), tv(l, 246, -6.8, 4.6, 12, 4), tv(j, 128, -5.2, 5.2, 11, 4), ln(a('70,2.4 70,13.6'), .4)]
itens = []
arvores(itens, a('24,14.7 48,14.7 58,14.7 86,14.7 96,14.7 104,14.7 118,14.7 128,14.7 138,14.7 162,14.7 198,14.7 50,-2 58,-3 68,-2 76,-2 96,-3 112,-6 120,-7 188,-2 196,-2 206,-2 216,-2 226,-2 236,-2 262,-4 270,-6'), h=9, w=10); arvores(itens, a('306,-4 318,-3 330,-6 340,-5 350,-7') + P('-54,152 -46,158 -38,150 -26,166 -60,170'), h=9, w=11)
arvores(itens, l('62,-9 70,-10 28,8 54,8 226,3.4 236,9 292,6 310,7 356,7 372,5'), h=8, w=9); arvores(itens, j('10,8 18,8 40,-8 50,-8 62,-8 50,6 62,6 80,-7'), h=8, w=9)
postes(itens, desl(A1, 6.9), 34, 'poste_metal', 12); postes(itens, desl(LI, 6.6)[8:], 32); postes(itens, desl(MU, 6), 32)
grava('O chão das ruas da Ilha do Retiro, lido no satélite de perto (28/12/2026); no quadro do levantamento.', ruas, fora + dentro, canteiros, pintura, itens)

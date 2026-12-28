"""O chão dos Aflitos pelo satélite de 7 cm: a Rua da Angustura, a Avenida Conselheiro Rosa e Silva e a Rua Manuel de Carvalho. O quarteirão do estádio é da sessão
dos estádios: a calçada do lado dele só fecha a rua."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from ruas import *
AO = liso('120.6,175 121,135 121.4,110 122,80 123.4,60 123.6,40 124,20 125.6,0 127.6,-10 130,-20 133,-30 138,-41 143,-50 149,-60 153.6,-70 158,-80 163,-90 167,-99.6 168.4,-107 167,-113')
AL = liso('127.6,175 128.6,135 129,110 130,80 130.6,60 131,40 131.6,20 133,0 135,-10 138.4,-20 142,-30 147,-41 152,-50 157.6,-60 162,-70 166.6,-80 171,-90 175.4,-99 179,-106 183,-107.6')
RN = liso('167,-113 164,-116.4 150,-121.6 135,-127.8 120,-134 105,-140.6 90,-148.6 80,-155 70,-161.6 60,-168 50,-174.8 35,-183.4 20,-193 5,-202.4 -10,-211 -30,-221')
RL = liso('183,-107.6 200,-103 225,-97 260,-88')
RS = liso('260,-101 220,-111 200,-116 180,-121.8 165,-127 150,-133.4 135,-140 120,-147.4 100,-157.6 80,-168.4 60,-179.8 40,-191.4 20,-203 0,-214 -25,-228')
MN = liso('-290,119 -230,112.6 -190,108.6 -174,106 -170,109 -168.6,116 -164.6,140')
MN2 = liso('-152,140 -157,120 -159,107 -155,103.4 -140,102 -120,101.2 -100,99.8 -80,98.6 -60,98.4 -40,99.4 -20,102.6 -10,106.8 0,113.4 10,121.6 20,130.4 35,143.6 60,166')
MS = liso('-290,111.6 -230,105.2 -190,101.2 -179,99.4 -176,95 -181,82 -190,62')
MS2 = liso('-180,60 -171.6,80 -166,92 -161,95.6 -140,94.8 -120,93.6 -100,92.2 -80,91 -60,90.4 -45,90 -30,90.8 -20,93.2 -10,97.8 -2,102.6 6,109.2 16,118.6 28,129.8 42,142.6 66,164')
v = [T('cimento_velho', cor=CC, mato=.15)]; p = [T('cimento_placas', cor='#b1aa9d', mato=.1)]; g = [T('portuguesa', cor='#a0978a', mato=.1)]
calcadas = [calcada('Rua da Angustura, as casas do leste', AL, [T('cimento_velho', [131, 40], cor=CC, mato=.2), T('grama', [135, -10], cor='#75805a'), T('portuguesa', cor='#a0978a', mato=.15)], larg=2.6), calcada('Rosa e Silva, depois da Angustura', RL, p, larg=2.8), calcada('Rosa e Silva, a primeira fileira', RS, [T('portuguesa', [135, -140], cor='#a0978a', mato=.1), T('cimento_placas', [60, -179.8], cor='#b1aa9d', mato=.1), T('cimento_velho', cor=CC, mato=.2)], larg=3),
 calcada('Manuel de Carvalho, a cauda, do norte', MN, v, larg=2), calcada('Manuel de Carvalho, os prédios do norte', MN2, g, larg=2.4), calcada('Manuel de Carvalho, a cauda, do sul', MS, v, larg=2),
 calcada('Rua da Angustura, do lado do estádio (provisória)', AO, [T('cimento_velho', [123.6, 40], cor=CC, mato=.2), T('cimento', cor=CL, mato=.1)], larg=2.4, fundo=0), calcada('Rosa e Silva, do lado do estádio (provisória)', RN, [T('ladrilho_vermelho', [105, -140.6], cor='#a86f5c', mato=.05), T('cimento_velho', cor=CC, mato=.1)], larg=2.8, fundo=0),
 calcada('Manuel de Carvalho, do lado do estádio (provisória)', MS2, [T('cimento_velho', cor=CC, mato=.2)], larg=2, fundo=0)]
ang = liso('124,190 124.8,135 125.2,110 126,80 127,60 127.3,40 127.8,20 129.3,0 131.3,-10 134.2,-20 137.5,-30 142.5,-41 147.5,-50 153.3,-60 157.8,-70 162.3,-80 167,-90 171.4,-99.6 176,-112')
ros = liso('345,-68 260,-94.6 222,-104.4 200,-109.6 180,-115 165,-121.4 150,-127.6 135,-134 120,-140.8 100,-150.4 80,-161.8 60,-174 40,-186 20,-198 0,-209 -25,-224 -111,-286')
man = liso('-291,115.4 -230,109 -190,105 -160,101 -140,98.4 -120,97.4 -100,96 -80,94.8 -60,94.4 -42,94.8 -24,97.4 -12,101.6 -2,107.4 7,114.8 18,124.4 31,136.6 48,152 94,200')
ruas = {'Rua da Angustura': [R(ang, 8.2)], 'Avenida Conselheiro Rosa e Silva': [R(ros, 13.4)], 'Rua Manoel de Carvalho': [R(man, 7.8)], 'Rua Manuel de Carvalho': [], 'Rua Carneiro Vilela': [R(liso('-138,238 -158.6,150 -163.6,118 -170.6,96 -178,76 -192,46 -222,-10 -257,-76'), 9.4)]}
pintura = [tr(desl(ros, k)) for k in (-3.2, 0, 3.2)] + [tr(ang, '#c9a24a'), tr(man, '#c9a24a')]
pintura += [fx('126,-131.8', '130.6,-142.4', 11, 5.4), ln('132.4,-129.6 137,-138.8', .4), fx('123.4,-143.4', '125,-146', 3, 5), fx('-161,94.6', '-160.6,104', 9, 3.4), {'t': 'texto', 'txt': 'PARE', 'u': 170.4, 'v': -97, 'topo': [.42, -.9], 'larg': 2.6, 'h': 2.2, 'w': .22}]
itens = []
arvores(itens, '122,78 123,56 123.6,52 120,36 119.6,22 121,16 132.8,76 133,82 132.6,115 131.6,122 132.4,54 134,32 134.6,24', h=8, w=8.4); arvores(itens, '140,-37 134,-50 155,-45 158,-52 162,-58 165,-66 171,-86 174,-96 163,-107 170,-108', h=9, w=10)
arvores(itens, '194,-103.6 212,-98 96,-147 56,-173 48,-179 42,-182.4 60,-187 52,-191 22,-207 28,-206 -4,-206 6,-200 -18,-216', h=8, w=9)
arvores(itens, '-167,112 -156,108 -149,106.6 -156,94 -160,90 -60,87.6 -54,87.4 -48,87 -42,86.6 -8,109.6 -16,106 6,121', h=8, w=9)
postes(itens, desl(AL, .8), 32); postes(itens, desl(RS, .8), 32); postes(itens, desl(MN2, .8), 32)
grava('O chão das ruas dos Aflitos, lido no satélite de perto (28/12/2026); no quadro da ficha.', ruas, calcadas, pintura=pintura, itens=itens)

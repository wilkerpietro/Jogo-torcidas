"""O chão da Arena do Grêmio pelo satélite de 7 cm: a via larga de concreto que dá a volta no estádio, a Rua Airton Ferreira da Silva e a Avenida Padre Leopoldo Brentano com
a rua das casas do Humaitá. Medido em (u, v). A esplanada é da sessão dos estádios."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from ruas import *
CI = [T('cimento_velho', cor=CC, mato=.25)]
c = lambda nome, fio, t=CI, **k: calcada(nome, fio, t, **dict({'larg': 2}, **k))
G_ = dict(fundo=8, piso_fundo='grama', cor_fundo='#6d8450')
fora = [c('A volta do estádio, o oeste', liso('-60,-162 -90,-140 -120,-117 -150,-94 -176,-72 -198,-46 -211,-22 -214.6,0 -211,25 -203,48 -191,70 -173,95 -151,118 -131,138 -122,150 -120.6,162 -120.6,260'), larg=1.8, **G_), c('A volta do estádio, o condomínio e a mata do norte', liso('-108,260 -107.4,198 -105,189 -98,181 -86,177 -70,180.6 -50,184.4 -25,186.4 0,186.4 30,184.6 50,181.6 66,178.4 82,172.4 96,163.4 108,153.4 118,144 128,139 142,138'), larg=1.8, **G_),
 *[c('Humaitá, as casas', f'214,{a} 209.4,{a} 207.6,{a - 1} 207,{a - 3} 207,{b + 3} 207.6,{b + 1} 209.4,{b} 214,{b}', larg=1.6) for a, b in ((254.4, 223.6), (215.6, 151.6), (144.4, 80), (72, 37), (29, -2), (-10, -47))]]
dentro = [c('A volta do estádio, a beira da esplanada (provisória)', liso('-60,-140 -80,-131 -100,-117 -130,-93 -158,-69 -180,-46 -195,-20 -198,5 -194,30 -180,60 -160,88 -135,113 -110,137 -90,150 -70,160 -50,164 -10,165 30,163 50,159 70,151 90,139 108,124 122,108 131,92'), larg=1.2, fundo=0), c('Leopoldo Brentano, o canteiro de terra', '191,-60 191,60 191.4,120 190.6,140', [T('terra', cor='#8f8068', mato=.6)], larg=7, fundo=0), c('Leopoldo Brentano, a esplanada do leste (provisória)', '179,150 179.4,100 178.4,64', larg=1, fundo=0)]
VO = liso('-60,-151 -85,-136 -110,-117 -140,-94 -167,-71 -189,-46 -203,-21 -206.4,2 -202.6,27 -192,54 -176,79 -156,102 -134,124 -114,143 -96,156 -76,168 -52,174.6 -20,175.8 0,175.8 30,173.8 52,170 72,163.6 92,151.6 108,138.6 122,122 132,104')
LB, HU = P('184.6,300 184.6,190 185.2,120 185,60 184,-60'), P('203,300 203,-60')
ruas = {'Rua Ricardo Seibel de Freitas Lima': [R(VO, 19)], 'Rua Airton Ferreira da Silva': [R('-114.4,150 -114.4,300', 12.6)], 'Avenida Padre Leopoldo Brentano': [R(LB, 12.2)], 'A rua do Humaitá': [R(HU, 8.4), R('194.8,183.4 194.8,206.6', 9), R('187,30 196,18 203,6', 7)],
 # (a Acylino e a Ary Malmann só começam atrás da primeira fileira, em u = 245: não têm boca na rua das casas)
 **{n: [R(f'203,{v} 300,{v}', 7.4)] for n, v in (('Rua Monsenhor Arthur Wickert', 219.6), ('Rua Francisco da Silva Brilhante', 148), ('Rua Ângelo Guido Gnochi', 76), ('Rua Luiz Carlos Pinheiro Cabral', 33), ('Rua Frederico Mentz', -6))}, 'Rua Voluntários da Pátria': []}
pintura = [tr(desl(VO, 0)), ln(desl(VO, 9)[2:-2]), tr(LB), tr(HU, '#c9a24a'), fx('-120,165', '-109,165', 9, 4), fx('-110,158', '-96,141', 15, 4), fx('-104,177.6', '-93.6,169', 9, 3.4), {'t': 'amarela', 'pts': P('163,129.6 178,129.6 178,132.6 163,132.6 163,129.6'), 'w': .3}, ln('178.6,94 191,94', .5, '#c9a24a')]
itens = []
arvores(itens, '-103,196 -96,190 -88,186 -78,184 -124,180 -124,196 -124,212 -124,226 68,184 80,180 96,172 104,166 112,158 116,150 -186,84 -168,106 -150,124 -216,16 -217,-12 -206,-46 -186,-72 -166,-90 -146,-106 -128,-120', h=7, w=7); arvores(itens, '194,-20 195,-54 194,-62 195,90 194,120 206,42 194,66', h=5, w=5)
postes(itens, desl(VO, 9.8), 34, 'poste_metal', 12); postes(itens, '207.8,240 207.8,-40', 34)
canteiros = [canteiro(q, k=1, piso='cimento_placas', cor='#a59d8e', fio='cimento') for q in ('191.2,300 198.4,300 198.4,211 191.2,211', '191.2,179 198.4,179 198.4,146 191.2,146')]
grava('O chão das ruas da Arena do Grêmio, lido no satélite de perto (28/12/2026); no quadro da ficha.', ruas, fora + dentro, canteiros, pintura, itens, tirar=P('186.2,203.6 198.8,203.2'))

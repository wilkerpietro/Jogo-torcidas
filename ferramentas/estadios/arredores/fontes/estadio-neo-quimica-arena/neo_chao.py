"""O chão da Neo Química Arena pelo satélite de 7 cm: a Avenida Miguel Inácio Curi, a única rua que encosta no terreno do estádio, com as duas pistas e a mureta do meio.
Medido em (u, v). O terreno, com os dois estacionamentos, é da sessão dos estádios."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from ruas import *
CI = [T('cimento_velho', cor=CC, mato=.25)]; VE = [T('ladrilho_vermelho', cor='#a3705c', mato=.1)]
c = lambda nome, fio, t=CI, **k: calcada(nome, fio, t, **dict({'larg': 2.6}, **k))
fora = [c('Miguel Inácio Curi, a beira da linha do metrô', liso('82,300 80,270 78,246 81,234 89,227 94,220 103,208 108,200 114,194 121,189 132,181 150,170 170,157 190,146 204,141 220,137 250,132 300,124'), fundo=8, piso_fundo='grama', cor_fundo='#6f8350'), c('Miguel Inácio Curi, o terreno do leste', liso('250,110 246,96 243,82 246,70 241,50 236,20 232,-5 229,-30'), VE, fundo=0)]
dentro = [c('Miguel Inácio Curi, acima da entrada do norte (provisória)', liso('62,300 61,276 58,262 54,256 44,254'), fundo=0), c('Miguel Inácio Curi, do lado do estádio (provisória)', liso('44,226 54,227 58,224 60,214 66,204 76,193 88,184 100,176 112,168 128,160 144,150 153,143 157,136 157,96')[::-1], rua='dir', fundo=4, piso_fundo='grama', cor_fundo='#74854f'),
 c('Miguel Inácio Curi, o talude do leste (provisória)', liso('168,96 168,118 171,124 177,125.5 184,122 196,114 208,104 217,95 225,84 231,72 231,56 227,36 222,0 218,-30')[::-1], VE, rua='dir', fundo=9, piso_fundo='grama', cor_fundo='#74854f')]
IN, OU = liso('69,300 65.5,262 63.5,245 63.5,232 65,219 71,207 80,196 92,187 105,179 120,170 136,160 150,151 166,139 182,128 198,118 212,108 222,98 231,85 237,70 236,50 231.6,20 227,-5 223,-32'), liso('77,300 73.6,262 72.4,242 75,228 82,215 92,204 103,195 117,185 132,176 148,165 164,154 180,144 198,136 216,130.4 250,125 300,118')
MU = liso('72.6,300 69.4,262 67.8,248 67.6,238 69.4,226 73.4,214.6 80.4,203.6 90.4,194 101.4,186 113,179')
MU2 = liso('119,175.4 128,170 142,160.6 156,151.8 170,142.6 184,134')
ruas = {'Avenida Miguel Inácio Curi': [R(IN, 11.6), R(OU, 12.6), R('60,241 48,241 34,240', 26), R('163,136 162.6,118 162.6,90 164,70 164,-20', 9)]}
canteiros = [{'pol': desl(MU, .5) + desl(MU, -.5)[::-1], 'piso': 'cimento', 'cor': CL, 'cor_fio': 'cimento'}, {'pol': desl(MU2, .5) + desl(MU2, -.5)[::-1], 'piso': 'cimento', 'cor': CL, 'cor_fio': 'cimento'}, canteiro('186,133 200,127 216,122 236,117.4 250,117 250,112 240,103 232,102 218,113 202,124', cor='#5f7a45')]
pintura = [tr(IN), tr(desl(OU, 1.6)), tr(desl(OU, -1.8)), fx('107.6,171', '114.6,181.4', 11, 4), fx('116,183 ', '121,189', 7, 4), fx('212.6,99.6', '221.6,111', 12, 4), ln('119,167 125,176', .4), ln('207.4,103.6 215.6,114', .4)]
itens = []
arvores(itens, '84,262 88,252 90,242 98,240 118,200 126,190 140,186 66,190 72,182 86,176 136,146 146,142 178,116 186,110 206,90 214,80 208,60 204,36', h=8, w=9)
postes(itens, MU, 28, 'poste_metal', 12); postes(itens, MU2, 28, 'poste_metal', 12); postes(itens, desl(IN, -6.4)[18:], 30)
grava('O chão da avenida da Neo Química Arena, lido no satélite de perto (28/12/2026); no quadro da ficha.', ruas, fora + dentro, canteiros, pintura, itens)

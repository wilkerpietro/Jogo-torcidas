"""Rua Costa Sousa: o lado das casas (`cs`, da ponta da cauda, s 6, à esquina da Marechal Deodoro, s 262) e o lado do estádio depois do
estacionamento (`cn`, s 186 a 266)."""
from pv_lib import *
from pv_md import FB, BA, BE, BC
T = lambda c=26, g=12, **k: duas(c, .3, cum='travessa', giro=g, **k)
BR = dict(parede='#e9e8e2', telha='laje limpa')
# ---- o condomínio das torres ----
torre = lambda n, nota, pts: lote(n, 'cs', nota, pts, laje(1.1), BR, mapa=True, andares=25, h=[4] + [2.9] * 24)
torre(1101, "a torre branca do condomínio, a da ponta da rua", "191.2,-1.2 197.6,-6.2 181.8,-25 175.6,-19.4")
torre(1102, "a segunda torre do condomínio", "141,-37.4 147.4,-42.2 131.4,-60 125.4,-55")
vazio(1103, 'cs', 6, 72.6, "a frente do condomínio: o muro branco de pilares, a quadrinha e o jardim")
lote(1104, 'cs', "a coberta da garagem do condomínio", "20.4,18 27.8,20 29.8,12.6 22.8,10.7", laje(.2), BR)
vazio(1105, 'cs', 72.6, 115.6, "a frente da segunda torre: o muro branco de pilares, a guarita e as garagens")
# ---- as casas ----
lote(1106, 'cs', "a casa de telha em ponta, colada no muro do condomínio", "119.4,6.3 139.2,6.3 141.4,14.4 132,12 119.4,7.9", dict(forma='uma', cai='frente', telha='ceramica', caimento=20, beiral=.15), dict(telha=BA), s=(117, 141.4))
lote(1107, 'cs', "a casa de laje branca", "141.8,6.3 149,6.3 149,14.8 141.8,14.8", laje(.4), dict(telha='laje limpa'), h=3.4)
lote(1108, 'cs', "a casa de telha velha de várias águas", "149.1,6.3 156.7,6.3 157.1,18.4 149.2,18", duas(24, .15, cum='paralela', vezes=2), dict(telha=BE))
lote(1109, 'cs', "a casa estreita e comprida de telha velha", "157.3,6 161,6 162,17 163.2,20.2 157.6,20.2", duas(28, .15, cum='travessa'), dict(telha=BE), s=(157.3, 164.3))
lote(1110, 'cs', "a casa estreita das placas solares", "164.8,6.3 168.6,6.3 168,21 164.5,21", dict(forma='uma', cai='esq', telha='fibro', caimento=9, beiral=.05), dict(telha='amianto'))
lote(1111, 'cs', "a casa de fibrocimento recuada atrás do muro", "168.8,9.3 175.4,9.3 176,21.4 168.6,21.4", dict(forma='uma', cai='frente', telha='fibro', caimento=9, beiral=.15), dict(telha='amianto encardido'), s=(168.7, 176.6))
lote(1112, 'cs', "a casa de telhado claro ao lado", "176.8,9.4 180.3,9.4 180.2,21 177,21", dict(forma='uma', cai='frente', telha='fibro', caimento=9, beiral=.1), dict(telha='amianto'), s=(176.6, 180.4))
lote(1113, 'cs', "a casa de telha clara e placas solares", "180.7,8.3 192.2,8.8 190.4,22 180.7,22", dict(forma='uma', cai='frente', telha='ceramica', caimento=16, beiral=.15), dict(telha=BC), s=(180.4, 193.8))
lote(1114, 'cs', "a casa grande de telha velha com o jardim na frente", "194.8,8.3 202,9.6 202.4,13.4 200,25 190.8,25", T(26, 13), dict(telha=BE), s=(194.2, 205.4))
lote(1115, 'cs', "a casa de telha nova na beira da calçada", "206.2,6.1 211.7,6.1 209.4,17 209.6,20.6 213.4,21 213.4,25 201.4,25 204,16", T(20, 12), dict(telha=BA), s=(205.4, 211.8))
lote(1116, 'cs', "a casa de telha escura com a coberta do carro", "212,9.8 215.4,10.6 213.4,20 209.8,20", T(26, 10), dict(telha='barro escuro'), s=(211.8, 217.6), formato=dict(volumes=[dict(t='garagem', x0=214.4, x1=217.4, y0=.3, y1=4.6, h=2.5, aberta=True, telhado=dict(forma='uma', cai='frente', telha='fibro', caimento=8, beiral=.05))]))
lote(1117, 'cs', "a casa de telha atrás do muro verde, com o arbusto grande", "219.8,9 226.4,11 224,17.4 221.4,25 216.4,25 217.6,15.4", quatro(28, .3, giro=13), dict(telha=BE), s=(217.6, 227.8))
lote(1118, 'cs', "a casa de telha com a laje branca até a calçada", "229,8 236.8,10.2 235.2,13.2 232,18 225.4,17 227.6,11.4", duas(26, .2, cum='paralela', giro=14), dict(telha=BE), s=(227.8, 237.6))
vazio(1119, 'cs', 237.8, 246.4, "o quintal de muro verde-água, com a lona azul esticada em cima")
lote(1120, 'cs', "o galpão branco do quintal verde", "246.3,10 249.8,10.2 243.4,22 240.4,20.6", FB(28, 'frente'), dict(telha='sanduiche branca'))
lote(1121, 'cs', "o galpão grande de fibrocimento da esquina da Marechal Deodoro", "13.4,-122.4 26.6,-134.6 20,-143 5.6,-131.6", duas(12, .1, 'fibro', cum='paralela', giro=-6), dict(telha='amianto encardido'), mapa=True, h=4.6)
lote(1122, 'cs', "a coberta clara da esquina, colada na calçada", "5.4,-121.4 10.6,-124 5.2,-131.4 3.2,-132", FB(-20, 'frente'), dict(telha='amianto'), mapa=True)
lote(1123, 'md', "a coberta comprida da frente da Marechal Deodoro", "3.4,-132.8 5.4,-132 19.4,-143.4 17.4,-145.8", FB(0, 'frente'), dict(telha='amianto'), mapa=True)
# ---- o lado do estádio ----
lote(1201, 'cn', "a casa comprida de telha escura, recuada no terreno", "203,8.2 208.7,9 204.4,26 198.4,26", T(26, 14), dict(telha='barro escuro'), s=(189, 209.6))
lote(1202, 'cn', "a casa grande de telha com a faixa de laje do lado e a frente de laje branca", "216.4,8.2 225.2,10.6 219,26 211.6,26", quatro(24, .3, giro=16), dict(telha='barro escuro'), s=(209.8, 225.6), formato=dict(volumes=[dict(t='caixa', x0=210, x1=214.6, y0=.2, y1=14, h=3, telhado=laje(.2)), dict(t='caixa', x0=216, x1=225, y0=0, y1=2.2, h=3, telhado=laje(.2))]))
lote(1203, 'cn', "a torre do condomínio da quadra azul", "162.8,43.4 167.6,40 156,26 151.6,29", laje(1.1), BR, mapa=True, andares=25, h=[4] + [2.9] * 24)
lote(1204, 'cn', "a segunda ala da torre", "170,38.6 186.6,27.4 181.4,22 164.4,31.6", laje(1.1), BR, mapa=True, andares=25, h=[4] + [2.9] * 24)
vazio(1205, 'cn', 225.8, 262, "a frente do condomínio: a quadra azul, o muro e a guarita")

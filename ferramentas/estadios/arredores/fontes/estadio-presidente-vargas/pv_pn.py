"""Rua Paulino Nogueira: o lado do instituto federal (`pn`, s 28 a 256) e o lado do estádio (`ps`): da casa de quatro águas (s 8) à Federação
e ao Ginásio Aécio de Borba (s 236)."""
from pv_lib import *
from pv_md import FB, BA, BE, BC
FE = lambda cum='paralela', c=11, **k: duas(c, .3, 'fibro', cum=cum, **k)
vazio(1301, 'pn', 26.4, 33.2, "a esquina do instituto: o quintal de cimento com a subestação")
lote(1302, 'pn', "o bloco comprido do instituto, de fibrocimento com as placas solares", "33.4,10.3 93.6,10.4 93.6,19.6 33.4,19.6", FE(), dict(telha='amianto encardido'), h=4.4)
lote(1303, 'pn', "a sala de telha velha na beira da calçada", "40.6,5.7 57.3,5.7 57.3,10.2 40.6,10.2", dict(forma='uma', cai='frente', telha='ceramica', caimento=26, beiral=.15), dict(telha=BE), s=(33.4, 65.4), h=2.9)
lote(1304, 'pn', "a fila de salas de laje branca com a água de telha atrás", "65.6,5.8 93.4,5.8 93.4,10.3 65.6,10.3", laje(.25), dict(telha='laje limpa'), h=3)
lote(1305, 'pn', "o bloco de salas de três andares, com as placas solares", "98.6,11 109.6,11 109.6,58 98.6,58", FE('travessa'), dict(telha='amianto encardido'), s=(94.4, 111), andares=3, h=9.6)
lote(1306, 'pn', "o segundo bloco de salas, igual ao outro", "121.6,11.2 132.8,11.2 132.8,60 121.6,60", FE('travessa'), dict(telha='amianto encardido'), s=(111, 127), andares=3, h=9.6)
lote(1307, 'pn', "a coberta de fibrocimento na beira da calçada", "127.3,6.4 137.9,6.4 137.9,9.2 127.3,9.2", dict(forma='uma', cai='fundo', telha='fibro', caimento=8, beiral=.05), dict(telha='amianto'), h=3)
lote(1308, 'pn', "a coberta de laje do quintal de terra", "151.6,6.3 157.9,6.3 157.9,16 151.6,16", laje(.1), dict(telha='laje'), s=(138.2, 165), h=3)
lote(1309, 'pn', "a quadra coberta azulada do instituto", "142.4,17.2 163.6,17.2 163.6,56 142.4,56", dict(forma='arco', telha='metal', cumeeira='travessa', flecha=2.4, beiral=.2), dict(telha='#c3d0da'), h=7)
lote(1310, 'pn', "o ginásio branco do instituto", "165.8,8.3 194.2,8.3 194.2,54 165.8,54", duas(6, .15, 'sanduiche', cum='travessa'), dict(telha='sanduiche branca'), h=9)
lote(1311, 'pn', "a coberta de telha na beira da calçada, atrás da mangueira", "194.6,6.3 219.8,6.3 219.8,12.2 194.6,12.2", dict(forma='uma', cai='frente', telha='ceramica', caimento=24, beiral=.1), dict(telha=BE), h=2.8, verde=[V('mangueira', 206.6, 2.6, 9, 12)])
lote(1312, 'pn', "o bloco das placas solares", "196,15 217.4,15 217.4,46 196,46", duas(10, .3, 'fibro', cum='travessa', vezes=2), dict(telha='amianto encardido'), h=7)
vazio(1313, 'pn', 220, 231, "a entrada de carro e o jardim da mangueira", verde=[V('mangueira', 224.6, 11.6, 9, 12)])
lote(1314, 'pn', "a pizzaria (sem o nome), de fibrocimento remendado", "-4.6,131.4 -.4,128.8 17,141.6 21.6,148 9.6,154.6 3.6,151.2", duas(9, .1, 'fibro', cum='paralela', giro=28), dict(telha='amianto encardido'), mapa=True, h=5, s=(231, 254.6))
# ---- o lado do estádio ----
lote(1401, 'ps', "a casa grande de quatro águas da esquina", "12.4,9.6 22.8,13.2 25,10 26.6,11 25.6,14.6 26.4,17.4 22.6,23.2 12.4,19.4", quatro(28, .4, giro=22), dict(telha=BA), s=(8, 28.6))
lote(1402, 'ps', "a casinha de telha do fundo do quintal", "26.8,17 31.8,19.2 33.2,14.4 28.2,12.2", duas(26, .2, cum='paralela', giro=22), dict(telha=BA), s=(28.6, 43), verde=[V('mangueira', 38, 14, 8, 13), V('palmeira_imperial', 25.4, 1.6, 6, 4)])
lote(1403, 'ps', "a coberta branca do carro", "28.6,11 32.6,11.6 33.8,5.4 30,5.2", FB(10, 'frente'), dict(telha='sanduiche branca'), h=2.7)
lote(1404, 'ps', "a coberta branca do lado da divisa", "44,12 46.8,12.8 48.4,10.6 47.8,6.2 45.8,5.8", FB(10, 'frente'), dict(telha='sanduiche branca'), h=2.7, s=(43, 49.4))
lote(1405, 'ps', "a Federação de futebol: o prédio de três andares, de brise verde, com as lajes brancas dos lados", "52.4,9.7 76.6,9.7 76.6,24.2 52.4,24.2", dict(forma='embutido', peitoril=.8), dict(telha='amianto encardido', parede='branco'), s=(49.6, 77), andares=3, h=10)
lote(1406, 'ps', "o anexo da Federação, de frente redonda", "78.4,10.4 81,9.2 84,8.9 86.4,10 86.6,23 78.4,23", dict(forma='embutido', peitoril=.7), dict(telha='amianto encardido', parede='branco'), s=(77, 86.4), h=6.6, andares=2)

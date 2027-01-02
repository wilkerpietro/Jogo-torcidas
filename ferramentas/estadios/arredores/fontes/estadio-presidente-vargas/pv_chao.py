"""O chão do Presidente Vargas, lido no satélite de 7 cm (as tiras de cada lado de rua, y do EIXO; as esquinas em u, v)."""
import json, math, sys
from shapely.geometry import Polygon
from pv_lib import *
import pv_ex
Q = lambda t: [list(p) for p in P(t)]
def L(l, t): return [em(l, float(a), float(b)) for a, b in (x.split(':') for x in t.split())]
def T(piso, ate=None, **k): return dict({'piso': piso}, **({'ate': ate} if ate is not None else {}), **k)
def I(t, onde, **k): return dict(t=t, u=onde[0], v=onde[1], **k)
def W(l, *ss): return [em(l, s, 0) for s in ss]                         # (o pé do muro: a linha minúscula)
CZ, CV = '#a5a096', '#98948a'
# ---- as calçadas das casas ----
sul = {"nome": "Marechal Deodoro, casas do sul (até a Padre Francisco Pinto)", "fio": L('MD', "10:4.0 30:4.0 60:4.2 72:3.8 82:3.5 100:3.5 110:3.9 120:4.1 131:4.2") + Q("-58.6,-85.6 -60.4,-87.4 -62.8,-89.8 -78,-99.6 -95,-110.2"),
 "muro": W('md', 10, 30, 60, 78, 90, 105, 120, 131) + Q("-61,-90.2 -64.4,-93 -78,-101.6 -95,-112.2"), "trechos": [T('cimento_velho', em('MD', 45, 4), cor=CV, mato=.2), T('cimento', em('MD', 66, 4.1), cor=CZ, mato=.15), T('cimento_velho', em('MD', 82.6, 3.5), cor="#a29d90", mato=.3), T('cimento', em('MD', 91.8, 3.5), cor="#7f9080", mato=.3), T('cimento_velho', em('MD', 104, 3.6), cor=CV, mato=.35), T('cimento_velho', cor="#8b8579", mato=.6)]}
meio_ = {"nome": "Marechal Deodoro, da Padre Francisco Pinto à José Mendes", "fio": Q("-103,-104.6 -86,-94 -74,-86.4 -72,-84.8 -71.4,-83.2 -72,-81.6") + L('MD', "149:3.9 170:3.9 190:3.9 205:4 215:4.2 219:4.4") + Q("-128.3,-35.6 -130,-36.6 -134,-39.2 -150,-50.4"),
 "muro": Q("-103,-102.4 -86,-92 -76.2,-85.6 -74.8,-83.8") + W('md', 149, 160, 175, 190, 205, 219) + Q("-128.6,-38.2 -134,-42 -150,-52.6"), "trechos": [T('cimento', em('MD', 159, 4.2), cor="#c2bdb0", mato=.05), T('cimento_velho', em('MD', 190, 3.9), cor="#aaa596", mato=.5), T('cimento_velho', em('MD', 204, 4), cor="#b0a896", mato=.4), T('cimento', cor="#b3ac9d", mato=.35)]}
oeste = {"nome": "Marechal Deodoro, da José Mendes à esquina da Paulino Nogueira", "fio": Q("-154,-45.4 -140,-35.6 -137.4,-33.4 -136,-31.6 -136.2,-29.8 -137.6,-28.2") + L('MD', "233:4.2 241:3.8 247:3.5 258:3.5") + Q("-163.6,-2.4 -167.6,1.6 -169.4,3.2 -171,3.6 -172.8,2.8 -180,-2 -199,-13.8"),
 "muro": Q("-154,-42.8 -141,-33.8 -139.6,-32.2") + W('md', 231, 245, 258) + Q("-164.4,-5.6 -168,-2.2 -170.8,.6 -175.2,-2.4 -183,-7.6 -199,-17.6"), "trechos": [T('cimento_velho', em('MD', 244.6, 3.6), cor="#aba595", mato=.35), T('paver_retangular', em('MD', 261.6, 3.5), cor="#8d8c86", mato=.12), T('cimento', cor="#9a7f7c", mato=.1)]}
costa = {"nome": "Costa Sousa, do condomínio à esquina da Marechal Deodoro", "fio": Q("224,30 219.6,29.4 216.4,28.6") + L('CS', "1:4.3 20:4.3 45:4.2 70:4.2 95:4.1 115:4.1 135:4.1 155:4.1 175:4.1 195:4 205:3.7 215:3.5 230:3.3 245:3.3 252:3.6") + Q("5.4,-117 4,-118.6 2.9,-120.4 1.8,-125 .5,-130 .3,-133.4 1.4,-135.8 10,-142.4 19,-149.4 27,-156"),
 "muro": Q("224,26 219,25 216,24.6") + W('cs', 1, 20, 45, 72, 95, 115, 135, 155, 175, 195, 215, 230, 245) + Q("8,-119.4 5.6,-120.8 4.4,-124.6 3,-129.6 2.6,-132.6 3.6,-134.6 10.4,-140 17.2,-145.6 29,-155"),
 "trechos": [T('ladrilho_vermelho', em('CS', 116.6, 4.1), cor="#a65f52", mato=.05), T('cimento_velho', em('CS', 157.6, 4.1), cor="#8f897c", mato=.25), T('pedra', em('CS', 164.8, 4.1), cor="#dedad0", mato=.15), T('cimento_velho', em('CS', 180.8, 4), cor="#8d8474", mato=.25), T('pedra', em('CS', 195.4, 4), cor="#cfc6b4", mato=.15), T('riscado', em('CS', 205.8, 3.7), cor="#8b8168", mato=.9), T('cimento', em('CS', 217, 3.7), cor="#aaa59b", mato=.1), T('cimento_velho', em('CS', 246, 3.4), cor="#8f8c84", mato=.3), T('cimento_velho', cor="#8d897d", mato=1.1)]}
instituto = {"nome": "Paulino Nogueira, o lado do instituto federal", "fio": Q("-196,34.8 -186,27.4 -176,18.4 -171.8,13.8 -169.6,12 -167.4,11.2 -165.4,11.4 -163.8,12.4") + L('PN', "33:3.1 45:3.0 60:2.9 80:2.9 97:3.0 105:3.1 120:3.2 135:3.5 150:3.6 175:3.6 200:3.7 225:3.8 245:4 262:4") + Q("38.4,144.6 39,147 38.2,149.6 36,152.2 26,159.4"),
 "muro": Q("-194,37 -184,29.2 -174,20 -170,16.4") + W('pn', 30, 45, 57, 75, 95, 120, 140, 165, 194, 220, 243, 254) + Q("27,143.4 30,145.4 30.6,148.4 25,154"),
 "trechos": [T('cimento_velho', em('PN', 33, 3.1), cor="#9a968c", mato=.5), T('placas', em('PN', 48, 3), cor="#aaa493", mato=.9), T('cimento', em('PN', 77, 2.9), cor="#bdb8a8", mato=.9), T('ladrilho', em('PN', 84, 2.9), cor="#a29d8f", mato=.8), T('cimento_velho', em('PN', 137, 3.5), cor="#948f82", mato=.45), T('cimento', em('PN', 228, 3.8), cor="#b9b2a0", mato=1.1), T('cimento_velho', em('PN', 254, 4), cor="#a39c88", mato=.5), T('cimento', cor="#b4b8b8", mato=.05)]}
# ---- as do lado do estádio ----
gin = {"nome": "A calçada do Ginásio Aécio de Borba, com as palmeiras", "fio": L('PS', "120:3.45 150:3.6 183:3.7 200:3.6 225:3.55 238:3.5 243:3.5") + Q("-157.8,9.8 -158.6,8 -158.8,5 -158.6,3.2 -157.6,2") + L('MN', "37.6:4.1 50:4 65:3.8 85:3.6 100:3.75 115:3.9 133:3.9 150:3.95 170:3.9") + Q("-51,-90 -45,-95.2 -42.6,-98.2 -41,-99.4 -38,-100 -20,-101.2 0,-102.6 12.6,-103.5 14.6,-102.6 20,-99.2") + L('CN', "42:4 60:3.8 90:3.8 110:3.8 126:3.6 140:3.9 155:3.8 168:3.9"),
 "muro": L('PS', "120:6.8 132:6.8 133:4.6 158:4.6 159:7 169:7 170:5.3 176:5.3 184:5.6 190:4.6 236:4.7 238:4.8") + [em('g1', 0, -.2), em('g1', 3.8, -.2), em('g1', 4, -3), em('g1', 6.4, -4), em('g1', 17, -4), em('g1', 17.2, -.2), em('g1', 34, -.2), em('g1', 47.6, -.2)] + Q("-118.6,-27.4 -112.4,-26.6 -109,-30.4 -108.4,-34") + Q("-102.6,-34.9 -98.4,-37.7 -94.6,-42.7 -93.2,-47.6 -90.6,-47.6 -88.2,-54.2 -78.6,-63 -65.6,-75.4 -54,-85.2 -47.6,-92.2 -41,-92.9 -23,-93.9 -17.6,-95.8 10,-97.8 14,-96.8 19.6,-97 33,-87.8 50,-76.8 70,-63 85.2,-52.6 85,-42.4 90,-41.2 91,-33 95,-28.6 100.2,-25.7 105.8,-25.5 106.4,-22 111.4,-21.2 119.4,-26.8 127,-22"),
 "trechos": [T('paver_retangular', em('PS', 150, 3.6), cor="#aaa79d", mato=.05), T('cimento', em('PS', 184, 3.7), cor="#a6a194", mato=.15), T('cimento', em('PS', 238, 3.5), cor="#a39e92", mato=.1), T('cimento_velho', em('MN', 86, 3.6), cor="#9b9788", mato=.4), T('paver_retangular', em('MN', 122, 3.9), cor="#a9a595", mato=.1), T('cimento', em('MN', 168, 3.9), cor="#aaa697", mato=.08), T('cimento', [14.6, -102.6], cor="#aba693", mato=.05), T('cimento_velho', em('CN', 118, 3.7), cor="#a9a48f", mato=.15), T('paver_retangular', cor="#a8a598", mato=.1)], "cor_fio": "caiado", "fundo": 0}
laranja = {"nome": "Paulino Nogueira, a praça do Setor Laranja, a Federação e as casas", "fio": L('PS', "-4:3.4 20:3.4 45:3.3 75:3.3 87:3.4 105:3.5 120:3.45"),
 "muro": W('ps', 0, 20, 45, 75, 86) + Q("-26.6,91.8 -28.4,90.3 -30.2,84.7 -33,81.7 -37,79.9 -41,78.9 -45.4,79.1 -45.8,76") + L('PS', "118:6.7 120:6.8"),
 "trechos": [T('cimento_velho', em('PS', 49.6, 3.3), cor="#a49e8f", mato=.3), T('cimento', em('PS', 86, 3.4), cor="#8f9296", mato=.05), T('paver_retangular', cor="#aaa79d", mato=.05)], "cor_fio": "amarelo", "fundo": 0}
cauda = {"nome": "Costa Sousa, o lado do estacionamento e do condomínio da quadra azul", "fio": L('CN', "168:3.9 185:3.8 200:3.8 210:3.5 225:3.3 245:3.3 262:3.3 272:3.4"), "muro": W('cn', 164, 185, 200, 210, 225, 245, 262, 272),
 "trechos": [T('paver_retangular', em('CN', 202.6, 3.8), cor="#a49d8b", mato=.45), T('cimento', em('CN', 209.4, 3.6), cor="#4f8f78", mato=.05), T('cimento_placas', em('CN', 225, 3.4), cor="#d3c8b2", mato=.03), T('portuguesa_listras', cor="#cbc2b0", cor2="#3f3c3a", mato=.03)]}
praca = {"nome": "A quina da Praça da Gentilândia", "fio": Q("-203,28.8 -195,22.2 -186,13.6 -184,11.4 -181,11.3 -179.4,10.4 -178.2,8.8 -177.6,6.6 -178,4 -179.8,2 -183,1 -193,-4.2 -206,-12"), "larg": 3.4, "trechos": [T('cimento', cor="#b0a58f", mato=.25)], "fundo": 9, "piso_fundo": "terra", "cor_fundo": "#9b7b66"}
calcadas = [sul, meio_, oeste, costa, instituto, gin, laranja, cauda, praca]
# ---- as ruas, pelo meio dos dois meios-fios ----
eixo = lambda l, y, *ss: [em(l, s, y) for s in ss]
F1 = {"eixo": [[14.6, -108.6], [6, -106.6], [-14, -104.6], [-34, -103.4], [-43, -103.4]], "larg": 9.4}
ruas = {"Rua Marechal Deodoro": [{"eixo": [[139, -257], [122, -241]] + eixo('MD', .1, 0, 40, 72, 85, 105, 130, 160, 190, 215, 240, 268, 285, 303) + Q("-256,82 -288,111 -295,116 -366,177 -450,250"), "larg": 9.2}, F1],
 "Rua Costa Sousa": [{"eixo": Q("-13,-123 -4,-117.6") + eixo('CN', 0, 40, 60, 90, 115, 140, 165, 190, 220, 250, 270) + Q("219,34"), "larg": 9.2}, {"eixo": Q("-169,-222 -214,-249 -242,-266 -282,-289 -343,-326"), "larg": 8}],
 "Rua Paulino Nogueira": [{"eixo": Q("-361,-118 -315,-88 -270,-59 -234,-35 -197,-12") + eixo('PN', .1, 14, 28, 45, 65, 90, 110, 130, 150, 175, 200, 225, 250) + Q("48,146 55,151"), "larg": 8.2}],
 "Rua Professor José Mendes": [{"eixo": Q("-201,-85 -160,-56 -145,-43 -133,-32.6 -128,-28"), "larg": 6.2}], "Rua Padre Francisco Pinto": [{"eixo": Q("-603,-410 -466,-327 -298,-225 -202,-168 -140,-129 -96,-107 -82,-96.6 -69,-87.6 -63,-82"), "larg": 9.4}]}
canteiros = [{"pol": Q("-26.5,-109.8 -10.8,-109.2 -10.6,-106.9 -6.3,-107 -2.4,-109.3 -1,-111 -1.3,-113.4 -3.4,-115.4 -11.6,-120.3 -14,-121.6 -15.6,-121"), "piso": "terra", "cor": "#8d8262", "cor_fio": "branco"}]
AM, BB = '#c9a24a', '#e4e4e0'
faixa = lambda l, s0, s1, y0, y1, n: {"t": "faixa_pedestre", "de": em(l, (s0 + s1) / 2, y0), "ate": em(l, (s0 + s1) / 2, y1), "n": n, "larg": s1 - s0, "w": .42, "barra": [round(a - b, 3) for a, b in zip(em(l, s1, 0), em(l, s0, 0))]}
ret = lambda l, s, y0, y1: {"t": "branca", "pts": [em(l, s, y0), em(l, s, y1)], "w": .4}
def palavra(l, txt, s, y, larg, h, sinal=1): a, b = em(l, s, y), em(l, s + sinal, y); return {"t": "texto", "txt": txt, "u": a[0], "v": a[1], "topo": [round(b[0] - a[0], 3), round(b[1] - a[1], 3)], "larg": larg, "h": h, "w": .24}
def seta(l, s, y, sinal): a, b = em(l, s, y), em(l, s + sinal, y); return {"t": "seta", "u": a[0], "v": a[1], "topo": [round(b[0] - a[0], 3), round(b[1] - a[1], 3)]}
xis = lambda l, s0, s1, y0, y1: [{"t": "branca", "cor": AM, "w": .12, "pts": [em(l, *p) for p in q]} for q in (((s0, y0), (s1, y0), (s1, y1), (s0, y1), (s0, y0)), ((s0, y0), (s1, y1)), ((s0, y1), (s1, y0)))]
trac = lambda l, a, b, y=0, cor=None: dict({"t": "tracejada_branca", "pts": [em(l, a, y), em(l, (a + b) / 2, y), em(l, b, y)], "w": .11, "traco": 2, "vao": 3.4}, **({"cor": cor} if cor else {}))
pintura = [trac('MD', 24, 88, .8), trac('MD', 118, 186, .1), trac('MD', 200, 250, .3), {"t": "branca", "pts": [em('MD', 251.4, .1), em('MD', 264.8, .1)], "w": .12},
 {"t": "lombada", "pts": [em('MD', 40.6, -3.2), em('MD', 40.6, 3.2)], "de": em('MD', 40.6, -3.2), "ate": em('MD', 40.6, 3.2), "w": 3.4, "larg": 3.4, "cor": '#c9a55a'}, palavra('MD', "PEDESTRE", 76.8, .5, 4.8, 2.4), palavra('MD', "PEDESTRE", 156, 0, 4, 2.4), palavra('MD', "ESCOLA", 237.4, .4, 3.4, 2.4),
 seta('MD', 87.8, 1.8, 1), seta('MD', 87.8, -1.8, 1), seta('MD', 130, -1.5, 1), seta('MD', 253.8, 1.6, 1), seta('MD', 253.8, -1.8, 1), ret('MD', 109.6, 1.2, -3.2), ret('MD', 189.6, 2.9, -3.7), ret('MD', 264.8, 3.8, -3.8), faixa('MD', 191.6, 196, -3.4, 2.6, 7), faixa('MD', 266.4, 270.4, -3.8, 3.6, 9),
 trac('CS', 143, 172, 0), trac('CS', 178, 206, 0), {"t": "dupla_amarela", "pts": [em('CS', 117.6, .15), em('CS', 136, .15)], "cor": AM}, {"t": "amarela", "pts": [em('CS', 100, 0), em('CS', 109, 0)], "cor": AM}, faixa('CS', 111.4, 115.4, -3.4, 3, 7), ret('CS', 109.4, 0, -3.5), ret('CS', 117.6, .2, 3.6),
 palavra('CS', "PEDESTRE", 175, 1.3, 3.8, 2.4, -1), palavra('CS', "ESCOLA", 187, -1.6, 3, 2.4), {"t": "lombada", "pts": [em('CS', 216.4, -3.4), em('CS', 216.4, 1.2)], "de": em('CS', 216.4, -3.4), "ate": em('CS', 216.4, 1.2), "w": 2.6, "larg": 2.6, "cor": '#c9a55a'}, faixa('CS', 236.4, 240.4, -3.4, 1.8, 6), ret('CS', 234.2, 0, -3.4), ret('CS', 242.6, 0, 3), palavra('CS', "ESCOLA", 258.4, 1.6, 3, 2.4, -1),
 {"t": "dupla_amarela", "pts": [em('CS', 219, 0), em('CS', 250, -.4), [-10.4, -124.4]], "cor": AM}, {"t": "branca", "pts": Q("-10.6,-124.6 -13.4,-122.6"), "w": .4}, palavra('CN', "ESCOLA", 7, .8, 3, 2.4),
 trac('PN', 57, 98), trac('PN', 102, 172, .2), trac('PN', 193, 256, .4), {"t": "branca", "pts": [em('PN', 178, .5), em('PN', 190, .5)], "w": .11}, faixa('PN', 172, 176, -2.8, 3.9, 8), ret('PN', 178.2, 3.9, -2.9), palavra('PN', "PEDESTRE", 232.8, .5, 4.2, 2.4), ret('PN', 36.4, 2.2, -3.4), seta('PN', 49.4, -.8, -1)]
pintura += xis('PN', 190.4, 197.4, -3, -1.1) + xis('PN', 224, 230.2, -2.8, -1.5) + xis('PN', 240, 245.6, -2.8, -1.7) + xis('PN', 21, 28.4, -3.4, 3.4) + xis('CS', 38.6, 41.8, 1.4, 3.6) + xis('MD', 252, 256.4, 2.6, 3.8)
for de, ate, n, b in (("-176.4,5.4", "-173,1.2", 5, [.83, .56]), ("-167.4,2.6", "-161.6,5.6", 8, [-.75, -.65]), ("-166.6,10.4", "-160.6,13.2", 6, [.83, .56])): pass
pintura += [{"t": "faixa_pedestre", "de": [-175.6, 5.2], "ate": [-172.6, .8], "n": 6, "larg": 3.6, "w": .42, "barra": [.84, .54]}, {"t": "faixa_pedestre", "de": [-166, 10.6], "ate": [-161.4, 5.6], "n": 7, "larg": 3.6, "w": .42, "barra": [.84, .54]},
 {"t": "mancha", "pol": Q("-158.6,9.6 -161.4,9.4 -162.8,7.4 -162.4,4.4 -160.6,2.6 -158.6,3.2"), "cor": "#8e8279"}, {"t": "branca", "pts": Q("-158.6,9.6 -161.4,9.4 -162.8,7.4 -162.4,4.4 -160.6,2.6"), "w": .14}, {"t": "mancha", "pol": Q("-179.8,2 -183,1 -181.6,1.2 -179.6,1.2 -177.6,3"), "cor": "#a8564c"},
 {"t": "branca", "pts": Q("-41.6,-99.6 -34.4,-103 -26.4,-110.2"), "w": .16}, {"t": "branca", "pts": Q("-46,-103.4 -41.6,-99.6"), "w": .3}, palavra('MD', "PEDESTRE", 76.8, .5, 4.8, 2.4)][:-1]
itens = [I('tampa_redonda', em('MD', 56.6, 2.9)), I('tampa_redonda', em('MD', 136.3, 2.5)), I('tampa_quadrada', em('MD', 206.8, -1.6)), I('tampa_redonda', em('PN', 105.6, 1.4)), I('tampa_redonda', [-11.6, -127.4]), I('tampa_redonda', [-4.6, -138.8])]
for _i in itens: _i['na_rua'] = True
# (os postes, um por um, das faixas; `t`: com transformador; `l`: com braço de luz) e a fiação de poste em poste
LADOS = {'md': "45.8:-1:t 54:-.9 57:-.7:l 77:-.9 78.2:-1.1:t 87.2:-1.2 104:-.9 128:-.9 156.8:-1:l 167.6:-.9 188:-1.3 226.6:-.6:t 243:-1.4 254:-1.7", 'mn': "58:-1:l 66.2:-1.3 85.6:-1.7:t 113.8:-1.3 135:-1.4 156.4:-1.3:t", 'cs': "17.5:-.9:t 40.3:-1:l 62:-1.1 92:-1.1 114:-1.1 138.4:-1.2:t 146.2:-1:l 175.6:-1.3 197:-1.4 219.4:-1.4:t 253.4:-1.6",
 'cn': "44:-1.2 66:-1.6 92:-1.6 118:-1.5 154:-2 193.4:-2.4 215.4:-2.4:t 223.6:-2.4", 'pn': "28.6:-1:l 43.8:-1.2:t 74.4:-1.1 105.4:-1.2:t 136.4:-1.1 167.6:-1.1:l 198.4:-1.2:t 228:-1.2", 'ps': "51.2:-1:l 75.6:-1.1 9:-1.3"}
FIOS = []
for l, tx in LADOS.items():
    pts = []
    for x in tx.split(): a = x.split(':'); p = em(l, float(a[0]), float(a[1])); itens.append(I('poste_trafo' if a[2:] == ['t'] else 'poste_luz' if a[2:] == ['l'] else 'poste', p, pe=False)); pts.append((float(a[0]), p))
    pts = [p for _, p in sorted(pts)]
    if l != 'ps': FIOS.append({'pts': pts, 'telefone': 5})
itens += [I('placa_estacionar', em('pn', 28.8, -1.1)), I('placa_sentido', em('mn', 85.4, -1.9), lado='esq'), I('placa_sentido', em('mn', 156.2, -1.6), lado='esq'), I('placa_sentido', em('md', 67.5, -.6), lado='dir'), I('placa_lombada', em('mn', 66, -1.6)), I('placa_rua', em('md', 217.6, -.5)), I('placa_azul', em('pn', 198.7, -1.4)), I('saco_lixo', em('md', 68, -.7), n=5), I('entulho', em('cs', 170.6, 1.4)), I('tampa_quadrada', em('mn', 142, -1)), I('tampa_quadrada', em('mn', 161.2, -1.1)), I('tampa_quadrada', em('cn', 172.4, -1.7)), *[I('mesa_bar', em('md', s, y), cor='#8a5a34') for s, y in ((266, 1.4), (268, 2.6), (269.6, 1.2))], I('planta', em('md', 121.4, -.8), de='sibipiruna', h=3.6, w=3.2, rala=.8), I('caixa_coleta', em('cn', 242.4, -1.8))]
for s in (230, 246, 254.4, 258.4, 266): itens += [I('gola_quadrada', em('cn', s, -2.6)), I('planta', em('cn', s, -2.6), de='palmeira_imperial', h=8.4, w=5)]
for s in (77.6, 81): itens.append(I('planta', em('ps', s, -1), de='sibipiruna', h=5.6, w=4.4, rala=.75))
for s, y in ((56.5, 6.2), (66.2, 7), (46.8, 6.6)): itens.append(I('planta', em('MN', s, y), de='jeriva', h=6.5, w=3.6))
itens += [I('planta', [-153.6, 7.4], de='oiti', h=6.5, w=7), I('planta', [-151.6, 4.4], de='oiti', h=6, w=6), I('planta', [-18.6, -112], de='mangueira', h=9, w=11), I('planta', [-23.4, -111.4], de='oiti', h=5, w=5), I('planta', [-13.4, -116.6], de='oiti', h=6, w=6), I('planta', [-5.6, -111.4], de='dracena', h=1.6, w=1.4), I('planta', em('CS', 247.4, 7), de='agave', h=1.8, w=3)]
# (as mangueiras do estádio: a da praça do Setor Amarelo, a de trás do Azul, a da entrada e a do ginásio)
itens += [I('planta', [98.4, -36], de='mangueira', h=11, w=17), I('planta', [101.6, -42.6], de='mangueira', h=8, w=8), I('planta', [-91.4, -37], de='mangueira', h=12, w=15), I('planta', [-23, -83.4], de='mangueira', h=9, w=10), I('planta', [-14.6, -86.4], de='mangueira', h=8, w=8), I('planta', [-97, 26], de='mangueira', h=11, w=14), I('planta', [120, -3.4], de='mangueira', h=9, w=13)]
D = {"sobre": "O chão das ruas do Presidente Vargas, lido no satélite de perto (25/12/2026); no quadro do mapa (rumo 163,5).", "tirar": Q("115.5,-10 99.5,25.5 107.5,7.5"), "ruas": ruas, "calcadas": calcadas, "canteiros": canteiros, "remendos": [], "pintura": pintura, "itens": itens, "fios": FIOS}
json.dump(D, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print(len(calcadas), 'calçadas,', len(pintura), 'pinturas,', len(itens), 'itens')
# ---- os prédios do mapa que as casas medidas substituem ----
if len(sys.argv) > 3:
    C = json.load(open(sys.argv[2])); M = json.loads(open(sys.argv[3]).read().split('export default ', 1)[1].strip().rstrip(';')); X = []
    for c in C.values():
        if c.get('contorno'): X.append(Polygon(c['contorno']).buffer(0))
    n = 0
    for i, p in enumerate(M['predios']):
        if len(p['pts']) < 3 or p['tipo'] == 'stadium': continue
        q = Polygon(p['pts']).buffer(0); a = sum(q.intersection(x).area for x in X)
        if a > .12 * q.area or a > 25: C[str(i)] = {'fora': True}; n += 1
    json.dump(C, open(sys.argv[2], 'w'), ensure_ascii=False); print(n, 'prédios do mapa trocados pelas casas medidas')

"""O chão do Castelão pelo satélite de 7 cm: as pistas da Paulino Rocha e da Alberto Craveiro, a rotatória com a trincheira do túnel, a rua do norte e as bocas das ruas
do leste. A calçada do lado do estádio entra só pra fechar a rua: o quarteirão dele é da sessão dos estádios."""
import json, sys
from shapely.geometry import Polygon
from cas_lib import *
import cas_casas
T = lambda piso, ate=None, **k: dict({'piso': piso}, **({'ate': ate} if ate is not None else {}), **k)
I = lambda t, p, **k: dict(t=t, u=p[0], v=p[1], **k)
C = lambda v0, u: [u, round(v0 - .655 * (u + 250), 1)]          # (a Craveiro: a reta de v0 em u = -250)
BV, CC = '#9c6a5f', '#b3aea2'
TV = [T('ladrilho_vermelho', cor=BV, mato=.1)]
# ---- as calçadas de fora ----
norte = {"nome": "Paulino Rocha, o terreno das palmeiras (e a boca da Amâncio Pereira)", "fio": Q("274.6,205 271.4,176 267,148 266,141.6 267.6,138.8 270.6,137.6 284,134.8 303,130.6"), "muro": Q("277.4,205 273.6,176 269.9,146 268.5,140.8 270.4,140.2 285,136.8 303,132.6"), "trechos": [T('cimento_velho', cor=CC, mato=.35)]}
amancio = {"nome": "Paulino Rocha, da Amâncio Pereira à Crisanto Arruda", "fio": Q("303,123.4 288,126.4 274,129 266.6,129.4 263,127.2 261.4,122 258.8,102 256.4,86 254,70 251.8,54 250.2,40 250.6,36.4 253,34.4 257,33.6 280,29.4 303,25.4"), "muro": Q("303,121.8 288,124.6 272.6,127.8 264.2,124.4 262.2,104 259.2,90 258.4,85 255.4,72.6 253.6,58 258,60 258,41.6 268,40.2 270.4,36.8 300,31.4 303,31"), "trechos": [T('cimento_velho', [253.6, 60], cor=CC, mato=.3), T('terra', cor="#a0937f", mato=.4)]}
crisanto = {"nome": "Paulino Rocha, da Crisanto Arruda à Trajano de Morais", "fio": Q("303,17 280,21 262,24.4 254,25 248.6,23.6 245.4,19.4 242.8,6 239.8,-6 236,-18 231.6,-30 226,-42 220.8,-53 220.4,-57 222.4,-60 227,-61.6 245,-63.8 270,-67.4 303,-71.6"), "muro": Q("303,14.8 260.4,22.8 252,23 247.4,19.6 245,8 243.2,-4 238,-18.6 238.4,-33 236,-44 230,-52 233,-57.4 243,-60.6 268,-64.8 303,-69.8"), "trechos": [T('cimento_velho', [245.4, 19.4], cor=CC, mato=.2), T('cimento', [236, -18], cor=CC, mato=.15), T('cimento_placas', cor="#b9b5a8", mato=.1)]}
_e = lambda l, *a: " ".join("%s,%s" % tuple(em(l, x, y)) for x, y in a)
trajano = {"nome": "Paulino Rocha, da Trajano à Regina de Fátima", "fio": Q("303,-78 270,-75.6 240,-71.8 226,-69.4 220,-69.4 217,-71.6 211,-83 204.6,-94.6 203.2,-98.6 204.4,-102 208,-105 225,-115.4 250,-130.4"), "muro": Q("303,-79.4 270,-77.2 240,-73.4 229.8,-72.2 219.4,-71.6 " + _e("PR", (283, 0), (303.7, 2.6), (309.5, 1.9), (316.8, 1.3)) + " 212.8,-105.4 230,-116 250,-127.8"), "trechos": [T('cimento_velho', cor=CC, mato=.25)]}
regina = {"nome": "Paulino Rocha, da Regina de Fátima à Pedro Sampaio", "fio": Q("250,-139.6 236,-131 214,-117.6 203,-111.4 199,-110.6 195.6,-112.6 188,-125 181,-134 172,-143.6 158,-157 151.6,-162.4 150.8,-165 152.6,-167.4 " + _e("PS", (14, -3.2), (54, -3.4), (75, -4.6), (88, -5.2))), "muro": Q("250,-142 234,-133.4 214,-121 " + _e("PR", (330.4, 1.0), (331, .9), (357, 1.8), (369.6, 1), (384.4, .4), (398.4, .1)) + " " + _e("PS", (1.4, .4), (55, .4), (55.3, -1.2), (60.4, -1.6), (75.2, -2.6), (87, -3.2))), "trechos": [T('cimento_velho', [199, -110.6], cor=CC, mato=.3), T('ladrilho_vermelho', [151.6, -162.4], cor=BV, mato=.2), T('grama', [200, -194], cor='#6f8147', mato=.9), T('cimento_velho', cor=CC, mato=.2)]}
baldio = {"nome": "A calçada de bloquete vermelho do terreno baldio, da Pedro Sampaio à rotatória", "fio": Q("226,-218.6 192,-198.6 172,-187 153,-176 149,-174 145.4,-174 141,-177.6 122.4,-199.4 110.8,-213.6 102,-231 98,-246 97.4,-262 100,-279 106.4,-294.6 116.2,-308 127.6,-319.4"), "muro": Q("224,-221 190,-201 170,-189.6 151,-178.4 146.2,-177.2 125.2,-201.8 113.6,-215.8 105.2,-232.2 101.2,-246 100.6,-262 103.2,-278 109.2,-292.4 118.8,-305.8 130.2,-316.8"), "trechos": [T('terra', [145.4, -174], cor="#a78a68", mato=.7), T('ladrilho_vermelho', cor=BV, mato=.2)], "piso_fundo": "terra", "cor_fundo": "#b39a74", "fundo": 6}
cfo = {"nome": "A calçada do CFO, na Alberto Craveiro e na rotatória", "fio": Q("-62,-334 -73,-316.6 -58.6,-304 -52,-292 -47.4,-278 -45.8,-262 -47.6,-249.6 -52.6,-237.6 -60,-229 -70,-221.4 -90,-208.6") + [C(-94, u) for u in (-130, -170, -210, -250, -290, -306)], "muro": Q("-60,-332.2 -71.2,-316 -62.2,-300 -57.2,-284 -55.2,-266 -56.8,-250 -62.2,-238 -71.6,-225.8 -90,-213.2 -130,-181.8 -170,-153.6 -210,-126.2 -250,-99.6 -306,-62.6"), "trechos": [T('ladrilho_vermelho', cor=BV, mato=.15)], "fundo": 0}
# ---- as do lado do estádio (provisórias: só o meio-fio e o bloquete vermelho) ----
est = {"nome": "A calçada do estádio (provisória; o quarteirão é da sessão dos estádios)", "fio": [C(-51, u) for u in (-306, -290, -250, -210, -170, -130)] + Q("-116,-141 -96,-156 -78,-168.4 -60,-179 -40,-187.6 -20,-193 0,-195.2 20,-194 40,-189.6 58,-181.6 74,-169.6 90,-153.6 110,-131.6 130,-109.6 150,-88 168,-67 184,-46 196,-28 206,-8 213,12 217.6,32 221,52 224.4,74 228,96 231.6,116 235,136 236.8,144 235,148 230.6,150.2 224,150.6 150,150.6 50,150.4 -60,150 -240,149.6"),
 "larg": 4.4, "trechos": [T('ladrilho_vermelho', [230.6, 150.2], cor=BV, mato=.1), T('cimento', cor=CC, mato=.1)], "fundo": 0}
est['fio'] = est['fio'][::-1]
esqn = {"nome": "O canteiro da esquina da rua do norte (provisória)", "fio": Q("-240,163.6 -60,163.8 60,163.8 150,163.8 226,164 234,165 239,168.4 241.4,173 242,180 240,188 236,196 230,204"), "larg": 3.6, "trechos": [T('cimento', cor=CC, mato=.15)], "fundo": 0}
calcadas = [norte, amancio, crisanto, trajano, regina, baldio, cfo, est, esqn]
# ---- as pistas ----
R = lambda e, w, **k: dict({"eixo": e, "larg": w}, **k)
anel = arco(57.8, 0, 360, 6)
ruas = {"Avenida Deputado Paulino Rocha": [R(Q("249.6,210 247.4,184 243.6,150 239,122 235,98 232,76 229.4,54 226,32 219.6,6 210,-20 199,-41 190,-54 178,-70 162,-88"), 17), R(Q("267,210 264.4,184 260.6,152 256,122 252.4,98 249,74 246,52 242.6,30 236,4 228,-19 217,-41 206,-60 192,-82 178,-102 168,-115"), 14),
   R(Q("196,-38 184,-54 168,-73.6 150,-94.6 130,-116.4 110,-138.4 90,-160.6 72,-177.4 54,-189.4 36,-196.4 16,-199.6"), 9.6), R(Q("217,-56 212,-72 203,-90 189,-112.6 174,-131 158,-148.6 140,-168.6 118,-193.4 106,-209 97,-226 91,-244"), 10.4)],
 "Avenida Alberto Craveiro": [R([C(-59.8, u) for u in (-420, -350, -290, -230, -170, -130)] + Q("-100,-162 -76,-178.6 -50,-190 -24,-198 4,-202.6 30,-203 50,-199"), 15.6), R(Q("-30,-206.6 0,-206 24,-204.6"), 12), R([C(-86, u) for u in (-420, -350, -290, -230, -170, -130)] + Q("-100,-191 -74,-209 -56,-223.6 -44,-239 -38,-256 -37,-270 -41,-286"), 15)],
 "Rotatória do Castelão": [R(anel, 14.6, ponte=True), R(arco(63.6, 30, 66), 13, ponte=True), R(arco(63.6, 210, 246), 13, ponte=True), R(Q("-37,-262 -39,-278 -46,-294 -58,-309 -74,-326 -90,-342"), 13), R(Q("91,-244 90,-262 92.6,-278 99,-294 110,-309 126,-325 150,-342"), 13), R(Q("20,-321 45,-322 70,-324 100,-330 140,-342"), 14)],
 "Túnel Jornalista Demócrito Dummar": [],
 "Rua Amâncio Pereira": [R(Q("262,135 272,133.4 297,128.6 355,119 418,108 452,101"), 7.6)], "Rua Crisanto Arruda": [R(Q("246,31 256,29.4 280,25.4 303,21.4 335,17 383,9"), 9)], "Rua Trajano de Morais": [R(Q("218,-64 230,-65.6 250,-68.2 280,-72.4 317,-79 410,-96"), 8.6)],
 "Rua Regina de Fátima": [R(Q("198,-105.4 210,-111.4 230,-122.6 250,-135 275,-151 422,-237"), 8.4)], "Rua Doutor Pedro Sampaio": [R(Q("147,-167 160,-174.6 180,-185.4 204,-199.6 236,-219 397,-317"), 8.4)]}
trin = {"a": [[-92, -355, -6.5], [-70, -332.6, -6.5], [-36, -297.4, -6.5], [0, -261.6, -6.5], [25, -236, -6.5], [57, -199.4, -6.5], [92, -160.4, -4.4], [122, -127.6, -2.2], [150, -96.2, 0]],
        "b": [[-64, -378, -6.5], [-44, -356, -6.5], [-11, -324, -6.5], [30, -277.6, -6.5], [52, -254, -6.5], [84, -221.4, -6.5], [118, -185, -4.4], [142, -159.4, -2.2], [168, -131.6, 0]]}
med = lambda pts, piso='cimento', cor='#c3bfb4', **k: dict({"pol": Q(pts) if isinstance(pts, str) else pts, "piso": piso, "cor": cor, "cor_fio": "cimento"}, **k)
eix = lambda pts, w: [[p[0] - w * (q[1] - p[1]) / math.dist(p, q), p[1] + w * (q[0] - p[0]) / math.dist(p, q)] for p, q in zip(pts, pts[1:] + [[2 * pts[-1][0] - pts[-2][0], 2 * pts[-1][1] - pts[-2][1]]])]
fita = lambda t, w: [[round(a, 2), round(b, 2)] for a, b in eix(Q(t), w / 2) + eix(Q(t), -w / 2)[::-1]]
ilhas = [ # a ilha da rotatória, dos dois lados da trincheira: a beira de bloquete e o gramado seco
 {"pol": [p for p in arco(51, 69, 201, 5)] + Q("-20,-282.6 0,-263 25,-237.4 43.4,-216.6"), "piso": "ladrilho_vermelho", "cor": BV, "cor_fio": "branco", "fechado": True}, {"pol": arco(51, -112, 26, 5) + Q("69.6,-238 49,-259.6 31,-279 7,-307.6"), "piso": "ladrilho_vermelho", "cor": BV, "cor_fio": "branco", "fechado": True}]
gramado = [{"pol": arco(48.4, 70, 200, 5) + Q("-18,-281.6 0,-264 25,-238.4 41.6,-218.6"), "piso": "grama", "cor": "#8a8560"}, {"pol": arco(48.4, -110, 25, 5) + Q("67.6,-239.6 49.6,-260.6 31.6,-280 9.6,-305.6"), "piso": "grama", "cor": "#8a8560"}]
canteiros = ilhas + [med(fita("259,205 255.4,178 253.8,172", 3.6), 'grama', '#8d8456'), med(fita("251.6,151 247.4,124 243.6,100 240.4,76 237.6,54 234,32 227.4,6 219.4,-17 208,-40 196,-60 184,-76 170,-93", 2.2)),
 med([C(-70, u) for u in (-420, -350, -290, -230, -170, -130)] + Q("-96,-172.6 -68,-190.6 -46,-201.4 -28,-207.6 -19,-210.8 -30,-222.6 -38.6,-221 -54,-207.4 -72,-196.4 -96,-180.6") + [C(-77, u) for u in (-130, -170, -230, -290, -350, -420)]),
 med("60,-192.4 48,-193.8 56,-199 90,-161.6 86.4,-164"), med("85,-222.6 101.6,-204.6 116.6,-188.6 108,-200.6 98,-215.6 90.6,-233.4 88.4,-240 87,-231"), med("-39,-290 -36.6,-298 -69.6,-332 -73,-330 -56,-310 -46,-297"), med("85,-289 64,-317 88,-318.6 108,-324 96,-308")]
AM = '#c9a24a'
tr = lambda pts, cor=None: dict({"t": "tracejada_branca", "pts": Q(pts) if isinstance(pts, str) else pts, "w": .13, "traco": 2.4, "vao": 4.2}, **({"cor": cor} if cor else {}))
ln = lambda pts, w=.13: {"t": "branca", "pts": Q(pts) if isinstance(pts, str) else pts, "w": w}
des = lambda e, d: [[round(a, 2), round(b, 2)] for a, b in eix(e, d)]
pintura = []
for nome, i, ds in (("Avenida Deputado Paulino Rocha", 0, (-2.6, 2.6)), ("Avenida Deputado Paulino Rocha", 1, (-2.2, 2.2)), ("Avenida Alberto Craveiro", 0, (-2.6, 2.4)), ("Avenida Alberto Craveiro", 2, (-2.4, 2.4))):
    for d in ds: pintura.append(tr(des(ruas[nome][i]["eixo"][1:], d)))
pintura += [tr(arco(55.6, 0, 360, 6)), tr(arco(60, 0, 360, 6)), tr(des(ruas["Avenida Deputado Paulino Rocha"][2]["eixo"], 0)), tr(des(ruas["Avenida Deputado Paulino Rocha"][3]["eixo"], 0)), tr(Q("-240,157 -100,157 50,157 205,157"), AM)]
fx = lambda a, b, n, larg, barra: {"t": "faixa_pedestre", "de": list(P(a)[0]), "ate": list(P(b)[0]), "n": n, "larg": larg, "w": .42, "barra": barra}
pintura += [fx("214,151.4", "214,163.2", 13, 9, [1, 0]), fx("226.4,78.6", "239.4,76.4", 13, 3.6, [.16, 1]), fx("241.6,76", "253.6,74", 12, 3.6, [.16, 1]), ln("228.6,88 240.4,86", .4), ln("243,67.4 252.4,65.8", .4),
 {"t": "texto", "txt": "PARE", "u": 206.4, "v": -108.6, "topo": [.8, -.5], "larg": 2.4, "h": 2.2, "w": .24}, {"t": "texto", "txt": "PARE", "u": 156, "v": -171, "topo": [.8, -.5], "larg": 2.4, "h": 2.2, "w": .24}, {"t": "texto", "txt": "PARE", "u": 255, "v": 30.6, "topo": [1, -.18], "larg": 2.4, "h": 2.2, "w": .24},
 {"t": "mancha", "pol": Q("251.8,150.6 254.8,150.2 257,163.8 253.6,164.2"), "cor": "#a55a3c"}, {"t": "zebrado", "pol": Q("-70,-191.4 -46,-202.4 -28,-208.6 -16,-211.4 -14,-209.6 -40,-203.6 -56,-196.6"), "giro": 60, "passo": 1.8, "w": .3}, {"t": "zebrado", "pol": Q("-56,-208.4 -42,-223 -35,-238 -33.6,-237 -32,-226 -40,-221.6"), "giro": 20, "passo": 1.8, "w": .3}]
# ---- as plantas e os postes ----
itens = []
arv = lambda p, de, h, w, **k: itens.append(I('planta', p, de=de, h=h, w=w, na_rua=True, **k))
for t in ("209,49", "211,41", "208,31", "206,22", "205,11", "209,28", "222,116", "220,102", "219,92", "190,-24", "181,-42", "155,-75", "113,-119", "98,-134", "97,-133", "151,-178", "123,-198", "117,-205"): arv(P(t)[0], 'oiti', 5.6, 5.4)
for t in ("280,158", "276,151", "282,147", "278,143", "300,136"): arv(P(t)[0], 'coqueiro', 7, 4.6)
for t in ("33,-214", "-14,-229.6", "-21,-267", "-14,-267", "-18,-273", "67,-256", "64,-262", "71,-262", "17,-303.6", "11,-306", "16,-310"): arv(P(t)[0], 'leque', 4.2, 4.4, cor='#9fb3ac')
for t, h, w in (("-3,-248", 7, 11), ("3,-241", 7, 8), ("-7,-255", 6, 8), ("13,-234", 6, 7), ("8,-217", 6, 9), ("-1,-219", 5, 6), ("-19,-249", 4, 5), ("54,-263", 5, 8), ("60,-266", 5, 6), ("33,-287", 5, 6), ("41,-281", 4, 4), ("48,-272", 4, 4), ("35,-275", 3, 3)): arv(P(t)[0], 'oiti', h, w)
for u in range(-300, -130, 14): arv(C(-73.5, u), 'oiti', 3.6 + (u % 3) * .5, 2.6)
for t in ("-44,-208", "-39,-215", "-26,-216", "-44,-215"): arv(P(t)[0], 'oiti', 3.8, 3.4)
z = lambda i, f: [round(trin['a'][i][k] * (1 - f) + trin['a'][i + 1][k] * f, 2) for k in (0, 1, 2)]
def fundo_do_canteiro(i, f): a, b = trin['a'], trin['b']; p = [(a[i][k] + b[i][k]) / 2 for k in (0, 1, 2)]; q = [(a[i + 1][k] + b[i + 1][k]) / 2 for k in (0, 1, 2)]; return [round(p[k] + (q[k] - p[k]) * f, 2) for k in (0, 1, 2)]
poste = lambda p, h=13: itens.append(I('poste_metal', p, h=h, na_rua=True))
for t in ("247.8,122", "243.6,98", "237.4,52", "231,22", "213,-30", "201,-55", "182,-79"): poste(P(t)[0], 11)
# (o lado leste, das fotos da rua: os postes de concreto com a fiação, o abrigo e as placas)
fios = []
for l, tx in (('PR', "2:-.9 41.4:-.8 67.6:-1.2 81.4:-1:l 95.6:-1.2:t 130.2:-1.2:t"), ('PR', "130.2:-1.2:- 170.6:3:l 184.4:.6:t 209.8:.9:l 244.6:1.4 281:-1.6:t 318.6:-.6:l"), ('PR', "318.6:-.6:- 330.2:-.6 368:-1 398.4:-1:l 414.6:-.9:t"), ('PS', "3:-1.4:- 13.6:-1.4 43.4:-1.2 75:-3.4")):
    q = []
    for x in tx.split():
        a = x.split(':'); p = em(l, float(a[0]), float(a[1])); q.append(p)
        if a[2:] != ['-']: itens.append(I('poste_trafo' if a[2:] == ['t'] else 'poste_luz' if a[2:] == ['l'] else 'poste', p, pe=False))
    fios.append({'pts': q, 'telefone': 4})
for t, x, y in (('ponto_onibus', 101.4, -1.3), ('ponto_onibus', 105.2, -1.3), ('placa_onibus', 108.3, -1.2), ('placa_pare', 283, -.7), ('placa_sentido', 161.6, -.6)): itens.append(I(t, em('PR', x, y), **({'cor': '#dfe1dc'} if t == 'ponto_onibus' else {})))
for g in (100, 140, 180, 262, 300, 340): poste(arco(53, g, g + .1)[0], 13)
for u in (-290, -250, -210, -170, -130): poste(C(-73.5, u), 11)
D = {"sobre": "O chão das ruas do Castelão, lido no satélite de perto (28/12/2026); no quadro do mapa (rumo 185).", "cor_quintal": "#a39c8c", "so_medidas": True, "tirar": Q("107,-231 170,-267 137,-247 -87,-337 -141,-176 -263,-110 -299,-112 -307,-124 -340,-140 95,-146 -99,-150 -150,184 -49,167 52,166 -190,195.5 -183,208.5 -180,219 -174,235.5 -170,249.5 -165,263.5 -8,-196 241,-287.5 231.5,-303 -300,-81 114,149 -115,148 120,243"), "trincheira": trin, "ruas": ruas, "calcadas": calcadas, "canteiros": canteiros, "remendos": [dict(g, alto=True) for g in gramado], "pintura": pintura, "itens": itens, "fios": fios}
json.dump(D, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print(len(calcadas), 'calçadas,', len(pintura), 'pinturas,', len(itens), 'itens')
# ---- os prédios do mapa: saem os que as casas medidas substituem e os que o dono mandou tirar do CFO ----
K = json.load(open(sys.argv[2])); M_ = json.loads(open(sys.argv[3]).read().split('export default ', 1)[1].strip().rstrip(';')); X = [Polygon(c['contorno']).buffer(0) for c in K.values() if c.get('contorno') and not c['formato'].get('vazio')]
CFO = Polygon(Q("-320,-60 -60,-228 -44,-262 -60,-312 -90,-345 -420,-345 -420,-60")); FAIXA = Polygon(Q("290,205 292,40 292,-60 250,-128 232,-206 228,-222 300,-222 300,-345 100,-345 90,-262 140,-180 200,-100 240,0 262,130 272,205")); n = 0
for i, p in enumerate(M_['predios']):
    if len(p['pts']) < 3 or p['tipo'] == 'stadium': continue
    q = Polygon(p['pts']).buffer(0); a = sum(q.intersection(x).area for x in X)
    if a > .12 * q.area or a > 25 or CFO.contains(q.centroid) or FAIXA.contains(q.centroid): K[str(i)] = {'fora': True}; n += 1
json.dump(K, open(sys.argv[2], 'w'), ensure_ascii=False); print(n, 'prédios do mapa fora')

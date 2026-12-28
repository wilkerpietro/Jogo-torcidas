"""O chão do Barradão pelo satélite de 7 cm: a Avenida Artêmio Castro Valente, a única rua que encosta no estádio, com o trevo do oeste. As medidas são do quadro
do levantamento; `M` leva pro quadro da ficha (o `andar_tudo` de estadio-barradao.aproximar.json). O quarteirão do estádio é da sessão dos estádios."""
import json, math, sys
P = lambda t: [[float(x) for x in p.split(',')] for p in t.split()]
M = lambda t: [[round(x - 1, 1), round(y + 6.3, 1)] for x, y in (P(t) if isinstance(t, str) else t)]
def liso(pts, k=2):
    for _ in range(k):
        n = [pts[0]]
        for a, b in zip(pts, pts[1:]): n += [[a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]]
        pts = n + [pts[-1]]
    return [[round(x, 1), round(y, 1)] for x, y in pts]
def desl(pts, d): return [[round(p[0] - d * (b[1] - a[1]) / (math.dist(a, b) or 1), 2), round(p[1] + d * (b[0] - a[0]) / (math.dist(a, b) or 1), 2)] for i, p in enumerate(pts) for a, b in [(pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)])]]
T = lambda piso, ate=None, **k: dict({'piso': piso}, **({'ate': ate} if ate is not None else {}), **k)
I = lambda t, p, **k: dict(t=t, u=p[0], v=p[1], **k)
CC, CL = '#b3ada0', '#c0b8a8'
c = lambda nome, fio, tr=None, **k: dict({'nome': nome, 'fio': fio, 'trechos': tr or [T('cimento_velho', cor=CC, mato=.3)]}, **k)
# ---- as beiras ----
N1 = liso(M('-149,-178.6 -140,-175.4 -130,-172 -110,-168 -90,-161.5 -70,-156.5 -50,-152.5 -30,-149.8 -10,-149 10,-149.6 30,-152 45,-156 60,-162 75,-168 88,-173 100,-177.6 120,-186 150,-200 180,-213.4 205,-225.4 213,-228'), 1)
N2 = liso(M('220,-230.6 235,-232 250,-232.4 300,-231'), 1)
SU = liso(M('-160,-276 -150,-257 -140,-240 -130,-226 -120,-214 -110,-204 -100,-197 -85,-187 -70,-180 -50,-174.6 -30,-169.4 -10,-167.8 10,-168.2 30,-171.4 50,-177 65,-182 80,-189 100,-198.4 120,-208 150,-221.6 180,-235.4 205,-247 220,-250.6 250,-252.4 300,-251'), 1)
ME = liso(M('-108,-183 -90,-176 -75,-169.6 -60,-164 -40,-159 -20,-156.8 0,-156.4 20,-158.4 35,-162 60,-169.5 80,-177 100,-185.5 125,-195.6 150,-205 175,-215.4 200,-226 220,-234 240,-239.6 260,-241.4 300,-240.6'), 1)
calcadas = [c('Artêmio Castro Valente, do lado do estádio (provisória)', N1, [T('cimento', cor=CL, mato=.1)], larg=2.8, fundo=0), c('Artêmio Castro Valente, depois da entrada do estacionamento', N2, [T('cimento', cor=CL, mato=.1)], larg=2.8, fundo=0),
 c('Artêmio Castro Valente, do lado da mata', SU, larg=2.6, fundo=9, piso_fundo='grama', cor_fundo='#5f7f45'),
 c('O trevo, a beira da mata', liso(M('-330,-165 -300,-176 -270,-186.6 -250,-187.4 -222,-187.4 -212,-190 -209.4,-200 -208,-212 -200,-225 -190,-232 -180,-240 -172,-254'), 1), larg=1.6, fundo=6, piso_fundo='grama', cor_fundo='#5f7f45'),
 c('O trevo, o muro do centro de treinamento (provisória)', liso(M('-290,-152 -276,-150.6 -246,-151.6 -240,-148 -236,-142'), 1), larg=1.4, fundo=0), c('O trevo, a beira do talude (provisória)', liso(M('-224,-142 -221,-149 -214,-154 -200,-155 -180,-154.4 -166,-153 -158,-154.6 -152,-160 -148.6,-168 -149,-178.6'), 1), larg=1.6, fundo=0)]
# ---- as pistas ----
R = lambda e, w, **k: dict({'eixo': e, 'larg': w}, **k)
norte = liso(M('-158,-180.6 -146,-181 -130,-175.6 -110,-171.6 -90,-165.6 -70,-160.6 -50,-156.6 -30,-153.6 -10,-152.6 10,-153.2 30,-156 45,-160 60,-165.8 80,-173.6 100,-181.6 125,-192.4 150,-203 175,-213.6 200,-224.4 220,-232.6 240,-236 260,-236.8 300,-235.8'), 1)
sul = liso(M('-166,-280 -156,-262 -146,-245 -136,-230 -126,-216.6 -114,-203.4 -100,-192.6 -85,-183 -70,-176 -50,-169.6 -30,-164.6 -10,-162.6 10,-163 30,-166 50,-171.6 65,-176.4 80,-182.6 100,-191.6 125,-203 150,-213.6 175,-225.2 200,-236.6 220,-242.6 240,-246.4 260,-247 300,-246'), 1)
desce = liso(M('-108,-184.6 -118,-194 -128,-206 -138,-222 -150,-243 -160,-262 -170,-282'), 1)
ruas = {'Avenida Artêmio Castro Valente': [R(norte, 10.4), R(sul, 12), R(desce, 6.4), R(liso(M('-330,-160 -300,-171.6 -275,-181 -250,-183.2 -200,-182.6 -170,-182.6 -154,-181.6'), 1), 8.6)],
 'A alça do trevo': [R(liso(M('-152,-178 -151,-166 -157,-158.4 -168,-156.8 -200,-157.4 -230,-156 -265,-155 -279,-157.6 -286,-165 -284,-174 -276,-180'), 1), 7), R(liso(M('-222,-183.6 -209,-189 -205.6,-200 -204,-211 -196,-222 -184,-233.6 -174,-244 -160,-246 -148,-240'), 1), 6.4), R(liso(M('-154,-182 -147,-188 -142,-196 -138.6,-206 -140,-220'), 1), 6.6), R(M('-231,-156 -231,-141'), 9)],
 'A entrada do Barradão': [R(M('91,-170 97,-152 104,-134 112,-116 122,-90'), 8.6)]}
G = lambda pol, k=1, piso='grama', cor='#6d8a4c': {'pol': liso(M(pol) + M(pol)[:1], k)[:-1], 'piso': piso, 'cor': cor, 'cor_fio': 'cimento'}
def fita(a, b, w): e = [p for p in ME if a - 1 <= p[0] <= b - 1]; return desl(e, w / 2) + desl(e, -w / 2)[::-1]
canteiros = [{'pol': fita(-88, 58, 1.7), 'piso': 'grama', 'cor': '#75865a', 'cor_fio': 'cimento'}, {'pol': fita(67, 217, 1.8), 'piso': 'grama', 'cor': '#75865a', 'cor_fio': 'cimento'}, {'pol': fita(226, 300, 1.6), 'piso': 'grama', 'cor': '#75865a', 'cor_fio': 'cimento'},
 G('-114,-177.4 -90,-172.4 -76,-168.6 -84,-174 -98,-181.4 -110,-187.4 -118,-187 -120,-182', 1), G('-278,-163 -270,-160 -200,-161.6 -164,-160.6 -155,-164 -154.6,-171 -158,-176.4 -180,-177.6 -240,-178 -262,-176 -276,-170', 1),
 G('-203,-189.6 -190,-187.6 -164,-187.4 -152,-190.6 -144.6,-198 -142,-210 -143,-226 -150,-237 -160,-241.4 -174,-240 -186,-229.6 -197,-218 -201.6,-206', 1), G('-141,-183.6 -128,-179.6 -122,-181 -121,-188 -129,-196.6 -134.6,-203 -138,-192', 1),
 G('-121.6,-178.6 -112,-178.4 -110.6,-184.4 -114,-188 -121,-187 -123.6,-182.4', 1, 'ladrilho_vermelho', '#a3705c'), G('-150,-171.6 -145,-170.4 -146.6,-175.8 -150.4,-176.6', 0, 'cimento', CL)]
# ---- a tinta ----
tr = lambda pts, cor=None: dict({'t': 'tracejada_branca', 'pts': pts, 'w': .13, 'traco': 3, 'vao': 5}, **({'cor': cor} if cor else {}))
ln = lambda pts, w=.13, cor=None: dict({'t': 'branca', 'pts': pts, 'w': w}, **({'cor': cor} if cor else {}))
def fx(a, b, n, larg):
    p, q = M(a)[0], M(b)[0]; d = math.dist(p, q); return {'t': 'faixa_pedestre', 'de': p, 'ate': q, 'n': n, 'larg': larg, 'w': .42, 'barra': [round((q[1] - p[1]) / d, 3), round(-(q[0] - p[0]) / d, 3)]}
pintura = [tr(norte[4:]), tr(desl(sul, 1.2)[2:]), ln(desl(norte, 4)[4:], .12), ln(desl(sul, -4.8)[2:], .12), tr(ruas['Avenida Artêmio Castro Valente'][3]['eixo'], '#c9a24a'),
 fx('-124.6,-171.4', '-122,-177.4', 6, 4), fx('-117.6,-191', '-109.6,-203', 12, 4), fx('65.4,-163.4', '58.4,-178.6', 15, 4.6), fx('224,-230.6', '219,-250', 17, 4.6), ln(M('70.6,-165 67.6,-171.6'), .4), ln(M('57.4,-170 55,-177.6'), .4), ln(M('-120.6,-170.6 -118.4,-176.6'), .4), ln(M('-120,-196.6 -112.6,-206.8'), .4), ln(M('229,-231.4 227.4,-239'), .4), ln(M('216.4,-241 214.4,-248.6'), .4),
 {'t': 'zebrado', 'pol': M('-109,-187.4 -90,-180 -92,-182.4 -109,-190.4 -117,-196 -128,-212 -135,-225 -133,-226 -124,-211 -114,-197'), 'giro': 100, 'passo': 1.8, 'w': .3}]
# ---- as árvores e os postes ----
itens = []
def arv(l, de='oiti', h=8, w=8):
    for i, p in enumerate(l): itens.append(I('planta', p, de=de, h=round(h * (.84 + .08 * ((i * 7) % 5)), 1), w=round(w * (.84 + .08 * ((i * 3) % 5)), 1), na_rua=True))
B = desl(SU, -8); arv([p for i, p in enumerate(B[8:-6]) if i % 2 == 0], h=9, w=10); arv([p for i, p in enumerate(desl(SU, -15)[8:-6]) if i % 2 == 1], h=11, w=12)
arv(M('-137,-184 -131,-183 -134,-190 -129,-188'), h=9, w=9); arv(M('-197,-194 -190,-196 -181,-191 -167,-194 -160,-192 -152,-196 -148,-204 -176,-204 -168,-212 -190,-214 -180,-222 -166,-224 -150,-218 -174,-233 -160,-234'), h=8, w=8)
arv(M('-274,-168 -218,-168 -224,-172'), h=5, w=6); arv(M('-243,-192 -232,-193 -222,-194 -215,-200 -226,-204 -240,-201 -252,-198 -262,-193 -214,-212 -206,-224'), h=9, w=10); arv(M('-186,-150 -176,-150 -166,-150 -156,-152'), h=6, w=7)
for i, p in enumerate(ME[14:-6]):
    if i % 3 == 0: itens.append(I('poste_metal', p, h=12, na_rua=True))
for i, p in enumerate(desl(SU, -1)[6:-6]):
    if i % 4 == 2: itens.append(I('poste_luz', p, h=8.6))
S = {'sobre': 'O chão da avenida do Barradão, lido no satélite de perto (28/12/2026); no quadro da ficha.', 'cor_quintal': '#8f8a78', 'so_medidas': True, 'ruas': ruas, 'calcadas': calcadas, 'canteiros': canteiros, 'pintura': pintura, 'itens': itens, 'fios': [],
 'tirar': M('-207,-195 -205,-185 -140,-190 -114,-195 -95,-179 -120,-240 -170,-319 -166,-311 250,-237 -168,-274 -222,-151 -232,-141 92,-164')}
json.dump(S, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print(len(calcadas), 'calçadas,', len(pintura), 'pinturas,', len(itens), 'itens')

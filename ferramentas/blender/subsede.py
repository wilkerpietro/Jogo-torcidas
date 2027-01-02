"""
A SUBSEDE DA TORCIDA (o Blender, 23/12/2026)

    blender -b --factory-startup --python ferramentas/blender/subsede.py -- 3 SAIDA/

Vem de dois lugares: a subsede do mapa 3D (casas3d.js, `subsedeTorcida`: "o
tamanho de uma casa comum, com dois compartimentos apenas (barzinho embutido e
pátio)", o telhado de metal nas treliças, o nome na platibanda, SUBSEDE e a
cidade embaixo) e a foto da cena (o balcão de granito em L no fundo, o telão, as
mesas encostadas nas paredes, os surdos). Fica no meio do quarteirão, com um
beco do lado — o bar é na esquina.

O TAMANHO É O NÍVEL, como no bar (a filial vai do 1 ao 3):

  1 — A CASA: 11 × 13 m, uma porta de enrolar, o pátio e o barzinho.
  2 — A SEDE DO BAIRRO: 15 × 17 m, duas portas, a porta do beco, a sala do
      material (as faixas, os bambus, os surdos), a sinuca.
  3 — O GALPÃO: 21 × 20 m, o palco, a frente de sobrado com a diretoria em cima.

Quem ataca vem pela rua, da direita; quem defende está no pátio e na porta. O
que é da cena de dentro (o teto que some, a parede da torcida) está em bar.py e
interior.py.
"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import base as B
import pecas as P
import panos as PN
import interior
from pecas import Quadro
from quarteirao import Bairro

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['3', '.']
VAR, SAIDA = args[0], args[1]
os.makedirs(SAIDA, exist_ok=True)
CFG = {      # x1, y0: o prédio; px: onde o pátio acaba (dali pra direita, a sala do material); bx: onde o barzinho acaba
    '1': dict(semente=41, tipos={'terrea': 0.4, 'grade': 0.26, 'muro': 0.2, 'sobrado': 0.14}, x1=57.0, y0=39.4, px=56.9, bx=54.2, frente=[(47.4, 52.0)], lado=None,
              mesas=[(55.8, 45.4), (55.8, 48.3), (47.3, 45.2)], mural=3.6),
    '2': dict(semente=52, tipos={'terrea': 0.28, 'grade': 0.2, 'sobrado': 0.26, 'tijolo': 0.16, 'comercio': 0.1}, x1=61.4, y0=35.6, px=57.2, bx=57.2, frente=[(47.2, 50.9), (52.5, 56.2)], lado=(43.2, 46.0),
              mesas=[(56.0, 41.6), (47.4, 41.4), (47.4, 48.4), (56.0, 50.2)], sinuca=(53.0, 41.6), mural=4.6),
    '3': dict(semente=63, tipos={'comercio': 0.34, 'sobrado': 0.3, 'terrea': 0.16, 'tijolo': 0.2}, x1=67.0, y0=32.2, px=62.4, bx=62.4, frente=[(47.6, 52.4), (54.8, 59.6)], lado=(40.6, 44.2),
              mesas=[(47.4, 38.0), (51.0, 37.7), (47.4, 46.6), (47.4, 49.8), (61.2, 49.6)], sinuca=(55.6, 38.4), palco=(58.9, 39.6, 46.8), mural=5.6),
}[VAR]
NIVEL = int(VAR)
rnd = random.Random(CFG['semente']); random.seed(CFG['semente'])

B.limpar()
T = B.gerar_texturas(CFG['semente'])
MAT = B.Materiais(T)
M = P.materiais_padrao(MAT); interior.materiais(MAT, T, M)
K = B.Construtor(MAT)
Y = lambda yb: -yb
W, H, F, HC = B.W, B.H, 45.0, 0.15
Z = HC + 0.03
NY, EX, SY = (8.0, 15.0), (89.0, 97.0), (56.0, 65.0)         # a rua de trás, a transversal, a rua da frente
BC = (42.6, 46.0)                                            # o beco
X0, X1, Y0, Y1 = BC[1], CFG['x1'], CFG['y0'], SY[0] - 3.6    # o prédio
PX, BX, YB = CFG['px'], CFG['bx'], CFG['y0'] + 3.6           # o pátio vai de X0 a PX, de YB a Y1; o balcão acaba em YB
E, PE = 0.2, 3.6
SALA = X1 - PX > 1
I = interior.Interior(K, MAT, M, HC, E, PE); ret, cx, bloq, subir, teto, parede_x, parede_y = I.ret, I.cx, I.bloq, I.subir, I.teto, I.parede_x, I.parede_y

# ---------------------------------------------------------------------
# o chão e o bairro em volta
# ---------------------------------------------------------------------
ret(-F, W + F, -F, H + F, 0.0, M['asfalto'])
nomes = ['MERCADINHO', 'SALÃO', 'AÇAÍ', 'DEPÓSITO', 'PADARIA', 'BORRACHARIA', 'BAZAR', 'IGREJA', 'FARMÁCIA', 'LANCHONETE', 'OFICINA', 'GÁS', 'RAÇÕES', 'XEROX']
BA = Bairro(K, M, rnd, CFG['tipos'], favela=NIVEL == 2, HC=HC, nomes=nomes, branco=0.25)
BA.quadra(-F, EX[0], -F, NY[0], 's'); BA.quadra(EX[1], W + F, -F, NY[0], 'sw')
BA.quadra(EX[1], W + F, NY[1], SY[0], 'nws'); BA.quadra(EX[1], W + F, SY[1], H + F, 'nw'); BA.quadra(-F, EX[0], SY[1], H + F, 'ne')
QX = EX[0] - 2.5                                             # a beira das casas na transversal
cx(-F, EX[0], NY[1], SY[0], 0, HC, M['meiofio'], mats={'topo': M['calcada']}); K.piso([(-F, Y(NY[1])), (EX[0], Y(NY[1])), (EX[0], Y(SY[0])), (-F, Y(SY[0]))], HC)
NC = NY[1] + 2.5
ret(BC[0], BC[1], NC, Y1, HC + 0.004, M['concreto'])
bloq(-F, BC[0], NC, Y1, 3.0); bloq(X0, QX, NC, Y0, 3.0); bloq(X1, QX, Y0 - 1, Y1, 3.0)
BA.fileira((-F, Y(Y1)), (BC[0], Y(Y1)), (0, -1), 9.0, 11.0); BA.fileira((X1 + 0.1, Y(Y1)), (QX, Y(Y1)), (0, -1), 9.0, 11.0)
BA.fileira((-F, Y(NC)), (BC[0], Y(NC)), (0, 1), 9.0, 10.0); BA.fileira((X0, Y(NC)), (QX, Y(NC)), (0, 1), 9.0, 10.0)
BA.fileira((QX, Y(NC + 10.2)), (QX, Y(Y1 - 11.2)), (1, 0), 8.0, 9.0)
BA.miolo(-F, BC[0], NC + 10.2, Y1 - 11.2); BA.miolo(X0, X1, NC + 10.2, Y0); BA.miolo(X1 + 0.1, QX - 9.2, NC + 10.2, Y1 - 11.2)
for y in (SY, NY):
    m = (y[0] + y[1]) / 2
    for x in range(-40, 160, 5):
        if not (EX[0] - 6 < x < EX[1] + 5): ret(x, x + 2.4, m - 0.06, m + 0.06, 0.012, M['faixa_am'])
for k in range(8): ret(EX[0] - 4.0, EX[0] - 1.2, SY[0] + 0.7 + k * 1.05, SY[0] + 1.2 + k * 1.05, 0.012, M['faixa'])

# ---------------------------------------------------------------------
# A SUBSEDE
# ---------------------------------------------------------------------
PF, PL = CFG['frente'], CFG['lado']
PIL = [(a[1] + b[0]) / 2 for a, b in zip(PF, PF[1:])]
MX, MY = (X0 + PX) / 2, (YB + Y1) / 2 + 0.3
# o piso pintado: o claro no meio, a moldura e a linha na cor escura (as mesmas tintas do xadrez do bar)
ret(X0, PX, YB, Y1, Z - 0.012, M['xadrez_cl'])
for a, b, c, d in ((X0, PX, YB, YB + 0.9), (X0, PX, Y1 - 0.9, Y1), (X0, X0 + 0.9, YB, Y1), (PX - 0.9, PX, YB, Y1),
                   (X0 + 1.3, PX - 1.3, YB + 1.3, YB + 1.45), (X0 + 1.3, PX - 1.3, Y1 - 1.45, Y1 - 1.3), (X0 + 1.3, X0 + 1.45, YB + 1.3, Y1 - 1.3), (PX - 1.45, PX - 1.3, YB + 1.3, Y1 - 1.3)): ret(a, b, c, d, Z, M['xadrez_es'])
ret(X0, X1, Y0, YB, Z - 0.006, M['azulejo'])
if SALA: ret(PX, X1, YB, Y1, Z - 0.006, M['concreto'])
PN.pintura_no_chao(K, M, MX, Y(MY), Z + 0.012, CFG['mural'])
# as paredes
D = dict(fora='parede_dentro')
parede_x(X0 + E, X1 - E, Y1 - E / 2, PF, hp=2.75)
parede_y(X0 + E / 2, Y0, Y1, [PL] if PL else [], hp=2.75)
parede_x(X0 + E, X1 - E, Y0 + E / 2, **D)
parede_y(X1 - E / 2, Y0, Y1, fora='cru', lado=1)
bloq(X0, X1, Y0 - 0.3, YB + 0.1, 1.1)
if SALA:
    parede_y(PX, Y0 + E, Y1 - E, [(YB + 1.0, YB + 2.0)], fora='parede_dentro', dentro='cru', hp=2.2)
    parede_x(PX + E / 2, X1 - E, YB, fora='cru', dentro='azulejo'); bloq(PX, X1, Y0, Y1, 3.0)
else:
    parede_y(BX, Y0 + E, YB, fora='parede_dentro', dentro='azulejo'); parede_x(BX + E / 2, X1 - E, YB, **D, dentro='azulejo')
    P.porta(Quadro(K, BX, Y(YB + E / 2), 0.0, HC), M, 1.5); Quadro(K, BX, Y(YB + E / 2), 0.0, HC).texto('WC', 1.5, -0.08, 2.3, 0.18, M['preto'], 0.01)
WC = [(PX + 0.9, Y0 + 0.9), (X1 - 1.1, Y0 + 0.9)] if SALA else [(BX + 0.8, Y0 + 0.9)]
for x, y in WC:
    K.cilindro(x, Y(y), Z, 0.2, 0.4, M['branco'], lados=10); cx(x - 0.22, x + 0.22, y - 0.7, y - 0.45, Z, Z + 0.8, M['branco'])
if SALA: parede_y((PX + X1) / 2, Y0 + E, YB - E / 2, fora='azulejo', dentro='azulejo')
# o barzinho: a mureta de azulejo com o tampo de granito em L, a prateleira, o telão, a cervejeira, o freezer
B0 = X0 + 2.4
for a, b, c, d in ((B0, BX - E / 2, YB - 0.6, YB), (B0, B0 + 0.6, YB - 1.6, YB - 0.6), (X0 + E, X0 + 1.1, YB - 0.6, YB)):
    cx(a, b, c, d, Z, Z + 1.05, M['torcida1'], mats={'topo': M['granito']}); cx(a - 0.06, b, c - 0.05, d + 0.08, Z + 1.05, Z + 1.11, M['granito'])
for x in range(int(B0) + 1, int(BX), 2): cx(x, x + 0.26, YB - 0.42, YB - 0.16, Z + 1.11, Z + 1.24, rnd.choice([M['plastico_br'], M['inox'], M['plastico_vm']]))
cx(BX - 1.2, BX - 0.75, YB - 0.5, YB - 0.1, Z + 1.11, Z + 1.4, M['preto'])
QF = Quadro(K, X0, Y(Y0 + E), 0.0, HC); L = BX - X0; TX = L * 0.42
cx(X0 + TX - 1.35, X0 + TX + 1.35, Y0 + E, Y0 + E + 0.1, Z + 1.95, Z + 3.45, M['preto']); ty = Y(Y0 + E + 0.11)
K.quad((X0 + TX - 1.27, ty, Z + 2.03), (X0 + TX + 1.27, ty, Z + 2.03), (X0 + TX + 1.27, ty, Z + 3.37), (X0 + TX - 1.27, ty, Z + 3.37), M['tv'])
cx(X0 + TX - 0.02, X0 + TX + 0.02, Y0 + E + 0.112, Y0 + E + 0.116, Z + 2.03, Z + 3.37, M['branco'])
for z in (0.9, 1.3, 1.7):
    QF.caixa(TX, -0.16, z, 3.0, 0.3, 0.04, M['madeira']); x = TX - 1.4
    while x < TX + 1.4:
        QF.cilindro(x, -0.16, z + 0.04, 0.045, 0.24, rnd.choice([M['cerveja'], M['cerveja'], M['lona_vd'], M['vidro_cl'], M['amarelo']]), lados=6, r2=0.03); x += rnd.uniform(0.13, 0.24)
QF.caixa(TX + 2.2, -0.4, 0.03, 0.8, 0.7, 1.95, M['branco'], mats={'frente': M['vidro_cl']})
QF.caixa(L - 1.1, -0.45, 0.03, 1.5, 0.75, 0.9, M['branco']); QF.caixa(L - 1.1, -0.84, 0.45, 1.2, 0.02, 0.24, M['vermelho'])
if NIVEL > 1: PN.faixa(QF, M, min(L - 2.6, TX + 5.3), 3.1, min(4.6, L - TX - 3.6), 1, corda=0.1)

# ---------------------------------------------------------------------
# a cara da torcida: as paredes do pátio, a frente, o beco
# ---------------------------------------------------------------------
QO = Quadro(K, X0 + E, Y(Y1 - E), math.pi / 2, HC)                             # a parede do beco, por dentro
QD = Quadro(K, PX - E / 2, Y(YB), -math.pi / 2, HC)                              # a parede da direita
comp = Y1 - E - YB
if PL:
    a, b = Y1 - E - PL[1], PL[0] - YB
    PN.bandeira(QO, M, a / 2, 3.2, min(2.4, a - 0.5)); PN.bandeira(QO, M, comp - b / 2, 3.2, min(2.4, b - 0.4), 'listrada')
else:
    PN.pintura(QO, M, comp / 2 + 0.4, 0.75, 2.5, 2.5, 'mural'); PN.bandeira(QO, M, 1.6, 3.2, 1.7, 'listrada'); PN.bandeira(QO, M, comp - 0.9, 3.2, 1.5)
if NIVEL == 1:
    PN.faixa(QD, M, comp / 2, 3.35, 6.6, 0, corda=0.3)
    for i in range(5): PN.camisa(QD, M, 1.6 + i * 1.3, 2.3, 'bandeira' if i % 2 else 'listrada')
elif NIVEL == 2:
    PN.faixa(QD, M, 6.6, 3.35, 6.0, 0, corda=0.2); PN.pintura(QD, M, 6.6, 0.55, 1.9, 1.9, 'mural')
    for x in (3.3, 4.4, 8.8, 9.9): PN.camisa(QD, M, x, 2.2, 'listrada')
else:
    PN.faixa(QD, M, 7.6, 3.35, 8.4, 0, corda=0.2); PN.trofeus(QD, M, 14.2, 1.4, 5); PN.bandeira(QD, M, 14.2, 3.2, 1.5)
QI = Quadro(K, PX, Y(Y1 - E), math.pi, HC)                                       # a frente, por dentro
for x in PIL: PN.bandeira(QI, M, PX - x, 3.1, min(1.9, PF[1][0] - PF[0][1] - 0.1), 'listrada')
if NIVEL == 1: PN.bandeira(QI, M, (PX - PF[0][1]) / 2, 3.1, 2.3, 'listrada')
QR = Quadro(K, X0, Y(Y1), 0.0, HC)                                               # a fachada
fim = PF[-1][1] - X0; LF = X1 - X0
if LF - fim > 2.4: PN.pintura(QR, M, (fim + LF) / 2, 0.6, min(2.7, LF - fim - 0.9), min(2.7, LF - fim - 0.9), 'mural', y=-0.02)
for x in [0.55] + [p - X0 for p in PIL] + [fim + 0.45]: PN.mastro(QR, M, x, 2.95, comp=2.1, lado=1.2, cel='listrada' if x > 1 and x < fim else 'bandeira')
QL = Quadro(K, X0, Y(Y0), -math.pi / 2, HC)                                      # o muro do beco: o nome, o escudo, o risco
lb = (PL[0] if PL else Y1) - Y0; wn = min(7.4, lb - 0.8)
PN.pintura(QL, M, lb / 2, 1.5, wn, wn / 8, 'nome'); P.pichar(QL, M, 2.4, 0.62, 3.0, 0.7, 1); P.pichar(QL, M, lb - 1.6, 0.6, 2.0, 0.5, 3)
if PL: PN.pintura(QL, M, (PL[1] + Y1) / 2 - Y0, 0.7, 2.2, 2.2, 'mural')

# o que tem no pátio: as mesas encostadas, os surdos, a sinuca, a churrasqueira de tambor
for x, y in CFG['mesas']: subir(Z, P.mesa_de_bar, K, M, x, Y(y), rnd, 3)
def bateria(x, y, z, dx, dy, n=3):
    for k in range(n): PN.surdo(K, M, x + dx * k, Y(y + dy * k), z, r=0.36 - 0.04 * k, h=0.62 - 0.07 * k)
if NIVEL == 1:
    bateria(PX - 0.8, Y1 - 0.8, Z, -0.8, 0.0); bloq(PX - 3.0, PX, Y1 - 1.3, Y1, 0.9); PN.bambus(K, M, X0 + 0.9, Y(Y1 - 0.45), Z, 4)
for x, y, n in ((X0 + 0.5, YB + 0.5, 4), (X0 + 0.5, YB + 0.95, 2), (PX - 0.6, YB + 0.5, 3)): subir(Z, P.engradados, K, M, x, Y(y), n)
if CFG.get('sinuca'):
    sx, sy = CFG['sinuca']
    cx(sx - 1.15, sx + 1.15, sy - 0.65, sy + 0.65, Z + 0.55, Z + 0.85, M['balcao']); cx(sx - 1.0, sx + 1.0, sy - 0.5, sy + 0.5, Z + 0.85, Z + 0.86, M['feltro'])
    for a in (-0.95, 0.95):
        for b in (-0.45, 0.45): cx(sx + a - 0.07, sx + a + 0.07, sy + b - 0.07, sy + b + 0.07, Z, Z + 0.55, M['balcao'])
    for k in range(9): K.cilindro(sx - 0.7 + rnd.random() * 1.4, Y(sy - 0.35 + rnd.random() * 0.7), Z + 0.86, 0.035, 0.05, rnd.choice([M['branco'], M['vermelho'], M['amarelo'], M['preto']]), lados=6)
    bloq(sx - 1.15, sx + 1.15, sy - 0.65, sy + 0.65, 0.9)
if CFG.get('palco'):
    # o palco encostado na parede da direita: o tablado, a bateria, as caixas, os microfones
    a, y0, y1 = CFG['palco']; b = PX - E / 2; zp = Z + 0.5
    cx(a, b, y0, y1, Z, zp, M['torcida1'], mats={'topo': M['madeira']}); cx(a - 0.03, a + 0.03, y0, y1, zp - 0.1, zp + 0.01, M['torcida2']); bloq(a, b, y0, y1, 0.9)
    PN.faixa(Quadro(K, a, Y(y0), -math.pi / 2, 0.0), M, (y1 - y0) / 2, zp - 0.06, 3.0, 2, corda=1.0, y=-0.04, prega=0.015)
    bateria(b - 0.9, y0 + 2.0, zp, 0.0, 0.9, 4)
    for y in (y0 + 0.45, y1 - 0.45):
        cx(b - 0.95, b - 0.35, y - 0.32, y + 0.32, zp, zp + 1.5, M['preto'])
        for z, r in ((0.45, 0.24), (1.1, 0.16)): K.tubo((b - 0.95, Y(y), zp + z), (b - 0.97, Y(y), zp + z), r, M['escuro'], 10)
    for y in (y0 + 2.0, (y0 + y1) / 2, y1 - 2.0):
        K.cilindro(a + 0.5, Y(y), zp, 0.14, 0.03, M['ferro'], lados=8); K.tubo((a + 0.5, Y(y), zp), (a + 0.5, Y(y), zp + 1.3), 0.014, M['ferro'], 5); K.tubo((a + 0.5, Y(y), zp + 1.28), (a + 0.33, Y(y), zp + 1.36), 0.028, M['preto'], 6)
if SALA:
    # A SALA DO MATERIAL: a prateleira dos panos dobrados, os bambus, os surdos, a faixa sendo pintada no chão, a mesa da costura
    s0, s1 = PX + E / 2, X1 - E; ys = YB + 2.6; ym = Y1 - 3.4
    for z in (0.1, 0.65, 1.2, 1.75, 2.3):
        cx(s1 - 0.6, s1, ys, Y1 - 0.5, Z + z, Z + z + 0.04, M['madeira']); y = ys + 0.15
        while y < Y1 - 1.1:
            w = rnd.uniform(0.4, 0.7); cx(s1 - 0.52, s1 - 0.08, y, y + w, Z + z + 0.04, Z + z + rnd.uniform(0.16, 0.4), M[rnd.choice(['torcida1', 'torcida2', 'torcida1', 'branco'])]); y += w + rnd.uniform(0.05, 0.3)
    for y in (ys, (ys + Y1) / 2, Y1 - 0.5): cx(s1 - 0.6, s1, y - 0.03, y + 0.03, Z, Z + 2.6, M['madeira'])
    K.quad((s0 + 0.35, Y(ym), Z + 0.02), (s0 + 0.35 + 0.62 * (1 if NIVEL == 2 else 1.1), Y(ym), Z + 0.02), (s0 + 0.35 + 0.62 * (1 if NIVEL == 2 else 1.1), Y(ym - 5.0), Z + 0.02), (s0 + 0.35, Y(ym - 5.0), Z + 0.02), M['panos'], uv=[PN.uv('faixa2', 0, 1), PN.uv('faixa2', 0, 0), PN.uv('faixa2', 1, 0), PN.uv('faixa2', 1, 1)])
    for k in range(5): K.cilindro(s0 + 1.35, Y(ym - 0.4 - k * 0.8), Z, 0.12, 0.2, M[('torcida1', 'torcida2', 'aluminio', 'torcida1', 'aluminio')[k]], lados=10)
    bateria(s0 + 0.6, Y1 - 2.2, Z, 0.0, 0.8, 2); PN.bambus(K, M, s0 + 0.7, Y(YB + 0.4), Z, 5)
    cx(s1 - 1.9, s1 - 0.8, YB + 0.4, YB + 1.1, Z + 0.7, Z + 0.76, M['madeira']); cx(s1 - 1.8, s1 - 0.9, YB + 0.5, YB + 1.0, Z, Z + 0.7, M['balcao']); cx(s1 - 1.55, s1 - 1.15, YB + 0.6, YB + 0.8, Z + 0.76, Z + 1.06, M['preto'])
for x, z in ((X0, 3.4), ((X0 + X1) / 2, 3.6), (X1, 3.4)):
    for k in (-1, 1): PN.bandeirinhas(K, M, (x, Y(Y1), z), (x + 5.5 * k, Y(65.6), 6.2))
PN.bandeirinhas(K, M, (X0, Y(Y0 + 3), 3.3), (BC[0], Y(Y0 + 4.5), 3.3)); PN.bandeirinhas(K, M, (X0, Y(Y1 - 3), 3.3), (BC[0], Y(Y1 - 1), 3.3))

# por cima: o telhado de metal nas treliças, a platibanda com o nome, a frente de sobrado no nível 3
def por_cima():
    z = HC + PE; FD = 4.4 if NIVEL == 3 else 0.25                                # até onde a frente entra
    zf, zt = z + 0.75, z + 0.2
    ye = Y1 - FD
    K.quad((X0 - 0.1, Y(ye), zf), (X1 + 0.1, Y(ye), zf), (X1 + 0.1, Y(Y0 - 0.3), zt), (X0 - 0.1, Y(Y0 - 0.3), zt), M['fibro'])
    mx = (X0 + PX) / 2; alt = lambda y: zt + (zf - zt) * (y - Y0) / (ye - Y0)
    for k in (-1, 1): K.quad((mx + k * 2.6 - 0.5, Y(ye - 0.6), alt(ye - 0.6) + 0.03), (mx + k * 2.6 + 0.5, Y(ye - 0.6), alt(ye - 0.6) + 0.03), (mx + k * 2.6 + 0.5, Y(Y0 + 0.6), alt(Y0 + 0.6) + 0.03), (mx + k * 2.6 - 0.5, Y(Y0 + 0.6), alt(Y0 + 0.6) + 0.03), M['vidro_cl'])
    n = max(3, round((ye - Y0) / 3.2))
    for i in range(1, n):
        y = Y0 + (ye - Y0) * i / n; a = alt(y) - 0.08
        for zz in (a - 0.06, a - 0.5): cx(X0 + E, X1 - E, y - 0.04, y + 0.04, zz, zz + 0.06, M['ferro'])
        x = X0 + 0.6
        while x < X1 - 0.6: K.tubo((x, Y(y), a - 0.46), (x + 0.45, Y(y), a - 0.04), 0.02, M['ferro'], 4); x += 0.9
        K.tubo((mx, Y(y), a - 0.5), (mx, Y(y), a - 0.9), 0.01, M['preto'], 3); K.cilindro(mx, Y(y), a - 1.05, 0.2, 0.15, M['branco'], lados=10, r2=0.05)
    for a, b in ((X0, X0 + E), (X1 - E, X1)): K.face([(a, Y(ye), z), (a, Y(Y0), z), (a, Y(Y0), zt + 0.25), (a, Y(ye), zf + 0.25)], M['torcida1']); K.face([(b, Y(ye), z), (b, Y(Y0), z), (b, Y(Y0), zt + 0.25), (b, Y(ye), zf + 0.25)], M['torcida1'])
    if NIVEL == 3:
        ha = 2.9; cx(X0, X1, ye, Y1, z, z + 0.16, M['laje'], base=True); cx(X0, X1, ye, Y1, z + 0.16, z + ha, M['torcida1'], mats={'tras': M['cru']})
        Qa = Quadro(K, X0, Y(Y1), 0.0, z + 0.16)
        for x in (2.2, 5.6, LF - 5.6, LF - 2.2): P.janela(Qa, M, x, 0.85, 1.6, 1.2)
        PN.pintura(Qa, M, LF / 2, 0.35, 2.1, 2.1, 'mural', y=-0.02)
        z2 = z + ha; Qa.caixa(3.9, -0.2, 0.5, 0.8, 0.35, 0.55, M['branco'])
    else: z2 = z
    hp = 1.5 if NIVEL > 1 else 1.25
    cx(X0 - 0.02, X1 + 0.02, Y1 - 0.25, Y1 + 0.02, z2, z2 + hp, M['torcida1'], base=True); cx(X0 - 0.05, X1 + 0.05, Y1 - 0.28, Y1 + 0.05, z2 + hp, z2 + hp + 0.08, M['torcida2']); cx(X0 - 0.03, X1 + 0.03, Y1, Y1 + 0.04, z2 - 0.02, z2 + 0.06, M['torcida2'])
    Qp = Quadro(K, X0, Y(Y1 + 0.02), 0.0, z2); w = min(LF - 0.8, 8 * (hp - 0.2)); PN.pintura(Qp, M, LF / 2, hp / 2 + 0.03 - w / 16, w, w / 8, 'nome', y=-0.02)
    if NIVEL == 3: P.laje(Quadro(K, X0, Y(Y1 - 0.3), 0.0, z2 - 0.14), M, LF, FD - 0.3, 0.0); P.caixa_dagua(Quadro(K, X0, Y(Y1), 0.0, z2), M, LF - 2.0, 2.4, 0.02)
    if NIVEL == 2:                                    # a caixa-d'água em pé de ferro, atrás
        cx(X1 - 2.6, X1 - 0.9, Y0 + 0.6, Y0 + 2.3, z + 1.3, z + 1.42, M['ferro'])
        for a in (X1 - 2.5, X1 - 1.0):
            for b in (Y0 + 0.7, Y0 + 2.2): cx(a - 0.05, a + 0.05, b - 0.05, b + 0.05, z, z + 1.3, M['ferro'])
        P.caixa_dagua(Quadro(K, X1 - 1.75, Y(Y0 + 1.45), 0.0, z + 1.42), M, 0.0, 0.0, 0.0)
teto(por_cima)
# SUBSEDE e a cidade em cima das portas, com o toldo na cor (ficam: são da fachada)
wl = 3.7; PN.pintura(QR, M, (PF[0][0] + PF[-1][1]) / 2 - X0, 3.06, wl, wl / 7, 'lugar', y=-0.03)

# ---------------------------------------------------------------------
# a calçada, o beco e a rua
# ---------------------------------------------------------------------
subir(HC, P.mesa_de_bar, K, M, X1 - 1.6, Y(Y1 + 1.5), rnd, 3)
K.cilindro(X0 + 0.35, Y(Y1 + 0.9), HC + 0.55, 0.3, 0.4, M['ferro'], lados=12); [K.tubo((X0 + 0.35 + a, Y(Y1 + 0.9 + b), HC), (X0 + 0.35 + a * 0.6, Y(Y1 + 0.9 + b * 0.6), HC + 0.6), 0.02, M['ferro'], 4) for a in (-0.25, 0.25) for b in (-0.25, 0.25)]
bloq(X0, X0 + 0.7, Y1 + 0.5, Y1 + 1.3, 0.9)
subir(HC, P.sacos_de_lixo, K, M, BC[0] + 0.7, Y(NC + 6.0), 4); subir(HC, P.lixeira, K, M, X1 + 6.0, Y(SY[0] - 0.7))
P.varal(Quadro(K, BC[0], Y(NC + 9.0), 0.0, HC), M, 0.1, BC[1] - BC[0] - 0.1, 0.0, 4.6)
carro = lambda x, y, r, k: P.carro(K, M, x, Y(y), r, M['carro'][k])
carro(30.0, SY[0] + 1.2, 0.0, 2); carro(36.5, SY[1] - 1.2, 0.0, 0); carro(75.0, SY[1] - 1.2, 0.0, 4); carro(76.5, SY[0] + 1.2, 0.0, 3); carro(EX[1] - 1.2, 30.0, math.pi / 2, 5); carro(20.0, NY[0] + 1.2, 0.0, 1)
for k in range(3 + NIVEL): P.moto(K, M, X1 + 0.8 + k * 1.2, Y(SY[0] + 0.9), math.pi / 2 + 0.2, M['carro'][k % 5 + 1])
ps = [(x, y, math.pi / 2 if y > 60 else -math.pi / 2) for x, y in ((12.0, SY[1] + 0.6), (38.0, SY[1] + 0.6), (70.0, SY[1] + 0.6), (26.0, SY[0] - 0.6), (74.0, SY[0] - 0.6))] + [(EX[0] - 0.6, 44.0, math.pi), (EX[0] - 0.6, 22.0, math.pi)]
for i, (x, y, r) in enumerate(ps): subir(0, P.poste, K, M, x, Y(y), r, i == 1)
def arame(a, b):
    for dz in (0.0, 0.25, 0.5): P.fio(K, M, (a[0], Y(a[1]), 7.6 + dz), (b[0], Y(b[1]), 7.6 + dz), 0.7)
arame(ps[0], ps[1]); arame(ps[1], ps[2]); arame(ps[3], ps[4]); arame(ps[6], ps[5])
for x, y in ((6.0, SY[0] - 0.9), (56.0, SY[1] + 0.9), (EX[1] + 0.9, 40.0), (20.0, NY[1] + 0.9)): subir(HC, P.arvore, K, M, x, Y(y))

# ---------------------------------------------------------------------
# o que o jogo precisa
# ---------------------------------------------------------------------
ob, px, pt = I.terminar('subsede_' + VAR)
D1 = (PF[0][0] + PF[0][1]) / 2; RM = (SY[0] + SY[1]) / 2; DF = (PF[0][0] + PF[-1][1]) / 2
spawns = [pt(91.0, RM, id='mandante1', rot='1º ESCALÃO', lado='mandante', jogador=True, entrada='balcao'),
          pt(100.0, RM, id='mandante2', rot='2º ESCALÃO', lado='mandante', entrada='balcao'),
          pt(MX, MY, id='visitante1', rot='MEIO DO PÁTIO', lado='visitante', guarda=True, entrada='fim_rua'),
          pt(D1, Y1 - 1.8, id='visitante2', rot='NA PORTA', lado='visitante', guarda=True, entrada='fim_rua'),
          pt(X0 + 3.2, YB + 2.2, id='visitante3', rot='PERTO DO BALCÃO', lado='visitante', guarda=True, entrada='fim_rua'),
          pt(PX - 3.0 - (3 if NIVEL == 3 else 0), YB + 3.4, id='visitante4', rot='MESAS DA DIREITA', lado='visitante', guarda=True, entrada='fim_rua')]
entradas = [pt(MX, YB + 1.0, id='balcao', rot='BALCÃO DO BAR', lado='mandante', raio=36, dir=[0, -1]), pt(3.0, RM, id='fim_rua', rot='FIM DA RUA', lado='visitante', raio=48, dir=[-1, 0])]
fugas = [pt(x, y, raio=34) for x, y in ((1.6, RM), (116.6, RM), (93.0, 1.5), (93.0, 77.2), (1.6, 11.5), (116.6, 11.5))]
pm = [pt(12.0, RM), pt(93.0, 70.0), pt(108.0, RM)]
I.salvar(SAIDA, 'subsede', VAR, 'Subsede nível ' + VAR, NIVEL, (X0, Y0, X1, Y1), spawns, entradas, fugas, pm,
         # (a foto tinha o abrigo da faixa no barzinho, que desligava a briga em bloco, e espalhava os donos em grupinhos, que
         # atacavam um por vez cada um: quem vinha da rua caía 10 a 0. Aqui é um bloco só, como no bar)
         dict(faixaAbrigo=None, espalharBonde=None, gatilho=dict(x=px(DF), y=px(Y1 + 1.5), raio=px(11.0), lado='mandante', soZona=True, rot='PORTA DA SUBSEDE',
                           espera='a subsede ainda não te viu', aviso='gritaram na porta — o núcleo inteiro veio pra cima'),
              faixas=dict(visitante=dict(x=px(MX), y=px(YB + 0.7), len=110, dir=[0, -1]))),
         fora=[((X0 + X1) / 2 - 5, Y(Y1 + 12.4), 5.0, (X0 + X1) / 2, Y(Y1), 3.2), (X0 - 13.0, Y(Y1 + 9.0), 7.0, X0 + 3.0, Y(Y1 - 5.0), 2.0)],
         dentro=[(MX + 1.0, Y(Y1 + 9.0), 17.0, MX + 1.5, Y(MY - 1.0), 0.5), (PX - 1.0, Y(Y1 - 0.8), 2.6, X0 + 2.0, Y(YB), 1.3)])

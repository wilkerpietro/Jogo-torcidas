"""
O BAR DA TORCIDA (o Blender, 23/12/2026)

    blender -b --factory-startup --python ferramentas/blender/bar.py -- 3 SAIDA/

O dono: refazer as cenas 3D "aproveitando cenas que já existiam na antiga
cidade 3d como bar, loja, subsede e etc.", uma por uma. O bar vem de dois
lugares: o bar da torcida do mapa 3D (casas3d.js, `barTorcidaDireita`: a
esquina, o salão de xadrez, o balcão em L, a varanda, as portas de enrolar, o
apartamento em cima) e a foto da cena "Bar" (o banheiro no fundo, os
freezers, a TV, as mesas de madeira).

O TAMANHO É O NÍVEL (dono, 23/12/2026: "Os bares tem nível, isso quer dizer
tamanhos diferentes"; e, do primeiro que ele viu: "deve ser o level 3 com
palquinho dentro dele"):

  1 — O BOTECO: uma porta na frente, o salão de 10 × 8,6 m, térreo com laje.
  2 — O BAR: duas portas, a cozinha do lado, 13 × 10 m, o terraço em cima.
  3 — O BAR GRANDE: 15 × 11,8 m, o palquinho com a bateria, o sobrado.

Em todos, quem ataca desce a transversal; quem defende está no salão e na
varanda. As medidas de cada um estão em CFG; o resto se monta em cima delas.

O que uma cena de dentro pede a mais que a rua:
  - tudo que fica por cima do salão (a laje, o apartamento, o telhado da
    varanda, o letreiro) entra com o material `teto_*`: o jogo o some quando o
    líder chega perto (briga3d.js, `D.dentro`);
  - as paredes na cor da torcida atacada: os materiais `torcida1`/`torcida2`,
    que o jogo repinta;
  - parede fina não pega o centro da célula de 8 px: a pegada dela tem 0,7 m;
  - atrás do balcão não se anda (dono, 12/10/2026: quem nascia ali "fica se
    movendo em círculos").
"""
import sys, os, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import base as B
import pecas as P
import panos as PN
from pecas import Quadro
from quarteirao import Bairro

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['3', '.']
VAR, SAIDA = args[0], args[1]
os.makedirs(SAIDA, exist_ok=True)
TIPOS = {'sobrado': 0.28, 'terrea': 0.24, 'comercio': 0.2, 'muro': 0.14, 'grade': 0.14}
CFG = {     # x1, y0: o prédio; sx, sn, ss: o salão; y1: a beira da varanda; bx: o balcão; frente, lado: as portas; mesas: (x, y, cadeiras)
    '1': dict(nome='Bar nível 1', semente=61, branco=0.35, x1=68.7, y0=28.0, sx=68.6, sn=30.2, ss=38.8, y1=41.4, bx=66.2, frente=[(60.9, 65.1)], lado=(34.0, 36.8),
              freezers=[(1.9, 1.4)], camisas=(2.5, 5.8), sinuca=(60.7, 32.2), escudo=3.2, dentro=[(64.4, 32.2, 3)], varanda=[(66.9, 40.0, 3)]),
    '2': dict(nome='Bar nível 2', semente=72, branco=0.3, x1=76.0, y0=25.0, sx=71.6, sn=28.0, ss=38.0, y1=41.4, bx=68.8, frente=[(59.8, 63.2), (65.4, 68.8)], lado=(31.6, 34.8),
              freezers=[(2.1, 1.6), (6.8, 1.6)], camisas=(2.4, 3.35, 7.1, 8.0), sinuca=(60.9, 30.3), escudo=4.0, dentro=[(64.4, 30.0, 4), (67.0, 29.9, 2), (64.3, 36.7, 3)], varanda=[(64.3, 39.4, 4), (70.2, 39.8, 3)]),
    '3': dict(nome='Bar nível 3', semente=83, branco=0.3, x1=79.0, y0=22.0, sx=73.6, sn=26.0, ss=37.8, y1=41.4, bx=70.7, frente=[(59.9, 64.1), (66.1, 70.3)], lado=(30.0, 33.6),
              freezers=[(2.1, 1.5), (9.5, 1.5)], camisas=(2.4, 3.35, 9.7, 10.6), sinuca=(60.7, 28.9), escudo=4.6, palco=(4.1, 9.1, 2.4), dentro=[(68.9, 28.6, 3), (65.1, 36.3, 3)], varanda=[(65.1, 39.4, 4), (72.0, 39.7, 4)]),
}[VAR]
NIVEL = int(VAR)
rnd = random.Random(CFG['semente']); random.seed(CFG['semente'])

B.limpar()
T = B.gerar_texturas(CFG['semente'])
MAT = B.Materiais(T)
M = P.materiais_padrao(MAT)
M['asfalto'] = MAT('asfalto', 'asfalto', (1, 1, 1), 6.0)
M['calcada'] = MAT('calcada', 'calcada', (1, 1, 1), 4.0)
M['meiofio'] = MAT('meiofio', 'concreto', (0.85, 0.84, 0.80), 1.0)
M['faixa'] = MAT('faixa', None, (0.92, 0.92, 0.90), rug=0.7)
M['faixa_am'] = MAT('faixa_am', None, (0.90, 0.68, 0.12), rug=0.7)
M['torcida1'] = MAT('torcida1', 'reboco', (0.62, 0.16, 0.13), 3.0)
M['torcida2'] = MAT('torcida2', 'reboco', (0.93, 0.90, 0.84), 3.0)
T['parede'] = B._img('parede', B.np.full((16, 16, 3), 0.95, B.np.float32))
for k in ('fora', 'dentro'):          # as paredes: a folha tem 12,8 × 3,25 m, no jogo a tinta e o desenho da torcida (panos3d.js)
    M['parede_' + k] = MAT('parede_' + k, 'parede', (0.62, 0.16, 0.13)); MAT.uv[M['parede_' + k]] = (12.8, 3.25)
M['xadrez_cl'] = MAT('xadrez_cl', None, (0.60, 0.55, 0.45), rug=0.45)
M['xadrez_es'] = MAT('xadrez_es', None, (0.36, 0.09, 0.075), rug=0.45)
M['ceramica'] = MAT('ceramica', None, (0.40, 0.19, 0.13), rug=0.55)
M['azulejo'] = MAT('azulejo', None, (0.56, 0.62, 0.62), rug=0.35)
M['balcao'] = MAT('balcao', 'madeira', (0.62, 0.40, 0.28), 1.5)
M['granito'] = MAT('granito', None, (0.16, 0.16, 0.17), rug=0.25)
M['inox'] = MAT('inox', None, (0.62, 0.64, 0.66), rug=0.3, metal=0.7)
M['tv'] = MAT('tv', None, (0.10, 0.45, 0.16), luz=(0.10, 0.50, 0.18, 0.8))
M['feltro'] = MAT('feltro', None, (0.05, 0.36, 0.20), rug=1.0)
M['cerveja'] = MAT('cerveja', None, (0.36, 0.17, 0.05), rug=0.25)
M['ouro'] = MAT('ouro', None, (0.75, 0.52, 0.14), rug=0.3, metal=0.6)
M['panos'] = PN.material(MAT, T)
K = B.Construtor(MAT)
Y = lambda yb: -yb
W, H, F, HC = B.W, B.H, 45.0, 0.15
Z = HC + 0.03                                # o piso de dentro

WX, EX, SY = (46.0, 55.0), (101.0, 109.0), (45.0, 54.0)      # a transversal, a outra, a rua da frente
CAL = 3.6                                                    # a calçada do bar
X0, X1, Y0, Y1 = WX[1] + CAL, CFG['x1'], CFG['y0'], CFG['y1']  # o prédio
SX, SN, SS, BX = CFG['sx'], CFG['sn'], CFG['ss'], CFG['bx']
COZ = X1 - SX > 1                                            # tem cozinha do lado
#                              # o salão vai de X0 a SX, de SN a SS; a varanda, de SS a Y1
E = 0.2                                                      # a espessura da parede
PE = 3.1                                                     # o pé-direito

def ret(x0, x1, y0, y1, z, mat): K.quad((x0, Y(y1), z), (x1, Y(y1), z), (x1, Y(y0), z), (x0, Y(y0), z), mat)
def cx(x0, x1, y0, y1, z0, z1, mat, **kw): K.caixa((x0 + x1) / 2, Y((y0 + y1) / 2), z0, x1 - x0, y1 - y0, z1 - z0, mat, **kw)
def bloq(x0, x1, y0, y1, h): K.bloqueia([(x0, Y(y0)), (x1, Y(y0)), (x1, Y(y1)), (x0, Y(y1))], h)

def subir(dz, fn, *a, **kw):
    """as peças que montam do chão (z=0) sobem pro piso"""
    n0 = len(K.bm.verts); fn(*a, **kw); K.bm.verts.ensure_lookup_table()
    for i in range(n0, len(K.bm.verts)): K.bm.verts[i].co.z += dz

_clones = {}
def como_teto(i):
    if i not in _clones:
        m = MAT.lista[i].copy(); m.name = 'teto_' + MAT.lista[i].name
        MAT.lista.append(m); MAT.uv.append(MAT.uv[i]); _clones[i] = len(MAT.lista) - 1
    return _clones[i]
def teto(fn):
    """o que `fn` montar é o que some por cima do salão"""
    n0, e0 = len(K.bm.faces), len(K.extras)
    fn(); K.bm.faces.ensure_lookup_table()
    for i in range(n0, len(K.bm.faces)): K.bm.faces[i].material_index = como_teto(K.bm.faces[i].material_index)
    for ob in K.extras[e0:]:
        i = MAT.lista.index(ob.data.materials[0]); ob.data.materials[0] = MAT.lista[como_teto(i)]

# ---------------------------------------------------------------------
# o chão e o bairro em volta
# ---------------------------------------------------------------------
ret(-F, W + F, -F, H + F, 0.0, M['asfalto'])
nomes = ['MERCADINHO', 'SALÃO', 'AÇAÍ', 'DEPÓSITO', 'PADARIA', 'ASSISTÊNCIA', 'BAZAR', 'IGREJA', 'FARMÁCIA', 'LANCHONETE', 'OFICINA', 'GÁS']
BA = Bairro(K, M, rnd, TIPOS, favela=False, HC=HC, nomes=nomes, branco=CFG['branco'])
BA.quadra(-F, WX[0], -F, SY[0], 'se'); BA.quadra(-F, WX[0], SY[1], H + F, 'ne')
BA.quadra(EX[1], W + F, -F, SY[0], 'sw'); BA.quadra(EX[1], W + F, SY[1], H + F, 'nw')
BA.quadra(WX[1], EX[0], SY[1], H + F, 'nwe')
# o quarteirão do bar: a calçada em volta e as casas no que sobra do lote dele
BA_X1 = EX[0] - 2.5
cx(WX[1], EX[0], -F, SY[0], 0, HC, M['meiofio'], mats={'topo': M['calcada']})
K.piso([(WX[1], Y(-F)), (EX[0], Y(-F)), (EX[0], Y(SY[0])), (WX[1], Y(SY[0]))], HC)
bloq(X0, BA_X1, -F, Y0, 3.0); bloq(X1, BA_X1, Y0, Y1, 3.0)
BA.fileira((X0, Y(-F)), (X0, Y(Y0 - 0.1)), (-1, 0), 9.0, 11.0)
BA.fileira((X1 + 0.1, Y(Y1)), (BA_X1, Y(Y1)), (0, -1), 9.0, 11.0)
BA.fileira((BA_X1, Y(-F)), (BA_X1, Y(Y1 - 11.5)), (1, 0), 9.0, 11.0)
BA.miolo(X0 + 11.2, BA_X1 - 11.2, -F, Y0); BA.miolo(X1 + 0.1, BA_X1 - 11.2, Y0, Y1 - 11.2)

# as pinturas da rua: a linha do meio, as faixas de pedestre na esquina
for y in range(-40, 120, 5):
    if not (SY[0] - 6 < y < SY[1] + 5): ret(50.44, 50.56, y, y + 2.4, 0.012, M['faixa_am'])
for x in range(-40, 160, 5):
    if not (WX[0] - 6 < x < WX[1] + 5 or EX[0] - 6 < x < EX[1] + 5): ret(x, x + 2.4, 49.44, 49.56, 0.012, M['faixa_am'])
for k in range(8):
    ret(WX[0] + 0.7 + k * 1.05, WX[0] + 1.2 + k * 1.05, SY[0] - 4.0, SY[0] - 1.2, 0.012, M['faixa'])
    ret(WX[1] + 1.2, WX[1] + 4.0, SY[0] + 0.7 + k * 1.05, SY[0] + 1.2 + k * 1.05, 0.012, M['faixa'])

# ---------------------------------------------------------------------
# O BAR
# ---------------------------------------------------------------------
def parede_x(x0, x1, y, vaos=(), h=PE, fora='parede_fora', dentro='parede_dentro', hp=2.55):
    """parede ao longo de x (a de fora olha pro sul); `vaos`: [(x0, x1)]"""
    def trecho(a, b, z0, z1): cx(a, b, y - E / 2, y + E / 2, z0, z1, M[dentro], mats={'frente': M[fora], 'topo': M['cru']}, base=z0 > 1)
    a = x0
    for v0, v1 in sorted(vaos) + [(x1, x1)]:
        if v0 - a > 0.05:
            trecho(a, v0, HC, HC + h); bloq(a, v0, y - 0.35, y + 0.35, h)
            cx(a, v0, y + E / 2, y + E / 2 + 0.03, HC, HC + 0.5, M['ceramica'])
        if v1 > v0:
            trecho(v0, v1, HC + hp, HC + h)
            cx(v0, v1, y + E / 2 - 0.02, y + E / 2 + 0.26, HC + hp - 0.02, HC + hp + 0.3, M['aluminio'])      # o rolo da porta
            cx(v0, v1, y - 0.03, y + 0.03, HC + hp - 0.22, HC + hp, M['enrolar'])
            for xx in (v0, v1): cx(xx - 0.05, xx + 0.05, y + E / 2, y + E / 2 + 0.08, HC, HC + hp, M['aluminio'])
        a = v1
def parede_y(x, y0, y1, vaos=(), h=PE, fora='parede_fora', dentro='parede_dentro', hp=2.55, lado=-1):
    """parede ao longo de y; a de fora olha pro oeste (`lado` −1) ou pro leste"""
    f, d = ('esq', 'dir') if lado < 0 else ('dir', 'esq')
    def trecho(a, b, z0, z1): cx(x - E / 2, x + E / 2, a, b, z0, z1, M[dentro], mats={f: M[fora], 'topo': M['cru'], 'frente': M[fora], 'tras': M[fora]}, base=z0 > 1)
    a = y0
    for v0, v1 in sorted(vaos) + [(y1, y1)]:
        if v0 - a > 0.05:
            trecho(a, v0, HC, HC + h); bloq(x - 0.35, x + 0.35, a, v0, h)
            xf = x + lado * (E / 2 + 0.015); cx(xf - 0.015, xf + 0.015, a, v0, HC, HC + 0.5, M['ceramica'])
        if v1 > v0:
            trecho(v0, v1, HC + hp, HC + h)
            xr = x + lado * (E / 2 + 0.12); cx(xr - 0.14, xr + 0.14, v0, v1, HC + hp - 0.02, HC + hp + 0.3, M['aluminio'])
            cx(x - 0.03, x + 0.03, v0, v1, HC + hp - 0.22, HC + hp, M['enrolar'])
        a = v1

PORTAS_F, PORTA_L = CFG['frente'], CFG['lado']
PIL = [(a[1] + b[0]) / 2 for a, b in zip(PORTAS_F, PORTAS_F[1:])]               # o meio da parede entre duas portas: ali vai o pilar
# o piso: o xadrez no salão, a cerâmica na varanda
ret(X0, SX, SN, SS, Z - 0.012, M['xadrez_cl'])
LD = 0.6
for i in range(int((SX - X0) / LD) + 1):
    for j in range(int((SS - SN) / LD) + 1):
        if (i + j) % 2: continue
        a, b = X0 + i * LD, SN + j * LD
        if a < SX and b < SS: ret(a, min(SX, a + LD), b, min(SS, b + LD), Z, M['xadrez_es'])
ret(X0, X1, SS, Y1, Z, M['ceramica']); ret(X0, X1, Y0, SN, Z, M['concreto'])
if COZ: ret(SX, X1, SN, Y1, Z + 0.002, M['concreto'])
# as paredes (as de dentro param na face das de fora: duas faces no mesmo plano viram uma tarja preta)
L0, L1 = X0 + E, X1 - E
parede_x(L0, SX - E / 2, SS, PORTAS_F)
parede_y(X0 + E / 2, Y0, SS + E / 2, [PORTA_L])
parede_x(L0, L1, SN, fora='parede_dentro')                                      # o fundo do salão
parede_x(L0, L1, Y0 + E / 2, fora='azulejo', dentro='cru')
if COZ:
    parede_y(SX, SN + E / 2, Y1, fora='parede_dentro', dentro='azulejo')         # o balcão contra a cozinha
    parede_y(X1 - E / 2, Y0, Y1, fora='cru', dentro='azulejo', lado=1)
    parede_x(SX + E / 2, L1, Y1 - E / 2); parede_x(SX + E / 2, L1, SS, fora='azulejo', dentro='azulejo')      # o depósito, na frente
    bloq(SX, X1, SN, Y1, 3.1)
else: parede_y(SX, Y0, Y1, fora='parede_dentro', dentro='cru')
DV = [X0 + 5.0, BX - 1.7] if NIVEL > 1 else [(X0 + BX) / 2]                      # as divisões dos banheiros
for x in DV: parede_y(x, Y0 + E, SN - E / 2, fora='azulejo', dentro='azulejo')
bloq(X0, X1, Y0, SN, 3.1)                                                       # o que não se anda: banheiro, cozinha, depósito
cx(L0, SX - E / 2, SS + E / 2, SS + E / 2 + 0.02, HC + 2.9, HC + PE, M['torcida2'])      # a faixa da cor 2 por cima das portas
QF = Quadro(K, X0, Y(SN + E / 2), 0.0, HC)                                      # a parede do fundo
P2 = BX - X0 - 0.7
for x, t in ((1.0, 'ELES'), (P2, 'ELAS')): P.porta(QF, M, x); QF.texto(t, x, -0.08, 2.3, 0.16, M['preto'], 0.01)
for x in [X0 + 1.6] + [d + 1.0 for d in DV]:                                    # o vaso e a pia
    K.cilindro(x, Y(Y0 + 1.0), Z, 0.2, 0.4, M['branco'], lados=10); cx(x - 0.22, x + 0.22, Y0 + 0.3, Y0 + 0.55, Z, Z + 0.8, M['branco'])
    if x + 1.8 < X1: cx(x + 0.7, x + 1.25, Y0 + 0.3, Y0 + 0.75, Z + 0.75, Z + 0.88, M['branco'])
if COZ:
    # a cozinha: o fogão, a pia, a geladeira, a mesa; o depósito dos engradados e dos barris
    c1 = X1 - 0.25; P.porta(Quadro(K, SX - E / 2, Y(SS - 2.8), -math.pi / 2, HC), M, 0.75)
    cx(c1 - 0.85, c1, SN + 1.0, SN + 2.6, Z, Z + 0.9, M['inox'])
    for k in range(3): K.cilindro(c1 - 0.4, Y(SN + 1.35 + k * 0.45), Z + 0.9, 0.16, 0.05 if k < 2 else 0.26, M['preto'] if k < 2 else M['aluminio'], lados=10)
    cx(c1 - 0.8, c1, SN + 3.0, SN + 6.0, Z, Z + 0.88, M['balcao']); cx(c1 - 0.85, c1 + 0.03, SN + 2.95, SN + 6.05, Z + 0.88, Z + 0.93, M['inox']); cx(c1 - 0.65, c1 - 0.15, SN + 4.1, SN + 4.8, Z + 0.931, Z + 0.94, M['escuro'])
    cx(c1 - 0.85, c1, SN + 6.6, SN + 7.5, Z, Z + 1.8, M['branco']); cx(SX + 0.4, SX + 2.7, SN + 0.3, SN + 1.0, Z, Z + 0.9, M['madeira'])
    for k in range(4): cx(SX + 0.6 + k * 0.5, SX + 0.95 + k * 0.5, SN + 0.45, SN + 0.85, Z + 0.9, Z + 1.1 + 0.1 * (k % 3), M[('aluminio', 'plastico_vm', 'isopor', 'inox')[k]])
    if X1 - SX > 5:
        cx(SX + 1.7, SX + 3.0, SN + 4.0, SN + 6.2, Z + 0.8, Z + 0.86, M['inox'])
        for a in (SX + 1.8, SX + 2.9):
            for b in (SN + 4.1, SN + 6.1): cx(a - 0.03, a + 0.03, b - 0.03, b + 0.03, Z, Z + 0.8, M['ferro'])
    for i in range(int((X1 - SX - 1.0) / 0.62)):
        for k in range(rnd.randint(2, 5)): cx(SX + 0.4 + i * 0.62, SX + 0.9 + i * 0.62, SS + 0.4, SS + 0.8, Z + k * 0.3, Z + k * 0.3 + 0.28, M[('plastico_vm', 'plastico_am', 'lona_az')[(i + k) % 3]])
    for k in range(3): K.cilindro(X1 - 1.1, Y(SS + 1.5 + k * 0.5), Z, 0.2, 0.55, M['inox'], lados=10)
# a varanda: os pilares listrados
PX = [X0 + 0.2] + PIL + [SX - 0.2]
for x in PX:
    cx(x - 0.17, x + 0.17, Y1 - 0.4, Y1 - 0.06, HC, HC + PE, M['torcida1'], mats={'topo': M['cru']})
    cx(x - 0.19, x + 0.19, Y1 - 0.42, Y1 - 0.04, HC, HC + 0.5, M['ceramica']); bloq(x - 0.3, x + 0.3, Y1 - 0.55, Y1, 3.1)
    for z in (0.95, 1.75, 2.45): cx(x - 0.178, x + 0.178, Y1 - 0.408, Y1 - 0.052, HC + z, HC + z + 0.36, M['torcida2'])

# o balcão em L (o tampo de granito), a prateleira de garrafa e as banquetas
B0, B1, SF = SN + 2.4, SS - 1.9, SX - 0.1
cx(BX, BX + 0.6, B0, B1, Z, Z + 1.05, M['balcao']); cx(BX - 0.08, BX + 0.68, B0 - 0.1, B1 + 0.1, Z + 1.05, Z + 1.11, M['granito'])
cx(BX + 0.6, SF, B1 - 0.6, B1, Z, Z + 1.05, M['balcao']); cx(BX + 0.6, SF, B1 - 0.7, B1 + 0.1, Z + 1.05, Z + 1.11, M['granito'])
bloq(BX - 0.1, SX, SN, B1 + 0.1, 1.1)
n = int((B1 - B0 - 0.6) / 1.15)
for k in range(n):
    y = B0 + 0.7 + k * 1.15
    K.cilindro(BX - 0.45, Y(y), Z, 0.03, 0.72, M['ferro'], lados=6); K.cilindro(BX - 0.45, Y(y), Z + 0.72, 0.18, 0.07, M['torcida1'], lados=10)
    K.cilindro(BX - 0.45, Y(y), Z, 0.17, 0.03, M['ferro'], lados=8)
G0, G1 = B0 + 0.2, B1 - 1.3
for z in (1.1, 1.55, 2.0, 2.45):
    cx(SF - 0.32, SF, G0, G1, Z + z, Z + z + 0.04, M['madeira'])
    y = G0 + 0.15
    while y < G1 - 0.1:
        K.cilindro(SF - 0.16, Y(y), Z + z + 0.04, 0.045, 0.24, rnd.choice([M['cerveja'], M['cerveja'], M['lona_vd'], M['vidro_cl'], M['amarelo']]), lados=6, r2=0.03)
        y += rnd.uniform(0.13, 0.24)
cx(SF - 0.55, SF, G0, G1, Z, Z + 0.95, M['inox'])
cx(SF - 0.75, SF - 0.05, SN + 0.3, SN + 1.7, Z, Z + 1.95, M['branco'], mats={'esq': M['vidro_cl']})      # a cervejeira
for k in range(n - 1): cx(BX + 0.1, BX + 0.34, B0 + 1.0 + k * 1.2, B0 + 1.3 + k * 1.2, Z + 1.11, Z + 1.2 + 0.12 * (k % 2), rnd.choice([M['plastico_br'], M['inox'], M['plastico_vm']]))
cx(BX + 0.12, BX + 0.5, B1 - 1.6, B1 - 1.15, Z + 1.11, Z + 1.4, M['preto'])                            # o caixa

# os freezers no fundo, a TV em cima
for a, w in CFG['freezers']:
    x = X0 + a; cx(x, x + w, SN + 0.15, SN + 0.9, Z, Z + 0.85, M['branco']); cx(x - 0.02, x + w + 0.02, SN + 0.13, SN + 0.92, Z + 0.85, Z + 0.92, M['aluminio'])
    cx(x + 0.12, x + w - 0.12, SN + 0.9, SN + 0.915, Z + 0.45, Z + 0.68, M['vermelho']); bloq(x, x + w, SN, SN + 0.95, 0.9)
TV = (1.0 + P2) / 2 + 0.4; tx, ty = X0 + TV, Y(SN + 0.21)
cx(tx - 1.0, tx + 1.0, SN + 0.1, SN + 0.2, Z + 1.75, Z + 2.85, M['preto']); K.quad((tx - 0.92, ty, Z + 1.83), (tx + 0.92, ty, Z + 1.83), (tx + 0.92, ty, Z + 2.77), (tx - 0.92, ty, Z + 2.77), M['tv'])
cx(tx - 0.4, tx + 0.4, SN + 0.205, SN + 0.215, Z + 2.28, Z + 2.31, M['branco'])
# ---------------------------------------------------------------------
# A CARA DA TORCIDA (dono, 23/12/2026: "Deixe com mais cara de torcida"): os panos, a pintura, a bateria
# ---------------------------------------------------------------------
MX, MY = (X0 + BX) / 2 + 0.4, (SN + SS) / 2 + 0.5
PN.pintura_no_chao(K, M, MX, Y(MY), Z + 0.012, CFG['escudo'])                 # o escudo pintado no meio do salão
wf = min(4.9, TV - 1.45)                                                       # a parede do fundo: as faixas por cima, as camisas, os troféus
PN.faixa(QF, M, TV - 1.15 - wf / 2, 2.98, wf, 0, corda=0.1); PN.faixa(QF, M, TV + 1.15 + wf / 2, 2.98, wf, 1, corda=0.1)
for i, x in enumerate(CFG['camisas']): PN.camisa(QF, M, x, 2.12, 'bandeira' if i % 2 else 'listrada')
PN.trofeus(QF, M, TV, 1.38, 3 + NIVEL if NIVEL < 3 else 5)
QO = Quadro(K, X0 + E, Y(SS - E / 2), math.pi / 2, HC)                          # a parede do lado, por dentro
l1, l2 = SS - PORTA_L[1], PORTA_L[0] - SN
PN.bandeira(QO, M, l1 / 2, 2.95, min(2.3, l1 - 0.4)); PN.bandeira(QO, M, SS - SN - l2 / 2, 2.95, min(2.3, l2 - 0.5), 'listrada')
QS = Quadro(K, SX - E / 2, Y(SS - E / 2), math.pi, HC)
for x in PIL: PN.bandeira(QS, M, SX - E / 2 - x, 2.8, 1.8)                       # entre as portas, por dentro
bw = min(6.6, B1 - B0 - 0.7); PN.faixa(Quadro(K, BX, Y(B0), -math.pi / 2, Z), M, (B1 - B0) / 2, 0.98, bw, 2, corda=0.1, y=-0.05, prega=0.03)  # o balcão
QV = Quadro(K, X0, Y(SS + E / 2), 0.0, HC)                                      # a parede da varanda
for x in PIL or [(PORTAS_F[-1][1] + SX) / 2]: PN.pintura(QV, M, x - X0, 0.6, 1.9, 1.9, 'mural', y=-0.02)
PN.bandeira(Quadro(K, SX - E / 2, Y(SS + E / 2), -math.pi / 2, HC), M, (Y1 - SS) / 2, 2.9, min(2.2, Y1 - SS - 0.6), 'listrada')
QR = Quadro(K, X0, Y(Y1 - 0.23), 0.0, HC)                                       # as faixas grandes entre os pilares
for i, (a, b) in enumerate(zip(PX, PX[1:])):
    w = min(6.0 if NIVEL > 1 else 7.0, b - a - 0.5); PN.faixa(QR, M, (a + b) / 2 - X0, 3.05, w, (0, 3)[i % 2], corda=(b - a - w) / 2 - 0.15, y=0.0, verso=True)
QL = Quadro(K, X0, Y(Y0), -math.pi / 2, HC)                                     # o muro da transversal: o nome pintado, o escudo, o risco
ln = PORTA_L[0] - Y0; wn = min(7.4, ln - 0.6)
PN.pintura(QL, M, ln / 2, 1.35, wn, wn / 8, 'nome')
if l1 > 2.6: PN.pintura(QL, M, SS + 0.2 - Y0 - l1 / 2, 0.65, 2.0, 2.0, 'mural')
P.pichar(QL, M, 2.0, 0.62, 2.6, 0.55, 1); P.pichar(QL, M, ln - 1.4, 0.6, 1.7, 0.45, 2)
if COZ:
    QD = Quadro(K, SX, Y(Y1), 0.0, HC); w = min(2.1, X1 - SX - 1.2)              # o muro do depósito
    PN.pintura(QD, M, (X1 - SX) / 2, 0.65, w, w, 'mural', y=-0.02); P.pichar(QD, M, X1 - SX - 0.8, 0.6, 1.0, 0.35, 0, y=-0.025)
QP = Quadro(K, X0, Y(Y1), 0.0, HC)                                              # as bandeiras no bambu, na frente e na esquina
for i, x in enumerate(PX): PN.mastro(QP, M, x - X0, 1.75, comp=1.9, lado=1.1, cel='listrada' if i % 2 else 'bandeira')
for i, y in enumerate((PORTA_L[0] - 0.4, PORTA_L[1] + 0.4)): PN.mastro(QL, M, y - Y0, 2.6, cel='bandeira' if i else 'listrada')
PN.bambus(K, M, X0 + 0.65, Y(SN + 0.35), Z, 2 + NIVEL)
def bateria(x, y, z, dx, dy):
    for k in range(3): PN.surdo(K, M, x + dx * k, Y(y + dy * k), z, r=0.36 - 0.05 * k, h=0.62 - 0.08 * k)
if CFG.get('palco'):
    # O PALQUINHO, no fundo do salão, embaixo da TV: o tablado com a saia na cor, a bateria, as caixas de som, os microfones
    a, b, f = CFG['palco']; pa, pb, pf = X0 + a, X0 + b, SN + f; zp = Z + 0.42
    cx(pa, pb, SN + 0.1, pf, Z, zp, M['torcida1'], mats={'topo': M['madeira']}); cx(pa - 0.02, pb + 0.02, pf - 0.04, pf + 0.02, zp - 0.09, zp + 0.01, M['torcida2'])
    PN.faixa(Quadro(K, X0, Y(pf), 0.0, 0.0), M, (a + b) / 2, zp - 0.08, 2.7, 1, corda=0.6, y=-0.04, prega=0.015)
    bateria(pa + 1.5, SN + 0.75, zp, 0.85, 0.0); K.cilindro(pa + 3.9, Y(SN + 0.9), zp, 0.17, 0.3, M['torcida2'], lados=10); K.cilindro(pa + 3.9, Y(SN + 0.9), zp + 0.3, 0.15, 0.01, M['branco'], lados=10)
    for x in (pa + 0.4, pb - 0.4):
        cx(x - 0.28, x + 0.28, SN + 0.35, SN + 0.85, zp, zp + 1.15, M['preto'])
        for z, r in ((0.35, 0.2), (0.85, 0.13)): K.tubo((x, Y(SN + 0.85), zp + z), (x, Y(SN + 0.87), zp + z), r, M['escuro'], 10)
    for x in (pa + 1.6, (pa + pb) / 2, pb - 1.6):
        K.cilindro(x, Y(pf - 0.45), zp, 0.14, 0.03, M['ferro'], lados=8); K.tubo((x, Y(pf - 0.45), zp), (x, Y(pf - 0.45), zp + 1.3), 0.014, M['ferro'], 5); K.tubo((x, Y(pf - 0.45), zp + 1.28), (x, Y(pf - 0.62), zp + 1.36), 0.028, M['preto'], 6)
    bloq(pa, pb, SN, pf, 0.9)
elif l1 > 2.6: bateria(X0 + 0.62, SS - 2.6, Z, 0.0, 0.76); bloq(X0, X0 + 0.95, SS - 3.0, SS - 0.7, 0.9)
else: bateria(X0 + 0.62, SS - 1.6, Z, 0.0, 0.72); bloq(X0, X0 + 0.95, SS - 1.9, SS, 0.9)
for a, b in (((X0, Y0 + 0.4, 3.2), (45.4, 33.8, 6.2)), ((X0, SS, 3.2), (45.4, 34.2, 6.2)), (((X0 + SX) / 2 - 2, Y1, 3.3), (63.0, 54.5, 6.2)), ((SX, Y1, 3.3), (63.2, 54.5, 6.2)), ((X0, Y1, 3.3), (62.8, 54.5, 6.2))):
    PN.bandeirinhas(K, M, (a[0], Y(a[1]), a[2]), (b[0], Y(b[1]), b[2]))

def mesa_madeira(x, y, n=4, a0=0.0):
    """a mesa de madeira com as cadeiras de plástico branco da foto"""
    K.caixa(x, Y(y), Z + 0.7, 0.85, 0.85, 0.05, M['balcao'])
    for sx in (-0.34, 0.34):
        for sy in (-0.34, 0.34): K.caixa(x + sx, Y(y) + sy, Z, 0.06, 0.06, 0.7, M['balcao'])
    for k in range(3): K.cilindro(x + (k - 1) * 0.17, Y(y) + 0.09 * (k % 2), Z + 0.75, 0.04, 0.26, M['cerveja'], lados=6, r2=0.025)
    for k in range(n):
        a = a0 + k * 2 * math.pi / n + rnd.uniform(-0.2, 0.2); c, s = math.cos(a), math.sin(a); r = rnd.uniform(0.7, 0.85)
        px, py = x + c * r, Y(y) + s * r
        K.caixa(px, py, Z + 0.42, 0.44, 0.44, 0.04, M['plastico_br'], rot=a + math.pi / 2)
        K.caixa(px + c * 0.21, py + s * 0.21, Z + 0.46, 0.44, 0.04, 0.42, M['plastico_br'], rot=a + math.pi / 2)
        for u in (-0.17, 0.17):
            for v in (-0.17, 0.17): K.caixa(px + c * u - s * v, py + s * u + c * v, Z, 0.04, 0.04, 0.42, M['plastico_br'])
    bloq(x - 0.85, x + 0.85, y - 0.85, y + 0.85, 0.9)
for x, y, n in CFG['dentro'] + CFG['varanda']: mesa_madeira(x, y, n, rnd.random())
# a sinuca, no canto da foto
sx, sy = CFG['sinuca']
cx(sx - 1.15, sx + 1.15, sy - 0.65, sy + 0.65, Z + 0.55, Z + 0.85, M['balcao']); cx(sx - 1.0, sx + 1.0, sy - 0.5, sy + 0.5, Z + 0.85, Z + 0.86, M['feltro'])
for a in (-0.95, 0.95):
    for b in (-0.45, 0.45): cx(sx + a - 0.07, sx + a + 0.07, sy + b - 0.07, sy + b + 0.07, Z, Z + 0.55, M['balcao'])
for k in range(9): K.cilindro(sx - 0.7 + rnd.random() * 1.4, Y(sy - 0.35 + rnd.random() * 0.7), Z + 0.86, 0.035, 0.05, rnd.choice([M['branco'], M['vermelho'], M['amarelo'], M['preto'], M['lona_az']]), lados=6)
K.tubo((sx - 0.5, Y(sy + 0.1), Z + 0.89), (sx + 0.8, Y(sy - 0.25), Z + 0.89), 0.014, M['madeira'])
bloq(sx - 1.15, sx + 1.15, sy - 0.65, sy + 0.65, 0.9)
# os engradados: no canto da frente e na calçada do lado
for x, y, n in ((SX - 0.7, SS - 0.7, 4), (SX - 1.3, SS - 0.7, 3), (X0 - 0.4, PORTA_L[0] - 1.7, 4), (X0 - 0.4, PORTA_L[0] - 1.2, 2)): subir(HC, P.engradados, K, M, x, Y(y), n)

# por cima do salão: a laje, o apartamento, o telhado da varanda, o letreiro
def por_cima():
    z = HC + PE
    cx(X0 - 0.05, X1 + 0.05, Y0 - 0.05, SS + 0.15, z, z + 0.18, M['laje'], base=True)
    z2 = z + 0.18; LX, LY = X1 - X0, SS - Y0
    if NIVEL == 3:                                   # o sobrado: o apartamento, a sacada, a laje com a caixa d'água
        ha = 2.8; cx(X0, X1, Y0, SS, z2, z2 + ha, M['reboco7'], mats={'frente': M['torcida1'], 'esq': M['torcida1']})
        Qf = Quadro(K, X0, Y(SS), 0.0, z2)
        for x in (2.6, 15.8): P.janela(Qf, M, x, 0.95, 1.5, 1.15)
        P.porta(Qf, M, 7.4, 0.9, 2.1, 'vidro'); P.porta(Qf, M, 10.2, 0.9, 2.1, 'vidro')
        Ql = Quadro(K, X0, Y(Y0), -math.pi / 2, z2)
        for x in (3.0, 8.0, 12.8): P.janela(Ql, M, x, 0.95, 1.3, 1.1)
        Ql.caixa(5.4, -0.2, 0.9, 0.8, 0.35, 0.55, M['branco'])                             # o ar-condicionado
        Qf.caixa(8.8, -0.55, -0.02, 6.0, 1.1, 0.12, M['laje'])
        for k in range(31): Qf.caixa(5.85 + k * 0.197, -1.05, 0.1, 0.025, 0.025, 0.95, M['ferro'])
        Qf.caixa(8.8, -1.05, 1.03, 6.0, 0.05, 0.05, M['ferro']); P.varal(Qf, M, 6.2, 11.4, -0.75, 1.8)
        PN.faixa(Quadro(K, X0, Y(SS + 1.08), 0.0, z2), M, 8.8, 1.02, 5.6, 1, corda=0.1)
        zc, pl = z2 + ha, 0.6
    else: zc, pl = z2, 1.0 if NIVEL == 2 else 0.5
    Qc = Quadro(K, X0, Y(SS), 0.0, zc)
    P.laje(Qc, M, LX, LY, 0.0, platibanda=pl, mat_pl=M['torcida1'])
    if NIVEL == 2:                                   # o terraço: o telhado de fibrocimento em pé de ferro, as mesas, a churrasqueira
        for x in (0.4, LX / 2, LX - 0.4):
            for y in (LY - 6.4, LY - 0.4): Qc.cilindro(x, y, 0.14, 0.05, 2.5 if y > LY - 3 else 2.2, M['ferro'], lados=6)
        Qc.quad((-0.2, LY - 6.8, 2.32), (LX + 0.2, LY - 6.8, 2.32), (LX + 0.2, LY, 2.68), (-0.2, LY, 2.68), M['fibro'])
        P.mesa_de_bar(K, M, X0 + 4.0, Y(Y0 + 4.0), rnd, 4)
        Qc.caixa(LX - 1.2, LY - 1.0, 0.14, 1.3, 0.8, 1.0, M['tijolo']); Qc.caixa(LX - 1.2, LY - 1.0, 1.14, 0.7, 0.5, 1.6, M['tijolo'])
        PN.faixa(Quadro(K, X0, Y(SS + 0.06), 0.0, zc), M, LX / 2, 1.05, 6.4, 1, corda=0.1)
    cxs = ((LX - 6.4, 10.5), (LX - 4.2, 10.2)) if NIVEL == 3 else ((LX - 1.4, LY - 8.0),) if NIVEL == 2 else ((LX - 1.6, LY - 1.6),)
    for x, y in cxs: P.caixa_dagua(Qc, M, x, y, 0.14)
    if NIVEL != 2: P.varal(Qc, M, 1.0, 7.5, 5.0, 1.8)
    Qc.cilindro(3.0, 2.0, 0.14, 0.03, 1.2, M['ferro'], lados=5); Qc.cilindro(3.0, 2.0, 1.2, 0.05, 0.22, M['ferro_br'], lados=12, r2=0.55)
    # o telhado de fibrocimento da varanda e, na beira, o letreiro
    K.quad((X0, Y(Y1), z + 0.06), (X1, Y(Y1), z + 0.06), (X1, Y(SS + 0.1), z + 0.16), (X0, Y(SS + 0.1), z + 0.16), M['fibro'])
    cx(X0, X1, Y1 - 0.22, Y1, HC + 2.75, z, M['torcida1'], base=True)
    cx(X0, X0 + 0.2, SS, Y1 - 0.22, HC + 2.75, z, M['torcida1'], base=True)
    cx(X0 + 0.1, SX - 0.1, Y1 - 0.12, Y1 + 0.02, z, z + 1.05, M['torcida1'], base=True); cx(X0 + 0.02, SX - 0.02, Y1 - 0.14, Y1 + 0.04, z + 1.05, z + 1.12, M['aluminio'])
    K.texto('BAR', X0 + 1.6, Y(Y1 + 0.03), z + 0.5, 0.95, 0.0, M['torcida2'], 0.05)
    wn = min(8.0, SX - X0 - 3.2); PN.pintura(Quadro(K, X0, Y(Y1 + 0.02), 0.0, z), M, (2.9 + SX - X0) / 2, 0.52 - wn / 16, wn, wn / 8, 'nome', y=-0.02)
teto(por_cima)

# ---------------------------------------------------------------------
# a calçada e a rua
# ---------------------------------------------------------------------
for y in (PORTA_L[1] + 2.4, PORTA_L[0] - 5.0)[:max(1, NIVEL - 1)]: subir(HC, P.mesa_de_bar, K, M, 57.0, Y(y), rnd, 3)
subir(HC, P.lixeira, K, M, 56.0, Y(43.8)); subir(HC, P.sacos_de_lixo, K, M, X1 - 1.8, Y(43.9), 4)
carro = lambda x, y, r, k: P.carro(K, M, x, Y(y), r, M['carro'][k])
carro(47.2, 9.0, math.pi / 2, 0); carro(47.2, 26.0, math.pi / 2, 4); carro(84.0, 46.2, 0.0, 3); carro(30.0, 52.8, 0.0, 2); carro(102.2, 25.0, math.pi / 2, 5)
for k in range(3): P.moto(K, M, 73.5 + k * 1.3, Y(45.9), math.pi / 2 + 0.2, M['carro'][k + 1])
ps = []
for x, y, r in ((55.6, 20.0, 0.0), (55.6, -6.0, 0.0), (45.4, 34.0, math.pi), (45.4, 6.0, math.pi)): ps.append((x, y, r))
for x, y in ((20.0, 44.4), (88.0, 44.4), (63.0, 54.6), (30.0, 54.6)): ps.append((x, y, math.pi / 2 if y > 50 else -math.pi / 2))
altos = [subir(0, P.poste, K, M, x, Y(y), r, i == 0) for i, (x, y, r) in enumerate(ps)]
def arame(a, b):
    for dz in (0.0, 0.25, 0.5): P.fio(K, M, (a[0], Y(a[1]), 7.6 + dz), (b[0], Y(b[1]), 7.6 + dz), 0.7)
arame(ps[1], ps[0]); arame(ps[3], ps[2]); arame(ps[4], (45.4, 44.4)); arame(ps[7], ps[6])
for x, y in ((98.9, 12.0), (12.0, 44.0), (92.0, 55.2), (111.0, 60.0)): subir(HC, P.arvore, K, M, x, Y(y))

# ---------------------------------------------------------------------
# o que o jogo precisa
# ---------------------------------------------------------------------
ob_grades = B.grades(K); anda, alt, piso = ob_grades
ob = K.terminar('bar_' + VAR)
px = lambda m: round(m * B.PX)
def livre(p):
    k0, r0 = p['x'] // B.CEL, p['y'] // B.CEL
    for raio in range(40):
        for r in range(r0 - raio, r0 + raio + 1):
            for k in range(k0 - raio, k0 + raio + 1):
                if max(abs(r - r0), abs(k - k0)) == raio and 0 <= r < B.ROWS and 0 <= k < B.COLS and anda[r, k]:
                    p['x'], p['y'] = round((k + 0.5) * B.CEL), round((r + 0.5) * B.CEL); return p
    raise SystemExit('ponto sem chão: %s' % p)
def pt(x, y, **kw): return livre(dict(x=px(x), y=px(y), **kw))
spawns = [pt(50.5, 9.0, id='mandante1', rot='1º ESCALÃO', lado='mandante', jogador=True, entrada='porta_bar'),
          pt(50.5, 3.5, id='mandante2', rot='2º ESCALÃO', lado='mandante', entrada='porta_bar'),
          pt(MX, MY, id='visitante1', rot='DONOS DA CASA', lado='visitante', guarda=True, entrada='fuga_oeste'),
          pt(SX - 4.4, Y1 - 1.8, id='visitante2', rot='NA VARANDA', lado='visitante', guarda=True, entrada='fuga_oeste')]
entradas = [pt(BX - 1.6, MY, id='porta_bar', rot='BALCÃO DO BAR', lado='mandante', raio=30, dir=[1, 0]),
            pt(3.0, 49.5, id='fuga_oeste', rot='FIM DA RUA', lado='visitante', raio=48, dir=[-1, 0])]
fugas = [pt(x, y, raio=34) for x, y in ((50.5, 1.5), (50.5, 77.2), (1.6, 49.5), (116.6, 49.5), (105.0, 1.5), (105.0, 77.2))]
pm = [pt(20.0, 49.5), pt(50.5, 68.0), pt(105.0, 49.5)]
dados = dict(id='bar-' + VAR, base='bar', nivel=NIVEL, nome=CFG['nome'], largura=B.W_PX, altura=B.H_PX, celula=B.CEL,
             mascara=B.mascara_txt(anda), alturas=B.rle_txt(alt), pisos=B.rle_txt(piso),
             postes=[[px(a), px(-b), px(c), px(-d)] for a, b, c, d in K.postes],
             spawns=spawns, entradas=entradas, fugas=fugas, pmPostos=pm, escala=B.PX,
             dentro=[px(X0), px(Y0), px(X1), px(Y1)],                       # (chegando perto deste retângulo, o teto some)
             textos=dict(gatilho=dict(x=px(56.5), y=px(35.0), raio=px(12.0), lado='mandante', rot='FRENTE DO BAR',
                                      espera='os donos da casa ainda não te viram', aviso='gritaram lá dentro — o bar inteiro veio pra porta'),
                         faixas=dict(mandante=dict(x=px(45.0), y=px(14.0), len=60, dir=[-1, 0]), visitante=dict(x=px(X0 - 0.3), y=px(PORTA_L[0] - 2.5), len=60, dir=[1, 0]))))
with open(os.path.join(SAIDA, 'bar_%s.json' % VAR), 'w') as f: json.dump(dados, f, ensure_ascii=False)
B.exportar_glb(os.path.join(SAIDA, 'bar_%s.glb' % VAR), ob)
print('TRIANGULOS', sum(len(p.vertices) - 2 for p in ob.data.polygons))
am = int(os.environ.get('AMOSTRAS', '12'))
if '--vistas' in sys.argv:
    B.vistas(os.path.join(SAIDA, 'vista_%s' % VAR), [(50.0, Y(50.5), 3.0, 66.0, Y(36.0), 2.4), (47.0, Y(20.0), 3.0, 60.0, Y(36.0), 2.0)], amostras=am)
# sem o teto: é assim que o jogo mostra o salão, e a foto de cima (a cena 2D)
import bpy
for i, m in enumerate(ob.data.materials):
    if m.name.startswith('teto_'):
        for p in ob.data.polygons:
            if p.material_index == i: p.hide = True
import bmesh
bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.hide], context='FACES'); bm.to_mesh(ob.data); bm.free()
if '--vistas' in sys.argv:
    B.vistas(os.path.join(SAIDA, 'dentro_%s' % VAR), [(MX, Y(SS + 11.0), 16.0, MX + 1.0, Y(MY), 0.5), (X0 + 1.4, Y(SS - 0.6), 2.4, BX - 1.0, Y(SN + 2.5), 1.2)], amostras=am)
if '--sem-foto' not in sys.argv: B.foto_de_cima(os.path.join(SAIDA, 'bar_%s.png' % VAR), amostras=am)
print('PRONTO', VAR)

"""
AS TRETAS MARCADAS E AS EMBOSCADAS (o Blender, 23/12/2026)

    blender -b --factory-startup --python ferramentas/blender/tretas.py -- beco-a SAIDA/

O beco, o pátio do galpão, o campo de terra, o posto e a estrada, três variações
de cada. As fotos de antes servem de inspiração (o rego de esgoto do beco, os
contêineres e o monte de areia do pátio, o muro caído do campo, o ônibus fechado
por dois carros), as peças vêm do mapa 3D (pesadas.py). O jogo não muda: quem
ataca, o gatilho, a saída e os textos são os da cena-base.

  beco     a: entre casas, com o rego no meio · b: a favela, o beco que faz
           cotovelo, com vielas · c: o beco que abre num largo
  galpao   a: contêineres, areia, caminhão · b: o galpão aberto, de pilares · c: o ferro-velho
  campo    a: murado, com o muro caído · b: alambrado, arquibancada e bar · c: o terreno baldio
  posto    a: cobertura e conveniência · b: o posto de caminhão · c: o posto fechado
  estrada  a: entre muros de galpão · b: a rodovia no mato · c: a pista da favela, com passarela
"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import base as B, pecas as P, panos as PN, pesadas as S, interior
from pecas import Quadro
from quarteirao import Bairro

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['beco-a', '.']
(CENA, VAR), SAIDA = args[0].split('-'), args[1]
os.makedirs(SAIDA, exist_ok=True)
N = 'abc'.index(VAR); SEM = 300 + 10 * ['beco', 'galpao', 'campo', 'posto', 'estrada'].index(CENA) + N
rnd = random.Random(SEM); random.seed(SEM)
B.limpar(); T = B.gerar_texturas(SEM); MAT = B.Materiais(T); MAT('terra', 'terra', (0.80, 0.86, 1.0), 4.0); M = P.materiais_padrao(MAT); interior.materiais(MAT, T, M); S.materiais(MAT, M); K = B.Construtor(MAT)
Y = lambda yb: -yb
W, H, F, HC, PI = B.W, B.H, 45.0, 0.15, math.pi
I = interior.Interior(K, MAT, M, 0.0, 0.2, 3.6); ret, cx, bloq, subir = I.ret, I.cx, I.bloq, I.subir
NOMES = ['MERCADINHO', 'SALÃO', 'AÇAÍ', 'DEPÓSITO', 'PADARIA', 'BORRACHARIA', 'BAZAR', 'IGREJA', 'FARMÁCIA', 'OFICINA', 'GÁS', 'RAÇÕES']
POPULAR = {'terrea': 0.36, 'grade': 0.2, 'tijolo': 0.2, 'sobrado': 0.14, 'muro': 0.1}
FAVELA = {'tijolo': 0.62, 'sobrado': 0.2, 'terrea': 0.18}
GALPOES = [M['reboco0'], M['reboco6'], M['cont_cz'], M['branco'], M['reboco3']]
def bairro(tipos, favela=False, branco=0.2): return Bairro(K, M, rnd, tipos, favela=favela, HC=HC, nomes=NOMES, branco=branco)
def carro(x, y, r, k): P.carro(K, M, x, Y(y), r, M['carro'][k % 7])
def moto(x, y, r, k): P.moto(K, M, x, Y(y), r, M['carro'][k % 7])
def postes(lista, trafo=-1):
    for i, (x, y, r) in enumerate(lista): P.poste(K, M, x, Y(y), r, i == trafo)
    for a, b in zip(lista, lista[1:]):
        for dz in (0.0, 0.25, 0.5): P.fio(K, M, (a[0], Y(a[1]), 7.6 + dz), (b[0], Y(b[1]), 7.6 + dz), 0.7)
def capim(x0, x1, y0, y1, n, r=1.6, chao=True):
    """o capim ralo que nasce na beira"""
    for _ in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if chao: S.mancha(K, M, x, Y(y), r * rnd.uniform(0.6, 1.5), r * rnd.uniform(0.4, 0.9), 'grama', 0.01 + rnd.random() * 0.006, 12)
        S.mato(K, M, x, Y(y), r, 7, 0.45)
def sujeira(x0, x1, y0, y1, n, mats=('oleo', 'remendo')):
    for _ in range(n): S.mancha(K, M, rnd.uniform(x0, x1), Y(rnd.uniform(y0, y1)), rnd.uniform(0.4, 1.4), rnd.uniform(0.3, 0.9), rnd.choice(mats), 0.008 + rnd.random() * 0.004, 12, rnd.random() * 3)
def galpoes(x0, x1, y, lado, nomes, d=14):
    """a fileira de galpões com a frente em y (`lado` 's': olha pro sul)"""
    x = x0
    while x < x1 - 7:
        w = min(rnd.uniform(11, 17), x1 - x); w = x1 - x if x1 - x - w < 7 else w
        P.galpao(Quadro(K, x, Y(y), 0.0) if lado == 's' else Quadro(K, x + w, Y(y), PI), M, w - 0.3, d, rnd.choice(GALPOES), rnd, nomes.pop() if nomes else None); x += w
def tracejado(x0, x1, y, w=0.06, mat='faixa_am', passo=5.0, comp=2.4):
    x = x0
    while x < x1: ret(x, x + comp, y - w, y + w, 0.012, M[mat]); x += passo
casa, textos, dentro_v = None, {}, []

# =====================================================================
if CENA == 'beco':
    ret(-F, W + F, -F, H + F, 0.0, M['viela'])
    BA = bairro(FAVELA if VAR == 'b' else POPULAR, VAR == 'b'); BA.HC = 0.02
    def rego(pts):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            if y0 == y1: ret(min(x0, x1), max(x0, x1), y0 - 0.16, y0 + 0.16, 0.014, M['escuro']); ret(min(x0, x1), max(x0, x1), y0 - 0.3, y0 - 0.16, 0.02, M['concreto']); ret(min(x0, x1), max(x0, x1), y0 + 0.16, y0 + 0.3, 0.02, M['concreto'])
            else: ret(x0 - 0.16, x0 + 0.16, min(y0, y1), max(y0, y1), 0.014, M['escuro'])
    def lado(x0, x1, y, para, prof=10.0):
        """as casas de x0 a x1 com a frente em y; o fundo é fechado"""
        n = (0, -1) if para == 's' else (0, 1); BA.fileira((x0, Y(y)), (x1, Y(y)), n, prof - 1.5, prof)
        if para == 's': bloq(x0, x1, -F, y, 3.0); BA.miolo(x0, x1, y - 36, y - prof)
        else: bloq(x0, x1, y, H + F, 3.0); BA.miolo(x0, x1, y + prof, y + 36)
    if VAR == 'a':
        y0, y1 = 34.2, 44.8; vn, vs = [(38.0, 40.4), (79.0, 81.2)], [(57.0, 59.4), (95.0, 97.0)]
        for y, para, vs_ in ((y0, 's', vn), (y1, 'n', vs)):
            x = -F
            for a, b in vs_ + [(W + F, 0)]: lado(x, a, y, para); x = b
        rego([(-F, 39.6), (W + F, 39.6)]); meio = 39.4
        for a, b in vn: ret((a + b) / 2 - 0.1, (a + b) / 2 + 0.1, -F, 39.6, 0.014, M['escuro']); P.varal(Quadro(K, a, Y(30.0), 0.0), M, 0.1, b - a - 0.1, 0.0, 4.4)
        for a, b in vs: ret((a + b) / 2 - 0.1, (a + b) / 2 + 0.1, 39.6, H + F, 0.014, M['escuro'])
        for x, y in ((21, 35.4), (47, 43.8), (71, 35.2), (103, 43.6)): S.mancha(K, M, x, Y(y), 2.6, 1.1, 'terra', 0.012); S.mato(K, M, x, Y(y), 1.6, 9)
        postes([(8.0, 34.9, -PI / 2), (41.5, 34.9, -PI / 2), (77.5, 34.9, -PI / 2), (110.0, 34.9, -PI / 2)], 1)
        carro(33.0, 35.6, 0.0, 3); moto(62.5, 44.0, 0.1, 2); moto(64.6, 44.0, 0.1, 5); moto(88.0, 35.1, 0.0, 1)
        subir(0, P.mesa_de_bar, K, M, 54.5, Y(43.4), rnd, 3); P.sacos_de_lixo(K, M, 81.8, Y(43.9), 5); P.entulho(K, M, 28.5, Y(43.7), rnd); P.engradados(K, M, 52.6, Y(44.2), 4); P.lixeira(K, M, 98.0, Y(44.0))
        ma, vi, oe, le = (12.0, meio), (106.0, meio), (3.0, meio), (115.0, meio); fg = [(39.2, 2.0), (58.2, 76.5), (80.1, 2.0), (96.0, 76.5)]
    elif VAR == 'b':
        # o cotovelo: vem por cima até o meio, desce e segue por baixo; duas vielas cortam caminho
        a0, a1, b0, b1 = 27.0, 35.4, 43.0, 51.6; X = 54.0; X2 = 63.6
        lado(-F, 30.0, a0, 's'); lado(32.4, X2, a0, 's'); lado(X2, 90.0, b0, 's', 9.0); lado(92.2, W + F, b0, 's', 9.0)
        for a, b in ((-F, 34.0), (36.4, X)): lado(a, b, a1, 'n', 9.0)
        lado(X, 78.0, b1, 'n'); lado(80.4, W + F, b1, 'n')
        # a viela do sul (34–36,4) sai na parte de baixo do cotovelo por trás das casas
        rego([(-F, 31.2), (58.8, 31.2), (58.8, 47.3), (W + F, 47.3)])
        for k in range(5): cx(X, X2, 36.0 + k * 0.6, 36.6 + k * 0.6, 0.0, 0.10 - k * 0.02, M['concreto'])
        P.varal(Quadro(K, X, Y(39.0), 0.0), M, 0.1, X2 - X - 0.1, 0.0, 5.2); P.varal(Quadro(K, 30.0, Y(22.0), 0.0), M, 0.1, 2.3, 0.0, 4.6)
        for k in range(7): x = 6 + k * 7.2; P.fio(K, M, (x, Y(a0), 5.6), (x + 3.5, Y(a1), 5.9), 0.6)
        for k in range(7): x = 66 + k * 7.0; P.fio(K, M, (x, Y(b0), 5.6), (x + 3.0, Y(b1), 5.9), 0.6)
        postes([(9.0, 27.6, -PI / 2), (44.0, 27.6, -PI / 2), (63.0, 34.0, PI)], 1); postes([(66.5, 51.0, PI / 2), (100.0, 51.0, PI / 2)])
        moto(22.0, 34.8, 0.0, 2); moto(48.0, 27.8, 0.0, 0); moto(86.0, 50.9, 0.0, 4); moto(88.0, 50.9, 0.1, 1); P.sacos_de_lixo(K, M, 55.2, Y(34.6), 5); P.entulho(K, M, 62.2, Y(44.2), rnd); P.mesa_de_bar(K, M, 74.0, Y(44.6), rnd, 3)
        for x, y in ((40, 34.8), (70.5, 50.8), (102, 43.8)): S.tambor(K, M, x, Y(y), 'lona_az')
        ma, vi, oe, le = (12.0, 31.2), (106.0, 47.3), (3.0, 31.2), (115.0, 47.3); fg = [(31.2, 2.0), (91.1, 2.0), (35.2, 76.0), (79.2, 76.0)]
    else:
        # o largo no meio: a terra batida, a mangueira, a barraca, o beco entrando dos dois lados
        y0, y1 = 35.0, 43.6; LX0, LX1, LY0, LY1 = 43.0, 74.0, 25.0, 52.0
        lado(-F, LX0, y0, 's'); lado(LX1, W + F, y0, 's'); lado(-F, LX0, y1, 'n'); lado(LX1, W + F, y1, 'n')
        lado(LX0, 57.0, LY0, 's'); lado(59.6, LX1, LY0, 's'); lado(LX0, 64.0, LY1, 'n'); lado(66.4, LX1, LY1, 'n')
        ret(LX0, LX1, LY0, LY1, 0.01, M['terra'])
        for x0, x1, y_ in ((LX0, LX1, LY0 + 0.5), (LX0, LX1, LY1 - 0.5)): ret(x0, x1, y_ - 0.5, y_ + 0.5, 0.02, M['concreto'])
        rego([(-F, 39.3), (LX0, 39.3)]); rego([(LX1, 39.3), (W + F, 39.3)])
        P.arvore_grande(K, M, 49.5, Y(29.8), rnd); P.arvore_grande(K, M, 68.5, Y(47.6), rnd)
        P.banco_concreto(K, M, 53.6, Y(28.4), 3.0); P.quiosque(K, M, 69.5, Y(28.2), 0.0, M['lona_az'], 'BAR DO LARGO'); P.trave(K, M, 45.0, Y(46.5), 0.0, 2.4, 1.6)
        capim(LX0 + 1, LX0 + 5, 48.5, 51, 4, 1.2); capim(LX1 - 5, LX1 - 1, LY0 + 6, LY0 + 9, 3, 1.1); capim(60, 63, 50, 51.2, 2, 1.0)
        carro(52.0, 50.4, 0.05, 6); moto(58.5, 50.6, 0.3, 2); moto(60.2, 50.6, 0.3, 3); P.sacos_de_lixo(K, M, 73.0, Y(33.4), 4); P.entulho(K, M, 30.0, Y(42.7), rnd); P.engradados(K, M, 66.4, Y(26.2), 4)
        postes([(6.0, 35.6, -PI / 2), (40.0, 35.6, -PI / 2), (77.0, 35.6, -PI / 2), (111.0, 35.6, -PI / 2)], 2)
        ma, vi, oe, le = (12.0, 39.3), (106.0, 39.3), (3.0, 39.3), (115.0, 39.3); fg = [(58.3, 2.0), (65.2, 76.0)]
    # as bocas do beco: a rua de asfalto que se vê nas pontas
    sp = [dict(p=ma, id='mandante1', rot='NOSSO BONDE', lado='mandante', jogador=True, entrada='boca_leste'), dict(p=vi, id='visitante1', rot='BONDE DELES', lado='visitante', guarda=True, entrada='boca_oeste')]
    en = [dict(p=oe, id='boca_oeste', rot='BOCA DO BECO', lado='visitante', raio=46, dir=[-1, 0]), dict(p=le, id='boca_leste', rot='FIM DO BECO', lado='mandante', raio=46, dir=[1, 0])]
    fg = [oe, le] + fg; pm = [(5.0, oe[1] + 2), (113.0, le[1] - 2)]
    fora = [(ma[0] - 4, Y(ma[1] + 0.5), 2.6, 60.0, Y(ma[1]), 1.6), (62.0, Y(62.0), 17.0, 58.0, Y(39.0), 0.5)]

elif CENA == 'galpao':
    ret(-F, W + F, -F, H + F, 0.0, M['asfalto'])
    X0, X1, Y0, Y1 = 22.0, 96.0, 17.0, 63.0                   # o pátio
    BA = bairro(POPULAR if VAR != 'c' else {**FAVELA, 'comercio': 0.1}, VAR == 'c')
    RW, RE = (X0 - 11.0, X0 - 2.0), (X1 + 2.0, X1 + 11.0)     # as ruas dos dois lados
    BA.quadra(-F, RW[0], -F, H + F, 'e'); BA.quadra(RE[1], W + F, -F, H + F, 'w')
    for a, b in ((RW[1], X0), (X1, RE[0])): cx(a, b, -F, H + F, 0, HC, M['meiofio'], mats={'topo': M['calcada']}); K.piso([(a, Y(-F)), (b, Y(-F)), (b, Y(H + F)), (a, Y(H + F))], HC)
    for a in ((RW[0] + RW[1]) / 2, (RE[0] + RE[1]) / 2):
        for k in range(-8, 24): ret(a - 0.06, a + 0.06, k * 5, k * 5 + 2.4, 0.012, M['faixa_am'])
    ret(X0, X1, -F, H + F, 0.006, M['concreto'] if VAR != 'c' else M['terra'])
    GW, GE = 40.0, 52.0                                        # onde ficam os portões (y)
    S.muro(K, M, (X0, Y(Y0)), (X0, Y(Y1)), 2.7, vaos=[(GW - 3 - Y0, GW + 3 - Y0)], pich=2); S.muro(K, M, (X1, Y(Y1)), (X1, Y(Y0)), 2.7, vaos=[(Y1 - GE - 3, Y1 - GE + 3)], pich=2)
    S.portao(K, M, X0, Y(GW), -PI / 2, 6.0); S.portao(K, M, X1, Y(GE), PI / 2, 6.0)
    for x, y in ((X0, GW), (X1, GE)): cx(min(x, x + 2 * (1 if x > 50 else -1)), max(x, x + 2 * (1 if x > 50 else -1)), y - 3, y + 3, HC, HC + 0.01, M['concreto'])
    # o fundo do sul: as casas de costas pro muro
    vao = [(34.0, 41.0)] if VAR == 'a' else []
    S.muro(K, M, (X0, Y(Y1)), (X1, Y(Y1)), 2.7, vaos=[(a - X0, b - X0) for a, b in vao], pich=3)
    BA.miolo(X0 + 0.5, X1 - 0.5, Y1 + (7.0 if vao else 1.0), Y1 + 24); bloq(X0, X1, Y1 + (7.0 if vao else 0), H + F, 3.0)
    capim(X0 + 1, X0 + 2.6, Y0 + 3, Y1 - 2, 8, 1.1); capim(X0 + 3, X1 - 3, Y1 - 1.6, Y1 - 0.7, 14, 0.9); sujeira(X0 + 4, X1 - 4, Y0 + 5, Y1 - 4, 22)
    nomes = ['TRANSPORTES', 'DEPÓSITO 2', 'CEREAIS', 'MADEIREIRA', 'RECICLAGEM']; rnd.shuffle(nomes)
    if VAR == 'a':
        galpoes(X0, X1, Y0 + 3.0, 's', nomes); bloq(X0, X1, -F, Y0 + 3.0, 6.0)
        for a, b, c, r in ((33.0, 26.5, 'cont_vm', 0.0), (33.2, 29.6, 'cont_cz', 0.03), (84.0, 33.0, 'cont_az', PI / 2), (86.9, 32.6, 'cont_vm', PI / 2)): S.conteiner(K, M, a, Y(b), r, c)
        S.conteiner(K, M, 33.4, Y(26.8), 0.05, 'cont_az', 2.62)
        S.caminhao(K, M, 54.0, Y(50.0), 0.06, 'branco', 'cacamba'); S.monte(K, M, 63.5, Y(48.0), 2.4, 1.5); S.monte(K, M, 67.2, Y(50.4), 1.7, 1.0, 'terra')
        for x, y in ((44.0, 28.0), (45.6, 28.2), (44.6, 30.0), (66.0, 29.0), (67.6, 29.2)): S.paletes(K, M, x, Y(y), rnd.random() * 0.4, rnd.randint(4, 9))
        for x, y in ((29.0, 52.0), (30.2, 53.0), (28.6, 54.2), (78.0, 57.0), (79.0, 58.2)): S.tambor(K, M, x, Y(y))
        S.tambor(K, M, 31.8, Y(54.8), deitado=0.6); S.muro_caido(K, M, 37.5, Y(Y1), 6.0, 2.4); S.muro_caido(K, M, 38.0, Y(Y1 + 3), 5.0, 2.0); S.pneus(K, M, 90.5, Y(58.0), 5); S.pneus(K, M, 91.4, Y(58.6), 3)
        ma, vi = (32.0, 47.0), (80.0, 41.0); fg = [(37.5, 68.0)]
    elif VAR == 'b':
        # o galpão aberto no meio do pátio: os pilares, o telhado de treliça (some quando o líder chega), a carga empilhada
        nomes2 = list(nomes); galpoes(X0, X1, 9.0, 's', nomes2, 12); bloq(X0, X1, -F, 9.4, 6.0); S.muro(K, M, (X0, Y(9.0)), (X0, Y(Y0)), 2.7); S.muro(K, M, (X1, Y(Y0)), (X1, Y(9.0)), 2.7)
        gx0, gx1, gy0, gy1 = 40.0, 78.0, 22.0, 46.0; casa = (gx0, gy0, gx1, gy1); ret(gx0, gx1, gy0, gy1, 0.02, M['laje']); PH = 6.2
        for x in range(5):
            for y in (gy0 + 0.3, (gy0 + gy1) / 2, gy1 - 0.3): px = gx0 + 0.3 + x * (gx1 - gx0 - 0.6) / 4; cx(px - 0.22, px + 0.22, y - 0.22, y + 0.22, 0, PH, M['concreto']); cx(px - 0.24, px + 0.24, y - 0.24, y + 0.24, 0, 1.0, M['amarelo']); bloq(px - 0.3, px + 0.3, y - 0.3, y + 0.3, PH)
        def cobertura():
            ym = (gy0 + gy1) / 2
            for a, b in ((gy0 - 0.6, ym), (gy1 + 0.6, ym)):
                K.quad((gx0 - 0.6, Y(a), PH), (gx1 + 0.6, Y(a), PH), (gx1 + 0.6, Y(b), PH + 2.4), (gx0 - 0.6, Y(b), PH + 2.4), M['fibro'])
            for x in range(9):
                px = gx0 + 0.3 + x * (gx1 - gx0 - 0.6) / 8; K.tubo((px, Y(gy0), PH - 0.05), (px, Y(gy1), PH - 0.05), 0.05, M['ferro'], 4)
                for a in (gy0, gy1): K.tubo((px, Y(a), PH - 0.05), (px, Y(ym), PH + 2.3), 0.05, M['ferro'], 4)
        I.teto(cobertura)
        for x, y, n in ((44.0, 25.0, 8), (45.5, 25.0, 6), (44.2, 26.5, 7), (72.0, 26.0, 9), (73.6, 26.2, 5), (60.0, 24.4, 6)): S.paletes(K, M, x, Y(y), rnd.random() * 0.2, n)
        for k in range(3): cx(50.0 + k * 1.3, 51.1 + k * 1.3, 24.2, 25.4, 0, rnd.uniform(0.9, 1.6), M['isopor'])
        bloq(50.0, 53.7, 24.2, 25.4, 1.2)
        S.caminhao(K, M, 84.5, Y(30.0), PI / 2, 'lona_az', 'bau'); S.caminhao(K, M, 88.6, Y(30.4), PI / 2, 'branco', 'bau', 'cont_az'); S.caminhao(K, M, 58.0, Y(57.5), PI, 'lona_vm', 'grade'); S.conteiner(K, M, 29.0, Y(24.0), PI / 2, 'cont_vm'); S.conteiner(K, M, 32.2, Y(24.2), PI / 2, 'cont_cz')
        for x, y in ((70.0, 60.6), (71.0, 60.9), (72.1, 60.5)): S.tambor(K, M, x, Y(y), 'lona_az')
        ma, vi = (30.0, 47.0), (74.0, 38.0); fg = []; dentro_v = [(38.0, Y(58.0), 9.0, 60.0, Y(33.0), 0.5)]
    else:
        # o ferro-velho: as pilhas de carro, a carcaça de ônibus, a sucata, o barraco do vigia
        S.muro(K, M, (X0, Y(Y0)), (X1, Y(Y0)), 2.7, 'cru', pich=3); BA.miolo(X0 + 0.5, X1 - 0.5, Y0 - 24, Y0 - 1.0); bloq(X0, X1, -F, Y0, 3.0)
        def pilha(x, y, r, n):
            for i in range(n):
                z = i * 1.2; P.carro(K, M, x + rnd.uniform(-0.15, 0.15), Y(y) + rnd.uniform(-0.1, 0.1), r + rnd.uniform(-0.08, 0.08), rnd.choice([M['ferrugem']] * 2 + M['carro']), oz=z - 0.2)
        for k in range(7):
            pilha(29.0 + k * 4.6, 20.0, 0.0, rnd.randint(1, 3))
        for k in range(4): pilha(92.5, 24.0 + k * 4.8, PI / 2, rnd.randint(1, 3))
        for x, y, r, n in ((45.0, 32.0, 0.4, 1), (60.0, 55.5, 0.1, 2), (64.8, 55.8, 0.0, 1), (72.0, 35.0, 1.2, 2), (40.0, 58.5, 0.0, 2)): pilha(x, y, r, n)
        S.onibus(K, M, 78.0, Y(22.0), 0.02, 'cont_cz', None, True); S.onibus(K, M, 32.5, Y(52.0), PI / 2 + 0.05, 'ferrugem', None, True)
        for x, y in ((52.0, 44.5), (76.0, 47.5)): S.monte(K, M, x, Y(y), 2.2, 1.5, 'ferrugem'); [K.caixa(x + rnd.uniform(-2, 2), Y(y) + rnd.uniform(-1.6, 1.6), rnd.uniform(0.1, 0.9), rnd.uniform(0.3, 1.3), rnd.uniform(0.05, 0.3), rnd.uniform(0.05, 0.4), M[rnd.choice(['aluminio', 'ferrugem', 'cont_az', 'ferro', 'enrolar'])], rot=rnd.random() * 3) for _ in range(26)]
        for k in range(9): S.pneus(K, M, 84.0 + (k % 5) * 0.8, Y(60.6 + (k // 5) * 0.8), rnd.randint(2, 6))
        for x, y in ((56.0, 21.5), (57.0, 21.0), (66.5, 60.0)): S.tambor(K, M, x, Y(y))
        P.casa_tijolo(Quadro(K, 26.0, Y(33.0), PI / 2), M, 5.0, 3.6, rnd, 1, False); P.arvore(K, M, 88.0, Y(43.0))
        capim(X0 + 6, X1 - 6, 23, 26, 9, 1.4); capim(48, 80, 57, 61, 8, 1.4)
        ma, vi = (38.0, 45.0), (84.0, 40.0); fg = []
    postes([(X0 - 1.0, 8.0, PI), (X0 - 1.0, 33.0, PI), (X0 - 1.0, 60.0, PI)], 1); postes([(X1 + 1.0, 12.0, 0.0), (X1 + 1.0, 40.0, 0.0), (X1 + 1.0, 70.0, 0.0)])
    carro(RW[0] + 1.2, 26.0, PI / 2, 0); carro(RE[1] - 1.2, 38.0, PI / 2, 3); carro(RE[0] + 1.2, 65.0, -PI / 2, 5); moto(RW[1] - 0.8, 47.0, 0.2, 2)
    sp = [dict(p=ma, id='mandante1', rot='NOSSO BONDE', lado='mandante', jogador=True, entrada='boca_leste'), dict(p=vi, id='visitante1', rot='BONDE DELES', lado='visitante', guarda=True, entrada='boca_oeste')]
    en = [dict(p=(X0 + 1.5, GW), id='boca_oeste', rot='PORTÃO DE TRÁS', lado='visitante', raio=46, dir=[-1, 0]), dict(p=(X1 - 1.5, GE), id='boca_leste', rot='PORTÃO DA RUA', lado='mandante', raio=46, dir=[1, 0])]
    fg = [(RW[0] + 4, 1.5), (RW[0] + 4, 77.0), (RE[0] + 4, 1.5), (RE[0] + 4, 77.0)] + fg; pm = [(RW[0] + 4, 58.0), (RE[0] + 4, 30.0)]
    fora = [(X0 + 4, Y(Y1 + 13), 15.0, 60.0, Y(38.0), 0.5), (ma[0] - 4, Y(ma[1] + 6), 2.8, 72.0, Y(35.0), 1.6)]

elif CENA == 'campo':
    ret(-F, W + F, -F, H + F, 0.0, M['terra'])
    FX0, FX1, FY0, FY1 = 26.0, 94.0, 19.0, 61.0
    BA = bairro(FAVELA if VAR == 'b' else POPULAR, VAR == 'b')
    BA.quadra(-F, 13.0, -F, H + F, 'e'); BA.quadra(106.0, W + F, -F, H + F, 'w')
    for a, b in ((15.0, 22.0), (98.0, 104.0)): ret(a, b, -F, H + F, 0.008, M['asfalto'])
    BA.quadra(24.0, 96.0, -F, 9.5, 's', s=1.6); BA.quadra(24.0, 96.0, 70.5, H + F, 'n', s=1.6)
    def linha(x0, x1, y0, y1): ret(x0, x1, y0, y1, 0.014, M['faixa'])
    mx, my = (FX0 + FX1) / 2, (FY0 + FY1) / 2; CX0, CX1, CY0, CY1 = FX0 + 5, FX1 - 5, FY0 + 4, FY1 - 4
    def riscos(falha=0.35):
        """a cal do campo, apagada em pedaços"""
        def seg(x0, y0, x1, y1):
            L = max(abs(x1 - x0), abs(y1 - y0)); n = int(L / 1.6)
            for i in range(n):
                if rnd.random() < falha: continue
                a, b = i / n, (i + 0.92) / n; xa, xb, ya, yb = x0 + (x1 - x0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * a, y0 + (y1 - y0) * b; linha(min(xa, xb) - 0.05, max(xa, xb) + 0.05, min(ya, yb) - 0.05, max(ya, yb) + 0.05)
        for p in ((CX0, CY0, CX1, CY0), (CX0, CY1, CX1, CY1), (CX0, CY0, CX0, CY1), (CX1, CY0, CX1, CY1), (mx, CY0, mx, CY1)): seg(*p)
        for s, x in ((1, CX0), (-1, CX1)): seg(x, my - 8, x + s * 7, my - 8); seg(x, my + 8, x + s * 7, my + 8); seg(x + s * 7, my - 8, x + s * 7, my + 8)
        for k in range(28):
            if rnd.random() > falha: a = 6.283 * k / 28; linha(mx + math.cos(a) * 5 - 0.25, mx + math.cos(a) * 5 + 0.25, my + math.sin(a) * 5 - 0.05, my + math.sin(a) * 5 + 0.05)
    def lama(n):
        for _ in range(n): S.mancha(K, M, rnd.uniform(CX0, CX1), Y(rnd.uniform(CY0, CY1)), rnd.uniform(1, 3), rnd.uniform(0.7, 1.8), 'areia', 0.009 + rnd.random() * 0.004, 14)
    lama(16)
    if VAR == 'a':
        S.muro(K, M, (FX0, Y(FY0)), (FX1, Y(FY0)), 2.4, vaos=[(33.0, 40.0)], pich=4); S.muro(K, M, (FX0, Y(FY1)), (FX1, Y(FY1)), 2.4, vaos=[(58.0, 62.0)], pich=4)
        S.muro(K, M, (FX0, Y(FY0)), (FX0, Y(FY1)), 2.4, vaos=[(18.0, 23.0)], pich=2); S.muro(K, M, (FX1, Y(FY0)), (FX1, Y(FY1)), 2.4, vaos=[(19.0, 24.0)], pich=2)
        S.muro_caido(K, M, FX0 + 36.5, Y(FY0), 7.0, 2.6); riscos()
        for x, r in ((CX0, 0.0), (CX1, PI)): P.trave(K, M, x, Y(my), r, 6.0, 2.3)
        capim(FX0 + 1, FX0 + 4, FY0 + 2, FY1 - 2, 14, 1.8); capim(FX1 - 4, FX1 - 1, FY0 + 2, FY1 - 2, 14, 1.8); capim(FX0 + 6, FX1 - 6, FY1 - 2.6, FY1 - 1, 10, 1.5); capim(FX0 + 6, FX0 + 30, FY0 + 1, FY0 + 2.6, 6, 1.5)
        ma, vi, oe, le = (38.0, 44.0), (81.0, 36.0), (FX0 + 1.6, FY0 + 20.5), (FX1 - 1.6, FY0 + 21.5); fg = []
    elif VAR == 'b':
        P.alambrado(K, M, [(FX0, Y(FY1)), (FX1, Y(FY1)), (FX1, Y(FY0)), (FX0, Y(FY0))], 3.4, vaos=[(0, 14.0, 19.0), (0, 50.0, 55.0), (1, 18.0, 23.0), (2, 30.0, 36.0), (3, 18.0, 23.0)]); riscos(0.12)
        for x, r in ((CX0, 0.0), (CX1, PI)): P.trave(K, M, x, Y(my), r, 6.0, 2.3)
        for k in range(4): cx(44.0, 76.0, 17.2 - k * 0.85, 18.05 - k * 0.85, 0, 0.42 * (k + 1), M['concreto'], mats={'topo': M['verde_gasto'] if k % 2 else M['concreto']})       # a arquibancadinha
        bloq(44.0, 76.0, 14.6, 18.05, 1.7)
        P.quiosque(K, M, 34.0, Y(65.6), PI, M['lona_vm'], 'BAR DO CAMPO'); P.casa_terrea(Quadro(K, 74.0, Y(66.0), 0.0), M, 8.0, 4.0, M['reboco3'], rnd); bloq(74.0, 82.0, 62.0, 66.0, 3)
        for x, y in ((FX0 + 1.0, FY0 + 1), (FX1 - 1.0, FY0 + 1), (FX0 + 1.0, FY1 - 1), (FX1 - 1.0, FY1 - 1)): P.poste_led(K, M, x, Y(y), [math.atan2(Y(my) - Y(y), mx - x)], 11.0)
        capim(FX0 + 1, FX1 - 1, FY1 - 2, FY1 - 0.8, 9, 1.0); capim(FX0 + 1, FX0 + 3, FY0 + 2, FY1 - 2, 6, 1.1); PN.bandeirinhas(K, M, (30.0, Y(63.6), 3.2), (44.0, Y(66.0), 4.2)); PN.bandeirinhas(K, M, (44.0, Y(66.0), 4.2), (74.0, Y(65.8), 3.2))
        ma, vi, oe, le = (38.0, 44.0), (81.0, 36.0), (FX0 + 1.6, FY1 - 20.5), (FX1 - 1.6, FY1 - 20.5); fg = []
    else:
        # o terreno baldio: sem muro de um lado, o trilho batido na diagonal, o entulho, a mangueira, o barracão sem telhado
        S.muro(K, M, (FX0, Y(FY0 - 3)), (FX1, Y(FY0 - 3)), 2.2, 'cru', vaos=[(12.0, 18.0), (52.0, 56.0)], pich=3); S.muro(K, M, (FX1, Y(FY0 - 3)), (FX1, Y(FY0 + 14)), 2.2, 'cru', pich=1)
        for k in range(11): S.mancha(K, M, 24 + k * 7.2, Y(57 - k * 3.4), 4.6, 1.7, 'areia', 0.016 + k * 0.0015, 14, 0.44)
        for x, r in ((CX0 + 4, 0.0), (CX1 - 8, PI)): P.trave(K, M, x, Y(my), r, 4.0, 2.0)
        for x, y in ((31.0, 24.0), (88.0, 55.0), (63.0, 63.0)): P.arvore_grande(K, M, x, Y(y), rnd)
        # o barracão: as paredes de bloco pela metade
        for a, b, v in (((70.0, 20.0), (84.0, 20.0), [(5, 6.5)]), ((84.0, 20.0), (84.0, 29.0), []), ((70.0, 29.0), (84.0, 29.0), [(4.0, 8.0)]), ((70.0, 20.0), (70.0, 29.0), [(3.0, 5.0)])): S.muro(K, M, (a[0], Y(a[1])), (b[0], Y(b[1])), 1.7, 'tijolo', vaos=v)
        for x, y in ((45.0, 22.0), (47.2, 22.8), (52.0, 58.5), (33.0, 50.0), (78.0, 46.0)): P.entulho(K, M, x, Y(y), rnd)
        S.monte(K, M, 41.0, Y(57.0), 2.2, 1.4, 'terra'); P.sacos_de_lixo(K, M, 49.5, Y(21.6), 8); P.sacos_de_lixo(K, M, 80.0, Y(62.5), 6); S.pneus(K, M, 55.0, Y(24.0), 2); S.tambor(K, M, 56.2, Y(23.4)); carro(37.0, 30.0, 0.7, 5)
        capim(FX0, FX1, FY0, FY0 + 8, 16, 2.0); capim(FX0 + 22, FX1, FY1 - 6, FY1 + 4, 18, 2.0); capim(FX0, FX0 + 7, FY0 + 6, FY1 - 6, 7, 1.8); capim(70, 90, 32, 44, 5, 1.6)
        ma, vi, oe, le = (36.0, 45.0), (82.0, 37.0), (FX0 + 1, 40.0), (FX1 + 1, 40.0); fg = [(FX0 + 15, 11.0)]
    postes([(23.0, 6.0, PI), (23.0, 36.0, PI), (23.0, 66.0, PI)], 1); postes([(97.0, 12.0, 0.0), (97.0, 44.0, 0.0), (97.0, 74.0, 0.0)])
    for x, y, r, k in ((16.2, 24.0, PI / 2, 0), (16.2, 52.0, PI / 2, 3), (102.8, 30.0, PI / 2, 2), (48.0, 11.4, 0.0, 5), (62.0, 68.4, 0.05, 4)): carro(x, y, r, k)
    for x, y in ((20.6, 40.0), (20.6, 41.4), (54.0, 68.6), (55.6, 68.4), (99.4, 50.0)): moto(x, y, 0.3, int(x))
    for x, y in ((24.6, 13.0), (95.5, 66.5)): P.arvore(K, M, x, Y(y))
    sp = [dict(p=ma, id='mandante1', rot='NOSSO BONDE', lado='mandante', jogador=True, entrada='boca_leste'), dict(p=vi, id='visitante1', rot='BONDE DELES', lado='visitante', guarda=True, entrada='boca_oeste')]
    en = [dict(p=oe, id='boca_oeste', rot='PORTÃO DO OESTE', lado='visitante', raio=46, dir=[-1, 0]), dict(p=le, id='boca_leste', rot='PORTÃO DO LESTE', lado='mandante', raio=46, dir=[1, 0])]
    fg = [(18.5, 1.5), (18.5, 77.0), (101.0, 1.5), (101.0, 77.0)] + fg; pm = [(18.5, 62.0), (101.0, 20.0)]
    fora = [(30.0, Y(FY1 + 15), 17.0, 60.0, Y(38.0), 0.5), (ma[0] - 6, Y(ma[1] + 6), 2.8, 72.0, Y(33.0), 1.6)]

else:                                                          # as emboscadas: nós no ônibus, eles vindo pela pista
    # `bus`: [(x, y, rumo)] o nosso e o segundo (a caravana grande desce dos dois); a porta fica no lado −y do quadro
    def portas(x, y, r):
        Q = Quadro(K, x, Y(y), r); saida = []
        for px in (5.15, -0.9):
            a = Q.p(px, -2.1); d = (math.sin(r), math.cos(r)); saida.append(dict(x=round(a[0] * B.PX), y=round(-a[1] * B.PX), dx=round(math.sin(r), 2), dy=round(math.cos(r), 2)))
        return saida
    if CENA == 'posto':
        R0, R1 = 62.0, 72.0; ret(-F, W + F, -F, H + F, 0.0, M['terra'] if VAR == 'b' else M['concreto']); ret(-F, W + F, R0, R1, 0.008, M['asfalto'])
        tracejado(-40, 160, (R0 + R1) / 2); [ret(-F, W + F, y - 0.06, y + 0.06, 0.012, M['faixa']) for y in (R0 + 0.4, R1 - 0.4)]
        ret(-F, W + F, R1, R1 + 4, 0.01, M['terra']); capim(-10, W + 10, R1 + 1.5, R1 + 4, 26, 1.6)
        PX0, PX1, PY0 = 18.0, 100.0, 12.0
        nomes = ['PNEUS', 'AUTO PEÇAS', 'ATACADO', 'MOTEL', 'SUCATA', 'CEREAIS', 'GESSO', 'VIDROS']; rnd.shuffle(nomes); galpoes(-F, W + F, R1 + 5, 'n', nomes); bloq(-F, W + F, R1 + 4.6, H + F, 5.0)
        if VAR != 'b':
            S.muro(K, M, (PX0, Y(PY0)), (PX1, Y(PY0)), 2.7, pich=2); S.muro(K, M, (PX0, Y(PY0)), (PX0, Y(R0 - 4)), 2.7, pich=1); S.muro(K, M, (PX1, Y(PY0)), (PX1, Y(R0 - 4)), 2.7, pich=1)
            BA = bairro({**POPULAR, 'comercio': 0.2}); bloq(-F, PX0, -F, R0 - 3, 3.0); bloq(PX1, W + F, -F, R0 - 3, 3.0); bloq(-F, W + F, -F, PY0, 3.0)
            BA.fileira((-F, Y(R0 - 3)), (PX0 - 0.3, Y(R0 - 3)), (0, -1), 9, 11); BA.fileira((PX1 + 0.3, Y(R0 - 3)), (W + F, Y(R0 - 3)), (0, -1), 9, 11); BA.miolo(-F, PX0 - 0.3, 12, R0 - 14.2); BA.miolo(PX1 + 0.3, W + F, 12, R0 - 14.2); BA.miolo(-F, W + F, -24, PY0 - 0.5)
        def loja(x0, x1, y0, y1, nome, cor, vit=True):
            h = 3.4; cx(x0, x1, y0, y1, 0, h, cor, mats={'topo': M['laje']}); Q = Quadro(K, x0, Y(y1), 0.0); w = x1 - x0
            cx(x0 - 0.1, x1 + 0.1, y1 - 0.3, y1 + 0.12, h, h + 0.9, M['vermelho' if VAR == 'a' else 'lona_az']); Q.texto(nome, w / 2, -0.15, h + 0.45, 0.55, M['branco'], 0.03)
            if vit:
                Q.caixa(w * 0.36, -0.03, 0.5, w * 0.6, 0.05, 2.0, M['vidro']); [Q.caixa(w * 0.06 + i * w * 0.12, -0.06, 0.45, 0.06, 0.06, 2.1, M['aluminio']) for i in range(6)]
                P.porta(Q, M, w * 0.78, 1.5, 2.2, 'vidro_cl'); P.porta(Q, M, w * 0.93, 0.8, 2.1, 'ferro_br')
            else: P.enrolar(Q, M, w * 0.3, 3.0, 2.6); P.enrolar(Q, M, w * 0.72, 3.0, 2.6, mat='enrolar_az'); P.pichar(Q, M, w * 0.5, 0.4, 3.0, 0.9, 1)
            Q.bloqueia(0, 0, w, y1 - y0, h); return Q
        def cobertura(x0, x1, y0, y1, cor, pil):
            for x, y in pil: cx(x - 0.22, x + 0.22, y - 0.22, y + 0.22, 0, 5.2, M['branco']); bloq(x - 0.3, x + 0.3, y - 0.3, y + 0.3, 5.0)
            def t():
                cx(x0, x1, y0, y1, 5.2, 5.9, M['branco'], base=True, mats={'topo': M['fibro'], 'frente': M[cor], 'tras': M[cor], 'esq': M[cor], 'dir': M[cor]}); cx(x0 - 0.02, x1 + 0.02, y1 - 0.02, y1 + 0.03, 5.32, 5.42, M['branco'])
                Quadro(K, x0, Y(y1), 0.0).texto('POSTO BR-101' if VAR == 'a' else 'POSTO', (x1 - x0) / 2, -0.06, 5.55, 0.5, M['branco'], 0.03)
                for i in range(3): cx(x0 + (x1 - x0) * (i + 0.5) / 3 - 0.6, x0 + (x1 - x0) * (i + 0.5) / 3 + 0.6, (y0 + y1) / 2 - 0.15, (y0 + y1) / 2 + 0.15, 5.14, 5.2, M['letreiro_luz'], base=True)
            I.teto(t)
        def totem(x, y, cor):
            cx(x - 1.0, x + 1.0, y - 0.2, y + 0.2, 0, 6.2, M[cor]); Q = Quadro(K, x, Y(y + 0.2), 0.0)
            for i, t_ in enumerate(('GASOLINA', 'ETANOL', 'DIESEL')): Q.caixa(0, -0.02, 3.9 - i * 0.9, 1.7, 0.04, 0.7, M['branco']); Q.texto(t_, 0, -0.05, 4.25 - i * 0.9, 0.26, M['preto'], 0.02)
            bloq(x - 1.0, x + 1.0, y - 0.2, y + 0.2, 6)
        sujeira(PX0 + 3, PX1 - 3, 26, R0 - 1, 20, ('oleo', 'remendo') if VAR != 'b' else ('oleo',))
        if VAR == 'a':
            loja(54.0, 72.0, PY0 + 0.4, 20.0, 'CONVENIÊNCIA', M['reboco7']); loja(73.0, 84.0, PY0 + 0.4, 18.5, 'BORRACHARIA', M['amarelo'], False)
            casa = (46.0, 27.0, 74.0, 41.0); cobertura(*[casa[0], casa[2], casa[1], casa[3]], 'vermelho', ((50.0, 31.0), (70.0, 31.0), (50.0, 37.5), (70.0, 37.5)))
            for x, y in ((55.0, 31.0), (65.0, 31.0), (55.0, 37.5), (65.0, 37.5)): S.ilha(K, M, x, Y(y), 7.0, 2)
            bus = [(63.0, 53.2, PI), (82.0, 53.4, PI)]; totem(32.0, 59.0, 'vermelho'); carro(88.0, 26.0, 1.2, 3); carro(28.0, 18.0, PI / 2, 0); carro(31.0, 18.0, PI / 2, 4)
            for k in range(4): S.pneus(K, M, 86.0 + k * 0.8, Y(14.0), 3 + k % 3)
            firma, ma = (46.0, 48.0), (15.0, 65.5)
        elif VAR == 'b':
            # o posto de caminhão: o pátio de terra, a fila de carretas, o restaurante, a cobertura alta
            loja(30.0, 52.0, 12.0, 21.0, 'RESTAURANTE', M['reboco1']); bloq(-F, W + F, -F, 11.5, 3.0); S.muro(K, M, (-F, Y(11.5)), (W + F, Y(11.5)), 2.2, 'cru')
            for k in range(5): S.caminhao(K, M, 78.0 + k * 5.4, Y(22.0), PI / 2 + 0.02, ('branco', 'lona_az', 'lona_vm', 'branco', 'amarelo')[k], ('bau', 'grade', 'bau', 'cacamba', 'bau')[k], ('cont_cz', '', 'cont_az', '', 'cont_vm')[k] or 'cont_cz')
            for k in range(2): S.caminhao(K, M, 12.0 + k * 5.6, Y(24.0), PI / 2, ('lona_vd', 'branco')[k], 'grade')
            casa = (40.0, 29.0, 66.0, 40.0); cobertura(40.0, 66.0, 29.0, 40.0, 'lona_az', ((44.0, 34.5), (62.0, 34.5))); ret(39.0, 67.0, 28.0, 41.0, 0.014, M['concreto'])
            for x in (49.0, 57.0): S.ilha(K, M, x, Y(34.5), 6.4, 2, 'lona_az')
            bus = [(64.0, 52.6, PI), (84.0, 52.0, PI)]; totem(30.0, 58.5, 'lona_az'); S.outdoor(K, M, 108.0, Y(57.0), 0.0, 'CHURRASCARIA 2 KM')
            for x in (33.0, 38.0, 43.0): P.mesa_de_bar(K, M, x, Y(23.4), rnd, 3)
            capim(-5, 30, 13, 19, 10, 1.8); capim(100, 118, 40, 58, 9, 1.8); capim(-5, 18, 45, 58, 7, 1.6); P.arvore_grande(K, M, 8.0, Y(44.0), rnd); P.arvore_grande(K, M, 104.0, Y(44.0), rnd)
            firma, ma = (46.0, 48.5), (15.0, 65.5)
        else:
            # o posto fechado: as bombas arrancadas, a cobertura velha, o mato no piso, a loja lacrada
            loja(60.0, 82.0, PY0 + 0.4, 20.0, 'POSTO DESATIVADO', M['cru'], False); casa = (48.0, 28.0, 70.0, 38.0); cobertura(48.0, 70.0, 28.0, 38.0, 'ferrugem', ((52.0, 33.0), (66.0, 33.0)))
            for x in (55.5, 62.5): S.ilha(K, M, x, Y(33.0), 5.0, 1, 'ferrugem')
            bus = [(65.0, 52.0, PI), (84.5, 52.6, PI)]; totem(30.0, 58.0, 'ferrugem'); S.onibus(K, M, 90.0, Y(24.0), PI / 2, 'ferrugem', None, True); carro(30.0, 24.0, 0.5, 5)
            capim(PX0 + 1, PX1 - 1, PY0 + 1, PY0 + 5, 18, 1.5); capim(PX0 + 1, PX0 + 6, 20, 50, 10, 1.4); capim(44, 78, 24, 42, 9, 0.8)
            for x, y in ((40.0, 16.0), (42.5, 16.5), (78.0, 40.0)): P.entulho(K, M, x, Y(y), rnd)
            for x, y in ((36.0, 20.0), (37.0, 20.6), (75.0, 24.0)): S.tambor(K, M, x, Y(y))
            for k in range(3): S.pneus(K, M, 24.0 + k, Y(40.0), 3)
            firma, ma = (46.0, 47.0), (15.0, 65.5)
        carro(96.0, 69.6, 0.0, 2)
        postes([(-4.0, R1 + 1, PI / 2), (26.0, R1 + 1, PI / 2), (56.0, R1 + 1, PI / 2), (86.0, R1 + 1, PI / 2), (116.0, R1 + 1, PI / 2)], 2)
        oe, le = (3.0, 67.0), (115.0, 67.0); fg = [(1.6, 64.5), (116.6, 64.5), (1.6, 70.0), (116.6, 70.0)]; pm = [(108.0, 60.5), (111.0, 69.5)]
        fora = [(30.0, Y(76.0), 14.0, 60.0, Y(42.0), 0.5), (40.0, Y(59.0), 2.6, 66.0, Y(46.0), 1.6)]; dentro_v = [(45.0, Y(48.0), 7.0, 62.0, Y(30.0), 0.5)]
    else:
        C = 39.4; R0, R1 = C - 5.2, C + 5.2
        ret(-F, W + F, -F, H + F, 0.0, M['terra']); ret(-F, W + F, R0, R1, 0.008, M['asfalto']); tracejado(-40, 160, C); [ret(-F, W + F, y - 0.06, y + 0.06, 0.012, M['faixa']) for y in (R0 + 0.4, R1 - 0.4)]
        for x, y in ((24, C - 2), (52, C + 3), (90, C - 3), (101, C + 1.5)): S.mancha(K, M, x, Y(y), 3.2, 1.2, 'remendo', 0.01, 10)
        bus = [(60.5, C + 1.9, 0.0), (82.0, C + 2.2, 0.0)]
        if VAR == 'a':
            A0, A1 = 21.0, 58.0
            S.muro(K, M, (-F, Y(A0)), (W + F, Y(A0)), 2.8, 'cru', vaos=[(F + 48.0, F + 55.0)], pich=6); S.muro(K, M, (-F, Y(A1)), (W + F, Y(A1)), 2.8, 'cru', vaos=[(F + 68.0, F + 75.0)], pich=6)
            n1 = ['CERÂMICA', 'DEPÓSITO', 'FÁBRICA', 'MADEIREIRA']; galpoes(-F, 46.0, A0 - 6, 's', n1); galpoes(57.0, W + F, A0 - 6, 's', n1); galpoes(-F, 66.0, A1 + 6, 'n', ['GRANITOS', 'RAÇÃO']); galpoes(77.0, W + F, A1 + 6, 'n', [])
            for a, b in ((-F, 46.0), (57.0, W + F)): bloq(a, b, -F, A0, 5.0)
            for a, b in ((-F, 66.0), (77.0, W + F)): bloq(a, b, A1, H + F, 5.0)
            S.portao(K, M, 51.5, Y(A0), 0.0, 7.0, mat='enrolar'); S.conteiner(K, M, 51.5, Y(6.0), 0.0); S.caminhao(K, M, 71.5, Y(72.0), PI / 2, 'branco', 'cacamba')
            capim(-10, 45, A0 + 0.8, A0 + 2, 16, 1.0); capim(58, W + 10, A0 + 0.8, A0 + 2, 16, 1.0); capim(-10, 66, A1 - 2, A1 - 0.8, 18, 1.0); S.pneus(K, M, 30.0, Y(24.0), 4); P.entulho(K, M, 96.0, Y(55.6), rnd); S.monte(K, M, 24.0, Y(53.0), 2.2, 1.3, 'terra')
            fgx = [(51.5, 14.0), (71.5, 64.0)]
        elif VAR == 'b':
            # a rodovia no mato: o acostamento, o guard-rail, o barranco, o outdoor, a placa verde
            ret(-F, W + F, -F, 22.0, 0.012, M['grama']); ret(-F, W + F, 57.0, H + F, 0.012, M['grama'])
            for y in (R0 - 1.2, R1 + 1.2): ret(-F, W + F, y - 1.2, y + 1.2, 0.006, M['remendo'])
            S.guard_rail(K, M, -40.0, 30.0, Y(R1 + 3.0)); S.guard_rail(K, M, 92.0, 160.0, Y(R1 + 3.0))
            for x in range(-40, 160, 9): S.monte(K, M, x + rnd.uniform(-3, 3), Y(11.0 + rnd.uniform(-2, 2)), rnd.uniform(5, 8), rnd.uniform(1.6, 3.2), 'grama')
            for x in range(-36, 160, 13): P.arvore_grande(K, M, x + rnd.uniform(-4, 4), Y(rnd.uniform(1.0, 7.0)), rnd); P.arvore_grande(K, M, x + rnd.uniform(-4, 4), Y(rnd.uniform(70.0, 86.0)), rnd)
            capim(-10, W + 10, 19, 28, 46, 2.0); capim(-10, W + 10, 53, 66, 50, 2.0)
            S.outdoor(K, M, 92.0, Y(22.0), 0.0, 'VENDO TERRENO', 'amarelo', 'preto'); S.outdoor(K, M, 26.0, Y(21.0), 0.0, 'JESUS SALVA', 'branco', 'lona_az')
            Q = Quadro(K, 108.0, Y(R0 - 3.0), 0.0); [Q.caixa(s * 1.6, 0.06, 0, 0.12, 0.12, 4.6, M['aluminio']) for s in (-1, 1)]; Q.caixa(0, 0, 2.6, 4.4, 0.08, 2.0, M['placa_verde'], base=True); Q.texto('CENTRO  12', 0, -0.06, 4.0, 0.5, M['branco'], 0.02); Q.texto('BR-101  3', 0, -0.06, 3.1, 0.5, M['branco'], 0.02)
            for k in range(6): S.pneus(K, M, 47.6 + rnd.uniform(-0.3, 0.3), Y(C - 4.0 + k * 0.85), rnd.randint(1, 3))
            K.tubo((44.0, Y(C + 3.6), 0.3), (49.5, Y(C + 5.6), 0.35), 0.28, M['tronco'], 8)
            bloq(-F, W + F, -F, 13.0, 2.5); fgx = [(20.0, 76.0), (100.0, 76.0), (60.0, 77.0)]
        else:
            # a pista que corta a favela: os barracos encostados, a mureta, a passarela por cima (some quando o líder chega), o ponto de ônibus
            BA = bairro(FAVELA, True); vn, vs = [(30.0, 32.6), (76.0, 78.6)], [(44.0, 46.6), (98.0, 100.4)]
            for y, para, vv in ((24.0, 's', vn), (55.0, 'n', vs)):
                x = -F
                for a, b in vv + [(W + F, 0)]:
                    BA.fileira((x, Y(y)), (a, Y(y)), (0, -1) if para == 's' else (0, 1), 8, 9.5)
                    if para == 's': bloq(x, a, -F, y, 3.0); BA.miolo(x, a, y - 34, y - 9.6)
                    else: bloq(x, a, y, H + F, 3.0); BA.miolo(x, a, y + 9.6, y + 34)
                    x = b
            for y in (R0 - 0.9, R1 + 0.9): cx(-F, W + F, y - 0.9, y + 0.9, 0, 0.12, M['meiofio'], mats={'topo': M['calcada']})
            for x, y in ((40.0, 26.0),): P.abrigo_onibus(K, M, x, Y(R0 - 2.6), 0.0)
            px0, px1 = 90.6, 93.0; casa = (88.0, R0 - 4, 96.0, R1 + 4)
            for y in (R0 - 3.4, R1 + 3.4): cx(px0 + 0.8, px1 - 0.8, y - 0.4, y + 0.4, 0, 5.3, M['concreto']); bloq(px0 + 0.6, px1 - 0.6, y - 0.5, y + 0.5, 5)
            def passarela():
                cx(px0, px1, R0 - 4.0, R1 + 4.0, 5.3, 5.6, M['concreto'], base=True)
                for x in (px0, px1):
                    for z in (6.1, 6.7): K.tubo((x, Y(R0 - 4), z), (x, Y(R1 + 4), z), 0.035, M['amarelo'], 4)
                    for k in range(10): y = R0 - 4 + k * (R1 - R0 + 8) / 9; K.tubo((x, Y(y), 5.6), (x, Y(y), 6.7), 0.035, M['amarelo'], 4)
                for y0, d in ((R0 - 4.0, -1), (R1 + 4.0, 1)):
                    for k in range(16): x = px0 - 0.36 * (k + 1); z = 5.6 - 0.35 * (k + 1); cx(x, x + 0.4, min(y0, y0 - d * 1.6), max(y0, y0 - d * 1.6), z, z + 0.14, M['concreto'], base=True)
            I.teto(passarela)
            for x, y, r, k in ((20.0, 28.6, 0.05, 1), (66.0, 51.4, 0.0, 4)): carro(x, y, r, k)
            for x in (70.0, 71.6, 73.0): moto(x, 28.0, 1.2, int(x))
            P.sacos_de_lixo(K, M, 34.0, Y(26.0), 6); P.entulho(K, M, 82.0, Y(52.6), rnd); P.engradados(K, M, 26.0, Y(25.4), 4); P.mesa_de_bar(K, M, 56.0, Y(27.4), rnd, 3); P.mesa_de_bar(K, M, 59.4, Y(27.8), rnd, 3)
            capim(4, 40, 50, 53, 6, 1.0); fgx = [(31.3, 2.0), (77.3, 2.0), (45.3, 76.0), (99.2, 76.0)]
        carro(50.4, C - 0.6, 0.9, 0); carro(51.2, C + 3.4, -0.7, 1)          # os dois carros que fecharam a pista
        postes([(-6.0, R1 + 4.2, PI / 2), (28.0, R1 + 4.2, PI / 2), (62.0, R1 + 4.2, PI / 2), (96.0, R1 + 4.2, PI / 2), (130.0, R1 + 4.2, PI / 2)], 1)
        firma, ma = None, (11.5, C - 0.6); oe, le = (3.0, C), (115.0, C); fg = [oe, le] + fgx; pm = [(114.0, C - 9), (114.0, C + 9)]
        fora = [(28.0, Y(66.0), 14.0, 58.0, Y(39.0), 0.5), (40.0, Y(C - 5), 2.6, 62.0, Y(C), 1.6)]
    # o ônibus da nossa caravana: as faixas e o pano na cor da torcida (o jogo pinta)
    for x, y, r in bus:
        Q = S.onibus(K, M, x, Y(y), r); L = Quadro(K, *Q.p(-6.2, -1.36)[:2], r); PN.faixa(L, M, 3.0, 2.75, 3.6, 0, corda=0.0, y=-0.02)
    s1, s2 = portas(*bus[0]), portas(*bus[1]); yb = bus[0][1] + (3.4 if CENA == 'estrada' else -3.4)
    sp = [dict(p=ma, id='mandante1', rot='ELES, PELA PISTA', lado='mandante', entrada='ent_mandante'), dict(p=(bus[0][0] - 3, yb), id='visitante1', rot='NÓS, NO ÔNIBUS', lado='visitante', jogador=True, entrada='ent_visitante'), dict(p=(bus[0][0] + 6, yb), id='visitante2', rot='NÓS, ATRÁS', lado='visitante', entrada='ent_visitante')]
    en = [dict(p=oe, id='ent_mandante', rot='PISTA OESTE', lado='mandante', raio=48, dir=[-1, 0]), dict(p=le, id='ent_visitante', rot='PISTA LESTE', lado='visitante', raio=48, dir=[1, 0])]
    textos = dict(saidasOnibus=s1, saidas2=s2); textos.update(firmaEm=dict(x=round(firma[0] * B.PX), y=round(firma[1] * B.PX)) if firma else None)

FAM = {'beco': 'treta-beco', 'galpao': 'treta-galpao', 'campo': 'treta-campo', 'posto': 'emb-posto', 'estrada': 'emb-onibus'}[CENA]
NOME = {'beco': 'Beco', 'galpao': 'Galpão', 'campo': 'Campo de terra', 'posto': 'Posto', 'estrada': 'Estrada'}[CENA]
ob, px, pt = I.terminar(FAM + '_' + VAR)
def ponto(d): d = dict(d); x, y = d.pop('p'); return pt(x, y, **d)
I.salvar(SAIDA, FAM, VAR, NOME + ' ' + VAR.upper(), N + 1, casa, [ponto(d) for d in sp], [ponto(d) for d in en], [pt(x, y, raio=34) for x, y in fg], [pt(x, y) for x, y in pm], textos, fora=fora, dentro=dentro_v)

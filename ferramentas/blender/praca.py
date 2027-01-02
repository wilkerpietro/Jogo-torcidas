"""
A PRAÇA, EM TRÊS VARIAÇÕES (o Blender, 22/12/2026)

    blender -b --factory-startup --python ferramentas/blender/praca.py -- a SAIDA/

O dono mandou três fotos de uma praça de bairro de Fortaleza: o banco
comprido de concreto caiado com a borda verde, o meio-fio pintado de
branco, o campinho de terra com o alambrado verde e a trave, as casas
brancas de grade em volta, o sobrado de telha com o comércio embaixo, o
poste de concreto e a fiação. "Cena da praça."

O traçado é o da cena "Praça" do jogo (a praça no meio, uma rua em cada
lado, uma rua que chega no meio do lado norte e outra no do sul), e os
pontos do combate (as quatro esquinas, as fugas, a PM, as cadeiras e o
presidente da reunião no centro) ficam onde estavam: o miolo da praça é
sempre um largo de piso aberto.

  A — PRAÇA DO CAMPINHO: o campinho de terra cercado de alambrado, com dois
      portões; o quiosque de lanche, a academia ao ar livre, as árvores
      grandes, os bancos e os canteiros com buganvília.
  B — PRAÇA DA QUADRA: a quadra de cimento pintada e cercada; o parquinho,
      a academia, o quiosque, os bancos; mais comércio em volta.
  C — PRAÇA DE TERRA: a praça pobre, quase toda de terra, com o caminho de
      piso cruzando; a trave improvisada, a árvore grande, o trailer de
      lanche, o entulho e o lixo; as casas de tijolo em volta.
"""
import sys, os, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import base as B
import pecas as P
from pecas import Quadro
from quarteirao import Bairro

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['a', '.']
VAR, SAIDA = args[0], args[1]
os.makedirs(SAIDA, exist_ok=True)
CFG = {
    'a': dict(nome='Praça do campinho', semente=61, favela=False, branco=0.55,
              tipos={'grade': 0.32, 'terrea': 0.18, 'sobrado': 0.2, 'comercio': 0.18, 'muro': 0.12}),
    'b': dict(nome='Praça da quadra', semente=67, favela=False, branco=0.4,
              tipos={'comercio': 0.36, 'sobrado': 0.24, 'grade': 0.2, 'terrea': 0.1, 'tijolo': 0.1}),
    'c': dict(nome='Praça de terra', semente=71, favela=True, branco=0.15,
              tipos={'tijolo': 0.6, 'terrea': 0.15, 'comercio': 0.15, 'sobrado': 0.1}),
}[VAR]
rnd = random.Random(CFG['semente']); random.seed(CFG['semente'])

B.limpar()
T = B.gerar_texturas(11)          # (o mesmo sorteio em toda cena: as texturas ficam uma vez só na pasta comum)
MAT = B.Materiais(T)
M = P.materiais_padrao(MAT)
M['asfalto'] = MAT('asfalto', 'asfalto', (1, 1, 1), 6.0)
M['calcada'] = MAT('calcada', 'calcada', (1, 1, 1), 4.0)
M['meiofio'] = MAT('meiofio', 'concreto', (0.85, 0.84, 0.80), 1.0)
M['faixa'] = MAT('faixa', None, (0.92, 0.92, 0.90), rug=0.7)
K = B.Construtor(MAT)
Y = lambda yb: -yb
W, H = B.W, B.H
HC = 0.15

WX, EX = (15.5, 23.5), (90.5, 98.5)          # as ruas de oeste e de leste
NY, SY = (10.5, 18.5), (60.5, 68.5)          # as de norte e de sul
NT, ST = (57.0, 65.0), (54.0, 62.0)          # as que chegam no meio do lado norte e do sul
PX0, PX1, PY0, PY1 = WX[1], EX[0], NY[1], SY[0]
AN = 3.0                                     # o passeio em volta da praça
IX0, IX1, IY0, IY1 = PX0 + AN, PX1 - AN, PY0 + AN, PY1 - AN
F = 45.0

def ret(x0, x1, y0, y1, z, mat):
    K.quad((x0, Y(y1), z), (x1, Y(y1), z), (x1, Y(y0), z), (x0, Y(y0), z), mat)

# ---------------------------------------------------------------------
# o chão, os quarteirões em volta
# ---------------------------------------------------------------------
ret(-F, W + F, -F, H + F, 0.0, M['asfalto'])
nomes = ['BAR DO PRETO', 'MERCADINHO', 'SALÃO', 'AÇAÍ', 'ADEGA', 'DEPÓSITO', 'PADARIA', 'ASSISTÊNCIA',
         'ESPETINHO', 'BAZAR', 'IGREJA', 'FARMÁCIA', 'LANCHONETE', 'BOX']
BA = Bairro(K, M, rnd, CFG['tipos'], favela=CFG['favela'], HC=HC, nomes=nomes, branco=CFG['branco'])
BA.quadra(-F, WX[0], -F, NY[0], 'se')
BA.quadra(PX0, NT[0], -F, NY[0], 'swe')
BA.quadra(NT[1], PX1, -F, NY[0], 'swe')
BA.quadra(EX[1], W + F, -F, NY[0], 'sw')
BA.quadra(-F, WX[0], NY[1], SY[0], 'nse')
BA.quadra(EX[1], W + F, NY[1], SY[0], 'nsw')
BA.quadra(-F, WX[0], SY[1], H + F, 'ne')
BA.quadra(PX0, ST[0], SY[1], H + F, 'nwe')
BA.quadra(ST[1], PX1, SY[1], H + F, 'nwe')
BA.quadra(EX[1], W + F, SY[1], H + F, 'nw')
for Q in BA.bares:
    for k in range(2):
        x, y, _ = Q.p(1.2 + k * 1.9, -1.6)
        P.mesa_de_bar(K, M, x, y, rnd)

# ---------------------------------------------------------------------
# a praça: o bloco com o meio-fio caiado e o piso
# ---------------------------------------------------------------------
piso = M['intertravado'] if VAR != 'c' else M['calcada']
K.caixa((PX0 + PX1) / 2, Y((PY0 + PY1) / 2), 0, PX1 - PX0, PY1 - PY0, HC, M['meiofio_br'], mats={'topo': piso})
K.piso([(PX0, Y(PY0)), (PX1, Y(PY0)), (PX1, Y(PY1)), (PX0, Y(PY1))], HC)
Z = HC + 0.004                               # o que fica pintado/deitado em cima do piso

def canteiro(x0, x1, y0, y1, flor=True):
    """o canteiro de terra com a mureta caiada e a moita florida"""
    K.caixa((x0 + x1) / 2, Y((y0 + y1) / 2), HC, x1 - x0, y1 - y0, 0.3, M['branco'], mats={'topo': M['terra']})
    K.bloqueia([(x0, Y(y0)), (x1, Y(y0)), (x1, Y(y1)), (x0, Y(y1))], 0.4)
    if flor: P.arbusto_florido(K, M, (x0 + x1) / 2 + rnd.uniform(-0.5, 0.5), Y((y0 + y1) / 2), 1.0, 2.0)

def gramado(x0, x1, y0, y1):
    """o gramado (de andar: só o desenho no chão), com a borda de terra"""
    ret(x0 - 0.3, x1 + 0.3, y0 - 0.3, y1 + 0.3, Z + 0.001, M['terra'])
    ret(x0, x1, y0, y1, Z + 0.003, M['grama'])

def no_piso(fn, *a, **kw):
    """as peças que montam do chão (z=0) sobem pro piso da praça: monta e levanta"""
    n0 = len(K.bm.verts)
    fn(*a, **kw)
    K.bm.verts.ensure_lookup_table()
    for i in range(n0, len(K.bm.verts)): K.bm.verts[i].co.z += HC

if VAR == 'a':
    # o campinho no lado leste, cercado, com os portões pro largo
    cx0, cx1, cy0, cy1 = 74.0, IX1, IY0 + 1.0, IY1 - 1.0
    ret(cx0, cx1, cy0, cy1, Z, M['terra']); K.vetados.append((cx0, cx1, cy0, cy1))
    pts = [(cx0, Y(cy0)), (cx1, Y(cy0)), (cx1, Y(cy1)), (cx0, Y(cy1))]
    Lw = cy1 - cy0
    no_piso(P.alambrado, K, M, pts, 3.2, vaos=[(3, Lw * 0.22, Lw * 0.22 + 2.4), (3, Lw * 0.7, Lw * 0.7 + 2.4)])
    no_piso(P.trave, K, M, (cx0 + cx1) / 2, Y(cy0 + 0.8), math.pi / 2, 3.0, 2.0)
    no_piso(P.trave, K, M, (cx0 + cx1) / 2, Y(cy1 - 0.8), math.pi / 2, 3.0, 2.0)
    # o lado oeste: o quiosque, a academia, as árvores, os canteiros
    P.quiosque(K, M, 32.0, Y(26.5), math.pi, M['reboco1'], 'LANCHES')
    P.academia(K, M, 33.0, Y(52.0), 0.0)
    for x, y in ((40.0, 25.0), (28.5, 40.0), (42.0, 44.5), (68.0, 55.0), (68.0, 26.0)):
        no_piso(P.arvore_grande, K, M, x, Y(y), rnd)
    canteiro(IX0, IX0 + 4.0, IY0, IY0 + 3.0); canteiro(IX0, IX0 + 4.0, IY1 - 3.0, IY1)
    gramado(38.0, 45.0, 22.5, 29.0); gramado(26.8, 31.5, 31.5, 49.5); gramado(38.5, 45.0, 51.5, 57.0); gramado(64.0, 71.0, 52.0, 57.0)
    for x, y in ((29.0, 34.0), (29.0, 46.0), (41.5, 54.5)): no_piso(P.arvore_grande, K, M, x, Y(y), rnd)
elif VAR == 'b':
    # a quadra no lado oeste
    qx0, qx1, qy0, qy1 = IX0 + 0.5, 44.5, IY0 + 1.0, IY1 - 1.0
    ret(qx0, qx1, qy0, qy1, Z, M['quadra']); K.vetados.append((qx0, qx1, qy0, qy1))
    ret(qx0 + 1.5, qx1 - 1.5, qy0 + 1.5, qy1 - 1.5, Z + 0.001, M['quadra_az'])
    mx, my = (qx0 + qx1) / 2, (qy0 + qy1) / 2
    for (a, b, c, d) in ((qx0 + 1.5, qx1 - 1.5, qy0 + 1.5, qy0 + 1.6), (qx0 + 1.5, qx1 - 1.5, qy1 - 1.6, qy1 - 1.5),
                         (qx0 + 1.5, qx0 + 1.6, qy0 + 1.5, qy1 - 1.5), (qx1 - 1.6, qx1 - 1.5, qy0 + 1.5, qy1 - 1.5),
                         (qx0 + 1.5, qx1 - 1.5, my - 0.05, my + 0.05)):
        ret(a, b, c, d, Z + 0.002, M['faixa'])
    pts = [(qx0, Y(qy0)), (qx1, Y(qy0)), (qx1, Y(qy1)), (qx0, Y(qy1))]
    Lq = qy1 - qy0
    no_piso(P.alambrado, K, M, pts, 4.0, vaos=[(1, Lq * 0.15, Lq * 0.15 + 2.4), (1, Lq * 0.75, Lq * 0.75 + 2.4)], mureta=0.3)
    no_piso(P.trave, K, M, mx, Y(qy0 + 1.6), math.pi / 2, 3.0, 2.0)
    no_piso(P.trave, K, M, mx, Y(qy1 - 1.6), math.pi / 2, 3.0, 2.0)
    # o lado leste: o parquinho, a academia, o quiosque, as árvores
    P.parquinho(K, M, 80.5, Y(27.0), 0.0)
    P.academia(K, M, 80.5, Y(52.0), 0.0)
    P.quiosque(K, M, 62.0, Y(25.0), math.pi, M['reboco3'], 'AÇAÍ')
    for x, y in ((50.0, 25.0), (75.0, 40.5), (86.0, 40.0), (50.0, 56.0), (73.0, 56.5)):
        no_piso(P.arvore_grande, K, M, x, Y(y), rnd)
    canteiro(IX1 - 4.0, IX1, IY0 + 8.0, IY0 + 11.0)
    gramado(74.5, 87.0, 34.0, 47.0); gramado(47.0, 53.0, 22.5, 28.5); gramado(47.0, 53.0, 53.0, 57.0)
else:
    # a praça de terra: o chão batido e o caminho de piso em cruz até o largo do meio
    ret(IX0, IX1, IY0, IY1, Z, M['terra'])
    ret(46.0, 72.0, 32.0, 49.0, Z + 0.002, M['calcada'])
    ret(IX0, IX1, 39.0, 42.0, Z + 0.001, M['calcada'])
    ret(57.5, 60.5, IY0, IY1, Z + 0.001, M['calcada'])
    # o campo improvisado no lado oeste: as duas traves na terra
    K.vetados.append((IX0, 45.5, 28.0, 34.0))
    no_piso(P.trave, K, M, IX0 + 1.0, Y(31.0), 0.0, 3.0, 2.0)
    no_piso(P.trave, K, M, 44.0, Y(31.0), 0.0, 3.0, 2.0)
    for x, y in ((35.0, 49.0), (78.0, 27.0), (83.0, 51.0), (66.0, 26.0)):
        no_piso(P.arvore_grande, K, M, x, Y(y), rnd)
    P.trailer_lanche(K, M, 79.0, Y(36.0), math.pi / 2)
    for x, y in ((30.0, 55.0), (86.0, 24.0)): no_piso(P.entulho, K, M, x, Y(y), rnd)
    for x, y in ((50.5, 24.0), (75.0, 56.0)): P.sacos_de_lixo(K, M, x, Y(y), 4)
    no_piso(P.carro, K, M, 70.0, Y(IY0 + 0.2), 0.0, rnd.choice(M['carro']))

# os bancos em volta do largo do meio (a reunião se senta nas cadeiras dela, no meio)
bancos = [(59.0, 30.5, 0.0, 9.0), (59.0, 50.5, 0.0, 9.0)] if VAR != 'c' else [(52.0, 30.5, 0.0, 5.0), (66.0, 50.5, 0.0, 5.0)]
if VAR == 'a': bancos += [(36.0, 33.0, math.pi / 2, 6.0), (36.0, 48.0, math.pi / 2, 6.0)]
if VAR == 'b': bancos += [(73.0, 34.0, math.pi / 2, 5.0), (73.0, 47.0, math.pi / 2, 5.0)]
for x, y, r, c in bancos: no_piso(P.banco_concreto, K, M, x, Y(y), c, r)
# os postes de ferro da praça
if VAR != 'c':
    for x, y in ((46.0, 31.5), (72.5, 31.5), (46.0, 49.5), (72.5, 49.5)): no_piso(P.poste_praca, K, M, x, Y(y))

# ---------------------------------------------------------------------
# a rua em volta: o poste de concreto e a fiação no passeio da praça, as faixas, os carros
# ---------------------------------------------------------------------
def linha_de_postes(pontos, rumo):
    pts = [P.poste(K, M, x, y, rumo, trafo=rnd.random() < 0.3) for x, y in pontos]
    for a, b in zip(pts, pts[1:]):
        for i in range(3): P.fio(K, M, a[i], b[i], 0.55 + 0.15 * i)
    return pts
linha_de_postes([(x, Y(PY0 + 0.5)) for x in (28.0, 50.0, 72.0, 88.0)], math.pi / 2)
linha_de_postes([(x, Y(PY1 - 0.5)) for x in (27.0, 48.0, 70.0, 88.0)], -math.pi / 2)
linha_de_postes([(PX0 + 0.5, Y(y)) for y in (30.0, 50.0)], math.pi)
linha_de_postes([(PX1 - 0.5, Y(y)) for y in (30.0, 50.0)], 0.0)
if VAR != 'c':
    def zebra_x(x0, x1, y0, y1):
        x = x0
        while x + 0.5 <= x1: ret(x, x + 0.5, y0, y1, 0.008, M['faixa']); x += 1.0
    def zebra_y(x0, x1, y0, y1):
        y = y0
        while y + 0.5 <= y1: ret(x0, x1, y, y + 0.5, 0.008, M['faixa']); y += 1.0
    for (a, b) in (WX, EX):
        zebra_y(a + 0.3, b - 0.3, PY0 + 1.0, PY0 + 4.0); zebra_y(a + 0.3, b - 0.3, PY1 - 4.0, PY1 - 1.0)
    for (a, b) in (NY, SY):
        zebra_x(PX0 + 1.0, PX0 + 4.0, a + 0.3, b - 0.3); zebra_x(PX1 - 4.0, PX1 - 1.0, a + 0.3, b - 0.3)
for x, y, r in ((35.0, NY[0] + 1.1, math.pi), (80.0, NY[0] + 1.1, math.pi), (42.0, SY[1] - 1.1, 0.0), (WX[0] + 1.1, 45.0, math.pi / 2), (EX[1] - 1.1, 28.0, -math.pi / 2)):
    if rnd.random() < 0.75: P.carro(K, M, x, Y(y), r, rnd.choice(M['carro']))
for x, y in ((NT[0] + 1.0, 4.0), (ST[1] - 1.0, 74.0)): P.moto(K, M, x, Y(y), math.pi / 2, rnd.choice(M['carro']))
P.placa_de_rua(K, M, PX0 + 0.6, Y(PY0 + 0.6), 'PRAÇA DO BAIRRO')

# ---------------------------------------------------------------------
# o que o jogo precisa: os pontos da praça de sempre, ajustados ao que dá pra andar
# ---------------------------------------------------------------------
import ambiente
ambiente.fechar_bordas(K, M, rnd)
ambiente.mobiliar(K, M, rnd, 'medio' if VAR != 'c' else 'popular', 13, 5, [(770, 530, 205), (200, 487, 60), (1316, 493, 60), (762, 935, 60), (796, 131, 60)])
ob = K.terminar('praca_' + VAR)
anda, alt, piso_g = B.grades(K)

def livre(x, y):
    k0, r0 = int(x // B.CEL), int(y // B.CEL)
    for raio in range(0, 40):
        melhor = None
        for r in range(r0 - raio, r0 + raio + 1):
            for k in range(k0 - raio, k0 + raio + 1):
                if 0 <= r < B.ROWS and 0 <= k < B.COLS and anda[r, k] and max(abs(r - r0), abs(k - k0)) == raio:
                    d = (k - k0) ** 2 + (r - r0) ** 2
                    if melhor is None or d < melhor[0]: melhor = (d, k, r)
        if melhor: return ((melhor[1] + 0.5) * B.CEL, (melhor[2] + 0.5) * B.CEL)
    return (x, y)

spawns = [dict(id='mandante1', rot='1º ESCALÃO', lado='mandante', x=200, y=487, jogador=True, entrada='esquina_leste'),
          dict(id='mandante2', rot='2º ESCALÃO', lado='mandante', x=762, y=935, entrada='esquina_leste'),
          dict(id='visitante1', rot='BONDE RIVAL', lado='visitante', x=1316, y=493, guarda=True, entrada='esquina_oeste'),
          dict(id='visitante2', rot='RETAGUARDA', lado='visitante', x=796, y=131, guarda=True, entrada='esquina_oeste')]
entradas = [dict(id='esquina_oeste', rot='ESQUINA OESTE', lado='visitante', x=252, y=520, raio=46, dir=[-1, 0]),
            dict(id='esquina_leste', rot='ESQUINA LESTE', lado='mandante', x=1252, y=520, raio=46, dir=[1, 0]),
            dict(id='esquina_norte', rot='ESQUINA NORTE', lado='neutro', x=795, y=131, raio=46, dir=[0, -1]),
            dict(id='esquina_sul', rot='ESQUINA SUL', lado='neutro', x=747, y=932, raio=46, dir=[0, 1])]
fugas = [dict(x=x, y=y, raio=34) for x, y in ((20, 187), (20, 847), (1516, 187), (1516, 847), (280, 96), (1228, 96), (280, 928), (1228, 928))]
pm = [dict(x=420, y=185), dict(x=1116, y=185), dict(x=420, y=839), dict(x=1116, y=839)]
for lista in (spawns, entradas, fugas, pm):
    for q in lista:
        q['x'], q['y'] = [round(v) for v in livre(q['x'], q['y'])]
# (a reunião: as cadeiras e o presidente têm de cair no piso livre)
for x, y in ((644, 458), (824, 602), (896, 530)):
    assert anda[int(y // B.CEL), int(x // B.CEL)], ('o largo do meio tem de ficar livre', x, y)
postes = [[round(t[0] * B.PX), round(-t[1] * B.PX), round(t[2] * B.PX), round(-t[3] * B.PX)] + ([round(t[4], 2)] if len(t) > 4 else [])
          for t in K.postes]
dados = dict(id='praca-' + VAR, base='praca', nome=CFG['nome'], largura=B.W_PX, altura=B.H_PX, celula=B.CEL,
             mascara=B.mascara_txt(anda), alturas=B.rle_txt(alt), pisos=B.rle_txt(piso_g), postes=postes,
             spawns=spawns, entradas=entradas, fugas=fugas, pmPostos=pm, escala=B.PX)
with open(os.path.join(SAIDA, 'praca_%s.json' % VAR), 'w') as f: json.dump(dados, f, ensure_ascii=False)
B.exportar_glb(os.path.join(SAIDA, 'praca_%s.glb' % VAR), ob)
print('TRIANGULOS', sum(len(p.vertices) - 2 for p in ob.data.polygons))
if '--vistas' in sys.argv:
    B.vistas(os.path.join(SAIDA, 'vista_%s' % VAR), [
        (19.5, Y(37.0), 2.4, 60.0, Y(40.0), 1.5), (60.0, Y(14.5), 3.2, 60.0, Y(40.0), 1.0),
        (95.0, Y(64.0), 4.5, 60.0, Y(38.0), 0.5), (59.0, Y(42.0), 2.2, 30.0, Y(15.0), 2.0)],
        amostras=int(os.environ.get('AMOSTRAS', '12')))
if '--sem-foto' not in sys.argv:
    B.foto_de_cima(os.path.join(SAIDA, 'praca_%s.png' % VAR), amostras=int(os.environ.get('AMOSTRAS', '16')))
print('PRONTO', VAR)

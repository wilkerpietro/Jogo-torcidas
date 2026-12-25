"""
A PISTA: A AVENIDA DUPLICADA DO DIA DE JOGO (o Blender, 22/12/2026)

    blender -b --factory-startup --python ferramentas/blender/pista.py -- SAIDA/

O dono mandou duas fotos da Av. Gen. Osório de Paiva (Fortaleza) — "Crie uma
cena de rua duplicada que pode ser uma cena de pista em dia de jogo". É a
"pista" do jogo: a avenida de acesso ao estádio, onde o bonde deles passa
em movimento (o ataque "Na pista" e a surpresa do dia de jogo em casa).

O que tem, das fotos:
- as duas pistas de 9,5 m (duas faixas cada, a tracejada no meio), o
  canteiro central de 5 m com o meio-fio pintado de branco, de terra com
  mato, coqueiro e árvore rala, e os postes altos de LED de braço curvo,
  duplos, um a cada 30 m — de ponta a ponta, sumindo na névoa;
- de um lado, o comércio da avenida: loja, galpão, depósito e sobrado com
  o ponto embaixo, os carros parados na calçada, o poste de concreto com
  a fiação, o ponto de ônibus;
- do outro, a beira de terra e o muro comprido grafitado, com o terreno
  baldio e os galpões atrás;
- o retorno no meio do canteiro, a rua lateral de cada lado (as fugas);
- o dia de jogo: os ambulantes com guarda-sol e isopor na calçada e no
  canteiro, o entulho e o lixo da beira.

Dá pra andar em toda a largura da avenida (pista, canteiro, calçada e
beira); bloqueiam as casas, o muro, os postes, as árvores, os carros e as
barracas. As pontas da avenida são as bocas (o mandante sai do oeste, o
objetivo é a ponta leste, como na rua).
"""
import sys, os, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import base as B
import pecas as P
from pecas import Quadro

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['.']
SAIDA = args[0]
os.makedirs(SAIDA, exist_ok=True)
SEM = 51
rnd = random.Random(SEM); random.seed(SEM)

B.limpar()
T = B.gerar_texturas(11)
MAT = B.Materiais(T)
M = P.materiais_padrao(MAT)
M['asfalto'] = MAT('asfalto', 'asfalto', (0.95, 0.95, 0.97), 7.0)
M['calcada'] = MAT('calcada', 'calcada', (1, 1, 1), 4.0)
M['meiofio'] = MAT('meiofio', 'concreto', (0.85, 0.84, 0.80), 1.0)
M['faixa'] = MAT('faixa', None, (0.92, 0.92, 0.90), rug=0.7)
K = B.Construtor(MAT)

Y = lambda yb: -yb
W, H = B.W, B.H
X0, X1 = -60.0, W + 60.0                  # a avenida passa do tabuleiro (some na névoa)
YC = 512 / B.PX                           # o meio do canteiro
MH, RW = 2.5, 9.5                         # meio canteiro, largura de cada pista
yN0, yN1 = YC - MH - RW, YC - MH          # a pista de cima (norte)
yS0, yS1 = YC + MH, YC + MH + RW          # a de baixo
CN = 5.0                                  # a calçada do comércio
BS = 4.0                                  # a beira de terra até o muro
yCal, yMuro = yN0 - CN, yS1 + BS
RET = (52.0, 62.0)                        # o retorno no canteiro
LAT_N = (70.0, 77.0)                      # a rua lateral do lado do comércio
LAT_S = (24.0, 30.0)                      # a rua de terra do lado do muro
HC = 0.15

def ret(x0, x1, y0, y1, z, mat):
    K.quad((x0, Y(y1), z), (x1, Y(y1), z), (x1, Y(y0), z), (x0, Y(y0), z), mat)

# ---------------------------------------------------------------------
# o chão
# ---------------------------------------------------------------------
ret(X0, X1, -60, H + 60, 0.0, M['asfalto'])
# a calçada do comércio (com o corte da rua lateral)
for a, b in ((X0, LAT_N[0]), (LAT_N[1], X1)):
    K.caixa((a + b) / 2, Y((yCal + yN0) / 2), 0, b - a, CN, HC, M['meiofio'], mats={'topo': M['calcada']})
    K.piso([(a, Y(yCal)), (b, Y(yCal)), (b, Y(yN0)), (a, Y(yN0))], HC)
# a beira de terra do lado do muro (o meio-fio baixo), cortada pela rua de terra
for a, b in ((X0, LAT_S[0]), (LAT_S[1], X1)):
    K.caixa((a + b) / 2, Y((yS1 + yMuro) / 2), 0, b - a, BS, 0.1, M['meiofio'], mats={'topo': M['terra']})
    K.piso([(a, Y(yS1)), (b, Y(yS1)), (b, Y(yMuro)), (a, Y(yMuro))], 0.1)
ret(LAT_S[0], LAT_S[1], yS1, yMuro + 0.3, 0.005, M['terra'])
# o canteiro central: o meio-fio pintado de branco, a terra com mato; o retorno no meio
for a, b in ((X0, RET[0]), (RET[1], X1)):
    K.caixa((a + b) / 2, Y(YC), 0, b - a, 2 * MH, 0.2, M['meiofio_br'], mats={'topo': M['terra']})
    K.piso([(a, Y(YC - MH)), (b, Y(YC - MH)), (b, Y(YC + MH)), (a, Y(YC + MH))], 0.2)
# as faixas: a tracejada no meio de cada pista, a contínua rente ao canteiro e à beira
def tracejada(y):
    x = X0
    while x < X1:
        ret(x, x + 3.0, y - 0.07, y + 0.07, 0.008, M['faixa']); x += 9.0
for y0, y1 in ((yN0, yN1), (yS0, yS1)):
    tracejada((y0 + y1) / 2)
    for yy in (y0 + 0.45, y1 - 0.45):
        for a, b in ((X0, RET[0] - 4), (RET[1] + 4, X1)): ret(a, b, yy - 0.06, yy + 0.06, 0.008, M['faixa'])
# a faixa de pedestre do retorno
x = RET[0] + 1.0
while x < RET[1] - 1.0:
    for y0, y1 in ((yN0 + 0.8, yN1 - 0.8), (yS0 + 0.8, yS1 - 0.8)): ret(x, x + 0.5, y0, y1, 0.008, M['faixa'])
    x += 1.0

# ---------------------------------------------------------------------
# o canteiro: os postes de LED, os coqueiros, as árvores ralas, o entulho
# ---------------------------------------------------------------------
x = X0 + 6.0
while x < X1:
    if not (RET[0] - 1 < x < RET[1] + 1):
        P.poste_led(K, M, x, Y(YC), [math.pi / 2, -math.pi / 2])
    x += 30.0
for x in (-40.0, -12.0, 8.0, 31.0, 44.0, 80.0, 97.0, 128.0, 150.0):
    if RET[0] - 2 < x < RET[1] + 2: continue
    if rnd.random() < 0.55: P.palmeira(K, M, x + rnd.uniform(-1.5, 1.5), Y(YC + rnd.uniform(-0.8, 0.8)), rnd)
    else: P.arvore(K, M, x, Y(YC), rnd.uniform(3.5, 5.0), rnd.uniform(1.2, 1.8))
P.entulho(K, M, 88.0, Y(YC + 0.6), rnd)
P.sacos_de_lixo(K, M, 20.0, Y(YC - 0.8), 3)

# ---------------------------------------------------------------------
# o lado do comércio (norte): as fachadas de frente pra avenida, o miolo atrás
# ---------------------------------------------------------------------
NOMES = ['AUTO PEÇAS', 'MATERIAL DE CONSTRUÇÃO', 'ECONOMIA', 'DISTRIBUIDORA', 'BAR DO CEARÁ', 'ACADEMIA',
         'MOTO PEÇAS', 'LAVA JATO', 'DEPÓSITO', 'MERCADINHO', 'ESPETINHO', 'BORRACHARIA']
nomes = NOMES[:]; rnd.shuffle(nomes)
cores = [M['reboco%d' % i] for i in range(10)]
bares = []
def frente_norte(a, b):
    s = a
    while s < b - 3:
        tipo = rnd.choices(['galpao', 'comercio', 'sobrado', 'terrea'], [0.32, 0.4, 0.14, 0.14])[0]
        w = {'galpao': rnd.uniform(9, 15), 'comercio': rnd.uniform(6, 9), 'sobrado': rnd.uniform(6, 8), 'terrea': rnd.uniform(6, 8)}[tipo]
        if b - s - w < 4: w = b - s
        d = rnd.uniform(12, 16)
        Q = Quadro(K, s, Y(yCal), 0.0, HC)
        cor = rnd.choice(cores)
        if tipo == 'galpao': P.galpao(Q, M, w, d, cor, rnd, nomes.pop() if nomes and rnd.random() < 0.7 else None)
        elif tipo == 'comercio':
            nome = nomes.pop() if nomes else 'LOJA'
            P.comercio(Q, M, w, d, cor, rnd, nome, rnd.choice([1, 2]), aberta=rnd.choice([1.0, 1.0, 0.0]))
            if nome.startswith('BAR') or nome == 'ESPETINHO': bares.append(Q)
        elif tipo == 'sobrado': P.sobrado_laje(Q, M, w, d, cor, rnd, 2)
        else: P.casa_terrea(Q, M, w, d, cor, rnd)
        # o miolo atrás (a laje e o telhado que aparecem por cima)
        hb = rnd.choice([3.0, 5.8, 8.6])
        K.caixa(s + w / 2, Y(yCal - d - 8), HC, w - 0.2, 16 - 0.2, hb, rnd.choice([M['tijolo'], M['cru'], cor]),
                mats={'topo': M['laje']})
        s += w

frente_norte(X0, LAT_N[0]); frente_norte(LAT_N[1], X1)
for Q in bares:
    for k in range(3):
        x, y, _ = Q.p(1.2 + k * 1.9, -2.2)
        P.mesa_de_bar(K, M, x, y, rnd)

# a calçada: o poste de concreto com a fiação, o ponto de ônibus, os carros parados, os ambulantes
pts = []
x = X0 + 2.0
while x < X1:
    if not (LAT_N[0] - 1 < x < LAT_N[1] + 1):
        pts.append(P.poste(K, M, x, Y(yN0 - 0.5), -math.pi / 2, trafo=rnd.random() < 0.3))
    x += 32.0
for a, b in zip(pts, pts[1:]):
    for i in range(3): P.fio(K, M, a[i], b[i], 0.6 + 0.15 * i)
P.abrigo_onibus(K, M, 40.0, Y(yN0 - 2.0), math.pi)
for x in (12.0, 18.0, 88.0, 99.0, 106.0, -20.0, 135.0):
    P.carro(K, M, x, Y(yN0 - 2.6), rnd.choice([0.0, math.pi]), rnd.choice(M['carro']), oz=HC)
for x in (25.0, 93.5):
    P.moto(K, M, x, Y(yN0 - 1.2), math.pi / 2 + rnd.uniform(-0.3, 0.3), rnd.choice(M['carro']), oz=HC)
for x, y in ((33.0, yN0 - 1.6), (64.5, yN0 - 2.4), (82.0, yN0 - 1.5)):
    P.ambulante(K, M, x, Y(y), rnd)
P.ambulante(K, M, 66.0, Y(YC), rnd)                       # (o do canteiro, na ponta do retorno)
P.lixeira(K, M, 48.0, Y(yN0 - 0.5))

# ---------------------------------------------------------------------
# o lado do muro (sul): a beira de terra, o muro grafitado, o terreno e os galpões atrás
# ---------------------------------------------------------------------
P.muro_grafite(K, M, X0, LAT_S[0], -yMuro - 0.3, 2.8, rnd)
P.muro_grafite(K, M, LAT_S[1], X1, -yMuro - 0.3, 2.8, rnd)
for x in (8.0, 47.0, 72.0, 101.0):
    Qm = Quadro(K, x, Y(yMuro) - 0.1, math.pi)
    P.pichar(Qm, M, 0, 2.0, 4.0, 0.6, rnd.randrange(4), y=-0.03)
ret(X0, X1, yMuro + 0.3, H + 60, 0.01, M['terra'])
# (o terreno não é de andar: só a rua de terra que entra pelo vão do muro)
for a, b in ((X0, LAT_S[0]), (LAT_S[1], X1)):
    K.bloqueia([(a, Y(yMuro - 0.2)), (b, Y(yMuro - 0.2)), (b, Y(H + 60)), (a, Y(H + 60))], 0.0)
    K.bloqueia([(a, Y(yMuro - 0.2)), (b, Y(yMuro - 0.2)), (b, Y(yMuro + 0.6)), (a, Y(yMuro + 0.6))], 2.8)
for x, d, w in ((-35, 22, 18), (40, 26, 24), (95, 20, 20), (140, 24, 18)):
    K.caixa(x + w / 2, Y(yMuro + d + 7), 0, w, 14, 7.0, M['cru'], mats={'topo': M['fibro']})
for x in (5.0, 60.0, 115.0):
    P.arvore(K, M, x, Y(yMuro + 6), rnd.uniform(4, 6), rnd.uniform(1.6, 2.4))
P.carro(K, M, 46.0, Y(yS1 + 1.6), 0.0, rnd.choice(M['carro']))
P.carro(K, M, 104.0, Y(yS1 + 1.6), math.pi, rnd.choice(M['carro']))
P.entulho(K, M, 15.0, Y(yS1 + 2.5), rnd); P.entulho(K, M, 85.0, Y(yS1 + 2.8), rnd)
P.sacos_de_lixo(K, M, 66.0, Y(yS1 + 2.8), 5)
# os postes de concreto da beira (só o fio, sem luz: a luz é a do canteiro)
pts = []
x = X0 + 15.0
while x < X1:
    if not (LAT_S[0] - 1 < x < LAT_S[1] + 1):
        K.cilindro(x, Y(yMuro - 0.6), 0, 0.16, 8.5, M['concreto'], lados=4, r2=0.09)
        K.caixa(x, Y(yMuro - 0.6), 7.9, 1.6, 0.1, 0.1, M['madeira'])
        K.bloqueia([(x - 0.3, Y(yMuro - 0.3)), (x + 0.3, Y(yMuro - 0.3)), (x + 0.3, Y(yMuro - 0.9)), (x - 0.3, Y(yMuro - 0.9))], 8.5)
        pts.append([(x + s, Y(yMuro - 0.6), 8.02) for s in (-0.7, 0.0, 0.7)])
    x += 35.0
for a, b in zip(pts, pts[1:]):
    for i in range(3): P.fio(K, M, a[i], b[i], 0.7)

# ---------------------------------------------------------------------
# o que o jogo precisa
# ---------------------------------------------------------------------
import ambiente
ambiente.fechar_bordas(K, M, rnd)
ambiente.mobiliar(K, M, rnd, 'popular', 8, 5, [(90, 512, 90), (1446, 512, 90)])
ob = K.terminar('pista')
anda, alt, piso = B.grades(K)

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

px = lambda m: round(m * B.PX)
yn, ys = px((yN0 + yN1) / 2), px((yS0 + yS1) / 2)
spawns = [
    dict(id='mandante1', rot='1º ESCALÃO', lado='mandante', x=120, y=yn, jogador=True, entrada='boca_leste'),
    dict(id='mandante2', rot='2º ESCALÃO', lado='mandante', x=124, y=ys, entrada='boca_leste'),
    dict(id='visitante1', rot='BONDE RIVAL', lado='visitante', x=1416, y=yn, guarda=True, entrada='boca_oeste'),
    dict(id='visitante2', rot='RETAGUARDA', lado='visitante', x=1424, y=ys, guarda=True, entrada='boca_oeste'),
]
entradas = [dict(id='boca_oeste', rot='PONTA DA AVENIDA', lado='visitante', x=60, y=512, raio=90, dir=[-1, 0]),
            dict(id='boca_leste', rot='FIM DA AVENIDA', lado='mandante', x=1484, y=512, raio=90, dir=[1, 0])]
fugas = [dict(x=20, y=yn, raio=40), dict(x=20, y=ys, raio=40), dict(x=1516, y=yn, raio=40), dict(x=1516, y=ys, raio=40),
         dict(x=px(sum(LAT_N) / 2), y=24, raio=34), dict(x=px(sum(LAT_S) / 2), y=1000, raio=34)]
pm = [dict(x=px(sum(RET) / 2), y=512), dict(x=300, y=px(yS1 + 2)), dict(x=1200, y=px(yN0 - 1.5))]
for lista in (spawns, entradas, fugas, pm):
    for q in lista:
        q['x'], q['y'] = [round(v) for v in livre(q['x'], q['y'])]
postes = [[round(t[0] * B.PX), round(-t[1] * B.PX), round(t[2] * B.PX), round(-t[3] * B.PX)] + ([round(t[4], 2)] if len(t) > 4 else [])
          for t in K.postes]
dados = dict(id='pista', base='rua', familia='pista', nome='Pista', largura=B.W_PX, altura=B.H_PX, celula=B.CEL,
             mascara=B.mascara_txt(anda), alturas=B.rle_txt(alt), pisos=B.rle_txt(piso), postes=postes,
             spawns=spawns, entradas=entradas, fugas=fugas, pmPostos=pm, escala=B.PX,
             textos=dict(nome='Pista', local='Na pista', saida={
                 'perto': 'Furar pra fora', 'longe': 'Ponta da avenida (leve o líder)',
                 'feito': 'sua torcida furou o cerco e sumiu pela avenida',
                 'dica': 'Leve o líder até a ponta da avenida que é sua.'}))
with open(os.path.join(SAIDA, 'pista.json'), 'w') as f: json.dump(dados, f, ensure_ascii=False)
B.exportar_glb(os.path.join(SAIDA, 'pista.glb'), ob)
print('TRIANGULOS', sum(len(p.vertices) - 2 for p in ob.data.polygons))
if '--vistas' in sys.argv:
    yc = Y(YC)
    B.vistas(os.path.join(SAIDA, 'vista_pista'), [
        (10, Y(yN0 + 3), 2.2, 60, Y(yN0 + 4), 3.0), (95, Y(yS0 + 4), 2.6, 40, Y(yS0 + 2), 3.5),
        (30, Y(yN0 - 2), 3.5, 70, Y(YC + 4), 1.0), (60, Y(yS1 - 1), 3.0, 75, Y(yMuro), 1.5)],
        amostras=int(os.environ.get('AMOSTRAS', '12')))
if '--sem-foto' not in sys.argv:
    B.foto_de_cima(os.path.join(SAIDA, 'pista.png'), amostras=int(os.environ.get('AMOSTRAS', '16')))
print('PRONTO pista')

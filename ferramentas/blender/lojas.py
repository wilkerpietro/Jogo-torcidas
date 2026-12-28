"""
AS LOJAS DO ASSALTO (o Blender, 23/12/2026)

    blender -b --factory-startup --python ferramentas/blender/lojas.py -- banco-a SAIDA/

O assalto é visto de cima (o cone do olhar precisa aparecer inteiro), então daqui
sai a foto de cima e a máscara, não o modelo. As lojas são as seis de sempre —
roupas, mercadinho, posto, supermercado, joalheria, banco —, cada uma em três
variações: outro bairro em volta, outra cor, outro piso, outra mercadoria. A
PLANTA é a mesma nas três, porque os pontos do assalto (a van, os guardas, as
câmeras, o saque: TO.dados.assaltos) são em pixel da tela: tudo aqui é medido em
pixel e dividido pelo `M` da loja (quantos pixels dão um metro).

As paredes são cortadas a 1,5 m, como planta de arquiteto. A máscara sai dos
móveis de verdade: onde se vê piso, se anda.
"""
import sys, os, math, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import base as B
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['banco-a', '.']
(LOJA, VAR), SAIDA = args[0].split('-'), args[1]
N = 'abc'.index(VAR)
# M: px por metro · predio: x0, y0, x1, y1 por fora · rua: a guia de baixo · trans: a transversal · van
FICHA = {
    'roupas': dict(M=50, predio=(560, 290, 995, 690), guia=745, trans=(1050, 1250), van=(375, 790)),
    'mercadinho': dict(M=44, predio=(495, 350, 1042, 664), guia=708, trans=(1072, 1240), van=(575, 750)),
    'posto': dict(M=22, predio=(512, 312, 990, 772), guia=774, trans=(1048, 1152), van=(453, 797)),
    'supermercado': dict(M=38, predio=(462, 186, 1078, 758), guia=806, trans=(1112, 1288), van=(395, 844)),
    'joalheria': dict(M=38, predio=(650, 254, 892, 690), guia=742, trans=(945, 1075), van=(540, 782)),
    'banco': dict(M=36, predio=(556, 296, 980, 740), guia=790, trans=(1022, 1142), van=(625, 828)),
}[LOJA]
PX = float(FICHA['M']); B.PX = PX; B.W, B.H = B.W_PX / PX, B.H_PX / PX
import pecas as P, pesadas as S, interior
from pecas import Quadro
from quarteirao import Bairro
os.makedirs(SAIDA, exist_ok=True)
SEM = 700 + N * 17 + sorted(['roupas', 'mercadinho', 'posto', 'supermercado', 'joalheria', 'banco']).index(LOJA); rnd = random.Random(SEM); random.seed(SEM)
B.limpar(); T = B.gerar_texturas(SEM); MAT = B.Materiais(T); M = P.materiais_padrao(MAT); interior.materiais(MAT, T, M); S.materiais(MAT, M); K = B.Construtor(MAT)
W, H, HC, PI, HP = B.W, B.H, 0.15, math.pi, 1.5
Y = lambda yb: -yb; m = lambda v: v / PX
I = interior.Interior(K, MAT, M, 0.0, 0.2, HP)
def cx(x0, y0, x1, y1, z0, z1, mat, **kw): I.cx(m(x0), m(x1), m(y0), m(y1), z0, z1, M[mat], **kw)
def ret(x0, y0, x1, y1, z, mat): I.ret(m(x0), m(x1), m(y0), m(y1), z, M[mat])
def bloq(x0, y0, x1, y1, h=1.5): I.bloq(m(x0), m(x1), m(y0), m(y1), h)
def movel(x0, y0, x1, y1, h, mat, topo=None, z=HC): cx(x0, y0, x1, y1, z, z + h, mat, mats={'topo': M[topo or mat]}); bloq(x0, y0, x1, y1, h)

# o piso e a parede de cada variação
piso = B.np.full((64, 64, 3), 0.95, B.np.float32); piso[:2] = 0.66; piso[:, :2] = 0.66; T['ladrilho'] = B._img('ladrilho', piso)
CLARO = {'roupas': [(0.80, 0.80, 0.80), (0.70, 0.62, 0.52), (0.78, 0.72, 0.74)], 'mercadinho': [(0.76, 0.80, 0.84), (0.80, 0.76, 0.66), (0.70, 0.78, 0.72)],
         'posto': [(0.76, 0.80, 0.82)] * 3, 'supermercado': [(0.82, 0.84, 0.86), (0.82, 0.79, 0.72), (0.76, 0.82, 0.80)],
         'joalheria': [(0.82, 0.78, 0.70), (0.62, 0.62, 0.66), (0.80, 0.80, 0.82)], 'banco': [(0.80, 0.77, 0.71), (0.74, 0.78, 0.80), (0.70, 0.69, 0.66)]}[LOJA][N]
PAREDE = [(0.55, 0.66, 0.70), (0.80, 0.52, 0.36), (0.60, 0.68, 0.50)][N] if LOJA != 'joalheria' else [(0.22, 0.23, 0.27), (0.45, 0.33, 0.20), (0.30, 0.12, 0.16)][N]
M['ladrilho'] = MAT('ladrilho', 'ladrilho', CLARO, 0.6 if LOJA != 'banco' else 0.9); M['ladrilho_f'] = MAT('ladrilho_f', 'ladrilho', tuple(c * 0.72 for c in CLARO), 0.4)
M['parede_l'] = MAT('parede_l', 'reboco', PAREDE, 2.5); M['topo_l'] = MAT('topo_l', None, tuple(min(1, c * 0.55 + 0.4) for c in PAREDE)); M['vitrine'] = MAT('vitrine', None, (0.42, 0.62, 0.70), rug=0.1)
M['prod'] = [MAT('prod%d' % i, None, c, rug=0.6) for i, c in enumerate([(0.80, 0.12, 0.10), (0.95, 0.72, 0.10), (0.12, 0.42, 0.22), (0.14, 0.28, 0.62), (0.92, 0.90, 0.86), (0.90, 0.42, 0.10), (0.42, 0.20, 0.42), (0.55, 0.34, 0.18)])]
M['caixote'] = MAT('caixote', None, (0.55, 0.40, 0.25), rug=1.0); M['aco'] = MAT('aco', None, (0.42, 0.44, 0.47), rug=0.4, metal=0.5); M['joia'] = MAT('joia', None, (0.85, 0.66, 0.25), rug=0.2, metal=0.6); M['veludo'] = MAT('veludo', None, (0.10, 0.10, 0.22))

# a joalheria e o banco (dono, 28/12/2026: as três versões estavam parecidas demais): cada versão é outra loja, no mesmo lugar dos mesmos móveis
def ladrilhos(nome, cores, n=2, junta=2, lado=64):
    """o piso de n × n peças, cada uma com a sua cor, e a junta escura"""
    a = B.np.zeros((n * lado, n * lado, 3), B.np.float32)
    for i in range(n):
        for j in range(n): a[i * lado:(i + 1) * lado, j * lado:(j + 1) * lado] = cores[(i + j) % len(cores)]
    for k in range(n): a[k * lado:k * lado + junta] *= 0.7; a[:, k * lado:k * lado + junta] *= 0.7
    T[nome] = B._img(nome, a)
def tabuas(nome, tom):
    a = B.np.zeros((256, 256, 3), B.np.float32); g = B.np.random.default_rng(SEM)
    for i in range(8):
        v = 0.8 + 0.2 * g.random(); fio = g.random((32, 1)) * 0.12; a[i * 32:i * 32 + 32] = (v - fio)[..., None] * B.np.array(tom); a[i * 32:i * 32 + 2] *= 0.5; q = int(g.integers(0, 250)); a[i * 32:i * 32 + 32, q:q + 2] *= 0.5
    T[nome] = B._img(nome, a)
ESTILO = None
if LOJA == 'joalheria':
    # a: a joalheria antiga, de madeira e tapete vermelho · b: a de shopping, preto e branco · c: a do "compro ouro" do bairro, amarela e verde
    ESTILO = [dict(par=(0.36, 0.16, 0.12), topo=(0.50, 0.30, 0.20), tapete=(0.55, 0.06, 0.08), movel=(0.40, 0.20, 0.10), fundo=(0.10, 0.09, 0.22), peca=(0.92, 0.90, 0.86), toldo=[(0.45, 0.05, 0.08)]),
              dict(par=(0.10, 0.10, 0.11), topo=(0.12, 0.12, 0.13), tapete=(0.10, 0.42, 0.46), movel=(0.90, 0.90, 0.92), fundo=(0.10, 0.42, 0.46), peca=(0.06, 0.06, 0.07), toldo=[(0.05, 0.05, 0.06)]),
              dict(par=(0.90, 0.66, 0.12), topo=(0.92, 0.66, 0.10), tapete=(0.10, 0.36, 0.20), movel=(0.10, 0.36, 0.22), fundo=(0.88, 0.84, 0.72), peca=(0.60, 0.08, 0.08), toldo=[(0.92, 0.68, 0.08), (0.92, 0.92, 0.90)])][N]
    if N == 0: tabuas('piso_l', (0.80, 0.55, 0.34)); PISO = 1.6
    elif N == 1: ladrilhos('piso_l', [(0.88, 0.88, 0.88), (0.42, 0.43, 0.46)]); PISO = 1.5
    else: ladrilhos('piso_l', [(0.72, 0.36, 0.22), (0.80, 0.46, 0.30)]); PISO = 0.8
elif LOJA == 'banco':
    # a: a agência antiga, de mármore e azul · b: a agência nova, cinza-escura e laranja, com sofás · c: o posto de atendimento do bairro, verde, com bancos de madeira
    ESTILO = [dict(par=(0.62, 0.66, 0.72), topo=(0.72, 0.74, 0.78), tapete=(0.10, 0.22, 0.50), movel=(0.40, 0.24, 0.14), fundo=(0.10, 0.22, 0.50), peca=(0.9, 0.9, 0.9), toldo=[(0.08, 0.20, 0.50)]),
              dict(par=(0.90, 0.36, 0.06), topo=(0.92, 0.38, 0.06), tapete=(0.90, 0.36, 0.06), movel=(0.92, 0.92, 0.92), fundo=(0.90, 0.36, 0.06), peca=(0.9, 0.9, 0.9), toldo=[(0.12, 0.12, 0.13)]),
              dict(par=(0.16, 0.40, 0.24), topo=(0.18, 0.42, 0.26), tapete=(0.55, 0.12, 0.10), movel=(0.62, 0.42, 0.24), fundo=(0.12, 0.38, 0.22), peca=(0.9, 0.9, 0.9), toldo=[(0.12, 0.42, 0.24), (0.92, 0.92, 0.90)])][N]
    if N == 0: ladrilhos('piso_l', [(0.88, 0.83, 0.73), (0.78, 0.70, 0.58)]); PISO = 2.0
    elif N == 1: ladrilhos('piso_l', [(0.30, 0.31, 0.34), (0.34, 0.35, 0.38)]); PISO = 2.4
    else: ladrilhos('piso_l', [(0.86, 0.82, 0.66), (0.44, 0.62, 0.50)]); PISO = 0.9
if ESTILO:
    M['ladrilho'] = MAT('piso_cl', 'piso_l', (1, 1, 1), PISO); M['ladrilho_f'] = MAT('piso_fundo', 'ladrilho', [(0.62, 0.56, 0.48), (0.56, 0.58, 0.62), (0.66, 0.60, 0.46)][N], 0.4)
    M['parede_l'] = MAT('parede_e', 'reboco', ESTILO['par'], 2.5)
    for k in ('topo', 'tapete', 'movel', 'fundo', 'peca'): M[{'topo': 'topo_l'}.get(k, 'e_' + k)] = MAT('e_' + k, None, ESTILO[k])
    M['toldos'] = [MAT('toldo%d' % i, None, c) for i, c in enumerate(ESTILO['toldo'])]
ESP = 12
def parede(x0, y0, x1, y1, h=HP): movel(x0, y0, x1, y1, h, 'parede_l', 'topo_l')
def par_x(y, x0, x1, vaos=(), vidro=False, esp=ESP):
    """parede deitada de x0 a x1, o meio dela em y; `vaos`: [(x0, x1)]"""
    a = x0
    for v0, v1 in sorted(vaos) + [(x1, x1)]:
        if v0 - a > 1:
            if vidro:
                movel(a, y - esp / 2, v0, y + esp / 2, 0.35, 'parede_l'); cx(a, y - esp / 5, v0, y + esp / 5, HC + 0.35, HC + HP, 'vitrine'); n = max(1, round(m(v0 - a) / 1.3))
                for i in range(n + 1): q = a + (v0 - a) * i / n; cx(q - 2, y - esp / 3, q + 2, y + esp / 3, HC + 0.35, HC + HP + 0.02, 'aluminio')
            else: parede(a, y - esp / 2, v0, y + esp / 2)
        a = v1
def par_y(x, y0, y1, vaos=(), esp=ESP):
    a = y0
    for v0, v1 in sorted(vaos) + [(y1, y1)]:
        if v0 - a > 1: parede(x - esp / 2, a, x + esp / 2, v0, HP + 0.006)          # (um fio mais alta: no cruzamento, dois topos no mesmo nível saíam pretos)
        a = v1
def folha(x, y, rumo, w=0.85, mat='madeira'):
    """a porta aberta: a folha fina, saindo da dobradiça"""
    Q = Quadro(K, m(x), Y(m(y)), rumo, HC); Q.caixa(w / 2, 0, 0, w, 0.05, HP, M[mat])
def produtos(x0, y0, x1, y1, z, passo=0.16, h=(0.12, 0.26)):
    """a mercadoria enfileirada, em blocos da mesma cor (é o que se vê de cima)"""
    a = m(x0) + 0.03; cor = rnd.choice(M['prod']); k = 0
    deitado = (x1 - x0) >= (y1 - y0); ini, fim, c0, c1 = (m(x0), m(x1), m(y0), m(y1)) if deitado else (m(y0), m(y1), m(x0), m(x1))
    a = ini + 0.04
    while a < fim - passo:
        if k <= 0: cor = rnd.choice(M['prod']); k = rnd.randint(2, 6)
        k -= 1; hh = rnd.uniform(*h); q = (a, a + passo * 0.86); d = 0.03
        if deitado: I.cx(q[0], q[1], c0 + d, c1 - d, z, z + hh, cor)
        else: I.cx(c0 + d, c1 - d, q[0], q[1], z, z + hh, cor)
        a += passo
def prateleira(x0, y0, x1, y1, h=1.25, dupla=False):
    movel(x0, y0, x1, y1, h, 'aco', 'branco'); deitado = (x1 - x0) >= (y1 - y0)
    partes = 2 if dupla else 1
    for i in range(partes):
        if deitado: a = y0 + (y1 - y0) * i / partes; produtos(x0 + 2, a, x1 - 2, a + (y1 - y0) / partes, HC + h)
        else: a = x0 + (x1 - x0) * i / partes; produtos(a, y0 + 2, a + (x1 - x0) / partes, y1 - 2, HC + h)
def freezer(x0, y0, x1, y1, n=2, h=0.95):
    movel(x0, y0, x1, y1, h, 'branco'); deitado = (x1 - x0) >= (y1 - y0)
    for i in range(n):
        a, b, c, d = (x0 + (x1 - x0) * i / n + 3, y0 + 4, x0 + (x1 - x0) * (i + 1) / n - 3, y1 - 4) if deitado else (x0 + 4, y0 + (y1 - y0) * i / n + 3, x1 - 4, y0 + (y1 - y0) * (i + 1) / n - 3)
        cx(a, b, c, d, HC + h, HC + h + 0.02, 'vidro_cl'); produtos(a + 3, b + 3, c - 3, d - 3, HC + h + 0.02, 0.2, (0.01, 0.03))
def computador(x, y, rumo=0.0, z=0.95):
    Q = Quadro(K, m(x), Y(m(y)), rumo, HC + z); Q.caixa(0, 0.1, 0.05, 0.42, 0.05, 0.3, M['preto']); Q.caixa(0, 0.1, 0, 0.16, 0.16, 0.05, M['preto']); Q.caixa(0, -0.14, 0, 0.38, 0.14, 0.02, M['ferro']); Q.caixa(0.32, -0.12, 0, 0.1, 0.14, 0.04, M['preto'])
def cadeira(x, y, rumo=0.0, mat='preto'):
    Q = Quadro(K, m(x), Y(m(y)), rumo, HC); Q.caixa(0, 0, 0.4, 0.46, 0.44, 0.08, M[mat]); Q.caixa(0, -0.22, 0.45, 0.46, 0.06, 0.45, M[mat]); Q.cilindro(0, 0, 0, 0.05, 0.4, M['ferro'], lados=6)
def mesa(x0, y0, x1, y1): movel(x0, y0, x1, y1, 0.75, 'madeira'); computador((x0 + x1) / 2, (y0 + y1) / 2, 0.0, 0.75); [cx(x0 + (x1 - x0) * f, y0 + 5, x0 + (x1 - x0) * f + 0.21 * PX, y0 + 5 + 0.3 * PX, HC + 0.75, HC + 0.77, 'branco') for f in (0.08, 0.74)]
def cofre(x0, y0, x1, y1, h=1.2):
    movel(x0, y0, x1, y1, h, 'aco'); x, y = (x0 + x1) / 2, (y0 + y1) / 2; K.cilindro(m(x), Y(m(y1)) - 0.03, HC + h * 0.5, 0.12, 0.05, M['aluminio'], lados=10); r = m(min(x1 - x0, y1 - y0)) * 0.32
    K.cilindro(m(x), Y(m(y)), HC + h, r, 0.04, M['preto'], lados=18); K.cilindro(m(x), Y(m(y)), HC + h + 0.04, r * 0.55, 0.03, M['aluminio'], lados=12); [Quadro(K, m(x), Y(m(y)), a, HC).caixa(0, 0, h + 0.05, r * 1.7, 0.06, 0.03, M['aluminio']) for a in (0, PI / 2)]
def caixotes(x0, y0, x1, y1):
    x = x0
    while x < x1 - 14:
        w = rnd.uniform(0.42, 0.75) * PX; w = min(w, x1 - x)
        for k in range(rnd.randint(1, 3)): cx(x + 1, y0 + rnd.uniform(0, 3), x + w - 2, y1 - rnd.uniform(0, 5), HC + k * 0.42, HC + k * 0.42 + 0.4, 'caixote'); cx(x + 1, (y0 + y1) / 2 - 1.2, x + w - 2, (y0 + y1) / 2 + 1.2, HC + k * 0.42 + 0.4, HC + k * 0.42 + 0.405, 'reboco1')
        x += w
    bloq(x0, y0, x1, y1, 1.2)
def planta(x, y, r=0.28): K.cilindro(m(x), Y(m(y)), HC, r * 0.8, 0.4, M['tijolo'], lados=10); [Quadro(K, m(x), Y(m(y)), a * 0.9, HC).quad((0, -0.05, 0.4), (0, 0.05, 0.4), (r * 1.5, 0.12, 0.85), (r * 1.5, -0.12, 0.85), M['folha']) for a in range(8)]
def van(x, y, cor):
    """a van da fuga, de frente pra esquerda"""
    Q = S.quadro(K, M, m(x), Y(m(y)), PI); L = 4.9; h = 0.96
    Q.caixa(-0.35, 0, 0.35, L - 0.7, h * 2, 1.75, M[cor]); Q.caixa(L / 2 - 0.4, 0, 0.35, 0.8, h * 2 - 0.05, 0.75, M[cor])
    Q.quad((L / 2 - 0.1, -h + 0.1, 1.1), (L / 2 - 0.1, h - 0.1, 1.1), (L / 2 - 0.75, h - 0.15, 2.05), (L / 2 - 0.75, -h + 0.15, 2.05), M['vidro'])
    for s in (-1, 1):
        Q.caixa(L / 2 - 1.3, s * h, 1.2, 0.9, 0.03, 0.6, M['vidro']); Q.caixa(L / 2 + 0.0, s * 0.7, 0.6, 0.05, 0.35, 0.2, M['farol']); Q.caixa(L / 2 - 0.85, s * (h + 0.14), 1.15, 0.12, 0.2, 0.2, M['preto'])
        for rx in (L / 2 - 0.95, -L / 2 + 0.95): S.roda(Q, rx, s * (h + 0.01), 0.34, 0.24)
    for k in range(4): Q.caixa(-1.9 + k * 0.85, 0, 2.1, 0.06, 1.7, 0.05, M['ferro'])
    Q.bloqueia(-L / 2, -h, L / 2, h, 2.1)

# ---------------------------------------------------------------------
# a rua, a esquina, o bairro em volta
# ---------------------------------------------------------------------
X0, Y0, X1, Y1 = FICHA['predio']; G = FICHA['guia']; TA, TB = FICHA['trans']; OUT = 14 * PX
G2 = G + 8.6 * PX                                            # a guia do outro lado
ret(-OUT, -OUT, 1536 + OUT, 1024 + OUT, 0.0, 'asfalto')
CALCADA = ['calcada', 'intertravado', 'mosaico_c'][N] if ESTILO else 'calcada'          # (cada versão num bairro: cimento, bloquete, pedra em xadrez)
if CALCADA == 'mosaico_c': ladrilhos('mosaico_c', [(0.74, 0.72, 0.68), (0.50, 0.49, 0.47)], 4, 3); M['mosaico_c'] = MAT('mosaico_c', 'mosaico_c', (1, 1, 1), 1.6)
def calcada(x0, y0, x1, y1): cx(x0, y0, x1, y1, 0, HC, 'meiofio', mats={'topo': M[CALCADA]}); K.piso([(m(x0), Y(m(y0))), (m(x1), Y(m(y0))), (m(x1), Y(m(y1))), (m(x0), Y(m(y1)))], HC)
calcada(-OUT, -OUT, TA, G); calcada(TB, -OUT, 1536 + OUT, G); calcada(-OUT, G2, 1536 + OUT, 1024 + OUT)
meio = (G + G2) / 2
for i in range(-10, 60):
    x = i * 5.0 * PX
    if not (TA - 4 * PX < x < TB + 2 * PX): ret(x, meio - 0.06 * PX, x + 2.4 * PX, meio + 0.06 * PX, 0.012, 'faixa_am')
for i in range(-10, 20):
    if (i + 1) * 4.5 * PX < G - 5 * PX: ret((TA + TB) / 2 - 0.05 * PX, i * 4.5 * PX, (TA + TB) / 2 + 0.05 * PX, i * 4.5 * PX + 2 * PX, 0.012, 'faixa')
for i in range(int(m(TB - TA) / 1.0)): ret(TA + (i + 0.25) * PX, G - 3.6 * PX, TA + (i + 0.75) * PX, G - 1.0 * PX, 0.012, 'faixa')       # a faixa de pedestre
for _ in range(9): S.mancha(K, M, m(rnd.uniform(0, 1536)), Y(m(rnd.uniform(G + 30, G2 - 20))), rnd.uniform(0.5, 1.8), rnd.uniform(0.3, 0.8), rnd.choice(['remendo', 'oleo']), 0.008, 12)
tipos = [{'terrea': 0.45, 'grade': 0.2, 'sobrado': 0.25, 'comercio': 0.1}, {'comercio': 0.4, 'sobrado': 0.35, 'terrea': 0.25}, {'tijolo': 0.45, 'terrea': 0.3, 'sobrado': 0.25}][N]
BA = Bairro(K, M, rnd, tipos, favela=N == 2, HC=HC, nomes=['BAZAR', 'AÇAÍ', 'SALÃO', 'PADARIA', 'FARMÁCIA', 'ÓTICA', 'LANCHONETE', 'XEROX'], branco=0.2, lim=(-15.0, W + 15, -15.0, H + 15))
FR = Y1 if LOJA != 'posto' else G - 2.0 * PX                      # a linha das casas
def fundo(x0, x1, y0, y1):
    if x1 - x0 > 2 * PX and y1 - y0 > 2 * PX: BA.miolo(m(x0), m(x1), m(y0), m(y1))
bloq(-OUT, -OUT, X0 - 1, FR, 3); bloq(X0 - 1, -OUT, X1, Y0, 3)
BA.fileira((-14.0, Y(m(FR))), (m(X0 - 3), Y(m(FR))), (0, -1), 7.5, 9.0); fundo(-14 * PX, X0 - 3, -14 * PX, FR - 9.2 * PX); fundo(X0 - 3, X1 - 2, -14 * PX, Y0 - 0.6 * PX)
QO = TB + (TA - X1); bloq(QO, -OUT, 1536 + OUT, FR, 3)
BA.fileira((m(QO), Y(m(FR - 9.2 * PX))), (m(QO), Y(-14.0)), (-1, 0), 7.5, 9.0); BA.fileira((m(QO), Y(m(FR))), (W + 14, Y(m(FR))), (0, -1), 7.5, 9.0); fundo(QO + 9.2 * PX, 1536 + 14 * PX, -14 * PX, FR - 9.2 * PX)
F2 = G2 + 2.2 * PX; bloq(-OUT, F2, 1536 + OUT, 1024 + OUT, 3)
if F2 < 1024 + 3 * PX: BA.fileira((-14.0, Y(m(F2))), (W + 14, Y(m(F2))), (0, 1), 7.5, 9.0)
van(*FICHA['van'], ['aco', 'escuro', 'branco'][N])
for x, k, r in ((TB + 260, 2, 0.0), (90, 4, PI)): P.carro(K, M, m(x), Y(m(G2 - 1.1 * PX)), r, M['carro'][(k + N) % 7])
P.carro(K, M, m(TB - 1.1 * PX), Y(m(G - 7.5 * PX)), PI / 2, M['carro'][(N * 2 + 1) % 7])
def ponta(fn, x, y, *a): I.subir(HC, fn, K, M, m(x), Y(m(y)), *a)
ponta(P.lixeira, X0 - 1.5 * PX, G - 0.5 * PX)
P.arvore(K, M, m(1300), Y(m(G2 + 0.9 * PX)), 4.0, 1.3)

# ---------------------------------------------------------------------
# AS LOJAS (px da tela)
# ---------------------------------------------------------------------
dx0, dy0, dx1, dy1 = X0 + ESP, Y0 + ESP, X1 - ESP, Y1 - ESP
def casca(porta, vidro=True, vaos_leste=()):
    """as quatro paredes; a da rua é de vidro, com a porta aberta"""
    ret(X0, Y0, X1, Y1, HC + 0.01, 'ladrilho'); e = ESP / 2
    par_x(Y0 + e, X0, X1); par_y(X0 + e, Y0, Y1); par_y(X1 - e, Y0, Y1, vaos_leste); par_x(Y1 - e, dx0, dx1, [porta], vidro)
    ret(porta[0], Y1 - ESP, porta[1], Y1 + 0.5 * PX, HC + 0.012, 'ferro')                                      # o capacho
    for x, r in ((porta[0], PI / 2 - 0.15), (porta[1], PI / 2 + 0.15)): folha(x, Y1 - ESP, r, m(porta[1] - porta[0]) / 2, 'vitrine')
    if not ESTILO: cx(X0 - 4, Y1, X1 + 4, Y1 + 0.35 * PX, HC + HP - 0.1, HC + HP, ['lona_az', 'lona_vm', 'lona_vd'][N])      # o toldo recolhido
    else:
        n = 1 if len(M['toldos']) == 1 else 2 * int((X1 - X0) / (0.9 * PX)) // 2 + 1; w = (X1 - X0 + 8) / n
        for i in range(n): cx(X0 - 4 + i * w, Y1, X0 - 4 + (i + 1) * w, Y1 + 0.5 * PX, HC + HP - 0.1, HC + HP, 'preto', mats={'topo': M['toldos'][i % len(M['toldos'])]})

if LOJA == 'roupas':
    casca((885, 965))
    for a, b in ((dx0, 650), (650, 727)):                               # os provadores: a cortina meio aberta
        ret(a, dy0, b, 382, HC + 0.014, 'ladrilho_f'); par_y(b, dy0, 385, esp=8); par_x(386, a, a + 26, esp=6); cx(a + 26, 384, a + 44, 388, HC, HC + HP - 0.1, 'lona_vm'); cx(a + 8, dy0 + 2, a + 40, dy0 + 5, HC + 0.3, HC + 1.4, 'vidro_cl')
    movel(850, 358, 968, 396, 1.0, 'balcao', 'madeira'); computador(910, 378, PI, 1.0); cx(940, 364, 962, 392, HC + 1.0, HC + 1.06, 'branco'); cadeira(940, 332)
    cx(930, dy0, 978, dy0 + 16, HC, HC + 1.4, 'aluminio'); bloq(930, dy0, 978, dy0 + 16)
    def arara(x0, y0, x1, y1):
        """o cabideiro: o cano no meio e as peças penduradas, lado a lado"""
        xm = (x0 + x1) / 2; K.tubo((m(xm), Y(m(y0)), HC + 1.35), (m(xm), Y(m(y1)), HC + 1.35), 0.02, M['aluminio'], 5); y = y0 + 3
        while y < y1 - 3: Quadro(K, m(xm), Y(m(y)), rnd.uniform(-0.1, 0.1), HC).caixa(0, 0, 0.45, m(x1 - x0) * rnd.uniform(0.8, 1.0), 0.05, 0.85, rnd.choice(M['prod'] + M['roupa'])); y += 4.2
        bloq(x0, y0, x1, y1, 1.35)
    for x in (682, 726):
        for y in (434, 496): arara(x, y, x + 38, y + 56)
    movel(dx0, 398, dx0 + 34, 640, 0.5, 'madeira')
    for k in range(int(238 / 21)): cx(dx0 + 4, 400 + k * 21, dx0 + 30, 400 + k * 21 + 17, HC + 0.5, HC + rnd.uniform(0.7, 1.3), 'branco' if k % 4 == 3 else 'preto', mats={'topo': rnd.choice(M['prod'] + M['roupa'])})
    movel(655, 624, 828, 664, 0.3, 'branco')
    for x in (690, 742, 794):                                                                           # os manequins da vitrine
        c = rnd.choice(M['roupa']); K.cilindro(m(x), Y(m(644)), HC + 0.3, 0.17, 0.75, c, lados=10, r2=0.21); K.cilindro(m(x), Y(m(644)), HC + 1.05, 0.07, 0.1, M['reboco0'], lados=8); K.cilindro(m(x), Y(m(644)), HC + 1.15, 0.1, 0.22, M['reboco0'], lados=10)
        for s in (-1, 1): K.tubo((m(x) + s * 0.2, Y(m(644)), HC + 1.0), (m(x) + s * 0.32, Y(m(652)), HC + 0.6), 0.045, c, 6)
    movel(966, 440, dx1, 600, 0.9, 'madeira'); [cx(968, 444 + k * 19, dx1 - 1, 458 + k * 19, HC + 0.9, HC + 1.05, 'branco', mats={'topo': rnd.choice(M['prod'])}) for k in range(8)]; planta(850, 640)
elif LOJA == 'mercadinho':
    casca((640, 700), False)
    movel(598, 428, 636, 608, 1.0, 'balcao', 'madeira'); movel(510, 575, 598, 608, 1.0, 'balcao', 'madeira'); computador(618, 470, -PI / 2, 1.0); cx(604, 520, 630, 544, HC + 1.0, HC + 1.12, 'aluminio'); produtos(604, 555, 630, 600, HC + 1.0, 0.14)
    prateleira(dx0, 392, dx0 + 26, 560); prateleira(560, dy0, 912, dy0 + 24); prateleira(702, 490, 898, 532, dupla=True); freezer(802, 622, 984, 650, 3)
    freezer(dx1 - 34, 462, dx1, 606, 3, 1.2); cadeira(556, 520, -PI / 2)
    par_y(925, dy0, 446, esp=10); par_x(441, 985, dx1, esp=10); ret(930, dy0, dx1, 440, HC + 0.014, 'ladrilho_f'); cofre(988, dy0 + 3, 1022, dy0 + 32, 0.7); caixotes(935, dy0, 978, dy0 + 20); folha(985, 441, PI / 2 + 0.5)
    ponta(P.engradados, 720, 630, 3); bloq(700, 615, 740, 645, 0.9)
elif LOJA == 'posto':
    ret(X0, Y0, X1, G, HC + 0.006, 'concreto'); e = 5
    par_x(Y0 + 4, X0, X1, esp=8); par_y(X0 + 4, Y0, Y1, esp=8); par_y(X1 - 4, Y0, 462, esp=8)
    ret(520, 320, 880, 460, HC + 0.012, 'ladrilho'); ret(520, 320, 592, 456, HC + 0.014, 'ladrilho_f'); par_y(597, 320, 458, [(398, 436)], esp=9); par_x(456, 520, 597, esp=8); par_x(456, 597, 877, [(745, 792)], True, esp=8); par_y(877, 320, 460, esp=8)
    prateleira(655, 361, 760, 379, 1.2, True); prateleira(655, 401, 760, 419, 1.2, True); freezer(606, 321, 786, 336, 6, 1.4); freezer(603, 345, 616, 392, 2, 1.4)
    movel(796, 346, 810, 423, 1.0, 'balcao', 'madeira'); movel(810, 346, 852, 356, 1.0, 'balcao', 'madeira'); computador(803, 388, -PI / 2, 1.0); prateleira(862, 345, 873, 420, 1.3); cadeira(832, 395, PI / 2)
    cofre(524, 322, 546, 344); caixotes(552, 321, 590, 333); mesa(524, 432, 552, 450)
    for x in (681, 854):
        movel(x - 17, 545, x + 17, 668, 0.18, 'concreto', 'meiofio')
        for y in (580, 633): [cx(x - 8, y - 13, x + 8, y + 13, HC, HC + 1.5, 'branco', mats={'topo': M[['vermelho', 'amarelo', 'lona_vd'][N]]}), cx(x - 6, y - 5, x + 6, y + 5, HC + 1.5, HC + 1.53, 'preto')]
        for y in (551, 662): K.cilindro(m(x), Y(m(y)), HC, 0.12, 0.8, M['amarelo'], lados=8)
        for s in (-1, 1): ret(x + s * 52 - 1.5, 540, x + s * 52 + 1.5, 672, HC + 0.012, 'faixa')
    for x in (602, 943):
        for y in (534, 684): cx(x - 5, y - 5, x + 5, y + 5, HC, HC + 1.6, 'branco'); bloq(x - 5, y - 5, x + 5, y + 5)
    for _ in range(16): S.mancha(K, M, m(rnd.uniform(560, 960)), Y(m(rnd.uniform(480, 740))), rnd.uniform(0.3, 1.0), rnd.uniform(0.2, 0.6), 'oleo', HC + 0.009, 12)
    cx(970, 690, 988, 726, HC, HC + 1.6, ['vermelho', 'amarelo', 'lona_vd'][N]); bloq(970, 690, 988, 726)
    for k in range(3): ponta(S.pneus, 972 - k * 17, 330, 3 + k)
    P.carro(K, M, m(722), Y(m(606)), PI / 2, M['carro'][N + 2], oz=HC)
elif LOJA == 'supermercado':
    casca((530, 602))
    ret(dx0, dy0, dx1, 290, HC + 0.014, 'ladrilho_f'); par_x(296, dx0, dx1, [(540, 602), (962, 1004)]); par_y(939, dy0, 296, esp=10)
    caixotes(dx0, dy0, 926, dy0 + 34); mesa(952, dy0 + 2, 992, dy0 + 28); cofre(1024, dy0 + 2, dx1 - 2, dy0 + 40); folha(962, 296, PI / 2); movel(1046, 262, dx1, 288, 1.3, 'madeira')
    freezer(dx0, 312, dx0 + 36, 700, 7, 1.4); prateleira(dx1 - 34, 330, dx1, 700, 1.4)
    for x in (606, 721, 834, 948): prateleira(x - 21, 382, x + 21, 598, 1.4, True); cx(x - 21, 374, x + 21, 382, HC, HC + 1.0, 'aco', mats={'topo': rnd.choice(M['prod'])}); cx(x - 21, 598, x + 21, 606, HC, HC + 1.0, 'aco', mats={'topo': rnd.choice(M['prod'])}); bloq(x - 21, 374, x + 21, 606)
    for x in (618, 745, 862):                                                                            # os três caixas: a esteira, o caixa, a cadeira
        movel(x, 660, x + 34, 734, 0.9, 'aco', 'branco'); cx(x + 5, 664, x + 24, 712, HC + 0.9, HC + 0.92, 'preto'); produtos(x + 7, 668, x + 22, 696, HC + 0.92, 0.2, (0.06, 0.18)); computador(x + 22, 722, -PI / 2, 0.9); cadeira(x + 74, 712, PI / 2)
    freezer(700, 306, 900, 332, 4)
elif LOJA == 'joalheria':
    casca((745, 797))
    ret(dx0, dy0, dx1, 384, HC + 0.014, 'ladrilho_f'); par_x(390, dx0, dx1, [(816, 866)]); par_y(766, dy0, 390, [(328, 374)], esp=9)
    cofre(dx0 + 3, dy0 + 2, dx0 + 38, dy0 + 40); mesa(dx0 + 6, 354, dx0 + 60, 380); mesa(796, dy0 + 2, 850, dy0 + 26); movel(dx1 - 14, 300, dx1, 372, 1.3, 'madeira'); folha(816, 390, PI / 2); cadeira(822, dy0 + 40, PI)
    movel(dx0, 447, 822, 471, 1.0, 'e_movel'); cx(dx0 + 4, 455, 716, 468, HC + 1.0, HC + 1.02, 'e_fundo'); [K.cilindro(m(670 + k * 9), Y(m(461.5)), HC + 1.02, 0.06, 0.04, M['joia'], lados=8) for k in range(5)]; computador(730, 458, PI, 1.0); movel(dx0, 398, 790, 408, 1.4, 'e_movel'); [cx(dx0 + 4 + k * 16, 400, dx0 + 14 + k * 16, 406, HC + 1.4, HC + 1.44, 'joia' if k % 2 else 'e_fundo') for k in range(7)]
    def joias(x0, y0, x1, y1):
        """a vitrine: a caixa de madeira, o veludo e as peças"""
        movel(x0, y0, x1, y1, 0.95, 'e_movel'); cx(x0 + 3, y0 + 3, x1 - 3, y1 - 3, HC + 0.95, HC + 0.97, 'e_fundo'); deitado = x1 - x0 > y1 - y0; n = int(max(x1 - x0, y1 - y0) / 13)
        for i in range(n):
            for j in range(2):
                a, b = (x0 + 8 + i * 13, y0 + 7 + j * 10) if deitado else (x0 + 8 + j * 11, y0 + 8 + i * 13); cx(a - 3.4, b - 3.4, a + 3.4, b + 3.4, HC + 0.97, HC + 1.0, 'e_peca'); K.cilindro(m(a), Y(m(b)), HC + 1.0, 0.055, 0.04, M[rnd.choice(['joia', 'joia', 'aluminio'])], lados=8)
    joias(700, 500, 729, 627); joias(812, 500, 841, 627); joias(674, 652, 737, 674); joias(806, 652, 868, 674)
    for x in (dx0, dx1 - 8): movel(x, 500, x + 8, 627, 1.4, 'e_movel', ['joia', 'aluminio', 'joia'][N])
    if N == 0:                                                         # a passadeira vermelha, com a barra dourada
        ret(750, 478, 792, 668, HC + 0.013, 'joia'); ret(753, 481, 789, 665, HC + 0.015, 'e_tapete'); planta(860, 484)
    elif N == 1:                                                       # o tapete redondo e o vidro do balcão
        for r, mat in ((0.68, 'aluminio'), (0.62, 'e_tapete'), (0.34, 'branco'), (0.28, 'e_tapete')): K.cilindro(m(770), Y(m(565)), HC + 0.012 + (0.68 - r) * 0.02, r, 0.004, M[mat], lados=28)
        for x in (668, 866): K.cilindro(m(x), Y(m(486)), HC, 0.16, 0.9, M['branco'], lados=14); K.cilindro(m(x), Y(m(486)), HC + 0.9, 0.1, 0.05, M['joia'], lados=10)
    else:                                                              # o capacho verde, a grade no balcão e a balança do "compro ouro"
        ret(748, 634, 794, 668, HC + 0.015, 'e_tapete'); [cx(dx0 + 6 + k * 12, 468, dx0 + 8 + k * 12, 471, HC + 1.0, HC + 1.5, 'ferro') for k in range(13)]; cx(dx0, 468, 822, 471, HC + 1.46, HC + 1.5, 'ferro')
        cx(772, 452, 792, 466, HC + 1.0, HC + 1.08, 'aluminio'); K.cilindro(m(782), Y(m(459)), HC + 1.08, 0.13, 0.03, M['joia'], lados=12); planta(860, 484); planta(672, 486)
else:
    casca((715, 790))
    ret(dx0, dy0, dx1, 480, HC + 0.014, 'ladrilho_f'); par_x(425, dx0, dx1, [(706, 744), (760, 796), (884, 928)], esp=10); par_y(751, dy0, 430, esp=10); par_y(803, dy0, 430, esp=10)
    movel(dx0, 318, dx0 + 20, 392, 1.4, 'madeira'); mesa(622, 354, 696, 388); cadeira(660, 338, PI); cadeira(645, 404); cadeira(676, 404); planta(735, 318); folha(706, 425, PI / 2)
    cofre(820, 320, 876, 394, 1.5); movel(930, dy0, dx1, dy0 + 24, 1.2, 'aco'); [cx(934 + k * 9, dy0 + 3, 941 + k * 9, dy0 + 20, HC + 1.2, HC + 1.24, 'joia') for k in range(3)]; folha(884, 425, PI / 2 + 0.6, 1.2, 'aco'); movel(762, dy0, 794, dy0 + 14, 1.4, 'aco')
    par_x(483, dx0, 917, esp=10); par_y(912, 483, 553, [(490, 530)], esp=10); movel(dx0, 538, 907, 552, 1.05, 'e_movel', ['granito', 'branco', 'e_movel'][N])
    for x in (610, 688, 766, 843): computador(x, 540, PI, 1.05); cadeira(x, 512, PI); cx(x + 38, 526, x + 41, 556, HC, HC + 1.5, 'vitrine')
    cx(dx0, 550, 907, 553, HC + 1.05, HC + 1.5, 'vitrine')
    for y in (593, 637, 681): movel(dx0, y, dx0 + 23, y + 31, 1.45, 'e_fundo', ['branco', 'preto', 'e_fundo'][N]); cx(dx0 + 12, y + 6, dx0 + 20, y + 25, HC + 1.45, HC + 1.47, ['preto', 'vitrine', 'branco'][N])
    for i, x in enumerate((672, 717, 762, 806)):
        K.cilindro(m(x), Y(m(607)), HC, 0.16, 0.04, M['ferro'], lados=10); K.cilindro(m(x), Y(m(607)), HC, 0.035, 0.95, M['aluminio'], lados=6)
        if i: K.tubo((m(x - 45), Y(m(607)), HC + 0.9), (m(x), Y(m(607)), HC + 0.9), 0.02, M['e_tapete'], 5)
    def longarina(x, y, n, rumo):
        for k in range(n): Q = Quadro(K, m(x), Y(m(y)), rumo, HC).sub(k * 0.52, 0); Q.caixa(0.24, 0, 0.4, 0.46, 0.42, 0.07, M['e_fundo']); Q.caixa(0.24, -0.2, 0.45, 0.46, 0.06, 0.4, M['e_fundo'])
    for x0, y0, x1, y1 in ((843, 656, 934, 680), (843, 712, 934, 728), (948, 593, dx1, 686)): bloq(x0, y0, x1, y1, 0.8)
    if N == 0:                                                         # as cadeiras em fila, o tapete azul e as colunas de mármore
        longarina(845, 668, 5, 0.0); longarina(845, 720, 5, 0.0); longarina(958, 686, 5, PI / 2); planta(585, 575); planta(955, 712)
        ret(716, 622, 789, 722, HC + 0.013, 'joia'); ret(719, 625, 786, 722, HC + 0.015, 'e_tapete')
    elif N == 1:                                                       # os sofás brancos de encosto laranja, a mesa de vidro e a faixa no piso
        def sofa(x0, y0, x1, y1, enc, n):
            cx(x0, y0, x1, y1, HC, HC + 0.42, 'branco'); e = 5; q = {'n': (x0, y0, x1, y0 + e), 's': (x0, y1 - e, x1, y1), 'l': (x1 - e, y0, x1, y1)}[enc]; cx(*q, HC, HC + 0.8, 'e_fundo')
            for i in range(1, n):
                if enc == 'l': y = y0 + (y1 - y0) * i / n; cx(x0, y - 0.6, x1 - e, y + 0.6, HC + 0.42, HC + 0.43, 'ferro')
                else: x = x0 + (x1 - x0) * i / n; cx(x - 0.6, y0, x + 0.6, y1, HC + 0.42, HC + 0.43, 'ferro')
        sofa(845, 657, 933, 679, 'n', 3); sofa(845, 712, 933, 728, 's', 3); sofa(949, 594, dx1 - 1, 685, 'l', 3)
        for x in (870, 908): K.cilindro(m(x), Y(m(695)), HC + 0.013, 0.28, 0.006, M['e_tapete'], lados=20)
        ret(dx0, 566, 907, 572, HC + 0.013, 'e_tapete'); ret(749, 572, 755, 728, HC + 0.013, 'e_tapete'); planta(585, 578, 0.36); planta(955, 712, 0.36)
    else:                                                              # os bancos compridos de madeira, a divisória e o cartaz no chão da fila
        for y0, y1 in ((657, 679), (712, 728)):
            for i in range(3): h = (y1 - y0) / 3; cx(845, y0 + i * h + 1, 933, y0 + (i + 1) * h - 1, HC + 0.4, HC + 0.46, 'e_movel')
            [cx(x, y0, x + 3, y1, HC, HC + 0.4, 'ferro') for x in (852, 887, 922)]
        for i in range(3): w = (dx1 - 950) / 3; cx(949 + i * w + 1, 594, 949 + (i + 1) * w - 1, 685, HC + 0.4, HC + 0.46, 'e_movel')
        for x in (672, 717, 762, 806): ret(x - 14, 578, x + 14, 584, HC + 0.013, 'e_tapete')
        ret(716, 690, 789, 722, HC + 0.013, 'e_tapete'); [K.cilindro(m(x), Y(m(y)), HC, 0.2, 0.35, M['tijolo'], lados=10) for x, y in ((585, 577), (955, 712))]; planta(585, 577, 0.24); planta(955, 712, 0.24)

# ---------------------------------------------------------------------
ob = K.terminar('assalto_' + LOJA); anda, alt, pis = B.grades(K)
nome = 'assalto-%s_%s' % (LOJA, VAR)
with open(os.path.join(SAIDA, nome + '.json'), 'w') as f:
    json.dump(dict(id='assalto-%s-%s' % (LOJA, VAR), base='assalto-' + LOJA, so_foto=True, nome=LOJA + ' ' + VAR.upper(), largura=B.W_PX, altura=B.H_PX, celula=B.CEL, mascara=B.mascara_txt(anda)), f, ensure_ascii=False)
print('TRIANGULOS', sum(len(p.vertices) - 2 for p in ob.data.polygons))
if '--sem-foto' not in sys.argv: B.foto_de_cima(os.path.join(SAIDA, nome + '.png'), amostras=int(os.environ.get('AMOSTRAS', '16')), exposicao=-0.95)
print('PRONTO', LOJA, VAR)

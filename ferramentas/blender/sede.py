"""
A SEDE DA TORCIDA (o Blender, 23/12/2026)

    node ferramentas/blender/sedes_do_mapa.js SAIDA/sedes.json
    SEDES=SAIDA/sedes.json blender -b --factory-startup --python ferramentas/blender/sede.py -- 3 SAIDA/

O dono: "Pegue os modelos das sedes que existem no jogo que tinha o mapa 3d". O
prédio, as salas, as portas, os móveis e os armários SÃO os da sede3d.js, no
tamanho que o mapa dá pra cada nível (12,9 m de frente no 1 até 30,6 m no 5);
nada foi redesenhado. O que muda é o acabamento: as texturas de foto no lugar da
folha antiga, a parede com o desenho da camisa, o piso do pátio na cor da
torcida e os panos (panos.py) onde o modelo tinha a faixa, a bandeira, a camisa,
o escudo e o letreiro.

O pátio, o bar e a rua são da briga; as salas de porta com nome ficam fechadas.
O telhado e o andar de cima do nível 5 somem com o líder por perto. O nível 6
usa o prédio do 5 (decisão antiga do dono).
"""
import sys, os, math, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import base as B
import pecas as P
import panos as PN
import interior
from pecas import Quadro
from quarteirao import Bairro

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['3', '.']
VAR, SAIDA = args[0], args[1]; NIVEL = int(VAR)
os.makedirs(SAIDA, exist_ok=True)
MAPA = json.load(open(os.environ.get('SEDES', os.path.join(SAIDA, 'sedes.json'))))
S = MAPA['n'][VAR]; U = 1.75 / 34
SEM = {1: 71, 2: 82, 3: 93, 4: 104, 5: 115}[NIVEL]
TIPOS = {1: {'terrea': 0.36, 'grade': 0.2, 'muro': 0.24, 'tijolo': 0.2}, 2: {'terrea': 0.34, 'grade': 0.24, 'sobrado': 0.2, 'tijolo': 0.12, 'muro': 0.1},
         3: {'terrea': 0.24, 'grade': 0.2, 'sobrado': 0.32, 'comercio': 0.24}, 4: {'comercio': 0.32, 'sobrado': 0.34, 'terrea': 0.2, 'grade': 0.14}, 5: {'comercio': 0.42, 'sobrado': 0.36, 'terrea': 0.22}}[NIVEL]
rnd = random.Random(SEM); random.seed(SEM); np = B.np

B.limpar()
T = B.gerar_texturas(SEM)
# as peças da folha de textura do mapa: as que se repetem viram textura; as que são figura (a geladeira, a janela) vão juntas numa folha só
def folha(nome):
    im = bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'cenario3d', 'img', 'texturas', 'modelos', nome))
    w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)
FOLHAS = {'atlas': folha('casas.jpg'), 'atlasG': folha('grades.png')}
def recorte(at, k, tw, th):
    u0, v0, u1, v1 = MAPA[at][k][:4]; a = FOLHAS[at]; h, w = a.shape[:2]
    y = np.clip(((v0 + (np.arange(th) + 0.5) / th * (v1 - v0)) * h).astype(int), 0, h - 1); x = np.clip(((u0 + (np.arange(tw) + 0.5) / tw * (u1 - u0)) * w).astype(int), 0, w - 1)
    return a[y][:, x]
REPETE = {'bloco': (0.92, 0.9, 0.86), 'piso_bar': (1, 1, 1), 'laje': (1, 1, 1)}
for k in REPETE: T['sede_' + k] = B._img('sede_' + k, recorte('atlas', k, 256, 256)[::-1, :, :3].copy())
FIGURA = ['jan_alu4', 'jan_grade', 'caixa', 'basc', 'armario', 'prateleira', 'vitro_alto', 'ar_lado', 'cobogo', 'faixa_cerveja', 'ar', 'veneziana_ar', 'rede', 'varal']
pk = np.zeros((512, 512, 4), np.float32)
for i, k in enumerate(FIGURA): r, c = divmod(i, 4); pk[r * 128:r * 128 + 128, c * 128:c * 128 + 128] = recorte('atlasG' if k in ('rede', 'varal') else 'atlas', k, 128, 128)
T['sede_fig'] = B._img('sede_fig', pk[::-1, :, :3].copy(), pk[::-1, :, 3].copy())
# as cores lisas da mobília: uma paleta só (cada cor um quadradinho da folha)
CORES = {}
MAT = B.Materiais(T)
M = P.materiais_padrao(MAT); interior.materiais(MAT, T, M)
M['torcida3'] = MAT('torcida3', 'reboco', (0.30, 0.28, 0.26), 3.0)
for k, c in REPETE.items(): M['sede_' + k] = MAT('sede_' + k, 'sede_' + k, c); MAT.uv[M['sede_' + k]] = tuple(MAPA['atlas'][k][4:6])
M['sede_fig'] = MAT('sede_fig', 'sede_fig', (1, 1, 1), rug=0.7, alfa=True)
K = B.Construtor(MAT)
Y = lambda yb: -yb
W, H, F, HC = B.W, B.H, 45.0, 0.15
NY, EX, SY = (8.0, 15.0), (89.0, 97.0), (56.0, 65.0)
PAR = [(p['x0'] * U, p['y0'] * U, p['x1'] * U, p['y1'] * U) for p in S['r']['planta2d'] if p['tipo'] == 'parede']
MOV = [(p['x0'] * U, p['y0'] * U, p['x1'] * U, p['y1'] * U) for p in S['r']['planta2d'] if p['tipo'] == 'movel']
LF, ZF = max(p[2] for p in PAR), max(p[3] for p in PAR)      # a frente e o fundo do prédio
X0 = round(57.0 - LF / 2, 1); X1, Y1 = X0 + LF, SY[0] - 3.6; Y0 = Y1 - ZF
BC = (X0 - 3.2, X0)
I = interior.Interior(K, MAT, M, HC, 0.2, 3.6); ret, cx, bloq, subir, teto = I.ret, I.cx, I.bloq, I.subir, I.teto
Z = HC + 0.09
pb = lambda x, y, z: (X0 + x, Y(Y0 + z), HC + y)              # do modelo (x, altura, fundo→rua) pro Blender

# ---------------------------------------------------------------------
# o chão e o bairro em volta (a mesma quadra da subsede)
# ---------------------------------------------------------------------
ret(-F, W + F, -F, H + F, 0.0, M['asfalto'])
nomes = ['MERCADINHO', 'SALÃO', 'AÇAÍ', 'DEPÓSITO', 'PADARIA', 'BORRACHARIA', 'BAZAR', 'IGREJA', 'FARMÁCIA', 'LANCHONETE', 'OFICINA', 'GÁS', 'RAÇÕES', 'XEROX']
BA = Bairro(K, M, rnd, TIPOS, favela=NIVEL == 1, HC=HC, nomes=nomes, branco=0.25)
BA.quadra(-F, EX[0], -F, NY[0], 's'); BA.quadra(EX[1], W + F, -F, NY[0], 'sw')
BA.quadra(EX[1], W + F, NY[1], SY[0], 'nws'); BA.quadra(EX[1], W + F, SY[1], H + F, 'nw'); BA.quadra(-F, EX[0], SY[1], H + F, 'ne')
QX, NC = EX[0] - 2.5, NY[1] + 2.5
cx(-F, EX[0], NY[1], SY[0], 0, HC, M['meiofio'], mats={'topo': M['calcada']}); K.piso([(-F, Y(NY[1])), (EX[0], Y(NY[1])), (EX[0], Y(SY[0])), (-F, Y(SY[0]))], HC)
ret(BC[0], BC[1], NC, Y1, HC + 0.004, M['concreto'])
bloq(-F, BC[0], NC, Y1, 3.0); bloq(X0, QX, NC, Y0, 3.0); bloq(X1, QX, Y0 - 1, Y1, 3.0)
BA.fileira((-F, Y(Y1)), (BC[0], Y(Y1)), (0, -1), 9.0, 11.0); BA.fileira((X1 + 0.1, Y(Y1)), (QX, Y(Y1)), (0, -1), 9.0, 11.0)
BA.fileira((-F, Y(NC)), (BC[0], Y(NC)), (0, 1), 9.0, 10.0); BA.fileira((X0, Y(NC)), (QX, Y(NC)), (0, 1), 9.0, 10.0)
BA.fileira((QX, Y(NC + 10.2)), (QX, Y(Y1 - 11.2)), (1, 0), 8.0, 9.0)
BA.miolo(-F, BC[0], NC + 10.2, Y1 - 11.2); BA.miolo(X0, X1, NC + 10.2, Y0 - 0.1); BA.miolo(X1 + 0.1, QX - 9.2, NC + 10.2, Y1 - 11.2)
for y in (SY, NY):
    m = (y[0] + y[1]) / 2
    for x in range(-40, 160, 5):
        if not (EX[0] - 6 < x < EX[1] + 5): ret(x, x + 2.4, m - 0.06, m + 0.06, 0.012, M['faixa_am'])
for k in range(8): ret(EX[0] - 4.0, EX[0] - 1.2, SY[0] + 0.7 + k * 1.05, SY[0] + 1.2 + k * 1.05, 0.012, M['faixa'])

# ---------------------------------------------------------------------
# O PRÉDIO DO MAPA 3D
# ---------------------------------------------------------------------
ANDAR = S['r']['andar']['h1'] * U if S['r'].get('andar') else None
ALTO = ANDAR - 0.35 if ANDAR else 99.0                        # dali pra cima, no nível 5, some com o telhado
cels = {at: (list(MAPA[at]), np.array([c[:4] for c in MAPA[at].values()])) for at in ('atlas', 'atlasG')}
naParede = lambda x, z: any(a - 0.05 < x < c + 0.05 and b - 0.05 < z < d + 0.05 for a, b, c, d in PAR)
srgb = lambda c: 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
cores = {}
def swatch(c):
    """a cor lisa: um material por cor arredondada (24 bastam pra mobília), reaproveitando os que já existem"""
    k = min(cores, key=lambda q: sum((srgb(a) - srgb(b)) ** 2 for a, b in zip(q, c)), default=None)
    if k is None or (sum((srgb(a) - srgb(b)) ** 2 for a, b in zip(k, c)) > 0.012 and len(cores) < 24): k = tuple(c); cores[k] = MAT('sede_cor%d' % len(cores), None, k, rug=0.75)
    return cores[k]
PT0 = next(c for c in S['r']['comodos'] if c['tipo'] == 'patio')
patio = lambda m: PT0['x0'] * U - 0.1 < m[0] < PT0['x1'] * U + 0.1 and PT0['z0'] * U - 0.1 < m[2] < PT0['z1'] * U + 0.1
def triangulos(bl, at, giro=None):
    """[(pontos, material, uv ou None)] de uma malha do mapa"""
    pos = np.array(bl['pos'], np.float64).reshape(-1, 3, 3); uv = np.array(bl['uv']).reshape(-1, 3, 2); cor = np.array(bl['cor']).reshape(-1, 3, 3)
    nomes, C = cels[at]; lo, hi = np.minimum(C[:, :2], C[:, 2:]), np.maximum(C[:, :2], C[:, 2:]); mu = uv.mean(1)
    qual = ((mu[:, None] >= lo - 1e-5) & (mu[:, None] <= hi + 1e-5)).all(2).argmax(1)
    chao = np.where(pos[:, :, 1].min(1) >= ALTO, ANDAR or 0, 0)
    tom = 0.8 + 0.2 * np.clip((pos[:, :, 1] - chao[:, None]) / 1.3, 0, 1); tinta = (cor / tom[..., None]).mean(1)
    nor = np.cross(pos[:, 1] - pos[:, 0], pos[:, 2] - pos[:, 0]); area = np.linalg.norm(nor, axis=1)
    for t in range(len(pos)):
        if area[t] < 1e-7: continue
        k, c = nomes[qual[t]], tinta[t]; p = pos[t]; m = p.mean(0); o = np.sort(c); u = None
        vertical = abs(nor[t][1]) < 0.3 * area[t]
        if o[2] > 0.5 and o[1] < 0.03:                        # as cores de marca: a da torcida
            q = int(c.argmax())
            if q == 0 and vertical and area[t] > 0.05 and naParede(m[0], m[2]): mat = 'parede_fora' if m[2] > ZF - 0.1 or m[0] < 0.05 or m[0] > LF - 0.05 or m[2] < 0.05 else 'parede_dentro'
            else: mat = 'torcida%d' % (q + 1)
            mat = M[mat]
        elif k == 'bloco' and vertical and patio(m) and naParede(m[0], m[2]): mat = M['parede_dentro']     # (o muro do pátio era de bloco: o dono quer a parede na cor)
        elif k in REPETE: mat = M['sede_' + k] if k != 'laje' or o[2] > 0.7 else M['concreto']
        elif k in FIGURA:
            i = FIGURA.index(k); r, cc = divmod(i, 4); a = C[qual[t]]; mat = M['sede_fig']
            u = [((cc + 0.02 + 0.96 * (w[0] - a[0]) / (a[2] - a[0])) / 4, (3 - r + 0.02 + 0.96 * (w[1] - a[1]) / (a[3] - a[1])) / 4) for w in uv[t]]
        elif k in ('fibro', 'tijolo'): mat = M[k]
        elif k in ('crua', 'laje_borda'): mat = M['cru' if k == 'crua' else 'laje']
        elif k == 'calha': mat = M['aluminio']
        elif k == 'preta': mat = M['ferro']
        else: mat = swatch(c)
        yield (giro(p) if giro else p), mat, u
def por(lista, at, giro=None, so=None):
    for bl in lista:
        for p, mat, u in triangulos(bl, at, giro):
            if so is None or so(p): K.face([pb(*q) for q in p], mat, u)
Ml = S['malha']; baixo = lambda p: p[:, 1].max() < ALTO; cima = lambda p: not baixo(p)
for l, at in (('casas', 'atlas'), ('guardados', 'atlas'), ('pagode', 'atlas'), ('grades', 'atlasG')): por(Ml.get(l, []), at, so=baixo)
def alto():
    por(Ml.get('telhado', []), 'atlas')
    for l, at in (('casas', 'atlas'), ('guardados', 'atlas'), ('pagode', 'atlas'), ('grades', 'atlasG')): por(Ml.get(l, []), at, so=cima)
teto(alto)
for f in Ml['portas']:
    # a folha da sala fica fechada; o portão da rua e o do bar, abertos
    hx, hz, an = f['hx'] * U, f['hz'] * U, 0.0 if f['grupo'].startswith('porta:') else f['ang']; c, s = math.cos(an), math.sin(an)
    def giro(p, hx=hx, hz=hz, c=c, s=s): q = p.copy(); dx, dz = p[:, 0] - hx, p[:, 2] - hz; q[:, 0] = hx + dx * c + dz * s; q[:, 2] = hz - dx * s + dz * c; return q
    if f['y0'] * U > 2: teto(lambda: por([f['bloco']], 'atlas', giro))
    else: por([f['bloco']], 'atlas', giro)

# o que bloqueia: as paredes e os móveis da planta, e as salas de porta com nome (fechadas)
C1 = [{k: (v * U if k in ('x0', 'x1', 'z0', 'z1') else v) for k, v in c.items()} for c in S['r']['comodos'] if not c.get('andar')]
PT = next(c for c in C1 if c['tipo'] == 'patio'); BR = next((c for c in C1 if c['tipo'] == 'bar'), None)
for a, b, c, d in PAR:
    ex, ez = max(0, 0.35 - (c - a) / 2), max(0, 0.35 - (d - b) / 2); bloq(X0 + a - ex, X0 + c + ex, Y0 + b - ez, Y0 + d + ez, 3.0)
for c in C1:
    if c['tipo'] not in ('patio', 'bar'): bloq(X0 + c['x0'] - 0.1, X0 + c['x1'] + 0.1, Y0 + c['z0'] - 0.1, Y0 + c['z1'] + 0.1, 3.0)
for a, b, c, d in MOV: bloq(X0 + a, X0 + c, Y0 + b, Y0 + d, 1.0)
K.piso([(X0, Y(Y0)), (X1, Y(Y0)), (X1, Y(Y1)), (X0, Y(Y1))], Z)

# ---------------------------------------------------------------------
# o acabamento: o piso do pátio na cor da torcida e os panos
# ---------------------------------------------------------------------
px0, px1, pz0, pz1 = X0 + PT['x0'], X0 + PT['x1'], Y0 + PT['z0'], Y0 + PT['z1']; MX, MY = (px0 + px1) / 2, (pz0 + pz1) / 2
ret(px0, px1, pz0, pz1, Z + 0.004, M['xadrez_cl'])
for a, b, c, d in ((px0, px1, pz0, pz0 + 0.7), (px0, px1, pz1 - 0.7, pz1), (px0, px0 + 0.7, pz0, pz1), (px1 - 0.7, px1, pz0, pz1)): ret(a, b, c, d, Z + 0.01, M['xadrez_es'])
PN.pintura_no_chao(K, M, MX, Y(MY + 0.6), Z + 0.016, min(px1 - px0, pz1 - pz0) * 0.42)
def placa(p):
    x, y, z = p['x'] * U, p['y'] * U, p['z'] * U; la, al = p['larg'] * U, p['alt'] * U; n = (p['ox'], -p['oz']); fora = z > ZF - 0.05 or x < 0.02 or x > LF - 0.02
    Q = Quadro(K, X0 + x, Y(Y0 + z), math.atan2(n[0], -n[1]), HC); t = p['tipo']
    if p.get('deitada'): return
    if t == 'faixa': PN.faixa(Q, M, 0, y + la / 16 + 0.1, la, 0 if y < 1.7 else 1, corda=0.12)
    elif t == 'bandeira': PN.pano(Q, M, 0, y + al / 2, la, al, 'bandeira', prega=0.03, pregas=3)
    elif t == 'camisa': PN.camisa(Q, M, 0, y + 0.24, 'listrada' if round(x * 2) % 2 else 'bandeira', 0.42)
    elif t == 'escudo': PN.pintura(Q, M, 0, y - la * 0.65, la * 1.3, la * 1.3, 'mural', y=-0.01)
    elif p['texto'] == 'NOME': w = min(max(la, al * 8), LF - 1.0); PN.pintura(Q, M, 0, y - w / 16, w, w / 8, 'nome', y=-0.015)
    elif la < 1.3 or al < 0.2 and not fora: pass
    else:
        txt = 'BAR' if p['texto'].startswith('BAR') else p['texto']
        Q.caixa(0, -0.03, y - al / 2, la, 0.05, al, M['torcida2']); Q.texto(txt, 0, -0.065, y, min(al * 0.62, la / (0.72 * len(txt))), M['preto'], 0.01)
for p in S['r']['placas']:
    if p['y'] * U > ALTO: teto(lambda: placa(p))
    else: placa(p)
QE = Quadro(K, px0, Y(pz1), math.pi / 2, HC); QD = Quadro(K, px1, Y(pz0), -math.pi / 2, HC); QF = Quadro(K, px0, Y(pz0), 0.0, HC)
QR = Quadro(K, X0, Y(Y1), 0.0, HC)
porta = sorted((f['hx'] * U for f in Ml['portas'] if f['grupo'] == 'portao')); GX = X0 + sum(porta) / 2
for x in (porta[0] - 0.45, porta[-1] + 0.45): PN.mastro(QR, M, x, 2.75, comp=2.2, lado=1.25, cel='listrada' if x < porta[0] else 'bandeira')
if NIVEL > 1: PN.mastro(QR, M, LF - 0.7, 2.75, comp=2.2, lado=1.25)
for k in range(2 + (NIVEL > 2)):
    y = pz0 + 1.6 + (pz1 - pz0 - 2.4) * k / (1 + (NIVEL > 2)); PN.bandeirinhas(K, M, (px0, Y(y), HC + 2.7), (px1, Y(y + 0.8), HC + 2.7))
for x in (X0 + 0.2, (X0 + X1) / 2, X1 - 0.2):
    for k in (-1, 1): PN.bandeirinhas(K, M, (x, Y(Y1), 3.3), (x + 5.5 * k, Y(65.6), 6.2))
QB = Quadro(K, X0, Y(Y0), -math.pi / 2, HC); P.pichar(QB, M, 3.0, 0.6, 3.0, 0.7, 1); P.pichar(QB, M, ZF - 2.0, 0.6, 2.0, 0.5, 3)

# ---------------------------------------------------------------------
# a calçada e a rua
# ---------------------------------------------------------------------
subir(HC, P.mesa_de_bar, K, M, X1 + 1.6, Y(Y1 + 1.5), rnd, 3)
subir(HC, P.sacos_de_lixo, K, M, BC[0] + 0.7, Y(NC + 6.0), 4); subir(HC, P.lixeira, K, M, X1 + 6.0, Y(SY[0] - 0.7))
P.varal(Quadro(K, BC[0], Y(NC + 9.0), 0.0, HC), M, 0.1, BC[1] - BC[0] - 0.1, 0.0, 4.6)
carro = lambda x, y, r, k: P.carro(K, M, x, Y(y), r, M['carro'][k])
carro(24.0, SY[0] + 1.2, 0.0, 2); carro(31.5, SY[1] - 1.2, 0.0, 0); carro(79.0, SY[1] - 1.2, 0.0, 4); carro(EX[1] - 1.2, 30.0, math.pi / 2, 5); carro(20.0, NY[0] + 1.2, 0.0, 1)
for k in range(3 + NIVEL): P.moto(K, M, X1 + 1.2 + k * 1.2, Y(SY[0] + 0.9), math.pi / 2 + 0.2, M['carro'][k % 5 + 1])
ps = [(x, y, math.pi / 2 if y > 60 else -math.pi / 2) for x, y in ((12.0, SY[1] + 0.6), (38.0, SY[1] + 0.6), (70.0, SY[1] + 0.6), (22.0, SY[0] - 0.6), (82.0, SY[0] - 0.6))] + [(EX[0] - 0.6, 44.0, math.pi), (EX[0] - 0.6, 22.0, math.pi)]
for i, (x, y, r) in enumerate(ps): subir(0, P.poste, K, M, x, Y(y), r, i == 1)
def arame(a, b):
    for dz in (0.0, 0.25, 0.5): P.fio(K, M, (a[0], Y(a[1]), 7.6 + dz), (b[0], Y(b[1]), 7.6 + dz), 0.7)
arame(ps[0], ps[1]); arame(ps[1], ps[2]); arame(ps[3], ps[4]); arame(ps[6], ps[5])
for x, y in ((6.0, SY[0] - 0.9), (88.0, SY[1] + 0.9), (EX[1] + 0.9, 40.0), (20.0, NY[1] + 0.9)): subir(HC, P.arvore, K, M, x, Y(y))

# ---------------------------------------------------------------------
# o que o jogo precisa
# ---------------------------------------------------------------------
ob, px, pt = I.terminar('sede_' + VAR); RM = (SY[0] + SY[1]) / 2
spawns = [pt(92.0, RM, id='mandante1', rot='1º ESCALÃO', lado='mandante', jogador=True, entrada='balcao'), pt(100.0, RM, id='mandante2', rot='2º ESCALÃO', lado='mandante', entrada='balcao'),
          pt(MX, MY + 1.0, id='visitante1', rot='NO PÁTIO', lado='visitante', guarda=True, entrada='fim_rua'), pt(GX, Y1 - 1.6, id='visitante2', rot='NO PORTÃO', lado='visitante', guarda=True, entrada='fim_rua')]
entradas = [pt(MX, pz0 + 2.0, id='balcao', rot='FUNDO DO PÁTIO', lado='mandante', raio=36, dir=[0, -1]), pt(3.0, RM, id='fim_rua', rot='FIM DA RUA', lado='visitante', raio=48, dir=[-1, 0])]
fugas = [pt(x, y, raio=34) for x, y in ((1.6, RM), (116.6, RM), (93.0, 1.5), (93.0, 77.2), (1.6, 11.5), (116.6, 11.5))]
I.salvar(SAIDA, 'sede3d', VAR, 'Sede nível ' + VAR, NIVEL, (X0, Y0, X1, Y1), spawns, entradas, fugas, [pt(12.0, RM), pt(93.0, 70.0), pt(108.0, RM)],
         dict(nome='Sede', local='Na sede', faixaAbrigo=None, espalharBonde=None,
              saida=dict(perto='Tomar a sede', longe='Fundo do pátio (leve o líder)', feito='sua torcida tomou a sede', dica='Leve o líder até o fundo do pátio.'),
              gatilho=dict(x=px(GX), y=px(Y1 + 1.5), raio=px(11.0), lado='mandante', soZona=True, rot='PORTÃO DA SEDE', espera='a sede ainda não te viu', aviso='gritaram no portão — a sede inteira veio pra cima'),
              faixas=dict(visitante=dict(x=px(MX), y=px(pz0 + 0.7), len=110, dir=[0, -1]))),
         fora=[(GX - 5, Y(Y1 + 12.4), 5.5, (X0 + X1) / 2, Y(Y1), 2.6)],
         dentro=[(MX + 0.6, Y(Y1 + 9.0), 19.0, MX + 0.6, Y(MY), 0.5), (px1 - 0.8, Y(pz1 - 0.8), 2.5, px0 + 1.5, Y(pz0), 1.2)])
arq = os.path.join(SAIDA, 'sede3d_%s.json' % VAR); d = json.load(open(arq)); d.update(base='bar', familia='sede'); json.dump(d, open(arq, 'w'), ensure_ascii=False)

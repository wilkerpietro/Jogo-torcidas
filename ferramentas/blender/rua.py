"""
A RUA, EM TRÊS VARIAÇÕES (o Blender, 21/12/2026)

    blender -b --factory-startup --python ferramentas/blender/rua.py -- a SAIDA/

O traçado é o da cena "Rua" do jogo (a foto era só referência): a rua no
meio do tabuleiro, de ponta a ponta, as duas transversais nas pontas, e as
entradas, as fugas e os lugares de partida nos mesmos pontos — o combate da
rua continua valendo. O que muda em cada uma:

  A — RUA DE BAIRRO POPULAR: térrea de telhado de barro, sobrado de laje,
      casa atrás do muro pichado, tijolo aqui e ali; árvore na calçada, o
      lombadão de paralelepípedo no meio, carro parado, orelhão.
  B — RUA DE COMÉRCIO DE BAIRRO: o ponto comercial embaixo e a casa em cima
      (o bar, a adega, o mercadinho, o salão, a oficina…), as mesas de
      plástico do bar na calçada, os engradados, o toldo, os carros e as
      motos encostados no meio-fio.
  C — FAVELA: a rua estreita de concreto e asfalto remendado, a calçada que
      quase não existe, as casas de tijolo de dois e três andares com
      puxadinho, escada de fora, caixa d'água e varal na laje, o emaranhado
      de fio (o gato), o entulho, o lixo, e duas VIELAS saindo da rua.

Sai em SAIDA/: rua_X.glb (o modelo), rua_X.png (a foto de cima, pra cena
2D) e rua_X.json (a máscara, as alturas, o piso, os postes e os pontos do
combate, em px do tabuleiro).
"""
import sys, os, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import base as B
import pecas as P
from pecas import Quadro

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['a', '.']
VAR, SAIDA = args[0], args[1]
os.makedirs(SAIDA, exist_ok=True)

YC = 512 / B.PX                    # a linha do meio da rua (m, do alto do tabuleiro)
CFG = {
    'a': dict(nome='Rua do bairro', rw=4.5, sn=2.6, ss=2.6, oeste=(3.0, 10.0), leste=(108.2, 115.2), vielas=[], semente=11,
              tipos={'terrea': 0.34, 'sobrado': 0.30, 'muro': 0.2, 'tijolo': 0.16}, lombada=True, linha=True),
    'b': dict(nome='Rua do comércio', rw=5.0, sn=3.6, ss=3.6, oeste=(2.5, 9.8), leste=(108.6, 115.6), vielas=[], semente=23,
              tipos={'comercio': 0.7, 'sobrado': 0.15, 'tijolo': 0.15}, lombada=False, linha=True),
    'c': dict(nome='Rua da favela', rw=3.3, sn=0.7, ss=1.3, oeste=(3.5, 8.8), leste=(109.6, 114.6), vielas=[(55.0, 57.4, 'n'), (79.0, 81.2, 's')], semente=37,
              tipos={'tijolo': 0.78, 'sobrado': 0.12, 'terrea': 0.10}, lombada=False, linha=False),
}[VAR]
rnd = random.Random(CFG['semente']); random.seed(CFG['semente'])

B.limpar()
T = B.gerar_texturas(CFG['semente'])
MAT = B.Materiais(T)
M = P.materiais_padrao(MAT)
M['asfalto'] = MAT('asfalto', 'asfalto', (1, 1, 1), 6.0)
M['calcada'] = MAT('calcada', 'calcada', (1, 1, 1), 4.0)
M['paralelepipedo'] = MAT('paralelepipedo', 'paralelepipedo', (1, 1, 1), 2.0)
M['meiofio'] = MAT('meiofio', 'concreto', (0.85, 0.84, 0.80), 1.0)
M['viela'] = MAT('viela', 'concreto', (0.70, 0.68, 0.64), 2.0)
M['faixa'] = MAT('faixa', None, (0.92, 0.92, 0.90), rug=0.7)
M['faixa_am'] = MAT('faixa_am', None, (0.90, 0.68, 0.12), rug=0.7)
K = B.Construtor(MAT)

Y = lambda yb: -yb                  # do tabuleiro (m, pra baixo) pro Blender (y pra cima)
W, H = B.W, B.H
rw, sn, ss = CFG['rw'], CFG['sn'], CFG['ss']
y_n, y_s = YC - rw, YC + rw         # as bordas da pista (m do tabuleiro)
ow, le = CFG['oeste'], CFG['leste']
FORA = 45.0

# ---------------------------------------------------------------------
# o chão: o asfalto em tudo, e os quarteirões (a calçada e o meio-fio por cima)
# ---------------------------------------------------------------------
def retangulo(x0, x1, y0, y1, z, mat):
    K.quad((x0, Y(y1), z), (x1, Y(y1), z), (x1, Y(y0), z), (x0, Y(y0), z), mat)

retangulo(-FORA, W + FORA, -FORA, H + FORA, 0.0, M['asfalto'])
HC = 0.12                          # a altura da calçada

def quarteirao(x0, x1, y0, y1, lados_rua, s):
    """o quarteirão: a laje da calçada (com o meio-fio onde dá pra rua) e, dentro, o miolo bloqueado"""
    if s > 0.05:
        K.caixa((x0 + x1) / 2, Y((y0 + y1) / 2), 0, x1 - x0, y1 - y0, HC, M['meiofio'], mats={'topo': M['calcada']})
        K.piso([(x0, Y(y0)), (x1, Y(y0)), (x1, Y(y1)), (x0, Y(y1))], HC)
    return (x0 + s if 'w' in lados_rua else x0, x1 - s if 'e' in lados_rua else x1,
            y0 + s if 'n' in lados_rua else y0, y1 - s if 's' in lados_rua else y1)

# os quarteirões do meio (entre as transversais) e os de fora (além delas), em cima e embaixo
blocos = []
cortes_n = [ow[1]] + sum([[a, b] for a, b, l in CFG['vielas'] if l == 'n'], []) + [le[0]]
cortes_s = [ow[1]] + sum([[a, b] for a, b, l in CFG['vielas'] if l == 's'], []) + [le[0]]
for k in range(0, len(cortes_n), 2):
    blocos.append(('n', cortes_n[k], cortes_n[k + 1], -FORA, y_n))
for k in range(0, len(cortes_s), 2):
    blocos.append(('s', cortes_s[k], cortes_s[k + 1], y_s, H + FORA))
for lado, (y0, y1) in (('n', (-FORA, y_n)), ('s', (y_s, H + FORA))):
    blocos.append((lado + 'o', -FORA, ow[0], y0, y1))
    blocos.append((lado + 'l', le[1], W + FORA, y0, y1))

# as vielas: o chão de cimento e a canaleta
for a, b, l in CFG['vielas']:
    y0, y1 = (-FORA, y_n) if l == 'n' else (y_s, H + FORA)
    retangulo(a, b, y0, y1, 0.02, M['viela'])
    retangulo((a + b) / 2 - 0.12, (a + b) / 2 + 0.12, y0, y1, 0.025, M['escuro'])

internos = []
for (lado, x0, x1, y0, y1) in blocos:
    s = sn if lado[0] == 'n' else ss
    viela = any(abs(x0 - b) < 0.01 or abs(x1 - a) < 0.01 for a, b, l in CFG['vielas'])
    ruas = ('s' if lado[0] == 'n' else 'n')
    if lado in ('n', 's'): ruas += 'we'
    elif lado.endswith('o'): ruas += 'e'
    else: ruas += 'w'
    s_lado = s if not viela else s
    r = quarteirao(x0, x1, y0, y1, ruas, s)
    internos.append((lado, r))
    K.bloqueia([(r[0], Y(r[2])), (r[1], Y(r[2])), (r[1], Y(r[3])), (r[0], Y(r[3]))], 3.0)

# ---------------------------------------------------------------------
# a sinalização: a faixa de pedestre, a linha do meio, o lombadão
# ---------------------------------------------------------------------
def zebra(x0, x1, y0, y1, ao_longo_x):
    if ao_longo_x:          # as listras atravessam a rua (a faixa cruza de cima pra baixo)
        x = x0
        while x + 0.5 <= x1: retangulo(x, x + 0.5, y0, y1, 0.008, M['faixa']); x += 1.0
    else:
        y = y0
        while y + 0.5 <= y1: retangulo(x0, x1, y, y + 0.5, 0.008, M['faixa']); y += 1.0

if VAR != 'c':
    zebra(ow[1] + 1.0, ow[1] + 4.0, y_n + 0.3, y_s - 0.3, False)
    zebra(le[0] - 4.0, le[0] - 1.0, y_n + 0.3, y_s - 0.3, False)
    for (a, b) in (ow, le):
        zebra(a + 0.3, b - 0.3, y_n - 4.0, y_n - 1.0, True)
        zebra(a + 0.3, b - 0.3, y_s + 1.0, y_s + 4.0, True)
if CFG['linha']:
    x = ow[1] + 6
    while x < le[0] - 8:
        retangulo(x, x + 3.0, YC - 0.07, YC + 0.07, 0.008, M['faixa_am']); x += 6.0
if CFG['lombada']:
    # o lombadão de paralelepípedo (a travessia elevada da foto): 12 m, com rampa
    xa, xb = 50.0, 62.0
    K.caixa((xa + xb) / 2, Y(YC), 0, xb - xa, 2 * rw, 0.1, M['meiofio'], mats={'topo': M['paralelepipedo']})
    K.piso([(xa, Y(y_n)), (xb, Y(y_n)), (xb, Y(y_s)), (xa, Y(y_s))], 0.1)
    zebra(xb - 2.0, xb - 1.0, y_n + 0.3, y_s - 0.3, False)
    for k in range(6): retangulo(xb + 0.2 + k * 0.6, xb + 0.5 + k * 0.6, y_n + 0.5, y_s - 0.5, 0.006, M['faixa_am'])

# ---------------------------------------------------------------------
# as casas: a fileira da frente de cada quarteirão, e o miolo atrás
# ---------------------------------------------------------------------
NOMES = ['BAR DO ZÉ', 'ADEGA', 'MERCADINHO', 'SALÃO', 'AÇOUGUE', 'LANCHES', 'OFICINA', 'BAZAR', 'PADARIA',
         'BICICLETARIA', 'DEPÓSITO', 'FARMÁCIA', 'TABACARIA', 'ASSISTÊNCIA', 'SORVETERIA', 'BAR DA TIA']
nomes = NOMES[:]; rnd.shuffle(nomes)
cores = [M['reboco%d' % i] for i in range(10)]
frentes = []           # (quadro, largura) das casas de frente pra rua principal: o fio entra nelas

def sortear_tipo():
    r = rnd.random(); acc = 0
    for k, v in CFG['tipos'].items():
        acc += v
        if r <= acc: return k
    return list(CFG['tipos'])[-1]

def uma_casa(Q, w, d, tipo):
    cor = rnd.choice(cores)
    if tipo == 'terrea': return P.casa_terrea(Q, M, w, d, cor, rnd)
    if tipo == 'sobrado': return P.sobrado_laje(Q, M, w, d, cor, rnd, rnd.choice([2, 2, 3]))
    if tipo == 'muro': return P.muro_e_casa(Q, M, w, d, cor, rnd)
    if tipo == 'tijolo':
        andares = rnd.choice([1, 2, 2, 3, 3, 4]) if VAR == 'c' else rnd.choice([1, 2, 2])
        h = P.casa_tijolo(Q, M, w, d, rnd, andares, favela=VAR == 'c')
        if VAR == 'c' and rnd.random() < 0.3 and w > 4.5: P.escada_de_fora(Q, M, w - 0.95, d * 0.6, 2.8)
        return h
    if tipo == 'comercio':
        nome = nomes.pop() if nomes else 'BAR'
        h = P.comercio(Q, M, w, d, cor, rnd, nome, rnd.choice([1, 2, 2]), aberta=rnd.choice([1.0, 1.0, 0.0, 0.4]))
        if nome.startswith('BAR') or nome == 'ADEGA': bares.append(Q)
        elif rnd.random() < 0.4: P.toldo(Q, M, w / 2, w - 0.4, 2.75, mat=rnd.choice(['lona_az', 'lona_vm', 'lona_vd']))
        return h
    return P.casa_terrea(Q, M, w, d, cor, rnd)

bares = []
def fileira(A, Bp, n, dmin, dmax, principal):
    """casas de A a B (m do Blender), de frente pra `n` (a normal da fachada)"""
    ang = math.atan2(n[0], -n[1])
    u = (math.cos(ang), math.sin(ang))
    pa = A if (A[0] * u[0] + A[1] * u[1]) <= (Bp[0] * u[0] + Bp[1] * u[1]) else Bp
    L = math.hypot(Bp[0] - A[0], Bp[1] - A[1]); s = 0.0
    while s < L - 2.5:
        tipo = sortear_tipo()
        w = {'comercio': rnd.uniform(5.0, 8.0), 'muro': rnd.uniform(6.5, 9.0), 'terrea': rnd.uniform(5.5, 8.5),
             'sobrado': rnd.uniform(5.5, 8.0), 'tijolo': rnd.uniform(3.8, 6.5) if VAR != 'c' else rnd.uniform(3.2, 5.5)}[tipo]
        if L - s - w < 3.0: w = L - s
        if w < 3.0: break
        d = rnd.uniform(dmin, dmax)
        rec = rnd.uniform(-0.15, 0.35) if VAR == 'c' else 0.0      # (na favela ninguém alinha)
        Q = Quadro(K, pa[0] + u[0] * s - n[0] * rec, pa[1] + u[1] * s - n[1] * rec, ang, HC)
        uma_casa(Q, w, d, tipo)
        if principal: frentes.append((Q, w))
        s += w + (0.0 if VAR == 'c' else rnd.choice([0.0, 0.0, 0.0, 0.25]))

def miolo(r):
    """o miolo do quarteirão (o que se vê por cima e pelas transversais): lajes de alturas diferentes"""
    x0, x1, y0, y1 = r
    x = x0
    while x < x1 - 2:
        w = min(rnd.uniform(5, 9), x1 - x); y = y0
        while y < y1 - 2:
            d = min(rnd.uniform(5, 9), y1 - y)
            andares = rnd.choice([1, 1, 2, 2, 3]) + (1 if VAR == 'c' else 0)
            mat = rnd.choice([M['tijolo'], M['cru'], rnd.choice(cores), M['tijolo']])
            h = 2.8 * andares
            K.caixa(x + w / 2, Y(y + d / 2), 0, w - 0.1, d - 0.1, h, mat)
            K.caixa(x + w / 2, Y(y + d / 2), h - 0.14, w, d, 0.16, M['laje'])
            if rnd.random() < 0.5: P.caixa_dagua(Quadro(K, x, Y(y), 0), M, w * 0.4, -d * 0.4, h + 0.02)
            if rnd.random() < 0.25:
                K.quad((x + 0.3, Y(y + 0.3), h + 2.2), (x + w * 0.6, Y(y + 0.3), h + 2.2), (x + w * 0.6, Y(y + d * 0.6), h + 2.0), (x + 0.3, Y(y + d * 0.6), h + 2.0), M['fibro'])
                K.caixa(x + w * 0.3, Y(y + d * 0.45), h, w * 0.5, d * 0.5, 2.0, M['tijolo'])
            y += d
        x += w

for lado, r in internos:
    x0, x1, y0, y1 = r
    if lado == 'n':
        prof = (9.0, 13.0) if VAR != 'c' else (7.0, 10.0)
        fileira((x0, Y(y1)), (x1, Y(y1)), (0, -1), *prof, True)
        miolo((x0, x1, y0, y1 - prof[1]))
    elif lado == 's':
        prof = (9.0, 13.0) if VAR != 'c' else (7.0, 10.0)
        fileira((x0, Y(y0)), (x1, Y(y0)), (0, 1), *prof, True)
        miolo((x0, x1, y0 + prof[1], y1))
    elif lado.endswith('o'):       # de frente pra transversal oeste (pro leste)
        fileira((x1, Y(y0)), (x1, Y(y1)), (1, 0), 8.0, 11.0, False)
        miolo((x0, x1 - 11.0, y0, y1))
    else:
        fileira((x0, Y(y0)), (x0, Y(y1)), (-1, 0), 8.0, 11.0, False)
        miolo((x0 + 11.0, x1, y0, y1))

# o bar põe as mesas na calçada; o comércio, os engradados
for Q in bares:
    for k in range(rnd.choice([2, 3, 4])):
        x, y, _ = Q.p(1.0 + k * 1.9, -1.6 - rnd.random() * 0.6)
        P.mesa_de_bar(K, M, x, y, rnd)
    x, y, _ = Q.p(0.4, -0.5); P.engradados(K, M, x, y, 4)
    P.toldo(Q, M, 3.0, 6.0, 2.75, fundo=2.2, mat='lona_vm')

# ---------------------------------------------------------------------
# os postes, o fio (e o gato), os carros, o resto da rua
# ---------------------------------------------------------------------
def fileira_de_postes(yb, rumo, x0, x1, passo, trafo_cada=3):
    pts = []; x = x0; k = 0
    while x <= x1:
        pts.append(P.poste(K, M, x, Y(yb), rumo, trafo=(k % trafo_cada == 1))); x += passo; k += 1
    for a, b in zip(pts, pts[1:]):
        for i in range(3): P.fio(K, M, a[i], b[i], 0.5 + 0.15 * i)
    return pts

postes_n = fileira_de_postes(y_n - (sn - 0.45 if sn > 1 else 0.3), -math.pi / 2, ow[1] + 4, le[0] - 3, 26.0 if VAR != 'c' else 18.0)
postes_s = fileira_de_postes(y_s + (ss - 0.45 if ss > 1 else 0.3), math.pi / 2, ow[1] + 17, le[0] - 3, 26.0 if VAR != 'c' else 18.0) if VAR != 'a' else []
# o ramal: do poste mais perto até a fachada, a 5 m
todos = postes_n + postes_s
for Q, w in frentes:
    if not todos or rnd.random() < (0.35 if VAR != 'c' else 0.0): continue
    alvo = Q.p(w * 0.5, -0.05, 5.0 if VAR != 'c' else 4.6)
    p = min(todos, key=lambda q: (q[1][0] - alvo[0]) ** 2 + (q[1][1] - alvo[1]) ** 2)
    P.fio(K, M, (p[1][0], p[1][1], 7.9), alvo, 0.4)
    if VAR == 'c':       # o gato: mais um, puxado torto da cruzeta
        P.fio(K, M, p[rnd.randrange(3)], Q.p(w * rnd.random(), -0.05, 5.5 + rnd.random()), 0.7)
if VAR == 'c':
    # o emaranhado cruzando a rua, de um lado pro outro
    for a in postes_n:
        for b in postes_s:
            if abs(a[1][0] - b[1][0]) < 14 and rnd.random() < 0.7:
                P.fio(K, M, a[rnd.randrange(3)], b[rnd.randrange(3)], 0.9 + rnd.random() * 0.6)

def carros_no_meio_fio(lado, n, xs=None):
    yb = (y_n + 1.2) if lado == 'n' else (y_s - 1.2)
    rumo = 0.0 if lado == 's' else math.pi
    usados = []
    for k in range(n):
        for _ in range(30):
            x = rnd.uniform(ow[1] + 8, le[0] - 8)
            if CFG['lombada'] and 46 < x < 66: continue
            if all(abs(x - u) > 5.5 for u in usados): break
        usados.append(x)
        if rnd.random() < 0.25 and VAR != 'a': P.moto(K, M, x, Y(yb + (0.3 if lado == 'n' else -0.3)), rumo, rnd.choice(M['carro']))
        else: P.carro(K, M, x, Y(yb), rumo, rnd.choice(M['carro']))

if VAR == 'a':
    carros_no_meio_fio('s', 4); carros_no_meio_fio('n', 1)
    for x in (22.0, 47.0, 74.0, 96.0):
        P.arvore(K, M, x, Y(y_s + ss - 0.8), rnd.uniform(4.5, 6.5), rnd.uniform(1.6, 2.3))
    for x in (30.0, 68.0): P.lixeira(K, M, x, Y(y_n - 0.5))
    P.sacos_de_lixo(K, M, 85.0, Y(y_n - 0.6), 4)
    P.orelhao(K, M, 40.0, Y(y_n - 0.6))
    P.placa_de_rua(K, M, ow[1] + 0.5, Y(y_n - 0.5), 'R. SÃO JORGE')
elif VAR == 'b':
    carros_no_meio_fio('s', 6); carros_no_meio_fio('n', 2)
    for x in (35.0, 90.0): P.lixeira(K, M, x, Y(y_s + 0.5))
    P.sacos_de_lixo(K, M, 60.0, Y(y_s + 0.7), 5)
    P.placa_de_rua(K, M, le[0] - 0.5, Y(y_s + 0.5), 'AV. DO COMÉRCIO', math.pi)
else:
    carros_no_meio_fio('s', 2)
    for x, yb in ((30.0, y_s + 0.3), (66.0, y_n - 0.2), (98.0, y_s + 0.4)):
        P.entulho(K, M, x, Y(yb), rnd)
    for x, yb in ((44.0, y_n - 0.25), (88.0, y_s + 0.5), (57.8, y_n - 0.3)):
        P.sacos_de_lixo(K, M, x, Y(yb), rnd.choice([3, 5, 6]))
    for k in range(4):
        P.moto(K, M, rnd.uniform(20, 100), Y(y_s - 0.6), rnd.choice([0.0, math.pi]), rnd.choice(M['carro']))
    P.placa_de_rua(K, M, ow[1] + 0.3, Y(y_n - 0.3), 'BECO DA ESPERANÇA')

# ---------------------------------------------------------------------
# o que o jogo precisa: os pontos do combate (os da cena antiga, em px), a máscara
# ---------------------------------------------------------------------
ob = K.terminar('rua_' + VAR)
anda, alt, piso = B.grades(K)

def livre(x, y):
    """o ponto (px) mais perto que dá pra andar"""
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

def px(xm): return round(xm * B.PX)
ow_px, le_px = px((ow[0] + ow[1]) / 2), px((le[0] + le[1]) / 2)
spawns = [
    dict(id='mandante1', rot='1º ESCALÃO', lado='mandante', x=px(ow[1] - 0.5), y=512, jogador=True, entrada='boca_leste'),
    dict(id='mandante2', rot='2º ESCALÃO', lado='mandante', x=ow_px, y=297, entrada='boca_leste'),
    dict(id='visitante1', rot='BONDE RIVAL', lado='visitante', x=px(le[0] + 0.5), y=512, guarda=True, entrada='boca_oeste'),
    dict(id='visitante2', rot='RETAGUARDA', lado='visitante', x=le_px, y=740, guarda=True, entrada='boca_oeste'),
]
entradas = [dict(id='boca_oeste', rot='BOCA DA RUA', lado='visitante', x=ow_px, y=512, raio=48, dir=[-1, 0]),
            dict(id='boca_leste', rot='FIM DA RUA', lado='mandante', x=le_px, y=512, raio=48, dir=[1, 0])]
fugas = [dict(x=20, y=512, raio=34), dict(x=1516, y=512, raio=34), dict(x=ow_px, y=40, raio=34), dict(x=ow_px, y=984, raio=34),
         dict(x=le_px, y=40, raio=34), dict(x=le_px, y=984, raio=34)]
for a, b, l in CFG['vielas']:
    fugas.append(dict(x=px((a + b) / 2), y=24 if l == 'n' else 1000, raio=30))
pm = [dict(x=ow_px, y=706), dict(x=le_px, y=317), dict(x=880, y=round((YC - rw * 0.5) * B.PX))]
for lista in (spawns, entradas, fugas, pm):
    for q in lista:
        q['x'], q['y'] = [round(v) for v in livre(q['x'], q['y'])]
postes = [[round(x * B.PX), round(-y * B.PX), round(xl * B.PX), round(-yl * B.PX)] for x, y, xl, yl in K.postes]
dados = dict(id='rua-' + VAR, base='rua', nome=CFG['nome'], largura=B.W_PX, altura=B.H_PX, celula=B.CEL,
             mascara=B.mascara_txt(anda), alturas=B.rle_txt(alt), pisos=B.rle_txt(piso), postes=postes,
             spawns=spawns, entradas=entradas, fugas=fugas, pmPostos=pm, escala=B.PX)
with open(os.path.join(SAIDA, 'rua_%s.json' % VAR), 'w') as f: json.dump(dados, f, ensure_ascii=False)
B.exportar_glb(os.path.join(SAIDA, 'rua_%s.glb' % VAR), ob)
print('TRIANGULOS', sum(len(p.vertices) - 2 for p in ob.data.polygons))
if '--vistas' in sys.argv:
    yc = Y(YC)
    B.vistas(os.path.join(SAIDA, 'vista_%s' % VAR), [
        (14, yc + 1.0, 3.2, 40, yc, 1.2), (60, yc - 2.0, 2.4, 45, yc + 5, 2.5),
        (95, yc, 4.0, 70, yc - 3, 1.0), (ow[1] - 3, Y(12), 3.0, ow[1] - 3, yc, 1.5)],
        amostras=int(os.environ.get('AMOSTRAS', '12')))
if '--sem-foto' not in sys.argv:
    B.foto_de_cima(os.path.join(SAIDA, 'rua_%s.png' % VAR), amostras=int(os.environ.get('AMOSTRAS', '24')))
print('PRONTO', VAR)

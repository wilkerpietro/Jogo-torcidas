"""
AS PEÇAS PESADAS (o Blender, 23/12/2026): o ônibus da caravana, o caminhão, o
contêiner, os paletes, os tambores, a bomba, o mato, o muro de placa — o que tem
no pátio, no posto, na estrada e no campo de terra. Partem dos modelos do mapa
3D (detalhe3d.js: `onibus`, `caminhao`, `conteiner`, `ilhaDeBombas`), com as
texturas de foto. Cada peça bloqueia o próprio chão.
"""
import math, random
import pecas as P
from pecas import Quadro

def materiais(MAT, M):
    M['cont_vm'] = MAT('cont_vm', 'enrolar', (0.52, 0.20, 0.14), 3.0, rug=0.7)
    M['cont_az'] = MAT('cont_az', 'enrolar', (0.20, 0.34, 0.50), 3.0, rug=0.7)
    M['cont_cz'] = MAT('cont_cz', 'enrolar', (0.62, 0.62, 0.58), 3.0, rug=0.7)
    M['ferrugem'] = MAT('ferrugem', 'concreto', (0.50, 0.24, 0.13), 1.5)
    M['bus'] = MAT('bus', None, (0.88, 0.88, 0.86), rug=0.35)
    M['bus_vd'] = MAT('bus_vd', None, (0.10, 0.34, 0.27), rug=0.35)
    M['areia'] = MAT('areia', 'terra', (1.0, 0.86, 0.64), 2.0)
    M['oleo'] = MAT('oleo', None, (0.10, 0.095, 0.09), rug=0.4)
    M['capim'] = MAT('capim', None, (0.27, 0.36, 0.13), rug=1.0)
    M['capim_seco'] = MAT('capim_seco', None, (0.50, 0.46, 0.22), rug=1.0)
    M['remendo'] = MAT('remendo', 'asfalto', (0.62, 0.62, 0.64), 4.0)
    M['viela'] = MAT('viela', 'concreto', (0.80, 0.78, 0.73), 2.6)
    M['placa_verde'] = MAT('placa_verde', None, (0.05, 0.32, 0.17), rug=0.5)
    return M

def roda(Q, x, y, r=0.5, l=0.3):
    s = 1 if y > 0 else -1
    a, b = Q.p(x, y - s * l, r), Q.p(x, y, r); Q.K.tubo(a, b, r, Q.M_['pneu'], 10); Q.K.tubo(b, Q.p(x, y + s * 0.02, r), r * 0.5, Q.M_['aluminio'], 8)
def quadro(K, M, x, y, rumo, oz=0.0):
    Q = Quadro(K, x, y, rumo, oz); Q.M_ = M; return Q

def onibus(K, M, x, y, rumo, cor='bus', faixas=('torcida1', 'torcida2'), carcaca=False, oz=0.0):
    """12,4 × 2,55 m, a frente pro +x do quadro; as duas portas no lado −y (a direita de quem dirige)"""
    Q = quadro(K, M, x, y, rumo, oz); L, W, H = 12.4, 2.55, 3.4; h = W / 2; b = 0.14
    perfil = [(-h, 0.45), (h, 0.45), (h, H - 0.3), (h - b * 1.6, H), (-h + b * 1.6, H), (-h, H - 0.3)]
    n = len(perfil)
    for k in range(n):
        (a0, z0), (a1, z1) = perfil[k], perfil[(k + 1) % n]
        Q.quad((-L / 2, a1, z1), (-L / 2, a0, z0), (L / 2 - (0.12 if z0 > 2 else 0), a0, z0), (L / 2 - (0.12 if z1 > 2 else 0), a1, z1), M[cor])
    K.face([Q.p(-L / 2, a, z) for a, z in reversed(perfil)], M[cor]); K.face([Q.p(L / 2 - (0.12 if z > 2 else 0), a, z) for a, z in perfil], M[cor])
    vid = M['escuro'] if carcaca else M['vidro']
    for s in (-1, 1):
        y0 = s * (h + 0.012)
        Q.caixa(-0.35, y0, 1.55, L - 1.3, 0.02, 1.35, vid)
        for i in range(1, 7): Q.caixa(-L / 2 + 0.3 + i * 1.58, y0, 1.5, 0.08, 0.05, 1.45, M['preto'])
        if faixas:
            Q.caixa(-0.05, y0, 1.12, L - 0.2, 0.03, 0.28, M[faixas[0]]); Q.caixa(-0.05, y0, 1.42, L - 0.2, 0.03, 0.08, M[faixas[1]])
        for i in range(3): Q.caixa(-1.2 + i * 1.7, y0, 0.55, 1.6, 0.03, 0.5, M['cont_cz'] if carcaca else M['aluminio'])
        for rx in (L / 2 - 2.45, -L / 2 + 2.45, -L / 2 + 3.7):
            Q.caixa(rx, s * (h - 0.05), 0.45, 1.25, 0.14, 0.62, M['escuro'])
            if not carcaca or rx > 0: roda(Q, rx, s * (h + 0.02), 0.5)
    for px in (L / 2 - 1.05, -0.9):                                        # as portas: duas folhas de vidro na moldura preta
        Q.caixa(px, -h - 0.02, 0.5, 1.15, 0.05, 2.5, M['preto'])
        for k in (-0.27, 0.27): Q.caixa(px + k, -h - 0.04, 0.6, 0.46, 0.04, 2.25, M['vidro_cl'])
    Q.quad((L / 2 + 0.01, -h + 0.15, 1.35), (L / 2 + 0.01, h - 0.15, 1.35), (L / 2 - 0.1, h - 0.25, H - 0.35), (L / 2 - 0.1, -h + 0.25, H - 0.35), vid)
    Q.caixa(L / 2 - 0.03, 0, H - 0.72, 0.1, W - 0.7, 0.26, M['escuro']); Q.caixa(L / 2 + 0.03, 0, 0.4, 0.16, W, 0.36, M['preto']); Q.caixa(-L / 2 - 0.03, 0, 0.4, 0.16, W, 0.36, M['preto'])
    Q.caixa(-L / 2 - 0.01, 0, 2.0, 0.04, W - 0.7, 0.8, vid)
    for s in (-1, 1):
        Q.caixa(L / 2 + 0.03, s * (h - 0.38), 0.85, 0.06, 0.45, 0.2, M['farol']); Q.caixa(-L / 2 - 0.02, s * (h - 0.16), 0.9, 0.05, 0.16, 0.9, M['lanterna'])
        Q.tubo((L / 2 - 0.2, s * (h - 0.1), H - 0.4), (L / 2 + 0.35, s * (h + 0.2), H - 0.55), 0.035, M['preto'], 5); Q.caixa(L / 2 + 0.35, s * (h + 0.22), H - 1.15, 0.12, 0.22, 0.55, M['preto'])
    Q.caixa(1.6, 0, H, 2.8, 1.7, 0.28, M['aluminio']); Q.caixa(1.6, 0, H + 0.28, 1.6, 0.7, 0.03, M['preto'])
    for ex in (-3.8, -0.9, 4.6): Q.caixa(ex, 0, H, 0.75, 0.7, 0.08, M['cont_cz'])
    Q.bloqueia(-L / 2, -h, L / 2, h, H)
    return Q

def caminhao(K, M, x, y, rumo, cab='branco', carga='bau', cor='cont_cz'):
    """8,6 m; `carga`: 'bau', 'cacamba' (a de areia) ou 'grade' (a carroceria de madeira)"""
    Q = quadro(K, M, x, y, rumo); L, h = 8.6, 1.22
    Q.caixa(L / 2 - 1.05, 0, 0.75, 2.1, 2.4, 1.0, M[cab])
    lado = [(L / 2 - 2.1, 1.75), (L / 2, 1.75), (L / 2 - 0.25, 2.85), (L / 2 - 2.1, 2.95)]
    for s in (-1, 1): K.face([Q.p(a, s * 1.18, z) for a, z in (lado if s < 0 else lado[::-1])], M[cab]); Q.quad(*[(a, s * 1.2, z) for a, z in ((L / 2 - 1.5, 1.8), (L / 2 - 0.2, 1.8), (L / 2 - 0.4, 2.6), (L / 2 - 1.5, 2.6))], M['vidro'])
    Q.quad((L / 2, -1.18, 1.75), (L / 2, 1.18, 1.75), (L / 2 - 0.25, 1.18, 2.85), (L / 2 - 0.25, -1.18, 2.85), M['vidro']); Q.quad((L / 2 - 2.1, -1.18, 2.95), (L / 2 - 0.25, -1.18, 2.85), (L / 2 - 0.25, 1.18, 2.85), (L / 2 - 2.1, 1.18, 2.95), M[cab])
    Q.caixa(L / 2 - 2.1, 0, 0.75, 0.05, 2.36, 2.2, M[cab]); Q.caixa(L / 2 + 0.05, 0, 0.4, 0.2, 2.4, 0.4, M['preto']); Q.caixa(L / 2 + 0.02, 0, 0.95, 0.06, 1.5, 0.45, M['preto'])
    for s in (-0.9, 0.9): Q.caixa(L / 2 + 0.04, s, 1.0, 0.05, 0.35, 0.2, M['farol'])
    Q.caixa(-0.6, 0, 0.6, L - 1.4, 0.8, 0.35, M['preto'])
    c0, c1 = -L / 2, L / 2 - 2.3; m = (c0 + c1) / 2; c = c1 - c0
    if carga == 'bau': Q.caixa(m, 0, 1.05, c, 2.45, 2.55, M[cor], mats={'topo': M['aluminio']})
    else:
        mt = M['ferrugem'] if carga == 'cacamba' else M['madeira']; al = 1.1 if carga == 'cacamba' else 0.7
        Q.caixa(m, 0, 1.0, c, 2.45, 0.12, mt)
        for s in (-1, 1): Q.caixa(m, s * h, 1.1, c, 0.08, al, mt); Q.caixa(m + s * c / 2, 0, 1.1, 0.08, 2.45, al, mt)
        for i in range(6): [Q.caixa(c0 + 0.2 + i * (c - 0.4) / 5, s * (h + 0.05), 1.05, 0.1, 0.08, al + 0.05, M['ferro']) for s in (-1, 1)]
    for s in (-1, 1):
        for rx in (L / 2 - 1.15, -L / 2 + 1.2, -L / 2 + 2.3): roda(Q, rx, s * h, 0.48)
    Q.bloqueia(-L / 2, -h, L / 2, h, 3.4)

def conteiner(K, M, x, y, rumo, cor='cont_vm', z=0.0):
    Q = Quadro(K, x, y, rumo, z)
    Q.caixa(0, 0, 0, 6.05, 2.44, 2.6, M[cor])
    for a in (-2.98, 2.98):
        for b in (-1.19, 1.19): Q.caixa(a, b, -0.01, 0.13, 0.13, 2.63, M['ferro'])
    for b in (-1.19, 1.19): Q.caixa(0, b, 2.52, 6.0, 0.12, 0.12, M['ferro']); Q.caixa(0, b, 0, 6.0, 0.12, 0.14, M['ferro'])
    for b in (-0.8, -0.35, 0.35, 0.8): Q.tubo((3.06, b, 0.1), (3.06, b, 2.5), 0.03, M['aluminio'], 5)
    Q.bloqueia(-3.05, -1.25, 3.05, 1.25, 2.6 + z)

def paletes(K, M, x, y, rumo, n=6):
    Q = Quadro(K, x, y, rumo)
    for i in range(n):
        z = i * 0.15; d = random.uniform(-0.05, 0.05)
        for k in (-0.5, 0, 0.5): Q.caixa(d, k, z, 1.2, 0.1, 0.1, M['madeira'])
        for k in range(5): Q.caixa(d - 0.52 + k * 0.26, 0, z + 0.1, 0.17, 1.1, 0.03, M['madeira'])
    Q.bloqueia(-0.65, -0.6, 0.65, 0.6, 0.15 * n)

def tambor(K, M, x, y, mat='ferrugem', deitado=None):
    if deitado is None:
        K.cilindro(x, y, 0, 0.3, 0.88, M[mat], lados=12)
        for z in (0.28, 0.58): K.cilindro(x, y, z, 0.315, 0.04, M[mat], lados=12)
    else:
        a = (math.cos(deitado) * 0.44, math.sin(deitado) * 0.44); K.tubo((x - a[0], y - a[1], 0.3), (x + a[0], y + a[1], 0.3), 0.3, M[mat], 12)
    K.bloqueia([(x - 0.3, y - 0.3), (x + 0.3, y - 0.3), (x + 0.3, y + 0.3), (x - 0.3, y + 0.3)], 0.9)

def pneus(K, M, x, y, n=4):
    for i in range(n):
        dx, dy = random.uniform(-0.06, 0.06), random.uniform(-0.06, 0.06)
        K.cilindro(x + dx, y + dy, i * 0.22, 0.33, 0.2, M['pneu'], lados=12); K.cilindro(x + dx, y + dy, i * 0.22 + 0.201, 0.17, 0.003, M['escuro'], lados=10)
    K.bloqueia([(x - 0.35, y - 0.35), (x + 0.35, y - 0.35), (x + 0.35, y + 0.35), (x - 0.35, y + 0.35)], 0.22 * n)

def monte(K, M, x, y, r=2.0, h=1.3, mat='areia'):
    """o monte de areia (ou de barro): um cone torto de três anéis"""
    n = 14; aneis = []
    for k, (f, z) in enumerate(((1.0, 0.0), (0.72, 0.38), (0.38, 0.78))): aneis.append([(x + math.cos(6.283 * i / n) * r * f * random.uniform(0.9, 1.1), y + math.sin(6.283 * i / n) * r * f * random.uniform(0.9, 1.1), z * h) for i in range(n)])
    for a, b in zip(aneis, aneis[1:]):
        for i in range(n): j = (i + 1) % n; K.face([a[i], a[j], b[j], b[i]], M[mat])
    for i in range(n): K.face([aneis[2][i], aneis[2][(i + 1) % n], (x, y, h)], M[mat])
    K.bloqueia([(x + math.cos(a) * r * 0.8, y + math.sin(a) * r * 0.8) for a in [6.283 * i / 8 for i in range(8)]], h)

def mancha(K, M, x, y, rx, ry, mat, z=0.012, n=16, rot=0.0):
    """a mancha no chão de beira irregular (o capim ralo, o óleo, o remendo)"""
    c, s = math.cos(rot), math.sin(rot); pts = []
    for i in range(n):
        a = 6.283 * i / n; f = random.uniform(0.72, 1.12); u, v = math.cos(a) * rx * f, math.sin(a) * ry * f; pts.append((x + u * c - v * s, y + u * s + v * c, z))
    K.face(pts, M[mat])

def mato(K, M, x, y, r=1.2, n=10, h=0.5):
    """as touceiras: folhas soltas em leque (não bloqueia)"""
    for _ in range(n):
        a, d = random.random() * 6.283, r * math.sqrt(random.random()); px, py = x + math.cos(a) * d, y + math.sin(a) * d; mt = M['capim'] if random.random() < 0.65 else M['capim_seco']
        for k in range(5):
            b = random.random() * 6.283; l = h * random.uniform(0.5, 1.1); u, v = math.cos(b), math.sin(b)
            K.face([(px - v * 0.05, py + u * 0.05, 0), (px + v * 0.05, py - u * 0.05, 0), (px + u * l * 0.5, py + v * l * 0.5, l)], mt)

def muro(K, M, a, b, h=2.6, mat='bloco', vaos=(), caco=False, pich=0, z=0.0):
    """o muro de a até b (m do Blender) com pilar a cada 3 m; `vaos`: [(s0, s1)] ao longo dele"""
    L = math.hypot(b[0] - a[0], b[1] - a[1]); ang = math.atan2(b[1] - a[1], b[0] - a[0]); Q = Quadro(K, a[0], a[1], ang, z); s = 0.0
    for v0, v1 in sorted(vaos) + [(L, L)]:
        if v0 - s > 0.1:
            Q.caixa((s + v0) / 2, 0, 0, v0 - s, 0.16, h, M[mat]); Q.caixa((s + v0) / 2, 0, h, v0 - s, 0.24, 0.07, M['concreto']); Q.bloqueia(s, -0.2, v0, 0.2, h)
            n = max(1, round((v0 - s) / 3.0))
            for i in range(n + 1): Q.caixa(s + (v0 - s) * i / n, 0, 0, 0.26, 0.28, h + 0.09, M['concreto'])
            for i in range(pich):
                if v0 - s > 5: P.pichar(Q, M, random.uniform(s + 2, v0 - 2), 0.5, random.uniform(1.8, 3.2), random.uniform(0.5, 0.9), random.randrange(4), y=-0.1)
        s = v1

def muro_caido(K, M, x, y, larg, prof=1.6):
    """os blocos do muro que caiu, espalhados (dá pra passar por cima)"""
    for _ in range(int(larg * 9)):
        K.caixa(x + random.uniform(-larg / 2, larg / 2), y + random.gauss(0, prof / 2), 0, 0.38, 0.18, random.uniform(0.1, 0.22), M[random.choice(['bloco', 'bloco', 'concreto', 'tijolo'])], rot=random.random() * 3)

def portao(K, M, x, y, rumo, w=5.0, h=2.4, aberto=1.6, mat='enrolar_az'):
    """as duas folhas de chapa abertas pra dentro (`rumo`: a linha do muro)"""
    Q = Quadro(K, x, y, rumo)
    for s in (-1, 1):
        p = Q.p(s * w / 2, 0); F = Quadro(K, p[0], p[1], rumo + (math.pi if s > 0 else 0) + (-s) * -aberto)
        F.caixa(w / 4, 0, 0.08, w / 2, 0.06, h, M[mat]); F.caixa(w / 4, 0, 0.08, w / 2, 0.1, 0.1, M['ferro']); F.caixa(w / 4, 0, h - 0.02, w / 2, 0.1, 0.1, M['ferro']); F.bloqueia(0, -0.15, w / 2, 0.15, h)

def bomba(K, M, x, y, cor='vermelho'):
    K.caixa(x, y, 0, 1.05, 0.62, 0.3, M['concreto']); K.caixa(x, y, 0.3, 0.96, 0.52, 1.2, M['branco']); K.caixa(x, y, 1.5, 1.0, 0.56, 0.42, M[cor]); K.caixa(x, y, 1.92, 1.04, 0.6, 0.05, M['preto'])
    for s in (-1, 1):
        K.caixa(x, y + s * 0.27, 1.0, 0.5, 0.02, 0.32, M['vidro'])
        for d in (-0.34, 0.34): K.caixa(x + d, y + s * 0.3, 0.75, 0.12, 0.12, 0.28, M['preto']); K.tubo((x + d, y + s * 0.3, 1.45), (x + d * 1.4, y + s * 0.6, 0.45), 0.025, M['preto'], 4); K.tubo((x + d * 1.4, y + s * 0.6, 0.45), (x + d, y + s * 0.34, 0.8), 0.025, M['preto'], 4)

def ilha(K, M, x, y, comp=8.0, n=2, cor='vermelho'):
    """a ilha das bombas (ao longo de x)"""
    K.caixa(x, y, 0, comp - 1.2, 1.3, 0.18, M['concreto'])
    for s in (-1, 1): K.cilindro(x + s * (comp / 2 - 0.6), y, 0, 0.65, 0.18, M['concreto'], lados=12); K.cilindro(x + s * (comp / 2 - 0.35), y, 0.18, 0.09, 0.9, M['amarelo'], lados=8)
    for i in range(n): bomba(K, M, x + (i - (n - 1) / 2) * 3.0, y, cor)
    K.bloqueia([(x - comp / 2, y - 0.65), (x + comp / 2, y - 0.65), (x + comp / 2, y + 0.65), (x - comp / 2, y + 0.65)], 1.9)

def guard_rail(K, M, x0, x1, y):
    n = int((x1 - x0) / 3)
    for i in range(n + 1): K.caixa(x0 + (x1 - x0) * i / n, y, 0, 0.1, 0.14, 0.75, M['aluminio'])
    K.caixa((x0 + x1) / 2, y, 0.45, x1 - x0, 0.08, 0.3, M['aluminio']); K.bloqueia([(x0, y - 0.2), (x1, y - 0.2), (x1, y + 0.2), (x0, y + 0.2)], 0.8)

def outdoor(K, M, x, y, rumo, txt, cor='branco', letra='vermelho', w=8.0):
    Q = Quadro(K, x, y, rumo)
    for s in (-1, 0, 1): Q.caixa(s * w * 0.38, 0.15, 0, 0.18, 0.18, 5.6, M['madeira'])
    Q.caixa(0, 0, 2.6, w, 0.14, 3.0, M[cor], base=True); Q.texto(txt, 0, -0.09, 4.1, min(0.95, w * 1.45 / len(txt)), M[letra], 0.03); Q.bloqueia(-w * 0.45, -0.1, w * 0.45, 0.35, 5.6)

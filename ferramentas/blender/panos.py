"""
OS PANOS DA TORCIDA (dono, 23/12/2026: "Faça o pano de faixa e bandeira pra
preencher nos ambientes da torcida")

A faixa, a bandeira, a camisa na parede, a bandeirinha, a pintura do nome e do
escudo: peças pra qualquer ambiente de torcida (bar, subsede, sede). Todas usam
UM material só, `panos`, e cada uma pega um pedaço (CEL) da mesma folha de
1024 × 1024. Aqui a folha é um rascunho; no jogo ela é desenhada na hora com
a torcida DONA do lugar (cenario3d/js/panos3d.js: as faixas de verdade dela, as
cores, o escudo). Os pedaços daqui e os de lá têm de ser os mesmos.

As peças de parede recebem um Quadro com a parede em y=0, olhando pra −y.
"""
import math
import numpy as np
import base as B

L = 1024
CEL = {                      # x, y, largura, altura (de cima pra baixo, em pontos)
    'faixa0': (0, 0, 1024, 128), 'faixa1': (0, 128, 1024, 128), 'faixa2': (0, 256, 1024, 128), 'faixa3': (0, 384, 1024, 128),
    'bandeira': (0, 512, 320, 320), 'listrada': (320, 512, 320, 320), 'mural': (640, 512, 384, 384),
    'cor1': (0, 832, 64, 64), 'cor2': (64, 832, 64, 64), 'cor3': (128, 832, 64, 64), 'lugar': (192, 832, 448, 64), 'nome': (0, 896, 1024, 128),
}

def material(MAT, T, c1=(0.62, 0.16, 0.13), c2=(0.93, 0.90, 0.84)):
    """a folha de rascunho (256 pontos) e o material"""
    n = 256; k = L // n
    rgb = np.zeros((n, n, 3), np.float32); a = np.zeros((n, n), np.float32)
    for nome, (x, y, w, h) in CEL.items():
        x, y, w, h = x // k, y // k, w // k, h // k
        yy, xx = np.mgrid[0:h, 0:w]; bloco = np.zeros((h, w, 3), np.float32); bloco[:] = c1; op = np.ones((h, w), np.float32)
        borda = (xx < 2) | (yy < 2) | (xx >= w - 2) | (yy >= h - 2)
        if nome == 'cor2': bloco[:] = c2
        elif nome == 'cor3': bloco[:] = (0.1, 0.1, 0.1)
        elif nome == 'listrada': bloco[(yy * 5 // h) % 2 == 1] = c2
        elif nome == 'mural':
            r = np.hypot(xx - w / 2, yy - h / 2) / (w / 2); op = (r < 0.97).astype(np.float32); bloco[(r > 0.8) | (r < 0.35)] = c2
        elif nome in ('nome', 'lugar'): bloco[:] = c2; op = ((yy > h * .2) & (yy < h * .8) & ((xx // 5) % 5 < 4)).astype(np.float32)
        elif nome != 'cor1':
            bloco[borda] = c2; bloco[(yy > h * .3) & (yy < h * .7) & (xx > w * .15) & (xx < w * .85)] = c2
        rgb[y:y + h, x:x + w] = bloco; a[y:y + h, x:x + w] = op
    T['panos'] = B._img('panos', rgb, a)
    return MAT('panos', 'panos', (1, 1, 1), rug=1.0, alfa=True)

def uv(cel, u, v):
    """o ponto (u, v) do pedaço, com v de baixo pra cima e 3 pontos de folga"""
    x, y, w, h = CEL[cel]; g = 3
    return ((x + g + u * (w - 2 * g)) / L, 1 - (y + g + (1 - v) * (h - 2 * g)) / L)

def pano(Q, M, x, z, w, h, cel, y=-0.07, prega=0.045, pregas=4, cai=0.05, colunas=None, verso=False):
    """o pano pendurado pela beira de cima (centro em x, topo em z): cai entre os pregadores e enruga pra baixo.
    `verso`: o pano solto no ar ganha outro nas costas, pra se ler dos dois lados (sem ele o nome sai ao contrário)"""
    nu = colunas or max(8, pregas * 4); nv = 3
    def P(i, j):
        u, v = i / nu, j / nv                                      # (v: 0 em cima)
        s = (1 - math.cos(2 * math.pi * u * max(1, pregas // 2))) / 2
        return (x - w / 2 + u * w, y - prega * (0.35 + 0.65 * v) * (0.5 + 0.5 * math.sin(2 * math.pi * pregas * u + v)), z - cai * s - v * h)
    for i in range(nu):
        for j in range(nv):
            q = [(i, j + 1), (i + 1, j + 1), (i + 1, j), (i, j)]
            Q.quad(*[P(*k) for k in q], M['panos'], uv=[uv(cel, a / nu, 1 - b / nv) for a, b in q])
            if verso: Q.quad(*[(P(*k)[0], P(*k)[1] + 0.035, P(*k)[2]) for k in q], M['panos'], uv=[uv(cel, 1 - a / nu, 1 - b / nv) for a, b in q])

def faixa(Q, M, x, z, w, k=0, corda=0.25, **kw):
    """a faixa k da torcida (8 de comprido pra 1 de alto), amarrada nas pontas"""
    pano(Q, M, x, z, w, w / 8, 'faixa%d' % (k % 4), pregas=max(4, round(w)), cai=0.06, **kw)
    y = kw.get('y', -0.07)
    for s in (-1, 1):
        for dz in (0, -w / 8): Q.tubo((x + s * w / 2, y, z + dz), (x + s * (w / 2 + corda), y, z + dz + (0.08 if dz == 0 else -0.05)), 0.008, M['branco'], 3)

def bandeira(Q, M, x, z, lado, cel='bandeira', **kw):
    pano(Q, M, x, z, lado, lado, cel, pregas=3, colunas=10, cai=0.04, **kw)

def pintura(Q, M, x, z, w, h, cel, y=-0.012):
    """o que é pintado na parede: o escudo (`mural`) o nome (`nome`) e o que o lugar é (`lugar`: SUBSEDE e a cidade)"""
    Q.quad((x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y, z + h), (x - w / 2, y, z + h), M['panos'], uv=[uv(cel, 0, 0), uv(cel, 1, 0), uv(cel, 1, 1), uv(cel, 0, 1)])

def pintura_no_chao(K, M, x, y, z, d, cel='mural'):
    r = d / 2
    K.quad((x - r, y - r, z), (x + r, y - r, z), (x + r, y + r, z), (x - r, y + r, z), M['panos'], uv=[uv(cel, 0, 0), uv(cel, 1, 0), uv(cel, 1, 1), uv(cel, 0, 1)])

def mastro(Q, M, x, z, comp=2.4, lado=1.3, cel='bandeira', abre=0.0):
    """a bandeira no bambu, saindo inclinada da parede"""
    d = (abre, -0.72, 0.69); n = math.sqrt(sum(c * c for c in d)); d = [c / n for c in d]
    p = lambda t: (x + d[0] * t, d[1] * t, z + d[2] * t)
    Q.tubo(p(0), p(comp), 0.022, M['madeira'], 5)
    nu, nv = 6, 3
    def P(i, j):
        t = comp - 0.05 - lado * (1 - i / nu); a = p(t); v = j / nv
        return (a[0] + 0.16 * v * math.sin(i * 1.3 + v * 2.2), a[1] + 0.10 * v * math.cos(i * 1.1), a[2] - v * lado)
    for i in range(nu):
        for j in range(nv):
            q = [(i, j + 1), (i + 1, j + 1), (i + 1, j), (i, j)]
            for lado_ in (-1, 1): Q.quad(*[(P(*k)[0] + 0.018 * lado_, *P(*k)[1:]) for k in q], M['panos'], uv=[uv(cel, a / nu if lado_ < 0 else 1 - a / nu, 1 - b / nv) for a, b in q])

def camisa(Q, M, x, z, cel='listrada', t=0.62):
    """a camisa pregada na parede (o meio em x, a gola em z)"""
    y = -0.05; F = [(-.26, -1), (.26, -1), (.27, -.38), (.5, -.52), (.62, -.28), (.3, 0), (.12, 0), (0, -.09), (-.12, 0), (-.3, 0), (-.62, -.28), (-.5, -.52), (-.27, -.38)]
    for idx in ((0, 1, 2, 12), (12, 2, 5, 6), (12, 6, 7, 8), (12, 8, 9), (2, 3, 4, 5), (12, 9, 10, 11)):
        pts = [F[i] for i in idx]
        Q.K.face([Q.p(x + a * t, y, z + b * t) for a, b in pts], M['panos'], uv=[uv(cel, (a + .62) / 1.24, 1 + b) for a, b in pts])

def bandeirinhas(K, M, a, b, cai=0.5, passo=0.42):
    """o cordão de bandeirinha entre dois pontos, uma de cada cor"""
    comp = math.dist(a, b); n = max(3, int(comp / passo)); dx, dy = (b[0] - a[0]) / comp, (b[1] - a[1]) / comp
    def p(t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - cai * 4 * t * (1 - t))
    for i in range(6): K.tubo(p(i / 6), p((i + 1) / 6), 0.008, M['fio'], 3)
    for i in range(n):
        q = p((i + 0.5) / n); c = 'cor1' if i % 2 else 'cor2'; m = 0.13
        K.face([(q[0] - dx * m, q[1] - dy * m, q[2]), (q[0] + dx * m, q[1] + dy * m, q[2]), (q[0], q[1], q[2] - 0.3)], M['panos'], uv=[uv(c, .2, .8), uv(c, .8, .8), uv(c, .5, .2)])

def surdo(K, M, x, y, z, r=0.34, h=0.6):
    """o surdo da bateria, em pé no chão"""
    K.cilindro(x, y, z, r, h, M['torcida1'], lados=14)
    for a in (0.0, h - 0.06): K.cilindro(x, y, z + a, r + 0.02, 0.06, M['torcida2'], lados=14)
    K.cilindro(x, y, z + h, r - 0.02, 0.012, M['branco'], lados=14)

def bambus(K, M, x, y, z, n=4, rumo=(-1, 0), comp=3.2):
    """os bambus com a bandeira enrolada, encostados na parede do lado de `rumo`"""
    for i in range(n):
        ox, oy = -rumo[1] * 0.13 * i, rumo[0] * 0.13 * i; topo = (x + ox + rumo[0] * 0.55, y + oy + rumo[1] * 0.55, z + comp - 0.12 * (i % 3) - 0.3)
        p = (x + ox, y + oy, z); K.tubo(p, topo, 0.02, M['madeira'], 5)
        m = lambda t: tuple(p[k] + (topo[k] - p[k]) * t for k in range(3))
        K.tubo(m(0.5), m(0.93), 0.065, M['torcida1' if i % 2 else 'torcida2'], 6)

def trofeus(Q, M, x, z, n=5, passo=0.36):
    Q.caixa(x, -0.13, z, n * passo + 0.1, 0.24, 0.035, M['madeira'])
    for i in range(n):
        a = x + (i - (n - 1) / 2) * passo; h = 0.2 + 0.07 * ((i * 2) % 3)
        Q.cilindro(a, -0.13, z + 0.035, 0.06, 0.05, M['escuro'], lados=8); Q.cilindro(a, -0.13, z + 0.085, 0.018, h * 0.4, M['ouro'], lados=6)
        Q.cilindro(a, -0.13, z + 0.085 + h * 0.4, 0.03, h * 0.6, M['ouro'], lados=8, r2=0.08)

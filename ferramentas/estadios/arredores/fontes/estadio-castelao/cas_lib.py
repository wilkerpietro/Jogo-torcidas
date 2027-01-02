"""O Castelão, no quadro do mapa (rumo 185), lido no satélite de 7 cm. As medidas aqui são quase todas pontos (u, v) direto do satélite: as avenidas são
curvas e largas, e a primeira fileira tem poucos prédios. `PR`: o pé dos muros do outro lado da Paulino Rocha, do norte pro sul (da esquerda pra
direita de quem olha as casas)."""
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'casas'))
from regua import *
LINHAS['PR'] = P("279,205 274,176 269,146 266,130 262,104 259,86 256,70 253,44 249,20 243,2 239,-16 234,-32 224,-56 222,-72 208,-98 198,-113 184,-135 172,-146 157,-164 143,-182 116,-213")
Q = lambda t: [list(p) for p in P(t)]
_n = [3000]
def sy(l, q):
    """o ponto (u, v) na régua (s, y) da linha `l`"""
    L = LINHAS[l]; a = 0.0; m = None
    for p, r in zip(L, L[1:]):
        d = math.dist(p, r); tx, ty = (r[0] - p[0]) / d, (r[1] - p[1]) / d; x, y = q[0] - p[0], q[1] - p[1]; s = x * tx + y * ty; c = max(0, min(d, s)); k = math.hypot(x - tx * c, y - ty * c)
        if m is None or k < m[0] - 1e-6: m = (k, a + s, -x * ty + y * tx)
        a += d
    return [round(m[1], 2), round(m[2], 2)]
def predio(n, nota, pts, telhado, cores=None, andares=1, h=None, janelas=(), **k):
    """um prédio pelos cantos do telhado: a frente é o lado do primeiro pro segundo ponto (da esquerda pra direita de quem está na rua)"""
    q = P(pts); a, b = q[0], q[1]; d = math.dist(a, b); l = 'p%s' % n; LINHAS[l] = [a, b]; tx, ty = (b[0] - a[0]) / d, (b[1] - a[1]) / d
    xy = [[round((p[0] - a[0]) * tx + (p[1] - a[1]) * ty, 2), round(-(p[0] - a[0]) * ty + (p[1] - a[1]) * tx, 2)] for p in q]
    F = dict(contorno_xy=xy, andares=andares, telhado=telhado); F.update({'niveis': N(*h)} if isinstance(h, (list, tuple)) else {'h': h or 3.3 * andares}); F.update(k.pop('formato', {}))
    casa(n, l, 0, d, nota, F, cores or {}, janelas, **k)
def beira(tipo, topo, cor, pts, itens=(), **k):
    """um muro, uma grade ou um guarda-corpo pelos pontos (u, v), com a rua à DIREITA de quem anda por ele"""
    q = P(pts) if isinstance(pts, str) else pts
    for i, (a, b) in enumerate(zip(q, q[1:])):
        d = math.dist(a, b)
        if d < .3: continue
        l = 'b%d' % _n[0]; LINHAS[l] = [a, b]; g = tipo.startswith('='); pc = (G if g else M)(tipo.lstrip('='), 0, round(d, 2), topo, cor, **k)
        casa(_n[0], l, 0, d, 'beira', dict(corpo=[[0, d, 0, 1]], vazio=True, telhado=laje(0)), {}, [], [], [] if g else [pc], [pc] if g else [], list(itens) if i == 0 else [], auto=False); _n[0] += 1
CENTRO = (25.0, -262.0)
def arco(r, g0, g1, passo=6):
    """pontos da rotatória no raio r, do ângulo g0 ao g1 (graus, anti-horário)"""
    n = max(2, int(abs(g1 - g0) / passo) + 1); return [[round(CENTRO[0] + r * math.cos(math.radians(g0 + (g1 - g0) * i / (n - 1))), 2), round(CENTRO[1] + r * math.sin(math.radians(g0 + (g1 - g0) * i / (n - 1))), 2)] for i in range(n)]

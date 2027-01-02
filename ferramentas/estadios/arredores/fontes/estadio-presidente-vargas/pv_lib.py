"""As ruas em volta do Presidente Vargas, no quadro do mapa. Cada rua tem o EIXO (maiúscula: y conta do meio do asfalto, como nas tiras do
satélite) e a LINHA DOS MUROS (minúscula: y = 0 no pé do muro), com o mesmo `s` nas duas, da esquerda pra direita de quem olha as casas.
  MD/md  Marechal Deodoro, o lado das casas       MN/mn  a mesma, o lado do ginásio e do estádio
  CS/cs  Costa Sousa, o lado das casas e do condomínio (a cauda da visitante)      CN/cn  a mesma, o lado do estádio
  PN/pn  Paulino Nogueira, o lado do instituto federal      PS/ps  a mesma, o lado do estádio"""
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'casas'))
from regua import *
import regua
_md = "40,-174 -14,-127 -25,-119 -43,-103 -47,-100 -65,-84 -106,-49 -130,-27 -165,2 -190,24"; _cs = "214,30 134,-26 121,-34 16,-107 -14,-127"; _pn = "-190,-7 -170,6 -158,14 -43,87 48,146"
_vira = lambda t: ' '.join(reversed(t.split()))
LINHAS.update(MD=P(_md), MN=P(_vira(_md)), CS=P(_cs), CN=P(_vira(_cs)), PN=P(_pn), PS=P(_vira(_pn)))
MUROS = {'md': ('MD', "0:5.6 45:5.6 55:5.8 63:5.7 68:5.3 78:4.9 97:4.9 104:5.1 110:5.4 122:5.5 148:5.3 168:5.5 185:5.8 205:5.9 219:6.2 230:6.3 256:5.8 265:5.5 303:5.5"),
         'cs': ('CS', "0:6 90:5.9 115:6 130:6.2 155:6.1 175:6 215:5.9 250:5.9 276:5.9"), 'cn': ('CN', "0:6 100:5.6 160:6.4 180:6.7 200:7 210:6.6 230:6.4 276:6.2"),
         'pn': ('PN', "0:6 28:5.2 57:4.8 75:4.9 95:5.1 112:5.1 118:5.6 126:5.6 132:5.2 145:5.5 194:5.5 282:5.6"), 'ps': ('PS', "0:5.2 50:5.1 76:5.1 86:5.2 120:6.7 190:5 236:5 282:5"), 'mn': ('MN', "0:6 85:6 218:5.8")}
def _y(t, s):
    q = [tuple(map(float, x.split(':'))) for x in t.split()]
    for (a, ya), (b, yb) in zip(q, q[1:]):
        if s <= b: return ya + (yb - ya) * max(0, (s - a)) / (b - a)
    return q[-1][1]
def muro(l, s): return _y(MUROS[l][1], s)
for _k, (_e, _t) in MUROS.items():
    _c = sum(math.dist(a, b) for a, b in zip(LINHAS[_e], LINHAS[_e][1:])); LINHAS[_k] = [tuple(em(_e, s, _y(_t, s))) for s in [i * 5 for i in range(int(_c // 5) + 1)] + [_c]]
def sy(l, q):
    """o ponto (u, v) do mapa na régua (s, y do muro) da linha `l`"""
    e = MUROS[l][0]; L = LINHAS[e]; a = 0.0; m = None
    for p, r in zip(L, L[1:]):
        d = math.dist(p, r); tx, ty = (r[0] - p[0]) / d, (r[1] - p[1]) / d; x, y = q[0] - p[0], q[1] - p[1]; s = x * tx + y * ty; c = max(0, min(d, s)); k = math.hypot(x - tx * c, y - ty * c)
        if m is None or k < m[0] - 1e-6: m = (k, a + s, -x * ty + y * tx)
        a += d
    return [round(m[1], 2), round(m[2] - muro(l, m[1]), 2)]
def lote(n, l, nota, pts, telhado, cores=None, s=None, andares=1, h=None, mapa=False, **k):
    """a casa pelo contorno do telhado: `pts` em "s,y s,y ..." com o y do EIXO (o que se lê na tira), ou no (u, v) do mapa (`mapa=True`)"""
    q = [sy(l, p) if mapa else [p[0], round(p[1] - muro(l, p[0]), 2)] for p in P(pts)]; a = min(p[0] for p in q); b = max(p[0] for p in q)
    if s: a, b = min(a, s[0]), max(b, s[1])
    F = dict(contorno_xy=q, andares=andares, telhado=telhado); F.update({'niveis': N(*h)} if isinstance(h, (list, tuple)) else {'h': h or 3.3 * andares}); F.update(k.pop('formato', {}))
    casa(n, l, a, b, nota, F, cores or {}, **k)
def vazio(n, l, s0, s1, nota, **k): casa(n, l, s0, s1, nota, dict(corpo=[[s0, s1, 0, 8]], vazio=True, telhado=laje(0)), {}, **k)
# ---- os desenhos que se repetem ----
PX = lambda x, w=2.4, z=.4, h=1.3, **k: NM('grafite', x, z, w=w, h=h, y=k.pop('y', -.03), **k)      # (a pichação no muro)
PG = lambda x, w=4, z=.3, h=1.6, **k: NM('painel_grafite', x, z, w=w, h=h, y=k.pop('y', -.03), **k)  # (o muro pintado: desenho nosso)
def fila(t, xs, w, z0, z1, **k): return [J(t, x, x + w, z0, z1, **k) for x in xs]

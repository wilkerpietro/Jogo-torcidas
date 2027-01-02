"""o que as fontes do chão das ruas repetem: pontos em texto, linha arredondada, linha paralela, calçada, pista, tinta, árvore e poste"""
import json, math, sys
P = lambda t: [[float(x) for x in p.split(',')] for p in t.split()] if isinstance(t, str) else t
def liso(pts, k=1):
    pts = P(pts)
    for _ in range(k):
        n = [pts[0]]
        for a, b in zip(pts, pts[1:]): n += [[a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]]
        pts = n + [pts[-1]]
    return [[round(x, 1), round(y, 1)] for x, y in pts]
def desl(pts, d):
    """a linha paralela, `d` metros à esquerda"""
    pts = P(pts); return [[round(p[0] - d * (b[1] - a[1]) / (math.dist(a, b) or 1), 2), round(p[1] + d * (b[0] - a[0]) / (math.dist(a, b) or 1), 2)] for i, p in enumerate(pts) for a, b in [(pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)])]]
CC, CL = '#a59f94', '#b7b0a4'
T = lambda piso, ate=None, **k: dict({'piso': piso}, **({'ate': ate} if ate is not None else {}), **k)
calcada = lambda nome, fio, tr=None, **k: dict({'nome': nome, 'fio': P(fio), 'trechos': tr or [T('cimento_velho', cor=CC, mato=.2)]}, **k)
I = lambda t, p, **k: dict(t=t, u=p[0], v=p[1], **k)
R = lambda e, w, **k: dict({'eixo': P(e), 'larg': w}, **k)
tr = lambda pts, cor=None: dict({'t': 'tracejada_branca', 'pts': P(pts), 'w': .13, 'traco': 3, 'vao': 5}, **({'cor': cor} if cor else {}))
ln = lambda pts, w=.13, cor=None: dict({'t': 'branca', 'pts': P(pts), 'w': w}, **({'cor': cor} if cor else {}))
def fx(a, b, n, larg, w=.42):
    """a faixa de pedestre: atravessa de `a` a `b`, com `n` barras no sentido da rua"""
    p, q = P(a)[0], P(b)[0]; d = math.dist(p, q); return {'t': 'faixa_pedestre', 'de': p, 'ate': q, 'n': n, 'larg': larg, 'w': w, 'barra': [round((q[1] - p[1]) / d, 3), round(-(q[0] - p[0]) / d, 3)]}
zebra = lambda pol, giro=60, passo=1.7, w=.35: {'t': 'zebrado', 'pol': P(pol), 'giro': giro, 'passo': passo, 'w': w}
canteiro = lambda pol, piso='grama', cor='#6d8a4c', fio='cimento', k=0: {'pol': (liso(P(pol) + P(pol)[:1], k)[:-1] if k else P(pol)), 'piso': piso, 'cor': cor, 'cor_fio': fio}
def fita(e, w, a=0, b=None): e = P(e)[a:b]; return desl(e, w / 2) + desl(e, -w / 2)[::-1]
def arvores(itens, pts, de='oiti', h=8, w=8, **k):      # (copa, torto, rala, troncos: os da planta)
    for i, p in enumerate(P(pts)): itens.append(I('planta', p, de=de, h=round(h * (.84 + .08 * ((i * 7) % 5)), 1), w=round(w * (.84 + .08 * ((i * 3) % 5)), 1), na_rua=True, **k))
def postes(itens, e, passo=30, t='poste_luz', h=8.6, ini=10):
    """um poste a cada `passo` metros da linha"""
    e = P(e); falta = ini
    for a, b in zip(e, e[1:]):
        d = math.dist(a, b); s = falta
        while s <= d: itens.append(I(t, [round(a[0] + (b[0] - a[0]) * s / d, 2), round(a[1] + (b[1] - a[1]) * s / d, 2)], h=h, **({'na_rua': True} if t == 'poste_metal' else {}))); s += passo
        falta = s - d
def grava(sobre, ruas, calcadas, canteiros=(), pintura=(), itens=(), quintal='#8f897c', **k):
    S = dict({'sobre': sobre, 'cor_quintal': quintal, 'so_medidas': True, 'ruas': ruas, 'calcadas': list(calcadas), 'canteiros': list(canteiros), 'pintura': list(pintura), 'itens': list(itens), 'fios': []}, **k)
    json.dump(S, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print(len(S['calcadas']), 'calçadas,', len(S['pintura']), 'pinturas,', len(S['itens']), 'itens')
def faixa(eixo):
    """a leitura na faixa desenrolada (py `tira`): devolve f('s,y s,y ...'), que põe no mapa os pontos a `s` metros ao longo do eixo e `y` metros à esquerda dele"""
    e = P(eixo); L = [0.0]
    for p, q in zip(e, e[1:]): L.append(L[-1] + math.dist(p, q))
    def f(t):
        out = []
        for s, y in P(t):
            i = max(0, min(len(e) - 2, next((k for k in range(len(e) - 1) if s <= L[k + 1]), len(e) - 2))); T_ = [(e[i + 1][k] - e[i][k]) / (L[i + 1] - L[i]) for k in (0, 1)]; r = s - L[i]
            out.append([round(e[i][0] + T_[0] * r - T_[1] * y, 1), round(e[i][1] + T_[1] * r + T_[0] * y, 1)])
        return out
    return f

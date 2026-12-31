"""A RÉGUA DA RUA: as fichas das casas de um lado de rua escritas direto nas medidas lidas na FAIXA
(ferramentas/blender/casas_fotos.py faixa), tudo em metros:
  s   ao longo da linha do pé dos muros, da ponta ESQUERDA pra direita de quem está na rua olhando as casas
  y   pro fundo do terreno (0 = a linha; negativo = pra rua)
  z   do chão
Cada lado de rua é uma linha em LINHAS (a chave e os pontos u,v do quadro do mapa). `casa` passa pra planta de cada casa
(x = s − s0) e guarda em CASAS; `grava` escreve o arquivo que casas/gravar.py põe no repositório.

  import sys; sys.path.insert(0, '<repo>/ferramentas/estadios/casas'); from regua import *
  LINHAS['do'] = P("-32,-63.3 -40,-62.7 -50,-62")
  casa(99, 'do', 0, 12.6, "a casa creme da esquina", dict(corpo=[[5.4, 10.9, 0, 9.5]], andares=2, niveis=N(5, 5.2), telhado=quatro(24, .9)),
       dict(parede='#e3d6ba', telha='barro envelhecido'), [J('correr2', 6, 7.4, 1.2, 2.5)], [V('arbusto', 2, 1, 1.2, 1.4)],
       [M('liso', 0, 5, 1.2, 'branco')], [G('barras', 5, 8, 2.2, 'preto')], [NM('interfone', 4.6, 1.4)])
O exemplo inteiro, com o chão (fio, muro, trechos, itens): arredores/fontes/estadio-vila-belmiro/."""
import json, math
P = lambda t: [tuple(float(x) for x in p.split(',')) for p in t.split()]
LINHAS = {}
def em(l, s, y=0.0):
    """o ponto (u, v) da linha em s, y metros pro fundo do terreno (negativo: pra rua)"""
    L = LINHAS[l]; a = 0.0
    for i, (p, q) in enumerate(zip(L, L[1:])):
        d = math.dist(p, q)
        if s <= a + d or i == len(L) - 2:
            t = (s - a) / d; tx, ty = (q[0] - p[0]) / d, (q[1] - p[1]) / d; return [round(p[0] + (q[0] - p[0]) * t - ty * y, 2), round(p[1] + (q[1] - p[1]) * t + tx * y, 2)]
        a += d
CASAS = {}; XK = ('x', 'x0', 'x1', 'ate')
def _x(o, s0):
    if isinstance(o, dict):
        if o.get('lado') in ('esq', 'dir', 'fundo'): return dict(o)      # (a parede do lado conta da quina da frente)
        r = {}
        for k, v in o.items():
            if k in ('x', 'x0', 'x1', 'xm') and isinstance(v, (int, float)): r[k] = round(v - s0, 3)
            elif k == 'ate' and isinstance(v, (int, float)): r[k] = round(v - s0, 3)
            elif k == 'ate' and isinstance(v, (list, tuple)): r[k] = [round(v[0] - s0, 3), v[1]]
            elif k in ('vao', 'vazados', 'pilares', 'entra', 'volumes', 'niveis', 'corpo', 'xs') : r[k] = _x(v, s0)
            else: r[k] = v
        return r
    if isinstance(o, list): return [_x(i, s0) if isinstance(i, (dict, list)) else (round(i - s0, 3) if isinstance(i, (int, float)) else i) for i in o]
    return o
def sai(itens, cores, formato):
    """o letreiro ou a placa que cai em cima de uma faixa saliente (a testa da loja) vai pra frente dela, senão some lá dentro"""
    y0 = min([r[2] for r in formato.get('corpo', []) if isinstance(r, (list, tuple))] or [0]); R = []
    for q in itens:
        r = max([f.get('relevo', 0) for f in cores.get('faixas', []) if f['x0'] <= q.get('x', -1e9) <= f['x1'] and f['z0'] < q.get('z', 0) + q.get('h', 0) / 2 < f['z1']] or [0])
        if q.get('no') == 'casa' and q['t'] in ('letreiro', 'placa') and r > .05: q = dict(q, y=round(y0 - r - .05, 3)); q.pop('no')
        R.append(q)
    return R
def casa(n, l, s0, s1, nota, formato, cores, janelas=(), verde=(), muro=(), portoes=(), itens=(), fundo=None, **k):
    """formato: corpo em [s0, s1, y0, y1] ou {x0, x1, y0, y1, h...}, tudo na régua s"""
    F = dict(formato); co = []; itens = sai(itens, cores, F)
    for r in F.get('corpo', []): co.append([round(r[0] - s0, 3), round(r[1] - s0, 3), r[2], r[3]] if isinstance(r, (list, tuple)) else _x(r, s0))
    if co: F['corpo'] = co
    if F.get('contorno_xy'): F['contorno_xy'] = [[round(a - s0, 3), b] for a, b in F['contorno_xy']]
    for c in ('volumes', 'niveis'):
        if F.get(c): F[c] = _x(F[c], s0)
    ys = [r[3] if isinstance(r, list) else r['y1'] for r in co] or [p[1] for p in F.get('contorno_xy', [])] or [8]
    xs = [v for r in co for v in ((r[0], r[1]) if isinstance(r, list) else (r['x0'], r['x1']))] or [0, s1 - s0]; f = fundo or max(ys); a, b = min(xs + [0]), max(xs + [s1 - s0])
    c = {'nota': nota, 'regua': True, 'prumo': True, 'contorno_da': 'parede', 'auto': False, 'frente': [em(l, s0), em(l, s1)], 'contorno': [em(l, s0 + a), em(l, s0 + b), em(l, s0 + b, f), em(l, s0 + a, f)], 'formato': F}
    C = dict(cores); C['faixas'] = [_x(q, s0) for q in C.get('faixas', [])]
    if not C['faixas']: C.pop('faixas')
    c['cores'] = C; c['janelas'] = [_x(j, s0) for j in janelas]
    if verde: c['verde'] = [_x(j, s0) for j in verde]
    A = {q: [dict(_x(j, s0), **({} if q == 'itens' or 'b' in j else {'b': 0})) for j in v] for q, v in (('muro', muro), ('portoes', portoes), ('itens', itens)) if v}
    if A: c['acabamento'] = A
    if k.pop("est", None): c.pop("contorno_da", None); c["contorno_da"] = "parede"
    c.update(k); CASAS[str(n)] = c
def fora(*ns):
    for n in ns: CASAS[str(n)] = {'fora': True}
def fora_do_mapa(mapa, corte=.2):
    """tira os prédios do mapa (`mapa`: o .osm.mjs ou o .perto.mjs) que caem em cima das casas medidas: sem isso a casa do mapa aparece na frente da lida na foto. Quando há o mapa aproximado (.perto.mjs), é ele que o jogo usa"""
    import re, os
    perto = mapa.replace('.osm.mjs', '.perto.mjs'); mapa = perto if os.path.exists(perto) else mapa
    from shapely.geometry import Polygon
    from shapely.ops import unary_union
    d = json.loads(re.search(r'export default (\{.*?\});?\s*(?=\nexport|\Z)', open(mapa).read(), re.S).group(1)); U = unary_union([Polygon(c['contorno']).buffer(0) for c in CASAS.values() if c.get('contorno') and not c.get('fora')]); r = []
    for i, q in enumerate(d['predios']):
        g = Polygon(q['pts']).buffer(0) if len(q['pts']) > 3 else None
        if g is not None and g.area > 1 and str(q.get('id', i)) not in CASAS and g.intersection(U).area / g.area > corte: r.append(q.get('id', i))
    fora(*r); return r
def J(t, x0, x1, z0, z1, **k): return dict(t=t, x0=x0, x1=x1, z0=z0, z1=z1, **k)
def M(t, x0, x1, topo, cor, **k): return dict(t=t, x0=x0, x1=x1, topo=topo, cor=cor, y=k.pop('y', 0), **k)
def G(t, x0, x1, topo, cor, **k): return dict(t=t, x0=x0, x1=x1, topo=topo, cor=cor, y=k.pop('y', 0), **k)
def V(t, x, y, h, w, **k): return dict(t=t, x=x, y=y, h=h, w=w, **k)
def SB(t, x0, x1, y, h, w, **k): return dict(t=t, x0=x0, x1=x1, y=y, h=h, w=w, **k)
def FX(x0, x1, z0, z1, cor, **k): return dict(x0=x0, x1=x1, z0=z0, z1=z1, cor=cor, **k)
def NC(t, x, z, **k): return dict(t=t, no='casa', x=x, z=z, **k)
def NM(t, x, z, **k): return dict(t=t, x=x, z=z, y=k.pop('y', 0), **k)
def laje(p=.3): return {'forma': 'laje', 'peitoril': p}
PC = lambda c, t: round(math.tan(math.radians(c)) * 100) if t in ('ceramica', 'colonial') else round(c * 1.15)      # (em graus na ficha, medido na foto; o motor quer %)
def duas(c=28, b=.4, t='ceramica', cum='paralela', **k): return dict(forma='duas', cumeeira=cum, telha=t, caimento=PC(c, t), beiral=b, **k)
def quatro(c=28, b=.4, t='ceramica', **k): return dict(forma='quatro', telha=t, caimento=PC(c, t), beiral=b, **k)
def N(*h): return [{'h': x} if not isinstance(x, dict) else x for x in h]
def grava(arq): json.dump(CASAS, open(arq, 'w'), ensure_ascii=False); print(len(CASAS), 'casas em', arq)
def local(l, s0, s1, q):
    """o ponto (u, v) do mapa na régua (s, y) da corda de s0 a s1"""
    a, b = em(l, s0), em(l, s1); d = math.dist(a, b); tx, ty = (b[0] - a[0]) / d, (b[1] - a[1]) / d; x, y = q[0] - a[0], q[1] - a[1]; return [round(s0 + x * tx + y * ty, 2), round(-x * ty + y * tx, 2)]
def quina(n, *pts, **k):
    """o contorno da casa `n` pelos pontos (u, v) do MAPA, no lugar do retângulo (a casa de esquina enviesada)"""
    c = CASAS[str(n)]; a, b = c['frente']; d = math.dist(a, b); tx, ty = (b[0] - a[0]) / d, (b[1] - a[1]) / d; F = c['formato']; F.pop('corpo', None)
    F['contorno_xy'] = [[round((q[0] - a[0]) * tx + (q[1] - a[1]) * ty, 2), round(-(q[0] - a[0]) * ty + (q[1] - a[1]) * tx, 2)] for q in pts]; F.update(k)
    y = max(p[1] for p in F['contorno_xy']); x0, x1 = min([0] + [p[0] for p in F['contorno_xy']]), max([d] + [p[0] for p in F['contorno_xy']]); W = lambda x, y: [round(a[0] + tx * x - ty * y, 2), round(a[1] + ty * x + tx * y, 2)]
    c['contorno'] = [W(x0, 0), W(x1, 0), W(x1, y), W(x0, y)]
def fundo(n, y1, l=0, r=0):
    """a casa `n` até y1 no fundo, com as quinas de trás metidas l e r metros"""
    F = CASAS[str(n)]['formato']; c = F['corpo'][0]
    if not (l or r): c[3] = y1; return
    x0, x1, y0 = c[0], c[1], c[2]; F.pop('corpo'); F['contorno_xy'] = [[x0, y0], [x1, y0], [round(x1 - r, 2), y1], [round(x0 + l, 2), y1]]
# ---- o que toda ficha de rua usa (as fichas antigas têm a cópia delas, que vale por cima desta) ----
def lote(l, n, s0, s1, nota, x0, x1, y0, y1, telhado, cores, h, janelas=(), **k):
    """o lote de s0 a s1, com a casa de x0 a x1 e de y0 a y1; h: a altura, ou a de cada andar"""
    casa(n, l, s0, s1, nota, dict(corpo=[[x0, x1, y0, y1]], andares=len(h) if isinstance(h, (list, tuple)) else 1, telhado=telhado, **({'niveis': N(*h)} if isinstance(h, (list, tuple)) else {'h': h}), **k.pop('formato', {})), cores, janelas, **k)
def frente(l, n, s0, s1, nota, **k):
    """só o muro, os portões e o verde, sem casa"""
    casa(n, l, s0, s1, nota, dict(corpo=[[s0, s1, 0, 4]], vazio=True, telhado=laje(0)), {}, auto=False, **k)
def FB(cai='fundo', c=6, telha='fibro', **k): return dict(forma='uma', telha=telha, caimento=c, beiral=.1, cai=cai, **k)
def EM(p=.6): return dict(forma='embutido', peitoril=p)
def LT(x, z, w, h, cor='#f1efe6', **k): return NC('letreiro', x, z, w=w, h=h, cor=False, texto=cor, **k)
def LB(x, z, w, h, y, cor='#dcdcd6'): return NM('letreiro', x, z, w=w, h=h, cor=False, texto=cor, y=y)      # (letra grande pintada no muro: genérica)
def PL(x, z, w, h, cor, texto='#f1efe6'): return NC('placa', x, z, w=w, h=h, cor=cor, texto=texto)
def LISO(x, w, z, h, cor, y=-.03): return NM('placa', x, z, w=w, h=h, cor=cor, texto=cor, y=y)      # (mancha de tinta, sem letra)
def PX(x, w=2.4, z=.4, h=1.3, **k): return NM('grafite', x, z, w=w, h=h, y=k.pop('y', -.03), **k)
def PG(x, w=4, z=.3, h=1.6, **k): return NM('painel_grafite', x, z, w=w, h=h, y=k.pop('y', -.03), **k)
def jan(z, dz, *vs, t='correr2', **k): return [J(t, a, b, round(z, 2), round(z + dz, 2), **k) for a, b in vs]
def andar(z0, passo, n, *vs, dz=1.4, t='correr2', **k): return [J(t, a, b, round(z0 + passo * i, 2), round(z0 + passo * i + dz, 2), **k) for i in range(n) for a, b in vs]
def faixa(z0, passo, n, a, b, h, cor, relevo=.9): return [FX(a, b, round(z0 + passo * i, 2), round(z0 + passo * i + h, 2), cor, relevo=relevo) for i in range(n)]
def predio(l, n, s0, s1, nota, x0, x1, y0, y1, andares, cor, vaos, terreo=3.6, passo=2.85, faixas=(), extra=(), dz=1.4, **k):
    """prédio de andares iguais: `vaos` são as janelas de um andar"""
    lote(l, n, s0, s1, nota, x0, x1, y0, y1, laje(1.0), dict(parede=cor, lados=cor, telha='laje', manchas='leve', faixas=list(faixas)), [terreo] + [passo] * (andares - 1), andar(terreo + 1.0, passo, andares - 1, *vaos, dz=dz) + list(extra), **k)

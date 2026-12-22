"""A PLANTA DOS ARREDORES EM 3D, DE VERDADE (dono, 22/12/2026: "veja os projetos dos arredores que já tínhamos desenvolvido
pra aprimorar eles e transformar em cena 3d"; "as casas devem existir na posição a vida real [...] abandone seus conceitos
antigos").

Roda no python do sistema (numpy, PIL e shapely), antes do Blender. Junta:

  dados.json    o que a bancada tira com window.dadosArredores(id, 13): as ruas, os pisos (as marcas do dono), as cercas e
                áreas do mapa, os portões e os pontos do combate (spawns, entradas, PM, filas, fugas), em px de 13 por metro;
  pontos.mjs    arredores/<id>.pontos.mjs (osm_arredores.py): cada prédio do mapa com andares e altura, as árvores, os
                postes, os portões, os pontos de ônibus...;
  satelite.jpg  o satélite no quadro da ficha a 2 px/m (streetview.py): o telhado de cada prédio pela cor de cima;
  solido.json   o contorno do estádio que a ficha põe em pé (solidoDe, arredores_padrao.mjs).

e grava a planta da cena: o chão (asfalto, calçada, piso, verde, quintal), cada prédio (o contorno, a altura, o telhado), os
muros da frente dos terrenos, as cercas (com o vão dos portões), as árvores e os postes, e as três grades do jogo (onde se
anda, a altura de cada célula pra câmera, o piso), na célula de CEL px.

ONDE SE ANDA (a regra nova): na rua, na calçada, no piso marcado (a esplanada, o estacionamento) e no terreno aberto e
público (o quarteirão sem casa, o canteiro, a mata). Não se anda dentro de prédio, no terreno particular (o quarteirão com
casa: o quintal fica atrás do muro), através de cerca ou muro do mapa (menos no vão dos portões) nem dentro do estádio. No fim
confere, célula a célula, que cada bonde chega da saída dele até a entrada.

  python3 ferramentas/blender/arredores_planta.py dados.json pontos.mjs satelite.jpg solido.json planta.json [CEL=16]
"""
import json, sys, zlib
from collections import deque
import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import LineString, Point, Polygon, box, MultiPolygon
from shapely.ops import unary_union

if len(sys.argv) < 6 or not sys.argv[5].endswith('.json'):
    sys.exit(__doc__)
d = json.load(open(sys.argv[1]))
t = open(sys.argv[2]).read(); P = json.loads(t.split('export default ', 1)[1].strip().rstrip(';'))
SAT = np.asarray(Image.open(sys.argv[3]).convert('RGB'))
SOLIDO = Polygon(json.load(open(sys.argv[4]))).buffer(0)
SAIDA = sys.argv[5]
CEL = int(sys.argv[6]) if len(sys.argv) > 6 else 16
QD = q = d['quadro']; cu, cv, U, V = q.get('cu', 0), q.get('cv', 0), q['u'], q['v']
S = d['escala']; WA, HA = d['largura'], d['altura']
COLS, ROWS = WA // CEL, HA // CEL
QUADRO = box(cu - U, cv - V, cu + U, cv + V)
GRANDE = QUADRO.buffer(30, join_style='mitre')
calc = d['calcada']
px_uv = lambda x, y: (cu + (x - WA / 2) / S, cv - (y - HA / 2) / S)
log = lambda *a: print(*a, flush=True)


def faixa(pts, meia):
    if len(pts) < 2: return None
    return LineString(pts).buffer(meia, quad_segs=6, cap_style='round', join_style='round')


def soma(gs):
    gs = [g for g in gs if g is not None and not g.is_empty]
    return unary_union(gs) if gs else Polygon()


# ---------------- O CHÃO ----------------
A_PE = ('pedestrian', 'footway', 'steps', 'path')
ruas = d['ruas']
asfalto = soma(faixa(r['pts'], max(r['larg'] / 2, 3.0) if r['tipo'] == 'service' else r['larg'] / 2) for r in ruas
               if r['tipo'] not in A_PE and not r.get('tunel')).intersection(GRANDE)
calcada = soma(faixa(r['pts'], r['larg'] / 2 + calc) for r in ruas if r['tipo'] not in ('service',) + A_PE
               and not r.get('tunel')).difference(asfalto).intersection(GRANDE)
caminhos = soma(faixa(r['pts'], max(1.2, r['larg'] / 2)) for r in ruas if r['tipo'] in A_PE)
via = unary_union([asfalto, calcada])
piso = Polygon()
for p in d['pisos']:
    g = faixa(p['pts'], p['larg'] / 2) if p.get('larg') else (Polygon(p['pts']).buffer(0) if len(p['pts']) > 2 else None)
    if g is None or g.is_empty: continue
    piso = piso.difference(g) if p.get('tira') else piso.union(g)
piso = unary_union([piso, caminhos]).difference(via).intersection(GRANDE)
log('chão: asfalto %.0f m², calçada %.0f m², piso %.0f m²' % (asfalto.area, calcada.area, piso.area))

# ---------------- OS PRÉDIOS (do mapa, onde estão) ----------------
FORA = ('stadium', 'grandstand', 'roof', 'construction', 'ruins')


def num(x):
    try: return float(str(x).replace(',', '.').split()[0])
    except Exception: return None


def telhado(g):
    """a cor do telhado no satélite (a mediana dentro do contorno) e o tipo"""
    pts = [((u - (cu - U)) * 2, ((cv + V) - v) * 2) for u, v in g.exterior.coords]
    xs = [a for a, _ in pts]; ys = [b for _, b in pts]
    x0, x1 = int(max(0, min(xs))), int(min(SAT.shape[1] - 1, max(xs))); y0, y1 = int(max(0, min(ys))), int(min(SAT.shape[0] - 1, max(ys)))
    if x1 - x0 < 2 or y1 - y0 < 2: return None, None
    m = Image.new('L', (x1 - x0 + 1, y1 - y0 + 1), 0); ImageDraw.Draw(m).polygon([(a - x0, b - y0) for a, b in pts], fill=255)
    mk = np.asarray(m) > 0
    if mk.sum() < 6: return None, None
    r, gg, b = (float(x) for x in np.median(SAT[y0:y1 + 1, x0:x1 + 1][mk], axis=0))
    lum = (r + gg + b) / 3; sat = max(r, gg, b) - min(r, gg, b)
    k = 'laje' if lum > 200 and sat < 30 else 'fibro' if b > r + 12 else 'telha' if r > b + 25 and r >= gg else 'laje'
    return k, '#%02x%02x%02x' % (int(r), int(gg), int(b))


predios = []
for p in P['predios']:
    if p['tipo'] in FORA or len(p['pts']) < 3: continue
    g = Polygon(p['pts']).buffer(0)
    if g.is_empty or g.area < 6 or not GRANDE.intersects(g): continue
    if isinstance(g, MultiPolygon): g = max(g.geoms, key=lambda x: x.area)
    if SOLIDO.intersection(g).area > 0.4 * g.area: continue          # (é do estádio: o estádio vem da ficha)
    h = num(p.get('altura')); n = num(p.get('andares'))
    if h is None: h = (n or (4 if p['tipo'] in ('apartments', 'residential') and g.area > 250 else 1)) * 3.0 + 0.6
    if h < 2.6: h = 3.2
    k, cor = telhado(g)
    if k is None: k = 'telha' if h < 7 else 'laje'
    predios.append({'osm': p.get('osm'), 'tipo': p['tipo'], 'nome': p.get('nome', ''), 'altura': round(h, 1), 'andares': max(1, int(round(h / 3))),
                    'telhado': k, 'cor_telhado': cor, 'rua': p.get('rua', ''), 'uso': p.get('uso', ''), 'loja': p.get('loja', ''),
                    'g': g.simplify(0.15)})
log('prédios:', len(predios), '| telhados:', {k: sum(1 for p in predios if p['telhado'] == k) for k in ('laje', 'telha', 'fibro')})
casas = unary_union([p['g'] for p in predios])

# ---------------- OS QUARTEIRÕES: público ou particular ----------------
quarteiroes = GRANDE.difference(via.buffer(0.05))
particular, publico = [], []
for b in getattr(quarteiroes, 'geoms', [quarteiroes]):
    if b.area < 4: continue
    cobre = b.intersection(casas).area / b.area
    if b.intersects(SOLIDO) or cobre < 0.08: publico.append(b)
    else: particular.append(b)
particular = soma(particular).difference(piso)
log('quarteirões: %d particulares (%.0f m²), %d públicos' % (len(getattr(particular, 'geoms', [particular])), particular.area, len(publico)))

# ---------------- AS CERCAS, OS MUROS E O VÃO DOS PORTÕES ----------------
vaos = []
for pt in P['pontos']:
    if pt['k'] in ('portao', 'entrada', 'catraca', 'cancela'): vaos.append(Point(pt['p']).buffer(3.5))
for pr in d.get('portoes', []): vaos.append(Point(pr['u'], pr['v']).buffer(max(4, pr.get('larg', 6) / 2 + 1)))
cena = d['cena']
for e in cena['entradas']: vaos.append(Point(*px_uv(e['x'], e['y'])).buffer(5))
vaos = soma(vaos)
cercas = []
for a in d['areas']:
    if a['tipo'] in ('barrier=fence', 'barrier=wall') and len(a['pts']) > 1:
        l = LineString(a['pts']).difference(vaos)
        for s in getattr(l, 'geoms', [l]):
            if s.geom_type == 'LineString' and s.length > 1:
                cercas.append({'tipo': a['tipo'].split('=')[1], 'pts': [[round(x, 2), round(y, 2)] for x, y in s.coords]})
for g in d.get('grades', []):
    cercas.append({'tipo': 'grade', 'pts': [g['de'], g['ate']]})


def linhas(g, minimo=0.8, simp=0.05):
    out = []
    for l in getattr(g, 'geoms', [g]):
        if l.geom_type == 'LineString' and l.length >= minimo: out.append([[round(x, 2), round(y, 2)] for x, y in l.simplify(simp).coords])
        elif hasattr(l, 'geoms'): out += linhas(l, minimo, simp)
    return out


# o muro da frente dos terrenos: a borda do terreno particular que dá na rua, menos onde a parede da casa já está
muros = linhas(particular.boundary.intersection(via.buffer(0.6)).difference(casas.buffer(0.8)), 1.5, 0.1)
piscinas = soma(Polygon(a['pts']).buffer(0) for a in d['areas'] if a['tipo'] == 'leisure=swimming_pool' and len(a['pts']) > 2)
VERDE = ('landuse=grass', 'leisure=garden', 'leisure=park', 'natural=wood', 'leisure=pitch', 'landuse=meadow', 'natural=scrub')
verde = soma(Polygon(a['pts']).buffer(0) for a in d['areas'] if a['tipo'] in VERDE and len(a['pts']) > 2).difference(via).difference(piso)

# ---------------- O QUE SE ANDA ----------------
bloq = unary_union([casas.buffer(0.15), particular, soma(LineString(c['pts']).buffer(0.3) for c in cercas),
                    soma(LineString(m).buffer(0.2) for m in muros), SOLIDO, piscinas])
anda_g = QUADRO.difference(bloq)


# ---------------- AS GRADES (CEL px) ----------------
def pintar(img, g, valor):
    dr = ImageDraw.Draw(img)
    cel = lambda c: [((WA / 2 + (x - cu) * S) / CEL, (HA / 2 - (y - cv) * S) / CEL) for x, y in c]
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.is_empty: continue
        dr.polygon(cel(p.exterior.coords), fill=valor)
        for r in p.interiors: dr.polygon(cel(r.coords), fill=0)


img = Image.new('L', (COLS, ROWS), 0); pintar(img, anda_g, 1); anda = np.asarray(img).astype(np.uint8)
por_altura = {}
for p in predios: por_altura.setdefault(int(round(p['altura'] * 10)), []).append(p['g'])
img = Image.new('I', (COLS, ROWS), 0)
for h in sorted(por_altura): pintar(img, unary_union(por_altura[h]), h)
pintar(img, SOLIDO, 300)
pintar(img, unary_union([soma(LineString(m).buffer(0.6) for m in muros), soma(LineString(c['pts']).buffer(0.6) for c in cercas)]).difference(casas), 22)
alt = np.asarray(img).astype(np.int32)
img = Image.new('I', (COLS, ROWS), 0); pintar(img, calcada, 15); pisos = np.asarray(img).astype(np.int32)


# ---------------- CONFERE: cada bonde chega na entrada dele ----------------
def bfs(a, b):
    (c0, r0), (c1, r1) = a, b
    if not (0 <= r0 < ROWS and 0 <= c0 < COLS and anda[r0, c0]): return None
    vis = np.zeros(anda.shape, dtype=bool); vis[r0, c0] = True; fila = deque([(r0, c0, 0)])
    while fila:
        r, c, n = fila.popleft()
        if abs(r - r1) <= 2 and abs(c - c1) <= 2: return n
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            rr, cc = r + dr, c + dc
            if 0 <= rr < ROWS and 0 <= cc < COLS and anda[rr, cc] and not vis[rr, cc]:
                vis[rr, cc] = True; fila.append((rr, cc, n + 1))
    return None


def livre(x, y):
    """o ponto (px) cai na célula andável mais perto"""
    c, r = int(x / CEL), int(y / CEL)
    if 0 <= r < ROWS and 0 <= c < COLS and anda[r, c]: return x, y
    for raio in range(1, 40):
        for dr in range(-raio, raio + 1):
            for dc in ((-raio, raio) if abs(dr) != raio else range(-raio, raio + 1)):
                rr, cc = r + dr, c + dc
                if 0 <= rr < ROWS and 0 <= cc < COLS and anda[rr, cc]: return (cc + 0.5) * CEL, (rr + 0.5) * CEL
    return x, y


for lista in ('spawns', 'entradas', 'pmPostos', 'fugas'):
    for m in cena.get(lista, []): m['x'], m['y'] = (round(v) for v in livre(m['x'], m['y']))
ent = {e['id']: e for e in cena['entradas']}
conferencia = []
for sp in cena['spawns']:
    e = ent.get(sp.get('entrada'))
    if not e: continue
    n = bfs((int(sp['x'] / CEL), int(sp['y'] / CEL)), (int(e['x'] / CEL), int(e['y'] / CEL)))
    conferencia.append((sp['id'], e['id'], None if n is None else round(n * CEL / S)))
log('chega na entrada (m andados):', conferencia)


# ---------------- SAÍDA ----------------
def polis(g, minimo=0.5):
    out = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.area < minimo: continue
        p = p.simplify(0.05)
        out.append({'fora': [[round(x, 2), round(y, 2)] for x, y in p.exterior.coords[:-1]],
                    'furos': [[[round(x, 2), round(y, 2)] for x, y in r.coords[:-1]] for r in p.interiors if Polygon(r).area > 0.3]})
    return out


def rle(arr):
    out = []
    for r in range(arr.shape[0]):
        row = arr[r]; mud = np.nonzero(np.diff(row))[0] + 1; ini = np.concatenate([[0], mud]); fim = np.concatenate([mud, [len(row)]])
        out.append(','.join(f'{int(row[a])}*{b - a}' if b - a > 1 else str(int(row[a])) for a, b in zip(ini, fim)))
    return ';'.join(out)


def mascara(arr):
    """o formato do jogo: corridas alternadas, começando pelo 0 (não anda)"""
    out = []
    for r in range(arr.shape[0]):
        row = arr[r]; mud = np.nonzero(np.diff(row))[0] + 1; ini = np.concatenate([[0], mud]); fim = np.concatenate([mud, [len(row)]])
        runs = ([0] if row[0] != 0 else []) + [int(b - a) for a, b in zip(ini, fim)]
        out.append(','.join(map(str, runs)))
    return ';'.join(out)


meiofio = asfalto.boundary.intersection(calcada.buffer(0.3))
pontos = []
for pt in P['pontos']:
    if pt['k'] in ('arvore', 'poste_luz', 'semaforo', 'ponto_onibus', 'banco', 'lixeira', 'hidrante', 'orelhao', 'placa_pare', 'placa', 'outdoor'):
        g = Point(pt['p'])
        if not GRANDE.contains(g) or casas.contains(g) or SOLIDO.contains(g): continue
        if pt['k'] == 'arvore' and asfalto.contains(g): continue
        pontos.append({'k': pt['k'], 'p': pt['p']})
# ---------------- O DETALHE DAS RUAS (o que o Street View mostra) ----------------
# (dono, 22/12/2026: "Lembre-se de redesenhar as ruas do Castelão com o detalhismo que você tirou das fotos do street view")
AVENIDA = ('trunk', 'primary', 'secondary', 'tertiary')
# a calçada de avenida é de bloquete vermelho (a ciclovia e o passeio da Paulino Rocha, da Alberto Craveiro); a de rua de casa, cimento
calc_av = soma(faixa(r['pts'], r['larg'] / 2 + calc) for r in ruas if r['tipo'] in AVENIDA and not r.get('tunel')).difference(asfalto).intersection(calcada)
calc_rua = calcada.difference(calc_av)
# o muro: a rua fica à direita de quem anda pela linha (a fachada do muro olha pra −y do quadro do pedaço, como as casas)
def pela_direita(m):
    l = LineString(m)
    if l.length < 0.5: return m
    meio = l.interpolate(0.5, normalized=True); a = l.interpolate(max(0, l.length / 2 - 0.3)); b = l.interpolate(min(l.length, l.length / 2 + 0.3))
    dx, dy = b.x - a.x, b.y - a.y; n = (dx * dx + dy * dy) ** 0.5 or 1
    dir_ = Point(meio.x + dy / n * 1.2, meio.y - dx / n * 1.2)
    return m if via.contains(dir_) else m[::-1]
muros = [pela_direita(m) for m in muros]
# cada cerca: a grade alta do estádio (perto dele) ou o guarda-corpo de madeira dos terrenos vazios da avenida
perto_est = SOLIDO.buffer(70)
for c in cercas:
    if c['tipo'] == 'fence': c['tipo'] = 'grade_estadio' if LineString(c['pts']).intersects(perto_est) else 'guarda_corpo'
# a faixa de pedestre: o rumo e a largura da rua mais perto
def rua_perto(pt, so=None):
    melhor = None
    for r in ruas:
        if len(r['pts']) < 2 or r.get('tunel') or (so and r['tipo'] not in so): continue
        l = LineString(r['pts']); dd = l.distance(pt)
        if melhor is None or dd < melhor[0]: melhor = (dd, r, l)
    return melhor
faixas, palmeiras, arvores = [], [], []
for pt in P['pontos']:
    g = Point(pt['p'])
    if not GRANDE.contains(g): continue
    if pt['k'] == 'faixa':
        m = rua_perto(g)
        if not m or m[0] > 6: continue
        _, r, l = m; t = l.project(g); a = l.interpolate(max(0, t - 0.5)); b = l.interpolate(min(l.length, t + 0.5))
        import math as _m
        faixas.append({'p': [round(g.x, 2), round(g.y, 2)], 'rumo': round(_m.atan2(b.y - a.y, b.x - a.x), 3), 'larg': r['larg']})
# a árvore no canteiro do meio da avenida é coqueiro (a rotatória, o canteiro da Paulino Rocha); as outras, castanhola e oiti
canteiro = soma(faixa(r['pts'], r['larg'] / 2 + 7) for r in ruas if r['tipo'] in ('trunk', 'primary')).difference(calcada).difference(piso)
for pt in pontos:
    if pt['k'] == 'arvore' and canteiro.contains(Point(pt['p'])): pt['k'] = 'palmeira'
# os postes de rede do mapa e, onde a rua de casa não tem nenhum, um a cada 32 m na calçada (o lado da rua troca a cada quarteirão)
rede = [Point(pt['p']) for pt in P['pontos'] if pt['k'] == 'poste_rede' and QUADRO.contains(Point(pt['p']))]
for r in ruas:
    if r['tipo'] not in ('residential', 'living_street', 'tertiary', 'unclassified') or len(r['pts']) < 2 or r.get('tunel'): continue
    l = LineString(r['pts']).intersection(QUADRO)
    for s in getattr(l, 'geoms', [l]):
        if s.geom_type != 'LineString' or s.length < 20: continue
        if sum(1 for q in rede if s.distance(q) < r['larg'] / 2 + 4) >= s.length / 45: continue
        lado = 1 if (zlib.crc32(r.get('nome', '').encode()) & 1) else -1; pos = 6.0
        while pos < s.length - 4:
            a = s.interpolate(pos - 0.5); b = s.interpolate(pos + 0.5); dx, dy = b.x - a.x, b.y - a.y; n = (dx * dx + dy * dy) ** 0.5 or 1
            off = r['larg'] / 2 + 0.45
            c0 = s.interpolate(pos); q = Point(c0.x - dy / n * off * lado, c0.y + dx / n * off * lado)
            if not casas.contains(q) and not any(q.distance(o) < 12 for o in rede): rede.append(q)
            pos += 32
# a fiação: cada poste de rede liga no mais perto da mesma rua (a corrente de postes), até 48 m
fios = []
rp = [(q, rua_perto(q)) for q in rede]
usados = set()
for i, (q, m) in enumerate(rp):
    viz = sorted(((q.distance(o), j) for j, (o, mo) in enumerate(rp) if j != i and mo and m and mo[1] is m[1]), key=lambda x: x[0])[:2]
    for dd, j in viz:
        if dd > 48 or (min(i, j), max(i, j)) in usados: continue
        usados.add((min(i, j), max(i, j))); fios.append([i, j])
postes_rede = [{'p': [round(q.x, 2), round(q.y, 2)], 'rumo': 0.0} for q in rede]
for k, (q, m) in enumerate(rp):
    if m:
        l = m[2]; t = l.project(q); c = l.interpolate(t); import math as _m
        postes_rede[k]['rumo'] = round(_m.atan2(c.y - q.y, c.x - q.x), 3)        # (a luminária aponta pra rua)
# a fachada de cada prédio: o contorno no sentido anti-horário e as paredes que dão pra rua (a 4 m da calçada ou do piso), onde
# entram a porta, a janela, o portão e a porta de enrolar; as de fundo ficam lisas
from shapely.geometry.polygon import orient
rua_ou_piso = unary_union([via, piso]).buffer(0.5)
for p in predios:
    g = orient(p['g'], 1.0); p['g'] = g
    cs = list(g.exterior.coords)[:-1]; fr = []
    for i in range(len(cs)):
        (x0, y0), (x1, y1) = cs[i], cs[(i + 1) % len(cs)]
        L = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
        if L < 2.2: continue
        nx, ny = (y1 - y0) / L, -(x1 - x0) / L
        if rua_ou_piso.contains(Point((x0 + x1) / 2 + nx * 4, (y0 + y1) / 2 + ny * 4)): fr.append(i)
    p['frente'] = fr
# O CHÃO DO SATÉLITE: o terreno aberto que o mapa não marca (o estacionamento, o gramado, o calçamento em volta do estádio)
# sai da cor do satélite, em quadrados de 2 m, com o filtro da maioria pra não sair sarapintado
blk = SAT[:SAT.shape[0] // 4 * 4, :SAT.shape[1] // 4 * 4].reshape(SAT.shape[0] // 4, 4, SAT.shape[1] // 4, 4, 3).mean(axis=(1, 3))
R_, G_, B_ = blk[..., 0], blk[..., 1], blk[..., 2]
lum = (R_ + G_ + B_) / 3; sat_ = blk.max(axis=2) - blk.min(axis=2)
cls = np.zeros(lum.shape, np.uint8)                                          # 0: areia batida
cls[(G_ > R_ + 3) & (G_ >= B_)] = 1                                          # 1: grama, mato
cls[(lum < 105) & (sat_ < 32) & (cls == 0)] = 2                              # 2: asfalto (o estacionamento)
cls[(lum > 150) & (sat_ < 30) & (cls == 0)] = 3                              # 3: concreto, calçamento
for _ in range(2):
    cont = np.zeros(cls.shape + (4,), np.int32)
    pad = np.pad(cls, 1, mode='edge')
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            sl = pad[1 + dy:1 + dy + cls.shape[0], 1 + dx:1 + dx + cls.shape[1]]
            for k in range(4): cont[..., k] += (sl == k)
    cls = cont.argmax(axis=2).astype(np.uint8)
livre_sat = QUADRO.difference(unary_union([via, piso, casas, particular, verde]))
sat_chao = {}
for k, nome in ((1, 'sat_grama'), (2, 'sat_asfalto'), (3, 'sat_concreto')):
    caixas = []
    for r in range(cls.shape[0]):
        row = cls[r] == k; c = 0
        while c < len(row):
            if row[c]:
                c0 = c
                while c < len(row) and row[c]: c += 1
                u0 = (cu - U) + c0 * 2; u1 = (cu - U) + c * 2; v1 = (cv + V) - r * 2; v0 = v1 - 2
                caixas.append(box(u0, v0, u1, v1))
            else: c += 1
    g = unary_union(caixas).buffer(0.6).buffer(-0.6).simplify(0.8).intersection(livre_sat) if caixas else Polygon()
    sat_chao[nome] = g
log('chão do satélite: grama %.0f m², asfalto %.0f m², concreto %.0f m²' % tuple(sat_chao[k].area for k in ('sat_grama', 'sat_asfalto', 'sat_concreto')))
# (as vias de serviço em volta do estádio são o calçamento de concreto da esplanada, não asfalto: o satélite mostra)
so_ruas = soma(faixa(r['pts'], r['larg'] / 2) for r in ruas if r['tipo'] not in ('service',) + A_PE and not r.get('tunel'))
esplanada_srv = asfalto.difference(so_ruas.buffer(0.2)).intersection(SOLIDO.buffer(160))
log('esplanada (vias de serviço perto do estádio): %.0f m²' % esplanada_srv.area)
log('fachadas pra rua:', sum(len(p['frente']) for p in predios), 'paredes em', sum(1 for p in predios if p['frente']), 'prédios')
log('detalhe: %d faixas, %d postes de rede (%d do mapa), %d vãos de fio' % (len(faixas), len(rede), sum(1 for pt in P['pontos'] if pt['k'] == 'poste_rede'), len(fios)))

saida = {
    'id': d['id'], 'nome': d['nome'], 'quadro': QD, 'escala': S, 'largura': WA, 'altura': HA, 'celula': CEL,
    'chao': {'asfalto': polis(asfalto.difference(esplanada_srv)), 'esplanada': polis(esplanada_srv), 'calcada': polis(calc_rua), 'calcada_av': polis(calc_av), 'piso': polis(piso), 'canteiro': polis(canteiro.intersection(GRANDE)),
             'verde': polis(verde.intersection(GRANDE)), **{k: polis(g, 3) for k, g in sat_chao.items()}, 'quintal': polis(particular.difference(casas).intersection(GRANDE), 2)},
    'meiofio': linhas(meiofio),
    'ruas': [{k: r[k] for k in ('nome', 'tipo', 'larg', 'pts', 'ponte', 'tunel') if k in r} for r in ruas],
    'faixas': faixas, 'postes_rede': postes_rede, 'fios': fios,
    'predios': [{k: v for k, v in p.items() if k != 'g'} | {'pts': [[round(x, 2), round(y, 2)] for x, y in p['g'].exterior.coords[:-1]]} for p in predios],
    'muros': muros, 'cercas': cercas, 'pontos': pontos, 'solido': [[round(x, 2), round(y, 2)] for x, y in SOLIDO.exterior.coords[:-1]],
    'portoes': d.get('portoes', []), 'filas': d.get('filas', []), 'pm': d.get('pm', []),
    'grades': {'mascara': mascara(anda), 'alturas': rle(alt), 'pisos': rle(pisos)},
    'cena': cena, 'conferencia': conferencia,
}
json.dump(saida, open(SAIDA, 'w'), ensure_ascii=False)
Image.fromarray((anda * 255).astype(np.uint8)).save(SAIDA.replace('.json', '_anda.png'))
log('grava', SAIDA, '| grade %d×%d (%.0f%% andável) | %.1f MB' % (COLS, ROWS, anda.mean() * 100, len(json.dumps(saida)) / 1e6))

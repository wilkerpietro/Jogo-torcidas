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
import json, sys, zlib, warnings
warnings.filterwarnings('ignore', category=DeprecationWarning)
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

# ---------------- PUXAR A CIDADE ATÉ O ESTÁDIO ----------------
# (dono, 22/12/2026: "Reduza o mapa do Castelão pro estádio ficar todo sem essa esplanada e a entrada do estádio ser toda na
# calçada"). Em cada rumo a partir do meio do estádio, a faixa entre a parede (+ a calçada de CALC_EST m) e o primeiro asfalto
# de rua de verdade some, e o que está além anda pra dentro esse tanto. O corte é suavizado entre rumos vizinhos (sem passar
# do que cada rumo tem), pra rua não quebrar. O prédio anda inteiro (não entorta); o ponto que cai na faixa sai.
import math
PUXAR = '--sem-puxar' not in sys.argv
CALC_EST = 6.0
from shapely.ops import transform as _transf
from shapely.geometry import LinearRing
centro = SOLIDO.centroid; CX, CY = centro.x, centro.y
NB = 720
anel_rua = so_ruas.intersection(QUADRO)
Rb = np.zeros(NB); Eb = np.zeros(NB)
for k in range(NB):
    a = 2 * math.pi * k / NB; dx, dy = math.cos(a), math.sin(a)
    raio = LineString([(CX, CY), (CX + dx * 2000, CY + dy * 2000)])
    ib = raio.intersection(SOLIDO.exterior)
    pts = [g for g in getattr(ib, 'geoms', [ib]) if g.geom_type == 'Point']
    Rb[k] = max(math.hypot(g.x - CX, g.y - CY) for g in pts) if pts else 0
    fora = LineString([(CX + dx * Rb[k], CY + dy * Rb[k]), (CX + dx * 2000, CY + dy * 2000)]).intersection(anel_rua)
    ds = []
    for g in getattr(fora, 'geoms', [fora]):
        if g.is_empty: continue
        for c in (g.coords if g.geom_type == 'LineString' else [(g.x, g.y)] if g.geom_type == 'Point' else []):
            ds.append(math.hypot(c[0] - CX, c[1] - CY))
    Eb[k] = (min(ds) - Rb[k]) if ds else 0.0
sh = np.clip(Eb - CALC_EST, 0, 220) if PUXAR else np.zeros(NB)
# (dono: "deixe de distorcer tanto as ruas, a rotatória não ficou esteticamente agradável": o corte muda devagar de um rumo
# pro outro — a rua só faz curva suave e a rotatória anda quase inteira; o que sobrar entre o estádio e a rua vira calçada)
import os as _os
ERO = int(float(_os.environ.get('PUXA_ERO', '25')) * NB / 360); SIG = float(_os.environ.get('PUXA_SIG', '14')) * NB / 360
bruto = sh.copy()
ero = np.array([sh[[(k + j) % NB for j in range(-ERO, ERO + 1)]].min() for k in range(NB)])
J = int(3 * SIG); ker = np.exp(-0.5 * (np.arange(-J, J + 1) / SIG) ** 2); ker /= ker.sum()
sh = np.array([sum(ero[(k + j) % NB] * ker[j + J] for j in range(-J, J + 1)) for k in range(NB)])
sobra = np.clip(bruto - sh, 0, None)
log('puxada: sobra entre o estádio e a rua — mediana %.0f m, 90%% até %.0f m' % (np.median(sobra), np.percentile(sobra, 90)))
log('puxada: corte de %.0f a %.0f m (média %.0f m)' % (sh.min(), sh.max(), sh.mean()))


def _bin(x, y):
    a = math.atan2(y - CY, x - CX) % (2 * math.pi); f = a / (2 * math.pi) * NB; k = int(f) % NB; t = f - int(f)
    return k, (k + 1) % NB, t


def polar(x, y):
    k0, k1, t = _bin(x, y)
    return Rb[k0] * (1 - t) + Rb[k1] * t + CALC_EST, sh[k0] * (1 - t) + sh[k1] * t


def na_faixa(x, y):
    ini, c = polar(x, y); r = math.hypot(x - CX, y - CY)
    return ini < r < ini + c - 0.01


def puxa(x, y, *z):
    ini, c = polar(x, y); r = math.hypot(x - CX, y - CY)
    if r <= ini or r == 0: return (x, y)
    r2 = ini if r < ini + c else r - c
    return (CX + (x - CX) * r2 / r, CY + (y - CY) * r2 / r)


angs = [2 * math.pi * k / NB for k in range(NB)]
faixa_corte = Polygon([(CX + math.cos(a) * (Rb[k] + CALC_EST + sh[k] + 0.02), CY + math.sin(a) * (Rb[k] + CALC_EST + sh[k] + 0.02)) for k, a in enumerate(angs)],
                      [[(CX + math.cos(a) * (Rb[k] + CALC_EST), CY + math.sin(a) * (Rb[k] + CALC_EST)) for k, a in enumerate(angs)]]).buffer(0)


def PG(g, passo=3.0):
    """o polígono ou a linha: tira a faixa, põe ponto a cada `passo` m (a puxada entorta de leve) e puxa"""
    if g is None or g.is_empty: return g
    g = g.difference(faixa_corte)
    if g.is_empty: return g
    return _transf(puxa, g.segmentize(passo)).buffer(0) if g.geom_type in ('Polygon', 'MultiPolygon', 'GeometryCollection') else _transf(puxa, g.segmentize(passo))


def PL(pts):
    """a linha (lista de pontos) puxada: os pedaços que sobram fora da faixa"""
    if len(pts) < 2: return []
    g = PG(LineString(pts))
    return [[[round(x, 2), round(y, 2)] for x, y in s_.coords] for s_ in getattr(g, 'geoms', [g]) if s_.geom_type == 'LineString' and len(s_.coords) > 1]


if PUXAR:
    asfalto, calc_av, calc_rua, piso, verde, canteiro, particular, esplanada_srv, so_ruas = \
        (PG(g) for g in (asfalto, calc_av, calc_rua, piso, verde, canteiro, particular, esplanada_srv, so_ruas))
    sat_chao = {k: PG(g) for k, g in sat_chao.items()}
    # (a calçada do estádio: da parede até a rua, onde ficam os portões)
    calc_est = SOLIDO.buffer(CALC_EST + 4).difference(SOLIDO).difference(asfalto).difference(calc_av)
    # (a sobra: o anel entre a calçada do estádio e o asfalto, rumo a rumo, também é calçada — a praça de cimento da frente)
    anel_sobra = Polygon([(CX + math.cos(a) * (Rb[k] + CALC_EST + sobra[k] + 2), CY + math.sin(a) * (Rb[k] + CALC_EST + sobra[k] + 2)) for k, a in enumerate(angs)]).buffer(0)
    calc_est = unary_union([calc_est, anel_sobra.difference(SOLIDO).difference(asfalto).difference(calc_av)])
    calc_rua = unary_union([calc_rua, calc_est])
    for k in list(sat_chao): sat_chao[k] = sat_chao[k].difference(calc_est)
    piso = piso.difference(calc_est); esplanada_srv = esplanada_srv.difference(calc_est)
    calcada = unary_union([calc_rua, calc_av]); via = unary_union([asfalto, calcada])
    # os prédios andam inteiros (o meio deles manda)
    novos = []
    for p in predios:
        c = p['g'].centroid
        if na_faixa(c.x, c.y): continue
        nx_, ny_ = puxa(c.x, c.y); p['g'] = _transf(lambda x, y, *z: (x + nx_ - c.x, y + ny_ - c.y), p['g'])
        if p['g'].intersects(SOLIDO.buffer(CALC_EST)): continue
        novos.append(p)
    log('prédios: %d → %d (os da esplanada saem)' % (len(predios), len(novos))); predios = novos
    casas = unary_union([p['g'] for p in predios])
    calc_rua = calc_rua.difference(casas.buffer(0.3)); calcada = unary_union([calc_rua, calc_av]); via = unary_union([asfalto, calcada])
    particular = particular.difference(calc_est)
    muros = [m2 for m in muros for m2 in PL(m)]
    cercas = [dict(c, pts=m2) for c in cercas for m2 in PL(c['pts'])]
    pontos = [dict(pt, p=[round(v, 2) for v in puxa(*pt['p'])]) for pt in pontos if not na_faixa(*pt['p'])]
    faixas = [dict(f, p=[round(v, 2) for v in puxa(*f['p'])]) for f in faixas if not na_faixa(*f['p'])]
    vivos = [i for i, pr in enumerate(postes_rede) if not na_faixa(*pr['p'])]; idx = {o: n for n, o in enumerate(vivos)}
    postes_rede = [dict(postes_rede[i], p=[round(v, 2) for v in puxa(*postes_rede[i]['p'])]) for i in vivos]
    fios = [[idx[a], idx[b]] for a, b in fios if a in idx and b in idx]
    ruas = [dict(r, pts=m2) for r in ruas for m2 in PL(r['pts'])]
    portoes = [dict(g, u=round(puxa(g['u'], g['v'])[0], 2), v=round(puxa(g['u'], g['v'])[1], 2)) for g in d.get('portoes', [])]
    filas_uv = [dict(f, pts=[list(puxa(*c)) for c in f['pts']]) for f in d.get('filas', [])]
    pm_uv = [list(puxa(*c)) for c in d.get('pm', [])]
    # o quadro novo: o maior retângulo que cabe na borda velha puxada (sem sobrar chão vazio)
    def lado(a, b, eixo, f):
        l = _transf(puxa, LineString([a, b]).segmentize(4.0)); return f(c[eixo] for c in l.coords)
    x0_, x1_, y0_, y1_ = cu - U, cu + U, cv - V, cv + V
    lado_l = lado((x0_, y0_), (x0_, y1_), 0, max); lado_r = lado((x1_, y0_), (x1_, y1_), 0, min)
    lado_b = lado((x0_, y0_), (x1_, y0_), 1, max); lado_t = lado((x0_, y1_), (x1_, y1_), 1, min)
    W_OLD = (U, V, cu, cv)
    cu_n, cv_n = round((lado_l + lado_r) / 2, 1), round((lado_b + lado_t) / 2, 1)
    U_n, V_n = math.floor((lado_r - lado_l) / 2), math.floor((lado_t - lado_b) / 2)
    log('quadro: %.0f × %.0f m → %.0f × %.0f m' % (2 * U, 2 * V, 2 * U_n, 2 * V_n))
    # (os px velhos do combate → u, v → puxa → px novos)
    px_velho = px_uv
    U, V, cu, cv = U_n, V_n, cu_n, cv_n
    QD = {'u': U, 'v': V, 'cu': cu, 'cv': cv}
    WA, HA = int(round(2 * U * S)), int(round(2 * V * S)); COLS, ROWS = WA // CEL, HA // CEL
    QUADRO = box(cu - U, cv - V, cu + U, cv + V); GRANDE = QUADRO.buffer(30, join_style='mitre')
    px_uv = lambda x, y: (cu + (x - WA / 2) / S, cv - (y - HA / 2) / S)
    uv_px = lambda u, v: (round(WA / 2 + (u - cu) * S), round(HA / 2 - (v - cv) * S))
    def mover_px(m, de=px_velho, esc=1.0):
        m = dict(m)
        if 'x' in m: m['x'], m['y'] = uv_px(*puxa(*de(m['x'], m['y'])))
        if isinstance(m.get('raio'), (int, float)): m['raio'] = round(m['raio'] * esc)
        if isinstance(m.get('prof'), (int, float)): m['prof'] = round(m['prof'] * esc)
        if 'pontos' in m: m['pontos'] = [list(uv_px(*puxa(*de(x, y)))) for x, y in m['pontos']]; m['espessura'] = round(m.get('espessura', 8) * esc)
        if 'de' in m: m['de'] = dict(zip('xy', uv_px(*puxa(*de(m['de']['x'], m['de']['y']))))); m['ate'] = dict(zip('xy', uv_px(*puxa(*de(m['ate']['x'], m['ate']['y']))))); m['espessura'] = round(m.get('espessura', 8) * esc)
        return m
    cena = {k: ([mover_px(m) for m in v] if isinstance(v, list) else {a: mover_px(b) for a, b in v.items()} if isinstance(v, dict) else v) for k, v in cena.items()}
else:
    portoes, filas_uv, pm_uv = d.get('portoes', []), d.get('filas', []), d.get('pm', [])
    uv_px = lambda u, v: (round(WA / 2 + (u - cu) * S), round(HA / 2 - (v - cv) * S))
    mover_px = lambda m, de=None, esc=1.0: m

# AS VARIAÇÕES DA CENA (quem é mandante muda os bondes, as entradas e as fugas): os marcadores da cena 2D de verdade
# (dados/arredores_cenas.js, a 3,49 px/m no quadro velho) vêm pro quadro novo a 13 px/m
variantes = {}
try:
    import subprocess, os as _os
    raiz = _os.path.dirname(_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))))
    js = subprocess.run(['node', '-e', "global.window={};eval(require('fs').readFileSync(process.argv[1],'utf8'));"
                         "const A=window.__ARREDORES,o={};for(const k in A) if(k.split('@')[0]===process.argv[2]) o[k]=A[k];"
                         "process.stdout.write(JSON.stringify(o, (k,v)=>['mascara','poligonos','imagem'].includes(k)?undefined:v))",
                         _os.path.join(raiz, 'cenario3d', 'dados', 'arredores_cenas.js'), d['id']], capture_output=True, text=True, timeout=60)
    AR = json.loads(js.stdout or '{}')
except Exception as e:
    AR = {}; log('sem as variações:', e)
for k, R in AR.items():
    e_ = S / R.get('escala', S); Wv, Hv = R['largura'], R['altura']; Uv, Vv = W_OLD[0] if PUXAR else U, W_OLD[1] if PUXAR else V
    cu0, cv0 = (W_OLD[2], W_OLD[3]) if PUXAR else (cu, cv)
    de = lambda x, y, Wv=Wv, Hv=Hv, er=R.get('escala', S): (cu0 + (x - Wv / 2) / er, cv0 - (y - Hv / 2) / er)
    mv = lambda m: mover_px(m, de, e_) if PUXAR else m
    variantes[k[len(d['id']):]] = {l: [mv(m) for m in R.get(l) or []] for l in ('spawns', 'entradas', 'fugas', 'pmPostos', 'filas', 'grades')}
    if isinstance(R.get('assentos'), dict): variantes[k[len(d['id']):]]['assentos'] = {a: mv(b) for a, b in R['assentos'].items()}
log('variações:', ', '.join(repr(k) for k in variantes))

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


img = Image.new('L', (COLS, ROWS), 0); pintar(img, anda_g, 1); anda = np.asarray(img).astype(np.uint8).copy()
# (só vale o chão ligado à rede de ruas: o bolsão fechado — o quintal sem saída, o canto entre a grade e o muro — não anda)
rot = np.zeros(anda.shape, np.int32); tams = [0]
for r0 in range(ROWS):
    for c0 in range(COLS):
        if not anda[r0, c0] or rot[r0, c0]: continue
        n = len(tams); tams.append(0); rot[r0, c0] = n; pilha = [(r0, c0)]
        while pilha:
            r, c = pilha.pop(); tams[n] += 1
            for rr, cc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= rr < ROWS and 0 <= cc < COLS and anda[rr, cc] and not rot[rr, cc]: rot[rr, cc] = n; pilha.append((rr, cc))
maior = int(np.argmax(tams)); anda = (rot == maior).astype(np.uint8)
log('chão andável: %d pedaços soltos fechados, fica o maior (%d células)' % (len(tams) - 2, tams[maior]))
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
    """o ponto (px) cai na célula andável mais perto (o que caiu fora do quadro volta pra beira: o bonde chega por ela)"""
    x = min(max(x, CEL * 1.5), WA - CEL * 1.5); y = min(max(y, CEL * 1.5), HA - CEL * 1.5)
    c, r = int(x / CEL), int(y / CEL)
    if 0 <= r < ROWS and 0 <= c < COLS and anda[r, c]: return x, y
    for raio in range(1, 160):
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
for nome_v, vv in variantes.items():
    for lista in ('spawns', 'entradas', 'pmPostos', 'fugas'):
        for m in vv.get(lista, []): m['x'], m['y'] = (round(v) for v in livre(m['x'], m['y']))
    ev = {e['id']: e for e in vv['entradas']}
    conf = [(sp['id'], None if not ev.get(sp.get('entrada')) else bfs((int(sp['x'] / CEL), int(sp['y'] / CEL)),
            (int(ev[sp['entrada']]['x'] / CEL), int(ev[sp['entrada']]['y'] / CEL)))) for sp in vv['spawns']]
    log('  variação %r:' % (nome_v or 'base'), [(a, None if n is None else round(n * CEL / S)) for a, n in conf])
meiofio = asfalto.boundary.intersection(calcada.buffer(0.3))

saida = {
    'id': d['id'], 'nome': d['nome'], 'quadro': QD, 'escala': S, 'largura': WA, 'altura': HA, 'celula': CEL,
    'chao': {'asfalto': polis(asfalto.difference(esplanada_srv)), 'esplanada': polis(esplanada_srv), 'calcada': polis(calc_rua), 'calcada_av': polis(calc_av), 'piso': polis(piso), 'canteiro': polis(canteiro.intersection(GRANDE)),
             'verde': polis(verde.intersection(GRANDE)), **{k: polis(g, 3) for k, g in sat_chao.items()}, 'quintal': polis(particular.difference(casas).intersection(GRANDE), 2)},
    'meiofio': linhas(meiofio),
    'ruas': [{k: r[k] for k in ('nome', 'tipo', 'larg', 'pts', 'ponte', 'tunel') if k in r} for r in ruas],
    'faixas': faixas, 'postes_rede': postes_rede, 'fios': fios,
    'predios': [{k: v for k, v in p.items() if k != 'g'} | {'pts': [[round(x, 2), round(y, 2)] for x, y in p['g'].exterior.coords[:-1]]} for p in predios],
    'muros': muros, 'cercas': cercas, 'pontos': pontos, 'solido': [[round(x, 2), round(y, 2)] for x, y in SOLIDO.exterior.coords[:-1]],
    'portoes': portoes, 'filas': filas_uv, 'pm': pm_uv, 'variantes': variantes,
    'grades': {'mascara': mascara(anda), 'alturas': rle(alt), 'pisos': rle(pisos)},
    'cena': cena, 'conferencia': conferencia,
}
json.dump(saida, open(SAIDA, 'w'), ensure_ascii=False)
Image.fromarray((anda * 255).astype(np.uint8)).save(SAIDA.replace('.json', '_anda.png'))
log('grava', SAIDA, '| grade %d×%d (%.0f%% andável) | %.1f MB' % (COLS, ROWS, anda.mean() * 100, len(json.dumps(saida)) / 1e6))

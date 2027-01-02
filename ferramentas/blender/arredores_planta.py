"""A PLANTA DOS ARREDORES EM 3D, DE VERDADE (dono, 22/12/2026: "veja os projetos dos arredores que já tínhamos desenvolvido
pra aprimorar eles e transformar em cena 3d"; "as casas devem existir na posição a vida real [...] abandone seus conceitos
antigos").

Roda no python do sistema (numpy, PIL e shapely), antes do Blender. Junta:

  dados.json    o que a bancada tira com window.dadosArredores(id, 13): as ruas, os pisos (as marcas do dono), as cercas e
                áreas do mapa, os portões e os pontos do combate (spawns, entradas, PM, filas, fugas), em px de 13 por metro;
  pontos.mjs    arredores/<id>.pontos.mjs (osm_arredores.py): cada prédio do mapa com andares e altura, as árvores, os
                postes, os portões, os pontos de ônibus...;
  satelite.jpg  o satélite no quadro da ficha a 2 px/m (streetview.py): o telhado de cada prédio pela cor de cima (no mapa de
                perto, o do levantamento, do tamanho da `meia` do mapa: os pedaços andam nele e ele é recortado no quadro;
                ou maior, com o satelite.json ao lado — U0, U1, V0, V1 e pxm 2 —, pro pedaço que anda de longe trazer o
                chão de lá);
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
# (o que este script faz de ESPECÍFICO do Castelão — puxar o noroeste, a rotatória, a trincheira, a ilha, o terreno baldio, o
# CFO — só vale pra ele; nos outros estádios fica o que é geral)
CASTELAO = d['id'] == 'estadio-castelao'
# (O TERRENO MURADO DO ESTÁDIO, quando a ficha dá — `arredores.terreno`, o Presidente Vargas: o contorno do mapa, murado em
# volta. Não se anda dentro dele; ele não conta como quarteirão: as casas do mesmo quarteirão são terreno particular)
TERRENO_P = Polygon(d['terreno']).buffer(0) if d.get('terreno') else None
CEL = int(sys.argv[6]) if len(sys.argv) > 6 else 16
QD = q = d['quadro']; cu, cv, U, V = q.get('cu', 0), q.get('cv', 0), q['u'], q['v']
S = d['escala']; WA, HA = d['largura'], d['altura']
COLS, ROWS = WA // CEL, HA // CEL
QUADRO = box(cu - U, cv - V, cu + U, cv + V)
GRANDE = QUADRO.buffer(30, join_style='mitre')
if CASTELAO and '--sem-puxar' not in sys.argv:       # (o pedaço do noroeste anda pro sudeste: o canto de cima dele vem de fora do quadro)
    GRANDE = unary_union([GRANDE, box(cu - U - 30, cv - V - 30, cu + U + 30, cv + V + 120)])
calc = d['calcada']
px_uv = lambda x, y: (cu + (x - WA / 2) / S, cv - (y - HA / 2) / S)
log = lambda *a: print(*a, flush=True)
# O QUARTEIRÃO REDUZIDO (o mapa de perto de aproximar_arredores.py — o Maracanã, dono, 23/12/2026): pedaços inteiros do bairro
# andaram até o estádio, e os dados da bancada trazem `pedacos` (o contorno de cada um no lugar de antes e quanto andou) e a
# `meia` do mapa. O satélite (o do levantamento, do tamanho da meia) e os pontos (as árvores, os postes) andam junto: o que é
# de um pedaço anda com ele, o que o pedaço cobriu quando chegou sai; depois o satélite é recortado no quadro. Os prédios vêm
# dos dados, já no lugar novo, cada um com a ficha da casa do Street View (`casa`). O mapa de perto sem pedaço nenhum (o
# Beira-Rio, que fica com o desenho de verdade — dono, 24/12/2026) vale do mesmo jeito: nada anda, e os prédios e o satélite
# recortado no quadro vêm igual
PEDACOS = d.get('pedacos') or []
PERTO = d.get('pedacos') is not None
if PERTO:
    from shapely import affinity as _af
    # (`camada`: onde dois pedaços chegam no mesmo lugar, o de camada mais alta — o canto que leva o cruzamento — fica por cima)
    _PG = [(Polygon(pc['poli']).buffer(0), tuple(pc['d']), pc.get('camada', 0)) for pc in PEDACOS]
    _CHEGOU = [(_af.translate(g, dx, dy), k) for g, (dx, dy), k in _PG]

    def anda_ponto(u, v):
        pt = Point(u, v)
        for g, (dx, dy), k in _PG:
            if g.contains(pt):
                q_ = Point(u + dx, v + dy)
                if any(k2 > k and c2.contains(q_) for c2, k2 in _CHEGOU): return None
                return (u + dx, v + dy)
        if any(g.contains(pt) for g, _ in _CHEGOU): return None
        return (u, v)
    _n0 = len(P['pontos']); _novos = []
    for pt in P['pontos']:
        q_ = anda_ponto(*pt['p'])
        if q_ is not None: _novos.append(dict(pt, p=[round(q_[0], 2), round(q_[1], 2)]))
    P['pontos'] = _novos
    MU, MV = d['meia']
    # (o canto de cima à esquerda do satélite: o da meia, ou o que o satelite.json ao lado diz, se ele cobre a meia)
    import os as _os
    _sj = _os.path.splitext(sys.argv[3])[0] + '.json'
    _sj = json.load(open(_sj)) if _os.path.exists(_sj) else None
    if _sj and _sj.get('pxm') == 2 and _sj['U0'] <= -MU and _sj['U1'] >= MU and _sj['V0'] <= -MV and _sj['V1'] >= MV:
        SU0, SV1 = _sj['U0'], _sj['V1']
    elif SAT.shape[:2] == (int(round(4 * MV)), int(round(4 * MU))):
        SU0, SV1 = -MU, MV
    else:
        SU0 = None
    if SU0 is not None:
        _sat = SAT.copy()
        for g, (dx, dy), _k in sorted(_PG, key=lambda x_: x_[2]):
            m_ = Image.new('L', (SAT.shape[1], SAT.shape[0]), 0)
            ImageDraw.Draw(m_).polygon([((x - SU0) * 2, (SV1 - y) * 2) for x, y in g.exterior.coords], fill=255)
            mk_ = np.asarray(m_) > 0; ys_, xs_ = np.nonzero(mk_)
            yd_, xd_ = ys_ - int(round(dy * 2)), xs_ + int(round(dx * 2))
            ok_ = (yd_ >= 0) & (yd_ < SAT.shape[0]) & (xd_ >= 0) & (xd_ < SAT.shape[1])
            _sat[yd_[ok_], xd_[ok_]] = SAT[ys_[ok_], xs_[ok_]]
        x0_, y0_ = int(round((cu - U - SU0) * 2)), int(round((SV1 - cv - V) * 2))
        SAT = np.ascontiguousarray(_sat[y0_:y0_ + int(round(4 * V)), x0_:x0_ + int(round(4 * U))])
    log('mapa de perto: %d pedaços; pontos %d → %d; satélite %s' % (len(PEDACOS), _n0, len(P['pontos']), SAT.shape[1::-1]))


def faixa(pts, meia):
    if len(pts) < 2: return None
    return LineString(pts).buffer(meia, quad_segs=6, cap_style='round', join_style='round')


def soma(gs):
    gs = [g for g in gs if g is not None and not g.is_empty]
    return unary_union(gs) if gs else Polygon()


# ---------------- O CHÃO ----------------
A_PE = ('pedestrian', 'footway', 'steps', 'path')
ruas = d['ruas']
# (dono, 22/12/2026: "Ficou errado a Alberto Craveiro, Paulino Rocha, pra terem dimensões e casas reais"; "Olhe direito pras
# fotos que tirou do street view pra deixar similar cada detalhe"). O mapa dava 14 m a cada pista. No Street View cada pista
# das duas avenidas tem 3 faixas (10,5 m); a Paulino Rocha, no trecho ao lado da trincheira do túnel (o sul, perto do
# estádio), tem 2 faixas de cada lado (7,5 m)
for r in ruas:
    n_ = r.get('nome') or ''
    if n_ in ('Avenida Alberto Craveiro', 'Avenida Deputado Paulino Rocha') and r['tipo'] in ('primary', 'trunk') and len(r['pts']) > 1:
        r['larg'] = 10.5; r['pistas'] = 3
        if n_.endswith('Rocha'):
            m_ = LineString(r['pts']).interpolate(0.5, normalized=True)
            if m_.y < -40 and m_.x < 235: r['larg'] = 7.5; r['pistas'] = 2; r['trincheira'] = True
# A ROTATÓRIA ARENA CASTELÃO MEDIDA NO SATÉLITE (dono, 22/12/2026, com 2 fotos de drone, 4 do Maps de cima, 2 do Street View
# e a da trincheira: "ajuste a rotatória ao lado do castelão. aprimore os arredores"). No satélite a ilha tem 51,2 m de raio
# e a pista do anel, 13 m com 3 faixas; o mapa dava o anel de 14 m no raio de 60 m (a ilha saía com 53 m). O anel vira o
# círculo de 57,7 m no meio da pista, no mesmo centro, e a ponta das ruas que chegam nele vem junto
import math as _mt
ROT_C, ROT_R, ROT_L = (25.0, -262.0), 57.7, 13.0
_anel_pts = [tuple(p_) for r in ruas if (r.get('nome') or '') == 'Rotatória do Castelão' for p_ in r['pts']]
for r in ruas if _anel_pts else []:
    anel_ = (r.get('nome') or '') == 'Rotatória do Castelão'
    if anel_: r['larg'] = ROT_L; r['pistas'] = 3
    novos_ = []
    for p_ in r['pts']:
        if anel_ or min(_mt.hypot(p_[0] - a_, p_[1] - b_) for a_, b_ in _anel_pts) < 0.6:
            dx_, dy_ = p_[0] - ROT_C[0], p_[1] - ROT_C[1]; dd_ = _mt.hypot(dx_, dy_) or 1.0
            p_ = [round(ROT_C[0] + dx_ / dd_ * ROT_R, 2), round(ROT_C[1] + dy_ / dd_ * ROT_R, 2)]
        novos_.append(p_)
    r['pts'] = novos_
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
# (O CHÃO QUE A FICHA DÁ POR TIPO: o piso com `chao` — o tijolo, o concreto, o bloquete, a praça — pinta o chão daquele
# material, andável ou não; o que vem depois na lista cobre o de antes)
chao_ficha = {}
for p in d['pisos']:
    if not p.get('chao') or p.get('tira') or len(p['pts']) < 3: continue
    g = Polygon(p['pts']).buffer(0)
    chao_ficha = {k: v.difference(g) for k, v in chao_ficha.items()}
    chao_ficha[p['chao']] = unary_union([chao_ficha.get(p['chao'], Polygon()), g])
chao_ficha = {k: v.difference(via).intersection(GRANDE) for k, v in chao_ficha.items()}
CHAO_FICHA = soma(list(chao_ficha.values()))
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
for p in (d['predios'] if PERTO else P['predios']):
    if p['tipo'] in FORA or len(p['pts']) < 3: continue
    g = Polygon(p['pts']).buffer(0)
    if g.is_empty or g.area < 6 or not GRANDE.intersects(g): continue
    if isinstance(g, MultiPolygon): g = max(g.geoms, key=lambda x: x.area)
    if SOLIDO.intersection(g).area > 0.4 * g.area: continue          # (é do estádio: o estádio vem da ficha)
    ca = p.get('casa')
    if ca:
        # (a casa medida no Street View e no satélite: os andares, a altura, o térreo, as cores da parede e o telhado)
        predios.append({'osm': p.get('osm'), 'tipo': p['tipo'], 'nome': p.get('nome', ''), 'altura': ca['h'], 'andares': ca['n'],
                        'telhado': ca['telhado'], 'cor_telhado': ca.get('teto'), 'rua': '', 'uso': '', 'loja': '',
                        'casa': dict({k_: ca[k_] for k_ in ('n', 'terreo', 'parede', 'parede2', 'onde2') if k_ in ca}, frente_sv=ca.get('frente')),
                        'g': g.simplify(0.15)})
        continue
    h = num(p.get('altura')); n = num(p.get('andares'))
    if PERTO: h, n = h or None, n or None                         # (no mapa de perto, a altura 0 é a que o mapa não tem)
    if h is None: h = (n or (4 if p['tipo'] in ('apartments', 'residential') and g.area > 250 else 1)) * 3.0 + 0.6
    if h < 2.6: h = 3.2
    k, cor = telhado(g)
    if k is None: k = 'telha' if h < 7 else 'laje'
    predios.append({'osm': p.get('osm'), 'tipo': p['tipo'], 'nome': p.get('nome', ''), 'altura': round(h, 1), 'andares': max(1, int(round(h / 3))),
                    'telhado': k, 'cor_telhado': cor, 'rua': p.get('rua', ''), 'uso': p.get('uso', ''), 'loja': p.get('loja', ''),
                    'g': g.simplify(0.15)})
log('prédios:', len(predios), '| telhados:', {k: sum(1 for p in predios if p['telhado'] == k) for k in ('laje', 'telha', 'fibro', 'metal')},
    '| com a ficha do Street View:', sum(1 for p in predios if p.get('casa')))
# (A LOJA QUE DÁ NA CALÇADA: o contorno do mapa de alguns prédios fica uns metros atrás da calçada — o mapa desenhou só o corpo
# do prédio, ou desenhou fora do lugar —, e ali a planta punha o muro do lote. Quando a ficha do Street View diz que o térreo
# é loja, vitrine, galpão ou posto, a frente vem até a calçada, como nas fotos: a parede que olha pra rua, a até 10 m dela e
# sem outro prédio no meio, anda até a beira da calçada. No prédio de 5 andares ou mais, só a loja: a torre fica onde está e a
# faixa vira o térreo de loja na frente dela, de um andar)
if any(p.get('casa') for p in predios):
    import math as _m
    from shapely.geometry.polygon import orient as _orient_
    _rp = unary_union([via, piso]); _rp4 = _rp.buffer(0.5); _todos = unary_union([p['g'] for p in predios]); _n_puxa = _n_podio = 0; _podios = []
    for p in predios:
        ca = p.get('casa')
        if not ca or ca.get('terreo') not in ('loja', 'vidro', 'galpao', 'posto'): continue
        g = _orient_(p['g'], 1.0); cs_ = list(g.exterior.coords)[:-1]; melhor = None; ja = False
        for i in range(len(cs_)):
            (x0, y0), (x1, y1) = cs_[i], cs_[(i + 1) % len(cs_)]
            L = _m.hypot(x1 - x0, y1 - y0)
            if L < 2.2: continue
            nx, ny = (y1 - y0) / L, -(x1 - x0) / L; mx, my = (x0 + x1) / 2, (y0 + y1) / 2
            if _rp4.contains(Point(mx + nx * 4, my + ny * 4)): ja = True; break          # (já dá na rua)
            if L < 3: continue
            t0 = next((k / 2 for k in range(9, 21) if _rp.contains(Point(mx + nx * k / 2, my + ny * k / 2))), None)
            if t0 is None: continue
            fx = Polygon([(x0, y0), (x1, y1), (x1 + nx * t0, y1 + ny * t0), (x0 + nx * t0, y0 + ny * t0)])
            if fx.buffer(-0.3).intersects(_todos.difference(g.buffer(0.2))): continue    # (outro prédio no meio)
            if melhor is None or t0 < melhor[0]: melhor = (t0, fx)
        if ja or melhor is None: continue
        if int(ca.get('n', 1)) >= 5:
            o2 = ca.get('onde2') if ca.get('parede2') else None
            _podios.append({'osm': None, 'tipo': 'yes', 'nome': '', 'altura': 3.8, 'andares': 1, 'telhado': 'laje', 'cor_telhado': p.get('cor_telhado'),
                            'rua': '', 'uso': '', 'loja': '', 'g': melhor[1].simplify(0.15),
                            'casa': {'n': 1, 'terreo': ca['terreo'], 'parede': ca['parede2'] if o2 == 'terreo' else ca['parede'], 'podio': True}})
            _n_podio += 1; continue
        ng = unary_union([g, melhor[1]]).buffer(0.05, join_style=2).buffer(-0.05, join_style=2)
        if ng.geom_type == 'Polygon': p['g'] = ng.simplify(0.15); _n_puxa += 1
    predios += _podios
    log('lojas puxadas até a calçada (o térreo que dá na rua, nas fotos): %d prédios inteiros, %d térreos de loja na frente da torre' % (_n_puxa, _n_podio))
# (A FACHADA QUE A FICHA DÁ PELO NOME, `arredores.predios[nome].fachada`: as aletas brancas do ginásio, o brise verde da
# federação — o Street View)
_fic = {p['nome']: p for p in d.get('predios', []) if p.get('nome') and p.get('fachada')}
for p in predios:
    if p.get('nome') in _fic: p['fachada'] = _fic[p['nome']]['fachada']; p['cor_parede'] = _fic[p['nome']].get('cor'); p['cor_teto'] = _fic[p['nome']].get('corTeto')
casas = unary_union([p['g'] for p in predios])
import math

# ---------------- AS CASAS QUE O MAPA NÃO TEM (o satélite mostra) ----------------
# (dono, 22/12/2026: "As casas também não preencheram direito os espaços"). O mapa tem só parte das casas; o satélite mostra o
# quarteirão cheio. Em cada quarteirão, de frente pra rua, a cada lote de 6 a 9 m: se o satélite mostra telhado ali (a telha
# de cerâmica, laranja, ou o telhado claro de laje e fibrocimento junto com ela) e o mapa não tem prédio, entra uma casa do
# tamanho do lote (uns 11 a 17 m de fundo), colada na calçada ou recuada atrás do muro da garagem.
import random as _random
from shapely.geometry.polygon import orient as _orient
_I = SAT.astype(int); _lum = _I.mean(-1); _sat = _I.max(-1) - _I.min(-1)
TELHA_SAT = ((_I[..., 0] - _I[..., 1]) > 35) & ((_I[..., 0] - _I[..., 2]) > 55) & (_lum < 190)
CLARO_SAT = (_sat < 25) & (_lum > 150)


def fracao(g, mk):
    pts = [((u - (cu - U)) * 2, ((cv + V) - v) * 2) for u, v in g.exterior.coords]
    xs = [a for a, _ in pts]; ys = [b for _, b in pts]
    x0, x1 = int(max(0, min(xs))), int(min(SAT.shape[1] - 1, max(xs))); y0, y1 = int(max(0, min(ys))), int(min(SAT.shape[0] - 1, max(ys)))
    if x1 - x0 < 2 or y1 - y0 < 2: return 0.0
    m = Image.new('L', (x1 - x0 + 1, y1 - y0 + 1), 0); ImageDraw.Draw(m).polygon([(a - x0, b - y0) for a, b in pts], fill=255)
    m = np.asarray(m) > 0
    return float(mk[y0:y1 + 1, x0:x1 + 1][m].mean()) if m.sum() > 8 else 0.0


_rng = _random.Random(11)
ocup = casas.buffer(0.4)
_quart = QUADRO.difference(via.buffer(0.05)).difference(piso)
if TERRENO_P is not None: _quart = _quart.difference(TERRENO_P.buffer(0.5)).difference(CHAO_FICHA)
novas = 0
for b in getattr(_quart, 'geoms', [_quart]):
    if b.area < 80 or b.geom_type != 'Polygon' or (TERRENO_P is None and b.distance(SOLIDO) < 25) or b.intersects(SOLIDO): continue
    b = _orient(b.simplify(0.5), 1.0); cs = list(b.exterior.coords)
    for (ax, ay), (bx, by) in zip(cs, cs[1:]):
        L = math.hypot(bx - ax, by - ay)
        if L < 5: continue
        ex, ey = (bx - ax) / L, (by - ay) / L; nx, ny = -ey, ex                 # (pra dentro do quarteirão)
        mx, my = (ax + bx) / 2 - nx * 2.5, (ay + by) / 2 - ny * 2.5
        if not via.contains(Point(mx, my)): continue                             # (a beira não dá pra rua)
        s = 0.0
        while s < L - 4:
            w = min(_rng.uniform(6, 9), L - s)
            if L - s - w < 4: w = L - s
            if w > 13: w = w / 2
            p0 = (ax + ex * s, ay + ey * s); p1 = (ax + ex * (s + w), ay + ey * (s + w)); s += w
            fundo = _rng.uniform(11, 17)
            lote = Polygon([p0, p1, (p1[0] + nx * fundo, p1[1] + ny * fundo), (p0[0] + nx * fundo, p0[1] + ny * fundo)]).intersection(b)
            if lote.is_empty or lote.area < 30 or lote.intersection(ocup).area > 0.25 * lote.area: continue
            if lote.geom_type != 'Polygon': continue
            ft = fracao(lote, TELHA_SAT); fc = fracao(lote, CLARO_SAT)
            if not (ft >= 0.4 or (ft >= 0.15 and ft + fc >= 0.7)): continue
            recuo = 0.0 if _rng.random() < 0.6 or fundo < 12 else 2.8
            casa = Polygon([(p0[0] + ex * 0.1 + nx * recuo, p0[1] + ey * 0.1 + ny * recuo), (p1[0] - ex * 0.1 + nx * recuo, p1[1] - ey * 0.1 + ny * recuo),
                            (p1[0] - ex * 0.1 + nx * fundo, p1[1] - ey * 0.1 + ny * fundo), (p0[0] + ex * 0.1 + nx * fundo, p0[1] + ey * 0.1 + ny * fundo)])
            casa = casa.intersection(b).difference(ocup)
            if casa.geom_type == 'MultiPolygon': casa = max(casa.geoms, key=lambda x: x.area)
            if casa.is_empty or casa.geom_type != 'Polygon' or casa.area < 25: continue
            casa = casa.simplify(0.15)
            dois = _rng.random() < 0.3
            k, cor = telhado(casa)
            if k is None: k = 'telha'
            if ft >= 0.4: k = 'telha'
            predios.append({'osm': None, 'tipo': 'house', 'nome': '', 'altura': 6.2 if dois else 3.2, 'andares': 2 if dois else 1,
                            'telhado': k, 'cor_telhado': cor, 'rua': '', 'uso': '', 'loja': '', 'g': casa, 'satelite': True})
            ocup = unary_union([ocup, casa.buffer(0.3)]); novas += 1
casas = unary_union([p['g'] for p in predios])
log('casas do satélite: %d novas (o mapa não tinha) → %d prédios' % (novas, len(predios)))

# ---------------- OS QUARTEIRÕES: público ou particular ----------------
quarteiroes = GRANDE.difference(via.buffer(0.05))
if TERRENO_P is not None: quarteiroes = quarteiroes.difference(TERRENO_P).difference(CHAO_FICHA)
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
# (OS MUROS DA FICHA, pelo Street View: o muro liso do estádio, o gradil branco na mureta, o portão de grade, a divisa com o
# fundo das casas, o muro bege, o muro da faixa amarela)
TIPO_MURO = {'muro': 'muro_estadio', 'gradil': 'gradil_branco', 'portao': 'portao_branco', 'divisa': 'muro_divisa', 'muro_bege': 'muro_bege', 'faixa': 'muro_faixa'}
for m_ in d.get('muros', []):
    if len(m_.get('pts', [])) > 1: cercas.append({'tipo': TIPO_MURO.get(m_.get('tipo'), 'muro_estadio'), 'pts': m_['pts'], 'h': m_.get('h'), 'cor': m_.get('cor')})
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
        q = {'fora': [[round(x, 2), round(y, 2)] for x, y in p.exterior.coords[:-1]],
             'furos': [[[round(x, 2), round(y, 2)] for x, y in r.coords[:-1]] for r in p.interiors if Polygon(r).area > 0.3]}
        if len(q['fora']) >= 3 and not Polygon(q['fora'], q['furos']).is_valid:
            # (o arredondamento de 1 cm dobrava a ponta fina sobre si mesma, e no Blender o preenchimento repetia triângulos
            # uns por cima dos outros, que saem pretos: o polígono dobrado é refeito e sai em pedaços válidos)
            for p2 in getattr(Polygon(q['fora'], q['furos']).buffer(0), 'geoms', [Polygon(q['fora'], q['furos']).buffer(0)]):
                if p2.geom_type != 'Polygon' or p2.area < minimo: continue
                q2 = {'fora': [[round(x, 2), round(y, 2)] for x, y in p2.exterior.coords[:-1]],
                      'furos': [[[round(x, 2), round(y, 2)] for x, y in r.coords[:-1]] for r in p2.interiors if Polygon(r).area > 0.3]}
                if not Polygon(q2['fora'], q2['furos']).is_valid:
                    q2 = {'fora': [[round(x, 4), round(y, 4)] for x, y in p2.exterior.coords[:-1]],
                          'furos': [[[round(x, 4), round(y, 4)] for x, y in r.coords[:-1]] for r in p2.interiors if Polygon(r).area > 0.3]}
                out.append(q2)
            continue
        out.append(q)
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
# (A ÁRVORE GRANDE E O CANTEIRO DA FICHA, `arredores.arvores`: a mangueira de copa larga no lugar que o satélite mostra e o
# canteiro alto de concreto em volta do tronco, que o Street View mostra. A árvore do mapa a menos de 12 m dela é a mesma,
# mal posta: sai)
canteiros = []
for a_ in d.get('arvores', []):
    pontos = [pt for pt in pontos if not (pt['k'] == 'arvore' and math.dist(pt['p'], (a_['u'], a_['v'])) < 12)]
    pontos.append({'k': 'arvore_grande', 'p': [a_['u'], a_['v']], 'r': a_.get('r', 6.0), 'h': a_.get('h'), 'copa': a_.get('copa')})
    if a_.get('canteiro'):
        w_, l_, ang_ = a_['canteiro'][:3]; c_, s_ = math.cos(math.radians(ang_)), math.sin(math.radians(ang_))
        cu_, cv_ = a_['canteiro'][3:5] if len(a_['canteiro']) > 4 else (a_['u'], a_['v'])     # (o meio do canteiro, se não é o tronco)
        canteiros.append({'pts': [[round(cu_ + c_ * x * l_ / 2 - s_ * y * w_ / 2, 2), round(cv_ + s_ * x * l_ / 2 + c_ * y * w_ / 2, 2)]
                                  for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 'h': a_.get('h_canteiro', 0.95)})
CANTEIROS = soma([Polygon(c['pts']) for c in canteiros])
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
# (o canteiro era uma faixa de 7 m em volta de cada pista, POR CIMA do asfalto: a avenida saía gramado. Agora é o que o
# Street View mostra: a ilha da rotatória, cercada de pista, é grama com coqueiro; entre as duas pistas da mesma avenida
# (vão de até 16 m) fica o canteiro central de concreto com meio-fio — largo na Alberto Craveiro, com árvore nova de
# protetor de madeira a cada 13 m; estreito, de meio-fio pintado, na Paulino Rocha — e o poste alto de dois braços a cada
# 35 m no meio dele)
A_av = soma(faixa(r['pts'], r['larg'] / 2) for r in ruas if r['tipo'] in ('trunk', 'primary') and not r.get('tunel')).intersection(GRANDE)
ilhas = soma(Polygon(h) for pg in getattr(A_av, 'geoms', [A_av]) if pg.geom_type == 'Polygon' for h in pg.interiors if Polygon(h).area > 150)
# (a diferença em que um lado é a coleção vazia não fecha no GEOS — "Unable to determine overlay result geometry dimension": o
# Maracanã com o quadro dos quarteirões vizinhos, 24/12/2026, não tem mais ilha de avenida dentro do quadro —; e, se der o
# mesmo erro com os dois cheios, refaz com os dois na grade de 1 cm)


def _dif(a, b):
    if a.is_empty: return Polygon()
    if b.is_empty: return a
    try: return a.difference(b)
    except Exception:
        import shapely as _sh
        return _sh.set_precision(a, 0.01).difference(_sh.set_precision(b, 0.01))


canteiro = _dif(_dif(ilhas, asfalto), piso)
fech = _dif(_dif(A_av.buffer(8.0, join_style=2).buffer(-8.0, join_style=2), asfalto), ilhas)
meio = soma(x for x in getattr(fech, 'geoms', [fech]) if x.geom_type == 'Polygon' and x.area > 60
            and max(x.minimum_rotated_rectangle.exterior.length / 2 - 2 * x.area / max(1e-6, x.minimum_rotated_rectangle.exterior.length / 2), 0) > 18)
meio = _dif(meio, piso)
calcada = unary_union([calcada, meio]); calc_av = calc_av.difference(meio); calc_rua = unary_union([calc_rua.difference(meio), meio])
for pt in pontos:
    if pt['k'] == 'arvore' and canteiro.contains(Point(pt['p'])): pt['k'] = 'palmeira'
# (a Paulino Rocha, no Street View: o canteiro central é estreito — 1,8 m de meio-fio pintado entre as duas pistas de 3
# faixas —, não o vão largo que as duas linhas do mapa deixam. O vão vira pista e o canteiro passa no meio dele)
from shapely.ops import nearest_points as _np_pts
_pr = [LineString(r['pts']) for r in ruas if (r.get('nome') or '') == 'Avenida Deputado Paulino Rocha' and r.get('pistas') == 3]
_mids = []; gap_pr = Polygon()
_sobe = [l_ for l_ in _pr if l_.coords[-1][1] > l_.coords[0][1]]; _desce = [l_ for l_ in _pr if l_.coords[-1][1] <= l_.coords[0][1]]
for l_ in _sobe:
    # (só a pista que sobe mede: o meio entre ela e a mais perto da que desce — uma linha só, sem canteiro dobrado)
    outros = unary_union(_desce); seq = []
    for t_ in list(np.arange(0, l_.length, 2.5)) + [l_.length]:
        p_ = l_.interpolate(t_); q_ = _np_pts(outros, p_)[0]; d_ = p_.distance(q_)
        if 8.5 <= d_ <= 24: seq.append(((p_.x + q_.x) / 2, (p_.y + q_.y) / 2))
        else:
            if len(seq) > 2: _mids.append(LineString(seq))
            seq = []
    if len(seq) > 2: _mids.append(LineString(seq))
if _mids:
    mid_pr = unary_union(_mids)
    A_pr = soma(faixa(r['pts'], r['larg'] / 2) for r in ruas if (r.get('nome') or '') == 'Avenida Deputado Paulino Rocha' and r.get('pistas') == 3)
    gap_pr = A_pr.buffer(9.0, join_style=2).buffer(-9.0, join_style=2).difference(A_pr).intersection(mid_pr.buffer(13))
    outras = soma(faixa(r['pts'], r['larg'] / 2 + 1.5) for r in ruas if (r.get('nome') or '') != 'Avenida Deputado Paulino Rocha' and r['tipo'] not in A_PE and not r.get('tunel'))
    med_pr = mid_pr.buffer(0.9, cap_style='flat').intersection(unary_union([A_pr, gap_pr])).difference(outras)
    asfalto = unary_union([asfalto, gap_pr]).difference(med_pr)
    gz_ = gap_pr.buffer(0.6)
    meio = unary_union([meio.difference(gz_), med_pr])
    calcada = unary_union([calcada.difference(gz_), med_pr]); calc_av = calc_av.difference(gz_).difference(med_pr)
    calc_rua = unary_union([calc_rua.difference(gz_), med_pr]); piso = piso.difference(gz_)
    asfalto = unary_union([asfalto, gz_.intersection(A_pr.buffer(0.7))]).difference(med_pr)
    pontos = [pt for pt in pontos if not (gap_pr.contains(Point(pt['p'])) and pt['k'] in ('arvore', 'palmeira', 'poste_luz'))]
    log('Paulino Rocha: canteiro central estreito em %.0f m (o vão de %.0f m² virou pista)' % (mid_pr.length / 2, gap_pr.area))
_n_arv = _n_pos = 0
# (a árvore que o mapa já põe no canteiro central da Alberto Craveiro é a muda nova de protetor de madeira, como no Street View)
_ac = soma(faixa(r['pts'], r['larg'] / 2 + 12) for r in ruas if (r.get('nome') or '') == 'Avenida Alberto Craveiro' and len(r['pts']) > 1)
for pt in pontos:
    if pt['k'] in ('arvore', 'palmeira') and meio.contains(Point(pt['p'])) and _ac.contains(Point(pt['p'])): pt['k'] = 'arvore_nova'
for r in ruas:
    n_ = r.get('nome') or ''
    if n_ not in ('Avenida Alberto Craveiro', 'Avenida Deputado Paulino Rocha') or len(r['pts']) < 2: continue
    l_ = LineString(r['pts'])
    for t_ in np.arange(6.0, l_.length - 3, 13.0):
        a_ = l_.interpolate(t_); b_ = l_.interpolate(min(l_.length, t_ + 1.0))
        dx_, dy_ = b_.x - a_.x, b_.y - a_.y; L_ = math.hypot(dx_, dy_) or 1; nx_, ny_ = -dy_ / L_, dx_ / L_
        for sg in (1, -1):
            cruz = LineString([(a_.x + sg * nx_ * r['larg'] / 2, a_.y + sg * ny_ * r['larg'] / 2), (a_.x + sg * nx_ * (r['larg'] / 2 + 17), a_.y + sg * ny_ * (r['larg'] / 2 + 17))])
            x_ = cruz.intersection(meio)
            if x_.is_empty: continue
            x_ = max(getattr(x_, 'geoms', [x_]), key=lambda g: g.length)
            if x_.geom_type != 'LineString' or x_.distance(Point(cruz.coords[0])) > 1.0: continue
            c_ = x_.interpolate(0.5, normalized=True)
            if any(math.dist(pt['p'], (c_.x, c_.y)) < 9 for pt in pontos if pt['k'] in ('arvore', 'arvore_nova', 'poste_luz')): continue
            if x_.length >= 4.0 and n_.endswith('Craveiro') and int(t_ / 13) % 3 != 0:
                pontos.append({'k': 'arvore_nova', 'p': [round(c_.x, 2), round(c_.y, 2)]}); _n_arv += 1
            elif int(t_ / 13) % 3 == 0:
                pontos.append({'k': 'poste_luz', 'p': [round(c_.x, 2), round(c_.y, 2)]}); _n_pos += 1
log('avenidas: canteiro central %.0f m², ilhas %.0f m², %d árvores novas e %d postes no canteiro' % (meio.area, canteiro.area, _n_arv, _n_pos))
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
# (a casa medida no Street View: a parede que a foto mostrou — a da ficha, `frente` — também é frente, mesmo recuada atrás do
# jardim, da garagem ou do muro: é a parede paralela a ela com o meio mais perto, a até 6 m)
_n_sv = 0
for p in predios:
    fsv = (p.get('casa') or {}).get('frente_sv')
    if not fsv: continue
    (ax, ay), (bx, by) = fsv; Lf = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
    if Lf < 1: continue
    ux, uy = (bx - ax) / Lf, (by - ay) / Lf; mxf, myf = (ax + bx) / 2, (ay + by) / 2
    cs = list(p['g'].exterior.coords)[:-1]; best = None
    for i in range(len(cs)):
        (x0, y0), (x1, y1) = cs[i], cs[(i + 1) % len(cs)]
        L = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
        if L < 2.2 or abs((x1 - x0) / L * ux + (y1 - y0) / L * uy) < 0.9: continue
        dm = (((x0 + x1) / 2 - mxf) ** 2 + ((y0 + y1) / 2 - myf) ** 2) ** 0.5
        if best is None or dm < best[0]: best = (dm, i)
    if best and best[0] < 6 and best[1] not in p['frente']: p['frente'].append(best[1]); _n_sv += 1
log('a parede da foto do Street View que não dava pra rua (recuada) vira frente: %d prédios' % _n_sv)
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
livre_sat = QUADRO.difference(unary_union([via, piso, casas, particular, verde, CHAO_FICHA]))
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
so_ruas = unary_union([so_ruas, gap_pr.buffer(0.7)])            # (o vão da Paulino Rocha que virou pista é pista, não esplanada)
esplanada_srv = asfalto.difference(so_ruas.buffer(0.2)).intersection(SOLIDO.buffer(160))
log('esplanada (vias de serviço perto do estádio): %.0f m²' % esplanada_srv.area)
log('fachadas pra rua:', sum(len(p['frente']) for p in predios), 'paredes em', sum(1 for p in predios if p['frente']), 'prédios')
log('detalhe: %d faixas, %d postes de rede (%d do mapa), %d vãos de fio' % (len(faixas), len(rede), sum(1 for pt in P['pontos'] if pt['k'] == 'poste_rede'), len(fios)))

# ---------------- TRAZER O NOROESTE PRA PERTO DO ESTÁDIO ----------------
# (dono, 22/12/2026, com a planta riscada: "deixe de distorcer tanto as ruas, a rotatória não ficou esteticamente agradável";
# "A parte leste do mapa não precisa de alterações. Traga somente a parte amarela pra mais perto, acho que encaixa bem").
# O pedaço do noroeste — o bairro, a Av. do Contorno e a calçada dela, do lado de cima da Alberto Craveiro — anda INTEIRO,
# sem entortar, deslizando ao longo da Alberto Craveiro (a Contorno é perpendicular a ela: o cruzamento continua inteiro),
# até a calçada da Contorno ficar a CALC_EST m da parede do estádio. O que estava debaixo de onde ele chega (o
# estacionamento, a ponta oeste do terreno do norte, a esplanada do noroeste) sai. O leste, a rotatória e o sudoeste ficam
# onde estão. A ponta de cima da Contorno se liga de novo ao trecho dela que ficou, por uma curva. A beira oeste que fica
# vazia sai do mapa.
import math
PUXAR = CASTELAO and '--sem-puxar' not in sys.argv
CALC_EST = 6.0
from shapely import affinity
from shapely.prepared import prep as _prep


def rua_por_nome(nome, filtro):
    return [r for r in d['ruas'] if r.get('nome', '') == nome and filtro(r['pts'])]


def mais_perto(pts, alvo):
    return min(range(len(pts)), key=lambda i: (pts[i][0] - alvo[0]) ** 2 + (pts[i][1] - alvo[1]) ** 2)


if PUXAR:
    # a Alberto Craveiro do lado norte (a pista de cima) dá o rumo: a reta que passa pelos pontos dela no oeste
    alb = [c for r in rua_por_nome('Avenida Alberto Craveiro', lambda p: True) for c in r['pts'] if c[0] < -100]
    contorno = [r for r in rua_por_nome('Avenida do Contorno', lambda p: min(c[0] for c in p) < -150)]
    # (a pista de cima da Alberto e a pista de fora da Contorno: as de 14 m e 13,2/10 m, achadas pelo lado)
    A = np.array(alb, float); m0 = A.mean(0); _, _, vt = np.linalg.svd(A - m0); dx, dy = vt[0]
    if dx < 0: dx, dy = -dx, -dy                                         # (pro leste-sudeste, rumo ao estádio)
    nx_, ny_ = -dy, dx                                                   # (o lado de cima da avenida)
    lado_alb = lambda c: (c[0] - m0[0]) * nx_ + (c[1] - m0[1]) * ny_
    # a linha de corte: a pista de cima da Alberto (do oeste até a Contorno) e a pista de dentro da Contorno (a do leste)
    pista_alb = max((r for r in rua_por_nome('Avenida Alberto Craveiro', lambda p: max(c[0] for c in p) < -380)),
                    key=lambda r: np.mean([lado_alb(c) for c in r['pts']]))
    pista_con = max((r for r in contorno if min(c[1] for c in r['pts']) < 60 and max(c[1] for c in r['pts']) > 200),
                    key=lambda r: np.mean([c[0] * dx + c[1] * dy for c in r['pts']]))
    alto = [r for r in contorno if len(r['pts']) > 3 and max(c[1] for c in r['pts']) > cv + V]
    alto = alto[0]['pts'] if alto else []
    pa = sorted(pista_alb['pts'], key=lambda c: c[0])                   # (oeste → leste)
    pc = sorted(pista_con['pts'], key=lambda c: c[1])                   # (sul → norte)
    J = pc[0]
    # (a Contorno do alto: do fim da pista até onde ela sai do quadro por cima)
    i0 = mais_perto(alto, pc[-1]) if alto else 0
    sai = next((i for i in range(i0, len(alto)) if alto[i][1] > cv + V + 4), None) if alto else None
    topo = alto[i0:sai + 1] if sai is not None else []
    corte = [(pa[0][0] - dx * 600, pa[0][1] - dy * 600)] + [tuple(c) for c in pa if c[0] < J[0]] + [tuple(J)] + \
            [tuple(c) for c in pc[1:]] + [tuple(c) for c in topo[1:]]
    corte.append((corte[-1][0], corte[-1][1] + 2000))
    CH0 = Polygon(corte + [(corte[0][0] - 2000, corte[-1][1]), (corte[0][0] - 2000, corte[0][1])]).buffer(0)
    larg_c = max(r['larg'] for r in contorno)
    faixa_con = LineString([tuple(c) for c in pc] + [tuple(c) for c in topo[1:]]).buffer(larg_c / 2 + calc + 1.0, cap_style='flat')
    cima = Polygon([(m0[0] - dx * 3000, m0[1] - dy * 3000), (m0[0] + dx * 3000, m0[1] + dy * 3000),
                    (m0[0] + dx * 3000 + nx_ * 3000, m0[1] + dy * 3000 + ny_ * 3000), (m0[0] - dx * 3000 + nx_ * 3000, m0[1] - dy * 3000 + ny_ * 3000)])
    CH = unary_union([CH0, faixa_con.intersection(cima)]).buffer(0)
    # (o pedaço pega do quadro e de mais 120 m por cima: o que entra no canto de cima vem de fora do quadro velho)
    FONTE = box(cu - U - 30, cv - V - 30, cu + U + 30, cv + V + 120)
    CHf = CH.intersection(FONTE)
    lo, hi = 0.0, 400.0
    for _ in range(30):
        D = (lo + hi) / 2
        if affinity.translate(CHf, D * dx, D * dy).distance(SOLIDO) >= CALC_EST: lo = D
        else: hi = D
    D = lo; TX, TY = D * dx, D * dy
    log('noroeste: anda %.0f m rumo (%.2f, %.2f) — a calçada da Contorno a %.0f m da parede' % (D, dx, dy, CALC_EST))
    F = affinity.translate(CHf, TX, TY)
    CHp, Fp = _prep(CH), _prep(F)
    mv = lambda g: affinity.translate(g, TX, TY)

    def no_pedaco(x, y): return CHp.contains(Point(x, y))

    def coberto(x, y): return not no_pedaco(x, y) and Fp.contains(Point(x, y))

    def puxa(x, y, *z):
        return (x + TX, y + TY) if no_pedaco(x, y) else (x, y)

    def PG(g):
        """a camada: o que fica (menos o que o pedaço cobre) + o pedaço andado"""
        if g is None or g.is_empty: return g
        fica = g.difference(CH).difference(F); vem = mv(g.intersection(CH))
        out = unary_union([x for x in (fica, vem) if not x.is_empty])
        return out.buffer(0) if out.geom_type in ('Polygon', 'MultiPolygon', 'GeometryCollection') else out

    def PL(pts):
        if len(pts) < 2: return []
        g = PG(LineString(pts))
        return [[[round(x, 2), round(y, 2)] for x, y in s_.coords] for s_ in getattr(g, 'geoms', [g]) if s_.geom_type == 'LineString' and len(s_.coords) > 1]

    # (o quadro novo: a beira oeste anda com o pedaço; o resto fica)
    W_OLD = (U, V, cu, cv)
    x0n, x1n = cu - U + TX, cu + U
    U_n = math.floor((x1n - x0n) / 2); cu_n = round(x1n - U_n, 1)
    log('quadro: %.0f × %.0f m → %.0f × %.0f m' % (2 * U, 2 * V, 2 * U_n, 2 * V))

    asfalto, calc_av, calc_rua, piso, verde, canteiro, particular, esplanada_srv, so_ruas = \
        (PG(g) for g in (asfalto, calc_av, calc_rua, piso, verde, canteiro, particular, esplanada_srv, so_ruas))
    sat_chao = {k: PG(g) for k, g in sat_chao.items()}
    novos = []
    for p in predios:
        c = p['g'].centroid
        if no_pedaco(c.x, c.y): p['g'] = mv(p['g'])
        elif p['g'].intersects(F): continue
        novos.append(p)
    # (os prédios de fora do quadro velho que entram pelo canto de cima)
    vistos = {p['osm'] for p in predios if p.get('osm')}
    for p in P['predios']:
        if p['tipo'] in FORA or len(p['pts']) < 3 or p.get('osm') in vistos: continue
        g = Polygon(p['pts']).buffer(0)
        if g.is_empty or g.area < 6 or GRANDE.intersects(g) or not CHf.contains(g.centroid): continue
        if isinstance(g, MultiPolygon): g = max(g.geoms, key=lambda x: x.area)
        h = num(p.get('altura')); n = num(p.get('andares'))
        if h is None: h = (n or (4 if p['tipo'] in ('apartments', 'residential') and g.area > 250 else 1)) * 3.0 + 0.6
        if h < 2.6: h = 3.2
        novos.append({'osm': p.get('osm'), 'tipo': p['tipo'], 'nome': p.get('nome', ''), 'altura': round(h, 1), 'andares': max(1, int(round(h / 3))),
                      'telhado': 'telha' if h < 7 else 'laje', 'cor_telhado': None, 'rua': p.get('rua', ''), 'uso': p.get('uso', ''),
                      'loja': p.get('loja', ''), 'g': mv(g.simplify(0.15))})
    log('prédios: %d → %d (saem os de baixo do pedaço, entram os de cima do quadro velho)' % (len(predios), len(novos))); predios = novos
    muros = [m2 for m in muros for m2 in PL(m)]
    cercas = [dict(c, pts=m2) for c in cercas for m2 in PL(c['pts'])]
    pontos = [dict(pt, p=[round(v, 2) for v in puxa(*pt['p'])]) for pt in pontos if not coberto(*pt['p'])]
    faixas = [dict(f, p=[round(v, 2) for v in puxa(*f['p'])]) for f in faixas if not coberto(*f['p'])]
    vivos = [i for i, pr in enumerate(postes_rede) if not coberto(*pr['p'])]; idx = {o: n for n, o in enumerate(vivos)}
    postes_rede = [dict(postes_rede[i], p=[round(v, 2) for v in puxa(*postes_rede[i]['p'])]) for i in vivos]
    fios = [[idx[a], idx[b]] for a, b in fios if a in idx and b in idx
            and math.dist(postes_rede[idx[a]]['p'], postes_rede[idx[b]]['p']) < 60]
    ruas = [dict(r, pts=m2) for r in ruas for m2 in PL(r['pts'])]

    # a Contorno de cima: a ponta que andou se liga de novo ao trecho que ficou, por uma curva (Bézier com o rumo das duas)
    b_i = None
    if len(topo) > 1:
        fim = topo[-2]; a0 = (fim[0] + TX, fim[1] + TY)
        ta = np.subtract(topo[-2], topo[-3] if len(topo) > 2 else pc[-1]); ta = ta / np.linalg.norm(ta)
        # (o trecho que ficou: o primeiro ponto da Contorno do alto, depois da saída, que está dentro do quadro novo e fora do pedaço)
        resto = [c for c in alto[sai:] if not no_pedaco(*c)]
        b_i = next((i for i, c in enumerate(resto) if c[1] < cv + V - 6 and not Fp.contains(Point(c))), None)
        if b_i is not None:
            b0 = resto[b_i]; tb = np.subtract(resto[min(b_i + 1, len(resto) - 1)], b0); tb = tb / (np.linalg.norm(tb) or 1)
            L = math.dist(a0, b0)
            P0, P1, P2, P3 = np.array(a0), np.array(a0) + ta * L / 3, np.array(b0) - tb * L / 3, np.array(b0)
            liga = [tuple(((1 - s) ** 3) * P0 + 3 * ((1 - s) ** 2) * s * P1 + 3 * (1 - s) * s * s * P2 + s ** 3 * P3) for s in np.linspace(0, 1, 24)]
            g_a = LineString(liga).buffer(larg_c / 2, cap_style='round'); g_c = LineString(liga).buffer(larg_c / 2 + calc, cap_style='round')
            asfalto = unary_union([asfalto, g_a])
            for nome_ in ('calc_av', 'piso', 'verde', 'canteiro', 'particular', 'esplanada_srv'):
                globals()[nome_] = globals()[nome_].difference(g_c)
            calc_rua = unary_union([calc_rua.difference(g_c), g_c.difference(asfalto)])
            sat_chao = {k: g.difference(g_c) for k, g in sat_chao.items()}
            predios = [p for p in predios if not p['g'].intersects(g_c)]
            pontos = [pt for pt in pontos if not g_c.contains(Point(pt['p']))]
            muros = [m2 for m in muros for m2 in ([m] if not LineString(m).intersects(g_c) else
                     [[list(c) for c in s_.coords] for s_ in getattr(LineString(m).difference(g_c), 'geoms', [LineString(m).difference(g_c)]) if s_.geom_type == 'LineString'])]
            ruas.append({'tipo': 'tertiary', 'nome': 'Avenida do Contorno', 'larg': larg_c, 'pts': [[round(x, 2), round(y, 2)] for x, y in liga]})
            so_ruas = unary_union([so_ruas, g_a])
            log('Contorno religada: %.0f m de curva' % L)
    # ---- (2) O TERRENO DO NORTE SAI (dono, 22/12/2026, com a planta riscada: "Agora remova essa parte aqui adaptando a avenida
    # do contorno"). O terreno entre a Contorno de cima, a rua de serviço e a Deputado some: a faixa de cima (a Contorno e as casas
    # do lado de lá) desce até a calçada da Contorno ficar a CALC_EST m do estádio. No oeste ela desliza ao longo da Contorno
    # diagonal (o cruzamento continua inteiro), no leste ao longo da Deputado (o leste fica onde está); no meio o rumo vira de
    # um pro outro devagar (a faixa abre uns 20% de lado, casas e ruas junto, sem buraco entre elas). A beira de cima que fica
    # sem nada sai do mapa.
    TOPO_N = None
    if '--sem-norte' not in sys.argv and len(topo) > 1 and b_i is not None:
        cont = [tuple(c) for c in liga] + [tuple(c) for c in resto[b_i + 1:]]
        J2 = np.array(cont[0], float)
        ud = np.subtract(pc[-1], pc[0]); ud = ud / np.linalg.norm(ud)           # (a diagonal, de baixo pra cima)
        dW = -ud
        dep = np.array([c for r in d['ruas'] if 'Deputado' in r.get('nome', '') for c in r['pts'] if 30 < c[1] < cv + V + 20 and c[0] > 150], float)
        mE = dep.mean(0); _, _, vt2 = np.linalg.svd(dep - mE); dE = vt2[0] * (1 if vt2[0][1] < 0 else -1)
        largE = max(r['larg'] for r in d['ruas'] if 'Deputado' in r.get('nome', ''))
        cE = cont[-1]
        Bp0 = Polygon([tuple(J2 + ud * 700)] + cont + [tuple(np.array(cE) - dE * 700)]).buffer(0)
        B = unary_union([Bp0, LineString(cont).buffer(larg_c / 2 + calc + 1.0, cap_style='flat')])
        corrE = unary_union([LineString(r['pts']).buffer(largE / 2 + calc + 1.0) for r in d['ruas'] if 'Deputado' in r.get('nome', '') and len(r['pts']) > 1])
        corrW = LineString([tuple(J2 + ud * (larg_c / 2 + calc + 3)), tuple(J2 + ud * 700)]).buffer(larg_c / 2 + calc + 1.0, cap_style='flat')
        B = B.difference(corrE).difference(corrW).intersection(FONTE)
        if B.geom_type == 'MultiPolygon': B = max(B.geoms, key=lambda x: x.area)

        def campo(x, y, D):
            x = np.asarray(x, float); y = np.asarray(y, float)
            a = np.abs((x - J2[0]) * ud[1] - (y - J2[1]) * ud[0]); b = np.abs((x - mE[0]) * dE[1] - (y - mE[1]) * dE[0])
            s = a / (a + b + 1e-9)
            vx = (1 - s) * dW[0] + s * dE[0]; vy = (1 - s) * dW[1] + s * dE[1]; n = np.hypot(vx, vy)
            return x + D * vx / n, y + D * vy / n

        def entorta(g, D, passo=None):
            if passo: g = g.segmentize(passo)
            return shapely.transform(g, lambda c: np.column_stack(campo(c[:, 0], c[:, 1], D)))
        import shapely
        borda_s = LineString(cont).buffer(larg_c / 2 + calc, cap_style='flat').intersection(B)
        lo, hi = 0.0, 300.0
        for _ in range(28):
            D2 = (lo + hi) / 2
            if entorta(borda_s, D2, 3.0).distance(SOLIDO) >= CALC_EST: lo = D2
            else: hi = D2
        D2 = lo
        log('norte: a faixa de cima desce %.0f m (rumo da diagonal %s → rumo da Deputado %s)' % (D2, np.round(dW, 2), np.round(dE, 2)))
        Bp = _prep(B); F2 = entorta(B, D2, 3.0).buffer(0); F2p = _prep(F2)
        no_b = lambda x, y: Bp.contains(Point(x, y))
        cob2 = lambda x, y: not no_b(x, y) and F2p.contains(Point(x, y))
        anda2 = lambda x, y: tuple(float(v) for v in campo(x, y, D2)) if no_b(x, y) else (x, y)
        puxa1 = puxa
        def puxa(x, y, *z): return anda2(*puxa1(x, y))
        coberto1 = coberto
        def coberto(x, y): return coberto1(x, y)

        def PG2(g):
            if g is None or g.is_empty: return g
            fica = g.difference(B).difference(F2); vem = entorta(g.intersection(B), D2, 3.0)
            if g.geom_type in ('Polygon', 'MultiPolygon', 'GeometryCollection'): vem = vem.buffer(0)
            out = unary_union([x for x in (fica, vem) if not x.is_empty])
            return out.buffer(0) if out.geom_type in ('Polygon', 'MultiPolygon', 'GeometryCollection') else out

        def PL2(pts):
            if len(pts) < 2: return []
            g = PG2(LineString(pts))
            return [[[round(x, 2), round(y, 2)] for x, y in s_.coords] for s_ in getattr(g, 'geoms', [g]) if s_.geom_type == 'LineString' and len(s_.coords) > 1]

        asfalto, calc_av, calc_rua, piso, verde, canteiro, particular, esplanada_srv, so_ruas = \
            (PG2(g) for g in (asfalto, calc_av, calc_rua, piso, verde, canteiro, particular, esplanada_srv, so_ruas))
        sat_chao = {k: PG2(g) for k, g in sat_chao.items()}
        novos = []
        for p in predios:
            c = p['g'].centroid
            if no_b(c.x, c.y): p['g'] = entorta(p['g'], D2).buffer(0)
            elif p['g'].intersects(F2): continue
            novos.append(p)
        log('prédios: %d → %d (saem os do terreno do norte)' % (len(predios), len(novos))); predios = novos
        muros = [m2 for m in muros for m2 in PL2(m)]
        cercas = [dict(c, pts=m2) for c in cercas for m2 in PL2(c['pts'])]
        pontos = [dict(pt, p=[round(v, 2) for v in anda2(*pt['p'])]) for pt in pontos if not cob2(*pt['p'])]
        faixas = [dict(f, p=[round(v, 2) for v in anda2(*f['p'])]) for f in faixas if not cob2(*f['p'])]
        vivos = [i for i, pr in enumerate(postes_rede) if not cob2(*pr['p'])]; idx = {o: n for n, o in enumerate(vivos)}
        postes_rede = [dict(postes_rede[i], p=[round(v, 2) for v in anda2(*postes_rede[i]['p'])]) for i in vivos]
        fios = [[idx[a], idx[b]] for a, b in fios if a in idx and b in idx and math.dist(postes_rede[idx[a]]['p'], postes_rede[idx[b]]['p']) < 60]
        ruas = [dict(r, pts=m2) for r in ruas for m2 in PL2(r['pts'])]
        # (a diagonal da Contorno segue reta pro norte, do cruzamento novo até a beira de cima: vira a rua entre as casas do oeste
        # e as que desceram — onde antes a Contorno dobrava pro leste)
        _dp = [(c[0] + TX, c[1] + TY) for c in pc] + [(c[0] + TX, c[1] + TY) for c in topo[1:-1]]
        _uu = np.subtract(_dp[-1], _dp[-2]); _uu = _uu / np.linalg.norm(_uu)
        segue = LineString([tuple(_dp[-1]), tuple(np.array(_dp[-1]) + _uu * 400)])
        g_a = segue.buffer(larg_c / 2, cap_style='flat'); g_c = segue.buffer(larg_c / 2 + calc, cap_style='flat')
        asfalto = unary_union([asfalto, g_a])
        calc_av = calc_av.difference(g_c); piso = piso.difference(g_c); verde = verde.difference(g_c); canteiro = canteiro.difference(g_c)
        particular = particular.difference(g_c); esplanada_srv = esplanada_srv.difference(g_c)
        calc_rua = unary_union([calc_rua.difference(g_c), g_c.difference(asfalto)])
        sat_chao = {k: g.difference(g_c) for k, g in sat_chao.items()}
        predios = [p for p in predios if not p['g'].intersects(g_a)]
        pontos = [pt for pt in pontos if not g_c.contains(Point(pt['p']))]
        muros = [m2 for m in muros for m2 in ([m] if not LineString(m).intersects(g_c) else
                 [[list(c) for c in s_.coords] for s_ in getattr(LineString(m).difference(g_c), 'geoms', [LineString(m).difference(g_c)]) if s_.geom_type == 'LineString'])]
        ruas.append({'tipo': 'tertiary', 'nome': 'Avenida do Contorno', 'larg': larg_c, 'pts': [[round(x, 2), round(y, 2)] for x, y in segue.coords]})
        # (dono, 22/12/2026, com a planta riscada: "Ajuste essa parte que ficou muito incoerente com uma rua comum"). A Contorno
        # que desceu chegava na diagonal de lado, deixando uma cunha, pontas de rua e restos do terreno do norte. Fica como rua
        # comum: a diagonal segue reta pro norte; a Contorno sai dela num T e faz uma curva suave em volta do estádio até
        # encontrar o trecho que desceu; o triângulo entre a diagonal, a curva e as casas vira uma praça com árvores e calçada.
        cw = [tuple(float(v) for v in campo(x, y, D2)) for x, y in cont]
        J2w = np.array(cw[0])
        # (a diagonal como ela está: a pista de dentro da Contorno andada no passo 1, até a ponta J2; e o rumo do último trecho)
        diag_pts = [(c[0] + TX, c[1] + TY) for c in pc] + [(c[0] + TX, c[1] + TY) for c in topo[1:-1]]
        u_ult = np.subtract(diag_pts[-1], diag_pts[-2]); u_ult = u_ult / np.linalg.norm(u_ult)
        diag_ln = LineString(diag_pts + [tuple(np.array(diag_pts[-1]) + u_ult * 300)])
        J2w = np.array(diag_ln.interpolate(diag_ln.project(Point(*J2w))).coords[0])
        nE = np.array([ud[1], -ud[0]])                                    # (pro lado do estádio/leste da diagonal)
        cxs = SOLIDO.centroid.x
        iB = next(i for i, c in enumerate(cw) if c[0] >= cxs - 10)
        folga = CALC_EST + calc + larg_c / 2

        def bez(A_, tA, B_, tB, k):
            P0, P1, P2, P3 = np.array(A_), np.array(A_) + tA * k, np.array(B_) - tB * k, np.array(B_)
            return [tuple(((1 - s) ** 3) * P0 + 3 * ((1 - s) ** 2) * s * P1 + 3 * (1 - s) * s * s * P2 + s ** 3 * P3) for s in np.linspace(0, 1, 30)]
        curva = None
        for LA in (35, 45, 55, 65, 80):
            for iB2 in range(iB, min(len(cw) - 1, iB + 15)):
                A_ = np.array(diag_ln.interpolate(diag_ln.project(Point(*J2w)) + LA).coords[0]); B_ = cw[iB2]
                tB = np.subtract(cw[iB2 + 1], B_); tB = tB / np.linalg.norm(tB)
                nE = np.array([u_ult[1], -u_ult[0]])
                tA = nE * 0.6 + u_ult * 0.8; tA = tA / np.linalg.norm(tA)       # (sai da diagonal num ângulo de rua, não colada nela)
                k = math.dist(A_, B_) / 2.6
                cand = bez(A_, tA, B_, tB, k)
                if LineString(cand).distance(SOLIDO) >= folga - 0.5: curva = (cand, iB2); break
            if curva: break
        if curva:
            pts_c, iB2 = curva
            nova = LineString(pts_c + cw[iB2 + 1:])
            diag = LineString([tuple(np.array(diag_pts[0]) - ud * 100)] + diag_pts + [tuple(np.array(diag_pts[-1]) + u_ult * 400)])
            corr_n = nova.buffer(larg_c / 2 + calc + 0.3); corr_d = diag.buffer(larg_c / 2 + calc + 0.3)
            velho = LineString(cw[:iB2 + 1]).buffer(larg_c / 2 + calc + 0.6).difference(corr_n).difference(corr_d)
            # (o lado de cá da praça: a leste da diagonal, ao norte da curva, fora das casas que desceram)
            lc = list(diag.coords)
            leste = Polygon(lc + [tuple(np.array(lc[-1]) + nE * 400), tuple(np.array(lc[0]) + nE * 400)]).buffer(0)
            nc = [c for c in nova.coords]
            norte_c = Polygon(nc + [(nc[-1][0], 2000), (nc[0][0], 2000)]).buffer(0)
            # (o limite leste da praça: a primeira rua que cruza a curva depois do ponto onde ela encontra o trecho que desceu)
            fim_x = pts_c[-1][0] + 60
            for r in ruas:
                if r['tipo'] in A_PE or len(r['pts']) < 2 or r.get('nome') == 'Avenida do Contorno': continue
                x_ = LineString(r['pts']).intersection(nova)
                for g_ in getattr(x_, 'geoms', [x_]):
                    if g_.geom_type == 'Point' and pts_c[0][0] + 20 < g_.x < fim_x + r['larg']:
                        fim_x = min(fim_x, g_.x - r['larg'] / 2 - calc - 0.3); log('  praça: limite leste na rua %r (%s) em u=%.0f' % (r.get('nome', ''), r['tipo'], g_.x))
            # AS RUAS DO BAIRRO ATRAVESSAM A DIAGONAL (dono, 22/12/2026, com a planta riscada: "É só transformar isso em uma rua
            # comum e cruzamentos que fazem sentido"). Cada rua do bairro do oeste que termina na diagonal (ou sem saída perto
            # dela) segue reta, cruza a diagonal num cruzamento e vai até a primeira rua do outro lado (a Contorno da curva ou a
            # rua do bairro de cima). O triângulo entre a diagonal e a curva vira quarteirão com casa em fila de frente pra rua.
            alvos = [nova] + [LineString(r['pts']) for r in ruas if r['tipo'] not in A_PE and len(r['pts']) > 1
                              and r.get('nome') != 'Avenida do Contorno' and leste.contains(Point(r['pts'][len(r['pts']) // 2]))]
            ext = []
            for r in ruas:
                if r['tipo'] not in ('residential', 'living_street', 'unclassified', 'tertiary') or r.get('nome') == 'Avenida do Contorno' or len(r['pts']) < 2: continue
                for pts_ in (r['pts'], r['pts'][::-1]):
                    E_ = np.array(pts_[-1], float); de_ = diag.distance(Point(*E_))
                    if de_ > larg_c / 2 + calc + 32 or (leste.contains(Point(*E_)) and de_ > 1.5): continue
                    ln_ = LineString(pts_)
                    if ln_.length < 20: continue
                    pr_ = np.array(ln_.interpolate(ln_.length - 18).coords[0]); v_ = E_ - pr_; v_ = v_ / np.linalg.norm(v_)
                    if np.dot(v_, nE) < 0.4: continue                            # (não vai pro outro lado da diagonal)
                    raio = LineString([tuple(E_), tuple(E_ + v_ * 260)])
                    best = None
                    for al in alvos:
                        x_ = raio.intersection(al)
                        for g_ in getattr(x_, 'geoms', [x_]):
                            if g_.geom_type == 'Point' and leste.contains(g_) and diag.distance(g_) > larg_c / 2 + calc + 6:
                                dd = math.dist(E_, (g_.x, g_.y))
                                if best is None or dd < best[0]: best = (dd, (g_.x, g_.y))
                    if best and all(LineString([tuple(E_), best[1]]).distance(LineString(e_[1])) > 20 for e_ in ext):
                        ext.append((r, [tuple(E_), best[1]]))
            log('ruas que atravessam a diagonal: %s' % ', '.join('%s (%.0f m)' % (r.get('nome') or r['tipo'], math.dist(*l)) for r, l in ext))
            # (o triângulo vai até a rua de cima que atravessou — além dela ficam as casas que desceram)
            Qtopo = box(J2w[0] - 50, J2w[1] - 50, fim_x, J2w[1] + ud[1] * 150)
            if ext:
                r_t, l_t = max(ext, key=lambda e_: (e_[1][0][1] + e_[1][1][1]) / 2)
                vt_ = np.subtract(l_t[1], l_t[0]); vt_ = vt_ / np.linalg.norm(vt_); nt_ = np.array([vt_[1], -vt_[0]])
                if nt_[1] > 0: nt_ = -nt_                                        # (pro sul)
                a_ = np.array(l_t[0]) - vt_ * 400; b_ = np.array(l_t[1]) + vt_ * 400
                Qtopo = Polygon([tuple(a_), tuple(b_), tuple(b_ + nt_ * 600), tuple(a_ + nt_ * 600)]).intersection(box(J2w[0] - 50, J2w[1] - 50, fim_x, 2000))
            Q = leste.intersection(norte_c).intersection(Qtopo).difference(corr_n).difference(corr_d)
            # (fica só casa que desceu com a faixa e está inteira dentro: o resto — pontas de rua, terreno, o trecho velho — sai)
            fica_c = []   # (o triângulo fica todo praça: casa solta no meio da praça não é rua comum)
            Q = Q.difference(unary_union([p['g'] for p in fica_c]).buffer(1.2)) if fica_c else Q
            limpa = unary_union([velho, Q])
            asfalto = asfalto.difference(limpa); calc_av = calc_av.difference(limpa)
            calc_rua, piso, verde, canteiro, particular, esplanada_srv = (g.difference(limpa) for g in (calc_rua, piso, verde, canteiro, particular, esplanada_srv))
            sat_chao = {k_: g.difference(limpa) for k_, g in sat_chao.items()}
            ids_fica = {id(p) for p in fica_c}
            predios = [p for p in predios if id(p) in ids_fica or (not limpa.intersects(p['g'].centroid) and not p['g'].intersects(limpa.buffer(-0.5)) and not p['g'].intersects(corr_n))]
            pontos = [pt for pt in pontos if not limpa.contains(Point(pt['p'])) and not corr_n.contains(Point(pt['p']))]
            cortar = lambda m: [[list(c) for c in s_.coords] for s_ in getattr(LineString(m).difference(limpa.union(corr_n)), 'geoms', [LineString(m).difference(limpa.union(corr_n))]) if s_.geom_type == 'LineString' and s_.length > 1]
            muros = [m2 for m in muros for m2 in cortar(m)]
            cercas = [dict(c, pts=m2) for c in cercas for m2 in cortar(c['pts'])]
            vivos = [i for i, pr in enumerate(postes_rede) if not limpa.contains(Point(pr['p']))]; idx = {o: n for n, o in enumerate(vivos)}
            postes_rede = [postes_rede[i] for i in vivos]; fios = [[idx[a], idx[b]] for a, b in fios if a in idx and b in idx]
            faixas = [f for f in faixas if not limpa.contains(Point(f['p']))]
            # (as ruas: some o trecho velho da Contorno e as pontas que sobraram dentro da praça; entra a curva)
            ruas2 = []
            for r in ruas:
                if len(r['pts']) < 2: continue
                g = LineString(r['pts']).difference(limpa.buffer(1.0))
                if r.get('nome') == 'Avenida do Contorno': g = g.difference(velho.buffer(3.0))
                for s_ in getattr(g, 'geoms', [g]):
                    if s_.geom_type == 'LineString' and s_.length > 12: ruas2.append(dict(r, pts=[[round(x, 2), round(y, 2)] for x, y in s_.coords]))
            ruas = [r for r in ruas2 if not (r.get('nome') == 'Avenida do Contorno' and LineString(r['pts']).within(LineString(cw).buffer(2.0)))]
            ruas.append({'tipo': 'tertiary', 'nome': 'Avenida do Contorno', 'larg': larg_c, 'pts': [[round(x, 2), round(y, 2)] for x, y in nova.coords]})
            g_a = nova.buffer(larg_c / 2); g_c = nova.buffer(larg_c / 2 + calc)
            asfalto = unary_union([asfalto, g_a])
            calc_rua = unary_union([calc_rua.difference(g_a), g_c.difference(asfalto)])
            for nome_ in ('piso', 'verde', 'canteiro', 'particular', 'esplanada_srv', 'calc_av'):
                globals()[nome_] = globals()[nome_].difference(g_c)
            sat_chao = {k_: g.difference(g_c) for k_, g in sat_chao.items()}
            so_ruas = unary_union([so_ruas, g_a])
            # (as ruas que atravessam: asfalto, calçada; o que estava no caminho sai)
            for r_, l_ in ext:
                v_ = np.subtract(l_[1], l_[0]); v_ = v_ / np.linalg.norm(v_)
                ln_ = LineString([tuple(np.array(l_[0]) - v_ * 1.0), tuple(np.array(l_[1]) + v_ * 2.0)])
                lg = r_.get('larg', 8.0); e_a = ln_.buffer(lg / 2, cap_style='flat'); e_c = ln_.buffer(lg / 2 + calc, cap_style='flat')
                asfalto = unary_union([asfalto, e_a])
                calc_rua = unary_union([calc_rua.difference(e_a), e_c.difference(asfalto)])
                for nome_ in ('piso', 'verde', 'canteiro', 'particular', 'esplanada_srv', 'calc_av'):
                    globals()[nome_] = globals()[nome_].difference(e_c)
                sat_chao = {k_: g.difference(e_c) for k_, g in sat_chao.items()}
                predios = [p for p in predios if not p['g'].intersects(e_c)]
                pontos = [pt for pt in pontos if not e_c.contains(Point(pt['p']))]
                cort_ = lambda m: [[list(c) for c in s_.coords] for s_ in getattr(LineString(m).difference(e_c), 'geoms', [LineString(m).difference(e_c)]) if s_.geom_type == 'LineString' and s_.length > 1]
                muros = [m2 for m in muros for m2 in cort_(m)]
                cercas = [dict(c, pts=m2) for c in cercas for m2 in cort_(c['pts'])]
                so_ruas = unary_union([so_ruas, e_a])
                ruas.append(dict(r_, pts=[[round(x, 2), round(y, 2)] for x, y in ln_.coords]))
            # (dono, 22/12/2026: "Deixe as ruas mais alinhadas com larguras contínuas, veja quão bugado isso está"). Os pedaços
            # que andaram e entortaram deixavam ponta de asfalto, rua dobrada em cima de rua e largura que muda no cruzamento. Na
            # região em volta da diagonal, o chão da rua é refeito pela linha do meio de cada rua: o pedaço repetido (uma rua por
            # cima da outra) e a ponta solta curta saem; a Contorno tem a mesma largura do começo ao fim; o asfalto e a calçada
            # saem de novo de cada linha, com a largura dela. O que era asfalto torto e ficou sem rua vira lote.
            R3 = Point(*J2w).buffer(260).intersection(norte_c.buffer(larg_c)).difference(SOLIDO.buffer(12))
            for r in ruas:
                if r.get('nome') == 'Avenida do Contorno' and r['tipo'] not in A_PE: r['larg'] = larg_c; r['tipo'] = 'tertiary'
            ls_ = [(r, LineString(r['pts'])) for r in ruas if len(r['pts']) > 1]
            fora_ = [r for r, l in ls_ if not l.intersects(R3) or r['tipo'] in A_PE or r.get('tunel')]
            cand_ = sorted([(r, l) for r, l in ls_ if l.intersects(R3) and r['tipo'] not in A_PE and not r.get('tunel')], key=lambda x: -x[1].length)
            fica_r = []
            for r, l in cand_:
                if l.length < 10: continue
                if any(l.difference(l2.buffer(max(r2['larg'], r['larg']) / 2 + 1.5)).length < 0.35 * l.length for r2, l2 in fica_r): continue
                fica_r.append((r, l))
            # (a ponta solta curta: uma das pontas não chega em rua nenhuma nem na beira)
            todas_l = [l for _, l in fica_r] + [LineString(r['pts']) for r in fora_ if r['tipo'] not in A_PE]
            def solta(l):
                for c in (l.coords[0], l.coords[-1]):
                    pt_ = Point(c)
                    if not QUADRO.buffer(-5).contains(pt_): continue
                    if all(o is l or o.distance(pt_) > 3.0 for o in todas_l): return True
                return False
            tira_r = [(r, l) for r, l in fica_r if l.length < 40 and solta(l)]
            fica_r = [x for x in fica_r if x not in tira_r]
            log('ruas refeitas pela linha do meio: %d (saem %d repetidas e %d pontas soltas)' % (len(fica_r), len(cand_) - len(fica_r) - len(tira_r), len(tira_r)))
            ruas = fora_ + [r for r, _ in fica_r]
            asf_R = unary_union([l.buffer(max(r['larg'] / 2, 3.0) if r['tipo'] == 'service' else r['larg'] / 2) for r, l in fica_r]).intersection(R3)
            cal_R = unary_union([l.buffer(r['larg'] / 2 + calc) for r, l in fica_r if r['tipo'] != 'service']).intersection(R3).difference(asf_R)
            cav_R = unary_union([l.buffer(r['larg'] / 2 + calc) for r, l in fica_r if r['tipo'] in AVENIDA]).intersection(cal_R)
            antes_ = unary_union([asfalto, calc_rua, calc_av]).intersection(R3)
            asfalto = unary_union([asfalto.difference(R3), asf_R])
            calc_av = unary_union([calc_av.difference(R3).difference(asf_R), cav_R])
            calc_rua = unary_union([calc_rua.difference(R3).difference(asf_R).difference(cav_R), cal_R.difference(cav_R)])
            nv_ = unary_union([asf_R, cal_R])
            livre_ = antes_.difference(nv_)
            piso, verde, canteiro, esplanada_srv = (g.difference(nv_) for g in (piso, verde, canteiro, esplanada_srv))
            particular = unary_union([particular.difference(nv_), livre_])
            sat_chao = {k_: g.difference(nv_) for k_, g in sat_chao.items()}
            so_ruas = unary_union([so_ruas.difference(R3), asf_R])
            predios = [p for p in predios if p['g'].intersection(nv_).area < 1.0]
            pontos = [pt for pt in pontos if not asf_R.contains(Point(pt['p']))]
            cort_ = lambda m: [[list(c) for c in s_.coords] for s_ in getattr(LineString(m).difference(asf_R), 'geoms', [LineString(m).difference(asf_R)]) if s_.geom_type == 'LineString' and s_.length > 1]
            muros = [m2 for m in muros for m2 in cort_(m)]
            cercas = [dict(c, pts=m2) for c in cercas for m2 in cort_(c['pts'])]
            # (os quarteirões novos: casa em fila de frente pra rua — lote de 6 a 9 m, 11 a 15 m de fundo, colada na calçada ou
            # recuada atrás do muro da garagem; o fundo é quintal. O pedaço pequeno demais pra casa vira pracinha)
            via_n = unary_union([asfalto, calc_rua, calc_av])
            # (os quarteirões em volta que ficaram sem casa — o terreno que sobrou do norte, o pedaço entre as ruas novas — entram
            # também: o que tinha neles sai e vira lote)
            R2 = Point(*J2w).buffer(230).intersection(norte_c).intersection(QUADRO.buffer(30)).difference(via_n.buffer(0.05))
            vazios, parciais = [], []
            for b in getattr(R2, 'geoms', [R2]):
                if b.geom_type != 'Polygon' or b.area < 220 or b.distance(SOLIDO) < 10 or Q.contains(b.representative_point()): continue
                cob_ = sum(p['g'].intersection(b).area for p in predios if p['g'].intersects(b)) / b.area
                log('  quarteirão perto: %.0f m² em %s, coberto %.0f%%' % (b.area, np.round(b.centroid.coords[0]), 100 * cob_))
                if cob_ < 0.2: vazios.append(b)
                else: parciais.append(b)
            if vazios:
                vz = unary_union(vazios)
                predios = [p for p in predios if not vz.contains(p['g'].centroid)]
                pontos = [pt for pt in pontos if not vz.contains(Point(pt['p']))]
                piso, verde, canteiro, particular, esplanada_srv = (g.difference(vz) for g in (piso, verde, canteiro, particular, esplanada_srv))
                sat_chao = {k_: g.difference(vz) for k_, g in sat_chao.items()}
                muros = [m2 for m in muros for m2 in ([[list(c) for c in s_.coords] for s_ in getattr(LineString(m).difference(vz.buffer(0.5)), 'geoms', [LineString(m).difference(vz.buffer(0.5))]) if s_.geom_type == 'LineString' and s_.length > 1])]
                log('quarteirões vazios em volta que recebem casa: %d (%.0f m²)' % (len(vazios), vz.area))
            if parciais:
                # (no quarteirão que já tem casa, o resto do terreno do norte — o mato, a areia, o cimento — vira lote, e a frente
                # sem casa recebe casa)
                pz = unary_union(parciais)
                piso, verde, esplanada_srv = (g.difference(pz) for g in (piso, verde, esplanada_srv))
                sat_chao = {k_: g.difference(pz) for k_, g in sat_chao.items()}
                pontos = [pt for pt in pontos if not (pz.contains(Point(pt['p'])) and pt['k'] in ('arvore', 'arvore_grande'))]
            Qb = unary_union([Q.difference(via_n.buffer(0.05))] + vazios + parciais)
            _rq = _random.Random(23); n_casas = 0; n_prac = 0
            for b in getattr(Qb, 'geoms', [Qb]):
                if b.geom_type != 'Polygon' or b.area < 25: continue
                casas_b = []
                if b.area >= 220:
                    bo = _orient(b.simplify(0.4), 1.0); cs = list(bo.exterior.coords)
                    ocup_b = unary_union([p['g'] for p in predios if p['g'].intersects(b)]).buffer(0.3)
                    for (ax, ay), (bx, by) in zip(cs, cs[1:]):
                        L = math.hypot(bx - ax, by - ay)
                        if L < 7: continue
                        ex, ey = (bx - ax) / L, (by - ay) / L; nx, ny = -ey, ex
                        if not via_n.buffer(0.3).contains(Point((ax + bx) / 2 - nx * 1.5, (ay + by) / 2 - ny * 1.5)): continue
                        s_ = 0.0
                        while s_ < L - 6:
                            w = _rq.uniform(6, 9)
                            if L - s_ - w < 6: w = L - s_
                            if w > 12: w /= 2
                            p0 = (ax + ex * s_, ay + ey * s_); p1 = (ax + ex * (s_ + w), ay + ey * (s_ + w)); s_ += w
                            fundo = _rq.uniform(11, 15); rec = 0.0 if _rq.random() < 0.65 else 2.8
                            lote_ = Polygon([p0, p1, (p1[0] + nx * fundo, p1[1] + ny * fundo), (p0[0] + nx * fundo, p0[1] + ny * fundo)])
                            if lote_.intersection(ocup_b).area > 0.2 * lote_.area: continue
                            casa = Polygon([(p0[0] + ex * 0.1 + nx * rec, p0[1] + ey * 0.1 + ny * rec), (p1[0] - ex * 0.1 + nx * rec, p1[1] - ey * 0.1 + ny * rec),
                                            (p1[0] - ex * 0.1 + nx * fundo, p1[1] - ey * 0.1 + ny * fundo), (p0[0] + ex * 0.1 + nx * fundo, p0[1] + ey * 0.1 + ny * fundo)])
                            casa = casa.intersection(b.buffer(-0.2)).difference(ocup_b.buffer(0.3))
                            if casa.geom_type == 'MultiPolygon': casa = max(casa.geoms, key=lambda x: x.area)
                            if casa.is_empty or casa.geom_type != 'Polygon' or casa.area < 30: continue
                            dois = _rq.random() < 0.3; laje = _rq.random() < 0.25
                            predios.append({'osm': None, 'tipo': 'house', 'nome': '', 'altura': 6.2 if dois else 3.2, 'andares': 2 if dois else 1,
                                            'telhado': 'laje' if laje else 'telha', 'cor_telhado': None, 'rua': '', 'uso': '', 'loja': '', 'g': casa.simplify(0.1), 'nova': True})
                            ocup_b = unary_union([ocup_b, casa]); casas_b.append(casa); n_casas += 1
                if casas_b or b in parciais:
                    particular = unary_union([particular, b])
                else:
                    meio = b.buffer(-calc)
                    verde = unary_union([verde, meio]); calc_rua = unary_union([calc_rua, b.difference(meio)]); n_prac += 1
                    for xx in np.arange(meio.bounds[0] + 4, meio.bounds[2], 9.0) if not meio.is_empty else []:
                        for yy in np.arange(meio.bounds[1] + 4, meio.bounds[3], 9.0):
                            if meio.buffer(-2.5).contains(Point(xx, yy)): pontos.append({'k': 'arvore', 'p': [round(xx, 2), round(yy, 2)]})
            log('curva da Contorno: sai da diagonal a %d m do cruzamento; quarteirões novos com %d casas, %d pracinha(s)' % (LA, n_casas, n_prac))
        # (a beira de cima: até onde a faixa que desceu ainda tem chão)
        xs = np.linspace(B.bounds[0], B.bounds[2], 60)
        _, ys = campo(xs, np.full_like(xs, FONTE.bounds[3]), D2)
        TOPO_N = float(min(cv + V, ys.min() - 10))
        log('norte: a beira de cima do mapa fica em v = %.0f (era %.0f)' % (TOPO_N, cv + V))
    # (a calçada do estádio: da parede até a rua, onde ficam os portões)
    calc_est = SOLIDO.buffer(CALC_EST + 4).difference(SOLIDO).difference(asfalto).difference(calc_av)
    calc_rua = unary_union([calc_rua, calc_est])
    sat_chao = {k: g.difference(calc_est) for k, g in sat_chao.items()}
    piso = piso.difference(calc_est); esplanada_srv = esplanada_srv.difference(calc_est); particular = particular.difference(calc_est)
    casas = unary_union([p['g'] for p in predios])
    calc_rua = calc_rua.difference(casas.buffer(0.3))
    # (o chão sem nada entre o estádio e as ruas em volta — a sobra da esplanada que a Contorno não cobriu — vira calçada de
    # cimento: a entrada do estádio fica toda na calçada)
    soltos = [g for g in getattr(asfalto, 'geoms', [asfalto]) if g.area < 400]
    if soltos:
        asfalto = unary_union([g for g in getattr(asfalto, 'geoms', [asfalto]) if g.area >= 400]); log('asfalto solto que sai: %d pedaços' % len(soltos))
    tudo = unary_union([asfalto, calc_av, calc_rua, piso, verde, canteiro, esplanada_srv, casas] + list(sat_chao.values()))
    vazio = SOLIDO.buffer(45).difference(SOLIDO).difference(tudo.buffer(0.05))
    vazio = unary_union([g for g in getattr(vazio, 'geoms', [vazio]) if g.area > 20])
    if not vazio.is_empty: calc_rua = unary_union([calc_rua, vazio]); log('calçada da sobra perto do estádio: %.0f m²' % vazio.area)
    calcada = unary_union([calc_rua, calc_av]); via = unary_union([asfalto, calcada])
    portoes = [dict(g, u=round(puxa(g['u'], g['v'])[0], 2), v=round(puxa(g['u'], g['v'])[1], 2)) for g in d.get('portoes', [])]
    filas_uv = [dict(f, pts=[list(puxa(*c)) for c in f['pts']]) for f in d.get('filas', [])]
    pm_uv = [list(puxa(*c)) for c in d.get('pm', [])]
    rua_ou_piso = unary_union([via, piso]).buffer(0.5)
    for p in predios:
        g = orient(p['g'] if p['g'].geom_type == 'Polygon' else max(p['g'].geoms, key=lambda x: x.area), 1.0); p['g'] = g
        cs = list(g.exterior.coords)[:-1]; fr = []
        for i in range(len(cs)):
            (x0, y0), (x1, y1) = cs[i], cs[(i + 1) % len(cs)]
            L = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
            if L < 2.2: continue
            nx, ny = (y1 - y0) / L, -(x1 - x0) / L
            if rua_ou_piso.contains(Point((x0 + x1) / 2 + nx * 4, (y0 + y1) / 2 + ny * 4)): fr.append(i)
        p['frente'] = fr
    # (o quadro velho preso nos padrões: a lambda solta lia o cu/WA novos na hora da chamada e as entradas da cena base
    # caíam fora do estádio)
    px_velho = lambda x, y, cu=cu, cv=cv, WA=WA, HA=HA: (cu + (x - WA / 2) / S, cv - (y - HA / 2) / S)
    U, cu = U_n, cu_n
    if TOPO_N is not None:
        V_n = math.floor((TOPO_N - (cv - V)) / 2); cv = round((cv - V) + V_n, 1); V = V_n
    log('quadro final: %.0f × %.0f m' % (2 * U, 2 * V))
    QD = {'u': U, 'v': V, 'cu': cu, 'cv': cv}
    WA, HA = int(round(2 * U * S)), int(round(2 * V * S)); COLS, ROWS = WA // CEL, HA // CEL
    QUADRO = box(cu - U, cv - V, cu + U, cv + V); GRANDE = QUADRO.buffer(30, join_style='mitre')
    # (tudo cortado no quadro novo com a folga: o que sobrou de fora não vai pro Blender)
    asfalto, calc_av, calc_rua, piso, verde, canteiro, particular, esplanada_srv = \
        (g.intersection(GRANDE) for g in (asfalto, calc_av, calc_rua, piso, verde, canteiro, particular, esplanada_srv))
    calcada = unary_union([calc_rua, calc_av]); via = unary_union([asfalto, calcada])
    sat_chao = {k: g.intersection(GRANDE) for k, g in sat_chao.items()}
    # (dono, 22/12/2026: "corrija o chão" — a mancha do satélite saía em escadinha de 2 m, com placa solta de asfalto no
    # meio do terreno de terra. Agora a mancha é alisada (fecha o buraco e tira a tira fina de menos de 5 m, arredonda o
    # canto) e o pedaço pequeno sai: asfalto e concreto abaixo de 250 m², grama abaixo de 60 m²)
    _ocup = unary_union([via, piso, casas, particular, verde, canteiro, esplanada_srv])
    def _alisa(g, minimo):
        if g.is_empty: return g
        h = g.buffer(2.0).buffer(-4.5).buffer(2.5).simplify(0.6).intersection(g.buffer(1.5)).difference(_ocup)
        return unary_union([x for x in getattr(h, 'geoms', [h]) if x.geom_type == 'Polygon' and x.area >= minimo])
    sat_chao = {k: _alisa(g, 60 if k == 'sat_grama' else 250) for k, g in sat_chao.items()}
    log('chão do satélite alisado: grama %.0f m², asfalto %.0f m², concreto %.0f m²' % tuple(sat_chao[k].area for k in ('sat_grama', 'sat_asfalto', 'sat_concreto')))
    predios = [p for p in predios if GRANDE.intersects(p['g'])]; casas = unary_union([p['g'] for p in predios])
    pontos = [pt for pt in pontos if GRANDE.contains(Point(pt['p']))]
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
    if abs(Wv / R.get('escala', S) - 2 * Uv) > 4 or abs(Hv / R.get('escala', S) - 2 * Vv) > 4:
        log('variação %r é de outro quadro (a cena assada é de antes destes arredores): fica de fora' % k); continue
    cu0, cv0 = (W_OLD[2], W_OLD[3]) if PUXAR else (cu, cv)
    de = lambda x, y, Wv=Wv, Hv=Hv, er=R.get('escala', S): (cu0 + (x - Wv / 2) / er, cv0 - (y - Hv / 2) / er)
    mv = lambda m: mover_px(m, de, e_) if PUXAR else m
    variantes[k[len(d['id']):]] = {l: [mv(m) for m in R.get(l) or []] for l in ('spawns', 'entradas', 'fugas', 'pmPostos', 'filas', 'grades')}
    if isinstance(R.get('assentos'), dict): variantes[k[len(d['id']):]]['assentos'] = {a: mv(b) for a, b in R['assentos'].items()}
log('variações:', ', '.join(repr(k) for k in variantes))

# (o Street View em volta do estádio: terra e areia batida, capim seco, a esplanada de concreto — não gramado. A grama do
# mapa e a do satélite que ficam a menos de 150 m do estádio viram o chão de terra; a ilha da rotatória continua grama)
_terra = SOLIDO.buffer(150).difference(Point(0, 0).buffer(80)) if CASTELAO else Polygon()   # (o gramado do campo, lá dentro, fica)
verde = verde.difference(_terra)
sat_chao['sat_grama'] = sat_chao['sat_grama'].difference(_terra)
# (o Centro de Formação Olímpica, do outro lado da Alberto Craveiro: a fachada de placas verdes, brancas e cinza)
_ac_l = unary_union([LineString(r['pts']) for r in ruas if (r.get('nome') or '') == 'Avenida Alberto Craveiro' and len(r['pts']) > 1])
_n_sai = len(predios)
predios = [p for p in predios if not CASTELAO or not (p['g'].area < 600 and -270 <= p['g'].centroid.x <= -90 and -310 <= p['g'].centroid.y <= -140
                                      and p['g'].distance(_ac_l) < 35)]   # (na frente dele o Street View só mostra o muro baixo e a grade)
for p in predios:
    c_ = p['g'].centroid
    if CASTELAO and p['g'].area > 3000 and -270 <= c_.x <= -90 and -310 <= c_.y <= -140: p['fachada'] = 'mosaico'
log('Centro de Formação Olímpica: %d prédios de placas, %d puxadinhos da frente tirados' % (sum(1 for p in predios if p.get('fachada')), _n_sai - len(predios)))
# (O POSTO DA PAULINO ROCHA, do outro lado da avenida, em frente ao estádio — o Street View: a cobertura amarela com a faixa
# azul em cima das bombas, a loja de faixa verde ao lado, o pátio de concreto. No mapa a cobertura vinha como um prédio fechado
# de 7 m (o contorno e a parte dele); vira a cobertura em pilares, e a lojinha ao lado, a loja do posto)
postos = []
_cob_osm = (1169856507, 1169834732)
_cob = [p for p in predios if p.get('osm') in _cob_osm]
if _cob:
    _gc = max((p['g'] for p in _cob if p.get('osm') == 1169834732), key=lambda g: g.area, default=_cob[0]['g']).simplify(0.6)
    predios = [p for p in predios if p.get('osm') not in _cob_osm]
    _loja = next((p for p in predios if p.get('osm') == 1169834733), None)
    if _loja:
        _loja['fachada'] = 'posto_loja'; _loja['altura'] = 4.2; _loja['telhado'] = 'laje'
        _loja['faixa_pts'] = [[round(x, 2), round(y, 2)] for x, y in _loja['g'].buffer(0.25, join_style=2).exterior.coords[:-1]]
    _ruas_l = unary_union([LineString(r['pts']) for r in ruas if (r.get('nome') or '').endswith('Paulino Rocha') and len(r['pts']) > 1])
    _rr = _gc.minimum_rotated_rectangle; _cs = list(_rr.exterior.coords)[:4]
    _e = sorted([(math.dist(_cs[i], _cs[i + 1]), _cs[i], _cs[i + 1]) for i in range(3)], key=lambda t: -t[0])[0]
    _ux, _uy = (_e[2][0] - _e[1][0]) / _e[0], (_e[2][1] - _e[1][1]) / _e[0]
    _c = _gc.centroid; _L = _e[0]; _W = _rr.area / _L
    pil_, ilh_ = [], []
    for fl in (-1 / 3, 0, 1 / 3):
        for fw in (-0.22, 0.22):
            x_ = _c.x + _ux * fl * _L - _uy * fw * _W; y_ = _c.y + _uy * fl * _L + _ux * fw * _W
            if _gc.buffer(-1).contains(Point(x_, y_)): pil_.append([round(x_, 2), round(y_, 2)]); ilh_.append([round(x_, 2), round(y_, 2), round(math.atan2(_uy, _ux), 3)])
    _q = _np_pts(_gc.exterior, _ruas_l)[0] if not _ruas_l.is_empty else _c
    _patio = _gc.buffer(7, join_style=2).difference(unary_union([asfalto, calc_rua, calc_av])).difference(unary_union([p['g'] for p in predios]))
    _patio = max(getattr(_patio, 'geoms', [_patio]), key=lambda g: g.area)
    postos.append({'cobertura': [[round(x, 2), round(y, 2)] for x, y in _gc.exterior.coords[:-1]], 'pilares': pil_, 'ilhas': ilh_,
                   'totem': [round(_q.x, 2), round(_q.y, 2)], 'patio': [[round(x, 2), round(y, 2)] for x, y in _patio.exterior.coords[:-1]]})
    log('posto: cobertura de %.0f m², %d pilares, pátio de %.0f m²' % (_gc.area, len(pil_), _patio.area))
# A TRINCHEIRA DO TÚNEL (dono, 22/12/2026, com a foto aérea da rotatória: as pistas do meio da Paulino Rocha — as do Túnel
# Jornalista Demócrito Dummar — descem entre paredes de concreto, cortam a ilha da rotatória ao meio e passam por baixo do
# anel, que vira duas pontes curtas). A profundidade vai pela distância ao meio da rotatória (medido no mapa): 6,5 m até 55 m
# dele e sobe em rampa até o nível da rua a 180 m. O buraco sai do chão (o asfalto, a grama, o canteiro, a calçada), as pontes
# ficam; na beira, o guarda-corpo de pilarete e dois tubos.
ROT_C, TR_FUNDO, TR_R0, TR_R1 = (25.0, -262.0), 6.5, 55.0, 180.0
fundo_tr = lambda x, y: TR_FUNDO * min(1.0, max(0.0, (TR_R1 - math.hypot(x - ROT_C[0], y - ROT_C[1])) / (TR_R1 - TR_R0)))
_tun_r = [r for r in ruas if 'Túnel' in (r.get('nome') or '') and len(r['pts']) > 1]
_zona = Point(*ROT_C).buffer(TR_R1 - 4)
trincheira = None
if _tun_r:
    # (A LARGURA DO BURACO, medida no print do satélite alinhado — o perfil de claro e escuro de lado a lado, de 5 em 5 m ao
    # longo da trincheira, dentro da ilha e fora dela: as duas paredes ficam a 18,5 m e a 16,9 m do eixo, 35,4 m de vão; as
    # duas mãos do túnel do mapa davam uns 30,5 m, com o meio 0,7 m para o lado do bico da Paulino Rocha. A faixa de cada mão
    # cresce 2,6 m de cada lado e o buraco anda 0,7 m para a parede de cima; os eixos das mãos ficam onde estão)
    from shapely.affinity import translate as _transl
    _TR_A, _TR_N = (0.6884, 0.7253), (0.7253, -0.6884)       # (o rumo do eixo e o lado do bico, a parede de baixo)
    _tb = _transl(unary_union([faixa(r['pts'], r['larg'] / 2 + 2.6) for r in _tun_r]), -0.7 * _TR_N[0], -0.7 * _TR_N[1]).intersection(_zona)
    _anel = [r for r in ruas if r not in _tun_r and r['tipo'] not in A_PE and len(r['pts']) > 1 and all(math.hypot(x - ROT_C[0], y - ROT_C[1]) < 75 for x, y in r['pts'])]
    # (as outras ruas de nível — as pistas de fora da Paulino Rocha — não afundam: o buraco fica entre elas)
    _nivel = unary_union([faixa(r['pts'], r['larg'] / 2) for r in ruas if r not in _tun_r and r not in _anel and r['tipo'] not in A_PE and len(r['pts']) > 1])
    # (as duas mãos do túnel lado a lado: o chão entre elas some — o fundo é um buraco só. O mapa deixava uma tira de 4 m no
    # nível da rua entre as duas mãos, um paredão de 6,5 m no meio da trincheira; no satélite e na foto da trincheira o
    # canteiro do meio fica lá embaixo, baixo, entre as duas pistas)
    _piso = _tb.buffer(2.7, join_style=2).buffer(-2.7, join_style=2).intersection(_zona).difference(_nivel).buffer(-0.3).buffer(0.3)
    # (a ponte é o anel inteiro por cima do buraco, com o canteiro do meio: antes saíam duas lajes por ponte, com o vão no meio)
    # (A PONTE DO LADO DO ESTÁDIO, no mesmo print, de raio em raio a partir do meio da rotatória: a mureta branca de fora corre
    # a 69,9 m do meio — o anel do mapa acabava a 64,8 m, e a ponte começava 6 m antes do canto de verdade da trincheira. A
    # laje vai até a mureta, com o asfalto do anel mais largo por cima do buraco, como no Street View de set/2024)
    _st = lambda s, t: (67.05 + _TR_A[0] * s + _TR_N[0] * t, -215.3 + _TR_A[1] * s + _TR_N[1] * t)   # (s ao longo do eixo, t de lado)
    _laje_se = Point(*ROT_C).buffer(69.9, quad_segs=64).difference(Point(*ROT_C).buffer(63.0, quad_segs=64)).intersection(
        Polygon([_st(-20, -30), _st(20, -30), _st(20, 30), _st(-20, 30)]))
    _ponte = unary_union([faixa(r['pts'], r['larg'] / 2 + 0.6) for r in _anel] + [_laje_se]).intersection(_piso) if _anel else Polygon()
    _corte = _piso.difference(_ponte).buffer(-0.02).buffer(0.02)    # (sem a lasca de largura zero na beira da laje com a parede)
    _corte = unary_union([g for g in getattr(_corte, 'geoms', [_corte]) if g.area > 30])
    for nome_ in ('asfalto', 'calcada', 'calc_rua', 'calc_av', 'piso', 'canteiro', 'verde', 'esplanada_srv'):
        if nome_ in globals() and globals()[nome_] is not None: globals()[nome_] = globals()[nome_].difference(_corte).buffer(0)
    for k_ in list(sat_chao): sat_chao[k_] = sat_chao[k_].difference(_corte).buffer(0)
    _laje_se = _laje_se.intersection(_piso).difference(_corte)
    asfalto = unary_union([asfalto, _laje_se])
    for nome_ in ('calcada', 'calc_rua', 'calc_av', 'piso', 'canteiro', 'verde', 'esplanada_srv'): globals()[nome_] = globals()[nome_].difference(_laje_se).buffer(0)
    for k_ in list(sat_chao): sat_chao[k_] = sat_chao[k_].difference(_laje_se).buffer(0)
    log('ponte do lado do estádio até a mureta de 69,9 m: mais %.0f m² de laje' % _laje_se.area)
    pontos[:] = [p for p in pontos if not _corte.buffer(0.8).contains(Point(p['p']))]
    faixas[:] = [f_ for f_ in faixas if not _corte.contains(Point(f_['p']))]
    cercas[:] = [c for c in cercas if c.get('tipo') != 'guarda_corpo_cc']
    # (o guarda-corpo: na beira do buraco onde ele já tem mais de 1 m, menos na boca das pontes)
    _beira = _corte.boundary.difference(_ponte.buffer(1.0))
    for g_ in getattr(_beira, 'geoms', [_beira]):
        if g_.geom_type != 'LineString': continue
        cs_ = [c for c in g_.coords]; run = []
        for c in cs_:
            if fundo_tr(*c) > 1.0: run.append(c)
            else:
                if len(run) > 2 and LineString(run).length > 6: cercas.append({'tipo': 'guarda_corpo_cc', 'pts': [[round(x, 2), round(y, 2)] for x, y in LineString(run).simplify(0.2).coords]})
                run = []
        if len(run) > 2 and LineString(run).length > 6: cercas.append({'tipo': 'guarda_corpo_cc', 'pts': [[round(x, 2), round(y, 2)] for x, y in LineString(run).simplify(0.2).coords]})
    # (O PARAPEITO DAS PONTES, no Street View da rotatória: a mureta branca de concreto de 1 m na beira da pista do anel, por
    # cima do buraco, com o guarda-corpo em cima — do lado da ilha pintado de azul com os montantes vermelhos, do lado de fora
    # cinza. Sai a beira da laje que dá pro buraco)
    from shapely.ops import linemerge as _lm
    _pp = _ponte.boundary.intersection(_corte.buffer(0.35))
    _pp = _lm(_pp) if _pp.geom_type == 'MultiLineString' else _pp
    n_par = 0
    for g_ in getattr(_pp, 'geoms', [_pp]):
        if g_.geom_type != 'LineString' or g_.length < 3: continue
        m_ = g_.interpolate(0.5, normalized=True)
        cercas.append({'tipo': 'parapeito_ponte', 'lado': 'ilha' if math.hypot(m_.x - ROT_C[0], m_.y - ROT_C[1]) < ROT_R else 'fora',
                       'pts': [[round(x, 2), round(y, 2)] for x, y in g_.simplify(0.15).coords]}); n_par += 1
    log('pontes do anel: %d lajes, %d parapeitos' % (len(getattr(_ponte, 'geoms', [_ponte])), n_par))
    for r in _tun_r: r['tunel'] = True          # (no Blender: sem faixa pintada de nível; a trincheira pinta as dela lá embaixo)
    trincheira = {'centro': list(ROT_C), 'fundo': TR_FUNDO, 'r0': TR_R0, 'r1': TR_R1,
                  'piso': polis(_piso, 5), 'corte': polis(_corte, 5), 'pontes': polis(_ponte, 2),
                  'eixos': [[[round(x, 2), round(y, 2)] for x, y in LineString(r['pts']).intersection(_zona).coords] for r in _tun_r
                            if LineString(r['pts']).intersection(_zona).geom_type == 'LineString']}
    log('trincheira: buraco de %.0f m², %d pontes (%.0f m²), %d guarda-corpos' % (_corte.area, len(getattr(_ponte, 'geoms', [_ponte])), _ponte.area,
                                                                                sum(1 for c in cercas if c.get('tipo') == 'guarda_corpo_cc')))
# O BICO DA PAULINO ROCHA COM O ANEL, NA PONTE DO LADO DO ESTÁDIO (dono, 22/12/2026: "coloque a mureta e acerte a ponte"). No
# print alinhado, de metro em metro, e no Street View de set/2024: entre o anel e a pista da Paulino Rocha que desce para ele
# fica o bico de concreto claro de meio-fio branco, de 12 m, e na beira do anel a mureta branca de 1 m — a mesma do parapeito
# da ponte, que dobra no canto da trincheira e desce 10,5 m até o fim do bico; atrás dela, na beira do buraco, o guarda-corpo
# cinza. O mapa dava ali um canteiro de grama com borda de bloquete 4 m para dentro do anel e 10 m mais comprido: o resto dele
# é o asfalto do anel e da Paulino Rocha, que no print chegam na mureta e no meio-fio do bico
if trincheira:
    _bico = Polygon([(83.2, -222.6), (84.0, -228.0), (84.9, -233.1), (90.3, -234.5), (94.6, -210.6)]).difference(_corte.buffer(0.05)).buffer(0)
    _cx_b = Polygon([(74, -213), (93.8, -213), (92.7, -248), (74, -248)]).difference(Point(*ROT_C).buffer(60))
    _velho = _cx_b.difference(asfalto).difference(_corte.buffer(0.05)).buffer(0)
    _asf_b = _velho.difference(_bico)
    asfalto = unary_union([asfalto, _asf_b]).difference(_bico)
    for nome_ in ('calcada', 'calc_rua', 'calc_av', 'piso', 'canteiro', 'verde', 'esplanada_srv', 'particular'):
        globals()[nome_] = globals()[nome_].difference(_velho).difference(_bico).buffer(0)
    for k_ in list(sat_chao): sat_chao[k_] = sat_chao[k_].difference(_velho).difference(_bico).buffer(0)
    calc_rua = unary_union([calc_rua, _bico]); calcada = unary_union([calcada, _bico])   # (o bico tem meio-fio: é calçada de cimento)
    pontos[:] = [p for p in pontos if not _asf_b.contains(Point(p['p']))]
    faixas[:] = [f_ for f_ in faixas if not _velho.contains(Point(f_['p']))]
    # (a mureta sai do canto da laje com a trincheira, onde acaba o parapeito, e desce pela beira do anel até o fim do bico)
    _c0 = _np_pts(_ponte.boundary, Point(83.2, -222.6))[0]
    cercas.append({'tipo': 'mureta_anel', 'pts': [[round(_c0.x, 2), round(_c0.y, 2)], [84.0, -228.0], [84.9, -233.1]]})
    log('bico do anel com a Paulino Rocha: %.0f m² de concreto, %.0f m² do canteiro velho viram pista; mureta de %.1f m'
        % (_bico.area, _asf_b.area, LineString(cercas[-1]['pts']).length))
# A ILHA DA ROTATÓRIA PELO SATÉLITE E PELAS FOTOS (dono, 22/12/2026). A ilha era um gramado verde-vivo cheio de coqueiro. No
# satélite, nos dois drones e no Street View de dez/2024 ela é capim ralo com manchas de terra vermelha, e em cima ficam as
# palmeiras-azuis (a palmeira-de-bismarck: a estrela azul-prateada de 5 a 7 m vista de cima), as moitas verde-escuras e umas
# árvores de copa larga. O chão e cada planta saem da cor do satélite, no lugar delas (o pixel de 0,5 m; o satélite tem o
# céu meio azulado, então a palmeira é o azul-acinzentado claro e a sombra, o azul escuro)
ILHA_R = ROT_R - ROT_L / 2 - 2.6                 # (o passeio de bloquete da beira da ilha fica de fora)
_ilha = Point(*ROT_C).buffer(ILHA_R, quad_segs=32) if CASTELAO else Polygon()
if trincheira: _ilha = _ilha.difference(_piso.buffer(0.3)); trincheira['ilha_r'] = round(ILHA_R, 2)
ilha_terra = ilha_capim = Polygon()
if not _ilha.is_empty:
    _u0, _v0 = d['quadro']['cu'] - d['quadro']['u'], d['quadro']['cv'] + d['quadro']['v']   # (o satélite: o quadro da bancada a 2 px/m)
    _b = _ilha.bounds
    xa_, ya_ = int((_b[0] - _u0) * 2) - 2, int((_v0 - _b[3]) * 2) - 2
    xb_, yb_ = int((_b[2] - _u0) * 2) + 3, int((_v0 - _b[1]) * 2) + 3
    _sub = SAT[ya_:yb_, xa_:xb_].astype(float)
    _R, _G, _Bc = _sub[..., 0], _sub[..., 1], _sub[..., 2]; _lum = (_R + _G + _Bc) / 3
    _im = Image.new('L', (_sub.shape[1], _sub.shape[0]), 0); _dr = ImageDraw.Draw(_im)
    _px = lambda c: [((x - _u0) * 2 - xa_, (_v0 - y) * 2 - ya_) for x, y in c]
    for g_ in getattr(_ilha, 'geoms', [_ilha]):
        _dr.polygon(_px(g_.exterior.coords), fill=1)
        for h_ in g_.interiors: _dr.polygon(_px(h_.coords), fill=0)
    _den = np.asarray(_im).astype(bool)
    def _media(a_, k_=2):
        p_ = np.pad(a_, k_, mode='edge'); o_ = np.zeros_like(a_)
        for dy_ in range(-k_, k_ + 1):
            for dx_ in range(-k_, k_ + 1): o_ += p_[k_ + dy_:k_ + dy_ + a_.shape[0], k_ + dx_:k_ + dx_ + a_.shape[1]]
        return o_ / (2 * k_ + 1) ** 2
    # (a palmeira é o claro azulado e cheio de textura — a folha clara com o vão escuro —; a sombra é azul e lisa, o capim
    # seco é pardo. Longe 1,5 m da beira da ilha, onde o meio-fio também é claro e riscado)
    _lm = _media(_lum); _dp = np.sqrt(np.maximum(0, _media(_lum * _lum) - _lm * _lm))
    _den_in = _media(_den.astype(float), 3) > 0.999
    _palma = _den_in & (_media(_Bc - _R) > 18) & (_lm > 110) & (_media(_Bc - _G) > 0) & (_dp > 14)
    _verd = _den & (_G - _R > 14) & (_G - _Bc > 4)
    _terr = _den & (_R - _Bc > 28) & ~_palma & ~_verd
    _uv = lambda i, j: (_u0 + (xa_ + j + 0.5) / 2, _v0 - (ya_ + i + 0.5) / 2)
    def _caixas(mask):
        cx_ = []
        for i in range(mask.shape[0]):
            j = 0
            while j < mask.shape[1]:
                if mask[i, j]:
                    j0 = j
                    while j < mask.shape[1] and mask[i, j]: j += 1
                    u_a = _u0 + (xa_ + j0) / 2; u_b = _u0 + (xa_ + j) / 2; v_b = _v0 - (ya_ + i) / 2
                    cx_.append(box(u_a, v_b - 0.5, u_b, v_b))
                else: j += 1
        return unary_union(cx_) if cx_ else Polygon()
    ilha_terra = _caixas(_terr).buffer(0.75).buffer(-1.5).buffer(0.75).intersection(_ilha)
    ilha_terra = unary_union([g_ for g_ in getattr(ilha_terra, 'geoms', [ilha_terra]) if g_.geom_type == 'Polygon' and g_.area >= 6])
    ilha_capim = _ilha.difference(ilha_terra)
    def _manchas(mask):
        seen = np.zeros(mask.shape, bool); out = []
        for i0 in range(mask.shape[0]):
            for j0 in range(mask.shape[1]):
                if not mask[i0, j0] or seen[i0, j0]: continue
                q_ = deque([(i0, j0)]); seen[i0, j0] = True; px_ = []
                while q_:
                    a_, b_ = q_.popleft(); px_.append((a_, b_))
                    for da in (-1, 0, 1):
                        for db in (-1, 0, 1):
                            na, nb = a_ + da, b_ + db
                            if 0 <= na < mask.shape[0] and 0 <= nb < mask.shape[1] and mask[na, nb] and not seen[na, nb]:
                                seen[na, nb] = True; q_.append((na, nb))
                out.append(np.array(px_, float))
        return out
    def _pontos_da_mancha(px_, por):
        # (a mancha grande é mais de uma planta encostada: divide ao longo do eixo comprido, um pedaço por planta)
        k_ = max(1, min(5, int(round(len(px_) / 4 / por))))
        c_ = px_.mean(axis=0)
        if k_ == 1: return [(c_, len(px_) / 4)]
        w_, vv_ = np.linalg.eigh(np.cov((px_ - c_).T)); eix = vv_[:, -1]
        ordem = np.argsort((px_ - c_) @ eix)
        return [(px_[ch].mean(axis=0), len(ch) / 4) for ch in np.array_split(ordem, k_)]
    _antes = len(pontos)
    pontos = [pt for pt in pontos if not (pt['k'] in ('arvore', 'palmeira', 'arvore_nova') and _ilha.buffer(1.0).contains(Point(pt['p'])))]
    _sairam = _antes - len(pontos)
    n_pa = n_mo = n_ar = 0
    for px_ in _manchas(_palma):
        if len(px_) / 4 < 4: continue
        for (i_, j_), a_ in _pontos_da_mancha(px_, 25):
            u_, v_ = _uv(i_, j_); diam = 2 * math.sqrt(max(a_, 3) / math.pi)
            pontos.append({'k': 'palmeira_azul', 'p': [round(u_, 2), round(v_, 2)], 'h': round(min(6.0, max(2.8, 1.2 + diam * 0.6)), 1)}); n_pa += 1
    for px_ in _manchas(_verd):
        a_t = len(px_) / 4
        if a_t < 2.5: continue
        if a_t < 14:
            (i_, j_), _ = _pontos_da_mancha(px_, 99)[0]; u_, v_ = _uv(i_, j_)
            pontos.append({'k': 'moita', 'p': [round(u_, 2), round(v_, 2)], 'r': round(min(2.0, max(0.8, math.sqrt(a_t / math.pi))), 1)}); n_mo += 1
            continue
        for (i_, j_), a_ in _pontos_da_mancha(px_, 28):
            u_, v_ = _uv(i_, j_); pontos.append({'k': 'arvore_ilha', 'p': [round(u_, 2), round(v_, 2)], 'r': round(min(4.0, max(1.8, math.sqrt(a_ / math.pi))), 1)}); n_ar += 1
    canteiro = canteiro.difference(_ilha); verde = verde.difference(_ilha)
    sat_chao = {k_: g_.difference(_ilha) for k_, g_ in sat_chao.items()}
    log('ilha da rotatória pelo satélite: %.0f m² de capim, %.0f m² de terra; %d palmeiras-azuis, %d moitas, %d árvores (saíram os %d coqueiros do mapa)'
        % (ilha_capim.area, ilha_terra.area, n_pa, n_mo, n_ar, _sairam))
    # (o passeio de bloquete vermelho da beira da ilha fica com os 2,6 m do satélite: a calçada que a rua dava por dentro
    # cobria mais 1,4 m da ilha)
    calc_av = calc_av.difference(_ilha); calc_rua = calc_rua.difference(_ilha)
    # (a casa que a leitura dos telhados do satélite punha dentro da ilha é a casinha branca do meio do gramado, não casa)
    _n_pr = len(predios)
    predios = [p_ for p_ in predios if not Point(*ROT_C).buffer(ROT_R - ROT_L / 2).contains(p_['g'].centroid)]
    if len(predios) < _n_pr: casas = unary_union([p_['g'] for p_ in predios]); log('rotatória: %d casa(s) saíram de dentro da ilha' % (_n_pr - len(predios)))
    # OS POSTES ALTOS DA ROTATÓRIA (nos drones e no Street View: a haste com as duas luminárias de LED, na beira da ilha e
    # na calçada de fora do anel). Um a cada uns 40 m de volta, fora das pontes, da trincheira e do asfalto das entradas
    _fora_tr = _piso.buffer(2.5) if trincheira else Polygon()
    n_po = 0
    for r_ in (ILHA_R + 1.2, ROT_R + ROT_L / 2 + 1.3):
        n_ = max(4, int(round(2 * math.pi * r_ / 40.0)))
        for k_ in range(n_):
            # (o lugar que cai na beira da trincheira anda pela volta, de 4 em 4 m, até sair dela; o que cai no asfalto das
            # entradas fica sem poste)
            for dd_ in (0, 4, -4, 8, -8, 12, -12):
                a_ = 2 * math.pi * (k_ + 0.5) / n_ + dd_ / r_
                p_ = Point(ROT_C[0] + r_ * math.cos(a_), ROT_C[1] + r_ * math.sin(a_))
                if r_ > ROT_R and not calcada.contains(p_) and not _fora_tr.contains(p_): p_ = None; break
                if not (_fora_tr.contains(p_) or (r_ > ROT_R and not calcada.contains(p_))): break
            else: continue
            if p_ is None: continue
            if any(pt['k'] == 'poste_luz' and math.hypot(pt['p'][0] - p_.x, pt['p'][1] - p_.y) < 12 for pt in pontos): continue
            pontos.append({'k': 'poste_luz', 'p': [round(p_.x, 2), round(p_.y, 2)]}); n_po += 1
    log('rotatória: %d postes altos em volta do anel' % n_po)

# O TERRENO BALDIO DA SAÍDA DA ROTATÓRIA, ENTRE A PAULINO ROCHA E A JUSCELINO KUBITSCHEK (dono, 22/12/2026, com o Street View
# de set/2024: "esse terreno ao lado da rotatória é assim, veja que tem uma proteção que impede andar da rotatória pra lá"). O
# capim seco cor de palha com as manchas de chão pelado, as árvores dos cantos; na beira da calçada de bloquete, o
# guarda-corpo de pilar cinza com três tubos, que fecha o terreno inteiro — não se entra nele. A Rua Pedro Veríssimo de
# serviço do mapa, que o cortava ao meio, no satélite é uma trilha de chão batido entre duas fileiras de toco: sai a rua
from shapely.ops import linemerge as _lm2
_pv = [r for r in ruas if (r.get('nome') or '') == 'Rua Pedro Veríssimo' and r['tipo'] == 'service']
_asf_pv = soma(faixa(r['pts'], max(r['larg'] / 2, 3.0) + 0.3) for r in _pv).difference(
    soma(faixa(r['pts'], r['larg'] / 2) for r in ruas if r not in _pv and r['tipo'] not in A_PE and len(r['pts']) > 1))
_barra = unary_union([asfalto.difference(_asf_pv), calc_rua, calc_av, casas.buffer(0.3), particular, SOLIDO] + ([_corte] if trincheira else []))
_livre_t = GRANDE.difference(_barra)
terreno = unary_union([g_ for g_ in getattr(_livre_t, 'geoms', [_livre_t]) if g_.geom_type == 'Polygon'
                       and (g_.contains(Point(153, -224)) or g_.contains(Point(162, -282)))])
if not CASTELAO: terreno = Polygon()
terreno_capim = Polygon()
if not terreno.is_empty:
    _idpv = {id(r) for r in _pv}; ruas = [r for r in ruas if id(r) not in _idpv]
    asfalto = asfalto.difference(terreno).buffer(0); esplanada_srv = esplanada_srv.difference(terreno).buffer(0)
    piso, verde, canteiro = (g_.difference(terreno).buffer(0) for g_ in (piso, verde, canteiro))
    for k_ in list(sat_chao): sat_chao[k_] = sat_chao[k_].difference(terreno).buffer(0)
    faixas[:] = [f_ for f_ in faixas if not terreno.contains(Point(f_['p']))]
    _vivos = [i for i, pr in enumerate(postes_rede) if not terreno.buffer(-0.5).contains(Point(pr['p']))]
    _ix = {o: n for n, o in enumerate(_vivos)}; _n_pr = len(postes_rede) - len(_vivos)
    postes_rede = [postes_rede[i] for i in _vivos]; fios = [[_ix[a], _ix[b]] for a, b in fios if a in _ix and b in _ix]
    # (o chão pela cor do satélite, a 0,5 m: o cinza sem cor é o chão pelado e a trilha — fica o chão batido de baixo —; o
    # pardo-alaranjado é o capim seco; o verde, as árvores e moitas, no lugar de cada mancha)
    _u0, _v0 = d['quadro']['cu'] - d['quadro']['u'], d['quadro']['cv'] + d['quadro']['v']
    _b = terreno.bounds
    xa_, ya_ = int((_b[0] - _u0) * 2) - 2, int((_v0 - _b[3]) * 2) - 2
    xb_, yb_ = int((_b[2] - _u0) * 2) + 3, int((_v0 - _b[1]) * 2) + 3
    _sub = SAT[ya_:yb_, xa_:xb_].astype(float)
    _R, _G, _Bc = _sub[..., 0], _sub[..., 1], _sub[..., 2]; _lum = (_R + _G + _Bc) / 3
    _im = Image.new('L', (_sub.shape[1], _sub.shape[0]), 0); _dr = ImageDraw.Draw(_im)
    _px = lambda c: [((x - _u0) * 2 - xa_, (_v0 - y) * 2 - ya_) for x, y in c]
    for g_ in getattr(terreno, 'geoms', [terreno]):
        _dr.polygon(_px(g_.exterior.coords), fill=1)
        for h_ in g_.interiors: _dr.polygon(_px(h_.coords), fill=0)
    _den = np.asarray(_im).astype(bool)
    def _media2(a_, k_=2):
        p_ = np.pad(a_, k_, mode='edge'); o_ = np.zeros_like(a_)
        for dy_ in range(-k_, k_ + 1):
            for dx_ in range(-k_, k_ + 1): o_ += p_[k_ + dy_:k_ + dy_ + a_.shape[0], k_ + dx_:k_ + dx_ + a_.shape[1]]
        return o_ / (2 * k_ + 1) ** 2
    _verd = _den & (_G - _R > 14) & (_G - _Bc > 4)
    _pel = _den & (_media2(_R - _Bc) < 22) & (_media2(_lum) > 120) & ~_verd
    _cx_ = []
    for i in range(_pel.shape[0]):
        j = 0
        while j < _pel.shape[1]:
            if _pel[i, j]:
                j0 = j
                while j < _pel.shape[1] and _pel[i, j]: j += 1
                _cx_.append(box(_u0 + (xa_ + j0) / 2, _v0 - (ya_ + i) / 2 - 0.5, _u0 + (xa_ + j) / 2, _v0 - (ya_ + i) / 2))
            else: j += 1
    _pelado = unary_union(_cx_).buffer(0.75).buffer(-1.5).buffer(0.75).intersection(terreno) if _cx_ else Polygon()
    _pelado = unary_union([g_ for g_ in getattr(_pelado, 'geoms', [_pelado]) if g_.geom_type == 'Polygon' and g_.area >= 12])
    terreno_capim = terreno.difference(_pelado).buffer(0)
    _seen = np.zeros(_verd.shape, bool); n_mo = n_ar = 0
    for i0 in range(_verd.shape[0]):
        for j0 in range(_verd.shape[1]):
            if not _verd[i0, j0] or _seen[i0, j0]: continue
            q_ = deque([(i0, j0)]); _seen[i0, j0] = True; px_ = []
            while q_:
                a_, b_ = q_.popleft(); px_.append((a_, b_))
                for da in (-1, 0, 1):
                    for db in (-1, 0, 1):
                        na, nb = a_ + da, b_ + db
                        if 0 <= na < _verd.shape[0] and 0 <= nb < _verd.shape[1] and _verd[na, nb] and not _seen[na, nb]:
                            _seen[na, nb] = True; q_.append((na, nb))
            px_ = np.array(px_, float); a_t = len(px_) / 4
            if a_t < 2.5: continue
            ci, cj = px_.mean(axis=0); u_, v_ = _u0 + (xa_ + cj + 0.5) / 2, _v0 - (ya_ + ci + 0.5) / 2
            if not terreno.buffer(-0.8).contains(Point(u_, v_)): continue
            if a_t < 14: pontos.append({'k': 'moita', 'p': [round(u_, 2), round(v_, 2)], 'r': round(min(2.0, max(0.8, math.sqrt(a_t / math.pi))), 1)}); n_mo += 1
            else: pontos.append({'k': 'arvore_ilha', 'p': [round(u_, 2), round(v_, 2)], 'r': round(min(4.5, max(1.8, math.sqrt(a_t / math.pi))), 1)}); n_ar += 1
    # (o guarda-corpo: a beira do terreno que dá para a calçada ou para a rua, 0,3 m para dentro dele)
    _rua_t = unary_union([asfalto, calc_rua, calc_av]).buffer(0.9)
    _b_t = terreno.buffer(-0.3, join_style=2).boundary.intersection(_rua_t)
    _b_t = _lm2(_b_t) if _b_t.geom_type == 'MultiLineString' else _b_t
    n_gc = 0; l_gc = 0.0
    for g_ in getattr(_b_t, 'geoms', [_b_t]):
        if g_.geom_type != 'LineString' or g_.length < 2.5: continue
        cercas.append({'tipo': 'guarda_corpo_tubo', 'pts': [[round(x, 2), round(y, 2)] for x, y in g_.simplify(0.2).coords]}); n_gc += 1; l_gc += g_.length
    log('terreno baldio da Paulino Rocha com a JK: %.0f m² (%.0f de capim seco, %.0f pelado), %d moitas e %d árvores do satélite, '
        'guarda-corpo de tubo em %d trechos (%.0f m); sai a Rua Pedro Veríssimo de serviço e %d poste(s) dela'
        % (terreno.area, terreno_capim.area, terreno.area - terreno_capim.area, n_mo, n_ar, n_gc, l_gc, _n_pr))
    # O OUTDOOR DO TERRENO (dono, 22/12/2026: "Coloque"). No Street View de set/2024 é um painel de uns 12 × 4,2 m num poste
    # azul, com a passarela embaixo, virado para a rotatória. O pé saiu da sombra no satélite: a linha fina do poste e, no fim
    # dela, a faixa escura de 12,7 m do painel, para o mesmo lado da sombra da árvore ao lado. O rumo da foto até o pé bate em
    # 2°; com a lente da foto, a cara do painel vai de 7,9 a 12,2 m de altura. A cara olha para (−0,90; −0,43), de frente
    # para a câmera da foto, a 34° dela
    _od = Point(113.2, -254.5)
    if terreno.buffer(-1).contains(_od):
        pontos.append({'k': 'outdoor', 'p': [_od.x, _od.y], 'rumo': round(math.degrees(math.atan2(-0.434, -0.90)), 1),
                       'larg': 12.0, 'alt': 4.2, 'z0': 7.9})
        log('outdoor no terreno: o pé em (%.1f, %.1f), o painel de 12 × 4,2 m de 7,9 a 12,1 m, virado a %.1f°'
            % (_od.x, _od.y, pontos[-1]['rumo']))
# O CENTRO DE FORMAÇÃO OLÍMPICA É SÓ O GINÁSIO (dono, 22/12/2026, com o Street View da rotatória de jan/2025: "no CFO não tem
# essas casas na beira da pista, é só o ginásio mesmo"). Na frente do ginásio fica o pátio vazio de concreto e areia atrás do
# gradil verde de tela soldada, de 2 m, na beira da calçada de bloquete. O mapa dava ali uma "parte" de 2,8 m de altura
# cobrindo o pátio inteiro (saía como um prédio baixo de placas), e na beira da calçada o muro alto de lote em lote, com as
# portas de enrolar e as pichações — a fileira de casas que não existe. Sai a parte baixa, sai o muro; a cerca do mapa em
# volta do CFO vira o gradil verde, e o pátio, fechado por ele, não se anda
_cfo_box = box(-270, -310, -60, -140)
_baixos = [p for p in predios if CASTELAO and p['g'].area > 3000 and (p.get('altura') or 9) < 4 and _cfo_box.contains(p['g'].centroid)]
cfo_patio = unary_union([p['g'] for p in _baixos]) if _baixos else Polygon()
if _baixos:
    _idb = {id(p) for p in _baixos}; predios = [p for p in predios if id(p) not in _idb]; casas = unary_union([p['g'] for p in predios])
    cfo_patio = cfo_patio.difference(casas.buffer(0.2)).buffer(0)
_ginasio = max((p['g'] for p in predios if p.get('fachada') == 'mosaico' and _cfo_box.contains(p['g'].centroid)), key=lambda g: g.area, default=None)
n_gv = 0; l_gv = 0.0; n_mu = 0; _fora_g = Polygon()
if _ginasio is not None:
    # (a cerca do mapa em volta do CFO: as que passam a menos de 60 m do ginásio e as emendadas nelas, ponta com ponta)
    _gc_i = [i for i, c in enumerate(cercas) if c['tipo'] == 'guarda_corpo']
    _sel = {i for i in _gc_i if LineString(cercas[i]['pts']).distance(_ginasio) < 60}
    while True:
        _novos = {j for j in _gc_i if j not in _sel and any(min(math.dist(cercas[j]['pts'][e], cercas[i]['pts'][f]) for e in (0, -1) for f in (0, -1)) < 8 for i in _sel)}
        if not _novos: break
        _sel |= _novos
    for i in _sel: cercas[i]['tipo'] = 'gradil_verde'; n_gv += 1; l_gv += LineString(cercas[i]['pts']).length
    _gl = unary_union([LineString(cercas[i]['pts']) for i in _sel]) if _sel else None
    # (o muro de lote da beira da pista: sai inteiro o que corre junto do gradil — 60% ou mais dele a menos de 15 m —; do que
    # só encosta, sai o pedaço a menos de 12 m e a sobra curta, de menos de 15 m, que ficaria solta)
    if _gl is not None:
        _perto = _gl.buffer(12); _junto = _gl.buffer(15); _fica = []
        for m in muros:
            L_ = LineString(m)
            if L_.length < 0.5 or not L_.intersects(_perto): _fica.append(m); continue
            n_mu += 1
            if L_.intersection(_junto).length >= 0.6 * L_.length: continue
            resto = L_.difference(_perto)
            _fica += [[[round(x, 2), round(y, 2)] for x, y in s_.coords] for s_ in getattr(resto, 'geoms', [resto]) if s_.geom_type == 'LineString' and s_.length > 15]
        muros = _fica
    # (A CALÇADA VAI ATÉ O GRADIL: no Street View da rotatória, o bloquete vermelho da calçada chega na faixa de cimento de
    # 1,2 m do pé do gradil, e no satélite o calçamento claro vai da beira do asfalto até a linha do gradil. O mapa dava ali,
    # entre a calçada e o gradil, uns 5 m do lote do CFO, fechado. O lado da rua de cada gradil, até 9 m dele, vira calçada)
    _fora_g = []
    if _gl is not None:
        _rua_c = unary_union([calc_av, calc_rua, asfalto]).intersection(_gl.buffer(30))
        for i in _sel:
            L_ = LineString(cercas[i]['pts'])
            if L_.length < 1: continue
            lados_ = [L_.buffer(9, single_sided=True), L_.buffer(-9, single_sided=True)]
            ar_ = [g_.intersection(_rua_c).area for g_ in lados_]
            if max(ar_) >= 5: _fora_g.append(lados_[0] if ar_[0] >= ar_[1] else lados_[1])
    _fora_g = unary_union(_fora_g).intersection(particular).difference(casas.buffer(0.3)).buffer(0) if _fora_g else Polygon()
    _fora_g = unary_union([g_ for g_ in getattr(_fora_g, 'geoms', [_fora_g]) if g_.geom_type == 'Polygon' and g_.area > 4 and g_.distance(_rua_c) < 0.6])
    if not _fora_g.is_empty:
        # (a calçada nova encosta na da rua: fecha a fresta de uns 5 cm que o lote deixava, sem passar por cima dela — a fresta
        # e a laje dobrada sobre si mesma saíam como riscos e cunhas pretas no Blender)
        _calc0 = unary_union([calc_av, calc_rua])
        _fora_g = _fora_g.buffer(0.1, join_style=2).difference(_calc0).buffer(-0.02, join_style=2).buffer(0.02, join_style=2)
        _fora_g = unary_union([g_ for g_ in getattr(_fora_g, 'geoms', [_fora_g]) if g_.geom_type == 'Polygon' and g_.area > 4])
        # (o bloquete e, no pé do gradil, a faixa de cimento de 1,2 m; a ponta fina de bloquete que sobraria vai para o cimento)
        _blq_g = _fora_g.difference(_gl.buffer(1.2)).buffer(-0.15, join_style=2).buffer(0.15, join_style=2).intersection(_fora_g).buffer(0)
        _cim_g = _fora_g.difference(_blq_g).buffer(0)
        particular = particular.difference(_fora_g).buffer(0)
        calc_av = unary_union([calc_av, _blq_g]); calc_rua = unary_union([calc_rua, _cim_g]); calcada = unary_union([calcada, _fora_g])
log('CFO só com o ginásio: %d parte(s) baixa(s) cobrindo o pátio tirada(s) (%.0f m² de pátio fechado), %d muro(s) de lote da beira tirado(s) ou encurtado(s), '
    'gradil verde em %.0f m (%d cercas do mapa), %.0f m² de calçada entre a calçada da rua e o gradil'
    % (len(_baixos), cfo_patio.area, n_mu, l_gv, n_gv, _fora_g.area))

# ---------------- O QUE SE ANDA ----------------
bloq = unary_union([casas.buffer(0.15), particular, (TERRENO_P if TERRENO_P is not None else Polygon()), CANTEIROS.buffer(0.2), (_corte if trincheira else Polygon()), soma(LineString(c['pts']).buffer(0.3) for c in cercas),
                    soma(LineString(m).buffer(0.2) for m in muros), SOLIDO, piscinas, terreno, cfo_patio])
anda_g = QUADRO.difference(bloq)
# (o limite do que se pisa, quando o ajuste do estádio dá um: no Maracanã, a cunha do quarteirão do outro lado da rua torta,
# que no jogo sai escurecida e onde ninguém pisa — aqui também não anda)
if d.get('limite'): anda_g = anda_g.intersection(Polygon(d['limite']).buffer(0)); log('limite do que se pisa: %d cantos' % len(d['limite']))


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
# O CONTORNO COM PARTES NÃO SE DESENHA (a regra do `building:part` do OSM): quando as partes cobrem o prédio, o contorno inteiro
# saía junto com elas e, na mesma altura, as duas lajes caíam no mesmo plano — o telhado preto do render (dono, 22/12/2026:
# "Corrija ... os telhados pretos")
_partes = unary_union([p['g'] for p in predios if p.get('tipo') == 'parte']) if any(p.get('tipo') == 'parte' for p in predios) else Polygon()
_n0 = len(predios)
# (coberto em 90% ou mais: sai; em parte: fica só o pedaço que as partes não cobrem, se for um pedaço de casa de verdade)
_nov = []
for p in predios:
    if p.get('tipo') == 'parte' or p['g'].area < 1: _nov.append(p); continue
    cob = p['g'].intersection(_partes).area / p['g'].area
    if cob < 0.02: _nov.append(p); continue
    if cob >= 0.9: continue
    resto = p['g'].difference(_partes.buffer(0.05)).buffer(-0.3, join_style=2).buffer(0.3, join_style=2)
    for g_ in getattr(resto, 'geoms', [resto]):
        if g_.geom_type == 'Polygon' and g_.area > 12: _nov.append(dict(p, g=Polygon(g_.exterior).simplify(0.1)))
predios = _nov
log('contornos com partes tirados: %d' % (_n0 - len(predios)))
# A FICHA GENÉRICA DAS CASAS QUE NÃO TÊM A DELAS (dono, 24/12/2026: "aplique os modelos genéricos às demais casas do
# maracanã"). Onde o mapa traz as fichas das casas do Street View (casas_streetview.py — hoje, o Maracanã), a casa que ficou
# sem a dela — a que a planta pôs onde o satélite mostra telhado, o prédio do mapa fora da região medida — sai pelo mesmo
# prédio da ficha (predio_casa, arredores.py), com a ficha de uma casa de verdade do bairro sorteada (pelo lugar dela) entre
# as do mesmo número de andares: a mesma conta do jogo (fichaGenerica, arredores.mjs). Vêm dela a parede, a segunda cor, o
# térreo e a altura; o telhado é o que o satélite mostra, quando a planta o viu, senão o da ficha (o térreo de galpão só no
# galpão). A arquibancada, a cobertura, a igreja, o prédio de fachada própria (`fachada`) e os pedaços do setor do estádio ficam
# como estão.
_FICHAS = [p_['casa'] for p_ in (d['predios'] if PERTO else P['predios']) if p_.get('casa') and p_['casa'].get('parede')]
_CASA_DO_MAPA = ('yes', 'house', 'residential', 'apartments', 'detached', 'semidetached_house', 'terrace', 'commercial', 'retail', 'office',
                 'industrial', 'warehouse', 'garage', 'garages', 'shed', 'kiosk', 'service')
_GALPOES = ('industrial', 'warehouse', 'commercial', 'retail', 'service')


def ficha_generica(fichas, n, galpao, sorteio):
    comuns = [f for f in fichas if f.get('terreo') not in ('escola', 'posto', 'vidro')]
    lista = ([f for f in comuns if f.get('terreo') == 'galpao' or f.get('telhado') in ('metal', 'fibro')] if galpao
             else [f for f in comuns if int(f['n']) == n and f.get('terreo') != 'galpao'])
    if len(lista) < 3 and not galpao: lista = [f for f in comuns if abs(int(f['n']) - n) <= 1 and f.get('terreo') != 'galpao']
    if not lista: lista = comuns or fichas
    f = lista[min(len(lista) - 1, int(sorteio * len(lista)))]; nn = int(f['n']) if galpao else n
    ca = {'n': nn, 'h': f['h'] if int(f['n']) == nn else round(nn * 2.9 + 0.9, 1), 'terreo': f['terreo'], 'parede': f['parede'],
          'telhado': f['telhado'], 'teto': f['teto']}
    if f.get('parede2'): ca['parede2'] = f['parede2']; ca['onde2'] = f.get('onde2')
    return ca


_n_gen = 0; _gen_feitas = []
# (`lotesSo`, como no jogo: a ficha genérica só lá dentro — no Mineirão, fora do São José é a UFMG e o Mineirinho, não casa)
_LOTES_SO = unary_union([Polygon(pg).buffer(0) for pg in d['lotesSo']]) if d.get('lotesSo') else None
if len(_FICHAS) >= 20:
    import math as _mg
    for p in predios:
        if p.get('casa') or p.get('fachada') or p.get('tipo') not in _CASA_DO_MAPA: continue     # (o pedaço do setor é 'parte')
        c_ = p['g'].centroid; x_ = _mg.sin(c_.x * 12.9898 + c_.y * 78.233) * 43758.5453; s_ = x_ - _mg.floor(x_)
        if _LOTES_SO is not None and not _LOTES_SO.contains(c_): continue
        n_, gal_ = max(1, int(p.get('andares') or 1)), p['tipo'] in _GALPOES and p['g'].area > 250
        ca = ficha_generica(_FICHAS, n_, gal_, s_)
        # (a mesma ficha de uma casa genérica a menos de 15 m: sorteia de novo — duas casas gêmeas lado a lado)
        if any(q_[0] == (ca['parede'], ca['teto']) and q_[1].distance(c_) < 15 for q_ in _gen_feitas): ca = ficha_generica(_FICHAS, n_, gal_, (s_ + 0.5) % 1)
        _gen_feitas.append(((ca['parede'], ca['teto']), c_))
        p['casa'] = dict({k_: ca[k_] for k_ in ('n', 'terreo', 'parede', 'parede2', 'onde2') if k_ in ca}, frente_sv=None, generica=True)
        p['altura'] = ca['h']; p['andares'] = ca['n']
        if not p.get('cor_telhado'): p['telhado'] = ca['telhado']; p['cor_telhado'] = ca['teto']
        _n_gen += 1
    log('ficha genérica (tirada das %d fichas do Street View) nas casas sem a delas: %d' % (len(_FICHAS), _n_gen))
meiofio = asfalto.boundary.intersection(calcada.buffer(0.3))
# OS TRIÂNGULOS DAS ENTRADAS DA ROTATÓRIA (entre o anel e as avenidas que chegam) são o calçamento claro de concreto com o
# poste no meio, no satélite e nos drones — não grama
def _cor_sat(g):
    _u0, _v0 = d['quadro']['cu'] - d['quadro']['u'], d['quadro']['cv'] + d['quadro']['v']
    b_ = g.bounds; x0_, y0_ = int((b_[0] - _u0) * 2), int((_v0 - b_[3]) * 2); x1_, y1_ = int((b_[2] - _u0) * 2) + 1, int((_v0 - b_[1]) * 2) + 1
    if x1_ <= 0 or y1_ <= 0 or x0_ >= SAT.shape[1] or y0_ >= SAT.shape[0]: return None
    im_ = Image.new('L', (x1_ - x0_, y1_ - y0_), 0); dr_ = ImageDraw.Draw(im_)
    for p_ in getattr(g, 'geoms', [g]):
        dr_.polygon([((x - _u0) * 2 - x0_, (_v0 - y) * 2 - y0_) for x, y in p_.exterior.coords], fill=1)
    mk_ = np.asarray(im_).astype(bool); sub_ = SAT[max(0, y0_):y1_, max(0, x0_):x1_]
    mk_ = mk_[max(0, -y0_):max(0, -y0_) + sub_.shape[0], max(0, -x0_):max(0, -x0_) + sub_.shape[1]]
    return sub_[mk_].mean(axis=0) if mk_.any() else None
_tris = []
for nome_g in ('verde', 'canteiro'):
    g0_ = globals()[nome_g]; fica_ = []
    for g_ in getattr(g0_, 'geoms', [g0_]):
        if CASTELAO and g_.geom_type == 'Polygon' and g_.area < 2500 and Point(*ROT_C).distance(g_.representative_point()) < 100:
            c_ = _cor_sat(g_)
            if c_ is not None and c_.mean() > 110 and not (c_[1] - c_[0] > 12 and c_[1] - c_[2] > 4): _tris.append(g_); continue
        fica_.append(g_)
    globals()[nome_g] = unary_union(fica_) if fica_ else Polygon()
# (e a grama que a leitura do satélite achou perto da rotatória e que é o concreto claro: com o céu azulado do satélite, o
# concreto sai com o verde um pouco acima do vermelho, mas o azul também — a grama de verdade tem o verde acima dos dois)
if 'sat_grama' in sat_chao:
    fica_ = []
    for g_ in getattr(sat_chao['sat_grama'], 'geoms', [sat_chao['sat_grama']]):
        if CASTELAO and g_.geom_type == 'Polygon' and g_.area < 2500 and Point(*ROT_C).distance(g_.representative_point()) < 120:
            c_ = _cor_sat(g_)
            if c_ is not None and c_.mean() > 110 and not (c_[1] - c_[0] > 12 and c_[1] - c_[2] > 6): _tris.append(g_); continue
        fica_.append(g_)
    sat_chao['sat_grama'] = unary_union(fica_) if fica_ else Polygon()
if _tris: piso = unary_union([piso] + _tris)
log('rotatória: %d triângulos das entradas viram calçamento (%.0f m²)' % (len(_tris), sum(g_.area for g_ in _tris)))
# O QUARTEIRÃO DO ESTÁDIO É CONCRETO (dono, 22/12/2026: "o quarteirão do estádio não tem essa cor de barro, é concreto"). O
# chão de baixo do Blender é a areia batida; dentro das ruas que fecham a volta do estádio ele vira o calçamento de concreto
# da esplanada, como no satélite (concreto claro de ponta a ponta, com os canteiros e as árvores por cima). Sai o chão que as
# ruas públicas cercam em volta do estádio, sem o estádio, a trincheira e os prédios
_asf_pub = asfalto.difference(esplanada_srv)
_livre = GRANDE.difference(_asf_pub.buffer(0.3))
_blocos = [g_ for g_ in getattr(_livre, 'geoms', [_livre]) if g_.geom_type == 'Polygon' and g_.intersects(SOLIDO)]
bloco_est = unary_union(_blocos).difference(SOLIDO).difference(casas.buffer(0.2)) if _blocos and TERRENO_P is None else Polygon()
if trincheira: bloco_est = bloco_est.difference(_corte)
log('quarteirão do estádio em concreto: %.0f m² (%d pedaço(s))' % (bloco_est.area, len(_blocos)))

# (AS ENTRADAS DOS SETORES: cada parede dos pedaços `building:part` perto do portão da ficha que tem cor ganha o lado dela —
# 'frente' a que dá pra praça de bloquete, 'fundo' a que dá pro pátio de dentro, 'meio' a que encosta noutro pedaço, 'ponta'
# a outra. A entrada é uma ferradura fechada em volta da praça: pelo rumo do portão, os lados da curva passavam por frente.
# O contorno sai no sentido anti-horário, na ordem das paredes)
_praca_s = chao_ficha.get('bloquete', Polygon()).buffer(0.8)
for g_ in d.get('portoes', []):
    if not g_.get('cor'): continue
    pecas = [p for p in predios if p.get('tipo') == 'parte' and p['altura'] <= 4.5 and Point(g_['u'], g_['v']).distance(p['g'].centroid) < 16]
    for p in pecas:
        p['g'] = _orient(p['g'], 1.0); cs = list(p['g'].exterior.coords)[:-1]; lados = []
        outros = unary_union([q['g'] for q in pecas if q is not p]).buffer(0.3)
        for i in range(len(cs)):
            (ax, ay), (bx, by) = cs[i], cs[(i + 1) % len(cs)]; L = math.hypot(bx - ax, by - ay) or 1e-9
            q = Point((ax + bx) / 2 + (by - ay) / L * 0.6, (ay + by) / 2 - (bx - ax) / L * 0.6)
            lados.append('meio' if outros.contains(q) else 'frente' if _praca_s.contains(q) else
                         'fundo' if TERRENO_P is not None and TERRENO_P.contains(q) else 'ponta')
        p['lados_setor'] = lados
    log('entrada %s: %s' % (g_.get('nome'), ' | '.join('%s %s' % ('bilheteria' if p.get('loja') == 'ticket' else 'meio', ''.join({'frente': 'F', 'fundo': 'U', 'meio': 'M'}.get(l_, 'P') for l_ in p['lados_setor'])) for p in pecas)))
saida = {
    'id': d['id'], 'nome': d['nome'], 'quadro': QD, 'escala': S, 'largura': WA, 'altura': HA, 'celula': CEL,
    'chao': {'asfalto': polis(asfalto.difference(esplanada_srv)), 'esplanada': polis(esplanada_srv), 'calcada': polis(calc_rua), 'calcada_av': polis(calc_av), 'piso': polis(piso.difference(CHAO_FICHA) if not CHAO_FICHA.is_empty else piso),
             **{'ficha_' + k: polis(g.difference(SOLIDO).difference(casas.buffer(0.05)).intersection(GRANDE), 2) for k, g in chao_ficha.items()}, 'canteiro': polis(canteiro.intersection(GRANDE)),
             'verde': polis(verde.intersection(GRANDE)), **{k: polis(g, 3) for k, g in sat_chao.items()}, 'quintal': polis(particular.difference(casas).intersection(GRANDE), 2),
             'bloco_estadio': polis(bloco_est.intersection(GRANDE), 2), 'ilha_capim': polis(ilha_capim, 2), 'ilha_terra': polis(ilha_terra, 2),
             'terreno_capim': polis(terreno_capim, 2)},
    'meiofio': linhas(meiofio),
    'ruas': [{k: r[k] for k in ('nome', 'tipo', 'larg', 'pts', 'ponte', 'tunel', 'pistas', 'trincheira') if k in r} for r in ruas],
    'faixas': faixas, 'postes_rede': postes_rede, 'fios': fios,
    'predios': [{k: v for k, v in p.items() if k != 'g'} | {'pts': [[round(x, 2), round(y, 2)] for x, y in p['g'].exterior.coords[:-1]]} for p in predios],
    'muros': muros, 'cercas': cercas, 'canteiros': canteiros, 'visual': d.get('visual') or {}, 'pontos': pontos, 'postos': postos, 'trincheira': trincheira, 'solido': [[round(x, 2), round(y, 2)] for x, y in SOLIDO.exterior.coords[:-1]],
    'portoes': portoes, 'filas': filas_uv, 'pm': pm_uv, 'variantes': variantes,
    'grades': {'mascara': mascara(anda), 'alturas': rle(alt), 'pisos': rle(pisos)},
    'cena': cena, 'conferencia': conferencia,
}
json.dump(saida, open(SAIDA, 'w'), ensure_ascii=False)
Image.fromarray((anda * 255).astype(np.uint8)).save(SAIDA.replace('.json', '_anda.png'))
log('grava', SAIDA, '| grade %d×%d (%.0f%% andável) | %.1f MB' % (COLS, ROWS, anda.mean() * 100, len(json.dumps(saida)) / 1e6))

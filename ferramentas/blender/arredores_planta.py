"""A PLANTA DOS ARREDORES EM 3D (dono, 22/12/2026: "veja os projetos dos arredores que já tínhamos desenvolvido pra
aprimorar eles e transformar em cena 3d").

Roda no python do sistema (precisa do shapely: pip install shapely), antes do Blender. Lê os dados da cena de fora de um
estádio (os que a bancada tira com window.dadosArredores) e grava os polígonos do chão, já recortados uns pelos outros:

  asfalto   as ruas (a largura do mapa);
  calcada   a calçada de cada rua (2,6 m), menos o asfalto;
  piso      o chão andável fora das ruas (o calçadão, a esplanada, o estacionamento), na ordem da ficha, menos as ruas;
  verde     grama, jardim, mata e campo do mapa (o que não for rua nem piso);
  meiofio   as bordas do asfalto que dão em calçada ou em piso (onde sobe o meio-fio);
  muro      a borda do chão andável que dá em terreno vazio (o muro de frente dos lotes, que mostra onde não se anda).

Tudo em metros do quadro da ficha (u pra direita, v pra cima).

  python3 ferramentas/blender/arredores_planta.py dados.json planta.json
"""
import json, sys
from shapely.geometry import LineString, Polygon, box, mapping
from shapely.ops import unary_union

d = json.load(open(sys.argv[1]))
q = d['quadro']; cu, cv = q.get('cu', 0), q.get('cv', 0)
QUADRO = box(cu - q['u'] - 30, cv - q['v'] - 30, cu + q['u'] + 30, cv + q['v'] + 30)
calc = d['calcada']


def faixa(pts, meia):
    if len(pts) < 2: return None
    return LineString(pts).buffer(meia, quad_segs=6, cap_style='round', join_style='round')


ruas = d['ruas']
asf = [faixa(r['pts'], max(r['larg'] / 2, 3.0) if r['tipo'] == 'service' else r['larg'] / 2) for r in ruas if r['tipo'] != 'pedestrian']
asfalto = unary_union([g for g in asf if g]).intersection(QUADRO)
cal = [faixa(r['pts'], r['larg'] / 2 + calc) for r in ruas if r['tipo'] != 'service']
calcada = unary_union([g for g in cal if g]).difference(asfalto).intersection(QUADRO)
ruas_todas = unary_union([asfalto, calcada])

piso = Polygon()
for p in d['pisos']:
    g = faixa(p['pts'], p['larg'] / 2) if p.get('larg') else Polygon(p['pts']).buffer(0)
    if g is None or g.is_empty: continue
    piso = piso.difference(g) if p.get('tira') else piso.union(g)
piso = piso.difference(ruas_todas).intersection(QUADRO)

VERDE = ('landuse=grass', 'leisure=garden', 'leisure=park', 'natural=wood', 'leisure=pitch')
verdes = []
for a in d['areas']:
    if a['tipo'] in VERDE and len(a['pts']) > 3:
        g = Polygon(a['pts']).buffer(0)
        if not g.is_empty: verdes.append((a['tipo'], g))
andavel = unary_union([ruas_todas, piso])

def polis(g, minimo=0.5):
    """os polígonos (com furos) de uma geometria do shapely, em listas de pontos"""
    out = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.area < minimo: continue
        p = p.simplify(0.05)
        out.append({'fora': [[round(x, 2), round(y, 2)] for x, y in p.exterior.coords[:-1]],
                    'furos': [[[round(x, 2), round(y, 2)] for x, y in r.coords[:-1]] for r in p.interiors if Polygon(r).area > 0.3]})
    return out

def linhas(g, minimo=0.8):
    out = []
    for l in getattr(g, 'geoms', [g]):
        if l.geom_type == 'LineString' and l.length >= minimo:
            out.append([[round(x, 2), round(y, 2)] for x, y in l.simplify(0.05).coords])
        elif hasattr(l, 'geoms'): out += linhas(l, minimo)
    return out

borda_asf = asfalto.boundary
meiofio = borda_asf.intersection(unary_union([calcada, piso]).buffer(0.3))
borda = andavel.boundary.intersection(QUADRO.buffer(-31))
muro = borda.difference(asfalto.buffer(0.3))

saida = {
    'asfalto': polis(asfalto), 'calcada': polis(calcada), 'piso': polis(piso),
    'verde': [dict(tipo=t, **p) for t, g in verdes for p in polis(g.difference(andavel).intersection(QUADRO))],
    'meiofio': linhas(meiofio), 'muro': linhas(muro, 1.5),
}
json.dump(saida, open(sys.argv[2], 'w'))
print({k: len(v) for k, v in saida.items()}, 'asfalto %.0f m², calçada %.0f m², piso %.0f m²' % (asfalto.area, calcada.area, piso.area))

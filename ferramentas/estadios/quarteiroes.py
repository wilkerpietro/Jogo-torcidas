"""O QUARTEIRÃO DE CADA ESTÁDIO (dono, 28/12/2026: "Todo o quarteirão do estádio é responsabilidade sua, aí você vai anotar a área do quarteirão pra avisar à
sessão que tá fazendo os arredores").

Tira das ruas do OpenStreetMap o pedaço de terra fechado por elas em que o meio do campo cai, desconta a metade da largura de cada rua (o contorno é o meio-fio:
a calçada entra) e grava em quarteiroes.mjs, em metros do meio do campo, no quadro da ficha.

  python3 -I ferramentas/estadios/quarteiroes.py lista.json PASTA_DO_CACHE saida.json
  lista.json: { id: { lat, lon, norte, meio: [u, v] } }   (lat e lon do meio do contorno do mapa; `meio`, o meio do campo dentro dele)

Dados do OpenStreetMap (© colaboradores, ODbL)."""
import sys, json, math, os, time, urllib.request, urllib.parse
from shapely.geometry import LineString, MultiPoint, Polygon
from shapely.ops import linemerge, unary_union, polygonize
LARG = {'motorway': 20, 'trunk': 16, 'primary': 14, 'secondary': 12, 'tertiary': 10, 'unclassified': 8, 'residential': 8, 'living_street': 6, 'pedestrian': 6, 'road': 8, 'busway': 8, 'motorway_link': 7, 'trunk_link': 7, 'primary_link': 7, 'secondary_link': 7, 'tertiary_link': 7}
OVER = ['https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter']
def baixa(lat, lon, arq, raio=520):
    if os.path.exists(arq): return json.load(open(arq))
    q = f'[out:json][timeout:40];way["highway"](around:{raio},{lat},{lon});out tags geom;'
    for t in range(4):
        try:
            r = urllib.request.Request(OVER[t % 2], data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'asset-fetch/1.0'})
            d = json.load(urllib.request.urlopen(r, timeout=60))
            if not d.get('elements'): raise ValueError('vazio')
            json.dump(d, open(arq, 'w')); return d
        except Exception as e: erro = e; time.sleep(3 * (t + 1))
    raise erro
def quarteirao(e, d):
    k = 111320.0; kx = k * math.cos(math.radians(e['lat'])); sn, cs = math.sin(math.radians(e['norte'])), math.cos(math.radians(e['norte'])); mu, mv = e.get('meio') or [0, 0]
    def uv(p): x, y = (p['lon'] - e['lon']) * kx, (p['lat'] - e['lat']) * k; return (x * sn + y * cs - mu, -x * cs + y * sn - mv)
    ruas, serv = [], []
    for w in d['elements']:
        t = w['tags']; h = t.get('highway')
        if h in ('service', 'footway', 'track') and t.get('service') != 'parking_aisle' and t.get('footway') != 'crossing' and len(w.get('geometry') or []) > 1 and h == 'service': serv.append((LineString([uv(p) for p in w['geometry']]), 5, t.get('name') or 'rua de serviço'))
        if h not in LARG or t.get('tunnel') == 'yes' or t.get('area') == 'yes' or len(w.get('geometry') or []) < 2: continue
        ruas.append((LineString([uv(p) for p in w['geometry']]), LARG[h], t.get('name') or h))
    casco = MultiPoint([tuple(p) for p in e.get('casco') or [(60, 45), (-60, 45), (-60, -45), (60, -45)]]).convex_hull
    def face(rs):
        fs = [f for f in polygonize(unary_union([r[0] for r in rs])) if f.intersection(casco).area > 0.93 * casco.area]
        return min(fs, key=lambda a: a.area) if fs else None
    f = face(ruas); como = 'ruas'
    if f is None or f.area > 260000:
        g = face(ruas + serv)
        if g is not None: f, como, ruas = g, 'ruas de serviço', ruas + serv
        elif f is None or f.area > 400000:
            # (sem volta fechada: o estádio e 40 m em volta, cortado pelas ruas)
            b = casco.buffer(40, join_style=2); k = b.difference(unary_union([r[0].buffer(0.1) for r in ruas])); f = max(k.geoms, key=lambda g: g.intersection(casco).area) if k.geom_type != 'Polygon' else k; como = 'aberto'
    c = f.difference(unary_union([r[0].buffer(r[1] / 2, cap_style=2, join_style=2) for r in ruas if r[0].distance(f) < 1]))
    if c.geom_type != 'Polygon': c = max(c.geoms, key=lambda g: g.intersection(casco).area)
    c = Polygon(c.exterior).buffer(-1.5, join_style=2).buffer(1.5, join_style=2)
    if c.geom_type != 'Polygon': c = max(c.geoms, key=lambda g: g.intersection(casco).area)
    c = c.simplify(0.8); nomes = {}
    # a guia: o pedaço da volta que encosta em rua (serviço não conta); a feira: até 20 m do estádio, sem sair do quarteirão (onde a calçada passa perto, é a própria calçada)
    rua = unary_union([r[0].buffer(r[1] / 2 + 2.5) for r in ruas if r[2] != 'rua de serviço' and r[0].distance(c) < 30] or [Polygon()]); g = c.exterior.intersection(rua)
    g = linemerge(g) if g.geom_type == 'MultiLineString' else g; guia = [[[round(a, 1), round(b, 1)] for a, b in l.coords] for l in (g.geoms if hasattr(g, 'geoms') else [g]) if l.length > 12]
    fe = c.intersection(casco.buffer(20)); fe = (max(fe.geoms, key=lambda q: q.area) if fe.geom_type != 'Polygon' else fe).simplify(0.6)
    for r in ruas:
        n = r[0].buffer(r[1] / 2 + 2).intersection(c.exterior).length
        if n > 12: nomes[r[2]] = nomes.get(r[2], 0) + n
    return {'guia': guia, 'feira': [[round(a, 1), round(b, 1)] for a, b in list(fe.exterior.coords)[:-1]], 'contorno': [[round(a, 1), round(b, 1)] for a, b in list(c.exterior.coords)[:-1]], 'area': round(c.area), 'como': como, 'cobre': round(c.intersection(casco).area / casco.area, 2), 'ruas': [n for n, _ in sorted(nomes.items(), key=lambda x: -x[1])]}
if __name__ == '__main__':
    lista = json.load(open(sys.argv[1])); out = json.load(open(sys.argv[3])) if os.path.exists(sys.argv[3]) else {}
    for i, e in lista.items():
        if i in out: continue
        try: q = quarteirao(e, baixa(e['lat'], e['lon'], os.path.join(sys.argv[2], i + '.json')))
        except Exception as x: print(i, 'ERRO', str(x)[:80], flush=True); continue
        out[i] = q; print(i, 'sem quarteirão fechado' if not q else f"{q['area']} m² ({q['como']}, cobre {q['cobre']}), {len(q['contorno'])} pontos, {', '.join(q['ruas'][:6])}", flush=True); json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False); time.sleep(0)

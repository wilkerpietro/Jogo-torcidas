#!/usr/bin/env python3
"""AS RUAS DE VERDADE EM VOLTA DE UM ESTÁDIO (dono, 16/11/2026: "Pode ser ruas
do openstreetmap, quarteirões preenchidos com casas genéricas [...] e os
prédios, torres, ginásios, clubes e viadutos feitos à mão").

Baixa o OpenStreetMap em volta do estádio e grava, no QUADRO DA FICHA (metros,
`u` ao longo do campo, `v` pra cima da imagem, a mesma conta do `norte` dela),
as ruas, os trilhos, os contornos de prédio que existirem e as áreas (praça,
mata, estacionamento, campo). O que sai é
`ferramentas/estadios/arredores/<id>.osm.mjs`; quem desenha é o gerador.

Uso:  python3 ferramentas/estadios/osm_arredores.py <id> <lat> <lon> <norte> [meia_largura_m] [meia_altura_m] [--so-pontos]
      (lat, lon: o meio do campo; norte: o `norte` da ficha)

Grava também `<id>.pontos.mjs` (dono, 22/12/2026: puxar do mapa as árvores, os postes e as alturas): o que o mapa marca um a
um — árvores, postes de luz e de rede, bancos, lixeiras, pontos de ônibus, semáforos, portões, frades, hidrantes, orelhões —
e cada prédio com o número dele no mapa, os andares, a altura, a forma e a cor do telhado, a cor e o material da parede. É
o que o cenário 3D usa; os arredores 2D seguem no .osm.mjs. `--so-pontos` grava só ele e deixa o .osm.mjs como está.
Os dados são do OpenStreetMap (© colaboradores do OpenStreetMap, licença ODbL):
o crédito vai na tela de créditos do jogo.
"""
import json, math, subprocess, sys, xml.etree.ElementTree as ET
SO_PONTOS = '--so-pontos' in sys.argv
sys.argv = [a for a in sys.argv if a != '--so-pontos']
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent.parent
ident, lat0, lon0, norte = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
MU = float(sys.argv[5]) if len(sys.argv) > 5 else 320.0
MV = float(sys.argv[6]) if len(sys.argv) > 6 else 220.0
R = math.hypot(MU, MV) + 40
dlat, dlon = R / 111320.0, R / (111320.0 * math.cos(math.radians(lat0)))
url = f'https://api.openstreetmap.org/api/0.6/map?bbox={lon0 - dlon:.6f},{lat0 - dlat:.6f},{lon0 + dlon:.6f},{lat0 + dlat:.6f}'
bruto = subprocess.run(['curl', '-sS', '-m', '120', '-A', 'estadios-lowpoly/1.0', url], capture_output=True, check=True).stdout
raiz = ET.fromstring(bruto)
n, s, c = math.radians(norte), math.sin(math.radians(norte)), math.cos(math.radians(norte))
def quadro(lat, lon):
    e = (lon - lon0) * 111320.0 * math.cos(math.radians(lat0)); nn = (lat - lat0) * 111320.0
    return [round(e * s + nn * c, 1), round(-e * c + nn * s, 1)]
nos = {x.get('id'): quadro(float(x.get('lat')), float(x.get('lon'))) for x in raiz.findall('node')}
dentro = lambda p: abs(p[0]) <= MU + 30 and abs(p[1]) <= MV + 30
# a largura do leito de cada tipo de via, em metros (sem as calçadas)
LARG = {'trunk': 16, 'primary': 14, 'secondary': 12, 'secondary_link': 8, 'tertiary': 10, 'tertiary_link': 7, 'residential': 8, 'living_street': 7,
        'unclassified': 8, 'service': 5, 'pedestrian': 6, 'footway': 2.5, 'steps': 2.5, 'path': 2}
ruas, trilhos, predios, areas = [], [], [], []
for w in raiz.findall('way'):
    tg = {x.get('k'): x.get('v') for x in w.findall('tag')}
    pts = [nos[x.get('ref')] for x in w.findall('nd') if x.get('ref') in nos]
    if len(pts) < 2 or not any(dentro(p) for p in pts): continue
    if tg.get('highway') in LARG:
        larg = LARG[tg['highway']]
        if tg.get('lanes', '').isdigit() and tg['highway'] not in ('footway', 'steps', 'path'): larg = max(larg, int(tg['lanes']) * 3.3)
        ruas.append({'nome': tg.get('name', ''), 'tipo': tg['highway'], 'larg': larg, 'mao': tg.get('oneway') == 'yes', 'ponte': tg.get('bridge') == 'yes' or tg.get('bridge') == 'viaduct',
                     'tunel': tg.get('tunnel') == 'yes', 'pts': pts})
    elif tg.get('railway') in ('rail', 'subway', 'light_rail'):
        trilhos.append({'nome': tg.get('name', ''), 'tipo': tg['railway'], 'ponte': tg.get('bridge') == 'yes', 'pts': pts})
    elif 'building' in tg:
        predios.append({'nome': tg.get('name', ''), 'tipo': tg['building'], 'andares': tg.get('building:levels', ''), 'altura': tg.get('height', ''), 'pts': pts})
    else:
        for k in ('leisure', 'landuse', 'natural', 'amenity', 'barrier', 'railway'):
            if k in tg: areas.append({'nome': tg.get('name', ''), 'tipo': k + '=' + tg[k], 'pts': pts}); break
# AS COISAS QUE O MAPA MARCA UMA A UMA (os nós com etiqueta)
QUE = {('natural', 'tree'): 'arvore', ('highway', 'street_lamp'): 'poste_luz', ('power', 'pole'): 'poste_rede', ('man_made', 'utility_pole'): 'poste_rede',
       ('amenity', 'bench'): 'banco', ('leisure', 'picnic_table'): 'mesa', ('amenity', 'waste_basket'): 'lixeira', ('amenity', 'waste_disposal'): 'cacamba',
       ('amenity', 'recycling'): 'reciclagem', ('highway', 'bus_stop'): 'ponto_onibus', ('public_transport', 'platform'): 'ponto_onibus',
       ('highway', 'traffic_signals'): 'semaforo', ('highway', 'crossing'): 'faixa', ('highway', 'stop'): 'placa_pare', ('highway', 'give_way'): 'placa',
       ('barrier', 'gate'): 'portao', ('barrier', 'lift_gate'): 'cancela', ('barrier', 'bollard'): 'frade', ('barrier', 'turnstile'): 'catraca',
       ('emergency', 'fire_hydrant'): 'hidrante', ('amenity', 'telephone'): 'orelhao', ('amenity', 'atm'): 'caixa_eletronico',
       ('amenity', 'fountain'): 'chafariz', ('man_made', 'surveillance'): 'camera', ('advertising', 'billboard'): 'outdoor',
       ('amenity', 'parking_entrance'): 'garagem', ('entrance', 'yes'): 'entrada', ('entrance', 'main'): 'entrada', ('amenity', 'ticket_validator'): 'catraca',
       ('shop', '*'): 'loja', ('amenity', 'bar'): 'bar', ('amenity', 'pub'): 'bar', ('amenity', 'restaurant'): 'restaurante', ('amenity', 'fast_food'): 'lanchonete',
       ('amenity', 'fuel'): 'posto', ('amenity', 'police'): 'policia', ('amenity', 'pharmacy'): 'farmacia', ('amenity', 'place_of_worship'): 'igreja'}
pontos = []
for x in raiz.findall('node'):
    tg = {t.get('k'): t.get('v') for t in x.findall('tag')}
    if not tg: continue
    p = nos[x.get('id')]
    if not dentro(p): continue
    k = next((q for (a, b), q in QUE.items() if tg.get(a) == b or (b == '*' and a in tg)), None)
    if not k: continue
    pt = {'k': k, 'p': p}
    for de, para in (('name', 'nome'), ('height', 'altura'), ('genus', 'genero'), ('species', 'especie'), ('leaf_type', 'folha'),
                     ('diameter_crown', 'copa'), ('shop', 'loja'), ('shelter', 'abrigo'), ('lamp_type', 'lampada'), ('direction', 'rumo')):
        if tg.get(de): pt[para] = tg[de]
    pontos.append(pt)
# AS FILEIRAS DE ÁRVORE (natural=tree_row): uma árvore a cada 8 metros
for a in areas:
    if a['tipo'] == 'natural=tree_row':
        q = a['pts']
        for i in range(len(q) - 1):
            L = math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1])
            for j in range(int(L // 8) + 1):
                t = j * 8 / max(L, 1e-6); pontos.append({'k': 'arvore', 'p': [round(q[i][0] + (q[i + 1][0] - q[i][0]) * t, 1), round(q[i][1] + (q[i + 1][1] - q[i][1]) * t, 1)], 'fileira': True})
# CADA PRÉDIO COM O QUE O MAPA SABE DELE
predios_3d = []
for w in raiz.findall('way'):
    tg = {x.get('k'): x.get('v') for x in w.findall('tag')}
    if 'building' not in tg and 'building:part' not in tg: continue
    pts = [nos[x.get('ref')] for x in w.findall('nd') if x.get('ref') in nos]
    if len(pts) < 3 or not any(dentro(p) for p in pts): continue
    d = {'osm': int(w.get('id')), 'tipo': tg.get('building') or 'parte', 'pts': pts}
    for de, para in (('name', 'nome'), ('building:levels', 'andares'), ('height', 'altura'), ('min_height', 'altura_min'), ('building:min_level', 'andar_min'),
                     ('roof:shape', 'telhado'), ('roof:colour', 'cor_telhado'), ('roof:material', 'telha'), ('building:colour', 'cor'),
                     ('building:material', 'material'), ('roof:levels', 'andares_telhado'), ('addr:street', 'rua'), ('addr:housenumber', 'numero'),
                     ('amenity', 'uso'), ('shop', 'loja')):
        if tg.get(de): d[para] = tg[de]
    predios_3d.append(d)
from collections import Counter
cont = Counter(p['k'] for p in pontos)
saida_p = {'fonte': 'OpenStreetMap (© colaboradores do OpenStreetMap, ODbL)', 'centro': [lat0, lon0], 'norte': norte, 'meia': [MU, MV], 'pontos': pontos, 'predios': predios_3d}
import os
pasta = Path(os.environ['OSM_SAIDA']) if os.environ.get('OSM_SAIDA') else RAIZ / 'ferramentas' / 'estadios' / 'arredores'
arq_p = pasta / (ident + '.pontos.mjs')
arq_p.write_text('/* GERADO por ferramentas/estadios/osm_arredores.py — não editar à mão.\n   O que o mapa marca um a um em volta do estádio (árvores, postes, bancos...) e cada prédio com andares, altura e telhado,\n   no quadro da ficha (metros). Dados do OpenStreetMap (© colaboradores do OpenStreetMap, licença ODbL). */\nexport default '
                 + json.dumps(saida_p, ensure_ascii=False, separators=(',', ':')).replace('},{', '},\n{') + ';\n', encoding='utf-8')
com_altura = sum(1 for p in predios_3d if 'andares' in p or 'altura' in p)
print(arq_p.name, '| pontos:', dict(cont), '| prédios:', len(predios_3d), f'(com altura ou andares: {com_altura})', '|', round(arq_p.stat().st_size / 1024), 'KB')
if SO_PONTOS: sys.exit(0)
saida = {'fonte': 'OpenStreetMap (© colaboradores do OpenStreetMap, ODbL)', 'centro': [lat0, lon0], 'norte': norte, 'meia': [MU, MV], 'ruas': ruas, 'trilhos': trilhos, 'predios': predios, 'areas': areas}
import os
# (OSM_SAIDA=<pasta>: grava fora do repositório — o levantamento dos estádios de arredores padrão, que ainda não usam as ruas do mapa)
arq = Path(os.environ['OSM_SAIDA']) / (ident + '.osm.mjs') if os.environ.get('OSM_SAIDA') else RAIZ / 'ferramentas' / 'estadios' / 'arredores' / (ident + '.osm.mjs')
arq.write_text('/* GERADO por ferramentas/estadios/osm_arredores.py — não editar à mão.\n   As ruas de verdade em volta do estádio, no quadro da ficha (metros). Dados do OpenStreetMap\n   (© colaboradores do OpenStreetMap, licença ODbL). */\nexport default ' + json.dumps(saida, ensure_ascii=False, separators=(',', ':')).replace('},{', '},\n{') + ';\n', encoding='utf-8')
print(arq.name, '| ruas:', len(ruas), '| trilhos:', len(trilhos), '| prédios:', len(predios), '| áreas:', len(areas), '|', round(arq.stat().st_size / 1024), 'KB')

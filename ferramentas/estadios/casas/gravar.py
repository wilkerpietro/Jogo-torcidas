#!/usr/bin/env python3
"""GRAVA A FICHA CASA POR CASA de um estádio em arredores/<id>.casa_a_casa.json.

  python3 ferramentas/estadios/casas/gravar.py <id> FICHAS.json PASTA_FOTOS [--tirar=12,18] [--desvios=PASTA_SV/desvios.json]

FICHAS.json: {"<n>": {nota, formato, cores, janelas, verde, acabamento, calcada, rua, ...}}: as chaves que vierem trocam as da
casa (as outras ficam). PASTA_FOTOS (casas_fotos.py): de lá vem a parede da frente (a régua da planta) e a câmera com que
as medidas da fachada foram lidas (`camera`: [x, y] na planta; `lido`: o plano y de cada elevação). --tirar: apaga casas.
--desvios: as leituras feitas ANTES do `casas_fotos.py alinhar` ganham o desvio da foto (`desvio`: [du, dv]; leitura.mjs põe
cada peça no lugar certo com ele); as que foram feitas depois (info.json diz `alinhada`) não precisam."""
import json, os, sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent; ARR = AQUI.parent / 'arredores'
pos = [a for a in sys.argv[1:] if not a.startswith('--')]; OPT = dict((a[2:].split('=', 1) + [''])[:2] for a in sys.argv[1:] if a.startswith('--'))
if len(pos) < 3: sys.exit(__doc__)
ID, ENT, FOTOS = pos[:3]; ARQ = ARR / (ID + '.casa_a_casa.json')
D = json.loads(ARQ.read_text()) if ARQ.exists() else {'sobre': '', 'casas': {}}
D['sobre'] = ('As casas da 1ª fileira, uma por uma (dono, 25/12/2026: refeitas do zero no passo a passo). O formato — a planta, a área, o telhado, a '
              'altura — medido no satélite de perto e na fachada retificada (ferramentas/blender/casas_fotos.py), e o resto pela foto de frente do '
              'Street View. O número é o do prédio no %s.osm.mjs (com as desenhadas no contornos.json). O cardápio e o método: '
              'ferramentas/estadios/casas/CARDAPIO.md e COMO_MODELAR.md. As fotos ficam fora do repositório.' % ID)
novo = json.loads(Path(ENT).read_text()); n = 0
for k, f in novo.items():
    c = D['casas'].setdefault(k, {}); c.update(f); n += 1
    info = Path(FOTOS) / k / 'info.json'
    if info.exists():
        i = json.loads(info.read_text())
        if i.get('frente_ordenada') and 'frente' not in f: c['frente'] = i['frente_ordenada']
        if i.get('camera'): c['camera'] = i['camera']; c['lido'] = {'fachada': 0, 'muro': i.get('plano_do_muro') or 0}
if OPT.get('desvios'):
    DV = json.loads(Path(OPT['desvios']).read_text()); CH = list(json.loads((Path(OPT['desvios']).parent / 'panos.json').read_text()))
    for k, c in D['casas'].items():
        info = Path(FOTOS) / k / 'info.json'
        if not info.exists() or not c.get('camera'): continue
        i = json.loads(info.read_text()); fr = (i.get('fotos') or {}).get('frente') or {}; d = DV.get(fr.get('chave') or (CH[fr['pano'] - 1] if fr.get('pano') else None)); c.pop('desvio', None)
        if d and not i.get('alinhada'): c['desvio'] = [d['du'], d['dv']]; c.pop('dx', None)
for k in (OPT.get('tirar') or '').split(','): D['casas'].pop(k.strip(), None)
D['casas'] = {k: D['casas'][k] for k in sorted(D['casas'], key=lambda x: (not x.isdigit(), int(x) if x.isdigit() else 0, x))}
linhas = ',\n'.join('%s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False, separators=(', ', ': '))) for k, v in D['casas'].items())
ARQ.write_text('{"sobre": %s,\n"casas": {\n%s\n}}\n' % (json.dumps(D['sobre'], ensure_ascii=False), linhas))
print('%s: %d casas gravadas (%d no arquivo)' % (ARQ.name, n, len(D['casas'])))

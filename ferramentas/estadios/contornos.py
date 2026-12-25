"""AS CASAS QUE O MAPA NÃO TEM, DESENHADAS PELO SATÉLITE E PELO STREET VIEW (dono, 25/12/2026: "Lembre de modelar casa por
casa nas proximidades do estádio de acordo com o street view").

A ficha de cada casa (casas_streetview.py) vai em cima de um contorno de prédio do mapa. Onde o OpenStreetMap não traz o
contorno das casas da 1ª fileira em volta do estádio, elas são desenhadas à mão — pelo satélite (2 px/m, no quadro da
ficha) e pela fachada vista no Street View — em ferramentas/estadios/arredores/<id>.contornos.json:

  {"sobre": "...", "predios": [
     {"pts": [[u, v], ...], "tipo": "house"},
     {"fileira": {"de": [u, v], "ate": [u, v], "lado": "esq", "recuo": 0, "fundo": 12, "larguras": [6, 8.5, 5]},
      "tipo": "house"}
  ]}

  pts       um contorno qualquer (metros, no quadro da ficha);
  fileira   casas lado a lado na beira de uma rua: de `de` a `ate` (a beira do lote na calçada, não o meio da rua), do
            lado `esq` ou `dir` de quem anda de `de` pra `ate`, a `recuo` m da beira (0: colada na calçada), com `fundo` m
            de fundo (um número, ou uma lista, um por casa) e as `larguras` de cada casa ao longo da beira, em ordem; a que
            passa do fim é cortada nele. Uma largura negativa é um vão sem casa (o terreno vazio, o muro do
            estacionamento): -8 pula 8 m;
  tipo      o tipo do prédio no mapa (house, residential, commercial, retail, industrial...); `house` se faltar.

Elas entram DEPOIS dos prédios do mapa, na ordem deste arquivo, em toda ferramenta que conta os prédios pelo número
(casas_streetview.py, aproximar_arredores.py): o número da casa desenhada é o total de prédios do mapa mais a posição dela
aqui (a fileira conta uma casa por largura positiva). Saem marcadas com `mao: true`. O <id>.osm.mjs continua só com o mapa.
"""
import json, math
from pathlib import Path


def _r(x):
    return round(x, 2)


def expandir(lista):
    """a lista do arquivo, com cada fileira aberta em casas, no formato dos prédios do mapa ({ tipo, pts })"""
    out = []
    for p in lista:
        tipo = p.get('tipo', 'house')
        if 'pts' in p:
            out.append({'tipo': tipo, 'pts': [[_r(x), _r(y)] for x, y in p['pts']], 'mao': True})
            continue
        f = p['fileira']
        (ax, ay), (bx, by) = f['de'], f['ate']
        L = math.hypot(bx - ax, by - ay)
        if L < 0.5:
            continue
        tx, ty = (bx - ax) / L, (by - ay) / L
        s = 1 if f.get('lado', 'esq') == 'esq' else -1
        nx, ny = -ty * s, tx * s           # (a mão esquerda de quem anda de `de` pra `ate`, com v pra cima)
        r0, fundos, pos = f.get('recuo', 0), f.get('fundo', 12), 0.0
        for i, w in enumerate(f['larguras']):
            if pos >= L - 0.5:
                break
            if w < 0:                      # (o vão sem casa)
                pos -= w
                continue
            w = min(w, L - pos)
            d = fundos[i] if isinstance(fundos, list) else fundos
            a0, a1 = pos, pos + w
            pts = [(ax + tx * a0 + nx * r0, ay + ty * a0 + ny * r0), (ax + tx * a1 + nx * r0, ay + ty * a1 + ny * r0),
                   (ax + tx * a1 + nx * (r0 + d), ay + ty * a1 + ny * (r0 + d)), (ax + tx * a0 + nx * (r0 + d), ay + ty * a0 + ny * (r0 + d))]
            out.append({'tipo': tipo, 'pts': [[_r(x), _r(y)] for x, y in pts], 'mao': True})
            pos = a1
    return out


def carregar(pasta_arredores, ident):
    """as casas desenhadas de um estádio (lista vazia se ele não tiver o arquivo)"""
    arq = Path(pasta_arredores) / (ident + '.contornos.json')
    if not arq.exists():
        return []
    return expandir(json.loads(arq.read_text())['predios'])

"""ONDE FICA O ESTÁDIO DE VERDADE (dono, 22/12/2026: "Lance 5 frentes ao mesmo tempo pra baixar imagens dos arredores dos
estádios e mapear o trabalho igual você fez no Castelão").

Os estádios de arredores padrão não têm o meio do campo nem o rumo do eixo guardados. Este acha os dois no OpenStreetMap:
procura o estádio pelo nome e pela cidade (Nominatim, um pedido por segundo, como a regra deles pede), baixa o mapa do
terreno e pega o campo (leisure=pitch) maior dentro dele: o meio é o meio do campo; o eixo, o lado comprido.

  python3 ferramentas/estadios/localizar_estadio.py "<nome do estádio>" "<cidade>" "<UF>" [norte da ficha]

Imprime um JSON: lat, lon (o meio do campo), eixo (o rumo de bússola do lado comprido, de 0 a 180), norte (o eixo no
sentido mais perto do `norte` da ficha, que é o que osm_arredores.py usa), diferenca (quanto a ficha está fora), o
tamanho do campo e de onde saiu (o nome e o endereço que o mapa deu). Sem campo no mapa, sai o ponto do estádio e eixo nulo.
"""
import json, math, subprocess, sys, time, urllib.parse, xml.etree.ElementTree as ET

UA = 'estadios-lowpoly/1.0'


def baixar(url):
    return subprocess.run(['curl', '-sS', '-m', '90', '-A', UA, url], capture_output=True, check=True).stdout


def buscar(q):
    time.sleep(1.1)
    return json.loads(baixar('https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode({'q': q, 'format': 'json', 'limit': 8, 'countrycodes': 'br'})))


def main():
    nome, cidade, uf = sys.argv[1:4]
    norte_ficha = float(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4] not in ('', '0', '0.0') else None
    achados = []
    for q in (f'Estádio {nome}, {cidade}, {uf}', f'{nome}, {cidade}, {uf}', f'Estádio {nome}, {cidade}', f'{nome} {cidade}'):
        achados = buscar(q)
        boa = [a for a in achados if a.get('type') in ('stadium', 'pitch', 'sports_centre')]
        if boa: achados = boa; break
    if not achados:
        print(json.dumps({'erro': 'não achei no mapa', 'nome': nome, 'cidade': cidade})); return
    a = achados[0]
    s, n, w, e = map(float, a['boundingbox'])
    folga = 0.0006
    xml = baixar(f'https://api.openstreetmap.org/api/0.6/map?bbox={w - folga:.6f},{s - folga:.6f},{e + folga:.6f},{n + folga:.6f}')
    raiz = ET.fromstring(xml)
    nos = {x.get('id'): (float(x.get('lat')), float(x.get('lon'))) for x in raiz.findall('node')}
    lat0 = (s + n) / 2; kx = 111320.0 * math.cos(math.radians(lat0))
    campos = []
    for wy in raiz.findall('way'):
        tg = {x.get('k'): x.get('v') for x in wy.findall('tag')}
        if tg.get('leisure') != 'pitch': continue
        pts = [nos[x.get('ref')] for x in wy.findall('nd') if x.get('ref') in nos]
        if len(pts) < 4: continue
        xy = [((lo - a_lon) * kx, (la - lat0) * 111320.0) for la, lo in pts for a_lon in [float(a['lon'])]]
        area = abs(sum(xy[i][0] * xy[i - 1][1] - xy[i - 1][0] * xy[i][1] for i in range(len(xy)))) / 2
        # (o lado comprido: o maior lado do contorno)
        lados = [(math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]), math.degrees(math.atan2(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1])) % 180) for i in range(1, len(xy))]
        L, eixo = max(lados)
        curto = sorted(l for l, _ in lados)[-3] if len(lados) >= 3 else L
        cla = sum(p[0] for p in pts[:-1]) / (len(pts) - 1); clo = sum(p[1] for p in pts[:-1]) / (len(pts) - 1)
        campos.append({'area': area, 'lat': cla, 'lon': clo, 'eixo': round(eixo, 1), 'comp': round(L, 1), 'larg': round(curto, 1), 'esporte': tg.get('sport', '')})
    campos = [c for c in campos if 3000 < c['area'] < 12000] or campos
    out = {'nome': nome, 'cidade': cidade, 'mapa': a.get('display_name'), 'tipo': a.get('type')}
    if campos:
        c = max(campos, key=lambda c: c['area'])
        out.update(lat=round(c['lat'], 6), lon=round(c['lon'], 6), eixo=c['eixo'], campo=[c['comp'], c['larg']])
        if norte_ficha is not None:
            cand = [c['eixo'], c['eixo'] + 180]
            norte = min(cand, key=lambda x: abs((x - norte_ficha + 180) % 360 - 180)) % 360
            out.update(norte=round(norte, 1), norte_ficha=norte_ficha, diferenca=round(abs((norte - norte_ficha + 180) % 360 - 180), 1))
        else:
            out.update(norte=c['eixo'], norte_ficha=None, diferenca=None)
    else:
        out.update(lat=float(a['lat']), lon=float(a['lon']), eixo=None, norte=norte_ficha, aviso='sem campo (leisure=pitch) no mapa: ponto do estádio')
    print(json.dumps(out, ensure_ascii=False))


if __name__ == '__main__':
    main()

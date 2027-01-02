"""O ESTÁDIO VISTO DA RUA, DE TODOS OS LADOS (dono, 22/12/2026: "você usa os elementos das ruas ao redor do castelão pra
preencher os demais arredores que você captou e captura em torno de só 10 imagens apontadas pro estádio ao redor dele pra
entender melhor a modelagem").

Acha os panoramas do Street View num anel em volta do meio do campo e, de até N deles, bem espalhados em volta, tira a
vista apontada pro estádio. Baixa só os pedaços do panorama que caem nessa vista (uns 6 por imagem, no zoom 3), contados
no mesmo contador diário de streetview.py. As imagens servem SÓ DE REFERÊNCIA e ficam fora do repositório.

  python3 ferramentas/blender/streetview_estadio.py LAT LON PASTA [n=10] [raio_min=70] [raio_max=260] [ruas.osm.mjs NORTE]

Com o .osm.mjs (de osm_arredores.py), procura também ao longo das ruas do mapa, de 12 em 12 metros e num raio curto: em
volta de alguns estádios a busca larga só devolve fotos de dentro das lojas.

Sai em PASTA: vista_XX.jpg (XX = o rumo, de 0 a 359, do estádio até o ponto de onde se olha), vistas.json (de onde,
a distância, a data) e folha.jpg (todas juntas).
"""
import json, math, os, sys, io
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import streetview as SV


def rumo_e_dist(lat0, lon0, lat, lon):
    kx = 111320.0 * math.cos(math.radians(lat0))
    e, n = (lon - lon0) * kx, (lat - lat0) * 111320.0
    return math.degrees(math.atan2(e, n)) % 360, math.hypot(e, n)


# --contorno=<arquivo.json> (a lista de pontos [u, v] do contorno do estádio, no quadro da ficha; precisa do NORTE) separa
# as fotos de dentro do estádio das de fora; --dentro baixa as de dentro (o dono, 22/12/2026: "As fotos de dentro do estádio
# podem ser úteis porque quero comparar as modelagens de estádio já feitas pra aprimorar depois"), em PASTA/dentro.
OPC = {a.split('=')[0]: (a.split('=', 1)[1] if '=' in a else True) for a in sys.argv if a.startswith('--')}
sys.argv = [a for a in sys.argv if not a.startswith('--')]
DENTRO = bool(OPC.get('--dentro'))
CONTORNO = json.load(open(OPC['--contorno'])) if OPC.get('--contorno') else None
NORTE = float(OPC.get('--norte', 0))


def main():
    lat0, lon0 = float(sys.argv[1]), float(sys.argv[2]); pasta = sys.argv[3]
    N = int(sys.argv[4]) if len(sys.argv) > 4 else 10
    rmin = float(sys.argv[5]) if len(sys.argv) > 5 else 70; rmax = float(sys.argv[6]) if len(sys.argv) > 6 else 260
    if DENTRO:
        if not CONTORNO: print('--dentro precisa de --contorno'); return
        pasta = os.path.join(pasta, 'dentro'); rmin = 0; rmax = max(math.hypot(*q) for q in CONTORNO)
    os.makedirs(pasta, exist_ok=True)
    ses = SV.sessao('streetview')
    kx = 111320.0 * math.cos(math.radians(lat0))
    # os pontos de busca: três anéis, de 15 em 15 graus
    locs = []
    for r in ((rmax * 0.3, rmax * 0.55, rmax * 0.8) if DENTRO else (rmin + 20, (rmin + rmax) / 2, rmax - 20)):
        for k in range(24):
            a = math.radians(k * 15)
            locs.append({'lat': lat0 + r * math.cos(a) / 111320.0, 'lng': lon0 + r * math.sin(a) / kx})
    ids = SV.pedir(f'streetview/panoIds?session={ses}', {'locations': locs, 'radius': 30 if DENTRO else 40})['panoIds']
    dentro_do_estadio = lambda lat, lng: False
    if CONTORNO:
        # O ESTÁDIO POR DENTRO (o contorno do que a ficha põe em pé, `solidoDe` de arredores_padrao.mjs, no quadro da ficha):
        # quem está nele a mais de 8 m da beira é de dentro — as fotos rente à parede de fora (o Canindé de 2012) são de fora.
        from shapely.geometry import Polygon, Point
        miolo = Polygon(CONTORNO).buffer(0).buffer(-8)
        Qc = SV.Quadro(lat0, lon0, NORTE)
        dentro_do_estadio = lambda lat, lng: miolo.contains(Point(*Qc.uv(lat, lng)))
    if len(sys.argv) > 8 and not DENTRO:
        t = open(sys.argv[7]).read(); osm = json.loads(t.split('export default ', 1)[1].strip().rstrip(';'))
        Q = SV.Quadro(lat0, lon0, float(sys.argv[8])); nas_ruas = []
        for r in osm['ruas']:
            if r['tipo'] in ('footway', 'steps', 'path') or r.get('tunel'): continue
            pts = r['pts']
            for k in range(len(pts) - 1):
                (ax, ay), (bx, by) = pts[k], pts[k + 1]; L = math.hypot(bx - ax, by - ay)
                for j in range(int(L // 12) + 1):
                    x, y = ax + (bx - ax) * j * 12 / max(L, 1e-6), ay + (by - ay) * j * 12 / max(L, 1e-6)
                    if rmin <= math.hypot(x, y) <= rmax:
                        la, lo = Q.latlon(x, y); nas_ruas.append({'lat': la, 'lng': lo})
        for i in range(0, len(nas_ruas), 100):
            ids += SV.pedir(f'streetview/panoIds?session={ses}', {'locations': nas_ruas[i:i + 100], 'radius': 12})['panoIds']
    vistos, olhados, fila = {}, set(), [(p, 0) for p in ids if p]
    while fila:
        pid, nivel = fila.pop(0)
        if pid in olhados: continue
        olhados.add(pid)
        m = SV.pedir(f'streetview/metadata?session={ses}&panoId={pid}')
        # (a foto que uma pessoa subiu aponta pros panoramas da rua na porta: segue um passo)
        if nivel == 0 and 'Photo by: Google' not in m.get('copyright', '') and 'Photo by' in m.get('copyright', ''):
            fila += [(l['panoId'], 1) for l in m.get('links', []) if l.get('text')]
        rumo, d = rumo_e_dist(lat0, lon0, m['lat'], m['lng'])
        # (só as do Google: fora as que uma pessoa subiu — "Photo by: <nome>", quase sempre de dentro de uma loja — e as
        #  soltas, sem vizinhos, que não são de rua)
        cr = m.get('copyright', '')
        if 'Google' not in cr or ('Photo by' in cr and 'Photo by: Google' not in cr): continue
        if not m.get('links'): continue
        if dentro_do_estadio(m['lat'], m['lng']) != DENTRO: continue
        if rmin <= d <= rmax and m.get('imageWidth', 0) >= 8000: vistos[pid] = dict(m, rumo_de=rumo, dist=d)
    # até N, bem espalhados em volta: o mais perto de cada fatia de 360/N graus (o mais novo, no empate)
    escolha = []
    for k in range(N):
        fatia = [v for v in vistos.values() if int(v['rumo_de'] // (360 / N)) == k]
        if fatia: escolha.append(min(fatia, key=lambda v: (v['dist'], v.get('date', '') and -int(v['date'].replace('-', '')))))
    saida = []
    # (a foto já baixada antes, do mesmo panorama, não se baixa de novo)
    antes = {x['pano']: x for x in json.load(open(os.path.join(pasta, 'vistas.json')))} if os.path.exists(os.path.join(pasta, 'vistas.json')) else {}
    for v in escolha:
        pid = v['panoId']; zoom = 3
        if pid in antes and os.path.exists(os.path.join(pasta, antes[pid]['arq'])):
            saida.append(antes[pid]); continue
        W = v['imageWidth'] >> (5 - zoom); H = v['imageHeight'] >> (5 - zoom)
        nx = math.ceil(W / 512)
        alvo = (v['rumo_de'] + 180) % 360                       # do ponto pro estádio
        fov = 100 if DENTRO else 95 if v['dist'] < 140 else 75
        # as colunas que a vista pega (com folga) e as fileiras do meio
        col = lambda rumo: int((((rumo - v['heading'] + 180) % 360) / 360 * W) // 512)
        cols = sorted({col(alvo + d) % nx for d in range(-int(fov / 2) - 8, int(fov / 2) + 9, 4)})
        fileiras = [y for y in range(math.ceil(H / 512)) if (y + 1) * 512 > H * 0.22 and y * 512 < H * 0.62]
        try: SV.gastar(len(cols) * len(fileiras))
        except SV.SemCota as e: print('PAROU:', e); break
        eq = Image.new('RGB', (math.ceil(W / 512) * 512, math.ceil(H / 512) * 512), (200, 210, 220))
        for y in fileiras:
            for x in cols:
                b = SV.pedir(f'streetview/tiles/{zoom}/{x}/{y}?session={ses}&panoId={pid}', bruto=True)
                eq.paste(Image.open(io.BytesIO(b)).convert('RGB'), (x * 512, y * 512))
        eq = eq.crop((0, 0, W, H))
        im = SV.vista(eq, v['heading'], alvo, fov=fov, largura=1280, altura=800, inclina=0 if DENTRO else 10 if v['dist'] < 140 else 6)
        nome = f'vista_{int(v["rumo_de"]):03d}.jpg'; im.save(os.path.join(pasta, nome), quality=88)
        rua = next((c['longName'] for c in v.get('addressComponents', []) if 'route' in c.get('types', [])), '')
        # (de onde a foto foi tirada e pra onde olha: o ponto exato do carro do Google, o rumo de bússola e o ângulo de abertura)
        saida.append({'arq': nome, 'pano': pid, 'lat': v['lat'], 'lng': v['lng'], 'rumo_de': round(v['rumo_de'], 1), 'dist': round(v['dist']),
                      'olha': round(alvo, 1), 'fov': fov, 'data': v.get('date'), 'rua': rua, 'pedacos': len(cols) * len(fileiras)})
        print(nome, saida[-1]['dist'], 'm', v.get('date'), rua, flush=True)
    json.dump(saida, open(os.path.join(pasta, 'vistas.json'), 'w'), ensure_ascii=False, indent=1)
    if saida:
        w, h = 640, 400; cols_f = 2
        f = Image.new('RGB', (w * cols_f, h * math.ceil(len(saida) / cols_f)), 'black'); dr = ImageDraw.Draw(f)
        for i, s in enumerate(saida):
            x, y = (i % cols_f) * w, (i // cols_f) * h
            f.paste(Image.open(os.path.join(pasta, s['arq'])).resize((w, h)), (x, y))
            dr.text((x + 6, y + 4), f"{s['rumo_de']:.0f}° · {s['dist']} m · {s['data']} · {s['rua']}", fill='yellow')
        f.save(os.path.join(pasta, 'folha.jpg'), quality=85)
    print('vistas:', len(saida), '· pedaços:', sum(s['pedacos'] for s in saida), '· panoramas achados:', len(vistos))


if __name__ == '__main__':
    main()

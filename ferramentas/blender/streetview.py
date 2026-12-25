"""AS FOTOS DE RUA DE VERDADE EM VOLTA DE UM ESTÁDIO (dono, 22/12/2026: "Busque imagens no street view de cada ponto pra fazer
de forma mais fiel").

Baixa, pela Map Tiles API do Google, os panoramas do Street View ao longo das ruas da cena de fora e o satélite do quadro.
Servem SÓ DE REFERÊNCIA pra modelar à mão no Blender: ficam fora do repositório (como as fotos do dono), nunca entram num
commit nem no jogo.

A chave não aparece aqui: fica guardada no ambiente como segredo de rede (host tile.googleapis.com, cabeçalho
X-Goog-Api-Key), e o proxy da sessão põe ela em cada pedido.

  python3 ferramentas/blender/streetview.py dados.json LAT LON NORTE PASTA [passo_m] [zoom]

  dados.json  o que a bancada tira com window.dadosArredores (as ruas, em metros do quadro da ficha), ou o
              <id>.osm.mjs de osm_arredores.py (o quadro é a `meia` dele);
  LAT LON     o meio do campo; NORTE o `norte` da ficha (a mesma conta de osm_arredores.py);
  PASTA       sai: panos/<id>.jpg (o panorama inteiro), vistas/<id>_<lado>.jpg (as duas calçadas, de frente),
              panos.json (onde fica cada um, em u, v, a data e o endereço), satelite.jpg (o quadro visto de cima).
"""
import json, math, os, sys, urllib.request, io, time, datetime, fcntl
import numpy as np
from PIL import Image

API = 'https://tile.googleapis.com/v1/'


# O LIMITE DO GOOGLE (a Map Tiles API): 15 mil pedaços de Street View por dia por projeto, 100 mil por mês de graça
# (US$ 2 a cada mil acima). As frentes que baixam ao mesmo tempo dividem um contador só, por dia (no horário do Pacífico,
# que é o do Google); ao chegar no TETO, param.
CONTADOR = os.environ.get('SV_CONTADOR', '/tmp/sv_contador')
TETO = int(os.environ.get('SV_TETO', '14000'))


class SemCota(Exception): pass


def gastar(n):
    dia = (datetime.datetime.utcnow() - datetime.timedelta(hours=8)).strftime('%Y-%m-%d')
    arq = CONTADOR + '_' + dia + '.txt'
    with open(arq, 'a+') as f:
        fcntl.flock(f, fcntl.LOCK_EX); f.seek(0)
        usados = sum(int(x) for x in f.read().split() if x.strip().isdigit())
        if usados + n > TETO: raise SemCota(f'cota do dia: {usados} de {TETO} pedaços')
        f.write(f'{n}\n'); f.flush(); fcntl.flock(f, fcntl.LOCK_UN)
    return usados + n


def pedir(caminho, corpo=None, bruto=False):
    req = urllib.request.Request(API + caminho, data=json.dumps(corpo).encode() if corpo is not None else None,
                                 headers={'Content-Type': 'application/json'}, method='POST' if corpo is not None else 'GET')
    for tentativa in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                b = r.read()
            break
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503) and tentativa < 3: time.sleep(5 * (tentativa + 1)); continue
            raise
    return b if bruto else json.loads(b)


def sessao(tipo):
    return pedir('createSession', {'mapType': tipo, 'language': 'pt-BR', 'region': 'BR'})['session']


class Quadro:
    """metros do quadro da ficha (u, v) <-> latitude e longitude (a conta de osm_arredores.py, ao contrário)"""
    def __init__(s, lat0, lon0, norte):
        s.lat0, s.lon0 = lat0, lon0
        s.sn, s.cs = math.sin(math.radians(norte)), math.cos(math.radians(norte))
        s.kx = 111320.0 * math.cos(math.radians(lat0))

    def latlon(s, u, v):
        e = s.sn * u - s.cs * v; n = s.cs * u + s.sn * v
        return s.lat0 + n / 111320.0, s.lon0 + e / s.kx

    def uv(s, lat, lon):
        e = (lon - s.lon0) * s.kx; n = (lat - s.lat0) * 111320.0
        return e * s.sn + n * s.cs, -e * s.cs + n * s.sn

    def rumo(s, du, dv):
        """a direção (du, dv) no quadro, em graus de bússola (0 = norte, 90 = leste)"""
        e = s.sn * du - s.cs * dv; n = s.cs * du + s.sn * dv
        return math.degrees(math.atan2(e, n)) % 360


def pontos_nas_ruas(dados, passo):
    q = dados['quadro']; cu, cv = q.get('cu', 0), q.get('cv', 0)
    out = []
    for r in dados['ruas']:
        if r['tipo'] == 'service' or r['tunel']: continue
        pts, s = r['pts'], 0.0
        for k in range(len(pts) - 1):
            (ax, ay), (bx, by) = pts[k], pts[k + 1]
            L = math.hypot(bx - ax, by - ay)
            while s <= L:
                x, y = ax + (bx - ax) * s / L, ay + (by - ay) * s / L
                if abs(x - cu) < q['u'] and abs(y - cv) < q['v']: out.append((x, y, r['nome']))
                s += passo
            s -= L
    return out


def panorama(ses, pid, meta, zoom):
    """o panorama, só na faixa das fachadas (no zoom 3, as duas fileiras do meio: de 35 graus pra cima a 75 pra baixo —
    o céu e o carro do Google ficam de fora, e cada panorama gasta 14 pedaços em vez de 28)"""
    # (o zoom máximo é o do panorama: o de 16384 px vai até o 5, mas o mais velho, de 7680 px — os de 2022 do Jorjão —, só
    #  até o 4. Contando sempre do 5, o de 7680 saía com a metade da largura e da altura do zoom pedido, e vinha só o quarto
    #  de cima à esquerda da esfera: o céu e meio horizonte, sem fachada nenhuma)
    zmax = max(zoom, math.ceil(math.log2(meta['imageWidth'] / meta.get('tileWidth', 512)) - 1e-9))
    W = meta['imageWidth'] >> (zmax - zoom); H = meta['imageHeight'] >> (zmax - zoom)
    nx, ny = math.ceil(W / 512), math.ceil(H / 512)
    fileiras = [y for y in range(ny) if (y + 1) * 512 > H * 0.30 and y * 512 < H * 0.80] if zoom >= 3 else list(range(ny))
    gastar(nx * len(fileiras))
    im = Image.new('RGB', (nx * 512, ny * 512), (200, 210, 220))
    for y in fileiras:
        for x in range(nx):
            b = pedir(f'streetview/tiles/{zoom}/{x}/{y}?session={ses}&panoId={pid}', bruto=True)
            im.paste(Image.open(io.BytesIO(b)).convert('RGB'), (x * 512, y * 512))
    return im.crop((0, 0, W, H))


def vista(eq, rumo_centro, rumo, fov=80, largura=1024, altura=640, inclina=4):
    """o pedaço do panorama visto de frente (como uma câmera comum) na direção `rumo` (graus de bússola)"""
    E = np.asarray(eq, dtype=np.float32); H, W = E.shape[:2]
    f = (largura / 2) / math.tan(math.radians(fov) / 2)
    xs, ys = np.meshgrid(np.arange(largura) - largura / 2 + 0.5, np.arange(altura) - altura / 2 + 0.5)
    a, p = math.radians(rumo), math.radians(inclina)
    # câmera: frente (dx, dy, dz) com y pra cima
    dz = f * math.cos(p) - ys * math.sin(p); dy = f * math.sin(p) + ys * math.cos(p) * -1
    dx = xs
    yaw = np.arctan2(dx, dz) + a; pitch = np.arctan2(dy, np.hypot(dx, dz))
    u = ((np.degrees(yaw) - rumo_centro + 180) % 360) / 360 * W
    v = (0.5 - pitch / math.pi) * H
    x0 = np.floor(u).astype(int); y0 = np.clip(np.floor(v).astype(int), 0, H - 2)
    fx = (u - x0)[..., None]; fy = np.clip(v - y0, 0, 1)[..., None]
    x0 %= W; x1 = (x0 + 1) % W
    c = (E[y0, x0] * (1 - fx) + E[y0, x1] * fx) * (1 - fy) + (E[y0 + 1, x0] * (1 - fx) + E[y0 + 1, x1] * fx) * fy
    return Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))


def satelite(Q, dados, pasta, zoom=19):
    """o quadro de cima, em tiles de satélite, reprojetado no quadro da ficha a 2 px por metro"""
    ses = sessao('satellite')
    q = dados['quadro']; cu, cv = q.get('cu', 0), q.get('cv', 0)
    cantos = [Q.latlon(cu + a * q['u'], cv + b * q['v']) for a in (-1, 1) for b in (-1, 1)]
    def tile(lat, lon):
        n = 2 ** zoom; x = (lon + 180) / 360 * n
        y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
        return x, y
    ts = [tile(*c) for c in cantos]
    tx0, tx1 = int(min(t[0] for t in ts)), int(max(t[0] for t in ts)); ty0, ty1 = int(min(t[1] for t in ts)), int(max(t[1] for t in ts))
    mosaico = Image.new('RGB', ((tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256))
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            b = pedir(f'2dtiles/{zoom}/{tx}/{ty}?session={ses}', bruto=True)
            t = Image.open(io.BytesIO(b)).convert('RGB')
            mosaico.paste(t.resize((256, 256)), ((tx - tx0) * 256, (ty - ty0) * 256))
    M = np.asarray(mosaico); s = 2.0
    Wp, Hp = int(2 * q['u'] * s), int(2 * q['v'] * s)
    xs, ys = np.meshgrid(np.arange(Wp), np.arange(Hp))
    u = cu - q['u'] + xs / s; v = cv + q['v'] - ys / s
    e = Q.sn * u - Q.cs * v; n = Q.cs * u + Q.sn * v
    lat = Q.lat0 + n / 111320.0; lon = Q.lon0 + e / Q.kx
    N = 2 ** zoom
    px = ((lon + 180) / 360 * N - tx0) * 256
    py = ((1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / np.pi) / 2 * N - ty0) * 256
    px = np.clip(px.astype(int), 0, M.shape[1] - 1); py = np.clip(py.astype(int), 0, M.shape[0] - 1)
    Image.fromarray(M[py, px]).save(os.path.join(pasta, 'satelite.jpg'), quality=90)
    print('satélite', Wp, '×', Hp, 'px (2 px/m),', (tx1 - tx0 + 1) * (ty1 - ty0 + 1), 'tiles')


def main():
    if sys.argv[1].endswith('.mjs'):
        t = open(sys.argv[1]).read(); dados = json.loads(t.split('export default ', 1)[1].strip().rstrip(';'))
        dados['quadro'] = {'u': dados['meia'][0], 'v': dados['meia'][1]}
        for r in dados['ruas']: r.setdefault('tunel', False)
        dados['ruas'] = [r for r in dados['ruas'] if r['tipo'] not in ('footway', 'steps', 'path', 'service')]
    else:
        dados = json.load(open(sys.argv[1]))
    lat0, lon0, norte = map(float, sys.argv[2:5]); pasta = sys.argv[5]
    passo = float(sys.argv[6]) if len(sys.argv) > 6 else 40; zoom = int(sys.argv[7]) if len(sys.argv) > 7 else 3
    Q = Quadro(lat0, lon0, norte)
    for p in ('panos', 'vistas'): os.makedirs(os.path.join(pasta, p), exist_ok=True)
    if not os.path.exists(os.path.join(pasta, 'satelite.jpg')): satelite(Q, dados, pasta)
    ses = sessao('streetview')
    pts = pontos_nas_ruas(dados, passo)
    arq = os.path.join(pasta, 'panos.json')
    panos = json.load(open(arq)) if os.path.exists(arq) else {}
    for i in range(0, len(pts), 100):
        lote = pts[i:i + 100]
        ids = pedir(f'streetview/panoIds?session={ses}', {'locations': [dict(zip(('lat', 'lng'), Q.latlon(x, y))) for x, y, _ in lote], 'radius': 25})['panoIds']
        for (x, y, nome), pid in zip(lote, ids):
            if not pid or pid in panos: continue
            m = pedir(f'streetview/metadata?session={ses}&panoId={pid}')
            u, v = Q.uv(m['lat'], m['lng'])
            rua = next((c['longName'] for c in m.get('addressComponents', []) if 'route' in c.get('types', [])), nome)
            panos[pid] = {'u': round(u, 1), 'v': round(v, 1), 'rumo': m['heading'], 'data': m.get('date'), 'rua': rua, 'rua_mapa': nome,
                          'num': next((c['longName'] for c in m.get('addressComponents', []) if 'street_number' in c.get('types', [])), '')}
            try: eq = panorama(ses, pid, m, zoom)
            except SemCota as e:
                print('PAROU:', e, '— faltam', len(pts) - i, 'pontos; rode de novo amanhã (o que já veio fica)'); return
            eq.save(os.path.join(pasta, 'panos', pid + '.jpg'), quality=88)
            for lado, d in (('esq', -90), ('dir', 90), ('frente', 0)):
                vista(eq, m['heading'], m['heading'] + d).save(os.path.join(pasta, 'vistas', f'{pid}_{lado}.jpg'), quality=85)
            json.dump(panos, open(arq, 'w'), ensure_ascii=False, indent=0)
            print(len(panos), pid, m.get('date'), rua, flush=True)
    print('panoramas:', len(panos))


if __name__ == '__main__':
    main()

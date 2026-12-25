#!/usr/bin/env python3
"""O ARQUIVO DE FOTOS DE CADA CASA, e a mesma vista na cena do jogo (dono, 25/12/2026: "Quero que ignore totalmente a formação
das casas antes pra fazer conforme o passo a passo que falei agora, salvando as imagens das casas pra consultar depois").

Cada casa da 1ª fileira ganha uma pasta com as fotos dela, e todas as partes do passo a passo (o formato, as cores, as janelas,
a vegetação, o acabamento, a calçada, os itens da calçada) olham pra mesma pasta, sem baixar de novo:

  SAIDA/<n>/frente.jpg        a fachada de frente (o panorama que vê a parede mais de frente, sem prédio no meio)
  SAIDA/<n>/esq.jpg dir.jpg   a casa de quina, dos dois lados (30 a 70 graus fora da frente): o fundo, o lado, o telhado
  SAIDA/<n>/baixo.jpg         a calçada, do pé da câmera à parede (a mesma do frente, olhando pra baixo)
  SAIDA/<n>/cima.jpg          de cima, o satélite de perto (z21, 7 cm por pixel), no quadro da ficha
  SAIDA/<n>/cima_mapa.jpg     o mesmo com o contorno do mapa (amarelo), o da casa nova (verde) e a parede da frente (vermelha)
  SAIDA/<n>/planta.jpg        o satélite girado com a rua embaixo e a régua em metros da planta da casa: o tamanho, a área e o
                              formato do telhado saem daqui (dono, 25/12/2026: "Você vai observar o espaço da casa, o tamanho
                              da área da casa, o formato do telhado, de acordo com o Google Maps, para poder modelar o tamanho
                              e a altura dela. E o resto [...] você vai desenhar de acordo com as imagens do Street View")
  SAIDA/<n>/elevacao.jpg      a fachada de frente retificada, com a régua em metros (x da parede, z do chão): a altura da
  SAIDA/<n>/elevacao_muro.jpg parede, o lugar e o tamanho de cada janela, porta e portão; e o mesmo no plano do muro
  SAIDA/<n>/chao.jpg          o chão retificado: a rua, a calçada e a frente do terreno vistas de cima, tiradas do Street View (1 a 2 cm
  SAIDA/<n>/chao_lado.jpg     por pixel, muito mais que o satélite), com a régua da planta: o meio-fio, o desenho do piso, os
                              rebaixos, as tampas e o pé de cada poste, planta e muro; e o mesmo de outro panorama, pro que o carro
                              parado esconde
  SAIDA/<n>/info.json         as câmeras das fotos (pra pôr a cena do jogo na mesma vista)
  SAIDA/indice_NN.jpg         tudo lado a lado, 3 casas por folha

  python3 ferramentas/blender/casas_fotos.py alinhar <id> PASTA_SV SAIDA [--perto=9]     (ANTES de tudo: acerta o GPS das fotos)
  python3 ferramentas/blender/casas_fotos.py mosaico <id> PASTA_SV SAIDA --quadro=u0,v0,u1,v1 --saida=ARQ.jpg [--px=20] [--mapa] [--so-sat]
  python3 ferramentas/blender/casas_fotos.py horizonte <id> PASTA_SV SAIDA --panos=37,38 --de=0 --ate=120 --saida=ARQ.jpg [--alto=55]
  python3 ferramentas/blender/casas_fotos.py baixar <id> PASTA_SV SAIDA [--casas=19,20] [--zoom=4]
  python3 ferramentas/blender/casas_fotos.py medidas <id> PASTA_SV SAIDA [--casas=..] [--muro=-3.5]     (a planta e as elevações)
  python3 ferramentas/blender/casas_fotos.py chao    <id> PASTA_SV SAIDA [--casas=..]     (o chão retificado, pras partes 6 e 7)
  python3 ferramentas/blender/casas_fotos.py jogo   <id> PASTA_SV SAIDA SAIDA_JOGO [--casas=..] [--porta=8799] [--ficha=..]
        [--partes=1,2,...] [--antes=PASTA] [--por-folha=3] (a cena sem os nomes das ruas)

`baixar`: as casas vêm de arredores/<id>.casa_a_casa.json (o contorno e a parede da frente de cada uma) e, enquanto ele não
tem a casa, do mapa (osm + contornos) com a parede da foto do levantamento de antes (só a posição: nada da formação antiga).
`alinhar`: a posição que o Google dá do carro erra até uns 6 m. O chão que o panorama vê (as faixas, o meio-fio, a grama), posto de
cima, é comparado com o satélite em todos os deslocamentos de até 8 m; vale o que melhor encaixa, somado com os dos panoramas
vizinhos da mesma rua e do mesmo dia (o erro muda devagar ao longo da rua). Sai em PASTA_SV/desvios.json, e todos os comandos
daqui pra frente usam o carro no lugar certo.
`jogo`: põe a cena do jogo (vistas.js, com as partes pedidas) na mesma câmera de cada foto e monta a folha foto × jogo
(com --antes, a do meio é a de uma rodada anterior).

As fotos do Street View e do satélite (Google) ficam FORA do repositório: só na SAIDA, que é de trabalho. Os pedaços do
panorama já baixados ficam em PASTA_SV/pedacos (não gastam cota de novo). A conta da cota é a de streetview.py (SV_CONTADOR)."""
import io, json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from shapely.geometry import LineString, Point, Polygon

AQUI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(AQUI, '..', '..'))
EST = os.path.join(REPO, 'ferramentas', 'estadios')
ARR = os.path.join(EST, 'arredores')
sys.path.insert(0, AQUI)
import streetview as sv  # noqa: E402

if len(sys.argv) < 5: sys.exit(__doc__)
CMD, ID, PSV, SAIDA = sys.argv[1:5]
RESTO = [a for a in sys.argv[5:] if not a.startswith('--')]
OPT = dict((a[2:].split('=', 1) + [''])[:2] for a in sys.argv[5:] if a.startswith('--'))
SO = set(OPT['casas'].split(',')) if OPT.get('casas') else None
ZOOM = int(OPT.get('zoom') or 4)
F1 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
F2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)


def log(*a): print('[fotos]', *a, flush=True)


def carregar_mjs(caminho, expr):
    js = ("import(require('url').pathToFileURL(process.argv[1]).href).then(m => { process.stdout.write(JSON.stringify(%s)); })"
          ".catch(e => { console.error(e.message); process.exit(1); })" % expr)
    return json.loads(subprocess.run(['node', '-e', js, caminho], capture_output=True, text=True, check=True).stdout)


# ---- AS CASAS: o contorno e a parede da frente ----
OSM = carregar_mjs(os.path.join(ARR, ID + '.osm.mjs'), '{ norte: m.default.norte || 0, centro: m.default.centro, ruas: m.default.ruas, predios: m.default.predios.map(p => ({ pts: p.pts, tipo: p.tipo })) }')
sys.path.insert(0, EST)
try:
    import contornos
    PREDIOS = [p['pts'] for p in OSM['predios']] + [p['pts'] for p in contornos.carregar(__import__('pathlib').Path(ARR), ID)]
except Exception as e:
    log('sem contornos à mão:', e); PREDIOS = [p['pts'] for p in OSM['predios']]
TIPOS = [p['tipo'] for p in OSM['predios']] + ['house'] * (len(PREDIOS) - len(OSM['predios']))
NOVO = os.path.join(ARR, ID + '.casa_a_casa.json')
NOVAS = json.load(open(NOVO))['casas'] if os.path.exists(NOVO) else {}
ANTIGO = os.path.join(ARR, ID + '.casas.json')
ANTIGAS = json.load(open(ANTIGO))['predios'] if os.path.exists(ANTIGO) else {}
FA = os.path.join(ARR, ID + '.fachadas.json')
FRENTES_ANTIGAS = {k: v['frente'] for k, v in (json.load(open(FA)).get('casas', {}) if os.path.exists(FA) else {}).items() if v.get('frente')}
PERTO = os.path.join(ARR, ID + '.perto.mjs')
PEDACOS = carregar_mjs(PERTO, 'm.PEDACOS || []') if os.path.exists(PERTO) else []
NORTE = float(OSM['norte'])
SN, CS = math.sin(math.radians(NORTE)), math.cos(math.radians(NORTE))
Q = sv.Quadro(OSM['centro'][0], OSM['centro'][1], NORTE)
PANOS = json.load(open(os.path.join(PSV, 'panos.json'))); CHAVES = list(PANOS)
# (o carro no lugar certo: os desvios do `alinhar`)
DESVIOS = json.load(open(os.path.join(PSV, 'desvios.json'))) if os.path.exists(os.path.join(PSV, 'desvios.json')) and 'sem-desvio' not in OPT else {}
for _p, _d in DESVIOS.items(): _q = PANOS[_p]; _q['u0'], _q['v0'] = _q['u'], _q['v']; _q['u'] += _d['du']; _q['v'] += _d['dv']


def bussola(du, dv):
    e = SN * du - CS * dv; n = CS * du + SN * dv
    return math.degrees(math.atan2(e, n)) % 360


def casas():
    """{n: {'contorno': [[u,v]..], 'frente': [[u,v],[u,v]] | None}} — a do arquivo novo; senão, o contorno do mapa e a
    parede da foto do levantamento antigo"""
    out = {}
    chaves = set(NOVAS) | set(ANTIGAS)
    for k in sorted(chaves, key=lambda x: int(x)):
        nv = NOVAS.get(k, {})
        if nv.get('fora'): continue
        i = int(k); cont = nv.get('contorno') or (PREDIOS[i] if i < len(PREDIOS) else None)
        if not cont: continue
        fr = nv.get('frente') or FRENTES_ANTIGAS.get(k) or (ANTIGAS.get(k) or {}).get('frente')
        out[k] = {'contorno': cont, 'frente': fr, 'mapa': PREDIOS[i] if i < len(PREDIOS) else None}
    return out


def normal_da_frente(c):
    """a parede da frente e a normal dela pro lado da rua"""
    (ax, ay), (bx, by) = c['frente']; L = math.hypot(bx - ax, by - ay) or 1
    tx, ty = (bx - ax) / L, (by - ay) / L; mx, my = (ax + bx) / 2, (ay + by) / 2
    cx, cy = Polygon(c['contorno']).centroid.coords[0]; nx, ny = ty, -tx
    if nx * (mx - cx) + ny * (my - cy) < 0: nx, ny = -nx, -ny
    return mx, my, nx, ny, tx, ty, L


def frente_achada(c):
    """a casa sem parede da frente: a do contorno (de 3 m ou mais) que um panorama vê melhor de frente"""
    pts = [tuple(p) for p in c['contorno']]; melhor = None
    if Polygon(pts).exterior.is_ccw is False: pts = pts[::-1]
    for i in range(len(pts)):
        a, b = pts[i], pts[(i + 1) % len(pts)]
        if math.hypot(b[0] - a[0], b[1] - a[1]) < 3: continue
        cc = dict(c, frente=[list(a), list(b)]); r = escolher(cc, 0, 62)
        if r and (melhor is None or r[0] < melhor[0]): melhor = (r[0], cc['frente'])
    return melhor[1] if melhor else None


POLIS = [Polygon(p).buffer(0) for p in PREDIOS if len(p) >= 3]


def escolher(c, th0, th1, lado=0):
    """o panorama que vê a parede da frente entre th0 e th1 graus fora da perpendicular (lado −1: o da esquerda de quem olha
    da rua; 1: o da direita), sem outro prédio no meio; a menor nota ganha"""
    mx, my, nx, ny, tx, ty, L = normal_da_frente(c)
    eu = Polygon(c['contorno']).buffer(0)
    outros = [q for q in POLIS if q.intersection(eu).area < 0.5 * min(q.area, eu.area) and q.distance(Point(mx, my)) < 60]
    melhor = None
    for i, kp in enumerate(CHAVES):
        q = PANOS[kp]; wx, wy = q['u'] - mx, q['v'] - my; d = math.hypot(wx, wy); a = wx * nx + wy * ny
        if d < 3.5 or d > 45 or a < 1.5: continue
        th = math.degrees(math.acos(max(-1.0, min(1.0, a / d))))
        if not (th0 <= th <= th1): continue
        s = wx * tx + wy * ty                                 # (+: o panorama está pra ponta `b`; visto da rua, a direita é a ponta da esquerda → −t)
        direita = -s if (tx * ny - ty * nx) > 0 else s
        if lado and direita * lado < 0: continue
        if any(o.intersects(LineString([(q['u'], q['v']), (mx + nx * 0.6, my + ny * 0.6)])) for o in outros): continue
        alvo = 45 if lado else 0
        nota = abs(th - alvo) / 40 + abs(d - max(10, L * 0.9)) / 22
        if melhor is None or nota < melhor[0]: melhor = (nota, kp, d, th)
    return melhor


# ---- O PANORAMA DE PERTO: só os pedaços que a vista usa, guardados em PASTA_SV/pedacos ----
_SES = {}


def sessao(t):
    if t not in _SES: _SES[t] = sv.sessao(t)
    return _SES[t]


def meta_de(pid):
    arq = os.path.join(PSV, 'pedacos', pid + '.json')
    if os.path.exists(arq): return json.load(open(arq))
    m = sv.pedir('streetview/metadata?session=%s&panoId=%s' % (sessao('streetview'), pid))
    os.makedirs(os.path.dirname(arq), exist_ok=True)
    json.dump({k: m[k] for k in ('imageWidth', 'imageHeight', 'heading', 'tilt', 'roll') if k in m}, open(arq, 'w'))
    return m


def pedaco(pid, z, x, y):
    arq = os.path.join(PSV, 'pedacos', '%s_%d_%d_%d.jpg' % (pid, z, x, y))
    if os.path.exists(arq): return Image.open(arq).convert('RGB')
    sv.gastar(1)
    b = sv.pedir('streetview/tiles/%d/%d/%d?session=%s&panoId=%s' % (z, x, y, sessao('streetview'), pid), bruto=True)
    open(arq, 'wb').write(b)
    return Image.open(io.BytesIO(b)).convert('RGB')


def amostrar(pid, rumos, incls, z=ZOOM):
    """a cor do panorama em cada direção (rumo em graus de bússola, inclinação em radianos), só com os pedaços que usa"""
    m = meta_de(pid); zmax = math.ceil(math.log2(m['imageWidth'] / 512) - 1e-9); z = min(z, zmax)
    WP = m['imageWidth'] >> (zmax - z); HP = m['imageHeight'] >> (zmax - z); nx, ny = math.ceil(WP / 512), math.ceil(HP / 512)
    U = ((rumos - m['heading'] + 180) / 360) * WP; V = (0.5 - incls / math.pi) * HP
    H, W = U.shape; ref = U[H // 2, W // 2]; U = ref + ((U - ref + WP / 2) % WP) - WP / 2      # (sem quebra na volta)
    x0 = np.floor(U).astype(int); y0 = np.clip(np.floor(V).astype(int), 0, HP - 2); fx = (U - x0)[..., None]; fy = np.clip(V - y0, 0, 1)[..., None]
    cel = lambda xx, yy: ((xx % WP) // 512, yy // 512)
    falta = set()
    for dx in (0, 1):
        for dy in (0, 1):
            c, r = cel(x0 + dx, y0 + dy); falta |= set(zip(c.ravel().tolist(), r.ravel().tolist()))
    T = {}
    for (c, r) in falta:
        t = np.zeros((512, 512, 3), np.float32); im = np.asarray(pedaco(pid, z, c, r), np.float32); t[:im.shape[0], :im.shape[1]] = im[:512, :512]; T[(c, r)] = t
    def cor(xx, yy):
        xx = xx % WP; c, r = xx // 512, yy // 512; out = np.zeros(xx.shape + (3,), np.float32)
        for (ci, ri), t in T.items():
            M = (c == ci) & (r == ri)
            if M.any(): out[M] = t[yy[M] % 512, xx[M] % 512]
        return out
    im = (cor(x0, y0) * (1 - fx) + cor(x0 + 1, y0) * fx) * (1 - fy) + (cor(x0, y0 + 1) * (1 - fx) + cor(x0 + 1, y0 + 1) * fx) * fy
    return Image.fromarray(np.clip(im, 0, 255).astype(np.uint8))


def vista_de(pid, rumo, incl, fov, W, H, z=ZOOM):
    """a vista de câmera comum no panorama"""
    f = (W / 2) / math.tan(math.radians(fov) / 2)
    xs, ys = np.meshgrid(np.arange(W) - W / 2 + 0.5, np.arange(H) - H / 2 + 0.5)
    a, p = math.radians(rumo), math.radians(incl)
    dz = f * math.cos(p) - ys * math.sin(p); dy = f * math.sin(p) - ys * math.cos(p); dx = xs
    return amostrar(pid, np.degrees(np.arctan2(dx, dz) + a), np.arctan2(dy, np.hypot(dx, dz)), z)


# ---- O SATÉLITE DE PERTO (z21), reprojetado no quadro da ficha ----
def tile_sat(z, x, y):
    arq = os.path.join(PSV, 'pedacos', 'sat_%d_%d_%d.jpg' % (z, x, y))
    if not os.path.exists(arq):
        b = sv.pedir('2dtiles/%d/%d/%d?session=%s' % (z, x, y, sessao('satellite')), bruto=True)
        os.makedirs(os.path.dirname(arq), exist_ok=True); open(arq, 'wb').write(b)
    return Image.open(arq).convert('RGB')


def de_cima(cu, cv, meio, px=900, z=21):
    """o quadro de ±meio m em volta de (cu, cv), v pra cima, px × px"""
    for zz in (z, 20, 19):
        try:
            N = 2 ** zz; xs, ys = np.meshgrid(np.arange(px), np.arange(px)); s = 2 * meio / px
            u = cu - meio + xs * s; v = cv + meio - ys * s
            e = Q.sn * u - Q.cs * v; n = Q.cs * u + Q.sn * v
            lat = Q.lat0 + n / 111320.0; lon = Q.lon0 + e / Q.kx
            X = (lon + 180) / 360 * N * 256; Y = (1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / np.pi) / 2 * N * 256
            x0, x1, y0, y1 = int(X.min() // 256), int(X.max() // 256), int(Y.min() // 256), int(Y.max() // 256)
            M = Image.new('RGB', ((x1 - x0 + 1) * 256, (y1 - y0 + 1) * 256))
            for ty in range(y0, y1 + 1):
                for tx in range(x0, x1 + 1): M.paste(tile_sat(zz, tx, ty).resize((256, 256)), ((tx - x0) * 256, (ty - y0) * 256))
            A = np.asarray(M); return Image.fromarray(A[np.clip((Y - y0 * 256).astype(int), 0, A.shape[0] - 1), np.clip((X - x0 * 256).astype(int), 0, A.shape[1] - 1)]), zz
        except Exception as e2:
            log('satélite z%d: %s' % (zz, e2))
    return Image.new('RGB', (px, px), (60, 60, 60)), 0


def quadro_da_frente(c):
    """o quadro da planta: a origem na ponta esquerda da parede da frente (vista da rua), x pra direita, y pro fundo"""
    mx, my, nx, ny, tx, ty, L = normal_da_frente(c); (ax, ay), (bx, by) = c['frente']
    # (a direita de quem olha da rua: a normal de fora girada — x cresce de onde (ty, −tx) = normal)
    if ty * nx - tx * ny < 0: ax, ay, bx, by, tx, ty = bx, by, ax, ay, -tx, -ty
    return (ax, ay), (tx, ty), (-nx, -ny), L


def planta(k, c, P):
    """de cima, com a rua embaixo e a régua em metros da planta da casa (x da ponta esquerda da frente, y pro fundo)"""
    (ax, ay), (tx, ty), (fx, fy), L = quadro_da_frente(c); loc = lambda u, v: ((u - ax) * tx + (v - ay) * ty, (u - ax) * fx + (v - ay) * fy)
    pts = [loc(*p) for p in c['contorno']]; x0 = min(p[0] for p in pts) - 5; x1 = max(p[0] for p in pts) + 5; y0 = min(p[1] for p in pts) - 11; y1 = max(p[1] for p in pts) + 5
    e = 26 if max(x1 - x0, y1 - y0) < 48 else 14; W, H = int((x1 - x0) * e), int((y1 - y0) * e)
    X, Y = np.meshgrid(x0 + (np.arange(W) + 0.5) / e, y1 - (np.arange(H) + 0.5) / e)
    u = ax + tx * X + fx * Y; v = ay + ty * X + fy * Y; im, zz = sat_em(u, v)
    im = im.resize((W, H)); d0 = ImageDraw.Draw(im); px = lambda x, y: ((x - x0) * e, (y1 - y) * e)
    for g in range(math.ceil(x0), math.floor(x1) + 1):
        d0.line([px(g, y0), px(g, y1)], fill=(255, 255, 255) if g % 5 == 0 else (150, 150, 150), width=2 if g % 5 == 0 else 1)
        if g % 5 == 0: d0.text((px(g, 0)[0] + 3, H - 18), str(g), fill=(255, 240, 90), font=F1)
    for g in range(math.ceil(y0), math.floor(y1) + 1):
        d0.line([px(x0, g), px(x1, g)], fill=(255, 255, 255) if g % 5 == 0 else (150, 150, 150), width=2 if g % 5 == 0 else 1)
        if g % 5 == 0: d0.text((3, px(0, g)[1] - 20), str(g), fill=(255, 240, 90), font=F1)
    d0.line([px(*p) for p in pts + [pts[0]]], fill=(255, 220, 0), width=2); d0.line([px(0, 0), px(L, 0)], fill=(255, 40, 40), width=4)
    d0.text((8, 6), 'casa %s · planta (m) · rua embaixo · z%d' % (k, zz), fill=(120, 255, 140), font=F1)
    im.save(os.path.join(P, 'planta.jpg'), quality=90)


def sat_em(u, v, z=21):
    for zz in (z, 20, 19):
        try:
            N = 2 ** zz; e = Q.sn * u - Q.cs * v; n = Q.cs * u + Q.sn * v
            lat = Q.lat0 + n / 111320.0; lon = Q.lon0 + e / Q.kx
            X = (lon + 180) / 360 * N * 256; Y = (1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / np.pi) / 2 * N * 256
            x0, x1, y0, y1 = int(X.min() // 256), int(X.max() // 256), int(Y.min() // 256), int(Y.max() // 256)
            M = Image.new('RGB', ((x1 - x0 + 1) * 256, (y1 - y0 + 1) * 256))
            for ty in range(y0, y1 + 1):
                for tx in range(x0, x1 + 1): M.paste(tile_sat(zz, tx, ty).resize((256, 256)), ((tx - x0) * 256, (ty - y0) * 256))
            A = np.asarray(M).astype(np.float32); xx = np.clip(X - x0 * 256, 0, A.shape[1] - 2); yy = np.clip(Y - y0 * 256, 0, A.shape[0] - 2)
            i, j = np.floor(xx).astype(int), np.floor(yy).astype(int); fx, fy = (xx - i)[..., None], (yy - j)[..., None]
            B = (A[j, i] * (1 - fx) + A[j, i + 1] * fx) * (1 - fy) + (A[j + 1, i] * (1 - fx) + A[j + 1, i + 1] * fx) * fy
            return Image.fromarray(np.clip(B, 0, 255).astype(np.uint8)), zz
        except Exception as e2:
            log('satélite z%d: %s' % (zz, e2))
    return Image.new('RGB', (u.shape[1], u.shape[0]), (60, 60, 60)), 0


def rua_a_frente(c):
    """quantos metros da parede da frente até a beira do asfalto da rua do mapa em frente"""
    mx, my, nx, ny, tx, ty, L = normal_da_frente(c); m = None
    for r in OSM['ruas']:
        if r['tipo'] in ('footway', 'steps', 'path', 'service', 'cycleway'): continue
        ls = LineString(r['pts']); hit = ls.intersection(LineString([(mx, my), (mx + nx * 60, my + ny * 60)]))
        if hit.is_empty: continue
        d = hit.distance(Point(mx, my)) - r['larg'] / 2
        if m is None or d < m: m = d
    return m


def elevacao(k, c, P, q, pid, y, nome, zoom=4):
    """a fachada retificada no plano y da planta (y < 0: na frente da parede — o muro, na beira da calçada), com a régua em
    metros: x da ponta esquerda da frente, z do chão. A câmera do Street View fica a 2,5 m"""
    (ax, ay), (tx, ty), (fx, fy), L = quadro_da_frente(c); pts = [((u - ax) * tx + (v - ay) * ty) for u, v in c['contorno']]
    x0, x1 = min(min(pts), 0) - 4, max(max(pts), L) + 4; z0, z1 = -1.2, 9.6; e = 60 if x1 - x0 < 26 else 40; W, H = int((x1 - x0) * e), int((z1 - z0) * e)
    X, Z = np.meshgrid(x0 + (np.arange(W) + 0.5) / e, z1 - (np.arange(H) + 0.5) / e)
    u = ax + tx * X + fx * y - q['u']; v = ay + ty * X + fy * y - q['v']; dh = np.hypot(u, v)
    e_ = SN * u - CS * v; n_ = CS * u + SN * v
    im = amostrar(pid, np.degrees(np.arctan2(e_, n_)), np.arctan2(Z - 2.5, dh), zoom); d0 = ImageDraw.Draw(im); px = lambda x, z: ((x - x0) * e, (z1 - z) * e)
    for g in range(math.ceil(x0), math.floor(x1) + 1):
        d0.line([px(g, z0), px(g, z1)], fill=(255, 255, 0) if g % 5 == 0 else (190, 190, 190), width=2 if g % 5 == 0 else 1); d0.text((px(g, 0)[0] + 2, H - 20), str(g), fill=(255, 240, 90), font=F2)
    for g in range(math.ceil(z0), math.floor(z1) + 1):
        d0.line([px(x0, g), px(x1, g)], fill=(255, 60, 60) if g == 0 else (190, 190, 190), width=2 if g == 0 else 1); d0.text((3, px(0, g)[1] - 18), str(g), fill=(255, 240, 90), font=F2)
    d0.line([px(0, 0), px(0, z1)], fill=(80, 255, 80), width=2); d0.line([px(L, 0), px(L, z1)], fill=(80, 255, 80), width=2)
    d0.text((60, 6), 'casa %s · fachada retificada no plano y = %.1f m · panorama a %.0f m' % (k, y, float(dh.min())), fill=(120, 255, 140), font=F1)
    im.save(os.path.join(P, nome + '.jpg'), quality=90)


def chao(k, c, P, q, pid, nome, zoom=4, e=56):
    """o chão (z = 0) visto de cima, com a rua embaixo, no quadro da planta: cada ponto do chão pega a cor do panorama na direção
    dele. O que é alto (o carro, o muro, a planta) sai esticado pra longe da câmera; o pé dele, não. O que está mais alto que a
    rua (a calçada, uns 15 cm) sai uns 6% mais longe"""
    (ax, ay), (tx, ty), (fx, fy), L = quadro_da_frente(c); xc = (q['u'] - ax) * tx + (q['v'] - ay) * ty; yc = (q['u'] - ax) * fx + (q['v'] - ay) * fy
    x0, x1 = -4.0, L + 4.0; y0, y1 = max(yc - 1.5, -26.0), 1.5
    if x1 - x0 > 34: e = 36
    W, H = int((x1 - x0) * e), int((y1 - y0) * e); X, Y = np.meshgrid(x0 + (np.arange(W) + 0.5) / e, y1 - (np.arange(H) + 0.5) / e)
    u = ax + tx * X + fx * Y - q['u']; v = ay + ty * X + fy * Y - q['v']; dh = np.maximum(np.hypot(u, v), 0.05); e_ = SN * u - CS * v; n_ = CS * u + SN * v
    im = amostrar(pid, np.degrees(np.arctan2(e_, n_)), np.arctan2(-2.5, dh), zoom); d0 = ImageDraw.Draw(im); px = lambda x, y: ((x - x0) * e, (y1 - y) * e)
    for g in range(math.ceil(x0), math.floor(x1) + 1):
        d0.line([px(g, y0), px(g, y1)], fill=(255, 255, 0) if g % 5 == 0 else (200, 200, 200), width=1); d0.text((px(g, 0)[0] + 2, H - 18), str(g), fill=(255, 240, 90), font=F2, stroke_width=1, stroke_fill=(0, 0, 0))
    for g in range(math.ceil(y0), math.floor(y1) + 1):
        d0.line([px(x0, g), px(x1, g)], fill=(255, 60, 60) if g == 0 else (255, 255, 0) if g % 5 == 0 else (200, 200, 200), width=1); d0.text((3, px(0, g)[1] - 17), str(g), fill=(255, 240, 90), font=F2, stroke_width=1, stroke_fill=(0, 0, 0))
    d0.ellipse([px(xc - 0.3, yc + 0.3), px(xc + 0.3, yc - 0.3)], outline=(255, 60, 255), width=3)
    d0.text((60, 6), 'casa %s · o chão retificado (rua embaixo) · a câmera em x %.1f, y %.1f' % (k, xc, yc), fill=(120, 255, 140), font=F1, stroke_width=2, stroke_fill=(0, 0, 0))
    im.save(os.path.join(P, nome + '.jpg'), quality=90)


def chaos():
    for k, c in casas().items():
        if SO and k not in SO: continue
        P = os.path.join(SAIDA, k); a = os.path.join(P, 'info.json')
        if not os.path.exists(a): continue
        info = json.load(open(a)); c['frente'] = c.get('frente') or info.get('frente'); fr = info['fotos'].get('frente')
        if not c['frente'] or not fr: continue
        ch = lambda f: f.get('chave') or CHAVES[f['pano'] - 1]; pid = ch(fr); chao(k, c, P, PANOS[pid], pid, 'chao'); feito = ['frente']
        for n in ('esq', 'dir'):
            f = info['fotos'].get(n)
            if f and ch(f) != pid and f.get('dist', 99) < 24: chao(k, c, P, PANOS[ch(f)], ch(f), 'chao_lado'); feito.append(n); break
        log('casa %s: chão de %s' % (k, ' e '.join(feito)))
    log('cota do dia: %d' % sv.gastar(0))


def _alisa(a, s):
    """o borrão gaussiano separável (sem depender de mais nada)"""
    r = int(3 * s) + 1; k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    p = np.pad(a, r, mode='edge'); p = np.apply_along_axis(lambda x: np.convolve(x, k, 'valid'), 0, p); return np.apply_along_axis(lambda x: np.convolve(x, k, 'valid'), 1, p)


PASSO, BUSCA = 0.16, 7.0


def _rumo_da_rua(q):
    """a direção da rua do mapa mais perto do panorama"""
    P = np.array([q['u'], q['v']], float); m = None
    for r in OSM['ruas']:
        if r['tipo'] in ('footway', 'steps', 'path', 'service', 'cycleway'): continue
        for a, b in zip(r['pts'][:-1], r['pts'][1:]):
            a = np.array(a, float); d = np.array(b, float) - a; L2 = float(d @ d) or 1e-9; t = max(0.0, min(1.0, float((P - a) @ d) / L2)); x = float(np.hypot(*(P - (a + t * d))))
            if m is None or x < m[0]: m = (x, d / math.sqrt(L2))
    return m[1] if m else np.array([1.0, 0.0])


def encaixe(q, pid, raio=14.0):
    """quanto o chão do panorama se parece com o satélite em cada deslocamento (du, dv) de ± BUSCA: a correlação com máscara do
    desenho do chão sem a luz (a claridade menos a média em volta, pela variação dali: as faixas pintadas, o meio-fio, a calçada
    clara). A média de duas: só o asfalto em volta do carro (5 m pra cada lado) e a rua com as calçadas (9 m), que tem mais
    coisa pra encaixar mas também os carros parados"""
    p = PASSO; n = int(round(raio / p)); b = int(round(BUSCA / p)); xs = np.arange(-n, n + 1) * p; U, V = np.meshgrid(xs, -xs); D = np.hypot(U, V); t = _rumo_da_rua(q); lado = np.abs(-U * t[1] + V * t[0])
    e_ = SN * U - CS * V; n_ = CS * U + SN * V; im = np.asarray(amostrar(pid, np.degrees(np.arctan2(e_, n_)), np.arctan2(-2.5, np.maximum(D, 0.05)), 3), np.float32)
    N2 = n + b; x2 = np.arange(-N2, N2 + 1) * p; U2, V2 = np.meshgrid(x2, -x2); sat = np.asarray(sat_em(U2 + q['u'], V2 + q['v'])[0], np.float32); cz = np.array([.3, .59, .11], np.float32)
    H = 2 ** math.ceil(math.log2(2 * N2 + 1 + 2 * n + 1)); F = lambda a: np.fft.rfft2(a, (H, H)); G = lambda a: np.fft.irfft2(a, (H, H))[2 * n:2 * N2 + 1, 2 * n:2 * N2 + 1]; fl = lambda a: a[::-1, ::-1]; tot = 0
    for lat, larg in ((5.0, 1.3), (9.0, 2.0)):
        R = []
        for x in (im @ cz, sat @ cz): z = _alisa(x, 0.18 / p); d = z - _alisa(z, larg / p); R.append(np.clip(d / (np.sqrt(_alisa(d * d, 2.0 / p)) + 4.0), -2.5, 2.5))
        M = ((D > 2.6) & (D < raio) & (lado < lat)).astype(np.float32); A = R[0] * M; B = R[1]; k = M.sum(); fm, fa, fb, fb2 = F(fl(M)), F(fl(A)), F(B), F(B * B)
        sb, sb2, sab, sa, sa2 = G(fb * fm), G(fb2 * fm), G(fb * fa), A.sum(), (A * A).sum(); tot = tot + 0.5 * (sab - sa * sb / k) / np.sqrt(np.maximum((sa2 - sa * sa / k) * (sb2 - sb * sb / k), 1e-6))
    return _alisa(tot, 1.6)


def _desenho(im, larg):
    z = _alisa(np.asarray(im, np.float32) @ np.array([.3, .59, .11], np.float32), 0.18 / PASSO); d = z - _alisa(z, larg / PASSO); return np.clip(d / (np.sqrt(_alisa(d * d, 2.0 / PASSO)) + 4.0), -2.5, 2.5)


def vizinhos(a, b, ua, ub, alcance=3.0):
    """quanto o chão de um panorama se parece com o do vizinho, no pedaço que os dois veem, em cada diferença de desvio (d_b − d_a)
    de até `alcance`: as duas fotos são do mesmo dia, com a mesma tinta no chão; é a prova mais fina de todas. Devolve o mapa"""
    p = PASSO; mx, my = (ua[0] + ub[0]) / 2, (ua[1] + ub[1]) / 2; r = 8.0; n = int(round(r / p)); k = int(round(alcance / p)); xs = np.arange(-n - k, n + k + 1) * p; U, V = np.meshgrid(xs + mx, -xs + my)
    R = []
    for pid, (u, v) in ((a, ua), (b, ub)):
        du, dv = U - u, V - v; D = np.hypot(du, dv); im = amostrar(pid, np.degrees(np.arctan2(SN * du - CS * dv, CS * du + SN * dv)), np.arctan2(-2.5, np.maximum(D, 0.05)), 3); R.append((_desenho(im, 1.6), (D > 2.6) & (D < 15.5)))
    # (o de `a` fica parado, o de `b` anda: só vale onde os dois veem o chão)
    (A, MA), (B, MB) = R; H = 2 ** math.ceil(math.log2(2 * A.shape[0])); F = lambda x: np.fft.rfft2(x.astype(np.float32), (H, H)); G = lambda x: np.fft.irfft2(x, (H, H)); c = lambda x, y: np.roll(G(np.conj(F(x)) * F(y)), (k, k), (0, 1))[:2 * k + 1, :2 * k + 1]
    A = A * MA; B = B * MB; N = np.maximum(c(MA, MB), 1.0); sab, sa, sb, sa2, sb2 = c(A, B), c(A, MB), c(MA, B), c(A * A, MB), c(MA, B * B)
    m = (sab - sa * sb / N) / np.sqrt(np.maximum((sa2 - sa * sa / N) * (sb2 - sb * sb / N), 1e-6)); m[N < 0.25 * N.max()] = 0; m *= np.sqrt(N / N.max())
    # (o deslocamento que alinha: a peça vista em x por `a` e em x + s por `b` pede d_b − d_a = −s)
    return _alisa(m[::-1, ::-1], 1.2)


def _picos(m, K=14):
    g = np.arange(-(m.shape[0] // 2), m.shape[0] // 2 + 1) * PASSO; m = m.copy(); X, Y = np.meshgrid(g, -g); out = []
    for _ in range(K):
        j, i = np.unravel_index(int(m.argmax()), m.shape); out.append((float(X[j, i]), float(Y[j, i]), float(m[j, i]))); m[np.hypot(X - X[j, i], Y - Y[j, i]) < 0.9] = -9
    return out


def alinhar():
    """o desvio de cada panorama usado nas casas (ou a até --perto m de uma), em metros no quadro da ficha"""
    perto = float(OPT.get('perto') or 0); usados = set()
    for k in os.listdir(SAIDA) if os.path.isdir(SAIDA) else []:
        a = os.path.join(SAIDA, k, 'info.json')
        if os.path.exists(a): usados |= {f.get('chave') or CHAVES[f['pano'] - 1] for f in json.load(open(a)).get('fotos', {}).values()}
    if not usados or perto:
        fr = [c['frente'] for c in casas().values() if c.get('frente')]
        for pid, q in PANOS.items():
            if any(LineString(f).distance(Point(q['u'], q['v'])) < 22 for f in fr): usados.add(pid)
    base = {p: (q.get('u0', q['u']), q.get('v0', q['v'])) for p, q in PANOS.items()}; C = {}; MAPA = {}; fixo = {}
    for x in (OPT.get('fixo') or '').split(';'):
        if ':' in x: n, d = x.split(':'); fixo[CHAVES[int(n) - 1]] = tuple(float(y) for y in d.split(','))      # (--fixo="6:-1.9,0.2;7:-3,1": o que os olhos acertaram)
    for pid in sorted(usados):
        if pid in fixo: C[pid] = [(*fixo[pid], 1.0)]; continue
        try: MAPA[pid] = encaixe(dict(PANOS[pid], u=base[pid][0], v=base[pid][1]), pid); C[pid] = _picos(MAPA[pid], 18)
        except Exception as e: log('panorama %d: %s' % (CHAVES.index(pid) + 1, e))
    # a corrente: cada panorama ligado ao vizinho mais perto do mesmo dia (a árvore de menor caminho), e o conjunto de picos que mais
    # encaixa sem pular de um pro outro (o erro anda uns 3 cm por metro)
    ids = list(C); dist = lambda a, b: math.hypot(base[a][0] - base[b][0], base[a][1] - base[b][1]); fora = set(ids); out = {}
    so = {p: [x[2] - 0.012 * max(0.0, math.hypot(x[0], x[1]) - 3) for x in C[p]] for p in ids}; PAR = {}
    def par(a, b):
        if (a, b) not in PAR:
            if (b, a) in PAR: PAR[(a, b)] = PAR[(b, a)][::-1, ::-1]
            else:
                try: PAR[(a, b)] = vizinhos(a, b, base[a], base[b])
                except Exception as e: log('par: %s' % e); PAR[(a, b)] = np.zeros((39, 39))
        return PAR[(a, b)]
    def lig(a, i, b, j):
        x, y = C[b][j][0] - C[a][i][0], C[b][j][1] - C[a][i][1]; liso = -0.05 * min(12.0, (math.hypot(x, y) / (0.35 + 0.03 * dist(a, b))) ** 2)
        if dist(a, b) > 27: return liso
        m = par(a, b); k = m.shape[0] // 2; c, r = k + x / PASSO, k - y / PASSO; ci, ri = int(round(c)), int(round(r))
        return liso + (0.9 * float(m[max(0, ri - 1):ri + 2, max(0, ci - 1):ci + 2].max()) if 0 <= ci <= 2 * k and 0 <= ri <= 2 * k else 0.0)
    while fora:
        r = min(fora, key=ids.index); fora.discard(r); arv = {r: []}; ordem = [r]
        while True:
            m = min(((dist(a, b), a, b) for a in arv for b in fora if PANOS[a].get('data') == PANOS[b].get('data')), default=None)
            if not m or m[0] > 50: break
            arv[m[1]].append(m[2]); arv[m[2]] = []; ordem.append(m[2]); fora.discard(m[2])
        T, volta = {}, {}
        for p in reversed(ordem):
            T[p] = list(so[p])
            for f in arv[p]:
                for i in range(len(C[p])): j = max(range(len(C[f])), key=lambda j: T[f][j] + lig(p, i, f, j)); T[p][i] += T[f][j] + lig(p, i, f, j); volta[(p, i, f)] = j
        i = max(range(len(C[r])), key=lambda i: T[r][i]); pilha = [(r, i)]
        while pilha:
            p, i = pilha.pop(); out[p] = {'du': round(C[p][i][0], 2), 'dv': round(C[p][i][1], 2), 'nota': round(C[p][i][2], 3), 'pico': i + 1}; pilha += [(f, volta[(p, i, f)]) for f in arv[p]]
    # o acerto fino: o melhor lugar perto do pico escolhido, somando o satélite e o encaixe com os vizinhos (3 voltas)
    for _ in range(3 if 'sem-fino' not in OPT else 0):
        for p in ids:
            if p in fixo: continue
            m = MAPA[p]; k = m.shape[0] // 2; melhor = None
            for dy in range(-9, 10):
                for dx in range(-9, 10):
                    x, y = out[p]['du'] + dx * PASSO, out[p]['dv'] + dy * PASSO; c, r = int(round(k + x / PASSO)), int(round(k - y / PASSO))
                    if not (0 <= c < m.shape[1] and 0 <= r < m.shape[0]): continue
                    t = float(m[r, c])
                    for f in ids:
                        if f == p or PANOS[f].get('data') != PANOS[p].get('data') or dist(p, f) > 27: continue
                        z = par(p, f); kk = z.shape[0] // 2; c2, r2 = int(round(kk + (out[f]['du'] - x) / PASSO)), int(round(kk - (out[f]['dv'] - y) / PASSO)); t += (1.2 * float(z[r2, c2]) if 0 <= c2 <= 2 * kk and 0 <= r2 <= 2 * kk else 0) - 0.05 * min(12.0, ((out[f]['du'] - x) ** 2 + (out[f]['dv'] - y) ** 2) / (0.35 + 0.03 * dist(p, f)) ** 2)
                    if melhor is None or t > melhor[0]: melhor = (t, x, y)
            out[p].update(du=round(melhor[1], 2), dv=round(melhor[2], 2))
    for p in sorted(out, key=CHAVES.index): q = PANOS[p]; log('panorama %3d (%s, %s) em %.0f, %.0f: %+.1f, %+.1f · nota %.2f, o %dº pico' % (CHAVES.index(p) + 1, q.get('rua'), q.get('data'), *base[p], out[p]['du'], out[p]['dv'], out[p]['nota'], out[p]['pico']))
    json.dump(out, open(os.path.join(PSV, OPT.get('saida') or 'desvios.json'), 'w'), indent=0); log('%d panoramas · cota do dia: %d' % (len(out), sv.gastar(0)))


def mosaico():
    """o chão do bairro visto de cima: em cada ponto, o panorama mais perto (até 12 m; fora disso, o satélite), com a régua do
    quadro da ficha. É daqui que saem o meio-fio, o canteiro, as faixas pintadas, o desenho da calçada, as tampas, os bueiros e
    o pé de cada poste e árvore, tudo no lugar certo"""
    u0, v0, u1, v1 = map(float, OPT['quadro'].split(',')); e = float(OPT.get('px') or 20); W, H = int((u1 - u0) * e), int((v1 - v0) * e)
    U, V = np.meshgrid(u0 + (np.arange(W) + 0.5) / e, v1 - (np.arange(H) + 0.5) / e); im = np.asarray(sat_em(U, V)[0], np.float32).copy(); perto = np.full(U.shape, 12.0 if 'so-sat' not in OPT else 0.0); quem = np.zeros(U.shape, int)
    PS = [(i + 1, p, q) for i, (p, q) in enumerate(PANOS.items()) if p in DESVIOS and u0 - 12 < q['u'] < u1 + 12 and v0 - 12 < q['v'] < v1 + 12]
    for n, p, q in PS:
        # (o que está bem debaixo do carro sai borrado: um pouco de desconto pro vizinho cobrir)
        d = np.hypot(U - q['u'], V - q['v']); d2 = np.where(d < 2.2, 9.0 + (2.2 - d), d); m = d2 < perto; perto[m] = d2[m]; quem[m] = n
    for n, p, q in PS:
        m = quem == n
        if not m.any(): continue
        js, is_ = np.nonzero(m); j0, j1, i0, i1 = js.min(), js.max() + 1, is_.min(), is_.max() + 1; du, dv = U[j0:j1, i0:i1] - q['u'], V[j0:j1, i0:i1] - q['v']
        g = np.asarray(amostrar(p, np.degrees(np.arctan2(SN * du - CS * dv, CS * du + SN * dv)), np.arctan2(-2.5, np.maximum(np.hypot(du, dv), 0.05)), 4 if e > 12 else 3), np.float32); mm = m[j0:j1, i0:i1]; im[j0:j1, i0:i1][mm] = g[mm]
    im = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)); d0 = ImageDraw.Draw(im); px = lambda p: ((p[0] - u0) * e, (v1 - p[1]) * e); passo = 1 if e >= 25 else 5 if e >= 8 else 10
    for t in range(math.ceil(u0 / passo) * passo, int(u1) + 1, passo): x = (t - u0) * e; c5 = t % 5 == 0; d0.line([(x, 0), (x, H)], fill=(255, 255, 0) if c5 else (170, 170, 170), width=1); (c5 or e > 40) and d0.text((x + 2, 2), str(t), fill=(255, 240, 90), font=F1 if c5 else F2, stroke_width=1, stroke_fill=(0, 0, 0))
    for t in range(math.ceil(v0 / passo) * passo, int(v1) + 1, passo): y = (v1 - t) * e; c5 = t % 5 == 0; d0.line([(0, y), (W, y)], fill=(255, 255, 0) if c5 else (170, 170, 170), width=1); (c5 or e > 40) and d0.text((2, y + 2), str(t), fill=(255, 240, 90), font=F1 if c5 else F2, stroke_width=1, stroke_fill=(0, 0, 0))
    if 'mapa' in OPT:
        from shapely.ops import unary_union
        RR = [r for r in OSM['ruas'] if r['tipo'] not in ('footway', 'steps', 'path', 'service', 'cycleway')]; VI = unary_union([LineString(r['pts']).buffer(r['larg'] / 2) for r in RR])
        for q in (VI.geoms if hasattr(VI, 'geoms') else [VI]):
            for a in [q.exterior] + list(q.interiors): d0.line([px(p) for p in a.coords], fill=(255, 40, 40), width=2)
        for k, c in casas().items(): d0.line([px(p) for p in c['contorno'] + [c['contorno'][0]]], fill=(80, 255, 120), width=1); cx, cy = Polygon(c['contorno']).centroid.coords[0]; d0.text(px((cx, cy)), k, fill=(120, 255, 140), font=F1, stroke_width=2, stroke_fill=(0, 0, 0))
    for n, p, q in PS: x, y = px((q['u'], q['v'])); d0.ellipse([x - 5, y - 5, x + 5, y + 5], outline=(255, 60, 255), width=2); d0.text((x + 7, y - 8), str(n), fill=(255, 120, 255), font=F1, stroke_width=1, stroke_fill=(0, 0, 0))
    im.save(OPT['saida'], quality=90); log('%s: %d × %d, %d panoramas' % (OPT['saida'], W, H, len(PS)))


def horizonte():
    """a faixa do horizonte de cada panorama pedido (o número dele no mosaico), com a régua da direção no quadro da ficha (0 = +u,
    90 = +v, em graus) e da altura (graus acima do olho, a 2,5 m do chão): dois panoramas que veem a mesma quina dizem onde ela
    está (a linha que sai de cada carro), e a altura sai da distância. É assim que se põem os prédios altos, que o satélite
    mostra inclinados"""
    a0, a1 = float(OPT.get('de') or 0), float(OPT.get('ate') or 360); alto = float(OPT.get('alto') or 55); e = 1600 / (a1 - a0); L = []
    for n in OPT['panos'].split(','):
        pid = CHAVES[int(n) - 1]; q = PANOS[pid]; W, H = 1600, int((alto + 14) * e); A, B = np.meshgrid(a1 - (np.arange(W) + 0.5) / e, alto - (np.arange(H) + 0.5) / e); r = np.radians(A); du, dv = np.cos(r), np.sin(r)
        im = amostrar(pid, np.degrees(np.arctan2(SN * du - CS * dv, CS * du + SN * dv)), np.radians(B), 3 if e < 14 else 4); d0 = ImageDraw.Draw(im)
        for t in range(math.ceil(a0), int(a1) + 1): x = (a1 - t) * e; c5 = t % 5 == 0; (c5 or e > 12) and d0.line([(x, 0 if c5 else H - 10), (x, H)], fill=(255, 255, 0) if c5 else (200, 200, 200), width=1); c5 and d0.text((x + 2, 2), str(t), fill=(255, 240, 90), font=F1, stroke_width=2, stroke_fill=(0, 0, 0))
        for t in range(-10, int(alto) + 1, 5): y = (alto - t) * e; d0.line([(0, y), (W, y)], fill=(255, 60, 60) if t == 0 else (190, 190, 190), width=1); d0.text((2, y - 17), str(t), fill=(255, 240, 90), font=F2, stroke_width=1, stroke_fill=(0, 0, 0))
        d0.text((60, 24), 'panorama %s em u %.1f, v %.1f (%s)' % (n, q['u'], q['v'], q.get('data')), fill=(120, 255, 140), font=F1, stroke_width=2, stroke_fill=(0, 0, 0)); L.append(im)
    o = Image.new('RGB', (1600, sum(i.height + 6 for i in L))); y = 0
    for i in L: o.paste(i, (0, y)); y += i.height + 6
    o.save(OPT['saida'], quality=88); log('%s: %d panoramas' % (OPT['saida'], len(L)))


def enquadrar(c, q, altura, W, H, folga=1.5, piso=-2.4):
    """a câmera no panorama: a mira no meio da parede da frente e as aberturas que cobrem a parede e a casa do chão ao alto"""
    mx, my, nx, ny, tx, ty, L = normal_da_frente(c); pu, pv = q['u'], q['v']; (ax, ay), (bx, by) = c['frente']
    rumo = bussola(mx - pu, my - pv); d = math.hypot(mx - pu, my - pv)
    ang = lambda x, y: (bussola(x - pu, y - pv) - rumo + 180) % 360 - 180
    aE, aD = ang(ax - tx * folga, ay - ty * folga), ang(bx + tx * folga, by + ty * folga)
    cima = math.degrees(math.atan2(altura - 2.5, d)); baixo = math.degrees(math.atan2(piso, max(2.0, d * 0.75)))
    hf = 2 * max(abs(aE), abs(aD)) + 6; vf = (cima - baixo) + 8; incl = (cima + baixo) / 2
    hf = max(hf, math.degrees(2 * math.atan(math.tan(math.radians(vf / 2)) * W / H))); hf = max(38.0, min(108.0, hf))
    return rumo, incl, hf


def andou(c):
    for p in PEDACOS:
        if Polygon(p['poli']).buffer(0).contains(Point(c)): return p['d']
    return [0.0, 0.0]


def camera_do_jogo(c, q, rumo, incl, hf, W, H):
    """a mesma câmera no quadro da cena (com o pedaço do mapa de perto andado): [u, alt, v, alvo.., abertura vertical]"""
    pu, pv = q['u'], q['v']; r = math.radians(rumo)
    # (a direção da bússola no quadro: o contrário de `bussola`)
    e, n = math.sin(r), math.cos(r); du, dv = SN * e + CS * n, -CS * e + SN * n
    cen = Polygon(c['contorno']).centroid.coords[0]; ddu, ddv = andou(cen)
    vf = math.degrees(2 * math.atan(math.tan(math.radians(hf / 2)) * H / W))
    return [round(pu + ddu, 2), 2.5, round(pv + ddv, 2), round(pu + du * 10 + ddu, 2), round(2.5 + 10 * math.tan(math.radians(incl)), 2), round(pv + dv * 10 + ddv, 2), round(vf, 2)]


W0, H0 = 1280, 960


def baixar():
    os.makedirs(os.path.join(PSV, 'pedacos'), exist_ok=True)
    cs = casas(); feitas, sem = [], []
    for k, c in cs.items():
        if SO and k not in SO: continue
        if not c.get('frente'):
            c['frente'] = frente_achada(c)
            if c['frente']: log('casa %s: frente achada %s' % (k, json.dumps([[round(x, 1) for x in p] for p in c['frente']])))
        P = os.path.join(SAIDA, k); os.makedirs(P, exist_ok=True); info = {'frente': c['frente'], 'fotos': {}}
        cu, cv = Polygon(c['contorno']).centroid.coords[0]
        meio = max(16.0, max(math.hypot(p[0] - cu, p[1] - cv) for p in c['contorno']) + 5)
        if os.environ.get('SEM_SAT') != '1':
            im, zz = de_cima(cu, cv, meio); im.save(os.path.join(P, 'cima.jpg'), quality=90)
            d0 = ImageDraw.Draw(im); px = lambda p: ((p[0] - cu + meio) / (2 * meio) * im.width, (cv + meio - p[1]) / (2 * meio) * im.height)
            if c.get('mapa'): d0.line([px(p) for p in c['mapa'] + [c['mapa'][0]]], fill=(255, 220, 0), width=3)
            if NOVAS.get(k, {}).get('contorno'): d0.line([px(p) for p in c['contorno'] + [c['contorno'][0]]], fill=(60, 255, 90), width=3)
            if c['frente']: d0.line([px(p) for p in c['frente']], fill=(255, 40, 40), width=5)
            d0.text((8, 8), 'casa %s · %.0f m de lado · v pra cima' % (k, 2 * meio), fill=(255, 255, 255), font=F1)
            im.save(os.path.join(P, 'cima_mapa.jpg'), quality=88); info['cima'] = {'cu': round(cu, 2), 'cv': round(cv, 2), 'meio': round(meio, 2), 'zoom': zz}
        if not c['frente']: sem.append(k); json.dump(info, open(os.path.join(P, 'info.json'), 'w')); continue
        alt = 9.5 if Polygon(c['contorno']).area < 500 else 12.0
        for nome, (th0, th1, lado) in (('frente', (0, 38, 0)), ('esq', (24, 72, -1)), ('dir', (24, 72, 1))):
            r = escolher(c, th0, th1, lado) or (escolher(c, 0, 66, 0) if nome == 'frente' else None)
            if not r: continue
            q = PANOS[r[1]]; rumo, incl, hf = enquadrar(c, q, alt, W0, H0, 1.5 if nome == 'frente' else 3.0)
            vista_de(r[1], rumo, incl, hf, W0, H0).save(os.path.join(P, nome + '.jpg'), quality=90)
            info['fotos'][nome] = {'chave': r[1], 'pano': CHAVES.index(r[1]) + 1, 'data': q.get('data'), 'rua': q.get('rua'), 'dist': round(r[2], 1), 'fora': round(r[3]),
                                   'rumo': round(rumo, 2), 'incl': round(incl, 2), 'hfov': round(hf, 2), 'v': camera_do_jogo(c, q, rumo, incl, hf, W0, H0)}
            if nome == 'frente':
                ib, hb = -22.0, min(108.0, max(70.0, hf + 12)); vista_de(r[1], rumo, ib, hb, W0, H0).save(os.path.join(P, 'baixo.jpg'), quality=90)
                info['fotos']['baixo'] = dict(info['fotos']['frente'], incl=ib, hfov=round(hb, 2), v=camera_do_jogo(c, q, rumo, ib, hb, W0, H0))
        json.dump(info, open(os.path.join(P, 'info.json'), 'w'), indent=0)
        (feitas if info['fotos'].get('frente') else sem).append(k); log('casa %s: %s' % (k, ', '.join(info['fotos']) or 'só o satélite'))
    log('%d casas com foto de frente; sem: %s · cota do dia: %d' % (len(feitas), ','.join(sem) or 'nenhuma', sv.gastar(0)))
    indice(feitas + sem)


def medidas():
    """a planta e as elevações de cada casa já baixada"""
    for k, c in casas().items():
        if SO and k not in SO: continue
        P = os.path.join(SAIDA, k); a = os.path.join(P, 'info.json')
        if not os.path.exists(a): continue
        info = json.load(open(a)); c['frente'] = c.get('frente') or info.get('frente')
        if not c['frente']: continue
        planta(k, c, P); r = rua_a_frente(c); info['rua_a_frente'] = None if r is None else round(r, 2)
        fr = info['fotos'].get('frente')
        if fr:
            pid = fr.get('chave') or CHAVES[fr['pano'] - 1]; q = PANOS[pid]; elevacao(k, c, P, q, pid, 0, 'elevacao')
            (ax, ay), (tx, ty), (fx, fy), L = quadro_da_frente(c); info['camera'] = [round((q['u'] - ax) * tx + (q['v'] - ay) * ty, 2), round((q['u'] - ax) * fx + (q['v'] - ay) * fy, 2)]
            info['alinhada'] = bool(DESVIOS); info['frente_ordenada'] = [[round(ax, 2), round(ay, 2)], [round(ax + tx * L, 2), round(ay + ty * L, 2)]]
            muro = OPT.get('muro'); y = float(muro) if muro else (-(r - 2.6) if r and r - 2.6 > 0.8 else None)
            if y is not None: elevacao(k, c, P, q, pid, y, 'elevacao_muro'); info['plano_do_muro'] = round(y, 2)
        json.dump(info, open(a, 'w'), indent=0); log('casa %s: planta e elevações · da frente ao asfalto do mapa %s m' % (k, info['rua_a_frente']))
    log('cota do dia: %d' % sv.gastar(0))


def pranchas():
    """duas pranchas por casa, pra ler tudo de uma vez: prancha_a (a planta do satélite e as duas elevações com régua) e
    prancha_b (frente, esquerda, direita e calçada)"""
    for k in sorted((d for d in os.listdir(SAIDA) if d.isdigit()), key=int):
        if SO and k not in SO: continue
        P = os.path.join(SAIDA, k); ab = lambda n: Image.open(os.path.join(P, n + '.jpg')).convert('RGB') if os.path.exists(os.path.join(P, n + '.jpg')) else None
        pl, el, em = ab('planta'), ab('elevacao'), ab('elevacao_muro')
        if pl:
            h = 1040; pl = pl.resize((int(pl.width * h / pl.height), h)); col = [x for x in (el, em) if x]
            w2 = 900 if col else 0; col = [x.resize((w2, int(x.height * w2 / x.width))) for x in col]
            S = Image.new('RGB', (pl.width + (w2 + 8 if col else 0), max(h, sum(c.height + 6 for c in col))), (22, 22, 24)); S.paste(pl, (0, 0)); y = 0
            for c in col: S.paste(c, (pl.width + 8, y)); y += c.height + 6
            S.save(os.path.join(P, 'prancha_a.jpg'), quality=88)
        L = [(n, ab(n)) for n in ('frente', 'esq', 'dir', 'baixo')]; L = [(n, i.resize((860, 645))) for n, i in L if i]
        if L:
            S = Image.new('RGB', (2 * 866, ((len(L) + 1) // 2) * 651), (22, 22, 24)); d0 = ImageDraw.Draw(S)
            for i, (n, im) in enumerate(L): S.paste(im, ((i % 2) * 866, (i // 2) * 651)); d0.text(((i % 2) * 866 + 8, (i // 2) * 651 + 6), 'casa %s · %s' % (k, n), fill=(255, 230, 120), font=F1, stroke_width=2, stroke_fill=(0, 0, 0))
            S.save(os.path.join(P, 'prancha_b.jpg'), quality=86)
    log('pranchas prontas')


def indice(ks):
    lin = []
    for k in ks:
        P = os.path.join(SAIDA, k); L = Image.new('RGB', (5 * 420 + 40, 345), (22, 22, 24)); d0 = ImageDraw.Draw(L)
        d0.text((6, 4), 'casa %s' % k, fill=(255, 230, 120), font=F1)
        for i, n in enumerate(('frente', 'esq', 'dir', 'baixo', 'cima_mapa')):
            a = os.path.join(P, n + '.jpg'); x = i * 428
            d0.text((x + 80, 6), n, fill=(200, 200, 200), font=F2)
            if os.path.exists(a): im = Image.open(a); im.thumbnail((420, 315)); L.paste(im, (x, 28))
        lin.append(L)
    for f in range(0, len(lin), 3):
        G = lin[f:f + 3]; S = Image.new('RGB', (G[0].width, sum(g.height + 6 for g in G)), (22, 22, 24)); y = 0
        for g in G: S.paste(g, (0, y)); y += g.height + 6
        S.save(os.path.join(SAIDA, 'indice_%02d.jpg' % (f // 3 + 1)), quality=82)


def jogo():
    CS_ = casas()
    PJ = RESTO[0]; porta = OPT.get('porta') or '8799'; os.makedirs(PJ, exist_ok=True); vs = []
    ks = [k for k in sorted((d for d in os.listdir(SAIDA) if d.isdigit()), key=int) if not SO or k in SO]
    vistas_ = OPT.get('vistas', 'frente').split(',')
    for k in ks:
        info = json.load(open(os.path.join(SAIDA, k, 'info.json')))
        for n in vistas_:
            if n in info['fotos']:
                # (a câmera no lugar certo: o rumo é o do recorte da foto, a posição é a do carro alinhado)
                fo = info['fotos'][n]; pid = fo.get('chave') or CHAVES[fo['pano'] - 1]; c = CS_.get(k)
                v = camera_do_jogo(c, PANOS[pid], fo['rumo'], fo['incl'], fo['hfov'], W0, H0) if c and c.get('contorno') else list(fo['v'])
                vs.append({'nome': '%s_%s' % (k, n), 'v': v})
    json.dump(vs, open(os.path.join(PJ, 'vistas.json'), 'w'), indent=0)
    ficha = OPT.get('ficha') or (('ferramentas/estadios/fichas/%s.mjs' % ID) if os.path.exists(os.path.join(EST, 'fichas', ID + '.mjs')) else ID)
    env = dict(os.environ, PARTES=OPT.get('partes', '1,2,3,4,5,6,7'), VW=str(W0), VH=str(H0))
    subprocess.run(['node', os.path.join(EST, 'vistas.js'), porta, ficha, os.path.join(PJ, 'vistas.json'), PJ], check=True, env=env)
    folhas(ks, vistas_, PJ)


def folhas(ks, vistas_, PJ):
    por = int(OPT.get('por-folha') or 3); antes = OPT.get('antes'); w, h = 640, 480; lin = []
    for k in ks:
        info = json.load(open(os.path.join(SAIDA, k, 'info.json')))
        for n in vistas_:
            if n not in info['fotos']: continue
            f = info['fotos'][n]; cols = [os.path.join(SAIDA, k, n + '.jpg')] + ([os.path.join(antes, '%s_%s.jpg' % (k, n))] if antes else []) + [os.path.join(PJ, '%s_%s.jpg' % (k, n))]
            L = Image.new('RGB', (len(cols) * (w + 8) - 8, h + 28), (22, 22, 24)); d0 = ImageDraw.Draw(L)
            d0.text((6, 4), 'casa %s · %s · Street View %s' % (k, n, (f.get('data') or '').replace('-', '/')), fill=(255, 230, 120), font=F1)
            d0.text(((len(cols) - 1) * (w + 8) + 6, 4), 'jogo — ' + (OPT.get('rotulo') or 'o passo a passo'), fill=(170, 240, 180), font=F1)
            for i, a in enumerate(cols):
                if os.path.exists(a): L.paste(Image.open(a).convert('RGB').resize((w, h)), (i * (w + 8), 28))
            lin.append(L)
    for f in range(0, len(lin), por):
        G = lin[f:f + por]; S = Image.new('RGB', (G[0].width, sum(g.height + 6 for g in G)), (22, 22, 24)); y = 0
        for g in G: S.paste(g, (0, y)); y += g.height + 6
        S.save(os.path.join(PJ, 'folha_%02d.jpg' % (f // por + 1)), quality=84)
    log('folhas: %d em %s' % (math.ceil(len(lin) / por), PJ))


if CMD == 'baixar': baixar()
elif CMD == 'medidas': medidas(); pranchas()
elif CMD == 'pranchas': pranchas()
elif CMD == 'chao': chaos()
elif CMD == 'alinhar': alinhar()
elif CMD == 'mosaico': mosaico()
elif CMD == 'horizonte': horizonte()
elif CMD == 'jogo': jogo()
elif CMD == 'indice': indice(sorted((d for d in os.listdir(SAIDA) if d.isdigit()), key=int))
else: sys.exit(__doc__)

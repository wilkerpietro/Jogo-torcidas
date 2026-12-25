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

  python3 ferramentas/blender/casas_fotos.py baixar <id> PASTA_SV SAIDA [--casas=19,20] [--zoom=4]
  python3 ferramentas/blender/casas_fotos.py medidas <id> PASTA_SV SAIDA [--casas=..] [--muro=-3.5]     (a planta e as elevações)
  python3 ferramentas/blender/casas_fotos.py chao    <id> PASTA_SV SAIDA [--casas=..]     (o chão retificado, pras partes 6 e 7)
  python3 ferramentas/blender/casas_fotos.py jogo   <id> PASTA_SV SAIDA SAIDA_JOGO [--casas=..] [--porta=8799] [--ficha=..]
        [--partes=1,2,...] [--antes=PASTA] [--por-folha=3]

`baixar`: as casas vêm de arredores/<id>.casa_a_casa.json (o contorno e a parede da frente de cada uma) e, enquanto ele não
tem a casa, do mapa (osm + contornos) com a parede da foto do levantamento de antes (só a posição: nada da formação antiga).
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
            info['frente_ordenada'] = [[round(ax, 2), round(ay, 2)], [round(ax + tx * L, 2), round(ay + ty * L, 2)]]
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
    PJ = RESTO[0]; porta = OPT.get('porta') or '8799'; os.makedirs(PJ, exist_ok=True); vs = []
    ks = [k for k in sorted((d for d in os.listdir(SAIDA) if d.isdigit()), key=int) if not SO or k in SO]
    vistas_ = OPT.get('vistas', 'frente').split(',')
    for k in ks:
        info = json.load(open(os.path.join(SAIDA, k, 'info.json')))
        for n in vistas_:
            if n in info['fotos']:
                v = list(info['fotos'][n]['v']); dx = float((NOVAS.get(k) or {}).get('dx') or 0)      # (o acerto do GPS da foto: a câmera anda com ele)
                if dx and info.get('frente_ordenada'):
                    (ax, ay), (bx, by) = info['frente_ordenada']; L = math.hypot(bx - ax, by - ay) or 1; tx, ty = (bx - ax) / L * dx, (by - ay) / L * dx
                    v = [round(v[0] + tx, 2), v[1], round(v[2] + ty, 2), round(v[3] + tx, 2), v[4], round(v[5] + ty, 2), v[6]]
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
elif CMD == 'jogo': jogo()
elif CMD == 'indice': indice(sorted((d for d in os.listdir(SAIDA) if d.isdigit()), key=int))
else: sys.exit(__doc__)

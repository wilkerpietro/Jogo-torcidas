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
  python3 ferramentas/blender/casas_fotos.py provas <id> PASTA_SV SAIDA --panos=24,26 --saida=ARQ.jpg [--picos=5] [--lugares="0,1;-2,3"] [--anda="0,0;0,-2"] [--raio=7.5]
  python3 ferramentas/blender/casas_fotos.py procurar <id> PASTA_SV SAIDA --pontos="u,v;u,v" [--raio=9]
  python3 ferramentas/blender/casas_fotos.py inclinacao <id> PASTA_SV SAIDA [--acima=3.2]
  python3 ferramentas/blender/casas_fotos.py faixa <id> PASTA_SV SAIDA --linha="u,v u,v ..."|--calcada=N --saida=ARQ.jpg [--de=0 --ate=40] [--tombo=ku,kv] [--alto=4]
      [--fundo=18] [--rua=6] [--teto=9.5] [--px=44] [--passo=22] [--recuo="12:20:4.5;cima:12:20:6;muro:..."] [--sem-planta] [--so-planos] [--so-chao] [--troca="30:36:17;..."] [--panos=..] [--sem=..]
  python3 ferramentas/blender/casas_fotos.py nuvem <id> PASTA_SV SAIDA --quadro=u0,v0,u1,v1 --saida=ARQ.jpg [--px=14] [--anda=du,dv] [--tombo=ku,kv]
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


# O PRUMO (25/12/2026): a foto do Google vem no quadro do CARRO, com o focinho pra cima ou pra baixo (`tilt` − 90) e o balanço de lado
# (`roll`): na ladeira, uns 6 graus; no plano, até 2,5, conforme o carro. Medido nas quinas dos prédios (panoramas_amarrados.nivel).
# Toda leitura passa por aqui e sai no prumo, com o acerto fino da amarra (`rumo` e `nivel` do desvios.json). O chão é o plano da rua:
# 2,5 m abaixo da câmera, com a `rampa` dela. (Quem já tem desvios sem `nivel` — o Brinco — foi lido no quadro do carro: fica como está)
NIVELADO = 'no-carro' not in OPT and (not DESVIOS or any('nivel' in d for d in DESVIOS.values())); SO_PRUMO = False; RAMPA = {p: d['rampa'] for p, d in DESVIOS.items() if d.get('rampa')}; _GIRO = {}


def _roda(eixo, ang):
    x, y, z = eixo; c, s = math.cos(ang), math.sin(ang); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + s * K + (1 - c) * K @ K


def _giro(pid):
    """a matriz que leva a direção no quadro do carro pra do mundo (u, v, z)"""
    k = (pid, SO_PRUMO)
    if k not in _GIRO:
        m = meta_de(pid); h = math.radians(m['heading']); e, n = math.sin(h), math.cos(h); f = (SN * e + CS * n, -CS * e + SN * n, 0.0); l = (-f[1], f[0], 0.0); ro = (m.get('roll', 0) + 180) % 360 - 180; M = _roda(f, math.radians(ro)) @ _roda(l, -math.radians(m.get('tilt', 90) - 90)); d = {} if SO_PRUMO else DESVIOS.get(pid, {})
        if 'nivel' in d:
            w = np.radians([d['nivel'][0], d['nivel'][1], d.get('rumo', 0)]); a = float(np.linalg.norm(w))
            if a > 1e-9: M = _roda(w / a, a) @ M
        _GIRO[k] = M
    return _GIRO[k]


def _no_carro(pid, du, dv, dz):
    if not NIVELADO: return du, dv, dz
    M = _giro(pid); return M[0, 0] * du + M[1, 0] * dv + M[2, 0] * dz, M[0, 1] * du + M[1, 1] * dv + M[2, 1] * dz, M[0, 2] * du + M[1, 2] * dv + M[2, 2] * dz


def chao_em(pid, du, dv):
    """a inclinação (radianos) em que a câmera vê o chão da rua a (du, dv) metros dela"""
    r = RAMPA.get(pid, (0, 0)) if NIVELADO else (0, 0); return np.arctan2(-2.5 + r[0] * du + r[1] * dv, np.maximum(np.hypot(du, dv), 0.05))


def bussola(du, dv):
    e = SN * du - CS * dv; n = CS * du + SN * dv
    return math.degrees(math.atan2(e, n)) % 360


def casas():
    """{n: {'contorno': [[u,v]..], 'frente': [[u,v],[u,v]] | None}} — a do arquivo novo; senão, o contorno do mapa e a
    parede da foto do levantamento antigo"""
    out = {}
    chaves = set(NOVAS) | set(ANTIGAS)
    for k in sorted((x for x in chaves if str(x).isdigit()), key=int):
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
    try: sv.gastar(1)
    except sv.SemCota:
        # (acabou a cota do dia: o pedaço do zoom de baixo, se já veio, ampliado)
        a3 = os.path.join(PSV, 'pedacos', '%s_%d_%d_%d.jpg' % (pid, z - 1, x // 2, y // 2))
        if not os.path.exists(a3): return Image.new('RGB', (512, 512), (96, 96, 96))      # (nem ele: cinza)
        q = (x % 2 * 256, y % 2 * 256); return Image.open(a3).convert('RGB').crop((q[0], q[1], q[0] + 256, q[1] + 256)).resize((512, 512), Image.BICUBIC)
    b = sv.pedir('streetview/tiles/%d/%d/%d?session=%s&panoId=%s' % (z, x, y, sessao('streetview'), pid), bruto=True)
    open(arq, 'wb').write(b)
    return Image.open(io.BytesIO(b)).convert('RGB')


def amostrar(pid, rumos, incls, z=ZOOM):
    """a cor do panorama em cada direção (rumo em graus de bússola, inclinação em radianos), só com os pedaços que usa"""
    if NIVELADO: r = np.radians(rumos); c = np.cos(incls); e, n = np.sin(r) * c, np.cos(r) * c; x, y, k = _no_carro(pid, SN * e + CS * n, -CS * e + SN * n, np.sin(incls)); rumos, incls = np.degrees(np.arctan2(SN * x - CS * y, CS * x + SN * y)), np.arctan2(k, np.hypot(x, y))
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
    im = amostrar(pid, np.degrees(np.arctan2(e_, n_)), chao_em(pid, u, v), zoom); d0 = ImageDraw.Draw(im); px = lambda x, y: ((x - x0) * e, (y1 - y) * e)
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


RUIDO = float(OPT.get('ruido') or 1.0)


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
    e_ = SN * U - CS * V; n_ = CS * U + SN * V; im = np.asarray(amostrar(pid, np.degrees(np.arctan2(e_, n_)), chao_em(pid, U, V), 3), np.float32)
    N2 = n + b; x2 = np.arange(-N2, N2 + 1) * p; U2, V2 = np.meshgrid(x2, -x2); sat = np.asarray(sat_em(U2 + q['u'], V2 + q['v'])[0], np.float32); cz = np.array([.3, .59, .11], np.float32)
    H = 2 ** math.ceil(math.log2(2 * N2 + 1 + 2 * n + 1)); F = lambda a: np.fft.rfft2(a, (H, H)); G = lambda a: np.fft.irfft2(a, (H, H))[2 * n:2 * N2 + 1, 2 * n:2 * N2 + 1]; fl = lambda a: a[::-1, ::-1]; tot = 0
    # (o borrão do carro que o Google põe embaixo da câmera não é chão: sai onde a foto não tem miudeza nenhuma)
    g0 = im @ cz; vivo = np.sqrt(_alisa((g0 - _alisa(g0, 0.14 / p)) ** 2, 0.5 / p)) > 1.3
    for lat, larg in ((5.0, 1.3), (9.0, 2.0)):
        R = []
        # (o satélite na sombra dos prédios tem o mesmo desenho com um décimo do contraste: o piso do ruído dele é menor)
        for x, ru in ((im @ cz, 4.0), (sat @ cz, RUIDO)): z = _alisa(x, 0.18 / p); d = z - _alisa(z, larg / p); R.append(np.clip(d / (np.sqrt(_alisa(d * d, 2.0 / p)) + ru), -2.5, 2.5))
        M = ((D > 2.6) & (D < raio) & (lado < lat) & vivo).astype(np.float32); A = R[0] * M; B = R[1]; k = max(M.sum(), 1.0); fm, fa, fb, fb2 = F(fl(M)), F(fl(A)), F(B), F(B * B)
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
        du, dv = U - u, V - v; D = np.hypot(du, dv); im = amostrar(pid, np.degrees(np.arctan2(SN * du - CS * dv, CS * du + SN * dv)), chao_em(pid, du, dv), 3); R.append((_desenho(im, 1.6), (D > 2.6) & (D < 15.5)))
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


_EQ = {}


def _raio(pid, du, dv, dz, z=3):
    """a cor do panorama na direção (du, dv, dz) do quadro da ficha: a volta inteira montada uma vez (de 45 graus pra baixo a 45 pra cima)"""
    import cv2
    m = meta_de(pid); zmax = math.ceil(math.log2(m['imageWidth'] / 512) - 1e-9); z = min(z, zmax); WP = m['imageWidth'] >> (zmax - z); HP = m['imageHeight'] >> (zmax - z)
    if pid not in _EQ:
        E = np.zeros((HP, WP, 3), np.uint8)
        for r in range(HP // 4 // 512, math.ceil(HP * .75 / 512)):
            for c in range(math.ceil(WP / 512)): t = np.asarray(pedaco(pid, z, c, r)); q = E[r * 512:r * 512 + 512, c * 512:c * 512 + 512]; q[:] = t[:q.shape[0], :q.shape[1]]
        _EQ[pid] = np.concatenate([E, E[:, :8]], 1)
        while len(_EQ) > 10: _EQ.pop(next(iter(_EQ)))
    du, dv, dz = _no_carro(pid, du, dv, dz); E = _EQ.get(pid); rumo = np.degrees(np.arctan2(SN * du - CS * dv, CS * du + SN * dv)); U = (((rumo - m['heading'] + 180) / 360) % 1.0) * WP; V = (0.5 - np.arctan2(dz, np.hypot(du, dv)) / math.pi) * HP
    return cv2.remap(E, U.astype(np.float32), V.astype(np.float32), cv2.INTER_LINEAR)


def amarrar(ids, base):
    """as posições dos panoramas amarradas pelas fachadas (panoramas_amarrados.py): {p: (u, v, rumo, h, pontos)}, {p: grupo}"""
    global SO_PRUMO, NIVELADO
    import panoramas_amarrados as pa
    from concurrent.futures import ThreadPoolExecutor
    SO_PRUMO = NIVELADO = True
    # (os lados: a direção da rua de cada um, de 90 em 90 graus, em famílias de rumos parecidos; na esquina, as das duas ruas)
    gs = []; fam = {}
    for p in ids:
        t = _rumo_da_rua(dict(u=base[p][0], v=base[p][1])); g = math.degrees(math.atan2(t[1], t[0])) % 90
        for n, k in enumerate(gs):
            if min(abs(g - k), 90 - abs(g - k)) < 12: fam[p] = n; break
        else: fam[p] = len(gs); gs.append(g)
    dist = lambda a, b: math.hypot(base[a][0] - base[b][0], base[a][1] - base[b][1]); prs = [(a, b) for i, a in enumerate(ids) for b in ids[i + 1:] if 1.0 < dist(a, b) < float(OPT.get('alcance') or 38)]
    pede = {p: {fam[p]} for p in ids}
    for a, b in prs: pede[a].add(fam[b]); pede[b].add(fam[a])
    def ver(p):
        try: return p, {n: pa.detalhes(lambda du, dv, dz: _raio(p, du, dv, dz), [gs[n] + 90 * i for i in range(4)]) for n in sorted(pede[p])}
        except Exception as e: log('panorama %d: %s' % (CHAVES.index(p) + 1, e)); return p, None
    with ThreadPoolExecutor(3) as ex: Dt = {p: d for p, d in ex.map(ver, ids) if d}
    juntos = {p: [x for n in range(len(gs)) for x in (d.get(n) or [(np.zeros((0, 3)), np.zeros((0, 128), np.float32), 0.0)] * 4)] for p, d in Dt.items()}; prs = [x for x in prs if x[0] in Dt and x[1] in Dt]
    with ThreadPoolExecutor(4) as ex: R = list(ex.map(lambda x: pa.casar(juntos[x[0]], juntos[x[1]], (base[x[1]][0] - base[x[0]][0], base[x[1]][1] - base[x[0]][1]), PANOS[x[0]].get('data') == PANOS[x[1]].get('data')), prs))
    pares = {k: r[0] for k, r in zip(prs, R) if r}; log('amarras: %d famílias de rumo, %d pares de %d casaram' % (len(gs), len(pares), len(prs)))
    if 'pares' in OPT:
        for (a, b), r in zip(prs, R): log('  %d–%d (%.0f m%s): %s' % (CHAVES.index(a) + 1, CHAVES.index(b) + 1, dist(a, b), '' if PANOS[a].get('data') == PANOS[b].get('data') else ', dias diferentes', 'nada' if not r else '%d pontos, %+.0f° da direção do GPS, rumo %+.1f°' % (r[3], r[1], r[2])))
    # (a mesma passada do carro: o mesmo dia e o rumo parecido)
    rumo = {p: meta_de(p)['heading'] for p in ids if p in Dt}; passo = lambda a, b: abs((rumo[a] - rumo[b] + 180) % 360 - 180) < 40
    # (a subida: o focinho do carro diz a rampa da rua, menos o que o carro daquele dia tem de fábrica — a inclinação de todas as fotos
    # dele no plano)
    foc = {p: math.radians(meta_de(p).get('tilt', 90) - 90) for p in ids}; fab = {}
    for d in {PANOS[p].get('data') for p in ids}: x = [foc[p] for p in ids if PANOS[p].get('data') == d]; q1, q2, q3 = np.percentile(x, [25, 50, 75]); fab[d] = float(q2) if len(x) > 2 and q3 - q1 < math.radians(1.2) and abs(q2) < math.radians(3.5) else 0.0
    def frente_(p): h = math.radians(rumo[p]); e, n = math.sin(h), math.cos(h); k = math.tan(foc[p] - fab[PANOS[p].get('data')]); return k * (SN * e + CS * n), k * (-CS * e + SN * n)
    ram = {p: frente_(p) for p in rumo}; sobe = lambda a, b: sum((ram[a][i] + ram[b][i]) / 2 * (base[b][i] - base[a][i]) for i in (0, 1))
    g_ = {p: base[p] for p in ids}; dia = {p: PANOS[p].get('data') for p in ids}; ouvir = log if 'pares' in OPT else (lambda *a: None)
    # DUAS ETAPAS: primeiro só os pares fortes; o par fraco (de 12 a 25 pontos) entra depois, se a direção dele é a que os fortes deram
    # (uma cadeia de janelas iguais engana um par, não engana a rede)
    forca = {k: r[3] for k, r in zip(prs, R) if r}; dirp = {k: math.degrees(math.atan2(g_[k[1]][1] - g_[k[0]][1], g_[k[1]][0] - g_[k[0]][0])) + r[1] for k, r in zip(prs, R) if r}; fortes = {k: v for k, v in pares.items() if forca[k] >= 26}
    for v in range(3):
        X, gr = pa.resolver(g_, dia, juntos, fortes, diz=ouvir, passo=passo, sobe=sobe); novos = {}
        for k, x in pares.items():
            if k in fortes: continue
            a, b = k
            if a in X and b in X and gr[a] == gr[b]:
                d = (math.degrees(math.atan2(X[b][1] - X[a][1], X[b][0] - X[a][0])) - dirp[k] + 180) % 360 - 180
                if abs(d) < 4: novos[k] = x
                elif v == 2: ouvir('  fora: %d–%d (%d pontos), %.0f° da rede' % (CHAVES.index(a) + 1, CHAVES.index(b) + 1, forca[k], d))
            elif forca[k] >= 17 + 3 * v: novos[k] = x      # (a ponte entre dois grupos: com 17 pontos ou mais)
        if not novos: break
        fortes = {**fortes, **novos}
    log('amarras: %d pares na rede' % len(fortes))
    return lambda **k: pa.resolver(g_, dia, juntos, fortes, diz=log, passo=passo, sobe=sobe, **k)


def alinhar():
    """o desvio de cada panorama: amarra uns nos outros pelas fachadas, e encaixa o conjunto no satélite de uma vez só (a soma das
    parecenças do chão de todos: a dúvida de um some na soma). `--fixo="26:-1.1,1.5"`: o que os olhos acertaram puxa o conjunto.
    `--todos`: também os panoramas longe das casas já fichadas (a rua nova). `--sozinhos`: a conta antiga, um por um, em corrente"""
    if 'sozinhos' in OPT: return alinhar_sozinhos()
    perto = float(OPT.get('perto') or 0); usados = set()
    for k in os.listdir(SAIDA) if os.path.isdir(SAIDA) else []:
        a = os.path.join(SAIDA, k, 'info.json')
        if os.path.exists(a): usados |= {f.get('chave') or CHAVES[f['pano'] - 1] for f in json.load(open(a)).get('fotos', {}).values()}
    fr = [c['frente'] for c in casas().values() if c.get('frente')]
    for pid, q in PANOS.items():
        if 'todos' in OPT or not fr or any(LineString(f).distance(Point(q['u'], q['v'])) < 26 for f in fr): usados.add(pid)
    base = {p: (q.get('u0', q['u']), q.get('v0', q['v'])) for p, q in PANOS.items()}; ids = sorted(usados, key=CHAVES.index); fixo = {}
    for x in (OPT.get('fixo') or '').split(';'):
        if ':' in x: n, d = x.split(':'); fixo[CHAVES[int(n) - 1]] = tuple(float(y) for y in d.split(','))
    global RAMPA
    conta = amarrar(ids, base); pos, grupo = conta(); MAPA = {}; out = {}
    def rampas():
        # (a rampa da rua em cada carro: a altura dos vizinhos dele na mesma rua)
        r = {}
        for p in pos:
            t = _rumo_da_rua(dict(u=pos[p][0], v=pos[p][1])); a = b = 0.0
            for q in pos:
                if q == p or grupo[q] != grupo[p]: continue
                x, y = pos[q][0] - pos[p][0], pos[q][1] - pos[p][1]; al, la = x * t[0] + y * t[1], abs(-x * t[1] + y * t[0])
                if 3 < abs(al) < 36 and la < 4 + 0.15 * abs(al): w = 1 / (5 + abs(al)); a += w * al * (pos[q][3] - pos[p][3]); b += w * al * al
            r[p] = (round(float(a / b * t[0]), 4), round(float(a / b * t[1]), 4)) if b else (0.0, 0.0)
        return r
    RAMPA = rampas()
    if 'pares' in OPT:
        for p in ids:
            if p in pos: log('  rede %d: %+.1f, %+.1f do GPS · rumo %+.1f°, nível %+.1f %+.1f, altura %+.1f, %d pontos, grupo %d' % (CHAVES.index(p) + 1, pos[p][0] - base[p][0], pos[p][1] - base[p][1], pos[p][2], *pos[p][5], pos[p][3], pos[p][4], CHAVES.index(grupo[p]) + 1))
    from concurrent.futures import ThreadPoolExecutor
    def enc(p):
        try: return p, encaixe(dict(PANOS[p], u=base[p][0], v=base[p][1]), p)
        except Exception as e: log('panorama %d: %s' % (CHAVES.index(p) + 1, e)); return p, None
    with ThreadPoolExecutor(4) as ex: MAPA = {p: m for p, m in ex.map(enc, ids) if m is not None}
    def le(m, x, y):
        k = m.shape[0] // 2; x, y = np.asarray(x, float), np.asarray(y, float); c, r = k + x / PASSO, k - y / PASSO; c0, r0 = np.floor(c).astype(int), np.floor(r).astype(int); ok = (c0 >= 0) & (c0 < m.shape[1] - 1) & (r0 >= 0) & (r0 < m.shape[0] - 1); c0, r0 = np.where(ok, c0, 0), np.where(ok, r0, 0); a, b = c - c0, r - r0
        return np.where(ok, (m[r0, c0] * (1 - a) + m[r0, c0 + 1] * a) * (1 - b) + (m[r0 + 1, c0] * (1 - a) + m[r0 + 1, c0 + 1] * a) * b, 0.0)
    ancora, inicio = {}, {}
    for g in sorted(set(grupo.values()), key=lambda g: -sum(1 for p in grupo if grupo[p] == g)):
        l = [p for p in ids if grupo.get(p) == g and p in MAPA]; fx = [p for p in l if p in fixo]
        if not l: continue
        # O CONJUNTO NO SATÉLITE: onde, de quanto girado e de que tamanho (o GPS deixa sobrar um pouco de giro e de escala) a soma das
        # parecenças do chão de todos é a maior
        A = np.array([pos[p][:2] for p in l]); m0 = A.mean(0); B_ = np.array([base[p] for p in l]); gr = np.arange(-6, 6.01, 0.3); X, Y = np.meshgrid(gr, gr); melhor = []; comp = float(np.hypot(*(A.max(0) - A.min(0))))
        for ro in (np.arange(-2.4, 2.41, 0.4) if len(l) > 4 else (0.0,)):
            for es in (np.arange(0.97, 1.031, 0.01) if len(l) > 6 else (1.0,)):
                c, k = math.cos(math.radians(ro)) * es, math.sin(math.radians(ro)) * es; q = A - m0; T = np.stack([q[:, 0] * c - q[:, 1] * k, q[:, 0] * k + q[:, 1] * c], 1) + m0; S = sum(le(MAPA[p], T[i, 0] - B_[i, 0] + X, T[i, 1] - B_[i, 1] + Y) for i, p in enumerate(l)) / len(l) - 0.004 * (ro / 1.0) ** 2 - 0.004 * ((es - 1) / 0.015) ** 2 - 0.0006 * (X ** 2 + Y ** 2)
                for p in fx: i = l.index(p); S = S - 0.03 * np.minimum(((T[i, 0] + X - B_[i, 0] - fixo[p][0]) ** 2 + (T[i, 1] + Y - B_[i, 1] - fixo[p][1]) ** 2) / 0.8 ** 2, 12) / len(fx)
                j, i = np.unravel_index(int(S.argmax()), S.shape); melhor.append((float(S[j, i]), ro, es, float(X[j, i]), float(Y[j, i]), T))
        melhor.sort(key=lambda x: -x[0]); n, ro, es, x, y, T = melhor[0]; ou = next((m for m in melhor if math.hypot(m[3] - x, m[4] - y) > 1.8), None)
        log('grupo de %d (%s): o conjunto anda %+.1f, %+.1f, gira %+.1f°, escala %.2f · parecença %.3f%s' % (len(l), ', '.join(str(CHAVES.index(p) + 1) for p in l), x, y, ro, es, n, '; o 2º lugar, %+.1f, %+.1f, tem %.3f' % (ou[3], ou[4], ou[0]) if ou else ''))
        for i, p in enumerate(l): inicio[p] = (T[i, 0] + x, T[i, 1] + y)
    # O ACERTO: cada um procura o melhor lugar no satélite perto de onde o conjunto o pôs, e a amarra resolve de novo com essas âncoras
    for raio in (1.5, 1.0):
        gr = np.arange(-raio, raio + .01, 0.15); X, Y = np.meshgrid(gr, gr); ancora = {}; claros = []
        for p, (u, v) in inicio.items():
            S = le(MAPA[p], u - base[p][0] + X, v - base[p][1] + Y); j, i = np.unravel_index(int(S.argmax()), S.shape); n = float(S[j, i]); ou = float(S[np.hypot(X - X[j, i], Y - Y[j, i]) > 0.9].max()); ancora[p] = (u, v, 1.6)
            if n > .15 and ou < .8 * n: ancora[p] = (u + float(X[j, i]), v + float(Y[j, i]), 0.6); claros.append(CHAVES.index(p) + 1)
            if p in fixo: ancora[p] = (base[p][0] + fixo[p][0], base[p][1] + fixo[p][1], 0.2)
        pos, _ = conta(ancora=ancora, inicio=inicio, voltas=12); RAMPA = rampas(); inicio = {p: pos[p][:2] for p in pos}
    log('no satélite se vê bem o chão de %d: %s' % (len(claros), ', '.join(map(str, claros))))
    import panoramas_amarrados as pa
    json.dump([[round(x, 2), round(y, 2), round(z + 2.5, 2), k] for x, y, z, k in pa.resolver.nuvem], open(os.path.join(PSV, (OPT.get('saida') or 'desvios.json').replace('desvios', 'nuvem')), 'w'))      # (a altura, do chão)
    for p in inicio: x, y = inicio[p][0] - base[p][0], inicio[p][1] - base[p][1]; out[p] = {'du': round(x, 2), 'dv': round(y, 2), 'rumo': round(pos[p][2], 2), 'h': round(pos[p][3], 2), 'nivel': [round(a, 2) for a in pos[p][5]], 'rampa': list(RAMPA.get(p, (0, 0))), 'nota': round(float(le(MAPA[p], x, y)), 3) if p in MAPA else 0, 'pontos': pos[p][4], 'grupo': sum(1 for q in grupo if grupo[q] == grupo[p])}
    for p in ids:
        if p in out: continue
        if p in fixo: out[p] = {'du': fixo[p][0], 'dv': fixo[p][1], 'nota': 1.0, 'grupo': 1}; continue
        # (o que não amarrou em ninguém: o melhor lugar dele perto do desvio dos vizinhos)
        vz = sorted((math.hypot(base[p][0] - base[q][0], base[p][1] - base[q][1]), q) for q in out if out[q]['grupo'] > 1)[:3]
        if p not in MAPA: continue
        mx, my = (np.mean([out[q]['du'] for _, q in vz]), np.mean([out[q]['dv'] for _, q in vz])) if vz and PANOS[p].get('data') == PANOS[vz[0][1]].get('data') else (0, 0)
        b = max(_picos(MAPA[p], 14), key=lambda x: x[2] - 0.03 * math.hypot(x[0] - mx, x[1] - my)); out[p] = {'du': round(b[0], 2), 'dv': round(b[1], 2), 'nota': round(b[2], 3), 'grupo': 1}
    for p in sorted(out, key=CHAVES.index): q, o = PANOS[p], out[p]; log('panorama %3d (%s, %s) em %.0f, %.0f: %+.1f, %+.1f · nota %.2f%s' % (CHAVES.index(p) + 1, q.get('rua'), q.get('data'), *base[p], o['du'], o['dv'], o['nota'], ' · %d pontos, rumo %+.1f°, altura %+.1f, rampa %.1f%%' % (o['pontos'], o['rumo'], o['h'], 100 * math.hypot(*o['rampa'])) if o['grupo'] > 1 else ' · SOLTO: conferir com `provas`'))
    json.dump(out, open(os.path.join(PSV, OPT.get('saida') or 'desvios.json'), 'w'), indent=0); log('%d panoramas · cota do dia: %d' % (len(out), sv.gastar(0)))


def alinhar_sozinhos():
    global SO_PRUMO; SO_PRUMO = True
    """o desvio de cada panorama usado nas casas (ou a até --perto m de uma), em metros no quadro da ficha"""
    perto = float(OPT.get('perto') or 0); usados = set()
    for k in os.listdir(SAIDA) if os.path.isdir(SAIDA) else []:
        a = os.path.join(SAIDA, k, 'info.json')
        if os.path.exists(a): usados |= {f.get('chave') or CHAVES[f['pano'] - 1] for f in json.load(open(a)).get('fotos', {}).values()}
    if not usados or perto:
        fr = [c['frente'] for c in casas().values() if c.get('frente')]
        for pid, q in PANOS.items():
            if any(LineString(f).distance(Point(q['u'], q['v'])) < 22 for f in fr): usados.add(pid)
    TETO = float(OPT.get('salto') or 45)      # (o quanto um salto de um panorama pro vizinho do mesmo dia custa, no máximo: `--salto=12` deixa a corrente pular)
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
        x, y = C[b][j][0] - C[a][i][0], C[b][j][1] - C[a][i][1]; liso = -0.05 * min(TETO, (math.hypot(x, y) / (0.35 + 0.03 * dist(a, b))) ** 2)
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
                        z = par(p, f); kk = z.shape[0] // 2; c2, r2 = int(round(kk + (out[f]['du'] - x) / PASSO)), int(round(kk - (out[f]['dv'] - y) / PASSO)); t += (1.2 * float(z[r2, c2]) if 0 <= c2 <= 2 * kk and 0 <= r2 <= 2 * kk else 0) - 0.05 * min(TETO, ((out[f]['du'] - x) ** 2 + (out[f]['dv'] - y) ** 2) / (0.35 + 0.03 * dist(p, f)) ** 2)
                    if melhor is None or t > melhor[0]: melhor = (t, x, y)
            out[p].update(du=round(melhor[1], 2), dv=round(melhor[2], 2))
    for p in sorted(out, key=CHAVES.index): q = PANOS[p]; log('panorama %3d (%s, %s) em %.0f, %.0f: %+.1f, %+.1f · nota %.2f, o %dº pico' % (CHAVES.index(p) + 1, q.get('rua'), q.get('data'), *base[p], out[p]['du'], out[p]['dv'], out[p]['nota'], out[p]['pico']))
    json.dump(out, open(os.path.join(PSV, OPT.get('saida') or 'desvios.json'), 'w'), indent=0); log('%d panoramas · cota do dia: %d' % (len(out), sv.gastar(0)))


def procurar():
    """mais panoramas onde falta (um buraco na faixa, uma casa que ninguém vê de frente): pergunta ao Google o que há perto de cada ponto
    pedido (--pontos="u,v;u,v", até --raio metros) e põe no fim do panos.json (os números dos outros não mudam). Só os do carro do Google:
    as esferas de gente ficam de fora. Depois, `alinhar` de novo"""
    pts = [tuple(map(float, p.split(','))) for p in OPT['pontos'].split(';')]; raio = int(float(OPT.get('raio') or 9)); ses = sessao('streetview'); arq = os.path.join(PSV, 'panos.json'); T = json.load(open(arq)); novos = 0
    r = sv.pedir('streetview/panoIds?session=%s' % ses, {'locations': [dict(zip(('lat', 'lng'), Q.latlon(x, y))) for x, y in pts], 'radius': raio})['panoIds']
    for (x, y), pid in zip(pts, r):
        if not pid: log('%.0f, %.0f: nada a %d m' % (x, y, raio)); continue
        m = sv.pedir('streetview/metadata?session=%s&panoId=%s' % (ses, pid)); u, v = Q.uv(m['lat'], m['lng']); eh = 'Google' in str(m.get('copyright', 'Google')); nome = next((c['longName'] for c in m.get('addressComponents', []) if 'route' in c.get('types', [])), '')
        log('%.0f, %.0f: %s em %.1f, %.1f (%s, %s)%s' % (x, y, pid, u, v, m.get('date'), nome, ' — já tinha' if pid in T else '' if eh else ' — esfera de usuário, fora'))
        if pid in T or not eh: continue
        T[pid] = {'u': round(u, 1), 'v': round(v, 1), 'rumo': m['heading'], 'data': m.get('date'), 'rua': nome, 'rua_mapa': nome, 'num': next((c['longName'] for c in m.get('addressComponents', []) if 'street_number' in c.get('types', [])), '')}; novos += 1
    json.dump(T, open(arq, 'w'), ensure_ascii=False, indent=0); log('%d novos, %d ao todo' % (novos, len(T)))


def _puxa(a, bloco=40.0):
    """o contraste puxado em volta de cada ponto: o que está na sombra aparece como o que está no sol"""
    a = np.asarray(a, np.float32); z = a @ np.array([.3, .59, .11], np.float32); m = _alisa(z, bloco); s = np.sqrt(_alisa((z - m) ** 2, bloco)) + 3; return np.clip(128 + (a - m[..., None]) / s[..., None] * 46, 0, 255)


def provas():
    """pra escolher no olho: cada panorama pedido (uma linha) posto no satélite de contraste puxado em cada lugar que a conta achou
    possível (o 1º quadro é o de agora, em desvios.json). O certo é o que emenda: o meio-fio, a calçada e a faixa pintada passam do
    disco do panorama pro satélite de fora sem degrau. O número em cima é o desvio, pro `--fixo` do alinhar. `--anda="0,0;0,-2"`: os
    panoramas pedidos andando juntos, uma coluna por passo (pra achar o lugar de um grupo inteiro)"""
    K = int(OPT.get('picos') or 5); rd = float(OPT.get('raio') or 7.5); e = 16; r = rd + 5.5; n = int(2 * r * e); L = []
    for num in OPT['panos'].split(','):
        pid = CHAVES[int(num) - 1]; q = PANOS[pid]; b = (q.get('u0', q['u']), q.get('v0', q['v'])); at = (q['u'] - b[0], q['v'] - b[1]); m = encaixe(dict(q, u=b[0], v=b[1]), pid); c = [(at[0], at[1], 0.0)]
        if OPT.get('anda'): c = [(at[0] + float(t.split(',')[0]), at[1] + float(t.split(',')[1]), 0.0) for t in OPT['anda'].split(';')]
        for x in ([tuple(float(y) for y in t.split(',')) + (0.0,) for t in OPT['lugares'].split(';')] if OPT.get('lugares') else []) + ([] if OPT.get('anda') else _picos(m, 18)):
            if len(c) <= K and all(math.hypot(x[0] - y[0], x[1] - y[1]) > 1.2 for y in c): c.append(x)
        xs = (np.arange(n) + 0.5) / e - r; X, Y = np.meshgrid(xs, -xs); W = Image.new('RGB', ((n + 6) * len(c), n + 6))
        for i, (du, dv, no) in enumerate(c):
            U, V = X + b[0] + du, Y + b[1] + dv; f = _puxa(sat_em(U, V)[0]); D = np.hypot(X, Y); g = _puxa(amostrar(pid, np.degrees(np.arctan2(SN * X - CS * Y, CS * X + SN * Y)), chao_em(pid, X, Y), 4)); M = (D < rd) & (D > 2.2); f[M] = g[M]
            im = Image.fromarray(f.astype(np.uint8)); d0 = ImageDraw.Draw(im); d0.ellipse([(r - rd) * e, (r - rd) * e, (r + rd) * e, (r + rd) * e], outline=(255, 90, 90)); d0.text((6, 4), '%s%s: %.1f,%.1f%s' % ('agora ' if i == 0 else '', num, du, dv, ' · %.2f' % no if i else ''), fill=(255, 255, 0), font=F1, stroke_width=2, stroke_fill=(0, 0, 0)); W.paste(im, (i * (n + 6), 0))
        L.append(W)
    o = Image.new('RGB', (max(i.width for i in L), sum(i.height for i in L))); y = 0
    for i in L: o.paste(i, (0, y)); y += i.height
    o.thumbnail((2000, 2400)); o.save(OPT['saida'], quality=88); log('%s: %d panoramas' % (OPT['saida'], len(L)))


def nuvem():
    """OS PONTOS DAS FACHADAS que a amarra mediu (a mesma quina vista de dois ou mais carros), por cima do satélite de contraste puxado:
    verde até 1 m do chão, amarelo até 3, laranja até 6, vermelho mais alto. A linha dos pontos é a parede de verdade: tem de cair no
    muro e na frente das casas do satélite (o que é alto aparece no satélite deslocado; o que é baixo, no lugar). `--anda=du,dv` mostra
    como ficaria; `--tombo=ku,kv` põe cada ponto onde o satélite o mostra: os altos têm de cair na beira do telhado"""
    u0, v0, u1, v1 = sorted_quadro(OPT['quadro']); e = float(OPT.get('px') or 14); W, H = int((u1 - u0) * e), int((v1 - v0) * e); U, V = np.meshgrid(u0 + (np.arange(W) + .5) / e, v1 - (np.arange(H) + .5) / e); a = [float(x) for x in (OPT.get('anda') or '0,0').split(',')]; tb = [float(x) for x in (OPT.get('tombo') or '0,0').split(',')]
    im = Image.fromarray(_puxa(sat_em(U, V)[0], 3.0 * e).astype(np.uint8)); d = ImageDraw.Draw(im); X = lambda u, v: ((u - u0) * e, (v1 - v) * e)
    for u, v, z, k in sorted(json.load(open(os.path.join(PSV, OPT.get('nuvem') or 'nuvem.json'))), key=lambda p: p[2]):
        x, y = X(u + a[0] + tb[0] * z, v + a[1] + tb[1] * z); r = 1.6 if k < 3 else 2.4
        if -5 < x < W + 5 and -5 < y < H + 5 and -.6 < z < 25: d.ellipse([x - r, y - r, x + r, y + r], fill=(60, 255, 90) if z < 1 else (255, 240, 40) if z < 3 else (255, 150, 30) if z < 6 else (255, 50, 50))
    for t in range(math.ceil(u0 / 5) * 5, int(u1) + 1, 5): x = X(t, 0)[0]; d.line([(x, 0), (x, H)], fill=(255, 255, 0), width=1); d.text((x + 2, 2), str(t), fill=(255, 240, 90), font=F1, stroke_width=2, stroke_fill=(0, 0, 0))
    for t in range(math.ceil(v0 / 5) * 5, int(v1) + 1, 5): y = X(0, t)[1]; d.line([(0, y), (W, y)], fill=(255, 255, 0), width=1); d.text((2, y + 1), str(t), fill=(255, 240, 90), font=F1, stroke_width=2, stroke_fill=(0, 0, 0))
    for n, p in enumerate(CHAVES): q = PANOS[p]; x, y = X(q['u'] + a[0], q['v'] + a[1]); 0 < x < W and 0 < y < H and (d.ellipse([x - 5, y - 5, x + 5, y + 5], outline=(255, 90, 255), width=2), d.text((x + 7, y - 8), str(n + 1), fill=(255, 150, 255), font=F1, stroke_width=2, stroke_fill=(0, 0, 0)))
    im.save(OPT['saida'], quality=88); log('%s: %d × %d' % (OPT['saida'], W, H))


def sorted_quadro(t):
    a, b, c, d = (float(x) for x in t.split(',')); return min(a, c), min(b, d), max(a, c), max(b, d)


def _bordas(im):
    """o quanto o satélite muda em cada ponto (a beira de um telhado, de uma janela), igual no sol e na sombra"""
    z = _alisa(_puxa(im, 40) @ np.array([.3, .59, .11], np.float32), 1.0); gy, gx = np.gradient(z); return _alisa(np.hypot(gx, gy), 0.8)


def inclinacao():
    """O TOMBO DO SATÉLITE: ele não olha a prumo, e o que é alto aparece deslocado `k` metros por metro de altura. Acha o k que põe os
    pontos medidos nas fachadas (a nuvem: o lugar e a altura certos) em cima das beiras do satélite. É o `inclinacao` do .chao.json"""
    P = np.array(json.load(open(os.path.join(PSV, OPT.get('nuvem') or 'nuvem.json'))), float); z0_ = float(OPT.get('acima') or 3.2); P = P[(P[:, 2] > z0_) & (P[:, 2] < 40)]; u0, v0, u1, v1 = P[:, 0].min() - 14, P[:, 1].min() - 14, P[:, 0].max() + 14, P[:, 1].max() + 14; e = 9.0
    U, V = np.meshgrid(np.arange(u0, u1, 1 / e), np.arange(v1, v0, -1 / e)); B = _bordas(sat_em(U, V)[0]); B = np.minimum(B, np.percentile(B, 97)); gr = np.arange(-.72, .721, .04); S = np.zeros((len(gr), len(gr))); p = np.minimum(P[:, 2], 14) / 14
    for j, kv in enumerate(gr):
        for i, ku in enumerate(gr): c = np.clip(((P[:, 0] + ku * P[:, 2] - u0) * e).astype(int), 0, B.shape[1] - 1); r = np.clip(((v1 - P[:, 1] - kv * P[:, 2]) * e).astype(int), 0, B.shape[0] - 1); S[j, i] = (B[r, c] * p).sum() / p.sum()
    S = _alisa(S, 0.8); L = []; X, Y = np.meshgrid(gr, gr); T = S.copy()
    for _ in range(4): j, i = np.unravel_index(int(T.argmax()), T.shape); L.append((X[j, i], Y[j, i], T[j, i])); T[np.hypot(X - X[j, i], Y - Y[j, i]) < .16] = -9
    log('o tombo do satélite, em m por m de altura (%d pontos): %s · média %.2f, desvio %.2f' % (len(P), ' | '.join('[%.2f, %.2f] %.2f' % x for x in L), S.mean(), S.std()))


def _linha(P):
    """a linha dos pontos: o ponto e a direção em cada metro"""
    P = np.array(P, float); d = np.hypot(*np.diff(P, axis=0).T); S = np.r_[0, np.cumsum(d)]; T = np.diff(P, axis=0) / d[:, None]
    def em(s): i = np.clip(np.searchsorted(S, s, 'right') - 1, 0, len(T) - 1); q = s - S[i]; return P[i, 0] + T[i, 0] * q, P[i, 1] + T[i, 1] * q, T[i, 0], T[i, 1]
    return em, float(S[-1])


def faixa():
    """A FAIXA DA RUA: um trecho da calçada desenrolado, tudo na mesma régua `s` (metros da ponta esquerda, pra quem olha as casas da rua):
      1. a planta: o satélite atrás da linha dos muros (y até --fundo), já sem o tombo pra altura --alto; os pontos medidos por cima
         (verde baixo, amarelo, laranja, vermelho alto); embaixo da linha branca (y = 0, o pé dos muros), a calçada e a rua, das fotos;
      2. a fachada das casas, sem perspectiva, cada pedaço no plano dele (a varredura diz onde: a linha laranja da planta até 5,1 m de altura,
         a vermelha daí pra cima), e o y de cada parede vai escrito na saída;
      3. o muro, a grade e o portão, no plano y = 0 (com `--muro-varrido`, no plano que a varredura achar: os carros parados enganam).
    z em metros do chão. Tudo se lê direto, em metros de verdade: as fichas saem daqui. `--linha`: o pé dos muros da esquerda pra direita
    (pontos u,v); ou `--calcada=N`, a calçada N do .chao.json. `--recuo="12:20:4.5"`: o plano da parede à mão; `--troca="30:36:17"`:
    outro panorama num pedaço (o de sempre está atrás de uma árvore); `--so-chao`: só a tira da calçada e da rua (pro .chao.json)"""
    CH = json.load(open(os.path.join(ARR, ID + '.chao.json'))) if os.path.exists(os.path.join(ARR, ID + '.chao.json')) else {}
    if OPT.get('linha'): P = [tuple(map(float, p.split(','))) for p in OPT['linha'].split()]
    else:
        c = CH['calcadas'][int(OPT['calcada'])]; P = [tuple(p) for p in c['muro']]; F = LineString(c['fio']); a, b = np.array(P[0]), np.array(P[-1]); q = F.interpolate(F.project(Point(P[len(P) // 2]))); m = np.array(P[len(P) // 2]); i = max(1, len(P) // 2); t = np.array(P[i]) - np.array(P[i - 1])
        if t[1] * (q.x - m[0]) - t[0] * (q.y - m[1]) < 0: P = P[::-1]
    em, L = _linha(P); k = [float(x) for x in OPT['tombo'].split(',')] if OPT.get('tombo') else CH.get('inclinacao', [0, 0]); alto, fundo, cal, zt, e = float(OPT.get('alto') or 4), float(OPT.get('fundo') or 18), float(OPT.get('rua') or 6), float(OPT.get('teto') or 9.5), float(OPT.get('px') or 44); de, ate = float(OPT.get('de') or 0), min(L, float(OPT.get('ate') or L)); passo = float(OPT.get('passo') or 22)
    N = np.array(json.load(open(os.path.join(PSV, 'nuvem.json'))), float) if os.path.exists(os.path.join(PSV, 'nuvem.json')) else np.zeros((0, 4))
    # (a nuvem na régua da faixa)
    lin = LineString(P); nu = []
    for u, v, z, n in N:
        p = Point(u, v)
        if lin.distance(p) < fundo + 2: s = lin.project(p); x, y, tx, ty = em(np.array([s])); d = float((u - x[0]) * -ty[0] + (v - y[0]) * tx[0]); (0 < s < L or abs((u - x[0]) * tx[0] + (v - y[0]) * ty[0]) < .3) and nu.append((s, d, z))
    nu = np.array(nu) if nu else np.zeros((0, 3)); anos = [float((q.get('data') or '2010-01')[:4]) + float((q.get('data') or '2010-01')[5:7] or 1) / 12 for q in PANOS.values()]; so = {int(x) for x in OPT['panos'].split(',')} if OPT.get('panos') else None; sem = {int(x) for x in (OPT.get('sem') or '0').split(',')}
    vale = [(i + 1, p, q, max(anos) - anos[i]) for i, (p, q) in enumerate(PANOS.items()) if (p in DESVIOS or not DESVIOS) and (not so or i + 1 in so) and i + 1 not in sem and lin.distance(Point(q['u'], q['v'])) < 24]
    def varre(s, z0, z1, ys, larg=2.4):
        """A VARREDURA: põe duas fotos vizinhas em cada plano y e vê onde elas dizem a mesma coisa — ali está a parede. Devolve o y em
        cada metro (a cada 25 cm) e o quanto as fotos concordam. É a estéreo de sempre, com as câmeras no lugar certo"""
        import cv2
        R = 10; S = np.arange(s[0] - 1.5, s[-1] + 1.5, 1 / R); S = np.clip(S, 0, L); Z = np.arange(z1, z0, -1 / R); x, y, tx, ty = em(S); nota = np.zeros((len(ys), len(S))); peso = np.zeros(len(S)) + 1e-3; J = []
        for n, p, q, idade in vale:
            al = (q['u'] - x) * tx + (q['v'] - y) * ty; pe = (q['u'] - x) * ty - (q['v'] - y) * tx
            if np.abs(al).min() > 13 or np.median(pe) < 2: continue
            r = RAMPA.get(p, (0, 0)); I = []
            for d in ys: du, dv = x - ty * d - q['u'], y + tx * d - q['v']; ch = r[0] * du + r[1] * dv; g = cv2.GaussianBlur(cv2.cvtColor(_raio(p, np.broadcast_to(du, (len(Z), len(S))), np.broadcast_to(dv, (len(Z), len(S))), Z[:, None] - 2.5 + ch), cv2.COLOR_RGB2GRAY).astype(np.float32), (0, 0), 1.3); g = g - cv2.GaussianBlur(g, (0, 0), 8); I.append(g / (np.sqrt(cv2.GaussianBlur(g * g, (0, 0), 10)) + 5))
            J.append((np.stack(I), al, q.get('data')))
        w = int(larg * R) | 1; cx = lambda m: cv2.blur(m, (w, 1), borderType=cv2.BORDER_REPLICATE)
        for i in range(len(J)):
            for j in range(i + 1, len(J)):
                A, a1, d1 = J[i]; B, a2, d2 = J[j]; pp = np.exp(-(np.abs(a1) + np.abs(a2)) / 14) * (1 if d1 == d2 else .55) * (np.abs(a1 - a2) > 5) * (np.abs(a1 - a2) < 32)
                if pp.max() < .02: continue
                c = lambda U_, V_: cx((U_ * V_).mean(1).astype(np.float32)); sab, saa, sbb = c(A, B), c(A, A), c(B, B); nota += pp * np.clip(sab / np.sqrt((saa + .12) * (sbb + .12)), 0, 1); peso += pp
        N_ = nota / peso
        # (os pontos medidos pela amarra, nesta altura, também votam)
        for q_, d_, h_ in nu[(nu[:, 2] > z0) & (nu[:, 2] < z1)] if len(nu) else []: N_ += .13 * np.exp(-.5 * ((np.asarray(ys)[:, None] - d_) / .22) ** 2 - .5 * ((S[None] - q_) / .8) ** 2)
        N_ = np.minimum(N_, .9); k_ = np.arange(0, len(S), R // 4); C_ = N_[:, k_]; Y = np.asarray(ys); D2 = np.abs(Y[:, None] - Y[None]); pula = np.where(D2 < .02, 0, np.where(D2 < .25, .05, .34 + .02 * D2)); T_ = C_[:, 0].copy(); volta = []
        for i in range(1, C_.shape[1]): M = T_[None] - pula; b_ = M.argmax(1); volta.append(b_); T_ = M.max(1) + C_[:, i]
        o = [int(T_.argmax())]
        for b_ in reversed(volta): o.append(int(b_[o[-1]]))
        o = np.array(o[::-1]); return S[k_], Y[o], C_[o, np.arange(len(o))]
    def parede(s):
        """o plano da parede em cada metro, em três alturas: o muro (0,3 a 2 m), o térreo (2,6 a 5) e o andar de cima (5,2 a 9)"""
        out = []
        for nome_, z0, z1, ys, pd in (('muro', .3, 2.0, [0.0], 0.0) if 'muro-varrido' not in OPT else ('muro', .3, 2.0, np.arange(-2.2, 6.01, .2), 0.0), ('térreo', 2.6, 5.0, np.arange(-1.4, 10.01, .2), float(OPT.get('padrao') or 3)), ('em cima', 5.2, min(9.0, zt), np.arange(-1.4, 12.01, .2), None)):
            if len(ys) == 1: out.append(np.zeros(len(s))); continue
            S, Y, C_ = varre(s, z0, z1, ys); o = np.interp(s, S, Y)
            # (o pedaço em que as fotos não concordam fica com o vizinho que concorda)
            fr = np.interp(s, S, C_) < .42; seg = []; i = 0
            while i < len(S):
                j = i
                while j < len(S) and abs(Y[j] - Y[i]) < .31: j += 1
                if a <= S[min(j, len(S)) - 1] and S[i] <= b and j - i >= 3: seg.append('%.1f–%.1f: %+.1f (%.2f)' % (max(a, S[i]), min(b, S[j - 1]), np.median(Y[i:j]), C_[i:j].mean()))
                i = j
            log('  %s · %s' % (nome_, ' | '.join(seg)))
            if fr.all(): o[:] = pd if pd is not None else out[-1]
            elif fr.any(): bom = np.flatnonzero(~fr); o[fr] = o[bom[np.abs(bom[None] - np.flatnonzero(fr)[:, None]).argmin(1)]]
            # (em degraus: cada pedaço no y do meio dele)
            o2 = o.copy(); i = 0
            while i < len(o):
                j = i + 1
                while j < len(o) and abs(o[j] - o[j - 1]) < .08: j += 1
                o2[i:j] = np.median(o[i:j]); i = j
            out.append(o2)
        for t in (OPT.get('recuo') or '').split(';'):
            # (à mão: "12:20:4.5" nas duas alturas da casa; "muro:12:20:0.5" ou "cima:12:20:6" numa só)
            if t: c = t.split(':'); qual = {'muro': [0], 'terreo': [1], 'cima': [2]}.get(c[0]); c = c[1:] if qual else c; m_ = (s >= float(c[0])) & (s <= float(c[1])); [out[i].__setitem__(m_, float(c[2])) for i in (qual or [1, 2])]
        return out
    def quem(s, d):
        x, y, tx, ty = em(s); fu, fv = x - ty * d, y + tx * d; m = np.full(len(s), 1e9); w = np.zeros(len(s), int)
        for j, (n, p, q, idade) in enumerate(vale):
            du, dv = q['u'] - fu, q['v'] - fv; al, pe = np.abs(du * tx + dv * ty), du * ty - dv * tx; c = np.where(pe > 1.5, al + .12 * pe + .55 * idade, 1e8); g = c < m; m[g] = c[g]; w[g] = j
        # (sem pedacinhos de menos de 1 m)
        for t in (OPT.get('troca') or '').split(';'):
            if t: a, b, n = t.split(':'); j = [i for i, v_ in enumerate(vale) if v_[0] == int(n)]; j and w.__setitem__((s >= float(a)) & (s <= float(b)), j[0])
        return w, fu, fv
    def plano(s, d, z0, z1, corte=None):
        # (corte: (o plano de cima, a altura em que ele começa))
        Wp, Hp = len(s), int((z1 - z0) * e); Z = z1 - (np.arange(Hp) + .5) / e; o = np.zeros((Hp, Wp, 3), np.uint8); w, fu, fv = quem(s, d); i = 0; cortes = []; alto_ = Z > (corte[1] if corte else 1e9)
        if corte: fu2, fv2 = quem(s, corte[0])[1:]
        while i < Wp:
            j = i
            while j < Wp and w[j] == w[i]: j += 1
            n, p, q, _ = vale[w[i]]; r = RAMPA.get(p, (0, 0)); du, dv = np.meshgrid(fu[i:j] - q['u'], np.ones(Hp))[0], np.meshgrid(fv[i:j] - q['v'], np.ones(Hp))[0]
            if corte: du[alto_] = fu2[i:j] - q['u']; dv[alto_] = fv2[i:j] - q['v']
            ch = r[0] * du + r[1] * dv; o[:, i:j] = np.asarray(amostrar(p, np.degrees(np.arctan2(SN * du - CS * dv, CS * du + SN * dv)), np.arctan2(Z[:, None] - 2.5 + ch, np.hypot(du, dv)), 4)); cortes.append((i, n, PANOS[p].get('data'))); i = j
        im = Image.fromarray(o); g = ImageDraw.Draw(im)
        for z in range(math.ceil(z0), int(z1) + 1): y = (z1 - z) * e; g.line([(0, y), (Wp, y)], fill=(255, 60, 60) if z == 0 else (200, 200, 200), width=1); g.text((2, y - 14), str(z), fill=(255, 240, 90), font=F2, stroke_width=1, stroke_fill=(0, 0, 0))
        for i, n, dt in cortes: g.line([(i, 0), (i, Hp)], fill=(255, 80, 255), width=1); g.text((i + 3, 16), 'pano %d (%s)' % (n, dt), fill=(255, 150, 255), font=F2, stroke_width=2, stroke_fill=(0, 0, 0))
        return im
    a = de; n_ = 0; arq = OPT['saida']
    while a < ate - 0.5:
        b = min(ate, a + passo); b = ate if ate - b < 4 else b; s = np.arange(a, b, 1 / e); s = s[:int((b - a) * e)]; Wp = len(s); so_chao = 'so-chao' in OPT; so_chao or log('s de %.1f a %.1f: o y de cada parede (o quanto as fotos concordam: abaixo de 0,45, conferir)' % (a, b)); dm, d, dc = [np.zeros(Wp)] * 3 if so_chao else parede(s); x, y, tx, ty = em(s); L_ = []
        if 'so-planos' in OPT: a = b; continue
        # 1. a planta
        ya, yb = fundo, -cal; Hp = int((ya - yb) * e); Y = ya - (np.arange(Hp) + .5) / e; U = x[None] - ty[None] * Y[:, None]; V = y[None] + tx[None] * Y[:, None]; cs = Y > .15; pl = np.zeros((Hp, Wp, 3), np.float32); pl[cs] = np.asarray(sat_em(U[cs] + k[0] * alto, V[cs] + k[1] * alto)[0], np.float32); nc = ~cs; G = pl[nc]; Ug, Vg = U[nc], V[nc]; m = np.full(Ug.shape, 13.0); w = np.full(Ug.shape, -1); G[:] = np.asarray(sat_em(Ug, Vg)[0], np.float32)
        for j, (n, p, q, idade) in enumerate(vale): r = np.hypot(Ug - q['u'], Vg - q['v']); r = np.where(r < 2.2, 9 + 2.2 - r, r) + .25 * idade; g = r < m; m[g] = r[g]; w[g] = j
        for j, (n, p, q, _) in enumerate(vale):
            g = w == j
            if g.any(): du, dv = Ug - q['u'], Vg - q['v']; js, is_ = np.nonzero(g); jj = slice(js.min(), js.max() + 1); ii = slice(is_.min(), is_.max() + 1); im = np.asarray(amostrar(p, np.degrees(np.arctan2(SN * du[jj, ii] - CS * dv[jj, ii], CS * du[jj, ii] + SN * dv[jj, ii])), chao_em(p, du[jj, ii], dv[jj, ii]), 4), np.float32); G[jj, ii][g[jj, ii]] = im[g[jj, ii]]
        pl[nc] = G; im = Image.fromarray(np.clip(pl, 0, 255).astype(np.uint8)); g = ImageDraw.Draw(im); X = lambda q, r: ((q - a) * e, (ya - r) * e)
        for r in range(int(yb), int(ya) + 1): c5 = r % 5 == 0; g.line([X(a, r), X(b, r)], fill=(255, 255, 255) if r == 0 else (255, 255, 0) if c5 else (150, 150, 150), width=2 if r == 0 else 1); g.text((2, X(a, r)[1] - 14), str(r), fill=(255, 240, 90), font=F2, stroke_width=1, stroke_fill=(0, 0, 0))
        for q, r, z in nu[np.argsort(nu[:, 2])] if len(nu) else []:
            if a < q < b and yb < r < ya: c = X(q, r); g.ellipse([c[0] - 2, c[1] - 2, c[0] + 2, c[1] + 2], fill=(60, 255, 90) if z < 1 else (255, 240, 40) if z < 3 else (255, 150, 30) if z < 6 else (255, 50, 50))
        for dd, cr in ((dc, (255, 90, 90)), (d, (255, 160, 40)), (dm, (255, 245, 60))): g.line([X(q, r) for q, r in zip(s[::6], dd[::6])], fill=cr, width=2)
        L_ = [im] if so_chao else ([] if 'sem-planta' in OPT else [im]) + [plano(s, d, -.4, zt, (dc, 5.1)), plano(s, dm, -.4, 4.2)]
        o = Image.new('RGB', (Wp, sum(i.height + 6 for i in L_)), (20, 20, 22)); yy = 0
        for i in L_:
            g = ImageDraw.Draw(i)
            for t in range(math.ceil(a), int(b) + 1): xx = (t - a) * e; c5 = t % 5 == 0; g.line([(xx, 0), (xx, i.height)], fill=(255, 255, 0) if c5 else (170, 170, 170), width=1); g.text((xx + 2, 1), str(t), fill=(255, 240, 90), font=F1 if c5 else F2, stroke_width=2 if c5 else 1, stroke_fill=(0, 0, 0))
            o.paste(i, (0, yy)); yy += i.height + 6
        n_ += 1; nome = arq if ate - de <= passo + 4 else arq.replace('.jpg', '_%02d.jpg' % n_); o.save(nome, quality=88); log('%s: s de %.1f a %.1f (de %.1f), de (%.1f, %.1f) a (%.1f, %.1f)' % (nome, a, b, L, x[0], y[0], x[-1], y[-1])); a = b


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
        g = np.asarray(amostrar(p, np.degrees(np.arctan2(SN * du - CS * dv, CS * du + SN * dv)), chao_em(p, du, dv), 4 if e > 12 else 3), np.float32); mm = m[j0:j1, i0:i1]; im[j0:j1, i0:i1][mm] = g[mm]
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
    if 'prova' in OPT:
        # (a mesma régua, em cima: o satélite de contraste puxado, sem os panoramas — a faixa pintada e a quina têm de cair no mesmo número)
        f = Image.fromarray(_puxa(sat_em(U, V)[0], 3.0 * e).astype(np.uint8)); d1 = ImageDraw.Draw(f)
        for t in range(math.ceil(u0 / 5) * 5, int(u1) + 1, 5): x = (t - u0) * e; d1.line([(x, 0), (x, H)], fill=(255, 255, 0), width=1); d1.text((x + 2, 2), str(t), fill=(255, 240, 90), font=F1, stroke_width=1, stroke_fill=(0, 0, 0))
        for t in range(math.ceil(v0 / 5) * 5, int(v1) + 1, 5): y = (v1 - t) * e; d1.line([(0, y), (W, y)], fill=(255, 255, 0), width=1); d1.text((2, y + 2), str(t), fill=(255, 240, 90), font=F1, stroke_width=1, stroke_fill=(0, 0, 0))
        o = Image.new('RGB', (W * 2 + 8, H) if H > W else (W, H * 2 + 8)); o.paste(f, (0, 0)); o.paste(im, (W + 8, 0) if H > W else (0, H + 8)); im = o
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
    env = dict(os.environ, PARTES=OPT.get('partes', '1,2,3,4,5,6,7'), VW=str(W0), VH=str(H0), DO_MAPA='1')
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
elif CMD == 'provas': provas()
elif CMD == 'faixa': faixa()
elif CMD == 'procurar': procurar()
elif CMD == 'inclinacao': inclinacao()
elif CMD == 'nuvem': nuvem()
elif CMD == 'jogo': jogo()
elif CMD == 'indice': indice(sorted((d for d in os.listdir(SAIDA) if d.isdigit()), key=int))
else: sys.exit(__doc__)

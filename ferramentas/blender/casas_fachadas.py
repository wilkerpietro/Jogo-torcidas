#!/usr/bin/env python3
"""A FOTO DE FRENTE DE CADA CASA, no Street View e no jogo, lado a lado (dono, 25/12/2026: "Você tá com preguiça de modelar
casa por casa, refaça tudo isso olhando pro padrão que o street view oferece pra fazer detalhadamente").

  python3 ferramentas/blender/casas_fachadas.py <id> PASTA_SV SAIDA [--casas=19,20,35] [--porta=8799] [--ficha=CAMINHO]
                                                [--sem-jogo] [--escolha=ARQ.json] [--por-folha=4]

Pra cada casa medida de arredores/<id>.casas.json (a parede da foto: a `frente` do .fachadas.json, a do .casas.json ou, sem
nenhuma, a parede do contorno que um panorama vê melhor de frente — a ferramenta diz qual achou):
  · o panorama: dos de PASTA_SV/panos.json (streetview.py), o que vê a parede de frente: do lado da rua, de 4 a 40 m, até 62°
    fora da perpendicular, sem outro prédio do mapa entre ele e o meio da parede; ganha o da data da ficha (`foto`), o mais de
    frente e o mais perto de 14 m;
  · a câmera: no lugar do panorama, a 2,5 m do chão, olhando o meio da parede; a abertura cobre a parede (1,5 m a mais de cada
    lado) e do chão ao alto do telhado (a altura da ficha e mais 2,5 m);
  · SAIDA/sv/<k>.jpg, a vista do panorama (1280×720); SAIDA/jogo/<k>.jpg, a mesma câmera na cena do jogo (com o mapa de perto,
    a casa andou com o pedaço dela e a câmera anda junto); SAIDA/vistas.json, as câmeras; SAIDA/folha_NN.jpg, 4 casas por
    folha, a foto e o jogo lado a lado, com o número, a ficha e a nota.
  --escolha=ARQ.json: {"<k>": {"pano": <número do panorama em panos.json, de 1>, "rumo": <graus a mais pra direita>, "abre":
    <graus a mais de abertura>, "dist": <metros a menos até a casa>}} — o panorama e o enquadramento escolhidos à mão, quando
    a árvore ou o caminhão tapam a casa no escolhido.
  --antes=PASTA: a saída de uma rodada anterior; as folhas viram SAIDA/antes_depois_NN.jpg, 3 casas por folha, cada uma
    com a foto, o jogo de antes (PASTA/jogo/<k>.jpg) e o de agora.
  --ficha=CAMINHO: a ficha avulsa (ferramentas/estadios/fichas/<id>.mjs); sem ela, a do fichas.mjs pelo id.
As fotos do Street View ficam fora do repositório (só na pasta SAIDA, que é de trabalho)."""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from shapely.geometry import LineString, Point, Polygon

AQUI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(AQUI, '..', '..'))
ARR = os.path.join(REPO, 'ferramentas', 'estadios', 'arredores')
sys.path.insert(0, AQUI)
import streetview as sv  # noqa: E402  (a vista do panorama)

if len(sys.argv) < 4: sys.exit(__doc__)
ID, PSV, SAIDA = sys.argv[1:4]
OPT = dict((a.split('=', 1) + [''])[:2] for a in sys.argv[4:] if a.startswith('--'))
SO = set(OPT['--casas'].split(',')) if OPT.get('--casas') else None
PORTA = OPT.get('--porta', '8799')
POR_FOLHA = int(OPT.get('--por-folha') or 4)
ESC = json.load(open(OPT['--escolha'])) if OPT.get('--escolha') else {}


def log(*a): print('[fachadas]', *a, flush=True)


def carregar_mjs(caminho, expr):
    """o módulo do mapa (osm.mjs, perto.mjs) lido pelo node: `expr` sobre `m` (o módulo) vira JSON"""
    js = ("import(require('url').pathToFileURL(process.argv[1]).href).then(m => { process.stdout.write(JSON.stringify(%s)); })"
          ".catch(e => { console.error(e.message); process.exit(1); })" % expr)
    return json.loads(subprocess.run(['node', '-e', js, caminho], capture_output=True, text=True, check=True).stdout)


CASAS = json.load(open(os.path.join(ARR, ID + '.casas.json')))['predios']
OSM = carregar_mjs(os.path.join(ARR, ID + '.osm.mjs'), '{ norte: m.default.norte || 0, predios: m.default.predios.map(p => p.pts) }')
PERTO = os.path.join(ARR, ID + '.perto.mjs')
PEDACOS = carregar_mjs(PERTO, 'm.PEDACOS || []') if os.path.exists(PERTO) else []
FACH = os.path.join(ARR, ID + '.fachadas.json')
FACHADAS = json.load(open(FACH)).get('casas', {}) if os.path.exists(FACH) else {}
NORTE = float(OSM['norte'])
SN, CS = math.sin(math.radians(NORTE)), math.cos(math.radians(NORTE))
POLIS = [Polygon(p).buffer(0) for p in OSM['predios'] if len(p) >= 3]
PANOS = json.load(open(os.path.join(PSV, 'panos.json'))); CHAVES = list(PANOS)


def bussola(du, dv):
    """a direção (du, dv) do quadro em graus de bússola (a conta de streetview.Quadro.rumo)"""
    e = SN * du - CS * dv; n = CS * du + SN * dv
    return math.degrees(math.atan2(e, n)) % 360


def andou(c):
    """quanto o pedaço do mapa de perto que leva o ponto andou (aproximar_arredores.py)"""
    for p in PEDACOS:
        if Polygon(p['poli']).buffer(0).contains(Point(c)): return p['d']
    return [0.0, 0.0]


def frente_achada(ca):
    """a casa sem a parede da foto: a parede do contorno (de 3 m ou mais) que um panorama vê melhor de frente"""
    c = Point(ca['c']); eu = min(POLIS, key=lambda q: q.distance(c)) if POLIS else None
    if eu is None or eu.distance(c) > 3 or eu.geom_type != 'Polygon': return None
    pts = list(eu.exterior.coords)[:-1]; melhor = None
    for i in range(len(pts)):
        a, b = pts[i], pts[(i + 1) % len(pts)]
        if math.hypot(b[0] - a[0], b[1] - a[1]) < 3: continue
        cc = camera(None, dict(ca, frente=[list(a), list(b)]), so_nota=True)
        if cc is not None and (melhor is None or cc < melhor[0]): melhor = (cc, [[round(a[0], 1), round(a[1], 1)], [round(b[0], 1), round(b[1], 1)]])
    return melhor[1] if melhor else None


def camera(k, ca, so_nota=False):
    (ax, ay), (bx, by) = ca['frente']; L = math.hypot(bx - ax, by - ay)
    if L < 1: return None
    tx, ty = (bx - ax) / L, (by - ay) / L; mx, my = (ax + bx) / 2, (ay + by) / 2
    cx, cy = ca['c']; nx, ny = ty, -tx
    if nx * (mx - cx) + ny * (my - cy) < 0: nx, ny = -nx, -ny             # (a normal pra fora da casa, pro lado da rua)
    eu = min(POLIS, key=lambda q: q.distance(Point(cx, cy))) if POLIS else None
    outros = [q for q in POLIS if q is not eu and q.distance(Point(mx, my)) < 60]
    esc = ESC.get(str(k), {})
    cands = []
    for i, kp in enumerate(CHAVES):
        q = PANOS[kp]; wx, wy = q['u'] - mx, q['v'] - my; d = math.hypot(wx, wy)
        if esc.get('pano') and esc['pano'] != i + 1: continue
        a = wx * nx + wy * ny
        if not esc.get('pano') and (d < 4 or d > 40 or a < 2.0): continue
        th = math.degrees(math.acos(max(-1.0, min(1.0, a / max(d, 1e-6)))))
        if not esc.get('pano') and th > 62: continue
        visto = LineString([(q['u'], q['v']), (mx + nx * 0.6, my + ny * 0.6)])
        if not esc.get('pano') and any(o.intersects(visto) for o in outros): continue
        nota = th / 62 + abs(d - 14) / 22 + (0 if (q.get('data') or '') == ca.get('foto') else 0.35)
        cands.append((nota, i, kp, d, th))
    if not cands: return None
    if so_nota: return min(cands)[0]
    _, i, kp, d, th = min(cands)
    q = PANOS[kp]; pu, pv, ph = q['u'], q['v'], 2.5
    if esc.get('dist'):                                                     # (a câmera chega mais perto, pela mesma linha)
        f = max(0.2, 1 - float(esc['dist']) / d); pu, pv = mx + (pu - mx) * f, my + (pv - my) * f; d *= f
    h = float(ca.get('h') or 6) + 2.5
    rumo = bussola(mx - pu, my - pv) + float(esc.get('rumo', 0))
    # (a abertura: as duas pontas da parede, 1,5 m pra fora, e do chão ao alto do telhado)
    def ang(x, y): return (bussola(x - pu, y - pv) - rumo + 180) % 360 - 180
    aE, aD = ang(ax - tx * 1.5, ay - ty * 1.5), ang(bx + tx * 1.5, by + ty * 1.5)
    hf = 2 * max(abs(aE), abs(aD)) + 6
    dp = max(2.0, d)
    cima, baixo = math.degrees(math.atan2(h - ph, dp)), math.degrees(math.atan2(-ph, dp))
    incl = (cima + baixo) / 2; vf = (cima - baixo) + 8
    hf = max(hf, math.degrees(2 * math.atan(math.tan(math.radians(vf / 2)) * 16 / 9))) + float(esc.get('abre', 0))
    hf = max(40.0, min(112.0, hf)); vfov = math.degrees(2 * math.atan(math.tan(math.radians(hf / 2)) * 9 / 16))
    # (o alvo: a 10 m na direção do rumo, na inclinação; no quadro do jogo, andado com o pedaço da casa)
    au, av = mx - pu, my - pv; nn = math.hypot(au, av) or 1
    rr = math.radians(float(esc.get('rumo', 0)))
    au, av = (au * math.cos(rr) + av * math.sin(rr)) / nn, (-au * math.sin(rr) + av * math.cos(rr)) / nn
    du_, dv_ = andou(ca['c'])
    alvo = [pu + au * 10 + du_, ph + 10 * math.tan(math.radians(incl)), pv + av * 10 + dv_]
    return {'k': k, 'pano': i + 1, 'chave': kp, 'data': q.get('data'), 'rua': q.get('rua'), 'dist': round(d, 1), 'fora': round(th),
            'rumo': rumo, 'incl': incl, 'hfov': hf, 'v': [round(pu + du_, 2), ph, round(pv + dv_, 2), round(alvo[0], 2), round(alvo[1], 2), round(alvo[2], 2), round(vfov, 2)]}


os.makedirs(os.path.join(SAIDA, 'sv'), exist_ok=True)
cams, sem, achadas = [], [], []
for k, ca in sorted(CASAS.items(), key=lambda x: int(x[0])):
    if SO and k not in SO: continue
    fz = FACHADAS.get(k, {})
    if fz.get('frente'): ca = CASAS[k] = dict(ca, frente=fz['frente'])
    if not ca.get('frente'):
        f = frente_achada(ca)
        if not f: sem.append(k); continue
        ca = CASAS[k] = dict(ca, frente=f, frente_achada=True); achadas.append('%s: %s' % (k, json.dumps(f)))
    c = camera(k, ca)
    if not c: sem.append(k); continue
    cams.append(c)
log('%d casas com a foto de frente; sem panorama que veja a parede: %s' % (len(cams), ','.join(sem) or 'nenhuma'))
if achadas: log('a parede da foto achada (a casa não tinha `frente`; ponha em arredores/%s.fachadas.json se servir):\n   ' % ID + '\n   '.join(achadas))
eqs = {}
for c in cams:
    if c['chave'] not in eqs:
        eqs.clear(); eqs[c['chave']] = Image.open(os.path.join(PSV, 'panos', c['chave'] + '.jpg')).convert('RGB')
    im = sv.vista(eqs[c['chave']], PANOS[c['chave']]['rumo'], c['rumo'], fov=c['hfov'], largura=1280, altura=720, inclina=c['incl'])
    im.save(os.path.join(SAIDA, 'sv', c['k'] + '.jpg'), quality=88)
json.dump([{'nome': c['k'], 'v': c['v'], 'pano': c['pano'], 'data': c['data'], 'dist': c['dist'], 'fora': c['fora']} for c in cams],
          open(os.path.join(SAIDA, 'vistas.json'), 'w'), indent=0)
if '--sem-jogo' not in OPT:
    ficha = OPT.get('--ficha') or (('ferramentas/estadios/fichas/%s.mjs' % ID) if os.path.exists(os.path.join(REPO, 'ferramentas', 'estadios', 'fichas', ID + '.mjs')) else ID)
    subprocess.run(['node', os.path.join(REPO, 'ferramentas', 'estadios', 'vistas.js'), PORTA, ficha, os.path.join(SAIDA, 'vistas.json'), os.path.join(SAIDA, 'jogo')], check=True)

# ---- as folhas: a foto e o jogo lado a lado (com --antes, a foto, o jogo de antes e o de agora) ----
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
F2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
ANTES = OPT.get('--antes')
W, H = (600, 338) if ANTES else (640, 360); linhas = []
if ANTES: POR_FOLHA = int(OPT.get('--por-folha') or 3)
def quadro(p):
    return Image.open(p).convert('RGB').resize((W, H)) if os.path.exists(p) else Image.new('RGB', (W, H), (40, 40, 44))
for c in cams:
    k = c['k']; ca = CASAS[k]; fz = FACHADAS.get(k, {})
    a = Image.open(os.path.join(SAIDA, 'sv', k + '.jpg')).convert('RGB').resize((W, H))
    b = quadro(os.path.join(SAIDA, 'jogo', k + '.jpg'))
    if ANTES:
        Lh = Image.new('RGB', (3 * W + 16, H + 46), (24, 24, 26)); Lh.paste(a, (0, 46)); Lh.paste(quadro(os.path.join(ANTES, 'jogo', k + '.jpg')), (W + 8, 46)); Lh.paste(b, (2 * W + 16, 46))
        d0 = ImageDraw.Draw(Lh)
        d0.text((6, 3), 'casa %s · Street View %s' % (k, (c['data'] or '').replace('-', '/')), fill=(255, 230, 120), font=F)
        d0.text((W + 14, 3), 'antes', fill=(220, 180, 180), font=F); d0.text((2 * W + 22, 3), 'agora (fachada peça por peça)' if fz.get('fachada') else 'agora', fill=(170, 240, 180), font=F)
        d0.text((6, 25), (ca.get('nota') or '')[:200], fill=(210, 210, 210), font=F2)
        linhas.append(Lh); continue
    Lh = Image.new('RGB', (2 * W + 8, H + 46), (24, 24, 26)); Lh.paste(a, (0, 46)); Lh.paste(b, (W + 8, 46))
    d0 = ImageDraw.Draw(Lh)
    n = fz.get('n', ca.get('n')); ter = fz.get('terreo', ca.get('terreo'))
    if ca.get('frente_achada'): d0.text((W - 150, 25), 'parede achada', fill=(255, 140, 90), font=F2)
    d0.text((6, 3), 'casa %s · Street View %s (panorama %d, %.0f m, %d° fora da frente)' % (k, (c['data'] or '').replace('-', '/'), c['pano'], c['dist'], c['fora']), fill=(255, 230, 120), font=F)
    d0.text((W + 14, 3), 'jogo: %s andar(es), térreo %s, telhado %s%s' % (n, ter, ca.get('telhado'), ' · fachada peça por peça' if fz.get('fachada') else ''), fill=(170, 240, 180) if fz.get('fachada') else (200, 220, 255), font=F)
    for x0, cc in ((6, fz.get('parede', ca.get('parede'))), (30, fz.get('parede2', ca.get('parede2')))):
        if cc: d0.rectangle([x0, 24, x0 + 18, 40], fill=cc, outline=(0, 0, 0))
    d0.text((56, 25), (ca.get('nota') or '')[:150], fill=(210, 210, 210), font=F2)
    linhas.append(Lh)
for f in range(0, len(linhas), POR_FOLHA):
    G = linhas[f:f + POR_FOLHA]
    S = Image.new('RGB', (G[0].width, sum(l.height for l in G) + 6 * (len(G) - 1)), (24, 24, 26)); y = 0
    for l in G: S.paste(l, (0, y)); y += l.height + 6
    S.save(os.path.join(SAIDA, ('antes_depois_%02d.jpg' if ANTES else 'folha_%02d.jpg') % (f // POR_FOLHA + 1)), quality=84)
log('folhas: %d em %s' % ((len(linhas) + POR_FOLHA - 1) // POR_FOLHA, SAIDA))

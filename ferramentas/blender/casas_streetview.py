"""AS CASAS EM VOLTA DO ESTÁDIO PELO STREET VIEW E PELO SATÉLITE (dono, 23/12/2026: "Bote o street view pra modelar as casas
ao redor").

Cada prédio do mapa ganha o que a rua e o satélite mostram dele: quantos andares e a altura, a cor da parede (o térreo e o de
cima), o que tem no térreo (loja, garagem, casa, muro, portaria, galpão) e o telhado (o tipo e a cor vistos de cima). As fotos
ficam fora do repositório; entram só as medidas.

  python3 ferramentas/blender/casas_streetview.py <id> PASTA_SV SATELITE.jpg SAIDA/ [--regiao=regiao.json] [--solido=solido.json]
                                                 [--veu=R,G,B]

  PASTA_SV      panos.json e panos/<pano>.jpg: o panorama inteiro (zoom 3, do alto até 45° pra baixo), no quadro ORIGINAL do
                mapa (o <id>.osm.mjs, antes de o bairro andar);
  SATELITE.jpg  o satélite no quadro da ficha a 2 px/m, do tamanho da `meia` do mapa (o do levantamento), ou maior: com o
                SATELITE.json ao lado (U0, U1, V0, V1 e pxm 2), vale o quadro que ele diz (o prédio além da meia também
                ganha o telhado);
  SAIDA/        medidas.json (o que a máquina mediu) e as folhas de conferência, uma figura por prédio: a fachada
                endireitada (a parede do mapa entre os dois traços, as réguas de 3 em 3 m, a altura medida em vermelho), as
                cores achadas e o telhado do satélite.
  --veu=R,G,B   o satélite com véu (a Vila Belmiro, 25/12/2026: a neblina puxa a telha de barro pro malva, R > B > G, e
                todo telhado sai laje ou amianto): R,G,B é a telha típica medida nele (a mediana do teto das casas de telha
                da revisão). Só a direção dessa cor anda até o barro dos outros estádios (150, 110, 91), com o mesmo brilho;
                o cinza, o verde e o azul ficam como estão.

A REVISÃO (arredores/<id>.casas_revisao.json, feita olhando as folhas e, onde a árvore tapa, um segundo panorama de longe e
de lado): por prédio, `n` (andares contando o térreo), `terreo` (loja, garagem, portaria, casa, muro, grade, pilotis, vidro,
galpao, escola, posto), `parede` e `parede2` (a segunda cor), `onde2` (onde ela vai: terreo, faixas — a beira de cada laje —,
varandas, metade — o prédio de duas cores lado a lado —, janelas, portao, muro — o da frente —, letreiro), `telhado` (quando
o satélite engana), `nota` e `fonte` (foto; arvore = tapada, estimado; satelite = sem panorama). Juntando:

  python3 ferramentas/blender/casas_streetview.py juntar <id> SAIDA/medidas.json

grava arredores/<id>.casas.json: cada prédio da região (pelo número dele no <id>.osm.mjs) com `n`, `h`, `terreo`, `parede`,
`parede2` e `onde2`, `telhado`, `teto` (a cor do satélite), `frente` (a parede que dá pra rua) e `c` (o meio, pra conferir que o
número ainda é o mesmo prédio). O prédio sem revisão (o do miolo da quadra, que nenhuma rua mostra) sai do telhado: o de
barro e o de amianto são casa de 2 andares, o claro e liso é galpão, a laje vai de 2 a 4 andares pelo tamanho. Vai pro
aproximar_arredores.py (que leva cada um junto com o prédio, ande ele ou não) e pra cena.

COMO SE MEDE
  - A fachada: a parede do contorno (no sentido anti-horário) que dá pra rua (a 3,5, 6, 9 ou 12 m pra fora dela é rua ou
    calçada, sem outro prédio no meio: o recuo do jardim ou da garagem). O panorama é o que a vê mais de frente, de 4 a 30 m, sem prédio no caminho; o mais novo desempata.
  - Endireitar: cada pixel da parede (de 0 a 30 m de altura, 2 m a mais de cada lado) vem do panorama pelo rumo e pela
    elevação, com a câmera do carro a 2,5 m do chão.
  - A altura: em cada coluna da parede, descendo do alto, onde o céu acaba (o céu é azul ou branco liso; um metro inteiro sem
    céu é o prédio). A mediana das colunas; árvore na frente e prédio mais alto atrás enganam, e a revisão corrige.
  - A cor: os pixels da parede que não são céu, folha nem sombra, agrupados em 4 cores; vale a do grupo maior. O térreo (0,3 a
    2,7 m) e o de cima (3,3 m até o alto) à parte.
  - O telhado: o satélite dentro do contorno (a beira de fora fica de fora), pixel a pixel: telha se mais de 30% é barro
    (vermelho de verdade, mesmo o velho e escuro: o vermelho menos o azul passa de 30% do brilho), metal se mais de 45% é claro e sem cor, fibro se mais de 40% é azulado (amianto), senão laje. A
    sombra que o prédio alto do lado joga no telhado (escura e azulada) não conta. A cor é a mediana dos pixels da classe (na
    laje, a da metade mais clara); o telhado todo na sombra sobe até um cinza médio.
"""
import json, math, os, sys
from datetime import date
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from shapely.geometry import Polygon, LineString, Point
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'estadios')
HC = 2.5            # a altura da câmera do carro do Google
K = 16              # px por metro da fachada endireitada
HMAX = 30.0
MRG = 2.0
CALC = 2.6
FORA = ('stadium', 'grandstand', 'roof', 'construction', 'ruins')
log = lambda *a: print(*a, flush=True)


class Rumo:
    def __init__(s, norte):
        s.sn, s.cs = math.sin(math.radians(norte)), math.cos(math.radians(norte))

    def __call__(s, du, dv):
        e = s.sn * du - s.cs * dv; n = s.cs * du + s.sn * dv
        return np.degrees(np.arctan2(e, n)) % 360


def endireitar(E, pano, A, B, rumo, hmax=HMAX, k=K, mrg=MRG):
    """a parede A→B de pé, do chão até hmax, vista do panorama (E: o equirretangular em float32), k px por metro"""
    H, W = E.shape[:2]
    ax, ay = A; bx, by = B; L = math.hypot(bx - ax, by - ay); tx, ty = (bx - ax) / L, (by - ay) / L
    nw = int(round((L + 2 * mrg) * k)); nh = int(round(hmax * k))
    s = -mrg + (np.arange(nw) + 0.5) / k; z = hmax - (np.arange(nh) + 0.5) / k
    S_, Z_ = np.meshgrid(s, z)
    px = ax + tx * S_ - pano['u']; py = ay + ty * S_ - pano['v']
    br = rumo(px, py); pt = np.arctan2(Z_ - HC, np.hypot(px, py))
    x = ((br - pano['rumo'] + 180) % 360) / 360 * W; y = (0.5 - pt / math.pi) * H
    x0 = np.floor(x).astype(int); y0 = np.clip(np.floor(y).astype(int), 0, H - 2)
    fx = (x - x0)[..., None]; fy = np.clip(y - y0, 0, 1)[..., None]
    x0 %= W; x1 = (x0 + 1) % W
    c = (E[y0, x0] * (1 - fx) + E[y0, x1] * fx) * (1 - fy) + (E[y0 + 1, x0] * (1 - fx) + E[y0 + 1, x1] * fx) * fy
    return np.clip(c, 0, 255).astype(np.uint8)


def classes(a):
    """céu, folha e sombra de cada pixel (a: HxWx3 uint8)"""
    f = a.astype(np.int16); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    lum = (r + g + b) / 3; sat = f.max(-1) - f.min(-1)
    ceu = ((b > r + 12) & (b >= g) & (lum > 95)) | ((lum > 215) & (sat < 18))
    folha = (g > r + 6) & (g > b + 2) & (lum < 170)
    escuro = lum < 48
    return ceu, folha, escuro


def altura(a, k, L, mrg):
    """onde o céu acaba, coluna a coluna, entre 15% e 85% da parede; None se não achou céu nenhum"""
    ceu, folha, _ = classes(a)
    nh, nw = ceu.shape
    c0, c1 = int((mrg + 0.15 * L) * k), int((mrg + 0.85 * L) * k)
    tops = []
    run = int(1.0 * k)
    for x in range(max(0, c0), min(nw, c1), max(1, k // 4)):
        col = ~ceu[:, x]
        if not ceu[:int(nh * 0.5), x].any(): continue          # (sem céu nenhum na metade de cima: tapado)
        # (desce até o primeiro trecho de `run` pixels seguidos sem céu)
        cnt = 0
        for y in range(nh):
            cnt = cnt + 1 if col[y] else 0
            if cnt >= run: tops.append((nh - (y - run + 1)) / k); break
    if len(tops) < 3: return None, 0
    return float(np.median(tops)), len(tops)


def kmeans_cor(px, n=4, it=12, seed=3):
    if len(px) < 30: return None, 0.0
    rng = np.random.default_rng(seed)
    X = px.astype(np.float32)
    C = X[rng.choice(len(X), n, replace=False)]
    for _ in range(it):
        d = ((X[:, None, :] - C[None]) ** 2).sum(-1); lab = d.argmin(1)
        for j in range(n):
            m = lab == j
            if m.any(): C[j] = X[m].mean(0)
    cnt = np.bincount(lab, minlength=n); j = int(cnt.argmax())
    return '#%02x%02x%02x' % tuple(int(round(v)) for v in C[j]), float(cnt[j] / len(X))


def cor_parede(a, k, L, mrg, z0, z1):
    nh, nw = a.shape[:2]
    y0, y1 = int(max(0, nh - z1 * k)), int(min(nh, nh - z0 * k))
    x0, x1 = int((mrg + 0.1 * L) * k), int((mrg + 0.9 * L) * k)
    if y1 - y0 < 4 or x1 - x0 < 4: return None, 0.0
    blk = a[y0:y1, x0:x1]; ceu, folha, escuro = classes(blk)
    ok = ~(ceu | folha | escuro)
    return kmeans_cor(blk[ok].reshape(-1, 3))


def telhado_sat(SAT, meia, g):
    """o tipo e a cor do telhado na mediana do satélite dentro do contorno (sem a beira de 0,6 m)"""
    gi = g.buffer(-0.6)
    if gi.is_empty or gi.area < 4: gi = g
    gi = max(getattr(gi, 'geoms', [gi]), key=lambda x: x.area)
    pts = [((u + meia[0]) * 2, (meia[1] - v) * 2) for u, v in gi.exterior.coords]
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    x0, x1 = int(max(0, min(xs))), int(min(SAT.shape[1] - 1, max(xs))); y0, y1 = int(max(0, min(ys))), int(min(SAT.shape[0] - 1, max(ys)))
    if x1 - x0 < 1 or y1 - y0 < 1: return None, None
    m = Image.new('L', (x1 - x0 + 1, y1 - y0 + 1), 0); ImageDraw.Draw(m).polygon([(a - x0, b - y0) for a, b in pts], fill=255)
    mk = np.asarray(m) > 0
    if mk.sum() < 4: return None, None
    px = SAT[y0:y1 + 1, x0:x1 + 1][mk].astype(np.float32)
    # (pixel a pixel: o barro é vermelho de verdade, o metal é claro e sem cor, o amianto é azulado; a sombra — escura e
    # azulada, que o prédio alto do lado joga no telhado — não conta pra nenhum, e a cena já tem a sombra dela)
    lu = px.mean(axis=1); st = px.max(axis=1) - px.min(axis=1); R, G, B = px[:, 0], px[:, 1], px[:, 2]
    luz = lu > 70
    cls = {'telha': (R - B > 0.3 * lu) & (R - G > 0.15 * lu) & (lu > 50), 'metal': (lu > 195) & (st < 28), 'fibro': (B > R + 6) & luz & (lu < 190)}
    k = 'telha' if cls['telha'].mean() > 0.3 else 'metal' if cls['metal'].mean() > 0.45 else 'fibro' if cls['fibro'].mean() > 0.4 else 'laje'
    # (a cor: a mediana dos pixels da classe; na laje, a da metade mais clara)
    sel = px[cls[k]] if k != 'laje' else px[lu >= np.percentile(lu, 50)]
    r, gg, b = (float(x) for x in np.median(sel, axis=0))
    lum = (r + gg + b) / 3
    # (o telhado todo na sombra: a cor sobe até um cinza médio, sem o azul do céu)
    if lum < 82:
        f = 82 / max(lum, 1); r, gg, b = r * f, gg * f, b * f
        if k != 'fibro' and b > max(r, gg): b = (b + max(r, gg)) / 2
    return k, '#%02x%02x%02x' % tuple(min(255, int(x)) for x in (r, gg, b))


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if len(a) < 4: sys.exit(__doc__)
    ID, PSV, PSAT, SAIDA = a[:4]
    opt = {x.split('=')[0]: (x.split('=', 1)[1] if '=' in x else True) for x in sys.argv[1:] if x.startswith('--')}
    os.makedirs(SAIDA, exist_ok=True)
    t = open(os.path.join(RAIZ, 'arredores', ID + '.osm.mjs')).read()
    osm = json.loads(t.split('export default ', 1)[1].strip().rstrip(';'))
    # (as casas que o mapa não tem, desenhadas pelo satélite e pelo Street View: depois dos prédios do mapa — contornos.py)
    sys.path.insert(0, RAIZ); import contornos
    mao = contornos.carregar(os.path.join(RAIZ, 'arredores'), ID)
    if mao: log('casas desenhadas: %d (do número %d em diante)' % (len(mao), len(osm['predios']))); osm['predios'] = osm['predios'] + mao
    rumo = Rumo(osm['norte']); meia = osm['meia']
    SAT = np.asarray(Image.open(PSAT).convert('RGB'))
    if opt.get('--veu'):
        # (o véu: c' = c + v·clip((c - cinza de c)·d / |d|², 0, 1,2), d = a telha menos o cinza dela, v = o barro menos a telha)
        telha = np.array([float(x) for x in opt['--veu'].split(',')]); barro = np.array([150.0, 110.0, 91.0])
        d_ = telha - telha.mean(); v_ = barro - telha
        im_ = SAT.astype(np.float32); k_ = np.clip(((im_ - im_.mean(axis=2, keepdims=True)) @ d_) / float(d_ @ d_), 0, 1.2)[..., None]
        SAT = np.clip(im_ + k_ * v_, 0, 255).astype(np.uint8)
        log('o véu do satélite: a telha %s anda até o barro %s' % (telha.round(0).tolist(), barro.round(0).tolist()))
    # (o satélite maior que a meia: o canto de cima à esquerda dele, no lugar da meia)
    sj = os.path.splitext(PSAT)[0] + '.json'
    meia_s = meia
    if os.path.exists(sj):
        j_ = json.load(open(sj))
        if j_.get('pxm') == 2: meia_s = (-j_['U0'], j_['V1'])
    panos = json.load(open(os.path.join(PSV, 'panos.json')))
    REG = None
    if opt.get('--regiao'):
        REG = unary_union([Polygon(p).buffer(0) for p in json.load(open(opt['--regiao']))['regiao']])
    SOL = Polygon(json.load(open(opt['--solido']))).buffer(0) if opt.get('--solido') else None
    # (os prédios do mapa)
    P = []
    for i, p in enumerate(osm['predios']):
        if p['tipo'] in FORA or len(p['pts']) < 3: continue
        g = Polygon(p['pts']).buffer(0)
        if g.is_empty: continue
        if g.geom_type != 'Polygon': g = max(g.geoms, key=lambda x: x.area)
        if g.area < 6: continue
        if SOL is not None and SOL.intersection(g).area > 0.4 * g.area: continue
        P.append((i, orient(g, 1.0), p))
    dentro = [x for x in P if REG is None or REG.intersects(x[1].centroid.buffer(3))]
    log('prédios: %d no mapa, %d na região' % (len(P), len(dentro)))
    todos = STRtree([g for _, g, _ in P])
    VIAS = ('trunk', 'primary', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link', 'residential', 'living_street', 'unclassified', 'pedestrian', 'service')
    via = unary_union([LineString(r['pts']).buffer(r['larg'] / 2 + (0 if r['tipo'] == 'service' else CALC) + 1.5)
                       for r in osm['ruas'] if r['tipo'] in VIAS and not r.get('tunel') and len(r['pts']) > 1])
    VIA = prep(via)
    pids = list(panos); PC = STRtree([Point(panos[k]['u'], panos[k]['v']) for k in pids])
    hoje = date(2026, 12, 23)
    eqs = {}

    def eq(pid):
        if pid not in eqs:
            if len(eqs) > 24: eqs.pop(next(iter(eqs)))
            eqs[pid] = np.asarray(Image.open(os.path.join(PSV, 'panos', pid + '.jpg')).convert('RGB'), dtype=np.float32)
        return eqs[pid]

    med = {}
    for n_, (i, g, p) in enumerate(dentro):
        outros = [P[j][1] for j in todos.query(g.buffer(40)) if P[j][0] != i]
        OUT = prep(unary_union(outros)) if outros else None
        cs = list(g.exterior.coords)
        frentes = []
        for (ax, ay), (bx, by) in zip(cs, cs[1:]):
            L = math.hypot(bx - ax, by - ay)
            if L < 2.5: continue
            nx, ny = (by - ay) / L, -(bx - ax) / L
            mx, my = (ax + bx) / 2, (ay + by) / 2
            # (a rua pode estar logo ali ou atrás do recuo: o jardim, a garagem, o pátio, até 12 m)
            rec = next((t_ for t_ in (3.5, 6.0, 9.0, 12.0) if VIA.contains(Point(mx + nx * t_, my + ny * t_))), None)
            if rec is None: continue
            if OUT and OUT.intersects(LineString([(mx + nx * 0.3, my + ny * 0.3), (mx + nx * rec, my + ny * rec)])): continue
            # (o melhor panorama: o mais de frente, de 4 a 30 m, sem prédio no caminho; o mais novo desempata. Dos quatro
            # melhores, o que tem menos folha na frente da parede — as ruas daqui são de árvore grande)
            cand = []
            for j in PC.query(Point(mx, my).buffer(30)):
                pn = panos[pids[j]]; dx, dy = pn['u'] - mx, pn['v'] - my; d = math.hypot(dx, dy)
                if d < 4 or d > 30: continue
                ca = (dx * nx + dy * ny) / d
                if ca < 0.42: continue
                if OUT and OUT.intersects(LineString([(mx + nx * 0.4, my + ny * 0.4), (pn['u'], pn['v'])])): continue
                ano = int(str(pn.get('data') or '2016')[:4])
                cand.append(((1 - ca) * 40 + abs(d - 12) * 0.45 + (hoje.year - ano) * 1.2, pids[j], d, ca))
            cand.sort()
            best = None
            for sc, pid, d, ca in cand[:4]:
                im_ = endireitar(eq(pid), panos[pid], (ax, ay), (bx, by), rumo, hmax=14.0, k=6)
                z0_, x0_, x1_ = int(im_.shape[0] - 12 * 6), int((MRG + 0.1 * L) * 6), int((MRG + 0.9 * L) * 6)
                _, fl, _ = classes(im_[max(0, z0_):, x0_:x1_])
                verde = float(fl.mean()) if fl.size else 0.0
                sc2 = sc + verde * 60
                if best is None or sc2 < best[0]: best = (sc2, pid, d, ca, verde)
            frentes.append({'A': (ax, ay), 'B': (bx, by), 'L': L, 'pano': best, 'recuo': rec})
        tk, tc = telhado_sat(SAT, meia_s, g)
        m = {'i': i, 'c': [round(g.centroid.x, 1), round(g.centroid.y, 1)], 'area': round(g.area), 'tipo': p['tipo'], 'nome': p.get('nome', ''),
             'telhado': tk, 'teto': tc, 'frentes': len(frentes)}
        vistas = [f for f in frentes if f['pano']]
        if vistas:
            # (a fachada que conta: a mais comprida que tem panorama bom)
            f = max(vistas, key=lambda f: f['L'] - f['pano'][0] * 0.15)
            sc, pid, d, ca, verde = f['pano']
            img = endireitar(eq(pid), panos[pid], f['A'], f['B'], rumo)
            h, ncol = altura(img, K, f['L'], MRG)
            ztop = h if h else 9.0
            c1, f1 = cor_parede(img, K, f['L'], MRG, 3.3, max(3.6, ztop - 0.4)) if ztop > 4 else (None, 0.0)
            c0, f0 = cor_parede(img, K, f['L'], MRG, 0.3, min(2.7, ztop - 0.2))
            m.update({'pano': pid, 'data': panos[pid].get('data'), 'dist': round(d, 1), 'cos': round(ca, 2), 'L': round(f['L'], 1), 'recuo': f['recuo'],
                      'A': [round(x, 2) for x in f['A']], 'B': [round(x, 2) for x in f['B']],
                      'h_auto': round(h, 1) if h else None, 'cols': ncol, 'folha': round(verde, 2), 'cima': c1, 'cima_f': round(f1, 2), 'baixo': c0, 'baixo_f': round(f0, 2)})
            Image.fromarray(img).save(os.path.join(SAIDA, 'f_%d.jpg' % i), quality=86)
        med[str(i)] = m
        if n_ % 25 == 0: log('%d/%d' % (n_, len(dentro)))
    json.dump(med, open(os.path.join(SAIDA, 'medidas.json'), 'w'), ensure_ascii=False, indent=0)
    log('com fachada medida: %d de %d' % (sum(1 for m in med.values() if m.get('pano')), len(med)))


# ---- JUNTAR: a medição e a revisão no arquivo que o mapa e a cena leem
PALETA = ('#e6e4dc', '#dcd8cc', '#e4d9bf', '#d8c8a8', '#d9a08c', '#c9c9c4', '#e2d6c2', '#cfc4b0', '#ddd3c3', '#c9b49a')
TERREO_ALTO = ('loja', 'garagem', 'pilotis', 'galpao', 'vidro', 'escola')


def altura_de(n, terreo):
    """o térreo de 3 m (3,8 com loja, garagem, pilotis ou galpão), os outros andares de 2,9 m; o posto é a cobertura"""
    if terreo == 'posto': return 5.0
    return round(3.0 + (0.8 if terreo in TERREO_ALTO else 0.0) + 2.9 * (n - 1), 1)


def juntar(ID, PMED):
    med = json.load(open(PMED))
    rev = json.load(open(os.path.join(RAIZ, 'arredores', ID + '.casas_revisao.json')))
    out, cont = {}, {}
    for k, m in sorted(med.items(), key=lambda x: int(x[0])):
        r = rev.get(k, {})
        tel = r.get('telhado') or m.get('telhado') or 'laje'
        if r:
            n, terreo, parede, fonte = r['n'], r['terreo'], r['parede'], r.get('fonte', 'foto')
        else:
            a = m['area']
            n = 1 if tel == 'metal' else 2 if tel in ('telha', 'fibro') or a < 120 else 3 if a < 350 else 4
            terreo = 'galpao' if tel == 'metal' else 'casa' if n <= 2 else 'portaria'
            parede, fonte = PALETA[(int(k) * 7 + 3) % len(PALETA)], 'telhado'
        # (o prédio alto não tem telhado de barro nem de amianto à mostra: é laje, e a cor vista de cima continua a do satélite)
        if n >= 5 and tel in ('telha', 'fibro'): tel = 'laje'
        o = {'c': m['c'], 'n': n, 'h': altura_de(n, terreo), 'terreo': terreo, 'parede': parede}
        if r.get('parede2'): o['parede2'] = r['parede2']; o['onde2'] = r.get('onde2', 'terreo')
        o.update(telhado=tel, teto=m.get('teto') or '#8f8d88', fonte=fonte)
        if m.get('A'): o['frente'] = [m['A'], m['B']]
        if m.get('data'): o['foto'] = m['data']
        if r.get('nota'): o['nota'] = r['nota']
        out[k] = o; cont[fonte] = cont.get(fonte, 0) + 1
    falta = sorted(set(rev) - set(out), key=int)
    if falta: log('na revisão e fora da medição (o número do prédio mudou?):', falta)
    # (as datas das fotos que contaram, da mais velha à mais nova)
    fotos = sorted(o['foto'] for o in out.values() if o.get('foto'))
    quando = ' (%s a %s)' % (fotos[0], fotos[-1]) if fotos else ''
    doc = {'sobre': 'As casas em volta do estádio pelo Street View%s e pelo satélite: andares, térreo, cor da '
                    'parede e o telhado (tipo e cor vistos de cima), por prédio do %s.osm.mjs (o número é a posição dele em '
                    '`predios`; `c` é o meio, pra conferir). Gerado por ferramentas/blender/casas_streetview.py juntar.' % (quando, ID),
           'fontes': cont, 'predios': out}
    txt = json.dumps(doc, ensure_ascii=False, indent=0)
    # (um prédio por linha)
    txt = '{"sobre":' + json.dumps(doc['sobre'], ensure_ascii=False) + ',\n"fontes":' + json.dumps(cont, ensure_ascii=False) + ',\n"predios":{\n' + ',\n'.join(
        json.dumps(k) + ':' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in out.items()) + '\n}}\n'
    destino = os.path.join(RAIZ, 'arredores', ID + '.casas.json')
    open(destino, 'w').write(txt)
    log('gravado: %s — %d prédios %s' % (os.path.relpath(destino, os.path.join(RAIZ, '..', '..')), len(out), cont))


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'juntar':
        if len(sys.argv) < 4: sys.exit(__doc__)
        juntar(sys.argv[2], sys.argv[3])
    else:
        main()

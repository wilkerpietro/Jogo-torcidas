"""APROXIMAR OS ARREDORES DO ESTÁDIO (dono, 23/12/2026: "aprimore os arredores do maracanã pra ficar mais reduzido o
quarteirão no mesmo estilo que fizemos no castelão, a jogabilidade fica melhor").

O mesmo jeito do Castelão (arredores_planta.py, "puxar o noroeste"): um PEDAÇO do mapa anda INTEIRO, sem entortar,
deslizando ao longo de uma rua (a fronteira dele corre na beira dessa rua, e ela continua inteira), até a calçada da
rua mais perto do estádio ficar a `folga` m dele. O que estava debaixo de onde o pedaço chega (a esplanada, o
estacionamento, as árvores) sai; o resto fica onde está.

Lê  ferramentas/estadios/arredores/<id>.osm.mjs        (o mapa do OpenStreetMap no quadro da ficha)
    ferramentas/estadios/arredores/<id>.aproximar.json (os pedaços, as ruas de fronteira e as ligações)
    a ficha (pelo node): o contorno do estádio, a fachada, as lajes e o entorno que tem de ficar livre
e grava ferramentas/estadios/arredores/<id>.perto.mjs: o mapa no mesmo formato, e `PEDACOS` (o contorno de cada pedaço
no lugar de antes e quanto ele andou), pra as marcas do dono e o entorno da ficha andarem junto (arredores_marcas.mjs).

O arquivo de pedaços:
  folga     a calçada mais perto fica a quantos metros do que tem de ficar livre (6, como no Castelão);
  calcada   a calçada de cada lado das ruas (a mesma de arredores.mjs, 2,6);
  linhas    { nome: [[u, v], ...] }: as linhas do meio das ruas de fronteira;
  ruas_das_linhas { nome da linha: nome da rua no mapa };
  pedacos   [{ nome, lados: [{ linha, lado: 'oeste'|'leste'|'norte'|'sul', desloca }], rumo: linha, depois, max }]: o
            pedaço é o que fica do `lado` de cada linha, com a linha empurrada `desloca` m pro lado contrário (a beira de
            fora da calçada, se a rua vai junto; a de dentro, com o sinal trocado, se ela fica). Anda no rumo da linha
            `rumo` (da primeira ponta pra última) até a calçada da rua que vai junto ficar a `folga` m, ou `max` m. Com
            `depois`, anda primeiro o que o outro pedaço andou (a rua de baixo dele foi junto com o outro) e então desliza;
  prolongar [{ rua, ponta: [u, v], pedaco, ate }]: a esquina de antes `ponta`, levada pelo pedaço `ate`, cai na linha da
            própria rua (o pedaço desliza nela); a rua segue reta da ponta dela (no lugar de antes, ou andada com o
            `pedaco`) até lá;
  fronteiras os nomes das ruas em que as pontas cortadas na fronteira de um pedaço se apoiam (aparadas ou esticadas até o
            meio delas, se estiverem a até 14 m).

O ESTÁDIO NO MEIO DE QUATRO AVENIDAS (o Mineirão, dono, 24/12/2026: "as avenidas e o que fica do outro lado chegam perto do
estádio"): cada lado anda até a avenida dele ficar a `folga` m, e cada canto anda junto com as duas avenidas que se cruzam
nele, pra elas continuarem retas. As chaves a mais:
  eixos     o rumo (graus, no quadro das marcas) do eixo X de um quadro girado, o das avenidas: `poli` e os rumos 'x+', 'x-',
            'y+', 'y-' são nele;
  pedacos[].poli    o contorno do pedaço no quadro girado (no lugar de `lados`), com `frente`: os nomes das ruas que ele leva e
            que não podem chegar perto do estádio;
  pedacos[].rumo    também 'x+', 'x-', 'y+', 'y-' (o eixo do quadro girado) ou '-<linha>' (a linha ao contrário);
  pedacos[].junto   [{ pedaco, eixo: 'x'|'y' }, { pedaco, linha }]: o canto não procura, anda o que mantém cada avenida que
            ele divide com o vizinho inteira — o mesmo andar do vizinho atravessado à avenida (`eixo` 'y': a avenida corre no
            X; `linha`: a avenida corre na linha) —, e só desliza ao longo dela;
  pedacos[].camada  quem fica por cima onde dois pedaços chegam no mesmo lugar (0; o canto, que leva o cruzamento, por cima
            dos lados): o que o de baixo trazia ali sai;
  livre_entorno     false: só o estádio fica livre (o entorno da ficha — o Mineirinho, a mata — anda com os pedaços);
  leva_entorno      true: o entorno, as reservas e as tiras do ajuste do estádio (arredores_marcas.mjs) saem andados e
            recortados pelos pedaços no mapa de perto (`ENTORNO`, `RESERVAS`, `TIRAS`): a mata que passa de um pedaço pro
            outro se parte em duas.

Por enquanto supõe o norte da ficha igual ao rumo das marcas do dono (sem giro), como no Maracanã.
Sem pedaços (`pedacos: []`), o mapa sai igual, e o mapa de perto só leva as casas do Street View (o Beira-Rio, dono, 24/12/2026:
"Manter e cortar o quadro").
Pra experimentar sem mexer nos arquivos do estádio: APROX_CFG=<outro .json> APROX_SAIDA=<outra saída>.
Se existir arredores/<id>.casas.json (casas_streetview.py juntar), cada prédio leva a ficha dele (`casa`: andares, altura,
térreo, paredes, telhado e a parede da frente, que anda junto). Se existir arredores/<id>.fachadas.json (a fachada peça por
peça pela foto de frente de cada casa, casas_fachadas.py), a casa leva a `fachada` e o que ela corrige na ficha.

  python3 ferramentas/estadios/aproximar_arredores.py estadio-maracana
"""
import json, math, os, subprocess, sys
from pathlib import Path
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union, nearest_points
from shapely import affinity
from shapely.prepared import prep

if len(sys.argv) < 2:
    sys.exit(__doc__)
ID = sys.argv[1]
RAIZ = Path(__file__).resolve().parent
ARR = RAIZ / 'arredores'
t = (ARR / (ID + '.osm.mjs')).read_text()
CAB = t.split('export default ', 1)[0]
OSM = json.loads(t.split('export default ', 1)[1].strip().rstrip(';'))
# (as casas que o mapa não tem, desenhadas pelo satélite e pelo Street View: depois dos prédios do mapa, na mesma ordem de
# casas_streetview.py — contornos.py)
sys.path.insert(0, str(RAIZ)); import contornos
OSM['predios'] = OSM['predios'] + contornos.carregar(ARR, ID)
# (APROX_CFG e APROX_SAIDA: outro arquivo de pedaços e outra saída, pra experimentar sem mexer nos do estádio)
CFG = json.loads(Path(os.environ.get('APROX_CFG') or (ARR / (ID + '.aproximar.json'))).read_text())
FOLGA = CFG.get('folga', 6.0)
CALC = CFG.get('calcada', 2.6)
log = lambda *a: print(*a, flush=True)
r2 = lambda c: [round(c[0], 1), round(c[1], 1)]

# ---- o que tem de ficar livre, da ficha (pelo node): o contorno do estádio (o mesmo dos arredores), a fachada, as lajes e
# o entorno da cena dos arredores (menos o que é marcado `arredores: false`: o que a rua que chega toma o lugar)
JS = r"""
const R = process.argv[1], id = process.argv[2];
const { FICHAS } = await import(R + '/fichas.mjs');
const { solidoDe } = await import(R + '/arredores_padrao.mjs');
const { AJUSTES } = await import(R + '/arredores_marcas.mjs');
const { raioDe } = await import(R + '/estadio_lowpoly.mjs');
const { MARCAS } = await import(R + '/marcas_do_dono.mjs');
/* (o estádio que tem as marcas e o ajuste na própria ficha — `marcas` e `ajusteArredores`, o Jorjão —, e não em
   marcas_do_dono.mjs e AJUSTES: vale o da ficha, como na bancada; sem isso o rumo saía 0 e o giro, o norte inteiro) */
const f = FICHAS[id], RAD = Math.PI / 180, mk = MARCAS[id] || f.marcas || {}, aj = AJUSTES[id] || f.ajusteArredores || {}, out = { solido: solidoDe(f, true), polis: [], circulos: [], giro: (((f.norte || 0) - (mk.rumo || 0)) % 360 + 360) % 360,
  entorno: (aj.entorno || []).filter(e => e.arredores !== false), reservas: aj.reservas || [], tiras: aj.tiras || [] };
const fach = f.fachada && f.fachada.pilares && f.fachada.pilares.contorno;
if (fach) out.polis.push(Array.from({ length: 360 }, (_, i) => { const r = raioDe(i, fach) + (f.fachada.pilares.fundo ? 0 : 0); return [Math.cos(i * RAD) * r, Math.sin(i * RAD) * r]; }));
for (const tl of f.telhados || []) if (tl.arredores !== false && tl.pontos && tl.pontos.length > 2) out.polis.push(tl.pontos);
out.n_fachada = out.polis.length;
for (const e of (aj.entorno || [])) { if (e.arredores === false) continue;
  if (e.tipo === 'cupula') out.circulos.push([e.u, e.v, e.r]);
  else if (e.tipo === 'piso' && e.pts && e.pts.length > 2) out.polis.push(e.pts); }
process.stdout.write(JSON.stringify(out));
"""
r = subprocess.run(['node', '--input-type=module', '-e', JS, 'file://' + str(RAIZ), ID], capture_output=True, text=True, cwd=str(RAIZ))
if r.returncode:
    sys.exit(r.stderr)
F = json.loads(r.stdout)
if abs(F['giro']) > 0.01 and abs(F['giro'] - 360) > 0.01:
    # (os pedaços andam no rumo do levantamento, e o estádio está no da ficha: os dois têm de ser o mesmo)
    if CFG.get('pedacos'):
        sys.exit('o norte da ficha e o rumo das marcas do dono diferem em %.1f°: girar o mapa antes' % F['giro'])
    # (sem pedaços nada anda: o mapa de perto fica no rumo do levantamento, como o .osm.mjs, e a cena gira os dois igual —
    #  a Vila Belmiro, 4,6°, e a Ilha do Retiro, 180°, nas casas pelo Street View de 25/12/2026)
    log('o norte da ficha e o rumo das marcas diferem em %.1f°: sem pedaços, o mapa de perto fica no rumo do levantamento' % F['giro'])
# (`livre_entorno: false`: só o estádio — a fachada e as lajes da ficha —; o entorno anda com os pedaços)
if CFG.get('livre_entorno', True) is False:
    F['polis'], F['circulos'] = F['polis'][:F['n_fachada']], []
LIVRE = unary_union([Polygon(F['solido']).buffer(0)] + [Polygon(p).buffer(0) for p in F['polis']] +
                    [Point(u, v).buffer(rr, 48) for u, v, rr in F['circulos']])
LIVRE_P = prep(LIVRE.buffer(FOLGA - 0.01))
log('o que fica livre: o estádio, %d lajes e pisos, %d cúpula(s)' % (len(F['polis']), len(F['circulos'])))

# ---- os pedaços
LONGE = 6000.0
LINHAS = {k: [tuple(p) for p in v] for k, v in CFG['linhas'].items()}


def estica(pts):
    """a linha com as duas pontas esticadas bem longe, no rumo delas"""
    (x0, y0), (x1, y1) = pts[0], pts[1]
    (a0, b0), (a1, b1) = pts[-2], pts[-1]
    L0 = math.hypot(x1 - x0, y1 - y0) or 1; L1 = math.hypot(a1 - a0, b1 - b0) or 1
    return [(x0 - (x1 - x0) / L0 * LONGE, y0 - (y1 - y0) / L0 * LONGE)] + list(pts) + [(a1 + (a1 - a0) / L1 * LONGE, b1 + (b1 - b0) / L1 * LONGE)]


def lado_de(linha, lado, desloca):
    """o que fica do `lado` da linha (empurrada `desloca` m pro lado contrário)"""
    ln = LineString(estica(LINHAS[linha]))
    # (o lado contrário: oeste → leste, ...; a linha anda pra lá `desloca` m)
    contra = {'oeste': (1, 0), 'leste': (-1, 0), 'norte': (0, -1), 'sul': (0, 1)}[lado]
    o = ln.offset_curve(desloca) if desloca else ln
    # (offset_curve desloca pra esquerda da linha; se a esquerda não é o lado contrário, vai pro outro)
    p0, p1 = LINHAS[linha][0], LINHAS[linha][-1]
    esq = (-(p1[1] - p0[1]), p1[0] - p0[0])
    if desloca and esq[0] * contra[0] + esq[1] * contra[1] < 0:
        o = ln.offset_curve(-desloca)
    cs = list(o.coords)
    if math.dist(cs[0], ln.coords[0]) > math.dist(cs[0], ln.coords[-1]): cs = cs[::-1]
    fora = {'oeste': (-1, 0), 'leste': (1, 0), 'norte': (0, 1), 'sul': (0, -1)}[lado]
    ex = [(cs[-1][0] + fora[0] * LONGE * 2, cs[-1][1] + fora[1] * LONGE * 2), (cs[0][0] + fora[0] * LONGE * 2, cs[0][1] + fora[1] * LONGE * 2)]
    return Polygon(cs + ex).buffer(0)


# (o quadro girado das avenidas: X' no rumo `eixos`)
EIXOS = math.radians(CFG.get('eixos', 0.0)); EC, ES = math.cos(EIXOS), math.sin(EIXOS)
EIXO = {'x': (EC, ES), 'y': (-ES, EC)}
de_eixos = lambda p: (p[0] * EC - p[1] * ES, p[0] * ES + p[1] * EC)


def rumo_de(r):
    """o rumo em que o pedaço anda: a linha `r` da primeira ponta pra última ('-' na frente: ao contrário) ou o eixo do
    quadro girado ('x+', 'x-', 'y+', 'y-')"""
    if r in ('x+', 'x-', 'y+', 'y-'):
        ex, ey = EIXO[r[0]]; s = 1 if r[1] == '+' else -1
        return (s * ex, s * ey)
    rl = LINHAS[r.lstrip('-')]; dx, dy = rl[-1][0] - rl[0][0], rl[-1][1] - rl[0][1]; L = math.hypot(dx, dy); s = -1 if r.startswith('-') else 1
    return (s * dx / L, s * dy / L)


def normal_de(j):
    """atravessado à avenida que o canto divide com o vizinho: o eixo dado, ou a normal da linha"""
    if 'eixo' in j: return EIXO['y' if j['eixo'] == 'y' else 'x']
    rl = LINHAS[j['linha']]; dx, dy = rl[-1][0] - rl[0][0], rl[-1][1] - rl[0][1]; L = math.hypot(dx, dy)
    return (-dy / L, dx / L)


PED = []
for pc in CFG['pedacos']:
    g = None
    if pc.get('poli'):
        g = Polygon([de_eixos(p) for p in pc['poli']])
    for l in pc.get('lados', []):
        h = lado_de(l['linha'], l['lado'], l.get('desloca', 0))
        g = h if g is None else g.intersection(h)
    PED.append({'nome': pc['nome'], 'g': g.buffer(0), 'rumo': rumo_de(pc['rumo']) if pc.get('rumo') else None, 'max': pc.get('max', 400.0),
                'depois': pc.get('depois'), 'lados': pc.get('lados', []), 'frente': pc.get('frente'), 'junto': pc.get('junto'), 'camada': pc.get('camada', 0)})
# (um pedaço não pega o que já é de um pedaço anterior)
for i in range(1, len(PED)):
    for j in range(i):
        PED[i]['g'] = PED[i]['g'].difference(PED[j]['g'])


def ruas_vivas():
    return [r for r in OSM['ruas'] if len(r['pts']) > 1]


RUA_DA_LINHA = CFG.get('ruas_das_linhas', {})


def conteudo(pc):
    """o que o pedaço leva e não pode chegar perto do estádio: a rua da frente dele (a de fronteira que vai junto), com a
    calçada, até 8 m além da beira do pedaço — a ponta cortada ali se estica até a rua de fronteira de fora —, e os prédios.
    (As outras ruas que atravessam a fronteira continuam nos trechos que ficam, que já estavam ali; a rua de fronteira de fora
    entra nos `esticas` da busca)"""
    gs = []
    # (`frente: '*'`: todas as ruas de carro do pedaço, cortadas na beira dele — o contorno do pedaço corre na beira da calçada)
    todas = pc.get('frente') == '*'
    frente = set() if todas else set(pc['frente']) if pc.get('frente') else {RUA_DA_LINHA.get(l['linha']) for l in pc['lados'] if l.get('desloca', 0) > 0}
    zona = pc['g'] if todas else pc['g'].buffer(8)
    for r in ruas_vivas():
        if todas:
            if r['tipo'] in ('footway', 'path', 'steps', 'cycleway', 'pedestrian'): continue
        elif r.get('nome') not in frente: continue
        ln = LineString(r['pts']).intersection(zona)
        if ln.is_empty: continue
        gs.append(ln.buffer(r['larg'] / 2 + (0 if r['tipo'] == 'service' else CALC)))
    for p in OSM['predios']:
        if len(p['pts']) < 3: continue
        q = Polygon(p['pts']).buffer(0)
        if pc['g'].contains(q.centroid): gs.append(q)
    return unary_union(gs)


# (`depois`: o pedaço anda primeiro o que o outro andou — a rua de baixo dele foi junto com o outro — e então desliza nela)
POR_NOME = {p['nome']: p for p in PED}
for pc in PED:
    C = conteudo(pc)
    if pc['junto']:
        # (o canto: d·n1 = d1·n1 e d·n2 = d2·n2 — cada avenida que ele divide com um vizinho continua inteira)
        (n1, n2), (t1, t2) = [normal_de(j) for j in pc['junto']], [sum(a * b for a, b in zip(POR_NOME[j['pedaco']]['d'], normal_de(j))) for j in pc['junto']]
        det = n1[0] * n2[1] - n1[1] * n2[0]
        dx, dy = (t1 * n2[1] - t2 * n1[1]) / det, (n1[0] * t2 - n2[0] * t1) / det
        pc['d'] = (round(dx, 2), round(dy, 2)); pc['D'] = round(math.hypot(dx, dy), 2)
        pc['m'] = affinity.translate(pc['g'], *pc['d']); g = affinity.translate(C, *pc['d'])
        a, b = nearest_points(g, LIVRE); pc['trava'] = (r2(a.coords[0]), r2(b.coords[0]))
        log('%s: anda (%.1f, %.1f) junto com %s; a %.1f m do estádio em %s%s' % (pc['nome'], dx, dy, ' e '.join(j['pedaco'] for j in pc['junto']),
            math.dist(*pc['trava']), pc['trava'][1], '  AVISO: perto demais' if LIVRE_P.intersects(g) else ''))
        continue
    ux, uy = pc['rumo']
    bx, by = POR_NOME[pc['depois']]['d'] if pc['depois'] else (0.0, 0.0)
    # (as ruas que se esticam até a esquina que este pedaço leva: o trecho novo delas também não pode chegar perto)
    esticas = []
    for lg in CFG.get('prolongar', []):
        if lg['ate'] != pc['nome']: continue
        larg = next(r['larg'] for r in OSM['ruas'] if r.get('nome') == lg['rua'])
        b0 = POR_NOME[lg['pedaco']]['d'] if lg.get('pedaco') else (0.0, 0.0)
        esticas.append((tuple(lg['ponta']), b0, larg / 2 + CALC))
    def em(D):
        dd = (bx + D * ux, by + D * uy); g = affinity.translate(C, *dd)
        for (px, py), (ax, ay), w in esticas:
            a, b = (px + ax, py + ay), (px + dd[0], py + dd[1])
            if math.dist(a, b) > 0.5: g = g.union(LineString([a, b]).buffer(w))
        return g
    lo, hi = 0.0, pc['max']
    if LIVRE_P.intersects(em(0)):
        log('AVISO: %s já está perto demais antes de andar' % pc['nome'])
    elif not LIVRE_P.intersects(em(hi)):
        lo = hi
    else:
        for _ in range(40):
            D = (lo + hi) / 2
            if LIVRE_P.intersects(em(D)): hi = D
            else: lo = D
    a, b = nearest_points(em(lo), LIVRE)
    pc['trava'] = (r2(a.coords[0]), r2(b.coords[0]))
    pc['D'] = round(lo, 2); pc['d'] = (round(bx + lo * ux, 2), round(by + lo * uy, 2))
    pc['m'] = affinity.translate(pc['g'], *pc['d'])
    log('%s: anda %.1f m rumo (%.3f, %.3f)%s%s; trava em %s, a %.1f m de %s' % (pc['nome'], lo, ux, uy, (' depois do ' + pc['depois']) if pc['depois'] else '',
        ' (o máximo)' if lo >= pc['max'] - 0.01 else '', pc['trava'][0], math.dist(*pc['trava']), pc['trava'][1]))

# ---- o mapa novo: o que fica (menos o que os pedaços cobrem) + cada pedaço andado (menos o que um pedaço de camada mais
# alta cobre onde ele chegou)
DONO = [prep(pc['g']) for pc in PED]
COBRE = unary_union([pc['m'] for pc in PED]); COBRE_P = prep(COBRE)
FICA = unary_union([pc['g'] for pc in PED])
for pc in PED:
    sup = [q['m'] for q in PED if q['camada'] > pc['camada']]
    pc['acima'] = unary_union(sup) if sup else None
    pc['acima_p'] = prep(pc['acima']) if sup else None


def novo(g):
    fica = g.difference(FICA).difference(COBRE)
    vem = []
    for pc in PED:
        x = g.intersection(pc['g'])
        if x.is_empty: continue
        x = affinity.translate(x, *pc['d'])
        if pc['acima'] is not None: x = x.difference(pc['acima'])
        vem.append(x)
    return unary_union([x for x in [fica] + vem if not x.is_empty])


def partes(g, tipo):
    if g.is_empty: return []
    if g.geom_type == tipo: return [g]
    return [x for x in getattr(g, 'geoms', []) if x.geom_type == tipo]


def limpa(cs):
    """tira pontos repetidos e os do meio de trecho reto"""
    out = []
    for c in cs:
        if out and math.dist(out[-1], c) < 0.3: continue
        out.append(c)
    k = 1
    while k < len(out) - 1:
        a, b, c = out[k - 1], out[k], out[k + 1]
        cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(cr) / (math.dist(a, c) or 1) < 0.05: out.pop(k)
        else: k += 1
    return out


def novas_linhas(lista):
    out = []
    for r in lista:
        if len(r['pts']) < 2: continue
        orig = LineString(r['pts'])
        for s in partes(novo(orig), 'LineString'):
            cs = limpa([tuple(c) for c in s.coords])
            if len(cs) < 2 or LineString(cs).length < 2.0: continue
            out.append(dict(r, pts=[r2(c) for c in cs]))
    return out


n_ruas = len(OSM['ruas'])
# (sem pedaços — o Beira-Rio, que fica com o desenho de verdade —, as ruas, os trilhos e as áreas saem como estão: o mapa de
# perto só leva as casas do Street View)
SEM = not PED
ruas = [dict(r) for r in OSM['ruas']] if SEM else novas_linhas(OSM['ruas'])
trilhos = list(OSM.get('trilhos', [])) if SEM else novas_linhas(OSM.get('trilhos', []))

# as casas medidas pelo Street View e pelo satélite (casas_streetview.py juntar, dono, 23/12/2026: "Bote o street view pra
# modelar as casas ao redor"): cada uma vai junto com o prédio dela — andares, altura, térreo, paredes e telhado
CASAS = json.loads((ARR / (ID + '.casas.json')).read_text())['predios'] if (ARR / (ID + '.casas.json')).exists() else {}
CAMPOS = ('n', 'h', 'terreo', 'parede', 'parede2', 'onde2', 'telhado', 'teto', 'frente')
# (a fachada peça por peça, pela foto de frente de cada casa — arredores/<id>.fachadas.json, casas_fachadas.py; dono,
# 25/12/2026: "refaça tudo isso olhando pro padrão que o street view oferece pra fazer detalhadamente". A casa leva a
# `fachada` e o que a foto de frente corrigiu na ficha: andares, altura, térreo, paredes, telhado)
FACHADAS = json.loads((ARR / (ID + '.fachadas.json')).read_text()).get('casas', {}) if (ARR / (ID + '.fachadas.json')).exists() else {}
CAMPOS_F = ('n', 'h', 'terreo', 'parede', 'parede2', 'onde2', 'telhado', 'teto', 'frente', 'fachada')
n_casa, n_errada, n_fach = 0, 0, 0

# os prédios: o de dentro de um pedaço anda inteiro; o que fica e é coberto sai
predios, sai_p = [], 0
for k_, p in enumerate(OSM['predios']):
    p = dict(p, id=k_)                                                        # (o número da casa: arredores/<id>.casa_a_casa.json)
    if len(p['pts']) < 3: predios.append(p); continue
    q = Polygon(p['pts']).buffer(0); c = q.centroid
    ca = CASAS.get(str(k_))
    if ca and math.dist(ca['c'], (c.x, c.y)) > 1.5: n_errada += 1; ca = None   # (o número já é de outro prédio: o mapa mudou)
    if ca: p = dict(p, casa={k: ca[k] for k in CAMPOS if k in ca}); n_casa += 1
    fz = FACHADAS.get(str(k_)) if ca else None
    if fz: p['casa'].update({k: fz[k] for k in CAMPOS_F if k in fz}); n_fach += 1
    i = next((k for k, d in enumerate(DONO) if d.contains(c)), None)
    if i is not None:
        dx, dy = PED[i]['d']
        if PED[i]['acima_p'] and PED[i]['acima_p'].intersects(affinity.translate(q, dx, dy)): sai_p += 1; continue
        p = dict(p, pts=[r2(x) for x in affinity.translate(Polygon(p['pts']), dx, dy).exterior.coords], d=[round(dx, 2), round(dy, 2)])
        if ca and 'frente' in p['casa']: p['casa'] = dict(p['casa'], frente=[r2((x + dx, y + dy)) for x, y in p['casa']['frente']])
        predios.append(p)
    elif COBRE_P.intersects(q): sai_p += 1
    else: predios.append(p)
if CASAS: log('casas do Street View: %d de %d prédios levam a ficha%s' % (n_casa, len(CASAS), ' (%d com o número trocado ficaram sem)' % n_errada if n_errada else ''))
if FACHADAS: log('fachadas peça por peça: %d de %d' % (n_fach, len(FACHADAS)))

# as áreas: recortadas (a esplanada do complexo fica com o buraco do pedaço que chegou); as de linha, como as ruas
areas = list(OSM['areas']) if SEM else []
for a in ([] if SEM else OSM['areas']):
    pts = a['pts']
    if len(pts) < 2: continue
    fechada = len(pts) > 3 and math.dist(pts[0], pts[-1]) < 0.5
    if not fechada:
        for s in partes(novo(LineString(pts)), 'LineString'):
            if s.length >= 2: areas.append(dict(a, pts=[r2(c) for c in s.coords]))
        continue
    for q in partes(novo(Polygon(pts).buffer(0)), 'Polygon'):
        if q.area < 15: continue
        cs = [r2(c) for c in q.exterior.coords]
        areas.append(dict(a, pts=cs))

# ---- as pontas cortadas na fronteira de um pedaço se apoiam na rua de fronteira mais perto (aparadas ou esticadas)
FRONT = set(CFG.get('fronteiras', []))


def cruza(p0, p1, alvo_pts, fora_de=None):
    """onde a reta p0→p1 (esticada pros dois lados) corta a linha alvo: [(t, ponto)], t em unidades de p0→p1"""
    out = []
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    for k in range(len(alvo_pts) - 1):
        (ax, ay), (bx, by) = alvo_pts[k], alvo_pts[k + 1]
        ex, ey = bx - ax, by - ay
        den = dx * ey - dy * ex
        if abs(den) < 1e-9: continue
        tt = ((ax - p0[0]) * ey - (ay - p0[1]) * ex) / den
        s = ((ax - p0[0]) * dy - (ay - p0[1]) * dx) / den
        tol0 = 3.0 / (math.hypot(ex, ey) or 1) if k == 0 else 1e-6
        tol1 = 3.0 / (math.hypot(ex, ey) or 1) if k == len(alvo_pts) - 2 else 1e-6
        if -tol0 <= s <= 1 + tol1: out.append((tt, (p0[0] + dx * tt, p0[1] + dy * tt)))
    return out


def ponta_cortada(c):
    """a ponta caiu na fronteira de um pedaço, no lugar de antes ou no novo (não era ponta no mapa de antes)?"""
    P = Point(c)
    return any(pc['m'].boundary.distance(P) < 0.6 or pc['g'].boundary.distance(P) < 0.6 for pc in PED)


def apoia(r, fim, alvos, max_d=14.0, so_frente=False):
    pts = r['pts']
    if len(pts) < 2: return False
    if fim: p0, p1 = pts[-2], pts[-1]
    else: p0, p1 = pts[1], pts[0]
    L = math.dist(p0, p1) or 1
    melhor = None
    for a in alvos:
        if a is r: continue
        for tt, q in cruza(p0, p1, a['pts']):
            d = (tt - 1) * L                      # (quanto a ponta anda: + estica, - apara)
            if so_frente and d < 0.5: continue
            if abs(d) > max_d or tt * L < -0.5: continue
            if melhor is None or abs(d) < abs(melhor[0]): melhor = (d, q)
    if melhor is None: return False
    q = r2(melhor[1])
    # (a esquina caiu no ponto de antes da ponta: o último trecho sai inteiro)
    if math.dist(q, p0) < 0.5 and len(pts) > 2:
        r['pts'] = pts[:-1] if fim else pts[1:]
        return True
    if fim: r['pts'] = pts[:-1] + [q]
    else: r['pts'] = [q] + pts[1:]
    return True


# (antes: as ligações explícitas — a rua que ficou de fora do pedaço segue reta até a que andou)
# (a esquina de antes, levada pelo pedaço `ate`, cai na linha da própria rua — o pedaço desliza nela —, então a rua só segue
# reta até lá)
for lg in CFG.get('prolongar', []):
    pc = POR_NOME.get(lg.get('pedaco')); ate = POR_NOME[lg['ate']]
    ponta = tuple(lg['ponta'])
    if pc: ponta = (ponta[0] + pc['d'][0], ponta[1] + pc['d'][1])
    alvo = r2((lg['ponta'][0] + ate['d'][0], lg['ponta'][1] + ate['d'][1]))
    cand = [(r, fim) for r in ruas if r.get('nome') == lg['rua'] for fim in (False, True) if math.dist(r['pts'][-1 if fim else 0], ponta) < 1.5]
    if not cand:
        log('AVISO: prolongar %s: a ponta %s não achada' % (lg['rua'], ponta)); continue
    r, fim = cand[0]
    if fim: r['pts'] = r['pts'] + [alvo]
    else: r['pts'] = [alvo] + r['pts']
    log('prolongada: %s de %s até %s (%.1f m)' % (lg['rua'], r2(ponta), alvo, math.dist(ponta, alvo)))

n_ap = 0
alvos_f = [x for x in ruas if x.get('nome') in FRONT]
for r in ruas:
    if r['tipo'] in ('footway', 'path', 'steps', 'cycleway'): continue
    for fim in (False, True):
        c = r['pts'][-1 if fim else 0]
        if ponta_cortada(c) and apoia(r, fim, alvos_f): n_ap += 1
log('ruas: %d → %d pedaços; %d pontas apoiadas na rua da fronteira' % (n_ruas, len(ruas), n_ap))
log('prédios: %d → %d (%d cobertos pelos pedaços saem)' % (len(OSM['predios']), len(predios), sai_p))
log('áreas: %d → %d' % (len(OSM['areas']), len(areas)))

# ---- a conferência: a calçada de cada rua até o que fica livre
perto = []
for r in ruas:
    if r['tipo'] in ('footway', 'path', 'steps', 'cycleway', 'service'): continue
    ln = LineString(r['pts']); dd = ln.distance(LIVRE) - r['larg'] / 2 - CALC
    if dd < 20: perto.append((round(dd, 1), r.get('nome') or r['tipo'], r2(nearest_points(ln, LIVRE)[0].coords[0])))
for dd, n, q in sorted(perto)[:8]:
    log('  calçada a %5.1f m do estádio: %s (em %s)' % (dd, n, q))

# ---- o entorno do ajuste do estádio, as reservas e as tiras (`leva_entorno`): o polígono se parte nos pedaços e cada parte
# anda com o dela (a que ficou e foi coberta sai); o que tem ponto (a cúpula, as árvores) anda inteiro com o pedaço do
# meio dele e sai se um canto dele cai debaixo de um pedaço que chegou por cima
def poligonos(pts):
    if len(pts) < 3: return []
    out = []
    for q in partes(novo(Polygon(pts).buffer(0)), 'Polygon'):
        if q.area < 4: continue
        out.append([r2(c) for c in limpa([tuple(c) for c in q.exterior.coords])])
    return out


def anda_item(e):
    if e.get('pts'):
        return [dict(e, pts=q) for q in poligonos(e['pts'])]
    if e.get('u') is None: return [e]
    c = (e['u'], e['v']); w, dd = e.get('w') or 0, e.get('d') or e.get('w') or 0
    cantos = [c] + ([(c[0] + sx * w / 2, c[1] + sy * dd / 2) for sx in (-1, 1) for sy in (-1, 1)] if w else [])
    i = next((k for k, d in enumerate(DONO) if d.contains(Point(c))), None)
    if i is None:
        return [] if any(COBRE_P.contains(Point(x)) for x in cantos) else [e]
    dx, dy = PED[i]['d']
    if PED[i]['acima_p'] and any(PED[i]['acima_p'].contains(Point(x + dx, y + dy)) for x, y in cantos): return []
    return [dict(e, u=round(e['u'] + dx, 1), v=round(e['v'] + dy, 1))]


EXTRA = {}
if CFG.get('leva_entorno'):
    EXTRA['ENTORNO'] = [x for e in F['entorno'] for x in anda_item(e)]
    EXTRA['RESERVAS'] = [q for r_ in F['reservas'] for q in poligonos(r_)]
    EXTRA['TIRAS'] = [[r2(c) for c in s.coords] for t_ in F['tiras'] if len(t_) > 1 for s in partes(novo(LineString(t_)), 'LineString') if s.length > 4]
    log('entorno do ajuste: %d → %d; reservas %d → %d; tiras %d → %d' % (len(F['entorno']), len(EXTRA['ENTORNO']), len(F['reservas']), len(EXTRA['RESERVAS']),
        len(F['tiras']), len(EXTRA['TIRAS'])))

# O MAPA INTEIRO ANDA (`andar_tudo: [du, dv]` no .aproximar.json — o Barradão, 25/12/2026): o levantamento foi centrado no
# meio do contorno do gramado do mapa, e o meio do campo de verdade fica noutro ponto; sem pedaço nenhum, o mapa todo (as
# ruas, os trilhos, as áreas e os prédios, com o meio e a parede da frente da ficha de cada casa) anda d, e PEDACOS leva um
# pedaço só, o quadro inteiro, pra as marcas do dono andarem junto na cena. Sem a chave, nada muda
AT = CFG.get('andar_tudo')
if AT:
    if PED: sys.exit('andar_tudo não se mistura com pedaços')
    du, dv = AT
    anda = lambda pts: [[round(q[0] + du, 1), round(q[1] + dv, 1)] for q in pts]
    ruas, trilhos, areas = [[dict(x, pts=anda(x['pts'])) for x in L] for L in (ruas, trilhos, areas)]
    def anda_predio(x):
        y = dict(x, pts=anda(x['pts']), d=[du, dv])
        if x.get('casa'):
            ca = dict(x['casa'])
            if ca.get('frente'): ca['frente'] = anda(ca['frente'])
            if ca.get('c'): ca['c'] = anda([ca['c']])[0]
            y['casa'] = ca
        return y
    predios = [anda_predio(x) for x in predios]
    log('o mapa inteiro andou d = [%g, %g]' % (du, dv))
saida = dict(OSM, ruas=ruas, trilhos=trilhos, predios=predios, areas=areas,
             aproximado={p['nome']: p['D'] for p in PED})
PEDACOS = [dict({'nome': p['nome'], 'poli': [r2(c) for c in p['g'].exterior.coords], 'd': list(p['d'])}, **({'camada': p['camada']} if p['camada'] else {})) for p in PED]
if AT:
    MU, MV = OSM['meia']
    PEDACOS = [{'nome': 'o mapa inteiro', 'poli': [[-MU, -MV], [MU, -MV], [MU, MV], [-MU, MV]], 'd': [du, dv]}]
txt = ('/* GERADO por ferramentas/estadios/aproximar_arredores.py a partir de %s.osm.mjs e %s.aproximar.json — não editar à mão.\n'
       '   O mapa dos arredores com o quarteirão do estádio reduzido: pedaços inteiros do bairro andaram até a calçada ficar a\n'
       '   %g m do estádio.%s Dados do OpenStreetMap (© colaboradores do OpenStreetMap, licença ODbL). */\n'
       % (ID, ID, FOLGA, (' O mapa inteiro andou d = [%g, %g] (andar_tudo: a nota do .aproximar.json diz por quê).' % (du, dv)) if AT else ''))
txt += 'export const PEDACOS = ' + json.dumps(PEDACOS, ensure_ascii=False, separators=(',', ':')) + ';\n'
for k_, v_ in EXTRA.items():
    txt += 'export const %s = ' % k_ + json.dumps(v_, ensure_ascii=False, separators=(',', ':')) + ';\n'
txt += 'export default ' + json.dumps(saida, ensure_ascii=False, separators=(',', ':')).replace('},{"nome"', '},\n{"nome"') + ';\n'
Path(os.environ.get('APROX_SAIDA') or (ARR / (ID + '.perto.mjs'))).write_text(txt)
log('gravado: arredores/%s.perto.mjs' % ID)

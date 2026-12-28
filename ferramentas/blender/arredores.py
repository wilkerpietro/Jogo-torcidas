"""
OS ARREDORES DE UM ESTÁDIO EM 3D, DE VERDADE (dono, 22/12/2026: "veja os projetos dos arredores que já tínhamos
desenvolvido pra aprimorar eles e transformar em cena 3d"; "Lembre-se de redesenhar as ruas do Castelão com o detalhismo
que você tirou das fotos do street view")

    blender -b --factory-startup --python ferramentas/blender/arredores.py -- planta.json estadio.glb SAIDA/ [--vistas]

`planta.json` sai do arredores_planta.py (o chão, os prédios do mapa onde estão, os muros, as cercas, os postes, a
fiação, as faixas, as árvores, as grades do jogo); `estadio.glb` é o estádio da ficha posto em pé pela bancada (o quadro
em metros, o meio do campo no zero). Sai, como as outras cenas do Blender (publicar.py), `estadio_<id>.glb`, `.json` e
`.png`.

O QUE AS FOTOS DO STREET VIEW MOSTRAM, e o que entra:
  AVENIDA (Paulino Rocha, Alberto Craveiro, Contorno, a rotatória): o passeio e a ciclovia de bloquete vermelho com o
    meio-fio branco; o canteiro do meio com coqueiro; o poste alto de aço com o braço de LED; o guarda-corpo de madeira
    na frente do terreno vazio (o chão de areia batida); a faixa tracejada branca; a faixa de pedestre; o ponto de ônibus.
  RUA DE CASA (Inês Brasil, Professor José Silveira, Regina de Fátima): o muro alto da frente (pintado, cru manchado,
    descascado, de bloco, às vezes grafitado ou pichado) com o portão de garagem branco de lâmina e a portinha de ferro;
    a casa de um ou dois andares atrás, o de cima muitas vezes no tijolo; o poste de concreto com a cruzeta e o feixe de
    fios (os da luz e os cabos pretos da internet); a calçada de cimento; o carro parado na beira.
  O ENTORNO DO ESTÁDIO: a grade alta cinza com a mureta, a esplanada de concreto, o pórtico de cada portão.
  O COMÉRCIO: a porta de enrolar, o letreiro; o galpão de telhado de amianto atrás da platibanda.
AS CASAS MEDIDAS NO STREET VIEW (o Maracanã, casas_streetview.py): o prédio que traz a ficha (`casa`) sai com os andares, as
  cores, o térreo e o telhado dela (predio_casa), e o muro da frente pega a cor da casa de trás.
"""
import sys, os, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, geometry
import base as B
import pecas as P

args = sys.argv[sys.argv.index('--') + 1:]
PLANTA, ESTADIO, SAIDA = args[0], args[1], args[2]
D = json.load(open(PLANTA))
q = D['quadro']; X0, Y0 = q['cu'] - q['u'], q['cv'] + q['v']
LARG_M, ALT_M = 2 * q['u'], 2 * q['v']
T = lambda u, v: (u - X0, v - Y0)                       # quadro (u, v) → Blender (x, y): x = px/13, y = −py/13
TL = lambda pts: [T(*p) for p in pts]
rnd0 = random.Random(2212)
print('ARREDORES', D['id'], '%.0f × %.0f m' % (LARG_M, ALT_M), flush=True)

B.limpar()
TX = B.gerar_texturas(7)
MAT = B.Materiais(TX)
M = P.materiais_padrao(MAT)
M['asfalto'] = MAT('asfalto', 'asfalto', (1, 1, 1), 6.0)
M['calcada'] = MAT('calcada', 'calcada', (1, 1, 1), 4.0)
M['bloquete'] = MAT('calcada_bloquete', 'bloquete_vermelho', (1, 1, 1), 2.0)
M['esplanada'] = MAT('concreto_esplanada', 'concreto', (0.86, 0.85, 0.82), 3.0)
# (o chão de baixo de tudo — os terrenos vazios, as beiras: no satélite, o chão batido claro, cinza puxado pro bege; 47% do
# que sobrava com a terra laranja era o cinza claro e só 20% era a terra. Dono, 22/12/2026: "não tem essa cor de barro")
M['areia'] = MAT('chao_batido', 'concreto', (1.3, 1.2, 1.0), 4.0)
# (o chão dos quintais, entre as casas: no satélite é cimentado cinza em 86% — o barro é só 10% —, então sai o cimentado,
# um tom mais escuro e quente que o concreto da esplanada)
M['quintal'] = MAT('cimentado_quintal', 'concreto', (0.74, 0.72, 0.68), 2.5)
# (a ilha da rotatória: o gramado dos drones, um verde puxado pro amarelo do sol de Fortaleza, e as manchas que o satélite
# mostra peladas viram o capim seco, não o barro; o guarda-corpo das pontes do anel, pintado de azul com os montantes vermelhos)
M['capim'] = MAT('gramado_ilha', 'grama', (1.0, 1.02, 0.74), 1.4) if B.FOTO else MAT('gramado_ilha', 'folha', (1.05, 1.1, 0.75), 3.0)
M['terra_ilha'] = MAT('capim_seco', 'grama', (1.25, 1.02, 0.55), 1.4) if B.FOTO else MAT('capim_seco', 'folha', (1.3, 1.15, 0.7), 3.0)
M['azul_pint'] = MAT('ferro_azul', None, (0.05, 0.22, 0.62), rug=0.5, metal=0.3)
M['vermelho_pint'] = MAT('ferro_vermelho', None, (0.72, 0.07, 0.07), rug=0.5, metal=0.3)
M['meiofio'] = MAT('meiofio', 'concreto', (0.95, 0.95, 0.93), 1.0)
M['faixa'] = MAT('faixa', None, (0.92, 0.92, 0.90), rug=0.7)
M['descascado'] = MAT('descascado', 'descascado', (1, 1, 1), 2.5)
M['cinza_pint'] = MAT('reboco_cinza', 'reboco', (0.58, 0.60, 0.62), 3.0)
M['grade_cinza'] = MAT('grade_cinza', None, (0.42, 0.44, 0.46), rug=0.5, metal=0.5)
M['tela_cinza'] = MAT('tela_cinza', 'tela', (0.55, 0.57, 0.6), 1.0, alfa=True)
M['portao_br'] = MAT('portao_branco', 'enrolar', (0.97, 0.97, 0.96), 1.2, rug=0.5)
M['portao_cz'] = MAT('portao_cinza', 'enrolar', (0.55, 0.57, 0.6), 1.2, rug=0.5)
M['cabo'] = MAT('cabo', None, (0.02, 0.02, 0.02))
M['placa_vm'] = MAT('placa_vermelha', None, (0.75, 0.06, 0.06), rug=0.5)
M['sinal_vd'] = MAT('sinal_verde', None, (0.1, 0.8, 0.3), luz=(0.1, 1, 0.3, 2.0))
M['pichacao'] = MAT('pichacao', 'pichacao', (1, 1, 1), alfa=True)
M['grade_tex'] = MAT('grade_ferro', 'grade', (1, 1, 1), 1.0, alfa=True, rug=0.6, metal=0.3)
M['mosaico'] = MAT('mosaico_cfo', 'mosaico', (1, 1, 1), 14.0, rug=0.5)
M['verde_pint'] = MAT('reboco_verde_azulado', 'reboco', (0.16, 0.36, 0.38), 3.0)
M['preto_pint'] = MAT('reboco_preto', 'reboco', (0.10, 0.10, 0.11), 3.0)
# (o posto: o amarelo e o azul da cobertura, o verde da loja, o forro claro com as luzes)
M['posto_am'] = MAT('posto_amarelo', None, (0.96, 0.74, 0.05), rug=0.45)
M['posto_az'] = MAT('posto_azul', None, (0.04, 0.22, 0.58), rug=0.45)
M['posto_vd'] = MAT('posto_verde', None, (0.12, 0.62, 0.22), rug=0.45)
M['posto_forro'] = MAT('posto_forro', None, (0.93, 0.93, 0.91), rug=0.6, luz=(1, 1, 0.95, 0.6))
M['branco_pint'] = MAT('reboco_branco', 'reboco', (0.93, 0.93, 0.91), 3.0)
# (o telhado branco do ginásio do CFO. A cor saiu de um teste com a luz da foto de cima — o sol e o céu azulado: esta
# laje lisa sai (220, 232, 236), e no satélite o telhado é (221, 232, 232). Com a cor do mapa, #dfe9ea, saía estourada)
M['telhado_branco'] = MAT('telhado_branco', None, (0.47, 0.51, 0.50), rug=0.6)
# (o outdoor: o anúncio na cara do painel, com a UV pronta; o poste de ferro azul, como o do terreno da rotatória do Castelão)
M['anuncio'] = MAT('outdoor_anuncio', 'outdoor', (1, 1, 1), 1.0, rug=0.55)
M['azul_outdoor'] = MAT('ferro_azul_escuro', None, (0.04, 0.11, 0.28), rug=0.5, metal=0.3)
# (o terreno baldio da saída da rotatória, no Street View de set/2024: o capim seco cor de palha; o CFO: o gradil de tela
# soldada verde-oliva, com os montantes da mesma cor)
M['palha'] = MAT('capim_palha', 'grama', (1.85, 1.0, 2.3), 1.4) if B.FOTO else MAT('capim_palha', 'folha', (1.3, 1.05, 0.65), 3.0)
M['tela_verde'] = MAT('tela_verde', 'tela_soldada', (0.30, 0.58, 0.32), 1.0, alfa=True)
M['grade_verde'] = MAT('grade_verde', None, (0.09, 0.17, 0.10), rug=0.5, metal=0.3)
# (o Presidente Vargas, no Street View de 2023–2025: o gradil de barra chata branca, o tubo branco do corrimão e do portão, o
# bloquete cinza das praças das entradas, o tijolo vermelho do pátio em volta do estádio, o concreto do estacionamento, a
# areia da praça, o concreto cinza do canteiro alto das mangueiras)
M['gradil_br'] = MAT('gradil_branco', 'barras', (0.95, 0.95, 0.94), 1.0, alfa=True, rug=0.45, metal=0.2)
M['tubo_br'] = MAT('tubo_branco', None, (0.93, 0.93, 0.92), rug=0.45, metal=0.2)
M['bloquete_cz'] = MAT('bloquete_cinza', 'intertravado', (0.92, 0.91, 0.88), 2.0)
M['piso_tijolo'] = MAT('piso_tijolo', 'bloquete_vermelho', (0.70, 0.52, 0.44), 1.6)
M['estacionamento'] = MAT('concreto_estacionamento', 'concreto', (0.80, 0.80, 0.78), 3.0)
M['praca_areia'] = MAT('praca_areia', 'terra', (1.15, 1.08, 0.92), 3.0)
M['canteiro_cz'] = MAT('canteiro_concreto', 'concreto', (0.66, 0.66, 0.63), 2.0)
K = B.Construtor(MAT)


def _lin(c):
    """a cor da ficha (#rrggbb, a da foto) na conta do Blender (linear)"""
    c = c.lstrip('#'); c = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


_MC = {}
def mat_cor(cor, tex='reboco', metros=3.0, nome='muro'):
    """o material da cor da ficha (o muro, o azulejo do setor), um por cor"""
    k = (cor, tex, nome)
    if k not in _MC: _MC[k] = MAT('%s_%s' % (nome, cor.lstrip('#')), tex, _lin(cor), metros)
    return _MC[k]


def janela(Q, M, x, z, w, h, grade=True, venez=False, **kw):
    """a janela leve dos arredores (milhares delas): o vidro, a moldura de quatro tiras, o peitoril e a grade num quadro só
    (a textura de barras recortada)"""
    Q.quad((x - w / 2, -0.01, z), (x + w / 2, -0.01, z), (x + w / 2, -0.01, z + h), (x - w / 2, -0.01, z + h), M['madeira' if venez else 'vidro'])
    e = 0.05; m = M['aluminio']
    for (a0, a1, b0, b1) in ((x - w / 2 - e, x + w / 2 + e, z + h, z + h + e), (x - w / 2 - e, x - w / 2, z, z + h), (x + w / 2, x + w / 2 + e, z, z + h)):
        Q.quad((a0, -0.02, b0), (a1, -0.02, b0), (a1, -0.02, b1), (a0, -0.02, b1), m)
    Q.caixa(x, -0.07, z - 0.07, w + 0.16, 0.14, 0.07, M['concreto'])
    if grade:
        Q.quad((x - w / 2, -0.1, z), (x + w / 2, -0.1, z), (x + w / 2, -0.1, z + h), (x - w / 2, -0.1, z + h), M['grade_tex'])


def portao_lanca(Q, M, x, w, h=2.0, y=0.0):
    Q.quad((x - w / 2, y, 0.05), (x + w / 2, y, 0.05), (x + w / 2, y, h), (x - w / 2, y, h), M['grade_tex'])
    Q.caixa(x, y, h, w, 0.05, 0.06, M['ferro'])


P.janela = janela; P.portao_lanca = portao_lanca           # (as peças que chamam a janela por dentro também ficam leves)
REBOCOS = [M['reboco%d' % i] for i in range(len(P.CORES_REBOCO))]


def area(pts):
    return sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts))) / 2


def dentro(x, y, pts):
    return B._dentro(x, y, pts)


# ---------------------------------------------------------------------
# O CHÃO: o polígono com furos vira triângulos (o scanfill do Blender), virado pra cima
# ---------------------------------------------------------------------
def chao(polis, z, mat):
    n = 0
    for p in polis:
        aneis = [p['fora']] + p.get('furos', [])
        es = []
        for a in aneis:
            if len(a) < 3: continue
            vs = [K.bm.verts.new((*T(*c), z)) for c in a]
            es += [K.bm.edges.new((vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]
        if not es: continue
        r = bmesh.ops.triangle_fill(K.bm, use_beauty=True, use_dissolve=False, edges=es)
        fs = [g for g in r['geom'] if isinstance(g, bmesh.types.BMFace)]
        for f in fs:
            f.material_index = mat
            f.normal_update()
            if f.normal.z < 0: f.normal_flip()
        n += len(fs)
    return n


# o chão de baixo (o que não é rua nem calçada: o terreno de areia batida da foto)
x1, y1 = T(q['cu'] + q['u'] + 30, q['cv'] - q['v'] - 30); xa, ya = T(q['cu'] - q['u'] - 30, q['cv'] + q['v'] + 30)
TRI = D.get('trincheira')
if TRI and TRI.get('corte'):
    # (o chão de baixo com o buraco da trincheira)
    chao([{'fora': [[q['cu'] - q['u'] - 30, q['cv'] - q['v'] - 30], [q['cu'] + q['u'] + 30, q['cv'] - q['v'] - 30], [q['cu'] + q['u'] + 30, q['cv'] + q['v'] + 30],
                     [q['cu'] - q['u'] - 30, q['cv'] + q['v'] + 30]], 'furos': [c['fora'] for c in TRI['corte']]}], -0.04, M['areia'])
else: K.quad((xa, y1, -0.04), (x1, y1, -0.04), (x1, ya, -0.04), (xa, ya, -0.04), M['areia'])
C = D['chao']
print('chão do satélite:', chao(C.get('sat_grama', []), 0.022, M['grama']), chao(C.get('sat_asfalto', []), 0.018, M['asfalto']),
      chao(C.get('sat_concreto', []), 0.026, M['esplanada']), flush=True)
print('esplanada:', chao(C.get('esplanada', []), 0.0, M['esplanada']), flush=True)
# (o que a ficha dá do jeito da rua — `arredores.visual`: no Presidente Vargas, a calçada é de bloquete cinza em toda rua, e o
# meio-fio, amarelo)
VIS = D.get('visual') or {}
M_CAV = M['bloquete_cz'] if VIS.get('calcadaAv') == 'bloquete_cinza' else M['bloquete']
if VIS.get('meioFio'): M['meiofio'] = mat_cor(VIS['meioFio'], 'concreto', 1.0, 'meiofio')
print('chão:', chao(C['asfalto'], 0.0, M['asfalto']), chao(C['calcada'], 0.15, M['calcada']), chao(C['calcada_av'], 0.15, M_CAV),
      chao(C['piso'], 0.04, M['esplanada']), chao(C['verde'], 0.02, M['grama']), chao(C['canteiro'], 0.03, M['grama']),
      chao(C['quintal'], 0.06, M['quintal']), 'triângulos', flush=True)
# (o quarteirão do estádio é o calçamento de concreto por baixo de tudo, no lugar da areia batida; a ilha da rotatória é o
# capim seco com as manchas de terra vermelha que o satélite mostra)
print('quarteirão do estádio:', chao(C.get('bloco_estadio', []), -0.02, M['esplanada']), '| ilha da rotatória:',
      chao(C.get('ilha_capim', []), 0.03, M['capim']), chao(C.get('ilha_terra', []), 0.036, M['terra_ilha']), flush=True)
# (o terreno baldio: o capim seco por cima do chão batido, que fica nas manchas peladas)
print('terreno baldio:', chao(C.get('terreno_capim', []), 0.03, M['palha']), flush=True)
# (o chão que a ficha dá — o Presidente Vargas: o tijolo vermelho do pátio em volta do estádio, o concreto do estacionamento,
# o bloquete cinza das praças das entradas, a areia da praça — na altura da calçada)
_CHAO_FICHA = {'tijolo': M['piso_tijolo'], 'concreto': M['estacionamento'], 'bloquete': M['bloquete_cz'], 'praca': M['praca_areia']}
for k_, g_ in C.items():
    if k_.startswith('ficha_'): print('chão da ficha', k_[6:], chao(g_, 0.15, _CHAO_FICHA.get(k_[6:], M['esplanada'])), flush=True)
# A TRINCHEIRA DO TÚNEL (a planta dá o buraco, o fundo inteiro, as pontes do anel da rotatória e os eixos das duas mãos):
# o fundo de asfalto em rampa, as paredes de concreto, a mureta do meio, as faixas pintadas lá embaixo, a laje das pontes
def fundo_tr(x, y):
    if not TRI: return 0.0
    cx, cy = T(*TRI['centro']); dd = math.hypot(x - cx, y - cy)
    return TRI['fundo'] * min(1.0, max(0.0, (TRI['r1'] - dd) / (TRI['r1'] - TRI['r0'])))
def _amostra(pts, passo):
    out = [pts[0]]
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); k = max(1, int(math.ceil(L / passo)))
        out += [(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) for i in range(1, k + 1)]
    return out
if TRI:
    nt0 = len(K.bm.faces); cx_, cy_ = T(*TRI['centro']); r_lim = TRI['r1'] - 4
    eixos = [_amostra(TL(e), 2.0) for e in TRI['eixos'] if len(e) > 1]
    for E in eixos:
        for a, b in zip(E, E[1:]):
            if min(math.hypot(a[0] - cx_, a[1] - cy_), math.hypot(b[0] - cx_, b[1] - cy_)) > r_lim: continue
            L = math.hypot(b[0] - a[0], b[1] - a[1]); nx, ny = -(b[1] - a[1]) / L * 10.5, (b[0] - a[0]) / L * 10.5   # (as paredes a 35,4 m)
            za, zb = -fundo_tr(*a), -fundo_tr(*b)
            K.quad((a[0] - nx, a[1] - ny, za), (b[0] - nx, b[1] - ny, zb), (b[0] + nx, b[1] + ny, zb), (a[0] + nx, a[1] + ny, za), M['asfalto'])
            # (a faixa tracejada entre as duas faixas de cada mão e as linhas contínuas da beira)
            ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L; px, py = -uy, ux
            for off, trac in ((0.0, int(math.hypot(a[0], a[1]) / 2) % 4 < 2), (3.6, True), (-3.6, True)):
                if not trac: continue
                w = 0.07 if off == 0 else 0.09
                K.quad((a[0] + px * (off - w), a[1] + py * (off - w), za + 0.015), (b[0] + px * (off - w), b[1] + py * (off - w), zb + 0.015),
                       (b[0] + px * (off + w), b[1] + py * (off + w), zb + 0.015), (a[0] + px * (off + w), a[1] + py * (off + w), za + 0.015), M['faixa'])
    # (as paredes: a volta do fundo inteiro, de 1,5 em 1,5 m, do alto da calçada até o fundo)
    for pl in TRI['piso']:
        for anel in [pl['fora']] + pl.get('furos', []):
            pts = _amostra(TL(anel + [anel[0]]), 1.5)
            for a, b in zip(pts, pts[1:]):
                za, zb = fundo_tr(*a), fundo_tr(*b)
                if max(za, zb) < 0.05: continue
                K.quad((a[0], a[1], 0.16), (b[0], b[1], 0.16), (b[0], b[1], -zb - 0.05), (a[0], a[1], -za - 0.05), M['meiofio'])
    # (O CANTEIRO DO MEIO, entre as duas mãos, lá embaixo: no satélite é a faixa clara de uns 4 m; na foto da trincheira, o
    # canteiro baixo de concreto com o meio-fio; nos drones, dentro da rotatória, com uma fila de árvores pequenas. Antes
    # saía o paredão de chão de 4 m de largura no nível da rua)
    if len(eixos) >= 2:
        E0, E1 = sorted(eixos, key=len)[-2:]; meio = []
        for a in E0[::2]:
            if math.hypot(a[0] - cx_, a[1] - cy_) > r_lim: continue
            b = min(E1, key=lambda c: (c[0] - a[0]) ** 2 + (c[1] - a[1]) ** 2)
            if 10 < math.hypot(b[0] - a[0], b[1] - a[1]) < 26: meio.append(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))
        r_ilha = TRI.get('ilha_r', 48.0); rt_ = random.Random(31); prox_arv = 0.0; anda_ = 0.0
        for a, b in zip(meio, meio[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 0.5 or L > 8: continue
            m_ = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); z_ = -fundo_tr(*m_); an_ = math.atan2(b[1] - a[1], b[0] - a[0])
            K.caixa(m_[0], m_[1], z_, L + 0.05, 3.6, 0.3, M['meiofio'], rot=an_)
            anda_ += L
            if math.hypot(m_[0] - cx_, m_[1] - cy_) < r_ilha - 4 and anda_ >= prox_arv:
                K.cilindro(m_[0], m_[1], z_ + 0.3, 0.12, 2.4, M['tronco'], lados=6, r2=0.08)
                if 'folhagem' in M: P.copa(K, M, m_[0], m_[1], z_ + 3.4, rt_.uniform(1.3, 1.8), rt_, n=8)
                else: K.cilindro(m_[0], m_[1], z_ + 2.4, 1.5, 2.0, M['folha'], lados=7, r2=0.6)
                prox_arv = anda_ + rt_.uniform(7.0, 9.5)
    # (as pontes: a laje de concreto por baixo do asfalto do anel)
    for pl in TRI['pontes']:
        pts = TL(pl['fora'])
        if area(pts) < 0: pts = pts[::-1]
        K.prisma(pts, -1.3, 1.26, M['meiofio'], topo=False)
        vs = [K.bm.verts.new((x, y, -1.3)) for x, y in pts]
        from mathutils import geometry as _geo
        for tri in _geo.tessellate_polygon([[Vector((x, y, -1.3)) for x, y in pts]]):
            try: f = K.bm.faces.new([vs[i] for i in tri])
            except ValueError: continue
            f.material_index = M['meiofio']; f.normal_update()
            if f.normal.z > 0: f.normal_flip()
    # (uns carros passando lá embaixo)
    rt = random.Random(77); ncar = 0
    for k, E in enumerate(eixos):
        for i in range(8, len(E) - 2, 23):
            a, b = E[i], E[i + 1]
            if math.hypot(a[0] - cx_, a[1] - cy_) > r_lim - 10 or rt.random() < 0.35: continue
            L = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L; lado = rt.choice((-1.8, 1.8))
            P.carro(K, M, a[0] - uy * lado, a[1] + ux * lado, math.atan2(uy, ux), rt.choice(M['carro']), oz=-fundo_tr(*a)); ncar += 1
    print('trincheira: %d faces, %d carros lá embaixo' % (len(K.bm.faces) - nt0, ncar), flush=True)

# o meio-fio: a beira da calçada que desce até o asfalto
for l in D['meiofio']:
    pts = TL(l)
    for a, b in zip(pts, pts[1:]):
        K.quad((a[0], a[1], 0.0), (b[0], b[1], 0.0), (b[0], b[1], 0.16), (a[0], a[1], 0.16), M['meiofio'])

# ---------------------------------------------------------------------
# A SINALIZAÇÃO NO ASFALTO: a faixa tracejada da avenida, a faixa de pedestre
# ---------------------------------------------------------------------
def dentro_quadro(x, y): return 0 <= x <= LARG_M and -ALT_M <= y <= 0

def _linha(pts, off, traco, vao, w=0.07):
    # (uma linha pintada paralela ao eixo, a `off` m dele: tracejada (traco, vao) ou contínua (vao = 0))
    resto = 0.0
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 0.1: continue
        ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L; nx, ny = -uy, ux
        ox, oy = nx * off, ny * off
        t = resto if vao > 0 else 0.0
        while t < L:
            t1 = min(L, t + (traco if vao > 0 else L))
            p0 = (a[0] + ux * t + ox, a[1] + uy * t + oy); p1 = (a[0] + ux * t1 + ox, a[1] + uy * t1 + oy)
            if dentro_quadro(*p0):
                K.quad((p0[0] - nx * w, p0[1] - ny * w, 0.012), (p1[0] - nx * w, p1[1] - ny * w, 0.012), (p1[0] + nx * w, p1[1] + ny * w, 0.012), (p0[0] + nx * w, p0[1] + ny * w, 0.012), M['faixa'])
            t += (traco + vao) if vao > 0 else L
        resto = (t - L) if vao > 0 else 0.0

for r in D['ruas']:
    if r.get('pistas') and not r.get('tunel') and len(r['pts']) > 1:
        # (a pista de mão única da Alberto Craveiro e da Paulino Rocha, no Street View: a faixa tracejada entre as faixas de
        # rolamento e a linha contínua das duas beiras)
        pts = TL(r['pts']); n = r['pistas']; lg = r['larg']
        for k in range(1, n): _linha(pts, -lg / 2 + k * lg / n, 4.0, 6.0, 0.06)
        for sg in (-1, 1): _linha(pts, sg * (lg / 2 - 0.35), 1, 0, 0.08)
        continue
    if r['tipo'] not in ('trunk', 'primary', 'secondary', 'tertiary') or r.get('tunel') or len(r['pts']) < 2: continue
    pts = TL(r['pts']); resto = 0.0
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 0.1: continue
        ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L; nx, ny = -uy * 0.07, ux * 0.07
        t = resto
        while t < L:
            t1 = min(L, t + 3.0)
            p0 = (a[0] + ux * t, a[1] + uy * t); p1 = (a[0] + ux * t1, a[1] + uy * t1)
            if dentro_quadro(*p0):
                K.quad((p0[0] - nx, p0[1] - ny, 0.012), (p1[0] - nx, p1[1] - ny, 0.012), (p1[0] + nx, p1[1] + ny, 0.012), (p0[0] + nx, p0[1] + ny, 0.012), M['faixa'])
            t += 7.0
        resto = t - L
for f in D['faixas']:
    x, y = T(*f['p']); ux, uy = math.cos(f['rumo']), math.sin(f['rumo']); nx, ny = -uy, ux
    meia = f['larg'] / 2 - 0.3; s = -meia
    while s < meia - 0.3:
        cx, cy = x + nx * (s + 0.25), y + ny * (s + 0.25)
        a = (cx - nx * 0.25 - ux * 1.6, cy - ny * 0.25 - uy * 1.6); b = (cx + nx * 0.25 - ux * 1.6, cy + ny * 0.25 - uy * 1.6)
        c = (cx + nx * 0.25 + ux * 1.6, cy + ny * 0.25 + uy * 1.6); d = (cx - nx * 0.25 + ux * 1.6, cy - ny * 0.25 + uy * 1.6)
        K.quad((*a, 0.013), (*b, 0.013), (*c, 0.013), (*d, 0.013), M['faixa'])
        s += 0.95

# ---------------------------------------------------------------------
# OS PRÉDIOS DO MAPA, ONDE ESTÃO
# ---------------------------------------------------------------------
def fachada(pts, i, h, n_and, rnd, comercio, mat_baixo, mat_cima):
    """a parede `i` (de pts[i] a pts[i+1]) dá pra rua: a porta, a janela, o portão, a porta de enrolar, por andar"""
    (ax, ay), (bx, by) = pts[i], pts[(i + 1) % len(pts)]
    L = math.hypot(bx - ax, by - ay); ang = math.atan2(by - ay, bx - ax)
    Q = P.Quadro(K, ax, ay, ang)
    # (o térreo)
    if comercio:
        n = max(1, int((L - 0.6) / 3.4)); w = (L - 0.6) / n
        for k in range(n):
            P.enrolar(Q, M, 0.3 + w * (k + 0.5), w - 0.4, 2.6, aberta=rnd.choice([0.0, 0.0, 1.0, 0.4]), mat=rnd.choice(['enrolar', 'enrolar', 'enrolar_az']))
        if L > 3 and rnd.random() < 0.6:
            Q.caixa(L / 2, -0.06, 2.75, min(L - 0.4, 6.0), 0.1, 0.7, rnd.choice([M['branco'], M['lona_vm'], M['lona_az'], M['amarelo']]))
        if rnd.random() < 0.4: P.toldo(Q, M, L / 2, min(L - 0.6, 5.0), 2.55, mat=rnd.choice(['lona_az', 'lona_vm', 'lona_vd']))
    else:
        x = 0.9
        while x < L - 0.8:
            r = rnd.random()
            if r < 0.3 and x < L - 3.2:
                P.enrolar(Q, M, x + 1.3, 2.6, 2.3, mat=rnd.choice(['portao_br', 'portao_br', 'portao_cz'])); x += 3.4
            elif r < 0.55:
                P.porta(Q, M, x + 0.45, 0.85, 2.1, rnd.choice(['madeira', 'ferro_br', 'ferro'])); x += 1.7
            else:
                janela(Q, M, x + 0.6, 1.0, 1.2, 1.1, grade=True, venez=rnd.random() < 0.3); x += 2.2
        if rnd.random() < 0.4: P.pichar(Q, M, L * rnd.uniform(0.3, 0.7), 0.4, min(L * 0.6, 3.0), 0.7, rnd.randrange(4))
    # (os andares de cima)
    for a in range(1, n_and):
        z = 3.0 * a
        Q.caixa(L / 2, -0.04, z - 0.12, L + 0.04, 0.1, 0.16, M['laje'])
        x = 1.0
        while x < L - 1.0:
            if a == 1 and rnd.random() < 0.15 and L - x > 3.5:
                # (a sacada com o gradil)
                Q.caixa(x + 1.5, -0.45, z - 0.12, 3.0, 0.9, 0.14, M['laje'])
                for k in range(9): Q.caixa(x + 0.05 + 2.9 * k / 8, -0.88, z + 0.02, 0.025, 0.025, 0.95, M['ferro'])
                Q.caixa(x + 1.5, -0.88, z + 0.95, 3.0, 0.05, 0.05, M['ferro'])
                P.porta(Q, M, x + 1.5, 0.9, 2.1, 'vidro'); x += 3.8; continue
            janela(Q, M, x + 0.6, z + 1.0, 1.2, 1.1, grade=(a < 2 and rnd.random() < 0.5)); x += 2.6 if h < 12 else 2.0
    if h > 3.5 and rnd.random() < 0.25: P.pichar(Q, M, L * 0.5, 3.2, min(L * 0.5, 2.6), 0.5, rnd.randrange(4))


# ---------------------------------------------------------------------
# AS ENTRADAS DOS SETORES (o Presidente Vargas, no Street View de 2023–2025): a frente curva de azulejo na cor do setor, de uns
# 3 m, com as duas bilheterias de guichê e, no meio, as passagens de grade branca entre pilares de azulejo; em cima, a placa
# branca com o nome do setor e a boas-vindas, e a laje fina de concreto que avança sobre a praça; na frente, os corrimãos
# brancos de tubo da fila. Sem marca: o brasão que a placa de verdade tem fica de fora. Os pedaços são as `building:part` do
# mapa perto do portão da ficha que tem cor (a bilheteria é a que o mapa marca de `ticket`)
# ---------------------------------------------------------------------
SETOR = {}
for _g in D['portoes']:
    if not _g.get('cor'): continue
    for _p in D['predios']:
        if _p['tipo'] != 'parte' or float(_p['altura']) > 4.5: continue
        _c = (sum(a[0] for a in _p['pts']) / len(_p['pts']), sum(a[1] for a in _p['pts']) / len(_p['pts']))
        if math.hypot(_c[0] - _g['u'], _c[1] - _g['v']) < 16: SETOR[_p.get('osm')] = _g
SETOR_N = {g_['n'] for g_ in SETOR.values()}
# (os pedaços de cada entrada, com o lado de cada parede que a planta achou: 'frente' a da praça, 'fundo' a do pátio, 'meio'
# a que encosta noutro pedaço, 'ponta' a outra)
def _rotulos(p, pts0, pts):
    lab = p.get('lados_setor') or []
    if len(lab) != len(pts0): return None
    if pts is pts0: return lab
    n = len(lab); return [lab[(n - 2 - j) % n] for j in range(n)]          # (o contorno virado: a parede j é a n−2−j de antes)


SETOR_PARTES = {}
for _p in D['predios']:
    if _p.get('osm') in SETOR:
        _pts0 = TL(_p['pts']); _pts = _pts0[::-1] if area(_pts0) < 0 else _pts0
        SETOR_PARTES.setdefault(SETOR[_p['osm']]['n'], []).append((_p, _pts, _rotulos(_p, _pts0, _pts)))


def _lados(pts, f, lab=None):
    """cada parede do polígono (anti-horário) e o lado dela: 1 a frente, −1 o fundo, 2 a de dentro (encosta noutro pedaço),
    0 a ponta. Sem o rótulo da planta, pelo rumo `f` da frente"""
    out = []
    for i in range(len(pts)):
        (ax, ay), (bx, by) = pts[i], pts[(i + 1) % len(pts)]
        L = math.hypot(bx - ax, by - ay)
        if L < 0.05: continue
        if lab: lado = {'frente': 1, 'fundo': -1, 'meio': 2}.get(lab[i], 0)
        else:
            ux, uy = (bx - ax) / L, (by - ay) / L; c = uy * f[0] - ux * f[1]
            lado = 1 if c > 0.35 else -1 if c < -0.35 else 0
        out.append((i, ax, ay, bx, by, L, lado))
    return out


def entrada_setor(p, pts, g, lab=None):
    h = float(p['altura']); az = mat_cor(g['cor'], 'azulejo', 0.6, 'azulejo'); laje = mat_cor('#d6d6d0', 'concreto', 2.5, 'laje_clara')
    f = (-g['dir'][0], -g['dir'][1])                        # (a frente olha pra fora: o contrário do rumo de quem entra)
    bilheteria = p.get('loja') == 'ticket'
    K.prisma(pts, h - 0.02, 0.3, laje)                     # (a laje de cima)
    for i, ax, ay, bx, by, L, lado in _lados(pts, f, lab):
        if lado == 2: continue                              # (a parede que encosta noutro pedaço fica por dentro)
        Q = P.Quadro(K, ax, ay, math.atan2(by - ay, bx - ax))
        if lado == 1:
            # (a laje fina e clara que avança 1,5 m sobre a praça)
            Q.caixa(L / 2, -0.75, h, L + 0.3, 1.5, 0.28, laje)
        if bilheteria or lado == 0:
            Q.quad((0, 0, 0), (L, 0, 0), (L, 0, h), (0, 0, h), az)
            if bilheteria and lado == 1 and L > 0.9:
                # (o guichê: a janelinha de moldura branca com o vidro escuro, a 1 m do chão, a cada 1,1 m)
                k_ = max(1, int(L / 1.1)); w_ = L / k_
                for j in range(k_):
                    x_ = w_ * (j + 0.5)
                    Q.caixa(x_, -0.03, 1.1, 0.38, 0.08, 0.5, M['branco'])
                    Q.quad((x_ - 0.13, -0.075, 1.17), (x_ + 0.13, -0.075, 1.17), (x_ + 0.13, -0.075, 1.53), (x_ - 0.13, -0.075, 1.53), M['vidro'])
            continue
        # (o meio: as passagens de grade branca entre os pilares de azulejo; no fundo, o azulejo em cima delas)
        zb = h - 0.85
        k_ = max(1, int(round(L / 2.0))); w_ = L / k_
        for j in range(k_ + 1): Q.caixa(w_ * j, 0, 0, 0.36, 0.36, zb, az)
        for j in range(k_):
            a_, b_ = w_ * j + 0.18, w_ * (j + 1) - 0.18
            if b_ - a_ < 0.3: continue
            Q.quad((a_, 0, 0.03), (b_, 0, 0.03), (b_, 0, zb - 0.05), (a_, 0, zb - 0.05), M['gradil_br'])
            Q.tubo((a_, 0, zb - 0.05), (b_, 0, zb - 0.05), 0.035, M['tubo_br'], 4); Q.tubo((a_, 0, 0.06), (b_, 0, 0.06), 0.035, M['tubo_br'], 4)
        Q.quad((0, 0, zb), (L, 0, zb), (L, 0, h), (0, 0, h), az)
    if not bilheteria: K.prisma(pts, 0.0, 0.17, M['concreto'])     # (o chão da passagem, por dentro)


def texto_curvo(txt, segs, sc, off, z, tam, mat, grosso=0.0, prof=0.01):
    """o letreiro que acompanha a parede curva: o texto do Blender vira malha e cada ponto dela vai para a parede em que cai
    (`segs`: as paredes da esquerda pra direita de quem olha, [.., ax, ay, bx, by, L, s0]; `sc`: o meio do texto no
    comprimento; `off`: quanto ele fica na frente da parede). Palavra solta na quina sumia atrás da parede seguinte"""
    cu = bpy.data.curves.new('txt', 'FONT'); cu.body = txt; cu.size = tam; cu.extrude = prof; cu.resolution_u = 2
    cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    if grosso: cu.offset = grosso
    ob = bpy.data.objects.new('txt', cu); bpy.context.collection.objects.link(ob)
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob)
    for v in me.vertices:
        s_ = sc + v.co.x
        e = next((e for e in segs if e[7] <= s_ <= e[7] + e[6]), segs[0] if s_ < segs[0][7] else segs[-1])
        ux, uy = (e[4] - e[2]) / e[6], (e[5] - e[3]) / e[6]; t = s_ - e[7]; d = off + v.co.z
        v.co = (e[2] + ux * t + uy * d, e[3] + uy * t - ux * d, z + v.co.y)
    me.materials.clear(); me.materials.append(MAT.lista[mat])
    o2 = bpy.data.objects.new('txt', me); bpy.context.collection.objects.link(o2); K.extras.append(o2)


def placas_setores():
    """a faixa branca da placa em cima da frente inteira de cada entrada (seguindo a curva), com o nome do setor no quadro da
    cor dele à esquerda das passagens e a boas-vindas por cima delas, em letra grossa, palavra por palavra pela curva; e, na
    frente de cada bilheteria, os corrimãos brancos de tubo das filas, um entre cada dois guichês"""
    AV = 0.56                                              # (a largura de uma letra da fonte do Blender, em tamanhos)
    for n_, ps in SETOR_PARTES.items():
        g = next(g_ for g_ in SETOR.values() if g_['n'] == n_); f = (-g['dir'][0], -g['dir'][1])
        fr = []
        for p, pts, lab in ps:
            h = float(p['altura'])
            for i, ax, ay, bx, by, L, lado in _lados(pts, f, lab):
                if lado == 1: fr.append([p, h, ax, ay, bx, by, L, 0.0])
        if not fr: continue
        # (da esquerda pra direita de quem olha da rua: no anti-horário, a parede da frente anda pra direita de quem olha)
        tx = sum((e[4] - e[2]) for e in fr); ty = sum((e[5] - e[3]) for e in fr); tl = math.hypot(tx, ty) or 1
        fr.sort(key=lambda e: ((e[2] + e[4]) / 2 * tx + (e[3] + e[5]) / 2 * ty) / tl)
        s_ = 0.0
        for e in fr: e[7] = s_; s_ += e[6]
        S_tot = s_
        def _q(e): return P.Quadro(K, e[2], e[3], math.atan2(e[5] - e[3], e[4] - e[2]))
        def faixa(a, b, y, z0, z1, mat):
            for e in fr:
                x0, x1 = max(a, e[7]) - e[7], min(b, e[7] + e[6]) - e[7]
                if x1 - x0 > 0.01: _q(e).quad((x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1), mat)
        for p, h, ax, ay, bx, by, L, s0 in fr:
            Q = P.Quadro(K, ax, ay, math.atan2(by - ay, bx - ax))
            Q.quad((-0.02, -0.04, h - 0.95), (L + 0.02, -0.04, h - 0.95), (L + 0.02, -0.04, h - 0.05), (-0.02, -0.04, h - 0.05), M['branco'])
            if p.get('loja') == 'ticket' and L > 0.9:
                k_ = max(1, int(L / 1.1)); w_ = L / k_
                for j in range(k_ + 1):
                    x_ = w_ * j
                    for z_ in (0.55, 1.0): Q.tubo((x_, -0.35, z_), (x_, -2.7, z_), 0.025, M['tubo_br'], 6)
                    for y_ in (-0.35, -2.7): Q.caixa(x_, y_, 0.0, 0.05, 0.05, 1.02, M['tubo_br'])
        meio = [e for e in fr if e[0].get('loja') != 'ticket']
        if not meio: continue
        m0, m1 = meio[0][7], meio[-1][7] + meio[-1][6]
        # (o nome do setor no quadro da cor dele, logo à esquerda das passagens; a letra clara no azul, a escura no resto)
        nome_ = g.get('nome', 'SETOR'); tn = 0.4; wn = AV * tn * len(nome_) + 0.5
        a_ = max(0.0, m0 - wn - 0.1); b_ = a_ + wn
        faixa(a_, b_, -0.055, fr[0][1] - 0.9, fr[0][1] - 0.1, mat_cor(g['cor'], None, 1.0, 'placa'))
        lum = sum(k * c for k, c in zip((0.2126, 0.7152, 0.0722), _lin(g['cor'])))
        zc = meio[0][1] - 0.5
        texto_curvo(nome_, fr, (a_ + b_) / 2, 0.075, zc, tn, M['branco'] if lum < 0.15 else M['preto'], tn * 0.045)
        # (a boas-vindas logo depois do nome, por cima das passagens e da bilheteria da direita, como no Street View)
        txt = 'SEJA BEM VINDO AO ESTÁDIO PRESIDENTE VARGAS'
        a_ = b_ + 0.15; b_ = max(m1 - 0.15, min(S_tot - 0.8, a_ + AV * 0.34 * len(txt) + 0.2))
        tam = min(0.34, (b_ - a_) * 0.95 / (AV * len(txt)))
        texto_curvo(txt, fr, (a_ + b_) / 2, 0.06, zc, tam, M['lona_az'], tam * 0.045)


def fachada_especial(p, pts, h, rnd):
    """a fachada que a ficha dá pelo nome: o ginásio de aletas brancas em pé, a federação com o brise verde na frente e os
    portões amarelos embaixo"""
    if p.get('fachada') == 'aletas':
        par = mat_cor(p.get('cor_parede') or '#eeede8', 'reboco', 3.0, 'parede')
        K.prisma(pts, 0, h, par, topo=False)
        telhado(pts, h, 'laje', rnd, par, mat_cor(p['cor_teto'], None, 1.0, 'teto') if p.get('cor_teto') else None)
        for i in range(len(pts)):
            (ax, ay), (bx, by) = pts[i], pts[(i + 1) % len(pts)]
            L = math.hypot(bx - ax, by - ay)
            if L < 3: continue
            Q = P.Quadro(K, ax, ay, math.atan2(by - ay, bx - ax))
            # (as aletas, no Street View da Paulino Nogueira: a lâmina branca de 45 cm que sai 90 cm da parede a cada 1,7 m, do
            # térreo até a platibanda; atrás delas, a parede funda e escura das aberturas. Embaixo, a parede branca lisa de 4 m
            # com os portões verdes na rua)
            n_ = max(2, int(L / 1.7)); w_ = L / n_
            for j in range(1, n_): Q.caixa(w_ * j, -0.45, 4.0, 0.45, 0.9, h - 4.3, par)
            Q.caixa(L / 2, -0.5, 3.75, L + 0.05, 1.0, 0.25, par)
            Q.quad((0.2, -0.01, 4.3), (L - 0.2, -0.01, 4.3), (L - 0.2, -0.01, h - 0.9), (0.2, -0.01, h - 0.9), M['vidro'])
            if p.get('frente') and i in p['frente']:
                for x_ in (L * 0.3, L * 0.62): P.enrolar(Q, M, x_, min(3.0, L * 0.15), 2.6, mat='verde_pint')
        return True
    if p.get('fachada') == 'brise':
        par = mat_cor(p.get('cor_parede') or '#e8e4da', 'reboco', 3.0, 'parede')
        K.prisma(pts, 0, h, par, topo=False)
        telhado(pts, h, 'fibro', rnd, par)
        verde_ = mat_cor('#4f8a3c', None, 1.0, 'brise')
        for i in (p.get('frente') or []):
            (ax, ay), (bx, by) = pts[i], pts[(i + 1) % len(pts)]
            L = math.hypot(bx - ax, by - ay)
            if L < 3: continue
            Q = P.Quadro(K, ax, ay, math.atan2(by - ay, bx - ax))
            # (o brise: as lâminas verdes deitadas a cada 35 cm, do primeiro andar até a platibanda, e os montantes a cada 2 m)
            z_ = 3.3
            while z_ < h - 0.6:
                Q.caixa(L / 2, -0.45, z_, L - 0.4, 0.32, 0.07, verde_); z_ += 0.35
            n_ = max(2, int(L / 2.0))
            for j in range(n_ + 1): Q.caixa(0.2 + (L - 0.4) * j / n_, -0.45, 3.2, 0.1, 0.36, h - 3.8, verde_)
            Q.quad((0.2, -0.02, 3.3), (L - 0.2, -0.02, 3.3), (L - 0.2, -0.02, h - 0.6), (0.2, -0.02, h - 0.6), M['vidro'])
            # (embaixo, os portões de enrolar amarelos)
            k_ = max(1, int(L / 4.0)); w_ = L / k_
            for j in range(k_): P.enrolar(Q, M, w_ * (j + 0.5), w_ - 0.6, 2.8, mat='amarelo')
        return True
    return False


_n_laje = 0
def _convexo(pts):
    sg = 0
    for i in range(len(pts)):
        (ax, ay), (bx, by), (cx, cy) = pts[i], pts[(i + 1) % len(pts)], pts[(i + 2) % len(pts)]
        c = (bx - ax) * (cy - by) - (by - ay) * (cx - bx)
        if abs(c) < 1e-6: continue
        if sg == 0: sg = 1 if c > 0 else -1
        elif (c > 0) != (sg > 0): return False
    return True


def telhado(pts, h, tipo, rnd, mat_parede, mat_laje=None, oitao='cru'):
    """o telhado: a laje com platibanda e caixa d'água; a telha, o amianto ou o metal do galpão em duas águas (o lote
    retangular) ou em pirâmide. `oitao`: o material (a chave em M) do triângulo da parede debaixo da cumeeira"""
    from mathutils import geometry
    n = len(pts); A = area(pts)
    cx = sum(p[0] for p in pts) / n; cy = sum(p[1] for p in pts) / n
    if tipo == 'laje':
        # (a laje em triângulos virados pra cima: o polígono torto do mapa, feito face única, saía preto visto de cima)
        # (as partes do mesmo prédio no mapa se sobrepõem na mesma altura: duas lajes no mesmo plano fazem uma tapar a luz
        # da outra e o telhado sai preto. Cada laje sobe uns centímetros diferentes, escondidos pela platibanda)
        global _n_laje
        _n_laje += 1; hl = h + 0.013 + 0.023 * (_n_laje % 6)   # (passo que nunca bate com a altura de outra parte, que vem de 0,1 em 0,1 m)
        vs = [K.bm.verts.new((x, y, hl)) for x, y in pts]
        for tri in geometry.tessellate_polygon([[Vector((x, y, hl)) for x, y in pts]]):
            try:
                f = K.bm.faces.new([vs[i] for i in tri])
            except ValueError: continue
            f.material_index = M['laje'] if mat_laje is None else mat_laje; f.normal_update()
            if f.normal.z < 0: f.normal_flip()
        for i in range(n):
            (ax, ay), (bx, by) = pts[i], pts[(i + 1) % n]
            L = math.hypot(bx - ax, by - ay)
            if L < 0.2: continue
            K.caixa((ax + bx) / 2, (ay + by) / 2, h, L, 0.14, 0.6, mat_parede, rot=math.atan2(by - ay, bx - ax))
        if A > 25 and dentro(cx, cy, pts):
            Q = P.Quadro(K, cx, cy, rnd.random() * 3)
            for k in range(1 if A < 150 else 2): P.caixa_dagua(Q, M, k * 1.8, 0, hl)
        return h + 0.6
    chave = {'telha': 'telha', 'metal': 'metal_tel'}.get(tipo, 'fibro'); mat = M[chave]
    incl = 0.3 if tipo == 'telha' else 0.12 if tipo == 'metal' else 0.18
    # (o retângulo que melhor cobre o contorno: se cobre bem, duas águas com a cumeeira no lado comprido)
    melhor = None
    for i in range(n):
        (ax, ay), (bx, by) = pts[i], pts[(i + 1) % n]
        L = math.hypot(bx - ax, by - ay)
        if L < 0.5: continue
        ux, uy = (bx - ax) / L, (by - ay) / L
        us = [(x - ax) * ux + (y - ay) * uy for x, y in pts]; vs = [-(x - ax) * uy + (y - ay) * ux for x, y in pts]
        ar = (max(us) - min(us)) * (max(vs) - min(vs))
        if melhor is None or ar < melhor[0]: melhor = (ar, ax, ay, ux, uy, min(us), max(us), min(vs), max(vs))
    ar, ax, ay, ux, uy, u0, u1, v0, v1 = melhor
    if A / ar > 0.86 and min(u1 - u0, v1 - v0) < 16:
        w, d = u1 - u0, v1 - v0
        ang = math.atan2(uy, ux)
        if d > w:
            # (a cumeeira vai no lado comprido)
            ox, oy = ax + ux * u1 + (-uy) * v0, ay + uy * u1 + ux * v0
            Q = P.Quadro(K, ox, oy, ang + math.pi / 2); w, d = d, w
        else:
            ox, oy = ax + ux * u0 + (-uy) * v0, ay + uy * u0 + ux * v0
            Q = P.Quadro(K, ox, oy, ang)
        K.face([(x, y, h) for x, y in pts], M['madeira'])          # (o forro, visto de baixo do beiral)
        P.telhado_duas_aguas(Q, M, w, d, h, inclin=incl, beiral=0.4, mat=chave, oitao=oitao)
        return h + d / 2 * 0.3
    # (o contorno CÔNCAVO — em L, em U: a pirâmide até o meio dobraria por cima de si e o telhado sairia preto; vai uma água só,
    # quase deitada, triangulada no contorno de verdade)
    if not _convexo(pts):
        z0 = h + 0.05; vs = [K.bm.verts.new((x, y, z0 + 0.04 * ((x - pts[0][0]) * 0.6 + (y - pts[0][1]) * 0.8) / max(1.0, math.sqrt(abs(A))))) for x, y in pts]
        for tri in geometry.tessellate_polygon([[Vector((x, y, z0)) for x, y in pts]]):
            try: f = K.bm.faces.new([vs[i] for i in tri])
            except ValueError: continue
            f.material_index = mat; f.normal_update()
            if f.normal.z < 0: f.normal_flip()
        return h + 0.3
    # (o contorno torto: a pirâmide até o meio, baixa)
    hz = min(2.2, math.sqrt(max(A, 1)) * 0.18)
    for i in range(n):
        (ax, ay), (bx, by) = pts[i], pts[(i + 1) % n]
        K.face([(ax, ay, h), (bx, by, h), (cx, cy, h + hz)], mat)
    return h + hz


# ---------------------------------------------------------------------
# AS CASAS MEDIDAS NO STREET VIEW (o Maracanã — dono, 23/12/2026: "Bote o street view pra modelar as casas ao redor"). O
# prédio com a ficha (`casa`, de casas_streetview.py) sai como a rua e o satélite mostram: os andares contados na foto (o
# térreo de 3 m, ou 3,8 m com loja, garagem, pilotis, vitrine, galpão ou escola; 2,9 m cada andar de cima), a cor da parede,
# a segunda cor onde ela está (`onde2`: o térreo, a faixa na beira de cada laje, as varandas, a metade do prédio, as
# venezianas das janelas, o portão, o muro da frente, o letreiro), o térreo do jeito dele (a loja de porta de enrolar com o
# letreiro, a garagem, a portaria com a grade e a porta de vidro, a grade na frente, o pilotis vazado, a vitrine, o muro com
# o portão, a escola, o galpão, a casa) e o telhado do satélite (a laje na cor vista de cima, com a platibanda da cor da
# parede, a caixa d'água e, no prédio de 4 andares ou mais, a casa de máquinas; a telha de barro, o amianto, o metal do
# galpão, com o oitão da cor da parede). A parede da frente é a que dá pra rua; o prédio de 4 andares ou mais tem janela
# em volta toda, menos na empena (a parede colada no vizinho, cega)
# ---------------------------------------------------------------------
TERREO_ALTO = ('loja', 'garagem', 'pilotis', 'galpao', 'vidro', 'escola')
M['metal_tel'] = MAT('telha_metalica', 'enrolar', (0.80, 0.82, 0.84), 2.0, rug=0.45, metal=0.5)
M['gradil_cz'] = MAT('gradil_cinza', 'barras', (0.30, 0.31, 0.33), 1.0, alfa=True, rug=0.5, metal=0.3)
_CHAVE = {}


def chave_cor(cor, tex='reboco', metros=3.0, nome='parede', **kw):
    """a cor da ficha como chave de M (as peças pedem o material pelo nome)"""
    k = '%s_%s_%s' % (nome, tex, cor.lstrip('#'))
    if k not in M: M[k] = MAT(k, tex, _lin(cor), metros, **kw) if kw else mat_cor(cor, tex, metros, nome)
    return k


_CASAS_PTS = []                                        # (o contorno de todo prédio, pra achar a empena)
for _p in D['predios']:
    _q = TL(_p['pts'])
    _CASAS_PTS.append((min(x for x, _ in _q), max(x for x, _ in _q), min(y for _, y in _q), max(y for _, y in _q), _q, _p))


def colado(x, y, eu):
    """o ponto cai dentro de outro prédio?"""
    for x0, x1, y0, y1, q, p_ in _CASAS_PTS:
        if p_ is not eu and x0 <= x <= x1 and y0 <= y <= y1 and dentro(x, y, q): return p_
    return None


M['aluminio_br'] = MAT('aluminio_branco', None, (0.86, 0.86, 0.85), rug=0.4, metal=0.1)
M['vidro_casa'] = MAT('vidro_casa', None, (0.20, 0.24, 0.28), rug=0.12)


def janela_casa(Q, x, z, w, hj, cor_venez=None, grade=False):
    """a janela da casa medida, como a das fotos: o vidro, a esquadria branca de alumínio de correr (o caixilho em volta e o
    montante do meio), o peitoril e, embaixo, a grade; `cor_venez`: as duas folhas da veneziana abertas dos lados, na
    segunda cor"""
    Q.quad((x - w / 2, -0.01, z), (x + w / 2, -0.01, z), (x + w / 2, -0.01, z + hj), (x - w / 2, -0.01, z + hj), M['vidro_casa'])
    e = 0.06
    for (a0, a1, b0, b1) in ((x - w / 2 - e, x + w / 2 + e, z + hj, z + hj + e), (x - w / 2 - e, x + w / 2 + e, z - 0.02, z + 0.04),
                             (x - w / 2 - e, x - w / 2, z, z + hj), (x + w / 2, x + w / 2 + e, z, z + hj), (x - 0.03, x + 0.03, z, z + hj)):
        Q.quad((a0, -0.02, b0), (a1, -0.02, b0), (a1, -0.02, b1), (a0, -0.02, b1), M['aluminio_br'])
    Q.caixa(x, -0.07, z - 0.07, w + 0.16, 0.14, 0.07, M['concreto'])
    if grade: Q.quad((x - w / 2, -0.1, z), (x + w / 2, -0.1, z), (x + w / 2, -0.1, z + hj), (x - w / 2, -0.1, z + hj), M['grade_tex'])
    if cor_venez is not None:
        for sx in (-1, 1):
            x0 = x + sx * (w / 2 + 0.06); x1 = x0 + sx * w / 2
            Q.quad((min(x0, x1), -0.03, z), (max(x0, x1), -0.03, z), (max(x0, x1), -0.03, z + hj), (min(x0, x1), -0.03, z + hj), cor_venez)


def fachada_casa(pts, i, ca, h, t0, rnd, par, seg, onde2, frente, alto):
    """a parede `i` da casa medida: o térreo (só na frente) e os andares de cima, com a janela, a faixa e a varanda"""
    (ax, ay), (bx, by) = pts[i], pts[(i + 1) % len(pts)]
    L = math.hypot(bx - ax, by - ay); Q = P.Quadro(K, ax, ay, math.atan2(by - ay, bx - ax))
    n_and = max(1, int(ca.get('n', 1))); terreo = ca.get('terreo', 'casa')
    seg_k = chave_cor(ca['parede2']) if seg is not None else None
    portao_k = chave_cor(ca['parede2'], 'enrolar', 1.2, 'portao', rug=0.5) if onde2 == 'portao' else None
    venez = seg if onde2 == 'janelas' else None
    if onde2 == 'metade' and frente:
        # (o prédio de duas cores lado a lado: a outra metade da parede, de baixo até em cima)
        Q.quad((L / 2, -0.006, 0), (L, -0.006, 0), (L, -0.006, h), (L / 2, -0.006, h), seg)
    if frente:
        if terreo in ('loja', 'posto'):
            nn = max(1, int((L - 0.6) / 3.4)); w = (L - 0.6) / nn; hp = min(2.8, t0 - 0.9)
            for k in range(nn):
                P.enrolar(Q, M, 0.3 + w * (k + 0.5), w - 0.4, hp, aberta=rnd.choice([0.0, 1.0, 1.0, 0.4]),
                          mat=portao_k or rnd.choice(['enrolar', 'enrolar', 'enrolar_az']))
            if L > 2.5:
                Q.caixa(L / 2, -0.07, hp + 0.25, L - 0.3, 0.12, min(0.7, t0 - hp - 0.3),
                        seg if onde2 == 'letreiro' else rnd.choice([M['branco'], M['lona_vm'], M['lona_az'], M['amarelo']]))
            if onde2 == 'letreiro' or rnd.random() < 0.3:
                P.toldo(Q, M, L / 2, min(L - 0.6, 6.0), hp + 0.15, mat=seg_k if onde2 == 'letreiro' else rnd.choice(['lona_az', 'lona_vm', 'lona_vd']))
        elif terreo == 'vidro':
            # (a vitrine: o vidro do chão até a viga, a esquadria de alumínio a cada 1,5 m)
            Q.quad((0.2, -0.012, 0.1), (L - 0.2, -0.012, 0.1), (L - 0.2, -0.012, t0 - 0.4), (0.2, -0.012, t0 - 0.4), M['vidro'])
            nk = max(1, int((L - 0.4) / 1.5))
            for k in range(nk + 1): Q.caixa(0.2 + k * (L - 0.4) / nk, -0.04, 0.1, 0.06, 0.06, t0 - 0.5, M['aluminio'])
            Q.caixa(L / 2, -0.04, t0 - 0.45, L - 0.3, 0.08, 0.08, M['aluminio'])
        elif terreo == 'garagem':
            # (os portões da garagem, de 2,6 m, com a parede entre eles, e a portinha)
            ng = max(1, int((L - 1.6) / 3.4)); w = (L - 1.6) / ng
            for k in range(ng):
                P.enrolar(Q, M, 0.3 + w * (k + 0.5), min(2.8, w - 0.5), 2.5, mat=portao_k or rnd.choice(['portao_br', 'portao_br', 'portao_cz']))
            P.porta(Q, M, L - 0.75, 0.85, 2.1, rnd.choice(['ferro_br', 'ferro']))
        elif terreo == 'portaria':
            # (a portaria do prédio: a porta de vidro de duas folhas no meio, o portão da garagem do lado e a grade na frente)
            xm = L * 0.55 if L > 8 else L / 2
            Q.quad((xm - 1.0, -0.012, 0.05), (xm + 1.0, -0.012, 0.05), (xm + 1.0, -0.012, 2.4), (xm - 1.0, -0.012, 2.4), M['vidro'])
            Q.caixa(xm, -0.05, 2.4, 2.2, 0.1, 0.12, M['aluminio']); Q.caixa(xm, -0.05, 0.05, 0.05, 0.05, 2.35, M['aluminio'])
            if L > 7: P.enrolar(Q, M, 1.8, 2.8, 2.4, mat=portao_k or rnd.choice(['portao_br', 'portao_cz']))
            if L > 3: Q.quad((0.1, -0.9, 0.0), (L - 0.1, -0.9, 0.0), (L - 0.1, -0.9, 2.3), (0.1, -0.9, 2.3), M['gradil_cz'])
        elif terreo == 'grade':
            x = 1.0
            while x < L - 1.0:
                janela_casa(Q, x + 0.6, 1.0, 1.2, 1.2, venez, grade=True); x += 2.4
            P.porta(Q, M, min(L - 0.8, 1.4), 0.9, 2.1, 'ferro_br')
            if L > 3: Q.quad((0.1, -1.2, 0.0), (L - 0.1, -1.2, 0.0), (L - 0.1, -1.2, 2.2), (0.1, -1.2, 2.2), M['gradil_cz'])
        elif terreo == 'pilotis':
            # (o pilotis: o térreo vazado e escuro, a portaria de vidro lá dentro e os pilares na beira)
            Q.quad((0.0, -0.01, 0.0), (L, -0.01, 0.0), (L, -0.01, t0 - 0.3), (0.0, -0.01, t0 - 0.3), M['escuro'])
            Q.quad((L * 0.35, -0.02, 0.05), (L * 0.65, -0.02, 0.05), (L * 0.65, -0.02, 2.5), (L * 0.35, -0.02, 2.5), M['vidro'])
            npi = max(1, int(L / 4.5))
            for k in range(npi + 1): Q.caixa(0.3 + k * (L - 0.6) / npi, -0.3, 0, 0.5, 0.5, t0, par)
            Q.caixa(L / 2, -0.3, t0 - 0.35, L, 0.6, 0.35, par)
        elif terreo in ('muro', 'escola'):
            # (o muro do térreo com o portão — a escola com as janelas altas)
            mur = seg if onde2 == 'muro' else None
            if mur is not None: Q.quad((0.0, -0.008, 0.0), (L, -0.008, 0.0), (L, -0.008, min(2.6, t0)), (0.0, -0.008, min(2.6, t0)), mur)
            if L > 4.5:
                if rnd.random() < 0.55 or portao_k: P.enrolar(Q, M, L * 0.3, min(2.8, L * 0.4), 2.2, mat=portao_k or rnd.choice(['portao_br', 'portao_cz', 'ferro_br']))
                else: portao_lanca(Q, M, L * 0.3, min(2.6, L * 0.4), 1.9, y=-0.05)
            P.porta(Q, M, L * 0.75 if L > 3 else L / 2, 0.85, 2.0, rnd.choice(['ferro_br', 'ferro']))
            if terreo == 'escola':
                x = 1.0
                while x < L - 1.2:
                    janela_casa(Q, x + 0.8, 2.0, 1.6, 0.9, venez, grade=True); x += 2.6
            if rnd.random() < 0.4: P.pichar(Q, M, L * rnd.uniform(0.3, 0.7), 0.4, min(L * 0.6, 3.0), 0.7, rnd.randrange(4))
        elif terreo == 'galpao':
            if L > 6: P.enrolar(Q, M, L * 0.4, min(5.0, L * 0.5), min(4.0, h - 0.6), aberta=rnd.choice([0, 0, 1]), mat=portao_k or rnd.choice(['enrolar', 'enrolar_az']))
            if rnd.random() < 0.5: P.pichar(Q, M, L * 0.75, 0.4, min(L * 0.3, 3.0), 0.8, rnd.randrange(4))
        else:
            # (a casa: a porta, a janela de grade, às vezes o portão da garagem)
            x = 0.9
            while x < L - 0.8:
                r = rnd.random()
                if (r < 0.3 or portao_k) and x < L - 3.2:
                    P.enrolar(Q, M, x + 1.3, 2.6, 2.3, mat=portao_k or rnd.choice(['portao_br', 'portao_br', 'portao_cz'])); x += 3.4; portao_k = None
                elif r < 0.55:
                    P.porta(Q, M, x + 0.45, 0.85, 2.1, rnd.choice(['madeira', 'ferro_br', 'ferro'])); x += 1.7
                else:
                    janela_casa(Q, x + 0.6, 1.0, 1.2, 1.1, venez, grade=True); x += 2.2
            if rnd.random() < 0.35: P.pichar(Q, M, L * rnd.uniform(0.3, 0.7), 0.4, min(L * 0.6, 3.0), 0.7, rnd.randrange(4))
    # (os andares de cima)
    passo = 2.6 if n_and <= 3 else 2.2
    for a in range(1, n_and):
        z = t0 + 2.9 * (a - 1)
        if onde2 == 'faixas': Q.caixa(L / 2, -0.05, z - 0.25, L + 0.1, 0.12, 0.45, seg)          # (a faixa na beira da laje)
        else: Q.caixa(L / 2, -0.04, z - 0.12, L + 0.04, 0.1, 0.16, M['laje'])
        if frente and onde2 == 'varandas' and L > 3.4:
            # (a varanda corrida: a laje que avança 1,1 m e o guarda-corpo cheio na segunda cor; atrás, as portas de vidro)
            Q.caixa(L / 2, -0.55, z - 0.12, L - 0.4, 1.1, 0.14, M['laje'])
            Q.caixa(L / 2, -1.05, z + 0.02, L - 0.4, 0.1, 1.0, seg)
            for sx in (0.25, L - 0.25): Q.caixa(sx, -0.6, z + 0.02, 0.1, 1.0, 1.0, seg)
            x = 1.0
            while x < L - 1.0:
                P.porta(Q, M, x + 0.7, 1.4, 2.2, 'vidro'); x += 2.6
            continue
        if frente and onde2 != 'varandas' and n_and >= 4 and a % 2 == 1 and L > 6 and rnd.random() < 0.5:
            # (a sacada do prédio, um andar sim, um não)
            Q.caixa(L * 0.3, -0.45, z - 0.12, 2.8, 0.9, 0.14, M['laje'])
            for k in range(9): Q.caixa(L * 0.3 - 1.35 + 2.7 * k / 8, -0.88, z + 0.02, 0.025, 0.025, 0.95, M['ferro'])
            Q.caixa(L * 0.3, -0.88, z + 0.95, 2.8, 0.05, 0.05, M['ferro'])
        x = 1.0
        while x < L - 1.0:
            janela_casa(Q, x + 0.7, z + 0.9, 1.4 if alto else 1.2, 1.3 if alto else 1.1, venez, grade=(a == 1 and not alto and rnd.random() < 0.5)); x += passo
    if frente and n_and >= 2 and rnd.random() < 0.2 and h < 10: P.pichar(Q, M, L * 0.5, t0 + 0.2, min(L * 0.5, 2.6), 0.5, rnd.randrange(4))


def predio_casa(p, pts, rnd):
    ca = p['casa']; h = float(p['altura']); n_and = max(1, int(ca.get('n', 1))); terreo = ca.get('terreo', 'casa')
    t0 = h if terreo == 'posto' or n_and == 1 else 3.0 + (0.8 if terreo in TERREO_ALTO else 0.0)
    par = mat_cor(ca['parede'], 'reboco', 3.0, 'parede')
    seg = mat_cor(ca['parede2'], 'reboco', 3.0, 'parede') if ca.get('parede2') else None
    onde2 = ca.get('onde2', 'terreo') if seg is not None else None
    baixo = seg if onde2 == 'terreo' else par
    if baixo is par or t0 >= h: K.prisma(pts, 0, h, baixo, topo=False)
    else: K.prisma(pts, 0, t0, baixo, topo=False); K.prisma(pts, t0, h - t0, par, topo=False)
    tipo = p['telhado'] if p['telhado'] in ('laje', 'telha', 'fibro', 'metal') else 'laje'
    # (a laje na cor do satélite. A textura do concreto escurece: medida a laje de cima contra o satélite, o Blender saía 1,43
    # vez mais escuro na conta linear — a cor sobe isso)
    mat_laje = None
    if p.get('cor_telhado') and tipo == 'laje':
        c_ = [min(0.92, 1.43 * x) for x in _lin(p['cor_telhado'])]
        c_ = [(1.055 * x ** (1 / 2.4) - 0.055) if x > 0.0031308 else 12.92 * x for x in c_]
        mat_laje = mat_cor('#%02x%02x%02x' % tuple(int(round(255 * x)) for x in c_), 'concreto', 2.5, 'laje')
    telhado(pts, h, tipo, rnd, par, mat_laje, oitao=chave_cor(ca['parede']))
    A = area(pts); cx = sum(x for x, _ in pts) / len(pts); cy = sum(y for _, y in pts) / len(pts)
    if tipo == 'laje' and n_and >= 4 and A > 60 and dentro(cx, cy, pts):
        # (a casa de máquinas e a caixa d'água de concreto do prédio, no meio da laje)
        K.caixa(cx, cy, h, 4.4, 3.2, 2.6, par); K.caixa(cx, cy, h + 2.6, 4.6, 3.4, 0.12, M['laje'])
    frentes = set(p.get('frente', [])); alto = n_and >= 4
    for i in range(len(pts)):
        (ax, ay), (bx, by) = pts[i], pts[(i + 1) % len(pts)]
        L = math.hypot(bx - ax, by - ay)
        if L < 1.2: continue
        fr = i in frentes
        if not fr:
            if not alto or L < 3: continue
            # (a empena: a parede colada no vizinho fica cega)
            mx, my = (ax + bx) / 2, (ay + by) / 2; nx, ny = (by - ay) / L, -(bx - ax) / L
            if colado(mx + nx * 0.8, my + ny * 0.8, p) is not None: continue
        fachada_casa(pts, i, ca, h, t0, rnd, par, seg, onde2, fr, alto)


GALPAO = ('industrial', 'warehouse', 'commercial', 'retail', 'supermarket', 'hangar', 'service')
nf = 0; tri0 = 0; n_casa = 0
for p in D['predios']:
    pts = TL(p['pts'])
    if area(pts) < 0: pts = pts[::-1]
    if not any(-20 <= x <= LARG_M + 20 and -ALT_M - 20 <= y <= 20 for x, y in pts): continue
    rnd = random.Random(int(p.get('osm') or 0) or len(pts) * 7919)
    if p.get('casa'):
        predio_casa(p, pts, rnd); nf += 1; n_casa += 1
        continue
    h = float(p['altura']); n_and = max(1, int(round(h / 3.0)))
    A = area(pts)
    galpao = (p['tipo'] in GALPAO or p['telhado'] == 'fibro') and A > 250
    comercio = bool(p.get('loja') or p.get('uso')) or p['tipo'] in ('commercial', 'retail', 'kiosk') or (A < 250 and rnd.random() < 0.12)
    # (a parede: o reboco pintado de bairro, o cru manchado, o descascado; o de cima, às vezes no tijolo; o galpão, cinza)
    if galpao: baixo = rnd.choice([M['cru'], M['cinza_pint'], M['reboco7'], M['descascado']]); cima = baixo
    else:
        r = rnd.random()
        baixo = rnd.choice(REBOCOS) if r < 0.62 else M['cru'] if r < 0.74 else M['descascado'] if r < 0.86 else M['tijolo']
        cima = M['tijolo'] if (n_and >= 2 and rnd.random() < 0.35 and h < 10) else baixo
    if p.get('fachada') == 'posto_loja':
        # (a loja do posto: a caixa branca de vidro na frente e a faixa verde lá em cima)
        K.prisma(pts, 0, h - 1.1, M['branco_pint'], topo=False); fx = TL(p['faixa_pts'])
        if area(fx) < 0: fx = fx[::-1]
        K.prisma(fx, h - 1.1, 1.1, M['posto_vd'], topo=False); telhado(pts, h, 'laje', rnd, M['posto_vd']); nf += 1
        continue
    if p.get('fachada') == 'mosaico':
        # (o Centro de Formação Olímpica: a caixa revestida de placas, sem janela de casa. O telhado é branco no satélite e na
        # borda que o Street View mostra, e o mapa dá a ele o branco-azulado #dfe9ea: a laje sai lisa nessa cor, sem a
        # textura do concreto, e a platibanda em tinta branca)
        K.prisma(pts, 0, h, M['mosaico'], topo=False); telhado(pts, h, 'laje', rnd, M['branco_pint'], M['telhado_branco']); nf += 1
        continue
    if p.get('osm') in SETOR:
        _e = next(e_ for e_ in SETOR_PARTES[SETOR[p['osm']]['n']] if e_[0] is p)
        entrada_setor(p, _e[1], SETOR[p['osm']], _e[2]); nf += 1
        continue
    if p.get('fachada') in ('aletas', 'brise') and fachada_especial(p, pts, h, rnd):
        nf += 1
        continue
    if cima is baixo or n_and < 2: K.prisma(pts, 0, h, baixo, topo=False)
    else: K.prisma(pts, 0, 3.0, baixo, topo=False); K.prisma(pts, 3.0, h - 3.0, cima, topo=False)
    tipo = 'fibro' if galpao else p['telhado']
    if h >= 9: tipo = 'laje'
    telhado(pts, h, tipo, rnd, baixo)
    # (a fachada: só a que dá pra rua tem porta e janela; o prédio alto ganha janela em toda a volta)
    frentes = p.get('frente', [])
    if h >= 9: frentes = [i for i in range(len(pts)) if math.hypot(pts[(i + 1) % len(pts)][0] - pts[i][0], pts[(i + 1) % len(pts)][1] - pts[i][1]) > 3]
    for i in frentes:
        if galpao:
            (ax, ay), (bx, by) = pts[i], pts[(i + 1) % len(pts)]
            L = math.hypot(bx - ax, by - ay); Q = P.Quadro(K, ax, ay, math.atan2(by - ay, bx - ax))
            if L > 6: P.enrolar(Q, M, L * 0.4, min(5.0, L * 0.5), 4.0, aberta=rnd.choice([0, 0, 1]), mat=rnd.choice(['enrolar', 'enrolar_az']))
            if rnd.random() < 0.5: P.pichar(Q, M, L * 0.75, 0.4, min(L * 0.3, 3.0), 0.8, rnd.randrange(4))
            continue
        fachada(pts, i, h, n_and, rnd, comercio, baixo, cima)
    nf += 1
placas_setores()
print('prédios:', nf, '| com a ficha do Street View:', n_casa, '| faces até aqui:', len(K.bm.faces), flush=True)

# O POSTO (a cobertura em pilares, as ilhas com as bombas, o pátio de concreto e o totem, sem marca)
def _tri(pts, z, mat, cima=True):
    from mathutils import geometry
    vs = [K.bm.verts.new((x, y, z)) for x, y in pts]
    for tri in geometry.tessellate_polygon([[Vector((x, y, z)) for x, y in pts]]):
        try: f = K.bm.faces.new([vs[i] for i in tri])
        except ValueError: continue
        f.material_index = mat; f.normal_update()
        if (f.normal.z < 0) == cima: f.normal_flip()
for po in D.get('postos', []):
    pa = TL(po['patio']); _tri(pa, 0.07, M['meiofio'])
    cb = TL(po['cobertura'])
    if area(cb) < 0: cb = cb[::-1]
    K.prisma(cb, 5.4, 0.22, M['posto_az'], topo=False); K.prisma(cb, 5.62, 0.75, M['posto_am'], topo=False)
    _tri(cb, 5.4, M['posto_forro'], cima=False); _tri(cb, 6.37, M['laje'])
    for x, y in TL(po['pilares']): K.caixa(x, y, 0, 0.55, 0.55, 5.4, M['branco_pint'])
    for x, y, r in po['ilhas']:
        x, y = T(x, y); Q = P.Quadro(K, x, y, r)
        Q.caixa(0, 0, 0, 5.2, 1.3, 0.22, M['meiofio'])
        for dx in (-1.4, 1.4):
            Q.caixa(dx, 0, 0.22, 0.85, 0.55, 1.55, M['branco_pint']); Q.caixa(dx, 0, 1.77, 0.9, 0.6, 0.3, M['posto_am'])
    tx, ty = T(*po['totem']); Q = P.Quadro(K, tx, ty, 0)
    Q.caixa(0, 0, 0, 0.5, 0.5, 6.0, M['branco_pint']); Q.caixa(0, 0, 6.0, 2.2, 0.5, 2.6, M['posto_az']); Q.caixa(0, 0, 7.4, 2.25, 0.55, 0.9, M['posto_am'])
    print('posto montado', flush=True)

# ---------------------------------------------------------------------
# OS MUROS DA FRENTE (rua de casa): um lote a cada 7–12 m, cada um do seu jeito
# ---------------------------------------------------------------------
_CASAS_FICHA = [c_ for c_ in _CASAS_PTS if c_[5].get('casa')]


def _dist_seg(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy
    t = 0.0 if L2 < 1e-9 else max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / L2))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)


def casa_atras(x, y, lim=7.0):
    """a casa medida do lote atrás do muro: a da fachada que a foto mostrou (a `frente_sv` da ficha) bem de frente pro ponto, a
    até 12 m — o muro fica na frente dela, e o contorno do vizinho pode estar mais perto —; senão, a mais perto (até `lim` m)"""
    melhor = None
    for x0, x1, y0, y1, q, p_ in _CASAS_FICHA:
        fsv = p_['casa'].get('frente_sv')
        if not fsv: continue
        (ax, ay), (bx, by) = T(*fsv[0]), T(*fsv[1]); Lf = math.hypot(bx - ax, by - ay)
        if Lf < 1: continue
        t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / Lf
        if -0.5 <= t <= Lf + 0.5:
            dd = abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / Lf
            if dd <= 12 and (melhor is None or dd < melhor[0]): melhor = (dd, p_)
    if melhor: return melhor[1]
    for x0, x1, y0, y1, q, p_ in _CASAS_FICHA:
        if not (x0 - lim <= x <= x1 + lim and y0 - lim <= y <= y1 + lim): continue
        dd = 0.0 if dentro(x, y, q) else min(_dist_seg(x, y, *q[k], *q[(k + 1) % len(q)]) for k in range(len(q)))
        if dd <= lim and (melhor is None or dd < melhor[0]): melhor = (dd, p_)
    return melhor[1] if melhor else None


def muro(pts, rnd):
    # (a linha inteira, andando: cada lote com a cor, a altura e o portão dele)
    segs = []
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L > 0.05: segs.append((a, b, L))
    total = sum(s[2] for s in segs)
    if total < 1.5: return
    lotes = []; t = 0.0
    while t < total - 0.5:
        w = rnd.uniform(7, 12); lotes.append((t, min(total, t + w))); t += w
    # (cada lote: o material, a altura)
    estilos = []
    for l0, l1 in lotes:
        r = rnd.random()
        mat = rnd.choice(REBOCOS) if r < 0.4 else M['cinza_pint'] if r < 0.52 else M['cru'] if r < 0.68 else M['descascado'] if r < 0.8 else M['bloco'] if r < 0.9 else M['grafite']
        # (o lote na frente de uma casa medida no Street View: o muro da cor dela — a do muro, quando a ficha diz — e o portão
        # da cor da ficha, quando ela diz)
        portao, grade = None, False
        if _CASAS_FICHA:
            t, pos = (l0 + l1) / 2, 0.0; mx, my = segs[-1][1]
            for a_, b_, L_ in segs:
                if pos + L_ >= t: f_ = (t - pos) / L_; mx, my = a_[0] + (b_[0] - a_[0]) * f_, a_[1] + (b_[1] - a_[1]) * f_; break
                pos += L_
            cs = casa_atras(mx, my)
            if cs is not None:
                ca = cs['casa']; o2 = ca.get('onde2') if ca.get('parede2') else None
                mat = mat_cor(ca['parede2'] if o2 == 'muro' else ca['parede'], 'reboco', 3.0, 'parede')
                if o2 == 'portao': portao = chave_cor(ca['parede2'], 'enrolar', 1.2, 'portao', rug=0.5)
                grade = ca.get('terreo') in ('portaria', 'grade', 'pilotis')
        estilos.append((mat, rnd.uniform(2.1, 2.7), portao, grade))
    pos = 0.0
    for a, b, L in segs:
        ang = math.atan2(b[1] - a[1], b[0] - a[0]); Q = P.Quadro(K, a[0], a[1], ang)
        for k, (l0, l1) in enumerate(lotes):
            s0, s1 = max(l0, pos), min(l1, pos + L)
            if s1 - s0 < 0.05: continue
            mat, hm, _, grade = estilos[k]
            x0, x1 = s0 - pos, s1 - pos
            if grade:
                # (na frente do prédio de portaria: a mureta da cor dele com a grade de ferro em cima, como nas fotos)
                Q.caixa((x0 + x1) / 2, 0.08, 0, x1 - x0, 0.16, 0.7, M['cru'], mats={'frente': mat})
                Q.quad((x0, 0.08, 0.7), (x1, 0.08, 0.7), (x1, 0.08, hm), (x0, 0.08, hm), M['gradil_cz'])
                Q.caixa((x0 + x1) / 2, 0.08, hm, x1 - x0, 0.06, 0.05, M['ferro'])
                continue
            Q.caixa((x0 + x1) / 2, 0.08, 0, x1 - x0, 0.16, hm, M['cru'], mats={'frente': mat})
            Q.caixa((x0 + x1) / 2, 0.08, hm, x1 - x0 + 0.02, 0.24, 0.07, M['concreto'])
        pos += L
    # (o portão e a porta de cada lote, no segmento em que cai o meio dele)
    for k, (l0, l1) in enumerate(lotes):
        if l1 - l0 < 4.5: continue
        meio = (l0 + l1) / 2; pos = 0.0
        for a, b, L in segs:
            if pos <= meio <= pos + L and L > 3.6:
                ang = math.atan2(b[1] - a[1], b[0] - a[0]); Q = P.Quadro(K, a[0], a[1], ang)
                xm = min(max(meio - pos, 1.6), L - 1.6); r = rnd.random()
                if r < 0.62:
                    w = min(2.8, L - 0.6)
                    P.enrolar(Q, M, xm, w, min(2.1, estilos[k][1] - 0.15), mat=estilos[k][2] or rnd.choice(['portao_br', 'portao_br', 'portao_cz', 'ferro_br']))
                elif r < 0.85:
                    portao_lanca(Q, M, xm, min(2.6, L - 0.6), 1.9, y=-0.05)
                if L > 6 and rnd.random() < 0.7:
                    P.porta(Q, M, min(L - 0.6, xm + 2.1), 0.8, 2.0, rnd.choice(['ferro_br', 'ferro']))
                if rnd.random() < 0.45: P.pichar(Q, M, max(1.2, xm - 1.8), 0.5, 2.0, 0.8, rnd.randrange(4))
                Q.caixa(max(0.5, xm - 2.0), -0.06, 1.3, 0.35, 0.12, 0.45, M['cru'])        # (a caixa do medidor de luz)
                break
            pos += L


# (o muro de frente pra Alberto Craveiro e pra Paulino Rocha, no Street View: o muro alto e comprido do terreno grande —
# concreto manchado, pintado de verde-petróleo ou de preto —, coberto de pichação e quase sem portão)
_eixos_av = [TL(r['pts']) for r in D['ruas'] if r.get('pistas') and len(r['pts']) > 1]
def _perto_av(pts, lim=16.0):
    mx, my = pts[len(pts) // 2]
    for e in _eixos_av:
        for a, b in zip(e, e[1:]):
            dx, dy = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dy * dy
            t = 0 if L2 < 1e-6 else max(0, min(1, ((mx - a[0]) * dx + (my - a[1]) * dy) / L2))
            if math.hypot(mx - a[0] - dx * t, my - a[1] - dy * t) < lim: return True
    return False

def muro_alto(pts, rnd):
    segs = [(a, b, math.hypot(b[0] - a[0], b[1] - a[1])) for a, b in zip(pts, pts[1:])]
    segs = [s_ for s_ in segs if s_[2] > 0.05]
    total = sum(s_[2] for s_ in segs)
    if total < 1.5: return
    lotes = []; t = 0.0
    while t < total - 0.5:
        w = rnd.uniform(14, 32); lotes.append((t, min(total, t + w))); t += w
    est = [(rnd.choice([M['descascado'], M['descascado'], M['cinza_pint'], M['cru'], M['verde_pint'], M['preto_pint']]), rnd.uniform(2.8, 3.4)) for _ in lotes]
    pos = 0.0
    for a, b, L in segs:
        ang = math.atan2(b[1] - a[1], b[0] - a[0]); Q = P.Quadro(K, a[0], a[1], ang)
        for k, (l0, l1) in enumerate(lotes):
            s0, s1 = max(l0, pos), min(l1, pos + L)
            if s1 - s0 < 0.05: continue
            mat, hm = est[k]; x0, x1 = s0 - pos, s1 - pos
            Q.caixa((x0 + x1) / 2, 0.1, 0, x1 - x0, 0.2, hm, M['cru'], mats={'frente': mat})
            x = x0 + rnd.uniform(0.5, 2.5)
            while x < x1 - 2.0:
                if rnd.random() < 0.7: P.pichar(Q, M, x + 1.0, rnd.uniform(0.4, 1.0), rnd.uniform(1.6, 3.0), rnd.uniform(0.8, 1.4), rnd.randrange(4))
                x += rnd.uniform(2.5, 5.0)
        pos += L
    for k, (l0, l1) in enumerate(lotes):
        if l1 - l0 < 10 or rnd.random() > 0.2: continue
        meio = (l0 + l1) / 2; pos = 0.0
        for a, b, L in segs:
            if pos <= meio <= pos + L and L > 5:
                Q = P.Quadro(K, a[0], a[1], math.atan2(b[1] - a[1], b[0] - a[0]))
                P.enrolar(Q, M, min(max(meio - pos, 2.0), L - 2.0), min(3.6, L - 1.0), 2.6, mat=rnd.choice(['portao_cz', 'ferro_br']))
                break
            pos += L

_n_alto = 0
for i, m in enumerate(D['muros']):
    pts_ = TL(m)
    if len(pts_) > 1 and _perto_av(pts_): muro_alto(pts_, random.Random(i * 31 + 5)); _n_alto += 1
    else: muro(pts_, random.Random(i * 31 + 5))
print('muros altos de avenida:', _n_alto, flush=True)
print('muros:', len(D['muros']), '| faces:', len(K.bm.faces), flush=True)

# ---------------------------------------------------------------------
# AS CERCAS: a grade do estádio, o guarda-corpo de madeira do terreno, o muro, o gradil do jogo
# ---------------------------------------------------------------------
for c in D['cercas']:
    pts = TL(c['pts'])
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 0.1: continue
        ang = math.atan2(b[1] - a[1], b[0] - a[0]); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        if c['tipo'] == 'grade_estadio':
            K.caixa(mx, my, 0, L, 0.2, 0.45, M['concreto'], rot=ang)
            K.quad((a[0], a[1], 0.45), (b[0], b[1], 0.45), (b[0], b[1], 2.8), (a[0], a[1], 2.8), M['tela_cinza'])
            K.tubo((a[0], a[1], 2.8), (b[0], b[1], 2.8), 0.04, M['grade_cinza'], 4)
            t = 0.0
            while t <= L:
                K.caixa(a[0] + ux * t, a[1] + uy * t, 0, 0.08, 0.08, 2.85, M['grade_cinza'], rot=ang); t += 2.5
        elif c['tipo'] == 'guarda_corpo':
            t = 0.0
            while t <= L:
                K.caixa(a[0] + ux * t, a[1] + uy * t, 0, 0.14, 0.14, 1.1, M['madeira'], rot=ang); t += 2.0
            for z in (0.5, 0.95): K.caixa(mx, my, z, L, 0.07, 0.1, M['madeira'], rot=ang)
        elif c['tipo'] == 'guarda_corpo_cc':
            # (a beira da trincheira do túnel: pilarete de concreto a cada 2,5 m e dois tubos cinza)
            t = 0.0
            while t <= L:
                K.caixa(a[0] + ux * t, a[1] + uy * t, 0, 0.22, 0.22, 1.15, M['concreto'], rot=ang); t += 2.5
            K.caixa(mx, my, 0, L, 0.3, 0.25, M['concreto'], rot=ang)
            for z in (0.6, 1.0): K.tubo((a[0], a[1], z), (b[0], b[1], z), 0.05, M['grade_cinza'], 6)
        elif c['tipo'] == 'parapeito_ponte':
            # (o parapeito da ponte do anel, no Street View da rotatória: a mureta branca de concreto de 1 m na beira da laje e
            # o guarda-corpo em cima — do lado da ilha, os tubos azuis com os montantes vermelhos; do lado de fora, cinza)
            ilha_ = c.get('lado') == 'ilha'
            K.caixa(mx, my, 0, L + 0.04, 0.28, 1.0, M['branco_pint'], rot=ang)
            mt_ = M['vermelho_pint'] if ilha_ else M['grade_cinza']; tb_ = M['azul_pint'] if ilha_ else M['grade_cinza']
            t = 0.0
            while t <= L:
                K.caixa(a[0] + ux * t, a[1] + uy * t, 1.0, 0.07, 0.07, 0.62, mt_, rot=ang); t += 1.8
            for z in (1.3, 1.58): K.tubo((a[0], a[1], z), (b[0], b[1], z), 0.035, tb_, 6)
        elif c['tipo'] == 'mureta_anel':
            # (a mureta branca da beira do anel antes da ponte do lado do estádio: a mesma do parapeito, sem guarda-corpo em cima)
            K.caixa(mx, my, 0, L + 0.04, 0.28, 1.0, M['branco_pint'], rot=ang)
        elif c['tipo'] == 'guarda_corpo_tubo':
            # (o guarda-corpo do terreno baldio, no Street View de set/2024: o pilar cinza quadrado de 1,2 m a cada 2,6 m e os
            # três tubos deitados)
            t = 0.0
            while t <= L:
                K.caixa(a[0] + ux * t, a[1] + uy * t, 0, 0.12, 0.12, 1.2, M['grade_cinza'], rot=ang); t += 2.6
            for z in (0.35, 0.72, 1.08): K.tubo((a[0], a[1], z), (b[0], b[1], z), 0.03, M['grade_cinza'], 6)
        elif c['tipo'] == 'gradil_verde':
            # (o gradil do CFO, no Street View da rotatória: a tela soldada verde de 2 m no chão e o montante a cada 2,5 m)
            K.quad((a[0], a[1], 0.02), (b[0], b[1], 0.02), (b[0], b[1], 2.0), (a[0], a[1], 2.0), M['tela_verde'])
            t = 0.0
            while t <= L:
                K.caixa(a[0] + ux * t, a[1] + uy * t, 0, 0.06, 0.06, 2.05, M['grade_verde'], rot=ang); t += 2.5
        elif c['tipo'] in ('muro_estadio', 'muro_divisa', 'muro_bege', 'muro_faixa'):
            # (o muro do Presidente Vargas, no Street View: o reboco liso cinza do estádio, o bege do estacionamento, a divisa
            # com o fundo das casas, o cinza da frente do ginásio com a faixa amarela; a pingadeira de concreto em cima)
            h_ = float(c.get('h') or 2.9)
            K.caixa(mx, my, 0, L + 0.2, 0.2, h_, mat_cor(c.get('cor') or '#a3a199', 'reboco', 3.0), rot=ang)
            K.caixa(mx, my, h_, L + 0.24, 0.28, 0.07, M['concreto'], rot=ang)
            if c['tipo'] == 'muro_faixa': K.caixa(mx, my, h_ - 0.7, L + 0.22, 0.22, 0.35, mat_cor('#e2b623', None, 1.0, 'faixa'), rot=ang)
        elif c['tipo'] == 'gradil_branco':
            # (o gradil do Presidente Vargas: a mureta cinza de 0,95 m e, em cima, a barra chata branca em pé até 2,3 m, com o
            # montante a cada 2,4 m e o tubo de cima)
            h_ = float(c.get('h') or 2.3)
            K.caixa(mx, my, 0, L + 0.2, 0.22, 0.95, mat_cor('#8f948b', 'reboco', 3.0), rot=ang)
            K.quad((a[0], a[1], 0.95), (b[0], b[1], 0.95), (b[0], b[1], h_), (a[0], a[1], h_), M['gradil_br'])
            K.tubo((a[0], a[1], h_ - 0.12), (b[0], b[1], h_ - 0.12), 0.03, M['tubo_br'], 4)
            t = 0.0
            while t <= L:
                K.caixa(a[0] + ux * t, a[1] + uy * t, 0.95, 0.07, 0.07, h_ - 0.95, M['tubo_br'], rot=ang); t += 2.4
        elif c['tipo'] == 'portao_branco':
            # (o portão de grade branca, do chão até 2,5 m, com o quadro de tubo e os pilares de reboco cinza nas pontas)
            h_ = float(c.get('h') or 2.5)
            K.quad((a[0], a[1], 0.04), (b[0], b[1], 0.04), (b[0], b[1], h_), (a[0], a[1], h_), M['gradil_br'])
            for z_ in (0.08, h_ - 0.05, h_ * 0.5): K.tubo((a[0], a[1], z_), (b[0], b[1], z_), 0.035, M['tubo_br'], 4)
            for e_ in (a, b): K.caixa(e_[0], e_[1], 0, 0.3, 0.3, h_ + 0.25, mat_cor('#a3a199', 'reboco', 3.0), rot=ang)
        elif c['tipo'] == 'wall':
            K.caixa(mx, my, 0, L, 0.2, 2.5, M['cru'], rot=ang, mats={'frente': M['descascado'], 'tras': M['descascado']})
        else:
            Q = P.Quadro(K, a[0], a[1], ang); portao_lanca(Q, M, L / 2, L, 2.2)
print('cercas:', len(D['cercas']), '| faces:', len(K.bm.faces), flush=True)

# ---------------------------------------------------------------------
# OS PORTÕES DO ESTÁDIO: o pórtico com o nome, as catracas, a bilheteria
# ---------------------------------------------------------------------
for g in D['portoes']:
    if g.get('n') in SETOR_N: continue                  # (a entrada do setor, desenhada com os prédios)
    x, y = T(g['u'], g['v']); dx, dy = g.get('dir', [1, 0]); larg = g.get('larg', 9)
    ang = math.atan2(-dx, dy)                     # (o `dir` do portão é o rumo de quem entra: a frente do pórtico olha pro outro lado)
    Q = P.Quadro(K, x, y, ang)
    for sx in (-larg / 2 - 0.3, larg / 2 + 0.3): Q.caixa(sx, 0, 0, 0.6, 0.6, 4.6, M['concreto'])
    Q.caixa(0, 0, 4.6, larg + 1.6, 0.7, 0.9, M['branco'])
    Q.texto(g.get('nome', 'PORTÃO'), 0, -0.38, 5.05, 0.55, M['lona_az'], 0.05)
    for k in range(-2, 3):
        Q.caixa(k * 1.4, 1.8, 0, 0.25, 0.7, 1.0, M['aluminio']); Q.tubo((k * 1.4, 1.5, 0.9), (k * 1.4 + 0.6, 1.5, 0.9), 0.03, M['aluminio'])
    Q.caixa(larg / 2 + 3.2, 0.5, 0, 2.6, 2.0, 2.6, M['branco']); Q.caixa(larg / 2 + 3.2, 0.5, 2.6, 3.0, 2.4, 0.15, M['concreto'])
    Q.quad((larg / 2 + 2.2, -0.51, 1.0), (larg / 2 + 4.2, -0.51, 1.0), (larg / 2 + 4.2, -0.51, 1.9), (larg / 2 + 2.2, -0.51, 1.9), M['vidro_cl'])
    Q.texto('BILHETERIA', larg / 2 + 3.2, -0.52, 2.25, 0.22, M['lona_az'], 0.02)

# ---------------------------------------------------------------------
# A RUA: as árvores, os coqueiros, os postes, a fiação, as placas, o ponto de ônibus, os carros parados
# ---------------------------------------------------------------------
segs_rua = []
for r in D['ruas']:
    if len(r['pts']) < 2 or r.get('tunel'): continue
    pts = TL(r['pts'])
    for a, b in zip(pts, pts[1:]): segs_rua.append((a, b, r))


def rua_perto(x, y):
    melhor = None
    for a, b, r in segs_rua:
        dx, dy = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dy * dy
        t = 0 if L2 < 1e-6 else max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2))
        px, py = a[0] + dx * t, a[1] + dy * t; dd = math.hypot(x - px, y - py)
        if melhor is None or dd < melhor[0]: melhor = (dd, px, py, r, math.atan2(dy, dx))
    return melhor


# (o canteiro alto de concreto das mangueiras: a caixa cinza de quase 1 m, com a terra em cima)
for c_ in D.get('canteiros', []):
    pts_ = TL(c_['pts'])
    if area(pts_) < 0: pts_ = pts_[::-1]
    K.prisma(pts_, 0, c_.get('h', 0.95), M['canteiro_cz'], topo=False)
    K.prisma([(x_, y_) for x_, y_ in pts_], c_.get('h', 0.95) - 0.12, 0.08, M['terra'])


def mangueira(x, y, h, r, cx, cy, rnd):
    """a mangueira de copa larga: o tronco grosso que abre em galhos até a copa (que pode não estar em cima do tronco)"""
    K.cilindro(x, y, 0, 0.42, h * 0.45, M['tronco'], lados=8, r2=0.32)
    for k in range(5):
        a = k * 1.26 + rnd.random() * 0.5; d = r * rnd.uniform(0.3, 0.55)
        K.tubo((x, y, h * 0.42), (cx + math.cos(a) * d, cy + math.sin(a) * d, h * rnd.uniform(0.62, 0.75)), 0.16, M['tronco'], 5)
    blocos = [(0.0, 0.0, 0.84, r * 0.5)] + [(k * 0.9 + rnd.random() * 0.4, r * rnd.uniform(0.45, 0.62), rnd.uniform(0.7, 0.84), r * rnd.uniform(0.38, 0.46)) for k in range(7)]
    for a, d, zf, rr in blocos:
        bx, by = cx + math.cos(a) * d, cy + math.sin(a) * d
        if 'folhagem' in M: P.copa(K, M, bx, by, h * zf, rr, rnd, n=12, achatar=0.7)
        else: K.cilindro(bx, by, h * zf - rr * 0.5, rr, rr, M['folha'], lados=8, r2=rr * 0.6)


# (AS ÁRVORES POSTAS DO GLB do estádio — a calçada e as fileiras dos arredores, `arvoresEmOrdem` do arredores.mjs, dono,
# 24/12/2026: "Tem árvore no meio da rua, corrija e organize isso" —: o tronco tem nome; vira a árvore de folhas daqui, no mesmo
# lugar, e a low-poly do GLB sai na hora de trazer o estádio. A do mapa a menos de 4,5 m é a mesma árvore: fica a do mapa)
def _troncos_glb(arq):
    import struct
    from mathutils import Matrix, Quaternion, Vector as V_
    with open(arq, 'rb') as f_: b_ = f_.read()
    if b_[:4] != b'glTF': return []
    g_ = json.loads(b_[20:20 + struct.unpack('<I', b_[12:16])[0]]); out = []
    def anda(i_, M_):
        nd = g_['nodes'][i_]
        if 'matrix' in nd: L_ = Matrix([nd['matrix'][c::4] for c in range(4)])
        else:
            q_ = nd.get('rotation', [0, 0, 0, 1]); s_ = nd.get('scale', [1, 1, 1])
            L_ = Matrix.Translation(V_(nd.get('translation', [0, 0, 0]))) @ Quaternion((q_[3], q_[0], q_[1], q_[2])).to_matrix().to_4x4() @ Matrix.Diagonal((*s_, 1))
        W_ = M_ @ L_
        if (nd.get('name') or '').startswith('arvore_tronco'): p_ = W_.to_translation(); out.append([round(p_.x, 2), round(-p_.z, 2)])
        for c_ in nd.get('children', []): anda(c_, W_)
    for i_ in g_['scenes'][g_.get('scene', 0)]['nodes']: anda(i_, Matrix.Identity(4))
    return out
_ARV = ('arvore', 'arvore_nova', 'arvore_grande', 'palmeira', 'palmeira_azul')
_do_mapa = [pt['p'] for pt in D['pontos'] if pt['k'] in _ARV]
def _perto_do_predio(p, pts, folga=1.0):
    """dentro do contorno, ou a menos de `folga` da parede (a planta redesenha alguns prédios pelo satélite, maiores que os
    do jogo: a guarita do lado norte do Maracanã virou um retângulo de 16 m, e a árvore da calçada do jogo caía dentro dela)"""
    x, y = p; c = False
    for i in range(len(pts)):
        (x1, y1), (x2, y2) = pts[i], pts[i - 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
        dx, dy = x2 - x1, y2 - y1; t = max(0.0, min(1.0, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy or 1e-9)))
        if math.hypot(x - x1 - dx * t, y - y1 - dy * t) < folga: return True
    return c
_pred = [b['pts'] for b in D.get('predios', []) if b.get('pts') and len(b['pts']) >= 3]
_glb = [p for p in _troncos_glb(ESTADIO) if all(math.dist(p, q) >= 4.5 for q in _do_mapa) and not any(_perto_do_predio(p, q) for q in _pred)]
D['pontos'] += [{'k': 'arvore', 'p': p} for p in _glb]
print('árvores postas do GLB: %d (as outras são as do mapa)' % len(_glb), flush=True)

for i, pt in enumerate(D['pontos']):
    x, y = T(*pt['p']); r = random.Random(i * 13 + 1); k = pt['k']
    if k == 'arvore_grande':
        cx_, cy_ = T(*pt['copa']) if pt.get('copa') else (x, y)
        mangueira(x, y, float(pt.get('h') or 9.0), float(pt.get('r') or 6.0), cx_, cy_, r)
        continue
    if not (-10 <= x <= LARG_M + 10 and -ALT_M - 10 <= y <= 10): continue
    if k == 'arvore':
        if r.random() < 0.25: P.arvore_grande(K, M, x, y, r)
        else: P.arvore(K, M, x, y, h=r.uniform(4.5, 7.0), r=r.uniform(1.8, 2.8))
    elif k == 'palmeira': P.palmeira(K, M, x, y, r)
    # (a ilha da rotatória, pelo satélite: a palmeira-azul, a moita e a árvore de copa larga, cada uma no lugar e no tamanho dela)
    elif k == 'palmeira_azul':
        if hasattr(P, 'palmeira_azul'): P.palmeira_azul(K, M, x, y, r, h=pt.get('h'))
        else: P.palmeira(K, M, x, y, r)
    elif k == 'moita':
        if hasattr(P, 'moita'): P.moita(K, M, x, y, r, r=pt.get('r'))
        else: P.arbusto_florido(K, M, x, y, r=pt.get('r', 1.2), h=1.4)
    elif k == 'arvore_ilha':
        rr_ = pt.get('r', 2.5); P.arvore(K, M, x, y, h=max(4.5, rr_ * 2.2), r=rr_)
    elif k == 'arvore_nova':
        # (a árvore nova do canteiro da Alberto Craveiro, no Street View: copa pequena e o protetor de 4 ripas de madeira)
        P.arvore(K, M, x, y, h=r.uniform(2.8, 3.6), r=r.uniform(0.9, 1.3))
        for dx_, dy_ in ((-0.35, -0.35), (0.35, -0.35), (0.35, 0.35), (-0.35, 0.35)):
            K.caixa(x + dx_, y + dy_, 0.15, 0.06, 0.06, 1.5, M['madeira'] if 'madeira' in M else M['ferro'])
        for z_ in (0.6, 1.4):
            K.caixa(x, y - 0.35, 0.15 + z_, 0.76, 0.03, 0.06, M['madeira'] if 'madeira' in M else M['ferro']); K.caixa(x, y + 0.35, 0.15 + z_, 0.76, 0.03, 0.06, M['madeira'] if 'madeira' in M else M['ferro'])
    elif k == 'poste_luz':
        m = rua_perto(x, y); rumo = math.atan2(m[2] - y, m[1] - x) if m and m[0] > 0.5 else 0.0
        dupla = m and m[3]['tipo'] in ('trunk', 'primary') and m[0] > 4
        P.poste_led(K, M, x, y, [rumo, rumo + math.pi] if dupla else [rumo])
    elif k in ('placa_pare', 'placa'):
        K.cilindro(x, y, 0.15, 0.03, 2.3, M['aluminio'], lados=4)
        m = rua_perto(x, y); ang = (m[4] if m else 0)
        Q = P.Quadro(K, x, y, ang)
        if k == 'placa_pare': Q.cilindro(0, -0.05, 2.3, 0.38, 0.03, M['placa_vm'], lados=8)
        else: Q.caixa(0, -0.05, 2.1, 0.6, 0.03, 0.6, M['branco'])
    elif k == 'semaforo':
        K.cilindro(x, y, 0.15, 0.08, 4.6, M['ferro'], lados=6)
        m = rua_perto(x, y); rumo = math.atan2(m[2] - y, m[1] - x) if m else 0
        bx, by = x + math.cos(rumo) * 3.0, y + math.sin(rumo) * 3.0
        K.tubo((x, y, 4.5), (bx, by, 4.6), 0.05, M['ferro'])
        K.caixa(bx, by, 3.6, 0.35, 0.3, 1.0, M['preto'], rot=rumo); K.caixa(bx, by - 0.16, 3.7, 0.2, 0.02, 0.2, M['sinal_vd'], rot=rumo)
    elif k == 'ponto_onibus':
        m = rua_perto(x, y)
        if m:
            ang = math.atan2(m[2] - y, m[1] - x); P.abrigo_onibus(K, M, x, y, ang + math.pi / 2)
    elif k == 'outdoor':
        # (o outdoor num poste só: o painel na frente do poste, a passarela com guarda-corpo e os refletores embaixo dele, a
        # cara com o anúncio virada para `rumo` e as costas de chapa. O poste sobe reto, sem escora, como na foto. O que o mapa
        # marca sem rumo olha para a rua mais perto)
        if 'rumo' in pt: rumo = math.radians(pt['rumo'])
        else:
            m = rua_perto(x, y); rumo = math.atan2(m[2] - y, m[1] - x) if m else 0.0
        L_, H_, z0_ = pt.get('larg', 9.0), pt.get('alt', 3.0), pt.get('z0', 5.0)
        nx_, ny_ = math.cos(rumo), math.sin(rumo); ex_, ey_ = -ny_, nx_          # (a normal da cara e a direita de quem olha)
        F = lambda d, e, z: (x + nx_ * d + ex_ * e, y + ny_ * d + ey_ * e, z)
        K.cilindro(x, y, -0.05, 0.6, 0.25, M['esplanada'], lados=10)            # a sapata
        K.cilindro(x, y, 0.2, 0.23, z0_ + H_ * 0.6 - 0.2, M['azul_outdoor'], lados=10, r2=0.2)
        K.caixa(*F(0.3, 0, z0_ + H_ * 0.45)[:2], z0_ + H_ * 0.45, 0.35, 0.6, 0.35, M['azul_outdoor'], rot=rumo + math.pi / 2)
        K.caixa(*F(0.55, 0, 0)[:2], z0_ - 0.05, L_ + 0.1, 0.3, H_ + 0.1, M['grade_cinza'], rot=rumo + math.pi / 2)
        d_ = 0.72
        K.quad(F(d_, -L_ / 2, z0_), F(d_, L_ / 2, z0_), F(d_, L_ / 2, z0_ + H_), F(d_, -L_ / 2, z0_ + H_), M['anuncio'],
               uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
        zp = z0_ - 0.9                                                           # a passarela, 0,9 m abaixo da cara
        K.caixa(*F(d_ + 0.45, 0, 0)[:2], zp - 0.06, L_ + 0.2, 0.9, 0.06, M['grade_cinza'], rot=rumo + math.pi / 2)
        K.caixa(*F(d_ + 0.2, 0, 0)[:2], zp - 0.3, L_ + 0.2, 0.2, 0.24, M['grade_cinza'], rot=rumo + math.pi / 2)
        for zz_ in (zp + 0.45, zp + 0.9):
            K.tubo(F(d_ + 0.88, -L_ / 2 - 0.1, zz_), F(d_ + 0.88, L_ / 2 + 0.1, zz_), 0.025, M['grade_cinza'])
        for j_ in range(int(L_ // 2) + 1):
            e_ = -L_ / 2 - 0.1 + j_ * (L_ + 0.2) / int(L_ // 2)
            K.tubo(F(d_ + 0.88, e_, zp), F(d_ + 0.88, e_, zp + 0.9), 0.025, M['grade_cinza'])
        for e_ in (-L_ * 0.375, -L_ * 0.125, L_ * 0.125, L_ * 0.375):            # os refletores, na beira da passarela
            K.tubo(F(d_ + 0.9, e_, zp + 0.05), F(d_ + 1.5, e_, zp + 0.35), 0.03, M['grade_cinza'])
            K.caixa(*F(d_ + 1.55, e_, 0)[:2], zp + 0.3, 0.45, 0.3, 0.22, M['preto'], rot=rumo + math.pi / 2)
# (os postes de rede: o de concreto com a cruzeta; a fiação de três fios e o feixe dos cabos pretos)
pontas = []
for i, pr in enumerate(D['postes_rede']):
    x, y = T(*pr['p'])
    pts = P.poste(K, M, x, y, pr['rumo'], trafo=(i % 5 == 2))
    pontas.append(pts)
for i, j in D['fios']:
    a, b = pontas[i], pontas[j]
    ai = sorted(a, key=lambda p: (p[0] - b[1][0]) ** 2 + (p[1] - b[1][1]) ** 2)
    for p, q2 in zip(a, b if math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1]) <= math.hypot(a[0][0] - b[2][0], a[0][1] - b[2][1]) else b[::-1]):
        P.fio(K, M, p, q2, flecha=0.5, n=6)
    # (os cabos de telefone e internet, mais baixos e mais caídos: o feixe preto da foto)
    (ax, ay, _), (bx, by, _) = a[1], b[1]
    for z, fl in ((6.6, 0.9), (6.3, 1.1), (6.0, 1.0)):
        P.fio(K, M, (ax, ay, z), (bx, by, z), flecha=fl, n=6)
print('rua: %d pontos, %d postes de rede, %d vãos de fio | faces: %d' % (len(D['pontos']), len(D['postes_rede']), len(D['fios']), len(K.bm.faces)), flush=True)

# os carros parados na beira das ruas de casa (uns 35%, a cada 14 m)
CORES_CARRO = M['carro']; nc = 0
for r in D['ruas']:
    if r['tipo'] not in ('residential', 'living_street', 'tertiary', 'unclassified') or len(r['pts']) < 2: continue
    pts = TL(r['pts']); rr = random.Random(len(pts) * 101 + int(abs(pts[0][0]) * 10)); resto = 5.0
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 1: continue
        ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L; t = resto
        while t < L - 2:
            if rr.random() < 0.35:
                lado = rr.choice((-1, 1)); off = r['larg'] / 2 - 1.1
                cx, cy = a[0] + ux * t - uy * off * lado, a[1] + uy * t + ux * off * lado
                if dentro_quadro(cx, cy):
                    if rr.random() < 0.85: P.carro(K, M, cx, cy, math.atan2(uy, ux) + (0 if lado > 0 else math.pi), rr.choice(CORES_CARRO), velho=rr.random() < 0.4)
                    else: P.moto(K, M, cx, cy, math.atan2(uy, ux), rr.choice(CORES_CARRO))
                    nc += 1
            t += 14.0
        resto = t - L
print('carros:', nc, '| faces:', len(K.bm.faces), flush=True)

ob = K.terminar('arredores')

# ---------------------------------------------------------------------
# O ESTÁDIO (o da ficha, posto em pé pela bancada): a arquibancada mais leve, as cores repetidas num material só
# ---------------------------------------------------------------------
antes = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=ESTADIO)
novos = [o for o in bpy.data.objects if o not in antes and o.type == 'MESH']
# (as árvores postas do GLB já estão na cena, de folhas: a low-poly sai)
for o in [o for o in novos if o.name.startswith(('arvore_tronco', 'arvore_copa'))]:
    bpy.data.objects.remove(o); novos.remove(o)
for o in list(novos):
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
    ex = max(b.x for b in bb) - min(b.x for b in bb); ey = max(b.y for b in bb) - min(b.y for b in bb); ez = max(b.z for b in bb) - min(b.z for b in bb)
    # (o chão do gerador: o chão é o nosso. Só o que é CHATO e grande: antes ia tudo o que passava de 300 m, e o Maracanã, de
    # 315 m, perdeu a lona e as galerias da fachada — o dono, 24/12/2026: "Que visão esquisita da fachada externa do Maracanã
    # é essa". No Castelão e no PV, a regra nova apaga as mesmas duas peças da velha: o chão de 1400 m e o piso do estádio)
    if ez < 0.3 and (ex > 300 or ey > 300 or ex * ey > 20000):
        bpy.data.objects.remove(o); novos.remove(o)
for o in novos:
    if len(o.data.polygons) > 100000:
        md = o.modifiers.new('leve', 'DECIMATE'); md.ratio = 0.14
# (as quatro malhas grandes trazem a cor em cada vértice; as 4 mil pecinhas, a cor no material: todas passam a ter a cor
# no vértice, e o estádio inteiro fica com um material só)
ref = next((o.data.color_attributes['Color'] for o in novos if 'Color' in o.data.color_attributes), None)
dom, typ = (ref.domain, ref.data_type) if ref else ('CORNER', 'BYTE_COLOR')
for o in novos:
    if 'Color' in o.data.color_attributes: continue
    m = o.data.materials[0] if o.data.materials else None
    c = (0.8, 0.8, 0.8)
    if m and m.use_nodes and m.node_tree.nodes.get('Principled BSDF'):
        bc_ = m.node_tree.nodes['Principled BSDF'].inputs['Base Color']; c = tuple(bc_.default_value[:3])
        # (a cor que vem de uma textura — o piso do entorno, no padrão desenhado dele — não é a do valor solto, que fica branco:
        # o gramado do canto da esplanada do Mineirão saía um triângulo branco. Vale a média da imagem, passada pra linear)
        tx_ = next((n_ for n_ in m.node_tree.nodes if n_.type == 'TEX_IMAGE' and n_.image), None) if bc_.is_linked else None
        if tx_ is not None and tx_.image.size[0] > 0:
            import numpy as _npt
            px_ = _npt.asarray(tx_.image.pixels[:], dtype=_npt.float32).reshape(-1, 4)[:, :3].mean(axis=0)
            c = tuple(float(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92) for x in px_)
    at = o.data.color_attributes.new('Color', typ, dom)
    for d_ in at.data: d_.color = (*c, 1.0)
bpy.ops.object.select_all(action='DESELECT')
for o in novos: o.select_set(True)
bpy.context.view_layer.objects.active = novos[0]
bpy.ops.object.convert(target='MESH')
bpy.ops.object.join()
est = bpy.context.view_layer.objects.active; est.name = 'estadio'
for p_ in est.data.polygons: p_.material_index = 0
est.data.materials.clear()
mest = bpy.data.materials.new('estadio_cor'); mest.use_nodes = True
nt = mest.node_tree; bs = nt.nodes['Principled BSDF']; at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'Color'
nt.links.new(at.outputs['Color'], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = 0.75
est.data.materials.append(mest)
novos_mats = [mest]
est.location = (est.location.x - X0, est.location.y - Y0, est.location.z)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
print('estádio: %d triângulos, %d materiais' % (sum(len(p.vertices) - 2 for p in est.data.polygons), len(novos_mats)), flush=True)

# ---------------------------------------------------------------------
# OS PEDAÇOS (o jogo só desenha o que a câmera vê): o entorno em quadrados de 96 m
# ---------------------------------------------------------------------
TAM = 96.0
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
bpy.ops.object.mode_set(mode='EDIT')
pedacos = []
nx_, ny_ = int(math.ceil((LARG_M + 60) / TAM)), int(math.ceil((ALT_M + 60) / TAM))
for ix in range(nx_):
    for iy in range(ny_):
        bm = bmesh.from_edit_mesh(ob.data)
        x0, y0 = -30 + ix * TAM, 30 - (iy + 1) * TAM
        alg = False
        for f in bm.faces:
            c = f.calc_center_median(); s = (x0 <= c.x < x0 + TAM or (ix == nx_ - 1 and c.x >= x0) or (ix == 0 and c.x < x0)) and \
                (y0 <= c.y < y0 + TAM or (iy == 0 and c.y >= y0) or (iy == ny_ - 1 and c.y < y0))
            f.select_set(s); alg = alg or s
        bmesh.update_edit_mesh(ob.data)
        if alg and not (ix == nx_ - 1 and iy == ny_ - 1): bpy.ops.mesh.separate(type='SELECTED')
bpy.ops.object.mode_set(mode='OBJECT')
partes = [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('arredores')]
for k, o in enumerate(partes): o.name = 'pedaco_%02d' % k
print('pedaços:', len(partes), flush=True)

# ---------------------------------------------------------------------
# A FICHA DO JOGO (as grades vêm da planta) e o modelo
# ---------------------------------------------------------------------
S = D['escala']; px = lambda x, y: (round(x * S), round(-y * S))
cena = D['cena']
postes = []
for o in [pp for pp in K.postes]:
    x, y, lx, ly = o[:4]
    if dentro_quadro(x, y): postes.append([*px(x, y), *px(lx, ly)])
nome = D['id'].replace('estadio-', 'estadio_')
dados = dict(id=D['id'] + '-3d', base=D['id'], familia='arredores-' + D['id'], nome=D['nome'], largura=D['largura'], altura=D['altura'], celula=D['celula'],
             mascara=D['grades']['mascara'], alturas=D['grades']['alturas'], pisos=D['grades']['pisos'], postes=postes,
             spawns=cena['spawns'], entradas=cena['entradas'], fugas=cena.get('fugas', []), pmPostos=cena.get('pmPostos', []),
             filas=cena.get('filas', []), grades=cena.get('grades', []), assentos=cena.get('assentos', []), escala=S, arredores=True,
             variantes=D.get('variantes', {}))
with open(os.path.join(SAIDA, nome + '.json'), 'w') as f: json.dump(dados, f, ensure_ascii=False)
bpy.ops.object.select_all(action='DESELECT')
for o in partes + [est]: o.select_set(True)
bpy.context.view_layer.objects.active = est
bpy.ops.export_scene.gltf(filepath=os.path.join(SAIDA, nome + '.glb'), export_format='GLB', use_selection=True,
                          export_image_format='JPEG', export_jpeg_quality=82, export_apply=True, export_yup=True,
                          export_texcoords=True, export_normals=True, export_materials='EXPORT', export_cameras=False, export_lights=False,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
                          export_draco_position_quantization=14, export_draco_normal_quantization=8, export_draco_texcoord_quantization=10)
tri = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in partes + [est])
print('TRIANGULOS', tri, '| glb %.1f MB' % (os.path.getsize(os.path.join(SAIDA, nome + '.glb')) / 1e6), flush=True)

if '--vistas' in sys.argv:
    # (fotos de conferência, da altura de quem anda. Dono, 22/12/2026: "Corrija as câmeras" — a câmera caía dentro de
    # prédio, de cara pra parede ou olhando pro chão. Agora cada uma fica no chão onde se anda, com a linha até o alvo
    # livre de prédio na grade, a 14–30 m do alvo; o alvo é o portão (do lado de fora, na frente dele), o ponto onde o
    # bonde nasce (olhando pro estádio) e os cruzamentos novos do noroeste (olhando ao longo da rua))
    import numpy as _np
    CEL = D['celula'] / S
    def _grade(txt, alterna):
        linhas = []
        for ln in txt.split(';'):
            row = []
            if alterna:
                v = 0
                for n in ln.split(','):
                    row += [v] * int(n); v = 1 - v
            else:
                for t in ln.split(','):
                    a, _, n = t.partition('*'); row += [int(a)] * (int(n) if n else 1)
            linhas.append(row)
        L = max(len(r) for r in linhas)
        return _np.array([r + [0] * (L - len(r)) for r in linhas])
    ANDA = _grade(D['grades']['mascara'], True); ALTU = _grade(D['grades']['alturas'], False)
    NR, NC = ANDA.shape
    def _cel(bx, by): return int(-by / CEL), int(bx / CEL)
    def _anda(bx, by, folga=1):
        r, c = _cel(bx, by)
        if not (folga <= r < NR - folga and folga <= c < NC - folga): return False
        return bool(ANDA[r - folga:r + folga + 1, c - folga:c + folga + 1].all())
    def _livre(ax, ay, bx, by, menos=2.0):
        d = math.hypot(bx - ax, by - ay); n = max(2, int(d / (CEL * 0.5)))
        for i in range(n + 1):
            t = i / n
            if t * d > d - menos: break
            r, c = _cel(ax + (bx - ax) * t, ay + (by - ay) * t)
            if not (0 <= r < NR and 0 <= c < NC) or ALTU[r, c] > 0 or not ANDA[r, c]: return False
        return True
    est_c = T(0, 0)
    def _camera(tx, ty, pref=None, dmin=14, dmax=30):
        melhor = None
        for d in range(dmin, dmax + 1, 2):
            for k in range(36):
                a = k * math.pi / 18; cx, cy = tx + d * math.cos(a), ty + d * math.sin(a)
                if not _anda(cx, cy) or not _livre(cx, cy, tx, ty): continue
                nota = -abs(d - 24) * 0.3
                if pref is not None: nota += 8 * (math.cos(a) * pref[0] + math.sin(a) * pref[1])
                if melhor is None or nota > melhor[0]: melhor = (nota, cx, cy)
        return melhor
    vs, nomes = [], []
    for e in cena['entradas']:
        tx, ty = e['x'] / S, -e['y'] / S
        dd_ = math.hypot(tx - est_c[0], ty - est_c[1]) or 1; pref = ((tx - est_c[0]) / dd_, (ty - est_c[1]) / dd_)   # (de fora, de frente pro portão)
        m = _camera(tx, ty, pref, 16, 34)
        if m: vs.append((m[1], m[2], 1.7, tx, ty, 2.6)); nomes.append(e['id'])
    vistos = set()
    for sp in cena['spawns']:
        sx, sy = sp['x'] / S, -sp['y'] / S
        if any(math.hypot(sx - a_, sy - b_) < 25 for a_, b_ in vistos): continue
        vistos.add((sx, sy))
        if not _anda(sx, sy, 0): continue
        # (do ponto do bonde, a direção mais aberta entre as que vão pro estádio)
        a0 = math.atan2(est_c[1] - sy, est_c[0] - sx); best = None
        for k in range(-9, 10):
            a = a0 + k * math.pi / 18; lx, ly = sx + 40 * math.cos(a), sy + 40 * math.sin(a); dd = 0
            for s_ in range(4, 41, 2):
                if not _livre(sx, sy, sx + s_ * math.cos(a), sy + s_ * math.sin(a), 0): break
                dd = s_
            nota = dd - abs(k) * 1.5
            if best is None or nota > best[0]: best = (nota, a)
        a = best[1]; vs.append((sx, sy, 1.7, sx + 30 * math.cos(a), sy + 30 * math.sin(a), 2.2)); nomes.append(sp['id'])
    for (u, v) in [(-8, 235), (-62, 182), (20, 205)]:
        x, y = T(u, v); m = rua_perto(x, y)
        if not m: continue
        cx, cy = m[1], m[2]; best = None
        for a in (m[4], m[4] + math.pi, m[4] + math.pi / 2, m[4] - math.pi / 2):
            dd = 0
            for s_ in range(4, 61, 2):
                if not _livre(cx, cy, cx + s_ * math.cos(a), cy + s_ * math.sin(a), 0): break
                dd = s_
            if best is None or dd > best[0]: best = (dd, a)
        a = best[1]; vs.append((cx - 6 * math.cos(a), cy - 6 * math.sin(a), 1.7, cx + 30 * math.cos(a), cy + 30 * math.sin(a), 2.2)); nomes.append('rua %d,%d' % (u, v))
    for i, (n_, v_) in enumerate(zip(nomes, vs)): print('VISTA', i, n_, ['%.1f' % c for c in v_], flush=True)
    B.vistas(os.path.join(SAIDA, 'vista_' + nome), vs, amostras=int(os.environ.get('AMOSTRAS', '10')))
if os.environ.get('VISTAS_SV'):
    # (a conferência contra o Street View: a mesma posição, altura e rumo de cada foto guardada — fora do repositório —,
    # com a lente de 90° das fotos. O arquivo traz [nome, u, v, rumo] no quadro (u, v); o rumo do Street View é a bússola,
    # e o quadro do mapa está girado: o ângulo no quadro é 185° − rumo)
    sv = json.load(open(os.environ['VISTAS_SV'])); vs = []
    for nome_, u, v, rumo in sv:
        x, y = T(u, v); a = math.radians(185 - rumo)
        vs.append((x, y, 2.5, x + 30 * math.cos(a), y + 30 * math.sin(a), 2.5))
    B.vistas(os.path.join(SAIDA, 'sv_' + nome), vs, amostras=int(os.environ.get('AMOSTRAS', '10')), larg=1024, alt=640, lente=18)
if os.environ.get('VISTAS_LIVRES'):
    # (a conferência com as fotos de drone e de quem passa: [nome, u, v, altura, alvo_u, alvo_v, alvo_altura, lente] no quadro)
    vl = json.load(open(os.environ['VISTAS_LIVRES']))
    # ([…, lente, largura, altura]: a mesma lente e o mesmo tamanho do recorte do Street View que ela confere)
    for it_ in vl:
        nome_, u, v, z, tu, tv, tz, lente = it_[:8]; lg_, at_ = (it_[8], it_[9]) if len(it_) > 9 else (960, 640)
        x, y = T(u, v); tx, ty = T(tu, tv)
        B.vistas(os.path.join(SAIDA, 'livre_' + nome_), [(x, y, z, tx, ty, tz)], amostras=int(os.environ.get('AMOSTRAS', '10')), larg=lg_, alt=at_, lente=lente)
if '--sem-foto' not in sys.argv:
    # a foto de cima (a cena 2D quando o 3D não sobe): um quarto do tamanho do tabuleiro
    B.W, B.H, B.W_PX, B.H_PX = LARG_M, ALT_M, D['largura'] // 4, D['altura'] // 4
    B.foto_de_cima(os.path.join(SAIDA, nome + '.png'), amostras=int(os.environ.get('AMOSTRAS', '16')))
print('PRONTO', D['id'])

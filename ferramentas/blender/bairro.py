"""
AS BRIGAS DE BAIRRO NO BLENDER (25/12/2026), três variações de cada

    blender -b --factory-startup --python ferramentas/blender/bairro.py -- f2-a PASTA/ [--sem-foto] [--vistas]

O dono: "pelo menos três variações de cada cena"; "o ambiente deve ser urbano de favela, classe baixa ou média"; as imagens de antes
"só como modelo pra se inspirar". Os pontos do combate são os das cenas do jogo (jogo.js, BAIRRO_CENAS), postos no chão livre mais perto.

  f2  O BAR DA LAGOA   a: a lagoa atrás do bar, a estrada de terra       b: o açude do lado, com deque e canoa    c: o canal de concreto na favela
  f3  OS BECOS         a: o largo onde os becos se cruzam                b: o beco em S, com o largo do tanque    c: a escadaria e a vala
  m1  A QUADRA DO PARQUE   a: a quadra poliesportiva                     b: a pista de skate       c: o campinho cercado (m1-rua: a mesma cena, só na rua)
  m2  A PRAÇA DO LAGO      a: o lago e os canteiros                      b: o chafariz e o caramanchão    c: a igrejinha
  m3  O QUIOSQUE           a: o calçadão com as mesas                    b: a feira livre          c: os trailers de lanche
  rm  A RUA DE CLASSE MÉDIA   a: casas de muro e jardim                  b: os predinhos           c: a rua do canteiro arborizado
  pr  A PRAIA             a: a orla do calçadão                          b: a praia de pescador    c: a praia do espigão
  mt  O METRÔ             a: a praça da estação subterrânea              b: a estação de superfície   c: a estação elevada
  f4  A PRACINHA       a: o triângulo de cimento quebrado                b: a pracinha arborizada, com o coreto   c: o terreiro de terra com campinho
"""
import sys, os, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import base as B, pecas as P
from pecas import Quadro
from quarteirao import Bairro
import ambiente

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['f2-a', '.']
CENA, SAIDA = args[0], args[1]; FAM, VAR = CENA.split('-'); os.makedirs(SAIDA, exist_ok=True)
semente = sum(ord(c) * 31 ** i for i, c in enumerate(CENA)) % 9973; rnd = random.Random(semente); random.seed(semente)
B.limpar(); T = B.gerar_texturas(11); MAT = B.Materiais(T); M = P.materiais_padrao(MAT)
M['asfalto'] = MAT('asfalto', 'asfalto', (1, 1, 1), 6.0); M['calcada'] = MAT('calcada', 'calcada', (1, 1, 1), 4.0); M['meiofio'] = MAT('meiofio', 'concreto', (.85, .84, .80), 1.0); M['faixa'] = MAT('faixa', None, (.92, .92, .90), rug=.7); M['faixa_am'] = MAT('faixa_am', None, (.90, .70, .10), rug=.7)
M['paralelepipedo'] = MAT('paralelepipedo', 'paralelepipedo', (1, 1, 1), 3.0); M['viela'] = MAT('concreto.901', 'concreto', (.60, .58, .55), 3.0)
# (concreto.901 e companhia: o nome entra na regra do chão sem repetição do jogo, em briga3d.js)
M['agua'] = MAT('agua', None, (.030, .058, .045), rug=.06, metal=.1); M['lodo'] = MAT('terra.901', 'terra', (.38, .40, .30), 3.0); M['cimento'] = MAT('concreto.902', 'concreto', (.92, .90, .85), 3.0)
K = B.Construtor(MAT); Y = lambda y: -y; W, H, F, HC = B.W, B.H, 45.0, 0.15; TUDO = (-F, W + F, -F, H + F)

# ---------------------------------------------------------------------
# o que toda cena usa
# ---------------------------------------------------------------------
def ret(x0, x1, y0, y1, z, mat): K.quad((x0, Y(y1), z), (x1, Y(y1), z), (x1, Y(y0), z), (x0, Y(y0), z), M[mat])
def poli(pts, z, mat):
    q = [(x, Y(y), z) for x, y in pts]
    if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(q, q[1:] + q[:1])) < 0: q.reverse()
    K.face(q, M[mat])
def fecha(pts, h=1.0): K.bloqueia([(x, Y(y)) for x, y in pts], h)
def quad(x0, x1, y0, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def em(z, fn, *a, **k):
    """monta a peça que nasce no chão e levanta até a altura do piso"""
    n = len(K.bm.verts); r = fn(*a, **k); K.bm.verts.ensure_lookup_table()
    for i in range(n, len(K.bm.verts)): K.bm.verts[i].co.z += z
    return r
def peca(nome, x, y, rumo=0.0, cor=None, cor2=None, z=None, bloqueia=True): P.por_peca(K, M, nome, x, Y(y), rumo, cor, cor2, P.piso_em(K, x, Y(y)) if z is None else z, bloqueia)
def bairro(tipos, favela=False, branco=.2, nomes=('BAR DO NENÉM', 'MERCADINHO', 'SALÃO', 'ADEGA', 'DEPÓSITO', 'PADARIA', 'OFICINA', 'BAZAR', 'IGREJA', 'LAN HOUSE')): return Bairro(K, M, rnd, tipos, favela=favela, HC=HC, nomes=nomes, branco=branco)
def carro(x, y, r, velho=False): P.carro(K, M, x, Y(y), r, rnd.choice(M['carro']), velho=velho, oz=P.piso_em(K, x, Y(y)))
def moto(x, y, r): P.moto(K, M, x, Y(y), r, rnd.choice(M['carro']), oz=P.piso_em(K, x, Y(y)))
def arvore(x, y, h=5.5, r=2.1): em(P.piso_em(K, x, Y(y)), P.arvore, K, M, x, Y(y), h, r)
def arvorao(x, y): em(P.piso_em(K, x, Y(y)), P.arvore_grande, K, M, x, Y(y), rnd)
def postes(pts, rumo, fios=True):
    q = [em(P.piso_em(K, x, Y(y)), P.poste, K, M, x, Y(y), rumo, trafo=i % 3 == 1) for i, (x, y) in enumerate(pts)]
    if fios:
        for a, b in zip(q, q[1:]): [P.fio(K, M, a[i], b[i], .5 + .15 * i) for i in range(3)]
    return q
def mancha(x, y, rx, ry, mat, z, n=14):
    """a mancha de contorno irregular no chão (a poça, o capim, o remendo)"""
    poli([(x + rx * math.cos(2 * math.pi * i / n) * rnd.uniform(.72, 1.1), y + ry * math.sin(2 * math.pi * i / n) * rnd.uniform(.72, 1.1)) for i in range(n)], z, mat)
_vez = [0]
def manchas(n, area, mat, r=(.8, 2.4), z=.012):
    """espalha manchas numa área; cada uma um fio de cabelo acima da outra (na mesma altura, piscam ou saem pretas)"""
    _vez[0] += 1
    for i in range(n): x, y = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3]); mancha(x, y, rnd.uniform(*r), rnd.uniform(*r) * .7, mat, z + P.piso_em(K, x, Y(y)) + i * .0005 + _vez[0] * .00004)
def moitas(pts, r=1.0):
    for x, y in pts: P.moita(K, M, x, Y(y), rnd, r * rnd.uniform(.7, 1.3))
def muro(a, b, h=2.2, mat='cru', esp=.15, piche=0):
    (x0, y0), (x1, y1) = a, b; c = math.dist(a, b); an = math.atan2(Y(y1) - Y(y0), x1 - x0); z = P.piso_em(K, (x0 + x1) / 2, Y((y0 + y1) / 2)); K.caixa((x0 + x1) / 2, Y((y0 + y1) / 2), z, c, esp, h, M[mat], rot=an); n = (math.sin(an) * .15, math.cos(an) * .15)
    K.bloqueia([(x0 - n[0], Y(y0) + n[1]), (x1 - n[0], Y(y1) + n[1]), (x1 + n[0], Y(y1) - n[1]), (x0 + n[0], Y(y0) - n[1])], h)
    if piche:
        for lado in (0, 1):
            Q = Quadro(K, *((x0, Y(y0)) if not lado else (x1, Y(y1))), an + math.pi * lado, z)
            for i in range(int(c / 4.5)): rnd.random() < piche and P.pichar(Q, M, 2.2 + i * 4.5, .5, 3.4, .9, rnd.randrange(4), y=-esp / 2 - .012)
def bar(x, y, w, d, nome, cor, z=0.0):
    """o bar de beira: a casa de alvenaria, o balcão aberto pro sul, o telheiro de fibrocimento na frente, o freezer, a prateleira"""
    Q = Quadro(K, x, Y(y + d), 0.0, z); h = 3.0; c = M['reboco%d' % cor]; Q.caixa(w / 2, d - .1, 0, w, .2, h, M['cru']); [Q.caixa(u, d / 2, 0, .2, d, h, c) for u in (.1, w - .1)]; Q.caixa(w / 2, .1, 2.35, w, .2, .65, c); Q.caixa(w * .5, .15, 0, w * .92, .5, 1.05, M['azulejo_b'], mats={'topo': M['madeira']})
    Q.quad((.2, .2, .03), (w - .2, .2, .03), (w - .2, d - .2, .03), (.2, d - .2, .03), M['cimento']); Q.quad((.2, d - .22, .05), (.2, d - .22, 2.4), (w - .2, d - .22, 2.4), (w - .2, d - .22, .05), M['escuro']); Q.caixa(w * .72, d - .7, 0, 1.6, .75, .95, M['branco']); Q.caixa(w * .72, d - .7, .95, 1.6, .75, .05, M['lona_vm']); [Q.caixa(w * .32, d - .4, 1.2 + k * .42, w * .4, .3, .04, M['madeira']) for k in range(3)]
    [Q.cilindro(w * .14 + i * .19, d - .4, 1.24 + k * .42, .035, .26, M[('vidro', 'lona_vd', 'laranja')[(i + k) % 3]], lados=6) for k in range(2) for i in range(int(w * 2))]
    Q.quad((-.3, d + .3, h + .06), (-.3, -2.8, h - .45), (w + .3, -2.8, h - .45), (w + .3, d + .3, h + .06), M['fibro']); [Q.tubo((u, -2.6, 0), (u, -2.6, h - .45), .05, M['madeira'], 6) for u in (.1, w / 2, w - .1)]; Q.caixa(w / 2, -2.6, h - .52, w + .4, .08, .10, M['madeira'])
    Q.texto(nome, w / 2, -.012, 2.68, .42, 'lona_vm', .02, .008); [K.postes.append((*Q.p(w * f, -3.4)[:2], *Q.p(w * f, -3.4)[:2])) for f in (.2, .9)]; [Q.caixa(w * f, -1.4, h - .42, .5, .1, .06, M['lampada']) for f in (.25, .75)]; Q.bloqueia(0, 0, w, d, h); [Q.bloqueia(u - .15, -2.75, u + .15, -2.45, 2.4) for u in (.1, w / 2, w - .1)]
M['concreto2'] = MAT('concreto.903', 'reboco', (.42, .39, .34), 3.0); M['rampa'] = MAT('rampa', 'reboco', (.55, .55, .54), 3.0); M['quadra'] = MAT('quadra', 'reboco', (.07, .30, .15), 3.0); M['quadra_az'] = MAT('quadra_az', 'reboco', (.05, .15, .38), 3.0); M['concreto.902'] = M['cimento']; M['azulejo_b'] = MAT('azulejo_b', 'azulejo', (.95, .95, .93), 1.0)
def lagoa(borda, nome='agua'):
    """a lagoa: a água, o lodo da beira e o aguapé; ninguém entra nela"""
    poli(borda, .02, 'agua'); fecha(borda, .3)
def aguape(n, area):
    for i in range(n): mancha(rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3]), rnd.uniform(.5, 2.2), rnd.uniform(.4, 1.4), 'folha', .04 + i * .0005, 10)
FAVELA = {'tijolo': .74, 'sobrado': .12, 'terrea': .08, 'comercio': .06}; POPULAR = {'terrea': .30, 'tijolo': .24, 'sobrado': .22, 'muro': .12, 'comercio': .12}

# ---------------------------------------------------------------------
# F2: O BAR DA LAGOA
# ---------------------------------------------------------------------
def f2():
    ret(*TUDO, 0.0, 'terra')
    if VAR == 'a':
        ny = lambda x: 15.5 + 2.2 * math.sin(x * .09) + 1.0 * math.sin(x * .31); margem = [(x, ny(x)) for x in range(-45, 165, 5)]; poli([(x, y + 3.2 + math.sin(x)) for x, y in margem] + [(163, -45), (-45, -45)], .008, 'lodo'); lagoa(margem + [(163, -45), (-45, -45)]); aguape(26, (0, W, 4, 13)); moitas([(x, ny(x) + 2.4 + rnd.random()) for x in range(-20, 140, 4) if rnd.random() < .7]); manchas(26, (0, W, 19, 48), 'grama', (1.5, 4.5))
        ret(20, 88, 24.5, 49.5, .03, 'cimento'); manchas(10, (24, 84, 28, 46), 'terra', (.6, 1.8), .034); [muro(a, b, .55, 'branco') for a, b in (((20, 24.5), (88, 24.5)), ((20, 24.5), (20, 49.5)), ((88, 24.5), (88, 41)))]; bar(23.0, 30.0, 12.0, 7.5, 'BAR DA LAGOA', 4)
        for x in (42, 50, 58, 66, 74, 82): peca('mesa_sol', x, 27.6 + rnd.random(), rnd.random() * 6, M['plastico_am' if x % 4 else 'plastico_vm'], M['plastico_am'])
        for x, y in ((84, 35), (40, 34)): peca('mesa_bar', x, y, 1.0, M['plastico_vm'])
        peca('caixa_som', 37.3, 31.5, 0.0); [em(0, P.palmeira, K, M, x, Y(y), rnd) for x, y in ((26, 21.5), (46, 21), (67, 21.8), (93, 26))]; peca('canoa', 99, 22.5, .5, M['lona_az']); peca('canoa', 104, 24.2, .2, M['verde'])
        BA = bairro(POPULAR); BA.bloco(quad(-F, 52, 62, H + F), 1.6); BA.bloco(quad(57, W + F, 62, H + F), 1.6); manchas(18, (0, W, 50, 61), 'lodo', (.6, 1.8)); postes([(x, 60.6) for x in range(4, 120, 28)], math.pi / 2); carro(97, 47, .3, True); moto(38.5, 42, 1.2); moto(39.8, 42.2, 1.3); arvorao(12, 36); arvorao(104, 38)
    elif VAR == 'b':
        # o açude no leste, a rua de paralelepípedo, o deque de tábua entrando na água
        nx = lambda y: 86 + 5 * math.sin(y * .07) + 1.5 * math.sin(y * .33); bd = [(nx(y), y) for y in range(-45, 47, 4)]; bd = [(x, min(y, 47)) for x, y in bd] + [(163, 47), (163, -45)]; poli([(x - 3, y) if x < 120 else (x, y) for x, y in bd], .008, 'lodo'); lagoa(bd); aguape(22, (92, W, 2, 44))
        ret(-F, W + F, 50, 59.5, .02, 'paralelepipedo'); [K.caixa(W / 2, Y(y), 0, W + 2 * F, .18, .12, M['meiofio_br']) for y in (50, 59.5)]; manchas(22, (0, 78, 2, 46), 'grama', (2, 5)); bar(34.0, 16.0, 14.0, 8.0, 'BAR DO AÇUDE', 1); ret(30, 72, 24, 40, .03, 'cimento'); manchas(7, (34, 68, 27, 38), 'terra', (.5, 1.4), .034)
        for x, y in ((52, 27), (59, 30), (66, 27), (66, 35), (36, 36)): peca('mesa_sol', x, y, rnd.random() * 6, M['plastico_br'], M['lona_az'])
        z = .35; ret(76, 101, 30, 33.5, z, 'madeira'); K.caixa(88.5, Y(33.5), z - .2, 25, .08, .2, M['madeira']); [K.cilindro(x, Y(y), -.3, .09, z + 1.1, M['tronco'], lados=6) for x in range(78, 102, 4) for y in (30, 33.5)]; [K.tubo((76, Y(y), z + .75), (101, Y(y), z + .75), .025, M['madeira'], 4) for y in (30, 33.5)]; peca('canoa', 95, 36, .4, M['lona_vm']); peca('canoa', 81.5, 40, 1.2, M['lona_az'])
        BA = bairro({**POPULAR, 'terrea': .42}); BA.bloco(quad(-F, 40, 60, H + F), 1.8); BA.bloco(quad(45, 92, 60, H + F), 1.8); BA.bloco(quad(97, W + F, 60, H + F), 1.8); BA.bloco(quad(-F, 14, -F, 44), 1.6); [arvorao(x, y) for x, y in ((24, 38), (70, 14), (22, 12), (56, 12))]; [em(0, P.palmeira, K, M, x, Y(y), rnd) for x, y in ((74, 24), (76, 44))]; moitas([(nx(y) - 1.8, y) for y in range(2, 46, 4) if not 26 < y < 38]); postes([(x, 49) for x in range(6, 90, 27)], -math.pi / 2); carro(60, 58.1, 0); carro(18, 47, .2, True); moto(50, 40.5, 1.4); peca('caixa_som', 49.4, 23.0, 0.0)
    else:
        # o canal: a vala de concreto no norte, a pinguela, o bar no pé da favela
        ret(-F, W + F, 8, 18.5, .012, 'cimento'); [K.caixa(W / 2, Y(y), 0, W + 2 * F, .3, .8, M['cru']) for y in (8, 18.5)]; ret(-F, W + F, 10.2, 16.4, .02, 'agua'); fecha(quad(-F, W + F, 7.8, 18.7), .8); manchas(14, (0, W, 8.6, 18), 'lodo', (.6, 1.8), .02); ret(-F, W + F, 50.5, 60, .02, 'asfalto')
        K.caixa(96, Y(13.2), .55, 2.2, 13, .15, M['madeira']); [K.tubo((x, Y(7), 1.6), (x, Y(19.5), 1.6), .03, M['ferro'], 4) for x in (95, 97)]
        ret(18, 96, 21.5, 49.6, .03, 'cimento'); manchas(18, (20, 94, 23, 48), 'terra', (.8, 2.6), .034); bar(26.0, 24.0, 10.0, 7.0, 'BAR DO CANAL', 6); bar(76.0, 24.0, 8.0, 6.5, 'BIROSCA', 2)
        for x, y in ((44, 28), (52, 25.5), (61, 28), (70, 26), (42, 37)): peca('mesa_bar', x, y, rnd.random() * 6, M[('plastico_vm', 'plastico_am', 'plastico_br')[int(x) % 3]])
        peca('caixa_som', 37.6, 25.5, 0.0); P.engradados(K, M, 24.6, Y(27), 5); muro((18, 21.5), (18, 44), 2.0, 'bloco', piche=.7); muro((97, 24), (97, 45), 2.0, 'bloco', piche=.7)
        BA = bairro(FAVELA, True, .1); BA.bloco(quad(-F, 34, 61, H + F), .8, (6.5, 9)); BA.bloco(quad(36.5, 80, 61, H + F), .8, (6.5, 9)); BA.bloco(quad(82.5, W + F, 61, H + F), .8, (6.5, 9)); BA.bloco(quad(-F, W + F, -F, 6.5), .5, (6, 8)); BA.bloco(quad(-F, 16.5, 21, 49), .6, (6, 8)); BA.bloco(quad(99, W + F, 21, 49), .6, (6, 8)); postes([(x, 49.6) for x in range(8, 118, 20)], -math.pi / 2); P.entulho(K, M, 91, Y(45), rnd); P.sacos_de_lixo(K, M, 22, Y(47), 6); moto(40, 45, .4); moto(41.6, 45.3, .3); carro(66, 59, 0, True)
    return [(154, 709), (768, 469)], [(1505, 709), (31, 709)], [(20, 709), (1516, 709)], [(461, 709), (1075, 554)]

# ---------------------------------------------------------------------
# F3: OS BECOS
# ---------------------------------------------------------------------
def f3():
    ret(*TUDO, 0.0, 'viela'); BA = bairro(FAVELA, True, .08); b = lambda pts, sem=(): BA.bloco(pts, .35, (6.0, 8.5), 'viela', sem); s = lambda y0, y1, xs: None
    if VAR == 'a':
        L = 4.6; y0, y1 = 39.4 - L / 2, 39.4 + L / 2
        for p in (quad(-F, 39.4, -F, y0), [(43.6, -F), (76.8, -F), (76.8, y0 - 1.5), (71, 31.5), (49, 31.5), (43.6, y0 - 1.5)], quad(81, W + F, -F, y0), [(-F, y1), (47, y1), (52.5, 46.5), (58.2, 50), (58.2, H + F), (-F, H + F)], [(62.2, H + F), (62.2, 50), (67, 46.5), (72, y1), (W + F, y1), (W + F, H + F)]): b(p)
        vala = [((-F, 39.4), (W + F, 39.4)), ((41.5, -F), (41.5, 39.4)), ((78.9, -F), (78.9, 39.4)), ((60.2, 39.4), (60.2, H + F))]; peca('mesa_bar', 55, 34.8, .4, M['plastico_vm']); peca('mesa_bar', 65, 35, 1.9, M['plastico_am']); P.engradados(K, M, 69.5, Y(35), 4)
    elif VAR == 'b':
        # o beco em S: entra pelo oeste em cima, desce no largo do tanque, sai no leste embaixo
        for p in (quad(-F, 39, -F, 29), quad(43, 76.5, -F, 26.5), quad(80.8, W + F, -F, 42.2), quad(-F, 40, 42, H + F)[:0] or [(-F, 41.6), (46, 41.6), (46, 47), (57.8, 47), (57.8, H + F), (-F, H + F)], [(62.2, 50.5), (W + F, 46.8), (W + F, H + F), (62.2, H + F)], quad(-F, 33, 29.0 + .01, 37.2)): b(p)
        vala = [((-F, 39.4), (46, 39.4)), ((41, -F), (41, 39.4)), ((78.7, -F), (78.7, 44.4)), ((46, 44.4), (W + F, 44.4)), ((60, 44.4), (60, H + F))]
        K.caixa(68, Y(31), 0, 3.4, 1.3, .9, M['cimento'], mats={'topo': M['agua']}); K.caixa(68, Y(30.2), 0, 3.4, .2, 1.4, M['azulejo_b']); fecha(quad(66.2, 69.8, 30, 31.8), 1.0); P.varal(Quadro(K, 48, Y(30), 0, 0), M, 0, 9, 0, 2.6); arvorao(52, 36); peca('mesa_bar', 72, 38, .8, M['plastico_br']); BA.K.piso([(43, Y(27)), (43, Y(27.1)), (43.1, Y(27.1))], 0)
    else:
        # a escadaria: o beco do meio sobe em degraus rasos; a vala corre aberta no lado
        for p in (quad(-F, 38.6, -F, 36.4), quad(44.2, 57, -F, 33), [(61.5, -F), (76, -F), (76, 36.4), (66, 36.4), (61.5, 33)], quad(82, W + F, -F, 36.4), quad(-F, 35, 42.4, H + F), quad(38.8, 57.4, 46.5, H + F), [(63, H + F), (63, 46.5), (80, 42.4), (W + F, 42.4), (W + F, H + F)]): b(p)
        for i in range(14): y = 33 - i * 1.1; K.caixa(59.25, Y(y - .55), 0, 4.4, 1.1, .16 * (i + 1), M['cimento']); K.piso([(x, Y(q)) for x, q in quad(57.05, 61.45, y - 1.1, y)], .16 * (i + 1))
        y = 33 - 14 * 1.1; K.caixa(59.25, Y((y - F) / 2), 0, 4.4, y + F, .16 * 14, M['cimento']); K.piso([(x, Y(q)) for x, q in quad(57.05, 61.45, -F, y)], .16 * 14); vala = [((-F, 37), (W + F, 37)), ((41.4, -F), (41.4, 37)), ((79, -F), (79, 37)), ((60.2, 46.5), (60.2, H + F))]; peca('mesa_bar', 50, 40.4, .4, M['plastico_am']); P.entulho(K, M, 70.5, Y(39.8), rnd); ret(48, 52, 43, 46, .02, 'terra'); arvore(50.0, 44.6, 4.6, 1.7)
    # a canaleta no meio, o cano, o fio cruzando de um lado pro outro
    for i, ((xa, ya), (xb, yb)) in enumerate(vala): q = quad(xa, xb, ya - .16, ya + .16) if ya == yb else quad(xa - .16, xa + .16, ya, yb); poli(q, .005 + i * .0007, 'escuro')
    manchas(26, (4, W - 4, 34, 46), 'lodo', (.4, 1.3)); alto = [(x, 36.9 + rnd.random() * .2) for x in range(6, 118, 15)]
    for x, y in alto:
        z = 6.2 + rnd.random(); em(0, P.fio, K, M, (x, Y(y - 3), z), (x + rnd.uniform(4, 13), Y(y + 6), z + rnd.uniform(-.8, .8)), .5); em(0, P.fio, K, M, (x, Y(y - 2), z + .3), (x + rnd.uniform(-8, 9), Y(y + 6), z), .8)
    for x, y in ((12, 38), (31, 40.6), (72, 41), (103, 38.6)): P.piso_em(K, x, Y(y)); rnd.random() < .8 and moto(x, y, rnd.choice((.1, 3.2)))
    P.sacos_de_lixo(K, M, 24, Y(38.2), 4); P.sacos_de_lixo(K, M, 92, Y(40.6), 5); postes([(37.6, 37.6), (82.6, 37.6)], -math.pi / 2)
    return [(154, 512), (799, 486)], [(1505, 512), (31, 512)], [(20, 512), (1516, 512), (538, 90), (1029, 90), (783, 935)], [(384, 512), (1229, 512)]

# ---------------------------------------------------------------------
# F4: A PRACINHA
# ---------------------------------------------------------------------
def f4():
    ret(*TUDO, 0.0, 'asfalto'); BA = bairro(FAVELA if VAR == 'c' else POPULAR, VAR == 'c', .25); b = lambda pts: BA.bloco(pts, 1.6 if VAR != 'c' else .9, (7.5, 10))
    # o triângulo: as duas ruas descem dos cantos de cima e se juntam embaixo; a de baixo vai pro leste
    if VAR != 'b': tri = [(25, 15.5), (92, 15.5), (59, 63)]; blocos = ([(-F, -F), (3, -F), (5, 10), (46, 70), (46, H + F), (-F, H + F)], [(12.5, -F), (102, -F), (97, 8.5), (18, 8.5)], [(109, -F), (W + F, -F), (W + F, 55.5), (73, 55.5), (103, 12)], [(54.5, H + F), (54.5, 72.5), (66, 65.5), (W + F, 65.5), (W + F, H + F)])
    else: tri = [(27, 15.5), (89, 15.5), (89, 30), (66, 60.5), (52, 60.5), (27, 30)]; blocos = ([(-F, -F), (5, -F), (5, 8), (19.5, 15.5), (19.5, 33), (47, 69), (47, H + F), (-F, H + F)], [(13, -F), (103, -F), (97, 8), (20, 8)], [(111, -F), (W + F, -F), (W + F, 55), (79.5, 55), (96.5, 33), (96.5, 15)], [(55, H + F), (55, 69), (W + F, 65), (W + F, H + F)])
    for p in blocos: b(p)
    piso = {'a': 'cimento', 'b': 'intertravado', 'c': 'terra'}[VAR]; q = [(x, Y(y)) for x, y in tri]; K.prisma(q[::-1], 0, HC, M['meiofio_br'], mat_topo=M[piso]); K.piso(q, HC); Z = HC
    if VAR == 'a':
        manchas(20, (36, 80, 18, 44), 'terra', (.7, 2.4), .006); manchas(9, (45, 72, 20, 50), 'viela', (1, 3), .006); K.caixa(59, Y(21.5), Z, 7, 4.4, .12, M['cru']); [K.caixa(59 + a * 3.2, Y(21.5 + c * 1.9), Z, .18, .18, 2.6, M['branco']) for a in (-1, 1) for c in (-1, 1)]; K.quad((55.2, Y(24), Z + 2.6), (62.8, Y(24), Z + 2.6), (62.8, Y(19), Z + 3.1), (55.2, Y(19), Z + 3.1), M['fibro']); [fecha(quad(59 + a * 3.2 - .2, 59 + a * 3.2 + .2, 21.3 + c * 1.9, 21.7 + c * 1.9), 2.5) for a in (-1, 1) for c in (-1, 1)]
        for x, y, r in ((44, 24, 0), (74, 24, 0), (47, 34, .95), (71.5, 34, -.95), (59, 52, 0)): em(Z, P.banco_concreto, K, M, x, Y(y), 3.2, r)
        [arvorao(x, y) for x, y in ((33, 19.5), (84, 19.5), (59, 57.5))]; P.academia(K, M, 72, Y(19.5), 0.0); [em(Z, P.poste_praca, K, M, x, Y(y)) for x, y in ((46, 29), (72.5, 29), (59, 41))]; peca('espetinho', 48, 20.5, -math.pi / 2)
    elif VAR == 'b':
        for g in ([(29.5, 18), (44, 18), (44, 27), (29.5, 27)], [(72, 18), (86.5, 18), (86.5, 27), (72, 27)], [(54, 50), (64.5, 50), (62, 58), (56, 58)]): poli(g, Z + .006, 'grama')
        n = 8; K.prisma([(59 + 4 * math.cos(2 * math.pi * i / n), Y(25) + 4 * math.sin(2 * math.pi * i / n)) for i in range(n)], Z, .55, M['branco'], mat_topo=M['cimento']); K.bloqueia([(59 + 4.1 * math.cos(2 * math.pi * i / n), Y(25) + 4.1 * math.sin(2 * math.pi * i / n)) for i in range(n)], 1.0)
        for i in range(n): a, c = [2 * math.pi * (i + k) / n for k in (0, 1)]; p = lambda t, r, z: (59 + r * math.cos(t), Y(25) + r * math.sin(t), z); K.tubo(p(a, 3.7, Z + .5), p(a, 3.7, Z + 3.3), .07, M['verde'], 6); K.tubo(p(a, 3.7, Z + 1.4), p(c, 3.7, Z + 1.4), .03, M['verde'], 4); K.face([p(a, 4.4, Z + 3.2), p(c, 4.4, Z + 3.2), (59, Y(25), Z + 4.8)], M['telha'])
        [arvorao(x, y) for x, y in ((33, 22), (40, 23), (77, 23), (84, 22), (59, 54))]; [em(Z, P.banco_concreto, K, M, x, Y(y), 3.0, r) for x, y, r in ((47, 32, 0), (71, 32, 0), (59, 47, 0), (39, 32, 0), (79, 32, 0))]; [em(Z, P.poste_praca, K, M, x, Y(y)) for x, y in ((47, 20), (71, 20), (50, 44), (68, 44))]; [em(Z, P.arbusto_florido, K, M, x, Y(y)) for x, y in ((31, 28.6), (87, 28.6))]; peca('pipoca', 49, 27.5, -math.pi / 2)
    else:
        K.vetados.append((39, 79, 20, 30)); manchas(16, (36, 80, 18, 46), 'grama', (.8, 2.6), .006); [em(Z, P.trave, K, M, x, Y(24), 0.0, 3.0, 2.0) for x in (40, 78)]; [arvorao(x, y) for x, y in ((59, 56), (33, 18.6), (88, 18.0))]; P.trailer_lanche(K, M, 59, Y(47), 0.0); P.entulho(K, M, 50, Y(43.5), rnd); postes([(49.5, 33), (69, 33)], 0.0, False); [K.caixa(x, Y(y), Z, 1.6, .35, .4, M['tronco'], rot=r) for x, y, r in ((47, 38, .8), (70, 38, -.8), (59, 18, 0))]
    for (xa, ya), (xb, yb), n in (((9, 9), (48, 67), 3), ((106, 13), (76, 56), 3)): postes([(xa + (xb - xa) * i / n - (1 if xa < 50 else -1), ya + (yb - ya) * i / n) for i in range(n + 1)], .5)
    a = math.atan2(-60, 41); carro(21.5, 22.5, a); carro(40, 50, a + math.pi, True); carro(94, 26, math.atan2(-43, -30) + math.pi); moto(66, 59, .2); carro(92, 57, 0); P.sacos_de_lixo(K, M, 45, Y(68.5), 4); [ret(x, x + .5, 57, 64, .008 , 'faixa') for x in (86, 87, 88)] if VAR != 'c' else None
    return [(768, 897), (768, 469)], [(123, 109), (768, 927)], [(108, 90), (1244, 90), (1516, 794), (768, 935)], [(461, 597), (1075, 340)]

# =====================================================================
# O BAIRRO MÉDIO
# =====================================================================
MEDIO = {'grade': .30, 'sobrado': .30, 'muro': .24, 'terrea': .10, 'comercio': .06}
def faixas_de_quadra(x0, x1, y0, y1, z, cor='faixa', basquete=True):
    """o risco da quadra: o contorno, o meio, o círculo, os garrafões"""
    e = .05; mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    for q in ((x0, x1, y0 - e, y0 + e), (x0, x1, y1 - e, y1 + e), (x0 - e, x0 + e, y0, y1), (x1 - e, x1 + e, y0, y1), (mx - e, mx + e, y0, y1)): ret(*q, z, cor)
    anel = lambda cx, cy, r, a0, a1, zz: [poli([(cx + (r + k) * math.cos(t), cy + (r + k) * math.sin(t)) for t, k in ((a, -e), (a, e), (b, e), (b, -e))], zz, cor) for a, b in [(a0 + (a1 - a0) * i / 16, a0 + (a1 - a0) * (i + 1) / 16) for i in range(16)]]
    anel(mx, my, 1.8 if basquete else 3.2, 0, 2 * math.pi, z + .001)
    for x, s in ((x0, 1), (x1, -1)):
        if basquete: [ret(*sorted((x, x + s * 5.8)), my + k * 1.8 - e, my + k * 1.8 + e, z + .0015, cor) for k in (-1, 1)]; ret(*sorted((x + s * 5.75, x + s * 5.85)), my - 1.8, my + 1.8, z + .0015, cor)
        anel(x, my, 6.0, -math.pi / 2 if s > 0 else math.pi / 2, math.pi / 2 if s > 0 else 3 * math.pi / 2, z + .002)
def trilha(pts, larg, z, mat='calcada'):
    """o caminho de largura constante, com as curvas emendadas"""
    E, D = [], []
    for i, p in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; l = math.dist(a, b); n = (-(b[1] - a[1]) / l * larg / 2, (b[0] - a[0]) / l * larg / 2); E.append((p[0] + n[0], p[1] + n[1])); D.append((p[0] - n[0], p[1] - n[1]))
    for i in range(len(pts) - 1): poli([E[i], E[i + 1], D[i + 1], D[i]], z, mat)
def arco(cx, cy, rx, ry, a0, a1, n=18): return [(cx + rx * math.cos(a0 + (a1 - a0) * i / n), cy + ry * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
def grama(area, z=.006): ret(*area, z, 'grama')
def predinho(x, y, w, d, cor, andares=4, frente='s'):
    """o prédio popular de três ou quatro andares, sem elevador: as janelas em fila, a escada no meio, a caixa d'água em cima"""
    Q = Quadro(K, *((x, Y(y + d)) if frente == 's' else (x + w, Y(y))), 0.0 if frente == 's' else math.pi, HC); h = 2.8 * andares; c = M['reboco%d' % cor]; Q.caixa(w / 2, d / 2, 0, w, d, h, c); Q.caixa(w / 2, -.03, 0, w, .06, .5, M['concreto'])
    n = max(2, int(w / 3.4))
    for lado in (0, 1):
        q = Q if not lado else Quadro(K, *Q.p(w, d)[:2], Q.ang + math.pi, HC)
        for a in range(andares):
            for i in range(n):
                if not (i == n // 2 and not lado): P.janela(q, M, (i + .5) * w / n, 2.8 * a + 1.0, 1.4, 1.15, grade=a == 0)
            q.caixa(w / 2, -.04, 2.8 * a + 2.68, w, .1, .12, M['concreto'])
    e = (n // 2 + .5) * w / n; Q.caixa(e, -.35, 0, 2.4, .7, h + .4, M['reboco7']); Q.caixa(e, -.72, .0, 1.3, .06, 2.2, M['vidro']); [Q.caixa(e, -.72, 2.8 * a + 1.2, .9, .06, 1.0, M['vidro']) for a in range(1, andares)]
    Q.caixa(w / 2, d / 2, h, w + .3, d + .3, .16, M['laje']); [Q.caixa(w / 2, k, h + .16, w, .15, .7, c) for k in (.08, d - .08)]; [Q.caixa(k, d / 2, h + .16, .15, d, .7, c) for k in (.08, w - .08)]; Q.caixa(e, d * .55, h + .16, 3.0, 3.2, 1.5, c); [P.caixa_dagua(Q, M, e + k, d * .55, h + 1.68) for k in (-.7, .8)]; Q.bloqueia(0, 0, w, d, h)
def conjunto(x0, x1, y0, y1, frente, cor0, w=17.0):
    """o quarteirão de predinhos: a calçada, o gramado da frente, a mureta com a grade, os carros"""
    pts = quad(x0, x1, y0, y1); q = [(x, Y(y)) for x, y in pts]; K.prisma(q[::-1], 0, HC, M['meiofio'], mat_topo=M['calcada']); K.piso(q, HC); i = quad(x0 + 2.4, x1 - 2.4, y0 + 2.4, y1 - 2.4); poli(i, HC + .012, 'grama'); fecha(i, 1.2)
    for a, b in zip(i, i[1:] + i[:1]):
        muro(a, b, .7, 'branco', .14); c = math.dist(a, b); [K.tubo((a[0] + (b[0] - a[0]) * k / int(c / 1.2), Y(a[1] + (b[1] - a[1]) * k / int(c / 1.2)), HC + .7), (a[0] + (b[0] - a[0]) * k / int(c / 1.2), Y(a[1] + (b[1] - a[1]) * k / int(c / 1.2)), HC + 1.7), .02, M['ferro_br'], 4) for k in range(int(c / 1.2))]; [K.tubo((a[0], Y(a[1]), HC + z), (b[0], Y(b[1]), HC + z), .02, M['ferro_br'], 4) for z in (1.2, 1.7)]
    D = min(9.5, y1 - y0 - 8); fila = 0
    while True:
        # (uma fileira de prédios atrás da outra, com o estacionamento no meio, até acabar o terreno ou a vista)
        y = (y1 - 4.6 - D - fila * (D + 13)) if frente == 's' else (y0 + 4.6 + fila * (D + 13)); x = x0 + 4.5; k = 0
        if y < y0 + 3 or y + D > y1 - 3 or y < -30 or y > 104: break
        if fila: ye = y + D + 2.5 if frente == 's' else y - 10.5; ret(x0 + 3, x1 - 3, ye, ye + 8, HC + .02, 'asfalto'); [ret(u, u + .1, ye, ye + 4.5, HC + .028, 'faixa') for u in range(int(max(x0, -30)) + 6, int(min(x1, 150)) - 4, 3)]; [P.carro(K, M, u + 1.5, Y(ye + 2.4), math.pi / 2, rnd.choice(M['carro']), oz=HC) for u in range(int(max(x0, -10)) + 6, int(min(x1, 128)) - 6, 3) if rnd.random() < .3 and -3 < ye < 80]
        while x + w < x1 - 3:
            if -40 < x < 158: predinho(x, y, w, D, (cor0 + k * 3 + fila) % 10, 3 + (k + cor0 + fila) % 2, frente); (x + w + 2 < x1 - 3) and arvore(x + w + 1.7, y + D * .6, 5.0, 1.5)
            x += w + 3.4; k += 1
        fila += 1
def m1():
    ret(*TUDO, 0.0, 'asfalto'); y0, y1 = 63.5, 73.0; q = [(x, Y(y)) for x, y in quad(-F, W + F, -F, y0)]; K.prisma(q[::-1], 0, HC, M['meiofio_br'], mat_topo=M['grama']); K.piso(q, HC); Z = HC + .006; ret(-F, W + F, y0 - 2.6, y0 - .15, Z, 'calcada')
    cx, cy = 59.0, 30.5; [trilha(t, 2.6, Z + .001 + i * .0006) for i, t in enumerate(([(-F, 39.6), (30, 39.6)], [(88, 39.4), (W + F, 39.4)], [(13, 39.6)] + arco(cx, cy, 46, 26, math.pi * 1.0, math.pi * 2.0, 26) + [(105, 39.4)], [(59, 50), (59, 62)]))]
    oval = arco(cx, cy, 33.5, 21.5, 0, 2 * math.pi, 40)[:-1]; poli(oval, Z + .006, 'concreto2')
    manchas(14, (4, 114, 8, 60), 'terra', (.8, 2.2), .0095)
    K.vetados.append((36, 82, 17, 43))
    if VAR == 'a':
        a, b, c, d = 41.0, 77.0, 21.5, 39.5; ret(a - 1.5, b + 1.5, c - 1.5, d + 1.5, Z + .008, 'quadra_az'); ret(a, b, c, d, Z + .009, 'quadra'); faixas_de_quadra(a, b, c, d, Z + .011); peca('tabela', a - 1.0, 30.5, 0.0); peca('tabela', b + 1.0, 30.5, math.pi); [em(Z, P.trave, K, M, x, Y(30.5), 0.0, 3.0, 2.0) for x in (a - .2, b + .2)]
        P.academia(K, M, 98, Y(26), .3); P.parquinho(K, M, 98, Y(50), 0.0); P.quiosque(K, M, 17.5, Y(28), math.pi, M['reboco1'], 'LANCHES')
    elif VAR == 'b':
        # a pista de skate: as rampas, a caixa, o corrimão
        ret(36, 82, 19, 42, Z + .008, 'concreto.902')
        def rampa(x, y, sx, sy, h, sobe):
            """a cunha: `sobe` 1 pro leste, −1 pro oeste"""
            a, b = (x, x + sx) if sobe > 0 else (x + sx, x); p = [(a, Y(y), Z), (b, Y(y), Z), (b, Y(y), Z + h)]; q_ = [(u, Y(y + sy), v) for u, _, v in p]; K.face(p, M['rampa']); K.face(q_[::-1], M['rampa']); K.quad(p[0], q_[0], q_[2], p[2], M['rampa']); K.quad(p[1], p[2], q_[2], q_[1], M['rampa']); fecha(quad(x, x + sx, y, y + sy), h)
        rampa(36, 22, 5, 17, 1.7, -1); rampa(77, 22, 5, 17, 1.7, 1); rampa(54, 27, 3.4, 7, .8, 1); K.caixa(59.4, Y(30.5), Z, 4, 7, .8, M['rampa']); fecha(quad(57.4, 61.4, 27, 34), .8); rampa(61.4, 27, 3.4, 7, .8, -1); K.caixa(48, Y(37), Z, 5, .5, .45, M['branco']); fecha(quad(45.5, 50.5, 36.7, 37.3), .5); K.tubo((68, Y(24), Z + .5), (74, Y(24), Z + .5), .04, M['ferro'], 6); [K.tubo((x, Y(24), Z), (x, Y(24), Z + .5), .04, M['ferro'], 5) for x in (68.3, 73.7)]; em(HC, P.muro_grafite, K, M, 40.0, 78.0, Y(16.2), 2.4, rnd); fecha(quad(40, 78, 16, 16.4), 2.4)
        P.academia(K, M, 18, Y(28), 0.0); P.parquinho(K, M, 98, Y(50), 0.0); peca('lanche', 86, 44, -2.2)
    else:
        a, b, c, d = 39.0, 79.0, 19.5, 41.5; ret(a, b, c, d, Z + .008, 'terra'); manchas(18, (a + 2, b - 2, c + 2, d - 2), 'grama', (1.5, 4), .016); pt_ = [(a, Y(c)), (b, Y(c)), (b, Y(d)), (a, Y(d))]; em(HC, P.alambrado, K, M, pt_, 3.4, vaos=[(2, 8, 11.5), (2, 28, 31.5), (0, 18, 21.5)]); [em(HC, P.trave, K, M, x, Y(30.5), 0.0, 4.0, 2.2) for x in (a + 1.2, b - 1.2)]
        for y in (45.5, 46.6): K.caixa(59, Y(y), HC, 22, .9, .4 + (y - 45.5) * .4, M['branco'])
        fecha(quad(48, 70, 45, 47.1), .8); P.quiosque(K, M, 97, Y(29), math.pi, M['reboco4'], 'CALDO DE CANA'); P.academia(K, M, 18, Y(50), 0.0)
    for x, y in ([(x, 5.5 + 2 * math.sin(x)) for x in range(4, 118, 9)] if VAR != 'c' else [(x, 7) for x in range(10, 118, 14)]) + [(8, 22), (110, 20), (9, 52), (30, 56), (86, 57), (110, 55)]: arvorao(x, y)
    for x, y, r in ((40, 47.5, .35), (78, 47.5, -.35), (59, 12.0, 0), (31, 21, 1.2), (87, 21, -1.2)): em(HC, P.banco_concreto, K, M, x, Y(y), 3.0, r)
    [em(HC, P.poste_praca, K, M, x, Y(y)) for x, y in ((29, 42), (89, 42), (35, 14), (83, 14), (64, 58))]; [em(HC, P.arbusto_florido, K, M, x, Y(y)) for x, y in ((52, 59), (66.5, 60), (24, 45), (94, 43))]
    BA = bairro(MEDIO, branco=.4); BA.bloco(quad(-F, 40, y1, H + F), 2.4); BA.bloco(quad(47, W + F, y1, H + F), 2.4); postes([(x, 61.8) for x in range(8, 118, 26)], -math.pi / 2); [ret(x, x + 3, 68.2, 68.34, .008, 'faixa_am') for x in range(-6, 124, 6)]; carro(26, 71.8, 0); carro(70, 71.8, 0); carro(93, 71.8, 0); carro(84, 64.8, math.pi); moto(50, 65, 1.4)
    return [(461, 880), (768, 340)], [(1505, 512), (31, 880)], [(20, 880), (1516, 880), (61, 516), (1516, 512)], [(461, 512), (1075, 683)]
def m2():
    ret(*TUDO, 0.0, 'asfalto'); wx, sy = (16.2, 24.4), (56.8, 65.4); q = [(x, Y(y)) for x, y in quad(wx[1], W + F, 13.5, sy[0])]; K.prisma(q[::-1], 0, HC, M['meiofio_br'], mat_topo=M['calcada']); K.piso(q, HC); Z = HC + .006
    conjunto(24.4, W + F, -F, 13.5, 's', 2); bairro(MEDIO, branco=.5).bloco(quad(-F, 16.2, -F, 56.8), 2.2)
    BA = bairro(MEDIO, branco=.4); BA.bloco(quad(-F, 16.2, 65.4, H + F), 2.2); BA.bloco(quad(24.4, W + F, 65.4, H + F), 2.2)
    if VAR == 'a':
        lago = arco(91, 35.2, 16.5, 15.5, 0, 2 * math.pi, 30)[:-1]; poli(arco(91, 35.2, 18.6, 17.4, 0, 2 * math.pi, 30)[:-1], Z + .002, 'grama'); poli(lago, Z + .010, 'agua'); fecha(lago, .4); aguape(12, (80, 101, 25, 45)); [K.caixa(*[(a[0] + b[0]) / 2, Y((a[1] + b[1]) / 2)], HC, math.dist(a, b), .3, .25, M['branco'], rot=-math.atan2(b[1] - a[1], b[0] - a[0])) for a, b in zip(lago, lago[1:] + lago[:1])]; ret(73.5, 81, 34, 36.6, HC + .3, 'madeira'); moitas([p for p in arco(91, 35.2, 18.4, 17.0, -1.3, 1.3, 11)])
    elif VAR == 'b':
        # o chafariz e o caramanchão
        for r, z, m in ((8.0, .55, 'branco'), (7.6, .40, 'agua')): K.cilindro(90, Y(35.2), HC, r, z if m == 'branco' else .0, M['branco'], lados=28, topo=False) if m == 'branco' else poli(arco(90, 35.2, 7.7, 7.7, 0, 2 * math.pi, 28)[:-1], HC + .42, 'agua')
        K.cilindro(90, Y(35.2), HC, .5, 1.6, M['branco'], lados=12, r2=.3); K.cilindro(90, Y(35.2), HC + 1.6, .5, .35, M['branco'], lados=16, r2=2.0); K.cilindro(90, Y(35.2), HC + 1.95, .25, .9, M['branco'], lados=10, r2=.12); fecha(arco(90, 35.2, 8.1, 8.1, 0, 2 * math.pi, 24)[:-1], .7)
        for x in range(74, 108, 4): [K.caixa(x, Y(y), HC, .28, .28, 2.6, M['branco']) for y in (17.4, 20.4)]; [fecha(quad(x - .2, x + .2, y - .2, y + .2), 2.6) for y in (17.4, 20.4)]; K.caixa(x, Y(18.9), HC + 2.6, .14, 4.2, .16, M['madeira']); K.caixa(x + 2, Y(18.9), HC + 2.76, 4.2, .12, .10, M['madeira']); em(HC + 1.5, P.arbusto_florido, K, M, x + 2, Y(18.9), .7, 1.4) if x % 8 == 2 else None
    else:
        # a igrejinha: a nave caiada, a torre, o telhado de barro, a cruz e a escada
        Q = Quadro(K, 85, Y(38), 0.0, HC); w, d, h = 12.0, 18.0, 6.0; Q.caixa(w / 2, d / 2, 0, w, d, h, M['reboco7']); P.telhado_duas_aguas(Quadro(K, *Q.p(w, 0)[:2], math.pi / 2, HC), M, d, w, h, inclin=.55, beiral=.4, oitao='reboco7'); Q.caixa(w / 2, -.4, 0, w + .6, .9, .5, M['azulejo_b']); K.face([Q.p(-.2, -.05, h), Q.p(w + .2, -.05, h), Q.p(w / 2, -.05, h + 3.7)], M['reboco7'])
        Q.caixa(w / 2, -.08, .5, 2.6, .1, 3.4, M['madeira']); [Q.caixa(u, -.08, 2.4, 1.1, .1, 2.0, M['lona_az']) for u in (2.4, w - 2.4)]; Q.cilindro(w / 2, -.02, 5.6, .8, .02, M['lona_az'], lados=16); Q.caixa(-1.9, 2.0, 0, 3.8, 4.0, 10.5, M['reboco7']); [Q.caixa(-1.9, k, 8.4, 1.3, .1, 1.5, M['escuro']) for k in (-.02, 4.02)]; t = Q.p(-1.9, 2.0, 13.2); cs = [Q.p(-1.9 + a * 2.1, 2.0 + b_ * 2.2, 10.5) for a, b_ in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; [K.face([cs[i], cs[(i + 1) % 4], t], M['telha']) for i in range(4)]
        for z0, l, v in ((13.1, .12, 1.5), (13.9, .9, .12)): Q.caixa(-1.9, 2.0, z0, l, .12, v, M['branco'])
        Q.bloqueia(0, -.9, w, d, 7.0); Q.bloqueia(-3.9, 0, 0, 4.1, 11.0); [Q.caixa(w / 2, -1.4 - k * .5, 0, w - k, .5, .36 - k * .12, M['cimento']) for k in range(3)]; em(HC, P.palmeira, K, M, 79, Y(47), rnd); em(HC, P.palmeira, K, M, 101, Y(47), rnd)
    # os canteiros do lado oeste: seis gramados em volta do coreto, o caminho entre eles
    for i, (x0, x1, a, b_) in enumerate(((28, 40, 17, 25.5), (44, 57, 17, 25.5), (28, 36, 29.5, 41), (62, 71, 17, 25), (28, 40, 45, 53), (44, 57, 45, 53), (62, 71, 45, 53))):
        ret(x0 - .15, x1 + .15, a - .15, b_ + .15, Z + .001, 'branco'); ret(x0, x1, a, b_, Z + .003, 'grama'); arvorao((x0 + x1) / 2 + rnd.uniform(-2, 2), (a + b_) / 2); em(HC, P.arbusto_florido, K, M, x0 + 1.4, Y(a + 1.3), .9, 1.5) if i % 2 else None
    for x, y, r in ((49.5, 28.2, 0), (49.5, 42.5, 0), (60, 21, 1.57), (60, 49, 1.57), (39, 35, 1.57)): em(HC, P.banco_concreto, K, M, x, Y(y), 3.2, r)
    [em(HC, P.poste_praca, K, M, x, Y(y)) for x, y in ((42, 27.4), (59, 27.4), (42, 43.3), (59, 43.3), (75, 15.6), (74, 54.5))]; peca('pipoca', 63.5, 40.5, -math.pi / 2); postes([(x, 55.9) for x in range(30, 118, 26)], -math.pi / 2); [ret(x, x + 3, 61, 61.14, .008, 'faixa_am') for x in range(28, 124, 6)]
    for i in range(6): ret(wx[0] + .8 + i * 1.2, wx[0] + 1.4 + i * 1.2, 52.5, 55.5, .008, 'faixa')
    carro(43, 58, math.pi); carro(58, 64.2, 0); carro(86, 64.2, 0); carro(17.4, 24, math.pi / 2); carro(23.2, 44, -math.pi / 2)
    return [(461, 794), (645, 512)], [(261, 100), (46, 794)], [(261, 90), (261, 935), (20, 794), (1413, 794)], [(384, 340), (845, 683)]
def m3():
    ret(*TUDO, 0.0, 'asfalto'); ys = 54.6; q = [(x, Y(y)) for x, y in quad(-F, W + F, -F, ys)]; K.prisma(q[::-1], 0, HC, M['meiofio_br'], mat_topo=M['calcada']); K.piso(q, HC); Z = HC + .006; ret(-F, W + F, -F, 26, Z, 'grama'); manchas(24, (0, W, 3, 25), 'terra', (1.5, 4.5), .016); K.caixa(W / 2, Y(26), HC, W + 2 * F, .25, .35, M['branco']); fecha(quad(-F, 46, 25.8, 26.2), .4); fecha(quad(72, W + F, 25.8, 26.2), .4); ret(46, 72, 14, 25.9, Z + .03, 'concreto2'); K.piso([(x, Y(y)) for x, y in quad(46, 72, 14, 26)], HC + .03)
    for x0, x1 in ((-F, 17), (101, W + F)): ret(x0, x1, 27, 53.6, Z + .001, 'intertravado')
    [arvorao(x, y) for x, y in ((9, 9), (22, 16), (36, 8), (82, 9), (92, 17), (107, 8), (112, 20), (59, 5))]; P.quiosque(K, M, 59, Y(20), 0.0, M['reboco3'], 'QUIOSQUE') if VAR != 'c' else None
    if VAR == 'a':
        for i, (x, y) in enumerate([(x, y) for x in (30, 35, 40, 66, 71, 76) for y in (36.5, 41, 45.5)]):
            if i % 5 != 3: peca('mesa_sol' if i % 4 == 0 else 'mesa_bar', x + rnd.uniform(-.5, .5), y + rnd.uniform(-.5, .5), rnd.random() * 6, M['plastico_br'], M['lona_vd'])
        P.academia(K, M, 87, Y(36), 0.0); P.parquinho(K, M, 92, Y(46), 0.0); P.engradados(K, M, 52.5, Y(27.5), 5); peca('caixa_som', 53.8, 24.3, -1.57)
        poli(arco(107, 40, 4.2, 4.2, 0, 2 * math.pi, 20)[:-1], Z + .004, 'grama'); K.caixa(107, Y(40), HC, 1.4, 1.4, 1.8, M['concreto']); K.cilindro(107, Y(40), HC + 1.8, .32, 1.7, M['ferro'], lados=8, r2=.16); K.cilindro(107, Y(40), HC + 3.45, .17, .3, M['ferro'], lados=8); fecha(quad(106.2, 107.8, 39.2, 40.8), 2.5)
    elif VAR == 'b':
        # a feira livre: as barracas de lona em duas fileiras, os caixotes, a kombi e o caminhãozinho
        feira = ('barraca_frutas', 'barraca_pastel', 'barraca_coco', 'barraca_frutas', 'barraca_flores', 'barraca_celular', 'barraca_acai', 'barraca_frutas', 'barraca_brinquedos', 'barraca_milho', 'camelo'); cores = (M['lona_az'], M['lona_vm'], M['lona_vd'], M['laranja'], None)
        for j, y in enumerate((33.5, 47.0)):
            for i in range(10):
                if (j == 0 and i == 4) or (j == 1 and i in (4, 5)): continue
                n = feira[(i + j * 4) % len(feira)]; peca(n, 14 + i * 9.8, y, -math.pi / 2 if not j else math.pi / 2, cores[(i + 2 * j) % 5] if n in ('barraca_frutas', 'camelo') else None)
        peca('banca_caldo', 84, 27.9 + 1.5, -math.pi / 2); peca('kombi', 100, 28.6, 0.0); peca('caminhao_madeira', 18, 28.3, 0.0); [P.sacos_de_lixo(K, M, x, Y(52), 4) for x in (52, 98)]
    else:
        # os trailers de lanche e o varal de lâmpada
        for i, (x, n) in enumerate(((49, 1), (59.5, 0), (70, 1))): P.trailer_lanche(K, M, x, Y(20.5), 0.0)
        peca('lanche', 80, 29.5, -math.pi / 2); peca('pipoca', 88, 29.5, -math.pi / 2); peca('banca_caldo', 36, 29.6, -math.pi / 2)
        for i, (x, y) in enumerate([(x, y) for x in (43, 49, 68, 74) for y in (33, 38, 43)]): i % 6 != 4 and peca('mesa_bar', x + rnd.uniform(-.5, .5), y, rnd.random() * 6, M[('plastico_vm', 'plastico_am')[i % 2]])
        for x in (40, 58.5, 77): [K.tubo((x, Y(y), HC), (x, Y(y), 4.6), .05, M['ferro'], 6) for y in (30.5, 46.5)]; [fecha(quad(x - .15, x + .15, y - .15, y + .15), 3) for y in (30.5, 46.5)]
        for a, b_ in (((40, 30.5), (58.5, 46.5)), ((58.5, 46.5), (77, 30.5)), ((40, 46.5), (58.5, 30.5)), ((58.5, 30.5), (77, 46.5)), ((40, 30.5), (77, 30.5)), ((40, 46.5), (77, 46.5))):
            P.fio(K, M, (a[0], Y(a[1]), 4.5), (b_[0], Y(b_[1]), 4.5), .8, 10); n = 12
            for k in range(1, n): t = k / n; K.caixa(a[0] + (b_[0] - a[0]) * t, Y(a[1] + (b_[1] - a[1]) * t), 4.42 - .8 * 4 * t * (1 - t), .09, .09, .12, M['lampada'])
        P.parquinho(K, M, 92, Y(42), 0.0); P.academia(K, M, 24, Y(42), 0.0)
    [em(HC, P.poste_praca, K, M, x, Y(y)) for x, y in ((22, 28), (46, 28.5), (73, 28), (97, 28), (22, 52.5), (97, 52.5))]; [em(HC, P.banco_concreto, K, M, x, Y(51.8), 3.2, 0) for x in (12, 33, 84, 108)]
    BA = bairro(MEDIO, branco=.4); BA.bloco(quad(-F, 57, 63.8, H + F), 2.0); BA.bloco(quad(62.5, W + F, 63.8, H + F), 2.0); postes([(x, 64.4) for x in range(6, 118, 26)], math.pi / 2); [ret(x, x + 3, 59.1, 59.24, .008, 'faixa_am') for x in range(-6, 124, 6)]; carro(40, 62.6, 0); carro(75, 62.6, 0); carro(100, 62.6, 0); moto(52, 55.7, 1.3); moto(53.4, 55.7, 1.4)
    return [(154, 769), (768, 554)], [(1505, 469), (31, 769)], [(20, 769), (1516, 769), (20, 469), (1516, 469)], [(384, 512), (1229, 769)]
def rm():
    """a rua de classe média: 10 m de pista, vaga pintada, calçada larga; as esquinas nos dois lados"""
    ret(*TUDO, 0.0, 'asfalto'); yc = 39.4; L = 5.4 if VAR != 'c' else 7.2; ow, le = (4.4, 13.4), (104.8, 113.8); n_, s_ = yc - L, yc + L
    if VAR == 'b': conjunto(ow[1], le[0], -F, n_, 's', 1); conjunto(ow[1], le[0], s_, H + F, 'n', 4)
    BA = bairro({'grade': .30, 'muro': .32, 'sobrado': .30, 'terrea': .08} if VAR == 'a' else {'grade': .24, 'sobrado': .34, 'muro': .18, 'comercio': .24}, branco=.45, nomes=('PADARIA', 'FARMÁCIA', 'PET SHOP', 'SALÃO', 'ACADEMIA', 'CAFÉ', 'PAPELARIA', 'CLÍNICA', 'MERCADO', 'ÓTICA', 'BAR DA ESQUINA'))
    if VAR != 'b': BA.bloco(quad(ow[1], le[0], -F, n_), 3.0); BA.bloco(quad(ow[1], le[0], s_, H + F), 3.0)
    for x0, x1 in ((-F, ow[0]), (le[1], W + F)): BA.bloco(quad(x0, x1, -F, n_), 2.2); BA.bloco(quad(x0, x1, s_, H + F), 2.2)
    [ret(a + .5 + i * 1.1, a + 1.05 + i * 1.1, y - 3, y, .008, 'faixa') for a in (ow[0], le[0]) for y in (n_ - .8, s_ + 3.8) for i in range(8)]; [ret(x, x + 3, n_ + .7 + i * 1.1, n_ + 1.25 + i * 1.1, .008, 'faixa') for x in (ow[1] + .8, le[0] - 3.8) for i in range(int((2 * L - 1) / 1.1))]
    if VAR == 'c':
        # o canteiro no meio, com as árvores
        for a, b_ in ((20, 53), (65, 98)):
            q = arco(b_ - 1.4, yc, 1.4, 1.4, -math.pi / 2, math.pi / 2, 6) + arco(a + 1.4, yc, 1.4, 1.4, math.pi / 2, 3 * math.pi / 2, 6); r = [(x, Y(y)) for x, y in q]; K.prisma(r[::-1], 0, .18, M['meiofio_br'], mat_topo=M['grama']); K.piso(r, .18); [arvorao(x, yc) for x in range(int(a) + 4, int(b_) - 2, 9)]; [em(.18, P.arbusto_florido, K, M, x, Y(yc), .7, 1.0) for x in range(int(a) + 8, int(b_) - 4, 9)]
        [ret(x, x + 3, yc + k * 4.2 - .06, yc + k * 4.2 + .06, .008, 'faixa') for x in range(18, 100, 6) for k in (-1, 1)]
    else:
        [ret(x, x + 3, yc - .07, yc + .07, .008, 'faixa_am') for x in range(18, 100, 6)]; K.caixa(59, Y(yc), 0, 4.2, 2 * L, .09, M['paralelepipedo']); [ret(57.1 + i * .75, 57.5 + i * .75, n_ + .4, s_ - .4, .096, 'faixa') for i in range(6)]; K.piso([(x, Y(y)) for x, y in quad(56.9, 61.1, n_, s_)], .09)
        for y, k in ((n_, 1), (s_, -1)): [ret(x - .05, x + .05, *sorted((y, y + k * 2.2)), .009, 'faixa') for x in (24, 30, 36, 42, 48, 70, 76, 82, 88, 94)]; ret(24, 48, y + k * 2.15, y + k * 2.25, .010, 'faixa'); ret(70, 94, y + k * 2.15, y + k * 2.25, .010, 'faixa')
    for x, y, r in ((27, n_ + 1.15, math.pi), (39, n_ + 1.15, math.pi), (79, n_ + 1.15, math.pi), (33, s_ - 1.15, 0), (73, s_ - 1.15, 0), (91, s_ - 1.15, 0)): carro(x, y, r)
    moto(64, n_ + .9, -1.4); [arvore(x, y, 5.4, 1.8) for x, y in ([(x, n_ - .8) for x in range(20, 104, 13)] + [(x, s_ + .8) for x in range(26, 104, 13)] if VAR != 'c' else [])]; postes([(x, n_ - .5) for x in (16, 45, 73, 101)], -math.pi / 2); em(HC, P.abrigo_onibus, K, M, 63, Y(s_ + 1.4), math.pi / 2); [P.lixeira(K, M, x, Y(y)) for x, y in ((50, n_ - .5), (85, s_ + .5))]; P.placa_de_rua(K, M, ow[1] + .7, Y(n_ - .7), 'R. DAS ACÁCIAS')
    fug = [[20, 508], [1516, 508], [56, 96], [56, 928], [1470, 96], [1470, 928]]; return [(120, 508), (1416, 508)], [(120, 512), (1416, 512)], [(116 if x < 200 else 1421 if x < 1500 else x, y) if 60 < y < 200 or y > 900 else (x, y) for x, y in fug], [(116, 706), (1421, 317), (880, 440)]

# =====================================================================
# O BAIRRO MÉDIO-ALTO E O CT
# =====================================================================
VIDRO_AZ = MAT('vidro_az', None, (.05, .11, .16), rug=.08, metal=.4)
def torre(x, y, w, d, andares, cor, frente='s', jardim=True):
    """o prédio de apartamento: a garagem embaixo, a varanda de vidro em cada andar, a platibanda e a casa de máquinas"""
    Q = Quadro(K, *((x, Y(y + d)) if frente == 's' else (x + w, Y(y))), 0.0 if frente == 's' else math.pi, HC); c, h0, ha = M['reboco%d' % cor], 3.4, 2.95; h = h0 + ha * andares; Q.caixa(w / 2, d / 2, 0, w, d, h0, M['concreto']); Q.caixa(w / 2, d / 2, h0, w - .8, d - .8, h - h0, c); Q.caixa(w / 2, -.05, .2, 4.0, .1, 2.6, VIDRO_AZ); Q.caixa(w / 2, -1.3, 2.8, 5.5, 2.6, .25, M['branco'])
    for a in range(andares):
        z = h0 + ha * a
        for u in ((w * .22, w * .30), (w * .78, w * .30)): Q.caixa(u[0], -.35, z, u[1], 1.5, .16, M['branco']); Q.caixa(u[0], -1.06, z + .16, u[1], .05, .95, VIDRO_AZ); Q.caixa(u[0], .41, z + .16, u[1] * .8, .05, 2.2, VIDRO_AZ)
        Q.caixa(w / 2, .39, z + 1.0, w * .12, .05, 1.2, VIDRO_AZ); Q.caixa(w / 2, d - .39, z + 1.0, w * .7, .05, 1.2, VIDRO_AZ); [Q.caixa(k, d / 2, z + 1.0, .05, d * .5, 1.2, VIDRO_AZ) for k in (.39, w - .39)]
    Q.caixa(w / 2, d / 2, h, w - .6, d - .6, .2, M['laje']); [Q.caixa(w / 2, k, h + .2, w - .6, .15, 1.0, c) for k in (.45, d - .45)]; [Q.caixa(k, d / 2, h + .2, .15, d - .6, 1.0, c) for k in (.45, w - .45)]; Q.caixa(w / 2, d * .6, h + .2, w * .35, d * .35, 3.0, c); P.caixa_dagua(Q, M, w * .25, d * .3, h + .22); Q.bloqueia(0, -.2, w, d, h)
def condominio(x0, x1, y0, y1, frente, cor0, alto=(7, 11), w=16.0, d=14.0):
    """o quarteirão de torres: a calçada larga, o muro com a grade de vidro, o jardim, a piscina e a guarita"""
    q = [(x, Y(y)) for x, y in quad(x0, x1, y0, y1)]; K.prisma(q[::-1], 0, HC, M['meiofio'], mat_topo=M['calcada']); K.piso(q, HC); i = quad(x0 + 3, x1 - 3, y0 + 3, y1 - 3); poli(i, HC + .012, 'grama'); fecha(i, 2.4)
    for a, b in zip(i, i[1:] + i[:1]): muro(a, b, 1.1, 'branco', .2); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); K.caixa(m[0], Y(m[1]), HC + 1.1, math.dist(a, b), .04, 1.2, VIDRO_AZ, rot=math.atan2(-(b[1] - a[1]), b[0] - a[0]))
    y = y1 - 9 - d if frente == 's' else y0 + 9; e0, e1 = max(x0, -30) + 5, min(x1, 150) - 3; nt = max(1, int((e1 - e0) / (w + 5))); vao = (e1 - e0) / nt; x = e0 + (vao - w) / 2; k = 0
    while x + w < e1: torre(x, y, w, d, rnd.randint(*alto), (cor0 + 3 * k) % 10, frente); [arvore(x + w + 3, y + e, 5.5, 1.8) for e in (1, d - 1) if x + w + 5 < x1 - 3]; yp = y - 9 if frente == 's' else y + d + 3; (y0 + 4 < yp < y1 - 9) and (ret(x + 2, x + 11, yp, yp + 5, HC + .03, 'branco'), ret(x + 2.3, x + 10.7, yp + .3, yp + 4.7, HC + .04, 'piscina')); x += vao; k += 1
    yg = y1 - 4.4 if frente == 's' else y0 + 4.4; gx = max(x0, -30) + 4.6; K.caixa(gx, Y(yg), HC, 2.4, 2.4, 2.7, M['branco']); K.caixa(gx, Y(yg), HC + 2.7, 3.2, 3.2, .18, M['concreto']); [K.caixa(gx, Y(yg) + e * 1.21, HC + 1.0, 1.6, .04, 1.1, VIDRO_AZ) for e in (-1, 1)]
    ye = y1 - 5.2 if frente == 's' else y0 + 5.2; [em(HC, P.arbusto_florido, K, M, u, Y(ye), .6, 1.0) for u in range(int(max(x0, -5)) + 9, int(min(x1, 123)) - 4, 5)]
M['piscina'] = MAT('piscina', None, (.03, .32, .42), rug=.05)
def rn():
    ret(*TUDO, 0.0, 'asfalto'); yc = 41.2; L = 5.6; ow, le = (4.4, 13.4), (104.8, 113.8); n_, s_ = yc - L, yc + L; cs = {'a': 2, 'b': 5, 'c': 0}[VAR]
    if VAR == 'c':              # as casas grandes de muro alto
        BA = bairro({'muro': .5, 'sobrado': .5}, branco=.6); BA.bloco(quad(ow[1], le[0], -F, n_), 3.4, (12, 15)); BA.bloco(quad(ow[1], le[0], s_, H + F), 3.4, (12, 15))
    else: condominio(ow[1], le[0], -F, n_, 's', cs, (6, 10) if VAR == 'a' else (11, 15), 16 if VAR == 'a' else 22); condominio(ow[1], le[0], s_, H + F, 'n', cs + 4, (6, 10) if VAR == 'a' else (11, 15), 16 if VAR == 'a' else 22)
    BA = bairro(MEDIO, branco=.6); [BA.bloco(quad(x0, x1, a, b), 2.4) for x0, x1 in ((-F, ow[0]), (le[1], W + F)) for a, b in ((-F, n_), (s_, H + F))]
    [ret(a + .5 + i * 1.1, a + 1.05 + i * 1.1, y - 3, y, .008, 'faixa') for a in (ow[0], le[0]) for y in (n_ - .8, s_ + 3.8) for i in range(8)]; [ret(x, x + 3, n_ + .7 + i * 1.1, n_ + 1.25 + i * 1.1, .008, 'faixa') for x in (ow[1] + .8, le[0] - 3.8) for i in range(9)]; [ret(x, x + 3, yc - .07, yc + .07, .008, 'faixa_am') for x in range(18, 100, 6)]
    for i, x in enumerate(range(18, 103, 12)): arvorao(x, n_ - 1.0); arvorao(x + 6, s_ + 1.0) if x < 98 else None
    for x, y, r, n in ((24, n_ + 1.2, math.pi, 'suv'), (52, n_ + 1.2, math.pi, 'seda'), (84, n_ + 1.2, math.pi, 'hatch'), (37, s_ - 1.2, 0, 'seda'), (70, s_ - 1.2, 0, 'suv'), (93, s_ - 1.2, 0, 'picape')): peca(n, x, y, r, rnd.choice(M['carro']))
    [em(HC, P.poste_led, K, M, x, Y(n_ - .5), [-math.pi / 2], 8.0) for x in (30, 59, 88)]
    return [(120, 536), (1416, 536)], [(68, 536), (1484, 536)], [(20, 536), (1516, 536), (116, 96), (116, 928), (1421, 96), (1421, 928)], [(141, 687), (1432, 300), (880, 470)]
def n1():
    ret(*TUDO, 0.0, 'asfalto'); vx, hy = ((25.4, 33.6), (84.5, 92.7)), ((14.8, 23.0), (56.7, 64.9)); xs = (-F, 25.4), (33.6, 84.5), (92.7, W + F); cs = {'a': 2, 'b': 6, 'c': 4}[VAR]
    for i, (a, b) in enumerate(xs): condominio(a, b, -F, 14.8, 's', cs + i, (6, 9)); condominio(a, b, 64.9, H + F, 'n', cs + i + 2, (6, 9)); i != 1 and condominio(a, b, 23, 56.7, 's', cs + i + 5, (6, 9))
    q = [(x, Y(y)) for x, y in quad(33.6, 84.5, 23, 56.7)]; K.prisma(q[::-1], 0, HC, M['meiofio_br'], mat_topo=M['calcada']); K.piso(q, HC); Z = HC + .006
    if VAR == 'a': ret(50, 68, 35.5, 44, Z, 'branco'); ret(50.5, 67.5, 36, 43.5, Z + .004, 'agua'); [K.caixa((a + b) / 2, Y((c + d) / 2), HC, b - a, d - c, .4, M['branco']) for a, b, c, d in ((50, 68, 35.5, 35.9), (50, 68, 43.6, 44), (50, 50.4, 35.5, 44), (67.6, 68, 35.5, 44))]; fecha(quad(50, 68, 35.5, 44), .4)
    elif VAR == 'b': ret(48, 70, 32, 48, Z, 'grama'); P.parquinho(K, M, 54, Y(40), 0.0); P.academia(K, M, 65, Y(40), 0.0); P.quiosque(K, M, 78, Y(30), math.pi, M['reboco7'], 'CAFÉ')
    else: [trilha(t, 2.0, Z + .003 + i * .0006, 'intertravado') for i, t in enumerate(([(38, 27), (80, 53)], [(80, 27), (38, 53)]))]; K.cilindro(59, Y(40), HC, 3.2, .5, M['branco'], lados=20); poli(arco(59, 40, 2.9, 2.9, 0, 6.2832, 20)[:-1], HC + .505, 'grama'); fecha(arco(59, 40, 3.2, 3.2, 0, 6.2832, 16)[:-1], .6); em(HC + .5, P.palmeira, K, M, 59, Y(40), rnd)
    for x, y in ((37.5, 27), (47, 26.5), (71, 26.5), (80.5, 27), (37.5, 52.7), (47, 53.2), (71, 53.2), (80.5, 52.7)): ret(x - 2.6, x + 2.6, y - 1.7, y + 1.7, Z + .008, 'grama'); arvorao(x, y)
    [em(HC, P.banco_concreto, K, M, x, Y(y), 3.0, r) for x, y, r in ((59, 32, 0), (59, 48.5, 0), (45, 40, 1.57), (73.5, 40, 1.57))]; [em(HC, P.poste_praca, K, M, x, Y(y)) for x, y in ((42, 33), (76, 33), (42, 47), (76, 47))]
    for a, b in vx: [ret(a + .4 + i, a + .95 + i, y, y + 3, .008, 'faixa') for i in range(8) for y in (24, 52.7)]
    for a, b in hy: [ret(x, x + 3, a + .4 + i, a + .95 + i, .008, 'faixa') for i in range(8) for x in (34.6, 80.5)]
    for x, y, r in ((50, 24.1 - 9.0 + .9, math.pi), (66, 21.9, 0), (46, 63.8, 0), (74, 57.8, math.pi), (26.5, 40, math.pi / 2), (91.6, 35, -math.pi / 2)): carro(x, y, r)
    return [(768, 794), (614, 383)], [(1140, 246), (428, 790)], [(20, 246), (1516, 246), (20, 790), (1516, 790), (384, 90), (1152, 90), (384, 935), (1152, 935)], [(384, 512), (1152, 512)]
def n2():
    ret(*TUDO, 0.0, 'asfalto'); y0, y1 = 31.4, 47.4; ox, lx = (-.6, 7.8), (110.4, 118.8); BA = bairro({'comercio': .82, 'sobrado': .18}, branco=.4, nomes=('CALÇADOS', 'MODA', 'ÓTICA', 'FARMÁCIA', 'LANCHES', 'CELULAR', 'PERFUMARIA', 'TECIDOS', 'BRINQUEDOS', 'RELOJOARIA', 'PAPELARIA', 'JOIAS', 'SAPATARIA', 'BIJUTERIA', 'CAFÉ', 'MÓVEIS', 'ESPORTES', 'LIVRARIA', 'SALÃO', 'UTILIDADES', 'CRÉDITO', 'ÁGUA DE COCO'))
    BA.bloco(quad(ox[1], lx[0], -F, y0), .4, (10, 13), 'intertravado'); BA.bloco(quad(ox[1], lx[0], y1, H + F), .4, (10, 13), 'intertravado'); [BA.bloco(quad(a, b, -F, H + F), 2.2) for a, b in ((-F, ox[0]), (lx[1], W + F))]
    q = [(x, Y(y)) for x, y in quad(ox[1], lx[0], y0, y1)]; K.prisma(q[::-1], 0, HC, M['meiofio_br'], mat_topo=M['intertravado']); K.piso(q, HC); Z = HC + .006; ret(ox[1], lx[0], 38.4, 40.4, Z, 'calcada')
    if VAR == 'a':
        for x in range(15, 108, 13): ret(x - 1.2, x + 1.2, 35.4, 37.4, Z + .001, 'terra'); arvore(x, 36.4, 5.2, 1.9); x + 6 < 108 and em(HC, P.banco_concreto, K, M, x + 6, Y(43.4), 3.0, 0); em(HC, P.poste_praca, K, M, x + 6, Y(36.4))
        peca('pipoca', 34, 43.6, 1.57); peca('lanche', 84, 43.4, 1.57); [peca('mesa_sol', x, 44.2, x, M['plastico_br'], M['lona_vm']) for x in (58, 62, 66)]
    elif VAR == 'b':
        # o camelódromo: as tendas de camisa e as bancas no meio do calçadão, com corredor dos dois lados
        cor = (M['lona_az'], M['lona_vm'], M['lona_vd'], M['laranja']); [peca('camelo' if i % 3 else 'varal_camisas', x, 39.4, (0, math.pi)[i % 2] + math.pi / 2, cor[i % 4], M['branco']) for i, x in enumerate(range(16, 106, 8)) if not 54 < x < 66]; [peca(n, x, y, r) for n, x, y, r in (('banca_caldo', 59, 34.0, -1.57), ('espetinho', 26, 45.0, 1.57), ('cerveja', 92, 33.8, -1.57), ('isopor', 45, 44.6, 1.2))]
    else:
        for i, x in enumerate(range(16, 106, 6)): y = 34.4 if i % 2 else 44.4; peca('mesa_sol' if i % 3 == 0 else 'mesa_bar', x, y, x, M[('plastico_br', 'plastico_am', 'plastico_vm')[i % 3]], M['lona_vd'])
        [arvorao(x, 39.4) for x in (24, 47, 71, 94)]; [em(HC, P.poste_praca, K, M, x, Y(39.4)) for x in (35, 59, 83)]; peca('caixa_som', 58, 45.6, 1.57)
        for k, x in enumerate(range(12, 104, 9)): a, b = (x, Y(32.2), 4.4), (x + 9, Y(46.6), 4.4); P.fio(K, M, a, b, .6, 8); [K.caixa(a[0] + (b[0] - a[0]) * t / 8, a[1] + (b[1] - a[1]) * t / 8, 4.32 - 2.4 * t / 8 * (1 - t / 8), .09, .09, .12, M['lampada']) for t in range(1, 8)]
    [ret(a + .4 + i, a + .95 + i, y, y + 3, .008, 'faixa') for a in (ox[0], lx[0]) for i in range(8) for y in (28, 48)]; carro(ox[0] + 1.2, 66, 1.57); carro(lx[1] - 1.2, 14, -1.57); carro(ox[1] - 1.2, 16, -1.57)
    return [(230, 512), (922, 512)], [(1484, 512), (60, 512)], [(46, 90), (46, 935), (1490, 90), (1490, 935)], [(538, 512), (1229, 512)]
def n3():
    ret(*TUDO, 0.0, 'asfalto'); y1 = 62.4
    # (o chão em dois pedaços, sem passar por baixo dos quarteirões do lado: na mesma altura, saía preto)
    for z in (quad(9, 106, 3, 60), quad(-F, W + F, 60, y1)): q = [(x, Y(y)) for x, y in z]; K.prisma(q[::-1], 0, HC, M['meiofio_br'], mat_topo=M['calcada']); K.piso(q, HC)
    Z = HC + .006; BA = bairro(MEDIO, branco=.55); a, b, c, d = 11.0, 104.0, 5.0, 45.0; K.vetados.append((a, b, 0, d + .5)); ret(a, b, d, 60.0, Z + .001, 'concreto2')
    if VAR != 'b': [ret(a + i * (b - a) / 12, a + (i + 1) * (b - a) / 12, c, d, Z + .002, 'gramado%d' % (i % 2)) for i in range(12)] if VAR == 'a' else [ret(u, v, c, d, Z + .002, 'gramado0') for u, v in ((a, 55.5), (59.5, b))]
    else: ret(a, b, c, d, Z + .002, 'areia'); manchas(20, (a + 3, b - 3, c + 3, d - 3), 'areia2', (1.5, 5), .012)
    campos = ((a, b),) if VAR == 'a' else ((a, 55.5), (59.5, b)) if VAR == 'c' else ()
    for u, v in campos: faixas_de_quadra(u + 1.5, v - 1.5, c + 1.5, d - 1.5, Z + .006, basquete=False); [em(HC, P.trave, K, M, x, Y((c + d) / 2), 0.0, 5.0, 2.2) for x in (u + 1.5, v - 1.5)]
    if VAR == 'b':
        for x in (16, 45, 74): x1 = x + 24; [ret(p, q_, r, t, Z + .02, 'lona_az') for p, q_, r, t in ((x, x1, 17, 17.08), (x, x1, 33, 33.08), (x, x + .08, 17, 33), (x1 - .08, x1, 17, 33))]; [K.tubo((x + 12, Y(y), HC), (x + 12, Y(y), HC + 2.4), .05, M['laranja'], 7) for y in (16.4, 33.6)]; K.quad((x + 12, Y(33.6), HC + 1.5), (x + 12, Y(16.4), HC + 1.5), (x + 12, Y(16.4), HC + 2.4), (x + 12, Y(33.6), HC + 2.4), M['tela']); [fecha(quad(x + 11.8, x + 12.2, y - .2, y + .2), 2.4) for y in (16.4, 33.6)]
    pts = [(a, Y(c)), (b, Y(c)), (b, Y(d)), (a, Y(d))]; em(HC, P.alambrado, K, M, pts, 5.0, vaos=[(2, 16, 20), (2, 44.5, 48.5), (2, 72, 76)], mureta=.4); VAR == 'c' and em(HC, P.alambrado, K, M, [(57.4, Y(c)), (57.4, Y(d)), (57.6, Y(d)), (57.6, Y(c))], 3.0, vaos=[(0, 34, 38), (2, 2, 6)], mureta=.3)
    [em(HC, P.poste_led, K, M, x, Y(y), [r], 10.0) for x in (a + 8, 58, b - 8) for y, r in ((c - 1.0, -math.pi / 2),)]; bar(74, 47.2, 14, 6.0, {'a': 'BAR DO SOCIETY', 'b': 'BAR DA ARENA', 'c': 'RESENHA'}[VAR], {'a': 3, 'b': 1, 'c': 5}[VAR], HC)
    [peca('mesa_bar', x, y, x, M['plastico_br']) for x, y in ((76, 58), (82, 58.4), (88, 57.6), (70, 55), (70, 50), (93, 53))]; peca('caixa_som', 89.6, 51, 0.0); [em(HC, P.banco_concreto, K, M, x, Y(47), 5.0, 0) for x in (20, 38, 50)]; P.engradados(K, M, 91, Y(50.5), 4); [arvorao(x, 57.5) for x in (16, 33)]
    BA.bloco(quad(-F, 9, -F, 60), 1.0, piso='concreto2'); BA.bloco(quad(106, W + F, -F, 60), 1.0, piso='concreto2'); BA.bloco(quad(9, 106, -F, 3), .5, piso='concreto2'); BA.bloco(quad(-F, 48, 73.2, H + F), 2.0); BA.bloco(quad(54, W + F, 73.2, H + F), 2.0)
    [ret(x, x + 3, 67.7, 67.84, .008, 'faixa_am') for x in range(-6, 124, 6)]; postes([(x, 61.6) for x in range(6, 118, 26)], -math.pi / 2); [carro(x, 71.9, 0) for x in (22, 40, 66, 90)]; [carro(x, 63.7, math.pi) for x in (30, 57, 100)]; moto(66.5, 63.6, 1.4); moto(68, 63.6, 1.5)
    return [(461, 889), (768, 400)], [(1505, 889), (31, 889)], [(20, 889), (1516, 889)], [(614, 740), (1229, 889)]
M['gramado0'] = MAT('grama.901', 'grama', (.55, .85, .50), 1.4); M['gramado1'] = MAT('grama.902', 'grama', (.75, 1.0, .65), 1.4); M['areia'] = MAT('areia', 'reboco', (.62, .50, .33), 3.0); M['areia2'] = MAT('areia2', 'reboco', (.55, .43, .27), 3.0)
def ct():
    """a porta do CT: a esplanada na frente do muro, o portão de correr, a guarita, e lá dentro o campo e o prédio do clube"""
    ret(*TUDO, 0.0, 'asfalto'); y0, y1 = 28.0, 62.0; q = [(x, Y(y)) for x, y in quad(-F, W + F, -F, y1)]; K.prisma(q[::-1], 0, HC, M['meiofio_br'], mat_topo=M['calcada']); K.piso(q, HC); Z = HC + .006; ret(-F, W + F, y0, 56, Z, {'a': 'concreto2', 'b': 'intertravado', 'c': 'concreto.902'}[VAR]); fecha(quad(-F, W + F, -F, y0), 2.6); ret(-F, W + F, -F, y0, Z + .001, 'gramado0')
    c = {'a': 'branco', 'b': 'reboco7', 'c': 'cru'}[VAR]; gx = {'a': 59, 'b': 48, 'c': 70}[VAR]
    for a, b in ((-F, gx - 5), (gx + 5, W + F)):
        if VAR == 'b': muro((a, y0), (b, y0), .9, c, .2); [K.tubo((x, Y(y0), HC + .9), (x, Y(y0), HC + 2.6), .025, M['verde'], 4) for x in [a + i * .4 for i in range(int((b - a) / .4)) if -4 < a + i * .4 < 122]]; [K.tubo((a, Y(y0), HC + z), (b, Y(y0), HC + z), .03, M['verde'], 4) for z in (1.1, 2.5)]
        else: muro((a, y0), (b, y0), 3.0, c, .25, piche=.0 if VAR == 'a' else .5); K.caixa((a + b) / 2, Y(y0), HC + 3.0, b - a, .4, .12, M['concreto'])
    K.caixa(gx - 1.6, Y(y0 - .15), HC, 7.0, .1, 2.6, M['enrolar']); [K.caixa(gx + s_ * 5, Y(y0), HC, .7, .7, 4.4, M[c]) for s_ in (-1, 1)]; K.caixa(gx, Y(y0), HC + 4.0, 11.4, .8, 1.1, M['lona_vd' if VAR == 'a' else 'lona_az' if VAR == 'b' else 'lona_vm']); Quadro(K, gx, Y(y0 + .42), 0, HC).texto('CENTRO DE TREINAMENTO', 0, 0, 4.55, .62, 'branco', .03, .01)
    K.caixa(gx + 8, Y(y0 + 1.6), HC, 3.2, 3.2, 2.8, M['branco']); K.caixa(gx + 8, Y(y0 + 1.6), HC + 2.8, 4.0, 4.0, .18, M['concreto']); K.caixa(gx + 8, Y(y0 + 3.22), HC + 1.0, 2.2, .05, 1.2, VIDRO_AZ); K.caixa(gx + 6.38, Y(y0 + 1.6), HC + 1.0, .05, 2.2, 1.2, VIDRO_AZ); fecha(quad(gx + 6.4, gx + 9.6, y0, y0 + 3.3), 2.9); K.tubo((gx + 6.0, Y(y0 + 4), HC), (gx + 6.0, Y(y0 + 4), HC + 1.1), .06, M['laranja'], 6); K.tubo((gx + 6.0, Y(y0 + 4), HC + 1.0), (gx - .5, Y(y0 + 4), HC + 1.0), .04, M['faixa'], 5); fecha(quad(gx - .5, gx + 6.2, y0 + 3.8, y0 + 4.2), 1.0)
    # lá dentro: o campo, a trave, o prédio de dois andares, o ônibus do clube
    faixas_de_quadra(-20, 44, -14, 20, Z + .01, basquete=False); em(HC, P.trave, K, M, 43.4, Y(3), 0.0, 7.0, 2.4); [K.caixa(94, Y(12), HC, 30, 12, 6.2, M['branco']), K.caixa(94, Y(12), HC + 6.2, 31, 13, .25, M['concreto']), [K.caixa(94, Y(18.03), HC + z, 27, .06, 1.5, VIDRO_AZ) for z in (1.0, 4.0)]]; ret(50, 78, -10, 26, Z + .003, 'asfalto'); peca('onibus', 64, 12, 1.57, M['branco'], M['lona_vd'], bloqueia=False); carro(55, 20, 1.57); carro(73, 18, 1.57)
    [arvorao(x, 24.5) for x in (6, 26, 112)]; [arvorao(x, 52.8) for x in ((14, 100) if VAR != 'c' else (30, 106))]; peca('pipoca' if VAR != 'b' else 'lanche', 30, 33, -1.57); peca('cerveja', 98, 33.5, -1.57); [em(HC, P.banco_concreto, K, M, x, Y(31), 3.2, 0) for x in (18, 88)]; [em(HC, P.poste_led, K, M, x, Y(57.4), [math.pi / 2], 9.0) for x in (20, 59, 98)]; [peca('gradil', x, y0 + 7.0, 1.57) for x in (gx - 7, gx - 9.2, gx + 13, gx + 15.2)]
    [ret(x, x + 3, 67.0, 67.14, .008, 'faixa_am') for x in range(-6, 124, 6)]; [ret(56.5 + i, 57.05 + i, 62.6, 71.4, .009, 'faixa') for i in range(6)]; BA = bairro(MEDIO, branco=.4); BA.bloco(quad(-F, W + F, 72, H + F), 2.2); [carro(x, 70.8, 0) for x in (22, 36, 84)]; carro(100, 63.2, math.pi)
    return [(120, 512), (1120, 440)], [(260, 512), (700, 512)], [(20, 860), (1516, 860)], [(120, 480), (120, 760)]

def casa_grande(x, y, w, d, cor, telha='telha', andares=1):
    """a casa do lote: as paredes com janela nos quatro lados, o telhado de quatro águas, o beiral"""
    h = 3.1 * andares; c = M['reboco%d' % cor]; K.caixa(x + w / 2, Y(y + d / 2), HC, w, d, h, c); fecha(quad(x, x + w, y, y + d), h); lados = [(Quadro(K, x, Y(y + d), 0, HC), w), (Quadro(K, x + w, Y(y + d), math.pi / 2, HC), d), (Quadro(K, x + w, Y(y), math.pi, HC), w), (Quadro(K, x, Y(y), -math.pi / 2, HC), d)]
    for i, (Q, l) in enumerate(lados):
        for a in range(andares):
            n = max(2, int(l / 4.2))
            for k in range(n): (P.porta(Q, M, (k + .5) * l / n, 1.0, 2.15) if k == n // 2 and a == 0 and i != 3 else P.janela(Q, M, (k + .5) * l / n, 1.0 + 3.1 * a, 1.5, 1.2))
    b_ = .7; q = [(x - b_, y - b_), (x + w + b_, y - b_), (x + w + b_, y + d + b_), (x - b_, y + d + b_)]; m = min(w, d) / 2 + b_; z = HC + h; zt = z + m * .38; A, B_ = ((x - b_ + m, y + d / 2), (x + w + b_ - m, y + d / 2)) if w >= d else ((x + w / 2, y - b_ + m), (x + w / 2, y + d + b_ - m)); p = lambda t, k: (t[0], Y(t[1]), k)
    if w >= d: ags = ((q[0], q[1], B_, A), (q[2], q[3], A, B_)); tri = ((q[3], q[0], A), (q[1], q[2], B_))
    else: ags = ((q[3], q[0], A, B_), (q[1], q[2], B_, A)); tri = ((q[0], q[1], A), (q[2], q[3], B_))
    for u in ags: K.face([p(u[0], z), p(u[1], z), p(u[2], zt), p(u[3], zt)][::-1], M[telha])
    for u in tri: K.face([p(u[0], z), p(u[1], z), p(u[2], zt)][::-1], M[telha])
    K.face([p(t, z - .02) for t in q], M['branco'])
def cp():
    """a casa de piscina: a rua, o muro com o portão aberto, a casa, a varanda e a piscina no quintal"""
    ret(*TUDO, 0.0, 'terra'); lote = quad(32, 91, 12.5, 50.5); poli(lote, .004, 'terra'); q = [(x, Y(y)) for x, y in lote]; K.prisma(q[::-1], 0, HC, M['meiofio'], mat_topo=M['grama' if VAR != 'c' else 'concreto.902']); K.piso(q, HC); Z = HC + .006
    ret(-F, W + F, 53, 64.6, .02, 'asfalto' if VAR == 'c' else 'lodo' if VAR == 'b' else 'paralelepipedo'); g0, g1 = 69.0, 79.5; mc = {'a': 'branco', 'b': 'reboco7', 'c': 'bloco'}[VAR]
    [muro(a, b_, 2.5, mc, .2, piche=.0 if VAR != 'c' else .4) for a, b_ in (((32, 12.5), (91, 12.5)), ((32, 12.5), (32, 50.5)), ((91, 12.5), (91, 50.5)), ((32, 50.5), (g0, 50.5)), ((g1, 50.5), (91, 50.5)))]; [K.caixa(x, Y(50.5), HC, .5, .5, 2.9, M['tijolo' if VAR == 'b' else 'branco']) for x in (g0, g1)]; K.caixa(g0 - 5.4, Y(50.25), HC, 10, .08, 2.2, M['madeira' if VAR != 'c' else 'enrolar'])
    if VAR == 'a':
        casa_grande(35, 15, 25, 19, 4); ret(60, 90, 13, 36, Z, 'concreto2'); ret(62, 82, 36, 50.4, Z + .001, 'intertravado'); [K.caixa(x, Y(y), HC, .3, .3, 2.8, M['branco']) for x in (66.2,) for y in (16, 22, 28, 34)]; [fecha(quad(x - .2, x + .2, y - .2, y + .2), 2.8) for x in (66.2,) for y in (16, 22, 28, 34)]; K.quad((60.6, Y(34.6), HC + 3.3), (66.6, Y(34.6), HC + 2.8), (66.6, Y(15.2), HC + 2.8), (60.6, Y(15.2), HC + 3.3), M['telha'])
        pis = quad(70.5, 81.5, 17.5, 31.5)
    elif VAR == 'b':
        casa_grande(36, 16, 20, 14, 1); casa_grande(36, 36, 10, 8, 7); ret(57, 88, 14, 35.5, Z, 'calcada'); ret(66, 82, 35.5, 50.4, Z + .001, 'terra'); [arvorao(x, y) for x, y in ((50, 46), (87.5, 45), (61, 45))]; [em(HC, P.palmeira, K, M, x, Y(y), rnd) for x, y in ((66, 15.5), (89, 31))]
        pis = arco(74.4, 22.2, 4.6, 4.8, math.pi * .5, math.pi * 1.5, 9) + arco(78.0, 24.6, 4.6, 6.8, -math.pi * .5, math.pi * .5, 9)
        em(HC, P.trave, K, M, 57.5, Y(41), 0.0, 3.0, 2.0)
    else:
        casa_grande(35, 15, 20, 16, 6, 'fibro', 2); K.caixa(45, Y(41.5), HC, 14, 9, 2.8, M['tijolo']); fecha(quad(38, 52, 37, 46), 2.8); K.caixa(45, Y(41.5), HC + 2.8, 14.4, 9.4, .14, M['laje']); P.caixa_dagua(Quadro(K, 40, Y(44), 0, HC), M, 1.5, 1.5, 2.95); K.quad((57, Y(30), HC + 2.7), (68, Y(30), HC + 2.7), (68, Y(14), HC + 3.1), (57, Y(14), HC + 3.1), M['fibro']); [K.caixa(x, Y(y), HC, .14, .14, 2.75, M['madeira']) for x in (57.3, 67.7) for y in (14.6, 22, 29.6)]; [fecha(quad(x - .15, x + .15, y - .15, y + .15), 2.7) for x in (57.3, 67.7) for y in (14.6, 22, 29.6)]
        pis = quad(72.5, 80.5, 18.5, 28.5); em(HC, P.varal, Quadro(K, 72, Y(45), 0, 0), M, 11, 17, 0, 2.2)
    cx = sum(p[0] for p in pis) / len(pis); cy = sum(p[1] for p in pis) / len(pis); fora = [(cx + (x - cx) * 1.1, cy + (y - cy) * 1.08) for x, y in pis]; poli(fora, Z + .02, 'branco'); poli(pis, Z + .03, 'piscina'); fecha(pis, .3); K.tubo((pis[0][0] + .6, Y(pis[0][1] + .3), HC), (pis[0][0] + .6, Y(pis[0][1] + .3), HC + 1.0), .03, M['aluminio'], 6)
    peca('churrasqueira', 88.6, 17, math.pi); peca('mesa_bar', 85.6, 21, .4, M['plastico_br']); [peca('espreguicadeira', x, y, r, c) for x, y, r, c in ((85, 26, .2, M['lona_az']), (85, 28.4, .1, M['lona_vm']), (85.2, 30.8, .15, M['lona_vd']))]; peca('mesa_sol', 72, 35.5 if VAR != 'c' else 33.5, 1.0, M['plastico_br'], M['lona_az']); peca('mesa_bar', 65.0, 37.5, 2.0, M['plastico_am']); peca('caixa_som', 68.4, 15.0, -1.2); peca('isopor', 86.8, 24, .3); P.engradados(K, M, 88.7, Y(21.6), 4)
    carro(65.6, 45, 1.4); carro(85.5, 42.5, 1.75); moto(82.6, 48, 1.5); BA = bairro(FAVELA if VAR == 'c' else {'muro': .45, 'terrea': .3, 'grade': .25}, VAR == 'c', .4); [BA.bloco(p, 1.0) for p in (quad(-F, 29.5, -F, 51.5), quad(93, W + F, -F, 51.5), quad(31.5, 91.5, -F, 10.8), quad(-F, 56, 66, H + F), quad(61, W + F, 66, H + F))]
    postes([(x, 52.2) for x in range(8, 118, 25)], -math.pi / 2); VAR != 'c' and [em(0, P.palmeira, K, M, x, Y(65.4), rnd) for x in (14, 48, 84, 108)]; carro(100, 63.4, 0); carro(24, 54.3, math.pi, True)
    return [(1152, 760), (860, 237)], [(40, 770), (998, 463)], [(20, 750), (1516, 750)], [(80, 780), (1470, 780)]

# =====================================================================
# PR: A PRAIA (28/12/2026) — só nas cidades de praia
#   a: a orla do calçadão de pedra em onda     b: a praia de pescador, na beira da favela     c: a praia do espigão, com o mar no leste
# =====================================================================
if FAM == 'pr':
    import numpy as _np
    _n = 512; _yy, _xx = _np.mgrid[0:_n, 0:_n] / _n * 2 * math.pi; _r = _np.random.default_rng(3); _g = _np.kron(_r.random((128, 128)), _np.ones((4, 4))) * .16 + .90; _on = (_np.sin(_yy * 2 + 1.35 * _np.sin(_xx)) > 0)[..., None]
    T['pedra_onda'] = B._img('pedra_onda', _np.where(_on, _np.array([.74, .72, .66]), _np.array([.15, .15, .16])) * _g[..., None]); M['pedra_onda'] = MAT('pedra_onda', 'pedra_onda', (1, 1, 1), 4.0, rug=.75)
    M['mar'] = MAT('mar', None, (.012, .075, .095), rug=.10, metal=.1); M['mar_raso'] = MAT('mar_raso', None, (.045, .19, .19), rug=.12); M['espuma'] = MAT('espuma', None, (.80, .84, .84), rug=.7); M['espuma1'] = MAT('espuma1', None, (.80, .84, .84), rug=.7); M['espuma2'] = MAT('espuma2', None, (.78, .83, .84), rug=.7); M['areia_mol'] = MAT('areia_mol', 'reboco', (.36, .29, .20), 3.0, rug=.5); M['praia'] = MAT('praia', 'reboco', (.74, .62, .43), 3.0); M['praia2'] = MAT('praia2', 'reboco', (.64, .52, .35), 3.0); M['mata_fundo'] = MAT('mata_fundo', 'folha', (.17, .24, .16), 9.0); M['pedra_fundo'] = MAT('pedra_fundo', 'concreto', (.17, .165, .16), 12.0); M['ciclovia'] = MAT('concreto.905', 'concreto', (.62, .20, .14), 3.0)
CORES_SOL = [('plastico_vm', 'plastico_br'), ('lona_az', 'plastico_br'), ('plastico_am', 'lona_vd'), ('laranja', 'plastico_br'), ('lona_vd', 'plastico_br')]
def mar(borda, para):
    """o mar: `borda` é a linha da areia (pontos), `para` leva o ponto da borda `d` metros mar adentro; a água funda, a rasa, a espuma e a areia molhada"""
    fx = lambda a, b: [(para(p, a), para(q, a), para(q, b), para(p, b)) for p, q in zip(borda, borda[1:])]
    [poli(q, .010, 'areia_mol') for q in fx(-4.2, .6)]; [poli(q, .016, 'mar_raso') for q in fx(0, 15)]; [poli(q, .013, 'mar') for q in fx(14.9, 190)]; fecha(borda + [para(p, 60) for p in borda[::-1]], .3)
    for k, (d, l, z) in enumerate(((0, .55, .022), (1.7, .22, .024), (5.2, .75, .028), (5.9, .18, .030), (10.5, .60, .032), (17, .45, .034), (26, .35, .036))):   # (a espuma: a beira e as ondas quebrando, cortadas aqui e ali)
        for i, (p, q) in enumerate(zip(borda, borda[1:])):
            if k and math.sin(i * .31 + k * 5) + math.sin(i * .083 + k) < -.75: continue
            a, b = (d + .5 * math.sin(j * .45 + k * 2) + .25 * math.sin(j * 1.15 + k) for j in (i, i + 1)); u, v = (l * (.55 + .45 * math.sin(j * .65 + k)) for j in (i, i + 1)); poli([para(p, a), para(q, b), para(q, b + v), para(p, a + u)], z, ('espuma', 'espuma1', 'espuma2')[0 if k < 2 else 1 + k % 2])
def morro(cx, cy, rx, ry, h, bico=1.6, semente=1):
    """o morro ou a ilha do fundo, fora do tabuleiro: mata nas encostas, pedra onde é a pique. A neblina do jogo dá a distância"""
    r = random.Random(semente); f = [(r.uniform(.5, 3.2), r.uniform(0, 6.3), r.uniform(0, 6.3)) for _ in range(7)]; nx, ny = 46, 20
    def z(x, y):
        d = math.hypot(x, y); s = sum(math.sin(a * 2.4 * x + b) * math.cos(a * 2.1 * y + c) / (1 + i * .4) for i, (a, b, c) in enumerate(f)) * .16; g = sum(abs(math.sin((5 + i * 4.7) * x + 2.2 * y + b)) / (1 + i) for i, (a, b, c) in enumerate(f[:4])) * .21; u = max(0, 1 - d ** 1.5 + s * (1 - d * .4)); v = max(0, 1 - math.hypot((x - .46) / .52, y / .8)) * .62; k = max(u ** bico, v); return h * k * (1 - g * (1 - k * .5)) if k > 0 else 0
    P = [[(cx + (i / nx * 2 - 1) * rx * 1.12, cy + (j / ny * 2 - 1) * ry * 1.12, z((i / nx * 2 - 1) * 1.12, (j / ny * 2 - 1) * 1.12) - .5) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx):
            q = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]]
            if max(p[2] for p in q) <= -.49: continue
            pique = max(p[2] for p in q) - min(p[2] for p in q); K.face([(x, Y(y), w) for x, y, w in q[::-1]], M['pedra_fundo' if pique > (rx / nx * 2.2) * (2.3 if h < 40 else 2.0) else 'mata_fundo'])
def sois(pts, rumo):
    for i, (x, y) in enumerate(pts): c = CORES_SOL[rnd.randrange(5)]; peca('guarda_sol_praia', x, y, rumo + rnd.uniform(-.35, .35), M[c[0]], M[c[1]])
def calcadao(x0, x1, y0, y1, mat='pedra_onda'):
    q = [(x, Y(y)) for x, y in quad(x0, x1, y0, y1)]; K.prisma(q[::-1], 0, HC, M['meiofio_br'], mat_topo=M[mat]); K.piso(q, HC)
def coqueiros(pts, h=None): [em(P.piso_em(K, x, Y(y)), P.palmeira, K, M, x, Y(y), rnd, h and h * rnd.uniform(.9, 1.12)) for x, y in pts]
ORLA = {'comercio': .42, 'sobrado': .30, 'terrea': .16, 'muro': .12}
def pr():
    ret(*TUDO, 0.0, 'praia'); N = math.pi / 2
    if VAR == 'a':
        sy = lambda x: 15.5 + 1.5 * math.sin(x * .06) + .5 * math.sin(x * .21); mar([(x, sy(x)) for x in [-90 + 1.5 * i for i in range(202)]], lambda p, d: (p[0], p[1] - d)); manchas(34, (0, W, 21, 43), 'praia2', (1.2, 4), .004)
        calcadao(-F, W + F, 45, 51.6); ret(-F, W + F, 51.6, 54, .012, 'ciclovia'); ret(-F, W + F, 54, 64, .02, 'asfalto'); [ret(x, x + 2.2, 58.94, 59.06, .026, 'faixa_am') for x in range(-40, 160, 5)]; [ret(x, x + .5, 54.6, 63.4, .027, 'faixa') for x in (56, 57, 58, 59, 60)]; [ret(x, x + 1, 52.76, 52.84, .018, 'faixa') for x in range(-40, 160, 3)]
        BA = bairro(ORLA, nomes=('PEIXARIA', 'SORVETERIA', 'BAR DA ORLA', 'SURF', 'PADARIA', 'MERCADINHO', 'POUSADA', 'AÇAÍ')); BA.bloco(quad(-F, 38, 65.2, H + F), 1.8); BA.bloco(quad(44, 84, 65.2, H + F), 1.8); condominio(90, W + F, 65.2, H + F, 'n', 3, (6, 9)); morro(4, -112, 62, 26, 40, 1.25, 3); morro(128, -128, 46, 18, 17, 1.5, 8); morro(-78, 4, 34, 46, 62, 1.0, 5)
        [peca('barraca_palha', x, 39.5, N) for x in (22, 58, 96)]; peca('posto_praia', 43, 31, N); K.vetados.append((71, 91, 22, 36)); peca('rede_volei', 81, 29, 0); peca('pranchas', 48.5, 41.6, N, M['laranja'], M['lona_vd']); peca('ducha', 35, 42.6, 0); peca('ducha', 104.5, 42.8, 0); peca('carrinho_mate', 26, 48.4, .3, M['lona_vm'], M['plastico_am']); peca('carrinho_picole', 66, 42.5, 2.2, M['lona_az'], M['plastico_br'])
        sois([(x + rnd.uniform(-1.2, 1.2), y + rnd.uniform(-.8, .8)) for x, y in ((8, 25), (16, 24), (25, 25.5), (33, 24.5), (12, 32), (21, 31.5), (31, 32), (54, 24), (62, 25), (55, 32), (64, 33), (98, 25), (106, 24), (111, 31), (101, 33))], N); [peca('mesa_sol', x, y, rnd.random() * 6, M['plastico_am'], M['lona_vd']) for x, y in ((28, 38), (64, 38.4), (102, 38), (16, 38.5))]
        coqueiros([(x, 46.2) for x in (6, 19, 32, 45, 71, 84, 97, 110)]); coqueiros([(15, 42.6), (52, 43), (88, 42), (108, 40)], 9.5); [peca('banco_concreto', x, 50.4, -N) for x in (12, 26, 39, 77, 90, 103)]; [peca('quiosque', x, 48.4, N) for x in (52, 65)]; postes([(x, 51.2) for x in range(3, 120, 23)], -N)
        carro(14, 62.8, 0); carro(30, 62.8, 0, True); carro(76, 55.3, math.pi); carro(98, 62.8, 0); moto(70, 63.3, 1.4); moto(71.2, 63.3, 1.5)
        return [(154, 624), (780, 455)], [(1505, 630), (31, 630)], [(20, 630), (1516, 630), (20, 770), (1516, 770)], [(461, 640), (1229, 770)]
    if VAR == 'b':
        sy = lambda x: 14.5 + 3.2 * math.sin(x * .045 + .8) + .6 * math.sin(x * .25); mar([(x, sy(x)) for x in [-90 + 1.5 * i for i in range(202)]], lambda p, d: (p[0], p[1] - d)); manchas(40, (0, W, 22, 54), 'praia2', (1.2, 4.5), .004); manchas(16, (0, W, 40, 54), 'grama', (.8, 2.4), .012)
        ret(-F, W + F, 56, 64, .02, 'paralelepipedo'); [K.caixa(W / 2, Y(y), 0, W + 2 * F, .18, .12, M['meiofio_br']) for y in (56, 64)]; BA = bairro({**POPULAR, 'terrea': .42}, nomes=('PEIXARIA', 'BAR DO PESCADOR', 'MERCADINHO', 'GELO', 'ISCAS', 'IGREJA')); BA.bloco(quad(-F, 30, 65.4, H + F), 1.4); BA.bloco(quad(33, 72, 65.4, H + F), 1.4); BA.bloco(quad(75.5, W + F, 65.4, H + F), 1.4)
        morro(150, -96, 64, 24, 30, 1.4, 11); morro(-84, -20, 44, 52, 44, 1.1, 6)
        [peca('barco_pesca', x, y, r, M[a], M['plastico_br'], ) for x, y, r, a in ((20, 26, 1.75, 'lona_az'), (31, 25, 1.45, 'lona_vd'), (92, 25.5, 1.7, 'lona_vm'))]; [peca('jangada', x, y, r, M[a], M['plastico_br']) for x, y, r, a in ((48, 26.5, 1.9, 'lona_vm'), (56.5, 25.5, 1.6, 'lona_az'), (104, 27, 1.8, 'laranja'))]; peca('canoa', 40, 27, 1.2, M['lona_vm']); peca('canoa', 75, 24.5, 1.9, M['verde'])
        peca('rede_pesca', 38, 36, .5); peca('rede_pesca', 84, 33, 1.3); peca('rede_pesca', 13, 37, 1.9); [peca('barraca_palha', x, y, r) for x, y, r in ((26, 43, N), (68, 44, N), (100, 42, N))]; bar(46.0, 44.0, 12.0, 7.0, 'PEIXE FRITO', 4); [peca('mesa_sol' if i % 2 else 'mesa_bar', x, y, i * 1.3, M['plastico_am'], M['plastico_vm']) for i, (x, y) in enumerate(((62, 53), (42, 48), (74, 40), (32, 39), (94, 37.5)))]; peca('caixa_som', 59.6, 46, .3); P.engradados(K, M, 44.8, Y(49.4), 4)
        coqueiros([(x, y) for x, y in ((7, 45), (17, 49), (35, 51.5), (80, 48), (87, 51), (107, 48), (113, 38), (4, 31))], 11.5); coqueiros([(64, 36), (22, 52.5), (96, 50.5)]); P.varal(Quadro(K, 80, Y(54.4), 0, 0), M, 0, 9, 0, 2.3); [peca('pneus', 90, 53, .4), peca('cachorro', 70, 50, 1.0)]; postes([(x, 55.4) for x in range(5, 118, 26)], -N); carro(22, 62.7, 0, True); carro(100, 57.4, math.pi, True); moto(63.5, 58, 1.2); moto(64.8, 58.1, 1.3)
        return [(154, 780), (780, 470)], [(1505, 780), (31, 780)], [(20, 780), (1516, 780), (20, 560), (1516, 560)], [(461, 780), (1229, 640)]
    sx = lambda y: 85 + 1.8 * math.sin(y * .07) + .6 * math.sin(y * .23); mar([(sx(y), y) for y in [-90 + 1.5 * i for i in range(176)]], lambda p, d: (p[0] + d, p[1])); manchas(34, (37, 78, 0, H), 'praia2', (1.2, 4), .004)
    ret(12, 23, -F, H + F, .02, 'asfalto'); [ret(17.44, 17.56, y, y + 2.2, .026, 'faixa_am') for y in range(-40, 120, 5)]; ret(23, 25.4, -F, H + F, .012, 'ciclovia'); calcadao(25.4, 33.4, -F, H + F); BA = bairro(ORLA, nomes=('SORVETERIA', 'SURF', 'BAR DO ESPIGÃO', 'POUSADA', 'AÇAÍ', 'PEIXARIA')); BA.bloco(quad(-F, 10.8, -F, 34), 1.8); BA.bloco(quad(-F, 10.8, 40, H + F), 1.8)
    for i, x in enumerate(range(80, 150, 3)): peca(('pedras', 'pedras2')[i % 2], x, 17.6 + rnd.uniform(-.5, .5), rnd.random() * 6, z=-.1); peca(('pedras2', 'pedras')[i % 2], x + 1.4, 21.0 + rnd.uniform(-.4, .4), rnd.random() * 6, z=-.15)
    K.vetados.append((46, 58, 46, 66)); peca('rede_volei', 52, 56, N); morro(222, 18, 24, 58, 34, 1.3, 4); morro(196, 104, 20, 30, 15, 1.5, 9); morro(60, -76, 60, 26, 46, 1.0, 12)
    peca('posto_praia', 64, 38, 0); [peca('barraca_palha', x, y, 0) for x, y in ((40, 14), (40, 36), (39.5, 68))]; peca('pranchas', 41, 45, 0, M['laranja'], M['lona_vd']); peca('ducha', 36.4, 26, 0); peca('ducha', 36.4, 56, 0); peca('carrinho_mate', 29.5, 53, 1.9, M['lona_vm'], M['plastico_am']); peca('jangada', 74, 9, 2.7, M['lona_az'], M['plastico_br']); peca('barco_pesca', 73, 27.5, .15, M['lona_vm'], M['plastico_br']); peca('carrinho_picole', 48, 28, 1.0, M['lona_az'], M['plastico_br'])
    sois([(x + rnd.uniform(-.8, .8), y + rnd.uniform(-1, 1)) for x, y in ((70, 44), (69, 51), (70, 58), (70, 65), (69, 72), (63, 47), (62, 62), (62, 70), (62, 14), (70, 17), (54, 12), (56, 22), (54, 34))], 0); [peca('mesa_sol', x, y, rnd.random() * 6, M['plastico_vm'], M['plastico_am']) for x, y in ((45, 12), (45.5, 18), (45, 37), (45, 70))]
    coqueiros([(26.4, y) for y in (4, 15, 27, 50, 62, 74)]); coqueiros([(37, 8), (36.5, 31), (37, 49), (37, 62)], 9.5); [peca('banco_concreto', 32.2, y, 0) for y in (10, 21, 45, 57, 69)]; [peca('quiosque', 29.6, y, 0) for y in (33, 40)]; postes([(25.9, y) for y in range(-2, 84, 21)], 0.0); carro(13.4, 14, N); carro(13.4, 26, N, True); carro(21.6, 60, -N); carro(13.4, 70, N); moto(22, 44, .1)
    return [(380, 860), (720, 390)], [(380, 30), (380, 990)], [(380, 20), (380, 1004), (230, 20), (230, 1004)], [(230, 300), (400, 640)]

# =====================================================================
# MT: O METRÔ (28/12/2026) — só nas cidades que têm
#   a: a praça da estação subterrânea     b: a estação de superfície, com a plataforma     c: a praça debaixo da estação elevada
# =====================================================================
def furado(x0, x1, y0, y1, z, mat, furos, piso=None):
    """o chão com buraco (o fosso da escada do metrô)"""
    xs = sorted({x0, x1} | {v for f in furos for v in f[:2] if x0 < v < x1}); ys = sorted({y0, y1} | {v for f in furos for v in f[2:] if y0 < v < y1})
    for a, b_ in zip(xs, xs[1:]):
        for c, d in zip(ys, ys[1:]):
            if not any(f[0] <= a and b_ <= f[1] and f[2] <= c and d <= f[3] for f in furos): ret(a, b_, c, d, z, mat)
    if piso is not None: K.piso([(x, Y(y)) for x, y in quad(x0, x1, y0, y1)], piso)
def beirada(x0, x1, y0, y1, h=HC, mat='meiofio'): [K.caixa((a + b) / 2, Y((c + d) / 2), 0, max(.16, b - a), max(.16, d - c), h, M[mat]) for a, b, c, d in ((x0, x1, y0, y0), (x0, x1, y1, y1), (x0, x0, y0, y1), (x1, x1, y0, y1))]
def trens(x0, y, z, n=3, frente=0):
    """o trem de `n` carros parado; as pontas olham pra fora"""
    for i in range(n): peca('trem_ponta' if i in (0, n - 1) else 'trem_meio', x0 + i * 18.15, y, math.pi if i == 0 else 0.0, z=z)
def mt():
    N = math.pi / 2; nomes = ('LANCHONETE', 'FARMÁCIA', 'CELULAR', 'PADARIA', 'ÓTICA', 'SALÃO', 'BAR DA ESTAÇÃO', 'BAZAR')
    if VAR == 'a':
        fu = [(33.5, 42.5, 33.7, 38.3), (75.5, 84.5, 33.7, 38.3)]; furado(-F, W + F, -F, H + F, 0.0, 'viela', fu); ret(-F, W + F, 5.5, 15.5, .02, 'asfalto'); ret(-F, W + F, 57.5, 67.5, .02, 'asfalto'); [ret(x, x + 2.2, y - .06, y + .06, .026, 'faixa_am') for x in range(-40, 160, 5) for y in (10.5, 62.5)]
        P0 = (3, 115, 17, 56); beirada(*P0); furado(*P0, HC, 'intertravado', fu, HC); [ret(x, x + 2.6, 17.4, 55.6, HC + .004, 'calcada') for x in (22, 57.8, 93.6)]; ret(3.4, 21.98, 35, 37.6, HC + .004, 'calcada')
        peca('entrada_metro', 38, 36, 0.0); peca('entrada_metro', 80, 36, math.pi); [peca('totem_metro', x, y, r) for x, y, r in ((46, 40.2, 0), (72, 31.8, math.pi))]; BA = bairro({'comercio': .5, 'sobrado': .3, 'terrea': .1, 'muro': .1}, nomes=nomes); BA.bloco(quad(-F, 52, -F, 4.2), 1.8); BA.bloco(quad(58, W + F, -F, 4.2), 1.8); BA.bloco(quad(-F, 40, 68.8, H + F), 1.8); BA.bloco(quad(46, W + F, 68.8, H + F), 1.8)
        K.vetados.append((47, 71, 27, 45)); [arvorao(x, y) for x, y in ((14, 24), (32, 24), (86, 24), (104, 24), (14, 49), (32, 50), (86, 50), (105, 49))]; [arvore(x, 19) for x in (46, 72)]; [peca('banco_concreto', x, y, r) for x, y, r in ((51, 24, N), (67, 24, N), (51, 49, -N), (67, 49, -N), (26.5, 30, 0), (90, 42, math.pi))]; [em(HC, P.poste_praca, K, M, x, Y(y)) for x, y in ((28, 36), (90, 36), (59, 21), (59, 52))]
        [peca(n, x, y, r, M[c], M['plastico_br']) for n, x, y, r, c in (('camelo', 24, 52, N, 'lona_az'), ('camelo', 96, 52, N, 'lona_vm'), ('camelo', 50, 53, N, 'lona_vd'), ('camelo', 24, 21, -N, 'laranja'))]; peca('banca_jornal', 100, 36, math.pi); peca('bicicletario', 10, 36, 0); postes([(x, 56.6) for x in range(6, 118, 26)], -N); postes([(x, 16.4) for x in range(12, 118, 26)], N, False)
        [peca('ponto_onibus', x, 54.6, -N) for x in (72, 78.5)]; [peca('placa_rua', x, y, r) for x, y, r in ((4.6, 54.6, 0), (113.4, 18.4, 0))]; peca('onibus_urbano', 74, 59.4, 0, z=0); carro(22, 59, 0); carro(100, 66, math.pi); carro(36, 7, 0); carro(88, 14, math.pi); moto(44, 55.2, 1.4)
        return [(156, 610), (767, 470)], [(1500, 280), (40, 720)], [(20, 830), (1516, 830), (20, 130), (1516, 130)], [(400, 830), (1130, 300)]
    if VAR == 'b':
        PZ = 1.05; ret(-F, W + F, -F, 7.4, 0.0, 'viela'); ret(-F, W + F, 7.4, 17.3, .0, 'terra'); ret(-F, W + F, 17.3, H + F, 0.0, 'viela'); [peca('trilho', x, y, 0.0, bloqueia=False) for x in range(-39, 160, 6) for y in (10.4, 15.55)]; fecha(quad(-F, W + F, 7.3, 17.25), 1.0); [muro((a, 7.2), (a + 20, 7.2), 2.6, 'bloco', piche=.75) for a in range(-40, 160, 20)]
        # (a plataforma: a laje a 1,05 m, a faixa amarela, a beira branca, três escadas largas)
        esc = ((14, 30), (50, 68), (88, 104)); K.caixa(W / 2, Y(24.1), 0, W + 2 * F, 13.7, PZ, M['cru'], mats={'topo': M['cimento']}); K.piso([(x, Y(y)) for x, y in quad(-F, W + F, 17.3, 30.95)], PZ); ret(-F, W + F, 17.3, 17.62, PZ + .004, 'branco'); ret(-F, W + F, 18.0, 18.4, PZ + .004, 'amarelo'); [ret(x, x + 1.2, 17.75, 17.9, PZ + .004, 'faixa') for x in range(0, 118, 6)]
        for a, b_ in esc:
            for i in range(6): y0 = 30.95 + i * .34; h = PZ - .15 * (i + 1); K.caixa((a + b_) / 2, Y(y0 + .17), 0, b_ - a, .34, h, M['cimento']); ret(a, b_, y0 + .29, y0 + .335, h + .003, 'amarelo'); K.piso([(x, Y(y)) for x, y in quad(a, b_, y0, y0 + .36)], h)
            [K.tubo((x, Y(30.95), PZ + .95), (x, Y(33.0), .15 + .95), .03, M['aluminio'], 6) for x in (a + .1, (a + b_) / 2, b_ - .1)]; [K.tubo((x, Y(y), z), (x, Y(y), z + .95), .03, M['aluminio'], 6) for x in (a + .1, (a + b_) / 2, b_ - .1) for y, z in ((30.95, PZ), (33.0, .15))]
        for a, b_ in zip([-F] + [e[1] for e in esc], [e[0] for e in esc] + [W + F]): n = max(1, round((b_ - a) / 3)); [em(PZ, P.por_peca, K, M, 'cerca_tubo', a + (i + .5) * (b_ - a) / n, Y(30.8), N, M['lona_az'], bloqueia=False) for i in range(n)]; fecha(quad(a, b_, 30.6, 31.0), 2.6)
        [peca('cobertura_plataforma', x, 22.2, 0.0) for x in list(range(9, 46, 6)) + list(range(75, 112, 6))]; trens(27, 15.55, .45, 4); [peca('placa_estacao', x, 27.6, N) for x in (36, 80)]; [peca('painel_trem', x, 20.2, 0.0) for x in (50, 70)]; [peca('banco_estacao', x, 22.2, -N) for x in (12, 18, 30, 42, 78, 90, 102)]; [em(PZ, P.poste_praca, K, M, x, Y(26.5)) for x in (54, 66)]
        # (o saguão aberto: o piso, a bilheteria, as máquinas, as catracas abertas no pé das escadas)
        calcadao(-F, W + F, 33.0, 54.5, 'intertravado'); [ret(a + .5, b_ - .5, 33.2, 54.3, HC + .004, 'calcada') for a, b_ in esc]; [peca('catraca', x, 35.2, N, bloqueia=True) for a, b_ in esc for x in (a + 1.2, a + 4.4, (a + b_) / 2 + .6, b_ - 4.4, b_ - 1.2)]; peca('cabine_bilhete', 40, 36.4, -N); peca('cabine_bilhete', 78, 36.4, -N); [peca('maquina_bilhete', x, 34.2, -N) for x in (33, 46, 72, 84.5)]; [peca('totem_metro', x, 52, r) for x, r in ((36, N), (82, N))]
        K.vetados.append((47, 71, 36, 50)); [arvore(x, 52.6) for x in (8, 24, 58, 96, 110)]; [arvorao(x, y) for x, y in ((9, 42), (109, 42))]; [peca('camelo', x, 46, r, M[c], M['plastico_br']) for x, r, c in ((28, -N, 'lona_vm'), (90, -N, 'lona_vd'))]; [peca('banco_concreto', x, 50.6, -N) for x in (18, 46, 71, 102)]; ret(-F, W + F, 55.5, 65.5, .02, 'asfalto'); [ret(x, x + 2.2, 60.44, 60.56, .026, 'faixa_am') for x in range(-40, 160, 5)]; [ret(x, x + .5, 56, 65, .027, 'faixa') for x in (56, 57, 58, 59, 60)]
        BA = bairro({**POPULAR, 'comercio': .4}, nomes=nomes); BA.bloco(quad(-F, 38, 66.8, H + F), 1.6); BA.bloco(quad(43, W + F, 66.8, H + F), 1.6); BA.bloco(quad(-F, W + F, -F, 6.6), .5, (6, 8)); postes([(x, 54.0) for x in range(4, 118, 27)], -N); peca('onibus_urbano', 84, 57.4, 0, z=0); carro(20, 57, 0); carro(36, 64, math.pi, True); moto(50, 57, 1.4)
        return [(156, 590), (767, 345)], [(1500, 620), (36, 620)], [(20, 620), (1516, 620), (20, 790), (1516, 790)], [(420, 790), (1130, 590)]
    ret(*TUDO, 0.0, 'viela'); V = 17.0; ret(-F, W + F, 7.4, 26.6, .02, 'asfalto'); calcadao(-F, W + F, 14.6, 19.4, 'concreto.902'); [peca('viaduto', x, V, 0.0, z=0) for x in range(-39, 160, 12)]; trens(30, V + 2.1, 8.65, 4)
    # (a estação lá em cima: as duas plataformas, a cobertura, os pilares e as torres das escadas)
    for s in (-1, 1):
        y = V + s * 6.6; K.caixa(59, Y(y), 7.5, 52, 3.6, .9, M['cimento']); K.caixa(59, Y(y + s * 1.85), 7.2, 52, .14, 2.4, M['meiofio_br']); [K.cilindro(x, Y(y + s * .4), 0, .38, 7.5, M['cimento'], lados=12) for x in (39, 51, 63, 75)]; [fecha(quad(x - .4, x + .4, y + s * .4 - .4, y + s * .4 + .4), 7) for x in (39, 51, 63, 75)]; [em(8.4, P.por_peca, K, M, 'cobertura_plataforma', x, Y(y), 0.0, bloqueia=False) for x in range(37, 83, 6)]
    for x in (31, 87): K.caixa(x, Y(25.2), 0, 5.0, 5.4, 11.2, M['meiofio_br']); K.caixa(x, Y(25.2), 11.2, 5.5, 5.9, .25, M['lona_az']); K.caixa(x, Y(27.95), .15, 3.4, .12, 2.7, M['enrolar']); K.caixa(x, Y(28.1), 2.95, 5.02, .4, .8, M['lona_az']); fecha(quad(x - 2.5, x + 2.5, 22.5, 28.3), 11); [K.caixa(x + k, Y(27.93), 4.6, .9, .06, 5.4, M['vidro']) for k in (-1.4, 0, 1.4)]; P.por_peca(K, M, 'totem_metro', x + 4.6, Y(30.4), N, oz=HC)
    calcadao(-F, W + F, 27.6, 53, 'intertravado'); [ret(x - 1.6, x + 1.6, 28.6, 52.8, HC + .004, 'calcada') for x in (31, 59, 87)]; K.vetados.append((46, 72, 33, 47)); [peca('camelo', x, y, r, M[c], M['plastico_br']) for x, y, r, c in ((40, 30.4, -N, 'lona_vm'), (46, 30.4, -N, 'lona_az'), (72, 30.4, -N, 'lona_vd'), (78, 30.4, -N, 'laranja'), (20, 31, -N, 'lona_vd'), (100, 31, -N, 'lona_vm'))]
    [peca(('barraca_celular', 'barraca_frutas', 'barraca_pastel', 'barraca_milho')[i % 4], x, 17, (N, -N)[i % 2]) for i, x in enumerate((9, 21, 45, 57, 69, 93, 105))]; [arvore(x, 51) for x in (10, 24, 44, 74, 94, 108)]; [arvorao(x, y) for x, y in ((12, 40), (106, 40))]; [peca('banco_concreto', x, 48.6, -N) for x in (30, 50, 68, 88)]; [em(HC, P.poste_praca, K, M, x, Y(y)) for x, y in ((38, 44), (80, 44), (59, 50))]; peca('bicicletario', 96, 47, 0)
    ret(-F, W + F, 54, 64, .02, 'asfalto'); [ret(x, x + 2.2, 58.94, 59.06, .026, 'faixa_am') for x in range(-40, 160, 5)]; [ret(x, x + .5, 54.6, 63.4, .027, 'faixa') for x in (56, 57, 58, 59, 60)]; BA = bairro({'comercio': .5, 'sobrado': .25, 'tijolo': .15, 'muro': .1}, nomes=nomes); BA.bloco(quad(-F, 46, 65.2, H + F), 1.8); BA.bloco(quad(51, W + F, 65.2, H + F), 1.8); BA.bloco(quad(-F, 36, -F, 6.2), 1.6); BA.bloco(quad(41, W + F, -F, 6.2), 1.6); postes([(x, 52.6) for x in range(5, 118, 26)], -N)
    peca('onibus_urbano', 36, 56, 0, z=0); carro(82, 56, 0); carro(98, 62.6, math.pi); carro(16, 62.6, math.pi, True); carro(52, 9, 0); carro(70, 12.6, math.pi); moto(64, 55.4, 1.4)
    return [(156, 600), (767, 440)], [(1500, 560), (36, 560)], [(20, 560), (1516, 560), (20, 770), (1516, 770)], [(420, 770), (1130, 470)]

NOMES = {'f2': ('Bar da lagoa', 'Bar do açude', 'Bar do canal'), 'f3': ('O largo dos becos', 'O beco em S', 'A escadaria'), 'f4': ('Pracinha', 'Pracinha do coreto', 'Terreirão'), 'm1': ('Quadra do parque', 'Pista de skate', 'Campinho do parque'), 'm2': ('Praça do lago', 'Praça do chafariz', 'Praça da matriz'), 'm3': ('Quiosque da praça', 'Feira livre', 'Praça dos trailers'), 'rm': ('Rua de casas', 'Rua dos predinhos', 'Avenida arborizada'), 'n1': ('Praça do espelho', 'Praça do café', 'Praça da palmeira'), 'n2': ('Calçadão', 'Camelódromo', 'Rua dos bares'), 'n3': ('Campo society', 'Arena de areia', 'Quadras do society'), 'rn': ('Rua dos condomínios', 'Rua das torres', 'Rua dos casarões'), 'cp': ('Casa de piscina', 'Chácara', 'Resenha na laje'), 'ct': ('Porta do CT', 'Portão do CT', 'Entrada do CT'), 'pr': ('Orla do calçadão', 'Praia de pescador', 'Praia do espigão'), 'mt': ('Praça da estação', 'Estação de superfície', 'Estação elevada')}
BASE = {'rm': 'rua-media', 'rn': 'rua-nobre', 'ct': 'ct', 'cp': 'casa-piscina', 'pr': 'bairro-praia', 'mt': 'bairro-metro'}.get(FAM, 'bairro-' + FAM); ARQ = (BASE + '-' + VAR).replace('-', '_')
(nosso, deles), (se, so), fug, pmp = {'f2': f2, 'f3': f3, 'f4': f4, 'm1': m1, 'm2': m2, 'm3': m3, 'rm': rm, 'rn': rn, 'n1': n1, 'n2': n2, 'n3': n3, 'ct': ct, 'cp': cp, 'pr': pr, 'mt': mt}[FAM]()

# ---------------------------------------------------------------------
# a ficha: os pontos do jogo no chão livre mais perto, e ligados entre si
# ---------------------------------------------------------------------
ambiente.fechar_bordas(K, M, rnd)
TEMA = {'f2': ('popular', 7, 2), 'f3': ('popular', 12, 0), 'f4': ('popular', 13, 3), 'm1': ('medio', 5, 7), 'm2': ('medio', 11, 5), 'm3': ('medio', 5, 5), 'rm': ('medio', 15, 0), 'rn': ('medio', 11, 0), 'n1': ('medio', 5, 6), 'n2': ('comercio', 13, 4), 'n3': ('medio', 7, 2), 'ct': ('comercio', 7, 6), 'cp': ('popular', 4, 0), 'pr': ('praia', 6, 4), 'mt': ('estacao', 8, 3)}[FAM]
ambiente.mobiliar(K, M, rnd, *TEMA, livres=[(*p, 60) for p in [nosso, deles, se, so] + list(fug) + list(pmp)] + ([(960, 600, 150), (960, 420, 130)] if FAM == 'cp' else []), so_calcada=FAM not in ('f3', 'f2', 'cp', 'pr'))
ob = K.terminar(ARQ); anda, alt, piso = B.grades(K)
import numpy as np
corpo = anda.copy(); corpo[1:] &= anda[:-1]; corpo[:-1] &= anda[1:]; corpo[:, 1:] &= anda[:, :-1]; corpo[:, :-1] &= anda[:, 1:]
def perto(x, y, g):
    r, c = np.nonzero(g); i = ((c * 8 + 4 - x) ** 2 + (r * 8 + 4 - y) ** 2).argmin(); return int(c[i]), int(r[i])
visto = np.zeros_like(corpo); fila = [perto(*nosso, corpo)]; visto[fila[0][1], fila[0][0]] = 1
while fila:
    c, r = fila.pop()
    for a, b_ in ((c + 1, r), (c - 1, r), (c, r + 1), (c, r - 1)):
        if 0 <= a < B.COLS and 0 <= b_ < B.ROWS and corpo[b_, a] and not visto[b_, a]: visto[b_, a] = 1; fila.append((a, b_))
def livre(p, rot):
    c, r = perto(*p, visto); d = math.dist((c * 8 + 4, r * 8 + 4), p)
    if d > 60: print('   LONGE: %s andou %d px' % (rot, d))
    return dict(x=c * 8 + 4, y=r * 8 + 4)
spawns = [dict(id='mandante1', rot='NOSSO BONDE', lado='mandante', **livre(nosso, 'nosso bonde'), jogador=True, entrada='boca_leste'), dict(id='visitante1', rot='BONDE DELES', lado='visitante', **livre(deles, 'bonde deles'), guarda=True, entrada='boca_oeste')]
entradas = [dict(id='boca_oeste', rot='SAÍDA DELES', lado='visitante', **livre(se, 'saída deles'), raio=46, dir=[1, 0]), dict(id='boca_leste', rot='NOSSA SAÍDA', lado='mandante', **livre(so, 'nossa saída'), raio=46, dir=[-1, 0])]
if FAM in ('rm', 'rn'):  # (a rua tem dois bondes de cada lado e as bocas com o nome dela)
    spawns = [dict(id='mandante1', rot='1º ESCALÃO', lado='mandante', **livre(nosso, '1'), jogador=True, entrada='boca_leste'), dict(id='mandante2', rot='2º ESCALÃO', lado='mandante', **livre((116, 298), '2'), entrada='boca_leste'), dict(id='visitante1', rot='BONDE RIVAL', lado='visitante', **livre(deles, '3'), entrada='boca_oeste'), dict(id='visitante2', rot='RETAGUARDA', lado='visitante', **livre((1421, 740), '4'), entrada='boca_oeste')]
    entradas = [dict(id='boca_oeste', rot='BOCA DA RUA', lado='visitante', **livre(se, 'oeste'), raio=48, dir=[-1, 0]), dict(id='boca_leste', rot='FIM DA RUA', lado='mandante', **livre(so, 'leste'), raio=48, dir=[1, 0])]
if FAM == 'ct':
    spawns = [dict(id='mandante1', rot='1º ESCALÃO', lado='mandante', **livre(nosso, '1'), jogador=True, entrada='gramado'), dict(id='mandante2', rot='2º ESCALÃO', lado='mandante', **livre((150, 620), '2'), entrada='gramado'), dict(id='visitante1', rot='SEGURANÇA DO CT', lado='visitante', **livre(deles, '3'), entrada='portao_ct'), dict(id='visitante2', rot='ROUPEIRO E CIA', lado='visitante', **livre((1120, 640), '4'), entrada='portao_ct')]
    entradas = [dict(id='gramado', rot='PORTÃO', lado='mandante', **livre(so, 'portão'), raio=60, dir=[1, 0]), dict(id='portao_ct', rot='SAÍDA', lado='visitante', **livre(se, 'saída'), raio=48, dir=[-1, 0])]
dados = dict(id=BASE + '-' + VAR, base=BASE, nome=NOMES[FAM]['abc'.index(VAR)], largura=B.W_PX, altura=B.H_PX, celula=B.CEL, mascara=B.mascara_txt(anda), alturas=B.rle_txt(alt), pisos=B.rle_txt(piso), postes=[[round(x * B.PX), round(-y * B.PX), round(xl * B.PX), round(-yl * B.PX)] for x, y, xl, yl in [p[:4] for p in K.postes]],
             spawns=spawns, entradas=entradas, fugas=[dict(**livre(p, 'fuga'), raio=34) for p in fug], pmPostos=[livre(p, 'PM') for p in pmp], escala=B.PX)
arq = os.path.join(SAIDA, ARQ); json.dump(dados, open(arq + '.json', 'w'), ensure_ascii=False); B.exportar_glb(arq + '.glb', ob); print('TRIANGULOS', sum(len(p.vertices) - 2 for p in ob.data.polygons), '| anda-se em %d%%, solto %d%%' % (100 * visto.mean(), 100 * (corpo.astype(int) - visto).clip(0).mean()))
if FAM == 'm1':          # a briga pequena, só na rua do parque: o mesmo modelo e o mesmo chão, com os bondes na rua
    so_rua = anda
    p = lambda x: livre((x, 880), 'rua'); json.dump(dict(dados, id='bairro-m1-rua-' + VAR, base='bairro-m1-rua', nome='Rua do parque', modelo_de=ARQ, mascara=B.mascara_txt(so_rua), fugas=[dict(**p(x), raio=34) for x in (20, 1516)], pmPostos=[p(614), p(1229)],
        spawns=[dict(spawns[0], **p(307)), dict(spawns[1], **p(952))], entradas=[dict(entradas[0], **p(1505)), dict(entradas[1], **p(31))]), open(os.path.join(SAIDA, 'bairro_m1_rua_%s.json' % VAR), 'w'), ensure_ascii=False)
if FAM == 'n3':          # o barzinho do society: o mesmo modelo e o mesmo chão, com os bondes no pátio
    patio = anda; p = lambda x, y: livre((x, y), 'pátio'); json.dump(dict(dados, id='bairro-n3-bar-' + VAR, base='bairro-n3-bar', nome='Barzinho do society', modelo_de=ARQ, mascara=B.mascara_txt(patio), fugas=[dict(**p(x, 889), raio=34) for x in (20, 1516)], pmPostos=[p(614, 740), p(1229, 889)],
        spawns=[dict(spawns[0], **p(307, 889)), dict(spawns[1], **p(845, 720))], entradas=[dict(entradas[0], **p(1496, 889)), dict(entradas[1], **p(40, 889))]), open(os.path.join(SAIDA, 'bairro_n3_bar_%s.json' % VAR), 'w'), ensure_ascii=False)
if FAM == 'cp':
    pontos = [('DECK, LADO DA CASA', (890, 260)), ('CHURRASQUEIRA', (1090, 300)), ('BEIRA DA PISCINA', (870, 460)), ('ESPREGUIÇADEIRAS', (1076, 400)), ('NA VARANDA', (826, 330))]; abrigo = livre((1150, 460), 'abrigo')
    dados.update(spawns=[dict(id='mandante1', rot='1º ESCALÃO', lado='mandante', **livre(nosso, '1'), jogador=True, entrada='piscina'), dict(id='mandante2', rot='2º ESCALÃO', lado='mandante', **livre((1290, 790), '2'), entrada='piscina')] + [dict(id='visitante%d' % (i + 1), rot=r, lado='visitante', **livre(p, r), guarda=True, entrada='fim_rua') for i, (r, p) in enumerate(pontos)],
        entradas=[dict(id='piscina', rot='BEIRA DA PISCINA', lado='mandante', **livre(so, 'piscina'), raio=56, dir=[0, -1]), dict(id='fim_rua', rot='FIM DA RUA', lado='visitante', **livre(se, 'rua'), raio=46, dir=[-1, 0])],
        textos=dict(faixas=dict(visitante=dict(**livre((983, 200), 'faixa'), len=130, dir=[0, -1])), faixaAbrigo=dict(**abrigo, raio=44, rot='FUNDO DO QUINTAL'))); json.dump(dados, open(arq + '.json', 'w'), ensure_ascii=False)
if '--rapido' in args: B.W_PX, B.H_PX = 960, 640
if '--sem-foto' not in args: B.foto_de_cima(arq + '.png', amostras=int(os.environ.get('AMOSTRAS', '16')))
if '--vistas' in args:
    x, y = nosso[0] / 13, nosso[1] / 13; u, v = deles[0] / 13, deles[1] / 13; d = math.hypot(u - x, v - y); B.vistas(os.path.join(SAIDA, 'vista_' + CENA), [(x - (u - x) / d * 6, Y(y - (v - y) / d * 6), 5.0, u, Y(v), 1.0)], amostras=8)
print('PRONTO', CENA)

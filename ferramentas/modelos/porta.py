"""
A PORTA DO ESTÁDIO (25/12/2026): ambulantes, tendas, gradil, catraca, revista, banheiro químico, caçamba. A frente da peça (quem atende, quem
passa) olha pro +x. `lona` e `lona2` são as cores que quem usa escolhe (a do clube na camisa, a da barraca no toldo).
"""
import math, random
from oficina import Peca, CELULAS
from veiculos import rot, arred, ret
from mathutils import Vector

# ---- o que se repete ----
def lona(p, pts, mat, esp=0.0):
    """o pano de dois lados: a face e o avesso, um dedo atrás"""
    p.face(pts, mat); f = [Vector(q) for q in pts]; n = (f[1] - f[0]).cross(f[2] - f[0]).normalized() * 0.004; p.face([q - n for q in f[::-1]], mat)
def tenda(p, l=3.0, z0=2.15, z1=3.05, cx=0, cy=0, saia=.24, m1='lona', m2='lona2', pes=True, lados=()):
    """a tenda sanfonada: quatro pés, a treliça em cima, o teto em pirâmide de lona e a saia"""
    h = l / 2; q = [(cx + h, cy - h), (cx + h, cy + h), (cx - h, cy + h), (cx - h, cy - h)]; topo = (cx, cy, z1)
    for i in range(4):
        a, b = q[i], q[(i + 1) % 4]; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        # (cada água em duas fileiras, com a barriga do pano)
        ka = tuple(a[k] * .5 + (cx, cy)[k] * .5 for k in (0, 1)); kb = tuple(b[k] * .5 + (cx, cy)[k] * .5 for k in (0, 1)); zm = z0 + (z1 - z0) * .43
        lona(p, [(*a, z0), (*m, z0 - .03), (*[(ka[k] + kb[k]) / 2 for k in (0, 1)], zm - .02), (*ka, zm)], m1); lona(p, [(*m, z0 - .03), (*b, z0), (*kb, zm), (*[(ka[k] + kb[k]) / 2 for k in (0, 1)], zm - .02)], m1)
        lona(p, [(*ka, zm), (*[(ka[k] + kb[k]) / 2 for k in (0, 1)], zm - .02), topo], m1); lona(p, [(*[(ka[k] + kb[k]) / 2 for k in (0, 1)], zm - .02), (*kb, zm), topo], m1)
        lona(p, [(*a, z0 - saia), (*m, z0 - saia - .02), (*m, z0 - .03), (*a, z0)], m2); lona(p, [(*m, z0 - saia - .02), (*b, z0 - saia), (*b, z0), (*m, z0 - .03)], m2)
        if pes:
            p.caixa(a[0] - .02, a[0] + .02, a[1] - .02, a[1] + .02, 0, z0, 'metal'); p.caixa(a[0] - .06, a[0] + .06, a[1] - .06, a[1] + .06, 0, .012, 'metal')
            for t in (0, .5): c = [tuple(a[k] + (b[k] - a[k]) * w for k in (0, 1)) for w in (t, t + .5)]; p.tubo((*c[0], z0 - .06), (*c[1], z0 - .36), .010, 'metal', 4, tampas=False); p.tubo((*c[0], z0 - .36), (*c[1], z0 - .06), .010, 'metal', 4, tampas=False)
        if i in lados: lona(p, [(*a, .05), (*b, .05), (*b, z0 - .02), (*a, z0 - .02)], m1)
def guarda_sol(p, x, y, r=1.15, z=2.15, m1='lona', m2='lona2', n=8, pe=True):
    p.tubo((x, y, 0), (x, y, z + .34), .020, 'metal', 7)
    if pe: p.torno((x, y, 0), (0, 0, 1), [(.24, 0), (.24, .07), (.06, .12), (.03, .30)], 'plastico_cz', 12)
    for i in range(n):
        a, b = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; m = m1 if i % 2 else m2; q = lambda t, k, h: (x + r * k * math.cos(t), y + r * k * math.sin(t), h)
        lona(p, [q(a, 1, z), q(b, 1, z), q(b, .55, z + .20), q(a, .55, z + .20)], m); lona(p, [q(a, .55, z + .20), q(b, .55, z + .20), (x, y, z + .32)], m); lona(p, [q(a, 1.01, z - .13), q(b, 1.01, z - .13), q(b, 1, z), q(a, 1, z)], m)
        p.tubo(q(a, .98, z - .005), (x, y, z + .28), .006, 'metal', 3, tampas=False)
def mesa(p, x0, x1, y0, y1, h=.74, tampo='branco'):
    p.caixa(x0, x1, y0, y1, h - .04, h, tampo, .008)
    for x in (x0 + .06, x1 - .06):
        for y in (y0 + .06, y1 - .06): p.tubo((x, y, 0), (x, y, h - .04), .014, 'metal', 5)
def isopor(p, x, y, l=.62, w=.42, h=.40, z=0, tampa=True, gira=0):
    g = rot('Z', gira); c = (x, y, z); p.caixa(x - l / 2, x + l / 2, y - w / 2, y + w / 2, z, z + h, 'isopor', .02, gira=g, centro=c)
    if tampa: p.caixa(x - l / 2 - .015, x + l / 2 + .015, y - w / 2 - .015, y + w / 2 + .015, z + h - .01, z + h + .05, 'isopor', .015, gira=g, centro=c)
    else: p.caixa(x - l / 2 + .04, x + l / 2 - .04, y - w / 2 + .04, y + w / 2 - .04, z + h - .01, z + h + .004, 'gelo', gira=g, centro=c)
def lata(p, x, y, z, mat, r=.031, h=.155, n=8): p.torno((x, y, z), (0, 0, 1), [(r * .85, 0), (r, .012), (r, h - .02), (r * .8, h), (0, h - .004)], mat, n, mats=[mat, mat, mat, 'metal'])
def cartaz(p, cel, x, y, z, w, h, rumo=0, inclina=0, fundo=True):
    """o cartaz em pé virado pro `rumo` (graus), com o verso"""
    c, s = math.cos(math.radians(rumo)), math.sin(math.radians(rumo)); t = math.sin(math.radians(inclina)); P = lambda a, b, d=0: (x - s * a + c * (d - b * t), y + c * a + s * (d - b * t), z + b * math.cos(math.radians(inclina))); p.face([P(-w / 2, 0), P(w / 2, 0), P(w / 2, h), P(-w / 2, h)], 'pecas', cel=cel)
    if fundo: p.face([P(w / 2, 0, -.01), P(-w / 2, 0, -.01), P(-w / 2, h, -.01), P(w / 2, h, -.01)], 'plastico_cz')
def banqueta(p, x, y, mat='plastico_vm'): p.caixa(x - .15, x + .15, y - .15, y + .15, .41, .44, mat, .01); [p.tubo((x + a * .17, y + b * .17, 0), (x + a * .12, y + b * .12, .41), .018, mat, 5) for a in (-1, 1) for b in (-1, 1)]
def cadeira(p, x, y, rumo=0, mat='plastico_br'):
    """a cadeira de plástico de bar"""
    g = rot('Z', rumo); c = Vector((x, y, 0)); b = lambda *a, **k: p.caixa(*a, mat, gira=g, centro=c, **k); w = .22
    b(x - .21, x + .21, y - w, y + w, .42, .45, chanfro=.012); b(x - .245, x - .215, y - w, y + w, .56, .84, chanfro=.012)
    for s in (-1, 1): b(x - .24, x - .19, y + s * w - .02, y + s * w + .02, 0, .84); b(x + .17, x + .21, y + s * w - .02, y + s * w + .02, 0, .64); b(x - .22, x + .21, y + s * w - .025, y + s * w + .025, .62, .65)
def camisa(p, x, y, z, rumo, corpo='lona', manga='lona2', t=1.0):
    """a camisa no cabide: o corpo, as mangas, a gola"""
    c, s = math.cos(math.radians(rumo)), math.sin(math.radians(rumo)); P = lambda a, b, d=0: (x - s * a * t + c * d, y + c * a * t + s * d, z + b * t)
    for d, inv in ((.028, 1), (-.028, -1)):
        f = lambda pts, m: p.face([P(a, b, d if abs(a) < .2 else d * .4) for a, b in (pts if inv > 0 else pts[::-1])], m, liso=False)
        f([(-.235, -.70), (.235, -.70), (.225, -.22), (.20, -.04), (.09, 0), (0, -.055), (-.09, 0), (-.20, -.04), (-.225, -.22)], corpo)
        for k in (1, -1): q = [(k * .20, -.04), (k * .30, -.27), (k * .235, -.31), (k * .225, -.20)]; f(q if k < 0 else q[::-1], manga)
        q = [(-.235, -.40), (.235, -.40), (.232, -.31), (-.232, -.31)]; p.face([P(a, b, (d + inv * .003)) for a, b in (q if inv > 0 else q[::-1])], manga)
    p.tubo(P(0, -.02), P(0, .07), .005, 'metal', 4)
def cardeal(k): return ('lona', 'lona2') if k % 3 == 0 else ('lona2', 'lona') if k % 3 == 1 else ('lona', 'branco')

# ---- os ambulantes ----
def espetinho():
    p = Peca('espetinho'); R = random.Random(3); tenda(p, 2.6)
    # (a churrasqueira de chapa: a caixa, os pés, a brasa e os espetos deitados)
    p.caixa(.35, .75, -.75, .55, .68, .90, 'ferro', mats={'cima': 'brasa'}); [p.tubo((x, y, 0), (x, y, .70), .016, 'ferro', 5) for x in (.39, .71) for y in (-.70, .50)]; [p.caixa(x - .012, x + .012, -.77, .57, .90, .925, 'ferro') for x in (.36, .74)]
    for i in range(13):
        y = -.68 + i * .095; m = ('carne', 'carne', 'frango', 'queijo')[R.randrange(4)]; p.tubo((.30, y, .932), (.86, y, .932), .004, 'madeira', 3, tampas=False); [p.caixa(.40 + k * .062, .45 + k * .062, y - .022, y + .022, .918, .952, m, .008) for k in range(5)]
    mesa(p, -.55, -.05, -.85, .85, .78); isopor(p, -.95, .55, z=0); isopor(p, -.95, -.05, .5, .36, .34); p.caixa(-.42, -.16, -.60, -.30, .78, .92, 'plastico_vm', .02); p.torno((-.30, .10, .78), (0, 0, 1), [(.05, 0), (.05, .20), (.02, .24), (0, .25)], 'plastico_am', 9); p.torno((-.30, .26, .78), (0, 0, 1), [(.05, 0), (.05, .20), (.02, .24), (0, .25)], 'plastico_vm', 9); p.torno((-.30, .55, .78), (0, 0, 1), [(.14, 0), (.17, .10), (.16, .10), (.13, .03), (0, .03)], 'metal', 14)
    cartaz(p, 'card_espetinho', 1.31, -.86, 1.02, .70, .50); p.caixa(-1.05, -.75, -.95, -.65, 0, .32, 'saco', .06); banqueta(p, -.60, 1.05); p.altura = 1.2; p.pegadas = [ret(-1.2, -.95, .8, .95)]; return p
def cerveja():
    p = Peca('cerveja'); guarda_sol(p, -.10, 0, 1.25); R = random.Random(5)
    isopor(p, .30, -.38, .75, .50, .46, tampa=False); isopor(p, .30, .38, .75, .50, .46); isopor(p, -.45, .45, .62, .42, .38)
    for i in range(16): lata(p, .03 + (i % 8) * .078, -.52 + (i // 8) * .15 + R.random() * .05, .40 + R.random() * .03, ('lata_vm', 'lata_am', 'lata_az')[R.randrange(3)])
    for i in range(6): lata(p, .06 + i * .085, .38, .51, ('lata_vm', 'lata_am', 'lata_az')[i % 3]); p.torno((.06 + i * .085, .52, .51), (0, 0, 1), [(.032, 0), (.032, .15), (.012, .19), (.012, .21), (0, .21)], 'agua', 8)
    cartaz(p, 'card_bebida', .72, -.38, .02, .60, .43); banqueta(p, -.55, -.35, 'plastico_br'); p.altura = 1.2; p.pegadas = [ret(-.8, -.7, .75, .7)]; return p
def vendedor_isopor():
    """o isopor de alça de quem vende andando, largado no meio-fio, e as latas em cima"""
    p = Peca('isopor'); isopor(p, 0, 0, .50, .36, .36); p.cano([(0, -.19, .30), (-.05, -.25, .05), (-.05, .25, .05), (0, .19, .30)], .010, 'preto', 5); [lata(p, -.12 + i * .08, .02, .41, ('lata_vm', 'lata_am', 'lata_az')[i % 3]) for i in range(4)]; cartaz(p, 'card_bebida', .262, 0, .04, .34, .25, fundo=False); p.altura = .5; return p
def pipoca():
    """o carrinho de pipoca: a caixa de lata, a vitrine de vidro, o telhadinho e as rodas de bicicleta"""
    p = Peca('pipoca'); p.caixa(-.33, .33, -.55, .55, .52, .98, 'branco', .015); [p.caixa(-.335, .335, -.555, .555, z, z + .05, 'vermelho') for z in (.54, .90)]; p.caixa(-.36, .36, -.58, .58, .96, 1.0, 'metal', .006)
    for x in (-.31, .31): [p.tubo((x, y, 1.0), (x, y, 1.62), .012, 'metal', 5) for y in (-.53, .53)]
    _monte(p, 0, 0, 1.0, .27, .46, .26, 'pipoca_m'); [p.face(q, 'vidro_cl') for q in ([(.315, -.53, 1.0), (.315, .53, 1.0), (.315, .53, 1.60), (.315, -.53, 1.60)], [(-.31, -.535, 1.0), (.31, -.535, 1.0), (.31, -.535, 1.60), (-.31, -.535, 1.60)], [(.31, .535, 1.0), (-.31, .535, 1.0), (-.31, .535, 1.60), (.31, .535, 1.60)])]
    p.caixa(-.42, .42, -.66, .66, 1.62, 1.66, 'vermelho'); lona(p, [(.42, -.66, 1.66), (.42, .66, 1.66), (0, .66, 1.88), (0, -.66, 1.88)], 'lona'); lona(p, [(0, -.66, 1.88), (0, .66, 1.88), (-.42, .66, 1.66), (-.42, -.66, 1.66)], 'lona'); [p.face([(-.42, y, 1.66), (.42, y, 1.66), (0, y, 1.88)][::k], 'vermelho') for y, k in ((-.66, 1), (.66, -1))]; cartaz(p, 'pipoca', .345, 0, .66, .80, .20, fundo=False)
    for s in (-1, 1):
        p.torno((-.02, s * .62, .30), (0, s, 0), [(.27, -.015), (.30, 0), (.27, .015)], 'pneu', 20); [p.tubo((-.02 - .27 * math.cos(a), s * .62, .30 - .27 * math.sin(a)), (-.02 + .27 * math.cos(a), s * .62, .30 + .27 * math.sin(a)), .004, 'metal', 3, tampas=False) for a in [math.pi * k / 6 for k in range(6)]]
    p.tubo((-.02, -.64, .30), (-.02, .64, .30), .014, 'ferro', 6); [p.tubo((x, 0, .30), (x, 0, .53), .016, 'ferro', 5) for x in (-.02,)]; p.tubo((.28, -.40, 0), (.28, -.40, .53), .014, 'ferro', 5); p.tubo((.28, .40, 0), (.28, .40, .53), .014, 'ferro', 5); p.cano([(-.33, -.40, .90), (-.62, -.40, .96), (-.62, .40, .96), (-.33, .40, .90)], .015, 'metal', 6); p.altura = 1.8; return p
def _monte(p, x, y, z, rx, ry, h, mat, n=11):
    R = random.Random(9); ant = None; k = p.mat(mat)
    for r, a in ((1, 0), (.86, .45), (.55, .82), (0, 1)):
        an = [p.bm.verts.new((x + rx * r * math.cos(2 * math.pi * i / n) * R.uniform(.9, 1.05), y + ry * r * math.sin(2 * math.pi * i / n) * R.uniform(.9, 1.05), z + h * a * R.uniform(.9, 1.1))) for i in range(n)] if r else [p.bm.verts.new((x, y, z + h))]
        if ant:
            for i in range(n): f = p.bm.faces.new([ant[i], ant[(i + 1) % n], an[(i + 1) % n], an[i]] if r else [ant[i], ant[(i + 1) % n], an[0]]); f.material_index = k; f.smooth = True
        ant = an
def lanche():
    """o carrinho de cachorro-quente: o inox, a chapa, os potes, o guarda-sol"""
    p = Peca('lanche'); p.caixa(-.38, .38, -.80, .80, .40, .92, 'inox', .012); p.caixa(-.40, .52, -.82, .82, .92, .95, 'inox', .006); p.caixa(-.30, .12, -.70, .05, .95, .975, 'ferro'); [p.caixa(-.26 + (i % 2) * .16, -.14 + (i % 2) * .16, -.64 + (i // 2) * .16, -.52 + (i // 2) * .16, .975, 1.0, ('carne', 'pao')[i % 3 == 0], .01) for i in range(8)]
    p.face([(.50, -.80, .95), (.50, .80, .95), (.36, .80, 1.30), (.36, -.80, 1.30)], 'vidro_cl'); [p.torno((.08, .20 + i * .15, .95), (0, 0, 1), [(.045, 0), (.045, .16), (.015, .20), (0, .20)], m, 9) for i, m in enumerate(('plastico_vm', 'plastico_am', 'isopor'))]; p.caixa(-.32, -.02, .20, .72, .95, 1.10, 'pao', .04); cartaz(p, 'card_lanche', .392, 0, .43, .64, .46, fundo=False); guarda_sol(p, -.25, .15, 1.2, 2.2, pe=False)
    for s in (-1, 1): p.torno((-.15, s * .84, .24), (0, s, 0), [(.0, -.03), (.22, -.03), (.24, 0), (.22, .03), (0, .03)], 'pneu', 16)
    p.tubo((.30, -.6, 0), (.30, -.6, .42), .018, 'ferro', 5); p.tubo((.30, .6, 0), (.30, .6, .42), .018, 'ferro', 5); p.torno((-.62, -.55, 0), (0, 0, 1), [(.17, 0), (.18, .03), (.18, .38), (.12, .46), (.06, .48), (0, .48)], 'azul', 14); p.altura = 1.3; p.pegadas = [ret(-.8, -.85, .52, .85)]; return p
def camelo():
    """a barraca de camisa: a tenda, a arara cheia, o varal na frente e a mesa dos bonés"""
    p = Peca('camelo'); tenda(p, 3.0, lados=(2,)); R = random.Random(4)
    for i in range(5): camisa(p, 1.56, -1.24 + i * .62, 1.86, 0, *cardeal(i))
    for i in range(3): camisa(p, -.10 + i * .62, 1.56, 1.86, 90, *cardeal(i + 1)); camisa(p, -.10 + i * .62, -1.56, 1.86, -90, *cardeal(i + 2))
    for y in (-.75, .75): p.tubo((-.95, y, 0), (-.95, y, 1.65), .016, 'metal', 6); p.tubo((-1.15, y, .01), (-.75, y, .01), .014, 'metal', 5)
    p.tubo((-.95, -.8, 1.62), (-.95, .8, 1.62), .014, 'metal', 6); [camisa(p, -.95, -.68 + i * .12, 1.56, 90, *cardeal(i), t=.92) for i in range(12)]
    p.caixa(.15, .85, -1.0, .8, .0, .76, 'lona2'); p.caixa(.13, .87, -1.02, .82, .74, .77, 'branco')
    for i in range(10): x, y = .32 + (i % 2) * .34, -.86 + (i // 2) * .36; bone(p, x, y, .77, ('lona', 'lona2', 'preto', 'branco')[R.randrange(4)])
    cartaz(p, 'card_camisa', 1.60, 0, .30, .62, .44); p.altura = 1.2; p.pegadas = [ret(-1.15, -1.05, .9, .85)]; return p
def bone(p, x, y, z, mat): p.torno((x, y, z), (0, 0, 1), [(.095, 0), (.095, .05), (.07, .10), (0, .12)], mat, 10); p.caixa(x + .07, x + .17, y - .065, y + .065, z + .005, z + .018, mat, .005)
def varal_de_camisas():
    """o varal amarrado entre dois postes de ferro: camisa, bandeira"""
    p = Peca('varal_camisas'); [p.tubo((0, y, 0), (0, y, 2.15), .022, 'ferro', 6) for y in (-2.0, 2.0)]; p.tubo((0, -2, 2.05), (0, 2, 2.05), .006, 'preto', 4); [camisa(p, 0, -1.60 + i * .64, 1.97, 0, *cardeal(i)) for i in range(6)]; [p.caixa(-.2, .2, y - .2, y + .2, 0, .06, 'concreto', .02) for y in (-2.0, 2.0)]; p.altura = 2.0; p.pegadas = [ret(-.2, -2.2, .2, 2.2)]; return p
def caldo():
    """a kombi não vem: é a banca de caldo e pastel, o balcão de madeira com lona"""
    p = Peca('banca_caldo'); tenda(p, 2.4, lados=(1, 2)); p.caixa(.75, 1.10, -1.15, 1.15, 0, 1.0, 'madeira', mats={'cima': 'inox'}); [p.caixa(1.10, 1.108, -1.15 + i * .23, -1.14 + i * .23, .02, .98, 'escuro') for i in range(1, 10)]; cartaz(p, 'caldo', 1.112, 0, .55, 1.6, .26, fundo=False); p.torno((.92, .60, 1.0), (0, 0, 1), [(.16, 0), (.17, .02), (.17, .30), (.18, .31), (.03, .34), (0, .37)], 'metal', 16); p.torno((.92, .15, 1.0), (0, 0, 1), [(.13, 0), (.14, .24), (.02, .27), (0, .29)], 'metal', 16); p.caixa(.80, 1.02, -.90, -.40, 1.0, 1.20, 'vidro_cl'); [p.caixa(.83 + (i % 2) * .09, .90 + (i % 2) * .09, -.86 + (i // 2) * .11, -.77 + (i // 2) * .11, 1.0, 1.03, 'pao', .01) for i in range(8)]
    cartaz(p, 'card_lanche', 1.21, -.70, 1.62, .56, .40); p.torno((-.6, .6, 0), (0, 0, 1), [(.17, 0), (.18, .03), (.18, .38), (.12, .46), (0, .48)], 'azul', 14); isopor(p, -.6, -.4); p.altura = 1.3; p.pegadas = [ret(-.85, -1.15, 1.12, 1.15)]; return p

# ---- a entrada: revista, catraca, gradil ----
def tenda_revista():
    p = Peca('tenda_revista'); tenda(p, 3.0, 2.25, 3.1); q = 1.505; cartaz(p, 'revista_br', q, 0, 2.03, 1.0, .20, fundo=False); mesa(p, -.45, .15, .55, 1.35); p.caixa(-.30, .0, .75, 1.10, .74, .86, 'plastico_vm', .02)
    for y in (-.42, .42): p.caixa(-.22, .22, y - .05, y + .05, 0, 2.05, 'plastico_cz', .02); p.caixa(-.10, .10, y - .053, y + .053, 1.2, 1.5, 'preto')
    p.caixa(-.22, .22, -.47, .47, 2.05, 2.22, 'plastico_cz', .02); p.caixa(.222, .226, -.12, .12, 2.10, 2.17, 'giro_vm'); p.altura = 2.2; p.pegadas = [ret(-.25, -.5, .25, -.36), ret(-.25, .36, .25, .5), ret(-.45, .55, .15, 1.35)]; return p
def gradil(p=None, x=0, y=0):
    """a grade de contenção de 2 m: o quadro de cano, as barras, os pés"""
    so = p is None; p = p or Peca('gradil'); a, b = y - 1.0, y + 1.0; p.cano([(x, a, .16), (x, a, 1.02), (x, a + .08, 1.10), (x, b - .08, 1.10), (x, b, 1.02), (x, b, .16)], .021, 'galvanizado', 7); p.tubo((x, a, .20), (x, b, .20), .018, 'galvanizado', 6)
    for i in range(1, 17): yy = a + 2 * i / 17; p.tubo((x, yy, .20), (x, yy, 1.09), .008, 'galvanizado', 4, tampas=False)
    for yy in (a + .22, b - .22): p.cano([(x - .30, yy, .015), (x - .06, yy, .03), (x, yy, .18), (x + .06, yy, .03), (x + .30, yy, .015)], .014, 'galvanizado', 5)
    if so: p.altura = 1.1; p.pegadas = [ret(-.08, -1, .08, 1)]
    return p
def catraca():
    """a catraca de três braços, com o leitor em cima"""
    p = Peca('catraca'); p.caixa(-.45, .45, -.14, .14, 0, .98, 'inox', .03); p.caixa(-.40, .40, -.142, .142, .10, .30, 'preto'); p.caixa(-.47, .47, -.16, .16, .96, 1.0, 'preto', .02); p.caixa(.18, .34, -.06, .06, 1.0, 1.13, 'preto', .02); p.caixa(-.32, -.20, .14, .146, .82, .90, 'luz_vd'); p.torno((0, .14, .78), (0, 1, 0), [(.09, 0), (.09, .05), (.05, .09), (0, .09)], 'metal', 14)
    for k in range(3): a = 2 * math.pi * k / 3 + math.pi / 2; p.tubo((.03 * math.cos(a), .20, .78 + .03 * math.sin(a)), (.30 * math.cos(a), .20 + .34, .78 + .30 * math.sin(a) * .9), .019, 'cromo', 8)
    p.altura = 1.1; p.pegadas = [ret(-.47, -.16, .47, .16)]; return p
def catracas():
    """a entrada inteira: quatro catracas entre corrimãos, debaixo do pórtico"""
    p = Peca('catracas')
    for k in range(5):
        y = -1.9 + k * .95; p.caixa(-.45, .45, y - .13, y + .13, 0, .98, 'inox', .03); p.caixa(-.47, .47, y - .15, y + .15, .96, 1.0, 'preto', .02); p.caixa(.18, .32, y - .05, y + .05, 1.0, 1.12, 'preto', .015); p.caixa(.452, .456, y - .05, y + .05, .80, .88, 'luz_vd' if k else 'giro_vm')
        if k < 4:
            p.torno((0, y + .13, .78), (0, 1, 0), [(.09, 0), (.09, .05), (.05, .09), (0, .09)], 'metal', 12); [p.tubo((.03 * math.cos(a), y + .19, .78 + .03 * math.sin(a)), (.30 * math.cos(a), y + .60, .78 + .27 * math.sin(a)), .018, 'cromo', 7) for a in [2 * math.pi * j / 3 + math.pi / 2 for j in range(3)]]
        p.cano([(-.45, y, .90), (-1.5, y, .90), (-1.5, y, 0)], .020, 'metal', 6); p.cano([(.45, y, .90), (1.3, y, .90), (1.3, y, 0)], .020, 'metal', 6)
    for y in (-2.35, 2.35): p.caixa(-.10, .10, y - .10, y + .10, 0, 3.0, 'galvanizado', .01)
    p.caixa(-.14, .14, -2.45, 2.45, 2.55, 3.05, 'lona', .02); cartaz(p, 'entrada', .146, 0, 2.62, 1.95, .36, fundo=False); cartaz(p, 'entrada', -.146, 0, 2.62, 1.95, .36, rumo=180, fundo=False); p.altura = 3.0; p.pegadas = [ret(-1.5, -1.9 + k * .95 - .14, 1.3, -1.9 + k * .95 + .14) for k in range(5)]; return p
def bilheteria():
    """o contêiner de bilheteria: três guichês e a marquise"""
    p = Peca('bilheteria'); p.caixa(-1.2, 1.2, -3.0, 3.0, .12, 2.6, 'lona', .03); p.caixa(-1.25, 1.25, -3.05, 3.05, 2.58, 2.66, 'galvanizado', .02); [p.caixa(x - .1, x + .1, y - .1, y + .1, 0, .14, 'concreto') for x in (-1, 1) for y in (-2.7, 2.7)]
    for i in range(3): y = -1.9 + i * 1.9; p.caixa(1.19, 1.22, y - .52, y + .52, 1.02, 1.85, 'plastico_cz'); p.caixa(1.215, 1.226, y - .46, y + .46, 1.08, 1.80, 'vidro'); [p.tubo((1.25, y - .46 + j * .115, 1.06), (1.25, y - .46 + j * .115, 1.82), .008, 'ferro', 4, tampas=False) for j in range(9)]; p.caixa(1.20, 1.46, y - .50, y + .50, .97, 1.01, 'inox', .008)
    lona(p, [(2.0, -2.9, 2.28), (2.0, 2.9, 2.28), (1.2, 2.9, 2.52), (1.2, -2.9, 2.52)], 'lona2'); cartaz(p, 'bilheteria', 1.206, 0, 2.02, 2.0, .34, fundo=False); [p.caixa(x, x + .02, s * 3.0 - .006, s * 3.0 + .006, .2, 2.5, 'plastico_cz') for s in (-1, 1) for x in [-1 + .25 * i for i in range(9)]]; p.altura = 2.7; return p

# ---- o resto da rua fechada ----
def cone(p=None, x=0, y=0):
    so = p is None; p = p or Peca('cone'); p.caixa(x - .19, x + .19, y - .19, y + .19, 0, .035, 'preto', .012); p.torno((x, y, .035), (0, 0, 1), [(.14, 0), (.115, .17), (.085, .36), (.07, .47), (.035, .70), (0, .705)], 'laranja', 14, mats=['laranja', 'refletivo', 'laranja', 'refletivo', 'laranja']); p.altura = .7; return p
def cavalete():
    p = Peca('cavalete'); [p.tubo((s * .28, y, 0), (0, y, 1.0), .018, 'madeira', 4) for s in (-1, 1) for y in (-.55, .55)]
    for z in (.45, .80):
        for i in range(8): p.caixa(-.012, .012, -.70 + i * .175, -.70 + (i + 1) * .175, z, z + .17, 'laranja' if i % 2 else 'refletivo')
    p.altura = 1.0; return p
def barreira():
    """a barreira plástica de água, laranja e branca, encaixada de duas em duas"""
    p = Peca('barreira'); perfil = [(-.24, 0), (.24, 0), (.24, .16), (.10, .34), (.08, .80), (-.08, .80), (-.10, .34), (-.24, .16)]
    for i, m in ((0, 'laranja'), (1, 'refletivo')):
        a, b = (-1.02 + i * 1.03), (-1.02 + i * 1.03 + 1.0); P = lambda q, y: (q[0], y, q[1]); [p.face([P(perfil[j], a), P(perfil[j], b), P(perfil[(j + 1) % 8], b), P(perfil[(j + 1) % 8], a)][::-1], m) for j in range(8)]; p.face([P(q, a) for q in perfil], m); p.face([P(q, b) for q in perfil[::-1]], m); p.torno((0, (a + b) / 2, .80), (0, 0, 1), [(.05, 0), (.05, .02), (0, .02)], 'preto', 10)
    p.altura = .8; return p
def banheiro(n=1, nome='banheiro'):
    """o banheiro químico: a cabine de plástico, a porta com moldura, o teto claro, o respiro"""
    p = Peca(nome)
    for k in range(n):
        y = (k - (n - 1) / 2) * 1.18; c = 'plastico_az' if k % 3 != 1 else 'plastico_vd'; p.caixa(-.58, .58, y - .55, y + .55, .10, 2.12, c, .03); p.caixa(-.60, .60, y - .57, y + .57, 0, .12, 'plastico_cz', .01); p.caixa(-.60, .60, y - .57, y + .57, 2.08, 2.16, 'branco', .02); _monte(p, 0, y, 2.15, .52, .50, .14, 'branco', 12)
        p.caixa(.575, .592, y - .40, y + .40, .22, 1.98, 'branco'); p.caixa(.588, .606, y - .36, y + .36, .26, 1.94, c, .008); p.caixa(.605, .625, y + .24, y + .32, 1.02, 1.14, 'preto', .008); p.caixa(.605, .612, y + .23, y + .33, 1.18, 1.23, 'giro_vm' if k % 2 else 'luz_vd'); cartaz(p, 'banheiro', .609, y, 1.52, .52, .11, fundo=False); [p.caixa(.604, .611, y - .22, y + .22, .40 + i * .05, .42 + i * .05, 'preto') for i in range(4)]; p.tubo((-.42, y + .38, 2.1), (-.42, y + .38, 2.42), .045, 'branco', 8)
        for s in (-1, 1): [p.caixa(-.40 + i * .2, -.36 + i * .2, y + s * .55 - .012, y + s * .55 + .012, .25, 1.95, c) for i in range(5)]
    p.altura = 2.3; return p
def cacamba():
    """a caçamba de entulho de 5 m³ (2,65 × 1,72 × 1,30 m), cheia"""
    p = Peca('cacamba'); a, b, z = 1.32, .86, 1.30; A, B = .82, .80; R = random.Random(8); v = lambda x, y, h: (x, y, h); t = 'amarelo_g'
    for m, d in ((t, 0), ('ferrugem', -.03)):
        q = [v(A + d, -B - d, .12), v(A + d, B + d, .12), v(a + d, b + d, z), v(a + d, -b - d, z)]; q2 = [v(-A - d, B + d, .12), v(-A - d, -B - d, .12), v(-a - d, -b - d, z), v(-a - d, b + d, z)]; q3 = [v(A + d, B + d, .12), v(-A - d, B + d, .12), v(-a - d, b + d, z), v(a + d, b + d, z)]; q4 = [v(-A - d, -B - d, .12), v(A + d, -B - d, .12), v(a + d, -b - d, z), v(-a - d, -b - d, z)]
        [p.face(q_ if m == t else q_[::-1], m) for q_ in (q, q2, q3, q4)]
    p.face([v(-A, -B, .12), v(-A, B, .12), v(A, B, .12), v(A, -B, .12)], t)
    for s in (-1, 1): p.caixa(-a - .02, a + .02, s * b - .04, s * b + .04, z - .05, z + .04, t, .01); p.caixa(s * a - .04, s * a + .04, -b - .02, b + .02, z - .05, z + .04, t, .01); [p.caixa(x - .035, x + .035, s * (b - .02) - .03, s * (b - .02) + .03, .2, z - .04, t) for x in (-.55, 0, .55)]; [p.tubo((x, s * (b + .02), .85), (x, s * (b + .13), .85), .04, 'ferro', 8) for x in (-.72, .72)]
    p.face([(.75, b + .025, .50), (-.75, b + .025, .50), (-.75, b + .025, .70), (.75, b + .025, .70)], 'pecas', cel='entulho_tel'); p.face([(-.75, -b - .025, .50), (.75, -b - .025, .50), (.75, -b - .025, .70), (-.75, -b - .025, .70)], 'pecas', cel='entulho_tel')
    _monte(p, 0, 0, 1.02, 1.26, .80, .42, 'entulho', 14); [p.caixa(x, x + R.uniform(.14, .34), y, y + R.uniform(.09, .2), 1.26 + R.random() * .12, 1.36 + R.random() * .16, ('tijolo', 'concreto', 'madeira', 'tijolo')[R.randrange(4)], gira=rot('Z', R.uniform(0, 90)) @ rot('X', R.uniform(-25, 25))) for x, y in [(R.uniform(-.8, .6), R.uniform(-.5, .4)) for _ in range(16)]]; p.altura = 1.4; return p
def mesa_de_bar():
    p = Peca('mesa_bar'); p.caixa(-.35, .35, -.35, .35, .70, .73, 'plastico_t', .015); [p.tubo((a * .30, b * .30, 0), (a * .26, b * .26, .70), .022, 'plastico_t', 6) for a in (-1, 1) for b in (-1, 1)]; [cadeira(p, *q, mat='plastico_t') for q in ((-.62, .03, 0), (.64, -.05, 180), (.04, .66, -90))]; [p.torno((x, y, .73), (0, 0, 1), [(.036, 0), (.036, .16), (.014, .23), (.014, .27), (0, .27)], 'garrafa', 9) for x, y in ((-.05, .08), (.10, -.10))]; [p.torno((x, y, .73), (0, 0, 1), [(.026, 0), (.032, .10), (0, .085)], 'cerveja', 8) for x, y in ((-.20, .02), (.22, .05), (.02, .22))]; p.altura = .8; return p
def mesa_com_sol():
    """a mesa de plástico com o guarda-sol fincado no meio"""
    p = mesa_de_bar(); p.nome = 'mesa_sol'; guarda_sol(p, 0, 0, 1.2, 2.2, m1='lona2', m2='lona3', pe=False); return p
def espreguicadeira():
    """a espreguiçadeira de plástico, com o encosto levantado e a toalha"""
    p = Peca('espreguicadeira'); p.caixa(-.95, .35, -.32, .32, .28, .32, 'plastico_br', .01); p.face([(.33, -.32, .31), (.33, .32, .31), (.90, .32, .82), (.90, -.32, .82)], 'plastico_br'); p.face([(.33, .32, .29), (.33, -.32, .29), (.92, -.32, .80), (.92, .32, .80)], 'plastico_br'); [p.tubo((x, y, 0), (x, y, .30), .02, 'plastico_br', 5) for x in (-.85, .28) for y in (-.28, .28)]; lona(p, [(-.7, -.26, .33), (.30, -.26, .33), (.30, .26, .33), (-.7, .26, .33)], 'lona'); p.altura = .5; return p
def churrasqueira():
    """a churrasqueira de alvenaria com a coifa e a pia"""
    p = Peca('churrasqueira'); p.caixa(-.45, .45, -.6, .6, 0, .80, 'tijolo'); p.caixa(-.45, .45, -.6, -.45, .8, 1.6, 'tijolo'); p.caixa(-.45, .45, .45, .6, .8, 1.6, 'tijolo'); p.caixa(-.45, -.30, -.45, .45, .8, 1.6, 'tijolo'); p.caixa(-.28, .40, -.44, .44, .80, .86, 'brasa'); [p.tubo((-.25, y, 1.05), (.42, y, 1.05), .008, 'ferro', 3) for y in (-.3, -.15, 0, .15, .3)]; p.caixa(-.45, .45, -.6, .6, 1.6, 1.75, 'tijolo'); p.caixa(-.35, .20, -.35, .35, 1.75, 3.1, 'tijolo'); p.caixa(-.45, .45, .6, 2.4, .80, .88, 'concreto'); p.caixa(-.42, .40, .6, 2.36, 0, .80, 'branco'); p.caixa(-.2, .25, 1.2, 1.8, .85, .885, 'inox'); [p.caixa(-.1 + i * .1, -.03 + i * .1, -.2, .2, 1.06, 1.12, ('carne', 'frango')[i % 2], .01) for i in range(4)]; p.altura = 1.7; return p
def canoa():
    """a canoa de madeira puxada pra beira, com o remo"""
    p = Peca('canoa'); n = 9; S = []
    for i in range(n):
        t = i / (n - 1) * 2 - 1; w = .48 * (1 - abs(t) ** 2.6) + .015; z = .12 * abs(t) ** 2; S.append([(t * 2.3, -w, .46 + z), (t * 2.3, -w * .72, .10 + z), (t * 2.3, 0, .03 + z), (t * 2.3, w * .72, .10 + z), (t * 2.3, w, .46 + z)])
    for A, B in zip(S, S[1:]):
        for j in range(4): lona(p, [A[j], A[j + 1], B[j + 1], B[j]], 'lona' if j in (0, 3) else 'madeira')
    [p.caixa(x - .10, x + .10, -.44, .44, .36, .40, 'madeira') for x in (-.8, .5)]; p.tubo((-1.2, .1, .42), (1.0, -.2, .44), .02, 'madeira', 5); p.caixa(1.0, 1.4, -.28, -.14, .43, .45, 'madeira'); p.altura = .5; return p
def tabela():
    """a tabela de basquete de praça, no braço de ferro"""
    p = Peca('tabela'); p.cano([(0, 0, 0), (0, 0, 2.6), (.35, 0, 3.2), (1.1, 0, 3.4)], .06, 'galvanizado', 8); p.caixa(1.08, 1.12, -.90, .90, 2.90, 3.95, 'branco', .01); [p.caixa(1.12, 1.126, *q, 'vermelho') for q in ((-.30, .30, 3.05, 3.09), (-.30, .30, 3.46, 3.50), (-.30, -.26, 3.05, 3.50), (.26, .30, 3.05, 3.50))]
    p.cano([(1.12 + .225 * (1 - math.cos(a)), .225 * math.sin(a), 3.05) for a in [2 * math.pi * k / 14 for k in range(15)]], .012, 'laranja', 5); p.altura = 3.0; p.pegadas = [ret(-.1, -.1, .1, .1)]; return p
def caixa_de_som():
    p = Peca('caixa_som'); [(p.caixa(-.28, .28, -.33, .33, z, z + .62, 'preto', .02), p.torno((.283, 0, z + .24), (1, 0, 0), [(.21, 0), (.20, .012), (.07, -.0), (.05, .02), (0, .03)], 'plastico_cz', 18, mats=['plastico_cz', 'plastico', 'plastico', 'metal']), p.caixa(.28, .29, -.18, .18, z + .48, z + .56, 'plastico_cz', .004)) for z in (0, .63)]; p.altura = 1.25; return p
def torre_de_luz():
    """a torre de iluminação de obra: o reboque com gerador, o mastro e quatro refletores"""
    p = Peca('torre_luz'); p.caixa(-.9, .7, -.55, .55, .45, 1.35, 'amarelo_g', .04); [p.caixa(-.7 + i * .12, -.64 + i * .12, s * .552 - .006, s * .552 + .006, .65, 1.1, 'preto') for i in range(6) for s in (-1, 1)]; [p.torno((-.1, s * .72, .30), (0, s, 0), [(0, -.08), (.28, -.08), (.30, 0), (.28, .08), (0, .08)], 'pneu', 16) for s in (-1, 1)]; p.tubo((.7, 0, .5), (1.5, 0, .45), .035, 'ferro', 6); p.tubo((.35, 0, 1.3), (.35, 0, 4.0), .07, 'galvanizado', 8); p.tubo((.35, 0, 4.0), (.35, 0, 6.6), .045, 'galvanizado', 8); p.tubo((.35, -.8, 6.6), (.35, .8, 6.6), .03, 'galvanizado', 6)
    for y in (-.62, -.21, .21, .62): p.caixa(.36, .50, y - .17, y + .17, 6.62, 6.90, 'preto', .02, gira=rot('Y', 25), centro=(.35, y, 6.6)); q = p.caixa(.50, .505, y - .15, y + .15, 6.64, 6.88, 'refletor', gira=rot('Y', 25), centro=(.35, y, 6.6))
    [p.tubo((x, y * .5, .45), (x, y * 1.0, .02), .03, 'ferro', 5) for x in (-.8, .6) for y in (-1, 1)]; p.altura = 1.5; return p
TODAS = dict(espetinho=espetinho, cerveja=cerveja, isopor=vendedor_isopor, pipoca=pipoca, lanche=lanche, camelo=camelo, varal_camisas=varal_de_camisas, banca_caldo=caldo, tenda_revista=tenda_revista, gradil=gradil, catraca=catraca, catracas=catracas, bilheteria=bilheteria, cone=cone, cavalete=cavalete, barreira=barreira,
             banheiro=banheiro, banheiros=lambda: banheiro(4, 'banheiros'), cacamba=cacamba, mesa_bar=mesa_de_bar, caixa_som=caixa_de_som, torre_luz=torre_de_luz, mesa_sol=mesa_com_sol, canoa=canoa, tabela=tabela, espreguicadeira=espreguicadeira, churrasqueira=churrasqueira)

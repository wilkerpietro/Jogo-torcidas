"""
OS ADEREÇOS DE TORCIDA (25/12/2026): a bateria, as bandeiras, a faixa, o sinalizador, o guarda-chuva. `lona` e `lona2` são as duas cores da torcida.
O material `estampa` leva a imagem que quem usa der (a faixa de verdade, img/faixas): no jogo, `Pecas.peca('faixa', { imagem })`.
"""
import math, random
from oficina import Peca
from veiculos import rot, ret
from porta import lona, gradil
from mathutils import Vector

def tambor(p, c, eixo, r, h, casco='lona', aro='lona2', n=20, tarraxas=8, pele='pele'):
    """o casco, os dois aros, as peles e as tarraxas de ferro"""
    c = Vector(c); t = Vector(eixo).normalized(); x = t.orthogonal().normalized(); y = t.cross(x)
    p.torno(c, t, [(0, .012), (r * .97, .012), (r * 1.03, 0), (r * 1.05, .02), (r * 1.05, .045), (r, .05), (r, h - .05), (r * 1.05, h - .045), (r * 1.05, h - .02), (r * 1.03, h), (r * .97, h - .012), (0, h - .012)], casco, n, mats=[pele, aro, aro, aro, aro, casco, aro, aro, aro, aro, pele])
    for i in range(tarraxas): a = 2 * math.pi * (i + .5) / tarraxas; d = (x * math.cos(a) + y * math.sin(a)) * r * 1.075; p.tubo(c + d + t * .03, c + d + t * (h - .03), .006, 'cromo', 4, tampas=False); p.tubo(c + d * .985 + t * (h * .5 - .03), c + d * .985 + t * (h * .5 + .03), .012, 'cromo', 5)
def baqueta(p, a, b, maca=False): p.tubo(a, b, .010, 'madeira', 5); maca and p.torno(b, Vector(b) - Vector(a), [(0, -.03), (.035, -.015), (.042, .02), (.03, .05), (0, .06)], 'feltro', 9)
def surdo(): p = Peca('surdo'); tambor(p, (0, 0, 0), (0, 0, 1), .28, .55, n=24, tarraxas=10); baqueta(p, (-.10, -.16, .56), (.16, .08, .575), True); p.altura = .55; return p
def caixa(): p = Peca('caixa'); tambor(p, (0, 0, 0), (0, 0, 1), .175, .15, casco='inox', aro='cromo'); [baqueta(p, (-.12, -.05 + k * .1, .16), (.16, .02 - k * .05, .165)) for k in (0, 1)]; p.altura = .16; return p
def repique(): p = Peca('repique'); tambor(p, (0, 0, 0), (0, 0, 1), .15, .30, casco='inox', aro='cromo'); p.altura = .3; return p
def bateria():
    """a bateria largada no chão antes do jogo: três surdos, a caixa, o repique, os pratos"""
    p = Peca('bateria'); tambor(p, (0, -.75, 0), (0, 0, 1), .30, .58, n=24, tarraxas=10); tambor(p, (.10, .0, 0), (0, 0, 1), .27, .52, n=24, tarraxas=10); tambor(p, (-.30, .72, .26), (.25, 1, .0), .255, .48, 'lona2', 'lona', n=24, tarraxas=10); tambor(p, (.62, -.52, 0), (0, 0, 1), .175, .15, 'inox', 'cromo'); tambor(p, (.66, .30, 0), (0, 0, 1), .15, .30, 'inox', 'cromo')
    baqueta(p, (-.10, -.92, .59), (.12, -.66, .605), True); baqueta(p, (.02, -.14, .53), (.22, .10, .545), True); [baqueta(p, (.52, -.60 + k * .1, .16), (.80, -.50 - k * .05, .165)) for k in (0, 1)]
    for k in (0, 1): p.torno((.98, -.05 + k * .34, .004), (0, 0, 1), [(.16, 0), (.10, .012), (.05, .02), (.03, .05), (0, .055)], 'dourado', 18)
    p.altura = .58; return p
def pano_solto(p, haste, larg, alt, cel_mat, ondas=1.6, fundo=.16, nu=9, nv=5, inv=False):
    """o pano preso na haste por um lado, com a ondulação do vento: `haste(t)` dá o ponto preso"""
    def P(u, v): a = Vector(haste(v)); return a + Vector((larg * u * (1 - .05 * v), fundo * u * math.sin(ondas * 2 * math.pi * u + v * 1.7), -.10 * larg * u * u - .02 * math.sin(6 * u)))
    for i in range(nu):
        for j in range(nv):
            q = [(i, j + 1), (i + 1, j + 1), (i + 1, j), (i, j)]; pts = [P(a / nu, b / nv) for a, b in q]; m = cel_mat if isinstance(cel_mat, str) else cel_mat(i / nu, j / nv); uv = [(a / nu, 1 - b / nv) for a, b in q]
            n = (pts[1] - pts[0]).cross(pts[3] - pts[0]).normalized() * .004; p.face(pts, m, uvs=uv, liso=True); p.face([k - n for k in pts[::-1]], m, uvs=uv[::-1], liso=True)
def bambu(p, a, b, r=.022):
    """o bambu com os nós"""
    a, b = Vector(a), Vector(b); n = max(3, round((b - a).length / .38)); [p.tubo(a + (b - a) * i / n, a + (b - a) * (i + .97) / n, r * (1 - .35 * i / n), 'bambu', 6, tampas=False) for i in range(n)]; [p.torno(a + (b - a) * (i + .97) / n, b - a, [(r * (1 - .35 * i / n), -.012), (r * 1.22 * (1 - .35 * i / n), 0), (r * (1 - .35 * i / n), .012)], 'bambu_no', 6) for i in range(n - 1)]
def listras(k): return lambda u, v: 'lona' if int(v * k + 1e-6) % 2 == 0 else 'lona2'
def bandeira():
    """a bandeira de bambu, de 2 × 1,5 m, fincada na mureta"""
    p = Peca('bandeira'); bambu(p, (0, 0, 0), (0, 0, 3.6)); pano_solto(p, lambda v: (0, 0, 3.55 - 1.5 * v), 2.0, 1.5, listras(5)); p.altura = .3; p.pegadas = [ret(-.05, -.05, .05, .05)]; return p
def bandeira_estampa(): p = Peca('bandeira_estampa'); bambu(p, (0, 0, 0), (0, 0, 3.6)); pano_solto(p, lambda v: (0, 0, 3.55 - 1.6 * v), 1.6, 1.6, 'estampa', nu=10); p.altura = .3; p.pegadas = [ret(-.05, -.05, .05, .05)]; return p
def bandeirao():
    """o bandeirão de bambu, 6 m de vara e pano de 4 × 4"""
    p = Peca('bandeirao'); bambu(p, (0, 0, 0), (0, 0, 6.0), .028); pano_solto(p, lambda v: (0, 0, 5.95 - 4.0 * v), 4.0, 4.0, 'estampa', fundo=.34, nu=14, nv=8); p.altura = .3; p.pegadas = [ret(-.05, -.05, .05, .05)]; return p
def bambus_enrolados():
    """o feixe de bandeiras enroladas, deitado no chão"""
    p = Peca('bambus'); R = random.Random(2)
    for i in range(7): y, z = (i % 4) * .13 - .2 + (i // 4) * .06, .05 + (i // 4) * .11; a, b = (-1.9 + R.random() * .2, y, z), (1.9 + R.random() * .3, y + R.uniform(-.05, .05), z); bambu(p, a, b, .020); x0 = .2 + R.random() * .3; p.torno((x0, y, z), (1, 0, 0), [(.02, 0), (.055, .06), (.062, .5), (.055, 1.1), (.022, 1.25)], 'lona' if i % 2 else 'lona2', 8); [p.torno((x0 + .25 + k * .4, y, z), (1, 0, 0), [(.066, 0), (.066, .03)], 'preto', 8) for k in (0, 1)]
    p.altura = .2; return p
def faixa(p=None, x=.03, z1=1.06, w=6.0, h=.75):
    """a faixa de 6 × 0,75 m com a estampa da torcida, amarrada, com a barriga entre os nós"""
    so = p is None; p = p or Peca('faixa'); n = 18; f = lambda u, v: (x + .035 * math.sin(u * 6 * math.pi) * (.3 + v), -w / 2 + w * u, z1 - .045 * abs(math.sin(u * 6 * math.pi)) * (1 - v) - h * v)
    for i in range(n):
        for j in range(2):
            q = [(i, j + 1), (i + 1, j + 1), (i + 1, j), (i, j)]; pts = [f(a / n, b / 2) for a, b in q]; uv = [(a / n, 1 - b / 2) for a, b in q]; p.face(pts, 'estampa', uvs=uv, liso=True); p.face([(a - .008, b, c) for a, b, c in pts[::-1]], 'lona2', liso=True)
    for i in range(7): a = f(i / 6, 0); p.tubo(a, (a[0] - .05, a[1], a[2] + .05), .005, 'branco', 3, tampas=False)
    if so: p.altura = 1.1; p.pegadas = [ret(-.1, -w / 2, .1, w / 2)]
    return p
def faixa_no_gradil():
    """três módulos de gradil com a faixa amarrada"""
    p = Peca('faixa_gradil'); [gradil(p, 0, y) for y in (-2.02, 0, 2.02)]; faixa(p, .055, 1.08); p.altura = 1.1; p.pegadas = [ret(-.12, -3.05, .12, 3.05)]; return p
def sinalizador():
    """o sinalizador aceso: o tubo, a ponta em brasa e a chama (a fumaça é do jogo)"""
    p = Peca('sinalizador'); p.torno((0, 0, 0), (0, 0, 1), [(0, 0), (.018, 0), (.018, .10), (.0155, .105), (.0155, .24), (0, .24)], 'lona', 10, mats=['preto', 'preto', 'preto', 'lona', 'preto']); p.torno((0, 0, .24), (0, 0, 1), [(.013, 0), (.024, .03), (.018, .08), (0, .17)], 'chama', 9); p.torno((0, 0, .24), (0, 0, 1), [(.007, 0), (.012, .03), (0, .09)], 'luz_br', 7); p.altura = .3; return p
def guarda_chuva():
    """o guarda-chuva da torcida, aberto, com os gomos nas duas cores"""
    p = Peca('guarda_chuva'); n, r, z = 8, .62, .95; p.tubo((0, 0, .08), (0, 0, z + .14), .008, 'cromo', 6); p.cano([(0, 0, .12), (0, 0, .02), (.03, 0, -.02), (.065, 0, 0), (.07, 0, .04)], .012, 'madeira', 7); q = lambda a, k, h: (r * k * math.cos(a), r * k * math.sin(a), z + h)
    for i in range(n):
        a, b, m = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n, 2 * math.pi * (i + .5) / n; c = 'lona' if i % 2 else 'lona2'; lona(p, [q(a, 1, -.16), q(m, .94, -.13), q(b, 1, -.16), q(b, .62, .02), q(a, .62, .02)], c); lona(p, [q(a, .62, .02), q(b, .62, .02), (0, 0, z + .09)], c); p.tubo(q(a, .985, -.165), q(a, .62, .012), .003, 'cromo', 3, tampas=False); p.tubo(q(a, .62, .01), (0, 0, z - .28), .003, 'cromo', 3, tampas=False)
    p.altura = .2; return p
def megafone(): p = Peca('megafone'); p.torno((0, 0, .14), (1, 0, 0), [(.045, -.06), (.05, 0), (.055, .10), (.075, .20), (.14, .32), (.135, .315), (.03, .16), (0, .16)], 'branco', 16, mats=['lona', 'lona', 'branco', 'branco', 'branco', 'plastico', 'plastico']); p.caixa(.02, .06, -.015, .015, .0, .10, 'plastico', .008); p.altura = .25; return p
def trofeu(): p = Peca('trofeu'); p.caixa(-.09, .09, -.09, .09, 0, .07, 'preto', .008); p.torno((0, 0, .07), (0, 0, 1), [(.05, 0), (.02, .04), (.016, .12), (.05, .17), (.095, .27), (.105, .36), (.09, .355), (0, .25)], 'dourado', 18); [p.cano([(0, s * .095, .41), (0, s * .15, .40), (0, s * .15, .32), (0, s * .08, .29)], .009, 'dourado', 6) for s in (-1, 1)]; p.altura = .45; return p
TODAS = dict(surdo=surdo, caixa=caixa, repique=repique, bateria=bateria, bandeira=bandeira, bandeira_estampa=bandeira_estampa, bandeirao=bandeirao, bambus=bambus_enrolados, faixa=faixa, faixa_gradil=faixa_no_gradil, sinalizador=sinalizador, guarda_chuva=guarda_chuva, megafone=megafone, trofeu=trofeu)

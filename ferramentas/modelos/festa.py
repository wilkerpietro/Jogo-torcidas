"""
A FESTA DE ANIVERSÁRIO DA TORCIDA (28/12/2026): o show na arena, peça por peça, no tamanho da planta da cena `festa` (dados/cenas.js).
A frente olha pro +x. As faixas, os telões e as placas com o nome da torcida NÃO estão aqui: o festa3d.js pinta na hora e encosta nos
quadros daqui. As alturas em que o boneco anda são da cena: o palco 1,8 m, o tablado da bateria 2,2 m, o deque do camarote 3 m.
"""
import math, random
from oficina import Peca, CELULAS
from veiculos import rot, ret
from porta import lona, cartaz, isopor, lata, mesa
from mathutils import Vector

# ---- o que se repete ----
def trelica(p, a, b, l=.4, mat='galvanizado', passo=None):
    """a treliça quadrada de alumínio: os quatro banzos e a diagonal em ziguezague de cada face"""
    a, b = Vector(a), Vector(b); d = b - a; c = d.length; d.normalize(); x = (d.cross(Vector((0, 0, 1))) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized(); y = d.cross(x); h = l / 2
    q = [a + x * i * h + y * j * h for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; n = max(1, round(c / (passo or l * 1.25)))
    for k in range(4):
        p.tubo(q[k], q[k] + d * c, .025, mat, 5, tampas=False); r = q[(k + 1) % 4]
        for i in range(n): u, v = (q[k], r) if (i + k) % 2 else (r, q[k]); p.tubo(u + d * (c * i / n), v + d * (c * (i + 1) / n), .012, mat, 3, tampas=False)
    for t in (0, c):
        for k in range(4): p.tubo(q[k] + d * t, q[(k + 1) % 4] + d * t, .018, mat, 3, tampas=False)
def _sapata(p, x, y, l=.9): p.caixa(x - l / 2, x + l / 2, y - l / 2, y + l / 2, 0, .06, 'ferro', .01); p.caixa(x - .28, x + .28, y - .28, y + .28, .06, .28, 'galvanizado', .02)
def _canhao(p, x, y, z, gira=0, mat='preto'):
    """o refletor PAR pendurado na treliça, com o garfo e a lente"""
    g = math.radians(gira); d = (math.sin(g), 0, -math.cos(g)); p.caixa(x - .02, x + .02, y - .15, y + .15, z - .05, z - .02, mat); [p.caixa(x - .015, x + .015, y + s * .15 - .01, y + s * .15 + .01, z - .30, z - .03, mat) for s in (-1, 1)]
    p.torno((x, y, z - .14), d, [(0, -.02), (.09, 0), (.12, .10), (.13, .30), (.11, .30), (0, .27)], mat, 9, mats=[mat] * 4 + ['luz_am' if gira % 2 else 'luz_br'])
def _som(p, x, y, z, w, h, d, inclina=0, cone=2):
    """a caixa de som de show: a madeira preta, a tela da frente, os falantes e as alças"""
    g = rot('Y', inclina); c = Vector((x, y, z + h / 2)); p.caixa(x - d / 2, x + d / 2, y - w / 2, y + w / 2, z, z + h, 'preto', .015, gira=g, centro=c)
    p.caixa(x + d / 2 - .005, x + d / 2 + .008, y - w / 2 + .04, y + w / 2 - .04, z + .04, z + h - .04, 'plastico_cz', gira=g, centro=c); r = min(h * .42, w / cone * .42)
    for k in range(cone): q = c + g @ Vector((d / 2 + .009, (k - (cone - 1) / 2) * w / cone, 0)); p.torno(q, g @ Vector((1, 0, 0)), [(r, 0), (r * .92, .012), (r * .35, .002), (r * .25, .014), (0, .02)], 'plastico', 12)
def _balao(p, c, r, mat): c = Vector(c); p.torno(c, (0, .15, 1), [(0, -r * 1.12), (r * .62, -r * .74), (r, 0), (r * .70, r * .70), (0, r)], mat, 7)
def arco(p, pts, R, r=.17, cores=('lona', 'lona2', 'lona', 'branco')):
    """o arco de balões: quatro em volta de cada ponto do caminho, as cores em espiral"""
    P = [Vector(q) for q in pts]; L = [0]
    for a, b in zip(P, P[1:]): L.append(L[-1] + (b - a).length)
    n = round(L[-1] / (r * 1.45)); j = 0
    for i in range(n + 1):
        s = L[-1] * i / n
        while j < len(P) - 2 and s > L[j + 1]: j += 1
        d = (P[j + 1] - P[j]).normalized(); c = P[j] + d * (s - L[j]); x = Vector((1, 0, 0)); y = d.cross(x).normalized()
        for k in range(4): a = math.pi / 2 * k + i * .55; t = r * R.uniform(.82, 1.12); _balao(p, c + (x * math.cos(a) + y * math.sin(a)) * r * .95, t, cores[(k + i // 2) % len(cores)] if len(cores) > 2 else cores[k % 2])
def _garrafa(p, x, y, z, mat='garrafa'): p.torno((x, y, z), (0, 0, 1), [(.034, 0), (.034, .15), (.013, .21), (.013, .26), (0, .26)], mat, 7)
def balde(p, x, y, z):
    p.torno((x, y, z), (0, 0, 1), [(.11, 0), (.14, .22), (.15, .22), (.13, .19), (0, .18)], 'inox', 12, mats=['inox', 'inox', 'inox', 'gelo']); [p.torno((x + .06 * math.cos(a), y + .06 * math.sin(a), z + .15), (.2 * math.cos(a), .2 * math.sin(a), 1), [(.032, 0), (.032, .08), (.013, .14), (.013, .19), (0, .19)], 'garrafa', 7) for a in (.4, 2.5, 4.6)]
def _bistro(p, x, y, z=0):
    p.torno((x, y, z), (0, 0, 1), [(.27, 0), (.27, .015), (.05, .04), (.032, .06), (.032, 1.02), (.33, 1.03), (.34, 1.05), (.33, 1.07), (0, 1.07)], 'inox', 16, mats=['ferro'] * 2 + ['inox'] * 3 + ['branco'] * 3); balde(p, x, y, z + 1.07); [p.torno((x + a, y + b, z + 1.07), (0, 0, 1), [(.026, 0), (.034, .11), (.028, .11), (0, .09)], 'cerveja', 8) for a, b in ((.22, .08), (-.17, .17), (.02, -.24))]

# ---- o palco ----
def bateria(p, x, y, z):
    """a bateria do show: o bumbo, os tons, o surdo, a caixa, o chimbal e os pratos nos pedestais"""
    def tambor(c, eixo, r, h, n=16): c = Vector(c); e = Vector(eixo).normalized(); p.torno(c, e, [(r * 1.03, 0), (r * 1.03, .03), (r, .03), (r, h - .03), (r * 1.03, h - .03), (r * 1.03, h), (r * .97, h), (0, h - .008)], 'lona', n, mats=['inox', 'inox', 'lona', 'inox', 'inox', 'inox', 'pele']); p.torno(c, -e, [(r * 1.03, 0), (0, .001)], 'pele', n)
    tambor((x - .05, y, z + .31), (1, 0, 0), .30, .42, 20); [tambor((x + .08, y + s * .20, z + .66), (-.35, 0, 1), .15, .20) for s in (-1, 1)]; tambor((x - .42, y - .52, z + .22), (0, 0, 1), .21, .38); tambor((x - .48, y + .42, z + .55), (-.1, 0, 1), .18, .14)
    for a, b, h, r in ((x + .10, y + .72, 1.10, .24), (x + .02, y - .78, 1.15, .26), (x - .40, y + .82, .85, .18)): p.tubo((a, b, z + .12), (a, b, z + h), .012, 'inox', 5); [p.tubo((a, b, z + .30), (a + .24 * math.cos(q), b + .24 * math.sin(q), z), .010, 'inox', 4) for q in (.4, 2.5, 4.6)]; p.torno((a, b, z + h), (-.18, 0, 1), [(0, -.012), (r, -.022), (r, -.018), (.05, .004), (.03, .022), (0, .024)], 'dourado', 18)
    p.torno((x - .85, y, z), (0, 0, 1), [(.03, 0), (.03, .46), (.17, .47), (.18, .54), (0, .56)], 'preto', 12, mats=['inox', 'preto', 'preto', 'preto'])
def _pedestal(p, x, y, z, h=1.45): p.torno((x, y, z), (0, 0, 1), [(.16, 0), (.16, .02), (.02, .035), (.012, .05), (.012, h - .12), (0, h - .12)], 'preto', 10); p.tubo((x, y, z + h - .13), (x - .12, y, z + h), .010, 'preto', 5); p.tubo((x - .11, y, z + h - .01), (x - .20, y, z + h + .05), .018, 'preto', 7, r2=.022); p.torno((x - .20, y, z + h + .05), (-.85, 0, .5), [(.024, 0), (.031, .025), (.024, .055), (0, .065)], 'metal', 8)
def _ampli(p, x, y, z): p.caixa(x - .18, x + .18, y - .38, y + .38, z, z + .76, 'preto', .02); p.caixa(x + .178, x + .19, y - .34, y + .34, z + .04, z + .70, 'plastico_cz'); p.caixa(x - .15, x + .15, y - .36, y + .36, z + .77, z + 1.02, 'preto', .02); p.caixa(x + .148, x + .158, y - .33, y + .33, z + .80, z + .87, 'inox'); [p.torno((x + .158, y - .26 + i * .075, z + .835), (1, 0, 0), [(.016, 0), (.014, .02), (0, .02)], 'preto', 6) for i in range(8)]
def palco_show(L=13.33, P=6.67, H=1.8, T=10.0):
    """o palco de 13,3 × 6,7 m: o praticável com a saia, o piso em placas, o grid de treliça, o quadro do telão, as caixas e os instrumentos"""
    p = Peca('palco_show'); a, b = P / 2, L / 2; R = random.Random(7); p.caixa(-a, a, -b, b, 0, H - .04, 'preto'); n = round(L / .30)
    for i in range(n): y = -b + (i + .5) * L / n; p.torno((a + .012, y, .02), (0, 0, 1), [(.075, 0), (.06, H - .12), (0, H - .12)], 'saco', 5)
    nx, ny = 5, 6                                             # (o piso: placas de compensado naval, com a junta)
    for i in range(nx):
        for j in range(ny): x0, y0 = -a + P * i / nx, -b + L * j / ny; p.caixa(x0 + .012, x0 + P / nx - .012, y0 + .012, y0 + L / ny - .012, H - .04, H, ('piso_palco', 'piso_palco2')[(i + j) % 2])
    p.caixa(a - .02, a + .05, -b, b, H - .10, H + .015, 'inox', .01)
    p.caixa(-2.7, .3, -2.0, 2.0, H, H + .40, 'saco', .01); p.caixa(-2.68, .28, -1.98, 1.98, H + .385, H + .402, 'pano_velho'); p.caixa(.29, .32, -2.0, 2.0, H + .30, H + .40, 'inox'); bateria(p, -.75, 0, H + .40)
    for y in (-3.9, -2.9, 2.9, 3.9): _ampli(p, -2.35, y, H)
    # (a mesa do DJ: os dois toca-discos, o mixer e o notebook)
    p.caixa(1.15, 1.85, -1.2, 1.2, H, H + .96, 'preto', .02); p.caixa(1.10, 1.90, -1.25, 1.25, H + .96, H + 1.0, 'plastico_cz', .01); p.caixa(1.852, 1.862, -1.12, 1.12, H + .10, H + .88, 'lona')
    for s in (-1, 1): p.caixa(1.28, 1.72, s * .66 - .22, s * .66 + .22, H + 1.0, H + 1.07, 'metal', .01); p.torno((1.50, s * .66, H + 1.07), (0, 0, 1), [(.16, 0), (.16, .02), (0, .022)], 'preto', 18); p.torno((1.50, s * .66, H + 1.092), (0, 0, 1), [(.05, 0), (0, .001)], 'luz_br', 10)
    p.caixa(1.30, 1.70, -.18, .18, H + 1.0, H + 1.08, 'ferro', .01); [p.caixa(1.36 + i * .08, 1.38 + i * .08, -.13 + j * .085, -.11 + j * .085, H + 1.08, H + 1.10, 'inox') for i in range(4) for j in range(4)]
    for y in (-1.6, 0, 1.6): _pedestal(p, 2.95, y, H)
    for y in (-3.4, -1.1, 1.1, 3.4): p.caixa(2.62, 3.02, y - .30, y + .30, H, H + .34, 'preto', .02, gira=rot('Y', -28)); p.caixa(2.60, 2.62, y - .25, y + .25, H + .08, H + .30, 'plastico_cz', gira=rot('Y', -28))
    for y0, y1 in ((-1.6, -3.9), (0, -1.0), (1.6, 3.9), (-3.4, -4.4), (3.4, 4.6)): x = 2.85; pts = [(x + (-2.2 - x) * t + .22 * math.sin(6 * t + y0), y0 + (y1 - y0) * t + .15 * math.sin(9 * t), H + .012) for t in [i / 9 for i in range(10)]]; pts = [q for q in pts if q[0] > .4 or abs(q[1]) > 2.1]; len(pts) > 1 and p.cano(pts, .011, 'preto', 4)
    # (o grid: as quatro torres, o quadro de cima, as três travessas, os canhões de luz parados)
    X, Y = a - .30, b - .35
    for x in (-X, X):
        for y in (-Y, Y): _sapata(p, x, y); trelica(p, (x, y, .2), (x, y, T), .42); p.caixa(x - .30, x + .30, y - .30, y + .30, T - .35, T + .30, 'galvanizado', .02)
        trelica(p, (x, -Y - 1.5, T), (x, Y + 1.5, T), .42)
    for y in (-Y, -2.1, 2.1, Y): trelica(p, (-X, y, T), (X, y, T), .34)
    [_canhao(p, X + .02, -5.4 + i * 1.2, T - .20, 22 - 45 * (i % 2)) for i in range(10)]; [_canhao(p, x, y, T - .16, 0) for x in (-1.2, .9) for y in (-4.2, -2.1, 2.1, 4.2)]
    # (o quadro do telão do fundo: 10,66 × 6,2 m)
    tw, th = L * .8 / 2 + .2, 6.6; p.caixa(-a + .25, -a + .74, -tw, tw, H, H + th, 'preto', .02); [p.caixa(-a + .10, -a + .25, y - .05, y + .05, H, H + th, 'galvanizado') for y in (-4, -2, 0, 2, 4)]
    # (as caixas: o line array pendurado dos dois lados, os graves no chão, os front fill)
    for s in (-1, 1):
        y = s * (b + .80); [p.tubo((X - .3, y + k * .4, T - .2), (X - .3, y + k * .4, T - 1.1), .010, 'inox', 4) for k in (-1, 1)]; p.caixa(X - .75, X + .15, y - .5, y + .5, T - 1.16, T - 1.08, 'ferro'); z = T - 1.55; x = X - .30
        for k in range(8): _som(p, x, y, z, 1.10, .36, .62, 3 + k * 3.2); z -= .385; x -= .010 * k
        [_som(p, a - .55, y + (j - .5) * 1.12 * (1 if s > 0 else 1), i * .66, 1.08, .64, .90) for i in range(2) for j in range(2)]
    for i in range(6): p.caixa(-a - .30 * (6 - i), -a - .30 * (5 - i), b - 2.1, b - .9, 0, H * (i + 1) / 7, 'ferro')
    p.altura = H; p.pegadas = [ret(-a, -b, a, b)]; return p
def telao_torre(W=5.0, B=3.4, A=4.2):
    """o telão do lado do palco: 5 × 4,2 m em duas torres de treliça, com o lastro e as caixas embaixo (a imagem é do jogo)"""
    p = Peca('telao_torre'); y = W / 2 - .30; T = B + A + .55
    for s in (-1, 1): _sapata(p, -.12, s * y, 1.0); trelica(p, (-.12, s * y, .2), (-.12, s * y, T), .36); p.tubo((-.12, s * y, 2.6), (-1.5, s * y, .05), .035, 'galvanizado', 5); p.caixa(-1.75, -1.25, s * y - .35, s * y + .35, 0, .45, 'plastico_az', .03)
    trelica(p, (-.12, -y - .2, T), (-.12, y + .2, T), .32); p.caixa(-.02, .06, -W / 2 - .12, W / 2 + .12, B - .12, B + A + .12, 'preto', .015); n = 5
    [p.caixa(-.07, -.02, -W / 2 + .1 + i * W / n, -W / 2 - .1 + (i + 1) * W / n, B + .05 + j * A / 3, B - .1 + (j + 1) * A / 3 + .05, 'plastico_cz', .01) for i in range(n) for j in range(3)]
    [_som(p, .15, s * .62, i * .66, 1.08, .64, .90) for s in (-1, 1) for i in range(2)]; p.altura = 1.4; p.pegadas = [ret(-1.7, -W / 2, .6, W / 2)]; return p
def torre_som(L=2.08, A=2.3, T=5.0):
    """a torre de som no meio da pista: o andar de andaime com a mesa, os racks, a grade e a lona no fundo"""
    p = Peca('torre_som'); h = L / 2; q = h - .14
    for a in (-1, 1):
        for b in (-1, 1): _sapata(p, a * q, b * q, .5); trelica(p, (a * q, b * q, .2), (a * q, b * q, T), .26)
    for s in (-1, 1): trelica(p, (s * q, -q, T), (s * q, q, T), .24); trelica(p, (-q, s * q, T), (q, s * q, T), .24); p.tubo((-q, s * h, .3), (q, s * h, A - .1), .02, 'galvanizado', 4); p.tubo((q, s * h, .3), (-q, s * h, A - .1), .02, 'galvanizado', 4)
    p.caixa(-h, h, -h, h, A - .10, A, 'compensado_n', .01); [p.caixa(-h, h, y - .004, y + .004, A, A + .003, 'fresta') for y in (-.52, 0, .52)]
    for z in (A + .55, A + 1.05): [p.tubo(*s, .018, 'galvanizado', 5) for s in (((-h, -h, z), (-h, h, z)), ((-h, -h, z), (h, -h, z)), ((-h, h, z), (h, h, z)), ((h, -h, z), (h, h, z)))]
    # (a mesa de som, inclinada pra quem opera, atrás dela; os leds; o rack; o banquinho)
    p.caixa(.10, .72, -.80, .80, A, A + .74, 'preto', .02); g = rot('Y', 8); p.caixa(.02, .80, -.86, .86, A + .76, A + .86, 'plastico_cz', .015, gira=g)
    for i in range(16): y = -.75 + i * .1; [p.caixa(.12 + j * .13, .145 + j * .13, y - .012, y + .012, A + .85, A + .885, 'inox' if j else 'plastico_vm', gira=None) for j in range(4)]
    p.caixa(.62, .66, -.80, .80, A + .84, A + .90, 'luz_vd'); p.caixa(.70, .74, -.22, .22, A + .86, A + 1.16, 'preto', .01); p.caixa(.692, .70, -.20, .20, A + .88, A + 1.14, 'luz_br')
    for y in (-.62, .62): p.caixa(-.92, -.42, y - .28, y + .28, A, A + 1.0, 'preto', .02); [p.caixa(-.425, -.412, y - .24, y + .24, A + .08 + i * .15, A + .19 + i * .15, 'metal' if i % 2 else 'plastico_cz') for i in range(6)]
    p.torno((-.18, 0, A), (0, 0, 1), [(.17, 0), (.03, .03), (.03, .62), (.17, .64), (0, .70)], 'preto', 12); [_canhao(p, q, y, T - .12, 24) for y in (-.5, .5)]
    p.caixa(h + .0, h + .015, -h, h, .10, A - 1.0, 'saco'); p.altura = T; p.pegadas = [ret(-h, -h, h, h)]; return p

# ---- a volta da pista ----
def tenda_bar(L=3.82, P=4.51):
    """a tenda do bar: a lona em pirâmide nas cores da torcida, o balcão pra fora dela com as garrafas, a geladeira, o freezer e o estoque"""
    p = Peca('tenda_bar'); b = L / 2; x0, x1 = -P / 2 + .05, P / 2 - .95; z0, z1 = 2.45, 3.9; cx = (x0 + x1) / 2; q = [(x1, -b), (x1, b), (x0, b), (x0, -b)]; R = random.Random(3)
    for k in range(4):
        (ax, ay), (bx, by) = q[k], q[(k + 1) % 4]; p.tubo((ax * .985, ay * .97, 0), (ax * .985, ay * .97, z0), .035, 'galvanizado', 6); p.caixa(ax * .985 - .09, ax * .985 + .09, ay * .97 - .09, ay * .97 + .09, 0, .015, 'ferro'); p.tubo((ax, ay, z0 - .02), (bx, by, z0 - .02), .022, 'galvanizado', 5)
        n = 6; N = 4; pt = lambda i, j: (Vector((ax, ay, z0)).lerp(Vector((bx, by, z0)), i / n)).lerp(Vector((cx, 0, z1)), j / N) - Vector((0, 0, .16 * math.sin(math.pi * j / N)))   # (a lona cai em curva até o bico)
        for i in range(n):
            for j in range(N): u = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)]; u = u[:3] if j == N - 1 else u; m = 'lona' if i % 2 == 0 else 'lona2'; p.face(u, m, liso=True); p.face([v - Vector((0, 0, .006)) for v in u[::-1]], m, liso=True)
        d = Vector((by - ay, ax - bx, 0)).normalized() * .01
        for i in range(12):                                   # (a saia em bico)
            s, e = Vector((ax, ay, z0)).lerp(Vector((bx, by, z0)), i / 12), Vector((ax, ay, z0)).lerp(Vector((bx, by, z0)), (i + 1) / 12); m = (s + e) / 2; pts = [s - Vector((0, 0, .20)) + d, m - Vector((0, 0, .32)) + d, e - Vector((0, 0, .20)) + d, e + d, s + d]; lona(p, pts, 'lona2' if i % 2 else 'lona')
    p.torno((cx, 0, z1 - .05), (0, 0, 1), [(.05, 0), (.05, .12), (.02, .18), (0, .30)], 'galvanizado', 8)
    cartaz(p, 'bar', x1 + .06, 0, z0 - .02, 1.9, .48)
    # (o balcão, a 1,08 m, com a tábua, as garrafas, os copos, a caixa registradora e o cardápio)
    k0, k1 = P / 2 - .72, P / 2 - .12; p.caixa(k0, k1, -b + .1, b - .1, .06, 1.03, 'preto', .01); p.caixa(k0 - .05, P / 2 - .02, -b + .04, b - .04, 1.03, 1.09, 'madeira', .012); n = 7
    [p.caixa(k1, k1 + .02, -b + .14 + i * (L - .28) / n, -b + .10 + (i + 1) * (L - .28) / n, .14, .96, 'lona' if i % 2 == 0 else 'lona2', .006) for i in range(n)]
    for i in range(9): _garrafa(p, k0 + .12 + R.random() * .10, -b + .35 + i * .16, 1.09, ('garrafa', 'cerveja')[i % 2])
    [p.torno((k0 + .28 + R.random() * .22, y, 1.09), (0, 0, 1), [(.028, 0), (.036, .12), (.030, .12), (0, .10)], 'cerveja' if i % 3 else 'plastico_br', 8) for i, y in enumerate((-.9, -.55, .2, .35, .8, 1.1, 1.5))]; [p.torno((k0 + .15, .62 + i * .08, 1.09), (0, 0, 1), [(.036, 0), (.04, .22 + .05 * i), (0, .22 + .05 * i)], 'plastico_br', 8) for i in range(3)]
    p.caixa(k0 + .08, k0 + .38, 1.28, 1.60, 1.09, 1.24, 'plastico_cz', .02); balde(p, k0 + .42, -.18, 1.09); cartaz(p, 'card_bebida', x1 + .02, -b + .52, 1.62, .78, .56); cartaz(p, 'card_bebida', x1 + .02, b - .52, 1.62, .78, .56)
    # (atrás: a geladeira de porta de vidro, o freezer, o isopor e os engradados)
    gx = x0 + .45; p.caixa(gx - .36, gx + .34, -b + .22, -b + .98, 0, 2.05, 'vermelho', .03); p.caixa(gx + .34, gx + .36, -b + .28, -b + .92, .28, 1.74, 'vidro_cl'); [p.caixa(gx - .28, gx + .33, -b + .29, -b + .91, .42 + i * .31, .44 + i * .31, 'branco') for i in range(5)]; [lata(p, gx + .25, -b + .35 + j * .10, .44 + i * .31, ('lata_vm', 'lata_am', 'lata_az')[(i + j) % 3], r=.034, h=.16, n=6) for i in range(4) for j in range(6)]
    p.caixa(gx - .36, gx + .34, -.55, .85, .08, .88, 'branco', .03); p.caixa(gx - .38, gx + .36, -.57, .14, .88, .94, 'plastico_cz', .02); p.caixa(gx - .38, gx + .36, .16, .87, .88, .94, 'plastico_cz', .02)
    isopor(p, .15, b - .55); [p.caixa(-.75, -.33, b - .75, b - .17, i * .29, i * .29 + .27, ('plastico_am', 'plastico_vm', 'plastico_am')[i], .02) for i in range(3)]; [_garrafa(p, -.68 + (i % 4) * .095, b - .68 + (i // 4) * .10, .74, 'garrafa') for i in range(20)]
    p.altura = 3.5; p.pegadas = [ret(-P / 2, -b, P / 2, b)]; return p
def _sofa(p, x, y, z, w=2.4, mat='preto'):
    p.caixa(x - .42, x + .42, y - w / 2, y + w / 2, z + .10, z + .30, mat, .03); p.caixa(x - .44, x - .20, y - w / 2, y + w / 2, z + .28, z + .82, mat, .07, seg=2); n = 3; e = (w - .44) / n; [p.caixa(x - .22, x + .42, y - w / 2 + .22 + i * e + .01, y - w / 2 + .22 + (i + 1) * e - .01, z + .30, z + .46, mat, .05, seg=2) for i in range(n)]; [p.caixa(x - .42, x + .42, y + s * (w / 2 - .11) - .11, y + s * (w / 2 - .11) + .11, z + .12, z + .62, mat, .06, seg=2) for s in (-1, 1)]
    [p.caixa(x - .16, x - .02, y + s * .72 - .19, y + s * .72 + .19, z + .46, z + .80, m, .06, gira=rot('Y', -18), seg=2) for s, m in ((-1, 'lona'), (1, 'lona2'))]; [p.tubo((x + a * .36, y + b * (w / 2 - .1), z), (x + a * .36, y + b * (w / 2 - .1), z + .11), .02, 'inox', 5) for a in (-1, 1) for b in (-1, 1)]
def _grade(p, a, b, z, h=1.05):
    a, b = Vector((*a, z)), Vector((*b, z)); c = (b - a).length; d = (b - a) / c; U = Vector((0, 0, 1)); n = max(1, round(c / 1.3))
    for t, r in ((h, .026), (h * .55, .010), (.12, .014)): p.tubo(a + U * t, b + U * t, r, 'inox' if t == h else 'ferro', 6 if t == h else 4)
    for i in range(n + 1): q = a + d * (c * i / n); p.tubo(q, q + U * h, .022, 'ferro', 5)
    m = round(c / .15); [p.tubo(a + d * (c * i / m) + U * .12, a + d * (c * i / m) + U * h, .007, 'ferro', 3, tampas=False) for i in range(1, m)]
def camarote(L=13.19, P=7.99, A=3.0, vaos=((-3.82, -2.43), (2.43, 3.82))):
    """o camarote elevado: o deque de tábua a 3 m, a estrutura de aço, o guarda-corpo aberto nas duas escadas, os sofás e as mesas altas"""
    p = Peca('camarote'); a, b = P / 2, L / 2; R = random.Random(12); p.caixa(-a, a, -b, b, A - .16, A - .03, 'ferro'); n = 33; e = P / n
    for i in range(n):                                        # (as tábuas correm ao longo do deque, em três lances de comprimento sorteado)
        c = [-b, -b + L * R.uniform(.2, .45), -b + L * R.uniform(.55, .8), b]; [p.caixa(-a + i * e + .004, -a + (i + 1) * e - .004, u + .004, v - .004, A - .03, A, ('madeira', 'compensado_n', 'madeira_esc')[R.randrange(3)]) for u, v in zip(c, c[1:])]
    p.caixa(a, a + .03, -b, b, A - .30, A + .02, 'lona', .006); p.caixa(-a, a, b, b + .03, A - .30, A + .02, 'lona', .006)
    for x in (-a + .3, 0, a - .3):
        for j in range(6): y = -b + .3 + j * (L - .6) / 5; p.caixa(x - .07, x + .07, y - .07, y + .07, 0, A - .16, 'ferro'); p.caixa(x - .16, x + .16, y - .16, y + .16, 0, .03, 'ferro'); j < 5 and x > 0 and [p.tubo((x, y, .2) if s else (x, y, A - .3), (x, y + (L - .6) / 5, A - .3) if s else (x, y + (L - .6) / 5, .2), .018, 'ferro', 4) for s in (0, 1)] if j % 2 == 0 else None
        p.caixa(x - .05, x + .05, -b + .2, b - .2, A - .34, A - .16, 'ferro')
    p.caixa(-a, a, b - .03, b, 0, A - .30, 'saco'); [p.torno((-a + (i + .5) * P / 24, b + .005, .02), (0, 0, 1), [(.10, 0), (.08, A - .36), (0, A - .36)], 'preto', 5) for i in range(24)]
    y0 = -b + .05
    for u, v in list(vaos) + [(b - .05, b)]: u > y0 + .1 and _grade(p, (a - .05, y0), (a - .05, u), A); y0 = v
    _grade(p, (-a + .05, -b + .05), (-a + .05, b - .05), A); [_grade(p, (-a + .05, s * (b - .05)), (a - .05, s * (b - .05)), A) for s in (-1, 1)]; _grade(p, (-a + .05, 0), (a - .05, 0), A)
    for s in (-1, 1):
        c = s * b / 2; p.caixa(-a + .35, -a + 2.6, c - 2.6, c + 2.6, A, A + .012, 'pano_velho'); _sofa(p, -a + .62, c - 1.32, A); _sofa(p, -a + .62, c + 1.32, A); p.caixa(-a + 1.55, -a + 2.05, c - .55, c + .55, A + .34, A + .39, 'vidro', .01); [p.tubo((-a + 1.6 + i * .4, c + j * .48, A), (-a + 1.6 + i * .4, c + j * .48, A + .34), .018, 'inox', 5) for i in (0, 1) for j in (-1, 1)]; balde(p, -a + 1.8, c + .2, A + .39)
        for x, y in ((-.5, -2.55), (.9, .2), (2.9, 2.1 * s)): _bistro(p, x, c + y, A)
        for y in (c - 2.95, c + 2.95):                        # (o vaso de planta nos cantos)
            p.torno((-a + .5, y, A), (0, 0, 1), [(.17, 0), (.22, .42), (.24, .42), (.21, .38), (0, .38)], 'preto', 12, mats=['preto'] * 3 + ['terra_p']); u0, v0, u1, v1 = CELULAS['folha_palma']
            for k in range(9): g = k * 2.4; d = Vector((math.cos(g), math.sin(g), 0)); w = Vector((-d.y, d.x, 0)) * .13; B = Vector((-a + .5, y, A + .36)); M = B + d * .28 + Vector((0, 0, .62)); F = B + d * .62 + Vector((0, 0, .50 + .3 * (k % 2))); um = (u0 + u1) / 2; p.face([B - w * .4, B + w * .4, M + w, M - w], 'copa', uvs=[(u0, v0), (u0, v1), (um, v1), (um, v0)], liso=True); p.face([M - w, M + w, F + w * .5, F - w * .5], 'copa', uvs=[(um, v0), (um, v1), (u1, v1), (u1, v0)], liso=True)
    [p.tubo((y_, b - .05, A), (y_, b - .05, A + 2.55), .035, 'ferro', 6) for y_ in (-P * .36, P * .36)]; p.caixa(-P * .36, P * .36, b - .06, b + .02, A + 1.45, A + 2.55, 'preto', .01)
    p.altura = A; p.pegadas = [ret(-a, -b, a, b)]; return p
def escada_camarote(L=1.39, P=1.67, A=3.0, n=12):
    """a escada de ferro do camarote: a frente no +x, sobe 3 m até a parte de trás"""
    p = Peca('escada_camarote'); a = P / 2; h = L / 2
    for i in range(n): x = a - (i + .5) * P / n; z = (i + 1) * A / n; p.caixa(x - P / n / 2 - .02, x + P / n / 2 + .01, -h + .05, h - .05, z - .04, z, 'galvanizado'); p.caixa(x + P / n / 2 - .015, x + P / n / 2 + .015, -h + .05, h - .05, z - .03, z + .004, 'amarelo_g')
    for s in (-1, 1):
        y = s * (h - .02); p.face([(a, y, 0), (a, y, .30), (-a, y, A + .02), (-a, y, A - .28)][::s], 'ferro'); p.face([(a, y - s * .03, 0), (a, y - s * .03, .30), (-a, y - s * .03, A + .02), (-a, y - s * .03, A - .28)][::-s], 'ferro'); p.tubo((a, y, 1.1), (-a, y, A + 1.05), .024, 'inox', 6); p.tubo((a, y, .62), (-a, y, A + .57), .012, 'ferro', 4); [p.tubo((a - P * t, y, A * t), (a - P * t, y, A * t + 1.08), .02, 'ferro', 5) for t in (0, .33, .66, 1)]
    p.altura = A; p.pegadas = [ret(-a, -h, a, h)]; return p
def mesa_bistro(): p = Peca('mesa_bistro'); _bistro(p, 0, 0); p.altura = 1.1; p.pegadas = [ret(-.3, -.3, .3, .3)]; return p
def portico_festa(W=4.86, H=4.6):
    """o pórtico da entrada: as duas torres e a travessa de treliça, o quadro da faixa e o arco de balões por cima"""
    p = Peca('portico_festa'); y = W / 2 - .28; R = random.Random(2)
    for s in (-1, 1): _sapata(p, 0, s * y, .8); trelica(p, (0, s * y, .2), (0, s * y, H), .36)
    trelica(p, (0, -y - .2, H), (0, y + .2, H), .36); p.caixa(.17, .23, -W / 2 + .55, W / 2 - .55, H - 1.55, H - .15, 'preto', .01)
    arco(p, [(.22, y + .22, .25), (.22, y + .26, 1.6), (.22, y + .18, 3.4), (.22, y - .1, H + .15), (.22, y - 1.0, H + .62), (.22, 0, H + .78), (.22, -y + 1.0, H + .62), (.22, -y + .1, H + .15), (.22, -y - .18, 3.4), (.22, -y - .26, 1.6), (.22, -y - .22, .25)], R, .19); p.altura = H; p.pegadas = [ret(-.3, y - .3, .3, y + .3), ret(-.3, -y - .3, .3, -y + .3)]; return p
def mesa_bolo():
    """a mesa do bolo: a toalha nas cores, o bolo de três andares com as velas, os doces, os refrigerantes e o arco de balões num quadro"""
    p = Peca('mesa_bolo'); R = random.Random(9); w, d, h = 1.5, .45, .80; p.caixa(-d, d, -w, w, h - .03, h, 'lona2', .01); n = 26
    for i in range(n):                                        # (a toalha com a prega)
        a, b = -w + 2 * w * i / n, -w + 2 * w * (i + 1) / n; x = lambda k: d + .02 + .025 * (k % 2); p.face([(x(i), a, .03), (x(i + 1), b, .03), (d, b, h), (d, a, h)], 'lona' if i % 13 not in (0, 12) else 'lona2', liso=True)
    for s in (-1, 1): p.face([(-s * d, s * w, .03), (-s * d, s * w, h), (s * d, s * w, h), (s * d, s * w, .03)][::1], 'lona')
    z = h; p.torno((0, 0, z), (0, 0, 1), [(.40, 0), (.42, .02), (0, .021)], 'inox', 24); z += .02
    for r, a, m in ((.36, .20, 'lona2'), (.26, .18, 'lona'), (.16, .16, 'lona2')):
        p.torno((0, 0, z), (0, 0, 1), [(r, 0), (r, a - .02), (r - .02, a), (0, a)], m, 24); k = int(r * 60); [p.torno((r * math.cos(6.2832 * i / k), r * math.sin(6.2832 * i / k), z), (0, 0, 1), [(.018, 0), (.02, .02), (0, .04)], 'branco' if m == 'lona' else 'lona', 5) for i in range(k)]; z += a
    for i in range(6): a = i * 1.047; p.tubo((.10 * math.cos(a), .10 * math.sin(a), z), (.10 * math.cos(a), .10 * math.sin(a), z + .13), .008, 'branco' if i % 2 else 'lona', 5); p.torno((.10 * math.cos(a), .10 * math.sin(a), z + .13), (0, 0, 1), [(.004, 0), (.014, .022), (0, .06)], 'chama', 6)
    for s in (-1, 1):
        for x, y in ((.12, .72), (.12, 1.15), (-.22, .95)): p.torno((x, s * y, h), (0, 0, 1), [(.17, .0), (.18, .015), (0, .016)], 'inox', 14); [p.torno((x + .06 * a, s * y + .06 * b, h + .016), (0, 0, 1), [(.022, 0), (.026, .02), (0, .04)], ('madeira_esc', 'branco', 'lona')[(a + b) % 3], 6) for a in (-2, -1, 0, 1, 2) for b in (-2, -1, 0, 1, 2) if a * a + b * b < 6]
        [p.torno((-.30, s * (.52 + i * .11), h), (0, 0, 1), [(.045, 0), (.048, .16), (.018, .27), (.018, .31), (0, .31)], ('plastico_vm', 'plastico_vd', 'plastico')[i % 3], 8) for i in range(3)]; p.torno((.28, s * 1.38, h), (0, 0, 1), [(.036, 0), (.04, .28), (0, .28)], 'plastico_br', 8)
    # (o quadro redondo de trás e o arco de balões, que cai mais de um lado)
    p.torno((-.95, 0, 1.75), (1, 0, 0), [(1.18, -.02), (1.20, 0), (1.18, .02), (0, .02)], 'preto', 36, mats=['ferro', 'ferro', 'preto']); [p.tubo((-.95, s * .8, 0), (-.95, s * .8, .95), .025, 'ferro', 5) for s in (-1, 1)]; [p.caixa(-1.2, -.7, s * .8 - .05, s * .8 + .05, 0, .04, 'ferro') for s in (-1, 1)]
    arco(p, [(-.84, 1.35 * math.sin(a), 1.75 - 1.35 * math.cos(a)) for a in [math.radians(g) for g in range(50, 296, 12)]] + [(-.80, -1.62, 1.05), (-.75, -1.75, .3)], R, .165); [_balao(p, (-.6 + R.random() * .5, -1.95 + R.random() * .5, .16), .16, ('lona', 'lona2', 'branco')[i % 3]) for i in range(5)]
    p.altura = 1.2; p.pegadas = [ret(-1.1, -1.7, .5, 1.7)]; return p
def muro_placa():
    """o módulo de 2,5 m do muro pré-moldado: o pilar e as cinco placas, com a junta e o rodapé de barro"""
    p = Peca('muro_placa'); p.caixa(-.09, .09, -1.25, -1.09, 0, 2.58, 'concreto'); [p.caixa(-.03, .03, -1.10, 1.26, .02 + i * .5, .505 + i * .5, 'concreto' if i % 2 else 'saco_ci') for i in range(5)]; p.caixa(-.045, .045, -1.10, 1.26, 0, .14, 'terra_p'); p.altura = 2.5; p.pegadas = [ret(-.09, -1.25, .09, 1.25)]; return p
def poste_festa(H=8.0):
    """o poste de 8 m da arena: a cruzeta com quatro refletores de led pra dentro (o +x)"""
    p = Peca('poste_festa'); p.torno((0, 0, 0), (0, 0, 1), [(.22, 0), (.22, .03), (.11, .06), (.10, .9), (.07, H), (0, H)], 'galvanizado', 12); p.caixa(-.10, .10, -.14, .14, 1.1, 1.6, 'plastico_cz', .02); p.caixa(-.05, .05, -1.1, 1.1, H - .10, H, 'galvanizado'); g = rot('Y', 35)
    for y in (-.85, -.28, .28, .85): c = Vector((.12, y, H + .16)); p.caixa(.08, .16, y - .22, y + .22, H, H + .34, 'preto', .02, gira=g, centro=c); p.caixa(.16, .168, y - .19, y + .19, H + .03, H + .31, 'luz_br', gira=g, centro=c)
    p.altura = H; p.pegadas = [ret(-.2, -.2, .2, .2)]; return p

TODAS = dict(palco_show=palco_show, telao_torre=telao_torre, torre_som=torre_som, tenda_bar=tenda_bar, camarote=camarote, escada_camarote=escada_camarote, mesa_bistro=mesa_bistro, portico_festa=portico_festa, mesa_bolo=mesa_bolo, muro_placa=muro_placa, poste_festa=poste_festa)

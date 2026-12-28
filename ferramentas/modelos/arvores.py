"""
AS ÁRVORES, OS COQUEIROS E AS MOITAS (28/12/2026). O tronco e os galhos são malha que afina e entorta; a copa é cartão de folha recortada em
volta da ponta de cada galho, com a normal apontando pra fora da copa (a luz bate na copa como num volume, não em cada cartão).
Copa larga e galho à mostra são o que separa uma espécie da outra: por isso cada uma tem a sua receita em ESPECIES.
"""
import math, random
from oficina import Peca, CELULAS
from veiculos import ret
from mathutils import Vector
UP = Vector((0, 0, 1))

def ramo(p, pts, r0, r1, mat, n=7, pe=0):
    """o tronco ou galho que afina: um anel por ponto; `pe`: quanto o pé alarga (as raízes)"""
    P = [Vector(q) for q in pts]; k = p.mat(mat); A = []; ref = None; m = len(P) - 1
    for i, q in enumerate(P):
        t = ((P[min(i + 1, m)] - P[max(i - 1, 0)])).normalized(); x = ref - t * ref.dot(t) if ref is not None else t.orthogonal(); x.normalize(); ref = x; y = t.cross(x); r = r0 + (r1 - r0) * (i / m) ** .8; r *= 1 + (pe if i == 0 else 0)
        A.append([p.bm.verts.new(q + (x * math.cos(6.28319 * j / n) + y * math.sin(6.28319 * j / n)) * r * (1 + (.22 * (j % 2) if pe and i == 0 else 0))) for j in range(n)])
    for a, b in zip(A, A[1:]):
        for j in range(n): f = p.bm.faces.new([a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]]); f.material_index = k; f.smooth = True
def curvo(a, b, R, torto=.08, n=4, sobe=.0):
    """o caminho de um ponto ao outro, com a barriga pra cima e uma tortura leve"""
    a, b = Vector(a), Vector(b); c = (b - a).length; d1 = Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-.3, .3))) * c * torto
    return [a.lerp(b, i / n) + (d1 + UP * c * sobe) * math.sin(math.pi * i / n) for i in range(n + 1)]
def cartao(p, c, fora, s, R, cel, centro, achata=1.0, deitado=0.0):
    """o cartão de folha: virado pra `fora`, girado ao acaso; a normal de cada canto sai do `centro` da copa"""
    n = (fora + Vector((R.uniform(-.55, .55), R.uniform(-.55, .55), R.uniform(-.35, .55)))).normalized(); n = (n * (1 - deitado) + UP * deitado).normalized(); a = n.orthogonal().normalized(); b = n.cross(a); g = R.random() * 6.283; e1, e2 = a * math.cos(g) + b * math.sin(g), b * math.cos(g) - a * math.sin(g); u0, v0, u1, v1 = CELULAS[cel]
    q = [c - e1 * s - e2 * s, c + e1 * s - e2 * s, c + e1 * s + e2 * s, c - e1 * s + e2 * s]; f = p.face(q, 'copa', uvs=[(u0, v0), (u1, v0), (u1, v1), (u0, v1)], liso=True); p.normais[f] = [((v - centro).normalized() * .75 + fora * .35 + UP * .25).normalized() for v in q]
def copada(p, pontas, centro, rc, por, R, cels, tam, achata=.8, deitado=0.0):
    """a folhagem: `por` cartões em volta de cada ponta de galho; `cels`: as células e o peso de cada uma"""
    nomes = [c for c, k in cels for _ in range(k)]
    for q in pontas:
        q = Vector(q); g = R.random() * 6.28
        for k in range(por): t = (k + .5) / por; el = math.asin(1 - 1.75 * t); az = g + k * 2.39996; d = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el) * achata)); fora = ((q - centro).normalized() * .6 + d).normalized(); cartao(p, q + d * rc * R.uniform(.55, .95), fora, tam * R.uniform(.82, 1.15), R, nomes[R.randrange(len(nomes))], centro, deitado=deitado)

# h: a altura; fuste: onde abre; r: o raio da copa; galhos × ramos; zc: o meio da copa (fração de h); rc, por, tam: a folhagem de cada ponta
ESPECIES = {
    'oiti':          dict(h=6.4, fuste=2.2, r=2.0, tr=(.17, .10), galhos=5, ramos=3, zc=.70, alt=1.35, rc=.95, por=7, tam=.78, cels=[('folhas_copa', 1)], casca='casca', s=21),
    'mangueira':     dict(h=9.0, fuste=2.4, r=4.1, tr=(.42, .28), galhos=7, ramos=4, zc=.66, alt=2.1, rc=1.45, por=8, tam=1.15, cels=[('folhas_esc', 4), ('folhas_copa', 1)], casca='casca', s=5),
    'castanhola':    dict(h=7.2, fuste=2.6, r=3.4, tr=(.24, .12), galhos=6, ramos=3, zc=.66, alt=1.5, rc=1.05, por=6, tam=1.0, cels=[('folhas_copa', 5), ('folhas_esc', 2)], casca='casca_cl', s=8, andares=3, deitado=.45),
    'ipe_amarelo':   dict(h=7.6, fuste=2.9, r=2.5, tr=(.18, .11), galhos=6, ramos=3, zc=.72, alt=1.6, rc=.80, por=5, tam=.70, cels=[('flor_ipe', 1)], casca='casca_cl', s=14, sobe=.10),
    'ipe_rosa':      dict(h=8.2, fuste=3.0, r=2.6, tr=(.20, .12), galhos=6, ramos=3, zc=.72, alt=1.7, rc=.82, por=5, tam=.72, cels=[('flor_rosa', 1)], casca='casca_cl', s=33, sobe=.10),
    'flamboyant':    dict(h=6.6, fuste=1.9, r=4.4, tr=(.32, .22), galhos=7, ramos=4, zc=.80, alt=.75, rc=1.05, por=6, tam=1.05, cels=[('flor_flamb', 3), ('folhas_copa', 2)], casca='casca_cl', s=17, sobe=.16, deitado=.35),
    'arvore_magra':  dict(h=5.2, fuste=2.1, r=1.5, tr=(.10, .06), galhos=4, ramos=2, zc=.74, alt=1.0, rc=.75, por=5, tam=.66, cels=[('folhas_copa', 1)], casca='casca', s=41),
    'arvore_quintal': dict(h=5.0, fuste=1.8, r=1.6, tr=(.12, .07), galhos=4, ramos=1, zc=.70, alt=1.0, rc=.95, por=6, tam=.92, cels=[('folhas_copa', 1)], casca='casca', s=52),   # (a leve, pros fundos)
}
def arvore(nome):
    e = ESPECIES[nome]; p = Peca(nome); R = random.Random(e['s']); h, F, r = e['h'], e['fuste'], e['r']; c = Vector((R.uniform(-.1, .1) * r, R.uniform(-.1, .1) * r, h * e['zc'])); topo = Vector((R.uniform(-.12, .12), R.uniform(-.12, .12), F)); ramo(p, [(0, 0, -.05), (0, 0, .28)] + curvo((0, 0, .5), topo, R, .05, 3), *e['tr'], e['casca'], 10, pe=.55); pontas = []; ng = e['galhos']; an = e.get('andares', 0); r1 = e['tr'][1]
    if an: ramo(p, curvo(topo, (c.x, c.y, h * .93), R, .04, 4), r1, .04, e['casca'], 7)   # (a que tem eixo: os galhos saem em andares)
    for i in range(ng * (an or 1)):
        k = i // ng; az = i * 6.2832 / ng + R.uniform(-.25, .25) + k * .5; f = 1 - .28 * k if an else 1; z = (F + .1 + (h * .86 - F) * k / max(1, an - .4)) if an else c.z + e['alt'] * R.uniform(-.35, .45); a = Vector((topo.x + (c.x - topo.x) * k / 3, topo.y, z - .15)) if an else topo - UP * R.uniform(0, .35)
        d = r * .62 * f * R.uniform(.85, 1.05); m = Vector((c.x + math.cos(az) * d, c.y + math.sin(az) * d, z + (.35 if an else 0))); g = curvo(a, m, R, .07, 4, e.get('sobe', .05)); ramo(p, g, r1 * (.62 if an else .72), r1 * .28, e['casca'], 6)
        for j in range(e['ramos']):
            w = az + (j - (e['ramos'] - 1) / 2) * .75 + R.uniform(-.15, .15); q = m if j % 2 == 0 else g[2]; b = q + Vector((math.cos(w), math.sin(w), R.uniform(-.05, .75) if not an else R.uniform(-.05, .2))) * r * .36 * f; ramo(p, curvo(q, b, R, .08, 2), r1 * .26, .012, e['casca'], 4); pontas.append(b)
    if not an: b = Vector((c.x, c.y, c.z + e['alt'] * 1.15)); ramo(p, curvo(topo, b, R, .06, 4), r1 * .7, .03, e['casca'], 6); pontas += [b, b - UP * e['rc'] * .7 + Vector((R.uniform(-1, 1), R.uniform(-1, 1), 0)) * r * .25]
    else: pontas.append(Vector((c.x, c.y, h * .93)))
    copada(p, pontas, c - UP * e['alt'] * .5, e['rc'], e['por'], R, e['cels'], e['tam'], deitado=e.get('deitado', 0)); p.altura = F; t = e['tr'][0] + .1; p.pegadas = [ret(-t, -t, t, t)]; return p

# ---- os coqueiros ----
def _folha_coco(p, o, az, ab, L, R, larg=.55, cel='folha_palma', cai=.95, seca=False, n=6):
    """a folha que sai do olho do coqueiro: a nervura em arco e as lâminas caindo dos dois lados"""
    d = Vector((math.cos(az), math.sin(az), 0)); w = Vector((-d.y, d.x, 0)); u0, v0, u1, v1 = CELULAS[cel]; T = [Vector(o) + d * (L * t * math.cos(ab) * (1 - .18 * t)) + UP * (L * (math.sin(ab) * t - cai * .62 * t * t)) for t in [i / n for i in range(n + 1)]]; g = R.uniform(-.25, .25); m = (v0 + v1) / 2
    for i in range(n):
        for s in (-1, 1):
            l0, l1 = (larg * (.55 + .45 * math.sin(math.pi * min(1, .25 + (i + k) / n * .7))) for k in (0, 1)); cd = .38 + .25 * i / n; q = [T[i], T[i + 1], T[i + 1] + w * s * l1 - UP * l1 * (cd + g * s), T[i] + w * s * l0 - UP * l0 * (cd + g * s)]; e = v1 if s > 0 else v0; uv = [(u0 + (u1 - u0) * i / n, m), (u0 + (u1 - u0) * (i + 1) / n, m), (u0 + (u1 - u0) * (i + 1) / n, e), (u0 + (u1 - u0) * i / n, e)]
            if s < 0: q.reverse(); uv.reverse()               # (a frente do cartão é a de cima, dos dois lados)
            f = p.face(q, 'copa', uvs=uv, liso=True); f.normal_update()
            if f.normal.z < 0: f.normal_flip(); f.normal_update()
            p.normais[f] = [(UP * .8 + w * s * .35 + d * .3).normalized()] * 4
def coqueiro(nome, h, inclina, folhas, L, s, cocos=8, r=.15):
    """o coqueiro: o tronco fino de anéis que nasce deitado e endireita, o olho com os cocos e a coroa; as folhas de baixo caem secas"""
    p = Peca(nome); R = random.Random(s); n = max(8, int(h * 1.6)); P = [(inclina * (1 - (1 - t) ** 2.1), .10 * math.sin(3 * t) * inclina, h * t) for t in [i / n for i in range(n + 1)]]; ramo(p, [(-.02, 0, -.05)] + P[1:], r * 1.05, r * .62, 'casca_cl', 9, pe=.75)
    for i in range(2, n * 2): t = i / (n * 2); k = min(n - 1, int(t * n)); a, b = Vector(P[k]), Vector(P[k + 1]); q = a.lerp(b, t * n - k); e = r * 1.05 + (r * .62 - r * 1.05) * t ** .8; p.torno(q, b - a, [(e * .99, -.03), (e * 1.09, 0), (e * .99, .03)], 'casca', 9)
    o = Vector(P[-1]); p.torno(o - UP * .1, (.1, 0, 1), [(r * .62, 0), (r * 1.1, .15), (r * .8, .45), (.03, .75), (0, .76)], 'folhas', 8)
    for k in range(folhas): t = k / (folhas - 1); _folha_coco(p, o + UP * (.42 - .30 * t), k * 2.39996 + R.uniform(-.15, .15), 1.25 - 1.55 * t + R.uniform(-.08, .08), L * R.uniform(.88, 1.05) * (.82 if t < .12 else 1), R, .60, cai=.55 + .35 * t)
    for k in range(2): _folha_coco(p, o - UP * .05, 1.0 + k * 2.9, -1.15, L * .62, R, .34, 'folha_seca', cai=.25)
    for k in range(cocos): a = k * 2.39996; q = o + Vector((math.cos(a) * .24, math.sin(a) * .24, -.02 - .17 * (k % 3))); p.torno(q, (math.cos(a) * .4, math.sin(a) * .4, -1), [(0, -.14), (.09, -.08), (.125, .02), (.09, .12), (0, .17)], 'coco' if k % 4 else 'milho', 8)
    p.altura = h; p.pegadas = [ret(-.3, -.3, .3, .3)]; return p
def bananeira():
    """a touceira de bananeira: três pés de alturas diferentes, a folha larga rasgada e o cacho"""
    p = Peca('bananeira'); R = random.Random(6)
    for x, y, h, n in ((0, 0, 2.5, 8), (.55, .35, 1.8, 7), (-.35, .5, 1.2, 5)):
        ramo(p, [(x, y, -.03), (x, y, h * .4), (x * 1.1, y * 1.1, h)], .13 * (h / 2.5) ** .5, .07, 'folhas_bn', 9, pe=.2)
        for k in range(n): t = k / (n - 1); _folha_coco(p, (x * 1.1, y * 1.1, h - .05), k * 2.39996 + x, 1.3 - .85 * t, (1.75 + .3 * R.random()) * (h / 2.5) ** .6, R, .30, 'folha_bana', cai=.55 + .4 * t, n=5)
    q = Vector((.18, -.12, 2.35)); ramo(p, [(0, 0, 2.45), (.12, -.08, 2.62), q], .035, .03, 'folhas_bn', 6); [p.torno(q + Vector((math.cos(a) * .10, math.sin(a) * .10, -.12 - .10 * j)), (math.cos(a) * .7, math.sin(a) * .7, .8), [(0, 0), (.022, .03), (.022, .12), (0, .16)], 'milho' if j < 2 else 'folhas_bn', 5) for j in range(4) for a in [i * 1.05 + j * .4 for i in range(6)]]; p.torno(q - UP * .55, (0, 0, -1), [(0, 0), (.06, .06), (.05, .14), (0, .24)], 'fruta_mg', 8); p.altura = 1.8; p.pegadas = [ret(-.4, -.2, .7, .7)]; return p
def moita(nome='moita', r=.75, h=1.1, s=3, cels=(('folhas_copa', 3), ('folhas_esc', 1))):
    p = Peca(nome); R = random.Random(s); c = Vector((0, 0, h * .25)); P = [Vector((math.cos(k * 2.4) * r * .55 * (k > 0), math.sin(k * 2.4) * r * .55 * (k > 0), h * (.62 if k == 0 else R.uniform(.35, .5)))) for k in range(6)]; [ramo(p, curvo((q.x * .15, q.y * .15, 0), q, R, .05, 2), .02, .008, 'casca', 4) for q in P]; copada(p, P, c, r * .55, 7, R, list(cels), r * .56); p.altura = h * .8; p.pegadas = [ret(-r * .6, -r * .6, r * .6, r * .6)]; return p
def arvore_ripas():
    """a muda da calçada: a arvorezinha de 3 m com o cercado de quatro ripas"""
    ESPECIES['_nova'] = dict(h=3.1, fuste=1.5, r=.85, tr=(.045, .03), galhos=4, ramos=2, zc=.76, alt=.55, rc=.42, por=5, tam=.40, cels=[('folhas_copa', 1)], casca='casca', s=9); p = arvore('_nova'); p.nome = 'arvore_ripas'; [p.caixa(a * .28 - .025, a * .28 + .025, b * .28 - .025, b * .28 + .025, 0, 1.45, 'madeira') for a in (-1, 1) for b in (-1, 1)]
    for z in (.45, .95, 1.38): [p.caixa(-.30, .30, s * .30 - .01, s * .30 + .01, z, z + .06, 'madeira') for s in (-1, 1)]; [p.caixa(s * .30 - .01, s * .30 + .01, -.30, .30, z, z + .06, 'madeira') for s in (-1, 1)]
    p.face([(-.45, -.45, .02), (.45, -.45, .02), (.45, .45, .02), (-.45, .45, .02)], 'terra_p'); p.altura = 1.45; p.pegadas = [ret(-.32, -.32, .32, .32)]; return p

TODAS = {n: (lambda n=n: arvore(n)) for n in list(ESPECIES)}
TODAS.update(coqueiro=lambda: coqueiro('coqueiro', 8.0, 1.5, 19, 3.6, 4), coqueiro_alto=lambda: coqueiro('coqueiro_alto', 12.5, 3.2, 20, 3.7, 12, 6, .16), coqueiro_anao=lambda: coqueiro('coqueiro_anao', 3.4, .35, 17, 3.2, 7, 11, .17),
             bananeira=bananeira, moita=moita, moita_florida=lambda: moita('moita_florida', .70, 1.0, 5, (('folhas_copa', 2), ('flor_rosa', 1))), arvore_ripas=arvore_ripas)

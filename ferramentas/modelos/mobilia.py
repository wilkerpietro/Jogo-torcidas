"""
O MOBILIÁRIO DA RUA E DA PRAÇA (25/12/2026): lixeira, saco de lixo, engradado, orelhão, trailer, quiosque, academia, parquinho.
A frente olha pro +x, como em toda a oficina.
"""
import math, random
from oficina import Peca, CELULAS
from veiculos import rot, arred, ret
from porta import lona, cartaz, isopor, _monte
from mathutils import Vector

def lixeira():
    """a papeleira de poste: o cano, o cesto basculante com a boca e a tampa"""
    p = Peca('lixeira'); p.tubo((0, 0, 0), (0, 0, 1.15), .03, 'ferro', 7); p.torno((.20, 0, .48), (0, 0, 1), [(0, 0), (.13, 0), (.165, .05), (.185, .42), (.195, .44), (.195, .47), (.16, .47), (.15, .12), (0, .10)], 'plastico_am', 14, mats=['plastico_am'] * 6 + ['escuro', 'escuro']); p.cano([(.02, .19, .92), (.20, .20, 1.10), (.38, .0, 1.12), (.20, -.20, 1.10), (.02, -.19, .92)], .012, 'plastico_am', 5); p.caixa(0, .03, -.12, .12, .70, .78, 'ferro'); p.altura = 1.1; p.pegadas = [ret(-.1, -.2, .4, .2)]; return p
def saco(p, x, y, r, R, mat='saco'):
    """o saco cheio, com o nó em cima e as dobras"""
    n = 10; ant = None; k = p.mat(mat); f = [R.uniform(.86, 1.12) for _ in range(n)]
    for rr, z in ((.62, 0), (.98, .22), (1.0, .55), (.72, .95), (.26, 1.22), (.10, 1.30), (.20, 1.46)):
        an = [p.bm.verts.new((x + r * rr * f[i] * math.cos(2 * math.pi * i / n + z * .3), y + r * rr * f[(i + 3) % n] * math.sin(2 * math.pi * i / n + z * .3), r * z * R.uniform(.96, 1.04))) for i in range(n)]
        if ant:
            for i in range(n): q = p.bm.faces.new([ant[i], ant[(i + 1) % n], an[(i + 1) % n], an[i]]); q.material_index = k; q.smooth = True
        ant = an
    q = p.bm.faces.new(ant); q.material_index = k
def sacos():
    p = Peca('sacos_lixo'); R = random.Random(12); [saco(p, x, y, r, R, m) for x, y, r, m in ((-.30, .10, .30, 'saco'), (.22, .18, .34, 'saco'), (.05, -.24, .28, 'saco_az'), (.48, -.16, .24, 'saco'), (-.46, -.22, .25, 'saco'))]; p.caixa(-.10, .25, .34, .62, 0, .26, 'papelao', gira=rot('Z', 18)); p.altura = .6; p.pegadas = [ret(-.6, -.45, .65, .5)]; return p
def _engradado(p, x, y, z, mat, garrafas=True, gira=0):
    g = rot('Z', gira); c = Vector((x, y, z)); b = lambda a0, a1, b0, b1, c0, c1, m=mat: p.caixa(x + a0, x + a1, y + b0, y + b1, z + c0, z + c1, m, gira=g, centro=c); b(-.25, .25, -.18, .18, 0, .02)
    for s in (-1, 1): b(-.25, .25, s * .175 - .008, s * .175 + .008, 0, .10); b(-.25, .25, s * .175 - .008, s * .175 + .008, .20, .28); b(s * .245 - .008, s * .245 + .008, -.18, .18, 0, .10); b(s * .245 - .008, s * .245 + .008, -.18, .18, .20, .28); [b(s * .245 - .012, s * .245 + .012, t * .172 - .012, t * .172 + .012, 0, .29) for t in (-1, 1)]
    if garrafas: [p.torno(c + g @ Vector((-.19 + i * .095, -.12 + j * .12, .02)), (0, 0, 1), [(.036, 0), (.036, .16), (.014, .23), (.014, .27), (0, .27)], 'garrafa', 7) for i in range(5) for j in range(3)]
def engradados():
    p = Peca('engradados'); [_engradado(p, 0, 0, .29 * k, ('plastico_vm', 'plastico_am')[k % 2], k == 2, (0, 4, -3)[k]) for k in range(3)]; _engradado(p, .02, .42, 0, 'plastico_vm', True, 8); p.altura = .9; p.pegadas = [ret(-.28, -.2, .28, .62)]; return p
def orelhao():
    """o orelhão: a concha de fibra, o poste, o telefone lá dentro"""
    p = Peca('orelhao'); p.tubo((-.28, 0, 0), (-.28, 0, 1.75), .035, 'ferro', 8); n, m = 14, 8; k = p.mat('lona'); G = []
    for j in range(m + 1):
        t = -.55 + (math.pi / 2 + .55) * j / m; G.append([p.bm.verts.new((-.02 - .40 * math.cos(a) * math.cos(t) , .43 * math.sin(a) * math.cos(t), 1.62 + .52 * math.sin(t))) for a in [-1.95 + 3.9 * i / n for i in range(n + 1)]])
    for A, B in zip(G, G[1:]):
        for i in range(n):
            try: f = p.bm.faces.new([A[i], B[i], B[i + 1], A[i + 1]]); f.material_index = k; f.smooth = True; q = [Vector(v.co) for v in (A[i], A[i + 1], B[i + 1], B[i])]; c = Vector((-.02, 0, 1.62)); p.face([c + (v - c) * .955 for v in q], 'plastico_cz')
            except ValueError: pass
    p.caixa(-.36, -.20, -.12, .12, 1.32, 1.72, 'azul', .015); p.caixa(-.20, -.17, -.09, -.04, 1.45, 1.68, 'preto', .01); p.caixa(-.199, -.192, .0, .09, 1.50, 1.64, 'metal'); p.cano([(-.18, -.065, 1.45), (-.12, -.06, 1.25), (-.16, .02, 1.22), (-.20, .05, 1.34)], .008, 'metal', 5); p.altura = 2.1; p.pegadas = [ret(-.42, -.35, .25, .35)]; return p
def trailer():
    """o trailer de lanche: a caixa de canto redondo, a janela com o balcão, o toldo, o engate e o botijão"""
    p = Peca('trailer'); L, W = 2.1, 1.0                    # (o comprido em y: a janela olha pro +x)
    pts = arred([(-L, .42), (L, .42), (L, 2.45), (-L, 2.45)], .32, 4); k = p.mat('lona'); fr = []; tr = []
    for x, l in ((W, fr), (-W, tr)): l += [p.bm.verts.new((x, y, z)) for y, z in pts]
    n = len(pts)
    for i in range(n): f = p.bm.faces.new([tr[i], fr[i], fr[(i + 1) % n], tr[(i + 1) % n]][::-1]); f.material_index = k; f.smooth = True
    for l, inv in ((fr, 0), (tr, 1)): f = p.bm.faces.new(l[::-1] if inv else l); f.material_index = k
    p.caixa(W - .30, W + .012, -1.55, .95, 1.18, 2.08, 'escuro'); [p.caixa(W, W + .03, *q, 'inox') for q in ((-1.60, 1.0, 2.08, 2.13), (-1.60, 1.0, 1.13, 1.18), (-1.60, -1.55, 1.13, 2.13), (.95, 1.0, 1.13, 2.13))]; p.caixa(W, W + .42, -1.6, 1.0, 1.08, 1.13, 'inox', .008); [p.tubo((W, y, .85), (W + .38, y, 1.08), .014, 'ferro', 5) for y in (-1.3, .7)]
    for i in range(8): y = -1.65 + i * 2.7 / 8; lona(p, [(W + 1.15, y, 2.02), (W + 1.15, y + 2.7 / 8, 2.02), (W, y + 2.7 / 8, 2.36), (W, y, 2.36)], 'lona2' if i % 2 else 'vermelho'); lona(p, [(W + 1.15, y, 1.88), (W + 1.15, y + 2.7 / 8, 1.88), (W + 1.15, y + 2.7 / 8, 2.02), (W + 1.15, y, 2.02)], 'lona2' if i % 2 else 'vermelho')
    [p.tubo((W, y, 1.7), (W + 1.12, y, 2.0), .014, 'metal', 5) for y in (-1.62, 1.02)]; p.caixa(-.55, .25, L - .01, L + .02, .55, 2.15, 'plastico_cz', .02); cartaz(p, 'card_lanche', W + .012, 1.45, 1.25, .60, .43, fundo=False); p.caixa(W, W + .012, -2.0, 2.0, .55, .72, 'vermelho'); p.caixa(-W - .012, -W, -2.0, 2.0, .55, .72, 'vermelho')
    [p.torno((s * (W - .08), 0, .32), (s, 0, 0), [(0, -.16), (.30, -.16), (.32, -.08), (.30, 0), (.18, .01), (0, .01)], 'pneu', 16, mats=['pneu'] * 3 + ['plastico_cz'] * 2) for s in (1, -1)]; p.caixa(-.15, .15, -1.9, 1.9, .34, .44, 'ferro'); p.tubo((0, -L, .40), (0, -L - .85, .40), .035, 'ferro', 6); p.tubo((0, -L - .75, .40), (0, -L - .75, 0), .03, 'ferro', 6); p.torno((.45, -L - .28, .0), (0, 0, 1), [(.15, .03), (.18, .08), (.18, .42), (.12, .50), (.05, .52), (.05, .58), (0, .58)], 'azul', 14)
    [p.torno((W + .22, .2 + i * .14, 1.13), (0, 0, 1), [(.032, 0), (.032, .14), (.012, .18), (0, .18)], m, 8) for i, m in enumerate(('plastico_vm', 'plastico_am', 'isopor'))]; p.altura = 2.5; p.pegadas = [ret(-1.05, -2.2, 1.1, 2.15)]; return p
def quiosque():
    """o quiosque de alvenaria: o balcão em volta, as banquetas, o telhado de quatro águas com beiral, a geladeira"""
    p = Peca('quiosque'); p.caixa(-1.3, 1.3, -1.5, 1.5, 0, .06, 'concreto'); [p.caixa(*q, 0, 1.02, 'lona') for q in ((1.12, 1.30, -1.5, 1.5), (-1.3, 1.3, -1.5, -1.34), (-1.3, 1.3, 1.34, 1.5))]; p.caixa(-1.3, -1.16, -1.5, 1.5, 0, 2.5, 'lona'); [p.caixa(*q, 1.02, 1.08, 'granito', .01) for q in ((1.0, 1.55, -1.7, 1.7), (-1.2, 1.1, -1.7, -1.2), (-1.2, 1.1, 1.2, 1.7))]
    [p.caixa(x - .07, x + .07, y - .07, y + .07, 1.0, 2.5, 'madeira') for x in (1.15, -.9) for y in (-1.38, 1.38)]; b, z, h = (2.0, 2.15), 2.48, .95; q = [(b[0], -b[1]), (b[0], b[1]), (-b[0] + .3, b[1]), (-b[0] + .3, -b[1])]
    for i in range(4):
        a, c = q[i], q[(i + 1) % 4]; m = 9
        for j in range(m): u = [(a[k] + (c[k] - a[k]) * t / m) for t in (j, j + 1) for k in (0, 1)]; p.face([(u[0], u[1], z), (u[2], u[3], z), (.15, 0, z + h)], 'telha' if j % 2 else 'telha2')
    p.face([(x, y, z - .02) for x, y in q[::-1]], 'madeira'); [p.caixa(min(a[0], c[0]) - .03, max(a[0], c[0]) + .03, min(a[1], c[1]) - .03, max(a[1], c[1]) + .03, z - .10, z + .02, 'madeira') for a, c in zip(q, q[1:] + q[:1])]
    p.caixa(-1.1, -.50, -1.1, -.4, .06, 1.95, 'vermelho', .03); p.caixa(-.498, -.49, -1.02, -.48, .55, 1.80, 'vidro_cl'); [p.caixa(-1.14, -.90, .0, 1.2, 1.3 + k * .4, 1.33 + k * .4, 'madeira') for k in (0, 1)]; [p.torno((-1.02, .12 + i * .14, 1.33 + k * .4), (0, 0, 1), [(.032, 0), (.032, .17), (.012, .23), (0, .23)], ('garrafa', 'cerveja', 'plastico_vm')[(i + k) % 3], 7) for k in (0, 1) for i in range(8)]
    for y in (-1.0, -.2, .6, 1.3): p.torno((1.85, y, 0), (0, 0, 1), [(.16, 0), (.16, .02), (.03, .04), (.03, .66), (.16, .68), (.16, .74), (0, .74)], 'ferro', 10, mats=['ferro'] * 4 + ['vermelho'] * 2)
    cartaz(p, 'card_bebida', 1.31, -.75, .22, .70, .50, fundo=False); cartaz(p, 'card_lanche', 1.31, .55, .22, .70, .50, fundo=False); p.altura = 2.9; p.pegadas = [ret(-1.35, -1.7, 1.6, 1.7)]; return p
def academia():
    """a academia ao ar livre: cinco aparelhos de cano, cada um diferente"""
    p = Peca('academia'); A, B = 'plastico_am', 'plastico_az'
    def pe(y, x=0): p.torno((x, y, 0), (0, 0, 1), [(.14, 0), (.14, .015), (.05, .02)], 'ferro', 10)
    # o simulador de caminhada: os dois pêndulos
    y = -3.0; [pe(y + s * .42) for s in (-1, 1)]; [p.tubo((0, y + s * .42, 0), (0, y + s * .42, 1.35), .045, B, 8) for s in (-1, 1)]; p.tubo((0, y - .42, 1.30), (0, y + .42, 1.30), .04, B, 8); [(p.tubo((0, y + s * .20, 1.28), (s * .30, y + s * .20, .22), .03, A, 7), p.caixa(s * .30 - .16, s * .30 + .16, y + s * .20 - .07, y + s * .20 + .07, .18, .22, 'preto', .01)) for s in (-1, 1)]; p.tubo((.32, y - .35, 1.12), (.32, y + .35, 1.12), .02, A, 6); [p.tubo((0, y + s * .35, 1.12), (.32, y + s * .35, 1.12), .02, A, 6) for s in (-1, 1)]
    # a remada
    y = 0; pe(y, -.4); p.tubo((-.4, y, 0), (-.4, y, .55), .05, B, 8); p.caixa(-.58, -.22, y - .18, y + .18, .55, .60, 'preto', .02); p.cano([(-.4, y, .30), (.25, y, .30), (.55, y, .65), (.45, y, 1.10)], .035, B, 7); p.tubo((.45, y - .28, 1.10), (.45, y + .28, 1.10), .02, A, 7); [p.caixa(.30, .42, y + s * .16 - .06, y + s * .16 + .06, .24, .30, 'preto') for s in (-1, 1)]
    # o surfe
    y = 3.0; pe(y); p.tubo((0, y, 0), (0, y, 1.55), .05, B, 8); p.tubo((0, y - .45, 1.50), (0, y + .45, 1.50), .035, B, 7); p.cano([(.0, y, 1.35), (.42, y, 1.25), (.42, y, .28)], .03, A, 7); p.caixa(.26, .58, y - .22, y + .22, .22, .27, 'preto', .015); p.tubo((.06, y - .30, 1.12), (.06, y + .30, 1.12), .02, A, 6)
    # a barra dupla e o volante
    y = -1.5; x = -2.4; [pe(y + s * .7, x) for s in (-1, 1)]; [p.tubo((x, y + s * .7, 0), (x, y + s * .7, h), .045, A, 8) for s, h in ((-1, 2.1), (1, 2.1))]; p.tubo((x, y - .7, 2.05), (x, y + .7, 2.05), .025, 'metal', 7); p.tubo((x, y - .7, 1.2), (x, y + .7, 1.2), .025, 'metal', 7)
    y = 1.5; pe(y, x); p.tubo((x, y, 0), (x, y, 1.6), .05, A, 8)
    for s in (-1, 1): c = (x + .14, y + s * .30, 1.35); p.cano([(c[0], c[1] + .26 * math.cos(a), c[2] + .26 * math.sin(a)) for a in [2 * math.pi * k / 12 for k in range(13)]], .016, B, 5); [p.tubo((c[0], c[1], c[2]), (c[0], c[1] + .26 * math.cos(a), c[2] + .26 * math.sin(a)), .010, B, 4) for a in (.5, 2.6, 4.7)]
    p.tubo((x, y - .30, 1.35), (x, y + .30, 1.35), .03, A, 6); p.altura = 1.6; p.pegadas = [ret(-2.8, -3.5, .7, 3.5)]; return p
def parquinho():
    """o parquinho: a casinha com o escorregador, o balanço de dois, a gangorra e o gira-gira"""
    p = Peca('parquinho'); p.caixa(-3.05, 3.05, -4.05, 4.05, 0, .10, 'madeira'); p.face([(2.95, -3.95, .105), (2.95, 3.95, .105), (-2.95, 3.95, .105), (-2.95, -3.95, .105)], 'areia_p')
    [p.tubo((x, y, .1), (x, y, 2.9), .055, 'plastico_vm', 7) for x in (-2.4, -1.4) for y in (-3.2, -2.2)]; p.caixa(-2.45, -1.35, -3.25, -2.15, 1.40, 1.47, 'madeira'); q = [(-2.6, -3.4), (-1.2, -3.4), (-1.2, -2.0), (-2.6, -2.0)]; [p.face([(*q[i], 2.85), (*q[(i + 1) % 4], 2.85), (-1.9, -2.7, 3.5)], 'plastico_az') for i in range(4)]; p.face([(*k, 2.84) for k in q[::-1]], 'plastico_az'); [p.tubo((-2.4, y, 2.0), (-1.4, y, 2.0), .02, 'plastico_am', 5) for y in (-3.2,)]; p.tubo((-2.4, -3.2, 2.0), (-2.4, -2.2, 2.0), .02, 'plastico_am', 5)
    e = [(-1.35, 1.47), (-.6, 1.15), (.4, .50), (1.0, .28), (1.4, .26)]
    for (x0, z0), (x1, z1) in zip(e, e[1:]): lona(p, [(x0, -3.05, z0), (x1, -3.05, z1), (x1, -2.35, z1), (x0, -2.35, z0)], 'plastico_am'); [lona(p, [(x0, y, z0), (x1, y, z1), (x1, y, z1 + .16), (x0, y, z0 + .16)], 'plastico_am') for y in (-3.05, -2.35)]
    [p.tubo((-2.42, -2.10 + .0, .3 + .27 * k), (-1.98 + .0, -2.10, .3 + .27 * k), .018, 'metal', 5) for k in range(5)]; [p.tubo((x, -2.0, .1), (x, -2.14, 1.75), .022, 'metal', 6) for x in (-2.42, -1.98)]
    for y in (.0, 3.0): [p.tubo((s * .75 - 1.3, y, .1), (-1.3, y, 2.4), .05, 'plastico_az', 7) for s in (-1, 1)]
    p.tubo((-1.3, 0, 2.38), (-1.3, 3.0, 2.38), .05, 'plastico_az', 7)
    for y in (.9, 2.1): [p.tubo((-1.3, y + s * .22, 2.36), (-1.3, y + s * .22, .55), .008, 'metal', 3) for s in (-1, 1)]; p.caixa(-1.42, -1.18, y - .25, y + .25, .52, .55, 'preto', .01)
    p.tubo((1.5, -.6, .1), (1.5, -.6, .55), .06, 'plastico_vm', 7); p.tubo((.35, -.6, .38), (2.65, -.6, .82), .05, 'plastico_am', 7); [p.caixa(x - .14, x + .14, -.72, -.48, z, z + .04, 'preto', .01) for x, z in ((.45, .45), (2.55, .86))]; [p.tubo((x, -.75, z + .28), (x, -.45, z + .28), .016, 'metal', 5) for x, z in ((.75, .50), (2.25, .78))]
    p.torno((1.5, 2.2, .1), (0, 0, 1), [(.08, 0), (.08, .22), (.85, .24), (.85, .29), (0, .29)], 'plastico_vm', 18); [p.cano([(1.5 + .78 * math.cos(a), 2.2 + .78 * math.sin(a), .38), (1.5 + .78 * math.cos(a), 2.2 + .78 * math.sin(a), 1.0), (1.5, 2.2, 1.0)], .02, 'plastico_am', 5) for a in [k * math.pi / 2 for k in range(4)]]
    p.altura = 2.4; p.pegadas = [ret(-2.6, -3.4, 1.45, -2.0), ret(-2.2, -.2, -.4, 3.2), ret(.3, -.9, 2.7, -.3), ret(.6, 1.3, 2.4, 3.1)]; return p
TODAS = dict(lixeira=lixeira, sacos_lixo=sacos, engradados=engradados, orelhao=orelhao, trailer=trailer, quiosque=quiosque, academia=academia, parquinho=parquinho)

"""
A PRAIA (28/12/2026): o que fica na areia e no calçadão. A frente olha pro +x; medidas de verdade (a quadra de vôlei tem 16 × 8 m, a jangada 6 m).
"""
import math, random
from oficina import Peca, CELULAS
from veiculos import rot, ret
from porta import lona, cartaz, isopor, guarda_sol
from mathutils import Vector
UP = Vector((0, 0, 1))

def _cadeira(p, x, y, g, m='lona'):
    """a cadeira de praia baixa, de alumínio e lona"""
    c, s = math.cos(g), math.sin(g); P = lambda a, b, z: (x + a * c - b * s, y + a * s + b * c, z)
    for k in (-.27, .27): p.tubo(P(.28, k, .0), P(-.34, k, .74), .012, 'inox', 5); p.tubo(P(-.24, k, .0), P(.26, k, .34), .012, 'inox', 5); p.tubo(P(-.18, k, .50), P(.24, k, .46), .016, 'branco', 5)
    for a, b in (((.26, .30), (-.10, .20)), ((-.10, .20), (-.36, .78))):
        q = [P(a[0], -.26, a[1]), P(a[0], .26, a[1]), P(b[0], .26, b[1]), P(b[0], -.26, b[1])]; lona(p, q, m)
def guarda_sol_praia():
    """o guarda-sol fincado na areia, duas cadeiras, a canga estendida, o isopor e o balde"""
    p = Peca('guarda_sol_praia'); guarda_sol(p, 0, 0, 1.15, 2.15, pe=False); [_cadeira(p, *q) for q in ((.35, -.72, .25), (.20, .70, -.15, 'lona2'))]; q = [(1.05, -.45, .012), (1.05, .45, .012), (2.65, .55, .012), (2.65, -.35, .012)]; p.face(q, 'lona2')
    for k in (1, 3, 5): a = k / 7; b = (k + 1) / 7; p.face([(1.05 + 1.6 * a, -.45 + .10 * a, .016), (1.05 + 1.6 * b, -.45 + .10 * b, .016), (1.05 + 1.6 * b, .45 + .10 * b, .016), (1.05 + 1.6 * a, .45 + .10 * a, .016)][::1], 'lona')
    isopor(p, -.55, .05, gira=20); p.torno((-.2, -1.35, 0), (0, 0, 1), [(.09, 0), (.12, .20), (.13, .20), (.10, .16), (0, .16)], 'plastico_vm', 10); [p.caixa(1.0 + i * .02, 1.24 + i * .02, .72 + i * .14, .82 + i * .14, 0, .025, 'plastico_az', .01) for i in (0, 1)]; p.altura = 1.0; p.pegadas = [ret(-.75, -1.0, .7, 1.0)]; return p
def _palha(p, x0, x1, y0, y1, z0, z1, beira=.45, cu=.35):
    """o telhado de palha de quatro águas: as fiadas em degrau, a franja caída na beira"""
    R = random.Random(int(x1 * 100)); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; hx, hy = (x1 - x0) / 2 + beira, (y1 - y0) / 2 + beira; N = 6; rx, ry = max(0, hx - hy) + .10, max(0, hy - hx) + .10
    for i in range(N):
        a, b = i / N, (i + 1) / N; q = lambda t, d=0: [(cx + sx * (hx + (rx - hx) * t), cy + sy * (hy + (ry - hy) * t), z0 + (z1 - z0) * t ** (1 + cu) + d) for sx, sy in ((1, -1), (1, 1), (-1, 1), (-1, -1))]; A, B = q(max(0, a - .07), .07), q(b, .0)
        for k in range(4):
            j = (k + 1) % 4; m = max(2, round((Vector(A[j]) - Vector(A[k])).length / .45))
            for u in range(m): e = lambda P, t: tuple(Vector(P[k]).lerp(Vector(P[j]), t)); p.face([e(A, u / m), e(A, (u + 1) / m), e(B, (u + 1) / m), e(B, u / m)], 'palha_p' if R.random() < .6 else 'palha_p2')
    A = q(0, .06)
    for k in range(4):
        j = (k + 1) % 4; a, b = Vector(A[k]), Vector(A[j]); m = round((b - a).length / .11); [p.face([a.lerp(b, u / m), a.lerp(b, (u + 1) / m), a.lerp(b, (u + .8) / m) - UP * R.uniform(.18, .38), a.lerp(b, (u + .2) / m) - UP * R.uniform(.18, .38)][::-1], 'palha_p2' if u % 3 else 'palha_p') for u in range(m)]
    p.face([(cx + sx * (hx - .1), cy + sy * (hy - .1), z0 - .01) for sx, sy in ((1, -1), (-1, -1), (-1, 1), (1, 1))], 'palha_p2')
def barraca_palha():
    """a barraca de praia de tronco e palha: o balcão de tábua, os cocos, o isopor, o cardápio e as banquetas"""
    p = Peca('barraca_palha'); R = random.Random(4); [p.cano([(x, y, 0), (x * 1.01, y * .99, 1.2), (x, y, 2.5)], .075, 'casca', 7) for x in (-1.7, 1.7) for y in (-2.2, 2.2)]; [p.tubo((x, -2.4, 2.45), (x, 2.4, 2.45), .055, 'casca', 6) for x in (-1.7, 1.7)]; [p.tubo((-1.9, y, 2.5), (1.9, y, 2.5), .055, 'casca', 6) for y in (-2.2, 0, 2.2)]; _palha(p, -1.7, 1.7, -2.2, 2.2, 2.42, 3.75)
    for i in range(18): y = -2.1 + i * .235; p.caixa(1.52, 1.56, y, y + .21, .05, 1.0 + R.uniform(-.02, .02), ('madeira', 'madeira_esc')[i % 3 == 0], .006)
    p.caixa(1.25, 1.80, -2.2, 2.2, 1.0, 1.05, 'madeira', .01)
    for i in range(18): y = -2.1 + i * .235; p.caixa(-1.72, -1.68, y, y + .21, .05, 1.7, 'madeira_esc' if i % 4 == 0 else 'madeira', .006)
    [p.torno((1.42 + (i % 2) * .17, -1.7 + i * .15, 1.05), (.1, .1, 1), [(0, 0), (.09, .04), (.115, .11), (.08, .19), (0, .23)], 'folhas' if i % 3 else 'milho', 8) for i in range(7)]; [p.torno((1.5, .1 + i * .13, 1.05), (0, 0, 1), [(.032, 0), (.032, .15), (.013, .21), (.013, .25), (0, .25)], ('garrafa', 'cerveja')[i % 2], 7) for i in range(6)]
    isopor(p, -.6, -1.4, .8, .55, .5); p.caixa(-1.5, -.8, .1, 1.6, .02, .86, 'branco', .03); p.caixa(-1.52, -.78, .08, 1.62, .86, .91, 'vermelho', .02); cartaz(p, 'card_praia', 1.86, 1.35, 1.25, .80, .58); cartaz(p, 'barraca', 1.80, 0, 2.10, 2.2, .34)
    for y in (-1.5, -.6, .4, 1.3): p.torno((2.25, y, 0), (0, 0, 1), [(.14, 0), (.10, .5), (.16, .52), (.16, .57), (0, .57)], 'casca', 9)
    p.altura = 2.4; p.pegadas = [ret(-1.8, -2.3, 1.85, 2.3)]; return p
def posto_salva():
    """o posto do guarda-vidas: a cabine sobre quatro pés, a escada, a varanda, a boia e a bandeira"""
    p = Peca('posto_salva'); A = 2.3; [p.tubo((x * 1.12, y * 1.12, 0), (x, y, A), .07, 'branco', 7) for x in (-1.15, 1.15) for y in (-1.15, 1.15)]
    for y in (-1.2, 1.2): p.tubo((-1.25, y, .4), (1.18, y, A - .2), .035, 'branco', 5); p.tubo((1.25, y, .4), (-1.18, y, A - .2), .035, 'branco', 5)
    p.caixa(-1.4, 1.5, -1.4, 1.4, A - .10, A, 'madeira', .01); p.caixa(-1.3, .45, -1.2, 1.2, A, A + 2.05, 'vermelho', .02); p.caixa(.44, .47, -1.05, .35, A + .95, A + 1.75, 'vidro'); p.caixa(.44, .48, .50, 1.05, A + .02, A + 1.85, 'amarelo'); [p.caixa(-.95, .05, s * 1.205 - .012, s * 1.205 + .012, A + .95, A + 1.7, 'vidro') for s in (-1, 1)]
    p.caixa(-1.6, 1.55, -1.5, 1.5, A + 2.05, A + 2.13, 'amarelo', .02); cartaz(p, 'salva', .485, -.1, A + 1.80, 1.75, .24, fundo=False); [cartaz(p, 'salva', -.42, s * 1.225, A + .35, 1.5, .24, s * 90, fundo=False) for s in (-1, 1)]
    for a, b in (((1.45, -1.35), (1.45, .55)), ((.45, -1.35), (1.45, -1.35)), ((.45, 1.35), (1.45, 1.35))): [p.tubo((*a, A + z), (*b, A + z), .022, 'branco', 5) for z in (.5, .95)]; [p.tubo((*q, A), (*q, A + .95), .025, 'branco', 5) for q in (a, b)]
    [p.tubo((2.35, y, 0), (1.45, y, A), .03, 'madeira', 5) for y in (.62, 1.28)]; [p.caixa(2.35 - .9 * t - .06, 2.35 - .9 * t + .06, .62, 1.28, A * t - .02, A * t + .01, 'madeira') for t in [i / 8 for i in range(1, 8)]]
    P = [(1.53, -.75 + .27 * math.cos(a), A + .55 + .27 * math.sin(a)) for a in [i * 6.2832 / 14 for i in range(15)]]; [p.tubo(a, b, .055, 'laranja' if i % 4 else 'branco', 7) for i, (a, b) in enumerate(zip(P, P[1:]))]; p.tubo((-1.3, 1.3, A + 2.1), (-1.3, 1.3, A + 3.7), .02, 'inox', 5); lona(p, [(-1.3, 1.3, A + 3.2), (-.5, 1.42, A + 3.15), (-.5, 1.42, A + 3.6), (-1.3, 1.3, A + 3.65)], 'amarelo'); p.altura = 4.3; p.pegadas = [ret(-1.4, -1.4, 1.5, 1.4)]; return p
def rede_volei(W=8.0, L=16.0):
    """a quadra de vôlei de praia: a rede de 2,43 m nos dois postes com o estai e a fita azul da marcação no chão"""
    p = Peca('rede_volei'); a = W / 2 + .75; z0, z1 = 1.43, 2.43
    for s in (-1, 1): p.tubo((0, s * a, 0), (0, s * a, 2.55), .05, 'amarelo', 8); p.tubo((0, s * a, 2.45), (0, s * (a + 1.4), .02), .008, 'corda', 4); p.caixa(-.09, .09, s * a - .09, s * a + .09, .1, 1.8, 'plastico_az', .02)
    n = 42; [p.tubo((0, -a + .05 + i * (2 * a - .1) / n, z0), (0, -a + .05 + i * (2 * a - .1) / n, z1), .005, 'preto', 3, tampas=False) for i in range(n + 1)]; [p.tubo((0, -a, z0 + k * .167), (0, a, z0 + k * .167), .005, 'preto', 3, tampas=False) for k in range(1, 6)]; [p.caixa(-.012, .012, -a, a, z - .035, z + .035, 'branco') for z in (z0, z1)]; [p.caixa(-.015, .015, s * W / 2 - .03, s * W / 2 + .03, z0, z1 + .02, 'vermelho') for s in (-1, 1)]
    for s in (-1, 1): p.caixa(s * L / 2 - .03, s * L / 2 + .03, -W / 2, W / 2, 0, .022, 'plastico_az'); p.caixa(-L / 2, L / 2, s * W / 2 - .03, s * W / 2 + .03, 0, .022, 'plastico_az')
    p.torno((1.8, .9, 0), (0, 0, 1), [(0, 0), (.07, .02), (.105, .105), (.07, .19), (0, .21)], 'amarelo', 10); p.altura = 2.4; p.pegadas = [ret(-.1, -a - .1, .1, a + .1)]; return p
def _casco(p, S, mat, matd, faixa=None):
    """o casco aberto por seções (x, meia boca, quilha, borda): por fora, por dentro e a borda"""
    k = 5; per = lambda s, d=0: [(s[0], (s[1] - d) * math.sin(math.pi / 2 * i / k) ** .8, s[2] + d + (s[3] - s[2] - d) * (1 - math.cos(math.pi / 2 * i / k)) ** 1.1) for i in range(k + 1)]
    for a, b in zip(S, S[1:]):
        for d, m in ((0, mat), (.05, matd)):
            A, B = per(a, d), per(b, d)
            for i in range(k):
                for s in (-1, 1): q = [(x, s * y, z) for x, y, z in (A[i], B[i], B[i + 1], A[i + 1])]; q = q if (s > 0) == (d == 0) else q[::-1]; q = q[::-1] if d == 0 else q[::-1]; p.face(q, faixa if faixa and d == 0 and i == k - 1 else m, liso=True)
        A, B, C, D = per(a)[-1], per(b)[-1], per(b, .05)[-1], per(a, .05)[-1]
        for s in (-1, 1): q = [(x, s * y, z + .001) for x, y, z in (A, B, C, D)]; p.face(q if s < 0 else q[::-1], 'madeira'); p.face([(x, y, z) for x, y, z in (q[::-1] if s < 0 else q)], 'madeira')
def barco_pesca():
    """o barco de pesca de 7 m na areia: o casco de tábua pintada, a casinha, o mastro, o motor e as escoras"""
    p = Peca('barco_pesca'); S = [(-3.4, .85, .55, 1.30), (-2.6, 1.08, .35, 1.22), (-1.2, 1.20, .25, 1.20), (.4, 1.18, .25, 1.24), (1.8, .92, .32, 1.38), (2.9, .45, .50, 1.62), (3.6, .03, .80, 1.85)]; _casco(p, S, 'lona', 'azul', 'lona2'); a = S[0]; pts = [(a[0], s * a[1] * math.sin(math.pi / 2 * i / 5) ** .8, a[2] + (a[3] - a[2]) * (1 - math.cos(math.pi / 2 * i / 5)) ** 1.1) for s, r in ((1, range(5, -1, -1)), (-1, range(1, 6))) for i in r]; p.face(pts, 'lona'); p.face(pts[::-1], 'azul')
    p.caixa(-3.2, 2.0, -.8, .8, .62, .66, 'madeira_esc'); p.caixa(-2.6, -.9, -.70, .70, .66, 2.30, 'branco', .02); p.caixa(-2.8, -.6, -.82, .82, 2.30, 2.36, 'lona', .02); p.caixa(-.905, -.885, -.55, .55, 1.55, 2.1, 'vidro'); [p.caixa(-2.3, -1.2, s * .705 - .01, s * .705 + .01, 1.55, 2.05, 'vidro') for s in (-1, 1)]; p.tubo((.6, 0, .6), (.6, 0, 4.3), .045, 'madeira', 7); p.tubo((.6, 0, 1.6), (-2.6, 0, 2.7), .03, 'madeira', 6); [p.tubo((.6, 0, 4.2), q, .008, 'corda', 4) for q in ((3.5, 0, 1.8), (-3.3, .7, 1.3), (-3.3, -.7, 1.3))]
    [p.caixa(x - .06, x + .06, s * .95 - .06, s * .95 + .06, 0, .62, 'madeira', gira=rot('X', s * 22)) for x in (-1.8, .8) for s in (-1, 1)]; [p.tubo((x, -1.3, .13), (x, 1.3, .13), .12, 'casca', 8) for x in (-1.9, .9)]; [p.torno((1.4 + i * .3, -.3 + .3 * (i % 2), .66), (0, 0, 1), [(.13, 0), (.15, .25), (0, .27)], 'plastico_am' if i % 2 else 'plastico_az', 8) for i in range(3)]
    p.altura = 1.6; p.pegadas = [ret(-3.4, -1.2, 2.9, 1.2)]; return p
def jangada():
    """a jangada de vela de 6 m puxada na areia, nos rolos: os paus do casco, os bancos, o mastro e a vela"""
    p = Peca('jangada'); [p.cano([(-2.9, y, .34), (0, y, .30), (1.9, y, .34), (2.9, y * .75, .52)], .15, 'madeira' if i % 2 else 'madeira_esc', 8) for i, y in enumerate((-.62, -.31, 0, .31, .62))]; [p.tubo((x, -1.1, .09), (x, 1.1, .09), .09, 'casca', 8) for x in (-1.6, .2, 1.7)]
    for x, h in ((-1.9, .45), (.9, .40)): [p.tubo((x, s * .5, .4), (x, s * .5, .45 + h), .03, 'madeira', 5) for s in (-1, 1)]; p.caixa(x - .14, x + .14, -.62, .62, .43 + h, .48 + h, 'madeira', .01)
    M_ = [(.9, 0, .45), (.95, 0, 2.6), (.75, 0, 4.6), (.35, 0, 5.5)]; p.cano(M_, .045, 'bambu', 7); p.tubo((.88, 0, 1.25), (-2.9, .55, 1.65), .035, 'bambu', 6)
    n = 8; ponta = Vector((-2.8, .53, 1.72)); base = [Vector(M_[0]) + UP * .85, Vector(M_[1]), Vector(M_[2]), Vector(M_[3])]; mast = lambda t: base[int(min(2, t * 3))].lerp(base[int(min(2, t * 3)) + 1], t * 3 - int(min(2, t * 3)))
    for i in range(n):
        for j in range(6):
            q = []
            for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)): t, u = a / n, b / 6; v = mast(t).lerp(ponta.lerp(mast(1), t), u); q.append(v + Vector((0, .42 * math.sin(math.pi * u) * math.sin(math.pi * min(1, t * .9 + .1)), 0)))
            q = [v for k, v in enumerate(q) if all((v - w).length > 1e-3 for w in q[:k])]
            if len(q) > 2: m = 'lona' if i in (2, 3) else 'lona2'; p.face(q, m, liso=True); p.face([v - Vector((0, .006, 0)) for v in q[::-1]], m, liso=True)
    p.altura = .9; p.pegadas = [ret(-2.9, -.8, 2.9, .8)]; return p
def pranchas():
    """as pranchas de surfe em pé no suporte de madeira"""
    p = Peca('pranchas'); [p.caixa(-.35, .35, s * 1.35 - .04, s * 1.35 + .04, 0, .08, 'madeira') for s in (-1, 1)]; [p.tubo((-.15, -1.4, z), (-.15, 1.4, z), .035, 'madeira', 6) for z in (.5, 1.25)]; [p.tubo((-.15, s * 1.35, 0), (-.15, s * 1.35, 1.3), .035, 'madeira', 6) for s in (-1, 1)]
    for i, m in enumerate(('lona', 'branco', 'amarelo', 'lona2', 'plastico_az')):
        y = -1.08 + i * .54; h = 1.95 + .12 * (i % 3); g = lambda t: (.255 * math.sin(math.pi * min(1, t * .93 + .06)) ** .62); n = 12; pt = lambda t, s, d: (.10 - .26 * t + d + .05 * t * t, y + s * g(t), .03 + h * t)
        for d, inv in ((.03, 0), (-.03, 1)):
            for k in range(n): q = [pt(k / n, -1, d), pt(k / n, 1, d), pt((k + 1) / n, 1, d), pt((k + 1) / n, -1, d)]; p.face(q[::-1] if inv else q, m, liso=True)
        for s in (-1, 1):
            for k in range(n): q = [pt(k / n, s, -.03), pt((k + 1) / n, s, -.03), pt((k + 1) / n, s, .03), pt(k / n, s, .03)]; p.face(q if s < 0 else q[::-1], 'branco', liso=True)
        p.caixa(.125 - .26 * .5 + .008, .125 - .26 * .5 + .016, y - .012, y + .012, .3, h * .9, 'madeira', gira=rot('Y', -7.0))
    p.altura = 1.9; p.pegadas = [ret(-.4, -1.45, .35, 1.45)]; return p
def chuveirao():
    p = Peca('chuveirao'); p.caixa(-.75, .75, -.75, .75, 0, .06, 'concreto', .015); p.torno((0, 0, .06), (0, 0, 1), [(.08, 0), (.05, .05), (.05, 2.25), (0, 2.27)], 'inox', 10)
    for s in (-1, 1): p.cano([(0, 0, 2.15), (0, s * .30, 2.28), (0, s * .52, 2.20)], .022, 'inox', 6); p.torno((0, s * .52, 2.20), (0, 0, -1), [(.02, 0), (.09, .05), (.09, .07), (0, .07)], 'inox', 10); p.torno((.05, s * .02, 1.1), (1, s * .8, 0), [(.03, 0), (.03, .05), (0, .05)], 'inox', 8)
    p.altura = 2.2; p.pegadas = [ret(-.12, -.12, .12, .12)]; return p
def carrinho_picole():
    """o carrinho de picolé com a sombrinha"""
    p = Peca('carrinho_picole'); p.caixa(-.55, .45, -.33, .33, .32, .92, 'lona2', .05); p.caixa(-.57, .47, -.35, .35, .90, .96, 'lona', .02); [p.torno((x, y, .97), (0, 0, 1), [(.12, 0), (.12, .03), (.03, .05), (0, .06)], 'inox', 10) for x, y in ((-.25, 0), (.15, 0))]; [cartaz(p, 'picole', -.05, s * .335, .50, .84, .26, s * 90, fundo=False) for s in (-1, 1)]; [p.torno((-.28, s * .38, .26), (0, s, 0), [(.17, -.03), (.26, -.03), (.26, .03), (.17, .03), (0, .02)], 'pneu', 14, mats=['cromo', 'pneu', 'pneu', 'cromo']) for s in (-1, 1)]; p.tubo((.36, 0, .32), (.36, 0, .04), .03, 'inox', 6); p.cano([(-.55, -.25, .85), (-.85, -.25, .98), (-.85, .25, .98), (-.55, .25, .85)], .018, 'inox', 6)
    guarda_sol(p, .05, 0, .85, 2.05, pe=False); p.altura = 1.0; p.pegadas = [ret(-.9, -.4, .5, .4)]; return p
def rede_pesca():
    """a rede de pesca secando nas estacas, com as boias"""
    p = Peca('rede_pesca'); R = random.Random(2); [p.tubo((0, y, 0), (.05, y, 1.75), .04, 'casca', 6) for y in (-3, -1, 1, 3)]; f = lambda u, v: (.12 * math.sin(u * 7) * v + .35 * v * v, -3 + 6 * u, 1.65 - .22 * abs(math.sin(u * 3 * math.pi)) - 1.45 * v); n, m = 40, 9
    for i in range(n + 1): [p.tubo(f(i / n, j / m), f(i / n, (j + 1) / m), .005, 'corda', 3, tampas=False) for j in range(0, m, 3)] if 0 else p.cano([f(i / n, j / 4) for j in range(5)], .005, 'corda', 3)
    for j in range(1, m + 1): p.cano([f(i / 20, j / m) for i in range(21)], .005, 'corda', 3)
    p.cano([f(i / 20, 0) for i in range(21)], .012, 'corda', 4); [p.torno(f(i / 14, 0), (0, 1, 0), [(0, -.06), (.045, -.03), (.045, .03), (0, .06)], 'laranja' if i % 3 else 'branco', 7) for i in range(15)]; p.altura = 1.5; p.pegadas = [ret(-.1, -3.05, .45, 3.05)]; return p
def pedras(nome='pedras', s=1, n=9):
    """o monte de pedra do espigão: blocos de 1 a 2 m encaixados"""
    p = Peca(nome); R = random.Random(s)
    for i in range(n):
        r = R.uniform(.65, 1.15) if i else 1.35; a = i * 2.39996; d = 0 if not i else R.uniform(1.0, 1.9); c = Vector((math.cos(a) * d, math.sin(a) * d * 1.1, r * .32)); e = Vector((R.uniform(.8, 1.25), R.uniform(.8, 1.25), R.uniform(.55, .8))) * r; g = rot('Z', R.uniform(0, 180)) @ rot('X', R.uniform(-20, 20)); K = 7; an = []
        for j, (k, h) in enumerate(((.62, -.9), (.98, -.35), (.92, .35), (.55, .85))): an.append([c + g @ Vector((math.cos(6.2832 * q / K + j * .3) * k * e.x * R.uniform(.84, 1.1), math.sin(6.2832 * q / K + j * .3) * k * e.y * R.uniform(.84, 1.1), h * e.z * R.uniform(.88, 1.08))) for q in range(K)])
        m = ('pedra_p', 'pedra_p2')[i % 2]
        for A, B in zip(an, an[1:]): [p.face([A[q], A[(q + 1) % K], B[(q + 1) % K]], m) and p.face([A[q], B[(q + 1) % K], B[q]], m) for q in range(K)]
        t = sum(an[-1], Vector()) / K + g @ Vector((0, 0, e.z * .12)); [p.face([an[-1][q], an[-1][(q + 1) % K], t], m) for q in range(K)]
    p.altura = 1.3; p.pegadas = [ret(-2, -2.1, 2, 2.1)]; return p
TODAS = dict(guarda_sol_praia=guarda_sol_praia, barraca_palha=barraca_palha, posto_salva=posto_salva, rede_volei=rede_volei, barco_pesca=barco_pesca, jangada=jangada, pranchas=pranchas, chuveirao=chuveirao, carrinho_picole=carrinho_picole, rede_pesca=rede_pesca, pedras=pedras, pedras2=lambda: pedras('pedras2', 7, 7))

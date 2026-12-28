"""
A FRENTE DO ESTÁDIO (28/12/2026; pedido da sessão dos estádios): portão, cerca, guichê, toldo, poste, torre de luz, palmeira, concertina...
A frente olha pro +x. O que encosta em parede tem a parede em x = 0; o que repete em fila (cerca, tapume, concertina, toldo) corre em y,
com o meio na origem. As medidas são as do tipo mais comum na rua, não as de um lugar certo.
"""
import math, random
from oficina import Peca, CELULAS
from veiculos import rot, arred, ret
from porta import lona, cartaz, gradil
from mathutils import Vector

# ---- portões e cercas ----
def _chapa(p, y0, y1, z0, z1, x=0, mat='chapa', passo=.25, fundo=.025):
    """a chapa frisada: uma dobra a cada `passo`, com a frente e as costas"""
    n = max(1, round((y1 - y0) / passo)); e = (y1 - y0) / n; P = []
    for i in range(n): y = y0 + i * e; P += [(x, y), (x, y + e * .42), (x + fundo, y + e * .5), (x + fundo, y + e * .92)]
    P.append((x, y1))
    for (a, b), (c, d) in zip(P, P[1:]): p.face([(a, b, z0), (c, d, z0), (c, d, z1), (a, b, z1)], mat); p.face([(c - .006, d, z0), (a - .006, b, z0), (a - .006, b, z1), (c - .006, d, z1)], mat)
def _quadro(p, y0, y1, z0, z1, mat, e=.05, x=.01):
    for a, b, c, d in ((y0, y1, z0, z0 + e), (y0, y1, z1 - e, z1), (y0, y0 + e, z0, z1), (y1 - e, y1, z0, z1)): p.caixa(x - e / 2, x + e / 2 + .02, a, b, c, d, mat)
def _pilar(p, y, h, l=.35): p.caixa(-l / 2, l / 2, y - l / 2, y + l / 2, 0, h, 'concreto', .015); p.caixa(-l / 2 - .04, l / 2 + .04, y - l / 2 - .04, y + l / 2 + .04, h, h + .08, 'concreto', .01)
def portao_correr(w=5.0, nome='portao_correr', h=3.0):
    """o portão de chapa de correr: a folha frisada, o quadro, o trilho no chão, as roldanas e os pilares"""
    p = Peca(nome); a = w / 2; _chapa(p, -a, a, .10, h); _quadro(p, -a, a, .08, h, 'chapa'); p.caixa(-.02, .045, -a, a, h * .5 - .03, h * .5 + .03, 'chapa'); p.caixa(-.03, .03, -a - .2, a + .2, 0, .025, 'ferro'); [p.torno((-.02, y, .06), (1, 0, 0), [(0, -.02), (.055, -.02), (.055, .04), (0, .04)], 'ferro', 10) for y in (-a + .5, a - .5)]; _pilar(p, -a - .2, h + .15); _pilar(p, a + .2, h + .15); p.caixa(.04, .09, a - .35, a - .28, 1.0, 1.3, 'preto', .01); p.altura = h; p.pegadas = [ret(-.2, -a - .4, .2, a + .4)]; return p
def portao_folhas(w=5.0, nome='portao_folhas', h=3.0):
    """o portão de abrir de duas folhas de chapa, com a travessa em diagonal e a portinhola"""
    p = Peca(nome); a = w / 2
    for s in (-1, 1): y0, y1 = sorted((s * .02, s * a)); _chapa(p, y0, y1, .10, h); _quadro(p, y0, y1, .08, h, 'chapa', .06); p.tubo((.05, y0 + .05, .15), (.05, y1 - .05, h - .08) if s < 0 else (.05, y1 - .05, .15), .02, 'chapa', 4) if s < 0 else p.tubo((.05, y1 - .05, .15), (.05, y0 + .05, h - .08), .02, 'chapa', 4); [p.tubo((.02, s * a, z), (.02, s * a, z + .18), .035, 'ferro', 7) for z in (.4, h / 2, h - .5)]
    _quadro(p, .55, 1.45, .14, 2.12, 'chapa', .035, .03); p.caixa(.05, .09, .62, .70, 1.0, 1.12, 'preto', .008); p.caixa(.04, .08, -.35, .35, 1.25, 1.31, 'ferro', .008); _pilar(p, -a - .2, h + .15); _pilar(p, a + .2, h + .15); p.altura = h; p.pegadas = [ret(-.2, -a - .4, .2, a + .4)]; return p
def _barras(p, y0, y1, z0, z1, mat, passo=.12, r=.012, x=0): n = max(1, round((y1 - y0) / passo)); [p.tubo((x, y0 + (y1 - y0) * i / n, z0), (x, y0 + (y1 - y0) * i / n, z1), r, mat, 4, tampas=False) for i in range(1, n)]
def portao_grade():
    """o portão de grade tubular de duas folhas, 5 × 2,6 m"""
    p = Peca('portao_grade')
    for s in (-1, 1): y0, y1 = sorted((s * .03, s * 2.5)); [p.tubo((0, y0, z), (0, y1, z), .025, 'tubo_t', 6) for z in (.12, 1.2, 2.55)]; [p.tubo((0, y, .08), (0, y, 2.6), .03, 'tubo_t', 6) for y in (y0, y1)]; _barras(p, y0, y1, .12, 2.55, 'tubo_t')
    [p.tubo((0, s * 2.62, 0), (0, s * 2.62, 2.85), .06, 'tubo_t', 9) for s in (-1, 1)]; p.caixa(-.04, .05, -.10, .10, 1.12, 1.24, 'ferro', .01); p.altura = 2.6; p.pegadas = [ret(-.08, -2.7, .08, 2.7)]; return p
def cerca_tubo():
    """o módulo de 3 m da cerca de tubo: dois postes, as travessas, as barras em pé (2,4 m)"""
    p = Peca('cerca_tubo'); [p.tubo((0, y, 0), (0, y, 2.45), .035, 'tubo_t', 7) for y in (-1.5, 1.5)]; [p.tubo((0, -1.5, z), (0, 1.5, z), .022, 'tubo_t', 5, tampas=False) for z in (.18, 2.25)]; _barras(p, -1.5, 1.5, .10, 2.40, 'tubo_t'); p.altura = 2.4; p.pegadas = [ret(-.06, -1.5, .06, 1.5)]; return p
def cerca_ripa():
    """o módulo de 3 m do gradil de ripa chata em pé (2,4 m)"""
    p = Peca('cerca_ripa'); [p.caixa(-.03, .03, y - .03, y + .03, 0, 2.45, 'tubo_t') for y in (-1.47, 1.47)]; [p.caixa(-.035, -.015, -1.5, 1.5, z, z + .05, 'tubo_t') for z in (.25, 2.10)]; [p.caixa(-.015, .0, -1.40 + i * .147 - .035, -1.40 + i * .147 + .035, .08, 2.35, 'tubo_t') for i in range(20)]; p.altura = 2.4; p.pegadas = [ret(-.06, -1.5, .06, 1.5)]; return p
def concertina():
    """2 m de concertina, pra correr em cima do muro: as espiras cruzadas, o arame do meio e os suportes (a base em z = 0)"""
    p = Peca('concertina'); r = .22; n = 8
    for k in range(n):
        y = -1 + (k + .5) * 2 / n; d = .14 * (1 if k % 2 else -1); P = lambda a: Vector((r * math.cos(a), y + d * math.cos(a), .27 + r * math.sin(a))); p.cano([P(2 * math.pi * j / 10) for j in range(11)], .006, 'arame', 3)
        for j in range(5): a = 2 * math.pi * j / 5 + .3; lona(p, [P(a) + Vector((-.022, 0, 0)), P(a) + Vector((0, 0, -.014)), P(a) + Vector((.022, 0, 0)), P(a) + Vector((0, 0, .014))], 'arame')
    p.tubo((0, -1, .27), (0, 1, .27), .004, 'arame', 3, tampas=False); [p.tubo((0, y, 0), (0, y, .50), .014, 'ferro', 4) for y in (-.95, .95)]; p.altura = .5; p.pegadas = [ret(-.22, -1, .22, 1)]; return p
def tapume():
    """3 m de tapume de obra: três chapas de compensado, as escoras atrás"""
    p = Peca('tapume')
    for i in range(3): y = -1.0 + i; p.caixa(-.015, .015, y - .495, y + .495, .04, 2.24, 'compensado'); [p.caixa(-.06, -.015, y - .5, y + .5, z, z + .07, 'madeira') for z in (.4, 1.8)]
    [(p.caixa(-.10, -.03, y - .035, y + .035, 0, 2.2, 'madeira'), p.tubo((-.08, y, 1.7), (-1.0, y, .03), .03, 'madeira', 4)) for y in (-1.45, 0, 1.45)]; cartaz(p, 'cartaz0', .018, -.9, 1.0, .5, .69, fundo=False); cartaz(p, 'cartaz1', .018, .75, .9, .5, .69, fundo=False); p.altura = 2.2; p.pegadas = [ret(-1.05, -1.5, .05, 1.5)]; return p
def grades_pilha():
    """oito gradis encostados um no outro, esperando o dia de jogo"""
    p = Peca('grades_pilha')
    for i in range(8):
        x = i * .09; t = .10; P = lambda y, z: (x + z * t, y, z); y0 = .04 * ((i * 3) % 4); p.cano([P(-1 + y0, .05), P(-1 + y0, 1.10), P(1 + y0, 1.10), P(1 + y0, .05)], .021, 'galvanizado', 5); p.tubo(P(-1 + y0, .2), P(1 + y0, .2), .016, 'galvanizado', 4, tampas=False)
        q = [P(-.98 + y0, .2), P(.98 + y0, .2), P(.98 + y0, 1.09), P(-.98 + y0, 1.09)]; p.face([(a + .004, b, c) for a, b, c in q], 'pecas', cel='barras_gradil'); p.face([(a - .004, b, c) for a, b, c in (q[1], q[0], q[3], q[2])], 'pecas', cel='barras_gradil')
    p.altura = 1.1; p.pegadas = [ret(-.05, -1.05, .8, 1.15)]; return p

# ---- a parede: guichê, porta, toldo, placa ----
def guiche(n=1, nome='guiche'):
    """a janelinha da bilheteria: a moldura, o vidro com a boca, a grade, a prateleira e o número de quem atende"""
    p = Peca(nome)
    for k in range(n):
        y = (k - (n - 1) / 2) * 1.35; p.caixa(0, .06, y - .50, y + .50, .98, 1.98, 'concreto', .01); p.caixa(.04, .07, y - .42, y + .42, 1.06, 1.90, 'vidro'); p.caixa(.068, .075, y - .15, y + .15, 1.06, 1.20, 'escuro'); p.caixa(0, .32, y - .50, y + .50, .92, .98, 'granito', .01); [p.tubo((.0, y + s * .38, .72), (.26, y + s * .38, .92), .014, 'ferro', 4) for s in (-1, 1)]
        [p.tubo((.13, y - .42 + i * .105, 1.24), (.13, y - .42 + i * .105, 1.90), .008, 'ferro', 4, tampas=False) for i in range(9)]; [p.tubo((.13, y - .44, z), (.13, y + .44, z), .010, 'ferro', 4) for z in (1.24, 1.57, 1.90)]; [p.tubo((.05, y + s * .44, z), (.13, y + s * .44, z), .010, 'ferro', 4) for s in (-1, 1) for z in (1.24, 1.90)]
    w = (1.0 if n == 1 else 2.0); cartaz(p, 'bilheteria', .035, 0, 2.08, w, w * .17); p.altura = 2.4; p.pegadas = [ret(0, -n * .675 + .15, .33, n * .675 - .15)]; return p
def porta_enrolar(aberta=False):
    """a porta de enrolar de loja (3 × 2,8 m): fechada, ou aberta com o vão escuro e o rolo em cima"""
    p = Peca('porta_enrolar_aberta' if aberta else 'porta_enrolar'); a = 1.5; z0 = 2.35 if aberta else .03
    if aberta: p.face([(.012, -a, .02), (.012, a, .02), (.012, a, 2.4), (.012, -a, 2.4)], 'escuro')
    n = round((2.8 - z0) / .10)
    for i in range(n): z = z0 + i * (2.8 - z0) / n; e = (2.8 - z0) / n; p.face([(.03, -a, z), (.03, a, z), (.055, a, z + e * .5), (.055, -a, z + e * .5)], 'chapa'); p.face([(.055, -a, z + e * .5), (.055, a, z + e * .5), (.03, a, z + e), (.03, -a, z + e)], 'chapa')
    p.caixa(.02, .08, -a, a, z0 - .06 if aberta else 0, z0 + .02, 'chapa'); [p.caixa(0, .09, s * a - .05, s * a + .05, 0, 2.85, 'metal') for s in (-1, 1)]; p.caixa(0, .30, -a - .08, a + .08, 2.80, 3.12, 'plastico_cz', .03); not aberta and p.caixa(.055, .085, -.12, .12, .55, .62, 'preto', .008); p.altura = 3.1; p.pegadas = [ret(0, -a - .1, .12, a + .1)]; return p
def toldo_lona():
    """4 m de toldo de lona listrado na parede, com a saia e os braços (a beira a 2,3 m)"""
    p = Peca('toldo_lona'); n = 10
    for i in range(n): a, b = -2 + i * .4, -1.6 + i * .4; m = 'lona' if i % 2 else 'lona2'; lona(p, [(1.3, a, 2.35), (1.3, b, 2.35), (.02, b, 2.95), (.02, a, 2.95)], m); lona(p, [(1.3, a, 2.13), (1.3, b, 2.13), (1.3, b, 2.35), (1.3, a, 2.35)], m)
    [lona(p, [(1.3, y, 2.35), (.02, y, 2.95), (.02, y, 2.35)][::s], 'lona2') for y, s in ((-2, 1), (2, -1))]; [p.tubo((.02, y, 2.35), (1.28, y, 2.34), .014, 'metal', 5) for y in (-1.95, 0, 1.95)]; p.tubo((1.28, -2, 2.34), (1.28, 2, 2.34), .016, 'metal', 5); p.altura = .1; p.pegadas = [ret(0, -2, .05, 2)]; return p
def marquise_telha():
    """4 m de marquise de telha na parede: as mãos-francesas de madeira, os caibros e a telha de canal (a beira a 2,6 m)"""
    p = Peca('marquise_telha'); z = lambda x: 3.15 - x * .36; n = 20
    for i in range(n):
        y = -2 + i * .2; q = [(y + .2 * t, .035 * math.sin(math.pi * t)) for t in (0, .33, .67, 1)]
        for (a, h0), (b, h1) in zip(q, q[1:]): p.face([(1.55, a, z(1.55) + .05 + h0), (1.55, b, z(1.55) + .05 + h1), (0, b, z(0) + .05 + h1), (0, a, z(0) + .05 + h0)], 'telha' if i % 3 else 'telha2')
    p.face([(0, -2, z(0) + .03), (0, 2, z(0) + .03), (1.55, 2, z(1.55) + .03), (1.55, -2, z(1.55) + .03)], 'madeira'); [p.caixa(1.40, 1.48, -2, 2, z(1.45) - .10, z(1.45) + .02, 'madeira')]
    for y in (-1.85, 0, 1.85): p.tubo((.03, y, z(0) - .06), (1.45, y, z(1.45) - .04), .04, 'madeira', 4); p.tubo((.03, y, 2.1), (1.1, y, z(1.1) - .08), .035, 'madeira', 4); p.caixa(0, .06, y - .05, y + .05, 2.0, z(0), 'madeira')
    p.altura = .1; p.pegadas = [ret(0, -2, .05, 2)]; return p
def placa_parede(nome, cel, w, h):
    """a placa de parede, com o meio na altura 0 (ponha o `y` na altura que quiser)"""
    p = Peca(nome); p.caixa(.0, .04, -w / 2 - .03, w / 2 + .03, -h / 2 - .03, h / 2 + .03, 'metal', .008); p.face([(.046, -w / 2, -h / 2), (.046, w / 2, -h / 2), (.046, w / 2, h / 2), (.046, -w / 2, h / 2)], 'pecas', cel=cel); p.altura = .1; p.pegadas = [ret(0, -w / 2, .05, w / 2)]; return p
def ar_condicionado(): p = Peca('ar_condicionado'); p.caixa(.12, .42, -.42, .42, .0, .58, 'branco', .02); p.torno((.421, -.08, .29), (1, 0, 0), [(.25, 0), (.25, .012), (.23, .012), (.22, .004), (0, .004)], 'plastico_cz', 20, mats=['branco', 'branco', 'branco', 'escuro']); [p.tubo((.436, -.08 + .24 * math.cos(a), .29 + .24 * math.sin(a)), (.436, -.08 - .24 * math.cos(a), .29 - .24 * math.sin(a)), .005, 'branco', 3) for a in (0, .52, 1.05, 1.57, 2.09, 2.62)]; [(p.tubo((0, y, -.02), (.42, y, -.02), .015, 'ferro', 4), p.tubo((0, y, -.32), (.36, y, -.03), .012, 'ferro', 4)) for y in (-.3, .3)]; p.cano([(.2, .42, .12), (.2, .50, .10), (.05, .50, .10), (.03, .50, -.5)], .018, 'branco', 5); p.altura = .1; p.pegadas = [ret(0, -.42, .43, .5)]; return p
def braco_luz(): p = Peca('braco_luz'); p.caixa(0, .03, -.08, .08, -.15, .15, 'galvanizado', .008); p.cano([(.02, 0, 0), (.5, 0, .35), (1.2, 0, .55), (1.6, 0, .55)], .025, 'galvanizado', 7); p.caixa(1.45, 2.05, -.11, .11, .50, .60, 'plastico_cz', .03); p.caixa(1.52, 1.98, -.08, .08, .488, .502, 'luz_br'); p.altura = .1; p.pegadas = [ret(0, -.1, .05, .1)]; return p

# ---- postes e torres ----
def _poste_t(p, h): p.caixa(-.14, .14, -.11, .11, 0, h * .5, 'concreto', .02); p.torno((0, 0, h * .5), (0, 0, 1), [(.15, 0), (.10, h * .5), (0, h * .5)], 'concreto', 8)
def _cruzeta(p, z): p.caixa(.08, .18, -1.0, 1.0, z, z + .11, 'madeira'); [p.torno((.13, y, z + .11), (0, 0, 1), [(.02, 0), (.05, .05), (.035, .09), (.05, .12), (.02, .18), (0, .18)], 'ceramica', 8) for y in (-.9, -.35, .9)]
def poste_concreto(trafo=False):
    """o poste da rede, 9 m: a cruzeta (os fios correm em x), os isoladores, os cabos de telefone; com transformador ou só ele"""
    p = Peca('poste_trafo' if trafo else 'poste_rede'); _poste_t(p, 9.0); _cruzeta(p, 8.4); [p.torno((-.13, 0, z), (0, 0, 1), [(.03, 0), (.045, .03), (.03, .06), (0, .06)], 'ceramica', 6) for z in (6.9, 7.1, 7.3)]; p.caixa(-.2, .2, -.03, .03, 5.9, 6.0, 'ferro')
    p.cano([(0, .10, 7.4), (0, .9, 7.9), (0, 1.9, 8.0)], .025, 'galvanizado', 6); p.caixa(-.10, .10, 1.7, 2.3, 7.94, 8.05, 'plastico_cz', .03); p.caixa(-.07, .07, 1.78, 2.22, 7.928, 7.942, 'luz_br')
    if trafo: p.torno((0, -.45, 6.2), (0, 0, 1), [(0, 0), (.27, 0), (.29, .04), (.29, .85), (.25, .92), (0, .94)], 'galvanizado', 16); [p.caixa(.30 * math.cos(a) - .05, .30 * math.cos(a) + .05, -.45 + .30 * math.sin(a) - .015, -.45 + .30 * math.sin(a) + .015, 6.3, 6.95, 'galvanizado', gira=rot('Z', math.degrees(a))) for a in [k * math.pi / 5 for k in range(-5, 5)] if abs(math.sin(a) - 1) > .3]; [p.torno((.12 * k, -.45, 7.12), (0, 0, 1), [(.03, 0), (.05, .06), (.035, .12), (.045, .2), (0, .22)], 'ceramica', 7) for k in (-1, 1)]; [p.tubo((.12 * k, -.45, 7.32), (.13, -.35 * (1 + k) / 2 - .35, 8.5), .007, 'preto', 3) for k in (-1, 1)]; p.caixa(-.06, .06, -.22, -.10, 6.4, 6.9, 'ferro')
    p.altura = 9.0; p.pegadas = [ret(-.16, -.14, .16, .14)]; return p
def fiacao():
    """o vão de 30 m de fios entre dois postes da rede (o meio na origem, ao longo de x): três na cruzeta, um maço de telefone"""
    p = Peca('fiacao_30')
    for y, z, f, r in ((-.9, 8.69, .55, .008), (-.35, 8.69, .6, .008), (.9, 8.69, .55, .008), (0, 7.3, .7, .010), (0, 7.1, .75, .010), (.03, 6.0, .9, .022), (-.04, 5.95, 1.05, .016)): p.cano([(x, y, z - f * (1 - (x / 15) ** 2)) for x in [-15 + 30 * i / 10 for i in range(11)]], r, 'preto', 3)
    p.altura = .1; p.pegadas = [ret(-.05, -.05, .05, .05)]; return p
def poste_calcada(): p = Peca('poste_calcada'); p.torno((0, 0, 0), (0, 0, 1), [(.17, 0), (.17, .03), (.09, .05), (.08, .8), (.055, 5.0), (0, 5.0)], 'galvanizado', 10); p.cano([(0, 0, 4.9), (.25, 0, 5.25), (.9, 0, 5.35)], .03, 'galvanizado', 7); p.caixa(.75, 1.40, -.13, .13, 5.30, 5.40, 'plastico_cz', .03); p.caixa(.83, 1.33, -.09, .09, 5.287, 5.302, 'luz_br'); p.altura = 5.0; p.pegadas = [ret(-.17, -.17, .17, .17)]; return p
def _refletores(p, z, cols, lins, x=.0, passo=.95, inclina=22):
    """o painel de refletores virado pro +x e pra baixo"""
    h, w = lins * passo, cols * passo; [p.tubo((x, -w / 2, z + (j + .5) * passo), (x, w / 2, z + (j + .5) * passo), .05, 'galvanizado', 5) for j in range(lins)]; [p.tubo((x, y, z), (x, y, z + h), .06, 'galvanizado', 5) for y in (-w / 2, 0, w / 2)]
    for j in range(lins):
        for i in range(cols): c = (x + .28, -w / 2 + (i + .5) * passo, z + (j + .5) * passo); p.torno(c, (math.cos(math.radians(inclina)), 0, -math.sin(math.radians(inclina))), [(0, -.26), (.14, -.22), (.32, .02), (.33, .06), (.29, .06), (0, .03)], 'plastico_cz', 10, mats=['plastico_cz'] * 4 + ['refletor'])
def torre_trelica():
    """a torre de luz de treliça, 30 m: quatro montantes que afinam, as travessas em X, a escada e o painel de 6 × 4"""
    p = Peca('torre_trelica'); H, b, t = 27.0, 1.5, .55; L = lambda z: b + (t - b) * z / H; q = [(1, 1), (-1, 1), (-1, -1), (1, -1)]; N = 12; Z = [H * (1 - (1 - i / N) ** 1.15) for i in range(N + 1)]
    for a, c in q: p.tubo((a * b, c * b, 0), (a * t, c * t, H), .09, 'galvanizado', 6, r2=.06); p.caixa(a * b - .35, a * b + .35, c * b - .35, c * b + .35, 0, .35, 'concreto', .02)
    for z0, z1 in zip(Z, Z[1:]):
        for k in range(4): (a, c), (d, e) = q[k], q[(k + 1) % 4]; l0, l1 = L(z0), L(z1); p.tubo((a * l0, c * l0, z0), (d * l1, e * l1, z1), .032, 'galvanizado', 3, tampas=False); p.tubo((d * l0, e * l0, z0), (a * l1, c * l1, z1), .032, 'galvanizado', 3, tampas=False); p.tubo((a * l1, c * l1, z1), (d * l1, e * l1, z1), .03, 'galvanizado', 3, tampas=False)
    [p.tubo((-L(0), y, .3), (-L(H), y, H), .02, 'galvanizado', 3) for y in (-.2, .2)]; [p.tubo((-L(z), -.2, z), (-L(z), .2, z), .014, 'galvanizado', 3) for z in [.6 + i * .6 for i in range(44)]]; p.caixa(-1.0, 1.0, -3.0, 3.0, H, H + .10, 'galvanizado'); [p.tubo((-1.0, -3.0, H + h), (-1.0, 3.0, H + h), .025, 'galvanizado', 4) for h in (.55, 1.05)]; _refletores(p, H + .3, 6, 4, .8); p.altura = 30; p.pegadas = [ret(a * b - .35, c * b - .35, a * b + .35, c * b + .35) for a, c in q]; return p
def torre_concreto():
    """a torre de luz de concreto maciço, 45 m: o fuste que afina, a escada de marinheiro, a plataforma e o painel de 8 × 5"""
    p = Peca('torre_concreto'); p.caixa(-2.2, 2.2, -2.2, 2.2, 0, .6, 'concreto', .05); p.torno((0, 0, .6), (0, 0, 1), [(1.35, 0), (1.05, 14), (.80, 28), (.62, 39.4), (0, 39.4)], 'concreto', 20); r = lambda z: 1.35 + (.62 - 1.35) * z / 39.4
    [p.tubo((-r(0) - .1, y, 2.5), (-r(39.4) - .25, y, 40), .022, 'galvanizado', 4) for y in (-.22, .22)]; [p.tubo((-r(z) - .16, -.22, z), (-r(z) - .16, .22, z), .015, 'galvanizado', 3) for z in [2.8 + i * .8 for i in range(46)]]; p.torno((0, 0, 40), (0, 0, 1), [(.6, 0), (1.9, .25), (1.9, .45), (0, .45)], 'concreto', 18); [p.cano([(1.85 * math.cos(a), 1.85 * math.sin(a), 40.45 + h) for a in [2 * math.pi * k / 16 for k in range(17)]], .025, 'galvanizado', 4) for h in (.55, 1.05)]; _refletores(p, 40.6, 8, 5, 1.2); p.altura = 45; p.pegadas = [ret(-2.2, -2.2, 2.2, 2.2)]; return p

# ---- a entrada e o jardim ----
def mastros():
    """o trio de mastros de 9 m com as bandeiras (lisas, nas duas cores) e a base de concreto"""
    from torcida import pano_solto
    p = Peca('mastros'); p.caixa(-.4, .4, -2.2, 2.2, 0, .35, 'concreto', .03)
    for i, y in enumerate((-1.6, 0, 1.6)): h = 9.0 if i == 1 else 8.2; p.torno((0, y, .35), (0, 0, 1), [(.06, 0), (.04, h), (0, h)], 'branco', 9); p.torno((0, y, .35 + h), (0, 0, 1), [(.05, 0), (.07, .06), (0, .13)], 'dourado', 8); pano_solto(p, lambda v, y=y, h=h: (.05, y, h + .2 - 1.15 * v), 1.65, 1.15, ('lona', 'lona2', 'lona')[i], nu=7, nv=3)
    p.altura = .4; p.pegadas = [ret(-.4, -2.2, .4, 2.2)]; return p
def totem_entrada(): p = Peca('totem_entrada'); p.caixa(-.30, .30, -.75, .75, 0, .25, 'concreto', .02); p.caixa(-.16, .16, -.60, .60, .25, 4.2, 'lataria', .03); p.caixa(-.17, .17, -.61, .61, 3.95, 4.12, 'inox'); [cartaz(p, 'entrada', s * .165, 0, 3.35, 1.05, .20, rumo=0 if s > 0 else 180, fundo=False) for s in (1, -1)]; [cartaz(p, c, .165, 0, z, 1.05, .26, fundo=False) for c, z in (('portao1', 2.85), ('arquibancada', 2.45), ('bilheteria', 2.05), ('socios', 1.65))]; p.altura = 4.2; p.pegadas = [ret(-.3, -.75, .3, .75)]; return p
def palmeira_imperial():
    """a palmeira-imperial, 14 m: o tronco cinza de barriga, o palmito verde e a coroa de folhas"""
    p = Peca('palmeira_imperial'); H = 11.0; p.torno((0, 0, 0), (0, 0, 1), [(.36, 0), (.30, .4), (.26, 2), (.30, 5), (.25, 9), (.19, H), (0, H)], 'casca_cl', 12); [p.torno((0, 0, z), (0, 0, 1), [(.305, -.02), (.315, 0), (.305, .02)], 'casca', 10) for z in (3.2, 4.4, 5.6)]; p.torno((0, 0, H), (0, 0, 1), [(.19, 0), (.21, .3), (.15, 1.5), (.07, 1.9), (0, 1.95)], 'folhas', 10); R = random.Random(4); u0, v0, u1, v1 = CELULAS['folha_palma']
    for k in range(16):
        a = k * 2.39996; ab = .95 - 1.25 * (k / 15); L = 3.7 + R.random() * .5; d = Vector((math.cos(a), math.sin(a), 0)); w = Vector((-d.y, d.x, 0)); n = 5; T = []
        for i in range(n + 1): t = i / n; T.append(Vector((0, 0, H + 1.75)) + d * (L * t * math.cos(ab * .6)) + Vector((0, 0, L * (ab * t - .75 * t * t))))
        for i in range(n):
            for s in (-1, 1): q = [T[i], T[i + 1], T[i + 1] + w * s * .62 - Vector((0, 0, .20)), T[i] + w * s * .62 - Vector((0, 0, .20))]; m = (v0 + v1) / 2; e = v1 if s > 0 else v0; p.face(q, 'copa', uvs=[(u0 + (u1 - u0) * i / n, m), (u0 + (u1 - u0) * (i + 1) / n, m), (u0 + (u1 - u0) * (i + 1) / n, e), (u0 + (u1 - u0) * i / n, e)], liso=True)
    p.altura = 11; p.pegadas = [ret(-.36, -.36, .36, .36)]; return p
def arvore_gola():
    """a árvore de calçada de 5,5 m, com a gola quadrada de concreto e a terra"""
    p = Peca('arvore_gola'); [p.caixa(*q, 0, .10, 'concreto', .01) for q in ((-.6, .6, -.6, -.48), (-.6, .6, .48, .6), (-.6, -.48, -.48, .48), (.48, .6, -.48, .48))]; p.face([(-.48, -.48, .05), (.48, -.48, .05), (.48, .48, .05), (-.48, .48, .05)], 'terra_p'); p.torno((0, 0, .04), (0, 0, 1), [(.17, 0), (.12, .3), (.10, 2.2), (0, 2.2)], 'casca', 9); G = [(.75, .1, 3.4), (-.6, .55, 3.6), (-.2, -.75, 3.3), (.15, .3, 4.1)]; [p.tubo((0, 0, 2.05), g, .07, 'casca', 6, r2=.025) for g in G]; R = random.Random(6); c = Vector((0, 0, 3.9)); u0, v0, u1, v1 = CELULAS['folhas_copa']; N = 34
    for k in range(N):
        t = (k + .5) / N; el = math.asin(1 - 1.75 * t); az = k * 2.39996; n = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el))); m = c + Vector((n.x * 1.45, n.y * 1.45, n.z * 1.15)) * (.95 if k % 3 else .45); a1 = n.orthogonal().normalized(); a2 = n.cross(a1); g = R.random() * 6.28; e1 = a1 * math.cos(g) + a2 * math.sin(g); e2 = (n.cross(e1) + n * R.uniform(-.4, .4)).normalized(); s = R.uniform(.80, 1.05)
        p.face([m - e1 * s - e2 * s, m + e1 * s - e2 * s, m + e1 * s + e2 * s, m - e1 * s + e2 * s], 'copa', uvs=[(u0, v0), (u1, v0), (u1, v1), (u0, v1)])
    p.altura = 2.2; p.pegadas = [ret(-.25, -.25, .25, .25)]; return p
def floreira():
    """a floreira comprida de concreto, 3 m, com a folhagem baixa"""
    p = Peca('floreira'); p.caixa(-.35, .35, -1.5, 1.5, 0, .45, 'concreto', .02); p.caixa(-.28, .28, -1.43, 1.43, .44, .455, 'terra_p'); R = random.Random(2); u0, v0, u1, v1 = CELULAS['folhas_copa']
    for k in range(20): y = -1.3 + k * .137; a = R.random() * 3.14; d = Vector((math.cos(a), math.sin(a), 0)) * .30; b = Vector((R.uniform(-.1, .1), y, .42)); t = Vector((0, 0, R.uniform(.42, .58))); p.face([b - d, b + d, b + d + t, b - d + t], 'copa', uvs=[(u0, v0), (u1, v0), (u1, v1), (u0, v1)])
    p.altura = .9; p.pegadas = [ret(-.35, -1.5, .35, 1.5)]; return p
def banco_concreto(): p = Peca('banco_concreto'); p.caixa(-.24, .24, -1.0, 1.0, .38, .47, 'concreto', .02); [p.caixa(-.19, .19, y - .09, y + .09, 0, .38, 'concreto', .015) for y in (-.7, .7)]; p.altura = .5; p.pegadas = [ret(-.24, -1, .24, 1)]; return p
def bicicletario_baixo(): p = Peca('bicicletario_baixo'); [p.tubo((x, -1.25, .05), (x, 1.25, .05), .02, 'galvanizado', 5) for x in (-.22, .22)]; [p.cano([(-.22, y, .05), (-.10, y, .42), (.10, y, .42), (.22, y, .05)], .012, 'galvanizado', 5) for y in [-1.2 + i * .10 + (i // 2) * .20 for i in range(17)] if y < 1.22]; p.altura = .45; p.pegadas = [ret(-.25, -1.25, .25, 1.25)]; return p
def caixa_dagua(): p = Peca('caixa_dagua'); p.torno((0, 0, 0), (0, 0, 1), [(.48, 0), (.62, .80), (.66, .82), (.66, .88), (.60, .92), (.20, 1.02), (.20, 1.06), (0, 1.07)], 'fibra_az', 22); [p.torno((0, 0, z), (0, 0, 1), [(.48 + .175 * z, -.02), (.505 + .175 * z, 0), (.48 + .175 * z, .02)], 'fibra_az', 22) for z in (.25, .5)]; p.cano([(.6, 0, .7), (.8, 0, .7), (.8, 0, 0)], .025, 'branco', 6); p.altura = 1.07; p.pegadas = [ret(-.66, -.66, .82, .66)]; return p
def motos_fila():
    """cinco motos lado a lado, de frente pro +x"""
    import catalogo
    p = Peca('motos_fila')
    for i, (n, c) in enumerate((('moto', 'lataria'), ('motoneta', 'lataria2'), ('moto', 'lataria2'), ('moto_entrega', 'lataria'), ('motoneta', 'lataria3'))):
        d = catalogo.fazer(n); y = -1.7 + i * .85; vs = [p.bm.verts.new((a + .05 * ((i * 7) % 3), b + y, z)) for a, b, z in d['v']]
        for f, m, uv in zip(d['f'], d['m'], d['uv']):
            try: q = p.bm.faces.new([vs[k] for k in f])
            except ValueError: continue
            q.material_index = p.mat(c if d['mats'][m] == 'lataria' else d['mats'][m]); q.smooth = True
            for l, w in zip(q.loops, uv): l[p.uv].uv = w
    p.altura = 1.2; p.pegadas = [ret(-1.05, -2.1, 1.1, 2.1)]; return p
PLACAS = dict(**{'placa_portao_%d' % k: ('portao%d' % k, 1.6, .40) for k in range(1, 9)}, placa_visitante=('visitante', 1.9, .355), placa_bilheteria=('bilheteria', 2.0, .34), placa_saida=('saida', 1.4, .35), placa_entrada=('entrada', 1.9, .355), placa_socios=('socios', 1.4, .35), placa_imprensa=('imprensa', 1.4, .35), placa_arquibancada=('arquibancada', 2.2, .373))
TODAS = dict(portao_correr=portao_correr, portao_correr_4=lambda: portao_correr(4.0, 'portao_correr_4'), portao_correr_6=lambda: portao_correr(6.0, 'portao_correr_6'), portao_folhas=portao_folhas, portao_folhas_4=lambda: portao_folhas(4.0, 'portao_folhas_4'), portao_grade=portao_grade, cerca_tubo=cerca_tubo, cerca_ripa=cerca_ripa, concertina=concertina, tapume=tapume, grades_pilha=grades_pilha,
             guiche=guiche, guiches=lambda: guiche(3, 'guiches'), porta_enrolar=porta_enrolar, porta_enrolar_aberta=lambda: porta_enrolar(True), toldo_lona=toldo_lona, marquise_telha=marquise_telha, ar_condicionado=ar_condicionado, braco_luz=braco_luz,
             poste_rede=poste_concreto, poste_trafo=lambda: poste_concreto(True), fiacao_30=fiacao, poste_calcada=poste_calcada, torre_trelica=torre_trelica, torre_concreto=torre_concreto, mastros=mastros, totem_entrada=totem_entrada, palmeira_imperial=palmeira_imperial, arvore_gola=arvore_gola, floreira=floreira, banco_concreto=banco_concreto, bicicletario_baixo=bicicletario_baixo, caixa_dagua=caixa_dagua, motos_fila=motos_fila,
             **{n: (lambda n=n, a=a: placa_parede(n, *a)) for n, a in PLACAS.items()})

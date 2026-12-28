"""
A CALÇADA E A PAREDE DA CASA (28/12/2026): ponto de ônibus, placa de rua, medidor de luz, grade de janela, ar-condicionado de janela, posto de salvamento de
alvenaria, ducha de azulejo, carrinho de mate. Frente no +x. O que é de parede tem a parede em x = 0 e já sai na altura de uso.
"""
import math, random
from oficina import Peca
from veiculos import rot, ret
from porta import cartaz, guarda_sol
from mathutils import Vector

def ponto_onibus(W=4.4):
    """o ponto de ônibus: a cobertura curva, o vidro atrás, o banco de ripa, o painel do lado, a placa da linha e a lixeira"""
    p = Peca('ponto_onibus'); a = W / 2
    for y in (-a + .15, 0, a - .15): p.cano([(-.55, y, 0), (-.55, y, 2.25), (-.30, y, 2.48), (.85, y, 2.62)], .045, 'verde', 8); p.caixa(-.68, -.42, y - .13, y + .13, 0, .025, 'ferro', .004)
    n = 9; Z = lambda x: 2.42 + .30 * math.sin((x + .85) / 2.1 * math.pi * .62)
    for i in range(n):
        x0, x1 = -.85 + 2.1 * i / n, -.85 + 2.1 * (i + 1) / n; q = [(x0, -a, Z(x0)), (x1, -a, Z(x1)), (x1, a, Z(x1)), (x0, a, Z(x0))]; p.face(q, 'verde', liso=True); p.face([(x, y, z - .05) for x, y, z in q[::-1]], 'branco', liso=True)
        for s in (-1, 1): f = [(x0, s * a, Z(x0) - .05), (x1, s * a, Z(x1) - .05), (x1, s * a, Z(x1)), (x0, s * a, Z(x0))]; p.face(f[::-1] if s > 0 else f, 'verde')
    p.caixa(1.22, 1.29, -a, a, Z(1.25) - .16, Z(1.25) + .03, 'laranja', .01); p.caixa(-.88, -.83, -a, a, Z(-.85) - .08, Z(-.85) + .02, 'verde')
    for y0, y1 in ((-a + .22, -.07), (.07, a - .22)): p.caixa(-.565, -.545, y0, y1, .45, 2.05, 'vidro_cl'); [p.caixa(-.58, -.53, y0, y1, z - .02, z + .02, 'galvanizado') for z in (.45, 2.05)]
    [p.caixa(-.42 + i * .095, -.34 + i * .095, -a + .5, a - .9, .455, .485, 'madeira', .006) for i in range(5)]; [(p.caixa(-.44, .06, y - .03, y + .03, .40, .455, 'ferro'), p.caixa(-.22, -.16, y - .03, y + .03, 0, .40, 'ferro')) for y in (-a + .8, -.2, a - 1.2)]
    p.caixa(-.50, .62, a - .13, a - .03, .28, 2.10, 'verde', .02); [cartaz(p, 'poster', .06, a - .08 + s * .056, .42, .92, 1.46, s * 90, fundo=False) for s in (-1, 1)]; [p.caixa(x - .04, x + .04, a - .12, a - .04, 0, .30, 'ferro') for x in (-.35, .47)]
    p.caixa(1.0, 1.05, -a + .15, -a + 1.55, Z(1.0) + .02, Z(1.0) + .34, 'verde', .01); [cartaz(p, 'linha', 1.025 + s * .029, -a + .85, Z(1.0) + .05, 1.28, .26, 0 if s > 0 else 180, fundo=False) for s in (-1, 1)]
    p.torno((-.30, -a - .40, 0), (0, 0, 1), [(.17, 0), (.19, .02), (.21, .70), (.23, .72), (.21, .74), (.18, .60), (0, .58)], 'verde', 14, mats=['verde'] * 5 + ['escuro']); p.altura = 2.4; p.pegadas = [ret(-.7, -a - .6, .08, a)]; return p
def placa_rua():
    """a placa de esquina: as duas ruas cruzadas no poste"""
    p = Peca('placa_rua'); p.torno((0, 0, 0), (0, 0, 1), [(.10, 0), (.10, .02), (.035, .05), (.032, 3.05), (.045, 3.06), (.03, 3.13), (0, 3.15)], 'galvanizado', 10)
    for z, g, c in ((2.70, 0, 'rua1'), (2.42, 90, 'rua2')):
        co, si = math.cos(math.radians(g)), math.sin(math.radians(g)); m = Vector((-si * .46, co * .46, z)); G = rot('Z', g); p.caixa(m.x - .008, m.x + .008, m.y - .42, m.y + .42, z - .11, z + .11, 'azul', .004, gira=G); [cartaz(p, c, m.x + s * co * .0095, m.y + s * si * .0095, z - .095, .80, .19, g + (0 if s > 0 else 180), fundo=False) for s in (-1, 1)]; p.torno((0, 0, z - .06), (0, 0, 1), [(.048, 0), (.048, .12)], 'ferro', 10)
    p.altura = 2.3; p.pegadas = [ret(-.09, -.09, .09, .09)]; return p
def medidor_luz():
    """o padrão de entrada da luz na parede: a caixa do medidor, o eletroduto, o isolador e a caixinha do telefone"""
    p = Peca('medidor_luz'); p.caixa(0, .16, -.17, .17, 1.15, 1.66, 'branco', .015); p.caixa(.155, .170, -.145, .145, 1.18, 1.63, 'branco', .006); p.caixa(.168, .174, -.08, .08, 1.42, 1.56, 'vidro'); p.torno((.172, 0, 1.49), (1, 0, 0), [(.045, 0), (.045, .012), (.035, .016), (0, .016)], 'metal', 14); p.caixa(.17, .185, .10, .125, 1.36, 1.42, 'preto', .003)
    p.cano([(.05, .06, 1.66), (.05, .06, 3.35), (.09, .06, 3.52), (.20, .06, 3.56), (.25, .06, 3.48)], .022, 'galvanizado', 8); p.cano([(.05, -.06, 1.15), (.05, -.06, .60), (.05, -.12, .52), (.05, -.42, .52)], .016, 'plastico_cz', 7); p.caixa(0, .09, -.58, -.42, .42, .62, 'plastico_br', .012); [p.caixa(0, .08, .02, .10, z, z + .03, 'ferro') for z in (1.95, 2.6, 3.2)]
    p.caixa(0, .06, .22, .30, 3.45, 3.62, 'ferro', .006); [p.torno((.06, .26, 3.50 + k * .08), (1, 0, 0), [(.018, 0), (.030, .015), (.018, .03), (.030, .045), (0, .06)], 'ceramica', 9) for k in (0, 1)]; [p.cano([(.12, .26, 3.50 + k * .08), (.18, .18, 3.42), (.25, .06 + .012 * k, 3.47)], .006, 'preto', 4) for k in (0, 1)]; p.altura = 1.6; p.pegadas = [ret(0, -.2, .18, .2)]; return p
def grade_janela(W=1.5, H=1.25, z=.95):
    """a grade de ferro da janela, saltada da parede, com o arabesco em cima e embaixo"""
    p = Peca('grade_janela'); a = W / 2; X = .20; q = 'ferro'
    for zz in (z, z + .17, z + H - .17, z + H): p.tubo((X, -a, zz), (X, a, zz), .010, q, 5); [p.tubo((0, s * a, zz), (X, s * a, zz), .010, q, 5) for s in (-1, 1)]
    n = 11; [p.tubo((X, -a + W * i / n, z), (X, -a + W * i / n, z + H), .008, q, 5) for i in range(n + 1)]; [p.tubo((.10, s * a, z), (.10, s * a, z + H), .008, q, 5) for s in (-1, 1)]
    for zz in (z + .085, z + H - .085):
        for i in range(n): c = (X, -a + W * (i + .5) / n, zz); r = W / n * .42; P = [(X, c[1] + r * math.cos(t), zz + r * math.sin(t)) for t in [k * 6.2832 / 10 for k in range(11)]]; p.cano(P, .005, q, 4)
    for i in (2, 5, 8): y = -a + W * (i + .5) / n; [p.cano([(X, y + s * .01, z + H * .32), (X, y + s * .085, z + H * .5), (X, y + s * .01, z + H * .68)], .006, q, 4) for s in (-1, 1)]
    p.altura = z + H; p.pegadas = [ret(0, -a, .2, a)]; return p
def ar_janela():
    """o ar-condicionado de janela, pra fora da parede, no suporte de cantoneira, com o dreno pingando na parede"""
    p = Peca('ar_janela'); z = 2.05; p.caixa(-.02, .42, -.33, .33, z, z + .42, 'branco', .012); p.caixa(.415, .425, -.30, .30, z + .03, z + .39, 'escuro'); [p.caixa(.418, .440, -.31, .31, z + .045 + i * .034, z + .062 + i * .034, 'branco') for i in range(10)]
    for s in (-1, 1): [p.caixa(.10 + i * .055, .135 + i * .055, s * .331 - .003, s * .331 + .003, z + .10, z + .34, 'escuro') for i in range(5)]; p.caixa(0, .40, s * .25 - .015, s * .25 + .015, z - .03, z, 'ferro'); p.tubo((.36, s * .25, z - .015), (.01, s * .25, z - .34), .012, 'ferro', 4)
    p.caixa(-.02, .03, -.38, .38, z - .04, z + .47, 'madeira', .006); p.cano([(.30, .20, z), (.30, .20, z - .10), (.08, .20, z - .16), (.05, .20, z - .75)], .009, 'plastico_cz', 5); p.altura = 1.7; p.pegadas = [ret(0, -.1, .1, .1)]; return p
def posto_praia():
    """o posto de salvamento de alvenaria: o térreo de concreto com os banheiros, o mirante de vidro em cima, a marquise, as boias e a bandeira"""
    p = Peca('posto_praia'); a, b, h = 2.6, 1.9, 2.9; p.caixa(-a - .5, a + .5, -b - .5, b + .5, 0, .14, 'concreto', .02); p.caixa(-a, a, -b, b, .14, h, 'concreto', .02); p.caixa(-a - .012, a + .012, -b - .012, b + .012, .14, .72, 'fibra_az'); [p.caixa(x - .11, x + .11, y - .11, y + .11, .14, h, 'branco', .01) for x in (-a, a) for y in (-b, b)]
    p.caixa(-a - .7, a + .9, -b - .7, b + .7, h, h + .20, 'concreto', .02); [p.tubo((a + .7, y, .14), (a + .7, y, h), .06, 'fibra_az', 8) for y in (-b - .4, b + .4)]
    for y, t in ((-.95, 'elas'), (.95, 'eles')): p.caixa(a - .01, a + .025, y - .42, y + .42, .16, 2.25, 'fibra_az', .008); cartaz(p, t, a + .03, y, 1.62, .46, .18, fundo=False)
    for s in (-1, 1): [p.caixa(-1.6 + k * 1.6, -.7 + k * 1.6, s * b - .02, s * b + .02, 1.95, 2.45, 'escuro') and [p.caixa(-1.6 + k * 1.6, -.7 + k * 1.6, s * b - .03, s * b + .03, 1.98 + i * .09, 2.02 + i * .09, 'branco') for i in range(5)] for k in (0, 1)]; cartaz(p, 'posto5', 2.05, s * (b + .012), 1.45, .62, .84, s * 90, fundo=False)
    z = h + .20; c, d, H = 1.45, 1.25, 2.35; p.caixa(-c, c, -d, d, z, z + .85, 'concreto', .02); p.caixa(-c + .03, c - .03, -d + .03, d - .03, z + .85, z + H, 'vidro'); [p.caixa(x - .05, x + .05, y - .05, y + .05, z + .85, z + H, 'branco') for x in (-c, 0, c) for y in (-d, d)]; [p.caixa(s * c - .05, s * c + .05, -.05, .05, z + .85, z + H, 'branco') for s in (-1, 1)]
    n = 10; R_ = lambda x: z + H + .10 + .34 * math.sin((x + c + .9) / (2 * c + 1.8) * math.pi)
    for i in range(n): x0, x1 = -c - .9 + (2 * c + 1.8) * i / n, -c - .9 + (2 * c + 1.8) * (i + 1) / n; q = [(x0, -d - .7, R_(x0)), (x1, -d - .7, R_(x1)), (x1, d + .7, R_(x1)), (x0, d + .7, R_(x0))]; p.face(q, 'fibra_az', liso=True); p.face([(x, y, w - .09) for x, y, w in q[::-1]], 'branco', liso=True); [p.face([(x0, s * (d + .7), R_(x0) - .09), (x1, s * (d + .7), R_(x1) - .09), (x1, s * (d + .7), R_(x1)), (x0, s * (d + .7), R_(x0))][::-s], 'fibra_az') for s in (-1, 1)]
    g = [(a + .8, -b - .6), (a + .8, b + .6), (-a - .6, b + .6), (-a - .6, -b - .6)]
    for (x0, y0), (x1, y1) in zip(g, g[1:] + g[:1]): L = math.dist((x0, y0), (x1, y1)); m = round(L / 1.2); [p.tubo((x0, y0, z + k), (x1, y1, z + k), .022, 'galvanizado', 5) for k in (.5, 1.0)]; [p.tubo((x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, z), (x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, z + 1.0), .022, 'galvanizado', 5) for i in range(m)]
    p.caixa(a + .82, a + .86, -1.7, 1.7, z + .25, z + .90, 'fibra_az', .01); cartaz(p, 'salva', a + .865, 0, z + .38, 3.0, .42, fundo=False)
    for s in (-1, 1): P = [(a + .90, s * 2.1 + .32 * math.cos(t), z + .55 + .32 * math.sin(t)) for t in [i * 6.2832 / 16 for i in range(17)]]; [p.tubo(u, v, .065, 'laranja' if i % 4 > 1 else 'branco', 7, tampas=False) for i, (u, v) in enumerate(zip(P, P[1:]))]
    p.tubo((-c, -d, z + H), (-c, -d, z + H + 2.2), .025, 'galvanizado', 6); F = lambda u, v: (-c + .9 * u, -d + .10 * math.sin(u * 6) * u, z + H + 2.15 - .6 * v - .08 * u * u)
    for i in range(6): q = [F(i / 6, 0), F((i + 1) / 6, 0), F((i + 1) / 6, 1), F(i / 6, 1)]; p.face(q, 'vermelho', liso=True); p.face([(x, y + .004, w) for x, y, w in q[::-1]], 'vermelho', liso=True)
    m = 13; [p.caixa(-a - .7 - .28 * (i + 1), -a - .7 - .28 * i, .2, 1.3, (h + .2) * (1 - (i + 1) / (m + 1)) - .05, (h + .2) * (1 - (i + 1) / (m + 1)), 'concreto') for i in range(m)]; [p.face([(-a - .7, y, h + .1), (-a - .7, y, h - .25), (-a - .7 - .28 * m, y, 0), (-a - .7 - .28 * m, y, .25)][::k], 'concreto') for y, k in ((.2, 1), (1.3, -1), (.22, -1), (1.28, 1))]
    p.altura = 5.4; p.pegadas = [ret(-a - .5, -b - .5, a + .5, b + .5), ret(-a - .7 - .28 * m, .15, -a - .5, 1.35)]; return p
def ducha():
    """a ducha da praia: a coluna de azulejo com dois chuveiros sobre a roda de concreto"""
    p = Peca('ducha'); p.torno((0, 0, 0), (0, 0, 1), [(1.25, 0), (1.25, .07), (1.20, .09), (.25, .05), (0, .05)], 'concreto', 28); p.caixa(-.22, .22, -.22, .22, .05, .25, 'concreto', .01); p.caixa(-.19, .19, -.19, .19, .25, 2.10, 'branco'); p.caixa(-.24, .24, -.24, .24, 2.10, 2.17, 'concreto', .01)
    for g in range(4): c, s = math.cos(math.radians(g * 90)), math.sin(math.radians(g * 90)); [cartaz(p, 'azulejo', c * .193, s * .193, .26 + k * .455, .37, .455, g * 90, fundo=False) for k in range(4)]
    for s in (-1, 1): p.cano([(0, s * .19, 1.90), (0, s * .42, 2.02), (0, s * .62, 1.96)], .018, 'inox', 6); p.torno((0, s * .62, 1.96), (0, s * .2, -1), [(.02, 0), (.075, .05), (.075, .065), (0, .065)], 'inox', 10); p.torno((0, s * .20, 1.05), (0, s, 0), [(.028, 0), (.028, .04), (0, .04)], 'inox', 8)
    p.altura = 2.1; p.pegadas = [ret(-.24, -.24, .24, .24)]; return p
def carrinho_mate():
    """o carrinho de mate e limão: os dois latões de alumínio, o isopor, os limões e o guarda-sol"""
    p = Peca('carrinho_mate'); p.caixa(-.55, .55, -.36, .36, .34, .90, 'galvanizado', .012); p.caixa(-.60, .60, -.40, .40, .90, .94, 'inox', .008); [cartaz(p, 'mate', 0, s * .366, .42, .84, .40, s * 90, fundo=False) for s in (-1, 1)]; cartaz(p, 'mate', .556, 0, .42, .64, .40, fundo=False)
    for y in (-.17, .17): x = .22; p.torno((x, y, .94), (0, 0, 1), [(.145, 0), (.15, .02), (.15, .38), (.125, .44), (.085, .47), (.085, .52), (.095, .53), (.04, .56), (.04, .59), (0, .59)], 'inox', 16); p.cano([(x, y - .13, 1.36), (x, y - .15, 1.52), (x, y, 1.60), (x, y + .15, 1.52), (x, y + .13, 1.36)], .011, 'ferro', 5)
    p.caixa(-.36, -.04, -.26, .26, .94, 1.22, 'isopor', .02); p.caixa(-.38, -.02, -.28, .28, 1.21, 1.27, 'isopor', .015); [p.torno((.49, -.24 + i * .075, .97 + .035 * (i % 2)), (.2, 0, 1), [(0, -.035), (.03, -.015), (.03, .015), (0, .035)], 'fruta_vd', 7) for i in range(7)]
    [p.torno((.25, s * .42, .27), (0, s, 0), [(.17, -.03), (.27, -.03), (.27, .03), (.17, .03), (0, .02)], 'pneu', 16, mats=['amarelo', 'pneu', 'pneu', 'amarelo']) for s in (-1, 1)]; [p.tubo((-.45, s * .28, .34), (-.45, s * .28, .0), .02, 'ferro', 6) for s in (-1, 1)]; p.cano([(-.55, -.28, .84), (-.92, -.28, .98), (-.92, .28, .98), (-.55, .28, .84)], .017, 'galvanizado', 7); guarda_sol(p, -.45, 0, 1.05, 2.2, pe=False); p.altura = 1.2; p.pegadas = [ret(-.95, -.45, .6, .45)]; return p
TODAS = dict(ponto_onibus=ponto_onibus, placa_rua=placa_rua, medidor_luz=medidor_luz, grade_janela=grade_janela, ar_janela=ar_janela, posto_praia=posto_praia, ducha=ducha, carrinho_mate=carrinho_mate)

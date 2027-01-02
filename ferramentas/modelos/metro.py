"""
O METRÔ (28/12/2026): o trem, o trilho, o viaduto, a entrada e o que fica na plataforma. O que corre com a linha corre em x; a frente olha pro +x.
O 0 do trem é o topo do trilho (0,45 m acima do chão no `trilho`; 8,65 m no `viaduto`). Sem marca: a faixa do trem é a `cor`.
"""
import math
from oficina import Peca
from veiculos import rot, ret
from porta import lona, cartaz
from mathutils import Vector

PERFIL = [(1.40, .55), (1.45, 1.0), (1.45, 2.75), (1.36, 3.10), (1.05, 3.36), (.55, 3.50)]
def trem(nome, ponta=False, C=18.0):
    """o carro de 18 m: a caixa de teto redondo, quatro portas de cada lado, as janelas, os truques, o ar-condicionado; `ponta`: com a cabine no +x"""
    p = Peca(nome); a, b = -C / 2 + .15, C / 2 - (1.5 if ponta else .15); per = PERFIL + [(-y, z) for y, z in PERFIL[::-1]]; mats = ['lataria2', 'lataria', 'lataria', 'plastico_cz', 'plastico_cz', 'plastico_cz', 'plastico_cz', 'plastico_cz', 'lataria', 'lataria', 'lataria2']
    for (y0, z0), (y1, z1), m in zip(per, per[1:], mats): p.face([(a, y0, z0), (b, y0, z0), (b, y1, z1), (a, y1, z1)][::-1], m, liso=False)
    p.face([(a, y, z) for y, z in per], 'plastico_cz'); p.face([(a, 1.4, .55), (a, -1.4, .55), (b, -1.4, .55), (b, 1.4, .55)][::-1], 'plastico')
    if ponta:                                                 # (a máscara: afina pros lados e deita pra trás em cima)
        f = [(b + 1.35 - .42 * max(0, (z - 1.4) / 2.1) ** 1.6 * 2, y * .80, z if z < 3.2 else z - .12) for y, z in per]
        for i, m in enumerate(mats): p.face([(b, *per[i]), f[i], f[i + 1], (b, *per[i + 1])][::-1], m, liso=False)
        nf = len(f); [p.face([f[i], f[i + 1], f[nf - 2 - i], f[nf - 1 - i]], ('lataria2', 'lataria2', 'vidro', 'vidro', 'lataria')[i]) for i in range(5)]; p.face([(b, 1.4, .55), (b, -1.4, .55), (b + 1.35, -1.12, .55), (b + 1.35, 1.12, .55)], 'plastico')
        for s in (-1, 1): p.torno((b + 1.36, s * .78, 1.15), (1, 0, 0), [(.13, -.02), (.13, .03), (.11, .035), (0, .02)], 'plastico', 12, mats=['plastico', 'plastico', 'luz_br']); p.torno((b + 1.36, s * .48, 1.15), (1, 0, 0), [(.07, -.02), (.07, .03), (0, .03)], 'giro_vm', 10); p.caixa(b + .2, b + .85, s * 1.36 - .02, s * 1.36 + .02, 1.7, 2.7, 'vidro', gira=rot('Z', -s * 11))
        p.caixa(b + .75, b + .80, -.75, .75, 2.98, 3.20, 'preto'); cartaz(p, 'terminal', b + .815, 0, 3.0, 1.4, .17, fundo=False); p.caixa(b + 1.3, b + 1.65, -.22, .22, .62, .85, 'ferro', .03)
    portas = [a + (b - a) * t for t in (.12, .37, .63, .88)]
    for s in (-1, 1):
        y = s * 1.452
        for x in portas: p.caixa(x - .72, x + .72, y - .012, y + .012, .62, 2.78, 'lataria2', .006); [p.caixa(x + k * .35 - .25, x + k * .35 + .25, y + s * .008 - .008, y + s * .008 + .008, 1.42, 2.55, 'vidro', .004) for k in (-1, 1)]; p.caixa(x - .012, x + .012, y - .016, y + .016, .62, 2.78, 'preto'); p.caixa(x - .12, x + .12, y + s * .01 - .01, y + s * .01 + .01, 2.80, 2.88, 'luz_am')
        for i, (u, v) in enumerate(zip([a - .3] + portas, portas + [b + .3])): p.caixa(u + .95, v - .95, y - .006, y + .010 if s > 0 else y + .006, 1.42, 2.45, 'vidro', .004) if v - u > 2.4 else None
        p.caixa(a, b, y - .008, y + .008, 1.02, 1.24, 'lataria2')
    for x in (-C * .33, C * .33):
        p.caixa(x - 1.35, x + 1.35, -.95, .95, .30, .56, 'ferro', .02); [p.torno((x + k * .95, s * .74, .42), (0, s, 0), [(.42, -.06), (.44, .0), (.40, .06), (.12, .05), (0, .09)], 'metal', 16) for k in (-1, 1) for s in (-1, 1)]; [p.caixa(x - .30, x + .30, s * 1.0 - .08, s * 1.0 + .08, .30, .62, 'plastico', .02) for s in (-1, 1)]
    p.caixa(-2.6, 2.6, -1.1, 1.1, .20, .56, 'plastico', .03); [p.caixa(x - 1.4, x + 1.4, -.85, .85, 3.42, 3.68, 'galvanizado', .05) for x in (-C * .24, C * .24)]; [p.caixa(x - 1.1 + i * .4, x - .95 + i * .4, -.7, .7, 3.68, 3.70, 'preto') for x in (-C * .24, C * .24) for i in range(6)]
    p.caixa(a - .22, a, -.95, .95, .7, 3.05, 'borracha'); p.altura = 3.6; p.pegadas = [ret(-C / 2, -1.5, C / 2, 1.5)]; return p
def trilho(L=6.0):
    """o módulo de 6 m da via: a brita, os dormentes de concreto e os dois trilhos (bitola de 1,6 m)"""
    p = Peca('trilho'); h = L / 2; [p.face(q, m) for q, m in (([(-h, -1.45, .24), (h, -1.45, .24), (h, 1.45, .24), (-h, 1.45, .24)], 'brita'), ([(-h, -2.0, 0), (h, -2.0, 0), (h, -1.45, .24), (-h, -1.45, .24)], 'brita'), ([(h, 2.0, 0), (-h, 2.0, 0), (-h, 1.45, .24), (h, 1.45, .24)], 'brita'))]
    [p.caixa(-h + (i + .5) * .6 - .12, -h + (i + .5) * .6 + .12, -1.25, 1.25, .18, .29, 'concreto', .012) for i in range(round(L / .6))]
    for s in (-1, 1): y = s * .80; p.caixa(-h, h, y - .065, y + .065, .29, .31, 'ferrugem'); p.caixa(-h, h, y - .012, y + .012, .31, .41, 'ferrugem'); p.caixa(-h, h, y - .035, y + .035, .405, .45, 'metal')
    p.altura = .45; p.pegadas = [ret(-h, -2, h, 2)]; return p
def viaduto(L=12.0, Z=6.6):
    """o vão de 12 m do elevado: o pilar com o capitel no meio, a viga caixão, a laje, as muretas e as duas vias; o vão livre é de 6,6 m"""
    p = Peca('viaduto'); h = L / 2; p.caixa(-1.0, 1.0, -1.4, 1.4, 0, .5, 'concreto', .05); p.torno((0, 0, .5), (0, 0, 1), [(.85, 0), (.85, Z - 1.9)], 'concreto', 16); q = [(.85, Z - 1.5), (2.9, Z - .35), (2.9, Z), (-2.9, Z), (-2.9, Z - .35), (-.85, Z - 1.5)]; [p.face([(x, y, z) for y, z in (q if x > 0 else q[::-1])], 'concreto') for x in (-.9, .9)]
    for (y0, z0), (y1, z1) in zip(q, q[1:] + q[:1]): p.face([(.9, y0, z0), (-.9, y0, z0), (-.9, y1, z1), (.9, y1, z1)], 'concreto')
    s = [(2.4, Z), (4.75, Z + 1.0), (4.75, Z + 1.25), (4.75, Z + 2.25), (4.60, Z + 2.25), (4.60, Z + 1.25)]; s = s + [(-y, z) for y, z in s[::-1]]
    for (y0, z0), (y1, z1) in zip(s, s[1:] + s[:1]): p.face([(h, y0, z0), (-h, y0, z0), (-h, y1, z1), (h, y1, z1)], 'concreto')
    [p.face([(x, y, z) for y, z in ([(2.4, Z), (4.75, Z + 1.0), (4.75, Z + 1.25), (-4.75, Z + 1.25), (-4.75, Z + 1.0), (-2.4, Z)] if x > 0 else [(2.4, Z), (4.75, Z + 1.0), (4.75, Z + 1.25), (-4.75, Z + 1.25), (-4.75, Z + 1.0), (-2.4, Z)][::-1])], 'concreto') for x in (-h, h)]
    [p.caixa(-h, -h + .06, k * 4.76 - .02, k * 4.76 + .02, Z + 1.0, Z + 2.27, 'preto') for k in (-1, 1)]; [p.tubo((-h, k * 4.68, Z + 2.65), (h, k * 4.68, Z + 2.65), .03, 'galvanizado', 5) for k in (-1, 1)]; [p.tubo((x, k * 4.68, Z + 2.2), (x, k * 4.68, Z + 2.65), .025, 'galvanizado', 5) for k in (-1, 1) for x in (-4.5, -1.5, 1.5, 4.5)]
    for v in (-2.1, 2.1):
        p.caixa(-h, h, v - 1.2, v + 1.2, Z + 1.25, Z + 1.60, 'concreto'); [p.caixa(-h, h, v + k * .8 - .035, v + k * .8 + .035, Z + 1.60, Z + 2.05, 'ferrugem', mats={'cima': 'metal'}) for k in (-1, 1)]
    p.altura = Z; p.pegadas = [ret(-1.05, -1.45, 1.05, 1.45)]; return p
def entrada_metro():
    """a boca da estação subterrânea: o fosso com a escada descendo (o chão da cena precisa do buraco de 9 × 4,6 m), a mureta com vidro, a cobertura e a grade fechada"""
    p = Peca('entrada_metro'); a, b = 4.5, 2.3; F = -4.6; p.face([(-a, -b, F), (a, -b, F), (a, b, F), (-a, b, F)], 'granito'); [p.face(q, 'azulejo_p') for q in ([(-a, b, F), (a, b, F), (a, b, .1), (-a, b, .1)], [(a, -b, F), (-a, -b, F), (-a, -b, .1), (a, -b, .1)], [(-a, -b, F), (-a, b, F), (-a, b, .1), (-a, -b, .1)])]; p.caixa(-a + .02, -a + .05, -b + .3, b - .3, F, F + 2.6, 'escuro')
    n = 27; [p.caixa(a - .3 * (i + 1) - .02, a - .3 * i, -b, b, .12 - .17 * (i + 1) - .17, .12 - .17 * (i + 1), 'granito', mats={'cima': 'concreto'}) for i in range(n)]; [p.caixa(a - .3 * (i + 1) - .02 + .26, a - .3 * i + .001, -b, b, .12 - .17 * (i + 1) - .004, .124 - .17 * (i + 1), 'amarelo_g') for i in range(n)]
    for y in (-b + .12, 0, b - .12): p.tubo((a - .1, y, .95), (a - .3 * n, y, .95 - .17 * n), .025, 'inox', 7); [p.tubo((a - .1 - .3 * i, y, .12 - .17 * i), (a - .1 - .3 * i, y, .95 - .17 * i), .018, 'inox', 5) for i in range(0, n, 5)]
    for x0, x1, y0, y1 in ((-a - .2, a, b, b + .2), (-a - .2, a, -b - .2, -b), (-a - .2, -a, -b - .2, b + .2)): p.caixa(x0, x1, y0, y1, 0, .65, 'granito', .01)
    for s in (-1, 1):
        y = s * (b + .1); [p.caixa(-a + i * 1.5 + .04, -a + (i + 1) * 1.5 - .04, y - .012, y + .012, .68, 2.55, 'vidro_cl') for i in range(6)]; [p.caixa(-a + i * 1.5 - .035, -a + i * 1.5 + .035, y - .05, y + .05, .65, 3.0, 'inox') for i in range(7)]; p.caixa(-a, a, y - .04, y + .04, 2.55, 2.62, 'inox')
    p.caixa(-a - .11, -a - .09, -b + .05, b - .05, .68, 2.55, 'vidro_cl')
    m = 8; Z = lambda t: 3.0 + .75 * math.sin(math.pi * t)       # (a cobertura em arco)
    for i in range(m):
        y0, y1 = -b - .55 + (2 * b + 1.1) * i / m, -b - .55 + (2 * b + 1.1) * (i + 1) / m; q = [(-a - .5, y0, Z(i / m)), (a + .9, y0, Z(i / m)), (a + .9, y1, Z((i + 1) / m)), (-a - .5, y1, Z((i + 1) / m))]; p.face(q, 'lataria', liso=True); p.face([(x, y, z - .08) for x, y, z in q[::-1]], 'branco', liso=True); p.face([(a + .9, y0, Z(i / m) - .08), (a + .9, y1, Z((i + 1) / m) - .08), (a + .9, y1, Z((i + 1) / m)), (a + .9, y0, Z(i / m))], 'lataria2')
    p.caixa(a - .05, a + .12, -b - .2, b + .2, 2.55, 3.10, 'lataria2', .01); cartaz(p, 'metro', a + .13, 0, 2.60, 2.4, .46, fundo=False); [p.caixa(a - .1, a + .1, s * (b + .1) - .1, s * (b + .1) + .1, 0, 3.05, 'inox', .01) for s in (-1, 1)]
    [p.tubo((a, -b + .05 + i * .115, .12), (a, -b + .05 + i * .115, 2.52), .011, 'galvanizado', 4, tampas=False) for i in range(40)]; [p.caixa(a - .015, a + .015, -b, b, z - .02, z + .02, 'galvanizado') for z in (.18, 1.3, 2.48)]
    p.altura = 3.0; p.pegadas = [ret(-a - .25, -b - .25, a + .1, b + .25)]; return p
def totem_metro():
    p = Peca('totem_metro'); p.caixa(-.35, .35, -.35, .35, 0, .12, 'granito', .015); p.caixa(-.09, .09, -.09, .09, .12, 4.4, 'inox', .01); p.caixa(-.14, .14, -1.0, 1.0, 3.3, 4.5, 'lataria2', .03)
    for s in (0, 180): cartaz(p, 'metro', .145 if not s else -.145, 0, 3.72, 1.8, .36, s, fundo=False)
    p.caixa(-.03, .03, -.45, .45, 1.1, 1.9, 'branco', .01); cartaz(p, 'mapa_linha', .034, 0, 1.15, .84, .42, fundo=False); p.altura = 4.4; p.pegadas = [ret(-.35, -.35, .35, .35)]; return p
def maquina_bilhete():
    """duas máquinas de bilhete lado a lado"""
    p = Peca('maquina_bilhete')
    for y in (-.46, .46): p.caixa(-.32, .30, y - .42, y + .42, 0, 1.75, 'lataria2', .03); p.caixa(.29, .31, y - .36, y + .36, .55, 1.62, 'inox', .01); p.caixa(.305, .32, y - .27, y + .27, 1.12, 1.48, 'luz_vd'); p.caixa(.31, .33, y + .08, y + .26, .86, 1.02, 'preto'); p.caixa(.31, .34, y - .27, y - .02, .62, .74, 'preto', .01); [p.caixa(.31, .325, y - .24 + i * .07, y - .19 + i * .07, .84 + j * .07, .89 + j * .07, 'metal') for i in range(3) for j in range(3)]; cartaz(p, 'bilhetes', .335, y, 1.64, .70, .14)
    p.altura = 1.75; p.pegadas = [ret(-.35, -.9, .35, .9)]; return p
def banco_estacao():
    p = Peca('banco_estacao'); p.tubo((-.05, -1.15, .36), (-.05, 1.15, .36), .035, 'ferro', 6); [p.caixa(-.12, .06, y - .03, y + .03, 0, .36, 'ferro') for y in (-.9, .9)]
    for y in (-.84, -.28, .28, .84): p.caixa(-.24, .24, y - .25, y + .25, .40, .44, 'lataria2', .015); p.caixa(-.29, -.24, y - .25, y + .25, .46, .86, 'lataria2', .02, gira=rot('Y', -8))
    p.altura = .85; p.pegadas = [ret(-.3, -1.15, .3, 1.15)]; return p
def painel_trem():
    """o painel do próximo trem no poste da plataforma, dos dois lados"""
    p = Peca('painel_trem'); p.torno((0, 0, 0), (0, 0, 1), [(.14, 0), (.14, .02), (.05, .04), (.05, 3.3), (0, 3.3)], 'inox', 10); p.caixa(-.10, .10, -1.0, 1.0, 2.75, 3.25, 'preto', .02)
    for s in (0, 180): cartaz(p, 'proximo', .105 if not s else -.105, 0, 2.80, 1.8, .40, s, fundo=False)
    p.altura = 2.7; p.pegadas = [ret(-.12, -.12, .12, .12)]; return p
def placa_estacao():
    """a placa com o nome da estação, em dois pés"""
    p = Peca('placa_estacao'); [p.tubo((0, y, 0), (0, y, 2.5), .035, 'inox', 7) for y in (-1.3, 1.3)]; p.caixa(-.04, .04, -1.45, 1.45, 1.85, 2.45, 'lataria2', .015)
    for s in (0, 180): cartaz(p, 'est_central', .045 if not s else -.045, 0, 1.95, 2.6, .40, s, fundo=False)
    p.altura = 2.4; p.pegadas = [ret(-.05, -1.4, .05, 1.4)]; return p
def cobertura_plataforma(L=6.0):
    """o módulo de 6 m da cobertura (corre em x): o pórtico no meio, as duas asas de telha metálica; a beira fica a 4,8 m, acima da câmera"""
    p = Peca('cobertura_plataforma'); h = L / 2; p.caixa(-.16, .16, -.16, .16, 0, 4.9, 'lataria2', .02); p.caixa(-.28, .28, -.28, .28, 0, .10, 'concreto', .01)
    for s in (-1, 1):
        p.face([(.07, 0, 4.4), (.07, s * 3.4, 5.02), (.07, s * 3.4, 5.12), (.07, 0, 4.85)][::s], 'lataria2'); p.face([(-.07, 0, 4.4), (-.07, s * 3.4, 5.02), (-.07, s * 3.4, 5.12), (-.07, 0, 4.85)][::-s], 'lataria2'); p.face([(.07, 0, 4.4), (-.07, 0, 4.4), (-.07, s * 3.4, 5.02), (.07, s * 3.4, 5.02)][::s], 'lataria2'); n = 20
        for i in range(n): x0, x1 = -h + L * i / n, -h + L * (i + 1) / n; d = .012 * (i % 2); q = [(x0, 0, 4.86 + d), (x1, 0, 4.86 + d), (x1, s * 3.6, 5.18 + d), (x0, s * 3.6, 5.18 + d)][::s]; p.face(q, 'galvanizado'); p.face([(x, y, z - .02) for x, y, z in q[::-1]], 'branco')
        p.caixa(-h, h, s * 3.6 - .03, s * 3.6 + .03, 5.08, 5.28, 'lataria2'); p.caixa(-1.5, 1.5, s * 1.5 - .06, s * 1.5 + .06, 4.80, 4.88, 'luz_br')
    p.altura = 4.8; p.pegadas = [ret(-.3, -.3, .3, .3)]; return p
def cabine_bilhete():
    """a bilheteria da estação: a caixa de vidro e chapa com os dois guichês"""
    p = Peca('cabine_bilhete'); p.caixa(-1.2, 1.2, -1.9, 1.9, 0, 1.05, 'lataria2', .02); p.caixa(-1.15, 1.15, -1.85, 1.85, 1.05, 2.45, 'vidro'); [p.caixa(x - .04, x + .04, y - .04, y + .04, 1.05, 2.45, 'inox') for x in (-1.17, 1.17) for y in (-1.87, 0, 1.87)]; p.caixa(-1.35, 1.35, -2.05, 2.05, 2.45, 2.95, 'lataria', .03); cartaz(p, 'bilheteria', 1.36, 0, 2.52, 2.2, .37, fundo=False); [p.caixa(1.15, 1.40, y - .45, y + .45, 1.03, 1.08, 'inox', .01) for y in (-.95, .95)]; [p.caixa(1.155, 1.165, y - .18, y + .18, 1.10, 1.24, 'preto') for y in (-.95, .95)]; p.altura = 2.9; p.pegadas = [ret(-1.2, -1.9, 1.4, 1.9)]; return p
TODAS = dict(trem_ponta=lambda: trem('trem_ponta', True), trem_meio=lambda: trem('trem_meio'), trilho=trilho, viaduto=viaduto, entrada_metro=entrada_metro, totem_metro=totem_metro, maquina_bilhete=maquina_bilhete, banco_estacao=banco_estacao, painel_trem=painel_trem, placa_estacao=placa_estacao, cobertura_plataforma=cobertura_plataforma, cabine_bilhete=cabine_bilhete)

"""AS FARDAS DOS VEÍCULOS: a polícia, o choque, a ambulância (25/12/2026). O desenho é inventado: não é o de corporação nenhuma."""
import veiculos as V, pesados as S
from veiculos import arred, ret
from oficina import CELULAS
def giroflex(p, x, z, larg=1.15, baixo=False):
    p.caixa(x - .13, x + .13, -larg / 2, larg / 2, z + .02, z + .055, 'plastico', .012); a = larg / 2
    for y0, y1, m in ((.12, a, 'giro_vm'), (-a, -.12, 'giro_az'), (-.11, .11, 'plastico_cz')): p.caixa(x - .115, x + .115, y0, y1, z + .055, z + .135, m, .025)
def quebra_mato(p, x, W, z0, z1):
    for s in (1, -1): p.cano([(x - .10, s * .30, z0), (x + .06, s * .30, z0 + .02), (x + .05, s * .30, z1)], .024, 'plastico', 7)
    for z in (z0 + .12, z1 - .02): p.tubo((x + .06, -.42, z), (x + .06, .42, z), .024, 'plastico', 7)
def viatura(base, nome, prefixo='prefixo0', cor='lataria', tatica=False):
    def farda(p, f, X, W, topo, cint):
        C = f['C']; z0 = f['vao'] + .13; zc = cint(C / 2); a, b = f['F'] + .02, C - .10
        # a faixa escura de baixo, subindo pra trás, e o xadrez em cima dela
        for s, L in ((1, 'esq'), (-1, 'dir')):
            q = [(X(C) - .1, 0), (X(0) + .1, 0), (X(0) + .1, z0 + .10), (X(f['F'] + .5), z0 + .14), (X(C * .62), z0 + .26), (X(C - .4), zc - .03), (X(C) - .1, zc - .03)]; p.regiao(L, q, 'lataria2', minimo=.03)
        p.regiao('tras', ret(-W - .1, 0, W + .1, zc - .03), 'lataria2', onde=lambda c: c.x < X(C - .5), minimo=.02); p.regiao('frente', ret(-W - .1, 0, W + .1, z0 + .10), 'lataria2', onde=lambda c: c.x > X(.6), minimo=.02)
    p = V.carro(base, farda=farda, roda='liga_preta' if tatica else 'ferro'); f = V.FICHAS[base]; C, W = f['C'], f['L'] / 2; X = lambda d: C / 2 - d; topo, cint = V.curva(f['topo']), V.curva(f['cint']); P = f['portas']; zc = cint(C / 2); z0 = f['vao'] + .13
    cx = (P[0] + P[1]) / 2 + .02
    for L in ('esq', 'dir'):
        p.decalque(L, 'policia_pt', X(cx + .02), zc - .23, 1.02, .24); p.decalque(L, 'brasao', X(P[1] + .38), zc - .25, .24, .28); p.decalque(L, '190_br', X(C - .62 if not f.get('cacamba') else C - .7), zc - .24, .38, .20); p.decalque(L, prefixo, X(f['F'] + .02), f['r'] * 2 + .22 if f['r'] > .33 else zc - .14, .34, .088)
    # (no capô o nome se lê de frente; no teto, o prefixo grande, que é o que se vê de cima)
    letreiro_deitado(p, 'policia_pt', X(.62), .98, .23)
    a = f['cabine']; m = [d for d, z in f['topo'] if z == f['A']][0]; letreiro_deitado(p, prefixo, X(m + .62), 1.0, .26)
    giroflex(p, X(m + .05), f['A'] - .012, 1.12 if W > .8 else 1.0); quebra_mato(p, X(0), W, f['vao'] + .16, cint(.2) - .04)
    if f.get('cacamba'):                                    # a gaiola do preso
        xa, xb = X(C - .16), X(f['cacamba'][0] + .22); zt = topo(C - .5); y = W - .16; zz = f['A'] - .10; p.caixa(xa, xb, -y, y, zz - .05, zz, 'lataria2', .02)
        p.caixa(xa, xb, -y, y, zt - .02, zz - .04, 'lataria2')
        for s in (1, -1): [p.caixa(xa + (xb - xa) * (i + .2) / 3, xa + (xb - xa) * (i + .8) / 3, s * y - .006, s * y + .006, zt + .20, zz - .14, 'escuro') for i in range(3)]
        p.caixa(xa - .006, xa + .006, -.45, .45, zt + .16, zz - .16, 'escuro'); letreiro_deitado(p, 'policia_br', (xa + xb) / 2, 1.05, .25, zz + .006)
    p.nome = nome; return p
def letreiro_deitado(p, cel, x, w, h, z=None):
    """o nome no capô ou no teto, lido por quem está na frente do carro (de baixo pra cima na foto de cima)"""
    u0, v0, u1, v1 = CELULAS[cel]; n = 4; P = {}
    for i in range(n + 1):
        for j in range(2):
            y = (i / n - .5) * w; xx = x - (j - .5) * h; P[i, j] = p.na_chapa('cima', xx, y, .006) if z is None else (xx, y, z)
            if P[i, j] is None: return
    for i in range(n): q = [(i, 0), (i + 1, 0), (i + 1, 1), (i, 1)]; p.face([P[k] for k in q], 'pecas', uvs=[(u0 + (u1 - u0) * a / n, v0 + (v1 - v0) * b) for a, b in q])
def grade_no_vidro(p, f, X, W, js, passo=.075):
    for s in (1, -1):
        for a, b in js:
            z0, z1 = f['jan']; q = p.na_chapa('esq' if s > 0 else 'dir', X((a + b) / 2), (z0 + z1) / 2, .03); y = q.y
            for i in range(int((z1 - z0) / passo) + 1): p.tubo((X(b), y, z0 + i * passo), (X(a), y, z0 + i * passo), .006, 'preto', 3, tampas=False)
            for i in range(6): x = X(a + (b - a) * i / 5); p.tubo((x, y, z0), (x, y, z1), .009, 'preto', 3, tampas=False)
def choque_van():
    p = S.caixote('van'); f = S.CX['van']; C, W = f['C'], f['L'] / 2; X = lambda d: C / 2 - d; grade_no_vidro(p, f, X, W, f['janelas'][1:])
    for L in ('esq', 'dir'): p.decalque(L, 'choque_br', X(3.05), 1.02, 1.25, .32); p.decalque(L, 'militar_br', X(4.25), 2.24, 2.4, .32); p.decalque(L, 'brasao', X(1.62), 1.02, .30, .35)
    letreiro_deitado(p, 'choque_br', X(3.4), 1.5, .40); giroflex(p, X(2.45), 2.585, 1.4); quebra_mato(p, X(0), W, .42, 1.02); p.decalque('tras', 'choque_br', 0, 1.16, 1.0, .25); p.nome = 'choque_van'; return p
def choque_onibus():
    p = S.caixote('micro', cel_led='led_especial'); f = S.CX['micro']; C, W = f['C'], f['L'] / 2; X = lambda d: C / 2 - d; grade_no_vidro(p, f, X, W, f['janelas'][1:], .09)
    for L in ('esq', 'dir'): p.decalque(L, 'choque_br', X(4.0), .98, 1.7, .43); p.decalque(L, 'militar_br', X(4.6), 2.60, 3.0, .30); p.decalque(L, 'brasao', X(2.45), 1.0, .38, .44)
    letreiro_deitado(p, 'choque_br', X(4.6), 1.8, .46); giroflex(p, X(1.5), 2.935, 1.5); quebra_mato(p, X(0), W, .50, 1.18); p.nome = 'choque_onibus'; return p
def ambulancia():
    p = S.caixote('van', fechado=True); f = S.CX['van']; C, W = f['C'], f['L'] / 2; X = lambda d: C / 2 - d
    for L in ('esq', 'dir'):
        p.fita(L, [(X(C - .12), 1.20), (X(1.0), 1.20)], .20, 'lataria3', .006, .5); p.decalque(L, 'ambulancia', X(3.9), 1.72, 2.4, .41); p.decalque(L, '192', X(4.95), 2.22, .62, .32)
    letreiro_deitado(p, 'ambulancia_esp', X(.55), 1.15, .20); letreiro_deitado(p, 'ambulancia', X(3.9), 1.55, .30); p.decalque('tras', 'ambulancia', 0, 1.70, 1.35, .23); giroflex(p, X(2.42), 2.58, 1.5)
    for x in (X(3.3), X(5.6)):
        for s in (1, -1): q = p.na_chapa('esq' if s > 0 else 'dir', x, 2.36, 0); p.caixa(x - .09, x + .09, q.y - .02, q.y + s * .035, 2.32, 2.40, 'giro_vm', .012)
    p.nome = 'ambulancia'; return p
def caravana(nome='onibus'):
    """o rodoviário fretado: a faixa da cor da torcida (lataria2) subindo pra trás"""
    def farda(p, f, X, W, topo, _):
        C = f['C']
        for L in ('esq', 'dir'): p.regiao(L, [(X(C) - .1, 0), (X(8.6), 0), (X(10.2), 2.0), (X(10.9), 4.2), (X(C) - .1, 4.2)], 'lataria2', minimo=.03); p.regiao(L, [(X(8.2), 0), (X(7.7), 0), (X(9.3), 2.0), (X(10.0), 4.2), (X(10.5), 4.2), (X(9.8), 2.0)], 'lataria2', minimo=.03)
        p.regiao('tras', ret(-W - .1, 0, W + .1, 4.2), 'lataria2', onde=lambda c: c.x < X(C - .5), minimo=.02)
    p = S.caixote('onibus', farda=farda); f = S.CX['onibus']; X = lambda d: f['C'] / 2 - d
    for L in ('esq', 'dir'): p.decalque(L, 'fretamento', X(11.6), 1.62, 1.9, .34)
    p.nome = nome; return p
def base_movel():
    """a van da base: o toldo aberto do lado da calçada e a mesinha"""
    p = S.caixote('van', fechado=True); f = S.CX['van']; C, W = f['C'], f['L'] / 2; X = lambda d: C / 2 - d
    for L in ('esq', 'dir'): p.fita(L, [(X(C - .12), 1.10), (X(1.0), 1.10)], .26, 'lataria2', .006, .5); p.decalque(L, 'policia_pt', X(4.0), 1.80, 1.9, .44)
    p.decalque('dir', 'base', X(3.9), 1.45, 1.4, .25); letreiro_deitado(p, 'policia_pt', X(3.4), 1.5, .35); giroflex(p, X(2.42), 2.58, 1.5); y0, y1 = -W + .04, -W - 1.9
    p.face([(X(5.6), y1, 2.12), (X(2.4), y1, 2.12), (X(2.4), y0, 2.42), (X(5.6), y0, 2.42)], 'azul'); p.face([(X(5.6), y1, 1.94), (X(2.4), y1, 1.94), (X(2.4), y1, 2.12), (X(5.6), y1, 2.12)], 'azul')
    for x in (X(5.55), X(2.45)): p.tubo((x, y1 + .03, 0), (x, y1 + .03, 2.12), .018, 'metal', 6)
    p.caixa(X(4.6), X(3.4), y1 + .55, y1 + 1.15, .72, .76, 'branco', .01); [p.tubo((X(a), y, 0), (X(a), y, .72), .014, 'metal', 5) for a in (4.5, 3.5) for y in (y1 + .62, y1 + 1.08)]; p.nome = 'base_movel'; return p

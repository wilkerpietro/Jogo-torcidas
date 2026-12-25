"""
OS DE CAIXA (van, kombi, furgão, ônibus, caminhão) e AS MOTOS (25/12/2026). O casco é o da oficina; aqui a seção é reta, de quina redonda.
"""
import math
from oficina import Peca, curva, CELULAS
from veiculos import arred, ret, rot
from mathutils import Vector, Matrix

CX = {
  'kombi': dict(C=4.505, L=1.72, A=2.04, E=2.40, F=1.06, r=0.315, lr=0.18, vao=0.22, raio=0.20, bico=0.16, tomb=0.10, cint=1.18,
    topo=[(0, 1.05), (.02, 1.22), (.10, 1.36), (.34, 1.78), (.50, 1.92), (.85, 2.02), (1.4, 2.04), (4.1, 2.03), (4.36, 1.95), (4.47, 1.72), (4.505, 1.3)],
    jan=(1.27, 1.74), janelas=[(.62, 1.22), (1.34, 2.12), (2.26, 3.02), (3.16, 4.02)], para=(.07, .44, .62, .58), tras=(1.30, 1.72, .56), portas=[.52, 1.28, 2.20], cor2=1.14,
    farol='farol_redondo', fz=(.70, .92), fy=(.52, .74), lz=(.76, 1.02), ly=(.66, .82), lant='lant_tres', roda='calota', para_choque=.38, placa=.54),
  'furgao': dict(C=4.38, L=1.66, A=1.90, E=2.72, F=0.78, r=0.30, lr=0.18, vao=0.19, raio=0.10, bico=0.20, tomb=0.05, cint=1.02,
    topo=[(0, .60), (.03, .72), (.13, .82), (.7, .97), (.92, 1.03), (1.52, 1.44), (1.72, 1.55), (1.86, 1.80), (2.02, 1.89), (2.4, 1.90), (4.30, 1.89), (4.36, 1.82), (4.38, 1.6)],
    jan=(1.0, 1.42), janelas=[(1.16, 1.84)], para=(.97, 1.60, .66, .52), tras=None, portas=[1.18, 1.92], cor2=None,
    farol='farol_duplo', fz=(.56, .74), fy=(.44, .75), lz=(.70, 1.10), ly=(.72, .82), lant='lant_tres', roda='ferro', para_choque=.42, placa=.47, grade=('grade_colmeia', .44, .56, .68)),
  'van': dict(C=5.93, L=1.99, A=2.60, E=3.665, F=1.00, r=0.345, lr=0.22, vao=0.22, raio=0.16, bico=0.22, tomb=0.10, cint=1.32,
    topo=[(0, .78), (.03, .92), (.14, 1.04), (.62, 1.24), (.80, 1.32), (1.62, 2.16), (1.86, 2.36), (2.25, 2.55), (2.7, 2.60), (5.80, 2.58), (5.89, 2.52), (5.93, 2.2)],
    jan=(1.36, 1.98), janelas=[(1.02, 1.96), (2.14, 3.22), (3.34, 4.40), (4.52, 5.62)], para=(.84, 1.70, .80, .70), tras=(1.36, 2.02, .78), portas=[1.10, 2.05, 3.28], cor2=None,
    farol='farol_duplo', fz=(.78, 1.02), fy=(.58, .92), lz=(.86, 1.34), ly=(.88, .98), lant='lant_tres', roda='ferro', para_choque=.52, placa=.40, grade=('grade_colmeia', .50, .62, .86)),
  'micro': dict(C=8.00, L=2.30, A=2.95, E=4.20, F=1.55, r=0.42, lr=0.24, vao=0.34, raio=0.22, bico=0.12, tomb=0.05, cint=1.30, onibus=True,
    topo=[(0, 1.2), (.03, 1.9), (.10, 2.35), (.25, 2.68), (.6, 2.88), (1.2, 2.95), (7.7, 2.94), (7.93, 2.75), (8.0, 2.3)],
    jan=(1.42, 2.36), janelas=[(.48, 1.20), (1.95, 3.10), (3.20, 4.35), (4.45, 5.60), (5.70, 6.85), (6.95, 7.75)], frente=(1.30, 2.42, .98), tras=(1.55, 2.40, .86), portas=[1.28, 1.84], cor2=1.22, letreiro=(2.47, .62, .20),
    farol='farol_duplo', fz=(.66, .90), fy=(.62, 1.0), lz=(.72, 1.10), ly=(.90, 1.08), lant='lant_tres', roda='ferro_branca', para_choque=.60, placa=.46, dupla=True),
  'onibus_urbano': dict(C=12.10, L=2.50, A=3.20, E=5.95, F=2.60, r=0.50, lr=0.28, vao=0.34, raio=0.24, bico=0.10, tomb=0.04, cint=1.35, onibus=True,
    topo=[(0, 1.3), (.03, 2.2), (.08, 2.75), (.20, 3.02), (.5, 3.16), (1.1, 3.20), (11.7, 3.19), (12.0, 3.02), (12.1, 2.6)],
    jan=(1.48, 2.46), janelas=[(.42, 1.0), (2.15, 3.45), (3.55, 4.85), (4.95, 6.25), (7.45, 8.75), (8.85, 10.15), (10.25, 11.60)], janelas_dir=[(2.15, 3.45), (3.55, 4.85), (4.95, 6.05), (7.55, 8.75), (8.85, 10.15), (10.25, 11.60)], onibus_portas=[(.75, 1.75), (6.25, 7.40)],
    frente=(1.22, 2.60, 1.10), tras=(1.75, 2.55, .95), portas=[], cor2=1.15, letreiro=(2.80, .95, .24), ar=True,
    farol='farol_duplo', fz=(.66, .92), fy=(.72, 1.10), lz=(.80, 1.25), ly=(1.0, 1.18), lant='lant_tres', roda='ferro_branca', para_choque=.58, placa=.44, dupla=True, dados='led_estadio'),
  'onibus': dict(C=13.20, L=2.60, A=3.85, E=6.95, F=2.70, r=0.52, lr=0.29, vao=0.32, raio=0.26, bico=0.13, tomb=0.05, cint=1.95, onibus=True, eixo3=1.35,
    topo=[(0, 1.2), (.03, 1.9), (.10, 2.6), (.30, 3.2), (.62, 3.58), (1.1, 3.78), (1.8, 3.85), (12.7, 3.84), (13.05, 3.66), (13.2, 3.2)],
    jan=(2.05, 3.10), janelas=[(1.15, 2.90), (3.00, 4.75), (4.85, 6.60), (6.70, 8.45), (8.55, 10.30), (10.40, 12.40)], colado=True, onibus_portas=[(.62, 1.42)], bagageiro=True,
    frente=(1.42, 3.02, 1.16), tras=(2.45, 3.25, .92), portas=[], cor2=None, letreiro=(3.20, .70, .20), ar=True,
    farol='farol_led', fz=(.72, .98), fy=(.66, 1.12), lz=(.90, 1.50), ly=(1.04, 1.22), lant='lant_tres', roda='ferro_branca', para_choque=.0, placa=.48, dupla=True, dados='led_especial'),
}

def secao(d, f, topo):
    C, W = f['C'], f['L'] / 2; zt = topo(d); de = min(d, C - d); lim = 0.55 if f.get('onibus') else 0.50
    w = W * (1 - f['bico'] * max(0, 1 - de / lim) ** 2.6); zs = f['vao'] + 0.08 * max(0, 1 - de / 0.4) ** 1.5; zc = min(f['cint'], zs + 0.80 * (zt - zs)); H = zt - zc; cheio = f['A'] - f['cint']; k = min(1, H / cheio)
    R = f['raio'] * (0.45 + 0.55 * k); R = min(R, H * 0.62); g = w - f['tomb'] * k; a = zc - zs
    return [(0, zs), (w - 0.10, zs), (w - 0.02, zs + 0.05), (w - 0.004, zs + 0.35 * a), (w, zs + 0.7 * a), (w - 0.004, zc), ((w + g) / 2, zc + (H - R) * 0.55), (g, zt - R), (g - R * 0.29, zt - R * 0.29 * 1.05), (g - R, zt - 0.018 * k - 0.004), (g * 0.45, zt - 0.004), (0, zt)]

def caixote(nome, farda=None, cel_led=None, fechado=False, teto_liso=False):
    f = CX[nome]; p = Peca(nome); C, W = f['C'], f['L'] / 2; X = lambda d: C / 2 - d; topo = curva(f['topo']); r = f['r']; ex = [X(f['F']), X(f['F'] + f['E'])] + ([X(f['F'] + f['E'] + f['eixo3'])] if f.get('eixo3') else [])
    ds = sorted({round(d, 3) for d, _ in f['topo']} | {round(v, 3) for d in (.015, .06, .13, .22, .35, .5) for v in (d, C - d)} | {round(k * C / 12, 3) for k in range(1, 12)}); lim = [ds[0]]
    for d in ds[1:]:
        if d - lim[-1] > (0.012 if min(d, C - d) < .12 else .05): lim.append(d)
    lim[-1] = C
    p.fazer_casco([(X(d), secao(d, f, topo)) for d in lim[::-1]], 'lataria', arcos=[(x, r + 0.07, s * (W - (0.62 if f.get('dupla') else 0.32)), s * (W + 0.2), r) for x in ex for s in (1, -1)])
    lado = lambda s: 'esq' if s > 0 else 'dir'; fr = lambda c: c.x > X(0.8); tr = lambda c: c.x < X(C - 0.6)
    if farda: farda(p, f, X, W, topo, None)
    elif f['cor2']:                                         # a saia de outra cor
        for e in ('esq', 'dir'): p.regiao(e, ret(X(C) - .1, 0, X(0) + .1, f['cor2']), 'lataria2', minimo=0.02)
        for e, o in (('frente', fr), ('tras', tr)): p.regiao(e, ret(-W - .1, 0, W + .1, f['cor2']), 'lataria2', onde=o, minimo=0.02)
    # ---- os vidros ----
    z0, z1 = f['jan']
    for s in (1, -1):
        L = lado(s); js = f.get('janelas_dir', f['janelas']) if s < 0 else f['janelas']
        if fechado: js = js[:1]
        if f.get('colado') and not fechado:                 # o rodoviário: o vidro corrido, com a emenda
            a, b = js[0][0], js[-1][1]; p.regiao(L, arred(ret(X(b), z0 - .02, X(a), z1 + .02), .10), 'vidro', minimo=.3)
            for u, v in zip(js, js[1:]): p.fita(L, [(X((u[1] + v[0]) / 2), z0), (X((u[1] + v[0]) / 2), z1)], .035, 'borracha', .004, .4)
        else:
            for i, (a, b) in enumerate(js):
                q = ret(X(b), z0, X(a), z1)
                if i == 0 and nome in ('kombi', 'furgao', 'van'): zt = min(z1, topo(a + .22) - .22); q = [(X(b), z0), (X(a), z0), (X(a) - .02, z0 + .10), (X(a + (b - a) * .55), z1), (X(b), z1)]
                p.regiao(L, arred(q, .06), 'borracha', minimo=.3); m = .02; q = [(x + (m if x < X((a + b) / 2) else -m), z + (m if z < (z0 + z1) / 2 else -m)) for x, z in q]; p.regiao(L, arred(q, .05), 'vidro', minimo=.3)
                if nome == 'onibus_urbano' and b - a > 1: p.fita(L, [(X(b) + .03, z1 - .34), (X(a) - .03, z1 - .34)], .03, 'borracha', .004, .6); p.fita(L, [(X((a + b) / 2), z1 - .34), (X((a + b) / 2), z1 - .02)], .03, 'borracha', .004, .6)
        if s < 0:
            for a, b in f.get('onibus_portas', []):          # as portas do ônibus ficam do lado da calçada
                zp0, zp1 = .42, (2.52 if nome == 'onibus_urbano' else 2.75); p.regiao(L, arred(ret(X(b), zp0, X(a), zp1), .05), 'borracha', minimo=.3); m = (a + b) / 2
                for u, v in ((a, m), (m, b)): p.regiao(L, arred(ret(X(v) + .03, zp0 + .10, X(u) - .03, zp1 - .05), .04), 'vidro', minimo=.3)
    if f.get('para'):
        a, b, ya, yb = f['para']; on = lambda c: X(b + .25) < c.x < X(a - .12); q = [(X(a), -ya), (X(a - .015), 0), (X(a), ya), (X(b), yb), (X(b), -yb)]; p.regiao('cima', arred(q, .07), 'borracha', onde=on, minimo=.08); p.regiao('cima', arred([(x + (-.02 if x > X((a + b) / 2) else .02), y * .97) for x, y in q], .06), 'vidro', onde=on, minimo=.08)
        if nome == 'kombi': p.fita('cima', [(X(a), 0), (X(b), 0)], .03, 'borracha', .006)
    if f.get('frente'):
        a, b, y = f['frente']; q = arred([(-y, a), (y, a), (y - .06, b), (-y + .06, b)], .12); p.regiao('frente', q, 'vidro', onde=fr, minimo=.05)
        for s in (1, -1): p.tubo(p.na_chapa('frente', s * .75, a + .03, .02), p.na_chapa('frente', s * .10, a + .50, .02), .012, 'plastico', 4)
    if f.get('letreiro'):
        z, y, h = f['letreiro']; q = ret(-y, z - h / 2, y, z + h / 2); p.regiao('frente', q, 'pecas', cel=cel_led or f.get('dados', 'led_centro'), onde=lambda c: c.x > X(1.6), minimo=.02)
    if f['tras'] and not fechado: a, b, y = f['tras']; q = [(-y, a), (y, a), (y - .03, b), (-y + .03, b)]; p.regiao('tras', arred(q, .08), 'borracha', onde=tr, minimo=.2); p.regiao('tras', arred([(u * .965, v + (.02 if v == a else -.02)) for u, v in q], .07), 'vidro', onde=tr, minimo=.2)
    # ---- para-choque, luzes, placas ----
    if f['para_choque'] and nome != 'kombi':
        for e, o in (('frente', fr), ('tras', tr)): p.regiao(e, ret(-W - .1, 0, W + .1, f['para_choque']), 'plastico', onde=o, minimo=.04)
    if nome == 'kombi':
        for x, k in ((X(-.03), 1), (X(C + .03), -1)): p.cano([(x - k * .20, -W * .93, .44), (x - k * .04, -W * .78, .44), (x, 0, .44), (x - k * .04, W * .78, .44), (x - k * .20, W * .93, .44)], .055, 'branco', 7)
    if f.get('grade'): g, z0_, z1_, y = f['grade']; p.regiao('frente', arred(ret(-y, z0_, y, z1_), .03), 'pecas', cel=g, onde=fr, minimo=.05)
    for s in (1, -1):
        (a, b), (u, v) = f['fz'], f['fy']; v = min(v, W - .10)
        if f['farol'] == 'farol_redondo':
            c = p.na_chapa('frente', s * .60, .81, .0); p.torno((c.x - .05, c.y, c.z), (1, 0, 0), [(.125, 0), (.12, .06), (.10, .075)], 'cromo', 16); u0, v0, u1, v1 = CELULAS['farol_redondo']; k = [2 * math.pi * i / 16 for i in range(16)]
            p.face([(c.x + .024, c.y + .1 * math.cos(q), c.z + .1 * math.sin(q)) for q in k], 'pecas', uvs=[((u0 + u1) / 2 + math.cos(q) * (v1 - v0) * .235, (v0 + v1) / 2 + math.sin(q) * (v1 - v0) * .47) for q in k], liso=True)
        else: q = [(s * u, a + .03), (s * v, a), (s * (v + .02), b), (s * u, b)]; p.regiao('frente', arred(q if s > 0 else q[::-1], .04), 'pecas', cel=f['farol'], onde=fr, minimo=.04, espelho=s < 0)
        (a, b), (u, v) = f['lz'], f['ly']; q = ret(s * u, a, s * v, b); p.regiao('tras', arred(q if s > 0 else q[::-1], .02), 'pecas', cel=f['lant'], onde=tr, minimo=.04)
    for e, s in (('frente', 1), ('tras', -1)):
        z = f['placa'] + (.0 if s > 0 else .10); q = p.na_chapa(e, 0, z, .012)
        if q: p.face([(q.x, -s * .2, z - .065), (q.x, s * .2, z - .065), (q.x, s * .2, z + .065), (q.x, -s * .2, z + .065)], 'pecas', cel='placa%d' % (len(nome) % 6))
    # ---- portas, bagageiro, retrovisor, ar, rodas ----
    zs = f['vao'] + .08
    for s in (1, -1):
        L = lado(s)
        for i, d in enumerate(f['portas']):
            if i == 2 and s > 0: continue                    # (a de correr é só do lado da calçada)
            na = any(abs(X(d) - x) < r + .09 for x in ex); p.fita(L, [(X(d), zs if not na else 2 * r + .12), (X(d), f['jan'][1] + .10)], .010, passo=.2)
        if len(f['portas']) > 1:
            d = f['portas'][1] - .16; h = p.na_chapa(L, X(d), f['jan'][0] - .10); p.caixa(h.x - .09, h.x + .09, h.y - .01, h.y + s * .035, h.z - .015, h.z + .015, 'plastico', .008)
        if nome in ('van', 'kombi', 'furgao') and s < 0 and len(f['portas']) > 2: p.fita(L, [(X(C - .35), f['jan'][0] - .16), (X(f['portas'][1]), f['jan'][0] - .16)], .022, 'plastico', .006, .4)
        if f.get('bagageiro'):
            a, b = f['F'] + r + .25, f['F'] + f['E'] - r - .25; zz = (.42, 1.30); p.fita(L, [(X(a), zz[0]), (X(b), zz[0]), (X(b), zz[1]), (X(a), zz[1])], .012, fecha=True, passo=.5)
            for i in (1, 2): x = X(a + (b - a) * i / 3); p.fita(L, [(x, zz[0]), (x, zz[1])], .012, passo=.5)
        if f.get('onibus'):
            m = p.na_chapa('frente', s * (W - .22), f['A'] - .62, 0) or Vector((X(.3), s * (W - .22), f['A'] - .62)); p.cano([(m.x - .05, m.y, m.z), (m.x + .28, m.y + s * .10, m.z + .03), (m.x + .32, s * (W + .10), m.z - .15)], .022, 'plastico', 6); p.caixa(m.x + .27, m.x + .35, s * (W + .10) - .11, s * (W + .10) + .11, m.z - .60, m.z - .12, 'plastico', .03, mats={'tras': 'espelho'})
        else:
            d = f['portas'][0] + .06; m = p.na_chapa(L, X(d), f['jan'][0] + .06); p.caixa(m.x - .02, m.x + .04, m.y - s * .01, m.y + s * .12, m.z - .02, m.z + .02, 'plastico'); p.caixa(m.x - .03, m.x + .06, m.y + s * .08, m.y + s * .27, m.z - .10, m.z + .19, 'plastico', .025, mats={'tras': 'espelho'})
    if f.get('ar') and not teto_liso: zt = f['A']; p.caixa(X(C * .40), X(C * .23), -.85, .85, zt - .03, zt + .22, 'branco', .08); p.caixa(X(C * .80), X(C * .66), -.62, .62, zt - .03, zt + .16, 'branco', .06); [p.caixa(X(C * d) - .32, X(C * d) + .32, -.32, .32, zt - .02, zt + .05, 'plastico_cz', .02) for d in (.52, .60, .90)]
    for i, x in enumerate(ex):
        for s in (1, -1): p.roda(x, s * (W - .04), r, f['lr'], s, f['roda'], 20 if r > .4 else 18, aro=.58 if r > .4 else .64, dupla=bool(f.get('dupla')) and i == 1)
    p.altura = f['A']; return p

def caminhao(nome='caminhao', carga='bau'):
    """o três-quartos de entrega: a cabine e o baú (ou a carroceria de madeira)"""
    p = Peca(nome); C, W, A = 6.6, 1.05, 2.35; X = lambda d: C / 2 - d; topo = curva([(0, 1.15), (.03, 1.55), (.12, 1.9), (.30, 2.16), (.6, 2.31), (1.1, 2.35), (1.62, 2.33), (1.70, 2.2)]); f = dict(C=1.72, L=2.1, A=A, vao=.50, raio=.16, bico=.10, tomb=.10, cint=1.42); r = .42; ex = [X(1.05), X(4.75)]
    lim = [0, .015, .06, .13, .25, .4, .6, .85, 1.1, 1.35, 1.55, 1.66, 1.70]; p.fazer_casco([(X(d), secao(d, f, topo)) for d in lim[::-1]], 'lataria', arcos=[(ex[0], r + .08, s * (W - .38), s * (W + .2), r) for s in (1, -1)])
    for s in (1, -1):
        L = 'esq' if s > 0 else 'dir'; q = [(X(1.42), 1.45), (X(.38), 1.45), (X(.42), 1.70), (X(.62), 2.06), (X(1.42), 2.06)]; p.regiao(L, arred(q, .06), 'borracha', minimo=.3); p.regiao(L, arred([(x * .985 + X(.9) * .015, z + (.02 if z < 1.6 else -.02)) for x, z in q], .05), 'vidro', minimo=.3); p.fita(L, [(X(1.5), 1.02), (X(1.5), 2.12)]); p.fita(L, [(X(.36), 1.0), (X(.34), 1.45)])
        q = [(s * .55, .80), (s * .92, .80), (s * .93, 1.02), (s * .55, 1.02)]; p.regiao('frente', arred(q if s > 0 else q[::-1], .03), 'pecas', cel='farol_duplo', espelho=s < 0, minimo=.05)
        p.cano([(X(.32), s * (W - .06), 1.95), (X(.12), s * (W + .16), 1.9), (X(.12), s * (W + .16), 1.55)], .016, 'plastico', 5); p.caixa(X(.12) - .03, X(.12) + .03, s * (W + .16) - .09, s * (W + .16) + .09, 1.50, 1.86, 'plastico', .02, mats={'tras': 'espelho'})
        p.caixa(X(1.9) - 4.55, X(1.9), s * .42 - .04, s * .42 + .04, .62, .80, 'preto')
    p.regiao('frente', arred([(-.86, 1.38), (.86, 1.38), (.80, 2.02), (-.80, 2.02)], .09), 'vidro', minimo=.05); p.regiao('frente', arred(ret(-.48, .86, .48, 1.14), .03), 'pecas', cel='grade_frisos', minimo=.05); p.regiao('frente', ret(-1.2, .3, 1.2, .74), 'plastico', minimo=.03); q = p.na_chapa('frente', 0, .60, .012); p.face([(q.x, -.2, .535), (q.x, .2, .535), (q.x, .2, .665), (q.x, -.2, .665)], 'pecas', cel='placa2')
    a, b = X(C), X(1.86)
    if carga == 'bau':
        p.caixa(a, b, -1.1, 1.1, .84, 3.0, 'branco', .025)
        for s in (1, -1):
            for i in range(1, 8): x = a + (b - a) * i / 8; p.caixa(x - .02, x + .02, s * 1.1 - .006, s * 1.1 + .006, .90, 2.94, 'metal')
            p.caixa(a, b, s * 1.1 - .012, s * 1.1 + .012, .84, .95, 'metal'); y = s * 1.112; u0, v0, u1, v1 = CELULAS['carga']; xa, xb = (.9, -1.9) if s > 0 else (-1.9, .9); p.face([(xa, y, 1.9), (xb, y, 1.9), (xb, y, 2.26), (xa, y, 2.26)], 'pecas', cel='carga')
        for y in (-.02, .02): p.caixa(a - .012, a, y - .008, y + .008, .9, 2.94, 'metal')
        for y in (-.35, .35): p.tubo((a - .03, y, .92), (a - .03, y, 2.92), .016, 'metal', 6)
    else:
        p.caixa(a, b, -1.1, 1.1, .84, .92, 'madeira'); [p.caixa(a, b, s * 1.08 - .02, s * 1.08 + .02, .95 + k * .17, 1.08 + k * .17, 'madeira') for s in (1, -1) for k in range(3)]; [p.caixa(x - .02, x + .02, -1.08, 1.08, .95 + k * .17, 1.08 + k * .17, 'madeira') for x in (a + .02, b - .02) for k in range(4)]; [p.caixa(a + (b - a) * i / 5 - .04, a + (b - a) * i / 5 + .04, s * 1.11 - .02, s * 1.11 + .02, .84, 1.46, 'metal') for s in (1, -1) for i in range(6)]
    for s in (1, -1): p.face([(a - .02, s * .95, .60), (a - .02, s * .62, .60), (a - .02, s * .62, .78), (a - .02, s * .95, .78)] if s > 0 else [(a - .02, -.62, .60), (a - .02, -.95, .60), (a - .02, -.95, .78), (a - .02, -.62, .78)], 'pecas', cel='lant_tres')
    p.caixa(a - .02, a + .06, -1.0, 1.0, .42, .54, 'plastico')
    for i, x in enumerate(ex):
        for s in (1, -1): p.roda(x, s * (W - .02), r, .24, s, 'ferro_branca', 20, aro=.58, dupla=i == 1)
    p.altura = 3.0; return p

# ---------------------------------------------------------------------
# AS MOTOS
# ---------------------------------------------------------------------
def _pneu(p, x, r, larg, desenho):
    c = (x, 0, r); p.torno(c, (0, 1, 0), [(r * .70, -larg * .40), (r * .86, -larg * .5), (r * .97, -larg * .28), (r, 0), (r * .97, larg * .28), (r * .86, larg * .5), (r * .70, larg * .40)], 'pneu', 20); n = 20; u0, v0, u1, v1 = CELULAS['roda_' + desenho]; R = r * .74
    for s in (1, -1):
        k = [2 * math.pi * i / n for i in range(n)]; k = k[::-1] if s > 0 else k; p.face([(x + R * math.cos(a), s * larg * .30, r + R * math.sin(a)) for a in k], 'pecas', uvs=[(u0 + (u1 - u0) * (.5 + .5 * math.cos(a)), v0 + (v1 - v0) * (.5 + .5 * math.sin(a))) for a in k])
def _bojo(p, secs, mat, n=10, tampas=True):
    """o volume macio ao longo de x: [(x, meia-largura, z de baixo, z de cima)] de seção oval"""
    an = []; k = p.mat(mat)
    for x, w, a, b in secs: an.append([p.bm.verts.new((x, w * math.copysign(abs(math.cos(t)) ** .75, math.cos(t)), (a + b) / 2 + (b - a) / 2 * math.copysign(abs(math.sin(t)) ** .75, math.sin(t)))) for t in [2 * math.pi * i / n for i in range(n)]])
    for A, B in zip(an, an[1:]):
        for i in range(n): f = p.bm.faces.new([A[i], B[i], B[(i + 1) % n], A[(i + 1) % n]]); f.material_index = k; f.smooth = True
    if tampas:
        for q, inv in ((an[0], False), (an[-1], True)): f = p.bm.faces.new(q[::-1] if inv else q); f.material_index = k; f.smooth = True
def moto(nome='moto', tipo='rua'):
    """a de 160 cilindradas (2,03 × 0,75 × 1,09 m, 1,31 m entre eixos); 'entrega' leva o baú, 'pm' é a trail da polícia"""
    p = Peca(nome); pm = tipo == 'pm'; k = 1.10 if pm else 1.0; xf, xt = .655 * k, -.655 * k; rf, rt = (.33, .32) if pm else (.30, .30); cor = 'lataria'
    _pneu(p, xf, rf, .09, 'liga10' if not pm else 'liga_preta'); _pneu(p, xt, rt, .11, 'liga10' if not pm else 'liga_preta'); zc = .20 * (k - 1); T = (.34 * k, 0, .94 + zc)
    for s in (1, -1):
        p.tubo((xf, s * .085, rf), (T[0] + .02, s * .085, T[2] - .02), .021, 'metal', 8); p.tubo((xt, s * .10, rt), (xt + .33, s * .075, .40), .022, 'preto', 6); p.tubo((xt + .02, s * .125, rt + .02), (xt + .12, s * .125, .70 + zc), .018, 'lataria3' if pm else 'cromo', 7); p.tubo((xt + .02, s * .125, rt + .05), (xt + .10, s * .125, .60), .032, 'preto', 8)
        p.cano([(T[0] - .03, s * .02, T[2] + .06), (T[0] - .03, s * .14, T[2] + .11), (T[0] - .09, s * .30, T[2] + .13), (T[0] - .15, s * .37, T[2] + .11)], .012, 'preto', 6); p.tubo((T[0] - .10, s * .31, T[2] + .128), (T[0] - .155, s * .38, T[2] + .109), .019, 'borracha', 7)
        p.tubo((T[0] - .06, s * .23, T[2] + .13), (T[0] - .05, s * .28, T[2] + .27), .006, 'preto', 4); p.caixa(T[0] - .06, T[0] - .035, s * .30 - .055, s * .30 + .055, T[2] + .25, T[2] + .32, 'preto', .012, mats={'tras': 'espelho'})
        p.tubo((-.02, s * .10, .34), (-.02, s * .24, .33), .014, 'preto', 5); p.tubo((T[0] + .06, s * .10, T[2] - .10), (T[0] + .06, s * .17, T[2] - .10), .012, 'preto', 5); p.caixa(T[0] + .045, T[0] + .09, s * .19 - .035, s * .19 + .035, T[2] - .125, T[2] - .075, 'laranja', .012)
    p.cano([(T[0] - .02, 0, T[2]), (.28, 0, .52), (.20, 0, .26), (-.18, 0, .26), (-.26, 0, .48)], .02, 'preto', 6)
    p.caixa(-.17, .17, -.12, .12, .25, .44, 'motor', .035); [p.caixa(.02 + i * .0, .20, -.085, .085, .44 + i * .036, .458 + i * .036, 'motor') for i in range(6)]; p.caixa(.04, .18, -.07, .07, .43, .67, 'motor'); p.torno((-.06, .115, .34), (0, 1, 0), [(.085, 0), (.08, .035), (0, .04)], 'motor', 12); p.torno((-.06, -.115, .34), (0, -1, 0), [(.085, 0), (.08, .035), (0, .04)], 'motor', 12)
    p.cano([(.17, -.03, .58), (.27, -.05, .46), (.20, -.10, .26), (-.12, -.14, .24), (-.30, -.15, .27)], .019, 'cromo', 7); p.tubo((-.30, -.15, .27), (-.74 * k, -.17, .37), .035, 'cromo' if not pm else 'preto', 10, r2=.045)
    z = zc * .6; _bojo(p, [(.34, .05, .80 + z, .92 + z), (.27, .115, .74 + z, .97 + z), (.12, .145, .71 + z, .98 + z), (-.02, .12, .72 + z, .94 + z), (-.10, .08, .74 + z, .86 + z)], cor, 12); p.torno((.14, 0, .972 + z), (0, 0, 1), [(.035, 0), (.035, .014), (0, .016)], 'cromo', 10)
    _bojo(p, [(-.04, .07, .74 + z, .84 + z), (-.16, .115, .73 + z, .85 + z), (-.38, .13, .75 + z, .86 + z), (-.60, .12, .80 + z, .91 + z), (-.72, .09, .84 + z, .92 + z)], 'banco', 10)
    _bojo(p, [(-.18, .10, .56 + z, .73 + z), (-.45, .10, .64 + z, .78 + z), (-.72, .085, .74 + z, .86 + z), (-.88, .05, .80 + z, .87 + z)], cor, 10); p.caixa(-.915, -.88, -.05, .05, .79 + z, .86 + z, 'lataria3', .01); p.cano([(-.52, -.13, .90 + z), (-.80, -.13, .95 + z), (-.88, 0, .955 + z), (-.80, .13, .95 + z), (-.52, .13, .90 + z)], .012, 'preto', 6)
    [p.caixa(xt - .02 - .30 * math.sin(a) - .07, xt - .02 - .30 * math.sin(a) + .07, -.055, .055, rt + .345 * math.cos(a) - .006, rt + .345 * math.cos(a) + .006, 'preto', gira=rot('Y', -math.degrees(a))) for a in (.15, .5, .85, 1.2)]; p.face([(-.985, .09, .52), (-.985, -.09, .52), (-.955, -.09, .66), (-.955, .09, .66)], 'pecas', cel='placa%d' % (3 if pm else 1))
    for a in (-.75, -.35, .05, .45): x, zf = xf - (rf + .035) * math.sin(a), rf + (rf + .035) * math.cos(a); p.caixa(x - .068, x + .068, -.05, .05, zf - .005, zf + .005, cor, gira=rot('Y', -math.degrees(a)))
    c = (T[0] + .06, 0, T[2] + .0); p.torno(c, (1, 0, .05), [(.03, -.07), (.085, -.02), (.092, .035), (.080, .045)], 'preto', 14); u0, v0, u1, v1 = CELULAS['farol_redondo']; q = [2 * math.pi * i / 14 for i in range(14)]; p.face([(c[0] + .046, .082 * math.cos(a), c[2] + .082 * math.sin(a)) for a in q], 'pecas', uvs=[((u0 + u1) / 2 + math.cos(a) * (v1 - v0) * .235, (v0 + v1) / 2 + math.sin(a) * (v1 - v0) * .47) for a in q]); p.caixa(T[0] - .02, T[0] + .04, -.08, .08, T[2] + .09, T[2] + .15, 'preto', .02)
    if tipo == 'entrega': p.caixa(-.98, -.50, -.23, .23, .94, 1.38, 'lataria2', .03); p.caixa(-.99, -.49, -.235, .235, 1.28, 1.30, 'preto')
    if pm:
        for s in (1, -1): p.caixa(-.92, -.46, s * .30 - .11, s * .30 + .11, .56, .86, 'branco', .04); y = s * .412; xa, xb = (-.50, -.88) if s > 0 else (-.88, -.50); p.face([(xa, y, .66), (xb, y, .66), (xb, y, .76), (xa, y, .76)], 'pecas', cel='policia_pt')
        p.caixa(-1.02, -.68, -.20, .20, 1.00, 1.26, 'branco', .05); p.tubo((-.96, .15, 1.26), (-.96, .15, 1.50), .012, 'preto', 5); p.caixa(-1.02, -.90, .10, .20, 1.50, 1.58, 'giro_vm', .02)
        p.face([(T[0] + .10, -.16, T[2] + .12), (T[0] + .10, .16, T[2] + .12), (T[0] - .04, .13, T[2] + .46), (T[0] - .04, -.13, T[2] + .46)], 'vidro'); [p.caixa(T[0] + .05, T[0] + .12, s * .19 - .04, s * .19 + .04, T[2] + .0, T[2] + .07, 'giro_vm' if s > 0 else 'giro_az', .015) for s in (1, -1)]
    # (parada, a moto deita no descanso)
    p.tubo((-.10, .10, .27), (-.20, .26, .01), .012, 'preto', 5); p.altura = 1.1; p.pegadas = [[(-1.0, -.32), (.98, -.32), (.98, .32), (-1.0, .32)]]; return p
def bis(nome='motoneta'):
    """a motoneta de roda grande, de 110: o escudo de perna, o banco inteiriço"""
    p = Peca(nome); _pneu(p, .62, .28, .075, 'liga5'); _pneu(p, -.62, .28, .085, 'liga5'); c = 'lataria'
    for s in (1, -1): p.tubo((.62, s * .07, .28), (.44, s * .07, .72), .02, 'preto', 7); p.tubo((-.62, s * .10, .30), (-.52, s * .11, .62), .024, 'preto', 7); p.cano([(.38, s * .03, .98), (.34, s * .18, 1.01), (.26, s * .33, .99)], .013, 'preto', 6); p.tubo((.30, s * .26, 1.0), (.33, s * .30, 1.14), .006, 'preto', 4); p.caixa(.32, .345, s * .31 - .05, s * .31 + .05, 1.12, 1.19, 'preto', .012, mats={'tras': 'espelho'}); p.caixa(-.02, .06, s * .19 - .06, s * .19 + .06, .27, .30, 'borracha')
    _bojo(p, [(.62, .05, .50, .62), (.50, .09, .54, .80), (.42, .12, .56, 1.02), (.33, .10, .60, 1.04), (.30, .05, .62, .98)], c, 12)
    for s in (1, -1): p.caixa(.24, .36, s * .15 - .05, s * .15 + .05, .34, .80, 'branco', .035)
    _bojo(p, [(.34, .06, .52, .66), (.10, .09, .38, .54), (-.12, .10, .40, .64), (-.35, .12, .46, .76), (-.62, .11, .60, .80), (-.84, .06, .72, .80)], c, 12); _bojo(p, [(-.08, .08, .66, .76), (-.25, .125, .70, .82), (-.50, .13, .76, .87), (-.72, .10, .79, .87)], 'banco', 10); p.caixa(-.12, .16, -.10, .10, .22, .40, 'motor', .03); p.cano([(.10, -.08, .30), (.0, -.14, .22), (-.30, -.15, .24)], .018, 'metal', 6); p.tubo((-.30, -.15, .24), (-.72, -.16, .33), .036, 'metal', 9)
    for a in (-.7, -.3, .1, .5): x, z = .62 - .315 * math.sin(a), .28 + .315 * math.cos(a); p.caixa(x - .06, x + .06, -.05, .05, z - .005, z + .005, c, gira=rot('Y', -math.degrees(a)))
    p.torno((.42, 0, .94), (1, 0, .1), [(.05, 0), (.075, .05), (.07, .07), (0, .075)], 'farol', 12); p.caixa(-.88, -.83, -.05, .05, .70, .77, 'lataria3', .01); p.face([(-.90, .09, .50), (-.90, -.09, .50), (-.87, -.09, .64), (-.87, .09, .64)], 'pecas', cel='placa4'); p.tubo((-.05, .10, .26), (-.14, .25, .01), .011, 'preto', 5); p.altura = 1.05; p.pegadas = [[(-.95, -.3), (.92, -.3), (.92, .3), (-.95, .3)]]; return p

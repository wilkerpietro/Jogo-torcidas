"""
OS VEÍCULOS (25/12/2026; o pedido do dono: "uma pra modelar as demais coisas"). Carrocerias brasileiras de verdade, sem marca.

Cada carro é uma ficha: as medidas (comprimento C, largura L, altura A, entre-eixos E, balanço da frente F), o perfil de cima (`topo`)
e a linha da cintura (`cint`) em [distância do para-choque da frente, altura], as janelas e as luzes. `carro()` monta.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from oficina import Peca, curva, CELULAS, VISTAS
from mathutils import Matrix, Vector

def rot(eixo, graus): return Matrix.Rotation(math.radians(graus), 3, eixo)
def arred(pts, r=0.03, n=2):
    """o polígono de quina arredondada"""
    out = []; N = len(pts)
    for i in range(N):
        p, a, b = Vector(pts[i]), Vector(pts[i - 1]), Vector(pts[(i + 1) % N]); da, db = a - p, b - p; k = min(r, da.length * 0.45, db.length * 0.45)
        A, B = p + da.normalized() * k, p + db.normalized() * k
        for j in range(n + 1): t = j / n; q = A * (1 - t) ** 2 + p * 2 * t * (1 - t) + B * t * t; out.append((q.x, q.y))
    return out
def ret(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

FICHAS = {
  # o quadradinho dos anos 80/90
  'hatch_velho': dict(C=3.69, L=1.55, A=1.44, E=2.36, F=0.70, r=0.27, lr=0.155, vao=0.20,
    topo=[(0, .60), (.03, .70), (.10, .79), (.75, .86), (.92, .90), (1.52, 1.36), (1.75, 1.42), (2.5, 1.44), (3.30, 1.39), (3.40, 1.33), (3.60, .98), (3.66, .86), (3.69, .60)],
    cint=[(0, .58), (.06, .72), (.9, .83), (2.4, .87), (3.55, .88), (3.69, .58)], teto=0.60, cabine=(.92, 3.62), janelas=[(1.05, 2.06), (2.14, 2.80), (2.88, 3.34)], portas=[1.16, 2.10, 2.86],
    farol='farol_liso', fz=(.50, .66), fy=(.44, .73), lant='lant_tres', lz=(.62, .84), ly=(.52, .74), grade='grade_barras', gz=(.51, .65), gy=.42, roda='ferro', parachoque='plastico', pz=.44, friso=True, quadrado=.7),
  # o popular de duas portas, o mais comum da rua
  'hatch_popular': dict(C=3.81, L=1.65, A=1.43, E=2.47, F=0.74, r=0.285, lr=0.165, vao=0.19,
    topo=[(0, .56), (.03, .66), (.12, .75), (.8, .885), (1.02, .945), (1.70, 1.35), (1.95, 1.415), (2.5, 1.43), (3.15, 1.38), (3.42, 1.27), (3.68, .98), (3.77, .88), (3.81, .56)],
    cint=[(0, .54), (.10, .69), (1.0, .86), (2.5, .90), (3.6, .92), (3.81, .54)], teto=0.59, cabine=(1.02, 3.70), janelas=[(1.18, 2.36), (2.46, 3.38)], portas=[1.24, 2.40],
    farol='farol_duplo', fz=(.52, .69), fy=(.42, .78), lant='lant_moldura', lz=(.68, .90), ly=(.52, .80), grade='grade_barras', gz=(.53, .63), gy=.38, roda='calota', parachoque='cor', pz=.40, friso=True),
  # o hatch de hoje
  'hatch': dict(C=4.16, L=1.73, A=1.475, E=2.55, F=0.80, r=0.305, lr=0.185, vao=0.18,
    topo=[(0, .58), (.03, .70), (.14, .80), (.7, .93), (.98, .985), (1.80, 1.40), (2.05, 1.46), (2.6, 1.475), (3.35, 1.42), (3.62, 1.35), (3.95, 1.03), (4.10, .92), (4.16, .56)],
    cint=[(0, .56), (.14, .74), (1.0, .91), (2.5, .96), (3.7, 1.02), (4.02, .96), (4.16, .54)], teto=0.60, cabine=(.98, 4.00), janelas=[(1.22, 2.30), (2.38, 3.18), (3.24, 3.60)], portas=[1.36, 2.34, 3.22],
    farol='farol_duplo', fz=(.64, .79), fy=(.42, .82), lant='lant_moldura', lz=(.76, .97), ly=(.44, .83), grade='grade_colmeia', gz=(.36, .56), gy=.46, roda='liga5', parachoque='cor', pz=.34, neblina=True),
  'seda_popular': dict(C=4.38, L=1.66, A=1.44, E=2.47, F=0.76, r=0.285, lr=0.17, vao=0.18,
    topo=[(0, .56), (.03, .67), (.13, .76), (.8, .89), (1.02, .945), (1.70, 1.35), (1.95, 1.42), (2.5, 1.44), (3.05, 1.38), (3.28, 1.29), (3.68, 1.03), (3.85, 1.005), (4.25, .985), (4.34, .92), (4.38, .56)],
    cint=[(0, .54), (.10, .70), (1.0, .86), (2.5, .90), (3.6, .935), (4.25, .92), (4.38, .54)], teto=0.59, cabine=(1.02, 3.72), janelas=[(1.18, 2.10), (2.18, 2.92), (2.98, 3.24)], portas=[1.24, 2.14, 2.96], mala=3.74,
    farol='farol_duplo', fz=(.53, .70), fy=(.43, .79), lant='lant_moldura', lz=(.70, .90), ly=(.48, .80), grade='grade_frisos', gz=(.55, .66), gy=.39, roda='calota', parachoque='cor', pz=.40, friso=True),
  'seda': dict(C=4.63, L=1.78, A=1.46, E=2.70, F=0.92, r=0.32, lr=0.205, vao=0.17,
    topo=[(0, .56), (.03, .68), (.15, .78), (.85, .92), (1.16, .975), (2.02, 1.385), (2.30, 1.45), (2.8, 1.46), (3.35, 1.40), (3.62, 1.32), (4.08, 1.07), (4.25, 1.045), (4.52, 1.02), (4.59, .95), (4.63, .56)],
    cint=[(0, .54), (.14, .72), (1.2, .90), (2.7, .945), (3.9, .98), (4.48, .95), (4.63, .54)], teto=0.61, cabine=(1.16, 4.12), janelas=[(1.42, 2.44), (2.52, 3.36), (3.42, 3.72)], portas=[1.50, 2.48, 3.40], mala=4.14,
    farol='farol_led', fz=(.62, .75), fy=(.40, .85), lant='lant_moldura', lz=(.76, .93), ly=(.36, .86), grade='grade_frisos', gz=(.36, .60), gy=.52, roda='liga10', parachoque='cor', pz=.32, neblina=True),
  'suv': dict(C=4.30, L=1.79, A=1.63, E=2.61, F=0.83, r=0.345, lr=0.215, vao=0.22,
    topo=[(0, .70), (.03, .85), (.13, .95), (.75, 1.06), (1.02, 1.11), (1.68, 1.52), (1.95, 1.61), (2.6, 1.63), (3.5, 1.59), (3.82, 1.52), (4.10, 1.18), (4.24, 1.05), (4.30, .66)],
    cint=[(0, .66), (.14, .88), (1.0, 1.03), (2.5, 1.07), (3.8, 1.11), (4.14, 1.05), (4.30, .62)], teto=0.66, cabine=(1.02, 4.12), janelas=[(1.24, 2.22), (2.30, 3.12), (3.18, 3.70)], portas=[1.32, 2.26, 3.16],
    farol='farol_led', fz=(.74, .90), fy=(.42, .86), lant='lant_moldura', lz=(.84, 1.06), ly=(.46, .87), grade='grade_colmeia', gz=(.68, .86), gy=.40, roda='liga5', parachoque='plastico', pz=.50, caixa_roda=True, rack=True),
  'perua': dict(C=4.12, L=1.62, A=1.44, E=2.36, F=0.72, r=0.28, lr=0.16, vao=0.19,
    topo=[(0, .58), (.03, .68), (.10, .77), (.8, .865), (1.0, .91), (1.62, 1.36), (1.85, 1.42), (2.6, 1.44), (3.70, 1.41), (3.84, 1.35), (4.02, .98), (4.08, .86), (4.12, .58)],
    cint=[(0, .56), (.08, .70), (1.0, .84), (2.4, .88), (3.95, .89), (4.12, .56)], teto=0.60, cabine=(1.0, 4.04), janelas=[(1.14, 2.22), (2.32, 3.06), (3.14, 3.78)], portas=[1.22, 2.27],
    farol='farol_liso', fz=(.50, .66), fy=(.44, .76), lant='lant_tres', lz=(.62, .86), ly=(.56, .77), grade='grade_frisos', gz=(.51, .65), gy=.42, roda='calota', parachoque='plastico', pz=.45, friso=True, rack=True, quadrado=.8),
  'picape_pequena': dict(C=4.47, L=1.73, A=1.585, E=2.74, F=0.80, r=0.315, lr=0.195, vao=0.21, cacamba=(2.58, 4.38),
    topo=[(0, .64), (.03, .77), (.13, .87), (.75, .99), (1.0, 1.04), (1.62, 1.46), (1.85, 1.56), (2.2, 1.585), (2.42, 1.55), (2.52, 1.46), (2.62, 1.03), (4.40, 1.05), (4.44, 1.0), (4.47, .60)],
    cint=[(0, .61), (.13, .80), (1.0, .965), (2.45, .995), (2.62, 1.0), (4.38, 1.015), (4.47, .58)], teto=0.62, cabine=(1.0, 2.60), janelas=[(1.20, 2.12), (2.18, 2.44)], portas=[1.28, 2.15],
    farol='farol_duplo', fz=(.66, .83), fy=(.44, .83), lant='lant_tres', lz=(.66, .97), ly=(.70, .85), grade='grade_colmeia', gz=(.60, .78), gy=.42, roda='ferro', parachoque='plastico', pz=.48, caixa_roda=True),
  'picape': dict(C=5.33, L=1.86, A=1.82, E=3.09, F=0.99, r=0.385, lr=0.26, vao=0.28, cacamba=(3.76, 5.24),
    topo=[(0, .80), (.03, .97), (.14, 1.07), (.9, 1.18), (1.26, 1.23), (1.98, 1.70), (2.25, 1.80), (2.9, 1.82), (3.42, 1.77), (3.58, 1.67), (3.74, 1.21), (5.26, 1.23), (5.30, 1.17), (5.33, .74)],
    cint=[(0, .76), (.14, 1.0), (1.2, 1.15), (3.5, 1.17), (3.78, 1.175), (5.24, 1.19), (5.33, .70)], teto=0.68, cabine=(1.26, 3.72), janelas=[(1.52, 2.44), (2.52, 3.36)], portas=[1.58, 2.48, 3.44],
    farol='farol_led', fz=(.84, 1.02), fy=(.48, .89), lant='lant_tres', lz=(.80, 1.13), ly=(.74, .91), grade='grade_frisos', gz=(.70, .98), gy=.46, roda='liga5', parachoque='cor', pz=.56, estribo=True, caixa_roda=True),
  'minivan': dict(C=4.36, L=1.74, A=1.66, E=2.62, F=0.82, r=0.305, lr=0.19, vao=0.18,
    topo=[(0, .62), (.03, .75), (.13, .86), (.6, 1.0), (.82, 1.06), (1.60, 1.53), (1.90, 1.64), (2.6, 1.66), (3.6, 1.62), (3.96, 1.55), (4.16, 1.12), (4.30, .98), (4.36, .60)],
    cint=[(0, .59), (.13, .79), (.9, .97), (2.5, 1.02), (3.9, 1.04), (4.22, .98), (4.36, .57)], teto=0.66, cabine=(.82, 4.20), janelas=[(1.02, 1.42), (1.50, 2.36), (2.44, 3.24), (3.32, 3.88)], portas=[1.46, 2.40, 3.28],
    farol='farol_duplo', fz=(.66, .85), fy=(.44, .83), lant='lant_moldura', lz=(.86, 1.28), ly=(.66, .84), grade='grade_frisos', gz=(.46, .64), gy=.46, roda='calota', parachoque='cor', pz=.38),
  # o redondo dos anos 60
  'besouro': dict(C=4.03, L=1.54, A=1.50, E=2.40, F=0.78, r=0.315, lr=0.15, vao=0.22,
    topo=[(0, .42), (.05, .60), (.20, .75), (.5, .87), (.95, .97), (1.12, 1.02), (1.46, 1.36), (1.72, 1.46), (2.15, 1.50), (2.7, 1.42), (3.2, 1.20), (3.6, .94), (3.88, .68), (4.03, .42)],
    cint=[(0, .40), (.2, .62), (1.0, .88), (2.2, .93), (3.0, .90), (3.6, .74), (4.03, .40)], teto=0.54, cabine=(1.12, 3.3), janelas=[(1.26, 2.06), (2.16, 2.86)], portas=[1.30, 2.12], redondo=True,
    farol='farol_redondo', fz=(.55, .75), fy=(.46, .68), lant='lant_moldura', lz=(.50, .64), ly=(.56, .68), grade=None, roda='calota', parachoque='cromo', pz=.0, rodateto=True),
}

def secao(x, d, f, topo, cint):
    """a meia-seção do carro a `d` metros do para-choque da frente"""
    C, W = f['C'], f['L'] / 2; q = f.get('quadrado', 1.0); zt, zb = topo(d), cint(d); zt = max(zt, zb + 0.012); de = min(d, C - d)
    bico = 0.17 * q if not f.get('redondo') else 0.42
    comp = 0.42 if not f.get('redondo') else 1.1
    w = W * (1 - bico * max(0, 1 - de / comp) ** 2.4)
    if d < 1.2 or d > C - 1.0: w -= 0.015
    zs = f['vao'] + 0.10 * max(0, 1 - de / 0.45) ** 1.5; H = zt - zb; hm = f['A'] - cint(C * 0.55); k = min(1.0, max(0.0, H / hm)); g = (w - 0.075) * (1 - k) + min(f['teto'], w - 0.06) * k; a = zb - zs
    return [(0, zs), (w - 0.14, zs), (w - 0.035, zs + 0.045), (w - 0.008, zs + 0.30 * a), (w, zs + 0.58 * a), (w - 0.012, zs + 0.84 * a), (w - 0.045, zb - 0.006), (w - 0.062, zb + 0.004),
            ((w - 0.062) * 0.5 + g * 0.5 + 0.012 * k, zb + 0.45 * H), (g, zb + 0.82 * H), (g - 0.055, zb + 0.93 * H), (g * 0.55, zb + 0.985 * H), (0, zt)]

def carro(nome, farda=None, roda=None):
    f = FICHAS[nome]; p = Peca(nome); C, W = f['C'], f['L'] / 2; X = lambda d: C / 2 - d; topo, cint = curva(f['topo']), curva(f['cint']); r = f['r']; ex = [X(f['F']), X(f['F'] + f['E'])]
    ds = sorted({round(d, 3) for d, _ in f['topo']} | {round(d, 3) for d in (.015, .06, .10, .22, .35, C - .015, C - .06, C - .12, C - .22, C - .35)} | {round(k * C / 20, 3) for k in range(1, 20)}); lim = [ds[0]]
    for d in ds[1:]:
        if d - lim[-1] > (0.012 if min(d, C - d) < 0.12 else 0.035): lim.append(d)
    if lim[-1] != C: lim[-1] = C
    cor2 = 'lataria2' if farda else 'lataria'
    p.fazer_casco([(X(d), secao(X(d), d, f, topo, cint)) for d in lim[::-1]], 'lataria', arcos=[(x, r + 0.055, s * (W - 0.30), s * (W + 0.2), r) for x in ex for s in (1, -1)])
    lado = lambda s: 'esq' if s > 0 else 'dir'
    # ---- os vidros: a borracha em volta e o vidro dentro ----
    zb = lambda d: cint(d) + 0.028; zc = lambda d: cint(d) + (topo(d) - cint(d)) * 0.80 - 0.012; c0, c1 = f['cabine']; vidros = []
    for a, b in f['janelas']:
        n = max(2, round((b - a) / 0.16)); xs = [a + (b - a) * i / n for i in range(n + 1)]; cima = [(X(d), zc(d)) for d in xs if zc(d) > zb(d) + 0.05]; baixo = [(X(d), zb(d)) for d in xs if zc(d) > zb(d) + 0.0 or d > a + 0.05]
        if len(cima) < 2: continue
        # (a janela da frente e a de trás fecham em ponta, seguindo a coluna)
        vidros.append(baixo + cima[::-1])
    def dentro(pol, k):
        cx = sum(q[0] for q in pol) / len(pol); cz = sum(q[1] for q in pol) / len(pol); w = max(q[0] for q in pol) - min(q[0] for q in pol); h = max(q[1] for q in pol) - min(q[1] for q in pol)
        return [(cx + (x - cx) * (1 - 2 * k / w), cz + (z - cz) * (1 - 2 * k / h)) for x, z in pol]
    cabine = lambda c: X(c1) - 0.05 < c.x < X(c0) + 0.05
    for s in (1, -1):
        for v in vidros: p.regiao(lado(s), arred(v, 0.045), 'borracha', onde=cabine, minimo=0.3); p.regiao(lado(s), arred(dentro(v, 0.016), 0.04), 'vidro', onde=cabine, minimo=0.3)
    g0 = f['teto']; top = max(d for d, z in f['topo'] if z == f['A']); dv = [d for d, z in f['topo'] if d > c0 and z > f['A'] - 0.13][0]
    y0, y1 = min(W - 0.17, g0 + 0.10), g0 - 0.085; para = [(X(c0 + 0.05), -y0), (X(c0 + 0.02), 0), (X(c0 + 0.05), y0), (X(dv - 0.03), y1), (X(dv - 0.05), 0), (X(dv - 0.03), -y1)]
    frentec = lambda c: X(dv + 0.1) < c.x < X(c0 - 0.08); p.regiao('cima', para[::-1], 'borracha', onde=frentec); p.regiao('cima', [(x + (-0.018 if x > X((c0 + dv) / 2) else 0.018), y * 0.972) for x, y in para][::-1], 'vidro', onde=frentec)
    # o vidro de trás
    if nome in ('hatch_velho', 'hatch_popular', 'hatch', 'suv', 'perua', 'minivan'):
        zt = topo(f['janelas'][-1][1]) - 0.055; tz0 = cint(C - 0.35) + 0.05; g1 = min(g0 - 0.06, 0.56); pol = [(-g1 - 0.05, tz0), (g1 + 0.05, tz0), (g1 - 0.02, zt), (-g1 + 0.02, zt)]; onde = lambda c: c.x < X(C - 0.95)
        p.regiao('tras', arred(pol, 0.07), 'borracha', onde=onde, minimo=0.2); p.regiao('tras', arred(dentro(pol, 0.02), 0.06), 'vidro', onde=onde, minimo=0.2)
    elif f.get('cacamba'):
        z0, z1 = cint(c1) + 0.10, f['A'] - 0.13; g1 = g0 - 0.10; pol = arred([(-g1 - 0.03, z0), (g1 + 0.03, z0), (g1, z1), (-g1, z1)], 0.05); onde = lambda c: X(c1 + 0.1) < c.x < X(c1 - 0.35)
        p.regiao('tras', pol, 'vidro', onde=onde, minimo=0.2)
    else:
        a, b = (c1 - 0.06, [d for d, z in f['topo'] if d < c1 and z > f['A'] - 0.17][-1] + 0.05) if not f.get('redondo') else (3.02, 2.62); ga, gb = (y0 - 0.04, y1) if not f.get('redondo') else (0.40, 0.42); pol = [(X(a), -ga), (X(a), ga), (X(b), gb), (X(b), -gb)]; onde = lambda c: X(a + 0.1) < c.x < X(b - 0.1)
        p.regiao('cima', arred(pol[::-1], 0.06), 'borracha', onde=onde); p.regiao('cima', arred([(x + (0.018 if x < X((a + b) / 2) else -0.018), y * 0.965) for x, y in pol][::-1], 0.05), 'vidro', onde=onde)
    # ---- a frente e a traseira ----
    fr = lambda c: c.x > X(0.62); tr = lambda c: c.x < X(C - 0.55)
    if f['pz']:
        if f['parachoque'] == 'plastico':
            for e, o in (('frente', fr), ('tras', tr)): p.regiao(e, ret(-W - 0.1, 0.05, W + 0.1, f['pz']), 'plastico', onde=o, minimo=0.05)
        else: [p.regiao(e, ret(-W * 0.8, 0.05, W * 0.8, 0.26), 'plastico', onde=o, minimo=0.05) for e, o in (('frente', fr), ('tras', tr))]
    if f.get('caixa_roda') or f['parachoque'] == 'plastico':
        for s in (1, -1): p.regiao(lado(s), ret(X(C) - 0.1, 0.0, X(0) + 0.1, f['vao'] + 0.11), 'plastico', minimo=0.05)
    if f['grade']:
        z0, z1 = f['gz']; g = f['gy']; p.regiao('frente', arred(ret(-g - 0.012, z0 - 0.012, g + 0.012, z1 + 0.012), 0.03), 'cromo' if f['grade'] == 'grade_frisos' else 'plastico', onde=fr); p.regiao('frente', arred(ret(-g, z0, g, z1), 0.025), 'pecas', cel=f['grade'], onde=fr)
    for s in (1, -1):
        (z0, z1), (y0_, y1_) = f['fz'], f['fy']; y1_ = min(y1_, W - 0.085)
        if f['farol'] == 'farol_redondo':
            c = p.na_chapa('frente', s * 0.57, 0.65, 0); p.torno((c.x - 0.10, c.y, c.z), (1, 0, 0), [(0.125, 0.0), (0.12, 0.10), (0.10, 0.135)], 'lataria', 14, mats=['lataria', 'cromo']); u0, v0, u1, v1 = CELULAS['farol_redondo']; uc, vc = (u0 + u1) / 2, (v0 + v1) / 2; k = [2 * math.pi * i / 14 for i in range(14)]
            p.face([(c.x + 0.036, c.y + 0.10 * math.cos(a), c.z + 0.10 * math.sin(a)) for a in k], 'pecas', uvs=[(uc + math.cos(a) * (v1 - v0) * 0.235, vc + math.sin(a) * (v1 - v0) * 0.47) for a in k], liso=True)
        else:
            inc = 0.045 if f['farol'] != 'farol_liso' else 0.0; q = [(s * y0_, z0 + inc), (s * y1_, z0), (s * (y1_ + 0.03), z1), (s * y0_, z1 - 0.01)]; p.regiao('frente', arred(q if s > 0 else q[::-1], 0.025), 'pecas', cel=f['farol'], onde=fr, minimo=0.05, espelho=s < 0)
        (z0, z1), (y0_, y1_) = f['lz'], f['ly']; q = [(s * y0_, z0), (s * (y1_ + 0.02), z0), (s * (y1_ + 0.02), z1), (s * y0_, z1)]; p.regiao('tras', arred(q if s > 0 else q[::-1], 0.02), 'pecas', cel=f['lant'], onde=tr, minimo=0.05)
        if f.get('neblina'): p.regiao('frente', arred(ret(s * 0.66 - 0.07, 0.36, s * 0.66 + 0.07, 0.46), 0.03), 'plastico', onde=fr); p.regiao('frente', arred(ret(s * 0.66 - 0.035, 0.38, s * 0.66 + 0.035, 0.44), 0.02), 'farol', onde=fr)
    if f['parachoque'] == 'cromo':
        for e, k in ((X(-0.05), 1), (X(C + 0.04), -1)): p.cano([(e - k * 0.16, -W * 0.80, .46), (e - k * 0.02, -W * 0.62, .46), (e, 0, .46), (e - k * 0.02, W * 0.62, .46), (e - k * 0.16, W * 0.80, .46)], 0.045, 'cromo', 7); [p.tubo((e, s * 0.36, .36), (e, s * 0.36, .58), 0.022, 'cromo', 6) for s in (1, -1)]
    # as placas
    zp = (0.30, 0.50) if f['pz'] and f['pz'] < 0.45 else (0.36, 0.56)
    for e, z in (('frente', max(f['vao'] + 0.20, f['gz'][0] - 0.09) if f['grade'] else 0.46), ('tras', (f['lz'][0] + f['lz'][1]) / 2 - 0.02 if not f.get('cacamba') else 0.52)):
        k = 0.052 if f['parachoque'] == 'cromo' else 0.012; q = p.na_chapa(e, 0, z, k)
        if q: s = 1 if e == 'frente' else -1; pl = 'placa%d' % (sum(map(ord, nome)) % 6) if f['roda'] != 'ferro' and not f.get('redondo') else 'placa_velha%d' % (len(nome) % 2); p.face([(q.x, -s * 0.2, z - 0.065), (q.x, s * 0.2, z - 0.065), (q.x, s * 0.2, z + 0.065), (q.x, -s * 0.2, z + 0.065)], 'pecas', cel=pl)
    # ---- a pintura da farda entra aqui, antes das frestas ----
    if farda: farda(p, f, X, W, topo, cint)
    # ---- as portas, a tampa, o capô: a fresta fina ----
    zs = f['vao'] + 0.10
    for s in (1, -1):
        L = lado(s); P = f['portas']
        for i, d in enumerate(P):
            alto = zb(d) + 0.0; dd = 0.05 if i == 0 else 0
            na_roda = any(abs(X(d) - x) < r + 0.09 for x in ex); z0 = zs if not na_roda else r + 0.36
            p.fita(L, [(X(d - dd), z0), (X(d), zs + 0.3 if not na_roda else z0 + 0.12), (X(d), alto)], 0.009)
        fim = P[-1] if len(P) > 1 else P[0] + 1.0; p.fita(L, [(X(P[0] - 0.05), zs), (X(min(fim, f['F'] + f['E'] - r - 0.1)), zs)], 0.009)
        # as maçanetas, o friso, o retrovisor
        for a, b in zip(P, P[1:]):
            h = p.na_chapa(L, X(b - 0.17), cint(b) - 0.085, 0.0)
            if h: p.caixa(h.x - 0.085, h.x + 0.085, h.y - 0.012, h.y + s * 0.030, h.z - 0.014, h.z + 0.014, 'lataria' if f['parachoque'] == 'cor' else 'plastico', 0.008)
        if f.get('friso'): p.fita(L, [(X(f['F'] + r + 0.14), 0.50), (X(f['F'] + f['E'] - r - 0.14), 0.50)], 0.055, 'plastico', 0.008, 0.4)
        m = p.na_chapa(L, X(P[0] + 0.10), zb(P[0] + 0.10) + 0.05, 0.0)
        if m: k = 1.25 if f['A'] > 1.6 else 1.0; p.caixa(m.x - 0.02, m.x + 0.05, m.y - s * 0.01, m.y + s * 0.06, m.z - 0.02, m.z + 0.02, 'plastico'); p.caixa(m.x - 0.045, m.x + 0.06, m.y + s * 0.05, m.y + s * (0.05 + 0.17 * k), m.z - 0.045, m.z + 0.075 * k, 'lataria' if f['parachoque'] == 'cor' else 'plastico', 0.022, mats={'tras': 'espelho'})
        if f.get('estribo'): p.caixa(X(f['F'] + f['E'] - r - 0.15), X(f['F'] + r + 0.15), s * (W - 0.10) - 0.06, s * (W - 0.10) + 0.06, f['vao'] + 0.03, f['vao'] + 0.07, 'plastico', 0.012)
        if f.get('rack'): a, b = X(dv + 0.25), X(c1 - 0.62); y = s * (g0 - 0.10); z = lambda x: topo(C / 2 - x) - 0.015; p.cano([(a, y, z(a)), (a - 0.07, y, z(a) + 0.05), ((a + b) / 2, y, z((a + b) / 2) + 0.06), (b + 0.07, y, z(b) + 0.05), (b, y, z(b))], 0.013, 'plastico', 5)
        if f.get('rodateto'): p.cano([(X(2.78), s * 0.70, .33), (X(1.16), s * 0.70, .33)], 0.035, 'plastico', 6)
    cap = [(X(0.10), -(W - 0.24)), (X(0.14), -(W - 0.17)), (X(c0 - 0.03), -(W - 0.13)), (X(c0 + 0.0), 0), (X(c0 - 0.03), W - 0.13), (X(0.14), W - 0.17), (X(0.10), W - 0.24)]; p.fita('cima', cap, 0.010)
    if not f.get('redondo'): p.fita('cima', [(X(0.10), -(W - 0.24)), (X(0.085), 0), (X(0.10), W - 0.24)], 0.010)
    if f.get('mala'): a = f['mala']; p.fita('cima', [(X(C - 0.07), -(W - 0.2)), (X(a), -(W - 0.17)), (X(a), W - 0.17), (X(C - 0.07), W - 0.2)], 0.010)
    if not f.get('redondo'): z = f['lz'][0] - 0.03; yy = f['ly'][0] - 0.02; p.fita('tras', [(-yy - 0.16, z), (yy + 0.16, z)], 0.010)
    # os limpadores e a antena
    for y, k in ((0.42, 1), (-0.12, 1)):
        a, b = p.na_chapa('cima', X(c0 + 0.03), y, 0.012), p.na_chapa('cima', X(c0 + 0.22), y - 0.40, 0.014)
        if a and b: p.tubo(a, b, 0.007, 'plastico', 4)
    if not farda: a = p.na_chapa('cima', X(dv + 0.12), 0, -0.005); p.tubo(a, a + Vector((-0.20, 0, 0.28)), 0.005, 'plastico', 4, r2=0.002)
    if f['parachoque'] != 'cromo': p.tubo((X(C) + 0.14, -W * 0.55, f['vao'] + 0.03), (X(C) + 0.02, -W * 0.55, f['vao'] + 0.03), 0.024, 'cromo', 8)
    # ---- a caçamba da picape: o vão cavado em cima ----
    if f.get('cacamba'):
        a, b = X(f['cacamba'][1]), X(f['cacamba'][0] + 0.12); zt = topo(f['cacamba'][1] - 0.3); y = W - 0.13; z0 = 0.62 * (f['A'] / 1.6)
        p.regiao('cima', ret(a, -y, b, y), 'some', onde=lambda c: c.x < X(c1 - 0.05), minimo=0.3)
        k = p.mats.index('some'); import bmesh; bmesh.ops.delete(p.casco, geom=[q for q in p.casco.faces if q.material_index == k], context='FACES'); p._arv = None
        for pts, mt in (([(a, -y, z0), (b, -y, z0), (b, y, z0), (a, y, z0)], 'plastico'), ([(b, -y, z0), (a, -y, z0), (a, -y, zt), (b, -y, zt)], 'lataria'), ([(a, y, z0), (b, y, z0), (b, y, zt), (a, y, zt)], 'lataria'), ([(b, y, z0), (b, -y, z0), (b, -y, zt), (b, y, zt)], 'lataria'), ([(a, -y, z0), (a, y, z0), (a, y, zt), (a, -y, zt)], 'lataria')): p.face(pts, mt)
        for x in [a + (b - a) * (i + 0.5) / 5 for i in range(5)]: p.caixa(x - 0.03, x + 0.03, -y, y, z0, z0 + 0.025, 'plastico')
        p.caixa(a - 0.0, b, -y - 0.035, -y + 0.01, zt - 0.012, zt + 0.022, 'plastico', 0.008); p.caixa(a, b, y - 0.01, y + 0.035, zt - 0.012, zt + 0.022, 'plastico', 0.008); p.caixa(X(C) + 0.045, a + 0.02, -y - 0.02, y + 0.02, zt - 0.012, zt + 0.022, 'plastico', 0.008)
    # ---- as rodas ----
    for x in ex:
        for s in (1, -1): p.roda(x, s * (W - 0.035), r, f['lr'], s, roda or f['roda'])
    p.altura = f['A']; return p

CARROS = list(FICHAS)

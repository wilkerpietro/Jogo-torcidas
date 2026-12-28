"""
O QUARTEIRÃO DE BAIRRO (o Blender, 22/12/2026)

Um quarteirão inteiro a partir do retângulo dele (em metros do tabuleiro, y
pra baixo) e dos lados que dão pra rua: a calçada com o meio-fio, a fileira
de casas de frente pra cada rua e o miolo (as lajes e os telhados que se
veem por cima e pelas esquinas). Serve a praça e as cenas que vierem;
a rua (rua.py) tem a sua própria, mais antiga.
"""
import math
import pecas as P
from pecas import Quadro

Y = lambda yb: -yb

def separados(A, C, folga=.05):
    """dois retângulos (de qualquer giro) que não se tocam"""
    for R in (A, C):
        for k in range(2):
            n = (R[k + 1][1] - R[k][1], R[k][0] - R[k + 1][0]); l = math.hypot(*n) or 1; a = [(p[0] * n[0] + p[1] * n[1]) / l for p in A]; c = [(p[0] * n[0] + p[1] * n[1]) / l for p in C]
            if max(a) < min(c) + folga or max(c) < min(a) + folga: return True
    return False

def miolo_variado(K, M, rnd, x0, x1, y0, y1, HC, cores, favela=False, dentro=None):
    """O MIOLO DO QUARTEIRÃO COMO SE VÊ DE CIMA (25/12/2026; antes era um tapete de laje cinza-escura): telhado de barro, fibrocimento, laje
    clara, laje com a manta vermelha, laje de varal, e o quintal de terra com árvore"""
    MAT = K.MAT; laje = [M['laje'], MAT('laje_clara', 'reboco', (0.62, 0.60, 0.56), 3.0), MAT('laje_clara', 'reboco', (0.62, 0.60, 0.56), 3.0), MAT('laje_manta', 'reboco', (0.50, 0.22, 0.15), 3.0)]
    paredes = [M['tijolo'], M['cru']] + ([M['tijolo']] * 2 if favela else [M['reboco7']]); lotes = []; x = x0
    def por(a, b, w, d, n=0):
        """o lote inteiro se couber; senão, em quatro, até 2,4 m: o quarteirão não fica com buraco"""
        if not dentro or dentro(a, b, w, d): lotes.append((a, b, w, d)); return
        if min(w, d) < 4.8 and n or n > 1: return
        for p, q in ((0, 0), (1, 0), (0, 1), (1, 1)): por(a + p * w / 2, b + q * d / 2, w / 2, d / 2, n + 1)
    while x < x1 - 2:
        w = min(rnd.uniform(5, 9), x1 - x); y = y0
        while y < y1 - 2: d = min(rnd.uniform(5, 9), y1 - y); por(x, y, w, d); y += d
        x += w
    for a, b, w, d in lotes:
        if True:
            r = rnd.random(); Q = Quadro(K, a, Y(b + d), 0.0, HC); mat = rnd.choice(paredes + [rnd.choice(cores)]); cx, cy = a + w / 2, Y(b + d / 2)
            if r < (0.22 if favela else 0.42):               # o telhado de barro
                h = rnd.choice([2.9, 2.9, 5.7]); K.caixa(cx, cy, HC, w - 0.1, d - 0.1, h, mat); P.telhado_duas_aguas(Q, M, w, d, h, beiral=0.2)
            elif r < (0.44 if favela else 0.56):             # o fibrocimento, de uma água
                h = rnd.choice([2.7, 2.9, 5.5]); K.caixa(cx, cy, HC, w - 0.1, d - 0.1, h, mat); K.quad((a - .1, Y(b + d + .1), HC + h + .05), (a + w + .1, Y(b + d + .1), HC + h + .05), (a + w + .1, Y(b - .1), HC + h + .05 + d * .13), (a - .1, Y(b - .1), HC + h + .05 + d * .13), M['fibro']); K.caixa(cx, Y(b + .06), HC + h, w - .1, .12, d * .13 - .05, mat)
            elif r < (0.56 if favela else 0.72):             # o quintal
                K.quad((a, Y(b + d), HC + .02), (a + w, Y(b + d), HC + .02), (a + w, Y(b), HC + .02), (a, Y(b), HC + .02), M['terra'])
                for sx, sy, lx, ly in ((w / 2, .07, w, .14), (.07, d / 2, .14, d)): K.caixa(a + sx, Y(b + sy), HC, lx, ly, 2.1, mat)
                if rnd.random() < .6: P.arvore(K, M, a + w * .5, Y(b + d * .5), rnd.uniform(3.8, 5.2), rnd.uniform(1.3, 2.0), quintal=True)
                else: K.caixa(a + w * .3, Y(b + d * .3), HC, w * .5, d * .45, 2.4, mat); K.caixa(a + w * .3, Y(b + d * .3), HC + 2.4, w * .54, d * .5, .06, M['fibro'])
            else:                                            # a laje
                h = 2.8 * (rnd.choice([1, 1, 2, 2, 3]) + (1 if favela else 0)); l = rnd.choice(laje); K.caixa(cx, cy, HC, w - 0.1, d - 0.1, h, mat); K.caixa(cx, cy, HC + h - 0.14, w, d, 0.16, l)
                if rnd.random() < 0.45:
                    for sx, sy, lx, ly in ((w / 2, .06, w, .12), (w / 2, d - .06, w, .12), (.06, d / 2, .12, d), (w - .06, d / 2, .12, d)): K.caixa(a + sx, Y(b + sy), HC + h, lx, ly, .8, mat)
                if rnd.random() < 0.5: P.caixa_dagua(Q, M, w * 0.35, d * 0.7, h + 0.02)
                if rnd.random() < 0.25: P.varal(Q, M, w * .15, w * .85, d * .35, h + 1.9)
                if rnd.random() < 0.3: K.caixa(a + w * .7, Y(b + d * .7), HC + h, w * .45, d * .45, 2.3, M['tijolo']); K.caixa(a + w * .7, Y(b + d * .7), HC + h + 2.3, w * .52, d * .52, .06, M['fibro'])

class Bairro:
    def __init__(self, K, M, rnd, tipos, favela=False, HC=0.15, nomes=None, lim=(-45.0, 163.0, -45.0, 124.0), branco=0.0):
        self.K, self.M, self.rnd, self.tipos, self.favela, self.HC = K, M, rnd, tipos, favela, HC
        self.nomes = list(nomes or []); rnd.shuffle(self.nomes)
        self.lim = lim; self.branco = branco
        self.cores = [M['reboco%d' % i] for i in range(10)]
        self.frentes = []; self.bares = []; self.casas = []

    def tipo(self):
        r = self.rnd.random(); acc = 0
        for k, v in self.tipos.items():
            acc += v
            if r <= acc: return k
        return list(self.tipos)[-1]

    def casa(self, Q, w, d, tipo):
        M, rnd = self.M, self.rnd
        # (a casa caiada de branco, a mais comum do bairro da foto)
        cor = M['reboco7'] if rnd.random() < self.branco else rnd.choice(self.cores)
        if tipo == 'terrea': return P.casa_terrea(Q, M, w, d, cor, rnd)
        if tipo == 'grade':
            # a térrea branca com o muro baixo e a grade branca na frente (a primeira foto)
            hm = 1.0
            Q.caixa(w * 0.35, 0.08, 0, w * 0.7, 0.16, hm, M['cru'], mats={'frente': M['reboco7']})
            for k in range(int(w * 0.7 / 0.12)):
                Q.caixa(0.06 + k * 0.12, 0.08, hm, 0.03, 0.03, 1.2, M['ferro_br'])
            Q.caixa(w * 0.35, 0.08, hm + 1.2, w * 0.7, 0.05, 0.05, M['ferro_br'])
            Q.caixa(w * 0.85, 0.08, 0, w * 0.3, 0.2, 2.3, M['cru'], mats={'frente': M['reboco7']})
            P.porta(Q, M, w * 0.85, 0.9, 2.1, 'ferro_br')
            Q.quad((0.1, 0.2, 0.02), (w * 0.7, 0.2, 0.02), (w * 0.7, 2.0, 0.02), (0.1, 2.0, 0.02), M['concreto'])
            Q2 = Q.sub(0, 2.0)
            P.casa_terrea(Q2, M, w, d - 2.0, M['reboco7'], rnd)
            Q.bloqueia(0, 0, w, 2.0, 2.3)
            return 4.2
        if tipo == 'sobrado': return P.sobrado_laje(Q, M, w, d, cor, rnd, rnd.choice([2, 2, 3]))
        if tipo == 'muro': return P.muro_e_casa(Q, M, w, d, cor, rnd)
        if tipo == 'tijolo':
            andares = rnd.choice([1, 2, 2, 3, 3]) if self.favela else rnd.choice([1, 2, 2])
            return P.casa_tijolo(Q, M, w, d, rnd, andares, favela=self.favela)
        if tipo == 'comercio':
            nome = self.nomes.pop() if self.nomes else 'MERCADINHO'
            h = P.comercio(Q, M, w, d, cor, rnd, nome, rnd.choice([1, 2, 2]), aberta=rnd.choice([1.0, 1.0, 0.0]))
            if nome.startswith('BAR') or nome in ('ADEGA', 'ESPETINHO'): self.bares.append(Q)
            elif rnd.random() < 0.4: P.toldo(Q, M, w / 2, w - 0.4, 2.75, mat=rnd.choice(['lona_az', 'lona_vm', 'lona_vd']))
            return h
        return P.casa_terrea(Q, M, w, d, cor, rnd)

    def fileira(self, A, Bp, n, dmin, dmax):
        """casas de A a B (m do Blender), a fachada virada pra `n`"""
        rnd = self.rnd
        ang = math.atan2(n[0], -n[1]); u = (math.cos(ang), math.sin(ang))
        pa = A if (A[0] * u[0] + A[1] * u[1]) <= (Bp[0] * u[0] + Bp[1] * u[1]) else Bp
        L = math.hypot(Bp[0] - A[0], Bp[1] - A[1]); s = 0.0
        while s < L - 2.5:
            tipo = self.tipo()
            w = {'comercio': rnd.uniform(5.0, 8.0), 'muro': rnd.uniform(6.5, 9.0), 'terrea': rnd.uniform(5.5, 8.5), 'grade': rnd.uniform(6.5, 9.0),
                 'sobrado': rnd.uniform(5.5, 8.0), 'tijolo': rnd.uniform(3.4, 6.0)}[tipo]
            if L - s - w < 3.0: w = L - s
            if w < 3.0: break
            d = rnd.uniform(dmin, dmax)
            rec = rnd.uniform(-0.1, 0.3) if self.favela else 0.0
            Q = Quadro(self.K, pa[0] + u[0] * s - n[0] * rec, pa[1] + u[1] * s - n[1] * rec, ang, self.HC)
            pe = [Q.p(a, c)[:2] for a, c in ((0, 0), (w, 0), (w, d), (0, d))]
            if any(not separados(pe, o) for o in self.casas): s += 0.8; continue
            self.casas.append(pe); self.casa(Q, w, d, tipo)
            self.frentes.append((Q, w))
            s += w

    def miolo(self, x0, x1, y0, y1, dentro=None):
        x0, x1 = max(x0, self.lim[0]), min(x1, self.lim[1]); y0, y1 = max(y0, self.lim[2]), min(y1, self.lim[3])
        miolo_variado(self.K, self.M, self.rnd, x0, x1, y0, y1, self.HC, self.cores, self.favela, dentro)

    def bloco(self, pts, s=2.0, prof=(8.0, 11.0), piso='calcada', sem=()):
        """o quarteirão de qualquer forma (convexo, em m do tabuleiro): a calçada em volta, as casas de frente pra cada beira
        (menos as de índice em `sem`) e o miolo. O muro do fundo fecha o vão da esquina que não é reta"""
        K, M = self.K, self.M; P_ = [(x, Y(y)) for x, y in pts]; ar = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(P_, P_[1:] + P_[:1]))
        if ar < 0: P_.reverse(); sem = tuple((len(pts) - 2 - i) % len(pts) for i in sem)
        N = len(P_); K.prisma(P_, 0, self.HC, M['meiofio'], mat_topo=M[piso]); K.piso(P_, self.HC)
        def encolhe(pol, d):
            L = []
            for i in range(N):
                a, b = pol[i], pol[(i + 1) % N]; c = math.dist(a, b); n = ((b[1] - a[1]) / c, -(b[0] - a[0]) / c); L.append((a[0] - n[0] * d, a[1] - n[1] * d, (b[0] - a[0]) / c, (b[1] - a[1]) / c))
            out = []
            for i in range(N):
                a, b = L[i - 1], L[i]; den = a[2] * b[3] - a[3] * b[2]; t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / den; out.append((a[0] + a[2] * t, a[1] + a[3] * t))
            return out
        I = encolhe(P_, s); K.bloqueia(I, 3.0); K.face([(x, y, self.HC + 0.01) for x, y in I], M['terra']); D = prof[1]; lx0, lx1, ly0, ly1 = self.lim
        def fora(i): a, b = I[i], I[(i + 1) % N]; mx, my = (a[0] + b[0]) / 2, -(a[1] + b[1]) / 2; return not (-14 < mx < 132 and -14 < my < 93)
        feitas = set()
        for i in sorted(range(N), key=lambda i: -math.dist(I[i], I[(i + 1) % N])):
            a, b = I[i], I[(i + 1) % N]; c = math.dist(a, b); u = ((b[0] - a[0]) / c, (b[1] - a[1]) / c); n = (u[1], -u[0]); q = (a[0] - n[0] * .3, a[1] - n[1] * .3), (b[0] - n[0] * .3, b[1] - n[1] * .3)
            if fora(i): continue
            K.caixa((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2, self.HC, c - .5, .15, 2.3, M['cru'], rot=math.atan2(u[1], u[0]))
            if i in sem: continue
            corta = []
            for v, w in ((I[i - 1], (i - 1) % N), (I[(i + 2) % N], (i + 1) % N)):
                o = a if not corta else b; d = (v[0] - o[0], v[1] - o[1]); e = u if not corta else (-u[0], -u[1]); an = math.acos(max(-1, min(1, (d[0] * e[0] + d[1] * e[1]) / math.hypot(*d)))); corta.append((D / math.sin(an) if w in feitas else 0) + (D / math.tan(an) if an < 1.5 else 0))
            if c - corta[0] - corta[1] > 4: self.fileira((a[0] + u[0] * corta[0], a[1] + u[1] * corta[0]), (b[0] - u[0] * corta[1], b[1] - u[1] * corta[1]), n, *prof); feitas.add(i)
        import base as B
        def cabe(x, y, w, d):
            R = [(x, Y(y)), (x + w, Y(y)), (x + w, Y(y + d)), (x, Y(y + d))]; return all(B._dentro(*p, I) for p in R) and all(separados(R, o) for o in self.casas)
        self.miolo(min(p[0] for p in I), max(p[0] for p in I), -max(p[1] for p in I), -min(p[1] for p in I), cabe)

    def quadra(self, x0, x1, y0, y1, lados, s=2.5, prof=(9.0, 12.0), miolo=True):
        """o quarteirão (m do tabuleiro): `lados` ⊂ 'nswe' são os que dão pra rua"""
        K, M = self.K, self.M
        lx0, lx1, ly0, ly1 = self.lim
        cx0, cx1, cy0, cy1 = max(x0, lx0), min(x1, lx1), max(y0, ly0), min(y1, ly1)
        if cx1 - cx0 < 1 or cy1 - cy0 < 1: return
        K.caixa((cx0 + cx1) / 2, Y((cy0 + cy1) / 2), 0, cx1 - cx0, cy1 - cy0, self.HC, M['meiofio'], mats={'topo': M['calcada']})
        K.piso([(cx0, Y(cy0)), (cx1, Y(cy0)), (cx1, Y(cy1)), (cx0, Y(cy1))], self.HC)
        ix0 = x0 + (s if 'w' in lados else 0); ix1 = x1 - (s if 'e' in lados else 0)
        iy0 = y0 + (s if 'n' in lados else 0); iy1 = y1 - (s if 's' in lados else 0)
        K.bloqueia([(max(ix0, lx0), Y(max(iy0, ly0))), (min(ix1, lx1), Y(max(iy0, ly0))), (min(ix1, lx1), Y(min(iy1, ly1))), (max(ix0, lx0), Y(min(iy1, ly1)))], 3.0)
        D = prof[1]
        a0, a1 = max(ix0, lx0), min(ix1, lx1)
        if 'n' in lados and iy0 > ly0: self.fileira((a0, Y(iy0)), (a1, Y(iy0)), (0, 1), *prof)
        if 's' in lados and iy1 < ly1: self.fileira((a0, Y(iy1)), (a1, Y(iy1)), (0, -1), *prof)
        b0 = max(iy0 + (D if 'n' in lados else 0), ly0); b1 = min(iy1 - (D if 's' in lados else 0), ly1)
        if b1 - b0 > 3:
            if 'w' in lados and ix0 > lx0: self.fileira((ix0, Y(b0)), (ix0, Y(b1)), (-1, 0), *prof)
            if 'e' in lados and ix1 < lx1: self.fileira((ix1, Y(b0)), (ix1, Y(b1)), (1, 0), *prof)
        if miolo:
            mx0 = ix0 + (D if 'w' in lados else 0); mx1 = ix1 - (D if 'e' in lados else 0)
            my0 = iy0 + (D if 'n' in lados else 0); my1 = iy1 - (D if 's' in lados else 0)
            if mx1 - mx0 > 3 and my1 - my0 > 3: self.miolo(mx0, mx1, my0, my1)

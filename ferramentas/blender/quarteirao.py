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

class Bairro:
    def __init__(self, K, M, rnd, tipos, favela=False, HC=0.15, nomes=None, lim=(-45.0, 163.0, -45.0, 124.0), branco=0.0):
        self.K, self.M, self.rnd, self.tipos, self.favela, self.HC = K, M, rnd, tipos, favela, HC
        self.nomes = list(nomes or []); rnd.shuffle(self.nomes)
        self.lim = lim; self.branco = branco
        self.cores = [M['reboco%d' % i] for i in range(10)]
        self.frentes = []; self.bares = []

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
            self.casa(Q, w, d, tipo)
            self.frentes.append((Q, w))
            s += w

    def miolo(self, x0, x1, y0, y1):
        K, M, rnd = self.K, self.M, self.rnd
        x0, x1 = max(x0, self.lim[0]), min(x1, self.lim[1]); y0, y1 = max(y0, self.lim[2]), min(y1, self.lim[3])
        x = x0
        while x < x1 - 2:
            w = min(rnd.uniform(5, 9), x1 - x); y = y0
            while y < y1 - 2:
                d = min(rnd.uniform(5, 9), y1 - y)
                andares = rnd.choice([1, 1, 2, 2, 3]) + (1 if self.favela else 0)
                h = 2.8 * andares
                if rnd.random() < 0.35 and not self.favela:
                    # o telhado de barro de duas águas que aparece por cima
                    K.caixa(x + w / 2, Y(y + d / 2), self.HC, w - 0.1, d - 0.1, 2.9, rnd.choice(self.cores))
                    P.telhado_duas_aguas(Quadro(K, x, Y(y + d), 0.0, self.HC), M, w, d, 2.9, beiral=0.2)
                else:
                    mat = rnd.choice([M['tijolo'], M['cru'], rnd.choice(self.cores)] + ([M['tijolo']] * 2 if self.favela else [M['reboco7']]))
                    K.caixa(x + w / 2, Y(y + d / 2), self.HC, w - 0.1, d - 0.1, h, mat)
                    K.caixa(x + w / 2, Y(y + d / 2), self.HC + h - 0.14, w, d, 0.16, M['laje'])
                    if rnd.random() < 0.5: P.caixa_dagua(Quadro(K, x, Y(y), 0, self.HC), M, w * 0.4, -d * 0.4, h + 0.02)
                y += d
            x += w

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

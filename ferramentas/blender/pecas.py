"""
AS PEÇAS DAS CENAS (o Blender, 21/12/2026)

As casas e as coisas da rua de bairro popular e de favela — o dono: "Lembre-se
que o ambiente deve ser urbano de favela, classe baixa ou média". Partem dos
modelos do mapa 3D antigo (cenario3d/js/casas3d.js: a térrea de reboco com
telhado de duas águas, a de tijolo aparente com laje e ferro de espera, a
de ponto comercial com porta de enrolar e marquise, o sobrado de laje com as
caixas d'água azuis e o portão de ferro, a casa atrás do muro), aprimorados:
janela com moldura, peitoril e grade; calha; o oitão do telhado; a laje com
a borda à mostra; o puxadinho; a escada de fora; o gato na fiação; o varal;
a pichação no muro.

Cada casa é montada no QUADRO do lote: x ao longo da rua (0 na ponta
esquerda de quem olha a fachada), y pra dentro do lote (0 na fachada), z pra
cima; a fachada olha pra −y. `Quadro(ox, oy, ang)` leva pro mundo.
"""
import math, random
from mathutils import Vector

class Quadro:
    def __init__(self, K, ox, oy, ang, oz=0.0):
        self.K = K; self.ox = ox; self.oy = oy; self.ang = ang; self.oz = oz
        self.c = math.cos(ang); self.s = math.sin(ang)
    def p(self, x, y, z=0.0):
        return (self.ox + x * self.c - y * self.s, self.oy + x * self.s + y * self.c, z + self.oz)
    def caixa(self, x, y, z0, sx, sy, sz, mat, **kw):
        """(x, y): o centro do chão da caixa, no quadro"""
        q = self.p(x, y)
        self.K.caixa(q[0], q[1], z0 + self.oz, sx, sy, sz, mat, rot=self.ang, **kw)
    def quad(self, a, b, c, d, mat, uv=None):
        self.K.quad(self.p(*a), self.p(*b), self.p(*c), self.p(*d), mat, uv)
    def tubo(self, a, b, r, mat, lados=4): self.K.tubo(self.p(*a), self.p(*b), r, mat, lados)
    def cilindro(self, x, y, z0, r, h, mat, **kw):
        q = self.p(x, y); self.K.cilindro(q[0], q[1], z0 + self.oz, r, h, mat, **kw)
    def bloqueia(self, x0, y0, x1, y1, h):
        self.K.bloqueia([self.p(x0, y0)[:2], self.p(x1, y0)[:2], self.p(x1, y1)[:2], self.p(x0, y1)[:2]], h)
    def texto(self, txt, x, y, z, tam, mat, prof=0.03):
        q = self.p(x, y, z); self.K.texto(txt, q[0], q[1], q[2], tam, self.ang, mat, prof)
    def sub(self, x, y):
        """o quadro de um pedaço do lote (começando em x, y deste)"""
        q = self.p(x, y); return Quadro(self.K, q[0], q[1], self.ang, self.oz)

# ---------------------------------------------------------------------
# a paleta: o reboco pintado de bairro, o cru, o tijolo
# ---------------------------------------------------------------------
CORES_REBOCO = [(0.93, 0.90, 0.82), (0.95, 0.85, 0.55), (0.86, 0.62, 0.50), (0.62, 0.76, 0.84),
                (0.70, 0.80, 0.62), (0.92, 0.72, 0.70), (0.80, 0.78, 0.74), (0.96, 0.93, 0.88),
                (0.85, 0.80, 0.55), (0.55, 0.70, 0.66)]

def materiais_padrao(MAT):
    M = {}
    for i, c in enumerate(CORES_REBOCO): M['reboco%d' % i] = MAT('reboco%d' % i, 'reboco', c, 3.0)
    M['cru'] = MAT('reboco_cru', 'reboco', (0.70, 0.68, 0.64), 3.0)
    M['tijolo'] = MAT('tijolo', 'tijolo', (1, 1, 1), 1.2)
    M['bloco'] = MAT('bloco', 'concreto', (0.78, 0.77, 0.74), 1.6)
    M['concreto'] = MAT('concreto', 'concreto', (1, 1, 1), 2.0)
    M['laje'] = MAT('laje', 'concreto', (0.82, 0.80, 0.76), 2.0)
    M['telha'] = MAT('telha', 'telha', (1, 1, 1), 2.0)
    M['fibro'] = MAT('fibro', 'fibro', (1, 1, 1), 2.0)
    M['enrolar'] = MAT('enrolar', 'enrolar', (0.78, 0.80, 0.82), 2.5, rug=0.6)
    M['enrolar_az'] = MAT('enrolar_az', 'enrolar', (0.35, 0.48, 0.66), 2.5, rug=0.6)
    M['madeira'] = MAT('madeira', 'madeira', (1, 1, 1), 1.5)
    M['vidro'] = MAT('vidro', None, (0.10, 0.13, 0.16), rug=0.25)
    M['escuro'] = MAT('escuro', None, (0.05, 0.05, 0.05), rug=1.0)
    M['ferro'] = MAT('ferro', None, (0.12, 0.12, 0.13), rug=0.6, metal=0.4)
    M['ferro_br'] = MAT('ferro_br', None, (0.85, 0.85, 0.83), rug=0.6)
    M['aluminio'] = MAT('aluminio', None, (0.70, 0.71, 0.72), rug=0.4, metal=0.6)
    M['azul_caixa'] = MAT('azul_caixa', None, (0.10, 0.36, 0.70), rug=0.5)
    M['pichacao'] = MAT('pichacao', 'pichacao', (1, 1, 1), alfa=True)
    M['folha'] = MAT('folha', 'folha', (1, 1, 1), 2.0)
    M['tronco'] = MAT('tronco', None, (0.30, 0.22, 0.16))
    M['pneu'] = MAT('pneu', None, (0.06, 0.06, 0.06))
    M['farol'] = MAT('farol', None, (0.95, 0.95, 0.85), luz=(1, 0.95, 0.8, 0.6))
    M['lanterna'] = MAT('lanterna', None, (0.7, 0.05, 0.05), luz=(0.9, 0.05, 0.05, 0.3))
    M['lampada'] = MAT('lampada', None, (1, 0.85, 0.6), luz=(1, 0.75, 0.45, 4.0))
    M['letreiro_luz'] = MAT('letreiro_luz', None, (0.95, 0.95, 0.9), luz=(1, 1, 0.9, 1.5))
    M['fio'] = MAT('fio', None, (0.03, 0.03, 0.03))
    M['branco'] = MAT('branco', None, (0.92, 0.92, 0.90))
    M['amarelo'] = MAT('amarelo', None, (0.95, 0.75, 0.10))
    M['vermelho'] = MAT('vermelho', None, (0.72, 0.10, 0.08))
    M['preto'] = MAT('preto', None, (0.08, 0.08, 0.08))
    M['plastico_br'] = MAT('plastico_br', None, (0.93, 0.93, 0.92), rug=0.5)
    M['plastico_vm'] = MAT('plastico_vm', None, (0.75, 0.12, 0.10), rug=0.5)
    M['plastico_am'] = MAT('plastico_am', None, (0.92, 0.70, 0.10), rug=0.5)
    M['lona_az'] = MAT('lona_az', None, (0.12, 0.30, 0.62))
    M['lona_vm'] = MAT('lona_vm', None, (0.70, 0.14, 0.12))
    M['lona_vd'] = MAT('lona_vd', None, (0.12, 0.45, 0.25))
    M['terra'] = MAT('terra', 'terra', (1, 1, 1), 4.0)
    M['grafite'] = MAT('grafite', 'grafite', (1, 1, 1), (9.0, 3.0))
    M['meiofio_br'] = MAT('meiofio_br', 'concreto', (1.0, 1.0, 0.98), 1.0)
    M['laranja'] = MAT('laranja', None, (0.92, 0.38, 0.12), rug=0.5)
    M['palha'] = MAT('palha', None, (0.45, 0.48, 0.22))
    M['folha_esc'] = MAT('folha_esc', 'folha', (0.75, 0.85, 0.7), 2.0)
    M['isopor'] = MAT('isopor', None, (0.95, 0.95, 0.93))
    M['vidro_cl'] = MAT('vidro_cl', None, (0.45, 0.55, 0.6), rug=0.2)
    M['lixo'] = MAT('lixo', None, (0.05, 0.05, 0.06), rug=0.4)
    M['roupa'] = [MAT('roupa%d' % i, None, c) for i, c in enumerate(
        [(0.8, 0.1, 0.1), (0.1, 0.3, 0.7), (0.9, 0.85, 0.2), (0.95, 0.95, 0.95), (0.2, 0.6, 0.3), (0.9, 0.4, 0.6)])]
    M['carro'] = [MAT('carro%d' % i, None, c, rug=0.35, metal=0.3) for i, c in enumerate(
        [(0.85, 0.85, 0.85), (0.08, 0.08, 0.09), (0.55, 0.06, 0.05), (0.40, 0.42, 0.45), (0.10, 0.18, 0.40), (0.85, 0.80, 0.70), (0.30, 0.35, 0.22)])]
    return M

# ---------------------------------------------------------------------
# as partes da fachada
# ---------------------------------------------------------------------
def janela(Q, M, x, z, w, h, grade=True, moldura='aluminio', venez=False):
    """janela na fachada (y=0), com moldura, peitoril e grade; centro em x, base em z"""
    e = 0.04
    Q.quad((x - w / 2, -0.01, z), (x + w / 2, -0.01, z), (x + w / 2, -0.01, z + h), (x - w / 2, -0.01, z + h), M['vidro'])
    if venez:   # a veneziana de madeira, meio aberta
        Q.quad((x - w / 2, -0.015, z + h * 0.45), (x + w / 2, -0.015, z + h * 0.45), (x + w / 2, -0.015, z + h), (x - w / 2, -0.015, z + h), M['madeira'])
    m = M[moldura]
    Q.caixa(x, -e / 2, z - 0.02, w + 2 * e, e * 1.5, e, m)                      # baixo
    Q.caixa(x, -e / 2, z + h, w + 2 * e, e * 1.5, e, m)                         # cima
    Q.caixa(x - w / 2 - e / 2, -e / 2, z, e, e * 1.5, h, m)
    Q.caixa(x + w / 2 + e / 2, -e / 2, z, e, e * 1.5, h, m)
    Q.caixa(x, -e, z, e * 0.6, e, h, m)                                       # o meio (duas folhas)
    Q.caixa(x, -0.07, z - 0.07, w + 0.16, 0.14, 0.05, M['concreto'])            # o peitoril
    if grade:
        n = max(3, int(w / 0.13))
        for k in range(1, n):
            xx = x - w / 2 + w * k / n
            Q.caixa(xx, -0.09, z, 0.018, 0.018, h, M['ferro'])
        for zz in (z + 0.05, z + h * 0.5, z + h - 0.05):
            Q.caixa(x, -0.09, zz, w, 0.02, 0.025, M['ferro'])

def porta(Q, M, x, w=0.85, h=2.1, mat='madeira'):
    Q.quad((x - w / 2, -0.012, 0.02), (x + w / 2, -0.012, 0.02), (x + w / 2, -0.012, h), (x - w / 2, -0.012, h), M[mat])
    Q.caixa(x, -0.03, h, w + 0.12, 0.06, 0.06, M['concreto'])
    Q.caixa(x - w / 2 - 0.03, -0.03, 0, 0.06, 0.06, h, M['concreto'])
    Q.caixa(x + w / 2 + 0.03, -0.03, 0, 0.06, 0.06, h, M['concreto'])
    Q.caixa(x, -0.25, 0, w + 0.3, 0.5, 0.12, M['concreto'])                     # o degrau

def enrolar(Q, M, x, w, h=2.6, aberta=0.0, mat='enrolar'):
    """porta de enrolar; `aberta` (0–1): o vão escuro embaixo, a lâmina recolhida em cima"""
    hz = h * aberta
    if hz > 0.05:
        Q.quad((x - w / 2, -0.008, 0.0), (x + w / 2, -0.008, 0.0), (x + w / 2, -0.008, hz), (x - w / 2, -0.008, hz), M['escuro'])
    Q.quad((x - w / 2, -0.02, hz), (x + w / 2, -0.02, hz), (x + w / 2, -0.02, h), (x - w / 2, -0.02, h), M[mat])
    Q.caixa(x, -0.12, h, w + 0.1, 0.24, 0.3, M['aluminio'])                     # a caixa do rolo
    Q.caixa(x - w / 2 - 0.04, -0.04, 0, 0.08, 0.08, h, M['aluminio'])
    Q.caixa(x + w / 2 + 0.04, -0.04, 0, 0.08, 0.08, h, M['aluminio'])

def portao_lanca(Q, M, x, w, h=2.0, y=0.0):
    """portão de ferro de lança (as barras com ponta)"""
    n = max(4, int(w / 0.14))
    for k in range(n + 1):
        xx = x - w / 2 + w * k / n
        Q.caixa(xx, y, 0.05, 0.022, 0.022, h, M['ferro'])
        Q.caixa(xx, y, 0.05 + h, 0.05, 0.05, 0.08, M['ferro'])
    for zz in (0.12, h * 0.55, h - 0.1):
        Q.caixa(x, y, zz, w, 0.04, 0.05, M['ferro'])

def pichar(Q, M, x, z, w, h, linha, y=-0.02):
    """a assinatura `linha` (0–3) da folha da pichação, no muro"""
    v0, v1 = 1 - (linha + 1) / 4, 1 - linha / 4
    u0 = random.random() * 0.4; u1 = min(1.0, u0 + w / (h * 4.0))
    Q.quad((x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y, z + h), (x - w / 2, y, z + h), M['pichacao'],
           uv=[(u0, v0), (u1, v0), (u1, v1), (u0, v1)])

def caixa_dagua(Q, M, x, y, z):
    Q.cilindro(x, y, z, 0.62, 0.75, M['azul_caixa'], lados=10, r2=0.7)
    Q.cilindro(x, y, z + 0.75, 0.72, 0.08, M['azul_caixa'], lados=10, r2=0.5)

def ferro_espera(Q, M, x0, x1, y0, y1, z):
    for xx in (x0 + 0.15, x1 - 0.15):
        for yy in (y0 + 0.15, y1 - 0.15):
            for d in (-0.06, 0.06):
                Q.tubo((xx + d, yy, z), (xx + d * 1.5, yy + 0.02, z + 0.7 + random.random() * 0.4), 0.008, M['ferro'], 3)

def varal(Q, M, x0, x1, y, z):
    Q.tubo((x0, y, z), (x1, y, z - 0.05), 0.006, M['fio'], 3)
    x = x0 + 0.2
    while x < x1 - 0.4:
        w = 0.35 + random.random() * 0.3; h = 0.4 + random.random() * 0.4
        Q.quad((x, y, z - h), (x + w, y, z - h), (x + w, y, z), (x, y, z), random.choice(M['roupa']))
        Q.quad((x + w, y + 0.001, z - h), (x, y + 0.001, z - h), (x, y + 0.001, z), (x + w, y + 0.001, z), random.choice(M['roupa']))
        x += w + 0.1 + random.random() * 0.25

def telhado_duas_aguas(Q, M, w, d, z, inclin=0.32, beiral=0.35, mat='telha', oitao='cru', y0=0.0):
    """o telhado de duas águas com a cumeeira ao longo da rua, o oitão dos lados e a calha na frente"""
    hc = (d / 2 + beiral) * inclin
    xa, xb = -beiral, w + beiral
    ya, ym, yb = y0 - beiral, y0 + d / 2, y0 + d + beiral
    Q.quad((xa, ya, z), (xb, ya, z), (xb, ym, z + hc), (xa, ym, z + hc), M[mat])
    Q.quad((xb, yb, z), (xa, yb, z), (xa, ym, z + hc), (xb, ym, z + hc), M[mat])
    # (embaixo do beiral)
    Q.quad((xa, ym, z + hc - 0.04), (xb, ym, z + hc - 0.04), (xb, ya, z - 0.04), (xa, ya, z - 0.04), M['madeira'])
    Q.quad((xa, yb, z - 0.04), (xb, yb, z - 0.04), (xb, ym, z + hc - 0.04), (xa, ym, z + hc - 0.04), M['madeira'])
    # os oitões
    hz = d / 2 * inclin
    Q.quad((0, y0, z), (0, y0 + d, z), (0, ym, z + hz), (0, ym, z + hz), M[oitao])
    Q.quad((w, y0 + d, z), (w, y0, z), (w, ym, z + hz), (w, ym, z + hz), M[oitao])
    Q.caixa(w / 2, ya - 0.06, z - 0.12, w + 2 * beiral, 0.12, 0.12, M['aluminio'])    # a calha
    Q.caixa(w / 2, ym, z + hc - 0.02, w + 2 * beiral, 0.25, 0.08, M[mat])             # a cumeeira

def laje(Q, M, w, d, z, platibanda=0.0, borda=True, mat_pl=None):
    """a laje de cima com a borda à mostra; a platibanda (a mureta) se pedir"""
    Q.caixa(w / 2, d / 2, z, w + (0.08 if borda else 0), d + (0.08 if borda else 0), 0.14, M['laje'])
    if platibanda > 0:
        m = mat_pl if mat_pl is not None else M['cru']
        Q.caixa(w / 2, 0.07, z + 0.14, w, 0.14, platibanda, m)
        Q.caixa(w / 2, d - 0.07, z + 0.14, w, 0.14, platibanda, m)
        Q.caixa(0.07, d / 2, z + 0.14, 0.14, d, platibanda, m)
        Q.caixa(w - 0.07, d / 2, z + 0.14, 0.14, d, platibanda, m)

# ---------------------------------------------------------------------
# as casas (cada uma devolve a altura do alto, pra máscara e pra câmera)
# ---------------------------------------------------------------------
def casa_terrea(Q, M, w, d, cor, rnd, muro=False):
    """T1 aprimorada: térrea de reboco, telhado de duas águas, porta, janela de grade"""
    h = 3.0
    Q.caixa(w / 2, d / 2, 0, w, d, h, M['cru'], mats={'frente': cor})
    Q.caixa(w / 2, -0.03, 0, w + 0.02, 0.06, 0.45, M['concreto'])       # o rodapé encardido
    porta(Q, M, w * 0.28, mat=rnd.choice(['madeira', 'ferro_br']))
    janela(Q, M, w * 0.68, 1.05, min(1.5, w * 0.3), 1.1, venez=rnd.random() < 0.4)
    telhado_duas_aguas(Q, M, w, d, h, mat=rnd.choice(['telha', 'telha', 'fibro']))
    if rnd.random() < 0.6: pichar(Q, M, w * 0.5, 0.5, min(w * 0.8, 3.2), 0.75, rnd.randrange(4))
    Q.bloqueia(0, 0, w, d, h + 1.2)
    return h + 1.2

def sobrado_laje(Q, M, w, d, cor, rnd, andares=2):
    """T4 aprimorado: o sobrado de laje — garagem de enrolar embaixo, sacada, caixas d'água"""
    ha = 2.9; h = ha * andares
    Q.caixa(w / 2, d / 2, 0, w, d, h, M['cru'], mats={'frente': cor})
    for a in range(1, andares):
        Q.caixa(w / 2, -0.05, ha * a - 0.1, w + 0.06, 0.12, 0.16, M['laje'])     # a borda da laje
    enrolar(Q, M, w * 0.32, min(2.8, w * 0.45), 2.4, aberta=rnd.choice([0, 0, 0.3]))
    porta(Q, M, w * 0.78, 0.8)
    for a in range(1, andares):
        z = ha * a
        if rnd.random() < 0.5 and w > 5:
            # a sacada: a laje sai pra frente, com o gradil
            Q.caixa(w * 0.35, -0.5, z - 0.12, w * 0.55, 1.0, 0.14, M['laje'])
            for k in range(13):
                Q.caixa(w * 0.35 - w * 0.27 + w * 0.54 * k / 12, -0.97, z + 0.02, 0.025, 0.025, 0.95, M['ferro'])
            Q.caixa(w * 0.35, -0.97, z + 0.95, w * 0.55, 0.05, 0.05, M['ferro'])
            porta(Q, M, w * 0.35, 0.9, 2.1, 'vidro')
        else:
            janela(Q, M, w * 0.32, z + 0.95, 1.4, 1.1)
        janela(Q, M, w * 0.76, z + 0.95, 1.1, 1.1)
    laje(Q, M, w, d, h, platibanda=0.6, mat_pl=cor)
    for k in range(rnd.choice([1, 1, 2])): caixa_dagua(Q, M, w * (0.3 + 0.4 * k), d * 0.6, h + 0.14)
    if rnd.random() < 0.5: varal(Q, M, 0.4, w - 0.4, d * 0.35, h + 1.6)
    if rnd.random() < 0.5: pichar(Q, M, w * 0.55, 2.45, min(w * 0.7, 3.0), 0.5, rnd.randrange(4))
    Q.bloqueia(0, 0, w, d, h + 1.0)
    return h + 1.0

def casa_tijolo(Q, M, w, d, rnd, andares=2, puxadinho=True, favela=False):
    """T2 aprimorada / a casa da favela: tijolo aparente, as lajes com a borda de concreto,
    o ferro de espera em cima, a janela de alumínio sem reboco em volta, o puxadinho.
    Na favela: o andar de cima que avança sobre a calçada, o térreo rebocado e pintado
    com o resto no tijolo, a casa toda rebocada sem pintura, a mureta torta da laje."""
    ha = 2.8 + rnd.uniform(-0.1, 0.15); h = ha * andares
    acab = rnd.random()
    # o acabamento de cada andar: tijolo, bloco, reboco cru ou pintado
    mats = []
    cor = rnd.choice([M['reboco%d' % i] for i in range(10)])
    for a in range(andares):
        if acab < 0.45: mats.append(M['tijolo'])
        elif acab < 0.7: mats.append(cor if a == 0 else M['tijolo'])
        elif acab < 0.8: mats.append(M['bloco'] if a > 0 else M['tijolo'])
        elif acab < 0.9: mats.append(M['cru'])
        else: mats.append(cor)
    avanco = rnd.choice([0.0, 0.0, 0.6, 0.9]) if (favela and andares > 1) else 0.0
    for a in range(andares):
        z = ha * a; ya = -avanco if a > 0 else 0.0
        Q.caixa(w / 2, (d + ya) / 2, z, w, d - ya, ha, mats[a])
        Q.caixa(w / 2, (d + ya) / 2, z + ha - 0.14, w + 0.08, d - ya + 0.08, 0.16, M['laje'])
    if mats[0] is M['tijolo'] or mats[0] is M['bloco']:
        Q.caixa(w / 2, -0.03, 0, w + 0.02, 0.06, 0.5, M['bloco'])               # o embasamento
    if rnd.random() < 0.5 and not favela or rnd.random() < 0.3:
        for xx in (0.08, w - 0.08):
            Q.caixa(xx, -0.02 - avanco, ha if avanco else 0, 0.16, 0.05, h - (ha if avanco else 0), M['concreto'])
    if rnd.random() < 0.5: enrolar(Q, M, w * 0.3, min(2.4, w * 0.4), 2.3, aberta=rnd.choice([0, 0.25, 1.0]), mat=rnd.choice(['enrolar', 'enrolar_az']))
    else: janela(Q, M, w * 0.3, 1.0, rnd.choice([0.8, 1.0, 1.2]), 1.0)
    porta(Q, M, w * 0.75, 0.8, 2.1, rnd.choice(['ferro_br', 'madeira', 'ferro']))
    for a in range(1, andares):
        Qa = Q.sub(0, -avanco)
        janela(Qa, M, w * rnd.uniform(0.25, 0.35), ha * a + 0.95, rnd.choice([0.6, 0.8, 1.0, 1.2]), 1.0, grade=rnd.random() < 0.6, venez=rnd.random() < 0.2)
        if w > 4.5 and rnd.random() < 0.8: janela(Qa, M, w * 0.75, ha * a + 0.95, 0.8, 1.0, grade=False)
        if favela and rnd.random() < 0.25:
            # a laje do andar vira sacada com a mureta de bloco
            Qa.caixa(w * 0.5, -0.45, ha * a - 0.12, w, 0.9, 0.14, M['laje'])
            Qa.caixa(w * 0.5, -0.86, ha * a, w, 0.1, 0.9, M['bloco'])
    top = h
    if puxadinho and rnd.random() < 0.55:
        # o puxadinho na laje: meio cômodo de tijolo com a telha de fibrocimento
        wp = w * rnd.uniform(0.45, 0.7)
        Q.caixa(w - wp / 2, d * 0.55, h, wp, d * 0.6, 2.3, rnd.choice([M['tijolo'], M['tijolo'], M['bloco']]))
        janela(Q.sub(w - wp, d * 0.25), M, wp * 0.5, h + 0.9, 0.8, 0.8, grade=False)
        Q.quad((w - wp - 0.2, d * 0.25 - 0.3, h + 2.45), (w + 0.2, d * 0.25 - 0.3, h + 2.45), (w + 0.2, d * 0.85 + 0.2, h + 2.2), (w - wp - 0.2, d * 0.85 + 0.2, h + 2.2), M['fibro'])
        top = h + 2.5
        ferro_espera(Q, M, 0, w - wp, 0, d, h)
    else:
        ferro_espera(Q, M, 0, w, 0, d, h)
        if rnd.random() < 0.6:
            hm = rnd.choice([0.4, 0.9, 1.1])
            Q.caixa(w / 2, -avanco + 0.07, h, w, 0.12, hm, M['bloco'])             # a mureta da laje
            Q.caixa(w / 2, d - 0.07, h, w, 0.12, hm, M['bloco'])
    caixa_dagua(Q, M, w * rnd.uniform(0.2, 0.4), d * 0.7, h)
    if rnd.random() < 0.5: varal(Q, M, 0.3, w * 0.6, d * 0.4, h + 1.5)
    if rnd.random() < 0.4: pichar(Q, M, w * 0.5, 0.7, min(w * 0.8, 3.0), 0.6, rnd.randrange(4), y=-0.07)
    Q.bloqueia(0, 0, w, d, top + 0.8)
    return top + 0.8

def escada_de_fora(Q, M, x, d, h):
    """a escada de alvenaria por fora, colada na lateral (x), subindo do fundo pra frente"""
    n = int(h / 0.18)
    for k in range(n):
        Q.caixa(x + 0.45, d - 0.3 - k * (d - 0.6) / n, 0, 0.9, (d - 0.6) / n + 0.02, 0.18 * (k + 1), M['bloco'])

def comercio(Q, M, w, d, cor, rnd, nome, andares=2, aberta=1.0):
    """T3 aprimorada: o ponto comercial embaixo (porta de enrolar, marquise, letreiro), a casa em cima"""
    ha = 3.1; h = ha + 2.8 * (andares - 1)
    Q.caixa(w / 2, d / 2, 0, w, d, h, M['cru'], mats={'frente': cor})
    nportas = 1 if w < 6 else 2
    for k in range(nportas):
        enrolar(Q, M, w * (k + 0.5) / nportas, w / nportas - 0.5, 2.7, aberta=aberta if k == 0 else rnd.choice([aberta, 0.3]))
    # a marquise e o letreiro em cima dela
    Q.caixa(w / 2, -0.6, 3.0, w, 1.2, 0.12, M['laje'])
    Q.caixa(w / 2, -1.16, 3.12, w - 0.2, 0.08, 0.7, M['branco'])
    Q.texto(nome, w / 2, -1.22, 3.47, 0.42, M['vermelho'], 0.04)
    for a in range(1, andares):
        janela(Q, M, w * 0.3, ha + 2.8 * (a - 1) + 0.9, 1.2, 1.1)
        janela(Q, M, w * 0.72, ha + 2.8 * (a - 1) + 0.9, 1.2, 1.1)
    laje(Q, M, w, d, h, platibanda=0.8, mat_pl=cor)
    caixa_dagua(Q, M, w * 0.7, d * 0.6, h + 0.14)
    Q.bloqueia(0, 0, w, d, h + 1.0)
    return h + 1.0

def muro_e_casa(Q, M, w, d, cor, rnd, recuo=3.0):
    """a casa atrás do muro: o muro alto pichado, o portão de lança, a térrea no fundo"""
    hm = 2.3
    Q.caixa(w * 0.3, 0.08, 0, w * 0.6, 0.16, hm, M['cru'], mats={'frente': cor})
    Q.caixa(w * 0.95, 0.08, 0, w * 0.1, 0.16, hm, M['cru'], mats={'frente': cor})
    Q.caixa(w / 2, 0.08, hm, w, 0.22, 0.08, M['concreto'])
    portao_lanca(Q, M, w * 0.75, w * 0.3 - 0.1, 2.0, y=0.08)
    Q.caixa(w * 0.6, 0.08, 0, 0.3, 0.3, hm + 0.1, M['concreto']); Q.caixa(w * 0.9, 0.08, 0, 0.3, 0.3, hm + 0.1, M['concreto'])
    pichar(Q, M, w * 0.3, 0.45, w * 0.55, 1.1, rnd.randrange(4))
    if rnd.random() < 0.5: pichar(Q, M, w * 0.3, 1.45, w * 0.4, 0.6, rnd.randrange(4))
    # (a garagem coberta entre o muro e a casa: só o chão de cimento)
    Q.quad((0.2, 0.2, 0.02), (w - 0.2, 0.2, 0.02), (w - 0.2, recuo, 0.02), (0.2, recuo, 0.02), M['concreto'])
    Q2 = Q.sub(0, recuo)
    hc = casa_terrea(Q2, M, w, d - recuo, cor, rnd)
    Q.bloqueia(0, 0, w, recuo, hm)
    return hc

# ---------------------------------------------------------------------
# a rua: o poste, o fio, o carro, a moto, a árvore, o lixo, o bar
# ---------------------------------------------------------------------
def poste(K, M, x, y, rumo, trafo=False):
    """poste de concreto de 9 m com a cruzeta, a luminária pra rua (rumo: pra onde ela aponta) e,
    às vezes, o transformador. Devolve os três pontos de fio da cruzeta"""
    K.cilindro(x, y, 0, 0.17, 9.0, M['concreto'], lados=4, r2=0.09)
    K.caixa(x, y, 8.4, 1.8, 0.1, 0.1, M['madeira'], rot=rumo + math.pi / 2)    # a cruzeta, ao longo da rua
    ux, uy = math.cos(rumo), math.sin(rumo)
    a = (x, y, 7.2); b = (x + ux * 1.6, y + uy * 1.6, 7.5)
    K.tubo(a, b, 0.04, M['aluminio'])
    K.caixa(b[0], b[1], 7.35, 0.55, 0.22, 0.18, M['aluminio'], rot=rumo)
    K.quad((b[0] - 0.2, b[1] - 0.08, 7.34), (b[0] + 0.2, b[1] - 0.08, 7.34), (b[0] + 0.2, b[1] + 0.08, 7.34), (b[0] - 0.2, b[1] + 0.08, 7.34), M['lampada'])
    if trafo:
        K.cilindro(x + 0.4 * ux, y + 0.4 * uy, 6.2, 0.38, 1.0, M['aluminio'], lados=8)
    # (os três pontos do fio, na cruzeta: ao longo da rua, de lado pro rumo da luminária)
    pts = [(x - uy * s, y + ux * s, 8.52) for s in (-0.8, 0.0, 0.8)]
    K.bloqueia([(x - 0.3, y - 0.3), (x + 0.3, y - 0.3), (x + 0.3, y + 0.3), (x - 0.3, y + 0.3)], 9.0)
    K.postes.append((x, y, b[0], b[1]))
    return pts

def fio(K, M, a, b, flecha=0.6, n=8):
    """o fio entre dois pontos, caído no meio"""
    pa = Vector(a); pb = Vector(b); ant = pa
    for k in range(1, n + 1):
        t = k / n; p = pa.lerp(pb, t); p.z -= flecha * 4 * t * (1 - t)
        K.tubo(ant, p, 0.012, M['fio'], 3); ant = p

def carro(K, M, x, y, rumo, cor, velho=False, oz=0.0):
    """o carro popular (4,0 × 1,65 m): a caixa de baixo, a cabine de vidro, as rodas, os faróis"""
    Q = Quadro(K, x, y, rumo, oz)
    L, Wd = 4.0, 1.65
    # (no quadro do carro: x ao comprido, y de lado)
    Q.caixa(0, 0, 0.32, L, Wd, 0.55, cor)
    Q.caixa(L / 2 - 0.05, 0, 0.3, 0.12, Wd + 0.04, 0.22, M['preto'])               # para-choques
    Q.caixa(-L / 2 + 0.05, 0, 0.3, 0.12, Wd + 0.04, 0.22, M['preto'])
    # a cabine: trapézio de vidro com o teto da cor
    z0, z1 = 0.87, 1.38
    b = [(-1.25, -Wd / 2 + 0.05), (0.75, -Wd / 2 + 0.05), (0.75, Wd / 2 - 0.05), (-1.25, Wd / 2 - 0.05)]
    t = [(-0.95, -Wd / 2 + 0.18), (0.2, -Wd / 2 + 0.18), (0.2, Wd / 2 - 0.18), (-0.95, Wd / 2 - 0.18)]
    for k in range(4):
        j = (k + 1) % 4
        Q.quad((*b[k], z0), (*b[j], z0), (*t[j], z1), (*t[k], z1), M['vidro'])
    Q.quad(*[(*p, z1) for p in t], cor)
    for sx in (-1, 1):
        for sy in (-1, 1):
            c = Q.p(sx * 1.3, sy * (Wd / 2 - 0.02))
            d = Q.p(sx * 1.3, sy * (Wd / 2 + 0.2))
            K.tubo((c[0], c[1], c[2] + 0.3), (d[0], d[1], d[2] + 0.3), 0.3, M['pneu'], 8)
    for sy in (-0.55, 0.55):
        Q.caixa(L / 2 + 0.005, sy, 0.62, 0.02, 0.32, 0.14, M['farol'])
        Q.caixa(-L / 2 - 0.005, sy, 0.62, 0.02, 0.3, 0.12, M['lanterna'])
    pts = [Q.p(-L / 2, -Wd / 2)[:2], Q.p(L / 2, -Wd / 2)[:2], Q.p(L / 2, Wd / 2)[:2], Q.p(-L / 2, Wd / 2)[:2]]
    K.bloqueia(pts, 1.4)

def moto(K, M, x, y, rumo, cor, oz=0.0):
    Q = Quadro(K, x, y, rumo, oz)
    for sx in (-0.65, 0.65):
        a = Q.p(sx, -0.05, 0.32); b = Q.p(sx, 0.05, 0.32)
        K.tubo(a, b, 0.3, M['pneu'], 8)
    Q.caixa(0, 0, 0.45, 1.1, 0.3, 0.35, cor)
    Q.caixa(-0.15, 0, 0.8, 0.7, 0.28, 0.1, M['preto'])
    Q.tubo((0.6, 0, 0.4), (0.45, 0, 1.05), 0.03, M['aluminio'])
    Q.caixa(0.45, 0, 1.0, 0.08, 0.7, 0.05, M['preto'])
    K.bloqueia([Q.p(-0.9, -0.3)[:2], Q.p(0.9, -0.3)[:2], Q.p(0.9, 0.3)[:2], Q.p(-0.9, 0.3)[:2]], 1.1)

def arvore(K, M, x, y, h=5.0, r=2.0):
    import bmesh
    from mathutils import Matrix
    K.cilindro(x, y, 0, 0.14, h * 0.6, M['tronco'], lados=6, r2=0.09)
    for (dx, dy, dz, rr) in ((0, 0, h * 0.75, r), (r * 0.45, -r * 0.3, h * 0.9, r * 0.7), (-r * 0.4, r * 0.35, h * 0.62, r * 0.65)):
        res = bmesh.ops.create_icosphere(K.bm, subdivisions=1, radius=rr, matrix=Matrix.Translation((x + dx, y + dy, dz)) @ Matrix.Diagonal((1, 1, 0.8, 1)))
        fs = set()
        for v in res['verts']:
            v.co.x += (random.random() - 0.5) * rr * 0.25; v.co.y += (random.random() - 0.5) * rr * 0.25
            fs.update(v.link_faces)
        for f in fs: f.material_index = M['folha']
    # (o canteiro de terra em volta)
    K.quad((x - 0.5, y - 0.5, 0.125), (x + 0.5, y - 0.5, 0.125), (x + 0.5, y + 0.5, 0.125), (x - 0.5, y + 0.5, 0.125), M['terra'])
    K.bloqueia([(x - 0.35, y - 0.35), (x + 0.35, y - 0.35), (x + 0.35, y + 0.35), (x - 0.35, y + 0.35)], h)

def lixeira(K, M, x, y):
    K.cilindro(x, y, 0, 0.05, 0.9, M['ferro'], lados=4)
    K.cilindro(x, y, 0.55, 0.25, 0.45, M['plastico_am'], lados=8, r2=0.27)

def sacos_de_lixo(K, M, x, y, n=4):
    import bmesh
    from mathutils import Matrix
    for k in range(n):
        dx, dy = (random.random() - 0.5) * 1.0, (random.random() - 0.5) * 0.7
        rr = 0.28 + random.random() * 0.12
        res = bmesh.ops.create_icosphere(K.bm, subdivisions=1, radius=rr, matrix=Matrix.Translation((x + dx, y + dy, rr * 0.7)) @ Matrix.Diagonal((1, 1, 0.75, 1)))
        for v in res['verts']:
            for f in v.link_faces: f.material_index = M['lixo']
    K.bloqueia([(x - 0.6, y - 0.45), (x + 0.6, y - 0.45), (x + 0.6, y + 0.45), (x - 0.6, y + 0.45)], 0.7)

def entulho(K, M, x, y, rnd):
    for k in range(9):
        K.caixa(x + (rnd.random() - 0.5) * 1.6, y + (rnd.random() - 0.5) * 1.0, 0, 0.2 + rnd.random() * 0.4, 0.2 + rnd.random() * 0.3, 0.1 + rnd.random() * 0.35,
                rnd.choice([M['tijolo'], M['bloco'], M['concreto'], M['terra']]), rot=rnd.random() * 3)
    K.bloqueia([(x - 0.9, y - 0.6), (x + 0.9, y - 0.6), (x + 0.9, y + 0.6), (x - 0.9, y + 0.6)], 0.6)

def mesa_de_bar(K, M, x, y, rnd, cadeiras=3):
    """a mesa de plástico com as cadeiras e as garrafas"""
    mat = rnd.choice([M['plastico_br'], M['plastico_vm'], M['plastico_am']])
    K.caixa(x, y, 0.68, 0.7, 0.7, 0.04, mat)
    for sx in (-0.3, 0.3):
        for sy in (-0.3, 0.3): K.caixa(x + sx, y + sy, 0, 0.04, 0.04, 0.68, mat)
    for k in range(3):
        K.cilindro(x + (k - 1) * 0.15, y + 0.05 * k, 0.72, 0.035, 0.28, M['vidro'] if k else M['lona_vd'], lados=6)
    for k in range(cadeiras):
        a = k * 2 * math.pi / cadeiras + rnd.random() * 0.5
        cx, cy = x + math.cos(a) * 0.65, y + math.sin(a) * 0.65
        K.caixa(cx, cy, 0.42, 0.45, 0.45, 0.04, mat, rot=a + math.pi / 2)
        bx, by = x + math.cos(a) * 0.86, y + math.sin(a) * 0.86
        K.caixa(bx, by, 0.42, 0.45, 0.04, 0.45, mat, rot=a + math.pi / 2)
        for s in (-0.18, 0.18):
            for t in (-0.18, 0.18):
                c, sn = math.cos(a), math.sin(a)
                K.caixa(cx + c * t - sn * s, cy + sn * t + c * s, 0, 0.035, 0.035, 0.42, mat)
    K.bloqueia([(x - 0.9, y - 0.9), (x + 0.9, y - 0.9), (x + 0.9, y + 0.9), (x - 0.9, y + 0.9)], 0.9)

def engradados(K, M, x, y, n=3):
    for k in range(n):
        K.caixa(x, y, 0.3 * k, 0.5, 0.35, 0.29, M['plastico_vm'] if k % 2 else M['plastico_am'])
    K.bloqueia([(x - 0.3, y - 0.2), (x + 0.3, y - 0.2), (x + 0.3, y + 0.2), (x - 0.3, y + 0.2)], 0.3 * n)

def toldo(Q, M, x, w, z, fundo=1.3, mat='lona_az'):
    Q.quad((x - w / 2, 0, z), (x + w / 2, 0, z), (x + w / 2, -fundo, z - 0.5), (x - w / 2, -fundo, z - 0.5), M[mat])
    Q.quad((x - w / 2, -fundo, z - 0.5), (x + w / 2, -fundo, z - 0.5), (x + w / 2, -fundo, z - 0.75), (x - w / 2, -fundo, z - 0.75), M[mat])

def placa_de_rua(K, M, x, y, nome, rumo=0.0):
    K.cilindro(x, y, 0, 0.035, 2.8, M['ferro'], lados=4)
    K.caixa(x, y, 2.55, 0.9, 0.03, 0.25, M['lona_az'], rot=rumo)
    K.texto(nome, x + math.sin(rumo) * 0.02, y - math.cos(rumo) * 0.02, 2.675, 0.13, rumo, M['branco'], 0.005)

def orelhao(K, M, x, y, rumo=0.0):
    K.cilindro(x, y, 0, 0.05, 1.5, M['ferro'], lados=4)
    K.cilindro(x, y, 1.3, 0.45, 1.0, M['lona_az'], lados=8, r2=0.38)
    K.bloqueia([(x - 0.35, y - 0.35), (x + 0.35, y - 0.35), (x + 0.35, y + 0.35), (x - 0.35, y + 0.35)], 2.3)


# ---------------------------------------------------------------------
# a avenida (a pista do dia de jogo, 22/12/2026)
# ---------------------------------------------------------------------
def poste_led(K, M, x, y, rumos, h=11.0):
    """o poste alto do canteiro: a haste fina de aço e o braço curvo com a luminária de LED
    (uma pra cada rumo: o duplo tem dois). Devolve nada; guarda as lâmpadas em K.postes"""
    K.cilindro(x, y, 0, 0.13, h, M['aluminio'], lados=8, r2=0.07)
    K.cilindro(x, y, 0, 0.22, 0.6, M['concreto'], lados=8, r2=0.2)
    for r in rumos:
        ux, uy = math.cos(r), math.sin(r)
        pts = [(x, y, h - 0.6), (x + ux * 0.5, y + uy * 0.5, h + 0.05), (x + ux * 1.3, y + uy * 1.3, h + 0.35), (x + ux * 2.1, y + uy * 2.1, h + 0.4)]
        for a, b in zip(pts, pts[1:]): K.tubo(a, b, 0.05, M['aluminio'], 5)
        lx, ly = x + ux * 2.3, y + uy * 2.3
        K.caixa(lx, ly, h + 0.28, 0.85, 0.32, 0.14, M['laranja'], rot=r)
        K.quad((lx - 0.36 * ux + 0.13 * uy, ly - 0.36 * uy - 0.13 * ux, h + 0.27), (lx + 0.36 * ux + 0.13 * uy, ly + 0.36 * uy - 0.13 * ux, h + 0.27),
               (lx + 0.36 * ux - 0.13 * uy, ly + 0.36 * uy + 0.13 * ux, h + 0.27), (lx - 0.36 * ux - 0.13 * uy, ly - 0.36 * uy + 0.13 * ux, h + 0.27), M['lampada'])
        K.postes.append((x, y, lx, ly, h + 0.2))
    K.bloqueia([(x - 0.3, y - 0.3), (x + 0.3, y - 0.3), (x + 0.3, y + 0.3), (x - 0.3, y + 0.3)], h)

def palmeira(K, M, x, y, rnd, h=None):
    """o coqueiro do canteiro: o tronco fino que entorta, a coroa de folhas caídas"""
    h = h or rnd.uniform(6.5, 9.0)
    ix, iy = rnd.uniform(-0.6, 0.6), rnd.uniform(-0.6, 0.6)
    ant = (x, y, 0.0)
    for k in range(1, 7):
        t = k / 6
        p = (x + ix * t * t, y + iy * t * t, h * t)
        K.tubo(ant, p, 0.16 - 0.05 * t, M['tronco'], 6); ant = p
    cx, cy, cz = ant
    for k in range(9):
        a = k * 2 * math.pi / 9 + rnd.random() * 0.3
        ux, uy = math.cos(a), math.sin(a); L = rnd.uniform(2.6, 3.4)
        vx, vy = -uy * 0.35, ux * 0.35
        meio = (cx + ux * L * 0.5, cy + uy * L * 0.5, cz + 0.5)
        ponta = (cx + ux * L, cy + uy * L, cz - 1.2)
        K.quad((cx, cy, cz), (meio[0] + vx, meio[1] + vy, meio[2]), (meio[0], meio[1], meio[2] + 0.05), (meio[0] - vx, meio[1] - vy, meio[2]), M['folha_esc'])
        K.quad((meio[0] - vx, meio[1] - vy, meio[2]), (meio[0], meio[1], meio[2] + 0.05), (meio[0] + vx, meio[1] + vy, meio[2]), ponta, M['folha_esc'])
    K.bloqueia([(x - 0.3, y - 0.3), (x + 0.3, y - 0.3), (x + 0.3, y + 0.3), (x - 0.3, y + 0.3)], h)

def galpao(Q, M, w, d, cor, rnd, nome=None):
    """o galpão / depósito da avenida: alto, a porta de enrolar grande, o telhado de fibrocimento
    de uma água escondido atrás da platibanda, o nome pintado na fachada"""
    h = rnd.uniform(5.5, 7.0)
    Q.caixa(w / 2, d / 2, 0, w, d, h, M['cru'], mats={'frente': cor})
    pw = min(5.0, w * 0.55)
    enrolar(Q, M, w * 0.4, pw, 4.0, aberta=rnd.choice([0.0, 0.0, 1.0]), mat=rnd.choice(['enrolar', 'enrolar_az']))
    porta(Q, M, w * 0.4 + pw / 2 + 1.0, 0.85, 2.1, 'ferro_br')
    Q.quad((0, 0.3, h - 0.3), (w, 0.3, h - 0.3), (w, d, h - 1.2), (0, d, h - 1.2), M['fibro'])
    if nome:
        Q.caixa(w / 2, -0.05, 4.4, min(w - 0.6, 7.5), 0.08, 0.9, M['branco'])
        Q.texto(nome, w / 2, -0.11, 4.85, 0.55, M['lona_az'], 0.04)
    if rnd.random() < 0.6: pichar(Q, M, w * 0.8, 0.4, min(w * 0.35, 3.0), 0.8, rnd.randrange(4))
    Q.bloqueia(0, 0, w, d, h + 0.5)
    return h + 0.5

def muro_grafite(K, M, x0, x1, y, h=2.8, rnd=None):
    """o muro comprido grafitado (a face pra +y é a da avenida), com pilar a cada 3 m"""
    K.caixa((x0 + x1) / 2, y + 0.1, 0, x1 - x0, 0.2, h, M['cru'], mats={'tras': M['grafite']})
    K.caixa((x0 + x1) / 2, y + 0.1, h, x1 - x0 + 0.05, 0.28, 0.08, M['concreto'])
    x = x0
    while x <= x1 + 0.01:
        K.caixa(x, y + 0.1, 0, 0.3, 0.32, h + 0.1, M['cru'], mats={'tras': M['grafite'] if rnd and rnd.random() < 0.7 else M['cru']})
        x += 3.0
    K.bloqueia([(x0, y), (x1, y), (x1, y + 0.3), (x0, y + 0.3)], h)

def abrigo_onibus(K, M, x, y, rumo):
    """o ponto de ônibus: as duas colunas, a cobertura, o fundo de vidro e o banco"""
    Q = Quadro(K, x, y, rumo)
    for sx in (-1.4, 1.4): Q.caixa(sx, 0.7, 0, 0.1, 0.1, 2.5, M['aluminio'])
    Q.caixa(0, 0.45, 2.5, 3.4, 1.6, 0.08, M['aluminio'])
    Q.quad((-1.4, 0.72, 0.3), (1.4, 0.72, 0.3), (1.4, 0.72, 2.3), (-1.4, 0.72, 2.3), M['vidro_cl'])
    Q.caixa(0, 0.5, 0.42, 2.4, 0.35, 0.06, M['madeira'])
    for sx in (-1.0, 1.0): Q.caixa(sx, 0.5, 0, 0.06, 0.3, 0.42, M['ferro'])
    K.bloqueia([Q.p(-1.5, 0.3)[:2], Q.p(1.5, 0.3)[:2], Q.p(1.5, 0.8)[:2], Q.p(-1.5, 0.8)[:2]], 2.6)

def ambulante(K, M, x, y, rnd):
    """o ambulante do dia de jogo: o guarda-sol, o isopor, a caixa de bebida e a cadeira"""
    K.cilindro(x, y, 0, 0.025, 2.1, M['ferro'], lados=4)
    cores = rnd.sample([M['plastico_vm'], M['plastico_am'], M['lona_az'], M['branco'], M['lona_vd']], 2)
    n = 8; r = 1.1
    for k in range(n):
        a0, a1 = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
        K.face([(x, y, 2.35), (x + r * math.cos(a0), y + r * math.sin(a0), 1.95), (x + r * math.cos(a1), y + r * math.sin(a1), 1.95)], cores[k % 2])
    K.caixa(x + 0.5, y + 0.2, 0, 0.7, 0.45, 0.5, M['isopor'])
    K.caixa(x + 0.5, y + 0.2, 0.5, 0.74, 0.49, 0.05, M['lona_az'])
    engradados(K, M, x - 0.5, y + 0.3, 2)
    K.caixa(x - 0.3, y - 0.5, 0.42, 0.42, 0.42, 0.04, M['plastico_br'])
    K.caixa(x - 0.3, y - 0.3, 0.42, 0.42, 0.04, 0.42, M['plastico_br'])
    K.bloqueia([(x - 0.9, y - 0.8), (x + 0.9, y - 0.8), (x + 0.9, y + 0.6), (x - 0.9, y + 0.6)], 1.0)

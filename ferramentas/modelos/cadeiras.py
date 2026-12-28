"""
AS CADEIRAS DA ARQUIBANCADA (28/12/2026; o dono mandou as duas fotos). A frente (pra onde a pessoa olha) é o +x, o chão do degrau é z = 0.
  cadeira_concha      a normal: a concha de plástico de uma peça só, presa direto no degrau
  assento_baixo       o sem encosto: a concha rasa, com só um beiral de 16 cm atrás, presa no degrau
  cadeira_recolhivel  a de assento que levanta, na barra de alumínio: `_aberta` (assento baixado) e `_fechada` (levantado)
As `_leve` são as de encher setor. O passo entre duas cadeiras vizinhas é 0,50 m (a barra da recolhível emenda nesse passo). `cor`: o plástico.
"""
import math
from oficina import Peca
from veiculos import rot, ret
from mathutils import Vector

def _chapa(p, S, nu, nv, mat, esp=.006):
    """a casca moldada: `S(u, v)` dá o ponto (u da frente pro topo, v de um lado ao outro, −1 a 1); a frente, o avesso e a beira"""
    G = [[Vector(S(i / nu, -1 + 2 * j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]; N = [[None] * (nv + 1) for _ in range(nu + 1)]
    for i in range(nu + 1):
        for j in range(nv + 1): a = G[min(nu, i + 1)][j] - G[max(0, i - 1)][j]; b = G[i][min(nv, j + 1)] - G[i][max(0, j - 1)]; N[i][j] = b.cross(a).normalized() if a.length > 1e-6 and b.length > 1e-6 else Vector((0, 0, 1))
    B = [[G[i][j] + N[i][j] * esp for j in range(nv + 1)] for i in range(nu + 1)]
    def q(M_, i, j, inv, n):
        c = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; c = c[::-1] if inv else c; f = p.face([M_[a][b] for a, b in c], mat, liso=True); f.normal_update(); s = 1 if n > 0 else -1
        if f.normal.dot(N[i][j] * s) < 0: f.normal_flip(); c = c[::-1]
        d = {(tuple(round(x, 6) for x in M_[a][b])): N[a][b] * s for a, b in c}; p.normais[f] = [d[tuple(round(x, 6) for x in v.co)] for v in f.verts]
    for i in range(nu):
        for j in range(nv): q(G, i, j, False, -1); q(B, i, j, True, 1)
    borda = [(0, j) for j in range(nv + 1)] + [(i, nv) for i in range(1, nu + 1)] + [(nu, j) for j in range(nv - 1, -1, -1)] + [(i, 0) for i in range(nu - 1, -1, -1)]; c = sum((G[i][j] for i, j in borda), Vector()) / len(borda)
    for (a, b), (d, e) in zip(borda, borda[1:]):
        f = p.face([G[a][b], G[d][e], B[d][e], B[a][b]], mat); f.normal_update()
        if f.normal.dot((G[a][b] + G[d][e]) / 2 - c) < 0: f.normal_flip()
def _curva(P, t):
    """o ponto da linha suave que passa por `P` (Catmull-Rom)"""
    n = len(P) - 1; k = min(n - 1, int(t * n)); u = t * n - k; a, b, c, d = P[max(0, k - 1)], P[k], P[k + 1], P[min(n, k + 2)]
    return tuple(.5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u ** 3) for i in range(len(b)))
def cadeira_concha(leve=False):
    """a concha: a beira da frente virada pra baixo, o fundo cavado, as abas levantadas e o encosto que afina em cima"""
    p = Peca('cadeira_concha_leve' if leve else 'cadeira_concha')
    #      x     z    meia largura  quanto a aba sobe  quanto a aba vem pra frente
    C = [(.235, .015, .185, .000, .0), (.232, .075, .205, .004, .0), (.150, .078, .222, .022, .0), (.020, .062, .228, .045, .0), (-.110, .072, .228, .062, .010), (-.178, .135, .224, .045, .045), (-.205, .240, .212, .015, .060), (-.222, .335, .180, .000, .045), (-.232, .392, .105, -.012, .020)]
    def S(u, v): x, z, w, sobe, vem = _curva(C, u); k = abs(v) ** 2.6; return (x + vem * k, -v * w, z + sobe * k)
    _chapa(p, S, 5 if leve else 14, 3 if leve else 8, 'plastico_t', .008)
    if not leve: p.caixa(-.10, .12, -.14, .14, 0, .062, 'plastico', .01); [p.torno((.02, s * .07, .069), (0, 0, 1), [(.014, 0), (.012, .006), (0, .007)], 'galvanizado', 8) for s in (-1, 1)]
    p.altura = .39; p.pegadas = [ret(-.23, -.23, .24, .23)]; return p
def assento_baixo(leve=False):
    """o assento sem encosto: a beira da frente enrolada, os dois rebaixos das pernas, a saia dos lados, o beiral baixo atrás e o furo da água"""
    p = Peca('assento_baixo_leve' if leve else 'assento_baixo')
    #      x     z    meia largura  aba  onda das pernas
    C = [(.198, .004, .196, .000, .000), (.212, .034, .206, .000, .004), (.200, .064, .212, .002, .010), (.130, .066, .214, .006, .011), (.020, .050, .214, .012, .005), (-.085, .048, .212, .016, .000), (-.135, .070, .206, .014, .000), (-.160, .118, .196, .006, .000), (-.172, .155, .176, .000, .000), (-.178, .168, .140, -.004, .000)]
    def S(u, v):
        x, z, w, aba, onda = _curva(C, u); k = abs(v); m = min(1, k / .84); q = max(0, (k - .84) / .16); at = min(1, max(0, (u - .55) / .2)); topo = max(0, (u - .74) / .26); saia = .040 * q ** 1.5 * min(1, u / .16) * (1 - .85 * topo)
        z -= .045 * topo * max(0, (k - .55) / .45) ** 2.2; x -= .022 * (1 - min(1, u / .16)) * max(0, (k - .6) / .4) ** 2   # (os cantos de cima e da frente são redondos)
        return (x - saia * at, -math.copysign(w * (math.sin(m * math.pi / 2) * .25 + m * .75) + .006 * q, v), max(.002, z + aba * m ** 3 + onda * math.cos(m * 2 * math.pi) - saia * (1 - at)))
    _chapa(p, S, 6 if leve else 18, 4 if leve else 14, 'plastico_t', .006)
    if not leve: p.torno((.015, 0, .0605), (0, 0, 1), [(.017, 0), (.016, .003), (.010, .003), (0, -.004)], 'plastico_t', 12, mats=['plastico_t', 'plastico_t', 'escuro']); p.caixa(-.1525, -.1455, -.032, .032, .112, .136, 'plastico_t', .002, gira=rot('Y', -17))
    p.caixa(-.10, .12, -.12, .12, 0, .034, 'plastico'); p.altura = .17; p.pegadas = [ret(-.18, -.21, .21, .21)]; return p
def cadeira_recolhivel(aberta=True, leve=False):
    """a de assento que levanta: o encosto oval, o assento que gira no eixo dos lados, os braços pretos com o disco, a barra de alumínio e o pé"""
    p = Peca('cadeira_recolhivel_%s%s' % ('aberta' if aberta else 'fechada', '_leve' if leve else '')); E = Vector((-.085, 0, .425))   # (o eixo em que o assento gira)
    enc = [(-.100, .335, .150, .010), (-.115, .400, .200, .026), (-.140, .520, .222, .034), (-.170, .650, .224, .032), (-.192, .740, .214, .028), (-.206, .802, .190, .018), (-.215, .842, .148, .008), (-.219, .860, .090, .002), (-.220, .866, .030, .000)]
    def SE(u, v): x, z, w, vem = _curva(enc, u); k = v * v; return (x + vem * k, -v * w, z - .010 * k * max(0, (u - .6) / .4))
    _chapa(p, SE, 4 if leve else 12, 2 if leve else 6, 'plastico_t', .009)
    ass = [(-.085, .000, .175, .010), (-.040, -.022, .205, .018), (.080, -.030, .222, .020), (.220, -.018, .222, .012), (.310, -.006, .200, .002), (.352, -.016, .150, -.004), (.366, -.034, .090, -.004)]; ang = 0 if aberta else math.radians(-82)
    def SA(u, v): x, z, w, sobe = _curva(ass, u); a, h = x + .085, z + sobe * v * v; return (E.x + a * math.cos(ang) + h * math.sin(ang), -v * w, E.z - a * math.sin(ang) + h * math.cos(ang))
    _chapa(p, SA, 4 if leve else 12, 2 if leve else 6, 'plastico_t', .012)
    if not leve:                                              # (a contracapa de baixo do assento, com a moldura)
        def SB(u, v): x, y, z = SA(.10 + u * .78, v * .82); return (x - .030 * math.sin(ang) * -1 * -1 * (1 if not aberta else 0), y, z - .030 * math.cos(ang))
        _chapa(p, SB, 6, 4, 'plastico_t', .004)
    p.caixa(-.135, -.075, -.25, .25, .155, .245, 'galvanizado', 0 if leve else .008)
    for s in (-1, 1):
        y = s * .236
        if leve: p.caixa(-.135, -.045, y - .012, y + .012, .20, .50, 'plastico'); continue
        p.torno((E.x, y - s * .020, E.z), (0, s, 0), [(.036, -.004), (.052, 0), (.054, .024), (.047, .032), (0, .033)], 'plastico', 16); p.torno((E.x, y + s * .0135, E.z), (0, s, 0), [(.032, 0), (0, .001)], 'plastico_cz', 14)
        for a, b, r, r2 in (((E.x, y, E.z), (-.155, y - s * .008, .600), .020, .012), ((E.x, y, E.z), (-.060, y - s * .004, .255), .024, .019), ((-.060, y - s * .004, .260), (-.075, y - s * .004, .150), .022, .022)): p.tubo(a, b, r, 'plastico', 8, r2=r2)
        p.caixa(-.150, -.045, y - .020, y + .012, .235, .262, 'plastico', .006); p.torno((-.058, y - .004, .200), (1, 0, 0), [(.013, 0), (.011, .014), (0, .016)], 'galvanizado', 8)
    if not leve: p.caixa(-.150, -.070, -.045, .045, .0, .155, 'galvanizado', .008); p.caixa(-.170, -.030, -.060, .060, 0, .016, 'galvanizado', .004)
    else: p.caixa(-.130, -.080, -.03, .03, 0, .155, 'galvanizado')
    p.altura = .86; p.pegadas = [ret(-.24, -.25, .28 if aberta else .02, .25)]; return p
TODAS = dict(assento_baixo=assento_baixo, assento_baixo_leve=lambda: assento_baixo(True), cadeira_concha=cadeira_concha, cadeira_concha_leve=lambda: cadeira_concha(True), cadeira_recolhivel_aberta=cadeira_recolhivel, cadeira_recolhivel_fechada=lambda: cadeira_recolhivel(False), cadeira_recolhivel_aberta_leve=lambda: cadeira_recolhivel(True, True), cadeira_recolhivel_fechada_leve=lambda: cadeira_recolhivel(False, True))

"""
DENTRO DO ESTÁDIO, NA BEIRA DO CAMPO (28/12/2026; pedido do dono): banco de reservas e cobertura, trave com rede, placa de publicidade (do nosso
jogo), alambrado de vidro, de tela e de barra, corrimão, quebra-onda, placar, túnel, bandeirinha, maca, mesa do quarto árbitro...
A frente olha pro +x: a do banco, a da placa e a do alambrado é o campo. O que se repete em fila corre em y, com o meio na origem.
"""
import math, random
from oficina import Peca, CELULAS
from veiculos import rot, ret
from porta import cartaz
from mathutils import Vector
JOGO = ('jogo_nome', 'jogo_monte', 'jogo_arq', 'jogo_presid', 'jogo_canta', 'jogo_agora')

def _malha(p, P, nu, nv, cel, mat='malha'):
    """a tela ou a rede: `P(u, v)` dá o ponto; cada quadro leva a célula inteira"""
    u0, v0, u1, v1 = CELULAS[cel]
    for i in range(nu):
        for j in range(nv): q = [P(a / nu, b / nv) for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]; p.face(q, mat, uvs=[(u0, v0), (u1, v0), (u1, v1), (u0, v1)])

# ---- o banco de reservas ----
def _poltrona(p, x, y, z, mat='lona', m2='lona2'):
    """a poltrona do reserva: a concha estofada, de encosto alto com as abas e o apoio de cabeça"""
    p.caixa(x - .20, x + .28, y - .24, y + .24, z + .32, z + .44, mat, .045, seg=2); p.caixa(x - .30, x - .17, y - .25, y + .25, z + .36, z + 1.12, mat, .05, gira=rot('Y', -9), seg=2); p.caixa(x - .20, x - .155, y - .14, y + .14, z + .50, z + .92, m2, .02, gira=rot('Y', -9)); p.caixa(x - .35, x - .21, y - .15, y + .15, z + 1.08, z + 1.26, mat, .045, gira=rot('Y', -9), seg=2)
    for s in (-1, 1): p.caixa(x - .22, x + .22, y + s * .235 - .03, y + s * .235 + .03, z + .40, z + .52, mat, .025); p.caixa(x - .30, x - .10, y + s * .235 - .03, y + s * .235 + .03, z + .46, z + 1.02, mat, .025, gira=rot('Y', -9))
    p.caixa(x - .10, x + .16, y - .05, y + .05, z, z + .33, 'ferro', .01)
def _arco_banco(p, y, L=1.55, A=2.25, mat='aluminio_p', r=.032):
    """a costela da cobertura: sobe atrás, faz a curva e avança por cima do banco"""
    P = [(-.62, y, 0), (-.66, y, .9), (-.60, y, 1.55), (-.38, y, 2.02), (0, y, A), (.50, y, A + .02), (L - .62, y, A - .10)]; p.cano(P, r, mat, 7); return P
def cobertura_banco(p=None, W=8.0):
    """só a cobertura do banco: as costelas de alumínio, o policarbonato curvo e as laterais"""
    so = p is None; p = p or Peca('cobertura_banco'); n = round(W / 1.6); R = None
    for i in range(n + 1): R = _arco_banco(p, -W / 2 + i * W / n)
    for a, b in zip(R, R[1:]):
        for i in range(n): y0, y1 = -W / 2 + i * W / n + .03, -W / 2 + (i + 1) * W / n - .03; q = [(a[0], y0, a[2]), (a[0], y1, a[2]), (b[0], y1, b[2]), (b[0], y0, b[2])]; p.face(q, 'acrilico', liso=True)
    for a in (R[1], R[3], R[5], R[6]): p.tubo((a[0], -W / 2, a[2]), (a[0], W / 2, a[2]), .022, 'aluminio_p', 6)
    for s in (-1, 1):
        y = s * W / 2; f = [R[0], R[1], R[2], R[3], R[4], (.05, 0, R[4][2]), (.05, 0, .05)]; p.face([(x, y, z) for x, _, z in f][::s], 'acrilico'); p.tubo((.05, y, .02), (.05, y, 2.24), .024, 'aluminio_p', 6)
    p.caixa(R[6][0] - .03, R[6][0] + .03, -W / 2 - .03, W / 2 + .03, R[6][2] - .20, R[6][2] + .03, 'lona', .01)
    if so: p.altura = 2.2; p.pegadas = [ret(-.68, -W / 2, -.52, W / 2), ret(-.6, -W / 2 - .05, .1, -W / 2 + .05), ret(-.6, W / 2 - .05, .1, W / 2 + .05)]; return p
def banco_reservas(n=13, nome='banco_reservas'):
    """o banco de reservas completo: a base, as poltronas, a cobertura curva, as garrafas, o isopor e as toalhas"""
    W = n * .58 + .5; p = Peca(nome); p.caixa(-.75, 1.0, -W / 2 - .08, W / 2 + .08, 0, .10, 'concreto', .015); p.caixa(-.72, .97, -W / 2, W / 2, .10, .112, 'borracha'); [_poltrona(p, -.18, -(n - 1) * .29 + i * .58, .11) for i in range(n)]; cobertura_banco(p, W)
    for s in (-1, 1): cartaz(p, 'jogo_curto', .965, s * (W / 2 - 1.05), 2.02, 1.5, .15, fundo=False)
    p.caixa(.62, .92, -W / 2 + .3, -W / 2 + .85, .11, .46, 'plastico_az', .03); p.caixa(.60, .94, -W / 2 + .28, -W / 2 + .87, .45, .51, 'branco', .02); [p.torno((.75 + (i % 2) * .09, W / 2 - .4 - i * .10, .11), (0, 0, 1), [(.034, 0), (.036, .17), (.018, .20), (.018, .23), (0, .24)], ('laranja', 'plastico_az', 'verde')[i % 3], 8) for i in range(6)]; p.altura = 2.2; p.pegadas = [ret(-.75, -W / 2, .35, W / 2)]; return p
def banco_simples(W=6.0):
    """o banco do estádio pequeno: a mureta, a telha sobre os canos e o banco corrido de tábua"""
    p = Peca('banco_simples'); a = W / 2; p.caixa(-.85, -.72, -a, a, 0, 1.0, 'tijolo'); p.caixa(-.88, -.69, -a - .02, a + .02, 1.0, 1.05, 'concreto', .01); [p.caixa(-.85, .35, s * a - .065, s * a + .065, 0, 1.0, 'tijolo') for s in (-1, 1)]; [p.tubo((x, y, 0), (x, y, z), .035, 'lona', 7) for x, z in ((-.78, 2.05), (.62, 2.35)) for y in (-a + .05, 0, a - .05)]; [p.tubo((x, -a, z), (x, a, z), .028, 'lona', 6) for x, z in ((-.78, 2.05), (.62, 2.35))]
    n = 36
    for i in range(n): y0, y1 = -a - .15 + (W + .3) * i / n, -a - .15 + (W + .3) * (i + 1) / n; d0, d1 = (.025 * (k % 2) for k in (i, i + 1)); q = [(-1.0, y0, 2.02 + d0), (.95, y0, 2.45 + d0), (.95, y1, 2.45 + d1), (-1.0, y1, 2.02 + d1)]; p.face(q, 'galvanizado'); p.face([(x, y, z - .012) for x, y, z in q[::-1]], 'galvanizado')
    [p.caixa(-.35 + k * .13, -.24 + k * .13, -a + .2, a - .2, .44, .47, 'madeira', .006) for k in range(3)]; [p.caixa(-.32, .0, y - .05, y + .05, 0, .44, 'concreto', .01) for y in (-a + .6, 0, a - .6)]; p.altura = 2.2; p.pegadas = [ret(-.88, -a, .1, a)]; return p

# ---- a trave ----
def trave_gol(antiga=False):
    """a trave oficial (7,32 × 2,44 m) com a rede: a de hoje, esticada nos dois postes de trás; `antiga`: a caída, no ferro em curva. O travessão fica em x = 0 e a rede vai pra trás"""
    p = Peca('trave_gol_antiga' if antiga else 'trave_gol'); a, h, r = 3.66 + .06, 2.44 + .06, .06; [p.tubo((0, s * a, 0), (0, s * a, h), r, 'branco', 12) for s in (-1, 1)]; p.tubo((0, -a - r, h), (0, a + r, h), r, 'branco', 12)
    F, T = (-2.0, -.85) if antiga else (-2.2, -2.2); y = a + (.0 if antiga else .35)
    if antiga:
        for s in (-1, 1): p.cano([(0, s * a, h), (-.45, s * a, h + .02), (-.85, s * a, h - .10), (-1.05, s * a, h - .45)], .022, 'branco', 6); p.tubo((-1.05, s * a, h - .45), (F, s * a, .03), .016, 'branco', 5)
    else:
        for s in (-1, 1): p.tubo((-2.75, s * (y + .25), 0), (-2.75, s * (y + .25), 2.75), .05, 'ferro', 8); [p.tubo((-2.75, s * (y + .25), z), (F, s * y, w), .008, 'corda', 3) for z, w in ((2.65, h), (.5, .4))]
    B = lambda u, v: (F + (T - F) * v + .10 * math.sin(math.pi * v) * math.sin(math.pi * u) * (-1), -y + 2 * y * u, .02 + (h - .02) * v); _malha(p, B, 8, 3, 'rede')
    Z = lambda x: h - .07 * math.sin(math.pi * x / T); _malha(p, lambda u, v: (T * v, -(a + (y - a) * v) + 2 * (a + (y - a) * v) * u, Z(T * v) - .06 * math.sin(math.pi * v) * math.sin(math.pi * u)), 8, 1 if antiga else 2, 'rede')
    for s in (-1, 1): _malha(p, lambda u, v: ((F + (T - F) * v) * u, s * (a + (y - a) * u), .02 + (h - .02) * v), 2, 3, 'rede')
    p.tubo((F, -y, .02), (F, y, .02), .014, 'branco', 5); [p.tubo((0, s * a, .02), (F, s * y, .02), .014, 'branco', 5) for s in (-1, 1)]; p.altura = h; p.pegadas = [ret(F, -y, F + .15, y), ret(F, -y - .05, .06, -a + .06), ret(F, a - .06, .06, y + .05)]; return p
def rede_protecao(W=12.0, H=6.0):
    """a rede alta de trás do gol, entre postes"""
    p = Peca('rede_protecao'); a = W / 2; [p.torno((0, s * a, 0), (0, 0, 1), [(.10, 0), (.07, H + .2), (0, H + .2)], 'galvanizado', 8) for s in (-1, 1)]; [p.tubo((0, -a, z), (0, a, z), .008, 'preto', 3) for z in (.3, H)]; _malha(p, lambda u, v: (.15 * math.sin(math.pi * u) * math.sin(math.pi * v), -a + W * u, .3 + (H - .3) * v), 12, 6, 'rede'); p.altura = H; p.pegadas = [ret(-.08, -a, .08, a)]; return p

# ---- a publicidade (do nosso jogo) ----
def placa_jogo(k, L=5.0, H=.90):
    """a placa de beira de campo de 5 m, inclinada, com o pé atrás"""
    p = Peca('placa_jogo_%d' % (k + 1)); t = math.radians(12); X = lambda z: -z * math.tan(t); p.face([(X(0) + .012, -L / 2, .03), (X(0) + .012, L / 2, .03), (X(H) + .012, L / 2, H + .03), (X(H) + .012, -L / 2, H + .03)], 'pecas', cel=JOGO[k]); p.face([(X(0) - .02, L / 2, .03), (X(0) - .02, -L / 2, .03), (X(H) - .02, -L / 2, H + .03), (X(H) - .02, L / 2, H + .03)], 'galvanizado')
    for a, b in (((X(0), -L / 2, .03), (X(0), L / 2, .03)), ((X(H), -L / 2, H + .03), (X(H), L / 2, H + .03)), ((X(0), -L / 2, .03), (X(H), -L / 2, H + .03)), ((X(0), L / 2, .03), (X(H), L / 2, H + .03))): p.tubo(a, b, .020, 'galvanizado', 5)
    for y in (-L / 2 + .3, 0, L / 2 - .3): p.tubo((X(H) - .02, y, H - .08), (-.62, y, .02), .014, 'galvanizado', 4); p.tubo((-.62, y, .02), (0, y, .03), .014, 'galvanizado', 4)
    p.altura = H; p.pegadas = [ret(-.6, -L / 2, .05, L / 2)]; return p
def placa_led(k=0, nome='placa_led', L=6.0, H=.95):
    """o painel de LED da beira do campo, 6 m, aceso: seis gabinetes com a almofada em cima"""
    p = Peca(nome); p.caixa(-.16, 0, -L / 2, L / 2, .06, H + .06, 'preto', .01); u0, v0, u1, v1 = CELULAS[JOGO[k]]; p.face([(.004, -L / 2 + .02, .10), (.004, L / 2 - .02, .10), (.004, L / 2 - .02, H + .02), (.004, -L / 2 + .02, H + .02)], 'led', uvs=[(u0, v0), (u1, v0), (u1, v1), (u0, v1)]); p.caixa(-.19, .02, -L / 2, L / 2, H + .05, H + .13, 'lona', .03)
    for i in range(7): y = -L / 2 + i * L / 6; p.caixa(-.50, -.10, y - .025, y + .025, 0, .05, 'ferro'); i in (0, 6) or p.caixa(.003, .006, y - .004, y + .004, .10, H + .02, 'preto')
    [p.tubo((-.46, y, .05), (-.16, y, H * .8), .018, 'ferro', 4) for y in (-L / 2 + .1, 0, L / 2 - .1)]; p.altura = H; p.pegadas = [ret(-.5, -L / 2, .03, L / 2)]; return p
def tapete_jogo(L=8.0, P=1.8):
    """o tapete do lado do gol: parece em pé visto da câmera da TV"""
    p = Peca('tapete_jogo'); p.caixa(-P / 2, P / 2, -L / 2, L / 2, 0, .015, 'preto'); p.face([(P / 2 - .05, -L / 2 + .05, .02), (P / 2 - .05, L / 2 - .05, .02), (-P / 2 + .05, L / 2 - .05, .02), (-P / 2 + .05, -L / 2 + .05, .02)], 'pecas', cel='jogo_nome'); p.altura = .02; p.pegadas = [ret(-.02, -.02, .02, .02)]; return p
def painel_entrevista(W=3.2, H=2.3):
    """o fundo da entrevista, repetindo o nome do jogo, com o microfone no pedestal"""
    p = Peca('painel_entrevista'); p.caixa(-.06, 0, -W / 2, W / 2, .05, H, 'preto', .01)
    for j in range(5):
        for i in range(3): cartaz(p, 'jogo_curto', .004, -W / 2 + W * (i + .5) / 3 + (.0 if j % 2 else 0), .20 + j * .43, W / 3 - .14, .15, fundo=False) if (i + j) % 2 == 0 else cartaz(p, 'jogo_estrela', .004, -W / 2 + W * (i + .5) / 3, .16 + j * .43, .24, .24, fundo=False)
    [p.tubo((-.05, y, .05), (-.75, y, .03), .02, 'ferro', 4) or p.tubo((-.05, y, H * .75), (-.75, y, .03), .02, 'ferro', 4) for y in (-W / 2 + .3, W / 2 - .3)]; p.torno((.95, .35, 0), (0, 0, 1), [(.16, 0), (.16, .02), (.014, .04), (.014, 1.35), (0, 1.35)], 'preto', 10); p.tubo((.95, .35, 1.34), (.80, .35, 1.42), .012, 'preto', 5); p.torno((.80, .35, 1.42), (-.9, 0, .4), [(.02, 0), (.032, .03), (.028, .07), (0, .085)], 'plastico_vm', 9); p.altura = H; p.pegadas = [ret(-.7, -W / 2, .05, W / 2)]; return p

# ---- o alambrado ----
def _base(p, L, h=.35): p.caixa(-.10, .10, -L / 2, L / 2, 0, h, 'concreto', .012)
def alambrado_vidro(L=3.0, H=2.2):
    """o módulo de 3 m de vidro: a mureta, dois painéis de vidro com a junta, os montantes de aço e a barra de cima"""
    p = Peca('alambrado_vidro'); _base(p, L); [p.caixa(-.045, .045, y - .04, y + .04, .35, H, 'tubo_t', .008) for y in (-L / 2, 0)]; [p.caixa(-.007, .007, y0 + .06, y0 + L / 2 - .06, .42, H - .07, 'acrilico') for y0 in (-L / 2, 0)]; p.caixa(-.035, .035, -L / 2, L / 2, H - .05, H, 'tubo_t', .008); p.caixa(-.030, .030, -L / 2, L / 2, .36, .41, 'tubo_t'); [p.caixa(-.022, .022, y + s * .062 - .02, y + s * .062 + .02, z - .03, z + .03, 'inox', .004) for y in (-L / 2, 0) for s in (-1, 1) if y + s * .06 > -L / 2 for z in (.7, 1.75)]; p.altura = H; p.pegadas = [ret(-.1, -L / 2, .1, L / 2)]; return p
def alambrado_grade(L=3.0, H=2.6, porta=False):
    """o alambrado de tela de losango: a mureta, os postes de cano com a ponta virada e os três fios em cima; `porta`: o módulo do portão"""
    p = Peca('portao_alambrado' if porta else 'alambrado_grade'); a = L / 2
    for y in (-a, a) if porta else (-a,): p.cano([(0, y, 0), (0, y, H), (.28, y, H + .30)], .032, 'tubo_t', 7)
    if porta:
        g = .75; [p.caixa(-.10, .10, y0, y1, 0, .35, 'concreto', .012) for y0, y1 in ((-a, -g), (g, a))]; [p.tubo((0, s * g, 0), (0, s * g, H), .035, 'tubo_t', 7) for s in (-1, 1)]; [_malha(p, lambda u, v, y0=y0, y1=y1: (0, y0 + (y1 - y0) * u, .36 + (H - .38) * v), 1, 2, 'tela_l') for y0, y1 in ((-a, -g), (g, a))]
        e = .04; [p.tubo(s, t, .024, 'tubo_t', 6) for s, t in (((e, -g + .06, .12), (e, g - .06, .12)), ((e, -g + .06, 2.1), (e, g - .06, 2.1)), ((e, -g + .06, .12), (e, -g + .06, 2.1)), ((e, g - .06, .12), (e, g - .06, 2.1)), ((e, -g + .06, 1.1), (e, g - .06, 1.1)))]; _malha(p, lambda u, v: (e, -g + .06 + (2 * g - .12) * u, .12 + 1.98 * v), 1, 2, 'tela_l'); _malha(p, lambda u, v: (0, -g + 2 * g * u, 2.14 + (H - 2.14) * v), 2, 1, 'tela_l'); p.caixa(.03, .10, g - .16, g - .05, 1.0, 1.16, 'ferro', .01); p.tubo((0, -g, 2.12), (0, g, 2.12), .024, 'tubo_t', 6)
    else: _base(p, L); _malha(p, lambda u, v: (0, -a + L * u, .36 + (H - .38) * v), 3, 2, 'tela_l')
    [p.tubo((0, -a, z), (0, a, z), .018 if z > 1 else .010, 'tubo_t', 5) for z in ((H,) if porta else (.40, H))]; [p.tubo((.28 * k / 3, -a, H + .30 * k / 3), (.28 * k / 3, a, H + .30 * k / 3), .005, 'arame', 3) for k in (1, 2, 3)]; p.altura = H; p.pegadas = [ret(-.1, -a, .1, a)]; return p
def alambrado_barra(L=3.0, H=2.2):
    """o alambrado de barra vertical, o de ferro pintado"""
    p = Peca('alambrado_barra'); _base(p, L); a = L / 2; p.caixa(-.04, .04, -a - .0, -a + .08, .35, H + .1, 'tubo_t', .008); [p.caixa(-.02, .02, -a, a, z - .02, z + .02, 'tubo_t') for z in (.48, H - .12)]; n = 25; [p.tubo((0, -a + L * (i + .5) / n, .38), (0, -a + L * (i + .5) / n, H), .010, 'tubo_t', 4) for i in range(n)]; p.altura = H; p.pegadas = [ret(-.1, -a, .1, a)]; return p
def divisoria_setor(L=3.0, H=2.6):
    """a grade que separa duas torcidas: barra dobrada, chapa fechada embaixo e a escora dos dois lados"""
    p = Peca('divisoria_setor'); a = L / 2; [p.caixa(-.05, .05, y - .05, y + .05, 0, H, 'tubo_t', .008) for y in (-a, a)]; p.caixa(-.012, .012, -a, a, .08, 1.05, 'chapa'); [p.caixa(-.03, .03, -a, a, z - .025, z + .025, 'tubo_t') for z in (.08, 1.07, H - .05)]; [p.tubo((0, -a + L * (i + .5) / 26, 1.05), (0, -a + L * (i + .5) / 26, H - .03), .011, 'tubo_t', 4) for i in range(26)]; [p.tubo((s * .85, -a, .02), (0, -a, 1.5), .022, 'tubo_t', 5) for s in (-1, 1)]; p.altura = H; p.pegadas = [ret(-.12, -a, .12, a)]; return p

# ---- o corrimão ----
def corrimao(L=3.0, H=.95, sobe=0.0, nome='corrimao'):
    """o corrimão de cano: `sobe` é quanto ele sobe no comprimento. O da escada corre em x (sobe pro −x, de costas pro campo); o reto corre em y"""
    p = Peca(nome); esc = sobe > 0; P = (lambda t, z: (L / 2 - L * t, 0, sobe * t + z)) if esc else (lambda t, z: (0, -L / 2 + L * t, z)); m = 3 if L > 2 else 2
    [p.tubo(P(i / m, 0), P(i / m, H - .02), .021, 'aluminio_p', 7) for i in range(m + 1)]; [p.caixa(*[v for c, d in zip(P(i / m, 0)[:2], (.05, .05)) for v in (c - d, c + d)], P(i / m, 0)[2], P(i / m, 0)[2] + .012, 'aluminio_p', .003) for i in range(m + 1)]
    ex = .25 / L; p.cano([P(-ex, H - .28), P(-ex, H - .06), P(-ex + .02, H)] + [P(t, H) for t in (0, .5, 1)] + [P(1 + ex - .02, H), P(1 + ex, H - .06), P(1 + ex, H - .28)], .024, 'aluminio_p', 8); p.tubo(P(0, H * .52), P(1, H * .52), .016, 'aluminio_p', 6); p.altura = H + sobe; p.pegadas = [ret(-L / 2, -.04, L / 2, .04) if esc else ret(-.04, -L / 2, .04, L / 2)]; return p
def quebra_onda(L=2.4, H=1.1):
    """o quebra-onda do setor em pé: a barra grossa acolchoada nos dois arcos de ferro"""
    p = Peca('quebra_onda'); [p.cano([(.42, y, 0), (.16, y, H * .75), (0, y, H)], .030, 'tubo_t', 7) or p.tubo((-.12, y, 0), (0, y, H), .030, 'tubo_t', 7) for y in (-L / 2 + .25, 0, L / 2 - .25)]; p.tubo((0, -L / 2, H), (0, L / 2, H), .055, 'lona', 12); p.tubo((.20, -L / 2 + .1, H * .62), (.20, L / 2 - .1, H * .62), .022, 'tubo_t', 6); p.altura = H; p.pegadas = [ret(-.12, -L / 2, .4, L / 2)]; return p
def guarda_corpo(L=3.0, H=1.1):
    """o guarda-corpo da frente do anel de cima: o vidro baixo com a barra de inox"""
    p = Peca('guarda_corpo'); p.caixa(-.06, .06, -L / 2, L / 2, 0, .12, 'concreto', .01); [p.caixa(-.03, .03, y - .025, y + .025, .12, H, 'inox', .005) for y in (-L / 2, 0)]; [p.caixa(-.006, .006, y0 + .05, y0 + L / 2 - .05, .16, H - .12, 'acrilico') for y0 in (-L / 2, 0)]; p.tubo((0, -L / 2, H), (0, L / 2, H), .026, 'inox', 8); p.altura = H; p.pegadas = [ret(-.06, -L / 2, .06, L / 2)]; return p

# ---- o resto da beira do campo ----
def bandeira_escanteio():
    p = Peca('bandeira_escanteio'); p.torno((0, 0, 0), (0, 0, 1), [(.05, 0), (.016, .03), (.014, 1.55), (.02, 1.57), (0, 1.59)], 'amarelo', 8); P = lambda u, v: (.42 * u, .05 * math.sin(u * 7) * u, 1.52 - .34 * v - .05 * u * u); n = 6
    for i in range(n):
        for d in (0, 1): q = [P(i / n, 0), P((i + 1) / n, 0), P((i + 1) / n, 1), P(i / n, 1)]; q = [(x, y + .003 * (1 - 2 * d), z) for x, y, z in q]; p.face(q[::-1] if d else q, 'lona', liso=True)
    p.altura = 1.5; p.pegadas = [ret(-.03, -.03, .03, .03)]; return p
def mesa_arbitro():
    """a mesa do quarto árbitro sob a tendinha, com as cadeiras e a placa de substituição"""
    p = Peca('mesa_arbitro'); [p.tubo((x, y, 0), (x, y, 2.2), .022, 'aluminio_p', 6) for x in (-.8, .8) for y in (-1.1, 1.1)]; t = (0, 0, 2.75); q = [(.9, -1.2, 2.2), (.9, 1.2, 2.2), (-.9, 1.2, 2.2), (-.9, -1.2, 2.2)]
    for k in range(4): a, b = q[k], q[(k + 1) % 4]; p.face([a, b, t], 'lona'); p.face([b, a, (0, 0, 2.74)], 'lona'); w = [(*a[:2], 1.98), (*b[:2], 1.98), b, a]; p.face(w, 'lona2'); p.face([(x * .995, y * .995, z) for x, y, z in w[::-1]], 'lona2')
    p.caixa(.05, .60, -.9, .9, .72, .75, 'branco', .008); p.caixa(.58, .60, -.9, .9, .10, .72, 'lona'); cartaz(p, 'jogo_curto', .606, 0, .34, 1.5, .15, fundo=False)
    for y in (-.45, .45): p.caixa(-.55, -.13, y - .21, y + .21, .43, .46, 'plastico', .012); p.caixa(-.57, -.53, y - .21, y + .21, .55, .90, 'plastico', .012); [p.tubo((-.34 + a * .18, y + b * .18, 0), (-.34 + a * .18, y + b * .18, .43), .012, 'inox', 5) for a in (-1, 1) for b in (-1, 1)]
    p.caixa(.18, .46, .15, .55, .75, .77, 'plastico_cz', .005); p.caixa(.17, .19, .15, .55, .77, 1.02, 'preto', .005); placa = (.30, -.45); p.caixa(placa[0] - .02, placa[0] + .02, placa[1] - .26, placa[1] + .26, .78, 1.10, 'preto', .012); cartaz(p, 'subst', placa[0] + .024, placa[1], .80, .48, .28, fundo=False); p.altura = 2.2; p.pegadas = [ret(-.6, -1.1, .65, 1.1)]; return p
def carrinho_maca():
    """o carrinho elétrico da maca: o banco da frente, a caçamba com a maca laranja, a capota"""
    p = Peca('carrinho_maca'); [p.torno((x, s * .56, .23), (0, s, 0), [(.12, -.10), (.22, -.10), (.23, 0), (.21, .05), (.12, .05), (0, .04)], 'pneu', 14, mats=['pneu'] * 3 + ['cromo'] * 2) for x in (-1.05, .85) for s in (-1, 1)]; p.caixa(-1.5, 1.3, -.55, .55, .28, .42, 'plastico', .03); p.caixa(.70, 1.42, -.56, .56, .36, .82, 'branco', .10, seg=2); p.caixa(-1.55, -.10, -.60, .60, .40, .62, 'branco', .03); p.caixa(.0, .42, -.50, .50, .42, .70, 'plastico', .05); p.caixa(-.06, .06, -.50, .50, .66, 1.15, 'plastico', .04)
    p.caixa(-1.50, .0, -.28, .28, .74, .80, 'laranja', .02); [p.tubo((-1.72, s * .27, .77), (.02, s * .27, .77), .018, 'inox', 6) for s in (-1, 1)]; p.caixa(-1.42, -1.12, -.20, .20, .80, .87, 'branco', .03); [p.caixa(x - .03, x + .03, -.29, .29, .80, .815, 'preto') for x in (-.95, -.45)]; [p.tubo((x, s * .50, .6), (x * .96, s * .50, 1.85), .018, 'preto', 6) for x in (.78, -.14) for s in (-1, 1)]; p.caixa(-.35, 1.0, -.58, .58, 1.84, 1.90, 'branco', .03); p.tubo((.72, -.22, .8), (.55, -.22, 1.02), .015, 'preto', 5); p.torno((.55, -.22, 1.02), (-.6, 0, .8), [(.15, -.008), (.165, 0), (.15, .008)], 'preto', 14)
    for s in (-1, 1): p.caixa(-1.0, -.55, s * .605 - .003, s * .605 + .003, .485, .535, 'vermelho'); p.caixa(-.80, -.75, s * .606 - .003, s * .606 + .003, .43, .59, 'vermelho')
    [p.torno((1.42, s * .36, .62), (1, 0, 0), [(.07, 0), (.07, .02), (0, .03)], 'luz_br', 10) for s in (-1, 1)]; p.altura = 1.5; p.pegadas = [ret(-1.6, -.6, 1.4, .6)]; return p
def camera_tv():
    """a câmera de TV no tripé, com a sombrinha e o banquinho"""
    p = Peca('camera_tv'); [p.tubo((.62 * math.cos(a), .62 * math.sin(a), 0), (.05 * math.cos(a), .05 * math.sin(a), 1.25), .024, 'preto', 6) for a in (.3, 2.4, 4.5)]; p.torno((0, 0, 1.22), (0, 0, 1), [(.09, 0), (.09, .06), (.05, .14), (0, .14)], 'ferro', 10); p.caixa(-.30, .28, -.11, .11, 1.38, 1.66, 'plastico_cz', .03); p.torno((.28, 0, 1.52), (1, 0, 0), [(.10, 0), (.10, .30), (.13, .32), (.13, .46), (.11, .46), (0, .42)], 'preto', 14, mats=['preto'] * 4 + ['vidro']); p.caixa(-.42, -.28, -.10, .10, 1.60, 1.78, 'preto', .02); p.tubo((-.2, .08, 1.35), (-.75, .22, 1.18), .014, 'preto', 5); p.caixa(.28 - .10, .28, .112, .118, 1.60, 1.63, 'giro_vm'); p.torno((-.85, 0, 0), (0, 0, 1), [(.18, 0), (.03, .03), (.03, .55), (.18, .56), (.18, .62), (0, .62)], 'preto', 12); p.altura = 1.7; p.pegadas = [ret(-.5, -.5, .6, .5)]; return p
def tunel_vestiario(L=6.0):
    """o túnel sanfonado que sai do vestiário até a beira do campo (a boca no +x)"""
    p = Peca('tunel_vestiario'); n = 12; W, H = 1.35, 2.35; per = lambda k: [(-W * k, 0), (-W * k, H * .72 * k), (-W * .62 * k, H * k), (W * .62 * k, H * k), (W * k, H * .72 * k), (W * k, 0)]
    for i in range(n):
        x0, xm, x1 = -L / 2 + L * i / n, -L / 2 + L * (i + .5) / n, -L / 2 + L * (i + 1) / n; m = 'lona' if i % 2 == 0 else 'lona2'
        for a, b, ka, kb in ((x0, xm, .95, 1.03), (xm, x1, 1.03, .95)):
            A, B = per(ka), per(kb)
            for j in range(5): q = [(a, *A[j]), (b, *B[j]), (b, *B[j + 1]), (a, *A[j + 1])]; p.face(q, m); p.face([(x, y * .985, z * .99) for x, y, z in q[::-1]], 'saco_ci')
    A = per(1.0); B = per(1.14); x = L / 2
    for j in range(5): q = [(x + .10, *A[j]), (x + .10, *B[j]), (x + .10, *B[j + 1]), (x + .10, *A[j + 1])]; p.face(q, 'lona'); p.face([(x, *A[j]), (x, *A[j + 1]), (x, *B[j + 1]), (x, *B[j])], 'lona'); p.face([(x, *B[j]), (x, *B[j + 1]), (x + .10, *B[j + 1]), (x + .10, *B[j])], 'lona'); p.face([(x + .10, *A[j]), (x + .10, *A[j + 1]), (x, *A[j + 1]), (x, *A[j])], 'lona')
    cartaz(p, 'jogo_curto', x + .108, 0, H * 1.0 + .02, 1.55, .155 * 1.0, fundo=False); p.caixa(-L / 2, x + .1, -W * .9, W * .9, 0, .015, 'borracha'); p.altura = H; p.pegadas = [ret(-L / 2, -W - .05, x, -W + .08), ret(-L / 2, W - .08, x, W + .05)]; return p
def placar_eletronico(W=9.0, H=4.2):
    """o placar de LED em duas colunas: os dois times, o placar e o tempo (0 a 0, 1º tempo); em cima, o nome do jogo"""
    p = Peca('placar_eletronico'); z = 4.0; [p.caixa(-.55, -.15, y - .20, y + .20, 0, z + H, 'tubo_t', .02) for y in (-W * .3, W * .3)]; p.caixa(-.15, .15, -W / 2, W / 2, z, z + H, 'preto', .03); u = CELULAS['placar']; p.face([(.155, -W / 2 + .2, z + .2), (.155, W / 2 - .2, z + .2), (.155, W / 2 - .2, z + H - .95), (.155, -W / 2 + .2, z + H - .95)], 'led', uvs=[(u[0], u[1]), (u[2], u[1]), (u[2], u[3]), (u[0], u[3])]); u = CELULAS['jogo_nome']; p.face([(.155, -W * .28, z + H - .85), (.155, W * .28, z + H - .85), (.155, W * .28, z + H - .08), (.155, -W * .28, z + H - .08)], 'led', uvs=[(u[0], u[1]), (u[2], u[1]), (u[2], u[3]), (u[0], u[3])])
    p.caixa(-.20, .35, -W / 2 - .1, W / 2 + .1, z + H, z + H + .10, 'tubo_t', .01); p.caixa(-1.1, -.15, -W / 2, W / 2, z - .10, z - .04, 'galvanizado'); [p.tubo((-1.08, y, z - .04), (-1.08, y, z + 1.0), .018, 'galvanizado', 5) for y in (-W / 2, -W / 4, 0, W / 4, W / 2)]; p.tubo((-1.08, -W / 2, z + 1.0), (-1.08, W / 2, z + 1.0), .02, 'galvanizado', 5); p.altura = 3.9; p.pegadas = [ret(-.55, -W * .3 - .2, -.15, -W * .3 + .2), ret(-.55, W * .3 - .2, -.15, W * .3 + .2)]; return p
def bola(p=None, x=0, y=0, z=0, r=.11):
    so = p is None; p = p or Peca('bola'); N = 5; M_ = 12
    for i in range(N * 2):
        for j in range(M_):
            q = [(math.pi * a / (N * 2) - math.pi / 2, 2 * math.pi * b / M_) for a, b in ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))]; v = [(x + r * math.cos(e) * math.cos(t), y + r * math.cos(e) * math.sin(t), z + r + r * math.sin(e)) for e, t in q]; v = [a for k, a in enumerate(v) if all(math.dist(a, b) > 1e-4 for b in v[:k])]; p.face(v, 'preto' if (i in (2, 7) and j % 3 == (0 if i == 2 else 1)) or i in (0, 9) and False else 'branco', liso=True)
    if so: p.altura = .2; p.pegadas = [ret(-.05, -.05, .05, .05)]; return p
def pedestal_bola():
    """o pedestal da bola do jogo, com o nome"""
    p = Peca('pedestal_bola'); p.caixa(-.26, .26, -.26, .26, 0, 1.0, 'lona', .02); p.caixa(-.29, .29, -.29, .29, 1.0, 1.05, 'preto', .01); cartaz(p, 'jogo_estrela', .264, 0, .55, .34, .34, fundo=False); p.torno((0, 0, 1.05), (0, 0, 1), [(.08, 0), (.05, .04), (0, .04)], 'dourado', 12); bola(p, 0, 0, 1.08); p.altura = 1.1; p.pegadas = [ret(-.28, -.28, .28, .28)]; return p
def material_treino():
    """o aquecimento: a escadinha no chão, os cones, as barreirinhas, o saco de bolas"""
    p = Peca('material_treino'); [p.caixa(-1.5, 1.5, s * .22 - .012, s * .22 + .012, 0, .008, 'amarelo') for s in (-1, 1)]; [p.caixa(-1.5 + i * .33 - .02, -1.5 + i * .33 + .02, -.22, .22, 0, .010, 'amarelo') for i in range(10)]; [p.torno((-1.2 + i * .6, .95, 0), (0, 0, 1), [(.13, 0), (.12, .015), (.02, .26), (0, .26)], 'laranja', 10) for i in range(5)]
    for i in range(3): x = -1.0 + i; [p.tubo((x, -.95 + s * .28, 0), (x, -.95 + s * .28, .32), .014, 'plastico_vm', 5) or p.tubo((x - .15, -.95 + s * .28, .01), (x + .15, -.95 + s * .28, .01), .014, 'plastico_vm', 5) for s in (-1, 1)]; p.tubo((x, -1.23, .32), (x, -.67, .32), .014, 'plastico_vm', 5)
    [bola(p, 1.95 + a, b, c) for a, b, c in ((0, 0, 0), (.24, .05, 0), (.10, .24, 0), (.12, .10, .18))]; p.altura = .3; p.pegadas = [ret(-1.5, -.2, 1.5, .2)]; return p
TODAS = dict(banco_reservas=banco_reservas, banco_reservas_7=lambda: banco_reservas(7, 'banco_reservas_7'), cobertura_banco=cobertura_banco, banco_simples=banco_simples, trave_gol=trave_gol, trave_gol_antiga=lambda: trave_gol(True), rede_protecao=rede_protecao,
             **{'placa_jogo_%d' % (k + 1): (lambda k=k: placa_jogo(k)) for k in range(6)}, **{'placa_led_%d' % (k + 1): (lambda k=k: placa_led(k, 'placa_led_%d' % (k + 1))) for k in range(6)}, tapete_jogo=tapete_jogo, painel_entrevista=painel_entrevista,
             alambrado_vidro=alambrado_vidro, alambrado_grade=alambrado_grade, portao_alambrado=lambda: alambrado_grade(porta=True), alambrado_barra=alambrado_barra, divisoria_setor=divisoria_setor, corrimao=corrimao, corrimao_escada=lambda: corrimao(2.55, .95, 1.26, 'corrimao_escada'), quebra_onda=quebra_onda, guarda_corpo=guarda_corpo,
             bandeira_escanteio=bandeira_escanteio, mesa_arbitro=mesa_arbitro, carrinho_maca=carrinho_maca, camera_tv=camera_tv, tunel_vestiario=tunel_vestiario, placar_eletronico=placar_eletronico, bola=bola, pedestal_bola=pedestal_bola, material_treino=material_treino)

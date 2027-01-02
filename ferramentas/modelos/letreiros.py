"""
A FOLHA DOS LETREIROS E DAS PEÇAS PINTADAS (25/12/2026)

    python3 ferramentas/modelos/letreiros.py

Uma folha só (2048 de largura, com transparência) pra tudo que é desenho fino nos veículos e na porta do estádio: placa, farol,
lanterna, grade, roda, letreiro da polícia, cardápio do ambulante. Tudo desenhado aqui, com texto genérico: nenhuma marca.
Sai: cenario3d/img/texturas/pecas.webp e ferramentas/modelos/letreiros.json (nome → [u0, v0, u1, v1], v pra cima).
"""
import json, math, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
RAIZ = Path(__file__).resolve().parents[2]
N = 2048; S = 3                                             # (desenha 3 vezes maior e reduz: a borda sai lisa)
FT = {'n': '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', 'e': '/usr/share/fonts/truetype/liberation/LiberationSansNarrow-Bold.ttf',
      'd': '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'm': '/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf'}
if not Path(FT['e']).exists(): FT['e'] = FT['n']
def fonte(k, t): return ImageFont.truetype(FT[k], max(4, int(t)))
celulas = []
def cel(nome, w, h, fn): celulas.append((nome, w, h, fn))
def nova(w, h, cor=(0, 0, 0, 0)): im = Image.new('RGBA', (w * S, h * S), cor); return im, ImageDraw.Draw(im)
def caber(d, txt, k, w, h):
    t = h
    while t > 4:
        b = d.textbbox((0, 0), txt, font=fonte(k, t))
        if b[2] - b[0] <= w and b[3] - b[1] <= h: break
        t *= 0.96
    return fonte(k, t), b
def escreve(d, txt, x0, y0, x1, y1, cor, k='n', contorno=None):
    f, b = caber(d, txt, k, x1 - x0, y1 - y0)
    x = (x0 + x1) / 2 - (b[0] + b[2]) / 2; y = (y0 + y1) / 2 - (b[1] + b[3]) / 2
    if contorno: d.text((x, y), txt, font=f, fill=cor, stroke_width=contorno[1] * S, stroke_fill=contorno[0])
    else: d.text((x, y), txt, font=f, fill=cor)
def texto(nome, txt, w, h, cor, fundo=None, k='n', margem=0.06, contorno=None, espelho=False):
    def fn():
        # (o fundo transparente leva a cor da letra: a borda reduzida não escurece)
        im, d = nova(w, h, fundo or (*cor[:3], 0)); m = margem * h * S
        escreve(d, txt, m, m, w * S - m, h * S - m, cor, k, contorno)
        return im.transpose(Image.FLIP_LEFT_RIGHT) if espelho else im
    cel(nome, w, h, fn)
BR, PT, VM, AZ, AM, VD = (245, 245, 243, 255), (22, 23, 26, 255), (196, 28, 26, 255), (22, 52, 120, 255), (245, 190, 20, 255), (20, 92, 52, 255)

# ---- as placas (o padrão novo, branca de tarja azul, e a cinza antiga) ----
def placa(cod, velha=False):
    def fn():
        w, h = 160, 52; im, d = nova(w, h, (178, 180, 180, 255) if velha else (240, 240, 238, 255))
        d.rounded_rectangle((1, 1, w * S - 2, h * S - 2), 5 * S, outline=(40, 40, 42, 255), width=2 * S)
        if velha: escreve(d, 'CIDADE', 50 * S, 4 * S, 110 * S, 12 * S, (30, 30, 30, 255)); escreve(d, cod, 10 * S, 15 * S, 150 * S, 47 * S, (25, 25, 25, 255), 'e')
        else: d.rectangle((3 * S, 3 * S, 157 * S, 13 * S), fill=(18, 60, 150, 255)); escreve(d, 'BRASIL', 60 * S, 4 * S, 100 * S, 12 * S, BR); escreve(d, cod, 10 * S, 17 * S, 150 * S, 48 * S, (20, 20, 22, 255), 'e')
        return im
    return fn
for i, c in enumerate(['TOR1A23', 'BRA2C45', 'RUA3D67', 'GOL4E89', 'JGO5F10', 'PIS6G32']): cel('placa%d' % i, 160, 52, placa(c))
for i, c in enumerate(['ABC-1234', 'XYZ-5678']): cel('placa_velha%d' % i, 160, 52, placa(c, True))

# ---- faróis e lanternas (a lente vista de frente; a ponta de fora à direita) ----
def lente(tipo):
    def fn():
        w, h = 160, 96; im, d = nova(w, h, (26, 28, 31, 255)); W, H = w * S, h * S
        if tipo == 'farol_duplo':                          # dois canecos cromados e o pisca
            for cx, r in ((0.32, 0.36), (0.70, 0.30)):
                for k in range(14): q = 1 - k / 14; c = int(90 + 165 * (k / 13) ** 1.2); d.ellipse((cx * W - r * H * q, 0.5 * H - r * H * q, cx * W + r * H * q, 0.5 * H + r * H * q), fill=(c, c, min(255, c + 4), 255))
            d.rectangle((0.90 * W, 0.1 * H, W, 0.9 * H), fill=(222, 120, 24, 255))
        elif tipo == 'farol_liso':                         # a lente inteira de vidro riscado
            for y in range(H): c = 168 + int(60 * math.sin(math.pi * y / H)); d.line((0, y, W, y), fill=(c, c, c + 4, 255))
            for k in range(1, 12): d.line((k * W / 12, 0, k * W / 12, H), fill=(140, 144, 150, 255), width=S)
            d.rectangle((0.84 * W, 0, W, H), fill=(224, 128, 30, 255)); d.rectangle((0, 0, W - 1, H - 1), outline=(60, 62, 66, 255), width=3 * S)
        elif tipo == 'farol_led':                          # o canhão e o traço de luz
            for k in range(12): q = 1 - k / 12; c = int(60 + 190 * k / 11); d.ellipse(((0.5 - 0.2 * q) * W, (0.58 - 0.33 * q) * H, (0.5 + 0.2 * q) * W, (0.58 + 0.33 * q) * H), fill=(c, c, c, 255))
            d.line((0.06 * W, 0.86 * H, 0.10 * W, 0.18 * H, 0.94 * W, 0.12 * H), fill=(250, 252, 255, 255), width=8 * S, joint='curve')
        elif tipo == 'farol_redondo':
            for k in range(20): q = 1 - k / 20; c = int(110 + 140 * math.sin(k / 19 * math.pi * 0.5)); d.ellipse((0.5 * W - 0.47 * H * q, 0.5 * H - 0.47 * H * q, 0.5 * W + 0.47 * H * q, 0.5 * H + 0.47 * H * q), fill=(c, c, c + 3, 255))
        elif tipo.startswith('lant'):
            d.rectangle((0, 0, W, H), fill=(150, 14, 16, 255))
            if tipo == 'lant_tres': d.rectangle((0, 0.36 * H, W, 0.52 * H), fill=(224, 122, 28, 255)); d.rectangle((0, 0.52 * H, W, 0.68 * H), fill=(222, 222, 220, 255)); d.rectangle((0.08 * W, 0.06 * H, 0.92 * W, 0.30 * H), fill=(190, 24, 24, 255)); d.rectangle((0.08 * W, 0.74 * H, 0.92 * W, 0.94 * H), fill=(196, 22, 22, 255))
            else:
                d.rounded_rectangle((0.08 * W, 0.12 * H, 0.92 * W, 0.88 * H), 14 * S, outline=(235, 60, 50, 255), width=8 * S)
                d.rounded_rectangle((0.28 * W, 0.34 * H, 0.74 * W, 0.66 * H), 8 * S, fill=(226, 224, 222, 255))
            for k in range(1, 20): d.line((k * W / 20, 0, k * W / 20, H), fill=(60, 0, 0, 40), width=S)
            d.rectangle((0, 0, W - 1, H - 1), outline=(70, 8, 8, 255), width=3 * S)
        return im
    return fn
for t in ('farol_duplo', 'farol_liso', 'farol_led', 'farol_redondo', 'lant_tres', 'lant_moldura'): cel(t, 160, 96, lente(t))

# ---- a grade do radiador ----
def grade(tipo):
    def fn():
        w, h = 256, 96; im, d = nova(w, h, (14, 15, 16, 255)); W, H = w * S, h * S
        if tipo == 'colmeia':
            p = 13 * S
            for j in range(-1, int(H / p) + 2):
                for i in range(-1, int(W / p) + 2): x = i * p + (j % 2) * p / 2; y = j * p * 0.86; d.regular_polygon((x, y, p * 0.52), 6, rotation=30, outline=(74, 76, 80, 255), width=S)
        elif tipo == 'frisos':
            for k in range(7): y = (k + 0.5) * H / 7; d.rectangle((0, y - 3 * S, W, y + 2 * S), fill=(96, 99, 103, 255)); d.rectangle((0, y - 3 * S, W, y - 2 * S), fill=(168, 171, 175, 255))
        else:
            for k in range(22): x = (k + 0.5) * W / 22; d.rectangle((x - 2 * S, 0, x + 2 * S, H), fill=(66, 68, 72, 255))
        return im
    return fn
for t in ('colmeia', 'frisos', 'barras'): cel('grade_' + t, 256, 96, grade(t))

# ---- as rodas (o disco inteiro, até o talão do pneu) ----
def roda(tipo):
    def fn():
        n = 224; im, d = nova(n, n, (24, 24, 25, 255)); c = n * S / 2
        def disco(r, cor): d.ellipse((c - r * c, c - r * c, c + r * c, c + r * c), fill=cor)
        def gomo(a, r0, r1, l0, l1, cor):
            ca, sa = math.cos(a), math.sin(a)
            d.polygon([(c + (ca * r - sa * l) * c, c + (sa * r + ca * l) * c) for r, l in ((r0, -l0), (r1, -l1), (r1, l1), (r0, l0))], fill=cor)
        if tipo in ('liga5', 'liga10', 'liga_preta'):
            pr, md = ((186, 189, 193, 255), (120, 123, 128, 255)) if tipo != 'liga_preta' else ((58, 60, 64, 255), (36, 38, 41, 255))
            disco(0.99, pr); disco(0.92, md); disco(0.87, (20, 20, 21, 255)); disco(0.50, (62, 60, 58, 255)); disco(0.42, (26, 26, 27, 255))   # (o disco do freio aparece)
            q = 10 if tipo == 'liga10' else 5
            for k in range(q):
                a = k * 2 * math.pi / q - math.pi / 2
                if q == 5: gomo(a, 0.1, 0.9, 0.12, 0.17, md); gomo(a, 0.1, 0.89, 0.085, 0.12, pr)
                else: gomo(a, 0.1, 0.9, 0.05, 0.075, md); gomo(a, 0.1, 0.89, 0.03, 0.045, pr)
            disco(0.24, pr); disco(0.13, md)
            for k in range(5): a = k * 2 * math.pi / 5; d.ellipse((c + math.cos(a) * 0.18 * c - 4 * S, c + math.sin(a) * 0.18 * c - 4 * S, c + math.cos(a) * 0.18 * c + 4 * S, c + math.sin(a) * 0.18 * c + 4 * S), fill=(40, 40, 42, 255))
        elif tipo == 'calota':
            disco(0.99, (150, 153, 157, 255)); disco(0.94, (188, 191, 194, 255))
            for k in range(9): gomo(k * 2 * math.pi / 9, 0.42, 0.84, 0.07, 0.12, (64, 66, 69, 255))
            disco(0.34, (170, 173, 177, 255)); disco(0.16, (120, 123, 127, 255))
        else:                                              # ferro: preta (o popular) ou branca (o ônibus, o caminhão)
            b = {'ferro': 46, 'ferro_branca': 196}[tipo]; f = lambda x: (int(b * x), int(b * x), int(b * x * 1.02), 255)
            disco(0.99, f(1.1)); disco(0.90, f(0.72)); disco(0.80, f(1.0))
            for k in range(10): a = k * math.pi / 5; r = 0.62; d.ellipse((c + math.cos(a) * r * c - 12 * S, c + math.sin(a) * r * c - 12 * S, c + math.cos(a) * r * c + 12 * S, c + math.sin(a) * r * c + 12 * S), fill=(16, 16, 17, 255))
            disco(0.44, f(0.8)); disco(0.38, f(1.12)); disco(0.18, (58, 56, 54, 255))
            for k in range(8): a = k * math.pi / 4 + 0.2; d.ellipse((c + math.cos(a) * 0.29 * c - 5 * S, c + math.sin(a) * 0.29 * c - 5 * S, c + math.cos(a) * 0.29 * c + 5 * S, c + math.sin(a) * 0.29 * c + 5 * S), fill=(30, 30, 31, 255))
        return im
    return fn
for t in ('liga5', 'liga10', 'liga_preta', 'calota', 'ferro', 'ferro_branca'): cel('roda_' + t, 224, 224, roda(t))

# ---- a polícia, a ambulância, o ônibus ----
texto('policia_pt', 'POLÍCIA', 360, 84, PT); texto('policia_br', 'POLÍCIA', 360, 84, BR); texto('policia_vm', 'POLÍCIA', 360, 84, VM)
texto('militar_pt', 'POLÍCIA MILITAR', 420, 56, PT); texto('militar_br', 'POLÍCIA MILITAR', 420, 56, BR)
texto('choque_br', 'CHOQUE', 330, 84, BR); texto('choque_pt', 'CHOQUE', 330, 84, PT); texto('cavalaria', 'CAVALARIA', 330, 60, BR)
texto('base', 'BASE MÓVEL', 330, 60, PT); texto('190', '190', 160, 84, VM); texto('190_br', '190', 160, 84, BR)
for i, t in enumerate(['PM-1042', 'PM-2317', 'PM-3180']): texto('prefixo%d' % i, t, 170, 44, PT, k='e')
texto('ambulancia', 'AMBULÂNCIA', 420, 72, VM); texto('ambulancia_esp', 'AMBULÂNCIA', 420, 72, VM, espelho=True); texto('192', '192', 160, 84, VM); texto('resgate', 'RESGATE', 300, 72, BR)
texto('turismo', 'TURISMO', 330, 60, BR); texto('fretamento', 'FRETAMENTO', 330, 60, BR); texto('taxi', 'TÁXI', 128, 56, PT, (245, 245, 243, 255)); texto('escolar', 'ESCOLAR', 420, 60, PT, AM); texto('carga', 'FRETES E MUDANÇAS', 420, 48, AZ)
LED = (255, 168, 40, 255); PR = (12, 12, 13, 255)
for nome, t in (('led_especial', 'ESPECIAL'), ('led_centro', '174 CENTRO'), ('led_estadio', '610 ESTÁDIO')): texto(nome, t, 320, 56, LED, PR, 'm', 0.14)
def xadrez():                                               # a faixa quadriculada da viatura
    im, d = nova(256, 48, (240, 240, 238, 255)); p = 16 * S
    for j in range(3):
        for i in range(16):
            if (i + j) % 2: d.rectangle((i * p, j * p, i * p + p - 1, j * p + p - 1), fill=(24, 26, 30, 255))
    return im
cel('xadrez', 256, 48, xadrez)
def brasao():                                               # um escudo inventado, sem ser o de corporação nenhuma
    im, d = nova(96, 112); q = lambda p: [(x * S, y * S) for x, y in p]
    d.polygon(q([(48, 2), (92, 16), (90, 64), (48, 110), (6, 64), (4, 16)]), fill=(196, 164, 70, 255)); d.polygon(q([(48, 10), (84, 22), (82, 61), (48, 99), (14, 61), (12, 22)]), fill=(26, 46, 92, 255))
    pts = []
    for k in range(10): a = -math.pi / 2 + k * math.pi / 5; r = 24 if k % 2 == 0 else 10; pts.append((48 + r * math.cos(a), 50 + r * math.sin(a)))
    d.polygon(q(pts), fill=(240, 222, 150, 255)); return im
cel('brasao', 96, 112, brasao)

# ---- a porta do estádio: os cartazes e os cardápios ----
def cardapio(titulo, itens, fundo, corT, w=224, h=160):
    def fn():
        im, d = nova(w, h, fundo); d.rectangle((0, 0, w * S - 1, h * S - 1), outline=corT, width=3 * S)
        escreve(d, titulo, 10 * S, 8 * S, (w - 10) * S, 44 * S, corT); y = 52; passo = (h - 58) / len(itens)
        for a, b in itens: f = fonte('e', passo * 0.72 * S); d.text((12 * S, y * S), a, font=f, fill=corT); L = d.textlength(b, font=f); d.text(((w - 12) * S - L, y * S), b, font=f, fill=corT); y += passo
        return im
    return fn
cel('card_espetinho', 224, 160, cardapio('ESPETINHO', [('Carne', '10'), ('Frango', '8'), ('Queijo', '10'), ('Linguiça', '8')], (176, 26, 22, 255), (255, 236, 150, 255)))
cel('card_bebida', 224, 160, cardapio('GELADA', [('Latão', '3 por 20'), ('Água', '4'), ('Refri', '6')], (18, 62, 142, 255), BR))
cel('card_lanche', 224, 160, cardapio('LANCHES', [('Cachorro-quente', '12'), ('X-tudo', '20'), ('Pastel', '9'), ('Caldo', '7')], (248, 196, 24, 255), (160, 20, 18, 255)))
cel('card_camisa', 224, 160, cardapio('CAMISAS', [('Adulto', '50'), ('Infantil', '35'), ('Boné', '30')], (240, 240, 236, 255), (24, 24, 27, 255)))
texto('revista_br', 'REVISTA', 300, 60, BR); texto('entrada', 'ENTRADA', 300, 56, BR, VD); texto('bilheteria', 'BILHETERIA', 330, 56, BR, AZ); texto('visitante', 'VISITANTE', 300, 56, PT, AM)
texto('banheiro', 'SANITÁRIO', 224, 48, BR); texto('estacionamento', 'ESTACIONAMENTO', 420, 52, PT, AM); texto('entulho_tel', 'ENTULHO  3200-0000', 420, 52, PT, None, 'e'); texto('pipoca', 'PIPOCA', 256, 64, VM); texto('caldo', 'CALDO DE CANA', 330, 52, VD)

# ---- a rua fechada, a feira, a praça, a rua (25/12/2026) ----
LJ, CR, MR = (228, 96, 24, 255), (250, 236, 200, 255), (96, 50, 24, 255)
texto('rua_fechada', 'RUA FECHADA', 420, 72, PT, AM); texto('desvio', 'DESVIO', 256, 72, BR, LJ); texto('nao_passe', 'NÃO ULTRAPASSE', 420, 56, PT, AM, 'e'); texto('evento', 'EVENTO', 256, 72, PT, AM)
def barras():                                               # as barras do gradil, vazadas (o gradil leve é uma chapa só)
    im, d = nova(256, 128, (170, 175, 178, 0))
    for k in range(17): x = (k + .5) * 256 * S / 17; d.rectangle((x - 2.0 * S, 0, x + 2.0 * S, 128 * S), fill=(168, 173, 176, 255)); d.rectangle((x - 2.0 * S, 0, x - .8 * S, 128 * S), fill=(206, 210, 212, 255))
    return im
cel('barras_gradil', 256, 128, barras)
for nome, tit, it, f, c in (('card_pastel', 'PASTEL', [('Carne', '10'), ('Queijo', '9'), ('Caldo', '7')], (244, 178, 30, 255), (120, 20, 16, 255)), ('card_coco', 'COCO GELADO', [('Unidade', '8'), ('Garrafa', '15')], VD, BR), ('card_churros', 'CHURROS', [('Leite', '8'), ('Choco', '8')], MR, CR), ('card_frutas', 'FRUTAS', [('Banana', 'dz 8'), ('Manga', '3 p/ 5'), ('Laranja', 'dz 10')], BR, (20, 110, 50, 255)),
                          ('card_milho', 'MILHO VERDE', [('Espiga', '7'), ('Pamonha', '9'), ('Curau', '8')], (250, 214, 70, 255), (30, 90, 40, 255)), ('card_acai', 'AÇAÍ', [('300 ml', '12'), ('500 ml', '17')], (84, 26, 96, 255), BR), ('card_flores', 'FLORES', [('Vaso', '20'), ('Buquê', '35')], (246, 214, 224, 255), (150, 30, 80, 255)), ('card_celular', 'CELULAR', [('Capinha', '15'), ('Película', '10'), ('Fone', '25')], (20, 24, 40, 255), (90, 220, 250, 255))): cel(nome, 224, 160, cardapio(tit, it, f, c))
texto('jornais', 'JORNAIS E REVISTAS', 420, 56, BR, (30, 70, 60, 255), 'e'); texto('chaveiro', 'CHAVEIRO', 300, 56, PT, AM); texto('taxi_ponto', 'PONTO DE TÁXI', 330, 48, PT, BR); texto('vende', 'VENDE-SE', 256, 72, VM, BR); texto('aluga', 'ALUGA-SE', 256, 72, AZ, BR); texto('hidrante', 'H', 48, 48, BR, VM)
def pare():
    im, d = nova(160, 160); c = 80 * S; P = lambda r: [(c + r * S * math.cos(math.pi / 8 + k * math.pi / 4), c + r * S * math.sin(math.pi / 8 + k * math.pi / 4)) for k in range(8)]; d.polygon(P(80), fill=BR); d.polygon(P(74), fill=VM); escreve(d, 'PARE', 22 * S, 56 * S, 138 * S, 104 * S, BR); return im
cel('pare', 160, 160, pare)
def proibido():
    im, d = nova(128, 128); d.ellipse((2 * S, 2 * S, 126 * S, 126 * S), fill=VM); d.ellipse((18 * S, 18 * S, 110 * S, 110 * S), fill=BR); escreve(d, 'E', 42 * S, 32 * S, 86 * S, 96 * S, PT); d.line((30 * S, 30 * S, 98 * S, 98 * S), fill=VM, width=13 * S); return im
cel('proibido', 128, 128, proibido)
def relogio():
    im, d = nova(128, 128); d.ellipse((2 * S, 2 * S, 126 * S, 126 * S), fill=(30, 32, 34, 255)); d.ellipse((8 * S, 8 * S, 120 * S, 120 * S), fill=(244, 242, 232, 255)); c = 64 * S
    for k in range(12): a = k * math.pi / 6; d.line((c + 46 * S * math.sin(a), c - 46 * S * math.cos(a), c + 54 * S * math.sin(a), c - 54 * S * math.cos(a)), fill=PT, width=4 * S)
    d.line((c, c, c + 26 * S, c - 16 * S), fill=PT, width=6 * S); d.line((c, c, c - 6 * S, c - 44 * S), fill=PT, width=4 * S); return im
cel('relogio', 128, 128, relogio)
def tabuleiro():
    im, d = nova(128, 128, (206, 196, 176, 255)); p = 14 * S
    for j in range(8):
        for i in range(8):
            if (i + j) % 2: d.rectangle((8 * S + i * p, 8 * S + j * p, 8 * S + i * p + p, 8 * S + j * p + p), fill=(60, 56, 52, 255))
    return im
cel('tabuleiro', 128, 128, tabuleiro)
def cartazete(l1, l2, l3, f, c):
    def fn(): im, d = nova(128, 176, f); escreve(d, l1, 8 * S, 12 * S, 120 * S, 52 * S, c); escreve(d, l2, 8 * S, 66 * S, 120 * S, 112 * S, c, 'e'); escreve(d, l3, 8 * S, 130 * S, 120 * S, 164 * S, c, 'e'); return im
    return fn
for i, a in enumerate((('BAILE', 'SÁBADO 22H', 'ENTRADA 20', (250, 220, 40, 255), PT), ('FORRÓ', 'DOMINGO', 'NA PRAÇA', (230, 60, 40, 255), BR), ('AULAS', 'VIOLÃO', '3200-0000', (240, 240, 236, 255), AZ), ('PROCURA-SE', 'GATO', 'RECOMPENSA', BR, PT))): cel('cartaz%d' % i, 128, 176, cartazete(*a))
def capas():                                                # as capas da banca: blocos de cor, sem título nenhum
    im, d = nova(256, 128, (60, 58, 56, 255)); R = random.Random(5)
    for j in range(3):
        for i in range(9): x, y = 6 + i * 27.6, 5 + j * 41; c = tuple(R.randrange(60, 250) for _ in range(3)); d.rectangle((x * S, y * S, (x + 24) * S, (y + 37) * S), fill=(*c, 255)); d.rectangle(((x + 2) * S, (y + 3) * S, (x + 22) * S, (y + 9) * S), fill=BR); d.ellipse(((x + 6) * S, (y + 13) * S, (x + 18) * S, (y + 27) * S), fill=(*[int(k * .5) for k in c], 255))
    return im
cel('capas', 256, 128, capas)

# ---- a fachada do estádio (28/12/2026) ----
for k in range(1, 9): texto('portao%d' % k, 'PORTÃO %d' % k, 256, 64, BR, AZ, 'n', .12)
texto('saida', 'SAÍDA', 256, 64, BR, VD, 'n', .12); texto('socios', 'SÓCIOS', 256, 64, BR, AZ, 'n', .12); texto('imprensa', 'IMPRENSA', 256, 64, PT, BR, 'n', .12); texto('arquibancada', 'ARQUIBANCADA', 330, 56, BR, AZ)
def folhas():                                               # o ramo de folhas da copa, recortado
    im, d = nova(256, 256, (60, 96, 44, 0)); R = random.Random(11)
    for _ in range(330):
        a, r = R.random() * 6.283, abs(R.gauss(0, .24)) * 256; x, y = 128 + r * math.cos(a), 128 + r * math.sin(a)
        if not (12 < x < 244 and 12 < y < 244): continue
        g, L, W = R.random() * 6.283, R.uniform(7, 12), R.uniform(3, 4.6); t = R.uniform(.72, 1.2) * (1.12 - .4 * y / 256); c = tuple(min(255, int(k * t)) for k in (74, 118, 50)); q = lambda u, v: ((x + u * math.cos(g) - v * math.sin(g)) * S, (y + u * math.sin(g) + v * math.cos(g)) * S)
        d.polygon([q(-L, 0), q(-L * .3, W), q(L * .5, W * .7), q(L, 0), q(L * .5, -W * .7), q(-L * .3, -W)], fill=(*c, 255)); d.line([q(-L, 0), q(L, 0)], fill=(*[int(k * .8) for k in c], 255), width=S)
    return im
cel('folhas_copa', 256, 256, folhas)
def palma():                                                # a folha da palmeira: a nervura e as lâminas pros dois lados
    im, d = nova(256, 96, (70, 110, 50, 0)); R = random.Random(3); d.line((0, 48 * S, 252 * S, 48 * S), fill=(132, 128, 70, 255), width=3 * S)
    for k in range(46):
        x = 8 + k * 5.2; L = 42 * math.sin(math.pi * min(1, .18 + k / 52)) ** .6
        for s in (-1, 1): t = R.uniform(.8, 1.15); d.polygon([(x * S, 46 * S), ((x + 5) * S, 50 * S), ((x + 15) * S, (48 + s * L) * S)], fill=(int(78 * t), int(122 * t), int(54 * t), 255))
    return im
cel('folha_palma', 256, 96, palma)

# ---- a festa e as árvores (28/12/2026) ----
texto('bar', 'BAR', 256, 64, BR, VM, 'n', .12)
def ramagem(cores, n, L, W, esp=.24, semente=11, fina=False):
    """o cartão da copa: as folhas (ou as flores) juntas no meio e ralas na borda, mais escuras embaixo"""
    def fn():
        im, d = nova(256, 256, (*cores[0], 0)); R = random.Random(semente)
        for _ in range(n):
            a, r = R.random() * 6.283, abs(R.gauss(0, esp)) * 256; x, y = 128 + r * math.cos(a), 128 + r * math.sin(a)
            if not (14 < x < 242 and 14 < y < 242): continue
            g, l, w = R.random() * 6.283, R.uniform(*L), R.uniform(*W); t = R.uniform(.74, 1.18) * (1.12 - .4 * y / 256); c = tuple(min(255, int(k * t)) for k in cores[R.randrange(len(cores))]); q = lambda u, v: ((x + u * math.cos(g) - v * math.sin(g)) * S, (y + u * math.sin(g) + v * math.cos(g)) * S)
            d.polygon([q(-l, 0), q(-l * .3, w), q(l * .5, w * .7), q(l, 0), q(l * .5, -w * .7), q(-l * .3, -w)], fill=(*c, 255)); fina or d.line([q(-l, 0), q(l, 0)], fill=(*[int(k * .8) for k in c], 255), width=S)
        return im
    return fn
cel('folhas_esc', 256, 256, ramagem([(44, 82, 38), (54, 94, 40), (38, 70, 34), (92, 112, 48)], 300, (9, 16), (2.6, 4.2), semente=4))
cel('flor_ipe', 256, 256, ramagem([(244, 196, 24), (250, 212, 48), (226, 168, 14)], 380, (5, 9), (4, 6.5), semente=5, fina=True))
cel('flor_rosa', 256, 256, ramagem([(214, 96, 150), (228, 128, 176), (188, 70, 126)], 380, (5, 9), (4, 6.5), semente=6, fina=True))
cel('flor_flamb', 256, 256, ramagem([(206, 48, 20), (224, 74, 26), (178, 32, 18), (70, 108, 44)], 360, (5, 10), (3, 6), semente=7, fina=True))
def seca():
    im = palma().convert('RGBA'); r, g, b, a = im.split(); return Image.merge('RGBA', (g.point(lambda v: min(255, int(v * 1.25))), g.point(lambda v: int(v * .92)), g.point(lambda v: int(v * .52)), a))
cel('folha_seca', 256, 96, seca)
def banana():                                               # a folha da bananeira: larga, com a nervura clara e os rasgos do vento
    im, d = nova(256, 96, (96, 140, 58, 0)); R = random.Random(8); m = 48
    for k in range(60):
        x = 6 + k * 4.05; L = 44 * math.sin(math.pi * min(1, .10 + k / 66)) ** .5
        for s in (-1, 1): t = R.uniform(.86, 1.1); (R.random() > .13) and d.polygon([(x * S, m * S), ((x + 4.6) * S, m * S), ((x + 9) * S, (m + s * L) * S), ((x + 4) * S, (m + s * L * R.uniform(.93, 1)) * S)], fill=(int(98 * t), int(142 * t), int(58 * t), 255))
    d.line((0, m * S, 250 * S, m * S), fill=(176, 190, 110, 255), width=4 * S); return im
cel('folha_bana', 256, 96, banana)

# ---- a praia e o metrô (28/12/2026) ----
texto('metro', 'METRÔ', 256, 52, BR, None); texto('bilhetes', 'BILHETES', 224, 44, BR, None); texto('est_central', 'ESTAÇÃO CENTRAL', 420, 60, BR, None); texto('terminal', 'CENTRO', 200, 26, (255, 170, 40, 255), PT)
texto('salva', 'GUARDA-VIDAS', 330, 46, BR, None); texto('barraca', 'BARRACA DO MAR', 420, 60, (250, 236, 200, 255), (24, 92, 112, 255)); texto('picole', 'PICOLÉ', 224, 68, VM, None)
cel('card_praia', 224, 160, cardapio('NA AREIA', [('Coco', '8'), ('Peixe frito', '45'), ('Caldinho', '10'), ('Cadeira', '15')], (24, 92, 112, 255), (250, 236, 200, 255)))
def proximo():
    im, d = nova(256, 56, (12, 12, 13, 255)); escreve(d, 'PRÓXIMO TREM', 8 * S, 4 * S, 170 * S, 27 * S, (255, 170, 40, 255), 'e'); escreve(d, '3 MIN', 8 * S, 29 * S, 100 * S, 53 * S, (255, 170, 40, 255), 'e'); escreve(d, 'CENTRO', 150 * S, 29 * S, 248 * S, 53 * S, (120, 220, 110, 255), 'e'); return im
cel('proximo', 256, 56, proximo)
def mapa_linha():                                           # o mapa de linhas: três cores e os pontos, sem nome nenhum
    im, d = nova(224, 112, BR); L = (((16, 70), (90, 70), (130, 40), (208, 40)), ((40, 16), (110, 54), (110, 98)), ((150, 14), (150, 60), (200, 96)))
    for pts, c in zip(L, ((22, 82, 160, 255), (196, 40, 34, 255), (34, 130, 74, 255))):
        d.line([(x * S, y * S) for x, y in pts], fill=c, width=6 * S, joint='curve')
        for (a, b), (e, f) in zip(pts, pts[1:]):
            for t in (0, .5, 1): x, y = (a + (e - a) * t) * S, (b + (f - b) * t) * S; d.ellipse((x - 5 * S, y - 5 * S, x + 5 * S, y + 5 * S), fill=c); d.ellipse((x - 3 * S, y - 3 * S, x + 3 * S, y + 3 * S), fill=BR)
    return im
cel('mapa_linha', 224, 112, mapa_linha)

# ---- dentro do estádio (28/12/2026): a publicidade é do nosso jogo, com a cara da abertura (branco e vermelho no preto, três estrelas) ----
VJ, PJ = (222, 54, 46, 255), (17, 17, 19, 255)
def estrela(d, x, y, r, c): d.polygon([((x + (r if k % 2 == 0 else r * .42) * math.sin(k * math.pi / 5)) * S, (y - (r if k % 2 == 0 else r * .42) * math.cos(k * math.pi / 5)) * S) for k in range(10)], fill=c)
def anuncio(l1, l2=None, fundo=PJ, c1=BR, c2=VJ, selo=True, W=480, H=86):
    """a placa de 5 × 0,9 m: a frase; com `selo`, o nome do jogo no canto"""
    def fn():
        im, d = nova(W, H, fundo); d.rectangle((0, (H - 6) * S, W * S, H * S), fill=c2); x1 = W - 12
        if selo: x1 = W - 150; d.line((x1 * S, 14 * S, x1 * S, (H - 20) * S), fill=c1, width=2 * S); escreve(d, 'TORCIDA', (x1 + 12) * S, 24 * S, (W - 12) * S, 44 * S, c1); escreve(d, 'ORGANIZADA', (x1 + 12) * S, 48 * S, (W - 12) * S, 68 * S, c2 if fundo == PJ else c1); [estrela(d, x1 + 66 + k * 14, 14, 5, c1) for k in (-1, 0, 1)]
        if l2: escreve(d, l1, 14 * S, 10 * S, (x1 - 12) * S, 40 * S, c1); escreve(d, l2, 14 * S, 43 * S, (x1 - 12) * S, 73 * S, c2 if fundo == PJ else c1)
        else: escreve(d, l1, 14 * S, 14 * S, (x1 - 12) * S, 70 * S, c1)
        return im
    return fn
def anuncio_nome():
    im, d = nova(480, 86, PJ); d.rectangle((0, 80 * S, 480 * S, 86 * S), fill=VJ); f, b = caber(d, 'TORCIDA ORGANIZADA', 'n', 410 * S, 50 * S); w = d.textlength('TORCIDA ', font=f); T_ = d.textlength('TORCIDA ORGANIZADA', font=f); x = 240 * S - T_ / 2; y = 46 * S - (b[1] + b[3]) / 2; d.text((x, y), 'TORCIDA ', font=f, fill=BR); d.text((x + w, y), 'ORGANIZADA', font=f, fill=VJ); [estrela(d, 240 + k * 20, 13, 7, BR) for k in (-1, 0, 1)]; return im
cel('jogo_nome', 480, 86, anuncio_nome); cel('jogo_monte', 480, 86, anuncio('MONTE A SUA', 'TORCIDA')); cel('jogo_arq', 480, 86, anuncio('A ARQUIBANCADA', 'É SUA', (186, 28, 26, 255), BR, (17, 17, 19, 255)))
cel('jogo_presid', 480, 86, anuncio('DE TORCEDOR', 'A PRESIDENTE', (240, 238, 232, 255), (20, 20, 22, 255), VJ)); cel('jogo_canta', 480, 86, anuncio('BATERIA, FAIXA', 'E CARAVANA')); cel('jogo_agora', 480, 86, anuncio('JOGUE AGORA', None, (186, 28, 26, 255), BR, (17, 17, 19, 255)))
texto('jogo_curto', 'TORCIDA ORGANIZADA', 330, 33, BR, PJ, 'n', .10)
def selo_jogo():
    im, d = nova(96, 96, PJ); d.ellipse((3 * S, 3 * S, 93 * S, 93 * S), outline=VJ, width=5 * S); [estrela(d, 48 + k * 16, 24, 7, BR) for k in (-1, 0, 1)]; escreve(d, 'TO', 20 * S, 36 * S, 76 * S, 74 * S, BR); return im
cel('jogo_estrela', 96, 96, selo_jogo)
def rede():                                                 # 1 m de rede: a malha de 12 cm, sobre fundo vazado
    im, d = nova(128, 128, (240, 240, 238, 0)); n = 7
    for k in range(n + 1): v = k * 128 * S / n; d.line((v, 0, v, 128 * S), fill=(240, 240, 238, 255), width=int(2.6 * S)); d.line((0, v, 128 * S, v), fill=(240, 240, 238, 255), width=int(2.6 * S))
    return im
cel('rede', 128, 128, rede)
def tela_l():                                               # a tela de losango do alambrado
    im, d = nova(128, 128, (170, 176, 180, 0)); n = 9
    for k in range(-n, n + 1): v = k * 128 * S / n; d.line((v, 0, v + 128 * S, 128 * S), fill=(172, 178, 182, 255), width=int(2.4 * S)); d.line((v + 128 * S, 0, v, 128 * S), fill=(172, 178, 182, 255), width=int(2.4 * S))
    return im
cel('tela_l', 128, 128, tela_l)
def subst():
    im, d = nova(112, 64, PT); escreve(d, '10', 6 * S, 8 * S, 52 * S, 56 * S, (240, 50, 40, 255)); escreve(d, '18', 60 * S, 8 * S, 106 * S, 56 * S, (70, 220, 90, 255)); return im
cel('subst', 112, 64, subst)
def placar():
    im, d = nova(256, 96, (10, 10, 11, 255)); o = (255, 176, 46, 255); escreve(d, 'CASA', 8 * S, 8 * S, 84 * S, 28 * S, BR); escreve(d, 'VISITANTE', 172 * S, 8 * S, 248 * S, 28 * S, BR); escreve(d, '0', 22 * S, 34 * S, 72 * S, 90 * S, o); escreve(d, '0', 186 * S, 34 * S, 236 * S, 90 * S, o); escreve(d, '12:00', 92 * S, 42 * S, 164 * S, 68 * S, (110, 226, 120, 255)); escreve(d, '1º TEMPO', 96 * S, 74 * S, 160 * S, 88 * S, BR); return im
cel('placar', 256, 96, placar)

# ---- a calçada, a parede e a praia (28/12/2026) ----
texto('linha', '101  CENTRO', 256, 52, BR, None); texto('rua1', 'RUA DAS PALMEIRAS', 256, 60, BR, None); texto('rua2', 'RUA DO CAMPO', 256, 60, BR, None); texto('elas', 'ELAS', 112, 44, BR, None); texto('eles', 'ELES', 112, 44, BR, None)
def poster():
    im, d = nova(184, 292, PJ); d.rectangle((0, 214 * S, 184 * S, 292 * S), fill=VJ); [estrela(d, 92 + k * 34, 34, 13, BR) for k in (-1, 0, 1)]; escreve(d, 'TORCIDA', 14 * S, 62 * S, 170 * S, 104 * S, BR); escreve(d, 'ORGANIZADA', 14 * S, 108 * S, 170 * S, 142 * S, VJ); escreve(d, 'A RUA É NOSSA', 14 * S, 160 * S, 170 * S, 196 * S, BR, 'e'); escreve(d, 'JOGUE AGORA', 14 * S, 228 * S, 170 * S, 278 * S, BR); return im
cel('poster', 184, 292, poster)
def posto5():
    im, d = nova(124, 168, (214, 84, 58, 255)); d.rectangle((6 * S, 6 * S, 118 * S, 162 * S), outline=BR, width=3 * S); escreve(d, 'POSTO', 16 * S, 16 * S, 108 * S, 46 * S, BR); escreve(d, '5', 24 * S, 52 * S, 100 * S, 154 * S, BR); return im
cel('posto5', 124, 168, posto5)
def azulejo():                                              # quatro azulejos de flor azul, sem desenho de ninguém
    im, d = nova(96, 120, (236, 238, 236, 255)); az = (44, 92, 150, 255); cl = (120, 160, 200, 255)
    for i in range(2):
        for j in range(2):
            x, y = (24 + 48 * i) * S, (30 + 60 * j) * S; [d.ellipse((x + 15 * S * math.cos(k * math.pi / 2) - 7 * S, y + 15 * S * math.sin(k * math.pi / 2) - 7 * S, x + 15 * S * math.cos(k * math.pi / 2) + 7 * S, y + 15 * S * math.sin(k * math.pi / 2) + 7 * S), fill=az) for k in range(4)]; d.ellipse((x - 6 * S, y - 6 * S, x + 6 * S, y + 6 * S), fill=cl); [d.arc((x + a * 24 * S - 12 * S, y + b * 30 * S - 12 * S, x + a * 24 * S + 12 * S, y + b * 30 * S + 12 * S), 0, 360, fill=cl, width=3 * S) for a in (-1, 1) for b in (-1, 1)]
    [d.line(q, fill=(196, 200, 200, 255), width=S) for q in ((48 * S, 0, 48 * S, 120 * S), (0, 60 * S, 96 * S, 60 * S))]; return im
cel('azulejo', 96, 120, azulejo)
def mate():
    im, d = nova(224, 108, (176, 60, 34, 255)); d.polygon([(0, 108 * S), (0, 84 * S)] + [(x * S, (84 + 7 * math.sin(x / 14)) * S) for x in range(0, 225, 4)] + [(224 * S, 108 * S)], fill=(238, 176, 52, 255)); escreve(d, 'MATE E LIMÃO', 10 * S, 10 * S, 214 * S, 50 * S, (250, 236, 200, 255)); escreve(d, 'GELADO NA AREIA', 26 * S, 54 * S, 198 * S, 76 * S, (250, 236, 200, 255), 'e'); return im
cel('mate', 224, 108, mate)

def pacote():
    ordem = sorted(celulas, key=lambda c: (-c[2], -c[1])); folha = Image.new('RGBA', (N, N * 2), (128, 128, 128, 0)); mapa = {}; x = y = 8; alt = 0; g = 8
    for nome, w, h, fn in ordem:
        if x + w + g > N: x = 8; y += alt + g; alt = 0
        assert y + h + g < N * 2, 'a folha encheu em ' + nome
        im = fn().resize((w, h), Image.LANCZOS)
        # (a borda se estende 3 px pra fora: o mipmap não puxa a cor do vizinho)
        for k in (3, 2, 1): folha.paste(im.resize((w + 2 * k, h + 2 * k)), (x - k, y - k))
        folha.paste(im, (x, y)); mapa[nome] = (x, y, w, h); x += w + g; alt = max(alt, h)
    H = 512
    while H < y + alt + g: H = H * 2 if H < 2048 else H + 256   # (potência de dois até 2048; daí em diante cresce de 256 em 256)
    print('altura usada', y + alt, 'de', H, '|', len(ordem), 'células')
    return folha.crop((0, 0, N, H)), {n: [round(q, 5) for q in (x / N, 1 - (y + h) / H, (x + w) / N, 1 - y / H)] for n, (x, y, w, h) in mapa.items()}
if __name__ == '__main__':
    random.seed(7); folha, mapa = pacote()
    d = RAIZ / 'cenario3d' / 'img' / 'texturas'; d.mkdir(parents=True, exist_ok=True)
    folha.save(d / 'pecas.webp', 'WEBP', quality=88, method=6, exact=True)
    (Path(__file__).parent / 'letreiros.json').write_text(json.dumps(mapa, separators=(',', ':'), ensure_ascii=False))

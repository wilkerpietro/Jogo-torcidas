"""
O DESGASTE DAS PEÇAS (28/12/2026):  python3 ferramentas/modelos/desgaste.py

Seis texturas pequenas (512 px), feitas aqui e divididas por todas as peças, em cenario3d/img/texturas/pecas/. A cor da peça multiplica a textura (por isso
são claras, quase neutras); só a `ferro` já traz a cor. Que material usa qual, e quantos metros cada uma cobre: TEXTURAS, no materiais.py. A cor média de
cada uma sai em desgaste.json, pra peça continuar com a cor que tinha.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI); PASTA = os.path.join(AQUI, '..', '..', 'cenario3d', 'img', 'texturas', 'pecas'); os.makedirs(PASTA, exist_ok=True); N = 512
def ruido(corta, passa=0, seed=0, estica=(1, 1), N=N):
    """o ruído que emenda, entre `passa` e `corta` voltas; `estica`: (ao longo, atravessado)"""
    r = np.random.default_rng(seed); f = np.fft.rfft2(r.standard_normal((N, N))); y = np.fft.fftfreq(N)[:, None] * N / estica[1]; x = np.fft.rfftfreq(N)[None] * N / estica[0]; d = np.hypot(x, y); f *= np.exp(-(d / corta) ** 2) * (1 - np.exp(-(d / passa) ** 2) if passa else 1) / np.maximum(d, 1) ** .7; n = np.fft.irfft2(f, (N, N)); return (n - n.mean()) / n.std()
def suave(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mistura(a, b, k): k = k[..., None]; return a * (1 - k) + np.array(b) * k if not isinstance(b, np.ndarray) or b.ndim == 1 else a * (1 - k) + b * k
def cinza(v, tom=(1, 1, 1)): return np.stack([v * t for t in tom], 2)
def riscos(n, comp, seed, larg=1):
    """riscos finos, dando a volta na beira"""
    r = np.random.default_rng(seed); im = Image.new('L', (N * 2, N * 2)); d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y = r.random(2) * N * 2; a = r.normal(0, .5) + (math.pi / 2 if r.random() < .3 else 0); L = r.uniform(*comp) * 2; v = int(r.uniform(90, 255))
        for ox in (0, -N * 2, N * 2):
            for oy in (0, -N * 2, N * 2): d.line((x + ox, y + oy, x + ox + math.cos(a) * L, y + oy + math.sin(a) * L), fill=v, width=larg)
    return np.asarray(im.resize((N, N), Image.LANCZOS), np.float32) / 255
medias = {}
def grava(nome, a, q=74):
    a = np.clip(a, 0, 1); im = Image.fromarray((a * 255 + .5).astype(np.uint8)); f = os.path.join(PASTA, nome + '.webp'); im.save(f, 'WEBP', quality=q, method=6); l = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); medias[nome] = [round(float(v), 4) for v in l.mean(axis=(0, 1))]; print('%-10s %3d KB  média %s' % (nome, os.path.getsize(f) // 1024, medias[nome]))
fino = ruido(230, 60, 1); largo = ruido(7, 0, 2); medio = ruido(28, 4, 3)
# A TINTA: a mancha do sol, o encardido, o risco, e a lasca que mostra o ferro com a beira clara
v = .90 + .020 * largo + .014 * medio + .012 * fino; n = ruido(60, 9, 4) + .55 * ruido(200, 50, 5) + .35 * largo; lasca = suave(2.35, 2.55, n); beira = suave(2.14, 2.32, n) * (1 - lasca); a = cinza(v, (1, .995, .98)); a = mistura(a, [1, .99, .97], beira * .65); a = mistura(a, cinza(.36 + .05 * fino, (1.12, .80, .62)), lasca * .92); a = a * (1 - .20 * riscos(110, (8, 60), 6)[..., None]); esc = suave(.9, 2.4, ruido(26, 3, 7, (.35, 2.2))); a = a * (1 - .13 * esc[..., None] * np.array([.7, .9, 1.1])); grava('tinta', a)
# A GALVANIZADA: a flor do zinco, o pingo de ferrugem
r = np.random.default_rng(8); P = r.random((900, 2)) * N; T = r.normal(0, 1, 900); Y, X = np.mgrid[0:N, 0:N]; ok = np.full((N, N), 1e9); q = np.zeros((N, N))
for (px, py), t in zip(P, T): dx = np.abs(X - px); dy = np.abs(Y - py); d = np.minimum(dx, N - dx) ** 2 + np.minimum(dy, N - dy) ** 2; m = d < ok; ok[m] = d[m]; q[m] = t
v = .86 + .026 * q + .025 * largo + .014 * fino; n = ruido(46, 6, 9) + .5 * ruido(180, 40, 10) + .5 * ruido(5, 0, 11); fe = suave(1.75, 2.6, n); a = cinza(v, (.99, 1, 1.01)); a = mistura(a, cinza(.52 + .07 * fino, (1.12, .74, .50)), fe * .85); a = a * (1 - .10 * riscos(80, (10, 70), 12)[..., None]); grava('galva', a)
# O FERRO PINTADO DE PRETO, com a cor dele: a ferrugem que levanta
v = .175 + .012 * medio + .010 * fino; n = ruido(40, 5, 13) + .55 * ruido(190, 40, 14) + .4 * largo; fe = suave(1.25, 2.3, n); a = mistura(cinza(v, (1, 1.01, 1.03)), cinza(.36 + .06 * fino + .03 * medio, (1.22, .76, .50)), fe * .9); grava('ferro', a)
# A MADEIRA: o veio ao longo de x, o nó, a rachadura, o cinza do tempo
y = Y / N * 2 * math.pi; onda = .55 * ruido(5, 0, 15, (.5, 1)) + .16 * ruido(20, 3, 16, (.25, 1)); veio = .5 + .5 * np.sin(y * 17 + onda * 5.5); v = .82 - .16 * veio ** 2.2 + .045 * ruido(200, 20, 17, (.06, 1)) + .035 * ruido(8, 0, 18, (.3, 1)); rach = suave(2.15, 2.7, ruido(120, 14, 19, (.035, 1))); a = cinza(v, (1.04, .99, .92)); a = mistura(a, [.30, .24, .19], rach * .8); tempo = suave(.2, 1.9, ruido(9, 0, 20, (.4, 1))); a = mistura(a, cinza(v * .98, (.93, .95, .97)), tempo * .7); grava('madeira', a, 78)
# O CONCRETO: a mancha de umidade, o poro, o escorrido
v = .84 + .045 * largo + .030 * medio + .022 * fino; poro = suave(2.4, 3.0, ruido(150, 40, 21)); esc = suave(.7, 2.2, ruido(22, 3, 22, (2.4, .3))); a = cinza(v, (1.0, .985, .955)); a = a * (1 - .42 * poro[..., None]) * (1 - .17 * esc[..., None] * np.array([.9, 1, 1.05])); limo = suave(1.2, 2.6, ruido(18, 2, 23) + .3 * fino); a = mistura(a, a * np.array([.80, .84, .70]), limo * .7); grava('concreto', a)
# A LONA: a trama, a dobra, a poeira
trama = .5 + .25 * (np.sin(X * 2 * math.pi * 64 / N) * np.sin(Y * 2 * math.pi * 64 / N)); dobra = ruido(9, 1, 24, (.5, 1.6)); v = .89 + .030 * trama + .022 * dobra + .012 * largo + .010 * fino; po = suave(1.1, 2.8, ruido(16, 0, 25) + .35 * fino); a = cinza(v); a = mistura(a, a * np.array([.92, .87, .79]), po * .45); grava('lona', a, 70)
json.dump(medias, open(os.path.join(AQUI, 'desgaste.json'), 'w'), separators=(',', ':'))

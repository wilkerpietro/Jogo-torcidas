"""
AS TEXTURAS DO GRAMADO (28/12/2026), feitas aqui, sem foto nenhuma:  python3 ferramentas/modelos/gramado.py

Saem em cenario3d/img/texturas/gramado/ e quem usa é o cenario3d/js/gramado3d.js.
  grama, rala, terra, sintetica   o chão que se repete sem costura; a `grama` só tem detalhe miúdo (menos de 40 cm) e cor quase neutra: o verde, as faixas e as
                                  manchas largas são do gramado3d.js, por isso a repetição não aparece
  cal                             a linha: 8 m de comprido, a beira irregular e a grama furando o branco (transparente em volta)
  falhas_comum, falhas_castigado  a camada do desgaste do campo inteiro (105 × 68 m), transparente onde a grama está boa
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw
PASTA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'cenario3d', 'img', 'texturas', 'gramado'); os.makedirs(PASTA, exist_ok=True)
R = np.random.default_rng(28)

def ruido(h, w, corta, passa=0, seed=0):
    """o ruído que emenda: só as ondas entre `passa` e `corta` voltas na imagem; média 0, desvio 1"""
    r = np.random.default_rng(seed); f = np.fft.rfft2(r.standard_normal((h, w))); y = np.fft.fftfreq(h)[:, None] * h; x = np.fft.rfftfreq(w)[None] * w; d = np.hypot(x * (h / w if w > h else 1), y)
    f *= np.exp(-(d / corta) ** 2) * (1 - np.exp(-(d / passa) ** 2) if passa else 1) * (1 / np.maximum(d, 1) ** .6); n = np.fft.irfft2(f, (h, w)); return (n - n.mean()) / n.std()
def suave(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def folhas(N, metros, n, comp, larg, cores, fundo, seed, tomba=.0):
    """as folhas desenhadas uma a uma, dando a volta na beira"""
    r = np.random.default_rng(seed); K = 2; im = Image.new('RGB', (N * K, N * K), fundo); d = ImageDraw.Draw(im); px = N * K / metros
    for i in range(n):
        x, y = r.random(2) * N * K; a = r.random() * 2 * math.pi; L = r.uniform(*comp) * px; w = max(1, r.uniform(*larg) * px); luz = .74 + .5 * (i / n) * r.uniform(.6, 1.1); c = tuple(int(min(255, v * luz)) for v in cores[r.integers(len(cores))]); dx, dy = math.cos(a) * L, math.sin(a) * L; q = [(-dy / L * w / 2, dx / L * w / 2), (dy / L * w / 2, -dx / L * w / 2), (dx, dy)]
        for ox in (0, -N * K, N * K):
            for oy in (0, -N * K, N * K):
                if -L < x + ox < N * K + L and -L < y + oy < N * K + L: d.polygon([(x + ox + u, y + oy + v) for u, v in q], fill=c)
    return np.asarray(im.resize((N, N), Image.LANCZOS), dtype=np.float32) / 255
def grava(nome, a, q=78):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); f = os.path.join(PASTA, nome + '.webp'); im.save(f, 'WEBP', quality=q, method=6, **({'exact': True} if a.shape[2] == 4 else {})); print('%-18s %s  %d KB' % (nome, im.size, os.path.getsize(f) // 1024))
def aplaina(a, corta):
    """tira o que é mais largo que o detalhe (a mancha que denunciaria a repetição)"""
    h, w = a.shape[:2]; y = np.fft.fftfreq(h)[:, None] * h; x = np.fft.rfftfreq(w)[None] * w; g = np.exp(-(np.hypot(x, y) / corta) ** 2)
    for c in range(3): f = np.fft.rfft2(a[..., c]); m = f[0, 0]; b = np.fft.irfft2(f * g, (h, w)); a[..., c] = a[..., c] - b + b.mean()
    return a

N = 768
# A GRAMA: 4 m; quase neutra (o verde vem de fora), clara, pra multiplicar
g = folhas(N, 4.0, 52000, (.05, .11), (.006, .012), [(196, 232, 168), (210, 240, 176), (180, 224, 164), (222, 236, 170)], (118, 150, 104), 1); g = aplaina(g, 10); m = g.mean(axis=(0, 1)); g = (g / m - 1) * .62 + 1; g = np.clip(g * np.array([.80, .84, .78]), 0, 1); grava('grama', g, 74)
# A RALA: 12 m; a grama curta e a terra aparecendo em manchas
t0 = np.stack([.52 + .05 * ruido(N, N, 200, 12, 3) + .03 * ruido(N, N, 14, 0, 4)] * 3, 2) * np.array([1.12, .90, .64]); v = folhas(N, 12.0, 60000, (.07, .13), (.014, .024), [(104, 142, 66), (122, 150, 72), (92, 130, 60), (146, 148, 78)], (84, 108, 54), 5); k = suave(-.15, .95, ruido(N, N, 42, 9, 6) + .55 * ruido(N, N, 200, 40, 7))[..., None]; grava('rala', v * (1 - k * .78) + t0 * k * .78, 74)
# A TERRA BATIDA: 12 m; o pó, a trilha e a pedrinha
b = .50 + .022 * ruido(N, N, 46, 10, 8) + .035 * ruido(N, N, 240, 30, 9); p = suave(2.35, 2.9, ruido(N, N, 170, 60, 10)); t = np.stack([b * 1.16, b * .88, b * .62], 2); t = t * (1 - p[..., None] * .5) + p[..., None] * .5 * np.array([.70, .62, .50]); s = suave(1.1, 2.2, ruido(N, N, 70, 20, 11))[..., None]; grava('terra', t * (1 - .12 * s), 76)
# A SINTÉTICA: 3 m; o fio curto e igual, a emenda do rolo não entra (é do desenho de quem usa), o grão de borracha
v = folhas(N, 3.0, 60000, (.03, .05), (.005, .008), [(58, 136, 66), (66, 146, 70), (50, 126, 62)], (34, 84, 42), 12); v = aplaina(v, 8); p = suave(2.3, 2.8, ruido(N, N, 260, 120, 13))[..., None]; grava('sintetica', v * (1 - p * .55), 74)
# A CAL: 8 m × a largura da linha (com 40% de folga vazia em volta); a beira come e avança, a grama fura
W, H = 2048, 64; y = (np.arange(H) + .5) / H * 2 - 1; bei = lambda s: .70 + .05 * ruido(1, W, 26, 0, s)[0] + .045 * ruido(1, W, 420, 60, s + 1)[0]
a = np.minimum(suave(0, .16, bei(20)[None] - y[:, None]), suave(0, .16, bei(22)[None] + y[:, None])); f = ruido(H, W, 380, 40, 24); fraco = ruido(1, W, 9, 0, 25)[0][None]; a = a * (.97 - .62 * suave(1.05 - .30 * fraco, 2.0 - .30 * fraco, f)); br = .95 + .035 * ruido(H, W, 300, 20, 26); grava('cal', np.stack([br, br, br * .985, a], 2), 82)

# AS FALHAS: 105 × 68 m, 12 px por metro; x ao longo, y atravessado (y = 0 no alto da imagem é o lado dos bancos)
P = 12; W, H = 105 * P, 68 * P; X, Y = np.meshgrid((np.arange(W) + .5) / P - 52.5, (np.arange(H) + .5) / P - 34); fino = ruido(H, W, 300, 40, 30); medio = ruido(H, W, 60, 8, 31); largo = ruido(H, W, 14, 0, 32); el = lambda cx, cy, rx, ry: np.exp(-(((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2)); faixa = lambda c, l: np.exp(-((np.abs(Y) - c) / l) ** 2)
def desgaste(nome, terra, seca):
    """onde o jogo pisa mais; `terra` e `seca`: quanto a grama some e quanto amarela (0 a 1)"""
    gol = sum(1.25 * el(s * 50.3, 0, 2.6, 5.2) + .80 * el(s * 47.2, 0, 3.0, 7.5) + .75 * el(s * 41.5, 0, 1.5, 1.6) for s in (-1, 1)); meio = 1.0 * el(0, 0, 2.6, 2.8) + .45 * el(0, 0, 9, 7); banco = sum(1.10 * el(s * 12, -33.2, 8.0, 1.3) for s in (-1, 1)) + .35 * faixa(33.6, .55); canto = sum(.6 * el(s * 52, t * 33.6, 1.8, 1.4) for s in (-1, 1) for t in (-1, 1)); solta = .34 * suave(1.35, 2.6, largo + .35 * medio)
    m = (gol + meio + banco + canto + solta) * terra + .13 * medio + .10 * fino - .02; T_ = suave(.46, .78, m); D = suave(.18, .72, m + .15 * largo * seca) * seca; D = np.maximum(D, seca * .62 * suave(.75, 2.1, largo + .30 * medio)); al = np.maximum(T_ * .93, D * .60)
    cT = np.stack([.520 + .030 * fino + .02 * medio, .425 + .026 * fino + .016 * medio, .280 + .02 * fino], 2); cD = np.stack([.610 + .035 * fino, .585 + .032 * fino, .300 + .02 * fino], 2); k = np.clip(T_ / np.maximum(al, 1e-3), 0, 1)[..., None]; grava(nome, np.dstack([cT * k + cD * (1 - k), al * suave(.04, .14, al)]), 80)
desgaste('falhas_comum', .50, .45); desgaste('falhas_castigado', 1.12, 1.0)

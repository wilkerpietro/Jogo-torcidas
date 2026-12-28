#!/usr/bin/env python3
"""AS TEXTURAS DAS CASAS: a cor e o relevo de cada superfície, prontos pro motor (materiais.mjs).

  python3 ferramentas/estadios/casas/texturas/gerar.py PASTA_DAS_FONTES

As fotos vêm do ambientCG (CC0; PASTA_DAS_FONTES/<material>/Color.jpg e NormalGL.jpg, de "_1K-JPG.zip") e das que já estão em
ferramentas/blender/texturas_cc0; o resto (azulejo, pastilha, bloco, telha de amianto, ripado...) é desenhado aqui, por conta.
A cor sai "neutra": cada canal dividido pela média dele, metade da escala, pra a tinta da casa (a cor no vértice) dar a cor
média e a textura só a variação — o rejunte continua mais claro que o tijolo em qualquer cor. 512 px por textura; o
tamanho em metros de cada uma está em materiais.mjs."""
import sys, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
AQUI = Path(__file__).resolve().parent; CC0 = AQUI.parents[2] / 'blender' / 'texturas_cc0'
FONTES = Path(sys.argv[1]) if len(sys.argv) > 1 else CC0
MEDIAS = {}   # (a cor média de cada textura, sRGB: a cor de fábrica do material)
N = 512; RNG = np.random.default_rng(7)
lin = lambda a: np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
srgb = lambda a: np.where(a <= 0.0031308, a * 12.92, 1.055 * np.clip(a, 0, None) ** (1 / 2.4) - 0.055)

def neutra(img, forca=1.0):
    a = lin(np.asarray(img.convert('RGB').resize((N, N), Image.LANCZOS), np.float32) / 255); m = a.mean(axis=(0, 1)); neutra.media = m
    r = a / np.maximum(m, 1e-4); r = 1 + (r - 1) * forca
    return Image.fromarray((srgb(np.clip(r * 0.5, 0, 1)) * 255).round().astype(np.uint8))

def hexa(m): return '#%02x%02x%02x' % tuple(int(round(float(x) * 255)) for x in srgb(np.clip(m, 0, 1)))
def gravar(nome, cor, rel=None, media=None):
    MEDIAS[nome] = hexa(media if media is not None else neutra.media)
    cor.save(AQUI / (nome + '_cor.jpg'), quality=88)
    if rel is not None: rel.convert('RGB').resize((N, N), Image.LANCZOS).save(AQUI / (nome + '_rel.jpg'), quality=90)

def da_foto(nome, mat, forca=1.0, relevo=True):
    d = FONTES / mat if (FONTES / mat / 'Color.jpg').exists() else CC0 / mat
    gravar(nome, neutra(Image.open(d / 'Color.jpg'), forca), Image.open(d / 'NormalGL.jpg') if relevo and (d / 'NormalGL.jpg').exists() else None)

# ---- o que é desenhado: a altura (0 a 1) vira o relevo; a cor é a altura mais a variação de cada peça ----
def ruido(cel, sem=0):
    g = np.random.default_rng(sem).random((cel, cel)); im = Image.fromarray((g * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC); return np.asarray(im, np.float32) / 255
def ruido_fractal(sem=0, oitavas=(4, 8, 16, 32, 64, 128)):
    r = np.zeros((N, N), np.float32); p = 1.0; t = 0
    for i, o in enumerate(oitavas): r += ruido(o, sem + i) * p; t += p; p *= 0.55
    return r / t
def relevo_de(h, forca):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * N / 2 * forca; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * N / 2 * forca
    n = np.stack([-gx, gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return Image.fromarray(((n * 0.5 + 0.5) * 255).round().astype(np.uint8))
def desenhada(nome, cor, h, forca, claro=0.62):
    a = np.clip(cor, 0, None); m = a.mean(axis=(0, 1)); a = a / m; gravar(nome, Image.fromarray((srgb(np.clip(a * 0.5, 0, 1)) * 255).round().astype(np.uint8)), relevo_de(h, forca), m / max(m.max(), 1e-6) * claro)
Y, X = np.meshgrid((np.arange(N) + 0.5) / N, (np.arange(N) + 0.5) / N, indexing='ij'); Y = 1 - Y    # (Y pra cima)

def pecas(nx, ny, junta, deslocar=0.0, varia=0.08, sem=1, linhas_junta=None):
    """a grade de peças: devolve (dentro 0/1 com a beira arredondada, o tom de cada peça)"""
    ly = Y * ny; iy = np.floor(ly).astype(int); lx = X * nx + (iy % 2) * deslocar; ix = np.floor(lx).astype(int)
    fx, fy = lx - ix, ly - iy; jx, jy = junta * nx, (linhas_junta if linhas_junta is not None else junta) * ny
    d = np.minimum(np.minimum(fx, 1 - fx) / max(jx, 1e-6), np.minimum(fy, 1 - fy) / max(jy, 1e-6)); m = np.clip((d - 0.5) * 2, 0, 1)
    t = np.random.default_rng(sem).normal(1, varia, (ny + 1, nx + 2)); tom = t[iy % ny, ix % nx]
    return m, tom

# as da foto (CC0)
da_foto('reboco', 'Plaster002', 0.6); da_foto('descascado', 'PaintedPlaster016'); da_foto('tijolo', 'Bricks101')
da_foto('concreto', 'Concrete034', 0.8); da_foto('concreto_placas', 'Concrete031'); da_foto('laje', 'Concrete042A', 1.2)
da_foto('telha_colonial', 'RoofingTiles014A', 1.2); da_foto('telha_envelhecida', 'RoofingTiles014B', 1.1); da_foto('telha_romana', 'RoofingTiles012A', 1.4); da_foto('telha_esmaltada', 'RoofingTiles013A', 0.6); da_foto('shingle', 'RoofingTiles001')
da_foto('metal', 'CorrugatedSteel005', 0.7); da_foto('madeira_lambri', 'WoodSiding008', 0.7); da_foto('madeira_tabua', 'WoodSiding001', 0.6)
da_foto('pedra', 'Bricks112B', 0.9); da_foto('pedra_arrimo', 'Bricks089', 0.9); da_foto('pedra_irregular', 'Bricks100', 0.8); da_foto('porcelanato', 'Tiles143', 0.6)
# as desenhadas
for nome, nx, ny, junta, varia, desl, forca in (('azulejo', 8, 8, 0.003, 0.03, 0, 1.2), ('ceramica10', 10, 10, 0.004, 0.07, 0, 1.0), ('pastilha', 20, 20, 0.0035, 0.06, 0, 0.8), ('porcelanato60', 4, 4, 0.0016, 0.02, 0, 0.6), ('acm', 2, 2, 0.003, 0.012, 0, 0.8)):
    m, tom = pecas(nx, ny, junta, desl, varia, sem=nx); base = ruido_fractal(nx) * 0.06 + 0.97; c = np.where(m > 0.5, tom * base, 0.62)[..., None].repeat(3, -1); desenhada(nome, c, m * 0.012, forca)
m, tom = pecas(4, 8, 0.006, 0.5, 0.05, 3, 0.006); g = ruido_fractal(11); c = np.where(m > 0.5, tom * (0.8 + 0.4 * g), 0.95 + 0.1 * g); desenhada('bloco', c[..., None] * np.array([1, 0.98, 0.95]), m * 0.02 + ruido_fractal(12, (64, 128, 256)) * 0.006, 1.0)
# o tijolo baiano (a parede sem reboco): as fiadas grossas com a massa transbordando
m, tom = pecas(4, 6, 0.012, 0.5, 0.1, 5, 0.014); g = ruido_fractal(21); ris = 0.5 + 0.5 * np.sin(Y * 6 * 2 * math.pi * 6); c = np.where(m[..., None] > 0.45, (tom * (0.75 + 0.5 * g))[..., None] * np.array([1.25, 0.72, 0.5]), (0.9 + 0.35 * g)[..., None] * np.array([0.95, 0.92, 0.88])); desenhada('baiano', c, m * 0.022 + ris * m * 0.006 + ruido_fractal(22, (32, 64, 128)) * 0.008, 1.0)
# a canjiquinha (o filete de pedra): fiadas finas de comprimento solto
h = np.zeros((N, N), np.float32); cc = np.zeros((N, N, 3), np.float32); y = 0; r = np.random.default_rng(9)
while y < N:
    dy = int(r.integers(9, 22)); x = -int(r.integers(0, 60))
    while x < N:
        dx = int(r.integers(40, 150)); t = r.normal(1, 0.16); al = r.random() * 0.5 + 0.5; x0, x1 = max(0, x), min(N, x + dx)
        if x1 > x0: h[y:y + dy - 1, x0:max(x0, x1 - 1)] = al; cc[y:y + dy, x0:x1] = t * (1 + (r.random(3) - 0.5) * 0.12); cc[y + dy - 1:y + dy, x0:x1] *= 0.35
        x += dx
    y += dy
desenhada('filete', cc * (0.85 + 0.3 * ruido_fractal(33))[..., None], h * 0.03 + ruido_fractal(34, (64, 128)) * 0.004, 1.0)
# a telha de amianto: as ondas (17,7 cm) no comprimento, a emenda a cada 1,1 m e o limo escorrido
on = 0.5 + 0.5 * np.cos(X * 10 * 2 * math.pi); g = ruido_fractal(41); limo = np.clip(ruido_fractal(42, (3, 6, 24)) * 1.6 - 0.6, 0, 1) * (0.4 + 0.6 * (1 - on)); em = (np.abs(((Y * 1.6) % 1) - 0.02) < 0.012).astype(np.float32)
c = (0.75 + 0.5 * g - 0.25 * limo - 0.3 * em) * (0.9 + 0.1 * on); desenhada('fibro', c[..., None] * np.array([1, 0.99, 0.96]), on * 0.022 + g * 0.0015, 1.0)
# a chapa ondulada fina (a porta de enrolar e a trapezoidal)
tr = np.clip(np.abs(((X * 8) % 1) - 0.5) * 4 - 0.6, 0, 1); g = ruido_fractal(51); desenhada('trapezoidal', (0.95 + 0.1 * g + 0.05 * tr)[..., None].repeat(3, -1), tr * 0.018, 1.0)
en = 0.5 + 0.5 * np.cos(Y * 14 * 2 * math.pi); desenhada('enrolar', (0.9 + 0.12 * en + 0.06 * g)[..., None].repeat(3, -1), en * 0.012, 1.0)
# o ripado de madeira em pé: a ripa de 4 cm e o vão de 2
ri = (((X * 16) % 1) < 0.68).astype(np.float32); veio = ruido_fractal(61, (2, 64)) * 0.4 + 0.8; t = np.random.default_rng(6).normal(1, 0.1, 16)[(np.floor(X * 16) % 16).astype(int)]
desenhada('ripado', np.where(ri[..., None] > 0, (veio * t)[..., None] * np.array([1.1, 0.95, 0.8]), 0.08), ri * 0.03, 1.0)
# o grafiato (a textura riscada na vertical), o granito e o mármore
g = ruido_fractal(71, (16, 32, 64, 128, 256)); risc = np.asarray(Image.fromarray((ruido(256, 72) * 255).astype(np.uint8)).resize((N, 40)).resize((N, N)), np.float32) / 255
desenhada('grafiato', (0.95 + 0.08 * g)[..., None].repeat(3, -1), np.asarray(Image.fromarray((risc * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)), np.float32) / 255 * 0.01, 1.0)
g = RNG.random((N, N)); s = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255; desenhada('granito', (0.55 + 1.0 * (s - 0.5) * 2 + 0.45)[..., None] * np.array([1.02, 1, 0.97]), s * 0.0008, 1.0)
v = ruido_fractal(81, (3, 6, 12, 24)); ve = np.exp(-np.abs(np.sin((X * 2 + Y + v * 2.2) * math.pi)) * 7) * ruido_fractal(83, (2, 6)); desenhada('marmore', (1.02 - 0.3 * ve + 0.04 * v)[..., None].repeat(3, -1), v * 0.0005, 1.0)
# a sujeira: alfa (o respingo no pé da parede, o escorrido de cima)
def alfa(nome, a, cor):
    a = a.copy(); a[0] = 0; a[-1] = 0 if nome == 'escorrido' else a[-1]                          # (a beira transparente: o decalque não marca linha)
    Image.fromarray(np.concatenate([np.full((*a.shape, 3), cor, np.uint8), (np.clip(a, 0, 1) * 255).astype(np.uint8)[..., None]], -1), 'RGBA').save(AQUI / (nome + '.png'), optimize=True)
W2 = 1024; yy, xx = np.meshgrid(1 - (np.arange(256) + 0.5) / 256, np.arange(W2) / W2, indexing='ij'); rr = np.random.default_rng(90)
f = np.zeros((256, W2)); k = np.convolve(rr.random(W2 + 60), np.ones(30) / 30, 'same')[30:30 + W2]; alt = 0.25 + 0.6 * (k - k.min()) / (np.ptp(k) + 1e-6); f = np.clip(1 - yy / alt[None, :], 0, 1) ** 1.5 * 0.55 + (rr.random((256, W2)) < 0.004) * 0.25 * (yy < 0.7); alfa('respingo', np.asarray(Image.fromarray((np.clip(f, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255, (78, 66, 52))
st = np.zeros((256, W2));
for _ in range(150): x = rr.integers(0, W2); wd = rr.integers(2, 14); L = rr.random() * 0.9 + 0.1; q = np.clip(1 - (1 - yy[:, :1]) / L, 0, 1) ** 0.8 * rr.random() * 0.45; st[:, x:min(W2, x + wd)] = np.maximum(st[:, x:min(W2, x + wd)], q)
alfa('escorrido', np.asarray(Image.fromarray((np.clip(st, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)), np.float32) / 255, (60, 58, 50))
import json; (AQUI / 'medias.json').write_text(json.dumps(MEDIAS, indent=0, sort_keys=True))
print(len(list(AQUI.glob('*_cor.jpg'))), 'texturas em', AQUI)

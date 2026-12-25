#!/usr/bin/env python3
"""AS TEXTURAS DA VEGETAÇÃO: os cartões de folhagem (com transparência) e as paredes de folha.

  python3 ferramentas/estadios/casas/texturas/verde.py PASTA_DAS_FONTES

As folhas são recortadas das fotos CC0 do ambientCG (os conjuntos LeafSet, Foliage e FlowerSet: PASTA/<conjunto>/Color.jpg e
Opacity.jpg) e montadas aqui em ramos: o cartão de folhas miúdas, de folha larga, a palma, o leque, a roseta da dracena, a moita,
a espada, as flores...; e, ladrilháveis, a cerca viva e a hera. Como nas outras (gerar.py), a cor sai neutra: a planta diz o
tom no vértice."""
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
AQUI = Path(__file__).resolve().parent; F = Path(sys.argv[1]); RNG = np.random.default_rng(31)
lin = lambda a: np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
srgb = lambda a: np.where(a <= 0.0031308, a * 12.92, 1.055 * np.clip(a, 0, None) ** (1 / 2.4) - 0.055)

LUM = np.array([.2126, .7152, .0722], np.float32)
def suave(c, m, q=.3):
    """a cor sem a média: quase só o claro e o escuro (q: quanto fica da diferença de tom entre as folhas)"""
    return (c / np.maximum(m, 1e-4)) * q + ((c @ LUM) / max(float(m @ LUM), 1e-4))[..., None] * (1 - q)
def recortes(nome, giro=0, minimo=900):
    """cada folha do conjunto, em RGBA, de pé (a ponta pra cima)"""
    c = Image.open(F / nome / 'Color.jpg').convert('RGB'); o = np.asarray(Image.open(F / nome / 'Opacity.jpg').convert('L').resize(c.size), np.uint8); lab, n = ndimage.label(ndimage.binary_closing(o > 110, iterations=2)); out = []
    for s in ndimage.find_objects(lab):
        i = lab[s]; h, w = i.shape
        if h * w < minimo: continue
        a = np.where(i == np.bincount(i.ravel()[i.ravel() > 0]).argmax(), o[s], 0).astype(np.uint8); im = Image.fromarray(np.dstack([np.asarray(c)[s], a]), 'RGBA')
        if giro: im = im.rotate(giro, expand=True, resample=Image.BICUBIC)
        out.append(im)
    return out
def tom(im, k):
    a = np.asarray(im, np.float32).copy(); a[..., :3] = np.clip(a[..., :3] * k, 0, 255); return Image.fromarray(a.astype(np.uint8), 'RGBA')
def por(base, folha, x, y, ang, alt, larg=1.0, k=1.0):
    """a folha com o pé em (x, y), apontando pra `ang` (graus; 90 = pra cima), com `alt` px de comprimento"""
    e = alt / folha.height; f = folha.resize((max(2, int(folha.width * e * larg)), max(2, int(alt))), Image.LANCZOS); f = tom(f, k) if k != 1 else f
    q = Image.new('RGBA', (f.width, f.height * 2), (0, 0, 0, 0)); q.paste(f, (0, 0)); q = q.rotate(ang - 90, expand=True, resample=Image.BICUBIC)   # (gira em volta do pé: o meio do quadro dobrado)
    base.alpha_composite(q, (int(x - q.width / 2), int(y - q.height / 2))) if 0 <= int(x - q.width / 2) and 0 <= int(y - q.height / 2) and int(x - q.width / 2) + q.width <= base.width and int(y - q.height / 2) + q.height <= base.height else base.paste(Image.alpha_composite(base.crop((int(x - q.width / 2), int(y - q.height / 2), int(x - q.width / 2) + q.width, int(y - q.height / 2) + q.height)), q), (int(x - q.width / 2), int(y - q.height / 2)))
def salvar(nome, im, lado=None):
    if lado: im = im.resize(lado, Image.LANCZOS)
    a = np.asarray(im, np.float32) / 255; al = a[..., 3]; c = lin(a[..., :3]); m = (c * al[..., None]).sum((0, 1)) / max(al.sum(), 1); r = np.clip(suave(c, m) * 0.5, 0, 1)
    # (a cor sangra pra fora da folha: a beira não fica preta no mipmap)
    pre = r * (al > 0.5)[..., None]; w = (al > 0.5).astype(np.float32); s = 1
    for _ in range(6): b = ndimage.uniform_filter(pre, (2 * s + 1, 2 * s + 1, 1)); bw = ndimage.uniform_filter(w, 2 * s + 1); falta = (w < 0.5) & (bw > 1e-4); pre[falta] = (b / np.maximum(bw, 1e-4)[..., None])[falta]; w = np.where(falta, 1, w); s *= 2
    out = np.dstack([srgb(pre), al]); Image.fromarray((np.clip(out, 0, 1) * 255).round().astype(np.uint8), 'RGBA').save(AQUI / (nome + '.webp'), quality=82, method=6); print(nome, im.size, 'cobre %.0f%%' % (al.mean() * 100))
N = 768; tela = lambda w=N, h=N: Image.new('RGBA', (w, h), (0, 0, 0, 0))
esc = lambda l: l[int(RNG.integers(len(l)))]
def moita_de(folhas, n, alt, dens=1.0, raio=0.40, galho=True, escuro=(0.55, 1.05)):
    """o ramo redondo: as folhas de fora pra dentro, as de trás escuras"""
    im = tela(); d = ImageDraw.Draw(im); c = N / 2
    if galho:
        for _ in range(9): a = RNG.random() * 2 * math.pi; r = N * raio * RNG.uniform(.5, .95); d.line([(c, c), (c + r * math.cos(a), c - r * math.sin(a))], fill=(88, 74, 52, 255), width=4)
    for i in range(n):
        t = i / n; r = N * raio * math.sqrt(RNG.random()) * (1 - 0.15 * t); a = RNG.random() * 2 * math.pi; x, y = c + r * math.cos(a), c - r * math.sin(a)
        por(im, esc(folhas), x, y, math.degrees(a) + RNG.uniform(-55, 55), alt * RNG.uniform(.75, 1.2), RNG.uniform(.75, 1.1), escuro[0] + (escuro[1] - escuro[0]) * t + RNG.uniform(-.06, .06))
    return im
buxo, hera, oval, coracao, rubra, conif, lanca = [recortes(x, g) for x, g in (('LeafSet002', 0), ('LeafSet017', 0), ('LeafSet022', 0), ('LeafSet023', 90), ('LeafSet015', 0), ('LeafSet019', 90), ('LeafSet013', 0))]
oval = [o for o in oval if o.height > o.width]; laminas = recortes('Foliage008', 90); capim = recortes('Foliage001', 0); flor = recortes('FlowerSet001', 0)
coracao = [tom(c, 1.0) for c in coracao]; rubra = [r for r in rubra if r.height > r.width * 1.1]
salvar('v_buxo', moita_de(buxo, 380, 84), (512, 512)); salvar('v_folhas', moita_de(oval, 460, 66), (512, 512)); salvar('v_miuda', moita_de(buxo, 820, 42), (512, 512)); salvar('v_coracao', moita_de(coracao, 230, 92), (512, 512)); salvar('v_rubra', moita_de(rubra, 260, 80, galho=False), (512, 512)); salvar('v_conifera', moita_de(conif, 70, 250, raio=.33), (512, 512))
# a palma (o rachis de pé, os folíolos dos dois lados), o leque, a roseta, a moita de lâminas, a espada
im = tela(384, 1024); d = ImageDraw.Draw(im); lf = lanca + laminas[:3]
for lado in (0, 1):
    for i in range(64): t = i / 63; y = 1000 - t * 930; comp = 175 * math.sin(math.pi * min(1, 0.18 + t * 0.86)) ** 0.7 + 25; por(im, esc(laminas), 192, y, 90 + (1 if lado else -1) * (62 - 34 * t + RNG.uniform(-7, 7)), comp, 1.15, RNG.uniform(.7, 1.05))
d.line([(192, 1018), (192, 60)], fill=(150, 160, 96, 255), width=7); salvar('v_palma', im, (256, 683))
im = tela()
for i in range(46): por(im, esc(laminas), N / 2, N * .62, -35 + 250 * i / 45, N * .40 * RNG.uniform(.9, 1.05), 1.7, RNG.uniform(.7, 1.05))
salvar('v_leque', im, (512, 512)); im = tela()
for i in range(70): a = RNG.uniform(-25, 205) if i % 5 else RNG.uniform(-60, 240); por(im, esc(laminas), N / 2 + RNG.uniform(-8, 8), N * .56 + RNG.uniform(-8, 8), a, N * RNG.uniform(.28, .42), 1.5, .55 + .5 * i / 70)
salvar('v_dracena', im, (512, 512)); im = tela()
for i in range(95): a = 90 + RNG.normal(0, 27); por(im, esc(capim), N / 2 + RNG.normal(0, N * .05), N * .97, a, N * RNG.uniform(.55, .88), 1.5, .5 + .55 * i / 95)
salvar('v_moita', im, (512, 512)); im = tela()
for i in range(20): por(im, esc(laminas), N / 2 + RNG.normal(0, N * .11), N * .98, 90 + RNG.normal(0, 8), N * RNG.uniform(.55, .92), 2.6, .6 + .45 * i / 20)
salvar('v_espada', im, (512, 512))
# a folha de bananeira (as nervuras deitadas e os rasgos), as flores soltas, os fios do salgueiro
h, w = 1024, 384; Y, X = np.meshgrid(np.arange(h) / h, (np.arange(w) + .5) / w * 2 - 1, indexing='ij'); larg = np.sin(np.pi * np.clip(1 - Y, 0, 1) ** .8) ** .55 * .93; ner = .5 + .5 * np.sin((Y * 1.0 + np.abs(X) * .12) * 2 * math.pi * 62); c = np.stack([.30 + .10 * ner, .46 + .13 * ner, .16 + .05 * ner], -1); c[np.abs(X) < .035] = (.62, .68, .40)
al = (np.abs(X) < larg).astype(np.float32); al[np.abs(X) < .03] = 1
for _ in range(17): s = 1 if RNG.random() < .5 else -1; y0 = RNG.uniform(.08, .9); f = RNG.uniform(.35, .95); al[(X * s > .06) & (np.abs(Y - y0 + (np.abs(X)) * .1) < .0035 + .006 * np.abs(X)) & (np.abs(X) > larg * (1 - f))] = 0
salvar('v_banana', Image.fromarray((np.dstack([c, al]) * 255).astype(np.uint8), 'RGBA'), (256, 683)); im = tela()
for i in range(120): r = N * .43 * math.sqrt(RNG.random()); a = RNG.random() * 6.283; f = esc(flor); por(im, f, N / 2 + r * math.cos(a), N / 2 + r * math.sin(a), RNG.uniform(0, 360), RNG.uniform(40, 62), 1, RNG.uniform(.8, 1.05))
salvar('v_flores', im, (512, 512)); im = tela(512, 1024)
for i in range(15):
    x = 40 + 432 * i / 14 + RNG.uniform(-14, 14); L = RNG.uniform(.45, .97) * 1000
    for k in range(int(L / 26)): por(im, esc(lanca), x + 12 * math.sin(k * .11 + i * 2), 14 + k * 26 + RNG.uniform(-5, 5), -90 + (1 if k % 2 else -1) * RNG.uniform(15, 48), RNG.uniform(50, 88), .7, RNG.uniform(.6, 1.1))
salvar('v_fios', im, (256, 512))
# as paredes de folha, ladrilháveis: a cerca viva e a hera (as camadas de baixo escuras; a altura vira o relevo)
def parede(nome, folhas, n, alt, lado=640):
    im = Image.new('RGBA', (lado, lado), (28, 36, 20, 255)); z = np.zeros((lado, lado), np.float32)
    for i in range(n):
        t = i / n; x, y = RNG.integers(0, lado, 2); f = esc(folhas); a = RNG.uniform(0, 360); al = alt * RNG.uniform(.75, 1.2); k = .42 + .68 * t + RNG.uniform(-.08, .08); cam = Image.new('RGBA', (lado * 3, lado * 3), (0, 0, 0, 0)); por(cam, f, lado + x, lado + y, a, al, RNG.uniform(.8, 1.1), k); A = np.asarray(cam, np.uint8); soma = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
        for i0 in range(3):
            for j0 in range(3):
                q = A[i0 * lado:(i0 + 1) * lado, j0 * lado:(j0 + 1) * lado]
                if q[..., 3].any(): soma.alpha_composite(Image.fromarray(q, 'RGBA'))
        im.alpha_composite(soma); m = np.asarray(soma)[..., 3] > 100; z[m] = t
    rgb = np.asarray(im.convert('RGB').resize((512, 512), Image.LANCZOS), np.float32) / 255; c = lin(rgb); c = suave(c, c.mean((0, 1))) * .5; Image.fromarray((srgb(np.clip(c, 0, 1)) * 255).round().astype(np.uint8)).save(AQUI / (nome + '_cor.jpg'), quality=86)
    zz = ndimage.zoom(ndimage.gaussian_filter(z, 1.5, mode='wrap'), 512 / lado, order=1)[:512, :512] * .035; gx = (np.roll(zz, -1, 1) - np.roll(zz, 1, 1)) * 256; gy = (np.roll(zz, -1, 0) - np.roll(zz, 1, 0)) * 256; q = np.stack([-gx, gy, np.ones_like(zz)], -1); q /= np.linalg.norm(q, axis=-1, keepdims=True); Image.fromarray(((q * .5 + .5) * 255).round().astype(np.uint8)).save(AQUI / (nome + '_rel.jpg'), quality=88); print(nome)
if len(sys.argv) > 2 and sys.argv[2] == 'cartoes': sys.exit()      # (só os cartões, sem as paredes de folha, que demoram)
parede('sebe', buxo, 900, 74); parede('hera', hera, 420, 84); parede('folhagem', oval, 480, 86)
# a casca (o tronco) e os anéis da palmeira
def neutra(img): a = lin(np.asarray(img.convert('RGB').resize((512, 512), Image.LANCZOS), np.float32) / 255); return Image.fromarray((srgb(np.clip(a / a.mean((0, 1)) * .5, 0, 1)) * 255).round().astype(np.uint8))
neutra(Image.open(F / 'Bark012' / 'Color.jpg')).save(AQUI / 'casca_cor.jpg', quality=86); Image.open(F / 'Bark012' / 'NormalGL.jpg').convert('RGB').resize((512, 512), Image.LANCZOS).save(AQUI / 'casca_rel.jpg', quality=88)
neutra(Image.open(F / 'Grass005' / 'Color.jpg')).save(AQUI / 'grama_cor.jpg', quality=86); Image.open(F / 'Grass005' / 'NormalGL.jpg').convert('RGB').resize((512, 512), Image.LANCZOS).save(AQUI / 'grama_rel.jpg', quality=88)

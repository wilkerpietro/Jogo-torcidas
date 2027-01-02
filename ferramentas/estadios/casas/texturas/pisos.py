#!/usr/bin/env python3
"""AS TEXTURAS DO CHÃO: o asfalto, os pisos da calçada, as tampas e a tinta gasta da rua.

  python3 ferramentas/estadios/casas/texturas/pisos.py PASTA_DAS_FONTES

Das fotos CC0 do ambientCG (PASTA/<material>/Color.jpg, NormalGL.jpg, Opacity.jpg) e umas desenhadas aqui (a pedrinha da calçada
portuguesa, o paver em espinha, o caquinho de cerâmica, o cimento riscado, o ladrilho hidráulico, o piso tátil, a tinta). Como nas outras (gerar.py):
a cor neutra, com a média tirada (o tom vem da ficha); nas de duas cores (o mato na junta, o caquinho) fica a cor delas, só a
claridade sai no meio (o tom da ficha é um cinza)."""
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree
AQUI = Path(__file__).resolve().parent; F = Path(sys.argv[1]); RNG = np.random.default_rng(77); N = 512; LUM = np.array([.2126, .7152, .0722], np.float32)
lin = lambda a: np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
srgb = lambda a: np.where(a <= 0.0031308, a * 12.92, 1.055 * np.clip(a, 0, None) ** (1 / 2.4) - 0.055)
def cor(nome, c, natural=False, contraste=1.0):
    c = np.asarray(c, np.float32); m = c.mean((0, 1)); c = c / max(float(m @ LUM), 1e-4) if natural else c / np.maximum(m, 1e-4)
    if contraste != 1: g = (c @ LUM)[..., None]; c = c / np.maximum(g, 1e-4) * np.clip(1 + (g - 1) * contraste, 0.05, None)
    Image.fromarray((srgb(np.clip(c * .5, 0, 1)) * 255).round().astype(np.uint8)).save(AQUI / (nome + '_cor.jpg'), quality=86)
def relevo(nome, z, forca):
    gx = (np.roll(z, -1, 1) - np.roll(z, 1, 1)) * forca; gy = (np.roll(z, -1, 0) - np.roll(z, 1, 0)) * forca; q = np.stack([-gx, gy, np.ones_like(z)], -1); q /= np.linalg.norm(q, axis=-1, keepdims=True); Image.fromarray(((q * .5 + .5) * 255).round().astype(np.uint8)).save(AQUI / (nome + '_rel.jpg'), quality=88)
def da_foto(nome, fonte, natural=False, contraste=1.0):
    im = Image.open(F / fonte / 'Color.jpg').convert('RGB').resize((N, N), Image.LANCZOS); cor(nome, lin(np.asarray(im, np.float32) / 255), natural, contraste); Image.open(F / fonte / 'NormalGL.jpg').convert('RGB').resize((N, N), Image.LANCZOS).save(AQUI / (nome + '_rel.jpg'), quality=88); print(nome)
for n, f, nat, k in (('p_sextavado', 'PavingStones075', 0, 1), ('p_ondulado', 'PavingStones071', 0, 1), ('p_placas', 'PavingStones038', 0, 1.3), ('p_osso', 'PavingStones135', 0, 1), ('p_placas_mato', 'PavingStones112', 1, 1), ('p_concregrama', 'PavingStones053', 1, 1), ('p_paralelo', 'PavingStones119', 0, 1), ('p_paralelo_mato', 'PavingStones138', 1, 1),
                     ('p_pedra', 'PavingStones054', 0, 1), ('p_seixo', 'PavingStones134', 1, 1), ('p_leque', 'PavingStones048', 0, .8), ('asfalto', 'Asphalt027C', 0, 1.1), ('asfalto_liso', 'Asphalt025C', 0, 1.2), ('cimento_velho', 'Asphalt031', 0, 1.1), ('brita', 'Gravel035', 0, 1), ('terra_batida', 'Gravel032', 0, 1.1)): da_foto(n, f, bool(nat), k)
# o ruído liso que ladrilha
def ruido(s): a = ndimage.gaussian_filter(RNG.random((N, N)).astype(np.float32), s, mode='wrap'); return (a - a.mean()) / (a.std() + 1e-6)
Y, X = np.meshgrid((np.arange(N) + .5) / N, (np.arange(N) + .5) / N, indexing='ij')
def cacos(n, sorte, quadrado=0.0):
    """a pedra mais perto de cada ponto (que ladrilha), a distância até a junta e o número dela"""
    g = (np.stack(np.meshgrid(np.arange(n), np.arange(n), indexing='ij'), -1).reshape(-1, 2) + .5 + RNG.uniform(-sorte, sorte, (n * n, 2))) / n; T = np.concatenate([g + (i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)]); q = np.tile(np.arange(n * n), 9); P = np.stack([Y, X], -1).reshape(-1, 2)
    if quadrado: ang = 0.0; d, i = cKDTree(T).query(P, k=2, p=1 + 3 * quadrado)
    else: d, i = cKDTree(T).query(P, k=2)
    return ((d[:, 1] - d[:, 0]) * n).reshape(N, N), q[i[:, 0]].reshape(N, N)
# a calçada portuguesa: a pedrinha de uns 7 cm, quase quadrada, cada uma de um tom, a junta de terra (1,5 m de lado)
j, k = cacos(21, .30, .5); tom = RNG.normal(1, .11, 21 * 21)[k]; topo = np.clip((j - .10) / .22, 0, 1); c = tom * (0.34 + 0.66 * topo) * (1 + .05 * ruido(1.2)) * (1 + .05 * ruido(26)); cor('portuguesa', np.repeat(c[..., None], 3, 2)); relevo('portuguesa', ndimage.gaussian_filter(topo * (1 + .25 * (RNG.random(21 * 21)[k] - .5)), 1.0, mode='wrap'), 2.2); print('portuguesa')
# o caquinho: o caco de cerâmica vermelho, com um amarelo e um preto aqui e ali, no cimento (1,2 m)
j, k = cacos(13, .48); q = RNG.random(13 * 13); paleta = np.array([[.36, .085, .05], [.42, .11, .065], [.30, .07, .045], [.62, .42, .17], [.05, .045, .045]]); esc = np.where(q < .42, 0, np.where(q < .66, 1, np.where(q < .84, 2, np.where(q < .94, 3, 4)))); m = np.clip((j - .10) / .10, 0, 1)[..., None]; c = paleta[esc][k] * (1 + .12 * (RNG.random(13 * 13)[k] - .5))[..., None] * m + np.array([.42, .40, .36]) * (1 - m); cor('caquinho', c * (1 + .05 * ruido(2))[..., None], True); relevo('caquinho', ndimage.gaussian_filter(m[..., 0], 1.2, mode='wrap'), 1.0); print('caquinho')
# o cimento riscado (o risco a cada 10 cm, a junta a cada 1,2 m)
base = lin(np.asarray(Image.open(F / 'Asphalt031' / 'Color.jpg').convert('RGB').resize((N, N), Image.LANCZOS), np.float32) / 255) @ LUM; base = base / base.mean(); ris = np.abs(((X * 12) % 1) - .5) * 2 > .88; jun = (np.minimum(X, 1 - X) < .006) | (np.minimum(Y, 1 - Y) < .006); z = 1 - ndimage.gaussian_filter((ris | jun).astype(np.float32), 1.2, mode='wrap'); cor('p_riscado', np.repeat((base ** .7 * (.55 + .45 * z) * (1 + .06 * ruido(40)))[..., None], 3, 2)); relevo('p_riscado', z, 2.4); print('p_riscado')
# o ladrilho hidráulico de 20 cm, com os quadradinhos em relevo (80 cm)
u, v = (X * 4) % 1, (Y * 4) % 1; jj = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)); su, sv = (u * 3) % 1, (v * 3) % 1; s = np.minimum(np.minimum(su, 1 - su), np.minimum(sv, 1 - sv)); z = np.clip((s - .10) / .08, 0, 1) * np.clip((jj - .02) / .02, 0, 1); t = RNG.normal(1, .05, (4, 4))[(Y * 4).astype(int), (X * 4).astype(int)]; cor('p_ladrilho', np.repeat((t * (.55 + .45 * z) * (1 + .05 * ruido(3)) * (1 + .06 * ruido(40)))[..., None], 3, 2)); relevo('p_ladrilho', ndimage.gaussian_filter(z, 1, mode='wrap'), 2.2); print('p_ladrilho')
# o paver de 10 × 20 em espinha (1,6 m de lado): na malha de 10 cm, (x − y) mod 4 diz que metade de qual tijolo é
xi, yi = (X * 16).astype(int), (Y * 16).astype(int); k = (xi - yi) % 4; fx, fy = (X * 16) % 1, (Y * 16) % 1; E, D, B_, C_ = fx, 1 - fx, fy, 1 - fy; jj = np.where(k == 0, np.minimum(E, np.minimum(B_, C_)), np.where(k == 1, np.minimum(D, np.minimum(B_, C_)), np.where(k == 3, np.minimum(np.minimum(E, D), B_), np.minimum(np.minimum(E, D), C_))))
bx = np.where(k == 1, xi - 1, xi) % 16; by = np.where(k == 2, yi - 1, yi) % 16; t = RNG.normal(1, .085, (16, 16))[by, bx]; z = np.clip((jj - .035) / .07, 0, 1); cor('p_espinha', np.repeat((t * (.42 + .58 * z) * (1 + .05 * ruido(1.3)) * (1 + .07 * ruido(34)))[..., None], 3, 2)); relevo('p_espinha', ndimage.gaussian_filter(z, 1.0, mode='wrap'), 1.8); print('p_espinha')
# o piso tátil de 25 cm (50 cm): as bolinhas (alerta) e as barras (direção)
u, v = (X * 2) % 1, (Y * 2) % 1; jj = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)); bu, bv = (u * 5) % 1 - .5, (v * 5) % 1 - .5
for nome, z in (('p_tatil_alerta', np.clip((.30 - np.hypot(bu, bv)) / .08, 0, 1)), ('p_tatil_rumo', np.clip((.30 - np.abs((u * 4) % 1 - .5)) / .08, 0, 1) * (np.abs(v - .5) < .44))): z = ndimage.gaussian_filter(z.astype(np.float32), 1.2, mode='wrap'); cor(nome, np.repeat(((.72 + .28 * z) * (.6 + .4 * np.clip(jj / .015, 0, 1)) * (1 + .06 * ruido(3)) * (1 + .08 * ruido(30)))[..., None], 3, 2)); relevo(nome, z, 3.0); print(nome)
# a tinta da rua, gasta: o que ficou dela (a transparência)
a = np.clip(.86 + .20 * ruido(1.4) * .6 + .16 * ruido(7) - .55 * np.clip(ruido(3.5) - .9, 0, 2) - .5 * np.clip(ruido(14) - 1.1, 0, 2), .05, 1); Image.fromarray(np.dstack([np.full((N, N, 3), 188, np.uint8), (a * 255).astype(np.uint8)]), 'RGBA').save(AQUI / 'p_tinta.webp', quality=80, method=6); print('p_tinta')
# as tampas de ferro (com o contorno recortado)
for nome, f in (('t_redonda', 'ManholeCover003'), ('t_ferro', 'ManholeCover006'), ('t_quadrada', 'ManholeCover011'), ('t_dupla', 'ManholeCover007')):
    c = np.asarray(Image.open(F / f / 'Color.jpg').convert('RGB'), np.float32) / 255; o = np.asarray(Image.open(F / f / 'Opacity.jpg').convert('L'), np.float32) / 255; ys, xs = np.nonzero(o > .5); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    c, o = lin(c[y0:y1, x0:x1]), o[y0:y1, x0:x1]; m = float(((c @ LUM) * o).sum() / o.sum()); im = Image.fromarray((np.dstack([srgb(np.clip(c / m * .5, 0, 1)), o]) * 255).round().astype(np.uint8), 'RGBA').resize((256, 256), Image.LANCZOS); im.save(AQUI / (nome + '.webp'), quality=84, method=6); print(nome)

#!/usr/bin/env python3
"""OS LADRILHOS DE CALÇADA DESENHADOS AQUI (25/12/2026): os desenhos de cidade que não há em textura CC0, nas medidas lidas na
foto de rua (só a medida: o desenho é nosso).

  python3 ferramentas/estadios/casas/texturas/ladrilhos.py [nome]

  p_onda    a onda de Santos: a faixa clara e a escura de meias-luas (a onda de 50 cm, o par de faixas de 31 cm), em placas de 50 cm;
            as faixas atravessam a calçada (com `giro: 90` no trecho, correm ao longo dela). 2,5 m de lado
  p_xadrez  o xadrez de 30 cm, cada pedra de um tom. 2,4 m de lado
  pedra_junta  o pé das casas de Santos: a pedra escura em fiada, cada uma de um tamanho, com a junta larga caiada de branco (na ficha,
            `pedra junta #cor`, a cor média das duas). 1,8 m de lado

Como as outras: a cor neutra, com a média tirada (o tom vem da ficha)."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
AQUI = Path(__file__).resolve().parent; N = 512; K = 3; RNG = np.random.default_rng(1225); SO = sys.argv[1:]
srgb = lambda a: np.where(a <= 0.0031308, a * 12.92, 1.055 * np.clip(a, 0, None) ** (1 / 2.4) - 0.055)
lin = lambda a: np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
menor = lambda a: a.reshape(N, K, N, K).mean((1, 3))
def ruido(s): a = ndimage.gaussian_filter(RNG.random((N, N)).astype(np.float32), s, mode='wrap'); return (a - a.mean()) / (a.std() + 1e-6)
def gravar(nome, c, z, forca):
    c = c / c.mean(); Image.fromarray((srgb(np.clip(np.repeat(c[..., None], 3, 2) * .5, 0, 1)) * 255).round().astype(np.uint8)).save(AQUI / (nome + '_cor.jpg'), quality=88)
    gx = (np.roll(z, -1, 1) - np.roll(z, 1, 1)) * forca; gy = (np.roll(z, -1, 0) - np.roll(z, 1, 0)) * forca; q = np.stack([-gx, gy, np.ones_like(z)], -1); q /= np.linalg.norm(q, axis=-1, keepdims=True); Image.fromarray(((q * .5 + .5) * 255).round().astype(np.uint8)).save(AQUI / (nome + '_rel.jpg'), quality=88); print(nome)
Y, X = np.meshgrid((np.arange(N * K) + .5) / (N * K), (np.arange(N * K) + .5) / (N * K), indexing='ij')
def placas(nx, ny, varia, junta):
    """a junta (0 a 1) e o tom de cada placa"""
    u, v = (X * nx) % 1, (Y * ny) % 1; j = np.minimum(np.minimum(u, 1 - u) / nx, np.minimum(v, 1 - v) / ny); return np.clip(j / junta, 0, 1), RNG.normal(1, varia, (ny, nx))[(Y * ny).astype(int) % ny, (X * nx).astype(int) % nx]
CLARO, ESCURO = float(lin(np.array(.72))), float(lin(np.array(.41)))
if not SO or 'p_onda' in SO:
    # as faixas empilham no x (o comprimento da calçada) e a onda corre no y: x = ±raiz(r² − y²), meia-lua pra cá e meia-lua pra lá
    M = 2.5; r = .125; y = (Y * M) % .5; lado = np.where(y < .25, 1, -1); c = (y % .25) - r; f = lado * np.sqrt(np.clip(r * r - c * c, 0, None)); fase = ((X * M - f) / (M / 8)) % 1
    esc = np.clip((.25 - np.abs(fase - .5)) * (M / 8) / .004 + .5, 0, 1); j, t = placas(5, 5, .045, .004 / M)
    des = menor(esc); c = menor((float(lin(np.array(.68))) * (1 - esc) + float(lin(np.array(.465))) * esc) * t * (.62 + .38 * j)) * (1 + .045 * ruido(1.1)) * (1 + .05 * ruido(9)) * (1 + .06 * ruido(38)); gravar('p_onda', c, ndimage.gaussian_filter(menor(j) + .10 * des, .7, mode='wrap'), 1.3)
if not SO or 'p_xadrez' in SO:
    n = 8; j, t = placas(n, n, .085, .006 / 2.4); esc = ((X * n).astype(int) + (Y * n).astype(int)) % 2; g = np.random.default_rng(3).random((n, n))[(Y * n).astype(int), (X * n).astype(int)]
    # (umas pedras claras encardidas, umas escuras desbotadas)
    a = CLARO * np.where(g > .82, .80, 1.0); b = ESCURO * np.where(g < .15, 1.35, 1.0); c = menor(np.where(esc == 1, b, a) * t * (.5 + .5 * j)) * (1 + .05 * ruido(1.2)) * (1 + .055 * ruido(7)) * (1 + .05 * ruido(34)); gravar('p_xadrez', c, ndimage.gaussian_filter(menor(j), .8, mode='wrap'), 1.5)
if not SO or 'pedra_junta' in SO:
    # as fiadas de 11 a 17 cm; em cada uma, pedras de 16 a 34 cm; a borda de cada pedra tremida, a junta de uns 2 cm
    M = 1.8; r = np.random.default_rng(1815); H = r.uniform(.11, .17, 13); H = np.cumsum(H / H.sum() * M); G = N * K; ano = np.zeros((G, G), np.float32); tom = np.ones((G, G), np.float32); mt = np.zeros((G, G, 1), np.float32)
    onda = lambda s, a: (lambda q: q / (q.std() + 1e-6) * a)(ndimage.zoom(ndimage.gaussian_filter(r.random((N, N)).astype(np.float32) - .5, s, mode='wrap'), K, order=1, grid_mode=True, mode='grid-wrap'))
    dx, dy = onda(9, .0065), onda(8, .0055); XX, YY = (X * M + dx) % M, (Y * M + dy) % M; z0 = 0.0
    for z1 in H:
        L = r.uniform(.16, .34, 7); L = np.cumsum(L / L.sum() * M); a0 = r.uniform(0, M); x = (XX - a0) % M; lin_ = (YY >= z0) & (YY < z1); e0 = 0.0
        for e1 in L:
            m = lin_ & (x >= e0) & (x < e1); d = np.minimum(np.minimum(x - e0, e1 - x), np.minimum(YY - z0, z1 - YY)); q = np.minimum(np.minimum(x - e0, e1 - x), 1); c2 = np.minimum(YY - z0, z1 - YY); d = np.where((q < .03) & (c2 < .03), .03 - np.hypot(.03 - q, .03 - c2), d)
            ano[m] = d[m]; tom[m] = float(np.clip(r.normal(1, .22), .55, 1.6)); e0 = e1
        z0 = z1
    pedra = np.clip((ano - .009) / .004, 0, 1); c = menor(pedra * tom * .24 + (1 - pedra) * 1.0); p = menor(pedra); grao = 1 + p * (.16 * ruido(1.3) + .13 * ruido(5)) + (1 - p) * .05 * ruido(2); c = np.clip(c * grao, .03, 1) * (1 + .05 * ruido(40))
    # (a média com a junta fica pela cor da ficha; a pedra, bem mais escura que ela)
    gravar('pedra_junta', c, ndimage.gaussian_filter(p, 1.4, mode='wrap') + .05 * ndimage.gaussian_filter(p * ruido(3), .8, mode='wrap'), 2.2)

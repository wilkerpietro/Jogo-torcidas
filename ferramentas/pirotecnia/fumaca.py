"""A TEXTURA DA FUMAÇA (28/12/2026): 8 tufos de fumaça grossa, feitos aqui por conta (ruído em 3D com sombra de verdade), numa folha de 4 x 2.
Cada tufo guarda, por ponto: R = a luz que vem de cima, G = a luz que vem da direita, B = a luz que vem da esquerda, A = o quanto tapa. Assim a mesma folha serve pra qualquer cor e hora.
    python3 ferramentas/pirotecnia/fumaca.py        -> cenario3d/img/texturas/pirotecnia/fumaca.webp"""
import numpy as np
from pathlib import Path
from PIL import Image
from scipy.ndimage import zoom, gaussian_filter
LADO, N = 160, 112
def ruido(r, oit, base):
    v = np.zeros((N, N, N), np.float32); a = 1; s = 0
    for i in range(oit):
        c = base * 2 ** i; g = r.random((c + 3,) * 3).astype(np.float32); z = zoom(g, (N / c + .01) , order=3 if i < 3 else 1)[:N, :N, :N]
        v += a * (1 - np.abs(z * 2 - 1)); s += a; a *= .54          # (1 - |ruído|: a couve-flor da fumaça grossa)
    return v / s
def tufo(k):
    r = np.random.default_rng(40 + k); e = np.linspace(-1, 1, N, dtype=np.float32); y, x, z = np.meshgrid(-e, e, e, indexing='ij'); forma = np.full((N,) * 3, -9., np.float32)
    for _ in range(9):                                              # (várias bolas juntas, não uma só)
        t = r.uniform(0, 6.28); d = r.uniform(.05, .42); cx, cy, cz = np.cos(t) * d, np.sin(t) * d, r.uniform(-.3, .3); R = r.uniform(.26, .46)
        forma = np.maximum(forma, 1 - np.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / R)
    n = ruido(r, 4, 4); d = np.clip((forma * .62 + (n - .62) * 1.5) * 5, 0, 1); d *= np.clip((1 - np.sqrt(x * x + y * y + z * z)) * 5, 0, 1)
    P = 2 / N; ext = 9.0
    cima = np.exp(-ext * .6 * P * np.cumsum(d, 0)); dir_ = np.exp(-ext * .6 * P * np.cumsum(d[:, ::-1], 1)[:, ::-1]); esq = np.exp(-ext * .6 * P * np.cumsum(d, 1))
    tr = np.exp(-ext * P * np.cumsum(d, 2)); peso = d * ext * P * tr; s = peso.sum(2) + 1e-5
    a = 1 - tr[:, :, -1]; c = [(peso * L).sum(2) / s for L in (cima, dir_, esq)]
    c = [np.where(a > .02, q, .5) for q in c]; im = np.stack([*c, a], -1); return np.clip(im, 0, 1)
folha = Image.new('RGBA', (LADO * 4, LADO * 2))
for k in range(8):
    im = Image.fromarray((tufo(k) * 255).astype(np.uint8), 'RGBA').resize((LADO, LADO), Image.LANCZOS); folha.paste(im, ((k % 4) * LADO, (k // 4) * LADO))
sai = Path(__file__).resolve().parents[2] / 'cenario3d/img/texturas/pirotecnia/fumaca.webp'; folha.save(sai, quality=82, method=6, exact=True); print(sai, round(sai.stat().st_size / 1024), 'KB')

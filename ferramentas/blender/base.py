"""
A BASE DAS CENAS NO BLENDER (dono, 21/12/2026)

O dono: "É melhor usar as imagens atuais só como modelo pra se inspirar em
refazer a cena do zero, construindo todos os detalhes da cena na mão. Você
pode usar alguns modelos do antigo mapa 3d desde que aprimore eles. Use
blender pra construí-los." E: "crie pelo menos três variações de cada cena,
exceto os arredores e tudo que envolve próximo de cada estádio".

Roda dentro do Blender (`blender -b --factory-startup --python ...`). Aqui:
- as TEXTURAS, geradas com numpy (repetem sem emenda): reboco, tijolo,
  telha, fibrocimento, asfalto, calçada, paralelepípedo, porta de enrolar,
  concreto, madeira, folha, e a pichação (com transparência);
- os MATERIAIS (uma textura serve várias cores: a cor multiplica);
- o CONSTRUTOR: toda a geometria estática da cena entra num bmesh só, com
  um material por face; no fim as UVs saem do mundo (cada material diz
  quantos metros a textura cobre) e a cena vira um objeto — no jogo, uma
  chamada de desenho por material;
- o que o JOGO precisa além do modelo: a máscara de onde se anda, a altura
  de cada célula (a câmera não atravessa parede), o piso (a calçada é
  mais alta que a rua) e a foto de cima (a cena 2D, quando não há 3D).

Unidades: metro. O tabuleiro do combate tem 1536 × 1024 px e 1 m = 13 px;
no Blender, x = px/13 e y = −py/13 (o y do tabuleiro desce).
"""
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Vector, Matrix

PX = 13.0                       # px do tabuleiro por metro
W_PX, H_PX, CEL = 1536, 1024, 8
W, H = W_PX / PX, H_PX / PX     # 118,2 × 78,8 m
COLS, ROWS = W_PX // CEL, H_PX // CEL
TEX_N = 512

# ---------------------------------------------------------------------
# o ruído que repete sem emenda
# ---------------------------------------------------------------------
def _ruido(n, cel, rng):
    g = rng.random((cel, cel))
    t = np.arange(n) / n * cel
    i0 = np.floor(t).astype(int) % cel
    i1 = (i0 + 1) % cel
    f = t - np.floor(t); f = f * f * (3 - 2 * f)
    R = g[i0, :] * (1 - f)[:, None] + g[i1, :] * f[:, None]
    return R[:, i0] * (1 - f)[None, :] + R[:, i1] * f[None, :]

def fbm(n, rng, base=4, oitavas=5, ganho=0.5):
    s = np.zeros((n, n)); a = 1.0; tot = 0
    for o in range(oitavas):
        s += a * _ruido(n, base * 2 ** o, rng); tot += a; a *= ganho
    return s / tot

def _img(nome, rgb, alfa=None):
    n = rgb.shape[0]
    rgba = np.ones((n, n, 4), dtype=np.float32)
    rgba[..., :3] = np.clip(rgb, 0, 1)
    if alfa is not None: rgba[..., 3] = np.clip(alfa, 0, 1)
    im = bpy.data.images.new(nome, n, n, alpha=alfa is not None)
    im.pixels.foreach_set(rgba[::-1].ravel())      # o Blender guarda de baixo pra cima
    im.file_format = 'PNG' if alfa is not None else 'JPEG'
    im.pack()
    return im

def textura_gasta(nome):
    """a textura de desgaste das peças (ferramentas/modelos/desgaste.py), a mesma do jogo"""
    raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); o = bpy.data.images.load(os.path.join(raiz, 'cenario3d', 'img', 'texturas', 'pecas', nome + '.webp')); w, h = o.size; px = np.empty(w * h * 4, dtype=np.float32); o.pixels.foreach_get(px); bpy.data.images.remove(o); return _img('gasta_' + nome, px.reshape(h, w, 4)[..., :3])

def folha_de_pecas(larg=1024):
    """a folha dos letreiros (ferramentas/modelos/letreiros.py), na metade do tamanho: vai dentro do modelo da cena"""
    raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    o = bpy.data.images.load(os.path.join(raiz, 'cenario3d', 'img', 'texturas', 'pecas.webp')); w, h = o.size; px = np.empty(w * h * 4, dtype=np.float32); o.pixels.foreach_get(px)
    q = w // larg; px = px.reshape(h // q, q, larg, q, 4).mean(axis=(1, 3)); im = bpy.data.images.new('pecas', larg, h // q, alpha=True)
    im.pixels.foreach_set(px.ravel()); im.file_format = 'PNG'; im.pack(); return im

def _cinza(v): return np.repeat(v[..., None], 3, axis=2)

def _linha(arr, x0, y0, x1, y1, esp, valor=1.0):
    n = arr.shape[0]
    L = max(1, int(math.hypot(x1 - x0, y1 - y0)))
    for k in range(L + 1):
        t = k / L; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
        xa, xb = int(x - esp), int(x + esp) + 1; ya, yb = int(y - esp), int(y + esp) + 1
        arr[max(0, ya):min(n, yb), max(0, xa):min(arr.shape[1], xb)] = valor

def gerar_texturas(semente=7):
    rng = np.random.default_rng(semente); N = TEX_N
    T = {}
    # REBOCO: claro e neutro (a cor do material pinta), manchado de chuva e de sujeira
    v = 0.86 + 0.08 * (fbm(N, rng, 3) - 0.5) + 0.05 * (rng.random((N, N)) - 0.5)
    mancha = np.clip(fbm(N, rng, 2, 4) - 0.55, 0, 1) * 0.5
    escorrido = np.clip(_ruido(N, 24, rng)[:, :] - 0.6, 0, 1)
    escorrido = np.repeat(escorrido.mean(axis=0, keepdims=True), N, axis=0) * np.linspace(0.4, 1, N)[:, None] * 0.25
    T['reboco'] = _img('reboco', _cinza(v - mancha - escorrido))
    # TIJOLO aparente: 16 fiadas, junta de argamassa, cada tijolo de um tom
    rgb = np.zeros((N, N, 3)); fiada = N // 16; comp = int(N / 5)
    yy, xx = np.mgrid[0:N, 0:N]
    linha = yy // fiada; desl = (linha % 2) * comp // 2
    tij = (xx + desl) // comp
    tom = rng.random((20, 8))[linha % 20, tij % 8]
    base = np.stack([0.62 + 0.14 * tom, 0.30 + 0.08 * tom, 0.20 + 0.05 * tom], axis=2)
    g = fbm(N, rng, 16, 3)[..., None] * 0.15
    junta = ((yy % fiada) < 3) | (((xx + desl) % comp) < 3)
    rgb = base - g + 0.05
    rgb[junta] = np.array([0.62, 0.60, 0.55]) - g[junta] * 0.5
    T['tijolo'] = _img('tijolo', rgb)
    # TELHA colonial: as calhas (canal) em colunas, as fiadas sobrepostas
    col = N // 8; fil = N // 5
    u = (xx % col) / col; w = (yy % fil) / fil
    curva = np.sin(u * math.pi) ** 0.6
    sombra = 0.55 + 0.45 * curva - 0.25 * (w > 0.85)
    tom = rng.random((5, 8))[(yy // fil) % 5, (xx // col) % 8][..., None]
    rgb = np.stack([0.64 + 0.1 * tom[..., 0], 0.32 + 0.06 * tom[..., 0], 0.20 + 0.04 * tom[..., 0]], axis=2) * sombra[..., None]
    rgb -= (np.clip(fbm(N, rng, 3, 4) - 0.5, 0, 1) * 0.5)[..., None] * np.array([0.6, 0.6, 0.5])
    T['telha'] = _img('telha', rgb)
    # FIBROCIMENTO (a telha cinza ondulada)
    onda = 0.75 + 0.2 * np.sin(xx / N * 2 * math.pi * 10)
    v = onda * (0.78 + 0.08 * (fbm(N, rng, 4) - 0.5)) - np.clip(fbm(N, rng, 2) - 0.55, 0, 1) * 0.6
    T['fibro'] = _img('fibro', _cinza(v))
    # ASFALTO: grão, remendos, rachaduras
    v = 0.26 + 0.05 * (rng.random((N, N)) - 0.5) + 0.05 * (fbm(N, rng, 6) - 0.5)
    remendo = (fbm(N, rng, 6, 3) > 0.66) * 0.025
    rach = np.zeros((N, N))
    for _ in range(6):
        x, y = rng.random() * N, rng.random() * N
        for _ in range(12):
            nx, ny = x + rng.normal(0, 18), y + rng.normal(0, 18)
            _linha(rach, x, y, nx, ny, 0.3); x, y = nx, ny
    T['asfalto'] = _img('asfalto', _cinza(v - remendo - rach * 0.05))
    # CALÇADA: placas de concreto de 1 m, junta escura, manchas
    pl = N // 4
    v = 0.72 + 0.05 * (fbm(N, rng, 8) - 0.5) + 0.03 * (rng.random((N, N)) - 0.5)
    v -= rng.random((4, 4))[(yy // pl) % 4, (xx // pl) % 4] * 0.06
    v[((yy % pl) < 2) | ((xx % pl) < 2)] -= 0.2
    v -= np.clip(fbm(N, rng, 6) - 0.6, 0, 1) * 0.3
    T['calcada'] = _img('calcada', _cinza(v))
    # PARALELEPÍPEDO: pedras em fiadas, cada uma de um tom, junta de terra
    fil = N // 10; v = np.zeros((N, N))
    larg = rng.integers(30, 52, size=(10, 30))
    pedra = np.zeros((N, N), dtype=int); borda = np.zeros((N, N), dtype=bool)
    for r in range(10):
        x = int(rng.random() * 30); k = 0
        cortes = []
        while x < N + 60: cortes.append(x); x += larg[r, k % 30]; k += 1
        y0, y1 = r * fil, (r + 1) * fil
        for i in range(len(cortes) - 1):
            a, b = cortes[i] % N, cortes[i + 1] % N
            idx = (np.arange(cortes[i], cortes[i + 1]) % N)
            pedra[y0:y1, idx] = r * 40 + i
            borda[y0:y1, idx[:3]] = True
        borda[y0:y0 + 3, :] = True
    tom = rng.random(1000)[pedra % 1000]
    v = 0.48 + 0.16 * tom + 0.06 * (fbm(N, rng, 16, 3) - 0.5)
    rgb = np.stack([v * 1.02, v * 0.98, v * 0.92], axis=2)
    rgb[borda] = np.array([0.22, 0.19, 0.15])
    T['paralelepipedo'] = _img('paralelepipedo', rgb)
    # PORTA DE ENROLAR: as lâminas de aço, riscos e ferrugem embaixo
    v = 0.72 + 0.12 * np.sin(yy / N * 2 * math.pi * 24) + 0.04 * (fbm(N, rng, 8) - 0.5)
    v -= np.linspace(0, 0.15, N)[:, None] * fbm(N, rng, 4)
    T['enrolar'] = _img('enrolar', _cinza(v))
    # CONCRETO cru
    v = 0.62 + 0.08 * (fbm(N, rng, 6) - 0.5) + 0.05 * (rng.random((N, N)) - 0.5)
    v -= (rng.random((N, N)) > 0.995) * 0.3
    T['concreto'] = _img('concreto', _cinza(v))
    # MOSAICO de placas (a fachada do Centro de Formação Olímpica, no Street View): fiadas de placas retangulares verdes,
    # verde-escuras, brancas e cinza, cada fiada com o seu passo
    rgb = np.zeros((N, N, 3)); cores = np.array([[0.20, 0.52, 0.30], [0.10, 0.34, 0.20], [0.90, 0.91, 0.90], [0.74, 0.76, 0.76], [0.52, 0.55, 0.56], [0.90, 0.91, 0.90]])
    fil = N // 12
    for f in range(12):
        x = 0; passo = int(N / rng.integers(5, 10))
        while x < N:
            w = int(passo * rng.uniform(0.6, 1.4)); c = cores[rng.integers(0, len(cores))]
            rgb[f * fil:(f + 1) * fil, x:x + w] = c * (0.95 + 0.1 * rng.random())
            x += w
        rgb[f * fil:f * fil + 2, :] = 0.35; 
    rgb[:, ::max(1, N // 48)] *= 0.85
    T['mosaico'] = _img('mosaico', np.clip(rgb, 0, 1))
    # MADEIRA (a porta, a mesa do bar)
    veio = np.sin((yy / N * 60 + fbm(N, rng, 3)[..., ] * 8)) * 0.5 + 0.5
    v = 0.55 + 0.15 * veio
    T['madeira'] = _img('madeira', np.stack([v * 0.72, v * 0.5, v * 0.32], axis=2))
    # FOLHA (a copa da árvore)
    v = fbm(N, rng, 12, 4)
    T['folha'] = _img('folha', np.stack([0.18 + 0.2 * v, 0.32 + 0.25 * v, 0.12 + 0.1 * v], axis=2))
    # A PICHAÇÃO: quatro assinaturas numa folha (o traço alto, reto e anguloso do picho)
    pich = np.zeros((N, N)); cor = np.zeros((N, N, 3))
    for q in range(4):
        y0 = q * N // 4 + 18; altura = N // 4 - 40; x = 14.0
        corq = [(0.05, 0.05, 0.05), (0.05, 0.05, 0.05), (0.05, 0.05, 0.05), (0.40, 0.06, 0.05)][q]
        while x < N - 40:
            w = 14 + rng.random() * 22; h = altura * (0.75 + rng.random() * 0.25)
            tipo = rng.integers(0, 5)
            pts = {0: [(0, 1), (0.2, 0), (0.8, 0), (1, 1)], 1: [(0, 1), (0, 0), (1, 0.5), (0, 0.55), (1, 1)],
                   2: [(0, 0), (0, 1), (1, 1)], 3: [(0, 1), (0.5, 0), (1, 1), (0.25, 0.55), (0.8, 0.55)],
                   4: [(1, 0), (0, 0), (0, 0.5), (1, 0.5), (1, 1), (0, 1)]}[int(tipo)]
            for (a, b), (c, d) in zip(pts, pts[1:]):
                _linha(pich, x + a * w, y0 + b * h, x + c * w, y0 + d * h, 1.6)
            x += w + 8 + rng.random() * 6
        cor[q * N // 4:(q + 1) * N // 4] = corq
    T['pichacao'] = _img('pichacao', cor, pich)
    # TERRA batida (a beira da avenida, o canteiro): o marrom, o pedregulho, o tufo de mato
    v = fbm(N, rng, 5)
    rgb = np.stack([0.50 + 0.12 * v, 0.40 + 0.10 * v, 0.29 + 0.08 * v], axis=2)
    rgb -= (rng.random((N, N)) > 0.985)[..., None] * 0.18
    mato = np.clip(fbm(N, rng, 7, 4) - 0.56, 0, 1) * 3
    rgb = rgb * (1 - mato[..., None]) + mato[..., None] * np.array([0.35, 0.42, 0.20])
    T['terra'] = _img('terra', rgb)
    # GRAFITE (o muro pintado da avenida): painéis lado a lado, cada um de uma mão — o fundo
    # chapado, as letras de bolha com o contorno preto e a sombra, o brilho branco, o
    # boneco; a tinta descascando e o rodapé encardido. Repete na horizontal a cada 9 m
    PAL = np.array([[0.13, 0.30, 0.72], [0.10, 0.45, 0.80], [0.48, 0.18, 0.55], [0.92, 0.50, 0.12],
                    [0.95, 0.80, 0.18], [0.14, 0.55, 0.38], [0.80, 0.16, 0.20], [0.20, 0.70, 0.85], [0.92, 0.92, 0.88]])
    rgb = np.zeros((N, N, 3)); cortes = [0, int(N * 0.38), int(N * 0.7), N]
    for a, b in zip(cortes, cortes[1:]):
        fundo = PAL[rng.integers(0, 3)] if rng.random() < 0.6 else PAL[rng.integers(0, len(PAL))]
        grad = np.linspace(0.85, 1.1, N)[:, None, None]
        rgb[:, a:b] = fundo * grad
        # as letras: bolhas encadeadas numa linha, com contorno e sombra
        letra = np.zeros((N, b - a), dtype=bool); cont = np.zeros_like(letra); somb = np.zeros_like(letra)
        yy2, xx2 = np.mgrid[0:N, 0:b - a]
        cy = N * rng.uniform(0.4, 0.55); x = 10.0
        while x < b - a - 30:
            rx, ry = rng.uniform(6, 10), rng.uniform(60, 110)
            dd = ((xx2 - x) / rx) ** 2 + ((yy2 - cy - rng.normal(0, 8)) / ry) ** 2
            letra |= dd < 1; cont |= (dd >= 1) & (dd < 1.35)
            somb |= (((xx2 - x - 4) / rx) ** 2 + ((yy2 - cy - 12) / ry) ** 2) < 1.35
            x += rx * 1.5
        cor_l = PAL[rng.integers(3, len(PAL))]
        bloco = rgb[:, a:b]
        bloco[somb & ~letra & ~cont] *= 0.45
        bloco[cont] = 0.05
        bloco[letra] = cor_l * (0.85 + 0.25 * np.linspace(1, 0, N)[:, None][np.nonzero(letra)[0]])
        rgb[:, a:b] = bloco
        rgb[:, b - 3:b] = 0.06
    br = np.zeros((N, N))
    for _ in range(10):
        x0, y0 = rng.random() * N, rng.random() * N * 0.8
        _linha(br, x0, y0, x0 + rng.normal(0, 5), y0 + rng.normal(0, 18), 1.5)
    rgb = np.where(br[..., None] > 0, 0.95, rgb)
    desc = np.clip(fbm(N, rng, 10, 4) - 0.62, 0, 1) * 4
    rgb = rgb * (1 - desc[..., None]) + desc[..., None] * 0.72
    rgb = rgb * (0.92 + 0.08 * fbm(N, rng, 8)[..., None])
    rgb[N - 36:] = rgb[N - 36:] * 0.55 + 0.15
    T['grafite'] = _img('grafite', rgb)
    # INTERTRAVADO (o piso da praça): os bloquinhos de 20 × 10 cm em espinha, cada um de um tom
    pb = N // 20
    lin = yy // (pb // 2); desl = (lin % 2) * pb // 2
    blk = (xx + desl) // pb
    tom = rng.random((64, 64))[lin % 64, blk % 64]
    v = 0.50 + 0.1 * tom + 0.05 * (fbm(N, rng, 8) - 0.5) - np.clip(fbm(N, rng, 6) - 0.62, 0, 1) * 0.25
    v[((yy % (pb // 2)) < 2) | (((xx + desl) % pb) < 2)] -= 0.16
    T['intertravado'] = _img('intertravado', np.stack([v * 1.04, v * 0.98, v * 0.92], axis=2))
    # A TELA DO ALAMBRADO: o losango de arame, com transparência
    m = 24
    a1 = ((xx + yy) % m) < 2; a2 = ((xx - yy) % m) < 2
    T['tela'] = _img('tela', np.full((N, N, 3), 0.35), (a1 | a2).astype(float))
    # A TELA SOLDADA DO GRADIL (o do CFO, no Street View da rotatória): o fio em pé a cada 6 cm e o deitado a cada 25 cm
    T['tela_soldada'] = _img('tela_soldada', np.full((N, N, 3), 0.35), (((xx % 32) < 3) | ((yy % 128) < 4)).astype(float))
    # A GRADE DE FERRO (a da janela, o portão de lança): barras em pé a cada 13 cm e uma deitada no meio, recortadas no alfa —
    # um quadro só no lugar de dezenas de barras (os arredores dos estádios têm milhares de janelas)
    yy, xx = np.mgrid[0:N, 0:N]
    barra = ((xx % (N * 0.13)) < N * 0.022) | (np.abs(yy - N * 0.5) < N * 0.014)
    T['grade'] = _img('grade', np.full((N, N, 3), 0.12), barra.astype(float))
    # A FLOR (a buganvília): o verde da folha salpicado de rosa
    v = fbm(N, rng, 12, 4); fl = fbm(N, rng, 20, 3) > 0.52
    rgb = np.stack([0.20 + 0.2 * v, 0.36 + 0.2 * v, 0.14 + 0.1 * v], axis=2)
    rgb[fl] = np.array([0.93, 0.33, 0.45]) * (0.8 + 0.3 * v[fl])[:, None]
    T['flor'] = _img('flor', rgb)
    # O ANÚNCIO DO OUTDOOR (o do terreno da rotatória do Castelão, no Street View de set/2024: um lançamento de apartamentos).
    # Genérico, sem marca e sem letra: à esquerda a foto de duas torres no céu, com a mata embaixo; à direita o fundo branco
    # com o selo verde, a marca em cinza, a faixa verde do meio e a tarja de baixo. A folha é quadrada e estica no painel:
    # s vai na largura e t na altura (0 em cima). Tem o sorteio dela, para não mexer no das outras folhas
    ro = np.random.default_rng(semente + 101)
    s_, t_ = xx / N, yy / N
    rgb = np.empty((N, N, 3)); rgb[...] = (0.94, 0.95, 0.94)
    foto = s_ < 0.44
    ceu = np.stack([0.60 + 0.28 * t_, 0.73 + 0.2 * t_, 0.90 + 0.06 * t_], axis=2); rgb[foto] = ceu[foto]
    for s0, s1, t0 in ((0.05, 0.17, 0.10), (0.21, 0.31, 0.26)):
        torre = foto & (s_ >= s0) & (s_ < s1) & (t_ >= t0)
        rgb[torre] = (0.82, 0.82, 0.80)
        jan = torre & (((xx - int(s0 * N)) % 8) < 4) & (((yy - int(t0 * N)) % 16) >= 6)
        rgb[jan] = (0.34, 0.42, 0.50)
        rgb[foto & (s_ >= s1) & (s_ < s1 + 0.03) & (t_ >= t0 + 0.03)] = (0.56, 0.58, 0.60)
    mata = foto & (t_ > 0.80 - 0.05 * fbm(N, ro, 24, 3))
    rgb[mata] = np.array([0.18, 0.40, 0.20]) * (0.8 + 0.4 * fbm(N, ro, 32, 3)[mata])[:, None]
    def _ret(s0, s1, t0, t1, cor): rgb[(s_ >= s0) & (s_ < s1) & (t_ >= t0) & (t_ < t1)] = cor
    _ret(0.30, 0.42, 0.85, 0.94, (0.16, 0.60, 0.30))                       # a etiqueta verde da foto
    for ds, dt in ((0.0, 0.0), (-0.012, 0.035), (0.012, 0.035)):              # o selo: três folhas
        rgb[((s_ - 0.535 - ds) / 0.014) ** 2 + ((t_ - 0.27 - dt) / 0.045) ** 2 < 1] = (0.22, 0.52, 0.28)
    _ret(0.48, 0.60, 0.40, 0.48, (0.52, 0.55, 0.56))                       # a marca
    _ret(0.48, 0.58, 0.51, 0.53, (0.62, 0.64, 0.65))
    _ret(0.48, 0.95, 0.09, 0.12, (0.40, 0.46, 0.44))                       # a linha de cima
    _ret(0.70, 0.93, 0.25, 0.30, (0.18, 0.45, 0.26))                       # a chamada em cima da faixa
    _ret(0.66, 0.96, 0.36, 0.53, (0.16, 0.62, 0.32))                       # a faixa verde
    for k in range(7): _ret(0.69 + k * 0.035, 0.69 + k * 0.035 + 0.026, 0.40, 0.49, (0.97, 0.98, 0.97))
    _ret(0.72, 0.90, 0.57, 0.61, (0.45, 0.48, 0.48))                       # a linha de baixo
    _ret(0.44, 1.00, 0.74, 0.79, (0.20, 0.44, 0.24))                       # a tarja: a mata continua
    _ret(0.47, 0.61, 0.83, 0.93, (0.10, 0.18, 0.40))                       # o telefone
    _ret(0.64, 0.82, 0.86, 0.90, (0.45, 0.48, 0.48)); _ret(0.85, 0.96, 0.85, 0.92, (0.30, 0.38, 0.55))
    borda = (s_ < 0.006) | (s_ > 0.994) | (t_ < 0.018) | (t_ > 0.982)
    rgb[borda] = (0.24, 0.25, 0.26)
    T['outdoor'] = _img('outdoor', rgb)
    # O AZULEJO (a frente das entradas do Presidente Vargas, no Street View: a pastilha quadrada de 10 cm e o rejunte claro; a
    # cor do setor vem do material) e O GRADIL DE BARRAS (o branco do muro do estádio: a barra chata em pé a cada 12,5 cm,
    # recortada no alfa). Têm o sorteio deles, para não mexer no das outras texturas
    ra = np.random.default_rng(semente + 202); yy, xx = np.mgrid[0:N, 0:N]; p_ = N // 8
    v = np.repeat(np.repeat(0.80 + 0.10 * ra.random((8, 8)), p_, 0), p_, 1)[:N, :N]
    v = np.where(((xx % p_) < max(1, p_ // 14)) | ((yy % p_) < max(1, p_ // 14)), 1.0, v)
    T['azulejo'] = _img('azulejo', np.stack([v, v, v], axis=2))
    T['barras'] = _img('barras', np.full((N, N, 3), 0.9), ((xx % (N * 0.125)) < N * 0.035).astype(float))
    if FOTO: T['folhagem'] = folhagem(rng)
    return texturas_de_foto(T) if FOTO else T


def folhagem(rng, N=512):
    """A FOLHAGEM DOS CARTÕES DA COPA (o visual novo): umas 420 folhas de tons de verde em volta de raminhos, com o recorte
    no alfa; a de baixo, mais escura (a sombra da própria copa)"""
    rgba = np.zeros((N, N, 4), dtype=np.float32)
    yy, xx = np.mgrid[0:N, 0:N]
    cx0, cy0 = N / 2, N / 2
    for _ in range(420):
        # (as folhas se juntam no meio do cartão: a borda fica rala e o recorte, irregular)
        a = rng.random() * 2 * math.pi; d = abs(rng.normal(0, 0.27)) * N
        x, y = cx0 + math.cos(a) * d, cy0 + math.sin(a) * d
        if not (12 < x < N - 12 and 12 < y < N - 12): continue
        L, W = rng.uniform(9, 17), rng.uniform(4, 7); ang = rng.random() * math.pi
        x0, x1, y0, y1 = int(max(0, x - L)), int(min(N, x + L + 1)), int(max(0, y - L)), int(min(N, y + L + 1))
        X = xx[y0:y1, x0:x1] - x; Y = yy[y0:y1, x0:x1] - y
        u = X * math.cos(ang) + Y * math.sin(ang); v = -X * math.sin(ang) + Y * math.cos(ang)
        dent = (u / L) ** 2 + (v / W) ** 2 < 1
        tom = rng.uniform(0.75, 1.15) * (0.78 + 0.3 * (1 - y / N))
        cor = np.array([0.16 + rng.uniform(-0.03, 0.05), 0.33 + rng.uniform(-0.05, 0.06), 0.10 + rng.uniform(-0.02, 0.03)]) * tom
        luz = 1 + 0.25 * (-v / W)                     # (a nervura: um lado mais claro)
        bl = rgba[y0:y1, x0:x1]
        for c in range(3): bl[..., c] = np.where(dent, np.clip(cor[c] * luz, 0, 1), bl[..., c])
        bl[..., 3] = np.where(dent, 1.0, bl[..., 3])
    return _img('folhagem', rgba[..., :3], rgba[..., 3])

# ---------------------------------------------------------------------
# AS TEXTURAS DE FOTO (dono, 22/12/2026: "eu quero que o jogo tenha esse nível de detalhe gráficos e suavidade"). Com
# FOTO=1 no ambiente, as texturas feitas por conta dão lugar às de foto CC0 de texturas_cc0/ (a cor, o relevo e a aspereza),
# e cada uma cobre o tamanho de verdade dela (em metros).
# ---------------------------------------------------------------------
FOTO = os.environ.get('FOTO', '1') == '1'          # (o padrão, desde que o dono aprovou; FOTO=0 volta às texturas feitas por conta)
PASTA_FOTO = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'texturas_cc0')
FOTOS = {  # textura do jogo → (pasta, metros que a foto cobre)
    'asfalto': ('Asphalt025C', 3.0), 'calcada': ('Concrete034', 2.2), 'intertravado': ('PavingStones099', 2.0),
    'bloquete_vermelho': ('PavingStones114', 1.6), 'paralelepipedo': ('PavingStones070', 1.6), 'reboco': ('Plaster002', 2.5),
    'descascado': ('PaintedPlaster016', 2.5), 'tijolo': ('Bricks101', 1.5), 'telha': ('RoofingTiles014A', 2.9),
    'terra': ('Ground068', 3.0), 'grama': ('Grass004', 1.4), 'concreto': ('Concrete031', 2.5), 'metal': ('Metal032', 1.0),
}


TOM_FOTO = {'calcada': (0.66, 0.64, 0.60), 'concreto': (0.78, 0.77, 0.74), 'intertravado': (0.85, 0.83, 0.80)}


def _foto(pasta, mapa, cor):
    caminho = os.path.join(PASTA_FOTO, pasta, mapa + '.jpg')
    im = bpy.data.images.load(caminho, check_existing=True)
    if not cor: im.colorspace_settings.name = 'Non-Color'
    im.pack()
    return im


def texturas_de_foto(T):
    """põe as fotos em T (a cor) e em T['_relevo'] e T['_aspereza']"""
    T['_relevo'], T['_aspereza'], T['_metros'] = {}, {}, {}
    for nome, (pasta, metros) in FOTOS.items():
        T[nome] = _foto(pasta, 'Color', True)
        T['_relevo'][nome] = _foto(pasta, 'NormalGL', False)
        T['_aspereza'][nome] = _foto(pasta, 'Roughness', False)
        T['_metros'][nome] = metros
    return T

# ---------------------------------------------------------------------
# os materiais
# ---------------------------------------------------------------------
class Materiais:
    """nome → material; `uv` é quantos metros a textura cobre (None: a UV vem pronta)"""
    def __init__(self, T):
        self.T = T; self.lista = []; self.idx = {}; self.uv = []
    def __call__(self, nome, tex=None, cor=(1, 1, 1), metros=2.0, rug=0.9, luz=None, alfa=False, metal=0.0):
        if nome in self.idx: return self.idx[nome]
        m = bpy.data.materials.new(nome)
        m.use_nodes = True
        nt = m.node_tree; b = nt.nodes['Principled BSDF']
        c = cor if len(cor) == 4 else (*cor, 1)
        b.inputs['Base Color'].default_value = c
        b.inputs['Roughness'].default_value = rug
        b.inputs['Metallic'].default_value = metal
        if tex:
            ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = self.T[tex]
            if cor != (1, 1, 1):
                mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
                mix.inputs['Factor'].default_value = 1.0
                nt.links.new(ti.outputs['Color'], mix.inputs['A']); mix.inputs['B'].default_value = c
                nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])
            else:
                nt.links.new(ti.outputs['Color'], b.inputs['Base Color'])
            fotos = self.T.get('_relevo', {})
            if tex in fotos:
                # (a foto: o relevo num Normal Map e a aspereza dela — o glTF leva os dois)
                tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = fotos[tex]
                nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tn.outputs['Color'], nm.inputs['Color'])
                nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
                tr = nt.nodes.new('ShaderNodeTexImage'); tr.image = self.T['_aspereza'][tex]
                nt.links.new(tr.outputs['Color'], b.inputs['Roughness'])
                metros = self.T['_metros'][tex]
                # (as fotos claras demais — o concreto liso é quase branco — escurecem até o tom do chão de verdade)
                tom = TOM_FOTO.get(tex)
                if tom and cor == (1, 1, 1):
                    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
                    mix.inputs['Factor'].default_value = 1.0
                    nt.links.new(ti.outputs['Color'], mix.inputs['A']); mix.inputs['B'].default_value = (*tom, 1)
                    nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])
            if alfa:
                # (o Round no alfa: o glTF sai com alphaMode MASK — recorte, sem ordenar)
                rd = nt.nodes.new('ShaderNodeMath'); rd.operation = 'ROUND'
                nt.links.new(ti.outputs['Alpha'], rd.inputs[0]); nt.links.new(rd.outputs[0], b.inputs['Alpha'])
        if alfa:
            try: m.surface_render_method = 'DITHERED'
            except Exception: pass
        if luz:
            b.inputs['Emission Color'].default_value = (*luz[:3], 1)
            b.inputs['Emission Strength'].default_value = luz[3] if len(luz) > 3 else 1.0
        i = len(self.lista); self.lista.append(m); self.idx[nome] = i; self.uv.append(metros if tex else 1.0)
        return i

# ---------------------------------------------------------------------
# o construtor: tudo num bmesh só
# ---------------------------------------------------------------------
class Construtor:
    def __init__(self, MAT):
        self.bm = bmesh.new(); self.MAT = MAT
        self.uvpronta = {}               # face → [(u,v)...] (a pichação, o letreiro)
        self.vetados = []                # (x0, x1, y0, y1) no tabuleiro, em m: onde o recheio não põe nada (a quadra, o campo, o parquinho)
        self.normais = {}                # face → a normal de cada canto (as peças de ferramentas/modelos)
        self.extras = []                 # objetos que entram no fim (o texto 3D)
        self.pegadas = []                # (polígono xy, altura, bloqueia) — a máscara e a câmera
        self.pisos = []                  # (polígono xy, altura do piso) — a calçada
        self.postes = []                 # (x, y, xl, yl) — as luzes da noite
        self.bm.faces.layers.int.new('fixa')

    def face(self, pts, mat, uv=None):
        vs = [self.bm.verts.new(p) for p in pts]
        f = self.bm.faces.new(vs); f.material_index = mat
        if uv: self.uvpronta[f] = uv
        return f

    def caixa(self, cx, cy, z0, sx, sy, sz, mat, rot=0.0, topo=True, base=False, mats=None):
        """caixa com o centro do chão em (cx, cy, z0); `mats`: {lado: mat} (frente = −y local)"""
        c, s = math.cos(rot), math.sin(rot)
        def P(x, y, z): return (cx + x * c - y * s, cy + x * s + y * c, z0 + z)
        hx, hy = sx / 2, sy / 2
        v = [P(-hx, -hy, 0), P(hx, -hy, 0), P(hx, hy, 0), P(-hx, hy, 0),
             P(-hx, -hy, sz), P(hx, -hy, sz), P(hx, hy, sz), P(-hx, hy, sz)]
        m = mats or {}
        lados = {'frente': (0, 1, 5, 4), 'dir': (1, 2, 6, 5), 'tras': (2, 3, 7, 6), 'esq': (3, 0, 4, 7)}
        for k, (a, b, cc, d) in lados.items(): self.face([v[a], v[b], v[cc], v[d]], m.get(k, mat))
        if topo: self.face([v[4], v[5], v[6], v[7]], m.get('topo', mat))
        if base: self.face([v[3], v[2], v[1], v[0]], m.get('base', mat))

    def cilindro(self, cx, cy, z0, r, h, mat, lados=8, r2=None, topo=True):
        r2 = r if r2 is None else r2
        a = [2 * math.pi * k / lados for k in range(lados)]
        b0 = [(cx + r * math.cos(t), cy + r * math.sin(t), z0) for t in a]
        b1 = [(cx + r2 * math.cos(t), cy + r2 * math.sin(t), z0 + h) for t in a]
        for k in range(lados):
            j = (k + 1) % lados
            self.face([b0[k], b0[j], b1[j], b1[k]], mat)
        if topo: self.face(b1, mat)

    def prisma(self, pts_base, z0, h, mat, topo=True, mat_topo=None):
        """extrusão de um polígono (anti-horário visto de cima)"""
        n = len(pts_base)
        for k in range(n):
            (x0, y0), (x1, y1) = pts_base[k], pts_base[(k + 1) % n]
            self.face([(x0, y0, z0), (x1, y1, z0), (x1, y1, z0 + h), (x0, y0, z0 + h)], mat)
        if topo: self.face([(x, y, z0 + h) for x, y in pts_base], mat if mat_topo is None else mat_topo)

    def peca(self, d, x, y, rumo, z=0.0, mapa=None):
        """a peça pronta da oficina (ferramentas/modelos) no lugar dela; `mapa(nome do material)` → o índice na cena"""
        c, s = math.cos(rumo), math.sin(rumo); vs = [self.bm.verts.new((x + a * c - b * s, y + a * s + b * c, z + h)) for a, b, h in d['v']]
        ms = [mapa(n) for n in d['mats']]; folha = [i for i, n in enumerate(d['mats']) if n in ('pecas', 'copa', 'malha', 'led') or n in d.get('gastas', ())]
        for q, m, uv, nn in zip(d['f'], d['m'], d['uv'], d['n']):
            try: f = self.bm.faces.new([vs[i] for i in q])
            except ValueError: continue                      # (a mesma face duas vezes)
            f.material_index = ms[m]; f.smooth = True; self.normais[f] = [(a * c - b * s, a * s + b * c, h) for a, b, h in nn]
            if m in folha: self.uvpronta[f] = uv
            if d['mats'][m] == 'copa':                       # (o cartão da copa vale dos dois lados com a MESMA luz: as costas são outra face, um dedo atrás — o jogo desenha todo material dos dois lados)
                f.normal_update(); w = f.normal * .008
                g = self.bm.faces.new([self.bm.verts.new(vs[i].co - w) for i in reversed(q)]); g.material_index = ms[m]; g.smooth = True; self.normais[g] = self.normais[f][::-1]; self.uvpronta[g] = uv[::-1]

    def quad(self, p0, p1, p2, p3, mat, uv=None): return self.face([p0, p1, p2, p3], mat, uv)

    def tubo(self, p0, p1, r, mat, lados=4):
        """haste entre dois pontos (o fio, o ferro, o cano)"""
        p0, p1 = Vector(p0), Vector(p1); d = p1 - p0
        if d.length < 1e-6: return
        z = d.normalized(); x = z.orthogonal().normalized(); y = z.cross(x)
        anel = lambda p: [p + (x * math.cos(2 * math.pi * k / lados) + y * math.sin(2 * math.pi * k / lados)) * r for k in range(lados)]
        a, b = anel(p0), anel(p1)
        for k in range(lados):
            j = (k + 1) % lados
            self.face([a[k], a[j], b[j], b[k]], mat)

    def bloqueia(self, pts, altura=3.0):
        self.pegadas.append((pts, altura))

    def piso(self, pts, altura):
        self.pisos.append((pts, altura))

    def texto(self, txt, x, y, z, tam, rot, mat_nome, prof=0.03, grosso=0.0):
        """o letreiro em 3D (a fonte do Blender), de pé, virado pra frente (−y local); `grosso` engorda a letra (o negrito)"""
        cu = bpy.data.curves.new('txt', 'FONT'); cu.body = txt; cu.size = tam; cu.extrude = prof
        if grosso: cu.offset = grosso
        cu.resolution_u = 2
        cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
        ob = bpy.data.objects.new('txt', cu); bpy.context.collection.objects.link(ob)
        ob.rotation_euler = (math.pi / 2, 0, rot); ob.location = (x, y, z)
        mat = self.MAT.lista[mat_nome] if isinstance(mat_nome, int) else self.MAT.lista[self.MAT.idx[mat_nome]]
        ob.data.materials.append(mat)
        self.extras.append(ob)

    def terminar(self, nome='cena'):
        """vira objeto; as UVs do mundo; o texto junta"""
        bm = self.bm
        bm.normal_update()          # (sem isto a cena que não tem árvore ficava com a direção das faces zerada, e a textura do chão virava listra)
        uvl = bm.loops.layers.uv.new('UVMap')
        for f in bm.faces:
            if f in self.uvpronta:
                for l, uv in zip(f.loops, self.uvpronta[f]): l[uvl].uv = uv
                continue
            m = self.MAT.uv[f.material_index] if f.material_index < len(self.MAT.uv) else 1.0
            mu, mv = m if isinstance(m, tuple) else (m, m)
            n = f.normal
            ax = max(range(3), key=lambda i: abs(n[i]))
            for l in f.loops:
                p = l.vert.co
                if ax == 2: u, v = p.x, p.y
                elif ax == 0: u, v = p.y * (1 if n.x > 0 else -1), p.z
                else: u, v = p.x * (-1 if n.y > 0 else 1), p.z
                l[uvl].uv = (u / mu, v / mv)
        # (as peças da oficina, ferramentas/modelos: a chapa do carro é lisa; a normal de cada canto vem pronta)
        nn = [(0.0, 0.0, 0.0)] * sum(len(f.loops) for f in bm.faces) if self.normais else None; k = 0
        for f in bm.faces if nn else ():
            for i, n in enumerate(self.normais.get(f, ())): nn[k + i] = n
            k += len(f.loops)
        me = bpy.data.meshes.new(nome)
        bm.to_mesh(me); bm.free()
        if nn: me.normals_split_custom_set(nn)
        for m in self.MAT.lista: me.materials.append(m)
        ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
        if self.extras:
            bpy.ops.object.select_all(action='DESELECT')
            for e in self.extras:
                e.select_set(True); bpy.context.view_layer.objects.active = e
                bpy.ops.object.convert(target='MESH')
            for e in self.extras: e.select_set(True)
            ob.select_set(True); bpy.context.view_layer.objects.active = ob
            bpy.ops.object.join()
        return ob

# ---------------------------------------------------------------------
# a máscara, as alturas, o piso
# ---------------------------------------------------------------------
def _dentro(px, py, pts):
    d = False; n = len(pts)
    for i in range(n):
        x0, y0 = pts[i]; x1, y1 = pts[(i + 1) % n]
        if (y0 > py) != (y1 > py) and px < x0 + (py - y0) / (y1 - y0) * (x1 - x0): d = not d
    return d

def grades(K):
    """a máscara (1 anda), a altura (dm) e o piso (cm) de cada célula de 8 px"""
    anda = np.ones((ROWS, COLS), dtype=np.uint8); alt = np.zeros((ROWS, COLS), dtype=np.int32)
    piso = np.zeros((ROWS, COLS), dtype=np.int32)
    cx = (np.arange(COLS) + 0.5) * CEL / PX; cy = (np.arange(ROWS) + 0.5) * CEL / PX
    def raster(pts, fn):
        xs = [p[0] for p in pts]; ys = [-p[1] for p in pts]
        k0 = max(0, int(min(xs) * PX / CEL) - 1); k1 = min(COLS - 1, int(max(xs) * PX / CEL) + 1)
        r0 = max(0, int(min(ys) * PX / CEL) - 1); r1 = min(ROWS - 1, int(max(ys) * PX / CEL) + 1)
        for r in range(r0, r1 + 1):
            for k in range(k0, k1 + 1):
                if _dentro(cx[k], -cy[r], pts): fn(r, k)
    for pts, h in K.pisos:
        raster(pts, lambda r, k, h=h: piso.__setitem__((r, k), int(round(h * 100))))
    for pts, h in K.pegadas:
        def f(r, k, h=h):
            anda[r, k] = 0; alt[r, k] = max(alt[r, k], int(round(h * 10)))
        raster(pts, f)
        # (o que é fino demais pra pegar o centro de uma célula ainda bloqueia a célula onde está)
        mx = sum(p[0] for p in pts) / len(pts); my = -sum(p[1] for p in pts) / len(pts)
        k, r = int(mx * PX / CEL), int(my * PX / CEL)
        if 0 <= k < COLS and 0 <= r < ROWS: anda[r, k] = 0; alt[r, k] = max(alt[r, k], int(round(h * 10)))
    return anda, alt, piso

def mascara_txt(anda):
    linhas = []
    for r in range(ROWS):
        runs = []; atual = 0; cont = 0
        for k in range(COLS):
            v = int(anda[r, k])
            if v == atual: cont += 1
            else: runs.append(cont); atual = v; cont = 1
        runs.append(cont); linhas.append(','.join(map(str, runs)))
    return ';'.join(linhas)

def rle_txt(arr):
    """linha a linha, pares valor*vezes (a altura em dm, o piso em cm)"""
    out = []
    for r in range(arr.shape[0]):
        runs = []; atual = int(arr[r, 0]); cont = 0
        for v in arr[r]:
            v = int(v)
            if v == atual: cont += 1
            else: runs.append(f'{atual}*{cont}' if cont > 1 else str(atual)); atual = v; cont = 1
        runs.append(f'{atual}*{cont}' if cont > 1 else str(atual)); out.append(','.join(runs))
    return ';'.join(out)

# ---------------------------------------------------------------------
# a cena: limpar, exportar, a foto de cima
# ---------------------------------------------------------------------
def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def exportar_glb(caminho, ob):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=caminho, export_format='GLB', use_selection=True,
                              export_image_format='JPEG', export_jpeg_quality=82,
                              export_apply=True, export_yup=True, export_texcoords=True,
                              export_normals=True, export_materials='EXPORT', export_cameras=False, export_lights=False,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
                              export_draco_position_quantization=17,      # (com 14, a posição arredondava em 1,2 cm: o letreiro afundava na chapa)
                              export_draco_normal_quantization=8,
                              export_draco_texcoord_quantization=10)

CHAO = ('asfalto', 'calcada', 'intertravado', 'terra', 'grama', 'paralelepipedo', 'viela', 'quadra', 'quadra_az', 'concreto')

def variar_chao():
    """a mancha larga de tom no chão (só pra renderizar a foto de cima e as vistas: o glTF já
    saiu; no jogo, quem faz isto é o shader do briga3d.js, com o ladrilho espelhado ao acaso)"""
    for m in bpy.data.materials:
        if m.name.split('.')[0] not in CHAO or not m.use_nodes or m.get('variado'): continue
        nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
        if not b or not b.inputs['Base Color'].links: continue
        orig = b.inputs['Base Color'].links[0].from_socket
        geo = nt.nodes.new('ShaderNodeNewGeometry')
        # (a mesma foto de novo, girada e 2,7 vezes maior, misturada em manchas: de cima, o ladrilho repetido some)
        ti = next((n for n in nt.nodes if n.type == 'TEX_IMAGE' and n.outputs['Color'].links and n.image and n.image.colorspace_settings.name != 'Non-Color'), None)
        if ti and m.name.split('.')[0] in ('terra', 'grama', 'asfalto', 'concreto', 'viela'):
            uvn = nt.nodes.new('ShaderNodeUVMap'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, 0.65); mp.inputs['Scale'].default_value = (0.37, 0.37, 0.37)
            t2 = nt.nodes.new('ShaderNodeTexImage'); t2.image = ti.image; nt.links.new(uvn.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t2.inputs['Vector'])
            nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.45; nt.links.new(geo.outputs['Position'], nz.inputs['Vector'])
            f = nt.nodes.new('ShaderNodeMapRange'); f.inputs['From Min'].default_value = 0.35; f.inputs['From Max'].default_value = 0.65; nt.links.new(nz.outputs['Fac'], f.inputs['Value'])
            mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; nt.links.new(f.outputs['Result'], mx.inputs['Factor'])
            for l in [l for l in ti.outputs['Color'].links]: alvo = l.to_socket; nt.links.new(mx.outputs['Result'], alvo)
            nt.links.new(ti.outputs['Color'], mx.inputs['A']); nt.links.new(t2.outputs['Color'], mx.inputs['B'])
            if orig.node == ti: orig = mx.outputs['Result']
        ruidos = []
        for esc, peso in ((1 / 23.0, 0.65), (1 / 7.0, 0.35)):
            nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = esc
            try: nz.noise_dimensions = '3D'
            except Exception: pass
            nt.links.new(geo.outputs['Position'], nz.inputs['Vector'])
            ruidos.append((nz, peso))
        soma = nt.nodes.new('ShaderNodeMath'); soma.operation = 'MULTIPLY_ADD'
        nt.links.new(ruidos[0][0].outputs['Fac'], soma.inputs[0]); soma.inputs[1].default_value = 0.65
        soma2 = nt.nodes.new('ShaderNodeMath'); soma2.operation = 'MULTIPLY'
        nt.links.new(ruidos[1][0].outputs['Fac'], soma2.inputs[0]); soma2.inputs[1].default_value = 0.35
        nt.links.new(soma2.outputs[0], soma.inputs[2])
        mr = nt.nodes.new('ShaderNodeMapRange')
        mr.inputs['From Min'].default_value = 0.3; mr.inputs['From Max'].default_value = 0.7
        mr.inputs['To Min'].default_value = 0.78; mr.inputs['To Max'].default_value = 1.14
        nt.links.new(soma.outputs[0], mr.inputs['Value'])
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0
        nt.links.new(orig, mix.inputs['A']); nt.links.new(mr.outputs['Result'], mix.inputs['B'])
        nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])
        m['variado'] = 1

def foto_de_cima(caminho, amostras=24, noite=False, exposicao=0.0):
    """a foto da cena de cima (1536 × 1024), como a de drone das cenas antigas"""
    # (na foto de cima a copa ganha um pouco de luz própria: o Cycles escurece o cartão que tem a normal emprestada do volume. O modelo já saiu)
    cp = bpy.data.materials.get('copa')
    if cp: nt = cp.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].links and nt.links.new(b.inputs['Base Color'].links[0].from_socket, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .45
    variar_chao()
    sc = bpy.context.scene
    cam = bpy.data.cameras.new('cima'); cam.type = 'ORTHO'; cam.ortho_scale = W
    # (a largura W é a da foto: no sensor automático o Blender põe a escala no lado maior, e no quadro mais alto que largo
    # — o do Castelão, 614 × 644 m — a foto saía 5% maior, cortando 15 m de cada beira)
    cam.sensor_fit = 'HORIZONTAL'
    co = bpy.data.objects.new('cima', cam); sc.collection.objects.link(co)
    co.location = (W / 2, -H / 2, 80); co.rotation_euler = (0, 0, 0); sc.camera = co
    sol = bpy.data.lights.new('sol', 'SUN'); sol.energy = 1.2 if noite else 4.2; sol.angle = 0.03
    so = bpy.data.objects.new('sol', sol); sc.collection.objects.link(so)
    so.rotation_euler = (math.radians(38), math.radians(-22), math.radians(30))
    w = bpy.data.worlds.new('ceu'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.55, 0.62, 0.72, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35 if noite else 0.9
    sc.render.engine = 'CYCLES'; sc.cycles.samples = amostras; sc.cycles.use_denoising = True
    sc.render.resolution_x = W_PX; sc.render.resolution_y = H_PX; sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = exposicao
    sc.render.filepath = caminho
    bpy.ops.render.render(write_still=True)

def vistas(prefixo, pontos, amostras=12, larg=960, alt=600, lente=24):
    """fotos de conferência da altura de quem está na rua: [(x, y, z, alvo_x, alvo_y, alvo_z), ...] em m do Blender"""
    variar_chao()
    sc = bpy.context.scene
    if not sc.world:
        w = bpy.data.worlds.new('ceu'); sc.world = w; w.use_nodes = True
        w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.62, 0.70, 0.80, 1)
        w.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0
    if not any(o.type == 'LIGHT' for o in sc.objects):
        sol = bpy.data.lights.new('sol', 'SUN'); sol.energy = 4.0; sol.angle = 0.03
        so = bpy.data.objects.new('sol', sol); sc.collection.objects.link(so)
        so.rotation_euler = (math.radians(45), math.radians(-20), math.radians(35))
    cam = bpy.data.cameras.new('vista'); cam.lens = lente
    co = bpy.data.objects.new('vista', cam); sc.collection.objects.link(co); sc.camera = co
    sc.render.engine = 'CYCLES'; sc.cycles.samples = amostras; sc.cycles.use_denoising = True
    sc.render.resolution_x = larg; sc.render.resolution_y = alt; sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = 'Standard'
    for i, (x, y, z, ax, ay, az) in enumerate(pontos):
        co.location = (x, y, z)
        d = Vector((ax - x, ay - y, az - z))
        co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = '%s_%d.png' % (prefixo, i)
        bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(co)

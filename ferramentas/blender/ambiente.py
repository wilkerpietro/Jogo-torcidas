"""
A BORDA E O RECHEIO DA CENA (25/12/2026)

O dono: "todas as cenas terão cavaletes e grades que limitarão as cenas nas respectivas bordas pro jogador entender que dali não passa";
"Crie mais variedade de ambientes na rua como mais barracas, mais artefatos de praça, mais artefatos urbanos no geral".

As duas funções leem ONDE SE ANDA (as pegadas que a cena já pôs no construtor) e valem pra qualquer cena do Blender. Chame antes do
`K.terminar(...)`, nesta ordem:
    A.fechar_bordas(K, M, rnd)                      cada trecho andável que chega na beira do tabuleiro ganha gradil, cavalete, barreira (a 85 cm da beira, pra aparecer também na foto de cima)
    A.mobiliar(K, M, rnd, 'popular', 12, 4, livres) 12 peças encostadas nas paredes e 4 no aberto; `livres`: [(x, y, raio)] em px, sem nada
"""
import math
import numpy as np
import base as B, pecas as P

C = B.CEL / B.PX                                             # a célula, em metros
LARG = {'gradil_leve': 2.06, 'cavalete_placa': 1.98, 'cavalete': 1.46, 'barreira': 2.08, 'cone': .5}

def fechar_bordas(K, M, rnd):
    anda, _, piso = B.grades(K); R, Q = anda.shape; total = 0
    lados = (('o', anda[:, 1], piso[:, 1], lambda t: (.85, t), 0.0), ('l', anda[:, -2], piso[:, -2], lambda t: (B.W - .85, t), math.pi), ('n', anda[1], piso[1], lambda t: (t, .85), -math.pi / 2), ('s', anda[-2], piso[-2], lambda t: (t, B.H - .85), math.pi / 2))
    for nome, linha, pi, em, rumo in lados:
        i = 0; n = len(linha)
        while i < n:
            if not linha[i]: i += 1; continue
            j = i
            while j < n and linha[j]: j += 1
            a, b = i * C, min(j * C, B.W if nome in 'ns' else B.H); L = b - a; i = j
            q = [em(a), em(b)]; e = .85; x0, x1 = min(p[0] for p in q), max(p[0] for p in q); y0, y1 = min(p[1] for p in q), max(p[1] for p in q)
            dx, dy = (e, 0) if nome in 'ol' else (0, e)
            K.bloqueia([(x0 - dx, -(y0 - dy)), (x1 + dx * .4, -(y0 - dy)), (x1 + dx * .4, -(y1 + dy * .4)), (x0 - dx, -(y1 + dy * .4))] if nome in 'on' else [(x0 - dx * .4, -(y0 - dy * .4)), (x1 + dx, -(y0 - dy * .4)), (x1 + dx, -(y1 + dy)), (x0 - dx * .4, -(y1 + dy))], 1.1)
            # a fila: na boca de rua, a placa no meio e a mistura dos lados; na beira comprida, o gradil com um cavalete a cada seis
            fila = []; soma = 0.0; k = rnd.randrange(3); ordem = ('barreira', 'cavalete', 'gradil_leve') if L < 22 else ('gradil_leve',) * 5 + ('cavalete_placa',)
            while True:
                t = ordem[(len(fila) + k) % len(ordem)]
                if soma + LARG[t] > L: t = next((u for u in ('cavalete', 'cone') if soma + LARG[u] <= L), None)
                if not t: break
                fila.append(t); soma += LARG[t]
            if L < 22 and len(fila) > 2: m = len(fila) // 2; soma += LARG['cavalete_placa'] - LARG[fila[m]]; fila[m] = 'cavalete_placa'
            vao = max(0.0, L - soma) / max(1, len(fila)); t = a + vao / 2
            for f in fila:
                x, y = em(t + LARG[f] / 2); c = min(n - 1, int((t + LARG[f] / 2) / C)); P.por_peca(K, M, f, x, -y, rumo + (0 if f != 'cavalete' else rnd.uniform(-.12, .12)), oz=pi[c] / 100, bloqueia=False); t += LARG[f] + vao; total += 1
    print('   borda: %d peças' % total)

ENCOSTO = {
    'popular': ['obra', 'barraca_frutas', 'sofa_velho', 'cadeiras_calcada', 'barraca_pastel', 'pneus', 'carroca', 'container_lixo', 'cachorro', 'capelinha', 'bicicleta', 'geladeira_velha', 'barraca_milho', 'vaso', 'placa_vende', 'carrinho_mao', 'barraca_churros', 'armario_telefone', 'chaveiro', 'banco_madeira'],
    'medio': ['banca_jornal', 'canteiro', 'barraca_flores', 'container_lixo', 'bicicletario', 'chaveiro', 'banco_madeira', 'hidrante', 'barraca_acai', 'caixa_correio', 'vaso', 'reciclagem', 'armario_telefone', 'ponto_taxi', 'barraca_celular', 'cachorro', 'placa_proibido', 'bicicleta', 'bike_cafe', 'orelhao'],
    'comercio': ['banca_jornal', 'barraca_celular', 'chaveiro', 'barraca_brinquedos', 'barraca_churros', 'reciclagem', 'barraca_acai', 'bicicletario', 'barraca_pastel', 'container_lixo', 'barraca_flores', 'caixa_correio', 'vaso', 'barraca_coco', 'orelhao', 'banco_madeira']}
ENCOSTO['praia'] = ['barraca_coco', 'reciclagem', 'barraca_milho', 'bicicletario', 'barraca_acai', 'banco_madeira', 'carrinho_picole', 'container_lixo', 'barraca_pastel', 'cachorro', 'vaso', 'bicicleta']
ENCOSTO['estacao'] = ['banca_jornal', 'barraca_celular', 'maquina_bilhete', 'barraca_churros', 'reciclagem', 'banco_estacao', 'barraca_pastel', 'orelhao', 'bicicletario', 'caixa_correio', 'barraca_flores', 'vaso', 'hidrante', 'banco_madeira']
ABERTO = {
    'praia': ['guarda_sol_praia', 'carrinho_picole', 'barraca_coco', 'guarda_sol_praia', 'pranchas', 'guarda_sol_praia', 'barraca_milho'],
    'estacao': ['barraca_brinquedos', 'vaso', 'barraca_milho', 'relogio_praca', 'canteiro', 'bike_cafe', 'bebedouro'],
    'popular': ['barraca_coco', 'mesa_xadrez', 'barraca_churros', 'pneus', 'busto', 'barraca_brinquedos', 'cachorro', 'barraca_milho'],
    'medio': ['pergolado', 'relogio_praca', 'mesa_xadrez', 'bike_cafe', 'mesa_pingue', 'canteiro', 'bebedouro', 'palco', 'busto', 'barraca_brinquedos', 'reciclagem', 'barraca_coco'],
    'comercio': ['relogio_praca', 'canteiro', 'bike_cafe', 'barraca_brinquedos', 'vaso', 'barraca_milho', 'bebedouro']}

def mobiliar(K, M, rnd, tema, encosto=12, aberto=4, livres=(), so_calcada=True):
    import catalogo
    anda, alt, piso = B.grades(K); R, Q = anda.shape; ocupa = anda.astype(bool).copy(); livre = ocupa.copy()
    for x, y, r in livres:
        yy, xx = np.mgrid[0:R, 0:Q]; livre &= ((xx * 8 + 4 - x) ** 2 + (yy * 8 + 4 - y) ** 2) > r * r
    for x0, x1, y0, y1 in K.vetados: livre[max(0, int(y0 / C)):max(0, int(math.ceil(y1 / C))), max(0, int(x0 / C)):max(0, int(math.ceil(x1 / C)))] = False
    postos = []; feitos = []
    def bloco(x0, x1, y0, y1): return max(0, int(y0 / C)), min(R, int(math.ceil(y1 / C))), max(0, int(x0 / C)), min(Q, int(math.ceil(x1 / C)))
    def todo(g, x0, x1, y0, y1):
        if x0 < 1.6 or y0 < 1.6 or x1 > B.W - 1.6 or y1 > B.H - 1.6: return False
        a, b, c, d = bloco(x0, x1, y0, y1); return b > a and d > c and bool(g[a:b, c:d].all())
    def caixa(nome):
        p = [q for pol in catalogo.fazer(nome)['pegada'] for q in pol]; return min(q[0] for q in p), max(q[0] for q in p), max(abs(q[1]) for q in p)
    def girar(x, y, n, f0, f1, l):
        """o retângulo, no tabuleiro, de f0 a f1 na direção n e l pros lados"""
        nx, ny = n; xs = (x + nx * f0 - abs(ny) * l, x + nx * f1 + abs(ny) * l, x + nx * f0 + abs(ny) * l, x + nx * f1 - abs(ny) * l); ys = (y + ny * f0 - abs(nx) * l, y + ny * f1 + abs(nx) * l, y + ny * f0 + abs(nx) * l, y + ny * f1 - abs(nx) * l); return min(xs), max(xs), min(ys), max(ys)
    def por(nome, x, y, n, ret, folga):
        z = piso[min(R - 1, int(y / C)), min(Q - 1, int(x / C))] / 100; P.por_peca(K, M, nome, x, -y, math.atan2(-n[1], n[0]), rnd.choice(M['carro']) if nome == 'bicicleta' else None, oz=z); a, b, c, d = bloco(*ret); ocupa[a:b, c:d] = False; postos.append((x, y, folga)); feitos.append(nome)
    longe = lambda x, y, d: all(math.hypot(x - a, y - b) > max(d, e) for a, b, e in postos)
    cel = np.argwhere(livre & ((piso > 0) if so_calcada else True)); lista = ENCOSTO[tema][:]; rnd.shuffle(lista); fixo = alt >= 18
    for i in range(encosto):
        nome = lista[i % len(lista)]; f0, f1, l = caixa(nome)
        for _ in range(500):
            if not len(cel): break
            r, c = cel[rnd.randrange(len(cel))]; x, y = c * C + .3, r * C + .3; n = rnd.choice(((1, 0), (-1, 0), (0, 1), (0, -1)))
            # (encosta: anda pra trás até achar a parede alta)
            t = 0.0; ok = False
            while t < 4.0:
                a, b = int((y - n[1] * t) / C), int((x - n[0] * t) / C)
                if not (0 <= a < R and 0 <= b < Q): break
                if not anda[a, b]: ok = bool(fixo[a, b]); break
                t += .15
            if not ok: continue
            x, y = x - n[0] * (t - .75 + f0), y - n[1] * (t - .75 + f0); corpo = girar(x, y, n, f0, f1, l)
            if not todo(ocupa & livre, *corpo) or not todo(ocupa, *girar(x, y, n, f1, f1 + 2.6, l + .3)) or not longe(x, y, 5.0): continue
            if so_calcada and piso[int(y / C), int(x / C)] <= 0: continue
            por(nome, x, y, n, corpo, 5.0); break
    lista = ABERTO[tema][:]; rnd.shuffle(lista); cel = np.argwhere(livre & (piso > 0)); k = 0
    for i in range(aberto):
        nome = lista[i % len(lista)]; f0, f1, l = caixa(nome)
        for _ in range(400):
            if not len(cel): break
            r, c = cel[rnd.randrange(len(cel))]; x, y = c * C + .3, r * C + .3; n = rnd.choice(((1, 0), (-1, 0), (0, 1), (0, -1)))
            if longe(x, y, 7.0) and todo(ocupa & livre, *girar(x, y, n, f0 - 2.2, f1 + 2.2, l + 2.2)): por(nome, x, y, n, girar(x, y, n, f0, f1, l), 7.0); break
    print('   recheio: %d peças: %s' % (len(feitos), ', '.join(feitos)))

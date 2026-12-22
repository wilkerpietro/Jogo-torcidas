#!/usr/bin/env python3
"""Importa os desenhos de mascote das torcidas (PNG com fundo transparente).

    python3 -I ferramentas/importar_mascotes.py <pasta com uma subpasta por torcida>

Grava img/mascotes/<id>-<n>.webp e a lista em dados/mascotes.js. A tabela
diz de quem é cada pasta e onde cada desenho vai: `costas` (as peças da
coleção, na ordem) e `coxa` (o calção e a calça: rostos e emblemas, que se
leem pequenos). Desenho fora da tabela não entra.
"""
import json, os, sys, unicodedata
from PIL import Image
import numpy as np
from scipy import ndimage

TABELA = {   # pasta: (id da torcida, costas, coxa)
    'bamor': ('bamor', [1, 3, 2], [3]),
    'camisa 12 vitoria': ('camisa_12_do_vitoria', [2, 1], [2]),
    'cearamor': ('cearamor', [4, 7, 1, 5, 2], [3]),
    'comando alvinegro': ('comando_alvinegro', [1, 2], [2]),
    'comando alvirrubro': ('comando_alvirrubro', [1, 3, 2], [1]),
    'dragoes da fiel': ('dragoes_da_fiel', [3, 2, 1], [1]),
    'esporao do galo': ('esporao_do_galo', [1, 2], [2]),
    'esquadrao colorado': ('esquadrao_colorado', [1], []),
    'faccao jovem paysandu': ('faccao_jovem_paysandu', [1, 2], [2]),
    'faccao jovem': ('faccao_jovem', [2, 1, 3, 4], [1]),
    'falange coral': ('falange_coral', [1, 2, 3], [2]),
    'falange tricolor': ('falange_tricolor', [3, 2], [1]),
    'forca jovem cavalina': ('forca_jovem_cavalina', [1], []),
    'forca jovem guarany': ('forca_jovem_guarany', [1, 3, 2], [2]),
    'furia botafogo pb': ('furia_do_botafogo_pb', [1, 2], [2]),
    'furia icasiana': ('furia_icasiana', [1, 2, 3], [3]),
    'furia jovem baraunas': ('furia_jovem_baraunas', [1, 2], [2]),
    'furia jovem ypiranga': ('furia_jovem_ypiranga', [1], []),
    'garra alvinegra': ('garra_alvinegra', [1, 3, 5, 2], [5]),
    'garra crb': ('garra', [1, 2], [2]),
    'gavirmaos': ('gavirmaos', [1, 2], [1]),
    'inferno coral': ('inferno_coral', [2, 3, 1], [2]),
    'jovem garra tricolor': ('jovem_garra_tricolor', [3, 4, 2, 1], [4]),
    'jovem sport': ('jovem_sport', [4, 3, 5, 1, 2], [5]),
    'leoes da tuf': ('leoes_da_tuf', [3, 1, 2, 4], [3]),
    'mafia vermelha': ('mafia_vermelha', [1, 4, 5, 3], [2]),
    'mancha azul csa': ('mancha_azul_do_csa', [3, 1], [2]),
    'mancha negra asa': ('mancha_negra_do_asa', [1, 3, 2], [1]),
    'mofi': ('mofi', [4, 5, 3, 2], [1]),
    # o 1 da motofolia fica fora: traz um xingamento homofóbico escrito no desenho
    'motofolia': ('motofolia', [2], []),
    'os imbativeis': ('os_imbativeis', [2, 1], [2]),
    'pavilhao 6': ('pavilhao_6', [1], []),
    'remista': ('remista', [1, 3, 6, 5, 2, 4], [6]),
    'sangue azul csa': ('sangue_azul', [1, 2], [1]),
    'terror bicolor': ('terror_bicolor', [3, 2, 5, 1, 4], [7]),
    'terror tricolor': ('terror_tricolor', [2, 1], [2]),
    'torcida jovem botafogo pb': ('jovem_do_botafogo_pb', [1], []),
    'torcida jovem do galo': ('torcida_jovem_do_galo', [4, 1, 5, 3], [4]),
    'torcida jovem tricolor': ('jovem_tricolor', [2], [1]),
    'trovao azul': ('trovao_azul', [1, 2], [2]),
    'tubaroes da fiel': ('tubaroes_da_fiel', [1], []),
}
LADO = 360      # px do lado maior: nas costas ele ocupa uns 150 no atlas
LADO_COXA = 160


def simples(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)).lower().strip()


def limpar(im):
    """tira os farelos do recorte, corta a sobra e esmaece o lado que veio cortado reto"""
    a = np.array(im.convert('RGBA'))
    al = a[..., 3].astype(float)
    rot, n = ndimage.label(al > 40)
    if n > 1:
        area = ndimage.sum(al > 40, rot, range(1, n + 1))
        farelo = np.concatenate(([False], area < area.max() * 0.02))[rot]
        firme = (rot > 0) & ~farelo
        al[ndimage.binary_dilation(farelo, iterations=2) & ~firme] = 0
        al[(rot == 0) & (al < 40)] *= 0.5
    ys, xs = np.where(al > 40)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    a, al = a[y0:y1, x0:x1], al[y0:y1, x0:x1]
    h, w = al.shape
    y, x = np.mgrid[0:h, 0:w].astype(float)
    f = np.ones((h, w))
    if (al[-2] > 120).mean() > 0.34: f = np.minimum(f, (h - y) / (h * 0.10))
    if (al[:, 1] > 120).mean() > 0.30: f = np.minimum(f, x / (w * 0.06))
    if (al[:, -2] > 120).mean() > 0.30: f = np.minimum(f, (w - x) / (w * 0.06))
    a[..., 3] = (al * np.clip(f, 0, 1)).astype('uint8')
    return Image.fromarray(a)


def main(pasta):
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    saida = os.path.join(raiz, 'img', 'mascotes')
    os.makedirs(saida, exist_ok=True)
    lista, total = {}, 0
    for base, dirs, _ in os.walk(pasta):
        for d in dirs:
            if simples(d) not in TABELA: continue
            tid, costas, coxa = TABELA[simples(d)]
            for tipo, nums, lado in (('', costas, LADO), ('c', coxa, LADO_COXA)):
                for n in nums:
                    im = limpar(Image.open(os.path.join(base, d, f'{n}.png')))
                    im.thumbnail((lado, lado), Image.LANCZOS)
                    destino = os.path.join(saida, f'{tid}-{n}{tipo}.webp')
                    im.save(destino, quality=86, method=4)
                    total += os.path.getsize(destino)
            lista[tid] = {'costas': costas, 'coxa': coxa}
    faltam = sorted(v[0] for v in TABELA.values() if v[0] not in lista)
    gravar(raiz, lista)
    print(len(lista), 'torcidas,', sum(len(v['costas']) + len(v['coxa']) for v in lista.values()), 'arquivos,', total // 1024, 'KB; faltam:', faltam)


def gravar(raiz, lista):
    with open(os.path.join(raiz, 'dados', 'mascotes.js'), 'w', encoding='utf-8') as f:
        f.write('/* Gerado por ferramentas/importar_mascotes.py: os desenhos de img/mascotes/.\n   Vazio, as camisas usam o brasão. */\n'
                'window.TO = window.TO || {}; TO.dados = TO.dados || {};\nTO.dados.mascotes = ' + json.dumps(lista, sort_keys=True, separators=(',', ':')) + ';\n')


if __name__ == '__main__':
    main(sys.argv[1])

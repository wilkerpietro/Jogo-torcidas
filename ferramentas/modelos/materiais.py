"""OS MATERIAIS DAS PEÇAS: cor (sRGB), aspereza, metal, luz. A mesma tabela serve o Blender e o jogo (exportar.py grava no .js).
`tinta` 1 e 2: as cores que quem usa a peça escolhe (`lataria` e `lataria2` no carro, `lona` e `lona2` no pano)."""
FOLHA = 'cenario3d/img/texturas/pecas.webp'
MATERIAIS = {
    # a fachada (`dupla`: a face vale dos dois lados)
    # dentro do estádio (`led`: a folha com luz própria)
    'malha': dict(cor='#ffffff', asp=0.8, folha=FOLHA, alfa=1, dupla=1), 'acrilico': dict(cor='#cfe2ea', asp=0.08, transp=0.26), 'aluminio_p': dict(cor='#b9bec2', asp=0.35, met=0.6), 'led': dict(cor='#ffffff', asp=0.5, folha=FOLHA, alfa=1, luz='#ffffff', forca=0.85, luzfolha=1),
    # a praia e o metrô
    'palha_p': dict(cor='#b39a62', asp=1.0), 'palha_p2': dict(cor='#94794a', asp=1.0), 'corda': dict(cor='#c9ba93', asp=0.95), 'pedra_p': dict(cor='#77736c', asp=0.95), 'pedra_p2': dict(cor='#66625c', asp=0.95), 'brita': dict(cor='#6d6a66', asp=1.0),
    # a festa e as árvores
    'piso_palco': dict(cor='#514b45', asp=0.8), 'piso_palco2': dict(cor='#48433d', asp=0.8), 'compensado_n': dict(cor='#a37a4e', asp=0.8), 'madeira_esc': dict(cor='#6b4a2e', asp=0.8), 'folhas_bn': dict(cor='#7d8a45', asp=0.8),
    'copa': dict(cor='#ffffff', asp=0.85, folha=FOLHA, alfa=1, dupla=1), 'chapa': dict(cor='#3f6f9a', asp=0.5, met=0.25, tinta=1), 'tubo_t': dict(cor='#2f6b45', asp=0.45, met=0.3, tinta=1), 'arame': dict(cor='#b4b8ba', asp=0.35, met=0.8), 'casca': dict(cor='#6b5744', asp=1.0), 'casca_cl': dict(cor='#a59d8e', asp=0.95), 'ceramica': dict(cor='#6b4a3a', asp=0.4), 'fibra_az': dict(cor='#2f74b5', asp=0.4), 'compensado': dict(cor='#b98a5a', asp=0.9, tinta=1),
    # (`tinta`: 1 ou 2, a cor que quem usa a peça escolhe)
    'luz_am': dict(cor='#d98a10', asp=0.3, luz='#ff9a10', forca=1.0), 'fruta_vd': dict(cor='#6f9a35', asp=0.5), 'fruta_vm': dict(cor='#b3241c', asp=0.4), 'fruta_mg': dict(cor='#4b1f4a', asp=0.45), 'coco': dict(cor='#5f8f3a', asp=0.5), 'milho': dict(cor='#e4b92f', asp=0.6), 'oleo': dict(cor='#8a6420', asp=0.1), 'folhas': dict(cor='#3f7034', asp=0.8), 'flor_rs': dict(cor='#d9447c', asp=0.7), 'flor_lx': dict(cor='#8a4fb0', asp=0.7),
    'balde': dict(cor='#7f9aa8', asp=0.5), 'terra_p': dict(cor='#4b3526', asp=1.0), 'bronze': dict(cor='#5d4a2c', asp=0.4, met=0.8), 'saco_ci': dict(cor='#b9b2a2', asp=0.95), 'pano_velho': dict(cor='#6d4a3d', asp=1.0), 'azulejo_p': dict(cor='#9fb9c9', asp=0.3),
    'saco_az': dict(cor='#22466f', asp=0.45), 'papelao': dict(cor='#a07d52', asp=0.95), 'granito': dict(cor='#4a4846', asp=0.35), 'telha': dict(cor='#a5502f', asp=0.9), 'telha2': dict(cor='#934427', asp=0.9), 'areia_p': dict(cor='#c2a678', asp=1.0),
    'lona3': dict(cor='#b3201b', asp=0.85), 'lona': dict(cor='#1d5fa8', asp=0.85, tinta=1), 'lona2': dict(cor='#f0efe9', asp=0.85, tinta=2),
    # a torcida e a cavalaria (`imagem`: a estampa que quem usa der)
    'estampa': dict(cor='#ffffff', asp=0.9, imagem=1), 'pele': dict(cor='#ece6d8', asp=0.6), 'feltro': dict(cor='#e9e4da', asp=1.0), 'bambu': dict(cor='#b99a55', asp=0.6), 'bambu_no': dict(cor='#8d7238', asp=0.7), 'dourado': dict(cor='#d3a436', asp=0.25, met=0.9), 'chama': dict(cor='#ff5a1a', asp=1.0, luz='#ff3c10', forca=3.0),
    'pelo': dict(cor='#6b3f25', asp=0.6, tinta=1), 'crina': dict(cor='#120e0c', asp=0.8), 'casco': dict(cor='#2a2420', asp=0.6), 'olho': dict(cor='#070505', asp=0.1), 'manta': dict(cor='#3d4c5e', asp=0.9), 'couro': dict(cor='#2b1a10', asp=0.55), 'uniforme': dict(cor='#4b5158', asp=0.9), 'uniforme2': dict(cor='#2b2f34', asp=0.35), 'rosto': dict(cor='#a8765a', asp=0.7),
    'plastico_t': dict(cor='#eceae5', asp=0.5, tinta=1), 'isopor': dict(cor='#efefec', asp=0.9), 'gelo': dict(cor='#cfe2ea', asp=0.25), 'brasa': dict(cor='#3a1208', asp=1.0, luz='#ff4a10', forca=1.4), 'carne': dict(cor='#5a2a17', asp=0.7), 'frango': dict(cor='#c08a4c', asp=0.7), 'queijo': dict(cor='#e4cf9a', asp=0.7), 'pao': dict(cor='#c98f4e', asp=0.8), 'pipoca_m': dict(cor='#f0e6c4', asp=0.95),
    'ferro': dict(cor='#2b2c2e', asp=0.6, met=0.4), 'inox': dict(cor='#b9bdc0', asp=0.3, met=0.85), 'galvanizado': dict(cor='#a3a8ab', asp=0.45, met=0.7), 'saco': dict(cor='#2a2a2d', asp=0.45), 'concreto': dict(cor='#9b978f', asp=0.95), 'tijolo': dict(cor='#a5532f', asp=0.95), 'entulho': dict(cor='#98897a', asp=1.0), 'ferrugem': dict(cor='#6b4a35', asp=0.95),
    'lata_vm': dict(cor='#b3161a', asp=0.3, met=0.5), 'lata_am': dict(cor='#d9a514', asp=0.3, met=0.5), 'lata_az': dict(cor='#1b4a9c', asp=0.3, met=0.5), 'agua': dict(cor='#a9cfe0', asp=0.1), 'garrafa': dict(cor='#4a2a10', asp=0.12), 'cerveja': dict(cor='#d99a26', asp=0.1), 'vidro_cl': dict(cor='#b9d0d8', asp=0.05, transp=0.25),
    'plastico_br': dict(cor='#eceae5', asp=0.5), 'plastico_vm': dict(cor='#b5211c', asp=0.5), 'plastico_am': dict(cor='#e2ad1a', asp=0.5), 'plastico_az': dict(cor='#2a5f9e', asp=0.55), 'plastico_vd': dict(cor='#2f7a55', asp=0.55), 'refletivo': dict(cor='#f2f1ec', asp=0.4), 'amarelo_g': dict(cor='#c9981c', asp=0.7), 'luz_vd': dict(cor='#0c7a34', asp=0.3, luz='#20ff70', forca=0.8), 'refletor': dict(cor='#ffffff', asp=0.2, luz='#fff6e0', forca=2.0),
    'lataria': dict(tinta=1, cor='#c9cbcd', asp=0.34, met=0.25, verniz=1), 'lataria2': dict(tinta=2, cor='#23262b', asp=0.34, met=0.2, verniz=1), 'lataria3': dict(cor='#b81f1c', asp=0.36, met=0.1, verniz=1),
    'vidro': dict(cor='#10161b', asp=0.05, met=0.35), 'espelho': dict(cor='#c8d0d6', asp=0.05, met=1.0), 'borracha': dict(cor='#0d0d0e', asp=0.75), 'plastico': dict(cor='#1c1d1f', asp=0.62), 'plastico_cz': dict(cor='#6d7073', asp=0.6),
    'pneu': dict(cor='#17171a', asp=0.92), 'escuro': dict(cor='#060607', asp=1.0), 'fresta': dict(cor='#08080a', asp=0.9), 'cromo': dict(cor='#c9ccd0', asp=0.18, met=1.0), 'metal': dict(cor='#8f9499', asp=0.42, met=0.85), 'motor': dict(cor='#4b4e52', asp=0.5, met=0.7),
    'farol': dict(cor='#f1f3f4', asp=0.12), 'pecas': dict(cor='#ffffff', asp=0.36, folha=FOLHA, alfa=1), 'banco': dict(cor='#1a1a1c', asp=0.7),
    'giro_vm': dict(cor='#c0110f', asp=0.15, luz='#ff0a04', forca=0.6), 'giro_az': dict(cor='#0f35c4', asp=0.15, luz='#0a3cff', forca=0.7), 'luz_br': dict(cor='#f4f6f7', asp=0.2, luz='#fff4dc', forca=0.5),
    'madeira': dict(cor='#8a6844', asp=0.8), 'branco': dict(cor='#eceae4', asp=0.55), 'preto': dict(cor='#161617', asp=0.6), 'vermelho': dict(cor='#b3201b', asp=0.5), 'azul': dict(cor='#1d4e9e', asp=0.5), 'amarelo': dict(cor='#e8b21a', asp=0.5), 'laranja': dict(cor='#e2611b', asp=0.55), 'verde': dict(cor='#1f6a3c', asp=0.55),
}

# O DESGASTE (28/12/2026, desgaste.py): a textura de cada material e quantos metros ela cobre. `propria`: a textura já traz a cor (a do material não multiplica)
import json as _j, os as _o
_f = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), 'desgaste.json'); _M = _j.load(open(_f)) if _o.path.exists(_f) else {}
TEXTURAS = {'tinta': (1.6, 'chapa tubo_t amarelo_g branco vermelho azul amarelo laranja verde lata_vm lata_am lata_az piso_palco piso_palco2 fibra_az'), 'galva': (1.3, 'galvanizado aluminio_p'), 'ferro': (1.1, 'ferro'), 'madeira': (1.3, 'madeira madeira_esc compensado compensado_n casca casca_cl bambu palha_p palha_p2'),
            'concreto': (2.4, 'concreto granito tijolo telha telha2 pedra_p pedra_p2 terra_p brita ceramica ferrugem entulho'), 'lona': (1.7, 'lona lona2 lona3 pano_velho saco saco_ci')}
for _t, (_m, _l) in TEXTURAS.items():
    for _n in _l.split(): MATERIAIS[_n].update(tex=_t, metros=_m, media=_M.get(_t, [1, 1, 1]), **({'propria': 1} if _t == 'ferro' else {}), **({'desce': 1} if _n.startswith('palha') else {}))

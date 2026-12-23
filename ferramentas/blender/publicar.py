"""
PUBLICAR AS CENAS DO BLENDER NO JOGO (21/12/2026)

    python3 ferramentas/blender/publicar.py PASTA

PASTA tem o que o rua.py (e os próximos) deixou: cena_X.glb, cena_X.png,
cena_X.json. Daqui sai:
  - cenario3d/img/cenas/<nome>.webp — a foto de cima (a cena 2D, quando o
    3D não sobe, e o mapa do editor);
  - cenario3d/dados/cena3d_<nome>.js — o modelo (GLB com Draco) em base64,
    num módulo que o palco só importa na hora da briga (funciona até em
    file://, como o boneco_glb.js);
  - cenario3d/dados/cenas_blender.js — a ficha de cada cena: a máscara, as
    alturas (a câmera não atravessa parede), o piso (a calçada), os postes
    e os pontos do combate. O palco 3D junta com a cena-base do jogo (a
    "rua": o gatilho, a saída, os textos) e registra em TO.dados.cenas.
"""
import base64, json, sys
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parents[2]
pasta = Path(sys.argv[1])
fichas = {}
destino_js = RAIZ / 'cenario3d' / 'dados'
destino_img = RAIZ / 'cenario3d' / 'img' / 'cenas'
for js in sorted(pasta.glob('*.json')):
    d = json.loads(js.read_text())
    nome = js.stem                                      # rua_a
    glb = js.with_suffix('.glb'); png = js.with_suffix('.png')
    if d.get('so_foto') and png.exists():               # (a loja do assalto: só a foto de cima e a máscara)
        Image.open(png).convert('RGB').point(lambda v: round(255 * (v / 255) ** 0.82)).save(destino_img / (nome + '.webp'), 'WEBP', quality=84, method=6)      # (clareia a rua sem estourar o piso)
        d['imagem'] = 'img/cenas/%s.webp' % nome; fichas[d['id']] = d; print(d['id'], 'só a foto'); continue
    if not glb.exists() or not png.exists():
        print('falta o glb ou a foto de', nome); continue
    Image.open(png).convert('RGB').save(destino_img / (nome + '.webp'), 'WEBP', quality=80, method=6)
    b64 = base64.b64encode(glb.read_bytes()).decode()
    (destino_js / ('cena3d_%s.js' % nome)).write_text(
        '/* GERADO por ferramentas/blender/publicar.py — o modelo da cena %s (GLB com Draco, em base64) */\n'
        'export default "%s";\n' % (d['id'], b64))
    d['imagem'] = 'img/cenas/%s.webp' % nome
    d['modelo'] = 'cena3d_%s.js' % nome
    fichas[d['id']] = d
    print(d['id'], round(glb.stat().st_size / 1024), 'KB de modelo')

saida = destino_js / 'cenas_blender.js'
antigas = {}
if saida.exists():
    t = saida.read_text(); i = t.find('export const CENAS = ')
    if i >= 0: antigas = json.loads(t[i + len('export const CENAS = '):].rstrip().rstrip(';'))
antigas.update(fichas)
saida.write_text(
    '/* AS CENAS FEITAS NO BLENDER — GERADO por ferramentas/blender/publicar.py, não editar à mão.\n'
    '   Cada uma é uma variação de uma cena do jogo (`base`): a máscara, as alturas (dm,\n'
    '   linha a linha, valor*vezes), o piso (cm), os postes [x, y, x da lâmpada, y da\n'
    '   lâmpada] e os pontos do combate, em px do tabuleiro (1 m = 13 px). */\n'
    'export const CENAS = ' + json.dumps(antigas, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('fichas:', ', '.join(sorted(antigas)))

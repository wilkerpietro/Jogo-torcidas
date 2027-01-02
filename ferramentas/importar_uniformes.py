#!/usr/bin/env python3
"""OS UNIFORMES DOS CLUBES NO BONECO (22/12/2026)

Lê o zip "uniformes 2027" do dono (um SVG por clube, todos no mesmo molde
de 2680 x 1560: frente, costas, calção e meião) e escreve
dados/uniformes.js, só com os clubes que têm torcida no jogo.

De cada camisa fica a ARTE PLANA: saem o contorno, as sombras e as dobras
(a luz é do 3D). A frente e as costas viram um SVG de 108 x 54 cm, no
mesmo recorte das camisas de organizada (js/diajogo/camisas_org.js: x de
-27 a +27, y de 148 a 94 cm do chão), e o navegador o desenha no atlas.
A gola e os punhos são peças do boneco: vão como cor.

Uso: python3 ferramentas/importar_uniformes.py caminho/do/uniformes.zip
"""
import json, re, sys, zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
NS = '{http://www.w3.org/2000/svg}'
ET.register_namespace('', NS[1:-1])
# id do clube no jogo -> nome do arquivo, quando não é o mesmo
NOMES = {'athletico': 'athletico-pr', 'atletico-mineiro': 'atletico-mg', 'sport-recife': 'sport',
         'portuguesa': 'portuguesa-sp', 'sao-jose': 'sao-jose-rs', 'nacional': 'nacional-am',
         'ypiranga-rs': 'ypiranga'}
CONTORNO = '#1b2230'
LADO, EMENDA = 54, 15.6          # cm; EMENDA é onde a manga encontra o tronco


def limpa(g):
    """tira sombra, brilho e dobra do grupo recortado, e o próprio recorte"""
    g.attrib.pop('clip-path', None)
    for pai in list(g.iter()):
        for f in list(pai):
            fill = f.get('fill', '')
            if f.get('filter') or re.match(r'url\(#g[bshk]_', fill) or f.get('stroke') == CONTORNO:
                pai.remove(f)
    return g


def cor_de(e, k='fill'):
    c = (e.get(k) or '').lower()
    return c if re.fullmatch(r'#[0-9a-f]{6}', c) else None


def distintas(a, b):
    n = lambda c: [int(c[i:i+2], 16) for i in (1, 3, 5)]
    return sum((p-q)**2 for p, q in zip(n(a), n(b))) ** .5 > 60


def camisa(face):
    """(arte da manga, arte do tronco, cor da gola, cores do punho)"""
    miolo = face.find(NS+'g')
    recorte = lambda e: (e.get('clip-path') or '')
    manga = next(e for e in miolo.iter(NS+'g') if recorte(e).startswith('url(#s_'))
    tronco = next(e for e in miolo if recorte(e).startswith('url(#c_'))
    depois = [x for e in list(miolo)[list(miolo).index(tronco)+1:] for x in e.iter()]
    limpa(manga); limpa(tronco)
    base = cor_de(manga[0]) or '#ffffff'
    corpo = cor_de(tronco[0]) or base
    # a gola: o filete dela, se destaca do pano; senão o pano da gola
    cands = [cor_de(e, 'stroke') for e in depois if e.get('fill') == 'none' and cor_de(e, 'stroke') != CONTORNO]
    cands += [cor_de(e) for e in depois if e.tag == NS+'path']
    cands = [c for c in cands if c]
    gola = next((c for c in cands if distintas(c, corpo)), cands[0] if cands else corpo)
    barras = [cor_de(e) for e in manga if re.match(r'M10,', e.get('d') or '') and cor_de(e)]
    return manga, tronco, gola, (barras[0] if barras else base, barras[-1] if barras else base)


def texto(e):
    s = ''.join(ET.tostring(f, encoding='unicode') for f in e)
    return s.replace(' xmlns="%s"' % NS[1:-1], '')


def monta(svg):
    raiz = ET.fromstring(svg)
    faces = [g for g in raiz if g.tag == NS+'g' and re.fullmatch(r'translate\((70|1060) 40\)', g.get('transform') or '')]
    assert len(faces) == 2, 'molde diferente'
    partes, info = [], None
    for i, face in enumerate(faces):
        manga, tronco, gola, punho = camisa(face)
        info = info or (gola, *punho)
        m, t = texto(manga), texto(tronco)
        lados = ''
        for s in (1, -1):
            # três pontos da manga do molde -> a manga caída do boneco
            lados += (f'<g transform="translate({27 + i*54} 0) scale({s} 1)"><g clip-path="url(#m)">'
                      f'<g transform="matrix({{A}})">{m}</g></g></g>')
        partes.append(f'<g clip-path="url(#f{i})">'
                      f'<g transform="translate({27 + i*54} 1) scale(.0667 .0647) translate(-450 -62)">{t}</g>{lados}</g>')
    corpo = ''.join(partes).replace('{A}', MANGA)
    # as definições que a arte ainda usa (estampas, degradês, recortes)
    todos = {e.get('id'): e for e in raiz.iter() if e.get('id')}
    defs, fila = {}, re.findall(r'#([\w-]+)[)"]', corpo)
    while fila:
        k = fila.pop()
        if k in todos and k not in defs:
            defs[k] = ET.tostring(todos[k], encoding='unicode').replace(' xmlns="%s"' % NS[1:-1], '')
            fila += re.findall(r'#([\w-]+)[)"]', defs[k])
    # o que já está definido dentro da arte não se repete
    extra = ''.join(v for k, v in defs.items() if f'id="{k}"' not in corpo)
    recortes = (f'<clipPath id="f0"><path d="M0 0H54V54H0Z"/></clipPath><clipPath id="f1"><path d="M54 0H108V54H54Z"/></clipPath>'
                f'<clipPath id="m"><path d="M-{EMENDA} -1V21.8L-17.7 23V60H-30V-1Z"/></clipPath>')
    out = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="540" viewBox="0 0 108 54">'
           f'<defs>{recortes}{extra}</defs>{corpo}</svg>')
    return re.sub(r'>\s+<', '><', out), info


def afim(de, para):
    """a matriz SVG que leva três pontos em três pontos"""
    (x0, y0), (x1, y1), (x2, y2) = de
    det = (x1-x0)*(y2-y0) - (x2-x0)*(y1-y0)
    lin = []
    for k in (0, 1):
        p, q, r = (v[k] for v in para)
        a = ((q-p)*(y2-y0) - (r-p)*(y1-y0))/det
        b = ((r-p)*(x1-x0) - (q-p)*(x2-x0))/det
        lin.append((a, b, p - a*x0 - b*y0))
    (a, c, e), (b, d, f) = lin
    return ' '.join('%.5f' % v for v in (a, b, c, d, e, f))


MANGA = afim([(205, 116), (30, 420), (172, 470)], [(-15.5, 2), (-26.5, 26), (-15.5, 28.5)])


def main():
    z = zipfile.ZipFile(sys.argv[1])
    arq = {}
    for n in z.namelist():
        if n.endswith('.svg'): arq.setdefault(Path(n).stem, n)
    torc = (RAIZ/'dados/torcidas.js').read_text(encoding='utf-8')
    clubes = sorted(set(re.findall(r'"clubeId": "([^"]+)"', torc)))
    saida, falta = {}, []
    for c in clubes:
        n = arq.get(NOMES.get(c, c))
        if not n: falta.append(c); continue
        svg, (gola, p1, p2) = monta(z.read(n).decode('utf-8'))
        saida[c] = {'gola': gola, 'punho': p1, 'punho2': p2, 'svg': svg}
    linhas = ',\n'.join(f' {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in saida.items())
    (RAIZ/'dados/uniformes.js').write_text(
        '/* UNIFORMES — a camisa 1 de cada clube com torcida no jogo.\n'
        '   GERADO por ferramentas/importar_uniformes.py — nao editar a mao. */\n'
        'window.TO = window.TO || {}; TO.dados = TO.dados || {};\n'
        'TO.dados.uniformes = {\n' + linhas + '\n};\n', encoding='utf-8')
    print(f'{len(saida)} clubes; sem uniforme no zip ({len(falta)}):', ', '.join(falta))


if __name__ == '__main__':
    main()

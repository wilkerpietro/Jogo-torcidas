#!/usr/bin/env python3
"""Passa as fontes de torcida (dono, 22/12/2026) pra css/fontes/*.woff2.

    python3 ferramentas/importar_fontes.py <pasta com os .ttf baixados>

Só troca o formato, menos na College: ela não tem acento nenhum, e a licença
dela deixa modificar, então os acentos do português são desenhados aqui e o
resultado sai com outro nome (College Acentuada). Precisa de fonttools e
brotli. As licenças estão em css/fontes/licencas/.
"""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen

DESTINO = Path(__file__).resolve().parent.parent / 'css' / 'fontes'
FONTES = {'OldeEnglish.ttf': 'olde-english', 'Germanica.ttf': 'germanica', 'collegeb.ttf': 'college-acentuada',
          'Mostwasted.ttf': 'mostwasted', 'Pixo Reto.ttf': 'pixo-reto'}
ACENTOS = {'agudo': 'ÁÉÍÓÚ', 'grave': 'À', 'circunflexo': 'ÂÊÔ', 'til': 'ÃÕ', 'cedilha': 'Ç'}
BASE = dict(zip('ÁÉÍÓÚÀÂÊÔÃÕÇ', 'AEIOUAAEOAOC'))


def tracos(tipo, m, alto):
    """O contorno do acento, centrado em `m`; `alto` é a altura da maiúscula."""
    u, y = alto / 100, alto * 1.07
    if tipo == 'agudo':
        return [(m-9*u, y), (m+3*u, y+24*u), (m+23*u, y+24*u), (m+5*u, y)]
    if tipo == 'grave':
        return [(m-5*u, y), (m-23*u, y+24*u), (m-3*u, y+24*u), (m+9*u, y)]
    if tipo == 'circunflexo':
        return [(m-27*u, y), (m-9*u, y+24*u), (m+9*u, y+24*u), (m+27*u, y), (m+11*u, y), (m, y+12*u), (m-11*u, y)]
    if tipo == 'til':
        return [(m-28*u, y), (m-28*u, y+12*u), (m-16*u, y+22*u), (m-6*u, y+22*u), (m+10*u, y+13*u), (m+16*u, y+22*u),
                (m+28*u, y+22*u), (m+28*u, y+10*u), (m+16*u, y), (m+6*u, y), (m-10*u, y+9*u), (m-16*u, y)]
    return [(m-8*u, 2*u), (m+8*u, 2*u), (m+8*u, -7*u), (m+17*u, -7*u), (m+17*u, -27*u), (m-13*u, -27*u), (m-13*u, -18*u),
            (m+4*u, -18*u), (m+4*u, -13*u), (m-8*u, -13*u)]


def acentuar(f):
    glyf, mapa, hmtx = f['glyf'], f.getBestCmap(), f['hmtx']
    alto = glyf[mapa[ord('H')]].yMax
    for tipo, letras in ACENTOS.items():
        for ch in letras:
            base = mapa[ord(BASE[ch])]
            pena = TTGlyphPen(f.getGlyphSet())
            f.getGlyphSet()[base].draw(pena)
            g = glyf[base]
            pts = [(round(x), round(y)) for x, y in tracos(tipo, (g.xMin+g.xMax)/2, alto)]
            # TrueType enche pelo lado direito do traço: contorno no sentido do relógio
            if sum((b[0]-a[0])*(b[1]+a[1]) for a, b in zip(pts, pts[1:]+pts[:1])) < 0:
                pts.reverse()
            pena.moveTo(pts[0])
            for p in pts[1:]:
                pena.lineTo(p)
            pena.closePath()
            nome = 'uni%04X' % ord(ch)
            glyf[nome] = pena.glyph()          # também entra na ordem dos glifos
            glyf[nome].recalcBounds(glyf)
            hmtx[nome] = (hmtx[base][0], glyf[nome].xMin)
            for t in f['cmap'].tables:
                if t.isUnicode():
                    t.cmap[ord(ch)] = t.cmap[ord(ch.lower())] = nome
    f['name'].names = [n for n in f['name'].names if n.nameID not in (1, 3, 4, 6, 16)]
    for i, v in ((1, 'College Acentuada'), (3, 'College Acentuada'), (4, 'College Acentuada'), (6, 'CollegeAcentuada')):
        f['name'].setName(v, i, 3, 1, 0x409)
    # as tabelas de dica do original não conhecem os glifos novos
    for t in ('hdmx', 'VDMX', 'LTSH', 'kern', 'DSIG'):
        if t in f:
            del f[t]


def main():
    achados = {p.name: p for p in Path(sys.argv[1]).rglob('*.ttf')}
    for nome, saida in FONTES.items():
        f = TTFont(achados[nome])
        if saida == 'college-acentuada':
            acentuar(f)
        f.flavor = 'woff2'
        f.save(DESTINO / f'{saida}.woff2')
        print(saida, (DESTINO / f'{saida}.woff2').stat().st_size)


main()

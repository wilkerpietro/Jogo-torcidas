"""
A CAVALARIA (25/12/2026): o cavalo da PM (1,62 m na cernelha), com a sela, a manta, a cabeçada e a viseira; e com o cavaleiro montado.
O corpo é um esqueleto de pontos com raio (o modificador Skin do Blender), alisado e afinado pro peso do jogo.
"""
import bpy, math
from oficina import Peca, CELULAS
from veiculos import rot, ret
from porta import lona
from mathutils import Vector

def corpo(p, ossos, ligas, mat, tris, sub=2, gordo=1.18):
    """`ossos`: nome → (x, y, z, raio de lado, raio de cima); `ligas`: pares. Vira malha macia do material `mat`"""
    nomes = list(ossos); me = bpy.data.meshes.new('ossos'); me.from_pydata([ossos[n][:3] for n in nomes], [(nomes.index(a), nomes.index(b)) for a, b in ligas], []); ob = bpy.data.objects.new('ossos', me); bpy.context.collection.objects.link(ob)
    md = ob.modifiers.new('pele', 'SKIN'); md.use_smooth_shade = True; md.branch_smoothing = .6
    if not me.skin_vertices: bpy.context.view_layer.objects.active = ob; bpy.ops.mesh.customdata_skin_add()
    for i, n in enumerate(nomes): d = me.skin_vertices[0].data[i]; d.radius = [r * gordo for r in ossos[n][3:5]]; d.use_root = i == 0
    s = ob.modifiers.new('macio', 'SUBSURF'); s.levels = sub; s.render_levels = sub; bpy.context.view_layer.update(); m = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); total = sum(len(f.vertices) - 2 for f in m.polygons)
    o2 = bpy.data.objects.new('corpo', m); bpy.context.collection.objects.link(o2); d = o2.modifiers.new('leve', 'DECIMATE'); d.ratio = min(1, tris / total); bpy.context.view_layer.update(); m = bpy.data.meshes.new_from_object(o2.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    k = p.mat(mat); vs = [p.bm.verts.new(v.co) for v in m.vertices]
    for f in m.polygons:
        try: q = p.bm.faces.new([vs[i] for i in f.vertices]); q.material_index = k; q.smooth = True
        except ValueError: pass
    bpy.data.objects.remove(ob); bpy.data.objects.remove(o2)
def animal(p):
    O = dict(anca=(-.90, 0, 1.24, .13, .17), garupa=(-.68, 0, 1.33, .235, .25), lombo=(-.28, 0, 1.33, .265, .25), barriga=(.08, 0, 1.27, .285, .29), peito=(.42, 0, 1.29, .235, .30), cernelha=(.62, 0, 1.44, .15, .24), pescoco=(.82, 0, 1.68, .095, .185), nuca=(1.00, 0, 1.92, .075, .115), testa=(1.13, 0, 1.87, .085, .105), focinho=(1.31, 0, 1.66, .062, .075), boca=(1.45, 0, 1.49, .056, .060))
    L = [('anca', 'garupa'), ('garupa', 'lombo'), ('lombo', 'barriga'), ('barriga', 'peito'), ('peito', 'cernelha'), ('cernelha', 'pescoco'), ('pescoco', 'nuca'), ('nuca', 'testa'), ('testa', 'focinho'), ('focinho', 'boca')]; corpo(p, O, L, 'pelo', 1100)
    # (as pernas à parte: entram no corpo e a junta some dentro dele)
    for s, n in ((1, 'e'), (-1, 'd')):
        a = .05 if s > 0 else -.03
        F = dict(o=(.44, s * .09, 1.34, .10, .16), c=(.44, s * .165, .95, .072, .09), j=(.47 + a, s * .16, .54, .048, .056), k=(.455 + a, s * .16, .36, .034, .038), b=(.47 + a, s * .16, .16, .040, .044), q=(.52 + a, s * .16, .03, .046, .050)); corpo(p, F, [('o', 'c'), ('c', 'j'), ('j', 'k'), ('k', 'b'), ('b', 'q')], 'pelo', 170); casco(p, .535 + a, s * .16)
        T = dict(o=(-.62, s * .09, 1.36, .13, .20), c=(-.60, s * .165, 1.0, .095, .15), g=(-.72 - a, s * .16, .74, .056, .078), j=(-.83 - a, s * .155, .57, .046, .062), k=(-.80 - a, s * .155, .36, .034, .042), b=(-.77 - a, s * .155, .16, .040, .046), q=(-.72 - a, s * .155, .03, .046, .050)); corpo(p, T, [('o', 'c'), ('c', 'g'), ('g', 'j'), ('j', 'k'), ('k', 'b'), ('b', 'q')], 'pelo', 190); casco(p, -.705 - a, s * .155)
        p.tubo((.985, s * .045, 1.99), (1.00, s * .062, 2.13), .030, 'pelo', 5, r2=.002); p.torno((1.155, s * .078, 1.845), (0, s, 0), [(.022, -.012), (.018, .006), (0, .012)], 'olho', 7); p.torno((1.452, s * .030, 1.555), (.6, s, 0), [(.012, 0), (0, .004)], 'olho', 5)
    # a crina e o rabo
    c = [(.60, 1.69), (.70, 1.82), (.80, 1.93), (.90, 2.02), (.985, 2.06), (1.06, 2.02)]
    for (x0, z0), (x1, z1) in zip(c, c[1:]):
        for s in (1, -1): p.face([(x0 + .02, s * .10, z0 - .20), (x1 + .02, s * .085, z1 - .18), (x1, s * .008, z1), (x0, s * .008, z0)][::s], 'crina', liso=True)
    r = [(-.86, 1.36, .045), (-1.00, 1.33, .06), (-1.06, 1.12, .075), (-1.06, .85, .07), (-1.03, .62, .045), (-1.02, .50, .006)]; [p.tubo((x0, 0, z0), (x1, 0, z1), a, 'crina', 8, r2=b) for (x0, z0, a), (x1, z1, b) in zip(r, r[1:])]
def casco(p, x, y): p.torno((x, y, 0), (.0, 0, 1), [(0, 0), (.066, 0), (.050, .075), (0, .08)], 'casco', 9)
def arreio(p):
    """a manta com o nome, a sela, a barrigueira, a cabeçada, as rédeas, a viseira"""
    for s in (1, -1):
        n = 5; xs = [-.36 + i * .14 for i in range(n + 1)]; arc = [(0, 1.632), (.16, 1.590), (.275, 1.46), (.322, 1.28), (.325, 1.08)]
        for (y0, z0), (y1, z1) in zip(arc, arc[1:]): lona(p, [(xs[0], s * y0, z0), (xs[-1], s * y0, z0), (xs[-1], s * y1, z1), (xs[0], s * y1, z1)][::s], 'manta')
        u0, v0, u1, v1 = CELULAS['policia_br']; y = s * .331; a, b = (.30, -.32) if s > 0 else (-.32, .30); p.face([(a, y, 1.12), (b, y, 1.12), (b, s * .327, 1.27), (a, s * .327, 1.27)], 'pecas', cel='policia_br')
        p.tubo((.02, s * .33, 1.40), (.08, s * .38, .98), .010, 'couro', 4); p.cano([(.08, s * .335, 1.0), (.08, s * .335, .88), (.08, s * .425, .88), (.08, s * .425, 1.0), (.08, s * .335, 1.0)], .008, 'cromo', 5); p.cano([(1.39, s * .066, 1.57), (1.05, s * .15, 1.66), (.70, s * .17, 1.70), (.38, s * .05, 1.78)], .008, 'couro', 4)
        p.tubo((1.02, s * .085, 1.98), (1.36, s * .072, 1.60), .011, 'couro', 4)
    p.torno((.10, 0, 1.27), (1, 0, 0), [(.325, -.03), (.333, 0), (.325, .03)], 'couro', 20); [p.torno((x, 0, z), (.72, 0, -.70), [(r, -.012), (r * 1.02, 0), (r, .012)], 'couro', 12) for x, z, r in ((1.33, 1.635, .076), (1.17, 1.83, .108))]
    p.caixa(-.24, .22, -.17, .17, 1.57, 1.64, 'couro', .02); p.caixa(-.30, -.20, -.15, .15, 1.60, 1.71, 'couro', .03); p.caixa(.16, .23, -.09, .09, 1.60, 1.70, 'couro', .02)
    # (a viseira de acrílico do cavalo de choque)
    p.face([(1.44, -.085, 1.66), (1.44, .085, 1.66), (1.17, .12, 1.99), (1.17, -.12, 1.99)], 'vidro_cl')
def cavalo(): p = Peca('cavalo'); animal(p); arreio(p); p.altura = 1.7; p.pegadas = [ret(-1.0, -.33, 1.2, .33)]; return p
def cavaleiro():
    """o PM montado: a farda, o colete, o capacete com viseira, o cassetete comprido"""
    p = Peca('cavalaria'); animal(p); arreio(p); f = 'uniforme'
    corpo(p, dict(q=(-.05, 0, 1.64, .165, .14), c=(-.03, 0, 1.96, .155, .115), t=(0, 0, 2.17, .185, .125), g=(.01, 0, 2.46, .062, .062)), [('q', 'c'), ('c', 't'), ('t', 'g')], f, 220)
    for s in (1, -1):
        corpo(p, dict(a=(.0, s * .15, 2.27, .075, .075), b=(.07, s * .285, 2.0, .054, .054), c=(.30, s * .16, 1.86, .042, .042)), [('a', 'b'), ('b', 'c')], f, 130); p.torno((.34, s * .13, 1.845), (1, -s * .5, 0), [(0, -.05), (.042, -.03), (.045, .02), (0, .05)], 'preto', 7)
        corpo(p, dict(a=(-.06, s * .08, 1.70, .105, .10), b=(.30, s * .345, 1.50, .078, .078), c=(.17, s * .385, 1.0, .052, .055)), [('a', 'b'), ('b', 'c')], f, 160); p.tubo((.20, s * .383, 1.30), (.165, s * .386, 1.02), .068, 'preto', 9, r2=.058); p.caixa(.09, .33, s * .386 - .045, s * .386 + .045, .93, 1.02, 'preto', .02); p.caixa(.24, .37, s * .345 - .06, s * .345 + .06, 1.43, 1.60, 'preto', .03, gira=rot('Y', 25))
    p.caixa(-.17, .16, -.205, .205, 1.92, 2.27, 'preto', .05); p.face([(.166, -.13, 2.10), (.166, .13, 2.10), (.166, .13, 2.16), (.166, -.13, 2.16)], 'pecas', cel='policia_br'); p.face([(-.176, .15, 2.09), (-.176, -.15, 2.09), (-.176, -.15, 2.16), (-.176, .15, 2.16)], 'pecas', cel='policia_br')
    p.torno((.02, 0, 2.36), (0, 0, 1), [(0, 0), (.075, .0), (.098, .06), (.096, .13), (0, .17)], 'rosto', 12); p.torno((.005, 0, 2.43), (0, 0, 1), [(.135, 0), (.140, .06), (.125, .13), (.075, .185), (0, .20)], 'uniforme2', 14); p.face([(.150, -.095, 2.37), (.150, .095, 2.37), (.145, .10, 2.50), (.145, -.10, 2.50)], 'vidro_cl')
    p.tubo((.36, -.14, 1.80), (.12, -.44, 2.62), .016, 'preto', 6); p.altura = 2.4; p.pegadas = [ret(-1.0, -.42, 1.2, .42)]; return p
TODAS = dict(cavalo=cavalo, cavalaria=cavaleiro)

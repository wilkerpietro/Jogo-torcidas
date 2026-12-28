"""
A OFICINA DAS PEÇAS (25/12/2026): a geometria que os veículos e os objetos da rua usam, dentro do Blender.

O carro nasce de um casco contínuo (a seção muda ao longo do comprimento), os arcos das rodas são cavados nele, e o vidro, o farol
e a cor da pintura são RECORTADOS na própria chapa (nada flutua, nada pisca). Só o letreiro e o friso ficam 3 a 6 mm na frente.

Unidades: metro. x pra frente, y pra esquerda, z pra cima, com o chão em z = 0 e o meio da peça em (0, 0).
A peça pronta (`Peca.pronta()`) é um dicionário simples: v (vértices), f (faces), m (material de cada face), uv e n (por canto).
Ela serve pras cenas do Blender (ferramentas/blender/pecas.py, `por_peca`) e pro jogo (exportar.py → cenario3d/js/pecas3d.js).
"""
import bpy, bmesh, json, math, os
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

AQUI = os.path.dirname(os.path.abspath(__file__))
CELULAS = json.load(open(os.path.join(AQUI, 'letreiros.json')))

def curva(pontos):
    """a curva suave que passa pelos pontos (x crescente ou decrescente) sem inventar barriga (Fritsch–Carlson)"""
    p = sorted(pontos); xs = [a for a, _ in p]; ys = [b for _, b in p]; n = len(xs)
    if n == 1: return lambda x: ys[0]
    h = [xs[i + 1] - xs[i] for i in range(n - 1)]; d = [(ys[i + 1] - ys[i]) / h[i] for i in range(n - 1)]; m = [d[0]] + [0] * (n - 2) + [d[-1]]
    for i in range(1, n - 1):
        if d[i - 1] * d[i] > 0: a, b = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i])
    def f(x):
        if x <= xs[0]: return ys[0]
        if x >= xs[-1]: return ys[-1]
        i = 0
        while x > xs[i + 1]: i += 1
        t = (x - xs[i]) / h[i]; a = t * t; b = a * t
        return ys[i] * (2 * b - 3 * a + 1) + h[i] * m[i] * (b - 2 * a + t) + ys[i + 1] * (3 * a - 2 * b) + h[i] * m[i + 1] * (b - a)
    return f

def _dentro(p, pol):
    x, y = p; d = False; n = len(pol)
    for i in range(n):
        (x0, y0), (x1, y1) = pol[i], pol[(i + 1) % n]
        if (y0 > y) != (y1 > y) and x < x0 + (y - y0) / (y1 - y0) * (x1 - x0): d = not d
    return d

# as vistas: (eixo da horizontal, eixo da vertical, pra onde olha)
VISTAS = {'esq': (0, 2, (0, 1, 0)), 'dir': (0, 2, (0, -1, 0)), 'frente': (1, 2, (1, 0, 0)), 'tras': (1, 2, (-1, 0, 0)), 'cima': (0, 1, (0, 0, 1))}

class Peca:
    def __init__(self, nome):
        self.nome = nome; self.bm = bmesh.new(); self.mats = []; self.casco = None; self.molde = None
        self.uv = self.bm.loops.layers.uv.new('uv'); self.duro = []; self.normais = {}; self.pegadas = []; self.altura = 1.4
    def mat(self, nome):
        if nome not in self.mats: self.mats.append(nome)
        return self.mats.index(nome)

    # ---- as formas soltas ----
    def face(self, pts, mat, cel=None, uvs=None, liso=False):
        f = self.bm.faces.new([self.bm.verts.new(p) for p in pts]); f.material_index = self.mat(mat); f.smooth = liso
        if cel: u0, v0, u1, v1 = CELULAS[cel]; uvs = [(u0 + (u1 - u0) * a, v0 + (v1 - v0) * b) for a, b in (uvs or [(0, 0), (1, 0), (1, 1), (0, 1)])]
        if uvs:
            for l, q in zip(f.loops, uvs): l[self.uv].uv = q
        if cel and cel.startswith('placa'):                 # (a placa tem costas: sem isto, de frente se lia a de trás ao contrário)
            f.normal_update(); n = f.normal * 0.004; g = self.bm.faces.new([self.bm.verts.new(v.co - n) for v in reversed(f.verts)]); g.material_index = self.mat('plastico')
        return f
    def caixa(self, x0, x1, y0, y1, z0, z1, mat, chanfro=0.0, mats=None, gira=None, centro=None, seg=1):
        """a caixa; `chanfro`: a quina quebrada (m); `mats`: {'cima': ..., 'frente': ...}; `gira`: Matrix em volta do `centro`"""
        r = bmesh.ops.create_cube(self.bm, size=1.0); vs = r['verts']
        for v in vs: v.co = Vector(((x0 + x1) / 2 + v.co.x * (x1 - x0), (y0 + y1) / 2 + v.co.y * (y1 - y0), (z0 + z1) / 2 + v.co.z * (z1 - z0)))
        fs = {f for v in vs for f in v.link_faces}; k = self.mat(mat)
        for f in fs:
            f.material_index = k; f.normal_update()
            if mats:
                for nome, (_, _, n) in list(VISTAS.items()) + [('baixo', (0, 0, (0, 0, -1)))]:
                    if nome in mats and f.normal.dot(Vector(n)) > 0.9: f.material_index = self.mat(mats[nome])
        if chanfro:
            es = list({e for v in vs for e in v.link_edges})
            r = bmesh.ops.bevel(self.bm, geom=es, offset=chanfro, segments=seg, affect='EDGES', profile=0.5, clamp_overlap=True, material=-1)
            vs = list({v for f in r['faces'] for v in f.verts} | {v for v in vs if v.is_valid})
            fs = {f for v in vs for f in v.link_faces}
            for f in fs:
                f.smooth = True
                if f in r['faces'] and not mats: f.material_index = k
        if gira is not None:
            c = Vector(centro or ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
            for v in vs: v.co = c + gira @ (v.co - c)
        return vs
    def tubo(self, a, b, r, mat, n=6, r2=None, tampas=True, liso=True):
        a, b = Vector(a), Vector(b); d = (b - a)
        if d.length < 1e-6: return
        d.normalize(); x = d.orthogonal().normalized(); y = d.cross(x); r2 = r if r2 is None else r2; k = self.mat(mat)
        A = [self.bm.verts.new(a + (x * math.cos(2 * math.pi * i / n) + y * math.sin(2 * math.pi * i / n)) * r) for i in range(n)]
        B = [self.bm.verts.new(b + (x * math.cos(2 * math.pi * i / n) + y * math.sin(2 * math.pi * i / n)) * r2) for i in range(n)] if r2 > 1e-5 else None
        ponta = None if B else self.bm.verts.new(b)
        for i in range(n):
            j = (i + 1) % n; f = self.bm.faces.new([A[i], A[j], B[j], B[i]] if B else [A[i], A[j], ponta]); f.material_index = k; f.smooth = liso
        if tampas:
            f = self.bm.faces.new(A[::-1]); f.material_index = k
            if B: f = self.bm.faces.new(B); f.material_index = k
    def cano(self, pts, r, mat, n=6):
        """o tubo dobrado, com as juntas emendadas"""
        P = [Vector(p) for p in pts]; k = self.mat(mat); aneis = []; ref = None
        for i, p in enumerate(P):
            t = ((P[min(i + 1, len(P) - 1)] - p).normalized() if i < len(P) - 1 else Vector()) + ((p - P[i - 1]).normalized() if i else Vector()); t.normalize()
            x = (ref - t * ref.dot(t)).normalized() if ref is not None and (ref - t * ref.dot(t)).length > 1e-4 else t.orthogonal().normalized(); ref = x; y = t.cross(x)
            aneis.append([self.bm.verts.new(p + (x * math.cos(2 * math.pi * q / n) + y * math.sin(2 * math.pi * q / n)) * r) for q in range(n)])
        for A, B in zip(aneis, aneis[1:]):
            for i in range(n): f = self.bm.faces.new([A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]]); f.material_index = k; f.smooth = True
        for A in (aneis[0][::-1], aneis[-1]): f = self.bm.faces.new(A); f.material_index = k
    def torno(self, c, eixo, perfil, mat, n=16, mats=None):
        """o sólido de revolução: `perfil` = [(raio, ao longo do eixo)]"""
        c = Vector(c); t = Vector(eixo).normalized(); x = t.orthogonal().normalized(); y = t.cross(x); ant = None
        for i, (r, h) in enumerate(perfil):
            an = [self.bm.verts.new(c + t * h + (x * math.cos(2 * math.pi * k / n) + y * math.sin(2 * math.pi * k / n)) * r) for k in range(n)] if r > 1e-5 else [self.bm.verts.new(c + t * h)]
            if ant:
                k0 = self.mat(mats[i - 1] if mats else mat)
                for k in range(n):
                    j = (k + 1) % n
                    q = [ant[k], ant[j], an[j], an[k]] if len(ant) > 1 and len(an) > 1 else [ant[k], ant[j], an[0]] if len(ant) > 1 else [ant[0], an[j], an[k]]
                    f = self.bm.faces.new(q); f.material_index = k0; f.smooth = True
            ant = an
    def roda(self, x, y, r, larg, lado, desenho, n=18, aro=0.64, dupla=False):
        """a roda em (x, y = a face de fora), com o pneu de ombro redondo e o disco desenhado; lado +1 = esquerda"""
        s = lado; c = (x, y, r); e = (0, s, 0)
        self.torno(c, e, [(r * aro, -larg), (r * 0.95, -larg), (r, -larg * 0.82), (r, -larg * 0.18), (r * 0.95, -0.006), (r * (aro + 0.05), 0.0), (r * aro, -0.02)], 'pneu', n)
        u0, v0, u1, v1 = CELULAS['roda_' + desenho]; f = [(x + math.cos(2 * math.pi * k / n) * r * aro, y - s * 0.02, r + math.sin(2 * math.pi * k / n) * r * aro) for k in range(n)]
        uv = [(0.5 + 0.5 * math.cos(2 * math.pi * k / n), 0.5 + 0.5 * math.sin(2 * math.pi * k / n)) for k in range(n)]
        if s > 0: f.reverse(); uv.reverse()
        self.face(f, 'pecas', uvs=[(u0 + (u1 - u0) * a, v0 + (v1 - v0) * b) for a, b in uv])
        if dupla: self.torno((x, y - s * (larg + 0.04), r), e, [(r * aro, -larg), (r * 0.96, -larg), (r, -larg * 0.8), (r, -larg * 0.2), (r * 0.96, 0), (r * aro, 0)], 'pneu', n)

    # ---- o casco ----
    def fazer_casco(self, secoes, mat='lataria', arcos=(), fundo='plastico'):
        """`secoes`: [(x, meia-seção)], a meia-seção = [(y, z)] do meio do fundo ao meio do teto, todas com o mesmo número de pontos;
        `arcos`: [(x, raio, y de dentro, y de fora, z do centro)] cavados com cilindro"""
        bm = bmesh.new(); aneis = []
        for x, sec in secoes:
            esq = [bm.verts.new((x, y, z)) for y, z in sec]; dr = [bm.verts.new((x, -y, z)) for y, z in sec[1:-1]]
            aneis.append(esq + dr[::-1])
        n = len(aneis[0]); k = self.mat(mat); kf = self.mat(fundo)
        for A, B in zip(aneis, aneis[1:]):
            for i in range(n):
                j = (i + 1) % n; f = bm.faces.new([A[i], A[j], B[j], B[i]]); f.material_index = kf if i in (0, n - 1) else k; f.smooth = True
        for A in (aneis[0][::-1], aneis[-1]): f = bm.faces.new(A); f.material_index = k; f.smooth = True
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        # (o molde: o casco liso de antes dos cortes; é dele que sai a normal de cada ponto da chapa)
        self.molde = self._molde(bm)
        me = bpy.data.meshes.new('casco'); bm.to_mesh(me); bm.free()
        for m in self.mats: me.materials.append(self._material(m))
        ob = bpy.data.objects.new('casco', me); bpy.context.collection.objects.link(ob)
        if arcos:
            cb = bmesh.new()
            for x, r, y0, y1, z in arcos:
                N = 22; A = [cb.verts.new((x + r * math.cos(2 * math.pi * i / N), y0, z + r * math.sin(2 * math.pi * i / N))) for i in range(N)]; B = [cb.verts.new((v.co.x, y1, v.co.z)) for v in A]
                for i in range(N): cb.faces.new([A[i], A[(i + 1) % N], B[(i + 1) % N], B[i]])
                cb.faces.new(A[::-1]); cb.faces.new(B)
            bmesh.ops.recalc_face_normals(cb, faces=cb.faces[:]); mc = bpy.data.meshes.new('arcos'); cb.to_mesh(mc); cb.free(); mc.materials.append(self._material('escuro'))
            oc = bpy.data.objects.new('arcos', mc); bpy.context.collection.objects.link(oc)
            md = ob.modifiers.new('arcos', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = oc; md.solver = 'EXACT'; md.material_mode = 'TRANSFER'
            bpy.context.view_layer.update(); ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); m2 = bpy.data.meshes.new_from_object(ev)
            nomes = [(m.name if m else mat) for m in m2.materials]; bpy.data.objects.remove(oc)
        else: m2 = me; nomes = [m.name for m in me.materials]
        self.casco = bmesh.new(); self.casco.from_mesh(m2); self.cuv = self.casco.loops.layers.uv.new('uv')
        tr = [self.mat(q.split('.')[0]) for q in nomes]
        for f in self.casco.faces: f.material_index = tr[f.material_index]; f.smooth = True
        bpy.data.objects.remove(ob); self.casco.faces.ensure_lookup_table()
    def _material(self, nome): return bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    def _molde(self, bm):
        """as normais lisas do casco: quina de mais de 50 graus fica quina"""
        bm.normal_update(); bm.faces.ensure_lookup_table(); tri = []; nor = []
        for f in bm.faces:
            ns = []
            for v in f.verts:
                s = Vector()
                for g in v.link_faces:
                    if g.normal.dot(f.normal) > 0.72: s += g.normal * g.calc_area() ** 0.5
                ns.append(s.normalized())
            vs = [v.co.copy() for v in f.verts]
            for i in range(1, len(vs) - 1): tri.append((vs[0], vs[i], vs[i + 1])); nor.append((ns[0], ns[i], ns[i + 1], f.normal.copy()))
        pts = [p for t in tri for p in t]; return BVHTree.FromPolygons(pts, [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(len(tri))]), tri, nor
    def normal_do_molde(self, p, n):
        arv, tri, nor = self.molde; melhor = None
        for q, _, i, d in arv.find_nearest_range(p, 0.02):
            k = nor[i][3].dot(n) - d * 5
            if melhor is None or k > melhor[0]: melhor = (k, q, i)
        if melhor is None or nor[melhor[2]][3].dot(n) < 0.6: return n
        _, q, i = melhor; a, b, c = tri[i]; v0, v1, v2 = b - a, c - a, q - a
        d00, d01, d11, d20, d21 = v0.dot(v0), v0.dot(v1), v1.dot(v1), v2.dot(v0), v2.dot(v1); den = d00 * d11 - d01 * d01
        if abs(den) < 1e-12: return nor[i][3]
        w1 = (d11 * d20 - d01 * d21) / den; w2 = (d00 * d21 - d01 * d20) / den
        r = nor[i][0] * (1 - w1 - w2) + nor[i][1] * w1 + nor[i][2] * w2
        return r.normalized() if r.length > 1e-6 else n

    # ---- o recorte na chapa ----
    def _faces(self, eixo, x0, x1, y0, y1, onde, minimo):
        h, v, n = VISTAS[eixo]; n = Vector(n); out = []
        for f in self.casco.faces:
            if f.normal.dot(n) < minimo or self.mats[f.material_index] == 'escuro': continue
            a = [q.co[h] for q in f.verts]; b = [q.co[v] for q in f.verts]
            if max(a) < x0 - 1e-5 or min(a) > x1 + 1e-5 or max(b) < y0 - 1e-5 or min(b) > y1 + 1e-5: continue
            if onde and not onde(f.calc_center_median()): continue
            out.append(f)
        return out
    def regiao(self, eixo, pol, mat, cel=None, onde=None, minimo=0.12, espelho=None):
        """pinta de `mat` o pedaço da chapa que, visto do `eixo`, cai no polígono; `cel`: o desenho da folha esticado nele"""
        bm = self.casco; h, v, _ = VISTAS[eixo]; bm.normal_update(); N = len(pol)
        for i in range(N):
            a, b = pol[i], pol[(i + 1) % N]; L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 1e-5: continue
            fs = self._faces(eixo, min(a[0], b[0]), max(a[0], b[0]), min(a[1], b[1]), max(a[1], b[1]), onde, minimo)
            co = Vector(); no = Vector(); co[h], co[v] = a; no[h] = -(b[1] - a[1]) / L; no[v] = (b[0] - a[0]) / L
            g = list({e for f in fs for e in f.edges}) + list({q for f in fs for q in f.verts}) + fs
            bmesh.ops.bisect_plane(bm, geom=g, dist=2e-4, plane_co=co, plane_no=no)
        X = [p[0] for p in pol]; Y = [p[1] for p in pol]; k = self.mat(mat); achou = 0; bm.normal_update()
        for f in self._faces(eixo, min(X), max(X), min(Y), max(Y), onde, minimo):
            c = f.calc_center_median_weighted()
            if not _dentro((c[h], c[v]), pol): continue
            f.material_index = k; achou += 1
            if cel:
                u0, v0, u1, v1 = CELULAS[cel]
                for l in f.loops:
                    s = (l.vert.co[h] - min(X)) / (max(X) - min(X)); t = (l.vert.co[v] - min(Y)) / (max(Y) - min(Y))
                    if espelho: s = 1 - s
                    l[self.cuv].uv = (u0 + (u1 - u0) * s, v0 + (v1 - v0) * t)
        if not achou: print('   região vazia:', self.nome, eixo, mat)
        return achou
    def _raio(self):
        if getattr(self, '_arv', None) is None: self._arv = BVHTree.FromBMesh(self.casco)
        return self._arv
    def na_chapa(self, eixo, a, b, longe=0.0):
        """o ponto da chapa visto do `eixo` em (a, b), `longe` metros pra fora"""
        h, v, n = VISTAS[eixo]; n = Vector(n); o = n * 20; o[h], o[v] = a, b
        r = self._raio().ray_cast(o, -n)
        return None if r[0] is None else r[0] + (r[1] * 0.5 + n * 0.5).normalized() * longe
    def decalque(self, eixo, cel, cx, cy, w, h, longe=0.005, mat='pecas', gira=0.0, passo=0.3):
        """o letreiro por cima da chapa, seguindo a curva dela"""
        nu, nv = max(1, round(w / passo)), max(1, round(h / passo)); esp = eixo in ('esq', 'frente'); u0, v0, u1, v1 = CELULAS[cel]; c, s = math.cos(gira), math.sin(gira); P = {}
        if eixo == 'frente': esp = False
        if eixo == 'tras': esp = True
        for i in range(nu + 1):
            for j in range(nv + 1):
                a = (i / nu - 0.5) * w * (-1 if esp else 1); b = (j / nv - 0.5) * h; p = self.na_chapa(eixo, cx + a * c - b * s, cy + a * s + b * c, longe)
                if p is None: print('   letreiro fora da chapa:', self.nome, cel); return
                P[i, j] = p
        for i in range(nu):
            for j in range(nv):
                q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
                self.face([P[k] for k in q], mat, uvs=[(u0 + (u1 - u0) * a / nu, v0 + (v1 - v0) * b / nv) for a, b in q])
    def fita(self, eixo, pts, larg=0.009, mat='fresta', longe=0.005, passo=0.12, fecha=False):
        """o friso fino em cima da chapa: a fresta da porta, o vinco"""
        if fecha: pts = list(pts) + [pts[0]]
        L = []
        for a, b in zip(pts, pts[1:]):
            n = max(1, round(math.hypot(b[0] - a[0], b[1] - a[1]) / passo)); L += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]
        L.append(pts[-1]); lado = []
        for i, p in enumerate(L):
            a, b = L[max(0, i - 1)], L[min(len(L) - 1, i + 1)]; d = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; nx, ny = -(b[1] - a[1]) / d * larg / 2, (b[0] - a[0]) / d * larg / 2
            q = self.na_chapa(eixo, p[0] + nx, p[1] + ny, longe), self.na_chapa(eixo, p[0] - nx, p[1] - ny, longe); lado.append(q)
        for (a, b), (c, d) in zip(lado, lado[1:]):
            if None in (a, b, c, d) or (a - c).length > passo * 4: continue
            self.face([b, d, c, a] if eixo in ('dir', 'frente', 'cima') else [a, c, d, b], mat)

    # ---- fechar ----
    def pronta(self, simplifica=2.2):
        """junta tudo num dicionário simples, com a normal de cada canto"""
        v, f, m, uv, nn = [], [], [], [], []
        if self.casco:
            bm = self.casco; bm.normal_update()
            bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=4e-4); bm.normal_update()
            bmesh.ops.dissolve_degenerate(bm, dist=1e-4, edges=bm.edges[:]); bm.normal_update()
            if simplifica: bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(simplifica), use_dissolve_boundaries=False, verts=bm.verts[:], edges=bm.edges[:], delimit={'MATERIAL', 'UV'}); bm.normal_update()
            bmesh.ops.triangulate(bm, faces=[x for x in bm.faces if len(x.verts) > 4]); bm.normal_update()
            for i, q in enumerate(bm.verts): q.index = i; v.append(tuple(q.co))
            esc = self.mats.index('escuro') if 'escuro' in self.mats else -1
            for x in bm.faces:
                f.append([q.index for q in x.verts]); m.append(x.material_index); uv.append([tuple(l[self.cuv].uv) for l in x.loops])
                nn.append([tuple(x.normal if x.material_index == esc else self.normal_do_molde(q.co, x.normal)) for q in x.verts])
        o = len(v); bm = self.bm; bm.normal_update()
        for i, q in enumerate(bm.verts): q.index = i; v.append(tuple(q.co))
        for x in bm.faces:
            f.append([q.index + o for q in x.verts]); m.append(x.material_index); uv.append([tuple(l[self.uv].uv) for l in x.loops]); ns = []
            dadas = self.normais.get(x)          # (a folha da copa: a normal vem de quem fez, a do volume)
            for q in (() if dadas else x.verts):
                if not x.smooth: ns.append(tuple(x.normal)); continue
                s = Vector()
                for g in q.link_faces:
                    if g.normal.dot(x.normal) > 0.6: s += g.normal * g.calc_area()
                ns.append(tuple(s.normalized() if s.length > 1e-9 else x.normal))
            nn.append([tuple(q) for q in dadas] if dadas else ns)
        us = sorted(set(m)); mats = [self.mats[i] for i in us]; m = [us.index(i) for i in m]
        xs = [p[0] for p in v]; ys = [p[1] for p in v]
        return dict(nome=self.nome, v=v, f=f, m=m, mats=mats, uv=uv, n=nn, tri=sum(len(q) - 2 for q in f),
                    pegada=self.pegadas or [[(min(xs), min(ys)), (max(xs), min(ys)), (max(xs), max(ys)), (min(xs), max(ys))]], altura=self.altura, caixa=[min(xs), min(ys), min(p[2] for p in v), max(xs), max(ys), max(p[2] for p in v)])


def cobrir(d, MAT):
    """a coordenada da textura de desgaste em cada face que usa uma: projetada pela face, em voltas da textura; na madeira, o veio corre no comprido da tábua"""
    pai = list(range(len(d['v'])))
    def raiz(i):
        while pai[i] != i: pai[i] = pai[pai[i]]; i = pai[i]
        return i
    com = [MAT[m].get('tex') for m in d['mats']]
    if not any(com): return d
    for f in d['f']:
        a = raiz(f[0])
        for i in f[1:]: pai[raiz(i)] = a
    cx = {}
    for i, p in enumerate(d['v']): r = raiz(i); c = cx.setdefault(r, [list(p), list(p)]); c[0] = [min(a, b) for a, b in zip(c[0], p)]; c[1] = [max(a, b) for a, b in zip(c[1], p)]
    ordem = {r: k for k, r in enumerate(sorted(cx, key=lambda r: tuple(round(v, 3) for v in cx[r][0] + cx[r][1])))}; uv = list(d['uv'])
    for k, (f, m) in enumerate(zip(d['f'], d['m'])):
        if not com[m]: continue
        P = [Vector(d['v'][i]) for i in f]; n = Vector()
        for a, b in zip(P, P[1:] + P[:1]): n += a.cross(b)
        e = max(range(3), key=lambda j: abs(n[j])); r = raiz(f[0]); M_ = MAT[d['mats'][m]]['metros']; h = ordem[r] * .381966; ax = {0: (1, 2), 1: (0, 2), 2: (0, 1)}[e]
        if com[m] == 'madeira': g = max(range(3), key=lambda j: cx[r][1][j] - cx[r][0][j]); ax = (g, next(j for j in range(3) if j not in (g, e))) if g != e else ax; ax = ax[::-1] if MAT[d['mats'][m]].get('desce') else ax
        q = [(p[ax[0]] / M_ + h * 1.7 % 1, p[ax[1]] / M_ + h % 1) for p in P]; o = (math.floor(min(a for a, _ in q)), math.floor(min(b for _, b in q))); uv[k] = [(a - o[0], b - o[1]) for a, b in q]
    d['uv'] = uv; return d
def sombra_de_canto(d, raio=.42, forca=.80):
    """quanto cada canto de face está encoberto (1: livre): raios curtos em volta da normal, e o chão embaixo de quem pisa nele"""
    from mathutils.bvhtree import BVHTree
    A = BVHTree.FromPolygons([Vector(p) for p in d['v']], d['f']); chao = -.06 < d['caixa'][2] < .06; D = []; N_ = 18
    for i in range(N_): z = math.sqrt(1 - (i + .5) / N_); r = math.sqrt(1 - z * z); D.append((r * math.cos(i * 2.39996), r * math.sin(i * 2.39996), z))
    ja = {}; saida = []
    for f, nn in zip(d['f'], d['n']):
        L = []
        for i, n in zip(f, nn):
            k = (tuple(round(c, 3) for c in d['v'][i]), tuple(round(c, 1) for c in n))
            if k not in ja:
                n_ = Vector(n); x = n_.orthogonal().normalized(); y = n_.cross(x); p = Vector(d['v'][i]) + n_ * .006; s = 0
                for a, b, c in D:
                    w = x * a + y * b + n_ * c; h, hn, _, t = A.ray_cast(p, w, raio)
                    if h is not None and hn.dot(w) < 0: s += 1 - t / raio
                    elif chao and w.z < -.01 and h is None and p.z / -w.z < raio: s += .75 * (1 - max(0, p.z) / -w.z / raio)
                ja[k] = max(.36, 1 - forca * s / N_ * 1.35)
            L.append(ja[k])
        saida.append(L)
    return saida

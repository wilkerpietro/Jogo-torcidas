"""
A CENA DE DENTRO (o Blender, 23/12/2026): o que o bar e a subsede têm em comum
— e a sede vai ter. Os materiais do salão, a parede com vão, o teto que some, a
ficha que o jogo lê. O que a cena de dentro pede está explicado em bar.py.
"""
import json, math, os, sys
import bmesh
import bpy
import base as B
import panos as PN

Y = lambda yb: -yb

def materiais(MAT, T, M):
    M['asfalto'] = MAT('asfalto', 'asfalto', (1, 1, 1), 6.0)
    M['calcada'] = MAT('calcada', 'calcada', (1, 1, 1), 4.0)
    M['meiofio'] = MAT('meiofio', 'concreto', (0.85, 0.84, 0.80), 1.0)
    M['faixa'] = MAT('faixa', None, (0.92, 0.92, 0.90), rug=0.7)
    M['faixa_am'] = MAT('faixa_am', None, (0.90, 0.68, 0.12), rug=0.7)
    M['torcida1'] = MAT('torcida1', 'reboco', (0.62, 0.16, 0.13), 3.0)
    M['torcida2'] = MAT('torcida2', 'reboco', (0.93, 0.90, 0.84), 3.0)
    T['parede'] = B._img('parede', B.np.full((16, 16, 3), 0.95, B.np.float32))
    for k in ('fora', 'dentro'):          # as paredes: a folha tem 12,8 × 3,25 m, no jogo a tinta e o desenho da torcida (panos3d.js)
        M['parede_' + k] = MAT('parede_' + k, 'parede', (0.62, 0.16, 0.13)); MAT.uv[M['parede_' + k]] = (12.8, 3.25)
    M['xadrez_cl'] = MAT('xadrez_cl', None, (0.60, 0.55, 0.45), rug=0.45)
    M['xadrez_es'] = MAT('xadrez_es', None, (0.36, 0.09, 0.075), rug=0.45)
    M['ceramica'] = MAT('ceramica', None, (0.40, 0.19, 0.13), rug=0.55)
    M['azulejo'] = MAT('azulejo', None, (0.56, 0.62, 0.62), rug=0.35)
    M['balcao'] = MAT('balcao', 'madeira', (0.62, 0.40, 0.28), 1.5)
    M['granito'] = MAT('granito', None, (0.16, 0.16, 0.17), rug=0.25)
    M['inox'] = MAT('inox', None, (0.62, 0.64, 0.66), rug=0.3, metal=0.7)
    M['tv'] = MAT('tv', None, (0.10, 0.45, 0.16), luz=(0.10, 0.50, 0.18, 0.8))
    M['feltro'] = MAT('feltro', None, (0.05, 0.36, 0.20), rug=1.0)
    M['cerveja'] = MAT('cerveja', None, (0.36, 0.17, 0.05), rug=0.25)
    M['ouro'] = MAT('ouro', None, (0.75, 0.52, 0.14), rug=0.3, metal=0.6)
    M['panos'] = PN.material(MAT, T)

class Interior:
    def __init__(self, K, MAT, M, HC, E, PE):
        self.K, self.MAT, self.M, self.HC, self.E, self.PE = K, MAT, M, HC, E, PE
        self._clones = {}

    def ret(self, x0, x1, y0, y1, z, mat):
        self.K.quad((x0, Y(y1), z), (x1, Y(y1), z), (x1, Y(y0), z), (x0, Y(y0), z), mat)
    def cx(self, x0, x1, y0, y1, z0, z1, mat, **kw):
        self.K.caixa((x0 + x1) / 2, Y((y0 + y1) / 2), z0, x1 - x0, y1 - y0, z1 - z0, mat, **kw)
    def bloq(self, x0, x1, y0, y1, h):
        self.K.bloqueia([(x0, Y(y0)), (x1, Y(y0)), (x1, Y(y1)), (x0, Y(y1))], h)

    def subir(self, dz, fn, *a, **kw):
        """as peças que montam do chão (z=0) sobem pro piso"""
        n0 = len(self.K.bm.verts); fn(*a, **kw); self.K.bm.verts.ensure_lookup_table()
        for i in range(n0, len(self.K.bm.verts)): self.K.bm.verts[i].co.z += dz

    def como_teto(self, i):
        if i not in self._clones:
            m = self.MAT.lista[i].copy(); m.name = 'teto_' + self.MAT.lista[i].name
            self.MAT.lista.append(m); self.MAT.uv.append(self.MAT.uv[i]); self._clones[i] = len(self.MAT.lista) - 1
        return self._clones[i]
    def teto(self, fn):
        """o que `fn` montar é o que some por cima do salão"""
        n0, e0 = len(self.K.bm.faces), len(self.K.extras)
        fn(); self.K.bm.faces.ensure_lookup_table()
        for i in range(n0, len(self.K.bm.faces)): self.K.bm.faces[i].material_index = self.como_teto(self.K.bm.faces[i].material_index)
        for ob in self.K.extras[e0:]:
            i = self.MAT.lista.index(ob.data.materials[0]); ob.data.materials[0] = self.MAT.lista[self.como_teto(i)]

    def parede_x(self, x0, x1, y, vaos=(), h=None, fora='parede_fora', dentro='parede_dentro', hp=2.55):
        """parede ao longo de x (a de fora olha pro sul); `vaos`: [(x0, x1)]"""
        h = h or self.PE
        def trecho(a, b, z0, z1): self.cx(a, b, y - self.E / 2, y + self.E / 2, z0, z1, self.M[dentro], mats={'frente': self.M[fora], 'topo': self.M['cru']}, base=z0 > 1)
        a = x0
        for v0, v1 in sorted(vaos) + [(x1, x1)]:
            if v0 - a > 0.05:
                trecho(a, v0, self.HC, self.HC + h); self.bloq(a, v0, y - 0.35, y + 0.35, h)
                self.cx(a, v0, y + self.E / 2, y + self.E / 2 + 0.03, self.HC, self.HC + 0.5, self.M['ceramica'])
            if v1 > v0:
                trecho(v0, v1, self.HC + hp, self.HC + h)
                self.cx(v0, v1, y + self.E / 2 - 0.02, y + self.E / 2 + 0.26, self.HC + hp - 0.02, self.HC + hp + 0.3, self.M['aluminio'])      # o rolo da porta
                self.cx(v0, v1, y - 0.03, y + 0.03, self.HC + hp - 0.22, self.HC + hp, self.M['enrolar'])
                for xx in (v0, v1): self.cx(xx - 0.05, xx + 0.05, y + self.E / 2, y + self.E / 2 + 0.08, self.HC, self.HC + hp, self.M['aluminio'])
            a = v1
    def parede_y(self, x, y0, y1, vaos=(), h=None, fora='parede_fora', dentro='parede_dentro', hp=2.55, lado=-1):
        """parede ao longo de y; a de fora olha pro oeste (`lado` −1) ou pro leste"""
        h = h or self.PE
        f, d = ('esq', 'dir') if lado < 0 else ('dir', 'esq')
        def trecho(a, b, z0, z1): self.cx(x - self.E / 2, x + self.E / 2, a, b, z0, z1, self.M[dentro], mats={f: self.M[fora], 'topo': self.M['cru'], 'frente': self.M[fora], 'tras': self.M[fora]}, base=z0 > 1)
        a = y0
        for v0, v1 in sorted(vaos) + [(y1, y1)]:
            if v0 - a > 0.05:
                trecho(a, v0, self.HC, self.HC + h); self.bloq(x - 0.35, x + 0.35, a, v0, h)
                xf = x + lado * (self.E / 2 + 0.015); self.cx(xf - 0.015, xf + 0.015, a, v0, self.HC, self.HC + 0.5, self.M['ceramica'])
            if v1 > v0:
                trecho(v0, v1, self.HC + hp, self.HC + h)
                xr = x + lado * (self.E / 2 + 0.12); self.cx(xr - 0.14, xr + 0.14, v0, v1, self.HC + hp - 0.02, self.HC + hp + 0.3, self.M['aluminio'])
                self.cx(x - 0.03, x + 0.03, v0, v1, self.HC + hp - 0.22, self.HC + hp, self.M['enrolar'])
            a = v1

    def terminar(self, nome):
        """a cena vira objeto; devolve (objeto, px, pt): `pt` põe o ponto no chão livre mais perto"""
        self.anda, self.alt, self.piso = B.grades(self.K); anda = self.anda
        self.ob = self.K.terminar(nome); px = lambda m: round(m * B.PX)
        def livre(p):
            k0, r0 = p['x'] // B.CEL, p['y'] // B.CEL
            for raio in range(40):
                for r in range(r0 - raio, r0 + raio + 1):
                    for k in range(k0 - raio, k0 + raio + 1):
                        if max(abs(r - r0), abs(k - k0)) == raio and 0 <= r < B.ROWS and 0 <= k < B.COLS and anda[r, k]:
                            p['x'], p['y'] = round((k + 0.5) * B.CEL), round((r + 0.5) * B.CEL); return p
            raise SystemExit('ponto sem chão: %s' % p)
        return self.ob, px, lambda x, y, **kw: livre(dict(x=px(x), y=px(y), **kw))

    def salvar(self, saida, base, var, nome, nivel, casa, spawns, entradas, fugas, pm, textos, fora, dentro):
        """a ficha, o modelo, as vistas (`--vistas`: `fora` com o teto, `dentro` sem) e a foto de cima (sem o teto: é a cena 2D)"""
        px = lambda m: round(m * B.PX); arq = lambda n: os.path.join(saida, n); ob = self.ob
        dados = dict(id='%s-%s' % (base, var), base=base, nivel=nivel, nome=nome, largura=B.W_PX, altura=B.H_PX, celula=B.CEL,
                     mascara=B.mascara_txt(self.anda), alturas=B.rle_txt(self.alt), pisos=B.rle_txt(self.piso),
                     postes=[[px(t[0]), px(-t[1]), px(t[2]), px(-t[3])] + ([round(t[4], 2)] if len(t) > 4 else []) for t in self.K.postes],
                     spawns=spawns, entradas=entradas, fugas=fugas, pmPostos=pm, escala=B.PX,
                     dentro=[px(v) for v in casa] if casa else None, textos=textos)                       # (chegando perto de `dentro`, o teto some)
        with open(arq('%s_%s.json' % (base, var)), 'w') as f: json.dump(dados, f, ensure_ascii=False)
        B.exportar_glb(arq('%s_%s.glb' % (base, var)), ob)
        print('TRIANGULOS', sum(len(p.vertices) - 2 for p in ob.data.polygons))
        am = int(os.environ.get('AMOSTRAS', '12')); vistas = '--vistas' in sys.argv
        if vistas: B.vistas(arq('vista_%s_%s' % (base, var)), fora, amostras=am)
        some = {i for i, m in enumerate(ob.data.materials) if m.name.startswith('teto_')}
        bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in some], context='FACES'); bm.to_mesh(ob.data); bm.free()
        if vistas: B.vistas(arq('dentro_%s_%s' % (base, var)), dentro, amostras=am)
        if '--sem-foto' not in sys.argv: B.foto_de_cima(arq('%s_%s.png' % (base, var)), amostras=am)
        print('PRONTO', var)

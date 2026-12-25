"""O ESTÚDIO: a peça vira objeto do Blender, com material, luz de céu e câmera, só pra conferir (nada daqui vai pro jogo)."""
import bpy, math, os
from mathutils import Vector
import materiais
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
def linear(h): return tuple((lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))
def material(nome, cor=None):
    s = dict(materiais.MATERIAIS.get(nome) or materiais.MATERIAIS['plastico']); chave = 'v_' + nome + (cor or '')
    if chave in bpy.data.materials: return bpy.data.materials[chave]
    m = bpy.data.materials.new(chave); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*linear(cor or s['cor']), 1)
    b.inputs['Roughness'].default_value = s['asp']; b.inputs['Metallic'].default_value = s.get('met', 0)
    if s.get('verniz'): b.inputs['Coat Weight'].default_value = 1.0; b.inputs['Coat Roughness'].default_value = 0.06
    if s.get('luz'): b.inputs['Emission Color'].default_value = (*linear(s['luz']), 1); b.inputs['Emission Strength'].default_value = s.get('forca', 1)
    if s.get('transp'): b.inputs['Alpha'].default_value = s['transp']
    if s.get('folha'):
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(RAIZ, s['folha']), check_existing=True); m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if s.get('alfa'): m.node_tree.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    return m
def objeto(d, cor=None, cor2=None):
    me = bpy.data.meshes.new(d['nome']); me.from_pydata(d['v'], [], d['f'])
    for n in d['mats']: me.materials.append(material(n, (None, cor, cor2)[(materiais.MATERIAIS.get(n) or {}).get('tinta', 0)]))
    for p, m in zip(me.polygons, d['m']): p.material_index = m; p.use_smooth = True
    uv = me.uv_layers.new(name='uv'); k = 0; nn = []
    for u, n in zip(d['uv'], d['n']):
        for a, b in zip(u, n): uv.data[k].uv = a; k += 1; nn.append(b)
    me.normals_split_custom_set(nn); ob = bpy.data.objects.new(d['nome'], me); bpy.context.collection.objects.link(ob); return ob
def estudio(noite=False, chao=True):
    w = bpy.data.worlds.new('ceu'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; t = nt.nodes.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(os.path.join(RAIZ, 'cenario3d/img/ceu_dia.jpg'), check_existing=True); nt.links.new(t.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.05 if noite else 0.75
    s = bpy.data.lights.new('sol', 'SUN'); s.energy = 0.05 if noite else 3.6; s.angle = 0.02; s.color = (1, .95, .86); o = bpy.data.objects.new('sol', s); o.rotation_euler = (math.radians(48), math.radians(10), math.radians(150)); bpy.context.collection.objects.link(o)
    if noite:
        for x in (-6, 6): l = bpy.data.lights.new('poste', 'POINT'); l.energy = 900; l.color = (1, .72, .42); l.shadow_soft_size = 0.2; q = bpy.data.objects.new('poste', l); q.location = (x, 5, 7); bpy.context.collection.objects.link(q)
    if chao:
        me = bpy.data.meshes.new('chao'); me.from_pydata([(-80, -80, 0), (80, -80, 0), (80, 80, 0), (-80, 80, 0)], [], [(0, 1, 2, 3)]); m = bpy.data.materials.new('asfalto'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 0.95
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(RAIZ, 'ferramentas/blender/texturas_cc0/Asphalt025C/Color.jpg'), check_existing=True); g = m.node_tree.nodes.new('ShaderNodeTexCoord'); e = m.node_tree.nodes.new('ShaderNodeMapping'); e.inputs['Scale'].default_value = (0.35,) * 3
        m.node_tree.links.new(g.outputs['Object'], e.inputs['Vector']); m.node_tree.links.new(e.outputs['Vector'], t.inputs['Vector']); m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color']); me.materials.append(m); bpy.context.collection.objects.link(bpy.data.objects.new('chao', me))
def camera(de, para, lente=50, orto=None):
    c = bpy.data.cameras.new('cam'); c.lens = lente; o = bpy.data.objects.new('cam', c); o.location = de; o.rotation_euler = (Vector(para) - Vector(de)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o
    if orto: c.type = 'ORTHO'; c.ortho_scale = orto
    return o
def fotografar(arq, larg=1500, alt=950, amostras=24, transparente=False):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = amostras; s.cycles.use_denoising = True; s.render.resolution_x = larg; s.render.resolution_y = alt; s.render.filepath = arq; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.film_transparent = transparente; s.cycles.max_bounces = 4
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transparente else 'RGB'; bpy.ops.render.render(write_still=True); print('foto', arq, flush=True)

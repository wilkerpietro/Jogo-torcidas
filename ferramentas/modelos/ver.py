"""o mostruário: blender -b --factory-startup --python ferramentas/modelos/ver.py -- SAIDA.png nome[,nome...] [--perto] [--amostras=24] [--noite]"""
import sys, os, math, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy; from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
import catalogo, cena
args = sys.argv[sys.argv.index('--') + 1:]; saida, nomes = args[0], args[1].split(','); opc = dict(a[2:].split('=') if '=' in a else (a[2:], '1') for a in args[2:])
cols = int(opc.get('cols', max(1, round(math.sqrt(len(nomes) * 1.4))))); passo = [0, 0]; feitos = []
for i, n in enumerate(nomes):
    d = catalogo.fazer(n); feitos.append(d); print('%-18s %5d triângulos | %.2f × %.2f × %.2f m' % (n, d['tri'], d['caixa'][3] - d['caixa'][0], d['caixa'][4] - d['caixa'][1], d['caixa'][5]), flush=True)
px = max(d['caixa'][3] - d['caixa'][0] for d in feitos) + 0.7; py = max(d['caixa'][4] - d['caixa'][1] for d in feitos) + 0.9; lin = math.ceil(len(nomes) / cols)
for i, d in enumerate(feitos):
    c = catalogo.CORES_DE.get(d['nome'], (catalogo.CORES[i % len(catalogo.CORES)], None)); ob = cena.objeto(d, *c); ob.location = ((i % cols - (cols - 1) / 2) * px, -(i // cols - (lin - 1) / 2) * py, 0); ob.rotation_euler[2] = math.radians(float(opc.get('gira', 0)))
cena.estudio(noite='noite' in opc)
az, el = float(opc.get('az', 38)), float(opc.get('el', 24)); raio = max(cols * px, lin * py) * float(opc.get('raio', 1.0)); alvo = Vector((0, 0, float(opc.get('alvo', 0.5))))
cena.camera(alvo + Vector((math.cos(math.radians(az)) * math.cos(math.radians(el)), math.sin(math.radians(az)) * math.cos(math.radians(el)), math.sin(math.radians(el)))) * raio * 1.0, alvo, lente=float(opc.get('lente', 50)))
cena.fotografar(saida, int(opc.get('larg', 1200)), int(opc.get('alt', 760)), int(opc.get('amostras', 12)))

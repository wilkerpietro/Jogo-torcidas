"""A Avenida Princesa d'Oeste, atrás do Brinco de Ouro, pelo satélite de 7 cm (28/12/2026). As outras ruas já estavam medidas no .chao.json; este programa só
põe (ou troca) o que é da Princesa. Tudo no quadro da ficha.
  python3 ferramentas/estadios/arredores/fontes/estadio-brinco-de-ouro/princesa.py"""
import json, math, os
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'estadio-brinco-de-ouro.chao.json'); D = json.load(open(A)); M = 'princesa'
P = lambda t: [[float(x) for x in p.split(',')] for p in t.split()]
for k in ('calcadas', 'canteiros', 'pintura', 'itens'): D[k] = [x for x in D.get(k, []) if x.get('grupo') != M]
poe = lambda k, **x: D[k].append(dict(x, grupo=M))
norte = P('-330,181 -260,177 -190,172 -150,168.4 -100,163.6 -45,161 60,161 100,162.6 130,166.6 170,174.6 200,183.4 240,200 300,238 360,276')
sul = P('-330,167 -260,160 -190,153.4 -160,151.6 -140,148.2 -110,144.6 -90,140.6 -70,139.6 -45,139.5 60,139.5 85,139.2 104,139 120,140.8 140,145.6 160,150.6 180,156.6 205,166 240,182 300,220 360,258')
D['ruas']["Avenida Princesa d'Oeste"] = [{'eixo': norte, 'larg': 13}, {'eixo': sul, 'larg': 9}]
CC = '#aaa294'
poe('calcadas', nome="Princesa d'Oeste, o muro do clube", fio=P('-79,133.6 -60,134.4 -45,135 -20,135.4 40,135.6 69.4,135.6'), muro=P('-79,131.2 -60,131.2 -45,130.8 -20,130.4 40,130.4 69.4,130.8'), trechos=[{'piso': 'cimento_placas', 'cor': CC, 'mato': .1, 'ate': [-20, 135.4]}, {'piso': 'cimento_velho', 'cor': CC, 'mato': .2}], fundo=0)
poe('canteiros', pol=P('-68,154 -52,154.4 -48,150 -52,146.4 -66,147.6 -72,150'), piso='paver_vermelho', cor='#b08a74', cor_fio='cimento')
poe('canteiros', pol=P('-89.4,154.6 -75,154 -76,147 -80,145 -87,145.2 -90,149'), piso='grama', cor='#7f8a55', cor_fio='cimento')
poe('canteiros', pol=P('-45,153.8 60,153.8 94,153.8 94,145 60,144.2 -45,144.2'), piso='cimento_placas', cor='#b3aa98', cor_fio='cimento')
for a, b in ((-39, -11), (-9, 48), (52, 60), (72, 80), (84, 93)): poe('canteiros', pol=P(f'{a},153.4 {b},153.4 {b},148 {a},148'), piso='grama', cor='#868a58', cor_fio='cimento')
poe('canteiros', pol=P('96,145 116,145.8 132,149.4 150,154 170,159.6 190,168 204,174.4 202,178 186,173 168,168 150,163.4 130,158.8 112,155.6 96,154.4'), piso='grama', cor='#7c8452', cor_fio='cimento')
poe('canteiros', pol=P('-155,160.4 -145,155 -130,152 -110,150 -99,149 -97,156.4 -120,158.4 -140,161 -155,163'), piso='grama', cor='#7f8a55', cor_fio='cimento')
desl = lambda pts, d: [[round(p[0] - d * (b[1] - a[1]) / math.dist(a, b), 2), round(p[1] + d * (b[0] - a[0]) / math.dist(a, b), 2)] for i, p in enumerate(pts) for a, b in [(pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)])]]
for e, ks in ((sul[2:-3], (-1.4, 1.5)), (norte[2:-3], (-3.2, 0, 3.2))):
    for k in ks: poe('pintura', t='tracejada_branca', pts=desl(e, k), w=.13, traco=3, vao=5)
for p in ('-66,143 -48,143', '-66,140.4 -48,140.4', '-66,137.6 -48,137.6'): poe('pintura', t='branca', pts=P(p), w=.14)
poe('pintura', t='faixa_pedestre', de=[-90, 132.6], ate=[-80, 132.6], n=10, larg=4.6, w=.45, barra=[0, 1])
poe('pintura', t='branca', pts=P('-48.6,143.4 -48.6,135.4'), w=.4)
poe('pintura', t='faixa_pedestre', de=[-44.6, 143.4], ate=[-44.6, 135.6], n=8, larg=3.6, w=.45, barra=[1, 0])
for i, (u, v) in enumerate(P('103,152 112,152.4 120,154.6 131,157 140,159 150,161 172,165 -33,137.4 104,128 112,134 117,125 -60,151')): poe('itens', t='planta', u=u, v=v, de='coqueiro', h=5.6 + (i % 3) * .7, w=4.4, na_rua=True)
poe('itens', t='planta', u=74, v=149, de='oiti', h=8, w=9, na_rua=True); poe('itens', t='planta', u=-100, v=152, de='oiti', h=9, w=11, na_rua=True); poe('itens', t='planta', u=-103, v=134, de='oiti', h=8, w=9, na_rua=True)
for u in range(-30, 90, 30): poe('itens', t='poste_metal', u=u, v=145, h=10, na_rua=True)
json.dump(D, open(A, 'w'), ensure_ascii=False, separators=(',', ':')); print({k: len(D[k]) for k in ('ruas', 'calcadas', 'canteiros', 'pintura', 'itens')})

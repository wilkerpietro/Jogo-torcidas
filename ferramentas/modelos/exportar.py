"""
AS PEÇAS PRO JOGO (25/12/2026): blender -b --factory-startup --python ferramentas/modelos/exportar.py -- [nome ...]   (sem nome: todas)

Cada peça vira cenario3d/dados/pecas3d/<nome>.js, que o cenario3d/js/pecas3d.js só baixa quando alguém pede. Por material: a posição em mm
(Int16), a normal em 8 bits, a textura em 16 e os índices. Os eixos já saem os do three: X pra frente, Y pra cima, Z = −y.
"""
import sys, os, json, base64
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import catalogo, materiais, oficina
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); DEST = os.path.join(RAIZ, 'cenario3d', 'dados', 'pecas3d'); os.makedirs(DEST, exist_ok=True)
nomes = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []; todas = list(catalogo.PECAS); nomes = nomes or todas
def gravar(d):
    leve = d['nome'].endswith('_leve'); SO = oficina.sombra_de_canto(d)
    partes = []; blob = b''; mm = 1 if max(abs(q) for q in d['caixa']) < 32 else 2      # (a peça de mais de 32 m guarda a posição de 2 em 2 mm)
    for k, nm in enumerate(d['mats']):
        idx = {}; P, N, U, I, O = [], [], [], [], []; tex = bool(materiais.MATERIAIS[nm].get('tex')) and not leve; liso = bool(materiais.MATERIAIS[nm].get('luz') or materiais.MATERIAIS[nm].get('transp') or nm in ('copa', 'malha')); folha = bool(materiais.MATERIAIS[nm].get('folha') or materiais.MATERIAIS[nm].get('imagem'))
        for f, m, uv, nn, so in zip(d['f'], d['m'], d['uv'], d['n'], SO):
            if m != k: continue
            q = []
            for i, a, n, s in zip(f, uv, nn, so):
                p = d['v'][i]; ch = tuple(round(c * 1000 / mm) for c in (p[0], p[2], -p[1])) + tuple(round(c * 127) for c in (n[0], n[2], -n[1])) + (tuple(round(min(1, max(0, c)) * 65535) for c in a) if folha else tuple(max(-32767, min(32767, round(c * 700))) for c in a) if tex else ())
                if ch not in idx: idx[ch] = len(idx); P.append(ch[:3]); N.append(ch[3:6]); U.append(ch[6:8]); O.append(255 if liso else round(s * 255))
                q.append(idx[ch])
            for j in range(1, len(q) - 1):
                if len({q[0], q[j], q[j + 1]}) == 3: I.append((q[0], q[j], q[j + 1]))
        if not I: continue
        assert len(P) < 65536
        blob += np.array(P, '<i2').tobytes() + np.array(N, 'i1').tobytes() + (np.array(U, '<u2').tobytes() if folha else np.array(U, '<i2').tobytes() if tex else b'') + np.array(O, 'u1').tobytes() + np.array(I, '<u2').tobytes(); partes.append([nm, len(P), len(I)] + ([1] if tex else []))
    c = d['caixa']; ficha = dict(nome=d['nome'], comp=round(c[3] - c[0], 2), larg=round(c[4] - c[1], 2), alt=round(c[5], 2), pegada=[[[round(a, 2), round(b, 2)] for a, b in p] for p in d['pegada']], altura=round(d['altura'], 2), tri=sum(p[2] for p in partes), cores=[x for x in catalogo.CORES_DE.get(d['nome'], ())])
    with open(os.path.join(DEST, d['nome'] + '.js'), 'w') as f: f.write('/* GERADO por ferramentas/modelos/exportar.py */\nexport default ' + json.dumps(dict(ficha, **({'mm': mm} if mm > 1 else {}), sombra=1, partes=partes, dados=base64.b64encode(blob).decode()), ensure_ascii=False, separators=(',', ':')) + ';\n')
    return ficha
arq = os.path.join(DEST, '_catalogo.js'); fichas = {}
if os.path.exists(arq): t = open(arq).read(); fichas = json.loads(t[t.index('PECAS = ') + 8:t.index(';\n', t.index('PECAS = '))])
for n in nomes: fichas[n] = gravar(catalogo.fazer(n)); print('%-20s %5d triângulos  %4d KB' % (n, fichas[n]['tri'], os.path.getsize(os.path.join(DEST, n + '.js')) // 1024), flush=True)
with open(arq, 'w') as f:
    f.write('/* GERADO por ferramentas/modelos/exportar.py — o catálogo das peças: as medidas (m), a pegada no chão ([x pra frente, y pra esquerda]), as cores de fábrica */\nexport const PECAS = '
            + json.dumps({k: fichas[k] for k in todas if k in fichas}, ensure_ascii=False, separators=(',', ':')) + ';\nexport const MATERIAIS = ' + json.dumps(materiais.MATERIAIS, ensure_ascii=False, separators=(',', ':')) + ';\nexport const CORES = ' + json.dumps(catalogo.CORES) + ';\n')
print('EXPORTADO', len(nomes))

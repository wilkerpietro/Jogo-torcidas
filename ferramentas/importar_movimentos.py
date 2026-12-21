#!/usr/bin/env python3
"""
OS MOVIMENTOS GRAVADOS (dono, 21/12/2026)
=========================================

O dono: "Faça uma análise de todos os movimentos dos bonecos pra refazer
de forma mais próxima com um movimento humano. Busque algum repositório no
github que tenha esses movimentos gravados." E, depois das perguntas:
"Os dois, testar antes" (CMU e Bandai Namco).

Lê arquivos BVH (captura de movimento) e escreve, por clipe, a rotação de
MUNDO de cada osso do mocap que corresponde a um dos 16 ossos do boneco
(`img/boneco_leve.glb`: pelvis, tronco, pescoco, cabeca, ombro/cotovelo/mao
e quadril/joelho/pe de cada lado), a 30 quadros por segundo, e a posição do
quadril na escala do boneco (a perna do mocap vira a perna do boneco).

O QUE NÃO É FEITO AQUI: a conta que põe a rotação no osso do boneco. Ela
depende do repouso do GLB (o boneco está em A, o mocap em T), e é feita na
página na hora de carregar (`js/movimentos3d.js`, `prepararRetarget`): pra
cada osso, um referencial "anatômico" (o eixo do osso e a frente do corpo)
no repouso dos dois esqueletos; a correção é a rotação de um pro outro.
Por isso o arquivo leva, junto, a direção de repouso de cada osso do mocap
(`repouso`): do começo do osso até o filho.

USO
    python3 ferramentas/importar_movimentos.py varrer ARQ.bvh
        linha do tempo (altura do quadril, velocidade dos punhos e pés),
        pra escolher o trecho de cada clipe
    python3 ferramentas/importar_movimentos.py gerar LISTA.json SAIDA.js [NOME_GLOBAL]
        LISTA: [{"id", "nome", "arq", "ini", "fim", "laço", "fonte"}] (segundos)

AS FONTES
- CMU Graphics Lab Motion Capture Database, na conversão BVH de Bruce Hahne
  (github.com/una-dinosauria/cmu-mocap). Uso livre, inclusive comercial.
  É a única que entra no repositório.
- Bandai Namco Research Motion Dataset (github.com/BandaiNamcoResearchInc/
  Bandai-Namco-Research-Motiondataset). CC BY-NC-ND 4.0: proíbe uso comercial
  e distribuir adaptação. O dono (21/12/2026): fica fora do repositório; a
  comparação vai pra ele em vídeo e print.
"""
import json, math, sys
import numpy as np

# ---------------------------------------------------------------- BVH
def ler_bvh(caminho):
    tok = open(caminho).read().split()
    i = 0
    juntas = []          # {nome, pai, offset, canais}
    pilha = []
    def junta_nova(nome, pai):
        juntas.append({'nome': nome, 'pai': pai, 'offset': np.zeros(3), 'canais': []})
        return len(juntas) - 1
    atual = None
    while tok[i] != 'MOTION':
        t = tok[i]
        if t in ('ROOT', 'JOINT'):
            atual = junta_nova(tok[i+1], pilha[-1] if pilha else -1); i += 2
        elif t == 'End':
            pai = pilha[-1]
            atual = junta_nova(juntas[pai]['nome'] + '_fim', pai); i += 2
        elif t == '{':
            pilha.append(atual); i += 1
        elif t == '}':
            pilha.pop(); i += 1
        elif t == 'OFFSET':
            juntas[atual]['offset'] = np.array([float(x) for x in tok[i+1:i+4]]); i += 4
        elif t == 'CHANNELS':
            n = int(tok[i+1]); juntas[atual]['canais'] = tok[i+2:i+2+n]; i += 2 + n
        else:
            i += 1
    i += 1
    assert tok[i] == 'Frames:'; nq = int(tok[i+1]); i += 2
    assert tok[i] == 'Frame' and tok[i+1] == 'Time:'; dt = float(tok[i+2]); i += 3
    dados = np.array([float(x) for x in tok[i:]]).reshape(nq, -1)
    return juntas, dt, dados

def rot_eixo(eixo, ang):
    c, s = math.cos(ang), math.sin(ang)
    if eixo == 'X': return np.array([[1,0,0],[0,c,-s],[0,s,c]])
    if eixo == 'Y': return np.array([[c,0,s],[0,1,0],[-s,0,c]])
    return np.array([[c,-s,0],[s,c,0],[0,0,1]])

def mundo(juntas, dados):
    """posição e rotação de mundo de cada junta, por quadro"""
    nq = len(dados); nj = len(juntas)
    P = np.zeros((nq, nj, 3)); R = np.zeros((nq, nj, 3, 3))
    for q in range(nq):
        col = 0
        for j, J in enumerate(juntas):
            pos = J['offset'].copy(); rot = np.eye(3)
            for c in J['canais']:
                v = dados[q, col]; col += 1
                # o canal de posição SUBSTITUI o offset (a Bandai põe posição em
                # todas as juntas, com o valor do offset; o CMU só na raiz, com offset 0)
                if c.endswith('position'): pos['XYZ'.index(c[0])] = v
                else: rot = rot @ rot_eixo(c[0], math.radians(v))
            if J['pai'] < 0:
                P[q, j] = pos; R[q, j] = rot
            else:
                p = J['pai']
                P[q, j] = P[q, p] + R[q, p] @ pos
                R[q, j] = R[q, p] @ rot
    return P, R

def repouso(juntas):
    """posição de cada junta com todas as rotações zeradas"""
    P = np.zeros((len(juntas), 3))
    for j, J in enumerate(juntas):
        P[j] = J['offset'] + (P[J['pai']] if J['pai'] >= 0 else 0)
    return P

# ---------------------------------------------------------------- o mapa dos ossos
# osso do boneco -> (junta do mocap cuja rotação ele copia, junta-filha que dá a direção)
MAPA = {
  'cmu': {
    'pelvis': ('Hips', 'Spine'), 'tronco': ('Spine1', 'Neck1'), 'pescoco': ('Neck1', 'Head'),
    'cabeca': ('Head', 'Head_fim'),
    'ombro.D': ('RightArm', 'RightForeArm'), 'cotovelo.D': ('RightForeArm', 'RightHand'), 'mao.D': ('RightHand', 'RightHandIndex1'),
    'ombro.E': ('LeftArm', 'LeftForeArm'), 'cotovelo.E': ('LeftForeArm', 'LeftHand'), 'mao.E': ('LeftHand', 'LeftHandIndex1'),
    'quadril.D': ('RightUpLeg', 'RightLeg'), 'joelho.D': ('RightLeg', 'RightFoot'), 'pe.D': ('RightFoot', 'RightToeBase'),
    'quadril.E': ('LeftUpLeg', 'LeftLeg'), 'joelho.E': ('LeftLeg', 'LeftFoot'), 'pe.E': ('LeftFoot', 'LeftToeBase'),
    '_perna': ('LeftUpLeg', 'LeftLeg', 'LeftFoot'),
  },
  'bandai': {
    'pelvis': ('Hips', 'Spine'), 'tronco': ('Chest', 'Neck'), 'pescoco': ('Neck', 'Head'),
    'cabeca': ('Head', 'Head_fim'),
    'ombro.D': ('UpperArm_R', 'LowerArm_R'), 'cotovelo.D': ('LowerArm_R', 'Hand_R'), 'mao.D': ('Hand_R', 'Hand_R_fim'),
    'ombro.E': ('UpperArm_L', 'LowerArm_L'), 'cotovelo.E': ('LowerArm_L', 'Hand_L'), 'mao.E': ('Hand_L', 'Hand_L_fim'),
    'quadril.D': ('UpperLeg_R', 'LowerLeg_R'), 'joelho.D': ('LowerLeg_R', 'Foot_R'), 'pe.D': ('Foot_R', 'Toes_R'),
    'quadril.E': ('UpperLeg_L', 'LowerLeg_L'), 'joelho.E': ('LowerLeg_L', 'Foot_L'), 'pe.E': ('Foot_L', 'Toes_L'),
    '_perna': ('UpperLeg_L', 'LowerLeg_L', 'Foot_L'),
  },
}
OSSOS = ['pelvis','tronco','pescoco','cabeca','ombro.D','cotovelo.D','mao.D','ombro.E','cotovelo.E','mao.E',
         'quadril.D','joelho.D','pe.D','quadril.E','joelho.E','pe.E']
PERNA_BONECO = 0.433 + 0.405     # quadril→joelho→pé do boneco_leve.glb, em metros

def fonte_de(juntas):
    nomes = {J['nome'] for J in juntas}
    return 'bandai' if 'UpperArm_L' in nomes else 'cmu'

def quat(m):
    """matriz 3x3 -> quatérnio (x, y, z, w)"""
    t = m[0,0] + m[1,1] + m[2,2]
    if t > 0:
        s = math.sqrt(t + 1.0) * 2; w = 0.25 * s
        x = (m[2,1] - m[1,2]) / s; y = (m[0,2] - m[2,0]) / s; z = (m[1,0] - m[0,1]) / s
    elif m[0,0] > m[1,1] and m[0,0] > m[2,2]:
        s = math.sqrt(1.0 + m[0,0] - m[1,1] - m[2,2]) * 2
        w = (m[2,1] - m[1,2]) / s; x = 0.25 * s; y = (m[0,1] + m[1,0]) / s; z = (m[0,2] + m[2,0]) / s
    elif m[1,1] > m[2,2]:
        s = math.sqrt(1.0 + m[1,1] - m[0,0] - m[2,2]) * 2
        w = (m[0,2] - m[2,0]) / s; x = (m[0,1] + m[1,0]) / s; y = 0.25 * s; z = (m[1,2] + m[2,1]) / s
    else:
        s = math.sqrt(1.0 + m[2,2] - m[0,0] - m[1,1]) * 2
        w = (m[1,0] - m[0,1]) / s; x = (m[0,2] + m[2,0]) / s; y = (m[1,2] + m[2,1]) / s; z = 0.25 * s
    q = np.array([x, y, z, w]); return q / np.linalg.norm(q)

def slerp(a, b, t):
    d = float(np.dot(a, b))
    if d < 0: b = -b; d = -d
    if d > 0.9995: q = a + (b - a) * t; return q / np.linalg.norm(q)
    th = math.acos(d); s = math.sin(th)
    return (math.sin((1-t)*th) * a + math.sin(t*th) * b) / s

# ---------------------------------------------------------------- varrer
def varrer(caminho):
    juntas, dt, dados = ler_bvh(caminho)
    M = MAPA[fonte_de(juntas)]
    idx = {J['nome']: k for k, J in enumerate(juntas)}
    P, R = mundo(juntas, dados)
    rp = repouso(juntas)
    a, b, c = (idx[n] for n in M['_perna'])
    perna = np.linalg.norm(rp[b]-rp[a]) + np.linalg.norm(rp[c]-rp[b])
    esc = PERNA_BONECO / perna
    passo = max(1, int(round(0.25 / dt)))
    print(f'{caminho}: {len(dados)} quadros, {len(dados)*dt:.1f} s, fonte {fonte_de(juntas)}')
    print('   t   quadril  punhoD punhoE  peD  peE   (m e m/s)')
    mD, mE = idx[M['mao.D'][0]], idx[M['mao.E'][0]]
    pD, pE = idx[M['pe.D'][0]], idx[M['pe.E'][0]]
    h = idx[M['pelvis'][0]]
    for q in range(passo, len(dados), passo):
        v = lambda j: np.linalg.norm(P[q, j] - P[q-passo, j]) * esc / (passo*dt)
        print(f'{q*dt:5.2f}  {P[q,h,1]*esc:5.2f}  {v(mD):5.1f} {v(mE):5.1f}  {v(pD):5.1f} {v(pE):5.1f}  {"#"*int(min(40, (v(mD)+v(mE))*4))}')

# ---------------------------------------------------------------- gerar
def gerar(lista_arq, saida, nome_global='MOVIMENTOS'):
    lista = json.load(open(lista_arq))
    clipes = []
    for c in lista:
        juntas, dt, dados = ler_bvh(c['arq'])
        fonte = fonte_de(juntas); M = MAPA[fonte]
        idx = {J['nome']: k for k, J in enumerate(juntas)}
        q0 = max(0, int(round(c.get('ini', 0) / dt)))
        q1 = min(len(dados), int(round(c['fim'] / dt)) + 1) if c.get('fim') else len(dados)
        P, R = mundo(juntas, dados[q0:q1])
        # O REPOUSO DE REFERÊNCIA é o 1º quadro do arquivo, não a pose de
        # rotação zero: na Bandai a rotação zero é o esqueleto esticado numa
        # reta (todo osso no eixo X), sem frente; no CMU o 1º quadro é a pose
        # em T, que dá no mesmo. A rotação de cada quadro vai relativa a ele.
        Pr, Rr = mundo(juntas, dados[0:1])
        Pr, Rr = Pr[0], Rr[0]
        a, b, cc = (idx[n] for n in M['_perna'])
        perna = np.linalg.norm(Pr[b]-Pr[a]) + np.linalg.norm(Pr[cc]-Pr[b])
        esc = PERNA_BONECO / perna
        rep = {}
        for o in OSSOS:
            j0, j1 = M[o]
            d = Pr[idx[j1]] - Pr[idx[j0]]
            if np.linalg.norm(d) < 1e-6:     # ponta sem comprimento (a mão e a cabeça da Bandai): segue a direção do osso de cima
                d = Pr[idx[j0]] - Pr[juntas[idx[j0]]['pai']]
            rep[o] = [round(float(x), 4) for x in d / np.linalg.norm(d)]
        # a frente: perpendicular à linha dos quadris (do direito pro esquerdo), no chão
        esq = Pr[idx[M['quadril.E'][0]]] - Pr[idx[M['quadril.D'][0]]]
        frente = np.cross(esq, [0, 1, 0]); frente[1] = 0; frente /= np.linalg.norm(frente)
        # reamostra a 30 q/s
        dur = (q1 - q0 - 1) * dt
        n = max(2, int(round(dur * 30)) + 1)
        h = idx[M['pelvis'][0]]
        # o chão: o tornozelo mais baixo do clipe (5º percentil) fica na
        # altura do tornozelo do boneco em pé (9 cm)
        tornozelos = np.minimum(P[:, idx[M['pe.D'][0]], 1], P[:, idx[M['pe.E'][0]], 1])
        chao = float(np.percentile(tornozelos, 5)) - 0.09 / esc
        quadros = []
        for k in range(n):
            t = min(dur, k / 30) / dt
            i0 = int(math.floor(t)); i1 = min(i0 + 1, len(P) - 1); f = t - i0
            linha = []
            for o in OSSOS:
                j = idx[M[o][0]]
                qa, qb = quat(R[i0, j] @ Rr[j].T), quat(R[i1, j] @ Rr[j].T)
                linha += [round(float(x), 3) for x in slerp(qa, qb, f)]
            pos = (P[i0, h] * (1 - f) + P[i1, h] * f - np.array([0, chao, 0])) * esc
            linha += [round(float(x), 3) for x in pos]
            quadros.append(linha)
        # OS PICOS: o instante de cada golpe (a mão, o pé ou o joelho no auge da
        # velocidade), pro jogo casar o impacto do combate com o do clipe
        tq = np.minimum(np.arange(n) / 30, dur) / dt
        def pos_de(nome):
            j = idx[nome]
            i0 = np.floor(tq).astype(int); i1 = np.minimum(i0 + 1, len(P) - 1); f = (tq - i0)[:, None]
            return P[i0, j] * (1 - f) + P[i1, j] * f
        def picos(nome, limiar):
            v = np.linalg.norm(np.gradient(pos_de(nome), axis=0), axis=1) * esc * 30
            out = []
            for k in range(2, n - 2):
                if v[k] > limiar and v[k] == v[max(0, k-4):k+5].max() and (not out or k/30 - out[-1] > 0.3):
                    out.append(round(k / 30, 3))
            return out
        pk = {'maoD': picos(M['mao.D'][0], 2.0), 'maoE': picos(M['mao.E'][0], 2.0),
              'peD': picos(M['pe.D'][0], 2.0), 'peE': picos(M['pe.E'][0], 2.0),
              'joelhoD': picos(M['joelho.D'][0], 1.6), 'joelhoE': picos(M['joelho.E'][0], 1.6)}
        hq = pos_de(M['pelvis'][0])[:, 1]
        pk['quadrilMin'] = round(float(np.argmin(hq)) / 30, 3)
        clipes.append({'id': c['id'], 'nome': c['nome'], 'fonte': fonte, 'laco': bool(c.get('laço')),
                       'fps': 30, 'repouso': rep, 'frente': [round(float(x), 4) for x in frente],
                       'picos': pk, 'quadros': quadros})
        print(f"{c['id']:>14}: {fonte} {n} quadros ({dur:.1f} s)")
    cab = ('/* gerado por ferramentas/importar_movimentos.py — não editar à mão.\n'
           '   Movimentos gravados: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu),\n'
           '   conversão BVH de Bruce Hahne; uso livre. Por quadro: 16 quatérnios de mundo\n'
           '   (x,y,z,w, na ordem de OSSOS) e a posição do quadril em metros. */\n')
    js = cab + 'export const OSSOS = ' + json.dumps(OSSOS) + ';\n' + \
         'export const ' + nome_global + ' = ' + json.dumps(clipes, separators=(',', ':')) + ';\n'
    open(saida, 'w').write(js)
    print(saida, f'{len(js)/1024:.0f} KB')

if __name__ == '__main__':
    if sys.argv[1] == 'varrer': varrer(sys.argv[2])
    elif sys.argv[1] == 'gerar': gerar(sys.argv[2], sys.argv[3], *(sys.argv[4:5]))

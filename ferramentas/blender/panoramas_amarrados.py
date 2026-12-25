"""OS PANORAMAS AMARRADOS UNS NOS OUTROS (25/12/2026): a posição do carro que o Google dá erra até uns 6 m, e o chão de cada panorama
posto no satélite deixa dúvida na sombra dos prédios (o meio-fio de um lado se parece com o do outro). Aqui a amarra é a fachada:
a mesma janela, a mesma placa, o mesmo beiral aparecem em panoramas vizinhos, e a direção de cada um em cada foto diz onde os
carros estavam — a fotogrametria de sempre, com o rumo conhecido (o do Google, a menos de 1 ou 2 graus) e a câmera na mesma
altura do chão. Panoramas de datas diferentes se amarram também: as casas são as mesmas.

  detalhes(amostra, normais)      os pontos marcantes (SIFT) de um panorama, em vistas endireitadas de 9 m de distância, uma por
                                  lado da rua (a fachada sai igual de um panorama pro outro, só andada)
  casar(A, B, dg)                 os pares de pontos iguais que concordam com UMA direção de um carro pro outro
  resolver(...)                   as posições de todos os carros (e o acerto do rumo e da altura) que melhor explicam todas as
                                  direções, segurando o GPS de leve
Usado por casas_fotos.py alinhar."""
import math
import numpy as np
import cv2

D, MEIA, PX, Z0, Z1 = 9.0, 21.0, 22, -2.2, 10.0      # (a vista: o plano a 9 m, 21 m pra cada lado, 22 pontos por metro, do chão a 12 m)


def detalhes(amostra, normais, n=2200):
    """amostra(du, dv, dz): a imagem do panorama nas direções dadas (no quadro da ficha); normais: os ângulos (graus) dos lados.
    Devolve por lado (raios [N×3], descritores, o ângulo do lado)"""
    W, H = int(2 * MEIA * PX), int((Z1 - Z0) * PX); a, z = np.meshgrid((np.arange(W) + .5) / PX - MEIA, Z1 - (np.arange(H) + .5) / PX); out = []
    s = cv2.SIFT_create(nfeatures=n, contrastThreshold=0.018, edgeThreshold=14)
    for g in normais:
        c, k = math.cos(math.radians(g)), math.sin(math.radians(g)); du, dv = c * D + k * a, k * D - c * a      # (a cresce pra direita de quem olha)
        im = cv2.cvtColor(np.asarray(amostra(du, dv, z)), cv2.COLOR_RGB2GRAY); im = cv2.createCLAHE(2.0, (8, 4)).apply(im); kp, de = s.detectAndCompute(im, None)
        if de is None or len(kp) < 8: out.append((np.zeros((0, 3)), np.zeros((0, 128), np.float32), g)); continue
        x = np.array([p.pt for p in kp]); aa = (x[:, 0] + .5) / PX - MEIA; zz = Z1 - (x[:, 1] + .5) / PX; r = np.stack([c * D + k * aa, k * D - c * aa, zz], 1); r /= np.linalg.norm(r, axis=1, keepdims=True)
        de = np.sqrt(de / np.maximum(de.sum(1, keepdims=True), 1e-6)).astype(np.float32); out.append((r, de, g))
    return out


def nivel(amostra, normais, passo=0.1, vai=4.0):
    """O PRUMO: as quinas, os batentes e os postes têm de sair em pé; o quanto saem tortos, e pra que lado, diz o quanto a foto está fora
    do nível. Devolve (nu, nv em graus — o giro pequeno em volta de u e de v que põe a foto no prumo —, metros de linha que concordam,
    fração)"""
    W, H = int(24 * PX), int((Z1 - Z0) * PX); a, z = np.meshgrid((np.arange(W) + .5) / PX - 12, Z1 - (np.arange(H) + .5) / PX); lsd = cv2.createLineSegmentDetector(); T = []
    for g in normais:
        c, k = math.cos(math.radians(g)), math.sin(math.radians(g)); im = cv2.cvtColor(np.asarray(amostra(c * D + k * a, k * D - c * a, z)), cv2.COLOR_RGB2GRAY); l = lsd.detect(im)[0]
        if l is None: continue
        l = l.reshape(-1, 4); dx, dy = l[:, 2] - l[:, 0], l[:, 3] - l[:, 1]; L = np.hypot(dx, dy); ok = (L > 22) & (np.abs(dx) < 0.14 * np.abs(dy)); l, dx, dy, L = l[ok], dx[ok], dy[ok], L[ok]
        # (o tombo da linha, em x por metro de altura; ela está a `am` metros do meio da vista. A direita da vista é (k, −c))
        for t, am, q in zip(-dx / dy, (l[:, 0] + l[:, 2]) / 2 / PX - 12, L / PX): T.append((t, k + (am / D) * -c, -c + (am / D) * -k, min(q, 4.0)))
    if len(T) < 12: return None
    # (a vertical do mundo aparece na foto como ẑ + w: o tombo da linha em `am` é t·w − (am/9) n·w)
    T = np.array(T); gr = np.radians(np.arange(-vai, vai + .01, passo)); X, Y = np.meshgrid(gr, gr); V = np.zeros_like(X)
    for t, cu, cv, q in T: V += q * np.exp(-0.5 * ((t - cu * X - cv * Y) / math.radians(.3)) ** 2)
    V = cv2.GaussianBlur(V, (0, 0), 1.2); j, i = np.unravel_index(int(V.argmax()), V.shape); wu, wv = X[j, i], Y[j, i]; return math.degrees(wv), -math.degrees(wu), float(V[j, i]), float(V[j, i] / T[:, 3].sum())


def casar(A, B, dg, firme=True, tol=0.4):
    """A, B: detalhes (os mesmos lados); dg: o deslocamento de A pra B pelo GPS; firme: do mesmo dia (o GPS erra igual nos dois).
    A busca é só onde o ponto pode estar: andado pro lado certo, mais ou menos na mesma altura. Devolve
    (pares [(lado, i, j)], direção − a do GPS, rumo, quantos) ou None"""
    P = []; RA, RB = [], []; L = math.hypot(*dg); fg = 1.5 + 0.06 * L if firme else 6.0
    for l in range(len(A)):
        (ra, da, g), (rb, db, _) = A[l], B[l]
        if len(da) < 8 or len(db) < 8: continue
        c, k = math.cos(math.radians(g)), math.sin(math.radians(g)); xy = lambda r: (lambda q: ((r[:, 0] * k - r[:, 1] * c) * q, r[:, 2] * q))(D / np.maximum(r[:, 0] * c + r[:, 1] * k, 1e-3))
        (xa, za), (xb, zb) = xy(ra), xy(rb); an, dy = dg[0] * k - dg[1] * c, dg[0] * c + dg[1] * k      # (o quanto o carro andou de lado e pra dentro, nesta vista)
        # x_b = (x_a·Y/9 − an) · 9/(Y − dy), Y a distância da coisa: de 4 a 45 m
        lo, hi = np.full(len(xa), 1e9), np.full(len(xa), -1e9)
        for Y in (4.0, 6.0, 9.0, 14.0, 24.0, 45.0):
            for f1 in (-fg, fg):
                for f2 in (-fg * .7, fg * .7):
                    yy = max(2.5, Y - dy - f2); x = (xa * Y / D - an - f1) * D / yy; lo = np.minimum(lo, x); hi = np.maximum(hi, x)
        M = (xb[None] > lo[:, None] - .3) & (xb[None] < hi[:, None] + .3); r = np.abs(zb[None] - za[:, None]) < 0.5 + 0.55 * np.abs(za[:, None]); M &= r
        C = da @ db.T; C[~M] = -1; i = np.arange(len(da)); j = C.argmax(1); m1 = C[i, j]; C[i, j] = -1
        # (o segundo não vale se for o mesmo canto, um palmo ao lado)
        for _ in range(3): j2 = C.argmax(1); m2 = C[i, j2]; perto = (np.hypot(xb[j2] - xb[j], zb[j2] - zb[j]) < 0.25) & (m2 > 0); C[i[perto], j2[perto]] = -1
        m2 = C.max(1); C[i, j] = m1; volta = C.argmax(0); d1, d2 = np.sqrt(np.maximum(2 - 2 * m1, 0)), np.sqrt(np.maximum(2 - 2 * np.maximum(m2, 0), 1e-6))
        for q in np.flatnonzero((m1 > 0) & (d1 < 0.84 * d2) & (volta[j] == i)): P.append((l, int(q), int(j[q]))); RA.append(ra[q]); RB.append(rb[j[q]])
    if len(P) < 12: return None
    RA, RB = np.array(RA), np.array(RB); g0 = math.degrees(math.atan2(dg[1], dg[0])); ab = min(90, math.degrees(math.atan2(fg + .5, L)) + 5); melhor = None; conta = []; onde = []
    # (o ponto na altura do olho serve em qualquer direção: não prova nada, e não conta)
    prova = np.maximum(np.abs(RA[:, 2]), np.abs(RB[:, 2])) > math.sin(math.radians(6)); det = RA[:, 1] * RB[:, 0] - RA[:, 0] * RB[:, 1]
    for dl in np.arange(-1.6, 1.61, 0.4):
        c, s = math.cos(math.radians(dl)), math.sin(math.radians(dl)); R = np.stack([RB[:, 0] * c - RB[:, 1] * s, RB[:, 0] * s + RB[:, 1] * c, RB[:, 2]], 1); det = RA[:, 1] * R[:, 0] - RA[:, 0] * R[:, 1]; det = np.where(np.abs(det) < 1e-4, 1e-4, det)
        for g in np.r_[np.arange(g0 - ab, g0 + ab + .01, 1.0), g0 + 120, g0 + 150, g0 + 180, g0 - 120, g0 - 150]:
            d = np.array([math.cos(math.radians(g)), math.sin(math.radians(g)), 0.0]); n = np.cross(d, RA); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6); e = np.degrees(np.arcsin(np.clip((R * n).sum(1), -1, 1)))
            ta = (R[:, 0] * d[1] - R[:, 1] * d[0]) / det; tb = (RA[:, 0] * d[1] - RA[:, 1] * d[0]) / det      # (na frente dos dois, e não longe demais)
            ok = (np.abs(e) < tol) & (ta > 0.04) & (tb > 0.04) & (ta * L < 70); k = int((ok & prova).sum()); conta.append(k); onde.append(g)
            if abs(g - g0) > ab + 1: continue
            q = k - 0.02 * abs(g - g0) - 0.3 * abs(dl)
            if melhor is None or q > melhor[0]: melhor = (q, k, g, dl, ok)
    # (o acaso: as contas das direções longe da escolhida)
    k, c0 = melhor[1], np.array([c for c, g in zip(conta, onde) if abs((g - melhor[2] + 180) % 360 - 180) > 14] or [0]); md, dp = float(c0.mean()), float(c0.std())
    if k < 12 or k < md + 4.5 * max(dp, math.sqrt(md + 1)): return None
    return [P[i] for i in np.flatnonzero(melhor[4])], melhor[2] - g0, melhor[3], k


def resolver(gps, data, D_, pares, voltas=16, sig=0.2, diz=print, ancora=None, inicio=None, passo=None, sobe=None):
    """gps: {p: (u, v)}; data: {p: dia}; D_: {p: detalhes}; pares: {(a, b): [(lado, i, j)]}. Cada carro tem seis incógnitas: u, v, o rumo,
    a altura do chão e o nível (a foto vem nivelada pelo Google, com até meio grau de erro). Devolve
    ({p: (u, v, rumo, h, pontos, (nível u, nível v))}, {p: grupo}); os pontos das fachadas ficam em `resolver.nuvem`"""
    ids = [p for p in gps if any(p in k for k in pares)]; ix = {p: i for i, p in enumerate(ids)}; N = len(ids); pai = {}; Q = 6
    if not N: return {}, {}
    def raiz(x):
        while pai.setdefault(x, x) != x: pai[x] = pai[pai[x]]; x = pai[x]
        return x
    for (a, b), P in pares.items():
        for l, i, j in P: pai[raiz((a, l, i))] = raiz((b, l, j))
    trilhas = {}
    for x in list(pai): trilhas.setdefault(raiz(x), []).append(x)
    T = []
    for o in trilhas.values():
        v = {}
        for p, l, i in o: v.setdefault(p, []).append((l, i))
        if len(v) >= 2 and all(len(x) == 1 for x in v.values()): T.append([(ix[p], D_[p][x[0][0]][0][x[0][1]]) for p, x in v.items()])      # (o mesmo ponto casado com dois do mesmo panorama: errado)
    oP = np.array([t for t, o in enumerate(T) for _ in o]); oC = np.array([c for o in T for c, _ in o]); R = np.array([r for o in T for _, r in o]); az = np.arctan2(R[:, 1], R[:, 0]); el = np.arcsin(np.clip(R[:, 2], -1, 1)); M = len(T)
    X = np.zeros((N, Q)); X[:, :2] = [gps[p] for p in ids]; G = X[:, :2].copy(); S = math.radians(sig); ancora = ancora or {}
    if inicio: X[:, :2] = [inicio.get(p, gps[p])[:2] for p in ids]
    S = math.radians(sig); vivos = np.ones(M, bool); ca, sa, te = np.cos(az), np.sin(az), np.tan(el)
    # (u, v, rumo, h, nível u, nível v): o giro pequeno (nu, nv, rumo) muda a direção vista em
    gira_a = lambda: X[oC, 2] - te * (X[oC, 4] * ca + X[oC, 5] * sa); gira_e = lambda: X[oC, 4] * sa - X[oC, 5] * ca
    def triangula():
        # (o ponto mais perto de todos os raios da trilha)
        c = np.stack([X[oC, 0], X[oC, 1], X[oC, 3]], 1); a2, e2 = az + gira_a(), el + gira_e(); d = np.stack([np.cos(e2) * np.cos(a2), np.cos(e2) * np.sin(a2), np.sin(e2)], 1); I = np.eye(3)[None] - d[:, :, None] * d[:, None, :]
        A = np.zeros((M, 3, 3)); b = np.zeros((M, 3)); np.add.at(A, oP, I); np.add.at(b, oP, np.einsum('nij,nj->ni', I, c)); return np.linalg.solve(A + np.eye(3)[None] * 1e-6, b[..., None])[..., 0]
    P = triangula(); viz = [(ix[a], ix[b], math.hypot(gps[a][0] - gps[b][0], gps[a][1] - gps[b][1])) for a in ids for b in ids if a < b and math.hypot(gps[a][0] - gps[b][0], gps[a][1] - gps[b][1]) < 45]
    dia = [data.get(p) for p in ids]; e = None; ini = np.flatnonzero(np.r_[True, oP[1:] != oP[:-1]]); fim = np.r_[ini[1:], len(oP)]; mx = int((fim - ini).max())
    for it in range(voltas):
        w = P[oP] - np.stack([X[oC, 0], X[oC, 1], X[oC, 3]], 1); r2 = np.maximum(w[:, 0] ** 2 + w[:, 1] ** 2, 0.25); r = np.sqrt(r2); q2 = r2 + w[:, 2] ** 2
        ea = (np.arctan2(w[:, 1], w[:, 0]) - az - gira_a() + np.pi) % (2 * np.pi) - np.pi; ee = np.arctan2(w[:, 2], r) - el - gira_e(); e = np.hypot(ea * np.cos(el), ee)
        k = (2.5 if it > 7 else 6) * S; pe = np.where(vivos[oP] & (r < 90), 1 / (1 + (e / k) ** 2), 0) / S ** 2; pa = pe * np.cos(el) ** 2; Z = np.zeros(len(r)); U1 = Z + 1
        # as derivadas: [ponto 3 | carro 6] do azimute e da altura de cada direção
        JPa = np.stack([-w[:, 1] / r2, w[:, 0] / r2, Z], 1); JPe = np.stack([-w[:, 2] * w[:, 0] / (r * q2), -w[:, 2] * w[:, 1] / (r * q2), r / q2], 1)
        JCa = np.stack([-JPa[:, 0], -JPa[:, 1], -U1, Z, te * ca, te * sa], 1); JCe = np.stack([-JPe[:, 0], -JPe[:, 1], Z, -JPe[:, 2], -sa, ca], 1)
        V = np.zeros((M, 3, 3)); g = np.zeros((M, 3)); np.add.at(V, oP, pa[:, None, None] * JPa[:, :, None] * JPa[:, None, :] + pe[:, None, None] * JPe[:, :, None] * JPe[:, None, :]); np.add.at(g, oP, (pa * ea)[:, None] * JPa + (pe * ee)[:, None] * JPe)
        V += np.eye(3)[None] * 0.05; Vi = np.linalg.inv(V); H = np.zeros((Q * N, Q * N)); b = np.zeros((N, Q)); U = np.zeros((N, Q, Q)); np.add.at(U, oC, pa[:, None, None] * JCa[:, :, None] * JCa[:, None, :] + pe[:, None, None] * JCe[:, :, None] * JCe[:, None, :]); np.add.at(b, oC, (pa * ea)[:, None] * JCa + (pe * ee)[:, None] * JCe)
        for i in range(N): H[Q * i:Q * i + Q, Q * i:Q * i + Q] += U[i]
        Wc = pa[:, None, None] * JCa[:, :, None] * JPa[:, None, :] + pe[:, None, None] * JCe[:, :, None] * JPe[:, None, :]; WV = np.einsum('nij,njk->nik', Wc, Vi[oP]); np.add.at(b, oC, -np.einsum('nij,nj->ni', WV, g[oP])); HH = np.zeros((N * N, Q, Q))
        for K in range(mx):
            for K2 in range(mx): t = np.flatnonzero((fim - ini > K) & (fim - ini > K2)); i, j = ini[t] + K, ini[t] + K2; np.add.at(HH, oC[i] * N + oC[j], np.einsum('nij,nkj->nik', WV[i], Wc[j]))
        H -= HH.reshape(N, N, Q, Q).transpose(0, 2, 1, 3).reshape(Q * N, Q * N); b = b.reshape(-1)
        # as rédeas: o GPS de leve; de um vizinho pro outro do mesmo dia, mais firme; o rumo, o nível e a altura perto do que se sabe
        for i in range(N):
            an = ancora.get(ids[i]) or (G[i, 0], G[i, 1], 5.0)
            for c, alvo, s in ((0, an[0], an[2]), (1, an[1], an[2]), (2, 0.0, math.radians(1.0)), (3, 0.0, 12.0), (4, 0.0, math.radians(0.5)), (5, 0.0, math.radians(0.5))): H[Q * i + c, Q * i + c] += 1 / s ** 2; b[Q * i + c] += (X[i, c] - alvo) / s ** 2
        for i, j, di in viz:
            for c, dif, s in ((0, G[j, 0] - G[i, 0], 0.3 + 0.03 * di), (1, G[j, 1] - G[i, 1], 0.3 + 0.03 * di), (3, sobe(ids[i], ids[j]) if sobe else 0.0, 0.08 + 0.03 * di)):
                if c < 2 and dia[i] != dia[j]: continue
                if c < 2 and passo and not passo(ids[i], ids[j]): s = 1.5 + 0.03 * di
                # (na mesma passada o GPS erra devagar: a rédea não solta; entre passadas, ele pula)
                v = X[j, c] - X[i, c] - dif; p = 1 / s ** 2 if c < 2 and passo and passo(ids[i], ids[j]) else 1 / s ** 2 / (1 + (v / (3 * s)) ** 2); a1, a2 = Q * i + c, Q * j + c; H[a1, a1] += p; H[a2, a2] += p; H[a1, a2] -= p; H[a2, a1] -= p; b[a1] -= p * v; b[a2] += p * v
        dx = -np.linalg.solve(H + np.eye(Q * N) * 1e-9, b).reshape(N, Q); lim = np.maximum(1.0, np.hypot(dx[:, 0], dx[:, 1]) / 2.0)[:, None]; X += dx / lim; P = triangula()
        if it in (7, 11): m = np.zeros(M); np.maximum.at(m, oP, np.degrees(e)); vivos = m < (1.4 if it == 7 else 0.7)
    comp = {}      # (os grupos que não se tocam: cada um tem o encaixe dele no satélite)
    def rz(x):
        while comp.setdefault(x, x) != x: x = comp[x]
        return x
    vo = vivos[oP]; bons = {}
    for t in np.flatnonzero(vivos):
        c = oC[ini[t]:fim[t]]
        for x in range(len(c)):
            for y in range(x + 1, len(c)): q = (min(c[x], c[y]), max(c[x], c[y])); bons[q] = bons.get(q, 0) + 1
    for (a, b), n in bons.items():
        if n >= 8: comp[rz(ids[a])] = rz(ids[b])
    diz('amarras: %d panoramas, %d pontos bons de %d, erro %.2f° (metade abaixo)' % (N, int(vivos.sum()), M, float(np.median(np.degrees(e[vo]))) if vo.any() else 0))
    resolver.nuvem = [(float(x[0]), float(x[1]), float(x[2]), int(k)) for x, k, ok in zip(P, fim - ini, vivos) if ok]      # (os pontos das fachadas, em metros: a câmera está no zero)
    n = np.bincount(oC[vo], minlength=N); return {p: (float(X[i, 0]), float(X[i, 1]), math.degrees(X[i, 2]), float(X[i, 3]), int(n[i]), (math.degrees(X[i, 4]), math.degrees(X[i, 5]))) for p, i in ix.items()}, {p: rz(p) for p in ids}


def ensaio():
    """a conta com uma rua inventada: 14 carros em L, o GPS errando até 5 m, o rumo 1 grau e o nível meio grau, um ponto errado em cada
    dez; diz o erro que sobra (tirando o que anda o conjunto todo)"""
    rg = np.random.default_rng(4); C = np.array([[x, 0.0] for x in range(0, 81, 11)] + [[80.0, y] for y in range(12, 72, 11)], float); N = len(C); vies = np.cumsum(rg.normal(0, .35, (N, 2)), 0) + [3, -2]; gps = {i: tuple(C[i] + vies[i]) for i in range(N)}; w = np.radians(np.stack([rg.normal(0, .4, N), rg.normal(0, .4, N), rg.normal(0, .8, N)], 1)); h = np.cumsum(rg.normal(0, .15, N))
    pt = np.concatenate([np.stack([rg.uniform(-20, 100, 900), rg.choice([-9.0, 9.0], 900) + rg.normal(0, 1.2, 900), rg.uniform(-2, 9, 900)], 1), np.stack([80 + rg.choice([-9.0, 9.0], 700) + rg.normal(0, 1.2, 700), rg.uniform(5, 90, 700), rg.uniform(-2, 9, 700)], 1)]); D_ = {}; vis = {}
    for i in range(N):
        d = pt - np.array([C[i, 0], C[i, 1], h[i]]); r = np.linalg.norm(d, axis=1); ok = np.flatnonzero((r < 26) & (rg.random(len(pt)) < .5)); u = d[ok] / r[ok, None]; u = u - np.cross(w[i][None], u) + rg.normal(0, math.radians(.1), u.shape); u /= np.linalg.norm(u, axis=1, keepdims=True); D_[i] = [(u, None, 0.0)]; vis[i] = {int(o): k for k, o in enumerate(ok)}
    pares = {}
    for a in range(N):
        for b in range(a + 1, N):
            c = [(0, vis[a][o], vis[b][o]) for o in vis[a] if o in vis[b]]; c = [(l, i, j) if rg.random() > .1 else (l, i, int(rg.integers(len(D_[b][0][0])))) for l, i, j in c]
            if len(c) > 12: pares[(a, b)] = c
    X, _ = resolver(gps, {i: 'x' for i in range(N)}, D_, pares); E = np.array([X[i][:2] for i in range(N)]) - C; E -= E.mean(0); g = np.array([gps[i] for i in range(N)]) - C; g -= g.mean(0)
    def semelhanca(A, B): a, b = A - A.mean(0), B - B.mean(0); z = (b[:, 0] + 1j * b[:, 1]); y = (a[:, 0] + 1j * a[:, 1]); k = np.vdot(z, y) / np.vdot(z, z); d = y - k * z; return np.sqrt(np.mean(np.abs(d) ** 2)), abs(k), math.degrees(np.angle(k))
    print('tirando também o giro e a escala do conjunto: sobra %.2f m (escala %.3f, giro %.2f°)' % semelhanca(C, np.array([X[i][:2] for i in range(N)])))
    print('ensaio: %d carros, %d pares; o GPS erra %.2f m entre eles, sobra %.2f m (o pior, %.2f); rumo %.2f°' % (N, len(pares), np.sqrt((g ** 2).sum(1).mean()), np.sqrt((E ** 2).sum(1).mean()), np.hypot(*E.T).max(), np.sqrt(np.mean([(X[i][2] - math.degrees(w[i][2])) ** 2 for i in range(N)]))))


if __name__ == '__main__': ensaio()

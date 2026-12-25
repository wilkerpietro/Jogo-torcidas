"""O chão da cauda e das pontas (até o contorno que o dono riscou): emenda as calçadas de vila_chao.py e põe as que faltam."""
def emenda(g):
    L, Q, T, I, em, ON, XA = (g[k] for k in ('L', 'Q', 'T', 'I', 'em', 'ON', 'XA'))
    def corta(l, i, f, q0, q1):
        """tira de `l` os pontos do começo até q0 (exclusive) e do fim depois de q1; põe i na frente e f atrás"""
        P2 = [tuple(p) for p in l]; a = P2.index(tuple(q0)) if q0 else 0; b = P2.index(tuple(q1)) + 1 if q1 else len(P2); return i + l[a:b] + f
    o, l, ja, pi, ti, se, ne, n2 = (g[k] for k in ('doeste', 'dleste', 'jalencar', 'pisabel', 'tirad', 'sudeste', 'nordeste', 'nordeste2'))
    # a Paysandú (os dois lados) e a esquina da Guararapes
    o['fio'] = corta(o['fio'], L('pw', "0:-3.2 5:-3.2 10:-3.1 15:-3.0 20:-3.1 24:-3.1"), Q("-113.3,-46.7 -114.1,-48.2 -114.6,-50.6 -115.4,-56 -117.6,-64 -121,-76"), (-27.9, -69.0), o['fio'][-3])
    o['muro'] = corta(o['muro'], L('pw', "0:-.4 3:-.5 7.6:-.6 8.6:-.9 14.5:-.9 17.8:-.6 18.4:-.05 25.4:-.05"), Q("-113.2,-51.8 -113.6,-56 -115.6,-64 -118.8,-76"), (-30.6, -66.2), o['muro'][-3])
    o['trechos'] = [T('cimento', em('pw', 7.2, -3.2), cor="#c9bfa6", mato=.2), T('cimento', em('pw', 12.6, -3.1), cor="#bcae8e", mato=.1), T('cimento', em('pw', 18, -3.05), cor="#a19272", mato=.25), T('cimento_velho', em('pw', 24.6, -3.1), cor="#7a7364", mato=.35)] + o['trechos']
    o['rebaixos'] += [[em('pw', 1.4, -3.2), em('pw', 6.8, -3.2)], [em('pw', 8.6, -3.1), em('pw', 14.3, -3.0)], [em('pw', 15.8, -3.0), em('pw', 17.6, -3.0)]]
    l['fio'] = corta(l['fio'], L('pe', "31:-2.1 22:-2.1 14:-2.1 6:-2.1"), Q("66.4,-75.4") + L('tw', "27.5:-4.6 22:-4.7 16:-4.6 11.6:-4.6 10.2:-4.4 8.9:-3.7 7.7:-2.4 6.9:-.6 6.4:2 5.8:6 5:12"), (-21.15, -66.0), l['fio'][-4])
    l['muro'] = corta(l['muro'], L('pe', "31:-.1 24:0 15:-.4 5:-.3"), L('tw', "26.2:-1.2 20.5:-1.2 15.3:-1.2 10.4:-1.2 9.3:-.8 8.6:.4 8.4:2.4 8.2:6 7.8:12"), (-18.7, -65.4), l['muro'][-2])
    l['trechos'] = [T('placas', em('pe', 20, -2.1), cor="#5f5b53", mato=.3), T('cimento_velho', em('pe', 6, -2.1), cor="#5d5850", mato=.35)] + l['trechos'][:-1] + [T('cimento', em('tw', 21.3, -4.7), cor="#a19a8b", mato=.15), T(XA, em('tw', 17, -4.6), cor="#8f8e84", mato=.1), T('ladrilho', cor="#857b69", mato=.2)]
    l['rebaixos'] += [[em('tw', 17.4, -4.6), em('tw', 15.5, -4.6)], [em('pe', 26.1, -2.1), em('pe', 24.2, -2.1)]]
    # a Dom Pedro pro oeste (lado norte) e a cauda (lado sul)
    ja['fio'] = corta(ja['fio'], L('wn', "0:-1 3:-1.3 5:-1.8 8:-2.1 12:-2.5 16:-2.65 20:-2.75 26:-2.85 30:-2.9 35:-2.95 40:-3.1 45:-3.2 49:-3.5"), L('ps', "5:-3.2 8:-3.15 11:-3.1 15:-3.4 19:-3.5 25:-3.45 32:-3.45 40:-3.45 48:-3.4 55:-3.4 62:-3.4 68:-3.35 74:-3.2 80:-3.2 86:-3.2 92:-3.2 97:-3.3 104:-2.9 111:-2.7 121:-2.7"), (-101.0, -38.8), (-67.0, 105.2))
    ja['muro'] = corta(ja['muro'], L('wn', "0:3.2 9.7:3.2 9.9:.3 20.4:.3 20.6:1.3 26.9:1.3 27.1:.6 29.9:.6 30.1:1 34.9:1.2 39.9:1.1 40.1:.8 45.2:.7 45.4:.5 48.6:.1 52:0"), L('ps', "0:0 7.3:0 14:-.1 22.2:-.2 22.4:0 40:0 60:0 80:0 100:0 121:0"), (-104.0, -33.1), ja['muro'][-8])
    ja['trechos'] = [T('ladrilho', em('wn', 9, -2.2), cor="#7e8078", mato=.35), T(XA, em('wn', 13.4, -2.5), cor="#8b8e86", mato=.3), T('cimento', em('wn', 20.6, -2.7), cor="#6f6d68", mato=.2), T('cimento_velho', em('wn', 28, -2.85), cor="#6c6862", mato=.25), T(ON, em('wn', 35, -2.95), cor="#858a8a", mato=.15), T('cimento', em('wn', 41, -3.1), cor="#7a756c", mato=.15), T('cimento_velho', em('wn', 50, -3.5), cor="#7d766a", mato=.2)] + ja['trechos'][:-3] + [
        T('cimento_velho', em('ps', 3.3, -3.2), cor="#a08d70", mato=.3), T('cimento_placas', em('ps', 14.6, -3.4), cor="#a5987f", mato=.3), T('cimento_velho', em('ps', 22.3, -3.5), cor="#8d7a62", mato=.25), T(ON, em('ps', 49.6, -3.4), cor="#9b958a", mato=.22), T(XA, em('ps', 64.2, -3.4), cor="#8f8d86", mato=.2), T('ladrilho', em('ps', 73.4, -3.2), cor="#a39a86", mato=.2), T(XA, em('ps', 83.4, -3.2), cor="#a59b88", mato=.35), T('cimento_velho', em('ps', 88, -3.2), cor="#8f7d62", mato=.5), T(ON, em('ps', 94.2, -3.25), cor="#84888c", mato=.08), T('cimento', em('ps', 103, -2.95), cor="#8d8271", mato=.4), T('ladrilho', cor="#a29780", mato=.25)]
    ja['rebaixos'] += [[em('wn', 27.4, -2.85), em('wn', 29.8, -2.9)], [em('wn', 36.8, -3), em('wn', 39.6, -3.1)], [em('wn', 41.9, -3.1), em('wn', 44.4, -3.2)]] + [[em('ps', a, -3.4), em('ps', b, -3.4)] for a, b in ((16.2, 18.3), (19.3, 21.7), (23.4, 26.9), (50.7, 53.9), (74.7, 77.3), (89.5, 94))]
    # a Antônio Bento (lado leste) e a Delphin pro norte (lado oeste)
    pi['fio'] = corta(pi['fio'], Q("-60,143.8 -66,142 -70.4,141 -72.8,139.8 -74,137.8 -74.2,135.4 -73.6,132.4 -72.3,129 -71.1,126.4"), L('dw', "0:-3.9 6:-3.9 12:-3.9 20:-3.9 24:-3.7 28:-3.5 36:-3.4 44:-3.4"), (-69.5, 120.0), (57.1, 86.0))
    pi['muro'] = corta(pi['muro'], Q("-59,140.4 -66,138.6 -69.2,137.2 -70.6,133.4 -69.6,129.4"), L('dw', "0:0 7.4:0 14.6:0 28.9:0 44:0"), (-68.9, 125.0), (53.8, 86.2))
    pi['trechos'] = [T('ladrilho', "-72,129.6", cor="#6d7168", mato=.5)] + pi['trechos'][:-1] + [T('cimento', em('dw', 14.6, -3.9), cor="#6f695f", mato=.3), T(ON, cor="#8b8d86", mato=.2)]
    pi['rebaixos'] += [[em('dw', a, -3.9), em('dw', b, -3.9)] for a, b in ((7.6, 10.2), (15.2, 18.3), (25.5, 28.4))]
    # a Princesa pro leste (lado sul) e a Antônio Carlos (lado norte)
    ti['fio'] = corta(ti['fio'], L('is', "-6:-3.1 0:-3.1 6:-3.1 12:-3.2 18:-3.3 24:-3.3 29:-3.3"), Q("88.2,-44.5 89.8,-45.7 92,-46.2") + L('cn', "5:-2.05 10:-2.1 15:-2 20:-2 25:-1.9 30:-1.9 35:-2.1 40:-2.3 44:-2.6 52:-2.9"), (108.3, 47.0), (86.8, -42.9))
    ti['muro'] = corta(ti['muro'], L('is', "-6:0 0:0 9.2:0 17.4:0 21:0 29.3:0 36:0"), L('cn', "-3.6:2.6 -1.5:-.8 6.6:-1.2 6.8:-.3 13.4:-.3 16.9:-.1 20.3:-.1 20.5:-.4 30.1:-.4 31.4:0 40.6:0 44:.3 52:1"), (108.5, 42.8), ti['muro'][-6])
    ti['trechos'] = [T(ON, em('is', 23.3, -3.3), cor="#a39a87", mato=.15), T('cimento', em('is', 34, -3.3), cor="#a0978a", mato=.2)] + ti['trechos'][:-2] + [T(XA, em('cn', 5.4, -2.05), cor="#66695f", mato=.15, contraste=1), T('ladrilho', em('cn', 24, -1.9), cor="#66686a", mato=.15), T('placas', em('cn', 29.2, -1.9), cor="#8d8c86", mato=.12), T('cimento_velho', em('cn', 34.6, -2.1), cor="#7b766c", mato=.35), T(ON, em('cn', 40.7, -2.35), cor="#a5a39a", mato=.1), T('cimento', cor="#8a8577", mato=.4)]
    for t in ti['trechos']: t.pop('contraste', None)
    ti['rebaixos'] += [[em('is', 0, -3.1), em('is', 6, -3.1)], [em('is', 13, -3.2), em('is', 16, -3.3)], [em('is', 25.4, -3.3), em('is', 28.2, -3.3)], [em('cn', 17.1, -2), em('cn', 19.9, -2)], [em('cn', 27.7, -1.9), em('cn', 31.4, -1.95)], [em('cn', 35, -2.1), em('cn', 40.4, -2.3)]]
    # a Antônio Carlos (lado sul) e a Tiradentes pro sul (lado leste)
    se['fio'] = corta(se['fio'], L('cs', "-8:-2.2 0:-2.1 5:-2.1 10:-2 15:-1.9 20:-1.7 30:-1.6 35:-1.8 38:-2 41:-2.2 44:-2.4"), Q("78.6,-62 77.6,-64.4") + L('te', "2.4:-4.9 8:-5 12:-4.95 16:-4.8 20:-5 25:-5.2 30:-5.3 35:-5.4 39.9:-5.6 48:-5.8"), (92.0, -51.1), (79.8, -59.8))
    se['muro'] = corta(se['muro'], L('cs', "-8:0 0:0 4.5:0 14.3:0 33.6:0 40:0"), L('te', "0:0 5:-.6 9:-.6 14:-.6 20.2:-.6 20.4:0 30.4:0 40:0 48:0"), (92.0, -53.3), (83.0, -61.4))
    se['trechos'] = [T('cimento', em('cs', 4.6, -2.1), cor="#8c877b", mato=.3), T('ladrilho', em('cs', 14.6, -1.9), cor="#7d7b72", mato=.25), T(ON, em('cs', 35, -1.8), cor="#8f8d86", k=3.4, mato=.05), T(XA, em('cs', 40.2, -2.1), cor="#8f8f86", mato=.15)] + se['trechos'][:3] + [T('terra', em('te', 3.4, -4.9), cor="#6a5b43", mato=.9), T('cimento_velho', em('te', 9.2, -5), cor="#7b7a70", mato=.3), T(ON, em('te', 13.4, -4.9), cor="#6f7376", mato=.15), T('cimento', em('te', 22, -5.1), cor="#94814d", mato=.45), T('cimento', em('te', 30.6, -5.3), cor="#6b675d", mato=.2), T('cimento_velho', cor="#77705f", mato=.5)]
    se['rebaixos'] = se.get('rebaixos', []) + [[em('cs', a, -1.8), em('cs', b, -1.8)] for a, b in ((4.9, 7.3), (19.1, 32.3))] + [[em('te', 20.5, -5), em('te', 22.3, -5.1)], [em('te', 30.5, -5.3), em('te', 38.4, -5.5)]]
    # a Delphin pro norte (lado leste) e a Malheiros (lado norte)
    ne['fio'] = corta(ne['fio'], L('dd', "-6:-3 0:-3.1 5:-3.1 10:-3.2 14:-3.3 20:-3.5 25:-3.6"), L('mn', "9:-3.4 14:-3.2 20:-3.3 25:-3.1 30:-3.2 36:-3.2 42:-3.5 47:-3.8 52:-3.9 61:-4 70:-4"), (66.4, 94.0), (77.6, 74.4))
    ne['muro'] = corta(ne['muro'], L('dd', "-6:0 0:0 9.4:0 17.8:0 25.3:0 29.6:0"), L('mn', "2:.9 9:.6 13.6:.4 14:.4 22.4:.4 23.3:.05 35:0 44:0 51.3:0 52:3.6 61.6:3.6 70:3.6"), (69.8, 95.0), (76.8, 77.9))
    ne['trechos'] = [T(ON, em('dd', 9.7, -3.2), cor="#8b98a6", mato=.1), T('ladrilho', em('dd', 25.6, -3.6), cor="#857e71", mato=.2)] + ne['trechos'][:2] + [T('ladrilho', em('mn', 20, -3.3), cor="#8a8375", mato=.35), T(ON, em('mn', 27, -3.1), cor="#a9a59b", mato=.15), T(XA, em('mn', 34, -3.2), cor="#7f8387", mato=.15), T('cimento_velho', em('mn', 41.6, -3.4), cor="#7b7a74", mato=.5), T(ON, em('mn', 44, -3.6), cor="#8a8d8f", mato=.1), T(XA, em('mn', 51.3, -3.9), cor="#7f8387", mato=.1), T('cimento_placas', cor="#a4a7a6", mato=.05)]
    ne['rebaixos'] = ne.get('rebaixos', []) + [[em('dd', a, -3.3), em('dd', b, -3.3)] for a, b in ((9.7, 12.2), (14, 16.9), (19.8, 22.8))] + [[em('mn', a, -3.4), em('mn', b, -3.4)] for a, b in ((14.3, 22.1), (28.2, 34.6), (44.4, 50.9), (52.4, 61))]
    # a Malheiros (lado sul) e a Princesa pro leste (lado norte)
    n2['fio'] = corta(n2['fio'], L('ms', "-8:-3.2 0:-3.2 6:-3.3 12:-3.3 20:-3.4 26:-3.4 30:-3.4 33:-3.5"), L('in', "2:-3.4 5:-3.4 10:-3.3 15:-3.2 19:-3 23:-2.6 27:-2.6 32:-2.7 38:-3 42:-2.9 48:-2.9 56:-2.9"), (93.0, 71.2), (104.0, 58.9))
    n2['muro'] = corta(n2['muro'], L('ms', "-8:0 0:0 11.6:0 20.4:.1 31.3:0 35:0"), L('in', "4:0 13.2:0 19.6:0 29.9:0 41.4:0 50:0 58:0"), (99.6, 71.0), (105.4, 61.6))
    n2['trechos'] = [T('ladrilho', em('ms', 9, -3.3), cor="#8d8880", mato=.2), T('cimento_velho', em('ms', 27, -3.4), cor="#716a5c", mato=.9), T('terra', em('ms', 33, -3.5), cor="#6a5d49", mato=.6), T('cimento_velho', "93.2,65.4", cor="#8a8375", mato=.45), T('cimento', em('in', 5, -3.4), cor="#8f887c", mato=.2), T('ladrilho', em('in', 19.4, -3), cor="#77756c", mato=.3), T(XA, em('in', 27, -2.6), cor="#a39a83", mato=.15), T('ladrilho', em('in', 34, -2.8), cor="#8d8574", mato=.3), T(XA, em('in', 41.4, -2.9), cor="#a59c86", mato=.2), T('cimento', cor="#cfcabb", mato=.05)]
    n2['rebaixos'] = n2.get('rebaixos', []) + [[em('ms', 2.4, -3.2), em('ms', 6, -3.3)], [em('in', 20, -2.9), em('in', 27.9, -2.6)], [em('in', 41.8, -2.9), em('in', 49.8, -2.9)]]
    # a cauda, lado norte (e o lado oeste da Antônio Bento)
    g['cauda'] = {"nome": "A cauda: Princesa Isabel, casas 130 a 139 (e o lado oeste da Antônio Bento)",
      "fio": L('pn', "0:-4.4 6:-4.4 10:-4.3 15:-4.15 22:-4.15 30:-4.1 40:-4.1 50:-4.1 55:-4 60:-3.9 65:-3.75 70:-3.6 75:-3.5 80:-3.4 85:-3.35 90:-3.4") + Q("-92.2,123.6 -89.8,124.7 -87.9,126.4 -86.7,128.6 -86.4,130.6") + L('aw', "3:-5.4 8:-5 13:-4.7 20:-4.6 26:-4.6"),
      "muro": L('pn', "0:-1 11.4:-1 24:-1 34.5:-1 43.7:-1 53.7:-1 62.3:-.9 62.4:-.6 74.3:-.5 80.2:-.4 93.4:-.3") + L('aw', "-.4:0 8.2:0 17.1:0 26:0"),
      "trechos": [T('ladrilho', em('pn', 8.6, -4.3), cor="#8f8878", mato=.5), T(ON, em('pn', 13.6, -4.2), cor="#a9a69c", mato=.15), T('ladrilho', em('pn', 24, -4.15), cor="#a2987f", mato=.2), T(ON, em('pn', 34.6, -4.1), cor="#b5ae9f", mato=.12), T('ladrilho', em('pn', 44, -4.1), cor="#8f8573", mato=.4), T('ladrilho', em('pn', 54.4, -4), cor="#a3977f", mato=.15), T('riscado', em('pn', 62.4, -3.8), cor="#a39274", giro=35, k=1.4, mato=.08), T('ladrilho', em('pn', 79.8, -3.4), cor="#9a8b70", mato=.3), T('placas', em('pn', 85.4, -3.35), cor="#8d7f67", mato=.2), T('ladrilho', "-91.6,123.9", cor="#978a73", mato=.3), T('ladrilho', em('aw', 8, -5), cor="#746b62", mato=.3), T(ON, em('aw', 13.2, -4.7), cor="#9a978a", mato=.15), T('ladrilho', cor="#857d6e", mato=.3)],
      "rebaixos": [[em('pn', a, -4.1), em('pn', b, -4.1)] for a, b in ((6.8, 10.4), (24.8, 34.1), (44.4, 46.6), (53.9, 61))] + [[em('pn', a, -3.45), em('pn', b, -3.45)] for a, b in ((72.4, 74.4), (80.3, 84.1))] + [[em('aw', 8.5, -4.95), em('aw', 11.7, -4.75)], [em('aw', 13.6, -4.7), em('aw', 16.9, -4.65)]]}
def mais_cp(g):
    L, Q, T, em, ON, XA = (g[k] for k in ('L', 'Q', 'T', 'em', 'ON', 'XA'))
    g['padaria'] = {"nome": "Dom Pedro I, a padaria da esquina da Guararapes", "fio": Q("-129.4,-76 -127.4,-64 -126,-55 -125.1,-48.6 -125.4,-45.6 -126.6,-43.9 -128.6,-42.8 -132,-41.8 -137,-40.6 -143,-39.4 -150,-37.8 -158,-36.2 -166,-34.4"),
      "muro": Q("-131.4,-76 -129.4,-64 -128,-55 -127.1,-47.6 -131,-46.6 -136.2,-45.3 -143,-43.7 -152,-42.2 -158,-41.2 -166,-39.4"),
      "trechos": [T('cimento_velho', "-125.1,-47.6", cor="#7a766d", mato=.4), T('paver_retangular', "-141,-39.8", cor="#6f6e69", mato=.12), T('cimento', "-151,-37.6", cor="#6a6964", mato=.1), T('cimento', cor="#77746c", mato=.2)], "rebaixos": [[[-146.2, -38.7], [-150.4, -37.7]]]}
    g['baixo'] = {"nome": "A quina de baixo da Tiradentes com a Maris e Barros", "fio": Q("40,-113 52,-108.4 62,-104.6 68,-102.4 71.2,-102 73.2,-103.2 74.2,-106 75,-110 76.6,-117 79,-125"),
      "muro": Q("41,-115.6 53,-111 63,-107.2 68.6,-105.2 70.6,-106.4 71.4,-110.6 73,-117.6 75.4,-125.6"),
      "trechos": [T('cimento_velho', "68,-102.4", cor="#8a8172", mato=.4), T('ladrilho', "74.4,-107", cor="#7f7867", mato=.25), T('cimento', cor="#97835f", mato=.3)]}
def ruas_cp(g):
    """os eixos das ruas da cauda e das pontas, no meio dos dois meios-fios"""
    L, Q, meio, ruas = (g[k] for k in ('L', 'Q', 'meio', 'ruas')); fio = lambda n: g[n]['fio']; r = lambda e, w: {"eixo": e, "larg": w}
    ruas['Rua Dom Pedro I'][0]['eixo'][:] = Q("-363,108 -379,84 -380,81 -379,77 -375,73 -338,41 -290,10 -253,-6 -230,-14 -201,-21.6 -172,-28.2 -156,-31.4 -143,-34 -130,-37 -121,-39.2 -108,-42.2 -96,-44.2") + [p for p in ruas['Rua Dom Pedro I'][0]['eixo'] if p[0] > -92]
    t = [p for p in ruas['Rua Princesa Isabel'][0]['eixo'] if p[0] > -60]
    ruas['Rua Princesa Isabel'][0]['eixo'][:] = t + Q("-64,107.8 -74,112.2 -84,115.6 -94,119 -106,123 -120,127.4 -130,131 -140,134.6 -150,137.8 -160,141 -172,145.4 -190,151.6 -233,166 -283,183 -321,196 -408,225")
    ruas['Rua Princesa Isabel'][1] = r(Q("400,-34 380,-28 352,-20 223,17 170,31.6 150,37.6 140,40.6 130,43.6 121,46.8 114,49.6 107,51.6"), 9.4)
    ruas['Rua Tiradentes'][1] = r(Q("68.4,-60.4 71.4,-67 71.8,-74 72,-80 73.2,-86 74.8,-92 76.4,-98 78,-104 80.4,-111 83.4,-118 88,-131"), 10)
    ruas['Rua Paissandu'] = [r(Q("-24.6,-58 -24.6,-66 -24.7,-76 -25.3,-86 -26.4,-96 -30,-112 -31,-117 -34,-126 -36,-131 -38,-134 -39,-136 -42,-139 -49,-145 -23,-203"), 7.4)]
    ruas['Rua Doutor Antônio Carlos'] = [r(Q("76,-55 84,-51.4 92,-48.7 100,-48.3 110,-48.3 120,-47.8 130,-47.3 142,-46.6 160,-45 206,-42 243,-41"), 6.6)]
    ruas['Rua Delfino Stockler de Lima'][0] = r(Q("63,71 63.6,77 62.4,84 61,91 59.2,99 56.4,108 53.6,116 50.6,124 47,133 30,176 14,216"), 13.4)
    ruas['Rua Antônio Malheiros Júnior'] = [r(Q("76,66.6 80,69.4 86,73.2 92,76 100,78.4 108,81.2 116,84.2 126,87.6 136,91 150,95.6 192,107"), 9), r(Q("192,107 214,113"), 8)]
    ruas['Rua Antônio Bento de Amorim'] = [r(Q("-73.6,111 -76.6,118 -79,126 -81,133 -82.6,140 -85.6,150 -89,160 -124,247"), 11.4), r(Q("-124,245 -131,265 -139,285 -141,299"), 8)]
    ruas['Rua Guararapes'] = [r(Q("-151.2,-250.2 -157.4,-246.4 -162,-242.4 -165.9,-236.9 -167.5,-232.7 -167.9,-227.5 -144.4,-136.2 -126.6,-74 -121.6,-58 -119.6,-50 -118.6,-43.4"), 9.6)]
def itens_cp(g):
    I, Q, em, it, pin, L = (g[k] for k in ('I', 'Q', 'em', 'it', 'pin', 'L')); arv = lambda p, h, w, **k: I('planta', p, de=k.pop('de', 'arvorezinha'), h=h, w=w, **k)
    fora = [Q(t)[0] for t in ("101.6,74.4", "109.6,77.4")]; it[:] = [o for o in it if [o['u'], o['v']] not in fora]
    it += [ # a cauda
      I('placa_velocidade', em('pn', 14.9, -3.5), n=30, h=2.9), I('placa_lombada', em('pn', 15.05, -3.45), h=2.1), I('boca_de_lobo', em('pn', 22, -4.2)), arv(em('pn', 78, -3.0), 6.4, 4.4, rala=.6, copa=.75), I('gola_quadrada', em('pn', 78, -3.0)), arv(em('pn', 88.4, -2.8), 9.2, 6.4, rala=.42, copa=.6, tronco=.2, cor='#7d8a4a'), I('gola_quadrada', em('pn', 88.4, -2.8)), I('tampa_quadrada', em('pn', 62, -2.1)), I('gola_quadrada', em('pn', 64.3, -3.2)),
      arv(em('aw', 13.6, -2.8), 6.4, 5.4, de='oiti', copa=.8), I('gola_quadrada', em('aw', 13.6, -2.8)),
      I('placa_sentido', em('ps', 17.9, -3), h=2.3, lado='esq'), I('poste_trafo', em('ps', 28.3, -3.1)), arv(em('ps', 12.4, -2.6), 3.6, 2.4), arv(em('ps', 34.4, -2.9), 1.0, 1.2, de='arbusto'), I('gola_quadrada', em('ps', 34.4, -2.9)), I('container', em('ps', 38.2, -2.6), cor='#2c2e30'), arv(em('ps', 42.7, -2.7), 2.2, 1.6, de='arbusto'), I('gola_quadrada', em('ps', 42.7, -2.75)), arv(em('ps', 53.9, -2.3), 1.0, 1.0, de='arbusto'), I('poste_trafo', em('ps', 63.8, -2.9)),
      I('planta', em('ps', 80.6, -2.4), de='sebe_buxinho', x=0, h=1.3, w=1.6), I('planta', em('ps', 79.2, -2.4), de='arbusto', h=1.4, w=1.9), I('planta', em('ps', 82, -2.4), de='arbusto', h=1.4, w=1.9), I('entulho', em('ps', 86, -2.7)), I('poste', em('ps', 95.4, -2.8)), I('cacamba', em('ps', 96.8, -2.2), cor='#2c62a8'),
      # a Dom Pedro pro oeste
      arv(em('wn', 12.1, -2), 7.4, 5.6, de='ficus', copa=.75), I('gola_quadrada', em('wn', 12.1, -2)), arv(em('wn', 30.6, -2.3), 8.4, 5, rala=.55, copa=.5), I('gola_quadrada', em('wn', 30.6, -2.3)), I('poste', em('wn', 36, -2.5)), I('placa_pedestre', em('wn', 36.5, -2.5), h=3.6), I('placa_velocidade', em('wn', 36.55, -2.45), n=30, h=2.9), I('boca_de_lobo', em('wn', 40.6, -3.1)), I('tampa_quadrada', em('wn', 40.2, -1.3)), I('mesa_bar', em('wn', 49.4, -1.5), cor='#b5302a'), I('mesa_bar', em('wn', 51.6, -1.3), cor='#b5302a', guarda_sol='#b5302a'), I('mesa_bar', em('wn', 54, -1.4), cor='#b5302a'),
      # a Tiradentes pro sul
      I('poste_trafo', em('tw', 23.6, -4.2)), I('placa_rua', em('tw', 8.8, -2.9)), I('placa_preferencia', em('te', 17.2, -4), h=3.4), I('poste_trafo', em('te', 22.4, -.4)), arv(em('te', 37.6, -4.2), 9.6, 7.6, de='ficus', copa=.6), arv(em('te', 27.4, -1.2), 2.2, 2.4, rala=.35),
      # a Antônio Carlos
      I('poste_trafo', em('cn', 19.2, -1.5)), I('placa_estacionar', em('cn', 9.5, -1.6)), arv(em('cn', 24.5, -1.1), 3.0, 2.2, de='ficus', copa=.95), I('placa_estacionar', em('cs', 34.4, -1.5)),
      # a Princesa pro leste
      I('poste', em('in', 41, -2.3)), I('planta', em('in', 21.5, -1.7), de='arbusto', h=1.7, w=2.2), I('poste', em('is', 14.6, -2.6)), I('poste', em('is', 25.2, -2.7)), I('poste', em('is', 37.4, -2.6)), I('boca_de_lobo', em('is', 37.2, -3.3)),
      # a Malheiros
      I('poste_trafo', em('mn', 23.7, -2.6)), I('poste', em('mn', 57.2, -3.3)), arv(em('ms', 9, -2), 9, 7, de='ficus', copa=.6), I('toco', em('ms', 21.5, -2)), arv(em('ms', 27.4, -1.5), 10, 7.4, de='ficus', copa=.55), arv(em('ms', 29.4, -1.5), 9.4, 7, de='ficus', copa=.55), I('container', em('ms', 25, -1.8), cor='#2f8f4e'),
      # a Delphin pro norte
      arv(em('dw', 12.4, -3), 7, 6, rala=.5, copa=.5), I('gola_quadrada', em('dw', 12.4, -3)), arv(em('dw', 22.4, -2.8), 5.6, 3.8, rala=.5), I('gola_quadrada', em('dw', 22.4, -2.8)), arv(em('dw', 28.4, -2.6), 8.6, 5.6, de='ficus', copa=.55), I('gola_quadrada', em('dw', 28.4, -2.6)), I('boca_de_lobo', em('dd', 12.9, -3.3)), I('poste', em('dd', 18.4, -2.9)), I('poste_trafo', em('dd', 25.8, -3)), arv(em('dd', 24, -2.2), 3.6, 2.8, rala=.7),
      # a Paysandú
      I('gola_quadrada', em('pw', 21.3, -2.4))]
    pin += [{"t": "mancha", "pol": L('ps', "67:-4.4 70.2:-4.3 70.4:-5.6 67.4:-5.8"), "cor": "#b5b0a4"}]
    it += [I('mesa_bar', Q(p)[0], cor='#b5302a') for p in ("-132.4,-44.4", "-134.8,-43.6", "-137.2,-43.3")] + [I('saco_lixo', Q("-125.9,-47")[0], n=3), I('placa_rua', Q("-126.2,-44.8")[0]), I('poste', Q("-127.6,-43.6")[0]), arv(Q("-150.6,-40.6")[0], 4.6, 3.6, rala=.6), I('poste', Q("71.6,-103.6")[0]), I('placa_rua', Q("72.4,-103.6")[0]), I('paraciclo', Q("66,-104.2")[0], n=3)]
    return []

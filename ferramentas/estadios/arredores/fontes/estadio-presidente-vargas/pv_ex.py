"""O terreno do estádio visto da rua: as três entradas em arco dos setores, a entrada da tribuna, o Ginásio Aécio de Borba e os muros (faixas de 2023 e
2024: s do lado `mn`, `ps` e `cn`)."""
from pv_lib import *
arco = lambda n, l, nota, pts, cor: lote(n, l, nota, pts, laje(.12), dict(parede=cor, telha='sanduiche branca', rufo='branco'), mapa=True, h=2.9)
arco(1501, 'mn', "a entrada do Setor Azul, em arco, de azulejo azul (as medidas do teto, pelo satélite)", "-108.8,-28 -100.6,-29.4 -94.6,-32.6 -90.4,-37.6 -87.4,-43 -87.2,-46.8 -93.2,-47.4 -94.6,-42.6 -98.4,-37.6 -102.6,-34.8 -108.4,-33.9", 'azulejo #4a6cab')
arco(1502, 'ps', "a entrada do Setor Laranja, em arco, de tijolinho laranja", "-28.4,90.2 -30.2,84.6 -33,81.6 -37,79.8 -41,78.8 -45.4,79 -46.6,73.2 -42,72.6 -37,73.4 -31.4,75.8 -27,79.4 -24,84.4 -22.6,89", 'tijolinho #d0683c')
arco(1503, 'cn', "a entrada do Setor Amarelo, em arco, de azulejo amarelo", "106.4,-19.4 105.8,-25.4 100.2,-25.6 94.8,-28.4 90.6,-32.6 88.8,-36.8 83,-35.6 85,-30 89.2,-24.2 95,-20.8 101.4,-19.2", 'azulejo #e0b62c')
# as peças da frente de cada arco, painel por painel na corda da parede: a bilheteria de guichês, os portões do meio, a testa branca com o nome do setor
_n = [1520]
def frente_do_arco(pts, cor, nome):
    q = P(pts)
    for i, (a, b) in enumerate(zip(q, q[1:])):
        d = math.dist(a, b); l = 'a%d' % _n[0]; LINHAS[l] = [a, b]; meio = i in (len(q) // 2 - 1, len(q) // 2)
        its = [NM('placa', d / 2, 2.65, w=d - .02, h=.6, cor='#e9ebee' if not (i == 1) else cor, y=-.06)]
        its += [] if meio else [NM('ralo_parede', x, 1.3, w=.35, h=.4, y=-.02) for x in ([d * .3, d * .7] if d > 2 else [d / 2])]
        casa(_n[0], l, 0, d, 'a frente do ' + nome, dict(corpo=[[0, d, 0, 1]], vazio=True, telhado=laje(0)), {}, [], [], [], [G('barras', .15, round(d - .15, 2), 2.3, '#efefea', y=-.06, fixo=True)] if meio else [], its, auto=False); _n[0] += 1
frente_do_arco("-108.4,-33.95 -102.6,-34.85 -98.4,-37.65 -94.6,-42.65 -93.2,-47.45", '#2f86c8', 'Setor Azul')
frente_do_arco("-28.4,90.25 -30.2,84.65 -33,81.65 -37,79.85 -41,78.85 -45.4,79.05", '#c8552f', 'Setor Laranja')
frente_do_arco("88.8,-36.85 90.6,-32.65 94.8,-28.45 100.2,-25.65 105.8,-25.45", '#d9a91c', 'Setor Amarelo')
# ---- o ginásio: o galpão de metal e, encostadas nele, as três frentes ----
lote(1504, 'mn', "o Ginásio Aécio de Borba: a cobertura de metal em cima das frentes de aletas", "-149.8,13.6 -120.4,-26.8 -112,-24.4 -82.2,-5 -83,2 -108.4,41.4", duas(5, .1, 'metal', cum='travessa', giro=-17), dict(telha='galvanizada', parede='#4c4a45', lados='#8d9091', fundo='#8d9091', manchas='media'), mapa=True, h=12.6)
AL, CG = '#eceae4', '#e4e1d8'
def aletas(l, a, b, n, nota, z0=3.7, z1=7.4, torres=(), passo=.72, y=-.35, base=CG, **k):
    V_ = [t for x in [a + passo * i for i in range(int((b - a) / passo))] if not any(p - .3 < x < p + 2.4 for p in torres) for t in [FX(x, x + .3, z0, z1, AL, relevo=.32)]]
    casa(n, l, a, b, nota, dict(corpo=[[a, b, y, y + .6]], andares=2, niveis=N(3.5, 4.9), telhado=laje(.1), volumes=[dict(t='caixa', x0=p, x1=p + 2, y0=y - .25, y1=y + .8, h=12.2, telhado=laje(.1)) for p in torres]),
      dict(parede='#5b5a55', andares={'0': base}, telha='laje limpa', volumes={str(i): AL for i in range(len(torres))}, manchas='leve', faixas=V_ + [FX(a, b, 3.3, 3.75, AL, relevo=.4), FX(a, b, 7.35, 8.4, AL, relevo=.36)] + [FX(p + d, p + d + .5, 5, 11.6, '#4a4a47', relevo=.01, volume=i) for i, p in enumerate(torres) for d in (.45, 1.1)]), **k)
aletas('ps', 189.6, 236, 1507, "a frente do ginásio na Paulino Nogueira: a parede branca com as portas verdes, as aletas de concreto em cima e os pórticos altos", torres=(196.8, 208.8, 220.8, 232.4), janelas=[J('chapa', 191.2, 193.4, 0, 2.4, cor='#3f8f52'), J('chapa', 194.4, 196.6, 0, 2.5, cor='#3f8f52')], itens=[NC('relogio_agua', 190.4, .3)])
MU, FA = 'chapisco #837d67', '#e0a24a'
LINHAS['g1'] = P("-149.9,12.4 -121.6,-26.4"); LINHAS['g2'] = P("-121.4,-27.4 -112,-26.8")
aletas('g1', 7, 47.6, 1508, "a frente do ginásio na Marechal Deodoro: o pé de chapisco com a tarja amarela, a janela em fita de grade e as aletas em cima", z0=5.4, z1=7.2, y=.3, base='branco sujo', janelas=[J('fita', x, x + 6, 2.25, 2.95, vidro='escuro', grade='reta', cor_grade='#d9d4c4') for x in (21, 27.4, 33.8, 40.2)], muro=[M('liso', 20, 47.6, 2.2, MU, y=.1, faixa={'z': .95, 'h': .42, 'cor': FA}, manchas='media')], portoes=[G('porta_chapa', 17.6, 18.8, 2.2, '#3f7a52', y=.1, fixo=True), G('lambri', 41.4, 43, 2.2, 'pintura branco', y=.05, fixo=True)], itens=[PX(29, 5, 3.2, 1.4, cor='#c0392b', y=-.12), PX(24, 3, .3, .8, y=0)])
VG = 'pastilha #1f5a3c'
casa(1509, 'g1', 4, 17.4, "a portaria do ginásio, de pastilha verde de canto redondo (sem o nome), com o portão de grade verde", dict(contorno_xy=[[4, -1], [4.4, -2.2], [5.4, -3.2], [6.8, -3.7], [16.8, -3.7], [16.8, .3], [4, .3]], andares=1, h=4.6, telhado=laje(.2)), dict(parede=VG, lados=VG, telha='laje limpa', manchas='limpa', faixas=[FX(9.2, 9.6, 0, 2.7, FA, relevo=.06), FX(16.3, 16.75, 0, 2.7, FA, relevo=.06)]), [J('vao', 9.7, 16.2, 0, 2.65, fundo=2.6)], [], [], [G('barras', 9.7, 16.2, 2.6, '#1f4a34', y=-3.62, fixo=True)], [NC('letreiro', 12.6, 3.1, w=6, h=.9, cor=False, texto='#eef0ec', logo='#eef0ec')])
lote(1505, 'ps', "a bilheteria branca do lado do ginásio, com a laje curva", "168.4,6 175.8,6 175.8,10.3 168.4,10.3", dict(forma='laje_aba', beiral=.4, esp=.25), dict(parede='branco', telha='laje limpa', borda='branco'), h=2.9)
lote(1506, 'mn', "a coberta de trás da entrada: a laje branca comprida", "-40.6,-86.8 -28,-87.6 -22.8,-89.6 -23,-93.8 -41,-92.8", laje(.1), dict(parede='branco', telha='laje limpa'), mapa=True, h=4.2)
# ---- os muros em volta do terreno: cada trecho em (u, v), com a rua à DIREITA de quem anda por ele (o pátio fica à esquerda) ----
_m = [1600]
def trecho(tipo, topo, cor, pts, itens=(), **k):
    q = P(pts)
    for i, (a, b) in enumerate(zip(q, q[1:])):
        d = math.dist(a, b); l = 'x%d' % _m[0]; LINHAS[l] = [a, b]; g = tipo.startswith('=')
        pc = (G if g else M)(tipo.lstrip('='), 0, round(d, 2), topo, cor, **k); casa(_m[0], l, 0, d, 'o muro do estádio', dict(corpo=[[0, d, 0, 1]], vazio=True, telhado=laje(0)), {}, [], [], [] if g else [pc], [pc] if g else [], [dict(o, x=min(o['x'], d - 1)) for o in itens] if i == 0 else [], auto=False); _m[0] += 1
CI, GB, BC_ = 'chapisco #938e78', '#f2f2ee', '#c9c1b0'
SAI = lambda x: NM('placa', x, 1.4, w=1.5, h=.75, cor='#2f8f6a', y=-.05)
gradil = lambda pts, *i: trecho('mureta_grade', 2.6, GB, pts, i, base={'h': .45, 'cor': '#a7a498'}, passo=.2, barra=.05)
liso = lambda pts, h=3.0, cor=CI: trecho('liso', h, cor, pts, manchas='leve')
portao = lambda pts, *i: trecho('=barras', 2.7, GB, pts, i, fixo=True, passo=.2, barra=.05)
# (a Marechal Deodoro: da quina do ginásio à entrada principal)
trecho('liso', 2.3, MU, "-121.4,-27.4 -116.4,-27", faixa={'z': .9, 'h': .42, 'cor': FA}); gradil("-116.4,-27 -112.2,-26.8"); portao("-112.2,-26.8 -109.2,-30.2"); gradil("-91.4,-47.6 -88.2,-54.2"); portao("-88.2,-54.2 -78.6,-63", SAI(4)); liso("-78.6,-63 -65.6,-75.2"); portao("-65.6,-75.2 -62.6,-77.8"); liso("-62.6,-77.8 -53,-86 -47.6,-92.2 -41,-92.9"); portao("-23,-93.8 -17.6,-94.8")
# (a Costa Sousa: da entrada ao Setor Amarelo, e o muro bege do estacionamento com o portão branco)
MB = '#a8977e'
liso("14,-96.8 19.6,-97 33,-87.8 50,-76.8 62.3,-68.4", 3.0, MB); portao("62.3,-68.4 65.6,-66.2"); gradil("65.6,-66.2 70,-63 85.2,-52.8 85.2,-42.2 89.6,-41", SAI(2)); portao("106.4,-22.2 111.2,-21.2"); gradil("111.2,-21.2 116.6,-24.8")
_c = lambda a, b: "%s,%s %s,%s" % (*em('cn', a, .1), *em('cn', b, .1))
trecho('liso', 2.7, '#a9a59a', _c(160.6, 164.4), [NM('placa', 1, 2.0, w=.5, h=.6, cor='#e0962c', y=-.03), PX(2.4, 1, .3, 1.5, cor='branco', y=-.05)]); liso(_c(164.4, 172.7), 3.2, MB); portao(_c(172.7, 178.3)); liso(_c(178.3, 202.6), 3.1, MB)
# (a divisa com o fundo das casas, por dentro)
liso("149.2,-6.8 86,47.6 53,76.8 8.1,77.4 -14.2,80.4 -21.2,95", 3, BC_)
# (a Paulino Nogueira: do Setor Laranja ao ginásio)
gradil("-21.2,95 -26.6,91.4", SAI(2)); gradil("-45.6,76 -49,75.4 -59,68.9 -64,65.4", SAI(2)); gradil("-80,54.8 -85.4,51.2")
_p = lambda a, b, y=.1: "%s,%s %s,%s" % (*em('ps', a, y), *em('ps', b, y))
gradil(_p(165, 168.4)); gradil(_p(175.8, 182.4)); trecho('liso', 3.2, 'branco sujo', _p(182.4, 184.2)); trecho('=chapa', 2.7, '#3f8f52', _p(184.2, 187.9), [PX(1.9, 3, .4, 1.5, cor='branco', y=-.12)]); trecho('liso', 3.3, 'branco sujo', _p(187.9, 189.6))
liso("-108.2,40.6 -83,2.2", 3, BC_)

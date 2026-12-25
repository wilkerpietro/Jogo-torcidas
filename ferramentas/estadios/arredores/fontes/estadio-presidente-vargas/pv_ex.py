"""O terreno do estádio visto da rua: as três entradas em arco dos setores, a entrada da tribuna, o Ginásio Aécio de Borba e os muros."""
from pv_lib import *
BRANCO = dict(telha='sanduiche branca')
arco = lambda n, l, nota, pts, cor: lote(n, l, nota, pts, laje(.12), dict(parede=cor, telha='laje limpa'), mapa=True, h=3.2)
arco(1501, 'mn', "a entrada do Setor Azul, em arco, de azulejo azul (as medidas do teto, pelo satélite)", "-108.8,-28 -100.6,-29.4 -94.6,-32.6 -90.4,-37.6 -87.4,-43 -87.2,-46.8 -93.2,-47.4 -94.6,-42.6 -98.4,-37.6 -102.6,-34.8 -108.4,-33.9", 'azulejo #3d67ad')
arco(1502, 'ps', "a entrada do Setor Laranja, em arco, de tijolinho laranja", "-28.4,90.2 -30.2,84.6 -33,81.6 -37,79.8 -41,78.8 -45.4,79 -46.6,73.2 -42,72.6 -37,73.4 -31.4,75.8 -27,79.4 -24,84.4 -22.6,89", 'tijolinho #c65a35')
arco(1503, 'cn', "a entrada do Setor Amarelo, em arco, de azulejo amarelo", "106.4,-19.4 105.8,-25.4 100.2,-25.6 94.8,-28.4 90.6,-32.6 88.8,-36.8 83,-35.6 85,-30 89.2,-24.2 95,-20.8 101.4,-19.2", 'azulejo #e0b62c')
lote(1504, 'mn', "o Ginásio Aécio de Borba: as aletas brancas em cima do térreo liso", "-149.8,13.6 -120.4,-26.8 -112,-24.4 -82.2,-5 -83,2 -108.4,41.4", duas(5, .1, 'metal', cum='travessa', giro=-17), dict(telha='galvanizada', parede='#eeede8'), mapa=True, h=13)
lote(1505, 'ps', "a bilheteria branca do lado do ginásio", "169.6,5.3 175.8,5.3 175.8,10.3 169.6,10.3", laje(.1), dict(parede='branco', telha='laje limpa'), h=2.8)
lote(1506, 'mn', "a coberta de trás da entrada: a laje branca comprida", "-40.6,-86.8 -28,-87.6 -22.8,-89.6 -23,-93.8 -41,-92.8", laje(.1), dict(parede='branco', telha='laje limpa'), mapa=True, h=4.2)
# ---- os muros em volta do terreno (as alturas e os tipos, dos panoramas de 22/12/2026; o lugar, do satélite): cada trecho em (u, v), com a rua
# à DIREITA de quem anda por ele (o pátio fica à esquerda) ----
_n = [1600]
def trecho(tipo, topo, cor, pts, **k):
    q = P(pts)
    for a, b in zip(q, q[1:]):
        d = math.dist(a, b); l = 'x%d' % _n[0]; LINHAS[l] = [a, b]; g = tipo.startswith('=')
        pc = (G if g else M)(tipo.lstrip('='), 0, round(d, 2), topo, cor, **k); casa(_n[0], l, 0, d, 'o muro do estádio', dict(corpo=[[0, d, 0, 1]], vazio=True, telhado=laje(0)), {}, [], [], [] if g else [pc], [pc] if g else [], auto=False); _n[0] += 1
CI, GB, BC_ = '#a3a199', '#f2f2ee', '#c9c1b0'
gradil = lambda pts: trecho('mureta_grade', 2.3, GB, pts, base={'h': .6, 'cor': CI})
liso = lambda pts, h=2.9, cor=CI: trecho('liso', h, cor, pts)
portao = lambda pts: trecho('=barras', 2.5, GB, pts, fixo=True)
# (a Marechal Deodoro: da quina do ginásio à entrada principal)
portao("-112.2,-26.8 -109.2,-30.2"); gradil("-91.4,-47.6 -88.2,-54.2 -78.6,-63"); liso("-78.6,-63 -65.6,-75.2"); portao("-65.6,-75.2 -62.6,-77.8"); liso("-62.6,-77.8 -53,-86 -47.6,-92.2 -41,-92.9"); portao("-23,-93.8 -17.6,-94.8")
# (a Costa Sousa: da entrada ao Setor Amarelo, e o estacionamento)
liso("14,-96.8 19.6,-97 33,-87.8 50,-76.8 62.3,-68.4"); portao("62.3,-68.4 65.6,-66.2"); gradil("65.6,-66.2 70,-63 85.2,-52.8 85.2,-42.2 89.6,-41"); portao("106.4,-22.2 111.2,-21.2"); gradil("111.2,-21.2 119.2,-26.6 127.2,-21.4"); liso("127.2,-21.4 149.2,-6.8", 3, '#bfae92')
# (a divisa com o fundo das casas, por dentro)
liso("149.2,-6.8 86,47.6 53,76.8 8.1,77.4 -14.2,80.4 -21.2,95", 3, BC_)
# (a Paulino Nogueira: do Setor Laranja ao ginásio)
gradil("-21.2,95 -26.6,91.4"); gradil("-45.6,76 -49,75.4 -59,68.9 -64,65.4"); gradil("-80,54.8 -85.4,51.2"); portao("-100.6,40.6 -106.6,37.4")
liso("-108.2,40.6 -83,2.2", 3, BC_)

/* ARRUDA (Santa Cruz, Recife) — refeito em 25/12/2026 pelas fotos da lista (seis de fora, seis de dentro) e pelo satélite de
   perto (8 px/m), medido ponto a ponto no quadro da ficha: o norte à esquerda, o leste em cima, o sul (o canal) à direita e a
   social coberta, a oeste, embaixo.
   O SATÉLITE NÃO OLHA A PRUMO: pelas quatro torres de luz (o pé e o alto de cada uma), o que é alto aparece 0,24 m mais pra
   baixo e 0,11 m mais pra direita a cada metro de altura. `S(u, v, h)` desfaz isso: os pontos abaixo são os LIDOS no satélite, e
   a altura de cada um vai junto.
   · O ANDAR DE BAIXO dá a volta inteira, 9 a 11 m de fundura, e na social abre pra 21 m (o alçapão de concreto na frente dela).
   · O ANDAR DE CIMA, só degrau pintado, tem três funduras: 10 a 15 m no norte (atrás do gol da esquerda), 13,5 m até o
     DEGRAU em u -15 e, dali, 21 m crescendo até 28 m no sul, em cima do canal. Acaba num corte reto dos dois lados da social.
   · A PINTURA é a do satélite, polígono por polígono (as fotos de 2024 e 2025 confirmam): preto, branco e vermelho em faixas
     tortas que atravessam escada e setor. A de losangos (externas 2 e 6, interna 6) é a velha.
   · A SOCIAL DE CIMA tem cadeiras debaixo da laje de concreto com vigas, manchada de escuro. */
import { CURVA, FUNDURA, noAng, PE, entre, tinta, faixa, TORRE } from '../medir.mjs';
const V = '#b0353e', B = '#e9e7e1', P = '#2b2a2d', CIMENTO = '#aaa69b', VS = '#c8483f', RS = '#c78f8c', VE = '#8f3a3e';
const S = (u, v, h) => [u - 0.11 * h, v + 0.24 * h];
/* A FRENTE DO ANDAR DE BAIXO (h 1,6; na social, h 2,6) */
const H1 = 1.8;
const FRENTE = CURVA([[85, 0], [84.5, 10], [82.5, 20], [79, 30], [72, 40], [65, 46], [60, 49], [50, 53], [40, 54], [20, 54.2], [0, 54], [-20, 54], [-40, 54], [-50, 52], [-60, 48], [-68, 42.5],
  [-73, 37], [-77, 31], [-81, 23], [-84, 14], [-85.6, 4], [-85.6, -5], [-84, -15], [-82, -24], [-78, -32], [-75, -37], [-70, -43], [-62, -48.6], [-55, -53], [-45, -56], [-33, -59.5], [-20, -61.4], [0, -62.6],
  [10, -62], [20, -61], [30, -59.5], [43, -56], [55, -52], [58, -50], [66, -45], [69.5, -40], [73.5, -35], [77.5, -30], [80, -25], [82.5, -20], [83.5, -15], [84.8, -7]].map(([u, v]) => S(u, v, H1)), 85, 54);
/* A BEIRA DA FRENTE DO ANDAR DE CIMA (h 10) e, na social, a beira da laje da circulação (h 12); entre as duas, o fundo do andar de baixo */
const H2 = 8.8;
const MEIO = CURVA([...[[98, 0], [96.8, 10], [94.5, 20], [90, 30], [82, 40], [75, 47], [70, 51], [65, 53.5], [60, 56], [55, 58], [50, 59.3], [45, 60], [35, 60.5], [0, 60.5], [-35, 60.4], [-45, 59], [-50, 57.5], [-55, 55.5], [-60, 53],
  [-65, 50], [-70, 46.5], [-75, 42.5], [-79.5, 39], [-86.5, 30], [-91, 20], [-93.5, 10], [-95, 0], [-94.5, -10], [-92.5, -20], [-90, -30], [-85.5, -40], [-83, -45]].map(([u, v]) => S(u, v, 10)),
  ...[[-81, -53], [-76, -61.5], [-70, -66], [-62, -71.5], [-50, -76.3], [-40, -79], [-30, -81.5], [-17, -83.8], [0, -84.6], [20, -83.6], [35, -82], [45, -80], [55, -76.6], [65, -71.6], [75, -65], [81, -59.5], [87, -54]].map(([u, v]) => S(u, v, 11)),
  ...[[91.5, -36], [93, -30], [96, -20], [97.7, -10]].map(([u, v]) => S(u, v, 10))], 97, 63);
/* A BEIRA DE FORA DO ANDAR DE CIMA: a parte funda (sul e leste, até o degrau de u -15), a do meio e a rasa (norte) */
const RESTO = [[-60, -100], [0, -118], [60, -104]];
const FUNDO_S = CURVA([...[[126, 0, 23.5], [124.5, 10, 23.5], [122, 19, 23.5], [119, 28, 23], [115, 38, 23], [110, 46, 22.5], [105, 52, 22], [100, 57.5, 21.5], [90, 66, 21], [80, 71.5, 20.5], [70, 76, 20], [60, 79.3, 19.5], [50, 81, 19], [40, 81.8, 19], [20, 82, 19], [0, 82, 19], [-16, 81.7, 19], [-40, 79, 19], [-80, 62, 19],
  [-104, 10, 19], [-100, -40, 19]].map(q => S(...q)), ...RESTO, ...[[114, -57, 23.5], [117, -50, 23.5], [121, -40, 23.5], [124, -30, 23.5], [126, -20, 23.5], [126.6, -10, 23.5]].map(q => S(...q))], 124, 87);
const FUNDO_M = CURVA([...[[126, 0, 16], [80, 70, 16], [20, 74.5, 16], [0, 74.3, 16], [-16, 74, 16], [-30, 73.6, 16], [-45, 72.6, 16], [-55, 70.6, 16], [-65, 67, 16], [-72, 63.3, 16], [-77, 60, 16], [-82, 56, 16], [-88, 50.5, 16.5], [-93, 45, 17], [-97, 40, 17], [-100, 35, 17], [-104, 27, 17], [-107, 17, 17], [-109, 6, 17], [-106, -20, 16]].map(q => S(...q)), ...RESTO, [110, -50]], 122, 78);
const FUNDO_N = CURVA([...[[120, 0, 16], [70, 70, 16], [0, 74, 16], [-60, 66, 16], [-92, 40, 15], [-100, 24, 15], [-102.5, 15, 14.5], [-104, 8, 14.5], [-105, 0, 14.5], [-104.8, -8, 14.5], [-103.6, -18, 14.5], [-102, -26, 14.5], [-100.4, -34, 14.5], [-99, -42, 15], [-97.5, -50, 16], [-95.5, -57.5, 16.5], [-88, -72, 16]].map(q => S(...q)), [-50, -104], [0, -118], [60, -104], [110, -50]], 118, 78);
/* a social de cima: o fundo das cadeiras (debaixo da laje; estimado) e a laje (a frente a 23,5 m, a beira de fora a 22) */
const SOC_FUNDO = CURVA([[120, 0], [90, 66], [0, 82], [-85, 58], [-105, 0], [-98, -48], ...[[-82, -72], [-68, -82], [-55, -89.5], [-40, -95], [-16, -101], [5, -102.5], [24, -101], [47, -95.5], [62, -89], [75, -81], [96, -65]].map(([u, v]) => S(u, v, 18))], 118, 99);
const LAJE_FRENTE = CURVA([[90, 0], [60, 60], [0, 60], [-60, 55], [-90, 0], ...[[-74, -66], [-60, -78], [-45, -85.6], [-38, -88], [-16, -93], [5, -93.4], [23, -91.5], [45, -86], [55, -82.5], [68, -75], [77, -68.5], [88, -58.5]].map(([u, v]) => S(u, v, 23.5))], 90, 88);
const LAJE_FORA = CURVA([[120, 0], [90, 80], [0, 90], [-90, 80], [-120, 0], ...[[-94, -76], [-87, -83.5], [-80, -89.5], [-70, -95.6], [-60, -100.6], [-45, -106.6], [-30, -110.6], [-15, -113.6], [5, -115], [25, -112.6], [45, -108.5], [55, -105], [70, -98.5], [80, -93], [95, -83], [105.5, -72.5], [111, -66]].map(([u, v]) => S(u, v, 22.5))], 120, 110);
/* o chão: a volta de cimento pintada de verde-água e o muro branco do fosso */
const VERDE_D = CURVA([[79.6, 0], [77, 14], [72, 27], [64, 37], [54, 45], [40, 46.3], [0, 46], [-40, 45.6], [-55, 44], [-64, 42], [-71, 36], [-77, 24], [-81, 10], [-82, -4], [-79.5, -18], [-73, -32], [-65, -43], [-55, -46.5], [-30, -46.5], [0, -45.6], [30, -45.3], [53, -45], [62, -39.5], [69, -32], [75, -20], [79, -8]], 79, 46);
const MURO = CURVA([[82, 0], [80.5, 11], [77.5, 21.5], [71.5, 32.5], [64, 41.5], [57, 47], [48, 50.5], [38, 51.4], [0, 51.4], [-38, 51.2], [-50, 49.5], [-58, 46.5], [-66, 41.5], [-73, 34], [-79, 23], [-82.6, 11], [-83.6, -2], [-82, -15], [-77, -28], [-69.5, -39.5], [-62, -46.5], [-54, -51], [-30, -51.2], [0, -51], [30, -51], [48, -50.6], [56, -47.5], [65, -40.5], [73, -30.5], [79, -18], [81.6, -8]], 82, 51);
const GRAMA = [[-50, 38], [-20, 38.4], [20, 38.6], [52, 38.4], [58, 34.5], [64.5, 28], [69.5, 18], [73, 8], [74, -2], [72.5, -13], [68, -24], [61, -33], [53.5, -38], [20, -37.6], [-20, -38.4], [-53, -39], [-60, -33], [-67, -25], [-72.5, -13], [-74.6, -1], [-73.4, 10], [-69, 22], [-62.5, 31], [-56, 36]];

const L = { /* as divisas do andar de cima, da frente pro fundo, esticadas um pouco pros dois lados */
  a: [[-80, -45], [-85, -43.6], [-90, -42.2], [-95, -41], [-98, -39.6], [-104, -36]], b: [[-88, -26.5], [-92, -25.2], [-98, -23.7], [-103, -20], [-108, -16]], c: [[-92, -4], [-95.5, 0.5], [-98, 5], [-100, 8.7], [-103, 12], [-110, 17]],
  d: [[-88, 11], [-92, 18.5], [-95, 24.5], [-97.3, 30], [-100, 35], [-104, 42]], e: [[-76.5, 42], [-74.5, 47], [-71, 56], [-68, 62], [-65, 67], [-61, 74]], f: [[-60, 50], [-58, 55], [-54, 63], [-50.5, 69], [-47, 72.6], [-42, 78]],
  g: [[-5, 57], [-3, 61], [0, 66], [4, 74], [10, 80], [14, 83], [20, 88]], h: [[11, 56], [15, 61], [22, 70], [30, 77], [37, 82], [44, 87]], i: [[66, 48.5], [72, 51.5], [80, 52.6], [90, 52.2], [100, 50.6], [106, 49], [114, 46]],
  j: [[73, 42.5], [80, 41.2], [88, 39.6], [95, 37.4], [103, 34.6], [110, 31.6], [119, 26], [126, 21]], k: [[94, 3], [98, -1], [104, -6.2], [110, -13], [116, -21], [124, -31], [130, -39]], l: [[91, -13.5], [96, -17.6], [101, -21], [106, -28], [111, -38], [115, -46], [117.5, -51], [120, -58]] };
const CIMA = [[B, faixa(L.a, L.b)], [V, faixa(L.b, L.c)], [B, faixa(L.c, L.d)], [P, faixa(L.d, L.e)], [B, faixa(L.e, L.f)], [V, [...L.f, [-30, 95], ...L.g.slice().reverse()]], [B, faixa(L.g, L.h)], [P, [...L.h, [80, 85], [114, 60], ...L.i.slice().reverse()]], [B, faixa(L.i, L.j)], [V, faixa(L.j, L.k)], [B, faixa(L.k, L.l)]];
const D = { a: [[82, -12], [88, -13.5], [95, -17.6], [100, -20]], b: [[77, -20], [81, -23], [85, -27], [90, -33], [95, -34], [110, -35]], c: [[54, -48], [56.5, -53], [61, -62], [65.5, -71], [69, -78], [77, -95], [120, -95]], d: [[30, -55], [31.5, -61], [34, -80], [35, -88]],
  e: [[-29.5, -55], [-30, -61], [-31.5, -81], [-32, -88]], f: [[-55, -48], [-57.6, -54], [-64, -70], [-67.4, -78]], g: [[-66, -40], [-71, -43], [-82, -47.5], [-88, -50]], h: [[-72, -32], [-78, -34.5], [-86, -37.5], [-92, -40]],
  i: [[-80, 9], [-86, 8.4], [-92, 7], [-98, 6]], j: [[-80, 17.6], [-86, 17.6], [-92, 18], [-98, 19]], k: [[-66, 36], [-71, 41.5], [-77, 48]], l: [[-49, 46], [-50, 52], [-50.5, 58], [-51, 63]], m: [[7.6, 46], [8, 54], [8.4, 63]], n: [[12, 46], [12.6, 54], [13.4, 63]], o: [[58, 42], [64, 47], [71, 53], [76, 58]], p: [[68, 34], [75, 35.4], [83.5, 38.6], [90, 42]] };
const BAIXO = [[B, faixa(D.a, D.b)], ['#9c4347', faixa(D.b, D.c)], [RS, faixa(D.c, D.d)], [VS, faixa(D.d, D.e)], [RS, faixa(D.e, D.f)], [VE, faixa(D.f, D.g)], [B, faixa(D.g, D.h)], [P, faixa(D.h, D.i)], [B, faixa(D.i, D.j)], [VE, faixa(D.j, D.k)], [B, faixa(D.k, D.l)], [P, faixa(D.l, D.m)], [B, faixa(D.m, D.n)], [V, faixa(D.n, D.o)], [B, faixa(D.o, D.p)]];

/* AS DIVISAS: uma escada em cada, no pé medido no satélite */
const aM = (u, v, h) => PE(MEIO, S(u, v, h == null ? 10 : h)), aF = (u, v) => PE(FRENTE, S(u, v, H1));
const INC = 0.6, H3 = 13;
const liso = { semCadeiras: true, espelhoPintado: true, corredor: 0, normal: true, corEscada: '#bdbab2', larguraEscada: 0.8 };
/* (trechos em sequência entre as divisas; cada um com o fundo dele e as bocas nos ângulos medidos) */
const VOLTA = (divs, bocas, mais) => divs.slice(0, -1).map((d, i) => { let ate = divs[i + 1][0]; while (ate <= d[0]) ate += 360; const o = d[1] || {};
  const bs = bocas.map(a => { let x = a; while (x < d[0]) x += 360; while (x >= d[0] + 360) x -= 360; return x; }).filter(a => a < ate);
  return { de: d[0], ate, escadaNaBorda: i > 0 || o.escada, vomitorios: bs.length && !o.tipo ? { angulos: bs, f: o.f == null ? 0.28 : o.f, larg: o.larg || 5.2, fundo: 2.6, corParapeito: '#efede8' } : false, ...mais, ...o }; });
const A = { corteS: aM(89.5, -39), corteN: aM(-83.6, -44.2) };
const pint = (h0, h1) => ({ pintaEm: tinta(CIMA, P, h0, h1, [0.11, -0.24]) });
const DIV_CIMA = [[A.corteS - 360, { fora: FUNDO_S, ...pint(9.6, 23) }], [aM(95, -29) - 360, { fora: FUNDO_S, ...pint(9.6, 23) }], [aM(98.6, -11.7) - 360, { fora: FUNDO_S, ...pint(9.6, 23) }], [aM(97.5, 8.3), { fora: FUNDO_S, ...pint(9.6, 23) }], [aM(88, 33.3), { fora: FUNDO_S, ...pint(9.6, 22.5) }],
  [aM(72.4, 51), { fora: FUNDO_S, ...pint(9.6, 21.5) }], [aM(57, 58.3), { fora: FUNDO_S, ...pint(9.6, 20.5) }], [aM(41.4, 61), { fora: FUNDO_S, ...pint(9.6, 19.5) }], [aM(-7.4, 61), { fora: FUNDO_S, ...pint(9.6, 19) }],
  [aM(-15.6, 60.6), { fora: FUNDO_M, escadaNaBorda: false, ...pint(9.6, 15.5) }], [aM(-35.4, 60.4), { fora: FUNDO_M, ...pint(9.6, 15.5) }], [aM(-57, 54.6), { fora: FUNDO_M, ...pint(9.6, 15.5) }], [aM(-74.6, 43), { fora: FUNDO_M, ...pint(9.6, 16.5) }],
  [aM(-91.8, 17), { fora: FUNDO_N, escadaNaBorda: false, ...pint(9.6, 14.5) }], [aM(-94.8, -9), { fora: FUNDO_N, ...pint(9.6, 14.5) }], [aM(-92.3, -21), { fora: FUNDO_N, ...pint(9.6, 14.5) }], [A.corteN]];
const BOCAS_CIMA = [[102, -30], [105.5, 4], [92.5, 38.6], [73.4, 57.6], [46, 67], [-0.5, 67.2], [6, 67.2], [-38.6, 64], [-73, 52], [-93.6, 25.5], [-100.2, -5.6], [-93, -36]].map(([u, v]) => aM(u, v, 12));
/* a social: as divisas de baixo e de cima */
const socB = u => aF(u, -61), B0 = aF(-86, 0);
const PORTAO = (u, v, larg, fil, mais) => ({ em: aF(u, v), larg, fileiras: fil, porta: 2.4, larguraPorta: larg - 1.5, corParede: '#e6e3da', corBeira: '#f2f0ea', corPiso: '#b9b2a3', ...mais });
/* O ASSENTO SEM ENCOSTO (dono, 29/12/2026): na social de baixo, da escada de u -57 à de u 55, onde o satélite mostra os assentos um a um (e os que faltam, em pontinhos escuros). Dali pros lados e no resto da volta é degrau
   pintado e liso. A social de cima também é sem encosto (dono, 02/01/2027). O vermelho é vivo no meio e desbotado nas pontas */
const ASSENTO = { cadeiras: 'baixo', semCadeiras: false, espelhoPintado: false };
const DIV_BAIXO = [[aF(84.6, -12) - 360, { portoes: [PORTAO(85.4, -6.8, 5.4, 7)] }], [aF(85, 8), {}], [aF(76, 35), {}], [aF(50.5, 53), { f: 0.12 }], [aF(23, 54), { portoes: [PORTAO(6, 54, 4.6, 4)], f: 0.1 }], [aF(-20, 54), {}],
  [aF(-52, 51.4), { portoes: [PORTAO(-68, 42.4, 8, 6)] }], [aF(-81, 23), {}], [aF(-85.3, -9), {}], [aF(-79, -30), {}], [aF(-73.5, -39), { portoes: [PORTAO(-65.6, -46.4, 8.4, 7)] }],
  [aF(-57, -52.4), { f: 0.62, ...ASSENTO }], [aF(-41, -57.6), { f: 0.62, ...ASSENTO }], [aF(-14.6, -62), { f: 0.1, larg: 4, ...ASSENTO }], [aF(0.6, -62.6), { f: 0.1, larg: 4, ...ASSENTO }], [aF(15.4, -61.6), { f: 0.62, ...ASSENTO }], [aF(31.6, -59.2), { f: 0.6, ...ASSENTO }], [aF(43, -56), ASSENTO], [aF(55, -52), { f: 0.12 }], [aF(70, -39.5), {}], [aF(84.6, -12)]];
const BOCAS_BAIXO = [[-8, 55], [66, 47], [66, -45.4], [-46.6, -55.4], [-14.7, -62], [-9, -62], [11, -62], [20, -61], [46, -55.2]].map(([u, v]) => aF(u, v));
const social = u => u, SD = [aM(-74, -62.6, 11.5), aM(-61, -72, 11.5), aM(-41.5, -78.6, 11.5), aM(-20.3, -83, 11.5), aM(2.6, -84.4, 11.5), aM(23.6, -83, 11.5), aM(47.4, -79, 11.5), aM(65.4, -71.4, 11.5), aM(87, -54.5, 11.5)];
const corSocial = ['#a2585a', '#a2585a', '#a2585a', '#dcdad2', '#dcdad2', '#8d8f92', '#8d8f92', '#8d8f92'];

/* A LAJE: as vigas claras nos lugares do satélite e as nervuras escuras entre elas */
const LD = [[-74, -66], [88, -58.5]].map(([u, v]) => PE(LAJE_FRENTE, S(u, v, 23.5))), NG = 28;
const VIGAS = [[-62, -77], [-42.6, -86.4], [-16, -93], [23.2, -91.5], [49, -84.6], [68.5, -74.7]].map(([u, v]) => PE(LAJE_FRENTE, S(u, v, 23.5)));

/* OS PÓRTICOS DE CONCRETO que seguram o andar de cima (externa 3): o pilar em pé que se abre em Y até a beira de fora e, do lado
   do canal, a perna de fora, que desce inclinada até a calçada do outro lado da pista */
const PORTICO = (fora, ang, h1, perna) => { const q0 = noAng(MEIO, ang, 2.5), q1 = noAng(fora, ang), L1 = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), hs = x => H2 + INC * (x + 1.4) - 1.7;
  const c = perna ? Math.max(5, L1 - 15) : Math.max(3, L1 * 0.45), out = [{ de: q0, ate: q1, esp: 0.8, cor: '#b3aea2', perfil: [[c, 0], [c + 1.6, 0], [c + 1.6, 8.5], [L1 - 0.2, hs(L1) - 0.5], [L1 - 0.2, hs(L1)], [0.4, hs(0.4)], [0.4, hs(0.4) - 0.8], [c, Math.min(10.5, hs(c) - 1)]] }];
  if (perna) out.push({ de: q0, ate: q1, esp: 0.8, cor: '#b3aea2', perfil: [[c + 1.6, 8.6], [c + 1.6, 7.2], [L1 - 5.6, 5.4], [L1 - 1.8, 0], [L1 - 0.2, 0], [L1 - 4.4, 6.6]] });
  return out; };
const seq = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);
const PORTICOS = [...seq(-21.6, 36, 14).flatMap(a => PORTICO(FUNDO_S, a, 23, true)), ...seq(36, 100, 14).flatMap(a => PORTICO(FUNDO_S, a, 19.5, false)), ...seq(104, 168, 13).flatMap(a => PORTICO(FUNDO_M, a, 15.5, false)), ...seq(170, 207, 8).flatMap(a => PORTICO(FUNDO_N, a, 14, false))];
const GAL = f => entre(MEIO, FUNDO_S, f, 110, 72);
const LETRA = (texto, a, larg, y, h) => { const [u, v] = noAng(LAJE_FORA, a, 0.35), n = noAng(LAJE_FORA, a + 3), m = noAng(LAJE_FORA, a - 3); return { u, v, w: 0.2, d: larg, h: h || 1.4, y, giro: Math.atan2(n[1] - m[1], n[0] - m[0]) * 180 / Math.PI - 90, cor: '#ecebe6', texto, textoFace: true, corTexto: '#2a2a2c', textoAltura: 0.8, textoLargura: 0.94 }; };
const [q1u, q1v] = S(92, -51.5, 9), [q2u, q2v] = S(-85.5, -57, 9);

export default {
  id: 'estadio-arruda', nome: 'Arruda', clubes: ['santa-cruz'], norte: 180.0, cadeiras: 'baixo', vazado: 0.42, folga: 17,
  chao: { cor: '#96918a' },
  campo: { corMargem: '#bba995', pista: { dentro: VERDE_D, fora: MURO, cor: '#7fbca9' }, corFosso: '#5f5c56' },
  corMureta: '#eeece6', corPiso: '#a9a59a', alambrado: false,
  aneis: [
    /* o andar de baixo: na social, mais fundo; o banco é pintado de vermelho com a beira branca, em trechos vivos e desbotados */
    { dentro: FRENTE, fora: MEIO, h: [H1, 6.4], inclinacao: 0.5, corredorFrente: 1, normal: true,
      trechos: VOLTA(DIV_BAIXO, BOCAS_BAIXO, { ...liso, pintaEm: tinta(BAIXO, P, H1, 7, [0.11, -0.24]) }) },
    /* o andar de cima (degrau pintado), o corte dos dois lados e a social de cadeiras, com a circulação na frente */
    { dentro: MEIO, fora: FUNDO_S, h: [H2, 23], inclinacao: INC, corredorFrente: 1.1, frenteDe: 8.1, muretaAlt: 1, normal: true, corMureta: '#f0eee8', rodape: [0.25, '#8d8a82'], forro: { larg: 5, cor: '#7d7a72', fundo: '#4b4945' },
      trechos: [...VOLTA(DIV_CIMA, BOCAS_CIMA, { ...liso, paredeDe: 13, parapeito: 1, corFachada: '#dedbd2', corLado: '#cfccc3' }).map(t => ({ ...t, fundoLaje: { esp: 0.9, cor: '#918d83' }, paredeDe: H2 + INC * Math.min(...[0.02, 0.5, 0.98].map(k => FUNDURA(MEIO, t.fora, t.de + (t.ate - t.de) * k))) - 1.1 })),
        { de: A.corteN, ate: SD[0], tipo: 'vazio' },
        ...SD.slice(0, -1).map((a, i) => ({ de: a, ate: SD[i + 1], fora: SOC_FUNDO, h: [H3, 19.6], inclinacao: null, corredorFrente: 4.4, corredor: 0, escadaNaBorda: true, cor: corSocial[i], corEscada: '#a5a199', vomitorios: false, frenteDe: 11.6, corFachada: '#8d8a83', corLado: '#cfccc3', paredeDe: 0, parapeito: 3.4, normal: true })),
        { de: SD[8], ate: A.corteS, tipo: 'vazio' }] }
  ],
  coberturasAnel: [
    { dentro: LAJE_FRENTE, fora: LAJE_FORA, angulos: Array.from({ length: NG + 1 }, (_, i) => LD[0] + (LD[1] - LD[0]) * i / NG), normal: true, h: 22.5, cai: -1, beiral: [2.4, 0.9], cor: '#565450', cor2: '#5e5c57', corNervura: '#3d3b38', larguraNervura: 0.13, corBeiral: '#e4e1d8', corBaixo: '#8b877e',
      trelicas: { angs: VIGAS, esp: 0.9, alt: 0.35, cor: '#c9c6bd' } }],
  fachada: { cor: '#dedbd2', galerias: [
    /* a social por fora: três faixas brancas de guarda-corpo entre os pilares de concreto, o térreo com as portas */
    { de: 225.5, ate: 324, passo: 2, dentro: SOC_FUNDO, fora: entre(SOC_FUNDO, LAJE_FORA, 0.86, 118, 108), pisos: [5.4, 11.2], bordas: [[16.8, 0.4, 1.1]], esp: 0.5, guarda: 1.5, cor: '#efede6', corPiso: '#9b978d', corFundo: '#5b5852', topo: 21, faixas: [[0, 3.4, '#dedbd3', 1.6]], pilares: { n: 26, recuo: -0.35, larg: 1.1, h: 21.4, cor: '#aaa597' } },
    /* as gerais por fora: os pisos da circulação, recuados, debaixo dos pórticos */
    { de: -25, ate: 98, passo: 2, dentro: GAL(0.12), fora: GAL(0.55), pisos: [4.8, 9.4], esp: 0.5, guarda: 1.1, cor: '#dcd9d0', corPiso: '#9b978d', corFundo: '#77736b', topo: 9.6 },
    { de: 101, ate: 207, passo: 2, dentro: entre(MEIO, FUNDO_N, 0.1, 100, 70), fora: entre(MEIO, FUNDO_N, 0.62, 100, 70), pisos: [4.8, 9], esp: 0.5, guarda: 1.1, cor: '#dcd9d0', corPiso: '#9b978d', corFundo: '#77736b', topo: 9.4 }] },
  laminas: PORTICOS,
  telhados: [
    { pontos: GRAMA, y: 0.07, h: 0.02, cor: '#4c9656', cobertura: false },
    /* as passagens de cimento por cima do fosso: a do leste, a do sul, a da esquina do norte com o leste e a do norte */
    { pontos: [[4, 50], [8.4, 50], [8.4, 55], [4, 55]], y: 0.1, h: 0.05, cor: '#b9b2a3', cobertura: false }, { pontos: [[79, -4.6], [86, -4.6], [86, -9.2], [79, -9.2]], y: 0.1, h: 0.05, cor: '#b9b2a3', cobertura: false },
    { pontos: [[-60, 42], [-65, 47.6], [-73, 40.5], [-66, 35]], y: 0.1, h: 0.05, cor: '#c3b6a2', cobertura: false }, { pontos: [[-80, 1], [-87, 1], [-87, -4], [-80, -4]], y: 0.1, h: 0.05, cor: '#b9b2a3', cobertura: false },
    { pontos: [[-57, -43], [-64, -40], [-71, -45], [-62, -52]], y: 0.1, h: 0.05, cor: '#c3b6a2', cobertura: false },
    /* as salas das duas pontas da social, de laje clara */
    { pontos: [[-79, -60.5], [-85.5, -54], [-92, -60.5], [-85, -68]].map(([u, v]) => S(u, v, 8)), y: 0, h: 8, cor: '#d5d3cb', cobertura: false }, { pontos: [[88, -53.5], [92.5, -47.5], [97, -52], [93, -59.5]].map(([u, v]) => S(u, v, 9)), y: 0, h: 9, cor: '#c6c4bc', cobertura: false },
    /* a laje baixa atrás do trecho raso do leste */
    { pontos: [[-16.5, 74.6], [-40, 73.4], [-40, 77.4], [-28, 80.4], [-16.5, 81.4]].map(([u, v]) => S(u, v, 10)), y: 0, h: 10, cor: '#77736c', cobertura: false }
  ],
  blocos: [
    /* os bancos de reserva brancos da social e as cabines */
    { u: 24, v: -49.6, w: 9, d: 2.6, h: 2.3, cor: '#a5373c' }, { u: -24.4, v: -49.6, w: 9, d: 2.6, h: 2.3, cor: '#a5373c' }, { u: 13.5, v: -50, w: 3.4, d: 1.8, h: 2, cor: '#e9e9e6' }, { u: -13.8, v: -50, w: 3.4, d: 1.8, h: 2, cor: '#e9e9e6' },
    /* o escudo de cimento na beira do leste */
    { u: -1.2, v: 48.4, w: 3.8, d: 3.8, h: 0.12, y: 0.1, cor: '#efe9e2' }, { u: -1.2, v: 48.4, w: 2.4, d: 2.4, h: 0.16, y: 0.1, cor: '#b8323b' }, { u: -1.2, v: 48.4, w: 1.2, d: 1.2, h: 0.2, y: 0.1, cor: '#efe9e2' },
    /* a torre da escada em zigue-zague entre as gerais e a social, do lado do canal, e a do norte */
    ...[0, 1, 2, 3].map(k => ({ u: 100 + (k % 2) * 1.6, v: -52.4, w: 6.4, d: 9, h: 1.3, y: 2 + k * 3, cor: '#cfccc3' })), { u: 100.6, v: -52.4, w: 2.6, d: 4, h: 13, cor: '#a29e94' },
    { u: -92, v: -57.6, w: 4, d: 7, h: 9, cor: '#c0bcb1' },
    /* as caixas das entradas da social, de laje cinza, na frente dos pilares (externa 6) */
    ...[242, 268, 292, 305].flatMap(a => { const [u, v] = noAng(LAJE_FORA, a, 0.6), g = a; return [{ u, v, w: 5, d: 8.6, h: 6.2, giro: g, cor: '#e4e1d8' }, { u, v, w: 6, d: 9.6, h: 0.5, y: 6.2, giro: g, cor: '#8a867c' }, { u: u + 2.6 * Math.cos(g * Math.PI / 180), v: v + 2.6 * Math.sin(g * Math.PI / 180), w: 0.1, d: 7, h: 2.6, giro: g, cor: '#4b4a47' }]; }),
    /* as quatro torres de luz, de treliça */
    ...[[86, 80], [-93, 58], [85, -98.5], [-73, -101]].flatMap(([u, v]) => TORRE(u, v, { h: 48, base: 8, topo: 3, painel: [9.5, 8], cores: ['#c9aaa4', '#5c5f63'] })),
    /* os letreiros na testeira da laje da social (externa 6) */
    LETRA('SANTA CRUZ', 271.5, 15, 20.4), LETRA('ESTÁDIO JOSÉ DO REGO MACIEL', 281, 24, 20.4, 1.2),
  ],
  entorno: [
    { tipo: 'ruas', cor: '#7d797b', lista: [[13, [[-230, 78], [-150, 66], [-116, 60], [-92, 74], [-60, 87], [0, 101], [60, 117], [110, 132], [220, 160]]], [9, [[-118, 60], [-112, 20], [-106, -20], [-100, -60], [-92, -120], [-84, -170]]], [10, [[98, 128], [98, 60], [106, 0], [110, -60], [108, -170]]], [9, [[142, 160], [140, 60], [140, -170]]], [9, [[-84, 86], [-90, 170]]]] },
    { tipo: 'agua', u: 124.5, v: 0, w: 9, d: 330 },
    { tipo: 'arvores', pts: [[105, 100, 5], [109, 78, 6.5], [109, 66, 6], [113, 52, 5], [133, 88, 6], [133, 30, 6], [134, 12, 6], [135, -8, 5], [138, -25, 5], [117, -80, 5], [118, -100, 5], [143, -78, 6], [146, 118, 7], [160, 112, 7], [-106, 48, 4.5], [-110, 40, 4], [-100, 56, 4.5], [-113, -48, 7], [-60, -119, 4], [-32, -116, 5], [-26, -115, 5]] },
    { tipo: 'casas', u: -165, v: 0, nu: 6, nv: 8, passo: 13 }, { tipo: 'casas', u: -150, v: -110, nu: 7, nv: 6, passo: 13 }, { tipo: 'casas', u: -30, v: 135, nu: 7, nv: 3, passo: 13 }, { tipo: 'casas', u: -135, v: 118, nu: 6, nv: 5, passo: 13 },
    { tipo: 'predio', u: 68, v: 101, w: 44, d: 22, h: 7, giro: 16, cor: '#4f4c49', cor2: '#6a6762' },
    { tipo: 'rua', de: [-54, -112], ate: [-60, -170], larg: 11, cor: '#605d5b' }, { tipo: 'rua', de: [77, -100], ate: [86, -122], larg: 9, cor: '#605d5b' }, { tipo: 'grama', u: 48, v: -128, w: 44, d: 16 }
  ],
  vista: [14, 26, -92, 6, 6, 40, 52],
  /* o Inferno Coral atrás do gol do sul (o maior pedaço); a Raça Coral no leste; a visitante atrás do gol do norte */
  jogo: { mandante1: [-21, 15], mandante2: [72, 108], mandante3: [112, 148], visitante: [178, 208], tunelMandante: 3, tunelVisitante: 184, fracao: { mandante1: 0.72, mandante2: 0.72, mandante3: 0.7, visitante1: 0.74, visitante2: 0.74, visitante3: 0.74 },
          torcidas: { inferno_coral: 'mandante1', raca_coral: 'mandante2' } }
};

/* MORUMBI (Estádio Cícero Pompeu de Toledo — São Paulo) — refeito em 26/12/2026 pelo satélite de perto (8 px/m, nítido) e pelas cinco fotos da
   lista que o dono trouxe (duas de drone, duas da fachada, uma do alto de trás do gol); a versão anterior era um oval de lados retos com
   quatro pórticos de luz e a fachada lisa. O rumo, 172,8, e o meio do campo conferem com as linhas do gramado. No quadro o LESTE fica em
   cima e o NORTE à esquerda. O alto do estádio aparece no satélite uns 0,12 m pra esquerda por metro de altura.
   · A TIGELA é um ovo, sem um lado reto. O LANCE DE CIMA, de cadeira vermelha, dá a volta inteira, com doze bocas grandes, a escada clara do
     lado de cada uma e as divisas escuras;
   · são TRÊS ANÉIS (o dono, 26/12/2026: "Perceba que o Morumbi tem 3 anéis de arquibancada", com duas fotos): por baixo do de cima, na
     sombra, o DO MEIO, também de cadeira vermelha; na frente dele, no sol, o DE BAIXO, de seis fileiras, com as coberturas claras das
     tribunas atrás dos gols. Pelo recorte da obra que o dono mandou, os três são degraus recuados: o de baixo é fundo e entra por debaixo
     do meio, e a frente do meio passa um pouco da frente do de cima. Entre o de baixo e a pista, o FOSSO de concreto, com as escadinhas brancas por cima;
   · as duas LONAS em painéis rosa e pretos na frente do lance de cima, no meio das laterais;
   · A PISTA de atletismo tem oito raias embaixo e quatro no resto; em volta dela e atrás dos gols, as ONDAS tricolores;
   · OS DOIS PÓRTICOS DE LUZ acompanham a curva das laterais, com 104 m, em pares de colunas redondas, com o telão pendurado embaixo;
   · A FACHADA: a testeira de concreto com o letreiro (atrás do gol da esquerda), o lance em balanço com as costelas, duas galerias que dão a
     volta e o muro de baixo. O letreiro sai sem o nome do patrocinador.
   ESTIMADO: as alturas (da perspectiva da foto de trás do gol); as costas do leste. As torcidas: o mapa de setores do dono. */
import { CURVA, PE, noAng, RAIO, entre, OFFSET, foraDe, pontosDe } from '../medir.mjs';
const RAD = Math.PI / 180, V = '#c5473b', V2 = '#b63d33', CONC = '#c3beb1', CONC2 = '#aaa598', ESC = '#6a675e', CLARO = '#e7e1d3', PASSEIO = '#868c87', ASF = '#555b66', GRAMA = '#5d8a45', BR = '#e9e7df', VM = '#b1423a', PRETO = '#23252a';
/* do quadro do mapa pro da ficha: o meio do campo e a obliquidade (h metros de altura) */
const S = (u, v, h = 0) => [u + 0.1 + 0.12 * h, v - 0.7], SS = (l, h) => l.map(([u, v]) => S(u, v, h));
const P0 = CURVA(SS([[83, 1], [80.4, 14], [73.6, 27], [65.4, 35.6], [55, 40], [40, 40.5], [0, 40.5], [-40, 40.5], [-60, 40.4], [-71, 37.4], [-80, 30.6], [-87, 21], [-91, 9], [-92, -2], [-90, -14], [-84.6, -26], [-76.6, -35], [-66, -41], [-56, -43.1], [-20, -43.3], [20, -43.3], [52, -43.1], [62, -40.4], [70, -35], [76.4, -27.6], [81, -16]]), 83, 41);
const P1 = CURVA(SS([[89.4, 1], [86.8, 15.4], [79.6, 30.4], [69.6, 40.2], [57, 45.6], [40, 46], [0, 46], [-40, 46], [-61, 45.8], [-74, 42.6], [-84.4, 34.6], [-92, 23.6], [-96.4, 10], [-97.4, -2], [-95.6, -16], [-90, -29.4], [-81, -40.4], [-72, -48], [-62, -53], [-20, -53.2], [20, -53.2], [54, -53], [64, -48.4], [73.6, -41], [82, -31], [87.4, -17]]), 89, 50);
const MURO = CURVA(SS([[92.2, 1.9], [90.2, 14.4], [84.8, 26], [76.6, 37.6], [68.6, 46.6], [59, 55], [45, 61.6], [25.4, 66.7], [10, 67.8], [0, 68], [-9, 67.9], [-25, 66], [-48.4, 60.5], [-65.6, 53.4], [-76, 46.8], [-86, 37], [-93, 26], [-97, 14.4], [-98.2, 0], [-97, -14], [-93.6, -28], [-85, -43], [-74, -54], [-58, -62.6], [-40.6, -68], [-17.2, -72], [0, -73], [18.4, -72], [41.8, -68.4], [57.4, -61.8], [70, -52.6], [80.9, -39.4], [88.3, -23.6], [91.4, -14]]), 92, 68);
/* a beira do lance de cima (a uns 8 m do chão) e a borda de fora (a uns 25) */
const BEIRA = CURVA(SS([[101.2, 1.9], [99.6, 14.4], [95.7, 26.9], [88.7, 39.4], [80.9, 49.1], [70, 58.1], [57.4, 65.2], [45, 71], [25, 76.5], [0, 78.8], [-17.2, 78.4], [-36.7, 76.1], [-56.3, 71.4], [-71.9, 65.2], [-83.6, 57.7], [-95.3, 45.6], [-103.9, 33.9], [-109.8, 22.2], [-112.7, 8.1], [-112.9, 0.3], [-111.7, -12.2], [-108.6, -26.3], [-103, -38.8], [-95.3, -50], [-83.6, -61.4], [-71.9, -69.2], [-56.3, -75.5], [-36.7, -80.5], [-5, -83.7], [10.5, -83.3], [30, -80.5], [49.6, -74.7], [62.9, -67.7], [73, -60.6], [82.4, -49.7], [91.8, -38.8], [98, -23.9], [100, -10.6]], 8), 102, 79);
const BORDA = CURVA(SS([[127.7, 1.9], [124.6, 25.3], [116.8, 45.6], [104.3, 65.2], [88.7, 80], [70, 91.7], [49.6, 99.9], [30, 104.6], [0, 106.6], [-13, 106.6], [-32.8, 105.8], [-52.3, 103.4], [-71.9, 98], [-83.6, 92.9], [-95.3, 87], [-110.9, 76.9], [-121, 65.9], [-130.5, 50.3], [-138, 32.3], [-143, 17.5], [-144.1, 5], [-144.5, -6.7], [-142, -23.9], [-135.9, -41.9], [-128, -56.7], [-116.4, -70.8], [-103, -83.3], [-85.9, -95], [-71.9, -99.7], [-52.3, -105.2], [-32.8, -109.8], [-5, -111.4], [18.4, -110.6], [41.8, -106.7], [61.3, -101.3], [80.9, -89.5], [98.8, -73.1], [110.5, -59.8], [120.7, -40.3], [125.4, -23.9], [127.3, -10.6]], 25), 131, 106);
const BAIXO_F = OFFSET(BEIRA, -5.4, 97, 73), BAIXO_B = OFFSET(BEIRA, 8, 110, 87), MEIO_F = OFFSET(BEIRA, -1.3, 101, 78), MEIO_B = OFFSET(BEIRA, 13, 115, 92);
const ab = (u, v, h = 9) => PE(BEIRA, S(u, v, h));
const CADEIRA = { cor: V, cor2: V2, padrao: 'mosaico', mistura: 0.3, normal: true, corredor: 0, corEscada: '#a9a68f', corEspelhoEscada: '#8d8a76', corDegrau: '#8f897d', corLado: CONC, corFachada: CONC, passoFileira: 0.86, celula: 0.6 };
/* AS DIVISAS do lance de cima: [ponto na beira, escada larga (clara) ou divisa fina (escura)] e as bocas (o meio de cada uma) */
const DIV = [[[97.4, 22.5], 2.2], [[75.6, 55.4], 2.2], [[27, 76.2], 2.2], [[-37, 76], 2.2], [[-40, 75.4], 0.5], [[-81.4, 59.4], 2.2], [[-85.4, 56.2], 0.5], [[-91, 50.6], 0.5], [[-108.4, 25.4], 2.2], [[-109.4, -23.4], 2.2], [[-80.8, -63.4], 2.2], [[-71.9, -69.2], 1], [[-37, -80.4], 2.2], [[-6, -83.7], 1.2], [[28, -80.8], 2.2], [[51.6, -74], 1], [[69.6, -63.2], 2.2], [[73.6, -60], 0.5], [[90, -41], 1.4], [[96.8, -28.4], 2.2], [[98.8, -22], 0.5]].map(([p, w]) => [ab(...p), w]).sort((a, b) => a[0] - b[0]);
const BOCAS = [[74.4, 67.6], [104.6, 24.8], [22.4, 87.6], [-34.6, 87], [-87, 67.2], [-120.6, 26.4], [-119.4, -28.4], [-85.2, -70.6], [-34, -90.6], [22.4, -90.8], [74, -70.6], [105, -29.4]].map(([u, v]) => ab(u, v, 14)).map(b => { /* (a boca fica do lado da escada, inteira dentro de um pano) */ let m = null; DIV.forEach(([de], i) => { const ate = i + 1 < DIV.length ? DIV[i + 1][0] : DIV[0][0] + 360; if (ate - de < 6.4) return; for (const x of [b, b + 360]) { const q = Math.max(de + 3.1, Math.min(ate - 3.1, x)), d = Math.abs(q - x); if (!m || d < m.d) m = { d, q }; } }); return m.q % 360; });
const CIMA = DIV.map(([de, w], i) => { let ate = i + 1 < DIV.length ? DIV[i + 1][0] : DIV[0][0] + 360; const bs = BOCAS.map(b => b < de ? b + 360 : b).filter(b => b < ate && b > de);
  return { de, ate, ...CADEIRA, escadaNaBorda: true, larguraEscada: w, ...(w < 0.8 ? { corEscada: '#7c3a33', corEspelhoEscada: '#6b322c' } : {}), vomitorios: bs.length ? { angulos: bs, f: 0.3, larg: 6.4, fundo: 5, cor: '#4a4842', corParapeito: '#b9b4a6' } : false, paredeAtras: true, paredeDe: 22, parapeito: 1.4 }; });
const DE_BAIXO = Array.from({ length: 24 }, (_, i) => ({ de: i * 15, ate: i * 15 + 15, ...CADEIRA, escadaNaBorda: true, larguraEscada: 1, vomitorios: false, passoFileira: 0.95 }));

/* AS ONDAS: cada uma é o asfalto escuro, a faixa branca e a vermelha, lidas no satélite */
const chapa = (pts, cor, y) => ({ pontos: SS(pts), y, h: 0.03, cor, cobertura: false, sombra: false });
const onda = (asf, br, vm) => [chapa(asf, ASF, 0.1), chapa(br, BR, 0.13), chapa(vm, VM, 0.16)];
const ONDAS = [
  ...onda([[-64, 54], [-50, 52], [-36, 56], [-24, 55], [-12, 64], [0, 67.4], [-9, 67.4], [-25, 65.4], [-48, 60], [-60, 55.4]],
    [[-65, 53], [-57, 55], [-50, 58.6], [-44, 58.6], [-38, 57], [-30, 57], [-24, 60], [-17, 65], [-11, 67.2], [0, 67.3], [-5, 66], [-9, 63], [-13, 58], [-17, 54], [-22, 53], [-27, 54], [-32, 56], [-38, 56], [-46, 53], [-55, 52]],
    [[-65, 53], [-58, 50.4], [-50, 50.4], [-43, 53], [-37, 55.5], [-32, 55], [-27, 52], [-22, 51], [-17, 53], [-13, 58], [-9, 63], [-5, 66.5], [0, 67.2], [-9, 66], [-14, 62], [-19, 57], [-24, 55], [-31, 55.4], [-38, 56.5], [-46, 53.6], [-55, 52.6]]),
  ...onda([[2, 67.2], [18, 61], [27, 55], [38, 55], [52, 56], [58, 55], [45, 61], [25, 66]],
    [[2, 67.3], [8, 66.7], [14, 65], [22, 62], [28, 60], [38, 59.5], [45, 57], [52, 56], [44, 56], [38, 54.5], [32, 53.5], [27, 55.5], [23, 60], [18, 61.5], [10, 64]],
    [[4, 67], [8, 62], [11, 57], [16, 53], [25, 50.6], [32, 50.8], [40, 53.5], [47, 55], [52, 55.8], [44, 56], [38, 54.5], [32, 53.5], [27, 55.5], [23, 60], [18, 61.5], [10, 64]]),
  ...onda([[-74, 34], [-80, 29], [-86.6, 19], [-90, 8], [-91, -2], [-89, -14], [-83, -26], [-75, -35], [-79, -20], [-79, 0], [-77, 18]],
    [[-75, 34], [-78, 31], [-81, 27], [-83, 22], [-83.6, 16], [-84, 10], [-86, 6], [-86.5, 2], [-84, -5], [-83.5, -9], [-85.5, -14], [-86, -19], [-84, -25], [-79, -31], [-73.6, -36], [-76, -31], [-80, -26], [-82.5, -21], [-82, -16], [-79, -11], [-79, -6], [-82, 0], [-83, 4], [-81, 9], [-79, 15], [-77.6, 20], [-77, 26]],
    [[-74, 34], [-76.5, 31], [-77, 26], [-77.6, 20], [-79, 15], [-81, 9], [-83, 4], [-82, 0], [-79, -6], [-79, -11], [-82, -16], [-82.5, -21], [-80, -26], [-76, -31], [-72, -36.4], [-77.5, -29], [-79.5, -23], [-79.3, -18], [-77.5, -12], [-77.3, -7], [-79, -2], [-81.5, 3], [-80, 9], [-77, 15], [-74.5, 21], [-74, 27]]),
  ...onda([[-56, -60], [-42, -62], [-25, -62], [-14, -70], [-8, -72], [-17, -71.4], [-40, -67], [-50, -63.4]],
    [[-56, -59.5], [-50, -61.4], [-45, -64], [-41, -66.4], [-38, -66], [-34, -63.8], [-29, -62.8], [-25, -64], [-22, -68], [-18, -71], [-11, -71.4], [-16, -69], [-19, -65], [-23, -61], [-30, -61], [-37, -62], [-42, -61.5], [-50, -60]],
    [[-56, -58.5], [-48, -58], [-42, -59.5], [-36, -60.5], [-31, -57.5], [-25, -56], [-20, -56.5], [-15, -60], [-12, -65], [-8, -69], [-11, -70.4], [-16, -69], [-19, -65], [-23, -61], [-30, -61], [-37, -62], [-42, -61.5], [-50, -60]]),
  ...onda([[-1, -53.6], [10, -53.6], [10, -58.6], [22, -65], [30, -60], [42, -63], [52, -61], [42, -67.6], [18, -71.6], [0, -72.6], [-10, -71.6], [-11, -65], [-1, -58.6]],
    [[58, -58.6], [50, -62], [44, -64], [38, -63.5], [34, -61], [29, -60.4], [26, -63], [23, -67], [18, -70.6], [21, -66], [23, -62], [26, -59], [31, -58.6], [38, -60.5], [45, -61.5], [52, -60.5]],
    [[10, -58.4], [18, -57], [27, -56.5], [34, -58], [42, -59], [52, -58.7], [58, -58.5], [52, -60.5], [45, -61.5], [38, -60.5], [31, -58.6], [26, -59], [23, -62], [21.5, -65]]),
  ...onda([[82, 0], [73, -9], [69, -20], [68, -32], [58, -40], [50, -42.6], [60, -40.6], [70, -34.4], [76, -27], [80.6, -15]],
    [[82.4, 0], [79, -7], [74, -11], [70, -16], [69, -22], [69, -27], [67, -33], [62, -37.5], [55, -41.5], [50, -42.4], [58, -39], [63, -36], [65.4, -30], [66, -24], [66.4, -18], [70, -12], [76, -7]],
    [[82, 0.4], [79, -4], [73, -8], [67, -12], [64, -17], [63.5, -22], [65, -28], [64, -34], [60, -38], [50, -41], [58, -39.6], [63.6, -36], [66.4, -30], [67, -24], [67.4, -18], [70.6, -12.4], [76.4, -7.4]]),
  chapa([[72, 29], [74.4, 28], [76.4, 22], [78.6, 17], [82, 8], [79, 14], [75, 20], [72, 26]], VM, 0.16)
];
/* o caminho claro da esquerda e de baixo, os três túneis e a casinha branca, o escudo na grama */
const CAMPO = [chapa([[-72, 40], [-69.4, 40], [-69.4, -36], [-72, -36]], '#c2b39b', 0.17), chapa([[-72, -34], [-69.4, -34], [-65, -39], [48, -39], [48, -42.6], [-62, -42.6], [-68, -40]], '#c2b39b', 0.17), chapa([[-88, 17], [-72, 17], [-72, 14.6], [-88, 14.6]], '#c2b39b', 0.18), ...[16.4, -4.6, -28].flatMap(v => [chapa([[-69.4, v + 2.6], [-61.6, v + 2.6], [-61.6, v - 2.6], [-69.4, v - 2.6]], '#c2b39b', 0.18), chapa([[-69, v + 1.4], [-62, v + 1.4], [-62, v - 1.4], [-69, v - 1.4]], '#2c3036', 0.2)]),
  chapa([[-3.6, 58], [2.6, 58], [2.6, 55.4], [-0.5, 50.4], [-3.6, 55.4]], '#efece4', 0.12), chapa([[-3.2, 57.7], [2.2, 57.7], [2.2, 56], [-3.2, 56]], PRETO, 0.15), chapa([[-3.2, 55.6], [-0.9, 55.6], [-0.9, 51.6]], VM, 0.15), chapa([[2.2, 55.6], [-0.1, 55.6], [-0.1, 51.6]], PRETO, 0.15)];
const RAIAS = [1, 2, 3, 4, 5].map(i => { const f = i / 5.2, c = entre(P0, P1, f, 86, 46), e = entre(P0, P1, f + 0.022, 86, 46); return { pontos: pontosDe(e, 2), furo: pontosDe(c, 2), y: 0.1, h: 0.02, cor: '#ecd9d2', cobertura: false, sombra: false }; });

/* AS COBERTURAS das tribunas do lance de baixo: um pano claro entre dois ângulos */
const TRIBUNA = (a, b, cor = '#ddd2bd', d0 = -7.6, d1 = 1.2, y = 7.6) => { const n = Math.max(2, Math.round((b - a) / 3)), t = Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); return { pontos: [...t.map(x => foraDe(BEIRA, x, d1)), ...t.slice().reverse().map(x => foraDe(BEIRA, x, d0))], y, h: 0.3, cor, cobertura: true }; };
const LONA = (a, b) => { const p = (x0, x1, d0, d1) => { const t = [0, 1, 2, 3].map(i => x0 + (x1 - x0) * i / 3); return [...t.map(x => foraDe(BEIRA, x, d1)), ...t.slice().reverse().map(x => foraDe(BEIRA, x, d0))]; }, L = [3, 2, 3, 2, 3, 2, 3], tot = 18; let x = 0;
  return [...L.map((w, i) => { const x0 = a + (b - a) * x / tot; x += w; return { pontos: p(x0, a + (b - a) * x / tot, 0.4, 6.6), y: 14, h: 0.25, cor: i % 2 ? '#2b2b31' : '#dd7f92', cobertura: true, inclina: { de: foraDe(BEIRA, (a + b) / 2, 0), ate: foraDe(BEIRA, (a + b) / 2, 7), dh: 1 } }; }), { pontos: p(a, b, -1.6, 0.6), y: 12.6, h: 0.7, cor: '#dcd8cc', cobertura: true }]; };

/* OS PÓRTICOS DE LUZ: a treliça que acompanha a borda, em pares de colunas redondas, com o telão embaixo */
const PORTICO = (us, s) => { const pts = us.map(u => { const a = PE(BORDA, S(u, s * 109, 25)); return foraDe(BORDA, a, 1.4); }), out = [];
  for (let i = 0; i < pts.length - 1; i++) { const [p, q] = [pts[i], pts[i + 1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), g = Math.atan2(q[1] - p[1], q[0] - p[0]), n = [-Math.sin(g), Math.cos(g)], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], pt = i === 0 || i === pts.length - 2 ? 1.4 : 2.6;
    for (const z of [-1.9, 1.9]) out.push({ u: m[0] + n[0] * z, v: m[1] + n[1] * z, w: 0.2, d: L, h: pt, y: 45.4 - (pt - 2.6), giro: g / RAD + 90, xis: { n: 1, colunas: 4, esp: 0.2 }, cor: '#c9ccca' });
    for (const y of [45.4, 48]) out.push({ u: m[0], v: m[1], w: L, d: 4, h: 0.12, y: y - (y < 46 ? pt - 2.6 : 0), giro: g / RAD, cor: '#b9bdbb' });
    for (let k = 0; k < 5; k++) for (const j of [0, 1]) { const t = (k + 0.5) / 5 - 0.5; out.push({ u: m[0] + Math.cos(g) * L * t - s * 0 + n[0] * -s * 2.1, v: m[1] + Math.sin(g) * L * t + n[1] * -s * 2.1, w: 1.1, d: 0.4, h: 0.8, y: 45.8 + j * 1.2, giro: g / RAD, cor: '#eceadf' }); } }
  return out; };
const PES = (u, s) => { const a = PE(BORDA, S(u, s * 109, 25)); return [-2.4, 2.4].map(t => { const p = foraDe(BORDA, a + t * 0.55, 1.6); return [{ u: p[0], v: p[1], w: 1.7, d: 1.7, h: 40.6, redondo: true, cor: '#cfcabd' }, { u: p[0], v: p[1], w: 2.9, d: 2.9, h: 1.4, y: 40.6, redondo: true, cor: '#b9b4a7' }, ...[-1, 1].map(k => ({ u: p[0] + k * 0.7, v: p[1], w: 0.3, d: 0.3, h: 4, y: 42, cor: '#8f9492' }))]; }).flat(); };
const TELAO = (u, s) => { const a = PE(BORDA, S(u, s * 109, 25)), p = foraDe(BORDA, a, -0.6), g = Math.atan2(p[1], p[0]) / RAD; return [{ u: p[0], v: p[1], w: 1.6, d: 24, h: 11.4, y: 25.6, giro: 90 * s, cor: '#17181b' }, { u: p[0], v: p[1], w: 1.7, d: 24, h: 0.9, y: 36.2, giro: 90 * s, cor: '#b1423a' }]; };

/* A FACHADA: as costelas do balanço, a testeira com o letreiro e as duas galerias */
const FUNDO_G = OFFSET(BORDA, -13, 118, 93), GAL = OFFSET(BORDA, 1.4, 132, 108), GAL2 = OFFSET(BORDA, 3.4, 134, 110);
const COSTELAS = Array.from({ length: 72 }, (_, i) => i * 5 + 1).map(a => ({ de: foraDe(BORDA, a, -13), ate: foraDe(BORDA, a, 0), esp: 0.8, cor: '#a39e91', perfil: [[-1, 0], [1.4, 0], [1.4, 11], [12.7, 21.2], [12.7, 22.4], [1, 15], [-1, 14]] }));
/* os quatro pilares grandes que cortam as galerias até a testeira */
const PILARZAO = [146, 206, 326, 34].map(a => ({ de: foraDe(BORDA, a, -2), ate: foraDe(BORDA, a, 3), esp: 3, cor: '#aca799', perfil: [[-1, 0], [5.4, 0], [3.4, 26], [0, 26]] }));
const LETRA = (a, d, h, y, texto, cor = '#1f2126') => { const p = foraDe(BORDA, a, 0.5), q = foraDe(BORDA, a, 2); return { u: p[0], v: p[1], w: 0.2, d, h, y, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, cor: CONC, texto, textoFace: true, corTexto: cor, textoAltura: 0.86, textoLargura: 0.96 }; };
const escudo = (a, k) => { const p = foraDe(BORDA, a, 0.6), q = foraDe(BORDA, a + 1, 0.6), L = Math.hypot(q[0] - p[0], q[1] - p[1]), ate = [p[0] + (q[0] - p[0]) / L, p[1] + (q[1] - p[1]) / L], f = (pts, cor, e) => ({ de: p, ate, esp: e, cor, perfil: pts.map(([x, y]) => [x * k, 23.7 + y * k]) });
  return [f([[-1.3, 1.1], [1.3, 1.1], [1.3, 0.1], [0, -1.7], [-1.3, 0.1]], '#f1efe8', 0.3), f([[-1.12, 0.95], [1.12, 0.95], [1.12, 0.35], [-1.12, 0.35]], PRETO, 0.4), f([[-1.12, 0.15], [-0.15, 0.15], [-0.15, -1.2]], VM, 0.4), f([[1.12, 0.15], [0.15, 0.15], [0.15, -1.2]], PRETO, 0.4)]; };
const plano = (pts, cor, y = 0.05) => ({ pontos: SS(pts), y, h: 0.05, cor, cobertura: false });

export default {
  id: 'estadio-morumbi', nome: 'Morumbi', clubes: ['sao-paulo'], norte: 172.8, cadeiras: 'baixo', vazado: 0.3, folga: 16,
  chao: { cor: '#8d8a82' },
  campo: { corMargem: '#4f8a4b', corFosso: GRAMA, pista: { dentro: P0, fora: P1, cor: '#b9564a', raias: 0 } },
  corMureta: CONC, corPiso: PASSEIO, alambrado: false, muro: { cor: CONC },
  aneis: [
    { dentro: P1, fora: MURO, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: GRAMA, semParede: true }] },
    /* o fosso, o anel de baixo e o do meio, na sombra do de cima */
    { dentro: MURO, fora: BAIXO_F, h: [0.2, 0.2], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: PASSEIO, semParede: true }] },
    { dentro: BAIXO_F, fora: BAIXO_B, h: [2.2, 7.6], corredorFrente: 0.3, muretaAlt: 0.5, corMureta: '#3b3d40', trechos: DE_BAIXO },
    { dentro: MEIO_F, fora: MEIO_B, h: [6.6, 12.4], corredorFrente: 0.6, frenteDe: 5.7, muretaAlt: 0.5, corMureta: '#4a4b4c', fundoLaje: { esp: 0.8, cor: '#6b675f' }, trechos: DE_BAIXO.map(t => ({ ...t, paredeAtras: true, parapeito: 2, corFachada: '#5f5b53' })) },
    /* o lance de cima */
    { dentro: BEIRA, fora: BORDA, h: [10.6, 25], corredorFrente: 1, frenteDe: 9.4, muretaAlt: 0.9, corMureta: CONC, fundoLaje: { esp: 1, cor: '#8f8a7e' }, trechos: CIMA }
  ],
  fachada: { cor: CONC, galerias: [{ passo: 2, dentro: FUNDO_G, fora: GAL2, pisos: [[6.6, 1, 1.4]], cor: CONC, corPiso: '#a49f92', corFundo: '#57534b', topo: 13.4, faixas: [[0, 5.8, '#98927f', 0.4], [2.6, 3.8, '#6d695e', 0.3]] }, { passo: 2, dentro: FUNDO_G, fora: GAL, pisos: [[12.4, 1.2, 1.6]], cor: CONC, corPiso: '#a49f92' }] },
  laminas: [...COSTELAS, ...PILARZAO, ...escudo(177, 1), ...escudo(197.6, 1)],
  telhados: [...RAIAS, ...ONDAS, ...CAMPO,
    /* as retas da pista que passam da curva e a caixa de areia */
    plano([[-72, 46.4], [64, 46.4], [64, 41], [52, 41], [-56, 41], [-72, 41]], '#b9564a', 0.02), plano([[-72, -43.4], [-56, -43.4], [52, -43.4], [64, -43.4], [64, -53.2], [-72, -53.2]], '#b9564a', 0.02), plano([[56.6, -50], [64, -50], [64, -53.6], [56.6, -53.6]], '#d8bd98', 0.12), ...Array.from({ length: 7 }, (_, i) => plano([[-70, -44.7 - i * 1.22], [56, -44.7 - i * 1.22], [56, -44.82 - i * 1.22], [-70, -44.82 - i * 1.22]], '#ecd9d2', 0.1)),
    /* as tribunas cobertas: o fundo da direita, o canto, o fundo da esquerda */
    ...[[ab(57.4, 65.2), ab(66, 60.6)], [ab(67.6, 59.6), ab(86, 43)], [ab(97.4, 21.4) - 0, ab(94.6, 29)], [ab(100.6, -7) - 360, ab(100, 12)], [ab(79, -53.6), ab(97.4, -25.6)], [ab(-74, 64), ab(-83, 58.2)], [ab(-112.4, 14), ab(-111.7, -12.4)], [ab(-95, -50.4), ab(-84, -61)]].map(([a, b]) => TRIBUNA(Math.min(a, b), Math.max(a, b))),
    ...LONA(ab(24, 76.8), ab(-36, 76.2)), ...LONA(ab(-36.4, -80.5), ab(24.6, -81.4)),
    /* em volta: o pátio de cima da rampa e as salas de baixo, o ginásio do clube, as tendas */
    { pontos: SS([[10.4, -114], [10.4, -128], [50, -128], [62, -121], [83, -112], [82, -96], [60, -106], [36, -111.6]]), y: 0, h: 5, cor: '#aba697', cobertura: false }, { pontos: SS([[-62, -106], [10, -113.6], [10, -140], [-62, -140]]), y: 0, h: 2.4, cor: '#cfc6b0', cobertura: false }, { pontos: SS([[-24.6, -116.4], [2, -117.6], [2, -121.4], [-24.6, -120.4]]), y: 2.4, h: 2.8, cor: '#b9bdb9', cobertura: false },
    { pontos: SS([[100, -97], [126, -75], [150, -88], [150, -124], [100, -124]]), y: 0, h: 11, cor: '#cdbf9f', cobertura: false }, ...[-93, -105.6, -117.6].map(v => ({ pontos: SS([[104 + (v > -100 ? 5 : 0), v + 1.8], [148, v + 1.8], [148, v - 1.8], [104 + (v > -100 ? 5 : 0), v - 1.8]]), y: 11, h: 0.8, cor: '#55595b', cobertura: false })), { pontos: SS([[-88, -112], [-80, -107], [-73, -112], [-75, -120], [-82, -121]]), y: 4, h: 0.8, cor: '#ede2cb', cobertura: false }],
  blocos: [
    ...[1, -1].flatMap(s => [...PORTICO([-62, -52, -42, -32, -22, -12, -2, 8, 18, 28, 42], s), ...PES(-47, s), ...PES(24, s), ...TELAO(-12, s)]),
    /* a testeira: o letreiro atrás do gol da esquerda */
    LETRA(187.6, 40, 2.4, 22.8, 'MORUMBI'), LETRA(187.6, 40, 1, 21.4, 'ESTÁDIO CÍCERO POMPEU DE TOLEDO'),
    /* as vigas claras que saem da beira do lance de cima e os postes baixos da borda */
    ...Array.from({ length: 60 }, (_, i) => i * 6 + 2).filter(a => Math.abs(Math.sin(a * RAD)) < 0.94).map(a => { const p = foraDe(BEIRA, a, -2.6); return { u: p[0], v: p[1], w: 5.2, d: 0.16, h: 0.16, y: 10.2, giro: 0, cor: '#dcd8cc', cobertura: true }; }).map((b, i, l) => { const a = Math.atan2(b.v, b.u) / RAD, q = foraDe(BEIRA, a, 1), r = foraDe(BEIRA, a, 0); return { ...b, giro: Math.atan2(q[1] - r[1], q[0] - r[0]) / RAD }; }),
    ...Array.from({ length: 40 }, (_, i) => foraDe(BORDA, i * 9 + 4, -0.4)).map(([u, v]) => ({ u, v, w: 0.5, d: 0.5, h: 1.3, y: 25.6, cor: '#e2dfd5' })),
    /* a casinha branca dos vestiários, os bancos de reserva, as passarelas do fosso */
    { u: S(-65.4, 0)[0], v: S(0, -10)[1], w: 8, d: 8, h: 2.8, cor: '#e6e6e2' }, ...[[-18, 15.6], [-3.4, 5], [8, 5], [25, 15.6]].flatMap(([u, w]) => [{ u, v: -41.6, w, d: 2, h: 0.2, y: 1.7, cor: '#c94a40' }, { u, v: -42.6, w, d: 0.2, h: 1.7, cor: '#c94a40' }]),
    ...[[-25.4, 68.8], [23, 68.4], [63, 53.6], [-57.6, 61.6], [-55.6, -65.6], [-15.4, -74], [17.2, -74], [62, -59.4], [92, -0.6], [93, -12]].map(([u0, v0]) => { const [u, v] = S(u0, v0), a = Math.atan2(v, u) / RAD, q = foraDe(MURO, a, 1), r = foraDe(MURO, a, 0); const g = Math.atan2(q[1] - r[1], q[0] - r[0]), em = d => [u + Math.cos(g) * d, v + Math.sin(g) * d], [x0, y0] = em(-2), [x1, y1] = em(2.6); return [{ u: x0, v: y0, w: 4, d: 2.4, h: 0.3, y: 0.2, sobe: 1.9, giro: g / RAD, cor: '#e2e4e0' }, { u: x1, v: y1, w: 5.4, d: 2.4, h: 0.3, y: 2.1, giro: g / RAD, cor: '#e2e4e0' }, ...[-1.1, 1.1].map(z => ({ u: x1 - Math.sin(g) * z, v: y1 + Math.cos(g) * z, w: 5.4, d: 0.08, h: 0.9, y: 2.4, giro: g / RAD, cor: '#cfd3cf' }))]; }).flat(),
    ...[[-1, 64], [-37, -57], [39, -55.6]].map(([u, v]) => ({ u: S(u, v)[0], v: S(u, v)[1], w: 4, d: 4, h: 1.2, redondo: true, cor: '#3f6b34' }))
  ],
  /* do alto de trás do gol da esquerda (como a interna 3) */
  vista: [-124, 22, 0, 20, 2, 0, 74],
  entorno: [
    { tipo: 'ruas', cor: '#77777b', lista: [[22, [[-190, 72], [-120, 98], [-40, 119], [40, 130], [120, 140], [190, 134]]], [20, [[-190, 10], [-156, -28], [-130, -72], [-100, -108], [-66, -150], [-40, -190]]]] },
    { tipo: 'piso', pts: [[84, 128], [128, 136], [160, 112], [176, 80], [150, 62], [118, 70], [96, 92], [70, 106]], padrao: 'liso', cor: '#a19688' }, { tipo: 'estacionamento', u: 128, v: 98, w: 60, d: 34, cheio: 0.85, cor: '#a19688' }, { tipo: 'piso', pts: [[-154, 78], [-118, 96], [-100, 88], [-132, 58], [-150, 20], [-158, 30]], padrao: 'liso', cor: '#9aa0a0' },
    { tipo: 'piscina', u: 168, v: -4, w: 26, d: 18 }, { tipo: 'piscina', u: 172, v: -52, w: 30, d: 26 }, { tipo: 'predio', u: 160, v: 60, w: 26, d: 14, h: 7, cor: '#e9e7e0', cor2: '#dcd9d1' },
    { tipo: 'arvores', pts: [[142, 30, 8], [140, 12, 7], [138, -52, 8], [146, -66, 9], [110, -84, 9], [122, -92, 7], [20, 118, 8], [42, 118, 8], [64, 118, 9], [150, 130, 10], [-134, 108, 9], [-144, 92, 8], [-138, -108, 10], [-122, -122, 9], [-108, -92, 8], [-70, -128, 9], [-150, -70, 8], [158, 100, 9]] },
    { tipo: 'casas', u: -60, v: 146, nu: 8, nv: 2, passo: 15 }, { tipo: 'casas', u: -180, v: -70, nu: 3, nv: 5, passo: 15 }
  ],
  /* AS TORCIDAS pelo mapa de setores que o dono mandou (26/12/2026), com o letreiro (o portão 1) à esquerda do quadro: a 1ª da casa na
     LARANJA, atrás do gol da direita; a 2ª e a 3ª na AZUL, em cima; a visitante no setor dela, a ponta da vermelha encostada na laranja */
  jogo: { mandante1: [2, 44], mandante2: [62, 98], mandante3: [104, 138], visitante: [323, 347], tunelMandante: 20, tunelVisitante: 335, folgaPM: 4 }
};

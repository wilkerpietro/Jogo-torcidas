/* BATISTÃO (Estádio Estadual Lourival Baptista, Confiança e Sergipe, Aracaju) — pelas três fotos que o dono mandou (16/11/2026: "segue as imagens
   do batistão"; duas aéreas e uma de dentro) e, em 26/12/2026, medido ponto a ponto no satélite de perto (8 px/m). O alto aparece no satélite
   0,42 m pra cima por metro de altura; está descontado. O rumo é 179,8. No quadro o SUL fica à direita, o NORTE à esquerda, o LESTE em cima e o
   OESTE (a lateral das cadeiras brancas) embaixo.
   Um oval inteiro de um lance só, com a grama também oval e a pista estreita de concreto ao pé da mureta:
   · a metade do NORTE vermelha (o lado do Sergipe) e a do SUL azul (o do Confiança); a lateral do OESTE branca, debaixo da cobertura;
   · as DUAS COBERTURAS de cascas brancas em gomos estreitos, 34 no leste e 20 no oeste, onde a ponta do sul é de lona, em cinco abóbadas lisas;
   · as escadas claras e as bocas, uma a uma; no canto do sudeste, o túnel largo que corta o lance até o gramado;
   · por fora o muro amarelo; seis torres de luz, três de cada lado; ao lado, o ginásio redondo, as piscinas e o canal.
   ESTIMADO: as alturas, o que há debaixo das coberturas (o satélite só mostra a sombra) e onde o vermelho e o azul se encontram.
   AS TORCIDAS (escolha minha, pelas cores): a do Confiança atrás do gol do sul, a do Sergipe atrás do gol do norte, a visitante no leste. */
import { MURO, PORTICO, RIPAS } from '../fachada.mjs';
import { CURVA, PE, OFFSET, foraDe, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, K = 0.42, VERM = '#a8283c', VERM2 = '#b8485a', AZUL = '#2c4f9e', AZUL2 = '#4566ad', BRANCA = '#dcdfe5', BRANCA2 = '#ccd1da', AMARELO = '#e3b92f', CLARO = '#d9d6cb', CONC = '#b5b0a5';
const desce = (l, h) => l.map(([u, v]) => [u, v - K * h]);
const GRAMA = { a: 82.6, b: 57.6, forma: 'elipse' };
const PE1 = CURVA(desce([[88.4, 1], [87, 12.5], [83, 24.5], [76.6, 35], [68, 43.8], [58, 50], [46.4, 56], [35, 59.6], [18, 62.4], [0, 63.2], [-18, 62.6], [-36, 60], [-48.6, 56.2], [-59.6, 50.8], [-69.6, 43.8], [-78, 34.8], [-83.8, 24.2], [-87.2, 12.6], [-88.7, 0.4], [-87.2, -11.8], [-83.8, -23.4], [-77.6, -34.2], [-69.2, -43.2], [-59.6, -50.2], [-48, -55.6], [-30, -60.6], [0, -63.4], [30, -60.4], [46.4, -55.4], [58, -50.2], [68.2, -43.2], [77, -34.6], [83.6, -23.6], [87.2, -12]], 1.8), 88, 62);
const PE0 = OFFSET(PE1, -2.6, 85.6, 60);
const FIM = CURVA(desce([[104, -2], [103.5, 9], [100.5, 23], [95, 37], [88, 48], [78, 58], [68, 65.5], [58, 71.4], [47, 76], [24, 82.6], [0, 84.4], [-24, 82.6], [-49, 76], [-60, 71], [-70, 65], [-80, 56.6], [-90, 45.6], [-97, 33], [-101.6, 20], [-103.4, 5], [-103, -8], [-100.6, -20], [-95, -32], [-87, -43.6], [-77, -53], [-66, -60], [-55, -65], [-47, -68.4], [-24, -75.4], [0, -78], [24, -75.6], [47, -69], [60, -63.4], [72, -57], [82, -49], [91, -38], [98, -26], [102, -15]], 10.6), 104, 80);
const ap = (u, v, h = 1.8) => PE(PE1, [u, v - K * h]), volta = a => a > 340 ? a - 360 : a;
/* as bocas, a um terço da subida, e o túnel do sudeste, que sai do gramado */
const BOCAS = [[66.4, 51], [84, 31.6], [92, 6], [89.6, -20], [75.6, -42.4], [52.4, -57], [-66, 53], [-84, 34], [-92.6, 9.6], [-91.6, -16.6], [-78, -39], [-57, -54.6], [-41.6, 63.6], [-13.4, 68], [14, 68], [42, 62.6]].map(([u, v]) => volta(PE(PE1, [u, v - K * 4])));
const BASE = { normal: true, dentro: PE0, fora: FIM, h: [1.8, 10.6], fileiras: 18, corredor: 0, escadaNaBorda: true, larguraEscada: 1.5, corEscada: CLARO, corEspelhoEscada: '#b9b5a9', corredorFrente: 2.4, muretaAlt: 0.9, corMureta: '#e9e7de', corLado: CONC, celula: 0.7, pisoPintado: true, padrao: 'mosaico', mistura: 0.35, paredeAtras: true, parapeito: 1.3, corFachada: AMARELO, vomitorios: { angulos: BOCAS, f: 0.2, larg: 3, fundo: 3.4, cor: '#3a3320', corParapeito: '#d9c68a' } };
const V = { ...BASE, cor: VERM, cor2: VERM2 }, Z = { ...BASE, cor: AZUL, cor2: AZUL2 }, B = { ...BASE, cor: BRANCA, cor2: BRANCA2, vomitorios: false }, TUNEL = { ...Z, vomitorios: { angulos: [ap(72.6, 39.6)], f: 0, larg: 5, fundo: 9, cor: '#8f8a7e', corParapeito: CONC } };
const DIV = [[[88.4, 1], Z], [[86.8, 12.8], Z], [[82.8, 24.8], Z], [[76.4, 35.2], TUNEL], [[67.6, 44], Z], [[56.6, 50.6], Z], [[46, 56.2], Z], [[30.6, 60.6], Z], [[15.4, 62.6], Z], [[-1, 63.2], V], [[-17, 62.6], V], [[-33, 60.6], V], [[-48.6, 56.2], V], [[-59.6, 50.8], V], [[-69.6, 43.8], V], [[-78, 34.8], V], [[-83.8, 24.2], V], [[-87.2, 12.6], V], [[-88.7, 0.4], V], [[-87.2, -11.8], V], [[-83.8, -23.4], V], [[-77.6, -34.2], V], [[-69.2, -43.2], V], [[-59.6, -50.2], V], [[-48, -55.6], B], [[-32, -60.2], B], [[-16, -62.8], B], [[0, -63.4], B], [[16, -62.8], B], [[31.4, -60], B], [[46.4, -55.4], Z], [[58, -50.2], Z], [[68.2, -43.2], Z], [[77, -34.6], Z], [[83.6, -23.6], Z], [[87.2, -12], Z]].map(([p, t]) => ({ a: volta(ap(...p)), t })).sort((a, b) => a.a - b.a);
const LANCE = DIV.map((d, i) => ({ ...d.t, de: d.a, ate: i + 1 < DIV.length ? DIV[i + 1].a : DIV[0].a + 360 }));
/* AS CASCAS: `leque(centro, raios, g0, g1, gomos, h, flecha)`: cada gomo é uma abóbada estreita, com as telhas translúcidas em fileira */
const leque = (cv, s, [r0, r1], g0, g1, n, h, flecha, cor, passos) => { const P = (g, r, y) => [Math.sin(g * RAD) * r, cv + s * Math.cos(g * RAD) * r, y], m = passos || 4; return [0, -0.18].map(d => ({ cobertura: true, cor: d ? '#a9a79d' : cor, malha: Array.from({ length: n * m + 1 }, (_, i) => Array.from({ length: 8 }, (_, j) => { const f = j / 7; return P(g0 + (g1 - g0) * i / (n * m), r0 + (r1 - r0) * f, h + 1.6 * (1 - f) + flecha * Math.abs(Math.sin(Math.PI * i / m)) + d); })) })); };
const CASCA = (i, j) => i % 4 === 0 || i % 4 === 3 ? '#cfccc0' : j % 2 ? '#e3e0d4' : '#f7f6f1';
const COBERTAS = [...leque(-66, 1, [135.6, 149], -19, 19, 34, 13.4, 0.75, CASCA), ...leque(75, -1, [144.4, 160.4], -18.2, 6.2, 21, 13.4, 0.75, CASCA), ...leque(75, -1, [143.6, 161.6], 6.4, 17.6, 5, 14.6, 0.9, (i, j) => i % 6 === 0 ? '#e0e2de' : '#f7f8f5', 6)];
const viga = (cv, s, g, r0, L) => { const a = [Math.sin(g * RAD) * r0, cv + s * Math.cos(g * RAD) * r0], b = [Math.sin(g * RAD) * (r0 + 1), cv + s * Math.cos(g * RAD) * (r0 + 1)]; return { de: a, ate: b, esp: 0.35, cor: '#d9d9d3', cobertura: true, perfil: [[0.4, 14.4], [L - 4.6, 12.2], [L - 4.6, 8.6], [L - 3.8, 8.6], [L - 3.8, 13], [L, 13.1], [L, 13.5], [0.4, 14.8]] }; };
const VIGAS = [...Array.from({ length: 11 }, (_, i) => viga(-66, 1, -18.4 + i * 3.68, 135.6, 13)), ...Array.from({ length: 11 }, (_, i) => viga(75, -1, -17.8 + i * 3.5, 144.4, 15.6))];
const arco = (c, a0, a1, passo, d, f) => { const n = Math.max(1, Math.round((a1 - a0) / passo)); return Array.from({ length: n }, (_, i) => { const p = foraDe(c, a0 + (a1 - a0) * i / n, d), q = foraDe(c, a0 + (a1 - a0) * (i + 1) / n, d); return f({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.08, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }, i); }).flat(); };
const banco = u => [{ u, v: -49.8, w: 13, d: 2, h: 0.2, y: 2, cor: '#eef0f2' }, { u, v: -50.7, w: 13, d: 0.15, h: 2, cor: '#d9dde2' }, { u, v: -50, w: 12, d: 0.6, h: 0.8, cor: '#5b6a85' }];
/* o ginásio redondo: a cobertura em cone baixo, de anéis, com as costelas que passam da beira */
const GU = 143, GV = 61, GINASIO = [{ cor: (i, j) => i % 5 === 0 ? '#8f8d86' : j % 2 ? '#6b6a66' : '#757470', malha: Array.from({ length: 61 }, (_, i) => [2, 12, 22, 31, 36].map((r, j) => [GU + Math.cos(i * 6 * RAD) * r, GV + Math.sin(i * 6 * RAD) * r, 17 - j * 1.6])) }];

export default {
  id: 'estadio-batistao', nome: 'Batistão', clubes: ['confianca', 'sergipe'], norte: 179.8, vazado: 0.3, folga: 24,
  chao: { cor: '#8b877e' }, campo: { corMargem: '#4f8a52' }, corMureta: '#e9e7de', corPiso: '#c9c5b8', alambrado: { h: 1.6, cor: '#d9dcdf', corTela: '#d9dcdf', opacidade: 0.12, corBase: '#d9d5c9', limiar: 1 }, muro: { cor: '#e3e0d5' },
  aneis: [
    { dentro: GRAMA, fora: PE0, h: [0.12, 0.12], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#c9c5b8' }] },
    { dentro: PE0, fora: FIM, h: [1.8, 10.6], trechos: LANCE }
  ],
  fachada: { cor: '#a87c1c' },
  lonas: [...COBERTAS, ...GINASIO, RIPAS(FIM, 0, 360, { d: 0.3, y: 0, h: 11.8, n: 24, cores: ['#e6b02c', '#c08f1e'] })], laminas: VIGAS,
  blocos: [
    /* A RUA (fotos da rua, 2019 a 2024): o estádio é todo embrulhado em ripas amarelas deitadas, acima do muro creme de painéis; na frente do oeste e no canto do sul,
       os portais de concreto claro com a bilheteria; a torre de ripas da escada */
    ...MURO([[-98, 94], [104, 94]], 3.6, [[0.4, '#cfc6a8'], [3.6, '#e9e1c6']], { pilar: [6, '#d8cfb0'], portoes: [[-30, 94, 6, '#8f9aa0', 3]] }),
    ...MURO([[-48, -97.6], [-13, -97.6]], 3.4, [[3.4, '#ece8dd']], { pilar: [7, '#dcd6c6'] }), ...MURO([[13, -97.6], [62, -97.6], [80, -80]], 3.4, [[3.4, '#ece8dd']], { pilar: [7, '#dcd6c6'] }),
    ...PORTICO(0, -97.6, 0, { larg: 26, h: 8.4, cor: '#cdb88a' }), ...PORTICO(90, -69, 47, { larg: 28, h: 9, cor: '#cdb88a', porta: '#e8e4d6' }), { u: 30, v: -76, w: 5.4, d: 4, h: 15.4, cor: '#d9a528' },
    /* o tapete verde, os bancos de reserva e a mesa do meio; a casinha branca do leste */
    { u: -2, v: -51, w: 50, d: 13, h: 0.05, y: 0.1, cor: '#7f9a8a' }, ...banco(-12), ...banco(12), { u: 0, v: -49.6, w: 2.4, d: 1.6, h: 2, cor: '#eef0f2' }, { u: 3.6, v: 58.6, w: 2.2, d: 4, h: 2.6, cor: '#f1f1ee' }, { u: 33.4, v: -57.8, w: 14, d: 2.6, h: 2.4, cor: '#e3e4e4' },
    /* o prédio das cabines atrás do oeste e a rampa clara do sudoeste */
    { u: 19, v: -84, w: 7, d: 9, h: 14, cor: '#8f8a72' }, { u: 71.6, v: -75.6, w: 30, d: 3, h: 4.6, giro: 15.4, cor: '#d5cdb4' }, { u: 71.6, v: -75.6, w: 30, d: 0.3, h: 0.9, y: 4.6, giro: 15.4, cor: '#eae5d4' },
    ...Array.from({ length: 20 }, (_, i) => ({ u: GU + Math.cos(i * 18 * RAD) * 36, v: GV + Math.sin(i * 18 * RAD) * 36, w: 4.4, d: 0.8, h: 11.4, giro: i * 18, cor: '#8f8c84' })), { u: GU, v: GV, w: 66, d: 66, h: 9.6, redondo: true, cor: '#a9a498' }, { u: GU, v: GV, w: 7, d: 7, h: 18.4, redondo: true, cor: '#8d8b84' },
    ...[[-47, 88], [-3, 90], [41, 90], [-38, -92], [4, -94], [46.6, -94]].flatMap(([u, v]) => TORRE(u, v, { h: 40, base: 1.8, topo: 1.5, painel: [6, 5], cores: ['#b5b2a9', '#c3c0b8'] }))
  ],
  /* a câmera da foto de dentro do dono: do alto do fundo do sul, no azul, olhando o fundo vermelho */
  vista: [100, 15, 4, -40, 2, 0],
  entorno: [
    { tipo: 'ruas', cor: '#66645f', lista: [[13, [[-220, 104], [220, 103]]], [13, [[-220, -126], [220, -126]]], [9, [[96, -130], [97, -96], [108, -58], [128, -28], [160, -6], [220, 10]]], [9, [[122, -130], [122, -90], [132, -58], [152, -34], [190, -18]]]] },
    { tipo: 'piso', pts: [[105, -126], [114, -126], [116, -82], [126, -54], [146, -28], [190, -8], [190, -16], [152, -40], [134, -64], [124, -92], [112, -86], [106, -100]], padrao: 'liso', cor: '#4a5652' },
    { tipo: 'piscina', u: -115, v: 77, w: 52, d: 25 }, { tipo: 'piscina', u: -155, v: 76, w: 17, d: 14 }, { tipo: 'predio', u: -131, v: 58, w: 66, d: 13, h: 7, cor: '#eef0f0', cor2: '#d9dbdb' }, { tipo: 'predio', u: -134, v: 33, w: 52, d: 27, h: 7, cor: '#5b5c5e', cor2: '#c9c4b8' }, { tipo: 'predio', u: -104.6, v: -26, w: 9, d: 30, h: 7, cor: '#b5b0a6', cor2: '#eceae4' }, { tipo: 'predio', u: -86, v: -78, w: 33, d: 26, h: 9, cor: '#a19c92', cor2: '#c9c4b8' },
    { tipo: 'predio', u: -128, v: -75, w: 46, d: 50, h: 7, cor: '#b56a45', cor2: '#d9cfbd' }, { tipo: 'predio', u: -138, v: -106, w: 56, d: 14, h: 7, cor: '#b56a45', cor2: '#d9cfbd' }, { tipo: 'predio', u: -94, v: -107, w: 20, d: 26, h: 9, cor: '#4a5058', cor2: '#d9d5cb' }, { tipo: 'predio', u: 76, v: 89, w: 16, d: 9, h: 5, cor: '#6d6a66', cor2: '#c9c4b8' }, { tipo: 'predios', lista: [[178, -48, 22, 26, 0, 46], [196, -80, 22, 24, 0, 40]] },
    { tipo: 'estacionamento', u: -30, v: -109, w: 60, d: 20, cheio: 0.8, cor: '#8b877e' }, { tipo: 'estacionamento', u: 42, v: -109, w: 74, d: 20, cheio: 0.5, cor: '#8b877e' }, { tipo: 'estacionamento', u: 91, v: 74, w: 14, d: 40, cheio: 0.9, cor: '#b5ab98' }, { tipo: 'estacionamento', u: -70, v: 88, w: 26, d: 16, cheio: 0.4, cor: '#8b877e' },
    { tipo: 'arvores', u: 18, v: 117, w: 110, d: 12, n: 18 }, { tipo: 'arvores', pts: [[8, 93, 5], [16, 92, 5], [25, 92, 5], [42, 88, 6], [50, 84, 5], [-64, -72, 6], [-126, -46, 10], [-140, -48, 9], [-152, -46, 7], [-113, -78, 6], [82, -90, 4], [86, -92, 4], [80, -98, 4]] },
    { tipo: 'casas', u: 0, v: 140, nu: 18, nv: 1, passo: 16 }, { tipo: 'casas', u: -190, v: 0, nu: 2, nv: 10, passo: 16 }, { tipo: 'casas', u: 0, v: -146, nu: 18, nv: 1, passo: 16 }, { tipo: 'casas', u: 156, v: -104, nu: 3, nv: 2, passo: 16 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o portão do estacionamento do oeste; a casa 2, o pátio do sul, perto da
     rampa clara; a visitante, a avenida do leste. Pra sessão dos arredores */
  entradas: { rumo: 179.8, centro: [-10.927052, -37.049108], pontos: [{ k: 'entrada', de: 'confianca', u: 0, v: -100 }, { k: 'entrada', de: 'confianca', u: 88, v: -68 }, { k: 'entrada', de: 'visitante', u: -30, v: 95 }] },
  jogo: { mandante1: [-20, 20], mandante2: [160, 200], mandante3: [252, 286], visitante: [78, 112], tunelMandante: 262, tunelVisitante: 278, folgaPM: 3,
          fracao: { mandante1: 0.65, mandante2: 0.65, mandante3: 0.65, visitante1: 0.65, visitante2: 0.65, visitante3: 0.65 },
          torcidas: { trovao_azul: 'mandante1', jovem_confianca: 'mandante3', esquadrao_colorado: 'mandante2' } }
};

/* ILHA DO RETIRO (Sport, Recife) — refeita em 25/12/2026 pelas fotos da lista e pelo satélite de perto (8 px/m), medida ponto a ponto.
   No quadro: em cima a lateral coberta (o andar de cadeiras de baixo, o "SPORT" em cima e a laje de concreto); à direita a SEDE, de
   degraus em listras; embaixo a lateral descoberta, com o pedaço fundo no meio; à esquerda a VISITANTE, também em listras, e o canto
   de cima dela com a cobertura de treliças brancas.
   O MEIO DO CAMPO no satélite (o círculo e as duas áreas) cai em (-0,4; 2,8) do ponto do mapa: tudo foi medido a partir dele, então a
   ficha fica 2,8 m deslocada do quadro do levantamento das ruas. O que é alto aparece uns 8 cm mais pra baixo por metro (os postes de luz).
   A pintura é a do satélite (listras vermelhas e pretas, escadas amarelas), a mesma das fotos de 2026 (interna 3 e externa 6); o
   quadriculado das externas 2, 3 e 5 é anterior. */
import { CURVA, PE, FUNDURA, noAng, RAIO } from '../medir.mjs';
const S = (u, v, h) => [u + 0.4, v - 2.8 + 0.08 * (h || 0)], SS = (l, h) => l.map(([u, v]) => S(u, v, h));
const V = '#c4414a', V2 = '#ad353e', P = '#2a292c', AM = '#e2c552', CONC = '#a7a298', VFORTE = '#b3262e';
/* o muro do gramado, a frente das arquibancadas e o que há atrás de cada uma */
const MURO = CURVA(SS([[81.8, -3], [82, 10], [81.5, 20], [79, 30], [76, 38], [71, 44.5], [64, 48.3], [55, 49], [30, 49], [0, 49], [-30, 49], [-56, 48.8], [-65, 48], [-72, 46], [-78, 40], [-81, 31], [-83, 20], [-84, 8], [-84, -3], [-82, -12], [-78, -21], [-73, -29], [-66, -36], [-58, -40.5], [-50, -42.3], [-25, -42.2], [0, -42], [25, -41.8], [50, -41.5], [57, -40], [64, -36], [71, -29], [76, -21], [80, -12]]), 82, 46);
const FRENTE = CURVA(SS([[87.3, 3], [87, 10], [86, 22], [84.5, 30], [83, 37], [81, 41.5], [78, 45.5], [75, 48.6], [72, 51], [68, 53.2], [62, 54.6], [50, 54.8], [20, 54.8], [-20, 54.8], [-55, 54.6], [-65, 53.8], [-70, 52.5], [-75, 50.3], [-79, 47.5], [-82.5, 44], [-85, 39.5], [-87.5, 29], [-89.5, 20], [-90, 10], [-90, 3], [-89, -6], [-87, -13], [-84, -20], [-78, -30], [-72, -37.6], [-63, -44.4], [-56, -47.2], [-50, -48.4], [-43, -48.8], [-20, -48.6], [0, -48.4], [20, -48.4],
  [40, -48.3], [47, -48], [55, -46.4], [62, -43.5], [70, -37.5], [76, -30], [81, -19], [84, -11], [87, -4]]), 87, 52);
/* (no lado coberto, a frente do andar de cima; no resto, a de fora das curvas baixas) */
const MEIO = CURVA([...SS([[62, 61.6], [70, 60.4], [76, 57.4], [82, 52.8], [86, 47.6], [88.6, 42.6]], 5).reverse(), ...SS([[40, 61.8], [0, 61.8], [-40, 61.8], [-65, 62.4], [-72, 61.3], [-80, 57.4], [-86, 52], [-90, 47.6], [-94, 42]], 5), ...SS([[-99, 20], [-100, 0], [-96.5, -15], [-94, -22], [-90, -30.5], [-84, -39.5], [-76, -47.5], [-68, -53.4], [-60, -57], [-52, -58.8], [-44, -59.2], [0, -58.6], [44, -58.4], [52, -57.4], [60, -54.8], [70, -49.4], [79, -42.4], [85, -35], [90, -27], [93, -20], [95, -14], [96, 0], [95, 20]], 6)], 96, 59);
const FORA_S = CURVA(SS([[113, 0], [113, 10], [112.5, 20], [111, 30], [109, 40], [106, 49], [100, 62], [60, 80], [0, 90], [-60, 80], [-100, 0], [-60, -60], [0, -75], [80, -50], [106, -34], [111, -19], [112.5, -8]], 13), 113, 80);
const FORA_V = CURVA(SS([[100, 0], [60, 80], [0, 90], [-80, 76], [-105, 62], [-109.5, 52], [-112, 45], [-114, 35], [-115, 25], [-115.2, 12], [-114.6, 0], [-113, -10], [-110, -20], [-104, -34], [-60, -60], [0, -75], [60, -60]], 13), 113, 80);
/* a descoberta funda: reta em v = -70, de u -43 a 44,5 */
const FORA_D = CURVA(SS([[100, 0], [60, 80], [0, 90], [-60, 80], [-100, 0], [-90, -72], [-60, -70.4], [-43, -70.2], [0, -70], [44, -69.8], [60, -69.8], [90, -70]], 12), 100, 73);
const FUNDO_C = CURVA(SS([[120, 30], [106, 41], [103, 47], [101, 51], [96, 59], [90, 66], [82, 71.4], [75, 74.4], [70, 75.6], [62, 76], [30, 76], [0, 76], [-30, 76], [-65, 77], [-75, 76.2], [-85, 73], [-95, 66], [-103, 57], [-107, 51], [-111, 42], [-112, 0], [0, -75], [110, 0]], 14), 110, 74);
/* a beira de fora do prédio da coberta, e no resto da volta o fundo de cada arquibancada (o quadro da imagem sai daqui) */
const CASCO = CURVA([...SS([[113, 0], [113, 20], [112.6, 40], [112, 49.5], [107, 57], [100, 66], [92, 74], [82, 81.5], [72, 86.5], [62, 90]], 18), ...SS([[45, 93], [30, 95], [15, 96.2], [0, 96.6], [-22, 96], [-40, 96], [-55, 98], [-65, 98.6], [-75, 97], [-85, 93], [-97, 85.5], [-106, 77], [-113, 68], [-118, 59], [-117.5, 45], [-115.4, 25], [-115.2, 0], [-110, -20], [-92, -46], [-60, -66], [-43, -71], [0, -71], [44, -71], [66, -64], [92, -42], [111, -19]], 18)], 113, 95);

const af = (u, v) => PE(FRENTE, S(u, v)), am = (u, v) => PE(MEIO, S(u, v, 5));
const listras = (cortes, c0) => (x, y) => { let k = 0; while (k < cortes.length && y > cortes[k]) k++; return (k % 2 ? V : P) || c0; };
const LS = listras([0.11, 0.21, 0.33, 0.46, 0.54, 0.65, 0.73, 0.85]), LV = listras([0.09, 0.2, 0.36, 0.48, 0.58, 0.68, 0.76, 0.86]), LC = listras([0.33, 0.6]);
/* a descoberta: preta, a faixa vermelha das cadeiras no meio e, até u -23, a listra das curvas continuando na frente */
const LD = u0 => (x, y) => y > 0.46 && y < 0.68 ? V : u0 && y > 0.17 && y < 0.3 ? V : P;
const degrau = { semCadeiras: true, espelhoPintado: true, normal: true, corredor: 0, corEscada: AM, larguraEscada: 1.3, vomitorios: false, paredeAtras: true, corredorFrente: 0.9, corMureta: '#8f8b84' };
const cad = { cor: V, cor2: '#ba3b45', padrao: 'mosaico', mistura: 0.3, normal: true, corredor: 0, pisoPintado: true, corEscada: AM, larguraEscada: 1.2 };
/* trechos em sequência: [ângulo da divisa, o que muda], a última fecha a volta */
const VOLTA = (divs, mais) => divs.slice(0, -1).map((d, i) => { let ate = divs[i + 1][0]; while (ate <= d[0]) ate += 360; return { de: d[0], ate, escadaNaBorda: true, ...mais, ...d[1] }; });
const seq = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);
const VALA = (u, v, larg, fil) => ({ em: af(u, v), larg, fileiras: fil, porta: 2.2, larguraPorta: larg - 1.2, corParede: '#8e8a82', corBeira: '#b7b3aa', corPiso: '#aca79c' });

/* AS DIVISAS da frente, no sentido anti-horário a partir do corte de baixo da Sede (-7 graus) */
const A = { sedeBaixo: af(83.6, -10.6) - 360, sedeCima: af(81.3, 40.8), visCima: af(-85, 40.6), visBaixo: af(-87, -13.4), fundaE: af(-43, -49), fundaD: af(44.5, -48) };
const FS = { fora: FORA_S, h: [1.2, 14], inclinacao: 0.49, pinta: LS, faixasFundo: [[9, '#a9a59d'], [40, VFORTE]], parapeito: 0.9 }, FV = { fora: FORA_V, h: [1.2, 14], inclinacao: 0.49, pinta: LV, faixasFundo: [[3.4, '#4a4746'], [5, VFORTE], [8.4, '#2d2c2f'], [40, VFORTE]], parapeito: 0.9 };
const FC = { fora: MEIO, h: [1.2, 6.4], inclinacao: 0.5, pinta: LC, parapeito: 0.9, corFachada: VFORTE, paredeDe: 4.6, frenteDe: 0.2, fundoLaje: { esp: 0.7, cor: '#8d897f' } }, FP = { ...FC, pinta: () => P, corEscada: '#1d1c1f', corEspelhoEscada: '#19181b' };
const FD = { fora: FORA_D, h: [1.2, 12], inclinacao: 0.5, faixasFundo: [[8.6, '#a5a199'], [40, VFORTE]], parapeito: 0.9 };
const COB = { ...cad, fora: MEIO, h: [1.6, 5], inclinacao: null, corredorFrente: 0.6, corMureta: '#3a3334', vomitorios: false };
const BAIXO = VOLTA([
  [A.sedeBaixo, { ...FS, escadaNaBorda: false }], [af(87, -4.6) - 360, { ...FS, portoes: [VALA(87, -2.4, 4, 4)] }], [af(87.4, 3), FS], [af(87, 10.6), FS], [af(86.4, 19), { ...FS, vomitorios: { em: [0.5], f: 0.38, larg: 3.6, fundo: 3, corParapeito: AM } }], [af(84.8, 28.6), FS], [af(83, 37), FS],
  [A.sedeCima, { ...COB, escadaNaBorda: false }], [af(74.8, 48.8), COB], [af(62, 54.7), { ...COB, portoes: [VALA(34.6, 54.8, 3.4, 2)] }], [af(22.6, 54.8), { ...COB, portoes: [VALA(10.6, 54.8, 3.4, 2)] }], [af(-1.6, 54.8), { ...COB, portoes: [VALA(-13.6, 54.8, 3.4, 2)] }], [af(-26, 54.8), { ...COB, portoes: [VALA(-38, 54.8, 3.4, 2)] }], [af(-65, 53.9), COB], [af(-79.4, 47.2), COB],
  [A.visCima, { ...FV, escadaNaBorda: false }], [af(-87.2, 30), FV], [af(-89.4, 19.6), { ...FV, vomitorios: { em: [0.18], f: 0.4, larg: 3.4, fundo: 3, corParapeito: AM } }], [af(-90, 8), FV], [af(-89, -6.6), FV],
  [A.visBaixo, { ...FC, escadaNaBorda: false }], [af(-84.6, -19.6), FC], [af(-78.4, -30), FC], [af(-72, -38), FC], [af(-64.6, -44), FC], [af(-55.4, -47.4), { ...FC, portoes: [VALA(-52.4, -48, 4.4, 3)] }],
  [A.fundaE, { ...FD, pinta: LD(true), portoes: [VALA(-32, -48.7, 5, 3)] }], [af(-23.2, -48.7), { ...FD, pinta: LD(false), vomitorios: { em: [0.42], f: 0.5, larg: 2.6, fundo: 2.4, corParapeito: '#e6e4de' } }], [af(-2.2, -48.4), { ...FD, pinta: LD(false), portoes: [VALA(0.2, -48.4, 3, 2)], vomitorios: { em: [0.86], f: 0.5, larg: 2.6, fundo: 2.4, corParapeito: '#e6e4de' } }], [af(19, -48.4), { ...FD, pinta: LD(false), portoes: [VALA(32, -48.3, 5.2, 3)] }], [af(40.4, -48.3), { ...FD, pinta: LD(false) }],
  [A.fundaD, { ...FP, escadaNaBorda: false }], [af(52, -47.2), FP], [af(62.6, -43.2), FP], [af(71, -36.6), FP], [af(77.4, -28), FP], [A.sedeBaixo + 360]
], degrau).map(t => t.cor ? { ...t, semCadeiras: false, espelhoPintado: false, paredeAtras: false } : t);

/* o andar de cima da coberta: as cadeiras vermelhas nas pontas e, no meio, as pretas com o S P O R T, um bloco por letra */
const LETRA = l => ({ cor: P, cor2: '#343337', texto: l, corTexto: '#e2343e', textoLargura: 0.72, textoAltura: 0.56, textoMeio: 0.36, padrao: 'mosaico', mistura: 0.3 });
const PRETA = { cor: P, cor2: '#343337' }, boca = em => ({ vomitorios: { em: [em], f: 0, larg: 2.6, fundo: 2.4, corParapeito: AM } });
const U = [62, 46, 30.4, 18.2, 6, -6, -18.2, -30.4, -46, -65];
const CIMA = VOLTA([
  [am(88.4, 43), { escadaNaBorda: false }], [am(82, 52.8), boca(0.12)], [am(70, 60.4), boca(0.7)], [am(U[0], 61.6), {}], [am(U[1], 61.8), {}], [am(U[2], 61.8), { ...LETRA('T'), ...boca(0.86) }], [am(U[3], 61.8), LETRA('R')], [am(U[4], 61.8), { ...LETRA('O'), ...boca(0.84) }], [am(U[5], 61.8), LETRA('P')], [am(U[6], 61.8), { ...LETRA('S'), ...boca(0.84) }],
  [am(U[7], 61.8), {}], [am(U[8], 61.9), {}], [am(U[9], 62.4), boca(0.3)], [am(-80, 57.4), boca(0.6)], [am(-93, 43.6)]
], { ...cad, fora: FUNDO_C, h: [6.4, 15], corredorFrente: 1.2, corMureta: '#1b1a1c', frenteDe: 4.9, muretaAlt: 0.7, vomitorios: false, corFachada: '#5b2a2c', corLado: '#8f8b82', parapeito: 2.6 });

/* A LAJE e o anel de cima das pontas */
const TOPO = 21.4, LJ = [...SS([[-65, 58.7], [62, 58.7], [62, 89], [45, 92.6], [30, 95], [20, 96], [0, 96.6], [-22, 95.6], [-35, 94], [-55, 91], [-65, 90.6]], TOPO)];
const nervura = (u, v0, v1, w, h, cor) => { const [a, b0] = S(u, v0, TOPO), [, b1] = S(u, v1, TOPO); return { u: a, v: (b0 + b1) / 2, w, d: b1 - b0, h, y: TOPO + 0.5, cor, cobertura: true }; };
const NERV = [[-54, 91], [-44.5, 92.4], [-33.5, 94], [-22.5, 95.4], [-13.5, 96], [8.8, 96.4], [18.8, 95.8], [31.6, 94.6], [41, 93.2], [50.6, 91.4], [60, 89.2]];
const ringue = (pts, h) => SS(pts, h);
/* as treliças brancas em cima do canto da visitante: do alto do anel até a beira da telha */
const TELHA_D = CURVA(SS([[100, 0], [60, 60], [0, 66], [-55, 69], [-66, 69], [-72, 68.4], [-78, 66.4], [-83, 63.6], [-87, 60], [-90, 56], [-93, 50.6], [-96, 44], [-98, 30], [-90, -30], [0, -60], [80, -40]], 20), 90, 66), TELHA_F = CURVA(SS([[110, 0], [60, 80], [0, 86], [-55, 87], [-66, 87], [-76, 86], [-85, 81.6], [-94, 76.4], [-101, 69.6], [-106, 63], [-110, 55], [-112, 46], [-114, 30], [-90, -40], [0, -70], [80, -50]], 20), 110, 86);
const [t0, t1] = [PE(TELHA_D, S(-65.6, 69, 20)), PE(TELHA_D, S(-93.4, 50, 20))];
const TRELICAS = [[[-66, 66], [-66, 99]], [[-71.6, 66], [-77.4, 95.6]], [[-77.4, 64.4], [-87.4, 91]], [[-82.4, 62], [-98, 85.4]], [[-86.6, 58.6], [-107, 77.4]], [[-89.6, 55], [-113.4, 69.6]], [[-92.6, 50], [-117.4, 60]]].map(([a, b]) => { const de = S(...a, 21), ate = S(...b, 21), L = Math.hypot(ate[0] - de[0], ate[1] - de[1]);
  return { de, ate, esp: 0.45, cor: '#eeeeeb', perfil: [[0, 20.4], [0, 21], [L * 0.62, 23.4], [L, 20.6], [L, 18.2], [L * 0.62, 20.9]] }; });
const POSTE = (u, v) => { const [a, b] = S(u, v, 0); return [[-3, 0], [3, 0]].map(([d]) => ({ u: a + d, v: b, w: 0.7, d: 0.7, h: 36, redondo: true, cor: '#4a4b4e' })).concat([{ u: a, v: b + 0.4, w: 8, d: 0.5, h: 6, y: 30, cor: '#3a3c40' }], Array.from({ length: 24 }, (_, i) => ({ u: a - 3.5 + (i % 6) * 1.4, v: b + 0.8, w: 1, d: 0.4, h: 1, y: 30.3 + Math.floor(i / 6) * 1.45, cor: '#e3e6e6' }))); };
const pilaresCurva = (a0, a1, n) => seq(a0, a1, n).map(a => { const [u, v] = noAng(MEIO, a, -1); return { u, v, w: 0.9, d: 0.9, h: 5, cor: '#9d998f', giro: a }; });
const [ubd, vbd] = S(0, 61.6, 5), [, vrf] = S(0, 58.7, TOPO), [ucm, vcm] = S(-1.5, 75.6, 17);

export default {
  id: 'estadio-ilha-do-retiro', nome: 'Ilha do Retiro', clubes: ['sport-recife'], norte: 334.9, vazado: 0.45, folga: 13,
  chao: { cor: '#a39a8e' },
  campo: { corMargem: '#6f9c80' },
  corEspelhoEscada: '#cdaf45', corMureta: '#2a2a2c', corPiso: '#a49f95', alambrado: { h: 2.2, cor: '#a4343a', corBase: VFORTE, limiar: 2 },
  aneis: [
    { dentro: MURO, fora: FRENTE, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#a8a298' }] },
    { dentro: FRENTE, fora: MEIO, h: [1.2, 6], trechos: BAIXO },
    { dentro: MEIO, fora: CASCO, h: [6.4, 15], trechos: [...CIMA, { de: CIMA[CIMA.length - 1].ate, ate: CIMA[0].de + 360, tipo: 'vazio' }] }
  ],
  coberturasAnel: [
    /* a telha metálica clara do canto da visitante, pendurada nas sete treliças brancas */
    { dentro: TELHA_D, fora: TELHA_F, de: t0, ate: t1, n: 18, normal: true, h: 20.4, cai: -1.2, beiral: [0.4, 0.4], cor: '#c2c3c1', cor2: '#b9bab8', corNervura: '#a7a8a6', larguraNervura: 0.06, corBaixo: '#b3b4b2' }
  ],
  fachada: { cor: '#a5a199', galerias: [{ de: af(81.3, 40.8) - 14, ate: 154, passo: 2, dentro: FUNDO_C, fora: CASCO, pisos: [5, 10.4], bordas: [[15.8, 0.5, 1.2]], esp: 0.7, guarda: 1.1, cor: '#a7a299', corPiso: '#8f8b82', corFundo: '#6b665f', topo: 17.6, pilares: { n: 34, recuo: -0.2, larg: 0.9, h: 17.4, cor: '#989389' } }] },
  laminas: TRELICAS,
  telhados: [
    { pontos: LJ, y: TOPO, h: 0.5, cor: '#6a635c' },
    /* o anel de concreto em volta do fundo dos dois cantos */
    { pontos: ringue([[62, 76.4], [70, 76], [75, 74.8], [82, 71.8], [90, 66.4], [96, 59.4], [101, 51.4], [103.6, 46.6], [112.6, 49.8], [107, 57.4], [100, 66.4], [92, 74.4], [82, 82], [72, 87], [62, 90.4]], 18), y: 17.6, h: 0.6, cor: '#7b766e', cobertura: false },
    { pontos: ringue([[-65, 77.4], [-75, 76.6], [-85, 73.4], [-95, 66.4], [-103, 57.4], [-107.4, 50.6], [-118.4, 57], [-113.4, 68.4], [-106.4, 77.4], [-97.4, 86], [-85.4, 93.6], [-75, 97.6], [-65, 99]], 18), y: 17.6, h: 0.6, cor: '#7b766e', cobertura: false },
    /* o gramado de quinas arredondadas em cima e retas embaixo, e o tapete rubro-negro atrás do gol da Sede */
    { pontos: SS([[-62, -36.4], [60, -36.4], [60, 23], [73, 23], [70, 33], [66, 39], [58, 43.4], [-58, 43.6], [-66, 41], [-72, 36], [-75.6, 29], [-75.6, 22], [-62, 22]]), y: 0.07, h: 0.02, cor: '#4c9656', cobertura: false },
    { pontos: SS([[70.4, 22.6], [73.2, 22.6], [74.8, 13], [75, 2], [74, -8], [70.8, -20], [70.4, -20]]), y: 0.08, h: 0.03, cor: '#4a4d52', cobertura: false },
    /* as duas caixas brancas em cima do anel (telão e cabine) */
    { pontos: ringue([[80, 77], [90, 73.6], [87, 69], [80, 72]], 18), y: 15, h: 5, cor: '#e9e9e6', cobertura: false }, { pontos: ringue([[100.4, 54.6], [105.6, 58.4], [110.4, 49.4], [104.4, 46.8]], 18), y: 15, h: 4.6, cor: '#e9e9e6', cobertura: false }, { pontos: ringue([[-75, 91], [-66.6, 91.6], [-66.6, 87], [-74, 86]], 18), y: 17.6, h: 3, cor: '#e9e9e6', cobertura: false }
  ],
  blocos: [
    ...Array.from({ length: 6 }, (_, i) => { const [u, v] = S(60.9 + i * 1.62, 1.4); return { u, v, w: 1.62, d: 43, h: 0.05, y: 0.12, cor: i % 2 ? P : '#b8323b' }; }),
    ...[[69.4, 4], [-70, 2.6]].flatMap(([u0, v0]) => { const [u, v] = S(u0, v0); return [{ u, v, w: 5.4, d: 5.4, h: 0.06, y: 0.16, cor: '#d5b04a' }, { u, v, w: 3.8, d: 3.8, h: 0.06, y: 0.2, cor: '#3a2320' }, { u, v, w: 1.6, d: 2.8, h: 0.06, y: 0.24, cor: '#d5b04a' }]; }),
    /* a frase na mureta preta entre os dois andares (nas fotos ela corre do meio pras duas pontas) */
    { u: ubd, v: vbd - 0.12, w: 0.16, d: 58, h: 1.7, y: 5.3, giro: -90, cor: '#1b1a1c', texto: 'O SPORT QUE EMOCIONA  O SPORT QUE A GENTE AMA', textoFace: true, corTexto: '#e8b93a', textoAltura: 0.7, textoLargura: 0.96 },
    /* atrás do SPORT: os dois andares de camarotes com as testeiras vermelhas, a cabine amarela do meio e a parede que segura a laje */
    { u: ucm, v: vcm + 0.9, w: 126.6, d: 0.6, h: 6.6, y: 15, cor: '#38302e' }, { u: ucm, v: vcm, w: 126.6, d: 1.4, h: 0.9, y: 14.9, cor: VFORTE }, { u: ucm, v: vcm, w: 126.6, d: 1.4, h: 0.8, y: 18.1, cor: VFORTE }, { u: ucm, v: vcm, w: 126.6, d: 1.2, h: 0.7, y: 20.6, cor: VFORTE },
    ...seq(-64, 61, 26).map(u => ({ u: u + 0.4, v: vcm + 0.3, w: 0.35, d: 0.9, h: 6, y: 15.2, cor: '#8f8278' })),
    { u: 0, v: vcm - 0.8, w: 0.8, d: 25, h: 1, y: 17.9, giro: -90, cor: '#dba92f', texto: 'SPORT 44 VEZES CAMPEÃO', textoFace: true, corTexto: '#232224', textoAltura: 0.66, textoLargura: 0.6 }, { u: 0, v: vcm - 0.6, w: 25, d: 1, h: 0.6, y: 20.4, cor: '#dba92f' },
    /* a laje: a testeira vermelha com a fileira de refletores, as vigas viradas pra cima e as duas brancas */
    { u: -1.1, v: vrf - 0.15, w: 127.4, d: 0.4, h: 1.2, y: TOPO - 0.4, cor: '#a5383f', cobertura: true }, ...seq(-64, 61, 30).map(u => ({ u: u + 0.4, v: vrf + 0.3, w: 1.1, d: 0.3, h: 0.7, y: TOPO + 1.4, cor: '#dfe2e2', cobertura: true })),
    ...NERV.map(([u, v]) => nervura(u, 59, v, 0.9, 0.8, '#7d776d')), nervura(-2.3, 59, 96.4, 2, 1, '#ecebe6'), nervura(30, 59, 95, 0.8, 1, '#ecebe6'), nervura(-33, 60, 94, 0.7, 1, '#d6d3cb'),
    { u: -1.1, v: S(0, 80.4, TOPO)[1], w: 127, d: 0.5, h: 0.5, y: TOPO + 0.5, cor: '#4a4541', cobertura: true },
    { u: -17.4, v: S(0, 88, TOPO)[1], w: 8, d: 14.6, h: 2.6, y: TOPO + 0.5, cor: '#a5444a', cobertura: true }, { u: -8, v: S(0, 85, TOPO)[1], w: 9, d: 9, h: 2, y: TOPO + 0.5, cor: '#cfcdc6', cobertura: true }, { u: -17.4, v: S(0, 88, TOPO)[1], w: 1.2, d: 1.2, h: 14, y: TOPO + 3, xis: { n: 9, colunas: 1, esp: 0.18 }, cor: '#a23a3a', cobertura: true },
    /* os bancos pretos encostados no muro da coberta */
    ...[[-31, 12.6], [-0.6, 8], [36, 14.6]].map(([u, w]) => ({ u: u + 0.4, v: S(0, 47.6)[1], w, d: 2.2, h: 2, cor: '#26272a' })),
    { u: 152, v: 104, w: 31, d: 31, h: 0.4, redondo: true, cor: '#d8d5c8' }, { u: 152, v: 104, w: 29, d: 29, h: 0.5, redondo: true, cor: '#5fb0dc' },
    /* os pilares cinza no muro da descoberta */
    ...seq(-42.6, 44.6, 17).map(u => ({ u, v: S(0, -70.3, 6)[1], w: 0.7, d: 0.8, h: 8.6, cor: '#8f8b83' })),
    /* a cabine vermelha na ponta da descoberta */
    { u: 50.6, v: S(0, -61.4, 6)[1], w: 6, d: 5.4, h: 7.4, cor: VFORTE }, { u: 50.4, v: S(0, -66, 4)[1], w: 6.4, d: 3, h: 4, cor: '#bdb9b0' },
    ...pilaresCurva(A.visBaixo + 2, A.fundaE - 1, 13), ...pilaresCurva(A.fundaD + 1, A.sedeBaixo + 359, 11),
    ...POSTE(26, -72), ...POSTE(-24.4, -72)
  ],
  entorno: [
    { tipo: 'ruas', cor: '#8b8588', lista: [[11, SS([[-190, 26], [-116, -20], [-85, -41], [-40, -72], [10, -108], [44, -140]])], [26, SS([[210, 20], [160, -40], [120, -90], [70, -150]])]] },
    { tipo: 'piso', pts: SS([[-230, 170], [-112, 170], [-118, 60], [-126, 20], [-170, 34], [-230, 66]]), padrao: 'liso', cor: '#b79f89' },
    { tipo: 'piscina', u: 104, v: 125, w: 52, d: 26 }, { tipo: 'piscina', u: 88, v: 105, w: 18, d: 13 }, { tipo: 'piscina', u: 118, v: 97, w: 15, d: 8 }, 
    { tipo: 'predio', u: 7, v: 111, w: 44, d: 19, h: 9, giro: -9, cor: '#e8e6df', cor2: '#d5d2ca' }, { tipo: 'quadra', u: 48, v: 107, w: 38, d: 18, cor: '#77789a' }, { tipo: 'quadra', u: -42, v: 128, w: 24, d: 18, cor: '#3f6d63' },
    { tipo: 'predio', u: 130, v: -12, w: 42, d: 40, h: 8, giro: -33, cor: '#4b484b', cor2: '#5a5759' }, { tipo: 'predio', u: 109, v: -66, w: 36, d: 28, h: 9, giro: -32, cor: '#c9c5bd', cor2: '#b9b5ad' }, { tipo: 'predio', u: 150, v: 22, w: 34, d: 34, h: 8, giro: -40, cor: '#5b5650', cor2: '#6a655f' }, { tipo: 'predio', u: 172, v: 48, w: 40, d: 32, h: 9, giro: 40, cor: '#8d9096', cor2: '#a2a5aa' },
    { tipo: 'predio', u: -86, v: -121, w: 24, d: 20, h: 96, cor: '#dcdad4', cor2: '#8d9195' }, { tipo: 'predio', u: -20, v: -128, w: 24, d: 20, h: 96, cor: '#dcdad4', cor2: '#8d9195' }, { tipo: 'predio', u: -132, v: -94, w: 22, d: 20, h: 90, cor: '#d3cfc6', cor2: '#8d9195' },
    { tipo: 'quadra', u: -106, v: -66, w: 30, d: 20, cor: '#4a6f74' }, { tipo: 'quadra', u: -70, v: -86, w: 30, d: 20, cor: '#4d5f88' },
    { tipo: 'arvores', pts: [[-106, 122, 8], [-94, 120, 7], [-108, 106, 4], [-90, 101, 5], [-78, 103, 5], [-66, 104, 4], [-118, 70, 5], [-123, 41, 5], [-126, 32, 4], [-130, 10, 5], [70, 97, 4], [80, 95, 4], [96, 92, 8], [118, 64, 5], [126, 42, 7], [131, 28, 7], [138, 66, 8], [148, 80, 8], [97, -49, 7], [58, -65, 6], [76, -62, 4], [71, -70, 4], [136, -64, 6], [120, -84, 6], [32, -126, 7], [66, -126, 7], [92, -126, 7]] },
    { tipo: 'casas', u: -168, v: -60, nu: 4, nv: 6, passo: 13 }
  ],
  vista: [-20, 15, -62, 6, 7, 40, 64],
  /* a Jovem no meio da Sede; a Gang da Ilha na descoberta; a visitante na ponta da esquerda, até o canto coberto */
  jogo: { mandante1: [-4, 21], mandante2: [282, 318], mandante3: [320, 346], visitante: [162, 184], tunelMandante: 14, tunelVisitante: 173, folgaPM: 5,
          fracao: { mandante1: 0.58, mandante2: 0.6, mandante3: 0.72, visitante1: 0.56, visitante2: 0.56, visitante3: 0.56 },
          torcidas: { jovem_sport: 'mandante1', gang_da_ilha: 'mandante2' } }
};

/* CASTELÃO DE SÃO LUÍS (Estádio Governador João Castelo; Sampaio Corrêa e Moto Club) — refeito em 25/12/2026 pelas fotos da lista
   (a primeira versão não tinha foto nenhuma) e pelo satélite de perto (8 px/m), medido ponto a ponto. No quadro a lateral das
   cadeiras vermelhas, a oeste, fica EMBAIXO. (A ficha `estadio-castelao` é a de Fortaleza.)
   O SATÉLITE É OBLÍQUO: as beiras da marquise e as torres dizem que o que é alto aparece 0,25 m mais pra esquerda por metro.
   `S(u, v, h)` desfaz isso. Ele é de um dia de evento: palco, tendas e lonas cinza em cima da lateral de cima inteira.
   · AS DUAS CURVAS e a LATERAL DE CIMA são um lance só, da pista até o muro de trás: azul nas curvas, creme com escadas azuis na
     lateral (internas 1, 3, 4 e 5), com as bocas no meio, as duas entradas largas e a vala do meio;
   · A LATERAL DE BAIXO tem dois lances: o vermelho, de escadas amarelas, e o creme em cima, com as cabines atrás (interna 6);
   · A MARQUISE de concreto dá a volta toda em três larguras: 12 m em cima, uns 28 nas curvas e 44, mais alta, embaixo;
   · POR FORA, os pilares inclinados que seguram a marquise e as duas torres de luz de dois fustes (externas 1, 3 e 5).
   A PISTA é azul nas fotos de 2023 em diante (nas internas 1, 2, 3 e 6, mais velhas, é vermelha).
   ESTIMADO: as alturas, a fundura dos lances debaixo da marquise e onde caem as bocas da lateral de cima. */
import { EMVOLTA } from '../fachada.mjs';
import { CURVA, PE, noAng } from '../medir.mjs';
const RAD = Math.PI / 180;
const S = (u, v, h) => [u + 0.25 * (h || 0), v], SS = (l, h) => l.map(([u, v]) => S(u, v, h));
const AZUL = '#5c92c8', AZUL2 = '#4f84ba', AZUL3 = '#93bfe0', CREME = '#dcc8a4', CREME2 = '#cfb98f', VERM = '#bf5f66', VERM2 = '#b0535a', AMAR = '#dcc682', CONC = '#a59d90', PRETO = '#5c554d';
const PISTA_D = { a: 76, b: 43, r: 41 }, PISTA_F = { a: 83.4, b: 49.6, r: 47.6 };
const FRENTE = CURVA(SS([[89, 0], [88, 14], [82, 28.6], [72, 40], [60, 50], [50, 55.4], [30, 62], [7, 66.6], [-7, 66.4], [-30, 62], [-50, 56], [-62, 48], [-79, 29.6], [-86, 15], [-88, 0], [-86.6, -14], [-80, -28.6], [-72, -41], [-58, -52], [-45, -60.6], [-20, -67], [0, -68.6], [20, -67], [45, -60.4], [60, -53], [72, -43], [82, -29], [87.6, -14]], 1.6), 88, 67);
const FORA = CURVA([[121, 0], [119.6, 18], [115, 36], [104, 53], [90, 67], [73, 80], [50, 91], [25, 97.6], [0, 99.6], [-25, 97.6], [-50, 91], [-73, 80], [-90, 67], [-104, 53], [-115, 36], [-119.6, 18], [-121, 0], [-119, -20], [-112, -42], [-100, -60], [-82, -80], [-60, -98], [0, -108], [60, -98], [82, -80], [100, -60], [112, -42], [119, -20]], 121, 100);
const MEIO = CURVA([[90, -40], ...SS([[73, -62], [64, -70], [52, -76.4], [36, -81.6], [20, -85.4], [0, -87.4], [-20, -86], [-38, -81.8], [-53, -76.4], [-68, -69.6], [-77, -62]], 9), [-90, -40], [-100, 0], [0, 90], [100, 0]], 100, 86);
const ALTO = CURVA([[100, -78], [84, -88], [64, -98], [35, -106], [0, -109.6], [-35, -106], [-64, -98], [-84, -88], [-100, -78], [-140, 0], [0, 108], [140, 0]], 140, 109);
/* a marquise: a boca e a beira de fora; a de baixo é outra peça, mais alta */
const BOCA = CURVA(SS([[111, 0], [110.6, 10], [108, 27], [102, 42], [90, 58], [75, 72], [60, 80], [40, 88], [20, 93], [0, 95], [-20, 94.4], [-40, 91], [-60, 84.4], [-80, 74], [-95, 62], [-108, 48], [-118, 28], [-123, 8], [-123, -12], [-119, -28], [-110, -45], [-97, -62], [-80, -77], [0, -90], [72, -78], [88, -64], [104, -42], [110, -20]], 24), 117, 94);
const BEIRA = CURVA(SS([[141, 0], [140, 20], [135, 40], [127, 55], [60, 120], [-60, 120], [-133, 57], [-141, 42], [-147, 20], [-148, 0], [-147, -20], [-141, -40], [-128, -66], [-108, -87], [-88, -102], [0, -125], [84, -100], [103, -84], [120, -62], [132, -42], [139, -20]], 21), 146, 118);
const BEIRA_C = CURVA(SS([[140, 0], [130, 30], [114, 51], [100, 67], [83, 81], [60, 94], [40, 101.6], [20, 106], [0, 107], [-20, 106], [-45, 102], [-70, 92], [-95, 76], [-112, 61], [-124, 48], [-140, 20], [-140, 0], [0, -110]], 22), 144, 107);
const BOCA_B = CURVA([[90, -52], ...SS([[74, -61], [60, -70], [40, -80], [20, -86], [0, -88.4], [-20, -87], [-40, -83.6], [-60, -77], [-75, -69], [-88, -60]], 27), [-95, -40], [-100, 0], [0, 90], [100, 0]], 100, 88);
const BEIRA_B = CURVA([[112, -96], ...SS([[85, -109], [65, -117], [40, -125], [15, -130.4], [-5, -131.6], [-25, -130], [-50, -124.6], [-75, -116], [-93, -108]], 25), [-112, -88], [-140, 0], [0, 110], [140, 0]], 140, 131);

const af = (u, v) => PE(FRENTE, S(u, v, 1.6)), am = (u, v) => PE(MEIO, S(u, v, 9));
const VOLTA = (divs, mais) => divs.slice(0, -1).map((d, i) => { let ate = divs[i + 1][0]; while (ate <= d[0]) ate += 360; return { de: d[0], ate, escadaNaBorda: i > 0, ...mais, ...d[1] }; });
const CAD = { padrao: 'mosaico', mistura: 0.3, normal: true, corredor: 0, pisoPintado: true, corredorFrente: 1.4, larguraEscada: 1.7, vomitorios: false, paredeAtras: true, parapeito: 3.6, corFachada: '#9a9285', corLado: '#b3ab9d' };
const AZ = { ...CAD, cor: AZUL, cor2: AZUL2, corEscada: AZUL3, corEspelhoEscada: '#6f9fc8' }, CR = { ...CAD, cor: CREME, cor2: CREME2, corEscada: '#5f93c6', corEspelhoEscada: '#4f82b4' }, VE = { ...CAD, cor: VERM, cor2: VERM2, corEscada: AMAR, corEspelhoEscada: '#c9b26e', fora: MEIO, parapeito: 0.6 };
const BOCAV = { vomitorios: { em: [0.5], f: 0.5, larg: 4, fundo: 3.6, cor: '#35332f', corParapeito: '#d8cdb6' } };
const A = { cd: af(81, 30), ce: af(-79, 30.6), re: af(-58, -52), rd: af(60, -53) };
const VALA = (u, v, larg, fil) => ({ em: af(u, v), larg, fileiras: fil, porta: 3, larguraPorta: larg - 2, corParede: '#b0a899', corBeira: '#d8d1c2', corPiso: '#a49c8e' });
const BAIXO = [...VOLTA([[A.rd - 360, { ...AZ, escadaNaBorda: false }], [af(72, -43) - 360, AZ], [af(82, -29) - 360, AZ], [af(87.4, -15) - 360, AZ], [af(89, 0.6), AZ], [af(87.6, 16), AZ], [A.cd]], {}),
  ...VOLTA([[A.cd, { ...CR, ...BOCAV }], [af(72.6, 39.4), { ...CR, ...BOCAV }], [af(62, 48.6), { ...CR, portoes: [VALA(54.6, 53.4, 9, 13)] }], [af(47, 56.6), { ...CR, ...BOCAV }], [af(34, 61), { ...CR, ...BOCAV }], [af(21, 64.4), { ...CR, ...BOCAV }], [af(9, 66.4), { ...CR, portoes: [VALA(0, 66.8, 13, 11)] }], [af(-9, 66.2), { ...CR, ...BOCAV }], [af(-21, 64), { ...CR, ...BOCAV }], [af(-34, 60.8), { ...CR, ...BOCAV }], [af(-47, 57), { ...CR, portoes: [VALA(-55, 53.4, 9, 13)] }], [af(-62, 48), { ...CR, ...BOCAV }], [af(-71, 39.4), { ...CR, ...BOCAV }], [A.ce]], {}).map((t, i) => ({ ...t, escadaNaBorda: i > 0 })),
  ...VOLTA([[A.ce, { ...AZ, escadaNaBorda: false }], [af(-85.6, 16), AZ], [af(-88, 0), AZ], [af(-86.4, -15), AZ], [af(-80, -28.6), AZ], [af(-72, -41), AZ], [A.re]], {}).map((t, i) => ({ ...t, escadaNaBorda: i > 0 })),
  ...VOLTA([[A.re, { ...VE, escadaNaBorda: false }], [af(-44.6, -60.8), VE], [af(-32, -64.6), VE], [af(-19.4, -67.2), VE], [af(-6, -68.4), VE], [af(6.6, -68.4), VE], [af(20, -67), VE], [af(33.4, -64), VE], [af(47, -59.6), VE], [A.rd]], {}).map((t, i) => ({ ...t, escadaNaBorda: i > 0 }))];
/* o lance de cima da lateral de baixo, creme, com as cabines de vidro na parede de trás */
const T0 = am(-68, -69.6), T1 = am(64, -70), NB = 10;
const ALTO_B = Array.from({ length: NB }, (_, i) => ({ de: T0 + (T1 - T0) * i / NB, ate: T0 + (T1 - T0) * (i + 1) / NB, ...CAD, escadaNaBorda: i > 0, cor: '#d9bd7c', cor2: '#cdb06d', corEscada: '#bdb5a6', corEspelhoEscada: '#a39b8d', vomitorios: { em: [0.5], f: 0.04, larg: 3, fundo: 2.4, corParapeito: '#cfc8b9', cor: '#35332f' }, parapeito: 5.4, faixasFundo: [[21, '#a69e91'], [24, '#39434a'], [40, '#a69e91']], montantes: { cada: 4, cor: '#b7b0a2', larg: 0.3 } }));
/* as divisas da marquise: em cima, nas curvas e a peça de baixo */
const am2 = (u, v, h, c) => PE(c, S(u, v, h));
const M = { cd: am2(101, 43.6, 24, BOCA), ce: am2(-111, 44, 24, BOCA), bd: am2(66, -80, 24, BOCA), be: am2(-77, -78, 24, BOCA) }, MB = { e: am2(-75, -69, 27, BOCA_B), d: am2(61, -69.6, 27, BOCA_B) };
const passos = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const MARQ = { normal: true, cor: PRETO, cor2: '#645d55', corBaixo: '#aba294', luzBaixo: 0.35, nervuras: false, corBeiral: '#a29a8c' };
const PECAS = [[BOCA, BEIRA_C, passos(M.cd, M.ce, 24), 22.4, -1], [BOCA, BEIRA, passos(M.bd - 360, M.cd, 14), 21.4, -2], [BOCA, BEIRA, passos(M.ce, M.be, 15), 21.4, -2], [BOCA_B, BEIRA_B, passos(MB.e, MB.d, 17), 25, -2]];
const pesDe = (dentro, angs) => { const a = noAng(dentro, angs - 3), b = noAng(dentro, angs + 3), L = Math.hypot(b[0] - a[0], b[1] - a[1]), p = noAng(dentro, angs); return [p, [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]]; };
/* OS PILARES INCLINADOS: saem do pé do muro de trás e abrem até a beira de fora da marquise */
const PILARES = PECAS.flatMap(([d, f, angs, h], k) => angs.map(a => { const [p, n] = pesDe(d, a); let s = 1; while (s < 70 && Math.hypot(p[0] + n[0] * s, p[1] + n[1] * s) < (() => { const w = Math.atan2(p[1] + n[1] * s, p[0] + n[0] * s) / RAD, q = noAng(f, w); return Math.hypot(q[0], q[1]); })()) s += 0.25;
  const pe = k === 0 ? Math.max(3.4, s - 6) : k === 3 ? s - 13 : s - 11; return { de: p, ate: [p[0] + n[0] * s, p[1] + n[1] * s], esp: 0.9, cor: '#a89f91', perfil: [[pe, 0], [pe + 2, 0], [s - 0.4, h - 3], [s - 0.4, h - 1.4], [2, h - 1.2], [2, h - 2.2], [s - 4.4, h - 3.4]] }; }));
const ponte = (u, v, w) => { const a = af(u, v), [x, y] = noAng(FRENTE, a, -3), n = noAng(FRENTE, a + 2), m = noAng(FRENTE, a - 2); return { u: x, v: y, w: 7, d: w, h: 0.5, y: 0.9, giro: Math.atan2(n[1] - m[1], n[0] - m[0]) / RAD - 90, cor: '#c9c3b6' }; };
/* a torre de luz: dois fustes de concreto ligados por uma travessa perto do alto */
const TORRE = u => [...[-2.1, 2.1].map(d => ({ u: u + d, v: 111, w: 2.2, d: 3.4, h: 46, cor: '#a79e8f' })), { u, v: 111, w: 2.2, d: 2.8, h: 2, y: 38, cor: '#a79e8f' }, { u, v: 109.1, w: 5.8, d: 0.5, h: 7, y: 39, cor: '#4a4742' }, ...Array.from({ length: 12 }, (_, i) => ({ u: u - 1.8 + (i % 3) * 1.8, v: 108.7, w: 1.2, d: 0.4, h: 1.1, y: 39.4 + Math.floor(i / 3) * 1.6, cor: '#e2e5e4' }))];

/* O CAMPO ENTERRADO (fotos da rua, 2021 e 2024): da avenida o estádio tem só uns 8 m: o muro baixo de concreto entre os pilares inclinados, os portões de chapa clara, a viga em
   cima e a marquise. O gramado fica 14 m abaixo da rua (medida tirada da altura dos carros e dos portões nas fotos) */
const NIVEL = 14, BURACO = { ...FORA, raios: FORA.raios.map((r, i) => { const a = i / 2; return Math.max(r, a > 226 && a < 316 ? ALTO.raios[i] : 0) + 0.8; }) };
const PORTAS = [...EMVOLTA(FORA, -40, 220, 7.6, 1.1, (i, L, giro, u, v) => [{ u, v, w: L * 0.62, d: 0.5, h: 3.3, y: NIVEL, giro, cor: i % 4 === 3 ? '#8f887b' : '#dfe4e3' }, { u, v, w: L + 0.1, d: 1, h: 1.3, y: NIVEL + 4, giro, cor: '#9d9587' }, { u, v, w: 0.12, d: 0.6, h: 3.3, y: NIVEL, giro, cor: '#7f8788' }]), ...EMVOLTA(ALTO, 228, 314, 7.6, 1.1, (i, L, giro, u, v) => [{ u, v, w: L * 0.62, d: 0.5, h: 3.3, y: NIVEL, giro, cor: i % 3 === 2 ? '#8f887b' : '#dfe4e3' }, { u, v, w: L * 0.8, d: 0.5, h: 1, y: NIVEL + 5.6, giro, cor: '#39434a' }, { u, v, w: L + 0.1, d: 1, h: 1.2, y: NIVEL + 3.9, giro, cor: '#9d9587' }])];
export default {
  id: 'estadio-castelao-ma', nome: 'Castelão', clubes: ['sampaio-correa', 'moto-club'], norte: 170.6, vazado: 0.34, folga: 22,
  chao: { cor: '#94907f', nivel: NIVEL, buraco: BURACO, corFundo: '#77746c' },
  campo: { corMargem: '#5f9a4e' },
  corMureta: '#b7afa1', corPiso: '#b3ab9d', alambrado: false, muro: { cor: '#b7afa1' },
  aneis: [
    { dentro: PISTA_D, fora: PISTA_F, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#6c9fd2' }] },
    { dentro: PISTA_F, fora: FRENTE, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#5f9a4e' }] },
    { dentro: FRENTE, fora: FORA, h: [1.8, 17], inclinacao: 0.46, trechos: BAIXO },
    { dentro: MEIO, fora: ALTO, h: [11, 21], inclinacao: 0.46, frenteDe: 9, muretaAlt: 0.8, forro: { larg: 5, cor: '#6b645a', fundo: '#5a544b' }, corMureta: '#c4bcad', trechos: [...ALTO_B, { de: T1, ate: T0 + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: '#9a9285' },
  coberturasAnel: PECAS.map(([dentro, fora, angulos, h, cai], k) => ({ ...MARQ, dentro, fora, angulos, h, cai, beiral: [1.8, 1], trelicas: { angs: angulos, esp: k === 3 ? 0.7 : 0.45, alt: k === 3 ? 0.6 : 0.35, cor: '#8f8779' } })),
  laminas: PILARES,
  /* as linhas das raias e a grama de dentro */
  blocos: [
    ...PORTAS,
    ...[[-29, 14], [-11, 9], [11, 9], [29, 14]].flatMap(([u, w]) => [{ u, v: -53.4, w, d: 2.8, h: 2.1, cor: '#4f7f92' }]), ...[[-30, 9], [-12, 9], [12, 9], [30, 9]].map(([u, w]) => ({ u, v: 53, w, d: 3, h: 0.12, y: 0.12, cor: '#6f6a5f' })),
    ponte(-45, -60.6, 6), ponte(46, -60, 6), ponte(-54.6, 53.4, 7), ponte(54.6, 53, 7), ponte(88, 0, 2), ponte(-88, 0, 2), ponte(71, -42, 2), ponte(-71, -41, 2),
    ...TORRE(-26), ...TORRE(30),
    /* o placar no alto da curva da esquerda (internas 1 e 4) */
    { u: -119, v: 2, w: 1, d: 13, h: 6, y: 23.6, cor: '#1d2025' }, { u: 116, v: -2, w: 1, d: 13, h: 6, y: 23.6, cor: '#1d2025' }
  ],
  vista: [-103, 12, 4, 30, 3, -6, 70],
  entorno: [
    { tipo: 'ruas', cor: '#6f6d6c', lista: [[10, [[-190, -60], [-160, -10], [-156, 30], [-140, 58], [-90, 92], [-62, 124], [-54, 160]]], [10, [[-156, 0], [-146, -58], [-118, -100], [-80, -134], [0, -146], [90, -134], [130, -100], [150, -40], [152, 20], [146, 58], [100, 100], [60, 140], [40, 170]]], [9, [[146, 58], [200, 80]]], [9, [[160, 30], [210, 26]]]] },
    { tipo: 'grama', u: 0, v: 124, w: 100, d: 22, cor: '#6b8f4d' }, { tipo: 'piso', pts: [[-200, 170], [-70, 150], [-160, 60], [-200, 60]], padrao: 'liso', cor: '#87905c' }, { tipo: 'piso', pts: [[170, -170], [170, 60], [230, 60], [230, -170]], padrao: 'liso', cor: '#5f7f48' },
    { tipo: 'estacionamento', u: 0, v: -168, w: 170, d: 34, cheio: 0.1, cor: '#87837a' }, { tipo: 'quadra', u: -128, v: 144, w: 34, d: 20, cor: '#6f7fc0' }, { tipo: 'predio', u: 146, v: 112, w: 26, d: 20, h: 8, giro: 28, cor: '#c3cbd0', cor2: '#aeb7bd' }, { tipo: 'predio', u: 106, v: 116, w: 14, d: 12, h: 5, giro: -28, cor: '#d9cfbd', cor2: '#c9bfad' },
    { tipo: 'arvores', pts: [[-98, 100, 6], [156, -58, 7], [150, -82, 7], [140, -104, 7], [122, -124, 7], [160, 90, 6], [164, -30, 7], [166, 12, 7], [120, 74, 4], [12, 114, 4], [-112, -138, 6], [-160, 66, 5], [104, 108, 4], [164, 40, 6]] },
    { tipo: 'casas', u: 205, v: -120, nu: 4, nv: 8, passo: 13 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, na curva da esquerda; a casa 2, na frente da entrada
     principal, embaixo; a visitante, na curva da direita. Pra sessão dos arredores */
  entradas: { rumo: 170.6, centro: [-2.548761, -44.260056], pontos: [{ k: 'entrada', de: 'sampaio-correa', u: -148, v: 0 }, { k: 'entrada', de: 'sampaio-correa', u: 0, v: -136 }, { k: 'entrada', de: 'visitante', u: 148, v: 0 }] },
  jogo: { mandante1: [164, 196], mandante2: [200, 222], mandante3: [136, 158], visitante: [-16, 16], tunelMandante: 180, tunelVisitante: 0, folgaPM: 3,
          fracao: { mandante1: 0.6, mandante2: 0.6, mandante3: 0.62, visitante1: 0.6, visitante2: 0.6, visitante3: 0.6 },
          torcidas: { tubaroes_da_fiel: 'mandante1', dragoes_da_fiel: 'mandante1', motofolia: 'mandante2' } }
};

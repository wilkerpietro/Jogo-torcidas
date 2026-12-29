/* O ESTÁDIO DE 20 MIL dos clubes de fora do Brasil (29/12/2026; a lista em clubes_de_fora.mjs). Não é nenhum estádio de verdade: é o tipo de quatro arquibancadas soltas e coladas no campo, com só a
   lateral principal coberta, comum na Argentina, no Paraguai e no Peru. Sem marca, escudo nem nome de clube; cor neutra, porque a mesma imagem serve a 79 clubes. No quadro:
   · EM CIMA, a PLATEIA PRINCIPAL: dois lances de cadeira debaixo de um telhado branco comprido, com a fileira de cabines entre eles;
   · EMBAIXO, a TRIBUNA POPULAR, alta, de degrau de cimento com três blocos de cadeira;
   · À DIREITA, a CABECEIRA da casa, alta, de cimento com a faixa clara no meio;
   · À ESQUERDA, a cabeceira da VISITANTE, mais baixa, com o placar eletrônico em cima do muro;
   · os quatro cantos abertos, cada um com a torre de treliça. */
import { MURO, PAINEIS } from '../fachada.mjs';
import { CLUBES_DE_FORA } from '../clubes_de_fora.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, LAT = b => ({ a: 130, b, r: 0.5 }), FUN = a => ({ a, b: 130, r: 0.5 });
const CIM = '#b3b0a7', CIM2 = '#a6a39a', BR = '#eceae4', VD = '#4f7a63', VD2 = '#46705a', CZ = '#d5d6d2', CZ2 = '#c4c6c3', ESC = '#8d8a82';
const I = { a: 60, b: 42.5, r: 0.5 };
const BASE = { padrao: 'mosaico', mistura: 0.3, corEscada: ESC, larguraEscada: 1.5, paredeAtras: true, corFachada: '#d6d2c8', corLado: '#bfbbb0', corredor: 0, corredorFrente: 1.2 };
const CAD = (cor, cor2) => ({ ...BASE, cor, cor2 }), DEG = { ...BASE, cor: CIM, cor2: CIM2, semCadeiras: true, corEspelho: '#96938a', corEscada: BR };
const CHAO = (de, ate) => ({ de, ate, tipo: 'passagem', cor: '#8f8b80', fora: { a: 70, b: 52, r: 8 } });
const BOCA = (em, f = 0.36) => ({ vomitorios: { angulos: em, f, larg: 3, fundo: 3, cor: '#2c2f31', corParapeito: BR } });
/* a plateia: os blocos do lance de baixo e do de cima, entre as escadas */
const PX = [54, 36, 18, 0, -18, -36, -54], bocasP = [27, -27].map(u => A(u, 42.5));

export default {
  id: 'estadio-sul-20', nome: 'Estádio Centenário', clubes: CLUBES_DE_FORA[20], norte: 338, vazado: 0.34, folga: 24, arredoresPadrao: true,
  chao: { cor: '#87837a' }, campo: { corMargem: '#55934f' }, corMureta: BR, corAlambrado: '#6f7a78', muro: { cor: '#d6d2c8' },
  aneis: [
    { dentro: { a: 56.8, b: 38.8, r: 5 }, fora: I, reto: true, h: [0.15, 0.15], fileiras: 2, corredorFrente: 0, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#8f8d83' }] },
    { dentro: I, fora: LAT(60), reto: true, h: [1.6, 9.4], trechos: [
      /* À DIREITA, a cabeceira da casa: cimento, com a faixa clara no meio da altura */
      { de: A(60, -36) - 360, ate: A(60, 36), ...DEG, dentro: FUN(60), fora: FUN(83), h: [1.6, 12.6], fileiras: 28, padrao: 'fracoes', fracoes: [[0.42, CIM], [0.52, '#dcd9d0'], [1, CIM2]], escadasEm: [-27, -9, 9, 27].map(v => A(60, v)), ...BOCA([-18, 18].map(v => A(60, v)), 0.4) },
      CHAO(A(60, 36), A(54, 42.5)),
      /* EM CIMA, o lance de baixo da plateia */
      ...PX.slice(1).map((u, i) => ({ de: A(PX[i], 42.5), ate: A(u, 42.5), ...(i % 5 === 0 ? CAD(CZ, CZ2) : CAD(VD, VD2)), dentro: LAT(42.5), fora: LAT(57), h: [1.6, 7.6], fileiras: 17, escadaNaBorda: i > 0, vomitorios: false })),
      CHAO(A(-54, 42.5), A(-60, 34)),
      /* À ESQUERDA, a cabeceira da visitante */
      { de: A(-60, 34), ate: A(-60, -34), ...DEG, dentro: FUN(60), fora: FUN(74), h: [1.6, 8.6], fileiras: 17, escadasEm: [-25, -8.4, 8.4, 25].map(v => A(-60, v)), vomitorios: false },
      CHAO(A(-60, -34), A(-54, -42.5)),
      /* EMBAIXO, a popular: cimento nas pontas e três blocos de cadeira no meio */
      ...[[-54, -36, 0], [-36, -18, 0], [-18, 0, 1], [0, 18, 1], [18, 36, 0], [36, 54, 0]].map(([a, b, c], i) => ({ de: A(a, -42.5), ate: A(b, -42.5), ...(c ? CAD(CZ, CZ2) : DEG), dentro: LAT(42.5), fora: LAT(65), h: [1.6, 13.2], fileiras: 27, escadaNaBorda: i > 0, vomitorios: false })),
      CHAO(A(54, -42.5), A(60, -36)) ] },
    /* o lance de cima da plateia, atrás das cabines */
    { dentro: LAT(60.6), fora: LAT(70.5), reto: true, h: [11, 15.6], fileiras: 11, corMureta: BR, frenteDe: 7.8, trechos: [
      ...[45, 22.5, 0, -22.5].map((u, i) => ({ de: A(u, 60.6), ate: A(u - 22.5, 60.6), ...CAD(i % 3 ? CZ : VD, i % 3 ? CZ2 : VD2), escadaNaBorda: i > 0, vomitorios: false, parapeito: 3 })), { de: A(-45, 60.6), ate: A(45, 60.6) + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: '#d6d2c8' },
  /* o telhado branco comprido, em pórticos de ferro que saem do fundo */
  lonas: [0, -0.4].map(d => ({ cobertura: true, cor: d ? '#a9aba8' : i => i % 6 ? '#eceeea' : '#d3d6d2', malha: Array.from({ length: 53 }, (_, i) => [47, 58, 73].map((v, k) => [-54 + i * 2.077, v, 21.6 - k * 0.7 + d])) })),
  laminas: Array.from({ length: 11 }, (_, i) => -52 + i * 10.4).map(u => ({ de: [u, 47.6], ate: [u, 48.6], esp: 0.45, cor: '#7f8a87', cobertura: true, perfil: [[0, 21], [23.6, 19.4], [23.6, 0], [25, 0], [25, 20.8], [0, 21.5]] })),
  refletores: [[-68, 53, 36], [68, 53, 36], [-68, -53, 36], [68, -53, 36]], refletorTipo: 'trelica',
  blocos: [
    /* as cabines entre os dois lances, a testeira do telhado e o prédio de trás */
    { u: 0, v: 58.8, w: 92, d: 3.2, h: 3, y: 7.6, cor: '#e2dfd6' }, ...PAINEIS([-45, 57.1], [45, 57.1], { n: 26, y: 8.4, h: 1.5, vao: 0.14, cor: '#27302f', esp: 0.2 }), { u: 0, v: 46.9, w: 108.4, d: 0.25, h: 1, y: 20.6, cor: '#4f7a63', cobertura: true },
    { u: 0, v: 74.4, w: 106, d: 5.6, h: 15.6, cor: '#d9d5cb' }, ...[3.4, 7, 10.6].flatMap(y => PAINEIS([-51, 77.3], [51, 77.3], { n: 24, y, h: 1.5, vao: 0.3, cor: '#4b5654', esp: 0.2 })), ...PAINEIS([-51, 77.3], [51, 77.3], { n: 12, y: 0, h: 2.6, vao: 0.6, cor: '#4f7a63', esp: 0.2 }),
    /* o placar eletrônico em cima do muro da visitante */
    { u: -76.4, v: 0, w: 0.8, d: 16, h: 5.6, y: 10, cor: '#1b1f22' }, { u: -75.9, v: 0, w: 0.2, d: 14.4, h: 4.2, y: 10.7, cor: '#2f4a5c' }, ...[-6.4, 6.4].map(v => ({ u: -76.6, v, w: 0.6, d: 0.6, h: 10.4, cor: '#7f8a87' })),
    /* o muro dos quatro cantos, com o portão */
    ...[[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b]) => MURO([[a * 58, b * (b > 0 ? 70 : 64)], [a * (a > 0 ? 82 : 75), b * 40]], 3, [[3, '#dcd8cd']], { pilar: [6, '#c9c5b9'], portoes: [[a * 69, b * 54, 5, '#4f7a63', 2.8]], arredores: true }).map(x => ({ ...x, casco: true })))
  ],
  vista: [-48, 12, -34, 12, 8, 52, 66],
  entorno: [
    /* o bairro inventado: as quatro ruas, as casas e dois prédios */
    { tipo: 'ruas', cor: '#69676a', lista: [[10, [[-260, -88], [260, -88]]], [10, [[-260, 100], [260, 100]]], [9, [[-100, -220], [-100, 220]]], [9, [[106, -220], [106, 220]]]] },
    { tipo: 'casas', u: 3, v: 124, nu: 13, nv: 2, passo: 14 },
    { tipo: 'casas', u: 3, v: -112, nu: 13, nv: 2, passo: 14 },
    { tipo: 'casas', u: 138, v: 6, nu: 3, nv: 12, passo: 14 },
    { tipo: 'casas', u: -132, v: 6, nu: 3, nv: 12, passo: 14 },
    { tipo: 'predio', u: 130, v: 118, w: 22, d: 16, h: 14, cor: '#c9b8a0', cor2: '#d9d5ca' },
    { tipo: 'predio', u: -122, v: -108, w: 18, d: 20, h: 18, cor: '#b7bfc4', cor2: '#d9d5ca' },
    { tipo: 'arvores', u: -88, v: 6, w: 10, d: 146, n: 9 },
    { tipo: 'arvores', u: 3, v: 90, w: 164, d: 5, n: 12 }
  ],
  entradas: { pontos: [{ k: 'entrada', de: 'casa', u: 90, v: 0 }, { k: 'entrada', de: 'casa', u: 6, v: -73 }, { k: 'entrada', de: 'visitante', u: -84, v: 0 }] },
  jogo: { mandante1: [-26, 26], mandante2: [252, 288], mandante3: [100, 124], visitante: [156, 204], tunelMandante: 0, tunelVisitante: 180, folgaPM: 4,
          fracao: { mandante1: 0.45, mandante2: 0.45, mandante3: 0.4, visitante1: 0.5, visitante2: 0.5, visitante3: 0.5 } }
};

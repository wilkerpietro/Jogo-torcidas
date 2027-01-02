/* O ESTÁDIO DE 10 MIL dos clubes de fora do Brasil (29/12/2026; a lista em clubes_de_fora.mjs). Não é nenhum estádio de verdade: é o tipo que se vê nas segundas divisões da Argentina, do Uruguai, do
   Chile e da Bolívia. Sem marca, escudo nem nome de clube; cor neutra (concreto, branco e azul acinzentado), porque a mesma imagem serve a 112 clubes. No quadro:
   · EM CIMA, a PLATEIA: degrau de cimento com o bloco de cadeiras do meio debaixo do telhado de zinco, com as cabines no alto;
   · EMBAIXO, a lateral baixa de cimento, da visitante: quase toda ela, porque da Libertadores vêm duas torcidas brasileiras grandes de uma vez (228 pessoas no teste de 29/12/2026 não couberam no canto);
   · À DIREITA, a POPULAR de trás do gol, a mais alta, com as escadas brancas;
   · À ESQUERDA, a cabeceira ABERTA: o muro caiado, o vestiário, o placar de lata e as árvores. */
import { MURO, PAINEIS } from '../fachada.mjs';
import { CLUBES_DE_FORA } from '../clubes_de_fora.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, LAT = b => ({ a: 120, b, r: 0.5 }), FUN = a => ({ a, b: 120, r: 0.5 });
const CIM = '#a8a59c', CIM2 = '#9c998f', BR = '#ebe9e2', AZ = '#5f7f9c', AZ2 = '#547390', ZINCO = '#b9bcba';
const I = { a: 59, b: 41.5, r: 0.5 };
const DEG = { cor: CIM, cor2: CIM2, padrao: 'mosaico', mistura: 0.35, semCadeiras: true, corEspelho: '#8f8c83', corEscada: BR, larguraEscada: 1.6, vomitorios: false, paredeAtras: true, corFachada: '#d9d5ca', corLado: '#c5c1b5', corredorFrente: 1.2 };
const CHAO = (de, ate) => ({ de, ate, tipo: 'passagem', cor: '#97917f', fora: { a: 66, b: 48, r: 6 } });
const P = (u0, u1, mais) => ({ de: A(u0, 41.5), ate: A(u1, 41.5), ...DEG, dentro: LAT(41.5), fora: LAT(54), h: [1.4, 6.4], fileiras: 14, corredor: 0, escadaNaBorda: true, ...mais });

export default {
  id: 'estadio-sul-10', nome: 'Estádio Municipal', clubes: CLUBES_DE_FORA[10], norte: 14, vazado: 0.4, folga: 24, arredoresPadrao: true,
  chao: { cor: '#8f8877' }, campo: { corMargem: '#5b8f4e' }, corMureta: BR, corAlambrado: '#7d8a90', muro: { cor: '#d9d5ca' },
  aneis: [
    { dentro: { a: 56.4, b: 38.2, r: 4 }, fora: I, reto: true, h: [0.15, 0.15], fileiras: 2, corredorFrente: 0, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#8c8a7c' }] },
    { dentro: I, fora: LAT(54), reto: true, h: [1.4, 6.4], trechos: [
      /* À DIREITA, a popular */
      { de: A(59, -34) - 360, ate: A(59, 34), ...DEG, dentro: FUN(59), fora: FUN(74.5), h: [1.4, 8.2], fileiras: 18, corredor: 0, escadasEm: [-24, -8, 8, 24].map(v => A(59, v)) },
      CHAO(A(59, 34), A(47, 41.5)),
      /* EM CIMA, a plateia, com as cadeiras no meio */
      P(47, 33), P(33, 19), P(19, 0, { semCadeiras: false, cor: AZ, cor2: AZ2, mistura: 0.3 }), P(0, -19, { semCadeiras: false, cor: AZ, cor2: AZ2, mistura: 0.3 }), P(-19, -33), P(-33, -47),
      CHAO(A(-47, 41.5), A(-59, 34)),
      /* À ESQUERDA, a cabeceira aberta */
      { de: A(-59, 34), ate: A(-59, -34), tipo: 'vazio' },
      CHAO(A(-59, -34), A(-49, -41.5)),
      /* EMBAIXO, a lateral baixa */
      { de: A(-49, -41.5), ate: A(47, -41.5), ...DEG, dentro: LAT(41.5), fora: LAT(54), h: [1.2, 6.2], fileiras: 14, corredor: 0, escadasEm: [-33, -17, 0, 16, 32].map(u => A(u, -41.5)) },
      CHAO(A(47, -41.5), A(59, -34)) ] }
  ],
  fachada: { cor: '#d9d5ca' },
  /* o telhado de zinco da plateia, em cima de sete colunas de ferro, e o beiral pintado */
  lonas: [0, -0.35].map(d => ({ cobertura: true, cor: d ? '#8d908d' : i => i % 3 ? ZINCO : '#aaadab', malha: Array.from({ length: 41 }, (_, i) => [43.6, 49, 57].map((v, k) => [-20 + i, v, 10.8 - k * 0.55 + d + (i % 2 ? 0.08 : 0)])) })),
  refletores: [[-34, 60, 24], [34, 60, 24], [-34, -58, 24], [34, -58, 24]], refletorTipo: 'concreto',
  blocos: [
    ...[-19.4, -13, -6.5, 0, 6.5, 13, 19.4].flatMap(u => [{ u, v: 55.4, w: 0.35, d: 0.35, h: 9.8, cor: '#6d7880' }, { u, v: 46.4, w: 0.22, d: 0.22, h: 7.6, y: 2.9, cor: '#6d7880' }]), { u: 0, v: 43.5, w: 40.4, d: 0.2, h: 0.7, y: 10.2, cor: '#4f6f8c', cobertura: true },
    /* as cabines da imprensa, no fundo do bloco coberto, e o prédio dos vestiários embaixo */
    { u: 0, v: 56.6, w: 26, d: 3, h: 9, cor: '#dedad0' }, ...PAINEIS([-12, 55], [12, 55], { n: 8, y: 7, h: 1.4, vao: 0.2, cor: '#2d343a', esp: 0.2 }), ...PAINEIS([-12, 58.2], [12, 58.2], { n: 9, y: 1.2, h: 1.6, vao: 0.4, cor: '#59646c', esp: 0.2 }),
    /* a cabeceira aberta: o muro caiado, o vestiário e o placar de lata em dois postes */
    ...MURO([[-70, 57], [-70, -54]], 3, [[0.8, '#5f7f9c'], [3, '#e6e2d6']], { pilar: [7, '#d2cdbf'], arredores: true }).map(b => ({ ...b, casco: true })), { u: -64.5, v: 29, w: 7, d: 16, h: 3.4, cor: '#e0dccf' }, { u: -64.5, v: 29, w: 7.8, d: 16.8, h: 0.25, y: 3.4, cor: '#9aa3a6' }, ...PAINEIS([-60.9, 34], [-60.9, 24], { n: 3, y: 0, h: 2.2, vao: 0.6, cor: '#4f6f8c', esp: 0.2 }),
    { u: -67, v: 0, w: 0.5, d: 11, h: 4.2, y: 4.2, cor: '#23272b' }, { u: -66.7, v: 0, w: 0.2, d: 9.6, h: 1.1, y: 6.6, cor: '#d9b84a' }, ...[-4.4, 4.4].map(v => ({ u: -67.3, v, w: 0.4, d: 0.4, h: 8.4, cor: '#6d7880' }))
  ],
  vista: [-40, 9, -30, 14, 5, 40, 62],
  entorno: [
    /* o bairro inventado: as quatro ruas, as casas e dois prédios */
    { tipo: 'ruas', cor: '#69676a', lista: [[10, [[-260, -76], [260, -76]]], [10, [[-260, 80], [260, 80]]], [9, [[-92, -220], [-92, 220]]], [9, [[96, -220], [96, 220]]]] },
    { tipo: 'casas', u: 2, v: 104, nu: 12, nv: 2, passo: 14 },
    { tipo: 'casas', u: 2, v: -100, nu: 12, nv: 2, passo: 14 },
    { tipo: 'casas', u: 128, v: 2, nu: 3, nv: 9, passo: 14 },
    { tipo: 'casas', u: -124, v: 2, nu: 3, nv: 9, passo: 14 },
    { tipo: 'predio', u: 120, v: 98, w: 22, d: 16, h: 14, cor: '#c9b8a0', cor2: '#d9d5ca' },
    { tipo: 'predio', u: -114, v: -96, w: 18, d: 20, h: 18, cor: '#b7bfc4', cor2: '#d9d5ca' },
    { tipo: 'arvores', u: -80, v: 2, w: 10, d: 114, n: 9 },
    { tipo: 'arvores', u: 2, v: 70, w: 146, d: 5, n: 12 }
  ],
  entradas: { pontos: [{ k: 'entrada', de: 'casa', u: 81, v: 6 }, { k: 'entrada', de: 'casa', u: 58, v: 64 }, { k: 'entrada', de: 'visitante', u: -30, v: -60 }] },
  jogo: { mandante1: [-26, 26], mandante2: [112, 137], mandante3: [44, 62], visitante: [223, 303], tunelMandante: 0, tunelVisitante: 250, folgaPM: 4,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.5, visitante3: 0.5 },
          lugar: { visitante1: 0.26, visitante2: 0.7, visitante3: 0.96 } }
};

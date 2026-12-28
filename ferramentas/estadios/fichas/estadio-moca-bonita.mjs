/* MOÇA BONITA (Proletário Guilherme da Silveira, Bangu, Rio de Janeiro; o
   Madureira saiu daqui em 16/11/2026 e manda no Conselheiro Galvão) — pelo satélite e pelas cinco fotos que o dono mandou (16/11/2026:
   "Veja mais imagens pra produzir melhor"): duas aéreas, a arquibancada do
   leste de frente e duas da tribuna. O campo corre quase norte-sul; no quadro
   o OESTE fica em cima e o NORTE à direita. Não achei mapa de setores.
   Estádio oval, antigo, baixo, com a margem de grama larga em volta do campo
   (uns 20 m nas laterais e 30 m atrás dos gols) e as PLACAS DE PUBLICIDADE
   pretas, baixas, rente ao campo (dono, 16/11/2026: "Retire esse alambrado
   preto rente ao campo. São placas de publicidade, você entendeu errado" — eu
   tinha lido a faixa preta das aéreas como cerca). O alambrado fica na beira
   das arquibancadas, em cima da mureta. A arquibancada é rasa, quase em toda
   a volta:
   · EM CIMA (oeste), a SOCIAL: em cima de um muro branco alto, as cadeiras
     amarelas com a faixa vermelha no meio e as escadas amarelas; no meio
     dela, por cima, a TRIBUNA coberta: o prédio branco de frisos vermelhos
     com dois lances de cadeira azul, as cabines de vidro, a laje branca de
     beirada vermelha e a armação de ferro em cima. Ao pé do muro, os bancos
     de reserva de cadeira azul com a marquise branca.
     (No satélite os blocos da social aparecem vermelhos e brancos, e eu tinha
     feito assim; as fotos do dono mostram cadeira amarela. Valem as fotos.)
   · À DIREITA (norte), a CURVA de cimento, que emenda na social e na
     arquibancada do leste.
   · EMBAIXO (leste), a arquibancada comprida de degrau de cimento cinza, com
     as três escadas amarelas, a mureta e o muro de trás brancos com os
     quadros vermelhos.
   · À ESQUERDA (sul), a outra CURVA de cimento, com as escadinhas amarelas,
     solta das duas laterais (os vãos dos cantos são de chão), com o muro
     branco atrás.
   AS TORCIDAS (escolhas minhas, sem fonte): a Super Bangu no meio da
   arquibancada do leste; a visitante na curva do sul. */
import { MURO as MURAR, PAINEIS } from '../fachada.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const CIM = '#77767a', CIM2 = '#828185', VM = '#c8372d', AM = '#e3c23a', AZ = '#2f4f9e', BR = '#eeece6';
/* a beira de dentro (o fim da grama) e o fundo: do leste e da curva norte (8,5 m), da social (7,5 m) e da curva sul (10 m) */
const I = { a: 84, b: 53, r: 40 }, C = d => ({ a: 84 + d, b: 53 + d, r: 40 + d });
const F = C(8.5), F_SOCIAL = C(7.5), F_SUL = C(10);
const CIMENTO = (de, ate, mais) => ({ de, ate, cor: CIM, cor2: CIM2, padrao: 'mosaico', mistura: 0.35, semCadeiras: true, corredor: 0, escadaNaBorda: true, corEscada: AM,
  vomitorios: false, paredeAtras: true, corFachada: BR, ...mais });
/* a social: cadeira amarela com a faixa vermelha no meio, em cima do muro branco alto */
const SOCIAL = (u0, u1, escada) => ({ de: A(u0, 53), ate: A(u1, 53), fora: F_SOCIAL, h: [2.6, 5.6], fileiras: 7, padrao: 'fracoes', fracoes: [[0.43, AM], [0.58, VM], [1, AM]],
  corredor: 0, escadaNaBorda: !!escada, corEscada: '#d9a92a', vomitorios: false, paredeAtras: true, corFachada: BR, corMureta: BR });
const CHAO = (de, ate) => ({ de, ate, tipo: 'passagem', cor: '#8a857b' });
const L0 = A(-55, -53) - 360, SUL0 = 151, SUL1 = 212;

export default {
  id: 'estadio-moca-bonita', nome: 'Moça Bonita', clubes: ['bangu'], norte: 358.6, vazado: 0.3, folga: 22,
  chao: { cor: '#817d74' },
  campo: { corMargem: '#4f8f52' },
  corMureta: BR,
  aneis: [
    { dentro: I, fora: F, reto: true, h: [1, 4.2], fileiras: 9,
      trechos: [
        /* EMBAIXO (leste): a arquibancada comprida, em quatro blocos entre as escadas amarelas */
        CIMENTO(L0, A(-42.5, -53) - 360, { escadaNaBorda: false }), CIMENTO(A(-42.5, -53) - 360, A(-1, -53) - 360), CIMENTO(A(-1, -53) - 360, A(41, -53) - 360),
        /* À DIREITA (norte): a curva, com as escadas onde ficam as caixas amarelas de acesso */
        CIMENTO(A(41, -53) - 360, -30), CIMENTO(-30, 0), CIMENTO(0, 26), CIMENTO(26, 54), CIMENTO(54, A(31.7, 53)),
        /* EM CIMA (oeste): a social, de cadeira amarela, em blocos entre as escadas */
        SOCIAL(31.7, 14, true), SOCIAL(14, 0, true), SOCIAL(0, -14, true), SOCIAL(-14, -28, true), SOCIAL(-28, -43.3, true), SOCIAL(-43.3, -55, true),
        /* o canto sudoeste, de chão */
        CHAO(A(-55, 53), SUL0),
        /* À ESQUERDA (sul): a curva de cimento, com as escadinhas amarelas (dono, 16/11/2026: "Faltou as escadinhas amarelas na
           arquibancada do lado esquerdo") */
        CIMENTO(SUL0, SUL1, { fora: F_SUL, h: [1, 4.8], fileiras: 10, corredor: 24, escadaNaBorda: false }),
        /* o canto sudeste, de chão */
        CHAO(SUL1, L0 + 360)
      ] },
    /* A TRIBUNA, por cima do meio da social: os dois lances de cadeira azul no prédio branco de frisos vermelhos */
    { dentro: F_SOCIAL, fora: C(14.5), reto: true, h: [6.8, 9.6], fileiras: 6, corredorFrente: 1.2, corMureta: VM,
      trechos: [
        { de: A(14, 60.5), ate: A(-14, 60.5), cor: AZ, cor2: '#3a5cb0', padrao: 'mosaico', mistura: 0.2, corredor: 0, escadaNaBorda: false, vomitorios: false,
          paredeAtras: true, corFachada: BR, parapeito: 3.4 },
        { de: A(-14, 60.5), ate: A(14, 60.5) + 360, tipo: 'vazio' }] }
  ],
  /* a laje branca da tribuna, de beirada vermelha (sem sombra nas vistas de conferência) */
  telhados: [{ y: 13.2, h: 0.5, cor: '#f1efe9', sombra: false, pontos: [[-16.5, 57.5], [16.5, 57.5], [16.5, 70], [-16.5, 70]] }],
  fachada: { cor: BR },
  refletores: [[65, -43, 26], [-67, 45, 26], [65, 44, 26], [-66, -44, 26]],
  blocos: [
    /* A RUA (fotos da rua, 2025): o quarteirão inteiro é fechado por um paredão claro de uns 5 m, com o alto manchado e as telhas em bico; no canto da visitante, a torre estreita de
       concreto, o portão vermelho e o trecho de mural, aqui em faixas lisas de cor */
    ...MURAR([[-92, 76.8], [40, 75.4]], 5, [[3.9, '#ece4d6'], [4.05, '#b5453c'], [5, '#8d887c']], { pilar: [14, '#d9d1c2'], portoes: [[-80, 76.6, 7, '#a83a34', 3.6]] }), ...PAINEIS([-90, 76.8], [38, 75.4], { n: 44, y: 5, h: 0.5, vao: 0.5, cor: '#7d786d', esp: 0.4 }),
    ...MURAR([[-93.4, 66], [-93.4, -44], [-90, -58]], 4, [[4, '#e9e2d6']], { pilar: [12, '#d5cec0'], portoes: [[-93.4, -50, 5, '#a83a34', 3.4]] }), { u: -92.4, v: -43.6, w: 2.6, d: 2, h: 9.4, cor: '#a9a49a', casco: false, arredores: false },
    ...MURAR([[-88, -64.6], [104, -64.6]], 5, [[3.4, '#efe8da'], [5, '#d5cdbd']], { pilar: [16, '#ddd5c6'], portoes: [[0, -64.6, 7, '#8f3a34', 3.6]] }), ...PAINEIS([-84, -64.9], [-44, -64.9], { n: 9, y: 0.4, h: 2.8, vao: 0.06, cores: ['#2b2b2d', '#c9c4ba', '#8f3a34', '#c9803a', '#2b2b2d'], esp: 0.3, mais: { casco: false, arredores: false } }),
    /* as placas de publicidade pretas, baixas, rente ao campo: no lado leste e atrás dos dois gols (as aéreas do dono) */
    { u: 0, v: -38, w: 112, d: 0.4, h: 0.9, cor: '#16171a' }, { u: 57.5, v: 0, w: 0.4, d: 60, h: 0.9, cor: '#16171a' }, { u: -57.5, v: 0, w: 0.4, d: 60, h: 0.9, cor: '#16171a' },
    /* os bancos de reserva de cadeira azul com a marquise branca, ao pé do muro da social */
    { u: -22, v: 51.6, w: 14, d: 2.2, h: 0.9, cor: AZ }, { u: -22, v: 51.8, w: 15, d: 2.6, h: 0.25, y: 2.3, cor: '#f1efe9' },
    { u: 20, v: 51.6, w: 14, d: 2.2, h: 0.9, cor: AZ }, { u: 20, v: 51.8, w: 15, d: 2.6, h: 0.25, y: 2.3, cor: '#f1efe9' },
    /* a tribuna: a beirada vermelha da laje, as paredes laterais e a armação de ferro em cima */
    { u: 0, v: 57.4, w: 33, d: 0.5, h: 0.6, y: 13.1, cor: VM, cobertura: true },
    { u: -15.2, v: 64.5, w: 1, d: 9, h: 13, cor: BR }, { u: 15.2, v: 64.5, w: 1, d: 9, h: 13, cor: BR },
    { u: 0, v: 64, w: 12, d: 5.5, h: 0.25, y: 16.6, cor: '#4a4c50', cobertura: true },
    ...[[-5.8, 61.5], [5.8, 61.5], [-5.8, 66.5], [5.8, 66.5]].map(([u, v]) => ({ u, v, w: 0.25, d: 0.25, h: 3, y: 13.7, cor: '#4a4c50', cobertura: true })),
    /* os prédios do clube atrás da social */
    { u: -34, v: 67, w: 24, d: 9, h: 7, cor: '#b9b7b0' }, { u: 30, v: 67, w: 22, d: 9, h: 7, cor: '#a9a9a4' },
    /* a casinha do canto sudeste */
    { u: -57.5, v: -45.5, w: 6, d: 6, h: 3.5, cor: '#9a968e' }
  ],
  /* a câmera de uma foto do dono: do campo, de frente pra tribuna */
  vista: [0, 5, 6, 0, 7, 62],
  entorno: [
    /* o quarteirão pelo satélite de perto (26/12/2026): as quatro ruas arborizadas, a praça da esquerda, o campo de grama sintética e as casas coladas */
    { tipo: 'ruas', cor: '#74716f', lista: [[11, [[-220, 86], [70, 84], [112, 78]]], [11, [[-220, -72], [116, -72], [220, -76]]], [10, [[-100, 200], [-100, -200]]], [10, [[92, 170], [122, 80], [120, 20], [113, -76], [108, -200]]], [9, [[122, 74], [152, 40], [190, 10]]]] },
    { tipo: 'quadra', u: 101, v: 51, w: 22, d: 42, cor: '#2f6b58' }, { tipo: 'grama', u: 100, v: -8, w: 14, d: 70, cor: '#66804a' }, { tipo: 'piso', pts: [[-94, 74], [-54, 74], [-58, 48], [-94, 48]], padrao: 'liso', cor: '#77736f' }, { tipo: 'piso', pts: [[-92, -42], [-66, -40], [-54, -58], [-88, -60]], padrao: 'liso', cor: '#a39782' }, { tipo: 'piso', pts: [[-176, 78], [-108, 78], [-108, -64], [-176, -64]], padrao: 'liso', cor: '#a08a6c' }, { tipo: 'grama', u: -140, v: 30, w: 50, d: 60, cor: '#637a45' }, { tipo: 'predio', u: -160, v: -10, w: 36, d: 16, h: 7, cor: '#bdb9b1', cor2: '#d9d5ca' }, { tipo: 'piso', pts: [[130, -90], [150, -80], [152, -92], [134, -106]], padrao: 'liso', cor: '#a7a199' },
    { tipo: 'casas', u: -8, v: 108, nu: 11, nv: 2, passo: 14 }, { tipo: 'casas', u: 0, v: 136, nu: 12, nv: 1, passo: 14 }, { tipo: 'predio', u: -138, v: 114, w: 60, d: 40, h: 7, cor: '#97938c', cor2: '#d9d5ca' }, { tipo: 'casas', u: -8, v: -98, nu: 13, nv: 3, passo: 13 }, { tipo: 'casas', u: -142, v: -98, nu: 4, nv: 3, passo: 14 }, { tipo: 'predio', u: 148, v: 14, w: 30, d: 60, h: 9, cor: '#c6c2ba', cor2: '#d9d5ca' }, { tipo: 'predio', u: 134, v: -36, w: 14, d: 30, h: 8, cor: '#5f6580', cor2: '#d9d5ca' }, { tipo: 'predio', u: 162, v: -46, w: 22, d: 28, h: 8, cor: '#b9c0c4', cor2: '#d9d5ca' }, { tipo: 'predio', u: 150, v: -122, w: 70, d: 12, h: 12, cor: '#c98a5c', cor2: '#e3dccd', giro: 32 },
    { tipo: 'arvores', u: -20, v: 78, w: 170, d: 6, n: 26 }, { tipo: 'arvores', u: 10, v: -66, w: 180, d: 6, n: 26 }, { tipo: 'arvores', u: -106, v: 6, w: 8, d: 130, n: 24 }, { tipo: 'arvores', u: -140, v: 20, w: 56, d: 100, n: 56 }, { tipo: 'arvores', u: -76, v: -68, w: 24, d: 14, n: 9 }, { tipo: 'arvores', u: 84, v: 122, w: 26, d: 34, n: 17 }, { tipo: 'arvores', u: 156, v: 96, w: 34, d: 70, n: 40 }, { tipo: 'arvores', u: 101, v: 24, w: 14, d: 8, n: 4 }, { tipo: 'arvores', u: 140, v: -96, w: 44, d: 36, n: 24 }, { tipo: 'arvores', u: 159, v: -20, w: 14, d: 12, n: 4 }, { tipo: 'arvores', u: -100, v: 124, w: 12, d: 30, n: 7 }, { tipo: 'arvores', u: 112, v: 62, w: 6, d: 40, n: 6 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o portão do canto de cima à esquerda, no pátio dos carros; a casa 2, a rua de baixo,
     atrás da arquibancada do leste; a visitante, o portão do canto de baixo à esquerda, que dá na curva do sul. Pra sessão dos arredores */
  entradas: { rumo: 358.6, centro: [-22.8725, -43.45656], meioDoCampo: [1.5, 3], pontos: [{ k: 'entrada', de: 'bangu', u: -80, v: 76 }, { k: 'entrada', de: 'bangu', u: 0, v: -64 }, { k: 'entrada', de: 'visitante', u: -92, v: -52 }] },
  jogo: { mandante1: [258, 282], mandante2: [100, 125], mandante3: [-20, 20], visitante: [166, 194], tunelMandante: 270, tunelVisitante: 180, folgaPM: 3,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { super_bangu: 'mandante1' } }
};

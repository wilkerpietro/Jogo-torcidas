/* MARIZÃO (Estádio Antônio Mariz, Sousa, em Sousa-PB) — pelas três fotos que o
   dono mandou (17/11/2026: "Vamos pro estádio do Sousa, ele vai ter estádio
   próprio agora"; uma de dentro, uma de drone da arquibancada principal e uma
   aérea) e pelo satélite (o do Google), de onde saíram as medidas. O campo corre
   de norte a sul; no quadro o SUL fica à direita e o LESTE em cima.
   Três arquibancadas de degrau pintado de VERDE, com as escadas brancas e a
   mureta amarela, e um fundo sem arquibancada:
   · EMBAIXO (oeste), a PRINCIPAL, de 108 m por 23 de fundura: nas duas pontas,
     um lance só, até o alto; no meio (52 m), o lance de baixo e, por cima dele,
     a tribuna de cadeiras verde-claras debaixo do telhado branco, com o prédio
     branco das cabines atrás. O degrau dela é pintado em ZIGUE-ZAGUE verde e
     branco (a foto de dentro); os bancos de reserva ficam ao pé;
   · EM CIMA (leste), a outra lateral, comprida e rasa (9 m), verde, de escadas
     brancas juntas umas das outras;
   · À DIREITA (sul), atrás do gol, a de 84 m por 10, igual;
   · À ESQUERDA (norte), atrás do outro gol, só o muro amarelo com as placas.
   ESTIMADO: as alturas; o desenho do zigue-zague (a foto mostra de perto um
   pedaço) e se ele vale na principal inteira (pus); a largura da tribuna e do
   telhado (52 m, pela aérea; o satélite é anterior ao telhado); as escadas cor
   de vinho que a aérea mostra entre as brancas não entraram; as torres de luz.
   AS TORCIDAS (escolha minha): a Força Alviverde no meio da lateral do leste,
   com o apoio nas duas pontas da principal; a visitante atrás do gol. */
import { MURO as MURAR, PAINEIS } from '../fachada.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const VERDE = '#3f9a5f', VERDE2 = '#378d55', BRANCO = '#f0f0ec', AMARELO = '#e0b63a', CLARO = '#8fc9a3';
/* a beira da grama e os fundos */
const I = { a: 55.5, b: 46.5, r: 0.5 };
const LAT = b => ({ a: 55.5, b, r: 0.5 }), FUN = a => ({ a, b: 46.5, r: 0.5 });
const DEGRAU = { cor: VERDE, cor2: VERDE2, padrao: 'mosaico', mistura: 0.2, semCadeiras: true, espelhoPintado: true, corEscada: BRANCO, corredor: 7, vomitorios: false,
  paredeAtras: true, corFachada: BRANCO, corLado: BRANCO, parapeito: 1.3, corMureta: AMARELO };
/* o zigue-zague verde e branco da principal: faixas brancas que sobem e descem ao longo do comprimento (`L` × `F` metros) */
const ZIGUE = (L, F) => (x, y) => { const t = (x * L / 6.4) % 1, tri = Math.abs(t * 2 - 1), q = ((y * F + tri * 2.6) / 4.8) % 1; return q < 0.4 ? BRANCO : null; };
/* a principal: de u = -52 a u = 55,5; a tribuna, no meio, de -26 a 26 */
const P0 = -52, P1 = 55.5, T0 = -26, T1 = 26, B = -46.5;
const PONTA = (u0, u1) => ({ de: A(u0, B), ate: A(u1, B), fora: LAT(70), h: [1.4, 12.4], fileiras: 24, ...DEGRAU, corredor: 13, pinta: ZIGUE(u1 - u0, 23.5) });
const MURO = (pts, h, c) => pts.slice(1).map((b, i) => { const a = pts[i], du = b[0] - a[0], dv = b[1] - a[1];
  return { u: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, w: Math.hypot(du, dv) + 0.4, d: 0.4, h, cor: c, giro: Math.atan2(dv, du) / RAD }; });

export default {
  id: 'estadio-marizao', nome: 'Marizão', clubes: ['sousa'], norte: 180.5, vazado: 0.3, folga: 22,
  chao: { cor: '#a39a86' },
  campo: { corMargem: '#5f9a50' },
  corMureta: AMARELO, corAlambrado: '#3a6b4a',
  aneis: [
    /* a grama em volta do campo */
    { dentro: { a: 54, b: 36, r: 0.5 }, fora: I, reto: true, h: [0.12, 0.12], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#5f9a50' }] },
    { dentro: I, fora: LAT(57), reto: true, h: [1.2, 5.8], fileiras: 10, corredorFrente: 1.6,
      trechos: [
        /* À DIREITA (sul), atrás do gol */
        { de: A(55.5, -41.8) - 360, ate: A(55.5, 41.8), fora: FUN(67), h: [1.2, 6.2], fileiras: 11, ...DEGRAU },
        { de: A(55.5, 41.8), ate: A(55.5, 46.5), tipo: 'vazio' },
        /* EM CIMA (leste), a lateral comprida e rasa */
        { de: A(55.5, 46.5), ate: A(-55.5, 46.5), ...DEGRAU },
        /* À ESQUERDA (norte): só o muro */
        { de: A(-55.5, 46.5), ate: A(P0, B), tipo: 'vazio' },
        /* EMBAIXO (oeste), a PRINCIPAL: a ponta, o lance de baixo da tribuna, a outra ponta */
        PONTA(P0, T0),
        { de: A(T0, B), ate: A(T1, B), h: [1.4, 6.2], fileiras: 11, ...DEGRAU, corredor: 13, pinta: ZIGUE(T1 - T0, 10.5), parapeito: 0.4 },
        PONTA(T1, P1),
        { de: A(P1, B), ate: A(55.5, -41.8), tipo: 'vazio' }
      ] },
    /* a TRIBUNA, por cima do meio da principal: as cadeiras verde-claras debaixo do telhado branco */
    { dentro: LAT(57), fora: LAT(66), reto: true, h: [7.8, 11.6], fileiras: 8, corredorFrente: 1.4, corMureta: BRANCO,
      trechos: [
        { de: 0, ate: A(T0, -57), tipo: 'vazio' },
        { de: A(T0, -57), ate: A(T1, -57), cor: CLARO, cor2: '#7fbd95', padrao: 'mosaico', mistura: 0.3, pisoPintado: true, corredor: 13, corEscada: BRANCO, vomitorios: false,
          paredeAtras: true, corFachada: BRANCO, corLado: BRANCO, parapeito: 1,
          cobertura: { h: 17.4, larg: 10.4, avanco: 7, cai: 0.5, cor: '#eeeeea', cor2: '#e2e2de', listras: true, corBaixo: '#c9c9c4', trelica: false, corPilar: '#d9d9d4', pelaColuna: true } },
        { de: A(T1, -57), ate: 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: BRANCO },
  refletores: [[-28, 60, 26], [28, 60, 26], [-40, -74, 26], [44, -74, 26]],
  blocos: [
    /* A RUA (fotos da rua, 2019 e 2022): as costas do prédio são verdes, com os quatro andares de janelas na torre da ponta, a marquise branca da entrada e o portão de ripas; na rua larga da
       esquerda, o paredão amarelo; na rua de cima, o muro branco manchado */
    { u: 0, v: -73, w: 50.4, d: 0.4, h: 16.7, cor: '#2f6d48' }, ...[-25.2, 25.2].map(u => ({ u, v: -69.6, w: 0.4, d: 7, h: 16.7, cor: '#2c6644' })), { u: 21, v: -73.4, w: 8.4, d: 0.6, h: 16.7, cor: '#275c3d' }, ...[2.4, 5.8, 9.2, 12.6].map(y => ({ u: 21, v: -73.8, w: 6.4, d: 0.3, h: 1.9, y, cor: '#3b464a' })), { u: 0, v: -73.3, w: 7, d: 0.4, h: 3.2, cor: '#1d4a30' }, { u: 0, v: -75.4, w: 9, d: 4.6, h: 1.1, y: 3.3, cor: '#ecece7' }, ...[-3.8, 3.8].map(u => ({ u, v: -77.2, w: 0.25, d: 0.25, h: 3.3, cor: '#ecece7' })), { u: -13, v: -73.3, w: 10, d: 0.4, h: 4, cor: '#26583a' },
    { u: 0, v: -77.85, w: 0.2, d: 6, h: 0.8, y: 3.45, giro: -90, cor: '#ecece7', texto: 'SOUSA', textoFace: true, corTexto: '#24583a', textoAltura: 0.8, textoLargura: 0.6 },
    ...MURAR([[-69.6, -44], [-77, -6], [-86, 40], [-92, 74]].map(([u, v]) => [u + 11, v]), 4.6, [[0.5, '#c9b78f'], [4.6, '#d9b368']], { pilar: [12, '#c7a45c'], portoes: [[-65.5, -10, 5, '#7a6a4a', 3.4]] }), ...MURAR([[-30, 99], [20, 95.6], [92, 80]], 3, [[3, '#dcdad3']], { pilar: [8, '#c9c7bf'], portoes: [[52, 88, 6, '#8f9a9c', 2.8]] }),
    /* o prédio branco das cabines, atrás da tribuna, com as duas fiadas de janelas */
    { u: 0, v: -69.5, w: 50, d: 6.6, h: 16.6, cor: BRANCO },
    { u: 0, v: -66.1, w: 46, d: 0.2, h: 1.4, y: 12.4, cor: '#2f4a3a' }, { u: 0, v: -66.1, w: 46, d: 0.2, h: 1.2, y: 14.6, cor: '#2f4a3a' },
    /* os bancos de reserva verdes e amarelos, ao pé da principal */
    { u: -19, v: -43, w: 9, d: 2.2, h: 2.1, cor: '#2f7d4a' }, { u: 19, v: -43, w: 9, d: 2.2, h: 2.1, cor: '#2f7d4a' }, { u: 0, v: -43.4, w: 5, d: 1.8, h: 2, cor: AMARELO },
    /* À ESQUERDA (norte): o muro amarelo com as placas de publicidade, e a casinha por trás */
    ...MURO([[-57.5, -47], [-57.5, 57.4]], 3.2, AMARELO),
    ...['#e9e9e4', '#1d2c5e', '#b3262b', '#e9e9e4', '#2f6fc4', '#d9b62a', '#e9e9e4', '#b3262b'].map((cor, i) => ({ u: -57.2, v: -38 + 10.8 * i, w: 0.2, d: 9, h: 1.3, y: 0.2, cor })),
    { u: -64, v: 5, w: 8, d: 10, h: 3.6, cor: '#c9c6bb' }
  ],
  /* a câmera da aérea do dono: do alto, por cima da principal, olhando a lateral do leste */
  vista: [2, 78, -112, 0, 0, 8],
  entorno: [
    /* em volta, pelo satélite de perto (26/12/2026): a rua larga da esquerda, a rua de cima, as casas de telha, o ginásio de telhado redondo e a escola */
    { tipo: 'ruas', cor: '#7b756e', lista: [[12, [[-108, 170], [-96, 110], [-78, 26], [-56, -74], [-34, -170]]], [6, [[-170, 100], [-130, -30], [-96, -170]]], [9, [[-98, 122], [20, 108], [220, 60]]], [7, [[-118, -74], [-66, -62]]], [6, [[42, 104], [44, 170]]], [6, [[110, 86], [112, 170]]]] },
    { tipo: 'piso', pts: [[-48, -72], [66, -72], [66, -110], [-34, -112]], padrao: 'liso', cor: '#a39178' }, { tipo: 'piso', pts: [[62, 92], [168, 62], [168, 20], [80, 20], [62, 40]], padrao: 'liso', cor: '#77654c' }, { tipo: 'piso', pts: [[76, 18], [168, 18], [168, -52], [76, -52]], padrao: 'liso', cor: '#7f6f52' }, { tipo: 'piso', pts: [[76, -24], [104, -24], [104, -44], [76, -44]], padrao: 'liso', cor: '#b9b2a4' }, { tipo: 'piso', pts: [[114, -26], [143, -26], [143, -45], [114, -45]], padrao: 'liso', cor: '#b9b2a4' }, { tipo: 'grama', u: 86, v: -98, w: 24, d: 70, cor: '#6f7a4c' }, { tipo: 'piso', pts: [[-34, 104], [58, 92], [58, 64], [-34, 64]], padrao: 'liso', cor: '#8f8168' },
    { tipo: 'predio', u: 40, v: -97, w: 38, d: 24, h: 10, cor: '#c3c8cd', cor2: '#aeb3b9' }, { tipo: 'predio', u: 99, v: 1, w: 33, d: 22, h: 8, cor: '#a4a9b0', cor2: '#c9c5ba' }, { tipo: 'predio', u: 126, v: 14, w: 76, d: 4, h: 4, cor: '#b9b2a4', cor2: '#c9c5ba', giro: -3 }, { tipo: 'predio', u: -57, v: 97, w: 36, d: 11, h: 5, cor: '#b2694a', cor2: '#d9d3c6', giro: 10 }, { tipo: 'predio', u: -53, v: 74, w: 38, d: 11, h: 5, cor: '#b2694a', cor2: '#d9d3c6', giro: 12 }, { tipo: 'predio', u: -70, v: 85, w: 10, d: 30, h: 5, cor: '#a96245', cor2: '#d9d3c6' }, { tipo: 'predio', u: 0, v: 86, w: 16, d: 12, h: 5, cor: '#a8a397', cor2: '#d9d3c6' }, ...[0, 1, 2, 3].map(i => ({ tipo: 'predio', u: 108 + i * 17, v: -98, w: 11, d: 72, h: 5, cor: i % 2 ? '#b97250' : '#c17c58', cor2: '#d9d3c6' })), { tipo: 'predio', u: -10, v: 124, w: 26, d: 18, h: 7, cor: '#dedcd6', cor2: '#c9c5ba', giro: -7 }, { tipo: 'predio', u: 20, v: 120, w: 26, d: 18, h: 7, cor: '#d0d2d2', cor2: '#c9c5ba', giro: -9 },
    { tipo: 'casas', u: -108, v: 36, nu: 2, nv: 9, passo: 13 }, { tipo: 'casas', u: -154, v: 0, nu: 2, nv: 9, passo: 13 }, { tipo: 'casas', u: -84, v: -106, nu: 3, nv: 4, passo: 13 }, { tipo: 'casas', u: -134, v: -116, nu: 3, nv: 3, passo: 13 }, { tipo: 'casas', u: 76, v: 122, nu: 4, nv: 2, passo: 13 }, { tipo: 'casas', u: 142, v: 112, nu: 4, nv: 3, passo: 13 }, { tipo: 'casas', u: -2, v: -128, nu: 2, nv: 1, passo: 15 },
    { tipo: 'arvores', u: -80, v: -8, w: 5, d: 90, n: 13 }, { tipo: 'arvores', u: -8, v: 74, w: 24, d: 12, n: 7 }, { tipo: 'arvores', u: 32, v: 76, w: 16, d: 14, n: 6 }, { tipo: 'arvores', u: -88, v: 100, w: 12, d: 18, n: 5 }, { tipo: 'arvores', u: 70, v: 20, w: 4, d: 60, n: 6 }, { tipo: 'arvores', u: 128, v: 2, w: 10, d: 14, n: 5 }, { tipo: 'arvores', pts: [[158, 34, 5], [154, -30, 5], [66, -104, 5], [18, -112, 5], [80, -120, 5], [-68, -96, 4]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o pátio de baixo, atrás da arquibancada principal; a casa 2, a rua larga da esquerda; a
     visitante, a rua de cima, pelo canto. Pra sessão dos arredores */
  entradas: { rumo: 180.5, centro: [-6.755995, -38.223241], meioDoCampo: [0.5, 3.5], pontos: [{ k: 'entrada', de: 'sousa', u: 0, v: -84 }, { k: 'entrada', de: 'sousa', u: -66, v: -10 }, { k: 'entrada', de: 'visitante', u: 62, v: 62 }] },
  jogo: { mandante1: [76, 104], mandante2: [296, 318], mandante3: [224, 244], visitante: [-20, 20], tunelMandante: 262, tunelVisitante: 278, folgaPM: 3,
          fracao: { mandante1: 0.68, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { forca_alviverde: 'mandante1' } }
};

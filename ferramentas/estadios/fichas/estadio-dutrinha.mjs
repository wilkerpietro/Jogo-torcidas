/* DUTRINHA (Estádio Presidente Eurico Gaspar Dutra; Mixto, Cuiabá, Centro
   Sul) — pelo satélite (a planta) e pelas quatro fotos que o dono mandou
   (16/11/2026: "segue imagens melhores do dutrinha"): a principal vista do
   gramado, duas aéreas (uma de dia, uma de noite) e uma aérea por trás da
   principal. O campo corre de sudoeste a nordeste; no quadro o NOROESTE fica
   em cima e o NORDESTE à direita. Estádio pequeno, tombado, VERDE E BRANCO,
   de duas arquibancadas, uma de cada lado do campo, e muro nos dois fundos:
   · EM CIMA (noroeste), a PRINCIPAL: degrau de cimento pintado de branco,
     elevada em cima das salas (parede verde na frente), com o TELHADO VERDE
     de metal sobre a parte de trás e a TRIBUNA branca com o nome do estádio
     no meio; por trás, o prédio branco de base verde. Ao pé dela, os bancos
     de reserva e a grade verde.
   · EMBAIXO (sudeste), a arquibancada baixa descoberta, de degrau pintado de
     VERDE, do comprimento do campo, com as casinhas brancas atrás.
   · À ESQUERDA (sudoeste), o muro de placas de cimento; À DIREITA
     (nordeste), o muro branco de base verde. Só muro, sem arquibancada.
   · Três postes de refletores de cada lado; a torre de tijolo atrás da
     principal.
   AS FOTOS SÃO DE DUAS ÉPOCAS: duas mostram a principal descoberta, só com
   a tribuna (e é assim que o satélite a mostra); as outras duas, a de noite
   com os refletores novos entre elas, mostram o telhado verde. Fiz COM o
   telhado verde, que me parece o estado mais novo; não tenho data.
   (Na primeira versão, só pelo satélite, a principal saiu com seis metros
   de fundo e de cimento: eu tinha lido os degraus brancos de cima como o
   telhado de um prédio.)
   O QUE É ESTIMADO: as alturas, quanto do fundo o telhado cobre, a posição
   da tribuna e dos postes, a torre de tijolo. Não achei mapa de setores.
   AS TORCIDAS (escolhas minhas, sem fonte): a Boca Suja na arquibancada
   verde do sudeste; a visitante na ponta sudoeste da principal. */
import { MURO as MURAR, PAINEIS } from '../fachada.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const LAT = b => ({ a: 112, b, r: 0.5 });
const BR = '#eeeeea', BR2 = '#e3e3de', VD = '#1f7a55', VDC = '#4fa884', VDT = '#2f9a68', MUR = '#ecebe5';
/* um MURO por uma linha de pontos: um bloco fino girado em cada trecho */
const MURO = (pts, h = 2.8, cor = MUR, d = 0.4) => pts.slice(1).map((b, i) => { const a = pts[i], du = b[0] - a[0], dv = b[1] - a[1];
  return { u: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, w: Math.hypot(du, dv) + d, d, h, cor, giro: Math.atan2(dv, du) / RAD }; });
/* o muro branco de base verde */
const MUROVB = pts => [...MURO(pts), ...MURO(pts, 1, VD, 0.55)];
/* a principal: degrau branco, elevada, com o telhado verde na parte de trás */
const PRINC = { cor: BR, cor2: BR2, padrao: 'mosaico', mistura: 0.35, semCadeiras: true, corEspelho: '#cfcfc9', corEscada: '#dcdcd6', vomitorios: false, paredeAtras: true, corFachada: BR, corMureta: VD, parapeito: 2.2 };
const TELHADO = { pelaColuna: true, h: 13.6, larg: 11.5, avanco: 0.3, cai: 1.5, cor: VDT, cor2: '#2a8c5e', listras: true, corTrelica: '#e9e9e4', corPilar: '#e9e9e4' };
/* a do sudeste: degrau verde, baixa */
const VERDE = { cor: '#3f9e73', cor2: '#389268', padrao: 'mosaico', mistura: 0.4, semCadeiras: true, corEspelho: '#2f8059', corEscada: '#dcdcd6', vomitorios: false, paredeAtras: true, corFachada: BR, corMureta: VDC, parapeito: 1.4 };

export default {
  id: 'estadio-dutrinha', nome: 'Dutrinha', clubes: ['mixto', 'uniao-rondonopolis'], norte: 43.1, vazado: 0.3, folga: 26,
  chao: { cor: '#9c968a' },
  campo: { corMargem: '#4f9a4c' },
  corMureta: VDC, corAlambrado: '#3f9e73',
  alambrado: { cor: '#3f9e73', corBase: VDC },
  aneis: [
    /* a faixa em volta do gramado, com a grade verde: é por ela que se passa de uma arquibancada à outra */
    { dentro: { a: 57, b: 38, r: 0.5 }, fora: { a: 59.5, b: 40.5, r: 0.5 }, reto: true, h: [0.15, 0.15], corredorFrente: 0, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#8fa184' }] },
    { dentro: LAT(40.5), fora: LAT(56.5), reto: true, andarReto: true, h: [2.4, 9.6], corredorFrente: 1,
      trechos: [
        /* EM CIMA (noroeste): a principal, em três panos: os dois de telhado verde e o do meio, da tribuna */
        { ...PRINC, de: A(54, 40.5), ate: A(7, 40.5), corredor: 15.6, cobertura: TELHADO },
        { ...PRINC, de: A(7, 40.5), ate: A(-15, 40.5), corredor: 0 },
        { ...PRINC, de: A(-15, 40.5), ate: A(-63, 40.5), corredor: 16, cobertura: TELHADO },
        /* EMBAIXO (sudeste): a arquibancada baixa de degrau verde, em dois panos */
        { ...VERDE, de: A(-51.1, -40.5), ate: A(-0.4, -40.5), fora: LAT(46.5), h: [0.8, 3.8], corredor: 16.9 },
        { ...VERDE, de: A(0.4, -40.5), ate: A(63, -40.5), fora: LAT(46.5), h: [0.8, 3.8], corredor: 15.6 }
      ] }
  ],
  fachada: { cor: BR },
  /* os seis postes de refletores, três de cada lado */
  refletores: [[-42, 59.5, 24], [0, 60.5, 24], [40, 59.5, 24], [-40, -50, 24], [5, -50, 24], [50, -50, 24]],
  blocos: [
    /* A RUA (fotos da rua, 07/2026): o estádio está pintado de preto e branco: a frente branca com a barra preta de listras, o portão de grade com o nome e a bilheteria preta; na rua do
       lado, o muro preto de três listras brancas */
    { u: -5.6, v: 62.5, w: 115.4, d: 0.5, h: 3.4, cor: '#2b2d31' }, ...[1.2, 1.75, 2.3].map(y => ({ u: -5.6, v: 62.6, w: 115.6, d: 0.5, h: 0.28, y, cor: '#eceded' })), { u: 0, v: 62.7, w: 15, d: 0.7, h: 4.6, cor: '#33363b' }, { u: 0, v: 62.9, w: 9, d: 0.7, h: 3.2, cor: '#8f9599' }, { u: 0, v: 63.15, w: 0.2, d: 13, h: 0.9, y: 3.5, giro: 90, cor: '#33363b', texto: 'ESTÁDIO MUNICIPAL', textoFace: true, corTexto: '#f1f2f2', textoAltura: 0.7, textoLargura: 0.9 }, { u: 14, v: 62.8, w: 11, d: 0.6, h: 4, cor: '#26282c' }, { u: 14, v: 63.15, w: 0.2, d: 8, h: 0.9, y: 2.9, giro: 90, cor: '#26282c', texto: 'BILHETERIA', textoFace: true, corTexto: '#f1f2f2', textoAltura: 0.72, textoLargura: 0.9 },
    ...PAINEIS([-60, 62.3], [52, 62.3], { n: 17, y: 8, h: 0.8, vao: 0.7, cor: '#4b5055', esp: 0.3 }), ...MURAR([[-62.7, 70.3], [-62.7, -43], [-60.6, -55.9]], 3.4, [[1.3, '#2b2d31'], [1.55, '#eceded'], [1.8, '#2b2d31'], [2.05, '#eceded'], [2.3, '#2b2d31'], [2.55, '#eceded'], [3.4, '#2b2d31']], { pilar: [9, '#25272a'], portoes: [[-62.7, 44, 5, '#3f4449', 3]] }),
    /* a TRIBUNA branca no meio da principal, com a faixa verde do nome e a marquise escura na frente */
    { u: -4, v: 53.5, w: 6, d: 22, h: 5.6, y: 9.6, cor: BR, giro: -90, texto: 'ESTÁDIO PRESIDENTE EURICO GASPAR DUTRA', textoFace: true, corTexto: VD },
    { u: -4, v: 50.3, w: 20, d: 0.3, h: 1.1, y: 13.6, cor: VD }, { u: -4, v: 47.6, w: 22, d: 5.6, h: 0.3, y: 12, cor: '#474b50', cobertura: true },
    /* o prédio branco de base verde, por trás da principal */
    { u: -5.6, v: 59.4, w: 114.8, d: 5.4, h: 10.4, cor: BR }, { u: -5.6, v: 59.4, w: 115.2, d: 5.8, h: 2.4, cor: '#2b2d31' },
    /* a torre de tijolo, atrás da ponta nordeste da principal */
    { u: 46, v: 65, w: 3, d: 3, h: 17, cor: '#b98a5a' }, { u: 46, v: 65, w: 3.8, d: 3.8, h: 2.2, y: 17, cor: '#c9a577' },
    /* os dois bancos de reserva, ao pé da principal */
    { u: -28, v: 39.6, w: 8.4, d: 1.6, h: 2, cor: '#b9a98f' }, { u: 37.1, v: 39.6, w: 8.4, d: 1.6, h: 2, cor: '#b9a98f' },
    /* as casinhas brancas de base verde, atrás da arquibancada do sudeste */
    { u: -43.7, v: -52, w: 14.6, d: 5, h: 3.4, cor: BR }, { u: -2.8, v: -52, w: 29.4, d: 5, h: 3.4, cor: BR }, { u: 40, v: -52, w: 24, d: 5, h: 3.4, cor: BR },
    { u: -43.7, v: -52, w: 14.9, d: 5.3, h: 1, cor: VD }, { u: -2.8, v: -52, w: 29.7, d: 5.3, h: 1, cor: VD }, { u: 40, v: -52, w: 24.3, d: 5.3, h: 1, cor: VD },
    /* O MURO do terreno, pelo satélite: o de placas de cimento da rua do sudoeste; o branco de base verde do fundo do
       sudeste, da rua do nordeste e do pátio da avenida. A ligação do canto norte é estimada. */
    ...MURO([[-62.3, 70.3], [-62.3, -43], [-60.2, -55.6]], 3, '#bdbbb3'),
    ...MUROVB([[-60.2, -55.6], [64.4, -55.6], [64.4, 43], [58, 50], [58, 63]]),
    ...MUROVB([[59.2, 40.5], [59.2, -40.5]])
  ],
  /* a câmera da aérea do dono: do alto, por trás do fundo do sudoeste, com a principal à esquerda */
  vista: [-150, 75, 8, -5, 0, 4],
  entorno: [
    /* o quarteirão pelo satélite de perto (26/12/2026): as quatro ruas, o mato da direita, o estacionamento e o terreno de terra de baixo, a escola da esquerda */
    { tipo: 'ruas', cor: '#74716f', lista: [[12, [[-220, 82], [220, 86]]], [9, [[-72, -200], [-72, 200]]], [7, [[70, 90], [73, -60], [80, -120]]], [12, [[-220, -132], [0, -118], [220, -104]]], [8, [[63, 90], [64, 200]]]] },
    { tipo: 'estacionamento', u: -4, v: 70, w: 110, d: 9, cheio: 0.35, cor: '#86827e' }, { tipo: 'estacionamento', u: -32, v: -79, w: 54, d: 42, cheio: 0.05, cor: '#67656a' }, { tipo: 'piso', pts: [[-4, -58], [22, -58], [20, -104], [-6, -106]], padrao: 'liso', cor: '#ac8b6e' }, { tipo: 'piso', pts: [[78, 76], [140, 78], [138, -74], [82, -72]], padrao: 'liso', cor: '#857656' }, { tipo: 'piso', pts: [[18, 132], [60, 132], [60, 92], [22, 92]], padrao: 'liso', cor: '#bb9473' }, { tipo: 'piso', pts: [[-136, 70], [-80, 70], [-80, 14], [-136, 14]], padrao: 'liso', cor: '#8f8a84' },
    { tipo: 'quadra', u: -107, v: 48, w: 20, d: 32, cor: '#8f5f4e' }, { tipo: 'predio', u: -104, v: 23, w: 32, d: 12, h: 5, cor: '#a59e96', cor2: '#c9c5ba' }, { tipo: 'predio', u: -122, v: -4, w: 50, d: 16, h: 7, cor: '#d5d2cc', cor2: '#c9c5ba' }, { tipo: 'predio', u: -116, v: -28, w: 40, d: 20, h: 8, cor: '#e3dfd8', cor2: '#c9c5ba' }, { tipo: 'predio', u: 44, v: -81, w: 34, d: 38, h: 9, cor: '#a5a29d', cor2: '#c9c5ba' }, { tipo: 'predio', u: 94, v: -90, w: 22, d: 28, h: 8, cor: '#a9a49c', cor2: '#c9c5ba' }, { tipo: 'predio', u: 156, v: 40, w: 24, d: 70, h: 8, cor: '#c5c1b8', cor2: '#d9d5ca' }, { tipo: 'predio', u: 156, v: -44, w: 26, d: 50, h: 7, cor: '#a89d92', cor2: '#d9d5ca' }, { tipo: 'predio', u: -14, v: -140, w: 90, d: 20, h: 8, cor: '#bd8456', cor2: '#d9d5ca', giro: 4 },
    { tipo: 'casas', u: -110, v: 112, nu: 4, nv: 2, passo: 14 }, { tipo: 'casas', u: -14, v: 104, nu: 4, nv: 1, passo: 14 }, { tipo: 'casas', u: 98, v: 112, nu: 4, nv: 2, passo: 14 }, { tipo: 'casas', u: 158, v: 112, nu: 2, nv: 2, passo: 14 }, { tipo: 'casas', u: -100, v: -84, nu: 3, nv: 4, passo: 13 }, { tipo: 'casas', u: -150, v: -90, nu: 3, nv: 4, passo: 13 },
    { tipo: 'arvores', u: 74, v: -24, w: 14, d: 76, n: 32 }, { tipo: 'arvores', u: 108, v: 58, w: 58, d: 26, n: 28 }, { tipo: 'arvores', u: 116, v: 0, w: 38, d: 90, n: 34 }, { tipo: 'arvores', u: -66, v: 0, w: 4, d: 120, n: 18 }, { tipo: 'arvores', u: -154, v: 62, w: 26, d: 40, n: 20 }, { tipo: 'arvores', u: -112, v: 6, w: 52, d: 6, n: 12 }, { tipo: 'arvores', u: -132, v: -56, w: 50, d: 16, n: 18 }, { tipo: 'arvores', u: -140, v: -80, w: 24, d: 26, n: 14 }, { tipo: 'arvores', u: -46, v: 112, w: 26, d: 40, n: 17 }, { tipo: 'arvores', u: 0, v: 122, w: 20, d: 24, n: 9 }, { tipo: 'arvores', pts: [[62, 52, 6], [66, 64, 5], [124, -84, 7], [46, -60, 5], [28, -66, 4], [142, -114, 6]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o estacionamento de cima, atrás da principal; a casa 2, a rua da esquerda; a
     visitante, o estacionamento de baixo, atrás da arquibancada menor. Pra sessão dos arredores */
  entradas: { rumo: 43.1, centro: [-15.607454, -56.104735], meioDoCampo: [0, 0], pontos: [{ k: 'entrada', de: 'mixto', u: 0, v: 74 }, { k: 'entrada', de: 'mixto', u: -66, v: 44 }, { k: 'entrada', de: 'visitante', u: 8, v: -62 }] },
  jogo: { mandante1: [232, 282], mandante2: [288, 324], mandante3: [40, 100], visitante: [118, 145], tunelMandante: 180, tunelVisitante: 0, folgaPM: 3,
          fracao: { mandante1: 0.7, mandante2: 0.68, mandante3: 0.5, visitante1: 0.5, visitante2: 0.5, visitante3: 0.5 },
          torcidas: { boca_suja: 'mandante1' } }
};

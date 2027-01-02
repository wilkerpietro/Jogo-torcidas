/* BENTO FREITAS (Grêmio Esportivo Brasil, Pelotas) — as cores, o letreiro e a social vêm das treze fotos de referência de 14/11/2026; a planta foi
   refeita em 26/12/2026 por dois satélites de perto (num deles o prédio vizinho faz sombra na arquibancada do norte, no outro não). O rumo é
   199,6. No quadro o SUL fica à DIREITA, o NORTE à esquerda, o LESTE em cima e o OESTE (a social e a rua) embaixo.
   Três arquibancadas de degrau pintado em U, com os quatro cantos em CHANFRO RETO e um poço na frente de cada um, e o lado oeste picado:
   · À DIREITA (sul), a do letreiro: funda, de faixas vermelhas e pretas, com o muro preto no alto (A MAIOR E MAIS FIEL) e a cabine;
   · EM CIMA (leste), a comprida e mais baixa, com GEB pintado no meio, as placas no alto e seis bocas com duas escadas cada;
   · À ESQUERDA (norte), a outra de fundo; atrás dela, os dois prédios altos;
   · EMBAIXO (oeste), a social de DOIS lances, de cadeira vermelha, o de cima debaixo do telhado em dentes de serra; ao lado o degrau baixo com o
     prédio das cabines e, na ponta do norte, o pátio de terra.
   ESTIMADO: as alturas. No satélite o piso dos degraus aparece no cimento; as faixas são as das fotos. */
import { MURO, PAINEIS, CAVALETES, EMVOLTA } from '../fachada.mjs';
import { POLI, TORRE, foraDe } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, VM = '#c4484b', VM2 = '#b23f43', PT = '#2b2728', CAD = '#d2413f', CAD2 = '#c13836', BR = '#eeece6';
const PE0 = POLI([[58.4, -34], [58.4, 35.4], [54, 39.8], [-57, 39.8], [-61, 36], [-61, -35.4], [-57, -39.4], [55, -39.4]], 60, 39.8), FIM = POLI([[74, -40], [74, 42], [60, 53.6], [-65, 53.6], [-78, 41.4], [-78, -41], [-66, -50.6], [62, -50.6]], 76, 53.6);
const FAIXAS = { normal: true, dentro: PE0, fora: FIM, padrao: 'faixas', cores: [VM, VM, PT], faixaM: 1.1, semCadeiras: true, corredor: 0, paredeAtras: true, paredeDe: 7.6, fundoLaje: { esp: 0.7, cor: '#857e70' }, corFachada: '#938c7e', espelhoPintado: true, corLado: '#5a5354', corMureta: PT };
const B = (l, f, fundo = 3.4) => ({ angulos: l, f, larg: 4.4, fundo, cor: '#3b2a26', corParapeito: BR });
/* os lados, vistos do meio do campo */
const a = { s0: A(58.4, -34) - 360, s1: A(58.4, 35.4), l0: A(54, 39.8), l1: A(-57, 39.8), n0: A(-61, 36), n1: A(-61, -35.4), o0: A(-57, -39.4), c0: A(-17, -39.4), c1: A(25, -39.4), o1: A(55, -39.4) };
const R = b => ({ a: 90, b, r: 0.5 });
const U = [
  { ...FAIXAS, de: a.s0, ate: a.s1, h: [2.2, 11], parapeito: 2.8, vomitorios: B([-25.4, -7, 8.6, 27].map(v => A(59, v)).map(x => x > 180 ? x - 360 : x), 0.42) },
  { ...FAIXAS, de: a.s1, ate: a.l0, h: [2.2, 9.8], vomitorios: false },
  { ...FAIXAS, de: a.l0, ate: a.l1, h: [2.2, 9], passoFileira: 0.5, celula: 0.4, parapeito: 1, texto: 'GEB', corTexto: '#f1efe9', textoLargura: 0.12, textoAltura: 0.7, vomitorios: B([-50, -32, -14, 8.6, 26.6, 45].map(u => A(u, 40)), 0.32), escadasEm: [-52.6, -47.4, -34.6, -29.4, -16.6, -11.4, 6, 11.2, 24, 29.2, 42.4, 47.6].map(u => A(u, 39.8)), larguraEscada: 0.9 },
  { ...FAIXAS, de: a.l1, ate: a.n0, h: [2.2, 9.6], vomitorios: false },
  { ...FAIXAS, de: a.n0, ate: a.n1, h: [2.2, 10.4], parapeito: 1.6, vomitorios: B([26, 7.4, -8, -26.6].map(v => A(-61, v)), 0.3) },
  { ...FAIXAS, de: a.n1, ate: a.o0, h: [2.2, 9.6], vomitorios: false },
  { de: a.o0, ate: a.c0, tipo: 'passagem', cor: '#a08f78', dentro: R(39.4), fora: R(52), semParede: true },
  /* o degrau baixo na frente das cabines, e a social de baixo em três blocos */
  { de: a.c0, ate: a.c1, reto: true, dentro: R(39.4), fora: R(48.6), h: [1.4, 4.6], corredorFrente: 3.4, cor: VM, cor2: VM2, padrao: 'mosaico', mistura: 0.35, semCadeiras: true, corredor: 0, escadasEm: [A(-2, -39.4), A(15, -39.4)], corEscada: '#e9e4de', vomitorios: false, corMureta: PT },
  { de: a.c1, ate: a.o1, reto: true, dentro: R(39.4), fora: R(50.4), h: [1.6, 7.6], corredorFrente: 2.6, cor: CAD, cor2: CAD2, padrao: 'mosaico', mistura: 0.3, celula: 0.6, corredor: 0, escadasEm: [28.6, 40.4, 52].map(u => A(u, -39.4)), corEscada: '#e7b9b6', vomitorios: false, paredeAtras: true, corMureta: PT },
  { ...FAIXAS, de: a.o1, ate: a.s0 + 360, h: [2.2, 9.8], vomitorios: false }];
/* o telhado da social: oito panos em dente de serra */
const SERRA = [0, -0.2].map(d => ({ cobertura: true, cor: d ? '#7d8285' : (i, j) => i % 2 ? '#8e9396' : '#c3c8ca', malha: Array.from({ length: 17 }, (_, i) => { const u = 20 + Math.floor(i / 2) * 4.3 + (i % 2) * 4.2, h = i % 2 ? 1.3 : 0; return [-51, -56, -63].map((v, k) => [u, v, 20.4 + h - k * 0.4 + d]); }) }));
const letreiro = (v, d, texto) => ({ u: 73.6, v, w: 0.2, d, h: 2, y: 11.4, giro: 180, cor: PT, texto, textoFace: true, corTexto: '#f3f1ec', textoAltura: 0.8, textoLargura: 0.94 });
const PREDIO = v => [{ u: -115, v, w: 68, d: 18, h: 34, cor: '#dcdad3' }, { u: -81.4, v, w: 1, d: 15, h: 34, cor: '#b9bdc0' }, ...Array.from({ length: 10 }, (_, i) => ({ u: -115, v, w: 68.4, d: 15, h: 1.3, y: 2.6 + i * 3.2, cor: '#4b535a' })), { u: -122, v, w: 24, d: 8, h: 3.4, y: 34, cor: '#a9a59b' }];

/* A RUA (fotos da rua, 07/2026): a ferradura é toda aberta por trás, de concreto cru, com os degraus à vista e as mãos-francesas; em volta, o muro preto */
const ABERTA = CAVALETES(FIM, a.s0 + 2, a.o0 - 2, 5.2, { rec: 5, h: 8, esp: 0.5, cor: '#9a9385' }), VOLTAM = Array.from({ length: 60 }, (_, i) => foraDe(FIM, a.s0 + 4 + (a.o0 - 8 - a.s0) * i / 59, 5.4));
export default {
  id: 'estadio-bento-freitas', nome: 'Bento Freitas', clubes: ['brasil-de-pelotas'], norte: 199.6, vazado: 0.4, folga: 24,
  corEscada: '#d98f8f', chao: { cor: '#8d8981' }, campo: { corMargem: '#4c8f4e' }, corMureta: PT, corAlambrado: '#3a3536', muro: { cor: '#c9c4b8' },
  aneis: [
    { dentro: PE0, fora: FIM, h: [2.2, 9], fileiras: 14, trechos: U },
    /* O LANCE DE CIMA DA SOCIAL: cadeira vermelha, escadas amarelas */
    { dentro: R(50.4), fora: R(61), reto: true, h: [9.6, 15.2], fileiras: 12, corredorFrente: 1.6, trechos: [{ de: A(20, -50.4), ate: A(54, -50.4), cor: CAD, cor2: CAD2, padrao: 'mosaico', mistura: 0.3, celula: 0.6, corredor: 0, escadasEm: [28.6, 40.4].map(u => A(u, -50.4)), corEscada: '#e6c43c', vomitorios: B([A(34, -50.4)], 0.1, 3), paredeAtras: true, corFachada: '#c9c4b8' }, { de: A(54, -50.4), ate: A(20, -50.4) + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: '#5a5354' }, lonas: SERRA, laminas: ABERTA,
  blocos: [
    /* o muro preto em volta da ferradura, com os portões de chapa; a frente vermelha da social, de três andares, com a moldura de concreto e os pés pretos; o muro vermelho do
       pátio, de pilaretes pretos; o portão com o nome */
    ...MURO(VOLTAM, 3, [[3, '#2a2728']], { pilar: [8, '#3a3637'], portoes: [[-70, 54, 5, '#9aa3a6', 2.8], [76, 10, 5, '#9aa3a6', 2.8]] }),
    ...[4.4, 8.2, 12].map(y => ({ u: 37, v: -61.75, w: 34, d: 0.5, h: 0.6, y, cor: '#b9b4a9' })), ...[5.6, 9.4].flatMap(y => PAINEIS([20.4, -61.7], [54, -61.7], { n: 8, y, h: 1.7, vao: 0.4, cor: '#c9d2d6', esp: 0.4 })), ...PAINEIS([20.4, -61.7], [54, -61.7], { n: 8, y: 0.8, h: 2.4, vao: 0.5, cor: '#33373a', esp: 0.4 }), ...PAINEIS([18.3, -62], [56.1, -62], { n: 9, y: 0, h: 4.4, vao: 0.8, cor: '#2a2728', esp: 0.7 }),
    ...MURO([[-70, -57.6], [18, -57.6]], 3.2, [[3.2, '#a63a38']], { pilar: [5.6, '#2a2728'], portoes: [[-40, -57.6, 5, '#26282a', 2.8]] }), { u: 61.4, v: -59, w: 12, d: 0.5, h: 5.6, cor: '#b5403c' }, { u: 60.4, v: -59.2, w: 6, d: 0.5, h: 2.9, cor: '#d5d9da' }, { u: 61.4, v: -59.3, w: 0.2, d: 11, h: 1.5, y: 3.5, giro: -90, cor: '#a63a38', texto: 'ESTÁDIO BENTO FREITAS', textoFace: true, corTexto: '#f4f1ea', textoAltura: 0.8, textoLargura: 0.94 },
    letreiro(20, 14.4, 'A MAIOR'), letreiro(3.4, 13, 'E MAIS'), letreiro(-12, 12, 'FIEL'), { u: 77, v: -8, w: 4.6, d: 10, h: 6, y: 8, cor: '#2c3236' }, { u: 77, v: -8, w: 3, d: 7, h: 8, cor: '#4a4648' },
    /* LESTE: as placas do alto, lisas */
    ...Array.from({ length: 20 }, (_, i) => ({ u: -57 + i * 5.7, v: 53.9, w: 5.5, d: 0.3, h: 2.1, y: 9, cor: i % 3 ? BR : '#d5cfc4' })),
    /* OESTE: os pilares da social, a parede da rua, o prédio das cabines e os bancos de reserva */
    ...Array.from({ length: 9 }, (_, i) => ({ u: 20.4 + i * 4.2, v: -61.8, w: 0.5, d: 0.6, h: 20, cor: '#b9b4a9', cobertura: i % 2 === 1 })), { u: 37, v: -61.4, w: 34, d: 0.4, h: 15.4, cor: '#ad3d3a' }, { u: 56.6, v: -52.6, w: 5, d: 3.4, h: 10, cor: '#ad3d3a' },
    { u: 2, v: -52, w: 38, d: 6.4, h: 8.4, cor: '#c7474f' }, { u: 2, v: -48.75, w: 36, d: 0.2, h: 1.6, y: 6, cor: '#39424a' }, { u: 2, v: -52, w: 39, d: 7, h: 0.4, y: 8.4, cor: '#e7e3dd' }, { u: 2, v: -52, w: 39, d: 2.4, h: 0.3, y: 8.8, cor: '#d9906c' },
    ...[[-31, 9], [-14, 8], [6, 22]].flatMap(([u, w]) => [{ u, v: -37.6, w, d: 1.8, h: 0.2, y: 1.9, cor: '#dfe6ea' }, { u, v: -38.5, w, d: 0.12, h: 1.9, cor: '#b9c9d0' }]),
    /* o pátio do norte: o muro da rua, os barracões */
    { u: -52, v: -50, w: 12, d: 6, h: 3.2, cor: '#cfc9c0' }, { u: -21, v: -52, w: 8, d: 6, h: 4, cor: '#8f8a80' },
    ...PREDIO(-12.6), ...PREDIO(-44), ...[-0.4, -28.6].map(v => ({ u: -114, v, w: 66, d: 6, h: 30, cor: '#ece6d6' })), { u: -126, v: 17, w: 34, d: 34, h: 15, cor: '#dcdad3' }, { u: -126, v: 19, w: 32, d: 28, h: 0.3, y: 15, cor: '#2f3a48' },
    ...[[-14, 57.4], [27.6, 57.4], [-28, -53], [44, -66]].flatMap(([u, v]) => TORRE(u, v, { h: v < -60 ? 27 : 32, base: 1.2, topo: 1, painel: [5, 3.8], cores: ['#a9a69d', '#b9b6ad'] }))
  ],
  vista: [-20, 8, -30, 14, 5, 40, 72],
  entorno: [
    { tipo: 'grama', u: 20, v: 72, w: 66, d: 32, cor: '#9a8a62' }, { tipo: 'ruas', cor: '#6f6b68', lista: [[13, [[-220, 28], [-90, 62], [60, 118], [170, 160]]], [12, [[-220, -65], [220, -65]]], [9, [[72, -70], [74, -200]]], [9, [[-54, -70], [-52, -200]]], [9, [[146, -200], [144, 200]]]] }, { tipo: 'piso', pts: [[-150, 58], [-90, 80], [60, 136], [60, 130], [-90, 72], [-150, 50]], padrao: 'liso', cor: '#3f5048' },
    { tipo: 'casas', u: 100, v: 88, nu: 4, nv: 3, passo: 14 }, { tipo: 'casas', u: 110, v: -4, nu: 4, nv: 7, passo: 13 }, { tipo: 'casas', u: -100, v: -92, nu: 6, nv: 2, passo: 14 }, { tipo: 'casas', u: 10, v: -92, nu: 8, nv: 3, passo: 13 }, { tipo: 'casas', u: 112, v: -92, nu: 4, nv: 3, passo: 13 }, { tipo: 'casas', u: -100, v: 120, nu: 6, nv: 2, passo: 14 },
    { tipo: 'arvores', pts: [[58, 64, 6], [60, 72, 5], [72, -45, 5], [76, -50, 5], [108, 66, 8], [-62, 92, 8], [-48, 98, 7], [-34, 104, 6], [30, 118, 8], [40, 122, 7]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a rua da social; a casa 2, o portão do pátio do norte, na mesma rua; a
     visitante, a avenida do canal, no canto do nordeste. Pra sessão dos arredores */
  entradas: { rumo: 199.6, centro: [-31.771059, -52.332489], pontos: [{ k: 'entrada', de: 'brasil-de-pelotas', u: 60, v: -60 }, { k: 'entrada', de: 'brasil-de-pelotas', u: -40, v: -60 }, { k: 'entrada', de: 'visitante', u: -76, v: 56 }] },
  jogo: { mandante1: [-17, 17], mandante2: [72, 108], mandante3: [302, 322], visitante: [162, 198], tunelMandante: 4, tunelVisitante: 184, folgaPM: 5,
          fracao: { mandante1: 0.6, mandante2: 0.6, mandante3: 0.3, visitante1: 0.6, visitante2: 0.6, visitante3: 0.6 },
          torcidas: { comando_rubro_negro: 'mandante1' } }
};

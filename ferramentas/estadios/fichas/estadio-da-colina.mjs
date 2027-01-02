/* ESTÁDIO DA COLINA (Ismael Benigno, São Raimundo e Nacional, Manaus) — refeito em 25/12/2026 pelas fotos da lista (seis de fora,
   três de dentro) e pelo satélite de perto (8 px/m), medido lado por lado. O rumo do campo, 11,6 graus, confere com as linhas; o MEIO
   DO CAMPO (as duas áreas e a linha do meio) cai em (2,6; 5,35) do contorno do mapa, e a ficha é centrada nele.
   No quadro o NORTE fica à direita, o OESTE em cima, o estacionamento à esquerda (sul) e a Av. Presidente Dutra embaixo (leste).
   Quatro arquibancadas soltas de degrau claro, sem cadeira, com escadas, muros e fundos azuis:
   · EM CIMA (oeste), a maior, levantada: na frente dela os bancos brancos e quatro escadinhas azuis que descem pro gramado; atrás,
     no meio, o anexo azul de teto curvo;
   · ATRÁS DOS GOLS, as duas de 15 m, com quatro escadas azuis e a boca no meio;
   · EMBAIXO (leste), a mais estreita, em cima de um muro azul de mais de 3 m, com as quatro escadas em pirâmide (interna 4): dois
     lances que se juntam num patamar, com o painel branco no meio.
   POR FORA: os dois fundos têm a faixa azul no alto e, embaixo, o vidro escuro entre pilares brancos (externas 2 e 3); a da avenida,
   os pilares inclinados, as telas pretas e o painel branco com ESTÁDIO ISMAEL BENIGNO em cima da entrada (externas 1, 4 e 5). O painel
   ficou onde o satélite mostra a escadaria da calçada.
   ESTIMADO: as alturas; os cantos de cima (as rampas); o tamanho do anexo. AS TORCIDAS (escolha minha): a da casa na lateral do
   oeste, com o apoio atrás do gol do sul; a visitante atrás do gol do norte. */
import { PATIO } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
/* (por fora o azul está desbotado, quase cinza: as fotos da rua de setembro de 2025) */
const AZF = '#5f87a6', AZF2 = '#547a98';
const AZUL = '#2a52ac', AZUL2 = '#21428c', AZC = '#3c69bb', BRANCO = '#eceeed', C1 = '#d0d0cb', C2 = '#c3c3be', VIDRO = '#26324a', PISO = '#b3b0aa';
const R = (a, b) => ({ a, b, r: 0.5 }), seq = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n), passo = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
const DEG = { cor: C1, cor2: C2, padrao: 'mosaico', mistura: 0.3, semCadeiras: true, espelhoPintado: true, reto: true, corredor: 0, larguraEscada: 1.4, corEscada: AZC, corEspelhoEscada: '#30579f', vomitorios: false, corredorFrente: 1.4, passoFileira: 0.85, parapeito: 1.5, corFachada: AZF, corLado: '#d6d6d1', corMureta: AZUL };
/* os trechos de um lado: as divisas são as escadas azuis; a boca vem no trecho que a tem */
const LADO = (divs, mais, bocas) => divs.slice(0, -1).map((d, i) => ({ ...DEG, ...mais, de: d, ate: divs[i + 1], escadaNaBorda: i > 0, ...(bocas && bocas[i] ? { vomitorios: { em: [bocas[i]], f: 0.06, larg: 3.2, fundo: 4.2, cor: '#1d2738', corParapeito: AZUL } } : {}) }));
const FUNDO = { h: [1.6, 8.8], faixasFundo: [[3, '#33404c'], [3.6, '#d9dad6'], [6, '#7b7c76'], [40, AZF]], parapeito: 1.7 };
const FD = 62.4, FT = 76.9, ED = 64.4, ET = 80.1, CV = 40.1, CT = 54.6, BV = 39.65, BT = 49.65;
/* AS ESCADAS EM PIRÂMIDE do leste, no meio `u`: o patamar com o painel branco, os dois lances e a parede azul embaixo deles */
const PIRAMIDE = u => [{ u, v: -38.2, w: 4.6, d: 2.7, h: 0.3, y: 3.1, cor: '#cfd0cc' }, { u, v: -36.95, w: 4.4, d: 0.15, h: 2.9, y: 0.2, cor: BRANCO }, { u, v: -36.8, w: 4.8, d: 0.1, h: 0.9, y: 3.3, cor: AZC },
  ...[-1, 1].flatMap(s => [{ u: u + s * 6.1, v: -37.9, w: 7.6, d: 1.9, h: 0.35, y: 0, sobe: 3.1, giro: s > 0 ? 180 : 0, cor: '#c9cac6' }, { u: u + s * 6.1, v: -36.85, w: 7.6, d: 0.1, h: 0.95, y: 0.25, sobe: 3.1, giro: s > 0 ? 180 : 0, cor: AZC }])];
const LAMINAS = [-40.9, -15.8, 14.2, 38.4].flatMap(u => [-1, 1].map(s => ({ de: [u + s * 9.9, -37], ate: [u + s * 2.3, -37], esp: 0.12, cor: AZUL2, perfil: [[0, 0], [7.6, 0], [7.6, 3.1], [0, 0.05]] })));
/* AS ESCADINHAS do oeste, do piso alto pro gramado */
const DESCE = u => [{ u, v: 38.7, w: 3, d: 4.6, h: 0.35, y: 0, sobe: 2.1, giro: 90, cor: AZC }, ...[-2.4, 2.4].map(d => ({ u: u + d, v: 38.7, w: 3, d: 0.12, h: 1.2, y: 0, sobe: 2.1, giro: 90, cor: AZUL }))];
/* as torres de luz: o quadro largo de treliça azul e o painel de refletores */
const LUZ = (u, v) => { const s = v > 0 ? -1 : 1, g = 90 * s; return [{ u, v, w: 0.3, d: 5.4, h: 20, giro: g, xis: { n: 5, colunas: 1, esp: 0.2 }, cor: '#5b8fd0' }, { u, v: v - s * 1.6, w: 0.3, d: 5.4, h: 20, giro: g, xis: { n: 5, colunas: 1, esp: 0.16 }, cor: '#4d7fc0' }, { u, v, w: 0.3, d: 7, h: 5.4, y: 19.4, giro: g, cor: '#33548c' },
  ...[0, 1, 2, 3].flatMap(j => seq(-3.4, 3.4, 7).map(d => ({ u: u + d, v: v + s * 0.35, w: 0.35, d: 0.7, h: 0.8, y: 19.8 + j * 1.25, giro: g, cor: '#dfe5ea' })))]; };
const cerca = (u, v0, v1) => [{ u, v: (v0 + v1) / 2, w: 0.08, d: v1 - v0, h: 0.1, y: 1.7, cor: '#c5cbd2' }, { u, v: (v0 + v1) / 2, w: 0.08, d: v1 - v0, h: 0.5, y: 0, cor: AZUL }, ...passo(v0, v1, Math.round((v1 - v0) / 3) + 1).map(v => ({ u, v, w: 0.1, d: 0.1, h: 1.8, cor: '#c5cbd2' }))];

export default {
  id: 'estadio-da-colina', nome: 'Estádio da Colina', clubes: ['sao-raimundo', 'nacional'], norte: 11.6, vazado: 0.3, folga: 14,
  chao: { cor: '#94918b' },
  campo: { corMargem: '#5b9455' },
  corMureta: AZUL, corPiso: '#c6c6c0', alambrado: false, muro: { cor: '#dcdcd7' },
  aneis: [
    { dentro: { a: 60.2, b: 36.4, r: 0.5 }, fora: PATIO([[A(FD, -37.4) - 360, A(FD, 38.6), 'u', FD], [A(52.1, CV), A(-53.3, CV), 'v', CV], [A(-ED, 38.7), A(-ED, -36.9), 'u', -ED], [A(-54.6, -BV), A(52, -BV), 'v', -BV]], [-79, 76, -50, 54]), trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: PISO }] },
    { dentro: R(FD, BV), fora: R(ET + 0.4, CT + 0.4), h: [1.6, 8.8], trechos: [
      ...LADO([A(FD, -37.4) - 360, A(FD, -26.4) - 360, A(FD, -9.2) - 360, A(FD, 9.8), A(FD, 27), A(FD, 38.6)], { ...FUNDO, dentro: R(FD, 60), fora: R(FT, 60) }, [0, 0, 0.45]),
      { de: A(FD, 38.6), ate: A(52.1, CV), tipo: 'vazio' },
      ...LADO([52.1, 41.4, 19.9, -1.9, -23, -44.1, -53.3].map(u => A(u, CV)), { dentro: R(90, CV), fora: R(90, CT), h: [2.4, 8.8], faixasFundo: [[7.8, '#dcdcd8'], [40, AZF]] }),
      { de: A(-53.3, CV), ate: A(-ED, 38.7), tipo: 'vazio' },
      ...LADO([38.7, 27.2, 9.7, -9, -26.2, -36.9].map(v => A(-ED, v)), { ...FUNDO, dentro: R(ED, 60), fora: R(ET, 60) }, [0, 0, 0.47]),
      { de: A(-ED, -36.9), ate: A(-54.6, -BV), tipo: 'vazio' },
      ...LADO([-54.6, -44.6, -23.3, -2.3, 19.7, 41.4, 52].map(u => A(u, -BV)), { dentro: R(90, BV), fora: R(90, BT), h: [3.4, 9], corredorFrente: 0.9, faixasFundo: [[3.4, '#dfe0dc'], [6.6, '#23262c'], [7.2, '#dfe0dc'], [40, AZF]], parapeito: 1.4 }),
      { de: A(52, -BV), ate: A(FD, -37.4), tipo: 'vazio' }
    ] }
  ],
  fachada: { cor: AZF },
  laminas: [...LAMINAS,
    /* os pilares inclinados da parede da avenida */
    ...passo(-54, 51.4, 15).map(u => ({ de: [u, -BT + 0.2], ate: [u, -BT - 3], esp: 0.7, cor: '#e6e7e3', perfil: [[0, 0], [1.9, 0], [0.7, 7.3], [0, 7.3]] }))],
  blocos: [
    ...[-40.9, -15.8, 14.2, 38.4].flatMap(PIRAMIDE), ...[-48.6, -31.8, 32.8, 47.8].flatMap(DESCE),
    ...cerca(-60.6, 12.4, 38.4), ...cerca(-60.6, -37, -12), ...cerca(-63, -12, 12.4), ...cerca(60.4, 13, 38.4), ...cerca(60.4, -37, -12), ...cerca(61.6, -12, 13),
    /* os bancos de reserva e a mesa do delegado */
    { u: -19, v: 38.9, w: 13.2, d: 2, h: 0.25, y: 2, cor: BRANCO }, { u: -19, v: 39.8, w: 13, d: 0.2, h: 2, cor: '#5d7fb0' }, { u: 16.6, v: 38.9, w: 13.2, d: 2, h: 0.25, y: 2, cor: BRANCO }, { u: 16.6, v: 39.8, w: 13, d: 0.2, h: 2, cor: '#5d7fb0' }, { u: -0.4, v: 37.6, w: 2.4, d: 2, h: 2.1, cor: BRANCO },
    /* a tribuna do meio do oeste, fechada pelas grades azuis, e o anexo de teto curvo atrás */
    ...[-17.2, 8.4].map(u => ({ u, v: 49.6, w: 9.6, d: 0.1, h: 0.9, y: 4.6, sobe: 4.1, giro: 90, cor: AZUL })), { u: -4.4, v: 45, w: 25.6, d: 0.1, h: 0.9, y: 4.6, cor: AZUL },
    { u: -8, v: 57.6, w: 21, d: 5, h: 6.4, cor: AZUL }, { u: -8, v: 57.2, w: 21, d: 4, h: 0.9, y: 6.4, cor: AZUL2 }, { u: -8, v: 56.6, w: 21, d: 2.6, h: 0.7, y: 7.3, cor: AZC }, { u: 5, v: 56.6, w: 5, d: 3, h: 5, cor: '#dcdcd8' },
    /* as duas torres azuis da entrada, nas pontas da avenida, e os cantos das rampas */
    { u: -68.4, v: -48.4, w: 14.4, d: 4.4, h: 12, cor: AZF }, { u: 62.9, v: -48.6, w: 13, d: 4.2, h: 9.4, cor: AZF }, { u: -72, v: 47, w: 6, d: 13, h: 5, cor: AZF },
    ...[44, 47.4, 50.8].map((v, i) => ({ u: -61.6, v, w: 9.6, d: 2.6, h: 1 + i * 1.2, cor: '#b9bab6' })), ...[44, 47.4, 50.8].map((v, i) => ({ u: 60.4, v, w: 9.6, d: 2.6, h: 1 + i * 1.2, cor: '#b9bab6' })), { u: 69.6, v: 47, w: 6, d: 11, h: 2.6, cor: '#a9aaa6' },
    ...[63, 65.6, 68.6].map((u, i) => ({ u, v: 55.4, w: i ? 2.8 : 1.8, d: i ? 2.8 : 1.8, h: 2.6, redondo: true, cor: '#eef0ef' })),
    /* os pilares brancos dos dois fundos, vistos do estacionamento e da rua */
    ...[[-ET - 0.25, -36.9, 38.7], [FT + 0.25, -37.4, 38.6]].flatMap(([u, a, b]) => passo(a, b, 16).map(v => ({ u, v, w: 0.5, d: 0.45, h: 6.2, cor: BRANCO }))),
    /* o painel do nome em cima da entrada, a grade verde e a escadaria da calçada */
    { u: -4.6, v: -BT - 1.4, w: 0.5, d: 17.4, h: 2.9, y: 3.6, giro: -90, cor: '#f1f2f0', texto: 'ESTÁDIO ISMAEL BENIGNO', corTexto: AZUL, textoFace: true, textoLargura: 0.84, textoAltura: 0.42 }, { u: -4.6, v: -BT - 1.2, w: 17, d: 0.1, h: 2.5, y: 0.6, cor: '#8b918c' }, ...[-9.4, -4.6, 0.2].map(u => ({ u, v: -BT - 1.3, w: 0.5, d: 0.3, h: 3, y: 0.6, cor: '#e6e7e3' })), { u: -3.2, v: -BT - 1.32, w: 1.1, d: 0.2, h: 2.1, y: 0.6, cor: '#b3282c' },
    ...[0, 1, 2].map(i => ({ u: -4.6, v: -BT - 1.6 - i * 0.6, w: 22, d: 3 - i * 0.2, h: 0.6 - i * 0.2, cor: '#aeaaa2' })),
    ...LUZ(-44.6, 57), ...LUZ(39.4, 57), ...LUZ(-45.6, -51.6), ...LUZ(37.4, -51.6)
  ],
  /* da frente do oeste, olhando a do leste com as pirâmides (como a interna 4) */
  vista: [-52, 3, 26, 30, 4, -36, 62],
  entorno: [
    { tipo: 'estacionamento', u: -111, v: -0.4, w: 42, d: 92, cheio: 0.03 }, { tipo: 'grama', u: -100, v: 60, w: 30, d: 16, cor: '#7d9a58' }, { tipo: 'predio', u: -96, v: 38, w: 6, d: 9, h: 3, cor: AZUL, cor2: AZUL2 },
    { tipo: 'ruas', cor: '#65646a', lista: [[9, [[-200, -58], [200, -58]]], [8, [[-200, -78], [-40, -77], [0, -92], [30, -103], [90, -98], [180, -82]]], [6, [[-83, -46], [-83, 38], [-74, 55], [-56, 63], [0, 68], [84, 68]]], [9, [[84.6, -56], [86, 180]]], [9, [[-138, 180], [-137, -50]]], [6, [[-40, 70], [-56, 140]]], [5, [[13, 70], [12, 140]]]] },
    { tipo: 'predio', u: 42.4, v: -77, w: 32, d: 24, h: 7, cor: '#dcdedd', cor2: '#c98a4a' },
    { tipo: 'arvores', pts: [[-122, -68, 6], [-98, -67, 4], [-84, -70, 6], [-64, -69, 6], [-42, -67, 5], [-10, -66, 5], [-10, -80, 7], [0, -84, 7], [68, -70, 8], [70, -82, 6], [92, -72, 7], [94, -84, 7], [122, -70, 6], [122, -80, 7], [24, -92, 6], [36, -96, 6], [58, 60, 5], [78, 55, 5.5], [20, 96, 9], [50, -94, 5], [64, -94, 6]] },
    { tipo: 'palmeiras', pts: [[-34, 60], [-30, 60], [-20, 60], [24, 60], [30, 60]], h: 5 },
    { tipo: 'predios', lista: [[-10, 92, 14, 20, 0, 5], [4, 90, 12, 16, 0, 4], [-28, 94, 24, 18, 6, 5], [30, 90, 22, 20, 0, 5], [62, 90, 36, 24, 0, 6, 'g'], [-64, 84, 36, 12, 16, 5], [-70, 100, 40, 14, 14, 6], [-110, 92, 34, 16, 6, 6, 'g'], [104, -26, 12, 32, 0, 6, 'g'], [103, 10, 14, 14, 0, 5], [104, 36, 14, 22, 0, 6], [106, 64, 20, 18, 0, 5], [122, 4, 14, 40, 0, 6], [-162, 20, 22, 60, 4, 5], [-160, -30, 20, 30, 0, 5], [-68, -96, 40, 14, 0, 6, 'g'], [-110, -98, 26, 14, 0, 5], [-30, -122, 60, 26, 0, 6], [60, -122, 70, 26, 0, 6], [-140, -92, 26, 16, 0, 6]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a entrada do painel, na avenida; a casa 2, na torre azul do
     canto do estacionamento; a visitante, na rua do norte. Pra sessão dos arredores */
  entradas: { rumo: 11.6, centro: [-3.121618, -60.03771], meioDoCampo: [2.6, 5.35], pontos: [{ k: 'entrada', de: 'sao-raimundo', u: -5, v: -54 }, { k: 'entrada', de: 'sao-raimundo', u: -80, v: -46 }, { k: 'entrada', de: 'visitante', u: 80, v: 0 }] },
  jogo: { mandante1: [62, 100], mandante2: [160, 200], mandante3: [108, 138], visitante: [-22, 24], tunelMandante: 80, tunelVisitante: 0, folgaPM: 3,
          fracao: { mandante1: 0.65, mandante2: 0.6, mandante3: 0.65, visitante1: 0.62, visitante2: 0.62, visitante3: 0.62 },
          torcidas: { forca_azul: 'mandante1', narraca: 'mandante1' } }
};

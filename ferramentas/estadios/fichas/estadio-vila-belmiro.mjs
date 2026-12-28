/* VILA BELMIRO (Estádio Urbano Caldeira — Santos) — REFEITA PELAS FOTOS DO DONO E PELO SATÉLITE (24/12/2026: "cada estádio tem
   4 fotos panoramicas internas e 4 fotos panoramicas externas pra voce ver e modelar a parte interna, fachada e arredores com a
   máxima precisão"). Tudo medido no satélite de 3 px/m, girado pro quadro do campo e ampliado lado por lado, com grade de 2 e de
   5 m; as cores, as escadas, o placar e a fachada, pelas fotos.
   · O QUADRO: no satélite do levantamento (rumo 27,8) o campo sai torto 4,6 graus no sentido do relógio — o norte de verdade fica a
     32,4 graus (o mapa do OSM dá 32,6) — e o meio do campo não cai no centro das marcas do dono: fica 5,5 m pra direita e 2,5 m pra
     cima, no rumo do levantamento. A ficha agora está no quadro do campo de verdade, e os arredores andam esse tanto
     (`ajusteArredores.meioDoCampo`).
   · O GRAMADO é torto pro estádio: vai a 1,5 m da linha de fundo da direita, a 7 m da da esquerda, a 4 m da lateral de cima e a 6
     m da de baixo. A beira do gramado é o contorno da esquerda e de baixo; à direita e em cima a arquibancada passa por cima dele.
   · À DIREITA, a ARQUIBANCADA TIRADENTES: cadeira preta do muro do gramado (u 54) ao muro de fora (u 73,5), com as duas escadas
     amarelas (v +21 e -22,5) e a faixa clara do corredor no meio; faz a volta nos dois cantos, de raio grande por fora (22 m),
     apertada por dentro. A frente é a faixa branca em cima da fileira de vidro dos camarotes de baixo. O PLACAR GRANDE fica no
     alto do muro de trás, numa armação de ferro, de v -8,6 a +4,2 (pela foto de dentro e pela sombra dele no gramado, que cai
     bem atrás do gol). No canto de baixo (Tiradentes com Dom Pedro), a FACHADA REDONDA (raio 22 em volta de (51,5, -34), até v
     -56): branca, com a faixa preta das janelas, o pé escuro, o SANTOS FUTEBOL CLUBE no alto, o nome do estádio no meio e os
     três mastros finos em cima. A curva começa encostada na ponta da social da Dom Pedro (u 48,3), com a primeira coluna em pé.
   · EM CIMA, a PRINCESA ISABEL, da curva pro fundo: os blocos descobertos de cadeira preta, que descem até o campo, com as
     escadas amarelas em u 50,8, 43,75, 37,5, 26,25 e 18,5 e a fileira de camarotes atrás; o lance debaixo da laje clara (u
     18,4 a -25,5, a laje de v 46,5 a 62,5), com a fileira dos camarotes de baixo na frente; a CADEIRA SOCIAL (o corredor de
     cimento na frente, com as duas bocas e a escada amarela, e a cadeira azul-marinho atrás) e a ARQUIBANCADA PRINCESA
     ISABEL, o degrau de cimento com as duas escadas amarelas juntas: é o setor VISITANTE. No canto, o prédio branco.
   · EMBAIXO, a DOM PEDRO: a CADEIRA TÉRREA branca colada no gramado (v -40 a -45) e o corredor; a CADEIRA SOCIAL escura (v -46
     a -55) com as quatro bocas de moldura amarela (u -43, -11, 6,7 e 41,7 — eu tinha posto 5 m pro lado); as duas fazem a
     volta no canto da José de Alencar. No alto, o CAMAROTE SUPERIOR de vidro, o telhado e a grade de ferro dos refletores. A
     fachada da rua é branca com as duas faixas escuras das janelas.
   · À ESQUERDA, a JOSÉ DE ALENCAR: na frente, a fileira coberta (a marquise branca de nervuras, de v +23 a -31); atrás, a
     arquibancada de cadeira CINZA com a escada amarela larga no meio, que acompanha a rua enviesada: rasa na ponta da Princesa
     Isabel (5 m), funda na da Dom Pedro (14 m). Não tem o FORÇA pintado (não aparece no satélite nem nas fotos). Atrás dela, a
     torre antiga do placar: uma caixa de ferro enferrujado, de tampo claro. No canto com a Dom Pedro, o PRÉDIO DO CANTO, de
     cinco andares brancos com as faixas escuras das janelas, que dá a volta junto com o fundo da social.
   FOTOS DESCARTADAS: a zip_interna_3 não é a Vila de hoje (é a imagem do projeto da Nova Vila: a curva com dois andares de
   camarote e o telão no telhado não existem no satélite); e, só pro fundo da Tiradentes, as três aéreas antigas (zip_externa_1,
   web_externa_2, web_externa_6), que ainda mostram o degrau de cimento atrás do gol e o placar no chão — delas vale a fachada,
   a Dom Pedro, a laje e a José de Alencar, que o satélite confirma. */
const PRETO = '#232428', PRETO2 = '#2b2c31';            /* a cadeira preta (Tiradentes e Princesa Isabel) */
const NAVY = '#262b3c', NAVY2 = '#1f2332';              /* a cadeira azul-marinho da social da Princesa Isabel */
const ESC = '#2f3137', ESC2 = '#282a2f';                /* a cadeira escura da social da Dom Pedro */
const BR = '#e7e7e2', BR2 = '#d9d9d3';                  /* a cadeira branca da térrea */
const CINZA = '#8d8f93', CINZA2 = '#818387';            /* a cadeira cinza da José de Alencar */
const CIM = '#b4b4ae', CIM2 = '#a8a8a2';                /* o degrau de cimento da visitante */
const AM = '#d9c24a', BRANCO = '#f1f1ed', VIDRO = '#2c3036';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
/* OS CONTORNOS (as colunas saem em esquadro com a beira de dentro — `normal` —, e o fundo pode ter outro desenho) */
const GR = { a: 59.6, b: 40, r: 5 };                                               /* a beira do gramado (esquerda e embaixo) */
const TI = { a: 54, b: 42.5, r: 8 }, TS = { a: 54, b: 43.5, r: 5 };                /* a beira da Tiradentes (metade de cima, com a Princesa Isabel, e de baixo) */
const TF_N = { a: 73.2, b: 57.6, r: 22 }, TF_S = { a: 73.2, b: 50.2, r: 22 };        /* o muro de fora da curva, de raio 22 nos dois cantos */
const PW = { a: 60, b: 42.5, r: 3 };                                               /* a beira da Princesa Isabel na ponta oeste */
const PI_BL = { a: 73.2, b: 56.4, r: 22 }, PI_LAJE = { a: 73.2, b: 62.4, r: 22 }, PI_SOC = { a: 73.2, b: 56.2, r: 22 }, PI_VIS = { a: 73.2, b: 55.6, r: 22 };
const JC = { a: 60.6, b: 40, r: 5 };                                               /* a beira da fileira coberta da José de Alencar */
const SI = { a: 64.5, b: 43.8, r: 10 }, SF = { a: 76, b: 48.6, r: 20 };                /* a social da Dom Pedro (e o pé da J. de Alencar); o fundo é a fachada da rua */
/* o fundo da José de Alencar: o muro de trás corre enviesado, junto com a rua (medido no chão, nas fotos de rua, 25/12/2026:
   u = -72,3 + 0,19 v de meio pra Princesa Isabel e + 0,135 v de meio pra Dom Pedro) */
const JA_F = { forma: 'raios', a: 72.3, b: 60, raios: Array.from({ length: 120 }, (_, i) => { const t = i * 3 * RAD, d = Math.cos(t) - (Math.sin(t) > 0 ? 0.19 : 0.135) * Math.sin(t); return d < -0.5 ? -72.3 / d : 90; }) };
/* onde acaba a Dom Pedro (o muro branco da ponta, u 48,3) e onde começa a curva: na mesma reta, com a primeira coluna da curva
   em pé, encostada na ponta da social (a beira de baixo da curva é reta até u 49, então a coluna em u 48,3 sai em esquadro) */
const FIM_DP = A(48.3, -40) - 360, INI_CURVA = A(48.3, -43.5) - 360;
/* as quatro bocas da social da Dom Pedro, com a escada amarela que sobe de cada uma (pelo u de cada uma, no satélite) */
const BOCAS_DP = [-43, -11, 6.7, 41.7].map(u => A(u, -43.8));
const CAD = (de, ate, cor, cor2, mais) => ({ de, ate, cor, cor2, padrao: 'mosaico', mistura: 0.3, corredor: 0, vomitorios: false, ...mais });
/* as escadas amarelas, nos lugares medidos */
const ESCADAS = (lista, larg) => ({ escadasEm: lista, larguraEscada: larg || 1.6, corEscada: AM });
/* a fachada da curva: o pé escuro, a faixa branca, a faixa preta das janelas e o branco até em cima */
const FACHADA_CURVA = { paredeAtras: true, parapeito: 1.4, corFachada: BRANCO, faixasFundo: [[1.2, '#202226'], [4.8, BRANCO], [6.6, '#26282c'], [8.3, BRANCO], [8.6, '#26282c'], [99, BRANCO]] };
/* (`corDegrau`: entre as fileiras de cadeira preta, no satélite e nas aéreas, o que aparece é o degrau escuro, não o concreto claro) */
const DEGRAU_ESC = '#46474c';
const TIRADENTES = { h: [3.2, 10.6], corredorFrente: 0.8, corDegrau: DEGRAU_ESC, rodape: [2.4, '#2c2f33'], padrao: 'fracoes', fracoes: [[0.3, PRETO], [0.38, '#a3a39e'], [1, PRETO]], ...FACHADA_CURVA };
/* a fachada da Dom Pedro: branca, com as duas faixas escuras das janelas */
const FACHADA_DP = [[2.8, '#e9e9e4'], [4, '#2b2d31'], [6.6, '#e9e9e4'], [7.8, '#2b2d31'], [99, '#e9e9e4']];
/* o letreiro da fachada redonda, palavra por palavra em volta do canto (centro da curva em (51,2, -28,2), raio 22), lá no alto;
   embaixo, no meio, o nome do estádio numa placa branca por cima da faixa das janelas */
const LETREIRO = (palavra, ang, y, h, d) => ({ u: 51.2 + 22.15 * Math.cos(ang * RAD), v: -28.2 + 22.15 * Math.sin(ang * RAD), w: 0.2, d: d || 6, h: h || 1.8, y: y || 9.4, giro: ang,
  cor: BRANCO, texto: palavra, textoFace: true, corTexto: '#1d1e22', textoAltura: 0.62, textoLargura: 0.92 });
/* O PRÉDIO DO CANTO da Dom Pedro com a José de Alencar, no lugar das fotos de rua (25/12/2026: o telhado aparecia 9 m pro sul no
   satélite, que é tombado), encostado no fundo redondo da social; na aérea do canto, cinco andares brancos com as faixas escuras das janelas, que dão a
   volta junto com a arquibancada, e as antenas em cima. Por dentro, o fundo da social (raio 24 em volta de (-55, -36)); por fora,
   as duas calçadas. (`folga` abre o contorno um tanto pros lados, pras faixas das janelas saírem da parede) */
const PREDIO_CANTO = folga => { const C = [-56, -28.6];
  const dentro = [254, 244, 234, 224, 214, 204, 194].map(g => [C[0] + 16.6 * Math.cos(g * RAD), C[1] + 16.6 * Math.sin(g * RAD)]);
  const fora = [[-76.6, -33.2], [-76.8, -39], [-75.6, -44.4], [-72.4, -47.8], [-67.6, -49.2], [-62.6, -49.4]].map(([u, v]) => { const du = u - C[0], dv = v - C[1], L = Math.hypot(du, dv); return [u + du / L * folga, v + dv / L * folga]; });
  return [...dentro, ...fora]; };
/* os três mastros finos em cima da fachada redonda */
const MASTRO = ang => [{ u: 51.2 + 20.6 * Math.cos(ang * RAD), v: -28.2 + 20.6 * Math.sin(ang * RAD), w: 0.6, d: 0.6, h: 10, y: 12, redondo: true, cor: '#a9abad' },
  { u: 51.2 + 20.6 * Math.cos(ang * RAD), v: -28.2 + 20.6 * Math.sin(ang * RAD), w: 0.16, d: 0.16, h: 2.6, y: 22, redondo: true, cor: '#8e9093' }];

/* O CONTORNO DA CENA DE FORA, riscado pelo dono em cima da imagem dela (25/12/2026), no quadro da ficha */
const VILA_LIMITE = [[-165.7, 165.4], [-172.6, 154.6], [-169.5, 144.7], [-170.0, 127.8], [-177.7, 83.0], [-187.7, 51.9], [-182.5, 48.0], [-137.2, 48.0], [-125.1, 46.7], [-120.8, 43.7], [-132.0, 19.6], [-140.6, -11.5], [-143.7, -72.3], [-140.2, -75.8], [-123.0, -76.2], [-66.9, -93.9], [35.4, -93.9], [100.5, -104.7], [107.8, -104.7], [111.7, -100.8], [125.5, -66.7], [135.9, -25.3], [139.3, 3.6], [140.6, 77.4], [140.6, 84.3], [137.2, 87.7], [125.5, 88.2], [85.4, 105.0], [35.4, 118.8], [-5.2, 125.7], [-64.7, 127.8], [-139.8, 144.7], [-152.7, 150.3]];

export default {
  id: 'estadio-vila-belmiro', nome: 'Vila Belmiro', clubes: ['santos'], norte: 32.4, vazado: 0.4, folga: 18,
  corEscada: '#c9c9c3',
  chao: { cor: '#77746e' },
  campo: { corMargem: '#4f9353' },
  corMureta: '#e9e9e4',
  aneis: [
    /* O LANCE DE BAIXO */
    /* (`andarReto`: onde se anda segue as colunas em esquadro, como o desenho — a ponta da Dom Pedro e o começo da curva caem no
       mesmo ângulo visto do meio do campo, um na frente do outro) */
    { dentro: GR, fora: SI, normal: true, andarReto: true, h: [0.8, 3], fileiras: 12,
      trechos: [
        /* a ARQUIBANCADA TIRADENTES: a metade de baixo com o canto da Dom Pedro, e a de cima com o canto da Princesa Isabel */
        CAD(INI_CURVA, 0, PRETO, PRETO2, { dentro: TS, fora: TF_S, ...TIRADENTES, ...ESCADAS([A(54, -22.5) - 360], 2.4) }),
        CAD(0, A(46, 42.5), PRETO, PRETO2, { dentro: TI, fora: TF_N, ...TIRADENTES, ...ESCADAS([A(54, 21), A(50.8, 40.9)], 2.4) }),
        /* os BLOCOS DESCOBERTOS da Princesa Isabel, que descem até o campo */
        CAD(A(46, 42.5), A(18.4, 42.5), PRETO, PRETO2, { dentro: TI, fora: PI_BL, h: [1.2, 7.7], corredorFrente: 1, corDegrau: DEGRAU_ESC, padrao: 'fracoes', fracoes: [[0.47, PRETO], [0.55, '#bdbdb8'], [1, PRETO]],
          ...ESCADAS([A(43.75, 42.5), A(37.5, 42.5), A(26.25, 42.5), A(18.9, 42.5)], 1.5), paredeAtras: true, corFachada: '#d9d9d3' }),
        /* o lance debaixo da LAJE, com a fileira dos camarotes de baixo na frente */
        CAD(A(18.4, 42.5), A(-25.5, 42.5), PRETO, PRETO2, { dentro: TI, fora: PI_LAJE, h: [3.5, 11], corredorFrente: 4.5, corDegrau: DEGRAU_ESC, rodape: [3, '#2c2f33'],
          corredor: 11, corEscada: '#9a9a96', paredeAtras: true, corFachada: '#e3e3de' }),
        /* a CADEIRA SOCIAL: o corredor de cimento na frente, com as duas bocas e a escada amarela, e a cadeira azul-marinho */
        CAD(A(-25.5, 42.5), A(-45.5, 42.5), NAVY, NAVY2, { dentro: PW, fora: PI_SOC, h: [3.5, 8.2], corredorFrente: 4.8, corDegrau: '#41444f', ...ESCADAS([A(-37, 42.5)], 1.2),
          vomitorios: { f: 0, larg: 1.8, fundo: 2, angulos: [A(-42, 45), A(-34, 45)] }, paredeAtras: true, corFachada: '#c9c9c4' }),
        /* a ARQUIBANCADA PRINCESA ISABEL (VISITANTE): o degrau de cimento com as duas escadas amarelas juntas */
        CAD(A(-45.5, 42.5), A(-57, 42.5), CIM, CIM2, { dentro: PW, fora: PI_VIS, h: [1.2, 8.2], semCadeiras: true, mistura: 0.35, corredorFrente: 0.8,
          ...ESCADAS([A(-47.6, 42.5), A(-50.1, 42.5)], 1.1), paredeAtras: true, corFachada: '#c9c9c4' }),
        /* o canto oeste: o piso de concreto em volta do prédio branco */
        { de: A(-57, 42.5), ate: A(-60.6, 23), tipo: 'passagem', cor: '#c2bfb6', fora: { a: 66, b: 52, r: 10 } },
        /* a FILEIRA COBERTA da José de Alencar, debaixo da marquise */
        CAD(A(-60.6, 23), A(-60.6, -31), CINZA, CINZA2, { dentro: JC, h: [0.6, 2.2], corredorFrente: 0.6 }),
        /* a CADEIRA TÉRREA da Dom Pedro, colada no gramado, que faz a volta no canto da José de Alencar; atrás, o corredor */
        CAD(A(-60.6, -31), FIM_DP + 360, BR, BR2, { corredorFundo: 1, corredor: 12, corEscada: '#c9c9c3', corteAte: 48.3 })
      ] },
    /* O LANCE DE CIMA da José de Alencar e da Dom Pedro */
    /* (o fundo do anel é o quadro das fotos de conferência: com b 58 a câmera da TV fica em cima da social, na frente do camarote) */
    { dentro: SI, fora: { a: 82, b: 58, r: 24 }, normal: true, andarReto: true, h: [4.6, 10.8], fileiras: 12, corMureta: '#e9e9e4',
      trechos: [
        /* a ARQUIBANCADA JOSÉ DE ALENCAR: cadeira cinza, rasa na ponta de cima e funda na de baixo, com a escada amarela larga */
        CAD(A(-64.5, 33), A(-64.5, -36), CINZA, CINZA2, { fora: JA_F, h: [3.4, 3.4], inclinacao: 0.62, corredorFrente: 0.8, ...ESCADAS([A(-64.5, -3)], 2.4),
          corFachada: '#e9e9e4' }),
        /* a CADEIRA SOCIAL DOM PEDRO, com as quatro bocas de moldura amarela; atrás da última fileira, o piso do camarote superior até a fachada */
        /* (`rodape`: a fileira de camarotes de vidro entre a térrea e a social, com a grade branca em cima) */
        CAD(A(-64.5, -36), A(48.3, -43.8), ESC, ESC2, { fora: SF, corredorFrente: 0.5, corredorFundo: 0.6, corDegrau: DEGRAU_ESC, rodape: [4.5, '#2d3238'], faixasFundo: FACHADA_DP, parapeito: 0.6,
          ...ESCADAS(BOCAS_DP, 1.4), vomitorios: { f: 0.15, larg: 4, fundo: 2, cor: '#232427', corParapeito: '#e3dba6', angulos: BOCAS_DP } }),
        { de: A(48.3, -43.8), ate: A(-64.5, 33), tipo: 'vazio' }
      ] }
  ],
  /* a LAJE clara por cima da cadeira da Princesa Isabel, e a MARQUISE da fileira coberta da José de Alencar */
  telhados: [{ y: 17.5, h: 0.5, cor: '#c9cac6', pontos: [[-25.5, 51.6], [18.4, 51.6], [18.4, 67.6], [-25.5, 67.6]] },
    { y: 4.4, h: 0.35, cor: '#e8e8e3', pontos: [[-60.2, 23], [-60.2, -31], [-64.8, -31], [-64.8, 23]] },
    /* o prédio do canto, inteiro (fica na cena, não na cobertura: é parede do chão até a laje) */
    { y: 0, h: 16.2, cor: BRANCO, pontos: PREDIO_CANTO(0), cobertura: false }, { y: 16.2, h: 2.6, cor: BRANCO, pontos: PREDIO_CANTO(-1), cobertura: false }, { y: 0, h: 1.9, cor: '#202226', pontos: PREDIO_CANTO(0.1), cobertura: false },
    ...[[5.3, 0.8, '#6d7073'], [7.1, 0.25, '#2b2d31'], [8.1, 1.2, '#4a4844'], [9.9, 0.25, '#2b2d31'], [11, 1.4, '#4a4844'], [13.1, 0.25, '#2b2d31'], [14.2, 0.9, '#2f343a'], [15.7, 0.25, '#2b2d31']].map(([y, h, cor]) => ({ y, h, cor, pontos: PREDIO_CANTO(0.15), cobertura: false }))],
  fachada: { cor: BRANCO },
  /* os refletores: na grade de ferro do telhado do camarote superior e na beira da laje */
  refletores: [[-44, -48.7, 20.2, 15.9], [-24, -48.7, 20.2, 15.9], [-4, -48.7, 20.2, 15.9], [16, -48.7, 20.2, 15.9], [36, -48.7, 20.2, 15.9],
    [-14, 52.6, 21, 18], [10, 52.6, 21, 18]],
  blocos: [
    /* o PLACAR GRANDE no alto do muro de trás da Tiradentes, na armação de ferro */
    { u: 74.4, v: -2.2, w: 0.6, d: 12.4, h: 2.3, y: 11.9, xis: { n: 1, colunas: 4, cor: '#3b3c3f', esp: 0.3 } },
    { u: 74.1, v: -2.2, w: 1, d: 12.8, h: 6.4, y: 14.2, cor: '#141517' },
    /* o letreiro da fachada redonda */
    LETREIRO('SANTOS', -73), LETREIRO('FUTEBOL', -51), LETREIRO('CLUBE', -29), LETREIRO('ESTÁDIO URBANO CALDEIRA', -51, 4.9, 1.3, 9),
    ...MASTRO(-73), ...MASTRO(-51), ...MASTRO(-29),
    /* a Princesa Isabel: a fileira de camarotes atrás dos blocos e o prédio de trás; o prédio debaixo do fundo da laje; os
       camarotes e o prédio de trás da social e da visitante; o prédio branco do canto oeste */
    /* (o prédio inteiro da Princesa Isabel, com os pilotis e as janelas, é medido na rua: arredores/<id>.casa_a_casa.json, N1 e N2) */
    { u: 34.7, v: 57.6, w: 32.6, d: 2.2, h: 3, y: 7.7, cor: VIDRO }, { u: 34.7, v: 57.6, w: 32.6, d: 2.4, h: 0.4, y: 10.7, cor: '#d9d9d3' },
    { u: -3.55, v: 65, w: 43.9, d: 4.6, h: 17.5, cor: '#e3e3de' },
    { u: -41.25, v: 57.8, w: 31.5, d: 3, h: 3, y: 8.2, cor: VIDRO }, { u: -41.25, v: 57.8, w: 31.5, d: 3.2, h: 0.4, y: 11.2, cor: '#c9c9c4' },
    { u: -41.25, v: 60.4, w: 31.5, d: 2.2, h: 11.6, cor: '#c9c9c4' }, { u: -58, v: 50.6, w: 7.4, d: 20, h: 17, cor: BRANCO },
    /* a Dom Pedro: o camarote superior de vidro, com a faixa branca das bandeiras na frente, o telhado e a grade de ferro dos refletores */
    { u: -4.35, v: -47.6, w: 105.3, d: 1.8, h: 4.6, y: 10.8, cor: VIDRO }, { u: -4.35, v: -46.6, w: 105.3, d: 0.12, h: 1.1, y: 13.7, cor: '#ecece8' },
    { u: -4.35, v: -47.9, w: 107, d: 4.4, h: 0.5, y: 15.4, cor: '#cfcfcb', cobertura: true },
    { u: -4.35, v: -48.9, w: 0.4, d: 100, h: 3.6, y: 15.9, giro: 90, xis: { n: 1, colunas: 26, cor: '#5b4b3f', esp: 0.25 } },
    /* a torre antiga do placar, atrás da José de Alencar: a caixa de ferro enferrujado (dois planos de grade) com o tampo claro */
    { u: -69.6, v: 0.4, w: 0.4, d: 10, h: 25, xis: { n: 6, colunas: 4, cor: '#7a5a44', esp: 0.3 } },
    { u: -72, v: 0.4, w: 0.4, d: 10, h: 25, xis: { n: 6, colunas: 4, cor: '#6f5240', esp: 0.3 } },
    { u: -70.8, v: 0.4, w: 2.8, d: 10.3, h: 0.5, y: 25, cor: '#e3ddcd' },
    /* em cima do prédio do canto: a casa de máquinas e as antenas */
    { u: -71.6, v: -42.4, w: 3.4, d: 3.4, h: 2.4, y: 18.8, cor: '#d6d6d0' },
    { u: -69.6, v: -44.2, w: 0.2, d: 0.2, h: 6, y: 18.8, redondo: true, cor: '#9a9c9f' }, { u: -73.4, v: -40.4, w: 0.2, d: 0.2, h: 4.5, y: 18.8, redondo: true, cor: '#9a9c9f' },
    /* os bancos de reserva, do lado da Princesa Isabel */
    { u: -9, v: 36.6, w: 10, d: 1.5, h: 1.8, cor: '#e9e9e4' }, { u: 9, v: 36.6, w: 10, d: 1.5, h: 1.8, cor: '#e9e9e4' }
  ],
  entorno: [
    /* as quatro ruas, pelo mapa: a Tiradentes colada no muro da curva, a Dom Pedro, a José de Alencar e a Princesa Isabel (as duas enviesadas) */
    { tipo: 'rua', de: [84.5, 62], ate: [81.5, -40], larg: 9 }, { tipo: 'rua', de: [81.5, -40], ate: [68, -58.5], larg: 9 },
    { tipo: 'rua', de: [68, -58.5], ate: [-30, -57.6], larg: 9.6 }, { tipo: 'rua', de: [-30, -57.6], ate: [-92, -55], larg: 9.6 },
    { tipo: 'rua', de: [-84.5, -50], ate: [-68.4, 38], larg: 8.4 }, { tipo: 'rua', de: [-68.4, 38], ate: [-62, 92], larg: 8.4 }, { tipo: 'rua', de: [-62, 92], ate: [84.5, 54], larg: 9 },
    /* o bairro de casas em volta */
    { tipo: 'casas', u: 4, v: -82, nu: 11, nv: 1, passo: 15 }, { tipo: 'casas', u: 96, v: -2, nu: 1, nv: 9, passo: 15 },
    { tipo: 'casas', u: -104, v: -2, nu: 1, nv: 9, passo: 15 }, { tipo: 'casas', u: -22, v: 90, nu: 5, nv: 1, passo: 15 },
    { tipo: 'arvores', u: 90, v: 28, w: 8, d: 16, n: 4 }
  ],
  /* a câmera de perto: a fachada redonda, do lado de fora do canto da Tiradentes com a Dom Pedro */
  vista: [118, 30, -104, 60, 6, -44, 40],
  /* os arredores: o meio do campo fica 5,5 m pra direita e 2,5 m pra cima do centro das marcas do dono, no rumo do levantamento */
  ajusteArredores: { meioDoCampo: [5.5, 2.5], perto: true, calcadao: 1.5, miolo: true,
    /* (dono, 25/12/2026: "os arredores são somente próximos ao estádio nas ruas imediatamente próximas"; e o contorno que ele riscou em
       cima da cena, "com essa cauda oeste sendo o ponto de spawn do visitante [...] o padrão que eu quero pros demais": as quatro ruas
       em volta com a primeira fileira de casas, e a Princesa Isabel pro oeste, de onde sai a visitante) */
    limite: VILA_LIMITE, quadro: { u0: -190, u1: 143, v0: -107, v1: 168 },
    chegadaEm: { mandante: [[131, 49], [42.5, 107.8], [105.5, 91.3]], visitante: [[-153.4, 118], [-167.8, 121.5], [-139.1, 114.5]] },
    portaoEm: { VISITANTE: [-72.6, 23.1], 'ENTRADA 1': [75.4, -0.2], 'ENTRADA 2': [39.6, 64.2] } },
  /* a TORCIDA JOVEM e a SANGUE JOVEM onde o dono pôs as entradas do Santos: o fundo da Tiradentes (a entrada atrás do meio dela) e
     os blocos da Princesa Isabel (a entrada da Rua Princesa Isabel); os outros bondes da casa nos blocos e debaixo da laje. A
     VISITANTE na Arquibancada Princesa Isabel, a ponta do canto oeste (mapa do clube), que entra pela José de Alencar. */
  jogo: { mandante1: [-14, 6], mandante2: [45, 54], mandante3: [57, 82], visitante: [137.5, 143], tunelMandante: -8, tunelVisitante: 140, folgaPM: 3,
          fracao: { mandante1: 0.7, mandante2: 0.6, mandante3: 0.5, visitante1: 0.45, visitante2: 0.45, visitante3: 0.45 },
          torcidas: { torcida_jovem: 'mandante1', sangue_jovem: 'mandante2' } }
};

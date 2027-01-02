/* BARRADÃO (Estádio Manoel Barradas, Vitória, Salvador) — refeito em 24/12/2026 pelas fotos do dono (as quatro de
   dentro e as de fora, "a parte interna, fachada e arredores com a máxima precisão") e pelo satélite de 3 px/m, medido
   lado a lado com a vista de cima na mesma escala. A primeira versão (16/11/2026) saiu de três fotos e do satélite.
   O rumo do campo, 158,1 graus, é o do contorno do gramado no OpenStreetMap. O MEIO DO CAMPO não é o meio desse
   contorno (que leva a grama de fora até o prédio da tribuna): pelo círculo central, pela linha do meio e pelas linhas das
   grandes áreas no satélite, ele fica 1,0 m pra trás e 6,3 m pro lado da lateral; o quadro da ficha é o do meio do campo
   (as marcas do dono e o mapa estão no do contorno — ver `ajusteArredores`).
   No quadro a lateral grande (oeste) fica EMBAIXO, o prédio da tribuna (leste) EM CIMA, o fundo do sul-sudeste à DIREITA
   e o do norte-noroeste à ESQUERDA. O campo tem 105,5 x 68 m (das linhas de fundo e laterais no satélite).
   ARQUIBANCADA em U, cavada na encosta, de três lados, octogonal: UMA arquibancada só, do muro vermelho até o alto, com
   as escadas contínuas; a listra preta de baixo e a faixa preta do alto são só PINTURA (dono, 16/11/2026: "veja como
   existe uma listra preta nos degraus de baixo"; "é só cor diferente mesmo, com as escadas contínuas"). Medido no
   satélite, no quadro do meio do campo:
   · o muro do pé (com o alambrado amarelo em cima) a 64,25 m do meio nos fundos (64,5 e 64,0) e a 50,5 m na lateral,
     com os cantos de dentro chanfrados em 4,25 m; corredor de 2 m entre o muro e a primeira fileira;
   · o alto (o parapeito) a 102 m nos fundos (102,5 e 101,25) e a 87,2 m na lateral: 36,7 a 37,75 m de fundura; por
     fora os cantos são chanfrados em 27,5 m (a reta do chanfro passa a 161,7 m na soma u + v); as fileiras dos lados
     seguem retas até a linha de meia-esquadria que liga o canto de dentro ao de fora, e as escadas dos lados saem
     perpendiculares ao muro (nenhuma abre em leque);
   · a listra preta de baixo acaba a 74,3 m (fundos) e 60,25 m (lateral); o vermelho, a 94,2/93,2 e 80,25; dali ao alto,
     a faixa preta. Nas fileiras (sem o corredor): até 22,5% preto, de 79% pra cima preto;
   · os fundos acabam numa reta a 50 m do meio, do lado da tribuna;
   · as escadas (as linhas claras no satélite; amarelas nas fotos, com corrimão amarelo): no fundo da direita a -20,6 e
     11 m; no da esquerda a -19,6 m e, a 11,5 m, o MURO BRANCO de topo vermelho que separa a visitante (sem escada); na
     lateral a -44,5, -36,8, -14, 0,35 (a que sobe pra cabine), 15, 29,8 e 45,5 m; no meio de cada canto a escada em
     diagonal, do chanfro de dentro ao de fora;
   · entre as escadas de ±45 m da lateral, CADEIRAS (vermelhas, e pretas nas duas faixas); fora delas o degrau pintado;
   · no alto, atrás do parapeito, a passarela por onde o público entra ("por cima"): uns 6 m nos fundos e 3,3 m na
     lateral, onde as casinhas encostam nela.
   O LEÃO preto pintado no degrau, nos dois fundos, no setor entre as duas escadas (no da esquerda, entre a escada e o
   muro da visitante): de perfil, virado pra esquerda de quem olha do campo, a juba grande com o recorte do focinho, as
   quatro patas retas com os três vãos vermelhos e o rabo erguido com o tufo virado pra frente. O contorno foi traçado
   ponto a ponto na foto do dono (16/11/2026: "leia de forma detalhada como se desenha esse leão e faça fielmente"); pelo
   satélite ele ocupa uns 23,5 m dos 31 do setor (de -16 a 7-8 m), da listra preta de baixo até quase a faixa de cima.
   A CABINE no alto do meio da lateral: 20,2 x 10 m, três andares (o camarote de vidro, a faixa escura com o letreiro
   ESTÁDIO MANOEL BARRADAS e o andar de cima de vidro com o toldo), de parede vermelho-escura (a foto de fora e a de
   dentro). As quatro torres de luz pelas sombras no satélite (o sol a uns 50 graus): duas no alto da lateral e duas no
   lado da tribuna. As quatro tendas brancas dos bancos ao pé da lateral.
   No quarto lado, a uns 40 m de grama do campo, o prédio vermelho de faixa preta da tribuna e dos vestiários (de -43 a
   50 m, de 77 a 93 m do meio), com os telhados de cada pedaço na cor do satélite e o placar no meio, numa torre vermelha.
   ESTIMADO: as alturas (o muro de 2,8 m; o alto a 19,2 m, 40 fileiras de 0,87 m); as fileiras dos cantos saem em arco
   (as colunas do gerador giram em volta do canto de dentro) onde as de verdade são retas, paralelas ao chanfro.
   A PAREDE DE FORA: por fora o estádio é cavado no morro — a avenida, o estacionamento e as casas de trás da lateral
   ficam na altura do alto da arquibancada, e o vale do CT (atrás da tribuna) no nível do gramado. O gerador não faz terreno
   inclinado: a parede de fora ficou da cor do barranco, com a passarela do alto em cima.
   AS TORCIDAS (dono, 16/11/2026: "o mandante fica na arquibancada leste, atrás do gol, e o visitante fica na
   arquibancada no extremo oeste"): Os Imbatíveis atrás do gol da direita; a visitante atrás do gol da esquerda, na ponta
   do lado da tribuna, entre o muro branco e o fim do fundo (é onde o dono marcou a entrada dela); a Camisa 12 na
   lateral, perto do fundo da casa (escolha de 16/11/2026). */
const RAD = Math.PI / 180;
/* (o ângulo de um ponto do quadro, de 0 a 360) */
const g = (u, v) => { const a = Math.atan2(v, u) / RAD; return a < 0 ? a + 360 : a; };
const VERM = '#c9353a', VERM2 = '#bd2f34', PRETO = '#232427', PRETO2 = '#2c2d31', MURO_V = '#b3262b', AMARELO = '#d6b23c', PISO = '#77766f';
const CABINE = '#86283a', TIJOLO = '#a8262c', BARRANCO = '#687f55';
/* o muro do pé (a beira de dentro), o mesmo com a reta dos fundos indo até a ponta de 50 m, e o alto (a beira de fora) */
const I = { a: 64.25, b: 50.5, r: 4.25 }, IF = { a: 64.25, b: 54.25, r: 4.25 }, O = { a: 102, b: 87.2, r: 27.5, chanfro: true };
/* a passarela do alto, atrás do parapeito: 6 m nos fundos, 3,3 m na lateral (depois dela, as casinhas) */
const O2 = { a: 108, b: 90.5, r: 30.4, chanfro: true };
const PONTA = 50, H = [2.8, 19.2];
/* das fileiras (sem o corredor da frente): a listra preta vai até 22,5%, a faixa preta do alto começa em 79% */
const BAIXO = 0.225, ALTO = 0.79;
/* O LEÃO: o contorno traçado em 16/11/2026 (`x` de uma escada à outra do setor de então, da esquerda pra direita de quem
   olha do campo; `y` da listra preta de baixo até a faixa preta do alto). No setor de agora ele vai de 12% a 87% da largura */
const LEAO = [[0.149, 0.944], [0.21, 0.972], [0.416, 0.979], [0.484, 0.943], [0.533, 0.824], [0.562, 0.703], [0.596, 0.606], [0.652, 0.536], [0.749, 0.491],
  [0.828, 0.451], [0.876, 0.394], [0.917, 0.326], [0.892, 0.609], [0.818, 0.636], [0.828, 0.697], [0.848, 0.726], [0.959, 0.731], [0.949, 0.675], [0.972, 0.356],
  [0.955, 0.244], [0.879, 0], [0.781, 0], [0.786, 0], [0.811, 0.128], [0.791, 0.172], [0.74, 0.175], [0.706, 0.135], [0.679, 0.001], [0.674, 0], [0.583, 0],
  [0.59, 0.021], [0.606, 0.143], [0.588, 0.181], [0.537, 0.184], [0.513, 0.149], [0.481, 0.018], [0.476, 0], [0.386, 0.001], [0.39, 0.025], [0.394, 0.097],
  [0.372, 0.164], [0.308, 0.187], [0.263, 0.119], [0.241, 0.037], [0.238, 0.013], [0.201, 0.016], [0.206, 0.075], [0.211, 0.193], [0.204, 0.288], [0.18, 0.407],
  [0.172, 0.525], [0.164, 0.642], [0.163, 0.747], [0.169, 0.786], [0.209, 0.795], [0.216, 0.835], [0.157, 0.838], [0.152, 0.894]];
const noLeao = (x, y) => { let c = false; for (let i = 0, j = LEAO.length - 1; i < LEAO.length; j = i++) { const [xi, yi] = LEAO[i], [xj, yj] = LEAO[j];
  if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const LEAO_X0 = 0.12, LEAO_X1 = 0.87;
/* a pintura: a listra preta embaixo, a faixa preta no alto e, no setor do leão, a figura no vermelho do meio */
const pinta = leao => (x, y, rnd) => { const s = rnd() < 0.1;
  if (y < BAIXO || y > ALTO || (leao && noLeao(0.149 + (x - LEAO_X0) * 0.823 / (LEAO_X1 - LEAO_X0), (y - BAIXO + 0.004) / (ALTO - BAIXO)))) return s ? PRETO2 : PRETO;
  return s ? VERM2 : VERM; };
/* o canto: as colunas abrem em leque do canto de dentro (um quarto de volta), e a escada do meio, de 1,4 m de largura do pé
   ao alto, sai pintada de amarelo na diagonal (`x` = 0,5); o raio da fileira vai de 6,25 m (o corredor) a uns 39,7 m */
const pintaCanto = (x, y, rnd) => (Math.abs(x - 0.5) * (6.25 + y * 33.5) * Math.PI / 2 < 0.7 ? AMARELO : pinta(false)(x, y, rnd));
/* o degrau pintado (sem cadeira) e, com `CADEIRAS`, o do meio da lateral (cadeira da cor da pintura, com o corrimão amarelo
   das escadas). Cada setor é um trecho; com `escadaNaBorda`, a escada de 1,3 m fica no começo dele (no sentido do ângulo) */
const DEGRAU = (leao, mais) => ({ cor: VERM, cor2: VERM2, padrao: 'mosaico', mistura: 0.1, pinta: pinta(leao), semCadeiras: true, espelhoPintado: true, corredor: 0,
  escadaNaBorda: false, corEscada: AMARELO, vomitorios: false, parapeito: 1.0, paredeAtras: true, corFachada: PRETO, corLado: PRETO, corPiso: PISO, corMureta: MURO_V, ...mais });
/* (o assento é o baixo, sem encosto, só aqui no centro; dono, 29/12/2026) */
const CADEIRAS = { cadeiras: 'baixo', semCadeiras: false, espelhoPintado: false, pisoPintado: true, alcas: { cor: AMARELO } };
const ESC = 0.65;
/* as escadas e o muro da visitante, medidos no satélite (`v` nos fundos, `u` na lateral) */
const ESC_DIR = [-20.6, 11], ESC_ESQ = -19.6, MURO_VIS = 11.5, ESC_LAT = [-44.5, -36.8, -14, 0.35, 15, 29.8, 45.5];
const LAT = [-(I.a - I.r), ...ESC_LAT.map(u => u - ESC), I.a - I.r];
/* (a célula do canto dá 61 colunas, um número ímpar: a do meio é a escada, e no alto ela fica com 1 m) */
const CANTO = DEGRAU(false, { pinta: pintaCanto, celula: 0.1222 });
const TRECHOS = [
  /* o fundo da direita (o ângulo sobe com `v`): o setor do leão entre as escadas de -20,6 e 11 m */
  { de: g(I.a, -(I.b - I.r)) - 360, ate: g(I.a, ESC_DIR[0] - ESC) - 360, dentro: IF, ...DEGRAU(false) },
  { de: g(I.a, ESC_DIR[0] - ESC) - 360, ate: g(I.a, ESC_DIR[1] - ESC), dentro: IF, ...DEGRAU(true, { escadaNaBorda: true }) },
  { de: g(I.a, ESC_DIR[1] - ESC), ate: g(I.a, PONTA), dentro: IF, ...DEGRAU(false, { escadaNaBorda: true }) },
  { de: g(I.a, PONTA), ate: g(-I.a, PONTA), tipo: 'vazio' },
  /* o fundo da esquerda (o ângulo desce com `v`): a visitante entre a ponta e o muro branco, o leão entre o muro e a escada */
  { de: g(-I.a, PONTA), ate: g(-I.a, MURO_VIS), dentro: IF, ...DEGRAU(false) },
  { de: g(-I.a, MURO_VIS), ate: g(-I.a, ESC_ESQ + ESC), dentro: IF, ...DEGRAU(true) },
  { de: g(-I.a, ESC_ESQ + ESC), ate: g(-I.a, -(I.b - I.r)), dentro: IF, ...DEGRAU(false, { escadaNaBorda: true }) },
  { de: g(-I.a, -(I.b - I.r)), ate: g(-(I.a - I.r), -I.b), ...CANTO },
  /* a lateral, da esquerda pra direita: cadeiras entre as escadas de ±45 m */
  ...LAT.slice(0, -1).map((u, k) => ({ de: g(u, -I.b), ate: g(LAT[k + 1], -I.b), ...DEGRAU(false, Object.assign(k ? { escadaNaBorda: true } : {}, k > 0 && k < LAT.length - 2 ? CADEIRAS : {})) })),
  { de: g(I.a - I.r, -I.b), ate: g(I.a, -(I.b - I.r)), ...CANTO }
];
/* o muro branco de topo vermelho da visitante, subindo em degraus com a arquibancada (2 m acima do degrau) */
const alturaNoFundo = d => d <= 2 ? H[0] : H[0] + (d - 2) / (O.a - I.a - 2) * (H[1] - H[0]);
const MURO_BRANCO = Array.from({ length: 11 }, (_, k) => { const d0 = k ? 2 + (k - 1) * 3.575 : 0, d1 = k ? d0 + 3.575 : 2, y = alturaNoFundo(d0), h = alturaNoFundo(d1) - y + 2;
  return [{ u: -(I.a + (d0 + d1) / 2), v: MURO_VIS, w: d1 - d0, d: 0.35, h: h - 0.3, y, cor: '#ecebe6' }, { u: -(I.a + (d0 + d1) / 2), v: MURO_VIS, w: d1 - d0, d: 0.4, h: 0.3, y: y + h - 0.3, cor: MURO_V }]; }).flat();

/* A 1ª FILEIRA (25/12/2026, o pedido do dono de modelar casa por casa pelo Street View): do outro lado da avenida é mata,
   sem casa; a 1ª fileira são os prédios do clube na beira dela, que o mapa não tem. Desenhados pelo satélite em
   arredores/estadio-barradao.contornos.json e medidos nas fotos de rua (estadio-barradao.casas_revisao.json): na cena dos
   arredores eles vêm do mapa de perto, cada um com a ficha dele; aqui, na cena do estádio, são as mesmas caixas (no quadro
   do campo), com a cor da parede e a altura das fichas. Da esquerda pra direita, na beira do estacionamento da avenida: os
   portões da arquibancada (brancos, a faixa vermelha no alto e as portas de enrolar vermelhas), a entrada do clube (a
   fachada alta com a faixa preta do nome do clube e a vermelha do nome do estádio), a loja do clube (bege), mais portões,
   a bilheteria da ponta e o quiosque; do lado dos campos, o pavilhão de telha do pé da arquibancadinha, o anexo dele e o
   prédio de telha laranja da beira do campo (atrás do barranco da avenida) */
const CAIXA = (u0, u1, v0, v1, h, cor) => ({ tipo: 'predio', u: (u0 + u1) / 2, v: (v0 + v1) / 2, w: u1 - u0, d: v1 - v0, h, cor });
const PRIMEIRA_FILEIRA = [
  CAIXA(-93, -62, -124.7, -117.7, 3.8, '#e9e7e2'), CAIXA(-26, 7, -127.7, -118.7, 8.8, '#e9e7e2'), CAIXA(11, 42, -125.7, -113.7, 3.8, '#c9b597'),
  CAIXA(44, 80, -123.7, -117.7, 3.8, '#e9e7e2'), CAIXA(80, 100, -123.7, -116.7, 3.8, '#e9e7e2'), CAIXA(82, 88, -134.7, -128.7, 3, '#ecebe6'),
  CAIXA(-226, -189, -131.7, -105.7, 3.8, '#cf8f7f'), CAIXA(-236, -226, -133.7, -113.7, 3, '#cf8f7f'), CAIXA(-134, -125, -122.7, -100.7, 3, '#e3ded3')
];
/* O QUE O MAPA NÃO TEM EM VOLTA, além dela (o satélite de 3 px/m, no quadro do campo): atrás da lateral, na beira da
   passarela, a fila de casinhas; à esquerda os prédios do clube da rua de trás do fundo (os de telhado laranja e o vermelho)
   e os dois campos do lado da avenida, com a arquibancadinha vermelha entre eles; à direita os prédios da beira da rua que
   sobe pro CT; em cima a arquibancadinha vermelha do campo do CT e o prédio dele */
const CASA = (u, v, w, d, h, cor) => ({ tipo: 'predio', u, v, w, d, h, cor });
const EM_VOLTA = [
  CASA(-65, -93.75, 20, 6.5, 4.5, '#8c8f8a'), CASA(-26, -93.75, 12, 6.5, 4.5, '#8c8f8a'), CASA(-13, -93.75, 8, 6.5, 4.5, '#8c8f8a'),
  CASA(26, -93.75, 36, 6.5, 4.5, '#8c8f8a'), CASA(-78, -103, 5, 11, 3.5, '#b3262b'), CASA(55, -102.5, 6, 10, 3.5, '#b3262b'),
  { tipo: 'grama', u: -17.5, v: -104, w: 140, d: 7, cor: '#5f8f4f' },
  CASA(-141, 77.5, 18, 21, 6, '#d9d6cc'), CASA(-155.5, 92.5, 9, 25, 5, '#d9d6cc'), CASA(-153.5, 35, 9, 40, 7, '#8c8f8a'),
  CASA(-166, -1.5, 20, 27, 6, '#8c8f8a'), CASA(-150.5, -28.5, 13, 17, 6, '#d9d6cc'), CASA(-112.5, 33.5, 9, 27, 6, '#b3262b'),
  CASA(-185.5, 7.5, 9, 15, 5, '#d9d6cc'),
  { tipo: 'quadra', u: -229, v: -53.5, w: 56, d: 93, cor: '#5f9a55' }, { tipo: 'quadra', u: -151.5, v: -84, w: 55, d: 92, cor: '#5f9a55' },
  CASA(-196, -58, 5, 96, 2.2, '#b3262b'),
  CASA(114.5, 3.5, 9.5, 33, 6, '#8c8f8a'), CASA(127, 5.3, 7, 9.5, 5, '#d9d6cc'), CASA(182.5, -46.5, 15, 22, 5, '#d9d6cc'),
  CASA(108, -92.5, 14, 19, 6, '#d9d6cc'),
  CASA(-22.5, 102, 111, 4, 2.2, '#b3262b'), CASA(44.5, 111, 11, 18, 6, '#d9d6cc')
];
/* AS MATAS (o satélite de longe, de 1 px/m), em células de 20 m no quadro do campo, de u = -320 a 260 e de v = 230 (a
   primeira linha) a -270: o dígito é quanto da célula é copa de árvore (0 a 9), sem os campos e o estádio. Daqui saem as
   manchas de árvores e, onde a mata é fechada (5 ou mais), o chão verde dela */
const MATA = [
  '10024840000100000100000067889',
  '03104444457200000100000176798',
  '10326677897200000110000386788',
  '24767778876100000110000588888',
  '47787555554200000110000887858',
  '42356368503600000000003878852',
  '44464756310500000000002467830',
  '31236884000200000000230029930',
  '12103520001100000000376107820',
  '00222000000000000000012116800',
  '00110002120000000000000128400',
  '00000000102000000000000215100',
  '00000000002000000000000200000',
  '03200000002000000000000110000',
  '22500000002000000000000000000',
  '24900000001000000000000000000',
  '12752000000000000000001000000',
  '44841000002000000000001000000',
  '01110133542000000000000000000',
  '01335442110000010000000000000',
  '44245211140036787531000000000',
  '43746234301453566566410000000',
  '03233243313448844322355200000',
  '01100013014858300134001011000',
  '10000003048988300003023100048'
];
const MATAS = MATA.flatMap((l, j) => [...l].map((c, i) => ({ u: -310 + i * 20, v: 220 - j * 20, k: +c }))).filter(c => c.k >= 3);
const ARVORES_DA_MATA = MATAS.map(c => ({ tipo: 'arvores', u: c.u, v: c.v, w: 20, d: 20, n: Math.round(c.k * 2) }));
/* (onde a copa cobre quase metade da célula, 4 ou mais, o gerador não inventa lote de casa: é mata, não quarteirão) */
const RESERVAS_DA_MATA = MATAS.filter(c => c.k >= 4).map(c => [[c.u - 10, c.v - 10], [c.u + 10, c.v - 10], [c.u + 10, c.v + 10], [c.u - 10, c.v + 10]]);
const CHAO_DA_MATA = MATAS.filter(c => c.k >= 5).map(c => ({ tipo: 'piso', padrao: 'liso', cor: '#5f7b4c', y: 0.03,
  pts: [[c.u - 10, c.v - 10], [c.u + 10, c.v - 10], [c.u + 10, c.v + 10], [c.u - 10, c.v + 10]] }));
/* (o mapa de perto andou D, e o entorno do ajuste dos arredores anda com o pedaço dele: escrito aqui no quadro do campo, ele
   volta D antes) */
const D = [-1.0, 6.3];
const noLevantamento = e => e.pts ? Object.assign({}, e, { pts: e.pts.map(([u, v]) => [u - D[0], v - D[1]]) }) : Object.assign({}, e, { u: e.u - D[0], v: e.v - D[1] });

export default {
  id: 'estadio-barradao', nome: 'Barradão', clubes: ['vitoria'], norte: 158.1, vazado: 0.3, folga: 26,
  chao: { cor: '#7f9a6b' },
  campo: { c: 105.5, l: 68, corMargem: '#4f9a55' },
  corMureta: MURO_V, alambrado: { cor: '#cdb94c' }, muro: { cor: '#1c1d20' },
  aneis: [
    /* A ARQUIBANCADA, do muro vermelho (o alambrado amarelo em cima) até o alto: as colunas saem perpendiculares ao muro */
    { dentro: I, fora: O, normal: true, andarReto: true, h: H, nFileiras: 40, corredorFrente: 2, trechos: TRECHOS },
    /* a passarela do alto, por onde se entra */
    { dentro: O, fora: O2, reto: true, h: [H[1], H[1]], corredorFrente: 0,
      trechos: [{ de: g(-O.a, PONTA) - 360, ate: g(O.a, PONTA), tipo: 'passagem', alt: H[1], cor: '#9c9a92' }, { de: g(O.a, PONTA), ate: g(-O.a, PONTA), tipo: 'vazio' }] }
  ],
  fachada: { cor: BARRANCO },
  /* as torres de luz: as duas do alto da lateral nascem na arquibancada */
  refletores: [[-36.5, -85, 45, 18.6], [33.5, -84, 45, 18.4], [-49, 80.5, 36], [37, 80.5, 36]],
  blocos: [
    /* a cabine no alto do meio da lateral: três andares, o camarote de vidro, a faixa escura com o letreiro, o andar de cima
       de vidro com o toldo vermelho */
    { u: 0.2, v: -80.8, w: 20.2, d: 10, h: 10, y: 13.8, cor: CABINE },
    { u: 0.2, v: -75.75, w: 19, d: 0.2, h: 2.1, y: 14.3, cor: '#1d2a33' },
    { u: 0.2, v: -75.7, w: 19.8, d: 0.3, h: 2.6, y: 17.1, cor: '#17181c' },
    { u: -1.6, v: -75.5, w: 0.3, d: 14, h: 1.3, y: 17.75, cor: '#17181c', texto: 'ESTÁDIO MANOEL BARRADAS', corTexto: '#f1f1ee', textoFace: true, giro: 90, textoLargura: 0.94, textoAltura: 0.55 },
    { u: 7.9, v: -75.55, w: 2.6, d: 0.2, h: 1.6, y: 17.6, cor: '#2e3a44' },
    { u: 0.2, v: -75.75, w: 19, d: 0.2, h: 2.1, y: 20.2, cor: '#1d2a33' },
    { u: 0.2, v: -75.3, w: 20.4, d: 1.1, h: 0.45, y: 22.5, cor: MURO_V }, { u: 0.2, v: -74.8, w: 20.4, d: 0.12, h: 0.5, y: 22.1, cor: '#1c1d20' },
    { u: 0.2, v: -80.8, w: 20.6, d: 10.4, h: 0.4, y: 23.8, cor: '#2a2b2e' },
    /* as duas caixinhas brancas no alto da lateral */
    { u: -53.5, v: -83.5, w: 3, d: 3, h: 2.5, y: 17.4, cor: '#e9e9e4' }, { u: 51.5, v: -83.5, w: 3, d: 3, h: 2.5, y: 17.4, cor: '#e9e9e4' },
    /* o muro da visitante */
    ...MURO_BRANCO,
    /* o prédio da tribuna e dos vestiários: tijolo vermelho com a faixa preta, os telhados de cada pedaço na cor do satélite
       (branco, cinza, escuro, branco, cinza), as casinhas brancas em cima e o placar no meio, numa torre vermelha (a foto de dentro) */
    { u: 3.5, v: 85, w: 93, d: 16, h: 9, cor: TIJOLO },
    { u: 3.5, v: 76.9, w: 93, d: 0.3, h: 1.4, y: 5.4, cor: '#1c1d20' }, { u: 3.5, v: 76.9, w: 93, d: 0.3, h: 0.8, y: 0, cor: '#1c1d20' },
    { u: -35.5, v: 85, w: 13, d: 16.4, h: 0.5, y: 9, cor: '#e6e6e1' }, { u: -22.5, v: 85, w: 13, d: 16.4, h: 0.5, y: 9, cor: '#8d8f93' },
    { u: -9.5, v: 85, w: 13, d: 16.4, h: 0.5, y: 9, cor: '#4a4c51' }, { u: 6, v: 85, w: 18, d: 16.4, h: 0.5, y: 9, cor: '#3f4146' },
    { u: 21.5, v: 86, w: 13, d: 16.4, h: 0.6, y: 9, cor: '#ebebe7' }, { u: 39.5, v: 85, w: 21, d: 16.4, h: 0.5, y: 9, cor: '#5c5e63' },
    { u: -9.5, v: 89.5, w: 7, d: 7, h: 1.6, y: 9.5, cor: '#e9e9e4' }, { u: 1, v: 82.5, w: 6, d: 5, h: 1.6, y: 9.5, cor: '#e9e9e4' },
    { u: -3, v: 78, w: 10, d: 1.5, h: 9, y: 9, cor: TIJOLO }, { u: -3, v: 77.2, w: 8.6, d: 0.15, h: 4.2, y: 13.4, cor: '#1d2433' },
    /* as tendas brancas dos bancos, ao pé da lateral */
    ...[[-18, 14], [-4.75, 4.5], [3.5, 7], [16.5, 14]].map(([u, w]) => ({ u, v: -48.3, w, d: 4, h: 2.6, cor: '#ecebe6' }))
  ],
  /* a câmera da primeira foto de dentro do dono, calibrada por seis pontos dela (o meio do campo, os dois gols, a torre de luz
     da direita da tribuna e as duas pontas do fundo da direita; 17 px de erro numa foto de 640): no alto do canto entre a
     lateral e o fundo da esquerda, a 1,6 m do degrau, olhando o fundo da direita (o leão dele), com a tribuna à esquerda */
  vista: [-90.3, 16.9, -60.3, -12.9, -2.2, 0.1, 44.1],
  entorno: [
    /* a grama do lado da tribuna, entre os dois fundos, e o estacionamento atrás do prédio */
    { tipo: 'grama', u: 0, v: 63.75, w: 128.5, d: 26.5, cor: '#4f9a55' },
    { tipo: 'estacionamento', u: 2, v: 97, w: 104, d: 8 },
    /* os campos do CT, no vale atrás da tribuna, e a avenida */
    { tipo: 'quadra', u: -22, v: 135, w: 111, d: 70, cor: '#4f9a55' }, { tipo: 'quadra', u: 78, v: 160, w: 73, d: 70, cor: '#4f9a55' },
    { tipo: 'rua', de: [-200, -152], ate: [200, -152], larg: 14 },
    ...PRIMEIRA_FILEIRA, ...EM_VOLTA, ...ARVORES_DA_MATA.filter(e => Math.abs(e.u) < 150 && Math.abs(e.v) < 140)
  ],
  /* OS ARREDORES (as marcas do dono e o mapa do OpenStreetMap): o levantamento foi centrado no meio do contorno do gramado do
     mapa, 6,3 m fora do meio do campo; o mapa de perto (arredores/estadio-barradao.perto.mjs) é o mesmo mapa andado inteiro
     até o estádio cair no lugar dele, e as marcas do dono andam junto (os `PEDACOS` dele). O quadro do dono anda igual */
  /* (o mapa no padrão novo, 28/12/2026: a avenida, a única rua que encosta no estádio, com a beira da mata do outro lado, o trevo do oeste e o terreno do clube) */
  ajusteArredores: { perto: true, quadro: { u0: -226, u1: 219, v0: -254, v1: 143 }, lotesSo: [[[0, 0], [1, 0], [1, 1]]],
    limite: [[-223, -182], [-223, 22], [-176, 62], [-176, 140], [-98, 140], [-96, 113], [108, 113], [166, 78], [174, 44], [150, -40], [128, -118], [106, -140], [101, -168], [150, -190], [211, -218], [216, -222], [216, -248], [180, -238], [120, -211], [65, -185], [30, -174], [-10, -171], [-50, -178], [-85, -191], [-110, -207], [-128, -226], [-140, -229], [-139, -204], [-146, -188], [-160, -180]],
    /* a grama do lado da tribuna (o terreno do estádio do mapa, a esplanada, ia por cima dela) */
    pisos: [{ pts: [[-64.25, 50.5], [64.25, 50.5], [64.25, 76.5], [-64.25, 76.5]], cor: '#4f9a55' }],
    reservas: RESERVAS_DA_MATA,
    entorno: [...EM_VOLTA, ...CHAO_DA_MATA, ...ARVORES_DA_MATA].map(noLevantamento) },
  jogo: { mandante1: [-25, 11], mandante2: [239, 259], mandante3: [261, 289], visitante: [154, 172], tunelMandante: 80, tunelVisitante: 100, folgaPM: 1,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { os_imbativeis: 'mandante1', camisa_12_do_vitoria: 'mandante2' } }
};

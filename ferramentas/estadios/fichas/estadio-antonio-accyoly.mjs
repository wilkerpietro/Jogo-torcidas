/* ANTÔNIO ACCIOLY (Atlético-GO, Goiânia, Setor Campinas; nos dados do jogo
   o nome está escrito "Antonio Accyoly") — REFEITO em 24/12/2026 pelas
   fotos do dono (4 de dentro, 4 de fora, mais as da lista dele) e pelo
   satélite de 3 px/m, medido de metro em metro. O campo corre de sudoeste a
   nordeste; no quadro o NOROESTE (a tribuna) fica em cima e o NORDESTE (a
   visitante, na Rua D-6) à direita.
   O MEIO DO CAMPO é o do círculo central e das duas linhas de gol (a 105 m
   uma da outra): fica 2,2 m a noroeste do ponto da lista (-16.670163, -49.284225
   → -16.670152, -49.284242; 1,2 m pro norte e 1,9 m pro oeste). O norte
   (55,6) bate com a grama, com o gramado do mapa e com as ruas.
   A PLANTA (satélite; as sombras caem pra -u, então a faixa escura do lado
   de -u de cada telhado é sombra, e a estrutura de cada um está onde se vê):
   · a GRAMA vai de u -59,3 a 60,9 e de v -39,3 a 39,3; nas duas laterais
     corre a FAIXA VERMELHA (4,5 m), que dobra os cantos e acaba neles;
   · QUATRO ARQUIBANCADAS RETAS E SOLTAS, de cantos abertos, cada uma com o
     seu telhado branco plano em cima de pilares no fundo:
     - a TRIBUNA (em cima): de u -63,3 a 59,2, a frente em v 47,5, elevada
       (o muro vermelho de 3,6 m, com os bancos de reserva ao pé), um lance
       só de 13 fileiras; 4 blocos de cadeira branca do lado da T.D.A., o
       bloco da TRIBUNA (fileiras vermelhas e pretas) de u -6,7 a 10 e 3
       blocos brancos do lado da visitante; no fundo, as cabines de vidro
       (até 61,7) e, do lado da T.D.A., o prédio dos CAMAROTES (até 69,7);
       o telhado de 47 a 61,7;
     - a GERAL (embaixo): de u -57,5 a 68,5, a frente em -48 e o fundo em
       -62, elevada (3 m), de cadeira branca e escada vermelha; a fachada de
       quadros brancos dá direto na Rua P-25; o telhado cobre tudo;
     - a T.D.A. (à esquerda, a dos Dragões Atleticanos): de v -40,5 a 44,5,
       a 10 m da grama (o pátio de cimento na frente), de 69 a 85,5, com as
       cinco escadinhas que sobem do pátio pra frente dela (as manchas
       escuras do satélite, medidas uma a uma); o telhado de 69,2 a 85,7;
     - a VISITANTE (à direita): de v -42,5 a 44,5, colada na grama (61,5) e
       funda (até 84), com o corredor do alto atrás; o telhado só na parte
       de trás (69,9 a 83,4) — a sombra dele cai nas fileiras da frente.
   · AS TORRES DE LUZ: duas de tubo atrás da T.D.A. e duas de treliça atrás
     da visitante (as sombras: os pés em u -87,5 e 85,5).
   · O TERRENO: a esplanada de cimento até o muro branco de faixa vermelha
     (u -105,2 e 102,4; v 88,4 em cima, com o estacionamento atrás da
     tribuna), o recorte da praça listrada de vermelho e preto no canto da
     Av. 24 de Outubro (o muro em v -51,2) e o telão nesse canto.
   AS FOTOS QUE NÃO VALEM: a externa 1 do zip (o estádio antigo, de cadeira
   vermelha e sem telhados), a externa 5 da lista (outro estádio, em Rio
   Branco) e a interna 5 da lista (a obra do telhado da Geral). A interna 2
   do zip é de 2019 (a Geral ainda sem telhado): dela só a T.D.A.
   OS SETORES (o mapa do clube): T.D.A. atrás do gol do sudoeste, Geral na
   lateral do sudeste, Camarotes e Tribuna em cima, VISITANTES atrás do gol
   do nordeste, com a entrada pela Rua D-6; a casa entra pela Av.
   Perimetral e pela Av. 24 de Outubro. */
const RAD = Math.PI / 180;
const A = (u, v) => Math.atan2(v, u) / RAD;
const A360 = (u, v) => (A(u, v) + 360) % 360;
/* cada arquibancada com o seu contorno (retângulo de canto quase vivo): `b` é a beira de uma lateral, `a` a de um fundo */
const LAT = b => ({ a: 95, b, r: 0.5 }), FUN = a => ({ a, b: 75, r: 0.5 });
const BR = '#eceae4', BR2 = '#e2e0d9', VM = '#b3262c', PT = '#2b2d31', BRANCO = '#ecebe6';
const CIMENTO = '#c6c0b0', FAIXA = '#a64e4a', TETO = '#e9ebea', TETO2 = '#dfe2e1', TRELICA = '#d7dad8', PILAR = '#e6e8e6';
/* a cadeira branca de escada vermelha (o padrão das quatro), sem boca (o acesso é pela frente); o muro da frente e as pontas de
   cada arquibancada são paredes vermelhas (as fotos) */
const CAD = { cor: BR, cor2: BR2, padrao: 'mosaico', mistura: 0.25, corEscada: VM, vomitorios: false, paredeAtras: true, corFachada: BRANCO, corMureta: VM, corLado: VM };
/* o telhado branco plano, medido do fundo da arquibancada (pelas colunas: as pontas saem em esquadro) */
const COB = (h, larg, mais) => ({ h, larg, avanco: 0.3, cai: 0.6, cor: TETO, cor2: TETO2, listras: true, corTrelica: TRELICA, corPilar: PILAR, pelaColuna: true, ...mais });
/* o muro do terreno: um bloco fino girado por trecho (os pontos em ordem) */
const MURO = (pts, h = 2.4) => pts.slice(1).flatMap((q, i) => { const p = pts[i], du = q[0] - p[0], dv = q[1] - p[1], L = Math.hypot(du, dv), g = Math.atan2(dv, du) / RAD;
  return [{ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: L, d: 0.4, h, cor: '#ebe8e1', giro: g }, { u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: L + 0.1, d: 0.5, h: 0.6, y: h, cor: VM, giro: g }]; });

/* os ângulos das pontas de cada arquibancada, na beira de dentro dela */
const VIS = [A(61.5, -42.5), A(61.5, 44.5)], TRI = [A(59.2, 47.5), A(-63.3, 47.5)], TDA = [A360(-69, 44.5), A360(-69, -40.5)], GER = [A360(-57.5, -48), A360(68.5, -48)];
/* a tribuna em três pedaços (u): os 4 blocos brancos do lado da T.D.A., o bloco vermelho e preto e os 3 brancos do lado da visitante */
const TRI_A = A(10, 47.5), TRI_B = A(-6.7, 47.5);
/* as escadas da T.D.A. caem nas escadinhas da frente (v medidos no satélite); o último bloco, do lado da tribuna, é estreito */
const ESC_TDA = [-27.3, -9.3, 8.3, 28.8, 41.3];
const TDA_TRECHOS = (() => { const vs = [44.5, ...ESC_TDA.slice().reverse(), -40.5], r = [];
  for (let i = 0; i < vs.length - 1; i++) r.push({ ...CAD, de: A360(-69, vs[i]), ate: A360(-69, vs[i + 1]), dentro: FUN(69), fora: FUN(85.5), h: [2.2, 10],
    fileiras: 18, corredor: 0, escadaNaBorda: i > 0, corredorFrente: 1.4 });
  r[0].cobertura = COB(13.8, 16.35, { de: TDA[0], ate: TDA[1] });
  return r; })();

/* OS ARREDORES: o terreno murado inteiro é o estádio (o torcedor entra pelos portões do muro de fora, como no mapa do clube),
   com o recorte da praça da Av. 24 de Outubro, que fica de fora */
const SOLIDO = [[-105.8, 89], [103, 89], [103, -64.6], [69.1, -64.6], [69.1, -65.6], [-58.1, -65.6], [-58.1, -51.8], [-105.8, -51.8]];
/* a PRAÇA da esquina da Av. 24 de Outubro com a Perimetral (cimento) e as listras vermelhas e pretas dela, medidas no satélite */
const PRACA = [[-105.6, -52], [-58.3, -52], [-58.3, -66], [-72, -72.5], [-85, -73.5], [-108, -62]];
const LISTRAS_PRACA = [{ pts: [[-95, -63.7], [-61, -63.7], [-61, -73.7], [-95, -73.7]], cor: '#2e2b2c' },
  ...[0, 1, 2, 3, 4].map(i => ({ pts: [[-95, -64.2 - 2 * i], [-61, -64.2 - 2 * i], [-61, -65.2 - 2 * i], [-95, -65.2 - 2 * i]], cor: '#b3262c' }))];

/* o que há em volta nas duas cenas (a de dentro e a dos arredores): a esplanada de cima, atrás da tribuna (cimento batido, sem a
   rua de serviço do mapa, que o satélite não mostra), a cerca viva no muro do fundo, as árvores do canto da Geral com a
   visitante e as palmeiras e árvores do outro lado da Rua P-25 */
const EM_VOLTA = [
  { tipo: 'piso', pts: [[-105, 61.8], [102.2, 61.8], [102.2, 88.2], [-105, 88.2]], padrao: 'liso', cor: '#c4bca8' },
  /* (as árvores com o ponto e o raio da copa de cada uma: a mancha solta os arredores tiram da esplanada murada e do piso) */
  { tipo: 'arvores', pts: Array.from({ length: 23 }, (_, i) => [-98 + i * 8.8, 87.1, 1.8]) },
  { tipo: 'arvores', pts: [[76, -50, 3.2], [84, -49, 3.4], [92, -50, 3], [79, -57, 3.6], [88, -57, 3.8], [96, -56, 3.2]] },
  { tipo: 'palmeiras', pts: Array.from({ length: 8 }, (_, i) => [-28 + i * 7.2, -77.6]), h: 9 },
  { tipo: 'arvores', pts: [[52, -78.5, 3], [61, -78.5, 3.2], [83, -78, 3], [92, -78, 3.4], [101, -77.5, 3]] }
];

export default {
  id: 'estadio-antonio-accyoly', nome: 'Antonio Accyoly', clubes: ['atletico-go'], norte: 55.6, vazado: 0.3, folga: 40,
  chao: { cor: '#bdb6a3' },
  campo: { corMargem: '#3f8a4b' },
  /* as grades e os corrimãos são vermelhos (as fotos); em volta do campo não há alambrado alto, só a grade vermelha baixa
     (1,1 m) na beira da faixa, do pátio e das passarelas */
  corMureta: VM, corAlambrado: '#b5383c',
  alambrado: { h: 1.1, cor: '#b5383c', corBase: VM },
  aneis: [
    /* a FAIXA VERMELHA das laterais (dobra os cantos) e a beira de cimento nos fundos */
    { dentro: { a: 60, b: 39.3, r: 4 }, fora: { a: 61.5, b: 43.8, r: 6 }, reto: true, h: [0.15, 0.15], fileiras: 2, corredorFrente: 0,
      trechos: [
        { de: A(60, -30), ate: A(60, 30), tipo: 'passagem', cor: '#d3cfc4' },
        { de: A(60, 30), ate: A360(-60, 30), tipo: 'passagem', cor: FAIXA },
        { de: A360(-60, 30), ate: A360(-60, -30), tipo: 'passagem', cor: CIMENTO },
        { de: A360(-60, -30), ate: A360(60, -30), tipo: 'passagem', cor: FAIXA }
      ] },
    { dentro: LAT(43.8), fora: LAT(47.5), reto: true, h: [1.5, 12.6], fileiras: 26, corredorFrente: 1.5,
      trechos: [
        /* À DIREITA (nordeste): a VISITANTE, colada na grama e funda; o telhado só na parte de trás */
        ...[[-42.5, -28], [-28, -13.5], [-13.5, 1], [1, 15.5], [15.5, 30], [30, 44.5]].map(([v0, v1], i) => ({ ...CAD, de: A(61.5, v0), ate: A(61.5, v1),
          dentro: FUN(61.5), fora: FUN(84), h: [1.5, 12.6], corredor: 0, escadaNaBorda: i > 0, corredorFrente: 1.5,
          ...(i === 0 ? { cobertura: COB(16.2, 14.15, { de: VIS[0], ate: VIS[1], avanco: -0.65, cai: 0.4 }) } : {}) })),
        /* EM CIMA (noroeste): a passarela de cimento ao pé do muro da tribuna, com os bancos de reserva */
        { de: A(60.4, 43.8), ate: 144, tipo: 'passagem', dentro: LAT(43.8), fora: LAT(47.5), cor: '#bdb8ab' },
        /* À ESQUERDA (sudoeste): o PÁTIO de cimento entre a grama e a T.D.A. */
        { de: 144.1, ate: A360(-61.5, -43.8), tipo: 'passagem', dentro: FUN(61.5), fora: FUN(69), cor: CIMENTO },
        /* EMBAIXO (sudeste): a passarela ao pé do muro da Geral */
        { de: A360(-61.5, -43.8) + 0.05, ate: A360(61.5, -42.5) - 0.05, tipo: 'passagem', dentro: LAT(43.8), fora: LAT(48), cor: '#c2bcae' }
      ] },
    { dentro: LAT(47.5), fora: { a: 92, b: 70, r: 0.5 }, reto: true, h: [3.6, 9.6], fileiras: 13, corredorFrente: 1.2,
      trechos: [
        /* o corredor do alto da visitante, atrás da última fileira */
        { de: A(84, -42.5), ate: A(84, 44.5), tipo: 'passagem', alt: 12.6, dentro: FUN(84), fora: FUN(87.5), cor: '#cfcbc2', corFachada: BRANCO },
        /* A TRIBUNA, elevada: 3 blocos brancos do lado da visitante, o bloco vermelho e preto, 4 brancos do lado da T.D.A. */
        { ...CAD, de: TRI[0], ate: TRI_A, dentro: LAT(47.5), fora: LAT(59.5), corredor: 16.4, escadaNaBorda: false, parapeito: 1.2,
          cobertura: COB(15.6, 12.5, { avanco: 2.2, cai: 0.5 }) },
        { ...CAD, de: TRI_A, ate: TRI_B, dentro: LAT(47.5), fora: LAT(59.5), padrao: 'faixas', cores: [VM, VM, PT], faixaM: 0.85, corEscada: BR, corredor: 0, escadaNaBorda: true,
          pisoPintado: true, parapeito: 1.2, cobertura: COB(16.4, 12.5, { avanco: 2.2, cai: 0.5 }) },
        { ...CAD, de: TRI_B, ate: TRI[1], dentro: LAT(47.5), fora: LAT(59.5), corredor: 14.15, escadaNaBorda: true, parapeito: 1.2,
          cobertura: COB(15.6, 12.5, { avanco: 2.2, cai: 0.5 }) },
        /* A T.D.A., 10 m pra trás da grama */
        ...TDA_TRECHOS,
        /* A GERAL, elevada, de ponta a ponta debaixo do telhado */
        { ...CAD, de: GER[0], ate: GER[1], dentro: LAT(48), fora: LAT(62), h: [3, 9.6], fileiras: 15, corredor: 12.6, escadaNaBorda: false, corredorFrente: 1.5,
          cobertura: COB(13.2, 14, { avanco: 0 }) }
      ] },
    /* as CABINES de vidro no alto da tribuna, atrás da última fileira (o contorno de fora deste último anel só dá o quadro da
       imagem — com a folga de 40 m, o terreno murado inteiro — e a câmera da TV, que assim fica na frente do telhado da Geral) */
    { dentro: LAT(59.5), fora: { a: 92, b: 50, r: 0.5 }, reto: true, h: [9.6, 9.6], fileiras: 2, corredorFrente: 0,
      trechos: [
        { de: A(59.2, 59.5), ate: A(-63.3, 59.5), tipo: 'passagem', alt: 9.6, dentro: LAT(59.5), fora: LAT(61.7), cor: '#d9d6cf', corFachada: '#55646e' }
      ] }
  ],
  fachada: { cor: BRANCO },
  /* as torres de luz: de tubo atrás da T.D.A., de treliça atrás da visitante (os pés pelas sombras) */
  refletorTipo: 'concreto', refletores: [[-87.5, 24, 34], [-87.5, -28, 34], [85.5, 24, 36], [85.5, -25, 36]],
  blocos: [
    /* o prédio dos CAMAROTES atrás da tribuna, do lado da T.D.A. (u -63,3 a 10), com a faixa de janelas e a faixa vermelha */
    { u: -26.65, v: 65.7, w: 73.3, d: 8, h: 12.4, cor: '#e9e8e3' },
    { u: -26.65, v: 61.65, w: 73.3, d: 0.2, h: 2.2, y: 9.8, cor: '#4a5863' }, { u: -26.65, v: 61.6, w: 73.4, d: 0.25, h: 0.5, y: 12.1, cor: VM },
    /* a escada de fora na ponta da tribuna do lado da visitante, e a torre de escada na ponta da T.D.A. */
    { u: 66.5, v: 54, w: 7, d: 8, h: 9.6, cor: '#d9d6cf' }, { u: -65.5, v: 58, w: 4.5, d: 20, h: 11, cor: '#e3e1da' },
    /* os bancos de reserva ao pé da tribuna, com o túnel no meio */
    { u: -5, v: 45.6, w: 10, d: 2.2, h: 2.1, cor: '#c9343a' }, { u: 9.5, v: 45.6, w: 10, d: 2.2, h: 2.1, cor: '#c9343a' },
    /* AS ESCADINHAS que sobem do pátio pra frente da T.D.A. (as manchas escuras do satélite, v e comprimento medidos) */
    ...[[-27.3, 11.5], [-9.3, 5.5], [8.3, 5.5], [28.8, 7.5], [41.3, 4.5]].flatMap(([v, L]) => [0, 1, 2].map(k => ({ u: -66.6, v: v - L / 2 + L * (k + 0.5) / 3, w: 2, d: L / 3, h: 0.75 * (k + 1), cor: '#8e2a2c' }))),
    /* as placas de publicidade (genéricas) na beira da faixa */
    ...[[-30, 41.6], [30, 41.6], [-30, -41.6], [30, -41.6]].map(([u, v]) => ({ u, v, w: 44, d: 0.3, h: 0.9, cor: '#2d3340' })),
    /* o TELÃO no canto da Geral com a T.D.A., virado pro campo */
    { u: -75, v: -49, w: 10, d: 0.8, h: 6, y: 4, cor: '#1c1d20', giro: -35 }, { u: -74.6, v: -49.4, w: 0.6, d: 0.6, h: 4, cor: '#6a6d70' },
    /* a fachada da Geral na Rua P-25: os quadros brancos (pilares) e a faixa vermelha no alto */
    ...Array.from({ length: 22 }, (_, i) => ({ u: -55 + i * 5.85, v: -63.4, w: 0.9, d: 2.8, h: 9.6, cor: '#f1f0eb' })),
    { u: 5.5, v: -64.6, w: 126, d: 0.5, h: 1.2, y: 9.6, cor: VM },
    /* as construções baixas da esplanada (satélite): a do portão do estacionamento, na Perimetral, a casinha do canto de cima, o
       galpão de telhado azulado no canto da Rua D-6 e o quiosque atrás da visitante */
    { u: -92.5, v: 55, w: 7, d: 18.5, h: 4.5, cor: '#dddbd4' }, { u: -96, v: 85.5, w: 8, d: 5, h: 3.2, cor: '#e6e4de' },
    { u: 99.6, v: 81, w: 5, d: 15, h: 4, cor: '#a7b5c0' }, { u: 90, v: 7, w: 6, d: 8, h: 3.2, cor: '#9c5446' },
    /* o prédio baixo do clube no muro da Av. Perimetral, perto da praça */
    { u: -96, v: -41.5, w: 18, d: 19, h: 5, cor: '#e8e6df' },
    /* O MURO do terreno: a Perimetral, o fundo do estacionamento, a Rua D-6, o canto da P-25 e o recorte da praça */
    ...MURO([[-105.2, -51.2], [-105.2, 88.4], [102.4, 88.4], [102.4, -64], [68.6, -64]]),
    ...MURO([[-105.2, -51.2], [-57.4, -51.2]])
  ],
  /* a câmera da foto do dono tirada da passarela da Geral, perto do canto da visitante, olhando a T.D.A. e a tribuna */
  vista: [55, 5.5, -50.5, -62, 4, 38],
  entorno: [
    ...EM_VOLTA,
    /* (só na cena de dentro) as ruas de volta e o bairro; na cena dos arredores entram as ruas do mapa */
    { tipo: 'rua', de: [-110, 130], ate: [-116, -62], larg: 10, arredores: false }, { tipo: 'rua', de: [-116, -62], ate: [-93, -93], larg: 10, arredores: false },
    { tipo: 'rua', de: [114, 130], ate: [113, -66], larg: 8, arredores: false }, { tipo: 'rua', de: [-72, -74], ate: [150, -66], larg: 8, arredores: false },
    { tipo: 'casas', u: -150, v: 20, nu: 2, nv: 9, passo: 15, arredores: false }, { tipo: 'casas', u: 140, v: 30, nu: 2, nv: 9, passo: 15, arredores: false },
    { tipo: 'casas', u: 10, v: -88, nu: 12, nv: 1, passo: 15, arredores: false }, { tipo: 'casas', u: 10, v: 104, nu: 13, nv: 1, passo: 15, arredores: false },
  ],
  jogo: { mandante1: [162, 198], mandante2: [245, 295], mandante3: [65, 115], visitante: [-22, 22], tunelMandante: 180, tunelVisitante: 0, folgaPM: 3,
          fracao: { mandante1: 0.6, mandante2: 0.6, mandante3: 0.6, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { dragoes_atleticanos: 'mandante1' } },
  /* OS ARREDORES (24/12/2026; sem marcas do dono, as marcas são minhas): o mapa de ruas (arredores/estadio-antonio-accyoly.osm.mjs)
     baixado no MEIO DO CAMPO de verdade e no mesmo norte; as ruas batem com o satélite. O terreno é um quarteirão murado: a Av.
     Perimetral à esquerda (atrás da T.D.A.), o estacionamento em cima (a rua de serviço do mapa fica debaixo do piso da
     esplanada, que o satélite mostra de cimento), a Rua D-6 à direita (atrás da
     visitante) e a Rua P-25 embaixo (a fachada da Geral dá direto nela); no canto de baixo à esquerda, a praça listrada da Av.
     24 de Outubro, fora do muro.
     · as ENTRADAS da casa (o mapa do clube: "Entrada torcida ACG — Av. Perimetral" e "— Av. 24 de Outubro"): a 1ª (a dos
       Dragões, que ficam na T.D.A.) no muro da Perimetral, atrás da T.D.A.; a 2ª (a Geral) no muro da praça da 24 de Outubro,
       perto do nó de entrada do mapa; a 3ª (tribuna e camarotes) no portão do estacionamento, na Perimetral (o portão do mapa).
       O ponto de cada uma no muro é leitura minha;
     · a ENTRADA da visitante no muro da Rua D-6, atrás da arquibancada dela ("Entrada torcida visitante — Rua D-6"; o ponto, do
       lado da Geral, onde o mapa do clube põe o número, é leitura minha);
     · as CHEGADAS: os Dragões pela Perimetral, do norte; a Geral pela 24 de Outubro, do sul; a tribuna pela Av. Senador Jaime, do
       noroeste; a visitante pela Rua D-6, do norte (longe das três da casa);
     · o CORTE: o quarteirão do estádio e a primeira volta de quarteirões (até a Rua F a leste, a Av. Alberto Miguel a oeste e o
       muro do Cemitério Santana embaixo). */
  ajusteArredores: { solido: SOLIDO, pisos: [{ pts: PRACA, cor: '#c9c3b5' }, ...LISTRAS_PRACA], entorno: EM_VOLTA },
  marcas: { rumo: 55.6, centro: [-16.670152, -49.284242],
    pontos: [{ k: 'entrada', de: 'atletico-go', u: -110, v: 4 }, { k: 'entrada', de: 'atletico-go', u: -99, v: -57 }, { k: 'entrada', de: 'atletico-go', u: -110, v: 75 },
             { k: 'entrada', de: 'visitante', u: 107, v: -20 },
             { k: 'chegada', de: 'atletico-go', u: -106, v: 145 }, { k: 'chegada', de: 'atletico-go', u: -79, v: -110 }, { k: 'chegada', de: 'atletico-go', u: -190, v: 54 },
             { k: 'chegada', de: 'visitante', u: 110, v: 146 }],
    corte: [[-195, 150], [200, 150], [200, -112], [-195, -112]] }
};

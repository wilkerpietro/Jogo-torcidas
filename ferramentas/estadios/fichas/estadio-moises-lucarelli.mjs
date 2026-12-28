/* MOISÉS LUCARELLI (o Majestoso — Ponte Preta, Campinas) — pelo satélite e
   pelas fotos de referência (15/11/2026); REFEITO em 24/12/2026 pelas fotos
   do dono (4 de dentro, 4 de fora) e pelo satélite de 3 px/m, medido de
   5 em 5 m. O campo corre de nordeste a sudoeste; no quadro o NOROESTE (a
   coberta) fica em cima e o NORDESTE (a entrada das torres) à direita.
   O MEIO DO CAMPO é o das linhas pintadas (o gol de 106,7 x 68,2 m): fica
   3,3 m ao sul do ponto que veio na lista (-22.913570, -47.051216); o
   norte (43,8) bate com as linhas e com as ruas do mapa.
   A PLANTA (satélite, medida na sombra do muro e na beira dos degraus):
   · a GRAMA não é oval: retângulo de canto redondo, 158 x 74 m;
   · a GRADE do campo (o muro branco com o alambrado) a 44 m do meio nas
     laterais e 85 m nos fundos; entre ela e a arquibancada, o ASFALTO:
     6 a 8 m nas laterais, 13 m no fundo da entrada (onde param os carros)
     e 20 m no fundo sudoeste, o PÁTIO, com o muro branco em arco a 90 m;
   · a FRENTE DA ARQUIBANCADA a 50,5 m do meio em cima e 52,8 m embaixo,
     98 m no fundo da entrada e 104,5 m no fundo sudoeste; cantos largos;
   · o MURO DE FORA a 75,5 m em cima (o fundo da coberta, com os
     camarotes), 70 m embaixo, 121 m na entrada e 116,7 m no sudoeste (o
     mapa de ruas tem esse muro 3 m pra dentro no sudoeste; vale o satélite).
   Os lances, de nordeste pra cá, no sentido anti-horário:
   · O FUNDO DA ENTRADA: a parte de baixo de degrau claro, a de cima de
     cadeira azul-marinho; em cima, o placar, o telão preto e as duas torres
     brancas do prédio da entrada (as sombras delas caem nos degraus).
   · O CANTO NORTE (Setor Jovem): cadeira azul-marinho debaixo do TELHADO
     CLARO de telha ondulada, que acompanha a curva (medido: a frente de
     55 a 43 m, o fundo de 71,5 a 58 m).
   · A COBERTA (Vitalícia), de u = -42 a 41,5: cadeira branca (a foto de
     baixo do telhado mostra cadeira branca de número amarelo; a faixa
     escura que o satélite mostra na frente do telhado é a SOMBRA dele, de
     cinza neutro, e o azul de u 22 a 42 é a sombra do canto norte, de
     beira diagonal); o telhado marrom de u = -33,5 a 41,5, de 59,7 a 62,5 m
     na frente (um pouco torta, mais funda na ponta oeste) até 74,5 m.
   · O CANTO OESTE: arquibancada descoberta em curva, de degrau branco com
     o espelho escuro, virada pro pátio.
   · O FUNDO SUDOESTE: a arquibancada RASA (poucos degraus junto ao muro de
     fora, dono 15/11/2026) com o gradil branco na frente, e o pátio.
   · O CANTO SUL: a VISITANTE — um lance curto de degrau cinza com os
     números amarelos, fechado do lado da casa pelo MURO PRETO alto (a 205
     graus; a foto aérea do sudoeste e a foto de dentro da visitante; o
     ônibus da visita para do lado de fora, nesse canto).
   · A ARQUIBANCADA DO SUDESTE, do muro preto até o canto leste: degrau
     pintado de branco, as escadas amarelas a cada 25 m (medidas) e o
     PONTE PRETA em letra preta de ponta a ponta (dono, 15/11/2026; as fotos
     de 2022 em diante).
   OS SETORES: coberta = Vitalícia; canto norte = Setor Jovem; o sudeste e
   o fundo da entrada = arquibancada/Família; o pátio e a rasa = a geral;
   o canto sul = a visitante (portão 3 na venda de 2022; o lugar do portão
   é leitura minha, pelas fotos).
   AS TORRES DE LUZ: quatro, medidas pela sombra: em u = -29,5 e 47,3, atrás
   do fundo da coberta e no alto da arquibancada do sudeste.
   O QUE FICOU DE FORA: o escudo pintado no meio do fundo da entrada, as
   faixas pretas e brancas do alto do muro e o rodapé preto da fachada. */
const RAD = Math.PI / 180;
const CIM = '#d0d0ca', CIM2 = '#c3c3bd', AM = '#d8c04a';                 /* o degrau pintado de branco e a escada amarela */
const BRANCA = '#e4e4df', MARINHO = '#24304a', MARINHO2 = '#1e2940';      /* as cadeiras */
/* um contorno dado pelos pontos (no quadro do campo): o raio visto de `o` na direção `ang` */
const RAIO = (pts, ang, o = [0, 0]) => { const dx = Math.cos(ang * RAD), dy = Math.sin(ang * RAD); let r = 0;
  for (let k = 0; k < pts.length; k++) { const [x1, y1] = pts[k], [x2, y2] = pts[(k + 1) % pts.length], ax = x1 - o[0], ay = y1 - o[1], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue; const q = (ax * ey - ay * ex) / den, w = (ax * dy - ay * dx) / den; if (q > 0 && w >= 0 && w <= 1) r = Math.max(r, q); }
  return r; };
const POLI = pts => ({ forma: 'raios', raios: Array.from({ length: 720 }, (_, i) => RAIO(pts, i * 0.5)),
  a: Math.max(RAIO(pts, 0), RAIO(pts, 180)), b: Math.max(RAIO(pts, 90), RAIO(pts, 270)) });
/* o arco do muro de fora em volta do fundo da entrada (o prédio branco em curva): centro em u = 49,5, raio 71,5 */
const CU = 49.5, RF = 71.5, NA_CURVA = (fi, raio) => [CU + raio * Math.cos(fi * RAD), raio * Math.sin(fi * RAD)];
const ARCO = (de, ate, passo) => { const q = []; for (let fi = de; fi <= ate + 1e-6; fi += passo) q.push(NA_CURVA(fi, RF)); return q; };

/* A GRAMA, a GRADE do campo e a FRENTE DA ARQUIBANCADA (medidas no satélite, no quadro do campo) */
const GRAMA = { a: 79, b: 37.1, r: 20 }, I = { a: 84.7, b: 44.3, r: 36 };
const PONTOS_P = [[97.7, 0], [97.5, 10], [93, 20], [86.7, 30], [80, 38.5], [72, 44.5], [60, 47], [50, 47.5], [40, 48.3], [30, 49.5], [20, 50.5],
  [0, 50.5], [-20, 50.5], [-30, 50.2], [-40, 49.4], [-50, 47.8], [-60, 46.5], [-70, 45], [-80, 41], [-88, 37], [-95, 32], [-100, 27], [-104, 20],
  [-104.5, 10], [-104.5, -10], [-104, -18], [-101, -25], [-96, -31], [-90, -37], [-83, -43], [-75, -47], [-65, -49.5], [-55, -51.5], [-50, -52.5],
  [0, -52.8], [40, -52], [50, -50.3], [60, -48.3], [70, -46.3], [78, -42], [84, -36], [89.3, -30], [92, -20], [97, -10]];
/* O MURO DE FORA: o arco do prédio da entrada, o fundo da coberta, o canto oeste, o sudoeste (pela sombra do muro), o canto sul */
const PONTOS_F = [...ARCO(-58, 52, 5), [45.2, 70.5], [20, 75], [0, 75.5], [-20, 75.5], [-34, 74.5], [-47.6, 68.6], [-58, 65], [-65, 63], [-80, 58.5],
  [-90, 53], [-100, 46], [-108, 37], [-113, 25], [-116.3, 10], [-116.7, 0], [-115.7, -10], [-113, -20], [-106.7, -30], [-100, -41], [-90, -50],
  [-80, -56], [-70, -59.5], [-60, -62.5], [-50, -64.5], [-40, -66.5], [-20, -69], [0, -69.8], [20, -70.3], [40, -69.5], [56, -68.7]];
const P = POLI(PONTOS_P), F = POLI(PONTOS_F);
/* um ponto do muro de fora visto do centro da curva da entrada (pras janelas e as torres) */
const NO_MURO = (fi, mais = 0) => { const r = RAIO(PONTOS_F, fi, [CU, 0]) + mais; return [CU + r * Math.cos(fi * RAD), r * Math.sin(fi * RAD)]; };

/* A FACHADA DA ENTRADA (a foto do dono): o prédio branco em curva, de janelas escuras em três fileiras, as duas torres e, na
   frente, o calçadão de listras pretas e brancas em leque. Tudo gira em volta do centro da curva do fundo nordeste. */
const JANELA = (fi, y, h) => { const [u, v] = NO_MURO(fi, 0.1); return { u, v, w: 0.35, d: 2.5, h, y, cor: '#2b2d31', giro: fi }; };
const FILEIRAS = fi => [JANELA(fi, 1.2, 2.2), JANELA(fi, 5, 1.5), JANELA(fi, 8.2, 1.4)];
const JANELAS = [
  ...Array.from({ length: 12 }, (_, i) => FILEIRAS(-17 - i * 3.6)).flat(),                       /* do lado do sudeste, até o canto */
  ...Array.from({ length: 9 }, (_, i) => FILEIRAS(17 + i * 3.6)).flat()                          /* do lado da coberta, até o canto */
];
const TORRE = (fi, faixas) => { const [u, v] = NA_CURVA(fi, RF - 0.5);
  return [{ u, v, w: 7, d: 7, h: 23, cor: '#f1f1ed', giro: fi }, { u, v, w: 5, d: 5, h: 1.2, y: 23, cor: '#3a3c40', giro: fi },
    ...faixas.map(([t, larg]) => { const [a, b] = NA_CURVA(fi, RF + 3.1); return { u: a - t * Math.sin(fi * RAD), v: b + t * Math.cos(fi * RAD), w: 0.3, d: larg, h: 13, y: 6.5, cor: '#1d1e21', giro: fi }; })]; };
/* (o leque de listras pega a frente da entrada, de -34 a 34 graus, e vai do muro até 9,5 m pra fora, antes da rua de volta) */
const LISTRAS = Array.from({ length: 30 }, (_, i) => { const fi = -34 + 1.14 + i * 2.28, [u, v] = NA_CURVA(fi, RF + 5.25);
  return { tipo: 'grama', u, v, w: 8.5, d: 3.05, cor: i % 2 ? '#eeeeea' : '#1d1e21', giro: fi, arredores: false }; });
/* (na cena dos arredores o calçadão em volta do estádio cobre o entorno de grama: lá as listras vão como piso, por cima dele) */
const LISTRAS_PISO = Array.from({ length: 30 }, (_, i) => { const a = -34 + i * 2.28, b = a + 2.28;
  return { pts: [NA_CURVA(a, RF + 1), NA_CURVA(b, RF + 1), NA_CURVA(b, RF + 9.5), NA_CURVA(a, RF + 9.5)], cor: i % 2 ? '#eeeeea' : '#1d1e21' }; });
/* o parque da linha do trem, a oeste (satélite), em dois pedaços, um de cada lado da Rua Álvaro Ribeiro */
const PARQUE_DO_TREM = [[[-190, 92], [-183, 88], [-164, 52], [-159, 42], [-190, 42]],
  [[-190, 24], [-150, 24], [-146, 12], [-138, -30], [-128, -62], [-142, -100], [-158, -160], [-190, -160]]];
/* o degrau pintado de branco, sem cadeira, com a escada amarela */
const DEGRAU = (de, ate, mais) => ({ de, ate, cor: CIM, cor2: CIM2, padrao: 'mosaico', mistura: 0.4, semCadeiras: true, corredor: 16, corEscada: AM, vomitorios: false, ...mais });
/* as escadas da coberta, de 8 em 8 m (o satélite), no ângulo em que cada uma sai da frente do lance (v = 50,5) */
const ESCADAS_COBERTA = [-34.75, -26.75, -18.75, -10.75, -2.75, 5.25, 13.25, 21.25, 29.25, 37.25].map(u => Math.atan2(50.5, u) / RAD);
/* o MURO PRETO entre a visitante e a casa: sobe em três lances da frente até o muro de fora, no raio de 205 graus */
const MURO_PRETO = [[97.5, 4.2, 4.5], [101.5, 4.2, 7], [105.5, 4.2, 9.5]].map(([r, w, h]) => ({ u: r * Math.cos(205 * RAD), v: r * Math.sin(205 * RAD), w, d: 0.5, h, cor: '#1d1e21', giro: 205 }));

export default {
  id: 'estadio-moises-lucarelli', nome: 'Moisés Lucarelli', clubes: ['ponte-preta'], norte: 43.8, vazado: 0.42, folga: 20,
  corEscada: AM, passoFileira: 0.8, corredorFrente: 1.2,
  /* a vista de perto da entrada, pra conferir a fachada */
  vista: [205, 34, -34, 112, 9, 0],
  chao: { cor: '#77746e' },
  campo: { corMargem: '#55934f', pista: { dentro: GRAMA, fora: I, cor: '#7c776e', raias: 0 } },
  corMureta: '#e9e9e4',
  aneis: [
    /* O ASFALTO entre a grade do campo e a arquibancada: estreito nas laterais, largo no fundo da entrada e no pátio do sudoeste */
    { dentro: I, fora: P, h: [0.2, 0.2], nFileiras: 2, corredorFrente: 0,
      trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#7c776e' }] },
    /* A ARQUIBANCADA */
    { dentro: P, fora: F, h: [1.2, 9.5],
      trechos: [
        /* o fundo da entrada: degrau claro embaixo, cadeira azul-marinho em cima; atrás, o corredor do placar e do telão */
        { de: -31, ate: 25, h: [2, 12.5], corredorFundo: 3.5, padrao: 'fracoes', fracoes: [[0.45, '#c8c6bf'], [1, MARINHO]], cor: MARINHO, corredor: 16,
          corEscada: AM, vomitorios: false, corFachada: '#f1f1ed', parapeito: 2 },
        /* o canto norte (o SETOR JOVEM): cadeira azul-marinho, com o telhado claro por cima do fundo */
        { de: 25, ate: 56, h: [1.5, 12], cor: MARINHO, cor2: MARINHO2, padrao: 'mosaico', mistura: 0.35, corredor: 14, corEscada: AM, vomitorios: false },
        /* a coberta (a VITALÍCIA): cadeira branca; os camarotes no fundo, debaixo do telhado */
        { de: 56, ate: 124, h: [1.2, 12.5], normal: true, corredorFundo: 4, cor: BRANCA, cor2: '#d9d9d3', padrao: 'mosaico', mistura: 0.2, escadasEm: ESCADAS_COBERTA,
          corEscada: AM, vomitorios: false },
        /* o canto oeste: degrau branco descoberto, de espelho escuro, virado pro pátio */
        DEGRAU(124, 169, { h: [1.2, 9], espelhoPintado: true, corEspelho: '#3a3b3f', escadasEm: [144, 150.5, 159.6, 168] }),
        /* o fundo sudoeste: a arquibancada RASA, poucos degraus largos junto ao muro de fora, com o gradil branco na frente */
        DEGRAU(169, 193, { h: [1.5, 4], nFileiras: 5, corredorFrente: 0, cor: '#c4c1b9', cor2: '#b8b5ad', corredor: 14 }),
        /* o canto sul: a VISITANTE, degrau cinza com os números amarelos */
        DEGRAU(193, 205, { h: [1.2, 8], cor: '#c9c9c2', cor2: AM, mistura: 0.08, corredor: 12 }),
        /* a arquibancada do sudeste, do muro preto até o canto leste, com o PONTE PRETA escrito no degrau (dono, 15/11/2026) e as
           escadas amarelas onde o satélite mostra (a cada 25 m) */
        DEGRAU(205, 329, { h: [1.2, 9.5], normal: true, corredorFundo: 3, escadasEm: [217.8, 233.9, 256.6, 283.3, 306.2, 323.6],
          passoFileira: 0.45, celula: 0.4, texto: 'PONTE PRETA', corTexto: '#2b2d31', textoLargura: 0.9, textoAltura: 0.7 })
      ] }
  ],
  telhados: [
    /* o telhado marrom da coberta, de frente um pouco torta */
    { y: 16.5, h: 0.5, cor: '#635444', pontos: [[-33.5, 62.5], [41.5, 59.7], [41.5, 74.5], [-33.5, 74.5]] },
    /* o telhado claro do canto norte, de telha ondulada, acompanhando a curva */
    { y: 16, h: 0.5, cor: '#bdbcb6', pontos: [[41.5, 55.5], [50, 54], [60, 52], [70, 49.7], [78, 46.5], [85, 42.5], [95, 56], [86, 58.5], [75, 64], [65, 66.5], [55, 69.5], [41.5, 71.5]] }
  ],
  fachada: { cor: '#f1f1ed' },
  /* as quatro torres de luz, pelas sombras */
  refletores: [[47.3, 76, 32], [-29.5, 76.5, 32], [-30, -67.5, 32], [47.3, -67.5, 32]],
  blocos: [
    /* as pontas da coberta: a parede branca do lado oeste e a torre de escada do lado do canto norte */
    { u: -37.8, v: 66.5, w: 8.5, d: 17, h: 16.5, cor: '#e9e9e4' }, { u: 43.5, v: 64, w: 3.5, d: 16, h: 16, cor: '#e9e9e4' },
    /* os pilares brancos da frente do telhado da coberta */
    ...[-34, -22, -10, 2, 14, 26, 38].map(u => ({ u, v: 61.4 - 0.037 * u, w: 0.5, d: 0.5, h: 16.5, cor: '#eeeeea' })),
    /* A ENTRADA: o corpo do meio com o letreiro em pé, a faixa escura da sacada e os portões; as duas torres (a da direita de
       quem chega com as listras pretas, a da esquerda com o painel escuro); em cima, a cabine branca, o placar e a placa laranja */
    { u: 119.2, v: 0, w: 3.6, d: 22, h: 13.5, cor: '#f1f1ed', texto: 'ESTÁDIO MOISÉS LUCARELLI|A. A. PONTE PRETA', corTexto: '#2b2d31', textoFace: true, textoLargura: 0.88, textoAltura: 0.15, textoMeio: 0.34 },
    { u: 121.1, v: 0, w: 0.3, d: 20, h: 1.7, y: 3.6, cor: '#8f9194' }, { u: 121.1, v: 0, w: 0.3, d: 12, h: 2.6, cor: '#2b2d31' },
    ...TORRE(12.5, [[-1.5, 0.7], [0, 0.7], [1.5, 0.7]]), ...TORRE(-12.5, [[0, 4]]),
    { u: 117.8, v: 0, w: 4.5, d: 6, h: 3.6, y: 13.5, cor: '#f1f1ed' }, { u: 119.4, v: -7.2, w: 0.6, d: 6.4, h: 3.2, y: 14, cor: '#17181b' },
    { u: 119.4, v: 7.2, w: 0.6, d: 6.4, h: 3.2, y: 14, cor: '#d8662e' },
    ...JANELAS,
    /* o MURO PRETO da visitante */
    ...MURO_PRETO,
    /* o pátio do sudoeste: o muro branco em arco na frente da rasa e o banco branco comprido */
    { u: -90.6, v: 0, w: 1, d: 13, h: 1.4, cor: '#eeeeea' }, { u: -89.2, v: 12.6, w: 1, d: 12, h: 1.4, cor: '#eeeeea', giro: -14 }, { u: -89.2, v: -12.6, w: 1, d: 12, h: 1.4, cor: '#eeeeea', giro: 14 },
    { u: -100.5, v: -12.8, w: 12, d: 1.6, h: 0.9, cor: '#eeeeea' },
    /* a casinha clara no pé da arquibancada do sudeste, perto do canto sul */
    { u: -46, v: -50.5, w: 12, d: 4.5, h: 2.6, cor: '#d9d9d3' },
    /* os bancos de reserva, do lado da coberta, e a faixa de grama sintética na frente deles */
    { u: -6, v: 45.2, w: 12, d: 3, h: 2, cor: '#d9d9d3' }, { u: 9, v: 45.2, w: 12, d: 3, h: 2, cor: '#d9d9d3' },
    { u: 1, v: 40.5, w: 30, d: 6, h: 0.12, cor: '#3f8f86' }
  ],
  entorno: [
    /* o calçadão de listras pretas e brancas em leque na frente da entrada */
    ...LISTRAS,
    /* O QUARTEIRÃO E A VIZINHANÇA, lidos no satélite (28/12/2026); só na cena de dentro: na de fora entram as ruas e as casas do mapa */
    ...[
      { tipo: 'ruas', cor: '#5f5d5e', lista: [[9, [[-190, 84], [-130, 68], [-100, 67], [-60, 77], [0, 80], [60, 77], [100, 62], [128, 36], [137, 2], [128, -30], [100, -56], [60, -71], [0, -76], [-60, -73], [-100, -59], [-122, -30], [-133, 6], [-119, 42], [-100, 67]]], [9, [[-72, 80], [-52, 150]]], [9, [[-104, -62], [-132, -84], [-150, -150]]], [8, [[104, -84], [70, -150]]], [10, [[112, 104], [150, 78], [200, 50]]]] },
      { tipo: 'grama', u: -168, v: -30, w: 44, d: 150, cor: '#7d8650' }, { tipo: 'grama', u: -138, v: 48, w: 34, d: 26, cor: '#6f7f4c' }, { tipo: 'grama', u: 152, v: 6, w: 26, d: 110, cor: '#5d7343' }, { tipo: 'grama', u: 116, v: 72, w: 22, d: 16, cor: '#6f8350' },
      { tipo: 'casas', u: 24, v: 110, nu: 11, nv: 3, passo: 14 }, { tipo: 'casas', u: -124, v: 104, nu: 6, nv: 3, passo: 14 }, { tipo: 'casas', u: -46, v: -106, nu: 8, nv: 3, passo: 14 }, { tipo: 'casas', u: 58, v: -98, nu: 6, nv: 2, passo: 14 }, { tipo: 'casas', u: 130, v: -116, nu: 4, nv: 3, passo: 14 },
      { tipo: 'arvores', pts: [[-142, 58, 11], [-122, 48, 7], [-126, 36, 6], [-134, 36, 5], [-98, -68, 9], [-2, -78, 7], [-12, -104, 10], [50, -77, 6], [-105, 61, 4], [128, -66, 12], [142, -34, 12], [152, 4, 12], [146, 34, 9], [120, 56, 5], [134, 62, 5], [-14, 85, 6], [-60, 116, 9], [104, 98, 7], [166, -14, 11], [-150, -120, 9]] }
    ].map(e => ({ ...e, arredores: false }))
  ],
  /* a Jovem Ponte no Setor Jovem (o canto norte, ao lado da coberta) e a VISITANTE no canto sul, atrás do muro preto; os outros
     bondes da casa na coberta (Vitalícia) e na arquibancada do sudeste */
  jogo: { mandante1: [30, 52], mandante2: [75, 105], mandante3: [250, 290], visitante: [194, 204], tunelMandante: 41, tunelVisitante: 199, folgaPM: 5,
          /* (a visitante no meio do lance raso do canto sul, 25/12/2026: o lance vai de uns 98–103 m a 108–110 m do meio, depois
             do corredor de passagem; com 0.7/0.78/0.62 os três escalões caíam na primeira fileira, e o 3º, com a faixa atrás
             dele, entrava nos arredores numa fila só — o assado avisa em "bonde na beira do lance") */
          fracao: { mandante1: 0.7, mandante2: 0.6, mandante3: 0.7, visitante1: 0.78, visitante2: 0.83, visitante3: 0.74 },
          torcidas: { jovem_ponte: 'mandante1' } },
  /* OS ARREDORES (24/12/2026; sem marcas do dono, as marcas são minhas): o mapa de ruas (arredores/estadio-moises-lucarelli.osm.mjs)
     baixado no MEIO DO CAMPO de verdade e no mesmo norte; as ruas batem com o satélite. O estádio fica numa ilha cercada pela rua
     de volta (Rua Capitão Pedro de Alcântara em cima e no sudoeste, Rua Cásper Líbero embaixo e na entrada).
     · as ENTRADAS da casa: a da JOVEM PONTE no canto norte (o Setor Jovem; a sede dela fica a uns 50 m do portão principal, o da
       entrada das torres) e a da arquibancada no meio do muro do sudeste (o portão 5 da venda de 2022); as duas pelo muro de
       fora, no ponto mais perto do setor (leitura minha);
     · a ENTRADA da visitante no canto sul, no muro de fora atrás do lance dela, onde o ônibus da visita para (a foto aérea);
     · as CHEGADAS: a Jovem pela Rua Boaventura do Amaral, do norte; o resto da casa pela Avenida Ayrton Senna, do leste; a
       visitante pela Rua Afonso Pena, do sul;
     · o CORTE: a ilha do estádio e a primeira volta de quarteirões (até a Rua Thomas Ortale a leste e a linha do trem a oeste). */
  /* (o parque comprido da linha do trem, a oeste, atrás da Rua Afonso Pena: no satélite é gramado e árvore, sem casa)
     (`perto`, 25/12/2026, casa por casa pelo Street View: a cena lê o mapa de perto, arredores/estadio-moises-lucarelli.perto.mjs,
     sem pedaço nenhum — o mesmo do levantamento —, com a ficha de cada prédio da 1ª fileira; as casas que o mapa não tem estão
     em estadio-moises-lucarelli.contornos.json) */
  ajusteArredores: { perto: true, pisos: [...LISTRAS_PISO, ...PARQUE_DO_TREM.map(pts => ({ pts, cor: '#76925a' }))], reservas: PARQUE_DO_TREM },
  marcas: { rumo: 43.8, centro: [-22.91357, -47.051216],
    pontos: [{ k: 'entrada', de: 'ponte-preta', u: 72.4, v: 65.2 }, { k: 'entrada', de: 'ponte-preta', u: 19.6, v: -73.2 },
             { k: 'entrada', de: 'visitante', u: -106.1, v: -36.5 },
             { k: 'chegada', de: 'ponte-preta', u: 157, v: 156 }, { k: 'chegada', de: 'ponte-preta', u: 211, v: -55 },
             { k: 'chegada', de: 'visitante', u: -147, v: -156 }],
    corte: [[-190, 160], [215, 160], [215, -160], [-190, -160]] }
};
